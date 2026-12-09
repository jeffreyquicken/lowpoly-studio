#!/usr/bin/env node
// Generate a gap-filler sound with earshot and register it in the library.
//   node tools/sfx-gen.mjs <slug> "<prompt>" --kind sfx|ambience [--dur s] [--seed n]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { convert, probeDuration, readManifest, writeManifest, writeCredits, ROOT } from './sfx-fetch.mjs';

const argv = process.argv.slice(2), pos = [], f = {};
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) f[argv[i].slice(2)] = argv[++i]; else pos.push(argv[i]);
}
const [slug, prompt] = pos;
const kind = f.kind;
if (!slug || !prompt || !['sfx', 'ambience'].includes(kind)) {
  console.error('usage: sfx-gen.mjs <slug> "<prompt>" --kind sfx|ambience [--dur s] [--seed n]'); process.exit(2);
}
if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) { console.error('slug must be lowercase a-z0-9-'); process.exit(2); }
const seed = f.seed != null ? +f.seed : 1;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sfx-gen-'));
try {
  const raw = path.join(tmp, 'gen.wav');
  const args = ['make', prompt, '--seed', String(seed), '-o', raw];
  if (f.dur) args.push('--dur', f.dur);
  execFileSync('earshot', args, { stdio: ['ignore', 'inherit', 'inherit'] });
  const file = convert(raw, slug, kind, {});
  const entry = { slug, file, kind, source: 'earshot', prompt, seed, dur: f.dur ? +f.dur : null, license: 'generated', duration: +probeDuration(path.join(ROOT, file)).toFixed(2) };
  const m = readManifest(); m[slug] = entry; writeManifest(m); writeCredits(m);
  console.log(`generated ${slug}: ${file} ${entry.duration}s`);
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
