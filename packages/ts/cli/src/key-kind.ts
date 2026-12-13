export type ApiKeyKind = "integration" | "mailbox" | "root";
export type RequiredApiKeyKind = "any" | "mailbox" | "none" | "root" | "sending";

export function inferApiKeyKind(apiKey: string): ApiKeyKind {
  if (apiKey.startsWith("smx_root_")) {
    return "root";
  }

  if (apiKey.startsWith("smx_int_")) {
    return "integration";
  }

  if (apiKey.startsWith("smx_mbx_")) {
    return "mailbox";
  }

  if (apiKey.startsWith("smx_agent_")) {
    return "mailbox";
  }

  throw new Error("Qubrics API keys must start with smx_root_, smx_int_, smx_mbx_, or smx_agent_");
}

export function isApiKeyCompatibleWithKind(apiKey: string, expectedKind: RequiredApiKeyKind): boolean {
  if (expectedKind === "none") {
    return true;
  }

  if (expectedKind === "sending") {
    return apiKey.startsWith("smx_mbx_") || apiKey.startsWith("smx_agent_") || apiKey.startsWith("smx_int_");
  }

  const actual = inferApiKeyKind(apiKey);
  return expectedKind === "any" || actual === expectedKind || actual === "integration";
}

export function apiKeyKindLabel(kind: RequiredApiKeyKind | ApiKeyKind): string {
  if (kind === "none") {
    return "no";
  }
  return kind === "sending" ? "sending" : kind;
}

export function maskApiKey(apiKey: string): string {
  if (apiKey.length <= 16) {
    return "********";
  }

  return `${apiKey.slice(0, 9)}...${apiKey.slice(-4)}`;
}
