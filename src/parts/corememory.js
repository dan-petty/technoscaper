// A plane of magnetic core memory, in millimeters. A real plane of this size, 108 mm wide, had 64 x 64 rings. Here are 16 x 16 larger ones, so that each ring and wire shows.
import { rect, plan } from './plan.js';
export const meta = {
  id: 'corememory', name: 'Core memory plane', tier: '1960s',
  caption: 'A plane of core memory: each ring holds one bit. A real one of this size had 64 by 64 rings, and here are 16 by 16.',
  source: ['https://en.wikipedia.org/wiki/Magnetic-core_memory'],
  view: { height: .3, radius: .34, target: [0, .05, 0] },
};
export default k => {
  const { T, group, at, box, cyl, many, tube, assembly } = k, { flat, part } = plan(k), N = 16, G = 5.2, W = 108, c = i => (i - (N - 1) / 2) * G, all = Array.from({ length: N }, (_, i) => i), EDGE = 47;
  const ring = new T.TorusGeometry(1.8, .45, 6, 16), odd = [], even = []; for (const i of all) for (const j of all) ((i + j) % 2 ? odd : even).push([c(i), 0, c(j), (i + j) % 2 ? Math.PI / 4 : -Math.PI / 4]);
  const wires = (y, along) => { const g = new T.CylinderGeometry(.24, .24, 2 * EDGE, 6); g.rotateZ(Math.PI / 2); return many(g, all.map(i => (along === 'x' ? [0, y, c(i)] : [c(i), y, 0, Math.PI / 2])), { tone: along === 'x' ? .75 : .45, ...(along === 'x' && { accent: 2 }), eachId: false }); };
  const pins = (axis, hint) => many(box(.9, 2.4, .9), all.flatMap(i => [-1, 1].map(s => (axis === 'x' ? [s * EDGE, 0, c(i)] : [c(i), 0, s * EDGE]))), hint);
  const frame = () => group(flat(rect(W, W, 3), 4, { tone: .55 }, [rect(88, 88, 2)]), many(cyl(1.7, 1.7, .4, {}, 14), [[-50, 4, -50], [50, 4, -50], [-50, 4, 50], [50, 4, 50]], { tone: .1 }));
  // The sense wire goes through every ring on one long diagonal path. The inhibit wire goes to and fro beside the Y wires.
  const path = []; for (let d = -(N - 1); d < N; d += 1) { const run = all.filter(i => i - d >= 0 && i - d < N).map(i => [c(i), 0, c(i - d)]); if (run.length > 1) path.push(...(d % 2 ? [run[0], run.at(-1)] : [run.at(-1), run[0]])); }
  const fro = all.flatMap(i => (i % 2 ? [[c(i), 0, EDGE - 4], [c(i), 0, 4 - EDGE]] : [[c(i), 0, 4 - EDGE], [c(i), 0, EDGE - 4]])), line = (pts, r, hint) => { const p = new T.CurvePath(); for (let i = 1; i < pts.length; i++) p.add(new T.LineCurve3(new T.Vector3(...pts[i - 1]), new T.Vector3(...pts[i]))); return group(pts.slice(1).map((q, i) => k.bar(pts[i], q, r, hint, 5))); };
  return assembly({ id: 'corememory', name: 'Core memory plane', dims: [.108, .008, .108], parts: [
    part('Sense wire', 'One wire through all the rings. It feels the pulse when a ring flips.', group(line(path, .2, { tone: .5, accent: 1 })), [0, 5.2, 0], [0, 122, 0]),
    part('X wires', 'Each one goes through a whole row of rings and carries half of the needed current.', group(wires(0, 'x'), pins('x', { tone: .85 })), [0, 4.4, 0], [0, 92, 0]),
    part('Magnetic rings', 'Each ring keeps one bit as the direction of its magnetism, also without power.', group(many(ring, even, { tone: .15 }), many(ring, odd, { tone: .3 })), [0, 4, 0], [0, 62, 0]),
    part('Y wires', 'They cross the X wires. Only the ring where two live wires meet gets the full current.', group(wires(0, 'z'), pins('z', { tone: .85 })), [0, 3.6, 0], [0, 36, 0]),
    part('Inhibit wire', 'It can hold back one half of the current, so that the ring stays at 0 during a write.', group(line(fro.map(([x, y, z]) => [x + .9, y, z]), .2, { tone: .6, accent: 3 })), [0, 2.8, 0], [0, 14, 0]),
    part('Frame', 'Holds the mat of wires tight. Pins on its edge connect the wires to the next plane.', frame(), [0, 0, 0]),
    part('Next plane', 'One plane holds one bit of each word. A stack has as many planes as a word has bits.', group(frame(), at(wires(4, 'x'), 0, 0, 0), wires(3.6, 'z'), many(ring, even.map(([x, , z, r]) => [x, 4, z, r]), { tone: .15, eachId: false }), many(ring, odd.map(([x, , z, r]) => [x, 4, z, r]), { tone: .3, eachId: false })), [0, -7, 0], [0, -34, 0]),
  ] });
};
