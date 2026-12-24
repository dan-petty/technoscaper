// Computing, second half: from the home computer to the AI rack.
const H = Math.PI / 2, t = (tone, accent) => (accent ? { tone, accent } : { tone });
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
/** Grid of places for many(): nx by ny steps from (x, y). f turns column and row into a place. */
const grid = (nx, ny, f) => range(nx * ny, i => f(i % nx, Math.floor(i / nx)));
/** A side view [[z, y], ...] drawn out along x: wedges, cabinets, boats. */
const side = (k, pts, w, hint) => { const m = k.extrude(pts, w, hint); m.geometry.rotateY(-H); return m; };
/** Lay a part that stands on y so that it points along z or along x. */
const toZ = m => { m.geometry.rotateX(H); return m; }, toX = m => { m.geometry.rotateZ(-H); return m; };
/** Flat plate with round corners that stands and faces +z. */
const plate = (k, w, h, d, r, hint) => k.mesh(new k.T.ExtrudeGeometry(k.roundRect(w, h, r), { depth: d, bevelEnabled: false, curveSegments: 5 }), hint);
/** Coiled cable between two points. */
const coil = (k, a, b, R, n, r, hint) => { const A = new k.T.Vector3(...a), d = new k.T.Vector3(...b).sub(A), u = new k.T.Vector3(0, 1, 0).cross(d).normalize(), v = d.clone().normalize().cross(u); return k.tube(range(n * 8 + 1, i => { const p = i / 8 * Math.PI * 2; return A.clone().addScaledVector(d, i / n / 8).addScaledVector(u, Math.cos(p) * R).addScaledVector(v, Math.sin(p) * R); }), r, hint, n * 10, 5); };
/** Flat piece of a disc between two radii and two angles (0 = +z, PI/2 = +x), on y = 0. */
const sector = (k, r0, r1, a, b, h, hint) => { const p = (r, w) => [Math.sin(w) * r, -Math.cos(w) * r], n = 8, m = k.extrude([...range(n + 1, i => p(r1, a + (b - a) * i / n)), ...range(n + 1, i => p(r0, b - (b - a) * i / n))], h, hint); m.geometry.rotateX(-H).translate(0, h / 2, 0); return m; };
/** Lines of text on a screen: [[x, y, length], ...] */
const text = (k, rows, z, hint, h = .03) => rows.map(([x, y, l]) => k.at(k.box(l, h, .012, hint), x + l / 2, y, z));

export default {
  'home-computer': k => {
    const { group, at, box, cyl, bar, tube, many, turn, KIND } = k, lit = { kind: KIND.signal };
    const tv = group(at(box(.8, .56, .24, t(.5)), 0, .05, .02), at(box(.62, .44, .2, t(.35)), 0, .09, -.19), many(box(.05, .05, .2), [[-.33, 0, .02], [.33, 0, .02]], t(.2)),
      at(plate(k, .55, .46, .03, .08, t(.92)), -.09, .33, .14), at(plate(k, .47, .38, .025, .09, { kind: KIND.screen, tone: .2 }), -.09, .33, .155), text(k, [[-.27, .42, .2], [-.27, .36, .29], [-.27, .3, .13]], .18, t(.95), .034), at(box(.05, .055, .014, lit), -.245, .215, .184),
      ...[.49, .35].map(y => at(toZ(cyl(.045, .04, .05, t(.9), 16)), .31, y, .14)), many(box(.11, .014, .012), range(4, i => [.31, .12 + i * .035, .145]), t(.15)),
      at(cyl(.07, .05, .05, t(.2), 16), 0, .61, 0), bar([0, .64, 0], [-.34, 1.22, 0], .013, t(.85)), bar([0, .64, 0], [.36, 1.16, 0], .013, t(.85)));
    const keys = turn(group(many(box(.046, .03, .048), grid(10, 3, (x, y) => [-.29 + x * .055 + y * .012, 0, -.1 + y * .062]), t(.95)), at(box(.32, .03, .045, t(.95)), -.03, 0, .09), many(box(.075, .03, .048), range(3, y => [.3, 0, -.1 + y * .062]), t(.7, 1))), .23, 0, 0);
    const wedge = group(side(k, [[.2, 0], [.2, .05], [.17, .07], [-.13, .14], [-.2, .13], [-.2, 0]], .76, t(.75)), at(keys, 0, .105, .02));
    const tape = group(box(.27, .09, .42, t(.3)), at(box(.21, .02, .17, t(.85)), 0, .09, -.06), many(cyl(.035, .035, .015, {}, 12), [[-.05, .11, -.06], [.05, .11, -.06]], t(.15)), many(box(.036, .035, .07), range(5, i => [-.092 + i * .046, .085, .16]), t(.9)));
    return k.pack(group(at(tv, -.14, 0, -.32), at(wedge, -.17, 0, .32), at(tape, .43, 0, .24), tube([[.12, .09, .14], [.16, .04, .06], [.3, .015, -.02], [.42, .05, .04]], .014, t(.1), 14, 6), tube([[-.35, .09, .14], [-.38, .02, .08], [-.4, .02, -.05], [-.42, .1, -.2]], .014, t(.1), 14, 6)));
  },
  'video-terminal': k => {
    const { group, at, box, many, turn, tube, KIND } = k, lit = { kind: KIND.signal };
    const face = turn(group(at(plate(k, .8, .56, .02, .05, t(.12)), -.02, .3, 0), at(plate(k, .62, .46, .035, .1, { kind: KIND.screen, tone: .15 }), -.09, .3, 0), text(k, [[-.34, .44, .34], [-.34, .385, .46], [-.34, .33, .2], [-.34, .275, .4], [-.34, .165, .06]], .034, t(.95), .028), at(box(.05, .06, .014, lit), -.235, .15, .036), many(box(.012, .3, .012), range(4, i => [.27 + i * .03, .15, .018]), t(.4))), -.17, 0, 0);
    const shell = group(side(k, [[.34, 0], [.38, .1], [.27, .74], [.2, .8], [-.06, .8], [-.34, .5], [-.34, 0]], .96, t(.95)), many(box(.5, .014, .02), range(4, i => [0, .56 + i * .062, -.29 + i * .058]), t(.3)), at(face, 0, .1, .385));
    const keys = turn(group(many(box(.05, .035, .05), grid(11, 4, (x, y) => [-.37 + x * .057 + y * .012, 0, -.095 + y * .06]), t(.2)), many(box(.05, .035, .05), grid(3, 4, (x, y) => [.32 + x * .057, 0, -.095 + y * .06]), t(.55))), .16, 0, 0);
    const board = group(side(k, [[.17, 0], [.17, .045], [-.16, .1], [-.18, 0]], .96, t(.9)), at(keys, 0, .075, 0));
    return k.pack(group(at(shell, 0, 0, -.24), at(board, 0, 0, .4), coil(k, [.53, .045, .0], [.53, .045, .3], .035, 8, .012, t(.3)), tube([[.47, .1, -.16], [.52, .1, -.12], [.53, .05, -.02]], .014, t(.3), 8, 5), tube([[.53, .05, .3], [.53, .05, .36], [.46, .05, .37]], .014, t(.3), 8, 5)));
  },
  workstation: k => {
    const { group, at, box, cyl, many, turn, tube, KIND } = k;
    // The cube of the first web server, with the note that kept it alive.
    const note = group(box(.27, .17, .012, t(.97)), at(box(.2, .022, .008, t(.6, 1)), 0, .125, .008), at(box(.22, .022, .008, t(.6, 1)), 0, .08, .008), at(box(.13, .022, .008, t(.6, 1)), -.03, .035, .008));
    const cube = group(box(.56, .56, .56, t(.12)), many(box(.016, .5, .018), range(9, i => [.284, .03, -.22 + i * .055]), t(.3)), at(box(.38, .05, .02, t(.35)), 0, .42, .28), at(box(.3, .014, .02, t(.02)), 0, .44, .288), at(turn(note, 0, 0, -.06), -.05, .13, .285));
    const head = turn(group(at(plate(k, .7, .6, .12, .03, t(.18)), 0, .3, 0), at(plate(k, .6, .47, .02, .03, { kind: KIND.screen, tone: .2 }), 0, .33, .115), at(box(.46, .38, .24, t(.12)), 0, .1, -.12), at(box(.26, .24, .014, t(.95)), -.12, .26, .13), at(box(.26, .04, .02, t(.3)), -.12, .46, .132), at(box(.2, .18, .02, t(.6)), .12, .14, .134), at(box(.05, .3, .014, t(.8)), .255, .24, .13), at(box(.05, .02, .02, { kind: KIND.signal }), .29, .03, .115)), -.1, 0, 0);
    const stand = group(at(turn(box(.2, .34, .05, t(.25)), .2, 0, 0), 0, .02, -.08), at(box(.42, .045, .09, t(.25)), 0, .02, .06), at(box(.42, .045, .09, t(.25)), 0, .02, -.18), many(toX(cyl(.03, .03, .05, {}, 12)), [[-.2, .03, .06], [.15, .03, .06], [-.2, .03, -.18], [.15, .03, -.18]], t(.6)));
    const mouse = group(k.slab(.12, .055, .17, .04, t(.15)), many(box(.045, .012, .06), [[-.026, .055, -.045], [.026, .055, -.045]], t(.6)));
    return k.pack(group(at(cube, -.32, 0, .02), at(stand, .25, 0, -.3), at(head, .25, .3, -.24), at(box(.52, .045, .2, t(.2)), .24, 0, .26), many(box(.045, .025, .036), grid(8, 3, (x, y) => [.06 + x * .053, .04, .21 + y * .048]), t(.6)), at(mouse, .2, 0, .49), tube([[.2, .03, .41], [.26, .015, .385], [.38, .015, .39], [.4, .02, .36]], .012, t(.5), 12, 5)));
  },
  'ibm-pc': k => {
    const { group, at, box, cyl, many, turn, KIND } = k, lit = { kind: KIND.signal };
    const drive = group(box(.27, .2, .025, t(.1)), at(box(.23, .016, .012, t(.6)), 0, .115, .024), at(box(.05, .09, .035, t(.35)), .01, .08, .025), at(box(.03, .025, .02, lit), -.1, .035, .025));
    const unit = group(box(1.06, .29, .72, t(.8)), at(box(1.06, .29, .03, t(.95)), 0, 0, .36), at(drive, .1, .045, .37), at(drive.clone(), .385, .045, .37), many(box(.36, .014, .012), range(6, i => [-.29, .05 + i * .026, .376]), t(.3)), at(box(.12, .04, .012, t(.3)), -.42, .22, .376));
    const crt = group(box(.4, .05, .4, t(.5)), at(side(k, [[.24, 0], [.24, .54], [.12, .54], [-.3, .44], [-.3, .08], [.12, 0]], .74, t(.8)), 0, .05, 0), at(plate(k, .68, .47, .02, .03, t(.15)), 0, .32, .235), at(plate(k, .52, .39, .035, .08, { kind: KIND.screen, tone: .2 }), -.05, .33, .235), text(k, [[-.26, .44, .34], [-.26, .39, .22], [-.26, .34, .4], [-.26, .24, .07]], .268, t(.95), .026), at(box(.045, .045, .014, lit), -.155, .235, .27), many(toZ(cyl(.03, .03, .03, {}, 12)), [[.28, .2, .25], [.28, .29, .25]], t(.6)));
    const keys = turn(group(many(box(.048, .035, .045), grid(2, 5, (x, y) => [-.45 + x * .058, 0, -.11 + y * .055]), t(.55)), many(box(.048, .035, .045), grid(10, 4, (x, y) => [-.29 + x * .057, 0, -.11 + y * .055]), t(.95)), at(box(.36, .035, .045, t(.95)), -.03, 0, .11), many(box(.048, .035, .045), grid(3, 5, (x, y) => [.32 + x * .057, 0, -.11 + y * .055]), t(.55))), .14, 0, 0);
    return k.pack(group(at(unit, 0, 0, -.22), at(crt, -.12, .29, -.24), at(group(side(k, [[.17, 0], [.17, .05], [-.17, .1], [-.17, 0]], 1.06, t(.75)), at(keys, 0, .078, 0)), 0, 0, .41), coil(k, [-.38, .045, .13], [-.38, .045, .24], .03, 4, .012, t(.25))));
  },
  'optical-disc': k => {
    const { group, at, box, cyl, bar, washer, many, KIND } = k, y = .56;
    // The disc floats over its reader, so the laser under it can be seen.
    const flash = a => [sector(k, .24, .575, a, a + .2, .012, t(.8, 1)), sector(k, .24, .575, a + .2, a + .4, .012, t(1)), sector(k, .24, .575, a + .4, a + .6, .012, t(.5, 2))];
    return k.pack(group(k.slab(1.06, .07, 1.06, .08, t(.3)), many(cyl(.05, .05, .02, {}, 12), [[-.43, .07, -.43], [.43, .07, -.43], [-.43, .07, .43], [.43, .07, .43]], t(.7)),
      at(cyl(.16, .14, .16, t(.6), 28), 0, .07, 0), cyl(.03, .03, y + .08, t(.9), 12), at(cyl(.085, .07, .05, t(.2), 24), 0, y + .012, 0),
      at(washer(.58, .2, .016, t(.82)), 0, y, 0), at(washer(.2, .085, .014, { kind: KIND.glass, tone: .8 }, 40), 0, y, 0), at(washer(.225, .2, .022, t(.35), 40), 0, y, 0), ...[-.35, 2.79].flatMap(a => flash(a)).map(o => at(o, 0, y + .012, 0)),
      ...[.17, .43].map(x => bar([x, .16, -.1], [x, .16, .5], .018, t(.95), 8)), at(box(.36, .1, .2, t(.15)), .3, .11, .3), at(cyl(.06, .05, .05, t(.9), 20), .3, .21, .3), at(cyl(.035, .035, .02, { kind: KIND.glass, tone: .3 }, 16), .3, .25, .3), at(cyl(.034, .012, y - .27, { kind: KIND.signal, accent: 1 }, 14), .3, .27, .3)));
  },
  // Like the Cray-2: an open circle of tanks full to the rim. One stack of boards comes up for repair and drips.
  'immersion-cooling': k => {
    const { group, at, box, cyl, bar, ball, many, turn, KIND } = k, n = 5, a0 = Math.PI * .5 + .42, step = (Math.PI * 1.5 - .84) / n, h = .56, liquid = { kind: KIND.water }, frame = t(.8), polar = (r, a, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
    const stack = (m, y0) => group(many(box(.25, .03, .2), range(m, i => [0, y0 + i * .062, 0]), t(.92)), many(box(.05, .034, .05), range(m, i => [[-.07, y0 + .03 + i * .062, .05], [.06, y0 + .03 + i * .062, .05]]).flat(), t(.2)), ...[-.115, .115].map(x => at(box(.022, m * .062 + .04, .2, t(.35)), x, y0 - .02, 0)));
    const tank = i => { const a = a0 + step * i + .035, b = a0 + step * (i + 1) - .035, mid = (a + b) / 2; return group(sector(k, .27, .6, a, b, .07, t(.25)), at(sector(k, .285, .585, a + .02, b - .02, h - .13, liquid), 0, .07, 0), ...[[.27, .3], [.57, .6]].map(([p, q]) => at(sector(k, p, q, a, b, .035, frame), 0, h - .035, 0)), ...[a, b].flatMap(w => [.285, .585].map(r => bar(polar(r, w, .05), polar(r, w, h - .01), .016, frame))), ...[a, b].map(w => bar(polar(.285, w, h - .018), polar(.585, w, h - .018), .016, frame)),
      i !== 2 && many(box(.022, .06, .19), range(4, j => { const w = mid + (j - 1.5) * .15; return [...polar(.435, w, h - .1), w]; }), t(.95))); };
    const mid = a0 + step * 2.5, up = at(turn(group(stack(5, 0), bar([-.115, .3, 0], [-.115, .4, 0], .014, t(.6)), bar([.115, .3, 0], [.115, .4, 0], .014, t(.6)), bar([-.13, .4, 0], [.13, .4, 0], .02, t(.6)), bar([0, .4, 0], [0, .55, 0], .014, t(.6))), 0, mid, 0), ...polar(.435, mid, .8));
    const drops = [[-.08, .7, .03], [.07, .73, -.04], [.01, .62, .05], [.09, .6, .05], [-.07, .585, -.05]].map(([x, y, z]) => { const [u, , w] = polar(.435, mid); return [u + x, y, w + z, 0, 1, 1.6, 1]; });
    const fall = group(cyl(.17, .17, .06, t(.25), 28), at(cyl(.115, .115, .5, liquid, 24), 0, .06, 0), many(k.washer(.135, .11, .024, {}, 28), [.06, .22, .38, .54].map(y => [0, y, 0]), frame), at(ball(.05, liquid, 12), 0, .58, 0));
    return k.pack(group(...range(n, tank), up, many(ball(.021, {}, 8), drops, { kind: KIND.signal }), at(fall, .1, 0, .1)));
  },
  'rack-server': k => {
    const { group, at, box, many, KIND } = k, W = .8, u = .118, n = 10, out = 5;
    const server = o => group(box(W, .1, .66, t(.6)), at(box(W, .1, .02, t(.2)), 0, 0, .335), many(box(.13, .07, .02), range(4, i => [-.295 + i * .148, .015, .35]), t(.95)), many(box(.02, .06, .035), range(4, i => [-.245 + i * .148, .02, .355]), t(.5)), at(box(.05, .045, .02, { kind: KIND.signal, accent: 2 }), .31, .03, .35),
      o && group(at(box(W - .05, .012, .62, t(.3, 2)), 0, .096, 0), many(box(.17, .07, .17), [[-.16, .1, -.02], [.16, .1, -.02]], t(.95)), many(box(.12, .06, .05), range(5, i => [-.28 + i * .14, .1, .23]), t(.1)), many(box(.022, .06, .24), [-.35, -.305, -.02, .02, .305, .35].map(x => [x, .1, -.02]), t(.6, 1))));
    const post = (x, z) => at(box(.055, 1.3, .055, t(.12)), x, .05, z);
    return k.pack(group(at(box(.96, .06, .74, t(.12)), 0, 0, -.2), at(box(.96, .05, .74, t(.12)), 0, 1.3, -.2), post(-.45, .14), post(.45, .14), post(-.45, -.54), post(.45, -.54), at(box(.03, 1.26, .62, t(.2)), -.45, .06, -.2), at(box(.92, 1.26, .02, t(.1)), 0, .06, -.55),
      ...range(n, i => at(server(i === out), 0, .08 + i * u + (i > out ? .025 : 0), i === out ? .24 : -.2)), many(box(.03, .05, .54), [[-.42, .08 + out * u + .025, .05], [.42, .08 + out * u + .025, .05]], t(.95))));
  },
  'lto-tape': k => {
    const { group, at, box, cyl, many, KIND } = k, rows = 7, py = .16;
    // A corner of the library: every slot holds one cartridge with its label out, and a few are empty.
    const slots = [grid(4, rows, (x, y) => [-.37 + x * .255, .08 + y * py]), grid(3, rows, (x, y) => [.29 - x * .255, .08 + y * py])], gone = [6, 13, 18, 24, 36, 43], wall = slots.map((s, w) => { const all = s.filter((_, i) => !gone.includes(i + w * 28)), pick = m => all.filter((_, i) => i * 7 % 5 % 3 === m);
      const put = (list, dx, dy, g, hint) => list.length && many(g, list.map(([x, y]) => [x + dx, y + dy, .07]), hint); return group(put(all, 0, 0, box(.225, .125, .06), t(.25)), put(all, .032, .03, box(.125, .065, .072), t(.95)), put(pick(0), -.07, .03, box(.055, .065, .072), t(.5, 1)), put(pick(1), -.07, .03, box(.055, .065, .072), t(.3, 2)), put(pick(2), -.07, .03, box(.055, .065, .072), t(.6, 3))); });
    const tape = group(k.extrude([[-.19, -.19], [.19, -.19], [.19, .19], [-.12, .19], [-.19, .12]], .09, t(.15)), at(toZ(cyl(.085, .085, .02, t(.7), 24)), 0, -.05, .04), at(toZ(cyl(.035, .035, .03, t(.2), 12)), 0, -.05, .045), at(box(.3, .085, .02, t(.98)), .02, .075, .04), many(box(.014, .055, .012), [-.03, .0, .045, .075, .12, .145].map(x => [x, .09, .057]), t(.1)), at(box(.06, .085, .024, t(.5, 1)), -.1, .075, .04));
    const robot = group(at(box(.98, .05, .1, t(.6)), 0, 0, 0), at(box(.2, .06, .16, t(.25)), 0, .05, 0), at(box(.08, 1.06, .08, t(.95)), 0, .1, 0), at(box(.19, .18, .16, t(.5, 1)), 0, .43, .02), at(box(.05, .03, .02, { kind: KIND.signal }), .04, .55, .1), at(box(.05, .06, .2, t(.35)), 0, .49, .12), at(box(.46, .05, .06, t(.6)), 0, .5, .24), many(box(.035, .16, .1), [[-.215, .44, .3], [.215, .44, .3]], t(.6)), at(tape, 0, .52, .32));
    return k.pack(group(box(1.16, .05, 1.16, t(.55)), at(group(box(1.1, 1.2, .1, t(.15)), at(wall[0], .05, 0, 0)), .02, .05, -.52), at(k.turn(group(box(1.04, 1.2, .1, t(.15)), at(wall[1], 0, 0, 0)), 0, H, 0), -.52, .05, .06), at(robot, .1, .05, .06)));
  },
  'blade-server': k => {
    const { group, at, box, cyl, many, KIND } = k, n = 12, px = .078, X = i => (i - (n - 1) / 2) * px, out = 8, h = .6;
    const rest = range(n, i => i).filter(i => i !== out);
    const blade = group(box(.05, h, .62, t(.35, 2)), at(box(.066, h, .03, t(.9)), 0, 0, .32), at(box(.03, .14, .15, t(.92)), .03, .36, .12), at(box(.03, .14, .15, t(.92)), .03, .12, .12), many(box(.03, .17, .02), [0, 1, 2].flatMap(i => [[.03, .34, -.02 - i * .04], [.03, .1, -.02 - i * .04]]), t(.2)), at(box(.03, .46, .1, t(.6)), .03, .07, -.24), at(box(.05, .09, .05, t(.5, 1)), 0, .5, .345), at(box(.04, .035, .02, { kind: KIND.signal, accent: 2 }), 0, .06, .34));
    return k.pack(group(at(group(box(1.06, .86, .03, t(.3)), at(box(1.02, .04, .74, t(.6)), 0, .82, .37), at(box(1.02, .2, .74, t(.3)), 0, 0, .37), at(box(.04, .87, .745, t(.45)), -.515, 0, .37), at(box(.04, .87, .745, t(.45)), .515, 0, .37), many(box(.76, .012, .05), range(3, i => [0, .86, .1 + i * .11]), t(.1)), at(box(.98, .62, .02, t(.05)), 0, .2, .1)), 0, 0, -.58),
      many(box(.066, h, .56), rest.map(i => [X(i), .21, -.13]), t(.85)), many(box(.034, .2, .02), rest.map(i => [X(i), .34, .152]), t(.15)), many(box(.05, .09, .05), rest.map(i => [X(i), .71, .165]), t(.5, 1)), many(box(.04, .035, .02), rest.map(i => [X(i), .27, .152]), { kind: KIND.signal, accent: 2 }),
      at(blade, X(out), .21, .225), many(box(.22, .13, .02), range(4, i => [-.36 + i * .24, .035, .165]), t(.65)), many(toZ(cyl(.045, .045, .02, {}, 14)), range(4, i => [-.4 + i * .24, .1, .175]), t(.15)), many(box(.07, .03, .05), range(4, i => [-.3 + i * .24, .085, .175]), t(.9))));
  },
  // A shipping container with its long side cut open: two rows of racks and one aisle. The water comes in by the door.
  'container-data-center': k => {
    const { group, at, box, cyl, many, tube, turn, KIND } = k, L = .98, W = .6, h = .6, red = t(.5, 1), dark = t(.35, 1), a = -.26, x1 = L / 2, z1 = W / 2;
    const rack = (list, d) => group(many(box(.15, .46, .17), list.map(x => [x, 0, 0]), t(.15)), many(box(.11, .032, .02), list.flatMap(x => range(5, j => [x, .05 + j * .08, d])), t(.92)), many(box(.03, .032, .022), list.flatMap(x => range(5, j => [x + .035, .05 + j * .08, d + .002])), { kind: KIND.signal, accent: 2 }));
    const wave = (n, x, w, z, dz) => many(box(w, h - .1, .035), range(n, i => [x + i * w * 2, .1, z + dz]), red);
    const shell = group(box(L, .05, W, t(.25)), at(box(L, h, .03, red), 0, .05, -z1 + .015), at(box(.03, h, W, red), -x1 + .015, .05, 0), at(box(a + x1, h, .03, red), (a - x1) / 2, .05, z1 - .015), wave(4, -x1 + .05, .036, z1, 0),
      at(box(L, .035, W * .5, red), 0, .05 + h, -W * .25), at(box(a + x1, .035, W, red), (a - x1) / 2, .05 + h, 0), many(box(.035, .02, W * .5), range(8, i => [a + .06 + i * .08, .085 + h, -W * .25]), dark), many(box(.035, .02, W), range(4, i => [-x1 + .05 + i * .072, .085 + h, 0]), dark),
      at(box(L, .05, .05, dark), 0, .035 + h, z1 - .025), at(box(.05, h, .05, dark), x1 - .025, .05, z1 - .025), at(box(.05, h, .05, dark), x1 - .025, .05, -z1 + .025), at(box(.05, .05, W, dark), x1 - .025, .035 + h, 0), many(box(.075, .06, .075), [[-1, 1], [1, 1], [1, -1]].flatMap(([p, q]) => [0, h + .03].map(y => [p * (x1 - .025), y, q * (z1 - .025)])), t(.2)),
      at(rack([-.12, .045, .21, .375], .09), 0, .05, -.18), at(rack([-.1, .065], .09), 0, .05, .17), many(box(.03, .014, .1), range(6, i => [.18 + i * .045, .05, .0]), t(.6)));
    // The right leaf of the door is shut, with its long locking bars, and the left one stands open.
    const leaf = group(box(.03, h - .06, W / 2 - .05, red), many(box(.022, h - .05, .022), [[.025, 0, -.06], [.025, 0, .06]], t(.9)), many(box(.03, .025, .07), [[.03, .2, -.04], [.03, .2, .08]], t(.9)));
    const pipe = (z, x, y, hint) => group(tube([[.3, y, z], [x - .1, y, z], [x - .02, y - .01, z + .03], [x, y - .05, z + .12], [x, .055, z + .3], [x, .055, .44], [x, .055, .57]], .046, hint, 26, 10), at(turn(cyl(.07, .07, .035, t(.95), 16), 0, 0, H), .43, y, z));
    return k.pack(group(box(1.2, .06, 1.16, { kind: KIND.ground, tone: .6 }), at(shell, -.1, .06, -.2), at(leaf, x1 - .1, .13, -.2 - W / 4 + .01), at(group(pipe(-.1, .53, .34, { kind: KIND.water }), pipe(-.02, .4, .17, t(.6, 1))), 0, .06, 0), tube([[-.6, .08, .46], [-.4, .08, .44], [-.2, .08, .34], [-.12, .11, .2]], .02, { kind: KIND.signal }, 18, 6)));
  },
  // Long, low, white and without windows. One corner is open, down to the rows of racks. The truck shows the size.
  'hyperscale-hall': k => {
    const { group, at, box, cyl, many, KIND } = k, L = 1.14, D = .68, h = .25, cx = 0, cz = -.04, wall = t(.95), cw = L / 2 - cx, cd = D / 2 - cz;
    const fan = [...grid(8, 2, (x, y) => [-.5 + x * .143, h, -.265 + y * .14]), ...grid(3, 3, (x, y) => [-.5 + x * .143, h, .015 + y * .125])];
    const hall = group(at(box(L, h, cz + D / 2, wall), 0, 0, (cz - D / 2) / 2), at(box(cx + L / 2, h, cd, wall), (cx - L / 2) / 2, 0, (cz + D / 2) / 2), at(box(cw, .02, cd, t(.6)), cx + cw / 2, 0, cz + cd / 2), at(box(cw, .05, .025, wall), cx + cw / 2, 0, D / 2 - .012), at(box(.025, .05, cd, wall), L / 2 - .012, 0, cz + cd / 2),
      many(box(.056, .19, .3), range(5, i => [cx + .075 + i * .103, .02, cz + .17]), t(.1)), many(box(.036, .034, .012), range(5, i => range(3, j => [cx + .075 + i * .103, .05 + j * .054, cz + .322])).flat(), { kind: KIND.signal }),
      many(box(.115, .035, .11), fan, t(.6)), many(cyl(.045, .045, .012, {}, 12), fan.map(([x, y, z]) => [x, y + .035, z]), t(.1)), many(box(.07, .1, .012), range(3, i => [-.46 + i * .16, 0, D / 2 + .002]), t(.3)));
    const gens = group(many(box(.09, .095, .12), range(8, i => [i * .118, 0, 0]), t(.8, 1)), many(cyl(.014, .014, .09, {}, 8), range(8, i => [i * .118 + .02, .095, -.02]), t(.2)));
    return k.pack(group(box(1.2, .06, 1.16, { kind: KIND.ground, tone: .6 }), at(box(1.2, .012, .13, t(.35)), 0, .06, .47), at(group(box(.19, .1, .075, t(.95)), at(box(.05, .075, .07, t(.4, 2)), .13, 0, 0)), .1, .075, .47), at(hall, 0, .06, -.21), at(gens, -.5, .06, .25)));
  },
  // Eight modules with tall fins. One cooler is off, and the chip lies open with its memory stacks around it.
  'gpu-server': k => {
    const { group, at, box, many, KIND } = k, W = .96, D = 1.1, X = [-.225, .225], Z = [-.4, -.14, .12, .38], off = 7;
    const cooler = group(box(.36, .04, .2, t(.2)), many(box(.03, .27, .2), range(6, i => [-.16 + i * .064, .04, 0]), t(.95)));
    const chip = group(box(.38, .07, .23, t(.3, 2)), at(box(.29, .02, .19, t(.95)), 0, .07, 0), at(box(.12, .03, .14, { kind: KIND.signal, accent: 1 }), 0, .09, 0), many(box(.045, .025, .038), [-.092, .092].flatMap(x => [-.055, 0, .055].map(z => [x, .09, z])), t(.1)));
    return k.pack(group(box(W, .1, D, t(.3)), ...[-1, 1].map(s => at(box(.03, .06, D, t(.6)), s * (W / 2 - .015), .1, 0)), at(box(W, .06, .03, t(.6)), 0, .1, -D / 2 + .015), at(box(W - .06, .012, D - .06, t(.3, 2)), 0, .1, 0),
      ...grid(2, 4, (x, y) => at((x + y * 2 === off ? chip : cooler).clone(), X[x], .112, Z[y])),
      at(box(W, .2, .06, t(.75, 1)), 0, 0, D / 2 + .02), many(k.mesh(new k.T.CylinderGeometry(.026, .026, .014, 6).rotateX(H)), grid(13, 3, (x, y) => [-.39 + x * .063 + (y & 1) * .031, .045 + y * .056, D / 2 + .052]), t(.05)), many(box(.035, .24, .05), [[-W / 2, 0, D / 2 + .05], [W / 2, 0, D / 2 + .05]], t(.15))));
  },
  smartphone: k => {
    const { group, at, box, bar, many, turn, washer, KIND } = k, W = .7, L = 1.32, icon = (x, y) => [-.219 + x * .146, 1.035 - y * .155, .054], apps = grid(4, 3, icon), on = i => [1, 6, 8].includes(i), g = plate(k, .105, .105, .012, .028);
    const rings = (x, y, n) => range(n, i => at(toZ(washer(.045 + i * .055, i ? .023 + i * .055 : 0.001, .014, { kind: KIND.signal }, 36)), x, y, .068));
    const phone = group(at(plate(k, W, L, .05, .13, t(.7)), 0, L / 2, -.012), at(plate(k, W - .03, L - .03, .015, .12, t(.08)), 0, L / 2, .035), at(plate(k, W - .08, .93, .006, .01, t(.45)), 0, .66, .048), at(box(W - .08, .165, .008, t(.2)), 0, .2, .048), many(g, apps.filter((_, i) => !on(i)), t(.95)), many(g, apps.filter((_, i) => on(i)), t(.6, 1)), many(g, range(4, i => [-.219 + i * .146, .282, .056]), t(.9)),
      at(toZ(washer(.055, .043, .008, t(.8), 24)), 0, .1, .05), at(plate(k, .03, .03, .006, .006, t(.8)), 0, .1, .05), at(plate(k, .14, .018, .006, .009, t(.6)), 0, 1.215, .05), ...rings(0, .5, 3));
    return k.pack(group(k.slab(.8, .05, .5, .1, t(.6)), at(box(.42, .06, .1, t(.3)), 0, .05, .16), at(turn(phone, -.15, 0, 0), 0, .07, .15), bar([0, .05, -.2], [0, .55, 0], .03, t(.5), 8)));
  },
  'open-compute-server': k => {
    const { group, at, box, cyl, many, KIND } = k, W = .92, D = .98;
    const fan = group(box(.2, .22, .1, t(.12)), at(toZ(cyl(.09, .09, .012, t(.9), 24)), 0, .11, .05), at(toZ(cyl(.078, .078, .016, t(.2), 24)), 0, .11, .05), ...range(5, i => at(k.turn(box(.03, .062, .01, t(.75)), 0, 0, i * 1.257), 0, .11, .064)), at(toZ(cyl(.026, .026, .03, t(.95), 12)), 0, .11, .055));
    const sink = group(box(.2, .02, .2, t(.5)), many(box(.014, .11, .2), range(7, i => [-.09 + i * .03, .02, 0]), t(.95)));
    const tray = group(box(W, .025, D, t(.75)), at(box(.02, .09, D, t(.75)), -W / 2 + .01, 0, 0), at(box(.02, .09, D, t(.75)), W / 2 - .01, 0, 0), at(box(W - .1, .02, .62, t(.32, 2)), 0, .025, .14), ...range(4, i => at(fan.clone(), -.33 + i * .22, .025, -.32)), at(sink, -.2, .045, .1), at(sink.clone(), .2, .045, .1), many(box(.018, .08, .2), [-.4, -.36, -.03, .01, .05, .36, .4].map(x => [x, .045, .1]), t(.1)), many(box(.16, .06, .08), [[-.3, .045, .42], [-.08, .045, .42]], t(.9)), at(box(.05, .06, .05, { kind: KIND.signal }), .2, .045, .42), at(box(.12, .05, .04, t(.5, 1)), .36, .03, .48));
    // The bare tray pushes two clips onto the copper bar that feeds the whole rack.
    const clip = y => group(...[-.065, .065].map(x => at(box(.03, .32, .13, t(.95)), x, y, -.47)));
    return k.pack(group(at(tray, 0, .1, .08), many(box(.05, .06, 1), [[-.44, .04, .07], [.44, .04, .07]], t(.35)), box(1.1, .04, .16, t(.3)).translateZ(-.5), many(box(.07, 1.2, .1), [[-.5, .04, -.5], [.5, .04, -.5]], t(.3)), at(box(.93, .06, .08, t(.3)), 0, 1.17, -.5), at(box(.075, 1.16, .1, t(.6, 1)), 0, .04, -.51), clip(.17), many(box(.1, .05, .06), [[0, .62, -.45], [0, .92, -.45]], t(.95))));
  },
  'helium-disk': k => {
    const { group, at, box, cyl, many, tube, KIND } = k, n = 8, y = i => .095 + i * .043, P = [.42, -.2], C = [-.15, .03];
    const arm = k.extrude([[.06, -.06], [-.14, -.055], [-.42, -.016], [-.42, .016], [-.14, .055], [.06, .06]], .014, {}); arm.geometry.rotateX(-H).rotateY(.5);
    const wall = (w, d, x, z) => at(box(w, .4, d, t(.7)), x, .05, z);
    // The balloon says what is inside: helium, not air.
    const skin = range(13, i => { const a = Math.PI * (1 - i / 12), r = Math.sin(a); return [.165 * r * (1 + .12 * Math.cos(a)), .19 * Math.cos(a) * (a > H ? 1.15 : 1)]; });
    const balloon = group(at(k.revolve(skin, { crease: .3 }, t(.6, 1), 36), 0, 1.04, 0), at(cyl(.035, .004, .045, t(.4, 1), 10), 0, .8, 0), tube([[0, .82, 0], [.02, .72, .01], [-.015, .6, 0], [0, .45, 0]], .012, t(.9), 18, 5));
    return k.pack(group(k.slab(1.16, .06, .88, .05, t(.4)), wall(1.16, .035, 0, -.42), wall(.035, .8, -.562, 0), wall(.2, .035, -.47, .42), at(box(.2, .02, .87, t(.9)), -.48, .45, 0), at(box(.955, .02, .1, t(.9)), .1025, .45, -.385), many(cyl(.022, .022, .012, {}, 10), [[-.52, .47, .38], [-.52, .47, -.38], [0, .47, -.39]], t(.3)),
      many(cyl(.385, .385, .014, {}, 48), range(n, i => [C[0], y(i), C[1]]), t(.96)), at(cyl(.1, .1, .38, t(.35), 24), C[0], .06, C[1]), at(cyl(.065, .065, .03, t(.9), 20), C[0], .44, C[1]), at(cyl(.062, .062, .39, t(.85), 20), P[0], .06, P[1]), many(arm, range(n + 1, i => [P[0], y(i) - .02, P[1]]), t(.25)), at(box(.03, .02, .035, { kind: KIND.signal }), P[0] - .42 * Math.cos(.5), y(n) - .012, P[1] + .42 * Math.sin(.5)), at(box(.2, .12, .14, t(.15)), .45, .06, -.33), at(balloon, .46, 0, -.385)));
  },
  // The stick stands in its socket: four chips, gold teeth, and a half hole for the one small screw. Beside it the server type with its latch.
  'nvme-ssd': k => {
    const { group, at, box, cyl, many, turn, extrude, KIND } = k, w = .42, L = 1.12, half = range(9, i => { const a = Math.PI + i / 8 * Math.PI; return [Math.cos(a) * .05, L + Math.sin(a) * .05]; });
    const board = extrude([[-w / 2, .07], [-.18, .07], [-.18, 0], [.05, 0], [.05, .055], [.085, .055], [.085, 0], [.18, 0], [.18, .07], [w / 2, .07], [w / 2, L], ...half.reverse(), [-w / 2, L]], .03, t(.35, 2)), chip = (y, h, m) => [at(box(.31, h, .04, t(.1)), 0, y, .03), ...range(m, i => at(box(.2 - i * .05, .02, .012, t(.9)), -.03 - i * .025, y + h - .055 - i * .045, .053))];
    const stick = turn(group(board, many(box(.02, .055, .012), [-.16, -.128, -.096, -.064, -.032, 0, .032, .115, .147].map(x => [x, .005, .015]), t(.6, 1)), ...chip(.15, .12, 1), ...chip(.31, .19, 2), ...chip(.55, .19, 2), ...chip(.79, .19, 2), at(box(.05, .05, .03, { kind: KIND.signal }), -.13, 1.02, .025)), -.2, 0, 0);
    const drive = group(k.slab(.46, .15, .62, .03, t(.75)), at(box(.36, .012, .36, t(.97)), 0, .15, -.06), many(box(.26, .006, .03), [[0, .162, -.17], [0, .162, -.1]], t(.2)), at(box(.26, .006, .08, t(.4, 1)), 0, .162, .02), at(box(.5, .18, .06, t(.2)), 0, -.005, .33), at(turn(box(.42, .05, .045, t(.7, 1)), 0, .42, 0), .02, .06, .44), at(box(.05, .11, .07, t(.9)), .22, .03, .37), at(box(.04, .04, .02, { kind: KIND.signal, accent: 2 }), -.19, .07, .365));
    return k.pack(group(k.slab(1.16, .05, 1.1, .04, t(.4)), at(box(.52, .1, .15, t(.12)), -.26, .05, -.2), at(box(.08, .035, .15, t(.12)), -.5, .15, -.2), at(box(.08, .035, .15, t(.12)), -.02, .15, -.2), at(stick, -.26, .11, -.17), many(box(.1, .05, .07), [[-.46, .05, .1], [-.3, .05, .1], [-.46, .05, .28]], t(.75)), at(cyl(.04, .04, .05, t(.95), 12), -.22, .05, .3), at(cyl(.065, .065, .025, t(.65), 12), -.22, .1, .3), at(box(.08, .012, .012, t(.1)), -.22, .125, .3), at(drive, .3, .05, .08)));
  },
  'tensor-processor': k => {
    const { group, at, box, cyl, many, tube, KIND } = k, X = .27, Z = [-.38, .0], up = .42;
    const plate = group(box(.32, .055, .3, t(.7, 1)), at(box(.22, .02, .2, t(.9, 1)), 0, .055, 0), many(cyl(.035, .035, .05, {}, 12), [[-.1, .065, 0], [.1, .065, 0]], t(.9)));
    // One cold plate is lifted, so the grid of multipliers shows.
    const chip = group(box(.36, .03, .33, t(.95)), at(box(.28, .015, .26, t(.1)), 0, .03, 0), many(box(.034, .014, .031), grid(6, 6, (x, y) => [-.1125 + x * .045, .045, -.105 + y * .042]), { kind: KIND.signal })), y = .295, hose = (...p) => tube(p, .021, t(.12), 18, 7);
    return k.pack(group(many(cyl(.03, .03, .1, {}, 10), grid(2, 2, (x, z) => [-.52 + x * 1.04, 0, -.53 + z * .78]), t(.4)), at(box(1.14, .035, .88, t(.3, 2)), 0, .1, -.14), ...[[X, 0], [-X, 1], [X, 1]].map(([x, z]) => at(group(box(.36, .03, .33, t(.95)), at(plate.clone(), 0, .03, 0)), x, .135, Z[z])), at(chip, -X, .135, Z[0]), at(plate.clone(), -X, .135 + up, Z[0]),
      hose([-X + .1, y, Z[1]], [-.07, y + .06, Z[1]], [.07, y + .06, Z[1]], [X - .1, y, Z[1]]), hose([X + .1, y, Z[0]], [X + .13, y + .07, -.26], [X + .13, y + .07, -.12], [X + .1, y, Z[1]]), hose([X - .1, y, Z[0]], [X - .15, y + .14, Z[0]], [.02, y + .36, Z[0]], [-X + .1, y + up - .02, Z[0]]), hose([-X - .1, y, Z[1]], [-X - .17, y + .12, Z[1] - .02], [-X - .19, y + .4, Z[0] + .1], [-X - .1, y + up - .02, Z[0]]),
      many(box(.1, .06, .09), range(8, i => [-.485 + i * .1385, .135, .25]), t(.75)), ...range(8, i => { const x = -.485 + i * .1385, z = .56 - i * .026; return tube([[x, .165, .29], [x + .015, .16, .29 + (z - .29) * .6], [x + .08, .1, z], [Math.min(x + .2, .55), .05, z], [.59, .05, z]], .0135, { kind: KIND.signal }, 16, 5); })));
  },
  'underwater-data-center': k => {
    const { group, at, box, ball, bar, many, tube, revolve, KIND } = k, R = .23, y = .56, white = t(.95), lie = o => k.turn(o, 0, 0, -H);
    // White steel tube on its ballast frame; a window in the wall shows the racks in dry nitrogen.
    const shell = group(lie(revolve([[0, -.57], [.14, -.55], [.21, -.49], [R, -.42], [R, -.3], [R - .025, -.3], [0, -.3]], { crease: .7 }, white, 36)), lie(revolve([[0, .57], [0, .3], [R - .025, .3], [R, .3], [R, .42], [.21, .49], [.14, .55]], { crease: .7 }, white, 36)), lie(revolve([[R - .025, -.31], [R, -.31], [R, .31], [R - .025, .31]], { open: 1.75, start: -.55 - .875 }, white, 48)), ...[-.42, -.3, .3, .42].map(x => at(lie(k.washer(R + .025, R - .01, .03, t(.6), 36)), x - .015, 0, 0)));
    const racks = group(at(box(.6, .03, .34, t(.5)), 0, -.13, -.02), many(box(.1, .28, .2), range(5, i => [-.23 + i * .115, -.1, -.06]), t(.12)), many(box(.074, .022, .014), grid(5, 5, (x, j) => [-.23 + x * .115, -.07 + j * .05, .045]), t(.9)), many(box(.022, .022, .018), range(5, i => [-.205 + i * .115, -.07 + (i * 2 % 5) * .05, .046]), { kind: KIND.signal }));
    const leg = x => group(bar([x, .1, -.4], [x, .42, -.13], .022, t(.3)), bar([x, .1, .36], [x, .42, .13], .022, t(.3)), bar([x, .1, -.42], [x, .1, .38], .026, t(.3)));
    const fish = (x, h, z, s, r) => { const f = group(k.extrude([[-.5, 0], [-.2, .24], [.15, .24], [.5, 0], [.15, -.22], [-.2, -.2]], .16, t(.6, 2)), k.extrude([[-.42, 0], [-.78, .26], [-.68, 0], [-.78, -.24]], .1, t(.5, 2)), at(box(.07, .07, .2, t(.05)), .26, .04, 0)); f.scale.setScalar(s); f.rotation.y = r; return at(f, x, h, z); };
    const weed = (x, z, h) => group(...[[-.05, 0, .8], [0, .04, 1], [.05, -.02, .6]].map(([a, b, l]) => tube(range(7, i => [x + a + Math.sin(i * 1.1 + a * 30) * .022, .05 + h * l * i / 6, z + b]), .018, t(.35, 2), 14, 5)));
    return k.pack(group(box(1.2, .08, 1.16, { kind: KIND.ground, tone: .55 }), at(group(shell, racks), 0, y, -.02), leg(-.36), leg(.36), bar([-.5, .1, .37], [.5, .1, .37], .026, t(.3)), bar([-.5, .1, -.41], [.5, .1, -.41], .026, t(.3)),
      many(ball(.05, {}, 10), [[-.46, y + .2, .02, 0, .8, .5], [.36, y + .22, -.06, 0, 1, .5], [.47, y + .16, .07, 0, .7, .5], [-.36, y + .225, -.03, 0, .7, .5], [-.1, y + .225, -.06, 0, 1.1, .4]], t(.35, 2)), weed(-.5, -.1, .5), weed(.505, -.48, .62), many(ball(.09, {}, 10), [[.4, .08, .5, 0, 1.1, .7], [.5, .08, .38, 0, .7, .6], [-.5, .08, -.46, 0, 1, .7]], t(.6)),
      tube([[.555, y, -.02], [.575, y - .05, -.02], [.575, .3, .0], [.55, .1, .1], [.57, .1, .3], [.58, .1, .57]], .02, { kind: KIND.signal }, 22, 6), fish(-.24, .26, .54, .27, .2), fish(.16, 1.0, .06, .2, .3)));
  },
  'mainframe-today': k => {
    const { group, at, box, many, mesh, KIND, T } = k, w = .285, h = 1.18, d = .72, z = d / 2;
    // A door is two flat faces that meet in one sharp slanted fold.
    const door = (a, b) => { const p = [[0, 0, .02], [w - .012, 0, .02], [w - .012, h, .02], [0, h, .02], [a * w, 0, .13], [b * w, h, .13], [0, 0, 0], [w - .012, 0, 0], [w - .012, h, 0], [0, h, 0]], f = [[0, 4, 5], [0, 5, 3], [4, 1, 2], [4, 2, 5], [0, 1, 4], [3, 5, 2], [6, 0, 3], [6, 3, 9], [1, 7, 8], [1, 8, 2], [9, 3, 2], [9, 2, 8], [6, 7, 1], [6, 1, 0]], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(f.flat().flatMap(i => p[i]), 3)); g.computeVertexNormals(); return g; };
    const X = i => -.57 + i * w, folds = [[.2, .72], [.72, .2], [.2, .72], [.72, .2]];
    return k.pack(group(at(box(1.14, .05, d - .06, t(.35)), 0, 0, -.08), many(box(w - .012, h, d - .1), range(4, i => [X(i) + w / 2 - .006, .05, -.1]), t(.14)), ...folds.map(([a, b], i) => at(mesh(door(a, b), t(i % 2 ? .2 : .1)), X(i), .05, z - .15)),
      k.bar([X(1) + .72 * w, .06, z - .005], [X(1) + .2 * w, .045 + h, z - .005], .014, { kind: KIND.signal }), many(box(w - .06, .012, .05), range(4, i => range(5, j => [X(i) + w / 2 - .006, .05 + h, -.32 + j * .085])).flat(), t(.4)), many(box(.012, h - .1, .5), [[.566, .1, -.1]], t(.22))));
  },
  'ai-rack': k => {
    const { group, at, box, cyl, many, tube, KIND } = k, W = .56, n = 15, py = .083, Y = i => .07 + i * py, sw = i => i > 5 && i < 10;
    const all = range(n, i => i), rack = group(box(W, 1.38, .62, t(.12)), many(box(W - .08, .066, .03), all.filter(i => !sw(i)).map(i => [0, Y(i), .315]), t(.75, 1)), many(box(W - .08, .066, .03), all.filter(sw).map(i => [0, Y(i), .315]), t(.7)), many(box(.03, .045, .04), all.flatMap(i => [[-.2, Y(i) + .01, .33], [.2, Y(i) + .01, .33]]), t(.1)), many(box(.03, .02, .01), all.map(i => [.14, Y(i) + .024, .331]), { kind: KIND.signal, accent: 2 }));
    // The spine of copper cables and the two water pipes, pulled out from the back of the rack.
    const bundle = x => group(...[-.023, .023].map(d => tube([[x + d, .1, 0], [x + d * 1.2, .35, .03], [x + d, .6, .045], [x + d * 1.2, .9, .03], [x + d, 1.2, 0]], .027, t(.1), 14, 8)), many(box(.095, .03, .1), range(5, i => [x, .14 + i * .235, .005]), t(.6, 1)));
    const spine = group(box(.5, .06, .3, t(.3)), at(box(.42, 1.2, .04, t(.6)), 0, .06, -.08), at(box(.42, .05, .16, t(.3)), 0, 1.24, -.03), ...range(4, i => bundle(-.168 + i * .112)), many(cyl(.04, .04, 1.24, {}, 16), [[-.255, .05, .0], [.255, .05, .0]], t(.9)), at(cyl(.052, .052, .08, t(.6, 2), 16), -.255, 1.05, 0), at(cyl(.052, .052, .08, t(.6, 3), 16), .255, 1.05, 0));
    return k.pack(group(at(rack, -.3, 0, -.03), at(spine, .3, 0, .19)));
  },
};
