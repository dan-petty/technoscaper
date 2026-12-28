// The answer to "Where is it?": the globe with the places of one technology or one machine, and nothing else on it.
// It wraps the other layers of the globe, as "Through the years" does.
import { asked, isWhere, middle, placesOf } from '../core/where.js';
import { machineOf } from '../parts/index.js';
import { el, km } from './hubs.js';
export { isWhere };
const FULL = 2.45, TOP = { story: .17, site: .1, slab: .1, firm: .13 };

/** facts: { techs, hubs, kinds, companies, slabs, ways }. on, near, land: helpers of the globe. turn: face a place. choose: the page about a site. layer: open a layer with all sites of a kind. belts: the backbones over land. The rest as in years.js. */
export function where({ kit, eng, open }, nets, { facts, belts, sites, on, near, land, turn, era, choose, layer }) {
  const { T, weld, group, at, cyl, ball, box, KIND: LOOK } = kit, root = new T.Group(), up = new T.Vector3(0, 1, 0), o = new T.Object3D(), V = (p, r = 1) => new T.Vector3(...on(p.lon, p.lat, r));
  // A pin for the story, a round plate for a site at work, a square one for a place that opens, and a small tower for a company.
  const shape = { story: group(cyl(.006, .006, .16, {}, 10), at(ball(.026, {}, 16), 0, .17, 0)), site: group(cyl(.006, .006, .08, {}, 10), at(cyl(.034, .034, .022, {}, 24), 0, .08, 0)), slab: group(cyl(.006, .006, .08, {}, 10), at(box(.06, .022, .06), 0, .08, 0)), firm: group(box(.062, .014, .062), at(box(.034, .11, .034), 0, .014, 0)) }, look = { story: { kind: LOOK.signal, tone: .5 }, site: { tone: .55, accent: 1 }, slab: { tone: .95 }, firm: { tone: .6, accent: 2 } };
  let arg = '', groups = [], grown = 1, rows = []; root.visible = false;
  const pins = Object.entries(shape).map(([id, s]) => { const m = new T.InstancedMesh(weld(s).geometry, null, 64); m.frustumCulled = false; m.count = 0; root.add(m); Object.assign(m.userData, { ...look[id], plain: true, lift: .08, eachId: true, idSpan: 64, cast: false, label: i => tell(list(id)[i]) }); return { id, m }; });
  const list = id => groups.find(g => g.id === id)?.list || [], act = p => (p.site ? () => { turn(p); choose(p.site); } : p.door ? undefined : () => turn(p)), enter = p => { if (!p.door) return undefined; const i = p.door.indexOf(':'); return { scene: p.door.slice(0, i), arg: p.door.slice(i + 1) }; };
  const tell = p => ({ name: `${p.name}${p.year ? `, ${p.year}` : ''}`, note: p.text.replace(/\.?$/, '.'), ...(p.door ? { enter: enter(p) } : { act: act(p) }) });
  const size = () => eng.cam.zoom ** -.6, plant = () => { const z = size(); for (const { id, m } of pins) { const l = list(id); l.forEach((p, i) => { o.position.copy(V(p, land)); o.quaternion.setFromUnitVectors(up, o.position.clone().normalize()); o.scale.setScalar(z); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.count = l.length; m.instanceMatrix.needsUpdate = true; } eng.touch(); };

  const panel = el('div', null, { id: 'part-panel', className: 'sites' }), empty = el('div'), button = (text, f) => { const b = el('button', text, { type: 'button' }); b.onclick = f; return b; }, line = (text, f) => { const b = button(text, f); b.className = 'line'; return b; };
  const subject = () => { const a = asked(arg); return { ...a, item: facts.techs.get(a.tech), machine: a.part && machineOf(a.part) }; }, name = () => { const { item, machine } = subject(); return (arg.startsWith('part-') ? machine?.name : item?.name) || ''; };
  function fill() {
    const { tech, part, item, machine } = subject(), n = groups.reduce((s, g) => s + g.list.length, 0); rows = [];
    panel.replaceChildren(el('h2', name()), el('p', n ? 'Click a name to turn the globe to it.' : 'The atlas knows no place for it yet.', { className: 'when' }), ...groups.flatMap(g => { const ul = el('ul');
      for (const p of g.list) { const li = el('li'); li.append(button(p.name, () => turn(p)), ` ${p.year && !p.text.includes(p.year) ? `${p.year}. ` : ''}`, ...(p.door ? [button(p.text, () => open(enter(p)))] : p.site ? [button(p.text, act(p))] : [p.text])); ul.append(li); }
      return [el('h3', g.name), ul, ...(g.all && g.all.n > g.list.length ? [line(`See all ${g.all.n} on the globe`, () => layer(g.all.id))] : [])]; }),
      ...(item ? [line(`Read about: ${item.name}`, () => open({ scene: 'tech', arg: tech }))] : []), ...(machine ? [line(`Take apart: ${machine.name}`, () => open({ scene: 'assembly', arg: part }))] : [])); panel.scrollTop = 0;
  }
  const phone = () => eng.w <= 620, isOpen = () => root.visible, me = Object.create(nets, Object.getOwnPropertyDescriptors({
    get panel() { return isOpen() ? [empty, panel] : nets.panel; }, get on() { return isOpen() || nets.on; }, get year() { return isOpen() ? 0 : nets.year; }, get calm() { return isOpen() || nets.calm; }, get one() { return isOpen() ? null : nets.one; }, get arg() { return isOpen() ? arg : nets.arg; }, set enter(f) { nets.enter = f; }, get point() { return isOpen() ? undefined : nets.point; },
    set(id, want = id) { root.visible = isWhere(want); const done = nets.set(id, want); if (isOpen()) { arg = want; groups = placesOf(arg, facts); belts.at(0, []); sites.set('where'); plant(); fill(); era(); } return done; },
    home(stay) { if (!isOpen()) return nets.home(stay); const p = middle(groups) || { lon: 5, lat: 35 }; return { lon: p.lon, lat: Math.max(-40, Math.min(50, p.lat)), high: FULL }; },
    back() { return isOpen() ? false : nets.back(); },
    follow() { nets.follow(); const z = eng.cam.zoom; if (isOpen() && Math.abs(Math.log(z / grown)) > .12) { grown = z; plant(); } },
    find(x, y) { return isOpen() ? null : nets.find(x, y); },
    words() { if (!isOpen()) return nets.words(); const has = id => list(id).length, parts = [has('story') && 'Pins: its story', has('site') && 'Round plates: at work today', has('slab') && 'Square plates: places to open', has('firm') && 'Towers: companies']; const s = parts.filter(Boolean).join('. '); return `${name()}: where is it? ${s && `${s}.`}`.trim(); },
    callouts() {
      if (!isOpen()) return nets.callouts(); const out = [], took = [], most = phone() ? 4 : 12;
      for (const g of groups) for (const p of g.list) if (out.length < most && took.every(t => km(t, p) > 60) && near(V(p))) { took.push(p); out.push({ n: out.length + 1, text: p.name, sub: phone() ? null : g.id === 'story' ? (p.year ? String(p.year) : null) : g.id === 'firm' ? 'company' : g.id === 'site' ? p.text.split(',')[0].toLowerCase().replace(/^(dns|ai)\b/, s => s.toUpperCase()) : 'open this place', at: () => near(V(p, land + TOP[g.id] * size())), ...(p.door ? { enter: enter(p) } : { act: act(p) }) }); }
      return out;
    },
  })); nets.root.add(root); return me;
}
