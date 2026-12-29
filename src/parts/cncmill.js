// A vertical machining center in metres. The door is at the front (+z). The table moves along x and z, the head climbs along y. The right wall is left out, and a nut of a ball screw stands beside the machine, enlarged and cut open.
export const meta = {
  id: 'cncmill', name: 'CNC machine', tier: 'Interior',
  caption: 'It cuts a part out of a solid block, as a program tells it. The right wall is left out. A ball screw also stands beside it, enlarged and cut open.',
  source: ['https://en.wikipedia.org/wiki/Milling_(machining)', 'https://en.wikipedia.org/wiki/Ball_screw', 'https://en.wikipedia.org/wiki/Computer_numerical_control'],
  view: { target: [.12, 1.22, .1], height: 3.75, radius: 2.6 },
};
export default k => {
  const { T, KIND, group, at, turn, box, slab, cyl, ball, tube, many, extrude, washer, revolve, pack, assembly } = k, P = Math.PI, Q = P / 2, xs = [-1, 1];
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)), b = (w, h, d, x, y, z, hint) => at(box(w, h, d, hint), x, y, z), alongX = o => turn(o, 0, 0, -Q), alongZ = o => turn(o, Q, 0, 0);
  const iron = { tone: .7 }, steel = { tone: .92 }, black = { tone: .14 }, paint = { tone: .6, accent: 1 }, wet = { tone: .6, accent: 2 };
  const SZ = .3, TOP = .97, NOSE = 1.3, TIP = 1.115; // the saddle, the top of the table, the end of the spindle, the end of the cutter

  const base = group(b(1.3, .34, 1.55, 0, .1, .1, iron), b(1.0, .16, 1.45, 0, .44, .1, iron), many(cyl(.05, .06, .1, {}, 20), xs.flatMap(i => [-.55, .1, .75].map(z => [i * .55, 0, z])), black), many(box(.012, .2, .3), [[.652, .16, -.35], [.652, .16, .1], [.652, .16, .55]], { tone: .4 }), b(.5, .2, .02, 0, .18, .88, { tone: .35 }));
  const column = group(b(.66, 1.6, .42, 0, .6, -.6, iron), b(.52, .3, .02, 0, 1.75, -.385, { tone: .5 }), many(box(.012, .34, .24), [.72, 1.16, 1.6].map(y => [.333, y, -.6]), { tone: .4 }), b(.72, .06, .48, 0, 2.2, -.6, { tone: .5 }));

  // Rails with their carriages: along z on the base, along x on the saddle, along y on the column.
  const railZ = group(...xs.map(i => group(b(.045, .045, 1.2, i * .32, .6, .2, steel), many(cyl(.009, .009, .004, {}, 10), each(11, j => [i * .32, .645, -.34 + j * .108]), black), ...[-.16, .16].map(z => b(.09, .05, .12, i * .32, .62, SZ + z, { tone: .5, accent: 3 })))));
  const railX = group(...xs.map(i => group(b(.86, .035, .04, 0, .835, SZ + i * .16, steel), ...xs.map(j => b(.11, .04, .08, j * .24, .85, SZ + i * .16, { tone: .5, accent: 3 })))));
  const railY = group(...xs.map(i => group(b(.045, 1.15, .045, i * .22, 1.0, -.37, steel), ...[1.5, 1.84].map(y => b(.09, .12, .05, i * .22, y, -.345, { tone: .5, accent: 3 })))));
  /** A screw along +y with a thread, and its nut at a height. */
  const screw = (h, nut, r = .022) => group(cyl(r, r, h, { tone: .75 }, 20), many(washer(r * 1.22, r * .9, .006, {}, 20), each(Math.floor(h / .016), i => [0, .01 + i * .016, 0]), steel), at(cyl(.045, .045, .09, { tone: .6, accent: 3 }, 28), 0, nut, 0), at(cyl(.065, .065, .016, { tone: .6, accent: 3 }, 28), 0, nut, 0));
  const servo = (h = .24) => group(b(.13, .014, .13, 0, 0, 0, steel), at(slab(.115, h, .115, .02, black, 2), 0, .014, 0), at(cyl(.045, .045, .05, { tone: .5, accent: 3 }, 24), 0, h + .014, 0), b(.05, .04, .05, 0, h * .6, .075, { tone: .6 }));

  const saddle = b(.82, .13, .5, 0, .7, SZ, { tone: .55 });
  const slot = z => b(1.152, .016, .02, 0, TOP - .015, z, black), table = group(saddle, b(1.15, .078, .46, 0, .89, SZ, iron), ...[-.15, 0, .15].map(z => slot(SZ + z)), ...[-.15, 0, .15].flatMap(z => xs.map(i => b(.004, .02, .04, i * .575, TOP - .045, SZ + z, black))));
  const vise = group(b(.2, .035, .42, 0, 0, 0, { tone: .45 }), b(.2, .1, .07, 0, .035, -.11, paint), b(.2, .1, .07, 0, .035, .11, paint), b(.2, .035, .008, 0, .1, -.072, steel), b(.2, .035, .008, 0, .1, .072, steel), at(alongZ(cyl(.016, .016, .12, steel, 18)), 0, .06, .14), at(alongZ(cyl(.026, .026, .03, black, 6)), 0, .06, .25), many(box(.05, .02, .06), xs.flatMap(i => [-.14, .14].map(z => [i * .12, 0, z])), steel));
  // The part: a block with a round pocket, half done, and thin rings from the cutter on its floor.
  const round = (x, y, r, n = 36) => each(n, i => [x + r * Math.cos(i / n * 2 * P), y + r * Math.sin(i / n * 2 * P)]), work = group(b(.17, .055, .134, 0, 0, 0, { tone: .85, accent: 2 }), at(turn(extrude([[-.085, -.067], [.085, -.067], [.085, .067], [-.085, .067]], .035, { tone: .85, accent: 2 }, [round(0, 0, .05)]), -Q, 0, 0), 0, .055, 0), ...each(4, i => at(washer(.046 - i * .011, .043 - i * .011, .001, { tone: .4, accent: 2 }, 36), 0, .055, 0)));
  const chips = many(washer(.009, .006, .005, {}, 10), each(34, i => [Math.cos(i * 2.4) * (.13 + (i % 7) * .035), 0, Math.sin(i * 2.4) * (.08 + (i % 5) * .022), i]), { tone: .85, accent: 2, eachId: false });

  // The head: a box on the rails, the round housing of the spindle, its motor on top.
  const head = group(b(.36, .56, .34, 0, 1.44, -.14, paint), b(.3, .46, .26, 0, 1.48, .14, paint), at(cyl(.115, .115, .5, paint, 40), 0, 1.44, SZ), at(cyl(.085, .1, .07, steel, 40), 0, 1.37, SZ), at(cyl(.06, .06, .07, { tone: .6 }, 36), 0, NOSE, SZ), many(cyl(.007, .007, .006, {}, 6), each(8, i => [.09 * Math.cos(i * P / 4), 1.434, SZ + .09 * Math.sin(i * P / 4)]), black));
  const drive = group(at(cyl(.1, .1, .3, black, 36), 0, 0, 0), many(washer(.106, .095, .01, {}, 36), each(8, i => [0, .04 + i * .03, 0]), { tone: .45 }), at(cyl(.07, .07, .04, { tone: .5, accent: 3 }, 28), 0, .3, 0));
  // A tool in its holder, tip down on y = 0: a cutter with two turning edges, the holder with its groove.
  const holder = (len, r) => group(cyl(r, r, len, steel, 16), at(cyl(.028, .034, .05, { tone: .5 }, 28), 0, len, 0), at(washer(.05, .01, .012, { tone: .75 }, 32), 0, len + .05, 0), at(washer(.042, .01, .008, black, 32), 0, len + .062, 0), at(washer(.05, .01, .012, { tone: .75 }, 32), 0, len + .07, 0));
  const flutes = r => group(...[0, P].map(s => tube(each(22, i => [r * Math.cos(s + i * .45), .002 + i * .0043, r * Math.sin(s + i * .45)]), .0028, black, 40, 5)));
  const cutter = group(holder(.105, .016), flutes(.016));
  // The tool changer: a wheel with twelve places at its rim, and a tool hangs in ten of them.
  const RIM = .23, wheel = group(at(cyl(.2, .2, .035, { tone: .5 }, 48), 0, 0, 0), at(cyl(.06, .06, .16, { tone: .6 }, 28), 0, .035, 0), at(cyl(.05, .05, .1, black, 24), 0, .195, 0), ...each(12, i => { const a = i * P / 6 + .13, x = RIM * Math.cos(a), z = RIM * Math.sin(a), l = .05 + (i * 5 % 4) * .02, full = i % 6 !== 0, cone = full && at(cyl(.012, .022, .06, steel, 20), x, .035, z); return group(turn(b(.07, .02, .055, RIM - .02, .008, 0, { tone: .75, accent: 3 }), 0, -a, 0), cone, full && at(holder(l, .006 + (i * 7 % 3) * .005), x, -l - .082 + .035, z)); }), b(.1, .08, .42, .06, .24, -.2, iron));

  // Cooling: a tank with a pump, a hose to the head and a nozzle with its jet.
  const tank = group(b(.42, .24, .7, 0, 0, 0, { tone: .5 }), b(.4, .012, .68, 0, .24, 0, { kind: KIND.water, tone: .5 }), at(cyl(.06, .06, .2, black, 28), .08, .252, -.2), at(cyl(.035, .035, .03, wet, 20), .08, .452, -.2)), TX = .95, TZ = -.25;
  const hose = group(tube([[TX + .08, .49, TZ - .2], [TX + .06, 1.2, TZ - .22], [.62, 1.98, -.3], [.3, 1.86, .02], [.225, 1.62, .2], [.17, 1.4, SZ + .04]], .018, wet, 80, 10), at(turn(cyl(.006, .015, .07, steel, 16), 0, 0, P - .55), .17, 1.4, SZ + .04), tube([[.135, 1.345, SZ + .04], [.075, 1.24, SZ + .02], [.02, 1.13, SZ]], .006, { kind: KIND.signal, tone: .5 }, 20, 8));

  const panel = group(b(.42, .5, .07, 0, 0, 0, { tone: .3 }), b(.32, .2, .006, -.02, .26, .035, { kind: KIND.screen, tone: .2 }), many(box(.026, .02, .01), each(40, i => [-.16 + (i % 8) * .036, .06 + Math.floor(i / 8) * .032, .036]), { tone: .8 }), at(alongZ(cyl(.026, .026, .025, { tone: .5, accent: 3 }, 24)), .16, .19, .035), at(alongZ(cyl(.03, .032, .02, black, 28)), .165, .1, .035), b(.05, .05, .5, .1, .2, -.53, iron), b(.05, 1.0, .05, .1, -.75, -.53, iron));
  // The case: the left wall and the door that stands open, with a window.
  const WX = -1.02, wall = group(b(.03, 1.95, 1.65, WX, .2, .12, { tone: .8 }), b(.034, .1, 1.65, WX, 2.05, .12, paint), b(.62, 1.95, .03, WX + .32, .2, .95, { tone: .8 }), b(.4, .75, .036, WX + .34, 1.05, .95, { kind: KIND.glass, tone: .3 }), b(.44, .03, .04, WX + .34, 1.02, .952, black), b(.44, .03, .04, WX + .34, 1.8, .952, black), b(.03, .4, .05, WX + .59, 1.2, .975, black), b(.62, .1, .034, WX + .32, 2.05, .95, paint));

  // A ball screw, enlarged: the shaft with its round groove, the balls in it, half of the nut, and the pipe that brings the balls back.
  const R = .07, PITCH = .062, at1 = (t, r) => [r * Math.cos(t * 2 * P), t * PITCH, r * Math.sin(t * 2 * P)], turns = 11, S0 = 3.1, S1 = 7.9;
  const shaft = group(cyl(R - .012, R - .012, turns * PITCH + .04, { tone: .6 }, 40), tube(each(turns * 14 + 1, i => { const p = at1(i / 14, R - .013); p[1] += .035; return p; }), .015, steel, turns * 28, 8)), balls = many(ball(.0165, {}, 16), each(66, i => { const p = at1(S0 + i / 13.6, R + .002); p[1] += .035 + PITCH / 2; return p; }), { kind: KIND.signal, tone: .5, eachId: false });
  const cut = { open: P * .8 }, NY = S0 * PITCH + .01, NH = (S1 - S0) * PITCH + .07, nut = group(at(revolve([[R + .02, 0], [.135, 0], [.135, NH], [R + .02, NH]], cut, { tone: .6, accent: 3 }, 60), 0, NY, 0), at(revolve([[R + .02, 0], [.19, 0], [.19, .05], [R + .02, .05]], cut, { tone: .6, accent: 3 }, 60), 0, NY, 0), tube([[-.085, NY + .06, -.085], [-.15, NY + .075, -.15], [-.158, NY + NH / 2, -.158], [-.15, NY + NH - .075, -.15], [-.085, NY + NH - .05, -.085]], .02, steel, 40, 10));
  const large = group(b(.4, .03, .4, 0, 0, 0, { tone: .4 }), at(group(shaft, balls, nut), 0, .03, 0));

  /** pos: the place of the part. c: its middle, from pos. */
  const part = (n, name, note, node, pos, c, explode, on, call) => ({ n, name, note, on, call, node: at(pack(group(at(node, ...pos))), ...pos.map((q, i) => -q - c[i])), at: pos.map((q, i) => q + c[i]), explode }), O = [0, 0, 0];
  const motors = 'One motor for each direction. Each one measures its own angle, so the control knows where it is.', rails = 'Hard steel rails. Carriages with small balls or rollers run on them.', screws = 'Turns the spin of a motor into a straight push. Balls roll between screw and nut.';
  const wrap = p => ({ ...p, node: group(p.node) });
  return assembly({ id: 'cncmill', name: 'CNC machine', dims: [2.2, 2.4, 1.9], parts: [
    part(1, 'Base', 'Heavy cast iron. It takes the shaking of the cut.', base, O, [0, .3, .1], undefined),
    part(2, 'Column', 'Stands behind the table and carries the head.', column, O, [0, 1.4, -.6], [0, 0, -.55]),
    part(3, 'Guide rails', rails, railZ, O, [.32, .62, .6], [0, .12, 0]),
    part(3, 'Guide rails', rails, railX, O, [0, .85, SZ], [0, .42, 0], undefined, false),
    part(3, 'Guide rails', rails, railY, O, [0, 1.6, -.35], [0, 0, -.22], undefined, false),
    part(4, 'Ball screws', screws, screw(1.1, .5), [0, 1.0, -.33], [0, .7, 0], [0, 0, 0]),
    part(4, 'Ball screws', screws, alongZ(screw(1.1, .42)), [0, .65, -.25], [0, 0, .5], [0, .24, 0], undefined, false),
    part(5, 'Servo motors', motors, servo(), [0, 2.26, -.33], [0, .12, 0], [0, .25, 0]),
    part(5, 'Servo motors', motors, alongX(servo()), [.6, .85, SZ], [.12, 0, 0], [.3, .5, 0], undefined, false),
    part(5, 'Servo motors', motors, alongZ(servo(.2)), [0, .65, .89], [0, 0, .1], [0, .24, .3], undefined, false),
    part(6, 'Table', 'Moves left and right, and to the front and back. Its slots hold clamps.', table, O, [0, .93, SZ], [0, .62, .1]),
    part(7, 'Vise', 'Two jaws hold the block, so that the cutter cannot push it away.', vise, [0, TOP, SZ], [0, .08, 0], [0, .74, .12]),
    part(8, 'Workpiece', 'A block of metal, half done. The chips around it are what the cutter took away.', group(work, at(chips, 0, -.05, 0)), [0, 1.025, SZ], [0, .05, 0], [0, .92, .12]),
    part(9, 'Spindle head', 'Holds the cutter and turns it fast. It goes up and down on the column.', group(head, at(drive, 0, 1.94, SZ)), O, [0, 1.7, .1], [0, .85, .1]),
    part(10, 'Cutter', 'A turning tool with sharp edges. The grooves carry the chips away.', cutter, [0, TIP, SZ], [0, .08, 0], [.42, .9, .25]),
    part(11, 'Tool changer', 'A wheel with other tools. The machine changes them without a person.', wheel, [-.52, 1.62, -.02], [0, 0, 0], [-.35, .55, 0]),
    part(12, 'Cooling', 'A pump sends liquid to the cutter. It cools, and it washes the chips away.', group(at(tank, TX, 0, TZ), hose), O, [TX, .2, TZ], [.55, 0, 0]),
    part(13, 'Control panel', 'The computer of the machine, with a red button that stops everything.', panel, [1.0, 1.15, .95], [0, .25, 0], [.35, 0, .3]),
    part(14, 'Case', 'Keeps chips and liquid inside and people outside. The door has a window.', wall, O, [WX + .2, 1.2, .6], [-.35, 0, .25]),
    part(15, 'Ball screw, cut open', 'Enlarged. The bright balls roll in the groove. The pipe at the back brings them to the start again.', large, [1.6, 0, -.85], [0, .4, 0], [.45, 0, -.35]),
  ].map(wrap) });
};
