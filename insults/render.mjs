// Belgian insult of the day: episode.json -> voice (macOS say stand-in) -> timeline -> 12 fps frames -> MP4.
// Usage: node insults/render.mjs insults/<id> [--stills]   (stills: one PNG per line + the end card, no MP4)
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const epDir = resolve(process.argv[2]);
const stillsOnly = process.argv.includes('--stills');
const ti = process.argv.indexOf('--times'), times = ti > 0 ? process.argv[ti + 1].split(',').map(Number) : null;
const ep = JSON.parse(readFileSync(join(epDir, 'episode.json'), 'utf8'));
const FPS = 12, GAP = 0.35;
const audio = join(epDir, 'audio'), out = join(epDir, 'out'), frames = join(out, 'frames');
mkdirSync(audio, { recursive: true }); mkdirSync(out, { recursive: true });
const dur = f => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

// 1. voice per line
const v = ep.voice;
ep.lines.forEach((l, i) => {
  if (l.silent) { l.dur = l.silent; return; }
  const aiff = join(audio, `${i}.aiff`), wav = join(audio, `${i}.wav`);
  execFileSync('say', ['-v', v.name, '-r', String(v.rate || 175), '-o', aiff, l.speak || l.say]);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', aiff, '-ar', '48000', '-ac', '1', wav]);
  l.wav = wav; l.dur = dur(wav);
});

// 2. timeline
let t = 0.3;
ep.lines.forEach((l, i) => { if (i) t += l.pauseBefore || 0; l.start = +t.toFixed(3); l.end = +(t + l.dur).toFixed(3); t = l.end + GAP; });
const endStart = +(t + 0.2).toFixed(3), total = +(endStart + ep.end.hold).toFixed(3);
const TL = {
  hook: ep.hook, lean: ep.lean || null, region: ep.region, kind: ep.kind, hookEnd: Math.max(2.5, ep.lines[0].end + 0.4),
  lines: ep.lines.map(({ scene, say, caption, beat, start, end }) => ({ scene, say, caption, beat, start, end })),
  end: { ...ep.end, start: endStart }, dur: total,
};
writeFileSync(join(epDir, 'timings.json'), JSON.stringify(TL, null, 2));

// 3. frames
const fallback = `${process.env.HOME}/Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`;
const browser = await chromium.launch({ executablePath: process.env.CHROME || (existsSync(fallback) ? fallback : undefined) });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto('file://' + join(here, 'insult.html'));
await page.evaluate(tl => { window.TL = tl; }, TL);
const shot = async (time, file) => { await page.evaluate(x => drawFrame(x), time); await page.screenshot({ path: file }); };
if (times) {
  for (const x of times) await shot(x, join(out, `t-${x}.png`));
  await browser.close(); process.exit(0);
}
if (stillsOnly) {
  for (const [i, l] of TL.lines.entries()) await shot((l.start + l.end) / 2, join(out, `still-${i}.png`));
  await shot(endStart + 1.5, join(out, 'still-end.png'));
  await browser.close();
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...TL.lines.flatMap((_, i) => ['-i', join(out, `still-${i}.png`)]), '-i', join(out, 'still-end.png'),
    '-filter_complex', `${TL.lines.map((_, i) => `[${i}]scale=270:480[s${i}];`).join('')}[${TL.lines.length}]scale=270:480[se];${TL.lines.map((_, i) => `[s${i}]`).join('')}[se]hstack=${TL.lines.length + 1}`,
    join(out, 'sheet.png')]);
  console.log('stills', out, 'total', total, 's'); process.exit(0);
}
rmSync(frames, { recursive: true, force: true }); mkdirSync(frames);
const n = Math.ceil(total * FPS);
for (let i = 0; i < n; i++) await shot(i / FPS, join(frames, String(i).padStart(5, '0') + '.png'));
await browser.close();

// 4. audio: voice lines at their start times + quiet street ambience, then encode
const L = ep.lines.filter(l => l.wav), amb = join(here, '../assets/sfx/street-distant.ogg');
const fc = L.map((l, i) => `[${i + 1}:a]adelay=${Math.round(l.start * 1000)}:all=1[v${i}];`).join('') +
  `[${L.length + 1}:a]atrim=0:${total},asetpts=PTS-STARTPTS,volume=0.25[amb];` +
  `${L.map((_, i) => `[v${i}]`).join('')}[amb]amix=inputs=${L.length + 1}:duration=longest:normalize=0,aformat=channel_layouts=stereo[a]`;
const file = join(out, `${ep.id}.mp4`);
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', join(frames, '%05d.png'),
  ...L.flatMap(l => ['-i', l.wav]), '-i', amb, '-filter_complex', fc, '-map', '0:v', '-map', '[a]',
  '-r', '30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-c:a', 'aac', '-b:a', '128k', '-ac', '2', '-t', String(total), file]);
rmSync(frames, { recursive: true, force: true });
console.log('ok', file, total, 's');
