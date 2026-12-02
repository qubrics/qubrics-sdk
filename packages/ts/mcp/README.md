# Qubrics MCP for Node.js

Connect a stdio MCP client to Qubrics with OAuth. You need Node.js 22 or later, an internet connection and a Qubrics account.

Add this server to your MCP client's configuration.

```json
{
  "mcpServers": {
    "qubrics": {
      "command": "npx",
      "args": ["-y", "@qubrics/mcp"]
    }
  }
}
```

On first connection, complete the browser sign-in and approve the requested access. Confirm that your client lists the Qubrics tools after sign-in.

The `qubrics-mcp` command connects to `https://mcp.qubrics.com/mcp` over HTTP. The hosted server manages tools and permissions. Diagnostics go to stderr and MCP messages go to stdout.

Use the [Python package](https://pypi.org/project/qubrics-mcp/) to run the tools locally with API keys. See the [MCP guide](https://qubrics.com/docs/ai-integrations/mcp) for hosted authentication and client setup.

## About Qubrics

Qubrics is building a gateway to bring **Marketing APIs for AI** together. The three parts of the gateway are designed to share one API key, one prepaid wallet and the same SDKs, CLI and Model Context Protocol (MCP) tools.

- **Gateway** will route requests to partner APIs at the partner's list price, starting with enrichment and validation (next).
- **Hosted** covers services Qubrics runs, starting with agent mailboxes (live).
- **Connectors** lets teams connect their own accounts once and share access, starting with sending through Gmail, Outlook and SMTP (live).

Email is live today; more categories ship on the roadmap.
