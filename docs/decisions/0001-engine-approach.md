# 0001. Procedural three.js engine with JSON episodes, not a studio app

Date: 2026-12-08 · Status: accepted

## Context
Goal: a side-income channel with a recurring low-poly cast (first series: Dirk), posting several episodes a week, so the cost per episode must be close to zero. An earlier plan proposed React/R3F studio UI, Blender/Mixamo assets, MCP and SQLite. The El Professor explainer already proved procedural three.js + Playwright frame capture + ffmpeg works and is deterministic. Reference channel (Baby Misha) shows simple flat low-poly is enough to grow.

## Decision
Procedural characters and sets in plain three.js modules, one generic humanoid rig, episodes as validated `episode.json` (no code per episode), rendered frame by frame in headless Chromium. Clean flat low-poly look, not the El Professor PS1 dithering.

## Alternatives considered
- Studio UI (React/R3F/Zustand) + MCP: no user needs it yet; the agent edits JSON directly.
- Blender/Mixamo rigged GLB characters: generic look, licence limits on redistribution, more tooling; procedural rigid joints are enough for deadpan.
- Fork the El Professor single-file template: too tied to one character and the PS1 style.

## Consequences
- New character/set/pose = code in this repo; episodes stay data.
- Rendering is fast (~15 ms/frame in headless Chromium; a 23 s episode incl. encode in ~20 s), so iteration is cheap.
- Animation stays simple (rigid joints, pose blends); no walking or complex acting without more engine work.
