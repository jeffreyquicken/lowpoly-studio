// Dirk, 58, Flemish. Bald with a grey rim, square glasses, grey walrus moustache, green fleece vest.
import * as THREE from 'three';
import { buildHumanoid } from '../engine/humanoid.js';

export const meta = { name: 'dirk', label: 'Dirk' };

const SPEC = {
  skin: '#e3b296', skinDark: '#c98f74', shirt: '#a9c3da', vest: '#2f4a3c', vestLine: '#1f3329',
  pants: '#5b5f6a', shoes: '#3b2a20', belly: 0.7, glasses: '#2a2a2a',
  hair: { style: 'bald-rim', color: '#b9b3aa', brow: '#9a948b' },
  extras: (kit, head, rig) => { walrusMoustache(kit, head); phone(kit, rig); cup(kit, rig); paper(kit, rig); },
};

export function build(kit, stance, seed = 11) { return buildHumanoid(kit, SPEC, stance, seed); }

// Two extruded halves that follow the face, with a dark outline so it reads at phone size.
function walrusMoustache(kit, head) {
  const MO = '#857d73', LINE = '#3a342e', HAIR = '#655d54';
  const half = new THREE.Shape([[0, -0.034], [0.03, -0.036], [0.062, -0.046], [0.084, -0.07], [0.09, -0.102], [0.074, -0.094], [0.058, -0.084], [0.036, -0.08], [0.016, -0.08], [0, -0.074]].map(([x, y]) => new THREE.Vector2(x, y)));
  const geo = new THREE.ExtrudeGeometry(half, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.004, bevelSegments: 1 });
  for (const sx of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(sx * -0.002, 0, 0.142); g.rotation.y = sx * 0.32; g.scale.x = sx; head.add(g);
    const m = new THREE.Mesh(geo, kit.mat(MO)); m.receiveShadow = true; g.add(m);
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 35), new THREE.LineBasicMaterial({ color: LINE })));
    for (const [x, y] of [[0.028, -0.048], [0.058, -0.058]]) {
      const st = new THREE.Mesh(kit.box(0.003, 0.022, 0.003), kit.mat(HAIR)); st.position.set(x, y - 0.01, 0.04); st.rotation.z = -0.35 - x * 4; g.add(st);
    }
  }
}

// Phone (pose `phone`): a dark slab with a lit screen in his right hand, only visible in that pose.
function phone(kit, rig) {
  const p = new THREE.Group(); p.position.set(0.0, -0.05, 0.04); p.rotation.set(-0.3, 0, 0);
  const body = new THREE.Mesh(kit.box(0.075, 0.15, 0.012), kit.mat('#1e1e22')); p.add(body);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.065, 0.13), new THREE.MeshBasicMaterial({ color: '#cfe3f2' })); screen.position.z = 0.007; p.add(screen);
  p.visible = false; rig.hold('R', p); rig.poseProps.phone = p;
}

// Mulled-wine cup (pose `cup`, ep 018): a red market mug with a white star and handle, held level in his right hand.
function cup(kit, rig) {
  const c = new THREE.Group(); c.position.set(0, -0.04, 0.05); c.scale.setScalar(1.3);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.085, 9), kit.mat('#b3262a')); c.add(m);
  const wine = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.004, 9), kit.mat('#5a1420')); wine.position.y = 0.036; c.add(wine);
  const star = new THREE.Mesh(new THREE.CircleGeometry(0.016, 5), new THREE.MeshBasicMaterial({ color: '#f6f0dc' })); star.position.set(0, 0.005, 0.0355); c.add(star);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.007, 4, 8), kit.mat('#b3262a')); handle.position.set(0.045, 0, 0); c.add(handle);
  c.visible = false; rig.hold('R', c, { upright: true }); rig.poseProps.cup = c;
}

// Speech sheet (pose `speech`, ep 014): an A4 sheet with lines of text in his right hand, tilted towards his face.
function paper(kit, rig) {
  const p = new THREE.Group(); p.position.set(-0.04, -0.06, 0.05); p.rotation.set(-0.5, 0.2, 0);
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.297), new THREE.MeshBasicMaterial({ color: '#f4f1ea', side: THREE.DoubleSide })); p.add(sheet);
  for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(i % 3 === 2 ? 0.1 : 0.16, 0.008), new THREE.MeshBasicMaterial({ color: '#8a8a8a' })); l.position.set(i % 3 === 2 ? -0.03 : 0, 0.11 - i * 0.026, 0.001); p.add(l); }
  p.visible = false; rig.hold('R', p); rig.poseProps.speech = p;
}
