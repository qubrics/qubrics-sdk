<?php

declare(strict_types=1);

namespace Qubrics\Tests;

use Composer\InstalledVersions;
use PHPUnit\Framework\TestCase;
use Qubrics\Core\ApiKeySurface;
use Qubrics\Core\Auth;
use Qubrics\Core\QubricsApiError;
use Qubrics\Mailbox\ClientFactory as MailboxFactory;
use Qubrics\Management\ClientFactory as ManagementFactory;
use Qubrics\Management\Model\WebhookEventData;
use Qubrics\Sending\ClientFactory as SendingFactory;
use Qubrics\Sdk\Sdk;

final class QubricsPackagesTest extends TestCase
{
    public function testComposerLoadsRenamedPackagesAndDefaults(): void
    {
        foreach (['core', 'sending', 'mailbox', 'management', 'sdk'] as $package) {
            self::assertTrue(InstalledVersions::isInstalled('qubrics/' . $package));
        }

        self::assertSame('3.0.0', Sdk::VERSION);
        self::assertTrue(class_exists(QubricsApiError::class));
        Auth::assertApiKeySurface('smx_root_test', ApiKeySurface::Root);
        $baseUrls = [
            'QUBRICS_BASE_URL' => getenv('QUBRICS_BASE_URL'),
            'SENDMUX_BASE_URL' => getenv('SENDMUX_BASE_URL'),
        ];
        try {
            foreach ($baseUrls as $name => $_) {
                putenv($name);
            }
            self::assertSame(
                'https://smtp.qubrics.com/api/v1',
                SendingFactory::configuration('smx_mbx_test')->getHost()
            );
            self::assertSame(
                'https://api.qubrics.com/v1',
                MailboxFactory::configuration('smx_mbx_test')->getHost()
            );
            self::assertSame(
                'https://api.qubrics.com/v1',
                ManagementFactory::configuration('smx_root_test')->getHost()
            );
            self::assertSame(
                'https://app.qubrics.com/api/v1',
                MailboxFactory::configuration('smx_mbx_test', 'https://app.qubrics.com/api/v1')->getHost()
            );
        } finally {
            foreach ($baseUrls as $name => $value) {
                putenv($value === false ? $name : "$name=$value");
            }
        }
    }

    public function testMailboxAndSendingClientsAcceptIntegrationKeys(): void
    {
        self::assertSame('smx_int_test', MailboxFactory::configuration('smx_int_test')->getAccessToken());
        self::assertSame('smx_int_test', SendingFactory::configuration('smx_int_test')->getAccessToken());
        $mailboxRequest = MailboxFactory::createMailboxAPIApi('smx_int_test')->mailboxGetConnectionRequest();
        self::assertSame('Bearer smx_int_test', $mailboxRequest->getHeaderLine('Authorization'));
        $sendingRequest = SendingFactory::createMetaApi('smx_int_test')->sendingGetConnectionRequest();
        self::assertSame('Bearer smx_int_test', $sendingRequest->getHeaderLine('Authorization'));
        foreach ([ApiKeySurface::Mailbox, ApiKeySurface::Sending] as $surface) {
            try {
                Auth::assertApiKeySurface('smx_root_test', $surface);
                self::fail('Root key accepted on the ' . $surface->value . ' surface');
            } catch (\InvalidArgumentException $error) {
                self::assertStringContainsString('received a root API key', $error->getMessage());
            }
        }
    }

    public function testBothMessageIdContractsSurviveNamespaceRename(): void
    {
        $data = new WebhookEventData(['sendmux_message_id' => 'legacy', 'qubrics_message_id' => 'current']);

        self::assertSame('legacy', $data->getSendmuxMessageId());
        self::assertSame('current', $data->getQubricsMessageId());
        self::assertSame('sendmux_message_id', WebhookEventData::attributeMap()['sendmux_message_id']);
        self::assertSame('qubrics_message_id', WebhookEventData::attributeMap()['qubrics_message_id']);
    }
}
