# Post: 020-right-of-way

**Status:** NOT ready to post: the voice is the macOS `say` stand-in (38 s; expect ~28–30 s with his take). Needs his ElevenLabs take from `elevenlabs.md` (`inbox/` → `takes/dirk-020.mp3`), then re-render, move to `3-READY/`.
Everything is CC0 or generated: no credits required (`out/credits.txt`). No real street, brand or number plate.

## 1. Video
`episodes/2-NO-AUDIO/020-right-of-way/out/020-right-of-way.mp4` (1080x1920). Upload this file on every platform, never a download from another app (watermarks get pushed less).

## 2. Cover (same on all three platforms)
`out/cover.png` is ready: the top shot of the four stopped cars with **4 cars. / Nobody goes.** as big text (it is also frame 1 of the video). Send it to your phone together with the MP4.
- Instagram: *Edit cover* → *Add from camera roll* → `cover.png`.
- TikTok: *Edit cover* → upload `cover.png` if the app offers it. Otherwise pick the first frame and type the text in the cover editor.
- YouTube: *Thumbnail* → upload `cover.png` if the app offers it. Otherwise pick the first frame.

Re-make it: `node tools/cover.mjs episodes/<stage>/020-right-of-way --t 1.0 --text "4 cars.|Nobody goes." --stress "Nobody"`.

## 3. Instagram (Reel)
Caption, paste as is:
```
Four cars. One crossing. Nobody goes 🇧🇪

#belgium #belgianhumor #dadjokes #animation #voorrangvanrechts
```
Pinned comment: post it yourself right after publishing, then pin it:
```
Yes, I know about the orange diamond. Belgians brake anyway. How many side streets before your own front door? 🇧🇪
```

## 4. TikTok
Caption, paste as is:
```
Four cars. One crossing. Nobody goes 🇧🇪

#belgium #belgianhumor #dadjokes #animation #voorrangvanrechts
```

## 5. YouTube Shorts
Title:
```
Four cars. Nobody goes.
```
Description:
```
Four cars. One crossing. Nobody goes 🇧🇪

#belgium #belgianhumor #dadjokes #animation #voorrangvanrechts
```

## 6. After posting
- 18:30, same time on all three platforms.
- Answer every comment in the first hour; the know-it-alls about the orange diamond get a one-line reply in character ("Dirk brakes anyway.").
- After ~24 h send the Instagram Reel insights (retention curve + "Top sources of views"). Gates for this episode: retention ≥ ~58% at 10 s, shares ≥ ~25 per 1k views, Reels-tab share > ~75% and > ~5k views. Compare with 001/021 (hits) and 005/014 (flops); analysis in the wiki (`projects/lowpoly-studio`).
