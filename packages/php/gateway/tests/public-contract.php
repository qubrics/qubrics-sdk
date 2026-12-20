<?php

declare(strict_types=1);

require dirname(__DIR__) . '/vendor/autoload.php';

use Composer\InstalledVersions;
use GuzzleHttp\Client;
use GuzzleHttp\Handler\MockHandler;
use GuzzleHttp\HandlerStack;
use GuzzleHttp\Psr7\Response;
use Qubrics\Gateway\Api\DefaultApi;
use Qubrics\Gateway\ApiException;
use Qubrics\Gateway\ClientFactory;
use Qubrics\Gateway\Configuration;
use Qubrics\Gateway\Model\ExecuteRequest;
use Qubrics\Gateway\Model\PaymentRequired;
use Qubrics\Gateway\Model\SearchRequest;
use Qubrics\Gateway\Model\SearchResponseDataInnerPrice;
use Qubrics\Gateway\Model\SetSupplierOrderRequest;
use Qubrics\Gateway\Model\SupplierRateLimited;
use Qubrics\Gateway\Model\TeamRateLimited;
use Qubrics\Gateway\Model\ValidateEmailRequest;
use Qubrics\Gateway\Model\ValidationResponse;
use Qubrics\Gateway\ObjectSerializer;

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

$baseUrlNames = ['QUBRICS_BASE_URL', 'SENDMUX_BASE_URL', 'QUBRICS_GATEWAY_BASE_URL'];
$savedBaseUrls = array_combine($baseUrlNames, array_map('getenv', $baseUrlNames));
try {
    putenv('QUBRICS_BASE_URL=https://shared.fixture.test/v1');
    putenv('SENDMUX_BASE_URL=https://legacy.fixture.test/v1');
    putenv('QUBRICS_GATEWAY_BASE_URL');
    $api = ClientFactory::createDefaultApi('smx_root_fixture');
    $request = $api->validateEmailRequest(
        new ValidateEmailRequest(['email' => 'fixture@example.com', 'waterfall' => false]),
        'idempotency.fixture'
    );
    $tokenHost = ClientFactory::createDefaultApiWithAccessToken('token')->getConfig()->getHost();
    $expect($tokenHost === 'https://api.qubrics.com', 'Shared base URLs do not redirect OAuth Gateway clients');

    putenv('QUBRICS_GATEWAY_BASE_URL=https://gateway.fixture.test');
    $expect(
        ClientFactory::configuration('smx_root_fixture')->getHost() === 'https://gateway.fixture.test',
        'QUBRICS_GATEWAY_BASE_URL overrides the Gateway host'
    );
    $tokenHost = ClientFactory::createDefaultApiWithAccessToken('token')->getConfig()->getHost();
    $expect($tokenHost === 'https://gateway.fixture.test', 'QUBRICS_GATEWAY_BASE_URL overrides the OAuth Gateway host');
} finally {
    foreach ($savedBaseUrls as $name => $value) {
        $value === false ? putenv($name) : putenv("$name=$value");
    }
}
$expect((string) $request->getUri() === 'https://api.qubrics.com/v1/enrichment/validate-email', 'Validation uses the Gateway URL');
$expect($request->getHeaderLine('Authorization') === 'Bearer smx_root_fixture', 'Root keys authenticate Gateway requests');
$expect($request->getHeaderLine('Idempotency-Key') === 'idempotency.fixture', 'Idempotency keys reach Gateway requests');

$apiReturning = static function (int $status, array $body, bool $httpErrors = true): DefaultApi {
    $handler = HandlerStack::create(new MockHandler([new Response($status, ['Content-Type' => 'application/json'], json_encode($body, JSON_THROW_ON_ERROR))]));
    return new DefaultApi(new Client(['handler' => $handler, 'http_errors' => $httpErrors]), new Configuration());
};
$errorObjectFor = static function (int $status, array $body) use ($apiReturning): mixed {
    try {
        $apiReturning($status, $body)->validateEmail(new ValidateEmailRequest(['email' => 'fixture@example.com']), 'idem.fixture');
    } catch (ApiException $exception) {
        return $exception->getResponseObject();
    }
    throw new RuntimeException("HTTP $status did not raise ApiException");
};
$meta = ['request_id' => 'req_fixture'];
$team = $errorObjectFor(429, ['ok' => false, 'error' => ['code' => 'rate_limit_exceeded', 'message' => 'Team limit', 'retryable' => true, 'doc_url' => 'https://docs.qubrics.com/errors'], 'meta' => $meta]);
$expect($team instanceof TeamRateLimited && $team->getError()->getCode() === 'rate_limit_exceeded', 'Team 429 keeps its code');
$supplier = $errorObjectFor(429, ['ok' => false, 'error' => ['code' => 'supplier_rate_limited', 'message' => 'Supplier limit', 'retryable' => true, 'doc_url' => 'https://docs.qubrics.com/errors'], 'meta' => $meta]);
$expect($supplier instanceof SupplierRateLimited, 'Supplier 429 decodes as SupplierRateLimited');
$payment = $errorObjectFor(402, ['ok' => false, 'error' => ['code' => 'insufficient_balance', 'message' => 'Top up', 'retryable' => false, 'doc_url' => 'https://docs.qubrics.com/errors', 'amount_needed_microdollars' => 1000, 'balance_microdollars' => 0, 'top_up_url' => 'https://app.qubrics.com/billing'], 'meta' => $meta]);
$expect($payment instanceof PaymentRequired && $payment->getError()->getCode() === 'insufficient_balance', '402 keeps insufficient_balance');

$validation = ['ok' => true, 'data' => ['email' => 'fixture@example.com', 'result' => 'valid', 'served_by' => 'supplier', 'served_by_fallback' => false], 'meta' => $meta];
[$executed] = $apiReturning(200, $validation)->executeWithHttpInfo(new ExecuteRequest(['endpoint_id' => 'validate-email', 'params' => []]), 'idem.fixture');
$expect($executed instanceof ValidationResponse && $executed->getData()->getEmail() === 'fixture@example.com', 'Execute keeps validation fields');
$executedDirect = $apiReturning(200, $validation)->execute(new ExecuteRequest(['endpoint_id' => 'validate-email', 'params' => []]), 'idem.fixture');
$expect($executedDirect instanceof ValidationResponse, 'execute() returns the decoded response model');
$limited = $apiReturning(429, ['ok' => false, 'error' => ['code' => 'rate_limit_exceeded', 'message' => 'Team limit', 'retryable' => true, 'doc_url' => 'https://docs.qubrics.com/errors'], 'meta' => $meta], false)
    ->validateEmail(new ValidateEmailRequest(['email' => 'fixture@example.com']), 'idem.fixture');
$expect($limited instanceof TeamRateLimited, 'validateEmail() returns a 429 body when HTTP errors are off');

$undeclared = $errorObjectFor(429, ['ok' => false, 'error' => ['code' => 'rate_limited', 'message' => 'New code']]);
$expect($undeclared instanceof TeamRateLimited, 'An undeclared 429 body still reaches the caller as ApiException');
$price = ObjectSerializer::deserialize('{"currency":"USD","microdollars":0}', SearchResponseDataInnerPrice::class, []);
$expect($price->valid(), 'A zero fixed price is valid');
$expect((new ValidateEmailRequest(['email' => 'a@example.com', 'waterfall' => null]))->getWaterfall() === false, 'Explicit null keeps a non-nullable default');

$search = new SearchRequest(['query' => 'email']);
$expect($search->valid(), 'A plain search query is valid');
$search->setQuery('email validation');
$expect(!(new SearchRequest(['query' => " \t"]))->valid(), 'A whitespace-only search query is invalid');

$order = ObjectSerializer::sanitizeForSerialization(new SetSupplierOrderRequest(['endpoint_id' => 'validate-email', 'supplier_order' => [1 => 'supplier-b']]));
$expect(json_encode($order) === '{"endpoint_id":"validate-email","supplier_order":["supplier-b"]}', 'Filtered supplier orders encode as JSON arrays');

echo "Qubrics Gateway public contract passed\n";
