# episode.json

```json
{
  "id": "001-meet-dirk", "series": "dirk", "title": "Meet Dirk", "format": "9:16",
  "voice": { "provider": "say", "voice": "Grandpa (English (UK))", "rate": 150 },
  "defaults": { "set": "kitchen", "cast": ["dirk"], "params": { "koterij": 3 } },
  "lines": [ { "say": "My name is Dirk.", "stress": "Dirk.", "shot": "close" } ]
}
```

## voice
- `provider`: `say` (macOS stand-in) or `fish` (Fish Audio, not implemented yet). `voice`: voice name (say) ; `reference`: voice model id (fish); `rate`: words per minute (say).

## lines[] (one sentence or beat each)
| Field | Sticky | Meaning |
|---|---|---|
| `say` | | Spoken + captioned text. Either `say` or `duration`. |
| `speak` | | Text sent to TTS when the pronunciation differs (`"kotteray"` for koterij). Captions still show `say`. |
| `duration` | | Silent line length in seconds (for end beats, reaction shots). |
| `pauseBefore` / `pauseAfter` | | Silence around the line (s). Default after: 0.35. Use pauseBefore for deadpan timing. |
| `stress` | | The word that lands: caption turns yellow, pose lands, head nods. Must be in `say` (with punctuation as written). |
| `set` | yes | `kitchen`, `garden` (see `sets/*.js` meta). |
| `cast` | yes | `["dirk"]` or `[{"id": "dirk", "at": "by-koterij"}]`. Without `at`, the n-th cast member gets the set's n-th anchor. `[]` = nobody. |
| `speaker` | yes | Who talks (mouth, pose, face). Default: first in cast. |
| `shot` | | Character shots: `face`, `close`, `medium` (default), `full`. Set shots: per set (`wide`, `table`, `koterij`, `pan-koterij`). |
| `pose` | | `rest` (default), `palms-up`, `shrug`, `point`, `finger-up`, `arms-crossed`, `lean`. Speaker only. |
| `face` | | `flat` (default), `wide`, `closed`, `side`, `frown`, `happy`. |
| `params` | yes | Set parameters, e.g. `{"koterij": 4}` (1..6 extensions). |
| `beat` | | Set animation: `{"name": "bird-plank", "at": 0.2}` (seconds after line start). |

## Sets
- **kitchen**: anchors `seat` (sit), `seat-side` (sit), `stand`, `counter` and `window` (stand, both visible in `wide`). Shots `wide`, `table`.
- **garden**: anchors `stand`, `by-koterij`. Shots `wide`, `koterij`, `pan-koterij` (pans from the house to the koterij). Beat `bird-plank`. Param `koterij`.
