// The head offices on the globe: each company is a small model of what it is known for, on its own plate. The models turn to the reader, as in the
// diagrams, so that they are easy to know from every side of the globe. All of them together are a few meshes, whatever their number.
import { all as icons } from '../parts/icons-tech.js';
import { axes, ISO } from '../core/engine.js';
import { km } from './hubs.js';
import { spread, untangle } from '../core/spread.js';
import { signs } from '../core/signs.js';

/** What stands for a company: a thing that it makes, sells or runs. No logos. */
export const MODEL = { apple: 'phone', microsoft: 'browser', alphabet: 'lens', nvidia: 'gpu', amazon: 'parcel', broadcom: 'switch', meta: 'users', micron: 'cache', tesla: 'car', spacex: 'rocket', amd: 'chip', walmart: 'cart', anthropic: 'model', cisco: 'router', palantir: 'chart', costco: 'store', paloalto: 'wall', intel: 'chip', ti: 'dip', crowdstrike: 'shield', netflix: 'video', amgen: 'flask', applied: 'wafer', linde: 'gas', lam: 'wafer', kla: 'laser', qualcomm: 'mast', adi: 'dip', marvell: 'chip', seagate: 'drive', wdc: 'drive', ibm: 'server', arista: 'switch', oracle: 'database', amphenol: 'plug', accenture: 'computer', tsmc: 'wafer', openai: 'model', samsung: 'phone', databricks: 'database' };
const TILE = 1.12, RIM = .06, FOOT = .1, MANY = 4, OPEN = 2, OUT = 1.3; // MANY: a larger region shows one model of each group until the view is OPEN times as close. OUT: the models float in front of the globe, so that it cannot cut them

/** on(lon, lat, r): a point on the globe. still: no movement, so the places are final at once. */
export function offices({ kit, eng, still }, firms, on, land) {
  const { T, Links, slab } = kit, crowd = signs(kit), root = new T.Group(), order = firms.groups.map(g => g.id), rank = c => Math.min(c.nasdaq || 99, c.tech || 99) /* the place in an index: 1 is the largest */, sorted = l => [...l].sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group) || rank(a) - rank(b));
  const variants = [], stem = new Links([], 'assembly', { hidden: 0 }), tag = label => { const o = new T.Object3D(); o.userData = { label }; root.add(o); return o; };
  /** One plate with models on it, as one sign. */
  const plate = (list, tagOf, home, share) => {
    const n = list.length, cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols), w = cols * TILE + RIM * 2, d = rows * TILE + RIM * 2, spot = crowd.spot(), one = n === 1; crowd.put(slab(w, FOOT, d, .16, { tone: .8 }), spot, [0, 0, 0], [one ? tagOf(list[0]) : home]);
    list.forEach((c, i) => crowd.put((icons[MODEL[c.id]] || icons.building)(kit), spot, one ? [0, FOOT, 0] : [(i % cols + .5 - cols / 2) * TILE, FOOT, (Math.floor(i / cols) + .5 - rows / 2) * TILE], [tagOf(c), groups.get(c.group).tag, home]));
    variants.push({ share, half: [w / 2, d / 2], size: 0, at: crowd.spots[spot] }); return variants.at(-1);
  };
  const groups = new Map(firms.groups.map(g => [g.id, { ...g, n: firms.companies.filter(c => c.group === g.id).length, tag: tag({ name: g.name }) }])), homeOf = new Map(), stack = c => ({ scene: 'stack', arg: c.id });
  const homes = [...firms.homes.map(h => ({ ...h, list: firms.companies.filter(c => c.home === h.id) })), ...firms.companies.filter(c => !c.home).map(c => ({ id: c.id, name: c.name, list: [c] }))].map(({ id, name, list }) => {
    const n = list.length, lat = list.reduce((s, c) => s + c.lat, 0) / n, lon = list.reduce((s, c) => s + c.lon, 0) / n, door = n > 1 ? { scene: 'stack', arg: `all-${id}` } : stack(list[0]), all = sorted(list), far = Math.ceil(Math.max(...list.flatMap(a => list.map(b => km(a, b)))) / 10) * 10;
    const home = n > 1 ? tag({ name, note: `${n} of the ${firms.companies.length} head offices stand within ${far} km of each other.`, enter: door }) : null, own = new Map(all.map(c => [c, tag({ name: c.name, note: `${groups.get(c.group).name}. Head office in ${c.city}. The drawing opens its technology stack.`, enter: stack(c) })]));
    const h = { name, list: all, node: home || own.get(all[0]), enter: door, foot: new T.Vector3(...on(lon, lat, land)), x: 0, y: 0, now: null }; for (const t of [h.node, ...own.values()]) homeOf.set(t, h); h.open = plate(all, c => own.get(c), home, n > 1 ? .8 : 1);
    if (n > MANY) { const some = firms.groups.map(g => all.filter(c => c.group === g.id)).filter(l => l.length).sort((a, b) => b.length - a.length).slice(0, 4).map(l => l[0]); h.shut = plate(sorted(some), () => home, home, .8); }
    return Object.assign(h, { sub: n === 1 ? list[0].city : n < 5 ? [...list].sort((a, b) => rank(a) - rank(b)).map(c => c.name).join(', ') : `${n} head offices`, big: n > 1 || rank(list[0]) <= 15, at: () => (h.now && h.now.at.w ? new T.Vector3(h.now.at.x, h.now.at.y, h.now.at.z) : null) });
  });
  [...homes].sort((a, b) => b.list.length - a.list.length || rank(a.list[0]) - rank(b.list[0])).forEach((h, i) => { h.place = i; });
  root.add(crowd.build(o => ({ ...o.userData.label, node: o, at: homeOf.get(o).at() }))); root.add(stem); let was = '', calm = false, solved = false;
  return { root, homes, groups: [...groups.values()].map(g => ({ ...g, model: k => (icons[MODEL[sorted(firms.companies.filter(c => c.group === g.id))[0].id]] || icons.building)(k) })),
    /** Set the places for the view: each model stands at its town, and those that would cover each other or a status ring move apart. A line leads to the town. rings: [{ v: the direction of its place, r: css pixels }]. */
    follow(rings = []) {
      if (!root.visible) return; const [az, pol] = eng.looks(), z = eng.cam.zoom, px = eng.scale(), key = [az, pol, z, px, rings.length, eng.style?.pol].map(v => (v || 0).toFixed(5)).join(); const rest = key === was; if (rest && calm) return; if (!rest) solved = false; const first = !was, fresh = first || still || (rest && !solved); was = key; // fresh: when the view stands still, the places are worked out once from the towns, so that one view always has the same picture
      const e = axes(az, pol).elements, [R, U, V] = [0, 3, 6].map(i => new T.Vector3(e[i], e[i + 1], e[i + 2])), P = axes(Math.PI / 4, eng.style?.pol ?? ISO).elements, unit = 23 * Math.min(2, Math.max(1, z) ** .36) * Math.min(1, Math.max(.62, px / 185)), few = px < 120 ? 7 : homes.length, seen = []; // px: the radius of the globe. A small globe has small models, and only the largest offices
      for (const v of variants) v.at.w = 0;
      for (const h of homes) {
        const f = h.place < few ? T.MathUtils.smoothstep(h.foot.dot(V), .06, .24) : 0, v = (h.now = h.shut && z < OPEN ? h.shut : h.open); if (!f) { h.now = null; h.x = h.y = 0; h.off = null; continue; } const s = unit * v.share * f, [w, d] = v.half, wide = Math.abs(P[0]) * (w + d) * s, down = Math.abs(P[3]) * (w + d) * s;
        v.size = s; seen.push(Object.assign(h, { X: h.foot.dot(R) * px, Y: h.foot.dot(U) * px, wide, down, up: down + P[4] * (FOOT + .9) * s }));
      }
      const fixed = root.parent?.visible ? rings.filter(q => q.v.dot(V) > .1).map(q => ({ X: q.v.dot(R) * px, Y: q.v.dot(U) * px, x: 0, y: 0, wide: q.r, up: q.r, down: q.r, fixed: true })) : [], ease = first || still ? 1 : .35, lines = []; let way = 0;
      const all = [...seen, ...fixed]; if (fresh) { for (const h of seen) h.x = h.y = 0; solved = true; } if (fresh || !rest) spread(all, fresh ? 120 : 6); if (fresh) for (let i = 0; i < 6 && untangle(seen); i++) spread(all, 30);
      for (const h of seen) { if (h.off) { const dx = h.x - h.off[0], dy = h.y - h.off[1]; h.off[0] += dx * ease; h.off[1] += dy * ease; way = Math.max(way, Math.abs(dx), Math.abs(dy)); } else h.off = [h.x, h.y]; /* a model slides to a new place, it does not jump */ const { now: { at, size }, off: [ox, oy] } = h, x = (h.X + ox) / px, y = (h.Y + oy) / px; at.set(...R.clone().multiplyScalar(x).addScaledVector(U, y).addScaledVector(V, OUT).toArray(), size / px); h.node.position.set(at.x, at.y, at.z); if (Math.hypot(ox, oy) > size * .5) lines.push([h.node.position.clone().addScaledVector(V, -.02), h.foot]); }
      calm = still || (solved && way < .3); stem.set(lines); eng.touch();
    },
  };
}
