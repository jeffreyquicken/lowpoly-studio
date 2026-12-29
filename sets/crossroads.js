// A Flemish crossroads without signs (ep 020, voorrang van rechts): two roads crossing, corner blocks of terraced houses, four generic cars waiting
// one on each arm, a queue behind Dirk's car, a tiny car that shoots out of the side street, a pigeon. No real street, no brands.
// Dirk's grey estate car stands on the north arm facing south (towards the camera); Dirk sits in it at `driver`. Everybody has someone on his right.
// Params: `night` 0/1 (dark sky, lamppost on, car interiors lit), `queue` 0/1 (six cars behind Dirk's), `counter` 0/1 (on-screen counter: 11 side streets, 400 m, 20 min),
//   `south` 0/1 (default 1; 0 hides the south car so the low shots from the south arm are not blocked by it)
// Beats: `shoot` (the tiny car crosses from the right, Dirk's car brakes hard, ~1.5 s), `crawl` (Dirk's car and the queue creep forward in stop-and-go steps),
//        `count` (the counter rows tick up one after the other: 1.3 s, from 1.5 s, from 3.3 s), `pigeon` (a pigeon walks across the junction, 2.4 s)
// Anchors: `driver` (Dirk behind the wheel of the north car, car at rest), `center` (Marleen in the middle of the junction, cava in hand)
// Shots: `top` (straight down on the four cars), `drive` (from the south: Dirk's car coming at the junction), `queue` (Dirk's car + the queue behind it), `count` (as queue, higher, counter on),
//        `night` (Marleen in the junction, four lit cars), `end` (low, the pigeon crosses)
import * as THREE from 'three';
import { smooth, hash, lerp } from '../engine/kit.js';

export const meta = {
  name: 'crossroads',
  anchors: ['driver', 'center'],
  shots: ['top', 'drive', 'queue', 'count', 'night', 'end'],
  beats: ['shoot', 'crawl', 'count', 'pigeon'],
  params: ['night', 'queue', 'counter', 'south'],
};

const ROAD = 1.35;          // half road width
const REST = -2.85;         // z of Dirk's car centre at rest (nose at the stop line)
const SPACING = 3.7;        // queue spacing

export function build(kit) {
  const { add, box, cyl, tex, texMat, group, DEG } = kit;
  const G = new THREE.Group();
  const A = (geo, m, p, r, s, parent = G) => add(geo, m, p, r, s, parent);

  // ------------------------------------------------------------------ ground
  const asphalt = tex(32, 32, (g, w, h, rand) => {
    g.fillStyle = '#5d5f63'; g.fillRect(0, 0, 32, 32);
    for (let i = 0; i < 90; i++) { g.fillStyle = rand() < 0.5 ? '#55575b' : '#66686c'; g.fillRect(rand() * 32 | 0, rand() * 32 | 0, 1, 1); }
  }, [14, 3]);
  const asphaltB = asphalt.clone(); asphaltB.needsUpdate = true; asphaltB.repeat.set(3, 14);
  const tiles = tex(32, 32, (g) => {
    g.fillStyle = '#b9b4aa'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#a19c92'; g.fillRect(0, 15, 32, 1); g.fillRect(15, 0, 1, 32); g.fillRect(0, 31, 32, 1); g.fillRect(31, 0, 1, 32);
  }, [8, 8]);
  A(new THREE.PlaneGeometry(40, ROAD * 2), texMat(asphalt), [0, 0, 0], [-90 * DEG, 0, 0]);
  A(new THREE.PlaneGeometry(ROAD * 2, 40), texMat(asphaltB), [0, 0.002, 0], [-90 * DEG, 0, 0]);
  A(box(ROAD * 2, 0.004, ROAD * 2), '#5d5f63', [0, 0.004, 0]);                                       // junction square hides the texture seam
  const KERB = 0.12;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {                                              // four corner blocks (pavement slabs)
    A(box(18.65, KERB, 18.65), texMat(tiles), [sx * (ROAD + 9.325), KERB / 2, sz * (ROAD + 9.325)]);
  }
  // dashed lines (centre) on both roads, none inside the junction; stop lines
  for (let d = ROAD + 0.5; d < 18; d += 2.0) for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    A(box(sx ? 1.0 : 0.09, 0.006, sz ? 1.0 : 0.09), '#e9e6dc', [sx * d, 0.006, sz * d]);
  }

  // ------------------------------------------------------------------ houses: two terraced rows per corner block
  const BRICKS = ['#9a4a35', '#7a5a46', '#c9b48a', '#efe9dd', '#8c3f30', '#a8683f', '#6f6f72', '#b9654a'];
  const ROOFS = ['#5a4640', '#4a3f3c', '#6a4a40', '#3f4448'];
  const houses = group(G);
  let hi = 0;
  const house = (x, z, w, d, rot, hgt) => {
    const h = group(houses, [x, KERB, z], [0, rot, 0]);
    A(box(w, hgt, d), BRICKS[hi % BRICKS.length], [0, hgt / 2, 0], undefined, undefined, h);
    // pitched roof, ridge along the row (local x)
    const rc = ROOFS[hi % ROOFS.length];
    for (const s of [-1, 1]) A(box(w + 0.04, 0.09, d * 0.62), rc, [0, hgt + d * 0.14, s * d * 0.24], [s * 0.62, 0, 0], undefined, h);
    A(box(0.32, 0.9, 0.32), '#7a6a60', [w * 0.2, hgt + 0.5, 0], undefined, undefined, h);             // chimney
    for (const wx of [-0.55, 0.55]) A(box(0.5, 0.7, 0.04), '#3c4a58', [wx, hgt * 0.62, d / 2 + 0.01], undefined, undefined, h);   // windows on the street side
    A(box(0.6, 1.2, 0.05), '#3a2d28', [0, 0.6, d / 2 + 0.01], undefined, undefined, h);               // door
    hi++;
  };
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    // row along the east-west road (facing it), starting past the corner
    for (let k = 0; k < 4; k++) house(sx * (3.4 + k * 2.3), sz * (ROAD + 1.9), 2.3, 3.2, sz > 0 ? Math.PI : 0, 3.2 + hash(hi, 5) * 0.8);
    // row along the north-south road (facing it)
    for (let k = 0; k < 4; k++) house(sx * (ROAD + 1.9), sz * (6.4 + k * 2.3), 2.3, 3.2, sx > 0 ? -Math.PI / 2 : Math.PI / 2, 3.2 + hash(hi, 7) * 0.8);
  }

  // ------------------------------------------------------------------ cars (generic, no brand): length 3, driver left, +z is forward
  const SKIN = ['#e8b894', '#d9a47e', '#f0c8a8', '#c98d68'], HAIR = ['#3a2a20', '#7a7a7a', '#1d1d1d', '#a05a2a'];
  const glassMat = () => new THREE.MeshLambertMaterial({ color: '#9fc3d6', transparent: true, opacity: 0.3, depthWrite: false, emissive: '#000000' });
  const glasses = [];
  const figure = (parent, x, z, i) => {                                                               // simple low-poly driver silhouette
    const f = group(parent, [x, 0.5, z]);
    A(box(0.42, 0.55, 0.26), ['#4b5a6b', '#6b4b4b', '#4b6b55', '#5a4b6b'][i % 4], [0, 0.3, 0], undefined, undefined, f);
    const hd = group(f, [0, 0.74, 0]);
    A(new THREE.IcosahedronGeometry(0.15, 0), SKIN[i % 4], [0, 0, 0], undefined, [1, 1.15, 1], hd);
    A(box(0.3, 0.09, 0.3), HAIR[i % 4], [0, 0.13, -0.02], undefined, undefined, hd);
    for (const sx of [-1, 1]) A(box(0.04, 0.035, 0.01), '#111', [sx * 0.05, 0.02, 0.14], undefined, undefined, hd);
    return hd;
  };
  const car = (color, { driverFigure = -1, estate = false } = {}) => {
    const c = group(null);
    A(box(1.45, 0.2, 3.0), color, [0, 0.38, 0], undefined, undefined, c);                           // chassis (the cabin stays open between the doors)
    A(box(1.45, 0.32, 0.9), color, [0, 0.62, 1.05], undefined, undefined, c);                       // hood
    A(box(1.45, 0.46, 0.95), color, [0, 0.74, -1.02], undefined, undefined, c);                     // rear / tailgate
    A(box(1.4, 0.34, 0.5), '#2d3036', [0, 0.78, 0.5], undefined, undefined, c);                     // dashboard
    for (const sx of [-1, 1]) A(box(0.07, 0.34, 1.35), color, [sx * 0.69, 0.78, -0.2], undefined, undefined, c);   // doors
    A(box(1.38, 0.06, 1.0), '#2d3036', [0, 0.46, -0.1], undefined, undefined, c);                   // floor, seen from above through the open top
    // cabin: roof, pillars, translucent windshield
    A(box(1.5, 0.07, 1.25 + (estate ? 0.45 : 0)), color, [0, 1.62, -0.28 - (estate ? 0.22 : 0)], undefined, undefined, c);
    for (const sx of [-1, 1]) {
      A(box(0.07, 0.85, 0.07), color, [sx * 0.7, 1.18, 0.55], [-0.55, 0, 0], undefined, c);           // A pillars (leaning back)
      A(box(0.07, 0.8, 0.07), color, [sx * 0.7, 1.2, -0.85 - (estate ? 0.45 : 0)], undefined, undefined, c);   // rear pillars
    }
    const ws = glassMat(); glasses.push(ws);
    A(box(1.34, 0.92, 0.025), ws, [0, 1.18, 0.55], [-0.5, 0, 0], undefined, c);
    const rs = glassMat(); glasses.push(rs);
    A(box(1.34, 0.7, 0.025), rs, [0, 1.2, -0.87 - (estate ? 0.45 : 0)], [0.1, 0, 0], undefined, c);   // rear window
    for (const [wx, wz] of [[-0.74, 1.0], [0.74, 1.0], [-0.74, -0.95], [0.74, -0.95]]) A(cyl(0.3, 0.3, 0.2, 10), '#1e1e1e', [wx, 0.3, wz], [0, 0, 90 * DEG], undefined, c);
    for (const sx of [-1, 1]) {
      A(box(0.22, 0.12, 0.04), '#fff6d8', [sx * 0.5, 0.66, 1.52], undefined, undefined, c);          // headlights
      A(box(0.22, 0.1, 0.04), '#b3302a', [sx * 0.5, 0.78, -1.52], undefined, undefined, c);          // tail lights
    }
    A(new THREE.TorusGeometry(0.17, 0.022, 6, 12), '#1d1d1d', [0.32, 1.0, 0.2], [-0.9, 0, 0], undefined, c);   // steering wheel (driver on the left = +x when heading +z)
    A(box(0.5, 0.16, 0.5), '#3a3d44', [0.32, 0.5, -0.12], undefined, undefined, c);                 // seat
    A(box(0.5, 0.55, 0.12), '#3a3d44', [0.32, 0.8, -0.4], [0.12, 0, 0], undefined, c);
    A(box(0.5, 0.16, 0.5), '#3a3d44', [-0.32, 0.5, -0.12], undefined, undefined, c);
    A(box(0.5, 0.55, 0.12), '#3a3d44', [-0.32, 0.8, -0.4], [0.12, 0, 0], undefined, c);
    const light = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.03, 0.2), new THREE.MeshBasicMaterial({ color: '#ffe9b0' })); light.position.set(0, 1.58, -0.1); light.visible = false; c.add(light);
    const heads = [];
    if (driverFigure >= 0) heads.push(figure(c, 0.32, -0.12, driverFigure));
    c.userData = { light, heads };
    return c;
  };
  const cars = [];
  const place = (c, x, z, ry) => { c.position.set(x, 0, z); c.rotation.y = ry; G.add(c); cars.push(c); return c; };
  const dirkCar = place(car('#7b8088', { estate: true }), 0, REST, 0);                               // north arm, facing south, no figure: Dirk is a character
  const east = place(car('#b8412f', { driverFigure: 0 }), -REST, 0, -Math.PI / 2);                   // east arm, heading west
  const south = place(car('#2f5f8f', { driverFigure: 1 }), 0, -REST, Math.PI);                       // south arm, heading north
  const west = place(car('#d8c8a0', { driverFigure: 2 }), REST, 0, Math.PI / 2);                     // west arm, heading east
  const FOUR = [dirkCar, east, south, west];
  // queue behind Dirk's car (north): six cars facing south
  const QCOL = ['#3f6f4f', '#a8a39a', '#8a3b5a', '#3a3d44', '#c79a3b', '#5b7fa3'];
  const queue = QCOL.map((col, i) => { const c = car(col, { driverFigure: 3 - (i % 4) + (i % 2), estate: i % 2 === 0 }); c.rotation.y = 0; G.add(c); return c; });
  // the tiny car that shoots out of the east side street, heading west
  const tiny = group(G);
  A(box(0.95, 0.42, 1.7), '#f0c030', [0, 0.4, 0], undefined, undefined, tiny);
  A(box(0.85, 0.34, 0.9), '#f0c030', [0, 0.78, -0.1], undefined, undefined, tiny);
  A(box(0.78, 0.26, 0.85), '#3c4a58', [0, 0.8, -0.1], undefined, undefined, tiny);
  for (const [wx, wz] of [[-0.5, 0.55], [0.5, 0.55], [-0.5, -0.55], [0.5, -0.55]]) A(cyl(0.2, 0.2, 0.14, 10), '#1e1e1e', [wx, 0.2, wz], [0, 0, 90 * DEG], undefined, tiny);
  const tinyHead = figure(tiny, 0, -0.05, 2); tinyHead.parent.position.y = 0.55;
  tiny.rotation.y = -Math.PI / 2; tiny.visible = false;

  // ------------------------------------------------------------------ pigeon
  const pigeon = group(G); pigeon.visible = false;
  A(new THREE.IcosahedronGeometry(0.16, 0), '#8a8f98', [0, 0.22, 0], undefined, [1, 0.85, 1.5], pigeon);
  const pHead = group(pigeon, [0, 0.36, 0.2]);
  A(new THREE.IcosahedronGeometry(0.09, 0), '#6d7380', [0, 0, 0], undefined, undefined, pHead);
  A(box(0.03, 0.03, 0.08), '#d9a24a', [0, -0.01, 0.09], undefined, undefined, pHead);
  A(box(0.2, 0.05, 0.22), '#5f646e', [0, 0.26, -0.22], undefined, undefined, pigeon);
  const legs = [-1, 1].map(s => A(box(0.025, 0.14, 0.025), '#c06a5a', [s * 0.05, 0.07, 0.02], undefined, undefined, pigeon));

  // ------------------------------------------------------------------ counter (HUD plane in front of the `count` camera)
  const cv = document.createElement('canvas'); cv.width = 768; cv.height = 360;
  const cvx = cv.getContext('2d');
  const hudTex = new THREE.CanvasTexture(cv); hudTex.colorSpace = THREE.SRGBColorSpace;
  const hud = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.29), new THREE.MeshBasicMaterial({ map: hudTex, transparent: true, depthTest: false, depthWrite: false, fog: false }));
  hud.renderOrder = 10; hud.visible = false; G.add(hud);
  const drawHud = (ks) => {
    cvx.clearRect(0, 0, 768, 360);
    cvx.fillStyle = 'rgba(14,16,22,0.82)'; cvx.beginPath(); cvx.roundRect(0, 0, 768, 360, 34); cvx.fill();
    const rows = [[Math.round(11 * ks[0]), 'side streets', ks[0]], [Math.round(400 * ks[1]), 'meters', ks[1]], [Math.round(20 * ks[2]), 'minutes', ks[2]]];
    cvx.textBaseline = 'middle';
    rows.forEach(([n, label, k], r) => {
      if (k <= 0) return;                                                                            // a row appears when its number starts counting
      const y = 62 + r * 118;
      cvx.font = 'bold 84px "Arial Black", Arial, sans-serif'; cvx.textAlign = 'right'; cvx.fillStyle = '#ffd23c'; cvx.fillText(String(n), 250, y);
      cvx.font = 'bold 58px "Arial Black", Arial, sans-serif'; cvx.textAlign = 'left'; cvx.fillStyle = '#ffffff'; cvx.fillText(label, 280, y + 4);
    });
    hudTex.needsUpdate = true;
  };

  // ------------------------------------------------------------------ lamppost + light
  const LP = [ROAD + 0.35, 0, -(ROAD + 0.35)];
  A(cyl(0.05, 0.06, 4.4, 8), '#4a4f55', [LP[0], 2.3, LP[2]]);
  A(box(0.5, 0.06, 0.06), '#4a4f55', [LP[0] - 0.2, 4.5, LP[2]]);
  const bulb = A(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshLambertMaterial({ color: '#ddd', emissive: '#000' }), [LP[0] - 0.42, 4.42, LP[2]]);
  const lampLight = new THREE.PointLight('#ffd89a', 0, 22, 1.4); lampLight.position.set(LP[0] - 0.42, 4.3, LP[2]); G.add(lampLight);
  const nightFill = new THREE.PointLight('#8aa0d8', 0, 20, 1.2); nightFill.position.set(-1.5, 6, 4); G.add(nightFill);
  const hemi = new THREE.HemisphereLight('#e9eef2', '#7d776c', 1.7);
  const key = new THREE.DirectionalLight('#f4f2ea', 0.9); key.position.set(-5, 11, 7); key.target.position.set(0, 0, 0);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 }); key.shadow.bias = -0.0008;
  G.add(hemi, key, key.target);

  // ------------------------------------------------------------------ shots (camera local to the set)
  const COUNT = { pos: [1.5, 2.3, 3.6], look: [-0.3, 0.9, -8], fov: 52 };   // from/to = no slow push-in, so the counter stays the same size
  const SHOTS = {
    top: { pos: [0, 19, 0.7], look: [0, 0, 0], fov: 50 },
    drive: { pos: [-1.5, 1.5, 4.3], look: [0.2, 0.85, -1.8], fov: 56 },
    queue: { pos: [-1.5, 1.7, 3.6], look: [0.3, 0.9, -8], fov: 52 },
    count: { from: COUNT, to: COUNT },
    night: { pos: [0.5, 1.9, 4.6], look: [0.1, 1.0, -0.2], fov: 55 },
    end: { pos: [0.6, 1.1, 5.0], look: [0, 0.45, 0], fov: 55 },
  };
  const cam = new THREE.Vector3(...COUNT.pos), tgt = new THREE.Vector3(...COUNT.look);
  hud.position.copy(cam).add(tgt.clone().sub(cam).normalize().multiplyScalar(1.55)).add(new THREE.Vector3(0, 0.40, 0));
  hud.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(cam, hud.position, new THREE.Vector3(0, 1, 0)));

  const set = {
    group: G, bg: '#cfd6dc', fog: ['#cfd6dc', 18, 44],
    anchors: {
      driver: { pos: [0.32, 0.06, REST - 0.12], ry: 0, stance: 'sit' },
      center: { pos: [0.15, 0, 0.15], ry: 0.5, stance: 'stand' },
    },
    shots: SHOTS,
    update(t, params, beat) {
      const night = (params.night ?? 0) >= 1;
      const bt = beat ? Math.max(0, beat.t) : 0;
      // the four cars at rest
      dirkCar.position.set(0, 0, REST); dirkCar.rotation.x = 0;
      south.visible = (params.south ?? 1) >= 1;
      // queue
      const showQ = (params.queue ?? 0) >= 1;
      let dz = 0;
      if (beat?.name === 'crawl') {                                                                   // stop-and-go: a step of 0.45 m every 1.6 s
        const s = bt / 1.6, n = Math.floor(s), f = smooth((s - n) * 2.2);
        dz = Math.min(0.45 * (n + f), 1.7);
        dirkCar.position.z = REST - 1.9 + dz;
      }
      queue.forEach((c, i) => {
        c.visible = showQ;
        const lag = beat?.name === 'crawl' ? Math.max(0, dz - i * 0.06 - 0.05) : 0;
        c.position.set(0, 0, REST - SPACING * (i + 1) - (beat?.name === 'crawl' ? 1.9 : 0) + lag);
      });
      // the tiny car and Dirk's braking
      tiny.visible = false;
      if (beat?.name === 'shoot') {
        tiny.visible = bt > 0.35 && bt < 1.6;
        tiny.position.set(lerp(7.5, -7.5, smooth((bt - 0.35) / 1.1)), 0, 0.0);
        const p = Math.min(1, bt / 1.25);
        dirkCar.position.z = REST - 5.2 * (1 - p) * (1 - p);                                          // ease-out: braking hard to the stop line
        dirkCar.rotation.x = 0.06 * Math.sin(Math.min(1, Math.max(0, (bt - 0.5) / 0.9)) * Math.PI);   // the nose dips
      }
      set.anchors.driver.pos[2] = dirkCar.position.z - 0.12;                                          // Dirk rides along (the engine updates the set before placing characters)
      // pigeon
      pigeon.visible = beat?.name === 'pigeon';
      if (pigeon.visible) {
        const p = Math.min(1, bt / 2.4);
        pigeon.position.set(lerp(-2.2, 2.2, p), 0, 0.95); pigeon.rotation.y = 90 * DEG;
        pHead.position.z = 0.2 + 0.06 * Math.sin(bt * 11);
        legs.forEach((l, i) => { l.rotation.x = 0.7 * Math.sin(bt * 11 + i * Math.PI); });
        pigeon.position.y = 0.01 * Math.abs(Math.sin(bt * 11));
      }
      // counter
      hud.visible = (params.counter ?? 0) >= 1 && !(beat?.name === 'count' && beat.t <= 0);
      if (hud.visible) drawHud(beat?.name === 'count' ? [smooth(bt / 1.3), smooth((bt - 1.5) / 1.3), smooth((bt - 3.3) / 1.1)] : [1, 1, 1]);
      // heads in the waiting cars look around (at the car on their right)
      for (const c of cars.concat(queue)) c.userData.heads.forEach((hd, i) => { hd.rotation.set(0.05, -0.55 + 0.12 * Math.sin(t * 0.9 + i + c.position.x), 0); });
      // night: dark sky, lamppost, lit interiors
      set.bg = night ? '#1a2234' : '#cfd6dc';
      set.fog = night ? ['#1a2234', 14, 36] : ['#cfd6dc', 18, 44];
      hemi.intensity = night ? 1.0 : 1.7; hemi.color.set(night ? '#6a7aa8' : '#e9eef2');
      key.intensity = night ? 0.12 : 0.9;
      lampLight.intensity = night ? 14 : 0; nightFill.intensity = night ? 12 : 0;
      bulb.material.emissive.set(night ? '#ffd89a' : '#000000');
      for (const c of [...FOUR, ...queue]) c.userData.light.visible = night;
      for (const g of glasses) g.emissive.set(night ? '#7a5a22' : '#000000');
    },
  };
  return set;
}
