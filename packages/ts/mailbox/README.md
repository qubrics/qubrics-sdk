# @qubrics/mailbox

[![npm version](https://img.shields.io/npm/v/@qubrics%2Fmailbox)](https://www.npmjs.com/package/@qubrics/mailbox)
[![CI](https://github.com/qubrics/qubrics-sdk/actions/workflows/ci.yml/badge.svg)](https://github.com/qubrics/qubrics-sdk/actions/workflows/ci.yml)
[![npm downloads](https://img.shields.io/npm/dm/@qubrics%2Fmailbox)](https://www.npmjs.com/package/@qubrics/mailbox)
[![Licence](https://img.shields.io/npm/l/@qubrics%2Fmailbox)](https://github.com/qubrics/qubrics-sdk/blob/main/LICENSE)

Generated TypeScript client for the Qubrics Mailbox API.

## Documentation

- Mailbox API reference: [qubrics.com/docs/mailbox-api/introduction](https://qubrics.com/docs/mailbox-api/introduction)
- Source repository: [qubrics/qubrics-sdk](https://github.com/qubrics/qubrics-sdk)

## Requirements

- A mailbox-scoped `smx_mbx_*` key, `smx_int_*` key or scoped `smx_agent_*` token; alternatively, a REST OAuth grant for this surface.
- A JavaScript runtime with the standard Fetch API.

## Installation

```sh
npm install @qubrics/mailbox
```

<a id="migrate-from-1x-to-20"></a>

## Result-type migration from earlier releases

If you construct thread-message list results — fixtures, mocks, or wrappers
annotated with the operation's result type — add the thread identity before
upgrading from an earlier release. `mailboxListThreadMessages` returns
`MailboxThreadMessageSummaryCursorListResponse` instead of
`MailboxMessageSummaryCursorListResponse`: its `meta.thread_id` is required and
`meta.sync_state` is an optional string. Code that only reads thread-message
results keeps compiling.

1. Derive the result type from the public operation. The package doesn't export
   the generated model names directly:

   ```ts
   import { mailboxListThreadMessages } from "@qubrics/mailbox";

   type ThreadMessageList = NonNullable<
     Awaited<ReturnType<typeof mailboxListThreadMessages>>["data"]
   >;
   ```

2. Add the thread identity to every constructed thread-message result:

   ```ts
   // Before: meta: { request_id: "req_fixture" }
   const fixture: ThreadMessageList = {
     ok: true,
     meta: { request_id: "req_fixture", thread_id: "thr_1" },
     data: [],
     pagination: { has_more: false },
   };
   ```

   Ordinary `mailboxListMessages` results remain
   `MailboxMessageSummaryCursorListResponse`: they have no thread identity and
   expose an optional typed `meta.sync_state`. Identity, submission, quota, and
   thread list responses likewise expose optional typed state metadata
   (`identity_state`, `query_state`); no new field is required there.

3. Run your application's TypeScript check. A constructed thread-message result
   without `meta.thread_id` fails with `Property 'thread_id' is missing in type
   … but required in type 'MailboxThreadMessagesMeta'`.

Update `@qubrics/mailbox`, its lockfile, and affected result annotations or
fixtures together. To roll back, restore those package, lockfile, and call-site
changes together.

## OAuth access tokens

Pass `accessToken` instead of `apiKey` for a REST OAuth token or synchronous/asynchronous provider.

```ts
import { createMailboxClient } from "@qubrics/mailbox";

const client = createMailboxClient({
  accessToken: () => process.env.QUBRICS_ACCESS_TOKEN!,
});
```

The provider runs before each request. Your application owns token storage and refresh; required scopes still apply. See [OAuth setup](https://qubrics.com/docs/developer-tools/oauth).

## Usage

```ts
import {
  createMailboxClient,
  mailboxListMessages,
  streamMailboxEvents,
} from "@qubrics/mailbox";

const client = createMailboxClient({
  apiKey: process.env.QUBRICS_MAILBOX_API_KEY!,
});

const messages = await mailboxListMessages({
  client,
  query: { limit: 50 },
});

console.log(messages.data);
```

The package exports every generated Mailbox operation plus:

- `createMailboxClient`
- `configureMailbox`
- `MailboxClient`
- `streamMailboxEvents`
- `connectMailboxEvents`, `MailboxEventsClosedError` and the `MAILBOX_EVENT_TYPES`, `MAILBOX_EVENTS_ERROR_CODES` and `MAILBOX_EVENTS_CLOSE_CODES` constants
- Node-only helpers from `@qubrics/mailbox/node`: `downloadMailboxAttachmentToBuffer`, `readMailboxTextAttachment`, `uploadMailboxAttachmentFromFile`, `createMailboxAttachmentUploadFromFile`, `uploadMailboxAttachmentViaPresignedFile`, and `sendMailboxMessageWithFiles`

## Attachments

Message and event attachment metadata includes `download_url`, a short-lived presigned URL for that single attachment. In Node, prefer `downloadMailboxAttachmentToBuffer` or `readMailboxTextAttachment` from `@qubrics/mailbox/node` when you already have an authenticated client. Plain HTTP clients can fetch `download_url` promptly with no `Authorization` header; if it expires, call `mailboxGetMessage` or list/search messages again to receive fresh metadata.

Mailbox direct uploads, presigned uploads, and Node file helpers share the mailbox attachment cap, currently `7,500,000` bytes per attachment. Presigned uploads also pin the exact declared byte length and content type.

```ts
import {
  createMailboxClient,
  mailboxGetMessage,
  mailboxSendMessage,
  mailboxUploadAttachment,
} from "@qubrics/mailbox";

const client = createMailboxClient({
  apiKey: process.env.QUBRICS_MAILBOX_API_KEY!,
});

const message = await mailboxGetMessage({
  client,
  path: { message_id: "msg_123" },
  throwOnError: true,
});
const attachment = message.data.data.attachments?.[0];
if (attachment?.download_url) {
  const downloaded = await fetch(attachment.download_url);
  const bytes = await downloaded.arrayBuffer();
}

const upload = await mailboxUploadAttachment({
  client,
  body: new Blob(["hello\n"], { type: "text/plain" }),
  query: { filename: "hello.txt" },
  headers: { "Content-Type": "text/plain" },
  throwOnError: true,
});

await mailboxSendMessage({
  client,
  body: {
    to: [{ email: "recipient@example.com", name: null }],
    subject: "Attachment",
    text_body: "See attached.",
    attachments: [{
      blob_id: upload.data.data.blob_id,
      filename: "hello.txt",
      content_type: "text/plain",
    }],
  },
});
```

For local files in Node, use the helper subpath so file bytes stay out of model context and browser bundles:

```ts
import { createMailboxClient } from "@qubrics/mailbox";
import { readMailboxTextAttachment, sendMailboxMessageWithFiles } from "@qubrics/mailbox/node";

const client = createMailboxClient({ apiKey: process.env.QUBRICS_MAILBOX_API_KEY! });

await sendMailboxMessageWithFiles({
  client,
  files: ["./report.pdf"],
  headers: { "Idempotency-Key": "report-123" },
  body: {
    to: [{ email: "recipient@example.com", name: null }],
    subject: "Report",
    text_body: "Attached.",
  },
});

const text = await readMailboxTextAttachment({
  client,
  messageId: "msg_123",
  attachmentId: "att_123",
});
```

Use `uploadMailboxAttachmentViaPresignedFile(...)` when you want the upload step to use the short-lived signed URL and no API key on the file `PUT`. Inline base64 attachments remain available for tiny generated sends through the generated `attachments[].content` body shape.

## Events

Use `streamMailboxEvents` for server-sent mailbox events.

```ts
for await (const event of streamMailboxEvents({
  client,
  query: { close_after: 300, event_types: "message.received" },
})) {
  console.log(event.event_type, event.message_id);
}
```

On Node.js 22 or later, `connectMailboxEvents` follows events over one WebSocket for the mailboxes you name, or for every mailbox the credential can read when you leave `mailboxIds` out. It reconnects with jittered backoff and resumes from the last event id. When it yields `sync_required`, call `mailboxGetChanges` to catch up. It throws `MailboxEventsClosedError` when the credential has expired or been revoked, or after five connect attempts in a row are refused.

```ts
const events = connectMailboxEvents({ apiKey: process.env.QUBRICS_API_KEY, eventTypes: ["message.received"] });
for await (const frame of events) {
  if (frame.type === "event") console.log(frame.id, frame.data.message_id);
  if (frame.type === "sync_required") { /* call mailboxGetChanges */ }
}
```

Call `events.subscribe({ mailboxIds: [...] })` to replace the subscription and `events.close()` to stop.

## Pagination

Use `paginate` from `@qubrics/core` with list operations that return cursor pagination.

```ts
import { paginate } from "@qubrics/core";
import {
  createMailboxClient,
  mailboxListMessages,
} from "@qubrics/mailbox";

const client = createMailboxClient({
  apiKey: process.env.QUBRICS_MAILBOX_API_KEY!,
});

for await (const message of paginate(async (cursor) => {
  const response = await mailboxListMessages({
    client,
    query: { cursor, limit: 50 },
    throwOnError: true,
  });
  return response.data;
})) {
  console.log(message.id);
}
```

## Support

Open an issue in [qubrics/qubrics-sdk](https://github.com/qubrics/qubrics-sdk/issues) with the package name, version, and request ID from any API error.

## Licence

MIT. See the [licence file](https://github.com/qubrics/qubrics-sdk/blob/main/LICENSE).
