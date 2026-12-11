# ElevenLabs script: 003-not-aware

Voice: designed Flemish Dirk voice (as ep 1-2), model v4. Paste the block below as is; one take for the whole episode.
Phonetic spelling (de, dis, dere, kotteray, Allay) gives the Flemish accent; captions keep the normal spelling from `episode.json`.

```
[deadpan] Around our minister of Justice, dere are a lot of investigations. Every time, she says: [innocent] I was not aware.

[flatly] She is de minister of Justice... [pause] So now, dis is de law.

Dis morning, de inspector from de town came. For de kotteray.

I said: [innocent] I was not aware I had a kotteray.

He said: [dry] Sir... you are standing in it.

[sighs] So now dere is an investigation around me too. Marleen says: [pleased] Good... Now you can become minister.

[long pause] [deadpan] Allay.
```

After the take: put the MP3 in `inbox/`; it becomes `takes/dirk-003.mp3` (voice provider `take`).

## Fix 2026-12-11: line 4 only
Jeffrey changed line 4 to "I was not aware I had a koterij". Generate only this line with the same voice and send the MP3; it gets spliced into `takes/dirk-003.mp3` in place of the old line 4 (18.4-20.4 s):
```
I said: [innocent] I was not aware I had a kotteray.
```
