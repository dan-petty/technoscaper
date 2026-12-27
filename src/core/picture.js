// The present drawing as a PNG file: the canvas, the labels and names on it, the title, and a strip below with the address and the credits of the data.
// The browser does not let a page save its own SVG text with web fonts, so this file draws the words again, at the places that the page found for them.
/** Break words into lines that are at most so wide. measure: text => width. */
export function lines(text, wide, measure) { const out = []; let row = ''; for (const w of text.split(/[ \n\t]+/).filter(Boolean)) { const more = row ? `${row} ${w}` : w; if (row && measure(more) > wide) { out.push(row); row = w; } else row = more; } if (row) out.push(row); return out; }
/** A file name from the address of the page: "#assembly-manual-rack-ups" gives technoscaper-assembly-manual-rack-ups.png. */
export const fileName = hash => `${['technoscaper', ...decodeURIComponent(hash).toLowerCase().split(/[^a-z0-9]+/)].filter(Boolean).join('-').slice(0, 90)}.png`;
const FREE = /^(public domain|cc0|mit\b|epl|facts|no open licence)/i;
/** The credits that a copy of the picture must carry: data under a license that asks for one. The page has the full list. A sentence that comes again stands once. */
export const owed = list => { const said = new Set(); return (list || []).filter(c => c.licence && (!FREE.test(c.licence) || /credit/.test(c.licence))).map(c => { const t = c.text.replace(/\.$/, '').split(/(?<=\w{3,}\)?\.) (?=[A-Z])/).filter(s => { const k = s.replace(/\.$/, ''), is = said.has(k); said.add(k); return !is; }).join(' ').replace(/\.$/, ''); return t && `${t} (${c.licence})`; }).filter(Boolean); };

const seen = e => e.checkVisibility?.({ visibilityProperty: true }) ?? !!e.getClientRects().length, none = c => !c || c === 'none' || c === 'transparent' || /, 0\)$/.test(c);
function font(ctx, s) { ctx.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const w = parseFloat(s.fontStretch); if ('fontStretch' in ctx) ctx.fontStretch = w < 81 ? 'condensed' : w < 94 ? 'semi-condensed' : 'normal'; if ('letterSpacing' in ctx) ctx.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing; }
/** Labels and names: the shapes that callouts.js makes, and no others. */
function labels(ctx, svg) {
  if (svg.style.display === 'none') return; ctx.lineJoin = 'round';
  for (const e of svg.querySelectorAll('polyline, circle, text')) {
    if (!seen(e) || e.closest('[style*="display: none"]') /* Chrome says that the inside of a hidden group is visible */) continue; const s = getComputedStyle(e); ctx.save(); ctx.globalAlpha = +s.opacity;
    const paint = (stroke, fill, how) => { if (!none(how.stroke) && parseFloat(how.strokeWidth)) { ctx.strokeStyle = how.stroke; ctx.lineWidth = parseFloat(how.strokeWidth); stroke(); } if (!none(how.fill)) { ctx.fillStyle = how.fill; fill(); } };
    if (e.tagName === 'text') {
      const m = e.transform.baseVal.consolidate()?.matrix; if (m) ctx.transform(m.a, m.b, m.c, m.d, m.e, m.f); let at = 0;
      for (const n of e.childNodes) { const own = n.nodeType === 1 ? n : e, count = n.nodeType === 1 ? n.getNumberOfChars() : n.data.length, text = n.textContent, start = at; at += count; if (!count || (n.nodeType === 1 && !seen(n))) continue; const how = getComputedStyle(own), p = e.getStartPositionOfChar(start), w = e.getSubStringLength(start, count); font(ctx, how); paint(() => ctx.strokeText(text, p.x, p.y, w + 1), () => ctx.fillText(text, p.x, p.y, w + 1), how); }
    } else { ctx.beginPath(); if (e.tagName === 'circle') ctx.arc(e.cx.baseVal.value, e.cy.baseVal.value, e.r.baseVal.value, 0, 2 * Math.PI); else for (const p of e.points) ctx.lineTo(p.x, p.y); if (!none(s.fill)) { ctx.fillStyle = s.fill; ctx.fill(); } if (!none(s.stroke)) { ctx.strokeStyle = s.stroke; ctx.lineWidth = parseFloat(s.strokeWidth); ctx.stroke(); } }
    ctx.restore();
  }
}
/** Text of the page that lies on the drawing, line by line, with its background. box: the place of the stage in the window. */
function words(ctx, from, box) {
  if (!seen(from)) return;
  ctx.save(); for (const e of [from, ...from.querySelectorAll('*')]) { const s = getComputedStyle(e); if (seen(e) && !none(s.backgroundColor)) for (const r of e.getClientRects()) { ctx.fillStyle = s.backgroundColor; ctx.fillRect(r.x - box.x, r.y - box.y, r.width, r.height); } }
  const walk = document.createTreeWalker(from, NodeFilter.SHOW_TEXT), range = document.createRange();
  while (walk.nextNode()) {
    const n = walk.currentNode, s = getComputedStyle(n.parentElement); if (!seen(n.parentElement)) continue; const rows = [];
    for (const m of n.data.matchAll(/\S+/g)) { range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length); const r = range.getClientRects()[0]; if (!r) continue; const row = rows.at(-1); if (row && Math.abs(row.y - r.y) < 3) row.text += ` ${m[0]}`; else rows.push({ x: r.x, y: r.y, h: r.height, text: m[0] }); }
    font(ctx, s); ctx.fillStyle = s.color; for (const r of rows) { const t = ctx.measureText(r.text), a = t.fontBoundingBoxAscent, d = t.fontBoundingBoxDescent; ctx.fillText(r.text, r.x - box.x, r.y - box.y + (r.h - a - d) / 2 + a); }
  }
  ctx.restore();
}
/** The size of the words in the strip below the drawing. On a phone the picture is narrow, so they are 20% smaller there. */
export const foot = width => (width <= 620 ? .8 : 1);
/** Returns a canvas. right, bottom: what a panel covers. draw: (scale, use) draws the page once at so many pixels for each css pixel and calls use(canvas). title, link, key, credits: for the strip below. key: the names of the numbers, when the page has no room for them on the drawing. */
export function picture({ stage, svg, head, right, bottom, draw, css, title, link, key, credits }) {
  const box = stage.getBoundingClientRect(), W = Math.round(stage.clientWidth - right), H = Math.round(stage.clientHeight - bottom), K = 2, f = foot(W), pad = 20, wide = W - 2 * pad, c = document.createElement('canvas'), ctx = c.getContext('2d'), big = `600 ${15 * f}px ${css.font}`, small = `400 ${11 * f}px ${css.font}`;
  ctx.font = small; const names = lines(key.map(([n, t]) => `${n}\u00a0${t.replace(/\s+/g, '\u00a0')}\u2003`).join(' '), wide, t => ctx.measureText(t).width * 13 / 11), rows = lines(credits.length ? `Data: ${credits.join('. ')}.` : '', wide, t => ctx.measureText(t).width), strip = Math.ceil(f * (48 + names.length * 18 + (names.length ? 8 : 0) + rows.length * 15 + (rows.length ? 10 : 0) + (f < 1 ? 18 : 0)));
  c.width = W * K; c.height = (H + strip) * K; ctx.scale(K, K); ctx.fillStyle = css.paper; ctx.fillRect(0, 0, W, H + strip);
  draw(K, from => { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(from, 0, 0, stage.clientWidth, stage.clientHeight); labels(ctx, svg); for (const e of head.children) if (!/^(key|tour)$/.test(e.id)) words(ctx, e, box); ctx.restore(); });
  ctx.fillStyle = css.soft; ctx.fillRect(0, H, W, 1); ctx.fillStyle = css.ink; ctx.font = big; ctx.fillText(title, pad, H + 29 * f, wide); ctx.font = `400 ${13 * f}px ${css.font}`; ctx.fillStyle = css.soft; let y = H + 29 * f; if (f < 1) { y += 19 * f; ctx.fillText(link, pad, y, wide); } else { ctx.textAlign = 'right'; ctx.fillText(link, W - pad, y, wide / 2); ctx.textAlign = 'left'; }
  ctx.fillStyle = css.ink; names.forEach((r, i) => ctx.fillText(r, pad, (y += f * (i ? 18 : 26)))); ctx.fillStyle = css.soft; ctx.font = small; rows.forEach((r, i) => ctx.fillText(r, pad, (y += f * (i ? 15 : 21)))); return c;
}
