/** The lines from the sensors to the chip in the middle of the phone. All of them run along x or z, and no two lines cross.
 *  spots: for each side the places of its sensors along that side. wide, long: half the size of the field between the sensors. chip: half the size of the chip. gap: the space between two lines at the chip.
 *  Returns for each side a list of lines; each line is a list of [x, z]. Sides: you at the left, world at the back, move at the right. */
export function paths(spots, { wide, long, chip, gap }) {
  const line = (list, i, far, near) => { // a line on one side: [along the side, distance from the chip]
    const at = list[i], pin = (i - (list.length - 1) / 2) * gap, same = list.filter(v => (v < 0) === (at < 0)).map(Math.abs).sort((a, b) => a - b), k = same.indexOf(Math.abs(at)); // the outer line bends nearer to the chip than the inner one
    const bend = near + gap * (same.length - k); return [[at, far], [at, bend], [pin, bend], [pin, chip]];
  };
  const behind = Math.max(...[...spots.you, ...spots.move].map(Math.abs)); // the lines from the back turn before they reach the lines from the sides
  return {
    world: spots.world.map((_, i) => line(spots.world, i, long, behind).map(([a, d]) => [a, -d])),
    you: spots.you.map((_, i) => line(spots.you, i, wide, chip + .35).map(([a, d]) => [-d, a])),
    move: spots.move.map((_, i) => line(spots.move, i, wide, chip + .35).map(([a, d]) => [d, a])),
  };
}
/** What the sensors of a device say, in words and numbers. push: { x, y, z } in m/s² with gravity; turn: { alpha, beta, gamma } in degrees per second; lean: { beta, gamma } in degrees. A missing sensor gives null. */
export function reading({ push, turn, lean } = {}) {
  const has = o => o && Object.values(o).every(v => typeof v === 'number' && Number.isFinite(v)), size = o => Math.hypot(...Object.values(o)), one = v => (Math.round(v * 10) / 10 + 0).toFixed(1);
  return { push: has(push) ? `${one(size(push))} m/s²` : null, turn: has(turn) ? `${one(size(turn) * Math.PI / 180)} rad/s` : null, lean: has(lean) ? `${Math.round(lean.beta) + 0}° front, ${Math.round(lean.gamma) + 0}° side` : null };
}
