<?php

declare(strict_types=1);

namespace Qubrics\Mailbox\Realtime;

use Closure;
use Exception;
use Generator;
use IteratorAggregate;
use Qubrics\Mailbox\Model\MailboxRealtimeEvent;
use Qubrics\Mailbox\ObjectSerializer;
use RuntimeException;
use WebSocket\Client;
use WebSocket\Exception\BadUriException;
use WebSocket\Exception\ExceptionInterface;
use WebSocket\Exception\HandshakeException;
use WebSocket\Message\Close;
use WebSocket\Message\Text;
use WebSocket\Middleware\CloseHandler;
use WebSocket\Middleware\PingResponder;

/**
 * Live mailbox events over one WebSocket, as a blocking iterator.
 *
 * Yields Subscribed, Event, SyncRequired and SubscriptionError frames. Reconnects by itself with
 * jittered backoff and resubscribes with the last event id seen, so missed events are replayed;
 * a SyncRequired means they could not be, and the caller catches up with `GET /mailbox/changes`.
 * Throws RealtimeException when the credential expired or was revoked, or the upgrade is refused
 * with a client error such as 401 or 403. Call close() to stop.
 *
 * @implements IteratorAggregate<int, Event|Subscribed|SyncRequired|SubscriptionError>
 */
final class EventStream implements IteratorAggregate
{
    public const DEFAULT_URL = 'wss://app.qubrics.com/api/v1/mailbox/events';
    public const CLOSE_PROTOCOL_ERROR = 1002;
    public const CLOSE_MESSAGE_TOO_BIG = 1009;
    public const CLOSE_SERVICE_RESTARTING = 1012;
    public const CLOSE_CREDENTIAL_REVOKED = 4001;
    public const CLOSE_SLOW_CLIENT = 4008;

    private const BACKOFF_BASE_SECONDS = 0.5;
    private const BACKOFF_MAX_SECONDS = 30.0;
    // The server pings every 30 seconds; two missed pings mean the connection is gone.
    private const RECEIVE_TIMEOUT_SECONDS = 60;

    private ?Client $client = null;
    private bool $closed = false;
    private int $attempt = 0;
    private Closure $sleep;

    /**
     * @param list<string>|null $mailboxIds Null follows every mailbox the credential can read.
     * @param list<string>|null $eventTypes Null receives every event type.
     * @param (Closure(float): void)|null $sleep
     */
    public function __construct(
        private readonly string $token,
        private ?array $mailboxIds = null,
        private ?array $eventTypes = null,
        private ?string $lastEventId = null,
        private readonly string $url = self::DEFAULT_URL,
        ?Closure $sleep = null,
    ) {
        $this->sleep = $sleep ?? static function (float $seconds): void {
            usleep((int) ($seconds * 1_000_000));
        };
    }

    /** @return Generator<int, Event|Subscribed|SyncRequired|SubscriptionError> */
    public function getIterator(): Generator
    {
        while ($this->isOpen()) {
            try {
                $client = $this->connect();
                while ($this->isOpen()) {
                    $message = $client->receive();
                    if ($message instanceof Close) {
                        $this->afterClose($message->getCloseStatus(), $message->getContent());
                        break;
                    }
                    $frame = $message instanceof Text ? $this->parse($message->getContent()) : null;
                    if ($frame instanceof Event) {
                        // Progress, not a mere `subscribed`, resets the backoff, so a server that keeps
                        // closing right after subscribe still sees the delay grow.
                        $this->attempt = 0;
                        $this->lastEventId = $frame->id;
                    }
                    if ($frame !== null) {
                        yield $frame;
                    }
                }
            } catch (HandshakeException $exception) {
                $this->afterRefusal($exception);
            } catch (BadUriException $exception) {
                $this->closed = true;
                throw new RealtimeException("Invalid events URL {$this->url}");
            } catch (ExceptionInterface | RuntimeException $exception) {
                if ($exception instanceof RealtimeException) {
                    throw $exception;
                }
                if ($this->isOpen()) {
                    $this->backoff();
                }
            } finally {
                $this->disconnect();
            }
        }
    }

    /**
     * Replace the subscription whole. Takes effect on the open connection and on every reconnect.
     *
     * @param list<string>|null $mailboxIds
     * @param list<string>|null $eventTypes
     */
    public function subscribe(?array $mailboxIds = null, ?array $eventTypes = null): void
    {
        $this->mailboxIds = $mailboxIds;
        $this->eventTypes = $eventTypes;
        // A dropped connection is not sent to: the next reconnect subscribes with the new values and resumes.
        try {
            if ($this->client?->isConnected() === true) {
                $this->client->text($this->subscribeFrame(resume: false));
            }
        } catch (ExceptionInterface | RuntimeException) {
            // The receive loop sees the broken connection and reconnects.
        }
    }

    public function close(): void
    {
        $this->closed = true;
        try {
            if ($this->client?->isConnected() === true) {
                $this->client->close();
            }
        } catch (ExceptionInterface | RuntimeException) {
            // The connection is already gone.
        }
        $this->disconnect();
    }

    public function lastEventId(): ?string
    {
        return $this->lastEventId;
    }

    /** A method, not a property read, because close() can run between two yields. */
    private function isOpen(): bool
    {
        return !$this->closed;
    }

    private function connect(): Client
    {
        $client = new Client($this->url);
        $client
            ->setTimeout(self::RECEIVE_TIMEOUT_SECONDS)
            ->addHeader('Authorization', "Bearer {$this->token}")
            ->addMiddleware(new CloseHandler())
            ->addMiddleware(new PingResponder());
        $this->client = $client;
        $client->connect();
        $client->text($this->subscribeFrame(resume: true));
        return $client;
    }

    private function disconnect(): void
    {
        $client = $this->client;
        $this->client = null;
        try {
            $client?->disconnect();
        } catch (ExceptionInterface | RuntimeException) {
            // Nothing left to release.
        }
    }

    private function subscribeFrame(bool $resume): string
    {
        $frame = ['type' => 'subscribe'];
        if ($this->mailboxIds !== null) {
            $frame['mailbox_ids'] = $this->mailboxIds;
        }
        if ($this->eventTypes !== null) {
            $frame['event_types'] = $this->eventTypes;
        }
        if ($resume && $this->lastEventId !== null) {
            $frame['last_event_id'] = $this->lastEventId;
        }
        return json_encode($frame, JSON_THROW_ON_ERROR);
    }

    private function parse(string $content): Event|Subscribed|SyncRequired|SubscriptionError|null
    {
        $frame = json_decode($content);
        if (!is_object($frame) || !isset($frame->type) || !is_string($frame->type)) {
            return null;
        }
        $strings = static fn (mixed $value): array => is_array($value)
            ? array_values(array_filter($value, 'is_string'))
            : [];
        return match ($frame->type) {
            'event' => $this->event($frame),
            'subscribed' => new Subscribed(
                mailboxIds: $strings($frame->mailbox_ids ?? null),
                eventTypes: $strings($frame->event_types ?? null),
                allMailboxes: ($frame->all_mailboxes ?? false) === true,
            ),
            'sync_required' => new SyncRequired(),
            'error' => new SubscriptionError(
                code: is_string($frame->code ?? null) ? $frame->code : '',
                message: is_string($frame->message ?? null) ? $frame->message : '',
            ),
            // A frame type added after this SDK was released.
            default => null,
        };
    }

    private function event(object $frame): ?Event
    {
        $id = $frame->id ?? null;
        $eventType = $frame->event_type ?? null;
        try {
            $data = ObjectSerializer::deserialize($frame->data ?? null, MailboxRealtimeEvent::class);
        } catch (Exception) {
            // A payload this SDK version cannot read is skipped, not fatal to the stream.
            return null;
        }
        if (!is_string($id) || !is_string($eventType) || !$data instanceof MailboxRealtimeEvent) {
            return null;
        }
        return new Event($id, $eventType, $data);
    }

    private function afterClose(int|null $code, string $reason): void
    {
        if ($this->closed || $code === self::CLOSE_SERVICE_RESTARTING) {
            return;
        }
        $final = [self::CLOSE_CREDENTIAL_REVOKED, self::CLOSE_PROTOCOL_ERROR, self::CLOSE_MESSAGE_TOO_BIG];
        if (in_array($code, $final, true)) {
            $this->closed = true;
            throw new RealtimeException(
                "The server closed the connection with code {$code}: {$reason}",
                closeCode: $code,
            );
        }
        $this->backoff();
    }

    private function afterRefusal(HandshakeException $exception): void
    {
        $response = $exception->getResponse();
        $status = $response?->getStatusCode();
        // 401, 403 and other client errors repeat on every attempt; 408 and 429 are worth retrying.
        if ($status !== null && $status >= 400 && $status < 500 && $status !== 408 && $status !== 429) {
            $this->closed = true;
            throw new RealtimeException("The server refused the connection with HTTP {$status}", httpStatus: $status);
        }
        $retryAfter = $response?->getHeaderLine('Retry-After') ?? '';
        if ($status === 429 && ctype_digit($retryAfter)) {
            ($this->sleep)((float) $retryAfter);
            return;
        }
        $this->backoff();
    }

    /** Full jitter: a random delay up to the capped exponential step. */
    private function backoff(): void
    {
        $step = min(self::BACKOFF_MAX_SECONDS, self::BACKOFF_BASE_SECONDS * 2 ** $this->attempt);
        $this->attempt++;
        ($this->sleep)($step * random_int(0, 1000) / 1000);
    }
}
