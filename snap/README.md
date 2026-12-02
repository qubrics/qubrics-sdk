# Qubrics Snapcraft publishing

This directory packages the published `@qubrics/cli` npm artefact as the `qubrics` snap.

## Official Docs Checked

- Snapcraft project files can live at `snap/snapcraft.yaml`; `core26` is the
  current recommended base for new snaps, and strict confinement is the default
  recommended confinement model:
  - https://documentation.ubuntu.com/snapcraft/stable/explanation/snapcraft-yaml/
  - https://documentation.ubuntu.com/snapcraft/stable/release-notes/snapcraft-9-0/
- The Snapcraft NPM plugin supports npm tarball sources, `npm-include-node`, and
  `npm-node-version` for bundling Node.js in the snap.
  - https://documentation.ubuntu.com/snapcraft/stable/common/craft-parts/reference/plugins/npm_plugin/
  - https://documentation.ubuntu.com/snapcraft/latest/how-to/integrations/craft-a-node-app/
- The snap uses strict confinement with `network` for API calls, `network-bind`
  for the OAuth loopback callback, and `home` for user-selected `--body-file` and
  attachment upload paths.
  - https://snapcraft.io/docs/reference/interfaces/network-bind-interface/
- Snapcraft metadata uses `title`, `summary`, `description`, `license`,
  `contact`, `issues`, `source-code`, `website`, and optional `icon`.
  - https://documentation.ubuntu.com/snapcraft/stable/how-to/crafting/configure-package-information/
  - https://documentation.ubuntu.com/snapcraft/stable/how-to/debugging/use-the-metadata-linter/
- Snapcraft release flow requires login, snap-name registration, upload, release
  to a channel, and post-release installation testing.
  - https://documentation.ubuntu.com/snapcraft/stable/how-to/publishing/authenticate/
  - https://documentation.ubuntu.com/snapcraft/stable/how-to/publishing/register-a-snap/
  - https://documentation.ubuntu.com/snapcraft/stable/how-to/publishing/publish-a-snap/
  - https://documentation.ubuntu.com/snapcraft/stable/how-to/publishing/manage-revisions-and-releases/
- Remote builds run on Launchpad and retrieve built packages locally. By default,
  prospective snaps are publicly uploaded to Launchpad; use a private Launchpad
  project if the source should not be public during the build.
  - https://documentation.ubuntu.com/snapcraft/stable/explanation/remote-build/
- GitHub Actions can build Snapcraft projects with `snapcore/action-build` and
  publish them with `snapcore/action-publish` using exported Snapcraft store
  credentials in `SNAPCRAFT_STORE_CREDENTIALS`.
  - https://github.com/canonical/action-build
  - https://github.com/canonical/action-publish
- GitHub-hosted Linux runners include native `ubuntu-24.04` amd64 and
  `ubuntu-24.04-arm` arm64 runners.
  - https://docs.github.com/en/actions/reference/runners/github-hosted-runners
- Snap Store listing guidance supports up to 5 screenshots or animated GIFs and
  recommends Linux screenshots for cross-platform apps.
  - https://forum.snapcraft.io/t/store-listing-and-branding/16397

## Store listings

`snapcraft.yaml` holds the Qubrics title, summary, description and links.

At cutover, update the existing `sendmux` listing to point to the Qubrics snap.
The Snap Store assigns separate install names. Command aliases cannot redirect
`snap install sendmux` to `qubrics`.

**Legacy listing title**

> Qubrics CLI (legacy Sendmux)

**Legacy listing summary**

> The Qubrics CLI is available as the qubrics snap

**Legacy listing description**

> Run `sudo snap install qubrics` to install Qubrics CLI updates. If you use local
> profiles, copy the contents of `~/snap/sendmux/common/.config/sendmux` to
> `~/snap/qubrics/common/.config/sendmux` before you remove the old snap.
> See the [Qubrics documentation](https://qubrics.com/docs).

Use the same Qubrics icon for both listings.

## Listing media

- `snap/gui/qubrics.png` is the 512 × 512 Qubrics icon from the brand system.
- For optional screenshots, upload no more than 5 Linux terminal screenshots or
  animated GIFs. Use commands such as `qubrics --help` and
  `qubrics profiles:list --json`.
- Do not show API keys, account identifiers, customer data, production URLs beyond
  public docs links, or internal infrastructure details in any screenshot.

## Local Build And Smoke Test

On a Linux host with snapd, Snapcraft, and a configured build provider:

```sh
cd /path/to/sendmux-sdk
snapcraft pack
VERSION=$(grep '^version:' snap/snapcraft.yaml | cut -d'"' -f2)
sudo snap install ./qubrics_${VERSION}_*.snap --dangerous
qubrics --help
qubrics profiles:list --json
sudo snap remove qubrics
```

On macOS, Snapcraft uses Multipass as its default provider. Install and start
Multipass before running `snapcraft pack`; the final `snap install` smoke test
still needs a Linux host with snapd.

Remote build is also available when a local Linux build host is not ready:

```sh
snapcraft remote-build --build-for amd64,arm64
```

Only use remote build after confirming the Launchpad upload policy. Without a
private Launchpad project, Snapcraft asks for confirmation because the project is
uploaded publicly. To make that public-upload acknowledgement non-interactive:

```sh
snapcraft remote-build --build-for amd64,arm64 --launchpad-accept-public-upload
```

Do not switch this snap to an older base only to use an older Docker image. As of
2026-06-18, `ghcr.io/canonical/snapcraft:9_core26` was not published, while the
older `ghcr.io/canonical/snapcraft:8_core24` image was available. Keep `core26`
unless there is a product reason to target an older base.

Expected smoke-test results:

- `qubrics --help` prints the command list without requiring credentials.
- `qubrics profiles:list --json` returns an empty or local profile list without
  making a network request.
- No API keys, test secrets, or production credentials are used.

The `home` plug is included for user-selected files passed to `--body-file`,
including binary attachment uploads. It does not grant removable-media access;
add `removable-media` later only if there is a verified user need.

## GitHub Actions Edge Publishing

The source of truth for Qubrics Snap CI is the repository workflow at
`.github/workflows/snap.yml`. It builds both supported architectures:

- Pull requests touching `.github/workflows/snap.yml` or `snap/**`: build only.
- Pushes to `main` touching `.github/workflows/snap.yml` or `snap/**`: build only.
- Manual `workflow_dispatch`: build only by default; set `publish_edge=true` on
  the `main` branch to publish to `edge`.

Do not also enable Snapcraft dashboard Builds for this same repository and
branch. Snapcraft dashboard Builds are a separate Launchpad-backed integration
that also auto-releases successful builds to `edge`; running both mechanisms for
the same branch can create duplicate edge revisions. If this repository ever
switches to dashboard Builds instead, remove `.github/workflows/snap.yml` in the
same change and document the dashboard configuration.

The workflow expects a repository secret named `SNAPCRAFT_STORE_CREDENTIALS`.
Generate it with a scoped Snapcraft login file, then store the entire file
contents as that GitHub Actions secret:

```sh
secret_file="$(mktemp)"
expires_at="$(date -u -v+1y +"%Y-%m-%dT%H:%M:%SZ")"
snapcraft export-login --snaps=qubrics --channels=edge --acls=package_access,package_push,package_update,package_release --expires="$expires_at" "$secret_file"
test -s "$secret_file"
gh secret set SNAPCRAFT_STORE_CREDENTIALS --repo qubrics/qubrics-sdk < "$secret_file"
rm -f "$secret_file"
```

The `test -s` line is intentional: GitHub accepts empty secret input, so the
credential file must be proven non-empty before `gh secret set` runs. After
setting the secret, verify `gh secret list --repo qubrics/qubrics-sdk` shows a
fresh `SNAPCRAFT_STORE_CREDENTIALS` update time. Keep `stable` promotion manual
after the `edge` revision is verified.

## Manual Publishing Checklist

Before a manual upload, verify the selected YAML version and npm source checksum, then run the [fresh producer-bound publication check](../docs/native-publication.md#snap-and-chocolatey), `node scripts/publication-guard.mjs snap`, from the current guard checkout with that exact Snap configuration immediately before uploading to `edge`. After upload, record and verify the resulting store revision for each architecture against the selected build. Before `stable` promotion, verify that exact existing revision, rerun the fresh guard, promote, and read back the stable channel map. The guard checks producer provenance and schemas, not store revisions; the npm source checksum is not a snap artifact checksum. An earlier green build is not a permanent certificate. This manual requirement is owner policy, not a restriction on credential holders using direct Snapcraft commands.

1. Confirm account ownership:
   - Use the Qubrics Snapcraft publisher account.
   - If using a brand account, complete the Snap Store brand setup before release.
2. Register the public snap name:
   - `snapcraft login`
   - `snapcraft register qubrics`
3. Build the snap from a clean checkout when the GitHub Actions workflow is not
   available or a local/manual fallback is explicitly needed:
   - `snapcraft pack`
   - Or, after confirming Launchpad public/private upload policy:
     `snapcraft remote-build --build-for amd64,arm64`
4. Upload first to edge:
   ```sh
   VERSION=$(grep '^version:' snap/snapcraft.yaml | cut -d'"' -f2)
   snapcraft upload ./qubrics_${VERSION}_*.snap --release=edge
   ```
5. Smoke-test from the store on a separate Linux host:
   - `sudo snap install qubrics --edge`
   - `qubrics --help`
   - `qubrics profiles:list --json`
6. Promote only after verification:
   - Find the revision with `snapcraft revisions qubrics`.
   - Promote the verified revision with `snapcraft release qubrics <revision> stable`.
   - Re-test with `sudo snap install qubrics` or `sudo snap refresh qubrics --stable`.

## Maintenance

The snap follows the published `@qubrics/cli` npm release.

For each future CLI release:

1. Publish and verify `@qubrics/cli` on npm.
2. Update `snap/snapcraft.yaml`:
   - `version`
   - npm tarball URL in `parts.qubrics.source`
   - `parts.qubrics.source-checksum`
   - `parts.qubrics.npm-node-version` only when the CLI runtime target changes
3. Open and merge a PR with the `snap/snapcraft.yaml` update.
4. Dispatch the Snap workflow on `main` with `publish_edge=true` to build and publish both architectures to `edge`.
5. Verify the edge channel map with `snapcraft status qubrics`.
6. Repeat the edge smoke test before promoting to stable.

Checksum helper:

```sh
VERSION=$(grep '^version:' snap/snapcraft.yaml | cut -d'"' -f2)
curl -fsSL "https://registry.npmjs.org/@qubrics/cli/-/cli-${VERSION}.tgz" | shasum -a 512
```

Then format the value as `sha512/<hex>` for `source-checksum`.

## CI Boundaries

The Snap workflow publishes only to `edge`. Do not add automatic `stable`
promotion; promote stable manually after edge readback and smoke testing.
