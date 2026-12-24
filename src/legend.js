// The legend of the globe: what each mark means. The pointer on a line lights its marks, a click keeps them lit, and a box hides a whole group.
import { signs } from './core/signs.js';
import { el } from './scenes/hubs.js';
const EDGE = 40; // css pixels that stay free around the models in the picture that they are cut from, because some styles draw a frame
const NS = 'http://www.w3.org/2000/svg', line = r => { const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 26 12'); p.setAttribute('d', 'M0 6H26'); for (const [k, v] of Object.entries({ stroke: r.color || 'currentColor', 'stroke-width': Math.min(3, Math.max(1.4, r.width || 1)), 'stroke-dasharray': r.dash?.[0] ? r.dash.map(d => Math.min(8, d)).join(' ') : 'none', opacity: Math.max(.5, r.alpha ?? 1) })) p.setAttribute(k, v); s.append(p); return s; };

/**
 * sections: [{ name, n, show(on), when(): does it belong to the present layer?, rows: [{ name, n or count(): how many now (a row with none goes away), note, model(kit), size, line: a role of lines, node: what lights up, links: lines that get wider, dots(): the state of each piece }] }]
 * Returns { box: the element, root: the models of the list, follow(): call it before each picture, tell(): the states or the layer changed, mark(): what stays lit }.
 */
export function legend({ kit, eng, changed }, sections) {
  const box = el('details', null, { className: 'marks' }), sheet = signs(kit), rows = []; let held = null, lit = null, drawn = null; box.append(el('summary', 'Legend'));
  const light = r => { if (lit !== r) { for (const l of lit?.links || []) { delete l.opt.width; if (l.was) l.opt.width = l.was; } lit = r; for (const l of r?.links || []) { l.was = l.opt.width; l.opt.width = 3.5; } eng.touch(); } eng.highlight(r?.node || null); /* always: the pointer on the globe can have changed it */ }, hold = r => { held = r; for (const x of rows) x.b.setAttribute('aria-pressed', x === r); };
  for (const s of sections) {
    const part = (s.part = el('section')), head = el('label'), tick = el('input', null, { type: 'checkbox', checked: true }), list = el('div'); head.append(tick, el('b', s.name), el('span', s.n)); part.append(head, list); box.append(part); if (s.wide) list.className = 'wide'; if (s.key) head.after(s.key);
    s.tick = tick; tick.onchange = () => { s.show(tick.checked); list.inert = !tick.checked; part.classList.toggle('off', !tick.checked); if (s.rows.includes(held)) hold(null); light(held); changed(); };
    for (const r of s.rows) {
      const b = (r.b = el('button', null, { type: 'button', title: r.note })), face = (r.face = el('i')); b.setAttribute('aria-pressed', 'false'); b.append(face, el('span', r.name)); if (r.n != null || r.count) b.append((r.small = el('small', r.n?.toLocaleString('en')))); if (r.dots) b.append((r.row = el('em'))); list.append(b); rows.push(r);
      if (r.model) { r.at = sheet.spot(); sheet.put(r.model(kit), r.at, [0, 0, 0]); r.c = el('canvas'); face.append(r.c); }
      b.onpointerenter = b.onfocus = () => light(r); b.onpointerleave = b.onblur = () => light(held); b.onclick = () => { hold(held === r ? null : r); light(held); };
    }
  }
  const root = sheet.build(); root.visible = false;
  /** The models come from a picture that the engine draws of them alone, in the style of the page. */
  const snap = () => {
    const others = eng.root.children.filter(o => o !== root && o.visible), mine = rows.filter(r => r.model), wide = c => Math.max(1, Math.floor((eng.w - EDGE * 2) / c)), CELL = [64, 48, 36, 28].find(c => Math.ceil(mine.length / wide(c)) * c <= eng.h - EDGE * 2) || 28, cols = wide(CELL), d = eng.canvas.width / eng.w; for (const o of others) o.visible = false; root.visible = true; eng.cam.updateMatrixWorld(); eng.cam.updateProjectionMatrix();
    const spot = i => [EDGE + (i % cols + .5) * CELL, EDGE + (Math.floor(i / cols) + .5) * CELL]; mine.forEach((r, i) => { const [x, y] = spot(i), u = CELL * .6 * (r.size || 1), k = u / eng.scale(), p = eng.unproject(x, y + (r.low ?? .4) * u, .5); /* low: how far the middle of the model stands above its foot */ sheet.spots[r.at].set(p.x, p.y, p.z, k); });
    eng.touch(); eng.render(0); mine.forEach((r, i) => { const [x, y] = spot(i); r.c.width = r.c.height = Math.round(CELL * d); r.c.getContext('2d').drawImage(eng.canvas, (x - CELL / 2) * d, (y - CELL / 2) * d, CELL * d, CELL * d, 0, 0, r.c.width, r.c.height); }); root.visible = false; for (const o of others) o.visible = true; eng.touch();
    for (const r of rows) if (r.line) r.face.replaceChildren(line({ ...eng.style.roles.ink, ...eng.style.roles[r.line] }));
  };
  box.ontoggle = () => { drawn = null; changed(); };
  return { box, root, mark: () => held?.node || null,
    follow() { if (box.open && box.isConnected && drawn !== eng.style) { drawn = eng.style; snap(); } },
    tell() { for (const s of sections) { s.part.hidden = s.when ? !s.when() : false; s.show(box.hidden || s.part.hidden || s.tick.checked); /* a box counts only where the visitor can see it */ } for (const r of rows) if (r.count) { const n = r.count(); r.b.hidden = !n; r.small.textContent = n.toLocaleString('en'); } for (const r of rows) if (r.dots) r.row.replaceChildren(...r.dots().map(k => el('i', null, { className: k }))); if (held?.b.closest('[hidden]')) { hold(null); light(null); } } };
}
