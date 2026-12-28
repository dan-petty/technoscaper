// The layer "Backbones over land" of the globe: data/backbones.json. The map of today, or the map of an earlier year.
// Lines are straight between the cities of the public maps. The side panel lists the networks; a row and its lines belong together.
import { NOW, alive, stops, sections, towns } from '../core/nets.js';
import { medium } from '../core/media.js';
import { drape, unit } from '../core/routes.js';
import { go, MEDIUM, NET } from '../core/doors.js';
import { el, link, km } from './hubs.js';
const KINDS = [['transit', 'Routes between regions'], ['carrier', 'Carriers'], ['national', 'National networks'], ['research', 'Research networks'], ['historic', 'Networks of this year']], STATE = { 'partly built': 'Only a part is in service.', cut: 'Out of service.' }, GAP = { planned: 'Dashed lines: only planned.', cut: 'Dashed lines: cut.' };
const FULL = 2.45; // the height of a view of the whole globe
export const isNet = arg => /^(land|net-.+)$|^land-\d{4}$/.test(arg);

let last = NOW; // the year that the visitor saw last: the way back to a network goes to it
/** app: the scene arguments. on, dry, near: the helpers of the globe. ports: the landing places of the sea cables. */
export function backbones({ kit, eng, still, open }, file, { on, dry, ports, near, land, lib, look, changed, live, mine = () => null }) { // mine: the visitor: { list, why, place, tools: elements }
  const { T, Links, cyl } = kit, V = p => new T.Vector3(...p), root = new T.Group(), nets = file.networks, years = stops(nets), byId = new Map(nets.map(n => [n.id, n]));
  const spot = file.places.map(([name, lon, lat]) => { const p = { name, lon, lat }, q = ports.map(s => [km(s, p), s]).sort((a, b) => a[0] - b[0])[0]; return q && q[0] < 30 ? { name, lon: q[1].lon, lat: q[1].lat } : p; }); // a network and a sea cable meet at the landing place
  const ways = new Map(), way = ({ a, b, gap, medium }) => { const key = `${a}-${b}${gap === 'sky' ? '^' : ''}`; if (!ways.has(key)) { const p = spot[a], q = spot[b], turn = q.lon - p.lon > 180 ? -360 : p.lon - q.lon > 180 ? 360 : 0; ways.set(key, gap === 'sky' ? arch(p, q) : drape([p.lon, p.lat, q.lon + turn, q.lat], dry).map(V)); } return ways.get(key); };
  const arch = (p, q) => { const a = V(unit(p.lon, p.lat)), b = V(unit(q.lon, q.lat)); return Array.from({ length: 33 }, (_, i) => a.clone().lerp(b, i / 32).normalize().multiplyScalar(land + .22 * Math.sin(i / 32 * Math.PI))); }; // over a satellite
  const quiet = { hidden: 0, dash: [0, 0], pulse: [0, 0, 0] }, line = (role, opt) => { const l = new Links([], role, { ...quiet, ...opt }); root.add(l); return l; };
  const fiber = [1.1, 2, 3.2].map(width => line('fibre', { width })), gaps = line('ink', { width: 1.2, dash: [3, 4] }), sky = medium([], 'satellite-geo', { hidden: 0, size: .4 }), semaphore = line('ink', { width: 1.4, dash: [1.5, 4] }), old = Object.fromEntries(['telegraph-wire', 'copper-pair', 'coax', 'microwave'].map(m => [m, medium([], m, { hidden: 0, size: m === 'telegraph-wire' ? 1 : .55 })])); root.add(sky, ...Object.values(old));
  const mark = line('signal', { width: 3.4, edgeWidth: 1.5, get edge() { return eng.style?.css.paper || '#000'; } }), broken = line('signal', { width: 2.6, dash: [5, 5] }), lines = [...fiber, gaps, sky, semaphore, ...Object.values(old)];
  const dots = new T.InstancedMesh(cyl(1, 1, .5, {}, 10).geometry, null, spot.length); dots.frustumCulled = false; root.add(dots); let towns_ = [], grown = 0; const o = new T.Object3D(), up = new T.Vector3(0, 1, 0);
  Object.assign(dots.userData, { tone: .95, accent: 0, plain: true, eachId: true, idSpan: spot.length, cast: false, label: i => { const k = towns_[i], list = through(k); return { name: spot[k].name, note: `${list.length === 1 ? list[0].name : `${list.length} networks`}.`, act: () => pick(list, spot[k].name) }; } });
  const place = () => { const r = .0052 * eng.cam.zoom ** -.72; towns_.forEach((k, i) => { o.position.set(...on(spot[k].lon, spot[k].lat, land + .002)); o.quaternion.setFromUnitVectors(up, o.position.clone().normalize()); o.scale.setScalar(r); o.updateMatrix(); dots.setMatrixAt(i, o.matrix); }); dots.count = towns_.length; dots.instanceMatrix.needsUpdate = true; };

  let guest = null; /* the networks that a different layer asks for: a click on one opens it here */ let open_ = false, year = NOW, only = null, one = null, calm = false, shown = [], parts = [], rows = [];
  const through = k => shown.filter(n => n.links.some(l => l[0] === k || l[1] === k)), when = n => (n.from ? (n.to && n.to !== n.from ? `${n.from} to ${n.to}` : n.to ? `${n.from}` : `since ${n.from}`) : ''), plural = n => `${n} network${n === 1 ? '' : 's'}`;
  const isOpen = () => open_ || !!guest;
  function draw(focus = one || (only?.you && only.list.length ? only.list : null)) { focus = focus && [focus].flat();
    const open_ = isOpen(); shown = guest || nets.filter(n => alive(n, open_ ? year : NOW)); parts = sections(shown); const set = (l, list) => l.set(list.map(way)), plain = parts.filter(s => s.medium === 'fiber' && !s.gap), size = s => (!open_ || s.nets.length === 1 ? 0 : s.nets.length < 4 ? 1 : 2);
    fiber.forEach((l, i) => set(l, plain.filter(s => size(s) === i))); set(gaps, parts.filter(s => s.gap && s.gap !== 'sky')); set(sky, parts.filter(s => s.gap === 'sky')); set(semaphore, parts.filter(s => s.medium === 'none')); for (const m in old) set(old[m], parts.filter(s => s.medium === m && !s.gap));
    for (const l of lines) { if (open_ && !focus) delete l.opt.alpha; else l.opt.alpha = open_ ? .25 : .4; } const lit = open_ && focus ? sections(focus) : [], gone = s => s.gap in GAP; mark.set(lit.filter(s => !gone(s)).map(way)); broken.set(lit.filter(gone).map(way)); // a planned or a cut line stays dashed
    towns_ = open_ ? [...new Set((focus || shown).flatMap(n => n.links.flatMap(l => l.slice(0, 2))))] : []; place(); dots.visible = open_; eng.touch();
  }
  /** Show one network, or none, and tell the page. */
  const choose = (n, turn) => { if (n === one) return; one = n; draw(); if (n && turn) look(middle([n])); changed(); };
  /** The middle of some networks, and the height of the view that shows all of them. */
  const middle = list => { const all = [...new Set(list.flatMap(n => n.links.flatMap(l => l.slice(0, 2))))].map(k => V(unit(spot[k].lon, spot[k].lat))), v = all.reduce((s, p) => s.add(p), new T.Vector3()).normalize(), wide = Math.min(Math.PI / 2, Math.max(...all.map(p => p.angleTo(v)))); return { lon: Math.atan2(v.x, v.z) * 180 / Math.PI, lat: Math.asin(v.y) * 180 / Math.PI, high: Math.min(FULL, Math.max(.24, 2.7 * Math.sin(wide))) }; };
  /** Something on the globe was clicked: one network opens its row, several make a short list. */
  const pick = (list, title) => { if (guest) return open({ scene: 'world', arg: `net-${list[0].id}` }); if (!open_) me.enter(); only = list.length > 1 ? { list, title } : null; one = null; fill(); if (list.length === 1) { const r = rows.find(r => r.net === list[0]); if (r) { calm = true; r.row.open = true; } } else { draw(); changed(); } };

  // The panel: the years, then the networks as rows that open one at a time.
  const bar = el('div', null, { className: 'picks years' }), label = el('label'), range = el('input', null, { type: 'range', min: 0, max: years.length - 1, step: 1, value: years.length - 1, 'aria-label': 'Year of the map' }), out = el('output'), list = el('div', null, { id: 'part-panel', className: 'parts nets' }); label.append(range, out); bar.append(label);
  const tell = () => { out.textContent = year === NOW ? 'Today' : year; range.setAttribute('aria-valuetext', out.textContent); }; range.oninput = () => { last = year = years[+range.value]; only = one = null; tell(); fill(); alone(); draw(); look(me.home()); changed(); };
  const cite = r => { const s = file.refs[r]; return link(s.publisher || new URL(s.url).host, s.url); }, says = ([text, r], tag = 'p') => { const p = el(tag, `${text} (`); p.append(cite(r), ')'); return p; };
  const button = (text, f) => { const b = el('button', text, { type: 'button', className: 'line' }); b.onclick = f; return b; };
  const into = (d, n = 60) => { if (!list.isConnected) return void (n && requestAnimationFrame(() => into(d, n - 1))); /* the page puts the panel in place after the drawing is ready */ const a = d.getBoundingClientRect(), b = list.getBoundingClientRect(); if (a.top < b.top || a.bottom > b.bottom) list.scrollTop += a.top - b.top; };
  function row(n) {
    const d = el('details'), s = el('summary'); d.name = 'parts'; s.append(el('b', n.from ? String(n.from) : '\u2013'), el('span', n.name)); d.append(s); let full = false;
    const body = () => { if (full) return; full = true; const cities = new Set(n.links.flatMap(l => l.slice(0, 2))).size, road = MEDIUM[n.medium] && go(MEDIUM[n.medium]), about = road && lib.get(road.arg), own = Object.keys(NET).find(t => NET[t] === n.id), page = lib.get(n.id === 'arpanet-1969' ? 'arpanet' : own) || about, ul = el('ul');
      for (const f of [n.quirk, ...n.facts]) ul.append(says(f, 'li')); d.append(el('p', n.what), ul);
      d.append(el('p', [n.operator !== n.name && `Operator: ${n.operator}.`, `${cities} cities on the map${n.from ? `, ${when(n)}` : ''}.`, STATE[n.state], ...Object.entries(GAP).filter(([k]) => n.links.some(l => l[2] === k)).map(([, says]) => says), n.order && 'The source gives only the order of the cities.', n.sea && `Not drawn, because the route at sea is not on the map: ${n.sea.map(([a, b]) => `${spot[a].name} to ${spot[b].name}`).join(', ')}.`].filter(Boolean).join(' '), { className: 'when' }));
      const rest = [...new Set(n.refs)].filter(r => ![n.quirk, ...n.facts].some(f => f[1] === r)); if (rest.length) { const p = el('p', 'More sources: ', { className: 'when' }); rest.forEach((r, i) => p.append(i ? '; ' : '', link(file.refs[r].title || file.refs[r].publisher, file.refs[r].url))); p.append('.'); d.append(p); }
      const now = live(n.id); if (n.status || now) { const p = el('p', now ? `${now.says} ` : ''); p.append(link('Open the status page', now?.url || n.status)); d.append(p); } if (page) d.append(button(`Read about: ${page.name}`, () => open({ scene: 'tech', arg: page.id }))); };
    d.ontoggle = () => { if (!rows.some(r => r.row === d)) return; if (d.open) { body(); choose(n, !calm); calm = false; into(d); } else if (one === n) choose(null); };
    s.onpointerenter = () => draw(n); s.onpointerleave = () => draw(); return { net: n, row: d };
  }
  /** A year with one network shows it at once. */
  const alone = () => { if (rows.length === 1) { one = rows[0].net; rows[0].row.open = true; } };
  function fill() {
    const now = nets.filter(n => alive(n, year)), these = only?.list || now; rows = these.map(row); list.replaceChildren(); list.scrollTop = 0;
    if (only) { const p = el('p', only.you ? `${only.why} ` : `${only.title}: ${plural(these.length)}. `, { className: 'filter' }); p.append(button(`Show all ${now.length}`, () => { only = one = null; fill(); draw(); changed(); })); list.append(p); if (only.you) { const box = el('div', null, { className: 'tools' }); box.append(...only.tools); list.append(box); } }
    for (const [k, name] of KINDS) { const r = rows.filter(r => r.net.kind === k); if (r.length) { if (year === NOW && !only) list.append(el('h3', `${name} (${r.length})`, { ariaLevel: 2 })); list.append(...r.map(r => r.row)); } }
  }

  /** Points where the lines of a network are far from the lines of all others, so that its name cannot mean another one. */
  const clear = (n, all) => { const mid = s => { const w = way(s); return w[w.length >> 1]; }, rest = all.filter(s => !s.nets.includes(n)).flatMap(s => [way(s)[0], mid(s), way(s).at(-1)]), best = []; for (const c of all.filter(s => s.nets.includes(n)).map(s => { const v = mid(s); return { v, d: s.nets.length > 1 ? 0 : rest.reduce((m, q) => Math.min(m, q.distanceToSquared(v)), 9) }; }).sort((a, b) => b.d - a.d)) if (best.length < 5 && best.every(b => b.v.distanceTo(c.v) > .06)) best.push(c); return best; };
  const me = {
    root, fiber, now: nets.filter(n => alive(n, NOW)).length, panel: [bar, list], get on() { return open_; }, get year() { return year; }, get one() { return one; }, get arg() { return only?.you && !one ? 'you' : one ? `net-${one.id}` : year === NOW ? 'land' : `land-${year}`; }, enter: () => {},
    /** Open or close the layer. arg: 'land', 'land-1977' or 'net-<id>'. */
    set(on, arg = 'land') { guest = null; open_ = on; only = one = null; year = NOW; const n = byId.get(arg.replace(/^net-/, '')), y = +arg.replace(/^land-/, ''); if (on && y) year = years.filter(v => v <= y).at(-1) ?? NOW; if (on && n) { year = n.kind !== 'historic' ? NOW : alive(n, last) ? last : n.from; } if (on && arg === 'you') only = { ...mine(), you: true }; if (on) last = year; range.value = years.indexOf(year); tell(); if (on) { fill(); if (!n) alone(); if (n) { one = n; const r = rows.find(r => r.net === n); if (r) r.row.open = true; } } draw(); },
    /** Show some networks of a year without the panel, for a different layer. */
    at(y, list) { guest = list; year = y; only = one = null; draw(); },
    /** Where the globe looks first. */
    home() { return one ? middle([one]) : only?.place ? { ...only.place, high: 1.25 } : year === NOW ? { lon: 60, lat: 38, high: FULL } : middle(shown); },
    /** Close what is open. Gives false when nothing was open. */
    back() { if (one) { const r = rows.find(r => r.net === one); if (r?.row.open) r.row.open = false; else choose(null); return true; } if (only) { only = null; fill(); draw(); changed(); return true; } return false; },
    follow() { const z = eng.cam.zoom; if (isOpen() && Math.abs(Math.log(z / (grown || 1))) > .12) { grown = z; place(); eng.touch(); } },
    find(x, y) { let best = null, far = 6; for (const s of parts) { let a = null; for (const v of way(s)) { const b = near(v) && eng.project(v); if (a && b) { const u = b.x - a.x, w = b.y - a.y, t = Math.max(0, Math.min(1, ((x - a.x) * u + (y - a.y) * w) / (u * u + w * w || 1))), q = Math.hypot(a.x + u * t - x, a.y + w * t - y); if (q < far) { far = q; best = s; } } a = b; } }
      if (!best) return null; const name = `${spot[best.a].name} to ${spot[best.b].name}`, l = best.nets; return { name, note: `${l.length > 3 ? `${l.length} backbone networks` : l.map(n => n.name).join(', ')}${best.gap === 'planned' ? ', planned' : best.gap === 'cut' ? ', cut' : best.gap === 'sky' ? ', over a satellite' : ''}`, act: () => pick(l, name) }; },
    words() { if (only?.you && !one) return `You, ${only.place?.from || 'without a known place'}, and ${only.list.length ? plural(only.list.length) : 'no network'}. Lines are straight between cities: the true path is not shown.`; if (one) return `${one.name}. Click a city to see all its networks. Lines are straight between cities: the true path is not shown.`; return year === NOW ? `${shown.length} networks with a public map or a public list of their cities. A thicker line has more networks. Lines are straight between cities: the true path of a cable is not shown.` : `${year}: ${shown.map(n => n.name).join('; ')}. The map shows only networks whose cities are known from a public source.`; },
    callouts() {
      if (one) { const f = (a, b) => km(spot[a], spot[b]), reach = Math.max(...one.links.map(([a, b]) => f(a, b)), 1); return towns(one, f, 9, Math.min(700, Math.max(90, reach * .6))).map((k, i) => ({ n: i + 1, text: spot[k].name, act: () => pick(through(k), spot[k].name), at: () => near(V(on(spot[k].lon, spot[k].lat, land + .003))) })); }
      const from = only?.list || shown, order = [...from].sort((a, b) => (b.kind === 'transit') - (a.kind === 'transit') || b.links.length - a.links.length), took = [], out = [];
      for (const n of order) { const c = clear(n, parts).filter(c => took.every(q => q.distanceTo(c.v) > (from.length > 9 ? .3 : .03))); if (!c.length || out.length > 19) continue; took.push(c[0].v); out.push({ n: out.length + 1, text: n.name.replace(/ \([^)]*\)$/, ''), sub: when(n) || null, act: () => pick([n]), at: () => c.map(q => near(q.v)).find(Boolean) || null, also: () => c.map(q => near(q.v)).filter(Boolean) }); }
      return out;
    },
  };
  return me;
}
