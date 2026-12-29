// A list beside a drawing whose rows open one at a time. A row and its part of the drawing belong together: point at one and the
// other shows; click the part and its row opens.
/** items: [{ n, name, body: [elements], nodes: first => [objects], aim: () => [objects] that the view goes to, if not all of the nodes }]. n is the number of the part in the drawing and on its label. changed: called with the number of the open row, or null. lit: called with the number of the row that shows now. */
export function rowsOf({ eng, calls, panel, changed, lit }, items) {
  const show = (n, first) => { const i = items.find(x => x.n === n); eng.highlight(i ? i.nodes(first) : null); lit?.(i ? n : null); calls.mark(i ? calls.items.find(c => c.n === n) : null); for (const r of rows) r.classList.toggle('on', +r.dataset.n === n); };
  const now = () => { const r = rows.find(x => x.open); return r ? +r.dataset.n : null; }, row = n => rows.find(r => +r.dataset.n === n), into = r => { const a = r.getBoundingClientRect(), b = panel.getBoundingClientRect(); if (a.top < b.top || a.bottom > b.bottom) panel.scrollTop += a.top - b.top - Math.max(0, (b.height - a.height) / 2); };
  const rows = items.map(i => { const d = document.createElement('details'), s = document.createElement('summary'), b = document.createElement('b'), w = document.createElement('span'); d.name = 'parts'; d.dataset.n = b.textContent = i.n; w.textContent = i.name; s.append(b, w); d.append(s, ...i.body); d.ontoggle = () => { show(now()); if (d.open) { into(d); eng.wish = (i.aim || i.nodes)(); eng.touch(); } changed?.(now()); }; s.onpointerenter = () => show(i.n); s.onpointerleave = () => show(now()); return d; });
  const num = d => d?.n ?? d?.item?.n; /* a part, or its label */ return { rows, ways: {
    shown: () => { const r = row(now()); if (r) { show(now()); into(r); const i = items.find(x => x.n === now()); eng.wish = (i.aim || i.nodes)(); /* a page that opens at a row: what it set before is gone */ } },
    point: d => show(num(d) ?? now(), d?.node), // the pointer is on a part, or on nothing
    hint: d => (row(num(d)) && num(d) !== now() ? 'Click to open it in the list.' : null),
    choose: d => { const r = row(num(d)); if (!r || (r.open && d.enter)) return false; r.open = !r.open; return true; }, // the first click opens the row, the next one goes into the part
    click: () => { const r = row(now()); if (r) r.open = false; return !!r; },
  } };
}
