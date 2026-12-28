// The game "Find it": three places on the globe and three parts of machines, in turn. The drawings are the usual ones without names, and the question takes the place of the text.
// The address keeps the questions: ?game=word. Points stay in this browser.
import { library } from './core/tech.js';
import { catalogue } from './parts/index.js';
import { FULL, PRICE, TRIES, dice, draw, placesOf, partsOf, byDistance, left, onGlobe, praise } from './core/game.js';
const el = (t, text, o, ...kids) => { const e = Object.assign(document.createElement(t), text != null && { textContent: text }, o); e.append(...kids); return e; };
const RAD = Math.PI / 180, ROUNDS = 3, GLOBE = 'years-1794'; // a globe without anything of today
const on = (lon, lat, r = 1.003) => [r * Math.cos(lat * RAD) * Math.sin(lon * RAD), r * Math.sin(lat * RAD), r * Math.cos(lat * RAD) * Math.cos(lon * RAD)];
const km = (a, b) => 12742 * Math.asin(Math.min(1, Math.sqrt(Math.sin((b.lat - a.lat) * RAD / 2) ** 2 + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin((b.lon - a.lon) * RAD / 2) ** 2)));
const best = { get: () => { try { return +localStorage.game || 0; } catch { return 0; } }, set: v => { try { localStorage.game = v; } catch { /* a browser without storage forgets it */ } } };
/** app: the page. go: opens a scene. part: (x, y, finger) => { name, node } or null, the part of a machine at a point. refresh: make the labels again. say: the line under the title. */
export function game({ app, go, open, part, refresh, say, still }) {
  const { eng, kit: { T } } = app, V = a => new T.Vector3(...a); let run = null; // { seed, list, at, pin, wrong, named, done, last }
  const link = seed => { const url = new URL(location.href); if (seed) url.searchParams.set('game', seed); else url.searchParams.delete('game'); if (url.href !== location.href) try { history.replaceState(history.state, '', url); } catch { /* a sandbox can refuse it */ } return url.href; };
  const questions = async seed => {
    const roll = dice(seed), lib = await library(app.data), places = draw(placesOf([...lib.values()].sort((a, b) => (a.id < b.id ? -1 : 1))), ROUNDS, roll);
    const parts = await Promise.all(draw(catalogue, ROUNDS, roll).map(async m => { const k = roll(); /* before the wait, so that the order stays the same */ const all = partsOf(m.id, m.name, await app.data(`parts/${m.id}`)); return all[Math.floor(k * all.length)]; }));
    return places.flatMap((p, i) => [p, parts[i]]).filter(Boolean);
  };
  const door = q => (q.kind === 'place' ? ['world', GLOBE] : ['assembly', q.machine]);
  const start = async seed => { seed = String(seed || Math.random().toString(36).slice(2, 7)).replace(/[^\w-]/g, '').slice(0, 24) || 'a'; const list = await questions(seed); run = { seed, list, at: -1, sum: 0 }; await next(); return true; };
  const next = async () => { const r = run, q = r.list[r.at + 1]; if (!q) return finish(); Object.assign(r, { at: r.at + 1, pin: null, wrong: 0, named: false, done: false, last: '' }); const [scene, arg] = door(q); if (here[0] === scene && here[1] === arg) { eng.home(); show(); refresh(); } else { r.ready = false; /* no click on the old drawing counts */ await go(scene, arg, r.at > 0); } };
  let here = [];
  const button = (text, f, o) => el('button', text, { type: 'button', className: 'line', onclick: f, ...o }), points = q => `${q.got} ${q.got === 1 ? 'point' : 'points'}`;
  const end = () => button('End the game', () => { const [scene, arg] = here; stop(); go(scene, scene === 'world' ? '' : arg); });
  /** The question, or its answer. */
  const card = () => {
    const r = run, q = r.list[r.at], place = q.kind === 'place', box = el('section', null, { id: 'part-panel', className: 'game' });
    box.append(el('p', `Question ${r.at + 1} of ${r.list.length} \u00b7 ${r.sum} points`, { className: 'when' }), el('h2', place ? 'Where on Earth was this?' : `Find this part: ${q.title}`));
    box.append(el('p', null, { className: 'clue' }, ...(place ? [el('b', `${q.title}, ${q.year}. `), q.text] : [q.text])));
    if (r.named || r.done) box.append(el('p', null, { className: 'name' }, el('b', q.name)));
    const live = el('p', r.last, { className: 'last' }); live.setAttribute('role', 'status'); box.append(live);
    if (!r.done) {
      if (!r.last) live.textContent = place ? 'Click the globe to put your mark there. Drag to turn it.' : 'Click the part in the drawing. "Take apart" and the turn buttons help.';
      box.append(el('div', null, { className: 'row-game' }, ...(place ? [button('This is my answer', answer, { disabled: !r.pin, className: 'line main' })] : []), ...(r.named ? [] : [button(`Show the name (\u2212${PRICE})`, () => { r.named = true; show(); })]), ...(place ? [] : [button('Show the answer', () => reveal(0, ''))]), end()));
    } else {
      if (q.fact) box.append(el('p', q.fact), ...(q.ref ? [el('p', null, { className: 'when' }, el('a', q.ref.publisher, { href: q.ref.url, title: q.ref.title, target: '_blank', rel: 'noopener' }))] : []));
      box.append(el('div', null, { className: 'row-game' }, button(r.at + 1 < r.list.length ? 'Next question' : 'See the result', next, { id: 'game-next', className: 'line main' }), end()));
    }
    return box;
  };
  const put = node => { const s = document.getElementById('side'); s.hidden = false; s.replaceChildren(node); s.scrollTop = 0; eng.touch(); };
  const show = () => { say(run.list[run.at].kind === 'place' ? 'Find the place on the globe.' : 'Find the part in the machine.'); put(card()); };
  /** The end of a question. */
  const reveal = (got, text) => {
    const r = run, q = r.list[r.at]; q.got = got; r.sum += got; r.done = true; r.last = `${text}${text ? ' ' : ''}${got === FULL ? 'All 100 points.' : `${points(q)}.`}`; show();
    if (q.kind === 'place') eng.fly({ az: q.lon * RAD, pol: Math.min(2.4, Math.max(.6, (90 - q.lat) * RAD)) }, still ? 0 : 900).then(() => run === r && refresh()); else { const p = app.content.callouts?.(app).find(c => c.text === q.name); eng.highlight(p?.node || null); eng.wish = p?.node; }
    refresh(); document.getElementById('game-next')?.focus({ preventScroll: true });
  };
  const answer = () => { const r = run, q = r.list[r.at]; if (!r.pin || r.done) return; const far = km(r.pin, q); r.far = far; reveal(left(byDistance(far), 0, r.named), far < 100 ? 'You found it.' : `Your mark is ${(Math.round(far / 10) * 10).toLocaleString('en')} km away.`); };
  const finish = () => {
    const r = run, all = FULL * r.list.length, was = best.get(), box = el('section', null, { id: 'part-panel', className: 'game' }), status = el('p', '', { className: 'when' }), high = r.sum > was; status.setAttribute('role', 'status'); if (high) best.set(r.sum); r.over = true; eng.highlight(null); say('The result of your game.');
    box.append(el('h2', `${r.sum} of ${all} points`), el('p', `${praise(r.sum / all)} ${high && was ? `Your best result before was ${was}.` : high ? '' : `Your best result is ${was}.`}`), el('h3', 'Read more'), el('ul', null, {}, ...r.list.map(q => el('li', null, {}, el('button', q.kind === 'place' ? q.title : `${q.title}: ${q.name}`, { type: 'button', onclick: () => { stop(); open(...(q.kind === 'place' ? ['tech', q.tech] : ['assembly', q.machine])); } }), ` ${q.got}`))));
    box.append(el('div', null, { className: 'row-game' }, button('Play again', () => start(), { className: 'line main' }), button('Another game: connect it', () => { stop(); open('links', 'connect'); }), button('Copy a link to these questions', async () => { const url = new URL(link(r.seed)); url.hash = ''; try { await navigator.clipboard.writeText(url.href); status.textContent = 'Copied. Who opens it gets the same questions.'; } catch { status.textContent = url.href; } })), status); put(box); refresh();
  };
  const stop = () => { run = null; link(null); eng.highlight(null); };
  return {
    start, stop, get on() { return !!run; },
    /** The labels of the drawing: none before the answer. */
    labels(items) {
      const r = run, q = r.list[r.at]; if (!q || r.over) return items; if (q.kind === 'part') return r.done ? items.filter(i => i.text === q.name) : [];
      const seen = p => { const v = V(on(p.lon, p.lat)); return () => (v.clone().normalize().dot(eng.cam.position.clone().sub(eng.ctl.target).normalize()) > .05 ? v : null); };
      return [...(r.pin ? [{ n: 1, text: 'Your mark', sub: r.done ? `${Math.round(r.far).toLocaleString('en')} km away` : undefined, ring: true, at: seen(r.pin) }] : []), ...(r.done ? [{ n: r.pin ? 2 : 1, text: q.name, sub: `${q.title}, ${q.year}`, at: seen(q) }] : [])];
    },
    /** A page is on the screen. Another page than that of the question ends the game. Answers true when the labels change. */
    moved(scene, arg) { here = [scene, arg]; if (!run) return false; const q = run.list[run.at], [s, a] = q ? door(q) : []; if (s !== scene || a !== arg) { stop(); return true; /* the names come back */ } run.ready = true; link(run.seed); show(); return true; },
    click(x, y, finger) {
      const r = run, q = r.list[r.at]; if (r.done || r.over || !r.ready) return;
      if (q.kind === 'place') { const a = eng.unproject(x, y, -1), b = eng.unproject(x, y, 1), p = onGlobe(a.toArray(), b.toArray()); if (!p) return; r.pin = p; r.last = 'Click again to move your mark.'; show(); return refresh(); }
      const p = part(x, y, finger); if (!p) return; if (p.name === q.name) return reveal(left(FULL, r.wrong, r.named), 'Correct.');
      r.wrong++; if (r.wrong >= TRIES || !left(FULL, r.wrong, r.named)) return reveal(0, `That is: ${p.name}. The right part is lit now.`); r.last = `That is: ${p.name}. Try again.`; show();
    },
  };
}
