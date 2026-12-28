// The heat maps of the globe: data/heat/. Each country is a raised plate; its class sets the height and the color of the plate.
// All plates are one mesh: a change of the year moves its points and draws nothing twice. No file of a map is loaded before a map is opened.
// The layer wraps the backbones over land, so that the globe asks one object about both.
import { CLASSES, MAPS, heatArg, likened, nth, runs, yearOf } from '../core/heat.js';
import { country } from '../core/plot.js';
import { unit } from '../core/routes.js';
import { el, link } from './hubs.js';
const RAD = Math.PI / 180, FULL = 2.45, EDGE = 4, INSIDE = 8, FOOT = .996, HEAT = 7; // FULL: the height of a view of the whole globe. EDGE, INSIDE: degrees; a longer border, or side of a triangle inside, is split, so that it follows the sphere
/** Distance of the top of a plate from the middle of the Earth, by class. */
const TOP = k => (k ? 1.006 + .014 * (k - 1) : 1.004), DOT = .5; // DOT: degrees, the radius of a round plate
export const isHeat = arg => !!heatArg(arg), menu = () => { const g = el('optgroup', null, { label: 'Heat maps, by country' }); for (const [id, name] of MAPS) g.append(el('option', name, { value: `heat-${id}` })); return g; };
const n0 = new Intl.NumberFormat('en', { maximumFractionDigits: 4 });

/** The plates as flat lists. way: unit vectors, own: number of the country, top: 1 on the upper side. span: the points of each country, dot: where its round plate begins, wide: the size of its largest part in square degrees. */
function plates(T, list) {
  const way = [], nor = [], own = [], top = [], span = [], dots = [], dot = [], wide = [], put = (x, y, z, u, v, w, k, up) => { way.push(x, y, z); nor.push(u, v, w); own.push(k); top.push(up); };
  const wall = ([a, b, c], [d, e, f], k) => { let u = (e - b) * c - (f - c) * b, v = (f - c) * a - (d - a) * c, w = (d - a) * b - (e - b) * a; const l = Math.hypot(u, v, w) || 1; u /= l; v /= l; w /= l; put(a, b, c, u, v, w, k, 0); put(d, e, f, u, v, w, k, 0); put(d, e, f, u, v, w, k, 1); put(a, b, c, u, v, w, k, 0); put(d, e, f, u, v, w, k, 1); put(a, b, c, u, v, w, k, 1); };
  /** The longest side is cut in half until all sides are short. */
  const tri = (a, b, c, k, d = 0) => { const far = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2, ab = far(a, b), bc = far(b, c), ca = far(c, a); if (Math.max(ab, bc, ca) > INSIDE ** 2 && d < 24) { if (bc > ab && bc >= ca) return tri(b, c, a, k, d); if (ca > ab && ca > bc) return tri(c, a, b, k, d); const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; tri(a, m, c, k, d + 1); tri(m, b, c, k, d + 1); return; } for (const [lon, lat] of [a, b, c]) { const r = Math.cos(lat * RAD), x = r * Math.sin(lon * RAD), y = Math.sin(lat * RAD), z = r * Math.cos(lon * RAD); put(x, y, z, x, y, z, k, 1); } };
  /** A ring without its last point, which is the first one again; a long edge gets points between, the same for both neighbors. */
  const open = r => { const p = []; for (let i = 0; i + 3 < r.length; i += 2) { const [x, y, u, v] = [r[i], r[i + 1], r[i + 2], r[i + 3]], n = Math.ceil(Math.max(Math.abs(u - x), Math.abs(v - y)) / EDGE); for (let j = 0; j < n; j++) p.push([x + (u - x) * j / n, y + (v - y) * j / n]); } return p; }, size = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
  list.forEach((c, k) => {
    const from = own.length, shapes = []; for (const r of c.rings || []) { const p = open(r); if (size(p) > 0) shapes.push([p]); else shapes.at(-1)?.push(p); }
    for (const [out, ...holes] of shapes) {
      const all = [out, ...holes].flat(), vec = p => p.map(a => new T.Vector2(...a)); for (const f of T.ShapeUtils.triangulateShape(vec(out), holes.map(vec))) { const [a, b, q] = f.map(i => all[i]); if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) tri(a, b, q, k); else tri(a, q, b, k); }
      for (const p of [out, ...holes]) p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if ((Math.abs(a[0]) > 179.9 && a[0] === b[0]) || (a[1] < -89 && b[1] < -89)) return; /* the edge of the map is no border */ wall(unit(a[0], a[1]), unit(b[0], b[1]), k); });
    }
    wide.push(Math.max(0, ...shapes.map(([p]) => size(p) / 2)) * Math.cos(c.at[1] * RAD)); dot.push(own.length); if (c.small) { dots.push({ k, from: own.length }); for (let i = 0; i < 16 * 9; i++) put(0, 0, 0, 0, 0, 0, k, 0); } span.push([from, own.length]);
  });
  return { way: new Float32Array(way), nor: new Float32Array(nor), own: new Uint16Array(own), top: new Uint8Array(top), span, dots, dot, wide };
}

/** nets: the layer "Backbones over land". ground: the sea, the drawn land and its lakes. look: turn to a place. say: renew the line under the title. The rest as in backbones.js. */
export function heatmaps({ kit, eng, data, calls }, nets, { near, ground, look, changed, refresh, say }) {
  const { T } = kit, root = new T.Group(); root.add(nets.root); const sea = new T.Mesh(ground[0].geometry, null); Object.assign(sea.userData, { ...ground[0].userData, map: undefined }); sea.visible = false; root.add(sea); /* the drawn sea: the relief of the sea floor would disturb the colors in every style that does not show the photo */
  let on = false, want = '', fault = '', job = 0, index, file, conf, year = 0, now = null, list, codes, mesh = null, shape, one = null, seen = null, band = -1, grown = 0;
  const color = k => `var(--heat-${k || 'none'})`, full = v => { const [m, ...rest] = file.unit.split(' a '), t = m === 'US$' ? `US$${n0.format(v)}` : `${n0.format(v)} ${m}`; return rest.length ? `${t} a ${rest.join(' a ')}` : t; }, short = v => full(v).replace(/ a (month|year)$/, ''), name = c => list[codes.indexOf(c)].name, many = n => (n === 1 ? '1 country or territory' : `${n} countries and territories`), guess = (c, y) => !!file.estimated?.[c]?.includes(y), told = (c, y, v) => `${short(v)}${guess(c, y) ? ' (estimate)' : ''}`;
  const place = c => { const { at: [lon, lat] } = list[codes.indexOf(c)], v = new T.Vector3(...unit(lon, lat)); return v.multiplyScalar(TOP(now.of[c]?.class || 0) + .004); };

  // The globe.
  /** The plates take the place of the drawn land. */
  const bare = () => { const map = !!(on && mesh?.visible), drawn = map && eng.style?.map !== 'day'; if (live()) eng.u.uOpen.value = map ? Math.min(.85, .2 + .3 * Math.log2(Math.max(1, eng.cam.zoom))) : 0; /* close by, the shadow of the high plates would cover the sea between them */ if (sea.visible !== drawn || ground[1].visible === map) { ground[0].visible = !drawn; ground[1].visible = ground[2].visible = !map; sea.visible = drawn; eng.touch(); } };
  function build(file) {
    codes = Object.keys(file.countries); list = Object.values(file.countries); shape = plates(T, list); const n = shape.own.length, g = new T.BufferGeometry(), id = new Float32Array(n), put = (name, a, size) => g.setAttribute(name, new T.BufferAttribute(a, size)); for (let i = 0; i < n; i++) id[i] = shape.own[i] * 2 + shape.top[i]; // the wall and the top of a plate have their own number, so that every style draws the edge between them
    put('position', new Float32Array(n * 3), 3); put('normal', shape.nor, 3); put('aId', id, 1); put('aTone', new Float32Array(n), 1); mesh = kit.mesh(g, { kind: HEAT, tone: 0, plain: true, cast: false, era: 7, idSpan: list.length * 2, label: i => tell(codes[i >> 1]) }); mesh.frustumCulled = mesh.visible = false; root.add(mesh); grown = 0;
  }
  /** Put the points of all plates at the height of their class. Of two round plates in one place, such as Jersey and Guernsey, the higher value lies on top. */
  function raise() {
    const { position: p, normal, aTone: t, aId } = mesh.geometry.attributes, { way, own, top } = shape, z = eng.cam.zoom; if (Math.abs(Math.log(z / (grown || 1e-9))) > .12) { grown = z; round(aId.array, normal.array); normal.needsUpdate = aId.needsUpdate = true; }
    list.forEach((_, k) => { const v = now.of[codes[k]], c = v?.class || 0, r = TOP(c), lift = v ? .001 * (1 - v.rank / now.order.length) : 0; for (let [i, end] = shape.span[k]; i < end; i++) { const q = !top[i] ? FOOT : i < shape.dot[k] ? r : r + lift; p.array[i * 3] = way[i * 3] * q; p.array[i * 3 + 1] = way[i * 3 + 1] * q; p.array[i * 3 + 2] = way[i * 3 + 2] * q; t.array[i] = (top[i] ? c : c + 8) / 15; } }); p.needsUpdate = t.needsUpdate = true; eng.touch();
  }
  /** Small places have a round plate that keeps a useful size on the screen. It stands a little above the others of its class. */
  function round(id, nor) {
    const r = DOT * RAD * Math.max(1, 500 / Math.min(eng.w, eng.h)) * grown ** -.72, { way, top } = shape;
    for (const { k, from } of shape.dots) { const [lon, lat] = list[k].at, o = new T.Vector3(...unit(lon, lat)), a = new T.Vector3(0, 1, 0).cross(o).normalize(), b = new T.Vector3().crossVectors(o, a), rim = Array.from({ length: 17 }, (_, i) => { const w = i / 16 * 2 * Math.PI; return o.clone().addScaledVector(a, Math.cos(w) * r).addScaledVector(b, Math.sin(w) * r); }); let i = from; const put = (v, n, up) => { v.toArray(way, i * 3); if (up) way.set([way[i * 3] * 1.0015, way[i * 3 + 1] * 1.0015, way[i * 3 + 2] * 1.0015], i * 3); n.toArray(nor, i * 3); top[i] = up; id[i] = k * 2 + up; i++; };
      for (let s = 0; s < 16; s++) { const p = rim[s], q = rim[s + 1], n = p.clone().add(q).multiplyScalar(.5).sub(o).normalize(); for (const v of [o, p, q]) put(v, o, 1); for (const [v, up] of [[p, 0], [q, 0], [q, 1], [p, 0], [q, 1], [p, 1]]) put(v, n, up); } }
  }
  /** live: this globe is the page on the screen, and not one that is still on its way. mark: outline the chosen country and the one under the pointer, or light up one class. */
  const live = () => eng.root && eng.root === root.parent, mark = () => { if (!live()) return; const base = eng.names.find(n => n[2] === mesh)?.[0], hot = base == null ? [] : [...new Set([one, seen])].filter(Boolean).map(c => { const i = base + codes.indexOf(c) * 2 + 1; return [i, i + 2]; }); eng.glow(hot); eng.u.uRim.value = hot.length || band >= 0 ? 1.8 : 0; eng.u.uOnly.value = band; eng.touch(); };
  const light = k => { if (band !== k) { band = k; mark(); } };
  const tell = c => { if (!now) return { name: name(c), note: 'The data is loading.' }; if (!name(c)) return { name: 'No value', note: 'This area has no data of its own.' }; const v = now.of[c]; return { name: name(c), code: c, note: v ? `${full(v.value)} in ${year}${guess(c, year) ? ' (estimate)' : ''}. ${nth(v.rank)} of ${now.order.length}.` : `No value for ${year}.`, act: () => choose(c) }; };

  // The panel: the years and the classes, then the page about a country and the lists.
  const slot = el('div', null, { className: 'picks years heat' }), row = el('label'), range = el('input', null, { type: 'range', min: 0, step: 1, 'aria-label': 'Year of the map' }), out = el('output'), key = el('div', null, { className: 'steps-key', role: 'group' }), about = el('p', null, { className: 'note' }), box = el('div', null, { id: 'part-panel', className: 'parts nets heat' }); row.append(range, out); slot.append(row, key, about);
  let still = 0; range.oninput = () => { set(file.years[+range.value]); clearTimeout(still); still = setTimeout(() => { fresh = null; if (live()) changed(); }, 260); /* the labels move when the slider rests */ };
  const button = (text, f, a) => { const b = el('button', text, { type: 'button', ...a }); b.onclick = f; return b; }, para = (text, a) => el('p', text, a), more = (title, ...n) => { const d = el('details'), s = el('summary'); s.append(el('span', title)); d.append(s, ...n); return d; }, cite = r => link(file.refs[r].name.split(/[,;:] /)[0].replace(/^Adapted from | \([^)]*\)$/g, ''), file.refs[r].url), says = q => { const li = el('li', `${q.text} (`); li.append(cite(q.ref), ')'); return li; };
  const limits = k => { const l = conf.limits, u = v => n0.format(v), m = file.unit.replace(/ a .*/, ''), w = m === 'US$' ? ['US$', ''] : ['', ` ${m}`]; return !k ? 'No value' : k === 1 ? `Below ${w[0]}${u(l[0])}${w[1]}` : k === CLASSES ? `${w[0]}${u(l.at(-1))}${w[1]} or more` : `${w[0]}${u(l[k - 2])} to ${u(l[k - 1])}${w[1]}`; };
  let held = -1; const steps = Array.from({ length: CLASSES + 1 }, (_, k) => { const b = button(null, () => { held = held === k ? -1 : k; steps.forEach((s, i) => s.setAttribute('aria-pressed', i === held)); light(held); }, { className: 'step' }); b.append(el('small'), el('i')); b.lastChild.style.cssText = k ? `height:${7 + k * 4}px;background:${color(k)}` : ''; b.setAttribute('aria-pressed', false); b.onpointerenter = e => { if (e.pointerType !== 'touch') light(k); }; b.onpointerleave = () => light(held); b.onfocus = () => { if (b.matches(':focus-visible')) light(k); }; b.onblur = () => light(held); return b; }), marks = Array.from({ length: CLASSES - 1 }, () => el('span'));
  key.append(...steps, el('span', 'none'), ...marks);
  /** What changes with the year. */
  function set(y) {
    year = y; now = yearOf(file, conf.limits, y); range.value = file.years.indexOf(y); out.textContent = y; range.setAttribute('aria-valuetext', String(y)); const none = list.filter(c => !c.empty).length - now.order.length;
    steps.forEach((b, k) => { const n = k ? now.counts[k] : none; b.firstChild.textContent = n; b.title = `${limits(k)}: ${many(n)}`; b.setAttribute('aria-label', b.title); }); raise(); fill(); if (!live()) return; for (const i of calls.items) if (i.code) calls.reword(i, wording(i.code, i.was)); calls.list(); say();
  }
  /** The words of a label: its number is the rank, as in the lists. was: the first value of a country with a large change. */
  const wording = (c, was) => { const v = now.of[c], t = v && told(c, year, v.value), then = was && was[0] < year ? `, ${told(c, ...was)} in ${was[0]}` : ''; return { n: v?.rank, text: phone() && v ? `${name(c)} ${t}` : name(c), sub: v ? t + then : 'no value' }; };
  const lines = codes => { const ol = el('ul', null, { className: 'ranks' }); for (const c of codes) { const v = now.of[c], li = el('li'), b = button(null, () => { choose(c); see(c); }), chip = el('i'); chip.style.background = color(v.class); const who = el('span', name(c)); if (guess(c, year)) who.append(' ', el('small', '(estimate)')); b.append(el('b', v.rank), chip, who, el('span', short(v.value), { className: 'value' })); li.append(b); ol.append(li); } return ol; };
  /** The page about the chosen country. */
  function card(c) {
    const s = el('section', null, { className: 'card' }), v = now.of[c], big = para(null, { className: 'big' }), when = el('small'), any = runs(file, c).length, say = p => { big.firstChild.textContent = p ? full(p[1]) : 'No value'; when.textContent = p ? ` in ${p[0]}${guess(c, p[0]) ? ', an estimate' : ''}` : ` for ${year}`; }; big.append(el('span'), when); s.append(button('Close', () => choose(null), { className: 'close' }), el('h2', name(c)), big); say(v && [year, v.value]);
    const w = file.world?.[file.years.indexOf(year)]; s.append(para([v ? `${nth(v.rank)} of ${now.order.length} countries and territories.` : null, w != null && `${conf.world || 'World'}: ${full(w)}.`].filter(Boolean).join(' '), { className: 'when' })); if (any && file.years.length > 1) s.append(country(file, c, year, { say, short, go: y => { set(y); fresh = null; changed(); } })); const known = file.world?.filter(x => x != null).length; if (any && known && file.years.length > 1) s.append(para(`${known > 1 ? 'Thin line' : 'Small dot'}: the ${(conf.world || 'World').toLowerCase()}.`, { className: 'when' })); if (!any) s.append(para('The sources have no usable value for this place in any year.', { className: 'when' }));
    const like = v && likened(file, name(c), v.value); if (like) { const p = para(like.text); if (like.ref) p.append(' (', cite(like.ref), ')'); s.append(p); } const own = file.quirks.filter(q => q.iso?.includes(c)); if (own.length) { const ul = el('ul', null, { className: 'quirks' }); ul.append(...own.map(says)); s.append(ul); } return s;
  }
  const find = el('select', null, { 'aria-label': 'Choose a country' }), head = el('div'), ranks = el('div'), rest = el('div'); find.onchange = () => { const c = find.value; choose(c || null); if (c) see(c); };
  /** The parts that change with the year or the country. */
  function fill() { const o = now.order; head.replaceChildren(one ? card(one) : para(file.what.match(/^.+?\.(?= |$)/)[0], { className: 'what' })); ranks.replaceChildren(el('h3', 'Highest', { ariaLevel: 2 }), lines(o.slice(0, 8)), el('h3', 'Lowest', { ariaLevel: 2 }), lines(o.slice(-5))); find.value = one || ''; }
  /** The parts that stay the same for all years of a map. */
  function notes() {
    const list = (a, c) => { const ul = el('ul', null, { className: c }); ul.append(...a.map(says)); return ul; }, src = el('ul'); for (const r of Object.values(file.refs).sort((a, b) => (b.use === 'data') - (a.use === 'data'))) { const li = el('li'); const terms = r.license[0].toUpperCase() + r.license.slice(1); li.append(link(r.name, r.url), '. ', r.licenseUrl ? link(terms, r.licenseUrl) : terms, r.notice ? `. ${r.notice}` : '.'); src.append(li); }
    rest.replaceChildren(el('h3', 'Good to know'), list(file.quirks, 'quirks'), ...(file.compare.length > 1 ? [more('To compare', list(file.compare))] : []), more('How the number is made', ...[file.what, file.how, file.limits].map(t => para(t))), more('Sources and licenses', src), para('The borders come from Natural Earth and show who controls an area. One exception: Crimea is part of Ukraine, as the United Nations General Assembly says. The borders are no statement about other claims.', { className: 'when' })); box.replaceChildren(head, find, ranks, rest);
    find.replaceChildren(el('option', 'Choose a country\u2026', { value: '' }), ...codes.filter(c => runs(file, c).length).sort((a, b) => name(a).localeCompare(name(b), 'en')).map(c => el('option', name(c), { value: c })));
  }
  const see = c => { const { at: [lon, lat] } = list[codes.indexOf(c)]; look({ lon, lat, high: FULL / eng.cam.zoom }); };
  const choose = c => { if (c === one) return; const held = document.activeElement?.closest?.('#part-panel button'); one = c; fill(); box.scrollTop = 0; if (held) (box.querySelector('.card .close') || find).focus({ preventScroll: true }); /* the button that had the focus is gone */ mark(); fresh = null; refresh(); };
  for (const n of [slot, box]) n.addEventListener('keydown', e => { if (e.key === 'Escape' && /INPUT|SELECT/.test(e.target.tagName)) me.back(); }); // the page hears all other keys

  /** The countries that say the most in this view: the highest, the lowest and the largest changes, with space between them. */
  let fresh = null, close = 1, over = [0, 0, 0, 0], last = over; /* over: what the page covers, when the labels were made and in the last frame */ const phone = () => eng.w <= 620; let slim = phone(); const eye = () => eng.cam.position.clone().sub(eng.ctl.target).normalize();
  function telling() {
    if (eng.dirty) eng.render(0); /* the picture says which plates are in view */ const e = eye(), [r, b, t] = eng.inset || [0, 0, 0], took = [], few = phone() ? 4 : 10, gap = phone() ? 22 : 56, spot = c => eng.project(place(c)), cover = document.getElementById('foot').getBoundingClientRect(), stage = calls.host.getBoundingClientRect(), under = p => { const x = p.x + stage.x, y = p.y + stage.y; return x > cover.left - 8 && x < cover.right + 8 && y > cover.top - 8 && y < cover.bottom + 8; }, open = c => { const p = spot(c), h = eng.pick(p.x, p.y); return h?.mesh === mesh && codes[h.index >> 1] === c; }, floor = conf.limits[0], at = c => new T.Vector3(...unit(...list[codes.indexOf(c)].at)), near = eng.cam.zoom > 1.6, room = c => shape.wide[codes.indexOf(c)] * (eng.scale() * RAD) ** 2, all = now.order.filter(c => { if (at(c).dot(e) < .42) return false; const p = spot(c); return p.x > 8 && p.x < eng.w - r - 8 && p.y > t + 8 && p.y < eng.h - b - 8 && !under(p); }), large = phone() && near ? all.filter(c => room(c) > 1500) : [], view = large.length > 1 ? large : all /* close by on a phone, a number needs room on its country */, free = c => { const p = spot(c); return took.every(t => { const q = spot(t.c); return Math.hypot(p.x - q.x, p.y - q.y) > gap && now.of[t.c]?.rank !== now.of[c].rank; }); }, add = (from, n, why) => { for (const c of from) { if (n < 1) break; if (free(c) && open(c)) { took.push({ c, why }); n--; } } };
    const was = c => { const p = runs(file, c).flat()[0]; return p && p[0] < year ? p : null; }, change = c => { const p = was(c); return p ? Math.abs(Math.log(Math.max(now.of[c].value, floor) / Math.max(p[1], floor))) : 0; };
    if (one) took.push({ c: one }); add(view, few * .4 | 0); add([...view].reverse(), few * .3 | 0 || 1); add([...view].filter(c => change(c) > .7).sort((a, b) => change(b) - change(a)), few - took.length, 1); took.sort((a, b) => (now.of[b.c]?.value ?? -1) - (now.of[a.c]?.value ?? -1)); if (!phone() && near) add([...view].sort((a, b) => room(b) - room(a)), few, 'spare'); /* close by, the names of large countries say where you are */ return took.map(t => ({ ...t, was: t.why === 1 && was(t.c), spare: t.why === 'spare' }));
  }
  const me = {
    root, now: nets.now, fiber: nets.fiber, get panel() { return on ? [slot, box] : nets.panel; }, get on() { return on || nets.on; }, get year() { return on ? 0 : nets.year; }, /** Nothing moves by itself. */ get calm() { return on; }, get one() { return on ? null : nets.one; }, set enter(f) { nets.enter = f; },
    get arg() { return !on ? nets.arg : !now ? want : `heat-${conf.id}${year === conf.year ? '' : `-${year}`}`; },
    /** Open the layer of an address, or none. Resolves when a map is on the globe. */
    async set(id, arg = id) {
      const ask = heatArg(arg), mine = ++job; clearTimeout(still); fault = ''; now = null; nets.set(id === 'land' || id === 'you', arg); on = !!ask; nets.root.visible = !on; one = seen = null; band = held = -1; steps.forEach(s => s.setAttribute('aria-pressed', false)); if (!ask) { if (mesh) { mesh.visible = false; mark(); } bare(); return; }
      const wait = text => { box.replaceChildren(para(text, { className: 'what' })); slot.hidden = true; mark(); }; want = arg; wait('Loading\u2026'); /* the plates of the last map stay until the new ones are here */
      try {
        const [i, f, shapes] = await Promise.all([data('heat/index'), data(`heat/${ask.id}`), data('earth/countries')]); if (mine !== job) return; index = i; file = f; conf = index.maps.find(m => m.id === ask.id); if (!mesh) build(shapes);
        slot.hidden = false; row.hidden = file.years.length < 2; range.max = file.years.length - 1; about.textContent = `${file.unit}${/\/s$/.test(file.unit) ? '' : ' per person'}. On top: the number of places.`; marks.forEach((m, k) => { m.textContent = n0.format(conf.limits[k]); }); notes(); set(file.years.filter(y => y <= (ask.year || conf.year)).at(-1) ?? file.years[0]);
        mesh.visible = true; bare(); fresh = null; box.scrollTop = 0; if (live()) { eng.index(); mark(); changed(); }
      } catch (e) { console.error(e); if (mine !== job) return; now = null; if (mesh) mesh.visible = false; wait(fault = `This map did not load: ${e.message}`); bare(); if (live()) changed(); }
    },
    /** Where the globe looks first. stay: from one map to the next the view stays. */
    home(stay) { if (!on) return nets.home(); if (stay && mesh?.visible) { const [az, pol] = eng.looks(); return { lon: az / RAD, lat: 90 - pol / RAD, high: FULL / eng.cam.zoom }; } return { lon: 28, lat: 26, high: FULL }; },
    back() { if (!on) return nets.back(); if (one) choose(null); else if (held >= 0) steps[held].click(); else return false; return true; },
    follow() { if (!on) return nets.follow(); if (slim !== phone()) { slim = phone(); say(); } if (!now) return; bare(); if (Math.abs(Math.log(eng.cam.zoom / grown)) > .12) raise(); const room = eng.inset || last, off = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i]))), turned = off(room, over) > 60 && off(room, last) < 1; /* such as a phone that lies on its side now */ last = room; if (fresh && !calls.busy && !eng.anim && (turned || Math.abs(Math.log(eng.cam.zoom / close)) > .3 || fresh.angleTo(eye()) > .3)) refresh(); },
    /** A round plate is small, so the nearest one within a few pixels counts. */
    find(x, y) { if (!on) return nets.find(x, y); if (!now) return null; let best = null, far = 9; for (const { k } of shape.dots) { const v = near(place(codes[k])), p = v && eng.project(v), d = p ? Math.hypot(p.x - x, p.y - y) : 9; if (d < far) { far = d; best = codes[k]; } } return best && tell(best); },
    /** The pointer is on something, or on nothing. */
    get point() { return on ? d => { calls.mark(d?.item || null); const c = d?.code || d?.item?.code || null; if (c !== seen) { seen = c; mark(); } } : undefined; },
    words() { if (!on) return nets.words(); if (!now) return fault || 'Loading\u2026'; return phone() ? `${file.name}, ${year}. Click a country for its story.` : `${file.name} in ${year}, for ${now.order.length} countries and territories. A higher plate has a higher value. Click a country for its story.`; },
    callouts() { if (!on) return nets.callouts(); if (!now) return []; fresh = eye(); close = eng.cam.zoom; over = eng.inset || over; return telling().map(({ c, was, spare }) => ({ ...wording(c, was), code: c, was, spare, act: () => choose(c), at: () => near(place(c)), own: () => { const [a, z] = eng.names.find(n => n[2] === mesh), i = a + codes.indexOf(c) * 2; return { ids: [[i, i + 2]], top: i + 1, all: [a, z], r: TOP(now.of[c]?.class || 0) }; } })); },
  };
  return me;
}
