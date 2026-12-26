// The health of the boxes of a diagram. A source gives a reading: the alerts that fire and the targets that answer, as Prometheus knows them. No key, no dependency.
// Every text in a reading comes from outside: show it with textContent. A box without an alert and without a target is 'unknown', never 'ok'.
//
//   %% health orders {job="orders", namespace="shop"}
//
// This line in the Mermaid text says which alerts and targets belong to the box "orders". Mermaid takes it as a comment. The part in braces is a selector as in Prometheus.
//
//   reading   { at, alerts: [{ labels, text, since, level }], targets: [{ labels, up }] }     at and since in milliseconds

/** From quiet to loud. The higher the state, the higher the frame around the box. */
export const LEVELS = ['unknown', 'ok', 'warning', 'problem'];
const WAIT = 8, LOUD = /^(critical|page|error|high|major|fatal|emergency|disaster)$/i, QUIET = /^(none|info|informational|debug)$/i;

const TERM = /\s*([a-zA-Z_]\w*)\s*(=~|!~|!=|=)\s*"((?:[^"\\]|\\.)*)"\s*(,|$)/y, whole = p => new RegExp(`^(?:${p})$`, 's');
/** The labels of a selector: [[name, operator, value], ...]. Throws a sentence for the reader. */
function selector(text) {
  const out = []; TERM.lastIndex = 0; while (TERM.lastIndex < text.length) { const from = TERM.lastIndex, m = TERM.exec(text); if (!m) throw new Error(`This part does not read as a label: ${text.slice(from).trim().slice(0, 40)}`); const value = m[3].replace(/\\(.)/g, (_, c) => (c === 'n' ? '\n' : c === '"' || c === '\\' ? c : `\\${c}`)); if (/~/.test(m[2])) try { whole(value); } catch { throw new Error(`This pattern does not read: ${value.slice(0, 40)}`); } out.push([m[1], m[2], value]); }
  if (!out.length) throw new Error('It needs at least one label, for example {job="web"}'); return out;
}
/** The health lines of a Mermaid text: { list: [{ id, line, match }], wrong: [{ line, why }] }. */
export function watches(text) {
  const list = [], wrong = []; text.split('\n').forEach((row, i) => {
    const m = row.match(/^\s*%%\s*health\s+(\S.*?)\s*$/); if (!m) return; const line = i + 1, p = m[1].match(/^([^\s{]+)\s*\{(.*)\}$/);
    if (!p) return void wrong.push({ line, why: 'Write the box and its labels, for example: %% health web {job="web"}' }); if (list.some(w => w.id === p[1])) return void wrong.push({ line, why: `The box "${p[1]}" has a health line already` });
    try { list.push({ id: p[1], line, match: selector(p[2]) }); } catch (e) { wrong.push({ line, why: e.message }); }
  }); return { list, wrong };
}
/** Do these labels fit a selector? A label that is not there counts as empty, and a pattern must cover the whole value. */
export const fits = (labels, match) => match.every(([name, op, value]) => { const v = labels[name] ?? ''; return op === '=' ? v === value : op === '!=' ? v !== value : whole(value).test(v) === (op === '=~'); });

/** The state of one watched box: { level, since, text, alerts, targets }. since: when its first alert began. */
export function health(reading, { match }) {
  const alerts = (reading?.alerts || []).filter(a => a.level && fits(a.labels, match)).sort((a, b) => LEVELS.indexOf(b.level) - LEVELS.indexOf(a.level) || a.since - b.since), targets = (reading?.targets || []).filter(t => fits(t.labels, match)), down = targets.filter(t => !t.up).length;
  const silent = !down ? null : down === targets.length ? 'problem' : 'warning', level = LEVELS[Math.max(...[alerts[0]?.level, silent, targets.length ? 'ok' : 'unknown'].map(l => LEVELS.indexOf(l)))];
  const text = alerts[0]?.level === level ? alerts[0].text : silent ? (targets.length === 1 ? 'Its target does not answer.' : `${down} of ${targets.length} targets ${down === 1 ? 'does' : 'do'} not answer.`) : level === 'unknown' ? 'No data.' : '';
  return { level, text, since: alerts.length ? Math.min(...alerts.map(a => a.since)) : null, alerts, targets: targets.length };
}
const loud = ({ severity: s = '' }) => (QUIET.test(s) ? null : LOUD.test(s) ? 'problem' : 'warning'), local = h => /^(localhost|127(\.\d+){3}|\[::1\])$/.test(h);

/** The address of a server, as the visitor types it. safe: this page came over https. Throws a sentence for the reader. */
export function base(text, safe = false) {
  let t = text.trim(); if (!t) throw new Error('Write the address of your server, for example http://localhost:9090'); if (!/^[a-z][a-z\d+.-]*:(?!\d)/i.test(t)) t = `${local(t.replace(/(:\d+)?(\/.*)?$/, '')) ? 'http' : 'https'}://${t}`;
  let u; try { u = new URL(t); } catch { throw new Error('This does not read as a web address'); } if (!/^https?:$/.test(u.protocol)) throw new Error('The address must start with https:// or http://'); if (u.username || u.password) throw new Error('Do not write a password into the address');
  if (safe && u.protocol === 'http:' && !local(u.hostname)) throw new Error('This page came over https, so the browser reads only https addresses and this computer (localhost)'); return u.origin + u.pathname.replace(/\/+$/, '');
}
/** A server with the HTTP API of Prometheus: https://prometheus.io/docs/prometheus/latest/querying/api/ */
export function prometheus(address, ask = (...a) => fetch(...a)) {
  const at = base(address), get = async path => {
    const lost = e => new Error(e.name === 'TimeoutError' ? `The server did not answer in ${WAIT} seconds.` : 'No answer. Is the address right, and may this page read the server (its option web.cors.origin)?'); let r, body; try { r = await ask(at + path, { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', signal: AbortSignal.timeout(WAIT * 1000) }); } catch (e) { throw lost(e); }
    if (!r.ok) throw new Error(`The server refused the question (HTTP ${r.status}).`); try { body = await r.json(); } catch (e) { if (e.name !== 'SyntaxError') throw lost(e); /* text that is not JSON: see below */ } if (body?.status !== 'success' || !body.data) throw new Error('The answer is not the API of Prometheus.'); return body.data;
  };
  return { async read() {
    const [a, t] = await Promise.all([get('/api/v1/alerts'), get('/api/v1/query?query=up')]); if (!Array.isArray(a.alerts) || !Array.isArray(t.result)) throw new Error('The answer is not the API of Prometheus.');
    return { at: Date.now(), alerts: a.alerts.filter(x => x.state === 'firing').map(({ labels = {}, annotations: n = {}, activeAt }) => ({ labels, since: Date.parse(activeAt), level: loud(labels), text: String(n.summary || n.description || labels.alertname || 'An alert without a name') })), targets: t.result.map(x => ({ labels: x.metric || {}, up: x.value?.[1] === '1' })) };
  } };
}
/** An hour that was written by hand, as an example. at(minute): the reading of that minute. up: [[minute, 1 answers | 0 does not | null no data], ...] */
export function recorded(file) {
  const start = Date.parse(file.start), then = m => start + m * 6e4;
  return { at: m => ({ at: then(m), alerts: file.alerts.filter(a => m >= a.from && m < a.to).map(({ labels, annotations, from }) => ({ labels, since: then(from), level: loud(labels), text: annotations.summary })), targets: file.targets.flatMap(({ labels, up }) => { const v = up.findLast(([k]) => k <= m)?.[1]; return v == null ? [] : [{ labels, up: v === 1 }]; }) }) };
}
