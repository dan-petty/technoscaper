// One accumulator of ENIAC, the computer of 1945, in millimeters: one of its 40 panels.
// Published: a panel is about 610 mm wide, 2440 mm high and 914 mm deep (Wittenberg University). The front has everything where drawing PX-5-305 in the operating manual of June 1946 shows it (page 20 of the file).
// X and Y turn a place in that drawing into millimeters. The depth of each box and tray is in proportion from photos of the panels at the University of Pennsylvania.
// The tubes stand on the rear side, in columns, as on photos of the rear of a panel. Sources name 28 or 36 tubes for each digit; the model has 28. The frame is simpler than the real one.
// The operator stands at +z. y = 0 is the floor.
import { plan } from './plan.js';
export const meta = {
  id: 'eniac', name: 'ENIAC accumulator', tier: '1940s',
  caption: 'One of the 40 panels of ENIAC, the first programmable, electronic, general-purpose digital computer. This one keeps and adds numbers of ten digits.',
  source: ['http://www.bitsavers.org/pdf/univOfPennsylvania/eniac/ENIAC_Operating_Manual_Jun46.pdf', 'https://en.wikipedia.org/wiki/ENIAC', 'https://www.wittenberg.edu/news/2013/03-14-pi'],
  view: { target: [0, 1.2, 0], height: 3.5, radius: 2.3 },
};
export default k => {
  const { at, turn, box, cyl, washer, revolve, many, tube, assembly } = k, { part } = plan(k), P = Math.PI, group = (...c) => k.group(...c.flat(9));
  const steel = { tone: .62 }, deep = { tone: .3 }, face = { tone: .42 }, black = { tone: .05 }, tin = { tone: .85 }, label = { tone: .95 }, brass = { tone: .8 };
  const X = u => (u - 310) * 1.525, Y = v => (1745 - v) * 1.45, FRONT = 150, REAR = -457;
  /** A plate or box between two corners of the drawing, from depth z0 to z1. */
  const block = (u0, v0, u1, v1, z0, z1, hint) => at(box(X(u1) - X(u0), Y(v0) - Y(v1), z1 - z0, hint), (X(u0) + X(u1)) / 2, Y(v1), (z0 + z1) / 2);
  const round = (r, l, s = 16) => cyl(r, r, l, {}, s).geometry.rotateX(P / 2);

  // Frame: two sides, the plates that do not come off, and the lower door with its knob.
  const frame = group([[110, 1], [510, -1]].map(([u, s]) => at(box(14, 2440, FRONT - REAR - 60, steel), X(u) + s * 7, 0, (FRONT + REAR + 60) / 2)), [[62, 118], [122, 186]].map(([a, b]) => block(118, a, 502, b, FRONT - 14, FRONT, steel)), block(118, 62, 502, 68, REAR + 60, FRONT, steel), block(118, 1739, 502, 1745, REAR + 60, FRONT, deep),
    block(118, 1586, 502, 1742, FRONT - 14, FRONT, steel), block(128, 1178, 502, 1217, FRONT - 14, FRONT + 4, face), at(turn(revolve([[0, 0], [9, 0], [9, 12], [16, 16], [16, 26], [0, 28]], {}, tin, 24), P / 2), X(470), Y(1702), FRONT),
    [[118, 140], [484, 502]].map(([a, b]) => block(a, 190, b, 925, FRONT - 14, FRONT, deep)), [700, 1180, 1580].map(v => block(118, v, 502, v + 8, REAR + 70, REAR + 100, steel)), many(cyl(4, 4, 3, {}, 10).geometry.rotateX(P / 2), [130, 176].flatMap(v => [126, 494].map(u => [X(u), Y(v), FRONT])), tin));

  // Lamps. Column 10 is at the left. The lit ones show the first ten digits of pi.
  const DEC = [190, 217, 244, 271, 300, 328, 355, 384, 414, 445], DIG = [435, 407, 380, 352, 325, 299, 275, 252, 230, 208], PI = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3], Z = FRONT - 4, neon = round(6.4, 9, 14), rim = washer(9.4, 6.4, 3, {}, 18).geometry.rotateX(P / 2);
  const spots = DEC.flatMap((u, i) => DIG.map((v, d) => [X(u), Y(v), Z, d === PI[i]])).concat(DEC.map(u => [X(u), Y(545), Z, false]), [[X(161), Y(356), Z, false], [X(161), Y(435), Z, true]]), bare = f => spots.filter(q => q[3] === f).map(q => q.slice(0, 3));
  const lamps = group(block(140, 190, 484, 708, FRONT - 16, Z, face), many(rim, spots.map(q => q.slice(0, 3)), { tone: .6 }), many(neon, bare(false), { tone: .42 }), many(neon, bare(true), { tone: 1, accent: 1 }), many(box(7, 10, .6), [...DEC.map(u => [X(u), Y(459), Z]), ...DIG.map(v => [X(178), Y(v) - 5, Z])], label));

  // Trays: long boxes with wires that run past all panels. The right end is cut.
  const tray = (v, h, z) => block(117, v + 1, 528, v + h - 1, FRONT + 4, z, { tone: .34 });
  const DT = Array.from({ length: 9 }, (_, i) => 710 + i * 23.6), digitTrays = group(DT.map(v => tray(v, 23.6, 400)), many(box(74, 24, 8), DT.flatMap(v => [154, 308].map(u => [X(u), Y(v + 20), 402])), black), many(box(3, 7, 2), DT.flatMap(v => [154, 308].flatMap(u => Array.from({ length: 12 }, (_, i) => [X(u) - 30 + (i % 6) * 12, Y(v + 20) + (i < 6 ? 4 : 13), 407]))), { ...brass, eachId: false }));
  const PT = Array.from({ length: 7 }, (_, i) => 1417 + i * 23.6), JACK = Array.from({ length: 11 }, (_, i) => 247 + i * 14.4), programTrays = group(PT.map(v => tray(v, 23.6, 400)), many(box(68, 20, 2), PT.map(v => [X(157), Y(v + 19), 401]), label), many(washer(8, 3.4, 5, {}, 16).geometry.rotateX(P / 2), PT.flatMap(v => JACK.map(u => [X(u), Y(v + 12), 400])), brass));

  // Control panel: sockets for numbers above, switches in the middle, and terminals for program pulses below.
  const BOX = 325, SOCK = [[170, 960], [201, 962], [237, 962], [273, 962], [310, 962], [347, 962], [385, 962], [425, 962], [456, 960], [170, 1023], [455, 1023]], SW = [...[253, 293, 333, 375].map(u => [u, 1013]), ...Array.from({ length: 8 }, (_, i) => [172 + i * 40.7, 1070]), ...Array.from({ length: 8 }, (_, i) => [172 + i * 40.7, 1121])];
  const TERM = [...[254, 293, 335, 376].map(u => [u, 1144]), ...[163, 181, 203, 221, 245, 263, 283, 303, 324, 344, 365, 385, 407, 426, 448, 466].map(u => [u, 1161])];

  const control = group(block(141, 928, 485, 1174, FRONT, BOX, face), many(box(27, 62, 9), SOCK.map(([u, v]) => [X(u), Y(v) - 31, BOX + 4]), black), many(box(3, 7, 2), SOCK.flatMap(([u, v]) => Array.from({ length: 12 }, (_, i) => [X(u) + (i % 2 ? 6 : -6), Y(v) - 27 + Math.floor(i / 2) * 9.5, BOX + 9])), { ...brass, eachId: false }),
    many(box(56, 40, 2), SW.map(([u, v]) => [X(u), Y(v) - 20, BOX + 1]), { tone: .5 }), many(cyl(15, 15, 3, {}, 24).geometry.rotateX(P / 2), SW.map(([u, v]) => [X(u), Y(v), BOX + 2]), tin), many(cyl(10, 9, 14, {}, 20).geometry.rotateX(P / 2), SW.map(([u, v]) => [X(u), Y(v), BOX + 5]), black), many(box(5, 26, 8).geometry.translate(0, -13, 0).rotateZ(-.7), SW.map(([u, v]) => [X(u), Y(v), BOX + 21]), black),
    [[190, 997, 230, 1049], [397, 997, 436, 1049]].map(q => block(...q, BOX, BOX + 4, { tone: .5 })), at(box(10, 26, 16, black), X(210), Y(1036), BOX + 10), at(turn(cyl(9, 9, 12, tin, 18), P / 2), X(416), Y(1023), BOX + 4), [[233, 1032, 395, 1049], [152, 1090, 476, 1106]].map(q => block(...q, BOX, BOX + 2, label)), many(washer(8, 3.4, 6, {}, 16).geometry.rotateX(P / 2), TERM.map(([u, v]) => [X(u), Y(v), BOX]), brass));

  // Lamps of the program circuits and of the fuses.
  const PN = [...[200, 228, 257, 284, 312, 340, 368, 396, 425, 455].map(u => [u, 1251]), [200, 1267], [228, 1267], ...Array.from({ length: 9 }, (_, i) => [171, 1251 + i * 15.9])];
  const programLamps = group(block(128, 1219, 502, 1416, FRONT - 16, FRONT - 8, deep), block(158, 1225, 476, 1281, FRONT - 8, FRONT, face), block(158, 1281, 198, 1415, FRONT - 8, FRONT, face), many(rim, PN.map(([u, v]) => [X(u), Y(v), FRONT]), { tone: .6 }), many(neon, PN.filter((_, i) => i !== 5).map(([u, v]) => [X(u), Y(v), FRONT]), { tone: .42 }), many(neon, [[X(PN[5][0]), Y(PN[5][1]), FRONT]], { tone: 1, accent: 1 }), many(box(6, 9, .6), PN.map(([u, v]) => [X(u) + 14, Y(v) - 5, FRONT]), label));

  // Tubes point to the rear. Each decade is one column that comes out on its own.
  const glass = revolve([[0, 0], [12, 0], [12, 16], [14.5, 20], [14.5, 58], [11, 68], [4, 73], [0, 73]], { crease: .8 }, {}, 12).geometry.rotateX(-P / 2), metal = revolve([[0, 0], [12, 0], [12, 16], [13, 18], [13, 54], [9, 60], [0, 60]], { crease: .8 }, {}, 12).geometry.rotateX(-P / 2), base = cyl(12.6, 12.6, 17, {}, 12).geometry.rotateX(-P / 2);
  const W = 41, UY = Y(1150), UH = 28 * 47, unit = () => { const y = i => UY + 26 + i * 47, all = Array.from({ length: 28 }, (_, i) => [0, y(i), -72]), lit = i => i < 10; return group(at(box(W - 3, UH, 66, { tone: .36 }), 0, UY, -38), at(box(W - 3, UH + 10, 3, steel), 0, UY - 5, -71.5), many(base, all, black), many(glass, all.filter((_, i) => lit(i)), { tone: .8 }), many(metal, all.filter((_, i) => !lit(i)), { tone: .16 }), at(box(20, 60, 14, black), 0, UY + 40, 2), many(box(2.4, 40, 5), [-6, -2, 2, 6].map(x => [x, UY + 50, 10]), brass), many(cyl(3, 3, 14, {}, 8).geometry.rotateZ(P / 2), Array.from({ length: 24 }, (_, i) => [7, UY + 120 + i * 48, -3]), { tone: .7 })); };
  const UZ = -230, col = i => (i - 4.5) * (W + 14), ONE = 9, others = group(Array.from({ length: 9 }, (_, i) => at(unit(), col(i), 0, 0))), ground = group([UY - 14, UY + UH + 6].map(y => at(box(572, 8, 60, steel), 0, y, -36)), many(box(10, UH, 10), [-1, 1].map(s => [s * 278, UY - 6, -20]), steel));
  const rows = 11, cols = 12, PB = Y(1570), program = group(at(box(560, rows * 47 + 20, 60, { tone: .36 }), 0, PB, -38), at(box(570, rows * 47 + 28, 3, steel), 0, PB - 4, -69.5), many(base, Array.from({ length: rows * cols }, (_, i) => [(i % cols - 5.5) * 45, PB + 32 + Math.floor(i / cols) * 47, -71]), black), many(metal, Array.from({ length: rows * cols }, (_, i) => i).filter(i => i % cols > 1).map(i => [(i % cols - 5.5) * 45, PB + 32 + Math.floor(i / cols) * 47, -71]), { tone: .16 }), many(glass, Array.from({ length: rows * cols }, (_, i) => i).filter(i => i % cols < 2).map(i => [(i % cols - 5.5) * 45, PB + 32 + Math.floor(i / cols) * 47, -71]), { tone: .8 }));

  // Cables: thick ones carry a number between a tray and a socket, thin ones a program pulse.
  const thick = (u, v, s, n) => { const a = [X(u), Y(v + 11.8), 414], b = [X(SOCK[s][0]), Y(SOCK[s][1]), BOX + 14]; return [tube([a, [a[0], a[1] - 8, 470], [(a[0] + b[0]) / 2 + n, Math.min(a[1], b[1] + 130), 505], [b[0], b[1] + 14, 440], [b[0], b[1], b[2] + 34]], 8, { tone: .24, accent: 2 }, 50, 10), at(box(66, 20, 22, black), a[0], a[1] - 10, 410), at(box(24, 56, 34, black), b[0], b[1] - 28, BOX + 24)]; };
  const thin = (t, p, j, sag) => { const a = [X(TERM[t][0]), Y(TERM[t][1]), BOX + 4], b = [X(JACK[j]), Y(PT[p] + 12), 402]; return [tube([a, [a[0], a[1], a[2] + 40], [a[0] * .9 + b[0] * .1, a[1] - 60, 440], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag, 500], [b[0], b[1] + 10, 470], [b[0], b[1], 440], b], 3.6, { tone: .7 }, 60, 8), at(turn(cyl(6, 6, 26, black, 12), P / 2), ...a), at(turn(cyl(6, 6, 26, black, 12), P / 2), ...b)]; };
  const cables = group(thick(308, DT[2], 2, -30), thick(308, DT[5], 5, 20), thick(154, DT[7], 1, -20), thin(5, 0, 0, 10), thin(7, 2, 2, 20), thin(10, 1, 5, 14), thin(13, 3, 7, 24), thin(17, 0, 9, 10));

  return assembly({ id: 'eniac', name: 'ENIAC accumulator', dims: [.61, 2.44, .914], parts: [
    part('Frame', 'A steel rack as high as a room. All panels stood side by side in the shape of a U.', group(frame, at(ground, 0, 0, UZ)), [0, 0, 0]),
    part('Number lamps', 'Ten columns of small neon lamps show the ten digits. Here they show the first digits of pi.', lamps, [0, 0, 0], [0, 0, 330]),
    part('Digit trays', 'Long boxes with wires that pass all the panels. They carry the numbers.', digitTrays, [0, 0, 0], [0, 0, 640]),
    part('Control panel', 'The switches set what the panel does with a number and how often.', control, [0, 0, 0], [0, 0, 440]),
    part('Program lamps', 'They show which program circuit works now, and whether a fuse is gone.', programLamps, [0, 0, 0], [0, 0, 330]),
    part('Program trays', 'They carry the pulses that tell a panel to start.', programTrays, [0, 0, 0], [0, 0, 640]),
    part('Patch cables', 'To write a program, people put these cables in place by hand.', cables, [0, 0, 0], [0, 0, 1050]),
    part('Decade unit', 'It keeps one digit. Ten electronic switches stand in a ring, and each pulse moves the ring one step.', unit(), [col(ONE), 0, UZ], [0, 0, -420], [640, 0, -420], [640, 0, 60]),
    part('Other decades', 'Nine more units like it, one for each digit of the number.', others, [0, 0, UZ], [0, 0, -420]),
    part('Program tubes', 'Circuits that receive the start pulse and send one to the next panel when the work is done.', program, [0, 0, UZ], [0, 0, -300]),
  ] });
};
