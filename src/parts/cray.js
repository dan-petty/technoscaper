// The mainframe of the Cray-1 (Cray Research, 1976), in millimeters. Published: base 103 1/2 in across and 19 in high, columns 56 1/2 in across and 77 in high with the base,
// 12 columns over 270 degrees, 2 chassis of 28 in and 72 modules in each column, boards of 6 by 8 in, three power supplies for each column.
// Not published, taken in proportion from the drawing in Russell's paper and from museum photos: ribs, bars, depth of the wiring, pipes, and the size and shape of the power supplies.
// Around the y axis the columns stand 22.5 degrees apart. In the frame of a column, z points away from the middle and x runs along its face.
import { rect, disc, plan } from './plan.js';
export const meta = {
  id: 'cray', name: 'Supercomputer of 1976', tier: '1970s',
  caption: 'The Cray-1, the fastest computer in the world from 1976 to 1982. Its columns stand in a C, so that the wires inside stay short.',
  source: ['https://tcm.computerhistory.org/ComputerTimeline/Chap44_cray1_CS2.pdf', 'https://bitsavers.org/pdf/cray/CRAY-1/2240004E_Hardware_Reference_197905.pdf', 'https://www.computerhistory.org/revolution/supercomputers/10/7', 'https://en.wikipedia.org/wiki/Cray-1'],
  view: { height: 4.75, radius: 2.9, target: [-.12, 1.42, .85] },
};
export default k => {
  const { group, at, turn, box, cyl, many, tube, assembly } = k, { flat, part } = plan(k), P = Math.PI, step = P / 8, tan = Math.tan(step / 2);
  const w = z => z * tan;    // half width of a wedge at z
  const all = Array.from({ length: 12 }, (_, i) => i + 1).map(i => (i - 10) * step), others = all.filter(a => Math.abs(a) > .01);
  const wedge = (z1, z2, h, trim, hint, holes) => flat([[-w(z1) + trim, z1], [w(z1) - trim, z1], [w(z2) - trim, z2], [-w(z2) + trim, z2]], h, hint, holes);
  const every = (angles, f) => angles.map(a => turn(group([f(a)].flat(9)), 0, a, 0)), Y = i => 502 + i * 9.87 + (i > 71 ? 8 : 0), slots = Array.from({ length: 144 }, (_, i) => Y(i));
  let seed = 7; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; };

  // One circuit module: a copper plate between two boards. Flat packs stand in rows on both boards; the 96 pin pairs are at the inner edge.
  const packs = []; for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) packs.push([-64 + i * 11.6, 0, -84 + j * 14.4]);
  const single = group(
    at(box(168, 1.6, 200, { tone: .5, accent: 2 }), 0, 3, 0), [1.4, 4.6].map(y => at(box(152, 1.6, 203, { tone: .28 }), 0, y, 0)),
    many(box(7.4, 1.5, 10), packs.map(([x, , z]) => [x, 6.2, z]), { tone: .92 }), many(box(7.4, 1.4, 10), packs.map(([x, , z]) => [x, 0, z]), { tone: .92 }),
    many(box(1.4, 1.8, 10), packs.filter(([x]) => x < 60).map(([x, , z]) => [x + 5.8, 6.2, z]), { tone: .1, eachId: false }),
    at(box(146, 6, 9, { tone: .12 }), 0, 1, -101), at(box(150, 5, 4, { tone: .95 }), 0, 1.5, 103), [-1, 1].map(s => at(box(9, 7, 14, { tone: .97 }), s * 70, .6, 105)));
  // The other 143 modules of the column: board edges, plates, and the light test strip that a technician sees.
  const rest = slots.map((y, i) => [y, i]).filter(([, i]) => i !== 104);
  const modules = group(many(box(152, 6, 190), rest.map(([y, i]) => [0, y + 1, 586]), { tone: .3 }), many(box(168, 1.4, 196), rest.map(([y, i]) => [0, y + 3.3, 588]), { tone: .5, accent: 2, eachId: false }),
    many(box(118, 4, 5), rest.map(([y, i]) => [0, y + 2, 684]), { tone: .93 }), many(box(10, 7, 9), rest.flatMap(([y, i]) => [-1, 1].map(s => [s * 69, y + .8, 684])), { tone: .08, eachId: false }));

  // Cold bars: wedges of aluminum on both sides of the modules, with grooves for the copper plates and a steel tube inside that comes out at both ends.
  const side = s => { const pts = [[84.5, 498], [w(498) - 9.5, 498], [w(688) - 9.5, 688], [84.5, 688]].map(([x, z]) => [s * x, z]), hole = disc(s * 106, 650, 9, 14); return group(
    at(flat(pts, 1424, { tone: .9 }, [hole]), 0, 500, 0), many(box(1.6, 3, 190), slots.map(y => [s * 84.6, y + 2.6, 593]), { tone: .2, eachId: false }), many(cyl(3.4, 3.4, 3, {}, 8).geometry.rotateX(P / 2), Array.from({ length: 24 }, (_, i) => [s * 98, 525 + i * 60, 688]), { tone: .35, eachId: false }),
    tube([[s * 106, 487, 650], [s * 106, 520, 650], [s * 106, 1900, 650], [s * 106, 1926, 650]], 8, { tone: .55 }, 6, 12)); };
  const bars = group(side(-1), side(1), tube([[-106, 1924, 650], [-106, 1929, 648], [-98, 1932, 640], [98, 1932, 640], [106, 1929, 648], [106, 1924, 650]], 5.5, { tone: .55, accent: 2 }, 40, 10), [500, 1213.5, 1921].map((y, i) => at(box(168, i === 1 ? 6 : 3, 12, { tone: .75 }), 0, y - (i === 1 ? .3 : 0), 502)));

  // A closed column seen from outside: cover in a light frame, cap on top.
  const cover = () => group(at(box(238, 1420, 9, { tone: .42 }), 0, 503, 697.5), [-1, 1].map(s => at(box(8, 1430, 13, { tone: .96 }), s * 115, 498, 698)), [498, 1920].map(y => at(box(222, 8, 13, { tone: .96 }), 0, y, 698)));
  const rib = () => group(at(box(14, 1473, 226, { tone: .88 }), 0, 483, 600), at(box(44, 1473, 12, { tone: .97 }), 0, 483, 711));
  const back = () => group(at(box(176, 1428, 6, { tone: .8 }), 0, 498, 483), many(box(150, 5, 5), slots.map(y => [0, y + 1.4, 478]), { tone: .12, eachId: false }), [-60, 0, 60].map(x => at(box(3, 1424, 5, { tone: .6 }), x, 500, 477)));
  const tower = group(every(others, () => [cover(), at(wedge(486, 690, 1426, 9, { tone: .35 }), 0, 500, 0)]), every(all, () => [back(), at(wedge(470, 692, 10, 8, { tone: .7 }), 0, 1939, 0), at(wedge(470, 704, 14, 8, { tone: .7 }), 0, 483, 0)]),
    every([all[0] - step / 2, ...all.map(a => a + step / 2)], () => rib()), turn(group(at(box(10, 1440, 218, { tone: .42 }), -12, 494, 590)), 0, all[0] - step / 2, 0), turn(group(at(box(10, 1440, 218, { tone: .42 }), 12, 494, 590)), 0, all[11] + step / 2, 0));

  // Wire mat: every signal runs over a twisted pair from one module to another, so the inner wall of the C is a thick blue fur of wires.
  const curve = (a, b, bow, r) => { const q = t => { const an = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t - bow * .5 * Math.sin(P * t), off = an - Math.round(an / step) * step, rr = 467 / Math.cos(off) - bow * Math.sin(P * t) ** .6; return [Math.sin(an) * rr, y, Math.cos(an) * rr]; }; return tube(Array.from({ length: 7 }, (_, i) => q(i / 6)), r, { tone: rnd(.55, .95), accent: 1 }, 10, 3); };
  const lo = all[0] - .16, hi = all[11] + .16, clip = v => Math.min(hi, Math.max(lo, v)), high = v => Math.min(1905, Math.max(530, v)), wires = [];
  for (const a of all) for (let i = 0; i < 62; i++) { const x = clip(a + rnd(-.17, .17)), y = rnd(530, 1905), far = i % 5 === 0; wires.push(curve([x, y], [clip(x + rnd(-1, 1) * (far ? .75 : .22)), high(y + rnd(-1, 1) * (far ? 240 : 420))], rnd(12, 52), rnd(2.2, 3.4))); }
  const mat = group(every(all, () => at(wedge(464, 474, 1410, .5, { tone: .62, accent: 1 }), 0, 508, 0)), wires);

  // Bench: wedge-shaped cushions, a panel in front, and end panels at the opening.
  const SEAT = 1289, cushion = () => group(at(wedge(728, SEAT, 40, 2, { tone: .38 }), 0, 424, 0), at(wedge(734, SEAT - 7, 13, 9, { tone: .42 }), 0, 464, 0), at(wedge(742, SEAT - 16, 6, 18, { tone: .46 }), 0, 477, 0));
  const skirt = () => group(at(box(w(SEAT) * 2 - 4, 376, 12, { tone: .42 }), 0, 48, SEAT - 6), at(box(w(SEAT) * 2 - 8, 376, 6, { tone: .7 }), 0, 48, SEAT - 15), at(box(w(SEAT) * 2 - 16, 47, 8, { tone: .06 }), 0, 1, SEAT - 16));
  // Power supply: plate with the Freon tube, a transformer with three coils, a choke, a row of diodes and two bus bars.
  const supply = (seg = 18) => group(at(box(172, 14, 214, { tone: .82 }), 0, 0, 0), at(box(172, 250, 10, { tone: .74 }), 0, 14, -96),
    [28, 214].map(y => at(box(150, 24, 44, { tone: .3 }), 0, y, -32)), many(box(18, 164, 40), [-60, 0, 60].map(x => [x, 51, -32]), { tone: .34 }), many(cyl(26, 26, 150, {}, seg), [-60, 0, 60].map(x => [x * .93, 58, -32]), { tone: .55, accent: 2 }), many(cyl(27, 27, 5, {}, seg), [-60, 0, 60].flatMap(x => [58, 131, 203].map(y => [x * .93, y, -32])), { tone: .9 }),
    at(cyl(34, 34, 74, { tone: .5, accent: 2 }, 22), -40, 14, 52), at(cyl(15, 15, 82, { tone: .25 }, 14), -40, 14, 52), many(cyl(13, 13, 60, {}, seg > 9 ? 14 : 8), [20, 50].flatMap(x => [36, 68].map(z => [x + 6, 14, z])), { tone: .95 }), many(cyl(8, 8, 14, {}, 10), Array.from({ length: 6 }, (_, i) => [-70 + i * 28, 14, 95]), { tone: .1 }),
    [-1, 1].map(s => at(box(22, 60, 5, { tone: .97 }), s * 45, 264, -96)), tube([[-78, 262, -86], [-78, 40, -86], [-70, 24, -80], [70, 24, -80], [78, 40, -86], [78, 262, -86]], 5, { tone: .5, accent: 2 }, seg * 2, seg > 9 ? 8 : 4));
  const trio = seg => group([[-104, 1130, 0], [104, 1130, 0], [0, 880, 0]].map(([x, z]) => at(supply(seg), x, 21, z)));

  // Base: floor, posts under the columns, walls between the sections, and the two Freon pipes that feed all cold bars.
  const pipe = (r, y, drop) => { const a0 = all[0] - .1, a1 = all[11] + .1, p = [[Math.sin(a1 + drop) * r, 6, Math.cos(a1 + drop) * r]]; for (let i = 0; i <= 60; i++) { const a = a1 + (a0 - a1) * i / 60; p.push([Math.sin(a) * r, y, Math.cos(a) * r]); } return tube(p, 15, { tone: .5, accent: 2 }, 180, 10); };
  const base = group(every(all, () => [at(wedge(455, 1268, 20, 0, { tone: .72 }), 0, 0, 0), at(wedge(470, 704, 26, 6, { tone: .6 }), 0, 457, 0), [-1, 1].flatMap(s => [at(box(26, 437, 26, { tone: .8 }), s * (w(490) - 20), 20, 492), at(box(26, 437, 26, { tone: .8 }), s * (w(684) - 24), 20, 684)]),
    tube([[-50, 110, 560], [-50, 300, 560], [-70, 420, 640], [-106, 470, 650], [-106, 484, 650]], 7, { tone: .5, accent: 2 }, 24, 8), tube([[50, 200, 610], [50, 320, 610], [80, 420, 645], [106, 470, 650], [106, 484, 650]], 7, { tone: .5, accent: 2 }, 24, 8)]),
    every([...all.slice(1).map(a => a - step / 2)], () => [at(box(5, 400, 530, { tone: .76 }), 0, 20, 1000)]), pipe(560, 110, .06), pipe(610, 200, .03), every(others, () => [trio(8), skirt()]),
    [[all[0] - step / 2, 1], [all[11] + step / 2, -1]].map(([a, s]) => turn(group(at(box(12, 420, 552, { tone: .42 }), s * 7, 1, 1004), at(box(12, 455, 250, { tone: .08 }), s * 7, 1, 580)), 0, a, 0)));

  return assembly({ id: 'cray', name: 'Supercomputer of 1976', dims: [2.629, 1.956, 2.629], parts: [
    part('Wire mat', 'Many thousands of twisted wire pairs join the modules. They all run on the inside of the C, where the way is shortest.', mat, [0, 0, 0], [0, 1620, 0]),
    part('Tower', 'Twelve wedge-shaped columns stand in three quarters of a circle. One of them is taken apart here.', tower, [0, 0, 0]),
    part('Cold bars', 'Two aluminum bars line the sides of a column. A steel tube with cold Freon runs through each of them.', bars, [0, 0, 0], [0, 0, 330], [0, 640, 330], [0, 640, 1130]),
    part('Circuit modules', 'A column holds 144 modules in two chassis, one above the other. They slide in from outside like drawers.', modules, [0, 0, 0], [0, 0, 480], [0, 640, 480], [0, 640, 1800]),
    part('One module', 'Two circuit boards with a copper plate between them. The plate leads the heat to the cold bars.', single, [0, Y(104), 588], [0, 0, 700], [0, 640, 700], [0, 640, 2320]),
    part('Column cover', 'A panel closes the outside of each column. Without it, all the modules are within reach.', cover(), [0, 0, 0], [0, 0, 700], [0, 640, 700], [0, 640, 2870]),
    part('Bench cushions', 'Padded seats around the tower. They cover the power supplies.', group(every(all, cushion)), [0, 0, 0], [0, 330, 0]),
    part('Power supplies', 'Three supplies feed each column with direct current at 5.2 and 2 volts. Transformers and diodes do the work.', trio(), [0, 0, 0], [0, 0, 1050]),
    part('Bench panel', 'Closes the front of the bench. Behind it are the power supplies and the cooling pipes.', skirt(), [0, 0, 0], [0, 0, 1750]),
    part('Base and pipes', 'Carries the tower. Two pipes inside bring Freon to the cold bars and take it back.', base, [0, 0, 0]),
  ] });
};
