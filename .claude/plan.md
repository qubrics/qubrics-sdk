Goal:      Issue #1372 complete: every published SDK and the CLI expose the gateway validation, search, execute, supplier-order and usage calls with typed 402 errors, tests pass, PR is merged and production smoke evidence is recorded.
In scope:  qubrics-sdk gateway code generation, package exports and metadata, CLI commands, generator/staleness/layout tests, release manifest review, evidence file, PR and CI.
OUT:       Publishing or release creation, production writes, unrelated SDK changes, and qubrics/qubrics application code.
Success:   All supported language package checks and repository CI pass; generated surfaces match openapi-gateway.json; PR is merged; production smoke proof and rollback note are recorded in the required evidence PR.
Spec:      qubrics/qubrics `specs/infra-migration-g/spec.md`, Accepts A48 and issue #1372.
Slices:    [1: audit and finish all language SDK and CLI gateway surfaces] [2: focused tests and repository gates] [3: review, evidence, PR and merge]
Budget:    one shared code-generation run and pooled package checks; bounded generated trees and CI artifacts; no per-language service or durable runtime state.
Stack:     none, no workload row applies to published client packages; existing TypeScript, Python, Go, PHP, Ruby and Rust package tooling stays in place.
Precedent: existing generated surfaces in `packages/ts/sending`, `packages/python/sending`, `go/sending`, `packages/php/sending`, `packages/ruby/sending` and `rust/src/generated`.
Tier:      reversible, except production smoke/publish steps which remain operator-gated and are not executed here.
Skills:    implement, protocol-session-start, protocol-tooling, protocol-delivery, protocol-gates, protocol-root-cause, protocol-tests, protocol-ship, tdd; no database, UI or infrastructure skill applies.
Approvals: operator approval required for any package publish or release; merge follows repository rules and standing Ops Watch coordination.
Parked:    production publication and any release-version bump unless the spec or release automation requires it; docs-repo evidence PR details until SDK PR exists; repository has no `check:fast` script, so `verify:core` is the composed local gate for this session.
