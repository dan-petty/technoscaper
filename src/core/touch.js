// Fingers on the drawing, as in the maps of a phone. One finger moves it. Two fingers spread to come closer and twist to turn it, and what lies between them stays there. Two fingers side by side that slide up or down tilt it.
const mid = ([a, b]) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), way = ([a, b]) => Math.atan2(b.y - a.y, b.x - a.x);
export const DEAD = 12, TWIST = .2; // css pixels before two fingers do something; radians before they turn the drawing: a pinch is never quite straight
/** What two fingers want, from their places at the start and now: 'tilt', 'move', or null while it is too early to say. */
export function want(start, now) {
  const v = now.map((p, i) => ({ x: p.x - start[i].x, y: p.y - start[i].y })), long = v.map(d => Math.hypot(d.x, d.y)); if (Math.max(...long) < DEAD) return null;
  const beside = Math.abs(start[0].x - start[1].x) > Math.abs(start[0].y - start[1].y), upright = v.every((d, i) => long[i] > DEAD / 3 && Math.abs(d.y) > 2 * Math.abs(d.x)), same = v[0].y * v[1].y > 0;
  return beside && upright && same ? 'tilt' : 'move';
}
/** From one place of two fingers to the next: how much closer, how far around in radians, and the points between them. */
export function change(was, now) { const a = way(now) - way(was); return { f: Math.max(20, far(...now)) / Math.max(20, far(...was)), turn: Math.atan2(Math.sin(a), Math.cos(a)), from: mid(was), to: mid(now) }; }
/** The speed in css pixels per ms at the end of a drag, from its last places { x, y, t }. A finger that rested gives none. */
export function speed(path, t, most = 3) { const p = path.filter(q => t - q.t < 90); if (p.length < 2) return [0, 0]; const a = p[0], b = p.at(-1), ms = b.t - a.t; if (ms < 8 || t - b.t > 50) return [0, 0]; const v = [(b.x - a.x) / ms, (b.y - a.y) / ms], k = Math.min(1, most / (Math.hypot(...v) || 1)); return v.map(n => n * k); }
/** Listen to the fingers. eng: the engine; still: no motion after the fingers have gone. */
export function touch(eng, canvas, still) {
  const on = new Map(); let was = null, start = null, mode = null, spun = 0, path = [], asked = 0, slide = 0, moved = false;
  const places = () => [...on.values()].map(p => ({ ...p })), rest = () => { was = start = places(); mode = null; spun = 0; path = []; }, tell = type => eng.ctl.dispatchEvent({ type });
  const drag = (dx, dy) => { if (eng.globe) { const k = 1 / eng.scale(); eng.tilt(-dx * k, -dy * k); } else eng.carry(-dx, -dy); };
  const work = () => { // once for each picture: both fingers have moved by then
    asked = 0; const now = places(); if (!was || now.length !== was.length) return;
    if (now.length === 1) { if (!moved && far(start[0], now[0]) <= 5) return; drag(now[0].x - was[0].x, now[0].y - was[0].y); }
    else if (now.length === 2) {
      if (!mode) { mode = want(start, now); if (mode === 'tilt' && (eng.globe || eng.flat)) mode = 'move'; if (!mode) return; }
      const c = change(was, now); if (mode === 'tilt') eng.pinch(1, 0, mid(start), mid(start), (c.from.y - c.to.y) * .006); else if (eng.globe) { eng.closer(c.f, c.from.x, c.from.y); drag(c.to.x - c.from.x, c.to.y - c.from.y); }
      else { const all = spun + c.turn, turn = Math.sign(all) * Math.max(0, Math.abs(all) - TWIST) - Math.sign(spun) * Math.max(0, Math.abs(spun) - TWIST); spun = all; eng.pinch(c.f, turn, c.from, c.to); }
    }
    moved = true; was = now;
  }, ask = () => { asked ||= requestAnimationFrame(work); };
  const spot = e => { const r = canvas.getBoundingClientRect(), k = eng.w / r.width; return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k }; };
  const fling = ([x, y]) => { let last = performance.now(); tell('start'); const step = t => { const ms = Math.min(50, Math.max(0, t - last)), k = Math.exp(-ms / 220); last = t; drag(x * ms, y * ms); x *= k; y *= k; if (Math.hypot(x, y) > .02 && !eng.anim) slide = requestAnimationFrame(step); else { slide = 0; tell('end'); } }; slide = requestAnimationFrame(step); };
  canvas.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; if (slide) { cancelAnimationFrame(slide); slide = 0; } if (!on.size) { moved = false; eng.fingers = 0; tell('start'); } on.set(e.pointerId, spot(e)); eng.fingers = Math.max(eng.fingers, on.size); eng.held = true; rest(); });
  canvas.addEventListener('pointermove', e => { if (!on.has(e.pointerId)) return; const p = spot(e); on.set(e.pointerId, p); if (start?.some((s, i) => far(s, places()[i]) > 5)) eng.hand = true; /* before the text folds */ if (path.push({ ...p, t: e.timeStamp }) > 12) path.shift(); ask(); });
  const up = e => { if (!on.has(e.pointerId)) return; if (asked) { cancelAnimationFrame(asked); work(); } const one = on.size === 1 && eng.fingers === 1 && moved && e.type === 'pointerup' ? speed(path, e.timeStamp) : [0, 0]; on.delete(e.pointerId); eng.held = on.size > 0; if (!on.size) eng.touch(); rest(); if (!still && Math.hypot(...one) > .15) requestAnimationFrame(() => { if (!on.size) fling(one); }); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
}
