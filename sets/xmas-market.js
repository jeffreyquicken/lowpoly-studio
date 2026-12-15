// Plate set (mixed reality, decisions 0003/0004): a low-poly mulled-wine booth on the real pavement of a Christmas market at night (ep 018).
// Clip: "Übersicht Hofer Weihnachtsmarkt 2022 20221218" by PantheraLeo1359531, CC BY 4.0, Wikimedia Commons (credits: assets/plates/CREDITS.md):
// 10 s from 102.1 s of the 1080p transcode, tripod shot of a row of lit stalls with empty pavement in front. Hof, Germany: generic enough, crop away the red "AP" sign (top right).
// `assets/plates/xmas-market/clip.mp4` is that piece (CC BY allows redistribution); regenerate the frames (ignored) with
//   ffmpeg -i assets/plates/xmas-market/clip.mp4 -q:v 2 assets/plates/xmas-market/frames/%04d.jpg
// Fixed camera, calibrated by hand (no track): vertical FOV 45°, eye height 1.55 m, horizon at 47% height (the shopper's head row) -> pitch -1.4°.
// Scale check: the real shopper at the stall stands ~8.5 m away; the 3D booth stands just in front of the real stalls (7.6 m), the characters 2.3 m in front of it.
// Nothing real is in front of the 3D layer: the booth, the vendor and the cups are all 3D, and the booth stands on the empty pavement.
// Every line plays its own piece of the 10 s clip (engine: fixed-camera frames), so walkers don't jump mid-line.
// Anchors: `left` (Dirk, in front of the booth, facing the camera), `right` (Marleen), `vendor` (behind the counter).
// Shots: `wide` (full-height crop: booth, both of them, the stalls behind), `booth` (the booth with its sign, for the hook), `counter` (the counter top, cups).
// Params: `cups` (0..32 mugs lined up on the counter), `bag` (0/1 a big blue bag full of mugs at Marleen's feet).
import * as THREE from 'three';
import { hash } from '../engine/kit.js';

const DEG = Math.PI / 180;

export const meta = {
  name: 'xmas-market',
  anchors: ['left', 'right', 'vendor'],
  shots: ['wide', 'booth', 'counter'],
  beats: [],
  params: ['cups', 'bag'],
};

const MUG = ['#b3262a', '#2f6b3e', '#2c4f8a', '#f1ece0', '#d8a21c', '#6e4766', '#1f1f24', '#c75a2a'];   // one colour per year, cycling

export function build(kit) {
  const { add, box, cyl, group } = kit;
  const G = new THREE.Group();
  const A = (geo, m, p, r, s, parent = G) => add(geo, m, p, r, s, parent);

  // shadow catcher on the real pavement
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.35 }));
  ground.rotation.x = -90 * DEG; ground.position.set(0, 0, -7); ground.receiveShadow = true; G.add(ground);

  // ---------------------------------------------------------------- the booth (open at the back: the real market shows through)
  const B = group(G, [0, 0, -7.6]);
  const WOOD = '#7a5233', WOOD2 = '#5e3d25';
  A(box(1.9, 1.02, 0.55), WOOD, [0, 0.51, 0], undefined, undefined, B);                        // counter body
  for (let i = 0; i < 7; i++) A(box(0.02, 1.0, 0.01), WOOD2, [-0.81 + i * 0.27, 0.5, 0.28], undefined, undefined, B);   // planks
  A(box(2.0, 0.05, 0.65), '#a2774e', [0, 1.045, 0.03], undefined, undefined, B);                // counter top
  for (const x of [-0.95, 0.95]) for (const z of [-0.6, 0.25]) A(box(0.08, 2.35, 0.08), WOOD2, [x, 1.17, z], undefined, undefined, B);   // posts
  const roof = group(B, [0, 2.35, -0.15]);
  A(box(2.3, 0.06, 1.25), '#4a3020', [0, 0.06, 0], [0.18, 0, 0], undefined, roof);
  A(box(2.3, 0.05, 1.3), '#f4f2ee', [0, 0.12, 0], [0.18, 0, 0], undefined, roof);                // a bit of snow
  // garland + fairy lights along the front edge
  for (let i = 0; i < 18; i++) A(new THREE.IcosahedronGeometry(0.075, 0), i % 2 ? '#2a4a2a' : '#335a32', [-1.1 + i * 0.13, -0.06 - 0.05 * Math.sin(i * 0.9), 0.62], [i, i * 2, 0], undefined, roof);
  const bulbM = new THREE.MeshBasicMaterial({ color: '#ffd77a' });
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.022, 0), bulbM); m.position.set(-1.05 + i * 0.14, -0.15 - 0.06 * Math.abs(Math.sin(i * 0.8)), 0.66); roof.add(m); }
  // sign: GLÜHWEIN €5 / BEKER €3 (the deposit, in the price list like it's normal)
  const sign = (() => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 160; const g = cv.getContext('2d');
    g.fillStyle = '#2a1a12'; g.fillRect(0, 0, 512, 160);
    g.strokeStyle = '#d8a21c'; g.lineWidth = 6; g.strokeRect(8, 8, 496, 144);
    g.fillStyle = '#f6efe0'; g.font = 'bold 58px Helvetica, Arial, sans-serif'; g.textAlign = 'center'; g.fillText('GLÜHWEIN  €5', 256, 72);
    g.fillStyle = '#f2c618'; g.font = 'bold 44px Helvetica, Arial, sans-serif'; g.fillText('+ BEKER  €3', 256, 132);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshBasicMaterial({ map: t });
  })();
  const S = group(B, [0, 2.72, 0.42]);
  A(box(1.5, 0.5, 0.04), '#2a1a12', [0, 0, 0], undefined, undefined, S);
  A(new THREE.PlaneGeometry(1.44, 0.45), sign, [0, 0, 0.025], undefined, undefined, S).castShadow = false;
  // kettle on the counter (left) with steam, a ladle
  const K = group(B, [-0.62, 1.07, -0.05]);
  A(cyl(0.2, 0.18, 0.36, 10), '#a9adb2', [0, 0.18, 0], undefined, undefined, K);
  A(cyl(0.21, 0.21, 0.03, 10), '#8c9196', [0, 0.37, 0], undefined, undefined, K);
  A(box(0.03, 0.4, 0.03), '#6b6f74', [0.08, 0.5, 0], [0, 0, -0.4], undefined, K);
  const steamM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.1, depthWrite: false });
  const steam = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.04, 0), steamM); K.add(m); return m; });
  // stack of clean cups (right of the kettle)
  for (let i = 0; i < 6; i++) A(cyl(0.036, 0.032, 0.085, 8), MUG[0], [-0.3 + (i % 3) * 0.08, 1.115 + Math.floor(i / 3) * 0.09, -0.12], undefined, undefined, B);

  // ---------------------------------------------------------------- returned mugs on the counter (param cups): two rows, every year another colour
  const mug = (c) => {
    const g = new THREE.Group();
    A(cyl(0.036, 0.032, 0.085, 8), c, [0, 0.0425, 0], undefined, undefined, g);
    A(new THREE.TorusGeometry(0.022, 0.007, 4, 8), c, [0.045, 0.045, 0], undefined, undefined, g);
    return g;
  };
  const cups = [];
  for (let i = 0; i < 32; i++) {
    const row = i < 16 ? 0 : 1, k = i % 16;
    const m = mug(MUG[i % MUG.length]); m.position.set(-0.86 + k * 0.115, 1.07, 0.24 - row * 0.12); m.rotation.y = (hash(i, 7) - 0.5) * 1.2; B.add(m); cups.push(m);
  }
  // Marleen's bag (param bag): big blue shopping bag stuffed with mugs
  const BAG = group(G, [1.05, 0, -5.15], [0, -20 * DEG, 0]);
  A(box(0.5, 0.42, 0.26), '#1f4fa0', [0, 0.21, 0], undefined, undefined, BAG);
  for (const x of [-0.14, 0.14]) A(new THREE.TorusGeometry(0.09, 0.012, 4, 10, Math.PI), '#173d7c', [x, 0.42, 0], undefined, undefined, BAG);
  for (let i = 0; i < 9; i++) { const m = mug(MUG[(i * 3) % MUG.length]); m.position.set(-0.18 + (i % 5) * 0.09, 0.36 + (i > 4 ? 0.05 : 0), -0.06 + (i > 4 ? 0.08 : 0)); m.rotation.set((hash(i, 3) - 0.5) * 0.8, i, (hash(i, 5) - 0.5) * 0.8); BAG.add(m); }

  // ---------------------------------------------------------------- lights: night market. Dim cool ambient, warm key from a market lamp on the camera side, warm rim from the booth.
  G.add(new THREE.HemisphereLight('#8a93b0', '#4a382c', 1.0));
  const key = new THREE.DirectionalLight('#ffd9a6', 1.25); key.position.set(-3, 6, 0.5); key.target.position.set(0, 0, -5.8);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
  key.shadow.radius = 5; key.shadow.bias = -0.0008;
  const rim = new THREE.DirectionalLight('#ffc070', 0.7); rim.position.set(1.5, 3.5, -9); rim.target.position.set(0, 1.2, -5.3);
  const fill = new THREE.DirectionalLight('#ffe8cc', 0.7); fill.position.set(1.5, 2.5, 2); fill.target.position.set(0, 1.4, -5.5);   // soft front fill: faces readable
  G.add(key, key.target, rim, rim.target, fill, fill.target);
  const glow = new THREE.PointLight('#ffcf80', 2.2, 3.5, 1.6); glow.position.set(0, 2.0, -7.2); G.add(glow);   // the booth's own bulbs on the counter and the vendor

  return {
    group: G, bg: '#000000',
    plate: {
      frames: '/assets/plates/xmas-market/frames/', count: 300, fps: 30, w: 1920, h: 1080,
      fov: 45, pos: [0, 1.55, 0], pitch: -1.4 * DEG, yaw: 0,
      blur: 0.55,                         // 1080p clip: character crops upscale it a lot, soften it like depth of field
    },
    anchors: {
      left: { pos: [-0.62, 0, -5.3], ry: 14 * DEG, stance: 'stand' },
      right: { pos: [0.62, 0, -5.3], ry: -14 * DEG, stance: 'stand' },
      vendor: { pos: [0, 0, -8.0], ry: 0, stance: 'stand' },
    },
    shots: {
      wide: { crop: [960, 540, 1] },
      booth: { crop: [960, 430, 1.25] },
      counter: { crop: [960, 585, 2.8] },
    },
    update(t, params) {
      const n = Math.max(0, Math.min(32, Math.round(params.cups ?? 0)));
      cups.forEach((c, i) => { c.visible = i < n; });
      BAG.visible = (params.bag ?? 0) >= 1;
      steam.forEach((m, i) => {                                      // steam puffs rise 0.5 m and fade, looping
        const u = ((t * 0.45 + i / steam.length) % 1);
        m.position.set(0.06 * Math.sin(i * 2.1 + t), 0.42 + u * 0.55, 0.04 * Math.cos(i * 1.3));
        m.scale.setScalar(0.6 + u * 1.2);
      });
    },
  };
}
