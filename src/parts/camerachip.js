// The Raspberry Pi Camera Module 3 (2023) with the Sony IMX708 sensor, in millimeters. It lies on its back with the lens up (+y); the cable leaves at +x.
// Published (mechanical drawing of the board and data sheet TNBA1392 of the sensor assembly): board 25 by 23.862 by 1.12, four holes of 2.2, camera block 10.8 by 10.8, body height 3.875,
// 5.97 to the tip of the lens, lens tip 5.75 wide, 6 plastic lenses, flexible tail with a 30-pin plug, cable socket 19.61 by 5.71 by 2.75, picture of 4608 by 2592 pixels of 0.0014.
// Not published: the inside of the focus motor (typical for a motor with open control), the forms of the lenses, the wires around the sensor, and the places of the small parts on the board. The cable is 200 long and is drawn shorter.
// The sensor corner is drawn about 800 times larger than it is, with 8 by 8 pixels. It grows out of the sensor when the model comes apart.
import { arc, disc, rect, plan } from './plan.js';
export const meta = {
  id: 'camerachip', name: 'Camera module', tier: '2020s',
  caption: 'A small camera for a Raspberry Pi computer. Phone cameras are built in the same way.',
  source: ['https://pip.raspberrypi.com/categories/1207-design-files', 'https://datasheets.raspberrypi.com/camera/camera-module-3-product-brief.pdf'],
  view: { height: .078, radius: .07, target: [.004, .0205, .002] },
};
export default k => {
  const { KIND, at, turn, box, cyl, washer, revolve, many, tube, bar, slab, extrude, assembly } = k, { flat, part, mm } = plan(k), group = (...c) => k.group(c.flat(9)), P = Math.PI;
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), S = 10.8, four = [0, 1, 2, 3];
  const oct = (a, c) => [[a, c], [c, a], [-c, a], [-a, c], [-a, -c], [-c, -a], [c, -a], [a, -c]], steel = { tone: .85 }, gold = { tone: .9 }, copper = { tone: .7, accent: 3 };

  // Six lenses of plastic, from the outside to the sensor. Each has a flat rim; the bodies are bent as in a phone lens. They spread when the model comes apart.
  const dome = (r, rim, t0, up, down, wave = 0) => { const n = 12, f = (h, s) => i => { const q = i / n; return [r * q, s + h * (1 - q * q) + wave * Math.sin(q * P) * (s ? 1 : .6)]; }, top = each(n + 1, f(up, t0)), low = each(n + 1, f(down, 0)); return [...low, [rim, down * 0], [rim, t0], ...top.reverse()]; };
  const kinds = [[1.35, 1.75, .42, .62, .06, 0], [1.45, 1.9, .24, .1, .2, 0], [1.6, 2.1, .3, .14, .02, 0], [1.9, 2.4, .32, -.14, -.02, .05], [2.3, 2.85, .34, .12, .16, -.16], [2.85, 3.3, .42, -.06, .1, .26]], seat = [8.92, 8.38, 7.84, 7.28, 6.68, 6.06];
  const glass = kinds.map((q, i) => mm(group(revolve(dome(...q), { crease: .8 }, { kind: KIND.glass, tone: .62 + (i & 1) * .22 }, 56), at(washer(q[1] + .04, q[0] + .02, .05, { tone: .1 }, 48), 0, q[2] + .005, 0)))), lenses = k.group(glass);
  const spread = t => glass.forEach((g, i) => { g.position.y = (seat[i] - seat[5] + (5 - i) * 2.55 * t) / 1000; }); spread(0);
  // Steps inside the barrel hold the lenses; a thread outside screws into the lens holder. It is whole in the closed camera and cut open when it is out.
  const thread = each(5, i => [[3.8, 6.0 + i * .3], [3.68, 6.12 + i * .3]]).flat();
  const tubeWall = [...thread, [3.8, 7.5], [3.62, 7.7], [2.875, 8.15], [2.875, 9.75], [2.6, 10.29], [1.25, 10.29], [1.02, 9.95], [1.42, 9.86], [1.8, 9.84], [1.8, 8.9], [1.96, 8.88], [1.96, 8.36], [2.16, 8.34], [2.16, 7.82], [2.46, 7.8], [2.46, 7.26], [2.9, 7.24], [2.9, 6.66], [3.35, 6.64], [3.35, 5.95], [3.72, 5.95]], barrel = [0, P * .62].map(open => mm(group(revolve(tubeWall, { open, crease: .8 }, { tone: .16 }, 72)))), show = t => barrel.forEach((o, i) => { o.visible = (t > .01) === !!i; }); show(0);

  // Focus motor. The cover is a steel can that also leads the field of the four corner magnets back.
  const can = group(at(flat(rect(S, S, .5), .2, steel, [disc(0, 0, 4.32, 48)]), 0, 7.995, 0), at(flat(rect(S, S, .5), 2.35, steel, [rect(S - .5, S - .5, .3)]), 0, 5.645, 0), at(washer(4.62, 4.32, .06, { tone: .6 }, 48), 0, 8.195, 0), many(box(1.5, .05, .4), four.map(i => { const a = P / 4 + i * P / 2; return [5.75 * Math.cos(a), 8.19, 5.75 * Math.sin(a), P / 2 - a]; }), { tone: .5, eachId: false }), b(1, .05, .45, -4.6, 8.19, 4.7, { tone: .08 }));
  const leaf = (ends = []) => group(flat(rect(10.2, 10.2, .4), .07, gold, [oct(4.92, 3.6)]), flat(disc(0, 0, 4.36, 48), .07, gold, [disc(0, 0, 3.92, 48)]), four.map(i => at(turn(tube([[4.1, .035, 1.3], [4.5, .035, 1.6], [4.72, .035, .9], [4.5, .035, .2], [4.72, .035, -.5], [4.55, .035, -1.3], [4.72, .035, -2], [5, .035, -2.3]], .055, gold, 48, 6), 0, i * P / 2, 0), 0, 0, 0)), ends);
  const magnet = four.map(i => { const a = i * P / 2, m = flat([[3.02, 4.62], [4.62, 3.02], [5.02, 3.42], [5.02, 5.02], [3.42, 5.02]], 1.5, { tone: .42 }), n = at(flat([[3.02, 4.62], [4.62, 3.02], [4.9, 3.3], [3.3, 4.9]], .04, { tone: .9 }), 0, 1.5, 0); return turn(group(m, n), 0, a, 0); });
  const ring = flat(rect(10.2, 10.2, .4), .16, { tone: .7 }, [oct(4.72, 3.42)]), magnets = group(magnet, at(ring, 0, -.16, 0));
  const turns = 9, holder = group(revolve([[3.84, 0], [4.12, 0], [4.12, 1.95], [3.84, 1.95], ...each(5, i => [[3.74, 1.8 - i * .32], [3.84, 1.64 - i * .32]]).flat()], {}, { tone: .28 }, 64), at(flat(oct(4.34, 2.72), .14, { tone: .28 }, [disc(0, 0, 4.06, 48)]), 0, .02, 0), at(flat(oct(4.34, 2.72), .14, { tone: .28 }, [disc(0, 0, 4.06, 48)]), 0, 1.58, 0),
    each(turns, i => at(flat(oct(4.46, 2.8), .115, { tone: i & 1 ? .72 : .58, accent: 1 }, [disc(0, 0, 4.1, 40)]), 0, .2 + i * .15, 0)), four.map(i => { const a = i * P / 2; return turn(b(.7, .3, .7, 4.1, 1.75, 0, { tone: .28 }), 0, a, 0); }), tube([[4.4, .3, 1.4], [4.6, .1, 1.7], [4.5, -.02, 2]], .05, copper, 12, 6));
  const base = group(flat(rect(S, S, .5), .42, { tone: .3 }, [disc(0, 0, 3.7, 48)]), many(box(.72, .5, .72), [-1, 1].flatMap(x => [-1, 1].map(z => [x * 4.9, .42, z * 4.9])), { tone: .3 }), at(leaf(), 0, .5, 0), many(box(.12, .9, .7), [[-5.44, -.45, -2.4], [-5.44, -.45, 2.4]], { tone: .95 }));

  // Infrared filter in its frame. The frame stands over the chip and its wires.
  const frame = group(at(flat(rect(S, S, .5), .2, { tone: .22 }, [rect(7.3, 7.9, .3)]), 0, .5, 0), flat(rect(S, S, .5), .5, { tone: .22 }, [rect(8.6, 9.6, .3)]), at(flat(rect(7.3, 7.9, .3), .12, { tone: .22 }, [rect(4.7, 7.2, .3)]), 0, .42, 0), at(slab(6.9, .2, 7.7, .2, { kind: KIND.glass, tone: .75, accent: 2 }), 0, .55, 0));

  // The sensor on its small board, with gold wires all around, the chip that drives the motor, and the flexible tail with its plug.
  const CX = 5.1, CZ = 7.9, w0 = .4, pads = [...each(22, i => [1, (i - 10.5) * .34]), ...each(22, i => [-1, (i - 10.5) * .34])], ends = [...each(12, i => [1, (i - 5.5) * .38]), ...each(12, i => [-1, (i - 5.5) * .38])];
  const wire = (a, z) => tube([[a * (CX / 2 - .12), w0 + .2, z], [a * (CX / 2 + .08), w0 + .42, z], [a * (CX / 2 + .4), w0 + .3, z], [a * (CX / 2 + .62), w0 + .01, z]], .03, copper, 8, 5);
  const wireZ = (a, x) => tube([[x, w0 + .2, a * (CZ / 2 - .1)], [x, w0 + .34, a * (CZ / 2 + .08)], [x, w0 + .01, a * (CZ / 2 + .36)]], .03, copper, 6, 5);
  const tail = extrude([[-4.4, .1], [-7, .14], [-8.2, .42], [-8.9, .5], [-8.9, .63], [-8.1, .55], [-6.9, .27], [-4.4, .23]], 7, { tone: .55, accent: 3 });
  const sensor = group(flat(rect(S, S, .5), w0, { tone: .4 }), b(CX, .2, CZ, 0, w0, 0, { tone: .3 }), b(3.66, .03, 6.48, .15, w0 + .2, 0, { kind: KIND.signal, tone: .55, accent: 1 }), pads.map(([a, z]) => wire(a, z)), ends.map(([a, x]) => wireZ(a, x)), many(box(.22, .02, .16), [...pads.map(([a, z]) => [a * (CX / 2 + .62), w0, z]), ...ends.map(([a, x]) => [x, w0, a * (CZ / 2 + .36), P / 2])], { ...gold, eachId: false }),
    b(1, .3, 1.6, 4.3, w0, -3.2, { tone: .1 }), b(.9, .3, 1.2, 4.3, w0, -.8, { tone: .1 }), many(box(.5, .3, .9), [[4.35, w0, 1], [4.35, w0, 2.4], [4.35, w0, 3.8], [-4.35, w0, 3.6], [-4.35, w0, -3.6]], { tone: .85 }), at(tail, 0, 0, .32),
    at(flat(rect(4, 8.9, .4), .45, { tone: .4 }), -10.7, .3, 1.29), b(1.7, .55, 7.2, -10.7, -.25, 1.29, { tone: .15 }), many(box(2.3, .12, .16), each(15, i => [-10.7, .16, 1.29 + (i - 7) * .4]), { ...gold, eachId: false }), b(2.6, .02, 3.4, -10.7, .75, -.6, { tone: .8 }));

  // One corner of the sensor, much larger. Each layer ends farther back than the one below it, so that all are visible.
  const N = 8, Q = .92, cell = (i, j) => [(i - (N - 1) / 2) * Q, (j - (N - 1) / 2) * Q], grid = each(N * N, n => [n % N, n / N | 0]), L = N * Q, color = (i, j) => { const a = i >> 1 & 1, c = j >> 1 & 1; return a === c ? 0 : a ? 1 : 2; };
  const layer = { logic: grid, pixel: grid.filter(([, j]) => j < 7), filter: grid.filter(([, j]) => j < 5), lens: grid.filter(([, j]) => j < 3) }, put = (list, y) => list.map(([i, j]) => { const [x, z] = cell(i, j); return [x, y, z]; });
  const corner = group(b(L + .2, 1, L + .2, 0, 0, 0, { tone: .35 }), many(box(.42, .06, 1), each(24, i => [(i % 8 - 3.5) * .9, 1, 3.5 - (i >> 3) * .16, 0, 1, 1, .1]), { ...gold, eachId: false }), many(box(.05, .5, .3), each(18, i => [L / 2 + .1, .25, (i - 8.5) * .4]), { tone: .9, eachId: false }), many(cyl(.12, .12, .4, {}, 10), put(grid.filter(([, j]) => j < 8), 1), { tone: .9, accent: 3 }),
    at(flat(rect(L + .2, 7 * Q + .1, .02, 0, -Q / 2), .34, { tone: .62 }), 0, 1.4, 0), many(box(Q - .14, 1.1, Q - .14), put(layer.pixel, 1.74), { kind: KIND.signal, tone: .7 }), at(flat(rect(L + .2, 7 * Q + .1, .02, 0, -Q / 2), 1.02, { tone: .12 }, layer.pixel.map(([i, j]) => { const [x, z] = cell(i, j); return rect(Q - .12, Q - .12, .02, x, z, 1); })), 0, 1.74, 0),
    [[0, { tone: .95 }], [1, { tone: .55, accent: 1 }], [2, { tone: .4, accent: 2 }]].map(([c, hint]) => many(box(Q - .05, .5, Q - .05), put(layer.filter.filter(([i, j]) => color(i, j) === c), 2.86), hint)),
    many(revolve([[0, 0], [.45, 0], [.43, .14], [.34, .3], [.2, .39], [0, .42]], { crease: .3 }, {}, 14), put(layer.lens, 3.36), { kind: KIND.glass, tone: .9 }));

  // Circuit board with four holes, its two sockets, and the parts that make the voltages and the clock.
  const PX = -2.469, hole = [[-12.4, -10.5], [-12.4, 10.5], [.1, -10.5], [.1, 10.5]], comp = (list, w, h, d, hint) => many(box(w, h, d), list.map(([x, z, r = 0]) => [x, 3.87, z, r]), hint);
  const board = group(at(flat(rect(23.862, 25, 2, PX, 0), 1.12, { tone: .45 }, hole.map(([x, z]) => disc(x, z, 1.1, 24))), 0, 2.75, 0), hole.map(([x, z]) => [3.86, 2.73].map(y => at(washer(2.375, 1.1, .03, gold, 32), x, y, z))), b(10, .45, 10, 0, 3.87, 0, { tone: .75 }),
    b(1.7, .2, 7.6, -10.7, 3.87, 1.29, { tone: .15 }), many(box(2.6, .08, .16), each(15, i => [-10.7, 3.87, 1.29 + (i - 7) * .4]), { ...gold, eachId: false }),
    comp([[4.5, 7.4], [4.5, 10.2], [7.4, -9.6]], 1.6, 1, 2.8, { tone: .1 }), comp([[4.5, 7.4], [4.5, 10.2], [7.4, -9.6]].flatMap(([x, z]) => [-1, 1].flatMap(s => [-.95, 0, .95].map(q => [x + s * 1.05, z + q]))), .6, .25, .4, { ...gold, eachId: false }), comp([[7.6, 2.4]], 2.2, 1.1, 2.4, { tone: .28 }), comp([[7.6, -1.6]], 2, .7, 1.6, gold), comp([[7.6, -5], [7.6, -6.6], [4, -9.8]], 1.6, .5, .9, { tone: .3 }), comp([[7.6, 5.2], [7.6, 6.4], [7.6, 7.6], [7.6, 8.8], [4.2, -7.2], [2.9, 7.2], [2.9, 8.4], [-3, 7.4], [-4.4, 7.4], [-5.8, 7.4], [-3, -7.4], [-5, -7.4]], 1, .5, .5, { tone: .85 }), comp([[-8.5, -7.6]], 1.6, .06, 5, { tone: .9 }),
    b(5.5, 2.35, 19.4, 6.6, .4, 0, { tone: .9 }), b(1.2, 2.5, 19.61, 8.86, .1, 0, { tone: .16 }), many(box(1.4, .2, .5), each(15, i => [3.3, 2.55, i - 7]), { ...gold, eachId: false }), many(box(.05, .5, .6), each(15, i => [9.48, .5, i - 7]), { ...gold, eachId: false }));
  // Flat cable with 15 conductors. Its bare ends go into the sockets.
  const path = [[5.2, 1.3], [12, 1.3], [16, 1], [20, .5], [27, .3], [36, .3], [41, .5]], ribbon = (w, t, y, z, hint) => { const m = extrude([...path.map(([x, h]) => [x, h + y]), ...[...path].reverse().map(([x, h]) => [x, h + y + t])], w, hint); return at(m, 0, 0, z); };
  const cable = group(ribbon(16, .14, 0, 0, { tone: .93 }), each(15, i => ribbon(.66, .05, .13, i - 7, { tone: .55 })), b(4.5, .16, 16.02, 7.4, 1.16, 0, { tone: .5, accent: 2 }), b(4.5, .16, 16.02, 38.6, .24, 0, { tone: .5, accent: 2 }), many(box(3.4, .04, .7), each(15, i => [39.4, .6, i - 7]), gold));

  const M = 4.32, grow = t => { const g = big.node; if (g) g.scale.setScalar(.001 * Math.max(.02, t * 1.28)); }, H = 41, far = (y, a = 15) => [[0, H, 0], [-a, H, a], [-a, y, a]];
  const big = part('Sensor corner, enlarged', 'A corner of the sensor, about 800 times larger. From the top: tiny lenses, color filters, light cells, and a chip with circuits.', corner, [1.6, M + .45, -2.6], [0, 12, 0], [14, 12, -15]); big.bend = grow;
  const lens = { name: 'Lenses', note: 'Six small lenses of plastic work together to bring the light to a sharp point.', node: lenses, at: [0, seat[5] / 1000, 0], explode: far(18).map(v => v.map(q => q / 1000)), bend: spread };
  return assembly({ id: 'camerachip', name: 'Camera module', dims: [.025, .0103, .0239], parts: [
    lens,
    { name: 'Lens barrel', note: 'Holds the lenses in line. It is cut open here when it is out of the camera. Its thread screws into the lens holder.', node: k.group(barrel), at: [0, 0, 0], explode: far(4).map(v => v.map(q => q / 1000)), bend: show },
    part('Motor cover', 'A steel cap that holds the motor together and guides the force of the magnets.', can, [0, 0, 0], [0, 38, 0]),
    part('Upper spring', 'A thin sheet of metal with bent arms. It lets the lens move up and down, but not sideways.', leaf(), [0, 7.9, 0], [0, 32.5, 0]),
    part('Lens holder with coil', 'Current in this coil of copper wire moves the lens up or down to focus.', holder, [0, 5.98, 0], [0, 28, 0]),
    part('Magnets', 'Four magnets in the corners. The coil pushes against their field.', magnets, [0, 6.32, 0], [0, 21.5, 0]),
    part('Motor base', 'Carries the motor and a second spring. Two metal legs bring in the current.', base, [0, 5.18, 0], [0, 16.5, 0]),
    part('Infrared filter', 'Stops infrared light, which people cannot see. It would make the colors wrong.', frame, [0, 4.72 - .22, 0], [0, 11, 0]),
    part('Image sensor', 'Turns light into numbers, with 12 million light cells. Fine metal wires connect it to its board.', sensor, [0, M, 0], [0, 4.5, 0]),
    big,
    part('Circuit board', 'Makes three voltages and a clock signal for the sensor, and holds the two sockets.', board, [0, 0, 0]),
    part('Flat cable', 'Takes the picture to the computer. The real cable is 200 mm long and is drawn shorter.', cable, [0, 0, 0], [9, 0, 0]),
  ] });
};
