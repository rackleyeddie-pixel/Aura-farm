# Aura Farm Cinematic Studio v1

A reusable, independent cutscene editor. Open `cinematic-studio.html` on GitHub Pages, or run `node scripts/serve-legacy.mjs` from the toolkit and visit http://127.0.0.1:4174/cinematic-studio.html.

## Workflow
- Load the 18-second Quick Draw example, start a new film, or import a JSON project.
- Select a shot in the timeline; edit its name, duration (1–15 s), scene, camera movement and subtitle. Add, duplicate, reorder and delete shots. Projects have up to 20 shots / 90 seconds.
- Select Custom image to import PNG, JPEG, or WebP artwork below 2 MB. All processing is local to the browser. Custom projects can be shared as JSON including image data.
- Preview and scrub; toggle original score. Save project downloads JSON; automatic browser storage is convenience, not a permanent backup.
- Export movie records the canvas and original audio in real time using MediaRecorder where supported, in MP4 or WebM depending on browser. Keep the tab visible. Export support varies on iPhone/Safari. If unavailable, download JSON and use the offline renderer.
- The sample film `cinematic-studio/ghosts-last-ride.mp4` uses H.264/AAC, 768x432 at 24fps, 18 seconds.

## Offline tools
From toolkit with dependencies installed:
```sh
CHROMIUM_PATH=/path/to/chromium node scripts/render-cinematic.mjs
CHROMIUM_PATH=/path/to/chromium node scripts/render-cinematic.mjs /path/to/project.json /path/to/output.mp4
```
Script uses the same deterministic scene engine as the studio. FFmpeg encodes the film, with synthesized original score, in a phone-compatible MP4.
For Blender editing from repository root:
```sh
blender -b --factory-startup --python toolkit/scripts/build-cinematic-blender.py -- /path/to/ghost-shot.blend
```
This creates an editable 2.5D Blender project with packed original images, independent layers, animated camera, Boe sway and ghost fade. Blender 4.3.2 was used to verify project creation; FFmpeg 7.1.6 successfully rendered the example. Blender source is optional, not needed for browser use.

## Scope
The first film is a layered motion-comic / 2.5D animation with scripted camera motion, particles and transitions; it is not generative full-motion video or a fully rigged 3D film. For true articulated horse gait and lip sync, future rigs or generated video shots are needed. ComfyUI / Wan is not installed, because local compatible GPU access has not been verified; no paid cloud service was used.
Existing arcade game pages and save data remain unchanged. Studio stores only its own local project key.
