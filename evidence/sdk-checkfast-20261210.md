# sdk-checkfast — root `pnpm check:fast` (2026-12-10)

Goal: one local edit-loop command that runs the fast lint, typecheck and unit-test steps of every language CI's per-PR jobs check. No tag, release or publish.

## What each step mirrors

| Script | Runs | Mirrors |
| --- | --- | --- |
| `check:fast` (TS part) | `pnpm -r --if-present build` (tsc typecheck), `test:ts-helpers`, `test:connections` | `.github/workflows/ci.yml:251,254,255` (node-runtime); also inside `verify:core` (`ci.yml:107`) |
| `check:fast:go` | `go vet`, `go test`, golangci-lint v2.14.0 on the `go/go.mod` toolchain | `check:go` via `ci.yml:205-206` (verify-languages); `ci.yml:74-78` (setup-go reads the toolchain line, then `GOTOOLCHAIN=local`) |
| `check:fast:python` | mypy + pytest for the native cohort in `.tmp/python-venv` (bootstrapped by `pnpm check:python` if missing) | `scripts/check-python.mjs:52-65,141-143`, run by `ci.yml:205-206` |
| `check:fast:php` | composer install, phpcs, phpstan level max, phpunit | `scripts/check-php.mjs:13,21-23`, run by `ci.yml:205-206` |
| `check:fast:ruby` | bundle install, rubocop, every `packages/ruby/tests/test_*.rb` | `scripts/check-ruby.mjs:15,27-37`, run by `ci.yml:205-206` on Ruby 3.4.12 (`ci.yml:179-184`) |
| `check:fast:rust` | `cargo fmt --check`, `cargo test --locked --all-targets --all-features` | `ci.yml:216,229` |

Left to CI and the pre-commit hook: codegen and drift (`drift:check`, `.githooks/pre-commit`), packaging and installed-consumer jobs (`ci-consumers.mjs`), Python cohort venvs and MCP build/conformance, gem builds, PHP split packages, Rust MSRV 1.82.0, the Node/Python/Go/PHP/Ruby version matrices.

## Verification

- Ruby 3.4.12 (`.ruby-version`) installed with rbenv, the manager `scripts/check-ruby.mjs:40-45` calls: `brew upgrade ruby-build` (20250610 → 20261209), `rbenv install 3.4.12`. `ruby -v` → `ruby 3.4.12 (2026-10-23 revision 366f5fdc00) +PRISM [arm64-darwin25]`.
- `pnpm check:fast` → exit 0, 40s warm, on Node 24.22.3, Go 1.27.2 (go.mod toolchain), Python 3.12.8, PHP 8.4.10, Ruby 3.4.12, Rust 1.94.1. Python 205 passed; rubocop 41 files, no offenses; golangci-lint 0 issues.
- Red check: `RBENV_VERSION=system pnpm check:fast:ruby` → exit 1 (macOS Ruby 2.6 cannot load Bundler), so the Ruby step really runs Ruby.

## Parked

- Root `Gemfile.lock` is stale on main (`qubrics-core 2.0.0` while the gemspec is 3.0.1; no `qubrics-gateway`). Any `bundle install` or `bundle exec` rewrites it, including `check-ruby.mjs:15` and `check:fast:ruby`; restore with `git checkout -- Gemfile.lock` until it is refreshed.
- `.claude/plan.md` is tracked (added with the #1372 evidence commit `d9ccbcfe`); it is machine-local scratch.
- The repo has no `AGENTS.md` naming `pnpm check:fast` as the edit-loop command.
- `pnpm check:go` fails on a Mac whose global `GOTOOLCHAIN=local` points at an older Go: golangci-lint v2.14.0 needs Go ≥ 1.26. `check:fast:go` pins the go.mod toolchain instead.
