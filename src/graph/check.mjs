// Reads the Mermaid text of a data file for the tests, and checks the rules that keep a drawing easy to read.
import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const icons = ['icons', 'icons-tech'].map(f => readFileSync(new URL(`../parts/${f}.js`, import.meta.url), 'utf8')).join('\n');
export const model = k => new RegExp(`^  '?${k}'?(\\(k\\)|: k => )`, 'm').test(icons);
/** list: the lines of the text. Returns { boxes: id → name, groups, all: the ids of both, lines: each arrow as 'from>to' }. */
export function shape(list) {
  const text = list.join('\n');
  const groups = [...text.matchAll(/^\s*subgraph (\w+)( \[(.+)\])?$/gm)], boxes = new Map([...text.matchAll(/\b(\w+)(?:\[\(|\(\[|\[\[|\[|\(|\{)"?([^\])}"|]+)"?(?:\)\]|\]\)|\]\]|\]|\)|\})/g)].filter(m => !groups.some(g => g[1] === m[1])).map(m => [m[1], m[2].trim()])), all = new Set([...boxes.keys(), ...groups.map(g => g[1])]);
  assert.ok(boxes.size >= 6 && boxes.size <= 16, `${boxes.size} boxes: use 6 to 16`); assert.ok(groups.length >= 1 && groups.length <= 6, `${groups.length} groups: use 1 to 6`); for (const g of groups) assert.ok(g[3] && g[3].length <= 34, `group ${g[1]}: needs a name of at most 34 characters`); for (const [b, l] of boxes) assert.ok(l.length <= 28, `box ${b}: the name "${l}" is longer than 28 characters`);
  for (const b of boxes.keys()) assert.doesNotMatch(b, /^(call|end|click|style|class|classDef|default|graph|subgraph|flowchart|direction|href)$/, `${b}: Mermaid keeps this word for itself`);
  for (const [, l] of text.matchAll(/\|"?([^|"]+)"?\|/g)) assert.ok(l.length <= 24, `the line name "${l}" is longer than 24 characters`);
  const arrow = /\s*(?:<?--+>?|<?-\.+->?|<?==+>?)\s*/, ends = s => s.split('&').map(x => x.trim().match(/^\w+/)?.[0]).filter(Boolean), lines = new Set(list.slice(1).filter(l => !/^\s*(subgraph|end|direction)\b/.test(l)).flatMap(l => { const p = l.replace(/\|[^|]*\|/g, ' ').split(arrow).map(ends); return p.slice(1).flatMap((to, i) => p[i].flatMap(a => to.map(b => `${a}>${b}`))); }));
  return { boxes, groups, all, lines };
}
