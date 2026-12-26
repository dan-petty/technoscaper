// IBM 729 II magnetic tape unit (1950s), in millimeters. x: width, front at +z. The floor is y = 0.
// Sizes from the IBM Customer Engineering manual 223-6988 of 1962: 29 inches wide, 34 deep, 69 high; vacuum columns 2.5 by 0.51 inch inside; reels 10.5 inches, tape 0.5 inch wide.
// Rollers, capstans, head and tape path are in proportion from figure 35 of the manual, scaled on the reels; the places of the pumps, supplies, logic panel and doors come from figures 17 to 20. The tape is drawn 1.4 mm thick, so that it can be seen.
import { arc, disc, plan } from './plan.js';
export const meta = {
  id: 'tapedrive', name: 'Magnetic tape drive', tier: '1950s',
  caption: 'An IBM 729: it moves tape past the head at 75 inches a second, and vacuum columns keep the tape from tearing.',
  source: ['https://www.bitsavers.org/pdf/ibm/magtape/729/223-6988_729_CE_Mar62.pdf', 'https://www.computerhistory.org/collections/catalog/102728122', 'https://en.wikipedia.org/wiki/IBM_729'],
  view: { height: 3.15, radius: 3.4, target: [-.4, .43, -.08] },
};
export default k => {
  const { KIND, group, at, turn, box, cyl, slab, washer, revolve, many, weld, tube, extrude, assembly } = k, { part } = plan(k), P = Math.PI;
  const W = 368, D = 432, H = 1753, RY = 1470, RX = 153, Z = 345, F = 30; // half width, half depth, height, reel axes, plane of the tape, and how far the whole transport stands forward
  const cream = { tone: .95 }, gray = { tone: .62 }, black = { tone: .08 }, metal = { tone: .78 }, dark = { tone: .28 };
  const lying = o => turn(o, P / 2), two = f => [-1, 1].map(f), sq = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  /** Upright plate in x and y, its back at z. */
  const sheet = (pts, d, z, hint, holes) => at(extrude(pts, d, hint, holes), 0, 0, z + d / 2);
  const screws = (list, z, r = 5) => many(cyl(r, r, 3, {}, 10).geometry.rotateX(P / 2), list.map(([x, y]) => [x, y, z]), { tone: .5 });

  // Path of the tape: a belt over circles. s: 1 when the tape turns to the left around the circle, -1 to the right.
  const OUT = { x: 176.5, y: 1287, r: 18 }, PRO = { x: 122, y: 1254, r: 14 }, LOOP = [640, 430];
  const q = .7, half = side => { const l = LOOP[side > 0 ? 1 : 0], a = PRO.x + PRO.r + q, b = OUT.x + OUT.r + q; return [{ x: side * RX, y: RY, r: side > 0 ? 82 : 112, s: -1 }, { x: side * OUT.x, y: OUT.y, r: OUT.r + q, s: 1 }, { x: side * (a + b) / 2, y: l, r: (b - a) / 2, s: 1 }, { x: side * PRO.x, y: PRO.y, r: PRO.r + q, s: -1 }]; };
  const belt = c => { const out = []; let into = null; c.forEach((a, i) => { const b = c[i + 1]; let from = into, to = null; if (b) { const dx = b.x - a.x, dy = b.y - a.y, n = Math.atan2(dy, dx) + Math.acos((b.s * b.r - a.s * a.r) / Math.hypot(dx, dy)); to = a.s > 0 ? n + P : n; into = b.s > 0 ? n + P : n; } from ??= to; to ??= from; let d = to - from; while (d * a.s < -1e-6) d += a.s * 2 * P; while (d * a.s > 2 * P) d -= a.s * 2 * P; const m = Math.max(1, Math.ceil(Math.abs(d) / .16)); for (let j = 0; j <= m; j++) out.push([a.x + a.r * Math.cos(from + d * j / m), a.y + a.r * Math.sin(from + d * j / m)]); }); return out; };
  const band = (p, t) => { const side = s => p.map((v, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [v[0] - s * t * (b[1] - a[1]) / l, v[1] + s * t * (b[0] - a[0]) / l]; }); return [...side(1), ...side(-1).reverse()]; };
  const path = belt([...half(-1), ...half(1).reverse()]).filter((v, i, a) => !i || Math.hypot(v[0] - a[i - 1][0], v[1] - a[i - 1][1]) > .05), sig = { kind: KIND.signal, tone: .6 };
  const pack = r => group(lying(washer(r, 61, 12.7, sig, 96)), [.35, .7].map(f => at(lying(washer(61 + (r - 61) * f + 1, 61 + (r - 61) * f, .5, { tone: .1 }, 72)), 0, 0, 12.8)));
  const tape = group(at(extrude(band(path, q), 12.7, sig), 0, 0, 0), at(pack(111.6), -RX, RY, -6.35), at(pack(81.6), RX, RY, -6.35));

  // Reels: two flanges with three windows, a hub and the knob that locks it.
  const window = a => [...arc(0, 0, 112, a - .3, a + .3, 8), ...arc(0, 0, 66, a + .22, a - .22, 5)], flange = hint => lying(at(plan(k).flat(disc(0, 0, 133.5, 96), 1.6, hint, [disc(0, 0, 46, 48), ...[.5, .5 + 2 * P / 3, .5 + 4 * P / 3].map(window)]), 0, 0, 0));
  const reel = (hint, a) => turn(group(at(flange(hint), 0, 0, -9.4), at(flange(hint), 0, 0, 7.8), at(lying(washer(60.8, 46, 15.6, { tone: .8 }, 64)), 0, 0, -7.8), at(lying(cyl(45.5, 45.5, 28, metal, 48)), 0, 0, -12), at(lying(cyl(20, 20, 13, dark, 24)), 0, 0, -25), at(lying(washer(45.5, 34, 4, { tone: .35 }, 48)), 0, 0, 16), at(box(40, 34, 8, { tone: .9 }), 0, -17, 20), at(box(30, 2, 1, black), 0, 4, 24.4)), 0, 0, a);
  const reels = group(at(reel({ tone: .55 }, .2), -RX, 0, 0), at(reel({ tone: .96 }, .9), RX, 0, 0));

  // Capstans, rollers and the two prolays that press the tape against them.
  const wheel = (x, y, r, hint, d = 16, hub = metal) => at(group(lying(cyl(r, r, d, hint, 36)), at(lying(cyl(r * .55, r * .55, 2, hub, 24)), 0, 0, d), at(lying(cyl(r * .2, r * .2, 1, black, 12)), 0, 0, d + 2), at(lying(cyl(5, 5, 20, metal, 14)), 0, 0, -20)), x, y, Z - 8);
  const pro = s => group(wheel(s * OUT.x, OUT.y, OUT.r, metal), wheel(s * 151, 1255, 13, { tone: .05 }), wheel(s * 122, 1287, 14, { tone: .3 }), wheel(s * PRO.x, PRO.y, PRO.r, { tone: .98 }), wheel(s * 88, 1254, 14, metal, 15),
    at(extrude([[-6, 5], [6, 5], [6, -50], [-6, -50]].map(([x, y]) => [x + (y < 0 ? -s * 14 : 0), y]), 4, metal), s * PRO.x, PRO.y, Z + 12), at(box(32, 92, 28, { tone: .16 }), s * 105, 1118, 325), at(box(32, 92, 3, metal), s * 105, 1118, 340), at(box(12, 26, 6, { tone: .85 }), s * 105, 1126, 344),
    many(cyl(3, 3, 3, {}, 10).geometry.rotateX(P / 2), [[-9, 1202], [9, 1202], [-9, 1160], [9, 1160]].map(([x, y]) => [s * 105 + x, y, 344]), { tone: .5 }));
  const capstans = group(two(pro));

  const head = group(at(slab(118, 118, 54, 3, dark), 0, 1130, 347), sheet(sq(-56, 1136, 56, 1244), 3, 374, { tone: .8 }), at(box(36, 19.4, 40, metal), 0, 1248, 347), many(box(1.6, 19.5, 13), [-9, 9].map(x => [x, 1248.1, 345]), { tone: .02 }),
    at(slab(118, 60, 54, 3, { tone: .82 }), 0, 1275, 347), at(box(30, 5.6, 40, metal), 0, 1269.6, 347), sheet(sq(-50, 1282, 50, 1328), 2, 374, { tone: .16 }), screws([[-46, 1146], [46, 1146], [-46, 1234], [46, 1234]], 378, 4), many(cyl(2.2, 2.2, 40, {}, 8), Array.from({ length: 7 }, (_, i) => [-24 + i * 8, 1090, 340]), { tone: .7, accent: 1 }), at(box(64, 14, 18, black), 0, 1078, 340));

  // Vacuum columns: open at the top, closed at the front by a clear door that is left out here; the pump draws the air out below.
  const TOP = 1232, LOW = 170, cx = 164.9, col = s => { const x = s * cx; return group(at(box(76, TOP - LOW, 6, { tone: .9 }), x, LOW, 335.5), two(i => at(box(5.6, TOP - LOW, 24, metal), x + i * 34.6, LOW, 347)), at(box(74, 12, 24, metal), x, LOW - 12, 347), many(box(50, 1.4, 1.4), [0, 1, 2, 3].map(i => [x, LOW + 4 + i * 6, 340]), { tone: .1 }),
    [TOP - 354, LOW + 354].map(y => group(at(box(34, 92, 20, dark), s * 232, y - 46, 340), at(lying(cyl(12, 12, 8, metal, 24)), s * 232, y + 18, 350), many(box(5, 5, 6), [0, 1, 2].map(i => [s * 232, y - 34 + i * 14, 352]), { tone: .95 }), tube([[s * 215, y, 340], [s * 208, y, 340], [s * 202, y, 340]], 4, black, 8, 10)))); };
  const rows = []; for (let i = 0; i < 7; i++) rows.push([-66 + i * 22, 760, 330]);
  const columns = group(two(col), at(box(430, 54, 60, { tone: .4 }), 0, 104, 330), screws([[-200, 135], [-70, 135], [70, 135], [200, 135]], 361), at(box(248, 740, 5, { tone: .5, accent: 2 }), 0, 300, 338), two(s => at(box(6, 740, 16, metal), s * 124, 300, 338)), at(box(190, 210, 2, { tone: .15 }), 0, 750, 341), many(box(12, 190, 6), rows, { tone: .8, accent: 1 }).translateZ(14), at(box(60, 22, 3, black), 0, 1000, 341));

  // Transport plate with the motors behind it.
  const motor = (r, l) => group(lying(cyl(r, r, l, dark, 40)), at(lying(washer(r + 2, r * .5, 6, metal, 40)), 0, 0, l), at(lying(washer(r + 2, r * .5, 6, metal, 40)), 0, 0, -6), many(box(3, r * .5, l * .7).geometry.translate(0, r - r * .35, l / 2), [[0, 0, 0]], { tone: .5 }));
  const bores = [...two(s => disc(s * RX, RY, 24, 28)), ...two(s => [disc(s * OUT.x, OUT.y, 6), disc(s * 151, 1255, 6), disc(s * 122, 1287, 6), disc(s * PRO.x, PRO.y, 6), disc(s * 88, 1254, 6)]).flat()];
  const clutch = s => at(group(lying(cyl(20, 20, 175, metal, 24)), [0, 34, 72, 110].map((z, i) => at(lying(washer(i & 1 ? 86 : 96, 20, i & 1 ? 24 : 16, i & 1 ? { tone: .35 } : metal, 56)), 0, 0, z)), many(cyl(4, 4, 4, {}, 10).geometry.rotateX(P / 2), Array.from({ length: 6 }, (_, i) => [Math.cos(i * P / 3) * 70, Math.sin(i * P / 3) * 70, 126]), { tone: .1 })), s * RX, RY, 125);
  const deck = group(sheet([...sq(-340, 1090, 340, 1594)], 12, 305, black, bores), two(s => at(box(24, 504, 40, gray), s * 326, 1090, 285)), at(box(628, 20, 40, gray), 0, 1572, 285), two(clutch), two(s => at(motor(42, 100), s * 151, 1255, 196)), at(motor(46, 90), 0, 1352, 180), at(motor(34, 70), 0, 1200, 205), sheet([[-20, 1420], [20, 1420], [14, 1470], [20, 1520], [-20, 1520], [-14, 1470]], 8, 317, { tone: .4 }), screws([[-326, 1110], [326, 1110], [-326, 1574], [326, 1574]], 318, 6));

  // Two vacuum pumps, one on the other, with the hose to the columns.
  const pump = group(revolve([[0, 0], [104, 0], [104, 24], [92, 34], [92, 300], [100, 306], [100, 330], [60, 344], [0, 344]], {}, { tone: .2 }, 56), many(washer(95, 91, 5, {}, 56).geometry, Array.from({ length: 9 }, (_, i) => [0, 56 + i * 26, 0]), { tone: .42 }), at(cyl(30, 30, 20, metal, 32), 0, 344, 0), many(cyl(5, 5, 8, {}, 8), Array.from({ length: 8 }, (_, i) => [Math.cos(i * P / 4) * 97, 24, Math.sin(i * P / 4) * 97]), { tone: .8 }));
  const pumps = group(at(pump, 0, 0, 0), at(pump.clone(), 0, 394, 0), at(box(230, 14, 230, metal), 0, 376, 0), at(box(230, 14, 230, metal), 0, -14, 0), many(box(12, 376, 12), [[-105, 0, -105], [105, 0, -105], [-105, 0, 105], [105, 0, 105]], metal),
    tube([[0, 758, 0], [0, 790, 0], [30, 815, 30], [80, 780, 100], [96, 600, 122], [96, 300, 124], [96, 70, 124], [94, 34, 130], [74, 16, 144], [40, 12, 162]], 24, { tone: .12 }, 90, 16), many(washer(25.6, 23, 6, {}, 24), Array.from({ length: 16 }, (_, i) => [96, 90 + i * 32, 123]), { tone: .3 }));

  // Rear logic panel: a gate with ten rows of small circuit cards.
  const cards = [], socket = []; for (let r = 0; r < 10; r++) { socket.push([0, 40 + r * 86, -6]); for (let c = 0; c < 26; c++) if ((r * 7 + c * 5) % 23) cards.push([-212 + c * 17, 48 + r * 86, 34]); }
  const logic = group(two(s => at(box(22, 930, 60, gray), s * 246, 0, 0)), two(s => at(box(514, 22, 60, gray), 0, s > 0 ? 908 : 0, 0)), at(box(470, 886, 4, { tone: .3 }), 0, 22, -26), many(box(462, 14, 30), socket, { tone: .2 }), many(box(3, 60, 62), cards, { tone: .72 }), many(box(5, 5, 40), cards.filter((_, i) => i % 2).map(([x, y]) => [x + 3, y + 28, 36]), { tone: .1, eachId: false }), two(s => at(box(95, 30, 24, metal), 300, s > 0 ? 800 : 100, -32)), many(cyl(46, 46, 26, {}, 32), [[-110, -26, 0], [110, -26, 0]], dark),
    tube([[-200, 4, 34], [-200, -40, 40], [-150, -70, 40], [-60, -40, 40], [-60, 4, 34]], 9, { tone: .15 }, 40, 10));

  // Cabinet: welded frame, covers at the left and at the back, control panel, power supplies and motor control box.
  const post = [[-W + 32, 78, -D + 32], [W - 32, 78, -D + 32], [-W + 32, 78, D - 40], [W - 32, 78, D - 40]], psu = y => group(at(box(240, 150, 250, { tone: .7 }), 0, y, 0), at(box(210, 128, 3, dark), 0, y + 11, 126), many(cyl(17, 17, 44, {}, 20).geometry.rotateX(P / 2), [-72, -24, 24, 72].map(x => [x, y + 98, 148]), { tone: .9 }), many(box(12, 26, 8), Array.from({ length: 9 }, (_, i) => [-80 + i * 20, y + 24, 131]), { tone: .95 }));
  const cabinet = group(many(box(40, H - 100, 40), post, gray), at(box(2 * W, 44, 2 * D - 20, gray), 0, 60, -10), at(box(2 * W, 22, 2 * D, { tone: .85 }), 0, H - 22, 0), at(box(2 * W - 80, 24, 40, gray), 0, 1066, D - 120), two(s => at(box(30, 24, 700, gray), s * (W - 32), 1066, -10)),
    at(box(10, H - 100, 2 * D - 60, { tone: .8 }), -W + 5, 78, -10), at(box(2 * W - 80, H - 140, 8, { tone: .8 }), 0, 90, -D + 8), post.map(([x, , z]) => at(turn(cyl(28, 28, 24, black, 28), 0, 0, P / 2), x * .86 + 12, 28, z * .86)), many(box(44, 26, 44), post.map(([x, , z]) => [x * .86, 36, z * .86]), dark),
    at(box(2 * W, 107, 60, cream), 0, 1624, D - 34), at(box(330, 78, 3, black), 40, 1638, D), at(box(48, 56, 3, { tone: .9 }), -88, 1649, D + 3), at(box(5, 40, 1, black), -88, 1657, D + 5), many(box(29, 24, 4), Array.from({ length: 6 }, (_, i) => [-32 + i * 34, 1680, D + 3]), { tone: .97 }), at(box(29, 24, 5, { tone: .6, accent: 1 }), 104, 1680, D + 3), many(box(29, 22, 5), Array.from({ length: 6 }, (_, i) => [-32 + i * 34, 1648, D + 3]), { tone: .75 }),
    [104, 284, 464].map(y => at(psu(y), -200, 0, 110)), many(box(12, 510, 12), [[-326, 104, -8], [-74, 104, -8], [-326, 104, 228], [-74, 104, 228]], metal), at(box(480, 210, 166, { tone: .85 }), 0, 440, -337), many(box(16, 30, 8), Array.from({ length: 10 }, (_, i) => [-160 + i * 30, 530, -250]), dark));

  const cover = group(turn(extrude(sq(-D + 50, 90, D - 70, H - 30), 12, { tone: .88 }), 0, P / 2), at(box(8, 120, 20, metal), 9, 860, -330), many(box(3, 6, 6), [[0, 100, 340], [0, 100, -360], [0, 1700, 340], [0, 1700, -360]].map(([, y, z]) => [7, y, z]), dark));

  // Doors: a window above, and below two light panels with glass between them.
  const doors = group(sheet(sq(-W, 1108, W, 1620), 16, 0, { tone: .85 }, [sq(-W + 22, 1130, W - 22, 1604)]), at(box(400, 16, 22, { tone: .9 }), 20, 1604, 18), sheet(sq(-W, 92, W, 1102), 16, 0, cream, [sq(-206, 120, 206, 1072)]), sheet(sq(-206, 1072, 206, 1080), 3, 16, metal), at(box(130, 24, 4, black), 0, 1080, 18), at(box(34, 14, 2, { tone: .95 }), -36, 1085, 21), at(box(30, 14, 2, { tone: .8 }), 30, 1085, 21), two(s => at(box(8, 980, 6, metal), s * 210, 104, 18)), at(box(10, 90, 20, metal), W - 30, 640, 20));

  return assembly({ id: 'tapedrive', name: 'Magnetic tape drive', dims: [.737, 1.753, .864], parts: [
    part('Front doors', 'A window for the reels above, and a tall one for the vacuum columns below.', doors, [0, 0, D - 20], [0, 0, 1580]),
    part('Magnetic tape', 'One band from the left reel, through both columns and past the head, to the right reel.', tape, [0, 0, Z + F], [0, 0, 1040]),
    part('Reels', 'The left reel holds the tape with the data. The right one belongs to the machine.', reels, [0, RY, Z + F], [0, 0, 600], [0, 670, 600]),
    part('Capstans', 'Small rubber wheels that always turn. A roller presses the tape against one of them to start it.', capstans, [0, 0, F], [0, 0, 560], [0, 500, 560]),
    part('Read and write head', 'Writes seven tracks side by side on the tape and reads them again.', head, [0, 0, F], [0, 0, 560], [0, 250, 560]),
    part('Vacuum columns', 'Two tall, flat boxes. Air pressure holds a loose loop of tape in each one.', columns, [0, 0, F], [0, 0, 560]),
    part('Transport plate', 'Carries the reels and the head in front, and their motors and clutches behind.', deck, [0, 0, F], [0, 0, 220], [0, 960, 220]),
    part('Vacuum pumps', 'Two pumps that draw the air out of the lower end of the columns.', pumps, [150, 118, 170], [620, 0, 0]),
    part('Side cover', 'A steel sheet that closes the side. Technicians take it off to reach the machinery.', cover, [W - 6, 0, 0], [1000, 0, 0]),
    part('Logic panel', 'Rows of small cards with transistors that carry out the commands of the computer.', logic, [0, 700, -350], [0, 0, -1000]),
    part('Cabinet', 'A frame on wheels with the control panel at the top and the power supplies at the bottom.', cabinet, [0, 0, 0]),
  ] });
};
