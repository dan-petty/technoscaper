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
/** The name of a line without its country. */
export const title = i => i.title.replace(/ in the United States$/, '');
/** The things in the homes of one country, by the first year of their numbers. */
export const homes = (file, start = 'us-') => file.items.filter(i => i.id.startsWith(start) && i.unit === '%').sort((a, b) => a.points[0][0] - b.points[0][0]);
/** The year in which about a tenth had the thing, or null when the numbers begin later. */
export const tenth = ({ points }) => { const p = points.find(p => p[1] >= 10); return p && p[1] <= 15 ? p[0] : null; };
/** The points of a line from that year on, or null. */
export const after = i => { const y = tenth(i); return y && i.points.filter(p => p[0] >= y); };
/** The time when the line passed the half, between two years when no point is there; null when it did not, or did it before the first number. */
export const half = points => { const n = points.findIndex(p => p[1] >= 50); if (n < 1) return null; const [a, b] = [points[n - 1], points[n]]; return a[0] + (50 - a[1]) / (b[1] - a[1]) * (b[0] - a[0]); };
