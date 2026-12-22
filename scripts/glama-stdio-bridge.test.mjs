import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:http";
import { createInterface } from "node:readline";
import test from "node:test";
import { fileURLToPath } from "node:url";

const bridge = fileURLToPath(new URL("./glama-stdio-bridge.mjs", import.meta.url));

async function session(messages, env = {}) {
  const child = spawn(process.execPath, [bridge], {
    env: { PATH: process.env.PATH, ...env },
    stdio: ["pipe", "pipe", "inherit"],
  });
  const expected = messages.filter((message) => message.id !== undefined).length;
  child.stdin.write(messages.map((message) => `${JSON.stringify(message)}\n`).join(""));
  const answers = [];
  for await (const line of createInterface({ input: child.stdout })) {
    answers.push(JSON.parse(line));
    if (answers.length === expected) break;
  }
  child.stdin.end();
  await once(child, "exit");
  return new Map(answers.map((answer) => [answer.id, answer]));
}

test("lists search and execute without a credential", async () => {
  const answers = await session([
    { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } },
    { jsonrpc: "2.0", method: "notifications/initialized" },
    { jsonrpc: "2.0", id: 2, method: "tools/list" },
  ]);
  assert.equal(answers.get(1).result.serverInfo.name, "qubrics");
  assert.equal(answers.get(1).result.protocolVersion, "2025-06-18");
  const { tools } = answers.get(2).result;
  assert.deepEqual(tools.map((tool) => tool.name), ["search", "execute"]);
  assert.deepEqual(tools[0].inputSchema.required, ["query"]);
  assert.deepEqual(tools[1].inputSchema.required, ["endpoint_id", "params"]);
});

test("a call without a credential says which setting is missing", async () => {
  const answers = await session([
    { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "search", arguments: { query: "send" } } },
    { jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "mailbox_send", arguments: {} } },
  ]);
  assert.equal(answers.get(1).result.isError, true);
  assert.match(answers.get(1).result.content[0].text, /QUBRICS_API_KEY/);
  assert.equal(answers.get(2).error.code, -32602);
});

test("a call reaches the matching API route with the caller's key and returns its answer", async () => {
  const seen = [];
  const server = createServer(async (request, response) => {
    let body = "";
    for await (const chunk of request) body += chunk;
    seen.push([request.method, request.url, request.headers.authorization, JSON.parse(body)]);
    const refused = request.url === "/v1/execute";
    response.writeHead(refused ? 402 : 200, { "content-type": "application/json" });
    response.end(JSON.stringify({ ok: !refused }));
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    const answers = await session(
      [
        { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "search", arguments: { query: "send" } } },
        { jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "execute", arguments: { endpoint_id: "a", params: {} } } },
      ],
      { QUBRICS_API_KEY: "smx_int_fixture", QUBRICS_GATEWAY_BASE_URL: `http://127.0.0.1:${server.address().port}` },
    );
    assert.deepEqual(answers.get(1).result.structuredContent, { ok: true });
    assert.equal(answers.get(1).result.isError, false);
    assert.deepEqual(answers.get(2).result.structuredContent, { ok: false });
    assert.equal(answers.get(2).result.isError, true);
    seen.sort((a, b) => a[1].localeCompare(b[1]));
    assert.deepEqual(seen, [
      ["POST", "/v1/execute", "Bearer smx_int_fixture", { endpoint_id: "a", params: {} }],
      ["POST", "/v1/search", "Bearer smx_int_fixture", { query: "send" }],
    ]);
  } finally {
    server.close();
  }
});
