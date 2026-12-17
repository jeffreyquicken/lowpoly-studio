# Post: 022-not-bad

**Status:** NOT ready: the voice is the macOS `say` stand-in. Needs Jeffrey's ElevenLabs take (`elevenlabs.md`), then re-render.

## 1. Video
`episodes/022-not-bad/out/022-not-bad.mp4` (34 s, 1080x1920). Upload this file on every platform, never a download from another app (watermarks get pushed less).

## 2. Cover (same on all three platforms)
`episodes/022-not-bad/out/cover.png` is ready: the frame at 24 s (Marleen staring at the new veranda) with **Never say delicious** as big text. Send it to your phone together with the MP4.
- Instagram: *Edit cover* → *Add from camera roll* → `cover.png`.
- TikTok: *Edit cover* → upload `cover.png` if the app offers it. Otherwise pick the frame at 24 s and type the text in the cover editor.
- YouTube: *Thumbnail* → upload `cover.png` if the app offers it. Otherwise pick the frame at 24 s (the app can't add text then).

Re-make it: `node tools/cover.mjs episodes/022-not-bad --t 24 --text "Never say delicious" --stress delicious`

## 3. Instagram (Reel)
Caption, paste as is:
```
Never give a Belgian a real compliment. They know something is wrong 🇧🇪

#belgium #belgianhumor #dadjokes #animation #notbad
```
Pinned comment: post it yourself right after publishing, then pin it:
```
What's the nicest thing a Belgian ever said to you? 🇧🇪
```

## 4. TikTok
Caption, paste as is:
```
Never give a Belgian a real compliment. They know something is wrong 🇧🇪

#belgium #belgianhumor #dadjokes #animation #notbad
```

## 5. YouTube Shorts
Title:
```
The highest Belgian compliment
```
Description:
```
Never give a Belgian a real compliment. They know something is wrong 🇧🇪

#belgium #belgianhumor #dadjokes #animation #notbad
```

## 6. After posting
- 18:30, same time on all three platforms.
- Answer every comment in the first hour.
- After ~24 h: send screenshots of the stats (or fill in `stats.md`). TikTok: % watched full video and For You share. YouTube: "viewed vs. swiped away".

Sound credits: all CC0, nothing to credit (see `out/credits.txt`).
