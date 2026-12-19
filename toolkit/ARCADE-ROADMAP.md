# Aura Arcade — Replay Polish preview and game roadmap

December 19, 2026. Covers the five games currently linked in the Arcade menu on main (commit 5bddd31). Existing versions are preserved on main and backup/pre-toolkit-2026-12-19. No changes to the live site, Supabase database, league points, or live multiplayer code. The preview is local-only until reviewed.

## First implemented pass

| Game | New features | Default preserved |
|---|---|---|
| Final Showdown | Rookie/Classic/Legend CPU options; alternating attack combos with a damage bonus at 3+, live combo/best readout; resets clear held controls | Classic AI |
| Street Ball practice | 7/11/21-point games; difficulty adjusts player green-zone width and CPU pace/accuracy; game-end checks use selected target | Classic 21-point matches |
| Fourth & Glory | Rookie/Classic/Legend; Rookie wind/hash coaching, slower meter, friendlier accuracy/CPU; Legend tighter and faster | Classic timing |
| Buck Fever | Save completed-level checkpoint locally, resume after reload, confirmed restart option, personal completed-campaign best | Original four campaign levels and ending |
| Reel Legends | Quick bites option caps casting wait at 950 ms and extends hook window to 2.4s | Classic wait/hook window |

Local scores still aren't a verified leaderboard. Mode differences will need score categories if future online rankings are added. Full playthrough, actual iPhone Safari testing and multiplayer verification are still pending. The smoke and feature tests run under Chromium with desktop and iPhone-sized emulation. No game engine migration in this pass; use Phaser for a future richer prototype while keeping the originals playable.

## Ideas by game

- **Final Showdown:** best-of-three bouts, distinct fighter stats and windups, combos with counters, unique specials, larger controls, readable telegraphs, animated reactions, training dummy, six arena-specific events, boss tournament, eventual online combat only after reliable synchronized rooms.
- **Street Ball:** 7-point quick matches, HORSE/trick-shot mode, rival ladder, crowd reactions that grow with momentum, ankle-breaker animations and instant replay of dunks, visible stamina and defense timing, optional shot tutorial, multiple courts. Fix two-device launch, reconnect and synchronized rematches before adding online modes.
- **Fourth & Glory:** pressure challenges (last kick, 65 yards, blizzard), a route selection/drive scenario, holder snap timing as an optional expert mode, crowd intensity, camera replay of close kicks, stadium variety, accessible tutorial. Existing friend challenge is a lobby, not a verified live two-player kick game.
- **Buck Fever:** animal personalities and clearer tells, mini boss events, movement patterns, interactive scenery, accuracy/streak bonus, unlockable skins, opt-in level practice, hard-mode medals; preserve the humor and Buck Norris ending. Buck Fever 2 (vampire sequel) exists separately but is not on the main menu. Verify it before adding.
- **Reel Legends:** shorter dead time, visible fish silhouettes and ripples, lure-to-species clues, alternating fast/slow battle patterns, boss phases and weak moments, fish collection journal, zero-progress protection against repeated junk, configurable difficulty, daily fishing spot, memorable rare events with no purchases.

## Arcade-wide priority

1. Reliability: automated start, pointer-release, retry, restart, victory/defeat, mobile layout and full campaign tests. Resolve Street Ball lobby race with two isolated test clients; check actual iOS Safari. No production-user writes in tests.
2. Progression: separate records by difficulty/mode, actual unlockable trophies rather than the current 30-item preview, profile cosmetic rewards, daily challenge seeded equally, local save versioning.
3. Presentation: richer drawn characters and environments, animations with appropriate hit feedback, crowd and ambient sounds, mute/reduced-motion controls, no blocking cutscenes, new assets selected and licensed before use.
4. Replay: fast rematches, tournaments, rotating weekly missions, personal best, optional ghost runs, no paid or real-money wagers. Server-verified leaderboards or clearly local records.
5. Engine: prototype one game with Phaser; only migrate a game after side-by-side tests. Reserve Three.js for scenes with a true 3D benefit. Keep Supabase intact until session handling is tested.
