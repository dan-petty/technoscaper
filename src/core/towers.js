/** Meters for one unit of the drawing: the towers, and the dishes. */
export const TALL = 55, WIDE = 50;
/** The place of a length on the floor of the waves: each step of ten has the same width. The floor starts at one millimeter. */
export const STEP = 1.25, along = meters => (Math.log10(meters) + 3) * STEP;
