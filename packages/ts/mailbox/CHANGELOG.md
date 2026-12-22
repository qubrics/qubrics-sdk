# Changelog

## [3.3.2](https://github.com/qubrics/qubrics-sdk/compare/ts-mailbox-v3.3.1...ts-mailbox-v3.3.2) (2026-12-22)


### Bug Fixes

* **ts:** re-release the live events fix whose npm publish failed ([#607](https://github.com/qubrics/qubrics-sdk/issues/607)) ([c66d2bd](https://github.com/qubrics/qubrics-sdk/commit/c66d2bd86466fcdf507d49007928e2ebdf477fc3))

## [3.3.1](https://github.com/qubrics/qubrics-sdk/compare/ts-mailbox-v3.3.0...ts-mailbox-v3.3.1) (2026-12-22)

> Not published to npm. The `ts-mailbox-v3.3.1` tag exists on GitHub only: its npm publish failed on repository drift (run 51128576455). The next patch release ships these changes.


### Bug Fixes

* **mailbox:** connect live events to the host that serves them ([#597](https://github.com/qubrics/qubrics-sdk/issues/597)) ([c340b7d](https://github.com/qubrics/qubrics-sdk/commit/c340b7d31240cda8445d362d952c645d21b30459))

## [3.3.0](https://github.com/qubrics/qubrics-sdk/compare/ts-mailbox-v3.2.0...ts-mailbox-v3.3.0) (2026-12-21)


### Features

* default the Management and Mailbox SDKs and CLI to api.qubrics.com/v1 ([#1392](https://github.com/qubrics/qubrics-sdk/issues/1392)) ([#475](https://github.com/qubrics/qubrics-sdk/issues/475)) ([39550c4](https://github.com/qubrics/qubrics-sdk/commit/39550c45338bbc1d150af1e67f56e2a7bc8bc69b))
* **mailbox:** follow mailbox events over the WebSocket, with CLI --socket (qubrics[#1297](https://github.com/qubrics/qubrics-sdk/issues/1297)) ([#566](https://github.com/qubrics/qubrics-sdk/issues/566)) ([be89ca5](https://github.com/qubrics/qubrics-sdk/commit/be89ca56464cdf3e3801cfe3adca26c68ce65102))
* **mailbox:** socket helpers carry the full event catalogue (qubrics[#2416](https://github.com/qubrics/qubrics-sdk/issues/2416)) ([#570](https://github.com/qubrics/qubrics-sdk/issues/570)) ([50487d8](https://github.com/qubrics/qubrics-sdk/commit/50487d8be82d3bd29f3ec9a88d06c14b9aa0a839))
* **mailbox:** type delivery-outcome socket frames as sent (qubrics/qubrics[#2416](https://github.com/qubrics/qubrics-sdk/issues/2416)) ([#571](https://github.com/qubrics/qubrics-sdk/issues/571)) ([81a77d4](https://github.com/qubrics/qubrics-sdk/commit/81a77d412466b2218fec240d2fe3c982295765c5))

## [3.2.0](https://github.com/qubrics/qubrics-sdk/compare/ts-mailbox-v3.1.3...ts-mailbox-v3.2.0) (2026-12-19)


### Features

* **mailbox:** add the OCR opt-in to attachment text in SDKs, CLI and MCP (qubrics[#1269](https://github.com/qubrics/qubrics-sdk/issues/1269)) ([#545](https://github.com/qubrics/qubrics-sdk/issues/545)) ([d235c09](https://github.com/qubrics/qubrics-sdk/commit/d235c090972b6799b495fad76c60041236923b3a))

## [3.1.3](https://github.com/qubrics/qubrics-sdk/compare/ts-mailbox-v3.1.2...ts-mailbox-v3.1.3) (2026-12-13)


### Bug Fixes

* **ts:** re-release the TypeScript packages whose npm publish failed ([#516](https://github.com/qubrics/qubrics-sdk/issues/516)) ([5e908dd](https://github.com/qubrics/qubrics-sdk/commit/5e908dd108e41626e6f6e4017f5c9b6c1572b6d8))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @qubrics/core bumped to 2.1.3

## [3.1.2](https://github.com/qubrics/qubrics-sdk/compare/ts-mailbox-v3.1.1...ts-mailbox-v3.1.2) (2026-12-13)

> Not published to npm. The `ts-mailbox-v3.1.2` tag exists on GitHub only: its npm publish failed on repository drift (run 49079765891). The next patch release ships these changes.


### Bug Fixes

* **core:** accept smx_int_ keys on Mailbox and Sending clients and the CLI ([#490](https://github.com/qubrics/qubrics-sdk/issues/490)) ([00f3623](https://github.com/qubrics/qubrics-sdk/commit/00f3623d5c2acfadc3ac0cb4f4a7eb47fa848200)), closes [#468](https://github.com/qubrics/qubrics-sdk/issues/468)


### Reverts

* "docs: regenerate SDKs for the attachment content_type description" ([#508](https://github.com/qubrics/qubrics-sdk/issues/508)) ([#509](https://github.com/qubrics/qubrics-sdk/issues/509)) ([aa06ee7](https://github.com/qubrics/qubrics-sdk/commit/aa06ee72cf37eff129e908992f9a2d1e533afa16))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @qubrics/core bumped to 2.1.2

## [3.1.1](https://github.com/qubrics/qubrics-sdk/compare/ts-mailbox-v3.1.0...ts-mailbox-v3.1.1) (2026-12-09)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @qubrics/core bumped to 2.1.1

## [3.1.0](https://github.com/qubrics/qubrics-sdk/compare/ts-mailbox-v3.0.0...ts-mailbox-v3.1.0) (2026-12-09)


### Features

* generate API key management SDK and CLI operations ([a4dff19](https://github.com/qubrics/qubrics-sdk/commit/a4dff19ac8381b9f489e26e44de3768c554821a5))


### Bug Fixes

* **sdk:** finish Qubrics-first SDK source rebrand ([496b6a7](https://github.com/qubrics/qubrics-sdk/commit/496b6a7763e4320da049d4ec4fe185dbe41c93b1))
* **sdk:** remove calendar bindings from generated clients ([128169a](https://github.com/qubrics/qubrics-sdk/commit/128169a811c51f71d9c8440b2386b6c5029ee2af))
* **sdk:** withhold remaining calendar bindings at generation ([27c2cd1](https://github.com/qubrics/qubrics-sdk/commit/27c2cd1be5fcdcc5376be7a06223a0eca1e8a4ae))

## [3.0.0](https://github.com/qubrics/qubrics-sdk/compare/ts-mailbox-v2.0.2...ts-mailbox-v3.0.0) (2026-11-07)


### Features

* **mailbox:** expose durable drafts and agent-email workflows ([bb2f462](https://github.com/qubrics/qubrics-sdk/commit/bb2f462447affd43b3b175b9625068f1a02e3172))
* **mailbox:** expose durable drafts and agent-email workflows ([7e867c5](https://github.com/qubrics/qubrics-sdk/commit/7e867c5bd7b7c85add27c7c04e036997ae57dbc4))
* **mailbox:** expose permitted sender choices to consumers ([#317](https://github.com/qubrics/qubrics-sdk/issues/317)) ([7ac3dc1](https://github.com/qubrics/qubrics-sdk/commit/7ac3dc1c08915ec12477171a49edb87b3d482f39))
* preserve integration contracts with Qubrics aliases ([722fbab](https://github.com/qubrics/qubrics-sdk/commit/722fbab2f98248d17b4878dd5149a35a711d5a18))
* rename TypeScript packages and CLI to Qubrics ([3eb0997](https://github.com/qubrics/qubrics-sdk/commit/3eb0997b379d94b99659112d3c263ae59db7b14c))
* rename TypeScript packages and CLI to Qubrics ([3323298](https://github.com/qubrics/qubrics-sdk/commit/332329891a44912867b2386c727f56241d714572))


### Bug Fixes

* preserve webhook variants and own calendar lifecycle fixtures ([49d4604](https://github.com/qubrics/qubrics-sdk/commit/49d4604235528b2fd56ac0bb51d55c244a18f771))
* regenerate SDKs from current calendar and webhook contracts ([276082c](https://github.com/qubrics/qubrics-sdk/commit/276082cb5e525c0a6fb1e521858846cbd21c8714))
* regenerate SDKs from current calendar and webhook contracts ([d728ea8](https://github.com/qubrics/qubrics-sdk/commit/d728ea87ac3f0aeebdb6380ad3bd515bac63d413))
* sync generated Qubrics API defaults ([#351](https://github.com/qubrics/qubrics-sdk/issues/351)) ([388a410](https://github.com/qubrics/qubrics-sdk/commit/388a4107d25e6cf94a7c7704b094f8765f851be3))

## [2.0.2](https://github.com/Sendmux/sendmux-sdk/compare/ts-mailbox-v2.0.1...ts-mailbox-v2.0.2) (2026-09-21)


### Fixed

* **Nullable references and threading headers:** `MailboxMessageContent`, `MailboxRawBody` and `MailboxSubmissionEnvelopeAddress` were declared nullable at the type itself while the responses wrapped them in `& { [key: string]: unknown }` intersections, a composition a `null` value can never satisfy, so a `null` `content`, `raw_body` or `mail_from` was invisible to the compiler; nullability now sits on the properties that carry it — `MailboxBatchGetItem.content: MailboxMessageContent | null`, `MailboxBatchGetItem.raw_body: MailboxRawBody | null` and `MailboxSubmissionEnvelope.mail_from: MailboxSubmissionEnvelopeAddress | null` — and `MailboxMessageContentResponse.data`, `MailboxThreadContentResponse.data`, `MailboxRawBodyResponse.data` and `MailboxSubmissionEnvelope.rcpt_to` are the plain named types. `MailboxMessage` now declares `message_id`, `in_reply_to` and `references` (`Array<string>`, angle brackets removed) and `reply_to` (`Array<MailboxAddress>`), matching the deployed app schema. No operation was added, removed or renamed, and no request type changed.

### Bug Fixes

* **ts-mailbox:** regenerate mailbox types from the deployed v1.8.250 schema ([3c7ca7e](https://github.com/Sendmux/sendmux-sdk/commit/3c7ca7ecfc044b76fd06a43d662cddb921d6649a))

## [2.0.1](https://github.com/Sendmux/sendmux-sdk/compare/ts-mailbox-v2.0.0...ts-mailbox-v2.0.1) (2026-09-19)


### Bug Fixes

* regenerate SDKs from the deployed flattened response schemas (docs 86b0f45) ([628b161](https://github.com/Sendmux/sendmux-sdk/commit/628b161d2692775ac1f4830c1d64c024ba04ed83))
* **ts-mailbox:** regenerate flattened mailbox response types ([6d297d1](https://github.com/Sendmux/sendmux-sdk/commit/6d297d15d506b22ab6935bd537070a4b5dbb5c30))

## [2.0.0](https://github.com/Sendmux/sendmux-sdk/compare/ts-mailbox-v1.6.0...ts-mailbox-v2.0.0) (2026-09-18)

### Changed

* **Breaking:** `mailboxListThreadMessages` returns `MailboxThreadMessageSummaryCursorListResponse`, whose `meta.thread_id` is required and whose optional `meta.sync_state` is typed; thread-message results you construct (fixtures, mocks, annotated wrappers) must now supply `thread_id`, while reading results is unaffected. `mailboxListMessages` keeps `MailboxMessageSummaryCursorListResponse`; identity, submission, quota, and thread list responses expose optional typed state metadata (`identity_state`, `query_state`, `sync_state`) ([87f54eb](https://github.com/Sendmux/sendmux-sdk/commit/87f54eb1679994ddcbdd68ad25d674ad6978f57f)). See [Migrate from 1.x to 2.0](README.md#migrate-from-1x-to-20).

### Bug Fixes

* prepare mailbox SDK major releases ([dc01472](https://github.com/Sendmux/sendmux-sdk/commit/dc014724f7f6eb6b93293e6acbcc1a36c5060ebb))
* **sdk:** preserve streaming arguments and prepare PHP OAuth release ([#207](https://github.com/Sendmux/sendmux-sdk/issues/207)) ([c534588](https://github.com/Sendmux/sendmux-sdk/commit/c53458875cef0bbd601c982308d84bc4e87c961c))

## [1.6.0](https://github.com/Sendmux/sendmux-sdk/compare/ts-mailbox-v1.5.0...ts-mailbox-v1.6.0) (2026-09-10)


### Features

* add REST OAuth clients and CLI token lifecycle ([cc4a3aa](https://github.com/Sendmux/sendmux-sdk/commit/cc4a3aa6110378641418a94455ed5b9a986e65ff))


### Bug Fixes

* resolve TypeScript credential providers once per request ([4740163](https://github.com/Sendmux/sendmux-sdk/commit/474016356e4e307497ef875acbf62a988e16f96c))

## [1.5.0](https://github.com/Sendmux/sendmux-sdk/compare/ts-mailbox-v1.4.1...ts-mailbox-v1.5.0) (2026-09-08)


### Features

* expose short-lived attachment download URLs, upload intents, typed event streaming, and file attachment helpers

* add connection checks across SDKs, CLI and MCP ([77f449e](https://github.com/Sendmux/sendmux-sdk/commit/77f449e2c8cba49bc8bc84c49c35baa61120866a))
* **sdk:** add connection checks across clients, CLI and MCP ([3e02c67](https://github.com/Sendmux/sendmux-sdk/commit/3e02c67dcab45e37dad7abbdd4c4e1bd0b1fbbe6))

## [1.4.1](https://github.com/Sendmux/sendmux-sdk/compare/ts-mailbox-v1.4.0...ts-mailbox-v1.4.1) (2026-08-19)


### Bug Fixes

* **ts:** preserve nullable enum members ([40868fe](https://github.com/Sendmux/sendmux-sdk/commit/40868fee3ea8ccd4f40ef4588ce942980a3329ff))

## [1.4.0](https://github.com/Sendmux/sendmux-sdk/compare/ts-mailbox-v1.3.0...ts-mailbox-v1.4.0) (2026-07-22)


### Features

* add @sendmux/ai-sdk and langchain-sendmux framework wrapper packages ([1884e8d](https://github.com/Sendmux/sendmux-sdk/commit/1884e8dba80778fe71b90a49d4e4e4b9a77f5da1))

## [1.3.0](https://github.com/Sendmux/sendmux-sdk/compare/ts-mailbox-v1.2.0...ts-mailbox-v1.3.0) (2026-07-08)


### Features

* **sdk:** add sending attachment upload surfaces ([#96](https://github.com/Sendmux/sendmux-sdk/issues/96)) ([b8f9d5f](https://github.com/Sendmux/sendmux-sdk/commit/b8f9d5fe3c1ae510db82ce05c55cbcad92b43b44))

## [1.2.0](https://github.com/Sendmux/sendmux-sdk/compare/ts-mailbox-v1.1.0...ts-mailbox-v1.2.0) (2026-07-03)


### Features

* **sdk:** add zero-context attachment uploads ([a4352ec](https://github.com/Sendmux/sendmux-sdk/commit/a4352ecfd6f2da37c908387450fea141363d0b81))
* **sdk:** make mailbox attachments agent-ready ([6a145ab](https://github.com/Sendmux/sendmux-sdk/commit/6a145ab1f2735d77783fb36e84aeeeb9bc747827))
* **sdk:** make mailbox attachments agent-ready ([457ed62](https://github.com/Sendmux/sendmux-sdk/commit/457ed62cf32c91aeac1cfe230d50f4f0b922e7cb))


### Bug Fixes

* **sdk:** harden attachment helper streaming ([f848991](https://github.com/Sendmux/sendmux-sdk/commit/f8489914c035b2ef032a0dead4b4bedcc30172ba))
* **sdk:** preserve attachment compatibility checks ([e92a1c2](https://github.com/Sendmux/sendmux-sdk/commit/e92a1c250a062f2f39a4f78c166c9e3a743e97ee))
* **sdk:** regenerate attachment download auth models ([6803890](https://github.com/Sendmux/sendmux-sdk/commit/6803890bad5aba610d5c6ad16ca98d7186ef9347))
* **sdk:** tolerate realtime events without attachments ([2d2b117](https://github.com/Sendmux/sendmux-sdk/commit/2d2b117945445b0478cf3f1d4f07b1038097f05f))

## [1.1.0](https://github.com/Sendmux/sendmux-sdk/compare/ts-mailbox-v1.0.1...ts-mailbox-v1.1.0) (2026-07-01)


### Features

* add TypeScript SDK reference implementation ([3b38a86](https://github.com/Sendmux/sendmux-sdk/commit/3b38a860d5ff6c2d6bfb30e7f75e1405b6ab3e45))

## [1.0.1](https://github.com/Sendmux/sendmux-sdk/compare/ts-mailbox-v1.0.0...ts-mailbox-v1.0.1) (2026-07-01)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @sendmux/core bumped to 1.1.0

## 1.0.0 (2026-05-30)


### Features

* add TypeScript SDK reference implementation ([3b38a86](https://github.com/Sendmux/sendmux-sdk/commit/3b38a860d5ff6c2d6bfb30e7f75e1405b6ab3e45))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @sendmux/core bumped to 1.0.0
