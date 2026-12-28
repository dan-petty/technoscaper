// Reads the Mermaid text of a data file for the tests, and checks the rules that keep a drawing easy to read.
import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { createHash } from 'node:crypto';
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
/** The graph of the text, as parse() gives it to layout(). Mermaid itself needs a browser. It reads the forms that shape() allows. */
export function graph(list) {
  const nodes = new Map(), groups = [], edges = [], open = []; let direction = null;
  const box = s => { const [, id, rest] = s.trim().match(/^(\w+)\s*(.*)$/s), own = !groups.some(g => g.id === id); if (own && !nodes.has(id)) nodes.set(id, { id, label: id, group: open.at(-1) ?? null }); if (own && rest) nodes.get(id).label = rest.replace(/^[[({]+"?|"?[\])}]+$/g, ''); return id; };
  for (const l of list) {
    const top = l.match(/^\s*flowchart (\w+)/), group = l.match(/^\s*subgraph (\w+) \[(.+)\]/); if (top) { direction = top[1].replace('TD', 'TB'); continue; } if (group) { groups.push({ id: group[1], label: group[2].replace(/^"|"$/g, ''), parent: open.at(-1) ?? null }); open.push(group[1]); continue; } if (/^\s*end\s*$/.test(l)) { open.pop(); continue; } if (!l.trim() || /^\s*(direction|%%)/.test(l)) continue;
    const parts = l.split(/\s*(<?--+>?|<?-\.+->?|<?==+>?)\s*/); let from = parts[0].split('&').map(box);
    for (let i = 1; i < parts.length; i += 2) { const k = parts[i], [, label, rest] = parts[i + 1].match(/^(?:\|"?([^|]*?)"?\|)?\s*(.*)$/s), to = rest.split('&').map(box); for (const a of from) for (const b of to) edges.push({ from: a, to: b, label: label || '', line: k.includes('.') ? 'dotted' : k.includes('=') ? 'thick' : 'normal', fromEnd: k[0] === '<' ? 'point' : 'none', toEnd: k.endsWith('>') ? 'point' : 'none', fromSide: null, toSide: null }); from = to; }
  }
  return { type: 'flowchart', title: '', direction, nodes: [...nodes.values()].filter(n => !groups.some(g => g.id === n.id)), edges, groups };
}
/** A short mark of a text. A plan holds it, so that a test finds the plans that belong to an older text. */
export const stamp = list => createHash('sha256').update(list.join('\n')).digest('hex').slice(0, 8);
