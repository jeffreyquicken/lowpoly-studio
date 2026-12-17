// Kitchen: 70s brown tiles, rain on the window, deep fryer, gingham oilcloth, warm pendant lamp.
// Param `border` (0/1): a language border taped across the table (French left, Flemish right) with salt on the line,
// pepper and mayonnaise on either side, and a third chair at the left end (anchor `seat-left`). Param `salt` (default 1): 0 = the salt is gone.
// Param `stew` (0/1): stoofvlees dinner (pot, fries, Dirk's plate, steam); shot `stew`.
// Param `xmas` (0/1): a Christmas tree in the front-left corner with a star and a string of lights; beat `lights-out` (the lights flicker and go out, ~1.2 s). Shots `speech` (Dirk at `stand` by the tree + the table) and `tree` (Dirk + tree, closer).
// Param `salts` (0..4): Kevin's compromise replaces the salt: 1 Flemish, 2 + French, 3 + Brussels (on the tape), 4 + a tiny German one. Shot `salts`: static close-up of them.
import * as THREE from 'three';
import { hash } from '../engine/kit.js';

export const meta = {
  name: 'kitchen',
  anchors: ['seat', 'seat-side', 'seat-left', 'stand', 'counter', 'window'],
  shots: ['wide', 'table', 'banner', 'dinner', 'border', 'salts', 'marleen', 'stew', 'speech', 'tree'],
  params: ['border', 'salt', 'salts', 'stew', 'xmas'],
  beats: ['lights-out'],
};

export function build(kit) {
  const { add, box, cyl, tex, texMat, group, DEG } = kit;
  const G = new THREE.Group();
  const A = (geo, m, p, r, s, parent = G) => add(geo, m, p, r, s, parent);

  // textures
  const floorTex = tex(64, 64, (g) => {
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? '#b5654a' : '#c98a62'; g.fillRect(x * 32, y * 32, 32, 32); }
    g.strokeStyle = '#6e3c2c'; g.lineWidth = 2; g.strokeRect(0, 0, 64, 64); g.beginPath(); g.moveTo(32, 0); g.lineTo(32, 64); g.moveTo(0, 32); g.lineTo(64, 32); g.stroke();
  }, [6, 5]);
  const tileTex = tex(32, 32, (g) => {
    g.fillStyle = '#7a5236'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#8c6242'; g.fillRect(2, 2, 28, 28);
    g.fillStyle = '#a07450'; g.fillRect(8, 8, 16, 16); g.fillStyle = '#5a3a26'; g.fillRect(0, 31, 32, 1); g.fillRect(31, 0, 1, 32);
  }, [14, 3]);
  const paperTex = tex(32, 32, (g) => {
    g.fillStyle = '#d9c9a3'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#c7b48a';
    for (const [x, y] of [[4, 4], [20, 12], [10, 22], [26, 28]]) { g.fillRect(x, y, 3, 3); g.fillRect(x + 1, y - 1, 1, 5); }
  }, [10, 4]);
  const clothTex = tex(32, 32, (g) => {
    g.fillStyle = '#f1ede0'; g.fillRect(0, 0, 32, 32); g.fillStyle = 'rgba(46,110,70,0.55)'; g.fillRect(0, 0, 16, 32); g.fillRect(0, 0, 32, 16);
  }, [5, 3]);
  const rainTex = tex(128, 192, (g, w, h, rand) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5d6f86'); gr.addColorStop(1, '#8a97a6'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#56473f' : '#6b4f43'; g.fillRect(i * 22, h * 0.58 - (i % 3) * 6, 22, h); }
    g.fillStyle = '#f2cf7a'; for (let i = 0; i < 6; i += 2) g.fillRect(i * 22 + 7, h * 0.7, 6, 8);
    g.strokeStyle = 'rgba(220,230,240,0.45)'; g.lineWidth = 1;
    for (let i = 0; i < 70; i++) { const x = rand() * w, y = rand() * h, l = 6 + rand() * 18; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y + l); g.stroke(); }
    g.fillStyle = 'rgba(235,240,245,0.7)'; for (let i = 0; i < 40; i++) g.fillRect(rand() * w, rand() * h, 2, 2 + (rand() * 3 | 0));
  });
  const newsTex = tex(32, 32, (g) => { g.fillStyle = '#ece8dc'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#222'; g.fillRect(2, 2, 28, 4); g.fillStyle = '#999'; for (let y = 9; y < 30; y += 3) { g.fillRect(2, y, 13, 1); g.fillRect(17, y, 13, 1); } });
  const calTex = tex(16, 24, (g) => { g.fillStyle = '#fafafa'; g.fillRect(0, 0, 16, 24); g.fillStyle = '#c0392b'; g.fillRect(0, 0, 16, 5); g.fillStyle = '#bbb'; for (let y = 7; y < 23; y += 3) for (let x = 1; x < 15; x += 3) g.fillRect(x, y, 2, 2); g.fillStyle = '#c0392b'; g.fillRect(10, 16, 2, 2); });
  const photoTex = tex(24, 18, (g) => { g.fillStyle = '#9fb6c7'; g.fillRect(0, 0, 24, 18); g.fillStyle = '#6f8f4e'; g.fillRect(0, 11, 24, 7); g.fillStyle = '#8a8a8a'; g.fillRect(0, 13, 24, 2); g.fillStyle = '#d8b000'; g.fillRect(10, 7, 3, 5); g.fillStyle = '#222'; g.fillRect(8, 12, 7, 1); g.fillRect(8, 12, 1, 2); g.fillRect(14, 12, 1, 2); });

  // room
  const RW = 4.6, RD = 4.2, RH = 2.6, BACK = -1.9;
  A(new THREE.PlaneGeometry(RW, RD), texMat(floorTex), [0, 0, 0.2], [-90 * DEG, 0, 0]);
  A(new THREE.PlaneGeometry(RW, 1.2), texMat(tileTex), [0, 0.6, BACK]);
  A(new THREE.PlaneGeometry(RW, RH - 1.2), texMat(paperTex), [0, 1.2 + (RH - 1.2) / 2, BACK]);
  A(box(RW, 0.05, 0.03), '#5a3a26', [0, 1.2, BACK + 0.02]);
  for (const sx of [-1, 1]) A(new THREE.PlaneGeometry(RD, RH), texMat(paperTex), [sx * RW / 2, RH / 2, 0.2], [0, -sx * 90 * DEG, 0]);
  A(new THREE.PlaneGeometry(RW, RD), '#e8dfcc', [0, RH, 0.2], [90 * DEG, 0, 0]);

  // window with rain
  const WX = -0.95, WY = 1.55, WW = 1.1, WH = 1.0;
  A(new THREE.PlaneGeometry(WW, WH), new THREE.MeshBasicMaterial({ map: rainTex }), [WX, WY, BACK + 0.01]);
  for (const [x, y, w, h] of [[0, WH / 2, WW + 0.1, 0.06], [0, -WH / 2, WW + 0.1, 0.06], [-WW / 2, 0, 0.06, WH], [WW / 2, 0, 0.06, WH], [0, 0, 0.04, WH], [0, 0.1, WW, 0.04]])
    A(box(w, h, 0.06), '#f0ece2', [WX + x, WY + y, BACK + 0.03]);
  A(box(WW + 0.3, 0.05, 0.2), '#f0ece2', [WX, WY - WH / 2 - 0.04, BACK + 0.1]);
  A(cyl(0.07, 0.05, 0.12, 7), '#b4553a', [WX - 0.3, WY - WH / 2 + 0.04, BACK + 0.1]);
  A(new THREE.IcosahedronGeometry(0.11, 0), '#4f7a3a', [WX - 0.3, WY - WH / 2 + 0.17, BACK + 0.1]);
  A(new THREE.PlaneGeometry(WW, 0.45), new THREE.MeshLambertMaterial({ color: '#f4f1ea', transparent: true, opacity: 0.75, side: THREE.DoubleSide }), [WX, WY - 0.25, BACK + 0.07]);

  // counter, cabinets, fryer
  const CX = 0.95;
  A(box(1.7, 0.85, 0.6), '#8a5a3a', [CX, 0.425, BACK + 0.3]);
  for (let i = 0; i < 3; i++) { A(box(0.52, 0.7, 0.02), '#9c6a46', [CX - 0.56 + i * 0.56, 0.42, BACK + 0.61]); A(box(0.12, 0.03, 0.03), '#d0c8b8', [CX - 0.56 + i * 0.56, 0.68, BACK + 0.63]); }
  A(box(1.74, 0.05, 0.64), '#d8d2c4', [CX, 0.875, BACK + 0.3]);
  A(box(1.6, 0.6, 0.35), '#8a5a3a', [CX, 2.05, BACK + 0.18]);
  for (let i = 0; i < 3; i++) A(box(0.5, 0.52, 0.02), '#9c6a46', [CX - 0.53 + i * 0.53, 2.05, BACK + 0.36]);
  const fry = group(G, [CX + 0.25, 0.9, BACK + 0.32]);
  A(box(0.36, 0.26, 0.3), '#c9cdd1', [0, 0.13, 0], undefined, undefined, fry);
  A(box(0.38, 0.04, 0.32), '#5d6266', [0, 0.27, 0], undefined, undefined, fry);
  A(box(0.05, 0.03, 0.2), '#2b2b2b', [0.12, 0.3, 0.14], [0.4, 0, 0], undefined, fry);
  A(box(0.06, 0.04, 0.02), '#d84a2b', [-0.1, 0.12, 0.16], undefined, undefined, fry);
  A(cyl(0.035, 0.04, 0.16, 6), '#f2e6b8', [CX - 0.25, 0.98, BACK + 0.3]); A(cyl(0.02, 0.02, 0.04, 6), '#d84a2b', [CX - 0.25, 1.08, BACK + 0.3]);
  A(box(0.3, 0.12, 0.14), '#c98d4e', [CX - 0.55, 0.96, BACK + 0.32]);

  // fridge + calendar, photo
  A(box(0.65, 1.75, 0.65), '#ecebe6', [RW / 2 - 0.4, 0.875, BACK + 0.9]);
  A(box(0.02, 0.4, 0.04), '#b8b8b2', [RW / 2 - 0.73, 1.25, BACK + 1.18]);
  A(new THREE.PlaneGeometry(0.22, 0.33), texMat(calTex), [RW / 2 - 0.735, 1.0, BACK + 0.85], [0, -90 * DEG, 0]);
  A(box(0.36, 0.28, 0.03), '#3a2a1e', [0.2, 1.75, BACK + 0.02]);
  A(new THREE.PlaneGeometry(0.3, 0.22), texMat(photoTex), [0.2, 1.75, BACK + 0.04]);

  // pendant lamp
  A(cyl(0.01, 0.01, 0.55, 4), '#222', [0, RH - 0.27, 0.3]);
  A(cyl(0.06, 0.28, 0.2, 8, true), new THREE.MeshLambertMaterial({ color: '#d9822b', flatShading: true, side: THREE.DoubleSide }), [0, RH - 0.62, 0.3]);
  A(new THREE.SphereGeometry(0.06, 6, 4), new THREE.MeshBasicMaterial({ color: '#fff1c4' }), [0, RH - 0.7, 0.3]);

  // table + chairs + things on the table
  const TY = 0.76, TZ = 0.3;
  A(box(1.4, 0.05, 0.9), texMat(clothTex), [0, TY, TZ]);
  A(box(1.42, 0.12, 0.92), texMat(clothTex), [0, TY - 0.07, TZ]);
  for (const [x, z] of [[-0.62, -0.08], [0.62, -0.08], [-0.62, 0.68], [0.62, 0.68]]) A(box(0.06, TY - 0.13, 0.06), '#6b4a30', [x, (TY - 0.13) / 2, TZ + z - 0.3]);
  const chair = (x, z, ry) => {
    const g = group(G, [x, 0, z], [0, ry, 0]);
    A(box(0.46, 0.05, 0.44), '#7d5636', [0, 0.47, 0], undefined, undefined, g);
    for (const [a, b] of [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]]) A(box(0.04, 0.47, 0.04), '#6b4a30', [a, 0.235, b], undefined, undefined, g);
    A(box(0.46, 0.5, 0.04), '#7d5636', [0, 0.75, -0.2], undefined, undefined, g);
    for (const a of [-0.13, 0, 0.13]) A(box(0.06, 0.4, 0.045), '#6a4527', [a, 0.73, -0.19], undefined, undefined, g);
  };
  chair(0, -0.32, 0); chair(0.95, 0.35, -90 * DEG);
  const glassPts = [[0, 0], [0.035, 0], [0.035, 0.01], [0.012, 0.02], [0.01, 0.08], [0.045, 0.12], [0.05, 0.17], [0.04, 0.22]].map(([x, y]) => new THREE.Vector2(x, y));
  A(new THREE.LatheGeometry(glassPts, 8), new THREE.MeshLambertMaterial({ color: '#e0a33a', flatShading: true, transparent: true, opacity: 0.9 }), [0.35, TY + 0.025, TZ + 0.05]);
  A(cyl(0.042, 0.04, 0.045, 8), '#fbf6ea', [0.35, TY + 0.24, TZ + 0.05]);
  const news = A(box(0.42, 0.012, 0.3), texMat(newsTex), [-0.33, TY + 0.03, TZ + 0.1], [0, 0.25, 0]);
  const everyday = [G.children.at(-3), G.children.at(-2), news];   // beer glass, foam, newspaper: hidden at the border dinner

  // language border dinner (param border): tape line, salt on the line, pepper (French side), mayonnaise (Flemish side), third chair
  const border = group(G, [0, 0, 0]);
  const B = (geo, m, p, r) => add(geo, m, p, r, undefined, border);
  B(box(0.035, 0.004, 0.9), '#e8c23a', [0, TY + 0.027, TZ]);
  B(box(0.035, 0.12, 0.004), '#e8c23a', [0, TY - 0.07, TZ + 0.462]);
  for (const [x, c] of [[-0.42, '#f4f1ea'], [0.42, '#f4f1ea']]) B(cyl(0.13, 0.11, 0.02, 10), c, [x, TY + 0.035, TZ + 0.05]);   // plates
  const salt = group(border, [0, TY + 0.025, TZ + 0.18]);
  add(cyl(0.028, 0.032, 0.1, 7), '#f6f4ee', [0, 0.05, 0], undefined, undefined, salt);
  add(cyl(0.022, 0.028, 0.025, 7), '#c9cdd1', [0, 0.112, 0], undefined, undefined, salt);
  const pepper = group(border, [-0.2, TY + 0.025, TZ + 0.3]);
  add(cyl(0.028, 0.032, 0.1, 7), '#3a3430', [0, 0.05, 0], undefined, undefined, pepper);
  add(cyl(0.022, 0.028, 0.025, 7), '#c9cdd1', [0, 0.112, 0], undefined, undefined, pepper);
  const mayo = group(border, [0.2, TY + 0.025, TZ + 0.3]);
  add(cyl(0.04, 0.045, 0.15, 8), '#f3e7a8', [0, 0.075, 0], undefined, undefined, mayo);
  add(cyl(0.025, 0.035, 0.03, 8), '#d84a2b', [0, 0.165, 0], undefined, undefined, mayo);
  add(cyl(0.006, 0.02, 0.04, 6), '#d84a2b', [0, 0.2, 0], undefined, undefined, mayo);
  add(box(0.06, 0.05, 0.002), '#2e6e46', [0, 0.08, 0.045], undefined, undefined, mayo);
  // Kevin's compromise (param salts): four salt shakers, cap colour per community, the German one tiny
  const shaker = (x, z, cap, s) => { const g = group(border, [x, TY + 0.025, z]); g.scale.setScalar(s);
    add(cyl(0.028, 0.032, 0.1, 7), '#f6f4ee', [0, 0.05, 0], undefined, undefined, g);
    add(cyl(0.022, 0.028, 0.03, 7), cap, [0, 0.115, 0], undefined, undefined, g); return g; };
  const salts = [shaker(0.09, TZ + 0.16, '#f2c230', 1), shaker(-0.09, TZ + 0.16, '#d8342b', 1), shaker(0, TZ + 0.05, '#2f5fb3', 1), shaker(0.17, TZ + 0.06, '#2b2b2b', 0.4)];
  // Marleen's plate at the far end (anchor seat), with potatoes
  B(cyl(0.13, 0.11, 0.02, 10), '#f4f1ea', [0, TY + 0.035, TZ - 0.27]);
  for (const [x, z] of [[-0.04, -0.29], [0.035, -0.3], [0, -0.24], [0.05, -0.24]]) B(new THREE.IcosahedronGeometry(0.03, 0), '#e2c05a', [x, TY + 0.06, TZ + z]);
  const chairLeft = group(G, [0, 0, 0]);
  { const g = group(chairLeft, [-0.95, 0, 0.35], [0, 90 * DEG, 0]);
    add(box(0.46, 0.05, 0.44), '#7d5636', [0, 0.47, 0], undefined, undefined, g);
    for (const [a, b] of [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]]) add(box(0.04, 0.47, 0.04), '#6b4a30', [a, 0.235, b], undefined, undefined, g);
    add(box(0.46, 0.5, 0.04), '#7d5636', [0, 0.75, -0.2], undefined, undefined, g);
    for (const a of [-0.13, 0, 0.13]) add(box(0.06, 0.4, 0.045), '#6a4527', [a, 0.73, -0.19], undefined, undefined, g); }

  // stoofvlees dinner (param stew): cast-iron pot with stew + ladle, bowl of fries, Dirk's plate at `seat` (stew + fries), rising steam
  const stew = group(G, [0, 0, 0]);
  const S = (geo, m, p, r, sc) => add(geo, m, p, r, sc, stew);
  const POT = [-0.05, TY + 0.025, TZ + 0.2];
  S(cyl(0.17, 0.15, 0.16, 10), '#2a2a2c', [POT[0], POT[1] + 0.08, POT[2]]);
  S(cyl(0.18, 0.18, 0.02, 10), '#38383b', [POT[0], POT[1] + 0.16, POT[2]]);
  S(cyl(0.155, 0.155, 0.01, 10), '#5a2e16', [POT[0], POT[1] + 0.165, POT[2]]);
  for (let i = 0; i < 9; i++) S(box(0.045, 0.03, 0.045), i % 2 ? '#4a2210' : '#6b3418', [POT[0] + Math.cos(i * 2.4) * 0.09 * (i % 3) / 2, POT[1] + 0.17, POT[2] + Math.sin(i * 2.4) * 0.09 * (i % 3) / 2], [0, i, 0]);
  for (const s of [-1, 1]) S(box(0.06, 0.025, 0.04), '#2a2a2c', [POT[0] + s * 0.19, POT[1] + 0.13, POT[2]]);
  S(box(0.02, 0.02, 0.3), '#b8b8b2', [POT[0] + 0.07, POT[1] + 0.24, POT[2] + 0.06], [0.6, 0.3, 0]);   // ladle handle
  const FB = [-0.45, TY + 0.025, TZ + 0.12];
  S(cyl(0.13, 0.09, 0.08, 10), '#f4f1ea', [FB[0], FB[1] + 0.04, FB[2]]);
  for (let i = 0; i < 16; i++) S(box(0.018, 0.018, 0.12), i % 2 ? '#e8b84a' : '#f0c860', [FB[0] + (hash(i, 1) - 0.5) * 0.15, FB[1] + 0.09 + hash(i, 2) * 0.04, FB[2] + (hash(i, 3) - 0.5) * 0.12], [hash(i, 4) * 0.6, hash(i, 5) * 3, 0]);
  const PL = [0, TY + 0.035, TZ - 0.27];
  S(cyl(0.13, 0.11, 0.02, 10), '#f4f1ea', PL);
  S(cyl(0.065, 0.065, 0.012, 8), '#5a2e16', [PL[0] - 0.035, PL[1] + 0.012, PL[2]]);
  for (let i = 0; i < 4; i++) S(box(0.035, 0.025, 0.035), '#4a2210', [PL[0] - 0.05 + (i % 2) * 0.035, PL[1] + 0.025, PL[2] - 0.02 + (i >> 1) * 0.035], [0, i, 0]);
  for (let i = 0; i < 7; i++) S(box(0.015, 0.015, 0.09), '#f0c860', [PL[0] + 0.05 + (i % 3) * 0.018, PL[1] + 0.02 + (i > 3 ? 0.012 : 0), PL[2] + (hash(i, 7) - 0.5) * 0.06], [0, 0.3 + hash(i, 8), 0]);
  const steamM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.12, depthWrite: false });
  const steam = [0, 1, 2, 3, 4].map(() => S(new THREE.IcosahedronGeometry(0.04, 0), steamM, [POT[0], POT[1] + 0.2, POT[2]]));

  // Christmas tree (param xmas): stacked cones, a pot, a star, a string of coloured lights that can go out (beat lights-out)
  const xmas = group(G, [-1.85, 0, 0.0]);
  A(cyl(0.2, 0.16, 0.3, 8), '#8a3f2b', [0, 0.15, 0], undefined, undefined, xmas);
  A(cyl(0.05, 0.05, 0.25, 6), '#5a3a26', [0, 0.4, 0], undefined, undefined, xmas);
  [[0.55, 0.75, 0.5], [0.45, 0.65, 1.0], [0.34, 0.55, 1.42], [0.22, 0.42, 1.78]].forEach(([r, h, y], i) => A(new THREE.ConeGeometry(r, h, 8), i % 2 ? '#2f5a34' : '#376a3c', [0, y + h / 2 - 0.1, 0], [0, i * 0.4, 0], undefined, xmas));
  A(new THREE.OctahedronGeometry(0.09, 0), new THREE.MeshBasicMaterial({ color: '#f2d21c' }), [0, 2.2, 0], undefined, [1, 1.3, 0.4], xmas);
  const LIGHT_C = ['#ff4a3a', '#ffd23a', '#4ab0ff', '#7cff6a'];
  const bulbs = [];
  for (let i = 0; i < 34; i++) {
    const f = i / 34, y = 0.55 + f * 1.45, r = 0.5 * (1 - f * 0.75) + 0.02, a = f * Math.PI * 7;
    const m = new THREE.MeshBasicMaterial({ color: LIGHT_C[i % 4] });
    bulbs.push(A(new THREE.SphereGeometry(0.025, 5, 4), m, [Math.cos(a) * r, y, Math.sin(a) * r], undefined, undefined, xmas));
  }
  const treeGlow = new THREE.PointLight('#ffcf8a', 0.8, 2.5, 1.6); treeGlow.position.set(-1.85, 1.2, 0.4); G.add(treeGlow);

  // lights (inside the set group, so they switch off with the set)
  G.add(new THREE.HemisphereLight('#ffe9c8', '#a08a74', 1.25));
  const win = new THREE.DirectionalLight('#9fb4d6', 1.0); win.position.set(-2.2, 2.6, -1.0); win.target.position.set(0.3, 0.8, 0.4);
  win.castShadow = true; win.shadow.mapSize.set(2048, 2048); Object.assign(win.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 }); win.shadow.bias = -0.0005;
  G.add(win, win.target);
  const lamp = new THREE.PointLight('#ffcf8a', 2.2, 6, 1.6); lamp.position.set(0, RH - 0.78, 0.3); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.002; G.add(lamp);
  const fill = new THREE.DirectionalLight('#ffe2bf', 1.0); fill.position.set(0.8, 1.2, 4); G.add(fill);

  return {
    group: G, bg: '#2a2622',
    anchors: {
      seat: { pos: [0, 0, -0.28], ry: 0, stance: 'sit' },
      'seat-side': { pos: [0.95, 0, 0.35], ry: -90 * DEG, stance: 'sit' },
      'seat-left': { pos: [-0.95, 0, 0.35], ry: 90 * DEG, stance: 'sit' },   // only has a chair with param border
      stand: { pos: [-1.2, 0, 0.5], ry: 20 * DEG, stance: 'stand' },
      window: { pos: [-1.0, 0, -0.7], ry: 25 * DEG, stance: 'stand' },    // by the window, visible in the wide shot
      counter: { pos: [0.85, 0, -1.05], ry: -20 * DEG, stance: 'stand' },   // in front of the counter, visible in the wide shot
    },
    shots: {
      wide: { pos: [0.35, 1.55, 3.9], look: [0, 1.05, -0.6], fov: 58 },
      table: { pos: [1.4, 1.5, 2.2], look: [0, 0.95, 0.0], fov: 45 },
      dinner: { pos: [0, 2.0, 3.6], look: [0, 0.85, 0.15], fov: 66 },   // border dinner: three seats and the taped table
      border: { pos: [0.05, 1.5, 1.8], look: [0, 0.78, 0.3], fov: 46 },   // the salt on the language border
      salts: { from: { pos: [0.08, 1.3, 1.55], look: [0.06, 0.8, 0.25], fov: 40 }, to: { pos: [0.08, 1.3, 1.55], look: [0.06, 0.8, 0.25], fov: 40 } },
      speech: { pos: [0.7, 1.75, 4.4], look: [-0.45, 1.0, -0.2], fov: 66 },   // Dirk at `stand` by the Christmas tree + the table
      tree: { pos: [-0.9, 1.55, 2.6], look: [-1.45, 1.25, 0.2], fov: 50 },   // Dirk + the tree, closer
      stew: { pos: [0.55, 1.5, 1.9], look: [-0.05, 1.0, -0.05], fov: 50 },   // the pot of stoofvlees on the table, Dirk behind it at `seat`
      marleen: { pos: [-0.05, 1.55, 0.95], look: [-0.03, 0.9, -0.12], fov: 50 },   // Marleen at the far seat, her hands and plate   // static, so the shakers pop in without a jump between lines
      banner: { pos: [-0.1, 1.6, 7.6], look: [-0.1, 1.6, -0.6], fov: 25 },   // 16:9 channel banner: heads in the centre band
    },
    update(t, params, beat) {
      const on = (params.border ?? 0) >= 1;
      border.visible = on; chairLeft.visible = on; everyday.forEach(o => { o.visible = !on; });
      const n = params.salts ?? 0;
      salt.visible = (params.salt ?? 1) >= 1 && n === 0;
      salts.forEach((s, i) => { s.visible = n > i; });
      pepper.visible = mayo.visible = n === 0;   // the compromise replaces the whole condiment question
      const xm = (params.xmas ?? 0) >= 1; xmas.visible = xm; treeGlow.visible = xm;
      // beat lights-out: twinkle normally; with the beat the lights flicker (0.3..1.0 s) and then stay off
      const lt = beat?.name === 'lights-out' ? beat.t : null;
      const lit = lt === null || lt < 0.3 || (lt < 1.0 && Math.sin(lt * 47) > 0.1);
      bulbs.forEach((b, i) => { b.material.color.set(lit ? LIGHT_C[i % 4] : '#2a2a2a'); b.scale.setScalar(lit ? 0.85 + 0.25 * Math.sin(t * 3 + i * 1.7) : 0.85); });
      treeGlow.intensity = lit ? 0.8 : 0;
      const st = (params.stew ?? 0) >= 1;
      stew.visible = st; if (st) news.visible = false;
      steam.forEach((m, i) => { const k = ((t * 0.35 + i / 5) % 1); m.position.set(POT[0] + Math.sin(t * 1.3 + i * 2) * 0.04, POT[1] + 0.2 + k * 0.45, POT[2] + Math.cos(t + i) * 0.03); m.scale.setScalar(0.35 + k * 0.8); });
    },
  };
}
