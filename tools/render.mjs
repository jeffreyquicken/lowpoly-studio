// Render stills or the final MP4 of an episode in headless Chromium.
// Usage: node tools/render.mjs episodes/<id> --stills            one still per line (at the stressed word) + contact sheet
//        node tools/render.mjs episodes/<id> --stills --times 1.2,5
//        node tools/render.mjs episodes/<id> --mp4              all frames -> out/<id>.mp4 (audio: mix.wav if present, else voice.wav)
// Browser: set CHROME to a chrome-headless-shell path, otherwise Playwright's default is used.
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve, extname, relative, basename } from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';

const ROOT = resolve(import.meta.dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.wav': 'audio/wav', '.jpg': 'image/jpeg', '.png': 'image/png' };

export function serve() {
  const srv = createServer(async (req, res) => {
    const p = resolve(ROOT, '.' + decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!p.startsWith(ROOT)) { res.writeHead(403).end(); return; }
    let body;
    try { body = await readFile(p); }
    catch { if (!p.endsWith('favicon.ico')) console.log('[serve] 404', relative(ROOT, p)); res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'application/octet-stream' }).end(body);
  });
  return new Promise(ok => srv.listen(0, '127.0.0.1', () => ok(srv)));
}

export async function openEpisode(dir, query = '') {
  const srv = await serve(), port = srv.address().port;
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-angle=metal', '--enable-gpu'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.error('[page error]', e.message));
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
  const ep = relative(ROOT, resolve(dir));
  await page.goto(`http://127.0.0.1:${port}/engine/index.html?ep=${encodeURIComponent(ep)}${query}`);
  await page.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  const close = async () => { await browser.close(); srv.close(); };
  return { page, close };
}

const grab = (page, t, type = 'image/png', q) => page.evaluate(async ([t, type, q]) => { await window.drawFrame(t); return document.getElementById('c').toDataURL(type, q); }, [t, type, q])
  .then(u => Buffer.from(u.split(',')[1], 'base64'));

export async function stills(dir, times) {
  const { page, close } = await openEpisode(dir);
  const out = resolve(dir, 'out', 'stills'); await rm(out, { recursive: true, force: true }); await mkdir(out, { recursive: true });
  const lines = await page.evaluate(() => window.LINES);
  const list = times ?? lines.map(l => +(l.words ? Math.min(l.end, l.stressT + 0.25) : l.end - 0.6).toFixed(2));
  const files = [];
  for (const [i, t] of list.entries()) { const f = `${out}/${String(i + 1).padStart(2, '0')}_t${t}.png`; await writeFile(f, await grab(page, t)); files.push(f); }
  await close();
  // contact sheet: up to 6 per row, scaled down
  const cols = Math.min(6, files.length), rows = Math.ceil(files.length / cols);
  const args = ['-loglevel', 'error', '-y', ...files.flatMap(f => ['-i', f])];
  const inputs = files.map((_, i) => `[${i}]scale=360:-1[s${i}]`).join(';');
  const pad = Array.from({ length: cols * rows - files.length }, (_, k) => `color=c=0x111111:s=360x640[p${k}]`).join(';');
  const all = [...files.map((_, i) => `[s${i}]`), ...Array.from({ length: cols * rows - files.length }, (_, k) => `[p${k}]`)].join('');
  const fc = [inputs, pad, `${all}xstack=inputs=${cols * rows}:layout=${Array.from({ length: cols * rows }, (_, i) => `${(i % cols) * 360}_${Math.floor(i / cols) * 640}`).join('|')}`].filter(Boolean).join(';');
  execFileSync('ffmpeg', [...args, '-filter_complex', fc, '-frames:v', '1', `${out}/sheet.png`]);
  console.log(`✓ ${files.length} stills + sheet.png -> ${relative(process.cwd(), out)}`);
}

export async function mp4(dir) {
  const { page, close } = await openEpisode(dir);
  const { DURATION, FPS } = await page.evaluate(() => ({ DURATION: window.DURATION, FPS: window.FPS }));
  const id = basename(resolve(dir)), outDir = resolve(dir, 'out'); await mkdir(outDir, { recursive: true });
  const file = `${outDir}/${id}.mp4`, mixed = resolve(dir, 'audio', 'mix.wav'), voice = existsSync(mixed) ? mixed : resolve(dir, 'audio', 'voice.wav');
  if (!existsSync(voice)) throw new Error('no audio/voice.wav: run the voice step first');
  const frames = resolve(dir, 'frames'); await rm(frames, { recursive: true, force: true }); await mkdir(frames, { recursive: true });
  const n = Math.ceil(DURATION * FPS), t0 = Date.now();
  for (let f = 0; f < n; f++) {
    await writeFile(`${frames}/${String(f).padStart(5, '0')}.jpg`, await grab(page, f / FPS, 'image/jpeg', 0.95));
    if (f % 150 === 0) console.log(`  frame ${f}/${n} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
  }
  console.log('  encoding');
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', `${frames}/%05d.jpg`, '-i', voice,
    '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-ac', '2', '-c:a', 'aac', '-b:a', '192k',
    '-shortest', '-movflags', '+faststart', file], { stdio: 'inherit' });
  await rm(frames, { recursive: true, force: true });
  await close();
  console.log(`✓ ${relative(process.cwd(), file)} (${n} frames, ${((Date.now() - t0) / 1000).toFixed(0)}s)`);
}

if (process.argv[1].endsWith('render.mjs')) {
  const a = process.argv.slice(2), dir = a.find(x => !x.startsWith('--') && !/^[\d.,]+$/.test(x));
  const ti = a.indexOf('--times'), times = ti >= 0 ? a[ti + 1].split(',').map(Number) : undefined;
  if (!dir) { console.error('usage: node tools/render.mjs episodes/<id> --stills [--times 1,2] | --mp4'); process.exit(2); }
  try { if (a.includes('--mp4')) await mp4(dir); else await stills(dir, times); }
  catch (e) { console.error('✗ ' + e.message); process.exit(1); }
}
