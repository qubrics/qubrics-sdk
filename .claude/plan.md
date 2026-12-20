Goal:      Issue qubrics/qubrics#1392 (Row G 51): TS, Python, Go, Ruby, PHP and Rust SDKs and the `qubrics` CLI default to `https://api.qubrics.com/v1` for the management and mailbox APIs (Sending stays `https://smtp.qubrics.com/api/v1` per operator decision), old hosts still honoured as explicit base URLs; ready-for-review PR against `main` with CI green. No merge, tag, release or publish.
In scope:  SDK generators and the codegen normalisation step, regenerated default-URL files, hand-written TS/Rust defaults, CLI agent API base URL, default-URL tests per language, README default-host mentions, PR and CI.
OUT:       OAuth resource identifiers and the sign-in/issuer origin (`https://app.qubrics.com`); live E2E harness defaults; OpenAPI canary live spec URLs; `packages/python/mcp/` (#1391); gateway client (already on `https://api.qubrics.com`); CHANGELOGs, evidence/, release-pointers/; dependencies and lockfiles.
Success:   Per language a default-URL test seen RED then GREEN; `pnpm drift:check` consistent; local gates green; CI green on the PR.
Spec:      qubrics `specs/infra-migration-g/spec.md` D28:154 (one API home) and D4:130 (old hosts stay aliases); gateway `/v1/<path>` forwards to app `/api/v1/<path>`.
Slices:    1: single slice, default base URL across every SDK and the CLI.
Budget:    none: no repeated path; client default constants only.
Stack:     none, no workload row applies to published client packages.
Precedent: none: no new structure.
Tier:      reversible.
Skills:    rust-guardrails (before `.rs` edits); tdd method applied inline; no other routing row matches.
Approvals: none on the path to the PR; merge and release are the operator's.
Parked:    live E2E harness defaults still target the old hosts; OpenAPI canary still fetches live specs from the old hosts; root `Gemfile.lock` is stale against the path gems (`bundle install` rewrites it); rust crate lacks the rust-guardrails workspace lints; sending `GET /me` collides with the app's `GET /me` at `api.qubrics.com/v1/me` until #1388.
