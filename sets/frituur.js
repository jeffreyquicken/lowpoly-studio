// Inside a Flemish frituur, customer side: tiled walls, a steel counter with squeeze bottles and paper cones, fryers behind,
// the sauce board (32 sauces) on the back wall, a queue of customers. No real shop name or brand.
// Anchors: `front` (Dirk facing the camera, counter behind him), `order` (Dirk at the counter, back to the camera), `fryer` (behind the counter).
// Params: `queue` (0/1 customers in line).
// Beats: `stare` (the queue looks up from their phones at `order`, 0.4 s, and keeps looking), `flag` (a tiny Belgian flag is stuck into the cone of fries on the counter, ~1 s; shot `fries`). Use `queue: 0` for character shots at `front` (the queue stands where the camera is).
// Shots: `wide` (from the side: queue, Dirk at the counter, the frietman), `board` (the sauce board), `board-pan` (close, slowly down the list), `counter` (over the counter towards the fryers), `stare` (from behind the counter: Dirk's face and the queue).
import * as THREE from 'three';
import { smooth, hash } from '../engine/kit.js';

export const meta = {
  name: 'frituur',
  anchors: ['front', 'order', 'fryer'],
  shots: ['wide', 'board', 'board-pan', 'counter', 'stare', 'fries'],
  beats: ['stare', 'flag'],
  params: ['queue'],
};

export const SAUCES = [
  'Mayonnaise', 'Andalouse', 'Samurai', 'Cocktail', 'Tartaar', 'Américaine', 'Curry', 'Ketchup',
  'Pickles', 'Mosterd', 'Béarnaise', 'Provençaal', 'Stoofvlees', 'Brasil', 'Hannibal', 'Looksaus',
  'Pita', 'Barbecue', 'Hawaï', 'Mammoet', 'Peper', 'Algérienne', 'Mexicano', 'Cheddar',
  'Champignon', 'Archiduc', 'Sweet chili', 'Grill', 'Bolognaise', 'Satay', 'Ravigote', 'Joppie',
];

export function build(kit) {
  const { add, box, cyl, tex, texMat, group, DEG, mat } = kit;
  const G = new THREE.Group();
  const A = (geo, m, p, r, s, parent = G) => add(geo, m, p, r, s, parent);

  const tiles = (base, line, rep) => tex(32, 32, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 32, 32); g.fillStyle = line; g.fillRect(0, 15, 32, 1); g.fillRect(15, 0, 1, 32); g.fillRect(0, 31, 32, 1); g.fillRect(31, 0, 1, 32);
  }, rep);
  const floor = tex(32, 32, (g) => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { g.fillStyle = (r + c) % 2 ? '#c9c2b4' : '#7d4a35'; g.fillRect(c * 16, r * 16, 16, 16); }
  }, [10, 8]);

  // room: floor, back wall (white tiles + a red band), side walls, ceiling
  A(new THREE.PlaneGeometry(14, 12), texMat(floor), [0, 0, 0], [-90 * DEG, 0, 0]);
  A(new THREE.PlaneGeometry(14, 4), texMat(tiles('#f2f0ea', '#d6d2c8', [14, 4])), [0, 2, -3.3]);
  A(box(14, 0.18, 0.04), '#c8322a', [0, 1.35, -3.27]);
  A(new THREE.PlaneGeometry(9, 4), texMat(tiles('#f2f0ea', '#d6d2c8', [9, 4])), [-4.5, 2, 1.0], [0, 90 * DEG, 0]);
  A(new THREE.PlaneGeometry(9, 4), texMat(tiles('#f2f0ea', '#d6d2c8', [9, 4])), [5.5, 2, 1.0], [0, -90 * DEG, 0]);
  A(new THREE.PlaneGeometry(14, 12), '#e9e6de', [0, 3.6, 0], [90 * DEG, 0, 0]);
  for (const x of [-2, 0.5, 3]) A(box(1.4, 0.06, 0.25), '#fffdf2', [x, 3.55, -1.6]);        // tube lights

  // counter: red front, steel top, glass sneeze guard, squeeze bottles, paper cones
  A(box(5.2, 1.05, 0.7), '#b52d26', [0, 0.52, -1.45]);
  A(box(5.3, 0.05, 0.8), '#c7cbcf', [0, 1.07, -1.45]);
  for (let x = -2.4; x <= 2.4; x += 0.6) A(box(0.02, 1.0, 0.72), '#9a2620', [x, 0.5, -1.09]);
  A(box(4.6, 0.5, 0.02), new THREE.MeshLambertMaterial({ color: '#dff0f4', transparent: true, opacity: 0.25 }), [0.2, 1.4, -1.55], [-0.2, 0, 0]);
  const BOTTLES = ['#f4e9b0', '#e0742a', '#c8401f', '#f2b0a0', '#e9e6c8', '#c23a2a', '#d9a520'];
  BOTTLES.forEach((c, i) => {
    const x = -2.2 + i * 0.17;
    A(cyl(0.05, 0.05, 0.22, 7), c, [x, 1.2, -1.25]); A(new THREE.ConeGeometry(0.035, 0.08, 6), '#f6f4ee', [x, 1.35, -1.25]);
  });
  const cones = group(G, [1.9, 1.1, -1.35]);                                                  // stack of paper cones
  for (let i = 0; i < 5; i++) A(new THREE.ConeGeometry(0.09, 0.3, 7, 1, true), '#f6f4ee', [i * 0.12 - 0.24, 0.12, 0], [180 * DEG, 0, 0], undefined, cones);
  A(box(0.3, 0.25, 0.22), '#3a3a3a', [1.3, 1.22, -1.4]);                                      // till
  A(box(0.26, 0.08, 0.02), '#7fe08a', [1.3, 1.3, -1.28]);
  const fries = group(G, [-0.35, 1.1, -1.25]);                                                // a cone of fries waiting on the counter
  A(new THREE.ConeGeometry(0.1, 0.28, 7, 1, true), '#f6f4ee', [0, 0.12, 0], [180 * DEG, 0, 0], undefined, fries);
  A(new THREE.IcosahedronGeometry(0.085, 0), '#e8b440', [0, 0.27, 0], undefined, [1, 0.45, 1], fries);   // heap
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.075 * Math.sqrt(hash(i, 41)); A(box(0.017, 0.045 + 0.04 * hash(i, 43), 0.017), i % 3 ? '#f0c24a' : '#dca636', [Math.sin(a) * r, 0.3 + 0.025 * hash(i, 47), Math.cos(a) * r], [1.1 * (hash(i, 53) - 0.5), a, 1.1 * (hash(i, 59) - 0.5)], undefined, fries); }
  A(new THREE.IcosahedronGeometry(0.035, 0), '#f6f0d8', [0.01, 0.34, 0.01], undefined, [1.2, 0.6, 1.1], fries);   // a dollop of mayonnaise, of course
  // beat `flag` (ep 021): a tiny Belgian flag on a cocktail stick comes down from above and is stuck into the fries, then wobbles
  const flag = group(fries, [0.03, 0.33, -0.01]);
  A(box(0.006, 0.2, 0.006), '#e8d6a8', [0, 0.1, 0], undefined, undefined, flag);
  ['#1d1d1b', '#f4cf1f', '#d92a2a'].forEach((c, i) => A(box(0.028, 0.06, 0.003), c, [0.017 + i * 0.028, 0.17, 0], undefined, undefined, flag));
  flag.visible = false;

  // behind the counter: back bench with fryers (steel), baskets, the frying oil glow
  A(box(4.6, 0.95, 0.6), '#aeb2b6', [0.3, 0.48, -2.9]);
  for (const x of [-0.6, 0.4, 1.4]) {
    A(box(0.8, 0.12, 0.5), '#8c9196', [x, 1.0, -2.9]);
    A(box(0.62, 0.02, 0.36), '#d6a23a', [x, 1.06, -2.9]);                                    // hot oil (top 1 cm above the fryer top: same height z-fought)
    A(box(0.34, 0.18, 0.28), new THREE.MeshLambertMaterial({ color: '#c0c4c8', wireframe: true }), [x - 0.12, 1.2, -2.85]);
    A(box(0.04, 0.04, 0.4), '#222', [x - 0.12, 1.25, -2.55]);
  }
  A(box(1.6, 0.5, 0.6), '#c7cbcf', [0.4, 3.3, -2.95]);                                       // extractor hood

  // sauce board (back wall, left) and price board (right): canvas text
  const board = (w, h, draw) => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w);
    draw(cv.getContext('2d'), cv.width, cv.height);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return new THREE.MeshBasicMaterial({ map: t });
  };
  const sauceBoard = board(1.7, 1.55, (g, W, H) => {
    g.fillStyle = '#1d2a22'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#f2c618'; g.font = 'bold 40px Helvetica, Arial, sans-serif'; g.textAlign = 'center'; g.fillText('SAUZEN', W / 2, 46);
    g.fillStyle = '#3b4d40'; g.fillRect(20, 60, W - 40, 2);
    g.textAlign = 'left'; g.font = '22px Helvetica, Arial, sans-serif';
    SAUCES.forEach((s, i) => {
      const col = i < 16 ? 0 : 1, row = i % 16;
      g.fillStyle = '#f6f4ee'; g.fillText(s, 24 + col * 250, 92 + row * 27.2);
      g.fillStyle = '#9fb59f'; g.fillText('1,20', 190 + col * 250, 92 + row * 27.2);
    });
  });
  const B = group(G, [-1.6, 2.4, -3.24]);
  A(box(1.8, 1.65, 0.05), '#5a3a22', [0, 0, 0], undefined, undefined, B);
  A(new THREE.PlaneGeometry(1.7, 1.55), sauceBoard, [0, 0, 0.03], undefined, undefined, B).castShadow = false;
  const priceBoard = board(1.4, 0.9, (g, W, H) => {
    g.fillStyle = '#1d2a22'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#f2c618'; g.font = 'bold 44px Helvetica, Arial, sans-serif'; g.textAlign = 'center'; g.fillText('FRIETEN', W / 2, 54);
    g.fillStyle = '#f6f4ee'; g.font = '34px Helvetica, Arial, sans-serif'; g.textAlign = 'left';
    [['Klein', '3,20'], ['Middel', '3,90'], ['Groot', '4,60']].forEach(([a, b], i) => { g.fillText(a, 40, 120 + i * 52); g.fillText(b, 360, 120 + i * 52); });
  });
  const P = group(G, [0.9, 2.5, -3.24]);
  A(box(1.5, 1.0, 0.05), '#5a3a22', [0, 0, 0], undefined, undefined, P);
  A(new THREE.PlaneGeometry(1.4, 0.9), priceBoard, [0, 0, 0.03], undefined, undefined, P).castShadow = false;
  // front window (left wall) with the night outside, a menu holder and a bin
  A(new THREE.PlaneGeometry(2.4, 1.4), new THREE.MeshBasicMaterial({ color: '#27344a' }), [-4.48, 1.9, 1.2], [0, 90 * DEG, 0]);
  A(cyl(0.2, 0.18, 0.75, 8), '#5a5f66', [-3.9, 0.38, 2.8]);
  // front wall (behind the queue): tiles, a glass door and a shop window onto the dark street
  A(new THREE.PlaneGeometry(10, 4), texMat(tiles('#f2f0ea', '#d6d2c8', [10, 4])), [0.5, 2, 5.4], [0, 180 * DEG, 0]);
  A(new THREE.PlaneGeometry(1.1, 2.2), new THREE.MeshBasicMaterial({ color: '#2a3850' }), [2.6, 1.1, 5.38], [0, 180 * DEG, 0]);
  A(new THREE.PlaneGeometry(3.2, 1.5), new THREE.MeshBasicMaterial({ color: '#2a3850' }), [-0.6, 1.75, 5.38], [0, 180 * DEG, 0]);
  for (const [x, y, w, h] of [[2.6, 2.22, 1.2, 0.08], [2.07, 1.1, 0.06, 2.2], [3.13, 1.1, 0.06, 2.2], [-0.6, 2.52, 3.3, 0.08], [-0.6, 0.98, 3.3, 0.08]]) A(box(w, h, 0.05), '#9a2620', [x, y, 5.36]);

  // queue: deterministic customers in line behind `order`, eyes on the board until the `stare` beat
  const queue = group(G);
  const heads = [];
  const COATS = ['#2f3a4a', '#5a3a3a', '#3f5a48', '#6b6b6b', '#7a5a3a', '#4a4a6a', '#8a6a4a'];
  const SKIN = ['#e3b296', '#c98f74', '#a8714f', '#eabfa6', '#7a4f35'];
  const SPOTS = [[0.45, 0.05], [-0.95, 0.55], [0.75, 1.15], [-0.45, 1.75], [1.15, 2.3], [-1.3, 2.7], [0.2, 3.2]];   // fanned out behind `order`
  SPOTS.forEach(([x, z], i) => {
    const h = 0.93 + hash(i, 17) * 0.14;
    const ry = Math.PI + (hash(i, 19) - 0.5) * 0.4;                                        // facing the counter
    const p = group(queue, [x, 0, z], [0, ry, 0]);
    p.scale.setScalar(h);
    A(box(0.42, 0.75, 0.26), COATS[i % COATS.length], [0, 1.05, 0], undefined, undefined, p);
    A(box(0.36, 0.7, 0.22), '#33343a', [0, 0.35, 0], undefined, undefined, p);
    for (const sx of [-1, 1]) A(box(0.1, 0.62, 0.12), COATS[i % COATS.length], [sx * 0.26, 1.08, 0], undefined, undefined, p);
    const hd = group(p, [0, 1.6, 0]);
    A(new THREE.IcosahedronGeometry(0.13, 0), SKIN[i % SKIN.length], [0, 0, 0], undefined, [1, 1.15, 1], hd);
    if (hash(i, 23) < 0.6) A(box(0.27, 0.1, 0.27), hash(i, 29) < 0.5 ? '#2a2a2a' : '#6a4a2a', [0, 0.12, -0.02], undefined, undefined, hd);
    for (const sx of [-1, 1]) {                                                               // eyes, so the stare reads
      A(box(0.05, 0.035, 0.01), '#f6f4ee', [sx * 0.045, 0.02, 0.122], undefined, undefined, hd);
      A(box(0.022, 0.026, 0.01), '#111', [sx * 0.045, 0.02, 0.128], undefined, undefined, hd);
    }
    heads.push({ hd, x, z, ry, up: (hash(i, 31) - 0.5) * 0.5 });
  });

  // lights: warm fluorescent, slightly greasy
  G.add(new THREE.HemisphereLight('#fff6e4', '#8a6a52', 1.6));
  const key = new THREE.DirectionalLight('#fff3dc', 1.0); key.position.set(2, 6, 5); key.target.position.set(0, 0, -1.5);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6 }); key.shadow.bias = -0.0008;
  G.add(key, key.target);

  const ORDER = [-0.3, -0.75];
  return {
    group: G, bg: '#e9e6de', fog: ['#e9e6de', 12, 30],
    anchors: {
      front: { pos: [-0.5, 0, 0.6], ry: 0, stance: 'stand' },
      order: { pos: [ORDER[0], 0, ORDER[1]], ry: Math.PI, stance: 'stand' },
      fryer: { pos: [-2.0, 0, -2.1], ry: 0.3, stance: 'stand' },
    },
    shots: {
      wide: { pos: [-3.3, 1.85, 2.9], look: [0.7, 1.25, -1.0], fov: 52 },
      board: { pos: [-1.6, 2.5, 0.7], look: [-1.6, 2.72, -3.24], fov: 38 },   // board in the lower 2/3, room for the hook text
      'board-pan': { over: 1, from: { pos: [-2.0, 2.8, -0.9], look: [-2.0, 2.95, -3.24], fov: 40 }, to: { pos: [-2.0, 2.2, -0.9], look: [-2.0, 1.95, -3.24], fov: 40 } },   // close, down the left column of the sauce list
      stare: { pos: [-0.3, 1.9, -2.7], look: [-0.15, 1.4, 1.2], fov: 50 },
      counter: { pos: [-0.2, 1.65, 1.6], look: [0.1, 1.35, -2.2], fov: 46 },
      fries: { pos: [-0.3, 1.62, -0.6], look: [-0.33, 1.47, -1.25], fov: 40 },   // close on the cone of fries on the counter (end beat `flag`)
    },
    update(t, params, beat) {
      queue.visible = (params.queue ?? 1) >= 1;
      const fl = beat?.name === 'flag' ? beat.t : null;
      flag.visible = fl !== null;
      if (fl !== null) {   // 0..0.35 s down from above, then a damped wobble
        const d = smooth(Math.min(1, Math.max(0, fl / 0.35)));
        flag.position.y = 0.33 + 0.5 * (1 - d);
        const w = fl > 0.35 ? 0.18 * Math.exp(-(fl - 0.35) * 4) * Math.sin((fl - 0.35) * 22) : 0;
        flag.rotation.z = w;
      }
      const st = beat?.name === 'stare' ? beat.t : null;
      const k = st === null ? 0 : smooth(Math.min(1, Math.max(0, st / 0.4)));
      for (const h of heads) {
        // idle: looking down at a phone, small sway; stare: heads come up and turn to `order`
        const toDirk = Math.atan2(ORDER[0] - h.x, ORDER[1] - h.z) - h.ry;
        const idleY = 0.12 * Math.sin(t * 0.5 + h.x * 3);
        h.hd.rotation.set((0.45 + h.up * 0.2) * (1 - k) - 0.05 * k, idleY * (1 - k) + Math.max(-1.3, Math.min(1.3, toDirk)) * k, 0);
      }
    },
  };
}
