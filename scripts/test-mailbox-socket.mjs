#!/usr/bin/env node

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { startFakeMailboxSocketServer } from "./fake-mailbox-socket-server.mjs";

const { connectMailboxEvents } = await import("../packages/ts/mailbox/dist/index.js");

const MAILBOX_KEY = "smx_mbx_socket_test";

function eventFrame(id, eventType = "message.received") {
  return {
    type: "event",
    id,
    event_type: eventType,
    data: { event_type: eventType, mailbox_id: "mbx_1", message_id: `<${id}@example.com>` },
  };
}

async function withServer(run, options) {
  const server = await startFakeMailboxSocketServer(options);
  try {
    await run(server);
  } finally {
    await server.close();
  }
}

test("subscribes with a bearer credential and yields typed frames", () =>
  withServer(async (server) => {
    const events = connectMailboxEvents({
      apiKey: MAILBOX_KEY,
      baseUrl: server.baseUrl,
      mailboxIds: ["mbx_1"],
      eventTypes: ["message.received"],
    });
    const iterator = events[Symbol.asyncIterator]();
    const pending = iterator.next();

    const connection = await server.connection(0);
    assert.equal(connection.url, "/api/v1/mailbox/events");
    assert.equal(connection.headers.authorization, `Bearer ${MAILBOX_KEY}`);
    assert.deepEqual(await connection.nextMessage(), {
      type: "subscribe",
      mailbox_ids: ["mbx_1"],
      event_types: ["message.received"],
    });

    connection.send({ type: "subscribed", mailbox_ids: ["mbx_1"], event_types: ["message.received"] });
    connection.send(eventFrame("evt_1"));

    assert.deepEqual((await pending).value, {
      type: "subscribed",
      mailbox_ids: ["mbx_1"],
      event_types: ["message.received"],
    });
    assert.deepEqual((await iterator.next()).value, eventFrame("evt_1"));

    events.close();
    assert.equal((await iterator.next()).done, true);
  }));

test("a base URL with trailing slashes reaches the events path", () =>
  withServer(async (server) => {
    const events = connectMailboxEvents({ apiKey: MAILBOX_KEY, baseUrl: `${server.baseUrl}///` });
    events[Symbol.asyncIterator]().next().catch(() => undefined);
    assert.equal((await server.connection(0)).url, "/api/v1/mailbox/events");
    events.close();
  }));

test("a later subscribe replaces the earlier one whole, and an error keeps the connection", () =>
  withServer(async (server) => {
    const events = connectMailboxEvents({ apiKey: MAILBOX_KEY, baseUrl: server.baseUrl, mailboxIds: ["mbx_1"] });
    const iterator = events[Symbol.asyncIterator]();
    const pending = iterator.next();
    const connection = await server.connection(0);
    assert.deepEqual(await connection.nextMessage(), { type: "subscribe", mailbox_ids: ["mbx_1"] });
    connection.send({ type: "subscribed", mailbox_ids: ["mbx_1"], event_types: ["message.received"] });
    assert.equal((await pending).value.type, "subscribed");

    events.subscribe({ mailboxIds: ["mbx_404"] });
    assert.deepEqual(await connection.nextMessage(), { type: "subscribe", mailbox_ids: ["mbx_404"] });
    connection.send({ type: "error", code: "mailbox_not_readable", message: "Mailbox mbx_404 cannot be read." });
    assert.deepEqual((await iterator.next()).value, {
      type: "error",
      code: "mailbox_not_readable",
      message: "Mailbox mbx_404 cannot be read.",
    });

    events.subscribe({ eventTypes: ["message.received.spam"] });
    assert.deepEqual(await connection.nextMessage(), { type: "subscribe", event_types: ["message.received.spam"] });
    connection.send({ type: "subscribed", all_mailboxes: true, event_types: ["message.received.spam"] });
    connection.send(eventFrame("evt_spam", "message.received.spam"));
    assert.equal((await iterator.next()).value.type, "subscribed");
    assert.deepEqual((await iterator.next()).value, eventFrame("evt_spam", "message.received.spam"));
    assert.equal(server.connections.length, 1);
    events.close();
  }));

test("after a slow-client close it reconnects with the latest subscription and last_event_id, and surfaces sync_required", () =>
  withServer(async (server) => {
    const events = connectMailboxEvents({
      apiKey: MAILBOX_KEY,
      baseUrl: server.baseUrl,
      mailboxIds: ["mbx_1"],
      lastEventId: "evt_0",
      reconnect: { initialDelayMs: 20, maxDelayMs: 20 },
    });
    const iterator = events[Symbol.asyncIterator]();
    const pending = iterator.next();
    const first = await server.connection(0);
    assert.deepEqual(await first.nextMessage(), { type: "subscribe", mailbox_ids: ["mbx_1"], last_event_id: "evt_0" });
    first.send({ type: "subscribed", mailbox_ids: ["mbx_1"], event_types: ["message.received"] });
    await pending;
    events.subscribe({ mailboxIds: ["mbx_2"] });
    await first.nextMessage();
    first.send(eventFrame("evt_7"));
    assert.equal((await iterator.next()).value.id, "evt_7");
    first.close(4008, "slow client");

    const resumed = iterator.next();
    const second = await server.connection(1);
    assert.deepEqual(await second.nextMessage(), { type: "subscribe", mailbox_ids: ["mbx_2"], last_event_id: "evt_7" });
    second.send({ type: "subscribed", mailbox_ids: ["mbx_2"], event_types: ["message.received"] });
    second.send({ type: "sync_required" });
    assert.equal((await resumed).value.type, "subscribed");
    assert.deepEqual((await iterator.next()).value, { type: "sync_required" });
    events.close();
  }));

test("retries at once on the restart close code", () =>
  withServer(async (server) => {
    const events = connectMailboxEvents({
      apiKey: MAILBOX_KEY,
      baseUrl: server.baseUrl,
      reconnect: { initialDelayMs: 60_000, maxDelayMs: 60_000 },
    });
    const iterator = events[Symbol.asyncIterator]();
    const pending = iterator.next();
    const first = await server.connection(0);
    await first.nextMessage();
    first.send({ type: "subscribed", all_mailboxes: true, event_types: ["message.received"] });
    await pending;
    first.send(eventFrame("evt_1"));
    await iterator.next();
    first.close(1012, "service restarting");

    const resumed = iterator.next();
    const second = await server.connection(1);
    assert.deepEqual(await second.nextMessage(), { type: "subscribe", last_event_id: "evt_1" });
    second.send(eventFrame("evt_2"));
    assert.equal((await resumed).value.id, "evt_2");
    events.close();
  }));

test("stops on the expired-or-revoked close code without reconnecting", () =>
  withServer(async (server) => {
    const events = connectMailboxEvents({
      apiKey: MAILBOX_KEY,
      baseUrl: server.baseUrl,
      reconnect: { initialDelayMs: 1, maxDelayMs: 1 },
    });
    const iterator = events[Symbol.asyncIterator]();
    const pending = iterator.next();
    const connection = await server.connection(0);
    await connection.nextMessage();
    connection.close(4001, "credential expired or revoked");
    await assert.rejects(pending, { name: "MailboxEventsClosedError", code: 4001 });
    await new Promise((resolve) => setTimeout(resolve, 20));
    assert.equal(server.connections.length, 1);
  }));

test("a connect refused five times in a row throws", () =>
  withServer(async (server) => {
    const events = connectMailboxEvents({
      apiKey: MAILBOX_KEY,
      baseUrl: server.baseUrl,
      reconnect: { initialDelayMs: 1, maxDelayMs: 1 },
    });
    await assert.rejects(events[Symbol.asyncIterator]().next(), { name: "MailboxEventsClosedError" });
    const refused = server.refused;
    assert.ok(refused >= 5);
    await new Promise((resolve) => setTimeout(resolve, 20));
    assert.equal(server.refused, refused, "no retry after giving up");
  }, { refuse: 401 }));

test("a refused first connect is retried with backoff", () =>
  withServer(async (server) => {
    const events = connectMailboxEvents({
      apiKey: MAILBOX_KEY,
      baseUrl: server.baseUrl,
      reconnect: { initialDelayMs: 1, maxDelayMs: 1 },
    });
    const pending = events[Symbol.asyncIterator]().next();
    const connection = await server.connection(0);
    await connection.nextMessage();
    connection.send({ type: "sync_required" });
    assert.deepEqual((await pending).value, { type: "sync_required" });
    assert.equal(server.refused, 2, "both refusals were consumed before the open");
    events.close();
  }, { refuse: 503, refuseTimes: 2 }));

test("the socket connects to the events host on the default base URL", async (t) => {
  const NativeWebSocket = globalThis.WebSocket;
  t.after(() => {
    globalThis.WebSocket = NativeWebSocket;
  });
  const urls = [];
  globalThis.WebSocket = class {
    constructor(url) {
      urls.push(url);
    }
    addEventListener() {}
    close() {}
  };
  // The CLI passes its profile's API base URL, which is the default one.
  for (const baseUrl of ["https://api.qubrics.com/v1", "https://api.qubrics.com/v1/", "https://custom.fixture.test/api/v1"]) {
    const events = connectMailboxEvents({ apiKey: MAILBOX_KEY, baseUrl });
    const pending = events[Symbol.asyncIterator]().next();
    await new Promise(setImmediate);
    events.close();
    await pending;
  }
  assert.deepEqual(urls, [
    "wss://app.qubrics.com/api/v1/mailbox/events",
    "wss://app.qubrics.com/api/v1/mailbox/events",
    "wss://custom.fixture.test/api/v1/mailbox/events",
  ]);
});

test("a malformed frame rejects the iterator instead of crashing the process", () =>
  withServer(async (server) => {
    const events = connectMailboxEvents({ apiKey: MAILBOX_KEY, baseUrl: server.baseUrl });
    const pending = events[Symbol.asyncIterator]().next();
    const connection = await server.connection(0);
    await connection.nextMessage();
    connection.socket.write(Buffer.from([0x81, 3, 0x6e, 0x6f, 0x74]));
    await assert.rejects(pending, { name: "MailboxEventsClosedError", code: 1002 });
  }));

test("event types, error codes and close codes match the published protocol description", async () => {
  const sdk = await import("../packages/ts/mailbox/dist/index.js");
  const protocol = JSON.parse(await readFile(new URL("../asyncapi-mailbox-events.json", import.meta.url), "utf8"));
  const messages = protocol.components.messages;
  assert.deepEqual(
    [...sdk.MAILBOX_EVENT_TYPES],
    messages.subscribe.payload.properties.event_types.items.enum,
  );
  assert.deepEqual(
    Object.values(messages).filter((message) => message.payload.properties?.type?.const === "event")
      .map((message) => message.payload.properties.event_type.const),
    [...sdk.MAILBOX_EVENT_TYPES],
  );
  assert.deepEqual([...sdk.MAILBOX_EVENTS_ERROR_CODES], messages.error.payload.properties.code.enum);
  assert.deepEqual(
    Object.values(sdk.MAILBOX_EVENTS_CLOSE_CODES).sort(),
    protocol.channels.mailboxEvents["x-close-codes"].map((entry) => entry.code).sort(),
  );
});
