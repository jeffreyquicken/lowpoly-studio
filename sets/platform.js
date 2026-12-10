// Train platform under a canopy, grey morning: yellow safety line, track, a commuter train, departure board, coffee kiosk, a crowd.
// No real operator livery or logo: generic grey/white train with a red stripe and a yellow nose.
// Params: `train` (0/1 train at the platform), `crowd` (0/1 commuters on the platform), `delays` (0..3: delays on the board, 0 = all on time).
// Beats: `train-leave` (doors shut, the train pulls out to the left; the crowd's heads follow it), `board-delays` (the delays tick up every 0.9 s).
// Shots: `wide` (along the platform, crowd + train), `leave` (low, from the platform edge, the train going), `board` (departure board), `kiosk` (the kiosk).
import * as THREE from 'three';
import { smooth, hash } from '../engine/kit.js';

export const meta = {
  name: 'platform',
  anchors: ['stand', 'kiosk'],
  shots: ['wide', 'leave', 'board', 'kiosk'],
  beats: ['train-leave', 'board-delays'],
  params: ['train', 'crowd', 'delays'],
};

const ROWS = [   // time, destination, platform, delay per level (0..3)
  ['08:12', 'Brussel-Zuid', '3', ['', '+5', '+10', '+15']],
  ['08:17', 'Gent-Sint-Pieters', '5', ['', '+5', '+12', '+20']],
  ['08:21', 'Antwerpen-Centraal', '2', ['', '+10', '+15', '+25']],
  ['08:26', 'Leuven', '4', ['', '+3', '+8', 'Cancelled']],
];

export function build(kit) {
  const { add, box, cyl, tex, texMat, group, DEG, mat } = kit;
  const G = new THREE.Group();
  const A = (geo, m, p, r, s, parent = G) => add(geo, m, p, r, s, parent);

  const concrete = tex(32, 32, (g, w, h, rand) => {
    g.fillStyle = '#9d9a93'; g.fillRect(0, 0, 32, 32);
    for (let i = 0; i < 50; i++) { g.fillStyle = rand() < 0.5 ? '#928f88' : '#a8a59e'; g.fillRect(rand() * 32 | 0, rand() * 32 | 0, 2, 1); }
    g.fillStyle = '#87847d'; g.fillRect(0, 31, 32, 1); g.fillRect(31, 0, 1, 32);
  }, [24, 6]);
  const ballast = tex(32, 32, (g, w, h, rand) => {
    g.fillStyle = '#6e6862'; g.fillRect(0, 0, 32, 32);
    for (let i = 0; i < 120; i++) { g.fillStyle = ['#5b5550', '#807a73', '#6a5a4c'][i % 3]; g.fillRect(rand() * 32 | 0, rand() * 32 | 0, 2, 2); }
  }, [30, 3]);
  const brick = tex(32, 32, (g) => {
    g.fillStyle = '#8f8a82'; g.fillRect(0, 0, 32, 32);
    for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) { g.fillStyle = (r + c) % 3 ? '#8c4f38' : '#7d4330'; g.fillRect(c * 16 + (r % 2) * 8 + 1, r * 8 + 1, 14, 6); }
  }, [30, 4]);

  // platform: surface at y = 0, edge at z = -0.9; the track bed is 1.1 m lower
  A(box(40, 1.1, 6), texMat(concrete), [0, -0.55, 2.1]);
  A(box(40, 0.06, 0.12), '#f2c618', [0, 0.005, -0.35]);                               // yellow safety line
  A(box(40, 0.04, 0.25), '#d8d4ca', [0, 0.0, -0.78]);                                 // platform edge stones
  A(new THREE.PlaneGeometry(40, 5), texMat(ballast), [0, -1.1, -3.4], [-90 * DEG, 0, 0]);
  for (const z of [-2.35, -3.75]) A(box(40, 0.1, 0.08), '#5d5550', [0, -1.0, z]);    // rails
  for (let x = -20; x < 20; x += 0.7) A(box(0.2, 0.06, 2.0), '#4a3f36', [x, -1.06, -3.05]);
  // far side: brick wall with a fence, a bit of rail yard
  A(box(40, 3.2, 0.3), texMat(brick), [0, 0.5, -6.2]);
  for (let x = -19; x < 20; x += 1.2) A(box(0.04, 1.0, 0.04), '#3a3d40', [x, 2.6, -6.1]);
  A(box(40, 0.04, 0.04), '#3a3d40', [0, 3.05, -6.1]);
  // canopy: posts, roof, gutter
  for (let x = -16; x <= 16; x += 4) {
    A(box(0.16, 3.4, 0.16), '#2f4f6a', [x, 1.7, 2.2]);
    A(box(0.12, 0.12, 4.2), '#2f4f6a', [x, 3.35, 1.4], [0.06, 0, 0]);
  }
  A(box(40, 0.1, 4.6), '#c9ccc9', [0, 3.5, 1.4], [0.06, 0, 0]);
  A(box(40, 0.12, 0.16), '#2f4f6a', [0, 3.4, -0.75]);
  // benches + bins along the platform
  for (const x of [-9, 7, 13]) {
    A(box(1.6, 0.06, 0.45), '#7a5a3a', [x, 0.45, 3.4]); A(box(1.6, 0.4, 0.05), '#7a5a3a', [x, 0.72, 3.6]);
    for (const dx of [-0.7, 0.7]) A(box(0.06, 0.45, 0.4), '#2f4f6a', [x + dx, 0.22, 3.4]);
  }
  A(cyl(0.2, 0.18, 0.8, 8), '#2f4f6a', [-3.5, 0.4, 3.6]);
  // station clock on a post
  const clock = group(G, [2.2, 2.75, 1.0]);
  A(cyl(0.32, 0.32, 0.08, 16), '#f6f4ee', [0, 0, 0], [90 * DEG, 0, 0], undefined, clock);
  A(cyl(0.34, 0.34, 0.06, 16), '#1e1e1e', [0, 0, -0.02], [90 * DEG, 0, 0], undefined, clock);
  for (const [len, w, ang] of [[0.24, 0.025, -72 * DEG], [0.16, 0.035, -246 * DEG]]) {             // 08:12, on time
    const hand = group(clock, [0, 0, 0.05], [0, 0, ang]);
    A(box(w, len, 0.01), '#111', [0, len / 2 - 0.02, 0], undefined, undefined, hand);
  }
  A(box(0.06, 0.7, 0.06), '#2f4f6a', [0, 0.6, -0.05], undefined, undefined, clock);

  // ---------------------------------------------------------------- departure board (canvas text, one texture per delay state)
  const board = group(G, [-1.6, 2.55, 0.9]);
  A(box(2.3, 1.15, 0.12), '#1b1e24', [0, 0, 0], undefined, undefined, board);
  for (const dx of [-0.9, 0.9]) A(box(0.04, 0.8, 0.04), '#2f4f6a', [dx, 0.95, 0], undefined, undefined, board);
  const boardTex = [0, 1, 2, 3].map(level => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
    const g = cv.getContext('2d');
    g.fillStyle = '#14233a'; g.fillRect(0, 0, 512, 256);
    g.fillStyle = '#f6f4ee'; g.font = 'bold 26px Helvetica, Arial, sans-serif'; g.fillText('Departures', 16, 34);
    g.fillStyle = '#9fb0c6'; g.font = '18px Helvetica, Arial, sans-serif'; g.fillText('Track', 380, 34);
    g.fillStyle = '#2b3f5c'; g.fillRect(0, 46, 512, 2);
    ROWS.forEach(([time, dest, track, delays], i) => {
      const y = 92 + i * 46;
      g.fillStyle = '#f6f4ee'; g.font = 'bold 28px Helvetica, Arial, sans-serif'; g.fillText(time, 16, y);
      g.font = '26px Helvetica, Arial, sans-serif'; g.fillText(dest, 110, y);
      g.fillText(track, 395, y);
      const d = delays[level];
      if (d) { g.fillStyle = '#f2c618'; g.font = `bold ${d.length > 4 ? 18 : 28}px Helvetica, Arial, sans-serif`; g.fillText(d, d.length > 4 ? 420 : 430, y); }
    });
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  });
  const boardFace = A(new THREE.PlaneGeometry(2.2, 1.05), new THREE.MeshBasicMaterial({ map: boardTex[0] }), [0, 0, 0.065], undefined, undefined, board);
  boardFace.castShadow = false;

  // ---------------------------------------------------------------- coffee kiosk
  const K = group(G, [5.2, 0, 3.0]);
  A(box(2.4, 1.05, 1.0), '#8a3f2b', [0, 0.52, 0], undefined, undefined, K);           // counter
  A(box(2.5, 0.05, 1.1), '#d8d4ca', [0, 1.07, 0], undefined, undefined, K);
  A(box(2.4, 2.6, 0.1), '#6e3424', [0, 1.3, -0.55], undefined, undefined, K);         // back wall
  A(box(2.6, 0.5, 1.3), '#f2c618', [0, 2.75, -0.05], undefined, undefined, K);        // sign
  const signTex = tex(64, 16, (g) => { g.fillStyle = '#f2c618'; g.fillRect(0, 0, 64, 16); g.fillStyle = '#1e1e1e'; g.font = 'bold 11px Arial'; g.fillText('KOFFIE', 12, 12); });
  A(new THREE.PlaneGeometry(1.6, 0.4), texMat(signTex), [0, 2.75, 0.61], undefined, undefined, K);
  A(box(0.5, 0.55, 0.4), '#3a3a3a', [-0.6, 1.37, -0.25], undefined, undefined, K);    // coffee machine
  A(box(0.12, 0.05, 0.12), '#c0c0c0', [-0.6, 1.2, -0.02], undefined, undefined, K);
  for (const [x, z] of [[0.3, 0.1], [0.45, 0.25], [0.6, 0.05]]) {                       // paper cups
    A(cyl(0.045, 0.035, 0.12, 8), '#f6f4ee', [x, 1.16, z], undefined, undefined, K);
    A(cyl(0.047, 0.047, 0.015, 8), '#3a3a3a', [x, 1.225, z], undefined, undefined, K);
  }
  A(box(0.7, 0.25, 0.04), '#f6f4ee', [0.6, 1.9, -0.49], undefined, undefined, K);     // price list

  // ---------------------------------------------------------------- train: three cars along x, side facing the platform
  const T = group(G, [0, 0, -3.05]);
  const CAR = 13.5, GAP = 0.35;
  const winM = mat('#2b3540'), bodyM = mat('#e9e9e4'), stripeM = mat('#b8262d'), underM = mat('#3d4045'), doorM = mat('#c9ccc9');
  for (let c = 0; c < 3; c++) {
    const cx = (c - 1) * (CAR + GAP);
    const car = group(T, [cx, 0, 0]);
    A(box(CAR, 3.0, 2.8), bodyM, [0, 0.55, 0], undefined, undefined, car);
    A(box(CAR, 0.35, 2.7), underM, [0, -0.95, 0], undefined, undefined, car);
    A(box(CAR - 0.2, 0.2, 0.02), stripeM, [0, -0.4, 1.41], undefined, undefined, car);
    for (const y of [0.25, 1.4]) A(box(CAR - 1.2, 0.6, 0.02), winM, [0, y, 1.41], undefined, undefined, car);   // two decks of windows
    for (const dx of [-CAR / 2 + 1.6, CAR / 2 - 1.6]) A(box(1.2, 2.0, 0.03), doorM, [dx, -0.05, 1.42], undefined, undefined, car);
    A(box(CAR, 0.12, 2.9), '#b9bcb9', [0, 2.1, 0], undefined, undefined, car);
    for (const dx of [-4.5, 4.5]) for (const z of [-0.7, 0.7]) A(cyl(0.4, 0.4, 0.15, 10), '#2a2a2a', [dx, -1.0, z], [90 * DEG, 0, 0], undefined, car);
  }
  // yellow nose on the front (left end, the direction it leaves in)
  const nose = group(T, [-(CAR + GAP) - CAR / 2, 0, 0]);
  A(box(0.9, 3.0, 2.8), '#f2c618', [-0.4, 0.55, 0], undefined, undefined, nose);
  A(box(0.05, 0.8, 2.2), winM, [-0.86, 1.2, 0], undefined, undefined, nose);
  for (const z of [-0.9, 0.9]) A(box(0.04, 0.18, 0.3), '#fffbe0', [-0.86, -0.45, z], undefined, undefined, nose);

  // ---------------------------------------------------------------- crowd: deterministic commuters, heads turn to follow the train
  const crowd = group(G);
  const heads = [];
  const COATS = ['#2f3a4a', '#5a3a3a', '#3f5a48', '#6b6b6b', '#2a2a2a', '#7a5a3a', '#4a4a6a', '#8a6a4a', '#355a6a'];
  const SKIN = ['#e3b296', '#c98f74', '#a8714f', '#eabfa6', '#7a4f35'];
  for (let i = 0; i < 46; i++) {
    const x = -15 + hash(i, 11) * 30, z = 0.2 + hash(i, 13) * 3.4;
    if (Math.abs(x + 0.5) < 1.7) continue;                                     // keep Dirk's spot and the camera line in front of him free
    if (x > 3.6 && x < 6.8 && z > 2.1) continue;                                // and the kiosk
    if (Math.hypot(x - 3.0, z - 4.6) < 3.2) continue;                             // and the wide camera's foreground
    const h = 0.92 + hash(i, 17) * 0.16;
    const p = group(crowd, [x, 0, z], [0, Math.PI + (hash(i, 19) - 0.5) * 0.6, 0]);   // mostly facing the track
    p.scale.setScalar(h);
    A(box(0.42, 0.75, 0.26), COATS[i % COATS.length], [0, 1.05, 0], undefined, undefined, p);
    A(box(0.36, 0.7, 0.22), '#33343a', [0, 0.35, 0], undefined, undefined, p);
    const hd = group(p, [0, 1.6, 0]);
    A(new THREE.IcosahedronGeometry(0.13, 0), SKIN[i % SKIN.length], [0, 0, 0], undefined, [1, 1.15, 1], hd);
    if (hash(i, 23) < 0.5) A(box(0.27, 0.1, 0.27), hash(i, 29) < 0.5 ? '#2a2a2a' : '#6a4a2a', [0, 0.12, 0], undefined, undefined, hd);   // hair/hat
    if (hash(i, 31) < 0.35) A(box(0.1, 0.3, 0.3), '#3a3028', [0.24, 1.0, 0.05], undefined, undefined, p);                               // bag
    heads.push([hd, x]);
  }

  // lights: grey morning under a canopy
  G.add(new THREE.HemisphereLight('#dfe4ea', '#6a6660', 1.55));
  const sun = new THREE.DirectionalLight('#eef1f4', 1.0); sun.position.set(-4, 8, 6); sun.target.position.set(0, 0, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 10, bottom: -10 }); sun.shadow.bias = -0.0008;
  G.add(sun, sun.target);

  return {
    group: G, bg: '#aab4bd', fog: ['#aab4bd', 10, 38],
    anchors: {
      stand: { pos: [-0.5, 0, 1.3], ry: 0, stance: 'stand' },
      kiosk: { pos: [4.6, 0, 4.25], ry: 0.15, stance: 'stand' },
    },
    shots: {
      wide: { pos: [3.0, 2.6, 4.6], look: [-10.0, 0.6, -1.4], fov: 50 },
      leave: { pos: [3.5, 0.9, 1.4], look: [-6.0, 0.8, -2.2], fov: 52 },
      board: { pos: [-1.6, 2.1, 6.4], look: [-1.6, 2.2, 0.9], fov: 46 },
      kiosk: { pos: [5.8, 1.7, 8.0], look: [5.0, 1.4, 3.0], fov: 44 },
    },
    update(t, params, beat) {
      T.visible = (params.train ?? 1) >= 1;
      crowd.visible = (params.crowd ?? 1) >= 1;
      let level = Math.max(0, Math.min(3, Math.round(params.delays ?? 0)));
      if (beat?.name === 'board-delays' && beat.t > 0) level = Math.min(3, level + 1 + Math.floor(beat.t / 0.9));
      boardFace.material.map = boardTex[level];
      // train: stands still, or leaves (accelerates to the left from beat start)
      const lt = beat?.name === 'train-leave' ? Math.max(0, beat.t) : 0;
      T.position.x = -2.5 * lt * lt;
      // heads follow the train's middle car (only while it leaves); otherwise a small idle sway
      const trainX = T.position.x;
      for (const [hd, x] of heads) {
        const k = lt > 0 ? smooth(lt / 0.8) : 0;
        const look = Math.atan2(trainX - x, 3.5);                // parent faces the track (+PI), so +x on screen is -y here
        hd.rotation.y = -k * Math.max(-1.1, Math.min(1.1, look)) + 0.05 * Math.sin(t * 0.8 + x);
      }
    },
  };
}
