// How a technology spread: the numbers of data/adoption.json for one technology, as texts and as lines of a chart.
const plain = new Intl.NumberFormat('en', { maximumSignificantDigits: 4 }), large = new Intl.NumberFormat('en', { notation: 'compact', compactDisplay: 'long', maximumSignificantDigits: 3 });
/** A value with its unit, short enough for a chart: 41.7%, 6.05 billion. */
export const said = (v, unit) => (unit === '%' ? `${plain.format(v)}%` : v >= 1e6 ? large.format(v) : plain.format(v));
/** The top of the scale. A share that passes the half stands on a scale up to 100%, so that a full line means everybody. */
export const top = lines => { const max = Math.max(...lines.flatMap(l => l.points.map(p => p[1]))); return lines[0].unit === '%' && max >= 50 ? 100 : max; };
export const of = (file, id) => file.items.filter(i => i.shows.includes(id));
/** The years in which a line reached the shares a and b, or null when the line began later or ended before. */
export const spread = ({ points }, a = 10, b = 50) => { const from = points.find(p => p[1] >= a), to = points.find(p => p[1] >= b); return from && to && from[1] <= a * 1.5 ? { from: from[0], to: to[0], years: to[0] - from[0] } : null; };
/** All things of one country beside each other, the fastest first. */
export const race = (file, start = 'us-') => file.items.filter(i => i.id.startsWith(start)).map(i => ({ i, ...spread(i) })).filter(r => r.years != null).sort((p, q) => p.years - q.years);
