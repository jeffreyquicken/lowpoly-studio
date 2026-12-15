// The market vendor: behind the counter of the mulled-wine stall (ep 018). Red jacket, Santa hat, grey stubble. Never speaks; he acts (finger-up = "no").
import * as THREE from 'three';
import { buildHumanoid } from '../engine/humanoid.js';

export const meta = { name: 'vendor', label: 'Vendor' };

const SPEC = {
  skin: '#e6b496', skinDark: '#c9937a', shirt: '#b3262a', pants: '#2f3036', shoes: '#222', belly: 0.55, height: 1.0, width: 1.08,
  hair: { style: 'short', color: '#8d8a86', brow: '#6e6a66' }, browH: 0.012,
  extras,
};

export function build(kit, stance, seed = 41) { return buildHumanoid(kit, SPEC, stance, seed); }

function extras(kit, head, rig) {
  const { add, box } = kit;
  const H = (geo, c, p, r, s) => add(geo, c, p, r, s, head);
  const T = (geo, c, p, r, s) => add(geo, c, p, r, s, rig.torso);
  // Santa hat: white band, red cone flopping to one side, white pompom
  H(new THREE.CylinderGeometry(0.16, 0.165, 0.06, 9), '#f6f4ee', [0, 0.12, -0.01]);
  H(new THREE.ConeGeometry(0.15, 0.3, 8), '#c8222a', [0.04, 0.27, -0.03], [0, 0, -0.45]);
  H(new THREE.IcosahedronGeometry(0.045, 0), '#f6f4ee', [0.15, 0.38, -0.03]);
  // grey stubble on the jaw
  H(new THREE.IcosahedronGeometry(0.1, 0), '#bfa594', [0, -0.09, 0.07], undefined, [1.25, 0.55, 0.75]);
  // white fur trim down the jacket front + a green scarf
  T(box(0.07, 0.6, 0.02), '#f6f4ee', [0, 0.25, 0.255]);
  T(box(0.36, 0.08, 0.3), '#2f6b3e', [0, 0.6, 0.02]);
  T(box(0.08, 0.28, 0.03), '#2f6b3e', [0.08, 0.45, 0.2], [0, 0, 0.1]);
}
