// The sites of the technology world on the globe: data/hubs.json. One layer shows one kind of site, each kind with its own small sign.
const RAD = Math.PI / 180; export const el = (tag, text, attrs = {}) => { const e = document.createElement(tag); if (text != null) e.textContent = text; for (const [k, v] of Object.entries(attrs)) if (v != null) (k in e ? (e[k] = v) : e.setAttribute(k, v)); return e; };
/** Distance in km. */
export const km = (a, b) => { const s = Math.sin((b.lat - a.lat) * RAD / 2) ** 2 + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin((b.lon - a.lon) * RAD / 2) ** 2; return 12742 * Math.asin(Math.min(1, Math.sqrt(s))); };
/** What stands behind a kind of site: ids of technologies. */
const TECH = { ix: ['internet-exchange', 'router', 'bgp', 'fiber-ethernet', 'tcp-ip'], landing: ['submarine-fiber-cable', 'sdm-submarine-cable', 'branching-unit', 'erbium-amplifier', 'submarine-telegraph-cable'], dc: ['raised-floor-room', 'rack-server', 'battery-ups', 'rotary-ups'], cloud: ['public-cloud', 'hyperscale-hall', 'kubernetes'], root: ['dns'], fab: ['transistor', 'microprocessor', 'gpu-server'], super: ['infiniband', 'gpu-server', 'immersion-cooling'], ai: ['ai-rack', 'gpu-server', 'tensor-processor', 'large-language-model'], teleport: ['geostationary-relay', 'deep-space-network', 'starlink-leo', 'vsat'], launch: ['starlink-leo', 'geostationary-relay', 'gps'], time: ['atomic-clock', 'gps', 'longwave-time-signal', 'ntp', 'ptp'], lab: ['transistor', 'laser', 'arpanet', 'unix', 'world-wide-web'], cluster: ['smartphone', 'home-computer'], supply: ['hollow-core-fiber', 'optical-fiber'] };
/** One small sign for each kind, about 1 wide and 1.4 high; y points away from the Earth. */
const signs = k => { const { box, cyl, ball, at, group, turn, ring, dish, KIND } = k, H = Math.PI / 2; return {
  ix: group(cyl(.5, .5, .16, {}, 24), at(cyl(.12, .12, .9, {}, 12), 0, .1, 0), at(ring(.42, .1, {}, 24), 0, .62, 0), at(ring(.42, .1, {}, 24), 0, .95, 0)),
  landing: group(at(box(.9, .16, .9), 0, 0, 0), at(cyl(.34, .1, 1, {}, 16), 0, .16, 0), at(ball(.2, {}, 12), 0, 1.25, 0)),
  dc: group(box(1, .5, .7), ...[-.28, 0, .28].map(x => at(box(.18, .16, .5), x, .5, 0))),
  cloud: group(at(ball(.36, {}, 16), -.3, .7, 0), at(ball(.48, {}, 16), .12, .82, 0), at(ball(.3, {}, 16), .5, .66, 0), cyl(.05, .05, .6, {}, 8)),
  root: group(cyl(.1, .1, .5, {}, 10), at(cyl(.5, 0, .7, {}, 16), 0, .4, 0), at(cyl(.36, 0, .6, {}, 16), 0, .85, 0)),
  fab: group(at(box(.8, .22, .8), 0, .12, 0), at(box(.4, .12, .4), 0, .34, 0), ...[-.24, 0, .24].flatMap(x => [at(box(.1, .1, 1.1), x, .06, 0), at(box(1.1, .1, .1), 0, .06, x)])),
  super: group(...[-.36, 0, .36].map((x, i) => at(box(.28, 1 + i * .15, .6), x, 0, 0))), ai: group(box(.9, .2, .9), at(box(.6, .8, .6), 0, .2, 0), at(ball(.24, {}, 16), 0, 1.2, 0)),
  teleport: group(cyl(.3, .12, .5, {}, 12), at(turn(dish(.55, .22, .06, {}, 24), .7, 0, 0), 0, .6, 0)), launch: group(cyl(.4, .4, .1, {}, 16), at(cyl(.17, .17, .8, {}, 14), 0, .2, 0), at(cyl(.17, 0, .4, {}, 14), 0, 1, 0), at(box(.7, .3, .06), 0, .15, 0)),
  time: group(cyl(.1, .1, .5, {}, 10), at(turn(cyl(.5, .5, .16, {}, 24), H, 0, 0), 0, .95, -.08), at(turn(cyl(.38, .38, .06, {}, 24), H, 0, 0), 0, .95, .08)), lab: group(cyl(.5, .14, .75, {}, 18), at(cyl(.14, .14, .4, {}, 14), 0, .75, 0), at(ring(.17, .05, {}, 16), 0, 1.15, 0)),
  cluster: group(at(box(.3, 1.2, .3), 0, 0, -.1), at(box(.3, .8, .3), -.34, 0, .1), at(box(.3, .6, .3), .34, 0, .14)), supply: group(box(.9, .4, .5), at(box(.42, .4, .5), -.2, .42, 0)),
}; };
export const link = (text, url) => el('a', text, { href: /^https?:/.test(url) ? url : null, target: '_blank', rel: 'noopener' });
/** A page about one thing on the globe: { box, add, go: a button, list: a titled list, behind: a list of technologies by id }. */
function card(name, when, close, { open, lib }) {
  const box = el('section', null, { id: 'part-panel' }), add = (...n) => box.append(...n.filter(Boolean)), go = (t, f) => { const b = el('button', t, { type: 'button' }); b.onclick = f; return b; }, shut = el('button', 'Close', { type: 'button', className: 'close' }); shut.onclick = close; add(shut, el('h2', name), el('p', when, { className: 'when' }));
  const list = (title, rows) => { if (!rows.length) return; const ul = el('ul'); for (const r of rows) { const li = el('li'); li.append(...[r].flat()); ul.append(li); } add(el('h3', title), ul); }; return { box, add, go, list, behind: ids => list('Technologies behind it', ids.map(i => lib.get(i)).filter(Boolean).map(t => [go(t.name, () => open({ scene: 'tech', arg: t.id })), ` since ${t.from}`])) };
}
const n0 = new Intl.NumberFormat('en');
export const LAYERS = [['', 'Key places'], ['all', 'All sites'], ['years', 'Through the years'], ['land', 'Backbones over land'], ['you', 'You and your backbones']];

export const LIFT = .07; // the signs are drawn above the cables that cross them or end there
/** app: the scene arguments. on(lon, lat, r): a point on the globe. places: the slabs that open. */
export function hubs(app, file, places, on, land) {
  const { kit, eng, still } = app, { T, weld, at, box, group } = kit, root = new T.Group(), shape = signs(kit), up = new T.Vector3(0, 1, 0), o = new T.Object3D(), kinds = Object.fromEntries(file.kinds.map(k => [k.id, k])), zero = new T.Matrix4().makeScale(0, 0, 0), dirs = new Map(), dir = p => { if (!dirs.has(p)) dirs.set(p, new T.Vector3(...on(p.lon, p.lat, 1))); return dirs.get(p); };
  const slabOf = h => places.find(p => km(p, h) < 9), note = h => [kinds[h.kind].name + (h.since ? `, since ${h.since}` : ''), h.n != null && `${n0.format(h.n)} ${h.unit}`, h.note].filter(Boolean).join('. ');
  const sets = file.kinds.map((k, i) => { const list = file.hubs.filter(h => h.kind === k.id), m = new T.InstancedMesh(weld(shape[k.id]).geometry, null, list.length); m.frustumCulled = false; Object.assign(m.userData, { tone: .95, accent: [1, 2, 3][i % 3], plain: true, lift: LIFT, eachId: true, hubs: list, label: j => ({ name: list[j].name, note: note(list[j]) }) }); root.add(m); return { k, list, m }; });
  const tile = weld(group(box(1.5, .3, 1.5), at(box(.5, .5, .5), -.3, .3, -.3), at(box(.4, .9, .4), .35, .3, .2))).geometry, pads = new T.InstancedMesh(tile, null, places.length); pads.frustumCulled = false; root.add(pads);
  Object.assign(pads.userData, { tone: .9, accent: 1, plain: true, lift: LIFT + .01, eachId: true, label: j => { const p = places[j]; return { name: p.name, note: p.why, at: new T.Vector3(...on(p.lon, p.lat, land)), enter: { scene: 'section', arg: p.id === 'marseille' ? '' : p.id } }; } });
  const put = (m, j, h, s) => { o.position.set(...on(h.lon, h.lat, land)); o.quaternion.setFromUnitVectors(up, o.position.clone().normalize()); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(j, s ? o.matrix : zero); };
  const me = { root, layer: '', kinds: file.kinds, zoom: 1, slabOf, /** The plates that open, for what stands around them. */ plates: { at: places.map(p => new T.Vector3(...on(p.lon, p.lat, 1))), half: () => .75 * Math.SQRT2 * .03 * eng.cam.zoom ** -.68 }, /** For the legend. */ rows: [{ name: 'Place to open', count: () => (pads.visible ? places.length : 0), note: 'A place with its own drawing.', model: k => k.mesh(tile.clone(), { tone: .9, accent: 1 }), size: .6, node: pads }, ...sets.map(({ k, list, m }) => ({ name: k.name, count: () => (!m.visible ? 0 : me.layer ? list.length : list.filter(h => h.tier === 1 && !slabOf(h)).length), note: k.note, model: x => shape[k.id].clone(), size: .8, node: m }))],
    /** What the large signs keep clear of, in css pixels: { v: the direction, r }. */
    get spots() { const px = eng.scale() / me.zoom ** .68, on_ = me.layer ? [] : sets.filter(x => x.m.visible).flatMap(x => x.list.filter(h => h.tier === 1 && !slabOf(h))); return [...(pads.visible ? places.map(p => [p, .034]) : []), ...on_.map(h => [h, .03])].map(([p, r]) => ({ v: dir(p), r: Math.max(8, r * px) })); },
    /** Show one kind of site, or '' for the slabs and the main exchanges, or 'all', or 'years' with a year: the sites that are there by then, the new ones larger. */
    set(layer, year = me.year) { me.layer = layer; me.year = year; const then = layer === 'years', z = me.zoom ** -.68; for (const { k, list, m } of sets) { m.visible = layer === 'all' || then || layer === k.id || (!layer && k.id === 'ix'); if (!m.visible) continue; list.forEach((h, j) => put(m, j, h, then ? (!h.since || h.since > year ? 0 : (h.since === year ? .042 : .017) * z) : !layer && (h.tier > 1 || slabOf(h)) ? 0 : (layer === k.id ? .042 : .026) * [1.15, .85, .62][h.tier - 1] * z)); m.instanceMatrix.needsUpdate = true; } places.forEach((p, j) => put(pads, j, p, .03 * z)); pads.instanceMatrix.needsUpdate = true; pads.visible = !layer || layer === 'all'; eng.touch(); },
    /** Signs keep a useful size on the screen when the view comes closer. */
    follow() { const z = eng.cam.zoom; if (Math.abs(Math.log(z / me.zoom)) > .12) { me.zoom = z; me.set(me.layer); } },
    /** The best known sites of the layer, with space between them. */
    best(n = 12, gap = 1300) { const out = []; for (const h of file.hubs.filter(h => h.kind === me.layer).sort((a, b) => a.tier - b.tier || (b.n || 0) - (a.n || 0))) { if (out.length >= n) break; if (out.every(q => km(q, h) > gap)) out.push(h); } return out; },
    panel(h, { open, lib, cables, pick, close }) {
      const { box, add, go, list, behind } = card(h.name, `${kinds[h.kind].name}, ${h.city}${h.since ? `. Since ${h.since}` : ''}`, close, { open, lib }), src = file.sources[h.src], slab = slabOf(h);
      add(el('p', h.note)); if (h.n != null) { const p = el('p'); p.append(el('b', n0.format(h.n)), ` ${h.unit}`); add(p); } if (src) { const p = el('p', 'Source: '); p.append(link(src.name, src.url)); add(p); }
      if (slab) { const b = go(`Go to ${slab.name}`, () => open({ scene: 'section', arg: slab.id === 'marseille' ? '' : slab.id })); b.className = 'line'; add(b); }
      const wet = cables.filter(c => [c.p, ...(c.branches || [])].some(p => [0, p.length - 2].some(i => km(h, { lon: p[i], lat: p[i + 1] }) < 60))); if (['landing', 'ix', 'dc', 'cloud', 'cluster'].includes(h.kind)) list('Cables that land near here', wet.map(c => [go(c.name, () => pick(c)), ` ${c.year}`]));
      list('Within 60 km', file.hubs.filter(x => x !== h && km(x, h) < 60).sort((a, b) => a.tier - b.tier).slice(0, 14).map(x => [go(x.name, () => pick(x)), ` ${kinds[x.kind].name}`])); behind(TECH[h.kind]); return box;
    },
    /** A sea cable: where it lands and what is in it. */
    cable(c, { open, lib, pick, close }) {
      const { box, add, go, list, behind } = card(c.name, `Submarine cable, ${c.end ? `${c.year} to ${c.end}` : `since ${c.year}`}`, close, { open, lib }), b = go('Take a cable apart', () => open({ scene: 'assembly', arg: 'cable' })); b.className = 'line'; add(el('p', 'The route on the globe is schematic. It follows the sea between the real landing places.'), b);
      list(`${c.landings.length} landings`, c.landings.map(([name, lon, lat]) => { const far = h => km(h, { lon, lat }), h = file.hubs.filter(h => h.kind === 'landing' && far(h) < (h.city === name || h.name.startsWith(name) ? 60 : 12)).sort((a, b) => far(a) - far(b))[0]; /* the page of a neighbor would be the wrong one */ return h ? go(name, () => pick(h)) : name; }));
      behind(['submarine-fiber-cable', ...(/^(Dunant|2Africa)$/.test(c.name) ? ['sdm-submarine-cable'] : []), ...(c.year >= 1997 ? ['erbium-amplifier'] : []), ...(c.year >= 2000 ? ['wavelength-division-multiplexing'] : []), ...(c.branches?.length ? ['branching-unit'] : [])]); return box;
    },
    /** A network that reports its own status. */
    provider(p, kind, say, { open, lib, pick, close }) {
      const { box, add, go, list, behind } = card(p.name, `${kind}${p.city ? `, ${p.city}` : ''}`, close, { open, lib }), line = el('p'); line.append(link('Open the status page', p.url)); add(el('p', say), p.note && el('p', p.note), line);
      list('Sites within 60 km', file.hubs.filter(x => km(x, p) < 60).sort((a, b) => a.tier - b.tier).slice(0, 10).map(x => [go(x.name, () => pick(x)), ` ${kinds[x.kind].name}`])); behind(p.id === 'github' ? ['git'] : { exchange: ['internet-exchange', 'bgp', 'router'], carrier: ['bgp', 'router', 'optical-fiber'], research: ['bgp', 'router', 'optical-fiber'], cdn: ['cdn'], cloud: ['public-cloud', 'hyperscale-hall'], dns: ['dns'], satellite: ['gps', 'atomic-clock'] }[p.kind] || []); return box;
    },
  }; return me;
}
