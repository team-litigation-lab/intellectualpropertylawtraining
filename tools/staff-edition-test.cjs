// 🧑‍💼 The self-paced staff edition (js/lsh-staff.js, worker/lsh-storage.js editionEnv), on its own test server (no wrangler, no network).
// Checks:
//  1. staff and trainees with the same name have separate records, sessions, blocked lists and admin lists, and a token can't be carried over;
//  2. as staff every day and the Final Assessment are open, every page loads and none shows a trainer, batch, ranking or presenter part;
//  3. staff work is kept on their staff record, and a trainee opening the course in the same browser starts from their own.
// Usage: node tools/staff-edition-test.cjs   (from the repository root; needs Playwright)
const { chromium } = require('playwright'), crypto = require('node:crypto'), assert = require('node:assert/strict'), http = require('node:http'), fs = require('node:fs'), path = require('node:path'), { pathToFileURL } = require('node:url');
const T = 'INTELLECTUAL PROPERTY LAW', ST = 'STAFF ' + T, store = new Map(), env = { MASTER_ADMIN_PASSWORD: 'x-admin', PORTAL_SSO_SECRET: 'x-portal', LSH_KV: {
  get: async (k) => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); }, delete: async (k) => { store.delete(k); },
  list: async ({ prefix }) => ({ keys: [...store.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }) } };
const ticket = (t, key = 'x-portal') => { const p = Buffer.from(JSON.stringify({ exp: Date.now() + 2e5, j: Math.random(), ...t })).toString('base64url'); return p + '.' + crypto.createHmac('sha256', 'portal-sso:' + key).update(p).digest('base64url'); };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BAD = /\btrainers?\b|\btrainees?\b|\bbatch(es)?\b|\branking|\bpresenter\b|\bfacilitator|\bcohort|\bis locked\b|🔒|switch view/i, LESSON = /^\s*🔒\s*$|small batches|batch viscosity|batch record/i;
(async () => {
  const { handleLsh } = await import(pathToFileURL(path.resolve('worker/lsh-storage.js')).href);
  const call = async (p, body, tok) => { const r = await handleLsh(new Request('https://c.test' + p, { method: 'POST', headers: tok ? { Authorization: 'Bearer ' + tok } : {}, body: JSON.stringify(body || {}) }), env); return { s: r.status, j: await r.json().catch(() => ({})) }; };
  // 1. records
  const who = { first: 'Jane', last: 'Doe', b: 'B100926' }, open = async (t) => (await call('/api/auth/portal', { ticket: ticket(t) }));
  const t = (await open({ ...who, p: T })).j, s = (await open({ ...who, p: ST })).j, key = 'progress:' + t.id;
  assert.ok(t.token && s.token && t.id === s.id && !t.token.includes('.staff-') && s.token.includes('.staff-'));
  await call('/api/storage/set', { key, value: '{"rev":1}' }, t.token); await call('/api/storage/set', { key, value: '{"rev":2}' }, s.token);
  assert.equal(store.get('ip:' + key), '{"rev":1}'); assert.equal(store.get('ipstaff:' + key), '{"rev":2}');
  assert.equal((await call('/api/storage/get', { key }, t.token.replace(/\.([^.]+)$/, '.staff-$1'))).s, 401); assert.equal((await call('/api/storage/get', { key }, s.token.replace('.staff-', '.'))).s, 401);
  assert.ok((await call('/api/auth/portal', { ticket: ticket({ ...who, p: ST }, 'wrong') })).s >= 400, 'a forged ticket');
  assert.ok((await call('/api/auth/refresh', {}, s.token)).j.token.includes('.staff-')); assert.notEqual((await call('/api/checkin', {}, s.token)).j.ok, true);
  await open({ first: 'Only', last: 'Staff', b: 'B100926', p: ST });
  const list = async (p) => JSON.stringify((await call('/api/storage/list', { prefix: 'trainee:' }, (await open({ r: 'a', n: 'A', p })).j.token)).j.keys);
  assert.ok(!(await list(T)).includes('only-staff')); assert.ok((await list(ST)).includes('only-staff') && !(await list(ST)).includes('ipstaff'));
  store.set('ipstaff:access:blocked', JSON.stringify({ ids: { [t.id]: { why: 'offboarded' } } }));
  assert.equal((await open({ ...who, p: ST })).s, 403); assert.equal((await open({ ...who, p: T })).s, 200); assert.equal((await call('/api/storage/get', { key }, t.token)).s, 200);
  store.delete('ipstaff:access:blocked');
  // 2. the pages
  const srv = http.createServer(async (q, r) => { const u = new URL(q.url, 'http://x');
    if (u.pathname.startsWith('/api/')) { const b = []; for await (const c of q) b.push(c); if (u.pathname.startsWith('/api/grade')) { r.writeHead(200, { 'content-type': 'application/json' }); return r.end('{"ok":true,"state":"no-key"}'); }
      const a = await handleLsh(new Request('http://x' + q.url, { method: q.method, headers: q.headers.authorization ? { Authorization: q.headers.authorization } : {}, body: q.method === 'POST' ? Buffer.concat(b) : undefined }), env); r.writeHead(a.status, { 'content-type': 'application/json' }); return r.end(await a.text()); }
    let f = path.join(process.cwd(), decodeURIComponent(u.pathname)); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = 'index.html'; r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise((ok) => srv.listen(0, ok)); const BASE = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch(), bad = new Set(), errs = []; let n = 0;
  const visit = async (c, t) => { const p = await c.newPage(); p.on('pageerror', (e) => errs.push(e.message)); await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket(t))); await p.waitForFunction(() => window.state && state.view === 'page' && (state.traineeId || state.isAdmin), null, { timeout: 15000 }); await p.waitForTimeout(500); return p; };
  const look = async (p, w) => { await p.waitForTimeout(60); n++;
    const t = await p.evaluate(() => { const a = [document.body.innerText]; document.querySelectorAll('[title],[aria-label],[placeholder]').forEach((e) => e.offsetParent && a.push(e.title || '', e.getAttribute('aria-label') || '', e.getAttribute('placeholder') || '')); return a.join('\n'); });
    for (const l of t.split('\n')) if (BAD.test(l) && !LESSON.test(l)) bad.add(w + ': ' + l.trim().slice(0, 180)); };
  const go = (p, h) => p.evaluate((h) => { location.hash = '#' + h; }, h);
  const context = async () => { const c = await b.newContext({ viewport: { width: 1366, height: 768 } }); await c.route(/^https?:\/\/(?!localhost)/, (r) => r.fulfill({ status: 200, body: '' })); return c; };
  // (a lone 🔒 is a practice website's address bar)
  const c = await context(), staff = await visit(c, { ...who, p: ST });
  const days = await staff.evaluate(() => IPApp.D.map((d) => [d.day, d.slides.length, d.practiceLab.activities.length]));
  const pages = ['overview', 'practice', 'checks', 'final', 'scorecards', 'updates', 'case-status', 'case-profile', ...Array.from({ length: 12 }, (_, i) => 'tools-' + (i + 1))];
  for (const h of pages) { await go(staff, h); await look(staff, 'staff ' + h); }
  for (const [d, slides, acts] of days) for (const h of [...Array.from({ length: slides + 1 }, (_, i) => `day-${d}` + (i ? '-s' + i : '')), `day-${d}-notes`, `day-${d}-lab`, ...Array.from({ length: acts }, (_, i) => `day-${d}-lab-${i + 1}`), `day-${d}-quiz`, `day-${d}-quiz-tk`]) { await go(staff, h); await look(staff, 'staff ' + h); }
  // 3. their work goes to the staff record; a trainee in the same browser has their own
  await staff.evaluate(() => { IPApp.P.days[5] = Object.assign({ seen: [], act: {}, tk: {} }, IPApp.P.days[5], { kc: { best: 95 } }); IPApp.P.rev++; IPApp.persist(); IPSession.saved(); return IPSession.push(); });
  assert.equal(JSON.parse(store.get('ipstaff:' + key)).state.days[5].kc.best, 95); await staff.close();
  const tr = await visit(c, { ...who, p: T });
  assert.equal(await tr.evaluate(() => lshStaff.on()), false); assert.equal(await tr.evaluate(() => !!(IPApp.P.days[5] || {}).kc), false, 'a trainee sees the staff work'); await go(tr, 'day-3'); await tr.waitForTimeout(200);
  assert.match(await tr.evaluate(() => document.body.innerText), /🔒|locked|opens (once|when|after)/i, 'a trainee\'s Day 3 is open'); await tr.close();
  const ad = await visit(await context(), { r: 'a', n: 'Ana', p: ST });
  for (const h of ['overview', 'admin', 'admin-rank', 'admin-people', 'admin-rubric', 'admin-control', 'day-2']) { await go(ad, h); await ad.waitForTimeout(400); await look(ad, 'admin ' + h); if (h === 'admin') assert.match(await ad.evaluate(() => document.body.innerText), /Only Staff/); }
  await b.close(); srv.close();
  if (errs.length || bad.size) { console.error([...new Set(errs.map((e) => 'page error: ' + e)), ...bad].slice(0, 60).join('\n')); process.exit(1); }
  console.log(`OK: ${n} pages as staff and as an admin: nothing a trainer runs, and records apart from the trainees'.`); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
