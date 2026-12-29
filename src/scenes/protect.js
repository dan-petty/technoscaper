// Protect yourself: the stories of "Who follows you" on one board, each with a frame. A lit, high frame: the data goes. Lower: weaker. Flat: stopped. The visitor takes steps in the list and sees which frames go down.
import { icon } from '../parts/icons-tech.js';
import { tools, list, bed } from './protocols.js';
import { frames } from './health.js';
import { rowsOf } from '../core/rows.js';
import { el, credits } from '../core/notes.js';
import { standing, count } from '../core/protect.js';
const LAMP = { open: 'problem', weaker: 'warning', stopped: 'ok' }, NAME = { open: 'The data goes', weaker: 'Weaker', stopped: 'Stopped' }, SAYS = { stops: 'Stops it', helps: 'Makes it weaker' }, W = 2.15, D = 2.7, ISO = Math.acos(1 / Math.sqrt(3));
const taken = new Set(); // the steps of this visit. They stay in the memory of this page: not in the address and not in the storage of the browser
export async function page(app) {
  const [file, tales] = await Promise.all([app.data('protect'), app.data('privacy')]), { kit, eng, calls, side, refresh } = app, { T, at, box, group } = kit, V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(), { line, door } = tools(app, new Map(), file), items = tales.items, signs = [], pads = [];
  const most = Math.max(...tales.kinds.map(k => items.filter(x => x.kind === k.id).length)), wide = most * W + .3, long = tales.kinds.length * D, left = -wide / 2;
  tales.kinds.forEach((k, r) => {
    const z = -long / 2 + (r + .5) * D; root.add(at(bed(kit, eng, wide, D - .16), 0, -.1, z)); signs.push({ text: k.name, bare: true, at: () => V(wide / 2 + 1.65, -.1, z), right: V(1, 0, 0), down: V(0, 0, 1), w: 2.7, h: .9, big: .42 });
    items.filter(x => x.kind === k.id).forEach((x, i) => { const o = icon(kit, file.icons[x.id]), g = at(group(box(1.1, .06, 1.1, { tone: .8 }), at(o, 0, .06, 0)), left + .15 + (i + .5) * W, 0, z - .55); o.scale.setScalar(.76); g.userData = { part: { story: x.id, name: x.name }, enter: { scene: 'links', arg: `privacy-${x.id}` } }; root.add(g); pads.push({ id: x.id, o: g, foot: 0, x }); signs.push({ text: x.name, bare: true, at: () => V(g.position.x, .01, z + .43), right: V(1, 0, 0), down: V(0, 0, 1), w: W - .16, h: .64, big: .26 }); });
  });
  const set = frames(kit, pads), of = id => pads.find(p => p.id === id), title = id => of(id).x.name, panel = el('div', null, { id: 'part-panel', className: 'parts' }), sum = el('p', null, { role: 'status' }), rest = el('p'), key = el('p', null, { className: 'key' }), buttons = [];
  for (const [level, lamp] of Object.entries(LAMP)) { const s = el('span'); s.append(el('i', null, { className: `sign ${lamp}` }), ` ${NAME[level]}`); key.append(s); }
  const now = () => standing(file.steps, taken, items.map(x => x.id));
  const show = () => {
    const all = now(), n = count(all), open = [...all].filter(([, s]) => s.level === 'open').map(([id]) => id); for (const p of pads) { const { level, by } = all.get(p.id); set(p.id, LAMP[level]); p.o.userData.part.note = `${NAME[level]}${by.length ? `: ${by.map(s => s.name).join(', ')}` : ''}.`; }
    sum.textContent = taken.size ? `${taken.size} of ${file.steps.length} steps taken: ${n.stopped} stories stopped, ${n.weaker} weaker, ${n.open} as before.` : `No step taken yet. The data goes in all ${items.length} stories.`;
    rest.textContent = taken.size === file.steps.length ? `${open.map(title).join(' and ')} stay as before. ${file.open.map(o => o.why).join(' ')}` : ''; rest.hidden = !rest.textContent;
    file.steps.forEach((s, i) => { buttons[i].textContent = taken.has(s.id) ? 'Take this step back' : 'Take this step'; buttons[i].ariaPressed = taken.has(s.id); li.rows[i].classList.toggle('done', taken.has(s.id)); }); every.textContent = taken.size === file.steps.length ? 'Take all steps back' : 'Take all steps'; refresh(); eng.touch();
  };
  const li = rowsOf({ eng, calls, panel }, file.steps.map((s, i) => {
    const b = buttons[i] = el('button', null, { type: 'button', className: 'line', onclick: () => { if (!taken.delete(s.id)) taken.add(s.id); show(); } });
    return { n: i + 1, name: s.name, nodes: () => Object.keys(s.acts).map(id => of(id).o), body: [line('p', s.do, s.ref), b, list('facts', ...Object.entries(s.acts).map(([id, a]) => line('li', [`${title(id)}: ${SAYS[a.does].toLowerCase()}`, a.why])), line('li', ['What it does not do', s.limit], s.limitRef))] };
  }));
  const every = el('button', null, { type: 'button', className: 'line push', onclick: () => { if (taken.size === file.steps.length) taken.clear(); else for (const s of file.steps) taken.add(s.id); show(); } }), top = el('section', null, { className: 'trend' }); top.append(el('p', 'Each picture is a true story. Take a step and see what it does to all of them.'), key, sum, rest, every);
  const heads = k => { const s = el('section', null, { className: 'trend' }); s.append(el('h3', k.name, { ariaLevel: 2 })); return s; }, more = el('section', null, { className: 'trend' }); more.append(...file.open.map(o => line('p', [title(o.id), o.why])), door('Read the stories: Who follows you', 'links', 'privacy'), door('See what your own browser tells', 'diagram', 'you'), el('p', 'What a step does to a story is a conclusion of this page from the sources. Your steps are not stored.'));
  panel.append(top, ...tales.kinds.flatMap(k => { const mine = li.rows.filter((_, i) => file.steps[i].where === k.id); return mine.length ? [heads(k), ...mine] : []; }), more); side.append(panel); show();
  let last = null; /** The row that a click on a story opens: the next step that acts on it. */ const step = d => { const id = d?.story; if (!id) return null; const mine = file.steps.map((s, i) => (s.acts[id] ? i : -1)).filter(i => i >= 0), o = li.rows.findIndex(r => r.open); return mine.find(i => i > o) ?? mine[0] ?? null; };
  const phone = eng.w <= 620, v = kit.framing([new T.Box3(V(left, -.1, -long / 2), V(wide / 2 + 2.6, .9, long / 2))], Math.PI / 4, ISO, phone ? [.3, .3, .3] : [.3, .5, .3]);
  return {
    root, title: file.title, caption: `${file.steps.length} steps against tracking, and what each one does to ${items.length} true stories.`, radius: 30, view: { target: v.target, height: v.height * (phone ? .72 : 1), aspect: v.aspect }, ...li.ways, signs: () => signs, callouts: () => [], credits: credits(file.refs),
    point: d => { if (d?.story) eng.highlight([d.node]); else li.ways.point(null); },
    hint: d => (d?.story && step(d) != null && last !== d.story ? 'Click to see a step against it.' : null),
    choose: d => { const i = step(d); if (i == null || last === d.story) return false; last = d.story; li.rows[i].open = true; return true; }, // the second click on a story opens it
    click: () => { last = null; return li.ways.click(); },
  };
}
