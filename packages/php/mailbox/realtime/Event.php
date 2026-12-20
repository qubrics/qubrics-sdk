<?php

declare(strict_types=1);

namespace Qubrics\Mailbox\Realtime;

use Qubrics\Mailbox\Model\MailboxRealtimeEvent;

/** An event for a subscribed mailbox. `id` is the same on the SSE stream and on webhooks; deduplicate on it. */
final class Event
{
    public function __construct(
        public readonly string $id,
        public readonly string $eventType,
        public readonly MailboxRealtimeEvent $data,
    ) {
    }
}
