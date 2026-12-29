// What the own steps of a visitor do to the stories of tracking: each story is open, weaker or stopped.
/** steps: from data/protect.json. on: a Set with the ids of the steps that are taken. ids: the stories. Returns a Map: story → { level: 'open' | 'weaker' | 'stopped', by: the steps that do something }. Many small helps do not stop a story. */
export function standing(steps, on, ids) {
  return new Map(ids.map(id => { const by = steps.filter(s => on.has(s.id) && s.acts[id]); return [id, { level: by.some(s => s.acts[id].does === 'stops') ? 'stopped' : by.length ? 'weaker' : 'open', by }]; }));
}
export const count = now => { const n = { stopped: 0, weaker: 0, open: 0 }; for (const { level } of now.values()) n[level]++; return n; };
