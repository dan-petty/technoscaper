// The provider list beside the globe: problems first, always with the time of the reading.
const WORD = { ok: 'Normal', maintenance: 'Maintenance', minor: 'Minor problem', major: 'Major problem', down: 'Down', unknown: 'Not known' }, ORDER = ['down', 'major', 'minor', 'maintenance', 'unknown', 'ok'];
export function board(side, { kinds, when, bad }) {
  const d = document.createElement('details'), head = document.createElement('summary'), list = document.createElement('ul'); d.id = 'board'; d.append(head, list); head.textContent = 'Provider status';
  side.board = rows => {
    const nets = rows.filter(r => r.kind !== 'signal'), n = nets.filter(bad).length, live = rows.filter(r => r.live).length, newest = rows.reduce((m, r) => (!m || r.at > m.at ? r : m), null);
    head.textContent = !rows.length ? 'Provider status: no data' : `${n} of ${nets.length} providers report a problem. ${live ? 'Live' : `Read ${when(newest)}`}`;
    list.replaceChildren(...[...rows].sort((a, b) => ORDER.indexOf(a.level) - ORDER.indexOf(b.level)).map(r => {
      const li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('b'), t = document.createElement('small'); a.textContent = r.name; if (/^https:/.test(r.url || '')) { a.href = r.url; a.target = '_blank'; a.rel = 'noopener'; }
      b.textContent = ` ${WORD[r.level] || WORD.unknown}`; t.textContent = `${r.text} ${kinds[r.kind] || ''}, ${r.live ? 'live' : 'stored'}, read ${when(r)}.`; li.append(a, b, t); return li; }));
    d.title = live ? `${live} read live` : 'Stored readings';
  }; return d;
}
