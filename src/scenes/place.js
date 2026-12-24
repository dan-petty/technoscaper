// Any real slab from data/places: relief, photo, city and the technology that stands there.
// Positions are real. The icons are drawn larger than life. Heights are multiplied, so that low relief stays readable.
import { terrain } from './terrain.js';
import { icon } from '../parts/icons-tech.js';
import { go } from '../core/doors.js';
import { joints } from '../core/joints.js';
const FIRM = [[/alphabet|google/i, 'alphabet'], [/\bamazon|\baws\b/i, 'amazon'], [/\bapple\b/i, 'apple'], [/\bmeta\b|facebook/i, 'meta'], [/microsoft/i, 'microsoft'], [/nvidia/i, 'nvidia'], [/tesla/i, 'tesla']];
/** Where a click on a site leads: a typical machine, or the stack of a company at its headquarters. */
const inner = f => (f.kind === 'hq' ? go((n => n && `stack:${n[1]}`)(FIRM.find(([r]) => r.test(f.name)))) : go(LOOK[f.kind][2] && (/:/.test(LOOK[f.kind][2]) ? LOOK[f.kind][2] : `assembly:${LOOK[f.kind][2]}`)));
const LOOK = { datacentre: ['datahall', 'Data center', 'datahall'], exchange: ['router', 'Internet exchange', 'router'], substation: ['transformer', 'Substation', 'transformer'], mast: ['mast', 'Mast', 'cellmast'], cell_mast: ['mast', 'Mast', 'cellmast'], cable_landing: ['cable', 'Cable landing', 'cable'], dish: ['dish', 'Antenna', 'earthstation'], earth_station: ['dish', 'Ground station', 'earthstation'], launch_pad: ['rocket', 'Launch pad'], factory: ['factory', 'Factory'], fab: ['chip', 'Chip factory', 'tech:microprocessor'], hq: ['building', 'Headquarters'], power_plant: ['generator', 'Power plant', 'generator'] };
const RANK = ['hq', 'cable_landing', 'exchange', 'launch_pad', 'earth_station', 'dish', 'fab', 'factory', 'datacentre', 'power_plant', 'mast', 'cell_mast', 'substation'];
const HANG = .7; // an overhead line hangs so high above the land, larger than life
/** A slab as a model, without a page: the Section scene and the Company scene use it. */
export async function slab({ kit, data, geo }, id, { lift = 1.5, icons = true } = {}) {
  const site = await data(`places/${id}`), [high, shot] = await Promise.all([geo.heights(`data/${site.grid.file}`), geo.maybe(geo.photo(`data/places/${id}.jpg`))]), { T, KIND, Links, box, at, many, group } = kit;
  const U = .01, half = site.size.map(v => v * U / 2), map = shot && { tex: shot, mode: 'plan', half }, t = terrain(kit, { ...site, grid: { ...site.grid, elev: high.data } }, { lift, map }), { W, D } = t, top = group(), base = group();
  const roads = k => site.roads.filter(r => k.includes(r.k) && !r.t).map(r => t.drape(r.p));
  top.add(t.sheet(t.land, .5), t.city(site.buildings, { plain: true }), new Links(roads(['motorway', 'primary']), 'ink', { width: 1.1, alpha: .5, hidden: 0 }), new Links(roads(['rail']), 'ghost', { width: .9, alpha: .6, dash: [3, 2], hidden: 0 }));
  const sea = at(box(2 * W, .16, 2 * D, { kind: KIND.water, tone: .7, cast: false, map }), 0, -.17, 0); if (!site.inland) top.add(sea); // apart, the sheet of the sea goes away so that the seabed shows
  const corners = [[W, D], [W, -D], [-W, D]].filter(([x, z]) => site.inland || [.985, .95, .92].every(k => t.inside(x * k, z * k) && t.height(x * k, z * k) > 0)); // a tie needs land at both ends
  const floor = Math.min(-2, (site.grid.min ?? -20) * U * lift) - 2, relief = (x, z) => { const h = t.height(x, z); return h < 0 && !site.inland ? h : Math.max(-.4, t.land(x, z) - .5); }; base.add(t.block(relief, floor, { tone: .35 }));
  const marks = [], ties = []; if (icons) for (const f of [...site.features].filter(f => LOOK[f.kind]).sort((a, b) => RANK.indexOf(a.kind) - RANK.indexOf(b.kind))) {
    const x = f.x * U, z = f.z * U; if (Math.abs(x) > W || Math.abs(z) > D) continue; const crowd = site.features.filter(o => o !== f && LOOK[o.kind] && Math.hypot(o.x * U - x, o.z * U - z) < 4).length, big = f.kind === 'substation' || /mast/.test(f.kind) ? 1.9 : Math.max(1.55, 2.9 - .19 * crowd) /* many sites close together: smaller models, so that each stands near its real place */, g = icon(kit, LOOK[f.kind][0]); let y = t.land(x, z) + 2.2;
    for (const m of marks) if (Math.hypot(m.x - x, m.z - z) < (m.big + big) * .42) y = Math.max(y, m.y + m.big * 1.05); // neighbours stand on top of each other
    g.scale.setScalar(big); g.position.set(x, y, z); g.userData.label = { name: f.name, note: [LOOK[f.kind][1], f.note].filter(Boolean).join('. '), enter: inner(f) }; top.add(g); marks.push({ f, g, x, y, z, big, kind: LOOK[f.kind][1] }); ties.push([[x, t.land(x, z), z], [x, y, z]]);
  }
  top.add(new Links(ties, 'ink', { width: 1, hidden: .3 }));
  // Cables run under the land and on the seabed, overhead lines on the land. Pieces that belong together are joined, and where a cable comes to the surface it goes up to the land.
  const wired = joints(site.lines || [], site.features, site.size.map(v => v / 2)), over = l => l.kind === 'power_line', deep = (x, z) => [x, relief(x, z) + .08, z], air = (x, z) => [x, t.land(x, z) + HANG, z], flat = p => p.filter((_, i) => i % 3 === 0).map((x, i) => [x * U, p[i * 3 + 2] * U]), /** The nearest place on land, in scene units. A map can lose a cable a little before the beach. */ shore = ([x, z]) => { for (let r = 0; r <= 14; r += .25) for (let i = 0; i < (r ? 48 : 1); i++) { const q = [x + Math.cos(i * Math.PI / 24) * r, z + Math.sin(i * Math.PI / 24) * r]; if (t.inside(...q)) return q; } return null; }, run = (a, b, on) => t.drape([...a, ...b], t.land).map(([x, , z]) => on(x, z)), ups = wired.risers.map(r => ({ ...r, foot: shore(r.at.map(v => v * U)) })).filter(r => r.foot);
  const lines = wired.lines.map(l => flat(l.p).map(q => (over(l) ? air : deep)(...q))), glass = [], power = [], sky = []; wired.lines.forEach((l, i) => (over(l) ? sky : /power/.test(l.kind) ? power : glass).push(lines[i])); for (const b of wired.bridges) (b.over ? sky : b.family === 'power' ? power : glass).push(run(b.a, b.b, b.over ? air : deep));
  const guess = []; for (const r of ups) { const gap = Math.hypot(r.foot[0] - r.at[0] * U, r.foot[1] - r.at[1] * U); if (gap > .01) (gap > 1.5 ? guess : r.family === 'power' ? power : glass).push(run(r.at, r.foot.map(v => v / U), deep)); } if (guess.length) base.add(new Links(guess, 'fibre', { dash: [5, 4], pulse: [0, 0, 0] })); // a long gap in the map is a guess, so it has dashes
  if (glass.length) base.add(new Links(glass, 'fibre')); if (power.length) base.add(new Links(power, 'signal', { width: 1.6, pulse: [0, 0, 0] }));
  if (icons && sky.length) top.add(new Links(sky, 'ink', { width: 1.3, hidden: .3 }), new Links(sky.flatMap(p => p.filter((_, i) => i % 3 === 0 || i === p.length - 1)).map(([x, y, z]) => [[x, y - HANG, z], [x, y, z]]), 'ink', { width: 1, hidden: .2 }));
  /** The cables that come up to the land, for the heights of the land and of the block below. */
  const rise = (up, down) => family => ups.filter(r => r.family === family).map(r => { const [x, z] = r.foot, on = (x, z) => [x, t.land(x, z) + .06 + up, z], b = deep(x, z); return [[x, b[1] + down, z], on(x, z), ...(r.to ? run(r.foot.map(v => v / U), r.to, on).slice(1) : [])]; });
  const WIRE = { submarine_cable: 'sea cable', land_cable: 'network cable', power_line: 'power line', power_cable: 'power cable', sea_power_cable: 'power cable' }, wires = []; wired.lines.forEach((l, i) => { if (WIRE[l.kind] && !wires.some(w => w.name === l.name || (/power/.test(l.kind) && /power/.test(w.kind)))) wires.push({ name: l.name, kind: l.kind, sub: WIRE[l.kind], enter: go({ submarine_cable: 'assembly:cable', land_cable: 'tech:optical-fiber' }[l.kind]), part: over(l) ? top : base, p: lines[i] }); });
  return { site, t, top, base, sea, corners, marks, rise, guess: guess.length > 0, wires: wires.sort((a, b) => /power/.test(a.kind) - /power/.test(b.kind)).slice(0, 3), W, D, floor, root: group(base, top) };
}

export default async function place(app, id) {
  const s = await slab(app, id), { T, Links } = app.kit, { site, W, D } = s, ties = new Links([], 'guide'), rise = { data: new Links([], 'fibre'), power: new Links([], 'signal', { width: 1.6, pulse: [0, 0, 0] }) }; s.root.add(ties, rise.data, rise.power); const km = v => (v / 1000).toFixed(0);
  const content = {
    root: s.root, title: site.name, caption: `${site.name}: ${km(site.size[0])} by ${km(site.size[1])} km. ${s.marks.length} real sites, drawn larger than life. Click one to go further.${s.guess ? ' A cable with dashes is a guess: the map has a gap there.' : ''}`, start: .35, radius: W * 2.6, view: { target: [0, 1, 0], height: W * 2.15, aspect: 1.45 }, credits: site.attribution, calm: [s.base],
    explode(e) { s.top.position.y = 14 * e; s.base.position.y = -4 * e; s.sea.visible = e < .08; ties.set(e > .02 ? s.corners.map(([x, z]) => [[x, 14 * e, z], [x, -4 * e, z]]) : []); const up = s.rise(14 * e, -4 * e); for (const k in rise) rise[k].set(e > .02 ? up(k) : []); },
    callouts() { const say = (name, sub) => (name.toLowerCase().includes(sub.split(' ').pop()) ? null : sub), lines = s.wires.map(w => { const all = w.p.filter((_, i) => i % Math.max(1, Math.floor(w.p.length / 14)) === 0).map(p => new T.Vector3(p[0], p[1] + w.part.position.y, p[2])); const rest = s.wires.filter(x => x !== w).flatMap(x => x.p), free = v => rest.reduce((m, q) => Math.min(m, Math.hypot(q[0] - v.x, q[2] - v.z)), 9), most = Math.max(...all.map(free)), own = all.filter(v => free(v) >= most * .55); // where no other cable is near, the line cannot name the wrong one
      return { text: w.name, sub: say(w.name, w.sub), enter: w.enter, way: () => w.p.map(p => new T.Vector3(p[0], p[1] + w.part.position.y, p[2])), over: w.part, rim: 7, at: () => own[own.length >> 1], also: () => own }; }); return [...choose(s.marks).map((m, i) => ({ n: i + 1, text: m.f.name.length > 46 ? `${m.f.name.slice(0, 44)}\u2026` : m.f.name, sub: m.f.name.toLowerCase().includes(m.kind.toLowerCase()) ? null : m.kind, node: m.g, at: () => new T.Vector3(m.x, m.y + s.top.position.y + m.big * .5, m.z) })), ...lines].map((c, i) => ({ n: i + 1, ...c })); },
  };
  return content;
}

/** Which sites get a name: of each kind a few that stand free (nothing on top of them) and far from each other. */
function choose(marks) {
  const kinds = new Map(), out = []; for (const m of marks) { if (marks.some(o => o.y > m.y && Math.hypot(o.x - m.x, o.z - m.z) < 1.2)) continue; const k = /mast/.test(m.f.kind) ? 'mast' : m.f.kind; if (!kinds.has(k)) kinds.set(k, []); kinds.get(k).push(m); }
  for (const [k, list] of kinds) { const own = list.filter(m => m.f.name !== m.kind), from = own.length ? own : list.slice(0, 1), got = []; while (got.length < Math.min(from.length, /mast|substation/.test(k) ? 1 : 5)) { const far = m => Math.min(...out.concat(got).map(o => Math.hypot(o.x - m.x, o.z - m.z)), 99); got.push(from.filter(m => !got.includes(m)).reduce((a, b) => (far(b) > far(a) ? b : a))); } out.push(...got); }
  return out.slice(0, 12);
}
