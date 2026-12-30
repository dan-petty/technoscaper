// Voyager: ten-sided body 1.78 m across and 0.47 m high, dish 3.7 m. 1 unit = 1 m. +y points at Earth.
// The boom of the magnetometers (13 m) and the two antennas (10 m) are drawn shorter, so that the body stays large enough to see.
export const meta = {
  id: 'voyager', name: 'Voyager', tier: '1970s', earth: [0, 1, 0],
  caption: 'Voyager: two of them left in 1977, and both still talk to Earth from between the stars',
  source: ['https://science.nasa.gov/mission/voyager/spacecraft/', 'https://en.wikipedia.org/wiki/Voyager_1', 'https://en.wikipedia.org/wiki/Voyager_program'],
  view: { height: 8.6, radius: 6.4, target: [0, .55, .4] },
};
export default k => {
  const { KIND, group, at, turn, box, cyl, ball, ring, washer, dish, bar, many, weld, lattice, assembly } = k, Q = Math.PI / 2, H = .47, F = .846, gold = { kind: KIND.signal, tone: .6 };
  const side = (o, a, r, y = 0) => turn(at(o, 0, y, r), 0, a, 0), turnOf = i => (45 + i * 36) * Math.PI / 180, along = (o, x) => turn(o, 0, 0, x ? -Q : 0);

  // Dish: the mirror, its small second mirror on three legs, and the feed in the middle.
  const legs = [0, 1, 2].map(i => i * 2.094 + .4), R = 1.85, antenna = group(dish(R, .52, .04, { tone: .97 }, 72), at(ring(R, .03, { tone: .5 }, 72), 0, .5, 0), at(cyl(.2, .13, .34, { tone: .6 }, 28), 0, .01, 0), at(cyl(.26, .3, .05, { tone: .75, accent: 1 }, 32), 0, 1.0, 0),
    weld(group(...legs.map(a => bar([Math.sin(a) * 1.15, .2, Math.cos(a) * 1.15], [Math.sin(a) * .2, 1.0, Math.cos(a) * .2], .025))), { tone: .35 }), many(washer(.9, .885, .01, {}, 60), [[0, .125, 0]], { tone: .6 }),
    weld(group(...[0, 1, 2, 3, 4].map(i => { const a = i * 1.2566; return bar([Math.sin(a) * .62, -.36, Math.cos(a) * .62], [Math.sin(a) * .8, .06, Math.cos(a) * .8], .022); })), { tone: .4 }));

  // Body: ten bays around a hole for the tank. The plate of the record sits on the bay that faces the viewer.
  const bays = [...Array(10)].map((_, i) => i), louver = weld(group(box(.44, H - .1, .03), ...[0, 1, 2, 3].map(i => at(box(.36, .025, .03), 0, .07 + i * .075, .025))));
  const body = group(turn(washer(.89, .5, H, { tone: .8 }, 10), 0, -.157, 0), ...bays.filter(i => i).map(i => side(group(louver.clone()), turnOf(i), F, .05)), turn(washer(.91, .86, .03, { tone: .3 }, 10), 0, -.157, 0), at(turn(washer(.91, .86, .03, { tone: .3 }, 10), 0, -.157, 0), 0, H, 0), many(box(.1, .1, .1), bays.map(i => [Math.sin(turnOf(i) + .314) * .8, H, Math.cos(turnOf(i) + .314) * .8, turnOf(i)]), { tone: .5 }));

  // The record in its gold cover: grooves, label and the drawing of the needle.
  const record = side(group(at(box(.44, H - .1, .03, { tone: .6 }), 0, 0, 0), at(turn(group(cyl(.18, .18, .025, gold, 48), at(washer(.15, .14, .006, { tone: .2 }, 48), 0, .025, 0), at(washer(.105, .095, .006, { tone: .2 }, 48), 0, .025, 0), at(cyl(.045, .045, .008, { tone: .95 }, 24), 0, .025, 0)), Q, 0, 0), 0, .185, .015)), turnOf(0), F, .05);

  const card = weld(group(box(.4, .05, .3), ...[0, 1, 2, 3, 4, 5].map(i => at(box(.08, .03, .09), -.13 + (i % 3) * .13, .05, i < 3 ? -.07 : .07))));
  const computers = group(many(card, [0, 1, 2].map(i => [0, i * .12, 0]), { tone: .55, accent: 2 }), at(box(.04, .36, .34, { tone: .35 }), -.22, 0, 0));
  const reel = weld(group(cyl(.13, .13, .02, {}, 32), at(cyl(.05, .05, .05, {}, 20), 0, .02, 0), at(washer(.13, .11, .02, {}, 32), 0, .05, 0)));
  const recorder = group(box(.62, .1, .4, { tone: .45 }), many(reel, [[-.15, .1, 0], [.15, .1, 0]], { tone: .9 }), at(box(.12, .08, .06, gold), 0, .1, .16), weld(group(bar([-.26, .14, .05], [-.06, .14, .17], .012), bar([.26, .14, .05], [.06, .14, .17], .012)), { tone: .15 }));
  const tank = group(at(ball(.35, { tone: .9 }, 40), 0, .24, 0), at(washer(.38, .34, .04, { tone: .35 }, 40), 0, .22, 0), at(cyl(.04, .04, .1, { tone: .4 }, 12), 0, -.2, 0), weld(group(...[0, 1, 2, 3].map(i => bar([Math.sin(i * Q) * .36, .24, Math.cos(i * Q) * .36], [Math.sin(i * Q) * .5, .36, Math.cos(i * Q) * .5], .02))), { tone: .4 }));

  // Three nuclear batteries, one behind the other, each with fins.
  const cell = weld(group(cyl(.13, .13, .54, {}, 24), ...[...Array(8)].map((_, i) => turn(at(box(.09, .48, .014), .16, .03, 0), 0, i * Q / 2, 0)), at(cyl(.17, .17, .03, {}, 24), 0, 0, 0), at(cyl(.17, .17, .03, {}, 24), 0, .52, 0)));
  const power = group(...[0, 1, 2].map(i => at(turn(group(cell.clone()), 0, 0, Q), -1.05 - i * .6, 0, 0)), ...[0, 1, 2].map(i => at(turn(cyl(.1, .1, .03, { kind: KIND.heat, tone: .7 }, 20), 0, 0, Q), -1.6 - i * .6, 0, 0)), weld(group(bar([0, .1, .12], [-1.05, .05, .1], .022), bar([0, .1, -.12], [-1.05, .05, -.1], .022), bar([0, -.12, 0], [-1.05, -.1, 0], .022), bar([-.5, .08, .11], [-.5, .08, -.11], .016)), { tone: .4 }));
  const each = power.children.slice(0, 3); each.forEach(o => o.traverse(m => { if (m.isMesh) Object.assign(m.userData, { tone: .4 }); }));

  const science = group(along(lattice(.2, .16, 2.1, 7, .013, { tone: .4 }), true), at(box(.22, .2, .2, { tone: .75 }), .95, .1, 0), at(cyl(.07, .1, .16, { tone: .9 }, 20), .95, .3, 0), at(box(.2, .16, .24, { tone: .6, accent: 2 }), 1.45, .1, 0), at(turn(cyl(.05, .05, .2, { tone: .9 }, 16), Q, 0, 0), 1.45, .18, .12));
  const lens = (r, l, hint) => at(turn(group(cyl(r, r, l, hint, 28), at(cyl(r * .8, r * .8, .012, { tone: .06 }, 28), 0, l, 0)), Q, 0, 0), 0, 0, 0);
  const cameras = group(at(cyl(.09, .09, .22, { tone: .4 }, 20), 0, -.1, 0), at(box(.7, .12, .3, { tone: .55 }), 0, .12, 0), at(lens(.11, .72, { tone: .95 }), -.2, .36, -.3), at(lens(.08, .4, { tone: .95 }), .07, .33, -.12), at(lens(.2, .3, { tone: .7, accent: 1 }), .34, .42, -.12));
  const field = group(turn(lattice(.17, .12, 4.2, 16, .01, { tone: .45 }), Q, 0, 0), at(cyl(.13, .13, .24, { tone: .8 }, 20), 0, -.12, 0), at(box(.16, .16, .16, { tone: .7, accent: 1 }), 0, -.08, 2.1), at(box(.18, .18, .18, { tone: .7, accent: 1 }), 0, -.09, 4.24));
  const whips = group(at(box(.2, .14, .3, { tone: .5 }), 0, -.07, 0), bar([0, 0, .1], [-2.2, -.2, 2.3], .02, { tone: .25 }), bar([0, 0, -.1], [-2.2, -.2, -2.3], .02, { tone: .25 }));

  const parts = [
    { name: 'High-gain antenna', note: 'The dish sends the data to Earth and hears the orders. It is 3.7 m wide.', node: antenna, at: [0, .88, 0], explode: [0, 1.9, 0] },
    { name: 'Golden Record', note: 'A record with sounds, music and pictures of Earth, for anyone who finds the spacecraft.', node: record, at: [0, 0, 0], explode: [.95, 0, .95] },
    { name: 'Body', note: 'A ring of ten boxes. Each box holds a part of the electronics.', node: body, at: [0, 0, 0] },
    { name: 'Computers', note: 'Three kinds of computer, two of each: for the orders, for the direction and for the data.', node: computers, at: [.0, .06, 0], explode: [[0, -1.0, 0], [1.05, -1.0, -1.05]] },
    { name: 'Tape recorder', note: 'It keeps data on a tape until there is time to send them.', node: recorder, at: [0, .06, 0], explode: [[0, -1.0, 0], [-1.05, -1.0, 1.05]] },
    { name: 'Propellant tank', note: 'Fuel for the small jets that keep the dish pointed at Earth.', node: tank, at: [0, 0, 0], explode: [0, -3.0, 0] },
    { name: 'Nuclear batteries', note: 'Three of them turn the heat of plutonium into electric power. The Sun is much too far away for solar cells.', node: power, at: [-.8, .15, 0], explode: [-1.1, 0, 0] },
    { name: 'Science boom', note: 'It holds the detectors for charged particles away from the body.', node: science, at: [.8, .2, 0], explode: [1.0, 0, 0] },
    { name: 'Cameras', note: 'A platform that turns, with two television cameras and other instruments. They took the pictures of the planets.', node: cameras, at: [3.0, .25, 0], explode: [1.9, 0, 0] },
    { name: 'Magnetometer boom', note: 'It carries sensors for magnetic fields. The real boom is 13 m long, and it is drawn shorter here.', node: field, at: [.1, .2, .85], explode: [0, 0, 1.1] },
    { name: 'Plasma antennas', note: 'Two rods that hear waves in the thin gas between the stars. Each is 10 m long, and drawn shorter here.', node: whips, at: [-.75, -.05, 0], explode: [-.9, -1.0, 0] },
  ];
  return assembly({ id: meta.id, name: meta.name, dims: [7.4, 2.4, 6.5], parts });
};
