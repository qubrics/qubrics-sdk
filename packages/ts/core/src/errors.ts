import type { ApiError, GeneratedErrorInterceptor } from "./types.js";
import { isRetryableStatus } from "./retry.js";

export class QubricsApiError extends Error {
  readonly body: ApiError | undefined;
  readonly code: string;
  readonly requestId: string | undefined;
  readonly response: Response | undefined;
  readonly retryable: boolean;
  readonly status: number | undefined;

  constructor({
    body,
    cause,
    message,
    response,
  }: {
    body?: ApiError | undefined;
    cause?: unknown;
    message?: string;
    response?: Response | undefined;
  }) {
    super(message ?? body?.error.message ?? response?.statusText ?? "Qubrics API request failed", { cause });
    this.name = "QubricsApiError";
    this.body = body;
    this.code = body?.error.code ?? "request_failed";
    this.requestId = body?.meta.request_id;
    this.response = response;
    this.retryable = body?.error.retryable ?? isRetryableStatus(response?.status);
    this.status = response?.status;
  }
}

/** @deprecated Use QubricsApiError. */
export const SendmuxApiError = QubricsApiError;
/** @deprecated Use QubricsApiError. */
export type SendmuxApiError = QubricsApiError;

export function mapApiError(error: unknown, response?: Response): QubricsApiError {
  if (error instanceof QubricsApiError) {
    return error;
  }

  if (isApiError(error)) {
    return new QubricsApiError({ body: error, cause: error, response });
  }

  return new QubricsApiError({ cause: error, response });
}

export function createErrorInterceptor(): GeneratedErrorInterceptor {
  return (error: unknown, response?: Response) => mapApiError(error, response);
}

function isApiError(value: unknown): value is ApiError {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as ApiError;
  return (
    candidate.ok === false &&
    typeof candidate.error?.code === "string" &&
    typeof candidate.error.message === "string" &&
    typeof candidate.error.retryable === "boolean" &&
    typeof candidate.meta?.request_id === "string"
  );
}
