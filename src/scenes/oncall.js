// The game "On call": an alert, a drawing of the system, and a clock. The visitor looks at the boxes, names the cause and chooses the repair.
import { place, made } from './diagram.js';
import { frames } from './health.js';
import { wrap } from '../graph/letters.js';
import { go } from '../core/doors.js';
import { begin, check, blame, repair, reply, level, BLAME, REPAIR } from '../core/oncall.js';
import { el, tag, writer, credits } from '../core/notes.js';
const NS = 'http://www.w3.org/2000/svg', MARK = { ok: 'looks normal', warning: 'strange', problem: 'the cause' };
/** The best try of each case, in minutes. It stays in this browser. */
const best = { get: () => { try { return JSON.parse(localStorage.oncall || '{}'); } catch { return {}; } }, add: (id, n) => { try { const b = best.get(); if (!(b[id] <= n)) localStorage.oncall = JSON.stringify({ ...b, [id]: n }); } catch { /* a browser without storage forgets it */ } } };
/** The graph of the alert: a line with its first and last value. */
function graph({ name, unit, values, span }) {
  const W = 320, H = 86, X = [4, 316], Y = [64, 20], svg = document.createElementNS(NS, 'svg'), top = Math.max(...values), add = (t, a, text) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (text) e.textContent = text; svg.append(e); }, at = (v, i) => [X[0] + (X[1] - X[0]) * i / (values.length - 1), Y[0] - (Y[0] - Y[1]) * v / top];
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'plot'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', `${name}, ${span}: from ${values[0]}${unit} to ${values.at(-1)}${unit}.`);
  add('path', { class: 'axis', d: `M${X[0]} ${Y[0]}H${X[1]}` }); add('path', { class: 'run', d: values.map((v, i) => `${i ? 'L' : 'M'}${at(v, i).map(q => q.toFixed(1)).join(' ')}`).join('') }); add('text', { x: X[0], y: 12 }, name); add('text', { x: X[1], y: 12, 'text-anchor': 'end' }, `${values.at(-1)}${unit}`); add('text', { x: X[0], y: 80 }, span); add('text', { x: X[1], y: 80, 'text-anchor': 'end' }, 'now'); return svg;
}
export async function page(app, id, first) {
  const { kit, eng, side, refresh, open, calls: marks } = app, book = await app.data('oncall/index'), entry = book.cases.find(c => c.id === first) || book.cases[0], c = await app.data(`oncall/${entry.id}`), line = writer(book.refs), nth = book.cases.indexOf(entry), next = book.cases[(nth + 1) % book.cases.length];
  const sheet = await place({ kit, eng, refresh }, c.text.join('\n'), { draw: c.draw, plan: c.plan }, true, .7), { d, spare } = sheet, real = d.nodes.filter(n => c.checks[n.id]), boxes = [...d.areas.flatMap(a => real.filter(b => b.on === a)), ...real.filter(b => !b.on)] /* group by group, as in the list */, set = frames(kit, boxes); let s = begin(), told = '';
  for (const o of [...boxes.map(n => n.o), ...d.areas.filter(a => a.skin).map(a => a.skin.parent)]) o.userData.label = { ...o.userData.label, enter: undefined, note: '' }; for (const n of boxes) n.o.userData.label.note = 'Click to look at it.'; // no doors: they would lead out of the game
  const calls = boxes.map(n => { const [text, ...more] = wrap(n.label, 26).split('\n'), own = more.join(' '); return { id: n.id, own, text, sub: own, node: n.model, at: () => n.model.localToWorld(n.aim.clone().setY(n.aim.y - n.foot)) }; });

  const button = (text, f, o) => el('button', text, { type: 'button', className: 'line', onclick: f, ...o }), won = best.get(), pick = el('select', null, { id: 'case', onchange: () => open({ scene: 'links', arg: `oncall-${pick.value}`, swap: true }) }); pick.append(...book.cases.map(x => new Option(`${x.name}${won[x.id] ? ' \u2713' : ''}`, x.id, x === entry, x === entry)));
  const time = el('p', null, { className: 'last' }), prize = el('div'), list = el('div', null, { className: 'boxes' }), rows = new Map(), story = el('section', null, { className: 'trend' }), title = el('h3', 'Look at the boxes'), repairs = el('section', null, { className: 'trend' }); time.setAttribute('role', 'status'); repairs.hidden = true;
  const ring = el('p', null, { className: 'ring' }); ring.append(el('b', `${c.at} `), c.alert); story.append(ring, graph(c.graph), el('p', c.what), time);
  /** Light one box in the drawing. */ const show = n => { eng.highlight(n ? [n.o] : []); marks.mark(n ? calls.find(x => x.id === n.id) : null); eng.touch(); }, chosen = () => boxes.find(n => rows.get(n.id).row.open);
  for (const [i, n] of boxes.entries()) {
    const x = c.checks[n.id], row = el('details', null, { name: 'boxes' }), head = el('summary'), state = el('small'), tell = el('p', null, { className: 'reply' }), it = button('This is the cause', () => { s = blame(c, s, n.id); told = n.id; step(); if (s.found) repairs.scrollIntoView({ block: 'nearest' }); }); tell.hidden = true;
    head.append(...(eng.w <= 620 ? [el('b', i + 1)] : []), el('span', n.label), state); /* a phone shows only numbers in the drawing */ row.append(head, el('p', x.tool, { className: 'tool' }), el('pre', x.out.join('\n')), el('p', x.says), it, tell); head.onpointerenter = () => show(n); head.onpointerleave = () => show(chosen()); row.ontoggle = () => { if (row.open) { s = check(c, s, n.id); step(); } show(chosen()); }; rows.set(n.id, { row, state, it, tell }); list.append(row);
  }
  const options = c.fixes.map((f, i) => { const li = el('li'), b = button(f.text, () => { s = repair(c, s, i); step(); if (s.solved) { best.add(c.id, s.minutes); prize.scrollIntoView({ block: 'nearest' }); } }), says = el('p', f.says); says.hidden = true; li.append(b, says); return { li, b, says }; }), ways = el('ul', null, { className: 'fixes' }); ways.append(...options.map(o => o.li)); repairs.append(el('h3', 'How do you repair it?'), ways);
  const about = el('details', null, { className: 'tip' }); about.append(el('summary', 'The rules'), el('p', `Each look takes the minutes that stand beside it. A wrong cause takes ${BLAME} minutes, a wrong repair ${REPAIR}. The clock does not run while you think.`), el('p', 'Real: the mechanism, the tools and the kind of their answers. Made up: the companies, the names and the numbers. The output is shortened.'));
  const panel = el('div', null, { id: 'part-panel', className: 'parts connect oncall' }), low = el('section', null, { className: 'trend' }); low.append(prize); prize.setAttribute('role', 'status'); low.hidden = true; panel.append(story, title, list, repairs, low, about); side.append(tag('case', 'Incident'), pick, panel);

  const content = {}, words = () => (s.solved ? `Repaired after ${s.minutes} minutes.` : s.found ? `Cause found after ${s.minutes} minutes. Choose the repair.` : s.checked.length ? `${s.minutes} minutes, ${s.checked.length} of ${boxes.length} boxes. Which one is the cause?` : 'The clock starts with your first look. Click a box.');
  /** Show the state in the drawing and in the panel. */
  const step = quiet => {
    for (const n of boxes) { const { state, it, tell } = rows.get(n.id), l = level(c, s, n.id), wrong = s.wrong.includes(n.id); set(n.id, l); state.textContent = l ? MARK[l] : `${c.checks[n.id].min} min`; it.hidden = s.found; it.disabled = wrong; tell.hidden = !wrong; if (wrong) tell.textContent = `${reply(c, n.id)} ${BLAME} minutes lost.`; const call = calls.find(x => x.id === n.id); call.sub = l ? MARK[l] : call.own; }
    options.forEach((o, i) => { const done = s.tried.includes(i); o.says.hidden = !done; if (done) o.says.textContent = `${c.fixes[i].says}${c.fixes[i].ok ? '' : ` ${REPAIR} minutes lost.`}`; o.b.disabled = done || s.solved; o.li.className = done ? (c.fixes[i].ok ? 'yes' : 'no') : ''; });
    time.textContent = words(); repairs.hidden = !s.found; low.hidden = !s.solved; if (s.solved && !prize.childElementCount) {
      const all = Object.keys(best.get()).filter(k => book.cases.some(x => x.id === k)).length, done = el('div', null, { className: 'row-game' }); prize.append(el('h3', 'What happened'), line('p', c.after.text, c.after.ref), line('p', ['Next time', c.lesson.text], c.lesson.ref), ...(c.more ? [line('p', c.more.text, c.more.ref)] : []), el('p', `${all || 1} of ${book.cases.length} incidents solved.`));
      done.append(...c.doors.map(([name, to]) => button(name, () => open(go(to)))), button(`Next: ${next.name}`, () => open({ scene: 'links', arg: `oncall-${next.id}` }), { className: 'line main' }), button('Try it again', () => open({ scene: 'links', arg: `oncall-${c.id}`, swap: true }))); prize.append(done);
    }
    content.caption = s.checked.length ? words() : `${c.name}. ${words()}`; const cap = document.getElementById('cap'); if (quiet) return; /* the page is not there yet */ if (cap && eng.content === content) cap.textContent = content.caption; eng.index(); refresh(); eng.touch(); // a phone shows the caption also when the text is folded away
  };
  step(true); if (best.get()[c.id]) time.textContent += ` Your best time: ${best.get()[c.id]} minutes.`;
  const small = () => document.getElementById('stage').clientWidth <= 620, key = o => boxes.find(n => n.model === o || n.o === o);
  return Object.assign(content, {
    root: d.root, title: `On call: ${c.name}`, ...sheet.view, slides: true, beside: true, start: .7, explode: t => { sheet.amount = t; sheet.lay(); }, tick: sheet.tick,
    choose(x) { const n = key(x.node); if (!n) return false; const { row } = rows.get(n.id); row.open = !row.open; if (row.open) row.scrollIntoView({ block: 'nearest' }); return true; }, hint: x => { const n = key(x.node); return n ? (s.checked.includes(n.id) ? 'Click to read it again.' : `Click to look at it: ${c.checks[n.id].min} minutes.`) : null; }, point: x => show(key(x?.node) || chosen()),
    callouts: () => [...calls.map((x, i) => Object.assign(x, { n: small() ? i + 1 : undefined })), ...spare(eng.style.pixel > 1)], calm: d.areas.filter(a => a.skin).map(a => a.skin), words: () => (eng.style.pixel > 1 ? [] : d.words()), credits: [...credits([...new Set([c.after, c.lesson, c.more].filter(Boolean).map(t => t.ref))].map(i => book.refs[i])), ...made],
  });
}
