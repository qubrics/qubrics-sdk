<?php

declare(strict_types=1);

namespace Qubrics\Gateway;

use Qubrics\Gateway\Api\DefaultApi;
use GuzzleHttp\Client;
use GuzzleHttp\ClientInterface;
use GuzzleHttp\HandlerStack;
use Qubrics\Core\ApiKeySurface;
use Qubrics\Core\Auth;
use Qubrics\Core\RetryMiddleware;
use Qubrics\Core\RetryOptions;

final class ClientFactory
{
    public static function configuration(?string $apiKey = null, ?string $baseUrl = null): Configuration
    {
        $qubricsApiKey = getenv('QUBRICS_API_KEY');
        $apiKey ??= $qubricsApiKey !== false && $qubricsApiKey !== ''
            ? $qubricsApiKey : (getenv('SENDMUX_API_KEY') ?: '');
        $qubricsBaseUrl = getenv('QUBRICS_BASE_URL');
        $baseUrl ??= $qubricsBaseUrl !== false && $qubricsBaseUrl !== ''
            ? $qubricsBaseUrl : (getenv('SENDMUX_BASE_URL') ?: null);
        $configuration = new Configuration();
        if ($baseUrl !== null && $baseUrl !== '') {
            $configuration->setHost($baseUrl);
        }

        /** @var Configuration $configured */
        $configured = Auth::configureBearer($configuration, $apiKey, ApiKeySurface::Root);
        return $configured;
    }

    /** @param string|callable(): string|null $accessToken */
    public static function httpClient(
        ?RetryOptions $retryOptions = null,
        string|callable|null $accessToken = null
    ): ClientInterface {
        $stack = HandlerStack::create();
        $stack->push(RetryMiddleware::create($retryOptions), 'sendmux_retry');
        if ($accessToken !== null) {
            $stack->push(Auth::accessTokenMiddleware($accessToken), 'sendmux_oauth');
        }

        return new Client(['handler' => $stack, 'allow_redirects' => $accessToken === null]);
    }

    public static function createDefaultApi(
        ?string $apiKey = null,
        ?string $baseUrl = null,
        ?RetryOptions $retryOptions = null
    ): DefaultApi {
        return new DefaultApi(
            self::httpClient($retryOptions),
            self::configuration($apiKey, $baseUrl)
        );
    }

    /** @param string|callable(): string $accessToken */
    public static function createDefaultApiWithAccessToken(
        string|callable $accessToken,
        ?string $baseUrl = null,
        ?RetryOptions $retryOptions = null
    ): DefaultApi {
        $qubricsBaseUrl = getenv('QUBRICS_BASE_URL');
        $baseUrl ??= $qubricsBaseUrl !== false && $qubricsBaseUrl !== ''
            ? $qubricsBaseUrl : (getenv('SENDMUX_BASE_URL') ?: null);
        $configuration = new Configuration();
        if ($baseUrl !== null && $baseUrl !== '') {
            $configuration->setHost($baseUrl);
        }

        return new DefaultApi(
            self::httpClient($retryOptions, $accessToken),
            $configuration
        );
    }
}
