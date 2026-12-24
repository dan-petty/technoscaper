import { Engine } from './core/engine.js';
import * as kit from './core/kit.js';
import * as geo from './core/geo.js';
import { Callouts } from './core/callouts.js';
import { styles } from './styles/index.js';
import { scenes } from './scenes/index.js';
import { says } from './core/doors.js';
import { library } from './core/tech.js';
import { catalogue } from './parts/index.js';

const $ = i => document.getElementById(i), q = new URLSearchParams(location.search), stage = $('stage'), root = document.documentElement;
const shot = q.has('shot'), still = shot || matchMedia('(prefers-reduced-motion: reduce)').matches; // shot: for a picture that must look the same each time
const eng = new Engine($('view'), { maxPixels: Math.max(1e5, +q.get('px') || 7e6) }), calls = new Callouts(stage, eng), cache = {};
const app = { eng, calls, kit, geo, scene: null, style: null, content: null, explode: .7, arg: '', trail: [], still, shot };
app.data = name => (cache[name] ??= fetch(`data/${name}.json`).then(r => { if (!r.ok) throw new Error(`data/${name}.json: ${r.status}`); return r.json(); }).catch(e => { delete cache[name]; throw e; }));

const press = (box, id) => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
function route() { const h = `#${[app.scene.id, app.style.id, app.arg].filter(Boolean).join('-')}`; if (location.hash !== h) try { history.replaceState(null, '', location.search + h); } catch {} /* a sandbox can refuse it */ }
function setStyle(id) {
  const s = styles.find(x => x.id === id) || styles[0]; for (const k of Object.keys(app.style?.css || {})) root.style.removeProperty('--' + k); app.style = s; for (const [k, v] of Object.entries(s.css)) root.style.setProperty('--' + k, v); root.style.setProperty('--letters', s.letters || s.css.ink);
  root.style.colorScheme = s.scheme; root.dataset.style = s.id; eng.setStyle(s); press($('styles'), s.id); calls.replan(); if (app.scene) route();
}
let job = 0;
/** Open a scene. arg names what it shows: a place, a component or a sample. */
async function setScene(id, arg = '', keep = false) {
  const s = scenes.find(x => x.id === id) || scenes[0], mine = ++job; app.scene = s; app.arg = arg; if (!keep) app.trail = []; press($('scenes'), s.id); $('cap').textContent = 'Drawing\u2026'; eng.highlight(null); calls.mark(null); stage.style.cursor = ''; $('tip').hidden = true;
  const side = document.createElement('div'); let content;
  try { const mod = (await s.load()).default; if (mine !== job) return; content = await mod.build({ ...app, arg, side, rebuild: c => mine === job && show(c), refresh: () => mine === job && refresh(), open: (...x) => (mine === job ? open(...x) : undefined) /* a page that the reader has left opens nothing */, setArg: a => { if (mine !== job) return; app.arg = a; route(); crumbs(); } }); } catch (e) { console.error(e); if (mine === job) { $('cap').textContent = `This drawing did not load: ${e.message}`; root.dataset.failed = '1'; } return; }
  if (mine !== job) return void content?.end?.(); const held = document.activeElement?.id; $('side').replaceChildren(...side.childNodes); $('side').scrollTop = 0; $('side').hidden = !$('side').childNodes.length; show(content); route(); crumbs(); if (held && !document.activeElement?.id) $(held)?.focus({ preventScroll: true }); // the same list of the new page keeps the keyboard
}
/** Go into something: fly to it, then open its own drawing. The trail leads back out. swap: the new page takes the place of this one. */
async function open({ scene, arg = '', swap }, at) {
  const from = { scene: app.scene.id, arg: app.arg, title: app.content?.title || app.scene.name }; $('tip').hidden = true;
  if (at) await eng.fly({ target: at, zoom: eng.cam.zoom * 5 }, still ? 0 : 650); const before = app.trail.at(-1); if (!swap) app.trail.push(from); else if (before?.scene === scene && before.arg === arg) app.trail.pop(); /* no way back to the same page */ suit(scene); await setScene(scene, arg, true); arrive(.45);
}
async function back(i = app.trail.length - 1) { const t = app.trail[i]; if (!t) return; app.trail.length = i; suit(t.scene); await setScene(t.scene, t.arg, true); arrive(2.4); }
const arrive = z => { if (still) return; const end = eng.cam.zoom; eng.cam.zoom = end * z; eng.fly({ zoom: end }, 700).then(() => calls.replan()); };
function crumbs() { const n = $('trail'); n.hidden = !app.trail.length; n.replaceChildren(...app.trail.map((t, i) => { const b = document.createElement('button'); b.textContent = t.title; b.onclick = () => back(i); return b; }), app.content?.title || app.scene.name); }
/** Put new content on the stage; a scene may call this again after its input changed. */
function show(content) { eng.highlight(null); calls.mark(null); if (app.content !== content) app.content?.end?.(); app.content = content; sources(content.credits); $('cap').textContent = content.caption || ''; app.explode = q.has('explode') ? +q.get('explode') : content.start ?? .7; $('explode').value = app.explode * 100; if (content.explode) content.explode(app.explode); app.low = 0; eng.inset = room(); eng.setContent(content); if (q.has('az')) eng.place(+q.get('az') * Math.PI / 180, eng.ctl.getPolarAngle()); if (q.has('zoom')) eng.cam.zoom = +q.get('zoom'); refresh(); }
/** A drawing can say which point of it belongs in the middle for each direction of the view. A pan by hand stays. */
const aim = () => { const f = app.content.aim, az = eng.ctl.getAzimuthalAngle(); if (!f) return; if (aim.of !== app.content) { aim.of = app.content; aim.at = eng.view.az ?? Math.PI / 4; } if (Math.abs(az - aim.at) < 1e-4) return; const a = f(aim.at), b = f(az); aim.at = az; eng.ctl.target.set(...b.map((v, i) => v - a[i] + eng.ctl.target.getComponent(i))); eng.place(az, eng.ctl.getPolarAngle()); eng.touch(); };
/** What covers the stage: [right, bottom, top]. A panel is at the right, and so are the menus of a drawing that asks for free space beside them; on a phone, panel and controls are at the bottom; on a phone the title is above the picture. The picture moves over, so that its middle stays in view. */
const room = () => { const p = app.content?.beside || $('side').querySelector('#part-panel'), phone = eng.w <= 620; return [p && !phone ? $('side').offsetWidth : 0, phone ? $('side').offsetHeight : 0, phone ? $('head').offsetHeight : app.low || 0]; };
/** Does the drawing reach behind the title? Then the picture moves below it, once for each drawing and window size. */
const behind = () => { const k = calls.ink, v = eng.view; if (app.low || !k || eng.w <= 620 || $('grid').hidden === false || Math.abs(eng.cam.zoom - 1) > .01 || eng.ctl.target.distanceTo(v.target) > .01) return false; const o = stage.getBoundingClientRect(); let all = 0, on = 0, end = 0; for (const e of $('head').children) if (e.offsetWidth && e.id !== 'key') { const b = e.getBoundingClientRect(); end = Math.max(end, b.bottom - o.y); for (let y = Math.max(0, Math.floor((b.y - o.y) / k.cell)); y < Math.min(k.rows, (b.bottom - o.y) / k.cell); y++) for (let x = Math.max(0, Math.floor((b.x - o.x) / k.cell)); x < Math.min(k.cols, (b.right - o.x) / k.cell); x++) { all++; if (k.id[y * k.cols + x]) on++; } } if (on <= all * .012) return false; app.low = Math.round(end * .85); return true; };
/** Parts of the page that lie on the stage: labels keep clear of them. */
const boxes = () => { const o = stage.getBoundingClientRect(); return [...$('head').children, ...$('side').children, $('sources')].filter(e => e.offsetWidth).map(e => { const b = e.getBoundingClientRect(); return { x: b.x - o.x - 6, y: b.y - o.y - 4, w: b.width + 12, h: b.height + 8 }; }); };
function refresh() {
  const items = app.content.callouts?.(app) || []; calls.set(items, app.content.signs?.(app), app.content.calm, app.content.words); eng.touch(); $('explode').disabled = !app.content.explode || !!app.content.whole;
  $('key').replaceChildren(...items.filter(i => i.n != null && i.text).map(i => { const li = document.createElement('li'), b = document.createElement('b'), d = door(i), on = d?.enter || d?.act ? document.createElement('button') : li; b.textContent = i.n; on.append(b, i.text); if (on !== li) { on.onclick = () => follow(d); li.append(on); } return li; })); // narrow screens show numbers only
}
/** Names in the list of a narrow screen are pale when their number is not on the picture. */
calls.placed = on => { const li = $('key').children; let k = 0; calls.items.forEach((i, n) => { if (i.n != null && i.text) li[k++]?.classList.toggle('gone', !on[n]); }); };
/** Credits of the data in this scene. Some licences need them on the page. */
function sources(list = []) { const link = (text, url) => { const u = document.createElement(/^https:/.test(url || '') ? 'a' : 'span'); if (u.href !== undefined) u.href = url; u.textContent = text; return u; }; $('sources').hidden = !list.length; $('credits').replaceChildren(...list.map(c => { const li = document.createElement('li'); li.append(...[c.what && `${c.what}: `, link(c.text.replace(/\.$/, ''), c.url), c.licence && ', ', c.licence && link(c.licence, c.licenceUrl)].filter(Boolean)); return li; })); }
function explode(t) { app.explode = t; if (!app.content?.explode) return; app.content.explode(t); eng.touch(); clearTimeout(explode.t); explode.t = setTimeout(() => calls.replan(), 160); }

$('scenes').innerHTML = scenes.map(s => `<button data-id="${s.id}">${s.name}</button>`).join(''); $('styles').innerHTML = styles.map(s => `<button data-id="${s.id}" title="${s.note}">${s.name}</button>`).join('');
/** Until the visitor picks a style, each scene opens in the one that suits it best. */
let picked = !!(location.hash || q.get('style')); const suit = id => { const s = scenes.find(x => x.id === id); if (!picked && s?.suits && s.suits !== app.style.id) setStyle(s.suits); };
$('scenes').onclick = e => { const i = e.target.dataset.id; if (i) { compare(false); suit(i); setScene(i); } }; $('styles').onclick = e => { const i = e.target.dataset.id; if (i) { compare(false); picked = true; setStyle(i); } };
$('explode').oninput = e => explode(e.target.value / 100); $('left').onclick = () => eng.turn(-Math.PI / 2); $('right').onclick = () => eng.turn(Math.PI / 2); $('home').onclick = () => { app.content.home?.(); eng.home(); aim.of = null; calls.replan(); };
$('labels').onclick = () => { calls.level = calls.level === 'off' ? 'full' : 'off'; $('labels').setAttribute('aria-pressed', calls.level !== 'off'); };
$('all').onclick = () => compare($('grid').hidden);
/** Draw the current view once in every style. */
function compare(on) {
  const g = $('grid'); $('all').setAttribute('aria-pressed', on); g.hidden = !on; if (!on) return; const now = app.style.id, w = eng.w, h = eng.h, rows = [];
  for (const s of styles) { eng.setStyle(s); eng.render(0); const b = document.createElement('button'), c = document.createElement('canvas'), t = document.createElement('span'); c.width = 900; c.height = Math.round(900 * h / w); c.getContext('2d').drawImage(eng.canvas, 0, 0, c.width, c.height); t.textContent = s.name; b.append(c, t); Object.assign(b.style, { background: s.css.paper, color: s.css.ink }); b.onclick = () => { compare(false); setStyle(s.id); }; rows.push(b); }
  g.replaceChildren(...rows); setStyle(now);
}
addEventListener('keydown', e => { if ((/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'radio') || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(), i = styles.indexOf(app.style); if (k === 'q') eng.turn(-Math.PI / 2); else if (k === 'e') eng.turn(Math.PI / 2); else if (k === 'h') $('home').click(); else if (k === 'l') $('labels').click(); else if (k === 'c') $('all').click(); else if (k === 'escape') app.content?.click?.() || back(); else if (k === '+' || k === '=') eng.closer(1.3); else if (k === '-') eng.closer(1 / 1.3); else if (/^arrow/.test(k) && !e.target.closest('#side, #sources, #grid, #key')) { e.preventDefault(); eng.nudge(k.slice(5)); } else if (k === '[') setStyle(styles.at(i - 1).id); else if (k === ']') setStyle(styles[(i + 1) % styles.length].id); else if (scenes[k - 1]) { suit(scenes[k - 1].id); setScene(scenes[k - 1].id); } });
addEventListener('hashchange', () => { const [a, b, ...c] = location.hash.slice(1).split('-'); if (b !== app.style?.id) setStyle(b); if (a !== app.scene?.id || c.join('-') !== app.arg) setScene(a, c.join('-')); });
/** The named thing that an object belongs to. */
const owner = o => { while (o && !o.userData.part && !o.userData.label) o = o.parent; return o; };
/** What an object is: { name, note, enter, act, node }. enter: a drawing that a click opens; it can sit on a parent of the part under the pointer. act: something else that a click does. */
function about(o, hit) { if (!o) return null; const l = o.userData.label, d = { ...(o.userData.part || (typeof l === 'function' ? l(hit?.index ?? 0) : l)), node: o }; for (let p = o; p && !d.enter; p = p.parent) d.enter = p.userData.enter || (typeof p.userData.label === 'object' ? p.userData.label.enter : undefined); if (!d.enter) d.act = app.content.act?.(o, hit) || d.act; return d; }
/** What a label leads to: its own door, or the one of the object that it names. */
function door(i) { const d = i.node && about(owner(i.node)), own = i.enter || i.act; return d || own ? { name: i.text?.replace(/\n/g, ' '), note: i.note, ...d, ...(own && { enter: i.enter, act: i.act }), item: i } : null; }
/** What is at a point of the stage: a label, something that the scene finds itself, such as a line, or an object. */
function what(x, y) {
  const l = calls.hit(x, y), named = l && door(l); if (named) return named; const hit = eng.pick(x, y), o = owner(hit?.mesh), d = app.content.find?.(x, y, o) || about(o, hit); if (d?.enter || d?.act) return d;
  const end = calls.hit(x, y, true); return (end && door(end)) || d;
}
/** The name of the page behind a door, when it is known: technologies and places arrive a moment after the first picture. */
let techs, places; const title = ({ scene, arg }) => ({ tech: () => techs?.get(arg)?.name, assembly: () => catalogue.find(c => c.id === arg)?.name, section: () => places?.find(p => p.id === (arg || 'marseille'))?.name }[scene]?.());
const learn = () => { library(app.data).then(l => (techs = l), () => {}); app.data('places/index').then(l => (places = l), () => {}); };
const follow = (d, touch) => (app.content.choose?.(d, touch) ? 0 : d.enter ? open(d.enter, d.at || d.item?.at?.() || (d.node && kit.centre(d.node))) : d.act?.());
let down = null, rest = null, clicked = { t: -1e9 }; /* rest: the last place of the pointer */ const spot = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r]; };
stage.onpointerdown = e => { down = [e.clientX, e.clientY]; $('tip').hidden = true; };
addEventListener('pointerup', e => { const s = down; down = null; if (!s || !app.content || Math.hypot(e.clientX - s[0], e.clientY - s[1]) > 5 || !e.target.closest('#stage')) return; if (e.timeStamp - clicked.t < 400 && Math.hypot(e.clientX - clicked.x, e.clientY - clicked.y) < 6) return; /* the second half of a double click */ clicked = { t: e.timeStamp, x: e.clientX, y: e.clientY }; const d = what(...spot(e)); if (d?.enter || d?.act || (d && app.content.choose)) follow(d, e.pointerType === 'touch'); else app.content.click?.(); });
/** Show what the pointer is on. A scene with a list shows it there too. */
const point = (d, go) => { if (app.content?.point) return app.content.point(d); eng.highlight(d?.node || null); calls.mark(go ? d.item : null); };
stage.onpointermove = e => {
  rest = e; if (down || e.pointerType === 'touch' || !app.content) return; const [x, y, r] = spot(e), d = what(x, y), tip = $('tip'), hint = d && app.content.hint?.(d), go = d?.enter || d?.act || hint; point(d, go); stage.style.cursor = go ? 'pointer' : ''; tip.hidden = !d; if (!d) return;
  const n = document.createElement('small'); n.textContent = [d.note?.replace(/[^.!?]$/, '$&.'), hint || (d.enter ? says(d.enter, title(d.enter) === d.name ? 'it' : title(d.enter)) : d.act && !/Click/.test(d.note) && 'Click for details.')].filter(Boolean).join(' '); tip.replaceChildren(document.createTextNode(d.name || d), n); const w = tip.offsetWidth, h = tip.offsetHeight, under = y + 18; tip.style.left = Math.max(4, Math.min(x + 16, r.width - w - 4)) + 'px'; tip.style.top = (under + h + 4 <= r.height ? under : Math.max(4, y - h - 12)) + 'px'; // above the pointer when there is no room below it
};
stage.onpointerleave = () => { rest = null; $('tip').hidden = true; point(null); };
let narrow = null; new ResizeObserver(() => { const was = narrow; narrow = stage.clientWidth <= 620; if (was !== null && was !== narrow && app.content) refresh(); /* a narrow screen has numbers in place of names */ app.low = 0; eng.maxPixels = Math.max(eng.maxPixels, stage.clientWidth * stage.clientHeight + 1); eng.resize(); calls.replan(); }).observe(stage); eng.ctl.addEventListener('start', () => { calls.busy = true; }); eng.ctl.addEventListener('end', e => { calls.busy = false; calls.replan(); if (e.wheel) requestAnimationFrame(() => rest && stage.onpointermove(rest)); }); // after a slide something else is under the pointer
$('view').addEventListener('webglcontextrestored', () => { eng.setStyle(app.style); eng.touch(); }); // the graphics card can drop its memory: draw again
const [h0, h1, ...h2] = location.hash.slice(1).split('-'); if (q.get('labels') === '0') $('labels').click(); if (q.get('ui') === '0') for (const i of ['head', 'block', 'side']) $(i).style.display = 'none';
// On a slow graphics chip the picture gets fewer pixels until it moves well; it never goes below one per css pixel.
let slow = 0; function pace(ms) { slow = ms > 45 ? slow + 1 : Math.max(0, slow - 1); const least = Math.ceil(eng.w * eng.h) + 1; if (slow > 12 && eng.maxPixels > least) { slow = 0; eng.maxPixels = Math.max(least, eng.maxPixels * .65); eng.resize(true); } }
let last = 0; function frame(t) { if (!still && last && !document.hidden && t - last < 1000) pace(t - last); const dt = still ? 0 : Math.min(.05, (t - last) / 1000 || 0); last = t; eng.ctl.update(); if (app.content && (!still || eng.dirty || eng.anim || calls.plan || !frame.done)) { // a still picture is drawn once
  const want = room(), now = eng.inset || [0, 0, 0], far = Math.max(...want.map((v, i) => Math.abs(v - now[i]))); if (far) { eng.inset = still || far < 2 ? want : now.map((v, i) => v + (want[i] - v) * .22); eng.fit(); eng.touch(); if (eng.inset === want) calls.replan(); } app.content.tick?.(dt, eng.time); aim(); eng.render(dt); const fresh = calls.plan; calls.draw({ b: want[1] + 10, r: want[0] + 14, avoid: fresh ? boxes() : [] }, still); if (fresh && !far && behind()) eng.touch(); else if (!frame.done) { frame.done = true; root.dataset.ready = '1'; setTimeout(learn, 600); } } requestAnimationFrame(frame); }
Object.assign(window, { app, setStyle, setScene, openScene: open, what, door });
setStyle(h1 || q.get('style') || scenes.find(s => s.id === (q.get('scene') || scenes[0].id))?.suits); setScene(h0 || q.get('scene'), h2.join('-') || q.get('arg') || q.get('part') || ''); document.fonts.ready.then(() => calls.replan()); requestAnimationFrame(frame);
