// Kevin, 29, the son. Works in Brussels, "something with the EU". Slim navy suit, no tie, EU lanyard, AirPods, styled dark hair.
import * as THREE from 'three';
import { buildHumanoid } from '../engine/humanoid.js';

export const meta = { name: 'kevin', label: 'Kevin' };

const HAIR = '#3b2a20';
const SPEC = {
  skin: '#e8b89c', skinDark: '#cf9a80', shirt: '#f2f2ee', sleeve: '#26304a', vest: '#26304a', vestLine: '#1a2135',
  cardigan: 'jacket', buttons: '#14192a', pants: '#26304a', shoes: '#1c1612', belly: 0, width: 0.9, height: 1.02,
  hair: { style: 'short', color: HAIR, brow: '#2e2118' }, browH: 0.01, nose: 0.9,
  extras,
};

export function build(kit, stance, seed = 37) { return buildHumanoid(kit, SPEC, stance, seed); }

function extras(kit, head, rig) {
  const { add, box } = kit;
  const H = (geo, c, p, r, s) => add(geo, c, p, r, s, head);
  const T = (geo, c, p, r, s) => add(geo, c, p, r, s, rig.torso);
  // short sides, a styled quiff at the front
  H(new THREE.IcosahedronGeometry(0.075, 0), HAIR, [0.02, 0.15, 0.07], [0.5, 0.3, 0], [1.6, 0.7, 1.0]);
  H(new THREE.IcosahedronGeometry(0.06, 0), HAIR, [-0.05, 0.155, 0.02], [0.2, -0.4, 0], [1.4, 0.7, 1.2]);
  // AirPods
  for (const sx of [-1, 1]) {
    H(box(0.02, 0.022, 0.02), '#f7f7f4', [sx * 0.168, -0.01, 0.01]);
    H(box(0.008, 0.04, 0.008), '#f7f7f4', [sx * 0.168, -0.04, 0.018]);
  }
  // EU lanyard: blue strap from the neck to a badge on the chest
  for (const sx of [-1, 1]) T(box(0.014, 0.24, 0.006), '#1f4fa8', [sx * 0.04, 0.53, 0.262], [-0.12, 0, sx * 0.13]);
  T(box(0.08, 0.1, 0.008), '#f4f4f4', [0, 0.38, 0.282], [-0.12, 0, 0]);
  T(box(0.08, 0.025, 0.009), '#1f4fa8', [0, 0.415, 0.284], [-0.12, 0, 0]);
  for (let i = 0; i < 5; i++) T(box(0.006, 0.006, 0.01), '#ffd23f', [-0.02 + i * 0.01, 0.415, 0.29], [-0.12, 0, 0]);
}
