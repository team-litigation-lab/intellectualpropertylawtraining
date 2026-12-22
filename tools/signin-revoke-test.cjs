// 🚫 Sign-in from the Portal and revoked access, against `wrangler dev` (needs MASTER_ADMIN_PASSWORD and PORTAL_SSO_SECRET set).
// Checks:
//  1. A Portal ticket that doesn't sign anyone in (already used, or a trainee on access:blocked) shows a card saying why,
//     over the course, instead of the course signed out.
//  2. A trainee revoked while signed in loses the session: reads, saves and the renewal are refused (403 access-offboarded),
//     and the open page shows "Access revoked".
// Usage: BASE=http://127.0.0.1:8787 PASS=<admin password> SSO=<portal secret> node tools/signin-revoke-test.cjs
const { chromium } = require('playwright');
const crypto = require('node:crypto');
const BASE = (process.env.BASE || 'http://127.0.0.1:8787').replace(/\/$/, '');
const PASS = process.env.PASS || 'test-pass';
const SSO = process.env.SSO || 'test-sso';
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (first, last, batch) => {
  const body = b64u(JSON.stringify({ first, last, b: batch, exp: Date.now() + 4 * 60 * 1000, p: 'INTELLECTUAL PROPERTY LAW' }));
  return body + '.' + b64u(crypto.createHmac('sha256', 'portal-sso:' + SSO).update(body).digest());
};
const post = async (path, body, tok) => {
  const r = await fetch(BASE + path, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, tok ? { Authorization: 'Bearer ' + tok } : {}), body: JSON.stringify(body || {}) });
  return { status: r.status, j: await r.json().catch(() => ({})) };
};

(async () => {
  const fail = []; const bad = (m) => fail.push(m);
  const admin = (await post('/api/auth/admin', { passphrase: PASS })).j.token;
  if (!admin) throw new Error('admin sign-in failed: set PASS to the Worker\'s MASTER_ADMIN_PASSWORD');
  const block = (ids) => post('/api/storage/set', { key: 'access:blocked', value: JSON.stringify({ ids }) }, admin);
  await block({});
  const browser = await chromium.launch();
  const stamp = Date.now().toString(36).replace(/\d/g, '');
  const cardText = async (page) => page.waitForSelector('#ipss-stop', { timeout: 8000 }).then(() => page.textContent('#ipss-stop')).catch(() => '');

  // 1a. a ticket that was already used
  const t1 = ticket('Una', 'Used' + stamp, 'B010526');
  const first = await (await browser.newContext()).newPage();
  await first.goto(BASE + '/?ticket=' + encodeURIComponent(t1));
  await first.waitForFunction(() => window.IPSession && window.IPSession.signedIn, null, { timeout: 15000 }).catch(() => bad('a good Portal ticket did not sign the trainee in'));
  const again = await (await browser.newContext()).newPage();
  await again.goto(BASE + '/?ticket=' + encodeURIComponent(t1));
  const used = await cardText(again);
  if (!/already used/i.test(used) || !/Back to the LSH Training Portal/.test(used)) bad('a used Portal ticket shows no card saying why: ' + JSON.stringify(used));
  else console.log('• a used sign-in link shows why, with the way back to the Portal');

  // 2. revoked while signed in: the session ends on its next request
  const id = await first.evaluate(() => state.traineeId);
  const tok = await first.evaluate(() => state.authToken);
  await block({ [id]: { why: 'offboarded', by: 'test' } });
  await new Promise((r) => setTimeout(r, 61000));   // the Worker re-reads the block list at most once a minute
  const g = await post('/api/storage/get', { key: 'trainee:' + id }, tok);
  const s = await post('/api/storage/set', { key: 'progress:' + id, value: '{}' }, tok);
  const f = await post('/api/auth/refresh', {}, tok);
  if ([g, s, f].some((x) => x.status !== 403 || x.j.code !== 'access-offboarded')) bad(`a revoked trainee's session still works: get ${g.status}, set ${s.status}, refresh ${f.status}`);
  else console.log('• a revoked trainee\'s reads, saves and renewal are refused (403 access-offboarded)');
  await first.evaluate(() => window.IPSession.kvGet('trainee:' + state.traineeId).catch(() => {}));
  const rev = await cardText(first);
  if (!/Access revoked/.test(rev)) bad('the open page of a revoked trainee does not show "Access revoked": ' + JSON.stringify(rev));
  else if (await first.evaluate(() => !!(state.traineeId || state.authToken))) bad('the revoked trainee is still signed in on the open page');
  else console.log('• the open page signs the revoked trainee out and shows "Access revoked"');

  // 1b. a Portal ticket for a trainee on the block list
  const blocked = await (await browser.newContext()).newPage();
  await blocked.goto(BASE + '/?ticket=' + encodeURIComponent(ticket('Una', 'Used' + stamp, 'B010526')));
  const b = await cardText(blocked);
  if (!/Access revoked/.test(b)) bad('a revoked trainee coming from the Portal sees no "Access revoked" card: ' + JSON.stringify(b));
  else console.log('• a revoked trainee coming from the Portal sees "Access revoked"');

  await block({});
  await browser.close();
  if (fail.length) { console.log('FAILED:\n - ' + fail.join('\n - ')); process.exit(1); }
  console.log('Sign-in and revoke test passed');
})().catch((e) => { console.error(e); process.exit(1); });
