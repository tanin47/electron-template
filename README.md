# ElectronTemplate

[![Test (Mac)](https://github.com/tanin47/electron-template/actions/workflows/test-mac.yml/badge.svg?branch=main)](https://github.com/tanin47/electron-template/actions/workflows/test-mac.yml)
[![Test (Windows)](https://github.com/tanin47/electron-template/actions/workflows/test-windows.yml/badge.svg?branch=main)](https://github.com/tanin47/electron-template/actions/workflows/test-windows.yml)
[![Test (Linux)](https://github.com/tanin47/electron-template/actions/workflows/test-linux.yml/badge.svg?branch=main)](https://github.com/tanin47/electron-template/actions/workflows/test-linux.yml)

A template for starting an Electron desktop app with everything already set up:

- [TypeScript](https://www.typescriptlang.org)
- [Svelte](https://svelte.dev)
- [Tailwind CSS](https://tailwindcss.com) and [DaisyUI](https://daisyui.com)
- [Phosphor icons](https://phosphoricons.com)
- [Electron Forge](https://www.electronforge.io) with Webpack for building, packaging and making installers
- End-to-end tests with [WebdriverIO](https://webdriver.io) and Jasmine
- Code signing and notarization on Mac, and code signing on Windows
- Publishing to the Mac App Store's TestFlight
- Reporting masked errors ([read more](https://tanin.nanakorn.com/a-slightly-crazy-way-to-report-errors-from-a-desktop-app-while-keeping-privacy-high/)), and letting users submit an error unmasked or send feedback
- Integration with [GlitchTip](https://glitchtip.com) for errors and [Aptabase](https://aptabase.com) for usage analytics

GitHub Actions workflows are included for testing, releasing, publishing to TestFlight, and code signing on Mac and Windows.

## Privacy

The template is very pro privacy:

- Usage is reported anonymously with [Aptabase](https://aptabase.com), which can be self-hosted. Events carry only non-identifying properties, like a crash's error class and code, never user data or error messages. Tracking is off unless `APTABASE_APP_KEY` is set at build time.
- Errors are masked before they leave the user's machine, then sent to [GlitchTip](https://glitchtip.com), which is Sentry-compatible and can be self-hosted. Every letter and digit is replaced by its character class, so a message keeps its shape but not its content, e.g. `ENOENT: no such file or directory, open '/Users/name/report.csv'` becomes `AAAAAA: aa aaaa aaaa aa aaaaaaaaa, aaaa '/Aaaaa/aaaa/aaaaaa.aaa'`. Local variables, request data, the user and the machine name are dropped too. See [`ERROR_MESSAGE.md`](ERROR_MESSAGE.md) for how to decode them.
- An error is sent unmasked only when the user chooses to report it. They see the full error first and can add an email and a message, both optional. Feedback from Help → Send Feedback… works the same way.

## Develop locally

Requires Node.js 26.

Install the dependencies:

```sh
npm install
```

Start the app in development mode:

```sh
npm start
```

Type-check the code:

```sh
npm run typecheck
```

## Test

The end-to-end tests run against the packaged app, so package it first:

```sh
npm run package
```

Run all the tests:

```sh
npm run wdio
```

Run one spec file, or one test within it:

```sh
npx wdio run ./wdio.conf.ts --spec test/specs/app.e2e.ts
npx wdio run ./wdio.conf.ts --spec test/specs/app.e2e.ts --jasmineOpts.grep "shows the welcome page"
```

## Build installers

```sh
npm run make
```

The packaged app goes to `out/`, and the installers go to `out/make/`.

## Project layout

- `src/main/` — the Electron main process
- `src/preload.ts` — the preload script
- `src/renderer/` — the Svelte UI
- `test/specs/` — end-to-end tests
- `forge.config.ts` — packaging, signing and installer settings
- `.github/workflows/` — CI workflows

## GitHub Actions

| Workflow | Trigger | What it does |
| --- | --- | --- |
| `test-mac.yml`, `test-windows.yml`, `test-linux.yml` | Pushes to `main` and pull requests | Type-checks, packages and runs the end-to-end tests |
| `release.yml` | Creating a GitHub release | Builds, signs and notarizes the Mac DMGs and ZIPs, builds and signs the Windows installer, builds the Linux deb and rpm packages, and uploads them all to the release |
| `publish-mac-testflight.yml` | Manual | Builds and signs the Mac App Store package and uploads it to TestFlight |

The release tag must match the version in `package.json`, e.g. `v1.0.0`.

### Secrets

Add these under **Settings → Secrets and variables → Actions → Repository secrets**.

| Secret | Used by | What it is |
| --- | --- | --- |
| `DEVELOPER_ID_CERTIFICATE_P12_BASE64` | `release.yml` | The Developer ID `.p12`, base64-encoded (see below) |
| `DEVELOPER_ID_CERTIFICATE_PASSWORD` | `release.yml` | The password you set when exporting that `.p12` |
| `APP_STORE_CERTIFICATES_P12_BASE64` | `publish-mac-testflight.yml` | The Mac App Store `.p12`, base64-encoded (see below) |
| `APP_STORE_CERTIFICATES_PASSWORD` | `publish-mac-testflight.yml` | The password you set when exporting that `.p12` |
| `APPLE_EMAIL`, `APPLE_APP_SPECIFIC_PASSWORD` | Both | Your Apple ID and an [app-specific password](https://support.apple.com/en-us/102654), for notarizing and uploading to TestFlight |
| `SSL_COM_USERNAME`, `SSL_COM_PASSWORD`, `SSL_COM_TOTP_SECRET` | `release.yml` | Signing the Windows installer with SSL.com |
| `APTABASE_APP_KEY` | All builds | The Aptabase app key. Usage tracking is off when it's empty |
| `SENTRY_AUTH_TOKEN` | All builds | A GlitchTip auth token with the `project:releases` scope, for uploading source maps. Uploading is skipped when it's empty |
| `SNAPCRAFT_STORE_CREDENTIALS` | `release.yml` | Publishing the snap (disabled by default) |

Usage goes to Aptabase. If you self-host it, replace the placeholder host in `src/main/tracking.ts` with yours; it's only used for self-hosted app keys (`A-SH-…`).

Error reporting goes to GlitchTip. Replace the placeholder DSN in `src/main/errorReporting.ts`, and the placeholder server URL, organization and project slugs in `webpack.sentry.ts`, with yours. Errors are only reported from production builds, which the release workflows make by setting `SENTRY_ENVIRONMENT`.

#### Exporting the Mac certificates

Create the certificates in your Apple Developer account and install them on your Mac first. Then, for each `.p12`:

1. Open **Keychain Access** and go to **login → My Certificates**.
2. Select the certificates listed below. Expand each one to check that its private key is underneath; without it, signing fails.
3. Right-click the selection, choose **Export Items…**, save as a `.p12`, and set a password. That password is the `*_PASSWORD` secret.

| `.p12` | Certificates to export | Used for |
| --- | --- | --- |
| Developer ID (1 certificate) | `Developer ID Application: <Name> (<Team ID>)` | Signing the DMGs and ZIPs for direct download |
| Mac App Store (2 certificates, exported together into one `.p12`) | `3rd Party Mac Developer Application: <Name> (<Team ID>)` (Mac App Distribution) and `3rd Party Mac Developer Installer: <Name> (<Team ID>)` (Mac Installer Distribution) | Signing the app, and signing the `.pkg` uploaded to TestFlight |

Encode each `.p12` in base64 and copy it to the clipboard:

```sh
base64 -i developer-id.p12 | pbcopy
base64 -i app-store.p12 | pbcopy
```

Paste the result as the `*_P12_BASE64` secret, then delete the `.p12` files.

The TestFlight build also needs the provisioning profile at `assets/embedded.provisionprofile`.

### Making it your own

Search for `ElectronTemplate`, `electrontemplate` and `electron-template` to rename the app. Then update the signing identities and team ID in `forge.config.ts`, the bundle IDs, and the icons in `assets/`.

## License

MIT
