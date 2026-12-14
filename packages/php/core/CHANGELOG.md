# Changelog

## Unreleased

### Features

- Accept `smx_int_` API keys on Management, Mailbox and Sending clients.

### Fixes

- Return `supplier_rate_limited` errors without retrying on the same key.

## 3.0.0 (2026-11-06)

### Qubrics rename

- Publish as `qubrics/core` at 3.0.0 with `Qubrics\` namespaces.
- Keep existing credential prefixes, OAuth/custom URL configuration and compatibility wire names.

## 2.1.1 (2026-09-16)

### Security

- Require Guzzle `^7.15.5` and its maintained PSR7 dependency for HTTP security fixes. If you use a custom persistent cookie jar, follow the [upgrade warning](README.md#installation) before updating.

## 2.1.0 (2026-09-11)

- Add REST OAuth access tokens and callable token providers with validation before authenticated requests.
- Respect explicit non-retryable errors and elapsed retry budgets while preserving the final response and retry metadata.

## 2.0.0 (2026-09-08)

- Add a Sending credential surface and support scoped agent tokens for Mailbox and owner-approved Sending access.
