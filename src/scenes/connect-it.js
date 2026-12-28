// The game "Connect it": a real place, a job and seven radios. The visitor puts the antenna on the ground, and the page calculates each link over the real hills and houses.
import { slab } from './place.js';
import { all } from '../parts/icons-tech.js';
import { surface, link, fails } from '../core/link.js';
import { bars, far, FULL } from '../core/reach.js';
import { CLASSES } from '../core/heat.js';
import { el, tag, writer, credits } from '../core/notes.js';
const U = .01, CELL = 10, HEAT = 7, N = 90; // meters to units, meters of a cell for the links, squares of the signal map on each side
const rate = b => (b >= 1e6 ? `${+(b / 1e6).toPrecision(3)} Mbit/s` : b >= 1e3 ? `${+(b / 1e3).toPrecision(3)} kbit/s` : `${b} bit/s`), whole = v => Math.round(v).toLocaleString('en-US');
/** Why a link does not work, in words. l: the link, r: the radio, need: what the job asks for. */
const why = (k, l, r) => ({
  battery: () => 'This radio needs too much power for a battery that must last for years.', aimed: () => 'A dish looks at one fixed place. It cannot follow a person.', slow: () => `Too slow, even close by: ${rate(r.steps[0].bps)} at most.`,
  blocked: () => (l.ground.over > 1 ? `Something stands in the way. It is ${whole(l.ground.over)} m higher than the straight line.` : 'The path is free, but the ground is too close to it. The wave needs room around the line.'), far: () => `Too far. ${far(Math.round(l.d))} is more than this radio can do.`, weak: () => `It arrives, but weak: only ${rate(l.step.bps)}${l.rain > 1 ? ` in heavy rain, which takes ${whole(l.rain)} dB` : ''}.`,
})[k]();
/** The address of a try: the radio, the place in meters from the north-west corner, and the mast. */
const read = (text, file, size) => { const m = /^([a-z0-9]+)-(\d+)-(\d+)-(\d+)$/.exec(text), radio = m && file.radios.find(r => r.id === m[1]); return radio && +m[2] < size[0] && +m[3] < size[1] && file.masts.includes(+m[4]) ? { radio, x: +m[2] - size[0] / 2, z: +m[3] - size[1] / 2, mast: +m[4] } : null; };
const solved = { get: () => { try { return JSON.parse(localStorage.connect || '[]'); } catch { return []; } }, add: id => { try { localStorage.connect = JSON.stringify([...new Set([...solved.get(), id])]); } catch { /* a browser without storage forgets it */ } } };
export async function page(app, id, rest) {
  const { kit, eng, side, refresh, setArg, open } = app, { T, Links, group, at, box } = kit, V = (x, y, z) => new T.Vector3(x, y, z), file = await app.data('signals/connect'), [first, ...more] = rest.split('-'), job = file.jobs.find(j => j.id === first) || file.jobs[0], s = await slab(app, job.place, { icons: false, lines: false, part: job.part }), { t, site } = s, line = writer(file.refs), size = site.size;
  const g = surface(size, CELL, (x, z) => t.land(x * U, z * U) / U / t.lift, site.buildings), up = m => m * U * t.lift, big = job.part ? .34 : 1, [mx, mz] = s.middle; // heights are drawn larger, for the ground, the houses and the lines alike
  const ends = job.sites.map(e => ({ ...e, x: e.x - mx, z: e.z - mz })).map((e, i) => ({ ...e, n: i + 1, y: (job.need.roof ? g.at(e.x, e.z) : g.land(e.x, e.z)) + e.up })), put = (o, e, y) => { o.scale.setScalar(o.userData.size); o.position.set(e.x * U, up(y), e.z * U); return o; };
  for (const e of ends) { e.node = group(box(1.5, .1, 1.5, { tone: .95 }), at((all[e.icon] || all.module)(kit), 0, .1, 0)); e.node.userData = { size: 1.9 * big, part: { n: e.n, name: e.name, note: 'It needs a connection.' } }; put(e.node, e, e.y - e.up); s.top.add(e.node); }
  const mast = group(box(1.5, .1, 1.5, { accent: 1, tone: .4 }), at(all.mast(kit), 0, .1, 0)); mast.userData = { size: 2.3 * big, part: { name: 'Your antenna', note: 'Click another place to move it.' } }; mast.visible = false; s.top.add(mast);
  const good = new Links([], 'signal', { hidden: .6 }), bad = new Links([], 'assembly', { hidden: .5 }), stop = group(kit.ball(.32 * big, { accent: 1, tone: .3, cast: false })); stop.userData.part = { name: 'The obstacle', note: 'Here the ground or a house stands most in the way.' }; stop.visible = false; s.top.add(good, bad, stop);

  const was = read(more.join('-'), file, size), now = was || { radio: file.radios.find(r => r.id === 'wifi'), mast: 10, x: null, z: null }; let tries = [], map = null, shown = false, won = false;
  const from = () => ({ x: now.x, z: now.z, y: g.at(now.x, now.z) + now.mast });
  /** The strength of the signal on the ground, as squares: one color for each 10 dB. */
  const paint = () => {
    if (map) { s.top.remove(map); map.geometry.dispose(); map = null; } if (!shown || now.x == null) return;
    const pos = [], nor = [], ids = [], tone = [], a = from(), w = size[0] / N, d = size[1] / N, least = now.radio.steps.at(-1).dbm; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x0 = i * w - size[0] / 2, z0 = j * d - size[1] / 2, x = x0 + w / 2, z = z0 + d / 2; if (!t.inside(x * U, z * U)) continue; const l = link(g, a, { x, z, y: g.land(x, z) + 1.5 }, now.radio, job.need.wet), k = Math.min(CLASSES, 1 + Math.floor((l.dbm - least) / 10)); if (k < 1) continue;
      const p = (u, v) => [u * U, t.land(Math.max(-t.W, Math.min(t.W, u * U)), Math.max(-t.D, Math.min(t.D, v * U))) + .05, v * U], q = [p(x0, z0 + d), p(x0 + w, z0 + d), p(x0 + w, z0), p(x0, z0)]; for (const c of [0, 1, 2, 0, 2, 3]) { pos.push(...q[c]); nor.push(0, 1, 0); ids.push(k); tone.push(k / 15); }
    }
    if (!pos.length) return; const geo = new T.BufferGeometry(); for (const [n, v, c] of [['position', pos, 3], ['normal', nor, 3], ['aId', ids, 1], ['aTone', tone, 1]]) geo.setAttribute(n, new T.BufferAttribute(new Float32Array(v), c)); map = kit.mesh(geo, { kind: HEAT, tone: 0, plain: true, cast: false, idSpan: CLASSES + 1 }); s.top.add(map);
  };

  // The panel: the job, the choices, and what each end says.
  const tale = el('section', null, { className: 'trend' }), status = el('p', '', { className: 'last' }), list = el('ol', null, { className: 'ends' }), prize = el('div'), says = el('div'), row = el('div', null, { className: 'row-game' }); status.setAttribute('role', 'status');
  const jobs = el('select', null, { id: 'job', onchange: () => open({ scene: 'links', arg: `connect-${jobs.value}`, swap: true }) }), done = solved.get(); jobs.append(...file.jobs.map(j => new Option(`${j.name}${done.includes(j.id) ? ' \u2713' : ''}`, j.id, j === job, j === job)));
  const radio = el('select', null, { id: 'radio', onchange: () => { now.radio = file.radios.find(r => r.id === radio.value); work(); } }), pole = el('select', null, { id: 'mast', onchange: () => { now.mast = +pole.value; work(); } });
  radio.append(...file.radios.map(r => new Option(r.name, r.id, r === now.radio, r === now.radio))); pole.append(...file.masts.map(m => new Option(`${m} m`, m, m === now.mast, m === now.mast)));
  const button = (text, f, o) => el('button', text, { type: 'button', className: 'line', onclick: f, ...o }), field = (id, name, input) => { const f = el('div'); f.append(tag(id, name), input); return f; };
  const spread = button('Show where the signal arrives', () => { shown = !shown; spread.textContent = shown ? 'Hide the signal map' : 'Show where the signal arrives'; paint(); eng.index(); refresh(); eng.touch(); }, { disabled: true }), answer = button('Show one solution', () => { const a = read(job.answer, file, size); Object.assign(now, a); radio.value = a.radio.id; pole.value = a.mast; work(true); });
  const needs = el('ul', null, { className: 'facts' }), choice = el('div', null, { className: 'pair' }); needs.append(...job.needs.map(n => el('li', n))); choice.append(field('radio', 'Radio', radio), field('mast', 'Mast', pole)); row.append(spread, answer);
  tale.append(line('p', job.story), needs, choice, says, status, list, prize, row);
  const hint = el('details', null, { className: 'tip' }); hint.append(el('summary', 'A tip'), el('p', job.tip)); const about = el('details', null, { className: 'tip' }), { free, edge, rain } = file.calc;
  about.append(el('summary', 'How it is calculated'), line('p', 'Real: the shape of the ground, the houses of the map and the data of the radios. Made up: the job.'), line('p', 'In the open, the power spreads as on a growing ball.', free), line('p', 'All hills and houses in the way count together as one edge. The method of Bullington gives its loss.', edge), ...(job.need.wet ? [line('p', 'Heavy rain means 25 mm in an hour, on the whole path.', rain)] : []), line('p', `Left out: trees, people, other senders and echoes from walls. The ground has a point each ${site.grid.step} m, and the map holds only the larger houses. The page looks only at the way from the antenna to the device. A real plan keeps a reserve of 10 dB or more.`));
  const panel = el('div', null, { id: 'part-panel', className: 'parts connect' }); panel.append(tale, hint, about); side.append(tag('job', 'Job'), jobs, panel);

  const content = {}, caption = text => { content.caption = text || `${job.where}. Choose a radio and click the ground to put your antenna there.`; const c = document.getElementById('cap'); if (c && app.content === content) c.textContent = content.caption; }; // a phone shows it also when the text is folded away
  /** Calculate all links, and show them in the drawing and in the panel. */
  const work = (fresh, start) => {
    const r = now.radio, set = now.x != null, a = set && from(), paths = { good: [], bad: [] }; says.replaceChildren(line('p', r.text, r.ref, ...(r.ref2 == null ? [] : [r.ref2]))); stop.visible = false; mast.visible = set; spread.disabled = !set;
    tries = set ? ends.map(e => { const l = link(g, a, e, r, job.need.wet); return { e, l, no: fails(job.need, r, l) }; }) : []; if (set) put(mast, now, a.y - now.mast);
    const top = e => [e.x * U, up(e.y), e.z * U]; let worst = null; for (const { e, l, no } of tries) { paths[no ? 'bad' : 'good'].push([top(a), top(e)]); if (no === 'blocked' && l.ground.over > 1 && (!worst || l.ground.over > worst.l.ground.over)) worst = { e, l }; }
    if (worst) { const { e, l } = worst, x = a.x + (e.x - a.x) * l.ground.at, z = a.z + (e.z - a.z) * l.ground.at; stop.position.set(x * U, up(g.at(x, z)) + .1, z * U); stop.over = l.ground.over; stop.visible = true; } good.set(paths.good); bad.set(paths.bad);
    list.replaceChildren(...ends.map((e, i) => { const q = tries[i], li = el('li', null, { className: q ? (q.no ? 'no' : 'yes') : '' }); li.append(el('b', e.name)); if (q) li.append(el('span', q.no ? why(q.no, q.l, r) : `Connected: ${rate(q.l.step.bps)} over ${far(+(q.l.d / 1000).toFixed(1) * 1000)}.`), ...(['battery', 'aimed', 'slow'].includes(q.no) ? [] : [el('small', `${Math.round(q.l.dbm)} dBm, ${bars(q.l.dbm, r.steps.at(-1).dbm)} of ${FULL} bars`)])); return li; }));
    const n = tries.filter(q => !q.no).length, all = set && n === ends.length; status.textContent = !set ? 'Click the ground or a roof to put your antenna there.' : all ? `All ${ends.length} are connected.` : `${n} of ${ends.length} connected. Click another place, or change the radio.`; won = all; if (all && !fresh) solved.add(job.id);
    const next = file.jobs[(file.jobs.indexOf(job) + 1) % file.jobs.length]; caption(all ? `${status.textContent}${(k => (k ? ` ${k} of ${file.jobs.length} jobs solved.` : ''))(file.jobs.filter(j => solved.get().includes(j.id)).length)}` : set ? `${r.name}: ${status.textContent}` : ''); prize.replaceChildren(...(all ? [el('p', job.after), button(`Read more: ${r.name}`, () => open({ scene: r.door[0], arg: r.door[1] })), button(`Next job: ${next.name}`, () => open({ scene: 'links', arg: `connect-${next.id}` }), { className: 'line main' })] : []));
    setArg(`connect-${job.id}${set ? `-${r.id}-${Math.round(now.x + size[0] / 2)}-${Math.round(now.z + size[1] / 2)}-${now.mast}` : ''}`); paint(); if (start) return; /* the page is not there yet */ eng.index(); refresh(); eng.touch();
  };
  /** The place on the ground or on a roof at a point of the screen, in meters. */
  const spot = (px, py) => {
    const a = eng.unproject(px, py, -1), b = eng.unproject(px, py, 1), d = b.clone().sub(a), high = up((site.grid.max || 0) + 460), t0 = Math.max(0, (high - a.y) / d.y), t1 = Math.min(1, (0 - a.y) / d.y), n = 900; let q = null;
    for (let i = 0; i <= n; i++) { const p = a.clone().addScaledVector(d, t0 + (t1 - t0) * i / n), x = p.x / U, z = p.z / U; if (Math.abs(x) < size[0] / 2 && Math.abs(z) < size[1] / 2 && p.y <= up(g.at(x, z))) { q = { x: Math.round(x), z: Math.round(z) }; break; } } return q && t.inside(q.x * U, q.z * U) ? q : null;
  };
  work(!!was, true);
  return Object.assign(content, {
    root: s.root, title: `Connect it: ${job.name}`, radius: s.W * 2.6, start: 0, view: { target: [0, job.part ? up(40) : 1, 0], height: s.W * 2.15, aspect: 1.45 }, credits: [...credits(file.refs), ...site.attribution], calm: [s.base],
    find(x, y, o) { let p = o; while (p && p !== mast && p !== stop && !ends.some(e => e.node === p)) p = p.parent; if (p) return null; const q = spot(x, y); return q && { name: 'Put the antenna here', note: `${whole(g.at(q.x, q.z))} m above the sea${g.at(q.x, q.z) > g.land(q.x, q.z) + 2 ? ', on a roof' : ''}. Click to place it.`, act: () => { Object.assign(now, q); work(); } }; },
    callouts: () => [...ends.map((e, i) => ({ n: e.n, text: e.name, sub: tries[i] ? (tries[i].no ? { blocked: 'blocked', far: 'too far', weak: 'too weak', slow: 'radio too slow', battery: 'uses too much power', aimed: 'cannot be aimed' }[tries[i].no] : 'connected') : undefined, node: e.node, at: () => kit.centre(e.node) })), ...(mast.visible ? [{ n: ends.length + 1, text: 'Your antenna', sub: `${now.mast} m mast at ${whole(g.at(now.x, now.z))} m`, node: mast, keep: true, at: () => kit.centre(mast) }] : []), ...(stop.visible ? [{ n: ends.length + 2, text: 'In the way', sub: `${whole(stop.over)} m too high`, node: stop, at: () => kit.centre(stop) }] : [])],
  });
}
