# Qubrics Chocolatey packages

This directory contains templates for the public Chocolatey packages:

- `qubrics` downloads the Windows x64 Qubrics CLI built from `@qubrics/cli` and installs the `qubrics` command and its deprecated `sendmux` alias.
- `sendmux.portable` depends on the same version of `qubrics`. The `sendmux` package retains its same-version dependency on `sendmux.portable` so upgrades also move the old installer to the compatibility package.

Keep `LICENSE.txt` and `VERIFICATION.txt` out of these download-only packages.

Build the CLI tarball and generate the Chocolatey package files.

```sh
SENDMUX_CLI_PACK_TARGETS=win32-x64 pnpm --filter @qubrics/cli pack:tarballs
pnpm build:chocolatey
```

`pnpm build:chocolatey` writes the package files to `.tmp/chocolatey`. See the [Chocolatey publication checks](../../docs/native-publication.md#snap-and-chocolatey) before publishing.

