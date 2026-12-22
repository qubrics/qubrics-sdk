# Changelog

## [4.1.1](https://github.com/qubrics/qubrics-sdk/compare/python-mailbox-v4.1.0...python-mailbox-v4.1.1) (2026-12-22)


### Bug Fixes

* **mailbox:** connect live events to the host that serves them ([#597](https://github.com/qubrics/qubrics-sdk/issues/597)) ([c340b7d](https://github.com/qubrics/qubrics-sdk/commit/c340b7d31240cda8445d362d952c645d21b30459))

## [4.1.0](https://github.com/qubrics/qubrics-sdk/compare/python-mailbox-v4.0.2...python-mailbox-v4.1.0) (2026-12-21)


### Features

* default the Management and Mailbox SDKs and CLI to api.qubrics.com/v1 ([#1392](https://github.com/qubrics/qubrics-sdk/issues/1392)) ([#475](https://github.com/qubrics/qubrics-sdk/issues/475)) ([39550c4](https://github.com/qubrics/qubrics-sdk/commit/39550c45338bbc1d150af1e67f56e2a7bc8bc69b))
* **mailbox:** add the OCR opt-in to attachment text in SDKs, CLI and MCP (qubrics[#1269](https://github.com/qubrics/qubrics-sdk/issues/1269)) ([#545](https://github.com/qubrics/qubrics-sdk/issues/545)) ([d235c09](https://github.com/qubrics/qubrics-sdk/commit/d235c090972b6799b495fad76c60041236923b3a))
* **mailbox:** add the Python mailbox events socket client (qubrics[#1298](https://github.com/qubrics/qubrics-sdk/issues/1298)) ([#565](https://github.com/qubrics/qubrics-sdk/issues/565)) ([8aefaf9](https://github.com/qubrics/qubrics-sdk/commit/8aefaf9bad4b3407c5973a0dc60e677ec4092370))
* **mailbox:** socket helpers carry the full event catalogue (qubrics[#2416](https://github.com/qubrics/qubrics-sdk/issues/2416)) ([#570](https://github.com/qubrics/qubrics-sdk/issues/570)) ([50487d8](https://github.com/qubrics/qubrics-sdk/commit/50487d8be82d3bd29f3ec9a88d06c14b9aa0a839))

## [4.0.2](https://github.com/qubrics/qubrics-sdk/compare/python-mailbox-v4.0.1...python-mailbox-v4.0.2) (2026-12-13)


### Bug Fixes

* **core:** accept smx_int_ keys on Mailbox and Sending clients and the CLI ([#490](https://github.com/qubrics/qubrics-sdk/issues/490)) ([00f3623](https://github.com/qubrics/qubrics-sdk/commit/00f3623d5c2acfadc3ac0cb4f4a7eb47fa848200)), closes [#468](https://github.com/qubrics/qubrics-sdk/issues/468)


### Reverts

* "docs: regenerate SDKs for the attachment content_type description" ([#508](https://github.com/qubrics/qubrics-sdk/issues/508)) ([#509](https://github.com/qubrics/qubrics-sdk/issues/509)) ([aa06ee7](https://github.com/qubrics/qubrics-sdk/commit/aa06ee72cf37eff129e908992f9a2d1e533afa16))


### Documentation

* regenerate SDKs for the attachment content_type description from qubrics/docs 7f34ccf ([#508](https://github.com/qubrics/qubrics-sdk/issues/508)) ([8408ef9](https://github.com/qubrics/qubrics-sdk/commit/8408ef95c2713d34fea327cd9b51c95dd5f5552c))

## [4.0.1](https://github.com/qubrics/qubrics-sdk/compare/python-mailbox-v4.0.0...python-mailbox-v4.0.1) (2026-12-09)


### Documentation

* **python-mailbox:** add an upgrading-from-3.x note ([#455](https://github.com/qubrics/qubrics-sdk/issues/455)) ([c91d200](https://github.com/qubrics/qubrics-sdk/commit/c91d200fc3c0e2d2f565a13b29b53e1bed202247))

## [4.0.0](https://github.com/qubrics/qubrics-sdk/compare/python-mailbox-v3.0.0...python-mailbox-v4.0.0) (2026-12-09)


### ⚠ BREAKING CHANGES

* **python:** move SDK packages into the Qubrics namespace
* **python-mailbox:** `sendmux_mailbox.MailboxRealtimeMessageAllOfBody` is renamed to `sendmux_mailbox.MailboxRealtimeMessageBody` (the type of `MailboxRealtimeMessage.body`), and the unused `sendmux_mailbox.Mailbox` model (`sendmux_mailbox.models.mailbox`) is removed.

### Features

* add compatible Qubrics integration aliases ([dff5cb8](https://github.com/qubrics/qubrics-sdk/commit/dff5cb89bccb5840d55071d23f79ff88c7e58040))
* generate API key management SDK and CLI operations ([a4dff19](https://github.com/qubrics/qubrics-sdk/commit/a4dff19ac8381b9f489e26e44de3768c554821a5))
* **mailbox:** expose durable drafts and agent-email workflows ([bb2f462](https://github.com/qubrics/qubrics-sdk/commit/bb2f462447affd43b3b175b9625068f1a02e3172))
* **mailbox:** expose durable drafts and agent-email workflows ([7e867c5](https://github.com/qubrics/qubrics-sdk/commit/7e867c5bd7b7c85add27c7c04e036997ae57dbc4))
* **mailbox:** expose permitted sender choices to consumers ([#317](https://github.com/qubrics/qubrics-sdk/issues/317)) ([7ac3dc1](https://github.com/qubrics/qubrics-sdk/commit/7ac3dc1c08915ec12477171a49edb87b3d482f39))
* preserve integration contracts with Qubrics aliases ([722fbab](https://github.com/qubrics/qubrics-sdk/commit/722fbab2f98248d17b4878dd5149a35a711d5a18))
* **python:** move SDK packages into the Qubrics namespace ([a326bc9](https://github.com/qubrics/qubrics-sdk/commit/a326bc923fff448470d908bb527afaaa35f6d739))


### Bug Fixes

* preserve legacy SDK compatibility with dual aliases ([4910037](https://github.com/qubrics/qubrics-sdk/commit/491003792dd742cb2c83e4a09501abdf4f4458c9))
* preserve Python environment compatibility with published core ([8f4c78f](https://github.com/qubrics/qubrics-sdk/commit/8f4c78f050725b6d57a6b71d39178dee40c1774e))
* preserve webhook variants and own calendar lifecycle fixtures ([49d4604](https://github.com/qubrics/qubrics-sdk/commit/49d4604235528b2fd56ac0bb51d55c244a18f771))
* **python-mailbox:** regenerate flattened mailbox response models ([1a57997](https://github.com/qubrics/qubrics-sdk/commit/1a57997bef97d065f24aa0b6cfec2acceb191744))
* **python-mailbox:** regenerate mailbox models from the deployed v1.8.250 schema ([88c40fa](https://github.com/qubrics/qubrics-sdk/commit/88c40fa582602016f6e585d9102da26b29048ae0))
* **python:** bump generated __version__ in release PRs ([#452](https://github.com/qubrics/qubrics-sdk/issues/452)) ([3347734](https://github.com/qubrics/qubrics-sdk/commit/3347734314891a83e2a72e55caf51d515a3c15b3))
* **python:** prepare Mailbox 3.0.0 on released Sending ([4f699ae](https://github.com/qubrics/qubrics-sdk/commit/4f699ae351825c8e6e61fb4afbe833292168d962))
* regenerate SDKs from current calendar and webhook contracts ([276082c](https://github.com/qubrics/qubrics-sdk/commit/276082cb5e525c0a6fb1e521858846cbd21c8714))
* regenerate SDKs from current calendar and webhook contracts ([d728ea8](https://github.com/qubrics/qubrics-sdk/commit/d728ea87ac3f0aeebdb6380ad3bd515bac63d413))
* regenerate SDKs from the deployed flattened response schemas (docs 86b0f45) ([628b161](https://github.com/qubrics/qubrics-sdk/commit/628b161d2692775ac1f4830c1d64c024ba04ed83))
* **releases:** keep legacy pointer installs silent ([6cefa86](https://github.com/qubrics/qubrics-sdk/commit/6cefa86689aff2daafede2c413f9454d39ad4493))
* **sdk:** finish Qubrics-first SDK source rebrand ([496b6a7](https://github.com/qubrics/qubrics-sdk/commit/496b6a7763e4320da049d4ec4fe185dbe41c93b1))
* **sdk:** preserve timestamps and fixture prerequisites ([894ee58](https://github.com/qubrics/qubrics-sdk/commit/894ee580c8331ac19f80a3778300f265a1a39300))
* **sdk:** remove retired calendar bindings and filters ([3d646e8](https://github.com/qubrics/qubrics-sdk/commit/3d646e88198cc6166c36d0f165dd68d8a84c536b))
* **sdk:** remove retired calendar bindings and filters ([27a8145](https://github.com/qubrics/qubrics-sdk/commit/27a8145e83afc82a8528cf48977fab0463eb3ca2))
* **sdk:** withhold calendar clients from unpublished native releases ([7a0bf48](https://github.com/qubrics/qubrics-sdk/commit/7a0bf484344bb68fb9c8508e83e49c80c56cfaf1))
* **sdk:** withhold calendar clients from unpublished native releases ([052cd45](https://github.com/qubrics/qubrics-sdk/commit/052cd455ed3279342d7cf1c6d73932ac3207ff6f))
* sync generated Qubrics API defaults ([#351](https://github.com/qubrics/qubrics-sdk/issues/351)) ([388a410](https://github.com/qubrics/qubrics-sdk/commit/388a4107d25e6cf94a7c7704b094f8765f851be3))


### Documentation

* **python-mailbox:** lead the 2.0.1 changelog with the deprecated alias and the flattened models ([e1e81eb](https://github.com/qubrics/qubrics-sdk/commit/e1e81eb2529924fcac9d5d54f773c0ae405eb45e))
* **python-mailbox:** lead the 2.0.2 changelog with the message header fields ([8e4b896](https://github.com/qubrics/qubrics-sdk/commit/8e4b8960dc61bdda85cb8b24afdfe8cacfd49e83))
* **python-mailbox:** qualify the calendar-free release notes ([333b146](https://github.com/qubrics/qubrics-sdk/commit/333b146aac2940494fc957b3edcbbce579c42871))
* **python-mailbox:** replace the pre-release migration note with the 1.x to 2.0 guide ([1ed2c23](https://github.com/qubrics/qubrics-sdk/commit/1ed2c23aff0c79d7810f7230decf73e79c71e0df))
* use generated SDK method names in examples ([5bb29fc](https://github.com/qubrics/qubrics-sdk/commit/5bb29fc309bae1013da2802210a5b23ccf9dbfd0))

## [3.0.0](https://github.com/qubrics/qubrics-sdk/compare/python-mailbox-v2.0.2...python-mailbox-v3.0.0) (2026-11-18)

### ⚠ BREAKING CHANGES

* Import the client from `qubrics.mailbox`.

### Features

* Version 3.0.0 excludes calendar and calendar-event clients and models. Mail, folders, drafts and mailbox event streams remain available.

## [2.0.2](https://github.com/Sendmux/sendmux-sdk/compare/python-mailbox-v2.0.1...python-mailbox-v2.0.2) (2026-09-21)


### Fixed

* **Mailbox models:** `MailboxMessage` now carries `message_id`, `in_reply_to` and `references` (`List[str]`, the header values with the surrounding angle brackets removed) and `reply_to` (`List[MailboxAddress]`), which the deployed app schema declares as required on every message; 2.0.1 did not know these fields, so `from_dict` dropped them and message lists, thread messages and `mailbox_get_message` results could not expose the threading headers. Response payloads are typed with the canonical models instead of generated copies: `MailboxMessageContentResponse.data` and each `MailboxThreadContentResponse.data` item are `MailboxMessageContent`, `MailboxRawBodyResponse.data` is `MailboxRawBody`, and `MailboxSubmissionEnvelope.rcpt_to` is `List[MailboxSubmissionEnvelopeAddress]`, so `isinstance` checks and type annotations written against those classes now hold. The former `MailboxMessageContentResponseAllOfData`, `MailboxThreadContentResponseAllOfData`, `MailboxRawBodyResponseAllOfData` and `MailboxSubmissionEnvelopeRcptToInner` names keep working as deprecated aliases of those classes (one `DeprecationWarning` naming the replacement; removed in sendmux-mailbox 3.0). The wire format is unchanged, and no operation was added, removed or renamed.

### Bug Fixes

* **python-mailbox:** regenerate mailbox models from the deployed v1.8.250 schema ([88c40fa](https://github.com/Sendmux/sendmux-sdk/commit/88c40fa582602016f6e585d9102da26b29048ae0))

## [2.0.1](https://github.com/Sendmux/sendmux-sdk/compare/python-mailbox-v2.0.0...python-mailbox-v2.0.1) (2026-09-20)


### Deprecated

* `sendmux_mailbox.MailboxRealtimeMessageAllOfBody` and `sendmux_mailbox.models.MailboxRealtimeMessageAllOfBody` are now aliases of `MailboxRealtimeMessageBody`, the type of `MailboxRealtimeMessage.body`. Reading the old name still works and emits a `DeprecationWarning` naming the replacement; the alias is removed in the next major, 3.0 ([e0b3456](https://github.com/Sendmux/sendmux-sdk/commit/e0b3456a0a5a1e09d7a5bc98142605177e3c819b)).

### Changed

* Models are regenerated from the deployed flattened response schemas (docs 86b0f45): `MailboxMe`, `MailboxMessage`, `MailboxRealtimeMessage` and `MailboxThread` are flat objects instead of `allOf` compositions and carry the same fields, so the wire format is unchanged and `MailboxRealtimeMessageBody` is the generated name of the realtime message body. The `sendmux_mailbox.Mailbox` model (`sendmux_mailbox.models.mailbox`), which no operation, README, guide or test referenced, is removed without a deprecation period; `mailbox_get_me` keeps returning `MailboxMe`, which carries the same fields plus `quota_used_bytes` ([1a57997](https://github.com/Sendmux/sendmux-sdk/commit/1a57997bef97d065f24aa0b6cfec2acceb191744)).

### Bug Fixes

* **python-mailbox:** regenerate flattened mailbox response models ([1a57997](https://github.com/Sendmux/sendmux-sdk/commit/1a57997bef97d065f24aa0b6cfec2acceb191744))
* regenerate SDKs from the deployed flattened response schemas (docs 86b0f45) ([628b161](https://github.com/Sendmux/sendmux-sdk/commit/628b161d2692775ac1f4830c1d64c024ba04ed83))


### Documentation

* **python-mailbox:** replace the pre-release migration note with the 1.x to 2.0 guide ([1ed2c23](https://github.com/Sendmux/sendmux-sdk/commit/1ed2c23aff0c79d7810f7230decf73e79c71e0df))

## [2.0.0](https://github.com/Sendmux/sendmux-sdk/compare/python-mailbox-v1.5.1...python-mailbox-v2.0.0) (2026-09-15)


### ⚠ BREAKING CHANGES

* Thread-message lists now return `MailboxThreadMessageSummaryCursorListResponse` instead of the ordinary message-list response type, with required `meta.thread_id` and typed optional `meta.sync_state`; ordinary message lists remain thread-independent.
* Identity, submission, quota, and thread list responses expose typed state metadata where applicable.
* Upgrade the distribution, lockfile, and affected annotations or fixtures together; restore all three together to roll back.


### Bug Fixes

* prepare mailbox SDK major releases ([dc01472](https://github.com/Sendmux/sendmux-sdk/commit/dc014724f7f6eb6b93293e6acbcc1a36c5060ebb))
* **mailbox:** preserve core error propagation with a `sendmux-core` minimum of `1.3.1`

## [1.5.1](https://github.com/Sendmux/sendmux-sdk/compare/python-mailbox-v1.5.0...python-mailbox-v1.5.1) (2026-09-11)


### Bug Fixes

* **sdk:** preserve streaming arguments and prepare PHP OAuth release ([#207](https://github.com/Sendmux/sendmux-sdk/issues/207)) ([c534588](https://github.com/Sendmux/sendmux-sdk/commit/c53458875cef0bbd601c982308d84bc4e87c961c))

## [1.5.0](https://github.com/Sendmux/sendmux-sdk/compare/python-mailbox-v1.4.0...python-mailbox-v1.5.0) (2026-09-10)


### Features

* add REST OAuth clients and CLI token lifecycle ([cc4a3aa](https://github.com/Sendmux/sendmux-sdk/commit/cc4a3aa6110378641418a94455ed5b9a986e65ff))

## [1.4.0](https://github.com/Sendmux/sendmux-sdk/compare/python-mailbox-v1.3.0...python-mailbox-v1.4.0) (2026-09-08)


### Features

* add connection checks across SDKs, CLI and MCP ([77f449e](https://github.com/Sendmux/sendmux-sdk/commit/77f449e2c8cba49bc8bc84c49c35baa61120866a))
* **sdk:** add connection checks across clients, CLI and MCP ([3e02c67](https://github.com/Sendmux/sendmux-sdk/commit/3e02c67dcab45e37dad7abbdd4c4e1bd0b1fbbe6))

### Bug Fixes

* Require `sendmux-core>=1.2.0` so installed clients configure Bearer authentication and accept scoped agent tokens.

## [1.3.0](https://github.com/Sendmux/sendmux-sdk/compare/python-mailbox-v1.2.0...python-mailbox-v1.3.0) (2026-07-22)


### Features

* add @sendmux/ai-sdk and langchain-sendmux framework wrapper packages ([1884e8d](https://github.com/Sendmux/sendmux-sdk/commit/1884e8dba80778fe71b90a49d4e4e4b9a77f5da1))

## [1.2.0](https://github.com/Sendmux/sendmux-sdk/compare/python-mailbox-v1.1.0...python-mailbox-v1.2.0) (2026-07-08)


### Features

* **sdk:** add sending attachment upload surfaces ([#96](https://github.com/Sendmux/sendmux-sdk/issues/96)) ([b8f9d5f](https://github.com/Sendmux/sendmux-sdk/commit/b8f9d5fe3c1ae510db82ce05c55cbcad92b43b44))

## [1.1.0](https://github.com/Sendmux/sendmux-sdk/compare/python-mailbox-v1.0.4...python-mailbox-v1.1.0) (2026-07-03)


### Features

* **sdk:** add zero-context attachment uploads ([a4352ec](https://github.com/Sendmux/sendmux-sdk/commit/a4352ecfd6f2da37c908387450fea141363d0b81))
* **sdk:** make mailbox attachments agent-ready ([6a145ab](https://github.com/Sendmux/sendmux-sdk/commit/6a145ab1f2735d77783fb36e84aeeeb9bc747827))
* **sdk:** make mailbox attachments agent-ready ([457ed62](https://github.com/Sendmux/sendmux-sdk/commit/457ed62cf32c91aeac1cfe230d50f4f0b922e7cb))


### Bug Fixes

* **sdk:** harden attachment helper streaming ([f848991](https://github.com/Sendmux/sendmux-sdk/commit/f8489914c035b2ef032a0dead4b4bedcc30172ba))
* **sdk:** preserve attachment compatibility checks ([e92a1c2](https://github.com/Sendmux/sendmux-sdk/commit/e92a1c250a062f2f39a4f78c166c9e3a743e97ee))
* **sdk:** regenerate attachment download auth models ([6803890](https://github.com/Sendmux/sendmux-sdk/commit/6803890bad5aba610d5c6ad16ca98d7186ef9347))
* **sdk:** tolerate realtime events without attachments ([2d2b117](https://github.com/Sendmux/sendmux-sdk/commit/2d2b117945445b0478cf3f1d4f07b1038097f05f))

## [1.0.4](https://github.com/Sendmux/sendmux-sdk/compare/python-mailbox-v1.0.3...python-mailbox-v1.0.4) (2026-06-19)


### Bug Fixes

* **python:** add package metadata classifiers ([9a79f5d](https://github.com/Sendmux/sendmux-sdk/commit/9a79f5d118766c5a59fdc9e568f4cf08874f1486))

## [1.0.3](https://github.com/Sendmux/sendmux-sdk/compare/python-mailbox-v1.0.2...python-mailbox-v1.0.3) (2026-06-18)


### Documentation

* update Sendmux docs links ([24b89cb](https://github.com/Sendmux/sendmux-sdk/commit/24b89cb851dd8f37dd1304eb292681892bad077d))

## [1.0.2](https://github.com/Sendmux/sendmux-sdk/compare/python-mailbox-v1.0.1...python-mailbox-v1.0.2) (2026-06-17)


### Bug Fixes

* keep generated python package versions current ([#26](https://github.com/Sendmux/sendmux-sdk/issues/26)) ([3405116](https://github.com/Sendmux/sendmux-sdk/commit/3405116d0ee8ec538de2b09897ebae101a714b28))
* **python:** derive generated runtime version dynamically ([#30](https://github.com/Sendmux/sendmux-sdk/issues/30)) ([2c2100b](https://github.com/Sendmux/sendmux-sdk/commit/2c2100ba5e069229dc5bf4ea62056c3c479a5152))

## [1.0.1](https://github.com/Sendmux/sendmux-sdk/compare/python-mailbox-v1.0.0...python-mailbox-v1.0.1) (2026-06-17)


### Bug Fixes

* **python:** publish dists with supported metadata ([e5506e7](https://github.com/Sendmux/sendmux-sdk/commit/e5506e71410a61a7ddcf547f67f863ff2cfc60d6))

## 1.0.0 (2026-06-01)


### Features

* **python-sdk:** add generated Python packages ([82c4a84](https://github.com/Sendmux/sendmux-sdk/commit/82c4a84976b4d9802f993b07302430546a323543))
