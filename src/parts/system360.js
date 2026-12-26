// IBM 2030 Processing Unit (System/360 Model 30), in millimeters. x: width, z: length, the console looks towards +z.
// Footprint 32 by 68 inches, height 60 inches: plan view in the IBM planning manual. Side covers 1.5 inches each (29 inches wide without them), gates 48 inches long.
// The left side (microprogram store above, two core units below, power tower at the back) follows figure 2-35 of the IBM maintenance manual, the console figure 6-1,
// the gates (5 by 3 boards, pin sides face each other) the board chart of the handbook. No sizes are published for the units inside: they are in proportion from these drawings and museum photos.
import { plan, rect } from './plan.js';
export const meta = {
  id: 'system360', name: 'Mainframe of 1965', tier: '1960s',
  caption: 'The IBM 2030, processor of the System/360 Model 30: core storage, a microprogram on punched cards, and logic on swinging gates.',
  source: ['https://www.bitsavers.org/pdf/ibm/360/fe/GC22-6820-12_System_360_Installation_Manual_Physical_Planning.pdf', 'https://www.bitsavers.org/pdf/ibm/360/fe/2030/Y24-3360-1_2030_FE_Theory_Opns_Jun67.pdf', 'https://www.bitsavers.org/pdf/ibm/360/fe/2030/229-2116-2_360_30_FE_Handbook.pdf', 'https://www.computerhistory.org/collections/catalog/X1059.91A'],
  view: { target: [.1, .78, 0], height: 3.3, radius: 1.6 },
};
export default k => {
  const { KIND, group, at, turn, box, cyl, washer, many, weld, tube, extrude, paint, assembly } = k, P = Math.PI, { flat, part } = plan(k);
  const black = { tone: .1 }, dark = { tone: .22 }, grey = { tone: .45 }, pearl = { tone: .84 }, tin = { tone: .7 }, fine = h => ({ ...h, eachId: false }), row = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  /** A box from its low corner to its high corner. */
  const span = (x0, y0, z0, x1, y1, z1, h) => at(box(x1 - x0, y1 - y0, z1 - z0, h), (x0 + x1) / 2, y0, (z0 + z1) / 2);
  /** A part that is drawn at its place in the machine and held at the point c. */
  const piece = (name, note, node, c, ...go) => part(name, note, at(group(node), -c[0], -c[1], -c[2]), c, ...go);

  // Frame: base, posts, top deck and the gray surround of the console.
  const post = (x, z, w = 34) => span(x - w / 2, 90, z - w / 2, x + w / 2, 1480, z + w / 2);
  const frame = group(
    weld(group(span(-330, 24, -820, 330, 90, 670), post(-351, -847), post(351, -847), post(-351, -276), post(351, -276, 28), post(-351, 600, 20),
      span(-368, 90, -864, 368, 118, -830), span(-368, 90, 560, 368, 118, 600), span(-368, 90, -864, -334, 118, 600), span(334, 90, -864, 368, 118, 600), span(-334, 90, -292, 334, 118, -260),
      span(-368, 1452, -864, -334, 1480, 600), span(334, 1452, -864, 368, 1480, 600)), black),
    span(-406, 1480, -864, 406, 1524, 600, dark), span(-372, 1524, -830, 372, 1530, 560, { tone: .5 }),
    weld(group(span(-406, 90, 600, -352, 1524, 716), span(352, 90, 600, 406, 1524, 716), span(-352, 1462, 600, 352, 1524, 716)), { tone: .34 }),
    span(-352, 90, 620, 352, 770, 640, { tone: .16 }), span(-352, 770, 612, 352, 1462, 620, { tone: .3 }), many(box(150, 60, 10), row(3, i => [-200 + i * 200, 830, 624]), { tone: .8 }), many(box(120, 34, 8), row(3, i => [-200 + i * 200, 843, 632]), black),
    span(-334, 520, -864, 334, 1452, -858, { tone: .4 }), many(box(560, 8, 4), row(18, i => [0, 620 + i * 42, -866]), fine(black)), span(-334, 118, -864, 334, 520, -858, { tone: .55 }), // back panel, with the tailgate for the channel cables
    many(cyl(26, 26, 24, {}, 20), [[-290, 0, -780], [290, 0, -780], [-290, 0, 620], [290, 0, 620]], grey),
    weld(group(...[-240, 240].map(x => at(cyl(6, 6, 34, {}, 10), x, 1524, 690)))), span(-300, 1552, 680, 300, 1600, 700, black), // the sign bar
    many(box(7, 3, 2), [[0, 38], [0, 24], [0, 10]].flatMap(([, y]) => [0, 1, 2].map(d => [200 + d * 30, 1552 + y - 3, 701, 0, 3, 1, 1])), { tone: .95 }),
    many(box(3, 28, 2), [[211, 1561, 701], [230, 1561, 701, 0, 1, 1, 1], [230, 1561, 701], [271, 1561, 701], [249, 1561, 701], [241, 1561, 701, 0, 1, .5, 1]], { tone: .95 }));

  // Console: sloped panels with lamps, dials and keys. u and v are the points of figure 6-1 in the manual.
  const S = 1.31, X = u => (u - 968.5) * S, Y = v => (505 - v) * S, plate = (u0, v0, u1, v1, z, d, h) => span(X(u0), Y(v1), z, X(u1), Y(v0), z + d, h);
  const strips = [[177, 184, 1], [186, 202], [206, 220], [225, 238], [246, 262], [265, 271, 1], [273, 291], [297, 318], [345, 351, 1], [353, 371], [374, 397], [400, 412], [415, 438]], small = [[740, 444, 916, 463], [740, 466, 916, 486], [921, 444, 966, 486], [970, 444, 1017, 486]];
  const lamps = strips.flatMap(([a, b, title]) => (title ? [] : row(24, i => [X(748 + i * 11.4), Y((a + b) / 2 + 3), 9.4]))).concat(small.slice(0, 2).flatMap(([, a, , b]) => row(14, i => [X(748 + i * 12), Y((a + b) / 2 + 3), 9.4])), row(18, i => [X(928 + i % 6 * 16), Y(451 + Math.floor(i / 6) * 12), 9.4]));
  const on = (_, i) => i % 7 === 2 || i % 11 === 5, bulb = turn(cyl(2.6, 2.2, 3, {}, 7), P / 2), bulbs = weld(group(bulb));
  const knob = weld(group(turn(cyl(13, 11, 30, {}, 20), P / 2))), cap = weld(group(at(turn(cyl(8, 8, 1, {}, 16), P / 2), 0, 0, 30)));
  const upper = turn(group(
    plate(701, 159, 1056, 332, 0, 6, pearl), plate(701, 334, 1056, 505, 0, 6, pearl), plate(1058, 159, 1141, 376, 0, 6, { tone: .92 }), plate(1143, 159, 1236, 376, 0, 6, pearl), plate(1058, 378, 1236, 505, 0, 6, { tone: .95 }),
    strips.map(([a, b, title]) => plate(740, a, 1017, b, 6, 2.6, title ? black : { tone: .5 })), small.map(q => plate(...q, 6, 2.6, { tone: .5 })), many(bulbs, lamps.filter((...a) => !on(...a)), fine({ tone: .75 })), many(bulbs, lamps.filter(on), fine({ kind: KIND.signal, accent: 2 })),
    many(knob, [[1108, 412], [1192, 412], [1112, 474], [1192, 474]].map(([u, v]) => [X(u), Y(v), 6, 0, .8]), { tone: .75 }), many(cap, [[1108, 412], [1192, 412], [1112, 474], [1192, 474]].map(([u, v]) => [X(u), Y(v), 6, 0, .8]), black),
    many(box(9, 1.6, 1), [[1108, 412], [1192, 412], [1112, 474], [1192, 474]].flatMap(([u, v]) => row(5, i => [X(u) + Math.cos(.5 + i * .54) * 19, Y(v) + Math.sin(.5 + i * .54) * 17, 6])), fine(black)),
    at(turn(cyl(8, 8, 22, tin, 16), P / 2), X(1186), Y(196), 6), at(turn(cyl(17, 17, 9, { tone: .5, accent: 3 }, 28), P / 2), X(1186), Y(196), 28), at(turn(washer(7, 3, 5, tin, 20), P / 2), X(1186), Y(244), 6), [273, 327].map(v => group(plate(1167, v - 9, 1206, v + 9, 6, 3, tin), plate(1172, v - 4, 1201, v + 5, 9, 1, black)))), -.196);
  const keys = [733, 760, 789].flatMap((u, i) => [541, 565, 588, 610].map((v, j) => [X(u), Y(v) - 9, 5, i, j])), tint = (i, j) => (i + j * 3 === 1 || j === 2 && !i ? 1 : 0), dials = [858, 903, 947, 992, 1077, 1116, 1155, 1194];
  const lower = turn(group(
    plate(701, 507, 822, 645, 0, 6, { tone: .62 }), plate(824, 507, 1236, 645, 0, 6, { tone: .62 }), many(box(24, 19, 13), keys.filter(([, , , i, j]) => !tint(i, j)).map(q => q.slice(0, 3)), { tone: .3 }), many(box(24, 19, 13), keys.filter(([, , , i, j]) => tint(i, j)).map(q => q.slice(0, 3)), { tone: .97 }),
    many(turn(washer(25, 12, 1.4, {}, 24), P / 2).children[0].geometry.clone().rotateX(P / 2), [...dials.map(u => [X(u), Y(582), 6]), [X(1032), Y(582), 6, 0, 1.25, 1.25, 1]], { tone: .85 }),
    many(box(1.4, 7, 1), [...dials, 1032].flatMap(u => row(8, i => [X(u) + Math.sin(i * P / 4) * 20, Y(582) - 3.5 + Math.cos(i * P / 4) * 20, 7.6])), fine(black)), many(knob, [...dials.map(u => [X(u), Y(582), 6, 0, .9]), [X(1032), Y(582), 6, 0, 1.05]], { tone: .8 }), many(cap, [...dials.map(u => [X(u), Y(582), 6, 0, .9]), [X(1032), Y(582), 6, 0, 1.05]], black),
    [[838, 1002], [1012, 1052], [1062, 1212]].map(([a, b]) => plate(a, 545, b, 553, 6, .8, { tone: .97 })), plate(1100, 517, 1212, 536, 6, 1, { tone: .8 }), plate(1100, 607, 1212, 627, 6, 1, { tone: .3 }), plate(850, 608, 960, 627, 6, 1, { tone: .3 }), row(4, i => plate(854 + i * 26.5, 611, 876 + i * 26.5, 625, 7, .8, { tone: .97 })),
    at(box(28, 17, 8, { tone: .7 }), X(1117), Y(533), 9), at(box(28, 17, 8, { tone: .4, accent: 3 }), X(1195), Y(533), 9), at(box(28, 17, 8, { tone: .4 }), X(1116), Y(624), 9), at(box(28, 17, 8, { tone: .3 }), X(1195), Y(624), 9), many(bulbs, row(5, i => [X(1137 + i * 9), Y(617), 7]), fine({ tone: .9 }))), .32);
  const joint = [0, 1000, 858], shell = turn(extrude([[0, 775], [28, 775], [138, 1000], [138, 1002], [50, 1452], [0, 1452]].map(([a, b]) => [a, b]), 700), 0, -P / 2); // the profile in z and y
  const console_ = group(at(weld(group(shell), black), 0, 0, 716), at(upper, ...joint.slice(0, 2), 854), at(lower, joint[0], joint[1], 854));

  // Logic gate: a hinged frame with five by three boards. Cards on one side, wired pins on the other.
  const GW = 1212, col = 232, high = 368, cz = i => 562 - i * col, cy = j => 1106 - j * high, gate = (x, w) => { // x: middle of the frame
    const rim = (y0, y1, z0, z1) => span(x - w / 2, y0, z0, x + w / 2, y1, z1);
    return group(weld(group(rim(352, 372, 572 - GW, 588), rim(1448, 1470, 572 - GW, 588), rim(352, 1470, 566, 588), rim(352, 1470, 572 - GW, 594 - GW), row(4, i => rim(372, 1448, cz(i) - col + 1, cz(i) - col + 11)), row(2, j => rim(cy(j) - 20, cy(j) - 8, 580 - GW, 580))), black),
      many(washer(11, 5, 40, {}, 16), [[x, 420, 600], [x, 900, 600], [x, 1380, 600]], tin), many(box(w * .7, 2, 6), row(28, i => [x, 1470, 560 - i * 42]), fine({ tone: .7 })));
  };
  const cell = (i, j) => [cy(j) + 4, cz(i) - col / 2 + 6]; // low edge and middle of a board
  const slt = paint(group(box(66, 74, 1.6, { tone: .75 }), ...row(6, i => at(box(12.7, 12.7, 5, { tone: .95 }), -18 + i % 3 * 18, 14 + Math.floor(i / 3) * 32, 3.2))));
  const open = [], shut = [], every = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { if (i === 4 && j === 2) continue; every.push([i, j]); (i < 3 ? open : shut).push([i, j]); }
  const ribbon = x => group(many(box(3, 1070, 9), row(4, i => [x, 374, cz(i) - col + 6]), fine({ tone: .97 })), many(box(3, 9, 1170), row(2, j => [x + 1, cy(j) - 18, 0]), fine({ tone: .97 })));
  const gateA = group(gate(300, 60), many(box(6, 340, 212), every.map(([i, j]) => [292, cell(i, j)[0], cell(i, j)[1]]), { tone: .35 }),
    many(slt, open.flatMap(([i, j]) => row(4, r => row(11, c => [328, cell(i, j)[0] + 6 + r * 83, cell(i, j)[1] - 92 + c * 18])).flat()), { tone: 0 }), many(box(4, 336, 206), shut.map(([i, j]) => [352, cell(i, j)[0], cell(i, j)[1]]), { tone: .66 }), many(box(56, 330, 200), shut.map(([i, j]) => [324, cell(i, j)[0] + 3, cell(i, j)[1]]), dark), ribbon(331));
  const pins = [], wires = []; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (const [i, j] of every) { const [y, z] = cell(i, j); for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) pins.push([219, y + 20 + r * 40, z - 90 + c * 36]); for (let q = 0; q < 12; q++) { const v = rnd() > .5; wires.push([222 + q % 3 * 2, y + 18 + rnd() * 200, z - 84 + rnd() * (v ? 160 : 70), 0, 1, v ? 40 + rnd() * 90 : 2, v ? 2 : 40 + rnd() * 60]); } }
  const gateB = group(gate(185, 60), many(box(6, 340, 212), every.map(([i, j]) => [205, cell(i, j)[0], cell(i, j)[1]]), { tone: .5 }), many(box(10, 1.8, 26), pins, fine({ tone: .97 })), many(box(1.6, 1, 1), wires, fine({ tone: .8, accent: 2 })),
    many(slt, every.flatMap(([i, j]) => row(4, r => row(5, c => [168, cell(i, j)[0] + 6 + r * 83, cell(i, j)[1] - 88 + c * 40])).flat()), { tone: 0 }), ribbon(217));

  // Microprogram store: 43 boards on edge that carry punched cards, held flat by air bags; hoses and a fan below.
  const mz = i => 146 + i * 9.6, side = (x, h) => group(many(box(3, 126, 5.4), row(43, i => row(4, r => [x, 796 + r * 150, mz(i)])).flat(), fine(h)));
  const store = group(weld(group(span(-362, 690, -260, 70, 770, 560), span(-362, 1412, -260, 70, 1436, 560), ...[[-362, -260], [54, -260], [-362, 118], [54, 118], [-362, 544], [54, 544]].map(([x, z]) => span(x, 770, z, x + 16, 1412, z + 16)), ...row(3, r => group(span(-362, 926 + r * 150, 118, -350, 942 + r * 150, 560), span(58, 926 + r * 150, 118, 70, 942 + r * 150, 560)))), { tone: .55 }),
    many(box(392, 636, 1.8), row(43, i => [-146, 774, mz(i)]), fine({ tone: .3 })), side(-344, { tone: .97 }), side(51, { tone: .97, accent: 1 }), many(box(392, 2, 4), row(43, i => [-146, 1410, mz(i)]), fine({ tone: .9 })),
    many(tube([[0, 0, 0], [-10, 30, 0], [-4, 62, 0], [12, 84, 0]], 3, {}, 10, 6), row(21, i => [-348, 712, mz(i * 2)]), fine({ tone: .8 })), many(tube([[0, 0, 0], [10, 30, 0], [4, 62, 0], [-12, 84, 0]], 3, {}, 10, 6), row(21, i => [56, 712, mz(i * 2 + 1)]), fine({ tone: .8 })),
    at(turn(cyl(36, 36, 3, black, 32), 0, 0, -P / 2), 70, 730, 500), at(turn(washer(39, 34, 6, tin, 32), 0, 0, -P / 2), 70, 730, 500), many(box(2, 5, 60), [[73, 727, 500], [73.5, 700, 500, 0, 1, 12, .08]], tin),
    span(-340, 780, -236, 50, 1400, 92, { tone: .4 }), many(box(5, 58, 300), row(9, i => [52, 794 + i * 66, -72]), { tone: .78 }), many(box(4, 34, 14), row(9, i => row(9, j => [56, 806 + i * 66, -200 + j * 32])).flat(), fine(dark))); // the second module and its driver cards

  // Core storage: two units of 32,768 bytes. Each has a stack of 18 planes between its driver boards.
  const plane = group(flat(rect(165, 165, 3, 0, 0, 1), 3.2, { tone: .3 }, [rect(133, 133, 1, 0, 0, 1)]), [[-78, -78], [78, -78], [78, 78], [-78, 78]].map(([x, z]) => at(flat(rect(28, 28, 4, 0, 0, 1), 3.6), x, 0, z)));
  const upright = weld(group(turn(plane, 0, 0, -P / 2))), unit = z => group(
    weld(group(span(-362, 130, z - 200, 74, 150, z + 200), span(-362, 640, z - 200, 74, 652, z + 200), ...[[-362, -200], [62, -200], [-362, 188], [62, 188]].map(([x, q]) => span(x, 150, z + q, x + 12, 640, z + q + 12))), grey),
    many(upright, row(18, i => [-74 + i * 6.6, 420, z]), { tone: .8 }), many(cyl(3, 3, 128, {}, 10).geometry.clone().rotateZ(-P / 2), [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [-78, 420 + a * 79, z + b * 79]), tin), span(43, 353, z - 67, 44, 487, z + 67, { tone: .55, accent: 1 }),
    many(box(1, 134, .9), row(32, i => [44, 353, z - 64 + i * 4.13]), fine({ tone: .97 })), many(box(1, .9, 134), row(32, i => [44.6, 355.6 + i * 4.13, z]), fine({ tone: .97 })), many(tube([[0, 0, 0], [16, 4, 0], [16, 20, 0], [4, 36, 0]], 1.6, {}, 5, 4), row(16, i => [44, 499, z - 60 + i * 8]), fine({ tone: .9 })), many(tube([[0, 36, 0], [16, 30, 0], [16, 12, 0], [4, 0, 0]], 1.6, {}, 5, 4), row(16, i => [44, 305, z - 60 + i * 8]), fine({ tone: .9 })),
    span(-80, 536, z - 176, 56, 542, z + 176, dark), span(-80, 296, z - 176, 56, 302, z + 176, dark), many(box(8, 70, 60), row(5, i => [22, 226, z - 140 + i * 70]), { tone: .78 }), many(box(8, 70, 60), row(5, i => [22, 542, z - 140 + i * 70]), { tone: .78 }),
    many(slt, row(20, i => [-34, 542, z - 160 + i * 17]).concat(row(20, i => [-34, 222, z - 160 + i * 17])), { tone: 0 }), span(-300, 170, z - 180, -294, 620, z + 180, dark), many(slt, row(5, r => row(18, c => [-264, 180 + r * 86, z - 165 + c * 19])).flat(), { tone: 0 }),
    many(box(230, 8, 8), [[-190, 290, z - 184], [-190, 545, z - 184], [-190, 290, z + 184], [-190, 545, z + 184]], tin), many(box(10, 40, 90), [[-190, 150, z]], tin)), cores = group(unit(-60), unit(352));

  // Power tower: supply drawers with transformers, capacitors and heat sinks; the air pump and the contactors on the far side.
  const can = paint(group(cyl(30, 30, 104, { tone: .82 }, 20), at(cyl(26, 26, 4, { tone: .15 }, 20), 0, 104, 0), at(box(9, 8, 9, { tone: .95 }), -12, 108, 0), at(box(9, 8, 9, { tone: .95 }), 12, 108, 0)));
  const drawer = (y, kind) => group(weld(group(span(-90, y, -822, 74, y + 8, -302), span(-90, y, -822, -84, y + 168, -302)), tin), kind ? many(can, row(12, i => [-46 + i % 2 * 70, y + 8, -786 + Math.floor(i / 2) * 68]), { tone: 0 }) : group(many(box(4, 112, 300), row(9, i => [-60 + i * 14, y + 22, -650]), fine({ tone: .55 })), span(-66, y + 8, -800, 58, y + 24, -500, dark), many(cyl(11, 11, 7, {}, 16).geometry.clone().rotateZ(-P / 2), row(6, i => [54, y + 60 + i % 2 * 42, -770 + i * 48]), { tone: .95 })),
    kind ? null : group(weld(group(span(-60, y + 8, -460, 50, y + 32, -330), span(-60, y + 112, -460, 50, y + 136, -330), span(-60, y + 8, -460, 50, y + 136, -436), span(-60, y + 8, -354, 50, y + 136, -330)), { tone: .3 }), at(box(124, 74, 60, { tone: .75 }), -4, y + 35, -395)), many(box(10, 26, 26), row(4, i => [68, y + 8, -780 + i * 34]), { tone: .9 }));
  const power = group(weld(group(...[[-330, -826], [74, -826], [-330, -312], [74, -312]].map(([x, z]) => span(x, 130, z, x + 16, 1440, z + 16)), span(-330, 130, -826, 90, 146, -296), span(-330, 1424, -826, 90, 1440, -296)), black), row(7, i => drawer(150 + i * 176, i % 2)),
    span(-322, 960, -540, -110, 1410, -310, { tone: .5 }), span(-300, 980, -790, -130, 1000, -600, dark), at(cyl(66, 66, 150, { tone: .75 }, 32), -215, 1000, -700), many(washer(70, 60, 5, {}, 32), row(6, i => [-215, 1016 + i * 22, -700]), { tone: .6 }), at(cyl(40, 40, 80, { tone: .4 }, 28), -215, 1150, -700),
    tube([[-215, 1230, -700], [-215, 1290, -690], [-215, 1310, -640], [-215, 1310, -540]], 11, { tone: .9 }), span(-322, 560, -790, -110, 900, -330, { tone: .45 }), many(box(20, 90, 80), [[-332, 700, -720], [-332, 700, -610], [-332, 700, -490]], black), many(cyl(15, 15, 22, {}, 18).geometry.clone().rotateZ(P / 2), row(7, i => [-322, 850, -740 + i * 58]), tin), span(-322, 150, -790, -110, 520, -330, { tone: .5 }), many(box(6, 24, 300), row(4, i => [-324, 200 + i * 74, -560]), dark));

  // Covers: two doors on each side, a sheet with a folded edge and stiffeners inside.
  const doors = s => { const z = [-864, -132, 600], pan = (z0, z1) => group(span(s > 0 ? 398 : -406, 96, z0 + 2, s > 0 ? 406 : -398, 1476, z1 - 2, { tone: .6 }), weld(group(...[[96, 110, z0 + 2, z1 - 2], [1462, 1476, z0 + 2, z1 - 2], [96, 1476, z0 + 2, z0 + 16], [96, 1476, z1 - 16, z1 - 2], [770, 800, z0 + 2, z1 - 2]].map(([a, b, c, d]) => span(s > 0 ? 376 : -400, a, c, s > 0 ? 400 : -376, b, d))), { tone: .55 }), many(box(3, 560, 620), [[s * 396, 140, (z0 + z1) / 2], [s * 396, 850, (z0 + z1) / 2]], { tone: .8 })); return group(pan(z[0], z[1]), pan(z[1], z[2]), s > 0 ? group(span(406, 1330, 470, 409, 1356, 576, black), many(box(2, 12, 8), row(7, i => [410, 1337, 564 - i * 13]), fine({ tone: .95 }))) : null, many(box(6, 80, 14), [[s * 406, 760, -118], [s * 406, 760, -146]], black)); };

  // Channel cables: a pair for data (bus) and a pair for control signals (tag), with the block connectors that IBM used.
  const plug = d => group(span(-46, -17, -30, 46, 17, 30, d ? { tone: .3 } : { tone: .75 }), span(-40, -12, 30, 40, 12, 40, black), many(box(6, 5, 12), row(10, i => [-34 + i * 7.5, i % 2 ? 2 : -8, 32]), fine({ tone: .97 })), at(turn(cyl(8, 8, 8, tin, 6), -P / 2), 0, 0, -30));
  const cable = (i, d) => { const x = -170 + i * 116, x2 = 480 + i * 104, z2 = -1420 + i * 24, y = 330; return group(at(plug(d), x, y, -906), tube([[x, y, -930], [x, y - 6, -980], [x + 14, 160, -1030], [x + 60, 26, -1090 - i * 6], [x + 170, 15, -1180 - i * 20], [(x + x2) / 2 + 80, 15, -1290 + i * 6], [x2 - 60, 15, z2 - 60 + 24], [x2 + 4, 18, z2 + 70]].map((q, n, a) => (n === 7 ? [x2, 18, z2 + 70] : n === 6 ? [x2 - 14, 15, z2 - 6] : q)), 14, d ? { tone: .35 } : { kind: KIND.signal, tone: .6, accent: 1 }, 60, 10), at(plug(d), x2, 18, z2 + 98)); };
  const cables = group(span(-240, 290, -872, 280, 372, -862, tin), row(4, i => cable(i, i % 2)));

  return assembly({ id: 'system360', name: 'Mainframe of 1965', dims: [.813, 1.524, 1.727], parts: [
    piece('Console panel', 'Lamps show what the registers hold. Dials and keys let the operator set an address, load a program and stop the machine.', console_, [0, 1110, 716], [0, 0, 1500]),
    piece('Logic gate A', 'A hinged frame with boards full of small circuit cards. It holds the processor logic and the channels.', gateA, [300, 910, -34], [2400, 0, 0]),
    piece('Logic gate B', 'The second hinged frame. Its wired pin side faces the pin side of gate A.', gateB, [185, 910, -34], [1250, 0, 0]),
    piece('Microprogram store', 'Punched plastic cards hold the steps of each instruction. Boards sense the copper spots on the cards.', store, [-146, 1060, 150], [-1300, 0, 0], [-1300, 1300, 0]),
    piece('Core storage', 'Two units of tiny magnetic rings, the main memory. Together they keep 65,536 bytes.', cores, [-146, 390, 146], [-1900, 0, 0], [-1900, 0, 1300]),
    piece('Power supplies', 'Turn the three-phase mains into the low direct voltages for the logic, the lamps and the core storage.', power, [-120, 780, -560], [0, 0, -1500], [0, 700, -1500]),
    piece('Frame', 'A steel frame that carries every unit, with the gray surround of the console in front.', frame, [0, 760, 0]),
    piece('Right covers', 'Two doors that open for service and hide the logic gates.', doors(1), [390, 786, -132], [1300, 0, 0], [1300, 0, -3000]),
    piece('Left covers', 'Two doors in front of the storage units and the power controls.', doors(-1), [-390, 786, -132], [-3000, 0, 0]),
    piece('Channel cables', 'Bus cables carry data and tag cables carry control signals to tapes, disks and printers.', cables, [0, 330, -868], [0, 0, -1100]),
  ] });
};
