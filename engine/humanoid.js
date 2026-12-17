// Generic low-poly humanoid: body, clothes, arm joints, a face with states and a talking mouth.
// A character file only supplies a spec (colours, proportions, hair, extras like glasses or a moustache).
import * as THREE from 'three';
import { resolvePose, BASE } from './poses.js';
import { hash, lerp } from './kit.js';

export const FACES = ['flat', 'wide', 'closed', 'side', 'frown', 'happy', 'smug', 'shout'];

// spec: { skin, skinDark, shirt, sleeve?, vest?, cardigan?, pants, shoes, belly (0..1), hair: {style, color, brow}, glasses,
//         lips?, nose? (scale), armL? {sit?, stand?: {sh, el}} (left arm locked, right-arm convention, e.g. holding a glass),
//         height? (scale), width? (torso x/z scale), cardigan?: true | 'jacket' (lapels), tie?, extras(kit, head, rig) }
// rig.torso is there for extras on the body (lanyard, scarf); rig.ticks: functions (t) called every frame (smoke).
// The returned rig has hands.R / hands.L (groups at the hands) and hold(side, obj, {upright}) for props like a glass.
export function buildHumanoid(kit, spec, stance = 'stand', seed = 1) {
  const { add, box, cyl, group, mat } = kit;
  const S = { belly: 0.5, sleeve: spec.shirt, skinDark: spec.skin, shoes: '#3b2a20', ...spec };
  const root = new THREE.Group();
  root.scale.setScalar(S.height ?? 1);
  const hips = group(root, [0, stance === 'sit' ? 0.5 : 0.9, 0]);

  // legs
  add(box(0.36, 0.16, 0.26), S.pants, [0, 0.04, 0], undefined, undefined, hips);
  for (const sx of [-1, 1]) {
    if (stance === 'sit') {
      add(box(0.15, 0.14, 0.45), S.pants, [sx * 0.11, 0.03, 0.18], undefined, undefined, hips);
      add(box(0.13, 0.45, 0.14), S.pants, [sx * 0.11, -0.23, 0.38], undefined, undefined, hips);
      add(box(0.13, 0.08, 0.24), S.shoes, [sx * 0.11, -0.46, 0.43], undefined, undefined, hips);
    } else {
      add(box(0.14, 0.84, 0.15), S.pants, [sx * 0.1, -0.44, 0], undefined, undefined, hips);
      add(box(0.13, 0.08, 0.26), S.shoes, [sx * 0.1, -0.86, 0.05], undefined, undefined, hips);
    }
  }

  // torso (pivot at the hips, so lean tips the whole upper body)
  const torso = group(hips);
  const W = S.width ?? 1; torso.scale.set(W, 1, W);
  const top = S.vest ?? S.shirt;
  add(cyl(0.2, 0.25, 0.56, 7), S.shirt, [0, 0.36, 0], undefined, undefined, torso);
  add(new THREE.SphereGeometry(0.25, 7, 5), top, [0, 0.23, 0.02 + 0.06 * S.belly], undefined, [1, 0.85, 0.8 + 0.3 * S.belly], torso);
  if (S.vest) {
    add(cyl(0.215, 0.265, 0.48, 7), S.vest, [0, 0.34, 0], undefined, undefined, torso);
    if (S.cardigan) {   // open front: blouse strip, button band on one side
      add(box(0.075, 0.42, 0.012), S.shirt, [0, 0.37, 0.258], [-0.12, 0, 0], undefined, torso);
      add(box(0.012, 0.42, 0.016), S.vestLine ?? '#1f3329', [0.044, 0.37, 0.26], [-0.12, 0, 0], undefined, torso);
      add(box(0.012, 0.42, 0.016), S.vestLine ?? '#1f3329', [-0.044, 0.37, 0.26], [-0.12, 0, 0], undefined, torso);
      if (S.cardigan === 'jacket') {
        for (const sx of [-1, 1]) add(box(0.06, 0.2, 0.02), S.vestLine ?? S.vest, [sx * 0.065, 0.52, 0.235], [-0.12, 0, sx * 0.35], undefined, torso);   // lapels
        add(box(0.022, 0.022, 0.012), S.buttons ?? '#222', [0.06, 0.28, 0.266], undefined, undefined, torso);
      } else for (let i = 0; i < 3; i++) add(box(0.022, 0.022, 0.012), S.buttons ?? '#e8dcc0', [0.06, 0.24 + i * 0.1, 0.258 - i * 0.012], undefined, undefined, torso);
      if (S.tie) { add(box(0.035, 0.3, 0.01), S.tie, [0, 0.45, 0.268], [-0.12, 0, 0], undefined, torso); add(box(0.045, 0.04, 0.02), S.tie, [0, 0.61, 0.25], undefined, undefined, torso); }
    } else add(box(0.012, 0.4, 0.012), S.vestLine ?? '#1f3329', [0, 0.38, 0.262], [-0.12, 0, 0], undefined, torso);
  }
  for (const sx of [-1, 1]) add(box(0.07, 0.035, 0.05), S.shirt, [sx * 0.04, 0.64, 0.15], [0.3, 0, sx * -0.5], undefined, torso);

  // arms: shoulder -> elbow -> hand
  const arms = {}, hands = {};
  for (const [side, sx] of [['R', -1], ['L', 1]]) {
    const sh = group(torso, [sx * 0.255, 0.56, 0]);
    add(new THREE.SphereGeometry(0.075, 7, 5), top, [0, 0, 0], undefined, undefined, sh);
    add(cyl(0.062, 0.058, 0.27, 7), S.sleeve, [0, -0.135, 0], undefined, undefined, sh);
    const el = group(sh, [0, -0.27, 0]);
    add(new THREE.SphereGeometry(0.058, 7, 5), S.sleeve, [0, 0, 0], undefined, undefined, el);
    add(cyl(0.056, 0.048, 0.28, 7), S.sleeve, [0, -0.14, 0], undefined, undefined, el);
    const hand = group(el, [0, -0.33, 0]);
    add(box(0.09, 0.11, 0.05), S.skin, [0, 0, 0], undefined, undefined, hand);
    arms[side] = { sh, el }; hands[side] = hand;
  }

  // neck + head
  add(cyl(0.07, 0.08, 0.1, 6), S.skin, [0, 0.69, 0.01], undefined, undefined, torso);
  const head = group(torso, [0, 0.86, 0.02]); head.scale.set(1 / W, 1, 1 / W);
  const H = (geo, c, p, r, s) => add(geo, c, p, r, s, head);
  H(new THREE.IcosahedronGeometry(0.16, 1), S.skin, [0, 0, 0], undefined, [1, 1.12, 0.95]);
  const hair = S.hair ?? { style: 'none' };
  if (hair.style === 'bald-rim') {
    H(cyl(0.162, 0.158, 0.09, 10, true, 0.55 * Math.PI, 0.9 * Math.PI), new THREE.MeshLambertMaterial({ color: hair.color, flatShading: true, side: THREE.DoubleSide }), [0, -0.01, -0.005], [0, Math.PI, 0]);
  } else if (hair.style === 'slick') {   // flat cap of hair, lower at the front than 'short'
    H(new THREE.SphereGeometry(0.172, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.5), hair.color, [0, 0.015, -0.02], [-0.5, 0, 0], [1.02, 1.0, 1.04]);
  } else if (hair.style === 'short' || hair.style === 'bob') {
    H(new THREE.SphereGeometry(0.172, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.5), hair.color, [0, 0.025, -0.01], [-0.25, 0, 0], [1, 1.1, 1.02]);
    if (hair.style === 'bob') for (const sx of [-1, 1]) H(box(0.05, 0.2, 0.2), hair.color, [sx * 0.15, -0.04, -0.03]);
  }
  const eyes = [], lids = [], brows = [];
  for (const sx of [-1, 1]) {
    H(box(0.04, 0.07, 0.05), S.skinDark, [sx * 0.158, -0.01, 0], [0, 0, sx * -0.15]);          // ears
    H(box(0.03, 0.022, 0.006), '#f3efe6', [sx * 0.058, 0.025, 0.147]);                          // eye white
    eyes.push(H(box(0.016, 0.018, 0.01), '#1d1d1d', [sx * 0.058, 0.025, 0.151]));              // pupil
    lids.push(H(box(0.034, 0.024, 0.008), S.skinDark, [sx * 0.058, 0.03, 0.156]));             // eyelid (scaled per face)
    brows.push(H(box(0.042, S.browH ?? 0.012, 0.012), hair.brow ?? hair.color ?? '#555', [sx * 0.058, 0.058, 0.15]));
  }
  const n = S.nose ?? 1;
  H(new THREE.CylinderGeometry(0.014, 0.03, 0.07, 4), S.skinDark, [0, -0.005 * (1 - n), 0.162 + 0.008 * n], [-0.35, Math.PI / 4, 0], [n, n, 0.8 * n]); // nose
  if (S.glasses) {
    for (const sx of [-1, 1]) {
      for (const [x, y, w, h] of [[0, 0.025, 0.075, 0.008], [0, -0.025, 0.075, 0.008], [-0.036, 0, 0.008, 0.05], [0.036, 0, 0.008, 0.05]])
        H(box(w, h, 0.01), S.glasses, [sx * 0.058 + x, 0.025 + y, 0.162]);
      H(box(0.006, 0.006, 0.15), S.glasses, [sx * 0.098, 0.03, 0.08]);
    }
    H(box(0.04, 0.008, 0.01), S.glasses, [0, 0.035, 0.165]);
  }
  const mouth = H(box(S.lips ? 0.056 : 0.05, S.lips ? 0.011 : 0.008, 0.012), S.lips ?? '#5a2a24', [0, -0.106, 0.138]);
  mouth.castShadow = false;
  const mw = S.lips ? 0.056 : 0.05, mh = S.lips ? 0.011 : 0.008;
  const teeth = H(box(mw * 0.8, 0.012, 0.006), '#f4f1e8', [0, -0.1, 0.141]); teeth.castShadow = false; teeth.visible = false;   // upper teeth (face `shout`)
  const corners = [-1, 1].map(sx => { const c = H(box(0.018, mh, 0.012), S.lips ?? '#5a2a24', [sx * (mw / 2 + 0.003), -0.1, 0.137], [0, 0, sx * 0.6]); c.castShadow = false; return c; });   // smile corners (face `smug`)

  // props: hold(side, obj, {upright}) parents obj to a hand; upright props stay level whatever the arm does
  const upright = [];
  const _q = new THREE.Quaternion(), _r = new THREE.Quaternion();
  function hold(side, obj, { upright: up = false } = {}) { hands[side].add(obj); if (up) upright.push(obj); return obj; }
  const ticks = [];
  const poseProps = {};   // pose name -> prop shown only while the rig is in that pose (e.g. Marleen's pocket salt)
  const rig = { root, head, torso, hands, hold, ticks, stance, poseProps };
  S.extras?.(kit, head, rig);

  // ---------------------------------------------------------------- per-frame update
  // st: { t, from, to, k (pose blend, may overshoot), face, mouth 0..1, nod 0..1 }
  const FACE = {
    flat:   { open: 0.45, brow: 0, browRot: 0, look: 0 },
    wide:   { open: 1.0, brow: 0.012, browRot: 0, look: 0 },
    closed: { open: 0.0, brow: -0.002, browRot: 0, look: 0 },
    side:   { open: 0.45, brow: 0, browRot: 0, look: 0.007 },
    frown:  { open: 0.5, brow: -0.006, browRot: 0.28, look: 0 },
    happy:  { open: 0.3, brow: 0.006, browRot: -0.15, look: 0 },
    smug:   { open: 0.28, brow: 0.002, browRot: -0.1, look: 0, smile: [0.4, 1], browUp: 0.01, tilt: 0.06 },   // half-lidded, lopsided grin, one brow up
    shout:  { open: 0.7, brow: -0.002, browRot: -0.55, browScale: [1.2, 2.2], look: 0, mouthMin: 0.85, mouthGain: 6.5, mouthWide: 1.7, teeth: true, tilt: -0.04 },   // angry: glaring eyes, thick brows with the inner ends pulled down, mouth wide open with the upper teeth showing (Dirk snaps, ep 021). Note: positive browRot raises the inner ends (worried), negative = angry
  };
  function update(st) {
    const A = resolvePose(st.from ?? BASE[stance], stance), Bp = resolvePose(st.to ?? BASE[stance], stance), k = st.k ?? 1;
    const lock = S.armL?.[stance];
    if (lock) A.L = Bp.L = { sh: [lock.sh[0], -lock.sh[1], -lock.sh[2]], el: [lock.el[0], -lock.el[1], -lock.el[2]] };
    for (const side of ['R', 'L']) {
      const a = A[side], b = Bp[side], { sh, el } = arms[side];
      sh.rotation.set(lerp(a.sh[0], b.sh[0], k), lerp(a.sh[1], b.sh[1], k), lerp(a.sh[2], b.sh[2], k));
      el.rotation.set(lerp(a.el[0], b.el[0], k), lerp(a.el[1], b.el[1], k), lerp(a.el[2], b.el[2], k));
      sh.position.y = 0.56 + lerp(A.raise, Bp.raise, k);
    }
    const t = st.t;
    torso.rotation.x = lerp(A.lean, Bp.lean, k) + 0.01 * Math.sin(t * 1.3);
    torso.scale.y = 1 + 0.006 * Math.sin(t * 1.7);
    head.rotation.set(0.03 + 0.09 * (st.nod ?? 0), 0.04 * Math.sin(t * 0.45 + seed), lerp(A.tilt, Bp.tilt, k) + 0.015 * Math.sin(t * 0.7));
    // face + blinks (seeded, ~every 3.5 s)
    const f = FACE[st.face] ?? FACE.flat;
    const cyc = Math.floor(t / 3.5), b0 = cyc * 3.5 + 0.4 + hash(cyc, seed) * 2.4;
    const open = t > b0 && t < b0 + 0.13 ? 0 : f.open;
    lids.forEach((l, i) => { const h = Math.max(0.0005, (1 - open) * 0.024); l.scale.y = h / 0.024; l.position.y = 0.036 - h / 2; });
    eyes.forEach((e, i) => { e.position.x = (i ? 1 : -1) * 0.058 + f.look; });
    brows.forEach((b, i) => { b.position.y = 0.058 + f.brow + (i ? f.browUp ?? 0 : 0); b.rotation.z = (i ? -1 : 1) * f.browRot; b.scale.set(f.browScale?.[0] ?? 1, f.browScale?.[1] ?? 1, 1); });
    const m = Math.min(1, Math.max(f.mouthMin ?? 0, st.mouth ?? 0));
    const mg = f.mouthGain ?? 3.2;
    mouth.scale.y = 1 + m * mg; mouth.scale.x = f.mouthWide ?? 1; mouth.position.y = -0.106 - m * 0.012 * mg / 3.2;
    teeth.visible = !!f.teeth; if (f.teeth) { teeth.scale.x = f.mouthWide ?? 1; teeth.position.y = mouth.position.y + mh * (1 + m * mg) / 2 - 0.007; }
    const sm = f.smile ?? [0, 0];
    mouth.rotation.z = (sm[1] - sm[0]) * 0.12;
    corners.forEach((c, i) => { c.visible = sm[i] > 0; c.position.y = -0.106 + 0.004 + 0.006 * sm[i]; });
    head.rotation.z += f.tilt ?? 0;
    for (const [name, o] of Object.entries(poseProps)) o.visible = (st.to === name && k > 0.4) || (st.from === name && k < 0.6);   // also stays while the pose carries over from the previous line (no blink between two lines with the same pose)
    for (const f of ticks) f(t);
    if (upright.length) {
      root.updateWorldMatrix(true, true); root.getWorldQuaternion(_r);
      for (const o of upright) { o.parent.getWorldQuaternion(_q); o.quaternion.copy(_q.invert().multiply(_r)); }
    }
  }
  rig.update = update;
  update({ t: 0 });
  return rig;
}
