// Telstar 1, as launched on July 10, 1962. Published by its builders in the Bell System Technical Journal of July 1963: 34.5 in nominal diameter,
// 12 trusses 30° apart, 72 facets (48 large, 24 near the poles) with 50 groups of 72 cells, antenna band 6 in high and 3 in deep with 72 openings above and
// 48 below, 4 GHz openings 1.5 × 2.1 in, helix of four beryllium wires 0.1 in thick, 19 battery cells in three groups of five and one of four.
// The heights of the facets, the canister, the cage, the cables, the dampers and the ring for the rocket are in proportion from the section
// (Fig. 1 of "The Spacecraft Structure and Thermal Design Considerations"), the helix from Fig. 16 of "The Spacecraft Antennas", the units in the canister from
// Figs. 11 and 14 of "A General Description of the Telstar Spacecraft". Which ten facets have no cells, and the turn of the four battery groups, are assumed.
export const meta = {
  id: 'telstar', name: 'Telstar', tier: '1960s',
  caption: 'Telstar 1, launched on July 10, 1962: a sphere of 88 centimeters that carried live television across the Atlantic.',
  source: ['https://ntrs.nasa.gov/citations/19640000968', 'https://ntrs.nasa.gov/citations/19640000963', 'https://ntrs.nasa.gov/citations/19640000965', 'https://archive.org/details/bstj42-4-1703'],
  view: { height: 3.1, radius: 2.4, target: [0, .5, 0] },
};
export default k => {
  const { T, KIND, mesh, at, turn, box, slab, cyl, washer, revolve, tube, bar, many, extrude, pack, assembly } = k, P = Math.PI, Q = P / 2, D = P / 180, group = (...c) => k.group(c.flat(9));
  const pol = (r, y, a) => [r * Math.sin(a), y, r * Math.cos(a)], range = (n, f) => Array.from({ length: n }, (_, i) => f(i)), C15 = Math.cos(15 * D), T15 = Math.tan(15 * D);
  // The profile of the skin: distance of the edges from the axis and height, from the belts to the pole.
  const RS = [.438, .366, .275, .172], YS = [.09, .235, .33, .392], RB = .438;

  // Skin: flat panels with a white edge, screws and dark fields of solar cells in twelve strips.
  const facet = (row, s, i) => {
    const lo = s > 0 ? row : row + 1, hi = s > 0 ? row + 1 : row, a0 = RS[lo] * C15, a1 = RS[hi] * C15, y0 = s * YS[lo], y1 = s * YS[hi], L = Math.hypot(a0 - a1, y1 - y0), w = v => (a0 + (a1 - a0) * v / L) * T15 - .0008;
    const bare = row < 2 && (s > 0 ? [[0, 3], [0, 8], [1, 5], [0, 11], [1, 9]] : [[0, 0], [0, 5], [1, 2], [0, 8], [1, 10]]).findIndex(([a, b]) => a === row && b === i), n = [12, 12, 6][row], cw = [.0106, .0088, .0098][row], ch = [.118, .092, .078][row], y = (L - ch) / 2;
    const plate = at(extrude([[-w(0), 0], [w(0), 0], [w(L), L], [-w(L), L]], .003, { tone: .95 }), 0, 0, -.0015), out = [plate, many(box(1, .016, .005), [.22, .5, .78].map(u => [0, L * u - .008, -.0055, 0, 2 * w(L * u) - .03, 1, 1]), { tone: .75 })];
    const screws = [.008, L - .008].flatMap(v => range(6, j => [(j / 5 * 2 - 1) * (w(v) - .008), v, 0])).concat([.36, .64].flatMap(u => [-1, 1].map(q => [q * (w(L * u) - .007), L * u, 0])));
    out.push(many(turn(cyl(.0022, .0022, .0015, {}, 6), Q, 0, 0).children[0].geometry.clone().rotateX(Q), screws, { tone: .45 }));
    if (bare < 0 || row === 2) out.push(many(box(cw - .0009, ch, .0025), range(n, j => [(j - (n - 1) / 2) * cw, y, .001]), { tone: .1, eachId: true }), many(box(n * cw + .004, .0012, .003), [1, 2, 3, 4, 5].map(j => [0, y + ch * j / 6, .0012]), { tone: .28 }));
    else if (bare < 3 - (s < 0 ? 2 : 1)) out.push(at(box(.12, ch * .8, .004, { tone: .8, kind: KIND.glass }), 0, L / 2 - ch * .4, .001));
    else if (row === 0) out.push([-1, 1].flatMap(x => [-1, 1].map(v => at(turn(group(cyl(.013, .013, .009, { tone: .7 }, 16), at(cyl(.007, .007, .004, { tone: .1 }, 12), 0, .009, 0)), Q, 0, 0), x * .035, L / 2 + v * .03, 0))));
    else out.push(at(turn(washer(.03, .022, .003, { tone: .6 }, 24), Q, 0, 0), 0, L / 2, .001));
    const g = group(out); g.rotation.x = -Math.atan2(a0 - a1, y1 - y0); g.position.set(0, y0, a0); return turn(g, 0, (15 + 30 * i) * D, 0);
  };
  const skin = s => group([0, 1, 2].map(row => range(12, i => facet(row, s, i))));

  /** An arc whose two end faces are not cut faces. */
  const plain = o => { delete o.children[1].userData.kind; o.children[1].userData.tone = .6; return o; };
  // Belt of open metal boxes. In the back of each stands a slanted probe.
  const belt = (n, w, h, y0, y1, dep, kind) => {
    const ym = (y0 + y1) / 2, a = h / 2, r = RB - dep, pit = RB * 2 * P / n, back = r - .002, probe = turn(bar([-w * .3, -h * .22, 0], [w * .22, h * .2, 0], .0021, {}, 6), 0, 0, 0).children[0];
    const boards = kind ? 6 : 9, wide = 2 * P / boards;
    return group(washer(RB, r, ym - a - y0, { tone: .9 }, 144).translateY(y0), washer(RB, r, y1 - ym - a, { tone: .9 }, 144).translateY(ym + a), washer(r, r - .003, y1 - y0, { tone: .45 }, 144).translateY(y0),
      many(box(pit - w, h, dep), range(n, i => [...pol(RB - dep / 2 - .0006, ym - a, (i + .5) / n * 2 * P), (i + .5) / n * 2 * P]), { tone: .9 }), many(probe, range(n, i => [...pol(back + dep * .45, ym, i / n * 2 * P), i / n * 2 * P]), kind ? { tone: .9, accent: 1 } : { tone: .95 }),
      many(box(.0036, .0036, dep * .5), range(n, i => [...pol(back + dep * .22, ym - h * .2 - .002, i / n * 2 * P - w * .26 / RB), i / n * 2 * P]), { tone: .8 }),
      many(cyl(.0024, .0024, .0015, {}, 6), range(n, i => [...pol(RB - .006, y1, i / n * 2 * P), 0]), { tone: .4 }),
      // Printed boards behind the boxes that split or join the signal.
      range(boards, i => at(plain(revolve([[r - .003, 0], [r - .003, h * .8], [r - .02, h * .8], [r - .02, 0]], { open: 2 * P - wide * .8, start: wide * (i + .4) }, { tone: .6 }, 96)), 0, ym - h * .4, 0)));
  };

  // Frame: twelve trusses of square tube and the rings of bars that join them.
  const pt = (r, y, i) => pol(r, y, i * 30 * D), sq = (a, b, r = .0085) => bar(a, b, r, { tone: .88 }, 4), IN = [.312, .14], TOP = [.168, .368];
  const OUT = RS.map((r, i) => [r - .013, YS[i] - (i ? .01 : -.006)]), mid = [(IN[0] + TOP[0]) / 2, (IN[1] + TOP[1]) / 2];
  const half = s => group(range(12, i => { const p = ([r, y]) => pt(r, s * y, i); return [...[0, 1, 2].map(j => sq(p(OUT[j]), p(OUT[j + 1]))), sq(p(IN), p(OUT[0])), sq(p(IN), p(TOP)), sq(p(IN), p(OUT[1]), .006), sq(p(mid), p(OUT[1]), .006), sq(p(mid), p(OUT[2]), .006)]; }),
    range(12, i => [0, 1, 2, 3].map(j => sq(pt(OUT[j][0], s * OUT[j][1], i), pt(OUT[j][0], s * OUT[j][1], i + 1), j ? .0075 : .0085))), washer(.176, .152, .008, { tone: .8 }, 48).translateY(s > 0 ? .376 : -.384));
  const cable = (a, s, y1) => { const p = (r, y) => pol(r, s * y, a); return tube([p(.03, .285), p(.12, .288), p(.22, .27), p(.3, .215), p(.342, .15), p(.35, .1), p(.352, y1)], .0023, { tone: .25 }, 36, 6); };
  const splitter = s => group(at(cyl(.045, .045, .012, { tone: .6 }, 32), 0, s * .285 - .006, 0), at(cyl(.012, .012, .02, { tone: .9 }, 16), 0, s * .285 - (s > 0 ? .026 : -.006), 0));
  const upperFrame = group(half(1), revolve([[.045, .291], [.155, .378], [.17, .378], [.17, .383], [.152, .383], [.045, .297]], {}, { tone: .7 }, 48), splitter(1), range(9, i => cable((15 + 30 * Math.floor(i * 12 / 9) + 4) * D, 1, .062)));
  const RC = .291, cageRing = y => [washer(RC + .006, RC - .012, .008, { tone: .92 }, 72).translateY(y - .004), many(cyl(.0022, .0022, .0095, {}, 6), range(48, i => [...pol(RC - .007, y - .0048, (i + .5) * 7.5 * D), 0]), { tone: .2 })];
  const damper = a => tube([-.21, -.1, 0, .1, .2].map(y => pol(.322 + .012 * Math.cos(y * 7), y, a)), .0065, { tone: .55 }, 30, 10);
  const lowerFrame = group(half(-1), cageRing(.15), cageRing(-.15), range(12, i => [sq(pt(RC, -.15, i), pt(RC, .15, i), .0075), sq(pt(RC, i % 2 ? -.146 : .146, i), pt(RC, i % 2 ? .146 : -.146, i + 1), .006), sq(pt(RC, -.15, i), pt(IN[0], -IN[1], i), .007)]),
    [19, 199].map(a => damper(a * D)), splitter(-1), range(6, i => cable((15 + 60 * i) * D, -1, .062)), revolve([[.045, -.291], [.155, -.372], [.155, -.378], [.045, -.297]], {}, { tone: .7 }, 48),
    revolve([[.15, -.384], [.166, -.384], [.166, -.41], [.112, -.418], [.108, -.436], [.122, -.436], [.122, -.446], [.096, -.446], [.096, -.41], [.15, -.402]], {}, { tone: .75 }, 72), many(cyl(.0035, .0035, .004, {}, 8), range(24, i => [...pol(.159, -.384, i * 15 * D), 0]), { tone: .4 }));

  // Cords between the eyelets of the cage and the rings of the canister, in a zigzag.
  const RK = .2665, lace = y => range(48, i => { const s = Math.sign(y), e = pol(RC - .008, y - s * .0055, (i + .5) * 7.5 * D), q = d => pol(RK, y - s * .034, (i + .5 + d) * 7.5 * D); return [bar(e, q(.5), .0011, { tone: .98 }, 5), bar(e, q(-.5), .0011, { tone: .98 }, 5)]; });
  const eyes = y => { const s = Math.sign(y); return [k.ring(RK, .0016, { tone: .9 }, 96).translateY(y - s * .034), k.ring(RC - .008, .0014, { tone: .9 }, 96).translateY(y - s * .0055)]; };
  const cords = group(lace(.15), lace(-.15), eyes(.15), eyes(-.15));

  // Canister, cut open: polished cylinder with two dark domes, and the shutters over them.
  const OP = 1.5, RA = .253, cut = { open: OP }, dome = (r, y, rise, th) => { const a = range(11, i => [r * (1 - i / 10), y + rise * (1 - (1 - i / 10) ** 2)]); return [...a, ...a.map(([x, v]) => [x, v + th]).reverse()]; };
  const domes = s => { const f = l => l.map(([r, y]) => [r, s * y]); return [revolve(f(dome(RA, .148, .036, .0025)), cut, { tone: .25 }, 72), revolve(f(dome(RA - .004, .156, .036, .0018)), cut, { tone: .95 }, 72)]; };
  const petals = s => range(12, i => i * 30 + 15).filter(a => Math.abs(a - 45) > 45).map(a => tube([.24, .16, .08, .035].map(r => pol(r, s * (.1595 + .036 * (1 - (r / .249) ** 2)), a * D)), .0012, { tone: .3 }, 12, 4));
  const canister = group(revolve([[RA, -.15], [RA + .0035, -.15], [RA + .0035, .15], [RA, .15]], cut, { tone: .98 }, 96), [.116, -.116].map(y => revolve([[RA + .003, y - .004], [RK - .001, y - .004], [RK - .001, y + .004], [RA + .003, y + .004]], cut, { tone: .7 }, 96)), domes(1), domes(-1), petals(1), petals(-1),
    [1, -1].map(s => at(cyl(.022, .022, .012, { tone: .4 }, 20), 0, s > 0 ? .192 : -.204, 0)));

  // Battery: 19 cells that stand against the wall of the canister.
  const pitch = 8.6 * D, groups = [[-101, 5], [-34, 5], [34, 5], [101, 4]], cells = groups.flatMap(([a, n]) => range(n, i => [225 * D + a * D + (i - (n - 1) / 2) * pitch, n])), HC = .061, rc = RA - .0185;
  const battery = group(many(cyl(.0165, .0165, HC, {}, 20), cells.map(([a]) => pol(rc, -HC / 2, a)), { tone: .7, eachId: true }), many(cyl(.0169, .0169, .044, {}, 20), cells.map(([a]) => pol(rc, -HC / 2 + .006, a)), { tone: .9, eachId: true }), many(cyl(.0045, .0045, .006, {}, 10), cells.map(([a]) => pol(rc, HC / 2, a)), { tone: .3 }),
    groups.map(([a, n]) => { const w = n * pitch, s = 225 * D + a * D + w / 2; return [-HC / 2 - .003, HC / 2 - .008].map(y => plain(revolve([[RA - .036, y], [RA - .0005, y], [RA - .0005, y + .003], [RA - .036, y + .003]], { open: 2 * P - w, start: s }, { tone: .45 }, 96))); }),
    groups.flatMap(([a, n]) => range(n - 1, i => { const b = 225 * D + a * D + (i - (n - 2) / 2) * pitch; return at(turn(box(.036, .0015, .006, { tone: .9, accent: 2 }), 0, b, 0), ...pol(rc, HC / 2 + .006, b)); })));

  // Waveguides: flat silvered pipes in two loops, with the boxes of the circuits between them.
  const pipe = pts => { const c = new T.CurvePath(); pts = pts.map(p => new T.Vector3(...p)); const r = .045; let a = pts[0]; for (let i = 1; i < pts.length - 1; i++) { const u = pts[i].clone().add(pts[i - 1].clone().sub(pts[i]).setLength(r)), v = pts[i].clone().add(pts[i + 1].clone().sub(pts[i]).setLength(r)); c.add(new T.LineCurve3(a, u)); c.add(new T.QuadraticBezierCurve3(u, pts[i], v)); a = v; } c.add(new T.LineCurve3(a, pts.at(-1)));
    const s = new T.Shape([[-.0254, -.0127], [.0254, -.0127], [.0254, .0127], [-.0254, .0127]].map(p => new T.Vector2(...p))); return mesh(new T.ExtrudeGeometry(s, { steps: 40, bevelEnabled: false, extrudePath: c }), { tone: .92 }); };
  const X = .152, Z = .118, fl = (x, y, z, ax) => at(ax === 'x' ? box(.006, .066, .038, { tone: .5 }) : box(.038, .066, .006, { tone: .5 }), x, y - .033, z);
  const loop = (y, gap) => group(pipe([[gap, y, Z], [X, y, Z], [X, y, -Z], [-X, y, -Z], [-X, y, Z], [gap - .05, y, Z]]), [[gap, Z], [gap - .05, Z], [-.05, -Z], [.06, -Z]].map(([x, z]) => fl(x, y, z, 'x')), [[X, .02], [X, -.03], [-X, 0]].map(([x, z]) => fl(x, y, z, 'z')), at(box(.05, .056, .034, { tone: .6 }), gap - .025, y - .028, Z));
  const unit = (x, y, z, w, h, d, tone) => group(at(slab(w, h, d, .004, { tone }), x, y, z), many(cyl(.0025, .0025, .002, {}, 6), [-1, 1].flatMap(a => [-1, 1].map(b => [x + a * (w / 2 - .007), y + h, z + b * (d / 2 - .007)])), { tone: .2 }));
  const guides = group(loop(.082, .03), loop(-.082, -.02), many(box(.03, .108, .012), [[-X, -.054, .05], [X, -.054, .05], [-X, -.054, -.07], [X, -.054, -.07]], { tone: .75 }),
    unit(0, .062, -.062, .2, .05, .07, .5), unit(-.045, -.03, -.066, .14, .055, .06, .7), unit(.07, -.03, -.066, .07, .055, .06, .35), unit(0, -.108, -.055, .22, .05, .085, .6), unit(0, .064, .075, .16, .045, .042, .4), unit(0, -.108, .05, .24, .045, .08, .75),
    many(box(.012, .118, .008), [[-.05, -.056, -.099], [.05, -.056, -.099]], { tone: .6 }), [-.06, -.02, .03].map((x, i) => tube([[x, .112, -.062], [x + .004, .128, -.03], [x + .01, .13, .02], [x + .012, .121, .06], [x + .012, .109, .075]], .0022, { tone: .2 + i * .25 }, 20, 6)));

  // Traveling-wave tube along x: electron gun at -x, two magnets with a plate between them, collector at +x, a coupler at each end.
  const lie = (R, r, x0, x1, hint, open) => at(turn(revolve([[r, 0], [R, 0], [R, x1 - x0], [r, x1 - x0]], open ? { open: 1.7, start: -1.63 } : {}, hint, 48), 0, 0, -Q), x0, 0, 0);
  const TR = .031, twt = group(lie(TR, .0085, -.078, -.004, { tone: .55 }, 1), lie(TR, .0085, .004, .078, { tone: .55 }, 1), lie(TR + .003, .006, -.004, .004, { tone: .9 }, 1), lie(TR + .003, .006, -.086, -.078, { tone: .9 }), lie(TR + .003, .006, .078, .086, { tone: .9 }),
    lie(.0041, .0032, -.085, .085, { tone: .8, kind: KIND.glass }), at(turn(k.helix(.0024, .0032, 46, .0006, { tone: 1, accent: 1 }), 0, 0, -Q), -.0736, 0, 0), [-1, 1].map(s => group(at(box(.028, .03, .056, { tone: .85 }), s * .1, -.015, 0), at(box(.034, .036, .005, { tone: .5 }), s * .1, -.018, .0295))),
    lie(.02, .004, -.142, -.114, { tone: .4 }), lie(.014, .004, -.156, -.142, { tone: .8 }), lie(.015, .003, .114, .15, { tone: .9, accent: 2 }), lie(.019, .003, .12, .124, { tone: .5 }), lie(.019, .003, .138, .142, { tone: .5 }));

  // Helical antenna: cup, post and four wires that go out from the post, around it and back.
  const RH = .135, wire = q => { const p = (r, y, t) => pol(r, y, q * Q + t * 2 * P); return tube([p(.02, .026, 0), p(.07, .024, .0), p(.115, .024, .02), ...range(17, i => p(RH, .027 + i * .0052, .06 + i * .055)), p(.115, .114, .985), p(.07, .115, 1.0), p(.013, .115, 1.0)], .0017, { tone: .97 }, 120, 7); };
  const antenna = group(cyl(.024, .024, .034, { tone: .75 }, 32), at(cyl(.03, .03, .004, { tone: .5 }, 32), 0, 0, 0), cyl(.0065, .0065, .124, { tone: .55 }, 16), at(cyl(.015, .015, .012, { tone: .3 }, 24), 0, .109, 0), many(cyl(.011, .011, .008, {}, 20), [[0, .055, 0], [0, .08, 0]], { tone: .3 }), range(4, wire));
  const upperSkin = group(skin(1), washer(.17, .031, .003, { tone: .9 }, 48).translateY(.389), many(cyl(.003, .003, .002, {}, 6), range(12, i => [...pol(.155, .392, (15 + i * 30) * D), 0]), { tone: .4 }));

  const part = (name, note, node, pos, ...go) => ({ name, note, node: pack(group(node)), at: pos, ...(go.length && { explode: go }) });
  const C = .446, L = -.82, R = .86, side = (d, y) => [d, y, -d], O = [0, C, 0];
  return assembly({ id: 'telstar', name: 'Telstar', dims: [.876, .96, .876], parts: [
    part('Helical antenna', 'Four wires around a post. They take commands from the ground and send back readings of the satellite.', antenna, [0, C + .392, 0], [0, 1.32, 0], side(L, 1.32), side(L, 0.82)),
    part('Upper skin', 'Flat panels that carry solar cells. The white coat between the cells keeps the skin cold.', upperSkin, O, [0, 1.22, 0], side(L, 1.22), side(L, 0.5)),
    part('Upper frame', 'Twelve trusses of magnesium tube. Nine cables lead from the receiving antenna to the pole.', upperFrame, O, [0, 1.12, 0], side(L, 1.12), side(L, -0.1)),
    part('Receiving antenna', 'A belt of 72 small open boxes. It takes the signal from the ground at 6 gigahertz.', belt(72, .025, .0348, .008, .082, .025, 0), O, [0, .86, 0]),
    part('Transmitting antenna', 'A belt of 48 larger boxes. It sends the signal back to the ground at 4 gigahertz.', belt(48, .0381, .0533, -.082, -.004, .038, 1), O, [0, .48, 0]),
    part('Traveling-wave tube', 'The power amplifier. The signal runs along a thin wire coil next to a beam of electrons and grows.', twt, [0, C, .025], [0, 1.32, 0], side(R, 1.32), side(R, 0.88)),
    part('Waveguides and circuits', 'Flat metal pipes lead the signal between the units. The units work with transistors and diodes in place of tubes.', guides, O, [0, 1.26, 0], side(R, 1.26), side(R, 0.54)),
    part('Nickel-cadmium battery', 'Nineteen sealed cells that store the power of the sun for the hours of heavy use.', battery, O, [0, 1.2, 0], side(R, 1.2), side(R, 0.15)),
    part('Electronics canister', 'A sealed can, cut open here. Thin shutters above and below let out heat when it gets too warm.', canister, O, [0, 1.14, 0], side(R, 1.14), side(R, -0.3)),
    part('Nylon cords', 'Cords laced through two rings. The canister hangs in them, so little shaking and little heat pass through.', cords, O, [0, 1.08, 0], side(R, 1.08), side(R, -0.72)),
    part('Lower frame', 'The half with a cage for the canister and with a ring below that joins it to the rocket.', lowerFrame, O),
    part('Lower skin', 'More panels with solar cells. A few panels carry mirrors or detectors in place of cells.', skin(-1), O, [0, -.52, 0]),
  ] });
};
