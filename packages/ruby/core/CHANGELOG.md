# Changelog

## [3.0.2](https://github.com/qubrics/qubrics-sdk/compare/ruby-core/v3.0.1...ruby-core/v3.0.2) (2026-12-13)


### Bug Fixes

* **core:** accept smx_int_ keys on Mailbox and Sending clients and the CLI ([#490](https://github.com/qubrics/qubrics-sdk/issues/490)) ([00f3623](https://github.com/qubrics/qubrics-sdk/commit/00f3623d5c2acfadc3ac0cb4f4a7eb47fa848200)), closes [#468](https://github.com/qubrics/qubrics-sdk/issues/468)

## [3.0.1](https://github.com/qubrics/qubrics-sdk/compare/ruby-core/v3.0.0...ruby-core/v3.0.1) (2026-12-09)


### Documentation

* **ruby-core:** install Core 3 ([#463](https://github.com/qubrics/qubrics-sdk/issues/463)) ([018952b](https://github.com/qubrics/qubrics-sdk/commit/018952b41aab949ec42ee906701840d98aadb0f3))

## [3.0.0](https://github.com/qubrics/qubrics-sdk/compare/ruby-core-v2.0.0...ruby-core/v3.0.0) (2026-12-09)


### ⚠ BREAKING CHANGES

* **ruby:** rename SDK gems and modules to Qubrics

### Features

* add compatible Qubrics integration aliases ([dff5cb8](https://github.com/qubrics/qubrics-sdk/commit/dff5cb89bccb5840d55071d23f79ff88c7e58040))
* generate API key management SDK and CLI operations ([a4dff19](https://github.com/qubrics/qubrics-sdk/commit/a4dff19ac8381b9f489e26e44de3768c554821a5))
* preserve integration contracts with Qubrics aliases ([722fbab](https://github.com/qubrics/qubrics-sdk/commit/722fbab2f98248d17b4878dd5149a35a711d5a18))
* **ruby:** rename SDK gems and modules to Qubrics ([c6a27a6](https://github.com/qubrics/qubrics-sdk/commit/c6a27a61c409bcad497a68b436ffdfc38cf874b8))


### Bug Fixes

* preserve legacy SDK compatibility with dual aliases ([4910037](https://github.com/qubrics/qubrics-sdk/commit/491003792dd742cb2c83e4a09501abdf4f4458c9))
* return supplier_rate_limited without same-key retry in all SDKs ([5ee1661](https://github.com/qubrics/qubrics-sdk/commit/5ee1661e5b18aebcb691e4f05798b3081295f13a))
* **sdk:** finish Qubrics-first SDK source rebrand ([496b6a7](https://github.com/qubrics/qubrics-sdk/commit/496b6a7763e4320da049d4ec4fe185dbe41c93b1))
* wrap PHP and Ruby auth diagnostics ([65cc58d](https://github.com/qubrics/qubrics-sdk/commit/65cc58dc33e71a96de496e77fcba5e460abe0d7d))

## 2.0.0

- Provides `Qubrics::Core` authentication, retry, pagination, header and error helpers.
- Requires Ruby 3.1 or newer.

## [1.3.0](https://github.com/Sendmux/sendmux-sdk/compare/ruby-core/v1.2.0...ruby-core/v1.3.0) (2026-09-10)


### Features

* add REST OAuth clients and CLI token lifecycle ([cc4a3aa](https://github.com/Sendmux/sendmux-sdk/commit/cc4a3aa6110378641418a94455ed5b9a986e65ff))

## [1.2.0](https://github.com/Sendmux/sendmux-sdk/compare/ruby-core/v1.1.0...ruby-core/v1.2.0) (2026-09-08)


### Features

* add connection checks across SDKs, CLI and MCP ([77f449e](https://github.com/Sendmux/sendmux-sdk/commit/77f449e2c8cba49bc8bc84c49c35baa61120866a))
* **sdk:** add connection checks across clients, CLI and MCP ([3e02c67](https://github.com/Sendmux/sendmux-sdk/commit/3e02c67dcab45e37dad7abbdd4c4e1bd0b1fbbe6))

## [1.1.0](https://github.com/Sendmux/sendmux-sdk/compare/ruby-core/v1.0.0...ruby-core/v1.1.0) (2026-07-01)


### Features

* allow owner-approved agent tokens for sending ([9d1cb7d](https://github.com/Sendmux/sendmux-sdk/commit/9d1cb7df3df5aef1f59a4990dc087178ba3a7b21))

## 1.0.0 (2026-06-02)


### Features

* **ruby:** add generated SDK packages ([f097fdf](https://github.com/Sendmux/sendmux-sdk/commit/f097fdf6afcbc2a048d9fdb1c9a669fff2a7ca4f))

## 1.0.0

- Initial Ruby core helper package.
