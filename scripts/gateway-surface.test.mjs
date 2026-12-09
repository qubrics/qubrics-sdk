import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const document = JSON.parse(await readFile(new URL("../openapi-gateway.json", import.meta.url), "utf8"));
const expectedOperations = [
  "execute",
  "getSupplierOrder",
  "listUsage",
  "search",
  "setSupplierOrder",
  "validateEmail",
];

test("gateway OpenAPI and TypeScript surface expose the six A48 operations", async () => {
  const operationIds = Object.values(document.paths)
    .flatMap((path) => Object.values(path))
    .filter((operation) => operation.operationId)
    .map((operation) => operation.operationId)
    .sort();
  assert.deepEqual(operationIds, expectedOperations);

  const source = await readFile(new URL("../packages/ts/gateway/src/generated/sdk.gen.ts", import.meta.url), "utf8");
  const entrypoint = await readFile(new URL("../packages/ts/gateway/src/index.ts", import.meta.url), "utf8");
  assert.match(entrypoint, /export \* from "\.\/generated\/sdk\.gen\.js"/);
  for (const operationId of expectedOperations) {
    assert.match(source, new RegExp(`\\b${operationId}\\b`));
  }
});

test("gateway 402 schema retains typed balance and top-up fields", () => {
  const paymentRequired = document.components.schemas.PaymentRequired;
  const insufficientBalance = paymentRequired.properties.error.oneOf.find(
    (schema) => schema.properties.code.const === "insufficient_balance",
  );
  assert.deepEqual(
    Object.keys(insufficientBalance.properties).sort(),
    [
      "amount_needed_microdollars",
      "balance_microdollars",
      "code",
      "doc_url",
      "message",
      "owner_invite_url",
      "retryable",
      "top_up_url",
    ].sort(),
  );
  assert.deepEqual(insufficientBalance.required.sort(), [
    "amount_needed_microdollars",
    "balance_microdollars",
    "code",
    "doc_url",
    "message",
    "retryable",
    "top_up_url",
  ].sort());
  assert.equal(insufficientBalance.properties.amount_needed_microdollars.type, "integer");
  assert.equal(insufficientBalance.properties.top_up_url.format, "uri");
});
