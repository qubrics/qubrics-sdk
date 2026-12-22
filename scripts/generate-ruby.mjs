import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { spawnSync } from "node:child_process";
import { planDeprecatedModelAliases, reportPendingAliases } from "./deprecated-model-aliases.mjs";
import { preserveWebhookHistory, retainedManagementSchemaRefs } from "./webhook-history-codegen.mjs";

const root = process.cwd();
const outputRoot = join(root, ".tmp", "ruby-codegen");
const templateDir = join(root, "codegen", "templates", "ruby");

const surfaces = [
  {
    name: "gateway",
    moduleName: "Gateway",
    gemName: "qubrics-gateway",
    generatedGemName: "qubrics_gateway_generated",
    spec: ".codegen/openapi-gateway.openapi-generator.codegen.json",
    tags: null,
    keySurface: "ROOT",
    defaultBaseUrl: "https://api.qubrics.com",
    modelNameMappings: [],
  },
  {
    name: "sending",
    moduleName: "Sending",
    gemName: "qubrics-sending",
    generatedGemName: "qubrics_sending_generated",
    spec: ".codegen/openapi-sending.openapi-generator.codegen.json",
    tags: ["Attachments", "Emails", "Meta"],
    keySurface: "SENDING",
    defaultBaseUrl: "https://api.qubrics.com/v1",
    modelNameMappings: [],
  },
  {
    name: "mailbox",
    moduleName: "Mailbox",
    gemName: "qubrics-mailbox",
    generatedGemName: "qubrics_mailbox_generated",
    spec: ".codegen/openapi-app.openapi-generator.codegen.json",
    tags: ["Mailbox API"],
    keySurface: "MAILBOX",
    defaultBaseUrl: "https://api.qubrics.com/v1",
    modelNameMappings: ["ApiError=ApiErrorResponse"],
    // Generated constants dropped by a schema regeneration that still resolve, as deprecated constants,
    // until the next planned major. An entry may land ahead of the regeneration that drops its
    // class: the alias is written once the name has left the generated requires
    // (scripts/deprecated-model-aliases.mjs). Remove an entry when that major ships.
    deprecatedModelAliases: [
      { deprecated: "MailboxFolderDeletedResponseAllOfData", replacement: "MailboxDraftDeleteResponseAllOfData" },
      { deprecated: "MailboxRealtimeMessageAllOfBody", replacement: "MailboxRealtimeMessageBody" },
      // Dropped once the API publishes nullable references as anyOf: [{ $ref }, { type: "null" }].
      { deprecated: "MailboxMessageContentResponseAllOfData", replacement: "MailboxMessageContent" },
      { deprecated: "MailboxRawBodyResponseAllOfData", replacement: "MailboxRawBody" },
      { deprecated: "MailboxSubmissionEnvelopeRcptToInner", replacement: "MailboxSubmissionEnvelopeAddress" },
      { deprecated: "MailboxThreadContentResponseAllOfData", replacement: "MailboxMessageContent" },
    ],
  },
  {
    name: "management",
    moduleName: "Management",
    gemName: "qubrics-management",
    generatedGemName: "qubrics_management_generated",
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
    keySurface: "ROOT",
    defaultBaseUrl: "https://api.qubrics.com/v1",
    modelNameMappings: ["ApiError=ApiErrorResponse"],
    // Dropped once the API publishes nullable references as anyOf: [{ $ref }, { type: "null" }].
    deprecatedModelAliases: [
      { deprecated: "MailboxAppPasswordResultCredential", replacement: "MailboxCredential" },
      { deprecated: "ProviderCreateBodyQuotasPerDayAnyOf", replacement: "ProviderQuotaRange" },
    ],
  },
];

run("pnpm", ["normalize:codegen"]);
rmSync(outputRoot, { force: true, recursive: true });
mkdirSync(outputRoot, { recursive: true });

for (const surface of surfaces) {
  const packageDir = join(root, "packages", "ruby", surface.name);
  const generatedRoot = join(outputRoot, surface.name);
  const inputSpec = writeFilteredSpec(surface);

  const generatorArgs = [
    "openapi-generator-cli",
    "generate",
    "-g",
    "ruby",
    "-i",
    inputSpec,
    "-o",
    generatedRoot,
    "-t",
    templateDir,
    ...(surface.name === "gateway" ? ["--skip-validate-spec"] : []),
    `--additional-properties=${[
      `gemName=${surface.generatedGemName}`,
      `moduleName=Qubrics::${surface.moduleName}::Generated`,
      "gemVersion=1.0.0",
      "gemLicense=MIT",
      "gemHomepage=https://github.com/qubrics/qubrics-sdk",
      "hideGenerationTimestamp=true",
      "library=faraday",
      "enumUnknownDefaultCase=true",
      "disallowAdditionalPropertiesIfNotPresent=false",
    ].join(",")}`,
    "--global-property=models,supportingFiles,apis,apiTests=false,modelTests=false,apiDocs=false,modelDocs=false",
  ];
  if (surface.modelNameMappings.length > 0) {
    generatorArgs.push("--model-name-mappings", surface.modelNameMappings.join(","));
  }

  run("pnpm", generatorArgs);

  rmSync(join(packageDir, "lib", `${surface.generatedGemName}.rb`), { force: true });
  rmSync(join(packageDir, "lib", surface.generatedGemName), { force: true, recursive: true });
  cpSync(join(generatedRoot, "lib", `${surface.generatedGemName}.rb`), join(packageDir, "lib", `${surface.generatedGemName}.rb`));
  cpSync(join(generatedRoot, "lib", surface.generatedGemName), join(packageDir, "lib", surface.generatedGemName), {
    recursive: true,
  });
  patchGeneratedApiClientHeaders(join(packageDir, "lib", surface.generatedGemName, "api_client.rb"));
  patchGeneratedModelTimestamps(join(packageDir, "lib", surface.generatedGemName, "api_model_base.rb"));
  if (surface.name === "gateway") patchGeneratedGatewayModelBase(join(packageDir, "lib", surface.generatedGemName, "api_model_base.rb"));
  if (surface.name === "sending") {
    patchGeneratedSendingUploadArguments(
      join(packageDir, "lib", surface.generatedGemName, "api", "attachments_api.rb"),
    );
  }
  if (surface.name === "management") {
    patchGeneratedManagementCostUsageTimestamps(
      join(packageDir, "lib", surface.generatedGemName, "api", "mailboxes_api.rb"),
    );
    patchGeneratedManagementMailboxEmailAnchors(
      join(packageDir, "lib", surface.generatedGemName, "models", "management_create_mailbox_request.rb"),
    );
  }
  writeDeprecatedModelAliases(surface, join(packageDir, "lib", `${surface.generatedGemName}.rb`));
  stripTrailingWhitespace(join(packageDir, "lib", `${surface.generatedGemName}.rb`));
  stripTrailingWhitespace(join(packageDir, "lib", surface.generatedGemName));
  writeSurfaceClient(surface, packageDir);
}

function patchGeneratedGatewayModelBase(modelPath) {
  const source = readFileSync(modelPath, "utf8");
  const expected = "value.compact.map { |v| _to_hash(v) }";
  if (!source.includes(expected)) throw new Error(`Missing generated array serializer in ${modelPath}`);
  writeFileSync(modelPath, source.replace(expected, "value.map { |v| _to_hash(v) }"));
}

console.log("Generated Ruby SDK packages");

function writeFilteredSpec(surface) {
  const source = JSON.parse(readFileSync(join(root, surface.spec), "utf8"));
  if (surface.name === "management") preserveWebhookHistory(source);
  source.info.title = source.info.title.replaceAll("Sendmux", "Qubrics");
  source.info.description = source.info.description?.replaceAll("Sendmux", "Qubrics") ?? "";
  prepareNilSafeValidation(source, surface);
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
        nextPathItem[method] = operation;
      }
    }

    if (Object.keys(nextPathItem).some((key) => key !== "parameters")) {
      paths[path] = nextPathItem;
    }
  }

  const outputPath = join(outputRoot, `${surface.name}.openapi-generator.codegen.json`);
  writeFileSync(outputPath, `${JSON.stringify(pruneComponents({ ...source, paths, servers: [{ url: surface.defaultBaseUrl }] }, surface.name === "management" ? retainedManagementSchemaRefs : []), null, 2)}\n`);
  return outputPath;
}

function prepareNilSafeValidation(document, surface) {
  if (surface.name !== "management") {
    return;
  }

  const nullableConstraints = {
    DeliveryLogItem: ["accepted_recipient_count", "delivery_group", "recipient_count", "rejected_recipient_count"],
    DeliveryLogDetail: ["accepted_recipient_count", "delivery_group", "recipient_count", "rejected_recipient_count", "recipients"],
    SharedAmazonSesLimit: ["daily_limit", "threshold_usage"],
    SharedAmazonSesLimitRequest: ["approved_daily_limit"],
  };
  for (const [schemaName, propertyNames] of Object.entries(nullableConstraints)) {
    for (const propertyName of propertyNames) {
      const property = document.components?.schemas?.[schemaName]?.properties?.[propertyName];
      const hasConstraint = ["maximum", "minimum", "maxItems", "minItems"].some((key) => key in (property ?? {}));
      if (property?.nullable !== true || !hasConstraint) {
        throw new Error(`Unexpected nullable constraint for ${schemaName}.${propertyName}`);
      }
      property["x-sendmux-nil-safe-validation"] = true;
    }
  }

  const variables = document.components?.schemas?.ProviderItem?.properties?.variables;
  if (variables?.$ref !== "#/components/schemas/ProviderVariables") {
    throw new Error("Unexpected ProviderItem.variables schema");
  }
  const providerVariables = document.components?.schemas?.ProviderVariables;
  if (providerVariables?.type !== "object" || providerVariables.maxProperties !== 50) {
    throw new Error("Unexpected ProviderVariables schema");
  }
  document.components.schemas.ProviderItem.properties.variables = {
    ...structuredClone(providerVariables),
    "x-sendmux-nil-safe-validation": true,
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

function writeSurfaceClient(surface, packageDir) {
  // The gateway runs on its own host, so the shared base URL must not redirect it.
  const isGateway = surface.name === "gateway";
  const baseUrlEnv = isGateway ? "QUBRICS_GATEWAY_BASE_URL" : "QUBRICS_BASE_URL";
  const baseUrlFallback = isGateway ? "DEFAULT_BASE_URL" : "ENV.fetch('SENDMUX_BASE_URL', DEFAULT_BASE_URL)";
  const apiDir = join(packageDir, "lib", surface.generatedGemName, "api");
  const apiClasses = readdirSync(apiDir)
    .filter((file) => file.endsWith(".rb"))
    .map((file) => apiClassName(join(apiDir, file), basename(file, ".rb")))
    .sort();

  // api.qubrics.com does not serve upload completions (the send host does) or mailbox events (the app host does).
  const pin = {
    sending: { constant: "UPLOAD_BASE_URL", host: "https://smtp.qubrics.com/api/v1", operation: "AttachmentsApi.sending_complete_attachment_upload" },
    mailbox: { constant: "EVENTS_BASE_URL", host: "https://app.qubrics.com/api/v1", operation: "MailboxAPIApi.mailbox_stream_events" },
  }[surface.name];
  const pinnedHost = pin ? `      def build_request_url(path, opts = {})
        url = super
        return url unless opts[:operation] == :'${pin.operation}'

        url.sub(%r{\\A#{Regexp.escape(DEFAULT_BASE_URL)}/}, "#{${pin.constant}}/")
      end

` : "";
  const accessors = apiClasses.map((apiClass) => createAccessor(apiClass)).join("\n\n");

  writeFileSync(
    join(packageDir, "lib", "qubrics", surface.name, "client.rb"),
    `# frozen_string_literal: true

module Qubrics
  module ${surface.moduleName}
    DEFAULT_BASE_URL = '${surface.defaultBaseUrl}'
${pin ? `    ${pin.constant} = '${pin.host}'\n    private_constant :${pin.constant}\n` : ""}
    class ApiClient < Generated::ApiClient
${pinnedHost}      def update_params_for_auth!(header_params, query_params, auth_names)
        auth_names = Array(auth_names)
        if !auth_names.empty? && (auth_names - %w[UploadTokenQubrics UploadTokenSendmux]).empty?
          apply_upload_token_auth!(header_params)
          return
        end
        return super unless config.access_token_getter && !auth_names.empty?

        header_params['Authorization'] = "Bearer #{config.access_token_with_refresh}"
      end

      def call_api(...)
        super
      rescue Generated::ApiError => e
        raise Qubrics::Core::ErrorMapper.map(e)
      end

      private

      def apply_upload_token_auth!(header_params)
        upload_headers = %w[X-Qubrics-Upload-Token X-Sendmux-Upload-Token]
        return if upload_headers.any? { |header| header_params[header] || header_params[header.to_sym] }

        upload_headers.each do |header|
          token = config.api_key_with_prefix(header)
          next if token.nil? || token.empty?

          header_params[header] = token
          break
        end
      end
    end

    class Client
      attr_reader :api_client, :configuration

      def initialize(api_key: nil, access_token: nil, base_url: nil, retry_options: nil)
        qubrics_base_url = ENV.fetch('${baseUrlEnv}', nil)
        qubrics_base_url = nil if qubrics_base_url&.empty?
        @configuration = Qubrics::Core::Auth.configure_bearer(
          Generated::Configuration.new,
          api_key,
          Qubrics::Core::ApiKeySurface::${surface.keySurface},
          base_url: base_url || qubrics_base_url || ${baseUrlFallback},
          access_token: access_token
        )
        Qubrics::Core::Retry.configure(@configuration, retry_options)
        @api_client = ApiClient.new(@configuration)
      end

${indent(accessors, 6)}
    end
  end
end
`,
  );
}

function createAccessor(apiClass) {
  const method = apiClass.replace(/Api$/, "").replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
  return `def ${method}
  @${method} ||= Generated::${apiClass}.new(@api_client)
end`;
}

function apiClassName(path, fallback) {
  const source = readFileSync(path, "utf8");
  const match = source.match(/class\s+([A-Za-z0-9_]+)\b/);
  return match ? match[1] : toPascal(fallback);
}

function indent(value, spaces) {
  const prefix = " ".repeat(spaces);
  return value
    .split("\n")
    .map((line) => (line ? `${prefix}${line}` : line))
    .join("\n");
}

function toPascal(value) {
  return value
    .split("_")
    .map((part) => `${part.slice(0, 1).toUpperCase()}${part.slice(1)}`)
    .join("");
}

function stripTrailingWhitespace(path) {
  const stats = statSync(path);
  if (stats.isDirectory()) {
    for (const entry of readdirSync(path)) {
      stripTrailingWhitespace(join(path, entry));
    }
    return;
  }

  if (!path.endsWith(".rb")) {
    return;
  }

  const source = readFileSync(path, "utf8");
  const stripped = source.replace(/[ \t]+$/gm, "");
  if (stripped !== source) {
    writeFileSync(path, stripped);
  }
}

function writeDeprecatedModelAliases(surface, entryPath) {
  const aliases = surface.deprecatedModelAliases ?? [];
  if (aliases.length === 0) {
    return;
  }

  const generated = readFileSync(entryPath, "utf8");
  const { active, pending } = planDeprecatedModelAliases({
    aliases,
    isGenerated: (modelName) => generated.includes(modelRequireLine(surface, modelName)),
    label: entryPath,
  });
  reportPendingAliases({ label: entryPath, pending });
  if (active.length === 0) {
    return;
  }

  const constants = active
    .map(
      ({ deprecated, replacement }) => `  ${deprecated} = ${replacement}
  deprecate_constant :${deprecated}`,
    )
    .join("\n");
  writeFileSync(
    entryPath,
    `${generated.trimEnd()}

module Qubrics::${surface.moduleName}::Generated
  # Deprecated model constants kept as aliases of their replacements until the next major release.
${constants}
end
`,
  );
}

function modelRequireLine(surface, modelName) {
  const fileName = modelName.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
  return `require '${surface.generatedGemName}/models/${fileName}'\n`;
}

function patchGeneratedApiClientHeaders(apiClientPath) {
  const source = readFileSync(apiClientPath, "utf8");
  const headerAssignment = "      request.headers = header_params\n      request.body = req_body\n";
  const patchedHeaderAssignment = "      request.headers = stringify_header_params(header_params)\n      request.body = req_body\n";
  if (!source.includes(headerAssignment)) {
    throw new Error(`Could not find generated Ruby header assignment in ${apiClientPath}`);
  }

  const methodInsertionPoint = "    # Builds the HTTP request body\n";
  const stringifyMethod = `    def stringify_header_params(header_params)
      header_params.each_with_object({}) do |(key, value), result|
        result[key] = value.nil? ? value : value.to_s
      end
    end

`;
  if (!source.includes(methodInsertionPoint)) {
    throw new Error(`Could not find generated Ruby request body method in ${apiClientPath}`);
  }

  writeFileSync(
    apiClientPath,
    source.replace(headerAssignment, patchedHeaderAssignment).replace(methodInsertionPoint, stringifyMethod + methodInsertionPoint),
  );
}

function patchGeneratedSendingUploadArguments(apiPath) {
  let source = readFileSync(apiPath, "utf8");
  const signatures = /def sending_complete_attachment_upload(?:_with_http_info)?\(content_length, upload_id, body, opts = \{\}\)/g;
  if ((source.match(signatures) ?? []).length !== 2) {
    throw new Error(`Expected both generated Ruby delegated-upload methods in ${apiPath}`);
  }
  source = source.replace(signatures, (signature) => signature.replace("opts = {})", "opts = {}, legacy_opts = nil)"));
  const delegate = "sending_complete_attachment_upload_with_http_info(content_length, upload_id, body, opts)";
  if (!source.includes(delegate)) {
    throw new Error(`Could not find generated Ruby delegated-upload call in ${apiPath}`);
  }
  source = source.replace(delegate, delegate.replace("body, opts)", "body, opts, legacy_opts)"));
  const signature = "    def sending_complete_attachment_upload_with_http_info(content_length, upload_id, body, opts = {}, legacy_opts = nil)\n";
  const normalisation = `      if !opts.is_a?(Hash) || !legacy_opts.nil?
        content_length, upload_id, body, opts = upload_id, body, opts,
                                               (legacy_opts || {}).merge(x_sendmux_upload_token: content_length)
      end
`;
  writeFileSync(apiPath, source.replace(signature, signature + normalisation));
}

function patchGeneratedManagementMailboxEmailAnchors(modelPath) {
  const source = readFileSync(modelPath, "utf8");
  const anchoredPattern = /Regexp\.new\(\/\^((?:\\.|[^\\/\n])*)\$\/\)/g;
  const matches = source.match(anchoredPattern) ?? [];
  if (matches.length !== 3) {
    throw new Error(`Expected three anchored email validators in ${modelPath}; found ${matches.length}`);
  }

  writeFileSync(
    modelPath,
    source.replace(anchoredPattern, (_match, body) => `Regexp.new(/\\A${body}\\z/)`),
  );
}

function patchGeneratedModelTimestamps(modelPath) {
  const source = readFileSync(modelPath, "utf8");
  const insertionPoint = "      elsif value.respond_to? :to_hash\n";
  if (!source.includes(insertionPoint)) {
    throw new Error(`Could not find generated Ruby model serializer in ${modelPath}`);
  }
  const timeSerializer = `      elsif value.is_a?(Time)
        if (value.subsec * 1_000_000_000).denominator != 1
          raise ArgumentError, "Timestamps must use at most nanosecond precision"
        end
        value = value.getutc
        precision = value.nsec.zero? ? 0 : 9 - value.nsec.to_s[/0*\\z/].length
        value.iso8601(precision)
`;
  writeFileSync(modelPath, source.replace(insertionPoint, timeSerializer + insertionPoint));
}

function patchGeneratedManagementCostUsageTimestamps(apiPath) {
  const source = readFileSync(apiPath, "utf8");
  const queryAssignment = "      query_params[:'start'] = start\n      query_params[:'end'] = _end\n";
  if (!source.includes(queryAssignment)) {
    throw new Error(`Could not find generated Ruby cost-usage query parameters in ${apiPath}`);
  }
  const timestampQueries = `      [['start', start], ['end', _end]].each do |name, value|
        if value.is_a?(Time) && (value.subsec * 1000).denominator != 1
          raise ArgumentError, "#{name} must use at most millisecond precision"
        end
      end
      query_params[:'start'] = start.is_a?(Time) ? start.getutc.iso8601(3) : start
      query_params[:'end'] = _end.is_a?(Time) ? _end.getutc.iso8601(3) : _end
`;
  writeFileSync(apiPath, source.replace(queryAssignment, timestampQueries));
}

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, encoding: "utf8", stdio: "inherit" });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed with exit code ${result.status}`);
  }
}
