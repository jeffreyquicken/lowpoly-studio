// A Flemish residential street: a row of terraced brick houses, two pavements, the road, a lamppost, and THE hole.
// No real street, shop or party: generic houses, generic election posters (just years), a generic road roller.
// Params:
//   `hole` 0 = fresh black asphalt patch, 1 = the old hole (faded cone, puddle, weeds), 2 = a new hole (dirt heap, new cone, roadworks sign "2037")
//   `crowd` 0 = nobody, 1 = neighbours with coffee standing around the hole, chatting, 2 = one neighbour on the far pavement, turned away
//   `night` 0/1 (dark sky, lamppost on, a few windows lit), `poster` 0/1 (three faded election posters on the lamppost),
//   `chair` 0/1 (a white plastic garden chair next to the hole), `shovel` 0/1 (shovel stuck in the dirt heap), `roller` 0/1 (road roller on the patch)
//   `party` 0/1 (the hole's 10th birthday: Belgian-colour bunting from the lamppost to the houses, a cake with 10 candles at the hole)
// Beats: `roller-leave` (the roller drives off to the right, gone in ~3 s).
// Anchors: `curb` (pavement behind the hole, facing the camera), `hole` (next to the hole, turned to the camera), `side` (pavement, left of `curb`), `party` (in the crowd, right behind the hole, facing the camera).
// Shots: `wide` (the street, houses, the hole), `two` (Dirk at `curb` + whoever is at `side`), `hole` (close, down on the hole), `poster` (the posters on the lamppost), `sign` (hole + roadworks sign), `street` (higher and wider: the whole street).
import * as THREE from 'three';
import { smooth, hash } from '../engine/kit.js';

export const meta = {
  name: 'street',
  anchors: ['curb', 'hole', 'side', 'party'],
  shots: ['wide', 'two', 'hole', 'poster', 'sign', 'street', 'party'],
  beats: ['roller-leave'],
  params: ['hole', 'crowd', 'night', 'poster', 'chair', 'shovel', 'roller', 'party'],
};

const HOLE = [0.55, 0, 0.35];   // centre of the hole in the road
const KERB = 0.12;              // pavement height

export function build(kit) {
  const { add, box, cyl, tex, texMat, group, DEG } = kit;
  const G = new THREE.Group();
  const A = (geo, m, p, r, s, parent = G) => add(geo, m, p, r, s, parent);
  const lambert = (color, o = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...o });

  // ------------------------------------------------------------------ ground: road (z -1.6..1.6), pavements both sides
  const asphalt = tex(32, 32, (g, w, h, rand) => {
    g.fillStyle = '#5d5f63'; g.fillRect(0, 0, 32, 32);
    for (let i = 0; i < 90; i++) { g.fillStyle = rand() < 0.5 ? '#55575b' : '#66686c'; g.fillRect(rand() * 32 | 0, rand() * 32 | 0, 1, 1); }
  }, [16, 3]);
  const tiles = tex(32, 32, (g) => {
    g.fillStyle = '#b9b4aa'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#a19c92'; g.fillRect(0, 15, 32, 1); g.fillRect(15, 0, 1, 32); g.fillRect(0, 31, 32, 1); g.fillRect(31, 0, 1, 32);
  }, [24, 4]);
  A(new THREE.PlaneGeometry(30, 3.2), texMat(asphalt), [0, 0, 0], [-90 * DEG, 0, 0]);
  for (let x = -14; x < 15; x += 2.2) A(box(1.1, 0.005, 0.1), '#e9e6dc', [x, 0.003, 0]);           // dashed centre line
  A(box(30, KERB, 2.4), texMat(tiles), [0, KERB / 2, -2.8]);                                       // far pavement
  A(box(30, KERB, 3.0), texMat(tiles), [0, KERB / 2, 3.1]);                                        // near pavement (camera side)
  for (const z of [-1.62, 1.62]) A(box(30, KERB + 0.02, 0.12), '#8f8b84', [0, (KERB + 0.02) / 2, z]);   // kerbstones

  // ------------------------------------------------------------------ terraced houses (facades at z = -4)
  const BRICKS = [['#9a4a35', '#84402d'], ['#7a5a46', '#6a4c3a'], ['#c9b48a', '#b39f76'], ['#efe9dd', '#ddd6c8'], ['#8c3f30', '#7a3628'], ['#a8683f', '#93593a'], ['#6f6f72', '#606064']];
  const brickTex = ([a, b]) => tex(32, 32, (g) => {
    g.fillStyle = '#cfc8bb'; g.fillRect(0, 0, 32, 32);
    for (let r = 0; r < 8; r++) for (let c = -1; c < 3; c++) { g.fillStyle = (r + c) % 3 ? a : b; g.fillRect(c * 16 + (r % 2) * 8 + 1, r * 4 + 1, 14, 3); }
  }, [3, 6]);
  const windows = [];                                                                               // lit at night (some of them)
  const HOUSES = 9, HW = 2.3;
  for (let i = 0; i < HOUSES; i++) {
    const x = (i - (HOUSES - 1) / 2) * HW, hgt = 5.6 + (hash(i, 3) - 0.5) * 0.8, col = BRICKS[i % BRICKS.length];
    const H = group(G, [x, 0, -4.0]);
    A(box(HW, hgt, 0.4), texMat(brickTex(col)), [0, hgt / 2, -0.2], undefined, undefined, H);
    // roof: a dark tiled slope seen from the street + a gutter
    A(box(HW + 0.02, 0.1, 2.0), '#5a4640', [0, hgt + 0.55, -0.9], [0.6, 0, 0], undefined, H);
    A(box(HW + 0.04, 0.08, 0.12), '#2e2e30', [0, hgt + 0.04, 0.02], undefined, undefined, H);
    if (hash(i, 7) < 0.5) { A(box(0.35, 0.8, 0.35), col[1], [HW * 0.3, hgt + 0.9, -1.0], undefined, undefined, H); }   // chimney
    // door (left or right) + step, ground-floor window, two upstairs windows
    const doorLeft = hash(i, 5) < 0.5, dx = doorLeft ? -0.62 : 0.62;
    const DOORS = ['#2f4a3c', '#5a2a2a', '#2a3a5a', '#6a5a3a', '#3a3a3a'];
    A(box(0.85, 2.05, 0.06), DOORS[i % DOORS.length], [dx, 1.08 + 0.02, 0.02], undefined, undefined, H);
    A(box(0.08, 0.08, 0.04), '#d9b54a', [dx + (doorLeft ? 0.3 : -0.3), 1.1, 0.07], undefined, undefined, H);
    A(box(1.0, 0.12, 0.35), '#9d9a93', [dx, 0.06, 0.15], undefined, undefined, H);
    const win = (wx, wy, w, h) => {
      A(box(w + 0.14, h + 0.14, 0.05), '#f2efe8', [wx, wy, 0.02], undefined, undefined, H);       // frame
      const glass = A(box(w, h, 0.06), lambert('#6f8496', { emissive: '#000000' }), [wx, wy, 0.03], undefined, undefined, H);
      A(box(0.05, h, 0.07), '#f2efe8', [wx, wy, 0.035], undefined, undefined, H);
      A(box(w + 0.2, 0.06, 0.16), '#9d9a93', [wx, wy - h / 2 - 0.1, 0.08], undefined, undefined, H);   // sill
      windows.push({ glass, lit: hash(windows.length, 11) < 0.35 });
    };
    win(-dx * 0.95, 1.45, 1.0, 1.15);
    win(-0.55, 3.75, 0.75, 1.05); win(0.55, 3.75, 0.75, 1.05);
    // a few typical bits: a house number tile, a satellite dish, a "for sale" sign? (no text)
    if (hash(i, 13) < 0.3) A(cyl(0.22, 0.22, 0.05, 10), '#cfcfcf', [0.8, 4.7, 0.15], [90 * DEG - 0.4, 0, 0], undefined, H);
  }
  // parked cars along the far kerb (generic boxes)
  const CARS = ['#c9ccd0', '#2c3e57', '#7a1f1f', '#3a3a3a'];
  [[-6.3, 0], [-3.6, 1], [4.6, 2], [7.4, 3]].forEach(([x, c]) => {
    const car = group(G, [x, 0, -1.15]);
    A(box(2.1, 0.55, 0.85), CARS[c], [0, 0.45, 0], undefined, undefined, car);
    A(box(1.2, 0.42, 0.8), CARS[c], [-0.1, 0.92, 0], undefined, undefined, car);
    A(box(1.1, 0.34, 0.82), '#3c4a58', [-0.1, 0.93, 0], undefined, undefined, car);
    for (const [wx, wz] of [[-0.7, 0.42], [0.7, 0.42], [-0.7, -0.42], [0.7, -0.42]]) A(cyl(0.2, 0.2, 0.12, 10), '#1e1e1e', [wx, 0.2, wz], [90 * DEG, 0, 0], undefined, car);
  });

  // ------------------------------------------------------------------ lamppost (far kerb, left of the hole) with the posters
  const LP = [-1.9, KERB, -1.4];
  A(cyl(0.06, 0.08, 4.4, 8), '#3d4a52', [LP[0], LP[1] + 2.2, LP[2]]);
  A(box(0.9, 0.06, 0.06), '#3d4a52', [LP[0] + 0.42, LP[1] + 4.35, LP[2]]);
  A(box(0.42, 0.12, 0.22), '#3d4a52', [LP[0] + 0.85, LP[1] + 4.28, LP[2]]);
  const bulb = A(box(0.34, 0.04, 0.16), lambert('#d9d6c8', { emissive: '#000000' }), [LP[0] + 0.85, LP[1] + 4.21, LP[2]]);
  const lampLight = new THREE.PointLight('#ffd89a', 0, 9, 1.4); lampLight.position.set(LP[0] + 0.85, LP[1] + 4.0, LP[2]); G.add(lampLight);
  const nightFill = new THREE.PointLight('#ffd2a0', 0, 7, 1.2); nightFill.position.set(HOLE[0] + 1.2, 2.6, HOLE[2] + 2.0); G.add(nightFill);   // the next lamppost, off screen: keeps Dirk readable at the hole
  const posters = group(G, [LP[0], LP[1], LP[2] + 0.09]);
  const poster = (year, bg, fg, y, tilt) => {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 180;
    const g = cv.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, 128, 180);
    g.fillStyle = '#e8dcc8'; g.beginPath(); g.ellipse(64, 66, 30, 36, 0, 0, Math.PI * 2); g.fill();          // a generic smiling candidate
    g.fillStyle = '#6a5a4a'; g.fillRect(34, 26, 60, 14);
    g.fillStyle = '#3a2a22'; g.fillRect(50, 62, 6, 5); g.fillRect(72, 62, 6, 5); g.fillRect(52, 82, 24, 3);
    g.fillStyle = fg; g.font = 'bold 30px Helvetica, Arial, sans-serif'; g.textAlign = 'center'; g.fillText('VOTE', 64, 136); g.fillText(year, 64, 168);
    g.globalAlpha = 0.35; g.fillStyle = '#f4f0e6'; g.fillRect(0, 0, 128, 180);                               // faded by the sun
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    return A(new THREE.PlaneGeometry(0.5, 0.7), new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }), [0, y, 0], [0, 0, tilt], undefined, posters);
  };
  poster('2012', '#2f5a8a', '#f2c618', 1.55, 0.05); poster('2018', '#c8322a', '#ffffff', 2.3, -0.06); poster('2024', '#e98a1f', '#1e1e1e', 3.05, 0.03);

  // ------------------------------------------------------------------ the hole and its states
  const flames = [];
  const holeOld = group(G, HOLE), holeNew = group(G, HOLE), patch = group(G, HOLE);
  const rim = (parent, n, r, seed) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + hash(i, seed) * 0.4; A(new THREE.IcosahedronGeometry(0.07 + 0.05 * hash(i, seed + 1), 0), i % 2 ? '#4c4e52' : '#6a6c70', [Math.cos(a) * r, 0.02, Math.sin(a) * r * 0.8], [hash(i, seed + 2), a, 0], [1, 0.45, 1], parent); } };
  // old hole: dark, wide, a puddle, weeds, a faded cone with half its stripe gone
  A(cyl(0.62, 0.62, 0.01, 11), '#2c2926', [0, 0.004, 0], undefined, [1, 1, 0.8], holeOld);
  A(cyl(0.42, 0.42, 0.01, 9), '#7d93a3', [0.05, 0.008, 0.02], undefined, [1, 1, 0.75], holeOld);                // puddle reflecting the grey sky
  rim(holeOld, 14, 0.66, 31);
  for (let i = 0; i < 6; i++) { const a = i * 1.1 + 0.4; A(new THREE.ConeGeometry(0.03, 0.18, 4), '#5d7a3a', [Math.cos(a) * 0.6, 0.09, Math.sin(a) * 0.5], [0.2 * (i % 2 ? 1 : -1), 0, 0.15], undefined, holeOld); }
  const cone = (parent, c, stripe, pos, tilt = 0) => {
    const k = group(parent, pos, [0, 0, tilt]);
    A(box(0.36, 0.04, 0.36), '#2a2a2a', [0, 0.02, 0], undefined, undefined, k);
    A(new THREE.ConeGeometry(0.15, 0.62, 10), c, [0, 0.33, 0], undefined, undefined, k);
    A(cyl(0.085, 0.105, 0.1, 10), stripe, [0, 0.36, 0], undefined, undefined, k);
    return k;
  };
  cone(holeOld, '#d49a72', '#d6d3cc', [-0.25, 0.0, -0.05], 0.12);
  // new hole: smaller, fresh dark earth heap beside it, a bright cone, the roadworks sign
  A(cyl(0.45, 0.45, 0.01, 10), '#1f1a16', [0, 0.004, 0], undefined, [1, 1, 0.8], holeNew);
  rim(holeNew, 11, 0.48, 61);
  A(new THREE.IcosahedronGeometry(0.42, 0), '#5a4330', [0.85, 0.08, -0.25], [0.3, 0.5, 0], [1.3, 0.55, 1], holeNew);
  for (let i = 0; i < 5; i++) A(new THREE.IcosahedronGeometry(0.08, 0), '#4a3626', [0.55 + hash(i, 71) * 0.6, 0.04, -0.5 + hash(i, 73) * 0.5], [i, i, 0], [1, 0.6, 1], holeNew);
  cone(holeNew, '#f0661e', '#f6f4ee', [0.35, 0, 0.45]);
  const shovel = group(holeNew, [0.9, 0.05, -0.25], [0.25, 0, -0.22]);
  A(cyl(0.022, 0.022, 1.05, 6), '#8a6a42', [0, 0.62, 0], undefined, undefined, shovel);
  A(box(0.16, 0.05, 0.05), '#2a2a2a', [0, 1.15, 0], undefined, undefined, shovel);
  A(box(0.24, 0.3, 0.025), '#6a6e72', [0, 0.05, 0], undefined, undefined, shovel);
  const sign = group(holeNew, [-0.85, 0, 0.4], [0, 0.35, 0]);
  const signCv = document.createElement('canvas'); signCv.width = 256; signCv.height = 160;
  { const g = signCv.getContext('2d'); g.fillStyle = '#f6f4ee'; g.fillRect(0, 0, 256, 160); g.strokeStyle = '#c8322a'; g.lineWidth = 14; g.strokeRect(7, 7, 242, 146);
    g.fillStyle = '#1e1e1e'; g.textAlign = 'center'; g.font = 'bold 46px Helvetica, Arial, sans-serif'; g.fillText('WERKEN', 128, 70); g.font = 'bold 40px Helvetica, Arial, sans-serif'; g.fillText('TOT 2037', 128, 124); }
  const signTex = new THREE.CanvasTexture(signCv); signTex.colorSpace = THREE.SRGBColorSpace;
  for (const sx of [-0.33, 0.33]) A(box(0.04, 1.2, 0.04), '#c8322a', [sx, 0.6, -0.045], undefined, undefined, sign);   // posts behind the board (no z-fighting)
  A(box(0.9, 0.56, 0.03), '#f6f4ee', [0, 1.05, 0], undefined, undefined, sign);
  A(new THREE.PlaneGeometry(0.86, 0.54), new THREE.MeshBasicMaterial({ map: signTex }), [0, 1.05, 0.03], undefined, undefined, sign).castShadow = false;
  // fresh patch: a crisp, very black square, a bit shiny
  A(box(1.5, 0.008, 1.2), lambert('#202124'), [0, 0.004, 0], undefined, undefined, patch);
  // garden chair (white plastic monobloc) next to the hole
  const chair = group(G, [HOLE[0] + 0.95, 0, HOLE[2] + 0.7], [0, -0.5, 0]);
  A(box(0.46, 0.05, 0.44), '#f4f2ec', [0, 0.44, 0], undefined, undefined, chair);
  A(box(0.46, 0.5, 0.05), '#f4f2ec', [0, 0.72, -0.21], [-0.12, 0, 0], undefined, chair);
  for (const [lx, lz] of [[-0.2, 0.19], [0.2, 0.19], [-0.2, -0.19], [0.2, -0.19]]) A(box(0.05, 0.44, 0.05), '#ecebe4', [lx, 0.22, lz], undefined, undefined, chair);
  for (const sx of [-0.23, 0.23]) A(box(0.04, 0.05, 0.4), '#f4f2ec', [sx, 0.64, 0], undefined, undefined, chair);
  // road roller (generic, yellow) parked on the patch
  const roller = group(G, [HOLE[0] + 0.2, 0, HOLE[2]]);
  A(cyl(0.38, 0.38, 1.1, 12), '#6a6e72', [-0.75, 0.38, 0], [90 * DEG, 0, 0], undefined, roller);
  A(cyl(0.38, 0.38, 1.1, 12), '#6a6e72', [0.75, 0.38, 0], [90 * DEG, 0, 0], undefined, roller);
  A(box(1.3, 0.5, 0.9), '#f2c618', [0, 0.72, 0], undefined, undefined, roller);
  A(box(0.6, 0.7, 0.8), '#f2c618', [0.1, 1.3, 0], undefined, undefined, roller);
  A(box(0.56, 0.4, 0.82), '#3c4a58', [0.1, 1.38, 0], undefined, undefined, roller);
  A(box(0.7, 0.05, 0.9), '#2a2a2a', [0.1, 1.68, 0], undefined, undefined, roller);
  A(box(0.08, 0.1, 0.08), '#f08a1e', [0.1, 1.76, 0], undefined, undefined, roller);           // beacon

  // ------------------------------------------------------------------ the hole's 10th birthday (param party)
  const party = group(G);
  {
    const a = new THREE.Vector3(LP[0] + 0.05, LP[1] + 3.2, LP[2]), b = new THREE.Vector3(3.4, 3.1, -3.95);
    const FLAG = ['#1e1e1e', '#f2c618', '#c8322a'];
    const N = 22;
    for (let i = 0; i <= N; i++) {
      const k = i / N, p = a.clone().lerp(b, k); p.y -= 0.9 * Math.sin(Math.PI * k);           // sagging string
      if (i < N) {
        const q = a.clone().lerp(b, (i + 1) / N); q.y -= 0.9 * Math.sin(Math.PI * (i + 1) / N);
        const seg = q.clone().sub(p), len = seg.length();
        const line = A(box(len, 0.012, 0.012), '#ddd8cc', p.clone().add(q).multiplyScalar(0.5), [0, 0, 0], undefined, party);
        line.lookAt(q.clone().add(G.position)); line.rotateY(Math.PI / 2);
      }
      const tri = new THREE.Shape([new THREE.Vector2(-0.1, 0), new THREE.Vector2(0.1, 0), new THREE.Vector2(0, -0.22)]);
      const f = A(new THREE.ShapeGeometry(tri), new THREE.MeshLambertMaterial({ color: FLAG[i % 3], side: THREE.DoubleSide }), [p.x, p.y, p.z], [0, Math.atan2(b.z - a.z, b.x - a.x) * -1, 0], undefined, party);
      f.castShadow = false;
    }
    // cake with 10 candles on a little folding table at the front edge of the hole
    const cake = group(party, [HOLE[0] + 0.75, 0, HOLE[2] + 0.45]);
    A(box(0.5, 0.03, 0.5), '#e9e6dc', [0, 0.5, 0], undefined, undefined, cake);
    for (const [lx, lz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) A(box(0.03, 0.5, 0.03), '#8a8f95', [lx, 0.25, lz], undefined, undefined, cake);
    A(cyl(0.2, 0.2, 0.14, 14), '#f4e3c8', [0, 0.59, 0], undefined, undefined, cake);
    A(cyl(0.205, 0.205, 0.03, 14), '#c8322a', [0, 0.6, 0], undefined, undefined, cake);
    A(cyl(0.18, 0.2, 0.02, 14), '#fff8ec', [0, 0.67, 0], undefined, undefined, cake);
    for (let i = 0; i < 10; i++) {
      const ang = i / 10 * Math.PI * 2;
      A(cyl(0.008, 0.008, 0.09, 5), i % 2 ? '#2f6fd0' : '#f2c618', [Math.cos(ang) * 0.13, 0.72, Math.sin(ang) * 0.13], undefined, undefined, cake);
      const fl = A(new THREE.ConeGeometry(0.012, 0.035, 5), new THREE.MeshBasicMaterial({ color: '#ffb020' }), [Math.cos(ang) * 0.13, 0.785, Math.sin(ang) * 0.13], undefined, undefined, cake);
      fl.castShadow = false; flames.push(fl);
    }
  }

  // ------------------------------------------------------------------ neighbours (extras, deterministic): coffee, chatting around the hole
  const crowd = group(G), loner = group(G);
  const COATS = ['#2f3a4a', '#7a3a4a', '#3f5a48', '#8a8a8a', '#7a5a3a', '#4a4a6a', '#a8743f'];
  const SKIN = ['#e3b296', '#c98f74', '#eabfa6', '#a8714f', '#d9a58a'];
  const HAIRS = ['#2a2a2a', '#b9b3aa', '#6a4a2a', '#d8d2c6', '#8a3a22'];
  const heads = [];
  const neighbour = (parent, i, x, z, ry, cup = true) => {
    const p = group(parent, [x, 0, z], [0, ry, 0]);
    p.scale.setScalar(0.94 + hash(i, 17) * 0.12);
    A(box(0.44, 0.75, 0.27), COATS[i % COATS.length], [0, 1.05, 0], undefined, undefined, p);
    A(box(0.36, 0.7, 0.22), i % 3 ? '#33343a' : '#5a5f6a', [0, 0.35, 0], undefined, undefined, p);
    A(box(0.1, 0.62, 0.12), COATS[i % COATS.length], [-0.27, 1.08, 0], undefined, undefined, p);
    // right arm bent, holding a coffee mug at chest height
    if (cup) {
      A(box(0.1, 0.34, 0.12), COATS[i % COATS.length], [0.27, 1.22, 0.03], undefined, undefined, p);
      A(box(0.1, 0.1, 0.3), COATS[i % COATS.length], [0.27, 1.06, 0.15], undefined, undefined, p);
      A(cyl(0.045, 0.04, 0.1, 8), i % 2 ? '#f4f2ec' : '#c8322a', [0.27, 1.16, 0.3], undefined, undefined, p);
    } else A(box(0.1, 0.62, 0.12), COATS[i % COATS.length], [0.27, 1.08, 0], undefined, undefined, p);
    const hd = group(p, [0, 1.6, 0]);
    A(new THREE.IcosahedronGeometry(0.13, 0), SKIN[i % SKIN.length], [0, 0, 0], undefined, [1, 1.15, 1], hd);
    A(box(0.27, 0.09, 0.27), HAIRS[i % HAIRS.length], [0, 0.12, -0.02], undefined, undefined, hd);
    for (const sx of [-1, 1]) {
      A(box(0.05, 0.035, 0.01), '#f6f4ee', [sx * 0.045, 0.02, 0.122], undefined, undefined, hd);
      A(box(0.022, 0.026, 0.01), '#111', [sx * 0.045, 0.02, 0.128], undefined, undefined, hd);
    }
    const mouth = A(box(0.06, 0.018, 0.01), '#5a2a2a', [0, -0.06, 0.124], undefined, undefined, hd);
    return { hd, mouth, i };
  };
  // around the hole, the camera side left open
  [[-0.95, -0.3], [-0.75, -0.85], [0.75, -1.15], [1.3, -0.6], [1.55, 0.25]].forEach(([dx, dz], i) => {
    const x = HOLE[0] + dx, z = HOLE[2] + dz;
    const ry = Math.atan2(HOLE[0] - x, HOLE[2] - z) + (hash(i, 19) - 0.5) * 0.5;               // facing the hole
    heads.push(neighbour(crowd, i, x, z, ry));
  });
  neighbour(loner, 5, 3.2, -2.6, 1.9, false);                                                     // far pavement, turned away

  // ------------------------------------------------------------------ light: grey Belgian sky by day, lamppost by night
  const hemi = new THREE.HemisphereLight('#e9eef2', '#7d776c', 1.7);
  const key = new THREE.DirectionalLight('#f4f2ea', 0.9); key.position.set(-4, 9, 6); key.target.position.set(0, 0, -1);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -9, right: 9, top: 8, bottom: -6 }); key.shadow.bias = -0.0008;
  G.add(hemi, key, key.target);

  const set = {
    group: G, bg: '#cfd6dc', fog: ['#cfd6dc', 14, 34],
    anchors: {
      curb: { pos: [-0.45, KERB, -2.05], ry: 0, stance: 'stand' },
      hole: { pos: [HOLE[0] + 1.05, 0, HOLE[2] - 0.15], ry: -0.55, stance: 'stand' },
      side: { pos: [-1.2, KERB, -2.15], ry: 0.3, stance: 'stand' },
      party: { pos: [HOLE[0] + 0.0, 0, HOLE[2] - 1.0], ry: 0, stance: 'stand' },
    },
    shots: {
      wide: { pos: [0.45, 2.7, 5.2], look: [0.4, 0.45, -0.6], fov: 52 },
      two: { pos: [-0.8, 1.7, 1.0], look: [-0.85, 1.45, -2.1], fov: 44 },
      street: { pos: [0.3, 3.4, 10.5], look: [0.3, 1.4, -2.0], fov: 52 },
      party: { pos: [HOLE[0] + 0.35, 1.5, HOLE[2] + 2.3], look: [HOLE[0] + 0.1, 1.2, HOLE[2] - 0.9], fov: 50 },   // Marleen at `party` behind the hole + the cake
      hole: { pos: [HOLE[0] + 0.1, 1.45, HOLE[2] + 2.1], look: [HOLE[0], 0.15, HOLE[2] - 0.1], fov: 46 },
      poster: { pos: [-1.55, 2.05, 1.1], look: [LP[0], 2.15, LP[2]], fov: 44 },
      sign: { pos: [HOLE[0] - 0.5, 1.35, HOLE[2] + 3.3], look: [HOLE[0] - 0.6, 0.7, HOLE[2] + 0.1], fov: 50 },
    },
    update(t, params, beat) {
      const h = params.hole ?? 1;
      holeOld.visible = h === 1; holeNew.visible = h === 2; patch.visible = h === 0;
      shovel.visible = (params.shovel ?? 0) >= 1;
      party.visible = (params.party ?? 0) >= 1;
      flames.forEach((f, i) => { f.scale.y = 1 + 0.25 * Math.sin(t * 17 + i * 2.1); });
      chair.visible = (params.chair ?? 0) >= 1;
      posters.visible = (params.poster ?? 1) >= 1;
      const c = params.crowd ?? 0;
      crowd.visible = c === 1; loner.visible = c === 2;
      // roller: parked on the patch, or driving off to the right
      roller.visible = (params.roller ?? 0) >= 1;
      const rt = beat?.name === 'roller-leave' ? Math.max(0, beat.t) : 0;
      roller.position.x = HOLE[0] + 0.2 + 2.2 * rt * rt * 0.5 + 0.6 * rt;
      // night: dark sky, the lamppost on, some windows lit
      const night = (params.night ?? 0) >= 1;
      set.bg = night ? '#1a2234' : '#cfd6dc';
      set.fog = night ? ['#1a2234', 12, 30] : ['#cfd6dc', 14, 34];
      hemi.intensity = night ? 0.6 : 1.7; hemi.color.set(night ? '#6a7aa8' : '#e9eef2');
      key.intensity = night ? 0.12 : 0.9;
      lampLight.intensity = night ? 9 : 0; nightFill.intensity = night ? 7 : 0;
      bulb.material.emissive.set(night ? '#ffd89a' : '#000000');
      for (const w of windows) w.glass.material.emissive.set(night && w.lit ? '#d9a24a' : '#000000');
      // chatting: heads turn between the hole and each other, mouths flap in turns
      heads.forEach(({ hd, mouth, i }) => {
        const ph = t * 0.9 + i * 1.7;
        hd.rotation.set(0.25 + 0.08 * Math.sin(ph * 1.3), 0.5 * Math.sin(ph * 0.5 + i), 0.05 * Math.sin(ph));
        const talking = Math.floor(t * 0.8 + i * 0.37) % heads.length === i;
        mouth.scale.y = talking ? 1 + 2.5 * Math.abs(Math.sin(t * 11 + i)) : 1;
      });
    },
  };
  return set;
}
