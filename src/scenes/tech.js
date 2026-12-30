// All technologies. Wide: a walk through seven ages, one plinth for each technology. Deep: one technology in the middle and
// its relations around it: before it and after it on one line, what uses it above, what it uses below, instead of it behind, and its signal path.
import { bars, cut, dots, line, table } from '../core/plot.js';
import { of, race, said, top } from '../core/adopt.js';
import { decades, happenings, near, stage, turns } from '../core/years.js';
import { crown } from '../core/seams.js';
import { lift } from '../core/clear.js';
import { library, years, plan, PX, GAP, GROUPS } from '../core/tech.js';
import { MEDIA, medium } from '../core/media.js';
import { letter, letterable, wrap } from '../graph/letters.js';
import { sample } from '../parts/signals.js';
import { models } from '../parts/tech/index.js';
import { AGES } from '../styles/ages.js';
import { APART, NET, inner } from '../core/doors.js';
import { machineOf } from '../parts/index.js';
import { waysOf } from '../core/ways.js';
import { hasPlaces } from '../core/where.js';
import { inside } from '../core/callouts.js';
const PZ = 2.45, PAD = 1.42, RIM = .11, SKEW = .55 /* each row in front stands a little to the right, so that a tall machine does not hide the name behind it */, el = (tag, text, attrs = {}) => { const e = document.createElement(tag); if (text != null) e.textContent = text; for (const [k, v] of Object.entries(attrs)) if (v != null) (k in e ? (e[k] = v) : e.setAttribute(k, v)); return e; };
const SIDES = [['earlier', 'Before it'], ['later', 'After it'], ['madeOf', 'Uses'], ['usedBy', 'Used by'], ['instead', 'Instead of it']];
const note = x => `${AGES[x.generation - 1].name}, ${years(x)}. ${x.quirks[0]?.text || x.what}`;

/** Strokes of a name on the ground in front of a plinth, as large as the space allows. y: ground, z: front edge of the plinth. */
const shapes = new Map(), sized = text => { if (!shapes.has(text)) { let best; for (const max of [30, 18, 14, 11, 8]) { const t = wrap(text, max), a = letter(t, 1), k = Math.min(.19, (PX - .12) / a.width, .82 / a.height); if (!best || k > best.k * 1.05) best = { k, t }; } shapes.set(text, letter(best.t, best.k)); } return shapes.get(text); };
const name = (x, cx, y, z) => { if (!letterable(x.name)) return []; const t = sized(x.name); return t.strokes.map(s => s.map(([a, b]) => [cx - t.width / 2 + a, y, z + .12 + t.height - b])); };
/** Lettering takes the ink of the style that paints the ground under it. */
const inkOf = (eng, era) => { const s = eng.style?.ages?.[era] || eng.style; return s?.letters || s?.css.ink || '#000'; };

/** An amount of bits or bytes: 3.2 GB/s. */
export const amount = (v, unit) => { if (unit === 'bit/s') return rate(v); const i = Math.min(4, Math.floor(Math.log10(v) / 3)); return `${+(v / 1000 ** i).toPrecision(3)} ${['', 'k', 'M', 'G', 'T'][i]}${unit}`; };
/** The versions of one technology: what each one brought and, where the numbers count the same thing, how they grew. */
function generations(f, id, refs, { go, link, open }) {
  const say = v => amount(v, f.unit), own = f.items.findLast(i => i.tech === id) || f.items.at(-1), visit = to => { const t = f.items.find(i => i.name === to).tech; if (t && t !== id) open({ scene: 'tech', arg: t }); };
  const from = [...new Set(f.items.map(i => i.ref))], source = i => link(refs[i].publisher, refs[i]), what = i => { if (from.length < 2) return `${i.new}.`; const s = el('span', `${i.new}. `); s.append(source(i.ref)); return s; }, end = el('p', f.counts ? `${f.counts}. `.replace(/\.\. $/, '. ') : 'Source: ', { className: 'when' }), rows = f.items.map(i => [i.tech && i.tech !== id ? go(i.name, { scene: 'tech', arg: i.tech }) : i.name, i.year, ...(f.unit ? [say(i.value)] : []), what(i)]), t = table(`All ${f.items.length} versions`, ['Version', 'Year', ...(f.unit ? [f.unit === 'B' ? 'Holds' : 'Speed'] : []), 'What was new'], rows, f.unit ? f.items.indexOf(own) : -1); t.open = true; t.classList.add('versions'); if (from.length < 2) end.append(source(from[0]));
  const tens = f.unit && Math.log10(f.items.at(-1).value / f.items[0].value) > 3 ? 3 : 1; // a line of the grid for each thousand, or for each ten when the values are close together
  return [el('p', f.what), ...(f.unit ? dots({ items: f.items.map(i => ({ id: i.name, name: i.name, year: i.year, value: i.value })), one: own.name, go: visit, short: say, marks: Array.from({ length: 16 }, (_, k) => 10 ** (k * tens)), what: 'versions' }) : []), t, ...(f.counts || from.length < 2 ? [end] : [])];
}

/** How far one technology spread: a line over the years for each count, the same numbers as a table, and beside the lines of the United States how fast the others went. */
function adoption(file, id, { go, link }) {
  const own = of(file, id); if (!own.length) return []; const short = i => i.title.replace(/ in the United States$/, ''), door = i => (i.shows.includes(id) ? short(i) : go(short(i), { scene: 'tech', arg: i.shows[0] }));
  return [el('h3', 'How it spread'), ...own.flatMap(i => {
    const near = (i.near || []).map(n => file.items.find(x => x.id === n)), all = [i, ...near], years = all.flatMap(x => x.points.map(p => p[0])), tell = v => said(v, i.unit), end = el('p', `${i.counts}. `, { className: 'when' });
    const out = [el('p', i.title, { className: 'count' }), line({ from: Math.min(...years), to: Math.max(...years), lines: all.map((x, k) => ({ look: k ? 'world' : 'own', runs: cut([x.points], x.cuts) })), short: tell, full: i.unit === '%' && top(all) === 100 ? 100 : 0 }), end]; end.append(link(file.refs[i.ref].publisher, file.refs[i.ref]));
    if (near.length) { const p = el('p', 'The thin lines: ', { className: 'when' }); near.forEach((n, k) => p.append(k ? ', ' : '', go(n.title.match(/\dG/)[0], { scene: 'tech', arg: n.shows[0] }))); out.push(p); }
    out.push(table('The same numbers as a table', ['Year', i.unit === '%' ? 'Share' : i.unit[0].toUpperCase() + i.unit.slice(1)], [...i.points].reverse().map(([y, v]) => [y, tell(v)])));
    const r = i.id.startsWith('us-') ? race(file) : [], mine = r.findIndex(x => x.i === i); if (mine >= 0) { const t = table('From 10% to 50% in the United States', ['Technology', 'Took', 'From', 'To'], r.map(x => [door(x.i), `${x.years} years`, x.from, x.to]), mine); t.open = true; out.push(t); } return out;
  })];
}

/** The page beside a deep drawing. */
function panel(x, { open, close, ways, fast, ages, spread }) {
  const box = el('section', null, { id: 'part-panel' }), add = (...n) => box.append(...n.filter(Boolean)), link = (t, r) => r && el('a', t, { href: /^https?:/.test(r.url) ? r.url : null, target: '_blank', rel: 'noopener', title: r.title }), go = (t, to) => { const b = el('button', t, { type: 'button' }); b.onclick = () => open(to); return b; };
  const shut = el('button', 'All', { type: 'button', className: 'close' }); shut.onclick = close; add(shut, el('h2', x.name), el('p', `${AGES[x.generation - 1].name}, ${years(x)}`, { className: 'when' }), el('p', x.what));
  if (x.quirks.length) { const ul = el('ul', null, { className: 'quirks' }); for (const q of x.quirks) { const li = el('li', `${q.text} `); li.append(link(q.ref?.publisher || 'source', q.ref) || ''); ul.append(li); } add(el('h3', 'Good to know'), ul); }
  add(el('h3', 'How it works'), el('p', x.how));
  const n = new Intl.NumberFormat('en', { maximumSignificantDigits: 4 }), row = (k, v) => { const li = el('li', `${k}: `); li.append(el('b', v)); return li; }, ul = el('ul'), s = x.specs || {};
  if (s.bitrate) ul.append(row('Speed', `${rate(s.bitrate.value)}`), el('li', `${s.bitrate.counts}, ${s.bitrate.year}`, { className: 'when' })); if (s.speedOfLight) ul.append(row('Signal speed', `${+(s.speedOfLight * 100).toFixed(1)}% of light speed`)); if (s.hopKm) ul.append(row('One hop', `${n.format(s.hopKm)} km`)); for (const o of s.other || []) ul.append(row(o.name, `${typeof o.value === 'number' ? n.format(o.value) : o.value} ${o.unit || ''}`)); if (ul.childNodes.length) add(el('h3', 'Numbers'), ul);
  if (s.bitrate?.value) { const all = fast.map(t => ({ id: t.id, name: t.name, year: t.specs.bitrate.year, value: t.specs.bitrate.value })), visit = id => open({ scene: 'tech', arg: id }), rows = [...fast].sort((a, b) => b.specs.bitrate.value - a.specs.bitrate.value); add(el('h3', 'Speed beside the others'), ...dots({ items: all, one: x.id, go: visit, short: rate, marks: [1, 1e3, 1e6, 1e9, 1e12, 1e15] }), table(`All ${fast.length} speeds`, ['Technology', 'Speed', 'Year', 'What it counts'], rows.map(t => [go(t.name, { scene: 'tech', arg: t.id }), rate(t.specs.bitrate.value), t.specs.bitrate.year, t.specs.bitrate.counts]), rows.indexOf(x)), el('p', 'Each speed counts something else, so read the last column before you compare two of them.', { className: 'when' })); }
  add(...adoption(spread, x.id, { go, link })); for (const f of ages.families.filter(f => f.shows.includes(x.id))) add(el('h3', `Generations of ${f.name}`), ...generations(f, x.id, ages.refs, { go, link, open }));
  if (APART[x.id]) add(go(`Take apart: ${machineOf(APART[x.id]).name}`, { scene: 'assembly', arg: APART[x.id] })); add(...waysOf(ways.tech[x.id], open));
  const where = [hasPlaces(`tech-${x.id}`, x, ways) && go('Where is it?', { scene: 'world', arg: `tech-${x.id}` }), NET[x.id] && go('See its network on the globe', { scene: 'world', arg: `net-${NET[x.id]}` })].filter(Boolean), sites = el('ul'); for (const p of x.places || []) sites.append(el('li', `${p.name}: ${p.why}`)); if (where.length || sites.childNodes.length) add(el('h3', 'Places'), ...where, sites.childNodes.length && sites);
  for (const [k, t] of SIDES) if (x.rel[k].length) { const ul = el('ul'); for (const y of x.rel[k]) { const li = el('li'); li.append(go(y.name, { scene: 'tech', arg: y.id }), ` ${y.from}`); ul.append(li); } add(el('h3', t), ul); }
  return box;
}
/** The years of the page with all technologies: a slider that shows what was there in one year. What came later is not there yet, and what is gone leaves its empty sheet. The right end of the slider shows all. */
function overYears({ all, ages, eng, refresh, open, setArg, start }) {
  const stops = turns(all), decade = decades(happenings({ techs: all, hubs: [], cables: [], networks: [] })), END = stops.length, range = el('input', null, { type: 'range', min: 0, max: END, step: 1, value: END, 'aria-label': 'Year of the technologies' }), out = el('output', 'All'), play = el('button', 'Play', { type: 'button', className: 'play' }), slot = el('div', null, { className: 'picks years through' }), label = el('label'), chart = el('div'), news = el('p', null, { className: 'news', id: 'legend' });
  let year = null, timer = 0, fresh = []; label.append(range, out); slot.append(label, play, chart);
  const link = x => el('button', x.name, { type: 'button', className: 'line', onclick: () => open({ scene: 'tech', arg: x.id }) }), group = (title, list) => (list.length ? [el('b', `${title}: `), ...list.flatMap((x, i) => (i ? [', ', link(x)] : [link(x)])), '. '] : []);
  /** quiet: the page is not on the screen yet. */
  const show = (y, quiet) => {
    year = y; fresh = []; for (const a of ages) { for (const o of a.own) { const s = y ? stage(o.x, y) : 'use'; o.t.visible = s !== 'later'; o.model.visible = s !== 'gone'; if (y && o.x.from === y) fresh.push(o.t); } const here = a.own.filter(o => o.t.visible); a.g.visible = !!here.length; a.lettering.set(here.flatMap(o => o.w)); a.dashed.set(here.filter(o => !y || !o.model.visible).flatMap(o => o.e)); }
    range.value = y ? stops.indexOf(y) : END; out.textContent = y || 'All'; range.setAttribute('aria-valuetext', y ? String(y) : 'All years'); chart.replaceChildren(bars({ items: decade, year: y || 0, go: d => { stop(); show(near(stops, stops.find(s => s >= d) ?? d)); } }));
    news.replaceChildren(...(y ? [...group('New', all.filter(x => x.from === y)), ...group('Last year of use', all.filter(x => x.to === y)), `${all.filter(x => stage(x, y) === 'use').length} in use. Empty sheet: no longer in use.`] : ['Solid block: still in use. Flat sheet with a dashed edge: retired. Colored rim: it has a machine that comes apart or a packet header.'])); if (quiet) return; setArg(y ? `year-${y}` : ''); lit(); refresh(); eng.touch();
  };
  const lit = () => eng.highlight(fresh.length ? fresh : null), stop = () => { clearTimeout(timer); timer = 0; play.textContent = 'Play'; }, next = () => { timer = 0; if (!slot.isConnected) return; const i = year ? stops.indexOf(year) + 1 : 0; if (i >= END) { stop(); return show(null); } show(stops[i]); timer = setTimeout(next, 900); };
  play.onclick = () => { if (timer) return stop(); play.textContent = 'Pause'; next(); }; let ask = 0; range.oninput = () => { stop(); out.textContent = stops[+range.value] ?? 'All'; cancelAnimationFrame(ask); ask = requestAnimationFrame(() => show(stops[+range.value] ?? null)); };
  show(start ? near(stops, start) : null, true); return { panel: [slot, news], lit, get on() { return !!year; } };
}
const rate = b => { const i = Math.max(0, Math.min(5, Math.floor(Math.log10(b) / 3))); return `${+(b / 1000 ** i).toPrecision(3)} ${['bit/s', 'kbit/s', 'Mbit/s', 'Gbit/s', 'Tbit/s', 'Pbit/s'][i]}`; };

export default {
  async build(app) {
    const { kit, eng, data, side, arg, open, refresh, still, setArg } = app, phone = eng.w <= 620, ISO = Math.acos(1 / Math.sqrt(3)), { T, box, at, group, turn, extrude, Links, weld } = kit, [lib, make, ways, ages, spread] = await Promise.all([library(data), models(), data('ways').catch(() => ({ tech: {} })), data('generations').catch(() => ({ families: [], refs: [] })), arg ? data('adoption').catch(() => ({ items: [], refs: [] })) : null]), all = [...lib.values()].sort((a, b) => a.from - b.from), fast = all.filter(x => x.specs?.bitrate?.value), root = new T.Group();
    const find = el('input', null, { type: 'search', placeholder: `Find one of ${all.length} technologies`, 'aria-label': 'Find a technology' }), names = el('datalist', null, { id: 'tech-names' }); names.append(...all.map(x => el('option', null, { value: x.name }))); find.setAttribute('list', 'tech-names'); find.onchange = () => { const v = find.value.trim().toLowerCase(), x = v && (all.find(x => x.name.toLowerCase() === v) || all.find(x => x.name.toLowerCase().includes(v))); if (x) open({ scene: 'tech', arg: x.id }); };
    const dice = el('button', 'Surprise me', { type: 'button', className: 'line' }); dice.onclick = () => open({ scene: 'tech', arg: all[Math.floor(Math.random() * all.length)].id }); const bar = el('div', null, { className: 'find' }); bar.append(find, names, dice); side.append(bar);
    const brim = x => (inner(x.id) ? RIM : 0);
    /** The sign of a technology that comes apart or has a packet header: a rim in the signal color around its base. */
    const rim = era => { const w = PAD + 2 * RIM, ink = m => Object.defineProperty(m, 'userData', { value: { tone: .85, cast: false, get accent() { const s = eng.style?.ages?.[era] || eng.style; return s?.id === 'flyer' ? 1 : 4; } } }) /* 4 stands out on a dark plate, and Flat has its orange in 1 */, sq = v => [[-v, -v], [v, -v], [v, v], [-v, v]]; return at(turn(ink(extrude(sq(w / 2), .1, {}, [sq(PAD / 2)])), Math.PI / 2), 0, .05, 0); /* one piece: two pieces would show a line where they meet */ };
    /** One technology on its plinth. A technology that is still in use stands on a solid block; a retired one on a flat sheet with a dashed edge. */
    const models_ = [], down = (on, az) => { for (const m of models_) kit.lie(m, on, PAD * .84, az); }, tile = (x, k = 1, enter = true) => { const live = !x.to, h = live ? .16 : .03, g = group(box(PAD, h, PAD, { tone: live ? .85 : .6, cast: live })); let m; try { m = make[x.id]?.(kit); } catch (e) { console.error(`${x.id}: ${e.message}`); } g.add(at(m ??= box(.7, .5, .7, { tone: .7 }), 0, h, 0)); models_.push(m); if (inner(x.id)) g.add(rim(x.generation)); g.scale.setScalar(k); g.userData = { era: x.generation, tech: x, part: { name: x.name, note: note(x), ...(enter && { enter: { scene: 'tech', arg: x.id } }) } }; return g; };
    /** Names fade out when they are too small to read. */
    const ink = era => ({ get color() { return inkOf(eng, era); }, get alpha() { return Math.max(0, Math.min(1, (eng.pxW * .17 - 4.5) / 1.5)); }, hidden: 0, get width() { return eng.style?.roles.letter?.width || 1.15; } });
    const edge = (cx, y, cz, wide = 0) => { const q = PAD / 2 + wide + .03; return [[-q, -q], [q, -q], [q, q], [-q, q], [-q, -q]].map(([a, b]) => [cx + a, y, cz + b]); };
    const one = lib.get(arg); return one ? deep(one) : wide();

    async function wide() { // time runs to the upper right, and each age is one step higher
      const ages = [], lanes = GROUPS.map(g => g[0]), STEP = .5; let z0 = 0;
      bar.classList.add('row');
      for (const a of AGES) {
        await new Promise(r => setTimeout(r)); /* the page that is still open goes on between two ages */ const here = all.filter(x => x.generation === a.era), by = lanes.map(l => here.filter(x => x.group === l)), { W, rows, lanes: spans } = plan(by.map(l => l.length)), WIDE = W + 2, d = rows * PZ + .4, y = (a.era - 1) * STEP, g = at(new T.Group(), 0, y, z0 - d / 2), words = [], dashes = [];
        g.userData.era = a.era; const floor = at(box(WIDE, .5 + y, d, { tone: .95, cast: false }), 0, -.5 - y, 0); floor.userData.label = { name: a.name, note: `${a.years}. ${here.length} technologies. Drawn as a ${a.look}. Click to come closer.`, age: a.era - 1 }; g.add(floor);
        const own = []; by.forEach((list, l) => list.forEach((x, i) => { const { n: N, x: left } = spans[l], cx = left + GAP / 2 + (i % N + .5) * PX + ((rows - 1) / 2 - Math.floor(i / N)) * SKEW, cz = d / 2 - .2 - Math.floor(i / N) * PZ - (PZ - PAD / 2); const t = tile(x), w = name(x, cx, .01, cz + PAD / 2 + brim(x) / 2), e = x.to ? [edge(cx, .01, cz, brim(x))] : []; g.add(at(t, cx, 0, cz)); words.push(...w); dashes.push(...e); own.push({ x, t, model: t.children[1], w, e }); }));
        const lettering = new Links(words, 'letter', ink(a.era)), dashed = new Links(dashes, 'assembly', { get color() { return inkOf(eng, a.era); }, hidden: 0 }); g.add(lettering, dashed); root.add(g); ages.push({ a, g, d, W, WIDE, spans, n: here.length, own, lettering, dashed }); z0 -= d + .5;
      }
      root.position.z = -z0 / 2; let near = -1; const names = []; for (const { g } of ages) for (const t of g.children) if (t.userData.tech) { const { x, z } = t.position, h = z + PAD / 2 + .12, y = g.position.y + .01, k = g.position.z - z0 / 2, w = PX / 2 - .06; names.push({ t, shape: [[-w, h], [w, h], [w, h + .82], [-w, h + .82]].map(([u, v]) => new T.Vector3(x + u, y, k + v)) }); } const spot = i => new T.Vector3(0, ages[i].g.position.y, ages[i].g.position.z - z0 / 2);
      const high = i => Math.max(12, (ages[i].d + ages[i].W) * .5), focus = i => { near = i; eng.fly({ target: spot(i), zoom: eng.view.height / high(i) }, still ? 0 : 800).then(refresh); };
      const whole = kit.framing(ages.map(({ g, d, WIDE }) => new T.Box3(new T.Vector3(-WIDE / 2, g.position.y - .5, g.position.z - z0 / 2 - d / 2), new T.Vector3(WIDE / 2, g.position.y + 1.4, g.position.z - z0 / 2 + d / 2))), Math.PI / 4, ISO, [phone ? .5 : 6.5, .6, .4]);
      const c = { root, plan: down, title: 'Technologies', caption: `${all.length} technologies in seven ages. Each age is drawn in the technique of its own time.`, radius: 60, view: whole, home() { near = -1; c.view = whole; refresh(); }, shown: () => years_.lit(),
        act(o) { const i = o.userData.label?.age; return i == null ? undefined : () => focus(i); },
        /** A name on the ground belongs to the machine behind it. */
        find(x, y, o) { if (o?.userData.label?.age == null || eng.pxW * .17 < 4.5) return null; const n = names.find(n => n.t.visible && inside(eng, n.shape, x, y)); return n && { ...n.t.userData.part, node: n.t }; },
        /** On a phone the steps fill the picture. There the name of an age stands on the right end of its step, and no line leads to it. */
        signs: () => (phone ? ages.filter(({ g }) => g.visible).map(({ a, d, WIDE }) => ({ text: `${a.era} ${a.name}`, bare: true, one: true, at: () => spot(a.era - 1).add(new T.Vector3(WIDE / 2 + .01, -.08, 0)), right: new T.Vector3(0, 0, -1), down: new T.Vector3(0, -1, 0), w: d - .5, h: 1.2, big: a.era > 1 ? 1 : .5 })) : []),
        callouts: () => [...ages.map(({ a, d, n, WIDE, own }, i) => ({ n: i + 1, text: a.name, sub: years_.on ? `${own.filter(o => o.model.visible && o.t.visible).length} in use` : `${a.years}, ${n} technologies`, note: `${a.years}, ${n} technologies. Click to come closer.`, act: near === i ? undefined : () => focus(i), dir: .7, at: () => (phone ? null : spot(i).add(new T.Vector3(WIDE / 2, -.2, d / 2 - 1))), over: ages[i].g, also: () => (phone ? [] : [[1, -1], [-1, 1], [-1, -1]]).map(([u, v]) => spot(i).add(new T.Vector3(u * WIDE / 2, -.2, v * (d / 2 - 1)))) })).filter((_, i) => ages[i].g.visible), ...(near < 1 ? GROUPS.map(([, t], l) => ({ text: t, row: 'groups', dir: 2, at: () => { const back = Math.cos(eng.ctl.getAzimuthalAngle()) < 0, k = back ? ages.findLastIndex(a => a.g.visible) : 0; return spot(k).add(new T.Vector3(ages[k].spans[l].x + ages[k].spans[l].w / 2, -.2, (back ? -1 : 1) * ages[k].d / 2)); } })) : [])] };
      const years_ = overYears({ all, ages, eng, refresh, open, setArg, start: +(/^year-(\d{4})$/.exec(arg)?.[1] || 0) }); side.append(...years_.panel);
      const from = +(/^age-([1-7])$/.exec(arg)?.[1] || 0) - 1; if (from >= 0) { near = from; c.view = { target: spot(from).toArray(), height: high(from), aspect: whole.aspect }; } return c; // one age, for a visitor who comes from its name
    }

    function deep(x) { // each relation is one row with the names in front, so nothing hides a name; before, now and after stand on one line of time
      const WIDE_X = 2, signs = [], MAX = phone ? 3 : 4, D = 3, HALF = 1.95, lines = { flow: new Links([], 'fibre', { hidden: .3 }), dash: new Links([], 'assembly', { hidden: 0 }) }, hero = tile(x, 2.3, false), step = at(box(2 * HALF, .3, 2 * HALF, { tone: .9 }), 0, -.3, 0); step.userData.era = x.generation; const apart = inner(x.id); if (apart) { hero.userData.part.enter = apart; step.userData.part = hero.userData.part; } /* the machine in the middle opens its assembly or its header */ for (const q of [step, hero]) q.traverse(m => { if (m.isMesh && !m.isLinks) m.userData.cast = false; }); /* no shadow on the names below */ root.add(step, hero, lines.flow, lines.dash);
      const body = new T.Box3().setFromObject(hero).union(new T.Box3().setFromObject(step)), tall = body.max.y, peak = Math.max(...[[0, 0], [.14, 0], [-.14, 0], [0, .14], [0, -.14]].map(([u, v]) => crown(hero, u, v))) /* the line from above ends on the object, not beside its highest part */, parts = {}, m = MEDIA[x.medium], wire = m && medium([], x.medium, { hidden: .3 }), end = m && at(box(1.5, .16, 1.5, { tone: .97, cast: false }), 0, -.16, 0); if (m) { end.add(at(sample(kit, x.medium), 0, .16, 0)); end.userData.part = { name: m.name || 'Signal path', note: m.says, enter: { scene: 'links' } }; root.add(wire, end); }
      for (const [k, title] of SIDES) {
        const full = x.rel[k], list = k === 'earlier' ? full.slice(-MAX) : full.slice(0, MAX); if (!list.length) continue; const w = list.length * WIDE_X + .3, g = new T.Group(), cz = -D / 2 + PAD / 2 + .15; g.add(at(box(w, .16, D, { tone: .97, cast: false }), 0, -.16, 0)); // a lit block under the row
        list.forEach((y, i) => { const cx = (i + .5 - list.length / 2) * WIDE_X; g.add(at(tile(y), cx, 0, cz)); signs.push({ text: y.name, enter: { scene: 'tech', arg: y.id }, at: () => g.position.clone().add(new T.Vector3(cx, .01, cz + PAD / 2 + .1 + brim(y) / 2)), right: new T.Vector3(1, 0, 0), down: new T.Vector3(0, 0, 1), w: WIDE_X - .34 /* a clear gap, so that two names never read as one */, h: 1.12, big: .33 }); if (y.to) g.add(new Links([edge(cx, .01, cz, brim(y))], 'assembly', { hidden: 0 })); });
        if (k === 'usedBy') g.traverse(o => { if (o.isMesh && !o.isLinks) o.userData.cast = false; }); /* no shadow on the names of the rows below */ g.updateMatrixWorld(true); root.add(g); parts[k] = { size: new T.Box3().setFromObject(g), title, g, w, more: full.length - list.length };
      }
      const { earlier: a, later: b, madeOf: u, usedBy: v, instead: o } = parts, all = Object.values(parts);
      const c = {
        root, plan: down, title: x.name, caption: apart ? apart.scene === 'links' ? 'Click a neighbor, or open the packet header of the middle one.' : 'Click a neighbor, or take the middle one apart.' : 'Every neighbor is a door: click one to go there.', start: .5, radius: 40, clear: true, view: { target: [0, .6, 0], height: 19, aspect: 1.15 },
        explode(t) { const gap = .5 + 1.9 * t, flow = [], dash = [], back = HALF + gap + D / 2; // the rows are parallel; these distances keep them apart on the picture
          a?.g.position.set(-HALF - gap - a.w / 2, 0, 0); b?.g.position.set(HALF + gap + b.w / 2, 0, 0); o?.g.position.set(Math.max(1, o.w / 2 - 2.1), 0, -back); /* its first name stays clear of the machine in the middle */ const pol = (eng.content === c ? eng.style : app.style).pol ?? ISO, now = p => p.size.clone().translate(p.g.position); v?.g.position.set(0, 0, 0); v?.g.position.setY(lift(v.size, [a, b, o].filter(Boolean).map(now), Math.PI / 4, pol, lift(v.size, [body], Math.PI / 4, pol, tall, .5 + t))); // as near as the rows beside it allow
          u?.g.position.set(m ? Math.max(0, u.w / 2 - 1.4) : 0, -3.6 - 1.6 * t, 0); const plan = !!eng.flat, front = HALF + gap + D / 2;
          if (plan) { o?.g.position.set(o.w / 2 + .25, 0, -back); v?.g.position.set(-v.w / 2 - .25, 0, -back); u?.g.position.set(m ? u.w / 2 + 1 : 0, 0, front); } // from above nothing may stand over another thing: all rows lie on one floor
          if (a) flow.push([[-HALF - gap, -.08, 0], [-HALF, -.08, 0]]); if (b) flow.push([[HALF, -.08, 0], [HALF + gap, -.08, 0]]); if (o) dash.push([[1, -.08, -HALF], [1, -.08, -back + D / 2]]);
          if (plan) { if (v) dash.push([[-1, -.08, -HALF], [-1, -.08, -back + D / 2]]); if (u) dash.push([[m ? 1.4 : 0, -.08, HALF], [m ? 1.4 : 0, -.08, front - D / 2]]); } else if (v) dash.push([[0, peak, 0], [0, v.g.position.y - .16, 0]]); if (u && !plan) dash.push([[0, -.3, -1.27], [0, u.g.position.y, -1.27]]); // one line each, in the gap between the rows
          lines.flow.set(flow); lines.dash.set(dash); if (m) { wire.set([[[0, .25, HALF], [0, .25, HALF + gap + 2.4]]]); end.position.z = HALF + gap + 3.15; } Object.assign(c.view, kit.framing([body, ...all.map(now), ...(m ? [new T.Box3().setFromObject(end)] : [])], Math.PI / 4, pol, [phone ? .8 : 2.2, .5, .8])); if (eng.content === c) { const off = phone && !plan ? eng.ctl.target.clone().sub(eng.view.target) : new T.Vector3(); Object.assign(eng.view, c.view, { target: new T.Vector3(...c.view.target) }); eng.ctl.target.copy(eng.view.target).add(off); eng.place(eng.ctl.getAzimuthalAngle(), eng.ctl.getPolarAngle()); eng.fit(); } },
        signs: () => signs, main: () => { const { min: a, max: b } = new T.Box3().setFromObject(hero); return [a.x, b.x].flatMap(x => [a.y, b.y].flatMap(y => [a.z, b.z].map(z => new T.Vector3(x, y, z)))); }, // a phone keeps the middle one on the screen
        callouts: () => [{ text: x.name, sub: years(x), ...(apart && { enter: apart }), at: () => new T.Vector3(HALF, -.15, HALF), also: () => [new T.Vector3(HALF, -.15, .6), new T.Vector3(-.6, -.15, HALF), new T.Vector3(-HALF, -.15, HALF)] }, ...all.map((p, i) => { const q = phone ? .2 : 0, /* without names on the plates the dot stands on the plate */ on = (e, z = D / 2) => p.g.position.clone().add(new T.Vector3(e * (p.w / 2 - q), q ? .01 : -.08, z - Math.sign(z) * q)); return { n: i + 1, text: p.title, sub: p.more ? `and ${p.more} more in the list` : null, at: () => on(-1), also: () => [on(1), on(1, -D / 2), on(-1, -D / 2)] }; }), ...(m ? [{ n: all.length + 1, text: m.name || 'Signal path', enter: { scene: 'links' }, sub: m.sub || `${+(m.c * 100).toFixed(1)}% of light speed`, at: () => end.position.clone().add(new T.Vector3(.75, .08, .75)), also: () => [new T.Vector3(-.75, .08, .75).add(end.position), new T.Vector3(.75, .08, -.75).add(end.position)] }] : [])],
        credits: x.refs.map(r => ({ text: r.title, url: r.url, what: r.publisher })),
      };
      side.append(panel(x, { open, ways, fast, ages, spread, close: () => open({ scene: 'tech', arg: '' }) })); return c;
    }
  },
};
