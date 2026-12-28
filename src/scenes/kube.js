// "Your own system": the visitor opens files, and the diagram text takes their place. All of it happens in the browser.
import { diagram, isKube, read } from '../graph/kube.js';
import { diagram as resources, isTofu } from '../graph/tofu.js';
/** Is a text one of the files that this reads? */
export const isSystem = text => isTofu(text) || isKube(text);
const el = (t, text, o, ...kids) => { const e = Object.assign(document.createElement(t), text != null && { textContent: text }, o); e.append(...kids); return e; }, HUGE = 8e6;
export const COMMAND = 'kubectl get deploy,sts,ds,cronjob,svc,ingress,hpa,pvc,cm -o yaml > system.yaml';
/** use(text): show a diagram text. Returns { box, take(text): the same for text that someone pasted }. */
export function files(use) {
  const said = el('div'), input = el('input', null, { type: 'file', multiple: true, hidden: true, accept: '.yaml,.yml,.json,.dot,.gv,.tfstate,.txt,application/json,application/yaml', onchange: async () => { const all = [...input.files]; input.value = ''; if (!all.length) return; if (all.reduce((n, f) => n + f.size, 0) > HUGE) return fault('These files are too large: 8 MB is the most.'); await take(await Promise.all(all.map(async f => ({ name: f.name, text: await f.text() })))); } });
  const start = el('button', 'Your own system', { type: 'button', className: 'line', onclick: () => { const on = !box.classList.contains('on'); box.classList.toggle('on', on); start.setAttribute('aria-pressed', on); } }), button = (t, f) => el('button', t, { type: 'button', className: 'line', onclick: f });
  const about = el('div', null, { className: 'about' }, el('div', null, { className: 'intro' }, el('p', 'Open files of Kubernetes, OpenTofu or Terraform, or paste them into the text field. They stay in this browser: nothing is sent.'), el('p', 'Kubernetes, without Secrets:'), el('code', COMMAND), el('p', 'OpenTofu, in the folder of the configuration. This file has names and no values:'), el('code', 'tofu graph > system.dot')), el('div', null, {}, button('Choose files', () => input.click()), button('Try an example', async () => { try { const r = await fetch('data/kubernetes-example.yaml'); if (!r.ok) throw 0; await take([{ name: '', text: await r.text() }]); } catch { fault('The example did not load. Check the connection.'); } })), said, input), box = el('div', null, { className: 'what-if kube' }, start, about); said.setAttribute('role', 'status'); start.setAttribute('aria-pressed', false);
  const fault = m => { said.replaceChildren(el('p', m)); box.classList.remove('done'); box.classList.add('on'); start.setAttribute('aria-pressed', true); return false; };
  /** list: [{ name, text }]. Answers true when a drawing came out of it. */
  async function take(list) {
    const tofu = list.filter(f => isTofu(f.text)); let d; try { if (tofu.length && tofu.length < list.length) throw new Error('Open the files of Kubernetes and of OpenTofu one after the other: each makes its own drawing.'); d = tofu.length ? resources(list) : diagram(await read(list)); } catch (e) { return fault(e.message); }
    const left = Object.entries(d.left).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${n} ${k}`), n = (k, w) => `${k} ${w}${k === 1 ? '' : (w === 'box' ? 'es' : 's')}`; await use(d.text); box.classList.add('on', 'done'); start.setAttribute('aria-pressed', true);
    said.replaceChildren(el('p', `${n(d.boxes, 'box')} and ${n(d.links, 'connection')}. ${tofu.length ? `An arrow goes from a resource to what it needs. A link is left out when a longer way shows it already.${d.folded ? ' There are many resources, so each module is one box.' : ''}` : 'A connection comes from an Ingress, a route or a volume, or from the address of a service in the settings of a program. What a program finds in a Secret or in its code is not here.'}`), ...(left.length ? [el('p', `Not drawn: ${left.join(', ')}.`, { className: 'when' })] : []), el('p', 'A link to this drawing contains these names.', { className: 'when' })); return true;
  }
  return { box, take: text => take([{ name: '', text }]) };
}
