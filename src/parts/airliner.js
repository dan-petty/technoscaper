// Short-range airliner with a satellite link. Main sizes are those of the Airbus A320 with sharklets (37.57 m long, 35.80 m span,
// fuselage 3.95 m wide); the antenna is a pair of flat turning plates of about 0.9 m. Shape lines between these sizes are estimates.
// The nose points to +z. s is the distance behind the nose.
export const meta = {
  id: 'airliner', name: 'Connected airliner', tier: 'Air and radio',
  caption: 'Connected airliner: an antenna on the roof connects the cabin to the internet through a satellite',
  source: ['https://downloads.regulations.gov/TSA-2013-0004-5585/attachment_26.pdf', 'https://static1.squarespace.com/static/57b203af5016e15b4c5dfac1/t/57b20ec215d5db405ffc1f6d/1471286985901/Gogo+2KU.pdf'],
  view: { height: 31, radius: 31, target: [0, 2.2, 0] },
};
export default k => {
  const { T, KIND, mesh, group, at, turn, box, slab, cyl, ring, washer, revolve, tube, bar, many, weld, extrude, assembly } = k, Q = Math.PI / 2, TAU = Math.PI * 2, L = 37.57, Z = s => 18 - s;
  /** Skin through rings of equally many points. shut joins the last point of a ring to the first; caps closes both ends. */
  const loft = (rings, { shut = true, caps = false } = {}) => {
    const n = rings[0].length, w = shut ? n + 1 : n, pos = [], idx = []; for (const r of rings) for (let i = 0; i < w; i++) pos.push(...r[i % n]);
    for (let j = 1; j < rings.length; j++) for (let i = 1; i < w; i++) { const a = (j - 1) * w + i - 1, b = j * w + i - 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    if (shut) { const N = g.attributes.normal; for (let j = 0; j < rings.length; j++) { const a = j * w, b = a + n, v = [0, 1, 2].map(c => N.array[a * 3 + c] + N.array[b * 3 + c]), l = Math.hypot(...v) || 1; N.setXYZ(a, ...v.map(q => q / l)); N.setXYZ(b, ...v.map(q => q / l)); } }
    if (!caps) return mesh(g);
    const lid = r => { const c = [0, 1, 2].map(q => r.reduce((m, p) => m + p[q], 0) / n), p = []; for (let i = 0; i < n; i++) p.push(...c, ...r[i], ...r[(i + 1) % n]); const h = new T.BufferGeometry(); h.setAttribute('position', new T.Float32BufferAttribute(p, 3)); h.computeVertexNormals(); return mesh(h); };
    return weld(group(mesh(g), lid(rings[0]), lid(rings.at(-1))));
  };

  // Fuselage lines: [s, radius, height of the centre].
  const lines = [[0, .004, -.62], [.12, .32, -.61], [.4, .62, -.57], [.9, .95, -.48], [1.5, 1.22, -.38], [2.3, 1.47, -.25], [3.2, 1.69, -.12], [4.4, 1.87, -.03], [6, 1.975, 0], [24.5, 1.975, 0], [27, 1.86, .1], [29.5, 1.6, .33], [32, 1.2, .68], [34.5, .76, 1.03], [36.6, .38, 1.28], [L, .16, 1.38]];
  const line = s => { let i = 1; while (i < lines.length - 1 && lines[i][0] < s) i++; const a = lines[i - 1], b = lines[i], q = i > 1 ? lines[i - 2] : a, z = lines[Math.min(lines.length - 1, i + 1)], t = (s - a[0]) / (b[0] - a[0]), h = b[0] - a[0], f = c => { const m0 = (b[c] - q[c]) / (b[0] - q[0]) * h, m1 = (z[c] - a[c]) / (z[0] - a[0]) * h; return (2 * t ** 3 - 3 * t * t + 1) * a[c] + (t ** 3 - 2 * t * t + t) * m0 + (3 * t * t - 2 * t ** 3) * b[c] + (t ** 3 - t * t) * m1; }; return [f(1), f(2)]; };
  const skin = (s, a, off = 0) => { const [r, y] = s >= 6 && s <= 24.5 ? [1.975, 0] : line(s); return [Math.sin(a) * (r + off), y + Math.cos(a) * (r + off) * 1.045, Z(s)]; }; // a = 0 is the top, PI/2 is +x
  const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n), hull = (s0, s1, n, a0 = 0, a1 = TAU, off = 0, m = 48) => loft(steps(s0, s1, n).map(s => (a1 - a0 > 6.2 ? steps(a0, a1, m).slice(0, -1) : steps(a0, a1, m)).map(a => skin(s, a, off))), { shut: a1 - a0 > 6.2 });
  const S0 = 16.2, S1 = 23.4, C = 9 * TAU / 48, RN = 1.55; // the roof section that comes off: from S0 to S1, C radians to each side of the top

  // Fuselage with the open section: outer and inner skin and black cut faces.
  const wall = .13, strip = (A, B) => loft([A, B], { shut: false });
  const body = weld(group(hull(RN, S0, 26), hull(S1, L, 26), hull(S0, S1, 4, C, TAU - C, 0, 30))), inner = hull(S0, S1, 1, C, TAU - C, -wall, 30);
  const cuts = weld(group(...[S0, S1].map(s => loft([steps(-C, C, 18).map(a => skin(s, a, 0)), steps(-C, C, 18).map(a => skin(s, a, -wall))], { shut: false })), ...[C, -C].map(a => strip(steps(S0, S1, 4).map(s => skin(s, a, 0)), steps(S0, S1, 4).map(s => skin(s, a, -wall))))), { kind: KIND.cut, tone: 0 });
  Object.assign(body.userData, { tone: .92 }); Object.assign(inner.userData, { tone: .6 });
  const bulk = weld(group(...[S0 + .01, S1 - .01].map(s => { const r = steps(0, TAU, 48).map(a => skin(s, a, -wall - .01)), g = new T.BufferGeometry(), p = []; for (let i = 0; i < 48; i++) p.push(0, 0, Z(s), ...r[i], ...r[i + 1]); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return mesh(g); })), { tone: .5 });
  const panes = []; for (let s = 6.6; s < 26.6; s += .533) for (const x of [-1, 1]) { const [r] = s >= 6 && s <= 24.5 ? [1.975] : line(s); panes.push([x * (r * .985), .3 + (s > 24.5 ? line(s)[1] : 0), Z(s)]); }
  const glass = weld(group(...[[-.98, -.62], [-.56, -.03], [.03, .56], [.62, .98]].map(([a, b]) => hull(2.32, 3.0, 3, a, b, .02, 6))), { tone: .08, kind: KIND.glass });
  const doors = [[5.1, .82], [27.3, .78]].flatMap(([s, w]) => [1, -1].map(x => hull(s, s + w, 3, ...(x > 0 ? [1.02, 1.98] : [TAU - 1.98, TAU - 1.02]), .015, 8))), exits = [14.1, 15.05].flatMap(s => [1, -1].map(x => hull(s, s + .52, 1, ...(x > 0 ? [1.2, 1.7] : [TAU - 1.7, TAU - 1.2]), .015, 5)));
  const hatches = weld(group(...doors, ...exits), { tone: .85 }), dome = at(turn(group(cyl(1.2, 1.2, .02, { tone: .35 }, 48), many(box(.05, .05, 1.9), [-.6, 0, .6].map(x => [x, .02, 0]), { tone: .6 })), Q, 0, 0), 0, -.37, Z(RN + .06));
  const blade = extrude([[-.2, 0], [.22, 0], [.02, .38], [-.12, .38]], .05), fairing = loft(steps(0, 1, 10).map(t => { const s = 11.4 + t * 9.4, h = Math.sin(Math.PI * t) ** .6; return steps(Q + .35, Q * 3 - .35, 14).map(a => [Math.sin(a) * (1.7 + .32 * h), -.35 + Math.cos(a) * (1.75 + .3 * h), Z(s)]); }), { shut: false });
  const seat = weld(group(at(box(.46, .1, .46), 0, .32, 0), at(turn(box(.46, .72, .09), .14, 0, 0), 0, .38, -.24), at(box(.4, .32, .06), 0, 0, 0))), seats = []; for (let i = 0; i < 8; i++) for (const x of [-1.42, -.93, -.44, .44, .93, 1.42]) seats.push([x, -.62, Z(S0 + .75 + i * .84)]);
  const fuselage = group(body, inner, cuts, bulk, glass, hatches, dome, many(box(.03, .34, .24), panes, { tone: .1, eachId: false }), at(box(3.55, .06, S1 - S0 - .04, { tone: .75 }), 0, -.68, Z((S0 + S1) / 2)), many(seat, seats, { tone: .35 }), many(turn(blade, 0, Q, 0).children[0].geometry.clone().rotateY(Q), [[0, 2.04, Z(8)], [0, 2.04, Z(12.4)]], { tone: .3 }), Object.assign(fairing, { userData: { tone: .8 } }));

  // Roof section with its frames, seen from outside.
  const roof = group(Object.assign(weld(group(hull(S0, S1, 4, -C, C, 0, 18))), { userData: { tone: .92 } }), Object.assign(hull(S0, S1, 1, -C, C, -.08, 18), { userData: { tone: .5 } }), weld(group(...[S0, S1].map(s => strip(steps(-C, C, 18).map(a => skin(s, a, 0)), steps(-C, C, 18).map(a => skin(s, a, -.08)))), ...[-C, C].map(a => strip(steps(S0, S1, 4).map(s => skin(s, a, 0)), steps(S0, S1, 4).map(s => skin(s, a, -.08))))), { kind: KIND.cut, tone: 0 }), weld(group(...[1, 2, 3, 4, 5].map(i => hull(S0 + i * 1.2 - .02, S0 + i * 1.2 + .02, 1, -C, C, .012, 18))), { tone: .5 }), at(cyl(.12, .12, .05, { tone: .3 }, 20), 0, 2.05, Z(19.8)));
  const zc = Z(19.8), low = o => at(group(o), 0, 0, -zc);

  // Antenna: two flat plates that turn on one base, and the cover above them.
  const plate = weld(group(cyl(.45, .45, .05, {}, 48), at(washer(.45, .4, .03, {}, 48), 0, .05, 0), ...[-3, -2, -1, 0, 1, 2, 3].map(i => at(box(.03, .02, Math.sqrt(.38 ** 2 - (i * .1) ** 2) * 2), i * .1, .05, 0)))), base = weld(group(at(slab(1.05, .05, 2.5, .5, {}, 12), 0, 0, 0), at(washer(.3, .2, .06, {}, 32), 0, .05, .55), at(washer(.3, .2, .06, {}, 32), 0, .05, -.55), at(box(.3, .1, .18), 0, .05, 0), ...[[.42, .7], [-.42, .7], [.42, -.7], [-.42, -.7]].map(([x, z]) => at(cyl(.05, .05, .08, {}, 10), x, .02, z * 1.35))));
  const antenna = group(Object.assign(base, { userData: { tone: .5 } }), many(plate, [[0, .12, .55, .5], [0, .12, -.55, -.7]], { tone: .85, accent: 1 }));
  const bump = loft(steps(0, 1, 14).map(t => { const h = Math.max(.02, Math.sin(Math.PI * Math.min(1, t * 1.12) ** .8) ** .6 * (1 - .25 * t)); return steps(-Q, Q, 18).map(a => [Math.sin(a) * .72 * h ** .8, Math.cos(a) * .36 * h, 1.6 - t * 3.4]); }), { shut: false });
  const cover = group(Object.assign(bump, { userData: { tone: .95 } }), at(slab(1.5, .03, 3.3, .7, { tone: .6 }, 12), 0, -.03, -.05));

  // Cabin network: server and three access points on one cable run.
  const point = weld(group(slab(.36, .07, .5, .06), at(cyl(.02, .02, .12, {}, 8), .1, .06, .2), at(cyl(.02, .02, .12, {}, 8), -.1, .06, .2))), net = group(many(point, [[0, 0, 2.6], [0, 0, 0], [0, 0, -2.6]], { tone: .9, accent: 2 }), weld(group(tube([[.24, .03, 2.7], [.36, .03, 2], [.36, .03, 0], [.36, .03, -2], [.5, .03, -3], [.75, .06, -3.1]], .03, {}, 40, 6), bar([.36, .03, 0], [.1, .03, 0], .025), bar([.36, .03, -2.5], [.1, .03, -2.6], .025)), { tone: .3 }), at(box(.45, .2, .6, { tone: .55 }), .95, -.05, -3.1), many(box(.4, .02, .03), [0, 1, 2, 3].map(i => [.95, .15, -3.3 + i * .12]), { tone: .15 }));

  // Wing in three bodies (slat, box, flap), so that the moving edges are drawn. x is the distance from the centre line.
  const plan = [[1.6, 6.3, 12.0, -1.15, .135], [6.4, 3.85, 14.55, -.72, .115], [16.55, 1.5, 19.9, .18, .1], [17.25, 1.15, 20.55, .42, .09], [17.7, .8, 21.15, 1.3, .08], [17.9, .55, 21.75, 2.5, .07]]; // x, chord, s of the leading edge, y, thickness
  const foil = (t, th) => .5 * th / .2 * (.2969 * Math.sqrt(t) - .126 * t - .3516 * t * t + .2843 * t ** 3 - .1036 * t ** 4) * 2, sec = ([x, c, s, y, th], a, b) => { const up = steps(a, b, 9).map(t => [x, y + foil(t, th) * c * .62, Z(s + t * c)]), dn = steps(b, a, 9).map(t => [x, y - foil(t, th) * c * .4 - .004, Z(s + t * c)]); return [...up, ...dn]; };
  const piece = (P, a, b, i0 = 0, i1 = P.length) => loft(P.slice(i0, i1).map(q => sec(q, a, b)), { caps: true }), lerp = (A, B, t) => A.map((v, i) => v + (B[i] - v) * t), mid = lerp(plan[1], plan[2], .72);
  const track = weld(revolve([[0, 0], [.11, .3], [.15, .9], [.1, 1.6], [0, 2.1]], { crease: .3 }, {}, 14)), wing = () => { const g = group(piece(plan, .13, .72), piece(plan.slice(0, 3), 0, .125), piece([plan[0], plan[1]], .73, 1), piece([plan[1], mid], .73, 1), piece([mid, plan[2]], .73, 1), piece(plan.slice(2), 0, .125), piece(plan.slice(2), .73, 1), ...[4.2, 8.6, 12.1].map(x => { const q = x < 6.4 ? lerp(plan[0], plan[1], (x - 1.6) / 4.8) : lerp(plan[1], plan[2], (x - 6.4) / 10.15); return at(turn(track.clone(), -Q, 0, 0), x, q[3] - .27 - q[4] * q[1] * .3, Z(q[2] + q[1] * .62)); })); [.9, .75, .7, .7, .6, .75, .7, .5, .5, .5].forEach((t, i) => { g.children[i].userData.tone = t; }); return g; };
  const flip = o => { o.updateMatrixWorld(true); const g = new T.Group(); o.traverse(m => { if (!m.isMesh) return; const h = m.geometry.clone().applyMatrix4(m.matrixWorld).scale(-1, 1, 1); if (h.index) { const a = h.index.array; for (let i = 0; i < a.length; i += 3) [a[i], a[i + 1]] = [a[i + 1], a[i]]; } g.add(mesh(h, m.userData)); }); return g; };

  // Engine: nacelle, fan, core and pylon. Local frame: intake to +z, centre line at the origin.
  const lay = o => turn(o, Q, 0, 0), fan = box(.025, .32, .6); fan.geometry.translate(0, -.16, 0).rotateZ(.95).translate(0, 0, .54);
  const engine = () => group(lay(group(revolve([[.88, 1.9], [.98, 1.97], [1.06, 1.85], [1.14, 1.3], [1.15, .5], [1.05, -.7], [.92, -1.3], [.86, -1.3], [.88, 1.1]], { crease: .4 }, { tone: .92 }, 56), at(washer(1.158, 1.12, .05, { tone: .4 }, 56), 0, .55, 0), many(fan, Array.from({ length: 18 }, (_, i) => [0, 1.55, 0, i * TAU / 18]), { tone: .5 }), at(cyl(.875, .875, .02, { tone: .05 }, 48), 0, 1.2, 0), revolve([[0, 1.86], [.12, 1.78], [.27, 1.42], [0, 1.42]], { crease: .3 }, { tone: .8 }, 32), revolve([[.62, -.9], [.6, -1.7], [.42, -2.3], [.38, -2.3], [.3, -1.2]], { crease: .4 }, { tone: .5 }, 40), revolve([[0, -1.2], [.3, -2.1], [.12, -2.8], [0, -2.95]], { crease: .4 }, { tone: .3 }, 28))), at(turn(extrude([[1.2, .95], [-1.0, 1.0], [-3.4, 1.52], [-3.4, 1.72], [-.4, 1.62], [.5, 1.32]], .3, { tone: .75 }), 0, -Q, 0), 0, 0, 0));

  // Tail surfaces with rudder and elevators.
  const fin = [[1.55, 5.6, 28.2, .13], [7.0, 2.0, 33.75, .1]].map(([y, c, s, th]) => (a, b) => { const p = steps(a, b, 8).map(t => [foil(t, th) * c * .5, y, Z(s + t * c)]); return [...p, ...p.map(([x, u, z]) => [-x - .004, u, z]).reverse()]; }), vtail = group(loft(fin.map(f => f(0, .7)), { caps: true }), loft(fin.map(f => f(.71, 1)), { caps: true }), at(turn(extrude([[-2.6, 0], [.4, 0], [.4, .62]], .16, {}), 0, Q, 0), 0, 1.65, Z(28.4)));
  [.9, .45, .8].forEach((t, i) => { vtail.children[i].userData.tone = t; });
  const stab = [[.55, 3.6, 31.2, .82, .1], [6.22, 1.25, 34.7, 1.38, .09]], htail = () => { const g = group(piece(stab, 0, .69), piece(stab, .7, 1)); g.children[0].userData.tone = .9; g.children[1].userData.tone = .65; return g; };

  // Nose: radome and the weather radar behind it.
  const nose = hull(0, RN, 10, 0, TAU, 0, 40); nose.userData.tone = .7;
  const radar = group(turn(cyl(.5, .5, .05, { tone: .9, accent: 1 }, 48), Q - .15, 0, 0), at(turn(cyl(.12, .16, .34, { tone: .4 }, 20), Q, 0, 0), 0, -.05, -.36), at(box(.5, .5, .08, { tone: .5 }), 0, -.3, -.42));

  const right = wing(), left = flip(wing()), wn = 'It lifts the aircraft and holds the fuel.', en = 'It moves the aircraft and drives a generator for the electronics.';
  return assembly({ id: meta.id, name: meta.name, dims: [35.8, 11, 37.57], parts: [
    { name: 'Antenna cover', note: 'This radome lets radio waves through and keeps the wind away from the antenna.', node: cover, at: [0, 2.17, zc], explode: [0, 11, 0] },
    { name: 'Satellite antenna', note: 'Two flat plates turn so that the beam follows the satellite.', node: antenna, at: [0, 2.08, zc], explode: [0, 9, 0] },
    { name: 'Roof section', note: 'The antenna is on top of the cabin with a clear view of the sky.', node: low(roof), at: [0, 0, zc], explode: [0, 6.5, 0] },
    { name: 'Cabin network', note: 'A server and access points give Wi-Fi to the passengers.', node: net, at: [0, 1.45, zc], explode: [0, 3, 0] },
    { name: 'Fuselage', note: 'The pressure cabin holds the passengers and the electronics below the floor.', node: fuselage, at: [0, 0, 0] },
    { name: 'Weather radar', note: 'It scans the sky ahead for rain and storms.', node: radar, at: [0, -.5, Z(1.25)], explode: [0, 0, 2.2] },
    { name: 'Nose cone', note: 'It protects the radar and lets its waves pass.', node: at(group(nose), 0, .5, -Z(1)), at: [0, -.5, Z(1)], explode: [0, 0, 4.6] },
    { name: 'Wing', note: wn, node: at(group(right), -1.6, 1.15, 0), at: [1.6, -1.15, 0], explode: [4, 0, 0] },
    { n: 8, name: 'Wing', note: wn, node: at(group(left), 1.6, 1.15, 0), at: [-1.6, -1.15, 0], explode: [-4, 0, 0], call: false },
    { n: 9, name: 'Engine', note: en, node: engine(), at: [5.75, -2.4, Z(13.6)], explode: [[0, 0, 5], [4, 0, 5], [4, -2, 5]] },
    { n: 9, name: 'Engine', note: en, node: engine(), at: [-5.75, -2.4, Z(13.6)], explode: [[0, 0, 5], [-4, 0, 5]], call: false },
    { n: 10, name: 'Fin and rudder', note: 'They keep the nose straight.', node: at(group(vtail), 0, -2.4, -Z(31)), at: [0, 2.4, Z(31)], explode: [0, 2.2, -3.8] },
    { n: 11, name: 'Tailplane', note: 'It keeps the aircraft level.', node: at(group(htail()), -.55, -.82, -Z(33)), at: [.55, .82, Z(33)], explode: [3.4, 0, 0] },
    { n: 11, name: 'Tailplane', note: 'It keeps the aircraft level.', node: at(group(flip(htail())), .55, -.82, -Z(33)), at: [-.55, .82, Z(33)], explode: [-5.4, 0, 0], call: false },
  ] });
};
