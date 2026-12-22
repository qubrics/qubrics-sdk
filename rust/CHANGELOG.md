# Changelog

## [1.4.0](https://github.com/qubrics/qubrics-sdk/compare/rust-v1.3.0...rust-v1.4.0) (2026-12-22)


### Features

* default the Sending SDKs and CLI to api.qubrics.com/v1 (qubrics/qubrics[#2399](https://github.com/qubrics/qubrics-sdk/issues/2399)) ([#585](https://github.com/qubrics/qubrics-sdk/issues/585)) ([a391c04](https://github.com/qubrics/qubrics-sdk/commit/a391c047885982a83b544d570e4636bd62b7ea14))

## [1.3.0](https://github.com/qubrics/qubrics-sdk/compare/rust-v1.2.1...rust-v1.3.0) (2026-12-21)


### Features

* default the Management and Mailbox SDKs and CLI to api.qubrics.com/v1 ([#1392](https://github.com/qubrics/qubrics-sdk/issues/1392)) ([#475](https://github.com/qubrics/qubrics-sdk/issues/475)) ([39550c4](https://github.com/qubrics/qubrics-sdk/commit/39550c45338bbc1d150af1e67f56e2a7bc8bc69b))
* **mailbox:** add the OCR opt-in to attachment text in SDKs, CLI and MCP (qubrics[#1269](https://github.com/qubrics/qubrics-sdk/issues/1269)) ([#545](https://github.com/qubrics/qubrics-sdk/issues/545)) ([d235c09](https://github.com/qubrics/qubrics-sdk/commit/d235c090972b6799b495fad76c60041236923b3a))
* **mailbox:** socket helpers carry the full event catalogue (qubrics[#2416](https://github.com/qubrics/qubrics-sdk/issues/2416)) ([#570](https://github.com/qubrics/qubrics-sdk/issues/570)) ([50487d8](https://github.com/qubrics/qubrics-sdk/commit/50487d8be82d3bd29f3ec9a88d06c14b9aa0a839))
* **mailbox:** type delivery-outcome socket frames as sent (qubrics/qubrics[#2416](https://github.com/qubrics/qubrics-sdk/issues/2416)) ([#571](https://github.com/qubrics/qubrics-sdk/issues/571)) ([81a77d4](https://github.com/qubrics/qubrics-sdk/commit/81a77d412466b2218fec240d2fe3c982295765c5))
* **management:** sync the live OpenAPI and add typed mailbox.changed and message.sent webhook payload models (qubrics/qubrics[#1302](https://github.com/qubrics/qubrics-sdk/issues/1302)) ([#574](https://github.com/qubrics/qubrics-sdk/issues/574)) ([9ffc8d5](https://github.com/qubrics/qubrics-sdk/commit/9ffc8d5c4e209de40a45b1667b3c733c8545e139))


### Bug Fixes

* **docs:** name smx_int_ keys on the SDK package pages (qubrics/qubrics[#2429](https://github.com/qubrics/qubrics-sdk/issues/2429)) ([#573](https://github.com/qubrics/qubrics-sdk/issues/573)) ([49c8772](https://github.com/qubrics/qubrics-sdk/commit/49c8772f1fa54ce0a4db82e54b8b943223c0ae13))
* **management:** sync the webhook mailbox_id description from live OpenAPI (qubrics[#2359](https://github.com/qubrics/qubrics-sdk/issues/2359)) ([#558](https://github.com/qubrics/qubrics-sdk/issues/558)) ([fc17941](https://github.com/qubrics/qubrics-sdk/commit/fc17941aa4c7980f5093289af46b81d65ed99e2a))

## [1.2.1](https://github.com/qubrics/qubrics-sdk/compare/rust-v1.2.0...rust-v1.2.1) (2026-12-13)


### Bug Fixes

* accept smx_int_ keys on Mailbox and Sending in Rust, MCP, AI SDK and LangChain ([#493](https://github.com/qubrics/qubrics-sdk/issues/493)) ([43e405a](https://github.com/qubrics/qubrics-sdk/commit/43e405a02bef470853d1f9a418fc9494901619ca)), closes [#492](https://github.com/qubrics/qubrics-sdk/issues/492)


### Reverts

* "docs: regenerate SDKs for the attachment content_type description" ([#508](https://github.com/qubrics/qubrics-sdk/issues/508)) ([#509](https://github.com/qubrics/qubrics-sdk/issues/509)) ([aa06ee7](https://github.com/qubrics/qubrics-sdk/commit/aa06ee72cf37eff129e908992f9a2d1e533afa16))

## [1.2.0](https://github.com/qubrics/qubrics-sdk/compare/rust-v1.1.0...rust-v1.2.0) (2026-12-11)


### Features

* **management:** request a resource limit increase ([#1364](https://github.com/qubrics/qubrics-sdk/issues/1364)) ([035ac35](https://github.com/qubrics/qubrics-sdk/commit/035ac35bbec8275cee4552e77d5f1a05b117d08f))

## [1.1.0](https://github.com/qubrics/qubrics-sdk/compare/rust-v1.0.0...rust-v1.1.0) (2026-12-09)


### Features

* add compatible Qubrics integration aliases ([dff5cb8](https://github.com/qubrics/qubrics-sdk/commit/dff5cb89bccb5840d55071d23f79ff88c7e58040))
* generate API key management SDK and CLI operations ([a4dff19](https://github.com/qubrics/qubrics-sdk/commit/a4dff19ac8381b9f489e26e44de3768c554821a5))
* **mailbox:** expose durable drafts and agent-email workflows ([bb2f462](https://github.com/qubrics/qubrics-sdk/commit/bb2f462447affd43b3b175b9625068f1a02e3172))
* **mailbox:** expose durable drafts and agent-email workflows ([7e867c5](https://github.com/qubrics/qubrics-sdk/commit/7e867c5bd7b7c85add27c7c04e036997ae57dbc4))
* **mailbox:** expose permitted sender choices to consumers ([#317](https://github.com/qubrics/qubrics-sdk/issues/317)) ([7ac3dc1](https://github.com/qubrics/qubrics-sdk/commit/7ac3dc1c08915ec12477171a49edb87b3d482f39))
* preserve integration contracts with Qubrics aliases ([722fbab](https://github.com/qubrics/qubrics-sdk/commit/722fbab2f98248d17b4878dd5149a35a711d5a18))
* **rust:** add named calendar operations ([1228b59](https://github.com/qubrics/qubrics-sdk/commit/1228b59b0cddf12062c6ea7da7a4b3dfdcbd3b86))
* **rust:** add named calendar operations ([8211d31](https://github.com/qubrics/qubrics-sdk/commit/8211d31a55206ba1ad64a5c27df7f8c7b87f8e85))
* **rust:** prepare calendar-free qubrics 1.0.0 ([873369b](https://github.com/qubrics/qubrics-sdk/commit/873369bb37c6729ec779a31dda9288dc972fee3e))
* **rust:** prepare calendar-free qubrics 1.0.0 ([e07f1b7](https://github.com/qubrics/qubrics-sdk/commit/e07f1b74b8f9268c3627e791fb65c444377625a4))
* **sdk:** add per-key spend limits and drop retired Free/Pro wording ([5cc7682](https://github.com/qubrics/qubrics-sdk/commit/5cc7682af3cd03fa18db01726084ea1a7123a90c))
* **sdk:** add per-key spend limits and drop retired Free/Pro wording ([8a42086](https://github.com/qubrics/qubrics-sdk/commit/8a4208667d3aa62f0fd1dcd62566f08a4b8f8fe8))


### Bug Fixes

* include gateway in package consumers ([3bbe896](https://github.com/qubrics/qubrics-sdk/commit/3bbe896a3b94bc4ea58e634d4c686cb1e5dec8a2))
* preserve webhook variants and own calendar lifecycle fixtures ([49d4604](https://github.com/qubrics/qubrics-sdk/commit/49d4604235528b2fd56ac0bb51d55c244a18f771))
* regenerate SDKs from current calendar and webhook contracts ([276082c](https://github.com/qubrics/qubrics-sdk/commit/276082cb5e525c0a6fb1e521858846cbd21c8714))
* regenerate SDKs from current calendar and webhook contracts ([d728ea8](https://github.com/qubrics/qubrics-sdk/commit/d728ea87ac3f0aeebdb6380ad3bd515bac63d413))
* regenerate SDKs from the deployed flattened response schemas (docs 86b0f45) ([628b161](https://github.com/qubrics/qubrics-sdk/commit/628b161d2692775ac1f4830c1d64c024ba04ed83))
* **sdk:** finish Qubrics-first SDK source rebrand ([496b6a7](https://github.com/qubrics/qubrics-sdk/commit/496b6a7763e4320da049d4ec4fe185dbe41c93b1))
* **sdk:** remove retired calendar bindings and filters ([3d646e8](https://github.com/qubrics/qubrics-sdk/commit/3d646e88198cc6166c36d0f165dd68d8a84c536b))
* **sdk:** remove retired calendar bindings and filters ([27a8145](https://github.com/qubrics/qubrics-sdk/commit/27a8145e83afc82a8528cf48977fab0463eb3ca2))
* **sdk:** withhold calendar clients from unpublished native releases ([7a0bf48](https://github.com/qubrics/qubrics-sdk/commit/7a0bf484344bb68fb9c8508e83e49c80c56cfaf1))
* **sdk:** withhold calendar clients from unpublished native releases ([052cd45](https://github.com/qubrics/qubrics-sdk/commit/052cd455ed3279342d7cf1c6d73932ac3207ff6f))
* sync generated Qubrics API defaults ([#351](https://github.com/qubrics/qubrics-sdk/issues/351)) ([388a410](https://github.com/qubrics/qubrics-sdk/commit/388a4107d25e6cf94a7c7704b094f8765f851be3))

## 1.0.0

* Sending defaults to `https://smtp.qubrics.com/api/v1`; Mailbox and Management default to `https://app.qubrics.com/api/v1`.
* Includes non-calendar clients, raw JSON helpers and the existing authentication and request validation.

## [0.6.0](https://github.com/qubrics/qubrics-sdk/compare/rust-v0.5.1...rust-v0.6.0) (2026-11-11)

### Release scope

* Version 0.6.0 excludes calendar-specific client bindings. Existing non-calendar clients and generic raw JSON helpers remain available.

### Features

* add compatible Qubrics integration aliases ([dff5cb8](https://github.com/qubrics/qubrics-sdk/commit/dff5cb89bccb5840d55071d23f79ff88c7e58040))
* **mailbox:** expose durable drafts and agent-email workflows ([bb2f462](https://github.com/qubrics/qubrics-sdk/commit/bb2f462447affd43b3b175b9625068f1a02e3172))
* **mailbox:** expose durable drafts and agent-email workflows ([7e867c5](https://github.com/qubrics/qubrics-sdk/commit/7e867c5bd7b7c85add27c7c04e036997ae57dbc4))
* **mailbox:** expose permitted sender choices to consumers ([#317](https://github.com/qubrics/qubrics-sdk/issues/317)) ([7ac3dc1](https://github.com/qubrics/qubrics-sdk/commit/7ac3dc1c08915ec12477171a49edb87b3d482f39))
* preserve integration contracts with Qubrics aliases ([722fbab](https://github.com/qubrics/qubrics-sdk/commit/722fbab2f98248d17b4878dd5149a35a711d5a18))


### Bug Fixes

* preserve webhook variants and own calendar lifecycle fixtures ([49d4604](https://github.com/qubrics/qubrics-sdk/commit/49d4604235528b2fd56ac0bb51d55c244a18f771))
* regenerate SDKs from current calendar and webhook contracts ([276082c](https://github.com/qubrics/qubrics-sdk/commit/276082cb5e525c0a6fb1e521858846cbd21c8714))
* regenerate SDKs from current calendar and webhook contracts ([d728ea8](https://github.com/qubrics/qubrics-sdk/commit/d728ea87ac3f0aeebdb6380ad3bd515bac63d413))
* sync generated Qubrics API defaults ([#351](https://github.com/qubrics/qubrics-sdk/issues/351)) ([388a410](https://github.com/qubrics/qubrics-sdk/commit/388a4107d25e6cf94a7c7704b094f8765f851be3))

## [0.5.1](https://github.com/Sendmux/sendmux-sdk/compare/rust-v0.5.0...rust-v0.5.1) (2026-09-21)


### Changed

* **OpenAPI provenance:** `sendmux::generated::APP_OPENAPI_SHA256` is now `b42ce87003ae8d4ac80024ce9796cd96db97c5439c5e99d957682f6b6a1f5999`, the SHA-256 of the app OpenAPI snapshot deployed as v1.8.250, instead of `09b00ae13c88fe4ecc1bb3fd965bb30efd79447d5ea68b5334816a7452d40b58`. That public constant is the only source change since 0.5.0: no client, request, response, model, error, feature flag or dependency changed, and the packaged file list is the same 13 files ([628b161](https://github.com/Sendmux/sendmux-sdk/commit/628b161d2692775ac1f4830c1d64c024ba04ed83)).

Decision for ROOT: ship 0.5.1 with this lead (recommended — release-please will keep re-proposing 0.5.1 while the `fix:` merge 628b161 sits in the Rust window, and docs.rs then advertises the constant the repo actually pins), or close #261 as bot noise and accept that the published constant stays `09b00ae1…` until the next real Rust change.

### Bug Fixes

* regenerate SDKs from the deployed flattened response schemas (docs 86b0f45) ([628b161](https://github.com/Sendmux/sendmux-sdk/commit/628b161d2692775ac1f4830c1d64c024ba04ed83))

## [0.5.0](https://github.com/Sendmux/sendmux-sdk/compare/rust-v0.4.0...rust-v0.5.0) (2026-09-19)


### Changed

* **Breaking:** `Attachment` is an enum: `Inline(InlineAttachment)` or `Uploaded(UploadedAttachmentRef)`. Replace struct literals and direct field access with `Attachment::base64(filename, content)` / `Attachment::uploaded(attachment_id)` or match the variants ([3703a89](https://github.com/Sendmux/sendmux-sdk/commit/3703a899cd234bee362bb51f52af15f85e9c1388)). See [0.5.0 Rust contract changes](README.crates.io.md#050-rust-contract-changes).
* **Breaking:** `Response<T>` gains `pagination: Option<CursorPagination>`; add `pagination: None` to response fixtures without cursor metadata ([3703a89](https://github.com/Sendmux/sendmux-sdk/commit/3703a899cd234bee362bb51f52af15f85e9c1388)).
* **Breaking:** `Error` gains the `InvalidRequestPath` variant; exhaustive `match` arms must add it ([3703a89](https://github.com/Sendmux/sendmux-sdk/commit/3703a899cd234bee362bb51f52af15f85e9c1388)).

### Added

* Single and batch sends accept one delivery group or a list of groups (`delivery_group`) that narrows the eligible provider pool ([94f52d4](https://github.com/Sendmux/sendmux-sdk/commit/94f52d4e9f6157e197308541cc5987517bac7a4a)).
* Six list methods accept cursors through `*_with_cursor` variants; pass `pagination.next_cursor` while `has_more` is true ([3703a89](https://github.com/Sendmux/sendmux-sdk/commit/3703a899cd234bee362bb51f52af15f85e9c1388)).
* Single and batch sends accept `Attachment::uploaded(attachment_id)` for existing Sending attachment references ([3703a89](https://github.com/Sendmux/sendmux-sdk/commit/3703a899cd234bee362bb51f52af15f85e9c1388)).

### Security

* Raw Mailbox and Management requests reject absolute URLs, authority paths, and backslash paths before resolving credentials or sending HTTP requests; supply paths relative to the configured API base ([3703a89](https://github.com/Sendmux/sendmux-sdk/commit/3703a899cd234bee362bb51f52af15f85e9c1388)).


### Features

* integrate combined provider variables and delivery routing ([81bbf22](https://github.com/Sendmux/sendmux-sdk/commit/81bbf221a357bf5d588eba654184ff34491473df))
* **sdk:** add provider variables and delivery group routing ([94f52d4](https://github.com/Sendmux/sendmux-sdk/commit/94f52d4e9f6157e197308541cc5987517bac7a4a))


### Bug Fixes

* **sdk:** adopt final provider contract description and provenance ([a9bdaf5](https://github.com/Sendmux/sendmux-sdk/commit/a9bdaf58f0db684328458e269ba8aff515334d0b))
* **sdk:** adopt final provider contract description and provenance ([815278e](https://github.com/Sendmux/sendmux-sdk/commit/815278e76587dcba314c51202b8e764250e51ef3))
* **sdk:** verify Rust contracts and installed runtime consumers ([3703a89](https://github.com/Sendmux/sendmux-sdk/commit/3703a899cd234bee362bb51f52af15f85e9c1388))

## [0.4.0](https://github.com/Sendmux/sendmux-sdk/compare/rust-v0.3.0...rust-v0.4.0) (2026-09-11)


### Features

* add REST OAuth clients and CLI token lifecycle ([cc4a3aa](https://github.com/Sendmux/sendmux-sdk/commit/cc4a3aa6110378641418a94455ed5b9a986e65ff))

## [0.3.0](https://github.com/Sendmux/sendmux-sdk/compare/rust-v0.2.0...rust-v0.3.0) (2026-09-08)


### Features

* add connection checks across SDKs, CLI and MCP ([77f449e](https://github.com/Sendmux/sendmux-sdk/commit/77f449e2c8cba49bc8bc84c49c35baa61120866a))
* **sdk:** add connection checks across clients, CLI and MCP ([3e02c67](https://github.com/Sendmux/sendmux-sdk/commit/3e02c67dcab45e37dad7abbdd4c4e1bd0b1fbbe6))

## [0.2.0](https://github.com/Sendmux/sendmux-sdk/compare/rust-v0.1.0...rust-v0.2.0) (2026-07-01)


### Features

* allow owner-approved agent tokens for sending ([9d1cb7d](https://github.com/Sendmux/sendmux-sdk/commit/9d1cb7df3df5aef1f59a4990dc087178ba3a7b21))

## 0.1.0

- Initial Sendmux Rust SDK crate.
