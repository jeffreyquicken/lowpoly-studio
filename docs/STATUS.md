# Status

_Last updated: 2026-12-11_

## Goal (current phase)
Episode 1 of Dirk ("Meet Dirk") rendered end to end from `episode.json` with one command, so the format can be tested on TikTok/Reels/Shorts. Done = MP4 that Jeffrey approves.

## Done (recent)
- 2026-12-11 Ep 006-on-time with Jeffrey's ElevenLabs take (`takes/dirk-006.mp3`, his script tweak: NMBS as `[acronym]en-em-bé ès`) + his separate NMBS clip (`takes/dirk-006-nmbs.mp3`, +1 dB) spliced over the take's NMBS (take 16.33-16.93 s) -> `takes/dirk-006-v2.mp3`; 51/53 words aligned, Allez caught. 35.0 s, cover at 13 s, `post.md` ready. Whisper hears the Flemish letters as "An MBS is": expected. Stills checked, not watched end to end, not listened to.
- 2026-12-11 Ep 003 line 4 is now "I said: I was not aware I had a koterij." (Jeffrey): his one-line ElevenLabs clip (`takes/dirk-003-line4-koterij.mp3`, -2 dB) spliced into the take in place of "I was not aware." (old 18.90-20.25 s) -> `takes/dirk-003-v2.mp3` + `.words.json` (later words +1.10 s). Re-rendered: 40.5 s; stress `koterij.`; cover at 24 s. Splice region transcribed back correctly; not watched end to end, not listened to.
- 2026-12-11 `post.md` is now a full posting kit (status, video, cover, captions per platform, pinned comment, after-posting checklist) for eps 1-6; new `tools/cover.mjs` renders `out/cover.png` (engine frame without subtitles + hook text at 22% height, caption style). Covers made for eps 1-6 (1-2 as a fix for the identical TikTok grid). Posting: daily 18:30 (Todoist). Ep 6 still on the `say` stand-in.
- 2026-12-10 Ep 006-on-time (NMBS: the train is on time, nobody was ready, NMBS apologises) built and rendered with the `say` stand-in: 34.4 s (expect ~28 s with a take). New set `platform` (canopy, track, generic train with beat `train-leave`, departure board with param `delays` + beat `board-delays`, coffee kiosk, deterministic crowd), pose `phone` + Dirk's phone prop. New sfx (CC0): `station-ambience` (Liège-Guillemins), `train-depart`, `train-door`, `station-chime`. `script.md`, `elevenlabs.md`, `post.md` written. Stills checked, not watched end to end, sounds not listened to. Needs Jeffrey's ElevenLabs take.
- 2026-12-10 Ep 005-black-sheep built and rendered with Jeffrey's ElevenLabs take (he says "still missing": added to the caption; "fifty-eight" spoken as 58, interpolated), Allez spliced from ep 003 on his request (`takes/dirk-005-v2.mp3`). 43.2 s, sent on Telegram. Garden: param `sheep`, beat `sheep-look` (head comes up and turns to the camera), shot `sheep` (koterij 6 behind). New sfx `sheep-baa` (CC0). `post.md` written. Stills checked, not watched end to end.
- 2026-12-10 Ep 004 'Allez.' replaced by the one from ep 003 (Jeffrey didn't like the ep 4 one): `takes/dirk-004-v2.mp3` = dirk-004 up to 45.70 s + dirk-003 33.45-34.24 s (Allez 33.54-34.07, similar level), words.json copied with Allez at 45.79-46.32. 54.2 s, sent on Telegram. Reusable trick: splice a good 'Allez.' from another take.
- 2026-12-10 Ep 004 with Jeffrey's ElevenLabs take (`takes/dirk-004.mp3`, 101/101 words aligned incl. 'Allez.'): 54.5 s, rendered, sent to Jeffrey on Telegram. `tools/voice.mjs`: a silent line between two spoken lines (cutaway) now replaces the take's silence (trim after the line before + its `pauseAfter`, `pauseBefore` on the line after); end beats unchanged. Aligner venv `/tmp/asr` recreated (gets wiped with /tmp). Stills checked, not watched end to end.
- 2026-12-10 Ep 004 script rewritten with Jeffrey (old one 'not funny enough'): salt needs a translator -> tape -> Jean-Luc/Dirk don't understand each other, 31 years, very good relationship -> Kevin ('nobody knows what he does') -> compromise: Flemish, French, Brussels (bilingual) and a very small German salt -> 'you may only use one if the other three agree' -> Marleen salts her potatoes from a pocket shaker (silent cutaway) -> Dirk stares, Allez -> koterij. Engine: kitchen param `salts`, shots `salts`/`marleen`, plate at `seat`; pose `shake`; `rig.poseProps` (prop shown only in a pose); Marleen's pocket salt. `say` stand-in 57.2 s (slow Grandpa voice; expect ~42 s with a take). Stills checked, MP4 rendered, not watched end to end. `elevenlabs.md` and `post.md` rewritten. Needs Jeffrey's ElevenLabs take.
- 2026-12-10 Ep 004-language-border rendered: `episodes/004-language-border/out/004-language-border.mp4` (46.6 s, 1080x1920, audio, `say` stand-in voice + mix). Not watched end to end. Fix: `tools/render.mjs` server sent 200 headers before reading the file, so any 404 crashed it. Playwright 1.57 wants headless shell build 1200, cache has 1255: run with `CHROME=~/Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google\ Chrome\ for\ Testing.app/Contents/MacOS/Google\ Chrome\ for\ Testing`.
- 2026-12-10 Ep 005-black-sheep: script approved (budget round, every party its own scapegoat, "together that is everybody"), `episodes/005-black-sheep/script.md`. Not built: needs a black sheep for the end shot, episode.json, elevenlabs.md, post.md.
- 2026-12-10 Ep 004 rewritten as `004-language-border` (Christmas table with a taped language border, salt on the line, Kevin's first episode: "The salt goes to a working group… Nobody has salt. Kevin got a promotion."). Replaces the koterij-compromise script: the koterij stays the silent end-shot gag (level 5). Kitchen: params `border`/`salt`, anchor `seat-left`, shots `dinner`/`border`. `say` stand-in 46.6 s (expect ~40 s with a take), stills checked, no MP4 yet. Kevin approved by Jeffrey; new face `smug` (lopsided grin) for his punchline. Needs an ElevenLabs take (Jeffrey provides the audio later).
- 2026-12-10 Ep 1 on Instagram, 18 h: 19.4k views, 116 follows, skip rate 35%, avg watch 25/47 s, ~38% watch to the end, like spike at the punchline. Lesson: fix the first 3 s, length is fine. `episodes/001-meet-dirk/stats.md`.
- 2026-12-10 Ep 003 ElevenLabs take (`takes/dirk-003.mp3`, 74/74 words; 'Allez.' added by hand at 33.55 s), end hold 1.0 s before the bird beat, 39.4 s. Stills checked, not watched end to end.
- 2026-12-10 Ep 002 new ElevenLabs take (`takes/dirk-002-v2.mp3`, 60/63 words aligned, 'Allez.' added by hand at 30.98 s: whisper misses it), re-rendered; end hold after 'Allez.' 2.3 s (`pauseAfter` 1.8 on the last line, now honoured for takes): 34.2 s. Stills checked, not watched end to end.
- 2026-12-10 Repo is the single home for Dirk: bible -> `docs/bible.md`, profile pictures -> `brand/`, look tests -> `docs/look-test/`; `outbox/dirk` removed (MP4s stay in `episodes/<id>/out/`).
- 2026-12-10 YouTube banner: episode `format: "16:9"` (2560x1440), kitchen shot `banner`, `episodes/brand-banner` -> `brand/youtube-banner-kitchen.png` (+ `.safe-area.png` with the mobile crop marked; v2: whole cast incl. faces inside the 1546x423 band, Jeffrey found v1 cut off). No text/handle on it yet.
- 2026-12-09 (replaced 2026-12-10) Episode 004-compromise (koterij painted half white, half brown; "only the bird is happy"): `say` stand-in, stills checked, not watched end to end. Garden param `split`. Needs an ElevenLabs take.
- 2026-12-09 Episode 003-not-aware (minister of Justice "I was not aware" -> koterij inspector, Marleen punchline): 42 s, `say` stand-in, koterij 4, stills checked, not watched end to end. Needs an ElevenLabs take.
- 2026-12-09 Episode 002-jeanlucs-plan (budget talks, Jean-Luc naps in Dirk's chair): 31.5 s, ElevenLabs v4 take + "Allez." sign-off (now a series rule in the bible), stills checked, not watched end to end. Engine: cast entries take `face` (non-speakers), speaker outside the cast = voice-over.
- 2026-12-09 Voice provider `take`: one ElevenLabs v4 take (designed Flemish voice, Flemish-English script with phonetic `speak`) aligned with faster-whisper (105/106 words). Ep 1 re-rendered with it: 46.9 s.
- 2026-12-09 Sound (decision 0002): library `assets/sfx/` (25 sounds, CC0 from Openverse + 1 earshot), `tools/sfx-fetch.mjs` (Openverse search/add/credits), `tools/sfx-gen.mjs` (earshot), episode fields `sfx`/`ambience`/`music`, `tools/mix.mjs` (placement on word/beat times, ducking, -14 LUFS), `out/credits.txt`. Ep 1 has music, ambience and 12 cues; end beat 4.0 s. Not listened to yet.
- 2026-12-08 Comic timing: each sentence synthesised separately, gaps set in `episode.timing` (sentence 0.45 s, `...` beat 1.0 s, line 0.65 s); shots cut in before `pauseBefore`. Ep 1 rewritten (brick in the stomach, permit laps, apéro, company car), 52 s.
- 2026-12-08 Kevin, Jean-Luc, Joost: full cast built. Rig: height/width, jacket with lapels, 'slick' hair, `rig.torso`, `rig.ticks` (cigarette smoke). Kitchen anchor `window`. Look test: `episodes/test-cast`.
- 2026-12-08 Marleen (second character): copper-red short hair, plum cardigan, earrings, cava glass that stays level (rig `hold`, locked left arm). Kitchen anchor `counter` so she shows in the wide shot. Look test: `episodes/test-marleen`.
- 2026-12-08 Look test approved (kitchen + Dirk, clean flat low-poly); face pass (outlined walrus moustache).
- 2026-12-08 Engine: humanoid rig (sit/stand, arm poses, face states, blinks, mouth from voice envelope), character/char-relative shots, captions with stressed word, set registry.
- 2026-12-08 Sets: kitchen, garden with koterij (6 levels), rain, `bird-plank` beat.
- 2026-12-08 Tools: validate (zod + registry), voice (macOS `say` stand-in, per-line cache, envelope + word times), stills + contact sheet, MP4 (JPEG frames -> ffmpeg), `ep.mjs` one command.
- 2026-12-08 Episode 001-meet-dirk rendered: `episodes/001-meet-dirk/out/001-meet-dirk.mp4` (23 s, 1080x1920, stand-in voice). Render + encode ~20 s.

## In progress
- Waiting for Jeffrey's review of episode 1 and 2.

## Next
0. Jeffrey listens to ep 1 with sound: levels (tick at 33.5 s, hammer under "So I built", end beat), music choice (ukulele vs pizzicato).
1. ElevenLabs provider (API, `previous_text` for context) or Voice Changer takes; Fish Audio provider in `tools/voice.mjs` (Jeffrey adds the API key to `~/.kb/fish.env`).
2. Lip sync and acting: mouth is a loudness envelope; consider visemes once the real voice is in.
3. Word timing: proportional estimate now; switch to faster-whisper alignment when the real voice is in.
4. Episodes 2–5 as a batch (Marleen approved; Kevin, Jean-Luc, Joost waiting for Jeffrey's OK). Every character needs its own voice (Fish); Jean-Luc speaks French.
5. ~~GitHub remote~~ done 2026-12-10: github.com/jeffreyquicken/lowpoly-studio (main). Renders in `episodes/*/out/` are committed (~20-25 MB per MP4 render); consider Git LFS or ignoring MP4s if the repo grows past ~1 GB.

## Blocked / waiting on
- Fish Audio API key: Jeffrey.
- GitHub repo: Jeffrey creates it (empty, private) and adds it to the token.

## Open questions
- Final voice: Fish clone of Jeffrey's voice vs stock Fish voice.
- Channel handle (@dirk.notes / @dirk.is.belgian / ...): availability not checked.
