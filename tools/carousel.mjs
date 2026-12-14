// Year-end "Wrapped" carousel: engine frames (no captions) in bold year-in-review slides, 1080x1350 (Instagram 4:5, TikTok photo mode).
// Usage: node tools/carousel.mjs episodes/<id>        reads <id>/slides.json, images from <id>/episode.json (one silent line per image)
// Writes <id>/out/slides/NN.png + sheet.png. Layouts: intro, stat, list, personality, summary (see episodes/wrapped-2026/slides.json).
// Look: the year-in-review genre (saturated flat colours, huge condensed type, story progress bar, geometric shapes), own design: no platform logos or names.
import { join, resolve } from 'node:path';
import { mkdir, readFile, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import { openEpisode } from './render.mjs';

const dir = resolve(process.argv[2] || '');
if (!process.argv[2]) { console.error('usage: node tools/carousel.mjs episodes/<id>'); process.exit(1); }
const { slides } = JSON.parse(await readFile(join(dir, 'slides.json'), 'utf8'));
const W = 1080, H = 1350;

// 1. one frame per used line, at the middle of the line
const ep = await openEpisode(dir, '&nocap');
const lines = await ep.page.evaluate(() => window.LINES);
const img = {};
for (const i of new Set(slides.map(s => s.line))) {
  const l = lines[i]; if (!l) throw new Error(`slides.json: line ${i} not in episode.json`);
  img[i] = await ep.page.evaluate(async t => { await window.drawFrame(t); return document.getElementById('c').toDataURL('image/jpeg', 0.92); }, (l.start + l.end) / 2);
}
await ep.close();

// 2. slides as HTML
const HEAD = `'Avenir Next Condensed','Helvetica Neue',Arial,sans-serif`, BODY = `'Avenir Next','Helvetica Neue',Arial,sans-serif`;
const pic = (s, w, h, radius, extra = '') => `<div style="width:${w}px;height:${h}px;border-radius:${radius};overflow:hidden;background:url(${img[s.line]}) ${s.focus || '50% 50%'}/cover;${extra}"></div>`;
const bar = (n, k, ink) => `<div style="position:absolute;left:40px;right:40px;top:34px;display:flex;gap:8px">${Array.from({ length: n }, (_, i) =>
  `<div style="flex:1;height:8px;border-radius:4px;background:${ink};opacity:${i <= k ? 0.95 : 0.3}"></div>`).join('')}</div>`;
const tag = (ink, bg) => `<div style="position:absolute;left:58px;top:64px;padding:6px 12px;background:${bg};font:800 30px/1 ${HEAD};letter-spacing:3px;text-transform:uppercase;color:${ink}">Dirk · 2026 · Wrapped</div>`;
// decorations behind the image, centred at (cx, cy)
const deco = (kind, cx, cy, c) => {
  if (kind === 'circle') return Array.from({ length: 5 }, (_, i) => `<circle cx="${cx}" cy="${cy}" r="${360 + i * 70}" fill="none" stroke="${c}" stroke-width="22"/>`).join('');
  if (kind === 'arch') return Array.from({ length: 9 }, (_, i) => `<rect x="${-200}" y="${cy - 430 + i * 105}" width="1500" height="48" fill="${c}" transform="rotate(-14 ${cx} ${cy})"/>`).join('');
  const pts = Array.from({ length: 32 }, (_, i) => { const a = i * Math.PI / 16, r = i % 2 ? 300 : 430; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
  return `<polygon points="${pts}" fill="${c}"/>`;
};
// clip = [y0, y1]: keep shapes inside a band, so the big value and the subline below stay on plain colour
const svg = (inner, clip) => `<svg width="${W}" height="${H}" style="position:absolute;left:0;top:0">${clip ? `<clipPath id="b"><rect x="0" y="${clip[0]}" width="${W}" height="${clip[1] - clip[0]}"/></clipPath><g clip-path="url(#b)">${inner}</g>` : inner}</svg>`;

function slideHtml(s, k, n) {
  const { bg, ink, accent } = s;
  let body = '';
  if (s.layout === 'intro') {
    body = svg(deco('circle', 540, 640, accent)) +
      `<div style="position:absolute;left:0;right:0;top:120px;text-align:center;font:800 300px/0.85 ${HEAD};color:${ink};letter-spacing:-6px">${s.title}</div>` +
      `<div style="position:absolute;left:220px;top:370px">${pic(s, 640, 640, '50%', `border:14px solid ${ink}`)}</div>` +
      `<div style="position:absolute;left:0;right:0;top:985px;text-align:center;font:800 185px/1 ${HEAD};color:${accent};text-shadow:9px 9px 0 #151515">${s.sub}</div>` +
      `<div style="position:absolute;left:0;right:0;top:1215px;text-align:center;font:700 46px/1 ${BODY};color:${ink}">${s.kicker}</div>`;
  } else if (s.layout === 'stat') {
    const shape = s.shape || 'circle', r = { circle: '50%', arch: '310px 310px 28px 28px', rounded: '48px' }[shape];
    const w = shape === 'circle' ? 600 : 600, h = shape === 'circle' ? 600 : 640;
    body = svg(deco(shape, 540, 200 + h / 2, accent), [0, 860]) +
      `<div style="position:absolute;left:58px;top:118px;padding:8px 14px;background:${bg};font:800 72px/1 ${HEAD};color:${ink}">${s.label}</div>` +
      `<div style="position:absolute;left:${(W - w) / 2}px;top:230px">${pic(s, w, h, r, `border:12px solid ${ink}`)}</div>` +
      `<div style="position:absolute;left:70px;right:60px;bottom:90px">
         <div style="font:800 ${s.small ? 150 : 330}px/0.86 ${HEAD};color:${accent};letter-spacing:-3px">${s.value}</div>
         <div style="margin-top:22px;font:700 50px/1.18 ${BODY};color:${ink}">${s.sub}</div></div>`;
  } else if (s.layout === 'list') {
    body = svg(deco('star', 860, 330, accent)) +
      `<div style="position:absolute;left:58px;top:118px;padding:8px 14px;background:${bg};font:800 92px/1 ${HEAD};color:${ink}">${s.label}</div>` +
      `<div style="position:absolute;left:620px;top:150px">${pic(s, 400, 400, '40px', `border:12px solid ${ink};transform:rotate(4deg)`)}</div>` +
      `<div style="position:absolute;left:70px;top:600px">${s.items.map((it, i) =>
        `<div style="display:flex;align-items:baseline;gap:34px;margin-bottom:14px;font:800 92px/1.02 ${HEAD};color:${i === 4 ? accent : ink}">
           <span style="width:60px;text-align:right;color:${i === 4 ? accent : ink};opacity:${i === 4 ? 1 : 0.55}">${i + 1}</span><span>${it}</span></div>`).join('')}</div>` +
      `<div style="position:absolute;left:70px;right:70px;bottom:70px;font:700 46px/1.2 ${BODY};color:${ink}">${s.sub}</div>`;
  } else if (s.layout === 'personality') {
    body = `<div style="position:absolute;left:0;top:0;bottom:0;width:44px;background:#151515"></div><div style="position:absolute;left:44px;top:0;bottom:0;width:44px;background:#fdda24"></div><div style="position:absolute;left:88px;top:0;bottom:0;width:44px;background:#ef3340"></div>` +
      `<div style="position:absolute;left:190px;right:70px;top:135px;font:800 64px/1.05 ${HEAD};color:${ink}">${s.label}</div>` +
      `<div style="position:absolute;left:290px;top:250px">${pic(s, 560, 560, '50%', `border:12px solid ${accent}`)}</div>` +
      `<div style="position:absolute;left:190px;right:50px;top:850px;font:800 168px/0.9 ${HEAD};color:${accent};letter-spacing:-3px">${s.value}</div>` +
      `<div style="position:absolute;left:190px;right:70px;top:1020px;font:700 48px/1.2 ${BODY};color:${ink}">${s.sub}</div>` +
      `<div style="position:absolute;right:70px;bottom:60px;font:italic 800 96px/1 ${HEAD};color:${ink}">${s.end}</div>`;
  } else if (s.layout === 'summary') {
    const col = c => `<div style="flex:1"><div style="font:700 36px/1 ${BODY};opacity:.75;margin-bottom:16px">${c.label}</div>${c.items.map((it, i) =>
      `<div style="font:800 48px/1.22 ${HEAD};white-space:nowrap">${i + 1}&nbsp;&nbsp;${it}</div>`).join('')}</div>`;
    body = svg(`<circle cx="1000" cy="120" r="240" fill="${accent}"/><circle cx="60" cy="560" r="130" fill="none" stroke="${accent}" stroke-width="24"/>`) +
      `<div style="position:absolute;left:70px;top:128px;font:800 84px/1 ${HEAD};color:${ink}">${s.title}</div>` +
      `<div style="position:absolute;left:70px;top:240px">${pic(s, 940, 470, '32px', `border:10px solid ${ink}`)}</div>` +
      `<div style="position:absolute;left:80px;right:60px;top:745px;display:flex;gap:30px;color:${ink}">${s.cols.map(col).join('')}</div>` +
      `<div style="position:absolute;left:80px;right:60px;top:1135px;display:flex;gap:30px;color:${ink}">${s.stats.map(x =>
        `<div style="flex:1"><div style="font:700 36px/1 ${BODY};opacity:.75;margin-bottom:10px">${x.label}</div><div style="font:800 88px/1 ${HEAD};color:${accent}">${x.value}</div></div>`).join('')}</div>` +
      `<div style="position:absolute;right:70px;bottom:36px;font:800 30px/1 ${HEAD};letter-spacing:3px;text-transform:uppercase;color:${ink}">Allez.</div>`;
  } else throw new Error(`unknown layout ${s.layout}`);
  return `<!doctype html><html><body style="margin:0"><div style="position:relative;width:${W}px;height:${H}px;overflow:hidden;background:${bg}">
    ${body}${bar(n, k, ink)}${s.layout === 'summary' ? '' : tag(ink, bg)}</div></body></html>`;
}

// 3. render
const out = join(dir, 'out', 'slides'); await rm(out, { recursive: true, force: true }); await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
const page = await browser.newPage({ viewport: { width: W, height: H } });
const files = [];
for (const [k, s] of slides.entries()) {
  await page.setContent(slideHtml(s, k, slides.length));
  await page.evaluate(() => document.fonts.ready);
  const f = join(out, `${String(k + 1).padStart(2, '0')}.png`); await page.screenshot({ path: f }); files.push(f);
}
await browser.close();
const cols = Math.min(6, files.length), rows = Math.ceil(files.length / cols), pad = cols * rows - files.length;
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...files.flatMap(f => ['-i', f]), '-filter_complex',
  [...files.map((_, i) => `[${i}]scale=360:450[s${i}]`), ...Array.from({ length: pad }, (_, i) => `color=c=0x111111:s=360x450[p${i}]`),
   `${files.map((_, i) => `[s${i}]`).join('')}${Array.from({ length: pad }, (_, i) => `[p${i}]`).join('')}xstack=inputs=${cols * rows}:layout=${Array.from({ length: cols * rows }, (_, i) => `${(i % cols) * 360}_${Math.floor(i / cols) * 450}`).join('|')}`].join(';'),
  '-frames:v', '1', join(out, 'sheet.png')]);
console.log(`✓ ${files.length} slides + sheet.png -> ${out}`);
