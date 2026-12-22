import { authToken, type SurfaceClientConfig } from "@qubrics/core";

import { EVENTS_BASE_URL, isDefaultBaseUrl } from "./events-host.js";
import type { MailboxRealtimeEvent, MailboxRealtimeMessage } from "./generated/types.gen.js";

// Checked against asyncapi-mailbox-events.json by scripts/test-mailbox-socket.mjs.
export const MAILBOX_EVENT_TYPES = [
  "message.received",
  "message.received.spam",
  "message.delivered",
  "message.bounced",
  "message.complained",
  "message.rejected",
  "message.delivery_delayed",
  "mailbox.changed",
  "message.sent",
] as const;
export const MAILBOX_EVENTS_ERROR_CODES = [
  "invalid_message",
  "unknown_event_type",
  "too_many_mailboxes",
  "mailbox_not_readable",
  "mailbox_not_active",
  "authentication_required",
  "service_unavailable",
] as const;
export const MAILBOX_EVENTS_CLOSE_CODES = {
  protocolError: 1002,
  messageTooBig: 1009,
  serviceRestarting: 1012,
  credentialExpiredOrRevoked: 4001,
  slowClient: 4008,
} as const;

export type MailboxEventType = (typeof MAILBOX_EVENT_TYPES)[number];
export type MailboxEventsErrorCode = (typeof MAILBOX_EVENTS_ERROR_CODES)[number];

export type MailboxChangeType = "messages" | "folders" | "threads" | "submissions" | "identities" | "quotas";

/** `data` of `mailbox.changed`: the resource types that changed and their new state. */
export interface MailboxChangedEventData {
  mailbox_id: string;
  types: MailboxChangeType[];
  states: Partial<Record<MailboxChangeType, string>>;
  changed_at: string;
}

/** `data` of `message.sent`: the provider accepted the message for these recipients. */
export interface MailboxMessageSentEventData {
  mailbox_id: string;
  message_id: string | null;
  sender: string | null;
  recipients: string[];
  occurred_at: string;
}

/** `data` of the delivery outcomes: the same object the webhook body carries. */
export interface MailboxDeliveryOutcomeEventData {
  message_id: string | null;
  message_id_kind: "provider" | "rfc5322" | null;
  /** Legacy name of `qubrics_message_id`. */
  sendmux_message_id: string | null;
  qubrics_message_id: string | null;
  sender: string | null;
  recipients: string[];
  mailbox_id: string | null;
  bounce_type: "Permanent" | "Transient" | "Undetermined" | null;
  bounce_subtype: string | null;
  complaint_type: string | null;
  complaint_subtype: string | null;
  reject_reason: string | null;
  delay_type: string | null;
  delay_expires_at: string | null;
  is_spam: boolean | null;
  message: MailboxRealtimeMessage | null;
  webhook_id: string | null;
}

/** Types whose `data` is not a `MailboxRealtimeEvent`. */
export interface MailboxEventDataByType {
  "mailbox.changed": MailboxChangedEventData;
  "message.sent": MailboxMessageSentEventData;
  "message.delivered": MailboxDeliveryOutcomeEventData;
  "message.bounced": MailboxDeliveryOutcomeEventData;
  "message.complained": MailboxDeliveryOutcomeEventData;
  "message.rejected": MailboxDeliveryOutcomeEventData;
  "message.delivery_delayed": MailboxDeliveryOutcomeEventData;
}

export type MailboxEventFrame = {
  [T in MailboxEventType]: {
    type: "event";
    id: string;
    event_type: T;
    data: T extends keyof MailboxEventDataByType ? MailboxEventDataByType[T] : MailboxRealtimeEvent;
  };
}[MailboxEventType];

export type MailboxSubscribedFrame = {
  type: "subscribed";
  event_types: MailboxEventType[];
} & ({ mailbox_ids: string[] } | { all_mailboxes: true });

export interface MailboxSyncRequiredFrame {
  type: "sync_required";
}

export interface MailboxEventsErrorFrame {
  type: "error";
  code: MailboxEventsErrorCode;
  message: string;
}

export type MailboxEventsFrame =
  | MailboxEventFrame
  | MailboxSubscribedFrame
  | MailboxSyncRequiredFrame
  | MailboxEventsErrorFrame;

export interface MailboxEventsSubscription {
  /** Mailboxes to follow. Leave it out to follow every mailbox the credential can read. */
  mailboxIds?: string[];
  /** Event types to receive. Leave it out to receive every type. */
  eventTypes?: MailboxEventType[];
}

export interface ConnectMailboxEventsOptions
  extends Pick<SurfaceClientConfig, "apiKey" | "accessToken" | "baseUrl">, MailboxEventsSubscription {
  /** Resume after this event id on the first connect. Reconnects resume from the last event seen. */
  lastEventId?: string;
  reconnect?: { initialDelayMs?: number; maxDelayMs?: number };
}

export interface MailboxEventsConnection extends AsyncIterable<MailboxEventsFrame> {
  /** Replace the subscription whole. Reconnects keep the latest one. */
  subscribe(subscription: MailboxEventsSubscription): void;
  close(): void;
}

/** The server closed the connection and reconnecting would not help. */
export class MailboxEventsClosedError extends Error {
  readonly code: number;
  readonly reason: string;

  constructor(code: number, reason: string) {
    super(`Mailbox events connection closed (${code}${reason ? `: ${reason}` : ""})`);
    this.name = "MailboxEventsClosedError";
    this.code = code;
    this.reason = reason;
  }
}

const MAX_FAILED_OPENS = 5;
const STOP_CODES = new Set<number>([
  MAILBOX_EVENTS_CLOSE_CODES.protocolError,
  MAILBOX_EVENTS_CLOSE_CODES.messageTooBig,
  MAILBOX_EVENTS_CLOSE_CODES.credentialExpiredOrRevoked,
]);

type Item =
  | { kind: "open"; socket: WebSocket }
  | { kind: "frame"; socket: WebSocket; frame: MailboxEventsFrame }
  | { kind: "close"; socket: WebSocket; code: number; reason: string }
  | { kind: "end" };

/**
 * Open the mailbox events WebSocket (Node.js 22+). Reconnects with jittered backoff and
 * `last_event_id`, at once after a service restart, and throws `MailboxEventsClosedError`
 * when the credential is expired or revoked.
 */
export function connectMailboxEvents(options: ConnectMailboxEventsOptions = {}): MailboxEventsConnection {
  if (typeof WebSocket === "undefined") {
    throw new Error("connectMailboxEvents needs Node.js 22 or later (a global WebSocket).");
  }
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
  const credentials = options.apiKey === undefined && options.accessToken === undefined
    ? { apiKey: env.QUBRICS_API_KEY || env.SENDMUX_API_KEY, accessToken: env.QUBRICS_ACCESS_TOKEN || env.SENDMUX_ACCESS_TOKEN }
    : { apiKey: options.apiKey, accessToken: options.accessToken };
  const bearer = authToken({
    ...(credentials.apiKey ? { apiKey: credentials.apiKey } : {}),
    ...(credentials.accessToken ? { accessToken: credentials.accessToken } : {}),
    apiKeyKind: "mailbox",
  });
  const baseUrl = options.baseUrl ?? (env.QUBRICS_BASE_URL || env.SENDMUX_BASE_URL || EVENTS_BASE_URL);
  const url = socketUrl(isDefaultBaseUrl(baseUrl) ? EVENTS_BASE_URL : baseUrl);
  const initialDelayMs = options.reconnect?.initialDelayMs ?? 500;
  const maxDelayMs = options.reconnect?.maxDelayMs ?? 30_000;

  let subscription: MailboxEventsSubscription = { mailboxIds: options.mailboxIds, eventTypes: options.eventTypes };
  let lastEventId = options.lastEventId;
  let socket: WebSocket | undefined;
  let closed = false;
  const items: Item[] = [];
  let wake: (() => void) | undefined;
  let cancelSleep: (() => void) | undefined;

  const push = (item: Item) => {
    items.push(item);
    wake?.();
    wake = undefined;
  };
  const take = async (): Promise<Item> => {
    while (items.length === 0) {
      await new Promise<void>((resolve) => {
        wake = resolve;
      });
    }
    return items.shift() as Item;
  };
  const subscribeFrame = (withLastEventId: boolean) => JSON.stringify({
    type: "subscribe",
    ...(subscription.mailboxIds ? { mailbox_ids: subscription.mailboxIds } : {}),
    ...(subscription.eventTypes ? { event_types: subscription.eventTypes } : {}),
    ...(withLastEventId && lastEventId ? { last_event_id: lastEventId } : {}),
  });

  const open = (token: string): WebSocket => {
    // Node's WebSocket takes handshake headers in its init object; browsers are not supported.
    const init = { headers: { Authorization: `Bearer ${token}` } } as unknown as string[];
    const next = new WebSocket(url, init);
    let didOpen = false;
    // Node 22 fires only `error`, never `close`, when the upgrade is refused.
    next.addEventListener("error", () => {
      if (!didOpen) {
        push({ kind: "close", socket: next, code: 1006, reason: "connection failed" });
      }
    });
    next.addEventListener("open", () => {
      didOpen = true;
      next.send(subscribeFrame(true));
      push({ kind: "open", socket: next });
    });
    next.addEventListener("message", (event) => {
      let frame: MailboxEventsFrame;
      try {
        frame = JSON.parse(String(event.data)) as MailboxEventsFrame;
      } catch {
        next.close(1000);
        push({ kind: "close", socket: next, code: MAILBOX_EVENTS_CLOSE_CODES.protocolError, reason: "invalid frame from server" });
        return;
      }
      push({ kind: "frame", socket: next, frame });
    });
    next.addEventListener("close", (event) => {
      push({ kind: "close", socket: next, code: event.code, reason: event.reason });
    });
    return next;
  };

  async function* frames(): AsyncGenerator<MailboxEventsFrame, void, unknown> {
    let attempt = 0;
    let failedOpens = 0;
    try {
      while (!closed) {
        socket = open(await bearer());
        let opened = false;
        let close: { code: number; reason: string } | undefined;
        while (!close) {
          const item = await take();
          if (item.kind === "end") {
            return;
          }
          if (item.socket !== socket) {
            continue;
          }
          if (item.kind === "open") {
            opened = true;
            failedOpens = 0;
          } else if (item.kind === "frame") {
            if (item.frame.type === "event") {
              lastEventId = item.frame.id;
            } else if (item.frame.type === "subscribed") {
              attempt = 0;
            }
            yield item.frame;
          } else {
            close = item;
          }
        }
        if (closed) {
          return;
        }
        // A refused upgrade (401, 403, 429, 503) or a network failure never opens; the status is not visible here.
        failedOpens = opened ? 0 : failedOpens + 1;
        if (failedOpens >= MAX_FAILED_OPENS || STOP_CODES.has(close.code)) {
          throw new MailboxEventsClosedError(close.code, close.reason || "connection refused");
        }
        const restart = close.code === MAILBOX_EVENTS_CLOSE_CODES.serviceRestarting && attempt === 0;
        const delayMs = restart ? 0 : Math.random() * Math.min(maxDelayMs, initialDelayMs * 2 ** attempt);
        attempt += 1;
        await new Promise<void>((resolve) => {
          const timer = setTimeout(resolve, delayMs);
          cancelSleep = () => {
            clearTimeout(timer);
            resolve();
          };
        });
        cancelSleep = undefined;
      }
    } finally {
      closed = true;
      socket?.close(1000);
    }
  }

  const iterator = frames();
  return {
    [Symbol.asyncIterator]: () => iterator,
    subscribe(next) {
      subscription = next;
      if (socket?.readyState === WebSocket.OPEN) {
        socket.send(subscribeFrame(false));
      }
    },
    close() {
      closed = true;
      socket?.close(1000);
      cancelSleep?.();
      push({ kind: "end" });
    },
  };
}

function socketUrl(baseUrl: string): string {
  let end = baseUrl.length;
  while (end > 0 && baseUrl[end - 1] === "/") {
    end -= 1;
  }
  const url = new URL(`${baseUrl.slice(0, end)}/mailbox/events`);
  url.protocol = url.protocol === "http:" ? "ws:" : "wss:";
  return url.toString();
}
