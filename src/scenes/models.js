// Gallery of the technology models, for checking them. Not part of the product. arg: a file of src/parts/tech, or file.id for one model.
import { load } from '../parts/tech/index.js';
export default {
  async build({ kit, data, arg }) {
    const [file, one] = (arg || 'computing-a').split('.'), { T, box, at, group } = kit, src = await load(file), items = (await data(`tech/${file.split('-')[0]}`)).items, root = new T.Group(), ids = Object.keys(src).filter(i => !one || i === one), n = one ? 1 : Math.ceil(Math.sqrt(ids.length * 1.3)), P = 1.75, spots = [];
    ids.forEach((id, i) => { const it = items.find(x => x.id === id), x = (i % n - (n - 1) / 2) * P, z = (Math.floor(i / n) - (Math.ceil(ids.length / n) - 1) / 2) * P; let m; try { m = src[id](kit); } catch (e) { console.error(`${id}: ${e.message}`); return; }
      const b = new T.Box3().setFromObject(m), s = b.getSize(new T.Vector3()); let meshes = 0, tris = 0; m.traverse(o => { if (o.isMesh && !o.isLinks) { meshes++; tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 * (o.count || 1); } });
      if (b.min.y < -.01 || s.x > 1.25 || s.z > 1.25 || s.y > 1.7 || s.x < .5 && s.z < .5 || meshes > 8 || tris > 12000) console.warn(`${id}: size ${s.toArray().map(v => v.toFixed(2))}, bottom ${b.min.y.toFixed(2)}, ${meshes} meshes, ${Math.round(tris)} triangles`);
      const g = at(group(at(box(1.3, .1, 1.3, { tone: .8 }), 0, -.1, 0), m), x, 0, z); g.userData = { era: it?.generation, part: { name: it?.name || id } }; root.add(g); spots.push([it?.name || id, g]); });
    return { root, title: file, caption: `${ids.length} models in ${file}`, radius: n * P + 3, view: kit.framing(spots.map(([, g]) => new T.Box3().setFromObject(g)), Math.PI / 4, Math.acos(1 / Math.sqrt(3)), one ? [.5, .3, .3] : [1.5, .2, .2]), callouts: () => spots.map(([name, g], i) => ({ n: i + 1, text: name, at: () => new T.Vector3(g.position.x + .5, 0, g.position.z + .5) })) };
  },
};
