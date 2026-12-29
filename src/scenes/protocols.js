// Four pages of the Topics scene about the rules of a network: its protocols, packets inside packets, one packet header bit by bit, and addresses over time.
import { lanes } from '../core/lanes.js';
import { rowsOf } from '../core/rows.js';
import { dots, bars, table } from '../core/plot.js';
import { library } from '../core/tech.js';
import { el, tag, eraOf, writer, credits } from '../core/notes.js';
import { flip, meaning, result, faults, repair, turned } from '../core/build.js';
import { fields, pieces, text, dump, guide, groups, many as big, room, size } from '../core/bits.js';
const PAGES = { protocols, packets, headers, addresses }, ISO = Math.acos(1 / Math.sqrt(3));
export async function page(app, id, first) { const data = await app.data(`protocols/${id === 'packets' ? 'headers' : id}`), lib = await library(app.data).catch(() => new Map()); return PAGES[id](app, data, lib, first); }

/** What a page needs for its list: buttons that lead on, and lines with sources. */
export const tools = ({ open }, lib, file) => { const door = (name, scene, arg) => el('button', name, { type: 'button', className: 'line', onclick: () => open({ scene, arg }) }); return { line: writer(file.refs), door, about(id) { const t = id && lib.get(id); return t ? [door(`Read about: ${t.name}`, 'tech', t.id)] : []; } }; };
export const list = (cls, ...items) => { const u = el('ul', null, { className: cls }); u.append(...items); return u; };
/** A name on a level face: along x, or along the depth where the face is narrow. x, z: the middle of the face; w, d: its size; share: [from, to] of the depth for this line. */
function face({ T }, words, { x, y, z, w, d, big: most = .4, share = [0, 1] }) {
  const V = (a, b, c) => new T.Vector3(a, b, c), [a, b] = share; if (w >= 1.3 || w >= d) { const h = d * (b - a); return { text: words, at: () => V(x, y, z - d / 2 + d * a), right: V(1, 0, 0), down: V(0, 0, 1), w: w * .88, h, big: Math.min(most, h * .8) }; }
  return { text: words, at: () => V(x - w / 2 + w * .06, y, z), right: V(0, 0, -1), down: V(1, 0, 0), w: d * .9, h: w * .88, big: Math.min(most, w * .75) };
}
/** The ground of a lane, from its left end as far as w. */
const strip = (kit, eng, L, w, d) => { const b = bed(kit, eng, w + .8 + .3, d); b.position.x = -L - .8 + (w + 1.1) / 2; return b; };
export const bed = (kit, eng, w, d) => { const b = kit.box(w, .1, d, { cast: false }); Object.defineProperty(b.userData, 'tone', { get: () => (eng.style?.letters ? .2 : .85) }); return kit.at(b, 0, -.1, 0); };
export const frame = (kit, boxes, pad) => { const v = kit.framing(boxes, Math.PI / 4, ISO, pad); return { view: { target: v.target, height: v.height, aspect: v.aspect }, aim: az => kit.framing(boxes, az, ISO, pad).target }; };
/** The look of a field, by its role: [accent, tone]. */
const LOOK = { address: [1, .55], type: [2, .6], size: [0, .62], check: [3, .6], control: [0, .92], other: [0, .4] }, ROLE = { address: 'Address or number', type: 'What it is', size: 'Size or count', check: 'Check', control: 'Control', other: 'Reserved' };

let reading = false; // the tip stays open from one header to the next
/** How to read a header, and where it sits in a packet. */
function tip(file, h, { line, door }) {
  const d = el('details', null, { open: reading, ontoggle: () => { reading = d.open; } }), s = el('summary'), short = id => file.items.find(x => x.id === id).short, at = h.nest.in;
  s.append(el('b', '?'), el('span', 'How to read this header')); d.append(s, list('facts', ...guide(h).map((g, i) => line('li', g, ...(i ? [] : [file.order]))), line('li', ['Place in a packet', [...at.map(short), h.short, 'its content'].join(' › ')]), line('li', ['Before it', h.nest.named], h.nest.ref), line('li', ['After it', h.nest.next])), ...at.map(id => door(`Open the ${short(id)} header`, 'links', `headers-${id}`)), door('See packets inside packets', 'links', 'packets'), door('How a spec joins two makers', 'diagram', 'spec-agree')); return d;
}
let form = 'hex', viewing = null; // the byte viewer keeps its form, and whether it is open
/** The bytes of the example as hexadecimal, binary or decimal digits. A digit and its field show each other. */
function viewer(h, all, wide, { row, point, edit }) {
  const d = el('details', null, { className: 'bytes', open: viewing ?? wide }), s = el('summary'), pick = el('div', null, { className: 'forms', role: 'group', ariaLabel: 'Form of the bytes' }), grid = el('div', null, { className: 'grid' }), of = bit => all.findIndex(f => bit >= f.from && bit < f.from + f.bits); let cells = [];
  const title = el('span', 'The bytes of the example'), start = el('button', 'Change the bits', { type: 'button', className: 'line', onclick: () => edit.start() }), out = el('div', null, { className: 'result', ariaLive: 'polite' }), seal = el('p', null, { className: 'seal', role: 'status' });
  s.append(el('b', '01'), title); d.ontoggle = () => { viewing = d.open; };
  const mark = i => { const f = all[i]; for (const [n, c] of cells) n.classList.toggle('on', !!f && c.bit < f.from + f.bits && c.bit + c.bits > f.from); };
  /** The bits as large buttons, two bytes in a row, and what they would be. */
  const build = () => {
    const held = grid.contains(document.activeElement) ? document.activeElement.dataset.bit : null; cells = []; grid.className = 'grid edit';
    const all8 = dump(edit.hex, 'bin').flat(); grid.replaceChildren(...all8.flatMap((b, i) => [...(i % 2 ? [] : [el('i', `${b.at}`)]), (() => { const n = el('span', null, { className: 'byte' }); n.append(...b.cells.map(c => { const e = el('button', c.text, { type: 'button', ariaLabel: `Bit ${c.bit}, ${all[of(c.bit)].name}: ${c.text}`, onclick: () => edit.turn(c.bit) }); e.dataset.bit = c.bit; e.classList.toggle('new', edit.hex !== h.hex && dump(h.hex, 'bin').flat()[b.at].cells[c.bit % 8].text !== c.text); cells.push([e, c]); return e; })); return n; })()]));
    if (held != null) grid.querySelector(`[data-bit="${held}"]`)?.focus();
    const { says, wrong, new: fresh } = edit, bad = wrong.length, off = wrong.find(w => w.sum), say = (t, ...o) => { const p = el('li', t); p.append(...o); return p; };
    seal.hidden = !edit.sum; seal.classList.toggle('off', !!off); seal.replaceChildren(el('span', off ? `${off.name} is wrong` : `${edit.sum} fits`), ...(off ? [el('button', 'Regenerate checksum', { type: 'button', onclick: () => edit.repair(off) })] : []));
    out.replaceChildren(el('h3', 'What it would be', { ariaLevel: 2 }), list('facts', ...says.map(([k, v]) => { const li = el('li'); li.append(el('b', `${k}: `), v); return li; }), ...(says.length ? [] : [el('li', 'Nothing in this header names its content.')]), ...edit.lists.map(r => say('Numbers: ', el('a', `${r.publisher}, ${r.title}`, { href: r.url, target: '_blank', rel: 'noopener' })))),
      el('h3', bad ? bad === 1 ? 'One thing is wrong' : `${bad} things are wrong` : 'No mistake found', { ariaLevel: 2 }), list('quirks', ...(bad ? wrong.map(w => say(`${w.text} `, ...(w.fix == null ? [] : [el('button', 'Repair', { type: 'button', ariaLabel: `Repair ${w.name}`, onclick: () => edit.repair(w) })]))) : [say(edit.odd ? 'But this page does not know the meaning of one value. A receiver that does not know it either cannot use the message.' : fresh ? 'All makers build from the same text. So each receiver that follows it reads your header in the same way.' : 'This is still the example. Turn a bit over and see what changes.')])),
      el('button', 'Back to the example', { type: 'button', className: 'line', onclick: () => edit.stop() }));
  };
  const draw = () => {
    title.textContent = edit.on ? edit.new ? `Your header: ${[edit.name, edit.wrong.length ? `${edit.wrong.length} ${edit.wrong.length === 1 ? 'mistake' : 'mistakes'}` : 'no mistake'].filter(Boolean).join(', ')}` : 'Build your own header' : 'The bytes of the example'; pick.hidden = edit.on; start.hidden = edit.on; out.hidden = !edit.on; seal.hidden = true; if (edit.on) return build();
    cells = []; grid.className = `grid ${form}`; for (const b of pick.children) b.ariaPressed = `${b.value === form}`;
    grid.replaceChildren(...dump(h.hex, form).flatMap((r, i) => [el('i', `${i * 4}`), ...Array.from({ length: 4 }, (_, k) => {
      const b = r[k]; if (!b) return el('span'); const n = el('button', null, { type: 'button', ariaLabel: `Byte ${b.at}: ${b.cells.map(c => c.text).join('')}, ${all[of(b.at * 8)].name}` });
      n.append(...b.cells.map(c => { const e = el('span', c.text); e.dataset.bit = c.bit; cells.push([e, c]); return e; })); n.onclick = e => { const x = row(of(+(e.target.dataset.bit ?? b.at * 8))); x.open = !x.open; }; return n;
    }), el('span', form === 'bin' ? '' : r.map(b => b.sign).join(''), { className: 'signs' })]));
  };
  pick.append(...[['hex', 'Hexadecimal'], ['bin', 'Binary'], ['dec', 'Decimal']].map(([value, name]) => el('button', name, { type: 'button', value, onclick: () => { form = value; draw(); point(null); } })));
  grid.onpointerover = e => point(e.target.dataset.bit == null ? null : of(+e.target.dataset.bit)); grid.onpointerleave = () => point(null); draw(); const how = el('p', 'Click a bit here, or a pin in the drawing.'); d.append(s, pick, seal, grid, start, out); return { d, mark, draw: () => { if (edit.on) grid.before(how); else how.remove(); draw(); }, see: bit => { const b = grid.querySelector(`[data-bit="${bit}"]`)?.getBoundingClientRect(), g = grid.getBoundingClientRect(); if (b && (b.top < g.top || b.bottom > g.bottom)) grid.scrollTop += b.top - g.top - g.height / 2; } };
}
/** One header, 32 bits to a row, as in the specifications. Each bit of a real example stands as a pin: high is 1, low is 0. */
function headers(app, file, lib, first) {
  const { kit, eng, calls, side, setArg, open } = app, { T, box, at, group, many } = kit, [id, open1] = (first || '').split('-'), h = file.items.find(x => x.id === id) || file.items.find(x => x.id === 'ipv4'), U = .5, D = 1.98, GAP = .05, HIGH = .3, RIM = .48, FOUR = .24; /* FOUR: the space between two groups of four bits, that is, two digits of a hexadecimal number */
  let all = fields(h), bad = []; /* what is wrong in a header that the visitor builds */ const rows = Math.ceil(h.hex.length * 4 / 32), root = new T.Group(), P = b => (b - 16) * U + (Math.floor(b / 4) - 3.5) * FOUR /* the left side of a bit */, X = b => P(b) - (b % 4 ? 0 : FOUR / 2) /* the edge of a field: in the middle of a space */, Z = r => (r - rows / 2) * D, names = [], short = Math.min(32, h.hex.length * 4), { line, door, about } = tools(app, lib, file);
  const fill = (g, f, i) => {
    const wrong = bad.find(w => w.from === f.from), turn = wrong?.sum ? turned(f, wrong.fix) : [], marks = []; /* the pins that make a check wrong */
    const cut = pieces(f), [accent, tone] = LOOK[f.role], best = cut.reduce((a, b) => (b.bits * b.rows > a.bits * a.rows ? b : a)); let bit = 0; const on = [], off = [];
    for (const p of cut) {
      const a = X(p.from), e = X(p.from + p.bits), w = e - a - GAP, d = p.rows * D - GAP, x = (a + e) / 2, z = Z(p.row) + p.rows * D / 2; g.add(at(box(w, HIGH, d, { tone, accent }), x, 0, z));
      if (wrong) for (const s of [-1, 1]) g.add(at(box(w, s > 0 ? HIGH + .03 : RIM, .09, { tone: .12 }), x, 0, z + s * (d - .09) / 2), at(box(.09, RIM, d - .18, { tone: .12 }), x + s * (w - .09) / 2, 0, z)); // a dark wall around a field that is wrong, low in front of the pins
      for (let k = 0; k < p.bits * p.rows; k++, bit++) { const q = [P(p.from + k % p.bits) + U / 2, HIGH, Z(p.row + Math.floor(k / p.bits) + 1) - .24 - (wrong ? .06 : 0)]; if (turn.includes(bit)) marks.push([f.raw[bit] === '1', q]); else (f.raw[bit] === '1' ? on : off).push(q); }
      if (p === best) { const wide = p.bits > 3, depth = D - .78, put = (t, share, most) => names.push({ ...face(kit, t, { x, y: HIGH + .01, z: Z(p.row) + depth / 2 + .04, w, d: depth, share, big: most }), deep: accent === 2, lined: accent > 1 }); if (wide) { put(f.mark && p.bits < 7 ? f.mark : f.name, [0, .58], .52); put(text(f), [.58, 1], .4); } else put(f.mark || f.name, [0, 1], .36); }
    }
    if (on.length) g.add(many(box(.28, .2, .22), on, { tone: .12, eachId: false })); if (off.length) g.add(many(box(.28, .035, .22), off, { tone: .97, eachId: false }));
    for (const [up, q] of marks) g.add(at(box(.46, .03, .42, { tone: .97 }), ...q), at(box(.3, up ? .2 : .06, .24, { tone: .5, accent: 1 }), q[0], q[1] + .03, q[2]));
    g.userData.part = { n: i + 1, name: `${f.name}: ${text(f)}`, note: `${f.bits === 1 ? 'One bit' : `${f.bits} bits`}. ${f.says ? `${f.says}. ` : ''}${f.means}` }; return g;
  }, nodes = all.map((f, i) => { const g = fill(new T.Group(), f, i); root.add(g); return g; });
  root.add(at(bed(kit, eng, X(short) - X(0) + .5, rows * D + .5), X(short / 2), -.1, 0));
  const pick = el('select', null, { id: 'header', onchange: () => open({ scene: 'links', arg: `headers-${pick.value}`, swap: true }) }), LAYER = { link: 'Local links', network: 'Network', transport: 'Transport', security: 'Security', application: 'Applications' };
  pick.append(...Object.entries(LAYER).map(([k, name]) => { const g = el('optgroup', null, { label: name }); g.append(...file.items.filter(x => x.layer === k).map(x => new Option(x.name, x.id, x === h, x === h))); return g; })); side.append(tag('header', 'Header'), pick);
  const panel = el('div', null, { id: 'part-panel', className: 'parts' }), facts = all.map(f => list('facts', ...told(f))), rowsL = rowsOf({ eng, calls, panel, changed: n => { setArg(`headers-${h.id}${n == null ? '' : `-${n}`}`); sync(); } }, all.map((f, i) => ({ n: i + 1, name: f.name, nodes: () => [nodes[i]], body: [line('p', f.means), facts[i]] })));
  function told(f) { return [line('li', ['Here', `${text(f)}${f.says ? ` (${f.says})` : ''}`]), line('li', ['Size', f.bits === 1 ? '1 bit' : f.bits % 8 ? `${f.bits} bits` : `${f.bits} bits (${f.bits / 8} ${f.bits === 8 ? 'byte' : 'bytes'})`]), ...(f.bits > 1 && f.bits <= 32 ? [line('li', ['Pins', groups(f)])] : []), line('li', ['Kind', ROLE[f.role]])]; }
  const intro = el('section', null, { className: 'trend' }), inside = file.packets.filter(p => p.parts.some(q => q[0] === h.id));
  intro.append(line('p', h.what, h.ref), list('facts', line('li', ['Example', h.example]), line('li', ['Length', h.length || `${h.hex.length / 2} bytes`]), line('li', ['Rules', h.standard]), line('li', ['Since', h.since])), list('quirks', line('li', h.quirk.text, h.quirk.ref)), ...(h.tail ? [line('p', h.tail.means)] : []));
  const more = el('section', null, { className: 'trend' }); more.append(...inside.map(p => door(`See it in: ${p.name}`, 'links', `packets-${p.id}`)), ...about(h.tech));
  /** The header that the visitor builds. All parts are drawn again after each step: there are few of them. */
  const edit = { on: false, hex: h.hex, says: [], wrong: [], rules: null,
    async start() { this.rules ??= await app.data('protocols/build'); this.sum = this.rules.headers[h.id]?.sum; this.lists = Object.values(this.rules.headers[h.id]?.names || {}).filter(t => typeof t === 'string').map(t => this.rules.refs[this.rules.tables[t].ref]); if (!root.parent) return; this.on = true; this.show(); }, stop() { this.on = false; this.hex = h.hex; this.show(); }, turn(bit) { this.hex = flip(this.hex, bit); this.show(); }, repair(w) { this.hex = repair(h, this.hex, w); this.show(); },
    show() {
      all = this.on ? meaning(h, this.hex, this.rules) : fields(h); this.new = this.hex !== h.hex; bad = []; if (this.on) { this.says = result(h, all); this.name = h.id === 'tcp' ? this.says[0][1] : all.find(f => f.known && f.says)?.says; this.odd = all.some(f => f.known && !f.says); bad = this.wrong = faults(h, this.hex, this.rules, file.items.find(x => x.id === 'ipv4')); }
      names.length = 0; nodes.forEach((g, i) => { for (const o of [...g.children]) { g.remove(o); o.geometry?.dispose(); } fill(g, all[i], i); facts[i].replaceChildren(...told(all[i])); }); eng.glow([]); eng.index(); app.refresh(); bytes.draw(); rowsL.ways.point(null); sync();
    } };
  /** The bit whose pin is at a css pixel: the sight line meets the level of the pins. */
  const pin = (x, y) => { const a = eng.unproject(x, y, -1), b = eng.unproject(x, y, 1), t = (HIGH + .05 - a.y) / (b.y - a.y), q = a.lerp(b, t), r = Math.floor(q.z / D + rows / 2); if (r < 0 || r >= rows || Math.abs(q.z - (Z(r + 1) - .24)) > .3) return null; const k = Array.from({ length: 32 }, (_, i) => i).find(i => Math.abs(P(i) + U / 2 - q.x) < U / 2 + .02), bit = r * 32 + k; return k == null || bit >= h.hex.length * 4 ? null : bit; };
  const bytes = viewer(h, all, eng.w > 620, { edit, row: i => rowsL.rows[i], point: i => { rowsL.ways.point(i == null ? null : { n: i + 1 }); sync(); } }), sync = () => bytes.mark(rowsL.rows.findIndex(r => r.classList.contains('on')));
  for (const r of rowsL.rows) for (const k of ['pointerenter', 'pointerleave']) r.querySelector('summary').addEventListener(k, () => sync());
  panel.append(intro, tip(file, h, { line, door }), bytes.d, ...rowsL.rows, more); side.append(panel); if (rowsL.rows[open1 - 1]) rowsL.rows[open1 - 1].open = true;
  const V = (x, y, z) => new T.Vector3(x, y, z), half = rows * D / 2, f = frame(kit, [new T.Box3(V(X(0) - .9, -.1, -half - .8), V(X(short) + .3, .6, half + .3))], [.3, .3, .3]);
  return {
    root, title: h.name, caption: 'A real example. Each row has 32 bits: a high pin is a 1, a low one is a 0. The numbers count bits from the left.', radius: 26, ...f, ...rowsL.ways, hint: d => (d?.bit != null ? 'Click to turn it over.' : rowsL.ways.hint(d)), choose: d => d?.bit == null && rowsL.ways.choose(d),
    find(x, y) { const bit = edit.on ? pin(x, y) : null; if (bit == null) return null; const i = all.findIndex(f => bit >= f.from && bit < f.from + f.bits), f = all[i]; return { n: i + 1, bit, node: nodes[i], name: `${f.name}: ${text(f)}`, note: `Bit ${bit} is ${f.raw[bit - f.from]}.`, act: () => { edit.turn(bit); bytes.see(bit); } }; }, point: d => { rowsL.ways.point(d); sync(); }, credits: credits(file.refs.filter((_, i) => [h.ref, h.quirk.ref, h.nest.ref, file.order].includes(i))),
    callouts: () => bad.filter(w => w.sum).map(w => { const p = pieces(all.find(f => f.from === w.from))[0]; return { text: 'Wrong checksum', sub: 'Click to regenerate it', act: () => edit.repair(w), at: () => V(X(p.from + p.bits) - .1, RIM, Z(p.row) + .1) }; }),
    signs: () => [...names, ...[0, 8, 16, 24, 31].filter(b => b < short).map(b => ({ text: `${b}`, bare: true, at: () => V(P(b) + U / 2, .01, -half - .72), right: V(1, 0, 0), down: V(0, 0, 1), w: 1, h: .5, big: .36 })), ...Array.from({ length: rows }, (_, r) => ({ text: `${r * 4}`, bare: true, at: () => V(X(0) - .62, .01, Z(r) + .5), right: V(1, 0, 0), down: V(0, 0, 1), w: .8, h: .5, big: .36 }))],
  };
}

/** Six messages at one scale. Each step of a stair is one protocol: its header is the free part at the left, and all that stands on it is its load. */
function packets(app, file, lib, first) {
  const { kit, eng, calls, side, refresh, still, setArg, open } = app, { T, box, at } = kit, head = Object.fromEntries(file.items.map(h => [h.id, h])), root = new T.Group(), L = 8, DEEP = 1.7, STEP = .15, { line, door } = tools(app, lib, file), bytes = n => `${n} ${n === 1 ? 'byte' : 'bytes'}`;
  const sum = p => [...p.parts, p.data, ...p.tail.map(t => [t[0], t[2]])].reduce((n, q) => n + q[1], 0), S = 2 * L / Math.max(...file.packets.map(sum)), rows = [];
  file.packets.forEach((p, i) => {
    const g = new T.Group(), names = []; let a = 0, z = sum(p), left = [...p.tail]; const all = z, X = b => -L + b * S;
    const put = (from, to, k, look, words, wide, node) => { const w = (to - from) * S, hide = k < p.parts.length ? STEP : 0; /* the next step stands higher and hides this much of the top behind it */ const m = at(box(w - .03, STEP, DEEP - .3, look), X(from) + w / 2, k * STEP, 0); m.userData = { ...m.userData, ...node }; g.add(m); if (words) names.push({ deep: look.accent === 2, lined: look.accent > 1, words, x: X(from) + (wide * S - hide) / 2, y: (k + 1) * STEP + .01, w: wide * S - hide - .01 }); };
    p.parts.forEach(([id, n], k) => {
      const h = head[id], last = k === p.parts.findIndex(q => q[0] === id) && left.length && left.at(-1)[1] === id ? left.pop() : null, [accent, tone] = { link: [0, .45], network: [1, .55], transport: [2, .6], security: [3, .6], application: [0, .8] }[h.layer], from = a, to = z;
      put(from, to, k, { accent, tone }, h.short, n, { part: { n: i + 1, name: `${h.short}: ${bytes(n)}`, note: `${h.what}${last ? ` At the end: ${last[0]}, ${bytes(last[2])}.` : ''}` }, enter: { scene: 'links', arg: `headers-${id}` } }); a += n; if (last) z -= last[2];
    });
    put(a, z, p.parts.length, { tone: .97 }, `${p.data[0]}, ${bytes(p.data[1])}`, z - a, { part: { n: i + 1, name: `${p.data[0]}: ${bytes(p.data[1])}`, note: 'The load itself. All the rest is there to bring it to the right place.' } });
    const frame = g.children[0]; /* the outermost header is as long as the packet: it stands for all of it */ g.userData = { era: 5, part: { n: i + 1, name: p.name, note: p.what } }; root.add(g); rows.push({ p, g, names, frame, all, start: -L, end: -L + all * S, top: STEP, high: (p.parts.length + 1) * STEP, deep: DEEP });
  });
  const l = lanes({ kit, eng, refresh, still }, rows, { L, SPACE: .5, left: 3.2 }), panel = el('div', null, { id: 'part-panel', className: 'parts' }), share = r => Math.round(r.p.data[1] / r.all * 100);
  const li = rowsOf({ eng, calls, panel, changed: n => setArg(n == null ? 'packets' : `packets-${rows[n - 1].p.id}`) }, rows.map((r, i) => ({ n: i + 1, name: r.p.name, nodes: () => [r.frame], body: [line('p', r.p.what, r.p.ref), list('facts', line('li', ['On the wire', bytes(r.all)]), line('li', ['Load', `${bytes(r.p.data[1])}, ${share(r)}% of it`])), ...r.p.parts.map(([id, n, note]) => door(`${head[id].short}: ${bytes(n)}${note ? ` (${note})` : ''}`, 'links', `headers-${id}`)), list('facts', ...r.p.tail.map(t => line('li', [t[0], bytes(t[2])])))] })));
  panel.append(table('How much is load?', ['Message', 'On the wire', 'Load', 'Share'], rows.map((r, i) => [el('button', r.p.name, { type: 'button', onclick: () => { li.rows[i].open = true; } }), r.all, r.p.data[1], `${share(r)}%`])), ...li.rows); side.append(panel); const at1 = rows.findIndex(r => r.p.id === first); if (at1 >= 0) li.rows[at1].open = true;
  return {
    root, title: 'Packets inside packets', caption: 'Six messages at one scale. Each step is one protocol: its header lies free at the left, and all that stands on it is its load. The shapes at the right are seals and checks.', radius: 30, view: l.view, aim: l.aim, tick: l.tick, ...li.ways, credits: credits(file.refs),
    callouts: () => rows.map((r, i) => ({ n: i + 1, text: r.p.name, sub: `${r.all} bytes`, inline: true, listed: true, ...(eng.w > 620 ? { row: 'lanes' } : {}), act: () => {}, at: l.label(r) })),
    signs: () => rows.flatMap(r => r.names.map(n => { const s = face(kit, n.words, { x: n.x, y: n.y, z: 0, w: n.w, d: DEEP - .45, big: .4 }), p = s.at(); return { ...s, deep: n.deep, lined: n.lined, mid: true, at: () => p.clone().setZ(p.z + r.g.position.z) }; })),
  };
}

/** All protocols that one stands on, down to the links. */
export const below = (of, id, seen = new Set()) => { for (const k of of.get(id).over || []) if (!seen.has(of.get(k))) { seen.add(of.get(k)); below(of, k, seen); } return [...seen]; };
/** All protocols on terraces: one for each layer, from the local link in front up to the applications at the back. Time runs to the right. */
function protocols(app, file, lib, first) {
  const of = new Map(file.items.map(d => [d.id, d])), way = (words, ids, door) => { const p = el('p', null, { className: 'way' }); p.append(el('b', words), ...ids.map(id => door(of.get(id).name, 'links', `protocols-${id}`))); return p; };
  return terraces(app, file, lib, first, {
    id: 'protocols', tile: 2, title: 'Network protocols', caption: `${file.items.length} rules for how machines talk. Choose one, and the ones that it stands on rise.`, intro: 'Each layer uses the ones in front of it. The colored ones have a page about their header. Time runs to the right.', early: 1970, before: 'Before 1980', trend: 'New protocols on this page, by decade', bright: d => !!d.header, enter: d => (d.header ? { scene: 'links', arg: `headers-${d.header}` } : d.tech ? { scene: 'tech', arg: d.tech } : null), near: d => below(of, d.id), lift: .36,
    body: (d, { line, door, about }) => [line('p', d.what, d.ref), ...(d.how ? [line('p', ['How it works', d.how.text], d.how.ref), line('p', ['Good to know', d.quirk.text], d.quirk.ref)] : []), list('facts', line('li', ['Since', d.since]), line('li', ['Layer', file.layers.find(l => l.id === d.layer).name]), ...(d.port ? [line('li', ['Usual port', d.port])] : [])), ...(d.over ? [way('It stands on:', d.over, door)] : []), ...(d.next ? [way('What came after it:', d.next, door)] : []), ...(d.header ? [door('See its header, bit by bit', 'links', `headers-${d.header}`)] : []), ...about(d.tech)],
  });
}
/** How many tiles stand side by side in each span of years, so that the drawing is as small as possible and its names as large as possible. counts: for each layer the number of things in each span; w, d: the size of a tile, gap: the space between the spans. */
export function columns(counts, w, d, gap) {
  const n = counts[0].length, size = c => c.reduce((s, k) => s + k * w + gap, 0) + counts.reduce((s, l) => s + Math.max(...l.map((v, i) => Math.ceil(v / c[i]))) * d, 0); let best = Array(n).fill(1);
  const all = i => (i === n ? [[]] : all(i + 1).flatMap(c => [1, 2, 3].map(k => [k, ...c]))); for (const c of all(0)) if (size(c) < size(best) - .01) best = c; return best;
}
/** Things with a year and a layer, on terraces: one for each layer, the last layer in front. Time runs to the right. o: { id: the first word of the address, or '' in a scene of its own, title, caption, early and before: the first decade and its name, trend: the title of the bars, bright(item), enter(item): its door, body(item, tools): what the list says, tile: the width of a tile, for a page with many things, high(item): how much higher a block is, near(item): others that light up with it, lift: how far these rise when one is chosen }. */
export function terraces(app, file, lib, first, o) {
  const { kit, eng, calls, side, setArg } = app, { T, box, at } = kit, phone = app.eng.w <= 620, W = o.tile ?? 2.3, D = 1.02, RISE = .32, root = new T.Group(), kitOf = tools(app, lib, file), names = [], bare = [], V = (x, y, z) => new T.Vector3(x, y, z);
  const ten = d => Math.max(o.early, Math.floor(d.since / 10) * 10), decade = o.spans ? d => o.spans.findLast(([from]) => from <= d.since)[0] : ten /* the columns: decades, or the longer spans of a page that covers a long time */, years = [...new Set(file.items.map(decade))].sort(), of = (l, y) => file.items.filter(d => d.layer === l.id && decade(d) === y).sort((a, b) => a.since - b.since), cols = o.tile ? columns(file.layers.map(l => years.map(y => of(l, y).length)), W, D, .35) : years.map(y => (Math.max(...file.layers.map(l => of(l, y).length)) > 3 ? 2 : 1)), wide = cols.reduce((s, n) => s + n * W + .35, 0), left = i => cols.slice(0, i).reduce((s, n) => s + n * W + .35, -wide / 2);
  const deep = file.layers.map(l => Math.max(...years.map((y, i) => Math.ceil(of(l, y).length / cols[i]))) * D + .35), long = deep.reduce((a, b) => a + b); let z = -long / 2; const order = [], node = new Map();
  file.layers.forEach((l, k) => {
    const y = (file.layers.length - 1 - k) * RISE; root.add(at(box(wide + .3, y + .12, deep[k], { tone: k % 2 ? .72 : .84, cast: false }), 0, -.12, z + deep[k] / 2)); bare.push({ text: l.name, bare: true, align: 'start', at: () => V(wide / 2 + .5, -.11, z0 + .1), right: V(1, 0, 0), down: V(0, 0, 1), w: 2.9, h: 1, big: .44 }); const z0 = z;
    years.forEach((yr, i) => of(l, yr).forEach((d, k, cell) => {
      const j = /* the highest ones stand at the back, so that they hide no name */ o.high ? [...cell].sort((a, b) => o.high(b) - o.high(a)).indexOf(d) : k, x = left(i) + .175 + (j % cols[i] + .5) * W, zz = z + .175 + (Math.floor(j / cols[i]) + .5) * D, H = .2 + (o.high?.(d) || 0), g = at(kit.group(box(W - .14, H, D - .14, { tone: o.bright(d) ? .55 : .97, accent: o.bright(d) ? 1 : 0 })), x, y, zz); const n = order.push(d); g.userData = { era: eraOf(d.since), part: { n, name: `${d.name}, ${d.when || d.since}`, note: d.what }, ...(o.enter(d) && { enter: o.enter(d) }) };
      root.add(g); node.set(d, g); const f = face(kit, d.name, { x, y: H + .01, z: zz, w: W - (o.tile ? .04 : .2), d: D - (o.tile ? .06 : .2), big: .6 }), low = f.at; g.userData.low = y; names.push({ ...f, at: () => { const v = low(); v.y += g.position.y; return v; }, mid: !!o.tile, era: eraOf(d.since) });
    })); z += deep[k];
  });
  years.forEach((y, i) => bare.push({ text: o.spans?.find(([from]) => from === y)[1] || (y === o.early && o.before ? o.before : `${y}s`), bare: true, at: () => V(left(i) + .175 + cols[i] * W / 2, -.11, long / 2 + .2), right: V(1, 0, 0), down: V(0, 0, 1), w: 2, h: .7, big: .5 }));
  let chart; const lights = d => [d, ...(o.near?.(d) || [])]; // the ones that belong to it light up too
  const panel = el('div', null, { id: 'part-panel', className: 'parts' }), li = rowsOf({ eng, calls, panel, lit: n => { const on = n == null ? [] : lights(order[n - 1]); order.forEach((d, i) => calls.signs?.[i]?.t.classList.toggle('lit', on.includes(d))); chart?.pick(order[n - 1]?.since); }, changed: n => { if (o.lift) { const up = n == null ? [] : lights(order[n - 1]); for (const [d, g] of node) g.position.y = g.userData.low + (up.includes(d) ? o.lift : 0); if (n != null) eng.wish = [node.get(order[n - 1])]; eng.touch(); } setArg([o.id, n != null && !o.plain && order[n - 1].id].filter(Boolean).join('-')); } }, order.map((d, i) => ({ n: i + 1, name: d.name, nodes: () => lights(d).map(x => node.get(x)), body: o.body(d, kitOf) })));
  const go = d => { const r = li.rows[order.indexOf(d)]; r.open = true; }, trend = el('section', null, { className: 'trend' }), one = order.find(d => d.id === first); trend.append(...(o.intro ? [el('p', o.intro)] : []), el('h3', o.trend, { ariaLevel: 2 }), chart = bars({ items: [...new Set(file.items.map(ten))].sort().map(y => ({ from: y, name: y === o.early ? o.before : undefined, n: file.items.filter(d => ten(d) === y).length })), year: one?.since, go: y => { const d = order.filter(x => ten(x) === y).sort((a, b) => a.since - b.since)[0]; if (d) go(d); } }), ...(o.extra?.(kitOf) || []));
  const head = name => { const s = el('section', null, { className: 'trend' }); s.append(el('h3', name, { ariaLevel: 2 })); return s; };
  panel.append(trend, ...file.layers.flatMap(l => [head(l.name), ...li.rows.filter((_, i) => order[i].layer === l.id)])); side.append(panel); if (one) go(one);
  const top = file.layers.length * RISE;
  const sight = frame(kit, [new T.Box3(V(-wide / 2, -.1, -long / 2), V(wide / 2 + .3, top, long / 2 + .9)), new T.Box3(V(wide / 2, 0, -long / 2), V(wide / 2 + 3.4, 0, long / 2))], phone ? [.3, .3, .3] : [.3, o.over ?? 1.9, .3]);
  if (phone) sight.view.height *= o.tile ? .64 : .72; // the names need larger letters; the arrows at the edges show that there is more
  return { root, title: o.title, caption: o.caption, radius: 34, ...sight, ...li.ways, credits: credits(file.refs), callouts: () => [], signs: () => [...names, ...bare] };
}

/** Kinds of addresses, each one as long as its bits. A form without a fixed length has a dotted outline. */
function addresses(app, file, lib, first) {
  const { kit, eng, calls, side, refresh, still, setArg } = app, { T, Links, box, at, many } = kit, L = 8, B = (2 * L - 2.8) / 128, DEEP = 1.4, HIGH = .3, root = new T.Group(), rows = [], { line, about } = tools(app, lib, file);
  file.items.forEach((d, i) => {
    const g = new T.Group(), names = [], lit = []; let x = -L;
    d.parts.forEach((p, k) => {
      const w = d.open ? Math.max(.5, p.text.length * .3) : p.n * Math.log2(p.of) * B, mid = x + w / 2, node = { part: { n: i + 1, name: `${d.name}: ${p.name.trim()}`, note: d.open ? `Here: ${p.text}. No fixed length.` : `Here: ${p.text}. ${p.n} ${p.of === 2 ? 'bits' : p.of === 10 ? (p.n === 1 ? 'digit' : 'digits') : 'letters'}.` } };
      if (d.open) { const a = x + .03, b = x + w - .03, f = DEEP / 2 - .2, t = HIGH, o = box(w - .06, .02, 2 * f, { tone: .97 }); g.add(at(o, mid, 0, 0), new Links([[[a, t, f], [b, t, f], [b, t, -f], [a, t, -f], [a, t, f]], [[a, 0, f], [a, t, f]], [[b, 0, f], [b, t, f]], [[b, 0, -f], [b, t, -f]]], 'guide')); o.userData.part = node.part; lit.push(o); }
      else { const o = at(box(w - .03, HIGH, DEEP - .4, { accent: [1, 0, 2][k % 3], tone: .6 }), mid, 0, 0), n = Math.min(p.n, 64), pins = many(box(Math.min(.2, w / n * .5), .08, .14), Array.from({ length: n }, (_, j) => [x + w * (j + .5) / n, HIGH, DEEP / 2 - .32]), { tone: .15, eachId: false }); o.userData.part = pins.userData.part = node.part; g.add(o, pins); lit.push(o, pins); }
      names.push({ deep: !d.open && k % 3 === 2, lined: !d.open && k % 3 === 2, words: p.text, x: mid, y: (d.open ? .03 : HIGH + .01), w: w - .06 }); x += w;
    });
    if (!d.open) names.push({ words: big(room(d.parts)), x: x + 1.5, y: .01, w: 2.6, count: true }); g.add(strip(kit, eng, L, x + L + (d.open ? 0 : 2.8), DEEP)); g.userData = { era: eraOf(d.since), part: { n: i + 1, name: d.name, note: d.what } }; root.add(g); rows.push({ d, g, names, lit, end: x + (d.open ? .3 : 3.1), high: HIGH + .1, deep: DEEP });
  });
  let plot, figures; const l = lanes({ kit, eng, refresh, still }, rows, { L, SPACE: .22, left: 0, names: 4.3, front: .9 }), panel = el('div', null, { id: 'part-panel', className: 'parts' }), fixed = file.items.filter(d => !d.open), show = i => { li.rows[i].open = true; }, amount = d => (d.open ? 'No fixed number' : big(room(d.parts)));
  const li = rowsOf({ eng, calls, panel, lit: n => { const d = n == null ? null : rows[n - 1].d, k = file.items.indexOf(d); plot?.[0].pick(k); figures?.pick(k); }, changed: n => setArg(n == null ? 'addresses' : `addresses-${rows[n - 1].d.id}`) }, rows.map(({ d, lit }, i) => ({ n: i + 1, name: d.name, nodes: () => lit, body: [line('p', `${d.what} Since ${d.since}.`, d.ref), list('facts', line('li', ['Names', d.who[0].toLowerCase() + d.who.slice(1)]), line('li', ['Example', d.example]), line('li', ['Different ones', d.open ? 'no fixed number' : `${amount(d)}${d.note ? `. ${d.note}` : ''}`]), ...(d.open ? [] : [line('li', ['Size', `${+size(d.parts).toFixed(1)} bits`])]), ...d.parts.map(p => line('li', [p.name.trim(), p.text]))), list('quirks', line('li', d.quirk.text, d.quirk.ref)), ...about(d.tech)] })));
  const pace = el('section', null, { className: 'trend' }), short = v => (v < 1e15 ? big(v).replace(' thousand', 'k') : big(v)); pace.append(el('h3', 'How many different addresses?', { ariaLevel: 2 }), ...(plot = dots({ what: 'kinds of addresses', items: fixed.map(d => ({ id: file.items.indexOf(d), name: d.name, year: d.since, value: room(d.parts) })), go: show, short, marks: [1e3, 1e9, 1e18, 1e27, 1e36] })), figures = table('The same numbers as a table', ['Name', 'Since', 'Different ones', 'Bits'], file.items.map((d, i) => [el('button', d.name, { type: 'button', onclick: () => show(i) }), d.since, amount(d), d.open ? '' : +size(d.parts).toFixed(1)])));
  panel.append(pace, ...li.rows); side.append(panel); const at1 = rows.findIndex(r => r.d.id === first); if (at1 >= 0) show(at1);
  return {
    root, title: 'Addresses over time', caption: `${rows.length} ways to say where a message goes, the oldest at the back. Each one is as long as its bits: one more bit means twice as many addresses. Behind it stands their number. A dotted outline has no fixed length.`, radius: 34, view: l.view, aim: l.aim, size: l.size, tick: l.tick, ...li.ways, credits: credits(file.refs),
    callouts: () => [],
    signs: () => [...rows.map(r => { const s = l.side; return { text: `${r.d.short}, ${r.d.since}`.replace(/ 1879,/, ','), bare: true, align: 'end', at: () => new T.Vector3(s > 0 ? -L - 1 : r.end + .1, .01, r.g.position.z - s * .4), right: new T.Vector3(s, 0, 0), down: new T.Vector3(0, 0, s), w: 4.2, h: 1, big: .52 }; }), ...rows.flatMap(r => r.names.map(n => { const s = face(kit, n.words, { x: n.x, y: n.y, z: -.08, w: n.w, d: DEEP - (n.count ? .3 : .55), big: n.count ? .4 : .46 }), p = s.at(); return { ...s, deep: n.deep, lined: n.lined, ...(n.count && { bare: true }), at: () => p.clone().setZ(p.z + r.g.position.z) }; })), ...[0, 32, 64, 96, 128].map(b => { const s = l.side; return { text: `${b} bits`, bare: true, at: () => new T.Vector3(-L + b * B, .01, s * (l.deep / 2 + DEEP / 2 + .28)), right: new T.Vector3(s, 0, 0), down: new T.Vector3(0, 0, s), w: 1.9, h: .5, big: .44 }; })],
  };
}
