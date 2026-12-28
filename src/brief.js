// The box that makes a prompt for an AI agent out of a diagram. The text comes from src/core/brief.js. Nothing leaves the browser: the visitor copies the text.
import { brief, kind, usual, PLACES, TOOLS, SIZES, WAYS, EXTRAS, FIELDS } from './core/brief.js';
import { parse } from './graph/parse.js';
const el = (t, text, o, ...kids) => { const e = Object.assign(document.createElement(t), text != null && { textContent: text }, o); e.append(...kids); return e; };
let dialog = null, kept = {} /* what the visitor typed, for the next diagram, until the page closes */;

/** The button for the panel, or null when there is nothing to build. at: { id, group, name, what, text, ref, link } of the diagram now. */
export function button(at) {
  const k = kind(at()); return k && el('button', k === 'lab' ? 'Build a lab of it with AI' : 'Build it with AI', { type: 'button', className: 'line', title: 'Make a prompt for an AI agent', onclick: () => open(at()) });
}
async function open(d) {
  let graph; try { graph = await parse(d.text); } catch { graph = null; }
  dialog ??= document.body.appendChild(el('dialog', null, { id: 'brief', onclick: e => { if (e.target === dialog) dialog.close(); }, onkeydown: e => e.stopPropagation() })); dialog.setAttribute('aria-label', 'Build it with AI'); if (dialog.open) return;
  const lab = kind(d) === 'lab', c = { ...usual(d), ...kept }, said = el('p', '', { className: 'said' }); said.setAttribute('role', 'status');
  const head = el('div', null, {}, el('h2', lab ? 'Build a lab of it with AI' : 'Build it with AI'), el('button', 'Close', { type: 'button', onclick: () => dialog.close() })), show = (...x) => { dialog.replaceChildren(head, el('section', null, {}, ...x)); dialog.showModal(); };
  if (!graph?.nodes.length) return show(el('p', 'This diagram has a mistake or no boxes yet. Repair its text first.'));
  const text = el('textarea', null, { readOnly: true, spellcheck: false, onfocus: () => text.select() }), size = el('small'), tell = () => { text.value = brief({ ...d, graph }, c); size.textContent = `${text.value.trim().split(/\s+/).length.toLocaleString('en')} words`; said.textContent = ''; };
  const set = (k, v, keep = true) => { c[k] = v; if (keep) kept[k] = v; tell(); }, row = (name, field) => el('label', null, {}, el('span', name), field), pick = (k, name, all, keep) => row(name, el('select', null, { onchange: e => set(k, e.target.value, keep) }, ...Object.entries(all).map(([id, x]) => new Option(x.name ?? x, id, false, id === c[k])))); // keep: also for the next diagram
  const tools = el('select', null, { onchange: () => set('tool', tools.value, false) }), fill = () => tools.replaceChildren(...[...PLACES[c.place].tools, 'any'].map(id => new Option(TOOLS[id], id, false, id === c.tool))); fill();
  const place = pick('place', 'Where', PLACES, false); place.lastChild.addEventListener('change', () => { if (!PLACES[c.place].tools.includes(c.tool) && c.tool !== 'any') c.tool = PLACES[c.place].tools[0]; fill(); tell(); });
  const fields = Object.entries(FIELDS).filter(([k]) => !lab || k === 'project').map(([k, [name, sample]]) => row(name, el('input', null, { type: 'text', value: c[k] ?? '', placeholder: sample, maxLength: 120, autocomplete: 'off', oninput: e => set(k, e.target.value) })));
  const extras = lab ? [] : [el('fieldset', null, {}, el('legend', 'Add'), ...Object.entries(EXTRAS).map(([k, [name]]) => el('label', null, {}, el('input', null, { type: 'checkbox', checked: c.extras.includes(k), onchange: e => set('extras', Object.keys(EXTRAS).filter(x => (x === k ? e.target.checked : c.extras.includes(x)))) }), name)))];
  const copy = el('button', 'Copy the prompt', { type: 'button', className: 'main', onclick: async () => { text.select(); try { await navigator.clipboard.writeText(text.value); said.textContent = 'Copied. Paste it into your AI agent.'; } catch { said.textContent = 'The browser did not allow it. The text is selected: copy it with the keyboard.'; } } });
  const save = el('button', 'Save as a file', { type: 'button', onclick: () => { const url = URL.createObjectURL(new Blob([text.value], { type: 'text/markdown' })); el('a', null, { href: url, download: 'build-prompt.md' }).click(); setTimeout(() => URL.revokeObjectURL(url), 1e4); said.textContent = 'Saved as build-prompt.md.'; } });
  tell(); show(el('div', null, { className: 'choices' }, el('p', 'Choose what fits you. The agent asks you about each field that you leave empty.'), ...(lab ? [] : [pick('size', 'Purpose', SIZES)]), place, row('Tool', tools), pick('way', 'The agent', WAYS), ...fields, ...extras, row('More wishes', el('textarea', null, { rows: 2, value: c.more, maxLength: 2000, oninput: e => set('more', e.target.value, false) }))),
    el('div', null, { className: 'text' }, el('label', null, {}, el('span', 'The prompt '), size, text), el('div', null, { className: 'row' }, copy, save), said, el('p', 'Nothing is sent from this page. An AI can make mistakes: read its plan, and look at the costs, before you let it change something.', { className: 'when' })));
}
