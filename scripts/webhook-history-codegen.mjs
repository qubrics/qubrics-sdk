const typedPayloads = { "mailbox.changed": "MailboxChangedWebhookEventPayload", "message.sent": "MessageSentWebhookEventPayload" };

export const retainedManagementSchemaRefs = [
  "#/components/schemas/WebhookEventPayload",
  ...Object.values(typedPayloads).map((name) => `#/components/schemas/${name}`),
];

export function preserveWebhookHistory(document, { exposeKnownLabels = false } = {}) {
  const schemas = document.components.schemas;
  schemas.WebhookDeliveryPayload.properties.payload = { type: "object", additionalProperties: true };

  // Keep the published one-member WebhookEventPayload; the typed payloads ship as standalone models.
  // ponytail: the typed union waits for the next planned management major (qubrics#1302).
  const mail = "#/components/schemas/MailWebhookEventPayload";
  const payload = schemas.WebhookEventPayload;
  if (payload.oneOf?.some(({ $ref }) => $ref !== mail)) {
    payload.oneOf = [{ $ref: mail }];
    for (const type of Object.keys(typedPayloads)) payload.discriminator.mapping[type] = mail;
    const typeEnum = schemas.MailWebhookEventPayload.properties.type.enum;
    typeEnum.splice(typeEnum.indexOf("message.received.spam") + 1, 0, ...Object.keys(typedPayloads).filter((type) => !typeEnum.includes(type)));
  }

  // Stored deliveries and subscriptions can contain labels outside the current write API.
  for (const name of ["WebhookSubscription", "WebhookSubscriptionWithSecret", "WebhookDeliveryAttempt", "WebhookDeliveryPayload"]) {
    const properties = schemas[name].properties;
    const property = properties.event_type ?? properties.event_types;
    if (exposeKnownLabels) {
      property["x-sendmux-open-label"] = true;
    } else {
      delete (property.items ?? property).enum;
    }
  }
}
