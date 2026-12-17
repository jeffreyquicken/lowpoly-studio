// Arm poses for the humanoid rig. Angles in radians: sh = shoulder [x, y, z], el = elbow [x, y, z].
// Written for the character's RIGHT arm (screen left); the left arm is mirrored (y and z negated).
// x < 0 swings the arm forward; z < 0 moves the right arm outward; el.z > 0 turns the forearm inward.
// A pose lists R, and optionally L; a missing side uses the stance's base pose.
// raise: shoulders up (m), tilt: head roll (rad), lean: torso pitch forward (rad).
const B_SIT = { sh: [-0.42, 0, -0.12], el: [-1.15, 0, 0.55] };     // forearms resting on a table, hands together
const B_STAND = { sh: [0.02, 0, -0.1], el: [-0.12, 0, 0] };        // arms hanging

export const BASE = { sit: 'rest', stand: 'rest' };

export const POSES = {
  rest:        { sit: { R: B_SIT }, stand: { R: B_STAND } },
  'palms-up':  { all: { R: { sh: [-0.5, 0, -0.28], el: [-1.0, 0, -0.35] }, tilt: 0.05 } },
  shrug:       { all: { R: { sh: [-0.25, 0, -0.4], el: [-1.45, 0, -0.7] }, raise: 0.035, tilt: 0.12 } },
  point:       { all: { R: { sh: [-1.4, 0, -0.08], el: [-0.08, 0, 0] } } },
  'finger-up': { all: { R: { sh: [-0.3, 0, -0.22], el: [-2.25, 0, 0.1] }, tilt: -0.04 } },
  'arms-crossed': { all: { R: { sh: [-0.35, 0, -0.06], el: [-1.65, 0, 1.25] }, L: { sh: [-0.3, 0, -0.08], el: [-1.55, 0, 1.15] } } },
  shake:       { all: { R: { sh: [-1.2, 0, -0.02], el: [-0.85, 0, 0.62] }, lean: 0.08 } },   // salting a plate in front of you (Marleen's pocket salt)
  phone:       { all: { R: { sh: [-0.5, 0, 0.02], el: [-1.75, 0, 0.55] }, tilt: 0.03 } },   // reading a message on a phone held at chest height (Dirk shows his phone)
  cup:         { all: { R: { sh: [-0.45, 0, 0.0], el: [-1.6, 0, 0.5] }, tilt: 0.02 } },   // holding a mulled-wine cup at chest height (Dirk shows his cup)
  speech:      { all: { R: { sh: [-0.55, 0, 0.05], el: [-1.55, 0, 0.45] }, tilt: -0.04 } },   // reading a sheet of paper at chest height, very formal (Dirk's Christmas speech, ep 014)
  lean:        { all: { R: { sh: [-0.6, 0, -0.1], el: [-1.0, 0, 0.6] }, lean: 0.12 } },
};

// Resolve a named pose for a stance into {R, L, raise, tilt, lean} with both arms filled in.
export function resolvePose(name, stance) {
  const p = POSES[name] ?? POSES.rest;
  const spec = p[stance] ?? p.all ?? {};
  const base = POSES.rest[stance].R;
  const mirror = (a) => ({ sh: [a.sh[0], -a.sh[1], -a.sh[2]], el: [a.el[0], -a.el[1], -a.el[2]] });
  return {
    R: spec.R ?? base,
    L: mirror(spec.L ?? (name === 'point' || name === 'finger-up' ? base : spec.R ?? base)),
    raise: spec.raise ?? 0, tilt: spec.tilt ?? 0, lean: spec.lean ?? 0,
  };
}
export const POSE_NAMES = Object.keys(POSES);
// Poses that hold a prop (phone, cup, speech sheet): they are in place from the start of the line instead of landing on the stressed word,
// so the prop doesn't pop in halfway through a sentence.
export const HELD_POSES = new Set(['phone', 'cup', 'speech']);
