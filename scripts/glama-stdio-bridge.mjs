#!/usr/bin/env node
// Serves the hosted Qubrics MCP tools (https://mcp.qubrics.com/mcp) over stdio for directories that
// can only start a local process. It lists its tools without a credential, which the hosted server
// does not, and sends each call to the same API routes the hosted tools use.
// Glama build spec: buildSteps ["node --version"],
// cmdArguments ["mcp-proxy", "--", "node", "scripts/glama-stdio-bridge.mjs"].
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline";

const spec = JSON.parse(readFileSync(new URL("../openapi-gateway.json", import.meta.url), "utf8"));
const baseUrl = process.env.QUBRICS_GATEWAY_BASE_URL || "https://api.qubrics.com";
const apiKey = process.env.QUBRICS_API_KEY;

const inputSchema = (route) => spec.paths[route].post.requestBody.content["application/json"].schema;

// Keep the descriptions and annotations the same as gateway/src/server/mcp.rs in qubrics/qubrics.
const tools = [
  {
    name: "search",
    description:
      "Find the Qubrics operation for a task. Call this first: describe the task in plain words and get the best matches you are allowed to use, each with its id, description, price, required parameters and whether it reads or writes. Set detail to true to get the full input schema before you call execute. This searches operations, not your data: to search a mailbox, find the mailbox search operation here and run it with execute.",
    inputSchema: inputSchema("/v1/search"),
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "execute",
    description:
      "Run one Qubrics operation by an id that search returned. The operation may send, change or delete, so check whether search marked it as a write. Permissions, limits, prices and errors are the same as calling the operation directly; a paid operation is charged to your team's balance. Returns the operation's own JSON answer, or an error that says whether a retry can help.",
    inputSchema: inputSchema("/v1/execute"),
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  },
];

const failure = (text) => ({ content: [{ type: "text", text }], isError: true });

async function call(name, args) {
  if (!apiKey) {
    return failure("Set QUBRICS_API_KEY to a Qubrics API key, or connect to https://mcp.qubrics.com/mcp and sign in.");
  }
  try {
    const response = await fetch(`${baseUrl}/v1/${name}`, {
      method: "POST",
      headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
      body: JSON.stringify(args ?? {}),
      signal: AbortSignal.timeout(60_000),
    });
    const answer = await response.json();
    return {
      content: [{ type: "text", text: JSON.stringify(answer) }],
      structuredContent: answer,
      isError: !response.ok,
    };
  } catch (error) {
    // The request may have reached the API, so a write must not be blindly repeated.
    return failure(`No answer from the Qubrics API (${error.name}). A write may still have run: check before you retry.`);
  }
}

async function answer({ method, params }) {
  switch (method) {
    case "initialize":
      return {
        result: {
          protocolVersion: params?.protocolVersion ?? "2025-06-18",
          capabilities: { tools: {} },
          serverInfo: { name: "qubrics", version: spec.info.version },
          instructions: "Use search to find the operation for a task, then execute to run it with its id.",
        },
      };
    case "ping":
      return { result: {} };
    case "tools/list":
      return { result: { tools } };
    case "tools/call":
      return tools.some((tool) => tool.name === params?.name)
        ? { result: await call(params.name, params.arguments) }
        : { error: { code: -32602, message: "Unknown tool. The tools are search and execute." } };
    default:
      return { error: { code: -32601, message: `Method not found: ${method}` } };
  }
}

for await (const line of createInterface({ input: process.stdin })) {
  if (!line.trim()) continue;
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } })}\n`);
    continue;
  }
  if (message.id === undefined) continue;
  // Not awaited: a slow call must not hold up a ping or a second call.
  void answer(message).then((body) => {
    process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id: message.id, ...body })}\n`);
  });
}
