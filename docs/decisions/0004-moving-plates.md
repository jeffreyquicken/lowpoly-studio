# 0004. Moving plates: camera tracking with Blender

Date: 2026-12-14 · Status: proposed (phase 0 done)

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
- Next: test the moving solve on a walking clip, then the engine (video plate + per-frame camera), then the iPhone app.
