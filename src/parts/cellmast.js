// Three-sector cell site on a short lattice tower. The panel antenna (2436 x 609 x 222 mm) and the radio unit (381 x 335 x 264 mm)
// have the sizes from two site filings, and the microwave dish is the 0.9 m type. Tower, head frame and fence are a typical small site.
export const meta = {
  id: 'cellmast', name: 'Cell site', tier: 'Air and radio',
  caption: 'Cell site: it connects the phones around it by radio, and its antennas divide the circle into three sectors',
  source: ['https://montgomerycountytfcg.s3.amazonaws.com/Applications/MC2019050829+Application.pdf', 'https://portal.ct.gov/-/media/CSC/2_EMS-medialibrary/Wallingford/NorthropRoad/T-Mobile/emtmobile148190808receiptofinfoackafterdenialNorthropRdpdf.pdf', 'https://www.andrew.com/products/microwave/antennas/itemvhlp2-7w-6wh-d/'],
  view: { height: 18.3, radius: 15, target: [0, 5.9, 0] },
};
export default k => {
  const { T, KIND, Links, group, at, turn, box, slab, cyl, ring, washer, revolve, tube, bar, many, weld, extrude, lattice, assembly } = k, Q = Math.PI / 2, D = Math.PI / 180;
  const HT = 9, y0 = 9.2, PH = 2.436, sectors = [120, 0, 240].map(a => a * D), dir = (a, r, y = 0) => [Math.sin(a) * r, y, Math.cos(a) * r];

  // Panel antenna. Local frame: front to +z, mounting pipe at z = 0, lower end at y = 0.
  const plugs = Array.from({ length: 8 }, (_, i) => [((i % 4) - 1.5) * .12, -.09, .2 + (i >> 2) * .09]);
  const clamp = weld(group(...[.35, 2.0].flatMap(y => [at(box(.16, .1, .2), 0, y, .06), at(box(.2, .14, .05), 0, y - .02, -.07), at(turn(cyl(.02, .02, .2, {}, 8), Q, 0, 0), .07, y + .05, -.12), at(turn(cyl(.02, .02, .2, {}, 8), Q, 0, 0), -.07, y + .05, -.12)])));
  clamp.userData.tone = .4; const tail = () => group(many(cyl(.028, .028, .09, {}, 10), plugs, { tone: .25, eachId: false }), clamp.clone());
  const cover = () => group(at(slab(.609, PH - .1, .2, .09, { tone: .95 }), 0, .05, .26), weld(group(at(slab(.625, .05, .222, .09), 0, 0, .26), at(slab(.625, .05, .222, .09), 0, PH - .05, .26)), { tone: .6 }));
  const panel = () => group(cover(), tail());
  // The same antenna without its cover: reflector tray with large low-band and small high-band dipoles.
  const cross = (s, h) => weld(group(at(turn(box(s, s * .16, .02), 0, 0, Q / 2), 0, 0, h), at(turn(box(s, s * .16, .02), 0, 0, -Q / 2), 0, 0, h), at(turn(cyl(s * .12, s * .16, h, {}, 8), Q, 0, 0), 0, 0, 0)));
  const big = [], small = []; for (let i = 0; i < 4; i++) big.push([0, .36 + i * .57, .19]); for (let i = 0; i < 7; i++) for (const x of [-.2, .2]) small.push([x, .22 + i * .33, .19]);
  const inside = group(tail(), at(box(.56, PH - .12, .03, { tone: .75 }), 0, .06, .16), many(box(.02, PH - .12, .08), [[-.28, .06, .19], [.28, .06, .19]], { tone: .6 }), many(cross(.32, .11), big, { tone: .85, accent: 1 }), many(cross(.15, .06), small, { tone: .95 }), at(slab(.6, .04, .2, .08, { tone: .5 }), 0, .02, .24));
  const radome = at(cover(), 0, 0, 0);

  // Remote radio unit with cooling fins and its cables. Local frame: front to +z.
  const radio = () => group(at(box(.335, .381, .15, { tone: .8 }), 0, 0, .1), at(many(box(.022, .35, .1), Array.from({ length: 6 }, (_, i) => [-.14 + i * .056, .015, 0]), { tone: .55 }), 0, 0, .22), weld(group(at(box(.2, .3, .06), 0, .04, 0), at(box(.24, .06, .14), 0, .06, -.04), at(box(.24, .06, .14), 0, .26, -.04), bar([-.12, .38, .1], [-.12, .43, .1], .012), bar([.12, .38, .1], [.12, .43, .1], .012), bar([-.12, .43, .1], [.12, .43, .1], .012), ...[-.1, -.03, .04, .11].map(x => at(cyl(.02, .02, .06, {}, 8), x, -.06, .1))), { tone: .3 }));

  // Head frame: pole, arms and face pipes for three sectors. The third sector keeps its antenna and radio.
  const RX = .74, arms = sectors.flatMap(a => [.35, 1.9].flatMap(y => { const c = dir(a, 1.27, y), t = [Math.cos(a), 0, -Math.sin(a)], e = s => [c[0] + t[0] * s, y, c[2] + t[2] * s]; return [bar(dir(a, .1, y), c, .05, {}, 8), bar(e(-1.05), e(1.05), .045, {}, 8), bar(dir(a, .15, y - .3), dir(a, .95, y), .028)]; })), uprights = sectors.flatMap(a => { const t = [Math.cos(a), 0, -Math.sin(a)]; return [0, RX].map(s => { const [x, , z] = dir(a, 1.35); return at(cyl(.042, .042, s ? 1.9 : 2.5, {}, 12), x + t[0] * s, s ? .2 : -.1, z + t[2] * s); }); });
  const place = (o, a, s = 0, y = 0) => { const g = turn(o, 0, a, 0); g.position.set(Math.sin(a) * 1.35 + Math.cos(a) * s, y, Math.cos(a) * 1.35 - Math.sin(a) * s); return g; };
  const head = group(weld(group(cyl(.14, .14, 2.45, {}, 24), washer(.5, .1, .05), at(washer(.2, .13, .1), 0, 2.35, 0), ...[0, 1, 2, 3].map(i => turn(at(turn(extrude([[0, 0], [.3, 0], [0, .3]], .03), 0, 0, 0), .13, .05, 0), 0, i * Q, 0))), { tone: .75 }), weld(group(...arms, ...uprights), { tone: .5 }), place(panel(), sectors[2]), place(radio(), sectors[2], RX, .95));
  const rod = group(weld(group(cyl(.09, .12, .1, {}, 20), at(cyl(.02, .02, 1.3, {}, 8), 0, .1, 0), at(cyl(.02, .002, .2, {}, 8), 0, 1.4, 0), at(box(.36, .04, .05), .16, .03, 0)), { tone: .55 }), at(group(cyl(.06, .06, .05, { tone: .3 }, 16), at(revolve([[0, 0], [.065, 0], [.065, .1], [.04, .15], [0, .16]], {}, { tone: .7, accent: 1, kind: KIND.signal }, 20), 0, .05, 0)), .3, .07, 0));

  // Tower: legs and bracing, joint plates and a head plate.
  const W0 = 2.1, wAt = y => W0 - (W0 - .8) * y / HT, legs = [[1, 1], [1, -1], [-1, 1], [-1, -1]], joints = [2.25, 4.5, 6.75].flatMap(y => legs.map(([a, b]) => [a * wAt(y) / 2, y - .05, b * wAt(y) / 2]));
  const tower = group(lattice(W0, .8, HT, 4, .055, { tone: .7 }), many(washer(.12, .02, .1, {}, 16), joints, { tone: .35 }), many(box(.32, .06, .32), legs.map(([a, b]) => [a * 1.05, 0, b * 1.05]), { tone: .4 }), at(box(.94, .07, .94, { tone: .5 }), 0, HT, 0), at(washer(.42, .12, .05, { tone: .7 }), 0, HT + .07, 0));

  // Cable ladder with feeder cables, on the +x side of the tower. It runs down and across to the cabinet.
  const steps = []; for (let i = 0; i < 9; i++) steps.push([0, .6 + i * .98, 0]); const lean = -.62 / 8.6, ladder = turn(group(weld(group(bar([0, .2, -.28], [0, 8.8, -.28], .03), bar([0, .2, .28], [0, 8.8, .28], .03)), { tone: .8 }), many(box(.03, .05, .56), steps, { tone: .6, eachId: false }), at(slab(.05, 8.5, .17, .02, { tone: .3 }), .06, .3, -.02), many(box(.04, .06, .28), [1.43, 3.29, 5.15, 7.01, 8.25].map(y => [.08, y, -.02]), { tone: .9 })), 0, 0, -lean);

  // Microwave link: shrouded dish with its radio box, facing +z.
  const drum = group(turn(group(revolve([[0, -.02], [.1, -.02], [.12, .02], [.3, .06], [.46, .14], [.46, .44], [.475, .44], [.475, .47], [.44, .47], [0, .5]], { crease: .7 }, { tone: .95 }, 48), at(washer(.472, .45, .03, { tone: .4 }, 48), 0, .2, 0)), Q, 0, 0), weld(group(at(box(.26, .3, .12), 0, -.15, -.14), at(turn(cyl(.07, .07, .08, {}, 16), Q, 0, 0), 0, 0, -.08), ...[-.08, 0, .08].map(x => at(box(.015, .26, .04), x, -.13, -.2)), at(cyl(.045, .045, .9, {}, 14), .28, -.45, -.12), at(box(.3, .08, .06), .14, .12, -.12), at(box(.3, .08, .06), .14, -.2, -.12), at(box(.1, .06, .3), .28, .28, -.27), at(box(.1, .06, .3), .28, -.36, -.27)), { tone: .45 }));

  // Cabinet with its door on the +x side.
  const CW = .8, CH = 1.75, CD = .8, slots = (n, y, z0, z1, x = 0) => Array.from({ length: n }, (_, i) => [x, y + i * .05, (z0 + z1) / 2]), wall = extrude([[-CD / 2, 0], [CD / 2, 0], [CD / 2, CH], [-CD / 2, CH]], CW, { tone: .8 }, [[[-CD / 2 + .05, .08], [CD / 2 - .05, .08], [CD / 2 - .05, CH - .06], [-CD / 2 + .05, CH - .06]]]);
  const cabinet = group(at(box(CW + .1, .12, CD + .1, { tone: .35 }), 0, -.12, 0), turn(wall, 0, Q, 0), at(box(.03, CH, CD - .04, { tone: .6 }), -CW / 2 + .03, 0, 0), at(slab(CW + .1, .07, CD + .1, .04, { tone: .6 }), 0, CH, 0), at(box(.4, .12, .5, { tone: .5 }), 0, CH + .07, 0),
    many(box(CW * .8, .2, .13), [0, 1, 2, 3, 4].map(i => [0, 1.42, -.28 + i * .14]).map(([x, y, z]) => [x, y, z]), { tone: .7 }), many(box(.02, .05, .05), [0, 1, 2, 3, 4].map(i => [CW * .4 + .01, 1.47, -.28 + i * .14]), { tone: .5, accent: 1 }), many(box(CW * .82, .1, .66), [.98, 1.11, 1.24].map(y => [0, y, 0]), { tone: .5 }), many(box(CW * .8, .3, .2), [[0, .14, -.22], [0, .14, 0], [0, .14, .22], [0, .53, -.22], [0, .53, 0], [0, .53, .22]], { tone: .25 }), many(cyl(.022, .022, .03, {}, 8), [-.22, 0, .22].flatMap(z => [.44, .83].map(y => [.24, y, z])), { tone: .95, eachId: false }));
  const door = group(box(.05, CH - .06, CD - .02, { tone: .8 }), many(box(.03, .022, .5), slots(7, .16, -.25, .25, .035), { tone: .3, eachId: false }), many(box(.03, .022, .5), slots(5, 1.32, -.25, .25, .035), { tone: .3, eachId: false }), at(box(.05, .2, .05, { tone: .15 }), .04, .8, .3), at(box(.015, .14, .2, { tone: .9, accent: 1 }), .03, .95, -.12), many(cyl(.022, .022, .12, {}, 8), [.2, .85, 1.45].map(y => [.02, y, -.4]), { tone: .3 }));

  // Fence with a gate and a warning sign. The wire mesh is drawn as thin lines, so that the site stays visible.
  const F = 2.7, FH = 1.9, posts = [], wires = [], rails = []; for (const i of [-2.7, -.9, .9, 2.7]) for (const s of [-F, F]) { posts.push([i, 0, s]); if (Math.abs(i) < 2) posts.push([s, 0, i]); }
  const mesh4 = f => { for (let u = -F - FH; u < F; u += .9) { const c = (a, b) => [Math.max(-F, Math.min(F, a)), b], a0 = Math.max(u, -F), a1 = Math.min(u + FH, F); if (a1 > a0) { wires.push([f(...c(a0, .1 + (a0 - u) * .9)), f(...c(a1, .1 + (a1 - u) * .9))], [f(-a0, .1 + (a0 - u) * .9), f(-a1, .1 + (a1 - u) * .9)]); } } }; mesh4((a, y) => [a, y, F]); mesh4((a, y) => [a, y, -F]); mesh4((a, y) => [F, y, a]); mesh4((a, y) => [-F, y, a]);
  for (const y of [.08, FH]) for (const s of [-F, F]) rails.push(bar([-F, y, s], [F, y, s], .022), bar([s, y, -F], [s, y, F], .022));
  const fence = group(many(weld(group(cyl(.04, .04, FH + .1, {}, 10), at(cyl(.05, .02, .05, {}, 10), 0, FH + .1, 0))), posts, { tone: .6 }), weld(group(...rails, ...[-.87, .87, -.03, .03].map(x => bar([x, .1, F + .05], [x, FH, F + .05], .03)), bar([-.87, 1, F + .05], [.87, 1, F + .05], .025), at(box(.14, .1, .06), 0, 1.05, F + .1)), { tone: .7 }), at(box(.5, .36, .02, { tone: .95, accent: 1 }), -1.8, 1.15, F + .05), at(box(.02, .36, .5, { tone: .95, accent: 1 }), F + .05, 1.15, 1.8), new Links(wires, 'ghost'));

  // Foundation block with piers and anchor bolts.
  const anchors = legs.flatMap(([a, b]) => legs.map(([c, d]) => [a * 1.05 + c * .1, .3, b * 1.05 + d * .1])), block = group(at(box(2.9, .32, 2.9, { tone: .85 }), 0, -.44, 0), many(box(.52, .42, .52), legs.map(([a, b]) => [a * 1.05, -.12, b * 1.05]), { tone: .7 }), many(cyl(.02, .02, .16, {}, 6), anchors, { tone: .2, eachId: false }));

  const n = i => dir(sectors[i], 1), out = (i, s, dy = 0) => { const v = n(i); return [v[0] * s, dy, v[2] * s]; }, spot = (i, s, y) => { const a = sectors[i], v = dir(a, 1.35); return [v[0] + Math.cos(a) * s, y0 + y, v[2] - Math.sin(a) * s]; }, face = (o, i) => turn(o, 0, sectors[i], 0);
  const aNote = 'Each antenna covers one third of the circle.', rNote = 'It turns data into radio signals close to the antenna.';
  return assembly({ id: meta.id, name: meta.name, dims: [5.5, 13.2, 5.5], parts: [
    { name: 'Lightning rod', note: 'It takes a lightning strike and leads it to the ground. The red lamp warns aircraft.', node: rod, at: [0, y0 + 2.45, 0], explode: [0, 3.5, 0] },
    { name: 'Panel antenna', note: aNote, node: face(panel(), 0), at: spot(0, 0, 0), explode: out(0, 5.2) },
    { name: 'Radome', note: 'This cover keeps rain out and lets radio waves through.', node: face(radome, 1), at: spot(1, 0, 0), explode: out(1, 7.6) },
    { name: 'Antenna elements', note: 'Two rows of small dipoles and one row of large ones make the beam.', node: face(inside, 1), at: spot(1, 0, 0), explode: out(1, 5) },
    { name: 'Radio unit', note: rNote, node: face(radio(), 0), at: spot(0, RX, .95), explode: out(0, 2.6) },
    { n: 5, name: 'Radio unit', note: rNote, node: face(radio(), 1), at: spot(1, RX, .95), explode: out(1, 2.6), call: false },
    { n: 6, name: 'Head frame', note: 'It holds the antennas of the three sectors at the right angle.', node: head, at: [0, y0, 0], explode: [0, 2.05, 0] },
    { n: 7, name: 'Microwave dish', note: 'It links the site to the network by radio when there is no fiber.', node: drum, at: [-.28, 6.6, 1.0], explode: [0, 0, 3.6] },
    { n: 8, name: 'Lattice tower', note: 'It lifts the antennas above trees and roofs.', node: tower, at: [0, 0, 0] },
    { n: 9, name: 'Cable ladder', note: 'It carries the power and fiber cables up the tower.', node: ladder, at: [1.14, .1, 0], explode: [3.3, 0, 0] },
    { n: 10, name: 'Equipment cabinet', note: 'It holds the base station, the power supply and the batteries.', node: cabinet, at: [1.95, 0, -.9], explode: [[2.9, 0, 0], [2.9, 0, -5.5]] },
    { n: 11, name: 'Cabinet door', note: 'Its slots let cooling air in.', node: door, at: [1.95 + CW / 2, .03, -.9], explode: [[5, 0, 0], [5, 0, -5.5]] },
    { n: 12, name: 'Fence', note: 'It keeps people away from the tower and the power supply.', node: fence, at: [0, -.12, 0], explode: [-6.6, 0, 6.6] },
    { n: 13, name: 'Foundation', note: 'Its weight stops the tower from falling in a storm.', node: block, at: [0, -.3, 0], explode: [0, -3.1, 0] },
  ] });
};
