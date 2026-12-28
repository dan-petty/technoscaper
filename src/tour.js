// Guided tours: a row of drawings with a short text for each stop. The list is a dialog, and the stop is a box under the title of the drawing.
// A tour takes nothing away: the visitor can go into each drawing and come back. The address keeps the stop: ?tour=how-computers-remember.3
import { brief, long, pieces, trip } from './core/trip.js';
const el = (t, text, o, ...kids) => { const e = Object.assign(document.createElement(t), text != null && { textContent: text }, o); e.append(...kids); return e; };
/** data: reads a file of data/. box: the place for the stop. go: opens a scene. play: starts the game. replan: the labels look for new places. */
export function guide({ data, box, go, replan, play }) {
  let tour = null, at = 0, dialog = null; const all = () => data('tours').then(d => d.tours);
  const step = el('small'), text = el('p'), back = el('button', 'Back', { type: 'button', onclick: () => to(at - 1) }), next = el('button', '', { type: 'button', className: 'next', onclick: () => (away() ? to(at) : at === tour.stops.length - 1 ? list() : to(at + 1)) }), end = el('button', 'End tour', { type: 'button', className: 'end', onclick: () => { tour = null; show(); document.getElementById('tours').focus({ preventScroll: true }); } });
  const meter = el('dl'), note = el('small', '', { className: 'note' }), track = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), facts = {}; track.setAttribute('aria-hidden', 'true'); track.setAttribute('preserveAspectRatio', 'none');
  for (const [k, name] of [['by', 'Carried by'], ['km', 'Way so far'], ['ms', 'At least']]) meter.append(el('div', null, {}, el('dt', name), facts[k] = el('dd')));
  /** The meter of a tour that follows one message. */
  const gauge = on => {
    const m = on && trip(tour.stops, at); track.style.display = m ? '' : 'none'; meter.hidden = !m; note.hidden = !on || !tour.note || (at > 0 && at < tour.stops.length - 1); note.textContent = tour?.note ?? ''; if (!m) return; Object.assign(facts.by, { textContent: m.by }); facts.km.textContent = long(m.km); facts.ms.textContent = brief(m.ms);
    track.setAttribute('viewBox', `0 0 ${tour.stops.length * 30} 16`); track.replaceChildren(...pieces(tour.stops, 30, 8).map((p, i) => { const l = document.createElementNS('http://www.w3.org/2000/svg', 'polyline'); l.setAttribute('points', p.map(q => q.join()).join(' ')); l.setAttribute('class', i < at ? 'past' : i === at ? 'now' : 'next'); return l; }));
  };
  box.append(step, text, track, meter, note, el('div', null, {}, back, next, end)); text.setAttribute('aria-live', 'polite');
  let here = ''; /* the page on the screen, as a door */ const away = (i = at) => { const door = tour.stops[i][0]; return here !== door && !(door.startsWith('assembly:') && here.startsWith(`${door}-`)) /* a part of the machine is still this stop */; };
  const to = i => { at = i; return go(...tour.stops[i][0].split(':')); };
  const show = () => {
    const off = tour && away(), url = new URL(location.href), last = tour && at === tour.stops.length - 1; box.hidden = !tour; box.classList.toggle('at', !!tour && !off);
    if (tour && !off) url.searchParams.set('tour', `${tour.id}.${at + 1}`); else url.searchParams.delete('tour'); if (url.href !== location.href) try { history.replaceState(history.state, '', url); } catch { /* a sandbox can refuse it */ }
    if (tour) { step.textContent = `${tour.name}: ${at + 1} of ${tour.stops.length}`; text.textContent = off ? '' : tour.stops[at][1]; text.hidden = off; back.hidden = off || !at; gauge(!off); next.textContent = off ? 'Back to the tour' : last ? 'More tours' : 'Next'; } replan();
  };
  const list = async () => {
    if (!dialog) {
      const rows = (await all()).map(t => el('li', null, {}, el('button', null, { type: 'button', onclick: () => { dialog.close(); start(t.id); } }, el('b', t.name), el('small', `${t.what} ${t.stops.length}\u00a0stops.`))));
      dialog = el('dialog', null, { id: 'routes', onclick: e => { if (e.target === dialog) dialog.close(); } }, el('div', null, {}, el('h2', 'Guided tours'), el('button', 'Close', { type: 'button', onclick: () => dialog.close() })), el('ul', null, {}, ...rows, el('li', null, {}, el('button', null, { type: 'button', onclick: () => { dialog.close(); play(); } }, el('b', 'Play a game'), el('small', 'Find three places on the globe and three parts of machines.'))))); dialog.setAttribute('aria-label', 'Guided tours'); dialog.addEventListener('keydown', e => e.stopPropagation()); /* the keys of the drawing rest */ document.body.append(dialog);
    }
    if (!dialog.open) dialog.showModal();
  };
  /** Starts a tour at a stop, counted from 1. Answers false when there is no such tour. */
  const start = async (id, stop = 1) => { const t = (await all()).find(x => x.id === id); if (!t) return false; tour = t; await to(Math.min(t.stops.length, Math.max(1, Math.trunc(+stop) || 1)) - 1); return true; };
  return { list, start, moved(scene, arg) { here = `${scene}:${arg}`; if (tour) { if (away()) at = [at - 1, at + 1].find(i => tour.stops[i] && !away(i)) ?? at; /* the Back button of the browser goes from stop to stop */ show(); } return !!tour && !away(); } };
}
