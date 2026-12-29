// Small charts and tables beside a drawing: a line over the years, dots on a scale of tens, and a table with the same numbers.
import { runs } from './heat.js';
const NS = 'http://www.w3.org/2000/svg', el = (t, text, o) => Object.assign(document.createElement(t), text == null ? {} : { textContent: text }, o);
const sheet = (W, H, label, name) => { const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', label); svg.setAttribute('class', name); return [svg, (tag, a, text) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (text != null) e.textContent = text; svg.append(e); return e; }]; };
/** The runs of a line, cut before each year in cuts: from there on the numbers do not compare with those before. */
export const cut = (list, cuts = []) => list.flatMap(r => { const out = [[]]; for (const p of r) { if (cuts.includes(p[0]) && out.at(-1).length) out.push([]); out.at(-1).push(p); } return out; });

/** The first line is the main one: it answers to the pointer and has its first and last value under the axis. lines: [{ look: class, runs: [[[year, value], ...], ...] }]. year: the marked year. say: gets the point under the pointer. go: a click opens a year. full: the top of the scale, with a line of its own; without it the highest value is the top. */
export function line({ from: a, to: z, lines, year, say = () => {}, go, short, full }) {
  const W = 320, H = 104, L = 4, R = 316, Y0 = 82, Y1 = 18, own = lines[0].runs, all = own.flat(), max = full || Math.max(...lines.flatMap(l => l.runs.flat().map(p => p[1]))), x = y => L + (z > a ? (y - a) / (z - a) : .5) * (R - L), y = v => Y0 - v / max * (Y0 - Y1), pts = r => r.map(([t, v]) => `${x(t).toFixed(1)},${y(v).toFixed(1)}`).join(' '), [f, l] = [all[0], all.at(-1)];
  const [svg, add] = sheet(W, H, `From ${f[0]} to ${l[0]}: ${short(f[1])}, ${short(l[1])}`, 'line-chart');
  if (full) { add('line', { class: 'grid', x1: L, x2: R, y1: Y1, y2: Y1 }); add('text', { x: L, y: Y1 - 4 }, short(full)); } add('line', { class: 'base', x1: L, x2: R, y1: Y0, y2: Y0 }); const pin = add('line', { class: 'pin', y1: Y1 - 4, y2: Y0 });
  for (const { look, runs } of lines.slice(1)) for (const r of runs) add(r.length > 1 ? 'polyline' : 'circle', r.length > 1 ? { class: look, points: pts(r) } : { class: look, cx: x(r[0][0]), cy: y(r[0][1]), r: 2 });
  if (own.length > 1) add('polyline', { class: 'gap', points: pts(all) }); for (const r of own) add(r.length > 1 ? 'polyline' : 'circle', r.length > 1 ? { class: 'own', points: pts(r) } : { class: 'dot', cx: x(r[0][0]), cy: y(r[0][1]), r: 2.5 });
  const ends = new Map(), name = (p, end) => ends.set(p, add('text', { x: x(p[0]), y: H - 6, 'text-anchor': end }, `${p[0]}: ${short(p[1])}`)), side = x(f[0]) > W / 2 ? 'end' : 'start'; if (l !== f || side === 'end') name(l, 'end'); if (side === 'start') name(f, 'start');
  const at = add('circle', { class: 'at', r: 4 }), says = add('text', { class: 'now', y: 12, 'text-anchor': 'middle' }), near = e => { const b = svg.getBoundingClientRect(), t = (e.clientX - b.left) / b.width * W; return all.reduce((p, q) => (Math.abs(x(q[0]) - t) < Math.abs(x(p[0]) - t) ? q : p)); };
  const show = p => { pin.style.display = at.style.display = p ? '' : 'none'; if (p) { pin.setAttribute('x1', x(p[0])); pin.setAttribute('x2', x(p[0])); at.setAttribute('cx', x(p[0])); at.setAttribute('cy', y(p[1])); } for (const [q, t] of ends) t.classList.toggle('now', q === p); says.textContent = p && !ends.has(p) ? `${p[0]}: ${short(p[1])}` : ''; if (p) says.setAttribute('x', Math.min(W - 60, Math.max(full ? 90 : 60, x(p[0])))); say(p); }, now = all.find(p => p[0] === year); show(now);
  svg.onpointermove = e => show(near(e)); svg.onpointerleave = () => show(now); if (go) svg.onclick = e => go(near(e)[0]); return svg;
}

/** The chart of one country, with the value of the world as a thin line. */
export const country = (file, code, year, more) => line({ from: file.years[0], to: file.years.at(-1), year, lines: [{ runs: runs(file, code) }, ...(file.world ? [{ look: 'world', runs: runs({ years: file.years, values: { W: file.world } }, 'W') }] : [])], ...more });

/** Things that cannot be joined by a line, each one a dot at its year; each line of the grid is a thousand times the one below it. items: [{ id, name, year, value }], one: the id of the marked dot. clear: free space at the left, when the first dots would cover the names of the grid. go: a click on a dot. Returns the chart and the line of text under it; pick(id) of the chart marks another dot. */
export function dots({ items, one, go, short, marks, what = 'speeds', clear = 0 }) {
  const W = 320, H = 150, L = 6, R = 314, Y0 = 126, Y1 = 17, g = Math.log10, [a, z] = [Math.min, Math.max].map(m => m(...items.map(i => i.year))), lo = Math.floor(g(Math.min(...items.map(i => i.value)))), hi = Math.ceil(g(Math.max(...items.map(i => i.value)))), x = y => L + clear + (y - a) / (z - a || 1) * (R - L - clear), y = v => Y0 - (g(v) - lo) / (hi - lo || 1) * (Y0 - Y1);
  const [svg, add] = sheet(W, H, `${items.length} ${what} from ${a} to ${z}, from ${short(10 ** lo)} to ${short(10 ** hi)}`, 'line-chart dots'), out = el('p', null, { className: 'when read' }), find = id => items.find(i => i.id === id); let mine = find(one);
  for (const m of marks) if (g(m) >= lo && g(m) <= hi) { add('line', { class: 'grid', x1: L, x2: R, y1: y(m), y2: y(m) }); add('text', { x: L, y: y(m) - 3 }, short(m)); }
  add('line', { class: 'base', x1: L, x2: R, y1: Y0, y2: Y0 }); add('text', { x: L + clear, y: H - 8 }, a); add('text', { x: R, y: H - 8, 'text-anchor': 'end' }, z); for (const i of items) add('circle', { class: 'dot', cx: x(i.year), cy: y(i.value), r: 3 });
  const at = add('circle', { class: 'at', r: 5 }), says = add('text', { class: 'now' }), near = e => { const b = svg.getBoundingClientRect(), u = (e.clientX - b.left) / b.width * W, v = (e.clientY - b.top) / b.height * H, far = i => (x(i.year) - u) ** 2 + (y(i.value) - v) ** 2; return items.reduce((p, q) => (far(q) < far(p) ? q : p)); };
  const show = i => { at.style.display = i ? '' : 'none'; if (i) { at.setAttribute('cx', x(i.year)); at.setAttribute('cy', y(i.value)); const right = x(i.year) > W * .55; says.setAttribute('x', x(i.year) + (right ? -9 : 9)); says.setAttribute('y', y(i.value) + 4); says.setAttribute('text-anchor', right ? 'end' : 'start'); } says.textContent = i ? i.name : ''; out.classList.toggle('on', !!i); out.textContent = i ? `${i.name}, ${i.year}: ${short(i.value)}` : 'Point at a dot to see what it is.'; }; show(mine);
  svg.onpointermove = e => show(near(e)); svg.onpointerleave = () => show(mine); if (go) svg.onclick = e => { const i = near(e); if (i !== mine) go(i.id); }; svg.pick = id => { mine = find(id); show(mine); }; return [svg, out];
}

/** The radio spectrum as a narrow strip, with the place of one radio. cells: [{ x, w, k }] from 0 to 1 with the class of each; marks: [[x, text]]; at: the place of the radio. */
export function strip({ cells, marks, at, label }) {
  const W = 320, H = 48, L = 4, R = 316, x = v => L + v * (R - L), [svg, add] = sheet(W, H, label, 'line-chart strip');
  for (const c of cells) add('rect', { x: x(c.x), y: 14, width: Math.max(.6, c.w * (R - L)), height: 16, style: `fill:var(--heat-${c.k || 'none'})` }); add('rect', { x: L, y: 14, width: R - L, height: 16, style: 'fill:none;stroke:currentColor' });
  for (const [v, t] of marks) { add('line', { class: 'base', x1: x(v), x2: x(v), y1: 30, y2: 34 }); add('text', { x: x(v), y: H - 2, 'text-anchor': v > .97 ? 'end' : 'middle' }, t); }
  add('path', { d: `M${x(at) - 6} 2h12l-6 9z`, style: 'fill:currentColor' }); add('line', { x1: x(at), x2: x(at), y1: 10, y2: 30, style: 'stroke:currentColor;stroke-width:2' }); return svg;
}

/** A folded table. head: the names of the columns; rows: lists of texts or nodes; the first cell of a row is its name. mark: the row to light up; pick(k) lights up another one. */
export function table(title, head, rows, mark = -1) {
  const box = el('details', null, { className: 'figures' }), wrap = el('div', null, { className: 'wide', tabIndex: 0 }), t = el('table'), top = el('tr'), body = el('tbody'), h = el('thead'); box.append(el('summary', title), wrap); wrap.setAttribute('role', 'region'); wrap.setAttribute('aria-label', title); wrap.append(t);
  top.append(...head.map((n, i) => el('th', n, { scope: 'col', className: i && rows.some(r => String(r[i] ?? '').length >= 18) ? 'long' : '' }))); h.append(top); t.append(h, body); rows.forEach((r, k) => { const tr = el('tr', null, k === mark ? { className: 'mark' } : {}); r.forEach((c, i) => { const e = el(i ? 'td' : 'th', null, i ? { className: String(c ?? '').length < 18 ? 'short' : 'long' } : { scope: 'row' }); e.append(c ?? '\u2013'); tr.append(e); }); body.append(tr); }); let marked = mark; const see = () => { const r = body.rows[marked]; if (r && box.open && (r.offsetTop < wrap.scrollTop + h.offsetHeight || r.offsetTop + r.offsetHeight > wrap.scrollTop + wrap.clientHeight)) wrap.scrollTop = r.offsetTop - wrap.clientHeight / 2; };
  box.pick = k => { marked = k; [...body.rows].forEach((r, i) => r.classList.toggle('mark', i === k)); see(); }; box.addEventListener('toggle', see); return box;
}

/** How much is new in each decade, as bars. items: [{ from, n }]. year: its bar stands out, and pick(year) marks another one. go: a click opens a decade. */
export function bars({ items, year, go }) {
  const W = 320, H = 62, Y0 = 46, w = W / items.length, max = Math.max(...items.map(i => i.n)), [svg, add] = sheet(W, H, `New in each decade, from ${items.map(i => `${i.name ?? `${i.from}s`}: ${i.n}`).join(', ')}`, 'line-chart bars');
  const all = items.map((i, k) => { const h = i.n ? Math.max(1.5, i.n / max * (Y0 - 17) /* room for the number of the chosen one */) : 0; return [i, add('rect', { x: k * w + 1, y: Y0 - h, width: w - 2, height: h }), add('text', { class: 'now', x: Math.min(W - 8, Math.max(8, k * w + w / 2)), y: Y0 - h - 3, 'text-anchor': 'middle' }, i.n)]; });
  svg.pick = y => { for (const [i, bar, n] of all) { const on = y >= i.from && y < i.from + 10; bar.setAttribute('class', on ? 'at' : 'bar'); n.style.display = on ? '' : 'none'; } }; svg.pick(year);
  add('line', { class: 'base', x1: 0, x2: W, y1: Y0, y2: Y0 }); for (const i of items) if (i.from % 50 === 0) add('text', { x: items.indexOf(i) * w, y: H - 3 }, i.from);
  svg.onclick = e => { const b = svg.getBoundingClientRect(); go(items[Math.min(items.length - 1, Math.max(0, Math.floor((e.clientX - b.left) / b.width * items.length)))].from); }; return svg;
}
