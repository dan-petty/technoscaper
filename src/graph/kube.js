// Kubernetes objects to the text of a diagram. It reads names, selectors and addresses. It never reads the values of a Secret, and no value of a setting gets into the text.
const YAML = 'https://cdn.jsdelivr.net/npm/js-yaml@5.7.0/dist/browser/js-yaml.esm.min.mjs', MOST = 120; // MOST: more boxes than this make a drawing that nobody can read
/** Does a text look like Kubernetes files, and not like Mermaid? */
export const isKube = text => /^\s*"?apiVersion"?\s*:/m.test(text) && /^\s*"?kind"?\s*:/m.test(text);
/** The objects of some files: [{ name, text }]. An error names the file and the line. */
export async function read(files) {
  const { loadAll } = await import(YAML).catch(() => { throw new Error('The YAML reader did not load. Check the connection.'); }), all = [];
  for (const { name, text } of files) {
    const where = name ? `${name}: ` : '';
    try { all.push(...loadAll(text)); } catch (e) { throw new Error(where + (/\{\{/.test(text) ? 'this is a Helm template. Make the finished files first, with: helm template' : `${e.mark ? `line ${e.mark.line + 1}: ` : ''}${e.reason || e.message}`)); }
  }
  return all;
}
const list = x => (Array.isArray(x) ? x : []), POD = { Deployment: '', ReplicaSet: '', Pod: '', Rollout: '', StatefulSet: 'StatefulSet ', DaemonSet: 'DaemonSet ', Job: 'Job ', CronJob: 'CronJob ' }, ROUTE = new Set(['HTTPRoute', 'GRPCRoute', 'TLSRoute', 'TCPRoute', 'UDPRoute']);
const clean = s => String(s ?? '').replace(/[^\p{L}\p{N} .,:/*_-]/gu, '').slice(0, 60), clip = s => (s.length > 30 ? `${s.slice(0, 29)}\u2026` : s);
/** docs: the objects. Returns { text: Mermaid, boxes, links, left: { kind: how many objects are not in the drawing } }. */
export function diagram(docs) {
  const objects = [], seen = new Set(), open = d => { if (!d || typeof d !== 'object') return; if (Array.isArray(d.items) && /List$/.test(d.kind || '')) return d.items.forEach(open); if (typeof d.kind !== 'string' || !d.apiVersion || !d.metadata?.name) return; const o = { kind: d.kind, name: String(d.metadata.name), ns: String(d.metadata.namespace || 'default'), labels: d.metadata.labels || {}, owned: list(d.metadata.ownerReferences).some(r => r?.controller), spec: d.spec || {}, data: d.kind === 'ConfigMap' ? d.data || {} : {} }, key = `${o.kind}/${o.ns}/${o.name}`; if (!seen.has(key)) { seen.add(key); objects.push(o); } }; docs.forEach(open);
  const of = (...k) => objects.filter(o => k.includes(o.kind)), one = (kind, ns, name) => objects.find(o => o.kind === kind && o.ns === ns && o.name === name), boxes = [], links = new Map(), used = new Set();
  const box = (o, label, tail, shape) => { const b = { id: `b${boxes.length + 1}_${tail}`, ns: o?.ns, label, shape }; boxes.push(b); if (o) { o.box = b; used.add(o); } return b; }, link = (a, b, text = '') => { if (!a || !b || a === b) return; const k = `${a.id} ${b.id}`, l = links.get(k); if (!l) links.set(k, { a, b, texts: new Set(text ? [text] : []) }); else if (text) l.texts.add(text); };
  // What runs. A Pod or a ReplicaSet with an owner is a copy of something else.
  const runs = objects.filter(o => o.kind in POD && !o.owned), podOf = o => (o.kind === 'Pod' ? { metadata: { labels: o.labels }, spec: o.spec } : o.kind === 'CronJob' ? o.spec.jobTemplate?.spec?.template : o.spec.template) || {};
  for (const o of objects) if (o.kind in POD && o.owned) used.add(o);
  for (const o of runs) { o.pod = podOf(o); const h = of('HorizontalPodAutoscaler').find(h => h.ns === o.ns && h.spec.scaleTargetRef?.kind === o.kind && h.spec.scaleTargetRef?.name === o.name), n = o.spec.replicas; if (h) used.add(h); box(o, `${POD[o.kind]}${o.name}`, 'pods', 'rect').more = h ? `${+h.spec.minReplicas || 1} to ${+h.spec.maxReplicas || '?'} copies` : Number.isInteger(n) && n !== 1 ? `${n} copies` : ''; }
  // A Service is the way to what it selects. It gets a box of its own only when it leads to several things, or to none in these files.
  const services = of('Service'); for (const s of services) { const want = Object.entries(s.spec.selector || {}); s.to = want.length ? runs.filter(o => o.ns === s.ns && want.every(([k, v]) => String(o.pod.metadata?.labels?.[k]) === String(v))) : []; used.add(s); if (s.to.length === 1) { s.box = s.to[0].box; continue; } const own = box(s, s.spec.type === 'ExternalName' ? `${s.name} external` : `${s.name} Service`, 'balancer', 'rect'); if (!s.to.length && s.spec.type !== 'ExternalName') own.more = want.length ? 'leads to nothing here' : 'no selector'; for (const o of s.to) link(own, o.box); }
  const way = (ns, name) => services.find(s => s.ns === ns && s.name === name) || null, lost = new Map(), target = (ns, name) => { const s = way(ns, name); if (s) return s.box; const k = `${ns}/${name}`; if (!lost.has(k)) { const b = box(null, `${name} Service`, 'balancer', 'rect'); b.ns = ns; b.more = 'not in these files'; lost.set(k, b); } return lost.get(k); };
  // The doors from outside.
  let outside = null; const visitors = () => (outside ??= box(null, 'Visitors', 'users', 'rect'));
  for (const g of of('Gateway')) link(visitors(), box(g, `${g.name} Gateway`, 'gateway', 'rect'));
  for (const i of of('Ingress')) { link(visitors(), box(i, `${i.name} Ingress`, 'gateway', 'rect')); const back = i.spec.defaultBackend?.service?.name; if (back) link(i.box, target(i.ns, back), 'all other'); for (const r of list(i.spec.rules)) for (const p of list(r?.http?.paths)) if (p?.backend?.service?.name) link(i.box, target(i.ns, p.backend.service.name), `${r.host || ''}${p.path && (p.path !== '/' || !r.host) ? p.path : ''}`); }
  for (const r of objects.filter(o => ROUTE.has(o.kind))) { used.add(r); const doors = list(r.spec.parentRefs).map(p => (!p?.kind || p.kind === 'Gateway' ? one('Gateway', String(p?.namespace || r.ns), String(p?.name)) : null)?.box).filter(Boolean); if (!doors.length) { const b = box(r, `${r.name} route`, 'router', 'rect'); link(visitors(), b); doors.push(b); }
    for (const u of list(r.spec.rules)) for (const b of list(u?.backendRefs)) if (b?.name && (b.kind || 'Service') === 'Service') { const paths = list(u.matches).map(m => m?.path?.value).filter(Boolean), host = list(r.spec.hostnames)[0] || ''; for (const d of doors) link(d, target(String(b.namespace || r.ns), String(b.name)), `${host}${paths[0] && (paths[0] !== '/' || !host) ? paths[0] : ''}`); } }
  for (const s of services) if (s.spec.type === 'LoadBalancer' || s.spec.type === 'NodePort') link(visitors(), s.box, list(s.spec.ports)[0]?.port ? `port ${list(s.spec.ports)[0].port}` : '');
  // What a program needs: the volumes that it mounts, and the services whose address stands in its settings.
  const disk = (o, name) => { const k = `${o.ns}/${name}`; let b = boxes.find(b => b.disk === k); if (!b) { b = box(one('PersistentVolumeClaim', o.ns, name) || null, `${name} volume`, 'volume', 'cyl'); b.ns = o.ns; b.disk = k; } link(o.box, b); };
  for (const o of runs) {
    const pod = o.pod.spec || {}, maps = [], say = [], map = name => { const m = name && one('ConfigMap', o.ns, String(name)); if (m) maps.push(m); return m; };
    for (const v of list(pod.volumes)) { if (v?.persistentVolumeClaim?.claimName) disk(o, String(v.persistentVolumeClaim.claimName)); map(v?.configMap?.name); for (const s of list(v?.projected?.sources)) map(s?.configMap?.name); } for (const v of list(o.spec.volumeClaimTemplates)) if (v?.metadata?.name) disk(o, `${v.metadata.name}-${o.name}`);
    for (const c of [...list(pod.initContainers), ...list(pod.containers)]) { say.push(...[...list(c?.command), ...list(c?.args)].map(t => ['', t])); for (const e of list(c?.env)) { if (e?.value != null) say.push([e.name, e.value]); const r = e?.valueFrom?.configMapKeyRef, m = r && one('ConfigMap', o.ns, String(r.name)); if (m) say.push([e.name, m.data[r.key]]); } for (const e of list(c?.envFrom)) map(e?.configMapRef?.name); }
    for (const m of maps) say.push(...Object.entries(m.data)); for (const s of services) if (s.box !== o.box && say.some(([k, t]) => names(k, String(t ?? ''), s, o.ns))) link(o.box, s.box);
  }
  if (!boxes.length) throw new Error('No Deployment, StatefulSet, Service or other object that this can draw was in the files.'); if (boxes.length > MOST) throw new Error(`This makes ${boxes.length} boxes. More than ${MOST} are too many to read: choose the files of one namespace.`);
  const left = {}; for (const o of objects) if (!used.has(o)) left[o.kind] = (left[o.kind] || 0) + 1;
  const show = b => `${b.id}${b.shape === 'cyl' ? '[(' : '['}"${clean(b.label)}${b.more ? `<br>${clean(b.more)}` : ''}"${b.shape === 'cyl' ? ')]' : ']'}`, spaces = [...new Set(boxes.map(b => b.ns).filter(Boolean))], lines = ['flowchart LR'];
  for (const b of boxes) if (!b.ns) lines.push(`  ${show(b)}`); spaces.forEach((ns, i) => { const plain = spaces.length === 1 && ns === 'default'; if (!plain) lines.push(`  subgraph ns${i + 1} ["${clean(ns)}"]`); for (const b of boxes) if (b.ns === ns) lines.push(`${plain ? '  ' : '    '}${show(b)}`); if (!plain) lines.push('  end'); });
  for (const { a, b, texts } of links.values()) { const [t, ...more] = [...texts].map(clean).filter(Boolean); lines.push(`  ${a.id} -->${t ? `|"${clip(t)}${more.length ? `, and ${more.length} more` : ''}"|` : ''} ${b.id}`); }
  return { text: `${lines.join('\n')}\n`, boxes: boxes.length, links: links.size, left };
}
/** Does a setting name a service? cart.shop.svc and cart.shop do. The short name counts only in an address (cart:80, http://cart, user@cart) or in a setting whose own name says that it is one (CART_HOST), and only in the same namespace. */
function names(key, text, s, ns) {
  const n = s.name.replace(/[^a-z0-9-]/gi, ''), m = s.ns.replace(/[^a-z0-9-]/gi, ''); if (!n) return false; const start = '(?<![a-z0-9.-])', end = '(?![a-z0-9-])'; if (new RegExp(`${start}(?:[a-z0-9-]+\\.)?${n}\\.${m}${end}`, 'i').test(text)) return true; if (s.ns !== ns) return false;
  return new RegExp(`(?:://|@)${n}(?![a-z0-9.-])|${start}(?:[a-z0-9-]+\\.)?${n}:\\d`, 'i').test(text) || (/(HOST|HOSTS|HOSTNAME|URL|URI|ADDR|ADDRESS|SERVER|SERVERS|ENDPOINT|SERVICE|UPSTREAM|BROKER|BROKERS)$/i.test(key) && new RegExp(`^(?:[a-z0-9-]+\\.)?${n}$`, 'i').test(text.trim()));
}
