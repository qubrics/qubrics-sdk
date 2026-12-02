# SDK registry readback for Qubrics issue #1534

Read on 2 December 2026. Package metadata and published archives were read without authenticating to or writing to a registry. The root README changes correct claims checked against these versions.

| Registry | Published versions before the source change |
| --- | --- |
| npm | `@qubrics/core` and `@qubrics/sending` 2.0.0. `@qubrics/mailbox`, `@qubrics/management` and `@qubrics/sdk` 3.0.0. `@qubrics/cli` 2.0.0. `@qubrics/ai-sdk` 1.0.0. `sendmux-mcp` 1.0.2. `@qubrics/mcp` HTTP 404. |
| PyPI | `qubrics-core` and `qubrics-sending` 2.0.0. `qubrics-mailbox` and `qubrics-management` 3.0.0. `qubrics-mcp` 3.0.1. `qubrics-sdk` 4.0.0. `langchain-qubrics` 1.0.0. |
| Go module proxy | `qubrics.com/go/v4@v4.0.0` and `sendmux.ai/go/v3@v3.0.0`. |
| crates.io | `qubrics` 1.0.0 and the `sendmux` 1.0.0 re-export. |
| Packagist | `qubrics/core`, `qubrics/sending`, `qubrics/mailbox`, `qubrics/management` and `qubrics/sdk` v3.0.0. |
| RubyGems | `qubrics-core` and `qubrics-sending` 2.0.0. `qubrics-mailbox`, `qubrics-management` and `qubrics-sdk` 3.0.0. |
| Homebrew | `qubrics/tap/qubrics` points to `@qubrics/cli` 2.0.0. |
| Snap Store | `sendmux` stable 1.7.2, amd64 revision 195 and arm64 revision 194. `qubrics` HTTP 404. |
| Chocolatey | `sendmux` 1.7.2 returned `IsLatestVersion=true`. `qubrics` HTTP 404. |

## Published runtime checks

- The CLI 2.0.0 tarball declares both bin names and lists `agent:register`, `agent:invite-owner`, `auth:login`, `auth:logout`, each surface's `get-connection` command, both send commands with `--attach`, and `mailbox:stream-events` with `--follow` in `oclif.manifest.json`. The three TypeScript surface archives and umbrella archive expose the connection functions and namespaces used by the root README. The Sending and Mailbox archives include both Node attachment helpers and the Mailbox event iterator.
- The AI SDK 1.0.0 tarball exports the `sendmux` function and its default export. The published default export and the source checkout's default export support the root README. The `qubrics` named export, TypeScript core's `QubricsApiError` and the three Go packages' `QubricsOption` are described in their source READMEs. Core 2.0.0 and Go v4.0.0 publish the compatibility names `SendmuxApiError` and `SendmuxOption`.
- The seven Python wheels have the documented `qubrics` import namespaces. The LangChain wheel exposes `QubricsToolkit` and `get_tools()`. The Python MCP 3.0.1 wheel exposes `qubrics-mcp-mailbox` and the Qubrics-first tool names and arguments used in the attachment recipe and connection table. The live A2A agent card lists protocol version 1.0 with the HTTP+JSON binding at `https://a2a.qubrics.com/a2a/v1`. The hosted MCP endpoint is `https://mcp.qubrics.com/mcp`. The existing npm bridge uses Node.js 22 or later and connects to the kept service alias.
- The Go module archive and Rust crate expose the OAuth constructors and connection operations. The PHP v3.0.0 split sources expose the documented `WithAccessToken` factories, including `createEmailsApiWithAccessToken`. The five Ruby gem archives contain the documented require paths and the three surface gems include the connection operations.

## Readback commands

Run these again once the source PR merges and before the cutover. The expected version and status results are in the table above.

```sh
for package in core sending mailbox management sdk cli ai-sdk; do
  curl -fsS "https://registry.npmjs.org/@qubrics%2f$package/latest" | jq -r '[.name,.version] | @tsv'
done
curl -fsS https://registry.npmjs.org/sendmux-mcp/latest | jq -r '[.name,.version] | @tsv'

for package in qubrics-core qubrics-sending qubrics-mailbox qubrics-management qubrics-sdk qubrics-mcp langchain-qubrics; do
  curl -fsS "https://pypi.org/pypi/$package/json" | jq -r '.info | [.name,.version] | @tsv'
done
for package in core sending mailbox management sdk; do
  curl -fsS "https://repo.packagist.org/p2/qubrics/$package.json" | jq -r '.packages | to_entries[] | [.key,.value[0].version] | @tsv'
  curl -fsS "https://rubygems.org/api/v1/gems/qubrics-$package.json" | jq -r '[.name,.version] | @tsv'
done
for package in qubrics sendmux; do
  curl -fsS -A qubrics-sdk-readme-verify "https://crates.io/api/v1/crates/$package" | jq -r '.crate | [.name,.max_stable_version] | @tsv'
done

curl -fsS https://proxy.golang.org/qubrics.com/go/v4/@v/v4.0.0.info
curl -fsS https://proxy.golang.org/sendmux.ai/go/v3/@v/v3.0.0.info
curl -fsS https://raw.githubusercontent.com/qubrics/homebrew-tap/main/Formula/qubrics.rb | rg 'class |registry.npmjs.org'
curl -fsS -H 'Snap-Device-Series: 16' https://api.snapcraft.io/v2/snaps/info/sendmux | jq -c '[."channel-map"[] | select(.channel.name=="stable") | {architecture:.channel.architecture,version,revision}]'
curl -fsS "https://community.chocolatey.org/api/v2/Packages(Id='sendmux',Version='1.7.2')" | rg -o '<d:(Version|IsLatestVersion)[^>]*>[^<]*'
python3 - <<'PY'
from urllib.error import HTTPError
from urllib.request import Request, urlopen

for url in (
    'https://registry.npmjs.org/@qubrics%2fmcp',
    'https://snapcraft.io/qubrics',
    'https://community.chocolatey.org/packages/qubrics',
):
    try:
        with urlopen(Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=8) as response:
            print(response.status, response.url)
    except HTTPError as error:
        print(error.code, url)
PY
gh release list -R qubrics/qubrics-sdk --limit 5
```

The GitHub Releases listing showed, newest first, `go/v4.0.0`, `python-langchain-v1.0.0`, `python-sdk-v4.0.0`, `python-sending-v2.0.0` and `python-core-v2.0.0`.

## Python MCP manifest description

The description is `MCP and A2A servers for Qubrics, with agent mailboxes, email sending and account management.` The generated MCP contract records a SHA-256 of the complete `pyproject.toml`. The check failed with `MCP contract is stale; regenerate it from the package factory` after changing the description. Regeneration changed only `provenance.build_inputs.pyproject.toml`, from `8db3f4945e1fd6fd431c9b9dd42b0a1ee534ae11b8ffb4aee3cd7392b484e603` to `8706786a03a59f3ec4be6fd43dcf660e11747e4d32ea959e11c8ca676cd86b86`. The contract check then passed.
