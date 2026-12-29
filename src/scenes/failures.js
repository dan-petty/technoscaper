// Famous failures, famous security events, stories of tracking and stories of states: all of them on terraces, by kind and time, and each one as a drawing of the system. The fault, or the attack, goes from part to part. A safeguard stops it, and the rest goes on.
import { terraces, tools, list } from './protocols.js';
import { place, made } from './diagram.js';
import { frames } from './health.js';
import { rowsOf } from '../core/rows.js';
import { library } from '../core/tech.js';
import { el, tag, credits } from '../core/notes.js';
import { state, touched, harmed } from '../core/fault.js';
const day = d => new Date(`${d}T00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' });
const WORDS = {
  failures: { title: 'Famous failures', caption: n => `${n} failures of technology, by kind.`, early: 1960, before: 'Before 1970', trend: 'Failures on this page, by decade', one: 'Failure', all: 'See all failures', goes: 'The fault goes', run: 'Let it happen', step: 'Cause', hint: 'Click to see its part in the failure.' },
  privacy: { title: 'Who follows you', caption: n => `${n} true stories of tracking, ads and surveillance, by the way in.`, early: 2000, trend: 'Stories on this page, by decade', one: 'Story', all: 'See all stories of tracking', goes: 'The data goes', run: 'Follow the data', step: 'Step', hint: 'Click to see what happens to the data here.', harm: 'Result', note: '\u201cThe FTC says\u201d means that it comes from a complaint of the Federal Trade Commission, the US agency that protects consumers. These cases ended with an agreement or an order, or a court still had to decide.' },
  security: { title: 'Famous security events', caption: n => `${n} attacks on computers, by the way in.`, early: 1980, trend: 'Events on this page, by decade', one: 'Security event', all: 'See all security events', goes: 'The attack goes', run: 'Let it happen', step: 'Step', hint: 'Click to see its part in the attack.' },
  states: { title: 'When states use the network', caption: n => `${n} true stories of censorship, espionage, disruption and drones.`, early: 1960, before: 'Before 1970', trend: 'Stories on this page, by decade', one: 'Story', all: 'See all stories of states', goes: 'The story goes', run: 'Let it happen', step: 'Step', hint: 'Click to see its part in the story.', harm: 'Result', note: 'States seldom say what they do. Where a state, a company or a researcher makes a claim, the text says who. A number from one side of a war can be wrong.' },
};
export async function page(app, id, first) {
  const file = await app.data(id), one = file.items.find(x => x.id === first), lib = await library(app.data).catch(() => new Map()); return one ? story(app, file, lib, one) : overview(app, file, lib);
}
/** What happened, from the start to the end, and what somebody said about it, word for word. */
const told = (x, line) => { const all = [line('p', x.story, x.ref)]; if (x.quote) { const q = el('blockquote'); q.append(el('p', `\u201c${x.quote.text.replace(/\u201c/g, '\u2018').replace(/\u201d/g, '\u2019')}\u201d`), line('cite', x.quote.by, x.quote.ref)); all.push(q); } return all; };
/** All failures by kind and decade. */
function overview(app, file, lib) {
  const door = d => ({ scene: 'links', arg: `${file.id}-${d.id}` }), W = WORDS[file.id], all = { ...file, layers: file.kinds, items: file.items.map(d => ({ ...d, since: d.year, layer: d.kind })) };
  return terraces(app, all, lib, null, {
    id: file.id, plain: true, title: W.title, caption: `${W.caption(file.items.length)} Time runs to the right. A second click shows how it went through the system.`, early: W.early, before: W.before, over: 3.4, trend: W.trend, bright: () => true, enter: door,
    body: (d, { line, door: link }) => [...told(d, line), list('facts', line('li', ['Date', d.when ?? day(d.date)]), line('li', [W.harm ?? 'Harm', d.cost])), link('See how it happened', 'links', `${file.id}-${d.id}`)],
  });
}
const PACE = 2600; // milliseconds for each cause: the time to read its name and follow its cable
/** One failure: the system as it was. The fault goes from box to box, and a safeguard stops it. */
async function story(app, file, lib, x) {
  const { kit, eng, calls, side, open, still, refresh } = app, n = x.chain.length, W = WORDS[file.id], { line, door } = tools(app, lib, file), guards = new Set(), causes = b => x.chain.flatMap((c, i) => (touched(c).includes(b) ? [i] : []));
  const words = Object.fromEntries([...new Set(x.chain.flatMap(touched))].map(b => { const c = x.chain[causes(b)[0]]; return [b, { text: `${c.name}. ${c.text}`, ref: c.ref }]; })), sheet = await place(app, x.text.join('\n'), { id: x.id, draw: x.draw, planned: x.planned, notes: words }, true, .7), { d } = sheet;
  const real = d.nodes.filter(b => b.kind !== 'junction'), set = frames(kit, real), labels = real.map(b => ({ box: b, text: b.label, node: b.model, at: () => b.model.localToWorld(b.aim.clone().setY(b.aim.y - b.foot)) }));
  const first = b => { const i = x.chain.findIndex(c => harmed(c).includes(b)); return i < 0 ? causes(b)[0] : i; }; // the cause that breaks a box, or the first one that touches it
  let at = -1, clock = null; /* at: the last cause that has happened, from 0; clock: the time of it while the fault runs, so that a slow computer keeps the pace */
  const now = () => state(x.chain, at, guards), runs = c => d.runs.filter(({ e }) => c.on.includes(`${e.from}>${e.to}`)), id = b => real.find(r => r.model === b || r.o === b)?.id;
  const panel = el('div', null, { id: 'part-panel', className: 'parts' }), says = el('p', null, { role: 'status' }), push = el('button', null, { type: 'button', className: 'line push', onclick: () => (clock != null ? rest() : done() ? again() : run()) }), swaps = [], done = () => at === n - 1 || now().stop != null;
  const show = () => {
    const { reached, stop, bad, cut } = now(), held = stop != null ? touched(x.chain[stop]).filter(b => !bad.includes(b)) : [];
    for (const b of real) set(b.id, bad.includes(b.id) ? 'problem' : held.includes(b.id) ? 'ok' : null);
    d.cut(d.runs.map(r => r.e).filter(e => cut.includes(`${e.from}>${e.to}`))); sheet.lay();
    for (const l of labels) { const i = causes(l.box.id).find(i => i < reached && harmed(x.chain[i]).includes(l.box.id)); l.sub = i == null ? '' : `${i + 1}. ${x.chain[i].name}`; }
    li.rows.forEach((r, i) => { r.classList.toggle('off', stop != null && i >= stop); }); swaps.forEach((b, i) => { if (b) b.textContent = guards.has(i) ? 'Take this safeguard out' : 'Put this safeguard in'; });
    push.textContent = clock != null ? 'Pause' : done() ? 'Start again' : at < 0 ? W.run : 'Go on';
    says.textContent = stop != null ? `${stop ? 'It stops here' : 'It never starts'}. ${x.chain[stop].stop}` : at === n - 1 ? `Nothing stopped it. ${x.cost}` : at < 0 ? (guards.size ? 'A safeguard is in place. See how far it gets.' : `This is the system. ${W.run}, or open the rows one by one.`) : `${W.step} ${at + 1} of ${n}: ${x.chain[at].name}.`;
    refresh(); eng.touch();
  };
  const turn = i => { const r = li.rows[i]; if (r.open) step(i); else r.open = true; /* its row says step(i) */ }, step = i => { at = i; if (done()) clock = null; else if (clock != null) clock = performance.now(); show(); }, rest = () => { clock = null; show(); }, shut = () => { for (const r of li.rows) r.open = false; };
  const run = () => { if (still) return turn(guards.size ? Math.min(...guards) : n - 1); clock = performance.now(); turn(at + 1); }, again = () => { at = -1; clock = null; shut(); show(); }, swap = i => { if (guards.has(i)) guards.delete(i); else guards.add(i); at = -1; clock = null; if (!guards.has(i)) return show(); shut(); run(); };
  const li = rowsOf({ eng, calls, panel, changed: k => { if (k != null && k - 1 !== at) { if (k - 1 !== at + 1) clock = null; step(k - 1); } }, lit: k => { d.light(k ? runs(x.chain[k - 1]) : []); eng.touch(); } }, x.chain.map((c, i) => {
    const b = swaps[i] = c.stop ? el('button', null, { type: 'button', className: 'line', onclick: () => swap(i) }) : null; return { n: i + 1, name: c.name, nodes: () => real.filter(r => touched(c).includes(r.id)).map(r => r.o), body: [line('p', c.text, c.ref), ...(c.stop ? [list('facts', line('li', ['What would stop it', c.stop])), b] : [])] };
  }));
  const pick = el('select', null, { id: 'failure', onchange: () => open({ scene: 'links', arg: `${file.id}-${pick.value}`, swap: true }) }); pick.append(...[...file.items].sort((a, b) => (a.date < b.date ? -1 : 1)).map(f => new Option(`${f.name}, ${f.year}`, f.id, f === x, f === x))); side.append(tag('failure', W.one), pick);
  const top = el('section', null, { className: 'trend' }); top.append(...told(x, line), list('facts', line('li', ['Date', x.when ?? day(x.date)]), line('li', [W.harm ?? 'Harm', x.cost]))); const play = el('section', null, { className: 'trend' }); play.append(says, push); const own = x.live === 'bid' ? (await import('../live/bid.js')).default(line, file.bid) : null;
  const more = el('section', null, { className: 'trend' }), note = [x.after, x.quirk].filter(Boolean); more.append(...(note.length ? [list('quirks', ...note.map(q => line('li', q.text, q.ref)))] : []), ...x.doors.map(([to, name]) => { const i = to.indexOf(':'); return door(name, to.slice(0, i), to.slice(i + 1)); }), door(W.all, 'links', file.id), ...(file.id === 'privacy' ? [door('Protect yourself', 'links', 'protect')] : []), el('p', 'The drawing is simplified. It and "What would stop it" are conclusions of this page from the sources.'), ...(W.note ? [el('p', W.note)] : []));
  panel.append(top, play, ...li.rows, ...(own ? [own] : []), more); side.append(panel); show();
  /** The cause that a click on this box opens: the next one after the open row that touches it. */
  const cause = q => { const b = id(q?.node); if (!b) return null; const all = causes(b), o = li.rows.findIndex(r => r.open); return (all.find(i => i > o) ?? all[0]) + 1; }, part = q => { const k = cause(q); return k ? { n: k } : null; };
  return {
    root: d.root, title: x.name, caption: `${x.name}, ${x.year}. ${W.goes} through the system in ${n} steps.`, ...sheet.view, slides: true, beside: true, start: sheet.amount, explode: t => { sheet.amount = t; sheet.lay(); }, ...li.ways, point: q => li.ways.point(li.rows.some(r => r.open) ? null : part(q)), hint: q => (part(q) ? W.hint : null), choose: q => { const k = part(q); if (!k) return false; clock = null; return li.ways.choose(k); },
    credits: [...credits(file.refs.filter((_, i) => [x.ref, ...(x.live ? Object.values(file[x.live]) : []), x.quote?.ref, x.after?.ref, x.quirk?.ref, ...x.chain.map(c => c.ref)].includes(i))), ...made],
    tick() { sheet.tick(); if (clock == null) return; if (performance.now() - clock >= PACE) turn(at + 1); eng.touch(); },
    callouts: () => [...labels.map(l => Object.assign(l, { n: document.getElementById('stage').clientWidth <= 620 ? first(l.box.id) + 1 : undefined })), ...sheet.spare(eng.style.pixel > 1)], calm: d.areas.filter(a => a.skin).map(a => a.skin), words: () => (eng.style.pixel > 1 ? [] : d.words()),
  };
}
