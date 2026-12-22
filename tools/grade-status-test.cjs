// 🔑 Admin → Autograders: /api/grade/status checks the key with Claude, not only that it is set.
// The Worker is imported in Node and Claude is stubbed (globalThis.fetch), so no key and no network are used.
// Checks:
//  1. a key Claude accepts (GET /v1/models 200) → state "connected", configured; the call carries x-api-key and anthropic-version;
//  2. a key Claude refuses (401, and 403) → state "refused", not configured;
//  3. Claude unreachable (a network error) or answering 5xx → "unchecked", never "refused";
//  4. no key → "no-key"; no key but AI_GATEWAY_SECRET → "gateway"; neither calls Claude;
//  5. the answer is kept: a second status within 5 minutes doesn't ask again, after 5 minutes it does; "unchecked" is asked
//     again after 30 s; a replaced key is checked afresh;
//  6. a grading refused for the key (the SDK's 401) marks it refused at once;
//  7. the key never appears in a reply.
// Usage: node tools/grade-status-test.cjs   (from the repository root; npm install first)
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const fails = []; const check = (ok, m) => { console.log((ok ? 'PASS ' : 'FAIL ') + m); if (!ok) fails.push(m); };
  const realFetch = globalThis.fetch, realNow = Date.now;
  let now = realNow(); Date.now = () => now;
  let answer = () => new Response('{"data":[]}', { status: 200 });   // what "Claude" answers
  let calls = [];
  globalThis.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input.url;
    const h = new Headers((init && init.headers) || (input && input.headers) || {});
    calls.push({ url, key: h.get('x-api-key'), version: h.get('anthropic-version'), method: (init && init.method) || (input && input.method) || 'GET' });
    return answer(url);
  };
  const worker = (await import(pathToFileURL(path.resolve('worker/index.js')).href)).default;
  const status = async (env) => {
    const r = await worker.fetch(new Request('https://ip.example/api/grade/status'), env);
    const text = await r.text();
    return { j: JSON.parse(text), text };
  };
  const K = (n) => 'sk-test-' + n + '-' + Math.random().toString(36).slice(2);

  // 1. accepted
  let key = K('good'); calls = [];
  let s = await status({ ANTHROPIC_API_KEY: key });
  check(s.j.state === 'connected' && s.j.configured === true && s.j.via === 'claude', `an accepted key reads connected (${s.text})`);
  check(calls.length === 1 && /^https:\/\/api\.anthropic\.com\/v1\/models/.test(calls[0].url) && calls[0].method === 'GET', 'it asks GET /v1/models once');
  check(calls[0] && calls[0].key === key && calls[0].version === '2023-06-01', 'with x-api-key and anthropic-version: 2023-06-01');
  check(!s.text.includes(key), 'the reply never carries the key');
  // 5. kept for 5 minutes
  calls = []; now += 4 * 60 * 1000; s = await status({ ANTHROPIC_API_KEY: key });
  check(calls.length === 0 && s.j.state === 'connected', 'a second status within 5 minutes uses the kept answer');
  now += 2 * 60 * 1000; answer = () => new Response('{"type":"error"}', { status: 401 }); s = await status({ ANTHROPIC_API_KEY: key });
  check(calls.length === 1 && s.j.state === 'refused', 'after 5 minutes it asks again (and sees the key is now refused)');

  // 2. refused: 401 and 403
  for (const code of [401, 403]) {
    answer = () => new Response('{"type":"error"}', { status: code }); calls = [];
    s = await status({ ANTHROPIC_API_KEY: K('bad' + code) });
    check(s.j.state === 'refused' && s.j.configured === false && calls.length === 1, `a ${code} from Claude reads refused, not configured (${s.text})`);
  }

  // 3. couldn't check: a network error, a 500, a 429
  answer = () => { throw new TypeError('network down'); }; key = K('net'); calls = [];
  s = await status({ ANTHROPIC_API_KEY: key });
  check(s.j.state === 'unchecked' && s.j.state !== 'refused', `a network error reads unchecked (${s.text})`);
  calls = []; now += 10 * 1000; await status({ ANTHROPIC_API_KEY: key });
  check(calls.length === 0, 'unchecked is kept for a short while');
  calls = []; now += 31 * 1000; answer = () => new Response('{}', { status: 200 }); s = await status({ ANTHROPIC_API_KEY: key });
  check(calls.length === 1 && s.j.state === 'connected', 'unchecked is asked again after 30 s');
  for (const code of [500, 529, 429]) {
    answer = () => new Response('{}', { status: code });
    s = await status({ ANTHROPIC_API_KEY: K('busy' + code) });
    check(s.j.state === 'unchecked', `a ${code} from Claude reads unchecked, not refused`);
  }
  // a replaced key is checked afresh
  answer = () => new Response('{}', { status: 200 }); const k1 = K('a'); await status({ ANTHROPIC_API_KEY: k1 });
  answer = () => new Response('{}', { status: 401 }); calls = []; s = await status({ ANTHROPIC_API_KEY: K('b') });
  check(calls.length === 1 && s.j.state === 'refused', 'a different key is checked, not given the last key\'s answer');

  // 4. no key / the gateway
  calls = [];
  s = await status({});
  check(s.j.state === 'no-key' && s.j.configured === false && s.j.via === null, `no key reads no-key (${s.text})`);
  s = await status({ ANTHROPIC_API_KEY: '   ', AI_GATEWAY_SECRET: 'gw' });
  check(s.j.state === 'gateway' && s.j.configured === true && s.j.via === 'portal-gateway', `no key with the gateway secret reads gateway (${s.text})`);
  check(calls.length === 0, 'neither asks Claude');

  // 6. a grading refused for the key marks it refused at once
  answer = () => new Response('{}', { status: 200 }); key = K('grade'); await status({ ANTHROPIC_API_KEY: key });
  answer = (url) => /\/v1\/messages/.test(url)
    ? new Response(JSON.stringify({ type: 'error', error: { type: 'authentication_error', message: 'invalid x-api-key' } }), { status: 401, headers: { 'content-type': 'application/json' } })
    : new Response('{}', { status: 200 });
  const day = (globalThis.COURSE && globalThis.COURSE.days || []).find((d) => d.practiceLab && d.practiceLab.activities && d.practiceLab.activities.length);
  if (!day) check(false, 'the course has a Skill Activity to grade');
  else {
    const body = { kind: 'note', day: day.day, id: day.practiceLab.activities[0].id, answer: 'A work note long enough to be graded by the AI grader here.', taskScore: 80 };
    const g = await worker.fetch(new Request('https://ip.example/api/grade', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '1.2.3.4' }, body: JSON.stringify(body) }), { ANTHROPIC_API_KEY: key });
    const gj = await g.json();
    check(gj.error === 'not_configured', `the grading is refused for the key (${JSON.stringify(gj)})`);
    calls = []; s = await status({ ANTHROPIC_API_KEY: key });
    check(s.j.state === 'refused' && calls.length === 0, 'and Admin reads refused at once, without waiting for the kept answer to run out');
  }

  globalThis.fetch = realFetch; Date.now = realNow;
  console.log(fails.length ? `\n${fails.length} failed` : '\nall passed');
  process.exit(fails.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
