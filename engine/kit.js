// Shared building helpers for characters and sets. Pure geometry/material code: no DOM at import time,
// so node tools can import the modules for validation. Canvas textures need a browser (tex()).
import * as THREE from 'three';

export const DEG = Math.PI / 180;

export function mulberry32(a) {
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export function hash(i, s = 1) {
  let x = Math.imul((i | 0) ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(s | 0, 0xC2B2AE35);
  x ^= x >>> 13; x = Math.imul(x, 0x27D4EB2F); x ^= x >>> 16; return (x >>> 0) / 4294967296;
}

export function makeKit(seed = 1) {
  const rand = mulberry32(seed);
  const cache = {};
  // Flat-shaded Lambert material; cached per colour + options.
  const mat = (c, o = {}) => cache[c + JSON.stringify(o)] ??= new THREE.MeshLambertMaterial({ color: c, flatShading: true, ...o });
  // add(geometry, colour|material, position, rotation, scale, parent) -> mesh (casts + receives shadows)
  const add = (geo, m, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], parent) => {
    const mesh = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m);
    mesh.position.set(...p); mesh.rotation.set(...r); mesh.scale.set(...s);
    mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh); return mesh;
  };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const cyl = (rt, rb, h, n = 8, open = false, t0 = 0, tl = Math.PI * 2) => new THREE.CylinderGeometry(rt, rb, h, n, 1, open, t0, tl);
  const group = (parent, p = [0, 0, 0], r = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...p); g.rotation.set(...r); parent?.add(g); return g; };
  // Small painted canvas texture, nearest filtering, repeat wrapping.
  const tex = (w, h, paint, repeat = [1, 1]) => {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    paint(cv.getContext('2d'), w, h, rand);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.NearestFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); return t;
  };
  const texMat = (t, o = {}) => new THREE.MeshLambertMaterial({ map: t, ...o });
  return { THREE, DEG, rand, mat, add, box, cyl, group, tex, texMat };
}

// Easing: smooth ease with a small overshoot (lands on the stressed word).
export function easeOutBack(x, s = 1.4) { x = Math.min(Math.max(x, 0), 1); const c = s + 1; return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); }
export function smooth(x) { x = Math.min(Math.max(x, 0), 1); return x * x * (3 - 2 * x); }
export const lerp = (a, b, k) => a + (b - a) * k;
