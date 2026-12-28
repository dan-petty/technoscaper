// What an ad auction would tell about this visit: the fields of a bid request with the values of this browser. The page makes it here and sends it nowhere.
import { browser } from './you.js';
/** The things that a visitor can do. */
export const GUARDS = [
  ['cookies', 'Block cookies of other sites'],
  ['sale', 'Say no to the sale of data (Global Privacy Control)'],
  ['relay', 'Hide the address behind a VPN'],
];
const STOPS = ['Safari', 'Firefox']; // these browsers block the cookies of other sites by default
/** The guards that this browser already has. */
export const has = f => new Set([...(STOPS.includes(f.name) ? ['cookies'] : []), ...(f.gpc ? ['sale'] : [])]);
/** The rows of the request: { field, name, value }. value is null when a guard keeps it out. f: from browser(). id: the number of the cookie. */
export function request(f, on, id) {
  const city = f.zone?.includes('/') && !f.zone.startsWith('Etc/') ? f.zone.split('/').at(-1).replaceAll('_', ' ') : '', known = !on.has('cookies') && !on.has('sale');
  return [
    ['site.page', 'The page', 'This page, about ads and tracking'],
    ['device.ua', 'Browser and system', [[f.name, f.version].filter(Boolean).join(' '), f.system].filter(Boolean).join(', ') || f.ua],
    ['device.w, h', 'Screen', f.screen],
    ['device.language', 'Language', f.langs[0] || 'Not told'],
    ['device.ip', 'Public address', on.has('relay') ? 'The address of the VPN' : f.net?.ip || 'Yours. This page does not know it'],
    ['device.geo', 'Place', on.has('relay') ? 'The place of the VPN' : city ? `Near ${city}, or nearer` : 'From your address'],
    ['user.id', 'Your number', known ? id : null],
    ['user.data', 'Known about you', known ? 'For example: likes technology' : null],
  ].map(([field, name, value]) => ({ field, name, value }));
}
/** The part of the page with the table and the switches. line: a text with its source. refs: { ref, gpc, cookie }, numbers of sources. */
export default function panel(line, refs) {
  const el = (t, text, o = {}) => Object.assign(document.createElement(t), text == null ? {} : { textContent: text }, o), f = browser(), on = has(f), id = [...crypto.getRandomValues(new Uint8Array(6))].map(b => b.toString(16).padStart(2, '0')).join('');
  const box = el('section', null, { className: 'client trend' }), table = el('table'), left = el('p', null, { role: 'status' });
  const show = () => {
    const rows = request(f, on, id), out = rows.filter(r => r.value == null).length;
    table.replaceChildren(el('caption', 'A bid request for your visit'), ...rows.map(r => { const tr = el('tr'), th = el('th', r.name, { scope: 'row', title: r.field }); tr.append(th, el('td', r.value ?? 'Not in the request', r.value == null ? { className: 'none' } : {})); return tr; }));
    left.textContent = out ? 'Without the number, two visits do not add up so easily. But browser, screen, language and address together can still be a fingerprint.' : 'With the number, each company that gets the request can add this visit to your earlier ones.';
  };
  const picks = GUARDS.map(([key, name]) => { const label = el('label', null, { className: 'pick' }), i = el('input', null, { type: 'checkbox', checked: on.has(key) }); i.onchange = () => { if (i.checked) on.add(key); else on.delete(key); show(); }; label.append(i, ` ${name}`); return label; });
  box.append(line('p', 'Your browser made this table now. It is an example and goes nowhere. The place is a guess from your time zone, and the number is made up. A real request has these fields.', refs.ref), table, ...picks, left,
    line('p', 'Safari and Firefox block the cookies of other sites by default.', refs.cookie), line('p', 'In California, a business under the privacy law must obey the signal of the Global Privacy Control.', refs.gpc)); show(); return box;
}
