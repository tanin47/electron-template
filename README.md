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

GitHub Actions workflows are included for testing, releasing, publishing to TestFlight, and code signing on Mac and Windows.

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

| Secret | Used for |
| --- | --- |
| `BASE64_DEV_APP_CERT`, `BASE64_DEV_APP_PRIVATE_KEY` | Developer ID Application certificate and key for signing the Mac release |
| `BASE64_MAC_DEV_APP_CERT`, `BASE64_MAC_DEV_APP_PRIVATE_KEY` | Mac App Distribution certificate and key for the App Store build |
| `BASE64_MAC_DEV_INSTALL_CERT`, `BASE64_MAC_DEV_INSTALL_PRIVATE_KEY` | Mac Installer Distribution certificate and key for the App Store package |
| `APPLE_EMAIL`, `APPLE_APP_SPECIFIC_PASSWORD` | Notarizing and uploading to TestFlight |
| `SSL_COM_USERNAME`, `SSL_COM_PASSWORD`, `SSL_COM_TOTP_SECRET` | Signing the Windows installer with SSL.com |
| `APTABASE_APP_KEY` | Analytics |
| `SNAPCRAFT_STORE_CREDENTIALS` | Publishing the snap (disabled by default) |

### Making it your own

Search for `ElectronTemplate`, `electrontemplate` and `electron-template` to rename the app. Then update the signing identities and team ID in `forge.config.ts`, the bundle IDs, and the icons in `assets/`.

## License

MIT
