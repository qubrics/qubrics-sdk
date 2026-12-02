#!/usr/bin/env node

import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename } from "node:path";

const packagingDir = "packaging/chocolatey";
const forbiddenFiles = readdirSync(packagingDir, { recursive: true })
  .filter((path) => /^(?:LICENSE|VERIFICATION)\.txt/i.test(basename(path)))
  .sort();

assert.deepEqual(
  forbiddenFiles,
  [],
  "Download-only Chocolatey packages must not include LICENSE.txt* or VERIFICATION.txt* files.",
);

for (const id of ["sendmux", "sendmux.portable", "qubrics"]) {
  const path = `${packagingDir}/${id}/${id}.nuspec.template`;
  const nuspec = readFileSync(path, "utf8");
  const owners = nuspec.match(/<owners>([^<]*)<\/owners>/)?.[1].trim();
  const authors = nuspec.match(/<authors>([^<]*)<\/authors>/)?.[1].trim();

  assert.equal(owners, "roshanroyj", `${path} must set owners to the Chocolatey maintainer roshanroyj.`);
  assert(authors, `${path} must declare non-empty software authors.`);
  assert.ok(nuspec.includes(`<id>${id}</id>`), `${path} must declare its registry package ID.`);

  if (id !== "qubrics") {
    const dependency = id === "sendmux" ? "sendmux.portable" : "qubrics";
    assert.ok(
      nuspec.includes(`<dependency id="${dependency}" version="[{{VERSION}}]" />`),
      `${id} must depend on the matching ${dependency} package.`,
    );
    assert.equal(existsSync(`${packagingDir}/${id}/tools`), false, `${id} must not own installation tools.`);
  }
}

assert.ok(existsSync(`${packagingDir}/qubrics/tools/chocolateyinstall.ps1.template`));
assert.ok(existsSync(`${packagingDir}/qubrics/tools/chocolateyuninstall.ps1.template`));

console.log("Chocolatey package file tests passed.");
