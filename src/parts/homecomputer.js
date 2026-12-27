// Commodore 64 of 1982 (the "breadbin") as sold in Europe, with its Datasette 1530, joystick, power supply and television cable, in millimeters.
// Case: 404 x 216 x 75 mm, as a search result gives it for object 1985-664 of the Science Museum Group; the page itself was not read. Datasette 1530: 195 x 150 x 50 mm (de.wikipedia, Datasette).
// Board 326298-01: every chip, socket and port stands where the drawing on page 18 of the service manual PN-314001-02 has it.
// Its scale comes from the pitch of the 22 cartridge contacts, 2.54 mm: 4.33 units of the drawing are 1 mm.
// Not published, so in proportion from photos: the curve of the case, the power supply (Ismet type, c64-wiki) and the joystick (model 1311, Wikimedia Commons).
// The user sits at +z. The ports are at the right (+x) and at the rear (-z).
import { arc, disc, rect, plan } from './plan.js';
export const meta = {
  id: 'homecomputer', name: 'Home computer', tier: '1980s',
  caption: 'A Commodore 64 of 1982. The whole computer is inside the keyboard case, and a television is its screen.',
  source: ['https://archive.org/details/C64ServiceManual314001-021985Mar', 'https://www.zimmers.net/anonftp/pub/cbm/schematics/datassette/index.html', 'https://spectrum.ieee.org/commodore-64', 'https://de.wikipedia.org/wiki/Datasette'],
  view: { target: [0, .19, -.06], height: 1.03, radius: 1.2 },
};
export default k => {
  const { T, KIND, mesh, group, at, turn, box, cyl, washer, many, weld, tube, bar, pack, extrude, assembly } = k, { flat, part } = plan(k), P = Math.PI;
  const beige = { tone: .8 }, dark = { tone: .1 }, black = { tone: .05 }, tin = { tone: .92 }, gold = { tone: .97 }, brown = { tone: .24 };
  const curve = (a, b, c, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(j => u * u * a[j] + 2 * u * t * b[j] + t * t * c[j]); });
  /** Outline in [z, y], w wide along x with its middle on x = 0. */
  const side = (pts, w, hint, holes = []) => { const f = q => q.map(([z, y]) => [-z, y]), m = extrude(f(pts), w, hint, holes.map(f)); m.geometry.rotateY(P / 2); return m; };
  /** Skin through rings of points, flat in each piece. */
  const skin = (rings, hint) => { const v = []; for (let i = 1; i < rings.length; i++) rings[i].forEach((c, j) => { const n = rings[i].length, a = rings[i - 1][j], b = rings[i - 1][(j + 1) % n], d = rings[i][(j + 1) % n]; v.push(a, c, b, b, c, d); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v.flat(), 3)); g.computeVertexNormals(); return mesh(g, hint); };
  const quad = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

  // The top of the case is a sloping plane: y = 54.6 - .163 z.
  const TILT = Math.atan(.163), sloped = (...o) => at(turn(group(...o), TILT), 0, 54.6, 0), top = z => 54.6 - .163 * z, U = 19.05, kx = u => -178 + u * U, kz = r => -41 + r * U;
  const ROWS = [[0, 16], [0, 16], [-.25, 15.75], [-.25, 15.75], [2.75, 11.75]], g = 1.2, edge = (s, r) => [[kx(ROWS[r][s]) + (s ? g : -g), kz(r) - U / 2 - (r ? 0 : g)], [kx(ROWS[r][s]) + (s ? g : -g), kz(r) + U / 2 + (r === 4 ? g : 0)]];
  const keyHole = [...[0, 1, 2, 3, 4].flatMap(r => edge(1, r)), ...[4, 3, 2, 1, 0].flatMap(r => edge(0, r).reverse())], fHole = quad(kx(17.1) - g, kz(0) - U / 2 - g, kx(18.6) + g, kz(3) + U / 2 + g);
  const vents = [0, 1, 2, 3, 4].flatMap(i => [0, 1].map(j => rect(46, 2.6, 1.2, 52 + j * 50, -88 + i * 6)));
  const nose = [...curve([94, top(94)], [106.5, 37.4], [108, 26]), ...curve([105.5, 26], [104, 34.6], [94, top(94) - 2.5])], back = [...curve([-94, top(-94)], [-106, 72], [-108, 56]), ...curve([-105.5, 56], [-104, 69], [-94, top(-94) - 2.5])];
  const wall = [[108, 26], ...curve([108, 26], [106.5, 37.4], [94, top(94)]), ...curve([-94, top(-94)], [-106, 72], [-108, 56]), [-108, 26]];
  const DIN = [-1.2, -30.5], RCA = 36;
  const rearTop = [[202, 26], ...arc(RCA, 28, 6.5, -.3, P + .3, 14), ...DIN.flatMap(x => arc(x, 24, 9.5, .2, P - .2, 14)), [-202, 26], [-202, 56], [202, 56]];
  const topCase = group(sloped(at(flat(quad(-202, -95, 202, 95), 2.5, beige, [keyHole, fHole, ...vents]), 0, -2.5, 0),
      many(box(1, .5, .9), [-91, -85, -79, -73, -67, -61].flatMap((z, i) => i > 0 && i < 4 ? [[-190.5, 0, z, 0, 21, 1, 1], [66, 0, z, 0, 220, 1, 1].map((v, j) => j === 0 ? 81 : j === 4 ? 236 : v)] : [[0, 0, z, 0, 402, 1, 1]]).filter(q => q[4] < 200 || q[4] > 300), { tone: .5, eachId: false }),
      many(box(1, .5, .9), [-85, -79, -73].map(z => [-8, 0, z, 0, 64, 1, 1]), { tone: .5, eachId: false }), many(box(1, .5, .9), [-85, -79, -73].map(z => [185, 0, z, 0, 28, 1, 1]), { tone: .5, eachId: false }),
      at(flat(rect(132, 13, 6.4), 1.2, { tone: .62 }), -110, 0, -79), at(flat(rect(128, 10, 4.9), .5, { tone: .3 }), -110, 1.2, -79), many(box(36, .5, 1.3), [0, 1, 2, 3, 4].map(i => [-84, 1.7, -82.6 + i * 1.8]), { tone: .9 }), at(flat(rect(62, 3, 1.4), .5, { tone: .9 }), -138, 1.7, -79),
      at(flat(rect(38, 9, 4.4), 1.2, { tone: .62 }), 152, 0, -79), at(cyl(2.6, 2.6, 1.6, dark, 20), 164, 1.2, -79), at(k.ball(2.2, { accent: 1, tone: .5 }, 16), 164, 2.8, -79)),
    side(nose, 404, beige), side(back, 404, beige), at(extrude(rearTop, 2.5, beige), 0, 0, -106.75),
    at(side(wall, 2.5, beige), -200.75, 0, 0), at(side([[108, 26], ...wall.slice(1), [-101, 26], [-101, 40], [18, 40], [18, 26]], 2.5, beige), 200.75, 0, 0),
    // The lamp hangs on its two twisted wires, which end in a small plug for the board.
    [0, P].map(f => tube(Array.from({ length: 41 }, (_, i) => { const t = i / 40, q = [[164, 63, -79], [186, 56, -66], [191.5, 40, -20], [189, 36, 30], [185.7, 28, 44.5]], s = t * 4, j = Math.min(3, Math.floor(s)), w = s - j; const a = q[j].map((v, n) => v + (q[j + 1][n] - v) * w); return [a[0] + Math.cos(i * 1.1 + f) * .9, a[1] + Math.sin(i * 1.1 + f) * .9, a[2]]; }), .7, { tone: f ? .1 : .5 }, 90, 5)), at(box(5, 6, 8, { tone: .9 }), 185.7, 22.4, 44.5));

  // Bottom of the case, with the tin plate and the plastic sheet that lie under the board.
  const curl = [...curve([108, 26], [107, 6], [101, 2]), ...curve([101, 4.5], [104.5, 8], [105.5, 26])], low = [[108, 26], ...curve([108, 26], [107, 6], [101, 2]), [-106, 2], [-108, 8], [-108, 26]];
  const rearLow = [[-202, 26], ...[...DIN].reverse().flatMap(x => arc(x, 24, 9.5, P - .2, 2 * P + .2, 14)), ...arc(RCA, 28, 6.5, P + .3, 2 * P - .3, 8), [202, 26], [202, 2], [-202, 2]];
  const posts = [[558, 1823], [558, 1474], [558, 1080], [511, 211], [1211, 1822], [1211, 206]], X = v => (1015 - v) / 4.33, Z = u => (u - 482) / 4.33 - 104, on = (u, v) => [X(v), Z(u)];
  const pierced = [...posts.map(([u, v]) => disc(...on(u, v), 6, 16)), ...[0, 1, 2].map(i => disc(-120 + i * 110, 20, 9, 24))];
  const bottomCase = group(at(box(404, 2.5, 207, beige), 0, 2, -2.5), side(curl, 404, beige), at(extrude(rearLow, 2.5, beige, [quad(85, 5, 157, 24), quad(-92, 5, -61, 24), quad(-176, 5, -122, 24)]), 0, 0, -106.75),
    at(side(low, 2.5, beige), -200.75, 0, 0), at(side([...low.slice(0, -1), [-108, 26], [-101, 26], [-101, 8], [18, 8], [18, 26]], 2.5, beige), 200.75, 0, 0),
    many(cyl(8, 7, 2, dark, 24), [[-180, 0, -85], [180, 0, -85], [-180, 0, 85], [180, 0, 85]]), many(washer(4, 1.4, 9.9, {}, 20), posts.map(([u, v]) => { const [x, z] = on(u, v); return [x, 4.5, z]; }), beige), many(box(2, 6, 60), [-150, -75, 75, 150].map(x => [x, 4.5, 72]), { tone: .76 }),
    at(flat(quad(-190, -90, 190, 66), .7, tin, pierced), 0, 7.5, 0), many(box(9, 5, .8), [-150, -90, -30, 30, 90, 150].flatMap(x => [[x, 7.5, 66], [x, 7.5, -90]]), tin), at(flat(quad(-184, -84, 150, 60), .3, { tone: .55 }, pierced), 0, 8.2, 0));

  // Keyboard: 62 dark keys and 4 function keys on a frame, with the brown circuit board below. Widths in units of 19.05 mm.
  /** Key caps of one width: straight skirt, sloping sides, a flat top that leans to the rear. */
  const caps = (list, hint) => [...new Set(list.map(q => q[3]))].map(w => { const a = w * U - .9, d = U - .9, ring = [[0, 0], [.7, 6], [2.4, 16.4], [2.9, 17]].map(([i, y], n) => rect(a - 2 * i, d - 2 * i, 1.4, 0, n > 1 ? -.8 : 0, 2).map(([x, z]) => [x, y, z])), at0 = list.filter(q => q[3] === w).map(q => q.slice(0, 3)); return group(many(skin(ring), at0, hint), many(flat(rect(a - 5.8, d - 5.8, 1.4, 0, -.8, 2), .01), at0.map(([x, y, z]) => [x, y + 17, z]), hint)); });
  const keys = [], put = (r, u, widths) => { for (const w of widths) { keys.push([kx(u + w / 2), -5, kz(r), w]); u += w; } }, ones = n => Array(n).fill(1);
  put(0, 0, ones(16)); put(1, 0, [1.5, ...ones(13), 1.5]); put(2, -.25, [...ones(14), 2]); put(3, -.25, [1, 1.5, ...ones(10), 1.5, 1, 1]); put(4, 2.75, [9]);
  const fkeys = [0, 1, 2, 3].map(r => [kx(17.85), -5, kz(r), 1.5]);
  const wire = (i, a, b) => { const x = -70 + i * 2.6, z = -77 + i * 2.6; return tube([[x, 46.4, -46], [x - 4, 40, -50 - i * .3], [-130 - i * .8, 36, -57 - i * .25], [-172 - i * .1, 37, z], [-181, 34, z], [-181, 29, z]], .9, { tone: [.9, .3, .6, .15, .75, .45][i % 6] }, 34, 5); };
  const marks = keys.slice(16, 52).filter(q => q[3] === 1).flatMap(([x, , z]) => [[x - 2.6, 5.4, z + 7.9], [x + 2.6, 5.4, z + 7.9]]);
  const keyboard = group(sloped(caps(keys, brown), caps(fkeys, { tone: .6 }), many(box(3, 3, .5), marks, { tone: .95, eachId: false }), many(box(6, 4, 6), [...keys.map(q => [q[0], -8.4, q[2]]), ...fkeys.map(q => [q[0], -8.4, q[2]])], { tone: .4, eachId: false }),
      at(box(368, 5, 98, black), -1.6, -13.4, -3), at(box(366, 1.5, 96, { tone: .42 }), -1.6, -14.9, -3), many(box(120, 3, 9), [[-110, -8.4, -56], [70, -8.4, -56], [-110, -8.4, 50], [70, -8.4, 50]], black), many(cyl(2.6, 2.6, 1, {}, 14), [-160, -60, 20, 120].flatMap(x => [[x, -5.4, -57], [x, -5.4, 51]]), tin)),
    Array.from({ length: 18 }, (_, i) => wire(i)), at(box(5, 6, 52, { tone: .9 }), -181, 24, -54.5));

  // Board. The numbers are places in the drawing of the manual: u from the rear to the front, v from the right to the left.
  const Y = 16, put3 = (o, u, v, y = Y) => at(o, X(v), y, Z(u)), legs = [], sockets = [], small = [], notch = [];
  /** A chip that lies along z. Wide chips stand in a socket. */
  const dip = (n, wide, y0) => { const l = n / 2 * 2.54 + 1, w = wide ? 14 : 6.6; return { l, w, y: y0 }; };
  const chip = (u, v, n, wide) => { const { l, w } = dip(n, wide), y = wide ? Y + 4 : Y, x = X(v), z = Z(u) + l / 2; if (wide) sockets.push([x, Y, z, 0, 1, 1, l + 1.5]); small.push([x, y + 1, z, 0, w, 3.6, l]); notch.push([x, y + 4.6, z - l / 2 + 1.6]); for (let i = 0; i < n / 2; i++) for (const s of [-1, 1]) legs.push([x + s * (w / 2 + .5), y, z - l / 2 + 1.77 + i * 2.54]); };
  [[600, 1727, 40], [600, 1617, 40], [597, 1508, 24], [597, 1399, 24], [597, 1289, 24], [845, 1064, 28]].forEach(([u, v, n]) => chip(u, v, n, true));
  const plain = small.length; [[598, 1158, 18], [915, 1742, 14], [901, 1392, 16], [901, 1304, 16], [901, 1227, 16], [915, 1156, 14], [1072, 1742, 14], [1069, 1392, 16], [1048, 1304, 20], [1083, 1226, 14], [1086, 1156, 14], [855, 469, 14]].forEach(([u, v, n]) => chip(u, v, n));
  const logic = small.length; [1677, 1612, 1546, 1480].forEach(v => { chip(901, v, 16); chip(1069, v, 16); }); const ram = small.slice(logic);
  for (const [u, v, n] of [[600, 1063, 40], [845, 963, 28], [884, 782, 40]]) sockets.push([X(v), Y, Z(u) + (n / 2 * 2.54 + 1) / 2, 0, 1, 1, n / 2 * 2.54 + 2.5]);
  const flatParts = [[833, 1733], [833, 1623], [747, 1508], [747, 1409], [747, 1287], [747, 1150], [557, 1415], [557, 1345], [573, 1365], [573, 1300], [557, 1255], [887, 1634], [828, 1370], [872, 1310], [833, 1804], ...[903, 919, 936, 952, 968, 984, 1007, 1043, 1076, 1087, 1098, 1109, 1120, 1131].map(u => [u, 1804]), ...[1732, 1665, 1600, 1535, 1468, 1385, 1292, 1216, 1144].map(v => [1007, v]), ...[1730, 1665, 1600, 1533, 1468, 1385, 1290, 1219, 1144].map(v => [1175, v]), [823, 1199], [834, 1199], [845, 1199], [1140, 1190], [814, 1002], [814, 975], [839, 908], [839, 891], [903, 908], [903, 891], [973, 908], [973, 891], [1098, 936], [1098, 954], [1092, 1002], [1092, 987], [1126, 1077], [1137, 1089], [688, 949], [717, 655], [788, 672], [797, 672], [761, 577], [770, 577], [779, 577], [761, 545], [702, 590], [676, 386], [1190, 865], [1190, 847], [1190, 829], [1190, 762], [1190, 494], [1190, 505], [1025, 242], [1041, 242], [1057, 242], [1074, 242]];
  const cans = [[833, 1124, 11], [1016, 1015, 11], [789, 912, 11], [789, 881, 11], [778, 719, 11], [707, 632, 11], [678, 445, 18], [794, 333, 13], [1163, 787, 11], [1217, 937, 11], [1217, 898, 11], [1044, 1724, 11], [1105, 1709, 11]];
  const lying = (u0, u1, v0, v1) => { const r = (u1 - u0) / 8.66, l = (v1 - v0) / 4.33; return at(turn(group(cyl(r, r, l, { tone: .78 }, 28), at(cyl(r * .82, r * .82, .4, { tone: .3 }, 24), 0, l, 0)), 0, 0, P / 2), X(v0), Y + r, Z((u0 + u1) / 2)); };
  const edgeOut = [[480, 176], [480, 330], [597, 330], [597, 652], [482, 652], [482, 1240], [527, 1240], [527, 1290], [482, 1290], [482, 1403], [527, 1403], [527, 1552], [482, 1552], [482, 1770], [527, 1770], [527, 1855], [1243, 1855], [1243, 176]].map(([u, v]) => on(u, v));
  const pads = [[1300, 6], [1562, 12]].flatMap(([v, n]) => Array.from({ length: n }, (_, i) => [X(v + i * 17.1), Y, Z(503)]));
  const dee = s => [...arc(-10.2 * s, 2.6 * s, 2.4 * s, P / 2, P, 4), ...arc(-8.6 * s, -2.8 * s, 2.4 * s, P, 1.5 * P, 4), ...arc(8.6 * s, -2.8 * s, 2.4 * s, -P / 2, 0, 4), ...arc(10.2 * s, 2.6 * s, 2.4 * s, 0, P / 2, 4)];
  // Everything on the port plate looks to +x. It is drawn in [z, y].
  const facing = (pts, l, hint, holes) => at(side(pts, l, hint, holes), l / 2, 0, 0), HY = 25;
  const port = z => at(group(facing(dee(1), 6.5, tin, [dee(.86)]), at(facing(dee(.86), 3.4, black), 0, 0, 0), many(turn(cyl(.55, .55, 5, {}, 8), 0, 0, -P / 2).children[0].geometry.clone().rotateZ(-P / 2), [...[-2, -1, 0, 1, 2].map(i => [0, 1.5, i * 2.77]), ...[-1.5, -.5, .5, 1.5].map(i => [0, -1.5, i * 2.77])], gold), at(box(20, 16, 24, dark), -14, -9, 0)), 199.4, HY, z);
  const jack = group(facing(disc(0, 0, 8.6, 32), 4.5, tin, [disc(0, 0, 7.2, 32)]), facing(disc(0, 0, 7.2, 32), 1.5, black), many(cyl(.6, .6, 3.6, {}, 8).geometry.rotateZ(-P / 2), Array.from({ length: 7 }, (_, i) => { const a = -P / 4 + i * P / 4; return [0, Math.sin(a) * 4.6, Math.cos(a) * 4.6]; }), gold), at(box(18, 17, 18, dark), -13, -9, 0));
  const zs = { jack: Z(588), sw: Z(664), two: Z(764), one: Z(900) };
  const plate = group(at(side(quad(-103, 16.2, 19, 41), 3, { tone: .16 }, [disc(zs.jack, HY, 8.6, 28), ...[zs.one, zs.two].map(z => dee(1).map(([a, b]) => [a + z, b + HY])), quad(zs.sw - 5, 17, zs.sw + 5, 34)]), 197.4, 0, 0), at(side(quad(-100, 9, 17, 16.2), 3, { tone: .16 }), 197.4, 0, 0), at(jack, 199, HY, zs.jack), port(zs.two), port(zs.one),
    at(box(26, 15, 9.6, { tone: .3 }), 185, Y, zs.sw), at(side([[-4.4, 18], [4.4, 18], [4.4, 33], [-4.4, 33]], 6, dark), 199, 0, zs.sw), at(box(7, 5, 8.8, { tone: .3 }), 200, 27, zs.sw));
  const shieldWalls = weld(group(flat(quad(X(835), Z(815), X(320), Z(1118)), 13, {}, [quad(X(834) + .6, Z(815) + .8, X(320) - .8, Z(1118) - .8)]), at(box(.8, 13, (1118 - 815) / 4.33), X(590), 0, Z(966.5))), tin);
  const din = x => at(group(box(18, 17, 18, black), at(turn(cyl(7.6, 7.6, .8, { tone: .4 }, 28), -P / 2), 0, 8, -9), many(cyl(.7, .7, 1.4, {}, 8).geometry.rotateX(-P / 2), [0, 1, 2, 3, 4].map(i => [Math.cos(i * P / 4) * 4.6, 8 + Math.sin(i * P / 4) * 4.6, -9.6]), gold)), x, Y, -94);
  const board = group(flat(edgeOut, 1.6, { tone: .5 }, posts.map(([u, v]) => disc(...on(u, v), 1.8, 12))), ).children[0]; at(board, 0, Y - 1.6, 0);
  const inside = many(box(6.5, 2.4, 2.4), flatParts.map(([u, v]) => { const [x, z] = on(u, v); return [x, Y + .4, z]; }), { tone: .75, eachId: false }), leads = many(box(11, .6, .6), flatParts.map(([u, v]) => { const [x, z] = on(u, v); return [x, Y, z]; }), { tone: .9, eachId: false });
  const coil = (u, v) => put3(cyl(1.9, 1.9, 4, { tone: .6 }, 12), u, v);
  const mainBoard = group(board, inside, leads, many(box(1, 1, 1), small.slice(0, logic), dark), many(box(1, 1, 1), ram, { tone: .35, accent: 2 }), many(box(.5, 3.4, 1.1), legs, { tone: .9, eachId: false }), many(cyl(1.3, 1.3, .15, {}, 14), notch, { tone: .45, eachId: false }),
    many(box(17, 4, 1), sockets, { tone: .3 }), many(box(4.2, .3, .92), sockets.slice(-3).flatMap(([x, , z, , , , l]) => [-6.6, 6.6].map(d => [x + d, Y + 4, z, 0, .55, 1, l - 1])), { tone: .7, eachId: false }), many(box(2.6, 8, 21.4), [[X(1442), Y, Z(947)], [X(1442), Y, Z(1115)]], { tone: .55 }), put3(box(26, 8, 2.8, { tone: .55 }), 533, 480 + 1140), put3(box(26, 8, 2.8, { tone: .55 }), 686, 529),
    many(cyl(2.5, 2.5, 11, {}, 18), cans.map(([u, v, r]) => { const [x, z] = on(u, v); return [x, Y, z, 0, r / 11]; }), { tone: .7 }), many(cyl(1.8, 1.8, .2, {}, 14), cans.map(([u, v, r]) => { const [x, z] = on(u, v); return [x, Y + r, z, 0, r / 11]; }), { tone: .3, eachId: false }),
    lying(729, 805, 365, 502), lying(1127, 1202, 325, 461), lying(1127, 1202, 537, 672),
    put3(turn(cyl(2.6, 2.6, 24, { tone: .95 }, 16), 0, 0, P / 2), 712, 393, Y + 5), many(box(7, 8, 7), [on(712, 378), on(712, 511)].map(([x, z]) => [x, Y, z]), { tone: .85 }),
    // Television modulator, cartridge connector under its tin roof, keyboard plug and small power parts.
    put3(box(63, 24, 62, { tone: .86 }), 621, 800), put3(box(64, 1, 63, tin), 621, 800, Y + 24), many(cyl(2.6, 2.6, .5, {}, 18), [[X(820), Y + 25, Z(600)], [X(760), Y + 25, Z(690)]], dark), at(turn(group(cyl(4.6, 4.6, 9, tin, 24), at(cyl(3.2, 3.2, .3, dark, 20), 0, 9, 0), at(cyl(1, 1, .8, gold, 10), 0, 9, 0)), -P / 2), RCA, 28, -102.5),
    put3(box(59, 13, 15, dark), 580, 476, Y - 6), many(box(1.2, .8, 7), Array.from({ length: 22 }, (_, i) => [X(476) - 26.7 + i * 2.54, Y, Z(622)]), tin), at(weld(group(at(box(69, 1, 33), 0, 21, 0), at(box(1, 22, 33), -34, 0, 0), at(box(1, 22, 33), 34, 0, 0)), tin), X(497), Y, Z(552)),
    many(box(1.6, .6, 1), [[X(600), Y + 22, Z(552), 0, 1, 1, 20], [X(390), Y + 22, Z(552), 0, 1, 1, 20]], { tone: .3 }), at(box(5, 8, 52, { tone: .85 }), -181, Y, -54.5), put3(box(4, 6.4, 7, { tone: .85 }), 1125, 211), DIN.map(din), many(box(2.4, .25, 8.4), pads, gold),
    at(shieldWalls, 0, Y, 0), put3(box(12.5, 11, 13, { tone: .82 }), 906, 530), put3(box(21, 3.6, 6.6, dark), 993, 450, Y + 1), put3(box(21, 3.6, 6.6, dark), 1041, 527, Y + 1), put3(box(17, 3.6, 6.6, dark), 1088, 382, Y + 1), many(cyl(3.2, 3.2, 4, {}, 18), [on(1074, 458), on(1087, 688)].map(([x, z]) => [x, Y, z]), { tone: .7 }), [[866, 666], [850, 690], [928, 640], [995, 622], [1050, 630]].map(([u, v]) => coil(u, v)),
    put3(weld(group(box(1.2, 24, 20), at(box(14, 24, 1.2), 7, 0, -9.4), at(box(14, 24, 1.2), 7, 0, 9.4)), tin), 828, 312), put3(box(4, 15, 10, dark), 828, 299, Y + 2), put3(box(10, 9, 5, dark), 1164, 716), put3(box(10, 14, 1.4, tin), 1177, 716), put3(turn(washer(6, 3.2, 7, { tone: .5 }), P / 2), 537, 290, Y + 6), put3(box(9, 9, 4, dark), 713, 325), plate);

  // The three chips that make this machine. Each one lifts out of its socket.
  const big = (n, hint, lid) => { const { l, w } = dip(n, true), leg = Array.from({ length: n / 2 }, (_, i) => [-1, 1].map(s => [s * (w / 2 + .6), -3.4, -l / 2 + 1.77 + i * 2.54])).flat(); return group(at(box(w, 3.8, l, hint), 0, 1, 0), many(box(.5, 5.6, 1.2), leg, { tone: .92, eachId: false }), at(cyl(1.6, 1.6, .2, { tone: .5 }, 16), 0, 4.8, -l / 2 + 2.4), lid); };
  const place = (u, v, n) => [X(v), Y + 4, Z(u) + (n / 2 * 2.54 + 1) / 2];
  const cpu = big(40, { tone: .3, accent: 1 }, at(box(5, .15, 26, { tone: .9 }), 0, 4.8, 2)), sid = big(28, dark, at(box(5, .15, 18, { tone: .75 }), 0, 4.8, 2)), vic = big(40, { tone: .45 }, group(at(box(13, .5, 13, gold), 0, 4.8, 0), at(box(1, .2, 20, gold), 0, 4.8, -14)));
  const vicAt = place(884, 782, 40), lidX = X(577.5) - vicAt[0], lidZ = Z(966.5) - vicAt[2];
  const lid = group(at(flat(rect(121, 72, .8), .8, tin, [quad(-lidX - 5, -lidZ - 13, -lidX + 5, -lidZ + 7)]), lidX, 9, lidZ), at(turn(box(9.6, .7, 21, tin), .165), 0, 5.5, -2.6), many(box(7, 4, .6), [-45, -27, -9, 9, 27, 45].flatMap(x => [[lidX + x, 5, lidZ + 35.7], [lidX + x, 5, lidZ - 35.7]]), tin));

  // Datasette 1530. Local middle on the floor; the keys and the user are at +z.
  const shape = i => { const a = 97.5 - i, b = 75 - i, r = 14; return [...arc(a - r, b - r, r, 0, P / 2, 8), [39, b], [39, 45], [-80, 45], [-80, b], ...arc(-a + r, b - r, r, P / 2, P, 8), ...arc(-a + r, -b + r, r, P, 1.5 * P, 8), ...arc(a - r, -b + r, r, 1.5 * P, 2 * P, 8)]; }, ringAt = (i, y) => shape(i).map(([x, z]) => [x, y, z]);
  const WX = -20.5, WZ = -14, well = quad(WX - 52, WZ - 33.5, WX + 52, WZ + 43), deckKeys = Array.from({ length: 6 }, (_, i) => [-70.4 + i * 19.8, 0, 0]);
  const pin = (x, z, r, h, hint) => at(group(cyl(r, r * .8, h, hint, 18), at(cyl(r * .8, .4, r, hint, 18), 0, h, 0)), x, 24, z);
  const deck = group(skin([ringAt(5, 2), ringAt(0, 7), ringAt(0, 34), ringAt(3, 40), ringAt(9, 43)], beige), flat(shape(5), 2, beige), at(flat(shape(9), 1.5, beige, [well, quad(56, 0, 78, 8)]), 0, 41.5, 0), at(flat(quad(-79, -59, 38, 44.8), 1, { tone: .9 }, [well]), 0, 43, 0),
    at(flat(well, 2, { tone: .3 }), 0, 22, 0), at(flat(quad(WX - 53.5, WZ - 35, WX + 53.5, WZ + 44.5), 18, { tone: .2 }, [well]), 0, 24, 0),
    [-21.25, 21.25].map(d => group(pin(WX + d, WZ - 3, 4, 9, black), at(many(box(8.6, 6, 1.2), [0, 1, 2].map(i => [0, 0, 0, i * P / 3])), WX + d, 24, WZ - 3))), at(box(13, 14, 8.5, tin), WX, 24, WZ + 37.6), at(box(11, 13, 8, { tone: .7 }), WX - 27, 24, WZ + 37.6), at(cyl(5, 5, 11, dark, 24), WX + 28, 26, WZ + 37.6), at(cyl(1.4, 1.4, 16, tin, 14), WX + 28, 24, WZ + 37.6),
    many(side([[45.5, 12], [73, 12], [79, 20], [78, 30], [60, 45], [45.5, 45]], 18.6, brown), deckKeys, brown), many(box(12, .8, 9), deckKeys.map(([x]) => [x, 44.6, 52]), { tone: .4, eachId: false }), many(box(3, .3, 2), deckKeys.map(([x]) => [x, 44, 38]), { ...dark, eachId: false }),
    many(turn(cyl(4, 4, 5, {}, 20), 0, 0, 0).children[0].geometry.clone().rotateZ(P / 2), [61, 67, 73].map(x => [x + 1, 40, 4]), { tone: .95 }), at(box(5, 4, 6, dark), 84, 43, 4), at(cyl(2.4, 2, 2, { accent: 1, tone: .5 }, 16), 70, 43, 24), at(turn(washer(7, 3.6, 5, black, 24), P / 2), 20, 20, -79), many(cyl(6, 6, 2, black, 20), [[-80, 0, -58], [80, 0, -58], [-80, 0, 58], [80, 0, 58]]));
  // Compact cassette, 100.4 x 63.8 x 12 mm, with the open edge to the heads at +z.
  const hub = d => disc(d, -3, 5.2, 20), tapeWindow = rect(24, 9, 1, 0, -3), cassette = pack(group(flat(rect(100.4, 63.8, 2), 9, { tone: .3 }, [hub(-21.25), hub(21.25), tapeWindow]), at(flat([[-36, 14], [36, 14], [38, 31.9], [-38, 31.9]], 1.6, { tone: .3 }), 0, 9, 0), at(flat(rect(90, 40, 2, 0, -8), .4, { tone: .96 }, [rect(66, 15, 7, 0, -3)]), 0, 9, 0), many(box(64, .2, .7), [[0, 9.4, -23], [0, 9.4, -18]], { tone: .5, eachId: false }),
    [-21.25, 21.25].map(d => at(group(washer(5.2, 4.3, 8, { tone: .95 }, 24), many(box(1, 8, 1.8), Array.from({ length: 6 }, (_, i) => { const a = i * P / 3; return [Math.cos(a) * 3.6, 0, Math.sin(a) * 3.6, -a]; }), { tone: .95 })), d, .5, -3)), at(box(23, 3, 8.6, { tone: .12 }), 0, 1, -3), many(cyl(1.4, 1.4, .3, {}, 12), [[-46, 9, -28], [46, 9, -28], [-46, 9, 28], [46, 9, 28], [0, 10.6, 24]], { tone: .8 })));
  const door = pack(group(flat(rect(108, 80, 2, 0, 4.6), 2.4, { tone: .97 }, [rect(82, 42, 3, 0, -2)]), many(box(84, .2, .7), [[0, 2.4, 32], [0, 2.4, 36]], { tone: .5, eachId: false }), at(box(104, 1.4, 1.4, { tone: .6 }), 0, -1.4, -34)));

  // Power supply with slots, and the joystick.
  const wedge = [[-72, 3], [70, 3], [75, 10], [68, 66], [62, 72], [8, 72], [0, 69], [-70, 36], [-75, 28], [-75, 8]], slots = Array.from({ length: 17 }, (_, i) => { const x = -52 + i * 7; return [x, 14, 0, 0, 2.4, Math.min(50, 69 + Math.min(0, x) * .47 - 24), 1]; });
  const supply = group(extrude(wedge, 88, { tone: .56 }), many(box(1, 1, .8), [44, -44.8].flatMap(z => slots.map(([x, y, , ...r]) => [x, y, z, ...r])), { ...black, eachId: false }), many(cyl(7, 7, 3, {}, 20), [[-60, 0, -32], [58, 0, -32], [-60, 0, 32], [58, 0, 32]], black), at(turn(cyl(6, 4.6, 12, black, 20), 0, 0, P / 2), -74, 14, 0), at(turn(cyl(6, 4.6, 12, black, 20), P / 2), 56, 18, 43), at(flat(rect(30, 24, 11), .5, { tone: .5 }), 35, 72, 0));
  const hex = (r, y, z = 0) => Array.from({ length: 6 }, (_, i) => [Math.sin(i * P / 3 + P / 6) * r, y, Math.cos(i * P / 3 + P / 6) * r + z]);
  const stick = group(at(flat(rect(72, 102, 5), 13, dark), 0, 2, 0), side([[-51, 15], [51, 15], [49, 27], [40, 31], [-20, 34], [-49, 25]], 72, { tone: .88 }), at(turn(washer(32, 27, 2.5, { tone: .8 }), .05), 0, 31.6, 14), at(turn(group(cyl(27, 25, 2.6, black), at(washer(21, 18, 1.4, { tone: .2 }), 0, 2.6, 0), at(cyl(16, 13, 5, black), 0, 2.6, 0)), .05), 0, 31.6, 14), skin([hex(9.5, 38, 14), hex(10.5, 100, 14), hex(8, 106, 14)], { tone: .13 }), at(mesh(new T.CircleGeometry(8, 6).rotateX(-P / 2).rotateY(P / 6 + P / 6 * 1), { tone: .13 }), 0, 106, 14),
    at(turn(flat(rect(28, 15, 7), 5, { accent: 1, tone: .5 }), -.3), 0, 27.5, -33), at(turn(cyl(4.6, 3.6, 8, black, 16), -P / 2), 0, 10, -51));

  // Cords. Closed, each one runs to its socket; apart, it lies beside its own part. Points of `shut` are in the frame of the desk. The plug points along +y.
  const cord = (r, hint, pos, open, shut, plug, n = 48) => {
    const C = p => new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q)), false, 'centripetal').getSpacedPoints(n), a = C(shut.map(q => q.map((v, i) => v - pos[i]))), b = C(open), line = mesh(new T.BufferGeometry(), hint), end = pack(plug), up = new T.Vector3(0, 1, 0);
    return { list: [line, end], bend(t) { const w = Math.min(1, t / .15), p = a.map((v, i) => v.clone().lerp(b[i], w)); line.geometry.dispose(); line.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(p), n * 2, r, 10); end.position.copy(p.at(-1)); end.quaternion.setFromUnitVectors(up, p.at(-1).clone().sub(p.at(-2)).normalize()); } };
  };
  const wired = (p, ...cords) => { const more = p.bend; for (const c of cords) p.node.add(...c.list); return { ...p, bend(t) { more?.(t); for (const c of cords) c.bend(t); } }; };
  const TAPE = [-352, 0, 18], POWER = [352, 0, -118], STICK = [322, 0, 92], TV = [36, 0, -150];
  const round = (r1, l1, r2, l2) => group(cyl(r1 * .7, r1, 6, black, 16), at(cyl(r1, r1, l1, black, 18), 0, 6, 0), at(washer(r2, r2 * .84, l2, tin, 20), 0, 6 + l1, 0));
  const tapeCord = cord(3, { tone: .7 }, TAPE, [[20, 20, -82], [22, 14, -100], [40, 4, -122], [0, 3.2, -142], [-60, 3.2, -132], [-104, 13, -128], [-120, 13.6, -127]], [[-332, 20, -64], [-330, 14, -84], [-300, 4, -122], [-220, 3.2, -168], [-120, 4, -178], [-80, 10, -164], [-76.5, 14.8, -148]], group(at(box(16, 16, 10, { tone: .7 }), 0, 0, 0), at(box(30, 24, 12, { tone: .7 }), 0, 14, 0), many(box(12, .8, .6), [0, 1, 2, 3].map(i => [0, 18 + i * 4, 6]), { tone: .4, eachId: false })));
  const powerCord = cord(2.8, black, POWER, [[-86, 14, 0], [-100, 9, 4], [-116, 3, 30], [-96, 3, 66], [-50, 5, 76], [-20, 9, 76]], [[266, 14, -118], [256, 9, -118], [242, 6, -112], [240, 16, -96], [236, 24, -82], [226, 25, -79.6]], round(7, 14, 6.8, 9));
  const mains = [[56, 18, 55], [56, 12, 64], [66, 3, 76], [104, 3, 74], [122, 3, 40], [116, 3, 0], [112, 8, -20]], mainsCord = cord(2.8, black, [0, 0, 0], mains, mains, group(cyl(4, 6, 8, black, 16), at(box(26, 26, 13, black), 0, 8, 0), many(cyl(2, 2, 19, {}, 12), [[-9.5, 34, 0], [9.5, 34, 0]], tin)));
  const stickCord = cord(2.2, black, STICK, [[0, 10, -58], [0, 7, -70], [16, 3, -88], [54, 6, -86], [70, 14, -56], [68, 16.4, -32]], [[322, 10, 34], [321, 7, 22], [306, 3, 2], [274, 3, -20], [248, 14, -34], [226, 25, -38.9]], group(cyl(3, 4.6, 6, black, 14), at(box(16, 17, 32, black), 0, 6, 0), many(box(16.6, 1, 26), [9, 13, 17].map(y => [0, y, 0]), { tone: .3, eachId: false })));
  const turns = Array.from({ length: 49 }, (_, i) => { const a = -P / 2 - i / 48 * 2 * P * 2.35; return [96 + Math.cos(a) * (50 + (i % 9) * .3), 2.6 + i / 48 * 12, -86 - Math.sin(a) * 50]; });
  const tail = [[76, 12, -146], [104, 5, -160], [134, 7, -162]], tvCord = cord(2.5, { kind: KIND.signal, tone: .5 }, TV, [[0, 5.4, 18], [0, 5, 6], [10, 3, -10], [50, 2.6, -30], ...turns, ...tail], [[36, 28, -130], [36, 26, -140], [40, 10, -156], [80, 2.6, -186], ...turns.map(q => q.map((v, i) => v + TV[i])), ...tail.map(q => q.map((v, i) => v + TV[i]))], group(cyl(4, 6.5, 5, { tone: .9 }, 18), at(cyl(6.5, 6.5, 20, { tone: .9 }, 20), 0, 5, 0), at(washer(4.8, 3.8, 10, tin, 20), 0, 25, 0)), 260);
  const rca = pack(turn(group(washer(6.2, 4.7, 9, tin, 22), at(cyl(5.4, 5.4, 16, { tone: .9 }, 20), 0, -16, 0), at(cyl(2.6, 5.4, 5, { tone: .9 }, 18), 0, -21, 0)), P / 2));
  const tv = wired(part('Television cable', 'Takes picture and sound to the antenna socket of a television, which is the screen of this computer.', [], TV, [70, 0, -90]), tvCord), tvBend = tv.bend; tv.node.add(rca); tv.bend = t => { tvBend(t); const w = Math.min(1, t / .15); rca.position.set(0, 28 - 21.8 * w, 21 + 18 * w); };
  const deckPart = part('Datasette', 'Records programs as pulses on an ordinary music cassette and reads them back.', deck, TAPE, [-70, 0, 70]); deckPart.node.add(cassette, door); deckPart.bend = t => { cassette.position.set(WX, 29 + 62 * t, WZ); door.position.set(WX, 44 + 112 * t, WZ); };
  return assembly({ id: 'homecomputer', name: 'Home computer', dims: [.404, .075, .216], parts: [
    part('Top case', 'The upper half of the plastic case, with the badge, the air slots and the power lamp.', topCase, [0, 0, 0], [0, 585, 0]),
    part('Keyboard', 'Has 66 keys. The four large ones at the right are free for each program to use.', keyboard, [0, 0, 0], [0, 400, 0]),
    part('Shield lid', 'Closes the tin box around the video circuits, holds back radio noise and cools the video chip.', lid, vicAt, [0, 325, 0], [66, 325, -150]),
    part('Video chip', 'Draws the text, the pictures and eight moving figures.', vic, vicAt, [0, 262, 0]),
    part('Processor', 'The 6510 carries out the instructions of a program, about one million clock ticks each second.', cpu, place(600, 1063, 40), [0, 262, 0]),
    part('Sound chip', 'The 6581, called SID, is a small music synthesizer with three voices.', sid, place(845, 963, 28), [0, 262, 0]),
    part('Main board', 'Holds the memory, the fixed programs, the two port chips and all the sockets.', mainBoard, [0, 0, 0], [0, 195, 0]),
    part('Bottom case', 'Carries the board on posts. A tin plate and a plastic sheet lie under the board.', bottomCase, [0, 0, 0]),
    wired(deckPart, tapeCord),
    wired(part('Power supply', 'Changes the dangerous mains voltage to 5 and 9 volts, outside the computer.', supply, POWER, [90, 0, -40]), powerCord, mainsCord),
    wired(part('Joystick', 'Four switches for the directions and one for the red fire button.', stick, STICK, [100, 0, 30]), stickCord),
    tv,
  ] });
};
