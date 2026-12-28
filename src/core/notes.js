// Text beside a drawing: elements, lines with their sources, and the sources as credits.
import { AGES } from '../styles/ages.js';
export const el = (t, text, o) => Object.assign(document.createElement(t), text == null ? {} : { textContent: text }, o);
/** The small label above a list in the side panel. */
export const tag = (id, text) => el('label', text, { className: 'tag', htmlFor: id });
/** The age that a year belongs to. */
export const eraOf = year => AGES.findLast(a => year >= parseInt(a.years))?.era ?? 1;
/** refs: the sources of a data file. line(tag, text or [name, text], ...source numbers) */
export const writer = refs => { const cite = i => { const r = refs[i]; return r ? [' ', el('a', r.publisher, { href: r.url, target: '_blank', rel: 'noopener', title: r.title })] : []; }; return (t, text, ...from) => { const p = el(t); p.append(...(Array.isArray(text) ? [el('b', `${text[0]}: `), text[1]] : [text]), ...from.flatMap(cite)); return p; }; };
export const credits = refs => refs.map(r => ({ text: `${r.publisher}: ${r.title}`, url: r.url, ...(r.licence && { licence: r.licence }) }));
