# 0003. Plates: Dirk in real Belgian places (mixed reality)

Date: 2026-12-13 · Status: accepted (look test)

## Context
Jeffrey wants to try Dirk in real Belgian places. The engine draws every frame from t, and the WebGL canvas is already drawn onto a 2D canvas that adds captions and hook text.

## Decision
A plate set is a normal set whose `build()` returns a `plate` (photo, calibrated camera: vertical FOV, eye height, pitch, yaw). `engine/main.js` draws the photo on the 2D canvas, then the transparent 3D layer on top, then the captions. The 3D camera is the photo's camera and never moves. Every shot is a crop of the photo, and the same crop goes to the 3D frustum (`camera.setViewOffset`), so characters stay on the ground. Set shots are `crop: [cx, cy, zoom]` in photo pixels. Character shots (`face`/`close`/`medium`/`full`) crop around the speaker's head. The push-in zooms the crop, and an upscaled photo gets a blur that reads as depth of field. Only shadows show on the ground (`ShadowMaterial` catcher).

## Alternatives considered
- Render with alpha to PNG frames and composite in ffmpeg: more steps. Stills, covers and hook text would need a separate compositing path.
- Move the 3D camera for character shots: Dirk would slide against the photo.
- Handheld footage with camera tracking (CamTrackAR, Blender): possible later. The plate becomes pre-extracted frames indexed by t plus a per-frame camera, still a pure function of t.
- AI video generation: not deterministic, and it changes Dirk's look.

## Consequences
- New location = shoot it on a tripod (9:16, 4K, eye level, little tilt, overcast is easiest), then calibrate FOV from EXIF/phone, eye height from the pedestrians' heads on the horizon, and pitch from where the horizon sits. Then add one set file.
- A wide photo tilted up (like the Grote Markt test) puts the ground far away: Dirk is small, and close shots upscale the photo a lot (soft background). Shoot at eye level with the camera level and Dirk's spot 4-6 m away.
- Nothing in front of the character (flower boxes, passers-by) without a matte. Keep recognisable people out of plates (portretrecht).
- License: CC BY-SA photos are for look tests only. Publish with his own footage, CC0 or CC BY.
