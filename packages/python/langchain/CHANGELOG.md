# Changelog

## [4.0.5](https://github.com/qubrics/qubrics-sdk/compare/python-langchain-v4.0.4...python-langchain-v4.0.5) (2026-12-22)


### Bug Fixes

* **python:** require the mailbox release that fixes live events ([#606](https://github.com/qubrics/qubrics-sdk/issues/606)) ([be10ce7](https://github.com/qubrics/qubrics-sdk/commit/be10ce74809779dd8e103afc31ba65e35f530b30))
* **python:** require the released Management and Sending floors ([#598](https://github.com/qubrics/qubrics-sdk/issues/598)) ([a0481d1](https://github.com/qubrics/qubrics-sdk/commit/a0481d18625ac50b2659886929e7842661a90da0))

## [4.0.4](https://github.com/qubrics/qubrics-sdk/compare/python-langchain-v4.0.3...python-langchain-v4.0.4) (2026-12-21)


### Bug Fixes

* **python:** require the released internal package floors (qubrics/qubrics[#1302](https://github.com/qubrics/qubrics-sdk/issues/1302)) ([#579](https://github.com/qubrics/qubrics-sdk/issues/579)) ([48d8bc3](https://github.com/qubrics/qubrics-sdk/commit/48d8bc3cb54bd76b19ecbf5bef5fda5cc4d05de8))

## [4.0.3](https://github.com/qubrics/qubrics-sdk/compare/python-langchain-v4.0.2...python-langchain-v4.0.3) (2026-12-21)


### Bug Fixes

* **docs:** name smx_int_ keys on the SDK package pages (qubrics/qubrics[#2429](https://github.com/qubrics/qubrics-sdk/issues/2429)) ([#573](https://github.com/qubrics/qubrics-sdk/issues/573)) ([49c8772](https://github.com/qubrics/qubrics-sdk/commit/49c8772f1fa54ce0a4db82e54b8b943223c0ae13))

## [4.0.2](https://github.com/qubrics/qubrics-sdk/compare/python-langchain-v4.0.1...python-langchain-v4.0.2) (2026-12-13)


### Bug Fixes

* accept smx_int_ keys on Mailbox and Sending in Rust, MCP, AI SDK and LangChain ([#493](https://github.com/qubrics/qubrics-sdk/issues/493)) ([43e405a](https://github.com/qubrics/qubrics-sdk/commit/43e405a02bef470853d1f9a418fc9494901619ca)), closes [#492](https://github.com/qubrics/qubrics-sdk/issues/492)

## [4.0.1](https://github.com/qubrics/qubrics-sdk/compare/python-langchain-v1.0.0...python-langchain-v4.0.1) (2026-12-09)


### Bug Fixes

* **python:** bump generated __version__ in release PRs ([#452](https://github.com/qubrics/qubrics-sdk/issues/452)) ([3347734](https://github.com/qubrics/qubrics-sdk/commit/3347734314891a83e2a72e55caf51d515a3c15b3))
* **python:** require released Mailbox 4 and Sending 2.1.1 in dependents ([#454](https://github.com/qubrics/qubrics-sdk/issues/454)) ([4be036c](https://github.com/qubrics/qubrics-sdk/commit/4be036c4769853c13404539343215b56e44376df))
* **sdk:** finish Qubrics-first SDK source rebrand ([496b6a7](https://github.com/qubrics/qubrics-sdk/commit/496b6a7763e4320da049d4ec4fe185dbe41c93b1))


### Documentation

* **python-mailbox:** add an upgrading-from-3.x note ([#455](https://github.com/qubrics/qubrics-sdk/issues/455)) ([c91d200](https://github.com/qubrics/qubrics-sdk/commit/c91d200fc3c0e2d2f565a13b29b53e1bed202247))

## [1.0.0](https://github.com/qubrics/qubrics-sdk/compare/python-langchain-v0.4.0...python-langchain-v1.0.0) (2026-11-22)


### ⚠ BREAKING CHANGES

* **python:** update native package imports

### Features

* **python:** update native package imports ([a326bc9](https://github.com/qubrics/qubrics-sdk/commit/a326bc923fff448470d908bb527afaaa35f6d739))


### Bug Fixes

* align changed SDK dependency floors with release manifest ([b1c5548](https://github.com/qubrics/qubrics-sdk/commit/b1c5548c1dde8b441b4fa2605253907971c2f5d2))
* align LangChain mailbox floor with release manifest ([6a35034](https://github.com/qubrics/qubrics-sdk/commit/6a350342e3f2c62d52ab167d9e580a6dea06ab0f))
* **python:** prepare Mailbox 3.0.0 on released Sending ([4f699ae](https://github.com/qubrics/qubrics-sdk/commit/4f699ae351825c8e6e61fb4afbe833292168d962))
* **python:** prepare Sending 2.0.0 native release metadata ([9510177](https://github.com/qubrics/qubrics-sdk/commit/9510177d1cf309262bfa856975e64624c5aecf35))

## [0.4.0](https://github.com/Sendmux/sendmux-sdk/compare/python-langchain-v0.3.0...python-langchain-v0.4.0) (2026-09-19)


### Changed

* **Dependency floors:** requires `sendmux-sending>=1.6.0,<2.0.0` and `sendmux-mailbox>=2.0.0,<3.0.0`; 0.3.0 accepted `>=1.5.0,<2.0.0` for both. Applications that also pin `sendmux-mailbox<2` or `sendmux-sending<1.6` no longer resolve, so upgrade them together. The three tools keep their names and existing arguments ([aea3b55](https://github.com/Sendmux/sendmux-sdk/commit/aea3b5599e92f6a7156bc79e70f26376103c2cb5), [3e9fbc5](https://github.com/Sendmux/sendmux-sdk/commit/3e9fbc571e9237cb0833a3ab93780bf59ee8e820)).

### Added

* `send_email` accepts an optional `delivery_group`, one delivery group ID or a list of IDs, that narrows the eligible provider pool for that send; omitting it keeps the previous routing ([94f52d4](https://github.com/Sendmux/sendmux-sdk/commit/94f52d4e9f6157e197308541cc5987517bac7a4a)). See the [`send_email` parameters](README.md#send_email).


### Features

* integrate combined provider variables and delivery routing ([81bbf22](https://github.com/Sendmux/sendmux-sdk/commit/81bbf221a357bf5d588eba654184ff34491473df))
* **sdk:** add provider variables and delivery group routing ([94f52d4](https://github.com/Sendmux/sendmux-sdk/commit/94f52d4e9f6157e197308541cc5987517bac7a4a))


### Bug Fixes

* **python-langchain:** require sendmux-sending 1.6.0 ([cf9aaf9](https://github.com/Sendmux/sendmux-sdk/commit/cf9aaf9c93453a80b0f204a4522d1d317652f9b9))
* **python-langchain:** require sendmux-sending 1.6.0 ([3e9fbc5](https://github.com/Sendmux/sendmux-sdk/commit/3e9fbc571e9237cb0833a3ab93780bf59ee8e820))
* **python:** enforce Management and LangChain dependency floors ([#226](https://github.com/Sendmux/sendmux-sdk/issues/226)) ([aea3b55](https://github.com/Sendmux/sendmux-sdk/commit/aea3b5599e92f6a7156bc79e70f26376103c2cb5))


### Documentation

* **python-langchain:** document the delivery_group parameter ([18334ff](https://github.com/Sendmux/sendmux-sdk/commit/18334ffa04cf558d68d100629c6d4c5d3049193d))
* release-ready python-langchain 0.4.0 and go 2.0.0 shipped docs ([bcadb1f](https://github.com/Sendmux/sendmux-sdk/commit/bcadb1f9fdbd455b0cd5334280d45c9917470a56))

## [0.3.0](https://github.com/Sendmux/sendmux-sdk/compare/python-langchain-v0.2.1...python-langchain-v0.3.0) (2026-09-10)


### Features

* add REST OAuth clients and CLI token lifecycle ([cc4a3aa](https://github.com/Sendmux/sendmux-sdk/commit/cc4a3aa6110378641418a94455ed5b9a986e65ff))

## [0.2.1](https://github.com/Sendmux/sendmux-sdk/compare/python-langchain-v0.2.0...python-langchain-v0.2.1) (2026-08-07)


### Bug Fixes

* **packages:** add registry metadata and full READMEs to the framework wrappers ([#136](https://github.com/Sendmux/sendmux-sdk/issues/136)) ([936280e](https://github.com/Sendmux/sendmux-sdk/commit/936280e217fa0a1eb84debf8e808807bc613940f))

## [0.2.0](https://github.com/Sendmux/sendmux-sdk/compare/python-langchain-v0.1.0...python-langchain-v0.2.0) (2026-07-22)


### Features

* add @sendmux/ai-sdk and langchain-sendmux framework wrapper packages ([1884e8d](https://github.com/Sendmux/sendmux-sdk/commit/1884e8dba80778fe71b90a49d4e4e4b9a77f5da1))
* add @sendmux/ai-sdk and langchain-sendmux framework wrapper packages ([d994ca3](https://github.com/Sendmux/sendmux-sdk/commit/d994ca39e44dde10be73fb8cb375c27704ef2d81))


### Bug Fixes

* **ai-sdk,langchain:** address review - idempotency, HTML breaks, mailbox floor ([c31a005](https://github.com/Sendmux/sendmux-sdk/commit/c31a0054ef1a7c2c1a9c5c1b668b2688ab6d01e1))
* **langchain:** build request models via model_validate (alias-safe) ([7729ebe](https://github.com/Sendmux/sendmux-sdk/commit/7729ebe48aab99af962603adb9ce370abd777aea))
