// Plate set (mixed reality): Dirk composited into a real photo of the Grote Markt in Brussels (town hall, morning, foreground in shade).
// Photo: "Grote Markt Brussel 49" by FrDr, CC BY-SA 4.0 (assets/CREDITS.md). BY-SA: a posted video built on it must be BY-SA too,
// so this set is for look tests only; publishable plates are Jeffrey's own footage (or CC0/CC BY).
// How plates work (decision 0003): the 3D camera is calibrated to the photo (Canon 1000D, 18 mm on APS-C, portrait: vertical FOV 63.3°,
// pitched up so the horizon sits at ~83% height, 1.7 m eye height: the pedestrians' heads sit on the horizon). It never moves: every shot is a crop of the photo, with the same
// crop applied to the 3D frustum (camera.setViewOffset), so Dirk stays glued to the ground. Character shots crop around the speaker's head.
// Only shadows show on the ground (ShadowMaterial catcher). Light: soft cool shade (the foreground is in the shadow of the houses behind the camera).
// Anchors: `square` (centre-left, in the shade, facing the camera), `left` (further left, near the town hall corner).
// Shots: `wide` (the whole 9:16 plate: tower + square), `square` (crop on the lower half: Dirk + town hall facade), `tower` (crop on the tower).
import * as THREE from 'three';

const DEG = Math.PI / 180;

export const meta = {
  name: 'grote-markt',
  anchors: ['square', 'left'],
  shots: ['wide', 'square', 'tower'],
  beats: [],
  params: [],
};

export function build(kit) {
  const G = new THREE.Group();

  // shadow catcher: invisible ground that only shows shadows
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.45 }));
  ground.rotation.x = -90 * DEG; ground.position.set(0, 0, -12); ground.receiveShadow = true; G.add(ground);

  // lights: shade under a blue sky (cool, soft), weak key from the sunlit square in front of him
  G.add(new THREE.HemisphereLight('#c4d2ea', '#7a6e62', 1.55));
  const key = new THREE.DirectionalLight('#f2e8da', 0.55); key.position.set(-2, 9, -6); key.target.position.set(0, 0, -12.5);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
  key.shadow.radius = 6; key.shadow.bias = -0.0008;
  G.add(key, key.target);

  return {
    group: G, bg: '#000000',
    plate: {
      src: '/assets/plates/grote-markt-brussel.jpg', w: 2592, h: 3888,
      fov: 63.3, pos: [0, 1.7, 0], pitch: 21.8 * DEG, yaw: 0,
      blur: 1.0,                          // px of background blur per 1x of upscaling (reads as depth of field on close shots)
    },
    anchors: {
      square: { pos: [-0.9, 0, -12.5], ry: 4 * DEG, stance: 'stand' },
      left: { pos: [-3.2, 0, -14], ry: 18 * DEG, stance: 'stand' },
    },
    // plate shots: crop centre in photo pixels + zoom (1 = the largest 9:16 crop of the photo)
    shots: {
      wide: { crop: [1296, 1944, 1] },
      square: { crop: [1050, 3000, 2.0] },
      tower: { crop: [1000, 1300, 1.6] },
    },
    update() {},
  };
}
