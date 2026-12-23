# Qubrics MCP server

<!-- mcp-name: io.github.qubrics/qubrics-mcp -->

> **Deprecated package.** The `qubrics-mcp` Python package is no longer maintained. Use the hosted server below.

Marketing APIs for AI agents, through one MCP server.

## Connect

The hosted server is `https://mcp.qubrics.com/mcp` (Streamable HTTP). Sign in with OAuth, or send a Qubrics API key as `Authorization: Bearer <key>`.

In Claude Code:

```bash
claude mcp add qubrics --transport http https://mcp.qubrics.com/mcp
```

For other clients, see [the MCP guide](https://qubrics.com/docs/ai-integrations/mcp).

## Tools

| Tool | Use it to |
| --- | --- |
| `search` | Find the operation for a task. Returns each match's ID, price, required parameters and whether it reads or writes. |
| `execute` | Run one operation by the ID that `search` returned. |

Paid operations are charged to your team's balance. `search` shows the price first.

## Example

1. Call `search` with `{"query": "check an email address", "detail": true}`.
2. Call `execute` with the returned ID and its parameters.

## Run it from this listing

Set `QUBRICS_API_KEY` to a Qubrics API key. Without a key the server lists its tools, but calls return an error that names the missing setting.
