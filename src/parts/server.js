import { pack } from './rack.js';
// A 2U rack server, front towards +z. Boards and coolers leave upwards, drives through the front, power through the back.
export const meta = {
  id: 'server', name: '2U server', tier: 'Interior', caption: 'A 2U server: two processors, memory, drives and fans in a steel tray 87 mm high.',
  source: ['https://www.dell.com/support/manuals/en-us/oth-r760/per760_ism_pub/chassis-dimensions?guid=guid-04578793-7445-43f5-acc4-a0b11f85eb5f&lang=en-us', 'https://www.delltechnologies.com/asset/en-us/products/servers/technical-support/poweredge-r760-technical-guide.pdf'],
  view: { target: [0, .455, 0], height: 1.62, radius: 1.7 },
};
export default k => {
  const { T, KIND, box, slab, cyl, group, at, turn, many, weld, extrude, tube, washer, ring, revolve, assembly } = k;
  const W = .434, H = .0868, D = .7725, F = .3725, R = -.386, Q = Math.PI / 2; // F: ear plane, R: rear wall
  const b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), g1 = (w, h, d) => box(w, h, d).geometry, each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), xs = [-1, 1];
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], disc = (x, y, r, n = 20) => each(n, i => [x + r * Math.cos(i / n * 2 * Math.PI), y + r * Math.sin(i / n * 2 * Math.PI)]);
  const flat = (pts, th, hint, holes) => turn(at(extrude(pts, th, hint, holes), 0, 0, -th / 2), Q); // plate in the ground plane, y of the outline = z

  // Chassis: tray, side walls, a rear wall with openings, ears and slide rails.
  const back = at(extrude(rect(-.217, 0, .217, .0855), .003, { tone: .7 }, [...xs.map(i => rect(i * .178 - .031, .006, i * .178 + .031, .048)), ...xs.map(i => rect(i * .085 - .055, .05, i * .085 + .055, .078)), rect(-.13, .008, -.07, .04), rect(-.05, .012, -.005, .03), rect(.01, .012, .05, .03), rect(.065, .012, .13, .03)]), 0, 0, R + .0015);
  const chassis = group(weld(group(b(W, .003, D - .015, 0, 0, -.007), ...xs.map(i => b(.003, .0855, D - .015, i * .2155, 0, -.007)), ...xs.map(i => b(.012, .003, D - .2, i * .211, .0825, -.1))), { tone: .65 }), back,
    many(g1(.004, .012, .5), xs.map(i => [i * .219, .036, .02]), { tone: .9 }), many(turn(cyl(.006, .006, .006, {}, 16), 0, 0, -Q).children[0].geometry.clone().rotateZ(-Q), each(3, i => [.2205, .042, -.18 + i * .2]), { tone: .3 }),
    ...xs.map(i => group(b(.024, H, .003, i * .229, 0, F, { tone: .8 }), b(.02, .07, .014, i * .229, .008, F + .003, { tone: .35 }), at(turn(cyl(.0045, .0045, .003, { kind: i > 0 ? KIND.signal : KIND.solid, tone: .9 }, 16), Q), i * .229, .062, F + .018))),
    many(cyl(.005, .004, .007, {}, 12).geometry, [-.35, -.2, -.05].flatMap(z => [-.19, -.06, .06, .19].map(x => [x, .003, z])), { tone: .95, eachId: false }), b(.36, .002, .03, 0, .003, .085, { tone: .4 }), b(.4, .002, .13, 0, .003, .25, { tone: .5 }), many(g1(.34, .003, .004), [0, 1, 2].map(i => [0, .0045, .21 + i * .035]), { tone: .7, eachId: false }));

  // Lid with a latch, a service label and a finger grip.
  const lid = group(weld(group(b(W, .0025, .598, 0, 0, -.087), ...xs.map(i => b(.0025, .01, .598, i * .2158, -.0075, -.087))), { tone: .75 }), b(.1, .0015, .05, 0, .0025, -.12, { tone: .2 }), weld(group(at(slab(.022, .006, .09, .01), 0, .004, -.12), b(.014, .004, .03, 0, .009, -.1)), { tone: .5, accent: 1 }),
    b(.12, .001, .16, -.12, .0025, .05, { tone: .97 }), many(g1(.09, .001, .004), each(3, i => [-.12, .0035, .09 - i * .04, 0, i & 1 ? .6 : 1, 1, 1]), { tone: .1, eachId: false }),
    many(g1(.03, .001, .006), each(18, i => [-.15 + (i % 6) * .06, .0025, -.3 - (i / 6 | 0) * .022]), { tone: .08, eachId: false }));

  // Drive cage: 4 columns and 3 rows. One drive is a part of its own, to show the carrier.
  const px = i => (i - 1.5) * .1062, py = j => .0045 + j * .0262, drive = (body) => { const g = [b(.101, .0235, .146, 0, 0, -.076, { tone: .8 }), b(.1015, .0238, .006, 0, 0, 0, { tone: .3 }), b(.056, .017, .004, -.014, .004, .005, { tone: .12 }), b(.02, .017, .009, .033, .004, .0055, { tone: .95 }), b(.004, .004, .004, -.046, .016, .004, { kind: KIND.signal, tone: .7 })]; if (body) g.push(b(.092, .001, .1, 0, .0235, -.085, { tone: .95 }), at(cyl(.03, .03, .0007, { tone: .6 }, 40), -.008, .0245, -.075), at(cyl(.009, .009, .0008, { tone: .2 }, 24), -.008, .0252, -.075), b(.02, .0007, .03, .03, .0245, -.12, { tone: .2 })); return group(g); };
  const hero = drive(true), seats = each(12, i => [px(i % 4), py(i / 4 | 0)]).filter((_, i) => i !== 11), inst = (w, h, d, dx, dy, dz, hint) => many(g1(w, h, d), seats.map(([x, y]) => [x + dx, y + dy, dz]), hint);
  const cage = group(weld(group(b(.428, .002, .15, 0, .001, -.075), b(.428, .002, .15, 0, .0843, -.075), ...each(5, i => b(.0022, .084, .15, (i - 2) * .1062, .002, -.075))), { tone: .6 }), b(.428, .082, .003, 0, .002, -.156, { tone: .25, accent: 3 }), many(g1(.03, .012, .008), each(6, i => [-.17 + i * .068, .062, -.163]), { tone: .9 }), many(g1(.034, .001, .05), each(4, i => [px(i), .0863, -.09]), { tone: .1, eachId: false }),
    inst(.101, .0235, .13, 0, 0, -.068, { tone: .8 }), inst(.1015, .0238, .006, 0, 0, 0, { tone: .3 }), inst(.056, .017, .004, -.014, .004, .005, { tone: .12, eachId: false }), inst(.02, .017, .009, .033, .004, .0055, { tone: .95, eachId: false }), inst(.004, .004, .004, -.046, .016, .004, { kind: KIND.signal, tone: .7, eachId: false }));

  // Six fans in a frame. The air moves from front to back.
  const fx = i => (i - 2.5) * .07, spin = o => turn(o, Q), blade = weld(group(each(7, i => turn(turn(b(.017, .0015, .012, .0185, 0, 0), .5), 0, i * Math.PI * 2 / 7)))).geometry.clone().rotateX(Q);
  const fans = group(at(extrude(rect(-.212, 0, .212, .073), .036, { tone: .35 }, each(6, i => disc(fx(i), .037, .029, 28))), 0, 0, 0), many(blade, each(6, i => [fx(i), .037, .006]), { tone: .9 }), many(cyl(.0105, .0105, .024, {}, 20).geometry.clone().rotateX(Q), each(6, i => [fx(i), .037, -.008]), { tone: .7 }), many(g1(.004, .004, .002), each(24, i => [fx(i / 4 | 0) + (i & 1 ? .028 : -.028), .008 + (i & 2 ? .056 : 0), .0185]), { tone: .95, eachId: false }),
    many(g1(.03, .006, .02), each(6, i => [fx(i), .073, 0]), { tone: .6, accent: 1 }));

  // Mainboard: two sockets with memory slots on both sides, power stages, chips and rear ports.
  const cx = i => i * .106, slot = i => (i < 4 ? -.0835 + i * .0115 : .049 + (i - 4) * .0115), slots = xs.flatMap(i => each(8, j => [cx(i) + slot(j), 0]));
  const board = group(flat(rect(-.208, -.215, .208, .215), .003, { tone: .3, accent: 3 }, [disc(-.198, .2, .005), disc(.198, .2, .005), disc(-.198, -.2, .005)]), many(g1(.006, .007, .142), slots.map(([x]) => [x, .003, .1]), { tone: .12 }), ...xs.map(i => group(b(.086, .005, .1, cx(i), .003, .1, { tone: .9 }), b(.06, .004, .066, cx(i), .0055, .1, { tone: .2 }))),
    many(g1(.011, .009, .009), xs.flatMap(i => each(5, j => [cx(i) - .03 + j * .015, .003, .022])), { tone: .55, eachId: false }), at(group(b(.05, .004, .05, 0, 0, 0, { tone: .5 }), many(g1(.004, .012, .05), each(5, i => [-.02 + i * .01, .004, 0]), { tone: .9, eachId: false })), .02, .003, -.06), b(.034, .004, .034, -.05, .003, -.09, { tone: .1 }), at(cyl(.011, .011, .004, { tone: .97 }, 24), .085, .003, -.05),
    many(g1(.012, .012, .1), [[-.115, .003, -.1], [.13, .003, -.1]], { tone: .1 }), many(cyl(.005, .005, .012, {}, 14).geometry, each(6, i => [-.19 + (i % 2) * .016, .003, -.03 - (i >> 1) * .018]), { tone: .9 }), many(g1(.02, .014, .022), [[-.03, .003, -.202], [-.005, .003, -.202]], { tone: .85 }), many(g1(.017, .016, .02), [[.03, .003, -.202], [.052, .003, -.202]], { tone: .6 }), b(.03, .012, .024, .09, .003, -.202, { tone: .5, accent: 2 }), b(.05, .012, .014, .17, .003, -.06, { tone: .9 }), b(.05, .012, .014, .17, .003, -.09, { tone: .9 }));

  const chip = () => turn(group(b(.0775, .003, .0565, 0, 0, 0, { tone: .3, accent: 3 }), at(slab(.06, .004, .044, .004, { tone: .95 }), 0, .003, 0), at(slab(.05, .001, .034, .003, { tone: .85 }), 0, .007, 0), b(.006, .001, .006, .032, .003, .022, { tone: .95 })), 0, Q);
  const pipe = (x, s) => tube([[x, .008, .02 * s], [x, .008, .044 * s], [x, .016, .055 * s], [x, .029, .055 * s], [x, .038, .046 * s], [x, .04, .03 * s]], .0032, { tone: .75, accent: 1 }, 20, 8);
  const sink = () => group(b(.074, .008, .1, 0, 0, 0, { tone: .55 }), many(g1(.0022, .042, .088), each(7, i => [(i - 3) * .0108, .008, 0]), { tone: .9 }), b(.0675, .002, .05, 0, .05, 0, { tone: .8 }), ...[-.02, 0, .02].map(x => pipe(x, 1)), many(cyl(.0045, .0045, .012, {}, 12).geometry, xs.flatMap(i => xs.map(j => [i * .032, .008, j * .046])), { tone: .95 }));

  const dimms = group(many(g1(.0024, .031, .133), slots.map(([x]) => [x, 0, 0]), { tone: .35, accent: 3 }), many(g1(.0052, .016, .013), slots.flatMap(([x]) => each(4, i => [x, .009, -.05 + i * .032])), { tone: .12, eachId: false }));

  // Riser with two network cards that lie flat above the board.
  const nic = weld(group(b(.105, .002, .155))), card = y => at(group(b(.105, .002, .155, 0, 0, 0, { tone: .35, accent: 3 }), b(.042, .005, .042, .008, .002, .005, { tone: .5 }), many(g1(.003, .011, .042), each(5, i => [-.01 + i * .009, .007, .005]), { tone: .95, eachId: false }), many(g1(.018, .012, .05), [[-.022, .002, -.053], [.004, .002, -.053]], { tone: .9 }), b(.108, .02, .002, 0, -.002, -.079, { tone: .8 }), many(g1(.006, .004, .008), each(6, i => [-.034 + (i % 3) * .012, .002, .04 + (i / 3 | 0) * .016]), { tone: .1, eachId: false }), many(g1(.003, .0022, .0025), each(12, i => [-.0535, 0, -.02 + i * .0055]), { tone: .95, eachId: false })), 0, y, 0);
  const riser = group(b(.003, .056, .14, -.0565, 0, .0, { tone: .3, accent: 3 }), b(.01, .008, .1, -.0515, .018, .012, { tone: .1 }), b(.01, .008, .1, -.0515, .042, .012, { tone: .1 }), card(.02), card(.044));

  const psu = () => group(b(.06, .04, .185, 0, 0, 0, { tone: .6 }), many(g1(.034, .001, .004), each(7, i => [0, .04, .066 - i * .011]), { tone: .06, eachId: false }), b(.044, .001, .05, 0, .04, -.05, { tone: .97 }), many(g1(.03, .001, .004), [0, 1, 2].map(i => [0, .041, -.035 - i * .014]), { tone: .15, eachId: false }), b(.036, .003, .016, .004, .018, .1, { tone: .9, accent: 1 }), many(g1(.0024, .0045, .012), each(6, i => [-.009 + i * .005, .0173, .101]), { tone: .95, eachId: false }), b(.062, .042, .003, 0, -.001, -.094, { tone: .4 }), weld(group(b(.004, .03, .022, -.02, .005, -.106), b(.004, .03, .022, .012, .005, -.106), b(.036, .03, .004, -.004, .005, -.118)), { tone: .3, accent: 1 }), b(.0008, .024, .13, .0302, .008, 0, { tone: .75 }));

  // A part is pinned at its middle, so that the assembly line runs through it.
  const part = (n, name, note, node, pos, c, explode, call) => ({ n, name, note, call, node: at(group(pack(k, at(node, ...pos))), -c[0], -c[1], -c[2]), at: c, explode });
  // The second one of a pair has the same number and no callout.
  const pair = (n, name, note, make, x, y, z, explode) => xs.map(i => part(n, name, note, make(), [i * x, y, z], [i * x, y + .012, z], explode, i > 0));
  return assembly({ id: 'server', name: '2U server', dims: [.482, H, D], parts: [
    { n: 1, name: 'Chassis', note: 'The steel tray holds every part and slides out of the rack on rails.', node: pack(k, chassis) },
    part(2, 'Lid', 'Closes the case, so that the fans pull air over all the parts.', lid, [0, H - .0028, 0], [0, .08, -.1], [[0, .45, 0], [-1.42, .45, 0]]),
    part(3, 'Drive cage', 'Holds twelve drives and connects them to the board behind them.', cage, [0, 0, F], [0, .04, .3], [[0, 0, .3], [-.96, 0, .3]]),
    { ...part(4, 'Hot-swap drive', 'Stores data. You can change it while the server runs.', hero, [px(3), py(2), F], [px(3), .07, .3], [0, 0, .5]), on: 'Drive cage' },
    part(5, 'Fan wall', 'Six fans pull cool air in through the drives and push it over the processors.', fans, [0, .003, .15], [0, .04, .15], [[0, .3, 0], [-.9, .3, 0]]),
    part(6, 'Mainboard', 'Connects processors, memory, drives and cards.', board, [0, .01, -.12], [0, .012, -.12], [0, .66, 0]),
    ...pair(7, 'Processors', 'Two chips do the computing.', chip, cx(1), .0195, -.02, [0, 1.14, 0]),
    ...pair(8, 'Heat sinks', 'Copper pipes and thin fins move heat from the processors into the air.', sink, cx(1), .0275, -.02, [0, 1.42, 0]),
    part(9, 'Memory modules', 'Hold the data that the processors work on now.', dimms, [0, .012, -.02], [.04, .03, -.02], [[0, .755, 0], [0, .755, -1.05]]),
    part(10, 'Network cards', 'Send and receive data over optical fiber or copper.', riser, [.05, .017, -.29], [.05, .05, -.29], [[0, .22, 0], [1, .22, 0]]),
    ...pair(11, 'Power supplies', 'Two units share the load. One alone can keep the server on.', psu, .178, .005, -.285, [0, 0, -.72]),
  ] });
};
