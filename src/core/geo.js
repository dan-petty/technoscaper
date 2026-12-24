// Geodata files: height maps in Terrarium code (metres = r * 256 + g + b / 256 - 32768) and photos of the ground.
import * as T from 'three';
/** One file. index.html asks for the files of the first page before the scripts are there; each of those answers is good for one reader. */
export const ask = url => { const first = globalThis.early?.[url]; if (first) delete globalThis.early[url]; return first || fetch(url); };
const pixels = async url => { const r = await ask(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); };
/** { w, h, data: Float32Array of metres, row by row from the north-west } */
export async function heights(url) {
  const im = await pixels(url), c = new OffscreenCanvas(im.width, im.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const p = g.getImageData(0, 0, im.width, im.height).data, data = new Float32Array(im.width * im.height); for (let i = 0, j = 0; i < data.length; i++, j += 4) data[i] = p[j] * 256 + p[j + 1] + p[j + 2] / 256 - 32768; return { w: im.width, h: im.height, data };
}
/** Heights as a texture that the graphics chip can filter. */
export function heightTexture({ w, h, data }, wrap) { const half = new Uint16Array(w * h); for (let i = 0; i < half.length; i++) half[i] = T.DataUtils.toHalfFloat(data[i]); const t = new T.DataTexture(half, w, h, T.RedFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; if (wrap) t.wrapS = T.RepeatWrapping; t.needsUpdate = true; return t; }
/** A photo as a texture; the first row of the file is the north edge. */
export async function photo(url, wrap) { const t = new T.Texture(await pixels(url)); t.flipY = false; t.colorSpace = T.NoColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 4; if (wrap) t.wrapS = T.RepeatWrapping; t.needsUpdate = true; return t; }
/** The result of a promise, or null when the file is missing: a drawing must also work without its photo. */
export const maybe = p => p.catch(e => (console.warn(e.message), null));
