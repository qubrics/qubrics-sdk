<?php

declare(strict_types=1);

namespace Qubrics\Mailbox\Realtime;

/** The server accepted a `subscribe`. `allMailboxes` is true when no mailbox ids were named. */
final class Subscribed
{
    /**
     * @param list<string> $mailboxIds
     * @param list<string> $eventTypes
     */
    public function __construct(
        public readonly array $mailboxIds,
        public readonly array $eventTypes,
        public readonly bool $allMailboxes,
    ) {
    }
}
