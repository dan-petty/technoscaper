// Noise, errors and their fixes: all fixes on terraces, by kind and time, and a bench where the reader breaks the bits of a message and sees what each code can repair.
import { terraces, tools, list } from './protocols.js';
import { library } from '../core/tech.js';
import { el, tag, credits } from '../core/notes.js';
import { WAYS, burst, says, textOf, trip } from '../core/repair.js';
const TEXT = 'HI', ISO = Math.acos(1 / Math.sqrt(3)), P = .92, BURST = 4;
export async function page(app, id, first) {
  const file = await app.data('signals/interference'), lib = await library(app.data).catch(() => new Map()), [one, way] = (first || '').split('-'); return one === 'bench' ? bench(app, file, lib, WAYS[way] ? way : 'hamming') : overview(app, file, lib, first);
}
function overview(app, file, lib, first) {
  const all = { ...file, layers: file.kinds, items: file.items.map(d => ({ ...d, layer: d.kind })) };
  return terraces(app, all, lib, first, {
    id: 'interference', title: 'Noise, errors and their fixes', caption: `${file.items.length} ways to get a message through noise, by problem. Time runs to the right. Four of them can be tried out: they have the color.`, early: 1880, over: 3.2, trend: 'Fixes on this page, by decade', bright: d => !!d.lab, enter: d => (d.lab ? { scene: 'links', arg: `interference-bench-${d.lab}` } : null),
    body: (d, { line, door, about }) => { const i = d.go?.[0].indexOf(':'); return [line('p', `${d.what}`, d.ref), ...(d.more ? [list('quirks', line('li', d.more.text, d.more.ref))] : []), ...(d.lab ? [door('Try it: break the bits', 'links', `interference-bench-${d.lab}`)] : []), ...about(d.tech), ...(d.go ? [door(d.go[1], d.go[0].slice(0, i), d.go[0].slice(i + 1))] : [])]; },
  });
}
/** The bench: the message goes out, noise hits it, and the receiver reads it. Each bit is a block: a high one is 1, a low one is 0. */
function bench(app, file, lib, way) {
  const { kit, eng, side, open, refresh } = app, { T, group, at, box } = kit, V = (x, y, z) => new T.Vector3(x, y, z), w = WAYS[way], hits = new Set(way === 'none' ? [15] : [3]), root = new T.Group(), { door } = tools(app, lib, file); let marks = [], r;
  const n = trip(way, TEXT, hits).sent.length, rows = Math.ceil(n / w.cols), wide = Math.max(w.cols, 8) * P, DEEP = [rows, rows, 2].map(k => k * P + .5), GAP = 1.15, long = DEEP.reduce((a, b) => a + b) + 2 * GAP, z0 = DEEP.map((_, i) => -long / 2 + DEEP.slice(0, i).reduce((a, b) => a + b, 0) + i * GAP);
  const cell = (tray, row, col, cols) => [(col - (cols - 1) / 2) * P, z0[tray] + .25 + (row + .5) * P], trays = [`Sent: ${TEXT}`, 'On the way', 'Received'];
  const still = group(...DEEP.map((d, i) => { const b = box(wide + .5, .1, d, { tone: .85, cast: false }); return at(b, 0, -.1, z0[i] + d / 2); })); root.add(still); let live = new T.Group(); root.add(live);
  const block = (v, tray, row, col, cols, look, part) => { const h = v ? .5 : .16, o = box(P - .14, h, P - .14, { tone: .97, cast: false, ...look }), [x, z] = cell(tray, row, col, cols); o.userData.part = part; live.add(at(o, x, 0, z)); marks.push({ text: String(v), at: () => V(x, h + .005, z - .26), right: V(1, 0, 0), down: V(0, 0, 1), w: .6, h: .52, big: .56, ...(look.accent === 2 && { deep: true, lined: true }) }); };
  const draw = () => {
    root.remove(live); live = new T.Group(); root.add(live); marks = []; r = trip(way, TEXT, hits); const fixed = new Set(r.fixed), left = new Set(r.left);
    r.sent.forEach((v, i) => { const [row, col, check] = w.place(i); block(v, 0, row, col, w.cols, check ? { accent: 2, tone: .6 } : {}, { name: check ? 'Check bit' : 'Bit of the message', note: `Sent as ${v}.` }); });
    r.got.forEach((v, i) => { const [row, col, check] = w.place(i), hit = hits.has(i); block(v, 1, row, col, w.cols, hit ? { accent: 1, tone: .5 } : check ? { accent: 2, tone: .6 } : {}, { bit: i, name: hit ? 'Turned over by noise' : check ? 'Check bit' : 'Bit of the message', note: `${hit ? `Sent as ${v ^ 1}, arrives as ${v}` : `Arrives as ${v}`}.${fixed.has(i) ? ' The receiver turns it over again.' : ''}` }); });
    r.data.forEach((v, i) => block(v, 2, Math.floor(i / 8), i % 8, 8, left.has(i) ? { accent: 1, tone: .5 } : {}, { name: left.has(i) ? 'Wrong bit' : 'Right bit', note: left.has(i) ? 'The receiver does not know that it is wrong.' : 'As it was sent.' }));
  };
  const panel = el('div', null, { id: 'part-panel', className: 'parts' }), top = el('section', null, { className: 'trend' }), said = el('p', null, { role: 'status' }), change = f => { f(); draw(); said.textContent = says(r); eng.index(); refresh(); eng.touch(); }, any = k => Math.floor(Math.random() * k), button = (t, f) => el('button', t, { type: 'button', className: 'line push', onclick: () => change(f) });
  const pick = el('select', null, { id: 'way', onchange: () => open({ scene: 'links', arg: `interference-bench-${pick.value}`, swap: true }) }); pick.append(...Object.entries(WAYS).map(([k, x]) => new Option(x.name, k, k === way, k === way))); side.append(tag('way', 'Protection'), pick);
  top.append(said, button('Hit one more bit', () => { const free = r.sent.map((_, i) => i).filter(i => !hits.has(i)); if (free.length) hits.add(free[any(free.length)]); }), button(`A burst of noise: ${BURST} bits in a row`, () => { hits.clear(); for (const i of burst(way, any(n - BURST + 1), BURST)) hits.add(i); }), button('Send it again, without noise', () => hits.clear()));
  const cost = el('ul', null, { className: 'facts' }), fact = (a, b) => { const li = el('li'); li.append(el('b', `${a}: `), b); return li; }; cost.append(fact('Bits of the message', '16'), fact('Check bits', String(n - 16)), fact('On the way', `${n} bits, ${+(n / 16).toFixed(2)} times the message`)); if (w.order) cost.append(fact('Order', 'column by column, so a burst hits each row only once')); top.append(el('p', 'Click a block in the middle row to turn its bit over. A high block is 1, a low one is 0. The marked blocks are check bits.'), cost);
  const more = el('section', null, { className: 'trend' }), item = file.items.find(d => d.lab === way); if (item) more.append(el('p', item.what), door('Read about it on the timeline', 'links', `interference-${item.id}`)); more.append(door('See all fixes', 'links', 'interference'), el('p', 'Real links use longer codes of the same kinds. The letters are in ASCII, 8 bits each.')); panel.append(top, more); side.append(panel); draw(); said.textContent = says(r);
  const boxes = [new T.Box3(V(-wide / 2 - .3, -.1, -long / 2), V(wide / 2 + .3, .5, long / 2 + .1)), new T.Box3(V(wide / 2, 0, -long / 2), V(wide / 2 + 3.4, 0, long / 2))], sight = az => kit.framing(boxes, az, ISO, [.7, .7, .7]), v = sight(Math.PI / 4), bit = q => q?.part?.bit ?? q?.bit;
  return {
    root, title: `Break the bits: ${w.name}`, caption: `${w.name}. The word ${TEXT} goes through noise. Click a bit in the middle to turn it over, and see what the receiver makes of it.`, radius: 30, view: { target: v.target, height: v.height, aspect: v.aspect }, aim: az => sight(az).target, credits: credits(file.refs),
    choose: q => { const i = bit(q); if (i == null) return false; change(() => { if (!hits.delete(i)) hits.add(i); }); return true; }, hint: q => (bit(q) == null ? null : 'Click to turn this bit over.'),
    callouts: () => [], signs: () => [...marks, ...trays.map((t, i) => ({ text: i === 2 ? `${t}: ${r.alarm ? '?' : textOf(r.data)}` : t, bare: true, at: () => V(wide / 2 + 1.95, -.09, z0[i] + .15), right: V(1, 0, 0), down: V(0, 0, 1), w: 3.1, h: .8, big: .52 }))],
  };
}
