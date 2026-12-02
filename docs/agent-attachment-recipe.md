# Wait for an email and read an attachment

## Assumptions

1. The agent is connected to the Qubrics Mailbox MCP surface. See the [MCP package README](../packages/python/mcp/README.md).
2. The mailbox credential has permission to read messages and attachments.

## MCP workflow

1. Wait for the message with `qubrics_mailbox_wait_for_message`.
   - Suggested arguments `{"timeout_seconds": 20, "has_attachment": true}`.
   - If `matched=false`, call the tool again.

2. Inspect the message.
   - Use the returned message summary and `attachments` array.
   - If you need the full message, call `qubrics_mailbox_get_message`.

3. Call `qubrics_mailbox_read_attachment` with `message_id` and `attachment_id`.
   - For small text attachments, use the returned `data.text`.

4. For binary or oversized attachments, fetch the URL in `data.resource_link.uri` or `data.download_url` with an HTTP GET outside model context. Omit the `Authorization` header.
   - Call `qubrics_mailbox_get_attachment` if you only need the metadata or need to refresh an expired download link.

## Upload and send

- For Mailbox sends, pass the `filename`, exact `size_bytes` and `presign_upload_url=true` to `qubrics_mailbox_upload_attachment`. PUT the file with the returned headers outside model context. Read `data.blob_id` from the upload response and include `blob_id`, `filename` and `content_type` in the attachment for `qubrics_mailbox_send_message`.
- For Sending API sends, pass the `filename` and exact `size_bytes` to `qubrics_sending_create_attachment_upload`. PUT the file with the returned headers outside model context. Pass `{"attachment_id": "att_..."}` in `qubrics_sending_send_email`'s `attachments` array, replacing `att_...` with the returned ID.
- Reserve inline base64 for small agent-authored files. The CLI's `--attach` flag and SDK file helpers upload the file and send the attachment reference for you. See the [attachment workflow](../packages/python/mcp/README.md#attachment-workflow-for-agents).
