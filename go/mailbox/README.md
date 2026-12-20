# Qubrics Go mailbox client

[![Go Reference](https://pkg.go.dev/badge/qubrics.com/go/v5/mailbox.svg)](https://pkg.go.dev/qubrics.com/go/v5/mailbox)

Go client for reading and managing granted mailbox data.

## Install

```sh
go get qubrics.com/go/v5@v5.0.0
```

## Import

```go
import "qubrics.com/go/v5/mailbox"
```

## Authentication

Use a mailbox-scoped `smx_mbx_` key, `smx_int_` key or a scoped `smx_agent_` token. `mailbox.New` validates the prefix before creating the client.

In this checkout, client constructors accept `mailbox.QubricsOption` and `mailbox.SendmuxOption` remains a deprecated alias. Version 4.0.0 exports `mailbox.SendmuxOption`.

### OAuth access tokens

Use `mailbox.NewWithAccessToken` for a bare token string, or `mailbox.NewWithTokenProvider` for a function with signature `func(context.Context) (string, error)`. The provider runs for each authenticated request and receives that request's context. Your application owns token storage, expiry checks and refresh coordination.

```go
client, err := mailbox.NewWithTokenProvider(func(ctx context.Context) (string, error) {
    return os.Getenv("QUBRICS_ACCESS_TOKEN"), nil
})
```

Use a REST access token with the operation's required scopes and mailbox access. See [OAuth for REST APIs](https://qubrics.com/docs/developer-tools/oauth).

## Quickstart

```go
package main

import (
	"context"
	"fmt"
	"os"

	"qubrics.com/go/v5/mailbox"
)

func main() {
	ctx := context.Background()

	client, err := mailbox.New(os.Getenv("QUBRICS_MAILBOX_API_KEY"))
	if err != nil {
		panic(err)
	}

	res, err := client.MailboxListMessages(ctx, mailbox.MailboxListMessagesParams{
		Limit: mailbox.NewOptInt(25),
	})
	if err != nil {
		panic(err)
	}

	page, ok := res.(*mailbox.MailboxMessageSummaryCursorListResponse)
	if !ok {
		panic(fmt.Sprintf("list messages failed: %T", res))
	}

	for _, message := range page.GetData() {
		fmt.Println(message.GetID())
	}
}
```

## Multi-mailbox grants

When a credential grants access to more than one mailbox, set `MailboxID` on list and read parameters that support it:

```go
params := mailbox.MailboxListMessagesParams{
	MailboxID: mailbox.NewOptString("mbx_123"),
	Limit:     mailbox.NewOptInt(25),
}
```

## Version 3 migration

Require `sendmux.ai/go/v3` and import `sendmux.ai/go/v3/mailbox` in the same commit; the [module migration](../README.md#version-3-migration) lists every change across the surface packages.

`MailboxMessageContentResponse.Data` is `MailboxMessageContent`, `MailboxRawBodyResponse.Data` is `MailboxRawBody`, `MailboxThreadContentResponse.Data` is `[]MailboxMessageContent` and `MailboxSubmissionEnvelope.RcptTo` is `[]MailboxSubmissionEnvelopeAddress`. None of them carries a `Nil…` wrapper any more because the API never returns `null` there: read `resp.Data.Body` instead of `resp.Data.Value.Body` and drop `IsNull` checks on those fields. The former wrapper and artefact names stay as deprecated aliases in `deprecated_aliases.go`.

To roll back, stay on `sendmux.ai/go/v2` v2.0.0 and restore the previous module requirement, imports, response fixtures, and lock or vendor state together.

### Coming from v1

`MailboxListThreadMessages` returns `*MailboxThreadMessageSummaryCursorListResponse`; its thread-specific metadata requires `ThreadID` and exposes optional `SyncState`. Constructed thread results must use `MailboxThreadMessageSummaryCursorListResponseMeta` and `MailboxThreadMessageSummaryCursorListResponseOk`. `MailboxListMessages` remains `*MailboxMessageSummaryCursorListResponse`, with optional `SyncState` and no thread identity. Identity, submission, quota, and thread list responses expose their API state through typed metadata fields rather than additional properties.

## Attachments And Events

Message and event attachment metadata includes `download_url`, a short-lived presigned URL for that single attachment. Fetch it promptly with a plain HTTP client and no `Authorization` header. If it expires, re-fetch the message or attachment metadata to receive a fresh URL.

Use `MailboxUploadAttachment` to upload bytes and pass the returned `blob_id` into `MailboxSendMessage` attachments. Inline base64 attachments remain available in the generated send body shape for small payloads.

`MailboxStreamEvents` exposes the Mailbox SSE endpoint for clients that want live `message.received` events.

## Live events over WebSocket

`OpenEventStream` opens one socket for the mailboxes you name, or for every mailbox the credential can read when `MailboxIDs` is empty. It reconnects with jittered backoff and resumes from the last event it delivered, so the loop below needs no reconnect code.

```go
stream, err := mailbox.OpenEventStream(ctx, mailbox.EventStreamConfig{
	APIKey:     os.Getenv("QUBRICS_MAILBOX_API_KEY"),
	EventTypes: []string{"message.received"},
})
if err != nil {
	panic(err)
}
defer stream.Close()

for event := range stream.Events() {
	if event.EventType == mailbox.EventTypeSyncRequired {
		// Some events could not be replayed: read GET /mailbox/changes.
		continue
	}
	fmt.Println(event.ID, event.Data.MailboxID)
}
// Err is nil after Close, the context error after cancellation,
// or ErrEventStreamRevoked once the credential expires or is revoked.
fmt.Println(stream.Err())
```

`StreamEvents` runs the same loop with a callback. `stream.Subscribe` replaces the subscription; if the server rejects it, the earlier one stays in force and the error is an `*EventStreamError` with its code. Delivery is at least once, so deduplicate on `event.ID`.

## Client options

- `WithBaseURL` overrides the API base URL.
- `WithHTTPClient` supplies the base HTTP client.
- `WithRetryOptions` configures retry and rate-limit backoff behaviour.
- `IfMatch` and `IfNoneMatch` set conditional request headers where supported.
- `APIErrorFromResponse` maps generated error responses into `core.APIError`.

## Documentation

- Mailbox guide: <https://qubrics.com/docs/guides/mailboxes>
- Mailbox API: <https://qubrics.com/docs/mailbox-api/introduction>
- Go reference: <https://pkg.go.dev/qubrics.com/go/v5/mailbox>
