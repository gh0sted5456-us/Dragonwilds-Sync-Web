# Dragonwilds: Sync website

This repository is the standalone public website for [Dragonwilds Sync](https://github.com/gh0sted5456-us/Dragonwilds-Sync).

**Live site:** https://gh0sted5456-us.github.io/Dragonwilds-Sync-Web/

The Guides page covers the current 0.2.x Tauri launcher (v0.2.32). Each topic has a stable link, including [local crash analysis](website/docs.html#crashes), [ZIP handoff](website/docs.html#ai) and [direct review](website/docs.html#openai). The reference library keeps earlier guides accessible.

## Updating guides

Keep topic links and articles in the same order in `website/docs.html`. Use reviewed WebP screenshots under `website/assets/guide/`. The save list uses fictional examples and the crash walkthrough uses a sample error. Never publish account details, personal logs or API keys.

Run the checks from this repository with Python 3.12 and Node 22.

```sh
python scripts/assemble-site.py
python scripts/validate-site.py _site
node --test scripts/release-resolution.test.cjs
```

For a browser check, install Playwright, set `SITE_OFFLINE=1` and run `node scripts/browser-check.cjs`. Set `BROWSER_CHANNEL=msedge` to use Edge. The offline checks serve assembled files through Playwright and block outside requests.

The application repository owns published releases. The Download page resolves Windows Setup Installer, Windows Portable EXE, and Linux / Steam Deck AppImage assets from GitHub Releases. The legacy V3 Electron release record and placards are bundled locally so the reference pages continue to build independently of changes to the application repository.

## Publishing

GitHub Pages deploys the contents of `website/` from this repository's `main` branch through `.github/workflows/pages.yml`.

The deployment is intentionally static/read-only. The public Servers directory page (`servers.html` / `server-list.js`) has been retired—players connect directly via IP, Join & Sync, or Local Share.

Application downloads remain in [Dragonwilds-Sync Releases](https://github.com/gh0sted5456-us/Dragonwilds-Sync/releases).
