// Two pages beside Signals: network cables and wireless protocols. Each lane is one of them; a list beside the drawing tells more.
import { PX } from '../core/media.js';
import { lanes } from '../core/lanes.js';
import { rowsOf } from '../core/rows.js';
import { dots, table } from '../core/plot.js';
import { library } from '../core/tech.js';
import { row, pack, cell } from '../core/linecode.js';
import { plugs, MM } from '../parts/plugs.js';
import { AGES } from '../styles/ages.js';
const L = 8, W = 4.9; // half the length of a lane; half the length of the open piece in the middle
const el = (t, text, o) => Object.assign(document.createElement(t), text == null ? {} : { textContent: text }, o);
const eraOf = year => AGES.findLast(a => year >= parseInt(a.years))?.era ?? 1;
const unit = (v, list) => { const [k, u] = list.find(([k]) => v >= k) || list.at(-1); return `${+(v / k).toPrecision(3)} ${u}`; }, rate = b => unit(b, [[1e12, 'Tbit/s'], [1e9, 'Gbit/s'], [1e6, 'Mbit/s'], [1e3, 'kbit/s'], [1, 'bit/s']]);
const metres = m => (m < 1 ? `${+(m * 100).toPrecision(2)} cm` : m < 1000 ? `${m} m` : `${(m / 1000).toLocaleString('en-US')} km`);
/** What a reach is. The numbers come from different kinds of sources, so the page says which kind each one is. */ const REACH = { typical: 'Usual reach', product: 'Reach of a product', design: 'Reach in the design', measured: 'Reach in one test', calculated: 'Calculated reach', height: 'Height of the sender' }, LOOSE = ['measured', 'calculated'];
const COUNT = { 11: 'Eleven', 12: 'Twelve', 13: 'Thirteen' };
const PAGE = {
  cables: { title: 'Network cables', ruler: [0, 6], left: 3.6, caption: n => `${n} cables at one scale, cut open. Between their ends runs the form of the signal. The bar shows how far each one reaches.` },
  wireless: { title: 'Wireless protocols', ruler: [-2, 8], left: 2.2, caption: n => `${n} ways to share the air. Time runs along each lane, frequency goes across it, and higher means stronger. The bar shows one known reach: a dashed bar is a single test or a calculation.` },
};
export async function page(app, id, first) {
  const { kit, eng, calls, side, data, refresh, still, setArg, open } = app, { T, Links, box, at, group, many } = kit, P = PAGE[id], [lo, hi] = P.ruler, root = new T.Group(), rows = [];
  const [file, lib, make] = await Promise.all([data(`signals/${id}`), library(data).catch(() => new Map()), id === 'cables' ? cable : import('../parts/air.js').then(m => m.air)]), draw = make(app);
  const x = m => -L + 2 * L * (Math.log10(m) - lo) / (hi - lo); // the ruler: each step is ten times as far as the one before it
  file.items.forEach((d, i) => {
    const g = new T.Group(), { parts, deep, high, tick, piece } = draw(d), bed = box(2 * L + 2.4, .1, deep, { cast: false }), front = deep / 2 - .14; Object.defineProperty(bed.userData, 'tone', { get: () => (eng.style?.letters ? .2 : .85) });
    const far = Math.min(x(d.reach.m), L + 1), long = far + L + .4, dashes = Math.max(2, Math.round(long / .55)), bar = LOOSE.includes(d.reach.kind) ? at(many(box(long / dashes * .62, .07, .13), Array.from({ length: dashes }, (_, k) => [-L - .4 + long * (k + .31) / dashes, 0, 0]), { tone: .5, accent: 1 }), 0, 0, front) : at(box(long, .07, .13, { tone: .5, accent: 1 }), (far - L - .4) / 2, 0, front); bar.userData.label = { name: `${d.name}: ${d.reach.text}`, note: `${REACH[d.reach.kind] || 'Longest link'}. Each mark is ten times as far as the one before it.`, n: i + 1 };
    g.add(at(bed, 0, -.1, 0), bar, ...parts, new Links(Array.from({ length: hi - lo + 1 }, (_, k) => [[x(10 ** (lo + k)), .01, front - .16], [x(10 ** (lo + k)), .01, deep / 2]]), 'ink', { width: 1.1, hidden: 0 }));
    g.userData = { era: eraOf(d.since), part: { n: i + 1, name: d.name, note: d.what } }; root.add(g); rows.push({ d, g, deep, high, tick, piece, lit: [bar, ...parts.filter(p => !p.isLinks)] });
  });
  const l = lanes({ kit, eng, refresh, still }, rows, { L, SPACE: .28, left: P.left, front: .9 }), panel = el('div', null, { id: 'part-panel', className: 'parts' }), about = i => rows[i].d.tech && lib.get(rows[i].d.tech);
  const cite = i => { const r = file.refs[i]; return r ? [' ', el('a', r.publisher, { href: r.url, target: '_blank', rel: 'noopener', title: r.title })] : []; }, line = (t, text, ...refs) => { const p = el(t); p.append(...(Array.isArray(text) ? [el('b', `${text[0]}: `), text[1]] : [text]), ...refs.flatMap(cite)); return p; };
  const list = rowsOf({ eng, calls, panel, changed: n => setArg(n == null ? id : `${id}-${rows[n - 1].d.id}`) }, rows.map(({ d }, i) => {
    const facts = el('ul', null, { className: 'facts' }), quirks = el('ul', null, { className: 'quirks' }), t = about(i), b = t && el('button', `Read about: ${t.name}`, { type: 'button', className: 'line', onclick: () => open({ scene: 'tech', arg: t.id }) });
    facts.append(...FACTS[id](d, rows[i].piece).filter(Boolean).map(f => line('li', ...f))); quirks.append(...d.quirks.map(q => line('li', q.text, q.ref)));
    return { n: i + 1, name: d.name, nodes: () => rows[i].lit, body: [line('p', `${d.what} Since ${d.since}.${d.until ? ` IEEE stopped the upkeep of this standard in ${d.until}.` : ''}`), facts, quirks, ...(b ? [b] : [])] };
  })); const pace = el('section', null, { className: 'trend' }), show = i => { const o = list.rows[i]; o.open = true; o.scrollIntoView({ block: 'nearest' }); }; pace.append(el('h3', 'Speed, by the year of the standard', { ariaLevel: 2 }), ...dots({ items: file.items.map((d, i) => ({ id: i, name: d.name, year: d.since, value: d.speed.bps })), go: show, short: rate, marks: [1e3, 1e6, 1e9, 1e12] }), table('The same numbers as a table', ['Name', 'Since', 'Speed', 'Reach'], file.items.map((d, i) => [el('button', d.name, { type: 'button', onclick: () => show(i) }), d.since, rate(d.speed.bps), metres(d.reach.m)])));
  panel.append(pace, ...list.rows); side.append(panel); const open1 = rows.findIndex(r => r.d.id === first); if (open1 >= 0) list.rows[open1].open = true;
  return {
    root, title: P.title, caption: P.caption(COUNT[rows.length] || rows.length), radius: 34, view: l.view, aim: l.aim, ...list.ways,
    credits: file.refs.map(r => ({ text: `${r.publisher}: ${r.title}`, url: r.url, ...(r.licence && { licence: r.licence }) })),
    tick(dt) { l.tick(dt); if (dt && !still) { let on = false; for (const r of rows) on = r.tick?.(eng.time) || on; if (on) eng.touch(); } },
    callouts: () => rows.map((r, i) => ({ n: i + 1, text: r.d.short, sub: rate(r.d.speed.bps), inline: true, listed: true, ...(eng.w > 620 ? { row: 'lanes' } : { also: () => [new T.Vector3(l.side * (L + 1.1), 0, r.g.position.z)] }), act: () => {}, at: l.label(r) })), // a click opens the row in the list
    signs: () => Array.from({ length: hi - lo + 1 }, (_, k) => k).filter(k => (hi - lo < 8 || k % 2 === 0)).map(k => { const s = l.side, m = 10 ** (lo + k); return { text: metres(m), bare: true, at: () => new T.Vector3(x(m), .01, s * (l.deep / 2 + rows.at(-1).deep / 2 + .28)), right: new T.Vector3(s, 0, 0), down: new T.Vector3(0, 0, s), w: 1.9, h: .5, big: .46 }; }),
  };
}
const percent = c => `${Math.round(c * 100)}% of light speed`;
const FACTS = {
  cables: d => [[['Speed', d.speed.text], d.speed.ref], [['Longest link', d.reach.text], d.reach.ref], [['Signal', `${d.code.name}. ${d.code.says}`], d.code.ref], [['Plug', d.plug.name], d.plug.ref], [['Thickness', `${d.build.outerMm} mm`], d.build.ref], d.velocity && [['Signal speed in the cable', percent(d.velocity.c)], d.velocity.ref]],
  wireless: (d, p) => [[['Speed', d.speed.text], d.speed.ref], [[REACH[d.reach.kind], d.reach.text], d.reach.ref], [['Band', d.band.text], d.band.ref], [['Channel', d.channel.text], d.channel.ref], [['In the air', d.air.says], d.air.ref], [['Drawn here', `${unit(p.ms / 1e3, [[1, 's'], [1e-3, 'ms'], [1e-6, '\u00b5s']])} of time, ${unit(p.hz, [[1e6, 'MHz'], [1e3, 'kHz']])} of frequency${p.says ? `. ${p.says}` : ''}`]], d.power && [['Power', d.power.text], d.power.ref], [['Who may speak', d.turns]]],
};
/** A lane with a cable that is cut open at both ends. Between them runs its line code, one line for each pair, lane or color. */
function cable({ kit }) {
  const { Links, at } = kit, { end } = plugs(kit);
  return d => {
    const { code: c, build: b } = d, w = W - (/osfp/.test(d.plug.id) ? .7 : 0), n = c.lanes, deep = Math.max(1.75, n * .3 + .35), y = Math.max(.42, b.outerMm * MM / 2 + .06, /osfp/.test(d.plug.id) ? .5 : /tap|bnc/.test(d.plug.id) ? .72 : 0), pitch = n > 4 ? .29 : .36, glass = b.kind === 'fiber', back = b.kind === 'pairs' && b.used === 2; // back: one pair sends, the other one answers
    const z = Array.from({ length: back ? 2 : n }, (_, i) => (i - ((back ? 2 : n) - 1) / 2) * (back ? .55 : pitch) - .12), tips = d.plug.id === 'lc' ? [0] : z, colors = glass && b.count === 2, wide = n === 1 && !back ? (y > .5 ? 26 : 17) : back ? 18 : n > 4 ? 8 : 11;
    const lines = z.map((v, i) => { const r = row(c.id, 7 + 5 * i), s = (back && i ? -1 : 1) * PX * (d.velocity?.c ?? .7); return new Links([colors ? [[-W + .7, y, v], [W - .7, y, v]] : [[-w, y, v], [w, y, v]]], glass ? 'fibre' : 'ink', { width: wide, dash: [0, 0], pulse: [0, 0, 0], hidden: .25, wave: { bits: pack(r.cells), cell: cell(c.baud) * (r.carrier ? 5 : 1), carrier: r.carrier, speed: s, stroke: n > 4 ? 1.1 : 1.5 } }); });
    return { deep, high: y + .75, parts: [at(end(d, -1, tips), -w, y, 0), at(end(d, 1, tips.map(v => -v)), w, y, 0), ...lines, ...(colors ? [new Links(z.flatMap(v => [-1, 1].map(s => [[s * W, y, .205], [s * (W - .7), y, v]])), 'fibre', { width: 1.4, pulse: [0, 0, 0], hidden: 0 })] : [])] };
  };
}
