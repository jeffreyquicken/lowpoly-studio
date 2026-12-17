# lowpoly-studio

Deterministic low-poly character episodes for a short-form channel (first series: Dirk, Belgian deadpan): `episode.json` + voice -> 9:16 MP4. Prototype.

## Stack
- three.js 0.170 (vendored via npm, no CDN), plain ES modules in the browser, no bundler
- Node tools: zod (validation), Playwright 1.57 + headless Chromium (frames), ffmpeg (audio + encode)
- Voice: macOS `say` as stand-in; Fish Audio API planned (`tools/voice.mjs`, provider `fish`)

## Layout
- `engine/`: `main.js` (drawFrame(t), camera shots, cast placement), `humanoid.js` (rig, face states, mouth), `poses.js`, `captions.js`, `timeline.js`, `kit.js` (geometry helpers), `registry.js` (all characters + sets)
- `characters/<id>.js`: a spec for `buildHumanoid` (colours, hair, glasses, cardigan, lips, nose, locked left arm, extras). Export `meta` + `build(kit, stance)`. Cast: `dirk`, `marleen` (cava), `kevin` (suit, EU lanyard, AirPods), `jeanluc` (sports jacket, scarf, cigarette + smoke), `joost` (tall, orange polo, bike helmet, one beer), `frietman` (extra behind the frituur counter: red apron, paper cap; never speaks), `vendor` (market vendor: red jacket, Santa hat, green scarf; never speaks, acts with `mouth: false`), `tourist` (bucket hat, camera, backpack, city map in his left hand; never speaks). Props: `rig.hold('L', obj, {upright: true})`; animated bits: `rig.ticks.push(t => …)`; body extras on `rig.torso`.
- `episodes/test-<name>/`: silent look-test episodes (one still per shot), not for publishing.
- `sets/<id>.js`: export `meta` (anchors, shots, beats, params) + `build(kit)` -> `{group, bg, anchors, shots, update(t, params, beat)}`
- Plate sets (real photo behind the 3D layer, decision 0003): `build()` also returns `plate` (src, w, h, fov, pos, pitch, yaw, blur); shots are crops `{crop: [cx, cy, zoom]}` and the 3D camera never moves. Photos in `assets/plates/` (credits in `assets/plates/CREDITS.md`). First one: `grote-markt` (CC BY-SA photo, look tests only), look test `episodes/test-plate`. Publishable: `grand-place` (CC0 photo, ep 021).
- Tracked plates (moving camera, decision 0004): `plate` has `frames` (JPG sequence, `0001.jpg`…), `count`, `fps`, `track` (camera.glb solved in Blender with `tools/track/solve.py` + exported by `tools/track/check.py … auto <h> <out> <camera.glb>@fps`). Clip time = episode time (or a set shot's `clip` start); the 3D camera follows the solved camera per frame, crops still apply. `drawFrame(t)` is async: tools `await` it. First one: `alley` (Mixkit stock, frames not in the repo, see the set file), look test `episodes/test-track`. `frames` without `track` = a fixed-camera (tripod) clip calibrated like a photo (fov/pos/pitch); every line plays its own piece of the clip (a shot's `clip` start, else a per-line offset), so a short clip covers a long episode: `xmas-market` (ep 018).
- Episodes live in a stage folder; move the folder (`git mv`) when the stage changes: `episodes/1-SCRIPT/<id>/` (script only, not built), `episodes/2-NO-AUDIO/<id>/` (built and rendered with the `say` stand-in, waiting for Jeffrey's take), `episodes/3-READY/<id>/` (his take in, `post.md` ready), `episodes/001-POSTED/<id>/` (posted; Jeffrey moves them there himself). Tools take the folder path, so nesting needs no changes (`node tools/ep.mjs episodes/2-NO-AUDIO/<id>`). Non-episodes (look tests `test-*`, `brand-banner`, `wrapped-2026`) stay at the top of `episodes/`. After a move, fix the paths in its `post.md`.
- `episodes/<stage>/<id>/`: `episode.json` (source), `post.md` (caption for all platforms + YouTube title), `elevenlabs.md` (paste-ready ElevenLabs script with tags), `timings.json` (generated), `audio/` (generated, ignored), `out/` (stills + mp4)
- `tools/`: `ep.mjs` (all steps), `validate.mjs`, `voice.mjs`, `mix.mjs` (sfx/ambience/music -> `audio/mix.wav`, `out/credits.txt`), `render.mjs`, `cover.mjs` (post cover), `carousel.mjs` (year-end 'Wrapped' carousel from `slides.json`, 1080x1350); sound library in `assets/sfx/` (decision 0002)
- `docs/bible.md`: series bible (cast, tone, episode ideas). `brand/`: channel art (profile pictures, YouTube banner from `episodes/brand-banner`). `docs/look-test/`: early look-test images.
- `docs/STATUS.md`: current state and next steps. Read first. `docs/episode-format.md`: every episode.json field.
- `docs/decisions/`: why things are the way they are.

## Commands
- Setup: `npm install` (Playwright browser: use the cached headless shell, don't run `playwright install`):
  `export CHROME=$(find ~/Library/Caches/ms-playwright -name chrome-headless-shell -type f | head -1)`
- Episode (validate -> voice -> mix -> stills): `node tools/ep.mjs episodes/<id>`; add `--mp4` for the video, `--no-sfx` to skip the mix
- Single steps: `node tools/validate.mjs episodes/<id>`, `node tools/voice.mjs episodes/<id> [--force]`, `node tools/mix.mjs episodes/<id>`, `node tools/render.mjs episodes/<id> --stills [--times 1,2] | --mp4`
- Preview in a browser: `npx http-server .` (or any static server at the repo root), open `/engine/index.html?ep=episodes/<id>`, click to play with voice; `&t=12.5` for a still

## Conventions
- Every frame is a pure function of t: no state carried between frames, randomness only via seeded `rand`/`hash`.
- New character or set = one file + one line in `engine/registry.js`; meta lists must match what build() returns (validate.mjs checks episodes against meta).
- Episodes never contain code. If an episode needs something new (pose, beat, shot, prop), add it to the engine/set, not the episode.
- Captions show `say`; TTS gets `speak` when pronunciation differs.

## Gotchas
- Telegram `sendVideo` needs `width`, `height` (and ideally `duration`, `thumbnail`), otherwise the app shows a 9:16 video squished.
- Pages must be served over http (ES modules + importmap); `file://` fails. `tools/render.mjs` starts its own server.
- Frames render fast (~15 ms each); ffmpeg 9.1 AAC hangs at 192k on mono audio, so the encode upmixes to stereo (`-ac 2`).

## Don't
- Don't commit secrets: API keys live in `~/.kb/*.env` (Fish: `~/.kb/fish.env`).
- Don't recreate existing shows or characters; this is an original series.
