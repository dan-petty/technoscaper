// A station of the Washington to Baltimore telegraph of 1844, in millimeters. It follows figures 1 to 13 of Alfred Vail's book of 1845; the machine is his figure 9.
// Published sizes (Vail): roll of paper 15 in wide and 1.5 in thick; glass 3 in high and 2.75 in wide; zinc cylinder 3 in by 2 in; porous cup 1.25 in wide.
// All other sizes are taken in proportion to the paper roll in figure 9. The book does not show the legs of the table, the pole or the cut corner of the copper sheet; they are drawn short.
// x: along the table, z: towards the operator. Circuit as in figure 13: copper sheet, battery, key, magnet, line.
import { arc, disc, rect, plan } from './plan.js';
export const meta = {
  id: 'telegraph', name: 'Telegraph station', tier: '1840s',
  caption: 'A station of the telegraph line between Washington and Baltimore in 1844: Morse and Vail’s register, key and battery.',
  source: ['https://www.gutenberg.org/ebooks/61533'],
  view: { height: 1.45, radius: 1.1, target: [0, .36, 0] },
};
export default k => {
  const { T, KIND, at, turn, box, cyl, washer, revolve, many, tube, helix, bar, extrude, assembly } = k, { flat, part } = plan(k), group = (...c) => k.group(...c.flat(9)), P = Math.PI, H = 430;
  const wood = { tone: .55 }, brass = { tone: .86 }, iron = { tone: .3 }, steel = { tone: .92 }, wire = { tone: .5, accent: 1 };
  const alongZ = o => turn(o, P / 2), pin = (x, y, z0, z1, r, h = steel, s = 12) => at(alongZ(cyl(r, r, z1 - z0, h, s)), x, y, z0);       // round bar along z
  const wheel = (x, y, z, r, n, w, h) => { const o = Array.from({ length: n * 4 }, (_, i) => { const a = i * P / (2 * n), q = i % 4 < 2 ? r + 1.6 : r - 1.6; return [q * Math.cos(a), q * Math.sin(a)]; }), sp = r > 20 ? [0, 1, 2, 3].map(i => { const a = i * P / 2 + .16, b = a + P / 2 - .32, c = (a + b) / 2; return [...arc(0, 0, r - 7, a, b, 8), [Math.cos(c) * 8, Math.sin(c) * 8]]; }) : []; return at(extrude(o, w, h, sp), x, y, z); };
  const screw = (x, y, z, r = 4) => group(at(cyl(r, r, 2, steel, 16), x, y, z), at(box(r * 1.7, .3, .9, { tone: .1 }), x, y + 2, z));

  // Table: a platform with four legs and a rail. The holes let the cord and the wires through.
  const table = group(at(flat(rect(1000, 360, 4), 28, wood, [disc(-354, 0, 8), disc(-354, 0, 8).map(([x, z]) => [x + 529, z + 118])]), 0, H - 28, 0),
    [-462, 462].flatMap(x => [-146, 146].map(z => at(k.mesh(new T.CylinderGeometry(30, 20, H - 28, 4).rotateY(P / 4).translate(0, (H - 28) / 2, 0), { tone: .5 }), x, 0, z))),
    [-146, 146].map(z => at(box(884, 44, 14, { tone: .48 }), 0, H - 72, z)), [-462, 462].map(x => at(box(14, 44, 252, { tone: .48 }), x, H - 72, 0)));

  // Paper roll on its wooden hub, between two brass standards. y = 0 is the platform.
  const RY = 262, lyre = [[-52, 0], [52, 0], [52, 8], [26, 16], [22, 34], [36, 70], [38, 104], [30, 142], [18, 186], [10, 226], ...arc(0, RY, 12, -.4, P + .4, 10), [-10, 226], [-18, 186], [-30, 142], [-38, 104], [-36, 70], [-22, 34], [-26, 16], [-52, 8]], tear = [[0, 52], [13, 66], [17, 96], [12, 130], [0, 164], [-12, 130], [-17, 96], [-13, 66]];
  const onZ = (o, z0) => at(alongZ(o), 0, RY, z0);
  const roll = group(onZ(washer(190.5, 60, 38, { tone: .97 }, 96), -19), [76, 96, 118, 142, 168].flatMap(r => [-19.2, 19].map(z => onZ(washer(r + .5, r - .5, .2, { tone: .6 }, 72), z))), onZ(cyl(60, 60, 38, wood, 48), -19), pin(0, RY, -46, 46, 5),
    [-1, 1].map(s => group(at(extrude(lyre, 7, brass, [tear]), 0, 0, s * 38), [-40, 40].map(x => screw(x, 8, s * 38, 3)), at(extrude([[-58, -6], [58, -6], [58, 6], [-58, 6]].map(([x, y]) => [x, y * (1 - Math.abs(x) / 90)]), 2, { tone: .7 }), 0, RY, s * 25), pin(0, RY, s > 0 ? 26 : -34.5, s > 0 ? 34.5 : -26, 9, { tone: .7 }, 16), pin(0, RY, s > 0 ? 41.5 : -50, s > 0 ? 50 : -41.5, 8, steel, 16))));

  // Clockwork. The weight turns the barrel, three arbors turn faster and faster, and two rollers pull the paper.
  const B = [-42, 92], G2 = [12, 105], G3 = [18, 142.6], RO = -12, SX = 36, PY = 185.5, half = [[98, 0], [98, 9], [80, 13], [72, 30], [77, 60], [70, 84], [52, 104], [38, 124], [32, 146], [33, 166], [48, 184], [50, 198], [42, 210], [28, 208], [24, 220], [12, 230]];
  const plate = [...half, ...half.map(([x, y]) => [-x, y]).map(([x, y]) => (y > 170 && y < 212 ? [-24, y] : [x, y])).reverse(), [-66, 0], [-34, 9], [0, 22], [34, 9], [66, 0]];
  const heart = [[0, 34], [22, 40], [40, 54], [44, 70], [32, 80], [14, 78], [0, 92], [-14, 78], [-26, 64], [-40, 60], [-30, 46]];
  const band = (a, ra, b, rb, z) => { const d = Math.atan2(b[1] - a[1], b[0] - a[0]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = Math.acos((ra - rb) / l), p = (c, r, t) => [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t), z]; return [bar(p(a, ra, d + q), p(b, rb, d + q), .9, { tone: .25 }), bar(p(a, ra, d - q), p(b, rb, d - q), .9, { tone: .25 })]; };
  const clock = group([-52, 52].map(z => at(extrude(plate, 5, brass, [heart]), 0, 0, z)), [[-86, 5], [86, 5]].flatMap(([x, y]) => [-49, 49].map(z => pin(x, y, z - 3, z + 3, 1, brass))), [[0, 221], [-60, 40], [60, 40], [-20, 128]].map(([x, y]) => [pin(x, y, -50, 50, 4, brass), pin(x, y, 54.5, 57, 5)]), [-88, 88].flatMap(x => [-52, 52].map(z => screw(x, 8, z, 2.4))),
    pin(...B, -58, 72, 4), pin(...B, -30, 24, 22, wood, 36), wheel(...B, 32, 48, 60, 5, brass), at(alongZ(helix(22, 4.6, 9, 1.4, { tone: .75 })), ...B, -26), pin(...B, 58, 68, 11, { tone: .7 }, 24), pin(...B, 72, 80, 3, steel, 4),
    pin(...G2, -57, 57, 3), pin(...G2, 24, 40, 7, steel, 10), wheel(...G2, -20, 32, 44, 4, brass), pin(...G3, -57, 57, 2.5), pin(...G3, -28, -12, 5.4, steel, 8), pin(...G3, -4, 4, 15, wood, 28),
    [-1, 1].map(s => at(box(18, 16, 1.2, brass), G3[0] + s * 11, G3[1] - 8, 40)), bar([G3[0] - 6, G3[1], 40], [G3[0] + 6, G3[1], 40], 3, steel),
    pin(RO, PY - 9.4, -57, 57, 3), pin(RO, PY - 9.4, -26, 26, 9, { tone: .75 }, 32), wheel(RO, PY - 9.4, 40, 17, 26, 4, brass), pin(RO, PY + 9.4, -57, 57, 3), pin(RO, PY + 9.4, -26, 26, 9, { tone: .75 }, 32),
    pin(SX, PY + 11.4, -57, 57, 3), pin(SX, PY + 11.4, -20, 20, 11, steel, 32), [-9, -6, -3].map(z => pin(SX, PY + 11.4, z - .3, z + .3, 11.15, { tone: .1 }, 32)), [-1, 1].map(s => pin(SX, PY + 11.4, s * 21.5 - 1.5, s * 21.5 + 1.5, 22, brass, 40)),
    pin(66, 84, 46, 70, 3), pin(66, 84, 58, 68, 20, wood, 36), band(B, 11, [66, 84], 20, 63), at(box(66, 2, 42, brass), -57, PY - 3, 0), [-1, 1].map(s => at(box(66, 7, 1.6, brass), -57, PY - 3, s * 21)), pin(-28, PY - 2, -50, 50, 3, brass));

  // Weight below the table with the cord from the barrel.
  const weight = group(cyl(36, 36, 88, iron, 48), at(cyl(9, 9, 4, steel, 20), 0, 88, 0), at(turn(k.ring(9, 2, steel, 28), P / 2), 0, 101, 0), bar([0, 109, 0], [0, 330 + 92, 0], 1.4, { tone: .75 }, 8));

  // Base of the magnet: board, upright block, brass angle, brace with thumb nut, and the post that holds the spring.
  const screwF = (x, y, z) => [pin(x, y, z, z + 2, 6, steel, 20), at(turn(box(10, 1.2, .4, { tone: .1 }), 0, 0, .6), x, y, z + 2)];
  const stand = group(at(flat(rect(250, 230, 2), 26, { tone: .7 }), 0, 0, 0), at(box(34, 116, 230, { tone: .62 }), -108, 26, 0), at(extrude([[-125, 0], [-20, 0], [-20, 24], [-91, 24], [-91, 100], [-125, 100]], 4, brass), 0, 0, 117), screwF(-108, 82, 119), screwF(-108, 46, 119), screwF(-45, 12, 119),
    at(box(7, 112, 26, brass), 31, 26, 0), at(box(26, 5, 40, brass), 40, 26, 0), at(turn(cyl(4, 4, 134, steel, 16), 0, 0, -P / 2), -91, 92, 0), at(turn(cyl(9, 9, 8, brass, 20), 0, 0, -P / 2), 34.5, 92, 0), at(box(4, 34, 7, brass), 40, 75, 0),
    at(extrude([[-13, 0], [13, 0], [12, 10], [6, 22], [4.5, 140], ...arc(0, 143, 4, 0, P, 6), [-4.5, 140], [-6, 22], [-12, 10]], 5, brass), 96, 26, 0), at(box(34, 4, 26, brass), 96, 26, 0), [-11, 11].map(x => screw(96 + x, 30, 8, 2.6)));

  // Electromagnet: two coils of covered copper wire, soft iron cores that bend towards each other, an iron plate below.
  const Z = 57, coil = z => group(at(washer(52, 11.5, 6, wood, 56), 0, 0, 0), at(washer(52, 11.5, 6, wood, 56), 0, 104, 0), at(washer(45, 11.5, 98, wire, 56), 0, 6, 0), many(new T.TorusGeometry(45, 1.9, 6, 56).rotateX(P / 2), Array.from({ length: 25 }, (_, i) => [0, 7.9 + i * 3.92, 0]), wire), many(cyl(.9, .9, 98, {}, 6), Array.from({ length: 10 }, (_, i) => [48 * Math.cos(i * P / 5 + .3), 6, 48 * Math.sin(i * P / 5 + .3)]), { tone: .95 }), many(cyl(1.6, 1.6, .6, {}, 8), Array.from({ length: 10 }, (_, i) => [48 * Math.cos(i * P / 5 + .3), 110, 48 * Math.sin(i * P / 5 + .3)]), { tone: .1 })).children.map(o => (o.position.z += z, o));
  const core = s => group(at(cyl(11, 11, 116, iron, 28), 0, -4, s * Z), tube([[0, 110, s * Z], [0, 118, s * (Z - 1)], [0, 126, s * (Z - 10)], [0, 128, s * 34], [0, 129, s * 21], [0, 134, s * 14.6], [0, 142, s * 14]], 10.6, iron, 40, 20), at(cyl(11, 11, 3, { tone: .8 }, 24), 0, 139, s * 14));
  const magnet = group(at(box(26, 6, 142, iron), 0, -6, 0), coil(-Z), coil(Z), core(-1), core(1), tube([[18, 111, Z - 8], [24, 114, Z - 20], [26, 114, 0], [24, 114, 20 - Z], [18, 111, 8 - Z]], 1.8, wire, 30, 8), tube([[38, 5, Z + 30], [60, 1, Z + 20], [92, -4, 70], [112, -5, 62], [112, -34, 62]], 1.8, wire, 30, 8), tube([[38, 5, -Z - 30], [60, 1, -Z - 20], [92, -4, -70], [112, -5, -62], [112, -34, -62]], 1.8, wire, 30, 8));

  // Pen lever: armature, pivot between two cheeks, stop screws, steel spring, and three points that press into the paper. y = 0 is the top of the upright block.
  const knob = (x, z, y0, y1) => group(at(cyl(2.2, 2.2, y1 - y0, steel, 12), x, y0, z), at(cyl(7, 7, 4, brass, 24), x, y1, z), at(cyl(5, 5, 4, brass, 6), x, 64, z));
  const lever = group(at(box(178, 8, 8, brass), -91, 34, 0), at(box(24, 5, 44, iron), -28, 29, 0), [-3, 0, 3].map(z => at(cyl(1.1, .3, 5.4, steel, 8), -176, 40, z - 6)), at(box(8, 8, 14, brass), -176, 34, -2), pin(-92, 38, -13, 13, 2.4), at(box(8, 24, 10, brass), -140, 14, 0), bar([-140, 17, 0], [101, 17, 0], .8, steel),
    [-1, 1].map(s => group(at(extrude([[-124, 0], [-94, 0], [-90, 14], [-82, 30], [-78, 46], [-70, 56], [-70, 60], [-112, 60], [-108, 46], [-104, 30], [-112, 14]], 5, brass), 0, 0, s * 17), pin(-92, 38, s > 0 ? 13 : -36, s > 0 ? 36 : -13, 2.6), pin(-92, 38, s > 0 ? 36 : -42, s > 0 ? 42 : -36, 7, brass, 24))), at(box(128, 4, 40, brass), -82, 60, 0), knob(-140, 0, 44, 82), knob(-26, 0, 43, 82));

  // Key: a brass spring on a block, a hammer with a flat top, and an anvil that goes through the platform.
  const key = group(at(extrude([[-34, 0], [34, 0], [24, 24], [-24, 24]], 42, wood), 0, 0, -24), at(turn(box(14, 2, 168, brass), -.03), 0, 26.5, 38), [-34, -14].map(z => screw(0, 26 + (z < -20 ? -.6 : .2), z, 4.4)), at(revolve([[0, 12], [4, 12], [6, 20], [11, 25], [13, 28], [0, 28]], {}, brass, 32), 0, 3, 118), at(revolve([[0, 0], [15, 0], [16, 2], [16, 5], [13, 7], [0, 7]], {}, { tone: .2 }, 32), 0, 33, 118),
    at(cyl(12, 5, 13, brass, 32), 0, 0, 118), at(cyl(6, 6, 40, brass, 20), 0, -38, 118), tube([[0, 23, -45], [0, 10, -50], [0, 0, -51], [0, -34, -51], [-30, -40, -40], [-90, -40, 20], [-131, -40, 56], [-131, -32, 62]], 1.8, wire, 60, 8));

  // Battery: six of the cells on a board. In each: glass, zinc cylinder with a slot, porous cup, and a platinum strip from the zinc before it.
  const N = 6, D = 76, X = i => (i - (N - 1) / 2) * D, slot = a => { const o = []; o.push(...arc(0, 0, 25.4, a + .3, a + 2 * P - .3, 40), ...arc(0, 0, 15.9, a + .4, a + 2 * P - .4, 32).reverse()); return o; };
  const cells = many(revolve([[0, 0], [35, 0], [35, 76], [32, 76], [32, 5], [0, 5]], { crease: .9 }, {}, 40), Array.from({ length: N }, (_, i) => [X(i), 20, 0]), { kind: KIND.glass, tone: .95 });
  const battery = group(flat(rect(560, 110, 3), 20, wood), cells, many(flat(slot(1.1), 76, {}), Array.from({ length: N }, (_, i) => [X(i), 25, 0]), { tone: .5 }), many(revolve([[0, 0], [15.6, 0], [15.6, 74], [21.6, 74], [21.6, 78], [12.6, 78], [12.6, 4], [0, 4]], {}, {}, 32), Array.from({ length: N }, (_, i) => [X(i), 27, 0]), { tone: .92 }),
    many(extrude([[23, 0], [23, 24], [D + 3, 24], [D + 3, 20], [D, 20], [D, -40], [D - 1, -40], [D - 1, 18], [27, 18], [27, 0]], 10, {}), Array.from({ length: N - 1 }, (_, i) => [X(i), 101, 0]), { tone: .3 }), [-258, 258].map(x => group(at(washer(11, 7, 12, wood, 28), x, 20, 0), at(cyl(7, 7, 7, { tone: 1 }, 24), x, 20, 0))),
    tube([[X(5) + 23, 99, 0], [X(5) + 27, 118, 0], [238, 119, 0], [252, 100, 0], [257, 60, 0], [258, 26, 0]], 2.4, wire, 40, 8), at(box(1, 58, 10, { tone: .3 }), X(0), 62, 0), tube([[X(0), 116, 0], [X(0) - 6, 125, 0], [-234, 124, 0], [-252, 100, 0], [-257, 60, 0], [-258, 26, 0]], 2.4, wire, 40, 8),
    tube([[-258, 26, 0], [-262, 60, 14], [-256, 130, 40], [-180, 200, 52], [-60, 270, 56], [4, 330, 58], [5, H - 40, 58]], 1.8, wire, 60, 8));

  // Line: from the magnet along the table to the glass knob on the pole, and on to the next station.
  const line = group(at(box(64, 700, 64, { tone: .45 }), -80, 0, 0), at(k.mesh(new T.CylinderGeometry(4, 45.2, 22, 4).rotateY(P / 4).translate(0, 11, 0), { tone: .4 }), -80, 700, 0), at(alongZ(revolve([[0, 0], [15, 0], [19, 8], [12, 16], [12, 22], [19, 30], [15, 38], [0, 38]], {}, { kind: KIND.glass, tone: .95 }, 36)), -80, 640, 32), pin(-80, 640, 70, 75, 5),
    tube([[542, H - 40, 58], [534, H - 46, 50], [490, H - 46, 30], [300, H - 44, 14], [90, H - 40, 20], [10, H - 30, 50], [-8, H + 20, 72], [-30, 560, 66], [-62, 620, 52], [-70, 648, 51]], 1.8, wire, 120, 8), at(alongZ(washer(14, 12, 4, wire, 32)), -80, 640, 49), tube([[-90, 632, 51], [-130, 634, 51], [-190, 640, 51]], 1.8, wire, 20, 8));
  const ground = group(at(extrude([[-90, 0], [90, 0], [90, 122], [60, 134], [40, 124], [10, 140], [-20, 126], [-50, 138], [-90, 122]], 1.6, { tone: .8 }), 0, 0, 0), pin(-50, 100, .6, 4, 5), tube([[-172, 26, 0], [-168, 70, 4], [-150, 94, 10], [-110, 104, 10], [-50, 100, 4]], 1.8, wire, 50, 8));

  // Paper strip from the roll over the pen, through the rollers and down to the table, with the marks of the pen.
  const lane = [[325 - 82, H + RY + 172], [-252, H + PY + .4], [-268, H + PY], [-306, H + PY], [-380, H + PY], [-398, H + PY - 6], [-420, H + PY - 40], [-446, H + 70], [-464, H + 8], [-474, H + .5], [-496, H + .5]];
  const strip = group(at(extrude([...lane, ...lane.map(([x, y]) => [x + (y < H + 180 && y > H + 5 ? .7 : 0), y + .8]).reverse()], 36, { tone: 1 }), 0, 0, 0),
    [[0, 1], [2, 6], [9, 10], [12, 18], [20, 21], [24, 30], [32, 38], [41, 42], [44, 45], [47, 53]].map(([a, b]) => { const u = s => [-420 - 26 * s / 60 + .9, H + PY - 40 - 115.5 * s / 60]; return [-9, -6, -3].map(z => bar([...u(a), z], [...u(b + .6), z], .7, { tone: .05 }, 4)); }), [0, 1, 2, 3, 4, 5, 6].map(i => at(box(i % 2 ? 7 : 2, .5, 6, { tone: .05 }), -318 - i * 9, H + PY + .7, -6)));

  return assembly({ id: 'telegraph', name: 'Telegraph station', dims: [1.29, .883, .36], parts: [
    part('Paper roll', 'A narrow strip of paper on a wooden hub. It is long enough for many messages.', roll, [325, H, 0], [0, 250, 0]),
    part('Paper strip', 'The pen presses dots and dashes into it. No ink is used.', strip, [0, 0, 0], [0, 190, 0], [-60, 250, 0]),
    part('Clockwork', 'Wheels in a brass frame. They pull the paper past the pen at an even speed.', clock, [-290, H, 0], [0, 110, 0], [-100, 110, 0]),
    part('Pen lever', 'A brass arm. The magnet pulls one end down, and the other end pushes the pen into the paper.', lever, [-70, H + 142, 0], [0, 250, 0]),
    part('Electromagnet', 'Two coils of wire around soft iron. Current from the line makes it pull.', magnet, [-100, H + 32, 0], [0, 100, 0]),
    part('Morse key', 'A switch for the finger. Each press closes the circuit for a dot or a dash.', key, [175, H, 0], [0, 0, 260]),
    part('Table', 'Carries the instruments. A raised board with a wooden block holds the magnet in its exact place.', group(table, at(stand, -70, H, 0)), [0, 0, 0]),
    part('Weight', 'Its slow fall drives the clockwork.', weight, [-354, H - 330, 0], [0, 0, 300]),
    part('Battery', 'Glasses with zinc, platinum and two acids. Together they push the current through the line.', battery, [170, 0, 60], [0, 0, 270]),
    part('Line wire', 'One copper wire on poles goes to the other city.', line, [-500, 0, -120], [-160, 0, 0]),
    part('Ground plate', 'A buried copper sheet. The current comes back through the earth. Only a corner is drawn.', ground, [600, 0, 60], [50, 0, 210]),
  ] });
};
