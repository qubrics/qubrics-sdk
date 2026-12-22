# Changelog

## [5.2.1](https://github.com/qubrics/qubrics-sdk/compare/go/v5.2.0...go/v5.2.1) (2026-12-22)


### Bug Fixes

* **mailbox:** connect live events to the host that serves them ([#597](https://github.com/qubrics/qubrics-sdk/issues/597)) ([c340b7d](https://github.com/qubrics/qubrics-sdk/commit/c340b7d31240cda8445d362d952c645d21b30459))

## [5.2.0](https://github.com/qubrics/qubrics-sdk/compare/go/v5.1.0...go/v5.2.0) (2026-12-22)


### Features

* default the Sending SDKs and CLI to api.qubrics.com/v1 (qubrics/qubrics[#2399](https://github.com/qubrics/qubrics-sdk/issues/2399)) ([#585](https://github.com/qubrics/qubrics-sdk/issues/585)) ([a391c04](https://github.com/qubrics/qubrics-sdk/commit/a391c047885982a83b544d570e4636bd62b7ea14))

## [5.1.0](https://github.com/qubrics/qubrics-sdk/compare/go/v5.0.1...go/v5.1.0) (2026-12-21)


### Features

* default the Management and Mailbox SDKs and CLI to api.qubrics.com/v1 ([#1392](https://github.com/qubrics/qubrics-sdk/issues/1392)) ([#475](https://github.com/qubrics/qubrics-sdk/issues/475)) ([39550c4](https://github.com/qubrics/qubrics-sdk/commit/39550c45338bbc1d150af1e67f56e2a7bc8bc69b))
* **go:** live mailbox events socket client (qubrics[#1299](https://github.com/qubrics/qubrics-sdk/issues/1299)) ([#564](https://github.com/qubrics/qubrics-sdk/issues/564)) ([03154d7](https://github.com/qubrics/qubrics-sdk/commit/03154d7b77979a89720b0e106013d8fb83c9f66e))
* **mailbox:** add the OCR opt-in to attachment text in SDKs, CLI and MCP (qubrics[#1269](https://github.com/qubrics/qubrics-sdk/issues/1269)) ([#545](https://github.com/qubrics/qubrics-sdk/issues/545)) ([d235c09](https://github.com/qubrics/qubrics-sdk/commit/d235c090972b6799b495fad76c60041236923b3a))
* **mailbox:** socket helpers carry the full event catalogue (qubrics[#2416](https://github.com/qubrics/qubrics-sdk/issues/2416)) ([#570](https://github.com/qubrics/qubrics-sdk/issues/570)) ([50487d8](https://github.com/qubrics/qubrics-sdk/commit/50487d8be82d3bd29f3ec9a88d06c14b9aa0a839))


### Bug Fixes

* **docs:** name smx_int_ keys on the SDK package pages (qubrics/qubrics[#2429](https://github.com/qubrics/qubrics-sdk/issues/2429)) ([#573](https://github.com/qubrics/qubrics-sdk/issues/573)) ([49c8772](https://github.com/qubrics/qubrics-sdk/commit/49c8772f1fa54ce0a4db82e54b8b943223c0ae13))
* **gateway:** cap supplier order at two providers and describe it as provider order (qubrics[#1367](https://github.com/qubrics/qubrics-sdk/issues/1367)) ([#525](https://github.com/qubrics/qubrics-sdk/issues/525)) ([cf26962](https://github.com/qubrics/qubrics-sdk/commit/cf269621fec81862a0901b6f0d22661a5360aea7))
* **management:** sync the webhook mailbox_id description from live OpenAPI (qubrics[#2359](https://github.com/qubrics/qubrics-sdk/issues/2359)) ([#558](https://github.com/qubrics/qubrics-sdk/issues/558)) ([fc17941](https://github.com/qubrics/qubrics-sdk/commit/fc17941aa4c7980f5093289af46b81d65ed99e2a))

## [5.0.1](https://github.com/qubrics/qubrics-sdk/compare/go/v5.0.0...go/v5.0.1) (2026-12-13)


### Bug Fixes

* accept smx_int_ keys on Mailbox and Sending in Rust, MCP, AI SDK and LangChain ([#493](https://github.com/qubrics/qubrics-sdk/issues/493)) ([43e405a](https://github.com/qubrics/qubrics-sdk/commit/43e405a02bef470853d1f9a418fc9494901619ca)), closes [#492](https://github.com/qubrics/qubrics-sdk/issues/492)
* **core:** accept smx_int_ keys on Mailbox and Sending clients and the CLI ([#490](https://github.com/qubrics/qubrics-sdk/issues/490)) ([00f3623](https://github.com/qubrics/qubrics-sdk/commit/00f3623d5c2acfadc3ac0cb4f4a7eb47fa848200)), closes [#468](https://github.com/qubrics/qubrics-sdk/issues/468)


### Reverts

* "docs: regenerate SDKs for the attachment content_type description" ([#508](https://github.com/qubrics/qubrics-sdk/issues/508)) ([#509](https://github.com/qubrics/qubrics-sdk/issues/509)) ([aa06ee7](https://github.com/qubrics/qubrics-sdk/commit/aa06ee72cf37eff129e908992f9a2d1e533afa16))

## [5.0.0](https://github.com/qubrics/qubrics-sdk/compare/go/v4.1.0...go/v5.0.0) (2026-12-11)


### ⚠ BREAKING CHANGES

* **go:** Go import path is qubrics.com/go/v5. Error response types wrap ApiError with the response headers: read res.Response.Error instead of res.Error.

### Features

* **go:** move the Go module to qubrics.com/go/v5 ([#1364](https://github.com/qubrics/qubrics-sdk/issues/1364)) ([6ce1153](https://github.com/qubrics/qubrics-sdk/commit/6ce11537797179b2cc82e60555339d5dbee01dd9))
* **management:** request a resource limit increase ([#1364](https://github.com/qubrics/qubrics-sdk/issues/1364)) ([035ac35](https://github.com/qubrics/qubrics-sdk/commit/035ac35bbec8275cee4552e77d5f1a05b117d08f))

## [4.1.0](https://github.com/qubrics/qubrics-sdk/compare/go/v4.0.0...go/v4.1.0) (2026-12-09)


### Features

* add gateway SDK surfaces ([9bec360](https://github.com/qubrics/qubrics-sdk/commit/9bec360c0aab56f0556a8129e4afa8ea2ae88bac))
* generate API key management SDK and CLI operations ([a4dff19](https://github.com/qubrics/qubrics-sdk/commit/a4dff19ac8381b9f489e26e44de3768c554821a5))
* **sdk:** add per-key spend limits and drop retired Free/Pro wording ([5cc7682](https://github.com/qubrics/qubrics-sdk/commit/5cc7682af3cd03fa18db01726084ea1a7123a90c))
* **sdk:** add per-key spend limits and drop retired Free/Pro wording ([8a42086](https://github.com/qubrics/qubrics-sdk/commit/8a4208667d3aa62f0fd1dcd62566f08a4b8f8fe8))


### Bug Fixes

* return supplier_rate_limited without same-key retry in all SDKs ([5ee1661](https://github.com/qubrics/qubrics-sdk/commit/5ee1661e5b18aebcb691e4f05798b3081295f13a))
* **sdk:** finish Qubrics-first SDK source rebrand ([496b6a7](https://github.com/qubrics/qubrics-sdk/commit/496b6a7763e4320da049d4ec4fe185dbe41c93b1))
* **sdk:** remove retired calendar bindings and filters ([3d646e8](https://github.com/qubrics/qubrics-sdk/commit/3d646e88198cc6166c36d0f165dd68d8a84c536b))
* **sdk:** remove retired calendar bindings and filters ([27a8145](https://github.com/qubrics/qubrics-sdk/commit/27a8145e83afc82a8528cf48977fab0463eb3ca2))

## [4.0.0](https://github.com/qubrics/qubrics-sdk/compare/go/v3.0.0...go/v4.0.0) (2026-11-22)


### ⚠ BREAKING CHANGES

* **go:** update native module imports and API defaults

### Features

* add compatible integration aliases ([dff5cb8](https://github.com/qubrics/qubrics-sdk/commit/dff5cb89bccb5840d55071d23f79ff88c7e58040))
* **go:** update native module imports and API defaults ([8de0a05](https://github.com/qubrics/qubrics-sdk/commit/8de0a05c09088507709af92e3f4fb11729ffea0b))
* **mailbox:** expose durable drafts and agent-email workflows ([bb2f462](https://github.com/qubrics/qubrics-sdk/commit/bb2f462447affd43b3b175b9625068f1a02e3172))
* **mailbox:** expose durable drafts and agent-email workflows ([7e867c5](https://github.com/qubrics/qubrics-sdk/commit/7e867c5bd7b7c85add27c7c04e036997ae57dbc4))
* **mailbox:** expose permitted sender choices to consumers ([#317](https://github.com/qubrics/qubrics-sdk/issues/317)) ([7ac3dc1](https://github.com/qubrics/qubrics-sdk/commit/7ac3dc1c08915ec12477171a49edb87b3d482f39))
* preserve integration contracts with aliases ([722fbab](https://github.com/qubrics/qubrics-sdk/commit/722fbab2f98248d17b4878dd5149a35a711d5a18))


### Bug Fixes

* **go:** retain mail webhook models ([4416e3c](https://github.com/qubrics/qubrics-sdk/commit/4416e3cec4e5cff2440f7aff8cbd6e5cd4b70c5e))
* preserve legacy SDK compatibility with dual aliases ([4910037](https://github.com/qubrics/qubrics-sdk/commit/491003792dd742cb2c83e4a09501abdf4f4458c9))
* preserve webhook variants and fixture ownership ([49d4604](https://github.com/qubrics/qubrics-sdk/commit/49d4604235528b2fd56ac0bb51d55c244a18f771))
* regenerate SDKs from current webhook contracts ([276082c](https://github.com/qubrics/qubrics-sdk/commit/276082cb5e525c0a6fb1e521858846cbd21c8714))
* regenerate SDKs from current webhook contracts ([d728ea8](https://github.com/qubrics/qubrics-sdk/commit/d728ea87ac3f0aeebdb6380ad3bd515bac63d413))
* **sdk:** preserve mail consumers ([d481266](https://github.com/qubrics/qubrics-sdk/commit/d481266dd8f4c3f3791c4627a05c49d8eee53374))
* **sdk:** preserve timestamps and fixture prerequisites ([894ee58](https://github.com/qubrics/qubrics-sdk/commit/894ee580c8331ac19f80a3778300f265a1a39300))
* **sdk:** remove excluded bindings from generated clients ([128169a](https://github.com/qubrics/qubrics-sdk/commit/128169a811c51f71d9c8440b2386b6c5029ee2af))
* **sdk:** exclude remaining bindings outside the selected surfaces ([27c2cd1](https://github.com/qubrics/qubrics-sdk/commit/27c2cd1be5fcdcc5376be7a06223a0eca1e8a4ae))

## [3.0.0](https://github.com/Sendmux/sendmux-sdk/compare/go/v2.0.0...go/v3.0.0) (2026-09-21)


### Changed

* **Breaking:** the module path is `sendmux.ai/go/v3` (tag `go/v3.0.0`). Change the `go.mod` requirement and every `sendmux.ai/go/v2/...` import to `sendmux.ai/go/v3/...` together, then `go mod tidy`; v2 (`sendmux.ai/go/v2`, last release `go/v2.0.0`) and v1 (`sendmux.ai/go`, `go/v1.6.1`) are unchanged and not retracted ([<MODULE_SHA_SHORT>](https://github.com/Sendmux/sendmux-sdk/commit/<MODULE_SHA>)). See [Version 3 migration](README.md#version-3-migration).
* **Breaking (management):** in the eight `Provider{Create,Update}BodyQuotasPer{Day,Hour,Minute,Second}` unions the object member is the `ProviderQuotaRange` field; the `Nil<Union>1` member *field* is removed. The former member API — the `Nil<Union>1<Union>` constant, `IsNil<Union>1`, `SetNil<Union>1`, `GetNil<Union>1` and `NewNil<Union>1<Union>` — is kept as deprecated shims over the `ProviderQuotaRange` and `Null` members and encodes the same JSON; only direct reads or writes of the removed field must move to `GetProviderQuotaRange`/`SetProviderQuotaRange` ([628561d](https://github.com/Sendmux/sendmux-sdk/commit/628561d72e4094163b742923211140a6618755e2), shims [a1bbfdb](https://github.com/Sendmux/sendmux-sdk/commit/a1bbfdb1900fe0b86b87d74c1ba55cf9ca445e64)).
* **Breaking (mailbox, management):** five fields are the plain canonical type instead of a `Nil…` wrapper because the API never returns `null` there — `MailboxMessageContentResponse.Data` (`MailboxMessageContent`), `MailboxRawBodyResponse.Data` (`MailboxRawBody`), `MailboxThreadContentResponse.Data` (`[]MailboxMessageContent`), `MailboxSubmissionEnvelope.RcptTo` (`[]MailboxSubmissionEnvelopeAddress`) and `MailboxAppPasswordResult.Credential` (`MailboxCredential`). `resp.Data.Value.Body` becomes `resp.Data.Body`; `.Null`, `.IsNull()` and `.SetTo(v)` on those fields go away. Every other removed type name is a deprecated alias of its replacement (`mailbox/deprecated_aliases.go`, `management/deprecated_aliases.go`), so v2.0.0 code needs only the import-path change plus these two adjustments ([628561d](https://github.com/Sendmux/sendmux-sdk/commit/628561d72e4094163b742923211140a6618755e2)).

### Added

* **mailbox:** `MailboxMessage.MessageID`, `MailboxMessage.InReplyTo`, `MailboxMessage.References` (`[]string`) and `MailboxMessage.ReplyTo` (`[]MailboxAddress`), which the API always returned ([99bf0b1](https://github.com/Sendmux/sendmux-sdk/commit/99bf0b15b521cba5889346ef1c3a283d74c9e617)).

### ⚠ BREAKING CHANGES

* **go:** the module path is sendmux.ai/go/v3 (tag go/v3.0.0). Change the go.mod requirement and every sendmux.ai/go/v2/... import to sendmux.ai/go/v3/... together, then run go mod tidy; sendmux.ai/go/v2 v2.0.0 and sendmux.ai/go v1.6.1 keep working unchanged and are not retracted. See the README section "Version 3 migration".
* **go:** the Go mailbox and management packages drop the Nil<Union>1 member fields of the eight provider quota unions and de-wrap five nullable fields to their canonical types; see the evidence file for the full list.

### Bug Fixes

* **go:** keep the quota union member API of v2.0.0 as deprecated shims ([a1bbfdb](https://github.com/Sendmux/sendmux-sdk/commit/a1bbfdb1900fe0b86b87d74c1ba55cf9ca445e64))
* **go:** move the module path to sendmux.ai/go/v3 ([312ec46](https://github.com/Sendmux/sendmux-sdk/commit/312ec469a2c411ce092ea756bf1dcc5d1cb4a42b))
* **go:** regenerate against the deployed v1.8.250 schema removes the quota union member fields and de-wraps five nullable fields ([628561d](https://github.com/Sendmux/sendmux-sdk/commit/628561d72e4094163b742923211140a6618755e2))
* **go:** regenerate mailbox and management types from the deployed v1.8.250 schema ([99bf0b1](https://github.com/Sendmux/sendmux-sdk/commit/99bf0b15b521cba5889346ef1c3a283d74c9e617))

## [2.0.0](https://github.com/Sendmux/sendmux-sdk/compare/go/v1.6.1...go/v2.0.0) (2026-09-19)


### Changed

* **Breaking:** the module path is `sendmux.ai/go/v2` (tag `go/v2.0.0`). Change the `go.mod` requirement and every `sendmux.ai/go/...` import to `sendmux.ai/go/v2/...` together, then `go mod tidy`; v1 (`sendmux.ai/go`, last release `go/v1.6.1`) is unchanged and not retracted ([dc01472](https://github.com/Sendmux/sendmux-sdk/commit/dc014724f7f6eb6b93293e6acbcc1a36c5060ebb)). See [Version 2 migration](README.md#version-2-migration).
* **Breaking (mailbox):** `MailboxListThreadMessages` returns `*MailboxThreadMessageSummaryCursorListResponse` (required `Meta.ThreadID`, optional `Meta.SyncState`); `*MailboxMessageSummaryCursorListResponse` no longer satisfies `MailboxListThreadMessagesRes`. `MailboxListMessages` keeps its type and gains optional `Meta.SyncState`; identity, quota, submission and thread list metadata gain typed `IdentityState` or `QueryState` ([87f54eb](https://github.com/Sendmux/sendmux-sdk/commit/87f54eb1679994ddcbdd68ad25d674ad6978f57f)). `MailboxMessage.Attachments` is `[]MailboxAttachment`, the type `MailboxMessageSummary` and `MailboxMessageContent` already use, and `GetAttachments`/`SetAttachments` follow it; the v1-only `MailboxMessageAttachmentsItem` type is removed. Replace the type name; the fields are the same ([1653051](https://github.com/Sendmux/sendmux-sdk/commit/1653051b2ad74ce815e609fafd23c21e1334679a)).
* **Breaking (management):** `ProviderItemCursorListResponse.Data` is `[]ProviderListItem`, which carries no `Variables`; `ProviderItem`, `ProviderCreateBody`, `ProviderUpdateBody`, `OptProviderCreateBody`, `OptProviderUpdateBody` and `DeliveryLogItem` gain map or slice fields and are no longer comparable ([94f52d4](https://github.com/Sendmux/sendmux-sdk/commit/94f52d4e9f6157e197308541cc5987517bac7a4a)).

### Added

* **management:** `ProviderItem.Variables`, `ProviderCreateBody.Variables` and `ProviderUpdateBody.Variables` (`ProviderVariables`, `map[string]string`), `ProviderAllowedActions.UpdateVariables`, and `DeliveryGroup []string` on `DeliveryLogItem` and `DeliveryLogDetail` ([94f52d4](https://github.com/Sendmux/sendmux-sdk/commit/94f52d4e9f6157e197308541cc5987517bac7a4a)).
* **sending:** `EmailSendRequest.DeliveryGroup` narrows the eligible provider pool for one send to a delivery group or a list of groups; build it with `NewStringEmailSendRequestDeliveryGroup` or `NewStringArrayEmailSendRequestDeliveryGroup` inside `NewOptEmailSendRequestDeliveryGroup` ([94f52d4](https://github.com/Sendmux/sendmux-sdk/commit/94f52d4e9f6157e197308541cc5987517bac7a4a)).


### ⚠ BREAKING CHANGES

* **go:** `mailbox.MailboxMessageAttachmentsItem` and its accessors are removed; `MailboxMessage.Attachments`, `(*MailboxMessage).GetAttachments` and `(*MailboxMessage).SetAttachments` use `[]mailbox.MailboxAttachment`. Replace the removed type name with `mailbox.MailboxAttachment`; the fields are the same.

### Features

* integrate combined provider variables and delivery routing ([81bbf22](https://github.com/Sendmux/sendmux-sdk/commit/81bbf221a357bf5d588eba654184ff34491473df))
* **sdk:** add provider variables and delivery group routing ([94f52d4](https://github.com/Sendmux/sendmux-sdk/commit/94f52d4e9f6157e197308541cc5987517bac7a4a))


### Bug Fixes

* **go:** regenerate flattened mailbox and management response types ([1653051](https://github.com/Sendmux/sendmux-sdk/commit/1653051b2ad74ce815e609fafd23c21e1334679a))
* **live-e2e:** enforce safe ownership and fresh certification ([610e283](https://github.com/Sendmux/sendmux-sdk/commit/610e283b0f2bb17ecb36d55000ea3416488d20f8))
* **live-e2e:** Go journal path, Go plan-failure contract, deleted-tombstone teardown ([d2e027d](https://github.com/Sendmux/sendmux-sdk/commit/d2e027d43ae9451304c0e71b2d700bfe3fd6289c))
* prepare mailbox SDK major releases ([dc01472](https://github.com/Sendmux/sendmux-sdk/commit/dc014724f7f6eb6b93293e6acbcc1a36c5060ebb))
* regenerate SDKs from the deployed flattened response schemas (docs 86b0f45) ([628b161](https://github.com/Sendmux/sendmux-sdk/commit/628b161d2692775ac1f4830c1d64c024ba04ed83))
* **sdk:** adopt final provider contract description and provenance ([a9bdaf5](https://github.com/Sendmux/sendmux-sdk/commit/a9bdaf58f0db684328458e269ba8aff515334d0b))
* **sdk:** adopt final provider contract description and provenance ([815278e](https://github.com/Sendmux/sendmux-sdk/commit/815278e76587dcba314c51202b8e764250e51ef3))

## [1.6.1](https://github.com/Sendmux/sendmux-sdk/compare/go/v1.6.0...go/v1.6.1) (2026-09-11)


### Bug Fixes

* **sdk:** preserve streaming arguments and prepare PHP OAuth release ([#207](https://github.com/Sendmux/sendmux-sdk/issues/207)) ([c534588](https://github.com/Sendmux/sendmux-sdk/commit/c53458875cef0bbd601c982308d84bc4e87c961c))

## [1.6.0](https://github.com/Sendmux/sendmux-sdk/compare/go/v1.5.0...go/v1.6.0) (2026-09-11)


### Features

* add REST OAuth clients and CLI token lifecycle ([cc4a3aa](https://github.com/Sendmux/sendmux-sdk/commit/cc4a3aa6110378641418a94455ed5b9a986e65ff))

## [1.5.0](https://github.com/Sendmux/sendmux-sdk/compare/go/v1.4.1...go/v1.5.0) (2026-09-08)


### Features

* add connection checks across SDKs, CLI and MCP ([77f449e](https://github.com/Sendmux/sendmux-sdk/commit/77f449e2c8cba49bc8bc84c49c35baa61120866a))
* **sdk:** add connection checks across clients, CLI and MCP ([3e02c67](https://github.com/Sendmux/sendmux-sdk/commit/3e02c67dcab45e37dad7abbdd4c4e1bd0b1fbbe6))


### Bug Fixes

* preserve existing Handler and Invoker implementations when adding connection checks
* reject mailbox email line breaks in generated clients ([7934cbe](https://github.com/Sendmux/sendmux-sdk/commit/7934cbe13f1d966878239e7c1d9e75ba44927937))
* sync mailbox reliability clients ([fad78fa](https://github.com/Sendmux/sendmux-sdk/commit/fad78faf1d495c31bc0e0c40ef7d605f72727431))
* sync mailbox reliability clients ([e8e7148](https://github.com/Sendmux/sendmux-sdk/commit/e8e7148e21f8fdba790c89331e8a2e144f86be4b))

## [1.4.1](https://github.com/Sendmux/sendmux-sdk/compare/go/v1.4.0...go/v1.4.1) (2026-08-07)


### Bug Fixes

* **go:** preserve API errors with response headers ([e23f33a](https://github.com/Sendmux/sendmux-sdk/commit/e23f33aee2f39d6efeca545d7a48ff792aac3370))
* **sdk:** regenerate management clients for the Amazon SES identity fields ([#137](https://github.com/Sendmux/sendmux-sdk/issues/137)) ([b0a3d63](https://github.com/Sendmux/sendmux-sdk/commit/b0a3d63f7d836d3d0e290a5b8c4e315a1a017e43))

## [1.4.0](https://github.com/Sendmux/sendmux-sdk/compare/go/v1.3.0...go/v1.4.0) (2026-07-22)


### Features

* add @sendmux/ai-sdk and langchain-sendmux framework wrapper packages ([1884e8d](https://github.com/Sendmux/sendmux-sdk/commit/1884e8dba80778fe71b90a49d4e4e4b9a77f5da1))

## [1.3.0](https://github.com/Sendmux/sendmux-sdk/compare/go/v1.2.0...go/v1.3.0) (2026-07-08)


### Features

* **sdk:** add sending attachment upload surfaces ([#96](https://github.com/Sendmux/sendmux-sdk/issues/96)) ([b8f9d5f](https://github.com/Sendmux/sendmux-sdk/commit/b8f9d5fe3c1ae510db82ce05c55cbcad92b43b44))

## [1.2.0](https://github.com/Sendmux/sendmux-sdk/compare/go/v1.1.0...go/v1.2.0) (2026-07-03)


### Features

* **sdk:** add zero-context attachment uploads ([a4352ec](https://github.com/Sendmux/sendmux-sdk/commit/a4352ecfd6f2da37c908387450fea141363d0b81))
* **sdk:** make mailbox attachments agent-ready ([6a145ab](https://github.com/Sendmux/sendmux-sdk/commit/6a145ab1f2735d77783fb36e84aeeeb9bc747827))
* **sdk:** make mailbox attachments agent-ready ([457ed62](https://github.com/Sendmux/sendmux-sdk/commit/457ed62cf32c91aeac1cfe230d50f4f0b922e7cb))


### Bug Fixes

* **sdk:** preserve attachment compatibility checks ([e92a1c2](https://github.com/Sendmux/sendmux-sdk/commit/e92a1c250a062f2f39a4f78c166c9e3a743e97ee))
* **sdk:** regenerate attachment download auth models ([6803890](https://github.com/Sendmux/sendmux-sdk/commit/6803890bad5aba610d5c6ad16ca98d7186ef9347))
* **sdk:** sync attachment download security metadata ([8c133dd](https://github.com/Sendmux/sendmux-sdk/commit/8c133dd489f0e7c07de79df229778dd2e04a6f74))

## [1.1.0](https://github.com/Sendmux/sendmux-sdk/compare/go/v1.0.1...go/v1.1.0) (2026-07-01)


### Features

* allow owner-approved agent tokens for sending ([9d1cb7d](https://github.com/Sendmux/sendmux-sdk/commit/9d1cb7df3df5aef1f59a4990dc087178ba3a7b21))

## [1.0.1](https://github.com/Sendmux/sendmux-sdk/compare/go/v1.0.0...go/v1.0.1) (2026-06-19)


### Bug Fixes

* **go:** add module license for pkg.go.dev ([db8da37](https://github.com/Sendmux/sendmux-sdk/commit/db8da372cc5c66024c7c53e1f4361063e2fa9faa))

## 1.0.0 (2026-06-01)


### Features

* **go:** add generated SDK packages ([8b8a732](https://github.com/Sendmux/sendmux-sdk/commit/8b8a73223c27bdb8c4cdea24c494b97b6cbd9293))
