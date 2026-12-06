<?php

declare(strict_types=1);

require dirname(__DIR__) . '/vendor/autoload.php';

use Composer\InstalledVersions;
use Qubrics\Gateway\ClientFactory;
use Qubrics\Gateway\Configuration;
use Qubrics\Gateway\Model\ValidateEmailRequest;

$expect = static function (bool $condition, string $message): void {
    if (!$condition) {
        throw new RuntimeException($message);
    }
};

$configuration = new Configuration();
$expect($configuration->getHost() === 'https://api.qubrics.com', 'Gateway defaults to the Qubrics host');
$expect($configuration->getUserAgent() === 'OpenAPI-Generator/1.0.0/PHP', 'User agent identifies version 1.0.0');
$expect(InstalledVersions::isInstalled('qubrics/gateway'), 'Composer installs Qubrics Gateway');
$expect(InstalledVersions::isInstalled('qubrics/core'), 'Composer installs Qubrics core');

$api = ClientFactory::createDefaultApi('smx_root_fixture');
$request = $api->validateEmailRequest(
    new ValidateEmailRequest(['email' => 'fixture@example.com', 'waterfall' => false]),
    'idempotency.fixture'
);
$expect((string) $request->getUri() === 'https://api.qubrics.com/v1/enrichment/validate-email', 'Validation uses the Gateway URL');
$expect($request->getHeaderLine('Authorization') === 'Bearer smx_root_fixture', 'Root keys authenticate Gateway requests');
$expect($request->getHeaderLine('Idempotency-Key') === 'idempotency.fixture', 'Idempotency keys reach Gateway requests');

echo "Qubrics Gateway public contract passed\n";
