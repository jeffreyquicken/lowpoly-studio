// Validate an episode.json against the schema and the registry (sets, characters, shots, poses, beats, params).
// Usage: node tools/validate.mjs episodes/<id>      Exit code 1 with readable errors when invalid.
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { z } from 'zod';
import { CHARACTERS, SETS, CHAR_SHOTS } from '../engine/registry.js';
import { POSE_NAMES } from '../engine/poses.js';
import { FACES } from '../engine/humanoid.js';
import { norm } from '../engine/timeline.js';

const CastEntry = z.union([z.string(), z.object({ id: z.string(), at: z.string().optional(), face: z.string().optional() })]);
// Sound (docs/decisions/0002-sound.md). Exactly one of at/word/beat per cue.
const Sfx = z.object({
  id: z.string(), at: z.number().min(0).optional(), word: z.string().optional(), beat: z.number().optional(),
  gain: z.number().optional(), dur: z.number().positive().optional(), fadeIn: z.number().min(0).optional(), fadeOut: z.number().min(0).optional(), loop: z.boolean().optional(),
}).strict();
const Ambience = z.object({ id: z.string(), gain: z.number().optional() }).strict().nullable();
const Music = z.object({ id: z.string(), gain: z.number().optional(), duck: z.boolean().optional(), fadeIn: z.number().min(0).optional(), fadeOut: z.number().min(0).optional() }).strict();
export const MANIFEST = () => process.env.SFX_MANIFEST ? resolve(process.env.SFX_MANIFEST) : resolve(import.meta.dirname, '..', 'assets', 'sfx', 'manifest.json');
export const loadManifest = () => { const f = MANIFEST(); return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null; };

const Line = z.object({
  say: z.string().optional(),               // spoken + captioned text
  speak: z.string().optional(),             // text sent to TTS when pronunciation differs (e.g. "koterij")
  duration: z.number().positive().optional(), // silent line length (s), only without `say`
  pauseBefore: z.number().min(0).optional(),
  pauseAfter: z.number().min(0).optional(),
  stress: z.string().optional(),
  set: z.string().optional(), shot: z.string().optional(), cast: z.array(CastEntry).optional(), speaker: z.string().optional(),
  pose: z.string().optional(), face: z.string().optional(),
  mouth: z.boolean().optional(),            // false: the speaker acts (pose, face) but the mouth stays shut, e.g. Marleen pointing while Dirk narrates
  params: z.record(z.number()).optional(),
  beat: z.object({ name: z.string(), at: z.number().optional() }).optional(),
  sfx: z.array(Sfx).optional(),
  ambience: Ambience.optional(),            // sticky; null stops it
}).strict();
export const Episode = z.object({
  id: z.string(), series: z.string(), title: z.string(), format: z.enum(['9:16', '16:9']).default('9:16'),
  // provider "take": one recorded/generated take for the whole episode (`take`: path relative to the episode dir), aligned with faster-whisper
  voice: z.object({ provider: z.enum(['say', 'fish', 'take']), voice: z.string().optional(), rate: z.number().optional(), reference: z.string().optional(), take: z.string().optional() }),
  defaults: z.object({ set: z.string(), cast: z.array(CastEntry).default([]), params: z.record(z.number()).optional() }),
  // silences (s): between sentences inside a line, after a sentence ending in "..." (a beat), after each line
  timing: z.object({ sentenceGap: z.number().min(0).default(0.45), beatGap: z.number().min(0).default(1.0), lineGap: z.number().min(0).default(0.65) }).strict().default({}),
  // on-screen hook text for the first seconds ('|' = line break), drawn by engine/captions.js drawHook
  hook: z.object({ text: z.string(), stress: z.string().optional(), until: z.number().positive().optional() }).strict().optional(),
  music: Music.optional(),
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
  const usesSound = !!e.music || e.lines.some(l => l.sfx?.length || l.ambience);
  const manifest = usesSound ? loadManifest() : null;
  if (usesSound && !manifest) errs.push(`sound used but no manifest at ${MANIFEST()} (build the library with tools/sfx-fetch.mjs / sfx-gen.mjs)`);
  const checkId = (where, id) => { if (manifest && !manifest[id]) errs.push(`${where}: unknown sound id "${id}" (not in manifest)`); };
  if (e.music) checkId('music', e.music.id);
  if (e.voice?.provider === 'take' && !e.voice.take) errs.push('voice: provider "take" needs "take" (audio file, relative to the episode)');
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
      if (typeof c !== 'string' && c.face && !FACES.includes(c.face)) errs.push(`${at}: unknown face "${c.face}" for ${id} (have: ${FACES.join(', ')})`);
      if (!m.anchors.includes(anchor)) errs.push(`${at}: set "${set}" has no anchor "${anchor}" for ${id} (have: ${m.anchors.join(', ')})`);
    });
    if (ln.pose && !POSE_NAMES.includes(ln.pose)) errs.push(`${at}: unknown pose "${ln.pose}" (have: ${POSE_NAMES.join(', ')})`);
    if (ln.face && !FACES.includes(ln.face)) errs.push(`${at}: unknown face "${ln.face}" (have: ${FACES.join(', ')})`);
    if (ln.beat && !m.beats.includes(ln.beat.name)) errs.push(`${at}: set "${set}" has no beat "${ln.beat.name}" (have: ${m.beats.join(', ') || 'none'})`);
    for (const p of Object.keys(ln.params ?? {})) if (!m.params.includes(p)) errs.push(`${at}: set "${set}" has no param "${p}"`);
    if (ln.say && ln.speak && sentences(ln.say).length !== sentences(ln.speak).length) errs.push(`${at}: "say" and "speak" must have the same number of sentences`);
    if (ln.stress && ln.say && !ln.say.toLowerCase().includes(ln.stress.toLowerCase())) errs.push(`${at}: stress word "${ln.stress}" is not in the line`);
    (ln.sfx ?? []).forEach((c, k) => {
      const w = `${at} sfx ${k + 1}`;
      checkId(w, c.id);
      if ([c.at, c.word, c.beat].filter(x => x !== undefined).length > 1) errs.push(`${w}: use only one of at, word, beat`);
      if (c.word !== undefined && !(ln.say ?? '').split(/\s+/).some(x => norm(x) === norm(c.word))) errs.push(`${w}: word "${c.word}" is not in the line`);
      if (c.beat !== undefined && !ln.beat) errs.push(`${w}: "beat" needs a line with a beat`);
      if (c.loop && !c.dur) errs.push(`${w}: loop needs dur`);
    });
    if (ln.ambience) checkId(`${at} ambience`, ln.ambience.id);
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
