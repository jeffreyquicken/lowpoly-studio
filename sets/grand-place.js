// Plate set (mixed reality, decision 0003): the Grand-Place / Grote Markt in Brussels, nearly empty (30 March 2020, lockdown), overcast.
// Photo: "Grand Place, Bruxelles, 30-03-2020" by Twindoors, CC0 (public domain dedication): publishable, credit optional (assets/plates/CREDITS.md).
// Calibration: Huawei P30 lite main camera (~27 mm equivalent), portrait 3:4: vertical FOV ~65°. Eye height 1.6 m: the distant pedestrians' heads
// sit on the horizon at y ~2450 of 4000, i.e. ~450 px below centre -> camera pitched up ~8.2°. The camera never moves; shots are crops.
// Anchors: `square` (Dirk, empty cobbles in the foreground, facing the camera), `tourist` (to his right, turned towards him).
// Shots: `wide` (largest 9:16 crop: town hall tower, guild houses, empty square), `square` (lower crop: the two of them + facades).
import * as THREE from 'three';

const DEG = Math.PI / 180;

export const meta = {
  name: 'grand-place',
  anchors: ['square', 'tourist'],
  shots: ['wide', 'square'],
  beats: [],
  params: [],
};

export function build(kit) {
  const G = new THREE.Group();

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.3 }));
  ground.rotation.x = -90 * DEG; ground.position.set(0, 0, -8); ground.receiveShadow = true; G.add(ground);

  // overcast: big soft sky light, weak key from high up so there is a soft contact shadow
  G.add(new THREE.HemisphereLight('#d6dbe2', '#7b766e', 1.75));
  const key = new THREE.DirectionalLight('#eef0f2', 0.45); key.position.set(-1, 10, -4); key.target.position.set(0, 0, -7.5);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
  key.shadow.radius = 8; key.shadow.bias = -0.0008;
  G.add(key, key.target);

  return {
    group: G, bg: '#000000',
    plate: {
      src: '/assets/plates/grand-place-brussel-2020.jpg', w: 3000, h: 4000,
      fov: 65.3, pos: [0, 1.6, 0], pitch: 8.2 * DEG, yaw: 0,
      blur: 1.0,
    },
    anchors: {
      square: { pos: [-0.35, 0, -7], ry: 0, stance: 'stand' },
      tourist: { pos: [0.75, 0, -7.4], ry: -55 * DEG, stance: 'stand' },
    },
    shots: {
      wide: { crop: [1500, 2000, 1] },
      square: { crop: [1450, 2750, 1.7] },
    },
    update() {},
  };
}
