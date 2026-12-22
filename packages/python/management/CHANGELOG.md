# Changelog

## [4.3.0](https://github.com/qubrics/qubrics-sdk/compare/python-management-v4.2.0...python-management-v4.3.0) (2026-12-22)


### Features

* default the Sending SDKs and CLI to api.qubrics.com/v1 (qubrics/qubrics[#2399](https://github.com/qubrics/qubrics-sdk/issues/2399)) ([#585](https://github.com/qubrics/qubrics-sdk/issues/585)) ([a391c04](https://github.com/qubrics/qubrics-sdk/commit/a391c047885982a83b544d570e4636bd62b7ea14))

## [4.2.0](https://github.com/qubrics/qubrics-sdk/compare/python-management-v4.1.0...python-management-v4.2.0) (2026-12-21)


### Features

* default the Management and Mailbox SDKs and CLI to api.qubrics.com/v1 ([#1392](https://github.com/qubrics/qubrics-sdk/issues/1392)) ([#475](https://github.com/qubrics/qubrics-sdk/issues/475)) ([39550c4](https://github.com/qubrics/qubrics-sdk/commit/39550c45338bbc1d150af1e67f56e2a7bc8bc69b))
* **mailbox:** socket helpers carry the full event catalogue (qubrics[#2416](https://github.com/qubrics/qubrics-sdk/issues/2416)) ([#570](https://github.com/qubrics/qubrics-sdk/issues/570)) ([50487d8](https://github.com/qubrics/qubrics-sdk/commit/50487d8be82d3bd29f3ec9a88d06c14b9aa0a839))
* **management:** sync the live OpenAPI and add typed mailbox.changed and message.sent webhook payload models (qubrics/qubrics[#1302](https://github.com/qubrics/qubrics-sdk/issues/1302)) ([#574](https://github.com/qubrics/qubrics-sdk/issues/574)) ([9ffc8d5](https://github.com/qubrics/qubrics-sdk/commit/9ffc8d5c4e209de40a45b1667b3c733c8545e139))


### Bug Fixes

* **docs:** name smx_int_ keys on the SDK package pages (qubrics/qubrics[#2429](https://github.com/qubrics/qubrics-sdk/issues/2429)) ([#573](https://github.com/qubrics/qubrics-sdk/issues/573)) ([49c8772](https://github.com/qubrics/qubrics-sdk/commit/49c8772f1fa54ce0a4db82e54b8b943223c0ae13))
* **management:** sync the webhook mailbox_id description from live OpenAPI (qubrics[#2359](https://github.com/qubrics/qubrics-sdk/issues/2359)) ([#558](https://github.com/qubrics/qubrics-sdk/issues/558)) ([fc17941](https://github.com/qubrics/qubrics-sdk/commit/fc17941aa4c7980f5093289af46b81d65ed99e2a))


### Documentation

* regenerate SDKs for the Standard Webhooks signing contract (qubrics[#1678](https://github.com/qubrics/qubrics-sdk/issues/1678)) ([#550](https://github.com/qubrics/qubrics-sdk/issues/550)) ([9376d08](https://github.com/qubrics/qubrics-sdk/commit/9376d0804c80eef11744cb1b34e5d8a4c4f975a4))

## [4.1.0](https://github.com/qubrics/qubrics-sdk/compare/python-management-v4.0.0...python-management-v4.1.0) (2026-12-11)


### Features

* **management:** request a resource limit increase ([#1364](https://github.com/qubrics/qubrics-sdk/issues/1364)) ([035ac35](https://github.com/qubrics/qubrics-sdk/commit/035ac35bbec8275cee4552e77d5f1a05b117d08f))

## [4.0.0](https://github.com/qubrics/qubrics-sdk/compare/python-management-v3.0.0...python-management-v4.0.0) (2026-12-09)


### ⚠ BREAKING CHANGES

* **python:** move SDK packages into the Qubrics namespace

### Features

* add compatible Qubrics integration aliases ([dff5cb8](https://github.com/qubrics/qubrics-sdk/commit/dff5cb89bccb5840d55071d23f79ff88c7e58040))
* generate API key management SDK and CLI operations ([a4dff19](https://github.com/qubrics/qubrics-sdk/commit/a4dff19ac8381b9f489e26e44de3768c554821a5))
* **mailbox:** expose durable drafts and agent-email workflows ([bb2f462](https://github.com/qubrics/qubrics-sdk/commit/bb2f462447affd43b3b175b9625068f1a02e3172))
* **mailbox:** expose durable drafts and agent-email workflows ([7e867c5](https://github.com/qubrics/qubrics-sdk/commit/7e867c5bd7b7c85add27c7c04e036997ae57dbc4))
* preserve integration contracts with Qubrics aliases ([722fbab](https://github.com/qubrics/qubrics-sdk/commit/722fbab2f98248d17b4878dd5149a35a711d5a18))
* **python:** move SDK packages into the Qubrics namespace ([a326bc9](https://github.com/qubrics/qubrics-sdk/commit/a326bc923fff448470d908bb527afaaa35f6d739))
* **sdk:** add per-key spend limits and drop retired Free/Pro wording ([5cc7682](https://github.com/qubrics/qubrics-sdk/commit/5cc7682af3cd03fa18db01726084ea1a7123a90c))
* **sdk:** add per-key spend limits and drop retired Free/Pro wording ([8a42086](https://github.com/qubrics/qubrics-sdk/commit/8a4208667d3aa62f0fd1dcd62566f08a4b8f8fe8))


### Bug Fixes

* **management:** prepare calendar-free Python and Ruby 3.0.0 ([1449b51](https://github.com/qubrics/qubrics-sdk/commit/1449b51e1decd1fe6ebb17d203e726363002f0f8))
* **management:** prepare calendar-free Python and Ruby 3.0.0 ([6b282b0](https://github.com/qubrics/qubrics-sdk/commit/6b282b0049f5fc4c7bdb8dd201e0aabbd34929c0))
* **management:** retain existing webhook response labels ([f74112c](https://github.com/qubrics/qubrics-sdk/commit/f74112c2a00d73b8c2fe9707bcfbb2ca53896fba))
* **management:** retain mail webhook roots with opaque deliveries ([62aeddd](https://github.com/qubrics/qubrics-sdk/commit/62aeddd06b2b7349d429ff66dcf606a9d04afb64))
* preserve legacy SDK compatibility with dual aliases ([4910037](https://github.com/qubrics/qubrics-sdk/commit/491003792dd742cb2c83e4a09501abdf4f4458c9))
* preserve Python environment compatibility with published core ([8f4c78f](https://github.com/qubrics/qubrics-sdk/commit/8f4c78f050725b6d57a6b71d39178dee40c1774e))
* **python-management:** regenerate management models from the deployed v1.8.250 schema ([d726a98](https://github.com/qubrics/qubrics-sdk/commit/d726a98554bd166dd1a695c9d13c258299498b0f))
* **python-management:** regenerate the flattened webhook secret response model ([88a4c0b](https://github.com/qubrics/qubrics-sdk/commit/88a4c0b8e35a0b704b0cd16f213bfa7cfe55887f))
* **python:** bump generated __version__ in release PRs ([#452](https://github.com/qubrics/qubrics-sdk/issues/452)) ([3347734](https://github.com/qubrics/qubrics-sdk/commit/3347734314891a83e2a72e55caf51d515a3c15b3))
* regenerate SDKs from current calendar and webhook contracts ([276082c](https://github.com/qubrics/qubrics-sdk/commit/276082cb5e525c0a6fb1e521858846cbd21c8714))
* regenerate SDKs from current calendar and webhook contracts ([d728ea8](https://github.com/qubrics/qubrics-sdk/commit/d728ea87ac3f0aeebdb6380ad3bd515bac63d413))
* regenerate SDKs from the deployed flattened response schemas (docs 86b0f45) ([628b161](https://github.com/qubrics/qubrics-sdk/commit/628b161d2692775ac1f4830c1d64c024ba04ed83))
* **sdk:** finish Qubrics-first SDK source rebrand ([496b6a7](https://github.com/qubrics/qubrics-sdk/commit/496b6a7763e4320da049d4ec4fe185dbe41c93b1))
* **sdk:** preserve timestamps and fixture prerequisites ([894ee58](https://github.com/qubrics/qubrics-sdk/commit/894ee580c8331ac19f80a3778300f265a1a39300))
* sync generated Qubrics API defaults ([#351](https://github.com/qubrics/qubrics-sdk/issues/351)) ([388a410](https://github.com/qubrics/qubrics-sdk/commit/388a4107d25e6cf94a7c7704b094f8765f851be3))


### Documentation

* **python-management:** lead the 2.0.1 changelog and drop the stale Unreleased block ([121eb85](https://github.com/qubrics/qubrics-sdk/commit/121eb85cc62861d1cb23715b42b525e42528e69a))
* use generated SDK method names in examples ([5bb29fc](https://github.com/qubrics/qubrics-sdk/commit/5bb29fc309bae1013da2802210a5b23ccf9dbfd0))

## 3.0.0

### Changed

* Import the client from `qubrics.management`.
* Calendar webhook models and the `calendar.changed` event are excluded. Mail webhook models and events remain available.

## [2.0.1](https://github.com/Sendmux/sendmux-sdk/compare/python-management-v2.0.0...python-management-v2.0.1) (2026-09-21)


### Fixed

* **Management models:** `MailboxAppPasswordResult.credential` is typed `MailboxCredential`, the class `MailboxCreateResult.credential` already used, and `ProviderCreateBodyQuotasPerDay` holds a `ProviderQuotaRange` or an `int`, so app-password results and provider quota ranges share one class with the rest of the package and `isinstance` checks or type annotations written against those classes now hold. The former `MailboxAppPasswordResultCredential` and `ProviderCreateBodyQuotasPerDayAnyOf` names keep working as deprecated aliases of those classes (one `DeprecationWarning` naming the replacement; removed in sendmux-management 3.0). `WebhookSubscriptionWithSecret` now declares `secret` in schema order, so `to_dict()` and `to_json()` emit it before `updated_at` instead of last. The wire format is unchanged, and no operation was added, removed or renamed.

### Bug Fixes

* **python-management:** regenerate management models from the deployed v1.8.250 schema ([d726a98](https://github.com/Sendmux/sendmux-sdk/commit/d726a98554bd166dd1a695c9d13c258299498b0f))
* **python-management:** regenerate the flattened webhook secret response model ([88a4c0b](https://github.com/Sendmux/sendmux-sdk/commit/88a4c0b8e35a0b704b0cd16f213bfa7cfe55887f))
* regenerate SDKs from the deployed flattened response schemas (docs 86b0f45) ([628b161](https://github.com/Sendmux/sendmux-sdk/commit/628b161d2692775ac1f4830c1d64c024ba04ed83))

## [2.0.0](https://github.com/Sendmux/sendmux-sdk/compare/python-management-v1.4.1...python-management-v2.0.0) (2026-09-17)


### Features

* integrate combined provider variables and delivery routing ([81bbf22](https://github.com/Sendmux/sendmux-sdk/commit/81bbf221a357bf5d588eba654184ff34491473df))
* **sdk:** add provider variables and delivery group routing ([94f52d4](https://github.com/Sendmux/sendmux-sdk/commit/94f52d4e9f6157e197308541cc5987517bac7a4a))


### Bug Fixes

* **sdk:** adopt final provider contract description and provenance ([a9bdaf5](https://github.com/Sendmux/sendmux-sdk/commit/a9bdaf58f0db684328458e269ba8aff515334d0b))
* **sdk:** adopt final provider contract description and provenance ([815278e](https://github.com/Sendmux/sendmux-sdk/commit/815278e76587dcba314c51202b8e764250e51ef3))

## [1.4.1](https://github.com/Sendmux/sendmux-sdk/compare/python-management-v1.4.0...python-management-v1.4.1) (2026-09-15)


### Bug Fixes

* Require `sendmux-core>=1.3.1,<2.0.0` to preserve API errors during context-manager cleanup.
* **python:** enforce Management and LangChain dependency floors ([#226](https://github.com/Sendmux/sendmux-sdk/issues/226)) ([aea3b55](https://github.com/Sendmux/sendmux-sdk/commit/aea3b5599e92f6a7156bc79e70f26376103c2cb5))

## [1.4.0](https://github.com/Sendmux/sendmux-sdk/compare/python-management-v1.3.0...python-management-v1.4.0) (2026-09-10)


### Features

* add REST OAuth clients and CLI token lifecycle ([cc4a3aa](https://github.com/Sendmux/sendmux-sdk/commit/cc4a3aa6110378641418a94455ed5b9a986e65ff))

## [1.3.0](https://github.com/Sendmux/sendmux-sdk/compare/python-management-v1.2.2...python-management-v1.3.0) (2026-09-08)


### Features

* add connection checks across SDKs, CLI and MCP ([77f449e](https://github.com/Sendmux/sendmux-sdk/commit/77f449e2c8cba49bc8bc84c49c35baa61120866a))
* **sdk:** add connection checks across clients, CLI and MCP ([3e02c67](https://github.com/Sendmux/sendmux-sdk/commit/3e02c67dcab45e37dad7abbdd4c4e1bd0b1fbbe6))

### Bug Fixes

* Require `sendmux-core>=1.2.0` so installed clients configure Bearer authentication correctly.

## [1.2.2](https://github.com/Sendmux/sendmux-sdk/compare/python-management-v1.2.1...python-management-v1.2.2) (2026-09-01)


### Bug Fixes

* reject mailbox email line breaks in generated clients ([7934cbe](https://github.com/Sendmux/sendmux-sdk/commit/7934cbe13f1d966878239e7c1d9e75ba44927937))
* sync mailbox reliability clients ([fad78fa](https://github.com/Sendmux/sendmux-sdk/commit/fad78faf1d495c31bc0e0c40ef7d605f72727431))
* sync mailbox reliability clients ([e8e7148](https://github.com/Sendmux/sendmux-sdk/commit/e8e7148e21f8fdba790c89331e8a2e144f86be4b))

## [1.2.1](https://github.com/Sendmux/sendmux-sdk/compare/python-management-v1.2.0...python-management-v1.2.1) (2026-08-07)


### Bug Fixes

* **sdk:** regenerate management clients for the Amazon SES identity fields ([#137](https://github.com/Sendmux/sendmux-sdk/issues/137)) ([b0a3d63](https://github.com/Sendmux/sendmux-sdk/commit/b0a3d63f7d836d3d0e290a5b8c4e315a1a017e43))

## [1.2.0](https://github.com/Sendmux/sendmux-sdk/compare/python-management-v1.1.0...python-management-v1.2.0) (2026-07-22)


### Features

* add @sendmux/ai-sdk and langchain-sendmux framework wrapper packages ([1884e8d](https://github.com/Sendmux/sendmux-sdk/commit/1884e8dba80778fe71b90a49d4e4e4b9a77f5da1))

## [1.1.0](https://github.com/Sendmux/sendmux-sdk/compare/python-management-v1.0.4...python-management-v1.1.0) (2026-07-08)


### Features

* **sdk:** add sending attachment upload surfaces ([#96](https://github.com/Sendmux/sendmux-sdk/issues/96)) ([b8f9d5f](https://github.com/Sendmux/sendmux-sdk/commit/b8f9d5fe3c1ae510db82ce05c55cbcad92b43b44))

## [1.0.4](https://github.com/Sendmux/sendmux-sdk/compare/python-management-v1.0.3...python-management-v1.0.4) (2026-06-19)


### Bug Fixes

* **python:** add package metadata classifiers ([9a79f5d](https://github.com/Sendmux/sendmux-sdk/commit/9a79f5d118766c5a59fdc9e568f4cf08874f1486))

## [1.0.3](https://github.com/Sendmux/sendmux-sdk/compare/python-management-v1.0.2...python-management-v1.0.3) (2026-06-18)


### Documentation

* update Sendmux docs links ([24b89cb](https://github.com/Sendmux/sendmux-sdk/commit/24b89cb851dd8f37dd1304eb292681892bad077d))

## [1.0.2](https://github.com/Sendmux/sendmux-sdk/compare/python-management-v1.0.1...python-management-v1.0.2) (2026-06-17)


### Bug Fixes

* keep generated python package versions current ([#26](https://github.com/Sendmux/sendmux-sdk/issues/26)) ([3405116](https://github.com/Sendmux/sendmux-sdk/commit/3405116d0ee8ec538de2b09897ebae101a714b28))
* **python:** derive generated runtime version dynamically ([#30](https://github.com/Sendmux/sendmux-sdk/issues/30)) ([2c2100b](https://github.com/Sendmux/sendmux-sdk/commit/2c2100ba5e069229dc5bf4ea62056c3c479a5152))

## [1.0.1](https://github.com/Sendmux/sendmux-sdk/compare/python-management-v1.0.0...python-management-v1.0.1) (2026-06-17)


### Bug Fixes

* **python:** publish dists with supported metadata ([e5506e7](https://github.com/Sendmux/sendmux-sdk/commit/e5506e71410a61a7ddcf547f67f863ff2cfc60d6))

## 1.0.0 (2026-06-01)


### Features

* **python-sdk:** add generated Python packages ([82c4a84](https://github.com/Sendmux/sendmux-sdk/commit/82c4a84976b4d9802f993b07302430546a323543))
