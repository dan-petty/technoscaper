// The drum unit of the IBM 650 (1954) in millimeters. The axis lies along x, with the pulley end at +x.
// Published in IBM's Customer Engineering Manual of Instruction for the 650 (figures I-3 to I-7 and II-57 to II-64): drum 4 inches wide and 16 inches long, 12,500 turns a minute, 40 bands of five tracks, six head bars, a belt with teeth at the right end.
// The science museum in Milan gives 10 cm by 41 cm for its drum, 3.5 cm by 50.5 cm for the shaft and 6 cm for the pulley.
// Not published, so taken in proportion from IBM's photo of the unit, the drawings of the drum and the head, and photos of an open 650: the bars and socket rails, the bed plate and the pedestal.
// The place of the motor in the pedestal is an assumption; its pulley follows from a motor of about 3,500 turns a minute. The magnetic spots are drawn much larger than they were: 600 digits stood around the drum.
import { arc, disc, plan } from './plan.js';
export const meta = {
  id: 'drummemory', name: 'Magnetic drum memory', tier: '1950s',
  caption: 'The drum of the IBM 650 of 1954. A metal cylinder turned 12,500 times a minute and kept 2,000 ten-digit numbers as magnetic spots.',
  source: ['https://archive.computerhistory.org/resources/access/text/2012/07/102726995-05-01-acc.pdf', 'https://commons.wikimedia.org/wiki/File:Memoria_a_tamburo_magnetico_per_sistema_IBM_650_-_Museo_scienza_tecnologia_Milano_D1171.jpg'],
  view: { height: 1.68, radius: 1.8, target: [.2, .57, -.2] },
};
export default k => {
  const { KIND, group, at, turn, box, cyl, washer, revolve, many, tube, bar, helix, extrude, assembly } = k, { part } = plan(k), P = Math.PI, D = P / 180;
  const b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), ax = (o, x = 0, y = 0, z = 0) => at(turn(o, 0, 0, -P / 2), x, y, z); // ax: a round body along x
  const side = (pts, d, hint, holes) => turn(extrude(pts.map(([z, y]) => [-z, y]), d, hint, holes?.map(h => h.map(([z, y]) => [-z, y]))), 0, P / 2); // a plate that stands across x, drawn as z and y
  const alu = { tone: .88 }, bright = { tone: .97 }, dark = { tone: .1 }, iron = { tone: .32 }, sig = { kind: KIND.signal, tone: .6, accent: 1 };
  const BED = 230, A = BED + 150, LOW = 114, PX = 250, HEAD = [-70, -34, 2, 38, 74, 110], RAIL = HEAD.map(a => a + 18); // bed plate, axis, motor, belt; the angles of the bars from the top towards the front

  // Heads. The groups follow figure I-6: 40 bands and spares, then the timing heads at the pulley end; the X bar has only the buffer heads.
  const X = i => -190 + i * 8, slots = r => Array.from({ length: 48 }, (_, i) => i).filter(i => (r === 0 ? i > 33 && i < 45 : i !== 6 && i !== 29 && i < (r > 2 ? 48 : 42) && !(i > 41 && i < 44)));
  const shape = side([[-2.4, 51.9], [2.4, 51.9], [8, 60], [9, 86], [-9, 86], [-8, 60]], 6.6).children[0].geometry.clone().rotateY(P / 2);
  const bars = group([-1, 1].map(s => group(b(424, 7, 8, 0, 68, s * 17, alu), many(cyl(2.6, 2.6, 1.6, {}, 8), [-206, 206].map(x => [x, 75, s * 17]), dark))));
  const heads = (r, skip) => { const xs = slots(r).filter(i => i !== skip).map(X); return group(bars.clone(), many(shape, xs.map(x => [x, 0, 0]), { tone: .38 }), many(box(6.6, 4, 44), xs.map(x => [x, 75, 0]), { tone: .55 }), many(cyl(2.7, 2.7, 3, {}, 8), xs.flatMap(x => [[x, 79, -17], [x, 79, 17]]), bright), many(cyl(1.6, 1.6, 7, {}, 6), xs.map(x => [x, 86, 4]), bright),
    [0, 1].map(q => many(tube([[0, 86, -3], [-1, 98, 6], [1, 112, 18], [0, 124, 30], [0, 134, 38]], 1.4, {}, 8, 5), xs.filter((_, i) => i % 2 === q).map(x => [x, 0, 0]), { tone: q ? .3 : .6, ...(q && { accent: 2 }), eachId: false })), xs.map(x => at(turn(b(7, 14, 25, 0, 0, 0, bright), 18 * D), x, 134.2 * Math.cos(18 * D), 134.2 * Math.sin(18 * D)))); };
  const ringOf = (list, f) => list.map(([a, r]) => turn(f(r), a * D)), ONE = 40;

  // One head, cut open: a core of thin sheets with a narrow gap at the drum, a bobbin with two windings, a spring and an adjusting screw.
  const one = group(side([[-2.4, 52.6], [-8, 60], [-9, 86], [9, 86], [9, 82], [-6, 82], [-6, 61], [-1, 54]], 6.6, { tone: .38 }), b(6.6, 4, 44, 0, 75, 0, { tone: .55 }), many(cyl(2.7, 2.7, 3, {}, 14), [[0, 79, -17], [0, 79, 17]], bright), many(cyl(1.7, 1.7, 13, {}, 10), [[0, 62, -17], [0, 62, 17]], { tone: .75 }), at(cyl(1.8, 1.8, 14, bright, 12), 0, 80, 5), at(cyl(3.2, 3.2, 2, dark, 6), 0, 87, 5),
    many(box(1, 1, 1), [-1.8, -.6, .6, 1.8].flatMap(x => [[x, 54, -4.4, 0, 1, 17, 2.4], [x, 54, 4.6, 0, 1, 17, 2.4], [x, 69, .1, 0, 1, 2.6, 11.2], [x, 51.9, -2.2, 0, 1, 2.2, 3.6], [x, 51.9, 2.2, 0, 1, 2.2, 3.6]]), { tone: .8 }), many(washer(3.6, 1.6, 1, {}, 16), [0, 1, 2, 3, 4, 5, 6, 7].map(i => [0, 57 + i * 1.25, -4.4]), { tone: .5, accent: 2 }), at(helix(1.7, 1.4, 5, .4, { tone: .3 }), 0, 73, 5),
    [-1, 0, 1].map((d, i) => tube([[d, 86, -3], [-d * 1.5, 98, 6], [d * 1.5, 112, 18], [-d, 124, 30], [0, 134, 38]], .8, { tone: [.3, .85, .5][i], ...(i !== 1 && { accent: 2 }) }, 16, 6)), at(turn(group(b(7, 14, 25, 0, 0, 0, bright), many(cyl(.7, .7, 6, {}, 6), [-8, -4, 0, 4, 8].map(z => [0, -6, z]), { tone: .8 })), 18 * D), 0, 134.2 * Math.cos(18 * D), 134.2 * Math.sin(18 * D)));

  // Socket rails: a sheet from frame to frame, a strip with a socket for each plug, and the trunk cable that leaves at the left end through the bed plate.
  const rail = group(b(424, 36, 2, 0, 93, 0, alu), b(424, 2.5, 30, 0, 128, 0, bright), b(388, 5, 22, -2, 130.4, 0, { tone: .2 }), [-1, 1].map(s => b(424, 7, 2, 0, 123, s * 15, alu)), many(box(1.4, 1, 1.4), Array.from({ length: 96 }, (_, i) => [X(Math.floor(i / 2)) + 2, 135, i % 2 ? 7 : -7]), { tone: .9, eachId: false }), many(cyl(2.8, 2.8, 2, {}, 8), [-206, 206].map(x => [x, 130, 0]), dark));
  const trunk = RAIL.map((a, i) => { const p = (r, x, q = 0) => [x, A + (r) * Math.cos((a + q) * D), r * Math.sin((a + q) * D)], f = [0, 1, 2, 3, 4, 5][i], z = [-105, -63, -21, 21, 63, 105][f]; return tube([p(118, -150, 3), p(118, -214, 3), p(118, -246, 3), [-272, A + 104 * Math.cos(a * D) * .86, 112 * Math.sin(a * D) * .95], [-290, A - 40, z], [-290, BED + 40, z], [-290, BED - 26, z]], 5.5, { tone: [.25, .45][i % 2] }, 44, 10); });

  // The drum: a steel cylinder with a copper sleeve, cut open, with the pulley at its right end. Over it lies the magnetic coat, drawn apart.
  const cutaway = { open: P * .5, start: -P / 2 }, DL = 203;
  const drum = group(ax(revolve([[49, -DL], [50.2, -DL], [50.2, DL], [49, DL]], cutaway, { tone: .55, accent: 2 }, 72)), ax(revolve([[37, -DL], [48.9, -DL], [48.9, DL], [37, DL], [37, DL - 26], [32, DL - 30], [32, 30 - DL], [37, 26 - DL]], cutaway, { tone: .78 }, 72)), ax(revolve([[20, 203.2], [44, 203.2], [44, 209], [27, 209], [27, 264], [20, 264]], {}, { tone: .7 }, 56)), ax(many(box(4, 22, 2), Array.from({ length: 22 }, (_, i) => { const t = i * P / 11; return [27.4 * Math.sin(t), 239, 27.4 * Math.cos(t), t]; }), { tone: .5, eachId: false })), many(cyl(2.4, 2.4, 2.6, {}, 6).geometry.clone().rotateZ(-P / 2), Array.from({ length: 8 }, (_, i) => [208.6, 36 * Math.sin(i * P / 4), 36 * Math.cos(i * P / 4)]), dark));
  const spots = []; for (let t = 0; t < 46; t++) for (let i = 0; i < 60; i++) if ((t * 7 + i * i * 3 + (i * t) % 11 + (i >> 2)) % 5 < 2) { const a = i * P / 30; spots.push([50.9 * Math.sin(a), X(t + 1) - 1.8, 50.9 * Math.cos(a), a]); }
  const coat = group(ax(revolve([[50.3, -DL], [50.9, -DL], [50.9, DL], [50.3, DL]], {}, bright, 96)), ax(many(washer(51, 50.6, .5, {}, 72), Array.from({ length: 10 }, (_, i) => [0, X(i * 5 + 1) - 4, 0]), { tone: .6, eachId: false })), ax(many(box(2.6, 3.6, .7), spots, { ...sig, eachId: false })));

  // The shaft stands still; the cylinder turns around it on two ball bearings.
  const bearing = group(washer(36.8, 31, 22, { tone: .8 }, 48), washer(23.5, 17.6, 22, { tone: .8 }, 40), many(k.ball(5, {}, 12), Array.from({ length: 11 }, (_, i) => [27.2 * Math.sin(i * 2 * P / 11), 11, 27.2 * Math.cos(i * 2 * P / 11)]), bright));
  const shaft = group(ax(cyl(17.5, 17.5, 505, { tone: .7 }, 40), -225), [-1, 1].map(s => ax(washer(20, 17.5, 8, dark, 40), s > 0 ? 281 - 17 - 40 : -DL - 1)), [-DL + 2, DL - 24].map(x => ax(bearing.clone(), x)), ax(cyl(6, 6, 2, dark, 20), 280));

  // Frames. Each head bar and each rail is screwed to a lug or a face of the two end frames.
  const rim = [...arc(0, 0, 90, (90 - 122) * D, (90 + 82) * D, 40)], foot = [[-72, -20], [-58, -112], [-84, -138], [-84, -150], [84, -150], [84, -138], [62, -112]], lug = (x, w) => RAIL.map(a => turn(group(b(w, 34, 16, x, 88, 0, alu), at(turn(cyl(3, 3, 1.6, dark, 8), 0, 0, P / 2 * (x > 0 ? -1 : 1)), x + (x > 0 ? w / 2 : -w / 2), 112, 0)), a * D));
  const end = (x, hole) => group(at(side([...rim, ...foot], 13, { tone: .8 }, [disc(0, 0, hole, 32), disc(36, -118, 9, 16), disc(-36, -118, 9, 16)]), x, 0, 0), lug(x, 13));
  const bed = [[-330, -180], [330, -180], [330, 180], [-330, 180]].map(([x, z]) => [x, z]), slot = [[236, -92], [264, -92], [264, 92], [236, 92]], holes = [-105, -63, -21, 21, 63, 105].map(z => disc(-290, z, 13, 20)), flat = (pts, h, hint, hs) => { const m = extrude(pts, h, hint, hs); m.geometry.rotateX(P / 2).translate(0, h / 2, 0); return m; };
  const frame = group(at(flat(bed, 10, { tone: .42 }, [slot, ...holes]), 0, -150 - 10, 0), at(flat([[-262, -130], [225, -130], [225, 130], [-262, 130]], 5, { tone: .5 }, [[[-250, -118], [213, -118], [213, 118], [-250, 118]]]), 0, -150, 0), end(-218.5, 17.6), at(turn(washer(26, 17.6, 9, bright, 32), 0, 0, P / 2), -225, 0, 0), b(9, 8, 22, -231, 26, 0, dark), many(cyl(6, 6, 5, {}, 6), [[-310, -150, -160], [-310, -150, 160], [310, -150, -160], [310, -150, 160], [-218.5, -138, -74], [-218.5, -138, 74]], bright));
  const right = group(end(218.5, 48), at(side([[-26, 20], ...arc(0, 0, 30, P * .8, P * .2, 10), [26, 20], [44, -112], [74, -138], [74, -150], [-74, -150], [-74, -138], [-44, -112]], 11, { tone: .8 }, [disc(0, 0, 17.6, 32), disc(0, -80, 20, 24)]), 274, 0, 0), b(3, 10, 12, 281, 24, 0, dark), many(cyl(6, 6, 5, {}, 6), [[218.5, -138, -74], [218.5, -138, 74], [274, -138, -64], [274, -138, 64]], bright));

  // Belt with teeth, the motor with its large pulley, and the pedestal.
  const R = 100, r = 28, H = A - LOW, wrap = (q, s) => { const al = Math.asin((R - r) / H); return [...arc(0, 0, r + q, al, P - al, 18), ...arc(0, -H, R + q, P - al, 2 * P + al, 48)].map(p => (s ? p : p)); };
  const belt = group(side(wrap(4), 20, { tone: .16 }, [wrap(.6)]), many(box(18, 2, 3), Array.from({ length: 14 }, (_, i) => [0, -30 - i * 13, 0]).flatMap(([, y]) => { const w = 28 + (R - r) * -y / H - 1; return [[0, y, w], [0, y, -w]]; }), { tone: .4, eachId: false }));
  const motor = group(ax(revolve([[0, 0], [58, 0], [78, 14], [82, 22], [82, 178], [78, 186], [58, 200], [0, 200]], { crease: .6 }, iron, 56), -10), ax(many(box(3, 130, 6), Array.from({ length: 28 }, (_, i) => { const t = i * P / 14; return [83 * Math.sin(t), 25, 83 * Math.cos(t), t]; }), { tone: .5, eachId: false }), -10), many(box(1.6, 5, 18), [-1, 0, 1].flatMap(q => [-1, 1].map(s => [190.4, q * 14 - 2.5, s * 38])), dark), ax(cyl(12, 12, 74, bright, 24), 190),
    ax(washer(98.5, 80, 22, { tone: .72 }, 72), PX - 11), ax(washer(30, 12, 26, { tone: .6 }, 32), PX - 13), ax(many(box(5, 22, 3), Array.from({ length: 78 }, (_, i) => { const t = i * P / 39; return [98.6 * Math.sin(t), PX - 11, 98.6 * Math.cos(t), t]; }), { tone: .5, eachId: false })), Array.from({ length: 5 }, (_, i) => turn(b(12, 54, 16, PX, 28, 0, { tone: .65 }), i * 2 * P / 5)),
    b(130, 8, 190, 90, 10 - LOW, 0, { tone: .25 }), [-1, 1].map(s => b(120, 40, 12, 90, 16 - LOW, s * 58, { tone: .25 })), b(56, 44, 34, 60, -20, 92, { tone: .5 }), many(cyl(3, 3, 2, {}, 8).geometry.clone().rotateX(P / 2), [[38, 16, 109], [82, 16, 109], [38, -12, 109], [82, -12, 109]], bright), tube([[32, 0, 92], [-20, 0, 100], [-80, -30, 110], [-140, -92, 100], [-250, -96, 60], [-272, -96, 40]], 5, dark, 40, 10));
  const front = [[-285, 0], [285, 0], [285, 170], [262, 220], [-262, 220], [-285, 170]], grip = [...arc(60, 60, 18, -P / 2, P / 2, 8), ...arc(-60, 60, 18, P / 2, 1.5 * P, 8)];
  const pedestal = group([-1, 1].map(s => group(at(extrude(front, 10, iron, [grip, disc(-240, 38, 9, 14), disc(-210, 38, 9, 14), disc(240, 38, 9, 14), disc(210, 38, 9, 14)]), 0, 0, s * 150), [-150, 0, 150].map(x => b(10, 206, 14, x, 6, s * 139, { tone: .26 })), b(524, 8, 24, 0, 212, s * 148, iron))), [-1, 1].map(s => at(side([[-145, 0], [145, 0], [145, 220], [-145, 220]], 10, iron, [disc(0, 100, 60, 32)]), s * 268, 0, 0)), b(530, 6, 290, 0, 0, 0, { tone: .22 }), many(cyl(20, 16, 12, {}, 20), [[-240, -12, -130], [240, -12, -130], [-240, -12, 130], [240, -12, 130]], dark));

  const C = [0, A + 12, 0], F = [0, 12, 0], front4 = turn(heads(4, ONE), HEAD[4] * D), oneAt = turn(one, HEAD[4] * D);
  return assembly({ id: 'drummemory', name: 'Magnetic drum memory', dims: [.66, .54, .36], parts: [
    part('Socket rails', 'Six rails with sockets take the plugs of the heads. Their cables lead to the amplifiers in the computer.', group(turn(rail, RAIL[0] * D), RAIL.slice(1).map(a => turn(rail.clone(), a * D)), group(trunk).translateY(-A)), C, [0, 850, 0], [160, 850, -160]),
    part('Head bars', 'Five double bars hold the magnetic heads close to the drum. No head ever moves to another track.', ringOf(HEAD.map((a, i) => [a, i]).filter(([, i]) => i !== 4), i => heads(i)), C, [0, 480, 0]),
    part('Front head bar', 'The sixth bar. Each head has its own twisted wires and a plug, so one head can be changed alone.', front4, C, [0, 200, 520]),
    part('Read and write head', 'A tiny electromagnet, cut open here. It writes a spot or feels the spots that fly past below it.', oneAt, [X(ONE), A + 12, 0], [0, 200, 520], [0, 200, 760]),
    part('Magnetic coat', 'A thin layer of cobalt and nickel. Each spot on it is one bit. The spots stand in tracks and are drawn larger than they were.', coat, C, [560, 170, 0], [560, 520, 0]),
    part('Drum', 'A steel cylinder in a copper sleeve, cut open here. The toothed pulley at its end is driven by the belt.', drum, C, [560, 170, 0]),
    part('Shaft and bearings', 'The shaft stands still. Two ball bearings let the drum turn around it at high speed.', shaft, C, [1080, 170, 0]),
    part('Right end frame', 'Carries the right ends of the bars and of the shaft. The belt runs between its two plates.', right, C, [1060, 170, 0], [1060, 520, 0]),
    part('Drive belt', 'Teeth inside the belt grip both pulleys, so it cannot slip.', at(belt, 0, 0, 0), [PX, A + 12, 0], [620, 40, 0]),
    part('Bed plate', 'A flat plate with the left end frame. The cables go through its row of holes.', frame, C, [0, 170, 0]),
    part('Motor', 'An electric motor in the pedestal. Its large pulley makes the small one on the drum turn much faster.', at(motor, 0, 0, 0), [0, LOW + 12, 0], [0, 0, 480]),
    part('Pedestal', 'A heavy housing under the drum. Openings in its walls let air through.', pedestal, F),
  ] });
};
