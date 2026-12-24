// One component, taken apart along its assembly lines.
import { catalogue } from '../parts/index.js';
import { go, ABOUT, PARTS } from '../core/doors.js';
import { library } from '../core/tech.js';
// Records of data/parts.json: the real dimensions behind each model, with their sources.
const FACTS = { repeater: ['repeater'], branch: ['branching_unit'], cable: ['cable_da', 'cable_lw'], manhole: ['beach_manhole'], streetduct: ['duct_manhole', 'splice_closure'], rack: ['rack_42u'], server: ['server_2u'], datahall: ['data_hall'], cellmast: ['cell_site', 'panel_antenna'], earthstation: ['earth_station'], geosat: ['geo_satellite'], gpssat: ['nav_satellite'], leosat: ['leo_satellite'], generator: ['generator'], chiller: ['chiller'], transformer: ['transformer'], router: ['home_gateway'], phone: ['smartphone'], harddisk: ['hard_disk'], modem: ['modem_56k'], towerpc: ['tower_pc', 'crt_monitor'], cableship: ['cable_ship'] };
export default {
  async build({ eng, calls, kit, data, side, rebuild, arg, setArg, open }) {
    const facts = await data('parts').then(d => d.components, () => []), credits = id => (FACTS[id] || []).flatMap(k => facts.filter(c => c.id === k)).flatMap(c => [{ what: 'Dimensions', text: c.basis }, ...c.source.map(url => ({ what: 'Source', text: new URL(url).pathname.startsWith('/web/') ? new URL(url.replace(/^.*?\/web\/\d+\//, '')).host : new URL(url).host, url }))]);
    const make = async id => {
      const mod = await import(`../parts/${id}.js`); if (sel.value !== id) return null; const a = mod.default(kit), m = mod.meta;
      for (const p of a.parts) p.enter = go(PARTS[id]?.[p.name]); // what you find when you go further into a part
      const parts = list(a.parts), about = go(ABOUT[id] && `tech:${ABOUT[id]}`); panel.replaceChildren(...parts.rows, ...(about ? [button(about)] : [])); panel.scrollTop = 0;
      const view = { target: [0, 0, 0], height: 4, aspect: 1.35, ...m.view }; a.explode(1); a.updateMatrixWorld(true); // a narrow screen shows the widest state in full
      const f = kit.framing(a.parts.map(p => new kit.T.Box3().setFromObject(p.node)).filter(b => !b.isEmpty()), view.az ?? Math.PI / 4, view.pol ?? Math.acos(1 / Math.sqrt(3)), [view.height * .03, 0, 0]), c = Math.SQRT1_2; view.aspect = Math.max(view.aspect, (f.aspect * f.height + 2 * Math.abs((f.target[0] - view.target[0]) * c - (f.target[2] - view.target[2]) * c)) / view.height);
      return { root: a, title: m.name, caption: m.caption, view, radius: m.view?.radius, explode: t => a.explode(t), credits: credits(id), callouts: () => a.parts.filter(p => p.call !== false).map(p => ({ n: p.n, text: p.name, node: p.aim || p.node, at: () => kit.centre(p.node) })), ...parts.ways };
    };
    /** A button that opens a door, with the name of the page behind it. */
    const button = (door, at) => { const b = document.createElement('button'), name = t => { b.textContent = `${door.scene === 'tech' ? 'Read about' : 'Take apart'}: ${t}`; }; Object.assign(b, { type: 'button', className: 'line', onclick: () => open(door, at?.()) }); if (door.scene === 'tech') { b.textContent = 'Read about it'; library(data).then(l => l.get(door.arg) && name(l.get(door.arg).name), () => {}); } else if (door.scene === 'assembly') name(catalogue.find(c => c.id === door.arg).name); else b.textContent = 'See it as a diagram'; return b; };
    /** The parts as rows that open one at a time. A row and its part belong together: point at one and the other shows, click the part and its row opens. */
    function list(all) {
      const named = all.filter(p => p.call !== false), nodes = (n, first) => all.filter(p => p.n === n).map(p => p.node).sort((a, b) => (b === first) - (a === first)), show = (n, first) => { eng.highlight(n == null ? null : nodes(n, first)); calls.mark(n == null ? null : calls.items.find(i => i.n === n)); for (const r of rows) r.classList.toggle('on', +r.dataset.n === n); };
      const now = () => { const r = rows.find(x => x.open); return r ? +r.dataset.n : null; }, row = n => rows.find(r => +r.dataset.n === n), into = r => { const a = r.getBoundingClientRect(), b = panel.getBoundingClientRect(); if (a.top < b.top || a.bottom > b.bottom) panel.scrollTop += a.top - b.top - Math.max(0, (b.height - a.height) / 2); };
      const rows = named.map(p => { const d = document.createElement('details'), s = document.createElement('summary'), b = document.createElement('b'), t = document.createElement('p'), w = document.createElement('span'); d.name = 'parts'; d.dataset.n = b.textContent = p.n; t.textContent = p.note; w.textContent = p.name; s.append(b, w); d.append(s, t); if (p.enter) d.append(button(p.enter, () => kit.centre(p.node))); d.ontoggle = () => { show(now()); if (d.open) into(d); }; s.onpointerenter = () => show(p.n); s.onpointerleave = () => show(now()); return d; });
      return { rows, ways: {
        point: d => show(d?.n ?? now(), d?.node), // the pointer is on a part, or on nothing
        hint: d => (row(d.n) && d.n !== now() ? 'Click to open it in the list.' : null),
        choose: d => { const r = row(d.n); if (!r || (r.open && d.enter)) return false; r.open = !r.open; return true; }, // the first click opens the row, the next one goes into the part
        click: () => { const r = row(now()); if (r) r.open = false; return !!r; },
      } };
    }
    const panel = document.createElement('div'); Object.assign(panel, { id: 'part-panel', className: 'parts' }); const sel = document.createElement('select'), tiers = [...new Set(catalogue.map(c => c.tier))];
    sel.id = 'part'; sel.setAttribute('aria-label', 'Component'); sel.innerHTML = tiers.map(t => `<optgroup label="${t}">${catalogue.filter(c => c.tier === t).map(c => `<option value="${c.id}">${c.name}</option>`).join('')}</optgroup>`).join('');
    sel.value = catalogue.some(c => c.id === arg) ? arg : catalogue[0].id; sel.onchange = async () => { const c = await make(sel.value); if (c) { rebuild(c); setArg(sel.value); } }; side.append(sel, panel);
    return make(arg || sel.value);
  },
};
