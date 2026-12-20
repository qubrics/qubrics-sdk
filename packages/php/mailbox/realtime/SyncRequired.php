<?php

declare(strict_types=1);

namespace Qubrics\Mailbox\Realtime;

/** Missed events cannot be replayed. Call `GET /mailbox/changes` to catch up; live events carry on. */
final class SyncRequired
{
}
