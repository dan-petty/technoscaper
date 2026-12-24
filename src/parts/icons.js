// Small models for the diagram: each is (k) => Object3D on a 1 x 1 footprint, up to 1.2 high, standing on y = 0.
// They face +z and +x, the two sides that the isometric camera sees. The one part in KIND.signal is the live part.
const HALF = Math.PI / 2;
/** A standing plate on the xy plane from an outline, moved to x, y, z (z is its middle). */
const plate = (k, pts, d, h, x = 0, y = 0, z = 0, holes) => k.at(k.extrude(pts, d, h, holes), x, y, z);
const rect = (w, h, x = 0, y = 0) => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];
const arc = (r, a, b, n = 24, x = 0, y = 0) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [x + Math.cos(t) * r, y + Math.sin(t) * r]; });
const round = (w, h, r, x = 0, y = 0) => [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].flatMap(([sx, sy, q]) => arc(r, q * HALF, (q + 1) * HALF, 6, x + sx * (w / 2 - r), y + sy * (h / 2 - r)));
/** Cylinder with its axis along z. */
const drum = (k, r1, r2, d, h, x, y, z, seg) => { const m = k.cyl(r1, r2, d, h, seg); m.geometry.rotateX(HALF); return k.at(m, x, y, z); };
const lying = (k, r, len, h, x, y, z) => { const m = k.cyl(r, r, len, h, 24); m.geometry.rotateZ(-HALF); return k.at(m, x, y, z); }; // along +x from x
const signal = k => ({ kind: k.KIND.signal, tone: .5 });

export const icons = {
  server(k) {
    const { group, at, box, many, weld } = k, unit = (y, out = 0, live) => group(
      at(box(.54, .125, .5, { tone: .92 }), 0, y, .1 + out), at(weld(group(...[0, 1, 2].map(i => at(box(.2, .014, .01), 0, .03 + i * .03, 0)))), -.11, y + .005, .352 + out),
      at(box(.06, .06, .02, live ? signal(k) : { tone: .15 }), .18, y + .035, .355 + out));
    return group(at(box(.66, .05, .74, { tone: .3 }), 0, 0, 0), at(box(.05, 1, .7, { tone: .75 }), -.305, .05, 0), at(box(.05, 1, .7, { tone: .75 }), .305, .05, 0), at(box(.56, 1, .04, { tone: .5 }), 0, .05, -.33), at(box(.66, .05, .7, { tone: .85 }), 0, 1.05, 0),
      [.1, .255, .41, .72, .875].map(y => unit(y)), unit(.565, .26, true), many(box(.012, .02, .42), [.2, .3, .4, .5, .6, .7, .8, .9].map(y => [.334, y, 0]), { tone: .2, eachId: false }));
  },
  database(k) {
    const { group, at, cyl, washer, revolve, many } = k, R = .42, whole = y => group(at(cyl(R, R, .25, { tone: .85 }), 0, y, 0), at(washer(R + .02, R - .02, .035, { tone: .5 }), 0, y + .205, 0), at(cyl(.3, .3, .06, { tone: .1 }), 0, y + .25, 0));
    const top = revolve([[0, 0], [R, 0], [R, .3], [R - .055, .3], [R - .055, .045], [0, .045]], { open: HALF * 1.15 }, { tone: .85 });
    return group(whole(0), whole(.31), at(top, 0, .62, 0), at(cyl(.05, .05, .25, { tone: .4 }), 0, .66, 0), many(washer(.33, .06, .022), [.69, .76, .83].map(y => [0, y, 0]), { tone: .97 }), at(cyl(.085, .085, .03, signal(k)), 0, .9, 0));
  },
  queue(k) {
    const { group, at, box, many, extrude } = k, belt = r => [...arc(r, -HALF, HALF, 12, .4, 0), ...arc(r, HALF, HALF * 3, 12, -.4, 0)];
    const rail = z => at(extrude(belt(.1), .035, { tone: .9 }, [belt(.066)]), 0, .3, z), roll = drum(k, .062, .062, .42, {}, 0, 0, 0, 16).geometry.translate(0, 0, -.21);
    return group([-.32, .32].flatMap(x => [-.2, .2].map(z => at(box(.05, .24, .05, { tone: .5 }), x, 0, z))), at(box(.7, .03, .03, { tone: .6 }), 0, .1, .2), rail(-.25), rail(.25), many(roll, [-.4, -.24, -.08, .08, .24, .4].map(x => [x, .3, 0]), { tone: .35 }),
      at(box(.92, .012, .4, { tone: .6 }), 0, .372, 0), [-.32, 0, .32].map((x, i) => group(at(box(.23, .23, .27, i === 2 ? signal(k) : { tone: .95 }), x, .385, 0), at(box(.05, .234, .274, { tone: .4 }), x, .385, 0))));
  },
  cache(k) {
    const { group, at, box, many, extrude } = k, pcb = [[-.43, 0], [-.05, 0], [-.05, .04], [.02, .04], [.02, 0], [.43, 0], [.43, .16], [.39, .16], [.39, .24], [.43, .24], [.43, .46], [-.43, .46], [-.43, .24], [-.39, .24], [-.39, .16], [-.43, .16]];
    const stick = (z, y, live) => group(at(box(.96, .1, .13, { tone: .3 }), 0, .1, z), [-.46, .46].map(x => at(box(.05, .24, .09, { tone: .8 }), x, .12, z)), at(extrude(pcb, .035, { tone: .8 }), 0, y, z), many(box(.13, .22, .03), [-.32, -.14, .14, .32].map(x => [x, y + .2, z + .03]), { tone: .12 }), live && at(box(.13, .22, .036, signal(k)), -.14, y + .2, z + .03));
    return group(at(box(.98, .1, .86, { tone: .9 }), 0, 0, 0), stick(-.27, .16), stick(0, .36, true), stick(.27, .16));
  },
  browser(k) {
    const { group, at, box, many, extrude, turn } = k, line = (w, x, y) => at(box(w, .03, .012, { tone: .95 }), x + w / 2, y, .062);
    const pane = group(at(extrude(round(.96, .82, .05, 0, .41), .08, { tone: .92 }), 0, 0, 0), at(box(.88, .58, .02, { kind: k.KIND.screen, tone: .2 }), 0, .05, .04), at(box(.96, .012, .02, { tone: .1 }), 0, .67, .036),
      many(drum(k, .032, .032, .02, {}, 0, 0, 0, 16), [-.41, -.32, -.23].map(x => [x, .74, .04]), { tone: .25 }), at(box(.52, .06, .02, { tone: .6 }), .16, .71, .04), at(box(.26, .2, .02, signal(k)), -.24, .34, .055), line(.34, -.02, .5), line(.38, -.02, .43), line(.28, -.02, .36), line(.72, -.36, .24), line(.76, -.36, .17), line(.5, -.36, .1));
    return group(at(box(.6, .05, .42, { tone: .55 }), 0, 0, 0), at(box(.3, .1, .1, { tone: .4 }), 0, .05, -.02), at(turn(pane, -.13, 0, 0), 0, .13, .06));
  },
  phone(k) {
    const { group, at, box, many, extrude, cyl, turn } = k, body = group(at(extrude(round(.4, .84, .08, 0, .42), .17, { tone: .9 }), 0, 0, 0), at(extrude(round(.32, .3, .04, 0, .6), .02, { tone: .5 }), 0, 0, .09), at(box(.25, .17, .02, { kind: k.KIND.screen, tone: .2 }), 0, .52, .095), at(box(.12, .02, .02, { tone: .1 }), 0, .785, .085),
      many(box(.075, .045, .03), [0, 1, 2, 3].flatMap(r => [-1, 0, 1].map(c => [c * .105, .07 + r * .08, .09])), { tone: .3 }), at(box(.14, .035, .035, signal(k)), 0, .395, .09), at(cyl(.038, .032, .05, { tone: .4 }, 16), -.13, .84, 0), at(cyl(.026, .026, .27, { tone: .85 }, 16), -.13, .88, 0));
    return group(at(box(.5, .07, .44, { tone: .55 }), 0, 0, 0), at(box(.42, .16, .06, { tone: .75 }), 0, .05, -.15), at(turn(body, -.16, 0, 0), 0, .06, .06));
  },
  computer(k) {
    const { group, at, box, many, extrude, turn } = k, tail = turn(at(extrude([[-.05, .02], [.42, .1], [.42, .46], [-.05, .56]], .5, { tone: .7 }), 0, 0, 0), 0, HALF, 0);
    return group(at(box(.86, .17, .58, { tone: .85 }), 0, 0, -.18), at(box(.26, .03, .02, { tone: .1 }), .22, .09, .11), at(box(.26, .02, .01, { tone: .3 }), -.24, .1, .11), at(box(.3, .06, .3, { tone: .4 }), 0, .17, -.18),
      at(tail, 0, .23, -.12), at(extrude([...rect(.74, .62, 0, .31)], .14, { tone: .92 }, [round(.56, .44, .06, 0, .33)]), 0, .22, .02), at(box(.6, .5, .04, { kind: k.KIND.screen, tone: .15 }), 0, .29, .01), at(box(.05, .1, .02, signal(k)), .04, .56, .05), at(k.weld(group(at(turn(box(.12, .025, .01), 0, 0, -.6), -.1, .635, 0), at(turn(box(.12, .025, .01), 0, 0, .6), -.1, .585, 0)), { tone: 1 }), -.05, 0, .045),
      at(turn(group(box(.84, .045, .24, { tone: .9 }), many(box(.05, .02, .045), [0, 1, 2].flatMap(r => Array.from({ length: 11 }, (_, i) => [-.35 + i * .07, .045, -.07 + r * .065])), { tone: .55, eachId: false })), .06, 0, 0), 0, .01, .34));
  },
  user(k) {
    const { group, at, revolve, ball } = k;
    return group(revolve([[0, 0], [.34, 0], [.34, .07], [.3, .1], [.3, .14], [.24, .2], [.17, .34], [.125, .52], [.115, .66], [0, .66]], { crease: .75 }, { tone: .9 }), at(revolve([[0, 0], [.17, 0], [.21, .035], [.17, .07], [0, .07]], { crease: .95 }, { tone: .4 }), 0, .66, 0), at(ball(.2, { tone: .95 }), 0, .9, 0));
  },
  cloud(k) {
    const { group, at, cyl, box, extrude, weld } = k, y = .3, lobes = [[-.29, .15, .2], [-.05, .27, .3], [.24, .19, .24]]; // discs with a common flat base, in four sheets
    const sheet = (f, z, d, tone) => at(weld(group(lobes.map(([x, h, r]) => { const R = r * f, H = h * f, a = Math.asin(Math.min(1, H / R)); return at(extrude(arc(R, -a, Math.PI + a, 48), d, {}), x * f, H, 0); }), at(box(.56 * f, .2 * f, d), 0, 0, 0)), { tone }), 0, y, z);
    return group(at(box(.8, .05, .6, { tone: .55 }), 0, 0, 0), [-.22, .22].map(x => at(cyl(.03, .03, .26, { tone: .4 }, 14), x, .05, 0)), at(box(.98, .035, .62, { tone: .5 }), 0, y - .035, 0), sheet(1, -.18, .14, .8), sheet(.86, -.03, .14, .95), sheet(.68, .11, .12, .85), sheet(.48, .23, .1, 1), at(box(.1, .06, .02, signal(k)), .32, y + .06, -.1));
  },
  gear(k) {
    const { group, at, cyl, extrude, washer, T } = k, wheel = (n, r, tooth, th, hint, bore, holes) => {
      const p = []; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, s = Math.PI / n; for (const [f, q] of [[-.62, r - tooth], [-.34, r], [.34, r], [.62, r - tooth]]) p.push([Math.cos(a + f * s) * q, Math.sin(a + f * s) * q]); }
      const g = extrude(p, th, hint, [arc(bore, 0, 2 * Math.PI, 24).slice(0, -1), ...Array.from({ length: holes }, (_, i) => { const a = (i + .5) / holes * 2 * Math.PI; return arc(r * .17, 0, 2 * Math.PI, 16, Math.cos(a) * r * .52, Math.sin(a) * r * .52).slice(0, -1); })]); g.geometry.rotateX(-HALF).translate(0, th / 2, 0); return g; };
    const a = wheel(10, .38, .09, .17, { tone: .92 }, .07, 0), b = wheel(6, .235, .08, .17, { tone: .6 }, .05, 0); b.geometry.rotateY(.25);
    return group(k.slab(.98, .08, .98, .08, { tone: .75 }), at(cyl(.13, .13, .14, { tone: .4 }), -.1, .08, -.1), at(a, -.1, .22, -.1), at(washer(.13, .07, .06, { tone: .8 }), -.1, .37, -.1), at(cyl(.065, .065, .5, { tone: .3 }), -.1, .08, -.1), at(cyl(.08, .08, .14, { tone: .4 }), .265, .08, .265), at(b, .265, .22, .265), at(cyl(.05, .05, .36, signal(k)), .265, .08, .265));
  },
  chip(k) {
    const { group, at, box, many, cyl, slab } = k, legs = []; for (let s = 0; s < 4; s++) for (let i = 0; i < 4; i++) { const t = -.24 + i * .16, [x, z] = [[t, .4], [.4, t], [t, -.4], [-.4, t]][s]; legs.push([x, .1, z, s % 2 ? HALF : 0]); }
    const leg = k.weld(group(at(box(.075, .035, .12), 0, .1, 0), at(box(.075, .13, .035), 0, 0, .04))); // rotated copies: the foot sits under the shoulder
    return group(at(slab(.98, .06, .98, .05, { tone: .85 }), 0, 0, 0), many(leg, legs.map(([x, , z, r]) => [x, .06, z, r]), { tone: .95 }), at(box(.7, .2, .7, { tone: .25 }), 0, .12, 0), at(slab(.46, .06, .46, .04, { tone: .92 }), 0, .32, 0), at(slab(.2, .03, .2, .02, signal(k)), 0, .38, 0), at(cyl(.035, .035, .012, { tone: .95 }, 20), -.28, .32, .28));
  },
  gate(k) {
    const { group, at, box, extrude, turn } = k, r = .24, R = .4, spring = .5, D = .42, n = 7, ring = Array.from({ length: n }, (_, i) => { const a = Math.PI * i / n, b = Math.PI * (i + 1) / n, key = i === 3, o = key ? R + .06 : R; return at(extrude([...arc(r, a, b, 5), ...arc(o, b, a, 5)], key ? D + .08 : D, key ? signal(k) : { tone: i % 2 ? .95 : .7 }), 0, spring, 0); });
    const pier = s => [0, 1, 2].map(i => at(box(.2 + (i ? 0 : .06), .15, D + (i ? 0 : .06), { tone: i % 2 ? .7 : .92 }), s * .34, .05 + i * .15, 0)), spandrel = extrude([[-.46, 0], [-R, 0], ...arc(R, Math.PI, 0, 20), [.46, 0], [.46, .48], [-.46, .48]], D * .8, { tone: .55 });
    return turn(group(at(box(.98, .05, D + .16, { tone: .5 }), 0, 0, 0), pier(-1), pier(1), ring, at(spandrel, 0, spring, 0), at(box(1, .07, D + .08, { tone: .92 }), 0, spring + .48, 0)), 0, HALF, 0);
  },
  balancer(k) {
    const { group, at, cyl, tube, washer, ball } = k, pipe = z => k.tube([[.1, .3, z * .3], [.22, .3, z * .9], [.32, .3, z], [.5, .3, z]], .06, { tone: .9 }, 24, 16), flange = (x, z) => lying(k, .1, .05, { tone: .5 }, x, .3, z);
    return group(at(cyl(.24, .24, .06, { tone: .5 }), 0, 0, 0), at(cyl(.1, .1, .1, { tone: .4 }), 0, .05, 0), lying(k, .06, .4, { tone: .9 }, -.5, .3, 0), flange(-.5, 0), pipe(-.34), pipe(.34), lying(k, .06, .4, { tone: .9 }, .1, .3, 0), flange(.45, -.34), flange(.45, 0), flange(.45, .34),
      at(cyl(.21, .21, .28, { tone: .75 }), 0, .15, 0), at(washer(.24, .1, .05, { tone: .92 }), 0, .43, 0), at(cyl(.1, .06, .12, { tone: .6 }), 0, .48, 0), at(cyl(.03, .03, .2, { tone: .4 }), 0, .58, 0), at(k.ring(.17, .03, signal(k), 40), 0, .78, 0), at(k.weld(group([0, 1].map(i => k.turn(at(k.box(.32, .025, .03), 0, 0, 0), 0, i * HALF, 0))), { tone: .7 }), 0, .765, 0), at(ball(.045, { tone: .9 }, 16), 0, .79, 0));
  },
  wall(k) {
    const { group, at, box, many, turn } = k, H = .145, L = .3, D = .26, lite = [], dark = [];
    for (let r = 0; r < 7; r++) { const cuts = [[-.48, .48]].flatMap(([a, b]) => (r < 4 ? [[a, -.15], [.15, b]] : [[a, b]])); for (const [a, b] of cuts) for (let x = -.48 - (r % 2 ? L / 2 : 0), i = 0; x < b; x += L, i++) { const u = Math.max(a, x), v = Math.min(b, x + L); if (v - u > .03) (((i * 7 + r * 3) % 5 === 0) ? dark : lite).push([(u + v) / 2, .05 + r * H, 0, 0, v - u, H, D]); } }
    return turn(group(at(box(1, .05, .42, { tone: .5 }), 0, 0, 0), many(box(1, 1, 1), lite, { tone: .92 }), many(box(1, 1, 1), dark, { tone: .45 }), at(box(.44, .07, D + .07, { tone: .3 }), 0, .05 + 4 * H - .035, 0), at(box(.28, .03, D + .1, signal(k)), 0, .05, 0)), 0, HALF, 0);
  },
  lock(k) {
    const { group, at, extrude, cyl, mesh, T, box } = k, hoop = mesh(k.mergeGeometries([new T.TorusGeometry(.2, .062, 14, 40, Math.PI).toNonIndexed(), ...[-.2, .2].map(x => new T.CylinderGeometry(.062, .062, .2, 28).translate(x, -.1, 0).toNonIndexed())]), { tone: .95 });
    return group(at(box(.86, .05, .5, { tone: .5 }), 0, 0, 0), at(hoop, 0, .82, 0), at(extrude(round(.7, .56, .07, 0, .28), .3, { tone: .85 }), 0, .05, 0), at(extrude(round(.58, .44, .04, 0, .28), .02, { tone: .6 }), 0, .05, .16), drum(k, .085, .085, .02, { tone: .05 }, 0, .38, .165, 28), plate(k, [[-.035, 0], [.035, 0], [.06, -.18], [-.06, -.18]], .02, { tone: .05 }, 0, .37, .175), at(k.many(cyl(.03, .03, .02, {}, 12), [[-.25, .61, .1], [.25, .61, .1]]), 0, 0, 0));
  },
  key(k) {
    const { group, at, cyl, extrude, washer, revolve } = k, blade = [...arc(.23, -HALF + .2, HALF * 3 - .2, 40, 0, .86), [-.055, .16], [0, .1], [.055, .16], [.055, .22], [.16, .22], [.16, .28], [.1, .28], [.1, .34], [.18, .34], [.18, .41], [.055, .41]];
    return group(k.slab(.9, .06, .9, .06, { tone: .75 }), at(revolve([[.09, 0], [.34, 0], [.34, .3], [.09, .3]], { open: HALF * 1.05 }, { tone: .6 }), 0, .06, 0), at(washer(.38, .345, .05, { tone: .92 }), 0, .06, 0), at(cyl(.15, .15, .03, signal(k)), 0, .06, 0), at(extrude(blade, .075, { tone: .95 }, [arc(.12, 0, Math.PI * 2, 28, 0, .92).slice(0, -1)]), 0, .02, 0));
  },
  document(k) {
    const { group, at, box, extrude, turn } = k, w = .33, h = .92, f = .2, page = [[-w, 0], [w, 0], [w, h - f], [w - f, h], [-w, h]], line = (len, y, live) => at(box(len, .036, .014, live ? signal(k) : { tone: .15 }), -.25 + len / 2, y, .02);
    const front = group(extrude(page, .03, { tone: 1 }), plate(k, [[w - f, h - f], [w, h - f], [w - f, h]], .02, { tone: .5 }, 0, 0, .024), line(.26, .76, true), line(.5, .6), line(.44, .51), line(.5, .42), line(.36, .33), line(.5, .2), line(.3, .11));
    return group(at(box(.86, .08, .5, { tone: .55 }), 0, 0, 0), at(turn(extrude(page, .03, { tone: .75 }), -.12, 0, 0), .1, .07, -.12), at(turn(extrude(page, .03, { tone: .88 }), -.12, 0, 0), .04, .07, -.01), at(turn(front, -.12, 0, 0), -.03, .07, .11));
  },
  decision(k) {
    const { group, at, extrude, cyl, turn } = k, dia = r => [[0, -r], [r, 0], [0, r], [-r, 0]], y = .7; // turned to the camera: seen along an axis a diamond looks like a box
    return group(at(cyl(.3, .3, .06, { tone: .55 }), 0, 0, 0), at(cyl(.2, .14, .06, { tone: .9 }), 0, .06, 0), at(cyl(.05, .05, .14, { tone: .4 }, 20), 0, .1, 0), turn(group(at(extrude(dia(.5), .16, { tone: .92 }, [dia(.36)]), 0, y, 0), at(extrude(dia(.36), .05, { tone: .35 }), 0, y, -.04), [-1, 1].map(s => lying(k, .055, .1, { tone: .5 }, s > 0 ? .46 : -.56, y, 0)),
      at(turn(extrude([[-.045, -.2], [.045, -.2], [.045, .05], [.12, .05], [0, .22], [-.12, .05], [-.045, .05]], .05, signal(k)), 0, 0, -HALF / 1.7), 0, y, .03), drum(k, .05, .05, .06, { tone: .95 }, 0, y, .05, 20)), 0, Math.PI / 4, 0));
  },
  globe(k) {
    const { group, at, ball, ring, cyl, turn, mesh, T } = k, R = .34, sphere = group(ball(R, { tone: .92 }, 48), [-.5, 0, .5].map(a => at(ring(R * Math.cos(a) + .002, .011, { tone: .25 }, 48), 0, R * Math.sin(a), 0)), [0, 1, 2, 3].map(i => { const m = mesh(new T.TorusGeometry(R + .002, .011, 8, 64), { tone: .25 }); m.rotation.y = i * Math.PI / 4; return m; }));
    const orbit = group(ring(.49, .016, { tone: .6 }, 80), at(ball(.06, signal(k), 20), .49 * Math.sin(.9), 0, .49 * Math.cos(.9)));
    return group(at(cyl(.24, .2, .06, { tone: .5 }), 0, 0, 0), at(cyl(.045, .045, .3, { tone: .7 }), 0, .05, 0), at(turn(sphere, 0, 0, -.41), 0, .66, 0), at(turn(orbit, -.22, 0, .3), 0, .66, 0));
  },
  model(k) {
    const { group, at, many, bar, weld, slab, ball } = k, L = [[.17, 3, .34], [.58, 2, .34], [.99, 1, 0]], P = L.map(([y, n, s]) => Array.from({ length: n * n }, (_, i) => [(i % n - (n - 1) / 2) * s, y, (Math.floor(i / n) - (n - 1) / 2) * s])), rods = [];
    for (let l = 1; l < 3; l++) for (const p of P[l]) for (const q of P[l - 1]) if (Math.abs(p[0] - q[0]) < .2 && Math.abs(p[2] - q[2]) < .2) rods.push(bar(p, q, .013));
    return group(slab(.98, .06, .98, .06, { tone: .7 }), weld(group(rods), { tone: .3 }), many(ball(.085, {}, 24), P[0], { tone: .9 }), many(ball(.1, {}, 24), P[1], { tone: .55 }), at(ball(.125, signal(k), 28), ...P[2][0]));
  },
  robot(k) {
    const { group, at, box, cyl, ball, extrude, bar } = k, limb = { tone: .55 };
    return group(at(box(.62, .06, .5, { tone: .5 }), 0, 0, 0), [-1, 1].map(s => group(at(box(.17, .07, .26, { tone: .85 }), s * .13, .06, .03), at(cyl(.05, .05, .12, limb, 20), s * .13, .12, 0), bar([s * .26, .6, 0], [s * .36, .42, .04], .042, limb, 14), bar([s * .36, .42, .04], [s * .33, .33, .2], .042, limb, 14), at(ball(.066, { tone: .9 }, 20), s * .33, .32, .21), at(ball(.075, { tone: .8 }, 20), s * .26, .6, 0), lying(k, .06, .05, { tone: .5 }, s * .2 - .025, .87, 0))),
      at(extrude(round(.46, .42, .06, 0, .21), .3, { tone: .92 }), 0, .23, 0), at(box(.26, .17, .02, { tone: .5 }), 0, .4, .15), drum(k, .04, .04, .02, { tone: .95 }, -.055, .5, .16, 20), at(box(.05, .1, .02, { tone: .15 }), .06, .435, .16), at(cyl(.07, .07, .08, limb, 24), 0, .64, 0),
      at(extrude(round(.38, .27, .05, 0, .135), .28, { tone: .95 }), 0, .71, 0), at(box(.3, .13, .02, { tone: .1 }), 0, .79, .14), [-1, 1].map(s => drum(k, .042, .042, .03, signal(k), s * .075, .855, .145, 20)), at(cyl(.014, .014, .13, limb, 10), 0, .98, 0), at(ball(.042, signal(k), 18), 0, 1.13, 0));
  },
  bank(k) {
    const { group, at, box, cyl, extrude, many } = k, xs = [-.33, -.11, .11, .33];
    return group(at(box(.98, .07, .86, { tone: .85 }), 0, 0, 0), at(box(.9, .07, .78, { tone: .95 }), 0, .07, 0), at(box(.6, .5, .4, { tone: .4 }), 0, .14, -.08), at(box(.15, .32, .02, { tone: .1 }), 0, .14, .125), many(cyl(.055, .045, .42, {}, 20), xs.flatMap(x => [[x, .18, .27], [x, .18, -.27]]).concat([[.33, .18, 0], [-.33, .18, 0]]), { tone: .95 }), many(box(.14, .04, .14), xs.flatMap(x => [[x, .14, .27], [x, .6, .27]]).concat([[.33, .14, 0], [.33, .6, 0], [.33, .14, -.27], [.33, .6, -.27]]), { tone: .7 }),
      at(box(.86, .08, .74, { tone: .9 }), 0, .64, 0), at(extrude([[-.46, 0], [.46, 0], [0, .26]], .78, { tone: .85 }), 0, .72, 0), at(extrude([[-.32, .035], [.32, .035], [0, .21]], .02, { tone: .4 }), 0, .72, .39), drum(k, .055, .055, .03, signal(k), 0, .8, .395, 24));
  },
  lens(k) {
    const { group, at, box, cyl, ring, turn } = k, tone = .3, R = .25, glass = group(ring(R, .035, { tone: .9 }, 56), at(cyl(R - .02, R - .02, .02, { kind: k.KIND.glass, tone: .95 }), 0, -.01, 0), at(cyl(.03, .03, .1, { tone: .4 }, 16), 0, 0, 0)); // the lens lies flat here, then tilts
    glass.children[2].geometry.rotateX(HALF).translate(0, 0, R + .03); glass.add(drum(k, .05, .058, .34, { tone: .55 }, 0, 0, R + .12, 20));
    return group(at(box(.98, .05, .9, { tone: .55 }), 0, 0, 0), at(box(.4, .05, .78, { tone: 1 }), -.215, .05, 0), at(box(.4, .05, .78, { tone: 1 }), .215, .05, 0), [-1, 1].flatMap(s => [-.27, -.15, -.03, .09, .21].map((z, i) => at(box(i === 3 && s < 0 ? .16 : .29, .012, .04, i === 1 && s < 0 ? signal(k) : { tone }), s * .215 - (i === 3 && s < 0 ? .065 : 0), .1, z))), at(turn(turn(glass, .62, 0, 0), 0, .65, 0), -.02, .46, -.06));
  },
  bucket(k) {
    const { group, at, revolve, box, ring, mesh, T, turn } = k, handle = mesh(new T.TorusGeometry(.4, .02, 10, 40, Math.PI), { tone: .4 });
    return group(revolve([[0, 0], [.27, 0], [.38, .62], [.34, .62], [.235, .04], [0, .04]], {}, { tone: .88 }), at(ring(.385, .026, { tone: .6 }), 0, .62, 0), at(ring(.327, .014, { tone: .4 }), 0, .3, 0), at(turn(box(.24, .24, .24, { tone: .95 }), .2, .5, .15), -.1, .48, -.08), at(turn(box(.2, .2, .2, { tone: .5 }), -.25, .2, .3), .15, .5, -.06), at(turn(box(.17, .17, .17, signal(k)), .3, .9, 0), .0, .52, .17), at(turn(handle, -.55, 0, 0), 0, .62, 0));
  },
  clock(k) {
    const { group, at, many, box, turn, ball, revolve, cyl, bar } = k, y = .5, hand = (len, a, w, h) => at(turn(at(box(w, len, .025, h), 0, -.03, 0), 0, 0, a), 0, y, .155), ticks = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return at(turn(at(box(.026, i % 3 ? .04 : .08, .02), 0, .28 - (i % 3 ? 0 : .04), 0), 0, 0, a), 0, 0, 0); });
    const bell = s => at(turn(revolve([[0, .13], [.09, .11], [.145, .04], [.15, 0], [.12, 0], [0, .08]].reverse(), { crease: .3 }, { tone: .7 }, 32), 0, 0, -s * .62), s * .24, y + .36, 0);
    return group([-1, 1].map(s => bar([s * .2, y - .3, 0], [s * .34, 0, 0], .035, { tone: .4 }, 12)), drum(k, .4, .4, .24, { tone: .65 }, 0, y, -.13, 56), drum(k, .345, .345, .02, { tone: 1 }, 0, y, .105, 56), at(k.weld(group(ticks), { tone: .1 }), 0, y, .125), hand(.2, .9, .045, { tone: .1 }), hand(.29, -.7, .03, signal(k)), drum(k, .035, .035, .06, { tone: .2 }, 0, y, .13, 20), bell(-1), bell(1), at(cyl(.02, .02, .14, { tone: .4 }, 10), 0, y + .39, 0), at(ball(.05, { tone: .9 }, 18), 0, y + .55, 0));
  },
  mail(k) {
    const { group, at, box, extrude, turn } = k, W = .46, H = .62, env = group(extrude(rect(W * 2, H, 0, H / 2), .07, { tone: 1 }), plate(k, [[-W, H], [0, H * .36], [W, H], [W - .07, H], [0, H * .36 + .075], [-W + .07, H]], .02, { tone: .2 }, 0, 0, .04), at(box(.16, .16, .03, signal(k)), .32, .06, .04), at(box(.3, .03, .015, { tone: .3 }), -.24, .16, .04), at(box(.22, .03, .015, { tone: .3 }), -.28, .09, .04));
    return group(at(box(.98, .1, .46, { tone: .55 }), 0, 0, 0), at(turn(extrude(rect(W * 2, H, 0, H / 2), .05, { tone: .75 }), -.2, 0, 0), .03, .16, -.17), at(turn(extrude(rect(W * 2, H, 0, H / 2), .05, { tone: .88 }), -.2, 0, 0), .015, .12, -.05), at(turn(env, -.2, 0, 0), 0, .08, .1));
  },
  signpost(k) {
    const { group, at, cyl, ball, extrude, turn } = k, sign = (len, back, h) => extrude([[-back, -.085], [len - .11, -.085], [len, 0], [len - .11, .085], [-back, .085]], .05, h), on = (o, y, a) => at(turn(at(o, 0, 0, .045), 0, a, 0), 0, y, 0);
    return group(at(cyl(.22, .16, .08, { tone: .5 }), 0, 0, 0), at(cyl(.04, .04, 1.08, { tone: .75 }, 20), 0, .06, 0), on(sign(.48, .16, { tone: .95 }), .94, 0), on(sign(.46, .14, signal(k)), .71, -HALF), on(sign(.44, .16, { tone: .8 }), .48, Math.PI), at(ball(.06, { tone: .4 }, 20), 0, 1.15, 0));
  },
  plug(k) {
    const { group, at, box, many, extrude } = k, y = .42, grip = [[-.02, -.2], [-.02, .2], [-.16, .2], [-.26, .1], [-.26, -.1], [-.16, -.2]];
    return group(at(box(.98, .06, .5, { tone: .6 }), 0, 0, 0), at(box(.1, .3, .16, { tone: .4 }), -.26, .05, 0), at(box(.1, .3, .16, { tone: .4 }), .3, .05, 0), at(extrude(grip, .34, { tone: .9 }), -.12, y, 0), at(many(lying(k, .035, .17, {}, 0, 0, 0), [[-.14, y, -.09], [-.14, y, .09]], { tone: .35 }), 0, 0, 0), lying(k, .055, .14, { tone: .3 }, -.5, y, 0), lying(k, .08, .05, { tone: .6 }, -.42, y, 0),
      at(extrude(rect(.24, .44), .4, { tone: .75 }), .26, y, 0), at(extrude(rect(.05, .5), .46, { tone: .95 }), .14, y, 0), lying(k, .055, .14, { tone: .3 }, .37, y, 0), at(box(.07, .05, .1, signal(k)), .27, y + .22, 0));
  },
  gauge(k) {
    const { group, at, box, extrude, turn } = k, y = .2, c = arc(.44, 0, Math.PI, 40, 0, y), tick = (a, l) => turn(at(box(.024, l, .015), 0, .38 - l, 0), 0, 0, a), needle = extrude([[-.025, -.05], [.025, -.05], [.008, .33], [-.008, .33]], .03, signal(k));
    return group(at(box(.98, .07, .5, { tone: .5 }), 0, 0, 0), at(extrude([[.44, .06], ...c, [-.44, .06]], .34, { tone: .65 }), 0, 0, 0), at(extrude([...arc(.38, 0, Math.PI, 40, 0, y), [-.38, y - .06], [.38, y - .06]], .02, { tone: 1 }), 0, 0, .175), at(k.weld(group([-2, -1, 0, 1, 2].map(i => tick(i * .7, .1)), [-1.5, -.5, .5, 1.5].map(i => tick(i * .7, .05))), { tone: .1 }), 0, y, .18), at(turn(needle, 0, 0, -.55), 0, y, .21), drum(k, .06, .06, .05, { tone: .2 }, 0, y, .18, 24));
  },
  wrench(k) {
    const { group, at, extrude, cyl, box, turn } = k, a = .62, o = [...arc(.23, -HALF + .3, HALF - a, 14, 0, .84), [.09, .8], [-.09, .8], ...arc(.23, HALF + a, HALF * 3 - .3, 14, 0, .84), [-.075, .52], [-.075, .3], ...arc(.17, Math.PI * .7, Math.PI * 2.3, 24, 0, .19), [.075, .3], [.075, .52]];
    return group(at(box(.8, .06, .8, { tone: .7 }), 0, 0, 0), at(turn(extrude(o, .1, { tone: .95 }, [arc(.085, 0, Math.PI * 2, 6, 0, .19).slice(0, -1)]), 0, 0, -.32), -.1, .1, .02), at(box(.16, .26, .3, { tone: .5 }), -.12, .06, -.14), at(cyl(.17, .17, .1, { tone: .8 }, 6), .24, .06, .22), at(cyl(.08, .08, .26, signal(k), 24), .24, .06, .22));
  },
  flag(k) {
    const { group, at, cyl, ball, extrude } = k, n = 12, wave = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [t * .5, .035 * Math.sin(t * 6.3)]; }), cloth = extrude([...wave.map(([x, z]) => [x, z + .012]), ...wave.reverse().map(([x, z]) => [x, z - .012])], .34, signal(k)); cloth.geometry.rotateX(-HALF);
    return group(at(cyl(.3, .3, .06, { tone: .55 }), 0, 0, 0), at(cyl(.2, .2, .06, { tone: .9 }), 0, .06, 0), at(cyl(.028, .028, 1, { tone: .9 }, 16), 0, .1, 0), at(cloth, .02, .9, 0), at(ball(.05, { tone: .5 }, 18), 0, 1.13, 0));
  },
  card(k) {
    const { group, at, box, extrude, many, turn } = k, side = [[-.44, 0], [.4, 0], [.4, .16], [-.02, .3], [-.44, .3]]; // seen from the side, front to the right
    return group(at(turn(extrude(side, .6, { tone: .85 }), 0, -HALF, 0), 0, 0, 0), at(box(.42, .02, .26, { kind: k.KIND.screen, tone: .2 }), 0, .295, -.14), at(turn(many(box(.1, .03, .055), [0, 1, 2, 3].flatMap(r => [-1, 0, 1].map(c => [c * .15, 0, r * .085])), { tone: .45 }), .32, 0, 0), 0, .288, .065),
      at(extrude(round(.84, .52, .05, 0, .26), .03, { tone: 1 }), 0, .46, -.36), at(box(.84, .09, .034, { tone: .15 }), 0, .82, -.36), at(box(.13, .1, .04, signal(k)), -.26, .62, -.36), at(box(.68, .2, .1, { tone: .55 }), 0, .28, -.36));
  },
  crate(k) {
    const { group, at, box, turn } = k, S = .8, H = .74, y = .05, b = { tone: .95 }, face = tilt => group([-1, 1].map(s => at(box(.09, H, .05, b), s * (S / 2 - .045), y, S / 2)), at(box(S - .18, .09, .05, b), 0, y, S / 2), at(box(S - .18, .09, .05, b), 0, y + H - .09, S / 2), at(turn(at(box(.075, .86, .035, { tone: .8 }), 0, -.43, 0), 0, 0, tilt), 0, y + H / 2, S / 2));
    return group(at(box(.2, .05, .8, { tone: .4 }), -.26, 0, 0), at(box(.2, .05, .8, { tone: .4 }), .26, 0, 0), at(box(S, H, S, { tone: .5 }), 0, y, 0), face(.86), turn(face(-.86), 0, HALF, 0), turn(face(.86), 0, Math.PI, 0), turn(face(-.86), 0, -HALF, 0), at(box(S + .05, .05, S + .05, { tone: .9 }), 0, y + H, 0), at(box(.3, .012, .2, signal(k)), .12, y + H + .05, .14));
  },
  mast(k) {
    const { group, at, box, lattice, cyl, ring, turn, dish, ball } = k, pan = a => at(turn(at(box(.09, .28, .04, { tone: .95 }), 0, 0, .1), 0, a, 0), 0, .8, 0);
    const plate = turn(dish(.17, .06, .02, { tone: .95 }, 32), HALF, 0, 0);
    return group(at(box(.86, .06, .86, { tone: .75 }), 0, 0, 0), [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => at(box(.14, .06, .14, { tone: .45 }), x * .22, .06, z * .22)), at(lattice(.44, .13, .98, 5, .018, { tone: .5 }), 0, .1, 0), [0, 1, 2].map(i => pan(Math.PI / 4 + i * Math.PI * 2 / 3)), at(box(.18, .03, .18, { tone: .8 }), 0, 1.06, 0), at(turn(plate, 0, .2, 0), .02, .52, .15), at(cyl(.014, .014, .12, { tone: .4 }, 10), 0, 1.08, 0), at(ball(.035, signal(k), 16), 0, 1.2, 0), at(box(.24, .22, .18, { tone: .9 }), .28, .06, -.02));
  },
  satellite(k) {
    const { group, at, box, cyl, turn, many, dish, bar, ball } = k, wing = s => group(at(box(.3, .02, .26, { tone: .2 }), s * .34, 0, 0), many(box(.012, .026, .26), [-.075, 0, .075].map(x => [s * .34 + x, -.003, 0]), { tone: .9 }), at(box(.3, .026, .012, { tone: .9 }), s * .34, -.003, 0));
    const craft = group(at(box(.26, .32, .26, { tone: .92 }), 0, -.16, 0), at(box(.2, .22, .02, { tone: .5 }), 0, -.11, .13), at(box(.07, .07, .02, signal(k)), .05, .02, .145), turn(group(wing(-1), wing(1)), .7, 0, 0), bar([-.2, 0, 0], [.2, 0, 0], .02, { tone: .5 }, 10), at(turn(dish(.17, .06, .02, { tone: .97 }, 36), Math.PI, 0, 0), 0, -.18, 0), at(cyl(.012, .012, .12, { tone: .4 }, 8), 0, -.36, 0), at(ball(.03, { tone: .4 }, 14), 0, -.37, 0));
    return group(at(cyl(.24, .24, .05, { tone: .55 }), 0, 0, 0), at(cyl(.3, .3, .02, { tone: .9 }), 0, .05, 0), at(cyl(.02, .02, .52, { tone: .6 }, 12), 0, .06, -.09), at(turn(turn(craft, 0, 0, .16), 0, .25, 0), 0, .82, 0));
  },
  /** A plain meeting point of lines. */
  junction(k) { return k.group(k.cyl(.2, .2, .08, { tone: .5 }), k.at(k.cyl(.12, .12, .1, { tone: .95 }), 0, .08, 0)); },
};
export const names = { server: 'server', database: 'database', queue: 'queue', cache: 'memory module', browser: 'browser window', phone: 'mobile phone', computer: 'computer', user: 'person', cloud: 'cloud', gear: 'gear for a task', chip: 'chip for a service', gate: 'gateway', balancer: 'manifold that splits a flow', wall: 'firewall', lock: 'padlock', key: 'key', document: 'document', decision: 'decision', globe: 'internet', model: 'AI model', bucket: 'storage bucket', clock: 'clock', mail: 'message', signpost: 'signpost for a lookup', plug: 'connection', gauge: 'gauge', wrench: 'tool', flag: 'start or end', card: 'payment terminal', crate: 'crate', robot: 'robot', bank: 'bank building', lens: 'magnifying glass', mast: 'radio mast', satellite: 'satellite', junction: 'junction' };
