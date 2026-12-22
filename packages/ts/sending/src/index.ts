import {
  configureGeneratedClient,
  type SurfaceClientConfig,
} from "@qubrics/core";

import {
  createClient,
  type Client,
} from "./generated/client/index.js";
import { client as defaultClient } from "./generated/client.gen.js";
import { sendingCompleteAttachmentUpload as completeUpload, type Options } from "./generated/sdk.gen.js";
import type { SendingCompleteAttachmentUploadData } from "./generated/types.gen.js";

export * from "./generated/sdk.gen.js";
export type { Client as SendingClient } from "./generated/client/index.js";

const DEFAULT_BASE_URL = "https://api.qubrics.com/v1";
// api.qubrics.com does not serve upload completions; the send host does.
const UPLOAD_BASE_URL = "https://smtp.qubrics.com/api/v1";

/**
 * Complete attachment upload
 *
 * Upload the exact binary bytes for a previously-created attachment upload URL. This operation uses the short-lived upload token header returned by POST /emails/attachment-uploads, not a Qubrics API key. Clients on the default base URL send it to `https://smtp.qubrics.com/api/v1`; an explicit base URL is kept.
 */
export const sendingCompleteAttachmentUpload = <ThrowOnError extends boolean = false>(
  options: Options<SendingCompleteAttachmentUploadData, ThrowOnError>,
) => {
  const baseUrl = options.baseUrl ?? (options.client ?? defaultClient).getConfig().baseUrl;
  return completeUpload<ThrowOnError>(
    typeof baseUrl === "string" && baseUrl.replace(/\/+$/, "") === DEFAULT_BASE_URL
      ? { ...options, baseUrl: UPLOAD_BASE_URL }
      : options,
  );
};

export function createSendingClient(config: SurfaceClientConfig): Client {
  const client = createClient({ baseUrl: config.baseUrl ?? DEFAULT_BASE_URL });
  return configureGeneratedClient(client, config, "sending");
}

export const configureSending = createSendingClient;
