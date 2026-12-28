// Finds the best way to draw each reference diagram and writes it into its file as "plan": node tools/plans.mjs [id ...]
// Without names it does the diagrams that have no plan, or a plan for another text. With "all" it does every diagram.
// It tries each piece of the longest way as the main flow, along both axes of the floor, with the other parts behind it or in front of it. This takes up to a minute for one diagram, so a page only draws the way that is in the file.
// It gets the layout program and the letters from the same addresses as the page, and keeps them in a new folder that it deletes at the end.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { registerHooks } from 'node:module'; import { fork } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { graph, stamp } from '../src/graph/check.mjs';
const me = fileURLToPath(import.meta.url), root = path.join(path.dirname(me), '..', 'data', 'diagrams'), file = id => path.join(root, `${id}.json`), read = id => JSON.parse(fs.readFileSync(file(id), 'utf8'));

async function work(ids, dir) {
  registerHooks({ resolve: (s, c, next) => (s.startsWith('https://') ? { url: pathToFileURL(path.join(dir, name(s))).href, shortCircuit: true } : next(s, c)) });
  const { layout } = await import('../src/graph/layout.js'), { sizes } = await import('../src/graph/letters.js');
  for (const id of ids) {
    const ref = read(id), before = fs.readFileSync(file(id), 'utf8'), { plan, w, d } = await layout(graph(ref.text), sizes(ref), true), line = ` "plan": ${JSON.stringify({ ...plan, of: stamp(ref.text) })},`;
    const after = /^ "plan": .*$/m.test(before) ? before.replace(/^ "plan": .*$/m, () => line) : before.replace(/^ "draw": /m, () => `${line}\n "draw": `); if (!after.includes(line)) throw new Error(`${id}: no place for the plan`); JSON.parse(after); fs.writeFileSync(file(id), after); console.log(`${id}: ${w.toFixed(1)} x ${d.toFixed(1)}, ${JSON.stringify(plan)}`);
  }
}
const FILES = ['src/graph/layout.js', 'src/graph/letters.js'], name = url => (url.includes('elkjs') ? 'elk.mjs' : url.split('/').pop().replace(/\.js$/, '.mjs'));
async function main(names) {
  const ids = [...read('index').diagrams.map(d => d.id), ...read('../oncall/index').cases.map(c => `../oncall/${c.id}`)] /* also the drawings of the on-call game */, todo = names[0] === 'all' ? ids : names.length ? names : ids.filter(id => { const { plan, text } = read(id); return plan?.of !== stamp(text); }); if (!todo.length) return console.log('All plans are up to date.');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'plans-'));
  try {
    for (const url of FILES.flatMap(f => [...fs.readFileSync(path.join(root, '..', '..', f), 'utf8').matchAll(/from '(https:[^']+)'/g)].map(m => m[1]))) { const r = await fetch(url.replace(/\/\+esm$/, '')); if (!r.ok) throw new Error(`${url}: ${r.status}`); const elk = name(url) === 'elk.mjs'; fs.writeFileSync(path.join(dir, elk ? 'elk.cjs' : name(url)), await r.text()); if (elk) fs.writeFileSync(path.join(dir, 'elk.mjs'), "import { createRequire } from 'node:module'; const E = createRequire(import.meta.url)('./elk.cjs'); export default E.default || E;\n"); }
    const some = Math.min(todo.length, Math.max(1, Math.min(6, os.cpus().length >> 1))), next = [...todo]; let bad = 0;
    await Promise.all(Array.from({ length: some }, async () => { for (let id; (id = next.shift());) await new Promise(done => fork(me, ['--work', dir, id], { execArgv: ['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON'] }).on('exit', code => { bad += code ? 1 : 0; done(); })); })); if (bad) { console.error(`${bad} diagrams have no new plan.`); process.exitCode = 1; }
  } finally { fs.rmSync(dir, { recursive: true }); }
}
if (process.argv[2] === '--work') await work(process.argv.slice(4), process.argv[3]); else await main(process.argv.slice(2));
