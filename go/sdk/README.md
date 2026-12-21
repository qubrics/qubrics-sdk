# Qubrics Go SDK anchor

[![Go Reference](https://pkg.go.dev/badge/qubrics.com/go/v5/sdk.svg)](https://pkg.go.dev/qubrics.com/go/v5/sdk)

Package `sdk` anchors the Qubrics Go module. It does not re-export the surface clients.

## Install

```sh
go get qubrics.com/go/v5@v5.0.0
```

## Use the surface packages

Most applications should import the package for the API surface they need:

```go
import (
	"qubrics.com/go/v5/mailbox"
	"qubrics.com/go/v5/management"
	"qubrics.com/go/v5/sending"
)
```

| Surface | Import path | API key |
| --- | --- | --- |
| Sending | `qubrics.com/go/v5/sending` | `smx_mbx_*`, `smx_int_*` or owner-approved `smx_agent_*` |
| Mailbox | `qubrics.com/go/v5/mailbox` | `smx_mbx_*`, `smx_int_*` or `smx_agent_*` |
| Management | `qubrics.com/go/v5/management` | `smx_int_*` or older `smx_root_*` |
| Core helpers | `qubrics.com/go/v5/core` | n/a |

All three surface packages also provide `NewWithAccessToken` and `NewWithTokenProvider` for [REST OAuth](https://qubrics.com/docs/developer-tools/oauth).

## Documentation

- Guides: <https://qubrics.com/docs>
- Go reference: <https://pkg.go.dev/qubrics.com/go/v5/sdk>

For existing installations, see the [version 4 migration](../README.md#version-4-migration).
