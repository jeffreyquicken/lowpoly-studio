// Turns episode.json + timings.json into resolved lines with absolute times.
// Sticky fields (carry over to the next line until changed): set, cast, at, params, speaker.
// Per-line fields with defaults: shot (medium), pose (rest), face (flat).
export function resolveTimeline(episode, timings) {
  const out = [];
  let set = episode.defaults?.set, cast = (episode.defaults?.cast ?? []).map(c => (typeof c === 'string' ? { id: c } : c)), params = { ...(episode.defaults?.params ?? {}) }, speaker;
  episode.lines.forEach((ln, i) => {
    const tm = timings.lines[i];
    if (!tm) throw new Error(`timings.json has no entry for line ${i + 1}; run the voice step again`);
    set = ln.set ?? set;
    if (ln.cast) cast = ln.cast.map(c => (typeof c === 'string' ? { id: c } : c));
    params = { ...params, ...(ln.params ?? {}) };
    speaker = ln.speaker ?? (ln.cast ? cast[0]?.id : (speaker ?? cast[0]?.id));
    const stressWord = tm.words?.find(w => norm(w.w) === norm(ln.stress ?? ''));
    out.push({
      i, set, cast, params, speaker,
      say: ln.say ?? '', shot: ln.shot ?? 'medium', pose: ln.pose ?? 'rest', face: ln.face ?? 'flat', mouth: ln.mouth ?? true,
      beat: ln.beat ?? null,
      start: tm.start, end: tm.end, words: tm.words ?? [],
      stressT: stressWord ? stressWord.s : tm.start + Math.min(0.4, (tm.end - tm.start) / 2),
      stress: ln.stress ?? null,
    });
  });
  return out;
}
export const norm = (w) => String(w).toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
