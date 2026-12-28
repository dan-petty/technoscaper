// The text of a diagram as a part of an address: `pako:` and then the compressed text. Mermaid's own live editor writes its links the same way, so its `#pako:` codes open here too.
// The text sits behind the # of the address, and a browser does not send that part to the server. No imports, so that node can test it.
const MARK = 'pako:', MOST = 100000; /* letters: more is no diagram */
const through = (bytes, by) => new Blob([bytes]).stream().pipeThrough(by);
export const packed = arg => arg.startsWith(MARK);
export async function pack(text) {
  const b = new Uint8Array(await new Response(through(JSON.stringify({ code: text, mermaid: '{}' }), new CompressionStream('deflate'))).arrayBuffer());
  let s = ''; for (const x of b) s += String.fromCharCode(x); return MARK + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
/** Throws when the code is damaged or its text is too long. */
export async function unpack(arg) {
  const s = atob(arg.slice(MARK.length).replace(/-/g, '+').replace(/_/g, '/')), read = through(Uint8Array.from(s, c => c.charCodeAt(0)), new DecompressionStream('deflate')).getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await read.read(); if (done) break; n += value.length; if (n > MOST * 4) { read.cancel().catch(() => {}); throw new Error('too long'); } parts.push(value); } // a small code can hold a huge text: stop in time
  const { code } = JSON.parse(await new Blob(parts).text()); if (typeof code !== 'string' || code.length > MOST) throw new Error('not a diagram'); return code;
}
