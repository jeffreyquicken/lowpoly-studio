# Post: 006-on-time

**Status:** **NOT ready: the voice is the macOS stand-in.** Needs your ElevenLabs take from `elevenlabs.md` first; the MP4 gets re-rendered after that.

## 1. Video
`episodes/006-on-time/out/006-on-time.mp4` (34 s, 1080x1920). Upload this file on every platform, never a download from another app (watermarks get pushed less).

## 2. Cover (same on all three platforms)
`episodes/006-on-time/out/cover.png` is ready: the frame at 13 s with **My train was on time** as big text, placed so the profile grids don't cut it off. Send it to your phone together with the MP4.
- Instagram: *Edit cover* → *Add from camera roll* → `cover.png`.
- TikTok: *Edit cover* → upload `cover.png` if the app offers it. Otherwise pick the frame at 13 s and type the text in the cover editor.
- YouTube: *Thumbnail* → upload `cover.png` if the app offers it. Otherwise pick the frame at 13 s (the app can't add text then).

Re-make it: `node tools/cover.mjs episodes/006-on-time --t 13 --text "My train was on time" --stress time`

## 3. Instagram (Reel)
Caption, paste as is:
```
My train was on time. NMBS is investigating 🇧🇪

#belgium #belgianhumor #dadjokes #animation #nmbs
```
Pinned comment: post it yourself right after publishing, then pin it:
```
When was your train last on time? 🇧🇪
```

## 4. TikTok
Caption, paste as is:
```
My train was on time. NMBS is investigating 🇧🇪

#belgium #belgianhumor #dadjokes #animation #nmbs
```

## 5. YouTube Shorts
Title:
```
My train was on time. Nobody was ready.
```
Description:
```
My train was on time. NMBS is investigating 🇧🇪

#belgium #belgianhumor #dadjokes #animation #nmbs
```

## 6. After posting
- 18:30, same time on all three platforms.
- Answer every comment in the first hour.
- After ~24 h: send screenshots of the stats (or fill in `stats.md`). TikTok: % watched full video and For You share. YouTube: "viewed vs. swiped away".

Sound credits: all CC0, nothing to credit (see `out/credits.txt`).
