# Changelog

## [2.1.3](https://github.com/qubrics/qubrics-sdk/compare/ts-core-v2.1.2...ts-core-v2.1.3) (2026-12-13)


### Bug Fixes

* **ts:** re-release the TypeScript packages whose npm publish failed ([#516](https://github.com/qubrics/qubrics-sdk/issues/516)) ([5e908dd](https://github.com/qubrics/qubrics-sdk/commit/5e908dd108e41626e6f6e4017f5c9b6c1572b6d8))

## [2.1.2](https://github.com/qubrics/qubrics-sdk/compare/ts-core-v2.1.1...ts-core-v2.1.2) (2026-12-13)

> Not published to npm. The `ts-core-v2.1.2` tag exists on GitHub only: its npm publish failed on repository drift (run 49079765891). The next patch release ships these changes.


### Bug Fixes

* **core:** accept smx_int_ keys on Mailbox and Sending clients and the CLI ([#490](https://github.com/qubrics/qubrics-sdk/issues/490)) ([00f3623](https://github.com/qubrics/qubrics-sdk/commit/00f3623d5c2acfadc3ac0cb4f4a7eb47fa848200)), closes [#468](https://github.com/qubrics/qubrics-sdk/issues/468)

## [2.1.1](https://github.com/qubrics/qubrics-sdk/compare/ts-core-v2.1.0...ts-core-v2.1.1) (2026-12-09)


### Bug Fixes

* return supplier_rate_limited without same-key retry in all SDKs ([5ee1661](https://github.com/qubrics/qubrics-sdk/commit/5ee1661e5b18aebcb691e4f05798b3081295f13a))

## [2.1.0](https://github.com/qubrics/qubrics-sdk/compare/ts-core-v2.0.0...ts-core-v2.1.0) (2026-12-09)


### Features

* generate API key management SDK and CLI operations ([a4dff19](https://github.com/qubrics/qubrics-sdk/commit/a4dff19ac8381b9f489e26e44de3768c554821a5))


### Bug Fixes

* **core:** preserve reviewed auth source for skills ([cc0c496](https://github.com/qubrics/qubrics-sdk/commit/cc0c496cf5708ecf8262bb234dfafa13c64cdbba))
* **sdk:** finish Qubrics-first SDK source rebrand ([496b6a7](https://github.com/qubrics/qubrics-sdk/commit/496b6a7763e4320da049d4ec4fe185dbe41c93b1))

## [2.0.0](https://github.com/qubrics/qubrics-sdk/compare/ts-core-v1.2.0...ts-core-v2.0.0) (2026-11-07)


### Features

* add compatible Qubrics integration aliases ([dff5cb8](https://github.com/qubrics/qubrics-sdk/commit/dff5cb89bccb5840d55071d23f79ff88c7e58040))
* preserve integration contracts with Qubrics aliases ([722fbab](https://github.com/qubrics/qubrics-sdk/commit/722fbab2f98248d17b4878dd5149a35a711d5a18))
* rename TypeScript packages and CLI to Qubrics ([3eb0997](https://github.com/qubrics/qubrics-sdk/commit/3eb0997b379d94b99659112d3c263ae59db7b14c))
* rename TypeScript packages and CLI to Qubrics ([3323298](https://github.com/qubrics/qubrics-sdk/commit/332329891a44912867b2386c727f56241d714572))


### Bug Fixes

* preserve legacy SDK compatibility with dual aliases ([4910037](https://github.com/qubrics/qubrics-sdk/commit/491003792dd742cb2c83e4a09501abdf4f4458c9))

## [1.2.0](https://github.com/Sendmux/sendmux-sdk/compare/ts-core-v1.1.0...ts-core-v1.2.0) (2026-09-10)


### Features

* add REST OAuth clients and CLI token lifecycle ([cc4a3aa](https://github.com/Sendmux/sendmux-sdk/commit/cc4a3aa6110378641418a94455ed5b9a986e65ff))

## [1.1.0](https://github.com/Sendmux/sendmux-sdk/compare/ts-core-v1.0.0...ts-core-v1.1.0) (2026-07-01)


### Features

* allow owner-approved agent tokens for sending ([9d1cb7d](https://github.com/Sendmux/sendmux-sdk/commit/9d1cb7df3df5aef1f59a4990dc087178ba3a7b21))

## 1.0.0 (2026-05-30)


### Features

* add TypeScript SDK reference implementation ([3b38a86](https://github.com/Sendmux/sendmux-sdk/commit/3b38a860d5ff6c2d6bfb30e7f75e1405b6ab3e45))
