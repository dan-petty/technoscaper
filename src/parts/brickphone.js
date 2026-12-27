// The Motorola DynaTAC 8000X (approved in 1983, for sale from 1984), in millimeters. The front faces +z, x is the width, y the height.
// Published: 335 high with the antenna, 45 wide and 80 deep, 0.75 kg (Heinz Nixdorf MuseumsForum); 195 without the antenna, 140 for the antenna, and the three boards, the duplex filter,
// the amplifier and the battery along the whole back (teardown of an 80s DynaTAC in EE Times, 2006).
// Not published: the side view, the joints and the keys are in proportion from photos (Radiomuseum, Wikimedia Commons). The places on the boards and the form of the filter and of the charger are typical ones, not measured.
import { arc, disc, rect, plan } from './plan.js';
export const meta = {
  id: 'brickphone', name: 'First handheld cell phone', tier: '1980s',
  caption: 'The Motorola DynaTAC 8000X, the first handheld cell phone that people could buy.',
  source: ['https://owl.museum-digital.de/object/1924', 'https://en.wikipedia.org/wiki/DynaTAC', 'https://www.histo.cat/e/Motorola-DynaTAC-8000-X-S-L-M', 'https://www.radiomuseum.org/r/motorola_cellularbric_phone_dynat.html'],
  view: { height: .585, radius: .5, target: [0, .125, 0] },
};
export default k => {
  const { KIND, at, turn, box, cyl, washer, revolve, many, tube, bar, slab, extrude, weld, assembly } = k, { flat, part } = plan(k), P = Math.PI, W = 45;
  const group = (...c) => k.group(c.flat(9));
  const b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y - h / 2, z + d / 2);                            // a box with its middle at x and y and its back at z
  const lay = (r, h, hint, seg = 24) => turn(cyl(r, r, h, hint, seg), P / 2);                                       // a cylinder that points to the reader
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), plate = (pts, d, z, hint, holes) => at(extrude(pts, d, hint, holes), 0, 0, z + d / 2);
  const shell = { tone: .86 }, face = { tone: .13 }, metal = { tone: .93 }, chip = { tone: .1 }, green = { tone: .42 };
  // Digits from seven bars, for the display and the keys.
  const BARS = [[0, 1, 1, 0], [1, .5, 0, 1], [1, -.5, 0, 1], [0, -1, 1, 0], [-1, -.5, 0, 1], [-1, .5, 0, 1], [0, 0, 1, 0]], LIT = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111];
  const digit = (n, x, y, z, w, h, t) => BARS.filter((_, i) => LIT[n] >> i & 1).map(([a, c, u]) => [x + a * w / 2, y + c * h / 2, z, 0, u ? w - t * .4 : t, u ? t : h / 2 - t * .4, 1]);
  const unit = at(box(1, 1, .3), 0, -.5, 0); unit.geometry.translate(0, -.5, 0);

  // The side view of the front: the mouth end and the ear end stand out, the keys lie lower. The display is in the slope.
  const A = [193, 38], B = [157, 38], C = [123, 24], D = [40, 24], E = [10, 38], seat = 11.4;
  const facet = (p, q, holes, thick = 2) => { const dy = p[0] - q[0], dz = p[1] - q[1], l = Math.hypot(dy, dz), m = extrude(rect(40, l + .6, .4), thick, face, holes(l)); m.position.z = -thick / 2; const t = turn(group(m), Math.atan2(dz, dy)); t.position.set(0, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); return t; };
  const cols = [-11.6, 0, 11.6], rows = [115.5, 105, 94.5, 84, 70, 59.5, 49], keys = rows.flatMap(y => cols.map(x => [x, y])), KY = (C[0] + D[0]) / 2;
  const sound = [[0, 0], ...each(6, i => [4 * Math.cos(i * P / 3), 4 * Math.sin(i * P / 3)]), ...each(10, i => [8 * Math.cos(i * P / 5), 8 * Math.sin(i * P / 5)])];
  const profile = [[seat, 0], [36, 0], [40, 5], [40, 10], [26, 40], [26, 123], [40, 157], [40, 191], [36, 195], [seat, 195]], side = x => { const m = extrude(profile.map(([z, y]) => [-z, y]), 2.6, shell); m.geometry.rotateY(P / 2); return at(m, x, 0, 0); };
  const front = group([-1, 1].map(s => side(s * 21.2)), b(40, 2.4, 25, 0, 193.8, seat, shell), b(40, 2.4, 25, 0, 1.2, seat, shell), at(turn(box(40, 2.4, 11, shell), -.3), 0, .8, 34),
    facet(A, B, () => sound.map(([x, y]) => disc(x, y, .85, 10))), at(washer(15, 13.4, .8, { tone: .4 }, 48).rotateX(P / 2), 0, 175, 38), facet(B, C, () => [rect(35, 13, 1)]), facet(C, D, () => keys.map(([x, y]) => rect(9.6, 7.8, 1.4, x, y - KY))), facet(D, E, l => [rect(7, 2.2, 1, 0, -l / 2 + 9)]),
    many(cyl(2.2, 2.2, 14, {}, 14).geometry.rotateX(P / 2), [[-17.5, 5, seat], [17.5, 5, seat], [-17.5, 189, seat], [17.5, 189, seat]], { tone: .7 }));
  const slope = o => { const t = turn(group(o), Math.atan2(B[1] - C[1], B[0] - C[0])); t.position.set(0, (B[0] + C[0]) / 2, (B[1] + C[1]) / 2); return t; };

  const earpiece = group(at(revolve([[0, 0], [8, 0], [8, 3], [13, 4], [13, 6.4], [11.6, 6.4], [10.8, 5.2], [3.5, 3.8], [0, 5]], { crease: .8 }, { tone: .55 }, 48).rotateX(P / 2), 0, 175, 29), at(washer(13.2, 11.2, .7, { tone: .2 }, 48).rotateX(P / 2), 0, 175, 35.2),
    [-1, 1].map(s => tube([[s * 3, 173, 29.2], [s * 4, 169, 25], [s * 5, 163, 21], [s * 5, 160, 18.6]], .55, { tone: s < 0 ? .1 : .7, accent: s < 0 ? 0 : 2 }, 20, 6)));
  const mic = group(at(cyl(4.6, 4.6, 5, { tone: .8 }, 32).rotateX(P / 2), 0, 17, 26.2), at(washer(4.6, 3.4, .8, { tone: .15 }, 32).rotateX(P / 2), 0, 17, 31.2), at(washer(6, 4.6, 4, { tone: .22 }, 32).rotateX(P / 2), 0, 17, 26.6),
    [-1, 1].map(s => tube([[s * 1.6, 17, 26.75], [s * 2.4, 20, 23], [s * 3, 27, 20], [s * 3, 33, 18.6]], .5, { tone: s < 0 ? .1 : .7, accent: s < 0 ? 0 : 2 }, 20, 6)));

  // Keypad and display board: keys on a membrane, the display on its own small board in the slope, three small chips.
  const label = (x, y, i) => { if (i < 9) return digit(i + 1, x - 1.6, y, 26.75, 2, 3.8, .7); if (i === 10) return digit(0, x - 1.6, y, 26.75, 2, 3.8, .7); if (i === 9) return [0, P / 4, -P / 4].map((_, q) => [x, y + q - 1, 26.75, 0, 3 - (q & 1 ? 0 : 1.4), .7, 1]); if (i === 11) return [[x, y + .9, 26.75, 0, 3.6, .6, 1], [x, y - .9, 26.75, 0, 3.6, .6, 1], [x - .9, y, 26.75, 0, .6, 3.6, 1], [x + .9, y, 26.75, 0, .6, 3.6, 1]]; return [[x, y, 26.75, 0, 4.6, 1, 1]]; };
  const pad = group(plate(rect(38, 150, 2, 0, 88), 1.4, 17, green, [disc(-17.5, 100, 1.3, 12), disc(17.5, 100, 1.3, 12)]), plate(rect(37, 82, 2, 0, 82), 2.2, 18.4, { tone: .3 }), many(slab(9, 6.2, 7.2, 1.3).geometry.rotateX(P / 2), keys.filter((_, i) => i !== 14).map(([x, y]) => [x, y, 20.4]), { tone: .92 }), at(slab(9, 6.2, 7.2, 1.3, { tone: .55, accent: 2 }).rotateX(P / 2), keys[14][0], keys[14][1], 20.4),
    many(unit, keys.flatMap(([x, y], i) => label(x, y, i)), { tone: .05, eachId: false }),
    slope(group(b(35, 14, 1.2, 0, 0, -6, green), b(33, 9.6, 3, 0, -.8, -4.8, { tone: .07 }), many(unit, [5, 5, 5, 1, 2, 1, 2].flatMap((n, i) => digit(n, -13.2 + i * 4.4, -1.4, -1.6, 2.2, 5, .62)), { kind: KIND.signal, tone: .6, accent: 2, eachId: false }), many(unit, [-9, 0, 9].map(x => [x, 3, -1.6, 0, 4.4, .9, 1]), { tone: .7, eachId: false }))),
    many(tube([[0, 0, 0], [0, 2, 5], [0, 5, 9.4]], .4, {}, 10, 5), each(9, i => [-12 + i * 3, 125, 18]), { ...metal, eachId: false }),
    b(9, 7, 1.8, -9, 156, 18.4, chip), b(9, 7, 1.8, 10, 149, 18.4, chip), b(10, 6, 1.8, -9, 30, 18.4, chip), b(20, 4, 4, 0, 20, 13, { tone: .15 }), many(box(.7, 2.4, .5), each(12, i => [-8.8 + i * 1.6, 18.8, 12.6]), { ...metal, eachId: false }));

  // A chip with legs on two sides or on four, lying on a board that faces the reader.
  const legs = (x, y, w, h, z, four) => { const l = []; for (let i = -h / 2 + 1.3; i < h / 2 - .6; i += 1.8) for (const s of [-1, 1]) l.push([x + s * (w / 2 + .7), y + i - .35, z + .4, 0, 2, .7, .8]); if (four) for (let i = -w / 2 + 1.3; i < w / 2 - .6; i += 1.8) for (const s of [-1, 1]) l.push([x + i, y + s * (h / 2 + .7) - 1, z + .4, 0, .7, 2, .8]); return l; };
  const chips = (list, z) => [list.map(([x, y, w, h, , t = .1]) => b(w, h, 2.6, x, y, z + .3, { tone: t })), many(box(1, 1, 1), list.flatMap(([x, y, w, h, f]) => legs(x, y, w, h, z, f)), { ...metal, eachId: false }), many(lay(.6, .15).children[0].geometry.clone().rotateX(P / 2), list.map(([x, y, w, h]) => [x - w / 2 + 1.6, y + h / 2 - 1.6, z + 2.9]), { tone: .7, eachId: false })];
  const bits = (n, z, x0, y0, w, h, keep) => many(box(2.2, 1.2, 1), each(n, i => [x0 + (i * 7.31) % w, y0 + (i * 23.7) % h, z + .5]).filter(([x, y]) => keep(x, y)), { tone: .85, eachId: false });
  const outline = [...rect(39, 176, 3, 0, 94)], logicList = [[0, 118, 19, 19, 1], [-9, 78, 13, 13, 1], [10, 80, 10, 16, 0], [-6, 45, 12, 20, 0]], clear = (list, m = 3) => (x, y) => list.every(([a, c, w, h]) => Math.abs(x - a) > w / 2 + m || Math.abs(y - c) > h / 2 + m);
  const logic = group(plate(outline, 1.4, 4, green, [[-17, 11], [17, 11], [-17, 177], [17, 177]].map(([x, y]) => disc(x, y, 1.4, 12))), chips(logicList, 5.4), b(12, 30, 3.4, 9, 45, 5.4, { tone: .55 }), b(9, 26, 2.6, 9, 45, 8.8, { tone: .16 }), many(box(1, .8, .6), each(20, i => [9 + (i & 1 ? 5.2 : -5.2), 33.5 + (i >> 1) * 2.5, 11]), { ...metal, eachId: false }),
    at(cyl(3.4, 3.4, 7, { tone: .3 }, 24).rotateX(P / 2), -13, 158, 5.4), at(cyl(3.4, 3.4, 7, { tone: .3 }, 24).rotateX(P / 2), -4, 158, 5.4), at(slab(10, 3.4, 4, 2, metal).rotateX(P / 2), 11, 155, 5.4), b(10, 12, 2.4, 10, 140, 5.4, { tone: .3 }), b(8, 5, .8, 10, 148, 5.4, metal),
    b(20, 4, 6.6, 0, 20, 5.4, { tone: .15 }), b(24, 4, 6, 0, 168, -2, { tone: .15 }), bits(60, 5.4, -17, 28, 34, 128, clear([...logicList, [9, 45, 12, 30], [-8, 158, 18, 8], [11, 155, 10, 4], [10, 142, 10, 16]])));

  // Radio board. Metal covers stand over the oscillator and the receiver; the filter and the amplifier sit beside them.
  const RZ = -20, can = (x, y, w, h, d) => group(b(w, h, d, x, y, RZ + 1.4, { tone: .9 }), many(lay(1, .3).children[0].geometry.clone().rotateX(P / 2), [-1, 1].flatMap(s => [-1, 1].map(q => [x + s * (w / 2 - 2.6), y + q * (h / 2 - 2.6), RZ + 1.4 + d])), { tone: .3, eachId: false }), b(w - 9, h - 9, .3, x, y, RZ + 1.4 + d, { tone: .82 }));
  const radioList = [[-10, 28, 11, 11, 1], [8, 29, 9, 14, 0]];
  const radio = group(plate(rect(39, 158, 3, 0, 87), 1.4, RZ, green, [[-17, 11], [17, 11], [-17, 162], [17, 162]].map(([x, y]) => disc(x, y, 1.4, 12))), can(-9, 57, 18, 32, 8), can(10.5, 57, 16, 32, 8), chips(radioList, RZ + 1.4), many(cyl(1.6, 1.6, 4.4, {}, 12).geometry.rotateX(P / 2), [[-2, 41, 0], [2, 14, 0], [7, 14, 0]].map(([x, y]) => [x - 1, y - 1.6, RZ + 1.4]), { tone: .5, accent: 3 }), at(slab(11, 4, 4.4, 2.2, metal).rotateX(P / 2), -12, 15.5, RZ + 1.4), b(24, 4, 6, 0, 162, RZ + 1.4, { tone: .15 }), bits(26, RZ + 1.4, -17, 14, 34, 30, clear([...radioList, [-2, 14, 26, 9], [0, 57, 40, 34]])), many(box(5, 4, .4), [[-14, 77], [0, 77], [14, 77]].map(([x, y]) => [x, y - 2, RZ + 1.5]), { ...metal, eachId: false }));
  // The duplex filter: one long plated block of ceramic with a row of resonator holes, held in a metal frame, with three pins: transmitter, antenna, receiver.
  const FZ = RZ + 1.6, holes = each(7, i => [-7.2, 88 + i * 10.4]), filter = group(plate(rect(17.6, 76, 1, -7.2, 119.4), 14, FZ, { tone: .74 }, holes.map(([x, y]) => disc(x, y, 2.5, 20))), many(washer(3.3, 2.5, .4, {}, 24).geometry.rotateX(P / 2), holes.map(([x, y]) => [x, y, FZ + 14]), { tone: .2 }), many(box(12.6, 1, .3), each(6, i => [-7.2, 92.7 + i * 10.4, FZ + 14.1]), { tone: .15, eachId: false }),
    b(19.4, 3, 9, -7.2, 82.4, FZ, metal), b(19.4, 3, 9, -7.2, 156.4, FZ, metal), many(lay(.6, 3).children[0].geometry.clone().rotateX(P / 2), [[2.2, 88], [2.2, 119], [2.2, 150]].map(([x, y]) => [x, y, FZ + .4]), { tone: .97 }), many(box(4, 1.6, .8), [88, 119, 150].map(y => [3, y - .8, FZ + 1]), { ...metal, eachId: false }));
  const amp = group(b(14, 58, 2.4, 11.6, 119, FZ, { tone: .95 }), b(12, 40, 5, 11.6, 119, FZ + 2.4, { tone: .2, accent: 0 }), many(box(12, .9, 1.6), each(7, i => [11.6, 104.5 + i * 4.6, FZ + 8.2]), { tone: .5 }), many(lay(2, 1.2).children[0].geometry.clone().rotateX(P / 2), [[11.6, 93.6], [11.6, 144.4]].map(([x, y]) => [x, y, FZ + 2.4]), { tone: .7 }), many(box(2.6, 1, .5), each(5, i => [4.9, 106 + i * 6, FZ + 3.6]), { ...metal, eachId: false }));

  // Back shell: a deep tray with four posts. Its inner walls are plated with metal, so that no radio noise passes.
  const inside = { tone: .95 }, posts = [[-17, 11], [17, 11], [-17, 177], [17, 177]], Z0 = -27.5, DP = seat - Z0;
  const back = group(plate(rect(W, 195, 3, 0, 97.5), 2, Z0, shell), plate(rect(W, 195, 3, 0, 97.5), DP - 2, Z0 + 2, shell, [rect(W - 5, 186, 2, 0, 97.5)]), plate(rect(W - 5, 186, 2, 0, 97.5), .3, Z0 + 2, inside), [-1, 1].map(s => b(.4, 182, DP - 5, s * 19.8, 97.5, Z0 + 3, inside)),
    many(cyl(2.6, 2.6, 5.4, {}, 16).geometry.rotateX(P / 2), posts.map(([x, y]) => [x, Math.min(y, 162), Z0 + 2]), { tone: .8 }), at(washer(8, 6.2, 2, { tone: .5 }, 40), 0, 195, -18), at(cyl(5.4, 5.4, 9, metal, 24), 0, 184, -18), at(washer(6.6, 5.4, 2, { tone: .5 }, 6), 0, 186, -18), tube([[0, 184, -18], [0, 180, -16], [1.5, 172, -12], [3, 164, -10], [3, 158, -12]], .9, { tone: .4 }, 20, 6),
    many(box(6, 2.2, .4), each(7, i => [0, 30 + i * 22, 0]).flatMap(([, y]) => [[-17.5, y, Z0 - .2], [17.5, y, Z0 - .2]]), { tone: .1, eachId: false }));
  const antenna = group(revolve([[0, 0], [6.4, 0], [6.4, 6], [5.9, 14], [4, 34], [3, 46], [2.7, 60], [2.4, 134], [3, 136], [3, 139], [2, 140], [0, 140]], { crease: .7 }, { tone: .35, accent: 1 }, 28), at(cyl(3, 3, 7, metal, 20), 0, -7, 0), many(washer(3.4, 3, .5, {}, 20).geometry, each(5, i => [0, -6.4 + i * 1.3, 0]), { tone: .5, eachId: false }));

  // Battery pack, open towards the phone: six cells with metal links, and the end piece with the charging contacts.
  const cells = [-1, 1].flatMap(s => each(3, i => [s * 10.2, 14 + i * 57, 0])), CZ = -33.4, battery = group(plate(rect(W, 195, 3, 0, 97.5), 1.6, -40, shell), plate(rect(W, 195, 3, 0, 97.5), 10.9, -38.4, shell, [rect(W - 4, 186, 2, 0, 98.5)]),
    many(cyl(4.7, 4.7, 53, {}, 28), cells.map(([x, y]) => [x, y, CZ]), { tone: .3, accent: 3 }), many(cyl(2, 2, 1.8, {}, 16), cells.map(([x, y]) => [x, y + 53, CZ]), { tone: .95 }), many(cyl(4.4, 4.4, .6, {}, 28), cells.map(([x, y]) => [x, y - .5, CZ]), { tone: .9 }), many(box(4, 4.6, .5), [-1, 1].flatMap(s => [68, 125].map(y => [s * 10.2, y, CZ + 3])), { ...metal, eachId: false }), b(24, 4, .6, 0, 13.6, CZ + 4.6, metal),
    [-1, 1].map(s => tube([[s * 10.2, 183.5, CZ], [s * 10, 187, CZ + 1], [s * 7, 188.5, CZ + 3]], .8, { tone: s < 0 ? .1 : .6, accent: s < 0 ? 0 : 2 }, 14, 6)), many(box(5, 6, 1), [[-6.5, 185, -29], [6.5, 185, -29]], { tone: .97 }), many(cyl(2.4, 2.4, 1.2, {}, 20), [[-8, -1, -33.5], [8, -1, -33.5]], { tone: .8, accent: 3 }));

  // Desk charger: a box with a pocket for the phone, two spring contacts on the floor of the pocket, and a cord with an American plug.
  const pocket = rect(W + 1.6, 81.8, 3.2), charger = group(flat(rect(92, 128, 8), 9, { tone: .5 }), at(flat(rect(92, 128, 8), 26, { tone: .3 }, [pocket]), 0, 9, 0), at(flat(rect(52, 88, 5), 2.4, { tone: .24 }, [pocket]), 0, 35, 0), many(cyl(2.2, 1.5, 5, {}, 16), [[-8, 9, -33.5], [8, 9, -33.5]], { tone: .85, accent: 3 }), at(cyl(2.2, 2.2, 1.2, { kind: KIND.signal, tone: .6, accent: 2 }, 20), 34, 35, 46), at(box(12, .3, 2, { tone: .9 }), 34, 35, 38), many(cyl(6, 5, 2, {}, 20), [[-36, -2, -52], [36, -2, -52], [-36, -2, 52], [36, -2, 52]], { tone: .1 }),
    many(box(.8, 12, 2.4), each(10, i => [46, 14, -42 + i * 5]), { tone: .08, eachId: false }), at(turn(cyl(4.4, 3, 12, { tone: .15 }, 20), -P / 2), 24, 14, -63), tube([[24, 14, -74], [24, 13, -86], [30, 4, -100], [52, .8, -108], [86, .8, -100], [104, .8, -78], [108, 2, -60], [108, 8, -44]], 2.4, { tone: .2 }, 90, 10),
    at(group(at(turn(cyl(4, 5.4, 12, { tone: .2 }, 20), P / 2), 0, 0, 0), at(slab(22, 14, 16, 4, { tone: .22 }), 0, -7, 18), many(box(1.6, 6.4, 15), [[-6, -3.2, 33], [6, -3.2, 33]], metal)), 108, 8, -46));

  const up = z => [[0, 0, z]], pos = [0, 9 + 5.8, 0];
  return assembly({ id: 'brickphone', name: 'First handheld cell phone', dims: [.045, .335, .08], parts: [
    part('Front shell', 'A plastic cover with bent ends for the ear and the mouth. The digits show through a window in the slope.', front, pos, ...up(285)),
    part('Earpiece', 'A small loudspeaker that plays the voice of the other person.', earpiece, pos, ...up(222)),
    part('Microphone', 'Turns the voice of the user into an electric signal.', mic, pos, ...up(222)),
    part('Keypad and display', 'Its keys dial and store numbers. Red digits show the number.', pad, pos, ...up(150)),
    part('Logic board', 'A small computer. It reads the keys, handles the sound and tunes the radio.', logic, pos, ...up(78)),
    part('Duplexer filter', 'Lets the phone send and receive at the same time with one antenna.', filter, pos, ...up(12)),
    part('Power amplifier', 'Makes the outgoing radio signal strong enough to reach the cell tower.', amp, pos, ...up(12)),
    part('Radio board', 'Makes the outgoing radio signal and finds the incoming one. Metal covers keep the circuits apart.', radio, pos, ...up(-52)),
    part('Back shell', 'Holds the three boards. A layer of metal on its walls keeps radio noise inside.', back, pos, ...up(-150)),
    part('Antenna', 'A flexible rod that sends and receives the radio waves.', antenna, [0, pos[1] + 196, -18], [0, 45, 0], [0, 45, -150]),
    part('Battery pack', 'Nickel-cadmium cells in a case that slides on the back of the phone.', battery, pos, ...up(-225)),
    part('Desk charger', 'The phone stands in it to charge. The fast one was sold separately.', charger, [0, 2, 0], [0, -50, 0], [165, -50, 0]),
  ] });
};
