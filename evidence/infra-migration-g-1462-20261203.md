# API key SDK and CLI generation

This change implements the generated SDK and CLI portion of [qubrics/qubrics#1462](https://github.com/qubrics/qubrics/issues/1462). Both snapshots come from [qubrics/docs at 782f498f](https://github.com/qubrics/docs/commit/782f498fe9a540a14b07b0354da1a36e84798d82). The OpenAPI canary matched both snapshots against the serving APIs. The Management snapshot covers the five key operations and the permission catalogue.

## Verification

- The first generation run failed the surface gate with `managementCreateApiKey: missing TypeScript SDK operation export`. All five existing language generators omitted the published `API keys` tag. After adding it, all five generated the key methods, and the surface gate passed for 124 operations.
- The Rust contract test initially failed with `no method named list_api_keys`. After generation it exercised all six methods over HTTP. The scoped-key case failed with `InvalidApiKeySurface { expected: Root }` before the client accepted scoped team keys. The nine public contract tests passed after the fix.
- The CLI fixture initially rejected the `smx_int_` credential. The CLI check passed with a root and scoped team credential for create, and a mailbox credential for the catalogue. It checks that create sends one request with the scopes and mailbox resource and prints the synthetic secret once per invocation. The fixture checks stderr and its isolated home for persisted secrets.
- The live test plan grew by three reads and three writes. The general runner keeps the new writes blocked because it has no owned key fixtures. It can discover a key by public ID for its read-only detail check.

## Production CLI proof

Approved as 1462 A on 3 December 2026. The built CLI from `65cc58dc` checked the existing Personal issuer and its grants before creating one key in Roshan Personal (team 125). The request specified a ten-minute expiry, `analytics.*` and one mailbox resource. Create returned the secret, read omitted it and revoke returned `deleted: true` in the same run. The run exited 0, sent zero emails and removed the temporary issuer credential file. No issuer was created and no direct database write was performed.

```text
qubrics management:create-api-key --idempotency-key "638e0869-5bcd-495d-9e90-3694ee27d25c" --body \{\"name\":\"CLI\ proof\ 1462\ 638e0869-5bcd-495d-9e90-3694ee27d25c\"\,\"scopes\":\[\"analytics.\*\"\]\,\"resources\":\[\{\"type\":\"mailbox\"\,\"id\":\"mbx_mzzcnf0gjmh7o5q6xlw78fam\"\}\]\,\"expires_at\":\"2026-12-03T03:50:43.463Z\"\} --json
{"ok":true,"data":{"id":"smx_zhm664djmv4gr1o9zyyh2o8n","name":"CLI proof 1462 638e0869-5bcd-495d-9e90-3694ee27d25c","scopes":["analytics.*"],"resources":[{"type":"mailbox","id":"mbx_mzzcnf0gjmh7o5q6xlw78fam"}],"secret":"[redacted]"},"meta":{"request_id":"req_h2lzt4l7c1txx14658nooq20"}}
qubrics management:get-api-key --path public_id=smx_zhm664djmv4gr1o9zyyh2o8n --json
{"ok":true,"data":{"id":"smx_zhm664djmv4gr1o9zyyh2o8n","name":"CLI proof 1462 638e0869-5bcd-495d-9e90-3694ee27d25c","scopes":["analytics.*"],"resources":[{"type":"mailbox","id":"mbx_mzzcnf0gjmh7o5q6xlw78fam"}]},"meta":{"request_id":"req_rymb5hkr8pz1wx5adofb51f4"}}
qubrics management:revoke-api-key --path public_id=smx_zhm664djmv4gr1o9zyyh2o8n --json
{"ok":true,"data":{"id":"smx_zhm664djmv4gr1o9zyyh2o8n","deleted":true},"meta":{"request_id":"req_oia7ui0l42hq7dx2qlnza78u"}}
```

## Release

Package publication is held for the combined SDK, CLI and MCP cutover in [qubrics/qubrics#1513](https://github.com/qubrics/qubrics/issues/1513).

This regeneration carries an upstream compatibility change from [qubrics/qubrics#1485](https://github.com/qubrics/qubrics/issues/1485). The published input narrows mailbox sending-policy scopes to team and inbox. The previously released TypeScript Management client and CLI exposed the three removed scopes.

The Rust generated reads support normal JSON responses. Conditional reads remain partial. The existing TypeScript transport also treats a bodyless HTTP 304 as an error, which affects the CLI when it supplies a matching ETag.
