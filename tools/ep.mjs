// One command per episode: validate -> voice (cached per line) -> stills (+ contact sheet) [-> mp4]
// Usage: node tools/ep.mjs episodes/<id> [--mp4] [--force-voice]
import { load, validate } from './validate.mjs';
import { makeVoice } from './voice.mjs';
import { stills, mp4 } from './render.mjs';

const a = process.argv.slice(2), dir = a.find(x => !x.startsWith('--'));
if (!dir) { console.error('usage: node tools/ep.mjs episodes/<id> [--mp4] [--force-voice]'); process.exit(2); }
try {
  const errs = validate(load(dir));
  if (errs.length) throw new Error('episode invalid:\n  ' + errs.join('\n  '));
  console.log(`✓ ${dir} is valid`);
  makeVoice(dir, a.includes('--force-voice'));
  await stills(dir);
  if (a.includes('--mp4')) await mp4(dir);
} catch (e) { console.error('✗ ' + e.message); process.exit(1); }
