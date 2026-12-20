<?php

/**
 * Local fake of the mailbox events socket for RealtimeEventStreamTest.
 * Usage: php realtime-server.php <port> <scenario> <log-file>
 * Logs the Authorization header and every client text frame, one JSON line each,
 * and touches <log-file>.ready once it listens.
 */

declare(strict_types=1);

use Psr\Http\Message\RequestInterface;
use WebSocket\Connection;
use WebSocket\Message\Message;
use WebSocket\Middleware\CloseHandler;
use WebSocket\Middleware\PingResponder;
use WebSocket\Server;

require dirname(__DIR__, 4) . '/vendor/autoload.php';

$args = is_array($_SERVER['argv'] ?? null) ? array_values($_SERVER['argv']) : [];
$arg = static fn (int $index): string => is_string($args[$index] ?? null) ? $args[$index] : '';
$port = (int) $arg(1);
$scenario = $arg(2);
$log = $arg(3);
$connections = 0;

/** @param array<string, mixed> $line */
$record = static function (array $line) use ($log): void {
    file_put_contents($log, json_encode($line, JSON_THROW_ON_ERROR) . "\n", FILE_APPEND);
};

/** @param array<string, mixed> $frame */
$send = static function (Connection $connection, array $frame): void {
    $connection->text(json_encode($frame, JSON_THROW_ON_ERROR));
};

/** @return array<string, mixed> */
$event = static fn (string $id, string $mailboxId): array => [
    'type' => 'event',
    'id' => $id,
    'event_type' => 'message.received',
    'data' => [
        'event_type' => 'message.received',
        'is_spam' => false,
        'mailbox_id' => $mailboxId,
        'message' => null,
        'message_id' => 'msg_' . $id,
        'message_id_kind' => 'jmap',
        'occurred_at' => '2026-12-20T00:00:00Z',
        'recipients' => ['agent@example.com'],
        'sender' => 'person@example.com',
        'team_public_id' => 'team_1',
    ],
];

/**
 * Echo the subscription back, as the server grants it.
 * @param array<mixed> $subscribe
 * @return array<string, mixed>
 */
$subscribed = static function (array $subscribe): array {
    $eventTypes = $subscribe['event_types'] ?? ['message.received'];
    return isset($subscribe['mailbox_ids'])
        ? ['type' => 'subscribed', 'mailbox_ids' => $subscribe['mailbox_ids'], 'event_types' => $eventTypes]
        : ['type' => 'subscribed', 'all_mailboxes' => true, 'event_types' => $eventTypes];
};

$onSubscribe = static function (
    Connection $connection,
    array $frame,
    int $index
) use (
    $scenario,
    $send,
    $event,
    $subscribed,
): void {
    $mailboxIds = $frame['mailbox_ids'] ?? null;
    $mailboxId = is_array($mailboxIds) && is_string($mailboxIds[0] ?? null) ? $mailboxIds[0] : 'mbx_all';
    if ($scenario === 'error') {
        $send($connection, [
            'type' => 'error',
            'code' => 'mailbox_not_readable',
            'message' => 'The credential cannot read mbx_x.',
        ]);
        return;
    }
    $send($connection, $subscribed($frame));
    if ($scenario === 'subscribe') {
        // The first subscribe names mbx_1; the replace names mbx_2.
        $send($connection, $event($mailboxId === 'mbx_1' ? 'evt_1' : 'evt_2', $mailboxId));
        return;
    }
    // Scenario 'resume': slow-client close, then restart close, then revoked credential.
    $send($connection, match ($index) {
        1 => $event('evt_1', 'mbx_1'),
        2 => $event('evt_2', 'mbx_1'),
        default => ['type' => 'sync_required'],
    });
    $connection->close(...match ($index) {
        1 => [4008, 'slow client'],
        2 => [1012, 'service restarting'],
        default => [4001, 'credential revoked'],
    });
};

$server = new Server($port);
// Short select timeout so onTick (the readiness signal) fires at once.
$server->setTimeout(0.05);
$server
    ->addMiddleware(new CloseHandler())
    ->addMiddleware(new PingResponder())
    ->onTick(static function () use ($log): void {
        if (!file_exists($log . '.ready')) {
            touch($log . '.ready');
        }
    })
    ->onHandshake(static function (
        Server $server,
        Connection $connection,
        RequestInterface $request
    ) use (
        &$connections,
        $record,
    ): void {
        $connections++;
        $record(['connection' => $connections, 'authorization' => $request->getHeaderLine('Authorization')]);
    })
    ->onText(static function (
        Server $server,
        Connection $connection,
        Message $message
    ) use (
        &$connections,
        $record,
        $onSubscribe,
    ): void {
        $frame = json_decode($message->getContent(), true, flags: JSON_THROW_ON_ERROR);
        $frame = is_array($frame) ? $frame : [];
        $record(['connection' => $connections, 'frame' => $frame]);
        $onSubscribe($connection, $frame, $connections);
    })
    ->start();
