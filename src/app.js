import { Engine } from './core/engine.js';
import * as kit from './core/kit.js';
import * as geo from './core/geo.js';
import { Callouts } from './core/callouts.js';
import { styles } from './styles/index.js';
import { scenes } from './scenes/index.js';
import { kept as way, says, spot3, step, unstopped } from './core/doors.js';
import { room as leaves, column } from './core/room.js';
import { place, spans } from './core/place.js';
import { library } from './core/tech.js';
import { machineOf } from './parts/index.js';
import { closer, cut, folded, keep } from './core/phone.js';
import { picture, fileName, owed } from './core/picture.js';
import { pageOf, mistake, today } from './core/pages.js';

const $ = i => document.getElementById(i), q = new URLSearchParams(location.search), stage = $('stage'), root = document.documentElement;
const shot = q.has('shot'), still = shot || matchMedia('(prefers-reduced-motion: reduce)').matches; if (still) root.dataset.still = ''; // shot: for a picture that must look the same each time
/** A browser without 3D graphics cannot draw anything here. Say so, and lead to the same page as text: the pages with text need no 3D. */
function flat() {
  const [scene, , ...arg] = location.hash.slice(1).split('-'), page = pageOf(scene || q.get('scene'), arg.join('-') || q.get('arg') || q.get('part') || ''), link = (href, text) => Object.assign(document.createElement('a'), { href, textContent: text });
  root.dataset.flat = root.dataset.failed = '1'; $('cap').replaceChildren('Your browser could not start 3D graphics, and all drawings here need them. An update of the browser can help, or its setting for hardware acceleration.', ...(page ? [link(page, 'Read this page as text')] : []), link('contents/', 'See all pages as text'));
}
const start = () => { try { return new Engine($('view'), { maxPixels: Math.max(1e5, +q.get('px') || 7e6), check: shot }); } catch (e) { flat(); throw e; } };
const eng = start(), calls = new Callouts(stage, eng), cache = {}; eng.flat = q.has('flat');
const app = { eng, calls, kit, geo, scene: null, style: null, content: null, explode: .7, arg: '', trail: [], still, shot };
app.data = name => (cache[name] ??= geo.ask(`data/${name}.json`).then(r => { if (!r.ok) throw new Error(`data/${name}.json: ${r.status}`); return r.json(); }).catch(e => { delete cache[name]; throw e; }));

const press = (box, id) => { for (const b of box.querySelectorAll('button')) { const on = b.dataset.id === id; b.setAttribute('aria-pressed', on); if (on) bring(box, b); } };
/** On a narrow screen the scenes and the styles are rows that slide: bring the chosen one to the middle. */
const bring = (box, b) => { if (box.scrollWidth <= box.clientWidth) return; const r = b.getBoundingClientRect(), o = box.getBoundingClientRect(); box.scrollTo({ left: box.scrollLeft + r.left - o.left - (o.width - r.width) / 2, behavior: still || !app.content ? 'auto' : 'smooth' }); };
/** The address, and the step of the Back button. The first address of a page that the visitor opened here is a new step. */
function route() { const { page } = app, opened = page?.opened, h = `#${[app.scene.id, app.style.id, app.arg].filter(Boolean).join('-')}`, how = step({ hash: h, now: location.hash, opened, embed: q.has('embed') }) || (!history.state && 'replace'); if (how) try { history[`${how}State`]({ way: way(app.trail) }, '', location.pathname + (opened ? unstopped(location.search) : location.search) + h); } catch {} /* a sandbox can refuse it */ if (page) page.opened = false; const p = pageOf(app.scene.id, app.arg); $('text').href = p || 'contents/'; $('text').textContent = p ? 'This page as text' : 'All pages as text'; $('mistake').href = mistake(location.origin + location.pathname.replace(/index\.html$/, ''), { scene: app.scene.id, style: app.style.id, arg: app.arg }); }
function setStyle(id) {
  const s = styles.find(x => x.id === id) || styled('manual') || styles[0]; for (const k of Object.keys(app.style?.css || {})) root.style.removeProperty('--' + k); app.style = s; for (const [k, v] of Object.entries(s.css)) root.style.setProperty('--' + k, v); root.style.setProperty('--letters', s.letters || s.css.ink);
  root.style.colorScheme = s.scheme; root.dataset.style = s.id; eng.setStyle(s); press($('styles'), s.id); calls.replan(); if (app.scene) route();
}
let job = 0;
/** Until the visitor picks a style, each scene opens in the one that suits it best. */
let picked = !!(location.hash || q.get('style')); const styled = id => styles.find(s => s.id === id), suits = s => (!picked && styled(s.suits)) || app.style;
/** A style can draw at once when its shaders are compiled and its letters are here. Letters that take long do not hold up the picture. */
const ready = async s => { if (!eng.parallel && !eng.warmed(s)) { say('Drawing\u2026', true); await new Promise(r => setTimeout(r, 40)); } /* the word must be on the screen before the page stands still */ return Promise.all([eng.ready(s), Promise.race([Promise.all(['font', 'label', 'display'].filter(k => s.css[k]).flatMap(k => [400, 600].map(w => document.fonts.load(`${w} 14px ${s.css[k]}`).catch(() => {})))), new Promise(r => setTimeout(r, 700))])]); };
/** Change the page in one step. The browser keeps the old picture on the screen until the new one is complete, and then moves from one to the other: 'in', 'out' or 'side'. */
function swap(how, change) {
  if (still || !app.content || document.hidden || !document.startViewTransition || document.activeElement?.tagName === 'TEXTAREA') return change();
  root.style.setProperty('--near', getComputedStyle(stage).scale.replace('none', '1')); root.dataset.go = how; const v = swap.now = document.startViewTransition(change); v.ready.catch(() => {}); v.finished.catch(() => {}).then(() => { if (swap.now === v) delete root.dataset.go; }); return v.updateCallbackDone;
}
/** The page that is on its way. The page that is shown stays in use until then, and also when the new one does not load. */
let next = null; const stay = text => { job++; next = null; stage.classList.remove('in'); if (app.scene) press($('scenes'), app.scene.within || app.scene.id); say(text ?? app.content?.caption ?? ''); };
/** The picture of the page that is shown holds still while the next one is on its way, unless the visitor turns it. */
const held = () => !!(next && !next.free && frame.done);
/** The line under the title. wait: a short word in its place that keeps its height. */
const say = (text, wait) => { const c = $('cap'); c.style.minHeight = wait ? `${c.getBoundingClientRect().height}px` : ''; c.textContent = text; };
/** Open a scene. arg names what it shows: a place, a component or a sample. trail: the pages that lead back out. */
async function setScene(id, arg = '', { how = 'side', style, trail = [], typed } = {}) {
  [id, arg] = today(id, arg);
  const s = scenes.find(x => x.id === id) || scenes[0], mine = ++job, page = (next = { scene: s, arg, trail, style: style || suits(s) }), here = () => app.page === page; compare(false); press($('scenes'), s.within || s.id); $('tip').hidden = true; if (how !== 'in') stage.classList.remove('in');
  const slow = setTimeout(() => { if (mine === job) say('Drawing\u2026', true); }, 350), side = document.createElement('div'); let content;
  try {
    const mod = (await s.load()).default; if (mine !== job) return;
    // A page that is not on the screen changes nothing and opens nothing.
    const own = { style: page.style, arg, side, rebuild: c => here() && swap('side', () => { if (here()) { show(c); crumbs(); settle(); } else c.end?.(); }), refresh: () => here() && refresh(), typed: typed || !app.scene, open: (...x) => (here() ? open(...x) : undefined), setArg: a => { page.arg = a; if (here()) { app.arg = a; route(); crumbs(); } } };
    [content] = await Promise.all([mod.build({ ...app, ...own }), ready(page.style)]);
  } catch (e) { console.error(e); if (mine === job) { stay(`This drawing did not load: ${e.message}`); root.dataset.failed = '1'; } return; } finally { clearTimeout(slow); }
  if (mine !== job) return void content?.end?.();
  await swap(how, () => {
    if (mine !== job) return void content.end?.(); const focus = document.activeElement?.id; next = null; page.opened = !!app.scene && !typed; Object.assign(app, { page, scene: s, arg: page.arg, trail }); stage.style.transition = 'none'; stage.classList.remove('in'); stage.style.cursor = ''; if (page.style !== app.style) setStyle(page.style.id); $('side').replaceChildren(...side.childNodes); $('side').scrollTop = 0; $('side').hidden = !$('side').childNodes.length; fold(false); show(content); content.shown?.(); route(); crumbs(); if (guide?.moved(s.id, page.arg)) fold(true); if (play?.moved(s.id, page.arg)) refresh(); /* a stop of a tour has its own text: on a phone the drawing gets the room */ settle(); stage.style.transition = ''; if (focus && !document.activeElement?.id) $(focus)?.focus({ preventScroll: true }); // the same list of the new page keeps the keyboard
  });
}
/** Go into something: come a little closer while its own drawing loads, then open it. The trail leads back out. swap: the new page takes the place of this one. */
async function open({ scene, arg = '', swap: level }, at) {
  const { trail } = app, before = trail.at(-1), from = { scene: app.scene.id, arg: app.arg, title: app.content?.title || app.scene.name, page: app.page }; $('tip').hidden = true;
  if (!level && !still) { const p = at && eng.project(at), on = (v, max) => `${Math.round(Math.min(max, Math.max(0, v)))}px`; root.style.setProperty('--at', p ? `${on(p.x, eng.w)} ${on(p.y, eng.h)}` : '50% 50%'); stage.classList.add('in'); }
  await setScene(scene, arg, { how: level ? 'side' : 'in', trail: !level ? [...trail, from] : before?.scene === scene && before.arg === arg ? trail.slice(0, -1) /* no way back to the same page */ : trail });
}
/** Go back out. When the way in is not finished yet, stay on the page that is shown. */
async function back(i) { const way = (next || app).trail, k = i ?? way.length - 1, t = way[k]; if (!t) return; if (t.page === app.page) return stay(); root.style.setProperty('--at', '50% 50%'); await setScene(t.scene, t.arg, { how: 'out', trail: way.slice(0, k) }); }
/** Change the style: first compile it, then draw. */
async function restyle(id) { compare(false); const s = styled(id), mine = (restyle.n = (restyle.n || 0) + 1); press($('styles'), id); await ready(s); if (!next && app.content) say(app.content.caption || ''); if (mine === restyle.n) { if (next) next.style = s; await swap('side', () => { setStyle(id); if (app.content) settle(); }); } }
/** The way back. A long way folds: the first page and the last ones stay in at most three rows, and a button shows the others. */
function crumbs(all = false) {
  const n = $('trail'), way = app.trail.map((t, i) => { const b = document.createElement('button'); b.textContent = t.title; b.onclick = () => back(i); return b; }); n.hidden = !way.length; n.classList.toggle('all', all); n.replaceChildren(...way, app.content?.title || app.scene.name); if (way.length < 3) return;
  const more = document.createElement('button'), high = () => n.offsetHeight > 3 * 24 + 1; if (!all && !high()) return; let k = 1; more.id = 'more'; more.setAttribute('aria-expanded', all); more.onclick = () => { crumbs(!all); $('more')?.focus({ preventScroll: true }); calls.replan(); };
  if (all) { more.textContent = 'Show less'; n.append(more); return; } way[0].after(more); more.textContent = '\u2026'; while (k < way.length - 1 && high()) way[k++].hidden = true; if (k === way.length - 1 && high()) way[k++].hidden = true; more.setAttribute('aria-label', `Show ${k - 1} more pages of the way back`); more.title = more.getAttribute('aria-label');
}
/** Put new content on the stage; a scene may call this again after its input changed. */
function show(content) { eng.highlight(null); calls.mark(null); if (app.content !== content) app.content?.end?.(); app.content = content; sources(content.credits); say(content.caption || ''); level.q = 0; content.plan?.(!!eng.flat && !content.globe); app.explode = q.has('explode') ? +q.get('explode') : content.start ?? .7; $('explode').value = app.explode * 100; if (content.explode) content.explode(app.explode); app.low = app.rise = 0; app.placed = null; eng.wish = null; fold(false); eng.inset = room(); eng.setContent(content); above.tell(); near = eng.w <= 620 && !q.has('zoom') && !content.entire /* a comparison needs both sides, and a chart its scale */ ? content : null; if (near && still) { eng.ctl.update(); eng.cam.updateMatrixWorld(); const to = nearby(), at = eng.looks(); eng.cam.zoom = to.zoom; eng.ctl.target.copy(to.target); eng.place(...at); near = null; } if (q.has('az')) eng.place(+q.get('az') * Math.PI / 180, eng.ctl.getPolarAngle()); if (q.has('zoom')) eng.cam.zoom = +q.get('zoom'); refresh(); }
/** A drawing can say which point of it belongs in the middle for each direction of the view. A pan by hand stays. */
/** How much room the drawing needs from this side, at least that of the first view: a side that is longer is drawn smaller. */
const need = az => Math.max(eng.need(eng.view), eng.need(app.content.size(az)));
/** From above: the size of a turned drawing, and icons whose foot points to the viewer. */
const level = () => { eng.frame(); if (eng.anim) requestAnimationFrame(() => eng.touch()); /* one more frame after the last step of a turn */ const q = Math.round(eng.looks()[0] / (Math.PI / 2)); if (!eng.flat || eng.globe || eng.hold || q === level.q) return; level.q = q; app.content.plan?.(true, q * Math.PI / 2); };
const aim = () => { if (eng.flat || eng.hold) return void level(); const f = app.content.aim, az = eng.ctl.getAzimuthalAngle(); if (!f) return; if (aim.of !== app.content) { aim.of = app.content; aim.at = eng.view.az ?? Math.PI / 4; } if (Math.abs(az - aim.at) < 1e-4) return; const a = f(aim.at), b = f(az); if (app.content.size) eng.cam.zoom *= need(aim.at) / need(az); aim.at = az; eng.ctl.target.set(...b.map((v, i) => v - a[i] + eng.ctl.target.getComponent(i))); eng.place(az, eng.ctl.getPolarAngle()); eng.touch(); };
/** Look straight down on the drawing, or go back to the view that the visitor had. A globe has no such view. */
const above = async on => {
  if (eng.globe || eng.hold || next) return; const c = app.content, [az, pol] = eng.looks(), px = eng.scale(), at = eng.ctl.target.clone(), back = !on && above.was?.of === c ? above.was : null; if (on) above.was = { of: c, az, pol, px, at }; eng.flat = on; above.tell(); near = null;
  level.q = 0; c.plan?.(on); if (c.explode) c.explode(app.explode); refresh(); eng.home(); const [a, p] = back ? [back.az, back.pol] : eng.looks(), zoom = back ? back.px * eng.cam.zoom / eng.scale() : eng.cam.zoom, target = back ? back.at : eng.ctl.target.clone();
  if (!back) aim.of = null; eng.hold = true; eng.cam.zoom *= px / eng.scale(); eng.ctl.target.copy(at); eng.place(az, pol); await eng.fly({ az: a, pol: p, zoom, target }, still ? 0 : 700); eng.hold = false; if (!still) eng.touch(); calls.replan();
};
above.tell = () => { const b = $('above'); b.disabled = !!eng.globe; b.setAttribute('aria-pressed', !!eng.flat && !eng.globe); };
/** What covers the stage: [right, bottom, top], and the margin beside the text, which a drawing leaves free. A panel is at the right, and so are the menus of a drawing that asks for free space beside them; on a phone, panel and controls are at the bottom; on a phone the title is above the picture. The picture moves over, so that its middle stays in view. The width of the text comes from the expanded drawing, so it does not change while the drawing moves. */
const room = () => { const p = app.content?.beside || [...$('side').querySelectorAll('#part-panel,.marks[open]')].some(e => e.offsetWidth), phone = eng.w <= 620, r = phone ? 0 : leaves(eng.w, p ? eng.h * (app.content?.view?.aspect ?? 1.35) : eng.w), c = column(r); if (room.r !== r) { room.r = r; root.style.setProperty('--text', `${c.width}px`); root.style.setProperty('--text-pad', `${c.pad}px`); } return [p && !phone && $('side').offsetWidth ? r - c.pad : 0, phone ? $('side').offsetHeight || $('unfold').offsetHeight : Math.max(app.rise || 0, eng.flat && !eng.globe ? 48 : 0) /* the buttons below: a view from above has no empty corners */, phone ? $('head').offsetHeight : app.low || 0, p && !phone && $('side').offsetWidth ? c.pad : 0]; };
/** Where a part of the page lies on the stage, in pixels of the stage: it can be enlarged. */
const scale = o => stage.clientWidth / o.width || 1, area = e => { const o = stage.getBoundingClientRect(), b = e.getBoundingClientRect(), k = scale(o); return { x: (b.x - o.x) * k, y: (b.y - o.y) * k, w: b.width * k, h: b.height * k }; };
/** How much of these places has the drawing or its words behind it (0..1). */
const over = (list, k, words) => { let all = 0, on = 0; for (const b of list) for (let y = Math.max(0, Math.floor(b.y / k.cell)); y < Math.min(k.rows, (b.y + b.h) / k.cell); y++) for (let x = Math.max(0, Math.floor(b.x / k.cell)); x < Math.min(k.cols, (b.x + b.w) / k.cell); x++) { all++; if (k.id[y * k.cols + x] || words[y * k.cols + x]) on++; } return all ? on / all : 0; };
/** Does the drawing reach behind the title or the buttons below? Then it moves away from them, and gets smaller only when it must: once for each drawing, window size and view (from the side or from above). */
const behind = () => {
  const k = calls.ink, v = eng.view, c = app.content, look = eng.flat && !c.globe ? 'above' : 'side'; if (app.placed === look || !k || eng.w <= 620 || $('grid').hidden === false || Math.abs(eng.cam.zoom - 1) > .01 || eng.ctl.target.distanceTo(v.target) > .01) return false;
  const words = calls.written(k.cell), at = list => list.filter(e => e.offsetWidth).map(area), head = at([...$('head').children].filter(e => e.id !== 'key')), foot = at([...$('foot').children].map(e => e.querySelector('summary') || e)); // the list of sources can be open
  if (over(head, k, words) <= (c.globe ? .012 : .001) && (c.globe || over(foot, k, words) <= .001)) return false;
  if (c.globe) { app.placed = look; app.low = Math.round(Math.max(...head.map(e => e.y + e.h)) * .85); return true; } // a globe only goes below the title
  const [r, b, t] = eng.inset, o = place({ list: spans(k, words), boxes: [...head, ...foot], w: eng.w, h: eng.h, tall: v.height / eng.need(v), cx: (eng.w - r) / 2, cy: (t + eng.h - b) / 2, least: look === 'above' ? 48 : 0 }); app.placed = look; if (!o || (o.size === 1 && !o.low && o.rise === b)) return false;
  app.low = Math.round(o.low); app.rise = Math.round(o.rise); return true;
};
/** Draw the present state. now: labels go to their places at once. Returns true when the labels have found new places. */
const draw = (dt, now) => { app.content.tick?.(dt, eng.time); /* first: it can change the labels */ const turning = eng.anim, want = room(), keep = held() && !now, plan = calls.plan, fresh = plan && !keep; if (keep) calls.plan = false; aim(); eng.render(dt); calls.draw({ b: want[1] + 10, r: want[0] + 14, avoid: fresh ? boxes() : [] }, still || now); if (keep) calls.plan = plan; if (still && turning && !eng.anim) calls.replan(); return fresh; };
/** Draw a new page to its end, labels included, so that nothing moves after it appears. */
const settle = () => { for (let i = 0; i < 3; i++) { eng.inset = room(); eng.fit(); eng.touch(); calls.replan(); draw(0, true); if (!behind()) break; } eng.touch(); };
/** Parts of the page that lie on the stage: labels keep clear of them. */
const boxes = () => [...$('head').children, ...$('side').children, ...$('foot').children, $('unfold')].filter(e => e.offsetWidth).map(area).map(b => ({ x: b.x - 6, y: b.y - 4, w: b.w + 12, h: b.h + 8 }));
/** On a phone the text goes down to a bar while the visitor moves the drawing, and the drawing gets its room. */
const store = { get: () => { try { return sessionStorage.text || null; } catch { return null; } }, set: v => { try { sessionStorage.text = v; } catch { /* a browser without storage forgets it at the next load */ } } }; let kept = store.get(); // what the visitor chose with the button: 'open', 'low' or nothing
const fold = want => { const s = $('side'), b = $('unfold'), can = eng.w <= 620 && [...s.children].some(e => e.tagName !== 'SELECT' && !e.hidden && e.childNodes.length) /* a single menu always shows */, on = can && folded(kept, want); s.classList.toggle('low', on); b.hidden = !can; b.setAttribute('aria-expanded', !on); name(); eng.touch(); };
/** Folded, the text is a bar with its title. Open, it has a button with an arrow at its top right corner. */
const name = () => { const s = $('side'), on = s.classList.contains('low'), what = s.querySelector('#part-panel details[name=parts][open]>summary>span, details[name=boxes][open]>summary>span, #part-panel h2')?.textContent || app.content?.title; $('unfold').firstElementChild.textContent = on ? what || 'Text' : ''; $('unfold').setAttribute('aria-label', on ? `Expand text${what ? `: ${what}` : ''}` : 'Minimize text'); seat(); };
/** The button sits on the first box of the text. */
const seat = () => { const s = $('side'), top = [...s.querySelectorAll('select,input,details,section,#part-panel')].find(e => e.offsetWidth); if (top) root.style.setProperty('--side', `${Math.round(s.getBoundingClientRect().bottom - top.getBoundingClientRect().top - s.scrollTop)}px`); }; new ResizeObserver(seat).observe($('side'));
/** On a phone a new page shows all of the drawing for a moment and then comes closer. A move of the visitor, or of the page itself, ends that. */
let near = null; const approach = () => { const [r, b, t] = room(), v = eng.view; return closer(eng.w - r, eng.h - b - t, v, app.content.globe); };
/** The closer view: { zoom, target }. The chosen thing of the page stays on the screen. */
const nearby = () => { const f = approach(), [r, b, t] = room(), { dx, dy } = keep((app.content.main?.() || []).map(v => eng.project(v)), { l: 0, t, r: eng.w - r, b: eng.h - b }, f); return { zoom: eng.cam.zoom * f, target: eng.over(dx / f, dy / f) }; };
const arrive = () => { const mine = near; if (!mine || root.dataset.go || !frame.done || next) return; near = null; if (mine !== app.content || eng.anim || down || Math.abs(eng.cam.zoom - (eng.view.zoom || 1)) > .01) return; const go = eng.fly(nearby(), 900); arrive.anim = eng.anim; go.then(() => calls.replan()); };
/** Arrows at the edges where the drawing goes on outside the screen of a phone. */
const edges = () => { const [r, b, t] = room(), k = calls.ink, on = eng.w <= 620 && k && !app.content.globe && $('grid').hidden, box = { l: 0, t, r: eng.w - r, b: eng.h - b }, at = on ? cut(k, box, calls.items.map(i => i.at()).filter(Boolean).map(v => eng.project(v))) : {}; for (const e of $('edges').children) e.hidden = !at[e.dataset.at]; $('edges').style.margin = `${t}px ${r}px ${b}px 0`; };
function refresh() {
  const own = app.content.callouts?.(app) || [], items = play?.on ? play.labels(own) : own; calls.set(items, app.content.signs?.(app), app.content.calm, app.content.words); eng.touch(); $('explode').disabled = !app.content.explode || !!app.content.whole;
  calls.list();
}
/** The list of the labels: on a narrow screen, which shows numbers only, and on each screen for the Tab key, which cannot reach the drawing. A scene calls it when it gives a label new words. */
calls.list = () => $('key').replaceChildren(...calls.items.filter(i => i.n != null && i.text).map(i => { const li = document.createElement('li'), b = document.createElement('b'), d = door(i), on = d?.enter || d?.act ? document.createElement('button') : li; b.textContent = i.n; on.append(b, i.text); if (on !== li) { on.onclick = () => follow(d); on.onfocus = () => calls.mark(i); on.onblur = () => calls.mark(null); li.append(on); } return li; }));
/** Names in the list of a narrow screen are pale when their number is not on the picture. */
calls.placed = on => { const li = $('key').children; let k = 0; calls.items.forEach((i, n) => { if (i.n != null && i.text) li[k++]?.classList.toggle('gone', !on[n]); }); };
/** Credits of the data in this scene. Some licences need them on the page. */
function sources(list = []) { const link = (text, url) => { const u = document.createElement(/^https:/.test(url || '') ? 'a' : 'span'); if (u.href !== undefined) u.href = url; u.textContent = text; return u; }; $('sources').hidden = false; /* also without credits: it has the text pages and the link for a mistake */ $('credits').replaceChildren(...list.map(c => { const li = document.createElement('li'); li.append(...[c.what && `${c.what}: `, link(c.text.replace(/\.$/, ''), c.url), c.licence && ', ', c.licence && link(c.licence, c.licenceUrl)].filter(Boolean)); return li; })); }
function explode(t) { app.explode = t; if (!app.content?.explode) return; app.content.explode(t); if (eng.flat && !eng.globe) eng.home(); eng.touch(); clearTimeout(explode.t); explode.t = setTimeout(() => calls.replan(), 160); }

const tag = text => `<span class="tag" aria-hidden="true">${text}</span>`; $('scenes').innerHTML = tag('Scene') + scenes.filter(s => !s.within).map(s => `<button data-id="${s.id}">${s.name}</button>`).join(''); $('styles').innerHTML = tag('Style') + styles.map(s => `<button data-id="${s.id}" title="${s.note}">${s.name}</button>`).join('');
$('scenes').onclick = e => { const i = e.target.dataset.id; if (i) setScene(i); }; $('styles').onclick = e => { const i = e.target.dataset.id; if (i) { picked = true; restyle(i); } };
$('explode').oninput = e => explode(e.target.value / 100); $('left').onclick = () => eng.turn(-Math.PI / 2); $('right').onclick = () => eng.turn(Math.PI / 2); $('above').onclick = () => above(!eng.flat); $('home').onclick = () => { app.content.home?.(); eng.home(); aim.of = null; calls.replan(); };
$('unfold').onclick = () => { kept = $('side').classList.contains('low') ? 'open' : 'low'; store.set(kept); fold(); }; $('side').addEventListener('toggle', name, true);
$('edges').onclick = e => { const [x, y] = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] }[e.target.dataset.at] || [], [r, b, t] = room(); if (x != null) eng.pan(x * (eng.w - r) * .5, y * (eng.h - b - t) * .5, still ? 0 : 450).then(() => calls.replan()); };
/** Tours: a row of drawings with a text for each. The module comes with the first tour. */
let guide = null; const tours = (id, stop) => import('./tour.js').then(async m => { guide ??= m.guide({ data: app.data, box: $('tour'), go: (scene, arg) => setScene(scene, arg, scene === 'tech' && app.style ? { style: app.style } : {}) /* its own style, By age, is the slowest to load */, replan: () => calls.replan(), play: () => plays() }); return id ? guide.start(id, stop) : void guide.list(); }).catch(e => { console.warn(e.message); return false; }); $('tours').onclick = () => tours();
/** The game: questions on the usual drawings. */
let play = null; const plays = seed => import('./game.js').then(m => { play ??= m.game({ app, still, say, refresh, open: (scene, arg) => setScene(scene, arg, { style: app.style }), go: (scene, arg, more) => setScene(scene, arg, { style: app.style || styled('flyer'), typed: more /* one step of the Back button for the whole game */ }), part: (x, y, finger) => { const hit = eng.pick(x, y), o = owner(hit?.mesh) || eng.around(x, y, finger ? 14 : 5).map(h => owner(h.mesh)).find(Boolean); return o ? { name: about(o).name, node: o } : null; } }); return play.start(seed); }).catch(e => { console.warn(e.message); return false; }); $('play').onclick = () => plays();
const seek = () => import('./search.js').then(m => m.search({ data: app.data, open: d => (d.scene === 'tour' ? tours(d.arg) : open(d)) }), e => console.warn(e.message)); $('seek').onclick = seek;
/** Links to this drawing. */
const share = () => import('./share.js').then(m => { const p = pageOf(app.scene.id, app.arg), keep = new URLSearchParams([...new URLSearchParams(location.search)].filter(([k]) => k === 'tour' || k === 'stopped')).toString(); m.share({ home: location.origin + location.pathname.replace(/index\.html$/, ''), tail: `${keep && `?${keep}`}${location.hash}`, page: p, title: `${app.content?.title || app.scene.name}, a drawing by Technoscaper`, own: app.scene.id === 'diagram' && /^(own$|pako:)/.test(app.arg), long: app.scene.id === 'diagram' && app.arg === 'own' }); }, e => console.warn(e.message)); $('share-it').onclick = share;
/** How to move around, and the keys. */
const helps = () => import('./help.js').then(m => m.help(), e => console.warn(e.message)); $('helps').onclick = helps;
$('labels').onclick = () => { calls.level = calls.level === 'off' ? 'full' : 'off'; $('labels').setAttribute('aria-pressed', calls.level !== 'off'); };
$('all').onclick = async () => { const on = $('grid').hidden && !compare.due; if (on) { const mine = (compare.due = {}); $('all').setAttribute('aria-pressed', true); for (const s of styles) { await eng.ready(s); if (compare.due !== mine) return; } } compare(on); };
/** Draw the current view once in every style. */
function compare(on) {
  const g = $('grid'); compare.due = null; $('all').setAttribute('aria-pressed', on); g.hidden = !on; if (!on) return; const now = app.style.id, w = eng.w, h = eng.h, rows = [];
  for (const s of styles) { eng.setStyle(s); app.content?.tick?.(0, eng.time); /* a drawing can depend on the style */ eng.render(0); const b = document.createElement('button'), c = document.createElement('canvas'), t = document.createElement('span'); c.width = 900; c.height = Math.round(900 * h / w); c.getContext('2d').drawImage(eng.canvas, 0, 0, c.width, c.height); t.textContent = s.name; b.append(c, t); Object.assign(b.style, { background: s.css.paper, color: s.css.ink }); b.onclick = () => { compare(false); setStyle(s.id); }; rows.push(b); }
  g.replaceChildren(...rows); setStyle(now);
}
/** Save what the stage shows now, without the panel beside it. The engine draws once in more pixels, and then goes back to those of the screen. */
async function save() {
  menu(null); for (let i = 0; i < 100 && (next || root.dataset.go); i++) await new Promise(r => setTimeout(r, 100)); /* first the page that is on its way */ if (!app.content || next || root.dataset.go) return; $('tip').hidden = true; point(null); const [right, bottom] = room(), most = eng.maxPixels, name = fileName(location.hash.replace(/pako:.*/, 'own'));
  const c = picture({ stage, svg: calls.svg, head: $('head'), right, bottom, css: app.style.css, title: [app.content.title || app.scene.name, app.scene.name].filter((t, i, a) => a.indexOf(t) === i).join(' \u00b7 '), link: (location.host + location.pathname).replace(/\/$/, '') + location.hash.replace(/-pako:.*/, ''), key: calls.svg.classList.contains('short') && calls.level !== 'off' ? calls.items.filter(i => i.n != null && i.text).map(i => [i.n, i.text]) : [], credits: owed(app.content.credits),
    draw: (k, use) => { const more = eng.dpr < k; if (more) { eng.maxPixels = Math.max(most, eng.w * eng.h * k * k * 1.5); eng.resize(true, k); } eng.render(0); calls.draw({ b: bottom + 10, r: right + 14, avoid: [] }, true); use(eng.canvas); if (more) { eng.maxPixels = most; eng.resize(true); eng.render(0); } } });
  const blob = await new Promise(r => c.toBlob(r, 'image/png')); if (!blob) return; const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
/** The menu of a right click, at a place in the window, or null to close it. */
function menu(at) { const m = $('menu'); m.hidden = !at; if (!at) return; $('tip').hidden = true; m.style.left = `${Math.min(at[0], innerWidth - m.offsetWidth - 4)}px`; m.style.top = `${Math.min(at[1], innerHeight - m.offsetHeight - 4)}px`; m.firstElementChild.focus({ preventScroll: true }); }
$('save').onclick = $('menu').firstElementChild.onclick = save; $('menu').oncontextmenu = e => e.preventDefault(); addEventListener('pointerdown', e => { if (!e.target.closest?.('#menu')) menu(null); }, true); addEventListener('blur', () => menu(null)); addEventListener('resize', () => menu(null));
addEventListener('keydown', e => { if ((/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'radio') || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(), i = styles.indexOf(app.style); if (k === 'q') eng.turn(-Math.PI / 2); else if (k === 'e') eng.turn(Math.PI / 2); else if (k === 'h') $('home').click(); else if (k === 'v') $('above').click(); else if (k === 'l') $('labels').click(); else if (k === 'c') $('all').click(); else if (k === 'p') save(); else if (k === '/') { e.preventDefault(); seek(); } else if (k === 't') tours(); else if (k === 'g') plays(); else if (k === 's') share(); else if (k === '?') helps(); else if (k === 'escape' && !$('menu').hidden) menu(null); else if (k === 'escape' && play?.on) return; else if (k === 'escape') app.content?.click?.() || back(); else if (k === '+' || k === '=') eng.closer(1.3); else if (k === '-') eng.closer(1 / 1.3); else if (/^arrow/.test(k) && !e.target.closest('#side, #sources, #grid, #key')) { e.preventDefault(); eng.nudge(k.slice(5)); } else if (k === '[') restyle(styles.at(i - 1).id); else if (k === ']') restyle(styles[(i + 1) % styles.length].id); else if (scenes[k - 1]) setScene(scenes[k - 1].id); });
/** A typed address, or a step of the Back button. Such a step knows its way back, and it keeps the style that the visitor sees now. */
for (const e of ['hashchange', 'popstate']) /* a tour changes more than the part after #, and then only the second one comes */ addEventListener(e, () => { const [a, b, ...c] = location.hash.slice(1).split('-'), known = history.state?.way, s = known ? undefined : styled(b) || app.style, is = p => a === p.scene?.id && c.join('-') === p.arg; if (!is(next || app)) { if (!is(app)) return void setScene(a, c.join('-'), { style: s, trail: known, typed: true }); stay(); } if (s && s !== (next || app).style) restyle(s.id); });
/** The named thing that an object belongs to. */
const owner = o => { while (o && !o.userData.part && !o.userData.label) o = o.parent; return o; };
/** What an object is: { name, note, enter, act, node }. enter: a drawing that a click opens; it can sit on a parent of the part under the pointer. act: something else that a click does. */
function about(o, hit) { if (!o) return null; const l = o.userData.label, d = { ...(o.userData.part || (typeof l === 'function' ? l(hit?.index ?? 0) : l)) }; d.node ??= typeof l === 'function' && hit?.mesh === o && o.userData.eachId ? { mesh: o, at: hit.index, n: 1 } : o; /* of many equal things only the one under the pointer */ for (let p = o; p && !d.enter; p = p.parent) d.enter = p.userData.enter || (typeof p.userData.label === 'object' ? p.userData.label.enter : undefined); if (!d.enter) d.act = app.content.act?.(o, hit) || d.act; return d; }
/** What a label leads to: its own door, or the one of the object that it names. */
function door(i) { const d = i.node && about(owner(i.node)), own = i.enter || i.act; return d || own ? { name: i.text?.replace(/\n/g, ' '), note: i.note, ...d, ...(own && { enter: i.enter, act: i.act }), item: i } : null; }
/** What is at a point of the stage: a label, something that the scene finds itself, such as a line, or an object. */
function what(x, y, finger) {
  const l = calls.hit(x, y), named = l && door(l); if (named) return named; let hit = eng.pick(x, y), o = owner(hit?.mesh); if (!o && app.content.globe) { const near = eng.around(x, y, finger ? 18 : 8).find(h => owner(h.mesh)); if (near) { hit = near; o = owner(near.mesh); } } /* on the globe a sign comes before a cable that crosses it or ends there */ const d = app.content.find?.(x, y, o) || about(o, hit); if (d?.enter || d?.act) return d;
  const end = calls.hit(x, y, true); return (end && door(end)) || d;
}
/** The name of the page behind a door, when it is known: technologies and places arrive a moment after the first picture. */
let techs, places; const title = ({ scene, arg }) => ({ tech: () => techs?.get(arg)?.name, assembly: () => machineOf(arg)?.name, section: () => places?.find(p => p.id === (arg || 'marseille'))?.name }[scene]?.());
const learn = () => { library(app.data).then(l => (techs = l), () => {}); app.data('places/index').then(l => (places = l), () => {}); };
/** While the visitor looks at the first picture: get the other scenes and their styles, one at a time, so that they open at once. */
const calm = async () => { do await new Promise(r => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 4000 }) : setTimeout(r, 200))).then(() => new Promise(r => setTimeout(r, 60))); while (calls.busy); /* not while the picture is turned by hand */ }, prepare = async () => {
  if (navigator.connection?.saveData) return; for (const s of scenes) { await calm(); await s.load().catch(() => {}); }
  if (!eng.parallel) return; /* here the page would stand still for each style, in Firefox for 13 seconds in all: a style is compiled when it is chosen */
  for (const s of scenes) { await calm(); if (!styled(s.suits) || await stall(() => eng.ready(styled(s.suits)).catch(() => {})) > 120) return; }
};
/** The longest time in ms between two pictures of the browser while a job runs. */
const stall = async job => { let on = true, last = performance.now(), most = 0; const beat = t => { most = Math.max(most, t - last); last = t; if (on) requestAnimationFrame(beat); }; requestAnimationFrame(t => { last = t; requestAnimationFrame(beat); }); await job(); await new Promise(r => setTimeout(r, 50)); on = false; return most; };
/** The pointer rests on a door: ask for the files behind it. A scene says in `ahead` which files those are. */
const ahead = d => { if (d === ahead.at) return; ahead.at = d; clearTimeout(ahead.t); if (d) ahead.t = setTimeout(() => scenes.find(s => s.id === d.scene)?.load().then(m => m.default.ahead?.(d.arg || '', app)).catch(() => {}), 60); };
/** A click that opens a text also shows it. */ const act = d => { const was = $('part-panel'); d.act?.(); if ($('part-panel') !== was) fold(false); else name(); };
const follow = (d, touch) => (app.content.choose?.(d, touch) ? fold(false) /* the list shows what was chosen */ : d.enter ? open(d.enter, spot3(d) || (d.node && kit.centre(d.node))) : act(d));
let down = null, rest = null, clicked = { t: -1e9 }; /* rest: the last place of the pointer */ const spot = e => { const r = stage.getBoundingClientRect(), k = scale(r); return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
/** The browser gives a click during a dissolve to the page as a whole. End the dissolve and pass the click on. */
const through = (e, make) => { if (e.target !== root || !root.dataset.go) return; swap.now.skipTransition(); make(document.elementFromPoint(e.clientX, e.clientY)); };
addEventListener('pointerdown', e => through(e, on => { through.on = on; if (on && on !== root) on.dispatchEvent(new PointerEvent('pointerdown', e)); }), true); addEventListener('wheel', e => through(e, on => on !== root && on?.dispatchEvent(new WheelEvent('wheel', e))), { capture: true, passive: true });
addEventListener('click', e => { const on = through.on; through.on = null; if (on && e.target === root) on.closest('button, a, summary, select')?.click(); }, true);
stage.onpointerdown = e => { down = [e.clientX, e.clientY]; $('tip').hidden = true; };
addEventListener('pointerup', e => { const s = down; down = null; if (!s || !app.content || Math.hypot(e.clientX - s[0], e.clientY - s[1]) > (e.pointerType === 'touch' ? 10 : 5) || (e.pointerType === 'touch' && eng.fingers > 1) /* the end of a pinch opens nothing */ || !e.target.closest('#stage')) return; if (e.button === 2 || (e.button === 0 && e.ctrlKey)) return menu([e.clientX, e.clientY]); if (play?.on) return play.click(...spot(e), e.pointerType === 'touch'); const twice = e.timeStamp - clicked.t < 400 && Math.hypot(e.clientX - clicked.x, e.clientY - clicked.y) < 6; if (twice && clicked.page !== (next || app.page)) return; /* the first half of a double click opened a page: do not go on to a page behind it */ clicked = { t: e.timeStamp, x: e.clientX, y: e.clientY }; const d = what(...spot(e), e.pointerType === 'touch'); if (twice && !d?.enter) return; /* it chose a part: go into it, but do not close it again */ clicked.page = next || app.page; if (d?.enter || d?.act || (d && app.content.choose)) follow(d, e.pointerType === 'touch'); else app.content.click?.(); });
/** Show what the pointer is on. A scene with a list shows it there too. */
const point = (d, go) => { if (app.content?.point) return app.content.point(d); eng.highlight(d?.node || null); calls.mark(go ? d.item : null); };
stage.onpointermove = e => {
  rest = e; if (down || e.pointerType === 'touch' || !app.content) return; if (play?.on) { $('tip').hidden = true; stage.style.cursor = 'pointer'; return; } /* no names in a game */ const [x, y] = spot(e), d = what(x, y), tip = $('tip'), hint = d && app.content.hint?.(d), go = d?.enter || d?.act || hint; point(d, go); ahead(d?.enter || null); stage.style.cursor = go ? 'pointer' : ''; tip.hidden = !d; if (!d) return;
  const n = document.createElement('small'); n.textContent = [d.note?.replace(/[^.!?]$/, '$&.'), hint || (d.enter ? says(d.enter, title(d.enter) === d.name ? 'it' : title(d.enter)) : d.act && !/Click/.test(d.note) && 'Click for details.')].filter(Boolean).join(' '); tip.replaceChildren(document.createTextNode(d.name || d), n); const w = tip.offsetWidth, h = tip.offsetHeight, under = y + 18; tip.style.left = Math.max(4, Math.min(x + 16, stage.clientWidth - w - 4)) + 'px'; tip.style.top = (under + h + 4 <= stage.clientHeight ? under : Math.max(4, y - h - 12)) + 'px'; // above the pointer when there is no room below it
};
addEventListener('pointermove', e => { if (down && e.pointerType !== 'mouse' && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 10) fold(true); });
stage.onpointerleave = () => { if (root.dataset.go) return; /* the browser sends it at the start of a dissolve; the old picture stays as it is */ rest = null; $('tip').hidden = true; point(null); };
let narrow = null; new ResizeObserver(() => { const was = narrow; narrow = stage.clientWidth <= 620; if (was === narrow && Math.abs(stage.clientWidth - eng.w) < 1 && Math.abs(stage.clientHeight - eng.h) < 1) return; /* the page was drawn in this size already */ app.low = app.rise = 0; app.placed = null; eng.maxPixels = Math.max(eng.maxPixels, stage.clientWidth * stage.clientHeight + 1); eng.resize(); fold(false); if (was !== null && was !== narrow && app.content) { crumbs(); refresh(); } /* a narrow screen has numbers in place of names, and a scene asks for the width of the engine */ calls.replan(); }).observe(stage); eng.ctl.addEventListener('start', () => { calls.busy = true; near = null; if (arrive.anim && eng.anim === arrive.anim) eng.anim = null; if (next) next.free = true; }); eng.ctl.addEventListener('end', e => { calls.busy = false; calls.replan(); if (e.wheel) requestAnimationFrame(() => rest && stage.onpointermove(rest)); }); // after a slide something else is under the pointer
$('view').addEventListener('webglcontextrestored', () => { eng.setStyle(app.style); eng.touch(); }); // the graphics card can drop its memory: draw again
// On the page of another site (?embed=1) only the drawing stays, with its sources and a link to the full page. The wheel scrolls that page until the visitor clicks the drawing.
if (q.has('embed')) { root.dataset.embed = ''; const full = $('full'), go = () => { full.href = location.pathname + location.hash; }; full.hidden = false; full.onpointerdown = full.onfocus = go; go(); let on = false; addEventListener('pointerdown', () => { on = true; }, true); const off = () => { on = false; }; addEventListener('blur', off); root.addEventListener('pointerleave', off); addEventListener('wheel', e => { if (!on && !e.ctrlKey && !e.metaKey) e.stopImmediatePropagation(); }, { capture: true, passive: true }); }
const [h0, h1, ...h2] = location.hash.slice(1).split('-'); if (q.get('labels') === '0') $('labels').click(); if (q.get('ui') === '0') for (const i of ['head', 'block', 'side']) $(i).style.display = 'none';
// On a slow graphics chip the picture gets fewer pixels until it moves well; it never goes below one per css pixel.
let slow = 0; function pace(ms) { slow = ms > 45 ? slow + 1 : Math.max(0, slow - 1); const least = Math.ceil(eng.w * eng.h) + 1; if (slow > 12 && eng.maxPixels > least) { slow = 0; eng.maxPixels = Math.max(least, eng.maxPixels * .65); eng.resize(true); } }
let last = 0; function frame(t) { if (!still && last && !document.hidden && t - last < 1000) pace(t - last); const dt = still ? 0 : Math.min(.05, (t - last) / 1000 || 0); last = t; eng.ctl.update(); if (app.content && (!still || eng.dirty || eng.anim || calls.plan || !frame.done)) { // a still picture is drawn once
  const now = eng.inset || [0, 0, 0, 0], want = held() || (eng.globe && eng.held) /* not under a finger */ ? now : room(), far = Math.max(...want.map((v, i) => Math.abs(v - now[i]))); if (far) { const stays = eng.hand && !eng.globe && !eng.anim; eng.steady(() => { eng.inset = still || stays || far < 2 ? want : now.map((v, i) => v + (want[i] - v) * .22); eng.fit(); }); eng.touch(); if (eng.inset === want) calls.replan(); } else { arrive(); if (eng.wish && !eng.anim && !root.dataset.go) eng.reveal(still ? 0 : 500)?.then(() => calls.replan()); } const fresh = draw(dt); if (calls.ink !== edges.of) { edges.of = calls.ink; edges(); } if (fresh && (!far || eng.inset === want) && behind()) eng.touch(); else if (!frame.done) { frame.done = true; root.dataset.ready = '1'; setTimeout(learn, 600); if (!shot) setTimeout(prepare, 1200); } } requestAnimationFrame(frame); }
Object.assign(window, { app, setStyle, restyle, setScene, openScene: open, what, door });
setStyle(h1 || q.get('style') || scenes.find(s => s.id === (q.get('scene') || scenes[0].id))?.suits); const begin = () => setScene(h0 || q.get('scene'), h2.join('-') || q.get('arg') || q.get('part') || '', { trail: history.state?.way }), [tour, stop] = (q.get('tour') || '').split('.'), seed = q.get('game'); if (seed) plays(seed).then(ok => ok || begin()); else if (tour) tours(tour, stop).then(ok => ok || begin()); else begin(); document.fonts.ready.then(() => calls.replan()); requestAnimationFrame(frame);
