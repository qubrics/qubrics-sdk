# Issue #1372 SDK gateway candidate

Base WIP: `37333e5a` on `agent/infra-migration-g-1372`.

The candidate adds the gateway OpenAPI surface to the TypeScript, Python, Go, PHP, Ruby and Rust SDKs, exports it through each umbrella SDK, and adds the six gateway CLI commands. The typed 402 models retain balance, amount-needed, top-up and owner-invite fields. `packages/php/gateway/tests/public-contract.php` proves the Gateway host, root-key authentication and idempotency header at the public package seam.

## Local verification

- `node --test scripts/gateway-surface.test.mjs scripts/normalize-openapi-for-codegen.test.mjs` passed, 7 tests.
- `pnpm check:cli` passed, including CLI build and runtime contract checks.
- `pnpm verify:ts-public-api` and `pnpm verify:layout` passed.
- `pnpm check:python` passed, including mypy and 212 Python tests.
- `pnpm check:php` passed, including PHPCS, PHPStan, PHPUnit with 146 tests and 1,097 assertions, package contracts and split-package checks.
- `cargo test --manifest-path rust/Cargo.toml` passed, 41 tests including doc tests.
- `node scripts/check-go.mjs` and Go tests passed.
- `OPENAPI_INPUT_DIR=/Users/rj/Desktop/GIT-REPOS/sendmux-docs pnpm normalize:check` passed with the current docs snapshot.

## Local tool limits

- `pnpm check:ruby` stops before dependency installation because `.ruby-version` pins Ruby `3.4.12`, which is not installed on this host. CI provisions that version.
- `pnpm check:go` reaches generated checks and Go tests, then its pinned `golangci-lint` requires Go `>=1.26.0`; this host has Go `1.23.4` with `GOTOOLCHAIN=local`.

No package was published, no release tag was created, and no production call was made. Production smoke and publication remain operator-gated.

## Recheck root cause

The missing gateway manifest version came from the SDK guardrail test fixture, not the package. The fixture had a hard-coded gateway-core fallback at `scripts/test-python-release-guardrails.mjs:332-338`, while the real gateway package declares `qubrics-core>=2.0.0,<3.0.0` at `packages/python/gateway/pyproject.toml:24`, matching `.release-please-manifest.json:1`. The fixture now requires and derives its gateway floor from the manifest core version. The assertion at `scripts/test-python-release-guardrails.mjs:241` is unchanged. `pnpm exec node --test scripts/test-python-release-guardrails.mjs` passed, and `OPENAPI_INPUT_DIR=/Users/rj/Desktop/GIT-REPOS/sendmux-docs pnpm verify:core` passed with exit 0.

The live E2E contract then exposed the six generated gateway operations missing from the pre-gateway scenario source. `scripts/check-live-e2e-coverage.mjs` now reads the committed `openapi-gateway.json`, generates those six mutation scenarios, and records the gateway surface in `docs/live-e2e-matrix.md`. The runner plan now proves 132 total operations, 63 executable, 60 gated, and nine blocked for missing owned fixtures. `node scripts/test-python-release-guardrails.mjs`, the gateway all-gates safety test, and the coverage check pass with `OPENAPI_INPUT_DIR=/Users/rj/Desktop/GIT-REPOS/sendmux-docs`. The full runner-environment safety subprocess still has the pre-existing four local adapter failures recorded in the log because the checked-in harness fixtures expect behaviour absent from the current local adapters.

## Change-set retro

- `pnpm verify:core` first stopped because `OPENAPI_INPUT_DIR` was unset. Retried with the checked docs snapshot path and passed.
- The release-guardrail fixture failed twice while adding the gateway surface. Root cause was the fixture's hard-coded core floor. The fixture now derives that floor from its manifest.
- `pnpm check:fast` is absent from package scripts. The plan records `verify:core` as this session's composed gate.
- Ruby and Go local tool limits remain documented above. No new repo rule was warranted.

## CI root cause and recheck

PR run `47671612918` initially passed 29 checks and failed 14. The failures shared three causes. The Chocolatey filtered TypeScript build omitted `@qubrics/gateway` at `.github/workflows/chocolatey.yml:159`, Python and Ruby artifact builders omitted gateway while consumer cohorts required it at `scripts/build-python-dists.mjs:8` and `scripts/build-ruby-gems.mjs:7`, and Rust formatting was stale in `rust/src/gateway.rs`. The package metadata gate also exposed missing gateway Python classifiers at `packages/python/gateway/pyproject.toml:12`.

The fixes add gateway to build, consumer, CLI tarball, publication and release workflow paths, add Ruby dependency-floor coverage, add the Python classifiers, and apply `cargo fmt`. The Ruby consumer failure then exposed the missing public loader `packages/ruby/gateway/lib/qubrics/gateway.rb`, which is now added beside the existing surface loaders. The next Ruby gate exposed the gateway gemspec's abbreviated `>= 2.0` core floor at `packages/ruby/gateway/qubrics-gateway.gemspec:19`; it now matches manifest `2.0.0`. Focused consumer, Python and Ruby guardrail tests pass. `pnpm check:python` passes with 202 native tests, 10 LangChain tests and 69 mypy files. `cargo test --manifest-path rust/Cargo.toml` passes 41 tests. Ruby artifact building remains host-blocked by missing pinned Ruby `3.4.12`. `ruby -c packages/ruby/gateway/lib/qubrics/gateway.rb` passes.

PR #435's `verify` job then failed in the existing live-E2E safety subprocess. All four failures shared the Ruby child startup error `cannot load such file -- qubrics/gateway`, because `scripts/live-e2e-ruby.rb` did not include `packages/ruby/gateway/lib` in its load path after the SDK umbrella began requiring the gateway loader. Adding that path fixes the origin. The focused safety cases for created-ID recovery, substantive adapter assertions, expected negatives, and child classification pass under Ruby 3.4.1. CI's next PR run must recheck the full gate.

The next `verify` run cleared the safety subprocess and exposed two stale PyPI publication fixtures. `scripts/prepare-pypi-publish.test.mjs:89-93` still listed only the pre-gateway released surfaces and SDK dependencies, so the guardrail correctly failed on missing `packages/python/gateway/pyproject.toml` and an absent `qubrics-gateway` SDK floor. The fixture now includes gateway in both matrices. Focused publication tests must pass before the next push.

Code review also identified independent package and source-selection defects. Gateway normalization now reads the repository's generated `openapi-gateway.json` directly, npm publication selects `packages/ts/gateway`, PHP Gateway declares `ext-mbstring`, and Ruby Gateway declares `faraday-multipart` and `marcel`. Focused syntax, Composer, and normalization checks pass. The CodeRabbit mailbox response-shape finding is rejected because the generated contract exposes the `mailbox` category enum but no mailbox response types, while Row G A56 at `specs/infra-migration-g/spec.md:88` and D16 at `specs/infra-migration-g/spec.md:142` defer the mailbox move until row 1c. The generated gateway spec therefore remains authoritative, with no hand-added mailbox response types.

## CodeRabbit round on PR #435 (Opus fallback, 2026-12-09)

Sol stalled on capacity. Its uncommitted work (108 paths) moved to the Opus worktree before any edit. The porcelain count, the `git diff --binary HEAD` SHA and the untracked-file checksums all matched.

The retry finding has one root cause. `openapi-gateway.json:1736` says a `supplier_rate_limited` 429 must be retried with a new `Idempotency-Key`, because the old key replays the same 429. Every SDK core with automatic retries replayed the same key. Python `retry.py`, PHP `RetryMiddleware.php`, TypeScript `packages/ts/core/src/retry.ts`, Go `go/core/retry.go` and Ruby `packages/ruby/core/lib/qubrics/core/retry.rb` now return that response to the caller. Rust has no automatic retry loop, so it had no instance. The TS and Go tests failed before the fix. The Ruby case runs in CI because the host lacks Ruby 3.4.12.

Finding dispositions:

- Fixed in generators or templates, with regenerated output: single gateway spec source (`--input-dir` stays fixture-only in `generate-cli.mjs`), npm gateway selection, PHP `ext-mbstring`, Ruby gem dependencies, team versus supplier 429 decoding (the generated `ObjectSerializer` decodes declared model unions and prefers the variant whose enums match exactly), 402 code retention, execute response union, search price variants, the PCRE query pattern (`\uXXXX` becomes `\x{XXXX}` under `/u`), JSON-array encoding of filtered lists, Python idempotency-key precedence, Python price-variant matching, Python boolean constants, Ruby null array entries.
- Rejected as pre-existing in every surface: PHP async status-aware handling is the stock generator template in the sending, management and mailbox packages too. Go server-side body limits come from ogen server handlers present in every Go surface. Both are parked for a cross-surface change.
- Rejected by spec: mailbox `execute` response types stay deferred under A56:88 and D16:142.

The shared PHP template change (`array_key_exists` for explicit nulls) regenerates every PHP surface. The model churn in mailbox, management and sending is therefore generated output.

Tests added: `packages/php/gateway/tests/public-contract.php` covers team and supplier 429s, the 402 code, the execute union, the query pattern and array encoding. `packages/python/tests/test_gateway_models.py` is new. Retry cases were added to `scripts/test-ts-helpers.mjs`, `go/core/retry_test.go` and `packages/ruby/tests/test_core.rb`.

Local gates:

- `RBENV_VERSION=3.4.1 OPENAPI_INPUT_DIR=/Users/rj/Desktop/GIT-REPOS/sendmux-docs pnpm verify:core` exited 0.
- `pnpm check:php` exited 0.
- `pnpm check:python` exited 0, with 205 native and 10 LangChain tests.
- `pnpm check:cli` exited 0.
- `cargo test --manifest-path rust/Cargo.toml` exited 0.
- `go test ./...` exited 0.

Host limits: Ruby 3.4.12 and golangci-lint on Go 1.26 run in CI only.

The local `/code-review high` pass found two important defects, both now fixed and covered by the PHP contract:

- A zero fixed price failed `valid()`, because `listInvalidProperties` still compared strictly.
- A 429 body matching neither declared model threw `UnexpectedValueException`, which lost the status and headers. It now falls back to the first decodable variant.

The pass also found three nits, now fixed:

- An explicit `null` replaced a non-nullable default.
- The PHP flattened enums were hard-coded; they now come from each variant's constant.
- The PHP `supplier_rate_limited` check ignored `ok === false`.

Parked: PCRE `$` accepting a trailing newline in every PHP pattern check, and the flattened price model serialising the absent variant key as `null`. The `--input-dir` fixture rule in `generate-cli.mjs` stays deliberate: production generation never passes that flag.

No package was published, no tag or release was created, and no production call was made.

## CI and main merges after the review round

PR head `8dc10306` failed `verify` and `verify-languages (ruby)` on `bundle exec rubocop packages/ruby`. There were two causes:

- The new supplier-retry case pushed `QubricsRubyCoreTest` to 104 lines, over `Metrics/ClassLength`.
- The gateway gemspec listed its dependencies out of order, which `Gemspec/OrderedDependencies` rejects.

`fbc9b100` moves the case to `packages/ruby/tests/test_supplier_rate_limit_retry.rb`, registers it in `scripts/check-ruby.mjs` and sorts the gemspec. Local RuboCop 1.87.0 then reported no offenses in 41 files, and all 45 PR checks passed on `fbc9b100` and `50c62125`.

`main` moved four times during CI:

- `ts-core` 2.1.0 and `ts-sending` 2.0.1 conflicted only in `.release-please-manifest.json`.
- `python-core` 2.1.0 also raised the generated `qubrics-core>=2.1.0` floor in every Python surface, because the generator derives that floor from the manifest.
- `d47a8927` (npm recovery) conflicted in `packages/python/sdk/pyproject.toml` and `scripts/publication-guard.mjs`. The resolution keeps `qubrics-gateway` and `python-gateway` beside main's new TypeScript recovery producers.

Each merge was regenerated from sendmux-docs `origin/main` `a38fbdd`, exported to `.tmp/docs-main`, because the local docs checkout was three commits behind. `RBENV_VERSION=3.4.1 pnpm verify:core` exited 0 after each merge.

Local tool limits: `scripts/publication-guard.test.mjs` needs a sibling `sendmux-skills` checkout, and unbundled Ruby runs pick up a global `Rails` constant. CI covers both.

Parked:

- `ts-gateway` is absent from main's npm recovery workflow and its producer list.
- PCRE `$` accepts a trailing newline in PHP pattern checks.
- The flattened PHP price model serialises the absent variant key as `null`.
