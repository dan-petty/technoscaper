// The whole Earth: real coastlines and relief, submarine cables, technology hubs, headquarters, and satellites.
// Day, night and satellites follow the real clock. Satellite places come from the orbits of the data file. Cable routes are schematic.
// "Take apart" moves the orbits from a compressed scale (close to the globe) to their true distance.
import { load, providers, kinds } from '../live/status.js';
import { board } from '../board.js';
import { library, years } from '../core/tech.js';
import { hubs, km, LAYERS } from './hubs.js';
import { subsolar } from '../core/sun.js';
import { go, ORBIT } from '../core/doors.js';
const RAD = Math.PI / 180, MAX_EDGE = 5, LAND = 1.012;
const on = (lon, lat, r = 1) => [r * Math.cos(lat * RAD) * Math.sin(lon * RAD), r * Math.sin(lat * RAD), r * Math.cos(lat * RAD) * Math.cos(lon * RAD)];
const mix = (a, b, t) => a + (b - a) * t, tip = lat => Math.min(2.55, Math.max(.6, (90 - lat) * RAD)); // tip: the tilt of the view that shows a latitude well

/** Flat [lon, lat, ...] rings to a raised shell with side walls. Long edges are split, so the shell follows the sphere. */
function shell({ T, mesh }, rings, top, bottom, hint) {
  const pos = [], nor = [], tri = (a, b, c, d = 0) => {
    const l = [[a, b, c], [b, c, a], [c, a, b]].map(([p, q, r]) => [(p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2, p, q, r]).sort((x, y) => y[0] - x[0] || x[1][0] - y[1][0])[0];
    if (l[0] > MAX_EDGE ** 2 && d < 24) { const m = [(l[1][0] + l[2][0]) / 2, (l[1][1] + l[2][1]) / 2]; tri(l[1], m, l[3], d + 1); tri(m, l[2], l[3], d + 1); return; }
    for (const p of [a, b, c]) { const v = on(p[0], p[1], top); pos.push(...v); nor.push(v[0] / top, v[1] / top, v[2] / top); }
  };
  for (const flat of rings) {
    let p = []; for (let i = 0; i < flat.length; i += 2) p.push(new T.Vector2(flat[i], flat[i + 1])); if (p.length > 3 && p[0].equals(p.at(-1))) p.pop(); if (p.length < 3) continue; if (T.ShapeUtils.isClockWise(p)) p.reverse();
    for (const f of T.ShapeUtils.triangulateShape(p, [])) tri(...f.map(i => [p[i].x, p[i].y]));
    if (bottom) p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if ((Math.abs(a.x) > 179.9 && a.x === b.x) || (a.y < -89 && b.y < -89)) return; const q = [on(a.x, a.y, bottom), on(b.x, b.y, bottom), on(b.x, b.y, top), on(a.x, a.y, top)], n = new T.Vector3().subVectors(new T.Vector3(...q[1]), new T.Vector3(...q[0])).cross(new T.Vector3(...q[2])).normalize().toArray(); for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(...q[k]); nor.push(...n); } });
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return mesh(g, hint);
}

// Seven headquarters. Five stand close together, so each marker moves by [lon, lat] degrees and a line leads to the true place.
const HQ = [['alphabet', 'Alphabet', 37.422, -122.0841, -13, 5, 'Mountain View'], ['apple', 'Apple', 37.3349, -122.009, -10, -8, 'Cupertino'], ['meta', 'Meta', 37.4848, -122.1484, -16, -2, 'Menlo Park'], ['nvidia', 'NVIDIA', 37.3707, -121.9638, -3, -11, 'Santa Clara'], ['microsoft', 'Microsoft', 47.6397, -122.1283, -9, 8, 'Redmond'], ['amazon', 'Amazon', 47.6153, -122.3384, -1, 9, 'Seattle'], ['tesla', 'Tesla', 30.2223, -97.6171, 1, -8, 'Austin']];

export default {
  async build({ kit, data, eng, geo, still, refresh, side, open, setArg, arg = '' }) {
    const { T, KIND, Links, box, cyl, group, at, weld, many, mesh } = kit, d = await data('world'), root = new T.Group();
    const globe = [mesh(new T.SphereGeometry(1, 128, 64), { kind: KIND.water, tone: .7 }), shell(kit, d.land, LAND, .998, { kind: KIND.ground, tone: .9, plain: true })]; root.add(...globe, shell(kit, d.water || [], LAND + .0012, 0, { kind: KIND.water, tone: .7, cast: false }));

    // Photos and relief arrive after the first picture: the drawn globe is complete without them.
    let content; const small = eng.w < 900 ? '-s' : '', { photo, heights, heightTexture, maybe } = geo, about = await maybe(data('earth/index')), credits = [...d.attribution, ...Object.values(about?.sources || {}).map(s => ({ text: [s.name, s.attribution, s.notice].filter(Boolean).map(t => t.replace(/\.$/, '')).join('. '), licence: s.licence, licenceUrl: s.licenceUrl, url: s.url }))];
    const relief = async size => { const high = await maybe(heights(`data/earth/height${size}.png`)); if (high) for (const m of globe) if (m.userData.map) m.userData.map.high = { tex: (high.tex ??= heightTexture(high, true)), strength: high.w / (2 * Math.PI) / (d.earthRadiusKm * 1000) * 9, step: 1 / high.w }; if (content && eng.content === content) eng.touch(); };
    const skin = (async () => {
      if (!about) return; const [day, night] = await Promise.all([maybe(photo(`data/earth/color${small}.jpg`, true)), maybe(photo(`data/earth/night${small}.jpg`, true))]);
      if (day) for (const m of globe) m.userData.map = { tex: day, night, mode: 'globe' }; await relief(still ? small : '-s'); // the large height map comes when the view goes closer
      if (content && eng.content === content) { eng.index(); refresh(); } // the photos can arrive before the rest of the scene
    })(); let fine = !!small || still;

    // Cables follow the sea routes of the data file, just above the water.
    const arc = p => { const out = []; for (let i = 0; i < p.length; i += 2) { const b = new T.Vector3(...on(p[i], p[i + 1])); if (out.length) { const a = out.at(-1).clone().normalize(), n = Math.ceil(a.angleTo(b) / (2 * RAD)); for (let k = 1; k < n; k++) out.push(a.clone().lerp(b, k / n).normalize().multiplyScalar(1.004)); } out.push(b.multiplyScalar(1.004)); } return out; };
    const old = d.cables.filter(c => c.end), now = d.cables.filter(c => !c.end), all = (list, k) => list.flatMap(c => (c[k] || []).map(arc));
    root.add(new Links(now.map(c => arc(c.p)).concat(all(now, 'branches')), 'fibre', { hidden: 0 }), new Links(all(now, 'overland').concat(all(now, 'pending')), 'assembly', { hidden: 0 }), new Links(old.map(c => arc(c.p)).concat(all(old, 'branches')), 'ghost', { hidden: 0 }));
    const ways = d.cables.map(c => ({ c, paths: [c.p, ...(c.branches || [])].map(arc) })), mark = new Links([], 'signal', { hidden: 0, width: 7, edgeWidth: 1.5, get edge() { return eng.style?.css.paper || '#000'; }, get color() { return eng.style?.css.ink || '#fff'; } }); root.add(mark); // mark: the cable that the page beside the globe is about
    const up = new T.Vector3(0, 1, 0), o = new T.Object3D(), [file, places] = await Promise.all([data('hubs'), maybe(data('places/index'))]), sites = hubs({ kit, eng, still }, file, places || [], on, LAND); root.add(sites.root); credits.push(...file.attribution, ...((await maybe(data('status')))?.attribution || []));

    // Headquarters: click one to open its stack.
    const tower = weld(group(box(.026, .085, .026), at(box(.026, .045, .026), .03, 0, 0), at(box(.08, .007, .046), .013, -.007, 0))).geometry, seat = HQ.map(([id, name, lat, lon, dx, dy, city]) => { const m = mesh(tower, { tone: .95, accent: 2, label: { name, note: 'Headquarters. The drawing opens its technology stack.', enter: { scene: 'stack', arg: id } } }), foot = new T.Vector3(...on(lon, lat, LAND)), p = new T.Vector3(...on(lon + dx, lat + dy, LAND + .012)); m.position.copy(p); m.quaternion.setFromUnitVectors(up, p.clone().normalize()); root.add(m); return { name, city, m, p, foot }; });
    const stems = new Links(seat.map(s => Array.from({ length: 9 }, (_, k) => s.foot.clone().lerp(s.p, k / 8).normalize().multiplyScalar(LAND + .006))), 'assembly', { hidden: 0 }) /* from each model to its real town, along the ground */, towers = on => { for (const { m } of seat) m.visible = on; stems.visible = on; }; root.add(stems);

    const epoch = Date.parse(d.epoch), fixed = Date.parse(new URLSearchParams(location.search).get('time') || ''), sunAt = new T.Vector3(); let speed = 1, start = fixed || Date.now(), since = performance.now(), idle = 0; const clock = () => start + (fixed && speed === 1 ? 0 : (performance.now() - since) * speed); // ms since 1970
    // Provider status stands on the home place of each network: a ring when all is well, a tall beacon when something is wrong.
    const home = providers.filter(p => p.lat != null), ringG = kit.washer(.017, .011, .004, {}, 20).geometry, lamp = weld(group(cyl(.004, .004, .07, {}, 8), at(kit.ball(.012, {}, 12), 0, .075, 0))).geometry, calm = new T.InstancedMesh(ringG, null, home.length), alarm = new T.InstancedMesh(lamp, null, home.length), zero = new T.Matrix4().makeScale(0, 0, 0); let records = [];
    const bad = r => r && !['ok', 'unknown'].includes(r.level), told = i => { const p = home[i], r = records.find(x => x.id === p.id); const says = r ? `${r.text} Read ${when(r)}.` : 'No reading yet.'; return { name: p.name, note: `${kinds[p.kind]}. ${says}`, says, act: () => choose(p) }; }, when = r => new Date(r.at).toLocaleString('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' }) + ' UTC';
    for (const m of [calm, alarm]) { m.frustumCulled = false; root.add(m); } Object.assign(calm.userData, { tone: .9, accent: 3, plain: true, eachId: true, label: told }); Object.assign(alarm.userData, { kind: KIND.signal, tone: .5, plain: true, eachId: true, label: told });
    const lights = list => { records = list; home.forEach((p, i) => { o.position.set(...on(p.lon, p.lat, LAND)); o.quaternion.setFromUnitVectors(up, o.position.clone().normalize()); o.updateMatrix(); const b = bad(list.find(r => r.id === p.id)); calm.setMatrixAt(i, b ? zero : o.matrix); alarm.setMatrixAt(i, b ? o.matrix : zero); }); calm.instanceMatrix.needsUpdate = alarm.instanceMatrix.needsUpdate = true; side.board?.(list); eng.touch(); };
    const stop = new AbortController(), pick = document.createElement('select'), slot = document.createElement('div'); pick.setAttribute('aria-label', 'Sites on the globe'); for (const [id, name] of [LAYERS[0], ...file.kinds.map(k => [k.id, `${k.name} (${file.hubs.filter(h => h.kind === k.id).length})`]), LAYERS[1]]) pick.append(Object.assign(document.createElement('option'), { value: id, textContent: name }));
    pick.onchange = () => { choose(null); sites.set(pick.value); towers(!pick.value); setArg(pick.value); $cap(); const h = sites.best()[0]; if (h) turnTo(h); refresh(); }; const layer = file.kinds.some(k => k.id === arg) || arg === 'all' ? arg : ''; pick.value = layer; sites.set(layer); towers(!layer);
    const lib = await library(data), turnTo = h => eng.fly({ az: h.lon * RAD, pol: tip(h.lat) }, still ? 0 : 700);
    /** Show the page about a site, a cable or a provider, or none. */
    const choose = x => { const doors = { open, lib, cables: now, pick: x => { if (!x.landings) turnTo(x); choose(x); }, close: () => choose(null) }; slot.replaceChildren(...(!x ? [] : [x.landings ? sites.cable(x, doors) : home.includes(x) ? sites.provider(x, kinds[x.kind], told(home.indexOf(x)).says, doors) : sites.panel(x, doors)])); mark.set(x?.landings ? ways.find(w => w.c === x).paths : []); refresh(); eng.touch(); };
    const words = () => { const k = file.kinds.find(k => k.id === sites.layer); return k ? `${k.note} Click a sign for its story and its source.` : null; }, $cap = () => { const c = document.getElementById('cap'); if (c) c.textContent = words() || content.caption; };
    // The clock of the picture: the real time, or faster to see the night move.
    const time = document.createElement('label'), shown = document.createElement('output'), pace = document.createElement('select'); pace.setAttribute('aria-label', 'Speed of time'); for (const [v, n] of [[1, 'Real time'], [60, '1 minute a second'], [600, '10 minutes a second'], [3600, '1 hour a second']]) pace.append(Object.assign(document.createElement('option'), { value: v, textContent: n })); time.append(shown, pace);
    pace.onchange = () => { const v = +pace.value; start = v === 1 ? fixed || Date.now() : clock(); since = performance.now(); speed = v; idle = 1; }; const tell = () => { shown.textContent = when({ at: clock() }); }; tell();
    side.append(pick, time, slot, board(side, { kinds, when, bad })); lights(await load('data/', { signal: stop.signal, onUpdate: still ? undefined : lights }).catch(() => []));

    // One small model for each satellite group. y points away from the Earth.
    const wing = (w, l, x) => at(box(l, .06, w), x, 0, 0), shape = [
      weld(group(box(.5, .6, .5), wing(.4, 1.3, 1), wing(.4, 1.3, -1))), weld(group(box(.5, .5, .5), wing(.35, 1.5, 1.1), wing(.35, 1.5, -1.1))),
      weld(group(box(.6, .8, .6), wing(.5, 2, 1.4), wing(.5, 2, -1.4), at(cyl(.1, .42, .18, {}, 16), 0, -.3, 0))), weld(group(box(1, .22, .7), at(box(.5, .1, 1.5), 0, .1, 1))),
      weld(group(box(2.2, .16, .16), ...[-1, -.72, .72, 1].map(x => at(box(.2, .05, 1.5), x, .05, 0)), box(.7, .3, .3))), weld(group(cyl(.3, .3, 1.5, {}, 16), at(box(.5, .05, 1), .6, .6, 0), at(box(.5, .05, 1), -.6, .6, 0)))].map(m => m.geometry), size = [.024, .024, .026, .009, .04, .03];
    const Re = d.earthRadiusKm, squeeze = alt => .03 + .6 * Math.log(1 + 14 * alt / Re) / Math.log(1 + 78), reach = (a, t) => 1 + mix(squeeze(a - Re), (a - Re) / Re, t * t);
    const fleets = d.satGroups.map((g, k) => { const s = d.sats.slice(g.start, g.start + g.count), m = new T.InstancedMesh(shape[k], null, s.length); m.frustumCulled = false; Object.assign(m.userData, { tone: k === 3 ? .55 : .95, accent: k === 3 ? 0 : k === 2 ? 2 : 1, cast: false, plain: true, label: i => ({ name: g.names?.[i] || g.name, note: g.name === 'ISS' || g.name === 'Hubble' ? `${g.note}. It talks to the ground through relay satellites.` : g.note, enter: go(ORBIT[g.name]) }) }); root.add(m); return { g, s, m, k }; });
    const place = ([, inc, raan, arg, a], hours, t, v) => { // circular orbit in the frame that turns with the Earth
      const n = Math.sqrt(d.muKm3s2 / a ** 3) / RAD * 3600, i = inc * RAD, q = .0010826 * (d.earthRadiusKm / a) ** 2 * n * hours, u = (arg + n * hours + q * (3 - 3.75 * Math.sin(i) ** 2)) * RAD, w = (raan - q * 1.5 * Math.cos(i) - d.gmstDeg - 15.04107 * hours) * RAD, /* the bulge of the Earth turns the orbit */ r = reach(a, t), x = Math.cos(w) * Math.cos(u) - Math.sin(w) * Math.sin(u) * Math.cos(i), y = Math.sin(w) * Math.cos(u) + Math.cos(w) * Math.sin(u) * Math.cos(i); return v.set(y * r, Math.sin(u) * Math.sin(i) * r, x * r); };
    let t = 0, hours = (clock() - epoch) / 36e5; const p = new T.Vector3(), rings = new Links([], 'orbit'), beams = new Links([], 'radio'), basis = new T.Matrix4(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(); root.add(rings, beams);
    const grow = () => Math.min(2, Math.max(1, 680 / Math.min(eng.w, eng.h))); // a satellite stays a shape on a small screen
    const move = () => { for (const { m } of seat) m.scale.setScalar(grow()); for (const { s, m, k } of fleets) { s.forEach((q, i) => { place(q, hours, t, p); Y.copy(p).normalize(); X.crossVectors(up, Y).normalize(); Z.crossVectors(X, Y); const c = size[k] * mix(k === 3 ? 1 : grow(), k === 3 ? 1.6 : 2.6, t * t); basis.makeBasis(X, Y, Z).scale(new T.Vector3(c, c, c)).setPosition(p); m.setMatrixAt(i, basis); }); m.instanceMatrix.needsUpdate = true; } };
    const orbits = () => { const planes = new Map(); for (const { s, k } of fleets) if (k < 2 || k > 3) for (const q of s) { const key = `${k}:${Math.round(q[2] / (k === 1 ? 40 : 30))}`; if (!planes.has(key)) planes.set(key, q); } planes.set('geo', [2, 0, 0, 0, 42164]);
      rings.set([...planes.values()].map(q => Array.from({ length: 121 }, (_, i) => place([0, q[1], q[2], i * 3, q[4]], hours, t, new T.Vector3())))); };
    const ground = (n, r = LAND) => { const h = d.hubs.find(x => x.name === n) || d.hubs[0]; return new T.Vector3(...on(h.lon, h.lat, r)); };
    const high = fleets[2], relay = () => { const h = ground('Marseille').normalize(); let best = 0, dot = -1; high.s.forEach((q, i) => { const c = place(q, hours, 1, new T.Vector3()).normalize().dot(h); if (c > dot) { dot = c; best = i; } }); return best; }, r = relay();
    const link = () => beams.set(sites.layer ? [] : [[ground('Marseille'), place(high.s[r], hours, t, new T.Vector3())]]);
    const near = v => (v.clone().normalize().dot(eng.cam.position.clone().sub(eng.ctl.target).normalize()) > .12 ? v : null), cable = n => { // its label holds on where no other cable is near, so that it cannot name the wrong one
      const c = d.cables.find(x => x.name === n); if (!c) return null; const own = arc(c.p), rest = [...d.cables.filter(x => x !== c).flatMap(x => [x.p, ...(x.branches || [])]), ...(c.branches || [])].flatMap(arc), free = own.map((v, i) => ({ v, i, d: Math.min(i, own.length - 1 - i) < own.length * .12 ? 0 : rest.reduce((m, q) => Math.min(m, q.distanceToSquared(v)), 9) })).sort((a, b) => b.d - a.d), best = []; for (const f of free) if (best.length < 5 && best.every(b => Math.abs(b.i - f.i) > own.length * .1)) best.push(f);
      return { c, at: () => best.map(b => near(b.v)).find(Boolean) || null, also: () => best.map(b => near(b.v)).filter(Boolean) }; };
    const star = d.satGroups.find(g => g.name === 'Starlink'), stamp = new Date(d.epoch).toLocaleString('en', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC', timeZoneName: 'short' });
    content = {
      root, end: () => stop.abort(), title: 'World', caption: `Click a headquarters to open its stack. Night and satellites are where they are now (${star.count} of ${star.inCatalogue.toLocaleString('en')} Starlink shown, orbits of ${stamp}). Cable routes are schematic.`, credits, start: 0, radius: 8, sun: () => { const { lat, lon } = subsolar(clock()); return sunAt.set(...on(lon, lat)); }, view: { target: [0, 0, 0], height: 3.75, az: -42 * RAD, aspect: 1.2 },
      explode(v) { t = v; content.view.height = mix(3.75, 14.6, v * v); if (eng.content === content) { eng.view.height = content.view.height; eng.fit(); } move(); orbits(); link(); },
      globe: true, act(o, hit) { const h = o.userData.hubs?.[hit?.index]; return h && (() => choose(h)); }, click() { if (slot.childNodes.length) choose(null); },
      /** A sea cable is a line, so the nearest one within a few pixels counts. */
      find(x, y, o) { if (o) return null; let best = null, far = 7; for (const { c, paths } of ways) for (const p of paths) { let a = null; for (const v of p) { const b = near(v) && eng.project(v); if (a && b) { const u = b.x - a.x, w = b.y - a.y, t = Math.max(0, Math.min(1, ((x - a.x) * u + (y - a.y) * w) / (u * u + w * w || 1))), q = Math.hypot(a.x + u * t - x, a.y + w * t - y); if (q < far) { far = q; best = c; } } a = b; } } return best && { name: best.name, note: `Submarine cable, ${best.end ? `${best.year} to ${best.end}` : best.year}. ${best.landings.length} landings.`, act: () => choose(best) }; },
      tick(dt) { sites.follow(); if (!fine && eng.cam.zoom > 1.9) { fine = true; skin.then(() => relief('')); } idle += dt; if (!dt || (speed === 1 && idle < .25)) return; idle = 0; hours = (clock() - epoch) / 36e5; move(); link(); orbits(); tell(); eng.touch(); },
      callouts: () => { let n = 0; if (sites.layer && sites.layer !== 'all') return sites.best().map(h => ({ n: ++n, act: () => choose(h), text: h.name.replace(/ (cable landing|teleport)$/, ''), /* the layer already says it */ sub: h.n != null ? `${h.n.toLocaleString('en')} ${h.unit}` : h.since ? `since ${h.since}` : null, at: () => near(new T.Vector3(...on(h.lon, h.lat, LAND + .02))) })); const list = seat.map(s => ({ n: ++n, text: s.name, sub: s.city, node: s.m, at: () => s.p /* the picture shows if it is in view */ })); for (const x of ['Marseille', 'Fortaleza', 'Lagos']) { const h = d.hubs.find(h => h.name === x); if (!h) continue; const slab = (places || []).find(p => km(p, h) < 25), hub = file.hubs.filter(q => km(q, h) < 25).sort((a, b) => (b.kind === 'landing') - (a.kind === 'landing') || a.tier - b.tier)[0]; list.push({ n: ++n, text: x, enter: slab && { scene: 'section', arg: slab.id === 'marseille' ? '' : slab.id }, act: slab || !hub ? undefined : () => choose(hub), at: () => near(ground(x, 1.04)) }); }
        for (const x of ['MAREA', 'EllaLink', 'Equiano']) { const c = cable(x); if (c) list.push({ n: ++n, text: x, sub: `cable, ${c.c.year}`, act: () => choose(c.c), at: c.at, also: c.also }); }
        const spot = (k, i) => { fleets[k].m.getMatrixAt(i, basis); return new T.Vector3().setFromMatrixPosition(basis); }, off = v => { const e = eng.cam.position.clone().sub(eng.ctl.target).normalize(), d = v.dot(e); return { side: Math.sqrt(Math.max(0, v.lengthSq() - d * d)), front: d > 0 }; }, // how far a satellite stands beside the Earth in the picture
          seen = (k, i) => () => { const v = spot(k, i), o = off(v); return o.front || o.side > 1.02 ? v : null; };
        // Any satellite of a group can carry its name: one beside the Earth, and the same one for as long as it stays there.
        const free = k => { let on = 0; return () => { const far = i => { const v = spot(k, i); return off(v).side * (Math.abs(v.y) > .35 * v.length() ? 1 : .5) * (v.distanceTo(spot(2, r)) > .5 ? 1 : .6); }; /* clear of the belt above the equator */ if (far(on) < 1.2) { const all = fleets[k].s.map((_, i) => [far(i), i]).sort((a, b) => b[0] - a[0]); on = all[0][1]; } return spot(k, on); }; };
        return [...list, { n: ++n, text: high.g.names[r], sub: 'geostationary satellite', ring: true, enter: go(ORBIT.Geostationary), at: seen(2, r) }, { n: ++n, text: 'ISS', sub: 'space station', note: 'International Space Station. It talks to the ground through relay satellites.', ring: true, enter: go(ORBIT.ISS), at: seen(4, 0) }, { n: ++n, text: 'GPS satellite', ring: true, enter: go(ORBIT.GPS), at: free(0) }]; },
    };
    // Asked for the places of one technology: large pins, and the globe turns to the first one.
    const tech = arg.startsWith('tech-') && (await library(data)).get(arg.slice(5)), spots = (tech?.places || []).filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lon));
    if (spots.length) {
      const flag = weld(group(cyl(.006, .006, .16, {}, 10), at(kit.ball(.026, {}, 16), 0, .17, 0))).geometry, top = p => new T.Vector3(...on(p.lon, p.lat, LAND + .17));
      for (const p of spots) { const m = mesh(flag, { kind: KIND.signal, tone: .5, label: { name: p.name, note: p.why, enter: { scene: 'tech', arg: tech.id } } }); m.position.set(...on(p.lon, p.lat, LAND)); m.quaternion.setFromUnitVectors(up, m.position.clone().normalize()); root.add(m); }
      Object.assign(content, { title: `${tech.name}: places`, caption: `${tech.name}, ${years(tech)}. ${spots.length === 1 ? 'One place' : `${spots.length} places`} in its story.`, credits: [...tech.refs.map(r => ({ text: r.title, url: r.url, what: r.publisher })), ...content.credits], callouts: () => spots.map((p, i) => ({ n: i + 1, text: p.name, enter: { scene: 'tech', arg: tech.id }, at: () => near(top(p)) })) }); content.view.az = spots[0].lon * RAD; content.view.pol = tip(spots[0].lat);
    }
    if (layer) { content.caption = words(); const h = sites.best()[0]; if (h) Object.assign(content.view, { az: h.lon * RAD, pol: tip(h.lat) }); } if (still) await skin; return content;
  },
};
