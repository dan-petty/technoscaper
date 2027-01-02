// The numbers of the page "How we play": the size of a cube that holds the data of a game, and how many old games fit into a new one.
/** The edge of a cube whose volume is to `most` as `bytes` is to `whole`. `most` is the edge of the largest cube. */
export const edge = (bytes, whole, most) => most * Math.cbrt(bytes / whole);
/** How many times the one fits into the other, in words: two digits are enough. */
export const fits = (small, large) => { const v = Number((large / small).toPrecision(2)); return v >= 1e6 ? `${+(v / 1e6).toFixed(1)} million` : v.toLocaleString('en-US'); };
/** The place of room i on the steps: `per` rooms on a step, the first step in front, the next one behind it and higher. */
export const place = (i, per, w, d, rise) => { const k = Math.floor(i / per); return [(i % per - (per - 1) / 2) * w, k * rise, -k * d]; };
