import { EVENTS_BASE_URL, isDefaultBaseUrl } from "./events-host.js";
import { client as defaultClient } from "./generated/client.gen.js";
import {
  mailboxStreamEvents as streamEvents,
  type Options,
} from "./generated/sdk.gen.js";
import type {
  MailboxRealtimeEvent,
  MailboxStreamEventsData,
  MailboxStreamEventsResponse,
} from "./generated/types.gen.js";

export type StreamMailboxEventsOptions<ThrowOnError extends boolean = false> = Options<
  MailboxStreamEventsData,
  ThrowOnError,
  MailboxStreamEventsResponse
>;

/**
 * Stream mailbox events
 *
 * Streams bounded rich mailbox events for connected clients. Each received-message event includes subject, participants, preview, attachment metadata, and a capped body snapshot; use the message endpoints for full content or attachment bytes. Clients on the default base URL connect to `https://app.qubrics.com/api/v1`; an explicit base URL is kept.
 */
export const mailboxStreamEvents = <ThrowOnError extends boolean = false>(
  options?: StreamMailboxEventsOptions<ThrowOnError>,
) => {
  const baseUrl = options?.baseUrl ?? (options?.client ?? defaultClient).getConfig().baseUrl;
  return streamEvents<ThrowOnError>(isDefaultBaseUrl(baseUrl) ? { ...options, baseUrl: EVENTS_BASE_URL } : options);
};

export async function* streamMailboxEvents<ThrowOnError extends boolean = false>(
  options?: StreamMailboxEventsOptions<ThrowOnError>,
): AsyncGenerator<MailboxRealtimeEvent, void, unknown> {
  const { stream } = await mailboxStreamEvents(options);
  for await (const event of stream) {
    yield event as MailboxRealtimeEvent;
  }
}
