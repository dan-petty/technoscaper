// The search box: a dialog over the page. It opens with a button or with the key "/", and Enter goes to the marked thing.
import { find, prepare } from './core/search.js';
const el = (t, text, o) => Object.assign(document.createElement(t), text != null && { textContent: text }, o); let box = null;
/** data: reads a file of data/. open: opens a door. */
export function search({ data, open }) {
  if (!box) {
    const d = el('dialog', null, { id: 'search' }), input = el('input', null, { type: 'search', placeholder: 'Find a machine, a company, a cable\u2026', autocomplete: 'off', spellcheck: false, role: 'combobox' }), list = el('ul', null, { id: 'found', role: 'listbox', ariaLabel: 'Results' }), note = el('p', 'Loading\u2026', { role: 'status' }), shut = el('button', 'Close', { type: 'button', onclick: () => d.close() });
    let all = null, hits = [], at = 0; d.setAttribute('aria-label', 'Search'); input.setAttribute('aria-label', 'Search'); input.setAttribute('aria-controls', 'found'); input.setAttribute('aria-autocomplete', 'list');
    const mark = i => { at = i; [...list.children].forEach((li, k) => { li.setAttribute('aria-selected', k === i); if (k === i) li.scrollIntoView({ block: 'nearest' }); }); if (hits.length) input.setAttribute('aria-activedescendant', `found-${i}`); else input.removeAttribute('aria-activedescendant'); };
    const take = i => { const x = hits[i]; if (!x) return; d.close(); open({ scene: x.scene, arg: x.arg }); };
    const show = () => {
      if (!all) return; const text = input.value; hits = find(all, text, 30); list.replaceChildren(...hits.map((x, i) => { const li = el('li', null, { id: `found-${i}`, role: 'option', onclick: () => take(i) }); li.append(el('span', x.name), el('small', x.kind)); return li; })); list.hidden = !hits.length; input.setAttribute('aria-expanded', !!hits.length);
      note.textContent = text.trim() ? (hits.length ? '' : 'Nothing has this name. Try a shorter word.') : `${all.length.toLocaleString('en')} machines, technologies, companies, places, cables and sites.`; mark(0);
    };
    input.oninput = show; input.onkeydown = e => { const n = hits.length; if (e.key === 'Enter') { e.preventDefault(); take(at); } else if (n && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); mark((at + (e.key === 'ArrowDown' ? 1 : n - 1)) % n); } };
    d.addEventListener('keydown', e => e.stopPropagation()); /* the keys of the drawing rest */ d.addEventListener('click', e => { if (e.target === d) d.close(); }); const top = el('div'); top.append(input, shut); d.append(top, note, list); document.body.append(d);
    const load = () => data('search').then(f => { all = prepare(f.kinds); show(); }, () => { note.textContent = 'The list did not load. Close the search and try again.'; }); box = { d, input, open() { if (d.open) return; d.showModal(); input.select(); if (!all) load(); } };
  }
  box.open();
}
