# Dirk: series bible (draft v1, 2026-12-08)

## Logline
Dirk, 58, Flemish. Company car, a koterij and six governments. He finds everything about Belgium completely normal, and explains it to the world deadpan.

**Bio:** "Dirk. 58. Belgian. It's complicated."
**Handle ideas:** @dirk.is.belgian · @dirk.notes · @itsjustdirk (check availability)

## Language and voice
- **English** voice-over and captions for reach (Misha does the same), with a few Flemish words as a signature: *allez*, *amai*, *ja maar*, *'t is wa 't is*.
- Voice: a slow, dry man's voice with a light Flemish accent. Options: (a) you record it yourself (authentic accent, free, costs time), (b) an AI voice clone of you (record once, then text-to-speech), (c) a stock AI voice. My advice: **(b)**. It's authentic and scales to daily posting.

## Tone
- Deadpan inner monologue, straight to camera. Short sentences. Dirk never laughs; the world is absurd, he isn't.
- Punchline always in the last line, then 1 s of silence + Dirk looking into the camera, then the sign-off: a dry **"Allez."** Always the same word, so it becomes the series' signature. Only swap it when another phrase is itself the joke (e.g. "niks aan te doen" in a tax episode).
- In a voice take, keep the take's own "Allez." Only when Jeffrey asks, splice in the one from ep 003 (`episodes/003-not-aware/takes/dirk-003.mp3`, 33.45–34.24 s, word at 33.54–34.07): cut the new take just before its own Allez, ffmpeg concat with 20 ms fades, save as `takes/dirk-<nr>-v2.mp3` + a copied `.words.json` with the Allez times fixed (done for ep 004 and 005).
- Never mean about other groups; the joke is always on Belgium as a system and on Dirk himself.

## Cast
| Character | Who | Look (low-poly) | Running gag |
|---|---|---|---|
| **Dirk** (58) | 34 years at the same insurer. **No hometown, on purpose:** every Fleming should be able to see him as their neighbour; when asked, he dodges. Company car. Lives for Friday fries and the Tour of Flanders. | Bald with a grey rim of hair, moustache, sleeveless fleece vest, slight belly, glasses | "It's fine." · the koterij keeps growing |
| **Marleen** (56) | His wife. Runs the family WhatsApp group. Cava at 4 p.m. is "apéro". | Short red hair, cardigan, glass of cava | Apéro never ends before 11 p.m. |
| **Kevin** (29) | Son. Works in Brussels "something with the EU". Comes home with his laundry. | Slim suit, lanyard, AirPods | Nobody knows what he does, him included |
| **Jean-Luc** (60) | Walloon brother-in-law. Each speaks his own language, both understand, nobody admits it. | Sports jacket, scarf, cigarette | Every conversation two languages, zero translation |
| **Joost** (45) | Dutch neighbour. Too direct, splits every bill. | Orange polo, bike helmet | Brings one beer for four people |
| **The koterij** | Dirk's self-built shed, attached to the house. | Grows one extension per episode | Never finished, never has a permit |

## Sets (start with 4)
1. **Kitchen**: deep fryer, brown tiles, family calendar on the fridge.
2. **Back garden + koterij**: rain, brick wall, the koterij.
3. **Company car in traffic on the Brussels Ring**: dashboard, wipers, endless red lights.
4. **Frituur / café on the square**: counter, sauce bottles, church tower in the background.

Later: town hall counter, Kevin's Brussels office, Jean-Luc's house in Namur, the Belgian coast.

## Episode format
- 20–40 s, 60–100 words, 3–6 shots, mostly 1 set.
- Line 1 = hook (a strange fact said as if it's normal). Last line = punchline, then 1 s silence, then "Allez." (sign-off), then ~0.5 s of picture.
- English captions a few words at a time, key word highlighted.
- Recurring end shot: the koterij, a bit bigger than last time (unspoken running gag; viewers will spot it).

## First 10 episodes
1. **Meet Dirk**: "My name is Dirk. I have six governments and one koterij. Only one of them works."
2. **The company car**: "In Belgium your salary is a car. My car earns more than me."
3. **541 days**: "We once had no government for 541 days. Best year of my life."
4. **The Dutch neighbour**: "Joost came to the party. He brought one beer. For himself."
5. **Jean-Luc**: "My brother-in-law speaks French. I speak Flemish. We've talked for 31 years. Never understood a word. Very good relationship."
6. **The Ring**: "Monday, 8 a.m. Brussels Ring. I'm still here. It's Wednesday."
7. **Building permit**: "I applied for a permit in 2019. The koterij was built in 2018."
8. **Friday fries**: "Friday is fries. This is not a tradition. This is the law."
9. **Kevin explains his job**: "Kevin works for the EU. He explained it for an hour. Now I also work for the EU."
10. **Rain**: "Belgian summer. We went to the coast. It was very nice. We stayed in the car."

## Episode 1: script (≈30 s)
| # | Shot | Voice-over (Dirk) |
|---|---|---|
| 1 | Close-up of Dirk at the kitchen table, looking into the camera. Rain against the window. | "My name is Dirk. Fifty-eight. Belgian." |
| 2 | Wide: the kitchen, Marleen in the background with cava. | "I have a wife, a son, and a company car." |
| 3 | Back garden: slow pan to the koterij. | "I also have a koterij. I built it myself." |
| 4 | Dirk in front of the koterij, in the rain. | "We have six governments. Nobody knows how many ministers." |
| 5 | Close-up of Dirk. | "But it's fine." |
| 6 | Dirk, 1 s silence, looking into the camera. | "Allez." |
| end | The koterij. A little bird lands on it, and a plank falls off. | – |

## What the pipeline needs (on top of the El Professor engine)
Reuse: `drawFrame(t)` rendering, voice alignment (faster-whisper), word captions, Playwright/ffmpeg export.
New:
1. **Clean low-poly look** (flat shading, soft light, warm Belgian palette, rain) instead of the PS1 dithering. That's closer to what works now, with its own palette.
2. **Characters as modules**: Dirk, Marleen, Kevin, Jean-Luc, Joost. Each one geometry + colours + a few poses + mouth.
3. **Sets as modules**: kitchen, garden + koterij (with a parameter for its "size"), car, frituur.
4. **Episode spec (JSON)**: per line the set, shot (close/wide/pan), who's in frame, pose; no code per episode.
5. **Voice**: a voice clone (or recorded takes) → the same alignment step as now.

## Test plan
1. Build Dirk + the kitchen → 3 stills to judge the look.
2. Render episode 1 → you judge it.
3. If good: episodes 2–10 as a batch, post 3–4 per week on TikTok, Reels and Shorts for 6–8 weeks.
4. Stop if under ~5k followers and no video above ~100k views.
