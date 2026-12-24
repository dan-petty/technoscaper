// Test bench for styles: every kind of surface, tone and line role in one small scene. Not part of the product.
import { icon } from '../parts/icons-tech.js';

/** The icons of the diagrams on their tiles: arg=server.router.pod, with `~` in front for a sheet without names. */
function sheet(kit, arg) {
  const { T, group, at, slab } = kit, quiet = arg.startsWith('~'), list = arg.replace('~', '').split('.'), n = list.length, cols = Math.ceil(Math.sqrt(n * 1.6)), rows = Math.ceil(n / cols), root = new T.Group(), G = 2.1;
  // the grid stands along the picture and not along the axes, so that nothing hides anything
  const spot = i => { const x = (i % cols - (cols - 1) / 2) * G, y = (Math.floor(i / cols) - (rows - 1) / 2) * G, c = Math.SQRT1_2; return [x * c + y * c * 1.9, -x * c + y * c * 1.9]; };
  list.forEach((name, i) => { const [x, z] = spot(i); root.add(at(group(slab(1.34, .1, 1.34, .06, { tone: .95 }), at(icon(kit, name), 0, .1, 0)), x, 0, z)); });
  return { root, caption: 'Icons', view: { target: [0, .4, 0], height: rows * G * 1.12 + .6, aspect: cols / rows * .9 }, radius: 20, callouts: () => list.map((name, i) => ({ n: i + 1, text: quiet ? '' : name, at: () => new T.Vector3(spot(i)[0], .5, spot(i)[1]) })) };
}

export default {
  async build({ kit, arg }) {
    if (arg) return sheet(kit, arg);
    const { T, KIND, Links, mesh, group, at, box, cyl, ball, revolve, lattice, dish, many, ghost, circle, tube } = kit, root = new T.Group(), N = 60, W = 12;
    const hgt = (x, z) => Math.max(-1.6, 1.1 * Math.sin(x * .5 + 1) * Math.cos(z * .4) + (x + 1.5) * .28), g = new T.PlaneGeometry(W, W, N, N).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hgt(p.getX(i), p.getZ(i))); g.computeVertexNormals();
    root.add(mesh(g, { kind: KIND.ground, tone: .8 }));
    const wall = f => { const pos = [], idx = []; for (let i = 0; i <= N; i++) { const [x, z] = f(-W / 2 + W * i / N); pos.push(x, hgt(x, z), z, x, -3, z); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); } } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setIndex(idx); q.computeVertexNormals(); return mesh(q, { kind: KIND.cut, tone: 0 }); }; root.add(wall(t => [t, W / 2]), wall(t => [W / 2, -t]));
    root.add(at(box(W * .998, .02, W * .998, { kind: KIND.water, tone: .6, cast: false }), 0, -.35, 0));
    const w = []; for (let i = 0; i < 60; i++) { const x = 1.2 + (i * 7 % 23) / 5, z = -5 + (i * 11 % 37) / 5; w.push([x, hgt(x, z) - .1, z, 0, .35, .3 + (i * 13 % 9) / 7, .35]); } root.add(many(box(1, 1, 1).geometry, w, { tone: .85, label: { name: 'Buildings' } }));
    root.add(at(lattice(.8, .2, 4, 8, .025, { tone: .4 }), 4.8, hgt(4.8, 3.8), 3.8), at(cyl(.5, .5, 1.6, { tone: .5 }), 2.6, hgt(2.6, 4.4), 4.4)); const d = group(at(cyl(.12, .2, .9, { tone: .5 }), 0, 0, 0), at(dish(1, .35, .05, { tone: .95 }), 0, 1.1, 0)); d.children[1].rotation.set(.6, 0, .5); root.add(at(d, 0, hgt(0, 4.6), 4.6));
    const cut = revolve([[.5, 0], [1, 0], [1, 1.6], [.5, 1.6]], { open: Math.PI * .6 }, { tone: .7 }); root.add(at(cut, -3.4, 2.4, 1), at(ball(.45, { tone: .1 }), -3.4, 3, 1), at(cyl(.3, .3, .6, { tone: .3, accent: 1 }), -3.4, 5, 1));
    root.add(new Links([[[-3.4, 1, 1], [-3.4, 2.4, 1]], [[-3.4, 4, 1], [-3.4, 5, 1]]], 'assembly'), new Links([[[-6, -1, -3], [-3, -1.2, -1], [0, -.8, 1], [2.6, .8, 4.4]]], 'fibre'), new Links([[[4.8, 5.4, 3.8], [0, 7, 0], [-4, 7.6, -4]]], 'radio'), new Links([circle(6.4, 6.4)], 'orbit'), new Links([[[1, 1.6, -4], [3, 2.4, -1], [4.8, 3, 3.8]]], 'signal'));
    const gh = at(ghost(box(2.4, 2, 2.4)), 3, 3, -3); root.add(gh, at(box(.5, .3, .5, { kind: KIND.signal, tone: .5 }), 4, 2.6, -4), at(box(.9, .6, .05, { kind: KIND.screen, tone: .2 }), 1.4, 2.6, 3), at(box(1.4, 1.2, .06, { kind: KIND.glass, tone: .9 }), -1, 2, 5));
    return { root, caption: 'Bench: every surface kind and line role', view: { target: [0, 1.4, 0], height: 14.5 }, radius: 11, callouts: () => [{ n: 1, text: 'Lattice mast', at: () => new T.Vector3(4.8, 4, 3.8) }, { n: 2, text: 'Earth station', at: () => new T.Vector3(0, 1.6, 4.6) }, { n: 3, text: 'Cut ring', sub: 'section face', at: () => new T.Vector3(-3.4, 3.2, 1) }, { n: 4, text: 'Sea cable', at: () => new T.Vector3(-3, -1.2, -1) }] };
  },
};
