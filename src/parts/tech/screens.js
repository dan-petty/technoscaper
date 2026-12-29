// Everything that shows something: lamps, tubes, flaps, discs, glowing layers, mirrors, pins, and the plugs that bring the picture.
const H = Math.PI / 2, times = (n, f) => Array.from({ length: n }, (_, i) => f(i)), t = (tone, accent) => (accent ? { tone, accent } : { tone });
const sig = (k, accent = 0) => ({ kind: k.KIND.signal, tone: .6, accent }), screen = (k, tone = .3) => ({ kind: k.KIND.screen, tone }), glass = (k, tone = .5) => ({ kind: k.KIND.glass, tone });
const floor = (k, tone = .85) => k.slab(1.25, .05, 1.2, .06, t(tone));
/** Upright plate with round corners, bottom edge on y = 0, front towards +z. */
const plate = (k, w, h, d, r, hint) => k.mesh(new k.T.ExtrudeGeometry(k.roundRect(w, h, r), { depth: d, bevelEnabled: false, curveSegments: 5 }).translate(0, h / 2, -d / 2), hint);
/** Cylinder or cone along z, centered on the origin: r1 at the front, r2 at the back. */
const rod = (k, r1, r2, l, hint, seg = 28) => { const m = k.cyl(r1, r2, l, hint, seg); m.geometry.translate(0, -l / 2, 0).rotateX(H); return m; };
/** A ring that faces +z. */
const hoop = (k, R, r, d, hint, seg = 40) => { const m = k.washer(R, r, d, hint, seg); m.geometry.rotateX(H); return m; };
/** Four bars around an opening, bottom edge on y = 0. */
const frame = (k, w, h, d, b, hint) => [k.at(k.box(w, b, d, hint), 0, 0, 0), k.at(k.box(w, b, d, hint), 0, h - b, 0), ...[-1, 1].map(s => k.at(k.box(b, h - 2 * b, d, hint), s * (w - b) / 2, b, 0))];
/** A digit of seven bars, w wide and h high, bottom left corner at the origin. on and off: hints; without off, only the lit bars. */
const LIT = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
const seven = (k, d, w, h, b, on, off) => k.group(...Object.entries({ a: [0, h - b, 1], b: [w - b, h / 2, 0], c: [w - b, 0, 0], d: [0, 0, 1], e: [0, 0, 0], f: [0, h / 2, 0], g: [0, (h - b) / 2, 1] }).flatMap(([s, [x, y, flat]]) => {
  const lit = LIT[d].includes(s); if (!lit && !off) return []; const g = b * .35; return [k.at(flat ? k.box(w - 2 * b, b, b * .5, lit ? on : off) : k.box(b, h / 2 - 2 * g, b * .5, lit ? on : off), flat ? w / 2 : x + b / 2, flat ? y : y + g, 0)]; }));
/** Letters and digits of 3 x 5 points. */
const FONT = { G: '111100101101111', A: '010101111101101', T: '111010010010010', E: '111100110100111', B: '110101110101110', 7: '111001010010010', 1: '010110010010111', 2: '111001111100111', 4: '101101111001001', 5: '111100111001111', ':': '000010000010000' };
const dots = (c, s) => [...FONT[c]].flatMap((v, i) => (v === '1' ? [[(i % 3 - 1) * s, (4 - Math.floor(i / 3)) * s, 0]] : []));
/** A finger that points down to a place from the right. */
const finger = (k, x, y, z, s = 1) => k.group(k.tube([[x, y + .055 * s, z], [x + .05 * s, y + .2 * s, z - .04 * s], [x + .17 * s, y + .36 * s, z - .13 * s], [x + .36 * s, y + .46 * s, z - .28 * s]], .06 * s, t(.97), 24, 14), k.at(k.ball(.06 * s, t(.97), 20), x, y + .055 * s, z), k.at(k.ball(.06 * s, t(.97), 20), x + .36 * s, y + .46 * s, z - .28 * s));

export default {
  // The disc of Baird: 30 holes on a spiral, a lamp behind it, and the small picture at its edge.
  'mechanical-television': k => {
    const { group, at, box, cyl, many, tube } = k, y = .68, R = .56, hole = i => { const a = i * Math.PI / 15, r = .52 - i * .0065; return [r * Math.cos(a), y + r * Math.sin(a), .03]; };
    return k.pack(group(floor(k), at(box(.34, .3, .34, t(.3)), -.05, .05, -.32), at(rod(k, .11, .11, .26, t(.5), 24), -.05, y, -.22), at(box(.09, .42, .12, t(.5)), -.05, .3, -.26),
      at(rod(k, R, R, .03, t(.9), 64), -.05, y, 0), at(hoop(k, R + .01, R - .02, .04, t(.4), 64), -.05, y, -.02), at(rod(k, .06, .06, .09, t(.2), 24), -.05, y, .03), many(rod(k, .017, .017, .012, {}, 10), times(30, hole).map(([a, b, c]) => [a - .05, b, c - .012]), t(.04)),
      at(box(.24, .32, .1, t(.2)), .42, y - .16, -.12), at(box(.18, .26, .03, sig(k)), .42, y - .13, -.06), // the lamp, and the picture in front of it
      ...frame(k, .26, .34, .1, .04, t(.35)).map(m => (m.position.x += .42, m.position.y += y - .17, m.position.z = .11, m)), at(box(.18, .26, .02, screen(k, .2)), .42, y - .13, .1), at(cyl(.045, .045, .012, sig(k), 24).rotateX(H), .42, y + .04, .112), ...times(4, i => at(box(.05 + i * .035, .014, .012, sig(k)), .42, y - .03 - i * .026, .118)),
      at(box(.06, y - .2, .06, t(.35)), .42, .05, .11), tube([[.42, y - .1, -.17], [.42, .2, -.3], [.2, .1, -.42], [-.05, .1, -.45]], .014, t(.1), 24, 6)));
  },
  // Three registers and their switches.
  'indicator-lamps': k => {
    const { group, at, box, many, turn } = k, rows = ['101100111010', '001110010110', '110010101001'], X = i => -.47 + i * .085 + Math.floor(i / 3) * .003, all = rows.flatMap((r, j) => [...r].map((v, i) => [X(i), .92 - j * .2, .1, v]));
    return k.pack(group(floor(k), at(box(1.16, 1.12, .2, t(.62)), 0, .05, -.04), at(box(1.08, .74, .03, t(.2)), 0, .38, .07), at(box(1.08, .24, .03, t(.88)), 0, .1, .07), many(rod(k, .034, .034, .03, {}, 18), all.map(p => p.slice(0, 3)), t(.7)),
      many(rod(k, .026, .026, .05, {}, 18), all.filter(p => p[3] === '1').map(p => p.slice(0, 3)), sig(k)), many(rod(k, .026, .026, .05, {}, 18), all.filter(p => p[3] === '0').map(p => p.slice(0, 3)), t(.3)),
      many(box(.09, .012, .01), rows.flatMap((_, j) => [-.43, -.17, .09, .345].map(x => [x + .04, .98 - j * .2, .09])), t(.8)), ...times(12, i => at(turn(box(.03, .1, .035, i % 6 < 3 ? t(.5, 1) : t(.95)), i % 5 < 2 ? .5 : -.5 + 1.6, 0, 0), X(i), i % 5 < 2 ? .16 : .24, .1)), many(box(.05, .06, .012), times(12, i => [X(i), .19, .09]), t(.25))));
  },
  'nixie-tube': k => {
    const { group, at, box, cyl, many, tube, ball } = k, digit = { 1: [[[.02, .3, 0], [.02, 0, 0]]], 5: [[[.08, .3, 0], [-.06, .3, 0], [-.07, .17, 0], [.03, .18, 0], [.08, .1, 0], [.03, .01, 0], [-.07, .03, 0]]], 9: [[[.07, .22, 0], [0, .3, 0], [-.07, .23, 0], [-.02, .15, 0], [.07, .2, 0], [.07, .1, 0], [.02, 0, 0]]] };
    const draw = (d, r, hint) => group(...digit[d].map(p => tube(p, r, hint, 40, 8)));
    const one = (d, back, x) => at(group(cyl(.17, .17, .12, t(.12), 36), many(cyl(.008, .008, .07, {}, 6), times(9, i => [Math.cos(i * .7) * .12, -.06, Math.sin(i * .7) * .12]), t(.8)), k.revolve([[.165, .12], [.165, .62], [.13, .72], [.05, .77], [.03, .84], [.02, .84], [.04, .76], [.12, .705], [.153, .615], [.153, .12]], { open: 2.7, start: -.6 }, glass(k, .6), 48),
      at(box(.24, .4, .01, t(.25)), 0, .16, -.1), at(draw(back, .008, t(.6)), 0, .22, -.05), at(draw(d, .02, sig(k)), 0, .22, .04), at(cyl(.09, .09, .012, t(.8), 24), 0, .14, 0), at(ball(.03, glass(k, .7), 14), 0, .84, 0)), x, .2, .05);
    return k.pack(group(floor(k), at(box(1.18, .12, .46, t(.45, 1)), 0, .05, .05), one(1, 9, -.39), one(9, 5, 0), one(5, 1, .39)));
  },
  'split-flap-display': k => {
    const { group, at, box, many, turn } = k, rows = ['GATE', '12:47'], P = [], cells = [];
    rows.forEach((r, j) => [...r].forEach((c, i) => { const x = (i - (r.length - 1) / 2) * .225, y = .7 - j * .4; cells.push([x, y, 0]); P.push(...dots(c, .046).map(([a, b]) => [x + a, y + .045 + b, .165])); }));
    const fall = (x, y, a, light) => at(turn(group(box(.18, .14, .012, t(light ? .95 : .3))), a, 0, 0), x, y, .18);
    return k.pack(group(floor(k), at(box(1.2, .98, .3, t(.4)), 0, .16, 0), at(box(.1, .12, .24, t(.4)), -.4, .05, 0), at(box(.1, .12, .24, t(.4)), .4, .05, 0), at(box(1.14, .88, .02, t(.08)), 0, .2, .145), many(box(.2, .15, .02), cells.flatMap(([x, y]) => [[x, y - .015, .15], [x, y + .14, .15]]), t(.22)), many(box(.042, .042, .014), P, t(.98)),
      fall(-.34, .82, .9, 0), fall(.45, .42, 1.3, 1), fall(.225, .42, .6, 0), many(box(.03, .03, .03), cells.flatMap(([x, y]) => [[x - .105, y + .12, .16], [x + .105, y + .12, .16]]), t(.6))));
  },
  // The light goes up through a lens and comes back from the tilted glass.
  'head-up-display': k => {
    const { group, at, box, cyl, bar, turn } = k, line = (x, y, w, h, a = 0) => at(box(w, h, .014, sig(k, a)), x, y, .03), wave = turn(group(at(box(1.0, .7, .016, glass(k, .92)), 0, 0, 0), ...frame(k, 1.06, .76, .035, .03, t(.35)).map(m => (m.position.y -= .03, m)),
      line(-.28, .34, .26, .016), line(.28, .34, .26, .016), line(0, .33, .05, .035), ...[-1, 1].flatMap(s => [line(s * .2, .5, .14, .012), line(s * .2, .18, .14, .012)]), ...times(5, i => line(-.44, .12 + i * .11, i % 2 ? .04 : .07, .01)), at(seven(k, 4, .07, .13, .018, sig(k)), .33, .5, .03), at(seven(k, 2, .07, .13, .018, sig(k)), .42, .5, .03)), -.5, 0, 0);
    return k.pack(group(floor(k), at(box(.9, .2, .6, t(.3)), 0, .05, .02), at(cyl(.2, .22, .08, t(.5), 40), 0, .25, .1), at(cyl(.17, .17, .03, glass(k, .8), 40), 0, .32, .1), at(wave, 0, .46, .12), ...[-1, 1].map(s => at(box(.05, .34, .1, t(.4)), s * .52, .2, .06)), ...[-.1, .1].map(x => bar([x, .34, .1], [x, .62, .06], .01, sig(k, 1), 8)), at(box(.14, .1, .02, t(.7)), -.3, .1, .325), at(cyl(.04, .04, .03, t(.8), 20).rotateX(H), .3, .15, .33)));
  },
  'vacuum-fluorescent-display': k => {
    const { group, at, box, many, bar } = k, hue = sig(k, 2), z = .06, d = [[1, -.46], [2, -.23], [4, .08], [7, .31]];
    return k.pack(group(floor(k), many(box(.018, .2, .012), times(20, i => [-.5 + i * .0526, .05, .02]), t(.7)), at(box(1.16, .72, .04, t(.12)), 0, .22, 0), ...frame(k, 1.16, .72, .16, .035, glass(k, .75)).map(m => (m.position.y += .22, m.position.z = .09, m)),
      ...d.map(([v, x]) => at(seven(k, v, .17, .44, .04, hue, t(.25)), x, .36, z - .02)), many(box(.04, .04, .02), [[.01, .48, z - .02], [.01, .64, z - .02]], hue), ...[.4, .58, .76].map(y => bar([-.54, y, .13], [.54, y, .13], .006, t(.9), 6)), ...[-.54, .54].map(x => at(box(.02, .5, .03, t(.6)), x, .34, .13)), at(box(.1, .05, .05, t(.5)), .5, .94, 0)));
  },
  'flip-disc-display': k => {
    const { group, at, box, many, turn } = k, N = 9, S = .115, art = ['000010000', '000011000', '000011100', '111111110', '111111111', '111111110', '000011100', '000011000', '000010000'], all = art.flatMap((r, j) => [...r].map((v, i) => [(i - 4) * S, 1.12 - j * S, .07, v])), half = p => p === all[2 * N + 3], disc = rod(k, .05, .05, .014, {}, 20);
    return k.pack(group(floor(k), at(box(1.14, 1.12, .12, t(.12)), 0, .1, 0), ...[-.4, .4].map(x => at(box(.12, .06, .3, t(.4)), x, .05, 0)), many(disc, all.filter(p => p[3] === '1' && !half(p)).map(p => p.slice(0, 3)), sig(k)), many(disc, all.filter(p => p[3] === '0' && !half(p)).map(p => p.slice(0, 3)), t(.36)),
      ...[[2, 3], [6, 3], [1, 6]].map(([j, i]) => { const [x, y] = all[j * N + i]; return at(turn(group(at(rod(k, .052, .052, .012, sig(k), 20), 0, 0, .008), at(rod(k, .052, .052, .012, t(.36), 20), 0, 0, -.006)), 0, 1.0, 0), x, y, .13); })));
  },
  // The two electron guns stand at the back: a narrow one that draws, a wide one that keeps the lines alight.
  'storage-tube': k => {
    const { group, at, box, bar, many, turn, tube } = k, y = .74, z = .27, l = (a, b, h = sig(k, 2)) => bar([...a, z], [...b, z], .009, h, 6), o = [[-.24, .62], [.02, .54], [.27, .64], [.02, .73]], up = .2;
    return k.pack(group(floor(k), at(box(.96, .74, .4, t(.75)), 0, .38, .04), at(box(.7, .54, .3, t(.7)), 0, .47, -.28), at(box(.6, .28, .36, t(.6)), 0, .1, .0), at(plate(k, .84, .64, .03, .06, t(.35)), 0, .43, .24), at(plate(k, .74, .54, .03, .08, screen(k, .2)), 0, .48, .25),
      ...o.flatMap((p, i) => { const q = o[(i + 1) % 4], u = v => [v[0], v[1] + up]; return [l(p, q), l(u(p), u(q)), l(p, u(p))]; }), at(hoop(k, .07, .055, .01, sig(k, 2), 28), .02, y + .09, z), at(rod(k, .06, .06, .2, t(.3)), -.1, .8, -.5), at(turn(rod(k, .08, .08, .16, t(.55, 1)), .5, 0, 0), .18, .92, -.45),
      at(turn(box(.92, .05, .3, t(.55)), .12, 0, 0), 0, .1, .4), many(box(.05, .035, .045), times(39, i => [-.38 + (i % 13) * .063, .15 - Math.floor(i / 13) * .008, .31 + Math.floor(i / 13) * .07]), t(.95)), tube([[.3, .1, .2], [.36, .08, .24], [.36, .08, .3]], .012, t(.1), 12, 6)));
  },
  // Two glass plates pulled apart: ribs make cells on the rear one, wires cross on the front one.
  'plasma-display': k => {
    const { group, at, box, many, bar } = k, W = .96, HH = .92, X = i => -.42 + i * .12, on = [[1, 1, 0], [2, 1, 1], [3, 1, 3], [2, 2, 0], [3, 2, 1], [4, 2, 2], [3, 3, 3], [4, 3, 0], [5, 3, 1], [4, 4, 2], [5, 4, 3], [6, 4, 0]];
    return k.pack(group(floor(k), at(plate(k, W + .08, HH + .06, .05, .02, t(.8)), 0, .05, -.4), many(box(.02, HH, .1), times(9, i => [X(i) - .06, .08, -.33]), t(.45)), many(box(.03, HH - .02, .012), times(8, i => [X(i), .09, -.37]), t(.6, 3)),
      ...[0, 1, 2, 3].map(a => many(box(.085, .13, .06), on.filter(p => p[2] === a).map(([i, j]) => [X(i), .1 + j * .155, -.34]), a ? t(.6, a) : sig(k))), ...frame(k, W + .08, HH + .06, .05, .05, glass(k, .8)).map(m => (m.position.y += .05, m.position.z = .28, m)), ...times(6, j => [0, .045].map(d => bar([-.48, .17 + j * .155 + d, .28], [.48, .17 + j * .155 + d, .28], .009, t(.25), 6))).flat(),
      ...[[2, 2], [4, 3], [6, 4]].map(([i, j]) => bar([X(i), .165 + j * .155, -.28], [X(i), .165 + j * .155, .5], .01, sig(k), 8))));
  },
  // The display and keyboard of the Apollo spacecraft.
  'electroluminescent-display': k => {
    const { group, at, box, many, turn } = k, g = sig(k, 2), rows = ['06314', '27518', '00942'], F = [];
    rows.forEach((r, j) => { [...r].forEach((d, i) => F.push(at(seven(k, +d, .055, .1, .013, g), .09 + i * .078, .72 - j * .15, .085))); F.push(at(box(.4, .008, .01, g), .27, .845 - j * .15, .085)); });
    [[1, 6, .09], [3, 7, .3]].forEach(([a, b, x]) => F.push(at(seven(k, a, .055, .1, .013, g), x, .9, .085), at(seven(k, b, .055, .1, .013, g), x + .078, .9, .085)));
    return k.pack(group(floor(k), at(plate(k, 1.12, 1.16, .14, .03, t(.55)), 0, .05, 0), at(box(.46, .62, .02, t(.2)), -.28, .41, .075), at(box(.52, .66, .02, screen(k, .12)), .26, .39, .075), many(box(.19, .105, .016), times(10, i => [-.385 + (i % 2) * .21, .435 + Math.floor(i / 2) * .118, .09]), t(.85)), many(box(.19, .105, .02), [[-.385, .789, .09], [-.175, .553, .09]], sig(k)), ...F,
      many(box(.115, .085, .05), times(19, i => { const c = (i + (i > 1 ? 1 : 0)) % 7, r = Math.floor((i + (i > 1 ? 1 : 0)) / 7); return [-.42 + c * .14, .28 - r * .1, .09]; }), t(.96)), ...[-.52, .52].flatMap(x => [.1, 1.15].map(y => at(rod(k, .018, .018, .02, t(.3), 14), x, y, .08)))));
  },
  'led-display': k => {
    const { group, at, box, many } = k, on = sig(k), off = t(.3);
    return k.pack(group(floor(k), many(box(.03, .12, .02), times(10, i => [-.4 + (i % 5) * .2, .05, i < 5 ? -.1 : .1]), t(.75)), at(box(1.1, .92, .28, t(.92)), 0, .16, 0), at(box(1.06, .88, .02, t(.1)), 0, .18, .14), at(seven(k, 4, .38, .68, .085, on, off), -.46, .28, .16), at(seven(k, 2, .38, .68, .085, on, off), .04, .28, .16), many(rod(k, .035, .035, .02, {}, 18), [[-.035, .3, .16], [.465, .3, .16]], off)));
  },
  // The lenses look at the visitor. The scene floats behind the headset, where a wearer would see it.
  'virtual-reality-headset': k => {
    const { group, at, ball, bar, tube } = k, c = [.0, .95, -.36], s = .2, V = times(8, i => [c[0] + (i & 1 ? s : -s) * ((i & 4) ? .82 : 1.05) + (i & 4 ? .08 : -.05), c[1] + (i & 2 ? s : -s), c[2] + (i & 4 ? -.14 : .14)]), E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    const eye = x => group(at(hoop(k, .16, .12, .05, t(.35), 40), x, .33, .19), at(rod(k, .12, .12, .02, glass(k, .85), 40), x, .33, .2), at(hoop(k, .075, .068, .008, t(.6), 32), x, .33, .212));
    return k.pack(group(floor(k), at(plate(k, .96, .46, .24, .15, t(.95)), 0, .1, .02), at(plate(k, .9, .4, .06, .13, t(.2)), 0, .13, .15), eye(-.2), eye(.2), at(ball(.05, t(.2), 16), 0, .2, .18), tube([[-.47, .36, .05], [-.58, .38, .2], [-.5, .42, .5], [0, .44, .58], [.5, .42, .5], [.58, .38, .2], [.47, .36, .05]], .03, t(.3), 60, 8), tube([[0, .55, .04], [0, .68, .2], [0, .62, .46], [0, .46, .57]], .025, t(.3), 30, 8),
      ...E.map(([a, b]) => bar(V[a], V[b], .014, sig(k), 8)), ...V.map(p => at(ball(.028, sig(k, 1), 12), ...p))));
  },
  touchscreen: k => {
    const { group, at, box, many, washer } = k, y = .16, p = [-.1, y + .075, .02], w = .5, d = .42;
    return k.pack(group(floor(k), at(k.slab(1.16, .08, 1.0, .08, t(.2)), 0, .05, 0), at(k.slab(1.04, .02, .88, .04, screen(k, .25)), 0, .13, 0), many(box(.012, .012, 2 * d), times(11, i => [-w + i * w / 5, y, 0]), t(.6, 1)), many(box(2 * w, .012, .012), times(9, i => [0, y + .02, -d + i * d / 4]), t(.6, 3)), many(box(.026, .016, 2 * d), [[-.1, y, 0]], sig(k)), many(box(2 * w, .016, .026), [[0, y + .02, 0]], sig(k)),
      ...[[.1, .075], [.19, .17], [.28, .265]].map(([R, r]) => at(washer(R, r, .014, sig(k), 48), p[0], y + .045, p[2])), finger(k, p[0], y + .05, p[2], 1.45)));
  },
  // A row of characters with eight pins each: some stand up.
  'braille-display': k => {
    const { group, at, box, cyl, many } = k, cells = ['11100000', '10010000', '10110100', '11011000', '01101100', '10001000'], X = i => -.47 + i * .185, P = cells.flatMap((c, i) => [...c].map((v, j) => [X(i) + (j % 2) * .06, .2, -.02 + Math.floor(j / 2) * .06, v]));
    return k.pack(group(floor(k), at(k.slab(1.22, .15, .86, .05, t(.35)), 0, .05, .06), at(box(1.14, .012, .3, t(.92)), 0, .2, .06), many(box(.12, .006, .24), cells.map((_, i) => [X(i) + .03, .211, .07]), t(.8)), many(cyl(.018, .014, .045, {}, 14), P.filter(p => p[3] === '1').map(([x, y, z]) => [x, y + .01, z]), sig(k)), many(cyl(.014, .014, .012, {}, 14), P.filter(p => p[3] === '0').map(([x, y, z]) => [x, y + .008, z]), t(.3)),
      many(box(.1, .05, .16), [-.5, -.385, -.27, -.155, .155, .27, .385, .5].map(x => [x, .2, -.23]), t(.85)), at(box(.4, .04, .07, t(.85)), 0, .2, .38), many(box(.04, .02, .03), cells.map((_, i) => [X(i) + .03, .205, .255]), t(.6, 1)), finger(k, X(3) + .02, .23, .1, 1.3)));
  },
  vga: k => {
    const { group, at, extrude, many, tube } = k, D = (w, h, c) => [[-w / 2 + c, -h / 2], [w / 2 - c, -h / 2], [w / 2, h / 2 - .02], [w / 2 - .03, h / 2], [-w / 2 + .03, h / 2], [-w / 2, h / 2 - .02]], y = .42, blue = t(.5, 1), pin = times(15, i => { const r = Math.floor(i / 5); return [(i % 5 - 2) * .1 + (r === 1 ? .025 : 0), y + .085 - r * .085, .32]; });
    return k.pack(group(floor(k), at(plate(k, 1.12, .52, .34, .06, blue), 0, y - .26, -.1), at(plate(k, .46, .36, .22, .06, blue), 0, y - .18, -.36), at(extrude(D(.74, .36, .07), .2, t(.88), [D(.68, .3, .065)]), 0, y, .07), at(extrude(D(.68, .3, .065), .04, blue), 0, y, .08), many(rod(k, .016, .016, .16, {}, 12), pin.filter((_, i) => i !== 8).map(([a, b, c]) => [a, b, c - .11]), t(.6, 2)),
      ...[-1, 1].map(s => group(at(rod(k, .05, .05, .16, t(.75), 20), s * .47, y, .14), at(rod(k, .075, .075, .16, t(.2), 20), s * .47, y, -.32))), ...[3, 2, 1].map((a, i) => { const x = (i - 1) * .1; return tube([[x, y, -.44], [x, y + .02, -.52], [x * 2.4, y + .36, -.5], [x * 3.4, y + .5 + i * .02, -.36]], .035, t(.6, a), 30, 10); }), ...[3, 2, 1].map((a, i) => tube(times(25, j => [-.45 + j * .0375, .98 + (i - 1) * .15 + Math.sin(j * (.5 + i * .22) + i) * .05, -.3]), .012, t(.6, a), 60, 6))));
  },
  'led-video-wall': k => {
    const { group, at, box, many, bar } = k, S = .3, tiles = times(12, i => [(i % 4 - 1.5) * S, .42 + Math.floor(i / 4) * S, -.22]), out = 2, C = .05, px = [];
    for (let i = 0; i < 24; i++) for (let j = 0; j < 18; j++) { const x = -.575 + i * C, y = .445 + j * C - .0, hill = 5 + 3.2 * Math.sin(i * .42), sun = (i - 17) ** 2 + (j - 13) ** 2 < 9; if (Math.floor(i / 6) + 4 * Math.floor(j / 6) !== out) px.push([x, y, -.165, sun ? 0 : j < hill ? 2 : (i + j) % 2 ? 1 : -1]); }
    const T = [.12, .1, .36], tri = times(9, i => [(i % 3 - 1) * .13, .1 + Math.floor(i / 3) * .13]);
    return k.pack(group(floor(k), ...[-.42, .42].map(x => at(box(.07, 1.24, .07, t(.4)), x, .05, -.36)), bar([-.42, .3, -.36], [.42, .3, -.36], .02, t(.4)), many(box(S - .012, S - .012, .08), tiles.filter((_, i) => i !== out), t(.12)), ...[0, 1, 2].map(a => many(box(.036, .036, .016), px.filter(p => p[3] === a).map(p => p.slice(0, 3)), a ? t(.6, a) : sig(k))),
      at(group(at(box(.44, .44, .08, t(.12)), 0, 0, 0), ...tri.flatMap(([x, y]) => [[0, .032, 3], [-.03, -.018, 2], [.03, -.018, 1]].map(([a, b, h]) => at(rod(k, .023, .023, .03, t(.6, h), 14), x + a, y + b - .01, .05)))), ...T), at(box(.3, .05, .16, t(.4)), T[0], .05, T[2])));
  },
  // White light passes the wheel, meets the mirrors, and leaves through the lens.
  'dlp-projector': k => {
    const { group, at, box, cyl, bar, many, turn } = k, N = 6, S = .1, M = times(N * N, i => [(i % N - 2.5) * S - .12, (Math.floor(i / N) - 2.5) * S + .2, i]), on = i => [7, 8, 9, 10, 13, 16, 19, 22, 25, 26, 27, 28].includes(i);
    const mirror = ([x, z, i]) => at(turn(at(box(.088, .012, .088, on(i) ? sig(k) : t(.9)), 0, 0, 0), 0, 0, on(i) ? .3 : -.3), x, .235, z);
    return k.pack(group(floor(k), at(box(.86, .07, .86, t(.45, 1)), -.12, .05, .2), at(box(.72, .05, .72, t(.12)), -.12, .12, .2), many(cyl(.012, .016, .05, {}, 8), M.map(([x, z]) => [x, .17, z]), t(.6)), ...M.map(mirror),
      at(box(.2, .26, .2, t(.3)), -.48, .5, -.44), at(turn(cyl(.07, .1, .1, t(.8), 24), 0, 0, -1.9), -.36, .64, -.44), // the lamp
      at(turn(group(...[0, 1, 2].map(a => k.revolve([[.02, 0], [.2, 0], [.2, .016], [.02, .016]], { open: Math.PI * 4 / 3, start: a * Math.PI * 2 / 3 }, t(.6, a + 1), 48)), cyl(.03, .03, .05, t(.2), 16)), 0, 0, 1.2), -.13, .78, -.44), at(box(.03, .7, .05, t(.4)), -.1, .05, -.52),
      bar([-.3, .62, -.42], [-.12, .28, .14], .02, sig(k), 10), bar([-.12, .28, .14], [.36, .84, .1], .03, sig(k), 10), at(turn(group(cyl(.15, .15, .14, t(.25), 32), at(cyl(.12, .12, .02, glass(k, .85), 32), 0, .135, 0)), 0, 0, -.75), .34, .8, .1), at(box(.06, .76, .08, t(.4)), .44, .05, .1)));
  },
  // A reader with a page, and three capsules, very large: the grains are up, half way, and down.
  'electronic-paper': k => {
    const { group, at, ball, box, many } = k, cap = (x, up) => { const y = .19, g = times(26, i => { const a = i * 2.4, r = .115 * Math.sqrt((i % 13 + .5) / 13), lay = Math.floor(i / 13), yy = up === 1 ? .07 - lay * .04 : up === 0 ? .03 - lay * .07 : -.055 - lay * .035; return [Math.cos(a) * r, yy, Math.sin(a) * r]; }); return at(group(k.revolve(times(17, i => [Math.max(0, .165 * Math.sin(i / 16 * Math.PI)), -.165 * Math.cos(i / 16 * Math.PI)]).concat(times(17, i => [Math.max(0, .15 * Math.sin((16 - i) / 16 * Math.PI)), -.15 * Math.cos((16 - i) / 16 * Math.PI)])), { open: 2.6, start: -.5 }, glass(k, .5), 40), many(ball(.024, {}, 10), g, up === 1 ? sig(k) : t(.98)), at(k.cyl(.12, .12, .012, t(.08), 28), 0, up === 1 ? -.08 : .07, 0)), x, y + .03, .38); };
    const words = [[.52, 1.02], [.6, .94], [.56, .86], [.6, .78], [.36, .7], [.58, .58], [.6, .5]];
    return k.pack(group(floor(k), at(plate(k, .86, 1.12, .06, .06, t(.3)), 0, .05, -.22), at(plate(k, .74, .92, .02, .02, t(.97)), 0, .19, -.185), at(box(.4, .045, .012, t(.05)), -.12, 1.03, -.172), ...words.map(([w, y]) => at(box(w, .022, .01, t(.15)), -.31 + w / 2, y - .06, -.172)), at(box(.96, .03, .4, t(.5, 1)), 0, .05, .38), cap(-.36, 1), cap(0, 0), cap(.36, -1)));
  },
  hdmi: k => {
    const { group, at, box, extrude, many, tube } = k, y = .46, D = (w, h, c) => [[-w / 2 + c, -h / 2], [w / 2 - c, -h / 2], [w / 2, -h / 2 + c * .8], [w / 2, h / 2], [-w / 2, h / 2], [-w / 2, -h / 2 + c * .8]];
    return k.pack(group(floor(k), at(plate(k, 1.0, .5, .42, .07, t(.18)), 0, y - .25, -.18), at(box(.3, .02, .16, t(.5)), 0, y + .25, -.14), at(extrude(D(.82, .32, .1), .34, t(.86), [D(.76, .26, .09)]), 0, y, .03), at(box(.6, .07, .26, t(.08)), 0, y - .02, .16), many(box(.028, .012, .2), times(10, i => [-.27 + i * .06, y + .05, .19]), t(.6, 2)), many(box(.028, .012, .2), times(9, i => [-.24 + i * .06, y - .033, .19]), t(.6, 2)), many(box(.06, .012, .1), [[-.2, y + .16, .2], [.2, y + .16, .2]], t(.3)),
      tube([[0, y, -.38], [0, y + .04, -.5], [0, y + .22, -.52]], .11, t(.18), 20, 20), ...[[-.055, 3], [.055, 2], [0, 1]].flatMap(([x, a], i) => [0, 1].map(s => tube(times(20, j => { const u = j / 19, f = 1 + u * 3.2; return [x * f + Math.cos(j * .9 + s * Math.PI) * .022, y + .2 + u * .52, -.52 + (i === 2 ? .06 : -.0) * f + Math.sin(j * .9 + s * Math.PI) * .022]; }), .014, s ? t(.95) : t(.6, a), 60, 6)))));
  },
  // Lamps of three colors on a plate. The stamp brings the next ones.
  'microled-display': k => {
    const { group, at, box, cyl, many } = k, X = i => -.42 + i * .17, Z = j => -.4 + j * .16, spot = times(36, i => [i % 6, Math.floor(i / 6)]), put = spot.filter(([, j]) => j > 2), next = spot.filter(([, j]) => j <= 2), tri = [[-.042, 3], [0, 2], [.042, 1]];
    return k.pack(group(floor(k), at(box(1.14, .05, 1.08, t(.15)), 0, .05, 0), many(box(1.06, .008, .01), times(6, j => [0, .1, Z(j) + .05]), t(.55)), many(box(.14, .012, .06), spot.map(([i, j]) => [X(i), .1, Z(j)]), t(.35)), ...tri.map(([d, a]) => many(box(.032, .045, .05), put.map(([i, j]) => [X(i) + d, .11, Z(j)]), t(.6, a))),
      at(box(1.08, .1, .48, t(.92)), 0, .78, Z(1)), at(cyl(.14, .1, .16, t(.4), 28), 0, .88, Z(1)), at(cyl(.06, .06, .2, t(.7), 20), 0, 1.04, Z(1)), many(box(.13, .06, .05), next.map(([i, j]) => [X(i), .72, Z(j)]), t(.75)), ...tri.map(([d, a]) => many(box(.032, .045, .05), next.map(([i, j]) => [X(i) + d, .675, Z(j)]), t(.6, a))), many(box(.008, .16, .008), [[-.42, .4, Z(2)], [.43, .4, Z(2)], [-.42, .2, Z(2)], [.43, .2, Z(2)]], t(.4))));
  },
  // Blue light meets a film with crystals: small ones make green, larger ones make red.
  'quantum-dot-display': k => {
    const { group, at, ball, bar, box, many } = k, W = .92, HH = .9, G = times(20, i => [-.36 + (i % 5) * .18, .15 + Math.floor(i / 5) * .21]), big = G.filter((_, i) => (i + Math.floor(i / 5)) % 2 === 0), small = G.filter((_, i) => (i + Math.floor(i / 5)) % 2 === 1), ray = (x, y, a) => group(bar([x, y, -.42], [x, y, -.06], .013, t(.6, 1), 8), bar([x, y, .02], [x, y, .5], .013, t(.6, a), 8));
    return k.pack(group(floor(k), at(plate(k, W + .06, HH + .06, .06, .03, t(.3)), 0, .05, -.5), at(box(W, HH, .03, t(.6, 1)), 0, .08, -.46), many(box(.05, .05, .02), times(16, i => [-.33 + (i % 4) * .22, .17 + Math.floor(i / 4) * .21, -.44]), t(.97)), ...frame(k, W + .06, HH + .06, .05, .03, t(.4)).map(m => (m.position.y += .05, m.position.z = -.02, m)),
      many(ball(.062, {}, 18), big.map(([x, y]) => [x, y + .02, -.02]), t(.6, 3)), many(ball(.036, {}, 16), small.map(([x, y]) => [x, y + .02, -.02]), t(.6, 2)), ray(-.36, .17, 3), ray(-.0, .17, 3), ray(.18, .17, 2), ray(.0, .59, 2), ray(.36, .59, 2), ray(-.18, .8, 3), bar([.27, .7, -.42], [.27, .7, .5], .013, t(.6, 1), 8), bar([-.27, .28, -.42], [-.27, .28, .5], .013, t(.6, 1), 8)));
  },
};
