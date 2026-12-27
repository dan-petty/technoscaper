// The Chappe telegraph station of Marcy near Lyon, station 55 of the line Paris to Lyon. +z is the side of the signal arms, +x the side of the doors.
// Published: tower 4 x 4 m and 7 m high, mast 7.8 m, regulator 4.5 m, arms 2 m, two floors with a ladder, the furniture. The arms are .35 and .3 m wide (FNARH).
// In proportion from photos of the tower: wall lean, doors, balcony, shutters, the two posts of the mast, the iron forks. The two peep holes, the desk and the inside of the manipulator follow the general texts on Chappe stations.
export const meta = {
  id: 'opticaltower', name: 'Optical telegraph tower', tier: '1790s',
  caption: 'The station of Marcy on the French line from Paris to Lyon: wooden arms on the roof pass signals from hill to hill.',
  source: ['https://fr.wikipedia.org/wiki/Tour_du_t%C3%A9l%C3%A9graphe_Chappe_de_Marcy', 'https://fnarh.net/les-telecommunications-francaises-1793-2000/'],
  view: { height: 17, radius: 13.5, target: [1, 5.2, 1] },
};
export default k => {
  const { KIND, group, at, turn, box, slab, cyl, ball, washer, revolve, tube, bar, many, weld, extrude, pack, assembly } = k, P = Math.PI, Q = P / 2;
  const WALL = .45, H = 7, UP = 3.5, TOP = UP + .12 + 7.6, zR = .72, zA = .86, L = 2.05, aim = P / 4;
  /** The walls lean in a little: every point moves to the middle with its height. Only for geometry that stands at its final place. */
  const taper = o => { const w = weld(group(o), o.userData), p = w.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const s = 1 - .0055 * p.getY(i); p.setX(i, p.getX(i) * s); p.setZ(i, p.getZ(i) * s); } return w; };
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  // A wall lies in x and y and looks to +z; it goes from x0 to x1. holes: [x, y, width, height].
  const wall = (x0, x1, holes, turnY) => {
    const put = o => turn(o, 0, turnY, 0), inHole = (x, y, w, h) => holes.some(([a, b, c, d]) => x + w > a - c / 2 - .3 && x - w < a + c / 2 + .3 && y + h > b - .3 && y < b + d + .3), stones = [], quoins = [];
    for (let r = 0; r < 34; r++) for (let x = x0 + .5 + rnd() * .3; x < x1 - .5; x += .55 + rnd() * .5) { const y = .15 + r * .2, w = .22 + rnd() * .3; if (rnd() < .42 && !inHole(x, y, w / 2, .15)) stones.push(at(box(w, .11 + rnd() * .05, .05), x, y, 2 - .015)); }
    for (let r = 0; r < 12; r++) quoins.push(at(box(r % 2 ? .62 : .4, .5, .05), x0 + (r % 2 ? .31 : .2), .1 + r * .56, 1.99), at(box(r % 2 ? .4 : .62, .5, .05), x1 - (r % 2 ? .2 : .31), .1 + r * .56, 1.99), at(box(.05, .5, WALL), x0 + .01, .1 + r * .56, 2 - WALL / 2));
    const body = extrude([[x0, 0], [x1, 0], [x1, H], [x0, H]], WALL, {}, holes.map(([x, y, w, h]) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]])); body.position.z = 2 - WALL / 2;
    const all = (list, hint) => list.map(s => { const t = taper(put(s)); Object.assign(t.userData, hint()); return t; });
    const b = taper(put(body)); b.userData.tone = .78; const cope = taper(put(at(box(x1 - x0 + .06, .1, WALL + .1), (x0 + x1) / 2 - .03, H, 2 - WALL / 2 + .01))); cope.userData.tone = .5;
    return group(b, cope, all(stones, () => ({ tone: .62 + rnd() * .3 })), all(quoins, () => ({ tone: .55 })));
  };
  const on = (o, tone, ry) => { const t = taper(turn(o, 0, ry, 0)); t.userData.tone = tone; return t; };
  const lintel = (x, y, w, h, ry) => on(group(at(box(w + .5, .28, .08), x, y + h, 1.98), at(box(.2, h, .08), x - w / 2 - .1, y, 1.98), at(box(.2, h, .08), x + w / 2 + .1, y, 1.98)), .6, ry);
  const door = (x, y, w, h, ry) => group(on(at(box(w, h, .06), x, y, 1.8), .25, ry), [-1, 0, 1].map(i => on(at(box(w / 3 - .03, h - .1, .03), x + i * w / 3, y + .05, 1.85), .35, ry)), on(at(ball(.045, {}, 10), x + w / 2 - .12, y + h * .45, 1.9), .8, ry));

  // Door wall (+x): a door below, a door with a balcony above. In the wall frame +x points to the back (-z).
  const doors = [[0, .12, .86, 2.1], [0, 3.62, .86, 2.05]], ry = Q, rail = [];
  for (let i = 0; i <= 12; i++) rail.push(at(cyl(.012, .012, .92, {}, 6), -.78 + i * .13, 3.6, 2.62)); for (const s of [-.78, .78]) for (let i = 0; i < 5; i++) rail.push(at(cyl(.012, .012, .92, {}, 6), s, 3.6, 2.1 + i * .13));
  rail.push(bar([-.78, 4.52, 2.62], [.78, 4.52, 2.62], .022), bar([-.78, 4.52, 2.62], [-.78, 4.52, 1.96], .022), bar([.78, 4.52, 2.62], [.78, 4.52, 1.96], .022), bar([-.78, 3.66, 2.62], [.78, 3.66, 2.62], .016));
  const bracket = x => { const b = extrude([[1.93, 3.42], [2.55, 3.42], [2.5, 3.28], [2.25, 3.2], [2.1, 2.95], [1.93, 2.9]], .2); return at(turn(b, 0, -Q, 0), x, 0, 0); };
  const doorWall = group(wall(-2, 1.55, doors, ry), doors.map(d => [lintel(...d, ry), door(...d, ry)]).flat(), on(at(box(1.8, .16, .74), 0, 3.42, 2.31), .65, ry), [-.6, .6].map(x => on(bracket(x), .55, ry)), on(group(...rail), .12, ry), on(at(box(1.1, .12, .4), 0, 0, 2.18), .6, ry));

  // Window wall (+z): shutters below, a peep hole for the telescope above.
  const PX = -1.2, PY = 5.02, win = [[-.05, 1.35, 1, 1.2], [PX, PY - .16, .34, .34]];
  const shutter = s => group(on(at(box(.49, 1.18, .05), -.05 + s * .25, 1.36, 2), .4, 0), [-.16, 0, .16].map(x => on(at(box(.14, 1.12, .02), -.05 + s * .25 + x, 1.39, 2.03), .5, 0)), [.2, .95].map(y => on(at(box(.46, .05, .02), -.05 + s * .26, 1.36 + y, 2.045), .1, 0)));
  const windowWall = group(wall(-2, 1.55, win, 0), win.map(w => lintel(...w, 0)), shutter(-1), shutter(1));

  // Rear walls, floors and the living room below.
  const plank = (n, y, h, tone) => many(box(3.06 / n - .012, h, 3.06), Array.from({ length: n }, (_, i) => [-1.53 + (i + .5) * 3.06 / n, y, 0]), { tone });
  const n = 14, boards = []; for (let i = 0; i < n; i++) { const x = -1.53 + (i + .5) * 3.06 / n, cut = x > .7; boards.push([x, UP, cut ? -.44 : 0, 0, 1, 1, cut ? 2.18 / 3.06 : 1]); }
  const bed = group(at(box(.85, .12, 1.8, { tone: .35 }), 0, .32, 0), many(box(.07, .62, .07), [[-.39, 0, -.87], [.39, 0, -.87], [-.39, 0, .87], [.39, 0, .87]], { tone: .3 }), at(slab(.8, .14, 1.7, .08, { tone: .95 }), 0, .44, 0), at(slab(.6, .1, .34, .1, { tone: .8 }), 0, .57, -.62), at(slab(.84, .05, 1, .06, { tone: .55 }), 0, .57, .32));
  const table = (w, d, h, t) => group(at(slab(w, .045, d, .03, { tone: t }), 0, h, 0), many(box(.055, h, .055), [[-w / 2 + .06, 0, -d / 2 + .06], [w / 2 - .06, 0, -d / 2 + .06], [-w / 2 + .06, 0, d / 2 - .06], [w / 2 - .06, 0, d / 2 - .06]], { tone: t * .8 }), at(box(w - .1, .09, d - .1, { tone: t * .9 }), 0, h - .09, 0));
  const chair = () => group(at(box(.4, .04, .38, { tone: .5 }), 0, .44, 0), many(cyl(.018, .018, .44, {}, 6), [[-.17, 0, .16], [.17, 0, .16]], { tone: .35 }), many(cyl(.018, .018, .92, {}, 6), [[-.17, 0, -.17], [.17, 0, -.17]], { tone: .35 }), many(box(.34, .06, .02), [[0, .62, -.17], [0, .75, -.17], [0, .87, -.17]], { tone: .45 }));
  const stove = group(many(cyl(.02, .02, .16, {}, 8), [[-.15, 0, -.15], [.15, 0, -.15], [-.15, 0, .15], [.15, 0, .15]], { tone: .1 }), at(cyl(.24, .22, .62, { tone: .15 }, 24), 0, .16, 0), at(washer(.26, .1, .04, { tone: .3 }, 24), 0, .78, 0), at(box(.18, .16, .03, { tone: .45, accent: 2 }), 0, .3, .235), tube([[0, .8, 0], [0, 1.7, 0], [0, 2.25, 0], [0, 2.45, -.12], [0, 2.5, -.35], [0, 2.5, -1.1]], .055, { tone: .2 }, 30, 12));
  const ladder = group(bar([-.17, 0, 0], [-.17, 4.5, -.95], .03), bar([.17, 0, 0], [.17, 4.5, -.95], .03), Array.from({ length: 14 }, (_, i) => { const y = .3 + i * .29; return bar([-.17, y, -y * .211], [.17, y, -y * .211], .018); })); ladder.traverse(m => m.isMesh && (m.userData.tone = .6));
  const back = group(wall(-2, 1.55, [], P), wall(-2, 1.55, [], -Q), at(box(3.98, .1, 3.98, { tone: .5 }), 0, 0, 0), plank(9, .1, .02, .7), many(box(3.06, .16, .14), [[0, -1.2], [0, -.5], [0, .2], [-.42, .9]].map(([x, z]) => [x, UP - .16, z, 0, x ? .72 : 1, 1, 1]), { tone: .35 }), many(box(3.06 / n - .01, .06, 3.06), boards, { tone: .72 }),
    at(bed, -1.05, .12, -.55), at(table(.8, .6, .74, .5), .75, .12, -1.05), at(turn(chair(), 0, 2.7, 0), .75, .12, -.42), at(stove, -.18, .12, -1.18), at(ladder, 1.12, .12, 1.28));

  // Mast: two oak posts with rungs between them, a cap on top.
  const y0 = UP + .06, post = z => group(at(box(.24, 7.72, .13, { tone: .75 }), 0, y0, z), [-1, 1].map(s => at(turn(extrude([[0, 0], [.42, 0], [0, .42]], .09, { tone: .5 }), 0, s > 0 ? 0 : P, 0), s * .12, y0, z)));
  const rungs = Array.from({ length: 12 }, (_, i) => [0, y0 + .55 + i * .55, 0]), cap = extrude([[-.34, 0], [.34, 0], [.34, .05], [.05, .17], [-.05, .17], [-.34, .05]], .98, { tone: .3 }); cap.position.y = y0 + 7.72;
  const PV = y0 + 7.36, MY = y0 + 1.3; // height of the pivot and of its copy
  const mast = group(post(-.3), post(.3), many(box(.07, .07, .5), rungs, { tone: .6 }), cap, many(box(.32, .3, .06), [[0, PV - .15, -.385], [0, PV - .15, .385], [0, MY - .15, .385], [0, MY - .15, -.385]], { tone: .2 }));

  // Louvers in a frame, from x = a to x = b, with its middle on y = 0.
  const blind = (a, b, w, t, tone) => { const N = Math.round((b - a) / .085), s = (b - a - .12) / N, slat = group(turn(box(.075, w - .09, .012), 0, .75, 0)); return group(at(box(b - a, .05, t, { tone }), (a + b) / 2, w / 2 - .05, 0), at(box(b - a, .05, t, { tone }), (a + b) / 2, -w / 2, 0), many(box(.06, w - .1, t), [[a + .03, -w / 2 + .05, 0], [b - .03, -w / 2 + .05, 0]], { tone }), many(weld(slat), Array.from({ length: N }, (_, i) => [a + .06 + (i + .5) * s, -w / 2 + .045, 0]), { tone: tone + .25, eachId: true })); };
  const wheel = (r, t = .05, tone = .55) => weld(group(turn(group(revolve([[r * .72, 0], [r, 0], [r - .025, t * .35], [r - .025, t * .65], [r, t], [r * .72, t]], {}, {}, 28), at(cyl(r * .2, r * .2, t * 1.4, {}, 16), 0, -t * .2, 0), [0, 1, 2, 3, 4, 5].map(i => bar([0, t / 2, 0], [Math.cos(i * P / 3) * r * .8, t / 2, Math.sin(i * P / 3) * r * .8], r * .06, {}, 6))), Q, 0, 0)), { tone });
  const loop = (r0, r1, z, r = .012) => [-1, 1].map(s => bar([-L, s * .115, z], [L, s * .115, z], r, { tone: .9 }, 5));
  const regulator = group(blind(-2.25, -.2, .35, .08, .12), blind(.2, 2.25, .35, .08, .12), at(box(.52, .35, .1, { tone: .15 }), 0, -.175, 0), at(turn(cyl(.2, .2, .05, { tone: .4 }, 28), Q, 0, 0), 0, 0, .05), at(turn(cyl(.05, .05, .1, { tone: .8 }, 14), Q, 0, 0), 0, 0, .09),
    many(box(.3, .3, .03), [[-L, -.15, -.05], [L, -.15, -.05], [-L, -.15, .05], [L, -.15, .05]], { tone: .45 }), [-1, 1].map(s => at(wheel(.115, .04), s * L, 0, -.1)), loop(0, 0, -.08));
  // One arm: axis at the origin, blades along +x. The fork is on the other side.
  const arms = f => [-1, 1].map(s => at(turn(f(), 0, 0, s < 0 ? aim : P - aim), s * L, 0, 0));
  const arm = () => group(blind(-.12, 1.88, .3, .06, .12), at(box(.34, .24, .075, { tone: .3 }), .05, -.12, 0), at(turn(cyl(.045, .045, .24, { tone: .8 }, 14), Q, 0, 0), 0, 0, -.2));
  const fork = () => group(tube([[.1, .13, 0], [-.35, .1, 0], [-.75, .02, 0]], .016, { tone: .35 }, 16, 8), tube([[.1, -.13, 0], [-.35, -.1, 0], [-.75, -.02, 0]], .016, { tone: .35 }, 16, 8), bar([-.72, 0, 0], [-1.12, 0, 0], .02, { tone: .35 }, 8), bar([-.33, .1, 0], [-.33, -.1, 0], .012, { tone: .35 }), at(ball(.075, { tone: .55 }, 20), -1.14, 0, 0), at(turn(washer(.15, .046, .025, { tone: .45 }, 24), Q, 0, 0), 0, 0, 0), [-1, 1].map(s => at(box(.2, .05, .025, { tone: .45 }), .07, s * .125 - .025, .0)));

  // Three rope loops go down the mast: one turns the regulator, two turn the arms.
  const lanes = [[-.05, .27], [.45, .2], [.54, .2]], ropes = group(lanes.flatMap(([z, r]) => [[PV, 1], [MY, .9]].map(([y]) => at(wheel(r, .06, .5), 0, y, z + .03))), lanes.map(([z, r]) => [-1, 1].map(s => bar([s * r * .93, MY, z + .06], [s * r * .93, PV, z + .06], .014, { tone: .95, accent: 1 }, 6))).flat(), [PV, MY].map(y => at(turn(cyl(.035, .035, 1.05, { tone: .25 }, 14), Q, 0, 0), 0, y, -.42)));

  // The small copy at the foot of the mast: an iron lever with a wheel and a handle at each end, in the same pose as the arms.
  const S = .62, manipulator = group(at(box(S * 2 + .1, .07, .035, { tone: .25 }), 0, -.035, 0), at(turn(cyl(.1, .1, .05, { tone: .45 }, 24), Q, 0, 0), 0, 0, -.01), many(box(.2, .04, .05), [[-.3, -.02, .02], [.3, -.02, .02]], { tone: .4 }),
    [-1, 1].map(s => group(at(wheel(.17, .06, .7), s * S, 0, -.05), at(turn(cyl(.03, .03, .16, { tone: .3 }, 12), Q, 0, 0), s * S, 0, -.06), at(turn(group(bar([0, 0, 0], [.42, 0, 0], .018, { tone: .3, accent: 1, kind: KIND.signal }, 8), at(turn(revolve([[0, 0], [.018, 0], [.034, .05], [.026, .12], [.034, .17], [0, .2]], {}, { tone: .85 }, 16), 0, 0, -Q), .4, 0, 0)), 0, 0, s < 0 ? aim : P - aim), s * S, 0, .085))), [-1, 1].flatMap(s => [bar([-S, s * .155, -.075], [S, s * .155, -.075], .009, { tone: .9 }, 5)]));

  // Two telescopes in fixed wooden boxes, one for each neighbor.
  const scope = () => group(at(box(.24, .035, 1.1, { tone: .6 }), 0, -.13, 0), many(box(.03, .24, 1.1), [[-.105, -.095, 0], [.105, -.095, 0]], { tone: .65 }), many(box(.24, .03, .16), [[0, .145, -.4], [0, .145, .4]], { tone: .5 }), at(turn(group(cyl(.062, .062, 1, { tone: .8 }, 24), at(washer(.075, .055, .08, { tone: .4 }, 24), 0, .98, 0), at(cyl(.055, .055, .01, { tone: .5, kind: KIND.glass }, 24), 0, 1.02, 0), at(cyl(.036, .036, .3, { tone: .55 }, 20), 0, -.28, 0), at(revolve([[.02, 0], [.05, -.03], [.05, .02], [.02, .03]], {}, { tone: .25 }, 20), 0, -.29, 0)), Q, 0, 0), 0, .01, -.42),
    many(box(.06, 1.3, .06), [[-.08, -1.43, -.42], [.08, -1.43, -.42], [-.08, -1.43, .42], [.08, -1.43, .42]], { tone: .4 }), many(box(.2, .05, .04), [[0, -.9, -.42], [0, -.9, .42]], { tone: .4 }), many(box(.04, .05, .84), [[-.08, -.9, 0], [.08, -.9, 0]], { tone: .4 }));
  const scopes = group(at(scope(), PX, PY - .02, .98), at(turn(scope(), 0, P, 0), 1.0, PY - .02, -.98));

  // The place of the operator: desk, open log, ink, stool.
  const log = group(at(box(.36, .03, .26, { tone: .3 }), 0, 0, 0), many(box(.165, .012, .24), [[-.086, .03, 0], [.086, .03, 0]], { tone: 1 }), many(box(.12, .002, .008), Array.from({ length: 12 }, (_, i) => [i < 6 ? -.086 : .086, .042, -.09 + (i % 6) * .036]), { tone: .3 }));
  const seat = group(at(box(.34, .04, .3, { tone: .55 }), 0, .44, 0), many(cyl(.02, .02, .44, {}, 6), [[-.13, 0, -.11], [.13, 0, -.11], [-.13, 0, .11], [.13, 0, .11]], { tone: .35 }));
  const desk = group(table(.95, .55, .74, .6), at(turn(log, 0, .12, 0), -.1, .785, .03), at(cyl(.035, .028, .055, { tone: .1 }, 16), .22, .785, -.1), bar([.22, .82, -.1], [.3, 1.0, -.16], .005, { tone: .95 }), at(group(cyl(.05, .05, .015, { tone: .4 }, 16), cyl(.014, .014, .16, { tone: .98 }, 10)), .38, .785, .1), at(seat, -.05, 0, .52));

  // Roof: a low pyramid of boards behind the coping, with a slot for the mast and its ropes.
  const roof = (() => { const R = 1.86, top = .42, out = [], tri = i => { const rows = []; for (let r = 0; r < 7; r++) { const a = R * (1 - r / 8.2), h = top * r / 8.2, b = a - R / 8.2; rows.push(turn(at(turn(extrude([[-a, 0], [a, 0], [b, .232], [-b, .232]], .035), .222 - Q, 0, 0), 0, h, a), 0, i * Q, 0)); } return rows; }; for (let i = 0; i < 4; i++) tri(i).forEach((o, r) => { const w = weld(group(o), { tone: r % 2 ? .45 : .55 }); out.push(w); }); out.push(at(box(.12, .1, 1.6, { tone: .3 }), -.36, .33, .1), at(box(.12, .1, 1.6, { tone: .3 }), .36, .33, .1), at(box(.84, .1, .12, { tone: .3 }), 0, .33, .87), at(box(.84, .1, .12, { tone: .3 }), 0, .33, -.67)); return group(...out); })();

  const part = (name, note, node, pos, ...go) => ({ name, note, node: pack(group(node)), at: pos, ...(go.length && { explode: go }) });
  return assembly({ id: 'opticaltower', name: 'Optical telegraph tower', dims: [4, 12.3, 4], parts: [
    part('Regulator', 'The long beam on top of the mast. It turns to four positions.', regulator, [0, PV, zR], [0, 0, 2.5]),
    part('Indicator arms', 'Two arms at the ends of the beam. Their angles, read together with the beam, make the signal.', group(arms(arm)), [0, PV, zA], [0, 0, 4.9]),
    part('Counterweights', 'Iron forks on the far side of each arm that hold it in balance.', group(arms(fork)), [0, PV, zA + .06], [0, 0, 7]),
    part('Mast and ladder', 'Two oak posts that carry the signal. The rungs between them are a ladder for repairs.', mast, [0, 0, 0]),
    part('Ropes and pulleys', 'Three rope loops carry each move of the hand up to the beam and the two arms.', ropes, [0, 0, 0]),
    part('Manipulator', 'A small copy of the arms. The operator sets it, and the large arms on the roof take the same pose.', manipulator, [0, MY, zR], [0, 0, 1.2]),
    part('Telescopes', 'Two telescopes in fixed boxes. Each one looks at one neighbor station.', scopes, [0, 0, 0]),
    part('Operator’s desk', 'A place to write down the signals. The operators passed them on and did not know what they meant.', turn(desk, 0, Q, 0), [-1.2, UP + .06, -.35]),
    part('Roof', 'It keeps the workroom dry. The mast and the ropes go through a slot in the middle.', roof, [0, H - .16, 0], [0, 2.1, 0]),
    part('Door wall', 'The way into the living room below, and a door with a balcony above.', doorWall, [0, 0, 0], [5, 0, 0]),
    part('Window wall', 'The window of the living room has shutters. The small hole above is for a telescope.', windowWall, [0, 0, 0], [0, 0, 5.4]),
    part('Living room', 'Bed, table, chair and stove for the men between the watches. A ladder goes up to the workroom.', back, [0, 0, 0]),
  ] });
};
