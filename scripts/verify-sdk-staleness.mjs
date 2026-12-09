#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import { pythonPackages } from "./python-release-guardrails.mjs";

const generatedPackageDirs = [
  ...pythonPackages.map((name) => `packages/python/${name}/pyproject.toml`),
  "go/mailbox",
  "go/management",
  "go/sending",
  "go/gateway",
  "packages/php/mailbox/src",
  "packages/php/management/src",
  "packages/php/sending/src",
  "packages/php/gateway/src",
  "packages/python/mailbox/qubrics/mailbox",
  "packages/python/management/qubrics/management",
  "packages/python/mcp/qubrics/mcp/openapi",
  "packages/python/mcp/qubrics/mcp/runtime_openapi",
  "packages/python/mcp/qubrics/mcp/mcp-contract.json",
  "packages/python/sending/qubrics/sending",
  "packages/python/gateway/qubrics/gateway",
  "packages/ruby/mailbox/lib/qubrics_mailbox_generated",
  "packages/ruby/mailbox/lib/qubrics_mailbox_generated.rb",
  "packages/ruby/management/lib/qubrics_management_generated",
  "packages/ruby/management/lib/qubrics_management_generated.rb",
  "packages/ruby/sending/lib/qubrics_sending_generated",
  "packages/ruby/sending/lib/qubrics_sending_generated.rb",
  "packages/ruby/gateway/lib/qubrics_gateway_generated",
  "packages/ruby/gateway/lib/qubrics_gateway_generated.rb",
  "packages/ts/mailbox/src/generated",
  "packages/ts/management/src/generated",
  "packages/ts/sending/src/generated",
  "packages/ts/cli/src/generated",
  "rust/operation-decisions.json",
  "rust/src/generated",
  "rust/src/gateway.rs",
];

const unstagedDiff = execFileSync("git", ["diff", "--name-status", "--", ...generatedPackageDirs], {
  encoding: "utf8",
});
const untracked = execFileSync("git", ["ls-files", "--others", "--exclude-standard", "--", ...generatedPackageDirs], {
  encoding: "utf8",
});

const drift = [unstagedDiff.trim(), untracked.trim()].filter(Boolean).join("\n");

if (drift) {
  throw new Error(
    [
      "Generated SDK package directories are stale.",
      drift,
      "Regenerate the SDKs from the current snapshots and stage or commit the resulting package changes.",
    ].join("\n"),
  );
}

console.log("Generated SDK package directories have no uncommitted drift.");
