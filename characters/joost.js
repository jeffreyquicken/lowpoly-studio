// Joost, 45, Dutch neighbour. Tall, orange polo, beige chinos, bike helmet he never takes off, one beer (for four people).
import * as THREE from 'three';
import { buildHumanoid } from '../engine/humanoid.js';

export const meta = { name: 'joost', label: 'Joost' };

const HAIR = '#e0c26e';
const SPEC = {
  skin: '#f0c2a8', skinDark: '#dba38a', shirt: '#f07b1e', pants: '#cdb894', shoes: '#5a4632', belly: 0.2, height: 1.1, width: 0.95,
  hair: { style: 'short', color: HAIR, brow: '#c9a85a' }, browH: 0.01,
  armL: { stand: { sh: [-0.2, 0, -0.12], el: [-1.55, 0, 0.35] } },   // holding the beer
  extras,
};

export function build(kit, stance, seed = 71) { return buildHumanoid(kit, SPEC, stance, seed); }

function extras(kit, head, rig) {
  const { add, box, cyl, mat } = kit;
  const H = (geo, c, p, r, s) => add(geo, c, p, r, s, head);
  const T = (geo, c, p, r, s) => add(geo, c, p, r, s, rig.torso);
  // bike helmet: shell, vents, visor, chin strap
  const shell = H(new THREE.SphereGeometry(0.19, 9, 5, 0, Math.PI * 2, 0, Math.PI * 0.5), '#2b2f36', [0, 0.04, -0.015], [-0.18, 0, 0], [1, 1.0, 1.12]);
  add(new THREE.TorusGeometry(0.19, 0.014, 4, 9), '#d8f03a', [0, 0.005, 0], [Math.PI / 2, 0, 0], undefined, shell);   // neon rim
  add(box(0.05, 0.02, 0.012), '#e0322b', [0, 0.05, -0.19], undefined, undefined, shell);                              // rear light
  H(box(0.3, 0.02, 0.05), '#2b2f36', [0, 0.075, 0.18], [0.25, 0, 0]);
  for (const sx of [-1, 1]) H(box(0.008, 0.16, 0.008), '#1a1a1a', [sx * 0.135, -0.07, 0.05], [0, 0, sx * 0.25]);
  H(box(0.2, 0.008, 0.008), '#1a1a1a', [0, -0.16, 0.06]);
  for (const sx of [-1, 1]) H(new THREE.IcosahedronGeometry(0.035, 0), HAIR, [sx * 0.14, 0.03, 0.06], undefined, [0.6, 1, 1]);   // blond tufts under the helmet
  // polo: placket with two buttons
  T(box(0.05, 0.14, 0.01), '#e06d12', [0, 0.57, 0.24], [-0.12, 0, 0]);
  for (const y of [0.6, 0.54]) T(box(0.016, 0.016, 0.01), '#f4f0e6', [0, y, 0.247], [-0.12, 0, 0]);
  // one beer bottle
  const beer = new THREE.Group(); beer.position.set(0, 0.02, 0.035);
  const glass = mat('#5a3410');
  const body = new THREE.Mesh(cyl(0.028, 0.028, 0.14, 8), glass); body.position.y = 0.0; beer.add(body);
  const neck = new THREE.Mesh(cyl(0.011, 0.026, 0.07, 8), glass); neck.position.y = 0.1; beer.add(neck);
  const cap = new THREE.Mesh(cyl(0.013, 0.013, 0.012, 8), mat('#c9c9c9')); cap.position.y = 0.14; beer.add(cap);
  const label = new THREE.Mesh(cyl(0.0285, 0.0285, 0.05, 8), mat('#f2e3b6')); label.position.y = 0.0; beer.add(label);
  rig.hold('L', beer, { upright: true });
}
