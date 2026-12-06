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
