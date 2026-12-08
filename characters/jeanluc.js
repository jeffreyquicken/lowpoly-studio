// Jean-Luc, 60, Walloon brother-in-law. Brown check sports jacket, burgundy scarf, slicked-back grey hair,
// sunglasses pushed up on his head, a cigarette that never seems to get shorter.
import * as THREE from 'three';
import { buildHumanoid } from '../engine/humanoid.js';

export const meta = { name: 'jeanluc', label: 'Jean-Luc' };

const HAIR = '#8d8a86', SCARF = '#7a2232';
const SPEC = {
  skin: '#d9a07e', skinDark: '#bd8466', shirt: '#dfe4ea', sleeve: '#7a5a3e', vest: '#7a5a3e', vestLine: '#5a4029',
  cardigan: 'jacket', buttons: '#3a2a1c', pants: '#3e3a36', shoes: '#4a2a18', belly: 0.4,
  hair: { style: 'slick', color: HAIR, brow: '#5a5550' }, browH: 0.014,
  armL: { stand: { sh: [-0.15, 0, -0.18], el: [-1.9, 0, 0.2] } },   // cigarette hand up
  extras,
};

export function build(kit, stance, seed = 53) { return buildHumanoid(kit, SPEC, stance, seed); }

function extras(kit, head, rig) {
  const { add, box, mat } = kit;
  const H = (geo, c, p, r, s) => add(geo, c, p, r, s, head);
  const T = (geo, c, p, r, s) => add(geo, c, p, r, s, rig.torso);
  // slicked back: low and flat on top, volume at the back, darker comb lines
  H(new THREE.IcosahedronGeometry(0.1, 0), HAIR, [0, 0.08, -0.1], [0.3, 0, 0], [1.6, 0.9, 1.2]);
  // sunglasses pushed up
  for (const sx of [-1, 1]) H(box(0.07, 0.04, 0.012), '#1a1a1a', [sx * 0.05, 0.155, 0.1], [-0.6, 0, 0]);
  H(box(0.04, 0.008, 0.01), '#c9a14a', [0, 0.16, 0.11], [-0.6, 0, 0]);
  // scarf: wrap around the neck plus two hanging ends
  T(new THREE.TorusGeometry(0.1, 0.04, 5, 8), SCARF, [0, 0.67, 0.01], [Math.PI / 2, 0, 0], [1, 1.05, 1]);
  T(box(0.075, 0.32, 0.03), SCARF, [-0.06, 0.48, 0.255], [-0.12, 0, 0.08]);
  T(box(0.075, 0.26, 0.03), '#8e2c3d', [0.03, 0.5, 0.27], [-0.12, 0, -0.1]);
  // cigarette between the fingers + smoke from the tip
  const cig = new THREE.Group(); cig.position.set(0.0, -0.04, 0.03);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.08, 5), mat('#f5f2ea')); stick.rotation.x = Math.PI / 2; cig.add(stick);
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.01, 5), new THREE.MeshBasicMaterial({ color: '#ff6a2a' }));
  tip.rotation.x = Math.PI / 2; tip.position.z = 0.044; cig.add(tip);
  rig.hold('L', cig);
  const smoke = new THREE.Group(); smoke.position.set(0, -0.04, 0.075); rig.hold('L', smoke, { upright: true });
  const smokeMat = new THREE.MeshLambertMaterial({ color: '#d8d8d8', transparent: true, opacity: 0.5, flatShading: true });
  const puffs = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.018, 0), smokeMat.clone()); smoke.add(m); return m; });
  rig.ticks.push((t) => puffs.forEach((p, i) => {
    const u = (t * 0.45 + i / puffs.length) % 1;
    p.position.set(0.02 * Math.sin(u * 7 + i), 0.02 + u * 0.35, 0.01 * Math.cos(u * 5));
    p.scale.setScalar(0.6 + u * 2.2); p.material.opacity = 0.5 * (1 - u);
  }));
}
