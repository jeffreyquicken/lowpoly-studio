// The frietman: behind the counter of the frituur. White shirt, red apron, paper cap, dark stubble. Never speaks; he stares.
import * as THREE from 'three';
import { buildHumanoid } from '../engine/humanoid.js';

export const meta = { name: 'frietman', label: 'Frietman' };

const SPEC = {
  skin: '#e0ad8e', skinDark: '#c48d70', shirt: '#f4f2ec', pants: '#2f3036', shoes: '#222', belly: 0.45, height: 1.0, width: 1.05,
  hair: { style: 'short', color: '#3a2a20', brow: '#2e2018' }, browH: 0.012,
  extras,
};

export function build(kit, stance, seed = 37) { return buildHumanoid(kit, SPEC, stance, seed); }

function extras(kit, head, rig) {
  const { add, box } = kit;
  const H = (geo, c, p, r, s) => add(geo, c, p, r, s, head);
  const T = (geo, c, p, r, s) => add(geo, c, p, r, s, rig.torso);
  // paper cap (folded, sits low on the head)
  H(box(0.3, 0.07, 0.22), '#fbfaf6', [0, 0.15, -0.01]);
  H(box(0.3, 0.05, 0.012), '#c8322a', [0, 0.13, 0.1]);                       // red band
  // stubble: a darker patch on the jaw
  H(new THREE.IcosahedronGeometry(0.1, 0), '#b58466', [0, -0.09, 0.07], undefined, [1.25, 0.55, 0.75]);
  // red apron over the shirt + white strap
  T(box(0.44, 0.62, 0.02), '#c8322a', [0, 0.18, 0.255]);
  T(box(0.3, 0.2, 0.02), '#c8322a', [0, 0.55, 0.25]);
  T(box(0.42, 0.04, 0.03), '#f4f2ec', [0, 0.3, 0.27]);
}
