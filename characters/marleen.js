// Marleen, 56, Dirk's wife. Short copper-red hair with volume, plum cardigan over a cream blouse, gold earrings, glass of cava.
import * as THREE from 'three';
import { buildHumanoid } from '../engine/humanoid.js';

export const meta = { name: 'marleen', label: 'Marleen' };

const HAIR = '#b4482c', HAIR_DARK = '#8a3220';
const SPEC = {
  skin: '#eabfa6', skinDark: '#d39f87', shirt: '#efe6d6', sleeve: '#6e4766', vest: '#6e4766', vestLine: '#4f3049',
  cardigan: true, buttons: '#e9d9b8', pants: '#33374a', shoes: '#2a2223', belly: 0.25, lips: '#a1404a',
  hair: { style: 'short', color: HAIR, brow: '#7a3e2a' },
  nose: 0.75, browH: 0.008, armL: { stand: { sh: [-0.2, 0, -0.1], el: [-1.75, 0, 0.45] } },   // the glass never goes down
  extras,
};

export function build(kit, stance, seed = 23) { return buildHumanoid(kit, SPEC, stance, seed); }

function extras(kit, head, rig) {
  const { add, mat } = kit;
  const H = (geo, c, p, r, s) => add(geo, c, p, r, s, head);
  // volume on top and a fringe swept to one side, as low-poly tufts
  for (const [x, y, z, r, sx, sy, sz] of [
    [0.0, 0.15, 0.0, 0.09, 1.5, 0.7, 1.6], [-0.08, 0.13, 0.05, 0.07, 1.1, 0.8, 1.1], [0.08, 0.135, 0.03, 0.07, 1.1, 0.8, 1.1],
    [0.0, 0.12, -0.1, 0.08, 1.4, 0.9, 1.0],
  ]) H(new THREE.IcosahedronGeometry(r, 0), HAIR, [x, y, z], [0.3, x * 4, 0], [sx, sy, sz]);
  H(new THREE.IcosahedronGeometry(0.07, 0), HAIR, [-0.06, 0.1, 0.12], [0.2, 0.4, 0.5], [1.5, 0.55, 0.7]);    // fringe
  H(new THREE.IcosahedronGeometry(0.045, 0), HAIR_DARK, [0.05, 0.105, 0.13], [0.1, -0.3, -0.4], [1.3, 0.5, 0.6]);
  for (const sx of [-1, 1]) {
    H(new THREE.IcosahedronGeometry(0.06, 0), HAIR, [sx * 0.15, 0.04, -0.02], undefined, [0.7, 1.2, 1.3]);   // over the ears
    H(new THREE.IcosahedronGeometry(0.014, 0), '#d9b54a', [sx * 0.165, -0.06, 0.005]);                       // earrings
    H(new THREE.BoxGeometry(0.034, 0.006, 0.008), '#3a2a2a', [sx * 0.058, 0.04, 0.152]);                    // lash line
  }
  // glass of cava in her left hand, always level
  const glass = new THREE.Group(); glass.position.set(0, 0.02, 0.04); glass.scale.setScalar(1.35);
  const clear = new THREE.MeshLambertMaterial({ color: '#e8f2f4', transparent: true, opacity: 0.45, flatShading: true });
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.005, 8), clear); foot.position.y = -0.075; glass.add(foot);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.08, 5), clear); stem.position.y = -0.035; glass.add(stem);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.012, 0.13, 8, 1, true), clear); bowl.position.y = 0.07; glass.add(bowl);
  const cava = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.011, 0.09, 8), mat('#f2d779')); cava.position.y = 0.05; glass.add(cava);
  rig.hold('L', glass, { upright: true });
  // pocket salt (pose `shake`): a small salt shaker upside down in her right hand, shaken over the plate
  const salt = new THREE.Group(); salt.position.set(0, -0.06, 0.03); salt.scale.setScalar(1.3);
  const shake = new THREE.Group(); salt.add(shake);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.09, 7), mat('#f6f4ee')); shake.add(body);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.024, 0.025, 7), mat('#b56a8f')); cap.position.y = -0.055; shake.add(cap);   // plum cap, matches her cardigan
  salt.visible = false; rig.hold('R', salt, { upright: true }); rig.poseProps.shake = salt;   // upright = character frame
  const grains = Array.from({ length: 8 }, () => { const g = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.006, 0.006), mat('#ffffff')); salt.add(g); return g; });
  rig.ticks.push(t => {
    shake.rotation.set(0.35 * Math.sin(t * 38), 0, 0.2);
    grains.forEach((g, i) => { const u = (t * 2.2 + i / grains.length) % 1; g.position.set(0.012 * Math.sin(i * 2.4), -0.07 - u * 0.12, 0.012 * Math.cos(i * 1.7)); });   // salt falling from the cap
  });   // cap down, shaking
}
