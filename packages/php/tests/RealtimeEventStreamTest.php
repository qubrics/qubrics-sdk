<?php

declare(strict_types=1);

namespace Qubrics\Tests;

use PHPUnit\Framework\TestCase;
use Qubrics\Mailbox\Model\MailboxRealtimeEvent;
use Qubrics\Mailbox\Realtime\Event;
use Qubrics\Mailbox\Realtime\EventStream;
use Qubrics\Mailbox\Realtime\RealtimeException;
use Qubrics\Mailbox\Realtime\Subscribed;
use Qubrics\Mailbox\Realtime\SubscriptionError;
use Qubrics\Mailbox\Realtime\SyncRequired;

final class RealtimeEventStreamTest extends TestCase
{
    /** @var resource|null */
    private $server = null;
    private string $log = '';
    private string $url = '';
    /** @var list<float> */
    private array $sleeps = [];

    protected function tearDown(): void
    {
        if (is_resource($this->server)) {
            proc_terminate($this->server);
            proc_close($this->server);
        }
        foreach ([$this->log, $this->log . '.ready'] as $file) {
            if ($this->log !== '' && file_exists($file)) {
                unlink($file);
            }
        }
    }

    public function testSubscribesYieldsTypedEventsReplacesAndCloses(): void
    {
        $stream = $this->stream('subscribe', ['mailboxIds' => ['mbx_1'], 'eventTypes' => ['message.received']]);
        $frames = [];
        foreach ($stream as $frame) {
            $frames[] = $frame;
            if ($frame instanceof Event && $frame->id === 'evt_1') {
                $stream->subscribe(mailboxIds: ['mbx_2']);
            }
            if ($frame instanceof Event && $frame->id === 'evt_2') {
                $stream->close();
            }
        }

        self::assertInstanceOf(Subscribed::class, $frames[0]);
        self::assertSame(['mbx_1'], $frames[0]->mailboxIds);
        self::assertFalse($frames[0]->allMailboxes);
        self::assertInstanceOf(Event::class, $frames[1]);
        self::assertSame('message.received', $frames[1]->eventType);
        self::assertInstanceOf(MailboxRealtimeEvent::class, $frames[1]->data);
        self::assertSame('mbx_1', $frames[1]->data->getMailboxId());
        self::assertInstanceOf(Subscribed::class, $frames[2]);
        self::assertSame(['mbx_2'], $frames[2]->mailboxIds);
        self::assertInstanceOf(Event::class, $frames[3]);
        self::assertSame('mbx_2', $frames[3]->data->getMailboxId());
        self::assertCount(4, $frames);

        $log = $this->logLines();
        self::assertSame('Bearer mbx_key_test', $log[0]['authorization']);
        self::assertSame(
            ['type' => 'subscribe', 'mailbox_ids' => ['mbx_1'], 'event_types' => ['message.received']],
            $log[1]['frame'],
        );
        // A replace on the open connection names the whole new subscription; only a reconnect resumes.
        self::assertSame(['type' => 'subscribe', 'mailbox_ids' => ['mbx_2']], $log[2]['frame']);
        self::assertSame([], $this->sleeps);
    }

    public function testErrorFrameIsYieldedAndTheStreamStaysOpen(): void
    {
        $stream = $this->stream('error', ['mailboxIds' => ['mbx_x']]);
        foreach ($stream as $frame) {
            self::assertInstanceOf(SubscriptionError::class, $frame);
            self::assertSame('mailbox_not_readable', $frame->code);
            self::assertSame('The credential cannot read mbx_x.', $frame->message);
            $stream->close();
        }
        self::assertSame(['type' => 'subscribe', 'mailbox_ids' => ['mbx_x']], $this->logLines()[1]['frame']);
    }

    public function testResumesAfterSlowClientAndRestartAndStopsOnRevokedCredential(): void
    {
        $stream = $this->stream('resume', []);
        [$frames, $stopped] = $this->collect($stream);

        self::assertInstanceOf(RealtimeException::class, $stopped, 'A revoked credential ends the stream');
        self::assertSame(4001, $stopped->closeCode);
        self::assertSame(
            [Subscribed::class, Event::class, Subscribed::class, Event::class, Subscribed::class, SyncRequired::class],
            array_map(static fn (object $frame): string => $frame::class, $frames),
        );
        self::assertInstanceOf(Subscribed::class, $frames[0]);
        self::assertTrue($frames[0]->allMailboxes);
        self::assertInstanceOf(Event::class, $frames[3]);
        self::assertSame('evt_2', $frames[3]->id);
        self::assertSame('evt_2', $stream->lastEventId());

        $subscribes = array_values(array_filter(
            $this->logLines(),
            static fn (array $line): bool => isset($line['frame']),
        ));
        self::assertSame(['type' => 'subscribe'], $subscribes[0]['frame']);
        self::assertSame(['type' => 'subscribe', 'last_event_id' => 'evt_1'], $subscribes[1]['frame']);
        self::assertSame(['type' => 'subscribe', 'last_event_id' => 'evt_2'], $subscribes[2]['frame']);
        // One jittered backoff after the slow-client close; none after the restart close.
        self::assertCount(1, $this->sleeps);
        self::assertGreaterThanOrEqual(0.0, $this->sleeps[0]);
        self::assertLessThanOrEqual(0.5, $this->sleeps[0]);
    }

    /** @return array{list<object>, ?RealtimeException} */
    private function collect(EventStream $stream): array
    {
        $frames = [];
        try {
            foreach ($stream as $frame) {
                $frames[] = $frame;
            }
        } catch (RealtimeException $exception) {
            return [$frames, $exception];
        }
        return [$frames, null];
    }

    /** @param array{mailboxIds?: list<string>, eventTypes?: list<string>} $subscription */
    private function stream(string $scenario, array $subscription): EventStream
    {
        $probe = stream_socket_server('tcp://127.0.0.1:0');
        self::assertNotFalse($probe);
        $address = (string) stream_socket_get_name($probe, false);
        $port = (int) substr($address, strrpos($address, ':') + 1);
        fclose($probe);

        $this->log = (string) tempnam(sys_get_temp_dir(), 'qubrics-realtime-');
        $this->server = proc_open(
            [PHP_BINARY, __DIR__ . '/Fixtures/realtime-server.php', (string) $port, $scenario, $this->log],
            [],
            $pipes,
        ) ?: null;
        $deadline = microtime(true) + 5;
        while (!file_exists($this->log . '.ready') && microtime(true) < $deadline) {
            usleep(20_000);
        }
        self::assertFileExists($this->log . '.ready', 'The fake server did not start listening');
        $this->url = "ws://127.0.0.1:{$port}/api/v1/mailbox/events";

        return new EventStream(
            token: 'mbx_key_test',
            mailboxIds: $subscription['mailboxIds'] ?? null,
            eventTypes: $subscription['eventTypes'] ?? null,
            url: $this->url,
            sleep: function (float $seconds): void {
                $this->sleeps[] = $seconds;
            },
        );
    }

    /** @return list<array<mixed>> */
    private function logLines(): array
    {
        $lines = array_filter(explode("\n", (string) file_get_contents($this->log)));
        return array_values(array_map(
            static fn (string $line): array => (array) json_decode($line, true, flags: JSON_THROW_ON_ERROR),
            $lines,
        ));
    }
}
