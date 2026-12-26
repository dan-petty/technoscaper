// The room for the text beside a drawing. It follows from the size of the fully expanded drawing, so it stays the same while a visitor turns the drawing or takes it apart.
/** The least room: enough for a list on a small desktop screen. */
const least = w => Math.min(w * .42, Math.max(340, Math.min(w * .34, 450)));
/** w, h: the stage in css pixels, wide: the pixels that the expanded drawing needs at full height. Returns the room at the right in pixels. */
export const room = (w, wide) => Math.round(Math.max(least(w), Math.min(w * .46, w - wide)));
/** The text fills four fifths of the room, with a tenth on each side. */
export const column = r => { const pad = Math.round(r * .1); return { width: r - 2 * pad, pad }; };
