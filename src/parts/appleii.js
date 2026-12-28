// Apple II of 1977, in millimeters, without its television and cassette recorder.
// Published: case 387 mm wide, 457 mm deep and 113 mm high, with the whole side profile (Apple II Reference Manual, January 1978, page 2).
// Board: every chip, slot and jack stands where figure 1A of the same manual has it. Its scale comes from the contacts of a slot, 2.54 mm apart: 4.62 units of the drawing are 1 mm.
// The openings of the case, the power supply, the loudspeaker and the rows of keys follow the photos in the Apple II Reference Manual for the II and II Plus and one on Wikimedia Commons, so these are in proportion.
// The user sits at +z. The jacks are at the rear (-z). y = 0 is the desk.
import { disc, rect, plan } from './plan.js';
export const meta = {
  id: 'appleii', name: 'Apple II', tier: '1970s',
  caption: 'A home computer of 1977 with color graphics. The lid lifts off without tools, and eight slots wait for more hardware.',
  source: ['https://apple2history.org/history/ah03/', 'https://en.wikipedia.org/wiki/Apple_II_(original)'],
  view: { target: [0, .2, 0], height: .92, radius: .82 },
};
export default k => {
  const { T, mesh, at, turn, box, cyl, washer, revolve, many, tube, extrude, assembly } = k, { flat, part } = plan(k), P = Math.PI, group = (...c) => k.group(...c.flat(9));
  const beige = { tone: .82 }, inner = { tone: .7 }, dark = { tone: .1 }, black = { tone: .05 }, tin = { tone: .9 }, gold = { tone: .97 }, brown = { tone: .22 }, green = { tone: .4 };
  /** Outline in [z, y], w wide along x with its middle on x = 0. */
  const side = (pts, w, hint, holes = []) => { const f = q => q.map(([z, y]) => [-z, y]), m = extrude(f(pts), w, hint, holes.map(f)); m.geometry.rotateY(P / 2); return m; };
  const skin = rings => { const v = []; for (let i = 1; i < rings.length; i++) rings[i].forEach((c, j) => { const n = rings[i].length, a = rings[i - 1][j], b = rings[i - 1][(j + 1) % n], d = rings[i][(j + 1) % n]; v.push(a, c, b, b, c, d); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v.flat(), 3)); g.computeVertexNormals(); return mesh(g); };
  const quad = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  /** A sheet of thickness t below a line of [z, y] points that runs from the rear to the front. */
  const sheet = (line, t, w, hint) => side([...line, ...line.map(([z, y], i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [z + (b[1] - a[1]) / l * t, y - (b[0] - a[0]) / l * t]; }).reverse()], w, hint);

  // Case. All points of the profile come from the drawing in the manual.
  const REAR = [[-228.5, 14], [-226, 103], [-216.5, 113]], TOP = [[-216.5, 113], [-7, 113], [50, 100], [56.5, 89.5], [74.5, 86], [86, 93.4]], FRONT = [[196, 67.3], [219, 64], [228, 49.6], [227, 41]], LOW = [[166, 10], [-212, 10], [-226, 12]];
  const HALF = 193.5, IN = 146, slits = Array.from({ length: 18 }, (_, i) => -195 + i * 10);
  const wall = [[-216.5, 113], [-7, 113], [50, 100], [56.5, 89.5], [74.5, 86], [86, 93.4], ...FRONT, ...LOW, [-228.5, 14], [-226, 103]];
  const shut = [[-226, 100], [-226, 103], [-216.5, 113], [-7, 113], [50, 100], [56.5, 89.5]];
  const lid = group(sheet(shut, 3, 2 * IN - 1.5, beige), at(flat(rect(96, 15, 3), 1.4, { tone: .55 }), -78, 113, -28), at(flat(rect(91, 10.5, 2), .6, { tone: .95 }), -78, 114.4, -28),
    [-1, 1].map(s => [at(box(3, 9, 252, inner), s * (IN - 6), 101, -104), many(cyl(6, 6, 8, {}, 20), [[s * (IN - 14), 102, -190], [s * (IN - 14), 102, -20]], dark)]));

  // Keyboard: 52 keys in five rows, on a deck that slopes to the user. U: one key.
  const U = 19.05, TILT = Math.atan2(93.4 - 67.3, 196 - 86), deck = (...o) => at(turn(group(...o), TILT), 0, 80.3, 141), row = r => -36.6 + r * U;
  const ROWS = [[-113, Array(13).fill(1)], [-122.5, [...Array(12).fill(1), 1.5]], [-118, [1.25, ...Array(12).fill(1)]], [-117, [1.75, ...Array(10).fill(1), 1.5]], [-69, [7.75]]];
  const keys = ROWS.flatMap(([x, list], r) => list.map(w => { const m = x + w * U / 2; x += w * U; return [m, -5, row(r), w]; }));
  const hole = [[-114.5, -47.5], [135.6, -47.5], [135.6, -27], [136, -27], [136, 1], [131.5, 1], [131.5, 30.4], [80, 30.4], [80, 49.4], [-116, 49.4], [-116, 30.4], [-119, 30.4], [-119, 10.6], [-124, 10.6], [-124, -27], [-114.5, -27]];
  const caps = [...new Set(keys.map(q => q[3]))].map(w => { const a = w * U - 1, d = U - 1, ring = [[0, 0], [.6, 5], [2.6, 13], [3, 13.5]].map(([i, y]) => rect(a - 2 * i, d - 2 * i, 1.4, 0, 0, 2).map(([x, z]) => [x, y, z])), where = keys.filter(q => q[3] === w).map(q => q.slice(0, 3)); return [many(skin(ring), where, brown), many(flat(rect(a - 6, d - 6, 1.2, 0, 0, 2), .01), where.map(([x, y, z]) => [x, y + 13.5, z]), { tone: .32 })]; });
  const keyboard = group(deck(caps, at(flat(rect(16, 16, 1.5), 9, { tone: .95 }), -106.5, -3, row(4)), many(box(13, 9, 13), keys.map(q => [q[0], -14, q[2]]), { tone: .5, eachId: false }), at(flat(rect(262, 104, 2), 1.8, green), 6, -16, 1), many(cyl(3, 3, 11, {}, 12), [[-119, -14, -46], [131, -14, -46], [-119, -14, 46], [131, -14, 46]], tin),
    at(box(60, 14, 1.6, green), 20, -30, -46), many(box(6, 2, 16), [0, 1, 2].map(i => [6 + i * 14, -19, 18]), dark)),
    tube([[20, 62, 92], [20, 50, 90], [20, 40, 104], [24, 32, 122], [30, 30, 132]], 3.2, { tone: .75 }, 30, 8), at(box(9, 5, 21, black), 39, 26, 135));

  const outer = group([-1, 1].map(s => at(side(wall, 3, beige, []), s * (HALF - 1.5), 0, 0)),
    // The slits run down each side and a little way over the edge.
    [-1, 1].map(s => many(box(.8, 35, 2.6), slits.map(z => [s * HALF, 77, z]), { tone: .12 })), [-1, 1].map(s => many(box(13, .8, 2.6), slits.map(z => [s * (HALF - 6.5), 112.8, z]), { tone: .12 })),
    [-1, 1].map(s => at(sheet([[-226, 100], ...REAR.slice(1), ...TOP.slice(1)], 3, HALF - IN, beige), s * (HALF + IN) / 2, 0, 0)),
    at(sheet([[60, 88.8], [74.5, 86], [86, 93.4]], 3, 2 * IN, beige), 0, 0, 0), deck(at(flat(quad(-HALF, -56.5, HALF, 56.5), 3, beige, [hole]), 0, -3, 0)), sheet(FRONT, 3, 2 * HALF - 4, beige), side([[227, 41], [224, 41], [216, 35], [218, 36]], 2 * HALF - 6, inner),
    // Rear wall: slots for the cables of the cards, and holes for the jacks.
    at(turn(extrude([[-HALF + 3, 14], [HALF - 3, 14], [HALF - 3, 102], ...[86, 55, 24, -7, -38].flatMap(x => [[x + 6, 102], [x + 6, 48], [x - 6, 48], [x - 6, 102]]), [-HALF + 3, 102]], 3, beige, [rect(92, 17, 3, 118, 30), rect(50, 40, 2, -128, 54)]), 0, 0), 0, 0, -225));

  // Board: BX and BZ turn a place in figure 1A into millimeters.
  const Y = 20, BX = u => -52 + (u - 262) / 4.62, BZ = v => -219 + (v - 130) / 4.62, bodies = [], legs = [], dots = [], bases = [];
  const chip = (u, v, n, { wide = 0, flatwise = 0, base = 0, tall = 3.6 } = {}) => { const l = n / 2 * 2.54 + 1, w = wide ? 14 : 6.6, x = BX(u), z = BZ(v), y = Y + 1.6 + (base ? 4 : 0); bodies.push([x, y + .8, z, 0, ...(flatwise ? [l, tall, w] : [w, tall, l])]); if (base) bases.push([x, Y + 1.6, z, 0, ...(flatwise ? [l + 1.5, 4, w + 3] : [w + 3, 4, l + 1.5])]); dots.push(flatwise ? [x + l / 2 - 1.8, y + .8 + tall, z] : [x, y + .8 + tall, z + l / 2 - 1.8]); for (let i = 0; i < n / 2; i++) for (const s of [-1, 1]) { const a = -l / 2 + 1.77 + i * 2.54, b = s * (w / 2 + .5); legs.push(flatwise ? [x + a, y - .8, z + b] : [x + b, y - .8, z + a]); } };
  const cut = f => { const n = [bodies, legs, dots, bases].map(a => a.length); f(); const [b, l, d, s] = [bodies, legs, dots, bases].map((a, i) => a.splice(n[i])); return group(many(box(1, 1, 1), b, dark), many(box(.7, 4, .7), l, { ...tin, eachId: false }), many(cyl(1, 1, .15, {}, 10), d, { tone: .45, eachId: false }), s.length && many(box(1, 1, 1), s, black)); };
  const COL = [0, 317, 383, 449, 515, 580, 645, 711, 777, 842, 907, 973, 1039, 1103, 1169], each = (v, list, o) => list.forEach(c => chip(COL[c], v, 16, o));
  const cpu = cut(() => chip(740, 635, 40, { wide: 1, flatwise: 1, base: 1 })), roms = cut(() => [466, 568, 670, 765, 860, 956].forEach(u => chip(u, 820, 24, { wide: 1, base: 1 }))), ram = cut(() => [1023, 1197, 1380].forEach(v => each(v, [3, 4, 5, 6, 7, 8, 9, 10], { base: 1 })));
  const logic = cut(() => { each(637, [1, 2, 3, 4, 5, 10, 11, 12, 13, 14]); each(820, [1, 2, 12, 13, 14]); [1023, 1197, 1380].forEach(v => each(v, [1, 2, 11, 12, 13, 14])); each(1565, [1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]); chip(449, 1587, 8); each(1748, [2, 3, 8, 9, 10]); chip(580, 1748, 24, { wide: 1, flatwise: 1 }); chip(317, 460, 16); chip(1105, 305, 8); chip(1105, 417, 14); });
  const socket = (u, v) => at(box(9, 5, 21, black), BX(u), Y + 1.6, BZ(v)), jack = u => [at(box(9.5, 11, 13, black), BX(u), Y + 1.6, BZ(172)), at(turn(washer(4, 1.9, 5, tin, 20), -P / 2), BX(u), Y + 7.5, BZ(142))];
  const caps2 = [1120, 1295, 1470].flatMap(v => [480, 547, 612, 678, 744, 809, 875].map(u => [BX(u), Y + 1.6, BZ(v)])), res = [[1105, 247], [1105, 259], [1105, 271], [1105, 340], [1105, 352], [1105, 364], [1110, 476], [1110, 488], [1110, 500], [1110, 512], [1110, 528], [1110, 541], [1110, 565], [448, 1540], [448, 1553], [327, 1655], [327, 1667], [325, 1708]];
  const board = group(at(flat([[-52, -219], [162, -219], [162, 129], [158, 129], [158, 141], [-46, 141], [-46, 129], [-52, 129]], 1.6, green, [[-46, -212], [155, -212], [155, 118], [-40, 134]].map(([x, z]) => disc(x, z, 2, 12))), 0, Y, 0), logic, at(box(17, 13, 17, { tone: .95 }), BX(320), Y + 1.6, BZ(285)), many(cyl(1.6, 1.6, .6, {}, 10), [-1, 0, 1].flatMap(i => [-1, 1].map(j => [BX(320) + i * 5, Y + 14.6, BZ(285) + j * 3.4])), dark),
    socket(1169, 523), socket(711, 1748), jack(1075), jack(1128), at(box(13, 14, 14, black), BX(1188), Y + 1.6, BZ(178)), at(turn(washer(4.6, 1.7, 9, gold, 24), -P / 2), BX(1188), Y + 9, BZ(150)), at(cyl(3.4, 3.4, 3, tin, 18), BX(1225), Y + 1.6, BZ(738)), many(box(2, 7, 2), [0, 1, 2, 3].map(i => [BX(1207 + i * 12), Y + 1.6, BZ(290)]), gold), many(box(2, 7, 2), [[1220, 1637], [1231, 1637]].map(([u, v]) => [BX(u), Y + 1.6, BZ(v)]), gold),
    many(cyl(2.4, 2.4, 1.6, {}, 12), caps2, { tone: .7 }), many(cyl(1, 1, 6, {}, 8).geometry.rotateZ(P / 2).translate(3, 1, 0), res.map(([u, v]) => [BX(u), Y + 1.6, BZ(v)]), { tone: .75 }), many(box(2, 5, 18), [[941, 1023], [941, 1197]].map(([u, v]) => [BX(u), Y + 1.6, BZ(v)]), { tone: .9 }),
    many(box(.6, .2, 1), [[415, 1203], [940, 1203]].map(([u, v]) => [BX(u), Y + 1.6, BZ(v), 0, 1, 1, 112]), { tone: .95, eachId: false }), many(box(1, .2, .6), [[677, 944], [677, 1461]].map(([u, v]) => [BX(u), Y + 1.6, BZ(v), 0, 114, 1, 1]), { tone: .95, eachId: false }), many(cyl(2.6, 2.6, Y - 11, {}, 12), [[-46, 11, -212], [155, 11, -212], [155, 11, 118], [-40, 11, 134]], tin));
  const SLOT = [403, 491, 582, 671, 761, 850, 939, 1028], slots = group(many(flat(rect(8.6, 78, 1), 11, {}, [rect(2.2, 65, .4)]), SLOT.map(u => [BX(u), Y + 1.6, BZ(361)]), black), many(box(2.2, .6, 65), SLOT.map(u => [BX(u), Y + 2.4, BZ(361)]), { tone: .2, eachId: false }), many(box(1.1, 8.6, 1.3), SLOT.flatMap(u => Array.from({ length: 50 }, (_, i) => [BX(u) + (i % 2 ? 1.5 : -1.5), Y + 4.2, BZ(361) + (Math.floor(i / 2) - 12) * 2.54])), { ...gold, eachId: false }));

  // Power supply: a closed metal box with a socket and a switch at the rear, and one cable to the board.
  const PX = -120, PZ = -90, power = group(at(flat(rect(108, 254, 3), 62, { tone: .72 }), PX, 12, PZ), at(flat(rect(108.6, 254.6, 3), 1.6, { tone: .8 }), PX, 74, PZ), at(flat(rect(52, 76, 4), .4, { tone: .97, accent: 1 }), PX + 6, 75.6, PZ - 34), many(box(34, .3, 1.6), Array.from({ length: 6 }, (_, i) => [PX + 6, 76, PZ - 60 + i * 5]), { tone: .4, eachId: false }), many(cyl(2.8, 2.8, 1.2, {}, 12), [[-46, -118], [46, -118], [-46, 118], [46, 118], [46, 0], [-46, 0]].map(([x, z]) => [PX + x, 75.6, PZ + z]), tin),
    at(box(28, 22, 4, black), PX - 24, 38, PZ - 128), many(box(2, 7, 5), [[-8, 0], [8, 0], [0, 4]].map(([x, y]) => [PX - 24 + x, 43 + y, PZ - 129]), tin), at(box(14, 22, 4, black), PX + 12, 38, PZ - 128), at(turn(box(9, 14, 5, { tone: .9 }), .2), PX + 12, 42, PZ - 130),
    [0, 1, 2, 3].map(i => tube([[PX + 54, 40, PZ + 96 + i * 3], [PX + 61, 42, PZ + 90 + i], [PX + 62 + i * .8, 44, PZ + 50], [PX + 62 + i * .8, 46, PZ - 40], [PX + 68 + i, 48, PZ - 84], [BX(320) - 3 + i * 2, 46, BZ(285) + 6 - i * 3], [BX(320) - 3 + i * 2, 37, BZ(285) + 3 - i * 2]], 1.3, { tone: [.95, .3, .1, .6][i] }, 60, 6)), at(box(16, 9, 14, black), BX(320), 34, BZ(285)));
  const speaker = group(at(revolve([[0, 0], [14, 0], [14, 9], [18, 11], [29, 20], [31, 20], [31, 22], [26, 22], [10, 13], [0, 13]], { crease: .8 }, { tone: .6 }, 40), 0, 0, 0), at(washer(31, 26, 1.4, { tone: .85 }, 40), 0, 22, 0), at(ball2(9), 0, 13, 0), tube([[28, 14, 6], [48, 12, 14], [80, 14, 18]], 1, { tone: .3 }, 24, 6));
  function ball2(r) { return revolve([[0, 0], [r, 0], [r * .8, 3], [r * .4, 5], [0, 5.6]], { crease: .8 }, dark, 24); }

  // The bottom plate is one bent sheet that also closes the front.
  const base = group(side([[-228, 14], [-212, 7.8], [166, 7.8], [226, 41], [222, 41], [165, 10.6], [-211, 10.6], [-226, 16]], 2 * HALF - 7, inner), many(revolve([[0, 0], [8, 0], [10, 8], [0, 8]], {}, {}, 20), [[-150, 0, -188], [150, 0, -188], [-150, 0, 117], [150, 0, 117]], black), many(cyl(3, 3, 1, {}, 12), [-1, 1].flatMap(s => [-190, -70, 50, 150].map(z => [s * 178, 10.6, z])), tin));

  return assembly({ id: 'appleii', name: 'Apple II', dims: [.387, .113, .457], parts: [
    part('Lid', 'The top cover. Two catches at the rear hold it, so anybody can open the computer.', lid, [0, 0, 0], [0, 430, -40]),
    part('Case', 'A plastic case with air slits at both sides. It hides all the electronics.', outer, [0, 0, 0], [0, 300, 0]),
    part('Keyboard', 'Has 52 keys and types capital letters only.', keyboard, [0, 0, 0], [0, 175, 0], [0, 175, 95]),
    part('Expansion slots', 'Eight sockets for cards, such as a printer or disk card. Each card gets its own part of the memory addresses.', slots, [0, 0, 0], [0, 150, 0]),
    part('Processor', 'The 6502 carries out about one million steps each second.', cpu, [0, 0, 0], [0, 112, 0]),
    part('Program memory', 'Chips that keep their content without power. They hold the BASIC language and the start program.', roms, [0, 0, 0], [0, 82, 0]),
    part('Working memory', 'Three rows of eight chips. They hold the program of the user and the picture on the screen.', ram, [0, 0, 0], [0, 56, 0]),
    part('Main board', 'One board holds the whole computer. At the rear are the jacks for the recorder and the television.', board, [0, 0, 0], [0, 28, 0]),
    part('Power supply', 'A light switching supply in a metal box. It makes four voltages.', power, [0, 0, 0], [-150, 60, 0]),
    part('Loudspeaker', 'The program itself pushes the cone in and out to make each sound.', speaker, [-122, 12, 74], [-150, 40, 0]),
    part('Bottom plate', 'A bent plate that carries all the parts and closes the case from below.', base, [0, 0, 0]),
  ] });
};
