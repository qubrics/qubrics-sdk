# @qubrics/gateway

[![npm version](https://img.shields.io/npm/v/@qubrics%2Fgateway)](https://www.npmjs.com/package/@qubrics/gateway)
[![CI](https://github.com/qubrics/qubrics-sdk/actions/workflows/ci.yml/badge.svg)](https://github.com/qubrics/qubrics-sdk/actions/workflows/ci.yml)
[![Licence](https://img.shields.io/npm/l/@qubrics%2Fgateway)](https://github.com/qubrics/qubrics-sdk/blob/main/LICENSE)

TypeScript client for the Qubrics Gateway API at `https://api.qubrics.com`: email validation, endpoint search and execute, supplier order and usage.

> Every operation in this package is live on the Gateway API. `validateEmail` is a paid call: it needs a key with the **Enrichment** permission and is charged to your team's prepaid balance. `search` returns only the endpoints your key can call.

## Documentation

- Gateway guide: [qubrics.com/docs/developer-tools/gateway](https://qubrics.com/docs/developer-tools/gateway)
- Gateway API reference: [qubrics.com/docs/gateway-api/introduction](https://qubrics.com/docs/gateway-api/introduction)

## Installation

```sh
npm install @qubrics/gateway
```

## Usage

Gateway calls use a team API key (`smx_int_*`, or an older `smx_root_*` key). Each paid call is charged to your prepaid wallet.

```ts
import { createGatewayClient, validateEmail } from "@qubrics/gateway";

const client = createGatewayClient({
  apiKey: process.env.QUBRICS_API_KEY!,
});

const result = await validateEmail({
  client,
  body: { email: "person@example.com" },
  headers: { "Idempotency-Key": "validate-person-1" },
});

console.log(result.data);
```

The package exports every generated Gateway operation (`search`, `execute`, `validateEmail`, `getSupplierOrder`, `setSupplierOrder`, `listUsage`) plus `createGatewayClient`. `@qubrics/sdk` re-exports it as `gateway`.
