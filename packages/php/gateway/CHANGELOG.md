# Changelog

## Unreleased

### Features

- First release of `qubrics/gateway`, the PHP client for the Qubrics Gateway API at `https://api.qubrics.com`.
- Search the catalogue, execute an endpoint, validate an email address, list usage, and read or set the supplier order for an endpoint.
- Authenticate with a root API key or an OAuth access token through `ClientFactory`.
- Override the host with `QUBRICS_GATEWAY_BASE_URL`. The shared `QUBRICS_BASE_URL` and `SENDMUX_BASE_URL` variables do not change the Gateway host.
- Decode 402 payment errors as `PaymentRequired`, and 429 responses as `TeamRateLimited` or `SupplierRateLimited`.
