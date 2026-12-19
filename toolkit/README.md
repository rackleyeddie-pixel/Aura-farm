# Aura Farm development toolkit

This is an isolated lab; it does not replace any current game, alter the live Arcade menu, change authentication or write to Supabase. The backup branch is `backup/pre-toolkit-2026-12-19` at commit `5bddd31ec7022b23571ecc7a61e5c2ba077fccaa`.

## Setup (free)

Node.js 22.12+ (tested on Node 24.24.0). From this directory:

```sh
npm ci
npm run test:browser:install
npm run test:static
npm run build
npm test
npm run dev
```

Open the localhost URL shown by Vite for the engine lab. The build is self-contained under dist/ with relative asset paths. Use `CHROMIUM_PATH=/path/to/chromium npm test` if a compatible local Chromium exists. No paid hosting or accounts are needed. No CI workflow is automatically triggered.

## Versions and checks (2026-12-19)

- Phaser 3.90.0: canvas renders, move button changes player position. Deliberately selected mature Phaser 3 for incremental 2D work.
- Three.js 0.187.0: WebGL cube renders, rotation button updates it. Keep 3D separate from 2D games to avoid unnecessary bundle weight.
- Playwright 1.66.1: all 14 smoke tests passed in desktop Chromium and iPhone 13-sized Chromium emulation (not real iOS Safari).
- Vite 8.4.4: build succeeded. Combined engine lab JS ~1.72 MB (448 KB gzip); Vite warns about size. Future games should import only their chosen engine.
- All five legacy Arcade HTML links verified: Final Showdown, Street Ball, Reel Legends, Buck Fever, Fourth and Glory. Each opens with its selected UI element visible and no immediate uncaught JS errors. Tests are deliberately read-only, not full gameplay simulations.
- Standard Playwright browser download was blocked by environment HTTP 403. Test run used temporary npm-installed @sparticuz/chromium 158.0.1 via CHROMIUM_PATH=/tmp/chromium; this optional workaround was not added to project dependencies or lockfile.

## Colyseus evaluation

Existing online Street Ball uses Supabase; keep that system intact. Colyseus offers server-owned rooms, matchmaking and synchronization; a long-running Node/WebSocket server is necessary, and GitHub Pages hosts static files only. Do not buy cloud hosting or migrate now. First implement a two-client regression test with an isolated test room (not real production users), including staggered ready events, duplicate ready events, disconnect/reconnect and agreement on authoritative match start. Evaluate Colyseus in a local-only prototype afterward if required.
- https://docs.colyseus.io/
- https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages

## Kenney evaluation

Potential free assets (reported CC0): UI Pack for menus/HUD and Input Prompts for touch/keyboard/controller hints. Select individual files for future games and verify the included license before importing; record source URL, pack version, license and filename. No assets were downloaded or incorporated this time; keep the original artwork intact.
- https://kenney.nl/assets/ui-pack
- https://kenney.nl/assets/input-prompts

## Next steps

Start with automated interaction tests for solo games (start, pause, restart, scoring, touch press/release) and a test-only multiplayer ready-state harness. Build one new game with Phaser instead of rewriting all existing ones at once; Three.js is available for a future 3D game. Do not merge/deploy this branch until review.
