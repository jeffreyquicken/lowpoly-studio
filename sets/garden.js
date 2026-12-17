// Back garden in the rain: brick row house, terrace, hedge, and Dirk's koterij.
// Param `koterij` (1..6): every level adds another self-built extension. Param `split` (0/1): the front is painted half white, half brown (the Belgian compromise). Beat `bird-plank`: a bird lands, a plank falls. Beat `bird-flag` (needs koterij >= 5): a bird lands on the Belgian flag, its weight slides the flag down the pole to the roof.
// Param `spain` (0/1): a small Spanish flag on the level-3 roof, left of the tower (needs koterij 6), flapping.
// Param `wrapped` (0/1): the original shed is gift-wrapped: red ribbon around it and a big bow on the front (year-end 'Wrapped' carousel).
// Param `cuprack` (0/1): a wooden rack in front of the koterij with 32 market mugs (ep 018), shot `cuprack`. Beat `bird-cup`: a bird lands on the rack, the top-right mug falls.
// Param `veranda` (0/1): a brand-new white PVC glass veranda on the left of the shed, protective film still on, price sticker (ep 022). Shot `veranda`; anchor `look` (someone staring at the koterij, back three-quarters to the camera).
// Param `koterij` 7 (ep 019): a koterij for the koterij, a small plank shed on the block extension's flat roof with a window (anchor `roof-shed`: Dirk inside, looking out; shots `roof-shed`, `sill`; beat `beer-sill`: Dirk's beer glass is put down on its windowsill from off-screen).
// Param `armchair` (0/1): the shed door stands open and Dirk's brown armchair sits in the doorway (anchor `armchair`, sit). Anchors `door` (Dirk filling the doorway) + `visitor` (next to him, turned to him), shot `door`.
// Param `sheep` (0/1): a black sheep on the grass in front of the koterij. Beat `sheep-look`: it turns its head to the camera. Shot `sheep`.
import * as THREE from 'three';
import { smooth, hash } from '../engine/kit.js';

export const meta = {
  name: 'garden',
  anchors: ['stand', 'by-koterij', 'look', 'door', 'visitor', 'armchair', 'roof-shed'],
  shots: ['wide', 'koterij', 'pan-koterij', 'sheep', 'cuprack', 'veranda', 'door', 'roof-shed', 'sill'],
  beats: ['bird-plank', 'sheep-look', 'bird-flag', 'bird-cup', 'beer-sill'],
  params: ['koterij', 'split', 'sheep', 'spain', 'wrapped', 'cuprack', 'veranda', 'armchair'],
};

export function build(kit) {
  const { add, box, cyl, tex, texMat, group, DEG } = kit;
  const G = new THREE.Group();
  const A = (geo, m, p, r, s, parent = G) => add(geo, m, p, r, s, parent);

  const grassTex = tex(32, 32, (g, w, h, rand) => {
    g.fillStyle = '#5d7d3c'; g.fillRect(0, 0, 32, 32);
    for (let i = 0; i < 60; i++) { g.fillStyle = rand() < 0.5 ? '#4e6c32' : '#6b8c46'; g.fillRect(rand() * 32 | 0, rand() * 32 | 0, 1, 2); }
  }, [14, 12]);
  const brickTex = tex(32, 32, (g) => {
    g.fillStyle = '#8f8a82'; g.fillRect(0, 0, 32, 32);
    for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) { g.fillStyle = (r + c) % 3 ? '#9c4a32' : '#8a3f2b'; g.fillRect(c * 16 + (r % 2) * 8 + 1, r * 8 + 1, 14, 6); }
  }, [10, 8]);
  const tileTex = tex(32, 32, (g) => { g.fillStyle = '#9b9890'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#86837c'; g.fillRect(0, 15, 32, 2); g.fillRect(15, 0, 2, 32); }, [8, 3]);
  const plankTex = (base, dark) => tex(32, 32, (g) => { g.fillStyle = base; g.fillRect(0, 0, 32, 32); g.fillStyle = dark; for (let x = 0; x < 32; x += 8) g.fillRect(x, 0, 1, 32); }, [3, 2]);
  const blockTex = tex(32, 32, (g) => { g.fillStyle = '#a8a59d'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#8b8880'; for (let y = 0; y < 32; y += 10) g.fillRect(0, y, 32, 1); for (let y = 0; y < 32; y += 10) for (let x = (y / 10 % 2) * 8; x < 32; x += 16) g.fillRect(x, y, 1, 10); }, [3, 2]);
  const corrTex = tex(16, 16, (g) => { g.fillStyle = '#5f8a6a'; g.fillRect(0, 0, 16, 16); g.fillStyle = '#4c7357'; for (let x = 0; x < 16; x += 4) g.fillRect(x, 0, 2, 16); }, [6, 3]);

  // ground, terrace, house
  A(new THREE.PlaneGeometry(14, 12), texMat(grassTex), [0, 0, 1], [-90 * DEG, 0, 0]);
  A(new THREE.PlaneGeometry(8, 2.2), texMat(tileTex), [-0.5, 0.005, -2.0], [-90 * DEG, 0, 0]);
  for (const [x, z, r] of [[-1.1, 0.8, 0.35], [0.9, 1.6, 0.25], [-0.2, -1.5, 0.3]]) A(cyl(r, r, 0.01, 9), new THREE.MeshLambertMaterial({ color: '#4a5560', flatShading: true }), [x, 0.012, z]);
  A(box(9, 5.5, 0.3), texMat(brickTex), [-1.0, 2.75, -3.2]);
  A(box(0.95, 2.1, 0.08), '#e9e3d6', [-2.2, 1.05, -3.03]);                      // back door
  A(box(0.8, 1.95, 0.05), '#6a3b2a', [-2.2, 1.0, -2.99]);
  A(new THREE.PlaneGeometry(1.2, 1.0), new THREE.MeshBasicMaterial({ color: '#f3cd7f' }), [-0.4, 1.6, -3.04]);   // lit kitchen window
  for (const [x, y, w, h] of [[0, 0.5, 1.3, 0.07], [0, -0.5, 1.3, 0.07], [-0.62, 0, 0.07, 1.0], [0.62, 0, 0.07, 1.0], [0, 0, 0.05, 1.0]]) A(box(w, h, 0.06), '#f0ece2', [-0.4 + x, 1.6 + y, -3.02]);
  A(box(9.2, 0.12, 0.2), '#5a5a5a', [-1.0, 5.4, -3.0]);                          // gutter
  A(box(0.08, 5.3, 0.08), '#5a5a5a', [-4.6, 2.7, -2.95]);
  // hedge + fence
  A(box(0.7, 1.7, 7), '#355a2a', [-4.4, 0.85, 0.2]);
  for (let i = 0; i < 9; i++) A(box(0.9, 1.6, 0.05), i % 2 ? '#7a5a3a' : '#6f5134', [5.0, 0.8, -2.6 + i * 0.92], [0, 90 * DEG, 0]);
  // plastic garden chair
  const ch = group(G, [-1.8, 0, -1.4], [0, 25 * DEG, 0]);
  A(box(0.48, 0.04, 0.45), '#f2f2ee', [0, 0.42, 0], undefined, undefined, ch); A(box(0.48, 0.42, 0.04), '#f2f2ee', [0, 0.68, -0.22], [-0.15, 0, 0], undefined, ch);
  for (const [a, b] of [[-0.21, -0.19], [0.21, -0.19], [-0.21, 0.19], [0.21, 0.19]]) A(box(0.04, 0.42, 0.04), '#e4e4df', [a, 0.21, b], undefined, undefined, ch);

  // ---------------------------------------------------------------- the koterij (stacked extensions)
  const K = group(G, [2.6, 0, -2.2]);
  const levels = [];
  const lvl = () => { const g = group(K); levels.push(g); return g; };
  const L1 = lvl();                                   // 1: the original shed, cream planks, green corrugated roof
  A(box(2.2, 2.1, 1.9), texMat(plankTex('#e2d6b4', '#bfb293')), [0, 1.05, 0], undefined, undefined, L1);
  A(box(2.5, 0.06, 2.3), texMat(corrTex), [0, 2.2, 0.05], [0.12, 0, 0], undefined, L1);
  const door = A(box(0.8, 1.8, 0.05), '#6b4a30', [-0.45, 0.9, 0.96], undefined, undefined, L1);
  A(box(0.05, 0.05, 0.05), '#d8c060', [-0.15, 0.95, 0.99], undefined, undefined, L1);
  A(box(0.55, 0.45, 0.05), '#a9c2d4', [0.55, 1.35, 0.96], undefined, undefined, L1);
  const plank = A(box(2.3, 0.12, 0.04), '#c9b98e', [0, 2.06, 1.0], undefined, undefined, L1);   // fascia plank (falls in the beat)
  // split paint job: left half white, right half brown (front of the shed, its left side, front of the block extension)
  const paint = group(K);
  const whiteM = texMat(plankTex('#f6f4ee', '#dcd8cc')), brownM = texMat(plankTex('#6e4a2e', '#563a23'));
  A(new THREE.PlaneGeometry(1.1, 2.1), whiteM, [-0.55, 1.05, 0.953], undefined, undefined, paint);
  A(new THREE.PlaneGeometry(1.1, 2.1), brownM, [0.55, 1.05, 0.953], undefined, undefined, paint);
  A(new THREE.PlaneGeometry(1.9, 2.1), whiteM, [-1.103, 1.05, 0], [0, -90 * DEG, 0], undefined, paint);
  A(new THREE.PlaneGeometry(1.3, 1.8), brownM, [1.75, 0.9, 0.903], undefined, undefined, paint);
  A(box(0.03, 2.1, 0.01), '#2b2b2b', [0, 1.05, 0.956], undefined, undefined, paint);   // the border
  A(box(0.8, 1.8, 0.01), '#f2f0e8', [-0.45, 0.9, 0.99], undefined, undefined, paint);   // the door is on the white side
  // gift ribbon (param wrapped): a horizontal band around the shed, a vertical one between door and window, a bow where they cross
  const ribbon = group(K);
  const RED = '#d0202e', RED2 = '#a8141f';
  A(box(2.26, 0.22, 1.96), RED, [0, 1.25, 0], undefined, undefined, ribbon);
  A(box(0.22, 2.16, 1.96), RED, [0.1, 1.06, 0], undefined, undefined, ribbon);
  const bow = group(ribbon, [0.1, 1.25, 1.02]);
  for (const s of [-1, 1]) {
    A(new THREE.ConeGeometry(0.26, 0.5, 5), s < 0 ? RED : RED2, [s * 0.27, 0.06, 0], [0, 0, s * 80 * DEG], [1, 1, 0.45], bow);   // loops
    A(box(0.12, 0.55, 0.03), RED2, [s * 0.12, -0.32, 0.01], [0, 0, s * 0.35], undefined, bow);                               // tails
  }
  A(box(0.16, 0.16, 0.12), RED2, [0, 0, 0.02], undefined, undefined, bow);                                                    // knot
  const L2 = lvl();                                   // 2: grey block side extension, flat roof
  A(box(1.3, 1.8, 1.6), texMat(blockTex), [1.75, 0.9, 0.1], undefined, undefined, L2);
  A(box(1.45, 0.06, 1.75), '#3d3d3d', [1.75, 1.83, 0.1], undefined, undefined, L2);
  A(box(0.4, 0.35, 0.05), '#a9c2d4', [1.75, 1.2, 0.91], undefined, undefined, L2);
  const L3 = lvl();                                   // 3: second floor in dark wood, slightly crooked
  A(box(1.4, 1.0, 1.4), texMat(plankTex('#7a5636', '#5f4128')), [-0.2, 2.75, -0.1], [0, 0.04, 0.02], undefined, L3);
  A(box(1.6, 0.06, 1.6), '#8a3f2b', [-0.2, 3.3, -0.1], [0.1, 0.04, 0.02], undefined, L3);
  A(box(0.35, 0.35, 0.04), '#a9c2d4', [-0.2, 2.8, 0.62], undefined, undefined, L3);
  const L4 = lvl();                                   // 4: veranda with a see-through roof on four posts
  for (const x of [-1.0, 0.9]) A(box(0.08, 2.0, 0.08), '#e9e3d6', [x, 1.0, 2.0], undefined, undefined, L4);
  A(box(2.3, 0.04, 1.2), new THREE.MeshLambertMaterial({ color: '#cfe0e6', transparent: true, opacity: 0.55 }), [0, 2.02, 1.45], [-0.08, 0, 0], undefined, L4);
  const L5 = lvl();                                   // 5: satellite dish + stove pipe + Belgian flag
  A(new THREE.SphereGeometry(0.28, 8, 4, 0, Math.PI * 2, 0, Math.PI * 0.35), new THREE.MeshLambertMaterial({ color: '#e6e6e6', flatShading: true, side: THREE.DoubleSide }), [1.75, 2.15, 0.6], [1.2, 0, 0.4], undefined, L5);
  A(cyl(0.07, 0.07, 0.9, 7), '#3a3a3a', [-0.75, 3.55, -0.3], undefined, undefined, L5);
  A(cyl(0.015, 0.015, 1.2, 4), '#ddd', [0.4, 3.9, -0.3], undefined, undefined, L5);
  const flag = group(L5);                             // Belgian flag (slides down in the bird-flag beat)
  ['#111', '#f2c618', '#d8232a'].forEach((c, i) => A(box(0.14, 0.3, 0.01), c, [0.48 + i * 0.14, 4.32, -0.3], undefined, undefined, flag));
  const L6 = lvl();                                   // 6: a little tower. Of course.
  A(box(0.7, 0.9, 0.7), texMat(plankTex('#e2d6b4', '#bfb293')), [-0.2, 3.8, -0.1], undefined, undefined, L6);
  A(new THREE.ConeGeometry(0.6, 0.6, 4), '#8a3f2b', [-0.2, 4.55, -0.1], [0, 45 * DEG, 0], undefined, L6);

  // brand-new veranda (param veranda): white PVC frame, glass walls and sloped glass roof against the shed's left side,
  // blue protective film still on one pane, a yellow price sticker. Clean and square next to everything else.
  const veranda = group(K, [-1.85, 0, 0.1]);
  const PVC = '#fbfbf8', GLASS = new THREE.MeshLambertMaterial({ color: '#cfe6f0', transparent: true, opacity: 0.4, side: THREE.DoubleSide });
  const VW = 1.4, VD = 1.7, VH = 2.0;
  A(box(VW + 0.06, 0.08, VD + 0.06), '#d8d6d0', [0, 0.04, 0], undefined, undefined, veranda);                 // concrete base
  for (const [x, z] of [[-VW / 2, -VD / 2], [-VW / 2, VD / 2], [VW / 2, VD / 2], [0, VD / 2], [-VW / 2, 0]]) A(box(0.07, VH, 0.07), PVC, [x, VH / 2, z], undefined, undefined, veranda);
  for (const y of [0.1, 0.9, VH]) { A(box(VW, 0.06, 0.07), PVC, [0, y, VD / 2], undefined, undefined, veranda); A(box(0.07, 0.06, VD), PVC, [-VW / 2, y, 0], undefined, undefined, veranda); }
  A(new THREE.PlaneGeometry(VW, VH - 0.1), GLASS, [0, VH / 2 + 0.05, VD / 2], undefined, undefined, veranda);
  A(new THREE.PlaneGeometry(VD, VH - 0.1), GLASS, [-VW / 2, VH / 2 + 0.05, 0], [0, 90 * DEG, 0], undefined, veranda);
  const roof = group(veranda, [0, VH + 0.18, 0], [0, 0, -0.22]);                                              // slopes down to the left
  A(box(VW + 0.25, 0.03, VD + 0.15), GLASS, [0, 0, 0], undefined, undefined, roof);
  for (const z of [-VD / 2, 0, VD / 2]) A(box(VW + 0.25, 0.06, 0.06), PVC, [0, 0.02, z], undefined, undefined, roof);
  A(box(0.6, 0.85, 0.005), new THREE.MeshLambertMaterial({ color: '#8fc3e8', transparent: true, opacity: 0.55 }), [0.32, 1.42, VD / 2 + 0.04], [0, 0, 0.02], undefined, veranda);   // protective film
  A(box(0.18, 0.12, 0.006), '#f2d21c', [-0.38, 1.5, VD / 2 + 0.045], [0, 0, -0.1], undefined, veranda);       // price sticker
  A(box(0.12, 0.025, 0.007), '#c0392b', [-0.38, 1.5, VD / 2 + 0.05], [0, 0, -0.1], undefined, veranda);
  A(box(0.03, 0.15, 0.04), '#c9c9c4', [0.55, 1.0, VD / 2 + 0.05], undefined, undefined, veranda);                // door handle
  A(box(0.45, 0.42, 0.45), '#eceae4', [-0.25, 0.29, -0.2], undefined, undefined, veranda);                       // a white garden chair, inside
  A(box(0.45, 0.4, 0.05), '#eceae4', [-0.25, 0.65, -0.42], undefined, undefined, veranda);

  // open door + armchair (param armchair): dark doorway, the door swung open to the left, Dirk's brown armchair in front of it
  const open = group(K);
  A(box(0.78, 1.78, 0.02), '#241a12', [-0.45, 0.9, 0.955], undefined, undefined, open);
  A(box(0.05, 1.8, 0.8), '#6b4a30', [-0.86, 0.9, 1.37], undefined, undefined, open);
  const chairA = group(open, [-0.45, 0, 1.5]);
  const LEATHER = '#6a3a22', LEATHER2 = '#58301b';
  A(box(0.8, 0.42, 0.72), LEATHER, [0, 0.21, 0], undefined, undefined, chairA);
  A(box(0.8, 0.75, 0.2), LEATHER2, [0, 0.72, -0.28], [-0.12, 0, 0], undefined, chairA);
  for (const x of [-0.4, 0.4]) A(box(0.14, 0.26, 0.72), LEATHER2, [x, 0.52, 0], undefined, undefined, chairA);
  A(box(0.62, 0.08, 0.55), '#7a4528', [0, 0.45, 0.05], undefined, undefined, chairA);   // cushion
  // level 7 (koterij 7): a koterij for the koterij on the flat roof of the block extension, window at Dirk's head height
  const L7 = lvl();
  const RS = [1.75, 1.86, -0.25];
  const shedM = texMat(plankTex('#9c7b52', '#7a5d3c'));
  const S7 = (w, h, d, p) => A(box(w, h, d), shedM, [RS[0] + p[0], RS[1] + p[1], RS[2] + p[2]], undefined, undefined, L7);
  S7(1.2, 1.95, 0.06, [0, 0.975, -0.5]);
  for (const x of [-0.6, 0.6]) S7(0.06, 1.95, 1.0, [x, 0.975, 0]);
  S7(1.2, 1.2, 0.06, [0, 0.6, 0.5]);
  S7(1.2, 0.25, 0.06, [0, 1.825, 0.5]);
  for (const x of [-0.45, 0.45]) S7(0.3, 0.6, 0.06, [x, 1.5, 0.5]);
  A(box(0.8, 0.04, 0.16), '#c9b98e', [RS[0], RS[1] + 1.21, RS[2] + 0.56], undefined, undefined, L7);   // windowsill
  A(box(1.45, 0.05, 1.3), texMat(corrTex), [RS[0], RS[1] + 2.0, RS[2]], [0.1, 0, 0], undefined, L7);
  const SILL = [2.6 + RS[0], RS[1] + 1.23, -2.2 + RS[2] + 0.56];   // set coords of the sill top
  // Dirk's beer glass for the beer-sill beat (same glass as in the kitchen: amber tulip glass with a foam head)
  const beer = group(G);
  const tulip = [[0, 0], [0.035, 0], [0.035, 0.01], [0.012, 0.02], [0.01, 0.08], [0.045, 0.12], [0.05, 0.17], [0.04, 0.22]].map(([x, y]) => new THREE.Vector2(x, y));
  A(new THREE.LatheGeometry(tulip, 8), new THREE.MeshLambertMaterial({ color: '#e0a33a', flatShading: true, transparent: true, opacity: 0.9 }), [0, 0, 0], undefined, undefined, beer);
  A(cyl(0.042, 0.04, 0.045, 8), '#fbf6ea', [0, 0.215, 0], undefined, undefined, beer);   // foam

  // Spanish flag on the tower (param spain): pole + red-yellow-red cloth that flaps
  const spain = group(G, [1.85, 3.3, -1.65]);   // front-left corner of the level-3 roof, left of the tower
  A(cyl(0.012, 0.012, 0.75, 4), '#ddd', [0, 0.37, 0], undefined, undefined, spain);
  const cloth = group(spain, [0, 0.62, 0]);
  [['#c60b1e', 0.07], ['#ffc400', 0.0], ['#c60b1e', -0.07]].forEach(([c, y], i) => A(box(0.42, i === 1 ? 0.09 : 0.05, 0.01), c, [-0.22, y, 0], undefined, undefined, cloth));
  // bird (for the bird-plank beat)
  const bird = group(G);
  A(new THREE.IcosahedronGeometry(0.09, 0), '#3a3a3a', [0, 0, 0], undefined, [1.3, 1, 1], bird);
  A(new THREE.IcosahedronGeometry(0.055, 0), '#2a2a2a', [0.1, 0.07, 0], undefined, undefined, bird);
  A(new THREE.ConeGeometry(0.02, 0.06, 4), '#e0a020', [0.16, 0.06, 0], [0, 0, -90 * DEG], undefined, bird);
  const wings = [-1, 1].map(s => A(box(0.14, 0.01, 0.1), '#444', [0, 0.02, s * 0.07], undefined, undefined, bird));

  // black sheep (param sheep): fluffy black body, dark face, white eyes that end up looking into the camera
  const sheep = group(G, [2.35, 0, 2.6], [0, -60 * DEG, 0]);
  const wool = group(sheep, [0, -0.12, 0]);
  const WOOL = '#262428', WOOL2 = '#1c1a1e';
  for (const [x, y, z, r] of [[0, 0.55, 0, 0.26], [0.2, 0.57, 0.05, 0.2], [-0.2, 0.56, -0.03, 0.21], [0.05, 0.7, 0.08, 0.17], [-0.08, 0.68, -0.1, 0.17], [0.1, 0.5, -0.12, 0.17], [-0.1, 0.48, 0.12, 0.17]])
    A(new THREE.IcosahedronGeometry(r, 0), (x + z) > 0 ? WOOL : WOOL2, [x, y, z], [x * 3, z * 3, 0], undefined, wool);
  for (const [x, z] of [[0.18, 0.1], [0.18, -0.1], [-0.18, 0.1], [-0.18, -0.1]]) A(box(0.06, 0.24, 0.06), '#141214', [x, 0.12, z], undefined, undefined, sheep);
  const sheepHead = group(sheep, [0.34, 0.58, 0]);
  A(new THREE.IcosahedronGeometry(0.13, 0), '#1a181a', [0.07, 0, 0], undefined, [1.25, 0.85, 0.8], sheepHead);       // face
  A(new THREE.IcosahedronGeometry(0.1, 0), WOOL, [-0.02, 0.09, 0], undefined, [1, 0.7, 1.1], sheepHead);              // wool tuft
  for (const sz of [-1, 1]) {
    A(box(0.12, 0.03, 0.06), '#1a181a', [-0.02, 0.02, sz * 0.13], [0, 0, -0.3], undefined, sheepHead);                 // ears
    A(box(0.012, 0.035, 0.035), '#f2efe6', [0.15, 0.04, sz * 0.05], undefined, undefined, sheepHead);                    // eyes
    A(box(0.014, 0.016, 0.016), '#000', [0.157, 0.035, sz * 0.05], undefined, undefined, sheepHead);                     // pupils
  }

  // cup rack (param cuprack): 4 shelves x 8 market mugs, one colour per year; the top-right one falls in the bird-cup beat
  const MUG = ['#b3262a', '#2f6b3e', '#2c4f8a', '#f1ece0', '#d8a21c', '#6e4766', '#1f1f24', '#c75a2a'];
  const rack = group(G, [0.7, 0, 0.2], [0, -6 * DEG, 0]);   // free-standing on the grass, koterij behind it on the right
  for (const x of [-0.5, 0.5]) A(box(0.05, 1.5, 0.3), '#7a5a3a', [x, 0.75, 0], undefined, undefined, rack);
  const rackMugs = [];
  for (let r = 0; r < 4; r++) {
    A(box(1.05, 0.035, 0.3), '#8a6a48', [0, 0.32 + r * 0.36, 0], undefined, undefined, rack);
    for (let c = 0; c < 8; c++) {
      const g = group(rack, [-0.41 + c * 0.117, 0.34 + r * 0.36, 0.02], [0, -0.5 + hash(r * 8 + c, 9) * 0.6, 0]);
      const col = MUG[(r * 8 + c) % MUG.length];
      A(cyl(0.042, 0.037, 0.1, 8), col, [0, 0.05, 0], undefined, undefined, g);
      A(new THREE.TorusGeometry(0.026, 0.008, 4, 8), col, [0.052, 0.052, 0], undefined, undefined, g);
      rackMugs.push(g);
    }
  }
  const lastMug = rackMugs[31], LM0 = lastMug.position.clone(), LR0 = lastMug.rotation.clone();

  // rain: deterministic streaks around the camera area
  const N = 700, rainPos = new Float32Array(N * 6), seeds = [];
  for (let i = 0; i < N; i++) seeds.push([hash(i, 3) * 10 - 4, hash(i, 5) * 6, hash(i, 7) * 9 - 3]);
  const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#c9d3dc', transparent: true, opacity: 0.55 }));
  rain.frustumCulled = false; G.add(rain);

  // lights: grey overcast day
  G.add(new THREE.HemisphereLight('#d6dde4', '#6c7a58', 1.5));
  const sun = new THREE.DirectionalLight('#e8eef2', 1.1); sun.position.set(-3, 7, 5); sun.target.position.set(1, 0, -1);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); sun.shadow.bias = -0.0008;
  G.add(sun, sun.target);
  G.fog = null;

  const ROOF = [2.6 + 0.2, 2.32, -2.2 + 0.9];   // bird landing spot on the shed roof edge (set coords)
  const FLAG = [2.6 + 0.62, 4.47 + 0.08, -2.2 - 0.3];   // bird landing spot on the top edge of the Belgian flag (set coords)
  return {
    group: G, bg: '#9aa6b0', fog: ['#9aa6b0', 6, 22],
    anchors: {
      stand: { pos: [0.2, 0, 0.6], ry: 0, stance: 'stand' },
      'by-koterij': { pos: [1.2, 0, 0.3], ry: -12 * DEG, stance: 'stand' },
      look: { pos: [-0.2, 0, 1.4], ry: 150 * DEG, stance: 'stand' },   // staring at the koterij / veranda, back three-quarters to the camera
      door: { pos: [2.15, 0, -0.95], ry: 0, stance: 'stand' },              // Dirk filling the shed doorway
      visitor: { pos: [3.05, 0, -0.6], ry: -70 * DEG, stance: 'stand' },     // next to the door, turned to whoever is at `door`
      armchair: { pos: [2.15, 0, -0.65], ry: 0, stance: 'sit' },             // in the armchair in the doorway (param armchair)
      'roof-shed': { pos: [4.35, 1.5, -2.25], ry: 0, stance: 'stand' },     // inside the level-7 roof shed, face in the window (koterij 7)
    },
    shots: {
      wide: { pos: [0.6, 1.7, 6.4], look: [1.0, 1.4, -1.5], fov: 55 },
      koterij: { pos: [1.2, 1.7, 6.2], look: [2.8, 1.9, -2.0], fov: 44 },
      sheep: { pos: [1.9, 1.2, 5.6], look: [2.6, 1.4, -0.6], fov: 52 },   // the black sheep, koterij behind it
      door: { pos: [2.3, 1.45, 3.3], look: [2.55, 1.15, -0.8], fov: 52 },     // the shed door: Dirk in the doorway + visitor
      'roof-shed': { pos: [3.2, 2.5, 6.8], look: [3.7, 2.5, -2.2], fov: 50 }, // whole koterij incl. the level-7 roof shed
      sill: { pos: [4.25, 3.4, -0.55], look: [4.3, 3.25, -1.9], fov: 42 },    // the roof shed's window and sill (Dirk's face in it)
      veranda: { pos: [-0.4, 1.8, 5.6], look: [1.3, 1.5, -1.8], fov: 50 },   // the new veranda + the koterij, `look` in the foreground
      cuprack: { pos: [0.95, 1.25, 3.5], look: [0.8, 1.05, -0.5], fov: 46 },   // the mug rack, koterij behind it
      'pan-koterij': { over: 0.55, from: { pos: [-1.2, 1.6, 4.2], look: [-1.5, 1.4, -2.5], fov: 48 }, to: { pos: [1.2, 1.6, 4.8], look: [2.4, 1.8, -2.0], fov: 52 } },
    },
    update(t, params, beat) {
      const n = Math.max(1, Math.min(7, Math.round(params.koterij ?? 1)));
      levels.forEach((g, i) => { g.visible = i < n; });
      paint.visible = (params.split ?? 0) >= 1; paint.children[3].visible = n >= 2;
      sheep.visible = (params.sheep ?? 0) >= 1;
      rack.visible = (params.cuprack ?? 0) >= 1;
      veranda.visible = (params.veranda ?? 0) >= 1;
      const arm = (params.armchair ?? 0) >= 1; open.visible = arm; door.visible = !arm;
      // beat beer-sill: Dirk's beer glass comes in from the left, low (0.3..0.9 s) and is put down on the sill, settles
      const cv = beat?.name === 'beer-sill' ? beat.t : null;
      beer.visible = cv !== null && cv > 0.3;
      if (beer.visible) {
        const f = smooth(Math.min(1, (cv - 0.3) / 0.6));
        beer.position.set(SILL[0] - 0.25 - (1 - f) * 0.9, SILL[1] + (1 - f) * -0.25 + Math.sin(f * Math.PI) * 0.12, SILL[2]);
        beer.rotation.set(0, 0, (1 - f) * -0.25);
      }
      ribbon.visible = (params.wrapped ?? 0) >= 1;
      spain.visible = (params.spain ?? 0) >= 1 && n >= 6;
      cloth.rotation.y = 0.25 * Math.sin(t * 5.5) - 0.3; cloth.rotation.z = 0.04 * Math.sin(t * 7.1);
      // beat sheep-look: grazing (head down), then the head comes up and turns to the camera (0.4..1.2 s); otherwise it looks ahead
      const st = beat?.name === 'sheep-look' ? beat.t : null;
      const k = st === null ? 0 : smooth(Math.min(1, Math.max(0, (st - 0.4) / 0.8)));
      sheepHead.rotation.set(0, -1.05 * k, (st === null ? 0 : -0.55 * (1 - k)) + 0.02 * Math.sin(t * 2));
      for (let i = 0; i < N; i++) {                                   // rain falls 7 m/s, wraps every 6 m
        const [x, y0, z] = seeds[i], y = ((y0 - t * 7) % 6 + 6) % 6;
        rainPos.set([x, y, z, x - 0.02, y + 0.25, z], i * 6);
      }
      rainGeo.attributes.position.needsUpdate = true;
      // beat bird-flag: bird flies in (0..1.2 s), lands on the flag, a short wobble, then the flag slides down the pole to the roof with the bird on it (1.6..2.4 s)
      const ft = beat?.name === 'bird-flag' ? beat.t : null;
      flag.position.y = 0;
      if (ft !== null && ft > 0) {
        const f = smooth(Math.min(1, ft / 1.2));
        const wobble = ft > 1.2 && ft < 1.6 ? -0.03 * Math.sin((ft - 1.2) * 30) * (1.6 - ft) : 0;
        const drop = ft > 1.6 ? -0.68 * smooth(Math.min(1, (ft - 1.6) / 0.8)) : 0;
        flag.position.y = wobble + drop;
        bird.position.set(FLAG[0] + (1 - f) * 3.5, FLAG[1] + (1 - f) * 1.2 + Math.sin(f * Math.PI) * 0.3 + flag.position.y, FLAG[2]);
        bird.rotation.y = Math.PI;
        const flap = ft < 1.2 ? Math.sin(ft * 40) * 0.8 : (ft > 1.6 && ft < 1.75 ? 0.6 : 0);
        wings.forEach((w, i) => { w.rotation.x = (i ? 1 : -1) * flap; });
      }
      // beat: bird flies in (0..1.2 s), lands, then the plank falls (1.6..2.4 s)
      const bt = beat?.name === 'bird-plank' ? beat.t : null;
      // beat bird-cup: bird flies in (0..1.2 s), lands on the top-right mug's shelf edge, the mug tips and falls to the grass (1.6..2.2 s)
      const ct = beat?.name === 'bird-cup' ? beat.t : null;
      lastMug.position.copy(LM0); lastMug.rotation.copy(LR0);
      if (ct !== null && ct > 0) {
        const f = smooth(Math.min(1, ct / 1.2));
        const land = rack.localToWorld(new THREE.Vector3(0.36, 1.48, 0.02)).sub(G.position);
        bird.position.set(land.x + (1 - f) * 3.5, land.y + (1 - f) * 1.6 + Math.sin(f * Math.PI) * 0.3, land.z);
        bird.rotation.y = Math.PI;
        const flap = ct < 1.2 ? Math.sin(ct * 40) * 0.8 : (ct > 1.4 && ct < 1.55 ? 0.6 : 0);
        wings.forEach((w, i) => { w.rotation.x = (i ? 1 : -1) * flap; });
        if (ct > 1.6) {
          const p = Math.min(1, (ct - 1.6) / 0.55);
          lastMug.position.set(LM0.x + 0.12 * p, LM0.y - 1.4 * p * p, LM0.z + 0.25 * p);
          lastMug.rotation.set(LR0.x + 1.6 * p, LR0.y, LR0.z - 2.2 * p);
        }
      }
      bird.visible = (bt !== null && bt > 0) || (ft !== null && ft > 0) || (ct !== null && ct > 0);
      plank.position.set(0, 2.06, 1.0); plank.rotation.set(0, 0, 0);
      if (bt !== null && bt > 0) {
        const f = smooth(bt / 1.2);
        bird.position.set(ROOF[0] + (1 - f) * 3.5, ROOF[1] + (1 - f) * 1.8 + Math.sin(f * Math.PI) * 0.3, ROOF[2]);
        bird.rotation.y = Math.PI;
        const flap = bt < 1.2 ? Math.sin(bt * 40) * 0.8 : (bt > 1.4 && bt < 1.55 ? 0.6 : 0);
        wings.forEach((w, i) => { w.rotation.x = (i ? 1 : -1) * flap; });
        if (bt > 1.6) {
          const p = Math.min(1, (bt - 1.6) / 0.6);
          plank.position.set(0.3 * p, 2.06 - 2.0 * p * p, 1.0 + 0.35 * p);
          plank.rotation.set(0.4 * p, 0, -1.2 * p * p);
        }
      }
    },
  };
}
