# Post: 014-kings-speech

**Status:** NOT ready: the voice is the macOS `say` stand-in. Needs Jeffrey's ElevenLabs take (`elevenlabs.md`) by ~22 Dec, then re-render. Post Thu 24 Dec 18:30 (before the King's speech airs).

## 1. Video
`episodes/2-NO-AUDIO/014-kings-speech/out/014-kings-speech.mp4` (42 s with the stand-in, 1080x1920). Upload this file on every platform, never a download from another app (watermarks get pushed less).

## 2. Cover (same on all three platforms)
`episodes/2-NO-AUDIO/014-kings-speech/out/cover.png` is ready: the frame at 2.5 s (Dirk by the Christmas tree, the family at the table) with **My Christmas speech** as big text. Send it to your phone together with the MP4.
- Instagram: *Edit cover* → *Add from camera roll* → `cover.png`.
- TikTok: *Edit cover* → upload `cover.png` if the app offers it. Otherwise pick the frame at 2.5 s and type the text in the cover editor.
- YouTube: *Thumbnail* → upload `cover.png` if the app offers it. Otherwise pick the frame at 2.5 s (the app can't add text then).

Re-make it: `node tools/cover.mjs episodes/2-NO-AUDIO/014-kings-speech --t 2.5 --text "My Christmas speech" --stress speech`

## 3. Instagram (Reel)
Caption, paste as is:
```
The King does it every year. How hard can it be 🇧🇪

#belgium #belgianhumor #dadjokes #animation #christmas
```
Pinned comment: post it yourself right after publishing, then pin it:
```
How many languages are spoken at your Christmas table? 🇧🇪
```

## 4. TikTok
Caption, paste as is:
```
The King does it every year. How hard can it be 🇧🇪

#belgium #belgianhumor #dadjokes #animation #christmas
```

## 5. YouTube Shorts
Title:
```
I gave a Christmas speech like the King
```
Description:
```
The King does it every year. How hard can it be 🇧🇪

#belgium #belgianhumor #dadjokes #animation #christmas
```

## 6. After posting
- 18:30, same time on all three platforms.
- Answer every comment in the first hour.
- After ~24 h: send screenshots of the stats (or fill in `stats.md`). TikTok: % watched full video and For You share. YouTube: "viewed vs. swiped away".

Sound credits: all CC0, nothing to credit (see `out/credits.txt`).
