<?php

declare(strict_types=1);

namespace Qubrics\Mailbox\Realtime;

use RuntimeException;

/**
 * The stream stopped and will not reconnect: the credential expired or was revoked (close code 4001),
 * the connection broke the protocol (1002, 1009), the URL is invalid, or the upgrade was refused with
 * a client error other than 408 or 429 (401 and 403 included).
 */
final class RealtimeException extends RuntimeException
{
    public function __construct(
        string $message,
        public readonly ?int $closeCode = null,
        public readonly ?int $httpStatus = null,
    ) {
        parent::__construct($message);
    }
}
