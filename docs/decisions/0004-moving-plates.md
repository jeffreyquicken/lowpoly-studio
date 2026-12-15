# 0004. Moving plates: camera tracking with Blender

Date: 2026-12-14 · Status: accepted (engine works with a stock clip)

## Context
Plates (0003) only work with a fixed camera. Jeffrey wants Dirk in moving footage too, using existing open-source tools rather than our own tracker.

## Decision
Blender (5.3.1, `~/Applications/Blender.app`, run headless) does the camera tracking: automatic feature detection, tracking, solve (tripod mode for pan/tilt from one spot, normal mode for a moving camera), then a clean-up loop that drops high-error tracks and re-solves. The per-frame camera goes to the engine, which keeps compositing as in 0003 (clip frame at t, 3D layer with the tracked camera, captions). iPhone footage: a tracking app that exports to Blender goes the same way. Backup for hard clips: COLMAP.

## Alternatives considered
- Writing our own solver: no, Blender has one, including a tripod mode.
- MegaSaM (best on dynamic scenes): needs an NVIDIA GPU, so the M1 can't run it.
- VGGT/MapAnything: only some checkpoints allow commercial use, and they are heavy for 16 GB.

## Consequences
- Phase 0 (2026-12-14): Antwerp Grote Markt clip (Wikimedia, Mattes, CC BY 3.0 de), first 4.2 s, tripod solve fully automatic: 731 tracks, error 0.52 px, focal solved at 1815 px. Ground grid from eye height 1.6 m and the horizon at the pedestrians' heads (pitch 7.2°): it stays on the cobbles in the check render. Scripts: `tools/track/solve.py`, `tools/track/check.py`.
- Limits: Blender assumes a fixed focal length, so zooming clips only work up to where the zoom starts. A tripod solve has no depth, so the ground comes from eye height + horizon, as with photos. A moving camera (walking) is not tested yet: needs a stock clip.
- Moving camera (2026-12-14), Mixkit free clips (not in the repo: Mixkit's license doesn't allow redistributing the raw clip): 4600 (a Venice alley, walking forward) solves at 0.28 px over 150 frames; the ground is fitted automatically through the tracked points (RANSAC, `check.py ... auto`) and the grid moves with the alley. 4373 (sideways dolly, a square, many people, sped up) 0.86 px, but the ground comes out tilted: too little ground in frame. Lesson: a usable clip shows plenty of ground and few people. The solve is not deterministic (different runs give different errors); the clean-up loop stops under 0.5 px. A 284-frame solve with automatic keyframe selection hung for over 25 min: solve pieces of ~5 s.
- Engine (2026-12-14): the camera goes from Blender to three.js as glTF (`camera.glb`, keyframe f at f/fps s, `GLTFLoader` + `AnimationMixer.setTime`); the clip frame at t is loaded on demand, so `drawFrame` became async. Ground: RANSAC only on points that project into the lower middle of the first frame (like Blender's 'set floor'). Scale from an assumed eye height (1.6 m), checked against a doorway. With a 16:9 clip, the 9:16 crop is narrow (like a telephoto lens): characters stand ~9 m away to keep their feet in frame. Look test `episodes/test-track` (alley, Dirk 9 m ahead, camera walks 1.2 m towards him): feet stay on the same cobble row.
- Fixed-camera clips (2026-12-15, ep 018): stock tripod footage needs no track. `plate.frames` without `track` uses the photo calibration (fov/pos/pitch by hand: horizon at the pedestrians' heads, eye height ~1.55 m; FOV only sets how far away things seem). The clip (10 s) is shorter than the episode: each line plays its own piece (`clip` on a set shot, else offset (i x 2.9 s) mod (clip - line length)), so walkers never jump mid-line, only at cuts. Lesson from searching stock: free Christmas-market clips are mostly handheld and crowded; usable = tripod, night, empty pavement in front (Wikimedia Commons, CC BY 4.0, Hof). Everything in front of the characters must be 3D (the booth), never real.
- Next: then the engine (video plate + per-frame camera), then the iPhone app.
