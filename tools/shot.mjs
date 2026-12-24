// Takes the pictures for shot.sh: a file server, and a Chromium in this container or a Playwright server elsewhere (BROWSER_WS).
import { spawn } from 'node:child_process'; import fs from 'node:fs';
const port = process.env.PORT = 10000 + process.pid % 5000, spy = port + 5000; await import('./serve.mjs'); // own ports, so that a run that was cut short cannot block the next one
const [w, h] = process.env.SIZE.split('x').map(Number), dpr = +process.env.DPR, sleep = t => new Promise(r => setTimeout(r, t));
const say = s => { if (!/favicon|GPU stall|ReadPixels/.test(s)) console.log(s.slice(0, 900)); };
let net = false; const heard = (method, p) => { if (method === 'Runtime.consoleAPICalled' && /error|warn|log/.test(p.type)) say(`[${p.type}] ` + p.args.map(a => a.value ?? a.description).join(' ')); if (method === 'Runtime.exceptionThrown') say('[exception] ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text)); if (method === 'Log.entryAdded' && p.entry.level === 'error') { if (/net::ERR/.test(p.entry.text) && /jsdelivr|127\.0/.test(p.entry.url)) net = true; say('[log] ' + p.entry.text + ' ' + (p.entry.url || '')); } };
const { send, close } = await (process.env.BROWSER_WS ? remote() : local());
/** A Playwright server on another machine: it draws, and this process reads the files of the page for it. */
async function remote() {
  const { chromium } = (await import(`${process.env.PLAYWRIGHT}/index.mjs`)), browser = await chromium.connect(process.env.BROWSER_WS, { timeout: 20000 }), context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: w < 600 }), here = `http://127.0.0.1:${port}`;
  await context.route(`${here}/**`, async route => { const a = await fetch(route.request().url()); await route.fulfill({ status: a.status, contentType: a.headers.get('content-type') ?? undefined, body: Buffer.from(await a.arrayBuffer()) }); });
  const cdp = await context.newCDPSession(await context.newPage()); for (const m of ['Runtime.consoleAPICalled', 'Runtime.exceptionThrown', 'Log.entryAdded']) cdp.on(m, p => heard(m, p));
  return { send: (method, params = {}) => cdp.send(method, params).catch(e => ({ error: e.message })), close: () => browser.close() };
}
/** The Chromium of the Playwright image, over its DevTools port. */
async function local() {
  const dir = fs.readdirSync('/ms-playwright').find(d => /^chromium-/.test(d)), chrome = spawn(`/ms-playwright/${dir}/chrome-linux64/chrome`, ['--headless=new', '--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars', `--remote-debugging-port=${spy}`, `--user-data-dir=/tmp/p-${port}`, 'about:blank'], { stdio: 'ignore' }); process.on('SIGTERM', () => { chrome.kill(); process.exit(1); });
  let page; for (let i = 0; i < 60 && !page; i++) { await sleep(200); try { page = (await (await fetch(`http://127.0.0.1:${spy}/json`)).json()).find(t => t.type === 'page'); } catch {} }
  const ws = new WebSocket(page.webSocketDebuggerUrl), wait = {}; let n = 0; await new Promise(r => (ws.onopen = r)); ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) wait[m.id]?.(m.result || m.error); else heard(m.method, m.params); };
  return { send: (method, params = {}) => new Promise(r => { wait[++n] = r; ws.send(JSON.stringify({ id: n, method, params })); }), close: () => chrome.kill() };
}
const run = async x => { const r = await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) say('[eval] ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result?.value; };
await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile: w < 600 });
const a = process.argv.slice(2);
for (let i = 0; i < a.length; i += 2) {
  let ok = false; for (let t = 0; t < 3 && !ok; t++) { // a network error stops the page at once: load it again
    net = false; await send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html?${process.env.LIVE ? '' : 'shot=1&'}px=${process.env.PX || 2.2e6}&${a[i + 1]}` });
    for (let k = 0; k < 200 && !ok && !net; k++) { await sleep(100); ok = await run(`document.documentElement?.dataset.ready==='1'`); if (!ok && await run(`document.documentElement?.dataset.failed==='1'`)) break; }
    if (ok && await run(`!!window.app?.eng?.r.getContext().isContextLost()`)) { ok = false; await sleep(500); continue; } // a new browser can lose its first WebGL context: load the page again
    if (!net) break; } // a scene that failed to load is not tried again
  if (!ok) console.log(`${a[i]}: NOT READY`); await run(`document.fonts.ready.then(() => new Promise(r => setTimeout(r, 350)))`);
  if (process.env.EVAL) { const v = await run(process.env.EVAL); if (v !== undefined) console.log(`${a[i]} eval: ${JSON.stringify(v)}`); await sleep(500); }
  if (process.env.JS_ONLY) continue;
  const s = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${process.env.OUT || "/out"}/${a[i]}.png`, Buffer.from(s.data, 'base64')); console.log(`${a[i]}.png`);
}
await close(); process.exit(0);
