// How fast technologies spread: one ribbon for each technology in the homes of one country. The height is the share that has it. The ribbons stand by year, or all start in the year when a tenth had the thing.
import { tools, list, frame } from './protocols.js';
import { models } from '../parts/tech/index.js';
import { rowsOf } from '../core/rows.js';
import { line as graph, table } from '../core/plot.js';
import { library } from '../core/tech.js';
import { el, tag, eraOf, credits } from '../core/notes.js';
import { said, homes, title, race, tenth, half, after } from '../core/adopt.js';
const YEAR = .1, FROM = 1900, TO = 2020, W = (TO - FROM) * YEAR, H = 2, D = 1, EDGE = .3, SIGN = 1.5, NAMES = 2.7, X = v => v * YEAR - W / 2; // X: the place of a year after the start of the ruler
let mode = 'year'; // the choice stays the same from one visit to the next
export async function page(app, id, first) {
  const [file, lib, make] = await Promise.all([app.data('adoption'), library(app.data).catch(() => new Map()), models()]), { kit, eng, calls, side, refresh, setArg } = app, { T, group, at, box, ball, extrude, KIND } = kit, V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(), { line, about } = tools(app, lib, file);
  const items = homes(file), phone = eng.w <= 620, deep = items.length * D, z = i => -deep / 2 + (i + .5) * D, left = -W / 2 - EDGE, right = W / 2 + SIGN + (phone ? .7 : NAMES), mid = (left + right) / 2, fast = race(file), end = (d, k) => (k === 'year' ? W / 2 : X(d.points.at(-1)[0] - tenth(d))); // the end of a lane: its model and its name stand there
  root.add(at(box(right - left, .1, deep + .3, { tone: .88, cast: false }), mid, -.1, 0), at(box(W, H + .1, .05, { tone: .97, cast: false }), 0, 0, -deep / 2 - .1));
  root.add(...[.5, 1].map(v => at(box(W, .025, .02, { tone: .3, cast: false }), 0, H * v - .012, -deep / 2 - .065)), ...Array.from({ length: 7 }, (_, i) => at(box(.025, .012, deep + .3, { tone: .55, cast: false }), X(i * 20), 0, 0)));

  // Each technology has a ribbon by year and one that starts at a tenth. Both have their model at the end.
  const ribbon = (points, off, i) => {
    const list = points.map(([y, v]) => [X(y - off), v / 100 * H]), g = group(extrude([[list[0][0], 0], ...list, [list.at(-1)[0], 0]], .3, { tone: .6, accent: i % 2 + 1 })), m = half(points);
    if (m) g.add(at(ball(.1, { kind: KIND.signal, tone: .6 }, 18), X(m - off), H / 2, .2)); return g;
  };
  const sets = { year: new Map(), tenth: new Map() };
  items.forEach((d, i) => {
    const t = lib.get(d.shows[0]), start = tenth(d);
    for (const [k, points, off] of [['year', d.points, FROM], ['tenth', after(d), start]]) {
      if (!points) continue; const g = at(ribbon(points, off, i), 0, 0, z(i)), sign = make && all(t.id); if (sign) { sign.scale.setScalar(.72); g.add(at(sign, end(d, k) + .85, 0, 0)); }
      g.userData = { era: eraOf(d.points[0][0]), part: { n: i + 1, name: title(d), note: `${d.points.at(-1)[0]}: ${said(d.points.at(-1)[1], d.unit)}` }, enter: { scene: 'tech', arg: t.id } }; g.visible = k === mode; root.add(g); sets[k].set(d, g);
    }
  });
  function all(id) { return make[id]?.(kit); }

  const pick = el('select', null, { id: 'floor', onchange: () => choose(pick.value) }); pick.append(...[['year', 'By year'], ['tenth', 'All start at 10%']].map(([v, t]) => new Option(t, v, v === mode, v === mode))); side.append(tag('floor', 'The ribbons stand'), pick);
  const choose = k => { mode = k; for (const [i, set] of Object.entries(sets)) for (const g of set.values()) g.visible = i === k; eng.index(); refresh(); eng.touch(); };
  const panel = el('div', null, { id: 'part-panel', className: 'parts' }), num = d => items.indexOf(d) + 1, li = rowsOf({ eng, calls, panel, changed: n => setArg(n == null ? 'spread' : `spread-${items[n - 1].id}`), lit: n => figures.pick(fast.findIndex(r => r.i === items[n - 1])) }, items.map((d, i) => {
    const r = fast.find(x => x.i === d), most = d.points.reduce((a, b) => (b[1] > a[1] ? b : a)), start = tenth(d);
    return { n: i + 1, name: title(d), nodes: () => [sets[mode].get(d)].filter(Boolean), body: [graph({ from: d.points[0][0], to: d.points.at(-1)[0], lines: [{ runs: [d.points] }], short: v => said(v, d.unit), full: most[1] >= 50 ? 100 : undefined }),
      list('facts', ...[r && line('li', ['From 10% to 50%', `${r.years} years, ${r.from} to ${r.to}`]), line('li', ['Highest value', `${said(most[1], d.unit)} in ${most[0]}`]), !start && line('li', ['Why only by year', d.points[0][1] > 15 ? `The numbers begin in ${d.points[0][0]}, when ${said(d.points[0][1], d.unit)} already had it.` : 'The source has no number near 10%.'])].filter(Boolean)), line('p', `${d.counts}.`, d.ref), ...d.shows.flatMap(t => about(t))] };
  })), open = i => { li.rows[i].open = true; };
  const figures = table('From 10% to 50%, the fastest first', ['Technology', 'Years', 'From', 'To'], fast.map(r => [el('button', title(r.i), { type: 'button', onclick: () => open(num(r.i) - 1) }), r.years, r.from, r.to])), head = el('section', null, { className: 'trend' }), [a, b] = [fast[0], fast.at(-1)]; figures.open = true;
  head.append(el('h3', 'How many years to reach half?', { ariaLevel: 2 }), figures, line('p', `${title(a.i)}: ${a.years} years. ${title(b.i)}: ${b.years} years. The numbers come from several studies, and some count homes and others count people. So compare large differences, not small ones.`, a.i.ref)); panel.append(head, ...li.rows); side.append(panel);
  const one = items.findIndex(d => d.id === first); if (one >= 0) open(one);
  const flat = { bare: true, right: V(1, 0, 0), down: V(0, 0, 1) }, sight = frame(kit, [new T.Box3(V(left, -.1, -deep / 2), V(right, .1, deep / 2 + 1)), new T.Box3(V(-W / 2, 0, -deep / 2 - .1), V(W / 2, H, -deep / 2 - .1))], [.4, .8, .4]);
  return {
    root, title: 'How fast technologies spread', caption: `${items.length} technologies in the United States. The height of a ribbon is the share that had the thing. The ball marks the year when half had it.`, radius: 24, ...sight, ...li.ways, credits: credits(file.refs),
    callouts: () => [],
    signs: () => [...[...sets[mode].keys()].map(d => { const i = items.indexOf(d); return { text: phone ? String(i + 1) : title(d), align: 'start', at: () => V(end(d, mode) + SIGN, .01, z(i) - (phone ? .32 : .22)), right: V(1, 0, 0), down: V(0, 0, 1), w: phone ? .7 : NAMES - .1, h: phone ? .64 : .44, big: phone ? .6 : .4 }; }),
      ...Array.from({ length: phone ? 4 : 7 }, (_, i) => i * (phone ? 40 : 20)).map(v => ({ ...flat, text: mode === 'year' ? String(FROM + v) : v ? `${v} years` : '10%', at: () => V(X(v), -.09, deep / 2 + .3), w: 1.7, h: .6, big: .44 })),
      ...[.5, 1].map(v => ({ text: said(v * 100, '%'), align: 'end', at: () => V(W / 2 - .1, H * v - .04, -deep / 2 - .05), right: V(1, 0, 0), down: V(0, -1, 0), w: 1.2, h: .4, big: .36 }))],
  };
}
