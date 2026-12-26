// The Marconi 10-inch coil transmitter with its tuned circuit, as on ships from about 1902, in millimeters. The coil lies along x, the hammer break is at +x, the spark rods look towards +z.
// Published: the coil on its base is 630 x 330 x 310 mm (Radiomuseum 307200), 358 primary turns, 54 000 secondary turns in 116 sections, 140 sheets of foil in the condenser (Handbook of 1914).
// In proportion from Fig. 247 of the handbook and from a photograph of a ship set (jproc.ca): the split of the coil, the six Leyden jars in their tray, the box of the coupling coil and the key. The coil winding inside follows the drawings of the transmitting jiggers of 1898 and 1900.
// Drawn simpler: the casing is cut open, and one disc stands for four of the 116 sections.
import { arc, disc, rect, plan } from './plan.js';
export const meta = {
  id: 'sparkgap', name: 'Spark transmitter', tier: '1900s',
  caption: 'A Marconi 10-inch coil set, as ships carried it from about 1902. Every spark between the two balls sends a short burst of radio waves.',
  source: ['https://www.radiomuseum.org/r/marconiusa_induction_coil.html', 'https://archive.org/details/handbookoftechni00hawk', 'https://jproc.ca/britishmarconi/10_inch_coil_uk.html', 'https://jproc.ca/britishmarconi/jigger.html'],
  view: { height: 1.8, radius: 1.95, target: [-0.328, 0.509, -0.181] },
};
export default k => {
  const { T, KIND, group, at, turn, box, cyl, ball, washer, revolve, many, tube, helix, extrude, assembly } = k, { flat, mm, part } = plan(k), P = Math.PI;
  const X = o => turn(o, 0, 0, -P / 2), Z = o => turn(o, P / 2, 0, 0), wood = { tone: .42 }, ebony = { tone: .1 }, brass = { tone: .8 }, ivory = { tone: .98 }, iron = { tone: .55 };
  const cx = -55, cy = 212;                                       // middle of the coil
  /** Plate in y and z, from x = 0 to h. The outline is [z, y]. */
  const plate = (pts, h, hint, holes = []) => { const m = extrude(pts, h, hint, holes); m.geometry.rotateY(-P / 2).translate(h / 2, 0, 0); return m; };
  /** Binding post: foot, body and a milled nut. */
  const post = (h = 24, hint = brass) => group(cyl(6.5, 6.5, 3, hint, 20), cyl(4.6, 4.6, h * .6, hint, 20), cyl(2, 2, h, hint, 10), at(cyl(6.4, 6.4, 5, hint, 20), 0, h * .68, 0));
  /** A lead with a coiled middle from a to b that sags. */
  const lead = (a, b, R, n, sag, hint, r = 1.3) => {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), side = new T.Vector3(-d.z, 0, d.x).normalize(), up = side.clone().cross(d).normalize().negate(), pts = [], M = n * 12;
    for (let i = 0; i <= M; i++) { const t = i / M, w = Math.min(1, 9 * Math.min(t, 1 - t)) ** 2, q = t * n * 2 * P; pts.push(A.clone().addScaledVector(d, t).add(new T.Vector3(0, -sag * 4 * t * (1 - t), 0)).addScaledVector(side, Math.sin(q) * R * w).addScaledVector(up, (Math.cos(q) - 1) * R * w)); }
    return tube(pts, r, hint, M, 6);
  };

  // Base of mahogany, open below, with the reversing switch at its front right corner.
  const step = (w, d, y, h, hint = wood) => at(flat(rect(w, d, 3), h, hint, [rect(w - 44, d - 44, 2)]), 0, y, 0);
  const base = group(step(630, 330, 0, 14), step(598, 298, 14, 76), at(flat(rect(616, 316, 6), 6, wood), 0, 90, 0), at(flat(rect(602, 302, 6), 8, wood), 0, 96, 0), at(flat(rect(96, 26, 2), 1.2, brass), -60, 104, 128),
    at(group(at(X(cyl(15, 15, 44, ivory, 40)), -22, 25, 0), at(X(cyl(4, 4, 70, brass, 14)), -35, 25, 0), [-1, 1].map(s => group(at(box(5, 34, 16, brass), s * 27, 0, 0), at(box(18, 4, 18, brass), s * 33, 0, 0))), [-1, 1].map(s => group(at(box(13, 32, 2.2, brass), 0, 0, s * 17.2), at(box(13, 3, 14, brass), 0, 0, s * 23))),
      many(box(16, 11, 2.4), [[0, 19.5, 15], [0, 19.5, -15]], { tone: .7 }), at(ball(8, brass, 20), 35, 25, 0), at(turn(group(cyl(5, 6, 42, ivory, 20)), .7, 0, -.35), 36, 28, 0)), 238, 104, 116));
  const sheet = flat(rect(450, 200, 2), 1.1, { tone: .5 }).geometry, condenser = group(many(sheet, Array.from({ length: 14 }, (_, i) => [0, 6 + i * 3.6, 0]), { tone: .95 }), many(sheet, Array.from({ length: 13 }, (_, i) => [0, 7.8 + i * 3.6, 0, 0, .985, 1, .97]), { tone: .35 }), at(box(470, 5, 216, wood), 0, 0, 0), at(box(470, 5, 216, wood), 0, 55, 0),
    [-150, 150].map(x => group([-1, 1].map(s => at(box(26, 60, 2.4, { tone: .7 }), x, 0, s * 109.2)), at(box(26, 2.4, 220.8, { tone: .7 }), x, 60, 0))), [-1, 1].map(s => at(box(9, 34, 60, brass), s * 229, 12, 0)));

  // Primary coil: a bundle of iron wires, one winding of thick wire, and the hard rubber tube around it.
  const rods = [[0, 0, 0]]; for (let q = 1; q <= 4; q++) for (let i = 0; i < q * 6; i++) { const a = i * P / (3 * q); rods.push([Math.cos(a) * q * 4.9, 0, Math.sin(a) * q * 4.9]); }
  const primary = group(X(many(cyl(2.4, 2.4, 496, {}, 8), rods, { tone: .6 })), at(X(cyl(22, 22, 460, iron, 32)), 14, 0, 0), at(X(revolve([[26, 0], [40, 0], [40, 22], [36, 22], [36, 456], [40, 456], [40, 478], [26, 478]], {}, ebony, 44)), 5, 0, 0),
    at(X(many(washer(38.6, 34.5, 4, {}, 40).geometry, Array.from({ length: 95 }, (_, i) => [0, 27.4 + i * 4.56, 0]), { tone: .72, accent: 2 })), 5, 0, 0));

  // Secondary coil: the hard rubber case, cut open to show the sections, on two blocks.
  const open = { open: 1.75, start: -P / 5 - .875 }, hole = disc(0, 0, 40, 40);
  const shell = [[42, -28], [60, -28], [60, 0], [96, 0], [96, 13], [88.5, 13], [88.5, 357], [96, 357], [96, 370], [60, 370], [60, 398], [42, 398], [42, 391], [84.5, 365], [84.5, 5], [42, -1]];
  const block = flat([...arc(0, 0, 68, P, 2 * P, 24), [68, 108], [-68, 108]], 22, ebony, [disc(0, 0, 60.4, 44)]).geometry.rotateX(P / 2).rotateY(P / 2);
  const secondary = group(at(X(revolve(shell, open, ebony, 72)), -185, 0, 0), at(X(many(washer(82, 43, 9.4, {}, 60).geometry, Array.from({ length: 29 }, (_, i) => [0, 6 + i * 12.35, 0]), { tone: .7, accent: 1 })), -185, 0, 0), at(X(many(washer(83.6, 43, 1.5, {}, 60).geometry, Array.from({ length: 28 }, (_, i) => [0, 16.2 + i * 12.35, 0]), { tone: .97 })), -185, 0, 0),
    [-212, 190].map(x => at(k.mesh(block, ebony), x, 0, 0)), [-179, 179].map(x => at(post(16), x, 95, 0)));

  // Hammer break: spring with iron head, the platinum points, the brass pillar with its screws, and six terminals.
  const pillar = flat([[-20, 0], [20, 0], [10, -122], [-10, -122]], 7, brass, [disc(0, -36, 5, 16), disc(0, -108, 5, 16)]).geometry.rotateX(P / 2).rotateY(P / 2);
  const mill = (r, h, hint = brass) => group(cyl(r, r, h, hint, 36), many(box(1, h, 1.4), Array.from({ length: 36 }, (_, i) => [Math.cos(i * P / 18) * r, 0, -Math.sin(i * P / 18) * r, i * P / 18]), { tone: .5, eachId: false }));
  const interrupter = group(at(flat(rect(100, 150, 3), 4, ebony), 0, 0, -12), at(box(3, 124, 24, { tone: .7 }), -24, 4, 0), at(box(22, 7, 26, brass), -16, 4, 0), at(X(cyl(14, 14, 13, iron, 32)), -37, 108, 0),
    at(X(group(cyl(6, 6, 6, brass, 24), at(cyl(3.2, 3.2, 3.4, { kind: KIND.signal, tone: .5 }, 16), 0, 6, 0))), -21, 108, 0), at(X(group(cyl(3.2, 3.2, 3.4, { kind: KIND.signal, tone: .5 }, 16), at(cyl(4.4, 4.4, 50, brass, 20), 0, 3.4, 0), at(mill(15, 5), 0, 22.4, 0), at(mill(12, 11), 0, 42, 0))), -11, 108, 0), at(k.mesh(pillar, brass), 5, 4, 0), at(box(26, 7, 42, brass), 8, 4, 0),
    at(X(group(cyl(3, 3, 72, iron, 16), at(cyl(6, 6, 6, brass, 20), 0, -5, 0), at(mill(19, 9, ebony), 0, 60, 0), at(washer(16, 11, 1, brass, 32), 0, 69, 0))), -22, 40, 0),
    [[-34, 42], [-34, -64], [-8, 42], [-8, -64], [30, 42], [30, -64]].map(([x, z]) => at(post(26), x, 4, z)), [-34, -8].map(x => at(Z(group(cyl(1.8, 1.8, 20, { tone: .6 }, 10), at(cyl(5, 5, 11, ebony, 16), 0, 16, 0))), x, 14, 42)));

  // Spark gap: two pillars, the rods with handles and balls, and the coiled leads from the secondary.
  const px = 180, gap = group([-1, 1].map(s => group(at(revolve([[0, 0], [20, 0], [20, 5], [17, 9], [13, 146], [0, 146]], {}, ebony, 32), s * px, 0, 0), at(revolve([[0, 146], [11, 146], [11, 188], [7, 197], [4, 199], [0, 199]], {}, brass, 28), s * px, 0, 0), at(ball(7.5, brass, 20), s * px, 202, 0), at(Z(cyl(2.4, 2.4, 16, brass, 10)), s * px, 160, 8), at(Z(cyl(5.6, 5.6, 4, brass, 18)), s * px, 160, 22),
    at(X(cyl(3.6, 3.6, px + 48, brass, 16)), s > 0 ? 21 : -px - 69, 181, 0), at(X(cyl(8.5, 8.5, 46, ebony, 24)), s > 0 ? px + 58 : -px - 104, 181, 0), at(ball(13, { kind: KIND.signal, tone: .5 }, 28), s * 21, 181, 0), lead([s * (px + 1), 168, -11], [s * 179, 216, -116], 4, 11, 12, { tone: .75 }))));

  // Six Leyden jars in a tray that is lined with metal. The middle rods of each row are joined by a bar.
  const spots = [-108, 0, 108].flatMap(x => [-54, 54].map(z => [x, z])), jars = group(flat(rect(362, 242, 3), 10, wood), at(flat(rect(362, 242, 3), 84, wood, [rect(342, 222, 2)]), 0, 10, 0), at(flat(rect(341, 221, 2), 2, { tone: .9 }), 0, 10, 0),
    many(revolve([[0, 0], [48, 0], [49, 3], [49, 150], [44, 160], [41, 164], [41, 182], [44, 186], [0, 186]], {}, {}, 40).geometry, spots.map(([x, z]) => [x, 12, z]), { tone: .96, kind: KIND.glass }), many(washer(49.8, 48.6, 118, {}, 40), spots.map(([x, z]) => [x, 12.5, z]), { tone: .6 }),
    many(revolve([[0, 0], [47, 0], [47, 5], [42, 8], [0, 9]], {}, {}, 36).geometry, spots.map(([x, z]) => [x, 198, z]), wood), many(cyl(3.2, 3.2, 78, {}, 12), spots.map(([x, z]) => [x, 206, z]), brass), many(cyl(8, 8, 7, {}, 20), spots.map(([x, z]) => [x, 272, z]), brass), many(cyl(6.5, 6.5, 14, {}, 20), spots.map(([x, z]) => [x, 252, z]), brass),
    [-54, 54].map(z => at(box(240, 9, 6, brass), 0, 258, z)), lead([116, 262, 54], [286, 266, 71], 9, 12, 10, { tone: .75 }, 1.6), lead([-116, 262, -54], [-110, 342, -168], 9, 9, 8, { tone: .75 }, 1.6));

  // Coupling coil: a square wooden frame, a primary of one thick turn and a secondary of eight turns. Its box is lifted off.
  const loop = (h, z, r, hint) => { const pts = rect(2 * h, 2 * h, 26, 0, 0, 4).map(([x, y]) => new T.Vector3(x, y, z)), c = new T.CatmullRomCurve3(pts, true, 'centripetal'); return k.mesh(new T.TubeGeometry(c, 96, r, 8, true), hint); };
  const frame = extrude(rect(316, 316, 16), 104, { tone: .75 }, [rect(272, 272, 3)]);
  const jigger = group([-140, 140].map(x => at(box(34, 28, 190, wood), x, 0, 0)), at(box(404, 8, 132, wood), 0, 28, 0), at(frame, 0, 196, 0), Array.from({ length: 8 }, (_, i) => at(loop(161.6, 0, 4, { tone: .5, accent: 2 }), 0, 196, -46 + i * 9.6)), at(loop(163.5, 0, 7, { tone: .5, accent: 1 }), 0, 196, 42));
  const lid = rect(420, 148, 4), cover = group(flat(rect(408, 136, 2), 366, { tone: .5 }, [rect(388, 116, 1)]), at(flat(lid, 12, { tone: .5 }), 0, 366, 0), [-110, 110].map(x => at(Z(group(cyl(14, 14, 5, ebony, 24), cyl(5, 5, 26, brass, 16), at(cyl(9, 9, 6, brass, 20), 0, 16, 0))), x, 310, 68)), [-60, 160].map(x => at(group(cyl(15, 15, 5, ebony, 24), cyl(5, 5, 24, brass, 16), at(cyl(9, 9, 6, brass, 20), 0, 14, 0)), x, 378, 0)));
  // The lead from the box to the right pillar of the spark gap. It ends free when the set is taken apart.
  const long = mm(tube([[110, 324, 90], [150, 300, 110], [230, 330, 60], [330, 352, 10], [520, 352, 0], [640, 346, 60], [676, 300, 200], [655, 270, 298]], 2.6, { tone: .75 }, 90, 8)), short = mm(tube([[110, 324, 90], [122, 296, 104], [128, 262, 98], [124, 224, 90], [128, 190, 96]], 2.6, { tone: .75 }, 40, 8));
  const swap = p => ({ ...p, node: group(p.node, long, short), bend: t => { long.visible = t < .004; short.visible = !long.visible; } });

  // Morse key on its own board, with the two wires to the base of the coil.
  const key = group(flat(rect(104, 184, 3), 8, wood), at(flat(rect(92, 170, 3), 26, wood), 0, 8, 0), at(group([-1, 1].map(s => at(box(5, 26, 16, brass), s * 13, 0, 0)), at(box(34, 4, 24, brass), 0, 0, 0), at(X(cyl(3, 3, 40, brass, 14)), -20, 19, 0)), 0, 34, 0), at(box(12, 9, 142, brass), 0, 49, 4), at(cyl(5, 5, 14, brass, 16), 0, 58, 68), at(revolve([[0, 0], [15, 0], [21, 8], [21, 13], [13, 17], [0, 17]], {}, ebony, 32), 0, 70, 68),
    at(cyl(6, 6, 9, brass, 18), 0, 34, 50), at(cyl(3, 3, 5, { kind: KIND.signal, tone: .5 }, 12), 0, 43.4, 50), at(group(cyl(3, 3, 28, brass, 12), at(cyl(8, 8, 6, brass, 20), 0, 25, 0)), 0, 34, -56), at(post(24), 30, 34, -66), at(post(24), -30, 34, -66),
    [-1, 1].map(s => tube([[s * 30, 46, -66], [s * 26 - 6, 44, -92], [s * 6 - 32, 62, -118], [s * 5 - 42, 122, -146], [s * 5 - 42, 116, -212], [s * 8 - 20, 114, -246], [s * 13 + 6, 119, -263]], 2.2, { tone: .25 }, 60, 8)));

  // Aerial lead through a deck insulator, and the earth lead to a plate on the ship's side.
  const wires = group(tube([[160, 398, 0], [168, 430, 0], [140, 455, 0], [120, 490, 0], [120, 540, 0]], 4, { tone: .3 }, 50, 10), at(group(revolve([[4, 0], [17, 0], [17, 70], [44, 70], [44, 80], [17, 80], [17, 150], [4, 150]], {}, ebony, 40), at(cyl(4.6, 4.6, 184, brass, 16), 0, -14, 0), at(cyl(11, 11, 7, brass, 6), 0, 150, 0), at(cyl(9, 9, 5, brass, 20), 0, 163, 0)), 120, 530, 0),
    tube([[-60, 398, 0], [-90, 420, 0], [-210, 412, 0], [-246, 340, 0], [-250, 120, 0], [-262, 14, 10], [-290, 11, 14]], 4, { tone: .3 }, 70, 10), at(group(flat(rect(110, 110, 4), 6, { tone: .6 }), at(cyl(11, 11, 6, brass, 6), 0, 6, 0), at(cyl(5, 5, 18, brass, 14), 0, 6, 0)), -300, 0, 14));

  const J = -530, B = -190;
  return assembly({ id: 'sparkgap', name: 'Spark transmitter', dims: [1.2, .78, .75], parts: [
    part('Spark gap', 'Two brass balls on rods. At high voltage a spark jumps between them, and the gap sets how strong it is.', gap, [cx, 104, 118], [0, 130, 215]),
    part('Secondary coil', 'A very long, thin copper wire in many flat sections. It gives the high voltage. The hard rubber case is drawn cut open.', secondary, [cx, cy, 0], [60, 400, 0]),
    part('Primary coil', 'One short, thick wire around a bundle of iron wires. The current from the battery makes it a magnet.', primary, [cx - 243, cy, 0], [60, 400, 0], [610, 400, 0]),
    part('Interrupter', 'A springy hammer that the magnet pulls. It stops and starts the battery current about fifty times a second.', interrupter, [242, 104, -10], [90, 280, 0]),
    part('Base', 'A mahogany box that carries the coil. The ivory switch on it turns the battery current off or around.', base, [0, 0, 0], [0, 145, 0]),
    part('Condenser', 'Sheets of tinfoil with varnished paper between them, hidden in the base. It saves the contacts of the interrupter from burning.', condenser, [0, 20, 0], [0, 0, 140]),
    part('Morse key', 'The operator presses it for the short and long signals of Morse code.', key, [215, 0, 300], [140, 0, 50]),
    part('Leyden jars', 'Six glass jars with metal foil inside and outside. They store the charge for each spark.', jars, [J, 0, 40], [-40, 0, 230]),
    part('Coupling coil', 'Two windings on a wooden frame, which Marconi called a jigger. It hands the oscillations on to the aerial.', jigger, [J, 0, B], [-100, 0, 0]),
    swap(part('Coil box', 'A teak box with brass terminals that covers the coupling coil.', cover, [J, 36, B], [-100, 400, 0])),
    part('Aerial and earth leads', 'One wire goes up through a rubber insulator to the aerial, the other to the metal of the ship.', wires, [J, 36, B], [-100, 400, 0]),
  ] });
};
