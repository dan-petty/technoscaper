// The Standard Switch Board No. 1 of the Western Electric Company, in millimeters. The shape follows the picture in the company's catalogue of 1882: 14 inches (356) wide and 73 inches (1854) high, 50 lines.
// The catalogue gives no depth; 250 for the cabinet and 230 for the shelf are taken from the picture. It does not show the back: coils, springs and wires follow Miller, American Telephone Practice (1905), and the Cyclopedia of Telephony and Telegraphy, volume 1.
// The head receiver is not in the picture either. Operators got it in the years that followed. Lines 8 and 12, and lines 34 and 45, are connected; line 23 calls.
// x: across the board, z: towards the operator.
import { arc, disc, rect, plan } from './plan.js';
export const meta = {
  id: 'switchboard', name: 'Manual switchboard', tier: '1880s',
  caption: 'Western Electric’s Standard Switch Board of 1882: one operator connects 50 telephone lines with cords.',
  source: ['https://www.telephonecollectors.info/index.php/browse/document-repository/catalogs-manuals/bell-system-we/we-catalogs/11183-1882-western-electric-catalogue-reprint-ocr-r/file', 'https://archive.org/details/americantelepho00mill', 'https://www.gutenberg.org/ebooks/15617'],
  view: { height: 2.5, radius: 1.9, target: [0, .76, .15] },
};
export default k => {
  const { at, turn, box, cyl, washer, revolve, many, tube, extrude, assembly } = k, { flat, part } = plan(k), group = (...c) => k.group(...c.flat(9)), P = Math.PI;
  const wood = { tone: .5 }, dark = { tone: .1 }, brass = { tone: .84 }, nickel = { tone: .94 }, iron = { tone: .3 }, line = { tone: .5, accent: 1 }, W = 356, H = 1854, D = 250, F = 122;
  const pinZ = (x, y, z0, z1, r, h = nickel, s = 14) => at(turn(cyl(r, r, z1 - z0, h, s), P / 2), x, y, z0), painted = (o, where) => { const g = group(o), all = []; g.updateMatrixWorld(true); g.traverse(m => { if (m.isMesh) all.push(many(m.geometry.clone().applyMatrix4(m.matrixWorld), where, { ...m.userData })); }); return all; }; // copies of a small thing that has more than one color
  const COL = [-124, -62, 0, 62, 124], jackY = r => 1096 - r * 33.7, jackAt = n => [COL[Math.floor((n - 1) / 10)], jackY((n - 1) % 10)], dropY = r => 1795 - r * 69;

  // Cabinet: two sides to the floor, a top, a back, and rails across the front.
  const cabinet = group([-1, 1].map(s => at(box(20, H - 20, D, wood), s * (W / 2 - 10), 0, 0)), at(box(W, 20, D, wood), 0, H - 20, 0), at(box(W - 40, 1184, 12, { tone: .4 }), 0, 650, -D / 2 + 8), at(box(W - 40, 18, D - 20, { tone: .45 }), 0, 632, -4), at(box(W - 40, 70, 14, { tone: .45 }), 0, 40, -D / 2 + 9), [1126, 770].map(y => at(box(W - 40, 10, 16, wood), 0, y, 106)), [-1, 1].map(s => at(box(8, 1184, 16, wood), s * 154, 650, 96)));

  // Drop: a round iron face with a shutter that a hook holds; behind it two coils and the armature with the hook rod.
  const ears = [...arc(0, 0, 22, -.42, .42, 6), ...arc(0, 0, 22, P / 2 - .9, P / 2 + .9, 10), ...arc(0, 0, 22, P - .42, P + .42, 6), ...arc(0, 0, 22, 1.5 * P - .9, 1.5 * P + .9, 10)].map(([x, y]) => (Math.abs(x) > 19 ? [Math.sign(x) * 27, y * .8] : [x, y]));
  const works = [-1, 1].flatMap(s => [pinZ(s * 11, 0, -76, -4, 9, { tone: .2 }, 16), pinZ(s * 11, 0, -6, -4, 10.4, nickel, 16), pinZ(s * 11, 0, -76, -74, 10.4, nickel, 16)]).concat(at(box(42, 18, 4, iron), 0, -9, -4), at(box(40, 24, 4, iron), 0, -9, -83), at(box(3, 3, 92, nickel), 0, 17, -37), at(box(3, 8, 3, nickel), 0, 12, 7.6), at(box(3, 6, 3, nickel), 0, 13, -83));
  const face = [at(extrude(ears, 3, brass), 0, 0, 1.5), at(extrude(disc(0, 0, 17), 1, dark), 0, 0, 3.4), [-23.5, 23.5].map(x => pinZ(x, 0, 3, 5, 2.4, iron, 8)), at(turn(cyl(1.6, 1.6, 22, nickel, 8), 0, 0, -P / 2), -11, -17, 5)];
  const shut = at(extrude([...arc(0, 0, 15.5, -.95, P + .95, 18), [-6, -17], [6, -17]], 1.6, nickel), 0, 0, 5.2), open = [at(turn(extrude([...arc(0, 0, 15.5, -.95, P + .95, 18), [-6, -17], [6, -17]].map(([x, y]) => [x, y + 17]), 1.6, nickel), 2.5), 0, -17, 5.6), at(extrude(disc(0, 0, 14), .8, { tone: 1 }), 0, 0, 4.2), ...[[-5, 1], [5, 0]].map(([x, three]) => (three ? tube([[x - 3, 5, 5], [x, 7, 5], [x + 3, 4, 5], [x - 3, -6, 5], [x + 3, -6, 5]], .8, dark, 24, 5) : tube([[x - 3, 6, 5], [x + 3, 6, 5], [x, 1, 5], [x + 3, -2, 5], [x, -7, 5], [x - 3, -5, 5]], .8, dark, 24, 5)))];
  const places = Array.from({ length: 50 }, (_, i) => [COL[Math.floor(i / 10)], dropY(i % 10), 0]), CALL = 22;
  const board = (h, holes = []) => extrude(rect(300, h, 1), 14, dark, holes);
  const drops = group(at(board(696), 0, 1484, -7), painted([face, works], places), painted(shut, places.filter((_, i) => i !== CALL)), at(group(open), ...places[CALL]));
  const clearing = group(at(board(108), 0, 712, -7), painted([face, works, shut], COL.map(x => [x, 712, 0])));

  // Spring jacks: an oval brass plate with a hole, and a tube with a spring behind it.
  const oval = [...arc(12, 0, 8, -P / 2, P / 2, 8), ...arc(-12, 0, 8, P / 2, 1.5 * P, 8)], all = Array.from({ length: 50 }, (_, i) => [...jackAt(i + 1), 0]);
  const jack = [at(extrude(oval, 2, brass, [disc(0, 0, 4.4, 16)]), 0, 0, 1), at(extrude(disc(0, 0, 4.4, 16), .4, { tone: 0 }), 0, 0, -.1), [-13.5, 13.5].map(x => pinZ(x, 0, 2, 3, 2, iron, 8)), pinZ(0, 0, -44, -14, 6.4, brass, 14), at(box(3, 1.2, 52, nickel), 0, 8.6, -46), at(box(5, 12, 5, dark), 0, 0, -40), at(box(2, 5, 2, nickel), 0, 4, -22), at(box(3, 1.2, 26, nickel), 0, -9, -46), at(box(5, 6, 5, dark), 0, -11, -40)];
  const jacks = group(at(extrude(rect(300, 344, 1), 14, { tone: .95 }), 0, 948, -7), painted(jack, all), many(box(1, 3.6, .4), all.flatMap(([x, y], i) => { const n = i + 1, c = String(n).length; return Array.from({ length: c }, (_, q) => [x + (q - (c - 1) / 2) * 4, y + 9.6, .2]); }), { tone: .1, eachId: false }));

  // Shelf with holes for the plugs, on two scroll brackets of cast iron.
  const PLUG = i => -139.5 + i * 31, PZ = 168, SY = 652, spiral = (y, z, r, a, s) => Array.from({ length: 15 }, (_, i) => { const t = i / 14, q = r * (1 - .72 * t), b = a + s * t * 1.6 * 2 * P; return [0, y + q * Math.sin(b), z + q * Math.cos(b)]; });
  const bracket = x => group(at(box(16, 216, 7, iron), x, SY - 238, 125), at(box(16, 7, 206, iron), x, SY - 29, 228), tube([[0, SY - 232, 131], [0, SY - 190, 146], [0, SY - 126, 180], [0, SY - 74, 240], [0, SY - 32, 326]], 5, iron, 40, 8).translateX(x), tube(spiral(SY - 70, 166, 34, 1.2, 1), 4, iron, 60, 8).translateX(x), tube(spiral(SY - 54, 236, 21, 2.2, 1), 3.4, iron, 50, 8).translateX(x), tube(spiral(SY - 128, 152, 17, 2.4, -1), 3.2, iron, 50, 8).translateX(x));
  const KEYS = [...Array.from({ length: 10 }, (_, i) => [PLUG(i), 236]), ...COL.map(x => [x, 292])], shelf = group(at(flat(rect(W + 16, 230, 6, 0, 240), 22, wood, [...Array.from({ length: 10 }, (_, i) => disc(PLUG(i), PZ, 7.4, 16)), ...KEYS.map(([x, z]) => disc(x, z, 5, 14))]), 0, SY - 22, 0), [-1, 1].map(s => bracket(s * 160)), many(washer(10.5, 7.4, 1.4).geometry, Array.from({ length: 10 }, (_, i) => [PLUG(i), SY, PZ]), brass), at(box(320, 26, 12, { tone: .4 }), 0, SY - 48, 140), many(cyl(2, 2, 5, {}, 8), Array.from({ length: 20 }, (_, i) => [-147 + i * 15.5, SY - 53, 140]), nickel));

  // Keys: a button on a rod, and contact springs under the shelf.
  const keys = painted([at(cyl(3, 3, 44, nickel, 12), 0, -30, 0), at(revolve([[0, 14], [3, 14], [5, 17], [10, 20], [11, 23], [8, 26], [0, 27]], {}, { tone: .95 }, 20), 0, 0, 0), at(washer(9, 5, 1.2, brass, 20), 0, 0, 0), at(box(12, 8, 24, dark), 0, -30, 14), at(box(7, 1, 44, brass), 0, -31.4, 6), at(box(7, 1, 40, brass), 0, -36, 8), at(box(10, 5, 22, dark), 0, -36, 15)], KEYS.map(([x, z]) => [x, SY, z]));

  // Cord pairs. A cord hangs from a clamp below the shelf, goes around the ring of its weight and up through the shelf to its plug.
  const USE = { 0: 8, 1: 12, 8: 34, 9: 45 }, R = 9, plug = () => [cyl(2.6, 2.6, 24, brass, 14), at(k.ball(3, brass, 12), 0, 25, 0), at(cyl(3, 3, 3, dark, 14), 0, 14, 0), at(cyl(5.4, 5.4, 30, dark, 18), 0, -30, 0), at(cyl(3.4, 5.4, 9, dark, 18), 0, -39, 0)];
  const cords = [], wy = [], plugs = [];
  for (let i = 0; i < 10; i++) {
    const x = PLUG(i), n = USE[i], y = n ? 150 + (jackAt(n)[1] - SY - 60) / 2 + 24 : 150; wy.push(y); const loop = Array.from({ length: 9 }, (_, q) => { const a = P + q * P / 8; return [x, y + R * Math.sin(a), PZ - 14 + R * Math.cos(a)]; });
    const down = [[x, SY - 53, 145], [x, SY - 120, PZ - 14 - R], [x, y + 60, PZ - 14 - R], ...loop, [x, y + 60, PZ - 14 + R], [x, SY - 90, PZ - 2]];
    if (n) { const [jx, jy] = jackAt(n); plugs.push(at(turn(group(plug()), -P / 2), jx, jy, 126 - F)); cords.push([...down, [x, SY - 11, PZ], [x, SY + 40, PZ + 1], [x + (jx - x) * .5, (SY + jy) / 2 - 20, PZ + 34], [jx + (x - jx) * .1, jy - 64, PZ + 32], [jx, jy - 16, PZ + 18], [jx, jy - 1, PZ + 6], [jx, jy, PZ - 4]]); }
    else { plugs.push(at(group(plug()), x, SY + 32, PZ - F)); cords.push([...down, [x, SY - 11, PZ], [x, SY - 6, PZ]]); }
  }
  const pairs = group(plugs.map(o => (o.position.z += F, o)), cords.map((c, i) => tube(c, 2.6, line, c.length * 9, 8)));
  const weights = group(wy.map((y, i) => at(group(at(turn(washer(R - 2.6, 3, 6, nickel, 24), P / 2), 0, 0, -3), [-4, 4].map(z => at(box(8, 30, 1.6, nickel), 0, -25, z)), pinZ(0, 0, -5, 5, 2.4, iron, 10), at(revolve([[0, 0], [11, 0], [12, 2], [12, 62], [9, 72], [5, 77], [0, 77]], {}, iron, 24), 0, -102, 0)), PLUG(i), y, PZ - 14)));

  // Head receiver on a hook at the right side.
  const arcBand = Array.from({ length: 25 }, (_, i) => { const a = -.35 + i * (P + .5) / 24; return [Math.cos(a) * 74, Math.sin(a) * 88]; }), HY = 1000, X = W / 2;
  const head = group(at(turn(cyl(2.6, 2.6, 44, brass, 12), 0, 0, -P / 2), X, HY + 80, 20), at(k.ball(4.6, brass, 14), X + 44, HY + 80, 20), at(turn(cyl(9, 9, 3, brass, 20), 0, 0, -P / 2), X, HY + 80, 20), at(turn(extrude([...arcBand, ...arcBand.map(([a, b]) => [a * 1.022, b * 1.02]).reverse()], 13, { tone: .7 }), 0, P / 2, 0), X + 26, HY - 6, 20),
    at(turn(revolve([[0, 0], [24, 0], [27, 3], [27, 14], [29, 16], [29, 21], [22, 25], [8, 23], [0, 20]], { crease: .8 }, dark, 40), -P / 2), X + 30, HY - 36, 20 + 70), at(turn(cyl(17, 17, 6, { tone: .6 }, 28), P / 2), X + 28, HY - 32, 20 - 72),
    tube([[X + 30, HY - 62, 82], [X + 32, HY - 120, 86], [X + 34, HY - 260, 96], [X + 30, 560, 130], [X + 22, 556, 180], [X + 9, 590, 210], [X - 6, 612, 214], [X - 14, 622, 214]], 2.4, { tone: .4 }, 90, 8), at(cyl(5, 5, 12, brass, 14), X - 14, SY - 34, 214));

  // Line wires: a terminal board and one bundle for each ten lines, with a branch to each jack.
  const wires = group(at(box(300, 90, 14, { tone: .6 }), 0, 1730, -100), many(cyl(3, 3, 8, {}, 10).geometry.rotateX(P / 2), Array.from({ length: 50 }, (_, i) => [COL[Math.floor(i / 10)] - 20 + (i % 5) * 10, 1762 + (i % 10 > 4 ? 26 : 0), -93]), brass),
    COL.map(x => [tube([[x, 1762, -88], [x, 1730, -70], [x, 1690, -52], [x, 1400, -50], [x, 1120, -44], [x, 960, -40], [x, 790, -40]], 6, { tone: .7 }, 60, 10), many(tube([[0, 0, 0], [0, 6, 20], [0, 9, 46], [0, 8.6, 58]], 1.1, {}, 10, 5).geometry, Array.from({ length: 10 }, (_, r) => [x, jackY(r), -36]), { tone: .7 }), many(tube([[0, 0, 0], [6, 4, 20], [9, 4, 36], [8, 2, 42]], 1.1, {}, 10, 5).geometry, Array.from({ length: 10 }, (_, r) => [x + 3, dropY(r), -46]), { tone: .7 })]));

  return assembly({ id: 'switchboard', name: 'Manual switchboard', dims: [.356, 1.854, .48], parts: [
    part('Cabinet', 'A tall wooden case. Several can stand side by side.', cabinet, [0, 0, 0]),
    part('Line drops', 'One for each line. When a caller cranks the telephone, a shutter falls and shows the number.', drops, [0, 0, F], [0, 0, 420]),
    part('Line jacks', 'One socket for each line. The plug of a cord fits in it.', jacks, [0, 0, F], [0, 0, 420]),
    part('Clearing-out drops', 'One for each pair of cords. The shutter falls when the call is over.', clearing, [0, 0, F], [0, 0, 420]),
    part('Line wires', 'Bring the lines from outside to the jacks and the drops.', wires, [0, 0, 0], [0, 0, -520]),
    part('Shelf', 'Holds the plugs and the keys in front of the operator.', shelf, [0, 0, 0], [0, 0, 560]),
    part('Keys', 'With these the operator listens to a line or rings its bell.', keys, [0, 0, 0], [0, 190, 0], [0, 190, 560]),
    part('Cord pairs', 'Two plugs joined by a cord. One goes to the caller, the other to the person called.', pairs, [0, 0, 0], [0, 0, 1000]),
    part('Cord weights', 'Pull each cord back below the shelf after the call.', weights, [0, 0, 0], [0, 0, 1000], [0, -230, 1000]),
    part('Head receiver', 'Lets the operator hear the caller and keeps both hands free.', head, [0, 0, 0], [240, 0, 0]),
  ] });
};
