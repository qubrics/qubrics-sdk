#!/usr/bin/env node

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, resolve } from "node:path";

const specs = [
  { file: "openapi-app.json" },
  { file: "openapi-sending.json" },
];
const httpMethods = new Set(["delete", "get", "patch", "post", "put"]);
const binaryResponseOperationIds = new Set(["mailboxGetMessageAttachment"]);
const writeMatrix = process.argv.includes("--write");
const writeProvenance = process.argv.includes("--write-provenance");
const inputDir = resolve(process.env.OPENAPI_INPUT_DIR ?? findDefaultInputDir());
const matrixPath = resolve("docs/surface-coverage.md");
const rustManagementKeysPath = "rust/src/generated/management_keys.rs";
const rustManagementKeyIds = new Set([
  "managementCreateApiKey",
  "managementGetApiKey",
  "managementListApiKeys",
  "managementListPermissions",
  "managementRevokeApiKey",
  "managementUpdateApiKey",
]);

const operations = loadOperations(inputDir);
const cliOperations = loadCliOperations();
const curatedMcp = loadMcpCuration();
const failures = [];
const rust = loadRustDecisions();
const rustDecisions = rust.decisions;
const rows = [];

for (const operation of operations) {
  const sdk = hasTypeScriptSdkOperation(operation);
  const cli = cliOperations.get(operation.operationId);
  const commandModule = cli && hasCliCommandModule(cli.command);
  const mcp = mcpDecision(operation, curatedMcp);
  const cliParity = cli ? compareCliOperation(operation, cli) : ["missing CLI operation manifest entry"];

  if (!sdk) {
    failures.push(`${operation.operationId}: missing TypeScript SDK operation export`);
  }

  if (cli && !commandModule) {
    failures.push(`${operation.operationId}: missing CLI command module ${cli.command}`);
  }

  for (const issue of cliParity) {
    failures.push(`${operation.operationId}: ${issue}`);
  }

  if (!mcp.reason) {
    failures.push(`${operation.operationId}: missing MCP curation include/exclude decision`);
  }

  rows.push({
    ...operation,
    cli: commandModule && cliParity.length === 0 ? `yes (${cli.command})` : "no",
    mcp: mcp.included ? `tool (${mcp.toolName})` : "excluded",
    mcpReason: mcp.reason ?? "",
    optionParity: cliParity.length === 0 ? "full" : `failed: ${cliParity.join("; ")}`,
    sdk: sdk ? "yes" : "no",
    rust: rustDecisions.get(operation.operationId)?.decision ?? "missing",
    rustReason: rustDecisions.get(operation.operationId)?.reason ?? "",
  });
}

for (const [operationId, tool] of curatedMcp.entries()) {
  if (!operations.some((operation) => operation.operationId === operationId)) {
    if (!tool.customOnly) {
      failures.push(`${operationId}: curated MCP operation is not present in the OpenAPI snapshots`);
    }
  }
}

const matrix = renderMatrix(rows);
if (!writeMatrix && (!existsSync(matrixPath) || readFileSync(matrixPath, "utf8") !== matrix)) {
  failures.push(`Coverage matrix is stale. Run node scripts/check-surface-coverage.mjs --write`);
}

if (failures.length > 0) {
  throw new Error(`Surface coverage checks failed:\n${failures.join("\n")}`);
}

if (writeMatrix) {
  mkdirSync(dirname(matrixPath), { recursive: true });
  writeFileSync(matrixPath, matrix);
}
if (writeProvenance) {
  rust.manifest.sources = { ...rust.manifest.sources, ...rust.hashes };
  const provenance = rust.provenance
    .replace(
      /((APP|SENDING)_OPENAPI_SHA256: &str =\s*")[^"]+(")/g,
      (_match, prefix, surface, suffix) => `${prefix}${rust.hashes[surface === "APP" ? "openapi-app.json" : "openapi-sending.json"]}${suffix}`,
    )
    .replace(
      /((APP|SENDING)_OPENAPI_PATH: &str =\s*")[^"]+(")/g,
      (_match, prefix, surface, suffix) => `${prefix}${rust.paths[surface === "APP" ? "openapi-app.json" : "openapi-sending.json"]}${suffix}`,
    );
  writeFileSync("rust/operation-decisions.json", `${JSON.stringify(rust.manifest, null, 2)}\n`);
  writeFileSync("rust/src/generated/mod.rs", provenance);
  writeFileSync(rustManagementKeysPath, rust.managementKeys);
}

console.log(`Surface coverage checks passed for ${operations.length} OpenAPI operations.`);

function loadRustDecisions() {
  const manifest = readJson("rust/operation-decisions.json");
  const recordedProvenance = readFileSync("rust/src/generated/mod.rs", "utf8");
  const generatedOperations = operations.filter(({ operationId }) => rustManagementKeyIds.has(operationId));
  if (generatedOperations.length !== rustManagementKeyIds.size) failures.push("Rust Management key operations are missing from OpenAPI");
  const generatedDecisions = generatedOperations.map(({ operationId, method, path, headerParams }) => {
    const conditionalRead = headerParams.some(({ name }) => name.toLowerCase() === "if-none-match");
    return {
      operationId,
      method: method.toUpperCase(),
      path,
      publicMethods: [rustMethodName(operationId)],
      decision: conditionalRead ? "named-partial" : "named-complete",
      reason: conditionalRead
        ? "Generated JSON method. Conditional GET and 304 responses are outside its interface."
        : "Generated JSON method for this operation.",
      generated: true,
    };
  });
  const managementKeys = renderRustManagementKeys(generatedOperations);
  const decisions = [...manifest.operations.filter(({ generated }) => !generated), ...generatedDecisions]
    .sort((left, right) => left.operationId.localeCompare(right.operationId));
  const managementConstants = decisions
    .filter(({ operationId, publicMethods }) => operationId.startsWith("management") && publicMethods.length > 0)
    .map(({ operationId, method, path }) => {
      const values = [operationId, method, path].map((value) => JSON.stringify(value));
      const inline = `    Operation::new(${values.join(", ")}),`;
      return inline.length <= 100 ? inline : `    Operation::new(\n        ${values.join(",\n        ")},\n    ),`;
    })
    .join("\n");
  const provenance = recordedProvenance.replace(
    /(pub const MANAGEMENT_OPERATIONS: &\[Operation\] = &\[\n)[\s\S]*?(\n\];)/,
    (_match, prefix, suffix) => prefix + managementConstants + suffix,
  );
  if (writeProvenance) {
    manifest.operations = decisions;
  } else {
    if (stableJson(manifest.operations) !== stableJson(decisions)) failures.push("Rust operation decision drift");
    if (provenance !== recordedProvenance) failures.push("Rust Management operation provenance drift");
    if (!existsSync(rustManagementKeysPath) || readFileSync(rustManagementKeysPath, "utf8") !== managementKeys) {
      failures.push("Rust generated Management key methods are stale");
    }
  }
  const hashes = {};
  const paths = {};
  for (const { file } of specs) {
    const hash = createHash("sha256").update(readFileSync(join(inputDir, file))).digest("hex");
    hashes[file] = hash;
    paths[file] = `packages/python/mcp/qubrics/mcp/openapi/${file}`;
    const repositoryHash = existsSync(paths[file]) ? createHash("sha256").update(readFileSync(paths[file])).digest("hex") : undefined;
    if (repositoryHash !== hash) failures.push(`Rust ${file} repository snapshot differs from input`);
    const surface = file === "openapi-app.json" ? "APP" : "SENDING";
    const recorded = provenance.match(new RegExp(`${surface}_OPENAPI_SHA256: &str =\\s*"([^"]+)"`))?.[1];
    const recordedPath = provenance.match(new RegExp(`${surface}_OPENAPI_PATH: &str =\\s*"([^"]+)"`))?.[1];
    if (writeProvenance) {
      const constants = [...provenance.matchAll(new RegExp(`${surface}_OPENAPI_SHA256: &str =\\s*"([^"]+)"`, "g"))];
      const pathConstants = [...provenance.matchAll(new RegExp(`${surface}_OPENAPI_PATH: &str =\\s*"([^"]+)"`, "g"))];
      if (constants.length !== 1 || pathConstants.length !== 1 || !/^[a-f0-9]{64}$/.test(recorded ?? "") || !/^[a-f0-9]{64}$/.test(manifest.sources?.[file] ?? "")) failures.push(`Rust ${file} provenance is malformed`);
    } else if (manifest.sources?.[file] !== hash || recorded !== hash) failures.push(`Rust ${file} provenance hash drift`);
    if (!writeProvenance && recordedPath !== paths[file]) failures.push(`Rust ${file} provenance path drift`);
  }
  const entries = new Map();
  const states = new Set(["named-complete", "named-partial", "raw-json-only", "unsupported-transport"]);
  const constants = new Map([...provenance.matchAll(/Operation::new\(\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]+)"\s*,?\s*\)/g)].map((m) => [m[1], { method: m[2], path: m[3] }]));
  for (const entry of manifest.operations ?? []) {
    if (entries.has(entry.operationId)) failures.push(`Rust duplicate decision ${entry.operationId}`);
    entries.set(entry.operationId, entry);
    const operation = operations.find((operation) => operation.operationId === entry.operationId);
    if (!operation || entry.method !== operation.method.toUpperCase() || entry.path !== operation.path) failures.push(`Rust stale route decision ${entry.operationId}`);
    if (!states.has(entry.decision) || typeof entry.reason !== "string" || !entry.reason.trim()) failures.push(`Rust invalid decision ${entry.operationId}`);
    const named = entry.decision?.startsWith("named-");
    if (!Array.isArray(entry.publicMethods) || !entry.publicMethods.every((method) => typeof method === "string") || named !== (entry.publicMethods.length > 0)) failures.push(`Rust invalid method decision ${entry.operationId}`);
    if (named && (constants.get(entry.operationId)?.method !== entry.method || constants.get(entry.operationId)?.path !== entry.path)) failures.push(`Rust named provenance drift ${entry.operationId}`);
    if (!named && constants.has(entry.operationId)) failures.push(`Rust unnamed operation advertised ${entry.operationId}`);
  }
  for (const operation of operations) if (!entries.has(operation.operationId)) failures.push(`Rust missing decision ${operation.operationId}`);
  for (const operationId of constants.keys()) if (!entries.has(operationId)) failures.push(`Rust stale named provenance ${operationId}`);
  for (const surface of ["sending", "mailbox", "management"]) {
    let source = readFileSync(`rust/src/${surface}.rs`, "utf8");
    if (surface === "management") source += managementKeys;
    const actual = [...source.matchAll(/pub async fn (\w+)/g)].map((match) => match[1]).filter((method) => !method.startsWith("raw_"));
    const recorded = [...entries.values()].filter((entry) => entry.operationId.startsWith(surface)).flatMap((entry) => entry.publicMethods ?? []);
    if (new Set(recorded).size !== recorded.length || stableJson([...actual].sort()) !== stableJson([...recorded].sort())) failures.push(`Rust ${surface} public method inventory drift`);
  }
  return { decisions: entries, manifest, provenance, hashes, paths, managementKeys };
}

function rustMethodName(operationId) {
  return operationId.slice("management".length).replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
}

function renderRustManagementKeys(keyOperations) {
  const methods = keyOperations.map((operation) => {
    const { method, operationId, path, pathParams, queryParams, headerParams } = operation;
    const supportedHeader = { get: "if-none-match", post: "idempotency-key", patch: "if-match" }[method];
    if (headerParams.some(({ name, required }) => required || name.toLowerCase() !== supportedHeader)) {
      throw new Error(`${operationId}: unsupported Rust request header`);
    }
    const hasBody = operation.bodyKind === "json";
    const argumentsList = ["&self", ...pathParams.map(({ name }) => `${name}: &str`)];
    const lines = [];
    let requestPath = JSON.stringify(path);
    if (pathParams.length > 0) {
      const format = JSON.stringify(path.replace(/\{\w+\}/g, "{}"));
      const segments = pathParams.map(({ name }) => `encode_path_segment(${name})`).join(", ");
      lines.push(`        let path = format!(${format}, ${segments});`);
      requestPath = "&path";
    }
    if (queryParams.length > 0) {
      lines.push("        let mut query = url::form_urlencoded::Serializer::new(String::new());");
      for (const { name, schema, required } of queryParams) {
        const type = { string: "&str", integer: "i64" }[schema?.type];
        if (required || !type) throw new Error(`${operationId}: unsupported Rust query parameter ${name}`);
        argumentsList.push(`${name}: Option<${type}>`);
        const value = type === "&str" ? name : `&${name}.to_string()`;
        lines.push(`        if let Some(${name}) = ${name} {`, `            query.append_pair("${name}", ${value});`, "        }");
      }
      lines.push(
        "        let query = query.finish();",
        "        let path = if query.is_empty() {",
        `            ${requestPath}.to_owned()`,
        "        } else {",
        `            format!("{}?{query}", ${requestPath})`,
        "        };",
      );
      requestPath = "&path";
    }
    if (hasBody) argumentsList.push("body: &B", "options: &RequestOptions");
    const requestArguments = hasBody ? `${requestPath}, body, options` : requestPath;
    lines.push(`        self.raw_${method}(${requestArguments}).await`);
    const signature = `    pub async fn ${rustMethodName(operationId)}${hasBody ? "<B>" : ""}`;
    const returnType = "Result<Response<Value>>";
    const inline = `${signature}(${argumentsList.join(", ")}) -> ${returnType}`;
    const declaration = inline.length <= 100
      ? inline
      : `${signature}(\n${argumentsList.map((argument) => `        ${argument},`).join("\n")}\n    ) -> ${returnType}`;
    return [
      hasBody ? `${declaration}\n    where\n        B: Serialize + ?Sized,\n    {` : `${declaration} {`,
      ...lines,
      "    }",
    ].join("\n");
  });
  return [
    "// Generated by scripts/check-surface-coverage.mjs from the Management OpenAPI snapshot.",
    "use crate::core::{encode_path_segment, RequestOptions, Response, Result};",
    "use crate::management::ManagementClient;",
    "use serde::Serialize;",
    "use serde_json::Value;",
    "",
    "impl ManagementClient {",
    methods.join("\n\n"),
    "}",
    "",
  ].join("\n");
}

function findDefaultInputDir() {
  for (const candidate of ["sendmux-docs", "../sendmux-docs"]) {
    if (specs.every((spec) => existsSync(join(candidate, spec.file)))) {
      return candidate;
    }
  }
  return "sendmux-docs";
}

function loadOperations(dir) {
  const out = [];
  const seen = new Set();

  for (const { file } of specs) {
    const spec = readJson(join(dir, file));
    for (const [path, pathItem] of Object.entries(spec.paths ?? {})) {
      const pathParameters = normaliseParameters(spec, pathItem.parameters);
      for (const [method, operation] of Object.entries(pathItem)) {
        if (!httpMethods.has(method) || !operation?.operationId) {
          continue;
        }

        if (seen.has(operation.operationId)) {
          throw new Error(`Duplicate operationId in OpenAPI snapshots: ${operation.operationId}`);
        }
        seen.add(operation.operationId);

        const parameters = [...pathParameters, ...normaliseParameters(spec, operation.parameters)];
        const surface = surfaceForOperationId(operation.operationId);
        out.push({
          bodyKind: bodyKindForOperation(operation),
          commandKeyKind: commandKeyKindForOperation(operation, surface),
          description: oneLine(operation.summary ?? operation.description ?? operation.operationId),
          headerParams: parameters.filter((parameter) => parameter.in === "header").map(toPublicParameter),
          method,
          operationId: operation.operationId,
          path,
          pathParams: parameters.filter((parameter) => parameter.in === "path").map(toPublicParameter),
          queryParams: parameters.filter((parameter) => parameter.in === "query").map(toPublicParameter),
          responseKind: responseKindForOperation(operation),
          requestBodyRequired: Boolean(operation.requestBody?.required),
          surface,
        });
      }
    }
  }

  out.sort((left, right) => left.operationId.localeCompare(right.operationId));
  return out;
}

function loadCliOperations() {
  const source = readFileSync("packages/ts/cli/src/generated/operations.ts", "utf8");
  const match = source.match(/export const operations = ([\s\S]*?) as const satisfies/);
  if (!match) {
    throw new Error("Could not parse CLI operation manifest");
  }

  const operationsObject = Function(`"use strict"; return (${match[1]});`)();
  return new Map(Object.entries(operationsObject));
}

function loadMcpCuration() {
  const source = readFileSync("packages/python/mcp/qubrics/mcp/curation.py", "utf8");
  const entries = new Map();
  const customOperationIds = customMcpOperationIds(source);

  for (const match of source.matchAll(/operation_id="([^"]+)"[\s\S]*?name="([^"]+)"/g)) {
    entries.set(match[1], {
      customOnly: customOperationIds.has(match[1]),
      name: match[2],
    });
  }

  if (entries.size === 0) {
    throw new Error("Could not parse MCP curation operation IDs");
  }

  return entries;
}

function customMcpOperationIds(source) {
  const byConstant = new Map();
  for (const match of source.matchAll(/^([A-Z][A-Z0-9_]+_TOOL)\s*=\s*ToolSpec\(\s*operation_id="([^"]+)"/gm)) {
    byConstant.set(match[1], match[2]);
  }

  const out = new Set();
  for (const tupleMatch of source.matchAll(/^CUSTOM_[A-Z0-9_]+_TOOLS:[\s\S]*?=\s*\(([\s\S]*?)^\)/gm)) {
    for (const constantMatch of tupleMatch[1].matchAll(/\b([A-Z][A-Z0-9_]+_TOOL)\b/g)) {
      const operationId = byConstant.get(constantMatch[1]);
      if (operationId) {
        out.add(operationId);
      }
    }
  }

  return out;
}

function normaliseParameters(spec, parameters) {
  if (!Array.isArray(parameters)) {
    return [];
  }

  return parameters
    .filter((parameter) => parameter && typeof parameter === "object")
    .map((parameter) => resolveParameter(spec, parameter))
    .map((parameter) => ({
      in: parameter.in,
      name: parameter.name,
      required: Boolean(parameter.required),
      schema: normaliseSchema(spec, parameter.schema),
    }))
    .filter((parameter) => typeof parameter.in === "string" && typeof parameter.name === "string");
}

function resolveParameter(spec, parameter) {
  if (!parameter.$ref) {
    return parameter;
  }

  const name = parameter.$ref.split("/").pop();
  const resolved = spec.components?.parameters?.[name];
  if (!resolved) {
    throw new Error(`Unresolved OpenAPI parameter reference: ${parameter.$ref}`);
  }
  return resolved;
}

function normaliseSchema(spec, schema) {
  const resolved = resolveSchema(spec, schema);
  if (!resolved || typeof resolved !== "object") {
    return { type: "string" };
  }

  const type = Array.isArray(resolved.type) ? resolved.type.find((value) => value !== "null") : resolved.type;
  const normalised = {
    type: typeof type === "string" ? type : "string",
  };

  if (normalised.type === "array") {
    normalised.items = normaliseArrayItemSchema(spec, resolved.items);
  }

  if (Array.isArray(resolved.enum)) {
    normalised.enum = resolved.enum.filter((value) => typeof value === "string" || typeof value === "number");
  }

  for (const key of ["maximum", "maxItems", "maxLength", "minimum", "minItems", "minLength"]) {
    if (typeof resolved[key] === "number") {
      normalised[key] = resolved[key];
    }
  }

  if (typeof resolved.pattern === "string") {
    normalised.pattern = resolved.pattern;
  }

  return normalised;
}

function normaliseArrayItemSchema(spec, schema) {
  const normalised = normaliseSchema(spec, schema);
  if (normalised.type === "array") {
    return { type: "string" };
  }
  return normalised;
}

function resolveSchema(spec, schema) {
  if (!schema?.$ref) {
    return schema;
  }

  const name = schema.$ref.split("/").pop();
  const resolved = spec.components?.schemas?.[name];
  if (!resolved) {
    throw new Error(`Unresolved OpenAPI schema reference: ${schema.$ref}`);
  }
  return resolveSchema(spec, resolved);
}

function toPublicParameter(parameter) {
  return {
    name: parameter.name,
    required: parameter.required,
    schema: parameter.schema,
  };
}

function bodyKindForOperation(operation) {
  const contentTypes = Object.keys(operation.requestBody?.content ?? {});
  if (contentTypes.length === 0) {
    return "none";
  }
  if (contentTypes.includes("application/json")) {
    return "json";
  }
  if (contentTypes.includes("application/octet-stream")) {
    return "binary";
  }
  return "unsupported";
}

function responseKindForOperation(operation) {
  if (binaryResponseOperationIds.has(operation.operationId)) {
    return "binary";
  }

  const contentTypes = Object.keys(operation.responses?.["200"]?.content ?? {});
  if (contentTypes.includes("application/json")) {
    return "json";
  }
  if (contentTypes.includes("text/plain")) {
    return "text";
  }
  if (contentTypes.includes("application/octet-stream") || contentTypes.includes("message/rfc822")) {
    return "binary";
  }
  return "json";
}

function surfaceForOperationId(operationId) {
  if (operationId.startsWith("mailbox")) {
    return "mailbox";
  }
  if (operationId.startsWith("management")) {
    return "management";
  }
  if (operationId.startsWith("sending")) {
    return "sending";
  }
  throw new Error(`Operation ${operationId} does not use a known Sendmux surface prefix`);
}

function hasTypeScriptSdkOperation(operation) {
  const source = readFileSync(`packages/ts/${operation.surface}/src/generated/sdk.gen.ts`, "utf8");
  return source.includes(`export const ${operation.operationId} =`);
}

function hasCliCommandModule(command) {
  return existsSync(join("packages/ts/cli/src/commands", ...command.split(":")) + ".ts");
}

function compareCliOperation(operation, cli) {
  const issues = [];
  const expected = {
    bodyKind: operation.bodyKind,
    headerParams: operation.headerParams,
    method: operation.method,
    operationId: operation.operationId,
    path: operation.path,
    pathParams: operation.pathParams,
    queryParams: operation.queryParams,
    responseKind: operation.responseKind,
    requestBodyRequired: operation.requestBodyRequired,
    requiredKeyKind: operation.commandKeyKind,
    surface: operation.surface,
  };

  for (const [key, expectedValue] of Object.entries(expected)) {
    const actualJson = stableJson(cli[key]);
    const expectedJson = stableJson(expectedValue);
    if (actualJson !== expectedJson) {
      issues.push(`CLI ${key} drifted; expected ${expectedJson}, got ${actualJson}`);
    }
  }

  return issues;
}

function commandKeyKindForOperation(operation, surface) {
  if (operation.operationId === "managementListPermissions") return "any";
  if (operation.operationId === "sendingCompleteAttachmentUpload" ||
      (Array.isArray(operation.security) && operation.security.length === 0)) {
    return "none";
  }
  if (surface === "management") {
    return "root";
  }
  if (surface === "sending") {
    return "sending";
  }
  return "mailbox";
}

function mcpDecision(operation, curatedMcp) {
  const tool = curatedMcp.get(operation.operationId);
  if (tool) {
    let reason = tool.customOnly
      ? "Included as a custom MCP wrapper because the OpenAPI operation is binary or MCP-specific."
      : "Included in the curated agentic toolset.";
    if (tool.customOnly && operation.operationId === "mailboxGetMessageAttachment") {
      reason =
        "Included as a custom metadata wrapper; mailbox_read_attachment is the MCP-only content-read tool for agent attachment reads.";
    }
    return {
      included: true,
      reason,
      toolName: tool.name,
    };
  }

  return {
    included: false,
    reason: mcpExclusionReason(operation),
  };
}

function mcpExclusionReason(operation) {
  const id = operation.operationId;

  if (rustManagementKeyIds.has(id)) {
    return "Use the SDK or CLI for API key management and permission discovery.";
  }

  if (/^management(Get|Replace)MailboxSendPolicy$/.test(id)) {
    return "Sending policy administration requires scope-dependent administrative permissions; use SDK or CLI with an administrative connection.";
  }

  if (id === "sendingGetOpenApiSpec") {
    return "Meta endpoint; SDK and CLI need it, but MCP tools are generated from the spec snapshot and should not expose spec download as an agent action.";
  }

  if (id === "sendingCompleteAttachmentUpload") {
    return "Capability upload PUT endpoint; MCP exposes the mint step and custom local upload helper, while the actual file PUT stays outside model context.";
  }

  if (id === "mailboxGetMessageAttachment") {
    return "Binary payload endpoint; MCP exposes mailbox_get_attachment for metadata/link refresh and mailbox_read_attachment for agent content reads.";
  }

  if (id === "mailboxDownloadRawMessage") {
    return "Binary raw-message download stays outside the MCP toolset.";
  }

  if (id === "mailboxUploadAttachment") {
    return "Binary payload endpoint; MCP curation keeps large/binary transfer outside the toolset and uses message/content tools for agentic reading and sending.";
  }

  if (id === "mailboxStreamEvents") {
    return "Streaming endpoint; MCP tools are request/response actions and hosted clients should use the MCP session transport rather than an API SSE stream.";
  }

  if (/^(mailboxCreateFolder|mailboxDeleteFolder|mailboxUpdateFolder|mailboxGetFolder|mailboxGetFolderChanges|mailboxQueryFolderChanges)$/.test(id)) {
    return "Folder administration is intentionally narrow in MCP; agents get folder discovery and message batch updates without exposing folder lifecycle mutations by default.";
  }

  if (/^(mailboxDeleteMessage|mailboxUpdateMessage)$/.test(id)) {
    return "Single-message mutation is omitted in favour of batch update/delete tools, which make target sets explicit and reduce accidental repeated mutations.";
  }

  if (/^(mailboxGetQuotaChanges|mailboxListQuotas|mailboxListUsage)$/.test(id)) {
    return "Mailbox quota/usage diagnostics are account-state endpoints, not high-value agentic mail tasks.";
  }

  if (/^(mailboxGetSubmission|mailboxGetSubmissionChanges|mailboxListSubmissions)$/.test(id)) {
    return "Submission-state sync endpoints are implementation/status detail; agents use send tools and message/log reads for user-visible work.";
  }

  if (/^(mailboxGetThreadContent|mailboxQueryMessageChanges)$/.test(id)) {
    return "Covered by curated thread/message listing plus message body/content tools; omitted to keep overlapping read paths small.";
  }

  if (/^managementList(Balance|Transactions)$/.test(id)) {
    return "Raw billing ledger/balance endpoints are excluded; MCP includes spend summary for account-level spend questions.";
  }

  if (/^management(GetInboxLog|ListInboxLogs)$/.test(id)) {
    return "Inbound log inspection is excluded because Mailbox API tools expose the agentic inbox workflow directly.";
  }

  if (/^management(SetDomainFilters|GetDomainFilters|SetMailboxFilters|GetMailboxFilters)$/.test(id)) {
    return "Sender-filter policy endpoints are specialised configuration; excluded until there is a dedicated guarded MCP workflow for policy edits.";
  }

  if (id === "managementUpdateDomain") {
    return "Domain mode upgrades are irreversible and DNS-sensitive; excluded from default MCP curation until there is a dedicated guarded domain-upgrade workflow.";
  }

  if (/^management(DeleteDomain|DeleteMailbox|DeleteProvider|DeleteWebhook)$/.test(id)) {
    return "Destructive resource lifecycle endpoint; intentionally excluded from default MCP curation.";
  }

  if (/^management(ListProviders|CreateProvider|UpdateProvider|ActivateProvider|DeactivateProvider|TestProvider|GetProvider|GetProviderLimits|GetProviderStats|GetProviderUsage|RequestSendingAccountLimitIncrease|RequestResourceLimitIncrease|GetSharedAmazonSesLimitRequest|CreateSharedAmazonSesLimitRequest|CancelSharedAmazonSesLimitRequest)$/.test(id)) {
    return "Provider and limit administration is excluded from default MCP curation; provider setup remains a deliberate management workflow outside agent defaults.";
  }

  if (/^management(UpdateWebhook|GetWebhook|ListDelivery|GetDeliveryPayload|RotateWebhookSecret)$/.test(id)) {
    return "Webhook detail, delivery payload, and secret-rotation operations are excluded from default MCP curation; MCP includes list/create/test for the common agentic workflow.";
  }

  return null;
}

function renderMatrix(rows) {
  const included = rows.filter((row) => row.mcp.startsWith("tool")).length;
  const bySurface = Object.fromEntries(
    ["management", "mailbox", "sending"].map((surface) => [
      surface,
      rows.filter((row) => row.surface === surface).length,
    ]),
  );

  return [
    "# Surface Coverage Matrix",
    "",
    "Generated by `node scripts/check-surface-coverage.mjs --write` from the committed OpenAPI snapshots.",
    "",
    "## Summary",
    "",
    `- OpenAPI operations: ${rows.length} (management ${bySurface.management}, mailbox ${bySurface.mailbox}, sending ${bySurface.sending}).`,
    "- SDK coverage: every available operation must be exported by its generated TypeScript surface package. Non-TypeScript packages are regenerated from the same snapshots and covered by their language checks.",
    "- CLI coverage: every available operation must have a generated command module and spec-derived path/query/header/body metadata.",
    `- MCP coverage: curated by design; ${included} operations are tools and every excluded operation has a recorded reason.`,
    `- Rust coverage: curated; ${rows.filter((row) => row.rust.startsWith("named-")).length} named operations. Every operation has an explicit decision in rust/operation-decisions.json; raw JSON reachability is not named-operation certification.`,
    "",
    "## Matrix",
    "",
    "| Surface | Operation | Method | Path | SDK | CLI | MCP | Options/filters | MCP decision | Rust | Rust decision |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
    ...rows.map(
      (row) =>
        `| ${row.surface} | \`${row.operationId}\` | ${row.method.toUpperCase()} | \`${row.path}\` | ${row.sdk} | ${escapeCell(row.cli)} | ${escapeCell(row.mcp)} | ${escapeCell(row.optionParity)} | ${escapeCell(row.mcpReason)} | ${row.rust} | ${escapeCell(row.rustReason)} |`,
    ),
    "",
  ].join("\n");
}

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function oneLine(value) {
  return String(value).replace(/\s+/g, " ").trim();
}

function stableJson(value) {
  return JSON.stringify(sortKeys(value));
}

function sortKeys(value) {
  if (Array.isArray(value)) {
    return value.map(sortKeys);
  }

  if (!value || typeof value !== "object") {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, item]) => [key, sortKeys(item)]),
  );
}

function escapeCell(value) {
  return String(value).replaceAll("|", "\\|");
}
