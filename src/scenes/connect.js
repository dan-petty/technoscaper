// How a machine connects: a wired one shows the plug at each socket, and a radio shows how its signal gets weaker with the distance.
import { plugs } from '../parts/plugs.js';
import { rowsOf } from '../core/rows.js';
import { el, writer } from '../core/notes.js';
import { strip } from '../core/plot.js';
import { classOf } from '../core/heat.js';
import { along, cells, middle, shares, span, useAt } from '../core/spectrum.js';
import { level, bars, watts, far, FULL } from '../core/reach.js';
const DIR = { '+x': [1, 0], '-x': [-1, 0], '+z': [0, 1], '-z': [0, -1] }, SPREAD = .42; // half the angle of the fan
/** links: the connections of this machine, a: its model, put together. refs: the sources, air: the file of the radio spectrum. Returns { root, boxes, rows, ways, callouts, signs }. */
export function connect({ kit, eng, calls, panel, refresh, open }, { a, links, refs, loss, air }) {
  const { T, group, at, turn, box, cyl, mesh, tube, extrude, Links } = kit, line = writer(refs), V = (x, y, z) => new T.Vector3(x, y, z), root = group(a), { plug } = plugs(kit); a.updateMatrixWorld(true);
  const B = new T.Box3().setFromObject(a), size = B.getSize(V(0, 0, 0)), mid = B.getCenter(V(0, 0, 0)), L = Math.max(size.x, size.z, size.y * .42), y0 = B.min.y, boxes = [B.clone()], hot = { accent: 1, tone: .5 };
  const part = name => new T.Box3().setFromObject(a.parts.find(p => p.name === name).node), edge = ([x, z]) => (x ? (x > 0 ? B.max.x : -B.min.x) : z > 0 ? B.max.z : -B.min.z), spot = ([x, z], along, across, y = 0) => V(x * along + (x ? 0 : across), y0 + y, z * along + (z ? 0 : across));
  const seen = o => boxes.push(new T.Box3().setFromObject(o)), wires = links.filter(c => c.kind === 'wire'), items = links.map((c, i) => ({ c, n: i + 1, marks: [] }));

  // Wires: the plug stands before its socket, and a dashed line shows where it goes in.
  for (const i of items.filter(i => i.c.kind === 'wire')) {
    const { c } = i; if (c.plug === 'own') { i.node = a.parts.find(p => p.name === c.part).node; continue; } // the model has its slot or its cable already
    const d = DIR[c.to], p = part(c.part), m = p.getCenter(V(0, 0, 0)), s = L * .13, same = wires.filter(w => w.to === c.to), want = (d[0] ? m.z : m.x) + (same.length > 1 ? (same.indexOf(c) - (same.length - 1) / 2) * L * .5 - ((d[0] ? m.z : m.x) - (d[0] ? mid.z : mid.x)) : 0), y = s * .45;
    const o = group(plug(c.plug), tube([[.1, 0, 0], [1.4, 0, 0], [2.6, 0, .25], [3.8, 0, .1]], /lc|sc|mpo/.test(c.plug) ? .09 : .17, { tone: .7 }, 40, 12)); // the plug looks to -x
    o.scale.setScalar(s); o.rotation.y = Math.atan2(-d[1], d[0]); const tip = spot(d, edge(d) + L * .22, want, y); o.position.copy(spot(d, edge(d) + L * .22 + s * 1.6, want, y)); o.userData.part = { n: i.n, name: c.name, note: c.note }; root.add(o); i.node = o; seen(o);
    const from = V(d[0] ? (d[0] > 0 ? p.max.x : p.min.x) : m.x, Math.min(m.y, p.max.y), d[1] ? (d[1] > 0 ? p.max.z : p.min.z) : m.z); root.add(new Links([[from.toArray(), [d[0] ? tip.x : from.x, from.y, d[1] ? tip.z : from.z], tip.toArray()]], 'assembly', { hidden: .5 }));
  }

  // Radio: arcs on the ground with a gauge on each. The distance grows about ten times from arc to arc, so it is not to scale.
  const fans = new Map(); for (const i of items.filter(i => i.c.kind === 'radio')) {
    const { c } = i, d = DIR[c.to], g = group(), p = part(c.part).getCenter(V(0, 0, 0)), way = Math.atan2(d[0], d[1]), c0 = d[0] ? [mid.x, mid.z] : [mid.x, mid.z], near = edge(d) - (d[0] ? mid.x * d[0] : mid.z * d[1]) + L * .2, gap = L * .34; let last;
    c.at.forEach((m, k) => {
      const R = near + k * gap, dbm = level(c, m), n = bars(dbm, c.floor), w = L * (.004 + .009 * n), arc = (r, s) => Array.from({ length: 33 }, (_, j) => { const t = way + s * (j / 16 - 1) * SPREAD; return [c0[0] + Math.sin(t) * r, -(c0[1] + Math.cos(t) * r)]; });
      const band = extrude([...arc(R - w, 1), ...arc(R + w, -1)], L * .008, { ...hot, cast: false }); band.geometry.rotateX(-Math.PI / 2); at(band, 0, y0, 0); g.add(band); last = V(c0[0] + d[0] * R, y0, c0[1] + d[1] * R);
      const b = L * .032, gauge = group(...Array.from({ length: FULL }, (_, j) => at(box(b * .8, L * .035 * (j + 1), b * .8, j < n ? hot : { tone: .97 }), (j - (FULL - 1) / 2) * b, 0, 0))), foot = group(box(b * 6, L * .012, b * 1.8, { tone: .8 }), at(gauge, 0, L * .012, 0)); foot.position.copy(last); foot.position.y += L * .008; foot.userData.part = { n: i.n, name: `${far(m)}: ${Math.round(dbm)} dBm`, note: `${n} of ${FULL} bars.` }; g.add(foot); i.marks.push({ foot, m, dbm, n, R });
    });
    g.add(new Links([[p.toArray(), [p.x + d[0] * near * .5, Math.max(p.y, y0 + L * .2), p.z + d[1] * near * .5], [last.x, y0 + L * .05, last.z]]], 'radio', { hidden: .3 })); g.visible = false; root.add(g); fans.set(i, g); i.node = g; seen(g); const end = last.clone().addScaledVector(V(d[1] ? 1 : 0, 0, d[1] ? 0 : -1), L * .95); boxes.push(new T.Box3(end, end)); /* room for the last name */ i.d = d; i.c0 = c0; i.way = way;
  }
  let on = items.find(i => i.c.kind === 'radio'); const pick = n => { const i = items.find(i => i.n === n); if (i?.c.kind === 'radio') on = i; for (const [i, g] of fans) g.visible = i === on; eng.index?.(); refresh(); eng.touch(); }; for (const [i, g] of fans) g.visible = i === on;
  const table = i => { const t = el('table', null, { className: 'numbers' }), row = (tag, ...v) => { const r = el('tr'); r.append(...v.map(x => el(tag, x))); return r; }; t.append(row('th', 'Distance', 'Level', 'Power', 'Bars'), ...i.marks.map(({ m, dbm, n }) => row('td', far(m), `${Math.round(dbm)} dBm`, watts(dbm), `${n} of ${FULL}`))); return t; };
  /** The place of a radio on the spectrum: how busy its band is, and who else is there. */
  const place = c => {
    const d = air?.items.find(x => x.id === c.air); if (!d) return []; const use = air.layers.find(l => l.id === 'use'), u = useAt(d, air.use), others = shares(d, air.items), box = el('div', null, { className: 'air' }), more = writer(air.refs);
    const says = [`${span(d)}.`, u ? `${u.ref ? 'In Barcelona' : 'In Chicago'}, a receiver on a roof found ${u.percent < 1 ? 'almost no signals' : `signals in ${Math.round(u.percent)}%`} of this part.` : 'Nobody measured this part in the study of the page.', others.length ? `The same frequencies: ${others.map(o => o.short).join(', ')}.` : ''].filter(Boolean).join(' ');
    box.append(el('h3', 'Its place on the radio spectrum'), strip({ label: `The radio spectrum by how busy it is, with ${c.name} at ${span(d)}`, at: along(middle(d)), marks: [[along(1e6), '1 MHz'], [along(1e8), '100 MHz'], [along(1e9), '1 GHz'], [along(1e10), '10 GHz']], cells: cells('use', air.use).map(q => ({ x: along(q.lowHz), w: along(q.highHz) - along(q.lowHz), k: classOf(q.value, use.limits) })) }), more('p', says, ...(u ? [u.ref] : [])), more('p', d.harm, d.harmRef), el('button', 'See it among all radios', { type: 'button', className: 'line', onclick: () => open({ scene: 'links', arg: `spectrum-${d.id}` }) })); return [box];
  };
  const facts = (...l) => { const u = el('ul', null, { className: 'facts' }); u.append(...l.filter(Boolean)); return u; };
  const li = rowsOf({ eng, calls, panel, changed: n => pick(n) }, items.map(i => ({ n: i.n, name: i.c.name, nodes: () => [i.node], body: i.c.kind === 'radio' ? [line('p', i.c.power, i.c.ref), table(i), line('p', i.c.note, i.c.noteRef), ...place(i.c)] : [facts(line('li', ['Speed', i.c.speed], i.c.ref), i.c.reach && line('li', ['Longest link', i.c.reach], ...(i.c.reachRef == null ? [] : [i.c.reachRef]))), line('p', i.c.note, i.c.noteRef)] })));
  const about = el('section', null, { className: 'trend' }); about.append(...(on ? [line('p', `The levels are calculated for free space and a plain antenna. Ten times the distance leaves a hundredth of the power. Walls and trees take away more. One bar is 10 dB, which is ten times the power. Each radio has a scale of its own. The distances are not to scale.`, loss)] : []), ...(wires.some(c => c.plug !== 'own') ? [el('p', 'The plugs are drawn larger than they are.')] : []));
  return {
    root, boxes, rows: li.rows, ways: li.ways, about,
    callouts: () => [...items.filter(i => i.c.kind === 'wire').map(i => ({ n: i.n, text: i.c.name, sub: [i.c.speed.split('. ')[0], i.c.reach].filter(Boolean).join(', '), node: i.node, at: () => kit.centre(i.node) })), ...(on ? [{ n: on.n, text: on.c.name, sub: 'signal strength', node: on.node, at: () => part(on.c.part).getCenter(V(0, 0, 0)) }] : [])],
    signs: () => (on ? on.marks.map(({ m, dbm, R }) => { const t = on.way + SPREAD + .06, [x, z] = on.c0, s = Math.sin(t), c = Math.cos(t), r = V(on.d[1] ? 1 : 0, 0, on.d[1] ? 0 : -1); return { text: `${far(m)}, ${Math.round(dbm)} dBm`, bare: true, at: () => V(x + s * R, y0 + .001, z + c * R).addScaledVector(r, L * .24), right: r, down: V(on.d[0], 0, on.d[1]), w: L * .62, h: L * .1, big: L * .062 }; }) : []),
  };
}
