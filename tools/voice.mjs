// Voice step: text-to-speech per line -> audio/voice.wav + timings.json (line + word times, mouth envelope).
// Usage: node tools/voice.mjs episodes/<id> [--force]
// Providers: "say" (macOS built-in, stand-in voice) and "fish" (Fish Audio API, to be added).
// Clips are cached by (provider, voice, rate, text) so re-runs only synthesise changed lines.
import { execFileSync } from 'node:child_process';
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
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
const pcm = (file) => { const b = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', file, '-f', 's16le', '-ac', '1', '-ar', String(SR), '-']); return new Int16Array(b.buffer, b.byteOffset, b.length / 2); };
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
  parts.push(new Int16Array(Math.round(SR * 0.3))); t += 0.3;
  const all = new Int16Array(parts.reduce((a, p) => a + p.length, 0)); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; }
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

if (process.argv[1].endsWith('voice.mjs')) {
  const dir = process.argv[2];
  if (!dir) { console.error('usage: node tools/voice.mjs episodes/<id> [--force]'); process.exit(2); }
  try { makeVoice(dir, process.argv.includes('--force')); } catch (e) { console.error('✗ ' + e.message); process.exit(1); }
}
