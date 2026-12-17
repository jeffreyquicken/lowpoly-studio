# Post: 019-gezellig

**Status:** NOT ready: the voice is the macOS `say` stand-in. Needs Jeffrey's ElevenLabs take (`elevenlabs.md`), then re-render (cover time and duration change with the take).

## 1. Video
`episodes/2-NO-AUDIO/019-gezellig/out/019-gezellig.mp4` (39 s with the stand-in, 1080x1920). Upload this file on every platform, never a download from another app (watermarks get pushed less).

## 2. Cover (same on all three platforms)
`episodes/2-NO-AUDIO/019-gezellig/out/cover.png` is ready: the frame at 28.5 s (the new roof shed, Dirk in its window) with **A koterij for my koterij** as big text. Send it to your phone together with the MP4.
- Instagram: *Edit cover* → *Add from camera roll* → `cover.png`.
- TikTok: *Edit cover* → upload `cover.png` if the app offers it. Otherwise pick the frame at 28.5 s and type the text in the cover editor.
- YouTube: *Thumbnail* → upload `cover.png` if the app offers it. Otherwise pick the frame at 28.5 s (the app can't add text then).

Re-make it: `node tools/cover.mjs episodes/2-NO-AUDIO/019-gezellig --t 28.5 --text "A koterij for my koterij" --stress koterij`

## 3. Instagram (Reel)
Caption, paste as is:
```
Some things a man does not share. Not even with his wife 🇧🇪

#belgium #belgianhumor #dadjokes #animation #koterij
```
Pinned comment: post it yourself right after publishing, then pin it:
```
Where does your partner go for some peace and quiet? 🇧🇪
```

## 4. TikTok
Caption, paste as is:
```
Some things a man does not share. Not even with his wife 🇧🇪

#belgium #belgianhumor #dadjokes #animation #koterij
```

## 5. YouTube Shorts
Title:
```
My wife wants in my koterij
```
Description:
```
Some things a man does not share. Not even with his wife 🇧🇪

#belgium #belgianhumor #dadjokes #animation #koterij
```

## 6. After posting
- 18:30, same time on all three platforms.
- Answer every comment in the first hour.
- After ~24 h: send screenshots of the stats (or fill in `stats.md`). TikTok: % watched full video and For You share. YouTube: "viewed vs. swiped away".

Sound credits: all CC0, nothing to credit (see `out/credits.txt`).
