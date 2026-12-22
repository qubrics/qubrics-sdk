# Changelog

## [3.1.0](https://github.com/qubrics/qubrics-sdk/compare/ruby-sending/v3.0.2...ruby-sending/v3.1.0) (2026-12-22)


### Features

* default the Sending SDKs and CLI to api.qubrics.com/v1 (qubrics/qubrics[#2399](https://github.com/qubrics/qubrics-sdk/issues/2399)) ([#585](https://github.com/qubrics/qubrics-sdk/issues/585)) ([a391c04](https://github.com/qubrics/qubrics-sdk/commit/a391c047885982a83b544d570e4636bd62b7ea14))

## [3.0.2](https://github.com/qubrics/qubrics-sdk/compare/ruby-sending/v3.0.1...ruby-sending/v3.0.2) (2026-12-13)


### Bug Fixes

* **core:** accept smx_int_ keys on Mailbox and Sending clients and the CLI ([#490](https://github.com/qubrics/qubrics-sdk/issues/490)) ([00f3623](https://github.com/qubrics/qubrics-sdk/commit/00f3623d5c2acfadc3ac0cb4f4a7eb47fa848200)), closes [#468](https://github.com/qubrics/qubrics-sdk/issues/468)

## [3.0.1](https://github.com/qubrics/qubrics-sdk/compare/ruby-sending-v3.0.0...ruby-sending/v3.0.1) (2026-12-11)


### ⚠ BREAKING CHANGES

* **ruby:** rename SDK gems and modules to Qubrics

### Features

* add compatible Qubrics integration aliases ([dff5cb8](https://github.com/qubrics/qubrics-sdk/commit/dff5cb89bccb5840d55071d23f79ff88c7e58040))
* generate API key management SDK and CLI operations ([a4dff19](https://github.com/qubrics/qubrics-sdk/commit/a4dff19ac8381b9f489e26e44de3768c554821a5))
* **mailbox:** expose durable drafts and agent-email workflows ([bb2f462](https://github.com/qubrics/qubrics-sdk/commit/bb2f462447affd43b3b175b9625068f1a02e3172))
* preserve integration contracts with Qubrics aliases ([722fbab](https://github.com/qubrics/qubrics-sdk/commit/722fbab2f98248d17b4878dd5149a35a711d5a18))
* **ruby:** rename SDK gems and modules to Qubrics ([c6a27a6](https://github.com/qubrics/qubrics-sdk/commit/c6a27a61c409bcad497a68b436ffdfc38cf874b8))


### Bug Fixes

* preserve calendar safety across current contracts ([b53f946](https://github.com/qubrics/qubrics-sdk/commit/b53f9466159caa89892d47641e243442ef993f77))
* preserve legacy SDK compatibility with dual aliases ([4910037](https://github.com/qubrics/qubrics-sdk/commit/491003792dd742cb2c83e4a09501abdf4f4458c9))
* **ruby:** accept Core 3 in dependent gems ([#1364](https://github.com/qubrics/qubrics-sdk/issues/1364)) ([#462](https://github.com/qubrics/qubrics-sdk/issues/462)) ([211c3fe](https://github.com/qubrics/qubrics-sdk/commit/211c3fec5e80d77da4b01ba8a189ef660a5f83b2))
* **sdk:** finish Qubrics-first SDK source rebrand ([496b6a7](https://github.com/qubrics/qubrics-sdk/commit/496b6a7763e4320da049d4ec4fe185dbe41c93b1))
* **sdk:** preserve timestamps and fixture prerequisites ([894ee58](https://github.com/qubrics/qubrics-sdk/commit/894ee580c8331ac19f80a3778300f265a1a39300))


### Documentation

* **ruby-sending:** install Sending 3 ([#1364](https://github.com/qubrics/qubrics-sdk/issues/1364)) ([#472](https://github.com/qubrics/qubrics-sdk/issues/472)) ([a06adea](https://github.com/qubrics/qubrics-sdk/commit/a06adea396da3228dec957710e9053cb89961c45))

## [3.0.0](https://github.com/qubrics/qubrics-sdk/compare/ruby-sending-v2.0.0...ruby-sending/v3.0.0) (2026-12-09)


### ⚠ BREAKING CHANGES

* **ruby:** rename SDK gems and modules to Qubrics

### Features

* add compatible Qubrics integration aliases ([dff5cb8](https://github.com/qubrics/qubrics-sdk/commit/dff5cb89bccb5840d55071d23f79ff88c7e58040))
* generate API key management SDK and CLI operations ([a4dff19](https://github.com/qubrics/qubrics-sdk/commit/a4dff19ac8381b9f489e26e44de3768c554821a5))
* **mailbox:** expose durable drafts and agent-email workflows ([bb2f462](https://github.com/qubrics/qubrics-sdk/commit/bb2f462447affd43b3b175b9625068f1a02e3172))
* preserve integration contracts with Qubrics aliases ([722fbab](https://github.com/qubrics/qubrics-sdk/commit/722fbab2f98248d17b4878dd5149a35a711d5a18))
* **ruby:** rename SDK gems and modules to Qubrics ([c6a27a6](https://github.com/qubrics/qubrics-sdk/commit/c6a27a61c409bcad497a68b436ffdfc38cf874b8))


### Bug Fixes

* preserve calendar safety across current contracts ([b53f946](https://github.com/qubrics/qubrics-sdk/commit/b53f9466159caa89892d47641e243442ef993f77))
* preserve legacy SDK compatibility with dual aliases ([4910037](https://github.com/qubrics/qubrics-sdk/commit/491003792dd742cb2c83e4a09501abdf4f4458c9))
* **ruby:** accept Core 3 in dependent gems ([#1364](https://github.com/qubrics/qubrics-sdk/issues/1364)) ([#462](https://github.com/qubrics/qubrics-sdk/issues/462)) ([211c3fe](https://github.com/qubrics/qubrics-sdk/commit/211c3fec5e80d77da4b01ba8a189ef660a5f83b2))
* **sdk:** finish Qubrics-first SDK source rebrand ([496b6a7](https://github.com/qubrics/qubrics-sdk/commit/496b6a7763e4320da049d4ec4fe185dbe41c93b1))
* **sdk:** preserve timestamps and fixture prerequisites ([894ee58](https://github.com/qubrics/qubrics-sdk/commit/894ee580c8331ac19f80a3778300f265a1a39300))

## 2.0.0

- Requires `qubrics-core` 2.x and Ruby 3.1 or newer.

### Features

* Add one delivery group or a list of `delivery_group` IDs to email send requests.

## [1.5.0](https://github.com/Sendmux/sendmux-sdk/compare/ruby-sending/v1.4.0...ruby-sending/v1.5.0) (2026-09-19)


### Features

* integrate combined provider variables and delivery routing ([81bbf22](https://github.com/Sendmux/sendmux-sdk/commit/81bbf221a357bf5d588eba654184ff34491473df))
* **sdk:** add provider variables and delivery group routing ([94f52d4](https://github.com/Sendmux/sendmux-sdk/commit/94f52d4e9f6157e197308541cc5987517bac7a4a))

## [1.4.0](https://github.com/Sendmux/sendmux-sdk/compare/ruby-sending/v1.3.0...ruby-sending/v1.4.0) (2026-09-10)


### Features

* add REST OAuth clients and CLI token lifecycle ([cc4a3aa](https://github.com/Sendmux/sendmux-sdk/commit/cc4a3aa6110378641418a94455ed5b9a986e65ff))

## [1.3.0](https://github.com/Sendmux/sendmux-sdk/compare/ruby-sending/v1.2.0...ruby-sending/v1.3.0) (2026-09-08)


### Features

* add connection checks across SDKs, CLI and MCP ([77f449e](https://github.com/Sendmux/sendmux-sdk/commit/77f449e2c8cba49bc8bc84c49c35baa61120866a))
* **sdk:** add connection checks across clients, CLI and MCP ([3e02c67](https://github.com/Sendmux/sendmux-sdk/commit/3e02c67dcab45e37dad7abbdd4c4e1bd0b1fbbe6))

## [1.2.0](https://github.com/Sendmux/sendmux-sdk/compare/ruby-sending/v1.1.0...ruby-sending/v1.2.0) (2026-07-08)


### Features

* **sdk:** add sending attachment upload surfaces ([#96](https://github.com/Sendmux/sendmux-sdk/issues/96)) ([b8f9d5f](https://github.com/Sendmux/sendmux-sdk/commit/b8f9d5fe3c1ae510db82ce05c55cbcad92b43b44))

## [1.1.0](https://github.com/Sendmux/sendmux-sdk/compare/ruby-sending/v1.0.0...ruby-sending/v1.1.0) (2026-07-01)


### Features

* allow owner-approved agent tokens for sending ([9d1cb7d](https://github.com/Sendmux/sendmux-sdk/commit/9d1cb7df3df5aef1f59a4990dc087178ba3a7b21))

## 1.0.0 (2026-06-02)


### Features

* **ruby:** add generated SDK packages ([f097fdf](https://github.com/Sendmux/sendmux-sdk/commit/f097fdf6afcbc2a048d9fdb1c9a669fff2a7ca4f))

## 1.0.0

- Initial generated Ruby Sending API package.
