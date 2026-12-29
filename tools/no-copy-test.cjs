// 🛡 No copying or screenshots for a signed-in trainee (js/lsh-no-copy.js, wired by js/lsh-no-copy-wire.js).
// The static site is served here and the Worker's /api/* is stubbed, so no wrangler, secrets or network are used.
// Checks:
//  1. a trainee session (ip.traineeToken) puts a watermark with the trainee's name over the course; copy and right-click on
//     lesson text are prevented; the Knowledge Check's written Takeaway still takes typing and paste;
//  2. Sign out lifts it;
//  3. a trainer session (ip.adminToken) has no watermark and can copy; nobody signed in, the same.
// Usage: node tools/no-copy-test.cjs   (from the repository root; PORT to change the port, default 9920)
const { chromium } = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const PORT = +process.env.PORT || 9920;
const NAME = 'Ana Cruz';
const ID = 'ana-cruz--B010526';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };

function api(p, body) {
  if (p === '/api/auth/status') return { secure: true, portalOnly: false, portalSecret: true };
  if (p === '/api/storage/get') {
    if (body.key === 'trainee:' + ID) return { value: JSON.stringify({ id: ID, name: NAME, batch: 'B010526', approved: true, dayProgress: {} }) };
    return { value: null };
  }
  return { ok: true };
}
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname.startsWith('/api/')) {
    let b = ''; req.on('data', (c) => { b += c; });
    req.on('end', () => { let j = {}; try { j = JSON.parse(b || '{}'); } catch (e) {} res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(api(u.pathname, j))); });
    return;
  }
  const f = path.join(ROOT, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});

const token = (role, sub) => `${role}.${encodeURIComponent(sub)}.${Date.now() + 8 * 3600 * 1000 - 60000}.sig`;
const copyPrevented = (page, sel) => page.evaluate((s) => { const e = new ClipboardEvent('copy', { bubbles: true, cancelable: true }); document.querySelector(s).dispatchEvent(e); return e.defaultPrevented; }, sel);
const menuPrevented = (page, sel) => page.evaluate((s) => { const e = new MouseEvent('contextmenu', { bubbles: true, cancelable: true }); document.querySelector(s).dispatchEvent(e); return e.defaultPrevented; }, sel);
const mark = (page) => page.evaluate(() => { const m = document.getElementById('lsh-no-copy-mark'); return m && m.isConnected ? decodeURIComponent(getComputedStyle(m).backgroundImage) : ''; });

(async () => {
  await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
  const BASE = `http://127.0.0.1:${PORT}`;
  const fails = []; const check = (ok, m) => { console.log((ok ? 'PASS ' : 'FAIL ') + m); if (!ok) fails.push(m); };
  const browser = await chromium.launch();
  const open = async (store, hash) => {
    const ctx = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    await ctx.addInitScript((s) => { for (const k in s) localStorage.setItem(k, s[k]); }, store);
    const page = await ctx.newPage();
    await page.goto(BASE + '/' + (hash || '#day-1'));
    await page.waitForFunction(() => window.state && window.state.view === 'page', null, { timeout: 15000 });
    await page.waitForTimeout(300);
    return page;
  };
  try {
    // 1. a trainee
    const t = await open({ 'ip.traineeToken': token('trainee', ID) });
    await t.waitForFunction(() => window.state.trainee && window.state.trainee.name, null, { timeout: 8000 }).catch(() => {});
    check((await mark(t)).includes(NAME), 'a trainee sees a watermark with their name');
    const text = await t.evaluate(() => { const el = [...document.querySelectorAll('#app h1, #app h2, #app h3, #app p')].find((e) => e.textContent.trim()); if (el) el.id = el.id || 'nc-text'; return el ? '#' + el.id : ''; });
    check(!!text && await copyPrevented(t, text), 'copying lesson text is prevented for a trainee');
    check(!!text && await menuPrevented(t, text), 'right-click on lesson text is prevented for a trainee');
    // a printed page shows none of the course
    await t.emulateMedia({ media: 'print' });
    const plainPrint = await t.evaluate(() => getComputedStyle(document.getElementById('app')).display);
    // 🖨 a trainee's own scorecard (🏅 My Scorecard) prints: its Print button calls lshNoCopy.printOwn (watermark and all);
    // printing anything else stays blank, and is blank again once that print is over
    await t.emulateMedia({ media: 'screen' });
    await t.waitForFunction(() => window.LSHScorecard && /🖨 Print/.test(LSHScorecard.mineHtml()), null, { timeout: 15000 }).catch(() => {});
    await t.emulateMedia({ media: 'print' });
    const own = await t.evaluate(() => {
      const host = document.getElementById('app'), box = document.createElement('div');
      box.innerHTML = window.LSHScorecard ? LSHScorecard.mineHtml() : ''; host.appendChild(box);
      const btn = [...box.querySelectorAll('button')].find((b) => /Print/.test(b.textContent));
      const out = { btn: !!btn }, print0 = window.print;
      window.print = () => { const m = document.getElementById('lsh-no-copy-mark'); out.shown = getComputedStyle(host).display; out.mark = m ? getComputedStyle(m).display : 'none'; };
      if (btn) btn.click();
      window.print = print0; window.dispatchEvent(new Event('afterprint'));
      out.after = getComputedStyle(host).display; box.remove();
      return out;
    });
    await t.emulateMedia({ media: 'screen' });
    check(plainPrint === 'none', 'a printed page shows none of the course for a trainee');
    check(own.btn, "a trainee's My Scorecard has a 🖨 Print button");
    check(!!own.shown && own.shown !== 'none', 'a trainee printing their own scorecard gets it on paper');
    check(!!own.mark && own.mark !== 'none', "a trainee's printed scorecard carries the watermark");
    check(own.after === 'none', 'after printing their scorecard, a printed page is blank again for a trainee');
    // the README says what the 🖨 Print above does (a trainee's own scorecard prints; it doesn't print blank)
    check(!/(scorecard|My Performance)[^.;]{0,40}prints (a )?blank/i.test(fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8')), "README.md says a trainee's own scorecard prints (not a blank page)");
    // the written Takeaway after the Knowledge Check is a textarea the trainee types and pastes into
    await t.goto(BASE + '/#day-1-quiz-tk'); await t.waitForTimeout(400);
    let field = await t.$('#app textarea');
    check(!!field, 'the Takeaway page has a textarea'); if (!field) { await t.evaluate(() => { const a = document.createElement('textarea'); a.id = 'nc-answer'; document.getElementById('app').appendChild(a); }); field = await t.$('#nc-answer'); }
    await field.click(); await field.fill(''); await t.keyboard.type('My answer');
    await t.evaluate(() => navigator.clipboard.writeText(' pasted'));
    await field.press('End'); await t.keyboard.press('Control+V');
    const v = await field.inputValue();
    check(v === 'My answer pasted', 'an answer field still takes typing and paste: ' + JSON.stringify(v));
    check(!(await field.evaluate((el) => { const e = new ClipboardEvent('copy', { bubbles: true, cancelable: true }); el.dispatchEvent(e); return e.defaultPrevented; })), 'copying inside an answer field still works');
    // 2. Sign out
    await t.evaluate(() => window.logout()); await t.waitForTimeout(200);
    check(!(await mark(t)) && !(await t.evaluate(() => document.documentElement.classList.contains('lsh-no-copy'))), 'Sign out lifts the protections');
    await t.context().close();

    // 3. a trainer, and nobody signed in
    const a = await open({ 'ip.adminToken': token('admin', 'admin') });
    check(!(await mark(a)), 'a trainer has no watermark');
    await a.evaluate(() => { const p = document.querySelector('#app p, #app h1, #app h2') || document.body; p.id = p.id || 'nc-text'; });
    check(!(await copyPrevented(a, '#nc-text')), 'a trainer can copy');
    check(!(await menuPrevented(a, '#nc-text')), 'a trainer can right-click');
    await a.context().close();
    const n = await open({});
    check(!(await mark(n)), 'nobody signed in: no watermark');
    await n.context().close();
  } finally {
    await browser.close();
    server.close();
  }
  if (fails.length) { console.log('FAILED:\n - ' + fails.join('\n - ')); process.exit(1); }
  console.log('No-copy test passed');
})().catch((e) => { console.error(e); server.close(); process.exit(1); });
