// Validate an episode.json against the schema and the registry (sets, characters, shots, poses, beats, params).
// Usage: node tools/validate.mjs episodes/<id>      Exit code 1 with readable errors when invalid.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { z } from 'zod';
import { CHARACTERS, SETS, CHAR_SHOTS } from '../engine/registry.js';
import { POSE_NAMES } from '../engine/poses.js';
import { FACES } from '../engine/humanoid.js';

const CastEntry = z.union([z.string(), z.object({ id: z.string(), at: z.string().optional() })]);
const Line = z.object({
  say: z.string().optional(),               // spoken + captioned text
  speak: z.string().optional(),             // text sent to TTS when pronunciation differs (e.g. "koterij")
  duration: z.number().positive().optional(), // silent line length (s), only without `say`
  pauseBefore: z.number().min(0).optional(),
  pauseAfter: z.number().min(0).optional(),
  stress: z.string().optional(),
  set: z.string().optional(), shot: z.string().optional(), cast: z.array(CastEntry).optional(), speaker: z.string().optional(),
  pose: z.string().optional(), face: z.string().optional(),
  params: z.record(z.number()).optional(),
  beat: z.object({ name: z.string(), at: z.number().optional() }).optional(),
}).strict();
export const Episode = z.object({
  id: z.string(), series: z.string(), title: z.string(), format: z.literal('9:16').default('9:16'),
  voice: z.object({ provider: z.enum(['say', 'fish']), voice: z.string().optional(), rate: z.number().optional(), reference: z.string().optional() }),
  defaults: z.object({ set: z.string(), cast: z.array(CastEntry).default([]), params: z.record(z.number()).optional() }),
  // silences (s): between sentences inside a line, after a sentence ending in "..." (a beat), after each line
  timing: z.object({ sentenceGap: z.number().min(0).default(0.45), beatGap: z.number().min(0).default(1.0), lineGap: z.number().min(0).default(0.65) }).strict().default({}),
  lines: z.array(Line).min(1),
}).strict();

// Sentences are synthesised separately so the pauses between them are ours, not the TTS engine's.
export const sentences = (text) => text.trim().split(/(?<=[.!?…])\s+/).filter(Boolean);

export function validate(ep) {
  const errs = [];
  const parsed = Episode.safeParse(ep);
  if (!parsed.success) return parsed.error.issues.map(i => `${i.path.join('.')}: ${i.message}`);
  const e = parsed.data;
  let set = e.defaults.set, cast = e.defaults.cast;
  e.lines.forEach((ln, i) => {
    const at = `line ${i + 1}`;
    set = ln.set ?? set; cast = ln.cast ?? cast;
    const S = SETS[set];
    if (!S) { errs.push(`${at}: unknown set "${set}" (have: ${Object.keys(SETS).join(', ')})`); return; }
    const m = S.meta;
    if (!ln.say && !ln.duration) errs.push(`${at}: needs "say" or "duration"`);
    if (ln.say && ln.duration) errs.push(`${at}: use "say" or "duration", not both`);
    if (ln.shot && !CHAR_SHOTS.includes(ln.shot) && !m.shots.includes(ln.shot)) errs.push(`${at}: unknown shot "${ln.shot}" (character shots: ${CHAR_SHOTS.join(', ')}; ${set}: ${m.shots.join(', ')})`);
    if ((!ln.shot || CHAR_SHOTS.includes(ln.shot)) && !cast.length) errs.push(`${at}: character shot without anyone in the cast`);
    cast.forEach((c, j) => {
      const id = typeof c === 'string' ? c : c.id, anchor = typeof c === 'string' ? m.anchors[j] : (c.at ?? m.anchors[j]);
      if (!CHARACTERS[id]) errs.push(`${at}: unknown character "${id}" (have: ${Object.keys(CHARACTERS).join(', ')})`);
      if (!m.anchors.includes(anchor)) errs.push(`${at}: set "${set}" has no anchor "${anchor}" for ${id} (have: ${m.anchors.join(', ')})`);
    });
    if (ln.pose && !POSE_NAMES.includes(ln.pose)) errs.push(`${at}: unknown pose "${ln.pose}" (have: ${POSE_NAMES.join(', ')})`);
    if (ln.face && !FACES.includes(ln.face)) errs.push(`${at}: unknown face "${ln.face}" (have: ${FACES.join(', ')})`);
    if (ln.beat && !m.beats.includes(ln.beat.name)) errs.push(`${at}: set "${set}" has no beat "${ln.beat.name}" (have: ${m.beats.join(', ') || 'none'})`);
    for (const p of Object.keys(ln.params ?? {})) if (!m.params.includes(p)) errs.push(`${at}: set "${set}" has no param "${p}"`);
    if (ln.say && ln.speak && sentences(ln.say).length !== sentences(ln.speak).length) errs.push(`${at}: "say" and "speak" must have the same number of sentences`);
    if (ln.stress && ln.say && !ln.say.toLowerCase().includes(ln.stress.toLowerCase())) errs.push(`${at}: stress word "${ln.stress}" is not in the line`);
  });
  return errs;
}

export const load = (dir) => JSON.parse(readFileSync(resolve(dir, 'episode.json'), 'utf8'));

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = process.argv[2];
  if (!dir) { console.error('usage: node tools/validate.mjs episodes/<id>'); process.exit(2); }
  const errs = validate(load(dir));
  if (errs.length) { console.error(`✗ ${dir}\n  ` + errs.join('\n  ')); process.exit(1); }
  console.log(`✓ ${dir} is valid`);
}
