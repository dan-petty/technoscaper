// Lines without double stretches. No imports, so that node can test it.
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
/** Each stretch is drawn one time: two dashed lines on top of each other look like one solid line. A line that starts on the stretch of a longer one gives way there. */
export function once(lines, slack) {
  const done = [], out = []; for (const line of [...lines].sort((a, b) => dist(b[0], b.at(-1)) - dist(a[0], a.at(-1)))) { let run = [line[0]]; const end = () => { if (run.length > 1) out.push(run); };
    for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], l = dist(a, b); if (l < 1e-9) continue; const e = add(b, a, -1).map(v => v / l); let from = 0, to = l;
      for (const [p, q] of done) { const on = [p, q].map(v => { const d = add(v, a, -1), k = dot(d, e); return dist(d, e.map(v => v * k)) < slack ? k : null; }); if (on.includes(null)) continue; const lo = Math.min(...on), hi = Math.max(...on); if (lo <= from + slack && hi > from) from = Math.min(to, hi); if (hi >= to - slack && lo < to) to = Math.max(from, lo); }
      const at = k => add(a, e, k); if (from > 0) { end(); run = [at(from)]; } if (to > from + slack) run.push(at(to)); if (to < l) { end(); run = [b]; } }
    end(); for (let i = 1; i < line.length; i++) done.push([line[i - 1], line[i]]); }
  return out;
}
