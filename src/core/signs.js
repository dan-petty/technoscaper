// Signs: models that turn to the reader, as in the diagrams, wherever the camera stands. Many signs are few meshes, one for each kind of surface.
/** kit: the building kit. label(owner): the words for the part under the pointer. */
export function signs({ T, group, pack, mesh, mergeGeometries }) {
  const spots = Array.from({ length: 32 }, () => new T.Vector4()), pieces = []; let used = 0;
  return { spots,
    /** A new place on the screen: a vector [x, y, z, size]; size 0 hides its models. */
    spot() { if (used === spots.length) throw new Error('too many signs'); return used++; },
    /** Put a model on a spot, moved by x, y, z in its own frame. owners: the objects that stand for it; the first one has the label. plain: a small mark with one thin outline. */
    put(o, spot, [x, y, z], owners = [], plain = false) {
      for (const m of pack(group(o)).children) if (m.isMesh) {
        const { kind = 0, accent = 0, idSpan = 1 } = m.userData, g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry; g.translate(x, y, z).setAttribute('aSpot', new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(spot), 1)); pieces.push({ key: `${kind}/${accent}/${plain}`, d: { kind, accent, plain }, g, ids: idSpan, owners: owners.filter(Boolean) });
      }
    },
    /** The meshes. Each owner gets the list of its parts in userData.stands. */
    build(label) {
      return group(...[...new Set(pieces.map(p => p.key))].map(key => {
        const mine = pieces.filter(p => p.key === key), who = []; for (const p of mine) { const a = p.g.attributes.aId, at = (p.at = who.length); for (let i = 0; i < a.count; i++) a.array[i] += at; for (let i = 0; i < p.ids; i++) who.push(p.owners[0]); }
        const m = mesh(mergeGeometries(mine.map(p => p.g)), { ...mine[0].d, tone: 0, spots, cast: false, idSpan: who.length, label: label && (i => label(who[i])) }); m.frustumCulled = false;
        for (const p of mine) for (const o of new Set(p.owners)) { const l = (o.userData.stands ??= []), last = l.at(-1); if (last?.mesh === m && last.at + last.n === p.at) last.n += p.ids; else l.push({ mesh: m, at: p.at, n: p.ids }); }
        return m;
      }));
    },
  };
}
