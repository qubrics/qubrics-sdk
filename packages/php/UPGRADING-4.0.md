# Upgrade the PHP packages to 4.0

`qubrics/mailbox`, `qubrics/management` and `qubrics/sdk` move to 4.0.0.
`qubrics/core` and `qubrics/sending` stay on 3.x and need no code changes.

## What changed

- Mailbox removes the calendar operations: `mailboxListCalendars()`,
  `mailboxGetCalendar()`, `mailboxCreateCalendar()`, `mailboxDeleteCalendar()`,
  `mailboxListCalendarEvents()`, `mailboxGetCalendarEvent()`,
  `mailboxCreateCalendarEvent()`, `mailboxUpdateCalendarEvent()`,
  `mailboxDeleteCalendarEvent()` and `mailboxGetCalendarEventChanges()`, with
  their `MailboxCalendar*`, `CreateCalendarBody`, `CreateCalendarEventBody` and
  `PatchCalendarEventBody` models.
- Management removes `CalendarWebhookEventPayload` and
  `CalendarWebhookEventData`. Use `MailWebhookEventPayload` for webhook
  fixtures.
- Mailbox and Management default to `https://api.qubrics.com/v1`. If you set a
  custom host on `Configuration`, it still applies.

## Upgrade your application

1. Remove calls to the calendar operations and references to the removed
   classes.
2. Update your requirements:

   ```bash
   composer require qubrics/sdk:^4.0 --with-all-dependencies
   ```

   If you install packages directly:

   ```bash
   composer require qubrics/mailbox:^4.0 qubrics/management:^4.0 --with-all-dependencies
   ```

3. To use `smx_int_` integration keys, make sure Composer resolves
   `qubrics/core` 3.1.0 or newer.
