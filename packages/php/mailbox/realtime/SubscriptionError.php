<?php

declare(strict_types=1);

namespace Qubrics\Mailbox\Realtime;

/** The server refused a `subscribe`. The earlier subscription stays in force. */
final class SubscriptionError
{
    public function __construct(
        public readonly string $code,
        public readonly string $message,
    ) {
    }
}
