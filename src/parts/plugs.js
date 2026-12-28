// Network cables with their plugs, for the page 'Network cables'. All have one scale in thickness: MM units for a millimeter. Lengths are shortened.
// A cable lies along x. The tips of its wires are at x = 0, and the plug looks to -x.
export const MM = .065;
const H = Math.PI / 2, STRIP = .95, SLEEVE = 1.05; // lengths of the opened piece and of the closed piece
const JACKET = [[/yellow/i, .82], [/black/i, .14], [/aqua/i, .6], [/blue/i, .36]], shade = name => JACKET.find(([r]) => r.test(name))?.[1] ?? .45;
const tone = (name, last) => (last ? shade(name) : /copper wire|strands|core/i.test(name) ? .25 : /foil|braid/i.test(name) ? .55 : /jacket|sheath/i.test(name) ? .7 : .96);
/** Radius of each layer. A layer without a published size lies between its neighbors. */
export function radii(layers) { const r = layers.map(l => (l.mm == null ? null : l.mm * MM / 2)); return r.map((v, i) => { if (v != null) return v; const a = r.slice(0, i).findLast(x => x != null) ?? 0, b = r.slice(i).find(x => x != null), n = r.slice(i).findIndex(x => x != null); return a + (b - a) * (a ? .5 : 1 / (n + 1)); }); }
/** The names of all plugs. */
export const ENDS = ['tap-n', 'bnc', 'rj45', 'rj45-shielded', 'spe', 'osfp', 'lc', 'mpo', 'rj11', 'sc', 'sfp', 'dsub', 'usbc', 'sata'];
export function plugs(k) {
  const { T, at, group, turn, cyl, box, slab, bar, tube, many, weld } = k, lie = (r, l, hint, x = 0, y = 0, z = 0, r2 = r, seg = 32) => { const m = cyl(r, r2, l, hint, seg); m.geometry.rotateZ(H); return at(m, x, y, z); }; // from x to x - l
  const block = (l, h, w, hint, x = 0, y = 0, z = 0) => at(box(l, h, w, hint), x - l / 2, y - h / 2, z); // from x to x - l, its middle at y and z
  const rj45 = (metal) => group(block(1.4, .5, .76, { tone: metal ? .55 : .97 }), block(.35, .34, .5, { tone: metal ? .3 : .75 }, .3), many(box(.42, .03, .045, {}), Array.from({ length: 8 }, (_, i) => [-1.17, .245, (i - 3.5) * .084]), { tone: .3, accent: 1 }), at(turn(box(.8, .035, .22, { tone: metal ? .7 : .9 }), 0, 0, .3), -.98, -.42, 0));
  const module = () => group(block(2.3, .62, 1.47, { tone: .72 }, 0, -.1), many(box(1.75, .22, .06, {}), Array.from({ length: 9 }, (_, i) => [-1.2, .2, (i - 4) * .165]), { tone: .5 }), block(.3, .05, 1.2, { tone: .3 }, -2.3, -.1), many(box(.24, .02, .05, {}), Array.from({ length: 12 }, (_, i) => [-2.44, -.07, (i - 5.5) * .1]), { tone: .9, accent: 1 }));
  const tab = () => group(block(.85, .05, .16, { tone: .12 }, .85, -.42, .62), block(.85, .05, .16, { tone: .12 }, .85, -.42, -.62), block(.16, .05, 1.4, { tone: .12 }, .9, -.42)); // the loop that pulls a module out
  const lc = z => group(block(.85, .29, .29, { tone: .9 }, 0, 0, z), lie(.04, .2, { tone: 1 }, -.85, 0, z), block(.4, .2, .2, { tone: .3 }, .36, 0, z), at(turn(box(.6, .03, .15, { tone: .8 }), 0, 0, -.25), -.4, .17, z));
  const screw = (r, l, x, t = .6) => group(lie(r, l, { tone: t }, x, 0, 0, r, 6), lie(r * .82, l + .16, { tone: t - .2 }, x + .08));
  const PLUG = {
    'tap-n': side => (side > 0 ? group(screw(.52, .7, 0), screw(.42, .5, -.75, .8)) : group(block(1.15, .52, 1.2, { tone: .2 }, -.1, -.3), block(1.15, .52, 1.2, { tone: .32 }, -.1, .27), at(cyl(.13, .13, .22, { tone: .8 }, 6), -.67, .53, 0), at(cyl(.035, .035, .5, { tone: .3, accent: 1 }, 12), -.67, 0, 0), lie(.335, .35, { tone: .82 }, -1.25), screw(.42, .45, -1.55, .8))),
    bnc: () => group(lie(.33, .5, { tone: .6 }), lie(.47, .42, { tone: .75 }, -.42, 0, 0, .47, 24), lie(.3, .95, { tone: .6 }, -.8), at(cyl(.3, .3, .62, { tone: .6 }), -1.25, -.75, 0), lie(.47, .5, { tone: .4 }, -1.65, 0, 0, .4, 24)),
    rj45: () => rj45(false), 'rj45-shielded': () => rj45(true),
    spe: () => group(block(1.15, .4, .4, { tone: .6 }), block(.3, .46, .46, { tone: .25 }, .22), many(box(.3, .03, .05, {}), [-.07, .07].map(z => [-1.2, 0, z]), { tone: .9, accent: 1 }), at(turn(box(.6, .03, .2, { tone: .8 }), 0, 0, -.2), -.55, .23, 0)),
    osfp: () => group(module(), tab()), lc: () => group(lc(.205), lc(-.205)),
    mpo: () => group(block(.95, .5, .8, { tone: .55 }), block(.5, .42, .66, { tone: .92 }, -.95), block(.18, .16, .42, { tone: .3 }, -1.45), block(.4, .3, .36, { tone: .2 }, .34), many(box(.02, .03, .018, {}), Array.from({ length: 12 }, (_, i) => [-1.64, -.015, (i - 5.5) * .032]), { tone: 1, accent: 1 })),
    // The next ones appear only beside a machine, not on the page of the network cables.
    rj11: () => group(block(1.2, .46, .56, { tone: .95 }), block(.35, .22, .36, { tone: .7 }, .3), many(box(.36, .03, .045, {}), [-1.5, -.5, .5, 1.5].map(i => [-1, .225, i * .09]), { tone: .3, accent: 1 }), at(turn(box(.7, .035, .18, { tone: .85 }), 0, 0, .3), -.84, -.38, 0)),
    sc: () => group(block(1.05, .5, .6, { tone: .55 }), block(.4, .4, .48, { tone: .85 }, -1.05), lie(.07, .22, { tone: 1, accent: 1 }, -1.45), lie(.16, .8, { tone: .35 }, .8, 0, 0, .1)),
    sfp: () => group(block(2, .42, .7, { tone: .75 }), block(.3, .3, .5, { tone: .3 }, .3), many(box(.3, .02, .04, {}), Array.from({ length: 6 }, (_, i) => [-1.85, .22, (i - 2.5) * .09]), { tone: .9, accent: 1 })),
    dsub: () => group(block(.9, .55, 1.7, { tone: .5 }), block(.12, .62, 1.9, { tone: .8 }, -.9), block(.3, .36, 1.2, { tone: .7 }, -1.02), many(box(.16, .05, .05, {}), Array.from({ length: 9 }, (_, i) => [-1.38, i < 5 ? .06 : -.1, i < 5 ? (i - 2) * .2 : (i - 7 + .5) * .2]), { tone: .95, accent: 1 }), ...[-1, 1].map(s => lie(.07, .5, { tone: .8 }, -.75, 0, s * .82))),
    usbc: () => group(block(.9, .42, .9, { tone: .3 }), block(.6, .2, .66, { tone: .85 }, -.9), block(.02, .08, .5, { tone: .3, accent: 1 }, -1.5)),
    sata: () => group(block(.8, .4, 1.2, { tone: .25 }), block(.35, .24, 1, { tone: .15 }, -.8), many(box(.3, .02, .06, {}), Array.from({ length: 7 }, (_, i) => [-1, .125, (i - 3) * .12]), { tone: .9, accent: 1 })),
  };
  /** One end of a cable. spec: a record of data/signals/cables.json. side: -1 left, 1 right. tips: the z of each line that starts here. */
  function end(spec, side, tips) {
    const { build: b, plug } = spec, R = radii(b.layers), out = R.at(-1), n = b.layers.length, parts = [], glass = [], jacket = (r, z = 0, t = shade(b.layers.at(-1).name)) => lie(r, SLEEVE, { tone: t }, -STRIP, 0, z);
    const strand = (z0, y0, z1, r, turns, t) => { const mid = f => { const e = f * f * (3 - 2 * f); return [-STRIP - .05 + (STRIP + .05) * f, y0 * (1 - e), z0 + (z1 - z0) * e]; }; return [0, Math.PI].map(a => tube(Array.from({ length: 25 }, (_, i) => { const f = i / 24, [x, y, z] = mid(f), w = a + f * turns * 2 * Math.PI; return [x, y + Math.cos(w) * r, z + Math.sin(w) * r]; }), r, { tone: a ? .95 : t }, 48, 6)); };
    if (b.kind === 'coax') { parts.push(jacket(out)); R.slice(0, -1).forEach((r, i) => parts.push(lie(r, STRIP * (1 - i / (n - 1)), { tone: tone(b.layers[i].name) }, -STRIP * i / (n - 1)))); }
    else if (b.kind === 'pairs' || b.kind === 'pair') { // the pairs that this standard does not use stay short
      const many4 = b.kind === 'pairs', r = many4 ? Math.min(.04, out * .2) : R[1] / 2.1, q = out * .48; parts.push(jacket(out)); const inner = many4 ? Math.max(R[n - 2], out * .9) : R[n - 2]; if (/foil|braid/.test(b.shield)) parts.push(lie(inner, .16, { tone: .6 }, -STRIP + .16));
      if (b.layers.some(l => /cross/.test(l.name))) parts.push(at(box(.3, .03, out * 1.5, { tone: .97 }), -STRIP + .15, -.015, 0), at(box(.3, out * 1.5, .03, { tone: .97 }), -STRIP + .15, -out * .75, 0)); // the plastic cross between the pairs
      for (let i = 0; i < b.count; i++) { const on = i < tips.length, z0 = many4 ? (i % 2 ? q : -q) : 0, y0 = many4 ? (i < 2 ? q : -q) : 0; if (on) { parts.push(...strand(z0, y0, tips[i], r, many4 ? 3 : 2, .3 + i * .15)); if (/per pair/.test(b.shield)) parts.push(lie(r * 2.3, .14, { tone: .6 }, -STRIP + .3, y0 * .9, z0 * .9)); } else parts.push(lie(r * 1.6, .28, { tone: .75 }, -STRIP + .28, y0, z0)); }
    } else if (b.kind === 'twinax') { parts.push(jacket(out)); for (let i = 0; i < b.count; i++) { const on = i < tips.length, a = i * Math.PI / 4, k2 = on ? .3 : .62, y0 = Math.cos(a) * out * k2, z0 = Math.sin(a) * out * k2; if (on) parts.push(tube([[-STRIP - .05, y0, z0], [-STRIP * .6, y0 * .7, z0 + (tips[i] - z0) * .35], [-STRIP * .3, 0, tips[i]], [-.12, 0, tips[i]]], .05, { tone: .6 }, 20, 8), lie(.022, .14, { tone: .25 }, 0, 0, tips[i] - .024), lie(.022, .14, { tone: .25 }, 0, 0, tips[i] + .024)); else parts.push(lie(.05, .2, { tone: .6 }, -STRIP + .2, y0, z0)); } }
    else if (b.count === 2) { const z = plug.id === 'lc' ? .205 * -side : 0; parts.push(jacket(out, z), jacket(out, -z)); glass.push([[-STRIP, 0, z], [0, 0, z]]); parts.push(lie(R[2] * 2.2, .5, { tone: .9 }, -STRIP + .5, 0, z)); }
    else if (b.count > 100) { const tubes = Array.from({ length: 12 }, (_, i) => [Math.cos(i * Math.PI / 6) * out * .68, Math.sin(i * Math.PI / 6) * out * .68]), r = 2.5 * MM / 2; parts.push(jacket(out), ...tubes.map(([y, z], i) => lie(r, i ? .3 : .55, { tone: i % 2 ? .9 : .6 }, -STRIP + (i ? .3 : .55), y, z)), lie(r, .3, { tone: .3 }, -STRIP + .3)); glass.push([[-STRIP + .55, tubes[0][0], tubes[0][1]], [-.15, 0, 0], [0, 0, 0]]); parts.push(...[-.2, .2].map(z => bar([-STRIP - SLEEVE, 0, z], [-STRIP - SLEEVE - .45, 0, z], .065, { tone: .8 }))); }
    else { parts.push(jacket(out)); for (const z of tips) glass.push([[-STRIP, 0, z * .1], [-STRIP * .4, 0, z], [0, 0, z]]); }
    const p = at(PLUG[plug.id](side), -STRIP - SLEEVE - (b.count > 100 ? .4 : 0), 0, 0); if (plug.id === 'tap-n' && side < 0) parts.push(lie(out, 1.6, { tone: shade(b.layers.at(-1).name) }, -STRIP - SLEEVE));
    const all = group(...parts, p); if (glass.length) all.add(new k.Links(glass, 'fibre', { width: 1.4, pulse: [0, 0, 0], hidden: 0 })); return side > 0 ? turn(all, 0, Math.PI, 0) : group(all);
  }
  return { end, plug: (id, side = -1) => PLUG[id](side) };
}
