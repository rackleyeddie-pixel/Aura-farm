# Quick Draw: Cinematic preview
Standalone, opt-in preview available from the Quick Draw card in Aura Arcade.
Original game remains unchanged. Preview saves under `auraQuickDrawCinematicPreview` locally and does not award league XP or change original game data.

- Original cast and reaction windows preserved; five opponents with original cinematic artwork, idle and action sprite poses, distinct locations, and illustrated Ghost ending.
- Campaign, free duel, practice, Ghost test, cast gallery, and difficulty selection.
- Assets are optimized WebP, hosted with the game; no paid service or external runtime is needed.
- Responsive touch-friendly FIRE button, keyboard support, clear green cue, reduced motion support.
- Sprite motion and ending are illustrated, not full 3D or articulated animation.
- Test: `cd toolkit && npx playwright test tests/quick-cinematic.spec.js`. Desktop and iPhone-sized Chromium emulation; real iPhone/Safari testing still recommended.

## Living Frontier update
- Animated breathing, weight shift and clothing sway via anchored sprite strips; idle, intermediate arm raise and extended draw artwork, recoil and reholstering. Frame changes are visual and never delay the input cue.
- Procedural background motion: birds, dust, tumbleweeds, lantern light, forge smoke and midnight fog.
- Original synthesized Western theme (plucked strings and a reed melody), independent Music and Sound switches. Starts on user interaction, ducks under the draw cue, pauses/mutes in hidden tabs.
- Reduced-motion preference removes continuous ambient/sway motion and keeps essential cues. No purchased audio, libraries, or artwork.
- Browser tests cover asset loading, animation frame changes, draw progression, music controls, false starts, winning, ending, and original Arcade link.
