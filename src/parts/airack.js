// The NVIDIA GB200 NVL72 of 2024 in its MGX rack, in millimeters. The front faces +z; power, water and the copper cables are at the back (-z).
// Published (NVIDIA at Hot Chips 2025, DGX GB200 user guide, contribution to the Open Compute Project): rack 600 wide, 2236 high and 1068 deep, rear frame 597 by 2234 by 132, 48 units of 44.45,
// from the top: 2 management switches, power shelves, 10 compute trays, 9 switch trays, 8 compute trays, power shelves (8 shelves with 6 supplies each); 4 cable cartridges, bus bar and water pipes at the back.
// Not published: depth of a tray, the sizes of the pipes, cartridges and boards, and the places in the tray. They are in proportion from the drawings of NVIDIA in those slides.
// The rack has no doors in these pictures. The lowest compute tray is drawn without its lid; a cartridge shows a few of its more than 1,000 cables.
import { disc, rect, plan } from './plan.js';
export const meta = {
  id: 'airack', name: 'Liquid-cooled AI rack', tier: '2020s',
  caption: 'The NVIDIA GB200 NVL72: 72 graphics processors in one rack work together like one. Liquid cools them.',
  source: ['https://hc2025.hotchips.org/assets/program/tutorials/HC2025.T1DCRacks.S5.Norton.pdf', 'https://docs.nvidia.com/dgx/dgxgb200-user-guide/hardware.html', 'https://developer.nvidia.com/blog/nvidia-contributes-nvidia-gb200-nvl72-designs-to-open-compute-project/'],
  view: { height: 4.25, radius: 3.6, target: [-.1, .66, .1] },
};
export default k => {
  const { KIND, at, turn, box, cyl, washer, revolve, many, tube, extrude, assembly } = k, { flat, part } = plan(k), group = (...c) => k.group(c.flat(9)), P = Math.PI, U = 44.45, u = n => 60 + (n - 1) * U;
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), two = [-1, 1], up = (r, h, seg = 20, r2 = r) => cyl(r, r2, h, {}, seg).geometry.rotateX(P / 2); // points to +z
  const dark = { tone: .1 }, steel = { tone: .55 }, gold = { tone: .92 }, metal = { tone: .95 }, fine = { eachId: false };
  const F = 500, R = -372, L = F - R, MID = (F + R) / 2;                                      // front and back of the trays
  const compute = [...each(7, i => 9 + i), ...each(10, i => 25 + i)], OPEN = 8, switches = each(9, i => 16 + i), shelves = [4, 5, 6, 7, 36, 37, 38, 39], tors = [41, 42];
  const row = (list, w, h, d, x, y, z, hint) => many(box(w, h, d), list.flatMap(n => [x].flat().map(q => [q, u(n) + y, z])), hint);

  // Frame: side walls with a large opening and five rails, slotted front posts for cables, roof with holes, base with wheels and feet.
  const wall = two.map(s => [b(36, 2110, 236, s * 282, 80, -416, steel), b(36, 2110, 253, s * 282, 80, 217, steel), b(36, 2110, 190, s * 282, 80, 439, { tone: .62 }), each(5, i => b(26, 105, 392, s * 283, 330 + i * 330, -104, { tone: .75 })), b(20, 2070, 30, s * 247, 100, 470, { tone: .3 }), b(20, 2070, 30, s * 247, 100, -300, { tone: .3 })]);
  const slots = [many(box(2, 46, 14), each(27, i => [0, 1, 2].map(j => [300.5, 130 + i * 74, 385 + j * 50])).flat(), { ...dark, ...fine }), many(box(9, 13, 2), two.flatMap(s => each(48, i => [s * 247, u(i + 1) + 15, 485.5])), { ...dark, ...fine }), many(box(2, 60, 10), each(12, i => [300.5, 200 + i * 160, -400]), { ...dark, ...fine })];
  const roof = at(flat(rect(600, 1068, 8), 46, { tone: .66 }, [rect(90, 70, 4, -150, 380), rect(90, 70, 4, 150, 380), rect(110, 90, 4, -120, -380), rect(110, 90, 4, 120, -380)]), 0, 2190, 0), floor = at(flat(rect(600, 1068, 8), 36, { tone: .5 }, [rect(380, 420, 20, 0, 0)]), 0, 44, 0);
  const wheels = [many(cyl(32, 32, 26, {}, 24).geometry.translate(0, -13, 0).rotateZ(P / 2), two.flatMap(s => two.map(t => [s * 230, 32, t * 420])), { tone: .2 }), many(box(50, 10, 60), two.flatMap(s => two.map(t => [s * 230, 36, t * 420])), { tone: .7 }), many(cyl(24, 9, 46, {}, 20), two.flatMap(s => two.map(t => [s * 275, 0, t * 505])), { tone: .3 })];
  const frame = group(wall, slots, roof, floor, wheels, row([1, 2, 3, 35, 40, 43, 44, 45, 46, 47, 48], 482, U - 2, 4, 0, 1, F, { tone: .2 }), many(box(8, 3, 760), [OPEN, ...compute, ...switches].flatMap(n => two.map(s => [s * 233, u(n) - 1, 90])), { tone: .7, ...fine }));

  // Extension at the back that protects the cartridges and the hoses.
  const RZ = -600, rear = group(two.map(s => b(34, 2234, 132, s * 281.5, 0, RZ, { tone: .6 })), b(529, 40, 132, 0, 0, RZ, { tone: .45 }), at(flat(rect(529, 132, 2), 40, { tone: .45 }, [rect(150, 80, 3, -160, 0), rect(150, 80, 3, 160, 0)]), 0, 2194, RZ), many(box(6, 14, 80), two.flatMap(s => each(9, i => [s * 160 - 60 + i * 15, 2206, RZ])), { ...dark, ...fine }),
    many(cyl(5, 5, 2, {}, 10).geometry.rotateZ(-P / 2), each(22, i => [-40, 40].map(z => [298.5, 70 + i * 99, RZ + z])).flat(), { ...dark, ...fine }), many(up(5, 2, 10), each(22, i => two.map(s => [s * 281, 70 + i * 99, RZ + 66])).flat(), { ...dark, ...fine }));

  // Management switches: 48 small sockets and four fast ones each.
  const tor = group(row(tors, 440, 42, 470, 0, 1, F - 235, { tone: .5 }), row(tors, 482, 42, 5, 0, 1, F, { tone: .82 }), row(tors, 380, 32, 3, -16, 6, F + 3, dark), many(box(11, 11, 2), tors.flatMap(n => each(48, i => [-196 + (i >> 1) * 13.2 + (i >> 1) / 8 % 3 * 2, u(n) + 8 + (i & 1) * 15, F + 5])), { tone: .8, ...fine }), many(box(20, 11, 2), tors.flatMap(n => each(4, i => [138 + (i >> 1) * 23, u(n) + 8 + (i & 1) * 15, F + 5])), { tone: .55, ...fine }), row(tors, 5, 5, 2, 205, 30, F + 3, { kind: KIND.signal, tone: .6 }));

  // Power shelves: six supplies with fan and handle, a small controller at the left, and the contacts for the bus bar.
  const psu = each(6, i => -128 + i * 60), power = group(row(shelves, 440, 41, 780, 0, 1, F - 392, { tone: .45 }), row(shelves, 482, 42, 5, 0, 1, F - 2, { tone: .3 }), row(shelves, 56, 36, 6, psu, 4, F + 3, { tone: .8 }), many(washer(15, 12.5, 2, {}, 24).geometry.rotateX(P / 2), shelves.flatMap(n => psu.map(x => [x - 9, u(n) + 22, F + 6])), { tone: .2 }), many(up(11.5, 1.4, 20), shelves.flatMap(n => psu.map(x => [x - 9, u(n) + 22, F + 6])), { ...dark, ...fine }), row(shelves, 5, 26, 14, psu.map(x => x + 20), 9, F + 11, { tone: .95, ...fine }), row(shelves, 34, 30, 4, -186, 7, F + 3, { tone: .6 }), row(shelves, 5, 5, 2, [-194, -180], 24, F + 6, { kind: KIND.signal, tone: .6, ...fine }),
    row(shelves, 5, 30, 90, two.map(s => s * 21), 7, -350, { tone: .8, accent: 1 }), row(shelves, 60, 36, 40, 0, 4, -300, { tone: .3 }));

  // What every tray has: ears with a bright frame, levers, two water couplings, the clip for the bus bar and four cable sockets at the back.
  const tray = (list, tone) => [row(list, 438, 42, L - 8, 0, 1, MID - 4, { tone }), row(list, 30, U - 1.5, 26, two.map(s => s * 226), .5, F - 6, { tone: .8 }), row(list, 422, 5, 16, 0, 1, F + 2, metal), row(list, 420, 34, 4, 0, 7, F - 3, dark), row(list, 80, 4, 14, two.map(s => s * 60), 1.5, F + 14, { tone: .75, ...fine }), back(list)];
  const back = list => [many(up(9, 26, 16), list.flatMap(n => two.map(s => [s * 205, u(n) + 21, R - 26])), { tone: .85 }), many(up(13, 6, 6), list.flatMap(n => two.map(s => [s * 205, u(n) + 21, R - 6])), { tone: .5 }), row(list, 64, 34, 30, 0, 5, R + 6, { tone: .4 }), row(list, 6, 28, 40, two.map(s => s * 21), 8, R - 28, { tone: .85, accent: 1 }), row(list, 74, 28, 6, [-152, -74, 74, 152], 8, R - 2, { tone: .25 })];
  const face = list => [row(list, 26, 12, 3, [-190, -160, 160, 190], 20, F, { tone: .75, ...fine }), row(list, 26, 9, 3, [-190, -160, 160, 190], 9, F, { tone: .35, ...fine }), row(list, 10, 26, 4, [-60, -45, -30, -15], 11, F, { tone: .7, ...fine }), row(list, 13, 11, 3, [25, 45, 85], 20, F, { tone: .85, ...fine }), row(list, 5, 5, 3, [110, 120], 24, F, { kind: KIND.signal, tone: .6, ...fine })];
  const trays = group(tray(compute, .78), face(compute));
  const swTrays = group(tray(switches, .5), row(switches, 13, 12, 3, [-180, -164], 18, F, { tone: .85, ...fine }), row(switches, 22, 14, 3, -138, 17, F, { tone: .6, ...fine }), many(box(3, 3, 1.5), switches.flatMap(n => each(60, i => [-90 + (i % 20) * 14.4, u(n) + 13 + (i / 20 | 0) * 9, F])), { tone: .6, ...fine }), row(switches, 5, 5, 3, 205, 24, F, { kind: KIND.signal, tone: .6, ...fine }), row(switches, 70, 1.5, 30, two.map(s => s * 150), 43, 150, { tone: .2, ...fine }));

  // The open tray: floor, walls, fans, network cards with fins, four drives, the control card and the copper rail in the middle.
  const Y = 0, fan = extrude(rect(40, 39, 3), 26, {}, [disc(0, 0, 18, 28)]).geometry, fans = each(8, i => [(i < 4 ? -206 : -188) + i * 53 + (i > 5 ? 8 : 0) + 11, 22, 92]), blade = k.weld(group(each(5, i => { const m = box(14, 1.6, 9); m.geometry.translate(11, 0, 0).rotateX(.5).rotateZ(i * P * .4); return m; }), at(turn(cyl(6, 6, 12, {}, 16), P / 2), 0, 0, -6)), {}).geometry;
  const card = (x, w, z, d) => [b(w, 2.5, d, x, 9, z, { tone: .4 }), b(w - 14, 7, d - 60, x, 11.5, z - 14, { tone: .85 }), many(box(2, 16, d - 60), each(Math.floor((w - 14) / 6), i => [x - (w - 14) / 2 + 3 + i * 6, 18.5, z - 14]), { tone: .9, ...fine }), many(box(24, 13, 46), [-1, 1].map(s => [x + s * (w / 4), 12, z + d / 2 - 20]), { tone: .7 })];
  const chassis = group(b(438, 2, L, 0, 0, MID, { tone: .7 }), two.map(s => b(2.5, 40, L, s * 218, 2, MID, { tone: .8 })), b(438, 6, 34, 0, 2, 92, { tone: .6 }), many(fan, fans, { tone: .35 }), many(blade, fans, { tone: .75 }),
    [-158, 158].map(x => card(x, 104, 350, 250)), two.map(s => b(2, 38, 330, s * 98, 2, 300, { tone: .75 })), each(4, i => [b(9, 34, 118, -80 + i * 18, 4, 432, { tone: .3 }), b(9, 34, 5, -80 + i * 18, 4, 494, { tone: .95 })]), b(100, 2.5, 200, 36, 8, 380, { tone: .42 }), b(28, 4, 28, 36, 10.5, 360, dark), b(20, 3, 26, 4, 10.5, 320, dark), many(box(5, 5, 9), each(6, i => [62, 10.5, 310 + i * 18]), { tone: .85, ...fine }), many(box(16, 13, 22), [[10, 10.5, 486], [32, 10.5, 486], [66, 10.5, 486]], { tone: .85 }), b(96, 3, 26, -53, 8, 356, { tone: .4 }),
    b(438, 10, 6, 0, 2, F - 3, { tone: .3 }), two.map(s => b(30, U - 2, 26, s * 226, 0, F - 6, { tone: .8 })), b(422, 5, 14, 0, -1, F + 7, metal), many(box(120, 3, 12), two.map(s => [s * 90, 0, F + 18]), { tone: .75 }),
    b(20, 8, 400, 0, 4, -140, { tone: .75, accent: 1 }), two.map(s => tube([[s * 6, 14, 56], [s * 6, 16, 80], [s * 14, 14, 130], [s * 20, 11, 190]], 4, { tone: .5, accent: 1 }, 24, 8)), b(64, 36, 34, 0, 3, R + 8, { tone: .4 }), many(box(6, 28, 40), two.map(s => [s * 21, 7, R - 28]), { tone: .85, accent: 1 }),
    [-113, 113].flatMap(x => [b(160, 38, 3, x, 2, R + 1.5, { tone: .75 })]), many(box(74, 28, 6), [-152, -74, 74, 152].map(x => [x, 8, R - 2]), { tone: .25 }));

  // Two processor boards. Each has two graphics processors (two chips on each, with eight stacks of memory), and one main processor with memory around it.
  const gpu = (x, z) => [b(76, 3, 82, x, 9, z, { tone: .3 }), b(70, 2.4, 76, x, 12, z, { tone: .86, accent: 3 }), many(box(26, 1.2, 31), two.map(s => [x, 14.4, z + s * 16]), { kind: KIND.signal, tone: .6 }), many(box(12, 1.2, 14), two.flatMap(s => each(4, i => [x + s * 23, 14.4, z - 25.5 + i * 17]), 0), { tone: .15, ...fine })];
  const boards = group(two.map(s => { const x = s * 108; return [b(196, 3, 412, x, 6, -146, { tone: .38 }), gpu(x - 46, -250), gpu(x + 46, -250), b(74, 4, 74, x, 9, -100, { tone: .85 }), b(28, 1.6, 30, x, 13, -100, { kind: KIND.signal, tone: .6 }), many(box(15, 3, 19), two.flatMap(t => each(8, i => [x + t * (50 + (i & 1) * 19), 9, -136 + (i >> 1) * 23])), { ...dark }), many(box(6, 8, 44), each(6, i => [x - 62 + i * 25, 9, 24]), { tone: .75, ...fine }), many(box(72, 14, 26), two.map(t => [x + t * 42, 9, -336]), { tone: .2 }), many(box(8, 5, 8), each(20, i => [x - 86 + (i % 10) * 19, 9, i < 10 ? -300 : -190]), { tone: .6, ...fine }), many(cyl(3.5, 3.5, 5, {}, 12), two.flatMap(t => [-345, -45, 50].map(z => [x + t * 91, 9, z])), metal)]; }));

  // Cold plates: copper blocks on the processors, joined by hoses. Cool water comes in at the left corner of the back, warm water leaves at the right.
  const cool = { tone: .6, accent: 2 }, warm = { tone: .85 }, hose = (pts, h, r = 6.5) => tube(pts, r, h, pts.length * 9, 10), block = (x, z, w, d) => [b(w, 5, d, x, 0, z, { tone: .78, accent: 1 }), b(w - 6, 9, d - 6, x, 5, z, { tone: .7 }), many(cyl(3, 3, 5, {}, 10), two.flatMap(i => two.map(j => [x + i * (w / 2 - 5), 5, z + j * (d / 2 - 5)])), metal), many(cyl(6, 6, 9, {}, 14), two.map(i => [x + i * (w / 2 - 20), 14, z]), { tone: .5 })];
  const coupling = (s, h) => [at(turn(cyl(9, 9, 26, { tone: .9 }, 20), P / 2), s * 205, 6, R - 26), at(turn(cyl(13, 13, 14, { tone: .55 }, 6), P / 2), s * 205, 6, R - 2), at(turn(cyl(9, 8, 14, h, 16), P / 2), s * 205, 6, R + 12)];
  const plates = group(two.map(s => { const x = s * 108; return [block(x - 46, -250, 84, 92), block(x + 46, -250, 84, 92), block(x, -100, 86, 86), hose([[x - 23, 20, -100], [x - 30, 24, -130], [x - 46 - 22, 24, -180], [x - 46 - 22, 20, -250]], cool, 5), hose([[x - 24, 20, -250], [x - 12, 25, -262], [x + 12, 25, -262], [x + 24, 20, -250]], { tone: .72 }, 5)]; }),
    coupling(-1, cool), hose([[-205, 6, R + 18], [-206, 8, -250], [-208, 10, -60], [-206, 11, 40], [-190, 13, 62], [-150, 13, 66], [-131, 18, 40], [-131, 23, -60], [-131, 20, -100]], cool), hose([[-190, 13, 62], [-120, 13, 70], [0, 14, 70], [60, 14, 68], [85, 18, 40], [85, 23, -60], [85, 20, -100]], cool),
    coupling(1, warm), hose([[-40, 20, -250], [-36, 27, -210], [-20, 28, -40], [0, 27, 48], [120, 26, 56], [190, 16, 50], [205, 12, 10]], warm), hose([[176, 20, -250], [186, 24, -230], [200, 16, -200], [205, 10, -260]], warm), hose([[205, 6, R + 18], [207, 8, -260], [208, 10, -100], [205, 12, 10], [190, 16, 50]], warm));

  // Copper: the bus bar runs down the middle of the back, in a housing that is open to the front.
  const BZ = -415, bus = group(b(66, 2070, 8, 0, 90, BZ - 46, { tone: .3 }), two.map(s => b(5, 2070, 60, s * 31, 90, BZ - 16, { tone: .35 })), two.map(s => b(8, 2050, 62, s * 8, 100, BZ - 11, { tone: .85, accent: 1 })), b(6, 2050, 50, 0, 100, BZ - 17, { tone: .2 }), many(box(74, 26, 14), [100, 700, 1300, 1900, 2130].map(y => [0, y, BZ - 52]), { tone: .7 }));

  // Two square water pipes with a coupling for each unit, and hoses that leave at the bottom.
  const MZ = -424, pipe = (s, h) => { const x = s * 205; return [b(38, 2080, 38, x, 90, MZ - 12, { tone: .85, ...h }), many(up(11, 10, 16), each(44, i => [x, u(i + 3) + 21, MZ + 7]), { tone: .5 }), many(up(13, 12, 6), each(27, i => [x, u(i + 8) + 21, MZ + 6]), { tone: .65 }), many(washer(24, 19, 8, {}, 28).geometry.rotateX(P / 2), [150, 2060].map(y => [x, y, MZ - 40]), metal), b(52, 26, 50, x, 66, MZ - 12, { tone: .4 }), b(52, 26, 50, x, 2168, MZ - 12, { tone: .4 }),
    tube([[x, 150, MZ - 30], [x, 150, MZ - 120], [x, 148, MZ - 230], [x, 120, MZ - 330], [x, 90, MZ - 400]], 19, { tone: .6, ...h }, 40, 14), at(turn(cyl(26, 26, 40, { tone: .5 }, 20), P / 2 + .55), x, 104, MZ - 384)]; };
  const pipes = group(pipe(-1, { accent: 2 }), pipe(1, {}));

  // Four cartridges. A socket for every tray looks to the front; cables run in arcs from the compute rows to the switch rows in the middle.
  const X = [-152, -74, 74, 152], rows = each(27, i => 8 + i), CZ = R - 8, isSwitch = n => n > 15 && n < 25, cables = rows.filter(n => !isSwitch(n)).flatMap(n => each(3, j => { const t = 16 + (n * 5 + j * 3) % 9, a = u(n) + 16 + j * 6, c = u(t) + 12 + (n % 3) * 7, q = CZ - 82 - (Math.abs(n - 20) * 5 + j * 12) * .9, dx = -22 + j * 22, s = Math.sign(c - a); return [[dx, a, CZ - 20], [dx, a, CZ - 52], [dx, a + s * 26, q], [dx * .8, (a + c) / 2, q - 6], [dx, c - s * 26, q], [dx, c, CZ - 52], [dx, c, CZ - 20]]; }));
  const cords = k.weld(group(cables.map(p => tube(p, 4.2, {}, 22, 5)))).geometry;
  const cart = group(many(box(72, 34, 22), rows.flatMap(n => X.map(x => [x, u(n) + 5, CZ - 11])), { tone: .3 }), many(box(58, 20, 3), rows.flatMap(n => X.map(x => [x, u(n) + 12, CZ + .4])), { tone: .8, ...fine }), many(box(4, 27 * U, 26), X.flatMap(x => two.map(s => [x + s * 36, u(8), CZ - 14])), { tone: .7 }), many(cords, X.map(x => [x, 0, 0]), { kind: KIND.signal, tone: .6 }),
    two.map(s => b(8, 27 * U + 30, 44, s * 192, u(8) - 15, CZ - 200, { tone: .8 })), many(box(392, 16, 8), each(10, i => [0, u(8) + i * 131, CZ - 222]), { tone: .85 }), many(box(8, 14, 186), two.flatMap(s => [0, 3, 6, 9].map(i => [s * 192, u(8) + i * 131, CZ - 108])), { tone: .6 }));

  const go = [[0, 0, 1050], [-500, 0, 1050]], out = [[0, 0, 1000], [1900, 0, 900]], lift = y => [...out, [1900, y, 900]], O = u(OPEN) + 1;
  return assembly({ id: 'airack', name: 'Liquid-cooled AI rack', dims: [.6, 2.236, 1.2], parts: [
    part('Rack frame', 'A steel frame, stronger than usual, for more than a ton of equipment. It counts 48 units of height.', frame, [0, 0, 0]),
    part('Management switches', 'A separate, slower network to watch and control every tray.', tor, [0, 0, 0], ...go),
    part('Power shelves', 'Forty-eight power supplies change the mains voltage to about 50 volts for the bus bar.', power, [0, 0, 0], ...go),
    part('Compute trays', 'Each of the 18 trays is a computer with four graphics processors. One is drawn open below.', trays, [0, 0, 0], ...go),
    part('Switch trays', 'Nine trays with switch chips. They connect every graphics processor with all others.', swTrays, [0, 0, 0], [0, 0, 1050], [-1620, 0, 1050]),
    part('Open compute tray', 'Fans, network cards, four drives and a control card share the tray with the processors. Drawn without its lid.', chassis, [0, O, 0], ...out),
    part('Processor boards', 'Two boards, each with two graphics processors and one main processor.', boards, [0, O, 0], ...lift(290)),
    part('Cold plates', 'Copper blocks on the processors. Liquid flows through them and carries the heat away.', plates, [0, O + 15, 0], ...lift(600)),
    part('Bus bar', 'Copper rails that bring the power to every tray. The trays clip onto them.', bus, [0, 0, 0], [0, 0, -560]),
    part('Liquid manifolds', 'One pipe brings cool liquid to the trays, the other takes the warm liquid away.', pipes, [0, 0, 0], [0, 0, -600], [330, 0, -600]),
    part('Cable cartridges', 'Four blocks with more than 5,000 copper cables. They link the compute trays with the switch trays.', cart, [0, 0, 0], [0, 0, -750], [700, 0, -750]),
    part('Rear frame', 'A deeper back that protects the cables and the pipe fittings.', rear, [0, 0, 0], [0, 0, -900], [1180, 0, -900]),
  ] });
};
