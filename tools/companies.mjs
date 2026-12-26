// Writes two files from the company files: node tools/companies.mjs
//   data/companies/measures.json  one table for each figure, so that the page can compare the companies without reading all files
//   data/companies/partners.json  who works with whom, and the companies outside the index that at least five of them name
// A figure with the basis "ours" is our estimate: it has a range, the way to it (how) and the calculation (sum), which a test repeats.
// The figures of the first seven companies stand in measures.json itself; all others come from the key "figures" of their files.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data', 'companies'), read = f => JSON.parse(fs.readFileSync(path.join(dir, `${f}.json`), 'utf8'));
export function tables(index, M, company) {
  const ids = index.companies.map(c => c.id), refs = [...M.refs], cite = r => { let i = refs.findIndex(x => x.url === r.url); if (i < 0) i = refs.push({ title: r.title, publisher: r.publisher, url: r.url, kind: r.kind, date: r.date }) - 1; return i; };
  const measures = M.measures.map(m => ({ ...m, values: { ...m.values } }));
  for (const id of ids) { const d = company(id); for (const m of measures) { const f = d.figures?.[m.id]; if (f && f.value != null) { if (f.unit !== m.unit) throw new Error(`${id} ${m.id}: ${f.unit} is not ${m.unit}`); m.values[id] = { value: f.value, period: f.period, basis: f.basis, ref: cite(d.refs[f.ref]), note: f.note ?? null, ...(f.basis === 'ours' && { low: f.low, high: f.high, covers: f.covers, how: f.how, refs: f.refs.map(r => cite(d.refs[r])) }) }; } else m.values[id] ??= null; } }
  // One line for each pair and kind. "A supplies B" and "B buys from A" say the same, so only the first stays.
  const links = [], seen = new Set(), out = new Map();
  for (const id of ids) for (const p of company(id).partners) {
    const [from, to, kind] = p.kind === 'supplies' ? [p.to, id, 'buys'] : [id, p.to, p.kind]; // always from the side that needs the other
    if (!ids.includes(p.to)) { if (!out.has(p.to)) out.set(p.to, []); out.get(p.to).push({ from, to, kind }); continue; }
    const key = kind === 'builds-with' ? [from, to].sort().join() + kind : [from, to, 'needs'].join(); if (seen.has(key)) continue; seen.add(key); links.push({ from, to, kind, what: p.what, asOf: p.asOf });
  }
  return { measures: { ...M, measures, refs }, partners: { asOf: M.asOf, links, outside: [...out].map(([name, links]) => ({ name, with: [...new Set(links.map(l => (l.from === name ? l.to : l.from)))], links })).filter(o => o.with.length > 4).sort((a, b) => b.with.length - a.with.length) } };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const t = tables(read('index'), read('measures'), read); for (const [k, v] of Object.entries(t)) fs.writeFileSync(path.join(dir, `${k}.json`), JSON.stringify(v, null, 1) + '\n'); console.log(t.partners.links.length, 'links;', t.partners.outside.map(o => `${o.name} ${o.with.length}`).join(', ')); }
