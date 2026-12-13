# QA pass: episodes marked "Ready to post" (2026-12-13)

Scope: 003, 004, 005, 006, 007, 012 (final MP4 in `out/`, cover, post kit). Method: the final MP4's audio transcribed with faster-whisper (small.en), compared word by word with the caption words in `timings.json`; frame sheets at 1 fps; loudness with ffmpeg `loudnorm`; covers side by side.

## Clean
- **Audio vs captions:** no missing or extra words in any episode. All differences are expected: Flemish words Whisper can't spell (koterij, Allez, Marleen, Joppie, andalouse, NMBS), numbers written out, US/UK spelling. Word timing agrees within 0.6 s everywhere (single words only, no drift).
- **Format:** all 1080x1920, 30 fps, audio present.
- **Loudness:** -14.2 to -14.7 LUFS integrated for all six, consistent and on the platform target.
- **Covers:** 004, 005, 006, 007 and 012 are fine (text readable, no face covered).

## Fixed
- **003 cover:** the hook text sat on Dirk's head (frame at 24 s). New cover from the frame at 17 s (garden wide shot, koterij in view, face free); `post.md` updated.

## Needs Jeffrey's call (not changed)
1. **003 has no on-screen hook text** and opens on Dirk's face; it predates the hook rule. Proposal: `hook` "I used the|minister's excuse." over a first shot of the koterij, re-render. Changes the opening, so not done without his OK.
2. **007 captions over the sauce board (0-12 s) are hard to read:** white words on top of the board's white menu text ("At", "you", "seconds", "Samurai.", "Tar Every Friday"). Options: a dark caption box on busy shots (engine change, affects all episodes) or move the caption lower for that shot only. Recommendation: per-shot caption position, smallest change.
3. **Cosmetic:** 004 salts shot crops Marleen at the eyes (about 5-12 s and 31-38 s, the condiments are the subject so arguably fine); the Kevin close-up in 004 (22-26 s) and the Marleen close-up in 012 (33-38 s) have the ceiling lamp as a bright yellow blob at the top edge.

## Note
`tools/cover.mjs` also needs the `CHROME=` override from STATUS (Playwright 1.57 wants headless shell 1200; cache has 1255).
