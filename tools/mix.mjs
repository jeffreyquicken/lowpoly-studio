// Sound mix: voice.wav + sfx/ambience/music (docs/decisions/0002-sound.md) -> audio/mix.wav (48 kHz stereo, ~-14 LUFS) + out/credits.txt.
// Usage: node tools/mix.mjs episodes/<id>
// No sounds in the episode: no mix.wav is written (a stale one is removed), render falls back to voice.wav.
// Library override for tests: SFX_MANIFEST=/path/manifest.json (files are resolved next to the manifest).
import { readFileSync, writeFileSync, existsSync, rmSync, mkdirSync } from 'node:fs';
import { resolve, dirname, basename } from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { load, validate, loadManifest, MANIFEST } from './validate.mjs';
import { norm } from '../engine/timeline.js';

const XFADE = 0.3, MUSIC_FADE_IN = 1, MUSIC_FADE_OUT = 2, MUSIC_GAIN = -18;
const r3 = x => +x.toFixed(3);
const probe = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).trim();

// TASL credit lines. Uses tools/sfx-fetch.mjs `credit(entry)` when that exports one, else the local format.
const localCredit = (e) => `"${e.title}" by ${e.creator ?? 'unknown'} (${e.creator_url || e.landing_url || ''}), CC BY ${e.license_version ?? ''} (${e.license_url ?? ''})`.replace(/\s+\(\)/g, '');
async function creditFn() {
  try { const m = await import('./sfx-fetch.mjs'); if (typeof m.credit === 'function') return m.credit; } catch {}
  return localCredit;
}

export async function mix(dir) {
  const D = resolve(dir), ep = load(D);
  const mixF = `${D}/audio/mix.wav`, credF = `${D}/out/credits.txt`;
  const uses = !!ep.music || ep.lines.some(l => l.sfx?.length || l.ambience);
  if (!uses) { rmSync(mixF, { force: true }); rmSync(credF, { force: true }); console.log('  mix: no sounds in this episode, voice only'); return null; }
  const errs = validate(ep); if (errs.length) throw new Error('episode invalid:\n  ' + errs.join('\n  '));
  const manifest = loadManifest(), mdir = dirname(MANIFEST());
  const voice = `${D}/audio/voice.wav`;
  if (!existsSync(voice)) throw new Error('no audio/voice.wav: run the voice step first');
  const timings = JSON.parse(readFileSync(`${D}/timings.json`, 'utf8'));
  const total = probe(voice);
  const fileOf = id => { const e = manifest[id], f = resolve(mdir, basename(e.file ?? `${id}`)); if (!existsSync(f)) throw new Error(`sound "${id}": file missing: ${f}`); return f; };

  // ---- resolve cues to absolute times
  const cues = [];   // {kind, id, t, gain, dur?, fadeIn?, fadeOut?, loop?}
  ep.lines.forEach((ln, i) => {
    const tm = timings.lines[i]; if (!tm) throw new Error(`timings.json has no entry for line ${i + 1}`);
    for (const c of ln.sfx ?? []) {
      let t;
      if (c.word !== undefined) { const w = (tm.words ?? []).find(w => norm(w.w) === norm(c.word)); if (!w) throw new Error(`line ${i + 1}: word "${c.word}" not in timings`); t = w.s; }
      else if (c.beat !== undefined) t = tm.start + (ln.beat.at ?? 0) + c.beat;
      else t = tm.start + (c.at ?? 0);
      if (t >= total) { console.warn(`  ! line ${i + 1} sfx ${c.id} at ${t.toFixed(2)}s is past the end, skipped`); continue; }
      cues.push({ kind: 'sfx', id: c.id, t: Math.max(0, t), gain: c.gain ?? 0, dur: c.dur, fadeIn: c.fadeIn, fadeOut: c.fadeOut, loop: c.loop });
    }
  });
  // ambience: sticky spans from the line that sets it until the line that changes it (first line -> from 0)
  const spans = []; let cur = null;
  ep.lines.forEach((ln, i) => {
    if (ln.ambience === undefined) return;
    const t = i === 0 ? 0 : timings.lines[i].start;
    if (cur) { cur.b = t; spans.push(cur); cur = null; }
    if (ln.ambience) cur = { id: ln.ambience.id, gain: ln.ambience.gain ?? 0, a: t };
  });
  if (cur) { cur.b = total; spans.push(cur); }
  for (const s of spans) cues.push({ kind: 'ambience', id: s.id, t: s.a, gain: s.gain, span: s.b - s.a });
  if (ep.music) cues.push({ kind: 'music', id: ep.music.id, t: 0, gain: ep.music.gain ?? MUSIC_GAIN });
  cues.sort((a, b) => a.t - b.t);

  // ---- graph
  const args = ['-loglevel', 'error', '-y', '-i', voice], chains = [], mixIn = [];
  const fmt = 'aresample=48000,aformat=channel_layouts=stereo';
  let n = 1;
  chains.push(`[0:a]${fmt},asplit=2[v][vsc]`); mixIn.push('[v]');
  const fade = (p, d, tot) => { const o = []; if (p.fadeIn) o.push(`afade=t=in:st=0:d=${r3(p.fadeIn)}`); if (p.fadeOut) o.push(`afade=t=out:st=${r3(Math.max(0, tot - p.fadeOut))}:d=${r3(p.fadeOut)}`); return o; };
  for (const c of cues) {
    const f = fileOf(c.id), k = n++, ch = [fmt];
    if (c.kind === 'sfx') {
      const len = c.dur ?? Math.min(probe(f), total - c.t);
      if (c.loop) args.push('-stream_loop', '-1');
      args.push('-i', f);
      ch.push(`atrim=0:${r3(len)}`, 'asetpts=PTS-STARTPTS', ...fade(c, 0, len));
      c.len = len;
    } else if (c.kind === 'ambience') {
      const len = c.span + (c.t + c.span >= total - 0.01 ? 0 : XFADE);   // overlap into the next span for the crossfade
      args.push('-stream_loop', '-1', '-i', f);
      ch.push(`atrim=0:${r3(len)}`, 'asetpts=PTS-STARTPTS', ...fade({ fadeIn: XFADE, fadeOut: XFADE }, 0, len));
      c.len = len;
    } else {
      const len = total;
      args.push('-stream_loop', '-1', '-i', f);
      ch.push(`atrim=0:${r3(len)}`, 'asetpts=PTS-STARTPTS', ...fade({ fadeIn: ep.music.fadeIn ?? MUSIC_FADE_IN, fadeOut: ep.music.fadeOut ?? MUSIC_FADE_OUT }, 0, len));
      c.len = len;
    }
    ch.push(`volume=${r3(c.gain)}dB`);
    if (c.t > 0) ch.push(`adelay=${Math.round(c.t * 1000)}:all=1`);
    if (c.kind === 'music' && ep.music.duck !== false) {
      chains.push(`[${k}:a]${ch.join(',')}[m${k}]`);
      chains.push(`[m${k}][vsc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400:makeup=1[d${k}]`);
      mixIn.push(`[d${k}]`);
    } else { chains.push(`[${k}:a]${ch.join(',')}[a${k}]`); mixIn.push(`[a${k}]`); }
  }
  if (!cues.some(c => c.kind === 'music' && ep.music?.duck !== false)) chains[0] = chains[0].replace('asplit=2[v][vsc]', 'anull[v]');
  chains.push(`${mixIn.join('')}amix=inputs=${mixIn.length}:normalize=0:duration=first:dropout_transition=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,apad[out]`);
  mkdirSync(`${D}/audio`, { recursive: true });
  execFileSync('ffmpeg', [...args, '-filter_complex', chains.join(';\n'), '-map', '[out]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', '-t', String(total), mixF], { stdio: 'inherit' });
  writeFileSync(`${D}/audio/mix-cues.json`, JSON.stringify({ total, cues: cues.map(c => ({ kind: c.kind, id: c.id, t: r3(c.t), len: r3(c.len), gain: c.gain })) }, null, 1));

  // ---- cue sheet + credits
  console.log('  time     kind      gain   id');
  for (const c of cues) console.log(`  ${c.t.toFixed(2).padStart(6)}s  ${c.kind.padEnd(8)}  ${String(c.gain).padStart(4)}  ${c.id}`);
  const used = [...new Set(cues.map(c => c.id))].map(id => ({ id, ...manifest[id] }));
  const credit = await creditFn();
  const by = used.filter(e => e.license === 'by').map(e => credit(e));
  const free = used.filter(e => e.license === 'cc0' || e.license === 'pdm').map(e => e.title ?? e.id);
  const lines = [...by];
  if (free.length) lines.push(`Also used (CC0 / public domain, no credit required): ${free.join(', ')}`);
  mkdirSync(`${D}/out`, { recursive: true });
  if (lines.length) writeFileSync(credF, lines.join('\n') + '\n'); else rmSync(credF, { force: true });
  console.log(`  mix: ${cues.length} cues -> ${mixF.replace(process.cwd() + '/', '')}${by.length ? `, ${by.length} credit(s) -> out/credits.txt` : ''}`);
  return mixF;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = process.argv[2];
  if (!dir) { console.error('usage: node tools/mix.mjs episodes/<id>'); process.exit(2); }
  try { await mix(dir); } catch (e) { console.error('✗ ' + e.message); process.exit(1); }
}
