// Ligne-claire look test -> out/ligne-claire.mp4 (5 s, 12 drawings/s, 1080x1920) + stills.
// Usage: node docs/look-test/ligne-claire/render.mjs [--stills 0.5,2,3.6]
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const root = join(dir, '../../..');
const out = join(dir, 'out'), frames = join(out, 'frames');
const DUR = 5, FPS = 12;
const fallback = `${process.env.HOME}/Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`;
const exe = process.env.CHROME || (existsSync(fallback) ? fallback : undefined);

const stillsArg = process.argv.indexOf('--stills');
const stills = stillsArg > 0 ? process.argv[stillsArg + 1].split(',').map(Number) : [0.5, 2.0, 3.6];

mkdirSync(out, { recursive: true });
rmSync(frames, { recursive: true, force: true }); mkdirSync(frames);
const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto('file://' + join(dir, 'index.html'));
for (const t of stills) {
  await page.evaluate(t => drawFrame(t), t);
  await page.screenshot({ path: join(out, `still-${t}.png`) });
}
for (let i = 0; i < DUR * FPS; i++) {
  await page.evaluate(t => drawFrame(t), i / FPS);
  await page.screenshot({ path: join(frames, String(i).padStart(5, '0') + '.png') });
}
await browser.close();

const sfx = join(root, 'assets/sfx');
execFileSync('ffmpeg', ['-loglevel', 'error', '-y',
  '-framerate', String(FPS), '-i', join(frames, '%05d.png'),
  '-i', join(sfx, 'street-distant.ogg'), '-i', join(sfx, 'rain-loop.ogg'),
  '-filter_complex',
  '[1:a]atrim=0:5,asetpts=PTS-STARTPTS,volume=0.7[s];' +
  '[2:a]atrim=0:2.4,asetpts=PTS-STARTPTS,afade=t=in:d=0.5,adelay=2600:all=1[r];' +
  '[s][r]amix=inputs=2:duration=first:normalize=0,aformat=channel_layouts=stereo[a]',
  '-map', '0:v', '-map', '[a]', '-r', '30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18',
  '-c:a', 'aac', '-b:a', '128k', '-ac', '2', '-t', String(DUR), join(out, 'ligne-claire.mp4')]);
rmSync(frames, { recursive: true, force: true });
console.log('ok', join(out, 'ligne-claire.mp4'));
