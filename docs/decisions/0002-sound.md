# 0002. Sound: ready-made SFX/music from Openverse, earshot for gaps, mixed against our own timings

Date: 2026-12-09 · Status: accepted

## Context
Episodes had voice only. Jeffrey wants sound effects, ambience and music, using as many ready-made sounds as possible. Openverse (api.openverse.org, no key) indexes CC/public-domain audio (Freesound, Jamendo, Wikimedia). earshot (github.com/Leonxlnx/earshot, MIT) renders SFX in code from public-domain recordings, CPU-only. Alignment must be exact: we already have word times (`timings.json`) and beat times (`beat.at`, relative to line start).

## Decision
1. **Local, pinned library.** `assets/sfx/<slug>.<ext>` + `assets/sfx/manifest.json` (`{ "<slug>": {...} }`), committed. Nothing is fetched at render time.
   Openverse entry: `{slug, file, kind: "sfx"|"ambience"|"music", source: "openverse", openverse_id, title, creator, creator_url, landing_url, license, license_version, license_url, duration, tags}`.
   earshot entry: `{slug, file, kind, source: "earshot", prompt, seed, dur, license: "generated", duration}`.
2. **License allowlist** checked on the returned `license` field (not only the query filter): `cc0`, `pdm`, `by`. Rejected: `by-sa`, anything `nc` or `nd`, `sampling+`. Rank cc0/pdm first.
3. **Sources in order:** Openverse first; earshot only when nothing on Openverse passes the allowlist and fits.
4. **Credits.** `assets/CREDITS.md` (whole library) and per episode `episodes/<id>/out/credits.txt` listing the `by` assets that episode uses in TASL form ("Title" by Creator (url), licensed CC BY 4.0 (license url)), ready to paste into the post description.
5. **Episode data** (no code in episodes):
   - per line `sfx: [{ id, at?, word?, beat?, gain?, dur?, fadeIn?, fadeOut?, loop? }]`. Time reference, exactly one of: `at` = seconds after line start (the cut point, same zero as `beat.at`), `word` = start of that word in the line (matched like `stress`), `beat` = seconds after this line's beat time (`line.start + beat.at`). Default `at: 0`. `gain` in dB (default 0). `dur` trims; `loop: true` + `dur` loops.
   - per line `ambience` (sticky): `{ id, gain? }` or `null` to stop; loops under every line until changed, short crossfade at changes.
   - episode `music: { id, gain? (default -18), duck? (default true), fadeIn?, fadeOut? }`: looped/trimmed to episode length, ducked under the voice.
   - Validation: unknown id, missing word, `beat` on a line without beat, more than one time reference = error.
6. **Mix step** `tools/mix.mjs` -> `episodes/<id>/audio/mix.wav` (48 kHz stereo, gitignored). Voice is input 0 and sets the length. Every input resampled to 48 kHz stereo; `adelay` for placement; `amix` with `normalize=0`, `duration=first`; music ducked with `sidechaincompress` keyed on voice; one `loudnorm` to about -14 LUFS (I=-14, TP=-1.5) at the end. `render.mjs` uses `mix.wav` when present, else `voice.wav`. `ep.mjs` runs mix after voice.

## Alternatives considered
- Hyperframes as renderer: duplicates `render.mjs` (headless browser + ffmpeg), would mean a rewrite.
- Fetching assets at render time: non-deterministic; Freesound uploads can disappear.
- earshot's own timing/video features for alignment: our word and beat times are exact, so placement is ours.

## Consequences
- Every `by` asset needs the credit in the post description: use `out/credits.txt`.
- The library grows per set; add sounds with `tools/sfx-fetch.mjs` / `tools/sfx-gen.mjs`, never by hand-editing the manifest.
- Nobody has listened to the mix in an automated run; level choices need Jeffrey's ear.
