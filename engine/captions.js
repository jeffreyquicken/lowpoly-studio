// Captions: a few words at a time (max 3 words / ~18 chars), white with a dark outline,
// the stressed word in yellow, a small hop when a chunk appears.
import { norm } from './timeline.js';

export function chunkWords(words) {
  const chunks = []; let cur = [];
  for (const w of words) {
    const len = cur.reduce((a, x) => a + x.w.length + 1, 0) + w.w.length;
    if (cur.length && (cur.length >= 3 || len > 18)) { chunks.push(cur); cur = []; }
    cur.push(w);
    if (/[.!?,]$/.test(w.w)) { chunks.push(cur); cur = []; }
  }
  if (cur.length) chunks.push(cur);
  return chunks.map(ws => ({ words: ws, s: ws[0].s, e: ws[ws.length - 1].e }));
}

export function drawCaption(ctx, W, H, line, t) {
  if (!line?.words?.length) return;
  const chunks = line._chunks ??= chunkWords(line.words);
  let c = null;
  for (let i = 0; i < chunks.length; i++) {
    const next = chunks[i + 1];
    const end = next ? next.s : Math.max(chunks[i].e + 0.35, line.end);
    if (t >= chunks[i].s && t < end) { c = chunks[i]; break; }
  }
  if (!c) return;
  const hop = Math.max(0, 1 - (t - c.s) / 0.12);
  ctx.save();
  ctx.font = '900 88px "Arial Black", "Helvetica Neue", Arial, sans-serif';
  ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const sp = 24, ws = c.words.map(w => ctx.measureText(w.w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  const scale = Math.min(1, (W * 0.9) / tot);
  ctx.translate(W / 2, H * 0.71 - hop * 18); ctx.scale(scale, scale);
  let x = -tot / 2;
  c.words.forEach((w, i) => {
    const shown = t >= w.s - 0.02;
    if (shown) {
      ctx.lineWidth = 16; ctx.strokeStyle = '#1a1612'; ctx.strokeText(w.w, x, 0);
      ctx.fillStyle = line.stress && norm(w.w) === norm(line.stress) ? '#ffd23f' : '#ffffff'; ctx.fillText(w.w, x, 0);
    }
    x += ws[i] + sp;
  });
  ctx.restore();
}

// Hook: big text at the top for the first seconds (episode.hook), same style as the cover, so the video
// says what it is about with the sound off. '|' = line break. Gone with a 0.25 s fade at `until` (default 2.5 s).
export function drawHook(ctx, W, H, hook, t) {
  const until = hook?.until ?? 2.5;
  if (!hook?.text || t >= until) return;
  const a = Math.min(1, (until - t) / 0.25);
  ctx.save(); ctx.globalAlpha = a;
  ctx.font = '900 118px "Arial Black", "Helvetica Neue", Arial, sans-serif';
  ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const lines = hook.text.split('|').map(s => s.trim()), lh = 132, y0 = H * 0.22 - (lines.length - 1) * lh / 2;
  lines.forEach((line, k) => {
    const ws = line.split(/\s+/), sp = 30, wd = ws.map(w => ctx.measureText(w).width), tot = wd.reduce((x, y) => x + y, 0) + sp * (ws.length - 1);
    const sc = Math.min(1, (W - 120) / tot);
    ctx.save(); ctx.translate(W / 2, y0 + k * lh); ctx.scale(sc, sc);
    let x = -tot / 2;
    ws.forEach((w, i) => {
      ctx.lineWidth = 22; ctx.strokeStyle = '#1a1612'; ctx.strokeText(w, x, 0);
      ctx.fillStyle = hook.stress && norm(w) === norm(hook.stress) ? '#ffd23f' : '#ffffff'; ctx.fillText(w, x, 0);
      x += wd[i] + sp;
    });
    ctx.restore();
  });
  ctx.restore();
}
