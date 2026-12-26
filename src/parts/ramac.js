// The disk storage unit IBM 350 of 1956, in millimeters. x is the length of the cabinet, z the depth, and the window looks towards +z.
// Published: 65 x 32 x 72 inches with covers and 60 x 29 x 68 without (IBM's planning manual of 1959); 50 disks of 24 inches, 0.1 inch thick with gaps of 0.3 inch, a pair of arms with a way of 6 inches, a motor of 1 1/2 hp (Noyes and Dickinson, 1956).
// Not published, so taken in proportion from the photos in that paper and of the unit at the Computer History Museum: the castings, the shroud, the access mechanism and the frame. The belt drive and the look of the electronics are assumptions. The panes of glass are left out, so that the disks show.
import { arc, disc, rect, plan } from './plan.js';
export const meta = {
  id: 'ramac', name: 'First disk drive', tier: '1950s',
  caption: 'The IBM 350 of 1956, the first disk drive on the market: 50 large disks and one pair of arms that moves from disk to disk.',
  source: ['https://bitsavers.org/pdf/ibm/305_ramac/A26-7960-2_RAMAC_305_Installation_Manual_Physical_Planning_1959.pdf', 'https://bitsavers.org/pdf/afips/1956-02_%2309.pdf'],
  view: { height: 4.6, radius: 5, target: [0, 1.2, 0] },
};
export default k => {
  const { KIND, group, at, turn, box, cyl, washer, revolve, many, tube, extrude, assembly } = k, { flat, part } = plan(k), P = Math.PI;
  const b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), steel = { tone: .72 }, dark = { tone: .14 }, alu = { tone: .88 };
  const L = 1524, D = 737, H = 1727, CX = 50, CZ = 0, R = 304.8, G = 10.16, Y0 = 830, N = 50; // the shaft stands at CX; the lowest disk lies at Y0

  // Frame: welded square tube, casters and leveling screws. The cross rails carry the disk array.
  const post = (h, x, y, z) => b(50, h, 50, x, y, z, steel), X = L / 2 - 25, Z = D / 2 - 25;
  const frame = group([-X, X].flatMap(x => [-Z, Z].map(z => post(H - 110, x, 110, z))), [150, 560, H - 50].flatMap(y => [...[-Z, Z].map(z => b(L - 100, 50, 50, 0, y, z, steel)), ...[-X, X].map(x => b(50, 50, D - 100, x, y, 0, steel))]), [CX - 250, CX + 250].map(x => b(50, 50, D - 100, x, 560, 0, steel)), b(50, 50, D - 100, -685, 560, 0, steel), [CX + 220, CX + 440].map(x => b(50, 50, D - 100, x, 150, 0, steel)),
    [-X, X].flatMap(x => [-Z, Z].map(z => group(at(turn(cyl(50, 50, 32, { tone: .1 }, 28), P / 2), x * .93, 50, z * .9 - 16), b(8, 70, 44, x * .93 - 20, 45, z * .9, { tone: .5 }), b(60, 8, 60, x * .93, 104, z * .9, { tone: .5 }), b(8, 70, 44, x * .93 + 20, 45, z * .9, { tone: .5 })))));

  // The rack of electronics at the left end: tube units in rows, relays below, and wires along the side.
  const units = [], bulbs = []; for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) { units.push([-26, 60 + r * 118, -250 + i * 62]); for (const q of [0, 1]) bulbs.push([12, 74 + r * 118 + q * 46, -250 + i * 62]); }
  const rack = group([-290, 290].map(z => b(34, 760, 24, 0, 0, z, steel)), [0, 740].map(y => b(34, 20, 560, 0, y, 0, steel)), many(box(20, 100, 48), units.map(([x, y, z]) => [x + 22, y, z]), { tone: .55 }), many(cyl(9, 9, 34, {}, 14).geometry.clone().rotateZ(-P / 2), bulbs.map(([x, y, z]) => [x - 4, y + 4, z]), { tone: .95 }), many(cyl(4, 4, 8, {}, 10).geometry.clone().rotateZ(-P / 2), bulbs.map(([x, y, z]) => [x + 30, y + 4, z]), { tone: .2, eachId: false }),
    many(box(30, 34, 24), Array.from({ length: 16 }, (_, i) => [4, 664, -262 + i * 35]), { tone: .8 }), many(box(6, 26, 18), Array.from({ length: 16 }, (_, i) => [22, 668, -262 + i * 35]), { tone: .3, accent: 2 }), [0, 1, 2].map(i => tube([[-14, 30, -270 + i * 9], [-18, 300, -270 + i * 9], [-14, 730, -270 + i * 9]], 4, { tone: .2 + i * .25 })), b(6, 700, 560, -18, 20, 0, { tone: .4 }));

  // Lower casting with the bearing of the shaft, the belt pulley under it, and the pad for the access mechanism.
  const low = group(revolve([[60, 0], [338, 0], [338, 26], [326, 40], [326, 175], [310, 175], [310, 60], [90, 60], [90, 190], [60, 190]], { crease: .3 }, alu, 96), many(box(18, 60, 40), Array.from({ length: 12 }, (_, i) => { const a = i * P / 6 + .2; return [345 * Math.cos(a), 0, 345 * Math.sin(a), -a, .8, 1, 1]; }), { tone: .7 }), cyl(26, 26, 250, { tone: .5 }, 32), at(washer(70, 26, 12, { tone: .4 }), 0, 188, 0), at(revolve([[30, 0], [150, 0], [150, 8], [140, 14], [140, 30], [150, 36], [150, 44], [30, 44]], {}, { tone: .3 }, 72), 0, -110, 0), at(cyl(30, 30, 90, { tone: .5 }, 24), 0, -90, 0), b(110, 60, 190, -365, 0, 0, alu));

  // Disk array. Each disk has a bare ring in the middle; between the disks sit spacer rings on the hub.
  const all = Array.from({ length: N }, (_, i) => [0, i * G, 0]), diskG = washer(R, 142, 2.54, {}, 72), array = group(many(diskG, all, { tone: .42, accent: 1 }), many(washer(154, 120, G - 2.54, {}, 40), all.map(([x, y]) => [x, y + 2.54, 0]), { tone: .9, eachId: false }), at(cyl(142, 142, N * G + 16, { tone: .6 }, 48), 0, -8, 0),
    at(cyl(158, 150, 22, alu, 64), 0, N * G, 0), at(cyl(70, 60, 26, { tone: .5 }, 40), 0, N * G + 22, 0), at(cyl(158, 158, 20, alu, 64), 0, -20, 0), many(cyl(8, 8, 8, {}, 6), Array.from({ length: 8 }, (_, i) => [118 * Math.cos(i * P / 4), N * G + 22, 118 * Math.sin(i * P / 4)]), dark), at(washer(R - 8, 156, .4, { tone: .3, accent: 1 }, 72), 0, (N - 1) * G + 2.54, 0));

  // Shroud: sheet metal around the back, a clear panel at the front, an opening towards the arms, and the upper casting.
  const wall = (R1, R2, a, z, h, hint) => flat([...arc(0, 0, R2, a, z, 40), ...arc(0, 0, R1, z, a, 40)], h, hint), SH = 590, open = P * .93;
  const shroud = group(wall(322, 326, -P + .32, .1, SH, { tone: .84 }), wall(322, 326, 1.66, open - .05, SH, { tone: .84 }), at(wall(321, 325, .1, 1.66, 74, { tone: .95 }), 0, SH - 74, 0), at(wall(321, 325, .1, 1.66, 30, { tone: .95 }), 0, 0, 0), [.1, 1.66].map(a => at(turn(b(8, SH, 22, 325, 0, 0, { tone: .7 }), 0, -a, 0), 0, 0, 0)),
    at(group(flat(disc(0, 0, 338, 96), 22, alu, [disc(0, 0, 70, 40)]), washer(78, 40, 40, { tone: .6 }, 48), many(cyl(9, 9, 8, {}, 6), Array.from({ length: 12 }, (_, i) => [312 * Math.cos(i * P / 6), 22, 312 * Math.sin(i * P / 6)]), dark), b(110, 22, 190, -365, 0, 0, alu)), 0, SH, 0));

  // Drive motor with its fan cover, a pulley and the belt up to the shaft of the disks.
  const belt = () => { const o = (r1, r2, d) => { const a = Math.acos((r2 - r1) / d); return [...arc(-d, 0, r2, a, 2 * P - a, 40), ...arc(0, 0, r1, -a, a, 24)]; }; return flat(o(46, 146, 330), 14, { tone: .12 }, [o(41, 141, 330)]); };
  const motor = group(cyl(92, 92, 200, { tone: .5, accent: 2 }, 48), many(box(6, 170, 12), Array.from({ length: 24 }, (_, i) => { const a = i * P / 12; return [95 * Math.cos(a), 14, 95 * Math.sin(a), -a]; }), { tone: .45, accent: 2 }), at(cyl(96, 70, 26, { tone: .7 }, 48), 0, 200, 0), at(cyl(14, 14, 130, { tone: .8 }, 24), 0, 226, 0), at(revolve([[14, 0], [52, 0], [52, 5], [41, 9], [41, 26], [52, 30], [52, 36], [14, 36]], {}, { tone: .35 }, 48), 0, 297, 0), at(belt(), 0, 308, 0), at(turn(cyl(26, 26, 130, { tone: .75 }, 28), P / 2), 0, 178, 92), b(250, 8, 250, 0, -8, 0, steel), many(box(20, 26, 40), [[-88, 0, 0], [88, 0, 0]], steel));

  // Access mechanism: the way with a hole for each disk, a guide post, the drive box with the drum for the steel cable, and the motor under it.
  const HM = 787, way = group(b(70, HM, 44, -66, 0, -62, { tone: .5, accent: 2 }), many(cyl(2.6, 2.6, 2, {}, 8).geometry.clone().rotateX(P / 2), all.map(([, y]) => [-66, y + 221.3, -40.5]), dark), at(cyl(12, 12, HM, alu, 24), -66, 0, 66), b(190, 22, 210, -70, HM, 0, alu), b(190, 22, 210, -70, -22, 0, alu),
    at(turn(cyl(26, 26, 14, { tone: .9 }, 32), P / 2), -108, HM - 34, -4), b(8, 40, 24, -108, HM - 40, 3, steel), tube([[-134, HM - 34, 3], [-134, 400, 3], [-128, -60, 3]], 2, dark), tube([[-82, HM - 34, 3], [-82, 420, 3], [-90, -60, 3]], 2, dark), many(cyl(15, 15, 62, {}, 20), [[-130, HM + 22, -60], [-95, HM + 22, -60], [-60, HM + 22, -60], [-130, HM + 22, -24], [-95, HM + 22, -24], [-60, HM + 22, -24]], { tone: .85 }),
    [-1, 1].map(s => b(190, 150, 8, -70, -172, s * 92, alu)), b(190, 14, 210, -70, -186, 0, alu), at(turn(cyl(56, 56, 60, { tone: .4 }, 40), P / 2), -108, -96, -78), many(washer(58, 50, 3, {}, 32).geometry.clone().rotateX(P / 2), Array.from({ length: 6 }, (_, i) => [-108, -96, -70 + i * 9]), { tone: .8 }), at(turn(cyl(44, 44, 70, { tone: .75 }, 40), P / 2), -108, -96, -14), many(washer(46, 42, 2, {}, 32).geometry.clone().rotateX(P / 2), Array.from({ length: 11 }, (_, i) => [-108, -96, -10 + i * 6]), { tone: .15, eachId: false }), at(turn(cyl(12, 12, 200, { tone: .9 }, 20), P / 2), -108, -96, -100), at(turn(cyl(34, 34, 60, { tone: .3 }, 28), P / 2), -108, -96, 100),
    at(cyl(50, 50, 120, { tone: .35 }, 40), -40, -312, 0), at(cyl(36, 50, 10, { tone: .5 }, 40), -40, -322, 0), at(cyl(10, 10, 60, alu, 16), -40, -190, 0));
  // Carriage with its pair of arms. A head sits on the end of each arm, one above and one below the chosen disk.
  const DY = 4.4, blade = [[-20, -26], [60, -22], [186, -9], [198, -9], [198, 9], [186, 9], [60, 22], [-20, 26]], carriage = group(b(104, 74, 14, -66, -37, -30, { tone: .7 }), b(104, 74, 14, -66, -37, 32, { tone: .7 }), b(16, 74, 48, -110, -37, 1, { tone: .7 }), at(washer(22, 12.4, 74, { tone: .6 }, 32), -66, -37, 66), b(30, 30, 20, -66, -15, 46, { tone: .6 }), [-1, 1].map(s => at(washer(20, 12, 4, {}, 24), -66, s * 41 - 2, 66)),
    [-1, 1].map(s => group(at(flat(blade, 2.4, { tone: .85, accent: 3 }, [rect(60, 14, 5, 52)]), 0, s * DY - 1.2, 0), at(cyl(8, 8, 2.6, { kind: KIND.signal, tone: .5 }, 20), 190, s * 2.9 - 1.3, 0), b(70, 10, 30, -40, s * 10 - 5, 0, { tone: .5 }))), at(turn(cyl(9, 9, 60, { tone: .9 }, 20), P / 2), -86, 22, 34), tube([[-86, 22, 94], [-150, 40, 110], [-190, 10, 80], [-160, -20, 30], [-117, -10, 6]], 4, { tone: .15 }), b(40, 16, 18, -96, 37, -2, { tone: .3 }));

  // Covers: front with the wide window and the name plate; a hood of top, back and sides.
  const HL = 826, HD = 407, front = group(extrude([[-HL, 0], [HL, 0], [HL, 1700], [-HL, 1700]], 18, { tone: .8 }, [[[-700, 720], [700, 720], [700, 1560], [-700, 1560]]]), [[-712, 700, 12, 880], [712, 700, 12, 880]].map(([x, y, w, h]) => b(w * 2, h, 14, x, y, 12, alu)), [700, 1560].map(y => b(1448, 20, 14, 0, y, 12, alu)), b(150, 34, 5, -600, 1610, 11, { tone: .1 }), many(box(14, 16, 2), [-650, -628, -606, -574, -552, -530].map(x => [x, 1619, 14]), { tone: .95, eachId: false }), b(2, 640, 2, 0, 30, 9.5, dark), [-60, 60].map(x => b(16, 60, 12, x, 380, 12, alu)));
  const hood = group(b(2 * HL, 1700, 16, 0, 0, -HD + 8, { tone: .75 }), [-1, 1].map(s => at(turn(extrude([[-390, 0], [388, 0], [388, 1700], [-390, 1700]], 16, { tone: .75 }, s > 0 ? [rect(170, 220, 14, -170, 1330), rect(170, 220, 14, 90, 1330)] : []), 0, P / 2), s * (HL - 8), 0, 0)), at(flat(rect(2 * HL, 2 * HD, 24), 40, { tone: .12 }), 0, 1700, 0), [-1, 1].map(s => at(box(4, 220, 170, { kind: KIND.glass, tone: .5 }), HL - 8, 1220, s * 130 + 40)), many(box(3, 10, 600), Array.from({ length: 9 }, (_, i) => [HL + .5, 130 + i * 26, 0]), dark));
  const MX = CX - 460 + 66, AY = Y0 + 30 * G + 1.27; // place of the way, and height of the arms at disk 31
  return assembly({ id: 'ramac', name: 'First disk drive', dims: [1.651, 1.829, .813], parts: [
    part('Front cover', 'Its wide window shows the turning disks to the people in the room. The glass is left out here.', front, [0, 85, HD - 9 + 9], [0, 0, 1500]),
    part('Hood', 'The top, the sides and the back. For service, all covers come off.', hood, [0, 85, 0], [0, 0, -1750]),
    part('Shroud', 'A round housing. Its clear front is left open here. A gap at the side lets the arms in.', shroud, [CX, 785, CZ], [0, 1250, 0], [-1250, 1250, 0]),
    part('Disk array', 'Fifty coated aluminum disks turn 1,200 times a minute and hold 5 million characters.', array, [CX, Y0, CZ], [0, 1150, 0]),
    part('Access arms', 'Two arms with one head each reach around a disk, from above and from below.', carriage, [MX, AY, 0], [-1150, 0, 0], [-1150, 0, 660]),
    part('Access mechanism', 'Carries the arms up and down. A steel cable pulls them to the disk, then to the track.', way, [MX, 610, 0], [-1150, 0, 0]),
    part('Lower casting', 'A heavy ring of metal that holds the bearings of the shaft.', low, [CX, 610, CZ], [0, 420, 0]),
    part('Drive motor', 'Turns all the disks through a belt. It has 1.5 horsepower.', motor, [CX + 330, 208, 0], [0, 0, 900]),
    part('Electronics rack', 'Relays choose the way of the arms, and amplifiers make the weak signal of the heads stronger.', rack, [-685, 610, 0], [-1400, 160, 0]),
    part('Frame', 'Welded steel tubes on wheels. The whole unit weighs 785 kilograms.', frame, [0, 0, 0]),
  ] });
};
