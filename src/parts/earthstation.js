// Large Cassegrain earth station after the CPI 13.1 m antenna: 36 panels in two tiers, hub 2.26 m wide and 1.22 m deep,
// kingpost pedestal with azimuth bearing and elevation jackscrew, 9.14 m foundation. Truss and mount details are simplified.
export const meta = {
  id: 'earthstation', name: 'Satellite earth station', tier: 'Surface',
  caption: 'Satellite earth station: a 13 m dish that sends data to a satellite and receives its weak signal',
  source: ['https://www.cpii.com/docs/datasheets/498/13.1%20Meter%20Turning%20Head%20Antenna%2009-2023.pdf', 'https://www.slideshare.net/slideshow/vertex-13-mcassegrain/24406670'],
  view: { height: 22.2, radius: 22.5, target: [-.5, 7.5, .5] },
};
export default k => {
  const { T, KIND, mesh, mergeGeometries, group, at, turn, box, slab, cyl, ring, washer, revolve, tube, bar, many, weld, extrude, assembly } = k, Q = Math.PI / 2, TAU = Math.PI * 2;
  const R = 6.55, F = 2.1, p = r => F * (r / R) ** 2, elev = Math.PI / 6, yaw = -.574, E = [0, 6.95, 0];
  const d = [Math.cos(elev) * Math.sin(yaw), Math.sin(elev), Math.cos(elev) * Math.cos(yaw)], along = (s, o = [0, 0, 0]) => d.map((v, i) => v * s + o[i]), aim = o => turn(turn(o, Q - elev, 0, 0), 0, yaw, 0), V = along(1.35, E);
  const P = (r, a, y) => [Math.sin(a) * r, y, Math.cos(a) * r];

  // One reflector panel: a thick piece of the paraboloid between two radii, centred on angle 0.
  const petal = (r0, r1, n) => {
    const h = Math.PI / n - .012 / r1, S = 4, th = .07, at2 = (u, v, o) => { const r = r0 + .02 + (r1 - r0 - .04) * u; return P(r, (v * 2 - 1) * h, p(r) - o); };
    const patch = (f, nu, nv) => { const g = new T.PlaneGeometry(1, 1, nu, nv), a = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXYZ(i, ...f(uv.getX(i), uv.getY(i))); g.computeVertexNormals(); return g; };
    return mesh(mergeGeometries([patch((u, v) => at2(u, v, 0), S, S), patch((u, v) => at2(u, v, th), S, S), patch((u, v) => at2(u, 0, v * th), S, 1), patch((u, v) => at2(u, 1, v * th), S, 1), patch((u, v) => at2(0, u, v * th), S, 1), patch((u, v) => at2(1, u, v * th), S, 1)]));
  };
  const inner = petal(.95, 3.5, 12), outer = petal(3.5, R, 24), loose = 2, spin = (n, off, keep) => Array.from({ length: n }, (_, i) => [0, 0, 0, (i + off) * TAU / n, 1]).filter((_, i) => keep(i));
  const reflector = aim(group(many(outer, spin(24, .5, i => i !== loose), { tone: .95 }), many(inner, spin(12, .5, () => true), { tone: .9 }), at(washer(.96, .32, .05, { tone: .5 }), 0, .01, 0), many(cyl(.035, .035, .02, {}, 8), Array.from({ length: 16 }, (_, i) => P(.8, i * TAU / 16, .06)), { tone: .2, eachId: false })));
  const la = (loose + .5) * TAU / 24, mid = P(5, la, p(5)), pick = at(group(turn(at(group(outer), 0, 0, 0), 0, la, 0), many(weld(group(cyl(.05, .05, .1, {}, 10), at(cyl(.02, .02, .22, {}, 8), 0, -.2, 0))), [[4, -.1], [4, .1], [6.1, -.09], [6.1, .09]].map(([r, a]) => P(r, la + a, p(r) - .17)), { tone: .3 })), ...mid.map(v => -v)), panel = aim(pick);
  outer.userData.tone = .95;
  const world = v => new T.Vector3(...v).applyEuler(new T.Euler(Q - elev, 0, 0)).applyEuler(new T.Euler(0, yaw, 0)).toArray();

  // Truss frame behind the panels: twelve ribs and their rings.
  const rr = [1.13, 2.5, 3.9, 5.2, 6.35], top = r => p(r) - .17, low = r => -1.3 + (r - 1.13) / 5.22 * (top(6.35) + 1.12), rib = weld(group(...rr.slice(1).flatMap((r, i) => [bar(P(rr[i], 0, top(rr[i])), P(r, 0, top(r)), .055), bar(P(rr[i], 0, low(rr[i])), P(r, 0, low(r)), .065), bar(P(r, 0, top(r)), P(r, 0, low(r)), .04), bar(P(rr[i], 0, i % 2 ? low(rr[i]) : top(rr[i])), P(r, 0, i % 2 ? top(r) : low(r)), .035)])));
  const hoop = weld(group(...[[2.5, top], [3.9, top], [5.2, top], [6.35, top], [3.9, low]].map(([r, f]) => tube([0, 1, 2, 3, 4].map(i => P(r, i * TAU / 48, f(r))), .045, {}, 6, 6)), bar(P(3.9, 0, low(3.9)), P(5.2, TAU / 12, low(5.2)), .032)));
  const twelve = Array.from({ length: 12 }, (_, i) => [0, 0, 0, i * TAU / 12, 1]), truss = aim(group(many(hoop, twelve, { tone: .45, eachId: false }), many(rib, twelve, { tone: .8 }), at(washer(1.24, 1.13, .1, { tone: .7 }), 0, -.24, 0), at(washer(1.24, 1.13, .1, { tone: .7 }), 0, -1.34, 0)));

  // Hub: a room behind the vertex for the feed and the radio equipment.
  const bolts = (n, r, y, s = .035) => many(cyl(s, s, .04, {}, 8), Array.from({ length: n }, (_, i) => P(r, i * TAU / n, y)), { tone: .2, eachId: false }), door = a => turn(at(group(turn(extrude([[-.34, -.42], [.34, -.42], [.34, .42], [-.34, .42]], .06, { tone: .45 }), 0, 0, 0), at(box(.05, .2, .06, { tone: .15 }), .24, -.1, .05)), 0, -.72, 1.11), 0, a, 0);
  const hub = aim(group(at(cyl(1.12, 1.12, 1.18, { tone: .85 }, 56), 0, -1.32, 0), at(washer(1.2, 1.1, .07, { tone: .6 }), 0, -.21, 0), at(washer(1.2, 1.1, .07, { tone: .6 }), 0, -1.36, 0), bolts(20, 1.15, -.14), door(1.72), at(cyl(.4, .4, .06, { tone: .5 }), 0, -.14, 0), at(washer(.36, .27, .05, { tone: .3 }), 0, -.08, 0), many(box(.03, .3, .02), Array.from({ length: 7 }, (_, i) => P(1.125, 2.4 + i * .05, -.95)), { tone: .15, eachId: false }), weld(group(...[-1, 1].map(s => at(extrude([[-.35, 0], [.35, 0], [.16, -.62], [-.16, -.62]], .12), s * .75, -1.34, 0).rotateY(Q))), { tone: .55 })));

  // Feed horn: corrugated cone on a flanged throat.
  const cor = []; for (let i = 0; i <= 5; i++) { const r = .15 + .12 * (i / 5) ** 1.5, y = .5 + i * .16; cor.push([r, y], [r + .04, y], [r + .04, y + .06], [r, y + .06]); }
  const feed = aim(group(revolve([[0, 0], [.2, 0], [.2, .05], [.11, .05], [.13, .5], ...cor, [.27, 1.38], [.24, 1.38], [.09, .55], [0, .55]], { crease: .8 }, { tone: .85, accent: 1 }, 40), at(cyl(.245, .245, .012, { tone: .3 }, 40), 0, 1.33, 0), weld(group(at(box(.16, .2, .16), .15, .12, 0), at(box(.16, .2, .16), -.15, .12, 0), washer(.27, .1, .035)), { tone: .4 })));

  // Subreflector on four struts.
  const leg = a => group(bar(P(3.3, a, p(3.3) + .06), P(.42, a, 4.95), .075, {}, 10), at(turn(slab(.5, .07, .34, .05), 0, a, 0), ...P(3.3, a, p(3.3) + .01)), bar(P(2.35, a, 1.93), P(1.1, a + TAU / 8, 3.97), .001)), quad = [0, 1, 2, 3].map(i => i * Q + .785);
  const struts = aim(weld(group(...quad.flatMap(a => leg(a).children.slice(0, 2)), at(washer(.52, .4, .2), 0, 4.85, 0), at(ring(.46, .05), 0, 5.12, 0)), { tone: .7 }));
  const sub = aim(group(revolve([[0, 4.42], [.25, 4.435], [.5, 4.49], [.72, 4.58], [.8, 4.63], [.8, 4.68], [.7, 4.67], [.3, 4.62], [0, 4.62]], { crease: .3 }, { tone: .95 }, 56), weld(group(...Array.from({ length: 8 }, (_, i) => bar(P(.18, i * Q / 2, 4.78), P(.72, i * Q / 2, 4.68), .025)), at(cyl(.2, .2, .16), 0, 4.62, 0), ...[0, 1, 2].map(i => at(cyl(.035, .035, .34, {}, 10), ...P(.3, i * TAU / 3, 4.64))), at(washer(.36, .24, .05), 0, 4.98, 0)), { tone: .45 })));

  // Azimuth mount: toothed ring, turning head with the elevation bearings, and a platform with a rail.
  const teeth = many(box(.09, .16, .1), Array.from({ length: 48 }, (_, i) => [...P(.93, i * TAU / 48, 5.12), i * TAU / 48]), { tone: .35, eachId: false });
  const cheek = s => at(turn(extrude([[-.75, 0], [.75, 0], [.32, 1.35], [.2, 1.55], [-.2, 1.55], [-.32, 1.35]], .14, {}, [Array.from({ length: 24 }, (_, i) => [Math.cos(i / 24 * TAU) * .13, 1.28 + Math.sin(i / 24 * TAU) * .13])]), 0, Q, 0), s * 1.02, 5.62, 0);
  const rail = []; const px = [-1.35, 1.35], pz = [-3.1, -1.95, -.8]; for (const x of px) for (const z of pz) rail.push(bar([x, 5.5, z], [x, 6.55, z], .03)); for (const y of [6.05, 6.55]) { for (const x of px) rail.push(bar([x, y, -3.1], [x, y, -.8], .026)); rail.push(bar([-1.35, y, -3.1], [1.35, y, -3.1], .026)); }
  const mount = turn(group(teeth, at(washer(.9, .5, .2, { tone: .6 }), 0, 5.1, 0), at(revolve([[0, 0], [.95, 0], [.95, .08], [.72, .14], [.72, .26], [1.05, .32], [0, .32]], {}, { tone: .75 }), 0, 5.32, 0), weld(group(cheek(-1), cheek(1), at(box(1.9, .5, .12), 0, 5.62, .3)), { tone: .65 }), weld(group(at(turn(cyl(.2, .2, .12, {}, 24), 0, 0, Q), -1.1, 6.9, 0), at(turn(cyl(.2, .2, .12, {}, 24), 0, 0, Q), 1.22, 6.9, 0)), { tone: .3 }), at(box(2.8, .06, 2.4, { tone: .85 }), 0, 5.45, -1.95), weld(group(...rail), { tone: .5 }), weld(group(...[-1, 1].map(s => bar([s * 1.1, 5.45, -2.7], [s * .5, 5.1, -.7], .05)), at(cyl(.16, .16, .5, {}, 20), .95, 5.6, -1.2), at(box(.5, .9, .35), -.8, 5.5, -2.6)), { tone: .4 })), 0, yaw, 0);

  // Elevation jackscrew: motor and gear at the lower end, threaded rod in a tube.
  const thread = Array.from({ length: 22 }, (_, i) => at(washer(.095, .05, .028, {}, 16), 0, 1.62 + i * .055, 0)), jack = turn(turn(group(cyl(.13, .13, 1.6, { tone: .8 }, 24), weld(group(at(cyl(.055, .055, 1.5, {}, 14), 0, 1.5, 0), ...thread), { tone: .9 }), weld(group(at(box(.46, .34, .4), 0, -.1, 0), at(turn(cyl(.13, .13, .5, {}, 20), 0, 0, Q), .7, .07, 0), at(washer(.18, .1, .06, {}, 24), 0, .5, 0), at(washer(.18, .1, .06, {}, 24), 0, 1.54, 0)), { tone: .4, accent: 2 }), at(weld(group(turn(cyl(.13, .13, .26, {}, 20), 0, 0, Q))), .13, 3.0, 0)), .42, 0, 0), 0, yaw, 0);

  // Kingpost pedestal on its foundation.
  const gusset = extrude([[.55, 0], [1.05, 0], [1.05, .06], [.55, .9]], .05), rungs = []; for (let i = 0; i < 15; i++) rungs.push(bar([-.22, .3 + i * .34, 0], [.22, .3 + i * .34, 0], .018));
  const post = group(at(slab(9.14, .61, 9.14, .02, { tone: .9 }), 0, -.61, 0), at(slab(2.9, .16, 2.9, .1, { tone: .8 }), 0, 0, 0), at(cyl(1.12, 1.12, .07, { tone: .5 }, 56), 0, .16, 0), many(cyl(.045, .045, .14, {}, 6), Array.from({ length: 16 }, (_, i) => P(.98, (i + .5) * TAU / 16, .2)), { tone: .2, eachId: false }),
    at(revolve([[0, 0], [.66, 0], [.66, .06], [.62, .1], [.55, 4.5], [.8, 4.72], [.8, 4.82], [0, 4.82]], {}, { tone: .75 }), 0, .23, 0), many(gusset, Array.from({ length: 8 }, (_, i) => [0, .23, 0, (i + .5) * TAU / 8]), { tone: .6 }),
    turn(at(weld(group(bar([-.22, .16, 0], [-.22, 6, 0], .03), bar([.22, .16, 0], [.22, 6, 0], .03), ...rungs, ...[1.2, 3, 4.6].flatMap(y => [bar([-.22, y, 0], [-.12, y, -.42], .02), bar([.22, y, 0], [.12, y, -.42], .02)])), { tone: .4 }), 0, 0, .98), 0, 1.35, 0), turn(at(group(at(box(.55, 1.2, .3, { tone: .55 }), 0, .16, 0), at(box(.47, 1.06, .02, { tone: .85 }), 0, .23, .155), at(box(.03, .16, .03, { tone: .1 }), .16, .7, .17)), 0, 0, 1.6), 0, .35, 0), many(box(.5, .04, .44), Array.from({ length: 6 }, (_, i) => [0, 0, 1.75 + i * .45]), { tone: .7 }), many(box(9.1, .012, .03), [[0, 0, 1.52], [0, 0, -1.52]], { tone: .3 }), many(box(.03, .012, 9.1), [[1.52, 0, 0], [-1.52, 0, 0]], { tone: .3 }), weld(group(tube([[.12, .3, 1.45], [.1, .28, 1.0], [.05, .5, .72], [.05, 2, .68], [.05, 4.4, .64]], .05, {}, 30, 8)), { tone: .25 }));

  const out = world(P(1, la, 0)), pm = world(mid).map((v, i) => v + V[i]);
  // Path that lifts by dy and then runs to the right on the screen. At 80 % it reaches b metres.
  const aside = (dy, b) => { const e = ((Math.abs(dy) + b) / .8 - Math.abs(dy)) * Math.SQRT1_2; return [[0, dy, 0], [e, dy, -e]]; };
  return assembly({ id: meta.id, name: meta.name, dims: [13.1, 13, 12], parts: [
    { name: 'Subreflector', note: 'It sends the waves from the main dish back into the feed horn.', node: sub, at: V, explode: along(16.9) },
    { name: 'Support struts', note: 'They hold the subreflector in front of the dish.', node: struts, at: V, explode: along(15.3) },
    { name: 'Feed horn', note: 'It collects the radio waves for the receiver and sends out the signal of the transmitter.', node: feed, at: V, explode: along(13.75) },
    { name: 'Main reflector', note: 'Its 36 aluminum panels form one exact curve that focuses the waves.', node: reflector, at: V, explode: along(7.4) },
    { name: 'Reflector panel', note: 'Screws behind each panel set its exact position.', node: panel, at: pm, explode: [along(7.4 * .8), along(7.4 * .8, out.map(v => v * 5.6))] },
    { name: 'Truss frame', note: 'It keeps the shape of the dish correct in wind and heat.', node: truss, at: V },
    { name: 'Hub', note: 'It holds the feed and the radio equipment behind the dish.', node: hub, at: V, explode: along(-4.6) },
    { name: 'Elevation jackscrew', note: 'A motor turns this long screw to point the dish up or down.', node: jack, at: [Math.sin(yaw) * .35, 5.55, Math.cos(yaw) * .35], explode: [0, -8.6, 0] },
    { name: 'Azimuth mount', note: 'It turns the dish left or right on a large bearing.', node: at(group(mount), 0, -5.2, 0), at: [0, 5.2, 0], on: 'Kingpost pedestal', explode: [0, 3.2, 0] },
    { name: 'Kingpost pedestal', note: 'It carries the dish and stands on a concrete foundation.', node: at(group(post), 0, -2.5, 0), at: [0, 2.5, 0], explode: aside(1.8, 8.3) },
  ] });
};
