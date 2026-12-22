# Changelog

## [3.4.0](https://github.com/qubrics/qubrics-sdk/compare/ts-management-v3.3.0...ts-management-v3.4.0) (2026-12-22)


### Features

* default the Sending SDKs and CLI to api.qubrics.com/v1 (qubrics/qubrics[#2399](https://github.com/qubrics/qubrics-sdk/issues/2399)) ([#585](https://github.com/qubrics/qubrics-sdk/issues/585)) ([a391c04](https://github.com/qubrics/qubrics-sdk/commit/a391c047885982a83b544d570e4636bd62b7ea14))

## [3.3.0](https://github.com/qubrics/qubrics-sdk/compare/ts-management-v3.2.3...ts-management-v3.3.0) (2026-12-21)


### Features

* default the Management and Mailbox SDKs and CLI to api.qubrics.com/v1 ([#1392](https://github.com/qubrics/qubrics-sdk/issues/1392)) ([#475](https://github.com/qubrics/qubrics-sdk/issues/475)) ([39550c4](https://github.com/qubrics/qubrics-sdk/commit/39550c45338bbc1d150af1e67f56e2a7bc8bc69b))
* **mailbox:** socket helpers carry the full event catalogue (qubrics[#2416](https://github.com/qubrics/qubrics-sdk/issues/2416)) ([#570](https://github.com/qubrics/qubrics-sdk/issues/570)) ([50487d8](https://github.com/qubrics/qubrics-sdk/commit/50487d8be82d3bd29f3ec9a88d06c14b9aa0a839))


### Bug Fixes

* **docs:** name smx_int_ keys on the SDK package pages (qubrics/qubrics[#2429](https://github.com/qubrics/qubrics-sdk/issues/2429)) ([#573](https://github.com/qubrics/qubrics-sdk/issues/573)) ([49c8772](https://github.com/qubrics/qubrics-sdk/commit/49c8772f1fa54ce0a4db82e54b8b943223c0ae13))

## [3.2.3](https://github.com/qubrics/qubrics-sdk/compare/ts-management-v3.2.2...ts-management-v3.2.3) (2026-12-19)


### Bug Fixes

* **management:** sync the webhook mailbox_id description from live OpenAPI (qubrics[#2359](https://github.com/qubrics/qubrics-sdk/issues/2359)) ([#558](https://github.com/qubrics/qubrics-sdk/issues/558)) ([fc17941](https://github.com/qubrics/qubrics-sdk/commit/fc17941aa4c7980f5093289af46b81d65ed99e2a))

## [3.2.2](https://github.com/qubrics/qubrics-sdk/compare/ts-management-v3.2.1...ts-management-v3.2.2) (2026-12-13)


### Bug Fixes

* **ts:** re-release the TypeScript packages whose npm publish failed ([#516](https://github.com/qubrics/qubrics-sdk/issues/516)) ([5e908dd](https://github.com/qubrics/qubrics-sdk/commit/5e908dd108e41626e6f6e4017f5c9b6c1572b6d8))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @qubrics/core bumped to 2.1.3

## [3.2.1](https://github.com/qubrics/qubrics-sdk/compare/ts-management-v3.2.0...ts-management-v3.2.1) (2026-12-13)

> Not published to npm. The `ts-management-v3.2.1` tag exists on GitHub only: its npm publish failed on repository drift (run 49079765891). The next patch release ships these changes.


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @qubrics/core bumped to 2.1.2

## [3.2.0](https://github.com/qubrics/qubrics-sdk/compare/ts-management-v3.1.1...ts-management-v3.2.0) (2026-12-11)


### Features

* **management:** request a resource limit increase ([#1364](https://github.com/qubrics/qubrics-sdk/issues/1364)) ([035ac35](https://github.com/qubrics/qubrics-sdk/commit/035ac35bbec8275cee4552e77d5f1a05b117d08f))

## [3.1.1](https://github.com/qubrics/qubrics-sdk/compare/ts-management-v3.1.0...ts-management-v3.1.1) (2026-12-09)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @qubrics/core bumped to 2.1.1

## [3.1.0](https://github.com/qubrics/qubrics-sdk/compare/ts-management-v3.0.0...ts-management-v3.1.0) (2026-12-09)


### Features

* generate API key management SDK and CLI operations ([a4dff19](https://github.com/qubrics/qubrics-sdk/commit/a4dff19ac8381b9f489e26e44de3768c554821a5))
* **sdk:** add per-key spend limits and drop retired Free/Pro wording ([5cc7682](https://github.com/qubrics/qubrics-sdk/commit/5cc7682af3cd03fa18db01726084ea1a7123a90c))
* **sdk:** add per-key spend limits and drop retired Free/Pro wording ([8a42086](https://github.com/qubrics/qubrics-sdk/commit/8a4208667d3aa62f0fd1dcd62566f08a4b8f8fe8))


### Bug Fixes

* **sdk:** finish Qubrics-first SDK source rebrand ([496b6a7](https://github.com/qubrics/qubrics-sdk/commit/496b6a7763e4320da049d4ec4fe185dbe41c93b1))
* **sdk:** remove calendar bindings from generated clients ([128169a](https://github.com/qubrics/qubrics-sdk/commit/128169a811c51f71d9c8440b2386b6c5029ee2af))
* **sdk:** withhold remaining calendar bindings at generation ([27c2cd1](https://github.com/qubrics/qubrics-sdk/commit/27c2cd1be5fcdcc5376be7a06223a0eca1e8a4ae))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @qubrics/core bumped to 2.1.1

## [3.0.0](https://github.com/qubrics/qubrics-sdk/compare/ts-management-v2.0.2...ts-management-v3.0.0) (2026-11-09)


### Features

* add compatible Qubrics integration aliases ([dff5cb8](https://github.com/qubrics/qubrics-sdk/commit/dff5cb89bccb5840d55071d23f79ff88c7e58040))
* **mailbox:** expose durable drafts and agent-email workflows ([bb2f462](https://github.com/qubrics/qubrics-sdk/commit/bb2f462447affd43b3b175b9625068f1a02e3172))
* **mailbox:** expose durable drafts and agent-email workflows ([7e867c5](https://github.com/qubrics/qubrics-sdk/commit/7e867c5bd7b7c85add27c7c04e036997ae57dbc4))
* preserve integration contracts with Qubrics aliases ([722fbab](https://github.com/qubrics/qubrics-sdk/commit/722fbab2f98248d17b4878dd5149a35a711d5a18))
* rename TypeScript packages and CLI to Qubrics ([3eb0997](https://github.com/qubrics/qubrics-sdk/commit/3eb0997b379d94b99659112d3c263ae59db7b14c))
* rename TypeScript packages and CLI to Qubrics ([3323298](https://github.com/qubrics/qubrics-sdk/commit/332329891a44912867b2386c727f56241d714572))


### Bug Fixes

* regenerate SDKs from current calendar and webhook contracts ([276082c](https://github.com/qubrics/qubrics-sdk/commit/276082cb5e525c0a6fb1e521858846cbd21c8714))
* regenerate SDKs from current calendar and webhook contracts ([d728ea8](https://github.com/qubrics/qubrics-sdk/commit/d728ea87ac3f0aeebdb6380ad3bd515bac63d413))
* sync generated Qubrics API defaults ([#351](https://github.com/qubrics/qubrics-sdk/issues/351)) ([388a410](https://github.com/qubrics/qubrics-sdk/commit/388a4107d25e6cf94a7c7704b094f8765f851be3))

## [2.0.2](https://github.com/Sendmux/sendmux-sdk/compare/ts-management-v2.0.1...ts-management-v2.0.2) (2026-09-21)


### Fixed

* **Nullable quota ranges and credentials:** `ProviderQuotaRange` and `MailboxCredential` were declared nullable at the type itself while the responses wrapped them in `& { [key: string]: unknown }` intersections, a composition a `null` value can never satisfy, so a `null` quota range or credential was invisible to the compiler; nullability now sits on the properties that carry it — `ProviderQuotas.per_second`, `per_minute`, `per_hour` and `per_day` are `ProviderQuotaRange | null`, and `MailboxCreateResult.credential` is `MailboxCredential | null` (`null` when credential generation failed; call `POST /mailboxes/{id}/keys` to retry) — while `MailboxAppPasswordResult.credential` is a plain `MailboxCredential` and the `ProviderCreateBody` and `ProviderUpdateBody` quota fields accept `number | ProviderQuotaRange | null`. No operation was added, removed or renamed.

### Bug Fixes

* **ts-management:** regenerate management types from the deployed v1.8.250 schema ([2f4a156](https://github.com/Sendmux/sendmux-sdk/commit/2f4a15669e445a0cabf60974e96684f6f8dd8745))

## [2.0.1](https://github.com/Sendmux/sendmux-sdk/compare/ts-management-v2.0.0...ts-management-v2.0.1) (2026-09-19)


### Bug Fixes

* regenerate SDKs from the deployed flattened response schemas (docs 86b0f45) ([628b161](https://github.com/Sendmux/sendmux-sdk/commit/628b161d2692775ac1f4830c1d64c024ba04ed83))
* **ts-management:** regenerate the flattened webhook secret response type ([6d56336](https://github.com/Sendmux/sendmux-sdk/commit/6d563364bbd9deb0c2dfc13cda1dce7d24421bf7))

## [2.0.0](https://github.com/Sendmux/sendmux-sdk/compare/ts-management-v1.4.0...ts-management-v2.0.0) (2026-09-18)

### Changed

* **Breaking:** `managementListProviders` returns `ProviderListItem` entries without `variables`, while `managementGetProvider` returns `ProviderItem` with required `variables`. List entries no longer satisfy the detail type; use separate list/detail types and fetch a detail result when you need variables. See [Migrate from 1.x to 2.0](README.md#migrate-from-1x-to-20).

### Features

* integrate combined provider variables and delivery routing ([81bbf22](https://github.com/Sendmux/sendmux-sdk/commit/81bbf221a357bf5d588eba654184ff34491473df))
* **sdk:** add provider variables and delivery group routing ([94f52d4](https://github.com/Sendmux/sendmux-sdk/commit/94f52d4e9f6157e197308541cc5987517bac7a4a))


### Bug Fixes

* **sdk:** adopt final provider contract description and provenance ([a9bdaf5](https://github.com/Sendmux/sendmux-sdk/commit/a9bdaf58f0db684328458e269ba8aff515334d0b))
* **sdk:** adopt final provider contract description and provenance ([815278e](https://github.com/Sendmux/sendmux-sdk/commit/815278e76587dcba314c51202b8e764250e51ef3))

## [1.4.0](https://github.com/Sendmux/sendmux-sdk/compare/ts-management-v1.3.0...ts-management-v1.4.0) (2026-09-10)


### Features

* add REST OAuth clients and CLI token lifecycle ([cc4a3aa](https://github.com/Sendmux/sendmux-sdk/commit/cc4a3aa6110378641418a94455ed5b9a986e65ff))


### Bug Fixes

* resolve TypeScript credential providers once per request ([4740163](https://github.com/Sendmux/sendmux-sdk/commit/474016356e4e307497ef875acbf62a988e16f96c))

## [1.3.0](https://github.com/Sendmux/sendmux-sdk/compare/ts-management-v1.2.1...ts-management-v1.3.0) (2026-09-08)


### Features

* add connection checks across SDKs, CLI and MCP ([77f449e](https://github.com/Sendmux/sendmux-sdk/commit/77f449e2c8cba49bc8bc84c49c35baa61120866a))
* **sdk:** add connection checks across clients, CLI and MCP ([3e02c67](https://github.com/Sendmux/sendmux-sdk/commit/3e02c67dcab45e37dad7abbdd4c4e1bd0b1fbbe6))

## [1.2.1](https://github.com/Sendmux/sendmux-sdk/compare/ts-management-v1.2.0...ts-management-v1.2.1) (2026-08-07)


### Bug Fixes

* **sdk:** regenerate management clients for the Amazon SES identity fields ([#137](https://github.com/Sendmux/sendmux-sdk/issues/137)) ([b0a3d63](https://github.com/Sendmux/sendmux-sdk/commit/b0a3d63f7d836d3d0e290a5b8c4e315a1a017e43))
* **ts:** preserve nullable enum members ([40868fe](https://github.com/Sendmux/sendmux-sdk/commit/40868fee3ea8ccd4f40ef4588ce942980a3329ff))

## [1.2.0](https://github.com/Sendmux/sendmux-sdk/compare/ts-management-v1.1.0...ts-management-v1.2.0) (2026-07-22)


### Features

* add @sendmux/ai-sdk and langchain-sendmux framework wrapper packages ([1884e8d](https://github.com/Sendmux/sendmux-sdk/commit/1884e8dba80778fe71b90a49d4e4e4b9a77f5da1))

## [1.1.0](https://github.com/Sendmux/sendmux-sdk/compare/ts-management-v1.0.1...ts-management-v1.1.0) (2026-07-08)


### Features

* **sdk:** add sending attachment upload surfaces ([#96](https://github.com/Sendmux/sendmux-sdk/issues/96)) ([b8f9d5f](https://github.com/Sendmux/sendmux-sdk/commit/b8f9d5fe3c1ae510db82ce05c55cbcad92b43b44))

## [1.0.1](https://github.com/Sendmux/sendmux-sdk/compare/ts-management-v1.0.0...ts-management-v1.0.1) (2026-07-01)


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
