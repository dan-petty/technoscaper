// A chain of causes as dominoes: which ones fall when the first one is pushed, and how far each has fallen at a moment.
export const LEAN = 81, HIT = 47, TIME = .85; // degrees: a fallen one that lies on the next one, and the angle at which it touches the next one; seconds from upright to the ground
/** n dominoes, some of them taken out. Returns { fall: the number that fall, stop: the place of the one that is missing, or null when all fall }. */
export function chain(n, out = new Set()) { for (let i = 0; i < n; i++) if (out.has(i)) return { fall: i, stop: i }; return { fall: n, stop: null }; }
const STEP = TIME * Math.sqrt(HIT / 90); // a domino falls faster and faster, so it touches the next one late
/** The angles in degrees after so many seconds. The last one that falls lies flat, the others lie on their neighbor. */
export const angles = (n, fall, t) => Array.from({ length: n }, (_, i) => (i >= fall ? 0 : Math.min(i === fall - 1 ? 90 : LEAN, 90 * (Math.max(0, t - i * STEP) / TIME) ** 2)));
/** How long the whole fall takes. */
export const lasts = fall => (fall ? (fall - 1) * STEP + TIME : 0);
