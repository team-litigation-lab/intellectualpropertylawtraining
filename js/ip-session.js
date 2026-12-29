/* ============================================================
   🔐 The Portal sign-in and the Worker's records, for this static course (the hooks js/portal-gate.js calls)

   js/portal-gate.js is the same file in every LSH course. It expects an engine to provide: state, render(), goto(),
   authStatus(), logout(), setAdminToken(), setTraineeToken() and submitLogin(). This course is a static page that works
   with nobody signed in (progress in localStorage "lsh-ip-progress-v1", as before), so the engine here is small:

     👤 a TRAINEE the LSH Training Portal sends here (?ticket=…) is signed in by the Worker (/api/auth/portal), which writes
        their approved trainee:<id> record. Their progress is then also kept on the Worker:
          progress:<id> = {rev, state: <the whole progress record, as in localStorage>, updatedAt}
          trainee:<id>  = their record, kept current with dayProgress (the field the Portal's program progress and
                          attendance read for every course: {"<day>": {done, doneAt, step, score, modules}}) and lastActive
        so the trainer sees every trainee on the 🏅 Scorecards, by batch. The newer copy wins (rev): work done here while
        signed out (or offline) is sent up at the next sign-in; a newer copy on the Worker replaces this browser's.
        Anything that fails to save is sent again on the next change, when the browser is back online, or on a minute's tick.
     🛡 an ADMIN signs in with the admin password (Admin → the sign-in card) or from the Portal's admin ticket.
     Nobody signed in: the course works exactly as before, from this browser only.

   A trainee is never signed out for being idle (30 days, renewed while a page is open); an admin's session lasts until 8 hours
   with no activity, as on every LSH course.
   index.html hands in IPApp (P, setP, route, …); everything here waits for it.
   ============================================================ */
(function () {
  "use strict";
  const PORTAL_HOME = "https://cm-training-activity.pages.dev/";
  const TITLE = "Intellectual Property Law Training";
  const TOK = { admin: "ip.adminToken", trainee: "ip.traineeToken" };
  const store = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} };
  const stored = (k) => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  const A = () => window.IPApp;

  const state = window.state = {
    view: "boot", secure: true, portalOnly: false, portalSecret: false,
    adminToken: "", authToken: "", isAdmin: false, traineeId: "", trainee: null, resumePending: false,
  };

  /* ---------- the Worker ---------- */
  const online = () => /^https?:$/.test(location.protocol);
  async function api(path, body) {
    const h = { "Content-Type": "application/json" }, tok = state.adminToken || state.authToken;
    if (tok) h.Authorization = "Bearer " + tok;
    const r = await fetch(path, { method: "POST", headers: h, body: JSON.stringify(body || {}) });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && path.startsWith("/api/storage")) { await logout(); throw new Error("Sign-in required"); }
    if (r.status === 403 && j.code === "access-offboarded") { await logout(); stopCard(j.error, j.code); throw new Error(j.error || "Access revoked"); }
    if (!r.ok) throw new Error(j.error || "Request failed (" + r.status + ")");
    return j;
  }
  window.api = api;   // js/lsh-scorecard.js saves the trainer's feedback through it
  const kvGet = async (key) => { const j = await api("/api/storage/get", { key }); try { return j.value ? JSON.parse(j.value) : null; } catch (e) { return null; } };
  const kvSet = (key, value) => api("/api/storage/set", { key, value: JSON.stringify(value) });

  /* ---------- tokens: "<role>.<subject>.<expiry>.<hmac>" ---------- */
  const SESSION_IDLE_MS = 8 * 3600 * 1000, TRAINEE_SESSION_MS = 30 * 24 * 3600 * 1000, SESSION_RENEW_MS = 5 * 60 * 1000;
  const tokenExp = (t) => { const p = String(t || "").split("."); return p.length === 4 ? Number(p[2]) || 0 : 0; };
  const tokenSubject = (t) => { const p = String(t || "").split("."); return p.length === 4 ? decodeURIComponent(p[1]) : ""; };
  function setAdminToken(tok) { state.adminToken = tok || ""; state.isAdmin = !!tok; store(TOK.admin, state.adminToken); if (A() && tok) A().trainer(true); }
  function setTraineeToken(tok) { state.authToken = tok || ""; state.traineeId = tokenSubject(tok); store(TOK.trainee, state.authToken); }
  let renewing = false;
  async function renewSession() {
    if (renewing || !state.secure || !online()) return;
    renewing = true;
    try {
      for (const [tok, set] of [[state.adminToken, setAdminToken], [state.authToken, setTraineeToken]]) {
        if (!tok) continue;
        const left = tokenExp(tok) - Date.now();
        const life = tok[0] === "t" ? TRAINEE_SESSION_MS : SESSION_IDLE_MS;   // how long a fresh one lasts (worker/lsh-storage.js sessionHours)
        if (left <= 0) { await logout(); return; }
        if (left < life - SESSION_RENEW_MS || left > life) {
          const r = await fetch("/api/auth/refresh", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok }, body: "{}" });
          if (r.status === 401) { await logout(); return; }
          const j = await r.json().catch(() => ({}));
          if (r.status === 403 && j.code === "access-offboarded") { await logout(); stopCard(j.error, j.code); return; }
          if (j.token && (state.adminToken === tok || state.authToken === tok)) set(j.token);
        }
      }
    } catch (e) { /* offline: the next tick tries again */ } finally { renewing = false; }
  }
  setInterval(renewSession, 60 * 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) renewSession(); });

  /* ---------- the hooks js/portal-gate.js calls ---------- */
  async function authStatus() {
    if (!online()) { state.secure = false; return; }
    try { const j = await (await fetch("/api/auth/status", { method: "POST" })).json(); state.secure = !!j.secure; state.portalOnly = !!j.portalOnly; state.portalSecret = !!j.portalSecret; }
    catch (e) { /* no Worker here (a static preview): keep the defaults */ }
  }
  async function logout() {
    const was = state.isAdmin;
    setAdminToken(""); setTraineeToken(""); state.trainee = null; state.isAdmin = false; state.paused = false;
    if (A() && was) A().trainer(false);
    render();
  }
  function render() { if (A()) A().route(); }
  // after the admin password: back to the page they were on (the sign-in card shows on Admin)
  function goto() { if (/^#admin/.test(location.hash)) render(); else location.hash = "#admin"; }
  // the Portal's ticket has been checked and the Worker has written the trainee's record: read it in
  async function submitLogin() { if (state.authToken) { await loadTrainee(); render(); } }
  Object.assign(window, { authStatus, logout, render, goto, submitLogin, setAdminToken, setTraineeToken });

  /* ---------- the trainee's records ---------- */
  const blocked = (t) => !!(t && (t.rejected || t.archived || t.approved === false));
  async function loadTrainee() {
    if (!state.traineeId || !state.authToken) return;
    let rec = null, prog = null;
    try { rec = await kvGet("trainee:" + state.traineeId); } catch (e) { return; }   // offline: this browser's copy only
    try { prog = await kvGet("progress:" + state.traineeId); } catch (e) {}
    state.trainee = rec || { id: state.traineeId, name: state.traineeId, dayProgress: {} };
    if (blocked(state.trainee)) { state.paused = true; return; }
    state.paused = false;
    const app = A(); if (!app) return;
    const P = app.P, id = state.traineeId, server = prog && prog.state && typeof prog.state === "object" ? prog.state : null;
    // whose work this browser holds: a different trainee's is set aside for the server's copy; work done while signed out
    // (no owner yet) is theirs, and the newer copy wins
    if (P.owner && P.owner !== id) app.setP(server ? Object.assign({}, server, { owner: id }) : { rev: 0, batch: "", days: {}, final: null, owner: id });
    else if (server && (server.rev || 0) > (P.rev || 0)) app.setP(Object.assign({}, server, { owner: id }));
    else { P.owner = id; dirty = true; }
    app.P.owner = id;
    if (state.trainee.batch) app.P.batch = state.trainee.batch;
    try { app.persist(); } catch (e) {}
    dirty = true; push();
    api("/api/checkin", { training: TITLE }).catch(() => {});
  }

  /* ---------- 💾 saving to the Worker (as well as this browser) ---------- */
  let dirty = false, timer = null, busy = false;
  function saved() { if (!state.traineeId || !state.authToken || state.paused) return; dirty = true; clearTimeout(timer); timer = setTimeout(push, 1500); }
  async function push() {
    if (busy || !dirty || !state.traineeId || !state.authToken || state.paused || !online() || !A()) return;
    busy = true; dirty = false;
    const P = A().P, id = state.traineeId, now = new Date().toISOString();
    try {
      await kvSet("progress:" + id, { rev: P.rev || 0, state: JSON.parse(JSON.stringify(P)), updatedAt: now });
      const t = Object.assign({}, state.trainee || { id }, { dayProgress: dayProgress(P), lastActive: now });
      await kvSet("trainee:" + id, t); state.trainee = t;
    } catch (e) { dirty = true; }
    busy = false;
  }
  setInterval(push, 60 * 1000);
  addEventListener("online", () => push());
  addEventListener("pagehide", () => { if (dirty) push(); });
  // the day's progress as every LSH course keeps it for the Portal: done = its Knowledge Check passed (the course's own day
  // pass rule, which opens the next day), step = slides seen, score = the day's score on the 🏅 Scorecard
  function dayProgress(P) {
    const out = {}, S = window.IPScore;
    (A().D || []).forEach((d) => {
      const x = (P.days || {})[d.day] || {}, kc = x.kc && x.kc.best, pass = typeof kc === "number" && kc >= A().PASS;
      const mods = {}; if ((x.seen || []).length >= d.slides.length) mods.slides = true; if (pass) mods.kc = true;
      Object.keys(x.act || {}).forEach((k) => { mods[k] = true; });
      const prev = ((state.trainee || {}).dayProgress || {})[d.day] || {};
      const sc = S ? S.dayScore(d, P) : null;
      out[d.day] = Object.assign({ done: pass, step: (x.seen || []).length, modules: mods }, sc != null ? { score: sc } : {}, pass ? { doneAt: prev.doneAt || (x.kc && x.kc.at) || new Date().toISOString() } : {});
    });
    return out;
  }

  /* ---------- the top bar: who is signed in, and Sign out ---------- */
  function navHtml() {
    const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    if (state.isAdmin) return `<button type="button" class="ipss-out" title="Signed in as a trainer" onclick="logout()">🛡 Sign out</button>`;
    if (state.traineeId) return `<button type="button" class="ipss-out" title="Signed in as ${esc((state.trainee && (state.trainee.fullName || state.trainee.name)) || state.traineeId)}${state.paused ? " (access paused: progress kept in this browser only)" : ": your progress saves to your account"}. Sign out." onclick="logout()">👤 Sign out</button>`;
    return "";
  }

  /* ---------- 🚫 a sign-in that didn't work, or an access the Portal revoked ----------
     Shown over the course, so a trainee isn't left working signed out (their work would stay in this browser and their
     trainer would never see it) and a revoked trainee can't go on using the course. */
  function stopCard(msg, code) {
    if (document.getElementById("ipss-stop")) return;
    const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    const revoked = code === "access-offboarded";
    const d = document.createElement("div");
    d.id = "ipss-stop"; d.setAttribute("role", "alertdialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "ipss-stop-h");
    d.style.cssText = "position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(8,18,38,.92);font-family:'IBM Plex Sans',Arial,Helvetica,sans-serif";
    d.innerHTML = `<div style="max-width:440px;width:100%;background:#fff;color:#0f172a;border-radius:12px;border-top:4px solid ${revoked ? "#dc2626" : "#f97316"};padding:28px;box-shadow:0 30px 80px rgba(0,0,0,.5)">`
      + `<h2 id="ipss-stop-h" style="margin:0 0 10px;font-size:20px;font-weight:900">${revoked ? "🚫 Access revoked" : "⚠️ You're not signed in"}</h2>`
      + `<p style="margin:0 0 18px;font-size:16px;font-weight:600;line-height:1.45">${esc(msg || "We couldn't sign you in from the LSH Training Portal. Open the program from the Portal again.")}</p>`
      + `<a href="${PORTAL_HOME}" style="display:inline-block;background:#1E2340;color:#fff;font-weight:800;font-size:16px;text-decoration:none;padding:11px 18px;border-radius:8px">← Back to the LSH Training Portal</a></div>`;
    document.body.appendChild(d);
    const a = d.querySelector("a"); if (a) a.focus();
  }

  /* ---------- boot: after index.html's script has drawn the first page ---------- */
  async function boot() {
    state.adminToken = stored(TOK.admin); state.isAdmin = !!state.adminToken;
    const t = stored(TOK.trainee); if (t) setTraineeToken(t);
    if (A() && state.isAdmin) A().trainer(true);
    if (online()) {
      try { await window.portalGate.init(); } catch (e) {}   // asks /api/auth/status, then signs in whoever came from the Portal
      await renewSession();
      // no MASTER_ADMIN_PASSWORD on the Worker yet: the records are off (the Worker fails closed), so nobody is made an admin
      if (state.traineeId && state.authToken && !state.isAdmin) await loadTrainee();
      try { if (new URL(location.href).searchParams.get("admin") === "1" && !/^#admin/.test(location.hash)) location.hash = "#admin"; } catch (e) {}
    }
    state.view = "page";
    render();
    // the Portal sent a sign-in link that didn't sign anyone in (used, expired, revoked, a secret mismatch): say so
    const failed = window.portalGate && window.portalGate.failed;
    if (failed && !state.traineeId && !state.isAdmin) stopCard(failed.error, failed.code);
    // js/portal-gate.js covers the page while a Portal sign-in settles: the page is drawn, so the cover comes off
    setTimeout(() => { [].forEach.call(document.documentElement.children, (el) => { if (el.tagName === "DIV" && el.style.zIndex === "2147483000") el.remove(); }); }, 150);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else setTimeout(boot, 0);

  window.IPSession = { api, kvGet, kvSet, saved, push, navHtml, loadTrainee, PORTAL_HOME, get signedIn() { return !!(state.traineeId && state.authToken); } };
})();
