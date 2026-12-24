// Backbones over land: data/backbones.json. No dependency, so the tests can use it.
export const NOW = 'now';
/** Is a network on the map of a year? A map of today says nothing about an earlier year, so only a historic network has one. */
export const alive = (n, year) => (year === NOW ? n.kind !== 'historic' : n.kind === 'historic' && n.from <= year && n.to >= year);
/** The years in which the historic map gets a new network, then today. */
export const stops = nets => [...new Set(nets.filter(n => n.kind === 'historic').map(n => n.from))].sort((a, b) => a - b).concat(NOW);
/** The lines between two places, each with all networks that use it: { a, b, medium, nets, gap }. gap: 'planned' or 'cut' when no network works there, 'sky' for a link over a satellite. */
export function sections(nets) {
  const all = new Map();
  for (const n of nets) for (const [i, j, flag] of n.links) {
    const a = Math.min(i, j), b = Math.max(i, j), key = `${n.medium === 'fiber' ? '' : n.medium}:${a}-${b}`, s = all.get(key) || { a, b, medium: n.medium, nets: [], gap: null };
    const gap = flag && flag !== 'wet' ? flag : null; s.gap = s.nets.length ? s.gap && gap : gap; if (!s.nets.includes(n)) s.nets.push(n); all.set(key, s);
  }
  return [...all.values()];
}
/** Places of a network from the ends to the middle, with space between them. far(a, b): the distance of two places. */
export function towns(net, far, n = 8, gap = 350) {
  const deg = new Map(); for (const [i, j] of net.links) for (const k of [i, j]) deg.set(k, (deg.get(k) || 0) + 1);
  const most = Math.max(...deg.values()), rank = k => (deg.get(k) === 1 ? most + 1 : deg.get(k)), out = [];
  for (const k of [...deg.keys()].sort((a, b) => rank(b) - rank(a))) if (out.length < n && out.every(q => far(q, k) > gap)) out.push(k);
  return out;
}
