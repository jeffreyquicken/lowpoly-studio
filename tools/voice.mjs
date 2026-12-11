// Voice step: text-to-speech per line -> audio/voice.wav + timings.json (line + word times, mouth envelope).
// Usage: node tools/voice.mjs episodes/<id> [--force]
// Providers: "say" (macOS built-in, stand-in voice), "fish" (Fish Audio API, to be added) and "take"
// (one recorded or ElevenLabs-generated take for the whole episode: word times from faster-whisper, the take's own pauses are kept).
// Clips are cached by (provider, voice, rate, text) so re-runs only synthesise changed lines.
import { execFileSync } from 'node:child_process';
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { homedir } from 'node:os';
import { load, validate, Episode, sentences } from './validate.mjs';

const SR = 48000, FPS = 30;

const providers = {
  say(text, v, wavOut) {
    const aiff = wavOut.replace(/\.wav$/, '.aiff');
    execFileSync('say', ['-v', v.voice ?? 'Grandpa (English (UK))', '-r', String(v.rate ?? 165), '-o', aiff, text]);
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', aiff, '-ac', '1', '-ar', String(SR), wavOut]);
  },
  fish(text, v, wavOut) {
    // TODO: Fish Audio TTS. Key goes in ~/.kb/fish.env as FISH_API_KEY=... (never in this repo).
    // Implement: POST the text with v.reference (voice model id), save the returned audio, convert to mono 48 kHz wav.
    const env = join(homedir(), '.kb', 'fish.env');
    throw new Error(`Fish Audio provider not implemented yet (key file: ${env}). Use provider "say" for now.`);
  },
};

// decode any audio file to mono Int16 PCM at 48 kHz
const pcm = (file) => { const b = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', file, '-f', 's16le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 1 << 30 }); return new Int16Array(b.buffer, b.byteOffset, b.length / 2); };
function trimSilence(x, thr = 300) {
  let a = 0, b = x.length - 1;
  while (a < b && Math.abs(x[a]) < thr) a++;
  while (b > a && Math.abs(x[b]) < thr) b--;
  return x.subarray(Math.max(0, a - SR * 0.02), Math.min(x.length, b + SR * 0.05));
}
function wavBytes(x) {
  const h = Buffer.alloc(44), n = x.length * 2;
  h.write('RIFF', 0); h.writeUInt32LE(36 + n, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(n, 40);
  return Buffer.concat([h, Buffer.from(x.buffer, x.byteOffset, n)]);
}
// Word times spread over the clip by word length, with extra weight after punctuation.
function wordTimes(text, s, e) {
  const words = text.split(/\s+/).filter(Boolean);
  const w = words.map(x => x.replace(/[^\p{L}\p{N}]/gu, '').length + 1.5 + (/[.,!?;:]$/.test(x) ? 3 : 0));
  const tot = w.reduce((a, b) => a + b, 0); let t = s;
  return words.map((x, i) => { const d = (e - s) * w[i] / tot; const r = { w: x, s: +t.toFixed(3), e: +(t + d).toFixed(3) }; t += d; return r; });
}

export function makeVoice(dir, force = false) {
  const ep = load(dir), errs = validate(ep);
  if (errs.length) throw new Error('episode invalid:\n  ' + errs.join('\n  '));
  if (ep.voice.provider === 'take') return makeFromTake(dir, ep, force);
  const v = ep.voice, prov = providers[v.provider], T = Episode.parse(ep).timing;
  const cache = resolve(dir, 'audio', 'cache'); mkdirSync(cache, { recursive: true });
  const parts = [], lines = [];
  let t = 0.4; parts.push(new Int16Array(Math.round(SR * 0.4)));
  ep.lines.forEach((ln, i) => {
    // the line (and its shot) starts before pauseBefore: cut first, then the silence, then the words
    const start = t, silence = (s) => { if (s > 0) { parts.push(new Int16Array(Math.round(SR * s))); t += s; } };
    silence(ln.pauseBefore ?? 0);
    if (ln.say) {
      const shown = sentences(ln.say), spoken = sentences(ln.speak ?? ln.say), words = [];
      spoken.forEach((text, k) => {
        const key = createHash('sha1').update(JSON.stringify([v.provider, v.voice, v.rate, v.reference, text])).digest('hex').slice(0, 12);
        const wav = join(cache, `${key}.wav`);
        if (force || !existsSync(wav)) { console.log(`  synth line ${i + 1}.${k + 1}: ${text}`); prov(text, v, wav); }
        const clip = trimSilence(pcm(wav)), d = clip.length / SR;
        parts.push(clip); words.push(...wordTimes(shown[k], t + 0.03, t + d - 0.05)); t += d;
        if (k < spoken.length - 1) silence(/(\.\.\.|…)$/.test(shown[k]) ? T.beatGap : T.sentenceGap);
      });
      lines.push({ start: +start.toFixed(3), end: +t.toFixed(3), words });
      silence(ln.pauseAfter ?? T.lineGap);
    } else {
      silence(ln.duration);
      lines.push({ start: +start.toFixed(3), end: +t.toFixed(3), words: [] });
    }
  });
  parts.push(new Int16Array(Math.round(SR * 0.3)));
  return finish(dir, parts, lines);
}

// join the parts -> audio/voice.wav, mouth envelope -> timings.json
function finish(dir, parts, lines) {
  const all = new Int16Array(parts.reduce((a, p) => a + p.length, 0)); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; }
  mkdirSync(resolve(dir, 'audio'), { recursive: true });
  writeFileSync(resolve(dir, 'audio', 'voice.wav'), wavBytes(all));
  // mouth envelope: RMS per video frame, normalised to the 95th percentile of voiced frames
  const hop = SR / FPS, rms = [];
  for (let f = 0; f * hop < all.length; f++) { let s = 0; const a = f * hop, b = Math.min(all.length, a + hop); for (let k = a; k < b; k++) s += all[k] * all[k]; rms.push(Math.sqrt(s / Math.max(1, b - a))); }
  const voiced = rms.filter(r => r > 200).sort((a, b) => a - b), p95 = voiced[Math.floor(voiced.length * 0.95)] || 1;
  const env = rms.map(r => +Math.min(1, Math.sqrt(Math.max(0, r - 150) / p95)).toFixed(3));
  const timings = { fps: FPS, duration: +(all.length / SR).toFixed(3), lines, env };
  writeFileSync(resolve(dir, 'timings.json'), JSON.stringify(timings, null, 0).replace(/("env":)/, '\n$1'));
  console.log(`✓ voice: ${timings.duration}s, ${lines.length} lines -> ${dir}/audio/voice.wav + timings.json`);
  return timings;
}

// ---- provider "take": one audio file for all spoken lines ----
// Whisper words are cached next to the take (<take>.words.json, commit it). Aligner: ASR_PYTHON (default /tmp/asr/bin/python,
// a Python 3.12 venv with faster-whisper; see skills/explainer setup).
const HERE = dirname(fileURLToPath(import.meta.url));
function asrWords(takeFile, force) {
  const cache = takeFile.replace(/\.[^.]+$/, '') + '.words.json';
  if (!force && existsSync(cache)) return JSON.parse(readFileSync(cache, 'utf8'));
  const f32 = join(dirname(cache), '.asr.f32');
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', takeFile, '-ac', '1', '-ar', '16000', '-f', 'f32le', f32]);
  const py = process.env.ASR_PYTHON ?? '/tmp/asr/bin/python';
  if (!existsSync(py)) throw new Error(`no aligner at ${py}: uv venv -p 3.12 /tmp/asr && VIRTUAL_ENV=/tmp/asr uv pip install faster-whisper`);
  console.log('  aligning take with faster-whisper …');
  execFileSync(py, ['-I', join(HERE, 'asr.py'), f32, cache], { stdio: ['ignore', 'ignore', 'inherit'] });
  execFileSync('rm', ['-f', f32]);
  return JSON.parse(readFileSync(cache, 'utf8'));
}
const lev = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
const nrm = (w) => String(w).toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '');
// global alignment of script tokens to whisper words; returns for each token the index of its whisper word or -1
function alignTokens(toks, words) {
  const A = toks.map(nrm), B = words.map(w => nrm(w.w)), n = A.length, m = B.length;
  const sim = (a, b) => a === b ? 2 : (a && b && (a.startsWith(b) || b.startsWith(a) || lev(a, b) <= Math.max(1, Math.floor(Math.max(a.length, b.length) / 2.5)))) ? 1 : -1;
  const S = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
  for (let i = 1; i <= n; i++) S[i][0] = -i; for (let j = 1; j <= m; j++) S[0][j] = -j * 0.5;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) S[i][j] = Math.max(S[i - 1][j - 1] + sim(A[i - 1], B[j - 1]), S[i - 1][j] - 1, S[i][j - 1] - 0.5);
  const map = new Array(n).fill(-1); let i = n, j = m;
  while (i > 0 && j > 0) {
    if (S[i][j] === S[i - 1][j - 1] + sim(A[i - 1], B[j - 1])) { if (sim(A[i - 1], B[j - 1]) > 0) map[i - 1] = j - 1; i--; j--; }
    else if (S[i][j] === S[i - 1][j] - 1) i--; else j--;
  }
  return map;
}
function makeFromTake(dir, ep, force) {
  const takeFile = resolve(dir, ep.voice.take);
  if (!existsSync(takeFile)) throw new Error(`take not found: ${takeFile}`);
  const words = asrWords(takeFile, force), audio = pcm(takeFile), dur = audio.length / SR;
  const spoken = ep.lines.map((ln, i) => ({ ln, i })).filter(x => x.ln.say);
  const toks = spoken.flatMap(({ ln, i }) => ln.say.split(/\s+/).filter(Boolean).map(w => ({ w, line: i })));
  const map = alignTokens(toks.map(t => t.w), words);
  const hit = map.filter(x => x >= 0).length;
  console.log(`  take: ${dur.toFixed(2)} s, ${words.length} whisper words, ${hit}/${toks.length} script words matched`);
  if (hit < toks.length * 0.75) throw new Error('take does not match the script (under 75 % of words matched): is "say" what was spoken?');
  // times per token in take time; unmatched tokens interpolated between matched neighbours
  toks.forEach((t, k) => { if (map[k] >= 0) { t.s = words[map[k]].s; t.e = words[map[k]].e; } });
  // unmatched run between matched neighbours: spread over the unmatched whisper words in between if any (misheard words),
  // else over the gap
  toks.forEach((t, k) => { if (t.s !== undefined) return;
    let a = k - 1; while (a >= 0 && toks[a].s === undefined) a--; let b = k + 1; while (b < toks.length && toks[b].s === undefined) b++;
    const wa = a >= 0 ? map[a] + 1 : 0, wb = b < toks.length ? map[b] - 1 : words.length - 1;
    const [t0, t1] = wb >= wa ? [words[wa].s, words[wb].e] : [a >= 0 ? toks[a].e : 0, b < toks.length ? toks[b].s : dur];
    const n = b - a - 1, q = (t1 - t0) / n, p = k - a - 1;
    t.s = t0 + q * p; t.e = t0 + q * (p + 1); });
  // whisper often dates a word that follows a pause too early (it glues it to the previous phrase): if a word starts
  // more than 0.6 s before the next one, move it up against the next word
  // (a gap after it, or the word stretched over the pause: far longer than its letters need)
  for (let k = toks.length - 2; k >= 0; k--) { const t = toks[k], gap = toks[k + 1].s - t.e, len = nrm(t.w).length;
    const stretched = t.e - t.s >= Math.max(0.55, 0.1 * len + 0.35);
    if ((gap > 0.6 || stretched) && !/[.,!?;:…]$/.test(t.w)) { const d = Math.min(t.e - t.s, 0.08 * len + 0.15); t.e = toks[k + 1].s - 0.03; t.s = t.e - d; } }
  // per spoken line: first/last word; take segment boundaries just before each line's first word
  const span = spoken.map(({ i }) => { const ws = toks.filter(t => t.line === i); return { i, ws, s: ws[0].s, e: ws.at(-1).e }; });
  span.forEach((x, k) => { x.cut = k === 0 ? 0 : Math.max(span[k - 1].e + 0.05, x.s - 0.15); });
  span.forEach((x, k) => { x.cutEnd = k + 1 < span.length ? span[k + 1].cut : dur; });
  const parts = [new Int16Array(Math.round(SR * 0.4))], lines = []; let t = 0.4;
  ep.lines.forEach((ln, i) => {
    const start = t;
    if (ln.say) {
      const x = span.find(y => y.i === i), next = ep.lines[i + 1];
      // mid-episode cutaway (a silent line between two spoken lines): the cutaway replaces the take's own silence,
      // so trim it after the line before, and honour pauseBefore on the line after (e.g. the stare before 'Allez.')
      const midCut = (j) => !ep.lines[j]?.say && ep.lines[j - 1]?.say && ep.lines[j + 1]?.say;
      if (i > 0 && midCut(i - 1) && ln.pauseBefore) { parts.push(new Int16Array(Math.round(SR * ln.pauseBefore))); t += ln.pauseBefore; }
      const cutEnd = midCut(i + 1) ? Math.min(x.cutEnd, x.e + 0.25) : x.cutEnd;   // 0.25 s: whisper ends a word before its soft tail ('s', breath)
      const off = t - x.cut;
      parts.push(audio.subarray(Math.round(x.cut * SR), Math.round(cutEnd * SR))); t += cutEnd - x.cut;
      lines.push({ start: +start.toFixed(3), end: +(x.e + off).toFixed(3), words: x.ws.map(w => ({ w: w.w, s: +(w.s + off).toFixed(3), e: +(w.e + off).toFixed(3) })) });
      if (!next?.say && ln.pauseAfter) { parts.push(new Int16Array(Math.round(SR * ln.pauseAfter))); t += ln.pauseAfter; }   // before a silent line, or an end hold
    } else {
      parts.push(new Int16Array(Math.round(SR * ln.duration))); t += ln.duration;
      lines.push({ start: +start.toFixed(3), end: +t.toFixed(3), words: [] });
    }
  });
  parts.push(new Int16Array(Math.round(SR * 0.3)));
  return finish(dir, parts, lines);
}

if (process.argv[1].endsWith('voice.mjs')) {
  const dir = process.argv[2];
  if (!dir) { console.error('usage: node tools/voice.mjs episodes/<id> [--force]'); process.exit(2); }
  try { makeVoice(dir, process.argv.includes('--force')); } catch (e) { console.error('✗ ' + e.message); process.exit(1); }
}
