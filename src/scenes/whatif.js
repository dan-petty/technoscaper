// "What if a part stops?": the visitor stops boxes of a diagram, and the drawing shows what no way of arrows leads to any more.
import { fail, members } from '../graph/fail.js';
import { frames } from './health.js';
const el = (t, text, o, ...kids) => { const e = Object.assign(document.createElement(t), text != null && { textContent: text }, o); e.append(...kids); return e; }, sign = l => el('i', null, { className: `sign ${l}` });
/** d: the drawing. groups: of the graph. calls: its labels. box: the place on the page. relay(): lay the cables again. relabel(): the words of the labels changed. */
export function whatIf({ kit, eng }, { d, groups, calls, box, relay, relabel }) {
  const real = d.nodes.filter(n => n.kind !== 'junction' && n.label), graph = { nodes: d.nodes, groups, edges: d.runs.map(r => r.e) }, down = new Set(), subs = new Map(calls.map(c => [c, c.sub])); let on = false, set = null; box.className = 'what-if'; box.replaceChildren(); if (real.length < 2 || !graph.edges.length) return null;
  const start = el('button', 'What if a part stops?', { type: 'button', className: 'line', onclick: () => turn(!on) }), told = el('div'), list = el('select', null, { ariaLabel: 'Stop a part or start it again', onchange: () => { const id = list.value; list.value = ''; if (id) flip(id); } }), again = el('button', 'Start all again', { type: 'button', className: 'line', onclick: () => { down.clear(); show(); } }); told.setAttribute('role', 'status'); start.setAttribute('aria-pressed', false);
  const all = [...d.areas.filter(a => !a.loose && a.label), ...real], name = id => all.find(x => x.id === id)?.label || id, idOf = o => all.find(x => (x.skin ? x.skin.parent : x.model) === o || x.o === o)?.id, off = id => members(graph, id).every(m => down.has(m));
  /** Stop a box or all boxes of a group, or start them again. */
  const flip = id => { const was = off(id); for (const m of members(graph, id)) if (was) down.delete(m); else down.add(m); show(); };
  const show = () => {
    if (!set) { set = frames(kit, real); eng.index(); /* new objects in the drawing */ } const r = fail(graph, down), pick = ids => real.filter(n => ids.includes(n.id)), [gone, lost, less] = [r.stopped, r.lost, r.less].map(pick), none = !gone.length;
    for (const n of real) set(n.id, !on || none ? null : gone.includes(n) ? 'problem' : lost.includes(n) ? 'warning' : null); d.cut(r.dead); relay(); for (const c of calls) { const n = real.find(n => n.model === c.node); c.sub = gone.includes(n) ? 'stopped' : lost.includes(n) ? 'not reached' : subs.get(c); } relabel(); eng.touch();
    const row = (level, title, items) => (items.length ? [el('p', null, {}, ...(level ? [sign(level), ' '] : []), el('b', `${title}: `), items.map(n => n.label.replace(/\s+/g, ' ')).join(', '), '.')] : []);
    told.replaceChildren(...(none ? [el('p', 'Click a box to stop it. Click it again to start it. The name of a group stops all its boxes.')] : [...row('problem', 'Stopped', gone), ...row('warning', 'Nothing reaches these any more', lost), ...row(null, 'These go on, but lose a connection', less), ...(lost.length ? [] : [el('p', less.length ? 'Each other box still has a way to it.' : 'No other box depends on it in this drawing.')]), el('p', 'This follows the arrows of the drawing only. A real system can have a reserve that the drawing does not show, or need more than it shows.', { className: 'when' })])); again.hidden = none;
    list.replaceChildren(new Option('Choose a part\u2026', ''), ...all.map(x => new Option(`${off(x.id) ? 'Start again' : 'Stop'}: ${x.label.replace(/\s+/g, ' ')}`, x.id)));
  };
  const turn = v => { on = v; start.setAttribute('aria-pressed', on); panel.hidden = !on; down.clear(); show(); }, panel = el('div', null, { hidden: true }, told, list, again); box.append(start, panel);
  return { choose(x) { const id = on && idOf(x.node); if (!id) return false; flip(id); return true; }, hint(x) { const id = on && idOf(x.node); return id ? `Click to ${off(id) ? 'start' : 'stop'} ${groups.some(g => g.id === id) ? 'all of it' : 'it'}${off(id) ? ' again' : ''}.` : undefined; } };
}
