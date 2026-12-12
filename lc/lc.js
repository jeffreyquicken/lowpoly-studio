// Shared ligne-claire kit: helpers, street background, the Belgian (3/4, deadpan), pigeon, rain.
// Pure functions of t (12 drawings/s). Used by index.html (look test) and insult.html (insult of the day).
const FPS = 12, INK = '#1d1b19', LW = 5;
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
const seg = (t, a, b) => ease((t - a) / (b - a));
const pts = p => p.map(q => q.join(',')).join(' ');
const st = `stroke="${INK}" stroke-width="${LW}" stroke-linejoin="round" stroke-linecap="round"`;
const poly = (p, fill) => `<polygon points="${pts(p)}" fill="${fill}" ${st}/>`;
const rect = (x, y, w, h, fill, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${st}/>`;
const ell = (cx, cy, rx, ry, fill) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${st}/>`;
const line = (x1, y1, x2, y2, w = LW, c = INK) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const path = (d, fill = 'none') => `<path d="${d}" fill="${fill}" ${st}/>`;

// ---------- background (static) ----------
function gable(x, w, top, bottom, steps) {
  const sh = 45, sw = (w / 2 - 50) / steps, y0 = top + steps * sh;
  const L = [[x, bottom], [x, y0]]; let cx = x, cy = y0;
  for (let i = 0; i < steps; i++) { cy -= sh; L.push([cx, cy]); cx += sw; L.push([cx, cy]); }
  const R = L.slice(1).map(([px, py]) => [2 * x + w - px, py]).reverse();
  return [...L, ...R, [x + w, bottom]];
}
function win(x, y, w, h) {
  return rect(x - 8, y + h, w + 16, 14, '#d9d2c3') + rect(x, y, w, h, '#f4efe4') +
    rect(x + 9, y + 9, w - 18, h - 18, '#4d6575') + line(x + w / 2, y + 9, x + w / 2, y + h - 9, 4) + line(x + 9, y + h * 0.38, x + w - 9, y + h * 0.38, 4);
}
function background(o = {}) {
  let s = rect(0, 0, 1080, 1920, '#dde4e1');
  const houses = [
    { x: -30, w: 300, top: 440, col: '#b65a42', steps: 3, brick: true },
    { x: 270, w: 260, top: 380, col: '#e4d4b1', steps: 4 },
    { x: 530, w: 280, top: 460, col: '#97452f', steps: 3, brick: true },
    { x: 810, w: 300, top: 410, col: '#cbb68c', steps: 3 },
  ];
  houses.forEach((h, k) => {
    const s0 = s; s = '';
    s += poly(gable(h.x, h.w, h.top, 1400, h.steps), h.col);
    if (h.brick) for (let i = 0; i < 18; i++) {
      const bx = h.x + 30 + hash(k * 50 + i) * (h.w - 80), by = h.top + h.steps * 45 + 30 + hash(k * 90 + i) * (900 - h.steps * 45);
      s += line(bx, by, bx + 34, by, 3, '#5e2a1d');
    }
    const y1 = h.top + h.steps * 45 + 60;
    s += win(h.x + h.w / 2 - 28, h.top + 40, 56, 80);
    for (let r = 0; r < 2; r++) for (const c of [0.28, 0.72]) s += win(h.x + h.w * c - 40, y1 + r * 240, 80, 165);
    // ground floor
    s += rect(h.x + h.w * 0.14, 1185, 76, 215, k % 2 ? '#2f4a3c' : '#6b2f25') + `<circle cx="${h.x + h.w * 0.14 + 62}" cy="1300" r="5" fill="${INK}"/>`;
    s += win(h.x + h.w * 0.52, 1205, 100, 130);
    s = s0 + (o.lean && o.lean[0] === k ? `<g transform="rotate(${o.lean[1]} ${o.lean[1] > 0 ? h.x : h.x + h.w} 1400)">${s}</g>` : s);
  });
  // lamp post
  s += rect(92, 860, 18, 545, '#2c3a36') + poly([[70, 800], [132, 800], [122, 870], [80, 870]], '#f6e7a8') + poly([[62, 800], [140, 800], [101, 760]], '#2c3a36');
  // frietkot
  s += rect(640, 1090, 400, 345, '#f2eee4');
  for (let x = 680; x < 1040; x += 45) s += line(x, 1325, x, 1430, 3);
  s += poly([[620, 1100], [1060, 1100], [1030, 1060], [650, 1060]], '#2f5d4a');
  s += rect(668, 960, 344, 92, '#f2c230', 6) + `<text x="840" y="1028" text-anchor="middle" font-family="Futura" font-weight="bold" font-size="66" fill="#c0392b" letter-spacing="6">FRITUUR</text>`;
  s += rect(680, 1175, 320, 130, '#3a3834');
  s += rect(668, 1300, 344, 22, '#d9d2c3');
  [['#f4d03f', 700], ['#c0392b', 735], ['#f5ecd7', 770], ['#8e5b2c', 805]].forEach(([c, x]) => s += rect(x, 1255, 24, 45, c, 6));
  const stripes = []; for (let i = 0; i < 8; i++) stripes.push(rect(660 + i * 45, 1120, 45, 50, i % 2 ? '#f6f1e7' : '#c8412f'));
  s += stripes.join('');
  // sidewalk, curb, cobbles
  s += rect(-10, 1400, 1100, 135, '#cfcabd');
  for (let x = 40; x < 1080; x += 130) s += line(x, 1400, x - 20, 1535, 3);
  s += line(0, 1468, 1080, 1468, 3);
  s += rect(-10, 1535, 1100, 26, '#aaa498') + rect(-10, 1561, 1100, 380, '#8b8478');
  for (let r = 0; r < 9; r++) {
    const h = 34 + r * 4, y = 1570 + r * (h + 8) + (r * (r - 1)) * 2, w = 58 + r * 6;
    for (let x = -40 + (r % 2) * w / 2; x < 1080; x += w + 8) s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${hash(r * 31 + x) > 0.5 ? '#9a9387' : '#837c70'}" stroke="${INK}" stroke-width="3"/>`;
  }
  return s;
}

// ---------- character v2: 3/4 view facing left, deadpan, pear silhouette ----------
const SKIN = '#f0c8a2', BLUSH = '#e8a386', COAT = '#d4b679', CAP = '#7d6c58', CAPD = '#5e5142', TROUS = '#3d3935', SHOE = '#2a2421', HAIR = '#a39d94', FRY = '#f2c34a';
const thin = (d, w = 3.5) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function ik(S, T, a, b, outward) {
  let dx = T[0] - S[0], dy = T[1] - S[1], d = Math.min(Math.hypot(dx, dy), a + b - 1);
  const th = Math.atan2(dy, dx), al = Math.acos(Math.min(1, (a * a + d * d - b * b) / (2 * a * d)));
  const e1 = [S[0] + a * Math.cos(th + al), S[1] + a * Math.sin(th + al)], e2 = [S[0] + a * Math.cos(th - al), S[1] + a * Math.sin(th - al)];
  return (outward > 0 ? e1[0] > e2[0] : e1[0] < e2[0]) ? e1 : e2;
}
// tapered sleeve S->E->H with a mitred elbow and a cuff line
function sleeve(S, E, H, w0, w1, w2) {
  const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [-dy / l, dx / l]; };
  const n1 = nrm(S, E), n2 = nrm(E, H); let nE = [n1[0] + n2[0], n1[1] + n2[1]]; const l = Math.hypot(...nE); nE = [nE[0] / l, nE[1] / l];
  const k = w1 / Math.max(0.6, nE[0] * n1[0] + nE[1] * n1[1]);
  const P = (p, n, w) => [+(p[0] + n[0] * w).toFixed(1), +(p[1] + n[1] * w).toFixed(1)];
  const a = [P(S, n1, w0), P(E, nE, k), P(H, n2, w2)], b = [P(S, n1, -w0), P(E, nE, -k), P(H, n2, -w2)];
  const d = [H[0] - E[0], H[1] - E[1]], dl = Math.hypot(...d), c = [H[0] - d[0] / dl * 16, H[1] - d[1] / dl * 16];
  return `<path d="M ${a[0]} L ${a[1]} L ${a[2]} L ${b[2]} L ${b[1]} L ${b[0]} Z" fill="${COAT}" ${st}/>` +
    `<circle cx="${S[0]}" cy="${S[1]}" r="${w0 - 3}" fill="${COAT}"/>` +
    thin(`M ${P(c, n2, w2 - 1)} L ${P(c, n2, -w2 + 1)}`) +
    thin(`M ${P(E, nE, -k * 0.55)} Q ${P([(E[0] + H[0]) / 2, (E[1] + H[1]) / 2], n2, -w2 * 0.2)} ${P(E, nE, -k * 0.1)}`, 3);
}
// fist at H, pointing along angle a (radians)
function fist(H, a, thumbUp = 1) {
  const deg = a * 180 / Math.PI;
  return `<g transform="translate(${H[0].toFixed(1)} ${H[1].toFixed(1)}) rotate(${deg.toFixed(1)})">` +
    path('M -4 -17 C 14 -22 32 -16 34 0 C 34 16 16 21 -4 17 Z', SKIN) +
    thin('M 24 -8 L 30 -8 M 24 2 L 31 2 M 22 11 L 28 11', 3) +
    path(`M 4 ${-14 * thumbUp} C 14 ${-24 * thumbUp} 26 ${-24 * thumbUp} 28 ${-14 * thumbUp}`, SKIN) + `</g>`;
}
function character(t, dr, o = {}) {
  const lift = o.lift ?? (seg(t, 1.1, 1.7) - seg(t, 2.2, 2.75));
  const look = o.look ?? (seg(t, 3.0, 3.25) - seg(t, 4.05, 4.35));
  const poke = o.poke === false ? 0 : (t < 1.1 || t > 2.75) ? [0, 8, 3, 10][Math.floor(dr / 2) % 4] : 0;
  const breath = Math.round(Math.sin(t * 2.4) * 3);
  const lean = lift * (t < 2.2 ? 1 : 0.4);
  let s = '';
  // legs + shoes (static)
  s += path('M 300 1232 L 372 1232 C 370 1320 366 1400 362 1478 L 312 1478 C 308 1400 304 1320 300 1232 Z', TROUS) + thin('M 340 1300 L 338 1470', 3);
  s += path('M 392 1232 L 472 1232 C 470 1320 466 1400 462 1470 L 410 1470 C 404 1400 398 1320 392 1232 Z', TROUS) + thin('M 436 1300 L 436 1462', 3);
  s += path('M 316 1470 C 296 1470 266 1478 258 1492 C 256 1504 300 1507 366 1505 C 372 1490 368 1472 360 1470 Z', SHOE);
  s += path('M 414 1462 C 396 1462 372 1470 366 1484 C 366 1496 410 1498 468 1496 C 474 1480 470 1464 462 1462 Z', SHOE);
  let u = '';
  // neck + coat
  u += rect(382, 745, 58, 70, SKIN);
  u += path('M 362 795 C 332 800 314 814 306 842 C 292 900 282 960 288 1010 C 292 1062 272 1160 262 1250 L 510 1250 C 506 1160 499 1062 497 1000 C 496 930 492 862 472 820 C 458 803 432 795 410 795 Z', COAT);
  u += thin('M 376 832 C 368 960 360 1110 352 1250', LW);
  u += thin('M 300 1180 C 312 1208 306 1232 300 1250') + thin('M 472 1150 C 466 1200 472 1230 476 1250') + thin('M 318 940 C 334 960 338 985 330 1008');
  [[402, 928], [404, 990], [442, 932], [445, 994]].forEach(([x, y]) => u += `<circle cx="${x}" cy="${y}" r="6.5" fill="${INK}"/>`);
  u += path('M 287 1044 C 360 1050 440 1050 498 1042 L 499 1072 C 440 1080 360 1080 286 1074 Z', COAT) + rect(350, 1046, 26, 28, COAT, 3);
  const sw = [0, 2, 4, 2][Math.floor(dr / 3) % 4];
  u += path(`M 356 1074 L ${346 + sw} 1140 L ${364 + sw} 1142 L 372 1076 Z`, COAT);
  u += path('M 422 1120 L 482 1117 L 481 1142 L 423 1145 Z', COAT);
  // collar up
  u += path('M 362 802 C 346 790 336 770 336 748 C 360 766 384 782 402 798 Z', COAT) + path('M 438 800 C 452 786 464 768 468 748 C 446 764 424 780 410 796 Z', COAT);
  // near arm (cone)
  const S1 = [326, 846], H1 = [330, 990];
  s += u;
  let a = sleeve(S1, ik(S1, H1, 92, 96, -1), H1, 28, 25, 22);
  if (!o.noCone) {
    a += path('M 300 968 L 380 968 L 342 1088 Z', '#fbf8f0') + thin('M 312 1000 L 368 1000', 3);
  const fries = [[305, 930, -8], [318, 918, -3], [331, 926, 4], [344, 914, 2], [356, 924, 9], [367, 932, 14]];
  fries.forEach(([x, y, r], i) => { if (!(i === 1 && t > 1.45 && o.drop !== false)) a += `<g transform="rotate(${r} ${x} 968)">${rect(x, y, 13, 56, FRY, 2)}</g>`; });
  }
  a += fist([318, 985], -0.15, 1);
  s += a;
  // head (pivot at the neck)
  const blink = o.blink ?? ((t > 0.85 && t < 1.0) || (t > 4.45 && t < 4.6));
  const chew = o.chew === false ? 0 : t > 1.95 && t < 3.0 && dr % 2 === 0 ? 4 : 0;
  const rot = -10 * look + 5 * lean;
  let h = '';
  h += path('M 470 596 C 496 606 500 650 490 682 C 482 702 468 702 462 690 Z', HAIR);
  h += path(`M 420 525 C 470 528 495 570 493 625 C 492 670 485 705 465 728 C 445 ${752 + chew} 405 ${762 + chew} 372 ${752 + chew} C 345 ${744 + chew} 330 722 328 690 C 326 660 330 640 333 615 C 338 560 375 522 420 525 Z`, SKIN);
  h += thin(`M 368 ${740 + chew} C 392 ${750 + chew} 424 ${746 + chew} 442 ${732 + chew}`, 3);
  h += path('M 458 640 C 478 624 494 650 486 674 C 480 692 462 692 456 680 Z', SKIN) + thin('M 466 652 C 478 654 478 668 470 674', 3);
  h += path('M 452 604 C 462 620 462 648 456 662 L 446 662 C 444 640 444 620 444 604 Z', HAIR);
  h += `<ellipse cx="386" cy="694" rx="17" ry="10" fill="${BLUSH}"/>`;
  // eyes: heavy deadpan lids, open fully when he looks up at the rain
  const open = blink ? 0 : 0.45 + 0.55 * look, eyeY = 636 - 6 * look;
  for (const [x, rx] of [[354, 6], [410, 7]]) {
    if (open === 0) { h += thin(`M ${x - 10} ${eyeY + 2} Q ${x} ${eyeY + 7} ${x + 10} ${eyeY + 2}`, 4); continue; }
    const top = eyeY + 9 - 18 * open;
    h += `<path d="M ${x - rx} ${top} L ${x + rx} ${top} L ${x + rx} ${eyeY + 2} A ${rx} 8 0 0 1 ${x - rx} ${eyeY + 2} Z" fill="${INK}"/>`;
    h += thin(`M ${x - rx - 5} ${top} L ${x + rx + 5} ${top - 1}`, 4);
  }
  const by = 608 - 11 * look;
  h += path(`M 336 ${by + 6} C 344 ${by - 2} 360 ${by - 4} 370 ${by - 2} L 369 ${by + 7} C 358 ${by + 5} 346 ${by + 8} 338 ${by + 12} Z`, HAIR);
  h += path(`M 394 ${by - 3} C 406 ${by - 6} 422 ${by - 4} 432 ${by + 3} L 429 ${by + 11} C 420 ${by + 5} 406 ${by + 4} 395 ${by + 6} Z`, HAIR);
  // nose (the character's signature) + mouth
  h += path('M 348 628 C 332 644 302 654 300 680 C 298 703 322 711 341 703 C 352 698 358 690 358 683', SKIN) + thin('M 320 690 C 326 695 333 695 338 690', 3);
  const mOpen = o.mouth ?? (t > 1.5 && t < 1.85);
  h += mOpen ? ell(352, 726, 11, 10, '#5a2620') : thin(`M 338 ${725 + chew / 2} C 350 ${720 + chew / 2} 362 ${720 + chew / 2} ${chew ? 368 : 374} ${725 + chew / 2}`, 4);
  // flat cap
  h += path('M 322 616 C 314 572 368 520 432 517 C 494 515 514 564 505 608 C 470 600 392 602 322 616 Z', CAP);
  h += thin('M 436 521 C 408 548 386 582 374 606', 3) + `<circle cx="442" cy="521" r="6" fill="${CAPD}" stroke="${INK}" stroke-width="3"/>`;
  h += path('M 330 612 C 306 608 282 614 270 626 C 304 634 368 628 410 606 Z', CAPD);
  // a raindrop gathers on the brim and drops
  if (o.drip !== false && t > 3.3) { const p = ((t - 3.3) % 0.75) / 0.75; h += p < 0.55 ? ell(272, 630 + p * 10, 4, 5 + p * 4, '#9fb8c6') : ell(272, 640 + (p - 0.55) * 900, 4, 9, '#9fb8c6'); }
  s += `<g transform="translate(0 ${breath}) rotate(${rot.toFixed(2)} 410 780)">${h}</g>`;
  // far arm: fork from cone to mouth
  const S2 = [462, 846 + breath];
  const H2 = [lerp(372, 392, lift), lerp(952 + poke, 742, lift)];
  s += sleeve(S2, ik(S2, H2, 118, 118, 1), H2, 28, 25, 22);
  const fa = lerp(1.75, -2.6, lift), tip = [H2[0] + Math.cos(fa) * 42, H2[1] + Math.sin(fa) * 42];
  s += thin(`M ${H2[0]} ${H2[1]} L ${tip[0].toFixed(1)} ${tip[1].toFixed(1)}`, 4);
  if (o.forkFry ?? (t > 0.9 && t < 1.85)) s += `<g transform="translate(${tip[0].toFixed(1)} ${tip[1].toFixed(1)}) rotate(${(fa * 180 / Math.PI).toFixed(1)})">${rect(-4, -6, 30, 12, FRY, 2)}</g>`;
  s += fist(H2, lerp(1.9, -2.2, lift), -1);
  return `<g transform="translate(0 ${breath})">${s}</g>`;
}
// one fry falls during the lift; the pigeon comes for it
function droppedFry(t) {
  if (t < 1.45 || t > 4.7) return '';
  const k = Math.min(1, (t - 1.45) / 0.35), x = lerp(318, 232, k), y = lerp(930, 1500, k * k), r = lerp(0, 250, k);
  return `<g transform="rotate(${r.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})">${rect(x - 6, y - 26, 13, 52, FRY, 2)}</g>`;
}
function pigeon(t, dr) {
  const arrive = 4.2, walking = t < arrive;
  return pigeonAt(walking ? lerp(1160, 300, t / arrive) : 300, dr, { walking, peck: !walking && dr % 4 < 2 });
}
// pigeon facing left at x; o.walking (bob + legs), o.peck (head down), o.fry (fry in the beak)
function pigeonAt(x, dr, o = {}) {
  const y = 1505, step = Math.floor(dr / 2), walking = !!o.walking, peck = !!o.peck;
  const bob = walking ? (dr % 2 ? -12 : 0) : 0;
  let s = poly([[x + 30, y - 10], [x + 78, y - 24], [x + 74, y + 2]], '#5d6470');
  const lx = walking ? (step % 2) * 8 : 0;
  s += line(x - 6, y + 22, x - 10 + lx, y + 40, 4, '#c46a6a') + line(x + 10, y + 22, x + 14 - lx, y + 40, 4, '#c46a6a');
  s += ell(x, y, 42, 27, '#9099a5') + path(`M ${x - 4} ${y - 10} Q ${x + 26} ${y - 20} ${x + 38} ${y + 4} Q ${x + 10} ${y + 12} ${x - 4} ${y - 10} Z`, '#737b88');
  const hx = peck ? x - 52 : x - 44 + bob, hy = peck ? y + 2 : y - 40;
  s += ell(peck ? x - 38 : x - 34 + bob * 0.4, peck ? y - 8 : y - 24, 16, 15, '#6f8a7e') + ell(hx, hy, 14, 13, '#8d96a2');
  if (o.fry) s += `<g transform="rotate(-12 ${hx - 20} ${hy + 2})">${rect(hx - 52, hy - 3, 44, 11, FRY, 2)}</g>`;
  s += poly([[hx - 13, hy - 2], [hx - 26, hy + 3], [hx - 13, hy + 5]], '#3a3a3a') + `<circle cx="${hx - 3}" cy="${hy - 3}" r="3.5" fill="${INK}"/>`;
  return s;
}
function rain(t, dr) {
  const k = seg(t, 2.6, 3.0); if (k <= 0) return '';
  let s = '';
  for (let i = 0; i < Math.round(110 * k); i++) {
    const x = hash(i * 7.3 + dr * 13.1) * 1220 - 60, y = hash(i * 3.1 + dr * 5.7) * 1900;
    s += line(x, y, x - 13, y + 62, 3.5, '#5b7482');
  }
  for (let i = 0; i < Math.round(14 * k); i++) {
    const x = hash(i * 9.1 + dr) * 1080, y = 1420 + hash(i * 4.4 + dr * 2) * 480;
    s += path(`M ${x - 14} ${y} Q ${x} ${y - 12} ${x + 14} ${y}`).replace(`stroke-width="${LW}"`, 'stroke-width="3"');
  }
  return s;
}

