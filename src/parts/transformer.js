import { pack } from './rack.js';
// An oil-filled power transformer. The tank is long in x; high-voltage bushings stand at the back.
export const meta = {
  id: 'transformer', name: 'Power transformer', tier: 'Surface', caption: 'A substation transformer changes the voltage between the long-distance grid and the local network.',
  source: ['https://www.energy.gov/sites/default/files/Large%20Power%20Transformer%20Study%20-%20June%202012_0.pdf', 'http://www.hctns.com/wppresent/pdf/32MVA.pdf', 'https://ieema.org/wp-content/uploads/2020/07/TManual-Chapter-02.pdf'],
  view: { target: [0, 5.6, 0], height: 15, radius: 15 },
};
export default k => {
  const { T, KIND, box, slab, cyl, group, at, turn, many, weld, extrude, tube, washer, ring, bar, revolve, roundRect, mesh, helix, assembly } = k, Q = Math.PI / 2;
  const b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), g1 = (w, h, d) => box(w, h, d).geometry, each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), xs = [-1, 1];
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], alongX = o => turn(o, 0, 0, -Q), alongZ = o => turn(o, Q, 0, 0);
  const TL = 5.8, TW = 2.2, Y0 = .42, TH = 3.2, Y1 = Y0 + TH; // tank length, width, floor and rim
  const rimBolts = (l, w, y, h, hint) => many(cyl(.045, .045, h, {}, 6).geometry, [...each(12, i => (i - 5.5) * (l - .7) / 11).flatMap(x => xs.map(j => [x, y, j * w / 2])), ...[-.7, 0, .7].flatMap(z => xs.map(i => [i * l / 2, y, z]))], { tone: .3, eachId: false, ...hint });

  // Tank: open box with a bolted rim, stiffeners, base beams, valves and a name plate.
  const wall = roundRect(TL, TW, .32); wall.holes = [roundRect(TL - .12, TW - .12, .28, new T.Path())]; const rim = roundRect(TL + .3, TW + .3, .42); rim.holes = [roundRect(TL - .12, TW - .12, .28, new T.Path())];
  const up = (s, d, y, hint) => at(mesh(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 8 }).rotateX(-Q), hint), 0, y, 0);
  const tank = group(weld(group(up(wall, TH, Y0), at(slab(TL, .06, TW, .32), 0, Y0, 0)), { tone: .72 }), up(rim, .08, Y1 - .08, { tone: .85 }), b(5.3, .02, 1.7, 0, Y0 + .3, 0, { tone: .1 }),
    many(g1(.09, TH - .3, .12), [-2.45, -1.5, -.55, .55, 1.5, 2.45].flatMap(x => xs.map(j => [x, Y0 + .1, j * (TW / 2 + .06)])), { tone: .6 }), many(g1(.12, TH - .3, .09), [-.55, .55].map(z => [-TL / 2 - .06, Y0 + .1, z]), { tone: .6 }),
    ...xs.map(j => weld(group(b(6.3, .06, .36, 0, 0, j * .75), b(6.3, .3, .06, 0, .06, j * .75), b(6.3, .06, .36, 0, .36, j * .75)), { tone: .4 })), many(g1(.3, .14, .3), xs.flatMap(i => xs.map(j => [i * 2.6, Y0 + .3, j * (TW / 2 + .15)])), { tone: .5 }),
    b(.5, .34, .03, -.1, 2.7, TW / 2 + .01, { tone: .97 }), alongZ(at(cyl(.09, .09, .26, { tone: .5 }, 16), .3, TW / 2, -.72)), at(alongZ(at(washer(.16, .12, .03, { tone: .9, accent: 1 }, 24), 0, 0, 0)), .3, .72, TW / 2 + .28));

  // Core: lower yoke and three stepped legs. The upper yoke goes on last, when the windings are in place.
  const P = 1.66, step = (w, d) => [[w, d * .55], [w * .82, d * .8], [w * .6, d]], cross = d => { const o = []; for (const [w, h] of step(.68, d)) o.push([w / 2, h / 2]); const q = []; for (const [sx, sy, rev] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 0], [1, -1, 1]]) { const c = []; o.forEach(([x, y], i) => { c.push([x, y]); if (o[i + 1]) c.push([o[i + 1][0], y]); }); (rev ? c.reverse() : c).forEach(([x, y]) => q.push([sx * x, sy * y])); } return q; };
  const leg = (h, y) => turn(at(extrude(cross(.68), h, { tone: .6 }), 0, 0, -y - h / 2), Q), clamp = (y) => group(...xs.map(j => b(4.2, .26, .09, 0, y, j * .37, { tone: .35 })), many(alongZ(cyl(.035, .035, .92, {}, 10)).children[0].geometry.clone().rotateX(Q), [-1.4, -.55, .55, 1.4].map(x => [x, y + .13, -.46]), { tone: .9 }));
  const yoke = y => group(...[[.66, .3], [.62, .46], [.54, .62]].map(([h, d], i) => b(4.0, h - i * .05, d, 0, y + i * .025, 0, { tone: .6 - i * .05 })), many(g1(4.0, .004, .624), each(4, i => [0, y + .13 + i * .13, 0]), { tone: .25, eachId: false }));
  const core = group(yoke(0), clamp(.2), ...[-P, 0, P].map(x => at(leg(1.72, .6), x, 0, 0))), top = group(yoke(0), clamp(.2), many(g1(.12, .34, .1), xs.flatMap(i => [[i * 1.7, .5, 0]]), { tone: .8 }));

  // Windings: a low-voltage coil inside a high-voltage coil. The front one is cut open.
  const coil = (r0, r1, n, h, open, hint) => { const o = [[r0, 0], [r1, 0]], p = h / n; for (let i = 0; i < n; i++) { o.push([r1, i * p + p * .8], [r1 - .035, i * p + p * .8]); if (i < n - 1) o.push([r1 - .035, (i + 1) * p], [r1, (i + 1) * p]); } o.push([r1 - .035, h], [r0, h]); return revolve(o, { open }, hint, 56); };
  const phase = open => group(coil(.6, .78, 9, 1.44, open, { tone: .7, accent: 1 }), at(coil(.4, .52, 7, 1.52, open * .72, { tone: .9 }), 0, -.04, 0), revolve([[.545, -.05], [.57, -.05], [.57, 1.5], [.545, 1.5]], { open: open * .86 }, { tone: .95 }, 56), at(revolve([[.4, 0], [.8, 0], [.8, .07], [.4, .07]], { open }, { tone: .9 }, 56), 0, 1.45, 0), at(revolve([[.4, 0], [.8, 0], [.8, .07], [.4, .07]], { open }, { tone: .9 }, 56), 0, -.08, 0));

  // Cover with turrets, hand holes and lifting eyes.
  const cover = group(up(roundRect(TL + .3, TW + .3, .42), .09, 0, { tone: .85 }), rimBolts(TL + .1, TW + .12, .09, .07), ...[-P, 0, P].map(x => group(at(cyl(.4, .4, .72, { tone: .7 }, 36), x, .09, -.45), at(cyl(.48, .48, .07, { tone: .85 }, 36), x, .81, -.45))), many(cyl(.3, .3, .2, {}, 32).geometry, [.35, 1.35, 2.35].map(x => [x - .55, .09, .62]), { tone: .7 }), at(cyl(.36, .36, .07, { tone: .6 }, 32), -2.2, .09, .5), many(cyl(.03, .03, .05, {}, 6).geometry, each(8, i => [-2.2 + .28 * Math.cos(i * Math.PI / 4), .16, .5 + .28 * Math.sin(i * Math.PI / 4)]), { tone: .2, eachId: false }), many(g1(.08, .22, .2), xs.flatMap(i => xs.map(j => [i * 2.75, .09, j * .85])), { tone: .5 }));

  // Bushing: porcelain with sheds, a metal foot and a terminal.
  const bushing = (h, r, n, foot) => { const o = [[0, 0], [r * .62, 0]], p = h / n, c = i => r * (1 - .22 * i / n); for (let i = 0; i < n; i++) { const y = i * p; o.push([c(i) * .62, y + p * .3], [c(i) * 1.12, y + p * .42], [c(i) * 1.12, y + p * .52], [c(i) * .6, y + p * .86]); } o.push([c(n) * .58, h], [0, h]); return group(at(revolve(o, { crease: .6 }, { tone: .45, accent: 1 }, 40), 0, foot, 0), cyl(r * 1.25, r * 1.25, foot * .35, { tone: .85 }, 32), cyl(r * .85, r * .8, foot, { tone: .7 }, 32), many(cyl(.03, .03, .06, {}, 6).geometry, each(8, i => [r * 1.05 * Math.cos(i * Math.PI / 4 + .2), foot * .35, r * 1.05 * Math.sin(i * Math.PI / 4 + .2)]), { tone: .2, eachId: false }), at(cyl(r * .62, r * .62, r * .7, { tone: .85 }, 24), 0, foot + h, 0), at(cyl(.045, .045, .3, { tone: .95 }, 12), 0, foot + h + r * .7, 0)); };
  const hv = i => turn(bushing(2.5, .27, 9, .24), 0, 0, -i * .17), lv = () => bushing(.95, .19, 5, .16);

  // Conservator: an oil drum on a frame, with a level gauge, a pipe and the gas relay.
  const drum = group(at(turn(revolve([[0, 0], [.36, .03], [.5, .12], [.5, 3.08], [.36, 3.17], [0, 3.2]], { crease: .8 }, { tone: .85 }, 48), Q), 0, 0, -1.6), ...[-1.0, 1.0].map(z => at(alongZ(washer(.525, .49, .07, { tone: .5 }, 48)), 0, 0, z)), at(alongZ(cyl(.17, .17, .05, { tone: .97 }, 24)), .05, .08, 1.6), at(alongZ(cyl(.03, .03, .03, { tone: .1 }, 12)), .05, .08, 1.65), at(cyl(.08, .08, .16, { tone: .5 }, 16), 0, .48, -.6),
    weld(group(...[-1.0, 1.0].flatMap(z => [b(1.9, .12, .1, .5, -.62, z), bar([1.3, -.6, z], [1.3, -1.52, z], .06), bar([-.3, -.6, z], [1.25, -1.45, z], .045)]), b(.1, .12, 2.1, 1.3, -.62, 0)), { tone: .45 }), tube([[.3, -.42, .3], [.62, -.55, .3], [1.0, -.62, .3], [1.55, -.72, .3], [1.75, -.95, .3], [1.76, -1.5, .3]], .07, { tone: .7 }, 40, 12), b(.3, .26, .24, 1.12, -.79, .3, { tone: .9, accent: 1 }));

  // One radiator: flat steel panels between two pipes. Two of them make a bank. The gaps between the panels are
  // drawn by depth (belts over a smaller block, all one mesh), so they appear only when there is room for them.
  const chamfer = (w, h, c) => [[-w / 2 + c, 0], [w / 2 - c, 0], [w / 2, c], [w / 2, h - c], [w / 2 - c, h], [-w / 2 + c, h], [-w / 2, h - c], [-w / 2, c]], PH = 2.7, NP = 8, pitch = .204;
  const belts = () => { const o = chamfer(.86, PH, .16), pos = [], nor = []; for (let n = 1; n < NP - 1; n++) o.forEach(([x, y], i) => { const [u, v] = o[(i + 1) % 8], l = Math.hypot(u - x, v - y), N = [(v - y) / l, (x - u) / l, 0], z0 = n * pitch, z1 = z0 + .11; for (const q of [[x, y, z0], [u, v, z0], [u, v, z1], [x, y, z0], [u, v, z1], [x, y, z1]]) { pos.push(...q); nor.push(...N); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return mesh(g); };
  const end = z => at(extrude(chamfer(.86, PH, .16), .07), 0, 0, z), panels = weld(group(belts(), at(extrude(chamfer(.5, PH - .1, .1), (NP - 1) * pitch), 0, .05, (NP - 1) * pitch / 2 + .03), end(.035), end((NP - 1) * pitch + .035), ...[-.22, 0, .22].map(x => b(.03, PH - .5, .02, x, .25, (NP - 1) * pitch + .08)))).geometry;
  const at4 = [-2.4, -1.38, 1.38, 2.4];
  const bank = s => group(many(panels, at4.map(x => [x, 0, s > 0 ? .39 : -.42 - (NP - 1) * pitch]), { tone: .82 }), ...at4.flatMap(x => [.2, PH - .2].map(y => alongZ(at(cyl(.085, .085, 2.0, { tone: .55 }, 16), x, s > 0 ? 0 : -2.0, -y)))),
    many(g1(1.92, .07, .05), [-1.89, 1.89].flatMap(x => [.75, 1.95].map(y => [x, y, s * 1.96])), { tone: .45 }), many(alongZ(washer(.15, .08, .05, {}, 20)).children[0].geometry.clone().rotateX(Q), at4.flatMap(x => [.2, PH - .2].map(y => [x, y, s > 0 ? .02 : -.07])), { tone: .9 }));

  // Fans in guard rings, on a frame in front of the panels.
  const blade = weld(group(each(5, i => turn(turn(b(.24, .012, .13, .2, 0, 0), .45), 0, i * Math.PI * 2 / 5)))).geometry.clone().rotateX(Q), z90 = o => o.geometry.clone().rotateX(Q);
  const fans = spots => Object.assign(group(many(z90(washer(.43, .37, .2, {}, 40)), spots, { tone: .6 }), many(z90(cyl(.38, .38, .01, {}, 40)), spots.map(([x]) => [x, 0, .02]), { tone: .06 }), many(blade, spots.map(([x]) => [x, 0, .1]), { tone: .9 }), many(z90(cyl(.1, .1, .16, {}, 20)), spots.map(([x]) => [x, 0, .06]), { tone: .5, accent: 2 }), many(z90(washer(.26, .245, .012, {}, 32)), spots.map(([x]) => [x, 0, .2]), { tone: .95 }), many(g1(.1, .9, .05), spots.map(([x]) => [x, -1.3, -.02]), { tone: .45 })), { one: true });

  const oltc = group(b(.92, 2.0, 1.7, 0, 0, 0, { tone: .7 }), b(1.0, .08, 1.8, 0, 2.0, 0, { tone: .85 }), b(.1, 2.0, 1.86, -.44, 0, 0, { tone: .8 }), ...[-.52, 0, .52].map(z => group(at(alongX(cyl(.22, .22, .07, { tone: .9 }, 32)), .46, 1.35, z), at(alongX(cyl(.09, .09, .1, { tone: .5 }, 20)), .46, 1.35, z))), many(cyl(.022, .022, .1, {}, 6).geometry.clone().rotateZ(-Q), [-.52, 0, .52].flatMap(z => each(6, i => [.46, 1.35 + .18 * Math.cos(i * Math.PI / 3), z + .18 * Math.sin(i * Math.PI / 3)])), { tone: .15, eachId: false }), b(.12, .62, .8, .52, .25, .3, { tone: .55 }), b(.03, .5, .68, .58, .31, .3, { tone: .75 }), at(alongX(cyl(.06, .06, .1, { tone: .95, accent: 1 }, 16)), .58, .56, .3), at(cyl(.05, .05, .5, { tone: .5 }, 10), 0, 2.08, -.5), many(g1(.06, .1, .06), xs.map(i => [0, -.1, i * .6]), { tone: .4 }));
  const cabinet = group(b(1.1, 1.55, .42, 0, 0, 0, { tone: .85 }), b(1.24, .06, .56, 0, 1.55, .02, { tone: .6 }), ...xs.map(i => b(.5, 1.4, .03, i * .265, .08, .22, { tone: .92 })), many(g1(.04, .2, .04), xs.map(i => [i * .06, .7, .25]), { tone: .2 }), many(g1(.3, .05, .02), each(3, i => [-.265, .2 + i * .15, .24]), { tone: .1, eachId: false }), b(.28, .22, .02, .27, 1.05, .24, { kind: KIND.screen, tone: .2 }), many(cyl(.045, .045, .42, {}, 12).geometry, [-.35, -.2, .2, .35].map(x => [x, -.42, 0]), { tone: .5 }), many(g1(.08, .1, .5), xs.map(i => [i * .4, 0, -.3]), { tone: .4 }));

  const part = (n, name, note, node, pos, c, explode, call) => ({ n, name, note, call, node: at(group(pack(k, at(node, ...pos))), -c[0], -c[1], -c[2]), at: c, explode });
  const yc = Y0 + .12, yw = yc + .74, RY = .72;
  return assembly({ id: 'transformer', name: 'Power transformer', dims: [8.2, 7.6, 6.4], parts: [
    { n: 1, name: 'Tank', note: 'Holds the core and the windings in oil, which insulates and cools them.', node: pack(k, tank) },
    part(2, 'Steel core', 'Carries the magnetic field between the windings.', core, [0, yc, 0], [0, 1.9, 0], [0, 6.6, 0]),
    ...[-P, 0, P].map((x, i) => part(3, 'Copper windings', 'Two coils on each leg. The ratio of their turns sets the voltage.', phase(i === 2 ? Math.PI * .5 : 0), [x, yw, 0], [x, yw + .8, 0], [0, 11.6, 0], i > 1)),
    part(4, 'Upper yoke', 'Closes the magnetic path over the three legs.', top, [0, yc + 2.32, 0], [0, yc + 2.6, 0], [[0, 6.2, 0], [-8.2, 6.2, 0]]),
    part(5, 'Cover', 'Closes the tank and carries the bushings.', cover, [0, Y1, 0], [0, Y1, 0], [[0, 3, 0], [0, 3, -10.3]]),
    ...[-1, 0, 1].map(i => part(6, 'High-voltage bushings', 'Lead the grid voltage through the cover without a spark.', hv(i), [i * P, Y1 + .88, -.45], [i * P, Y1 + 2, -.45], [[0, 3, 0], [6.5, 3, 0], [6.5, 3, -11.9]], i === 0)),
    ...[0, 1, 2].map(i => part(7, 'Low-voltage bushings', 'Lead the lower voltage out of the tank.', lv(), [-.2 + i, Y1 + .29, .62], [-.2 + i, Y1 + .9, .62], [[0, 3, 0], [9.2, 3, 0], [9.2, 3, -9.2]], i === 1)),
    part(8, 'Oil conservator', 'Gives the oil room when it warms up and expands.', drum, [-3.7, Y1 + 1.6, 0], [-3.7, Y1 + 1.6, 0], [[-5.8, 0, 0], [-5.8, 0, 3.3]]),
    part(9, 'Radiators', 'Oil flows through flat panels and gives its heat to the air.', bank(1), [0, RY, TW / 2 + .02], [0, 2, 2.2], [[0, 0, 3.4], [-5.9, 0, 3.4]]),
    part(9, 'Radiators', 'Oil flows through flat panels and gives its heat to the air.', bank(-1), [0, RY, -TW / 2 - .02], [0, 2, -2.2], [[1.2, 0, 0], [1.2, 0, -6.2]], false),
    ...xs.map(i => part(10, 'Cooling fans', 'Start when the oil gets warm.', fans([[-.51, 0, 0], [.51, 0, 0]]), [i * 1.89, 2.0, 3.12], [i * 1.89, 2, 3.1], [[0, 0, 5.4], [-8.7, 0, 5.4]], i < 0)),
    part(11, 'Tap changer', 'Changes the number of turns in use, to keep the voltage steady.', oltc, [TL / 2 + .55, .95, 0], [TL / 2 + .5, 1.9, 0], [[3.8, 0, 0], [3.8, 0, -2.3]]),
    part(12, 'Control cabinet', 'Holds the fan controls and the alarms.', cabinet, [0, .95, TW / 2 + .5], [0, 1.7, TW / 2 + .5], [0, 0, 4.25]),
  ] });
};
