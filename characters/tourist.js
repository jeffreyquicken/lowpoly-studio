// The tourist (ep 021): asks Dirk what there is to see in Belgium. Generic visitor, no nationality: bucket hat, light rain jacket,
// shorts in December, camera on a strap, small backpack, an unfolded city map held up in his left hand. Never speaks.
import * as THREE from 'three';
import { buildHumanoid } from '../engine/humanoid.js';

export const meta = { name: 'tourist', label: 'Tourist' };

const SPEC = {
  skin: '#e2b08e', skinDark: '#c79274', shirt: '#3f8fa8', pants: '#c9b48a', shoes: '#f0efe8', belly: 0.2, height: 0.98, width: 0.96,
  hair: { style: 'short', color: '#5a4030', brow: '#4a3326' }, glasses: '#2a2a2a', browH: 0.01,
  armL: { stand: { sh: [-0.55, 0, -0.15], el: [-1.25, 0, 0.35] } },   // map held up in front of him
  extras,
};

export function build(kit, stance, seed = 57) { return buildHumanoid(kit, SPEC, stance, seed); }

function extras(kit, head, rig) {
  const { add, box } = kit;
  const H = (geo, c, p, r, s) => add(geo, c, p, r, s, head);
  const T = (geo, c, p, r, s) => add(geo, c, p, r, s, rig.torso);
  // bucket hat
  H(new THREE.CylinderGeometry(0.15, 0.16, 0.1, 9), '#e9dcb8', [0, 0.14, -0.01]);
  H(new THREE.CylinderGeometry(0.24, 0.24, 0.015, 10), '#e9dcb8', [0, 0.095, -0.01], [-0.12, 0, 0]);
  // camera on a strap over the chest
  T(box(0.36, 0.02, 0.02), '#222', [0, 0.52, 0.2], [0, 0, 0.7]);
  T(box(0.13, 0.09, 0.07), '#1d1d1f', [0.04, 0.3, 0.27]);
  T(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 8), '#3a3a3e', [0.04, 0.3, 0.32], [Math.PI / 2, 0, 0]);
  // backpack straps + pack
  for (const sx of [-1, 1]) T(box(0.04, 0.4, 0.02), '#d3562e', [sx * 0.12, 0.42, 0.2]);
  T(box(0.32, 0.38, 0.16), '#d3562e', [0, 0.35, -0.24]);
  // unfolded city map, kept level in the left hand
  const map = new THREE.Group(); map.position.set(0, 0.04, 0.06);
  const sheet = add(box(0.34, 0.24, 0.006), '#f3efdf', [0, 0.1, 0], [-0.35, 0, 0], undefined, map);
  for (const [x, y, w, h, c] of [[-0.06, 0.02, 0.012, 0.2, '#9cc3d8'], [0.05, -0.03, 0.3, 0.012, '#e8c48a'], [-0.1, 0.06, 0.08, 0.06, '#a8cf9a'], [0.09, 0.05, 0.05, 0.05, '#d98a7a']])
    add(box(w, h, 0.002), c, [x, y, 0.004], undefined, undefined, sheet);
  rig.hold('L', map, { upright: true });
}
