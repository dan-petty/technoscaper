// The table model of the DEC PDP-8 of 1965, in millimeters. Drawn with the console towards +z, then turned so that the console looks to the right and the memory side to the left, as in DEC's own pictures.
// Published in the maintenance manual F-87: 34 1/16 x 21 1/2 x 21 3/4 inches, base 12 1/16 inches high, upper part 19 3/4 inches wide. The modules are 2 1/2 x 5 inches, the core stack is a box of 6 inches.
// Not published, so taken in proportion from the photo and the drawing in DEC's brochure F-81: the rows of modules, the center frame, the power supply and the lines of the console. The clear walls of the covers are left open, only their corners are drawn.
import { arc, disc, rect, plan } from './plan.js';
export const meta = {
  id: 'minicomputer', name: 'Minicomputer', tier: '1960s',
  caption: 'The DEC PDP-8 of 1965, made to stand on a table. Two frames full of small circuit cards open like the covers of a book.',
  source: ['https://bitsavers.org/pdf/dec/pdp8/pdp8/F-87_PDP-8_Maintenance_Manual_Feb66.pdf', 'https://bitsavers.org/pdf/dec/pdp8/pdp8/F-81_PDP-8_Brochure_Mar65.pdf'],
  view: { height: 1.8, radius: 2, target: [0, .55, 0] },
};
export default k => {
  const { KIND, group, at, turn, box, cyl, washer, many, tube, bar, extrude, assembly } = k, { flat, part: put } = plan(k), P = Math.PI;
  const b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), face = v => [v[2], v[1], -v[0]]; // face: the turn of the whole machine
  const part = (name, note, node, pos, ...go) => put(name, note, turn(group(node), 0, P / 2, 0), face(pos), ...go.map(face));
  const W = 546, D = 552, H = 306, TOP = 865, alu = { tone: .85 }, dark = { tone: .12 };

  // Base: walnut side panels between aluminum corner posts, open at the top for the center frame and the cooling air.
  const base = group([-1, 1].flatMap(s => [b(12, H - 26, D - 60, s * (W / 2 - 8), 20, 0, { tone: .4 }), ...[-1, 1].map(e => b(30, H, 30, s * (W / 2 - 15), 0, e * (D / 2 - 15), alu)), ...[60, 110, 150, 205, 250].map((y, i) => b(1, 2, D - 62, s * (W / 2 - 1.6), y, 0, { tone: .22 }))]),
    b(W - 60, 14, 20, 0, H - 14, D / 2 - 12, alu), b(W - 60, 14, 20, 0, H - 14, 12 - D / 2, alu), [-1, 1].map(s => b(20, 14, D - 60, s * (W / 2 - 14), H - 14, 0, alu)), b(W - 28, 8, D - 40, 0, 14, 0, { tone: .3 }), many(cyl(16, 16, 14, {}, 20), [[-230, 0, -210], [230, 0, -210], [-230, 0, 210], [230, 0, 210]], dark));

  // Console: lamps in rows of 12, a paddle for each bit, eight keys and two locks. Behind it hang the lamp sockets.
  const lx = i => -112 + i * 17.4 + Math.floor(i / 3) * 5, rows = [226, 203, 180, 157, 134], keys = [...Array.from({ length: 6 }, (_, i) => -234 + i * 17.4 + (i > 2 ? 5 : 0)), ...Array.from({ length: 12 }, (_, i) => lx(i)), ...Array.from({ length: 8 }, (_, i) => 121 + i * 14.4)], lit = [0b110100101101, 0b011010110010, 0b101101001110, 0b000000000000, 0b000000000000];
  const lamps = rows.flatMap((y, r) => Array.from({ length: 12 }, (_, i) => ({ y, x: lx(i), on: lit[r] >> i & 1 }))).concat([0, 1, 2, 3, 4, 5].map(i => ({ y: 226, x: -234 + i * 17.4 + (i > 2 ? 5 : 0), on: 0 })), { y: 157, x: -130, on: 1 }), lens = on => many(cyl(5, 5, 3, {}, 14).geometry.clone().rotateX(P / 2), lamps.filter(l => !!l.on === on).map(l => [l.x, l.y, 5.5]), on ? { kind: KIND.signal, tone: .6, accent: 1 } : { tone: .42 });
  const words = [142, 188].flatMap((x, c) => Array.from({ length: 8 }, (_, i) => (c && [4, 5].includes(i) ? null : [x, 220 - i * 13, 5.6, 0, c ? 22 : 16, 4, 1])).filter(Boolean));
  const console_ = group(b(486, 252, 5, 0, 28, 0, { tone: .9 }), b(488, 36, 3, 0, 246, 3, { tone: 1 }), b(120, 34, 3, 182, 247, 5, { tone: .5, accent: 2 }), b(486, 1.6, 2, 0, 244, 4, dark), b(430, 160, 3, 0, 84, 3, { tone: .06 }), b(486, 56, 5, 0, 28, 3, { tone: .1 }),
    many(box(9, 11, 1), Array.from({ length: 27 }, (_, i) => [-224 + i * 12.6, 260, 5.2, 0, i % 5 === 3 ? .8 : 1, 1, 1]).filter((_, i) => i !== 7 && i !== 17), { tone: .3, eachId: false }), many(box(9, 14, 1), [146, 160, 174, 190, 208].map((x, i) => [x + 4, 255, 8.2, 0, i === 3 ? 1.1 : 1, i === 3 ? .2 : 1, 1]), { tone: .95, eachId: false }),
    lens(true), lens(false), many(box(1, 1, 1), words, { tone: .55, eachId: false }), many(box(1.2, 116, 1), [-143, -46, 11, 69, 112].map(x => [x, 126, 5.8]), { tone: .8, eachId: false }), many(box(56, 2.4, 1), rows.map(y => [-10, y + 10, 5.8]), { tone: .75, eachId: false }), many(box(1, 1, 1), Array.from({ length: 8 }, (_, i) => [121 + i * 14.4, 92, 5.8, 0, 12, 16, 1]), { tone: .6, eachId: false }),
    many(extrude([[0, 0], [13, -13], [13, -18], [0, -8]], 12.4).geometry.clone().rotateY(-P / 2), keys.map(x => [x, 82, 7]), { tone: .97 }), [-1, 1].map(s => at(group(turn(cyl(13, 13, 5, { tone: .8 }, 32), P / 2), at(turn(cyl(9, 9, 3, { tone: .55 }, 32), P / 2), 0, 0, 5), b(3, 10, 1, 0, -5, 8, dark)), s * 225 + (s < 0 ? -10 : 12), 56, 8)),
    b(420, 190, 1.6, 0, 74, -26, { tone: .55 }), many(cyl(4, 4, 24, {}, 10).geometry.clone().rotateX(P / 2), lamps.map(l => [l.x, l.y, -14]), { tone: .7 }), many(box(10, 16, 26), keys.map(x => [x, 58, -15]), { tone: .25 }));

  // Power supply on its tray: a transformer, big capacitors, rectifiers with fins, and the panel with the meter at the back.
  const lam = (w, h, d) => group(many(box(w, h, 5), Array.from({ length: Math.floor(d / 6) }, (_, i) => [0, 0, (i + .5) * 6 - d / 2]), { tone: .3 }));
  const power = group(b(470, 8, 387, 0, 0, -21.5, { tone: .7 }), at(group(lam(130, 130, 84), at(k.slab(76, 100, 124, 14, { tone: .75, accent: 2 }), 0, 15, 0)), -140, 8, 60), at(group(lam(90, 90, 60), at(k.slab(52, 66, 88, 10, { tone: .75, accent: 2 }), 0, 12, 0)), -150, 8, -80),
    [0, 1, 2].flatMap(i => [0, 1, 2].map(j => at(group(cyl(29, 29, 128, { tone: .55 }, 32), at(cyl(26, 26, 4, { tone: .15 }, 32), 0, 128, 0), [-9, 9].map(q => at(cyl(4, 4, 6, { tone: .9 }, 12), q, 132, 0))), 40 + i * 64, 8, 140 - j * 64))), [-1, 1].flatMap(s => [tube([[31, 141, 140], [31, 156, 108], [31, 141, 76]], 2.4, { tone: .3 }), tube([[95 + s, 141, 76], [95, 156, 44], [95, 141, 12]], 2.4, { tone: .3 })]), tube([[-140, 125, 100], [-60, 160, 130], [31, 141, 140]], 3, { tone: .3 }),
    b(200, 60, 60, 100, 8, -110, { tone: .5 }), many(box(4, 84, 70), Array.from({ length: 13 }, (_, i) => [12 + i * 15, 60, -110]), { tone: .8 }), b(470, 200, 5, 0, 0, -217, { tone: .15 }), at(turn(cyl(26, 26, 8, { tone: .8 }, 32), -P / 2), 40, 130, -217), tube([[-150, 95, -80], [-60, 110, -100], [10, 60, -110]], 3, { tone: .3 }));

  // Center frame: a loop of square tube that stands in the base, with the catches for both module frames.
  const strut = group([-240, 195].map(z => group(b(34, TOP - 80, 30, 0, 0, z, alu), b(150, 10, 40, 0, 0, z + (z < 0 ? 10 : 0), { tone: .5 }))), b(34, 30, 465, 0, TOP - 90, -22.5, alu), b(34, 26, 405, 0, 220, -22.5, { tone: .7 }), many(box(8, 26, 4), [[0, 330, 212], [0, 640, 212]], dark), [-1, 1].flatMap(s => [330, 700].map(y => at(cyl(7, 7, 54, { tone: .55 }, 16), s * 22, y, -240))));

  // One half of the electronics, for the side s: six rows of cards that plug in from outside, wire wrap on the inner side, three fans below.
  const N = 34, slot = i => (i - (N - 1) / 2) * 12.7 - 10, rowY = r => 72 + r * 72, x0 = 48, free = (r, i) => r > 3 && i > 5 && i < 19; // free: the place of the core memory
  const half = (s, core) => {
    const at_ = [], short = []; for (let r = 0; r < 6; r++) for (let i = 0; i < N; i++) if (!(core && free(r, i)) && (i * 7 + r * 5) % 17 && !(core && r === 2 && i === 30)) ((i * 5 + r) % 4 ? at_ : short).push([r, i]);
    const all = [...at_, ...short], X = x => s * x, list = (l, x, y, z = 0) => l.map(([r, i]) => [X(x), rowY(r) + y, slot(i) + z]), pins = []; for (let r = 0; r < 6; r++) for (let i = 0; i < N; i += 1) pins.push([X(29), rowY(r) + 6, slot(i)]);
    const net = Array.from({ length: 90 }, (_, i) => { const r = i % 6, r2 = Math.min(5, r + i % 3), z = slot((i * 11) % N), z2 = slot((i * 23 + 9) % N); return bar([X(26), rowY(r) + 10 + i % 40, z], [X(26 - i % 3), rowY(r2) + 14 + (i * 7) % 40, z2], .8, { tone: i % 3 ? .75 : .45, ...(i % 3 === 0 && { accent: 2 }) }, 4); });
    return group([-1, 1].map(e => b(16, 488, 22, X(44), 0, e * 232, alu)), b(16, 14, 442, X(44), 488 - 14, 0, alu), Array.from({ length: 6 }, (_, r) => b(12, 62, 440, X(42), rowY(r) - 1, 0, { tone: .3 })), many(box(8, 48, 2), pins, { tone: .9, eachId: false }), net,
      many(box(127, 62, 1.6), list(all, x0 + 63.5, 0), { tone: .6 }), many(box(10, 34, 4), list(all, x0 + 131, 14), { tone: .9 }), many(box(12, 40, 5), list(at_, x0 + 30, 10, 3), { tone: .3, eachId: false }), many(box(12, 36, 5), list(all, x0 + 62, 12, 3), { tone: .85, eachId: false }), many(box(10, 30, 6), list(at_, x0 + 98, 16, 3), { tone: .2, eachId: false }),
      b(150, 6, 470, X(125), 60, 0, alu), b(150, 6, 470, X(125), 8, 0, { tone: .5 }), [-1, 1].map(e => b(150, 58, 5, X(125), 8, e * 234, alu)), [-1, 0, 1].map(e => at(group(washer(64, 58, 38, { tone: .25 }, 40), cyl(18, 18, 38, { tone: .4 }, 24), Array.from({ length: 5 }, (_, i) => turn(b(42, 3, 20, 38, 18, 0, { tone: .6 }), 0, i * P / 2.5))), X(125), 14, e * 150)));
  };
  // A single card, the R111 with its gates: diodes, transistors, resistors, gold contacts and a colored handle.
  const card = group(b(127, 62, 1.6, -63.5, 0, 0, { tone: .55 }), at(extrude([[-6, 6], [4, 6], [9, 0], [12, 0], [12, 62], [9, 62], [4, 56], [-6, 56]], 4, { tone: .6, accent: 2 }), -127, 0, 0), many(box(10, 1.8, 2.2), Array.from({ length: 18 }, (_, i) => [-6, 4 + i * 3.1, 0]), { tone: .95, eachId: false }),
    many(cyl(1.6, 1.6, 9, {}, 10).geometry.clone().rotateZ(P / 2), Array.from({ length: 21 }, (_, i) => [-26 - (i % 3) * 16, 7 + Math.floor(i / 3) * 8, 2.6]), { tone: .25 }), many(cyl(4, 4, 6, {}, 16).geometry.clone().rotateX(P / 2), [12, 31, 50].map(y => [-84, y, .8]), { tone: .9 }), many(cyl(1.6, 1.6, 9, {}, 10).geometry.clone().rotateZ(P / 2), Array.from({ length: 7 }, (_, i) => [-98, 7 + i * 8, 2.6]), { tone: .7 }));

  // Core memory: twelve planes and a pair of end plates on corner posts. The outer plate is open, so the net of wires shows.
  const S = 152, hole = rect(108, 108, 3), grid = Array.from({ length: 21 }, (_, i) => -50 + i * 5), plane = (h, hint) => turn(flat(rect(S - 14, S - 14, 3), h, hint, [hole]), 0, 0, P / 2);
  const core = group(at(turn(flat(rect(S, S, 4), 5, alu), 0, 0, P / 2), 0, S / 2, 0), Array.from({ length: 12 }, (_, i) => at(plane(6.4, { tone: i % 2 ? .5 : .72 }), -9 - i * 9.4, S / 2, 0)), at(turn(flat(rect(S, S, 4), 5, alu, [rect(118, 118, 4)]), 0, 0, P / 2), -124, S / 2, 0),
    many(box(1, 104, 1), grid.map(z => [-119, S / 2 - 52, z]), { tone: .9, accent: 1, eachId: false }), many(box(1, 1, 104), grid.map(y => [-120.5, S / 2 + y, 0]), { tone: .6, accent: 1, eachId: false }), b(2, 112, 112, -112, S / 2 - 56, 0, { tone: .2 }),
    [-1, 1].flatMap(y => [-1, 1].map(z => at(turn(cyl(3.4, 3.4, 130, { tone: .8 }, 12), 0, 0, P / 2), -1, S / 2 + y * 71, z * 71))), many(box(1.4, 1.4, 1.4), Array.from({ length: 12 }, (_, i) => i).flatMap(i => grid.filter((_, j) => j % 2).flatMap(q => [[-12 - i * 9.4, S / 2 + 69, q, 0, 3, 3, 1.4], [-12 - i * 9.4, S / 2 + q, 70, 0, 3, 1.4, 3]])), { tone: .95, eachId: false }));

  // Covers: a lid with air slots, clear walls, a solid band at the bottom and a metal strip at the front seam.
  const cover = s => { const X = x => s * x, w = 226, cx = 22 + w / 2, h = TOP - 318, slots = Array.from({ length: 13 }, (_, i) => rect(150, 9, 4, 0, -150 + i * 25)), edge = { tone: .97 };
    return group(at(flat(rect(w + 2, D - 8, 10), 14, { tone: .92 }, slots), X(cx), h - 14, 0), [-1, 1].map(e => group(b(4, h - 82, 14, X(22 + w - 4), 68, e * (D / 2 - 14), edge), b(14, h - 82, 4, X(22 + w - 9), 68, e * (D / 2 - 9), edge))),
      b(7, 68, D - 14, X(22 + w - 3.5), 0, 0, { tone: .5, accent: 2 }), [-1, 1].map(e => b(w - 14, 68, 7, X(cx + 4), 0, e * (D / 2 - 8), { tone: .5, accent: 2 })), [-1, 1].map(e => b(18, h - 14, 14, X(31), 0, e * (D / 2 - 9), alu))); };
  const HY = 314; // the module frames stand here, just above the base
  return assembly({ id: 'minicomputer', name: 'Minicomputer', dims: [D / 1000, TOP / 1000, W / 1000], parts: [
    part('Memory cover', 'A hood of clear plastic with slots in its lid for the air. Only the corners of its walls are drawn.', cover(-1), [0, 318, 0], [-960, 90, 0]),
    part('Processor cover', 'The same hood for the other half. It lifts off to reach the cards.', cover(1), [0, 318, 0], [1000, 0, 0]),
    part('Flip-chip card', 'One circuit card with a few logic gates. It pulls out by its handle.', card, [-48, HY + rowY(2), slot(30)], [-440, 0, 0], [-440, 60, 330]),
    part('Core memory', 'Twelve planes of tiny magnetic rings hold 4,096 words of 12 bits.', core, [-x0, HY + rowY(4) - 4, slot(12)], [-390, 0, 0], [-390, 420, 0]),
    part('Memory modules', 'One hinged frame holds the cards that drive and read the core memory.', half(-1, true), [0, HY, 0], [-390, 0, 0]),
    part('Center frame', 'A metal loop from the base. Both hinged frames lock onto it.', strut, [0, 30, 0], [0, 560, 0]),
    part('Processor modules', 'The other hinged frame holds the logic that calculates and controls the machine.', half(1, false), [0, HY, 0], [480, 0, 0]),
    part('Front panel', 'Lamps show every bit in the registers. With the switches, a person can enter a program by hand.', console_, [0, 10, D / 2 - 14], [0, -40, 420]),
    part('Power supply', 'Turns current from the wall outlet into the direct current for the logic and the memory.', power, [0, 26, 0], [0, 330, 0]),
    part('Base', 'Wood-grain side panels around the power supply. The whole computer stands on it.', base, [0, 0, 0]),
  ] });
};
