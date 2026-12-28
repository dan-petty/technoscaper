// The radio spectrum as a floor: from AM radio to the radar of cars. Each radio stands at its frequency. The color of the floor shows how busy a band is, how much noise a city makes there, or how much a signal loses in rain.
import { all } from '../parts/icons-tech.js';
import { lie } from '../core/lie.js';
import { rowsOf } from '../core/rows.js';
import { table } from '../core/plot.js';
import { classOf, CLASSES } from '../core/heat.js';
import { library } from '../core/tech.js';
import { el, tag, writer, credits } from '../core/notes.js';
import { along, cells, hertz, middle, noise, rain, rowsFor, shares, span, useAt, LOW, HIGH } from '../core/spectrum.js';
const X = 23, D = 1.34, ROWS = 5, TOP = k => .06 + .05 * k, STAND = .5, HEAT = 7, ISO = Math.acos(1 / Math.sqrt(3)), x = hz => (along(hz) - .5) * X;
const BANDS = [[LOW, 3e6, 'Medium'], [3e6, 3e7, 'Short'], [3e7, 3e8, 'VHF'], [3e8, 3e9, 'UHF'], [3e9, 3e10, 'Centimeter waves'], [3e10, HIGH, 'mm waves']];
let layer = 'use'; // the floor stays the same from one visit to the next
/** The layers of the file with their cells: { id, name, limits, cells: [{ lowHz, highHz, value, k }] }. */
export const floors = file => file.layers.map(l => ({ ...l, cells: cells(l.id, file.use).map(c => ({ ...c, k: classOf(c.value, l.limits) })) }));
const num = v => (v >= 10 ? Math.round(v) : +v.toPrecision(2)).toLocaleString('en-US');
export async function page(app, id, first) {
  const { kit, eng, calls, side, refresh, setArg, open } = app, { T } = kit, V = (a, b, c) => new T.Vector3(a, b, c), [file, nets, lib] = await Promise.all([app.data('signals/spectrum'), app.data('connections').catch(() => ({ items: {} })), library(app.data).catch(() => new Map())]), line = writer(file.refs), root = new T.Group();
  const items = [...file.items].sort((a, b) => middle(a) - middle(b)), layers = floors(file), rows = rowsFor(items.map(d => x(middle(d))), ROWS), deep = ROWS * D + .3, z = r => -deep / 2 + .15 + (r + .5) * D, now = () => layers.find(l => l.id === layer);

  // The floor: one mesh for each layer. The wall and the top of a cell have their own number, so that each style draws the edge between them.
  const floor = l => {
    const pos = [], nor = [], ids = [], tone = [], quad = (p, n, i, t) => { for (const j of [0, 1, 2, 0, 2, 3]) { pos.push(...p[j]); nor.push(...n); ids.push(i); tone.push(t); } };
    l.cells.forEach((c, i) => { const a = x(c.lowHz), b = x(c.highHz), y = TOP(c.k), f = deep / 2, w = (c.k + 8) / 15, o = -.12; quad([[a, y, f], [b, y, f], [b, y, -f], [a, y, -f]], [0, 1, 0], i * 2 + 1, c.k / 15); quad([[a, o, f], [b, o, f], [b, y, f], [a, y, f]], [0, 0, 1], i * 2, w); quad([[b, o, -f], [a, o, -f], [a, y, -f], [b, y, -f]], [0, 0, -1], i * 2, w); quad([[b, o, f], [b, o, -f], [b, y, -f], [b, y, f]], [1, 0, 0], i * 2, w); quad([[a, o, -f], [a, o, f], [a, y, f], [a, y, -f]], [-1, 0, 0], i * 2, w); });
    const g = new T.BufferGeometry(), put = (n, a, s) => g.setAttribute(n, new T.BufferAttribute(new Float32Array(a), s)); put('position', pos, 3); put('normal', nor, 3); put('aId', ids, 1); put('aTone', tone, 1);
    return kit.mesh(g, { kind: HEAT, tone: 0, plain: true, cast: false, idSpan: l.cells.length * 2, label: i => { const c = l.cells[i >> 1]; return { name: `${span(c)}${c.name ? `: ${c.name}` : ''}`, note: c.value == null ? 'No value for this band.' : `${l.name}: ${num(c.value)}${l.unit}.` }; } });
  };
  const ground = new Map(layers.map(l => [l.id, floor(l)])); for (const [k, m] of ground) { m.visible = k === layer; root.add(m); }

  const way = d => (lib.has(d.tech) ? { scene: 'tech', arg: d.tech } : undefined);
  // The radios. The stand of each one is as wide as its band.
  const nodes = items.map((d, i) => {
    const w = Math.max(.12, x(d.highHz) - x(d.lowHz)), g = kit.group(kit.box(w, STAND, D * .72, { tone: d.open ? .97 : .3 }), kit.at(kit.box(.86, .05, .86, { tone: d.open ? .97 : .3 }), 0, STAND, 0), kit.at((all[d.icon] || all.module)(kit), 0, STAND + .05, 0)); kit.at(g, x(middle(d)), 0, z(rows[i])); g.traverse(o => { if (o.isMesh) o.userData.cast = false; }); g.userData.part = { n: i + 1, name: `${d.name}, ${span(d)}`, note: d.harm, enter: way(d) }; /* the first click opens its row, the next one its technology */ root.add(g); return g;
  });

  // The panel: the choice of the floor, its steps, and a row for each radio.
  const pick = el('select', null, { id: 'floor', onchange: () => choose(pick.value) }); pick.append(...layers.map(l => new Option(l.name, l.id, l.id === layer, l.id === layer))); side.append(tag('floor', 'The floor shows'), pick);
  const key = el('div', null, { className: 'steps-key', role: 'img' }), says = el('p', null, { className: 'note' }), legend = el('section', null, { className: 'trend heat' }), old = el('div'); legend.append(key, says, old);
  const show = () => {
    const l = now(), cap = k => (k === 1 ? `below ${l.limits[0]}` : `${l.limits[k - 2]}${k === CLASSES ? ' or more' : ` to ${l.limits[k - 1]}`}`), step = k => { const s = el('div', null, { className: 'step', title: k ? `${cap(k)}${l.unit}` : 'No value' }), i = el('i'); if (k) i.style.cssText = `height:${7 + k * 4}px;background:var(--heat-${k})`; s.append(i); return s; };
    key.replaceChildren(...Array.from({ length: CLASSES + 1 }, (_, k) => step(k)), el('span', 'none'), ...l.limits.map(v => el('span', `${v}${l.unit === '%' ? '%' : ''}`))); key.setAttribute('aria-label', `Seven steps, with limits at ${l.limits.map(v => `${v}${l.unit}`).join(', ')}`); says.replaceChildren(...line('p', l.text, l.ref).childNodes);
    old.replaceChildren(table('The numbers of the floor', ['Band', l.unit.trim() === '%' ? 'Busy' : l.unit.trim()], l.cells.filter(c => c.value != null).map(c => [`${span(c)}${c.name ? `, ${c.name}` : ''}`, `${num(c.value)}${l.unit}`])));
  };
  const choose = k => { layer = k; for (const [i, m] of ground) m.visible = i === k; show(); eng.index(); refresh(); eng.touch(); };
  const door = (name, scene, arg) => el('button', name, { type: 'button', className: 'line', onclick: () => open({ scene, arg }) });
  const body = d => {
    const u = useAt(d, file.use), others = shares(d, items), n = noise(middle(d)), r = rain(middle(d)), f = el('ul', null, { className: 'facts' }), ref = k => file.layers.find(l => l.id === k).ref, t = d.tech && lib.get(d.tech), radio = nets.items[d.machine]?.some(c => c.air === d.id);
    f.append(...[line('li', ['Band', d.who], d.whoRef), line('li', ['Who may send', d.open ? 'Everybody, within power limits. Each device must accept interference from the others.' : 'Only those with a right to use this band.'], ...(d.open ? [file.rule.ref] : [])), others.length && line('li', ['Same frequencies', others.map(o => o.short).join(', ')]), u && line('li', ['How busy', `${num(u.percent)}% (${u.ref ? 'Barcelona, 2010' : 'Chicago, 2005'})`], u.ref), n != null && line('li', ['Noise of a city', `${num(n)} dB above the natural noise`], ref('noise')), r != null && line('li', ['In heavy rain', `${r < .01 ? 'less than 0.01' : num(r)} dB lost on each kilometer`], ref('rain'))].filter(Boolean));
    return [line('p', d.harm, d.harmRef), f, ...(d.machine ? [radio ? door('See how strong it arrives', 'assembly', `${d.machine}-connections`) : door('See the machine', 'assembly', d.machine)] : []), ...(t ? [door(`Read about: ${t.name}`, 'tech', t.id)] : []), ...(d.same ? [door('See its signal in the air', 'links', `wireless-${d.same}`)] : [])];
  };
  const panel = el('div', null, { id: 'part-panel', className: 'parts' }), li = rowsOf({ eng, calls, panel, changed: n => setArg(n == null ? 'spectrum' : `spectrum-${items[n - 1].id}`) }, items.map((d, i) => ({ n: i + 1, name: d.name, nodes: () => [nodes[i]], body: body(d) }))), more = el('section', null, { className: 'trend' });
  more.append(el('p', 'The ruler is wider from 300 MHz to 10 GHz, because most radios are there.'), line('p', `Light stands: everybody may send. Dark stands: only those with a right to this band. ${file.rule.text}`, file.rule.ref)); more.append(door('Noise, errors and their fixes', 'links', 'interference')); panel.append(legend, ...li.rows, more); side.append(panel); show(); const one = items.findIndex(d => d.id === first); if (one >= 0) li.rows[one].open = true;

  const phone = eng.w <= 620, boxes = [new T.Box3(V(-X / 2, -.12, -deep / 2), V(X / 2, 1.5, deep / 2 + 1.7))], pad = phone ? [.3, .3, .3] : [1.2, 1.6, .8], sight = az => kit.framing(boxes, az, ISO, pad), v = sight(Math.PI / 4), flat = { bare: true, right: V(1, 0, 0), down: V(0, 0, 1) };
  return {
    root, plan: on => { for (const g of nodes) lie(g.children[2], on, 1.1); }, title: 'Who uses which frequency', caption: `${items.length} radios on the radio spectrum. The floor shows how busy a band is, or what disturbs it.`, radius: 34, view: { target: v.target, height: v.height * (phone ? .72 : 1), aspect: v.aspect }, aim: az => sight(az).target, ...li.ways, credits: credits(file.refs),
    callouts: () => items.map((d, i) => ({ n: i + 1, text: d.short, node: nodes[i], enter: way(d), at: () => V(x(middle(d)), STAND + .6, z(rows[i])) })),
    signs: () => [...[1e6, 1e7, 1e8, 1e9, 2e9, 5e9, 1e10, 1e11].map(hz => ({ ...flat, text: hertz(hz), at: () => V(x(hz), -.11, deep / 2 + .15), w: 2, h: .6, big: .48 })), ...BANDS.map(([a, b, n]) => ({ ...flat, text: n, at: () => V((x(a) + x(b)) / 2, -.11, deep / 2 + .85), w: x(b) - x(a), h: .6, big: .4 }))],
  };
}
