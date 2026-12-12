# Post: 012-available

**Status:** NOT ready: the voice is the macOS `say` stand-in. Ready once Jeffrey's ElevenLabs take is in and re-rendered.

## 1. Video
`episodes/012-available/out/012-available.mp4` (44.6 s with the stand-in, expect ~32 s with a take; 1080x1920). Upload this file on every platform, never a download from another app (watermarks get pushed less).

## 2. Cover (same on all three platforms)
`episodes/012-available/out/cover.png` is ready: the frame at 26 s (Dirk at the table with his "coalition": Marleen, Kevin, Jean-Luc) with **Dirk for prime minister** as big text. Send it to your phone together with the MP4.
- Instagram: *Edit cover* → *Add from camera roll* → `cover.png`.
- TikTok: *Edit cover* → upload `cover.png` if the app offers it. Otherwise pick the frame at 26 s and type the text in the cover editor.
- YouTube: *Thumbnail* → upload `cover.png` if the app offers it. Otherwise pick the frame at 26 s (the app can't add text then).

Re-make it (after the take, the time moves): `node tools/cover.mjs episodes/012-available --t 26 --text "Dirk for prime minister" --stress minister`

## 3. Instagram (Reel)
Caption, paste as is:
```
Our government fell. I have the experience 🇧🇪

#belgium #belgianhumor #dadjokes #animation #politics
```
Pinned comment: post it yourself right after publishing, then pin it:
```
What would be your first law, Prime Minister? 🇧🇪
```

## 4. TikTok
Caption, paste as is:
```
Our government fell. I have the experience 🇧🇪

#belgium #belgianhumor #dadjokes #animation #politics
```

## 5. YouTube Shorts
Title:
```
Government fell. So I'm available.
```
Description:
```
Our government fell. I have the experience 🇧🇪

#belgium #belgianhumor #dadjokes #animation #politics
```

## 6. After posting
- 18:30, same time on all three platforms (topical: tonight is the night).
- Answer every comment in the first hour.
- After ~24 h: send screenshots of the stats (or fill in `stats.md`). TikTok: % watched full video and For You share. YouTube: "viewed vs. swiped away".

Sound credits: all CC0, nothing to credit (see `out/credits.txt`).
