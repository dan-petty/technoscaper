// One component, taken apart along its assembly lines.
import { catalogue, machineOf } from '../parts/index.js';
import { go, ABOUT, into, slug } from '../core/doors.js';
import { waysOf } from '../core/ways.js';
import { library } from '../core/tech.js';
import { hasPlaces } from '../core/where.js';
import { rowsOf } from '../core/rows.js';
import { partner } from '../core/pair.js';
import { tag } from '../core/notes.js';
import { connect } from './connect.js';
// Records of data/parts.json: the real dimensions behind each model, with their sources.
const FACTS = { repeater: ['repeater'], branch: ['branching_unit'], cable: ['cable_da', 'cable_lw'], manhole: ['beach_manhole'], streetduct: ['duct_manhole', 'splice_closure'], rack: ['rack_42u'], server: ['server_2u'], datacenter: ['data_center'], datahall: ['data_hall'], cellmast: ['cell_site', 'panel_antenna'], earthstation: ['earth_station'], geosat: ['geo_satellite'], gpssat: ['nav_satellite'], leosat: ['leo_satellite'], generator: ['generator'], chiller: ['chiller'], transformer: ['transformer'], router: ['home_gateway'], phone: ['smartphone'], harddisk: ['hard_disk'], modem: ['modem_56k'], towerpc: ['tower_pc', 'crt_monitor'], cableship: ['cable_ship'] };
export default {
  async build({ eng, calls, kit, data, side, rebuild, refresh, arg = '', setArg, open }) { // arg: a machine, or a machine and one of its parts: rack-ups
    const [first, ...rest] = arg.split('-'); let want = rest.join('-'); const back = data('ways').catch(() => ({ machines: {} })), [facts, nets] = await Promise.all([data('parts').then(d => d.components, () => []), data('connections').catch(() => ({ items: {}, refs: [] }))]), credits = (id, notes) => [...(FACTS[id] || []).flatMap(k => facts.filter(c => c.id === k)).flatMap(c => [{ what: 'Dimensions', text: c.basis }, ...c.source.map(url => ({ what: 'Source', text: new URL(url).pathname.startsWith('/web/') ? new URL(url.replace(/^.*?\/web\/\d+\//, '')).host : new URL(url).host, url }))]), ...notes.refs.map(r => ({ what: r.publisher, text: r.title, url: r.url }))];
    const JOIN = 'connections'; /* the last word of the address for the page of the sockets and the radios */ let joined = want === JOIN && first in nets.items; if (want === JOIN) want = '';
    const make = async id => {
      const [mod, notes, seen] = await Promise.all([import(`../parts/${id}.js`), data(`parts/${id}`).catch(() => ({ parts: {}, refs: [] })), back]); if (sel.value !== id) return null; const a = mod.default(kit), m = mod.meta, links = nets.items[id]; if (joined && links) { const air = links.some(l => l.kind === 'radio') ? await data('signals/spectrum').catch(() => null) : null; return sel.value === id ? joins(id, a, m, links, air) : null; }
      for (const p of a.parts) p.enter = into(id, p.name, notes.parts[p.name]); // what a click on the open part leads to
      const parts = list(a.parts, id, notes), about = go(ABOUT[id] && `tech:${ABOUT[id]}`), box = Object.assign(document.createElement('div'), { className: 'ways' }); box.append(...waysOf(seen.machines[id], d => open(d), { inside: 'Part of' })); panel.replaceChildren(...(links ? [swap(id, 'See how it connects', true)] : []), ...parts.rows, ...(about ? [button(about)] : []), where(id, seen), beside(id), ...(box.childNodes.length ? [box] : [])); panel.scrollTop = 0;
      const view = { target: [0, 0, 0], height: 4, aspect: 1.35, ...m.view }, az0 = view.az ?? Math.PI / 4, pol = view.pol ?? Math.acos(1 / Math.sqrt(3));
      const boxes = t => { a.explode(t); a.updateMatrixWorld(true); return a.parts.map(p => new kit.T.Box3().setFromObject(p.node)).filter(b => !b.isEmpty()); }, usual = boxes(.7), widest = boxes(1), from = view.target;
      const aim = az => { const f = kit.framing(usual, az, pol), r = [Math.cos(az), 0, -Math.sin(az)], d = r.reduce((n, v, i) => n + v * (f.target[i] - from[i]), 0); return from.map((v, i) => v + r[i] * d); }; // the usual state stands in the middle, from each side
      view.target = aim(az0); const f = kit.framing(widest, az0, pol, [view.height * .03, 0, 0]), off = Math.cos(az0) * (f.target[0] - view.target[0]) - Math.sin(az0) * (f.target[2] - view.target[2]); view.aspect = Math.max(view.aspect, (f.aspect * f.height + 2 * Math.abs(off)) / view.height); // a narrow screen shows the widest state in full
      return { root: a, title: m.name, caption: m.caption, view, aim, radius: m.view?.radius, explode: t => a.explode(t), credits: credits(id, notes), callouts: () => a.parts.filter(p => p.call !== false).map(p => ({ n: p.n, text: p.name, node: p.aim || p.node, at: () => kit.centre(p.node) })), ...parts.ways };
    };
    /** From the parts to the connections of a machine, and back. */
    const swap = (id, text, to) => { const b = document.createElement('button'); return Object.assign(b, { type: 'button', className: 'line', textContent: text, onclick: async () => { joined = to; const c = await make(id); if (c) { rebuild(c); setArg(to ? `${id}-${JOIN}` : id); } } }); };
    /** The machine put together, with its plugs and its radio waves. */
    const joins = (id, a, m, links, air) => {
      a.explode(0); const c = connect({ kit, eng, calls, panel, refresh, open }, { a, links, refs: nets.refs, loss: nets.loss, air }), pol = Math.acos(1 / Math.sqrt(3)), v = kit.framing(c.boxes, Math.PI / 4, pol), below = .07, aim = az => { const f = kit.framing(c.boxes, az, pol), k = f.height * below, u = [Math.sin(az) * Math.cos(pol), -Math.sin(pol), Math.cos(az) * Math.cos(pol)]; return f.target.map((q, i) => q + u[i] * k); } /* a little more room below, where the buttons are */, used = new Set(links.flatMap(l => [l.ref, l.noteRef, l.reachRef, nets.loss]));
      panel.replaceChildren(swap(id, 'See its parts', false), ...c.rows, c.about, beside(id)); panel.scrollTop = 0;
      return { root: c.root, title: `${m.name}: connections`, caption: `${m.name}: how it connects. ${links.some(l => l.kind === 'radio') ? 'The arcs show how strong its signal arrives at each distance.' : links.some(l => l.plug !== 'own') ? 'Each plug stands before its socket.' : 'The marked part joins it to the next machine.'}`, view: { ...v, target: aim(Math.PI / 4), height: v.height * (1 + 2 * below) }, aim, credits: nets.refs.filter((_, i) => used.has(i)).map(r => ({ what: r.publisher, text: r.title, url: r.url })), callouts: c.callouts, signs: c.signs, ...c.ways };
    };
    /** A button that opens a door, with the name of the page behind it. */
    const button = (door, at) => { const b = document.createElement('button'), name = t => { b.textContent = `${door.scene === 'tech' ? 'Read about' : 'Take apart'}: ${t}`; }; Object.assign(b, { type: 'button', className: 'line', onclick: () => open(door, at?.()) }); if (door.scene === 'tech') { b.textContent = 'Read about it'; library(data).then(l => l.get(door.arg) && name(l.get(door.arg).name), () => {}); } else if (door.scene === 'assembly') name(machineOf(door.arg).name); else b.textContent = 'See it as a diagram'; return b; };
    /** The same machine next to another one. */
    const where = (id, seen) => { const b = Object.assign(document.createElement('button'), { type: 'button', className: 'line', textContent: 'Where is it?', hidden: true, onclick: () => open({ scene: 'world', arg: `part-${id}` }) }); library(data).catch(() => new Map()).then(l => { b.hidden = !hasPlaces(`part-${id}`, l.get(ABOUT[id]), { tech: {}, ...seen }); }); return b; };
    const beside = id => { const b = document.createElement('button'), to = partner(id, catalogue); Object.assign(b, { type: 'button', className: 'line', textContent: `Compare with: ${machineOf(to).name}`, onclick: () => open({ scene: 'pair', arg: `${id}-${to}` }) }); return b; };
    const el = (tag, ...in_) => { const e = document.createElement(tag); e.append(...in_); return e; }, cite = r => (r ? Object.assign(el('a', r.publisher), { href: r.url, title: r.title, target: '_blank', rel: 'noopener' }) : '');
    /** What a part is, why it is there, and something to remember, each with its source. */
    const says = (p, n, refs) => [el('p', p.note), ...(n ? [el('p', `${n.why} `, cite(refs[n.ref]))] : []), ...(n?.fact ? [Object.assign(el('ul', el('li', `${n.fact.text} `, cite(refs[n.fact.ref]))), { className: 'quirks' })] : [])];
    /** The parts as rows that open one at a time. The address names the open one. */
    const list = (all, id, notes) => {
      const shown = all.filter(p => p.call !== false), doors = p => [p.enter, go(notes.parts[p.name]?.tech && `tech:${notes.parts[p.name].tech}`)].filter((d, i, a) => d && !(i && a[0]?.scene === d.scene && a[0].arg === d.arg));
      const rows = rowsOf({ eng, calls, panel, changed: n => { if (sel.value === id && panel.contains(rows.rows[0])) setArg([id, n != null && slug(shown.find(p => p.n === n).name)].filter(Boolean).join('-')); } }, shown.map(p => ({ n: p.n, name: p.name, body: [...says(p, notes.parts[p.name], notes.refs), ...doors(p).map(d => button(d, () => kit.centre(p.node)))], nodes: first => all.filter(q => q.n === p.n).map(q => q.node).sort((a, b) => (b === first) - (a === first)) })));
      const one = shown.findIndex(p => slug(p.name) === want); want = ''; if (one > -1) rows.rows[one].open = true; return rows;
    };
    const panel = document.createElement('div'); Object.assign(panel, { id: 'part-panel', className: 'parts' }); const sel = document.createElement('select'), tiers = [...new Set(catalogue.map(c => c.tier))];
    sel.id = 'part'; sel.innerHTML = tiers.map(t => `<optgroup label="${t}">${catalogue.filter(c => c.tier === t).map(c => `<option value="${c.id}">${c.name}</option>`).join('')}</optgroup>`).join('');
    sel.value = catalogue.some(c => c.id === first) ? first : catalogue[0].id; sel.onchange = async () => { joined = false; const c = await make(sel.value); if (c) { rebuild(c); setArg(sel.value); } }; side.append(tag('part', 'Machine'), sel, panel);
    return make(sel.value);
  },
};
