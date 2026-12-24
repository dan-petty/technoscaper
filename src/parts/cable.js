// Double armoured submarine fibre cable, cut back in steps. Layers, wire counts, wire sizes and lay lengths are
// those of the Alcatel-Lucent OALC-4 DA cable (37.5 mm). The copper tube and bedding thickness fill the space that is left.
export const meta = {
  id: 'cable', name: 'Submarine cable', tier: 'Seabed',
  caption: 'Submarine cable: steel, copper and plastic around a few glass fibers that carry the data',
  source: ['https://assets.gov.ie/79616/66f6b68c-4554-426d-b086-cca8a6f4c56b.pdf', 'https://www.ic72.com/pdf_file/o/611053.pdf'],
  view: { height: .197, radius: .25, target: [-.055, 0, .025] },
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

export default k => {
  const { group, turn, tube, at, KIND, assembly } = k, lay = o => turn(group(o), 0, 0, -Math.PI / 2);
  const W = (R, r, n, lay, y0, y1, hint, more) => wires(k, { R: R * mm, r: r * mm, n, lay: lay * mm, y0: y0 * mm, y1: y1 * mm, ...more }, hint), P = (R, r, y0, y1, hint, seg) => wall(k, R * mm, r * mm, y0 * mm, y1 * mm, hint, seg);
  // The yarns lie on a plain sleeve, so that no gap shows between them. One yarn in ten is a colored marker.
  const yarn = (R0, R1, n, y0, y1, turns) => { const r = (R1 - R0) / 2 - .04, R = R1 - r, more = { hand: 1, seg: 18, sides: 10, rt: Math.PI * R / n * mm }; return [P(R + r * .4, R0, y0, y1, { tone: .05 }), W(R, r, n, turns, y0, y1, { tone: .16 }, { ...more, skip: i => i % 10 === 0 }), W(R, r, n / 10, turns, y0, y1, { tone: .8, accent: 1 }, more)]; };
  const serving = group(yarn(16.85, 18.75, 30, 0, 62, 210)), arm2 = W(15.1, 1.7, 24, 510, 48, 84, { tone: .7 }), bed = group(yarn(11.95, 13.35, 30, 73, 98, 150)), arm1 = W(10.2, 1.7, 18, 470, 90, 120, { tone: .7 });
  const sheath = P(8.5, 4.35, 109, 142, { tone: .97 }), copper = P(4.3, 3.75, 134, 160, { tone: .55, accent: 2 }, 48);
  // Second vault layer: large and small wires in turn, so that they pack round eight inner wires.
  const v2 = group(W(3.08, .66, 8, 150, 152, 177, { tone: .65 }), turn(W(3.2, .5, 8, 150, 152, 177, { tone: .65 }), 0, Math.PI / 8, 0)), v1 = W(1.87, .7, 8, 120, 170, 193, { tone: .65 }), steel = P(1.15, .9, 186, 209, { tone: .85 }, 32);
  const fib = group(Array.from({ length: 8 }, (_, i) => { const a = i * 2.4, r = .2 + .5 * Math.sqrt((i + .5) / 8), s = Math.sin(a), c = Math.cos(a), f = (y, q) => [s * q * mm, y * mm, c * q * mm]; return tube([f(201, r), f(211, r), f(221, r * 3.5), f(232, r * 10), f(243 + (i * 5 % 7), r * 18)], .14 * mm, { tone: .9, accent: 1 + i % 3 }, 18, 6); }));
  // x is where a part stands at explode .8, so that both rows are clear at .8 and at 1. The core parts share one start
  // point, so that their dashed lines coincide: out of the cut end, down, and back below the armor.
  const mid = .0145, e = .062, drop = .054, C = e + drop, set = o => at(lay(o), -.111, 0, 0), row = (o, x) => ({ node: set(o), explode: [x / .8, 0, 0] });
  const core = (o, x) => ({ node: at(group(set(o)), -mid, 0, 0), at: [mid, 0, 0], explode: [[e, 0, 0], [e, -drop, 0], [e - (e + .2 * C - x) / .8, -drop, 0]] });
  return assembly({ id: 'cable', name: 'Submarine cable', dims: [.24, .0375, .0375], parts: [
    { name: 'Outer serving', note: 'Polypropylene yarn and bitumen hold the armor together and slow down corrosion.', ...row(serving, -.054) },
    { name: 'Outer armor', note: '24 galvanized steel wires protect the cable from anchors, fishing gear and rocks.', ...row(arm2, -.015) },
    { name: 'Inner serving', note: 'A bed of polypropylene yarn between the two layers of armor.', ...row(bed, .0174) },
    { name: 'Inner armor', note: '18 galvanized steel wires add strength for shallow water.', ...row(arm1, .0433) },
    { name: 'Insulating sheath', note: 'Polyethylene insulates the power conductor from the sea.', ...core(sheath, -.15) },
    { name: 'Copper conductor', note: 'A welded copper tube carries the current that powers the repeaters.', ...core(copper, -.132) },
    { name: 'Outer vault', note: '16 steel wires in two sizes lock together like an arch against the water pressure.', ...core(v2, -.118) },
    { name: 'Inner vault', note: 'Eight steel wires around the fiber tube carry most of the pull with the outer vault.', ...core(v1, -.106) },
    { name: 'Fiber tube', note: 'A steel tube filled with jelly, in which the fibers lie loose.', ...core(steel, -.096) },
    { name: 'Optical fibers', note: 'Each pair of glass fibers carries data in both directions as light.', ...core(fib, -.088) },
  ] });
};
