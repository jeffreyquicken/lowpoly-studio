// Episode renderer. Every frame comes from drawFrame(t); nothing depends on the previous frame.
// URL: /engine/index.html?ep=episodes/<id>   (&t=12.5 for a single still, otherwise click to play with voice)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { makeKit, easeOutBack, smooth, lerp } from './kit.js';
import { CHARACTERS, SETS } from './registry.js';
import { resolveTimeline } from './timeline.js';
import { HELD_POSES } from './poses.js';
import { drawCaption, drawHook } from './captions.js';

const FORMATS = { '9:16': [1080, 1920], '16:9': [2560, 1440] };   // 16:9 = YouTube banner size
const FPS = 30;
const qs = new URLSearchParams(location.search);
const ep = qs.get('ep');
const episode = await fetch(`/${ep}/episode.json`).then(r => r.json());
const [W, H] = FORMATS[episode.format ?? '9:16'];
const timings = await fetch(`/${ep}/timings.json`).then(r => r.json());
const L = resolveTimeline(episode, timings);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });   // alpha: plate sets (decision 0003)
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, W / H, 0.05, 80);
const kit = makeKit(1234);

// sets used in this episode, each at its own spot in the world; only the active one is visible
const sets = {};
[...new Set(L.map(l => l.set))].forEach((name, i) => {
  const s = SETS[name].build(kit); s.group.position.x = i * 60; s.group.visible = false; scene.add(s.group); sets[name] = s;
});
// one rig per (character, stance)
const rigs = {};
const rigFor = (id, stance) => {
  const k = `${id}|${stance}`;
  if (!rigs[k]) { const r = CHARACTERS[id].build(kit, stance); r.root.visible = false; scene.add(r.root); rigs[k] = r; }
  return rigs[k];
};
// plate sets (real photo or clip behind the 3D layer, decisions 0003/0004): load the photo, or the tracked camera of a clip
const loadImg = (src) => { const img = new Image(); img.src = src; return img.decode().then(() => img); };
await Promise.all(Object.values(sets).filter(s => s.plate).map(async s => {
  const P = s.plate;
  if (!P.track && !P.frames) { P.img = await loadImg(P.src); return; }
  if (P.track) {
    const g = await new GLTFLoader().loadAsync(P.track);             // camera solved in Blender (tools/track), keyframe f at f / fps s
    P.cam = g.cameras[0]; P.root = g.scene; P.mixer = new THREE.AnimationMixer(g.scene); P.mixer.clipAction(g.animations[0]).play();
  }                                                                   // frames without track: a clip from a fixed camera (tripod), calibrated like a photo
  P.cache = new Map();
  P.frameImg = (f) => { if (!P.cache.has(f)) P.cache.set(f, loadImg(`${P.frames}${String(f).padStart(4, '0')}.jpg`)); return P.cache.get(f); };
}));
const anchorOf = (l, c, j) => { const set = sets[l.set]; return set.anchors[c.at ?? Object.keys(set.anchors)[j]]; };
L.forEach(l => l.cast.forEach((c, j) => rigFor(c.id, anchorOf(l, c, j).stance)));

const CHAR_SHOT = {               // relative to the speaker's head: distance, side offset, height offset, look-at offset, fov
  face:   { d: 1.05, dx: 0.04, dy: -0.01, ly: -0.02, fov: 30 },
  close:  { d: 1.2,  dx: 0.1,  dy: -0.03, ly: -0.09, fov: 38 },
  medium: { d: 2.0,  dx: 0.5,  dy: -0.11, ly: -0.24, fov: 46 },
  full:   { d: 3.6,  dx: 0.6,  dy: -0.35, ly: -0.6,  fov: 50 },
};
const PLATE_CROP = {             // character shots in a plate set = crops around the speaker's head: zoom, head height in the crop (0 = top)
  face: { z: 7, hy: 0.42 }, close: { z: 5, hy: 0.36 }, medium: { z: 3.2, hy: 0.3 }, full: { z: 2.0, hy: 0.25 },
};
const v3 = (a) => new THREE.Vector3(...a);
const lineAt = (t) => { let i = 0; while (i + 1 < L.length && t >= L[i + 1].start) i++; return i; };

async function drawFrame(t) {
  const i = lineAt(t), l = L[i], prev = i > 0 ? L[i - 1] : null;
  const next = L[i + 1]?.start ?? timings.duration;
  const u = Math.min(1, Math.max(0, (t - l.start) / Math.max(0.001, next - l.start)));
  const set = sets[l.set];
  for (const [n, s] of Object.entries(sets)) s.group.visible = n === l.set;

  // the set updates first: a set may move an anchor (a car with the driver in it, ep 020)
  set.update(t, l.params, l.beat ? { name: l.beat.name, t: t - (l.start + (l.beat.at ?? 0)) } : null);

  // characters
  Object.values(rigs).forEach(r => { r.root.visible = false; });
  const frame = Math.min(timings.env.length - 1, Math.max(0, Math.round(t * FPS)));
  let speakerRig = null;
  l.cast.forEach((c, j) => {
    const a = anchorOf(l, c, j), r = rigFor(c.id, a.stance);
    r.root.visible = true;
    r.root.position.copy(set.group.position).add(v3(a.pos)); r.root.rotation.set(0, a.ry ?? 0, 0);
    const speaking = c.id === l.speaker;
    if (speaking) speakerRig = r;
    const held = speaking && HELD_POSES.has(l.pose);   // held props: in place from the line start (cut), not on the stressed word
    const t0 = held ? l.start - 0.4 : Math.max(l.start, l.stressT - 0.35), dur = held ? 0.4 : Math.max(0.15, l.stressT - t0);
    const from = speaking && prev && prev.set === l.set && prev.speaker === c.id ? prev.pose : 'rest';
    r.update({
      t, from, to: speaking ? l.pose : 'rest', k: easeOutBack((t - t0) / dur),
      face: speaking ? l.face : (c.face ?? 'flat'),
      mouth: speaking && l.mouth && t >= l.start && t <= l.end + 0.05 ? timings.env[frame] : 0,
      nod: speaking && l.stress ? Math.max(0, 1 - Math.abs(t - l.stressT - 0.08) / 0.18) : 0,
    });
  });
  if (!speakerRig && l.cast[0]) speakerRig = rigFor(l.cast[0].id, anchorOf(l, l.cast[0], 0).stance);

  scene.background = set.plate ? null : new THREE.Color(set.bg);   // after update: a set may change its sky per param (street `night`)
  scene.fog = set.fog && !set.plate ? new THREE.Fog(...set.fog) : null;
  scene.updateMatrixWorld(true);

  if (set.plate) {
    const P = set.plate;
    if (P.track) {                                                    // clip time: episode time, or the shot's own piece of the clip
      const s = set.shots[l.shot], tau = s?.clip != null ? s.clip + (t - l.start) : t + (P.offset ?? 0);
      P.f = Math.min(P.count, Math.max(1, Math.floor(tau * P.fps) + 1));
      P.img = await P.frameImg(P.f);
    } else if (P.frames) {                                            // fixed-camera clip shorter than the episode: every line plays its own piece,
      const s = set.shots[l.shot], span = P.count / P.fps, len = next - l.start;   // starting at the shot's `clip` or a per-line offset, wrapping only if the line is longer than the clip
      const off = s?.clip ?? (len < span ? (i * 2.9) % (span - len) : 0);
      const tau = (off + (t - l.start)) % span;
      P.f = Math.min(P.count, Math.max(1, Math.floor(tau * P.fps) + 1));
      P.img = await P.frameImg(P.f);
    }
    drawPlate(set, l, u, speakerRig, t); return;
  }

  // camera
  camera.clearViewOffset(); camera.aspect = W / H;
  let pos, look, fov;
  const s = set.shots[l.shot];
  if (s) {
    const a = s.from ?? s, b = s.to ?? s, k = smooth(u / (s.over ?? 1));
    pos = v3(a.pos).lerp(v3(b.pos), k).add(set.group.position);
    look = v3(a.look).lerp(v3(b.look), k).add(set.group.position);
    fov = lerp(a.fov, b.fov, k);
  } else {
    const p = CHAR_SHOT[l.shot] ?? CHAR_SHOT.medium;
    const head = speakerRig.head.getWorldPosition(new THREE.Vector3());
    const ry = speakerRig.root.rotation.y, fwd = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)), right = new THREE.Vector3(Math.cos(ry), 0, -Math.sin(ry));
    pos = head.clone().addScaledVector(fwd, p.d).addScaledVector(right, p.dx).add(new THREE.Vector3(0, p.dy, 0));
    look = head.clone().add(new THREE.Vector3(0, p.ly, 0)); fov = p.fov;
  }
  if (!s?.from) pos = look.clone().add(pos.clone().sub(look).multiplyScalar(1 - 0.05 * u));   // slow push-in
  camera.fov = fov; camera.position.copy(pos); camera.lookAt(look); camera.updateProjectionMatrix();

  renderer.render(scene, camera);
  ctx.drawImage(renderer.domElement, 0, 0, W, H);
  overlays(l, t);
}
const overlays = (l, t) => { if (!qs.has('nocap')) { drawCaption(ctx, W, H, l, t); drawHook(ctx, W, H, episode.hook, t); } };

// Plate set: the 3D camera is the photo's camera (or, for a tracked clip, the solved camera of the current frame). A shot is a crop of the photo; the same crop goes to the
// 3D frustum (setViewOffset), so characters stay glued to the ground. Slow push-in = zooming the crop.
function drawPlate(set, l, u, speakerRig, t) {
  const P = set.plate;
  camera.clearViewOffset(); camera.aspect = P.w / P.h;
  if (P.track) {                                                      // tracked clip: the solved camera of this frame
    P.mixer.setTime(P.f / P.fps); P.root.updateMatrixWorld(true);
    P.cam.matrixWorld.decompose(camera.position, camera.quaternion, new THREE.Vector3());
    camera.position.add(set.group.position); camera.fov = P.cam.fov;
  } else {
    camera.fov = P.fov;
    camera.position.copy(v3(P.pos)).add(set.group.position); camera.rotation.set(P.pitch, P.yaw ?? 0, 0, 'YXZ');
  }
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const h0 = Math.min(P.h, P.w * H / W), w0 = h0 * W / H;          // largest crop with the output aspect
  let cx, cy, z;
  const s = set.shots[l.shot];
  if (s) [cx, cy, z] = s.crop;
  else {
    const c = PLATE_CROP[l.shot] ?? PLATE_CROP.medium;
    const head = speakerRig.head.getWorldPosition(new THREE.Vector3()).project(camera);
    z = c.z; cx = (head.x + 1) / 2 * P.w; cy = (1 - head.y) / 2 * P.h + (0.5 - c.hy) * h0 / z;
  }
  z *= 1 + 0.05 * u;
  const w = w0 / z, h = h0 / z;
  const x = Math.min(P.w - w, Math.max(0, cx - w / 2)), y = Math.min(P.h - h, Math.max(0, cy - h / 2));
  camera.setViewOffset(P.w, P.h, x, y, w, h);
  renderer.setClearColor(0x000000, 0);
  renderer.render(scene, camera);
  ctx.clearRect(0, 0, W, H);
  const up = W / w;                                                   // > 1: the photo is upscaled, soften it (depth of field)
  ctx.filter = up > 1 && P.blur ? `blur(${((up - 1) * P.blur).toFixed(2)}px)` : 'none';
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(P.img, x, y, w, h, 0, 0, W, H);
  ctx.filter = 'none';
  ctx.drawImage(renderer.domElement, 0, 0, W, H);
  overlays(l, t);
}

const out = document.getElementById('c'); out.width = W; out.height = H; out.style.aspectRatio = `${W} / ${H}`;
const ctx = out.getContext('2d');
Object.assign(window, { drawFrame, DURATION: timings.duration, FPS, LINES: L.map(({ i, start, end, stressT, shot, set, words }) => ({ i, start, end, stressT, shot, set, words: words.length > 0 })) });
await drawFrame(+(qs.get('t') ?? 0));
window.ready = true;

// interactive preview: click to play with the voice
const audio = new Audio(`/${ep}/audio/voice.wav`);
out.addEventListener('click', () => {
  if (!audio.paused) { audio.pause(); return; }
  audio.play();
  const loop = () => { if (audio.paused) return; drawFrame(audio.currentTime); requestAnimationFrame(loop); };
  loop();
});
