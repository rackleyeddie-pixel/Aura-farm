# Quick Draw: Cinematic preview
Standalone, opt-in preview available from the Quick Draw card in Aura Arcade.
Original game remains unchanged. Preview saves under `auraQuickDrawCinematicPreview` locally and does not award league XP or change original game data.

- Original cast and reaction windows preserved; five opponents with original cinematic artwork, idle and action sprite poses, distinct locations, and illustrated Ghost ending.
- Campaign, free duel, practice, Ghost test, cast gallery, and difficulty selection.
- Assets are optimized WebP, hosted with the game; no paid service or external runtime is needed.
- Responsive touch-friendly FIRE button, keyboard support, clear green cue, reduced motion support.
- Sprite motion and ending are illustrated, not full 3D or articulated animation.
- Test: `cd toolkit && npx playwright test tests/quick-cinematic.spec.js`. Desktop and iPhone-sized Chromium emulation; real iPhone/Safari testing still recommended.
