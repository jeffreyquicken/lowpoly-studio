// Tracked plate (moving camera, decision 0004): Dirk in a real cobbled alley while the camera walks towards him.
// Clip: Mixkit 4600 "Narrow and old alley in Venice" (Mixkit free license: use in videos is fine, the raw clip may not be redistributed,
// so its frames are not in the repo). Test of the pipeline only: it's not Belgium.
// Regenerate: download https://assets.mixkit.co/videos/4600/4600-720.mp4, then
//   ffmpeg -i 4600-720.mp4 -q:v 2 <dir>/%04d.jpg  and copy 0001..0150 to assets/plates/alley/frames/
//   blender -b --factory-startup --python tools/track/solve.py -- <dir> 1 150 0 1100 /tmp/alley.json
//   blender -b /tmp/alley.blend --python tools/track/check.py -- /tmp/alley.blend auto 1.6 /tmp/alley-check assets/plates/alley/camera.glb@30
// World (from the track): ground y = 0, camera starts 1.6 m above it at x = z = 0 looking down -z, and walks ~1.3 m forward in 5 s.
// Anchors: `alley` (in the middle of the alley, 9 m ahead, facing the camera; closer and his feet leave the narrow 9:16 crop).
// Shots: `wide` (the whole height of the clip, centred). Character shots crop around the speaker's head, so they stay steady.
import * as THREE from 'three';

const DEG = Math.PI / 180;

export const meta = {
  name: 'alley',
  anchors: ['alley'],
  shots: ['wide'],
  beats: [],
  params: [],
};

export function build(kit) {
  const G = new THREE.Group();

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.4 }));
  ground.rotation.x = -90 * DEG; ground.position.set(0, 0, -5); ground.receiveShadow = true; G.add(ground);

  // overcast light between high walls: soft, cool sky from above, warm bounce from the brick
  G.add(new THREE.HemisphereLight('#c9d3df', '#7a5a48', 1.5));
  const key = new THREE.DirectionalLight('#eef0f2', 0.5); key.position.set(0.5, 10, -7); key.target.position.set(0, 0, -9);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
  key.shadow.bias = -0.0008;
  G.add(key, key.target);

  return {
    group: G, bg: '#000000',
    plate: {
      frames: '/assets/plates/alley/frames/', count: 150, fps: 30, w: 1280, h: 720,
      track: '/assets/plates/alley/camera.glb',
      blur: 0,                            // 720p clip: already soft when cropped to 9:16
    },
    anchors: {
      alley: { pos: [0.1, 0, -9], ry: 0, stance: 'stand' },
    },
    shots: {
      wide: { crop: [640, 360, 1] },
    },
    update() {},
  };
}
