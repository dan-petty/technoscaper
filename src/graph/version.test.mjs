import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
test('Mermaid has the interface that the reader uses', () => {
  const code = readFileSync(new URL('./parse.js', import.meta.url), 'utf8'), major = +code.match(/npm\/mermaid@(\d+)\./)[1];
  if (code.includes('mermaidAPI')) assert.equal(major, 12, 'Only Mermaid 12 is known to have mermaidAPI.getDiagramFromText with the data of the diagram. For another version, change parse.js and look at the Diagram scene.');
});
