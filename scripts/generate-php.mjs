import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { spawnSync } from "node:child_process";
import { planDeprecatedModelAliases, reportPendingAliases } from "./deprecated-model-aliases.mjs";
import { preserveWebhookHistory, retainedManagementSchemaRefs } from "./webhook-history-codegen.mjs";

const root = process.cwd();
const outputRoot = join(root, ".tmp", "php-codegen");
const templateDir = join(root, "codegen", "templates", "php-nextgen");
const generatedSourceDirs = ["mailbox", "management", "sending", "gateway"].map((name) =>
  join("packages", "php", name, "src"),
);

const surfaces = [
  {
    name: "gateway",
    artifactVersion: "1.0.0",
    composerName: "qubrics/gateway",
    namespace: "Qubrics\\Gateway",
    spec: ".codegen/openapi-gateway.openapi-generator.codegen.json",
    tags: null,
    keySurface: "Root",
  },
  {
    name: "sending",
    artifactVersion: "3.1.0",
    composerName: "qubrics/sending",
    namespace: "Qubrics\\Sending",
    spec: ".codegen/openapi-sending.openapi-generator.codegen.json",
    tags: ["Attachments", "Emails", "Meta"],
    keySurface: "Sending",
  },
  {
    name: "mailbox",
    artifactVersion: "4.0.1",
    composerName: "qubrics/mailbox",
    namespace: "Qubrics\\Mailbox",
    spec: ".codegen/openapi-app.openapi-generator.codegen.json",
    tags: ["Mailbox API"],
    keySurface: "Mailbox",
    // Generated model classes dropped by a schema regeneration that keep loading, as deprecated
    // class aliases under src/Model, until the next planned major. An entry may land ahead of the
    // regeneration that drops its class: the alias is written once the class has left the generated
    // output (scripts/deprecated-model-aliases.mjs). Remove an entry when that major ships.
    deprecatedModelAliases: [
      { deprecated: "MailboxFolderDeletedResponseAllOfData", replacement: "MailboxDraftDeleteResponseAllOfData", removedIn: "qubrics/mailbox 4.0" },
      // Dropped once the API publishes nullable references as anyOf: [{ $ref }, { type: "null" }].
      { deprecated: "MailboxMessageContentResponseAllOfData", replacement: "MailboxMessageContent", removedIn: "qubrics/mailbox 4.0" },
      { deprecated: "MailboxRawBodyResponseAllOfData", replacement: "MailboxRawBody", removedIn: "qubrics/mailbox 4.0" },
      { deprecated: "MailboxSubmissionEnvelopeRcptToInner", replacement: "MailboxSubmissionEnvelopeAddress", removedIn: "qubrics/mailbox 4.0" },
      { deprecated: "MailboxThreadContentResponseAllOfData", replacement: "MailboxMessageContent", removedIn: "qubrics/mailbox 4.0" },
    ],
  },
  {
    name: "management",
    artifactVersion: "4.0.0",
    composerName: "qubrics/management",
    namespace: "Qubrics\\Management",
    spec: ".codegen/openapi-app.openapi-generator.codegen.json",
    tags: [
      "API keys",
      "Billing",
      "Connection",
      "Domain Filters",
      "Domains",
      "Emails",
      "Inboxes",
      "Mailbox Filters",
      "Mailboxes",
      "Sending accounts",
      "Webhooks",
    ],
    keySurface: "Root",
  },
];

run("pnpm", ["normalize:codegen"]);
rmSync(outputRoot, { force: true, recursive: true });
mkdirSync(outputRoot, { recursive: true });

for (const surface of surfaces) {
  const packageDir = join(root, "packages", "php", surface.name);
  const generatedRoot = join(outputRoot, surface.name);
  const inputSpec = writeFilteredSpec(surface);

  run("pnpm", [
    "openapi-generator-cli",
    "generate",
    "-g",
    "php-nextgen",
    "-i",
    inputSpec,
    "-o",
    generatedRoot,
    "-t",
    templateDir,
    ...(surface.name === "gateway" ? ["--skip-validate-spec"] : []),
    ...(surface.name === "management" ? ["--openapi-normalizer=SIMPLIFY_ONEOF_ANYOF=false"] : []),
    `--additional-properties=${[
      `composerPackageName=${surface.composerName}`,
      `invokerPackage=${surface.namespace.replaceAll("\\", "\\\\")}`,
      "srcBasePath=src",
      `artifactVersion=${surface.artifactVersion}`,
      "hideGenerationTimestamp=true",
      "enumUnknownDefaultCase=true",
      "disallowAdditionalPropertiesIfNotPresent=false",
    ].join(",")}`,
    "--global-property=models,supportingFiles,apis,apiTests=false,modelTests=false,apiDocs=false,modelDocs=false",
  ]);

  rmSync(join(packageDir, "src"), { force: true, recursive: true });
  cpSync(join(generatedRoot, "src"), join(packageDir, "src"), { recursive: true });
  patchSerializer(surface, packageDir);
  if (surface.name === "gateway") {
    patchGatewayGeneratedModels(packageDir);
    patchGatewayConfiguration(packageDir);
  }
  if (surface.name === "sending") patchSendingUploadArguments(packageDir);
  if (surface.name === "mailbox") pinMailboxEventsHost(packageDir);
  writeDeprecatedModelAliases(surface, packageDir);
  writeClientFactory(surface, packageDir);
}

function patchGatewayGeneratedModels(packageDir) {
  const filePath = join(packageDir, "src", "Model", "SearchResponseDataInnerPrice.php");
  const source = readFileSync(filePath, "utf8");
  writeFileSync(
    filePath,
    replaceOnce(
      replaceOnce(
        source,
        "!in_array($microdollars, $allowedValues, true)",
        "!in_array($microdollars, $allowedValues, false)",
        filePath,
      ),
      "!in_array($this->container['microdollars'], $allowedValues, true)",
      "!in_array($this->container['microdollars'], $allowedValues, false)",
      filePath,
    ),
  );

  const serializerPath = join(packageDir, "src", "ObjectSerializer.php");
  const serializer = readFileSync(serializerPath, "utf8");
  const withDateFormat = replaceOnce(
    serializer,
    "private static string $dateTimeFormat = DateTimeInterface::ATOM;",
    "private static string $dateTimeFormat = DateTimeInterface::RFC3339_EXTENDED;",
    serializerPath,
  );
  // Gateway error statuses declare model unions (Team|Supplier 429); pick the first variant that validates.
  writeFileSync(
    serializerPath,
    replaceOnce(
      withDateFormat,
      `        if (null === $data) {
            return null;
        }
`,
      `        if (null === $data) {
            return null;
        }

        if (str_contains($class, '|')) {
            $fallback = null;
            $lenient = null;
            foreach (explode('|', $class) as $variant) {
                try {
                    $value = self::deserialize($data, $variant, $httpHeaders);
                } catch (\\InvalidArgumentException|\\TypeError) {
                    continue;
                }
                if (self::isValidModel($value, true)) {
                    return $value;
                }
                if ($fallback === null && self::isValidModel($value, false)) {
                    $fallback = $value;
                }
                $lenient ??= $value;
            }
            // An undeclared body still yields the first decodable variant, so callers keep status and headers.
            return $fallback ?? $lenient ?? throw new \\UnexpectedValueException("Response matches no declared model in $class");
        }
`,
      serializerPath,
    ).replace(
      /\n}\s*$/,
      `

    // Strict mode rejects a variant whose enum setter rewrote an unknown value to the open default.
    private static function isValidModel(mixed $value, bool $strict): bool
    {
        if (!$value instanceof ModelInterface || !$value->valid()) {
            return false;
        }
        foreach (array_keys($value::openAPITypes()) as $property) {
            $nested = $value[$property];
            if ($strict && $nested === 'unknown_default_open_api') {
                return false;
            }
            if ($nested instanceof ModelInterface && !self::isValidModel($nested, $strict)) {
                return false;
            }
        }
        return true;
    }
}
`,
    ),
  );
}

function patchGatewayConfiguration(packageDir) {
  const filePath = join(packageDir, "src", "Configuration.php");
  const source = readFileSync(filePath, "utf8");
  writeFileSync(
    filePath,
    replaceOnce(source, "        $this->host = $host;", "        $this->host = rtrim($host, '/');", filePath),
  );
}

formatGeneratedPhp();
console.log("Generated PHP SDK packages");

function writeFilteredSpec(surface) {
  const source = JSON.parse(readFileSync(join(root, surface.spec), "utf8"));
  if (surface.name === "management") preserveWebhookHistory(source, { exposeKnownLabels: true });
  source.info.title = source.info.title.replaceAll("Sendmux", "Qubrics");
  source.info.description = source.info.description?.replaceAll("Sendmux", "Qubrics");
  source.servers = [{ url: surface.name === "gateway" ? "https://api.qubrics.com" : "https://api.qubrics.com/v1" }];
  if (surface.name === "gateway") prepareGatewayContract(source);
  prepareAttachmentUnion(source);
  prepareDeliveryGroupPrimitiveUnion(source, surface);
  prepareDiscriminatorPropertyTypes(source, surface);
  const allowed = new Set(surface.tags ?? []);
  const paths = {};

  for (const [path, pathItem] of Object.entries(source.paths ?? {})) {
    const nextPathItem = {};
    for (const [method, operation] of Object.entries(pathItem)) {
      if (!["get", "post", "put", "patch", "delete", "head", "options"].includes(method)) {
        nextPathItem[method] = operation;
        continue;
      }

      if (!surface.tags || (operation.tags ?? []).some((tag) => allowed.has(tag))) {
        nextPathItem[method] = markMailboxChangesResponseUnion(markBodylessSuccessResponses(operation), surface);
      }
    }

    if (Object.keys(nextPathItem).some((key) => key !== "parameters")) {
      paths[path] = nextPathItem;
    }
  }

  const outputPath = join(outputRoot, `${surface.name}.openapi-generator.codegen.json`);
  writeFileSync(outputPath, `${JSON.stringify(markTrailingSdkParams(pruneComponents({ ...source, paths }, surface.name === "management" ? retainedManagementSchemaRefs : [])), null, 2)}\n`);
  return outputPath;
}

function markMailboxChangesResponseUnion(operation, surface) {
  if (operation.operationId !== "mailboxGetChanges") return operation;
  const variants = operation.responses["200"].content["application/json"].schema.anyOf;
  const models = variants.map(item => item.$ref.split("/").at(-1));
  if (models.join(",") !== "MailboxChangesResponse,MailboxTypedChangesResponse") throw new Error("Unexpected mailbox changes response union");
  const type = models.map(model => `\\${surface.namespace}\\Model\\${model}`).join("|");
  const errorModels = Object.entries(operation.responses).filter(([status]) => status !== "200").map(([, response]) => response.content?.["application/json"]?.schema?.$ref?.split("/").at(-1)).filter(Boolean);
  const returnType = [type, ...new Set(errorModels.map(model => `\\${surface.namespace}\\Model\\${model}`))].join("|");
  return {
    ...operation,
    "x-sendmux-response-union-type": type,
    "x-sendmux-response-return-type": returnType,
    responses: { ...operation.responses, "200": { ...operation.responses["200"], "x-sendmux-response-union-type": type } },
  };
}

function prepareGatewayContract(document) {
  convertPatternsToPcre(document);
  const schemas = document.components?.schemas ?? {};
  const paymentError = schemas.PaymentRequired?.properties?.error;
  if (paymentError?.oneOf) {
    schemas.PaymentRequired.properties.error = flattenVariantSchema(paymentError, schemas);
  }
  const priceSchema = schemas.SearchResponse?.properties?.data?.items?.properties?.price;
  if (priceSchema?.oneOf) {
    const price = flattenVariantSchema(priceSchema, schemas);
    for (const name of ["microdollars", "suppliers"]) {
      if (price.properties[name]) price.properties[name] = { ...price.properties[name], nullable: true };
    }
    document.components.schemas.SearchResponse.properties.data.items.properties.price = price;
  }

  const execute = document.paths?.["/v1/execute"]?.post;
  if (execute) {
    execute.responses["200"].content["application/json"].schema = {
      additionalProperties: false,
      properties: {
        data: { type: "object", additionalProperties: true },
        meta: { $ref: "#/components/schemas/RequestMeta" },
        ok: { type: "boolean", enum: [true] },
        pagination: { type: "object", nullable: true, additionalProperties: true },
      },
      required: ["data", "meta", "ok"],
      type: "object",
    };
    markResponseUnion(execute, "200", ["ValidationResponse", "UsageResponse", "SupplierOrderResponse"], "Gateway execute response");
  }
  for (const operation of Object.values(document.paths ?? {}).flatMap((item) => Object.values(item))) {
    if (operation?.responses?.["429"]?.content?.["application/json"]?.schema?.oneOf) {
      const models = operation.responses["429"].content["application/json"].schema.oneOf.map((item) => item.$ref.split("/").at(-1));
      markResponseUnion(operation, "429", models, `${operation.operationId} rate-limit response`);
    }
  }
}

// PCRE has no \uXXXX escape; the generated preg_match runs in /u mode, which accepts \x{XXXX}.
function convertPatternsToPcre(node) {
  if (!node || typeof node !== "object") return;
  if (typeof node.pattern === "string") node.pattern = node.pattern.replace(/\\u([0-9a-fA-F]{4})/g, "\\x{$1}");
  for (const value of Object.values(node)) convertPatternsToPcre(value);
}

function flattenVariantSchema(schema, schemas) {
  const variants = schema.oneOf.map((item) => item.$ref ? schemas[item.$ref.split("/").at(-1)] : item);
  const properties = Object.assign({}, ...variants.map((variant) => variant.properties ?? {}));
  for (const name of ["code", "currency"]) {
    if (!properties[name]) continue;
    const values = [...new Set(variants.map((variant) => {
      const property = variant.properties?.[name];
      return property?.const ?? (property?.enum?.length === 1 ? property.enum[0] : undefined);
    }))];
    if (values.includes(undefined)) throw new Error(`Every variant must declare a const ${name}`);
    properties[name] = { type: "string", enum: values };
  }
  const requiredSets = variants.map((variant) => new Set(variant.required ?? []));
  const required = [...requiredSets[0]].filter((name) => requiredSets.every((set) => set.has(name)));
  return { type: "object", additionalProperties: false, properties, required };
}

function markResponseUnion(operation, status, models, label) {
  const response = operation.responses?.[status];
  if (!response || models.length === 0 || models.some((model) => !model)) throw new Error(`Unexpected ${label}`);
  const type = models.map((model) => `\\Qubrics\\Gateway\\Model\\${model}`).join("|");
  response["x-sendmux-response-union-type"] = type;
  if (status === "200") operation["x-sendmux-response-union-type"] = type;
  // The method's declared return type must name every model the response handler can return.
  const returnModels = Object.values(operation.responses).flatMap((item) => item["x-sendmux-response-union-type"]?.split("|")
    ?? [item.content?.["application/json"]?.schema?.$ref?.split("/").at(-1)].filter(Boolean).map((model) => `\\Qubrics\\Gateway\\Model\\${model}`));
  operation["x-sendmux-response-return-type"] = [...new Set(returnModels)].join("|");
}

function prepareAttachmentUnion(document) {
  const schemas = document.components?.schemas;
  const attachment = schemas?.Attachment;
  if (!attachment?.anyOf) {
    return;
  }

  const { anyOf, ...metadata } = attachment;
  const variants = anyOf.map((ref) => ({
    ...ref,
    model: ref.$ref.split("/").at(-1),
  }));
  const properties = {};
  for (const { model } of variants) {
    for (const [name, property] of Object.entries(schemas[model].properties)) {
      const { default: variantDefault, ...withoutDefault } = property;
      properties[name] = withoutDefault;
    }
  }

  schemas.Attachment = {
    ...metadata,
    type: "object",
    additionalProperties: false,
    properties,
    "x-sendmux-attachment-union": true,
    "x-sendmux-any-of-variants": variants,
  };
}

function prepareDeliveryGroupPrimitiveUnion(document, surface) {
  if (surface.name !== "sending") {
    return;
  }

  const deliveryGroup = document.components?.schemas?.EmailSendRequest?.properties?.delivery_group;
  const [scalar, list] = deliveryGroup?.oneOf ?? [];
  const expectedPattern = "^dgrp_[a-z0-9][a-z0-9_-]{0,122}$";
  if (
    scalar?.type !== "string"
    || scalar.pattern !== expectedPattern
    || list?.type !== "array"
    || list.items?.type !== "string"
    || list.items.pattern !== expectedPattern
    || list.minItems !== 1
    || list.maxItems !== 50
  ) {
    throw new Error("Unexpected EmailSendRequest delivery_group primitive union");
  }

  deliveryGroup["x-sendmux-primitive-union"] = true;
  deliveryGroup["x-sendmux-primitive-pattern"] = expectedPattern;
  deliveryGroup["x-sendmux-primitive-min-items"] = list.minItems;
  deliveryGroup["x-sendmux-primitive-max-items"] = list.maxItems;
}

function prepareDiscriminatorPropertyTypes(document, surface) {
  const schemas = document.components?.schemas ?? {};
  for (const [name, schema] of Object.entries(schemas)) {
    const mapping = schema.discriminator?.mapping;
    if (!mapping) continue;
    const models = [name, ...Object.values(mapping).map(ref => ref.split("/").at(-1))];
    schema["x-sendmux-discriminator-union-type"] = [...new Set(models)]
      .map(model => `\\${surface.namespace}\\Model\\${model}`).join("|");
  }
}

function markTrailingSdkParams(document) {
  for (const pathItem of Object.values(document.paths ?? {})) {
    for (const [method, operation] of Object.entries(pathItem ?? {})) {
      if (!["get", "post", "put", "patch", "delete", "head", "options"].includes(method)) {
        continue;
      }
      for (const parameter of operation.parameters ?? []) {
        if (operation?.requestBody && parameter?.name === "mailbox_id" && parameter.in === "query") {
          parameter["x-sendmux-trailing-sdk-param"] = true;
        }
        if (operation.operationId === "mailboxGetMessageAttachment" && parameter?.name === "download_token") {
          parameter["x-sendmux-after-content-type"] = true;
        }
      }
    }
  }
  return document;
}

function markBodylessSuccessResponses(operation) {
  if (!operation.responses?.["304"]) {
    return operation;
  }

  return {
    ...operation,
    responses: {
      ...operation.responses,
      304: {
        ...operation.responses["304"],
        "x-sendmux-bodyless-success": true,
      },
    },
  };
}

function pruneComponents(document, roots = []) {
  const refs = new Set(roots);
  collectRefs(document.paths, refs);

  for (const ref of refs) {
    collectTransitiveRefs(document, ref, refs);
  }

  const components = {};
  for (const ref of refs) {
    const parts = ref.split("/");
    if (parts.length !== 4 || parts[0] !== "#" || parts[1] !== "components") {
      continue;
    }

    const [, , section, encodedName] = parts;
    const name = decodeURIComponent(encodedName);
    const value = document.components?.[section]?.[name];
    if (value === undefined) {
      throw new Error(`Missing component referenced by filtered spec: ${ref}`);
    }

    components[section] ??= {};
    components[section][name] = value;
  }

  if (document.components?.securitySchemes) {
    components.securitySchemes = document.components.securitySchemes;
  }

  return { ...document, components };
}

function collectTransitiveRefs(document, ref, refs) {
  const parts = ref.split("/");
  if (parts.length !== 4 || parts[0] !== "#" || parts[1] !== "components") {
    return;
  }

  const [, , section, encodedName] = parts;
  const name = decodeURIComponent(encodedName);
  const value = document.components?.[section]?.[name];
  if (value === undefined) {
    throw new Error(`Missing component referenced by filtered spec: ${ref}`);
  }

  const before = refs.size;
  collectRefs(value, refs);
  if (refs.size !== before) {
    for (const nextRef of refs) {
      collectTransitiveRefs(document, nextRef, refs);
    }
  }
}

function collectRefs(value, refs) {
  if (Array.isArray(value)) {
    for (const child of value) {
      collectRefs(child, refs);
    }
    return;
  }

  if (!value || typeof value !== "object") {
    return;
  }

  if (typeof value.$ref === "string") {
    refs.add(value.$ref);
  }

  for (const child of Object.values(value)) {
    collectRefs(child, refs);
  }
}

function patchSerializer(surface, packageDir) {
  const serializerPath = join(packageDir, "src", "ObjectSerializer.php");
  let serializer = readFileSync(serializerPath, "utf8");
  serializer = replaceOnce(
    serializer,
    "                if (is_subclass_of($subclass, $class)) {",
    String.raw`                $mapping = defined($class . '::DISCRIMINATOR_MAPPING') ? $class::DISCRIMINATOR_MAPPING : [];
                $subclass = $mapping[$data->{$discriminator}] ?? $subclass;
                if (isset($mapping[$data->{$discriminator}]) || is_subclass_of($subclass, $class)) {`,
    serializerPath,
  );
  serializer = replaceOnce(
    serializer,
    `            return $data;
        }

        if (is_object($data)) {`,
    `            return $type !== null && preg_match('/(?:\\[\\]$|^array<[^,>]+>)\\z/', $type) ? array_values($data) : $data;
        }

        if (is_object($data)) {`,
    serializerPath,
  );
  serializer = replaceOnce(
    serializer,
    `        if (is_array($data)) {
            foreach ($data as $property => $value) {`,
    String.raw`        if (is_array($data)) {
            if ($data === [] && $type !== null && preg_match('/^(array<|map\[)/', $type)) {
                return (object) [];
            }
            foreach ($data as $property => $value) {`,
    serializerPath,
  );
  if (surface.name !== "sending") {
    writeFileSync(serializerPath, serializer);
    return;
  }

  serializer = replaceOnce(
    serializer,
    `        if (is_scalar($data) || null === $data) {
            return $data;
        }
`,
    `        if (is_scalar($data) || null === $data) {
            return $data;
        }

        if ($data instanceof \\Qubrics\\Sending\\Model\\EmailSendRequestDeliveryGroup) {
            return $data->jsonSerialize();
        }
`,
    serializerPath,
  );
  serializer = replaceOnce(
    serializer,
    `        if (null === $data) {
            return null;
        }
`,
    `        if (null === $data) {
            return null;
        }

        if (ltrim($class, '\\\\') === \\Qubrics\\Sending\\Model\\EmailSendRequestDeliveryGroup::class) {
            if (is_string($data)) {
                $decoded = json_decode($data);
                if (json_last_error() === JSON_ERROR_NONE) {
                    $data = $decoded;
                }
            }
            return new \\Qubrics\\Sending\\Model\\EmailSendRequestDeliveryGroup($data);
        }
`,
    serializerPath,
  );
  writeFileSync(serializerPath, serializer);
}

function pinMailboxEventsHost(packageDir) {
  const filePath = join(packageDir, "src", "Api", "MailboxAPIApi.php");
  const source = readFileSync(filePath, "utf8");
  const request = source.match(/public function mailboxStreamEventsRequest\([\s\S]*?\n    \}/)?.[0];
  if (!request) throw new Error(`Missing event stream request body in ${filePath}`);
  writeFileSync(filePath, replaceOnce(source, request, replaceOnce(request,
    "        $operationHost = $this->config->getHost();",
    `        $operationHost = $this->config->getHost();
        // api.qubrics.com does not serve mailbox events; the app host does.
        if (rtrim($operationHost, '/') === 'https://api.qubrics.com/v1') {
            $operationHost = 'https://app.qubrics.com/api/v1';
        }`, filePath), filePath));
}

function patchSendingUploadArguments(packageDir) {
  const filePath = join(packageDir, "src", "Api", "AttachmentsApi.php");
  let source = readFileSync(filePath, "utf8");
  let signatures = 0;
  source = source.replace(
    /public function sendingCompleteAttachmentUpload(?:WithHttpInfo|AsyncWithHttpInfo|Async|Request)?\([\s\S]*?\n    \)/g,
    (signature) => {
      signatures++;
      signature = replaceOnce(signature, "int $content_length,", "int|string $content_length,", filePath);
      signature = replaceOnce(signature, "string $upload_id,", "string|int $upload_id,", filePath);
      signature = replaceOnce(signature, "\\SplFileObject $body,", "\\SplFileObject|string $body,", filePath);
      return replaceOnce(signature, "?string $x_qubrics_upload_token =", "\\SplFileObject|string|null $x_qubrics_upload_token =", filePath);
    },
  );
  if (signatures !== 5) throw new Error(`Expected five delegated upload methods in ${filePath}, found ${signatures}`);
  const requestSignature = source.match(/public function sendingCompleteAttachmentUploadRequest\([\s\S]*?\n    \): Request\n    \{/);
  if (!requestSignature) throw new Error(`Missing delegated upload request method in ${filePath}`);
  source = replaceOnce(
    source,
    requestSignature[0],
    requestSignature[0] + String.raw`
        if ($x_qubrics_upload_token instanceof \SplFileObject && is_string($body)) {
            [$content_length, $upload_id, $body, $x_sendmux_upload_token, $contentType] = [
                $upload_id, $body, $x_qubrics_upload_token, (string) $content_length,
                $x_sendmux_upload_token ?? $contentType,
            ];
            $x_qubrics_upload_token = null;
        }
        // Reapply the original parameter types after normalising the legacy positional form.
        [$content_length, $upload_id, $body, $x_qubrics_upload_token] = (
            static fn (int $length, string $id, \SplFileObject $file, ?string $token): array => [
                $length, $id, $file, $token,
            ]
        )($content_length, $upload_id, $body, $x_qubrics_upload_token);
`,
    filePath,
  );
  const request = source.match(/public function sendingCompleteAttachmentUploadRequest\([\s\S]*?\n    \}/)?.[0];
  if (!request) throw new Error(`Missing delegated upload request body in ${filePath}`);
  source = replaceOnce(source, request, replaceOnce(request,
    "        $operationHost = $this->config->getHost();",
    String.raw`        $uploadToken = $headers['X-Qubrics-Upload-Token'] ?? $headers['X-Sendmux-Upload-Token'] ?? null;
        if ($uploadToken !== null) {
            $headers['X-Qubrics-Upload-Token'] ??= $uploadToken;
            $headers['X-Sendmux-Upload-Token'] ??= $uploadToken;
        }

        $operationHost = $this->config->getHost();
        // api.qubrics.com does not serve upload completions; the send host does.
        if (rtrim($operationHost, '/') === 'https://api.qubrics.com/v1') {
            $operationHost = 'https://smtp.qubrics.com/api/v1';
        }`, filePath), filePath);
  writeFileSync(filePath, source);
}

function replaceOnce(source, from, to, filePath) {
  if (!source.includes(from)) {
    throw new Error(`Could not find expected generated snippet in ${filePath}`);
  }
  return source.replace(from, to);
}

function writeDeprecatedModelAliases(surface, packageDir) {
  const aliases = surface.deprecatedModelAliases ?? [];
  if (aliases.length === 0) {
    return;
  }

  const modelDir = join(packageDir, "src", "Model");
  const { active, pending } = planDeprecatedModelAliases({
    aliases,
    isGenerated: (modelName) => existsSync(join(modelDir, `${modelName}.php`)),
    label: modelDir,
  });
  reportPendingAliases({ label: modelDir, pending });

  const namespace = `${surface.namespace}\\Model`;
  for (const { deprecated, replacement, removedIn } of active) {
    writeFileSync(
      join(modelDir, `${deprecated}.php`),
      `<?php

declare(strict_types=1);

// phpcs:disable PSR1.Files.SideEffects

namespace ${namespace};

/*
 * Deprecated name of ${replacement}, kept as a class alias until ${removedIn}.
 */
@trigger_error(
    '${namespace}\\${deprecated} is deprecated; use '
    . '${namespace}\\${replacement}. It will be removed in ${removedIn}.',
    E_USER_DEPRECATED
);
class_alias(${replacement}::class, __NAMESPACE__ . '\\${deprecated}');

if (false) {
    /**
     * @deprecated use ${replacement}
     */
    class ${deprecated} extends ${replacement}
    {
    }
}
`,
    );
  }
}

function writeClientFactory(surface, packageDir) {
  // The gateway runs on its own host, so the shared base URL must not redirect it.
  const isGateway = surface.name === "gateway";
  const baseUrlEnv = isGateway ? "QUBRICS_GATEWAY_BASE_URL" : "QUBRICS_BASE_URL";
  const baseUrlFallback = isGateway ? "null" : "(getenv('SENDMUX_BASE_URL') ?: null)";
  const apiDir = join(packageDir, "src", "Api");
  const apiClasses = readdirSync(apiDir)
    .filter((file) => file.endsWith(".php"))
    .map((file) => basename(file, ".php"))
    .sort();

  const useApiClasses = apiClasses.map((apiClass) => `use ${surface.namespace}\\Api\\${apiClass};`).join("\n");
  const methods = apiClasses.map((apiClass) => createApiFactoryMethod(apiClass, baseUrlEnv, baseUrlFallback)).join("\n");

  writeFileSync(
    join(packageDir, "src", "ClientFactory.php"),
    `<?php

declare(strict_types=1);

namespace ${surface.namespace};

${useApiClasses}
use GuzzleHttp\\Client;
use GuzzleHttp\\ClientInterface;
use GuzzleHttp\\HandlerStack;
use Qubrics\\Core\\ApiKeySurface;
use Qubrics\\Core\\Auth;
use Qubrics\\Core\\RetryMiddleware;
use Qubrics\\Core\\RetryOptions;

final class ClientFactory
{
    public static function configuration(?string $apiKey = null, ?string $baseUrl = null): Configuration
    {
        $qubricsApiKey = getenv('QUBRICS_API_KEY');
        $apiKey ??= $qubricsApiKey !== false && $qubricsApiKey !== ''
            ? $qubricsApiKey : (getenv('SENDMUX_API_KEY') ?: '');
        $qubricsBaseUrl = getenv('${baseUrlEnv}');
        $baseUrl ??= $qubricsBaseUrl !== false && $qubricsBaseUrl !== ''
            ? $qubricsBaseUrl : ${baseUrlFallback};
        $configuration = new Configuration();
        if ($baseUrl !== null && $baseUrl !== '') {
            $configuration->setHost($baseUrl);
        }

        /** @var Configuration $configured */
        $configured = Auth::configureBearer($configuration, $apiKey, ApiKeySurface::${surface.keySurface});
        return $configured;
    }

    /** @param string|callable(): string|null $accessToken */
    public static function httpClient(
        ?RetryOptions $retryOptions = null,
        string|callable|null $accessToken = null
    ): ClientInterface {
        $stack = HandlerStack::create();
        $stack->push(RetryMiddleware::create($retryOptions), 'sendmux_retry');
        if ($accessToken !== null) {
            $stack->push(Auth::accessTokenMiddleware($accessToken), 'sendmux_oauth');
        }

        return new Client(['handler' => $stack, 'allow_redirects' => $accessToken === null]);
    }

${methods}
}
`,
  );
}

function createApiFactoryMethod(apiClass, baseUrlEnv, baseUrlFallback) {
  return `    public static function create${apiClass}(
        ?string $apiKey = null,
        ?string $baseUrl = null,
        ?RetryOptions $retryOptions = null
    ): ${apiClass} {
        return new ${apiClass}(
            self::httpClient($retryOptions),
            self::configuration($apiKey, $baseUrl)
        );
    }

    /** @param string|callable(): string $accessToken */
    public static function create${apiClass}WithAccessToken(
        string|callable $accessToken,
        ?string $baseUrl = null,
        ?RetryOptions $retryOptions = null
    ): ${apiClass} {
        $qubricsBaseUrl = getenv('${baseUrlEnv}');
        $baseUrl ??= $qubricsBaseUrl !== false && $qubricsBaseUrl !== ''
            ? $qubricsBaseUrl : ${baseUrlFallback};
        $configuration = new Configuration();
        if ($baseUrl !== null && $baseUrl !== '') {
            $configuration->setHost($baseUrl);
        }

        return new ${apiClass}(
            self::httpClient($retryOptions, $accessToken),
            $configuration
        );
    }
`;
}

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, encoding: "utf8", stdio: "inherit" });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed with exit code ${result.status}`);
  }
}

function formatGeneratedPhp() {
  ensurePhpCodeSniffer();

  const result = spawnSync(
    "vendor/bin/phpcbf",
    ["-d", "memory_limit=512M", "--standard=phpcs.xml", ...generatedSourceDirs],
    { cwd: root, encoding: "utf8", stdio: "inherit" },
  );

  if (result.status !== 0) {
    console.log("PHPCBF completed with generated-code leftovers; PHPCS enforces the accepted ruleset.");
  }
}

function ensurePhpCodeSniffer() {
  if (existsSync(join(root, "vendor", "bin", "phpcbf"))) {
    return;
  }

  const composer = existsSync(join(root, "composer.phar")) ? ["php", "composer.phar"] : ["composer"];
  const [command, ...args] = composer;
  run(command, [...args, "install", "--no-interaction", "--no-progress"]);
}
