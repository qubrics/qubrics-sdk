# Changelog

## [4.2.0](https://github.com/qubrics/qubrics-sdk/compare/ruby-management/v4.1.0...ruby-management/v4.2.0) (2026-12-22)


### Features

* default the Sending SDKs and CLI to api.qubrics.com/v1 (qubrics/qubrics[#2399](https://github.com/qubrics/qubrics-sdk/issues/2399)) ([#585](https://github.com/qubrics/qubrics-sdk/issues/585)) ([a391c04](https://github.com/qubrics/qubrics-sdk/commit/a391c047885982a83b544d570e4636bd62b7ea14))

## [4.1.0](https://github.com/qubrics/qubrics-sdk/compare/ruby-management/v4.0.0...ruby-management/v4.1.0) (2026-12-21)


### Features

* default the Management and Mailbox SDKs and CLI to api.qubrics.com/v1 ([#1392](https://github.com/qubrics/qubrics-sdk/issues/1392)) ([#475](https://github.com/qubrics/qubrics-sdk/issues/475)) ([39550c4](https://github.com/qubrics/qubrics-sdk/commit/39550c45338bbc1d150af1e67f56e2a7bc8bc69b))
* **mailbox:** socket helpers carry the full event catalogue (qubrics[#2416](https://github.com/qubrics/qubrics-sdk/issues/2416)) ([#570](https://github.com/qubrics/qubrics-sdk/issues/570)) ([50487d8](https://github.com/qubrics/qubrics-sdk/commit/50487d8be82d3bd29f3ec9a88d06c14b9aa0a839))
* **management:** sync the live OpenAPI and add typed mailbox.changed and message.sent webhook payload models (qubrics/qubrics[#1302](https://github.com/qubrics/qubrics-sdk/issues/1302)) ([#574](https://github.com/qubrics/qubrics-sdk/issues/574)) ([9ffc8d5](https://github.com/qubrics/qubrics-sdk/commit/9ffc8d5c4e209de40a45b1667b3c733c8545e139))


### Bug Fixes

* **docs:** name smx_int_ keys on the SDK package pages (qubrics/qubrics[#2429](https://github.com/qubrics/qubrics-sdk/issues/2429)) ([#573](https://github.com/qubrics/qubrics-sdk/issues/573)) ([49c8772](https://github.com/qubrics/qubrics-sdk/commit/49c8772f1fa54ce0a4db82e54b8b943223c0ae13))
* **management:** sync the webhook mailbox_id description from live OpenAPI (qubrics[#2359](https://github.com/qubrics/qubrics-sdk/issues/2359)) ([#558](https://github.com/qubrics/qubrics-sdk/issues/558)) ([fc17941](https://github.com/qubrics/qubrics-sdk/commit/fc17941aa4c7980f5093289af46b81d65ed99e2a))

## [4.0.0](https://github.com/qubrics/qubrics-sdk/compare/ruby-management-v3.0.0...ruby-management/v4.0.0) (2026-12-11)


### ⚠ BREAKING CHANGES

* **ruby:** rename SDK gems and modules to Qubrics

### Features

* add compatible Qubrics integration aliases ([dff5cb8](https://github.com/qubrics/qubrics-sdk/commit/dff5cb89bccb5840d55071d23f79ff88c7e58040))
* generate API key management SDK and CLI operations ([a4dff19](https://github.com/qubrics/qubrics-sdk/commit/a4dff19ac8381b9f489e26e44de3768c554821a5))
* **mailbox:** expose durable drafts and agent-email workflows ([bb2f462](https://github.com/qubrics/qubrics-sdk/commit/bb2f462447affd43b3b175b9625068f1a02e3172))
* **mailbox:** expose durable drafts and agent-email workflows ([7e867c5](https://github.com/qubrics/qubrics-sdk/commit/7e867c5bd7b7c85add27c7c04e036997ae57dbc4))
* **management:** request a resource limit increase ([#1364](https://github.com/qubrics/qubrics-sdk/issues/1364)) ([035ac35](https://github.com/qubrics/qubrics-sdk/commit/035ac35bbec8275cee4552e77d5f1a05b117d08f))
* preserve integration contracts with Qubrics aliases ([722fbab](https://github.com/qubrics/qubrics-sdk/commit/722fbab2f98248d17b4878dd5149a35a711d5a18))
* **ruby:** rename SDK gems and modules to Qubrics ([c6a27a6](https://github.com/qubrics/qubrics-sdk/commit/c6a27a61c409bcad497a68b436ffdfc38cf874b8))
* **sdk:** add per-key spend limits and drop retired Free/Pro wording ([5cc7682](https://github.com/qubrics/qubrics-sdk/commit/5cc7682af3cd03fa18db01726084ea1a7123a90c))
* **sdk:** add per-key spend limits and drop retired Free/Pro wording ([8a42086](https://github.com/qubrics/qubrics-sdk/commit/8a4208667d3aa62f0fd1dcd62566f08a4b8f8fe8))


### Bug Fixes

* **management:** prepare calendar-free Python and Ruby 3.0.0 ([1449b51](https://github.com/qubrics/qubrics-sdk/commit/1449b51e1decd1fe6ebb17d203e726363002f0f8))
* **management:** prepare calendar-free Python and Ruby 3.0.0 ([6b282b0](https://github.com/qubrics/qubrics-sdk/commit/6b282b0049f5fc4c7bdb8dd201e0aabbd34929c0))
* **management:** retain existing webhook response labels ([f74112c](https://github.com/qubrics/qubrics-sdk/commit/f74112c2a00d73b8c2fe9707bcfbb2ca53896fba))
* **management:** retain mail webhook roots with opaque deliveries ([62aeddd](https://github.com/qubrics/qubrics-sdk/commit/62aeddd06b2b7349d429ff66dcf606a9d04afb64))
* preserve calendar safety across current contracts ([b53f946](https://github.com/qubrics/qubrics-sdk/commit/b53f9466159caa89892d47641e243442ef993f77))
* preserve legacy SDK compatibility with dual aliases ([4910037](https://github.com/qubrics/qubrics-sdk/commit/491003792dd742cb2c83e4a09501abdf4f4458c9))
* regenerate SDKs from current calendar and webhook contracts ([276082c](https://github.com/qubrics/qubrics-sdk/commit/276082cb5e525c0a6fb1e521858846cbd21c8714))
* regenerate SDKs from current calendar and webhook contracts ([d728ea8](https://github.com/qubrics/qubrics-sdk/commit/d728ea87ac3f0aeebdb6380ad3bd515bac63d413))
* regenerate SDKs from the deployed flattened response schemas (docs 86b0f45) ([628b161](https://github.com/qubrics/qubrics-sdk/commit/628b161d2692775ac1f4830c1d64c024ba04ed83))
* **ruby-management:** regenerate management models from the deployed v1.8.250 schema ([ab2af52](https://github.com/qubrics/qubrics-sdk/commit/ab2af52629e73b42862aae2f40c6b60248dccf95))
* **ruby-management:** regenerate the flattened webhook secret response model ([b002849](https://github.com/qubrics/qubrics-sdk/commit/b00284908ee07980f25badafaba90f4bd4eb6b25))
* **ruby:** accept Core 3 in dependent gems ([#1364](https://github.com/qubrics/qubrics-sdk/issues/1364)) ([#462](https://github.com/qubrics/qubrics-sdk/issues/462)) ([211c3fe](https://github.com/qubrics/qubrics-sdk/commit/211c3fec5e80d77da4b01ba8a189ef660a5f83b2))
* **sdk:** finish Qubrics-first SDK source rebrand ([496b6a7](https://github.com/qubrics/qubrics-sdk/commit/496b6a7763e4320da049d4ec4fe185dbe41c93b1))
* **sdk:** preserve timestamps and fixture prerequisites ([894ee58](https://github.com/qubrics/qubrics-sdk/commit/894ee580c8331ac19f80a3778300f265a1a39300))
* sync generated Qubrics API defaults ([#351](https://github.com/qubrics/qubrics-sdk/issues/351)) ([388a410](https://github.com/qubrics/qubrics-sdk/commit/388a4107d25e6cf94a7c7704b094f8765f851be3))

## 3.0.0

### Changed

* Load the client with `require 'qubrics/management'`.
* Calendar webhook models and the `calendar.changed` event are excluded. Mail webhook models and events remain available.
* The Core dependency accepts `qubrics-core 2.0.0` and excludes 3.0.0.

## [2.0.1](https://github.com/Sendmux/sendmux-sdk/compare/ruby-management/v2.0.0...ruby-management/v2.0.1) (2026-09-21)


### Fixed

* **Regenerated models:** `management_create_mailbox_key` results (`MailboxAppPasswordResultResponse#data`, a `Sendmux::Management::Generated::MailboxAppPasswordResult`) type `credential` as the canonical `MailboxCredential` — the class `management_create_mailbox` already returns in `MailboxCreateResult#credential`, with the same eight attributes (`imap_port`, `key_prefix`, `key_suffix`, `public_id`, `secret`, `server`, `smtp_port`, `username`) — instead of the generator's `MailboxAppPasswordResultCredential` copy. The per-period quotas on `management_create_provider` and `management_update_provider` bodies (`ProviderCreateBodyQuotas#per_second`, `#per_minute`, `#per_hour`, `#per_day`) accept an `Integer` or a `ProviderQuotaRange` (`min`/`max`) instead of the `ProviderCreateBodyQuotasPerDayAnyOf` copy. `WebhookSubscriptionWithSecret` (`management_create_webhook`, `management_rotate_webhook_secret`) is generated from the flat deployed schema: `secret` now sits in alphabetical attribute order (between `name` and `updated_at`, which only changes `to_hash` key order) and the class no longer defines the generator's `openapi_all_of` introspection method; no public class or accessor is added or removed. The wire format is unchanged, and `pending_request`, `MailboxCreateResult#credential` and `ProviderQuotas#per_*` are unchanged ([ab2af52](https://github.com/Sendmux/sendmux-sdk/commit/ab2af52629e73b42862aae2f40c6b60248dccf95), [b002849](https://github.com/Sendmux/sendmux-sdk/commit/b00284908ee07980f25badafaba90f4bd4eb6b25)).

### Deprecated

* `Sendmux::Management::Generated::MailboxAppPasswordResultCredential` is now a deprecated constant aliasing `MailboxCredential`, and `ProviderCreateBodyQuotasPerDayAnyOf` aliases `ProviderQuotaRange`. Referencing an old constant still works and, with `Warning[:deprecated]` enabled (`ruby -W:deprecated`), warns that it is deprecated; the aliases are removed in the next major, 3.0 ([ab2af52](https://github.com/Sendmux/sendmux-sdk/commit/ab2af52629e73b42862aae2f40c6b60248dccf95)).

## Verification behind each claim

- Operation → model mapping from `packages/ruby/management/lib/sendmux_management_generated/api/*.rb` at 67ea1c15: `management_create_mailbox_key` → `MailboxAppPasswordResultResponse` (`data: MailboxAppPasswordResult`, `models/mailbox_app_password_result_response.rb:48`); `management_create_mailbox` → `MailboxCreateResultResponse`; `management_create_provider` body `provider_create_body`, `management_update_provider` body `provider_update_body`, both with `quotas: ProviderCreateBodyQuotas` whose four periods are `ProviderCreateBodyQuotasPerDay` (`models/provider_create_body_quotas.rb:49-52`); `management_create_webhook`/`management_rotate_webhook_secret` → `WebhookSubscriptionWithSecretResponse`.
- ab2af52 diff: `mailbox_app_password_result.rb` `:'MailboxAppPasswordResultCredential'` → `:'MailboxCredential'`; `provider_create_body_quotas_per_day.rb` any-of `ProviderCreateBodyQuotasPerDayAnyOf` → `ProviderQuotaRange`; two copies deleted (574 lines); `sendmux_management_generated.rb` adds the two `deprecate_constant` aliases; a doc comment moves from `mailbox_credential.rb` to `mailbox_create_result.rb`. The 2.0.0 `MailboxAppPasswordResultCredential` had the same eight `attr_accessor`s as `MailboxCredential` (checked at tag ruby-management/v2.0.0).
- b002849 (the management part of merge 628b161): `webhook_subscription_with_secret.rb` only reorders `secret` and removes `openapi_all_of` (+31/−38).
- Isolated install of the built gem (`.claude/artifacts/l22/ruby-management/smoke.log`): `credential => MailboxCredential`, `openapi_any_of => [:Integer, :ProviderQuotaRange]`, `build(250) => 250`, `secret` at index 7 of 10 attributes, `openapi_all_of` absent, 2/2 aliases resolve with 2 deprecation warnings.
- Published `sendmux-management-2.0.0.gem` (sha256 fddae3c5…, the L5 receipt) vs the candidate: 10 member differences, exactly `CHANGELOG.md`, `version.rb`, the five regenerated models, the loader and the two removed copies (`diff-published-2.0.0-vs-candidate-2.0.1.txt`).

### Bug Fixes

* regenerate SDKs from the deployed flattened response schemas (docs 86b0f45) ([628b161](https://github.com/Sendmux/sendmux-sdk/commit/628b161d2692775ac1f4830c1d64c024ba04ed83))
* **ruby-management:** regenerate management models from the deployed v1.8.250 schema ([ab2af52](https://github.com/Sendmux/sendmux-sdk/commit/ab2af52629e73b42862aae2f40c6b60248dccf95))
* **ruby-management:** regenerate the flattened webhook secret response model ([b002849](https://github.com/Sendmux/sendmux-sdk/commit/b00284908ee07980f25badafaba90f4bd4eb6b25))

## [2.0.0](https://github.com/Sendmux/sendmux-sdk/compare/ruby-management/v1.3.0...ruby-management/v2.0.0) (2026-09-18)

### Changed

* **Breaking:** `management_list_providers` returns `ProviderListItem` instead of `ProviderItem`; list entries don't expose `variables`, while detail `ProviderItem` requires a variables hash. Update list-specific class checks and fetch detail when you need variables. See [Migrate from 1.x to 2.0](README.md#migrate-from-1x-to-20).

### Features

* integrate combined provider variables and delivery routing ([81bbf22](https://github.com/Sendmux/sendmux-sdk/commit/81bbf221a357bf5d588eba654184ff34491473df))
* **sdk:** add provider variables and delivery group routing ([94f52d4](https://github.com/Sendmux/sendmux-sdk/commit/94f52d4e9f6157e197308541cc5987517bac7a4a))


### Bug Fixes

* correct generated client contracts ([dd31abe](https://github.com/Sendmux/sendmux-sdk/commit/dd31abed8e264e05f4717388a0d4ada83e47d7e3))
* **sdk:** adopt final provider contract description and provenance ([a9bdaf5](https://github.com/Sendmux/sendmux-sdk/commit/a9bdaf58f0db684328458e269ba8aff515334d0b))
* **sdk:** adopt final provider contract description and provenance ([815278e](https://github.com/Sendmux/sendmux-sdk/commit/815278e76587dcba314c51202b8e764250e51ef3))

## [1.3.0](https://github.com/Sendmux/sendmux-sdk/compare/ruby-management/v1.2.0...ruby-management/v1.3.0) (2026-09-10)


### Features

* add REST OAuth clients and CLI token lifecycle ([cc4a3aa](https://github.com/Sendmux/sendmux-sdk/commit/cc4a3aa6110378641418a94455ed5b9a986e65ff))

## [1.2.0](https://github.com/Sendmux/sendmux-sdk/compare/ruby-management/v1.1.1...ruby-management/v1.2.0) (2026-09-08)


### Features

* add connection checks across SDKs, CLI and MCP ([77f449e](https://github.com/Sendmux/sendmux-sdk/commit/77f449e2c8cba49bc8bc84c49c35baa61120866a))
* **sdk:** add connection checks across clients, CLI and MCP ([3e02c67](https://github.com/Sendmux/sendmux-sdk/commit/3e02c67dcab45e37dad7abbdd4c4e1bd0b1fbbe6))


### Bug Fixes

* anchor generated Ruby email validation ([a87933b](https://github.com/Sendmux/sendmux-sdk/commit/a87933b507c572104b1832818e7db0587ad0352b))
* reject mailbox email line breaks in generated clients ([7934cbe](https://github.com/Sendmux/sendmux-sdk/commit/7934cbe13f1d966878239e7c1d9e75ba44927937))
* sync mailbox reliability clients ([fad78fa](https://github.com/Sendmux/sendmux-sdk/commit/fad78faf1d495c31bc0e0c40ef7d605f72727431))
* sync mailbox reliability clients ([e8e7148](https://github.com/Sendmux/sendmux-sdk/commit/e8e7148e21f8fdba790c89331e8a2e144f86be4b))

## [1.1.1](https://github.com/Sendmux/sendmux-sdk/compare/ruby-management/v1.1.0...ruby-management/v1.1.1) (2026-08-07)


### Bug Fixes

* **sdk:** regenerate management clients for the Amazon SES identity fields ([#137](https://github.com/Sendmux/sendmux-sdk/issues/137)) ([b0a3d63](https://github.com/Sendmux/sendmux-sdk/commit/b0a3d63f7d836d3d0e290a5b8c4e315a1a017e43))

## [1.1.0](https://github.com/Sendmux/sendmux-sdk/compare/ruby-management/v1.0.0...ruby-management/v1.1.0) (2026-07-08)


### Features

* **sdk:** add sending attachment upload surfaces ([#96](https://github.com/Sendmux/sendmux-sdk/issues/96)) ([b8f9d5f](https://github.com/Sendmux/sendmux-sdk/commit/b8f9d5fe3c1ae510db82ce05c55cbcad92b43b44))

## 1.0.0 (2026-06-02)


### Features

* **ruby:** add generated SDK packages ([f097fdf](https://github.com/Sendmux/sendmux-sdk/commit/f097fdf6afcbc2a048d9fdb1c9a669fff2a7ca4f))

## 1.0.0

- Initial generated Ruby Management API package.
