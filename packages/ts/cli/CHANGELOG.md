# Changelog

## [2.5.2](https://github.com/qubrics/qubrics-sdk/compare/ts-cli-v2.5.1...ts-cli-v2.5.2) (2026-12-22)


### Bug Fixes

* **ts:** re-release the live events fix whose npm publish failed ([#607](https://github.com/qubrics/qubrics-sdk/issues/607)) ([c66d2bd](https://github.com/qubrics/qubrics-sdk/commit/c66d2bd86466fcdf507d49007928e2ebdf477fc3))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @qubrics/sdk bumped to 3.1.10

## [2.5.1](https://github.com/qubrics/qubrics-sdk/compare/ts-cli-v2.5.0...ts-cli-v2.5.1) (2026-12-22)

> Not published to npm. The `ts-cli-v2.5.1` tag exists on GitHub only: its npm publish failed on repository drift (run 51128576455). The next patch release ships these changes.


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @qubrics/sdk bumped to 3.1.9

## [2.5.0](https://github.com/qubrics/qubrics-sdk/compare/ts-cli-v2.4.0...ts-cli-v2.5.0) (2026-12-22)


### Features

* default the Sending SDKs and CLI to api.qubrics.com/v1 (qubrics/qubrics[#2399](https://github.com/qubrics/qubrics-sdk/issues/2399)) ([#585](https://github.com/qubrics/qubrics-sdk/issues/585)) ([a391c04](https://github.com/qubrics/qubrics-sdk/commit/a391c047885982a83b544d570e4636bd62b7ea14))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @qubrics/sdk bumped to 3.1.8

## [2.4.0](https://github.com/qubrics/qubrics-sdk/compare/ts-cli-v2.3.1...ts-cli-v2.4.0) (2026-12-21)


### Features

* default the Management and Mailbox SDKs and CLI to api.qubrics.com/v1 ([#1392](https://github.com/qubrics/qubrics-sdk/issues/1392)) ([#475](https://github.com/qubrics/qubrics-sdk/issues/475)) ([39550c4](https://github.com/qubrics/qubrics-sdk/commit/39550c45338bbc1d150af1e67f56e2a7bc8bc69b))
* **mailbox:** follow mailbox events over the WebSocket, with CLI --socket (qubrics[#1297](https://github.com/qubrics/qubrics-sdk/issues/1297)) ([#566](https://github.com/qubrics/qubrics-sdk/issues/566)) ([be89ca5](https://github.com/qubrics/qubrics-sdk/commit/be89ca56464cdf3e3801cfe3adca26c68ce65102))
* **mailbox:** socket helpers carry the full event catalogue (qubrics[#2416](https://github.com/qubrics/qubrics-sdk/issues/2416)) ([#570](https://github.com/qubrics/qubrics-sdk/issues/570)) ([50487d8](https://github.com/qubrics/qubrics-sdk/commit/50487d8be82d3bd29f3ec9a88d06c14b9aa0a839))


### Bug Fixes

* **docs:** name smx_int_ keys on the SDK package pages (qubrics/qubrics[#2429](https://github.com/qubrics/qubrics-sdk/issues/2429)) ([#573](https://github.com/qubrics/qubrics-sdk/issues/573)) ([49c8772](https://github.com/qubrics/qubrics-sdk/commit/49c8772f1fa54ce0a4db82e54b8b943223c0ae13))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @qubrics/sdk bumped to 3.1.7

## [2.3.1](https://github.com/qubrics/qubrics-sdk/compare/ts-cli-v2.3.0...ts-cli-v2.3.1) (2026-12-19)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @qubrics/sdk bumped to 3.1.6

## [2.3.0](https://github.com/qubrics/qubrics-sdk/compare/ts-cli-v2.2.3...ts-cli-v2.3.0) (2026-12-19)


### Features

* **mailbox:** add the OCR opt-in to attachment text in SDKs, CLI and MCP (qubrics[#1269](https://github.com/qubrics/qubrics-sdk/issues/1269)) ([#545](https://github.com/qubrics/qubrics-sdk/issues/545)) ([d235c09](https://github.com/qubrics/qubrics-sdk/commit/d235c090972b6799b495fad76c60041236923b3a))


### Bug Fixes

* **gateway:** cap supplier order at two providers and describe it as provider order (qubrics[#1367](https://github.com/qubrics/qubrics-sdk/issues/1367)) ([#525](https://github.com/qubrics/qubrics-sdk/issues/525)) ([cf26962](https://github.com/qubrics/qubrics-sdk/commit/cf269621fec81862a0901b6f0d22661a5360aea7))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @qubrics/sdk bumped to 3.1.5

## [2.2.3](https://github.com/qubrics/qubrics-sdk/compare/ts-cli-v2.2.2...ts-cli-v2.2.3) (2026-12-14)


### Documentation

* **cli:** add the Homebrew install ([#1536](https://github.com/qubrics/qubrics-sdk/issues/1536)) ([#535](https://github.com/qubrics/qubrics-sdk/issues/535)) ([1ceba72](https://github.com/qubrics/qubrics-sdk/commit/1ceba72d7f9bb305f24a54cf7a5bba3446fc50da))

## [2.2.2](https://github.com/qubrics/qubrics-sdk/compare/ts-cli-v2.2.1...ts-cli-v2.2.2) (2026-12-13)


### Bug Fixes

* **ts:** re-release the TypeScript packages whose npm publish failed ([#516](https://github.com/qubrics/qubrics-sdk/issues/516)) ([5e908dd](https://github.com/qubrics/qubrics-sdk/commit/5e908dd108e41626e6f6e4017f5c9b6c1572b6d8))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @qubrics/sdk bumped to 3.1.4

## [2.2.1](https://github.com/qubrics/qubrics-sdk/compare/ts-cli-v2.2.0...ts-cli-v2.2.1) (2026-12-13)

> Not published to npm. The `ts-cli-v2.2.1` tag exists on GitHub only: its npm publish failed on repository drift (run 49079765891). The next patch release ships these changes.


### Bug Fixes

* **core:** accept smx_int_ keys on Mailbox and Sending clients and the CLI ([#490](https://github.com/qubrics/qubrics-sdk/issues/490)) ([00f3623](https://github.com/qubrics/qubrics-sdk/commit/00f3623d5c2acfadc3ac0cb4f4a7eb47fa848200)), closes [#468](https://github.com/qubrics/qubrics-sdk/issues/468)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @qubrics/sdk bumped to 3.1.3

## [2.2.0](https://github.com/qubrics/qubrics-sdk/compare/ts-cli-v2.1.0...ts-cli-v2.2.0) (2026-12-11)


### Features

* **management:** request a resource limit increase ([#1364](https://github.com/qubrics/qubrics-sdk/issues/1364)) ([035ac35](https://github.com/qubrics/qubrics-sdk/commit/035ac35bbec8275cee4552e77d5f1a05b117d08f))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @qubrics/sdk bumped to 3.1.2

## [2.1.0](https://github.com/qubrics/qubrics-sdk/compare/ts-cli-v2.0.0...ts-cli-v2.1.0) (2026-12-09)


### Features

* generate API key management SDK and CLI operations ([a4dff19](https://github.com/qubrics/qubrics-sdk/commit/a4dff19ac8381b9f489e26e44de3768c554821a5))


### Bug Fixes

* **cli:** bind authentication body reads to request deadlines ([abe82a5](https://github.com/qubrics/qubrics-sdk/commit/abe82a52536dd941e0d649d1440683a34d62ab27))
* **cli:** preserve authentication body deadlines across garbage collection ([909c502](https://github.com/qubrics/qubrics-sdk/commit/909c502137c164211937455d0bc16bcca7fd8a3b))
* **sdk:** finish Qubrics-first SDK source rebrand ([496b6a7](https://github.com/qubrics/qubrics-sdk/commit/496b6a7763e4320da049d4ec4fe185dbe41c93b1))
* **sdk:** remove calendar bindings from generated clients ([128169a](https://github.com/qubrics/qubrics-sdk/commit/128169a811c51f71d9c8440b2386b6c5029ee2af))
* **sdk:** withhold remaining calendar bindings at generation ([27c2cd1](https://github.com/qubrics/qubrics-sdk/commit/27c2cd1be5fcdcc5376be7a06223a0eca1e8a4ae))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @qubrics/sdk bumped to 3.1.1

## [2.0.0](https://github.com/qubrics/qubrics-sdk/compare/ts-cli-v1.7.2...ts-cli-v2.0.0) (2026-11-10)


### Features

* add compatible Qubrics integration aliases ([dff5cb8](https://github.com/qubrics/qubrics-sdk/commit/dff5cb89bccb5840d55071d23f79ff88c7e58040))
* **mailbox:** expose durable drafts and agent-email workflows ([bb2f462](https://github.com/qubrics/qubrics-sdk/commit/bb2f462447affd43b3b175b9625068f1a02e3172))
* **mailbox:** expose durable drafts and agent-email workflows ([7e867c5](https://github.com/qubrics/qubrics-sdk/commit/7e867c5bd7b7c85add27c7c04e036997ae57dbc4))
* **mailbox:** expose permitted sender choices to consumers ([#317](https://github.com/qubrics/qubrics-sdk/issues/317)) ([7ac3dc1](https://github.com/qubrics/qubrics-sdk/commit/7ac3dc1c08915ec12477171a49edb87b3d482f39))
* preserve integration contracts with Qubrics aliases ([722fbab](https://github.com/qubrics/qubrics-sdk/commit/722fbab2f98248d17b4878dd5149a35a711d5a18))
* rename TypeScript packages and CLI to Qubrics ([3eb0997](https://github.com/qubrics/qubrics-sdk/commit/3eb0997b379d94b99659112d3c263ae59db7b14c))
* rename TypeScript packages and CLI to Qubrics ([3323298](https://github.com/qubrics/qubrics-sdk/commit/332329891a44912867b2386c727f56241d714572))


### Bug Fixes

* emit exact Windows CLI deprecation notice ([e9911c9](https://github.com/qubrics/qubrics-sdk/commit/e9911c96b625195e5512d264fdfada079373d947))
* preserve legacy SDK compatibility with dual aliases ([4910037](https://github.com/qubrics/qubrics-sdk/commit/491003792dd742cb2c83e4a09501abdf4f4458c9))
* preserve literal arguments in Windows CLI alias ([2d45b8f](https://github.com/qubrics/qubrics-sdk/commit/2d45b8f37f23b04fcff60a710b55061e91034ac9))
* regenerate SDKs from current calendar and webhook contracts ([276082c](https://github.com/qubrics/qubrics-sdk/commit/276082cb5e525c0a6fb1e521858846cbd21c8714))
* regenerate SDKs from current calendar and webhook contracts ([d728ea8](https://github.com/qubrics/qubrics-sdk/commit/d728ea87ac3f0aeebdb6380ad3bd515bac63d413))

## [1.7.2](https://github.com/Sendmux/sendmux-sdk/compare/ts-cli-v1.7.1...ts-cli-v1.7.2) (2026-09-21)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @sendmux/sdk bumped to 2.0.2

## [1.7.1](https://github.com/Sendmux/sendmux-sdk/compare/ts-cli-v1.7.0...ts-cli-v1.7.1) (2026-09-19)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @sendmux/sdk bumped to 2.0.1

## [1.7.0](https://github.com/Sendmux/sendmux-sdk/compare/ts-cli-v1.6.0...ts-cli-v1.7.0) (2026-09-19)

### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @sendmux/sdk bumped to 2.0.0 (carries @sendmux/management 2.0.0, @sendmux/mailbox 2.0.0, @sendmux/sending 1.6.0 with `delivery_group` on sends)


### Features

* integrate combined provider variables and delivery routing ([81bbf22](https://github.com/Sendmux/sendmux-sdk/commit/81bbf221a357bf5d588eba654184ff34491473df))
* **live-e2e:** certify attachment retention with bound upload evidence and immutable receipts ([8e272ca](https://github.com/Sendmux/sendmux-sdk/commit/8e272ca52a78fbfc46f38ee7225f56717a775e46))
* **live-e2e:** certify attachment retention with bound upload evidence and immutable receipts ([a3fc6cf](https://github.com/Sendmux/sendmux-sdk/commit/a3fc6cf2f1e33ccc8cfc5795ee8b6d129ba3427e))
* **sdk:** add provider variables and delivery group routing ([94f52d4](https://github.com/Sendmux/sendmux-sdk/commit/94f52d4e9f6157e197308541cc5987517bac7a4a))


### Bug Fixes

* **cli:** bound agent authentication request lifetimes ([b3f0129](https://github.com/Sendmux/sendmux-sdk/commit/b3f0129b542190773f9346dfba535c1a711ee73e))
* **cli:** bound agent authentication response bodies ([0972d2e](https://github.com/Sendmux/sendmux-sdk/commit/0972d2e1ef18891deaaba0513a1572544eebc9e0))
* **cli:** recognise REST readiness error envelopes ([691ed25](https://github.com/Sendmux/sendmux-sdk/commit/691ed2589a95e681f08ed9ea7f804a312c7e975d))
* **cli:** reject agent authentication redirects ([34461a0](https://github.com/Sendmux/sendmux-sdk/commit/34461a02debd65a2bd93f9cca5b28bfa796ff1b9))
* **cli:** retain readiness response ownership through completion ([e482b37](https://github.com/Sendmux/sendmux-sdk/commit/e482b37633eb9ac4c422dcdf5c53a00ebf67102a))
* **cli:** retry Windows profile filesystem contention ([8e4a570](https://github.com/Sendmux/sendmux-sdk/commit/8e4a5702c0561b86db5558fb332a126d577be78a))
* preserve attachment idempotency across composite sends ([5549549](https://github.com/Sendmux/sendmux-sdk/commit/554954947126eb2bdf56e1bf675ebc2b908a8216))
* **sending:** bound attachment file reads before upload ([83cb780](https://github.com/Sendmux/sendmux-sdk/commit/83cb7802a0e35d0779dad2f2c7d69e21c6d3d8d3))
* **sending:** reject excess files before attachment uploads ([3a1deca](https://github.com/Sendmux/sendmux-sdk/commit/3a1deca72f3fac51bb3843fce175ba2cd367e7c7))

## [1.6.0](https://github.com/Sendmux/sendmux-sdk/compare/ts-cli-v1.5.0...ts-cli-v1.6.0) (2026-09-11)


### Features

* add REST OAuth clients and CLI token lifecycle ([cc4a3aa](https://github.com/Sendmux/sendmux-sdk/commit/cc4a3aa6110378641418a94455ed5b9a986e65ff))


### Bug Fixes

* **cli:** keep OAuth callback page self-contained ([f35101a](https://github.com/Sendmux/sendmux-sdk/commit/f35101a1a744734ff586684714b4fd965ff333eb))

## [1.5.0](https://github.com/Sendmux/sendmux-sdk/compare/ts-cli-v1.4.1...ts-cli-v1.5.0) (2026-09-08)


### Features

* add connection checks across SDKs, CLI and MCP ([77f449e](https://github.com/Sendmux/sendmux-sdk/commit/77f449e2c8cba49bc8bc84c49c35baa61120866a))
* **cli:** add durable agent onboarding ([96afdeb](https://github.com/Sendmux/sendmux-sdk/commit/96afdebdf488cce5bb1266d1a8609224c0eb4e1a))
* **cli:** add durable agent onboarding ([752c180](https://github.com/Sendmux/sendmux-sdk/commit/752c1802877bccf15202d5abb5955496f83242d6))
* **sdk:** add connection checks across clients, CLI and MCP ([3e02c67](https://github.com/Sendmux/sendmux-sdk/commit/3e02c67dcab45e37dad7abbdd4c4e1bd0b1fbbe6))


### Bug Fixes

* **cli:** address durable agent review ([b662c5d](https://github.com/Sendmux/sendmux-sdk/commit/b662c5dd1200b03232493e5602d8695927fd0bb5))
* **cli:** make profile mutations atomic ([5dd79d6](https://github.com/Sendmux/sendmux-sdk/commit/5dd79d68f9b936561ba957d2d1d824f139dbc081))
* **cli:** serialize profile config writes ([536b82e](https://github.com/Sendmux/sendmux-sdk/commit/536b82e533c1a9ee6367a46d52b10b02ca9d3a1c))

## [1.4.1](https://github.com/Sendmux/sendmux-sdk/compare/ts-cli-v1.4.0...ts-cli-v1.4.1) (2026-08-19)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @sendmux/sdk bumped to 1.4.1

## [1.4.0](https://github.com/Sendmux/sendmux-sdk/compare/ts-cli-v1.3.2...ts-cli-v1.4.0) (2026-07-22)


### Features

* add oclif CLI package ([b8935c8](https://github.com/Sendmux/sendmux-sdk/commit/b8935c8d7d780e33c3dc46015816c605583f4cab))
* allow owner-approved agent tokens for sending ([9d1cb7d](https://github.com/Sendmux/sendmux-sdk/commit/9d1cb7df3df5aef1f59a4990dc087178ba3a7b21))
* **sdk:** add sending attachment upload surfaces ([#96](https://github.com/Sendmux/sendmux-sdk/issues/96)) ([b8f9d5f](https://github.com/Sendmux/sendmux-sdk/commit/b8f9d5fe3c1ae510db82ce05c55cbcad92b43b44))
* **sdk:** add zero-context attachment uploads ([a4352ec](https://github.com/Sendmux/sendmux-sdk/commit/a4352ecfd6f2da37c908387450fea141363d0b81))
* **sdk:** make mailbox attachments agent-ready ([6a145ab](https://github.com/Sendmux/sendmux-sdk/commit/6a145ab1f2735d77783fb36e84aeeeb9bc747827))
* **sdk:** make mailbox attachments agent-ready ([457ed62](https://github.com/Sendmux/sendmux-sdk/commit/457ed62cf32c91aeac1cfe230d50f4f0b922e7cb))


### Bug Fixes

* **cli:** add npm license metadata ([1ddfc6c](https://github.com/Sendmux/sendmux-sdk/commit/1ddfc6ccf054f8318f585ee77ceb1a0870ee3b44))
* **cli:** add npm license metadata ([4c0a1ac](https://github.com/Sendmux/sendmux-sdk/commit/4c0a1ac7140817c25522c65e2b7485633dbde8f4))
* **sdk:** preserve attachment compatibility checks ([e92a1c2](https://github.com/Sendmux/sendmux-sdk/commit/e92a1c250a062f2f39a4f78c166c9e3a743e97ee))

## [1.3.1](https://github.com/Sendmux/sendmux-sdk/compare/ts-cli-v1.3.0...ts-cli-v1.3.1) (2026-07-08)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @sendmux/sdk bumped to 1.3.0

## [1.3.0](https://github.com/Sendmux/sendmux-sdk/compare/ts-cli-v1.2.0...ts-cli-v1.3.0) (2026-07-08)


### Features

* **sdk:** add sending attachment upload surfaces ([#96](https://github.com/Sendmux/sendmux-sdk/issues/96)) ([b8f9d5f](https://github.com/Sendmux/sendmux-sdk/commit/b8f9d5fe3c1ae510db82ce05c55cbcad92b43b44))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @sendmux/sdk bumped to 1.3.0

## [1.2.0](https://github.com/Sendmux/sendmux-sdk/compare/ts-cli-v1.1.0...ts-cli-v1.2.0) (2026-07-03)


### Features

* **sdk:** add zero-context attachment uploads ([a4352ec](https://github.com/Sendmux/sendmux-sdk/commit/a4352ecfd6f2da37c908387450fea141363d0b81))
* **sdk:** make mailbox attachments agent-ready ([6a145ab](https://github.com/Sendmux/sendmux-sdk/commit/6a145ab1f2735d77783fb36e84aeeeb9bc747827))
* **sdk:** make mailbox attachments agent-ready ([457ed62](https://github.com/Sendmux/sendmux-sdk/commit/457ed62cf32c91aeac1cfe230d50f4f0b922e7cb))


### Bug Fixes

* **sdk:** preserve attachment compatibility checks ([e92a1c2](https://github.com/Sendmux/sendmux-sdk/commit/e92a1c250a062f2f39a4f78c166c9e3a743e97ee))

## [1.1.0](https://github.com/Sendmux/sendmux-sdk/compare/ts-cli-v1.0.1...ts-cli-v1.1.0) (2026-07-01)


### Features

* allow owner-approved agent tokens for sending ([9d1cb7d](https://github.com/Sendmux/sendmux-sdk/commit/9d1cb7df3df5aef1f59a4990dc087178ba3a7b21))

## [1.0.1](https://github.com/Sendmux/sendmux-sdk/compare/ts-cli-v1.0.0...ts-cli-v1.0.1) (2026-06-18)


### Bug Fixes

* **cli:** add npm license metadata ([1ddfc6c](https://github.com/Sendmux/sendmux-sdk/commit/1ddfc6ccf054f8318f585ee77ceb1a0870ee3b44))
* **cli:** add npm license metadata ([4c0a1ac](https://github.com/Sendmux/sendmux-sdk/commit/4c0a1ac7140817c25522c65e2b7485633dbde8f4))

## 1.0.0 (2026-06-03)


### Features

* add oclif CLI package ([b8935c8](https://github.com/Sendmux/sendmux-sdk/commit/b8935c8d7d780e33c3dc46015816c605583f4cab))

## 1.0.0

- Initial Sendmux CLI release.
