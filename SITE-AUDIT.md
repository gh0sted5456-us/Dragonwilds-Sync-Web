# Website consolidation audit

The public model is Home / Download / RuneSchema / Changelog / Guides (`docs.html`), synced to the current 0.2.x Tauri launcher (v0.2.32) and `main` branch. GitHub is an external utility link to `Dragonwilds-Sync` (or `RuneSchema` on `runeschema.html`). The RuneSchema 0.6.0 → 0.6.1E record and V3 Electron record are retained as historical documentation; current 0.2.x launcher downloads are resolved live from GitHub Releases.

## Every published HTML page

| Page | Decision | Destination / purpose |
| --- | --- | --- |
| index.html | KEEP | Launcher help front door, screenshot showcase, task tiles, and entry to 0.2.x guides |
| downloads.html | KEEP | GitHub-resolved Windows Setup Installer (`.exe`), Windows Portable (`.exe`), Linux / Steam Deck AppImage, and platform checksums |
| runeschema.html | KEEP | Product introduction, authoring areas, folders, Stable/Experimental distinction |
| changelog.html | KEEP | Historical RuneSchema 0.6.1E record, credits, links to current 0.2.x releases/main branch, and clearly labeled legacy V3 Electron archive |
| docs.html | KEEP | Searchable 14-topic 0.2.x launcher guides plus reference library |
| about.html | RETIRE / CONSOLIDATE | Moved route to Home; prior content remains in Git history |
| experience.html | RETIRE / CONSOLIDATE | Moved route to Setup; prior overview remains in Git history |
| for-modders.html | CONSOLIDATE | Redirect to packaging; RuneSchema fragment links go to the author guide |
| setup.html | KEEP | Legacy V3 setup, networking, dedicated hosting, and troubleshooting reference |
| servers.html | RETIRED | Removed along with `server-list.js` and `cloudflare/world-directory`; players connect via direct IP, Join & Sync, or Local Share |
| invite.html | RETIRED | Removed along with `world-invite.js`, `directory-source.json`, and invite CSS (legacy V3 directory invite flow) |
| helpy.html | KEEP | Interactive help reader and existing help content |
| modding.html | KEEP | Documentation overview separating packaging from runtime authoring |
| mod-packaging.html | KEEP / CONSOLIDATE | ID.txt, HOTLOAD, package distribution; duplicate RuneSchema section moved out |
| runeschema-authoring.html | KEEP (new route) | Retained installation, runtime compatibility, screenshots, and JSON examples, extracted from packaging |
| tech.html | KEEP | Advanced technical architecture and operating boundaries |
| testers.html | KEEP | Experimental/testing reference under Guides |
| world-builder.html | KEEP | Advanced working configuration tool; existing dependencies retained |
| launcher-preview.html | INTERNAL / PREVIEW | Explicitly labeled internal; absent from primary navigation |

Deep pages receive flat navigation from `script.js`. Old incoming public links were updated, and all references to retired `servers.html` / `server-list.js` have been removed or routed to `docs.html#join`. The link validator checks all static HTML `href`/`src`/`poster` targets and fragments in the assembled artifact, including every retained guide, and asserts that retired `servers.html` and `server-list.js` are absent.

## Asset audit

Removed: `servers.html`, `server-list.js`, `invite.html`, `world-invite.js`, `world-invite.css`, `world-invite-art.css`, `app-join-dialog.css`, `directory-source.json`, `public-directory-view.css`, `download-flip.css`, `download-flip.js`, `top-flow.css`, `top-flow.js`.

Probably unused, retained pending a separate legacy-bundle pass: `downloads-linux.css` and `release-changelog.css` (no remaining direct imports); `downloads-linux.js`, `downloads-flavor.js`, and `release-changelog.js`. No media were deleted on filename inference.

Retained legacy dependencies: `styles.css`/`script.js`; `modders.css`/`js` and `modding-hub.css`; `downloads.css` and `runeschema-variant.css`/`js` for the author guide; `helpy.css`/`js`; `tech.css`; `testers.css`; `launcher-preview.css`/`js` and JSON; `home-demo.css`/`js`, placards and platform artwork, world-builder controls/runtime and world-draft helpers; packaged downloads, documentation Markdown, icons, screenshots, and help assets. The workflow still assembles application artwork, registries, and required world-builder resources.

## Validation

- `python scripts/assemble-site.py` builds a clean self-contained `_site/` artifact without `servers.html`, `server-list.js`, `invite.html`, `world-invite.js`, or `directory-source.json`.
- `python scripts/validate-site.py _site` validates all 17 published HTML pages, static local links/anchors, JSON files, packaged ZIP archives, navigation contracts, and absence of retired server-directory and invite files.
- `node --test scripts/release-resolution.test.cjs` verifies resolution of both Windows NSIS Setup Installer (`*setup*.exe` / `*installer*.exe`) and Windows Portable EXE, Linux AppImage, platform checksums, headless exclusion, missing-asset fallback, API-failure fallback, and untrusted URL rejection.
- All JavaScript files under `website/` pass `node --check`.
- GitHub Actions workflow `.github/workflows/pages.yml` builds and validates `_site/` on PRs and deploys from `main` to GitHub Pages.

## Status

The site consolidation, `servers.html` retirement, dual Windows installer/portable download resolution, and v0.2.32 / `main` branch synchronization are complete and verified. Deep legacy reference pages continue to retain their specialized styles and tools without affecting the five primary public pages.
