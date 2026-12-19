# Aura Arcade upgrade • December 19, 2026

## Release features
- New independently accessible `arcade.html` hub, linked from the public landing and live Arcade tab. Seven playable listings with real canvas screenshots (original game art).
- Recovered the user's saved `aura-quick-draw.html` standalone from Library (source size 12,391 bytes; archived Library original unchanged). Added existing Buck Fever II Blood Moon v0.5. Both are included as solo games, not multiplayer.
- Local Arcade XP, 12 actual trophies, rotating daily missions, weekly three-game mission, four cosmetic hub palettes, and separate personal best records per game/mode. Results are recorded on match/campaign completion or fish catches, not page loads. Training and known debug/forced test modes excluded.
- Earlier replay-polish improvements: difficulty settings, basketball match length, fighting combo, Buck Fever resume/checkpoint, Quick Bites fishing mode. Additional training dummy, football scenario presets, fishing run journal, control-release cleanup and navigation links.
- Online lobby: one idempotent launch timer, guarded polling and stale-response protection, quicker status refresh, disconnect input reset and host pause; reconnect transport can resume in simulated tests. Existing Supabase schema/auth/league Aura unchanged.
- No subscription, purchases or new services. Local XP is explicitly not league Aura, not synced across devices, and not a trusted leaderboard. No competitive prize or wagering mechanic.

## Verification
- 36 previous and new desktop/mobile Chromium tests passed; 2 additional mocked two-client Street Ball tests passed (38 total).
- Mock transport uses local BroadcastChannel, never actual production user or Supabase data. Real two-device network behavior and iOS Safari still need manual verification.
- All inline JavaScript scripts in edited pages parsed successfully. Arcade hub inspected at 390px mobile viewport: no horizontal overflow; all seven screenshots loaded.
- Full campaigns, full gameplay balance, global competition and leaderboards, every proposed cinematic/animation, and a real multiplayer tournament are not yet fully tested or implemented.
- Existing code and original game versions remain in the backup/pre-toolkit-2026-12-19 and replay-polish branches. No game engine rewrite; Phaser and Three.js remain available in isolated toolkit.

## Development
From toolkit:
```sh
npm ci
npx playwright install chromium
npm test
npm run test:static
```
Optional `CHROMIUM_PATH` environment variable selects compatible Chromium. Art capture script reproduces original game screenshots with a local legacy server running.
