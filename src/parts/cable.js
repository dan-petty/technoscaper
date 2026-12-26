// Double armoured submarine fibre cable, cut back in steps. Layers, wire counts, wire sizes and lay lengths are
// those of the Alcatel-Lucent OALC-4 DA cable (37.5 mm). The copper tube and bedding thickness fill the space that is left.
export const meta = {
  id: 'cable', name: 'Submarine cable', tier: 'Seabed',
  caption: 'Submarine cable: steel, copper and plastic around a few glass fibers that carry the data',
  source: ['https://assets.gov.ie/79616/66f6b68c-4554-426d-b086-cca8a6f4c56b.pdf', 'https://www.ic72.com/pdf_file/o/611053.pdf'],
  view: { height: .21, radius: .3, target: [.075, 0, .055] },
};
const mm = .001;
/**
 * A layer of wires laid in a helix about y, from y0 to y1, with flat cut ends. R: radius of the wire centres,
 * r: wire radius (rt: half width along the circle, for flat yarn), lay: length of one turn. The sections are
 * horizontal, which is exact enough for a long lay.
 */
export function wires({ T, KIND, many, group }, { R, r, rt = r, n, lay, y0, y1, seg = 12, sides = 10, hand = -1, skip = () => false }, hint = {}) {
  const pos = [], nor = [], idx = [], phi = y => hand * 2 * Math.PI * y / lay;
  for (let i = 0; i <= seg; i++) {
    const y = y0 + (y1 - y0) * i / seg, c = Math.cos(phi(y)), s = Math.sin(phi(y));
    for (let j = 0; j <= sides; j++) { const a = 2 * Math.PI * j / sides, u = Math.cos(a), v = Math.sin(a), d = R + r * u, l = Math.hypot(u / r, v / rt); pos.push(d * c - rt * v * s, y, d * s + rt * v * c); nor.push((u / r * c - v / rt * s) / l, 0, (u / r * s + v / rt * c) / l); if (i && j) { const k = i * (sides + 1) + j, q = k - sides - 1; idx.push(q - 1, k - 1, q, q, k - 1, k); } }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  const cap = new T.CircleGeometry(.999, sides * 2).scale(r, rt, 1).rotateX(-Math.PI / 2).rotateY(-phi(y1)).translate(R * Math.cos(phi(y1)), y1, R * Math.sin(phi(y1)));
  const where = Array.from({ length: n }, (_, i) => i).filter(i => !skip(i)).map(i => [0, 0, 0, i * 2 * Math.PI / n]);
  return group(many(g, where, hint), many(cap, where, { kind: KIND.cut, tone: 0 }));
}
/** Tube wall from y0 to y1 with a cut face at the y1 end. */
export function wall({ revolve, group, mesh, T, KIND }, R, r, y0, y1, hint, seg = 64) {
  return group(revolve([[r, y0], [R, y0], [R, y1], [r, y1]], {}, hint, seg), mesh(new T.RingGeometry(r, R, seg).rotateX(-Math.PI / 2).translate(0, y1 + (R - r) * .004, 0), { kind: KIND.cut, tone: 0 }));
}
/** Short length of armoured cable about y for other models, from y = 0 to len, with its end cut back in steps. */
export function stub(k, len, { R = .01875, step = .06 } = {}) {
  const { cyl, at, group } = k, s = R / .01875;
  return group(cyl(R, R, len - step * 2, { tone: .15 }, 20), at(cyl(R * .86, R * .86, step * .7, { tone: .75 }, 20), 0, len - step * 2, 0), at(cyl(.0085 * s, .0085 * s, step * .7, { tone: .95 }, 16), 0, len - step * 1.3, 0), at(cyl(.0042 * s, .0042 * s, step * .6, { tone: .6, accent: 1 }, 12), 0, len - step * .6, 0));
}

/** The way of the cable on the ground, in meters: straight at the thick end, and then a curve that gets tighter as the cable gets thinner. s: the way along the cable, turn: the whole angle. Returns s => [x, z, cos, sin] of the direction. */
function curl(turn, from = .045, to = .305, n = 160) {
  const h = (to - from) / n, all = [[from, 0, 1, 0]]; let x = from, z = 0; const at = i => turn * (i / n) ** 2;
  for (let i = 1; i <= n; i++) { const m = at(i - .5), a = at(i); x += Math.cos(m) * h; z += Math.sin(m) * h; all.push([x, z, Math.cos(a), Math.sin(a)]); }
  return s => { if (s <= from) return [s, 0, 1, 0]; const q = (s - from) / h, i = Math.min(n, Math.floor(q)), [x, z, c, v] = all[i], d = (q - i) * h; return [x + c * d, z + v * d, c, v]; };
}

/** What a cable of layers needs, in mm: W: a layer of wires, P: a wall that can bend, layer: a part that lies along the curve. turn: the angle of the whole curve, nest: how far a layer stays inside the one before it. */
export function layers(k, TURN = 3.5, NEST = 3) {
  const { group, KIND, pack, revolve, mesh, T } = k;
  const W = (R, r, n, lay, y0, y1, hint, more) => wires(k, { R: R * mm, r: r * mm, n, lay: lay * mm, y0: y0 * mm, y1: y1 * mm, ...more }, hint);
  const P = (R, r, y0, y1, hint, seg = 64) => { const n = Math.ceil((y1 - y0) / 3), y = Array.from({ length: n + 1 }, (_, i) => (y0 + (y1 - y0) * i / n) * mm); return group(revolve([...y.map(v => [R * mm, v]), ...y.reverse().map(v => [r * mm, v])], {}, hint, seg), mesh(new T.RingGeometry(r * mm, R * mm, seg).rotateX(-Math.PI / 2).translate(0, y1 * mm + (R - r) * mm * .004, 0), { kind: KIND.cut, tone: 0 })); }; // rings along the wall, so that it can bend
  // Each layer: name, note, body, and where it begins and ends when the cable is whole. Taken apart, each layer begins at the end of the one before it.
  let end = null; const layer = (name, note, o, y0, y1) => {
    const out = end === null ? 0 : end - NEST - y0, node = pack(o), sets = []; end = y1 + out; node.traverse(m => { if (m.isMesh) sets.push([m.geometry, m.geometry.attributes.position.array.slice(), m.geometry.attributes.normal.array.slice()]); });
    return { name, note, node, bend: t => { const way = curl(TURN * t), go = out * t * mm; for (const [g, p, n] of sets) { const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < p.length; i += 3) { const [x, z, c, s] = way(p[i + 1] + go), v = p[i + 2], a = n[i + 1], b = n[i + 2]; P.array[i] = x - s * v; P.array[i + 1] = -p[i]; P.array[i + 2] = z + c * v; N.array[i] = c * a - s * b; N.array[i + 1] = -n[i]; N.array[i + 2] = s * a + c * b; } P.needsUpdate = N.needsUpdate = true; g.computeBoundingBox(); g.computeBoundingSphere(); } } };
  };
  return { W, P, layer };
}

export default k => {
  const { group, turn, tube, assembly } = k, { W, P, layer } = layers(k);
  // The yarns lie on a plain sleeve, so that no gap shows between them. One yarn in ten is a colored marker.
  const yarn = (R0, R1, n, y0, y1, turns) => { const r = (R1 - R0) / 2 - .04, R = R1 - r, more = { hand: 1, seg: 18, sides: 10, rt: Math.PI * R / n * mm }; return [P(R + r * .4, R0, y0, y1, { tone: .05 }), W(R, r, n, turns, y0, y1, { tone: .16 }, { ...more, skip: i => i % 10 === 0 }), W(R, r, n / 10, turns, y0, y1, { tone: .8, accent: 1 }, more)]; };
  // Second vault layer: large and small wires in turn, so that they pack round eight inner wires.
  const v2 = group(W(3.08, .66, 8, 150, 152, 177, { tone: .65 }), turn(W(3.2, .5, 8, 150, 152, 177, { tone: .65 }), 0, Math.PI / 8, 0));
  const fib = group(Array.from({ length: 8 }, (_, i) => { const a = i * 2.4, r = .2 + .5 * Math.sqrt((i + .5) / 8), s = Math.sin(a), c = Math.cos(a), f = (y, q) => [s * q * mm, y * mm, c * q * mm]; return tube([f(201, r), f(211, r), f(221, r * 3.5), f(232, r * 10), f(243 + (i * 5 % 7), r * 18)], .14 * mm, { tone: .9, accent: 1 + i % 3 }, 18, 6); }));
  return assembly({ id: 'cable', name: 'Submarine cable', dims: [.25, .0375, .0375], parts: [
    layer('Outer serving', 'Polypropylene yarn and bitumen hold the armor together and slow down corrosion.', group(yarn(16.85, 18.75, 30, 0, 62, 210)), 0, 62),
    layer('Outer armor', '24 galvanized steel wires protect the cable from anchors, fishing gear and rocks.', W(15.1, 1.7, 24, 510, 48, 84, { tone: .7 }), 48, 84),
    layer('Inner serving', 'A bed of polypropylene yarn between the two layers of armor.', group(yarn(11.95, 13.35, 30, 73, 98, 150)), 73, 98),
    layer('Inner armor', '18 galvanized steel wires add strength for shallow water.', W(10.2, 1.7, 18, 470, 90, 120, { tone: .7 }), 90, 120),
    layer('Insulating sheath', 'Polyethylene insulates the power conductor from the sea.', P(8.5, 4.35, 109, 142, { tone: .97 }), 109, 142),
    layer('Copper conductor', 'A welded copper tube carries the current that powers the repeaters.', P(4.3, 3.75, 134, 160, { tone: .55, accent: 2 }, 48), 134, 160),
    layer('Outer vault', '16 steel wires in two sizes lock together like an arch against the water pressure.', v2, 152, 177),
    layer('Inner vault', 'Eight steel wires around the fiber tube carry most of the pull with the outer vault.', W(1.87, .7, 8, 120, 170, 193, { tone: .65 }), 170, 193),
    layer('Fiber tube', 'A steel tube filled with jelly, in which the fibers lie loose.', P(1.15, .9, 186, 209, { tone: .85 }, 32), 186, 209),
    layer('Optical fibers', 'Each pair of glass fibers carries data in both directions as light.', fib, 201, 247),
  ] });
};
