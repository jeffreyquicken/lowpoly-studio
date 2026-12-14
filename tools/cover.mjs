// Cover image for a post: one frame of the episode (rendered without subtitles) + big hook text, same style as the captions.
// Usage: node tools/cover.mjs episodes/<id> --t 20.2 --text "I used the minister's excuse" [--stress excuse]  ("|" = line break)
// Writes episodes/<id>/out/cover.png (1080x1920). Text sits at ~22% height (above the faces): the profile grids
// (Instagram 4:5, TikTok 3:4) crop top and bottom, so the middle band is what stays visible.
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';
import { openEpisode } from './render.mjs';

const args = process.argv.slice(2);
const dir = resolve(args[0] || '');
const opt = k => { const i = args.indexOf(`--${k}`); return i > 0 ? args[i + 1] : undefined; };
const t = Number(opt('t')), text = opt('text'), stress = (opt('stress') || '').toLowerCase();
if (!args[0] || !Number.isFinite(t) || !text) {
  console.error('usage: node tools/cover.mjs episodes/<id> --t <seconds> --text "<hook>" [--stress <word>]');
  process.exit(1);
}
const out = join(dir, 'out', 'cover.png');
const ep = await openEpisode(dir, '&nocap');
const img = await ep.page.evaluate(async t => { await window.drawFrame(t); return document.getElementById('c').toDataURL('image/png').split(',')[1]; }, t);
await ep.close();

const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// '|' in the text forces a line break ("32 sauces.|4 seconds.")
const words = text.split('|').map(line => line.trim().split(/\s+/).map(w => {
  const hit = stress && w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '') === stress;
  return `<span${hit ? ' class="s"' : ''}>${esc(w)}</span>`;
}).join(' ')).join('<br>');

const html = `<!doctype html><html><body style="margin:0">
<div style="position:relative;width:1080px;height:1920px;background:url(data:image/png;base64,${img}) center/cover">
  <div style="position:absolute;left:60px;right:60px;top:22%;transform:translateY(-50%);text-align:center;
    font:900 118px/1.12 'Arial Black','Helvetica Neue',Arial,sans-serif;color:#fff;
    -webkit-text-stroke:22px #1a1612;paint-order:stroke fill">${words}</div>
</div>
<style>.s{color:#ffd23f}</style></body></html>`;

const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await page.setContent(html);
await page.screenshot({ path: out });
await browser.close();
console.log(out);
