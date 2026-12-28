import test from 'node:test'; import assert from 'node:assert/strict'; import { diagram, isKube } from './kube.js';
const o = (kind, name, spec, more = {}) => ({ apiVersion: 'v1', kind, metadata: { name, namespace: more.ns || 'shop', labels: more.labels }, spec, ...more.top }), run = (name, { env, volumes, kind = 'Deployment', ns, args, envFrom, ...spec } = {}) => o(kind, name, { ...spec, template: { metadata: { labels: { app: name } }, spec: { volumes, containers: [{ name, env, args, envFrom }] } } }, { ns }), svc = (name, app = name, spec = {}, ns) => o('Service', name, { selector: { app }, ports: [{ port: 80 }], ...spec }, { ns });
/** The drawing as 'a > b: text', by the first line of the names. */
const ways = docs => { const { text } = diagram(docs), name = Object.fromEntries([...text.matchAll(/(b\d+_\w+)\[\(?"([^"<]*)/g)].map(m => [m[1], m[2]])); return [...text.matchAll(/(b\d+_\w+) -->(?:\|"([^"]*)"\|)? (b\d+_\w+)/g)].map(m => `${name[m[1]]} > ${name[m[3]]}${m[2] ? `: ${m[2]}` : ''}`); };
test('it knows Kubernetes files from Mermaid', () => { assert.ok(isKube('apiVersion: v1\nkind: Service')); assert.ok(isKube('{\n "apiVersion": "v1",\n "kind": "List"}')); assert.ok(!isKube('flowchart LR\n a[kind: x] --> b')); });
test('an Ingress leads through the Service to what runs', () => {
  assert.deepEqual(ways([run('web', { replicas: 3 }), svc('web'), o('Ingress', 'front', { rules: [{ host: 'shop.example.com', http: { paths: [{ path: '/', backend: { service: { name: 'web' } } }] } }] })]), ['Visitors > front Ingress', 'front Ingress > web: shop.example.com']);
  assert.match(diagram([run('web', { replicas: 3 })]).text, /"web<br>3 copies"/);
});
test('a Gateway, its route and a load balancer are doors too', () => {
  assert.deepEqual(ways([run('api'), svc('api'), o('Gateway', 'edge', {}, { ns: 'infra' }), o('HTTPRoute', 'r', { hostnames: ['a.example.com'], parentRefs: [{ name: 'edge', namespace: 'infra' }], rules: [{ matches: [{ path: { value: '/v1' } }], backendRefs: [{ name: 'api', port: 80 }] }] })]), ['Visitors > edge Gateway', 'edge Gateway > api: a.example.com/v1']);
  assert.deepEqual(ways([run('mail'), svc('mail', 'mail', { type: 'LoadBalancer' })]), ['Visitors > mail: port 80']);
});
test('an address in the settings is a connection, a word is not', () => {
  const cart = [run('cart'), svc('cart')], to = (env, more = {}) => ways([run('web', { env, ...more }), ...cart]).length; assert.equal(to([{ name: 'X', value: 'http://cart/api' }]), 1); assert.equal(to([{ name: 'X', value: 'cart:8080' }]), 1); assert.equal(to([{ name: 'CART_HOST', value: 'cart' }]), 1); assert.equal(to([{ name: 'X', value: 'cart.shop.svc.cluster.local' }]), 1); assert.equal(to(undefined, { args: ['--cart=cart.shop:80'] }), 1);
  assert.equal(to([{ name: 'MODE', value: 'cart' }]), 0); assert.equal(to([{ name: 'X', value: 'http://my-cart/' }]), 0); assert.equal(to([{ name: 'X', value: 'http://cart.example.com' }]), 0); assert.equal(to([{ name: 'X', value: 'http://cart' }], { ns: 'other' }), 0); assert.equal(to([{ name: 'X', value: 'http://cart.shop' }], { ns: 'other' }), 1);
});
test('it reads a ConfigMap, but never a value of a Secret', () => {
  const cart = [run('cart'), svc('cart')], map = o('ConfigMap', 'c', undefined, { top: { data: { URL: 'http://cart:80' } } }), secret = o('Secret', 's', undefined, { top: { stringData: { URL: 'http://cart:80', p: 'hunter2' } } });
  assert.deepEqual(ways([run('web', { envFrom: [{ configMapRef: { name: 'c' } }] }), map, ...cart]), ['web > cart']); const d = diagram([run('web', { envFrom: [{ secretRef: { name: 's' } }], env: [{ name: 'PASSWORD', value: 'letmein' }] }), secret, ...cart]); assert.equal(d.links, 0); assert.ok(!/hunter2|letmein/.test(d.text)); assert.deepEqual(d.left, { Secret: 1 });
});
test('volumes, autoscaling, copies with an owner and lists', () => {
  const db = run('db', { kind: 'StatefulSet', volumeClaimTemplates: [{ metadata: { name: 'data' } }] }), hpa = o('HorizontalPodAutoscaler', 'h', { minReplicas: 2, maxReplicas: 9, scaleTargetRef: { kind: 'Deployment', name: 'web' } }), copy = { ...o('Pod', 'web-1', {}), metadata: { name: 'web-1', namespace: 'shop', ownerReferences: [{ controller: true }] } };
  const all = [{ apiVersion: 'v1', kind: 'List', items: [db, hpa, copy, run('web')] }]; assert.deepEqual(ways(all), ['StatefulSet db > data-db volume']); const d = diagram(all); assert.equal(d.boxes, 3); assert.match(d.text, /2 to 9 copies/); assert.deepEqual(d.left, {});
});
test('a Service that leads to nothing, to several things, or is missing gets a box', () => {
  assert.match(diagram([svc('a')]).text, /a Service<br>leads to nothing here/); assert.deepEqual(ways([run('x'), run('y'), { ...svc('both'), spec: { selector: {}, ports: [] } }]), []); const same = n => { const r = run(n); r.spec.template.metadata.labels = { app: 'one' }; return r; }; assert.deepEqual(ways([same('x'), same('y'), svc('both', 'one')]), ['both Service > x', 'both Service > y']);
  assert.match(diagram([o('Ingress', 'i', { defaultBackend: { service: { name: 'gone' } } })]).text, /gone Service<br>not in these files/);
});
test('a strange name cannot break the text, and too much is an error', () => {
  const d = diagram([run('a"]; click b1 "javascript:x"')]); assert.equal(d.text.match(/"/g).length, 4); assert.throws(() => diagram([null, 3, { kind: 'ConfigMap' }]), /No Deployment/); assert.throws(() => diagram(Array.from({ length: 130 }, (_, i) => run(`w${i}`))), /130 boxes/);
});
