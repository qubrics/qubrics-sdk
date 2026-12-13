import assert from "node:assert/strict";
import { test } from "node:test";

import { qubrics } from "@qubrics/ai-sdk";

await test("AI SDK tools send an smx_int_ key on Mailbox and Sending requests", async (t) => {
  const requests = [];
  t.mock.method(globalThis, "fetch", async (request) => {
    requests.push({ path: new URL(request.url).pathname, authorization: request.headers.get("authorization") });
    return Response.json({
      ok: true,
      data: request.method === "GET" ? [] : { message_id: "eml_aaaaaaaaaaaaaaaaaaaaaaaa", status: "queued" },
      meta: { request_id: "req_aaaaaaaaaaaaaaaaaaaaaaaa" },
      ...(request.method === "GET" ? { pagination: { has_more: false } } : {}),
    });
  });
  const tools = qubrics({ apiKey: "smx_int_test", defaultFrom: "agent@example.com" });
  const options = { toolCallId: "test", messages: [] };
  await tools.list_messages.execute({ limit: 1 }, options);
  await tools.send_email.execute({ to: "reader@example.com", subject: "Test", text: "Test" }, options);
  assert.deepEqual(requests, [
    { path: "/api/v1/mailbox/messages", authorization: "Bearer smx_int_test" },
    { path: "/api/v1/emails/send", authorization: "Bearer smx_int_test" },
  ]);

  const rootTools = qubrics({ apiKey: "smx_root_test", defaultFrom: "agent@example.com" });
  await assert.rejects(rootTools.list_messages.execute({ limit: 1 }, options), (error) =>
    /Expected a mailbox API key, received a root API key/.test(error.cause?.message),
  );
  assert.equal(requests.length, 2);
});
