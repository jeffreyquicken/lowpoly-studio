# ElevenLabs script: 007-andalouse

Voice: designed Flemish Dirk voice (as ep 1-6), model v4. Paste the block below as is; one take for the whole episode.
Phonetic spelling (de, dere, dem, Allay) gives the Flemish accent; captions keep the normal spelling from `episode.json`. "Andaloose" = andalouse the Flemish way; "freetkot" = frietkot; "stoofflays" = stoofvlees.

```
[deadpan] At de freetkot, you get four seconds to choose a sauce. [pause] Dere are tirty-two sauces.

Every Friday, I read dem all. [reading] Samurai. Brasil. Pickles. Stoofflays.

[flatly] And every Friday, I say: mayonnaise. [pause] Tirty-four years.

Last Friday... [long pause] [quietly] I said: andaloose.

[long pause] [deadpan] At home, Marleen was very quiet. Den she asked: [suspicious] who is she?

[innocent] I said: Andaloose... [pause] She is from Spain.

[long pause] [deadpan] Allay.
```

After the take: put the MP3 in `inbox/`; it becomes `takes/dirk-007.mp3` (voice provider `take`). The silent stare (line 5) is a cutaway: the take's pause after "andaloose" is replaced by the 2 s shot. Check that whisper caught "Allez."

## Take 2026-12-11
`takes/dirk-007.mp3` (Jeffrey; says "Joppie" instead of "Stoofvlees": captions and the sauce board follow the take). Line 1 replaced by his separate clip `takes/dirk-007-line1-frietkot.mp3` (0-3.95 s, then the take from 3.90 s to 34.20 s, + 0.25 s silence), and the take's own Allez replaced by the one from ep 003 (`003-not-aware/takes/dirk-003.mp3` 33.45-34.24 s) -> `takes/dirk-007-v2.mp3` (35.7 s). Levels matched, no gain. Whisper hears the Allez as "Are they?": set by hand in `dirk-007-v2.words.json` (34.55-35.08).
Fix: the first splice cut the take at 34.45 s, but its own Allez starts at 34.37 s (a bit of it was audible); now cut at 34.20 s in the silence.
