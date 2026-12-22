export const DEFAULT_BASE_URL = "https://api.qubrics.com/v1";
// api.qubrics.com does not serve mailbox events; the app host does.
export const EVENTS_BASE_URL = "https://app.qubrics.com/api/v1";

export function isDefaultBaseUrl(baseUrl: unknown): boolean {
  return baseUrl === DEFAULT_BASE_URL || baseUrl === `${DEFAULT_BASE_URL}/`;
}
