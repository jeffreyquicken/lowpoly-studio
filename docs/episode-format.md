# episode.json

```json
{
  "id": "001-meet-dirk", "series": "dirk", "title": "Meet Dirk", "format": "9:16",
  "voice": { "provider": "say", "voice": "Grandpa (English (UK))", "rate": 150 },
  "defaults": { "set": "kitchen", "cast": ["dirk"], "params": { "koterij": 3 } },
  "timing": { "sentenceGap": 0.45, "beatGap": 1.0, "lineGap": 0.65 },
  "music": { "id": "light-guitar", "gain": -18 },
  "lines": [ { "say": "My name is Dirk.", "stress": "Dirk.", "shot": "close" } ]
}
```

## format
`9:16` (default, 1080x1920) or `16:9` (2560x1440, YouTube channel banner: keep faces inside the centre 1546x423 safe area; kitchen shot `banner`). See `episodes/brand-banner`.

## voice
- `provider`: `say` (macOS stand-in) or `fish` (Fish Audio, not implemented yet).
- `provider: "take"` + `take: "takes/<file>.mp3"`: one recorded or ElevenLabs-generated take for all spoken lines, in order. `say` must be what is spoken (captions); `speak` is kept as the TTS text the take was generated from. Word times come from faster-whisper (cached as `takes/<file>.words.json`, commit it; aligner `ASR_PYTHON`, default `/tmp/asr/bin/python`). The take's own pauses are kept: `timing`, `pauseBefore` and `pauseAfter` don't apply, except `pauseAfter` before a silent line or on the last line (end hold). A silent line between two spoken lines (a cutaway) replaces the take's silence there: the take is trimmed after the line before it (then its `pauseAfter`), and the line after it gets its `pauseBefore`. After a new take, re-check `sfx.at` times (word/beat cues move by themselves). `voice`: voice name (say) ; `reference`: voice model id (fish); `rate`: words per minute (say).

## hook
`"hook": { "text": "32 sauces.|4 seconds.", "stress": "4", "until": 2.5 }`: big text at the top (22% height, cover style) for the first `until` seconds (default 2.5, 0.25 s fade), so the video says what it is about with the sound off. `|` = line break, `stress` = word in yellow. Pair it with a first shot that shows the subject (a set shot, not Dirk's face). Hidden in covers (`nocap`). Every new episode gets one (from ep 7).

## lines[] (one sentence or beat each)
| Field | Sticky | Meaning |
|---|---|---|
| `say` | | Spoken + captioned text. Either `say` or `duration`. |
| `speak` | | Text sent to TTS when the pronunciation differs (`"kotteray"` for koterij). Captions still show `say`. |
| `duration` | | Silent line length in seconds (for end beats, reaction shots). |
| `pauseBefore` / `pauseAfter` | | Silence around the line (s). The shot cuts in at the start of `pauseBefore` (cut, beat, then the words). Default after: `timing.lineGap`. |
| `stress` | | The word that lands: caption turns yellow, pose lands, head nods. Must be in `say` (with punctuation as written). |
| `set` | yes | `kitchen`, `garden`, `platform`, `frituur`, `grote-markt` (plate: real photo, look tests only; decision 0003), `alley` (tracked moving clip, look tests only; decision 0004), `xmas-market` (fixed-camera clip of a real Christmas market, CC BY: publishable with credit), `grand-place` (plate: the empty Grand-Place in Brussels, CC0: publishable), `street` (see `sets/*.js` meta). |
| `cast` | yes | `["dirk"]` or `[{"id": "dirk", "at": "by-koterij"}]`. Without `at`, the n-th cast member gets the set's n-th anchor. `[]` = nobody. A cast entry can set `face` for someone who is not speaking (`{"id": "jeanluc", "at": "seat", "face": "closed"}`). |
| `speaker` | yes | Who talks (mouth, pose, face). Default: first in cast. A speaker who is not in the cast is a voice-over: nobody's mouth moves and character shots frame the first cast member. |
| `shot` | | Character shots: `face`, `close`, `medium` (default), `full`. Set shots: per set (`wide`, `table`, `banner`, `koterij`, `pan-koterij`). |
| `pose` | | `rest` (default), `palms-up`, `shrug`, `point`, `finger-up`, `arms-crossed`, `lean`, `shake` (salting a plate; Marleen shows her pocket salt), `phone` (reading a message; Dirk shows his phone), `cup` (Dirk holds a red mulled-wine mug at chest height), `speech` (Dirk reads from a sheet of paper, ep 014). Poses with a prop (`phone`, `cup`, `speech`) are in place from the start of the line; the others land on the stressed word. Speaker only, also on a silent line (`speaker` + `duration`). |
| `mouth` | | `false`: the speaker acts (pose, face, camera) but the mouth stays shut: someone else's voice narrates over them (Marleen points at the koterij while Dirk lists her complaints). Default `true`. |
| `face` | | `flat` (default), `wide`, `closed`, `side`, `frown`, `happy`, `smug` (half-lidded, lopsided grin, one brow up), `shout` (eyes wide, brows down hard, mouth wide open even between words: Dirk snaps, ep 021). |
| `params` | yes | Set parameters, e.g. `{"koterij": 4}` (1..6 extensions). |
| `beat` | | Set animation: `{"name": "bird-plank", "at": 0.2}` (seconds after line start). |
| `sfx` | | Sound effects on this line, see Sound. |
| `ambience` | yes | `{"id": "room-tone", "gain": -12}` loops under this and following lines until changed; `null` stops it. |

## Sets
- **kitchen**: anchors `seat` (sit), `seat-side` (sit), `seat-left` (sit; chair only with `border`), `stand`, `counter` and `window` (stand, both visible in `wide`). Shots `wide`, `table`, `dinner` (all three seats), `border` (salt on the line), `salts` (static close-up of the compromise salts, no jump between lines), `marleen` (her hands and plate at `seat`). Params `border` (1 = language border taped across the table, salt/pepper/mayonnaise, third chair; hides glass and newspaper), `salt` (0 = salt gone), `salts` (0..4: Kevin's compromise replaces salt, pepper and mayonnaise: Flemish, + French, + Brussels on the tape, + a tiny German one). With `border` there is a plate with potatoes at `seat`. Param `xmas` (1 = Christmas tree with star and lights in the front-left corner), beat `lights-out` (lights flicker and go out), shots `speech` (Dirk at `stand` by the tree + the table) and `tree` (Dirk + tree, closer). Param `stew` (1 = stoofvlees dinner: cast-iron pot with ladle and steam, bowl of fries, Dirk's plate at `seat`; hides the newspaper), shot `stew` (the pot in front, Dirk behind it at `seat`).
- **garden**: anchors `stand`, `by-koterij`, `look` (staring at the koterij, back three-quarters to the camera), `door` (Dirk filling the shed doorway), `visitor` (next to the door, turned to `door`), `armchair` (sit; needs param `armchair`), `roof-shed` (inside the koterij-7 roof shed, face in its window). Shots also `door`, `roof-shed` (whole koterij incl. the roof shed), `sill` (the roof shed's window). Param `armchair` (1 = shed door open, Dirk's armchair in the doorway); `koterij` 7 = a koterij for the koterij on the block extension's roof (ep 019). Beat `beer-sill` (Dirk's beer glass is put down on the roof shed's sill from off-screen, ~0.9 s). Shots `wide`, `koterij`, `pan-koterij`, `veranda` (the new veranda + koterij, `look` in the foreground) (pans from the house to the koterij). Beats `bird-plank`, `bird-flag` (needs koterij >= 5: a bird lands on the Belgian flag and rides it down the pole to the roof, ~2.4 s). Params `koterij` (1..6), `split` (1 = front painted half white, half brown), `sheep`, `spain` (1 = small Spanish flag on the level-3 roof, left of the tower; needs koterij 6), `wrapped` (1 = the original shed gift-wrapped: red ribbon + bow on the front; year-end carousel), `veranda` (1 = brand-new white PVC glass veranda on the left of the shed, protective film and a price sticker still on; ep 022), `veranda` (1 = brand-new white PVC glass veranda on the left of the shed, protective film and a price sticker still on; ep 022), `cuprack` (1 = free-standing rack with 32 market mugs in front of the koterij; shot `cuprack`, beat `bird-cup`: a bird lands on the rack and the top-right mug falls, ~2.2 s).
- **platform**: train platform under a canopy (generic train, no real livery). Anchors `stand` (clear camera line in front), `kiosk` (coffee kiosk). Shots `wide` (behind the crowd along the platform, train on the right), `leave` (low from the edge), `board` (departure board), `kiosk`. Params `train` (0/1), `crowd` (0/1), `delays` (0..3 on the board). Beats `train-leave` (accelerates out to the left, gone in ~4 s; crowd heads follow), `board-delays` (delays tick up every 0.9 s, Leuven ends up cancelled).
- **frituur**: inside a frituur, customer side (no real shop or brand): steel counter, fryers, sauce board (32 sauces), price board, a cone of fries with mayonnaise. Anchors `front` (Dirk facing the camera, counter and board behind him), `order` (at the counter, back to the camera), `fryer` (behind the counter, left; use for the `frietman`). Shots `wide`, `board` (the whole sauce board), `counter`, `board-pan` (close, slowly down the left column of the sauce list), `stare` (from behind the counter: Dirk at `order` with the queue fanned out behind him). Param `queue` (0/1; set 0 for character shots at `front`, the queue stands where that camera is). Beat `stare` (the queue looks up from their phones at Dirk in 0.4 s). Shot `fries` (close on the cone of fries on the counter) + beat `flag` (a tiny Belgian flag on a stick comes down into the fries in 0.35 s, then wobbles).

- **xmas-market** (plate, decisions 0003/0004): a 3D mulled-wine booth (sign GLÜHWEIN €5 + BEKER €3, kettle with steam, fairy lights) on the empty pavement of a real Christmas market at night (10 s fixed-camera clip; every line plays its own piece of it). Anchors `left` (Dirk), `right` (Marleen), `vendor` (behind the counter: use `vendor`). Shots `wide` (both + booth + real stalls), `booth` (booth with sign, hook shot; sign sits below the hook text), `counter` (counter top + vendor). Params `cups` (0..32 returned mugs on the counter), `bag` (blue bag of mugs at Marleen's feet). Character shots crop the 1080p clip a lot: the background goes soft (blur), which reads as depth of field.
- **grand-place** (plate, decision 0003): the Grand-Place / Grote Markt in Brussels, almost empty (lockdown, March 2020), overcast; CC0 photo, publishable. Anchors `square` (Dirk, foreground cobbles), `tourist` (to his right, turned towards him; use the `tourist` extra). Shots `wide` (town hall tower + guild houses + the two of them; hook shot, sky free for the hook text), `square` (lower crop on the two of them).
- **street**: a Flemish residential street: terraced brick houses, two pavements, parked cars, a lamppost with three faded election posters (2012/2018/2024), the hole in the road. Anchors `curb` (far pavement behind the hole, facing the camera), `hole` (next to the hole), `side` (pavement, left of `curb`), `party` (in the crowd right behind the hole, facing the camera). Shots `wide` (from above the near pavement: crowd + hole), `two` (Dirk at `curb` + whoever is at `side`), `hole` (close, down on the hole), `poster`, `sign` (hole + roadworks sign), `street` (high and wide: the whole row), `party` (whoever is at `party` + the cake). Params `hole` (0 fresh black patch, 1 old hole with puddle + faded cone + weeds, 2 new hole with dirt heap, new cone and sign "WERKEN TOT 2037"), `crowd` (0, 1 = neighbours with coffee chatting around the hole, 2 = one neighbour on the far pavement, turned away), `night` (0/1: dark sky, lamppost on, some windows lit), `poster` (default 1), `chair` (white garden chair by the hole), `shovel` (in the dirt heap, needs `hole: 2`), `roller` (road roller on the patch), `party` (the hole's 10th birthday: bunting in the Belgian colours, cake with 10 flickering candles on a folding table). Beat `roller-leave` (the roller drives off to the right, ~3 s).

## Timing
Each sentence is synthesised on its own and joined with our own silences, so comic timing is in the JSON, not up to the TTS:
- `timing.sentenceGap` (0.45 s) between sentences in a line; a sentence ending in `...` gets `timing.beatGap` (1.0 s) instead.
- `timing.lineGap` (0.65 s) after every line, unless `pauseAfter` is set.
- `say` and `speak` must split into the same number of sentences.

## Sound (see docs/decisions/0002-sound.md)
Ids come from `assets/sfx/manifest.json` (validate.mjs rejects unknown ids; override the manifest path with `SFX_MANIFEST`). Gains are dB.

- `lines[].sfx`: `[{ id, at?, word?, beat?, gain?, dur?, fadeIn?, fadeOut?, loop? }]`. Time reference, at most one (default `at: 0`):
  `at` = seconds after the line start (the cut point, same zero as `beat.at`); `word` = start of that word of `say` (matched like `stress`, ignoring case/punctuation; first match); `beat` = seconds after this line's beat (`start + beat.at`; the line needs a `beat`). `dur` trims; `loop: true` needs `dur`. `fadeIn`/`fadeOut` in seconds.
- `lines[].ambience`: sticky `{ id, gain? }` or `null`. Each span runs from the line that sets it (from 0 if it is the first line) to the line that changes it (or the end), looped, 0.3 s crossfade at changes.
- top-level `music`: `{ id, gain? (-18), duck? (true), fadeIn? (1), fadeOut? (2) }`: looped/trimmed to the episode, ducked under the voice (sidechaincompress keyed on the voice).
- Mix: `node tools/mix.mjs episodes/<id>` -> `audio/mix.wav` (48 kHz stereo, loudnorm I=-14 TP=-1.5; voice is input 0 and sets the length, may come out up to 0.05 s shorter because of loudnorm) and prints a cue sheet (absolute time, kind, gain, id). `ep.mjs` runs it after the voice step; `--no-sfx` skips it and removes `mix.wav`. An episode without any sound gets no `mix.wav` (stale one removed); render then uses `voice.wav`.
- Credits: `out/credits.txt` lists the CC BY assets the episode uses (TASL), plus one line for CC0/public-domain ones. Paste it in the post description.

```json
"music": { "id": "light-guitar", "fadeIn": 1 },
"lines": [
  { "say": "I was born with a brick in my stomach.", "ambience": { "id": "kitchen-room", "gain": -12 },
    "sfx": [{ "id": "thud", "word": "brick" }] },
  { "say": "So I built a koterij.", "set": "garden", "ambience": { "id": "birds", "gain": -10 },
    "beat": { "name": "bird-plank", "at": 1.0 }, "sfx": [{ "id": "plank-drop", "beat": 0.1, "gain": -3 }] }
]
```
