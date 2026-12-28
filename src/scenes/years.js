// The layer "Through the years" of the globe: what is new in one year, and what stood there before it. The slider stops only at years with something new.
// It wraps the heat maps, as they wrap the backbones over land, so that the globe asks one object about all of them.
import { decades, happenings, isNew, near as last, standing, stops, yearsArg } from '../core/years.js';
import { bars } from '../core/plot.js';
import { el, km } from './hubs.js';
const FULL = 2.45, STEP = 1700, REST = 260, KIND = { tech: ['technology', 'technologies'], net: ['network over land', 'networks over land'], cable: ['fiber cable at sea', 'fiber cables at sea'], site: ['site', 'sites'] }; // STEP: ms for each year while it plays. REST: ms after the slider moved, then the labels follow
export const isYears = arg => !!yearsArg(arg);
const many = (n, k) => `${n.toLocaleString('en')} ${KIND[k][n === 1 ? 0 : 1]}`;

/** belts: the backbones over land. sites: the signs of hubs.js. arcs(cable): its lines on the globe. turn: face a place. era: draw what the globe hides or shows for a year. choose: the page about a site or a cable. The rest as in heat.js. */
export function through({ kit, eng, still, open }, nets, { belts, networks, techs, hubs, kinds, cables, sites, arcs, on, near, land, turn, era, choose, changed }) {
  const { T, weld, group, at, cyl, ball, KIND: LOOK, Links } = kit, all = happenings({ techs, hubs, cables, networks }), years = stops(all), decade = decades(all), ends = { arpanet: techs.find(t => t.id === 'arpanet')?.to }, up = new T.Vector3(0, 1, 0), o = new T.Object3D(), V = (e, r = 1) => new T.Vector3(...on(e.lon, e.lat, r));
  const root = new T.Group(), placed = all.filter(e => e.kind === 'tech' && e.lat != null), flag = weld(group(cyl(.006, .006, .16, {}, 10), at(ball(.026, {}, 16), 0, .17, 0))).geometry, laid = new Links([], 'signal', { hidden: 0, width: 3.4, edgeWidth: 1.5, get edge() { return eng.style?.css.paper || '#000'; } });
  let year = years[0], open_ = false, fresh = [], stands = [[], []], timer = 0, grown = 1; root.visible = false; nets.root.add(root.add(laid));
  /** Two sets of flags: the new ones, and the smaller ones of the years before. */
  const flags = [{ kind: LOOK.signal, tone: .5 }, { tone: .95, accent: 1 }].map((look, k) => { const m = new T.InstancedMesh(flag, null, placed.length); m.frustumCulled = false; root.add(m); Object.assign(m.userData, { ...look, plain: true, lift: .08, eachId: true, idSpan: placed.length, cast: false, label: i => { const [e, ...rest] = stands[k][i]; return { name: `${e.name}, ${e.year}`, note: `${e.place}. ${e.why.replace(/\.?$/, '.')}${rest.length ? ` Earlier here: ${rest.map(r => `${r.name}, ${r.year}`).join('; ')}.` : ''}`, enter: { scene: 'tech', arg: e.id } }; } }); return m; });
  const tall = k => (k ? Math.max(.28, .5 * Math.min(1, Math.sqrt(16 / (stands[1].length || 1)))) : 1); // many old flags become smaller, so that the new ones stay clear
  const plant = () => { const z = eng.cam.zoom ** -.6; flags.forEach((m, k) => { stands[k].forEach(([e], i) => { o.position.copy(V(e, land)); o.quaternion.setFromUnitVectors(up, o.position.clone().normalize()); o.scale.setScalar(tall(k) * z); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.count = stands[k].length; m.instanceMatrix.needsUpdate = true; }); eng.touch(); };
  /** Put a year on the globe. Things in one place share a flag, and the last one gives it its name. */
  function draw() {
    fresh = all.filter(e => e.year === year); const here = []; for (const e of placed.filter(e => e.year <= year).reverse()) { const p = here.find(p => km(p[0], e) < 6); if (p) p.push(e); else here.push([e]); }
    stands = [here.filter(p => p[0].year === year), here.filter(p => p[0].year !== year)]; plant(); laid.set(fresh.filter(e => e.kind === 'cable' && !e.ends).flatMap(e => arcs(e.item))); belts.at(year, standing(networks, year, ends)); sites.set('years', year); era();
  }

  // The panel: the slider with its play button, the bars, and the list of the year.
  const slot = el('div', null, { className: 'picks years through' }), label = el('label'), range = el('input', null, { type: 'range', min: 0, max: years.length - 1, step: 1, 'aria-label': 'Year of the globe' }), out = el('output'), play = el('button', 'Play', { type: 'button', className: 'play' }), chart = el('div'), box = el('div', null, { id: 'part-panel' }); label.append(range, out); slot.append(label, play, chart);
  const button = (text, f) => { const b = el('button', text, { type: 'button' }); b.onclick = () => { stop(); f(); }; return b; }, list = (title, rows) => { if (!rows.length) return []; const ul = el('ul'); for (const r of rows) { const li = el('li'); li.append(...r); ul.append(li); } return [el('h3', title), ul]; };
  const row = { tech: e => [button(e.name, () => open({ scene: 'tech', arg: e.id })), ...(e.lat == null ? [] : [' ', button(e.place, () => turn(e)), ` ${e.why}`])], net: e => [button(e.name, () => open({ scene: 'world', arg: `net-${e.id}` }))], cable: e => [button(e.name, () => choose(e.item)), e.ends ? ' leaves service' : ''], site: e => [button(e.name, () => { turn(e); choose(e.item); }), ` ${kinds.find(k => k.id === e.item.kind).name}, ${e.item.city}`] };
  function fill() {
    range.value = years.indexOf(year); out.textContent = year; range.setAttribute('aria-valuetext', String(year)); chart.replaceChildren(bars({ items: decade, year, go: y => { stop(); step(years.find(s => s >= y) ?? year); } }));
    const of = k => fresh.filter(e => e.kind === k), old = all.filter(e => e.year <= year && !e.ends), n = k => new Set(old.filter(e => e.kind === k).map(e => e.id)).size - (k === 'cable' ? all.filter(e => e.ends && e.year < year).length : 0);
    box.replaceChildren(el('h2', String(year)), ...list('New technology', of('tech').filter(isNew).map(row.tech)), ...list('Networks over land', of('net').map(row.net)), ...list('Fiber cables at sea', of('cable').map(row.cable)), ...list('Sites', of('site').map(row.site)), ...list('Also in this year', of('tech').filter(e => !isNew(e)).map(row.tech)),
      el('h3', 'Up to this year'), el('p', `${['tech', 'site', 'cable'].filter(n).map(k => many(n(k), k)).join(', ')}. Large signs are new, small ones are older.`),
      el('p', `The globe knows only a part: ${hubs.filter(h => h.since).length} of its ${hubs.length.toLocaleString('en')} sites have a known first year, and an old network needs a public map. The bars count what this atlas has, not all that was built.`, { className: 'when' })); box.scrollTop = 0;
  }
  let still_ = 0; const rest = () => { if (!open_ || !box.isConnected) return; if (!seen()) { const e = lead(); if (e) turn(e); } changed(); };
  const spots = () => fresh.filter(e => e.lat != null), lead = () => spots()[0], seen = () => !spots().length || spots().some(e => near(V(e)));
  /** Go to a year. The labels move when the slider rests. */
  const step = (y, wait = 0) => { year = y; draw(); fill(); clearTimeout(still_); still_ = setTimeout(rest, wait); };
  const stop = () => { clearTimeout(timer); timer = 0; play.textContent = 'Play'; }, next = () => { timer = 0; if (!open_ || !box.isConnected) return stop(); const i = years.indexOf(year) + 1; if (i >= years.length) return stop(); step(years[i]); timer = setTimeout(next, STEP); };
  play.onclick = () => { if (timer) return stop(); play.textContent = 'Pause'; if (year === years.at(-1)) step(years[0]); else return next(); timer = setTimeout(next, STEP); }; range.oninput = () => { stop(); step(years[+range.value], REST); };

  const phone = () => eng.w <= 620, me = Object.create(nets, Object.getOwnPropertyDescriptors({
    get panel() { return open_ ? [slot, box] : nets.panel; }, get on() { return open_ || nets.on; }, get year() { return open_ ? year : nets.year; }, get calm() { return open_ || nets.calm; }, get one() { return open_ ? null : nets.one; }, get arg() { return open_ ? `years-${year}` : nets.arg; }, set enter(f) { nets.enter = f; }, get point() { return open_ ? undefined : nets.point; },
    set(id, arg = id) { stop(); clearTimeout(still_); const ask = id === 'years' && (yearsArg(arg) || yearsArg('years')); open_ = !!ask; root.visible = open_; const done = nets.set(id, arg); if (ask) { year = last(years, ask.year); draw(); fill(); } return done; },
    home(stay) { const e = lead(); return !open_ ? nets.home(stay) : { lon: e?.lon ?? 5, lat: e?.lat ?? 35, high: FULL }; },
    back() { if (!open_) return nets.back(); if (!timer) return false; stop(); return true; },
    follow() { nets.follow(); const z = eng.cam.zoom; if (open_ && Math.abs(Math.log(z / grown)) > .12) { grown = z; plant(); } },
    find(x, y) { return nets.find(x, y); },
    words() { if (!open_) return nets.words(); const parts = Object.keys(KIND).map(k => [k, new Set(fresh.filter(e => e.kind === k && isNew(e)).map(e => e.id)).size]).filter(p => p[1]).map(([k, n]) => many(n, k)), more = fresh.filter(e => !isNew(e)).length; return `${year}. ${[parts.length && `New: ${parts.join(', ')}.`, more && `${more} later event${more === 1 ? '' : 's'}.`].filter(Boolean).join(' ')} ${stands.some(k => k.length) ? 'Click a flag for its story, or press Play.' : 'Press Play to go on.'}`; },
    callouts() {
      if (!open_) return nets.callouts(); const most = phone() ? 4 : 10, out = [], took = [], free = e => took.every(t => km(t, e) > 60), sub = (...t) => (phone() ? null : t.filter(Boolean).join(', '));
      const put = (e, x) => { took.push(e); out.push({ n: out.length + 1, at: () => near(V(e, land + (e.kind === 'tech' ? .17 * tall(e.year === year ? 0 : 1) * eng.cam.zoom ** -.6 : .03))), ...x }); }, tech = e => put(e, { text: e.name, sub: sub(e.year !== year && e.year, e.place), enter: { scene: 'tech', arg: e.id } });
      for (const e of spots().filter(e => e.kind === 'tech').sort((a, b) => isNew(b) - isNew(a))) if (out.length < most && free(e)) tech(e);
      for (const c of belts.callouts()) if (out.length < most && fresh.some(e => e.kind === 'net' && c.text === e.name.replace(/ \([^)]*\)$/, ''))) out.push({ ...c, n: out.length + 1 });
      for (const e of fresh.filter(e => e.kind === 'cable' && !e.ends)) { const w = arcs(e.item)[0], at = [.5, .35, .65, .2, .8].map(t => w[Math.floor(t * (w.length - 1))]); if (out.length < most) out.push({ n: out.length + 1, text: e.name, sub: 'fiber cable at sea', act: () => choose(e.item), at: () => at.map(v => near(v)).find(Boolean) || null, also: () => at.map(v => near(v)).filter(Boolean) }); }
      for (const e of spots().filter(e => e.kind === 'site').sort((a, b) => a.item.tier - b.item.tier)) if (out.length < most && free(e)) put(e, { text: e.name, sub: sub(kinds.find(k => k.id === e.item.kind).name), act: () => choose(e.item) });
      for (const [e] of stands[1]) if (out.length < most / 2 && free(e) && near(V(e))) tech(e); /* a quiet year names the last ones before it */ return out;
    },
  })); return me;
}
