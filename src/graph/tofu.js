// What OpenTofu or Terraform manages, to the text of a diagram: the output of `tofu graph`, or a state file. It reads names, types and dependencies. It never reads a value: a state holds passwords in plain text.
const MOST = 120, REAL = /^((?:module\.[\w-]+\.)*)(data\.)?([a-z][\w-]*)\.([\w-]+)$/i, NOT = new Set(['var', 'local', 'output', 'module', 'provider', 'path', 'check', 'each', 'count', 'data']);
const isDot = text => /^\s*(?:strict\s+)?digraph\b/m.test(text.slice(0, 2000)), json = text => { try { return JSON.parse(text); } catch { return null; } };
/** Does a text come from OpenTofu or Terraform? */
export const isTofu = text => isDot(text) || (/^\s*\{/.test(text) && /"(terraform_version|format_version)"\s*:/.test(text));
/** An address without the keys of its copies: module.zone["a"].x.y[0] is module.zone.x.y. */
const bare = s => s.replace(/\[(?:"(?:[^"\\]|\\.)*"|\d+)\]/g, ''), split = name => { const m = REAL.exec(name); return m && !NOT.has(m[3]) ? { modules: [...m[1].matchAll(/module\.([\w-]+)\./g)].map(x => x[1]), data: !!m[2], type: m[3], name: m[4] } : null; };
/** The graph as links between names. A node that is no resource, such as a variable, stays in it as a step on the way. */
function dot(text) {
  const next = new Map(), at = n => next.get(n) || next.set(n, new Set()).get(n), read = s => { const n = s.replace(/\\(.)/g, '$1').replace(/^\[root\] /, ''), short = bare(n.replace(/ \([^()]*\)$/, '')); return split(short) ? short : n; }; // all steps of one resource are the resource
  for (const line of text.split('\n')) { const m = /^\s*"((?:[^"\\]|\\.)*)"(?:\s*->\s*"((?:[^"\\]|\\.)*)")?/.exec(line); if (!m) continue; const a = read(m[1]); if (/^provider\[|^root$/.test(a)) continue; at(a); if (m[2] != null) { const b = read(m[2]); if (!/^provider\[|^root$/.test(b) && a !== b) { at(b); at(a).add(b); } } }
  return { next, copies: new Map() };
}
/** A state file, or the output of `tofu show -json`. */
function state(file) {
  const next = new Map(), copies = new Map(), put = (name, deps) => { name = bare(name); copies.set(name, (copies.get(name) || 0) + 1); const s = next.get(name) || next.set(name, new Set()).get(name); for (const d of deps || []) if (bare(String(d)) !== name) s.add(bare(String(d))); };
  if (file.version && Array.isArray(file.resources)) for (const r of file.resources) for (const i of r.instances || []) put(`${r.module ? `${r.module}.` : ''}${r.mode === 'data' ? 'data.' : ''}${r.type}.${r.name}`, i.dependencies);
  else { const walk = m => { for (const r of m?.resources || []) put(r.address, r.depends_on); for (const c of m?.child_modules || []) walk(c); }; walk(file.values?.root_module); }
  return { next, copies };
}
/** Leave out each link that a longer way makes needless: a -> c, when a -> b -> c is there. */
function reduce(next) {
  const all = new Map(), busy = new Set(); let round = false; const reach = a => { if (all.has(a)) return all.get(a); if (busy.has(a)) { round = true; return new Set(); } busy.add(a); const s = new Set(); for (const b of next.get(a) || []) { s.add(b); for (const c of reach(b)) s.add(c); } busy.delete(a); all.set(a, s); return s; };
  for (const a of next.keys()) reach(a); if (round) return next; return new Map([...next].map(([a, to]) => [a, new Set([...to].filter(b => ![...to].some(c => c !== b && all.get(c)?.has(b))))]));
}
/** The type in words, without the provider: aws_db_instance is a database instance. */
const words = type => { const all = type.split('_'), own = all.length > 1 && type !== 'terraform_data' ? all.slice(1) : all; if (/_record(_set)?$/.test(type) && /route53|dns|cloudflare/.test(type)) return 'record in DNS'; return own.map(w => ({ lb: 'load balancer', alb: 'load balancer', nlb: 'load balancer', db: 'database' }[w] || w)).join(' '); };
/** The model of a type whose name says nothing to choose.js: it goes into the id of the box. */
const LOOKS = [[/vpc|network$|vnet/, 'hub'], [/subnet/, 'switch'], [/(iam|role|user|service_account|membership)/, 'badge'], [/security_group|firewall/, 'firewall'], [/zone$/, 'dns'], [/cluster/, 'cluster'], [/instance|machine|droplet|server/, 'server'], [/ecs|service$|deployment|helm|app/, 'pods']], look = b => (b.module ? 'cluster' : LOOKS.find(([r]) => r.test(b.type))?.[1] || 'x');
/** files: [{ name, text }]. Returns { text: Mermaid, boxes, links, left: { kind: how many are not in the drawing }, folded: modules are one box each }. */
export function diagram(files) {
  const next = new Map(), copies = new Map(); for (const { name, text } of files) { const where = name ? `${name}: ` : '', file = isDot(text) ? null : json(text); if (!isDot(text) && !file) throw new Error(`${where}this is not complete JSON.`); if (file?.planned_values || file?.resource_changes) throw new Error(`${where}this is a plan. Use the output of: tofu graph`); const g = file ? state(file) : dot(text); for (const [a, to] of g.next) { const s = next.get(a) || next.set(a, new Set()).get(a); for (const b of to) s.add(b); } for (const [k, n] of g.copies) copies.set(k, (copies.get(k) || 0) + n); }
  const real = new Map([...next.keys()].map(n => [n, split(n)]).filter(([, r]) => r && !r.data)), data = [...next.keys()].filter(n => split(n)?.data).length;
  if (!real.size) throw new Error('No resource was in the file. In the folder of your configuration, run: tofu init, and then: tofu graph');
  // From resource to resource, over variables, outputs, data sources and the ends of modules.
  const direct = new Map([...real.keys()].map(a => { const found = new Set(), seen = new Set([a]), todo = [...next.get(a)]; while (todo.length) { const b = todo.pop(); if (seen.has(b)) continue; seen.add(b); if (real.has(b)) found.add(b); else todo.push(...(next.get(b) || [])); } return [a, found]; }));
  let ways = reduce(direct), boxes = new Map([...real].map(([k, r]) => [k, { ...r, n: copies.get(k) || 1 }])), folded = false;
  if (boxes.size > MOST) { // too many to read: each module of the first level becomes one box
    folded = true; const home = k => (real.get(k).modules.length ? `module.${real.get(k).modules[0]}` : k), sums = new Map(); boxes = new Map(); for (const [k, r] of real) { const h = home(k); if (h === k) boxes.set(k, { ...r, n: copies.get(k) || 1 }); else { boxes.set(h, { modules: [], module: r.modules[0], n: (boxes.get(h)?.n || 0) + 1 }); } }
    for (const [a, to] of ways) for (const b of to) { const x = home(a), y = home(b); if (!sums.has(x)) sums.set(x, new Set()); if (x !== y) sums.get(x).add(y); } ways = reduce(sums); if (boxes.size > MOST) throw new Error(`This makes ${boxes.size} boxes, also with one box for each module. More than ${MOST} are too many to read.`);
  }
  const id = new Map([...boxes.keys()].map((k, i) => [k, `r${i + 1}_${look(boxes.get(k))}`])), lines = ['flowchart LR'], show = ([k, b]) => { return `${id.get(k)}["${b.module ? `${b.module} module<br>${b.n} resource${b.n === 1 ? '' : 's'}` : `${b.name}<br>${words(b.type)}${b.n > 1 ? `, ${b.n} copies` : ''}`}"]`; };
  let groups = 0; const put = (path, pad) => { for (const e of boxes) if (e[1].modules.join('/') === path.join('/')) lines.push(pad + show(e)); for (const m of new Set([...boxes.values()].filter(b => b.modules.length > path.length && path.every((p, i) => b.modules[i] === p)).map(b => b.modules[path.length]))) { lines.push(`${pad}subgraph g${++groups} ["${m}"]`); put([...path, m], `${pad}  `); lines.push(`${pad}end`); } }; put([], '  ');
  let links = 0; for (const [a, to] of ways) for (const b of to) { links++; lines.push(`  ${id.get(a)} --> ${id.get(b)}`); }
  return { text: `${lines.join('\n')}\n`, boxes: boxes.size, links, left: data ? { [data === 1 ? 'data source' : 'data sources']: data } : {}, folded };
}
