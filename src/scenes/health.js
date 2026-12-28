// The health of the boxes of a diagram: a frame on the plate of each box that has a health line, and the panel with the problems, the time and the source.
// The frames speak as the rings on the globe do: flat is quiet, lit is a problem, and the higher the worse. A narrow frame means that nobody knows.
import { LOOKS } from './lamps.js';
import { LEVELS, health, prometheus, recorded, base } from '../live/health.js';
const EVERY = 30, BEAT = 420, HIGH = { unknown: .03, ok: .03, warning: .1, problem: .2 }, OUT = .575, IN = .475, NARROW = .54, bad = l => l === 'warning' || l === 'problem';
const SIGNS = [['ok', 'no problem'], ['warning', 'warning'], ['problem', 'problem'], ['unknown', 'not known']];
// What the visitor chose last, so that it is still there after a change of the text. The address stays in the memory of this page: it is not in the link and not in the storage of the browser.
const kept = { from: 'example', address: '', minute: null, last: null }; // last: the last answer of the server, for a drawing that changes before the next one

/** Frames for these nodes. Returns set(id, level); no level: no frame. */
export function frames({ T, KIND, mesh, roundRect }, nodes) {
  const shape = r => { const s = roundRect(OUT * 2, OUT * 2, .06); s.holes = [roundRect(r * 2, r * 2, .03, new T.Path())]; return new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 4 }).rotateX(-Math.PI / 2); }, wide = shape(IN), narrow = shape(NARROW), looks = LOOKS(KIND).map((l, i) => (i === 2 ? { ...l, accent: 3 } : l)) /* accent 3: a problem on a white slab */, all = new Map();
  for (const n of nodes) all.set(n.id, [wide, narrow, wide].map((g, i) => { const m = mesh(g, { ...looks[i], cast: false, swells: true }); m.position.y = n.foot; m.visible = false; n.o.add(m); return m; }));
  return (id, level) => all.get(id)?.forEach((m, i) => { m.visible = !!level && i === (bad(level) ? 2 : level === 'ok' ? 0 : 1); if (level) m.scale.y = HIGH[level]; });
}

/**
 * d: the drawing, calls: its labels, watched and wrong: from watches(), light(runs): these cables stay lit while nothing is chosen, pick(node): show this box, relabel(): the words of the labels changed.
 * Returns { box: the section for the panel, go(minute), end() }.
 */
export async function monitor({ kit, eng, data }, { d, calls, watched, wrong, light, pick, relabel, file = 'shop' }) {
  const el = (t, text, o = {}, ...kids) => { const e = Object.assign(document.createElement(t), text == null ? {} : { textContent: text }, o); e.append(...kids); return e; }, sign = l => el('i', null, { className: `sign ${l}` }), clock = t => new Date(t).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', ...(kept.from === 'example' ? { timeZone: 'UTC' } : { second: '2-digit' }) });
  const list = watched.map(w => ({ ...w, node: d.nodes.find(n => n.id === w.id && n.kind !== 'junction') })), lost = [...wrong, ...list.filter(w => !w.node).map(w => ({ line: w.line, why: d.areas.some(a => a.id === w.id) ? `"${w.id}" is a group. Only a box can have a health line` : `There is no box "${w.id}"` }))].sort((a, b) => a.line - b.line), mine = list.filter(w => w.node), set = frames(kit, mine.map(w => w.node));
  const hour = await data(`health/${file}`).catch(() => null), tape = hour && recorded(hour); for (const w of mine) { w.call = calls.find(c => c.node === w.node.model); w.sub = w.call?.sub; }
  let over = false, timer, wait, beat, turn = 0, words = '', minute = Math.min(kept.minute ?? hour?.show ?? 0, hour?.minutes ?? 0);
  const sum = el('p', null, { className: 'sum' }), range = el('input', null, { type: 'range', min: 0, max: hour?.minutes ?? 0, value: minute, ariaLabel: 'Time' }), time = el('output'), play = el('button', 'Play', { type: 'button', className: 'line' }), row = el('div', null, { className: 'hour' }, el('label', null, {}, range, time), play), story = el('p', null, { className: 'story' }), alerts = el('ul', null, { className: 'alerts' }), key = el('p', null, { className: 'key' }, ...SIGNS.map(([l, name]) => el('span', null, {}, sign(l), ` ${name}`)));
  const from = el('select', null, { ariaLabel: 'Source of the health data' }, new Option('Example: one recorded hour', 'example'), new Option('Your Prometheus server', 'server')), url = el('input', null, { type: 'text', inputMode: 'url', autocomplete: 'off', spellcheck: false, placeholder: 'http://localhost:9090', ariaLabel: 'Address of your Prometheus server', value: kept.address }), ask = el('form', null, { className: 'find' }, url, el('button', 'Connect', { type: 'submit' })), told = el('p', null, { className: 'when' }); told.setAttribute('role', 'status'); sum.setAttribute('role', 'status'); from.value = kept.from;
  const own = el('details', null, { name: 'boxes' }, el('summary', null, {}, el('span', 'Use it with your own diagram')), el('p', 'Add one line for each box. Mermaid takes these lines as comments, so the text works everywhere.'), el('pre', '%% health web {job="web"}'), el('p', 'The part in braces is a label selector of Prometheus. It says which alerts and which targets belong to the box.')), more = el('div', null, { className: 'boxes' }, own);
  const box = el('section', null, { className: 'health' }, el('h3', 'Health'), ...(mine.length ? [sum, row, story, alerts, key, from, ask, told] : []), ...(lost.length ? [el('ul', null, { className: 'quirks' }, ...lost.map(w => el('li', `Line ${w.line}: ${w.why}.`)))] : []), more);

  /** Draw a reading. null: there is none, and nobody knows the health of any box. */
  const show = (reading, rest = true) => {
    const states = new Map(mine.map(w => [w.id, health(reading, w)])), ill = mine.filter(w => bad(states.get(w.id).level)).sort((a, b) => (states.get(a.id).since ?? Infinity) - (states.get(b.id).since ?? Infinity)), blind = mine.filter(w => states.get(w.id).level === 'unknown').length, n = ill.length;
    for (const w of mine) set(w.id, states.get(w.id).level);
    sum.replaceChildren(el('b', n ? `${n} of ${mine.length} boxes ${n === 1 ? 'has' : 'have'} a problem` : blind === mine.length ? 'Nobody knows the health of these boxes' : `No problem in ${mine.length - blind} of ${mine.length} boxes`), ...(blind && blind < mine.length ? [`. ${blind} not known`] : []), '.');
    alerts.replaceChildren(...ill.map((w, i) => { const s = states.get(w.id), b = el('button', null, { type: 'button', onclick: () => pick(w.node) }, sign(s.level), el('span', null, {}, el('b', w.node.label), el('small', [s.text, s.since && `Since ${clock(s.since)}${i === 0 && n > 1 ? ', the first one' : ''}`].filter(Boolean).join('. ').replace(/\.\. /, '. ')))); return el('li', null, {}, b); })); alerts.hidden = !n;
    const sick = new Set(ill.map(w => w.id)); light(d.runs.filter(({ e }) => sick.has(e.from) && sick.has(e.to))); eng.touch();
    const now = mine.map(w => { const { level, text } = states.get(w.id); return bad(level) ? (text.length > 36 ? `${text.slice(0, 35).trimEnd()}\u2026` : text).replace(/\.$/, '') : level === 'unknown' && reading ? 'no data' : ''; }); if (now.join('\n') === words) return; words = now.join('\n'); mine.forEach((w, i) => { if (w.call) w.call.sub = now[i] || w.sub; }); clearTimeout(wait); wait = setTimeout(relabel, rest ? 0 : 260); // while the time moves, the labels wait until it rests
  };
  const at = (m, rest) => { minute = kept.minute = m; range.value = m; const r = tape.at(m); time.textContent = clock(r.at); story.textContent = hour.story.findLast(s => s.minute <= m)?.text || ''; show(r, rest); };
  const stop = () => { clearInterval(beat); beat = 0; play.textContent = 'Play'; };
  const read = async () => { const mark = ++turn; clearTimeout(timer); let r = null, says; if (!document.hidden) { try { r = await prometheus(kept.address).read(); says = `Read ${clock(r.at)}, every ${EVERY} seconds: ${r.alerts.length} alert${r.alerts.length === 1 ? '' : 's'}, ${r.targets.length} target${r.targets.length === 1 ? '' : 's'}.`; } catch (e) { says = `${e.message} Asked ${clock(Date.now())}, again in ${EVERY} seconds.`; } if (over || mark !== turn) return; kept.last = r; told.textContent = says; show(r); } timer = setTimeout(read, EVERY * 1000); };
  /** Change the source, or start with the present one. */
  const open = () => { stop(); turn++; clearTimeout(timer); const live = kept.from === 'server'; row.hidden = story.hidden = live || !tape; ask.hidden = !live; told.textContent = live ? (kept.address ? 'Asking\u2026' : 'The page asks your server for its alerts and its targets. Your browser may ask you first if the page may reach your network. The address and the answers stay in this browser.') : hour?.what || 'The example did not load. Check the connection.'; if (!live && tape) at(minute, true); else { show(live && kept.address && Date.now() - kept.last?.at < EVERY * 1000 ? kept.last : null); if (live && kept.address) read(); } };
  range.oninput = () => { stop(); at(+range.value, false); }; from.onchange = () => { kept.from = from.value; open(); };
  play.onclick = () => { if (beat) return stop(); if (minute >= hour.minutes) at(0, true); play.textContent = 'Pause'; beat = setInterval(() => { at(minute + 1, true); if (minute >= hour.minutes) stop(); }, BEAT); };
  ask.onsubmit = e => { e.preventDefault(); kept.last = null; try { kept.address = base(url.value, location.protocol === 'https:'); url.value = kept.address; } catch (e) { kept.address = ''; told.textContent = `${e.message}.`; turn++; clearTimeout(timer); return show(null); } open(); };
  if (mine.length) open();
  return { box, go(m) { if (kept.from !== 'example' || !tape || m == null) return; stop(); at(m, true); }, end() { over = true; stop(); clearTimeout(timer); clearTimeout(wait); } };
}
