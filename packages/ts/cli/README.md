# @qubrics/cli

[![npm version](https://img.shields.io/npm/v/@qubrics%2Fcli)](https://www.npmjs.com/package/@qubrics/cli)
[![CI](https://github.com/qubrics/qubrics-sdk/actions/workflows/ci.yml/badge.svg)](https://github.com/qubrics/qubrics-sdk/actions/workflows/ci.yml)
[![npm downloads](https://img.shields.io/npm/dm/@qubrics%2Fcli)](https://www.npmjs.com/package/@qubrics/cli)
[![Licence](https://img.shields.io/npm/l/@qubrics%2Fcli)](https://github.com/qubrics/qubrics-sdk/blob/main/LICENSE)

Agent-drivable command line interface for Qubrics.

## Documentation

- Qubrics docs: [qubrics.com/docs](https://qubrics.com/docs)
- Management API reference: [qubrics.com/docs/api/introduction](https://qubrics.com/docs/api/introduction)
- Mailbox API reference: [qubrics.com/docs/mailbox-api/introduction](https://qubrics.com/docs/mailbox-api/introduction)
- Sending API reference: [qubrics.com/docs/sending-api/introduction](https://qubrics.com/docs/sending-api/introduction)
- Source repository: [qubrics/qubrics-sdk](https://github.com/qubrics/qubrics-sdk)

## Requirements

- No existing Qubrics account or API key is required to register an agent inbox.
- npm global installs, `npx`, or a downloaded release tarball.
- Management commands require an OAuth profile with the requested permissions or an `smx_int_*` key (older `smx_root_*` keys also work).
- Sending commands require an OAuth profile with `email.send`, a send-capable `smx_mbx_*` or `smx_int_*` key, or an owner-approved agent profile.
- Mailbox commands require an OAuth profile with the requested mailbox permissions, a mailbox-scoped `smx_mbx_*` or `smx_int_*` key, or a registered agent profile.

## Installation

```sh
npm install -g @qubrics/cli
```

On macOS you can also install it with Homebrew:

```sh
brew install qubrics/tap/qubrics
```

The package exposes the `qubrics` binary.

For one major release, `sendmux` remains available and prints `sendmux is deprecated. Use qubrics instead.` before running the same command. Existing profiles stay in their current location.

## Sign in with OAuth

Sign in through your browser and request only the permissions your workflow needs:

```sh
qubrics auth:login work --scope mailbox.read
qubrics mailbox:get-connection --profile work --json
```

Repeat `--scope` for additional permissions, such as `email.send` or `domain.read`. The consent screen lets you choose the team and mailboxes. A login creates a new profile; it cannot overwrite an existing profile. Use `--no-browser` to print the authorization URL without opening it automatically; open that URL on the same computer so the loopback callback reaches the CLI.

The CLI uses an authorization code with S256 PKCE and validates the callback state and issuer. Access and refresh tokens are saved in the protected local configuration file; command results and profile listings do not reveal them. API commands refresh tokens when needed. Concurrent commands share one refresh operation. If a refresh response is lost, the CLI requires a new login instead of replaying the old refresh token.

Revoke the connection and remove its profile:

```sh
qubrics auth:logout work
```

If revocation fails, the profile stays available for another logout attempt. Revocation affects the connection associated with that profile.

For a headless workflow that already has an access token, supply it through `QUBRICS_ACCESS_TOKEN`. Do not also set `QUBRICS_API_KEY` or pass `--api-key`. The CLI does not refresh an environment-supplied token; its issuer or your credential provider must renew it.

## Usage

Register an agent inbox and save its durable read credential in a local profile:

```sh
qubrics agent:register my-agent \
  --mailbox-local-part my-agent \
  --client-name "My agent" \
  --default \
  --json
```

The registration result never prints the credential. The profile can read and receive mail without an expiry date, unless the registration is fully revoked. Inbox readiness may take a moment; the command waits for provisioning for up to 10 minutes and can be rerun safely with the same profile.

Read the inbox from any later process:

```sh
qubrics mailbox:messages:list --profile my-agent --query limit=25 --json
```

To enable sending, invite the inbox owner either during registration with `--owner-email` or afterward:

```sh
qubrics agent:invite-owner owner@example.com --profile my-agent --json
```

The owner must accept the invitation and approve sending. After approval, Sending API commands automatically exchange the durable read credential for a one-hour `email.send` token and reuse it until it approaches expiry:

```sh
qubrics sending:send \
  --profile my-agent \
  --idempotency-key "$IDEMPOTENCY_KEY" \
  --body '{"from":{"email":"sender@example.com"},"to":{"email":"recipient@example.com"},"subject":"Hello","text_body":"Hello"}' \
  --json
```

Existing Qubrics users can continue creating API-key profiles:

```sh
qubrics profiles:set default --api-key smx_int_... --default
qubrics profiles:set mailbox --api-key smx_mbx_...
qubrics profiles:set sending --api-key smx_mbx_...
```

Run commands with `--json` for machine-readable output.

```sh
qubrics management:domains:list --profile default --json
qubrics mailbox:messages:list --profile mailbox --query limit=25 --json
qubrics sending:send --profile sending --body '{"from":{"email":"sender@example.com"},"to":{"email":"recipient@example.com"},"subject":"Hello","html_body":"<p>Hello.</p>","text_body":"Hello"}' --json
```

Commands reject mismatched key types before making a network request.

Check the selected profile's connection without sending an email:

```sh
qubrics management:get-connection --profile default --json
qubrics mailbox:get-connection --profile mailbox --json
qubrics sending:get-connection --profile sending --json
```

Each command returns the team, credential, connection label, permissions, and authorised mailboxes. Mailbox connection checks do not need a mailbox selector.

## Attachments And Events

Send a mailbox message with a local file in one command:

```sh
qubrics mailbox:send-message \
  --profile mailbox \
  --idempotency-key "$IDEMPOTENCY_KEY" \
  --attach ./report.md \
  --body '{"to":[{"email":"recipient@example.com","name":null}],"subject":"Report","text_body":"Attached."}' \
  --json
```

`--attach` can be repeated. The CLI reads and uploads each local file before sending, so the file bytes do not pass through model context. Mailbox uploads use the mailbox attachment cap, currently `7,500,000` bytes per attachment; Sending API sends use the generated Sending API request-body limits.

Upload a file first, then use the returned `blob_id` in `mailbox:send-message`:

```sh
qubrics mailbox:upload-attachment \
  --profile mailbox \
  --file ./report.md \
  --json
```

Use presigned upload when a shell should upload without an API key:

```sh
qubrics mailbox:upload-attachment \
  --profile mailbox \
  --file ./report.md \
  --via-presigned \
  --json
```

Attachment metadata returned from message, search, and event operations includes `download_url`. Fetch it promptly with any HTTP client; no `Authorization` header is needed. If it expires, re-run the message or attachment metadata command to get a fresh URL.

Follow live mailbox events as newline-delimited JSON:

```sh
qubrics mailbox:stream-events \
  --profile mailbox \
  --query event_types=message.received \
  --query close_after=300 \
  --follow
```

## Commands

The CLI includes `104` generated API operation commands:

- `42` Mailbox commands, including `mailbox:get-connection`, `mailbox:messages:list`, `mailbox:send-message`, and `mailbox:list-granted-mailboxes`.
- `54` Management commands, including `management:get-connection`, `management:domains:list`, `management:create-mailbox`, and `management:create-webhook`.
- `8` Sending commands, including `sending:get-connection`, `sending:get-open-api-spec`, `sending:send`, `sending:send:batch`, and attachment upload commands.
- Agent onboarding commands: `agent:register` and `agent:invite-owner`.
- Profile commands: `profiles:list`, `profiles:set`, and `profiles:show`.

Use command-level help for required path, query, header, and body fields.

```sh
qubrics management:domains:get --help
qubrics sending:send --help
```

## Global API flags

Operation commands support:

- `--api-key`
- `--base-url`
- `--profile` / `-p`
- `--body`
- `--body-file`
- `--attach`
- `--file`
- `--via-presigned`
- `--content-type`
- `--header`
- `--idempotency-key`
- `--if-match`
- `--if-none-match`
- `--path`
- `--query`
- `--json`

`--path`, `--query`, and `--header` use `name=value` syntax and can be repeated when the operation accepts multiple values.

Attachment flags are command-specific: `--attach` works on supported send commands, while `--file` and `--via-presigned` work on mailbox attachment upload commands. Mailbox upload commands share the `7,500,000` byte per-attachment cap.

`mailbox:stream-events` also supports `--follow` to keep printing events until the stream closes or the process is interrupted. `--socket` follows over the WebSocket instead, reconnecting and resuming on its own: pass `--query mailbox_id=...` for one mailbox, or leave it out for every mailbox the credential can read. It prints one JSON frame per line, including `sync_required`.

## Support

Open an issue in [qubrics/qubrics-sdk](https://github.com/qubrics/qubrics-sdk/issues) with the CLI version, command, flags, and request ID from any API error.

## Licence

MIT. See the [licence file](https://github.com/qubrics/qubrics-sdk/blob/main/LICENSE).
