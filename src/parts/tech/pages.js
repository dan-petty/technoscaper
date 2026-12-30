// The languages of the web, photos, programs that translate programs, the card in the phone, and a printer.
const H = Math.PI / 2, times = (n, f) => Array.from({ length: n }, (_, i) => f(i)), t = (tone, accent) => (accent ? { tone, accent } : { tone });
const sig = (k, accent = 0) => ({ kind: k.KIND.signal, tone: .6, accent }), base = (k, w = 1.3, d = 1.2) => k.slab(w, .05, d, .06, t(.85));
/** A gear in the x-y plane, `n` teeth, with a hole. */
const gear = (k, R, n, depth, hint) => k.extrude(times(n * 4, i => { const a = (i + .5) / (n * 4) * 2 * Math.PI, r = i % 4 < 2 ? R : R * .8; return [Math.cos(a) * r, Math.sin(a) * r]; }), depth, hint, [times(20, i => { const a = -i / 20 * 2 * Math.PI; return [Math.cos(a) * R * .28, Math.sin(a) * R * .28]; })]);
/** A window that stands: a page, a frame and a bar with three points. */
const pane = (k, w, h, z) => k.group(k.at(k.box(w, h, .05, t(.96)), 0, .05, z), ...[-1, 1].map(s => k.at(k.box(.04, h, .12, t(.3)), s * w / 2, .05, z)), k.at(k.box(w + .04, .04, .12, t(.3)), 0, .05, z), k.at(k.box(w + .04, .14, .12, t(.35)), 0, .05 + h - .1, z), ...[0, 1, 2].map(i => k.at(k.ball(.03, i ? t(.95) : t(.55, 1), 14), -w / 2 + .1 + i * .09, .05 + h - .03, z + .07)));

export default {
  html: k => {
    const { group, at, box, many, extrude } = k, angle = (s, hint) => extrude([[s * .2, 0], [s * .06, 0], [-s * .16, .42], [s * .06, .84], [s * .2, .84], [-s * .01, .42]].slice()[s > 0 ? 'slice' : 'reverse'](), .16, hint), z = -.05;
    return k.pack(group(base(k, 1.6, 1.0), at(box(.72, 1.2, .05, t(.98)), 0, .05, z), at(box(.56, .12, .03, t(.55, 1)), 0, 1.06, z + .035), many(box(.56, .03, .02), [.97, .9].map(y => [0, y, z + .035]), t(.4)), at(box(.56, .32, .03, t(.6, 2)), 0, .5, z + .035), at(box(.5, .1, .02, t(.35, 2)), 0, .52, z + .055), many(box(.56, .03, .02), [.4, .33].map(y => [0, y, z + .035]), t(.4)), at(box(.34, .05, .03, sig(k)), -.11, .2, z + .035), at(box(.34, .012, .03, sig(k)), -.11, .17, z + .035),
      at(angle(1, sig(k, 1)), -.58, .2, .1), at(angle(-1, sig(k, 1)), .58, .2, .1)));
  },
  javascript: k => {
    const { group, at, box, extrude, slab } = k, z = -.3;
    return k.pack(group(base(k), pane(k, 1.14, 1.16, z), at(gear(k, .3, 10, .1, t(.6, 1)), -.2, .66, z + .1), at(gear(k, .2, 7, .1, t(.6, 2)), .25, .84, z + .1), at(box(.5, .14, .07, sig(k)), .12, .16, z + .06),
      at(k.turn(extrude([[0, 0], [.02, -.42], [.12, -.33], [.21, -.5], [.29, -.45], [.2, -.29], [.33, -.27]].reverse(), .07, t(.12)), 0, 0, 0), .2, .56, z + .34), at(slab(.6, .05, .3, .05, t(.95)), 0, .05, .34), at(box(.44, .02, .03, t(.4)), 0, .1, .29), at(box(.3, .02, .03, t(.4)), -.07, .1, .38)));
  },
  // The left half has small tiles. In the right half, one tile stands for nine.
  jpeg: k => {
    const { group, at, box, many } = k, W = 1.26, HH = .9, n = 18, m = 12, u = W / n, v = HH / m, kind = (x, y) => (Math.hypot(x - 13.2, (y - 9) * 1.05) < 1.9 ? 'sun' : y < 3 + 3.4 * Math.exp(-(((x - 5) / 3.4) ** 2)) ? 'hill' : y < 1.6 + 2.6 * Math.exp(-(((x - 12) / 4) ** 2)) ? 'land' : 'sky');
    const all = [], fine = times(n / 2 * m, i => [i % (n / 2), Math.floor(i / (n / 2)), 1]), rough = times(3 * 4, i => [n / 2 + (i % 3) * 3, Math.floor(i / 3) * 3, 3]);
    for (const [x, y, s] of [...fine, ...rough]) all.push({ is: kind(x + s / 2, y + s / 2), p: [(x + s / 2 - n / 2) * u, .17 + y * v, 0, 0, s, s, s > 1 ? 1.8 : 1] });
    const put = (is, hint) => many(box(u - .012, v - .012, .06), all.filter(a => a.is === is).map(a => a.p), hint);
    return k.pack(group(base(k, 1.5, .8), at(box(W + .14, HH + .16, .06, t(.25)), 0, .09, -.06), put('sun', sig(k)), put('hill', t(.5, 2)), put('land', t(.7, 2)), put('sky', t(.8, 1)), many(box(.08, .5, .3), [[-.4, .05, -.2], [.4, .05, -.2]], t(.4))));
  },
  compiler: k => {
    const { group, at, box, many, slab, turn } = k, bits = '101100', page = group(slab(.44, .02, .6, .02, t(.99)), many(box(1, .012, .03), [[-.02, .02, -.2, .3], [.03, .02, -.11, .24], [.03, .02, -.02, .28], [.03, .02, .07, .18], [-.02, .02, .16, .3]].map(([x, y, z, w]) => [x, y, z, 0, w, 1, 1]), t(.35)), at(box(.12, .014, .032, sig(k)), -.11, .02, -.2));
    return k.pack(group(base(k, 1.7, .95), at(turn(page, 0, 0, -.3), -.62, .42, 0), at(box(.6, .72, .66, t(.6, 1)), 0, .05, -.04), at(box(.66, .05, .72, t(.35)), 0, .77, -.04), at(box(.03, .1, .5, t(.08)), -.305, .5, 0), at(box(.03, .2, .28, t(.08)), .305, .1, .06), at(gear(k, .2, 9, .06, t(.9)), -.09, .42, .33), at(gear(k, .13, 6, .06, sig(k)), .16, .56, .33),
      at(box(.62, .05, .3, t(.4)), .54, .05, .06), ...[...bits].map((b, i) => at(box(.09, b === '1' ? .2 : .1, .2, b === '1' ? t(.1) : t(.98)), .3 + i * .105, .1, .06))));
  },
  // Five lines: a word on the left, its row of ones and zeros on the right.
  'assembly-language': k => {
    const { group, at, box, many } = k, rows = ['101100', '010110', '110010', '001101', '100111'], y = i => 1.02 - i * .2, of = v => rows.flatMap((r, i) => [...r].flatMap((c, j) => (c === v ? [[.1 + j * .1, y(i), .06]] : []))), word = (i, w, hint) => at(box(w, .1, .07, hint), -.62 + w / 2, y(i), .06);
    return k.pack(group(base(k, 1.6, .85), at(box(1.42, 1.18, .06, t(.88)), 0, .05, 0), many(box(.07, .4, .3), [[-.5, .05, -.12], [.5, .05, -.12]], t(.4)), word(0, .3, t(.55, 1)), word(1, .22, t(.55, 2)), word(2, .36, t(.55, 1)), word(3, .3, sig(k)), word(4, .24, t(.55, 2)),
      ...[.3, .22, .36, .3, .24].map((w, i) => at(box(.6 - w, .02, .03, i === 3 ? sig(k) : t(.3)), -.62 + w + (.6 - w) / 2 + .02, y(i) + .04, .045)), many(box(.08, .13, .07), of('1').map(([a, b, c]) => [a, b - .015, c]), t(.1)), many(box(.08, .13, .05), of('0').map(([a, b, c]) => [a, b - .015, c]), t(.99))));
  },
  // The letters are cut into the stone: points of a 3 by 5 grid.
  cobol: k => {
    const { group, at, box, many, slab, extrude } = k, F = { C: '111100100100111', O: '111101101101111', B: '110101110101110', L: '100100100100111' }, u = .05, dots = [];
    [...'COBOL'].forEach((c, i) => [...F[c]].forEach((v, j) => v === '1' && dots.push([(i * 4 + j % 3 - 9) * u, .86 - Math.floor(j / 3) * u, .012])));
    const arch = [[-.56, 0], [.56, 0], [.56, .8], ...times(13, i => [Math.cos(i / 12 * Math.PI) * .56, .8 + Math.sin(i / 12 * Math.PI) * .32])];
    return k.pack(group(base(k, 1.5, 1.35), at(box(1.3, .1, .3, t(.5)), 0, .05, -.4), at(extrude(arch, .16, t(.68)), 0, .15, -.4), at(many(box(u, u, .03), dots, sig(k)), 0, .15, -.32), at(box(.8, .26, .26, t(.55, 1)), 0, .05, .02), at(box(.62, .02, .05, t(.08)), 0, .31, .06),
      at(slab(.58, .014, .46, .01, t(.99)), 0, .05, .4), many(box(.58, .006, .05), [.24, .34, .44, .54].map(z => [0, .064, z]), t(.7, 2)), many(box(.05, .04, .02), [-.3, -.2].map(x => [x, .2, .155]), t(.9))));
  },
  'sim-card': k => {
    const { group, at, extrude, box, many, turn } = k, gold = t(.6, 1), chip = () => group(box(.2, .16, .02, gold), many(box(.2, .008, .024), [[0, .05, 0], [0, .1, 0]], t(.15)), at(box(.008, .16, .024, t(.15)), 0, 0, 0));
    const card = (w, h, cut, hint) => at(extrude([[-w / 2, 0], [w / 2, 0], [w / 2, h - cut], [w / 2 - cut, h], [-w / 2, h]], .03, hint), 0, 0, 0), stand = (w, h, cut, hint, x, z, cx = 0, cy = (h - .16) / 2) => at(turn(group(card(w, h, cut, hint), at(chip(), cx, cy, .02)), -.12, 0, 0), x, .05, z);
    return k.pack(group(base(k, 1.45, 1.25), stand(1.2, .78, .06, t(.75, 2), 0, -.42, -.36, .34), stand(.42, .64, .1, t(.95), -.44, .02), stand(.32, .42, .08, t(.95), .06, .2), stand(.24, .24, .05, t(.95), .46, .36)));
  },
  'laser-printer': k => {
    const { group, at, box, cyl, many, bar, slab, turn, washer } = k, lie = (r, l, x, y, hint, seg = 40) => at(turn(cyl(r, r, l, hint, seg), H, 0, 0), x, y, -l / 2 - .02), z = -.02, y = .05;
    const shell = group(at(box(1.2, .06, .8, t(.6)), 0, y, 0), at(box(1.2, .86, .04, t(.7)), 0, y, -.4), at(box(.05, .86, .8, t(.8)), -.6, y, 0), at(box(.05, .34, .8, t(.8)), .6, y + .52, 0), at(box(.05, .12, .8, t(.8)), .6, y, 0), at(box(1.25, .06, .42, t(.85)), 0, y + .86, -.2));
    const mirror = at(cyl(.15, .15, .1, t(.98), 6), -.28, y + .62, z), source = at(box(.2, .12, .14, t(.35, 1)), .36, y + .61, z), beam = group(bar([.27, y + .67, z], [-.14, y + .67, z], .022, sig(k), 10), ...[-.24, 0, .2].map(q => bar([-.2, y + .66, z], [.02, y + .5, q], .02, sig(k), 10)));
    const drum = group(lie(.19, .6, .04, y + .32, t(.55, 2)), lie(.05, .68, .04, y + .32, t(.9), 20), many(box(.014, .014, .4), times(4, i => [.04 + Math.sin(-.3 + i * .25) * .192, y + .315 + Math.cos(-.3 + i * .25) * .19, -.02]), t(.05))), toner = group(at(box(.2, .26, .56, t(.15)), -.36, y + .2, z), lie(.06, .56, -.2, y + .3, t(.3), 24)), heat = group(lie(.06, .6, .4, y + .2, { kind: k.KIND.heat, tone: .6 }, 24), lie(.05, .6, .4, y + .08, t(.3), 24));
    const paper = group(at(slab(1.0, .014, .5, .01, t(.99)), .36, y + .13, z), many(box(.02, .01, .36), times(5, i => [.55 + i * .06, y + .144, z]), t(.2))), axis = at(cyl(.03, .03, .12, t(.3), 14), -.28, y + .52, z);
    return k.pack(group(base(k, 1.8, 1.0), at(group(shell, mirror, axis, source, beam, drum, toner, heat, paper), -.16, 0, 0)));
  },
};
