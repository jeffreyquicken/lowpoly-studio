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
