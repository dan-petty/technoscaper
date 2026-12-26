// One compute cabinet of Frontier (Oak Ridge, 2021): an HPE Cray EX4000, 1181 mm wide, 2489 mm high and 1740 mm deep. Millimeters; the front faces +z.
// Published: 8 chassis in two stacks, 8 upright compute blades (2 nodes each) and 4 flat switch blades in a chassis, 4 power shelves of up to 8 rectifiers.
// Not published, taken in proportion from the drawings in HPE's brochure and in the slides of Oak Ridge: size of a chassis, a blade, a rectifier and the pipes, and the places in the blade.
// The machine has no front doors: the hoses of the blades are open to the aisle. The upper left chassis and one blade of it come apart.
import { rect, disc, plan } from './plan.js';
export const meta = {
  id: 'exascale', name: 'Supercomputer cabinet', tier: '2020s',
  caption: 'A compute cabinet of Frontier, the first exascale supercomputer. Liquid cools every part; there are no fans.',
  source: ['https://assets.ext.hpe.com/is/content/hpedam/documents/a50002000-2999/a50002389/a50002389enw.pdf', 'https://nowlab.cse.ohio-state.edu/static/media/workshops/presentations/exacomm22/01_Keynote_ExaComm22-Frontiers_Exascale_Architecture-final.pdf', 'https://www.glennklockwood.com/garden/cray-ex', 'https://docs.olcf.ornl.gov/systems/frontier_user_guide.html'],
  view: { height: 5.3, radius: 3.4, target: [-.35, .95, .95] },
};
export default k => {
  const { KIND, group, at, turn, box, cyl, many, tube, bar, assembly } = k, { flat, part } = plan(k), P = Math.PI;
  const row = j => 130 + j * 495, CX = 320, places = [0, 1, 2, 3].flatMap(j => [-1, 1].map(s => [s * CX, row(j), 0])), [OX, OY] = [-CX, row(3)], rest = places.filter(([x, y]) => x !== OX || y !== OY);
  const put = (list, f) => list.map(([x, y, z]) => at(group([f(x, y)].flat(9)), x, y, z)), slot = i => -182 + i * 52, lay = (r, h, hint, seg = 16) => { const m = cyl(r, r, h, hint, seg); m.geometry.rotateX(P / 2); return m; };

  // Chassis: the compute half in front takes upright blades, the switch half behind it takes flat blades. x = 0 is its middle, y = 0 its floor.
  const chassis = () => group([0, 484].map(y => at(box(436, 6, 878, { tone: .8 }), 0, y, 259)), [-1, 1].map(s => at(box(5, 478, 878, { tone: .7 }), s * 215.5, 6, 259)), many(box(3, 5, 860), [6, 479].flatMap(y => Array.from({ length: 9 }, (_, i) => [-208 + i * 52, y, 259])), { tone: .35, eachId: false }),
    many(box(4, 400, 12), [-1, 1].flatMap(s => [-140, 120, 380, 640].map(z => [s * 219.5, 45, z])), { tone: .95 }),
    [[0, 6, 436, 14], [0, 470, 436, 14]].map(([x, y, a, h]) => at(box(a, h, 26, { tone: .9 }), x, y, -190)), [-1, 1].map(s => at(box(14, 450, 26, { tone: .9 }), s * 211, 20, -190)),
    [0, 484].map(y => at(box(436, 6, 440, { tone: .62 }), 0, y, -420)), [-1, 1].map(s => at(box(5, 478, 440, { tone: .55 }), s * 215.5, 6, -420)), many(box(8, 4, 420), Array.from({ length: 8 }, (_, i) => i).flatMap(i => [-1, 1].map(s => [s * 209, 40 + i * 52, -420])), { tone: .95, eachId: false }));
  // A closed compute blade: metal case, dark front with two levers and the two water couplings.
  const blades = list => group(many(box(47, 440, 850), list.map(x => [x, 18, 262]), { tone: .72 }), many(box(47, 440, 9), list.map(x => [x, 18, 691]), { tone: .2 }), many(box(9, 60, 12), list.flatMap(x => [40, 386].map(y => [x, y, 701])), { tone: .95 }), many(lay(8, 22, {}, 12), list.flatMap(x => [[x + 9, 300, 706], [x - 9, 340, 706]]), { tone: .85 }));
  // Hoses: each blade has one for cold and one for warm water. They swing out and down to two pipes, so a blade can come out while the others run.
  const hoses = (s = -1, q = 8) => { const cold = { tone: .5, accent: 2 }, warm = { tone: .5, accent: 1 }, xs = Array.from({ length: 8 }, (_, i) => slot(i)); return group(
    many(tube([[0, 300, 718], [0, 298, 760], [0, 262, 812], [0, 196, 828], [0, 128, 812], [0, 98, 775], [0, 96, 742]], 7.5, {}, q * 4, q), xs.map(x => [x + 9, 0, 0]), cold), many(tube([[0, 340, 718], [0, 340, 775], [0, 304, 838], [0, 196, 860], [0, 88, 850], [0, 54, 815], [0, 52, 782]], 7.5, {}, q * 4, q), xs.map(x => [x - 9, 0, 0]), warm),
    many(lay(10, 14, {}, q + 4), xs.flatMap(x => [[x + 9, 300, 724], [x - 9, 340, 724], [x + 9, 96, 752], [x - 9, 52, 790]]), { tone: .95 }), [[96, 733, cold], [52, 773, warm]].map(([y, z, c]) => bar([s * 228, y, z], [s * -202, y, z], 11, { ...c, tone: .75 }, 14))); };

  // Compute blade with its side open. It is built flat, z along the blade, and then set upright: the board looks to +x.
  const NODE = [-222, 222], gpus = NODE.flatMap(z => [-78, 78].flatMap(d => [-154, -58].map(x => [x, z + d]))), up = o => turn(o, 0, 0, -P / 2), sticks = NODE.flatMap(z => [0, 1, 2, 3].flatMap(i => [-1, 1].map(s => [107 + s * (46 + i * 11), z])));
  const open = up(group(box(440, 3, 850, { tone: .8 }), [-1, 1].map(s => at(box(4, 44, 850, { tone: .7 }), s * 218, 0, 0)), at(box(440, 44, 5, { tone: .7 }), 0, 0, -423), at(box(440, 47, 9, { tone: .2 }), 0, 0, 429), many(box(60, 9, 12), [-180, 166].map(x => [x, 19, 439]), { tone: .95 }),
    NODE.map(z => [at(box(420, 3, 372, { tone: .32 }), 0, 3, z), at(box(78, 7, 76, { tone: .62 }), 107, 6, z), at(box(62, 3, 60, { tone: .95 }), 107, 13, z)]).flat(), gpus.map(([x, z]) => at(box(86, 5, 136, { tone: .55 }), x, 6, z)), many(box(30, 3, 27), gpus.flatMap(([x, z]) => [-15, 15].map(d => [x, 11, z + d])), { tone: .5, accent: 3 }), many(box(11, 2.6, 13), gpus.flatMap(([x, z]) => [-1, 1].flatMap(s => [-23, -8, 8, 23].map(d => [x + s * 24, 11, z + d]))), { tone: .06 }),
    many(box(4, 24, 132), sticks.map(([x, z]) => [x, 6, z]), { tone: .45 }), many(box(6, 12, 13), sticks.flatMap(([x, z]) => [-54, -36, -18, 18, 36, 54].map(d => [x, 12, z + d])), { tone: .08, eachId: false }),
    NODE.flatMap(z => [-1, 1].map(s => at(box(150, 3, 80, { tone: .4 }), 110, 10, z + s * 134))), many(box(34, 5, 34), NODE.flatMap(z => [-1, 1].flatMap(s => [72, 146].map(x => [x, 13, z + s * 134]))), { tone: .92 }),
    many(box(62, 22, 40), [-150, -70, 40, 130].map(x => [x, 3, 0]), { tone: .9 }), many(cyl(9, 9, 16, {}, 14), [-195, -110, -20, 85, 185].map(x => [x, 3, 0]), { tone: .15 }), many(box(36, 24, 22), [-150, -98, -46, 46, 98, 150].map(x => [x, 8, -434]), { tone: .1 })));
  const hose = p => tube(p, 5, { tone: .12 }, p.length * 6, 8);
  const loop = NODE.flatMap(z => [-1, 1].map(s => hose([[8, 28, z + s * 16], [-10, 32, z + s * 8], [-58, 32, z + s * 6], [-104, 32, z + s * 6], [-190, 32, z + s * 14], [-205, 32, z + s * 78], [-190, 32, z + s * 146], [-154, 32, z + s * 150], [-106, 32, z + s * 146], [-104, 32, z + s * 78], [-58, 32, z + s * 104], [-16, 31, z + s * 110], [8, 28, z + s * 60]])));
  const plates = up(group(gpus.map(([x, z]) => at(flat(rect(82, 128, 12), 11, { tone: .3 }), x, 0, z)), gpus.map(([x, z]) => at(box(90, 3, 138, { tone: .55 }), x, 0, z)), many(box(16, 6, 34), gpus.flatMap(([x, z]) => [-1, 1].map(s => [x, 11, z + s * 48])), { tone: .95 }), many(box(5, 2, 62), gpus.flatMap(([x, z]) => [-24, 24].map(d => [x + d, 11, z])), { tone: .9 }), gpus.map(([x, z]) => at(cyl(6, 6, 20, { tone: .8 }, 12), x, 8, z)),
    NODE.flatMap(z => [at(flat(rect(76, 118, 8), 11, { tone: .6 }), 107, 2, z), at(box(24, 26, 330, { tone: .58 }), 12, 2, z), at(box(16, 20, 260, { tone: .58 }), 205, 6, z), ...[-1, 1].map(s => at(box(178, 4, 70, { tone: .85 }), 110, 4.5, z + s * 134)), many(bar([0, 16, -92], [0, 16, 92], 2.6, {}, 8), [0, 1, 2].flatMap(i => [-1, 1].map(s => [107 + s * (51.5 + i * 11), 0, z])), { tone: .95 }), ...[-1, 1].flatMap(s => [-90, 90].map(d => at(box(48, 12, 10, { tone: .58 }), 107 + s * 66, 10, z + d))), hose([[24, 18, z - 40], [44, 19, z - 40], [70, 19, z - 34]]), hose([[144, 19, z + 34], [180, 19, z + 40], [198, 18, z + 40]])]),
    loop, at(box(22, 14, 116, { tone: .58 }), 12, 11.5, 0), at(box(16, 14, 186, { tone: .58 }), 205, 9, 0), hose([[-98, 22, 418], [-98, 24, 400], [-60, 26, 392], [0, 24, 392], [12, 20, 386]]), hose([[-138, 22, 418], [-138, 33, 402], [-100, 36, 396], [60, 36, 403], [190, 30, 403], [205, 20, 380], [205, 18, 352]]), many(lay(7, 20, {}, 12), [-138, -98].map(x => [x, 22, 412]), { tone: .95 })));

  // Rectifiers: eight drawers of one shelf, two side by side in four rows. The middle of the bay is x = 0.
  const rectifier = () => { const xy = [0, 1, 2, 3].flatMap(i => [-1, 1].map(s => [s * 46, 14 + i * 116])); return group(many(box(88, 110, 700), xy.map(([x, y]) => [x, y, 330]), { tone: .6 }), many(box(88, 110, 10), xy.map(([x, y]) => [x, y, 685]), { tone: .2 }), many(box(7, 74, 14), xy.map(([x, y]) => [x + 24, y + 18, 696]), { tone: .95 }), many(lay(7, 24, {}, 12), xy.flatMap(([x, y]) => [30, 80].map(q => [x - 22, y + q, 700])), { tone: .8 }), many(box(24, 5, 3), xy.map(([x, y]) => [x - 8, y + 55, 691]), { tone: .95, eachId: false }), many(box(30, 60, 30), xy.map(([x, y]) => [x, y + 25, -34]), { tone: .1 })); };
  // Switch blade: a flat tray with one switch chip under its cold plate; cable ports at the back, plugs to all eight compute blades in front.
  const ys = [0, 1, 2, 3].map(i => 46 + i * 104), ports = Array.from({ length: 12 }, (_, i) => -176 + i * 32);
  const switches = full => group(ys.map(y => at(group([box(410, 3, 424, { tone: .8 }), ...[-1, 1].map(s => at(box(4, 34, 424, { tone: .75 }), s * 203, 0, 0)), at(box(410, 40, 10, { tone: .22 }), 0, 0, -217), many(box(24, 24, 24), ports.map(x => [x, 8, -216]), { tone: .9 }), ...(full ? [at(box(392, 3, 400, { tone: .35 }), 0, 3, 0), at(box(96, 6, 96, { tone: .6 }), 0, 6, 10), at(flat(rect(120, 120, 10), 12, { tone: .5, accent: 3 }), 0, 12, 10), many(box(34, 26, 24), Array.from({ length: 8 }, (_, i) => [slot(i), 6, 206]), { tone: .1 }), tube([[30, 18, 10], [120, 26, 0], [160, 26, -90], [160, 22, -200]], 6, { tone: .5, accent: 2 }, 24, 8), tube([[-30, 18, 10], [-120, 26, 0], [-160, 26, -90], [-160, 22, -200]], 6, { tone: .5, accent: 1 }, 24, 8), many(box(26, 10, 60), [-120, -60, 60, 120].map(x => [x, 6, 130]), { tone: .85 })] : [])]), 0, y, -422)));
  // Copper cables between the switches: both ends of each cable have a plug in a port.
  const links = [[0, 1, 0], [1, 2, 1], [2, 3, 2], [0, 2, 3], [1, 3, 4], [0, 3, 5], [2, 3, 6], [0, 1, 7], [1, 2, 8], [0, 2, 9], [1, 3, 10], [0, 3, 11]];
  const cables = (q = 8) => { const e = links.flatMap(([a, b, i]) => [[ports[i], ys[a] + 9, -668], [ports[i], ys[b] + 9, -668]]); return group(links.map(([a, b, i]) => { const x = ports[i], A = ys[a] + 20, B = ys[b] + 20, o = -760 - 30 * (b - a), d = i % 2 ? 9 : -9; return tube([[x, A, -684], [x, A, -715], [x + d, A + 24, o], [x + d, (A + B) / 2, o - 8], [x + d, B - 24, o], [x, B, -715], [x, B, -684]], 5.5, { kind: KIND.signal, tone: .5 }, q * 5, q); }), many(box(20, 22, 32), e, { tone: .12 })); };

  // Cabinet: posts, floor, top, power bay in the middle, the pipes that go up at both sides, and everything that stays in place.
  const riser = s => [[733, 2, 9], [773, 1, 9]].map(([z, accent]) => group(bar([s * 560, 150, z], [s * 560, 2190, z], 12, { tone: .75, accent }, 14), at(cyl(16, 16, 26, { tone: .95 }, 16), s * 560, 2164, z)));
  const posts = [-1, 1].flatMap(s => [-846, -190, 846].map(z => at(box(34, 2040, z === -190 ? 60 : 36, { tone: .22 }), s * 557, 90, z)));
  const cabinet = group(at(box(1150, 90, 1700, { tone: .2 }), 0, 30, 0), many(cyl(26, 22, 30, {}, 18), [-1, 1].flatMap(s => [-1, 1].map(q => [s * 500, 0, q * 760])), { tone: .7 }), posts, at(box(1150, 26, 1728, { tone: .25 }), 0, 2130, 0), [-1, 1].map(s => at(box(4, 2010, 1330, { tone: .5 }), s * 98.5, 120, 28)), at(box(180, 1980, 380, { tone: .45 }), 0, 130, -260), many(box(192, 10, 740), [0, 1, 2, 3].map(j => [0, row(j) - 1, 320]), { tone: .85 }),
    many(box(12, 10, 1660), [0, 1, 2, 3].flatMap(j => [-1, 1].map(s => [s * 545, row(j) - 5, 0])), { tone: .8 }), many(box(440, 5, 14), places.flatMap(([x, y]) => [690, -630].map(z => [x, y - 5, z])), { tone: .8 }),
    [-1, 1].flatMap(riser), at(box(13, 2210, 1734, { tone: .28 }), -583.5, 34, 0), at(box(1150, 6, 420, { tone: .5 }), 0, 2413, -560), [-1, 1].map(q => at(box(1150, 70, 5, { tone: .55 }), 0, 2419, -560 + q * 207)), many(box(24, 257, 24), [-1, 1].flatMap(s => [-1, 1].map(q => [s * 520, 2156, -560 + q * 180])), { tone: .5 }),
    put(rest, x => [chassis(), blades(Array.from({ length: 8 }, (_, i) => slot(i))), hoses(Math.sign(x), 5), switches(false), cables(5)]), [1, 2, 3].map(j => at(rectifier(), 0, row(j) + 9, 0)));
  const panel = group(at(box(13, 2210, 1734, { tone: .28 }), 583.5, 34, 0), [784, 1884].map(y => at(box(1.5, 6, 1734, { tone: .9 }), 590, y, 0)), many(box(1.5, 14, 14), [150, 700, 1300, 1800, 2150].flatMap(y => [-1, 1].map(s => [590, y, s * 820])), { tone: .8 }));

  // Pipes on top: one for cold and one for warm water, as wide as the cabinet, so that a row of cabinets makes one long line to the pump unit.
  const main = (z, accent) => { const lie = (r, h, x, hint) => { const m = cyl(r, r, h, hint, 32); m.geometry.rotateZ(-P / 2); return at(m, x, 2300, z); }; return group(lie(52, 1130, -565, { tone: .85, accent }), [-590, 565].map(x => lie(78, 25, x, { tone: .7 })), many(cyl(6, 6, 5, {}, 6).geometry.rotateZ(-P / 2), Array.from({ length: 8 }, (_, i) => [590, 2300 + Math.sin(i * P / 4 + .2) * 65, z + Math.cos(i * P / 4 + .2) * 65]), { tone: .95 }), [-430, 430].map(x => at(box(46, 86, 60, { tone: .45 }), x, 2166, z))); };
  const drop = (z, to, accent, lift) => [-1, 1].map(s => tube([[s * 300, 2300, z], [s * 300, 2300 + lift, z + 60], [s * 330, 2310 + lift, z + 140], [s * 500, 2300, to - 70], [s * 556, 2250, to], [s * 560, 2191, to]], 14, { tone: .6, accent }, 44, 10));
  const supply = group(main(360, 2), main(80, 1), drop(360, 733, 2, 60), drop(80, 773, 1, 120));

  const lift = (o, x = OX, y = OY) => at(group(o), x, y, 0);
  return assembly({ id: 'exascale', name: 'Supercomputer cabinet', dims: [1.181, 2.489, 1.74], parts: [
    part('Supply pipes', 'One pipe brings cool water to the cabinet, and one takes the warm water back to the pump unit of the row.', supply, [0, 0, 0], [0, 560, 0]),
    part('Cabinet', 'A steel frame for eight chassis in two stacks. Pipes at the sides and power shelves in the middle feed them.', cabinet, [0, 0, 0]),
    part('Side panel', 'Closes the end of a row of cabinets. Between two cabinets there is none.', panel, [0, 0, 0], [1250, 0, 0]),
    part('Chassis', 'A metal box for eight upright compute blades. Its rear half holds the flat switch blades.', lift(chassis()), [0, 0, 0], [0, 0, 1560]),
    part('Compute blades', 'Seven of the eight blades of this chassis. Each one is two complete computers side by side.', lift(blades([0, 1, 2, 3, 4, 5, 6].map(slot))), [0, 0, 0], [0, 0, 2760]),
    part('Open blade', 'Two computers on one tray. Each has one main processor, eight memory modules and four accelerators, which do most of the math.', lift(at(open, slot(7) - 23.5, 238, 262)), [0, 0, 0], [0, 0, 3180], [0, -1080, 3180]),
    part('Cold plates', 'Metal plates with water inside lie on every hot chip. Black hoses join them to the couplings at the front.', lift(at(plates, slot(7) - 9.4, 238, 262)), [0, 0, 0], [0, 0, 3180], [0, -1080, 3180], [640, -1080, 3180]),
    part('Blade hoses', 'A blue hose with cool water and a red hose with warm water for each blade. The couplings close without a drip.', lift(hoses()), [0, 0, 0], [0, 0, 3420]),
    part('Rectifiers', 'Eight units of one power shelf. They turn alternating current from the building into direct current of 380 volts.', rectifier(), [0, row(0) + 9, 0], [0, 0, 1500]),
    part('Switch blades', 'Four network switches lie across the compute blades, so each one plugs straight into all eight of them.', lift(switches(true)), [0, 0, 0], [0, 0, -1700]),
    part('Network cables', 'Copper cables carry data between the switches. Glass fibers go to cabinets that are farther away.', lift(cables()), [0, 0, 0], [0, 0, -2300]),
  ] });
};
