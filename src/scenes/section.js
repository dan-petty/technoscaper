// A real piece of the Earth: 4 x 4 km of the north port of Marseille, taken apart into city, works and seabed,
// with the satellites above. Positions are real; the icons, masts and satellites are drawn larger than life.
import { terrain } from './terrain.js';
import place from './place.js';
import { icon as sign } from '../parts/icons-tech.js';
import { go as door } from '../core/doors.js';
import { opens } from '../core/list.js';
import { tag as label } from '../core/notes.js';

export default {
  async build(app) {
    const { kit, data, geo: images, side, arg, open } = app, list = await data('places/index').catch(() => []), go = document.createElement('select'); go.id = 'place';
    for (const p of [{ id: '', name: 'Marseille, north port' }, ...list.filter(p => p.id !== 'marseille')]) { const o = document.createElement('option'); o.value = p.id; o.textContent = p.name.replace(/, .{22,}$/, ''); go.append(o); } const firms = await data('companies/index').then(d => d.companies, () => []), offices = document.createElement('optgroup'); offices.label = 'Head offices'; for (const c of [...firms].sort((a, b) => a.name.localeCompare(b.name))) { const o = document.createElement('option'); o.value = `hq-${c.id}`; o.textContent = `${c.name}, ${c.city}`; offices.append(o); } go.append(offices); go.value = arg === 'marseille' ? '' : arg || ''; opens(go, v => open({ scene: 'section', arg: v, swap: true })); side.append(label('place', 'Place'), go);
    if (arg && arg !== 'marseille') { const c = await place(app, arg); if (go.value !== arg) { const o = document.createElement('option'); o.value = arg; o.textContent = c.title; go.prepend(o); go.value = arg; } if (/^hq-/.test(arg)) { const b = document.createElement('button'); Object.assign(b, { type: 'button', className: 'line', textContent: 'Open the technology stack' }); b.onclick = () => open({ scene: 'stack', arg: arg.slice(3) }); side.append(b); } return c; }
    const [site, shot] = await Promise.all([data('site'), images.maybe(images.photo('data/places/marseille.jpg'))]), map = shot && { tex: shot, mode: 'plan', half: site.size ? site.size.map(v => v * .005) : [20, 20] }, t = terrain(kit, site, { map }), { T, KIND, Links, box, cyl, group, at, weld, many, tube, circle, turn } = kit, { U, W, D, lift } = t, root = new T.Group(), F = Object.fromEntries(site.features.map(f => [f.id, f])), Y = m => m * U * lift;
    const city = new T.Group(), works = new T.Group(), sea = new T.Group(), sky = new T.Group(); root.add(sea, works, city, sky);
    const spot = (f, up = 0) => new T.Vector3(f.x * U, t.land(f.x * U, f.z * U) + up, f.z * U), tag = (o, name, note, to) => { o.userData.label = { name, note, enter: door(to) }; return o; };
    const path = p => { const out = []; for (let i = 0; i < p.length; i += 3) out.push([p[i] * U, Y(p[i + 1]), p[i + 2] * U]); return out; }, lines = k => site.lines.filter(l => l.kind === k);
    /** A component model, closed, scaled so that its largest side is `size`. */
    const icon = async (id, size, x, y, z, ry = 0) => { try { const mod = await import(`../parts/${id}.js`), a = mod.default(kit); a.explode(0); const b = new T.Box3().setFromObject(a), s = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()), g = new T.Group(); a.position.copy(c).negate(); const e = mod.meta.earth, hang = group(a); if (e) hang.quaternion.setFromUnitVectors(new T.Vector3(...e), new T.Vector3(0, -1, 0)); g.add(hang); hang.position.y = -new T.Box3().setFromObject(hang).min.y; g.scale.setScalar(size / Math.max(s.x, s.y, s.z)); g.rotation.y = ry; g.position.set(x, y, z); return tag(g, mod.meta.name, mod.meta.caption, `assembly:${id}`); } catch (e) { console.warn(`section: no model ${id}: ${e.message}`); return null; } };

    // City: land sheet, sea surface, streets, buildings, masts, cranes.
    const crust = .5, dc = ['mrs2', 'mrs3', 'mrs4'].map(k => F[k]), special = site.buildings.filter(b => dc.some(f => t.holds(b, f.x, f.z))), plain = site.buildings.filter(b => !special.includes(b));
    city.add(t.sheet(t.land, crust), t.city(plain, { plain: true }), t.city(special, { tone: .35, accent: 1, label: { name: 'Port data centers', note: F.mrs3.note, enter: door('assembly:datacenter') } }));
    const roads = k => site.roads.filter(r => k.includes(r.k) && !r.t && !(r.s && r.k === 'rail')).map(r => t.drape(r.p)); city.add(new Links(roads(['motorway', 'primary']), 'ink', { width: 1.1, alpha: .55, hidden: 0 }), new Links(roads(['street']), 'ghost', { width: .6, alpha: .3, hidden: 0 }), new Links(roads(['rail']), 'ghost', { width: .9, alpha: .6, dash: [3, 2], hidden: 0 }));
    const cells = site.features.filter(f => f.kind === 'cell_mast'), mast = weld(group(cyl(.05, .025, 1, {}, 6), ...[0, 1, 2].map(i => turn(at(box(.07, .3, .035), 0, .68, .08), 0, i * 2.094, 0)))).geometry; // real place and height, twice as tall
    city.add(many(mast, cells.map(f => { const p = spot(f), h = Math.max(.8, Y(f.h) * 1.7); return [p.x, p.y, p.z, 0, 1.5, h, 1.5]; }), { tone: .15, accent: 2, plain: true, label: i => ({ name: cells[i].name, note: cells[i].note, enter: door('assembly:cellmast') }) }));
    const cranes = site.features.filter(f => f.kind === 'crane' && /gantry/.test(f.name)), gantry = weld(group(...[[-.1, -.12], [.1, -.12], [-.1, .12], [.1, .12]].map(([x, z]) => at(box(.03, .8, .03), x, 0, z)), at(box(.05, .05, 1.1), 0, .8, .15), at(box(.24, .05, .28), 0, .5, 0), at(box(.03, .4, .03), 0, .8, -.1))).geometry;
    city.add(many(gantry, cranes.map(f => { const p = spot(f); return [p.x, p.y, p.z, -2.3, 1.3]; }), { tone: .5, accent: 3, plain: true, label: i => ({ name: cranes[i].name, note: cranes[i].note }) }));
    const big = F['mast-2650690'], tower = sign(kit, 'mast'); { const p = spot(big); tower.scale.setScalar(2.2); tower.position.copy(p); tag(tower, big.name, big.note, 'assembly:cellmast'); city.add(tower); } // the mast with a name stands free at the edge of the city
    const tops = ['mast-877966', 'mast-467929', 'mast-590866', 'mast-499162', 'mast-3078201'].map(k => F[k]).filter(Boolean).map(f => spot(f, Math.max(.8, Y(f.h) * 1.7))); tops.unshift(spot(big, 2.3)); for (const p of tops) city.add(at(new Links([.7, 1.4, 2.1].map(r => circle(r, 0, 48)), 'radio', { hidden: 0 }), p.x, p.y, p.z));

    // The sea is a sheet when the block is closed. Apart, it goes away, so that the seabed shows.
    const water = at(box(2 * W, .16, 2 * D, { kind: KIND.water, tone: .7, cast: false, map }), 0, -.17, 0); city.add(water);

    // Works: what runs under the port, at its real depth.
    const pipe = (l, r, hint, to) => tag(tube(path(l.p), r, hint, Math.min(160, l.p.length)), l.name, l.note, to);
    for (const l of lines('gallery')) works.add(pipe(l, .2, { tone: .6 }), new Links([path(l.p)], 'signal', { pulse: [0, 0, 0] }));
    for (const l of lines('outfall_bore')) works.add(pipe(l, .05, { tone: .5 })); for (const l of lines('cooling_pipe')) works.add(at(pipe(l, .06, { tone: .8 }), .16, 0, 0)); for (const l of lines('bore')) works.add(new Links([path(l.p)], /2Africa/.test(l.name) ? 'fibre' : 'ghost'));
    for (const l of lines('fibre_duct')) works.add(pipe(l, .05, { tone: .95, accent: 1 }, 'assembly:streetduct'), new Links([[...path(l.p).map(p => [p[0], p[1] + .07, p[2]]), [F.mrs3.x * U + .3, .05, F.mrs3.z * U + .8]]], 'fibre'));
    const slot = (f, to) => at(box(.5, .34, .5, { tone: .4, accent: 1, label: { name: f.name, note: f.note, enter: door(to) } }), f.x * U, -.3, f.z * U); works.add(slot(F.bmh, 'assembly:manhole'), slot(F.k2c, 'assembly:streetduct'), at(box(1.1, .3, 2, { tone: .3, accent: 1, label: { name: F.mrs3.name, note: F.mrs3.note, enter: door('assembly:datacenter') } }), F.mrs3.x * U, -.3, F.mrs3.z * U));

    // Seabed: measured depths at sea, rock under the land, and the two 2Africa segments on the bottom.
    const relief = (x, z) => { const h = t.height(x, z); return h < 0 ? h : Math.max(-.4, t.land(x, z) - crust); }; const rock = t.block(relief, -4.2, { tone: .35 }); sea.add(rock); // a dark ground tone means seabed or bare rock
    for (const l of lines('power_cable')) sea.add(tag(tube(path(l.p).map(q => [q[0], relief(q[0], q[2]) + .05, q[2]]), .055, { tone: .15, accent: 3 }, Math.min(160, l.p.length)), l.name, l.note)); // in the ground, a few meters deep
    for (const l of lines('submarine_cable')) { const p = path(l.p).map(q => [q[0], relief(q[0], q[2]) + .05, q[2]]); sea.add(tag(tube(p, .05, { tone: .1, accent: 1, plain: true }, 160), l.name, l.note, 'assembly:cable'), new Links([p.map(q => [q[0], q[1] + .06, q[2]])], 'fibre')); }

    // Icons: larger than life.
    const arenc = F['sub-arenc'], [geo, gps, leo, ship, cable, station] = await Promise.all([icon('geosat', 13, -20, 0, -9, .5), icon('gpssat', 10, 2.5, 0, -22, .3), icon('leosat', 9, 15, 0, -18, .4), icon('cableship', 6.5, -14.5, .02, 6.5, -.5), icon('cable', 9, -27, 0, 17), icon('transformer', 4.6, arenc.x * U, relief(arenc.x * U, arenc.z * U), arenc.z * U)]); if (station) sea.add(station);
    const cap = F['sub-capjanet']; sea.add(at(box(.8, .4, .8, { tone: .2, accent: 3, label: { name: cap.name, note: cap.note, enter: door('assembly:transformer') } }), cap.x * U, relief(cap.x * U, cap.z * U), cap.z * U));
    const ties = new Links([], 'guide'), beams = new Links([], 'radio'), onward = new Links([], 'fibre'), rise = new Links([], 'fibre'); sky.add(ties, beams, onward, rise);
    const shore = lines('submarine_cable').map(l => { const b = path(l.p)[0]; return [b, [b[0], relief(b[0], b[2]) + .11, b[2]]]; }), home = [F.mrs3.x * U, F.mrs3.z * U]; /* where a sea cable meets its bore, and the data center */ for (const o of [geo, gps, leo, cable]) if (o) sky.add(o); if (ship) city.add(ship);
    const up = { city: 0, works: 0, sea: 0 }, V = (x, y, z) => new T.Vector3(x, y, z), mid = o => new T.Box3().setFromObject(o).getCenter(V());
    const content = {
      root, title: 'Marseille', credits: site.attribution, caption: 'Marseille north port, 4 by 4 km: where the 2Africa cable comes ashore', start: .6, calm: [rock], radius: 52, view: { target: [0, 5, 0], height: 66, aspect: 1.3 },
      explode(e) {
        up.city = 16 * e; up.works = 0; up.sea = -7 * e; water.visible = e < .08; city.position.y = up.city; works.position.y = up.works; sea.position.y = up.sea; const lift = up.city + 8 + 4 * e;
        if (geo) geo.position.y = lift + 5; if (gps) gps.position.y = lift + 3; if (leo) leo.position.y = lift - 2; if (cable) cable.position.y = up.sea + .2;
        ties.set(e > .02 ? [[W, D], [W, -D]].map(([x, z]) => [[x, up.city, z], [x, up.sea, z]]) : []); if (cable) onward.set([[[-W, up.sea + relief(-W, 14.2) + .1, 14.2], [-23.2, up.sea + .2, 15.8]]]); // the cable goes on into its model
        rise.set(e > .02 ? [...shore.map(([a, b]) => [[b[0], up.sea + b[1], b[2]], a]), [[home[0], 0, home[1]], [home[0], up.city + t.land(...home), home[1]]]] : []); /* from the seabed into the bore, and from the duct into the data center */
        root.updateMatrixWorld(true); if (geo && gps && leo && ship) { const s = mid(ship), top = V(s.x, s.y + 1, s.z), m = tops[0].clone(); m.y += up.city; beams.set([[mid(geo), top], [mid(gps), m]]); }
      },
      callouts: () => {
        const list = [], add = (text, sub, f, to) => f && list.push({ n: list.length + 1, text, sub, enter: door(to), at: f }), on = (g, v) => () => V(v.x, v.y + g.position.y, v.z), of = o => o && (() => mid(o)), pt = (k, i) => { const p = lines(k)[0].p, j = Math.floor(p.length / 3 * i) * 3; return V(p[j] * U, Y(p[j + 1]), p[j + 2] * U); };
        add('Geostationary satellite', '35,786 km up', of(geo), 'assembly:geosat'); add('GPS satellite', '20,200 km up', of(gps), 'assembly:gpssat'); add('Broadband satellite', 'about 500 km up', of(leo), 'assembly:leosat'); add('Cable ship', null, of(ship), 'assembly:cableship'); add('Data center MRS3', 'in an unfinished U-boat bunker', on(city, spot(F.mrs3, .7)), 'assembly:datacenter'); add('Mobile mast', '4G and 5G', of(tower), 'assembly:cellmast'); add('Container cranes', null, on(city, spot(F['crane-3'], .8))); add('CMA CGM tower', '144 m', on(city, spot(F['tower-cma'], 2.4)));
        add('Landing chambers', 'sea cable meets land cable', on(works, V(F.bmh.x * U, .1, F.bmh.z * U)), 'assembly:manhole'); add('Galerie de la Mer', 'mine drain, finished in 1907', on(works, pt('gallery', .6))); add('Arenc substation', '225 kV', of(station), 'assembly:transformer'); add('2Africa cable', 'planned route, 2020 permit', on(sea, (p => V(p.x, relief(p.x, p.z) + .1, p.z))(pt('submarine_cable', .55))), 'tech:sdm-submarine-cable'); add('Armored sea cable', null, of(cable), 'assembly:cable');
        return list;
      },
    };
    return content;
  },
};
