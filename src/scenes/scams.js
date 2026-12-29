// Is this a scam? Three drawings: famous scams, late products and hyped ones on terraces, a message that the visitor judges line by line, and what each kind of scam costs in a year.
import { tools, list, frame, terraces, bed } from './protocols.js';
import { beside, section, floor } from './life.js';
import { towers } from './money.js';
import { table } from '../core/plot.js';
import { library } from '../core/tech.js';
import { el, tag, credits } from '../core/notes.js';
const VIEWS = { '': 'Famous scams and late products', check: 'Check a message', loss: 'What scams cost in a year' };
const said = new Map(); // the answers of this visit. They stay in the memory of this page
export async function page(app, id, first = '') {
  const [file, lib] = await Promise.all([app.data('scams'), library(app.data).catch(() => new Map())]), [name, message] = first.split('-'), view = VIEWS[name] ? name : '', { side, open } = app;
  const pick = el('select', null, { id: 'floor', onchange: () => open({ scene: 'links', arg: pick.value ? `scams-${pick.value}` : 'scams', swap: true }) }); pick.append(...Object.entries(VIEWS).map(([v, t]) => new Option(t, v, v === view, v === view))); side.append(tag('floor', 'Show'), pick);
  return view ? { title: `${file.title} ${VIEWS[view]}`, credits: credits(file.refs), callouts: () => [], radius: 24, ...(view === 'check' ? check(app, file, message) : loss(app, file)) } : stories(app, file, lib, first);
}

/** The stories on terraces, by what they promised. Those that cost a billion dollars, or many people, have the color. */
function stories(app, file, lib, first) {
  return terraces(app, file, lib, first, {
    id: 'scams', title: file.title, caption: `${file.items.length} promises that did not hold. Time runs to the right. The color marks the ones with the largest damage.`, early: 1770, spans: [[1770, '1770 to 1959'], [1960, '1960 to 1999'], [2000, '2000 to 2014'], [2015, 'since 2015']], over: 3.4, trend: 'On this page, by decade', intro: 'New technology is hard to check, so it is a good costume for a lie. But not all of these are scams. Vaporware is a product that is announced and comes late or never: often the makers believed in it.',
    bright: d => !!d.large, enter: d => (d.tech ? { scene: 'tech', arg: d.tech } : null),
    body: (d, { line, about }) => [line('p', d.what), line('p', ['Then', d.after], d.ref), list('facts', line('li', ['The sign', d.tell])), ...about(d.tech)],
    extra: ({ door }) => [door('Check a message: scam or real?', 'links', 'scams-check'), door('What do scams cost in a year?', 'links', 'scams-loss')],
  });
}

/** One made-up message, a strip for each line, and two blocks to answer with. After the answer, the lines with a sign of a scam have the color. */
function check(app, file, id) {
  const { kit, eng, open } = app, { T, box, at, group } = kit, all = file.messages, k = Math.max(0, all.findIndex(m => m.id === id)), M = all[k], known = said.has(M.id), right = said.get(M.id) === M.scam, root = new T.Group(), signs = [], nodes = [], phone = eng.w <= 620, V = (x, y, z) => new T.Vector3(x, y, z), W = phone ? 7.4 : 9.4, D = 1.16, long = M.lines.length * D, { line, door } = tools(app, new Map(), file);
  const to = m => open({ scene: 'links', arg: `scams-check-${m.id}`, swap: true }), answer = scam => { said.set(M.id, scam); to(M); }, button = (text, onclick) => el('button', text, { type: 'button', className: 'line push', onclick });
  root.add(at(bed(kit, eng, W + .5, long + .4), 0, -.1, 0)); signs.push(floor(T, -W / 2, -long / 2 - 1.4, M.name, W, phone ? .8 : .64));
  M.lines.forEach((l, i) => {
    const z = -long / 2 + (i + .5) * D, lit = known && l.tell, H = lit ? .34 : .16, g = group(at(box(W, H, D - .14, { tone: lit ? .55 : .97, accent: lit ? 1 : 0 }), 0, 0, z)); g.userData = { era: 7, part: { n: i + 1, name: l.text, note: known ? l.why : 'Is this a sign of a scam?' } }; root.add(g); nodes.push(g); const s = floor(T, -W / 2 + .25, 0, l.text, W - .5, phone ? .56 : .48, true, .8); signs.push({ ...s, one: true, at: () => V(-W / 2 + .25, H + .01, z - .4) });
  });
  const blocks = [['It is a scam', true], ['It is real', false]].map(([text, scam], i) => { const x = (i - .5) * (W / 2) + (phone ? 1 : 0), z = long / 2 + 1.5, mine = known && said.get(M.id) === scam, g = group(at(box(W / 2 - .3, mine ? .12 : .4, 1.3, { tone: .75, accent: mine ? 2 : 0 }), x, -.1, z)); g.userData = { part: { answer: scam, name: text, note: mine ? 'Your answer.' : 'Click to answer.' } }; root.add(g); signs.push({ ...floor(T, 0, 0, text, W / 2 - .6, .54, true, .8), align: undefined, at: () => V(x, mine ? .03 : .31, z - .4) }); return g; });
  const T_ = t => file.tells[t], next = all[(k + 1) % all.length], done = all.filter(m => said.has(m.id)), good = done.filter(m => said.get(m.id) === m.scam).length, chooser = el('nav', null, { className: 'near' }); chooser.append(...all.map(m => el('button', `${said.has(m.id) ? (said.get(m.id) === m.scam ? '✓ ' : '✗ ') : ''}${m.name}`, { type: 'button', className: 'line', ariaCurrent: m === M ? 'true' : null, onclick: () => to(m) })));
  const top = known ? section(`${right ? 'Right' : 'Not right'}: this one is ${M.scam ? 'a scam' : 'real'}`, line('p', ['What to do', M.do]), ...(M.scam ? [el('p', 'The lines with the color carry a sign. Open them in the list.')] : []), button(`Next: ${next.name}`, () => to(next))) : section('Is this a scam?', el('p', file.check.what), button('It is a scam', () => answer(true)), button('It is real', () => answer(false))); top.role = 'status';
  const li = beside(app, known ? M.lines.map((l, i) => ({ name: l.text, nodes: () => [nodes[i]], body: [el('p', l.why), ...(l.tell ? [line('p', [T_(l.tell).name, T_(l.tell).text], T_(l.tell).ref)] : [])] })) : [], [top, section(done.length ? `The messages: ${good} of ${done.length} right` : 'The messages', chooser, el('p', file.check.warn)), ...(known ? [section('The signs of a scam', list('facts', ...Object.values(file.tells).map(t => line('li', [t.name, t.text], t.ref))))] : []), door('Read the famous cases', 'links', 'scams')]);
  const sight = frame(kit, [new T.Box3(V(-W / 2, -.1, -long / 2 - 1.3), V(W / 2, .4, long / 2 + 2.2))], [.4, .5, .4]); if (phone) sight.view.height *= 1.28; // both blocks stay on the screen
  const chosen = d => d?.answer ?? d?.item?.answer;
  return {
    root, caption: known ? (M.scam ? 'The lines with the color carry a sign of a scam.' : 'This message is real: no line carries a sign of a scam.') : 'A message, line by line. Press one of the two blocks: is it a scam, or is it real?', signs: () => signs, ...sight, ...li.ways,
    point: d => { const a = chosen(d); if (a == null) return known ? li.ways.point(d) : eng.highlight(d?.node ? [d.node] : null); eng.highlight([blocks[a ? 0 : 1]]); },
    choose: d => { const a = chosen(d); if (a == null) return known ? li.ways.choose(d) : false; answer(a); return true; },
  };
}

/** What people reported to the FBI, one tower for each kind of scam. */
function loss(app, file) {
  const S = file.loss, { line, door } = tools(app, new Map(), file), n = d => (d.value / 1e9).toFixed(1), money = d => `${n(d)} billion USD`, story = id => file.items.find(x => x.id === id);
  const { nodes, ...drawn } = towers(app, S.items, { n, part: d => ({ name: d.name, note: `${money(d)} in 2025. ${d.what}` }), enter: d => d.story && { scene: 'links', arg: `scams-${d.story}` } });
  let figures; const li = beside(app, S.items.map((d, i) => ({ name: d.name, nodes: () => [nodes[i]], body: [line('p', d.what), line('p', `${money(d)} in 2025.`, S.ref), ...(d.story ? [door(`Read a case: ${story(d.story).name}`, 'links', `scams-${d.story}`)] : [])] })), [
    section('What people lost in 2025', line('p', S.what, S.ref), line('p', S.warn), figures = table('All numbers as a table', ['Kind', 'Billion USD'], S.items.map(d => [d.name, n(d)]))), door('Check a message: scam or real?', 'links', 'scams-check'), door('Read the famous cases', 'links', 'scams')], k => figures?.pick(k == null ? -1 : k - 1));
  return { ...drawn, ...li.ways, caption: 'Each tower is the money that people in one year reported as lost to one kind of scam, in billions of dollars.' };
}
