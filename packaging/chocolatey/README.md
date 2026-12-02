# Qubrics Chocolatey packages

This directory contains templates for the public Chocolatey packages:

- `qubrics` downloads the Windows x64 Qubrics CLI built from `@qubrics/cli` and installs the `qubrics` command and its deprecated `sendmux` alias.
- `sendmux.portable` depends on the same version of `qubrics`. The `sendmux` package retains its same-version dependency on `sendmux.portable` so upgrades also move the old installer to the compatibility package.

## Upgrade from Sendmux

Run `choco upgrade sendmux` to install the Qubrics CLI and move both legacy packages to compatibility packages. If you installed only `sendmux.portable`, run `choco upgrade sendmux.portable`.

If you already installed `qubrics` alongside either legacy package, upgrade the legacy package first. After the upgrade, you can uninstall `sendmux` and then `sendmux.portable`. This keeps the `sendmux` command installed by `qubrics`. Check both commands with `qubrics --version` and `sendmux --version`.

## Build from source

Keep `LICENSE.txt` and `VERIFICATION.txt` out of these download-only packages.

Build the CLI tarball and generate the Chocolatey package files.

```sh
SENDMUX_CLI_PACK_TARGETS=win32-x64 pnpm --filter @qubrics/cli pack:tarballs
pnpm build:chocolatey
```

`pnpm build:chocolatey` writes the package files to `.tmp/chocolatey`. See the [Chocolatey publication checks](../../docs/native-publication.md#snap-and-chocolatey) before publishing.

