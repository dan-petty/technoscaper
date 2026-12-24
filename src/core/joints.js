// The mapped cables of a place come in pieces, and the drawing lifts the land off the seabed. This finds what belongs together,
// so that no cable ends in the air. Coordinates in metres: x east, z south.
const FAMILY = { submarine_cable: 'data', land_cable: 'data', sea_power_cable: 'power', power_cable: 'power', power_line: 'power' };
const GOAL = { data: { cable_landing: 1, datacentre: 1.6, exchange: 1.6 }, power: { substation: 1, power_plant: 1 } }; // where a cable can end; the number makes a site less likely
const NEAR = 90, REACH = { data: 700, power: 250 }, EDGE = 60, LEAST = [800, 300]; // LEAST: a loose piece shorter than this says nothing: inside the map, and at its edge
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** The nearest point of a line to a point. */
const foot = (q, p) => { let best = null, d = Infinity; for (let i = 0; i + 3 < p.length; i += 3) { const a = [p[i], p[i + 2]], b = [p[i + 3], p[i + 5]], l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = l ? Math.min(1, Math.max(0, ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / l)) : 0, f = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], e = far(q, f); if (e < d) { d = e; best = f; } } return { d, at: best }; };
/**
 * lines: [{ kind, p: [x, y, z, ...] }], sites: [{ kind, x, z }], half: [half the width, half the depth] of the map.
 * Returns { lines: those worth drawing, bridges: [{ family, over, a, b }], risers: [{ family, at, to }] }.
 * over: on the land and not under it. A riser joins the cable under the land to the land above; to: the site that it goes on to, or null.
 */
export function joints(lines, sites, half) {
  const all = lines.filter(l => FAMILY[l.kind]).map(l => ({ l, family: FAMILY[l.kind], over: l.kind === 'power_line', size: l.p.reduce((s, _, i) => (i % 3 || !i ? s : s + Math.hypot(l.p[i] - l.p[i - 3], l.p[i + 2] - l.p[i - 1])), 0), root: null })), top = o => { while (o.root) o = o.root; return o; }, unite = (a, b) => { a = top(a); b = top(b); if (a !== b) b.root = a; };
  const ends = all.flatMap(o => [[o.l.p[0], o.l.p[2]], [o.l.p.at(-3), o.l.p.at(-1)]].map(at => ({ o, at, edge: Math.abs(at[0]) > half[0] - EDGE || Math.abs(at[1]) > half[1] - EDGE }))), knots = [];
  for (const e of ends) if (!e.edge) { const k = knots.find(k => k[0].o.family === e.o.family && k.some(q => q.o !== e.o && far(q.at, e.at) < NEAR)); if (k) { k.push(e); unite(k[0].o, e.o); } else knots.push([e]); }
  const joins = knots.map(ends => {
    const { family } = ends[0].o, site = sites.filter(s => GOAL[family][s.kind]).map(s => ({ at: [s.x, s.z], d: far([s.x, s.z], ends[0].at) * GOAL[family][s.kind] })).sort((a, b) => a.d - b.d)[0], to = site && site.d < REACH[family] ? site.at : null, first = to ? [...ends].sort((a, b) => far(a.at, to) - far(b.at, to))[0] : ends[0];
    let body = null; if (ends.length === 1) for (const o of all) if (o !== first.o && o.family === family) { const f = foot(first.at, o.l.p); if (f.d < NEAR && f.d < (body?.d ?? Infinity)) body = { ...f, o }; } if (body) unite(first.o, body.o); return { family, ends, to, hub: first.at, body };
  });
  const sum = new Map(); for (const o of all) { const r = top(o), s = sum.get(r) || sum.set(r, { size: 0, edge: false, site: false }).get(r); s.size += o.size; } for (const e of ends) if (e.edge) sum.get(top(e.o)).edge = true; for (const j of joins) if (j.to) sum.get(top(j.ends[0].o)).site = true;
  const keep = o => { const s = sum.get(top(o)); return s.site || s.size >= LEAST[s.edge ? 1 : 0]; }, bridges = [], risers = [];
  for (const { family, ends, to, hub, body } of joins) {
    if (!keep(ends[0].o)) continue; const over = ends.some(e => e.o.over) || body?.o.over, under = ends.some(e => !e.o.over) || (body && !body.o.over); for (const e of ends) if (far(e.at, hub) > 1) bridges.push({ family, over: e.o.over, a: e.at, b: hub }); if (body && body.d > 1) bridges.push({ family, over: body.o.over, a: hub, b: body.at });
    const loose = ends.length === 1 && !body; if (under && (over || to || (loose && family === 'data'))) risers.push({ family, at: hub, to }); else if (to && over && loose) bridges.push({ family, over: true, a: hub, b: to });
  }
  return { lines: lines.filter(l => { const o = all.find(o => o.l === l); return !o || keep(o); }), bridges, risers };
}
