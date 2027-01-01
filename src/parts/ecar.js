// An electric family car in millimeters, after the Volkswagen ID.4 of 2021 with rear drive: 4584 long, 1852 wide, 1636 high, 2766 between the axles.
// x: length, with the front at +x. y = 0 is the road. The outside is one smooth surface, cut into sheets, so that doors, windows and body fit together. The places inside are typical.
import { rect, plan } from './plan.js';
export const meta = {
  id: 'ecar', name: 'Electric car', tier: '2020s',
  caption: 'The battery of this electric car lies flat under the floor, and the motor sits at the rear axle. The motor drives the car and also does most of the braking. The model follows the Volkswagen ID.4 of 2021.',
  source: ['https://www.volkswagen-newsroom.com/en/press-releases/well-balanced-and-sporty-at-the-same-time-the-new-id4-chassis-6618', 'https://www.volkswagen-newsroom.com/en/press-releases/the-new-volkswagen-id4-world-premiere-of-the-fully-electrically-driven-suv-6446', 'https://www.volkswagen-group.com/en/press-releases/in-brief-more-than-200-horses-in-a-sports-bag-the-electric-drive-in-the-volkswagen-id3-16799'],
  view: { height: 9.4, radius: 8, target: [0, 2.15, 0] },
};
export default k => {
  const { T, KIND, mesh, at, box, cyl, ball, many, slab, bar, turn, tube, extrude, revolve, ring, washer, assembly } = k, { flat, part } = plan(k), group = (...c) => k.group(...c.flat(3)), P = Math.PI, both = [-1, 1];
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), g = (w, h, d) => box(w, h, d), mix = (a, c, t) => a + (c - a) * t;
  /** A cylinder that lies across the car, its middle at z = 0. */
  const lay = (r, l, hint, seg = 40) => { const m = cyl(r, r, l, hint, seg); m.geometry.translate(0, -l / 2, 0).rotateX(P / 2); return m; };
  const AX = 1383, R = 370, ARCH = 418, END = 1795, paint = { tone: .84 }, dark = { kind: KIND.screen }, trim = { tone: .14 };
  /** A curve through points [x, y], read at x. */
  const read = (pts, x) => { let i = pts.findIndex(p => p[0] >= x); if (i < 1) i = i < 0 ? pts.length - 1 : 1; const [a, c] = [pts[i - 1], pts[i]], t = Math.min(1, Math.max(0, (x - a[0]) / (c[0] - a[0]))); return mix(a[1], c[1], t * t * (3 - 2 * t)); };
  /** A sheet of metal or glass: a grid of points f(u, v) with a thickness. Its outer side looks away from the middle of the car. */
  function sheet(f, nu, nv, hint, thick = 24, lift = 0) {
    const at3 = (i, j) => f(i / nu, j / nv), e = 1e-3, grid = [], pos = [], nor = [];
    const normal = (u, v) => { const A = f(Math.min(1, u + e), v), B = f(Math.max(0, u - e), v), C = f(u, Math.min(1, v + e)), D = f(u, Math.max(0, v - e)), p = A.map((q, i) => q - B[i]), q = C.map((w, i) => w - D[i]), n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], l = Math.hypot(...n) || 1; return n.map(w => w / l); };
    const m = f(.5, .5), nm = normal(.5, .5), s = nm[0] * m[0] * .45 + nm[1] * (m[1] - 700) + nm[2] * m[2] < 0 ? -1 : 1;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = at3(i, j), n = normal(Math.min(.995, Math.max(.005, i / nu)), Math.min(.995, Math.max(.005, j / nv))).map(w => w * s); grid.push({ o: p.map((w, q) => w + n[q] * lift), i: p.map((w, q) => w + n[q] * (lift - thick)), n }); }
    const G = (i, j) => grid[i * (nv + 1) + j], put = (pts, ns) => { const [a, c, d] = pts, n = [(c[1] - a[1]) * (d[2] - a[2]) - (c[2] - a[2]) * (d[1] - a[1]), (c[2] - a[2]) * (d[0] - a[0]) - (c[0] - a[0]) * (d[2] - a[2]), (c[0] - a[0]) * (d[1] - a[1]) - (c[1] - a[1]) * (d[0] - a[0])], way = n[0] * ns[0][0] + n[1] * ns[0][1] + n[2] * ns[0][2] < 0; for (const q of way ? [0, 2, 1] : [0, 1, 2]) { pos.push(...pts[q]); nor.push(...ns[q]); } };
    const quad = (a, c, d, h, ns) => { put([a, c, d], [ns[0], ns[1], ns[2]]); put([a, d, h], [ns[0], ns[2], ns[3]]); };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = [G(i, j), G(i + 1, j), G(i + 1, j + 1), G(i, j + 1)], n = q.map(w => w.n); quad(...q.map(w => w.o), n); quad(...q.map(w => w.i), n.map(w => w.map(r => -r))); }
    const rim = (A, B, far) => { const out = A.o.map((w, q) => w - far.o[q]), l = Math.hypot(...out) || 1, n = out.map(w => w / l); quad(A.o, B.o, B.i, A.i, [n, n, n, n]); };
    for (let i = 0; i < nu; i++) { rim(G(i, 0), G(i + 1, 0), G(i, 1)); rim(G(i, nv), G(i + 1, nv), G(i, nv - 1)); }
    for (let j = 0; j < nv; j++) { rim(G(0, j), G(0, j + 1), G(1, j)); rim(G(nu, j), G(nu, j + 1), G(nu - 1, j)); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return mesh(geo, hint);
  }
  // The side: half of the width at a place x and a height y. It is widest below the windows and leans inwards above them.
  const side = (x, y) => 926 * (1 - .02 * (Math.abs(x) / 1800) ** 6) - 26 * Math.max(0, (640 - y) / 400) ** 2 - (y > 860 ? 30 * Math.min(1, (y - 860) / 150) ** 2 : 0) - Math.max(0, y - 1010) * .5;
  const belt = x => 1010 + Math.max(0, 900 - x) * .018, arch = (x, c) => (Math.abs(x - c) < ARCH ? R + Math.sqrt(ARCH ** 2 - (x - c) ** 2) : 0), low = (x, y) => Math.max(y, arch(x, AX), arch(x, -AX));
  /** A sheet of the side between two heights. s: 1 = right, -1 = left. */
  const flank = (x0, x1, lo, hi, s, hint, thick, lift, nu = 20, nv = 10) => sheet((u, v) => { const x = mix(x0, x1, u), y = mix(lo(x), Math.max(lo(x) + 1, hi(x)), v); return [x, y, s * side(x, y)]; }, nu, nv, hint, thick, lift);
  // Both ends: a round corner from one side to the other. a runs from -1 to 1 across the car.
  const pow = v => Math.sign(v) * Math.abs(v) ** .62, across = a => pow(Math.sin(a * P / 2)), ahead = a => pow(Math.cos(a * P / 2));
  const nose = [[250, 2130], [420, 2215], [560, 2233], [720, 2225], [860, 2195]], tail = [[250, -2180], [420, -2315], [620, -2351], [880, -2335], [1020, -2290], [1110, -2215]];
  const front = (a, y) => [mix(END, read(nose, y), ahead(a)), y, across(a) * side(END, y)], back = (a, y) => [mix(-END, read(tail, y), ahead(a)), y, across(a) * side(-END, y)];
  const lip = u => 1010 - 120 * u - 90 * u ** 5, hoodY = (u, a) => lip(u) + 60 * (1 - across(a) ** 2);
  const cowl = a => [1262 - 300 * across(a) ** 2, across(a) * 888], hood = (u, a) => { const [x, z] = cowl(a), f = front(a, hoodY(1, a)); return [mix(x, f[0], u), hoodY(u, a), mix(z, f[2], u)]; };
  const shield = (u, a) => [mix(1290, 350, u) - mix(300, 130, u) * a * a + 40 * Math.sin(P * u), mix(1066, 1556, u) + 26 * Math.sin(P * u) - 30 * a * a, a * mix(852, 606, u)];
  const pane = (u, a) => [mix(-2190, -1650, u) + mix(300, 190, u) * a * a - 24 * Math.sin(P * u), mix(1110, 1512, u) + 18 * Math.sin(P * u) - 30 * a * a, a * mix(760, 604, u)];
  const roof = (u, a) => { const p = shield(1, a), q = pane(1, a); return [mix(p[0], q[0], u), mix(p[1], q[1], u) + 102 * 4 * u * (1 - u) * (1 - .1 * a * a), mix(p[2], q[2], u) + Math.sign(a) * Math.abs(a) * 24 * Math.sin(P * u)]; };
  const rail = s => [...each(9, i => shield(i / 8, s)), ...each(15, i => roof((i + 1) / 16, s)), ...each(9, i => pane(1 - i / 8, s))], edge = rail(1).map(p => [p[0], p[1]]).sort((p, q) => p[0] - q[0]);
  const over = x => { const i = Math.max(1, edge.findIndex(p => p[0] >= x)), [p, q] = [edge[i - 1], edge[i]]; return mix(p[1], q[1], (x - p[0]) / (q[0] - p[0] || 1)) - 34; };
  const MID = -130, DOOR = 952, HIND = -1120, sill = () => 325, glass = (x0, x1, s) => flank(x0, x1, x => belt(x) + 6, over, s, dark, 14, -12, 24, 6);
  /** The two doors of a side, with their windows. */
  const doors = s => [
    flank(MID + 5, DOOR, sill, belt, s, paint, 60), flank(HIND, MID - 5, x => low(x, 325), belt, s, paint, 60), glass(MID + 30, DOOR - 2, s), glass(HIND + 4, MID - 30, s),
    flank(MID - 30, MID + 30, belt, over, s, trim, 14, -8, 3, 6), [MID + 105, HIND + 150].map(x => b(190, 26, 10, x + 50, 905, s * (side(x, 918) + 3), trim)),
    flank(-960, DOOR, sill, () => 420, s, trim, 10, 6, 20, 3), at(ball(1, paint, 20), 800, 1075, s * 955), b(40, 40, 90, 800, 1030, s * 890, trim)];
  const mirror = list => { for (const o of list.flat(2)) if (o.geometry?.type === 'SphereGeometry') o.scale.set(72, 62, 98); return list; };
  const windows = group(sheet((u, v) => shield(mix(0, 1, u), mix(-.99, .99, v)), 10, 20, dark, 14), sheet((u, v) => pane(mix(.08, .9, u), mix(-.92, .92, v)), 8, 16, dark, 14), sheet((u, v) => roof(mix(.14, .74, u), mix(-.84, .84, v)), 16, 14, dark, 14, 8));
  const shell = group(
    sheet((u, v) => hood(u, mix(-1, 1, v)), 14, 32, paint), sheet((u, v) => front(mix(-1, 1, u), mix(255, hoodY(1, mix(-1, 1, u)) - 6, v)), 40, 12, paint), sheet((u, v) => back(mix(-1, 1, u), mix(255, 1060, v)), 40, 12, paint),
    both.map(s => [flank(DOOR + 8, END, x => low(x, 325), x => lip(Math.max(0, (x - 962) / (END - 962))) - 4, s, paint, 24, 0, 30, 8), flank(-END, HIND - 8, x => low(x, 325), belt, s, paint, 24, 0, 30, 8), flank(-965, 965, () => 235, () => 318, s, trim, 90, 0, 16, 3), tube(rail(s), 40, paint, 90, 10),
      sheet((u, v) => { const y = mix(0, 1, u), p = pane(y, s), x = mix(-END, -1560, y), q = [x, mix(belt(x), over(x) + 10, y), s * side(x, mix(belt(x), over(x) + 10, y))]; return q.map((w, i) => mix(w, p[i], v)); }, 8, 6, paint), flank(-END + 60, HIND - 14, x => belt(x) + 6, x => Math.max(belt(x) + 8, Math.min(over(x), mix(belt(x), over(x), (x + END - 60) / 260))), s, dark, 14, 4, 16, 5)]),
    sheet((u, v) => { const a = mix(-1, 1, u), p = back(a, 1060), q = pane(.06, Math.sign(a) * Math.abs(across(a))); return p.map((w, i) => mix(w, q[i], v)); }, 32, 4, paint), sheet((u, v) => roof(u, mix(-1, 1, v)), 24, 16, paint),
    sheet((u, v) => front(mix(-.55, .55, u), mix(300, 455, v)), 20, 4, trim, 10, 5), both.map(s => [sheet((u, v) => front(s * mix(.34, .86, u), mix(690, 775 - 20 * u, v)), 14, 4, trim, 10, 5), sheet((u, v) => front(s * mix(.42, .7, u), mix(708, 752, v)), 8, 3, { kind: KIND.glass, tone: .95 }, 10, 12), sheet((u, v) => back(s * mix(.2, .92, u), mix(905, 985, v)), 16, 3, { accent: 3, tone: .5 }, 10, 5)]),
    sheet((u, v) => back(mix(-.6, .6, u), mix(300, 430, v)), 20, 4, trim, 10, 5), both.map(s => b(74, 34, 90, 968, 984, s * 850, trim)), both.map(s => flank(HIND - 60, HIND + 50, x => belt(x) - 30, over, s, trim, 14, -27, 3, 6)), both.map(s => bar([-130, 330, s * 850], [-130, 1500, s * 620], 34, { tone: .7 }, 8)), mirror(doors(-1)), at(lay(88, 6, { tone: .8 }, 28), -1600, 905, side(-1600, 905) + 3));
  const right = group(...mirror(doors(1)));
  // Inside
  const S = (w, hint) => extrude([[-250, 0], [210, 0], [255, 60], [250, 125], [190, 150], [-90, 120], [-190, 180], [-300, 610], [-350, 690], [-400, 680], [-395, 590], [-330, 250], [-300, 60]], w, hint), rest = { tone: .42 }, soft = { tone: .68 };
  const chair = (x, z) => at(group(S(420, soft), both.map(s => at(S(60, rest), 0, 8, s * 235)), at(turn(slab(90, 150, 260, 40, soft), 0, 0, .2), -395, 690, 0), b(420, 90, 380, 0, -90, 0, { tone: .2 })), x, 470, z);
  const seats = group(chair(170, -370), chair(170, 370), at(group(S(1180, soft), both.map(s => at(S(50, rest), 0, 6, s * 600)), [-390, 0, 390].map(z => at(turn(slab(80, 120, 240, 36, soft), 0, 0, .2), -395, 690, z)), many(g(440, 4, 12), [[20, 152, -200], [20, 152, 200]], rest), b(430, 60, 1180, 0, -60, 0, { tone: .2 })), -720, 470, 0));
  const dash = group(extrude([[-170, 0], [120, -40], [150, 90], [60, 200], [-90, 190], [-190, 120]], 1400, { tone: .55 }), at(extrude([[-172, 120], [-188, 122], [-92, 196], [-80, 196]], 1380, trim), 0, 4, 0), at(turn(slab(20, 190, 300, 8, dark), 0, 0, .22), -190, 150, 0), at(turn(slab(20, 90, 160, 8, dark), 0, 0, .22), -215, 120, -370), at(turn(ring(185, 17, trim, 40), 0, 0, P / 2 + .42), -330, 90, -370), bar([-150, 30, -370], [-330, 90, -370], 26, trim, 10), bar([-335, 92, -540], [-335, 92, -200], 14, trim, 6), at(turn(cyl(60, 60, 30, trim, 24), 0, 0, P / 2 + .42), -322, 84, -370), b(260, 24, 340, 10, 200, -370, { kind: KIND.glass, tone: .9 }));
  // The frame under the cabin
  const steel = { tone: .72 }, deep = { tone: .5 };
  const floor = group(at(flat(rect(1960, 1500, 50), 16, steel), 0, 356, 0), many(g(1900, 10, 40), [-560, -280, 280, 560].map(z => [0, 372, z]), deep), b(1940, 60, 130, 0, 372, 0, deep), both.map(s => b(1960, 100, 90, 0, 330, s * 790, deep)), b(70, 500, 1480, 1000, 372, 0, steel), b(60, 250, 1480, -985, 372, 0, steel),
    both.map(s => [b(1050, 110, 90, 1550, 470, s * 450, steel), b(1120, 110, 90, -1540, 500, s * 470, steel), at(cyl(110, 90, 60, deep, 28), AX, 800, s * 560), bar([AX, 800, s * 560], [1030, 790, s * 600], 34, steel, 8), bar([AX, 800, s * 560], [1700, 560, s * 460], 30, steel, 8)]), b(70, 130, 1260, 2090, 460, 0, deep), b(70, 130, 1260, -2130, 490, 0, deep));
  const pack = group(at(flat(rect(1820, 1450, 60), 118, { tone: .6, accent: 1 }), 0, 0, 0), at(flat(rect(1780, 1410, 50), 22, { tone: .8 }), 0, 118, 0), many(g(190, 10, 560), each(6, i => 600 - i * 238).flatMap(x => both.map(s => [x, 140, s * 340])), { tone: .88 }), b(170, 20, 1000, -790, 140, 0, { tone: .5 }), many(g(60, 50, 90), [[-930, 50, -130], [-930, 50, 130]], { tone: .45, accent: 2 }));
  // Axles. The left wheels stay on them, so the brakes on the right can be seen.
  const rubber = { tone: .1 }, alloy = { tone: .86 };
  const hoop = (W, pts, hint, seg) => { const m = revolve(pts, {}, hint, seg); m.geometry.translate(0, -W / 2, 0).rotateX(P / 2); return m; };
  /** A wheel with its outer side at s: 1 = right, -1 = left. W: the width of the tire. */
  const wheel = (s, W) => group(hoop(W, [[246, 0], [330, 0], [362, 16], [R, 50], [R, W - 50], [362, W - 16], [330, W], [246, W]], rubber, 56), hoop(W, [[226, 20], [248, 20], [248, W - 20], [226, W - 20]], { tone: .6 }, 48), at(lay(228, 8, rubber, 48), 0, 0, s * 40), each(5, i => at(turn(extrude([[-46, 40], [46, 40], [78, 222], [-78, 222]], 26, alloy), 0, 0, i * 2 * P / 5), 0, 0, s * 82)), at(lay(66, 30, alloy, 28), 0, 0, s * 82));
  const ZW = 786, wheels = group(both.map(s => at(wheel(1, s > 0 ? 235 : 255), s * AX, 0, 0)));
  const spring = (x, y0, y1, z, r) => tube(each(41, i => [x + r * Math.cos(i * .9), mix(y0, y1, i / 40), z + r * Math.sin(i * .9)]), 9, { tone: .5, accent: 1 }, 160, 6);
  const fore = group(both.map(s => [at(lay(179, 24, { tone: .8 }, 48), 0, 0, s * 700), at(lay(90, 70, { tone: .6 }, 32), 0, 0, s * 700), b(90, 190, 90, -150, -70, s * 700, { tone: .5, accent: 2 }), bar([0, 0, s * 650], [0, 200, s * 590], 32, { tone: .4 }, 12), bar([0, 200, s * 590], [0, 470, s * 560], 16, { tone: .8 }, 10), spring(0, 200, 430, s * 572, 74), bar([0, -110, s * 650], [-190, -120, s * 330], 24, deep, 8), bar([0, -110, s * 650], [110, -120, s * 330], 24, deep, 8), bar([190, -20, s * 380], [150, -20, s * 660], 13, { tone: .7 }, 8)]),
    at(lay(34, 760, { tone: .75 }, 18), 190, -20, 0), b(420, 50, 640, -40, -150, 0, deep), at(wheel(-1, 235), 0, 0, -ZW));
  const aft = group(both.map(s => [at(lay(150, 74, { tone: .6 }), 0, 0, s * 700), at(lay(76, 12, { tone: .85 }, 28), 0, 0, s * 744), many(lay(10, 10, {}, 8), each(5, i => [56 * Math.sin(i * 2 * P / 5), 56 * Math.cos(i * 2 * P / 5), s * 748]), { tone: .2 }), bar([0, 110, s * 660], [-90, 130, s * 330], 20, deep, 8), bar([40, 100, s * 660], [170, 130, s * 330], 20, deep, 8), bar([0, -100, s * 660], [-120, -110, s * 300], 24, deep, 8), bar([40, -100, s * 660], [180, -110, s * 300], 24, deep, 8), spring(-90, -70, 210, s * 500, 62), bar([110, -60, s * 620], [80, 330, s * 560], 20, { tone: .8 }, 10)]),
    many(g(70, 60, 680), [[-170, -150, 0], [230, -150, 0]], deep), many(g(470, 60, 70), both.map(s => [30, -150, s * 320]), deep), at(wheel(-1, 255), 0, 0, -ZW));
  // Drive, at the rear axle and a little before it
  const motor = group(at(lay(140, 300, { tone: .62, accent: 2 }), 130, 30, -110), many(washer(146, 136, 8, {}, 40).geometry.rotateX(P / 2), each(7, i => [130, 30, -230 + i * 40]), { tone: .8 }), at(lay(150, 24, { tone: .8 }), 130, 30, -268), at(extrude([[-150, -110], [40, -130], [260, -60], [285, 60], [210, 165], [60, 165], [-120, 110], [-175, 0]], 150, { tone: .82 }), 0, 0, 122), many(lay(12, 166, {}, 8), [[-140, 30, 122], [-60, 120, 122], [60, 148, 122], [235, 90, 122], [245, -40, 122], [20, -110, 122]], { tone: .3 }), at(lay(62, 190, { tone: .6 }), 0, 0, 130), both.map(s => [bar([0, 0, s * 60], [0, 0, s * 640], 17, { tone: .75 }, 12), at(lay(46, 70, trim, 20), 0, 0, s * 300), at(lay(46, 70, trim, 20), 0, 0, s * 590)]));
  const inverter = group(at(flat(rect(400, 330, 30), 90, { tone: .8 }), 0, 0, 0), many(g(330, 10, 10), each(9, i => [0, 90, (i - 4) * 32]), { tone: .9 }), many(g(50, 44, 50), [-70, 0, 70].map(z => [214, 24, z]), { tone: .45, accent: 2 }), many(g(40, 40, 60), [[-215, 24, -80], [-215, 24, 40]], trim));
  const zs = side(-1600, 905) - 12, plug = group(at(lay(84, 34, { tone: .85 }, 32), 0, 305, zs - 17), at(lay(62, 6, trim, 28), 0, 328, zs + 3), many(lay(15, 6, {}, 14), [[-24, 272, zs + 4], [24, 272, zs + 4]], { tone: .8, accent: 2 }), many(lay(8, 6, {}, 10), each(6, i => [22 * Math.sin(i * P / 3), 342 + 22 * Math.cos(i * P / 3), zs + 4]), { tone: .8 }),
    tube([[0, 300, zs - 30], [0, 290, zs - 170], [-30, 160, zs - 260], [-30, 70, 330], [-30, 60, 190]], 17, { tone: .55, accent: 2 }, 60, 10), at(flat(rect(330, 360, 24), 110, { tone: .74 }), -30, 0, 20), many(g(270, 8, 10), each(9, i => [-30, 110, 20 + (i - 4) * 34]), { tone: .88 }));
  // Front
  const pipe = (...p) => tube(p, 12, { tone: .6, accent: 3 }, 70, 8);
  const pump = group(at(lay(75, 210, { tone: .7 }, 32), 20, 90, -230), at(lay(82, 20, { tone: .85 }, 32), 20, 90, -130), at(cyl(56, 56, 260, { tone: .8 }, 28), 230, 0, 210), at(ball(56, { tone: .8 }, 24), 230, 260, 210), b(150, 90, 260, 10, 60, 90, { tone: .55, accent: 3 }), many(cyl(20, 20, 60, {}, 14), [[10, 150, 0], [10, 150, 60], [10, 150, 120], [10, 150, 180]], { tone: .25 }),
    b(44, 330, 860, 540, -150, 0, { tone: .9 }), many(g(6, 310, 12), each(27, i => [564, -140, (i - 13) * 31]), { tone: .45 }), both.map(s => b(60, 350, 30, 540, -160, s * 445, deep)),
    pipe([20, 165, -200], [60, 240, -100], [20, 200, 20], [10, 120, 60]), pipe([85, 100, 130], [200, 130, 60], [380, 120, -200], [520, 150, -330]), pipe([85, 90, 190], [150, 60, 280], [400, 20, 330], [520, 20, 330]), pipe([230, 310, 210], [140, 330, 180], [60, 260, 190], [30, 150, 200]));
  const small = group(b(245, 165, 175, 0, 0, 0, { tone: .26 }), b(249, 24, 179, 0, 160, 0, { tone: .6 }), many(cyl(11, 10, 20, {}, 14), both.map(s => [s * 88, 184, 50]), { tone: .8, accent: 3 }), b(251, 70, 120, 0, 50, 2, { tone: .9 }));
  const radar = group(b(30, 110, 130, 0, 0, 0, { tone: .4 }), b(16, 130, 150, 22, -10, 0, { tone: .12 }), b(26, 34, 50, -26, 38, 0, { tone: .6, accent: 2 }));
  const horn = group(turn(at(revolve([[0, 0], [34, 0], [40, 40], [86, 100], [92, 100], [92, 112], [78, 112], [30, 52], [0, 52]], {}, { tone: .3 }, 32), 0, 0, 0), 0, 0, -P / 2), at(turn(cyl(44, 44, 50, { tone: .6 }, 24), 0, 0, -P / 2), -44, 0, 0), at(turn(ball(28, { tone: .8 }, 16), 0, 0, 0), 66, 0, 0));
  const UP = 3450, DOWN = -1150;
  return assembly({ id: 'ecar', name: 'Electric car', dims: [4.584, 1.636, 1.852], parts: [
    { ...part('Windows', 'Windshield, glass roof and rear window. The side windows are in the doors.', windows, [0, 0, 0], [0, 650, 0]), on: 'Body' },
    part('Body', 'The shell carries the roof, the hood, the lights and the fenders. The left doors stay on it here.', shell, [0, 0, 0], [0, UP, 0]),
    { ...part('Doors', 'The two doors on the right, with their windows and the mirror.', right, [0, 0, 0], [0, 0, 900]), on: 'Body' },
    part('Seats', 'Two seats in front and a bench for three behind.', seats, [0, 0, 0], [0, 760, 0]),
    part('Dashboard', 'A small screen for the driver, a large one in the middle, and a strip of light under the windshield.', dash, [860, 800, 0], [0, 900, 0]),
    part('Floor', 'The steel floor and its beams. In most cars they are welded to the body; here they come off.', floor, [0, 0, 0]),
    part('Battery pack', 'Twelve modules in a flat aluminum case. It lies between the axles, at the lowest point of the car.', pack, [0, 210, 0], [0, DOWN, 0]),
    part('Electric motor', 'Motor and gearbox in one block at the rear axle. There is only one gear.', motor, [-AX, R, 0], [-1750, 0, 0]),
    part('Inverter', 'Turns the direct current of the battery into the alternating current of the motor.', inverter, [-AX + 130, 545, -90], [0, 300, 0], [-2050, 300, 0], [-2050, 1100, 0]),
    part('Charging socket', 'The socket in the right rear fender, and the charger that it leads to.', plug, [-1600, 600, 0], [-1280, 0, 0], [-1280, 2200, 0]),
    part('Heat pump', 'Heats the cabin with heat from the air outside. The flat panel in front takes it in.', pump, [1480, 590, 0], [0, 700, 0], [420, 700, 0]),
    part('Front axle', 'Springs, steering and disc brakes. The left wheel is still on.', fore, [AX, R, 0], [0, DOWN, 0]),
    part('Rear axle', 'Each rear wheel hangs on five arms. Its brake is a closed drum.', aft, [-AX, R, 0], [0, DOWN, 0]),
    { ...part('Wheels', 'Nearly flat wheels for less drag, with tires that roll easily.', wheels, [0, R, ZW], [0, 0, 800]), on: 'Front axle' },
    part('12-volt battery', 'A small battery like the one in a gasoline car. The electronics need it to start.', small, [1240, 580, 560], [0, 1150, 0]),
    part('Radar', 'Measures the distance to the car in front. It sits behind the bumper.', radar, [2120, 400, 0], [900, 0, 0]),
    part('Warning loudspeaker', 'Makes a sound at low speed, so that people on foot hear the car.', horn, [1950, 420, 560], [1500, 0, 0]),
  ] });
};
