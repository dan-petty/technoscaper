/** Where the parts of a device stand. all: for each lane the ages of its parts, 1 to 7, the youngest first. Older is further left. Each age is as wide as the lane with the most parts in it. w: the width of one part, gap: the space at the border of an age.
 *  Returns { wide, ages: [{ age, x, w }] from the left end at 0, spots: for each lane the middle of each part }. */
export function layout(all, w, gap) {
  const used = [...new Set(all.flat())].sort((a, b) => a - b), ages = []; let x = 0;
  for (const age of used) { const n = Math.max(...all.map(l => l.filter(a => a === age).length)); ages.push({ age, x, w: n * w + gap, n }); x += n * w + gap; }
  const spots = all.map(l => l.map((age, i) => { const a = ages.find(q => q.age === age), older = l.filter((b, j) => b === age && j > i).length, own = l.filter(b => b === age).length; return a.x + gap / 2 + (a.n - own) * w / 2 + (older + .5) * w; }));
  return { wide: x, ages, spots };
}
/** The ideas that more than one device stands on, the oldest first: [{ tech, since, in: how many devices }]. year: the first year of a technology. */
export function shared(items, year) {
  const of = new Map(); for (const d of items) for (const s of d.steps) of.set(s.tech, (of.get(s.tech) || new Set()).add(d.view));
  return [...of].filter(([, v]) => v.size > 1).map(([tech, v]) => ({ tech, since: year(tech), in: v.size })).sort((a, b) => a.since - b.since);
}
