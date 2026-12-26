// The three-box wall telephone of 1882, which Western Electric built for the Bell companies, in millimeters.
// Published: the whole set 31.5 x 8 x 7 inches (set of Bell Canada, made by Western Electric, Miller & Miller auction), top box 5 1/2 x 10 1/8 inches, battery box 6 x 10 7/8 inches (Antique Telephone History).
// In proportion from the photograph on that page: the middle box, the bells, the receiver and the places on the board. The inside follows the usual form of the time: a generator with three magnets, a polarized ringer, the Blake transmitter in section and a Leclanche cell.
// Built with the front to +z, then turned so that the front looks to +x and the side with the receiver to +z.
import { arc, disc, rect, plan } from './plan.js';
export const meta = {
  id: 'wallphone', name: 'Wall telephone', tier: '1880s',
  caption: 'The three-box telephone of 1882, made by Western Electric for the Bell companies: bells, transmitter, and battery on one board.',
  source: ['https://www.antiquetelephonehistory.com/we3box.html', 'https://www.barnebys.com/auctions/lot/early-bell-canada-blake-magneto-3-box-telephone-jv1cYAvcOg', 'https://en.wikisource.org/wiki/Popular_Science_Monthly/Volume_70/May_1907/Notes_on_the_Development_of_Telephone_Service_VI'],
  view: { height: 1.099, radius: 1.154, target: [-0.027, 0.235, -0.208] },
};
export default k => {
  const { T, KIND, group, at, turn, box, cyl, ball, washer, revolve, many, tube, extrude, helix, assembly } = k, { flat, part: put } = plan(k), P = Math.PI;
  const X = o => turn(o, 0, 0, -P / 2), Z = o => turn(o, P / 2, 0, 0), R = ([x, y, z]) => [z, y, -x], part = (name, note, node, pos, ...go) => put(name, note, turn(node, 0, P / 2, 0), R(pos), ...go.map(R));
  const wood = { tone: .82 }, dark = { tone: .76 }, nickel = { tone: .93 }, black = { tone: .08 }, brass = { tone: .72 }, iron = { tone: .6 }, copper = { tone: .55, accent: 2 };
  /** Board that stands: outline in x and y, thickness d towards +z from z = 0. */
  const stand = (pts, d, hint, holes) => { const m = extrude(pts, d, hint, holes); m.geometry.translate(0, 0, d / 2); return m; };
  const frame = (w, h, d, t, hint) => group(stand(rect(w, h, 1), d, hint, [rect(w - 2 * t, h - 2 * t, .5)]));
  const screw = (r = 3.4) => group(cyl(r, r * .8, 1.6, brass, 16), at(box(r * 1.7, .3, .7, black), 0, 1.5, 0)), post = () => Z(group(cyl(5, 5, 3, nickel, 18), cyl(3, 3, 12, nickel, 12), at(cyl(5.2, 5.2, 4, nickel, 18), 0, 7, 0)));
  const TOP = 646.5, MID = 403;                                   // middle of the top box and of the transmitter box

  // Backboard with the two upper cases, which are open in front, the row of binding posts and the wires between the boxes.
  const wires = [-40, -20, 0, 20, 40], backboard = group(stand([[-101.5, 0], [101.5, 0], [101.5, 786], [90, 800], [-90, 800], [-101.5, 786]], 18, wood), at(stand([[-96, 5], [96, 5], [96, 783], [87, 794], [-87, 794], [-96, 783]], 4, wood), 0, 0, 18),
    at(frame(140, 257, 110, 9, dark), 0, TOP, 22), at(frame(130, 142, 62, 9, dark), 0, MID, 22), wires.map(x => at(post(), x, 505, 22)), wires.slice(1, 4).map(x => tube([[x, 505, 31], [x + 1, 496, 34], [x * .9, 484, 30], [x * .85, 473, 30]], 1.5, black, 20, 6)),
    [[-88, 780], [88, 780], [-88, 20], [88, 20], [-88, 400], [88, 400]].map(([x, y]) => at(Z(screw(5)), x, y, 22)), at(Z(cyl(3, 3, 6, brass, 12)), -60, 310, 22));

  // Hand generator: three horseshoe magnets over iron pole pieces, the turning coil between them, two gears and the crank.
  const shoe = [[-39, 0], [-39, 88], ...arc(0, 88, 39, P, 0, 20), [39, 0], [29, 0], [29, 88], ...arc(0, 88, 29, 0, P, 20), [-29, 0]];
  const magnet = extrude(shoe, 20, {}).geometry.rotateY(P / 2), gear = (r, w, n, hint) => X(group(washer(r, 4, w, hint, 48), many(box(1.7, w, 3), Array.from({ length: n }, (_, i) => { const a = i * 2 * P / n; return [Math.cos(a) * (r + .8), 0, -Math.sin(a) * (r + .8), a + P / 2]; }), hint)));
  const pole = [[-29, -4], [-29, 34], [-8, 34], ...arc(0, 14, 19.5, P * .62, P * 1.38, 14), [-8, -4]], poleB = pole.map(([z, y]) => [-z, y]);
  const generator = group(many(magnet, [-37, -14, 9].map(x => [x, 0, 0]), { tone: .24 }), [pole, poleB].map(o => { const m = extrude(o, 72, iron); m.geometry.rotateY(-P / 2); return at(m, -14, 0, 0); }), at(box(112, 5, 84, wood), 1, -9, 0), at(box(4, 78, 60, brass), -54, -4, 0), at(box(4, 78, 60, brass), 27, -4, 0),
    at(X(cyl(4, 4, 86, iron, 16)), -56, 14, 0), at(X(group(at(cyl(17, 17, 5, iron, 32), 0, 0, 0), at(cyl(17, 17, 5, iron, 32), 0, 63, 0), at(cyl(15.5, 15.5, 58, copper, 32), 0, 5, 0), many(washer(16.4, 15, 1.5, {}, 32), Array.from({ length: 19 }, (_, i) => [0, 6 + i * 3, 0]), { tone: .7, accent: 2 }))), -48, 14, 0),
    at(gear(8, 9, 14, brass), 31, 14, 0), at(gear(40, 6, 60, brass), 32, 64.4, 0), at(X(cyl(4.5, 4.5, 138, iron, 20)), -56, 64.4, 0), at(X(washer(9, 4.5, 3, nickel, 24)), 70, 64.4, 0), at(X(cyl(9, 9, 8, nickel, 24)), 80, 64.4, 0),
    at(turn(box(5, 58, 11, nickel), P / 2 - .25, 0, 0), 85, 64.4, 0), at(X(group(cyl(4, 4, 6, nickel, 16), at(revolve([[0, 0], [7, 0], [10, 12], [9.5, 26], [6, 33], [0, 34]], {}, wood, 28), 0, 5, 0))), 86, 77.6, 51));

  // Bells: the door of the top box with two gongs outside, and the ringer with its two coils behind it.
  const gong = () => Z(revolve([[0, 13], [8, 13], [19, 10], [27, 3], [29, -4], [27.6, -4], [25.6, 2], [18, 8.4], [8, 11.4], [0, 11.4]], {}, nickel, 44));
  const spool = () => group(cyl(4, 4, 36, iron, 16), at(cyl(9.6, 9.6, 28, copper, 28), 0, 4, 0), many(washer(10.2, 9, .9, {}, 28), Array.from({ length: 14 }, (_, i) => [0, 4.4 + i * 1.95, 0]), { tone: .7, accent: 2 }), many(washer(11.4, 4, 2, {}, 28), [[0, 2, 0], [0, 32, 0]], black));
  const door = group(stand(rect(140, 257, 2), 9, wood, [rect(9, 20, 2, 0, 70)]), at(stand(rect(126, 243, 2), 3, wood, [rect(9, 20, 2, 0, 70)]), 0, 0, 9), [-1, 1].map(s => group(at(gong(), s * 32, 86, 21), at(Z(cyl(3.4, 3.4, 20, brass, 14)), s * 32, 86, 11), at(Z(screw(4.4)), s * 32, 86, 34))),
    [-16, 16].map(x => at(spool(), x, 62, -13)), at(box(44, 4, 12, iron), 0, 98, -13), at(box(8, 6, 13, brass), 0, 100, -13), at(box(42, 3.4, 11, iron), 0, 55, -13), at(Z(cyl(2.4, 2.4, 12, brass, 12)), 0, 53, -13), at(box(9, 9, 3, brass), 0, 48, -3), tube([[0, 57, -10], [0, 64, -4], [0, 70, 6], [0, 77, 18], [0, 86, 24]], 1.1, nickel, 26, 8), at(ball(4.6, nickel, 18), 0, 88, 25),
    [-98, 98].map(y => at(cyl(3, 3, 30, brass, 14), 70, y - 15, 11)), at(stand(rect(13, 24, 2), 2, brass, [disc(0, 3, 2, 12)]), -54, -20, 12), at(stand(rect(52, 13, 1), .8, { tone: .8 }), 0, -92, 12));

  // Switch hook: a brass lever with a fork outside, its spring and three contact springs inside the box.
  const fork = flat([...arc(0, 0, 18, P * .33, P * 1.67, 24), ...arc(0, 0, 11.6, P * 1.67, P * .33, 24)], 4.6, nickel).geometry;
  const lever = group(at(k.mesh(fork, nickel), 0, 0, 0), at(box(64, 4.6, 6, nickel), 47, 0, 0), at(stand(rect(22, 40, 3), 3, brass), 72, -6, -8), at(Z(cyl(3.4, 3.4, 14, brass, 16)), 70, 2, -7), at(box(3, 46, 7, { tone: .8 }), 43.5, -20, 0), at(box(3, 20, 24, black), 78, -40, -5), [0, 1, 2].map(i => at(turn(box(1, 34, 6, { tone: .85 }), 0, 0, .06), 70 + i * 4, -36, 5 - i)), many(cyl(1.8, 1.8, 1.6, {}, 12).geometry.rotateZ(P / 2), [[70.4, -6, 4], [74.4, -6, 3]], { kind: KIND.signal, tone: .6 }));

  // Receiver: hard rubber shell with the long pole inside, hung by its neck, and the cord back to the binding posts.
  const receiver = group(revolve([[0, 0], [6, 0], [8, 7], [20, 9], [34, 9], [35.5, 12], [35.5, 26], [32, 30], [24, 37], [18.5, 48], [16.5, 62], [15.5, 150], [16.5, 186], [16.5, 190], [11, 193], [10.6, 205], [16.5, 208], [16.5, 219], [13, 222], [0, 222]], { crease: .4 }, { tone: .12 }, 52), many(washer(36.2, 35, 1.4, {}, 52), [[0, 14, 0], [0, 22, 0]], { tone: .3 }),
    [-7, 7].map(x => at(group(cyl(2.2, 2.2, 10, brass, 12), at(cyl(4, 4, 4, brass, 16), 0, 4, 0)), x, 221, 0)),
    [[-7, 0], [7, 1]].map(([x, i]) => tube([[x, 226, 0], [x - 22 - i * 4, 236, 6], [-48 - i * 4, 205, 14], [-50 - i * 5, 100, 22], [-44 - i * 6, -40, 22], [-20 - i * 4, -128 - i * 8, 8], [18, -118 - i * 8, -14], [44 + i * 3, -50, -30], [72 + i * 20, 0, -46]], 1.9, { tone: .6, accent: 1 }, 110, 7)));

  // Induction coil on a small board that stands in the transmitter box.
  const coil = group(stand(rect(100, 40, 2), 5, wood), at(X(group(cyl(5, 5, 86, iron, 18), at(cyl(12, 12, 66, copper, 32), 0, 10, 0), many(washer(12.7, 11.4, 1.1, {}, 32), Array.from({ length: 27 }, (_, i) => [0, 11 + i * 2.4, 0]), { tone: .7, accent: 2 }))), -43, 0, 20), [-36, 32].map(x => at(stand(rect(4, 34, 1), 32, wood), x, 0, 5)), [[-44, 14], [-44, -14], [44, 14], [44, -14]].map(([x, y]) => at(post(), x, y, 5)));

  // Blake transmitter: iron ring, diaphragm in rubber, and behind it (the disc is drawn with a piece cut out) the platinum point and the carbon button on two springs.
  const ringR = 47, blake = group(at(stand(disc(0, 0, ringR, 60), 5, { tone: .3 }, [disc(0, 0, 36, 48)]), 0, 0, -5), at(stand([[4, -6], ...arc(0, 0, 39, -P * .62, P * .4, 40)], 1.2, { tone: .82, accent: 1 }), 0, 0, -6.4), at(stand([...arc(0, 0, 40.6, -P * .62, P * .4, 40), ...arc(0, 0, 36.4, P * .4, -P * .62, 40)], 3.4, black), 0, 0, -8.6), at(stand(rect(16, 22, 2), 9, { tone: .3 }), 0, 46, -14), at(stand(rect(16, 22, 2), 9, { tone: .3 }), 0, -46, -14),
    at(box(12, 90, 4, { tone: .4 }), 0, -48, -26), at(box(12, 4, 14, { tone: .4 }), 0, 42, -26), at(turn(box(12, 26, 3, { tone: .4 }), -.5, 0, 0), 0, -58, -14), at(Z(group(cyl(3, 3, 26, brass, 14), at(cyl(6, 6, 4, brass, 20), 0, 24, 0))), 0, -49, -28), at(box(10, 10, 10, black), 0, 34, -24),
    at(box(5, 40, .8, brass), 0, -4, -13), at(box(7, 40, 1.4, brass), 0, -4, -20), at(Z(cyl(2, 2, 5.4, { kind: KIND.signal, tone: .5 }, 16)), 0, 0, -12.8), at(Z(cyl(8, 8, 5, black, 28)), 0, 0, -18), at(Z(cyl(10, 10, 3, brass, 28)), 0, 0, -20.6), [-41, 41].map(x => at(Z(screw(3.4)), x, 0, 0)));

  // Door of the middle box with the funnel that leads the voice to the diaphragm.
  const mouth = group(at(stand(rect(130, 142, 2), 6, wood, [disc(0, 0, 25, 44)]), 0, 0, 0), at(stand(rect(116, 128, 2), 4, wood, [disc(0, 0, 29, 44)]), 0, 0, 6), Z(revolve([[8, 0], [25, 0], [29, 6], [32, 10], [32, 12.4], [28, 12.4], [15, 7], [9, 2]], {}, dark, 48)), at(cyl(2.6, 2.6, 24, brass, 14), 65, 34, 8), at(cyl(2.6, 2.6, 24, brass, 14), 65, -58, 8), at(stand(rect(9, 16, 2), 1.6, brass, [disc(0, 2, 1.6, 12)]), -51, 0, 10));

  // Battery box: a cover without a back, and its lid is the sloping shelf to write on.
  const cover = group(at(stand([[-76, 0], [76, 0], [76, 268], [-76, 268]], 9, wood, [rect(116, 230, 2, 0, 133)]), 0, 0, 111), at(stand(rect(120, 234, 2, 0, 133), 5, dark), 0, 0, 112), [-1, 1].map(s => at(box(9, 268, 111, wood), s * 71.5, 0, 55.5)), at(box(152, 8, 111, wood), 0, 0, 55.5));
  const shelf = extrude([[0, 268], [120, 268], [156, 264], [156, 276], [0, 291]], 203, wood); shelf.geometry.rotateY(-P / 2); cover.add(shelf, at(box(170, 5, 8, dark), 0, 263, 124), ...[-1, 1].map(s => at(Z(screw(4)), s * 60, 14, 120)));

  // Wet cell: glass jar with a wide mouth, porous pot with the carbon plate, and the zinc rod.
  const cell = group(revolve([[0, 0], [48, 0], [51, 3], [51, 118], [44, 128], [40, 131], [40, 146], [43, 150], [37.5, 150], [36.5, 131], [47, 118], [47, 5], [0, 5]], { crease: .4 }, { kind: KIND.glass, tone: .95 }, 52), at(cyl(46, 46, 92, { kind: KIND.glass, tone: .7 }, 48), 0, 5.4, 0), at(washer(27, 23, 142, { tone: .75 }, 40), -7, 6, 0), at(cyl(23, 23, 134, { tone: .3 }, 36), -7, 8, 0), at(box(26, 42, 7, black), -7, 140, 0), at(cyl(28, 28, 5, black, 36), -7, 146, 0), at(box(18, 9, 11, { tone: .85 }), -7, 180, 0), at(cyl(3, 3, 14, brass, 12), -7, 187, 0), at(cyl(5, 5, 4, brass, 16), -7, 191, 0),
    at(cyl(5.5, 5.5, 164, { tone: .8 }, 20), 29, 8, 0), tube([[29, 171, 0], [32, 186, 0], [38, 206, -14], [40, 236, -34], [40, 262, -44]], 1.5, { tone: .2 }, 40, 7), tube([[-7, 199, 0], [-10, 214, -4], [-24, 230, -20], [-28, 246, -36], [-28, 262, -44]], 1.5, { tone: .2 }, 40, 7));

  return assembly({ id: 'wallphone', name: 'Wall telephone', dims: [.178, .8, .203], parts: [
    part('Backboard', 'A walnut board that hangs on the wall. It carries the two upper boxes and the wires between them.', backboard, [0, 0, 0]),
    part('Hand generator', 'Turning the crank spins a coil between three magnets. The current rings the bells at the other end of the line.', generator, [0, 545, 77], [0, 0, 270]),
    part('Bells', 'Two small bells on the door of the top box. Behind the door, two coils swing the hammer from bell to bell.', door, [0, TOP, 132], [0, 0, 500]),
    part('Switch hook', 'The receiver hangs on this fork. When it is lifted, the fork moves up and connects the parts for speaking.', lever, [-113, 702, 72], [-130, 0, 0]),
    part('Receiver', 'The part to hold at the ear. A long magnet with a coil moves a thin iron disc and makes sound.', receiver, [-113, 504, 72], [-290, 0, 60]),
    part('Induction coil', 'A small transformer that makes the weak voice current fit for the long line.', coil, [0, MID, 22], [0, 0, 130]),
    part('Blake transmitter', 'The microphone. The voice presses a platinum point against a button of carbon, and the current changes with it.', blake, [0, MID, 84], [0, 0, 240]),
    part('Mouthpiece', 'The door of the middle box, with a funnel that leads the voice to the transmitter.', mouth, [0, MID, 84], [0, 0, 350]),
    part('Wet cell', 'A glass jar with a liquid, a carbon plate and a zinc rod. It feeds the transmitter.', cell, [0, 22, 74], [0, 0, 60]),
    part('Battery box', 'A cover for the battery. Its sloping top is a shelf to write on.', cover, [0, 12, 22], [0, 0, 330]),
  ] });
};
