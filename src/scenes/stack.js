// A company under its headquarters: one plate for each layer, from the products at the surface down to the energy.
// Data: data/companies/<id>.json. A block area is in proportion to a published figure. No figure: a dashed outline.
import { icon } from '../parts/icons-tech.js';
import { slab } from './place.js';
import { load, providers } from '../live/status.js';
import { library, mentions } from '../core/tech.js';
// Which status feed speaks for which part. The other parts keep the plain link from the data file.
const FEED = { 'amazon/aws': 'aws', 'alphabet/google-cloud': 'google-cloud', 'microsoft/github': 'github', 'microsoft/npm': 'npm' };
const NAME = c => (c === 'nvidia' ? 'NVIDIA' : c[0].toUpperCase() + c.slice(1));
const LAYERS = [['product', 'Products'], ['data', 'Models and data'], ['platform', 'Platform software'], ['hardware', 'Hardware'], ['sites', 'Sites'], ['network', 'Network'], ['energy', 'Energy']];
const W = 10, short = new Intl.NumberFormat('en', { notation: 'compact', maximumSignificantDigits: 3 });
const COMPANY = ['alphabet', 'amazon', 'apple', 'meta', 'microsoft', 'nvidia', 'tesla'];
/** "$52.5B a year" or "30.8 TWh/year". */
export const amount = s => { if (s.unit === 'MWh/year' && s.value >= 1e6) s = { ...s, value: s.value / 1e6, unit: 'TWh/year' }; const v = short.format(s.value); return s.unit.startsWith('USD') ? `$${v}${s.unit.slice(3).replace('/', ' a ')}` : s.unit === 'count' ? v : `${v} ${s.unit}`; };
const el = (tag, text, attrs = {}) => { const e = document.createElement(tag); if (text != null) e.textContent = text; for (const [k, v] of Object.entries(attrs)) if (v != null) (k in e ? (e[k] = v) : e.setAttribute(k, v)); return e; };
const web = u => (/^https:\/\//.test(u || '') ? u : null);

/** One company as a model: { root, explode, parts, plates } */
function model(kit, d, hq) {
  const { T, box, at, group, Links, KIND } = kit, root = new T.Group(), plates = [], parts = new Map();
  LAYERS.forEach(([id, name], n) => {
    const list = d.components.filter(c => c.layer === id), g = new T.Group(), cols = Math.max(2, Math.ceil(Math.sqrt(list.length))), rows = Math.max(1, Math.ceil(list.length / cols)), cw = W / cols, cd = Math.min(cw, W / rows), cell = Math.min(cw, cd) * .84, best = {};
    // Areas compare only inside one unit. A bare count can count anything, so it never compares.
    for (const c of list) if (c.size) { const f = c.size.unit; (best[f] ??= { top: 0, n: 0 }).n++; best[f].top = Math.max(best[f].top, c.size.value); } const units = Object.keys(best).filter(u => u !== 'count' && best[u].n > 1).sort((a, b) => best[b].n - best[a].n);
    g.add(Object.assign(at(box(W + .5, .22, W + .5, { tone: .8 }), 0, -.22, 0), {})); g.children[0].userData.label = { name, note: `${list.length} parts. Click to come closer.`, layer: n };
    list.forEach((c, i) => {
      const x = (i % cols + .5) * cw - W / 2, z = (Math.floor(i / cols) + .5 - rows / 2) * cd, u = c.size ? units.indexOf(c.size.unit) : -1, lone = c.size && u < 0, w = cell * (lone ? .5 : c.size ? Math.max(.03, Math.sqrt(c.size.value / best[c.size.unit].top)) : 0), node = at(group(), x, 0, z), h = .3;
      const q = cell / 2, pad = [[-q, .01, -q], [q, .01, -q], [q, .01, q], [-q, .01, q], [-q, .01, -q]]; node.add(new Links([pad], c.size ? 'ghost' : 'assembly', { hidden: 0 })); if (c.size) node.add(box(cell, .008, cell, { tone: .8, cast: false, plain: true })); // the field of a part is not free floor, so the name of the layer does not end on it
      if (c.size) node.add(box(w, h, w, { tone: lone ? .55 : .35, accent: lone ? 0 : Math.min(3, u + 1) })); else node.add(box(cell, .02, cell, { kind: KIND.glass, tone: .9, cast: false }));
      const s = Math.max(cell * .42, Math.min(w, cell) * .62), m = icon(kit, c.icon); m.scale.setScalar(s); m.position.y = c.size && w > s * .9 ? h : .02; if (c.size && w <= s * .9) m.position.set(0, h + .02, 0); node.add(m);
      node.userData.part = { name: c.name, note: c.size ? `${amount(c.size)}: ${c.size.measure}, ${c.size.asOf}` : 'No size given', id: c.id }; g.add(node); parts.set(c.id, { c, node, n });
    });
    root.add(g); plates.push({ id, name, g, list });
  });
  const wires = new Links([], 'signal', { hidden: .55 }), spine = new Links([], 'guide'); root.add(spine, wires); const roof = hq && group(hq.root), pin = hq && group(at(kit.cyl(.13, .13, 6, { tone: .1, cast: false }, 8), 0, 0, 0), at(kit.ball(.8, { accent: 1, tone: .3, cast: false }), 0, 6.2, 0) /* taller than the towers, so that it stands out on every map */); if (roof) { pin.position.y = hq.t.land(0, 0); /* the middle of the map is the building */ roof.add(pin); roof.scale.setScalar((W + .5) / (2 * hq.W)); roof.userData.label = { name: d.hq.name, note: `${d.hq.city}. Relief and photo of the real place.`, enter: { scene: 'section', arg: `hq-${d.id}` } }; root.add(roof); } let chosen = null;
  const top = p => { const v = p.node.position.clone().add(p.node.parent.position); v.y += .5; return v; };
  root.traverse(o => { if (o.isMesh && !o.isLinks) o.userData.cast = false; }); // area is data here: a shadow on a plate would look like a share of it
  const m = {
    root, plates, parts, top, pin, turn: [1, -1],
    /** The plates go apart to the left and to the right of the picture, whatever the direction of the view. */
    follow(az) { const u = Math.SQRT2 * Math.cos(az), v = -Math.SQRT2 * Math.sin(az); if (Math.hypot(u - m.turn[0], v - m.turn[1]) < .004) return false; m.turn = [u, v]; m.explode(m.at ?? 1); return true; },
    /** Icons are thin outlines from far away; the layer that you look at gets all its detail. */
    detail(n) { for (const p of parts.values()) p.node.traverse(o => { if (o.isMesh && !o.isLinks) o.userData.plain = p.n !== n; }); },
    explode(t) { // first straight down, then to the sides, so that a wide screen shows all plates
      const a = Math.min(1, t * 2), b = Math.max(0, t * 2 - 1), e = b * b * (3 - 2 * b);
      m.at = t; const [u, v] = m.turn; plates.forEach(({ g }, i) => { const s = (i % 2 ? 1 : -1) * 4.1 * e; g.position.set(s * u, -i * (1.7 + 3.1 * a + .7 * e), s * v); });
      if (roof) { const s = 4.1 * e; roof.position.set(s * u, 1.9 + 3.6 * a + 1.5 * e, s * v); }
      spine.set(e > .01 ? [] : /* apart to the sides, the numbers say the order */ [[1, -1], [-1, 1]].flatMap(([x, z]) => plates.slice(1).map((p, i) => [plates[i].g.position, p.g.position].map(v => [v.x + x * W / 2, v.y, v.z + z * W / 2])))); m.wire(chosen);
    }, roof,
    wire(id) { chosen = id; const p = parts.get(id), out = []; if (p) for (const o of parts.values()) for (const l of o.c.links || []) if ((o === p || l.to === id) && parts.has(l.to)) { const u = top(o), v = top(parts.get(l.to)), mid = u.clone().lerp(v, .5); out.push(o.n === parts.get(l.to).n ? [u, mid.setY(u.y + 1.4), v] : [u, v]); } wires.set(out); },
  };
  return m;
}

/** What the page says about one part, with its sources. */
function panel(d, c, { go, pick, live, close, lib }) {
  const box = el('section', null, { id: 'part-panel' }), ref = i => d.refs[i], add = (...n) => box.append(...n.filter(Boolean)), head = t => el('h3', t);
  const cite = i => { const r = ref(i); if (!r) return null; const a = el('a', r.publisher || 'source', { href: web(r.url), target: '_blank', rel: 'noopener' }); return a; };
  const shut = el('button', 'Close', { type: 'button', className: 'close' }); shut.onclick = close; add(shut, el('h2', c.name), el('p', c.what)); if (c.how) add(head('How it is built'), el('p', c.how));
  add(head('Size')); for (const s of [c.size, ...(c.more || [])].filter(Boolean)) { const p = el('p'); p.append(el('b', amount(s)), ` ${s.measure}, ${s.asOf}${s.basis === 'estimate' ? ' (an estimate)' : ''}. `, cite(s.ref) || ''); add(p); } if (!c.size) add(el('p', 'No figure here, so the block is an outline.'));
  add(head('Status')); const st = live?.(c), sp = el('p'); if (st) sp.append(el('b', st.text), ` ${st.when}. `); if (web(c.status?.url)) sp.append(el('a', 'Open the status page', { href: c.status.url, target: '_blank', rel: 'noopener' }), c.status.covers ? `. ${c.status.covers}` : ''); if (!sp.childNodes.length) sp.textContent = 'No public status page.'; add(sp);
  const uses = (c.links || []).map(l => [l, d.components.find(o => o.id === l.to)]).filter(x => x[1]), used = d.components.flatMap(o => (o.links || []).filter(l => l.to === c.id).map(l => [l, o]));
  for (const [t, list] of [['Uses', uses], ['Used by', used]]) if (list.length) { add(head(t)); const ul = el('ul'); for (const [l, o] of list) { const li = el('li'), b = el('button', o.name, { type: 'button' }); b.onclick = () => pick(o.id); li.append(b, l.why ? `: ${l.why}` : ''); ul.append(li); } add(ul); }
  const tech = mentions(`${c.name} ${c.what} ${c.how || ''}`).map(i => lib.get(i)).filter(Boolean); if (tech.length) { add(head('Related technologies')); const ul = el('ul'); for (const t of tech) { const li = el('li'), b = el('button', t.name, { type: 'button' }); b.onclick = () => go({ scene: 'tech', arg: t.id }); li.append(b, ` since ${t.from}`); ul.append(li); } add(ul); }
  if (c.places?.length) { add(head('Places'), el('p', c.places.slice(0, 12).map(p => p.name).join(', ') + (c.places.length > 12 ? ` and ${c.places.length - 12} more` : ''))); }
  const inside = { datahall: 'datahall', rack: 'rack', server: 'server', cable: 'cable', repeater: 'repeater', router: 'router', transformer: 'transformer', generator: 'generator', satellite: 'leosat' }[c.icon]; if (inside) { const b = el('button', 'Look inside a typical one', { type: 'button', className: 'line' }); b.onclick = () => go({ scene: 'assembly', arg: inside }); add(b); }
  add(head('References')); const ol = el('ul'); for (const i of c.refs || []) { const r = ref(i); if (!r) continue; const li = el('li'); li.append(el('a', r.title, { href: web(r.url), target: '_blank', rel: 'noopener' }), ` ${[r.publisher, r.kind, r.date].filter(Boolean).join(', ')}`); ol.append(li); } add(ol);
  return box;
}

/** All seven at one scale: the area of a stack is money, its height is electricity. */
async function all({ kit, data, side, eng, open, rebuild }) {
  const { T, box, at, group, Links, KIND } = kit, M = await data('companies/measures'), by = id => M.measures.find(m => m.id === id), value = (m, c) => m?.values[c]?.value ?? null;
  const full = M.measures.filter(m => COMPANY.every(c => value(m, c) > 0)), pick = (label, list, now, on) => { const l = el('label', label), s = el('select'); for (const m of list) s.append(el('option', m.name, { value: m.id })); s.value = now; s.onchange = () => on(s.value); l.append(s); side.append(l); };
  const power = M.measures.filter(m => m.unit === 'TWh/year' || /electricity/.test(m.id)); let area = by(M.recommended.ground) || full[0], tall = power[0];
  const draw = () => {
    const root = new T.Group(), order = [...COMPANY].sort((a, b) => value(area, b) - value(area, a)), top = value(area, order[0]), high = Math.max(...COMPANY.map(c => value(tall, c) || 0)), spots = [[-.5, 0], [.5, 0], [-1.5, 0], [1.5, 0], [-1, 1], [1, 1], [0, 1]].map(([u, v]) => [u * 10.4 + v * 9, v * 9 - u * 10.4]), marks = [];
    order.forEach((c, i) => {
      const w = W * Math.sqrt(value(area, c) / top), e = value(tall, c), h = e == null ? 0 : Math.max(.6, 15 * e / high), n = h < 3 ? 1 : LAYERS.length, [cx, cz] = spots[i], g = at(group(), cx - 3, 0, cz - 3), name = NAME(c), ref = m => m.values[c], say = m => (value(m, c) == null ? `${m.name}: no figure here` : `${amount({ value: value(m, c), unit: m.unit })} ${m.name.toLowerCase()}, ${ref(m).period}`);
      for (let k = 0; k < n; k++) g.add(at(box(w, h / n * .62 || .1, w, { tone: .95 - k * .09, accent: k === 0 ? 1 : 0, cast: false /* a shadow on a plate would look like a share of it */ }), 0, h / n * (n - 1 - k), 0)); if (e == null) g.add(new Links([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [[x * w / 2, 0, z * w / 2], [x * w / 2, 6, z * w / 2]]) /* open at the top: nobody knows how high */, 'assembly', { hidden: 0 }));
      const q = W / 2; g.add(new Links([[[-q, 0, -q], [q, 0, -q], [q, 0, q], [-q, 0, q], [-q, 0, -q]]], 'ghost', { alpha: .4 })); g.userData.part = { name, note: `${say(area)}. ${say(tall)}.`, enter: { scene: 'stack', arg: c } }; root.add(g); marks.push({ name, enter: g.userData.part.enter, node: e == null ? null : g.children[0], dir: e == null ? -Math.PI / 2 : undefined /* over the slab, between the dotted posts */, sub: `${amount({ value: value(area, c), unit: area.unit })}, ${e == null ? 'no electricity figure' : amount({ value: e, unit: tall.unit })}`, at: () => g.position.clone().add(e == null ? new T.Vector3(w * .08, .1, -w * .26) : new T.Vector3(0, Math.max(h, .4), 0)) });
    });
    return { root, title: 'Seven companies', slides: true, radius: 45, view: { target: [0, 5.9, 0], height: 38.5, aspect: 1.65 }, caption: `Area: ${area.name.toLowerCase()}. Height: ${tall.name.toLowerCase()}. The thin outline is the area of the largest. Dashed: no electricity figure. Click a company to open its stack.`, callouts: () => marks.map((m, i) => ({ n: i + 1, text: m.name, sub: m.sub, node: m.node, enter: m.enter, dir: m.dir, at: m.at })), credits: M.refs.map(r => ({ text: r.title, url: r.url, what: r.publisher })) };
  };
  pick('Area', full, area.id, v => { area = by(v); rebuild(draw()); }); pick('Height', [...new Set([...power, ...full])], tall.id, v => { tall = by(v); rebuild(draw()); }); return draw();
}

export default {
  async build(app) {
    const { kit, data, side, eng, arg, open, setArg, refresh, still, shot } = app; if (!arg) return all(app);
    const [id, ...rest] = (arg || '').split('-'), first = rest.join('-'), who = COMPANY.includes(id) ? id : 'alphabet', d = await data(`companies/${who}`), lib = await library(data), hq = await app.geo.maybe(slab(app, `hq-${who}`, { icons: false })), m = model(kit, d, hq), { T } = kit; let layer = -1, chosen = null;
    const stop = new AbortController(); let records = []; const start = await load('data/', { signal: stop.signal, onUpdate: shot ? undefined : r => (records = r) }).catch(() => []); if (!records.length) records = start; // an update can come before the first answer
    const live = c => { const host = u => { try { return new URL(u).host; } catch { return null; } }, key = FEED[`${who}/${c.id}`], p = providers.find(p => p.id === key || (c.status && host(p.url) === host(c.status.url))), r = p && records.find(r => r.id === p.id); return r && r.level !== 'unknown' ? { text: r.text, when: `${r.live ? 'Read' : 'Stored reading,'} ${new Date(r.at).toLocaleString('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' })} UTC` } : null; };
    const names = el('select', null, { id: 'company' }); names.setAttribute('aria-label', 'Company'); for (const c of COMPANY) names.append(el('option', NAME(c), { value: c })); names.value = who; names.prepend(el('option', 'All seven, to scale', { value: '' })); names.value = who; names.onchange = () => open({ scene: 'stack', arg: names.value }); const slot = el('div'); side.append(names, el('p', 'Same color: same unit, area in proportion. Gray: a unit of its own, fixed size. Dashed: no size given.', { id: 'legend' }), slot);
    const choose = cid => { chosen = m.parts.has(cid) ? cid : null; m.wire(chosen); eng.touch(); slot.replaceChildren(...(chosen ? [panel(d, m.parts.get(chosen).c, { go: open, pick: choose, live, lib, close: () => choose(null) })] : [])); setArg(chosen ? `${who}-${chosen}` : who); if (chosen && layer >= 0 && layer !== m.parts.get(chosen).n) focus(m.parts.get(chosen).n); refresh(); };
    const focus = n => { layer = n; m.detail(n); const v = new T.Vector3(); m.plates[n].g.getWorldPosition(v); eng.fly({ target: v.clone().setY(v.y + .4), zoom: content.view.height / 13 }, still ? 0 : 700).then(refresh); };
    const content = {
      root: m.root, end: () => stop.abort(), title: d.name, caption: d.summary, start: 1, slides: true, radius: 40, view: { target: [0, 0, 0], height: 34, aspect: 1.05 },
      explode(t) { m.explode(t); const y = m.plates.at(-1).g.position.y, top = m.roof ? m.roof.position.y : 0, mid = (y + top) / 2; content.view.target = [0, mid, 0]; content.view.height = (top - y) * .82 + 11; if (eng.content === content && layer < 0) { eng.view.height = content.view.height; eng.ctl.target.set(0, mid, 0); eng.fit(); eng.place(eng.ctl.getAzimuthalAngle(), eng.ctl.getPolarAngle()); } },
      tick() { if (m.follow(eng.ctl.getAzimuthalAngle())) eng.touch(); },
      home() { layer = -1; m.detail(-1); refresh(); },
      act(o) { const { part, label } = o.userData; return part ? () => choose(part.id) : label?.layer != null ? () => focus(label.layer) : undefined; }, click() { const is = !!chosen; if (is) choose(null); return is; },
      callouts() {
        if (layer >= 0) return m.plates[layer].list.map(c => ({ text: c.name, sub: c.size ? amount(c.size) : 'no size given', node: m.parts.get(c.id).node, at: () => m.top(m.parts.get(c.id)) }));
        const list = m.plates.map((p, i) => ({ n: i + 1, text: p.name, sub: `${p.list.length} parts`, node: p.g.children[0], at: () => p.g.position.clone().add(new T.Vector3(i % 2 ? W / 2 : -W / 2, 0, i % 2 ? -W / 2 : W / 2)) }));
        if (m.roof) list.unshift({ n: 0, text: d.hq.name, sub: d.hq.city, ring: true, enter: { scene: 'section', arg: `hq-${d.id}` }, at: () => m.pin.children[1].getWorldPosition(new T.Vector3()) });
        if (chosen) { list.length = 0; const s = new Set([chosen, ...(m.parts.get(chosen).c.links || []).map(l => l.to), ...d.components.filter(o => o.links?.some(l => l.to === chosen)).map(o => o.id)]); for (const x of s) if (m.parts.has(x)) list.push({ text: m.parts.get(x).c.name, node: m.parts.get(x).node, at: () => m.top(m.parts.get(x)) }); }
        return list;
      },
      credits: [...(hq?.site.attribution || []), ...d.refs.map(r => ({ text: r.title, url: r.url, what: r.publisher }))],
    };
    m.explode(1); m.detail(-1); if (first) setTimeout(() => { const n = LAYERS.findIndex(l => l[0] === first); if (n >= 0) focus(n); else choose(first); }); return content;
  },
};
