// A passenger elevator with ropes, in millimeters: a cabin for 1000 kg or 13 persons (1600 wide, 1400 deep), a pit of 1200 and a headroom of 3580.
// The doors are at +z. y = 0 is the underside of the pit floor. The shaft is cut open at the front and on the right. Most of its height is left out: the pit of the lowest floor is directly under the headroom of the top floor.
// The sizes of the cabin, the pit and the headroom are published planning values. The other places are typical. Ropes, safety brake and governor are larger than real ones.
import { icons } from './icons.js';
import { rect, plan } from './plan.js';
export const meta = {
  id: 'elevator', name: 'Elevator', tier: '2010s',
  caption: 'The motor of an elevator does not lift the whole cabin, because a counterweight on the same ropes carries most of it. If the cabin goes too fast, a brake under its floor grips the rails. That brake works without electricity, and even when the ropes break. The drawing leaves out most of the shaft.',
  source: ['https://adsimulo.com/elevator-shaft-dimensions/', 'https://jafita.com/passenger-elevator-sizes-capacity/', 'https://smrlift.com/en/anatomy-of-an-elevator/', 'https://jafita.com/how-elevator-safety-components-work/', 'https://www.explainthatstuff.com/how-elevators-work.html'],
  view: { height: 9.4, radius: 8, target: [0, 2.3, 0] },
};
export default k => {
  const { KIND, at, box, cyl, many, slab, bar, turn, tube, extrude, washer, helix, assembly } = k, { flat, part } = plan(k), group = (...c) => k.group(...c.flat(3)), P = Math.PI, both = [-1, 1];
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), g = (w, h, d) => box(w, h, d);
  /** A cylinder that lies along x, with its left end at x = 0. */
  const lay = (r, l, hint, seg = 40) => { const m = cyl(r, r, l, hint, seg); m.geometry.rotateZ(-P / 2); return m; };
  const steel = { tone: .5 }, dark = { tone: .3 }, trim = { tone: .14 }, paint = { tone: .84 };
  const FLOOR = 1300, TOP = 4880, LEFT = -1050, BACK = -1010, CW = -860, SHEAVE = [4500, -240, 240], IDLER = [4360, -740, 120];

  // The shaft: two walls, the floor of the pit and a piece of the landing.
  const shaft = group(b(2200, 100, 2000, -50, 0, -110, { tone: .7 }), b(100, TOP - 100, 2000, LEFT - 50, 100, -110, { tone: .9 }), b(2100, TOP - 100, 100, 0, 100, BACK - 50, { tone: .9 }), b(1700, 160, 380, -300, FLOOR - 160, 1080, { tone: .7 }));
  // Rails with the section of a T. The brackets hold them on the walls.
  const tee = s => [[-10, 50], [10, 50], [10, 15], [90, 15], [90, -15], [10, -15], [10, -50], [-10, -50]].map(([x, z]) => [s * -x, z]);
  const rail = (x, z, s, scale = 1) => at(flat(tee(s).map(p => p.map(q => q * scale)), TOP - 260, steel), x, 100, z);
  const rails = group(both.map(s => [rail(s * 980, 0, s), rail(s * 640, CW, s, .7)]), many(g(60, 60, 160), each(4, i => [LEFT + 30, 500 + i * 1150, 0]), trim), both.map(s => many(g(120, 50, 100), each(4, i => [s * 660, 500 + i * 1150, BACK + 50]), trim)));

  // The machine on two beams: motor, grooved wheel and brake on one axle.
  const [SY, SZ, SR] = SHEAVE, [IY, IZ, IR] = IDLER;
  const motor = group(both.map(s => b(2080, 120, 90, 0, 4060, SZ - 100 + s * 190, trim)), b(560, 60, 470, 330, 4180, SZ - 100, dark), at(lay(250, 330, paint, 48), 210, SY, SZ), many(g(300, 30, 26), each(7, i => { const a = -P * .05 + i * P / 6.5; return [375, SY - 15 + Math.sin(a) * 255, SZ + Math.cos(a) * 255, 0]; }), trim), at(lay(44, 760, steel, 20), -130, SY, SZ), b(70, 330, 200, -170, 4180, SZ, dark), b(160, 130, 200, 380, SY + 215, SZ, trim));
  const spin = each(5, i => { const m = washer(SR + 16, SR - 40, 14, dark, 56); m.geometry.rotateZ(-P / 2); return at(m, -110 + i * 61, SY, SZ); });
  const sheave = group(at(lay(SR - 16, 250, steel, 56), -110, SY, SZ), spin, at(lay(IR, 240, steel, 36), -110, IY, IZ), at(lay(26, 420, dark, 16), -200, IY, IZ));
  const disc = group(at(lay(285, 36, steel, 56), 590, SY, SZ), both.map(s => [b(150, 210, 130, 608, SY - 105, SZ + s * 250, { accent: 2 }), at(lay(52, 90, dark, 20), 683, SY, SZ + s * 250)]));
  const line = x => { const arc = (y, z, r, a, c, n) => each(n + 1, i => { const t = a + (c - a) * i / n; return [x, y + Math.sin(t) * r, z + Math.cos(t) * r]; }); return [[x, 3780, 0], ...arc(SY, SZ, SR + 8, 0, P * .46, 12), ...arc(IY, IZ, IR + 8, P * .46, P, 10), [x, 3500, CW]]; };
  const ropes = group(each(4, i => tube(line(-79.5 + i * 61), 15, { kind: KIND.cut, tone: .2 }, 120, 8)), many(cyl(24, 24, 120, {}, 14), each(4, i => [-79.5 + i * 61, 3790, 0]), trim));

  // The cabin hangs in a frame. Its right wall is cut away.
  const user = icons.user(k); user.scale.setScalar(1000); user.traverse(m => { if (m.userData.kind === KIND.signal) Object.assign(m.userData, { kind: KIND.solid, tone: .5 }); });
  const cabin = group(
    b(1600, 120, 1400, 0, FLOOR - 120, 0, { tone: .62 }), b(40, 2200, 1400, -780, FLOOR, 0, paint), b(1560, 2200, 40, 20, FLOOR, -680, paint), both.map(s => b(350, 2200, 40, s * 625, FLOOR, 680, paint)), b(900, 100, 40, 0, FLOOR + 2100, 680, paint), b(40, 90, 1320, 780, FLOOR, 0, paint),
    b(1600, 60, 1400, 0, FLOOR + 2200, 0, paint), b(420, 40, 420, -380, FLOOR + 2260, 300, trim), b(900, 20, 500, 0, FLOOR + 2178, 0, { kind: KIND.glass }),
    at(slab(1180, 1050, 14, 20, { kind: KIND.glass }), 60, FLOOR + 950, -652), bar([-620, FLOOR + 900, -610], [760, FLOOR + 900, -610], 24, steel, 12), at(user, 120, FLOOR, -60));
  const frame = group(both.map(s => [b(60, 2760, 170, s * 838, 1040, 0, steel), many(g(1620, 130, 50), [[0, 1040, s * 60], [0, 3650, s * 60]], steel), many(g(110, 130, 120), [[s * 910, 3810, 0], [s * 910, 1190, 0]], dark)]), b(420, 30, 260, 0, 3780, 0, trim));
  // The brake under the floor: two blocks with a slot for the rail. The wedges slide up and bite into the rail.
  const jaw = s => flat([[-120, -150], [130, -150], [130, -62], [-20, -62], [-20, 62], [130, 62], [130, 150], [-120, 150]].map(([x, z]) => [s * x, z]), 320, { accent: 3 });
  const wedge = (s, q) => { const m = extrude([[0, 0], [44 * q, 0], [18 * q, 300], [0, 300]], 130, { kind: KIND.cut, tone: .2 }); m.geometry.rotateY(-P / 2); return at(m, s * 975, 690, q * 18); };
  const gear = group(both.map(s => [at(jaw(s), s * 900, 710, 0), both.map(q => wedge(s, q))]), bar([-790, 870, 0], [790, 870, 0], 26, steel, 12), b(60, 60, 110, 950, 850, 200, dark));

  const gov = [4470, 370, 170];
  const loop = [[950, gov[0], gov[1] - gov[2]], ...each(13, i => [950, gov[0] + Math.sin(i * P / 12) * gov[2], gov[1] - Math.cos(i * P / 12) * gov[2]]), [950, 420, gov[1] + gov[2]], ...each(13, i => [950, 420 - Math.sin(i * P / 12) * gov[2], gov[1] + Math.cos(i * P / 12) * gov[2]])];
  const wheelAt = (y, hint) => { const rim = washer(gov[2] - 6, gov[2] - 38, 40, hint, 48); rim.geometry.rotateZ(-P / 2); return group(at(rim, 930, y, gov[1]), b(26, 2 * gov[2] - 60, 30, 950, y - gov[2] + 30, gov[1], hint), b(26, 30, 2 * gov[2] - 60, 950, y - 15, gov[1], hint)); };
  const governor = group(wheelAt(gov[0], { accent: 1 }), both.map(s => at(slab(46, 120, 46, 14, { kind: KIND.screen }), 985, gov[0] + s * 66 - 60, gov[1] + s * 56)), wheelAt(420, { accent: 1 }), tube([...loop, [950, gov[0], gov[1] - gov[2]]], 12, { kind: KIND.cut, tone: .2 }, 160, 8), b(50, 420, 60, 905, 4060, gov[1], trim), b(90, 50, 600, 905, 4060, gov[1] - 220, trim), b(120, 90, 200, 950, 130, gov[1], dark), b(40, 190, 40, 905, 220, gov[1], dark));

  const weight = group(both.map(s => [b(60, 2000, 130, s * 530, 1480, CW, steel), many(g(70, 90, 90), [[s * 570, 1500, CW], [s * 570, 3350, CW]], dark)]), b(1120, 90, 130, 0, 1440, CW, steel), b(1120, 90, 130, 0, 3410, CW, steel), many(g(990, 172, 110), each(9, i => [0, 1536 + i * 182, CW]), { tone: .24 }));
  const buffer = (x, z, h) => [b(240, 30, 240, x, 100, z, dark), at(cyl(66, 66, h * .55, paint, 28), x, 130, z), at(cyl(40, 40, h * .45, steel, 20), x, 130 + h * .55, z), at(cyl(86, 86, 36, { accent: 2 }, 28), x, 130 + h, z)];
  const buffers = group(both.map(s => buffer(s * 380, 0, 560)), buffer(0, CW, 720));

  // The doors. They slide apart from the middle. The doors of the cabin pull those of the landing along.
  const leaves = (z, hint) => both.map(s => b(448, 2100, 32, s * 676, FLOOR, z, hint));
  const doors = group(leaves(742, { tone: .7 }), b(1560, 190, 60, 0, FLOOR + 2130, 735, trim), both.map(s => { const w = cyl(52, 52, 36, steel, 28); w.geometry.rotateX(P / 2); return at(w, s * 640, FLOOR + 2225, 768); }), many(g(1280, 12, 24), [[0, FLOOR + 2270, 786], [0, FLOOR + 2168, 786]], dark), b(220, 130, 110, -380, FLOOR + 2325, 745, { accent: 2 }), b(1700, 40, 90, 0, FLOOR - 40, 745, steel));
  const curtain = group(both.map(s => b(44, 2060, 36, s * 428, FLOOR + 20, 742, { kind: KIND.screen })), each(7, i => bar([-404, FLOOR + 170 + i * 280, 742], [404, FLOOR + 170 + i * 280, 742], 9, { accent: 3 }, 8)));
  const landing = group(leaves(842, { tone: .84 }), both.map(s => b(60, 2160, 110, s * 480, FLOOR, 890, trim)), b(1020, 90, 110, 0, FLOOR + 2100, 890, trim), b(1840, 170, 60, 0, FLOOR + 2110, 815, steel), b(190, 110, 70, 0, FLOOR + 2290, 815, { accent: 3 }), b(1840, 40, 90, 0, FLOOR - 40, 845, steel), b(300, 130, 30, 0, FLOOR + 2205, 930, { kind: KIND.screen }));

  const knob = (r, h, hint) => lay(r, h, hint, 20), px = -758;
  const panel = group(b(26, 1250, 270, px, FLOOR + 640, 150, steel), b(20, 220, 200, px + 14, FLOOR + 1620, 150, { kind: KIND.screen }), many(knob(32, 30), each(10, i => [px + 8, FLOOR + 950 + Math.floor(i / 2) * 120, 150 + (i % 2 ? -58 : 58)]), { kind: KIND.glass }), at(knob(38, 34, { accent: 3 }), px + 8, FLOOR + 790, 150));
  const controller = group(at(slab(520, 1900, 300, 16, paint), -790, FLOOR, 1090), b(440, 1500, 14, -790, FLOOR + 260, 1242, { kind: KIND.screen }), many(g(160, 200, 40), each(6, i => [-900 + (i % 2) * 210, FLOOR + 320 + Math.floor(i / 2) * 270, 1262]), { tone: .7 }), b(380, 330, 50, -790, FLOOR + 1240, 1262, { accent: 1 }));
  // The flat cable hangs in a loop between the wall and the cabin.
  const cz = [-960, -600], r = (cz[1] - cz[0]) / 2, mid = (cz[0] + cz[1]) / 2, path = [[cz[0], 2700], ...each(13, i => [mid - Math.cos(i * P / 12) * r, 520 - Math.sin(i * P / 12) * r]), [cz[1], 1180]];
  const side = w => path.map(([z, y], i) => { const [p, q] = [path[Math.max(0, i - 1)], path[Math.min(path.length - 1, i + 1)]], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(z - (q[1] - p[1]) / l * w), y + (q[0] - p[0]) / l * w]; });
  const band = extrude([...side(11), ...side(-11).reverse()], 130, dark); band.geometry.rotateY(P / 2);
  const cable = group(at(band, 850, 0, 0), b(220, 300, 60, 850, 2640, BACK + 30, trim));

  return assembly({ id: 'elevator', name: 'Elevator', dims: [2.2, 4.88, 2.27], parts: [
    part('Shaft', 'pit 1.2 m deep', shaft, [0, 0, 0]),
    part('Guide rails', 'steel, T-shaped', rails, [0, 0, 0]),
    part('Motor', 'no gears', motor, [0, 0, 0], [2200, 600, 0]),
    part('Grooved wheel', 'moves the ropes', sheave, [0, 0, 0], [1200, 600, 0]),
    part('Holding brake', 'springs close it', disc, [0, 0, 0], [3200, 600, 0]),
    part('Ropes', 'steel, 4 of them', ropes, [0, 0, 0], [0, 350, 0]),
    part('Counterweight', 'heavier than the cabin', weight, [0, 0, 0], [3200, 0, 0]),
    part('Cabin frame', 'hangs on the ropes', frame, [0, 0, 0], [0, 0, 2000]),
    part('Cabin', '1000 kg, 13 persons', cabin, [0, 0, 0], [0, 0, 3600]),
    { ...part('Button panel', 'with a help button', panel, [0, 0, 0], [0, 0, 900], [200, 1900, 900]), on: 'Cabin' },
    part('Light curtain', 'infrared beams', curtain, [0, 0, 0], [0, 0, 4300]),
    part('Cabin doors', 'with the door motor', doors, [0, 0, 0], [0, 0, 4900]),
    part('Landing door', 'with a lock', landing, [0, 0, 0], [0, 0, 5900]),
    { ...part('Safety brake', 'grips the rails', gear, [0, 0, 0], [0, -450, 0], [2300, -450, 900]), on: 'Cabin frame' },
    part('Speed governor', 'trips at 115 percent', governor, [0, 0, 0], [1500, 0, 600]),
    part('Buffers', 'for the last meter', buffers, [0, 0, 0], [3800, 0, 300]),
    part('Hanging cable', 'power and signals', cable, [0, 0, 0], [1250, 0, 0]),
    part('Controller', 'decides and regulates', controller, [0, 0, 0], [-1300, 0, 900]),
  ] });
};
