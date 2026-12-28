// The room for the text beside a drawing. It follows from the size of the fully expanded drawing, so it stays the same while a visitor turns the drawing or takes it apart.
/** The free space on each side of the text, in pixels. */
const PAD = 24;
/** The least width of the text: enough for a list on a small desktop screen. */
const least = w => Math.min(w * .336, Math.max(272, Math.min(w * .272, 360)));
/** w, h: the stage in css pixels, wide: the pixels that the expanded drawing needs at full height. Returns the room at the right in pixels. The text takes four fifths of what the drawing leaves, but not more than a third of the screen, so that the drawing stands near the middle of the page. */
export const room = (w, wide) => Math.round(Math.max(least(w), Math.min(w * .34, (w - wide) * .8))) + 2 * PAD;
export const column = r => ({ width: r - 2 * PAD, pad: PAD });
