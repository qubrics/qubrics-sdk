Goal:      Open a Qubrics SDK PR that exposes validation, search, execute, usage and supplier-order routes with typed calls and typed 402 data, plus matching CLI commands.
In scope:  openapi-gateway.json, generated gateway clients and exports for TypeScript, Python, Go, PHP, Ruby and Rust, CLI generation, release metadata, focused surface tests, and the tracked Qubrics evidence receipt.
OUT:       Gateway implementation, production rollout, package publication and docs/skills/changelog work owned by #1373.
Success:   SDK generation and focused public-surface tests pass; each supported language exposes the six gateway operations; CLI help exposes the same operations; a 402 fixture preserves balance, amount-needed and top-up fields; SDK PR and evidence PR are pushed and open.
Spec:      qubrics/qubrics#1372, `specs/infra-migration-g/spec.md` A48, D30 and D35, Evidence API surface.
Slices:    1: add gateway OpenAPI input, TypeScript gateway client and CLI tracer; 2: generate and export Python, Go, PHP, Ruby and Rust gateway clients; 3: add typed 402 regression and release/evidence receipts.
Budget:    shared generated clients and one HTTP call per SDK operation; no per-record work; request bodies stay bounded by the OpenAPI schemas; no durable residue.
Stack:     OpenAPI-generated TypeScript, Python, Go, PHP and Ruby clients plus the existing Rust SDK; npm, PyPI, Go, Packagist, RubyGems and crates release surfaces already used by qubrics-sdk.
Precedent: qubrics-sdk/scripts/generate-cli.mjs, scripts/generate-{go,python,php,ruby}.mjs, packages/ts/core/src/generated-client.ts, packages/python/core/qubrics/core/errors.py and rust/src/core.rs.
Tier:      reversible; no production or published-package mutation.
Skills:    implement, tdd, code-review, protocol-tooling, protocol-delivery, protocol-gates, protocol-ship, qubrics-api-contracts applied to the generated public contract.
Approvals: none for code and PR creation; production smoke and publication remain outside this ticket.
Parked:    docs, changelog and agent-skill updates in #1373; production smoke and release publication after the PR merges.
