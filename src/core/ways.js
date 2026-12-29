// The way back from a technology or a machine to the pages that show it: lists of data/ways.json, written by tools/ways.mjs.
import { go } from './doors.js';
const TITLES = { inside: 'Inside a machine', diagrams: 'In a diagram', signals: 'In the topics', oss: 'Open source software', failures: 'In a famous failure', security: 'In a famous security event', privacy: 'In a story of tracking', states: 'In a story of states', companies: 'At a company', places: 'In a real place' };
/** Headings and lists of buttons. entry: { inside: [[door, name]], ... }. open: opens a door. */
export function waysOf(entry, open, titles = {}) {
  return Object.entries(TITLES).flatMap(([kind, title]) => { const list = entry?.[kind]; if (!list?.length) return []; const ul = document.createElement('ul'), h = Object.assign(document.createElement('h3'), { textContent: titles[kind] || title }); ul.append(...list.map(([door, name]) => { const li = document.createElement('li'); li.append(Object.assign(document.createElement('button'), { type: 'button', textContent: name, onclick: () => open(go(door)) })); return li; })); return [h, ul]; });
}
