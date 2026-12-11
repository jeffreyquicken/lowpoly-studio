# Post: 007-andalouse

**Status:** NOT ready: the voice is the macOS `say` stand-in. Needs your ElevenLabs take (`elevenlabs.md`), then a re-render and a new cover at the same moment.

## 1. Video
`episodes/007-andalouse/out/007-andalouse.mp4` (44 s with the stand-in, ~32 s expected with a take, 1080x1920). Upload this file on every platform, never a download from another app (watermarks get pushed less).

## 2. Cover (same on all three platforms)
`episodes/007-andalouse/out/cover.png`: the frame at 26.7 s (the queue staring at Dirk) with **I said andalouse** as big text, placed so the profile grids don't cut it off. Send it to your phone together with the MP4.
- Instagram: *Edit cover* → *Add from camera roll* → `cover.png`.
- TikTok: *Edit cover* → upload `cover.png` if the app offers it. Otherwise pick the stare frame and type the text in the cover editor.
- YouTube: *Thumbnail* → upload `cover.png` if the app offers it. Otherwise pick the stare frame (the app can't add text then).

Re-make it (after the take, the time changes): `node tools/cover.mjs episodes/007-andalouse --t <s> --text "I said andalouse" --stress andalouse`

## 3. Instagram (Reel)
Caption, paste as is:
```
34 years of mayonnaise. One andalouse. Now there is a problem at home 🇧🇪

#belgium #belgianhumor #dadjokes #animation #frietkot
```
Pinned comment: post it yourself right after publishing, then pin it:
```
What's your sauce, and how long have you been loyal to it? 🇧🇪
```

## 4. TikTok
Caption, paste as is:
```
34 years of mayonnaise. One andalouse. Now there is a problem at home 🇧🇪

#belgium #belgianhumor #dadjokes #animation #frietkot
```

## 5. YouTube Shorts
Title:
```
32 sauces. Four seconds to choose.
```
Description:
```
34 years of mayonnaise. One andalouse. Now there is a problem at home 🇧🇪

#belgium #belgianhumor #dadjokes #animation #frietkot
```

## 6. After posting
- 18:30, same time on all three platforms.
- Answer every comment in the first hour.
- After ~24 h: send screenshots of the stats (or fill in `stats.md`). TikTok: % watched full video and For You share. YouTube: "viewed vs. swiped away".

Sound credits: all CC0, nothing to credit (see `out/credits.txt`).
