// The jobs of the game "Connect it" on their real ground: the stored solution solves the job, and the radios that the text calls wrong do not.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { surface, link, fails } from './link.js';
import { crop } from './crop.js';
const root = new URL('../../data/', import.meta.url), json = f => JSON.parse(readFileSync(new URL(f, root))), file = json('signals/connect.json');
/** The heights in a PNG file with 8 bits for each color. */
function heights(name) {
  const b = readFileSync(new URL(name, root)), w = b.readUInt32BE(16), h = b.readUInt32BE(20), n = b[25] === 6 ? 4 : 3, parts = []; assert.equal(b[24], 8); assert.ok(b[25] === 2 || b[25] === 6); for (let i = 8; i < b.length;) { const l = b.readUInt32BE(i); if (b.toString('latin1', i + 4, i + 8) === 'IDAT') parts.push(b.subarray(i + 8, i + 8 + l)); i += l + 12; }
  const raw = inflateSync(Buffer.concat(parts)), line = w * n, px = new Uint8Array(line * h), out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) { const kind = raw[y * (line + 1)]; for (let x = 0; x < line; x++) { const a = x >= n ? px[y * line + x - n] : 0, u = y ? px[(y - 1) * line + x] : 0, c = x >= n && y ? px[(y - 1) * line + x - n] : 0, p = a + u - c, [da, du, dc] = [a, u, c].map(v => Math.abs(p - v)); px[y * line + x] = raw[y * (line + 1) + 1 + x] + [0, a, u, (a + u) >> 1, da <= du && da <= dc ? a : du <= dc ? u : c][kind]; } }
  for (let i = 0; i < out.length; i++) out[i] = px[i * n] * 256 + px[i * n + 1] + px[i * n + 2] / 256 - 32768; return out;
}
export function ready(job) {
  const raw = json(`places/${job.place}.json`), e = heights(raw.grid.file), c = job.part ? crop(raw, e, job.part.x, job.part.z, job.part.wide) : { site: raw, elev: e, middle: [0, 0] }, { nx, nz, step } = c.site.grid, [W, D] = c.site.size.map(v => v / 2), at = (i, j) => c.elev[Math.min(nz - 1, Math.max(0, j)) * nx + Math.min(nx - 1, Math.max(0, i))];
  const land = (x, z) => { const u = (x + W) / step, v = (z + D) / step, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return Math.max(8 / 3, (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b); }; // terrain.js draws no land lower than this
  const g = surface(c.site.size, 10, land, c.site.buildings), ends = job.sites.map(s => { const x = s.x - c.middle[0], z = s.z - c.middle[1]; return { x, z, y: (job.need.roof ? g.at(x, z) : g.land(x, z)) + s.up }; });
  return { W, D, g, ends, reasons: (radio, x, z, mast) => { const from = { x: x - W, z: z - D, y: g.at(x - W, z - D) + mast }; return ends.map(s => fails(job.need, radio, link(g, from, s, radio, job.need.wet))); } };
}
const RIGHT = { makaha: ['lora'], hongkong: ['d5', 'd24'], cornwall: ['lte'], newyork: ['mm'] };
for (const job of file.jobs) test(`${job.name}: one solution works, and only the right radios can solve it`, () => {
  const r = ready(job), [id, x, z, mast] = job.answer.split('-'); assert.deepEqual(r.reasons(file.radios.find(q => q.id === id), +x, +z, +mast), job.sites.map(() => null));
  for (const s of r.ends) assert.ok(Math.abs(s.x) < r.W && Math.abs(s.z) < r.D && (job.need.roof || r.g.at(s.x, s.z) < r.g.land(s.x, s.z) + 1), 'a device stands inside a house');
  for (const radio of file.radios.filter(q => !RIGHT[job.id].includes(q.id))) for (let a = 50; a < 2 * r.W; a += r.W / 12) for (let b = 50; b < 2 * r.D; b += r.D / 12) assert.ok(r.reasons(radio, a, b, 30).some(Boolean), `${radio.name} at ${a}, ${b}`);
});
