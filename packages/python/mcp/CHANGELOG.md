# Changelog

## [3.4.0](https://github.com/qubrics/qubrics-sdk/compare/python-mcp-v3.3.1...python-mcp-v3.4.0) (2026-12-22)


### Features

* default the Sending SDKs and CLI to api.qubrics.com/v1 (qubrics/qubrics[#2399](https://github.com/qubrics/qubrics-sdk/issues/2399)) ([#585](https://github.com/qubrics/qubrics-sdk/issues/585)) ([a391c04](https://github.com/qubrics/qubrics-sdk/commit/a391c047885982a83b544d570e4636bd62b7ea14))

## [3.3.1](https://github.com/qubrics/qubrics-sdk/compare/python-mcp-v3.3.0...python-mcp-v3.3.1) (2026-12-21)


### Bug Fixes

* **python-mcp:** mark qubrics-mcp deprecated and point to the hosted search and execute server ([#583](https://github.com/qubrics/qubrics-sdk/issues/583)) ([ee80299](https://github.com/qubrics/qubrics-sdk/commit/ee802998820993e125e064e998d3c2dc89ce1b3f))

## [3.3.0](https://github.com/qubrics/qubrics-sdk/compare/python-mcp-v3.2.4...python-mcp-v3.3.0) (2026-12-21)


### Features

* **mailbox:** add the OCR opt-in to attachment text in SDKs, CLI and MCP (qubrics[#1269](https://github.com/qubrics/qubrics-sdk/issues/1269)) ([#545](https://github.com/qubrics/qubrics-sdk/issues/545)) ([d235c09](https://github.com/qubrics/qubrics-sdk/commit/d235c090972b6799b495fad76c60041236923b3a))
* **mailbox:** socket helpers carry the full event catalogue (qubrics[#2416](https://github.com/qubrics/qubrics-sdk/issues/2416)) ([#570](https://github.com/qubrics/qubrics-sdk/issues/570)) ([50487d8](https://github.com/qubrics/qubrics-sdk/commit/50487d8be82d3bd29f3ec9a88d06c14b9aa0a839))
* **mailbox:** type delivery-outcome socket frames as sent (qubrics/qubrics[#2416](https://github.com/qubrics/qubrics-sdk/issues/2416)) ([#571](https://github.com/qubrics/qubrics-sdk/issues/571)) ([81a77d4](https://github.com/qubrics/qubrics-sdk/commit/81a77d412466b2218fec240d2fe3c982295765c5))
* **management:** sync the live OpenAPI and add typed mailbox.changed and message.sent webhook payload models (qubrics/qubrics[#1302](https://github.com/qubrics/qubrics-sdk/issues/1302)) ([#574](https://github.com/qubrics/qubrics-sdk/issues/574)) ([9ffc8d5](https://github.com/qubrics/qubrics-sdk/commit/9ffc8d5c4e209de40a45b1667b3c733c8545e139))
* **mcp:** switch off hosted MCP routes while A2A keeps running (qubrics[#1391](https://github.com/qubrics/qubrics-sdk/issues/1391)) ([#561](https://github.com/qubrics/qubrics-sdk/issues/561)) ([cf2ec9a](https://github.com/qubrics/qubrics-sdk/commit/cf2ec9a32d3e1b0dd29ed27e0dc64cc42fe95003))


### Bug Fixes

* **docs:** name smx_int_ keys on the SDK package pages (qubrics/qubrics[#2429](https://github.com/qubrics/qubrics-sdk/issues/2429)) ([#573](https://github.com/qubrics/qubrics-sdk/issues/573)) ([49c8772](https://github.com/qubrics/qubrics-sdk/commit/49c8772f1fa54ce0a4db82e54b8b943223c0ae13))
* **management:** sync the webhook mailbox_id description from live OpenAPI (qubrics[#2359](https://github.com/qubrics/qubrics-sdk/issues/2359)) ([#558](https://github.com/qubrics/qubrics-sdk/issues/558)) ([fc17941](https://github.com/qubrics/qubrics-sdk/commit/fc17941aa4c7980f5093289af46b81d65ed99e2a))
* **mcp:** hosted server rejects revoked OAuth access tokens on the next request ([#547](https://github.com/qubrics/qubrics-sdk/issues/547)) ([c464792](https://github.com/qubrics/qubrics-sdk/commit/c46479258831309355784a334e357684d6df5811))


### Documentation

* regenerate SDKs for the Standard Webhooks signing contract (qubrics[#1678](https://github.com/qubrics/qubrics-sdk/issues/1678)) ([#550](https://github.com/qubrics/qubrics-sdk/issues/550)) ([9376d08](https://github.com/qubrics/qubrics-sdk/commit/9376d0804c80eef11744cb1b34e5d8a4c4f975a4))

## [3.2.4](https://github.com/qubrics/qubrics-sdk/compare/python-mcp-v3.2.3...python-mcp-v3.2.4) (2026-12-13)


### Bug Fixes

* **mcp:** publish MCP Registry metadata 3.2.4 and let release-please keep it and the contract current ([#518](https://github.com/qubrics/qubrics-sdk/issues/518)) ([2f2cd67](https://github.com/qubrics/qubrics-sdk/commit/2f2cd675257ad5f22462f9e2fa06b8a6b76f0ea4))

## [3.2.3](https://github.com/qubrics/qubrics-sdk/compare/python-mcp-v3.2.2...python-mcp-v3.2.3) (2026-12-13)


### Bug Fixes

* **mcp:** regenerate the MCP contract for 3.2.2 ([#512](https://github.com/qubrics/qubrics-sdk/issues/512)) ([59b9f96](https://github.com/qubrics/qubrics-sdk/commit/59b9f96c123db074b21ee4180288f96ef8b123ef))

## [3.2.2](https://github.com/qubrics/qubrics-sdk/compare/python-mcp-v3.2.1...python-mcp-v3.2.2) (2026-12-13)


### Bug Fixes

* accept smx_int_ keys on Mailbox and Sending in Rust, MCP, AI SDK and LangChain ([#493](https://github.com/qubrics/qubrics-sdk/issues/493)) ([43e405a](https://github.com/qubrics/qubrics-sdk/commit/43e405a02bef470853d1f9a418fc9494901619ca)), closes [#492](https://github.com/qubrics/qubrics-sdk/issues/492)


### Reverts

* "docs: regenerate SDKs for the attachment content_type description" ([#508](https://github.com/qubrics/qubrics-sdk/issues/508)) ([#509](https://github.com/qubrics/qubrics-sdk/issues/509)) ([aa06ee7](https://github.com/qubrics/qubrics-sdk/commit/aa06ee72cf37eff129e908992f9a2d1e533afa16))


### Documentation

* regenerate SDKs for the attachment content_type description from qubrics/docs 7f34ccf ([#508](https://github.com/qubrics/qubrics-sdk/issues/508)) ([8408ef9](https://github.com/qubrics/qubrics-sdk/commit/8408ef95c2713d34fea327cd9b51c95dd5f5552c))

## [3.2.1](https://github.com/qubrics/qubrics-sdk/compare/python-mcp-v3.2.0...python-mcp-v3.2.1) (2026-12-11)


### Bug Fixes

* **mcp:** publish a new MCP Registry metadata version ([#486](https://github.com/qubrics/qubrics-sdk/issues/486)) ([4c18a3e](https://github.com/qubrics/qubrics-sdk/commit/4c18a3edaf200ed0655da578ea6b042157b06237))

## [3.2.0](https://github.com/qubrics/qubrics-sdk/compare/python-mcp-v3.1.1...python-mcp-v3.2.0) (2026-12-11)


### Features

* **management:** request a resource limit increase ([#1364](https://github.com/qubrics/qubrics-sdk/issues/1364)) ([035ac35](https://github.com/qubrics/qubrics-sdk/commit/035ac35bbec8275cee4552e77d5f1a05b117d08f))

## [3.1.1](https://github.com/qubrics/qubrics-sdk/compare/python-mcp-v3.1.0...python-mcp-v3.1.1) (2026-12-09)


### Bug Fixes

* **mcp:** regenerate the MCP contract for the released version ([#1364](https://github.com/qubrics/qubrics-sdk/issues/1364)) ([#460](https://github.com/qubrics/qubrics-sdk/issues/460)) ([43165da](https://github.com/qubrics/qubrics-sdk/commit/43165daea99f3bb92d6695cfde1d9c6a9b00f5ea))

## [3.1.0](https://github.com/qubrics/qubrics-sdk/compare/python-mcp-v3.0.1...python-mcp-v3.1.0) (2026-12-09)


### Features

* generate API key management SDK and CLI operations ([a4dff19](https://github.com/qubrics/qubrics-sdk/commit/a4dff19ac8381b9f489e26e44de3768c554821a5))
* **sdk:** add per-key spend limits and drop retired Free/Pro wording ([5cc7682](https://github.com/qubrics/qubrics-sdk/commit/5cc7682af3cd03fa18db01726084ea1a7123a90c))
* **sdk:** add per-key spend limits and drop retired Free/Pro wording ([8a42086](https://github.com/qubrics/qubrics-sdk/commit/8a4208667d3aa62f0fd1dcd62566f08a4b8f8fe8))


### Bug Fixes

* **sdk:** align README positioning and Python MCP metadata ([468f77d](https://github.com/qubrics/qubrics-sdk/commit/468f77d7b28e9444a7ce59b2d307480559c05b31))
* **sdk:** finish Qubrics-first SDK source rebrand ([496b6a7](https://github.com/qubrics/qubrics-sdk/commit/496b6a7763e4320da049d4ec4fe185dbe41c93b1))
* **sdk:** remove retired calendar bindings and filters ([3d646e8](https://github.com/qubrics/qubrics-sdk/commit/3d646e88198cc6166c36d0f165dd68d8a84c536b))
* **sdk:** remove retired calendar bindings and filters ([27a8145](https://github.com/qubrics/qubrics-sdk/commit/27a8145e83afc82a8528cf48977fab0463eb3ca2))

## 3.0.0

- Exclude calendar tools, paths and schemas from the distribution.
- Preserve mailbox, management and sending tools and credential compatibility.

## [2.2.0](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v2.1.3...python-mcp-v2.2.0) (2026-09-30)


### Features

* **mcp:** add npm bridge and enforce skill release freshness ([bc7b972](https://github.com/Sendmux/sendmux-sdk/commit/bc7b972c9be57f51ecc791fdfe914e8f9bba4f69))


### Bug Fixes

* **mcp:** add npm install surface ([5c08efe](https://github.com/Sendmux/sendmux-sdk/commit/5c08efe9194081e67b0167a556ce46e6369fe549))

## [2.1.3](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v2.1.2...python-mcp-v2.1.3) (2026-09-21)


### Fixed

* **Tool result schemas:** ten tools (`mailbox_batch_get_messages`, `mailbox_get_message`, `mailbox_get_thread`, `mailbox_list_body`, `mailbox_list_content`, `mailbox_list_messages`, `mailbox_list_thread_messages`, `mailbox_list_threads`, `management_create_mailbox`, `management_create_mailbox_key`) advertised nullable references as an `allOf` composition that a JSON `null` could never satisfy, so MCP clients that validate structured results rejected valid responses; each now uses `anyOf: [{ object }, { type: "null" }]`. `mailbox_get_message` result data now declares `message_id`, `in_reply_to`, `references` and `reply_to`, matching the deployed app schema. No tool was added, removed or renamed, and no input schema changed.


### Bug Fixes

* **python-mcp:** publish the deployed v1.8.250 app schema and tool result schemas ([2b9b2a5](https://github.com/Sendmux/sendmux-sdk/commit/2b9b2a53fdf75dbc0f2be240bffa54146319e940))

## [2.1.2](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v2.1.1...python-mcp-v2.1.2) (2026-09-19)


### Fixed

* **Tool result schemas:** `mailbox_get_me`, `mailbox_get_message`, `mailbox_get_thread` and `management_create_webhook` advertised an output schema whose `result.data` combined two closed objects with `allOf`, which no real response could satisfy, so MCP clients that validate structured results rejected valid responses. Each is now one flat object with the same properties and required fields, matching the deployed API. No tool was added, removed or renamed, and no input schema changed ([a3a2897](https://github.com/Sendmux/sendmux-sdk/commit/a3a2897b1f891c405eaa457b7130c14f36508e6d), [628b161](https://github.com/Sendmux/sendmux-sdk/commit/628b161d2692775ac1f4830c1d64c024ba04ed83)).


### Bug Fixes

* **python-mcp:** publish the deployed flattened response schemas ([a3a2897](https://github.com/Sendmux/sendmux-sdk/commit/a3a2897b1f891c405eaa457b7130c14f36508e6d))
* regenerate SDKs from the deployed flattened response schemas (docs 86b0f45) ([628b161](https://github.com/Sendmux/sendmux-sdk/commit/628b161d2692775ac1f4830c1d64c024ba04ed83))

## [2.1.1](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v2.1.0...python-mcp-v2.1.1) (2026-09-17)


### Bug Fixes

* **mcp:** preserve resource-specific root discovery ([5350605](https://github.com/Sendmux/sendmux-sdk/commit/535060586283912ce322551ed3a2b22e4fde8108))
* **mcp:** preserve resource-specific root discovery ([26d4fc7](https://github.com/Sendmux/sendmux-sdk/commit/26d4fc7048304a593310a1d5468ad2fed594d653))
* **sdk:** adopt final provider contract description and provenance ([a9bdaf5](https://github.com/Sendmux/sendmux-sdk/commit/a9bdaf58f0db684328458e269ba8aff515334d0b))
* **sdk:** adopt final provider contract description and provenance ([815278e](https://github.com/Sendmux/sendmux-sdk/commit/815278e76587dcba314c51202b8e764250e51ef3))

## [2.1.0](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v2.0.0...python-mcp-v2.1.0) (2026-09-16)


### Features

* Expose one delivery group or a list of groups that narrows the eligible provider pool through Sending tools, including hosted forwarding.
* integrate combined provider variables and delivery routing ([81bbf22](https://github.com/Sendmux/sendmux-sdk/commit/81bbf221a357bf5d588eba654184ff34491473df))
* **sdk:** add provider variables and delivery group routing ([94f52d4](https://github.com/Sendmux/sendmux-sdk/commit/94f52d4e9f6157e197308541cc5987517bac7a4a))

## [2.0.0](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v1.8.0...python-mcp-v2.0.0) (2026-09-15)


### ⚠ BREAKING CHANGES

* **mcp:** remove local file_path attachment inputs and require bounded inline or delegated uploads.
  MCP attachment tools no longer accept local paths or roots. Use presigned
  uploads for files, or inline base64 for content within the tool's limit. See
  [the 2.0.0 upgrade and rollback guidance](README.md#200-upgrade).

### Features

* **mcp:** generate package contract and verify native release state ([a3ae281](https://github.com/Sendmux/sendmux-sdk/commit/a3ae281122d2c7a77dce0842ca3a2c7ce489afe0))
* **mcp:** modernize protocol and FastMCP runtime ([5fdab35](https://github.com/Sendmux/sendmux-sdk/commit/5fdab35b95b66de971fdcb1eb15c38f6c47d4730))
* negotiate MCP 2026-07-28 stateless discovery while retaining 2025-11-25 clients
* add an OAuth-protected A2A 1.0 HTTP+JSON endpoint with full hosted-operation parity
* add curated mailbox attachment tools, zero-context upload modes, and bounded wait-for-message support


### Bug Fixes

* **live-e2e:** enforce safe ownership and fresh certification ([610e283](https://github.com/Sendmux/sendmux-sdk/commit/610e283b0f2bb17ecb36d55000ea3416488d20f8))
* **mcp:** checkpoint before retry attempts ([76a7604](https://github.com/Sendmux/sendmux-sdk/commit/76a7604a76cc0e38c83577f5972a0aeec8364012))
* **mcp:** enforce wire contracts and lifecycle ([70e63bf](https://github.com/Sendmux/sendmux-sdk/commit/70e63bfe82c86a99218b140b4a05a241287c7aaf))
* **mcp:** harden cancellation and conformance evidence ([ea207b3](https://github.com/Sendmux/sendmux-sdk/commit/ea207b341a5adcddacb97508a60df3aed405f051))
* **mcp:** own responses before retry inspection ([4b2ac8a](https://github.com/Sendmux/sendmux-sdk/commit/4b2ac8a0d95e8c06f1ecb54782aca16f3a79f064))


### Documentation

* add MCP and AI rollback guidance ([e540627](https://github.com/Sendmux/sendmux-sdk/commit/e540627596ce478aaffca34180fa4414c80cdbc7))

## [1.8.0](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v1.7.0...python-mcp-v1.8.0) (2026-09-10)


### Features

* add REST OAuth clients and CLI token lifecycle ([cc4a3aa](https://github.com/Sendmux/sendmux-sdk/commit/cc4a3aa6110378641418a94455ed5b9a986e65ff))


### Bug Fixes

* **python-mcp:** honour server retry policy and retry budgets ([0eb9fb7](https://github.com/Sendmux/sendmux-sdk/commit/0eb9fb7cfd9ad1b7cf35de1f84594ca16f9a1c36))
* **python-mcp:** honour server retry policy and retry budgets ([6e6b821](https://github.com/Sendmux/sendmux-sdk/commit/6e6b821856c2d3b6e3b2702389619d7f07ce610f))

## [1.7.0](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v1.6.1...python-mcp-v1.7.0) (2026-09-08)


### Features

* add connection checks across SDKs, CLI and MCP ([77f449e](https://github.com/Sendmux/sendmux-sdk/commit/77f449e2c8cba49bc8bc84c49c35baa61120866a))
* **sdk:** add connection checks across clients, CLI and MCP ([3e02c67](https://github.com/Sendmux/sendmux-sdk/commit/3e02c67dcab45e37dad7abbdd4c4e1bd0b1fbbe6))


### Bug Fixes

* reject mailbox email line breaks in generated clients ([7934cbe](https://github.com/Sendmux/sendmux-sdk/commit/7934cbe13f1d966878239e7c1d9e75ba44927937))
* sync mailbox reliability clients ([fad78fa](https://github.com/Sendmux/sendmux-sdk/commit/fad78faf1d495c31bc0e0c40ef7d605f72727431))
* sync mailbox reliability clients ([e8e7148](https://github.com/Sendmux/sendmux-sdk/commit/e8e7148e21f8fdba790c89331e8a2e144f86be4b))

## [1.6.1](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v1.6.0...python-mcp-v1.6.1) (2026-08-19)


### Bug Fixes

* **mcp:** tighten A2A and release verification ([b54cb28](https://github.com/Sendmux/sendmux-sdk/commit/b54cb28271b88e47fe41c5b89ebef12d9312c0d3))

## [1.6.0](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v1.5.1...python-mcp-v1.6.0) (2026-08-18)


### Features

* **mcp:** add hosted A2A server ([#143](https://github.com/Sendmux/sendmux-sdk/issues/143)) ([91d92c3](https://github.com/Sendmux/sendmux-sdk/commit/91d92c3f1ec99c1f4a4718df99b15d501abfcec7))

## [1.5.1](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v1.5.0...python-mcp-v1.5.1) (2026-08-07)


### Bug Fixes

* **sdk:** regenerate management clients for the Amazon SES identity fields ([#137](https://github.com/Sendmux/sendmux-sdk/issues/137)) ([b0a3d63](https://github.com/Sendmux/sendmux-sdk/commit/b0a3d63f7d836d3d0e290a5b8c4e315a1a017e43))

## [1.5.0](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v1.4.0...python-mcp-v1.5.0) (2026-07-22)


### Features

* add @sendmux/ai-sdk and langchain-sendmux framework wrapper packages ([1884e8d](https://github.com/Sendmux/sendmux-sdk/commit/1884e8dba80778fe71b90a49d4e4e4b9a77f5da1))

## [1.4.0](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v1.3.1...python-mcp-v1.4.0) (2026-07-08)


### Features

* **sdk:** add sending attachment upload surfaces ([#96](https://github.com/Sendmux/sendmux-sdk/issues/96)) ([b8f9d5f](https://github.com/Sendmux/sendmux-sdk/commit/b8f9d5fe3c1ae510db82ce05c55cbcad92b43b44))

## [1.3.1](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v1.3.0...python-mcp-v1.3.1) (2026-07-03)


### Bug Fixes

* **mcp:** recover registry publish validation ([#93](https://github.com/Sendmux/sendmux-sdk/issues/93)) ([0f99cd1](https://github.com/Sendmux/sendmux-sdk/commit/0f99cd16ec457187b81dce99a133d553d85dcb7f))

## [1.3.0](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v1.2.1...python-mcp-v1.3.0) (2026-07-03)


### Features

* **sdk:** add zero-context attachment uploads ([a4352ec](https://github.com/Sendmux/sendmux-sdk/commit/a4352ecfd6f2da37c908387450fea141363d0b81))
* **sdk:** make mailbox attachments agent-ready ([6a145ab](https://github.com/Sendmux/sendmux-sdk/commit/6a145ab1f2735d77783fb36e84aeeeb9bc747827))
* **sdk:** make mailbox attachments agent-ready ([457ed62](https://github.com/Sendmux/sendmux-sdk/commit/457ed62cf32c91aeac1cfe230d50f4f0b922e7cb))


### Bug Fixes

* **mcp:** return attachments while waiting for mail ([44680ae](https://github.com/Sendmux/sendmux-sdk/commit/44680aee201495163bd38ad88e09aadfffe86b1e))
* **sdk:** preserve attachment compatibility checks ([e92a1c2](https://github.com/Sendmux/sendmux-sdk/commit/e92a1c250a062f2f39a4f78c166c9e3a743e97ee))
* **sdk:** regenerate attachment download auth models ([6803890](https://github.com/Sendmux/sendmux-sdk/commit/6803890bad5aba610d5c6ad16ca98d7186ef9347))
* **sdk:** sync attachment download security metadata ([8c133dd](https://github.com/Sendmux/sendmux-sdk/commit/8c133dd489f0e7c07de79df229778dd2e04a6f74))
* **sdk:** tolerate realtime events without attachments ([2d2b117](https://github.com/Sendmux/sendmux-sdk/commit/2d2b117945445b0478cf3f1d4f07b1038097f05f))

## [1.2.1](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v1.2.0...python-mcp-v1.2.1) (2026-07-02)


### Bug Fixes

* **mcp:** release hosted OAuth scope compatibility ([e02b3cd](https://github.com/Sendmux/sendmux-sdk/commit/e02b3cd1a96ad37a2beafd1fa2ca215b5ac2f99b))

## [1.2.0](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v1.1.5...python-mcp-v1.2.0) (2026-07-01)


### Features

* allow owner-approved agent tokens for sending ([9d1cb7d](https://github.com/Sendmux/sendmux-sdk/commit/9d1cb7df3df5aef1f59a4990dc087178ba3a7b21))


### Bug Fixes

* **python-mcp:** require current core version ([d4fdfac](https://github.com/Sendmux/sendmux-sdk/commit/d4fdfacc3f1aca3029eebb0141ad24c4220e91fc))
* **python-mcp:** require current core version ([f9b3913](https://github.com/Sendmux/sendmux-sdk/commit/f9b3913ac9ddfa690b76afb0216ab109f679d934))


### Documentation

* **mcp:** rename Product MCP to MCP across SDK READMEs ([96dedc1](https://github.com/Sendmux/sendmux-sdk/commit/96dedc17678096a884e751866736bd4747489501))

## [1.1.5](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v1.1.4...python-mcp-v1.1.5) (2026-06-19)


### Bug Fixes

* **python-mcp:** refine MCP package metadata ([1972c77](https://github.com/Sendmux/sendmux-sdk/commit/1972c7788bad7dd38792b69b38ab2ecfbf00b92e))

## [1.1.4](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v1.1.3...python-mcp-v1.1.4) (2026-06-19)


### Bug Fixes

* **python:** add package metadata classifiers ([9a79f5d](https://github.com/Sendmux/sendmux-sdk/commit/9a79f5d118766c5a59fdc9e568f4cf08874f1486))

## [1.1.3](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v1.1.2...python-mcp-v1.1.3) (2026-06-19)


### Bug Fixes

* **python-mcp:** defer registry manifest until PyPI marker release ([90bc4a9](https://github.com/Sendmux/sendmux-sdk/commit/90bc4a9c232daa6fe54f698525c1fea61718930a))
* **python-mcp:** prepare MCP registry publishing ([32e5cff](https://github.com/Sendmux/sendmux-sdk/commit/32e5cff343b4045c06c1a6c0676a1c298e759a05))

## [1.1.2](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v1.1.1...python-mcp-v1.1.2) (2026-06-18)


### Documentation

* update Sendmux docs links ([24b89cb](https://github.com/Sendmux/sendmux-sdk/commit/24b89cb851dd8f37dd1304eb292681892bad077d))

## [1.1.1](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v1.1.0...python-mcp-v1.1.1) (2026-06-17)


### Documentation

* expand Python package READMEs ([6d82e19](https://github.com/Sendmux/sendmux-sdk/commit/6d82e1990d5a4efbde7b8107deae58bd99d35b89))

## [1.1.0](https://github.com/Sendmux/sendmux-sdk/compare/python-mcp-v1.0.0...python-mcp-v1.1.0) (2026-06-17)


### Features

* **mcp:** add hosted resource server ([a397e48](https://github.com/Sendmux/sendmux-sdk/commit/a397e48b0e53dde452f318f77dd40ce3c25d24ec))

## 1.0.0 (2026-06-03)


### Features

* add MCP server package ([b53182a](https://github.com/Sendmux/sendmux-sdk/commit/b53182a16a46d03a7c3a04a072015ec83dc9de4f))
