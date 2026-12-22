/* ============================================================
   🧪 The Practice Lab (the IP Desk): each Skill Activity is worked one step at a time, in the app where it happens

   The LSH Practice Lab layout (the same as the sibling LSH courses' labs), one screen on laptops and up:
     breadcrumb row   ← Back to the Practice Lab · PRACTICE LAB · DAY N · ACTIVITY K OF M · title · Return to Day N
     left sidebar     the day's activities (number, title, Not started / In progress / score), the Knowledge Check,
                      🧪 Every activity
     the stage        centered title; 🎯 Scenario 1 of 1 · ‹ Step N of M › · Score so far
                      left  📁 the case file: the assignment, the activity's exhibits and the matter cover sheet as
                            paper, paged; lines the current step's prompt names are highlighted
                      right a browser window on the app the current step belongs to (the "app" of each task in
                            content/dayN.json): Mail, Doc Hub, Case Notes, Calendar, Time & Billing, Tasks, Phone, or a
                            simulated site (Mark Search, Records Status, Fees, Copyright Portal, Assignment
                            Recordation) on the course's own fictional data. Its left nav opens any other app to look
                            something up. YOUR MOVE at the foot of the page asks the step's question with its answer
                            controls; after an answer, the explanation and Next step.
     the last step    the reply to Atty. Raman with the work note (the AI Grader: drawGrader from index.html,
                      unchanged), in the Mail window.
   Task kinds: mc, multi and order (the original skill tasks), fields (typed entries, each checked against its rule,
   "re", after tidy()) and number (a figure within "tol"). Each task is worth 1; an order task or a fields task earns
   its share of items in place / fields right. When the last task is done the activity's score is saved exactly as
   before: P.days[n].act[activityId] = {score, attempts, at}.
   Lab conveniences (read mail, docket and note entries, the attempt in progress, the step and paper open) are kept per
   browser in localStorage "lsh-ip-desk-v1"; losing them never touches a score.
   index.html hands in its helpers (IPDesk.home(d, kit), IPDesk.activity(d, k, kit)).
   ============================================================ */
(function () {
  "use strict";
  const SKEY = "lsh-ip-desk-v1", TODAY = "12/03/2026";
  let MEM = {};
  try { MEM = JSON.parse(localStorage.getItem(SKEY) || "{}") || {}; } catch (e) { MEM = {}; }
  const persist = () => { try { localStorage.setItem(SKEY, JSON.stringify(MEM)); } catch (e) {} };
  const W = (id) => { const w = (MEM[id] ||= {}); w.read ||= []; w.docket ||= []; w.notes ||= []; w.time ||= []; w.view ||= {}; return w; };

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const two = (n) => String(n).padStart(2, "0");
  const course = () => window.COURSE || { days: [] };
  const FITQ = "(min-width:1001px) and (min-height:480px)";
  const fitMode = () => window.matchMedia && matchMedia(FITQ).matches;

  /* ---------- checking typed work: the same tidy() as scripts/build_course.py ---------- */
  function tidy(s) {
    s = String(s ?? "").toLowerCase().replace(/[‐-―−]/g, "-").replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
      .replace(/\s+/g, " ").trim().replace(/\s+-\s*|\s*-\s+/g, " - ");
    return /\b(inc|co|llc|ltd)\.$/.test(s) ? s : s.replace(/[.;]$/, "");
  }
  const fieldOk = (f, v) => { try { return new RegExp(f.re, "i").test(tidy(v)); } catch (e) { return false; } };
  const parseNum = (v) => { const s = String(v ?? "").replace(/[$,\s]|hours?|hrs?|days?|years?|yrs?/gi, ""); return s === "" ? NaN : Number(s); };
  const money = (n) => "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(+n) ? 0 : 2, maximumFractionDigits: 2 });
  const fmtNum = (t, n) => t.unit === "$" ? money(n) : t.unit === "year" ? String(n) : t.unit ? `${n} ${t.unit}` : String(n);

  /* ---------- dates ---------- */
  const pd = (s) => { const m = String(s || "").match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/); if (!m) return null; const y = +m[3] < 100 ? 2000 + +m[3] : +m[3]; return new Date(Date.UTC(y, +m[1] - 1, +m[2])); };
  const fd = (dt) => dt ? `${two(dt.getUTCMonth() + 1)}/${two(dt.getUTCDate())}/${dt.getUTCFullYear()}` : "";
  const dayDiff = (a, b) => Math.round((b - a) / 864e5);
  const addTo = (dt, n, unit) => { const x = new Date(dt.getTime()); if (unit === "days") x.setUTCDate(x.getUTCDate() + n); else { const day = x.getUTCDate(); x.setUTCDate(1); x.setUTCMonth(x.getUTCMonth() + (unit === "years" ? 12 * n : n)); const last = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate(); x.setUTCDate(Math.min(day, last)); } return x; };
  const TODAY_D = pd(TODAY);

  /* ---------- the apps ---------- */
  const APPS = {
    mail: { icon: "✉️", name: "Mail", work: "Draft reply" },
    phone: { icon: "📞", name: "Phone", work: "On the line" },
    docs: { icon: "📄", name: "Doc Hub", work: "Working memo" },
    notes: { icon: "🗒️", name: "Case Notes", work: "New Case Note" },
    calendar: { icon: "📅", name: "Calendar", work: "Docket entry" },
    time: { icon: "⏱️", name: "Time & Billing", work: "New time entry" },
    tasks: { icon: "✔️", name: "Tasks", work: "Work list" },
    marks: { icon: "🔤", name: "Mark Search", site: "Federal Mark Search", work: "Search packet" },
    status: { icon: "🔎", name: "Records Status", site: "IP Records Status", work: "Status log" },
    fees: { icon: "💵", name: "Fees", site: "Official Fee Schedules", work: "Fee worksheet" },
    copyright: { icon: "©️", name: "Copyright Portal", site: "Copyright Registration Portal", work: "Application draft" },
    assign: { icon: "📜", name: "Recordation", site: "Assignment Recordation", work: "Cover sheet" },
  };
  const ALWAYS = ["mail", "docs", "notes", "calendar", "time", "tasks"], SITES = ["marks", "status", "fees"];
  const KIND = { mc: "Choose one", multi: "Select all that apply", order: "Put in order", fields: "Type the entry", number: "Work out the figure" };

  /* ---------- the documents ---------- */
  const shortName = (L) => String(L.caseFile.client).split(/[\s,]/)[0];
  function docKind(x) {
    const t = `${x.label}\n${String(x.content).slice(0, 400)}`;
    if (/UNITED STATES PATENT|OFFICE ACTION SUMMARY|USPTO TRADEMARK STATUS/i.test(t)) return "uspto";
    if (/AGREEMENT|CONTRACT SUMMARY/i.test(t) && !/^\s*(from|email)/im.test(String(x.content).slice(0, 80))) return "contract";
    if (/\bintake\b/i.test(x.label)) return "form";
    if (/docket/i.test(x.label)) return "docket";
    if (/^\s*(e-?mail|from:)/im.test(String(x.content).slice(0, 120)) || /e-?mail/i.test(x.label)) return "letter";
    return "memo";
  }
  const KIND_HEAD = {
    uspto: (x) => `<div class="pp-lh us"><span class="pp-seal" aria-hidden="true">★</span><div><b>United States Patent and Trademark Office</b><small>Simulated record for training · fictional matter</small></div></div>`,
    contract: (x, L) => `<div class="pp-lh ct"><b>Agreement on file</b><small>${esc(L.caseFile.client)} · copy in the Doc Hub</small></div>`,
    form: (x, L) => `<div class="pp-lh fm"><b>Raman IP Law Group</b><small>Client intake · ${esc(L.caseFile.client)}</small></div>`,
    docket: (x, L) => `<div class="pp-lh dkt"><b>Raman IP Law Group · Docket</b><small>${esc(L.caseFile.client)}</small></div>`,
    letter: (x, L) => `<div class="pp-lh lt"><b>Correspondence</b><small>Saved to the matter from Mail · ${esc(L.caseFile.client)}</small></div>`,
    memo: (x, L) => `<div class="pp-lh mm"><b>Raman IP Law Group</b><small>Confidential · prepared for Atty. Priya Raman</small></div>`,
  };
  function bodyHTML(text, hl) {
    const lines = String(text).split("\n"), out = [];
    const H = (raw) => hl && hl(raw) ? ' class="hl"' : "";
    let list = null, table = null;
    const flush = () => { if (list) { out.push(`<ul>${list.join("")}</ul>`); list = null; } if (table) { out.push(`<table>${table.join("")}</table>`); table = null; } };
    lines.forEach((raw) => {
      const l = raw.replace(/\s+$/, "");
      if (!l.trim()) { flush(); out.push('<div class="sp"></div>'); return; }
      if (/^\s*\|.*\|\s*$/.test(l)) {
        if (list) { out.push(`<ul>${list.join("")}</ul>`); list = null; }
        const cells = l.trim().slice(1, -1).split("|").map((c) => c.trim());
        table ||= []; const th = table.length === 0;
        table.push(`<tr${H(l)}>${cells.map((c) => `<${th ? "th" : "td"}>${esc(c)}</${th ? "th" : "td"}>`).join("")}</tr>`); return;
      }
      if (/^\s*-{3,}\s*$/.test(l) || /^-{3,}/.test(l.trim()) && /-{3,}$/.test(l.trim())) { flush(); out.push(l.replace(/-/g, "").trim() ? `<div class="hr"><span>${esc(l.replace(/-+/g, "").trim())}</span></div>` : '<div class="hr"></div>'); return; }
      const li = l.match(/^\s*(?:-|•)\s+(.*)$/);
      if (li) { if (table) { out.push(`<table>${table.join("")}</table>`); table = null; } (list ||= []).push(`<li${H(l)}>${inline(li[1])}</li>`); return; }
      flush();
      const t = l.trim();
      if (t.length < 90 && /[A-Z]/.test(t) && t === t.toUpperCase() && !/^\[/.test(t)) { out.push(`<h4${H(l)}>${esc(t)}</h4>`); return; }
      out.push(`<p${H(l)}>${inline(t)}</p>`);
    });
    flush();
    return out.join("");
  }
  function inline(s) {
    let h = esc(s).replace(/\[x\]/gi, '<span class="ck on" aria-label="checked">☑</span>').replace(/\[ \]/g, '<span class="ck">☐</span>');
    const kv = h.match(/^([A-Za-z][A-Za-z0-9 .'/()&#;-]{1,40}?):\s(.*)$/);
    if (kv && !/^https?$/i.test(kv[1])) h = `<b class="k">${kv[1]}:</b> ${kv[2]}`;
    return h;
  }
  function docHTML(x, L, n, hl) {
    const k = docKind(x);
    return `<article class="pp pp-${k}">${KIND_HEAD[k](x, L)}<h3 class="pp-t">${esc(x.label)}</h3><div class="pp-b">${bodyHTML(x.content, hl)}</div><div class="pp-end">End of document · ${esc(L.caseFile.client)}</div></article>`;
  }
  function coverHTML(d, L, K) {
    const mno = (course().desk?.matters || {})[d.day] || "";
    return `<article class="pp pp-memo"><div class="pp-lh mm"><b>Raman IP Law Group</b><small>Matter cover sheet · ${esc(mno)}</small></div><h3 class="pp-t">${esc(L.caseFile.client)}</h3>
      <div class="pp-b"><p><b class="k">Matter:</b> ${esc(L.caseFile.matter)}</p><p><b class="k">Matter No.:</b> ${esc(mno)}</p><p><b class="k">Responsible attorney:</b> ${esc(K.ATTY)}</p><p><b class="k">Your role:</b> ${esc(L.role)}</p><div class="sp"></div><h4>SITUATION</h4><p>${esc(L.caseFile.summary)}</p></div></article>`;
  }
  function manualHTML() {
    const cv = course().desk?.conventions || [];
    return `<article class="pp pp-memo"><div class="pp-lh mm"><b>Raman IP Law Group</b><small>Desk manual · how this firm files, writes and dockets</small></div><h3 class="pp-t">Desk conventions</h3>
      <div class="pp-b">${cv.map((c) => `<h4>${esc(c.title.toUpperCase())}</h4><p><b class="k">Rule:</b> <code>${esc(c.rule)}</code></p><p>${esc(c.detail)}</p><p><b class="k">Example:</b> <code>${esc(c.example)}</code></p>`).join("")}</div></article>`;
  }

  /* ---------- mail: the assignment, and every e-mail in the exhibits ---------- */
  function parseMail(chunk) {
    const lines = chunk.split("\n");
    let s = -1;
    for (let j = 0; j < Math.min(4, lines.length); j++) if (/^\s*from:/i.test(lines[j])) { s = j; break; }
    if (s < 0) return null;
    const hd = {}; let j = s;
    while (j < lines.length && /^\s*(from|to|cc|date|subject|sent):/i.test(lines[j])) { const m = lines[j].match(/^\s*(\w+):\s*(.*)$/); hd[m[1].toLowerCase()] = m[2].trim(); j++; }
    return { hd, body: lines.slice(j).join("\n").trim() };
  }
  const mailTime = (s) => { const dt = pd(s); if (!dt) return 0; const m = String(s).match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i); let h = m ? +m[1] % 12 + (/pm/i.test(m[3] || "") ? 12 : 0) : 9; return dt.getTime() + (h * 60 + (m ? +m[2] : 0)) * 6e4; };
  function mails(d, a, K) {
    const L = d.practiceLab, out = [];
    const exs = (a.exhibits || []).map((x, i) => ({ x, i }));
    out.push({ id: "assign", from: K.ATTY, to: "You (IP legal assistant)", date: `${TODAY} 9:05 AM`, subject: `${shortName(L)} - ${a.title}`, assign: true, atts: exs.map((e) => e.i),
      body: `Good morning,\n\n${a.brief}\n\nEverything you need is in the Doc Hub (${exs.map((e) => "Exhibit " + (e.x.label.match(/Exhibit\s*([\w()-]+)/i)?.[1] || e.i + 1)).join(", ")}). Work each item in your work queue in the app where it happens, then reply to this e-mail with your work note: what you checked, what you found for each item, and what needs my decision.\n\nThank you,\nPR` });
    exs.forEach(({ x, i }) => String(x.content).split(/\n\s*-{3,}\s*\n/).forEach((chunk, j) => {
      const m = parseMail(chunk); if (!m) return;
      out.push({ id: `x${i}-${j}`, from: m.hd.from || "Unknown", to: m.hd.to || "", cc: m.hd.cc || "", date: m.hd.date || "", subject: m.hd.subject || x.label.replace(/^Exhibit\s*\S+\s*-\s*/i, ""), body: m.body, atts: [i] });
    }));
    return out.sort((p, q) => mailTime(q.date) - mailTime(p.date));
  }
  const who = (s) => String(s).replace(/<[^>]*>/g, "").trim();
  const exLabel = (x, i) => { const m = x.label.match(/^(Exhibit\s*[\w()-]+(?:\s*\(excerpt\))?)/i); return m ? m[1] : `Exhibit ${i + 1}`; };

  /* ---------- fit: each panel fits its box and never scrolls (laptops and up) ----------
     A panel a little too tall eases its type (--k) to no less than 88%, which keeps every line at about 11px or more.
     A panel still too tall is paged instead: its content flows into columns one panel wide, shown one at a time,
     with ◀ Page x of y ▶ under it (a focused field turns to its own page). Phones stack and scroll as usual. */
  const KMIN = 0.88;
  const overflowing = (el) => el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1;
  function unpage(el) {
    if (!el._pz) return;
    el.classList.remove("pz"); ["columnWidth", "columnGap", "columnFill"].forEach((k) => el.style[k] = "");
    el._pz.nav.remove(); el.scrollLeft = 0; el._pz = null;
  }
  function fit(el, min, keep) {
    if (!el || !el.isConnected) return;
    const at = keep ? (el._pz ? el._pz.at : el._at0 || 0) : 0; el._at0 = 0;
    unpage(el);
    el.style.setProperty("--k", 1);
    if (!fitMode() || !el.clientHeight || !overflowing(el)) return;
    const floor = Math.max(KMIN, min || 0);
    el.style.setProperty("--k", floor);
    if (!overflowing(el)) {
      let lo = floor, hi = 1;
      for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; el.style.setProperty("--k", m.toFixed(3)); if (overflowing(el)) hi = m; else lo = m; }
      el.style.setProperty("--k", lo.toFixed(3));
      return;
    }
    el.style.setProperty("--k", 1);
    paginate(el, at);
  }
  function paginate(el, at) {
    const nav = document.createElement("div"), arrows = el.classList.contains("cm-b");   // beside the note's Submit row: arrows only
    nav.className = "pz-nav";
    nav.innerHTML = `<button type="button" class="btn lt sm" data-pz="-1" aria-label="Previous page" title="Previous page">${arrows ? "◀" : "◀ Prev"}</button><span aria-live="polite"></span><button type="button" class="btn pri sm" data-pz="1" aria-label="Next page" title="Next page">${arrows ? "▶" : "Next ▶"}</button>`;
    // the work panel's pager sits in its footer, beside the Complete button, so the item keeps the room
    const host = (el.classList.contains("wk-b") && el.parentElement.querySelector(":scope > .wk-f")) || (el.classList.contains("cm-b") && el.parentElement.querySelector(":scope > .cm-f"));
    if (host) { nav.classList.add("in-f"); host.append(nav); } else el.after(nav);
    el.classList.add("pz");
    const cs = getComputedStyle(el), pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0;
    const cw = el.clientWidth - pl - pr, G = Math.max(pl, pr) + 24;
    el.style.columnWidth = cw + "px"; el.style.columnGap = G + "px"; el.style.columnFill = "auto";
    const pages = Math.max(1, Math.round((el.scrollWidth - pl - pr + G) / (cw + G)));
    const z = (el._pz = { nav, at: 0, pages, step: cw + G });
    const go = (p) => { z.at = Math.max(0, Math.min(pages - 1, p)); el.scrollLeft = z.at * z.step; nav.querySelector("span").textContent = `Page ${z.at + 1} of ${pages}`; nav.querySelector('[data-pz="-1"]').disabled = z.at === 0; nav.querySelector('[data-pz="1"]').disabled = z.at >= pages - 1; };
    z.go = go;
    z.pageOf = (t) => Math.max(0, Math.floor((t.getBoundingClientRect().left - el.getBoundingClientRect().left - pl + el.scrollLeft + 2) / z.step));
    nav.onclick = (e) => { const b = e.target.closest("[data-pz]"); if (b && !b.disabled) go(z.at + +b.dataset.pz); };
    if (!el._pzWired) {
      el._pzWired = true;
      el.addEventListener("focusin", (e) => { const q = el._pz; if (q) q.go(q.pageOf(e.target)); });
      el.addEventListener("scroll", () => { const q = el._pz; if (q && Math.abs(el.scrollLeft - q.at * q.step) > 1) el.scrollLeft = q.at * q.step; });
    }
    if (pages < 2) { unpage(el); return; }
    go(at);
  }
  // turn a paged panel to the page holding an element (new feedback, an error message)
  function showIn(el, target) { const z = el && el._pz; if (z && target) z.go(z.pageOf(target)); }
  /* a document is paged: CSS columns one view wide, moved a page at a time; the type shrinks to one page when it can */
  function pager(view, onPage, sizes) {
    const cols = view.querySelector(".pv-cols"); if (!cols) return;
    const gap = 40;
    const lay = () => {
      const w = cols.clientWidth, n = fitMode() && w > 760 ? 2 : 1;
      cols.style.columnGap = gap + "px"; cols.style.columnWidth = ((w - (n - 1) * gap) / n) + "px"; cols.style.columnCount = String(n);
      return Math.max(1, Math.round((cols.scrollWidth + gap) / (w + gap)));
    };
    let pages = 1;
    const fsz = fitMode() ? sizes || [17, 16.5, 16, 15.5, 15, 14.5, 14, 13.5] : [16];
    // the largest type that fits on one page; failing that, on two; failing that, 14px over as many pages as it takes
    const got = {};
    for (const f of fsz) { cols.style.fontSize = f + "px"; got[f] = pages = lay(); if (pages === 1) break; }
    if (pages > 1 && fitMode()) { const two = fsz.find((f) => got[f] <= 2); cols.style.fontSize = (two || 14) + "px"; pages = lay(); }
    if (!fitMode()) { cols.style.columnWidth = ""; cols.style.columnCount = ""; pages = 1; }
    let at = Math.min(+view.dataset.page || 0, pages - 1);
    const go = (p) => { at = Math.max(0, Math.min(pages - 1, p)); view.dataset.page = at; cols.scrollLeft = 0; cols.style.transform = pages > 1 ? `translateX(${-at * (cols.clientWidth + gap)}px)` : ""; onPage && onPage(at, pages); };
    view._go = go; go(at);
  }

  /* ---------- the lab ---------- */
  let K = null, cur = null, roT = null;
  const onLab = () => !!(cur && document.getElementById("labstage"));
  addEventListener("resize", () => { clearTimeout(roT); roT = setTimeout(() => { if (onLab()) refit(); }, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (onLab()) refit(); });
  // a face that starts loading after the lab is drawn (the papers' type) changes how many pages they take: lay them out again
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", () => { clearTimeout(roT); roT = setTimeout(() => { if (onLab()) refit(); }, 60); });

  const mnoOf = (d) => (course().desk?.matters || {})[d.day] || "";
  const conv = (id) => (course().desk?.conventions || []).find((c) => c.id === id);
  function shell(inner) { K.app.innerHTML = `<section class="band ipd-band lab-band"><div class="wrap">${inner}</div></section>`; }

  // an activity's status for the sidebar and the lab home: Not started, In progress (an attempt under way), or its score
  function actStatus(d, a) {
    const p = K.dp(d.day), r = p.act[a.id], g = p.aig?.[a.id], run = MEM[a.id]?.run, n = a.tasks.length;
    const got = run && run.v ? Object.keys(run.v).filter((j) => +j < n).length : 0;
    if (got && got < n) return { cls: "ip", txt: `In progress · step ${got + 1} of ${n + 1}` };
    if (r) return { cls: "dn", txt: `Score ${r.score}%${g?.score != null ? ` · Note ${g.score}%` : ""}` };
    if (got) return { cls: "ip", txt: `In progress · step ${n + 1} of ${n + 1}` };
    return { cls: "", txt: "Not started" };
  }
  function sideHTML(d, k) {
    const L = d.practiceLab, p = K.dp(d.day), kc = p.kc?.best, kcOk = kc != null && kc >= K.PASS;
    const rows = L.activities.map((a, i) => { const s = actStatus(d, a), on = i + 1 === k;
      return `<li><a class="ls-i ${on ? "on" : ""} ${s.cls}" href="#day-${d.day}-lab-${i + 1}" ${on ? 'aria-current="page"' : ""}><span class="ls-n" aria-hidden="true">${i + 1}</span><span class="ls-t"><b>${esc(a.title)}</b><small>${esc(s.txt)}</small></span></a></li>`; }).join("");
    return `<div class="ls-h" id="lsh">Day ${d.day}’s activities</div><ol class="ls-l" aria-labelledby="lsh">${rows}
      <li><a class="ls-i kc ${kcOk ? "dn" : ""}" href="#day-${d.day}-quiz"><span class="ls-n" aria-hidden="true">${kcOk ? "✓" : "?"}</span><span class="ls-t"><b>Knowledge Check</b><small>${kc != null ? `Best ${kc}%${kcOk ? " · passed" : ` · ${K.PASS}% to pass`}` : `Not started · ${K.PASS}% to pass`}</small></span></a></li></ol>
      <a class="ls-all" href="#practice"><span aria-hidden="true">🧪</span> Every activity</a>`;
  }
  function drawSide() { const s = document.getElementById("labside"); if (s && cur) s.innerHTML = sideHTML(cur.d, cur.k); }
  function frame(d, k, title) {
    const n = d.practiceLab.activities.length, dot = '<i aria-hidden="true">·</i>';
    return `<div class="lab" id="lab">
      <nav class="lab-crumb" aria-label="Breadcrumb"><a class="lab-back" href="#practice">← Back to the Practice Lab</a>
        <span class="lc-t"><a href="#practice">Practice Lab</a>${dot}${k ? `<a href="#day-${d.day}-lab">Day ${d.day}</a>${dot}<span>Activity ${k} of ${n}</span>` : `<span>Day ${d.day}</span>`}${dot}<b title="${esc(title)}">${esc(title)}</b></span>
        <a class="lab-ret" href="#day-${d.day}">Return to Day ${d.day}</a></nav>
      <div class="lab-g">
        <aside class="lab-side" id="labside" aria-label="Day ${d.day}’s activities">${sideHTML(d, k)}</aside>
        <section class="lab-stage" id="labstage" aria-labelledby="labt">
          <header class="sg-hd"><span class="sg-l"><span class="sg-ac" aria-hidden="true"></span><a class="sg-x" href="#practice">← Practice Lab</a></span><h2 id="labt" title="${esc(title)}">${esc(title)}</h2><span class="sg-r"><a class="sg-x" href="#day-${d.day}">Day ${d.day} ↩</a><button type="button" class="btn tips sm" id="labtips" aria-haspopup="dialog">💡 Tips</button></span><div class="sg-ch" id="sgch"></div></header>
          <div class="sg-b"><section class="cf ipd" id="labcf" aria-label="Case file"></section><section class="bw ipd" id="ipd" aria-label="App window"></section></div>
        </section>
      </div></div>`;
  }
  const CONV = { docs: "docs", mail: "mail", notes: "notes", calendar: "calendar", time: "time" };
  function openTips(d, a) {
    closeTips();
    const cv = course().desk?.conventions || [], used = a ? [...new Set(a.tasks.map((t) => t.app))] : [];
    const rel = a ? cv.filter((c) => used.includes(CONV[c.id])) : cv;
    const back = document.activeElement, w = document.createElement("div");
    w.id = "labtip"; w.className = "rm lab-tipm";
    w.innerHTML = `<div class="rm-c" role="dialog" aria-modal="true" aria-labelledby="ltph"><div class="rm-h"><div><span class="rm-meta">💡 Tips · ${a ? esc(a.title) : "Practice Lab"}</span><h2 id="ltph">The desk manual</h2></div><button class="btn lt" type="button" id="ltpx">✕ Close</button></div>
      <div class="lt-b"><div class="lt-g"><div class="lt-c">${(rel.length ? rel : cv).map((c) => `<div class="lt-cv"><b>${esc(c.title)}</b><code>${esc(c.rule)}</code><p>${esc(c.detail)}</p><p class="lt-ex"><span>Example</span> <code>${esc(c.example)}</code></p></div>`).join("")}</div>
        <div class="lt-s"><div class="lt-k">How the lab works</div><ul><li>The case file is on the left; the app the step happens in is on the right. Answer each step in YOUR MOVE, at the foot of the app's page.</li><li>The app's left menu opens any other app or site to look something up; Back to your move returns you.</li><li>Typed entries are checked against the firm's desk manual; figures must be exact. Your score is the share of steps right, latest attempt. The last step is your work note to ${esc(K.ATTY_SHORT)}: 3 attempts, latest counts.</li></ul>
        ${a && a.slideRefs?.length ? `<div class="lt-k">Review the lesson</div><div class="lt-sl">${a.slideRefs.filter((n) => n <= d.slides.length).map((n) => `<a href="#day-${d.day}-s${n}">Slide ${n}</a>`).join("")}</div>` : ""}</div></div></div></div>`;
    document.body.appendChild(w);
    const close = () => { closeTips(); back?.focus?.(); };
    w.querySelector("#ltpx").onclick = close;
    w.onclick = (e) => { if (e.target === w || e.target.closest(".lt-sl a")) closeTips(); };
    w._key = (e) => { if (e.key === "Escape") close(); };
    addEventListener("keydown", w._key);
    w.querySelector("#ltpx").focus();
    const c = w.querySelector(".lt-b"); if (window.IPApp?.fitInside && fitMode()) window.IPApp.fitInside(c, 0.8);
  }
  function closeTips() { const w = document.getElementById("labtip"); if (w) { removeEventListener("keydown", w._key); w.remove(); } }
  addEventListener("hashchange", closeTips);

  /* ---------- the case file: papers, tabs, highlights ---------- */
  const exNum = (x, i) => x.label.match(/^Exhibit\s*([\w]+(?:\s*\(excerpt\))?)/i)?.[1] || String(i + 1);
  const exName = (x) => x.label.replace(/^Exhibit\s*\S+\s*(\(excerpt\))?\s*-\s*/i, "");
  const firstSentence = (s) => (String(s).match(/^.*?(?<!\b(?:Atty|Inc|No|Co|Mr|Ms|Mrs|Dr|Reg|Ser|U\.S|v|vs))[.!?](?=\s|$)/) || [String(s)])[0].trim();
  const STOP = new Set(["only", "each", "must", "best", "this", "from", "with", "that", "does", "first", "next", "last", "what", "which", "select", "all"]);
  // the lines a step is about: distinctive words and figures its prompt names (KESTRYL, USPTO, 03/09/2021 …) that appear
  // on one to four lines of the papers. The prompt only: never the answer.
  function hlFn() {
    if (cur.home || cur.step >= tasks().length) return null;
    const src = tasks()[cur.step].prompt, toks = new Set();
    (src.match(/\b[A-Z][A-Z0-9&-]{3,}\b/g) || []).forEach((w) => { if (!STOP.has(w.toLowerCase())) toks.add(w.toLowerCase()); });
    (src.match(/\b\d[\d,./-]{3,}\d\b/g) || []).forEach((w) => toks.add(w.toLowerCase()));
    if (!toks.size) return null;
    const lines = [cur.a.brief, ...(cur.a.exhibits || []).map((x) => x.content)].join("\n").split("\n").map((l) => l.toLowerCase());
    const keep = [...toks].filter((t) => { const n = lines.filter((l) => l.includes(t)).length; return n >= 1 && n <= 4; });
    if (!keep.length) return null;
    return (line) => { const l = String(line).toLowerCase(); return keep.some((t) => l.includes(t)); };
  }
  function assignHTML(hl) {
    const { L, a } = cur;
    return `<article class="pp pp-memo"><div class="pp-lh mm"><b>Raman IP Law Group</b><small>Assignment · from ${esc(K.ATTY)} · ${TODAY}</small></div><h3 class="pp-t">${esc(a.title)}</h3>
      <div class="pp-b"><p><b class="k">Client:</b> ${esc(L.caseFile.client)}</p><p><b class="k">Matter No.:</b> ${esc(mnoOf(cur.d))}</p><div class="sp"></div>${bodyHTML(a.brief, hl)}<div class="sp"></div><p><b class="k">Steps:</b> ${a.tasks.length} in the apps, then your work note to ${esc(K.ATTY_SHORT)}.</p></div></article>`;
  }
  function papers() {
    const { d, L } = cur, out = [];
    if (cur.home) {
      out.push({ id: "cover", t: "Cover sheet", h: coverHTML(d, L, K) });
      const seen = new Set();
      L.activities.forEach((a) => (a.exhibits || []).forEach((x, i) => { if (seen.has(x.label)) return; seen.add(x.label); out.push({ id: `${a.id}-${i}`, t: `Ex. ${exNum(x, i)}`, f: x.label, h: docHTML(x, L) }); }));
      return out;
    }
    const hl = hlFn();
    out.push({ id: "brief", t: "Assignment", f: `Assignment from ${K.ATTY}`, h: assignHTML(hl) });
    (cur.a.exhibits || []).forEach((x, i) => out.push({ id: "x" + i, t: `Ex. ${exNum(x, i)}`, tn: exName(x), f: x.label, h: docHTML(x, L, i, hl) }));
    out.push({ id: "cover", t: "Cover sheet", f: "Matter cover sheet", h: coverHTML(d, L, K) });
    return out;
  }
  const CF_SIZES = [16, 15.5, 15, 14.5, 14, 13.5, 13];
  function drawCase() {
    const el = document.getElementById("labcf"); if (!el || !cur) return;
    const ps = papers(), at = ps.some((x) => x.id === cur.cf) ? cur.cf : "all";
    const shown = at === "all" ? ps : ps.filter((x) => x.id === at);
    const what = cur.home ? `${cur.L.caseFile.client.replace(/\s*\(.*\)$/, "")} · Matter ${mnoOf(cur.d)}` : firstSentence(cur.a.brief);
    el.innerHTML = `<div class="cf-h"><span aria-hidden="true">📁</span><b>Case file</b><span class="cf-w" title="${esc(cur.home ? cur.L.caseFile.matter : cur.a.brief)}">${esc(what)}</span></div>
      <div class="cf-tabs" role="group" aria-label="Papers in the case file">${[{ id: "all", t: "All papers", f: "Every paper in the case file" }, ...ps].map((x) => `<button type="button" data-cf="${x.id}" aria-pressed="${x.id === at}" title="${esc(x.f || x.t)}">${esc(x.t)}${x.tn ? `<span class="tn"> · ${esc(x.tn)}</span>` : ""}</button>`).join("")}</div>
      <div class="pv cf-pv" tabindex="0" role="document" aria-label="${esc(at === "all" ? "All papers" : shown[0].f || shown[0].t)}: the arrow keys turn pages"><div class="pv-clip"><div class="pv-cols">${shown.map((x) => x.h).join("")}</div></div></div>
      <div class="pv-nav"><button type="button" class="btn lt sm" data-pv="-1" aria-label="Previous page">◀</button><span class="pv-n" aria-live="polite">Page 1 of 1</span><button type="button" class="btn lt sm" data-pv="1" aria-label="Next page">▶</button><span class="pv-fn"></span></div>`;
    const v = el.querySelector(".pv"), n = el.querySelector(".pv-n"), fn = el.querySelector(".pv-fn");
    const hls = el.querySelectorAll(".pv-cols .hl").length;
    fn.textContent = hls ? `🖍 ${hls} line${hls > 1 ? "s" : ""} for this step` : at === "all" ? `${ps.length} papers` : "";
    el.querySelector(".cf-tabs").onclick = (e) => { const b = e.target.closest("[data-cf]"); if (!b) return; cur.cf = b.dataset.cf; save(); drawCase(); el.querySelector(`[data-cf="${cur.cf}"]`)?.focus(); };
    el.querySelector(".pv-nav").onclick = (e) => { const b = e.target.closest("[data-pv]"); if (b && !b.disabled && v._go) v._go(+v.dataset.page + +b.dataset.pv); };
    v.onkeydown = (e) => { if (!v._go) return; if (e.key === "ArrowRight" || e.key === "PageDown") { v._go(+v.dataset.page + 1); e.preventDefault(); } if (e.key === "ArrowLeft" || e.key === "PageUp") { v._go(+v.dataset.page - 1); e.preventDefault(); } };
    v.dataset.page = 0;
    v._pg = () => pager(v, (p, pages) => { n.textContent = `Page ${p + 1} of ${pages}`; el.querySelector('[data-pv="-1"]').disabled = p === 0; el.querySelector('[data-pv="1"]').disabled = p >= pages - 1; }, CF_SIZES);
    v._pg();
    // open on the page of the first highlighted line
    const h1 = el.querySelector(".pv-cols .hl");
    if (h1 && v._go && fitMode()) { const cols = el.querySelector(".pv-cols"), w = cols.clientWidth + 40; const left = h1.getBoundingClientRect().left - cols.getBoundingClientRect().left; v._go(Math.max(0, Math.floor((left + 2) / w))); }
  }

  /* ---------- the browser window ---------- */
  const HOSTS = { marks: "marksearch.lsh-training.example/search", status: "ip-status.lsh-training.example/lookup", fees: "fees.lsh-training.example/schedules", copyright: "copyright-portal.lsh-training.example/application/draft", assign: "recordation.lsh-training.example/cover-sheet" };
  const FIRM_PATH = { mail: "mail/inbox", phone: "phone/line-1", docs: "docs", notes: "case-notes", calendar: "calendar", time: "time", tasks: "tasks" };
  const SITE_HEAD = () => ({
    marks: { logo: "TM", name: "Federal Mark Search", tag: "Trademark register search · LSH training replica" },
    status: { logo: "IP", name: "IP Records Status", tag: "Trademark, patent and copyright status · LSH training replica" },
    fees: { logo: "$", name: "Official Fee Schedules", tag: `Course snapshot · as of ${course().fees?.asOf || ""}` },
    copyright: { logo: "©", name: "Copyright Registration Portal", tag: "Application drafts · LSH training replica" },
    assign: { logo: "PTO", name: "Assignment Recordation", tag: "Patent assignment cover sheets · LSH training replica" },
  });
  const tasks = () => cur.a.tasks;
  const firstOpen = () => { const i = tasks().findIndex((_, j) => cur.w.run.v[j] == null); return i < 0 ? null : i; };
  const allDone = () => tasks().every((_, j) => cur.w.run.v[j] != null);
  const scoreNow = () => Math.round(100 * tasks().reduce((s, _, j) => s + (cur.w.run.v[j] || 0), 0) / tasks().length);
  const usedApps = () => [...new Set(tasks().map((t) => t.app))];
  const stepApp = () => cur.home ? "mail" : cur.step < tasks().length ? tasks()[cur.step].app : "mail";
  const curApp = () => cur.look || stepApp();
  const atNote = () => !cur.home && !cur.look && cur.step >= tasks().length;
  const url = (id) => HOSTS[id] ? `https://${HOSTS[id]}` : `https://ipdesk.raman-ip.lsh-training.example/${mnoOf(cur.d)}/${atNote() ? "mail/compose" : FIRM_PATH[id]}`;
  function navHTML(id) {
    const used = usedApps(), firm = [...ALWAYS, ...(used.includes("phone") ? ["phone"] : [])], sites = [...SITES, ...["copyright", "assign"].filter((x) => used.includes(x))], sa = stepApp();
    const b = (x) => { const open = tasks().some((t, i) => t.app === x && cur.w.run.v[i] == null), here = x === sa;
      return `<button type="button" class="bn ${x === id ? "on" : ""}" data-app="${x}" ${x === id ? 'aria-current="page"' : ""} aria-label="${esc(APPS[x].name)}${here ? ", your move is here" : open ? ", has open steps" : ""}" title="${esc(APPS[x].name)}"><span class="ic" aria-hidden="true">${APPS[x].icon}</span><span class="nm">${esc(APPS[x].name)}</span>${here ? '<i class="bd mv" aria-hidden="true"></i>' : open ? '<i class="bd" aria-hidden="true"></i>' : ""}</button>`; };
    return `<span class="bn-g">IP Desk</span>${firm.map(b).join("")}<span class="bn-g">Sites</span>${sites.map(b).join("")}`;
  }
  function drawWin() {
    const el = document.getElementById("ipd"); if (!el || !cur) return;
    const id = curApp(), A = APPS[id], site = !!HOSTS[id], note = atNote();
    el.className = `bw ipd app-${id} ${site ? "site" : "firm"}${note ? " wnote" : ""}${cur.home ? " home" : ""}`;
    el.setAttribute("aria-label", `${A.site || A.name} window`);
    const h = site ? SITE_HEAD()[id] : { logo: "⚖", name: "Raman IP Law Group", tag: `IP Desk · ${note ? "Mail · reply" : A.name} · Matter ${mnoOf(cur.d)}` };
    el.innerHTML = `<div class="bw-bar"><span class="aw-dots" aria-hidden="true"><i></i><i></i><i></i></span><div class="bw-url" title="${esc(url(id))}"><span aria-hidden="true">🔒</span><span class="u">${esc(url(id))}</span></div></div>
      <div class="bw-sim" role="note"><span aria-hidden="true">🧪</span> ${site ? "Training simulation · Not a real government website · Nothing you enter is sent anywhere" : "LSH IP Desk · training matter system · Fictional client file · Nothing you enter leaves this page"}</div>
      <header class="bw-sh"><span class="bw-logo" aria-hidden="true">${h.logo}</span><span class="bw-sn"><b>${esc(h.name)}</b><small>${esc(h.tag)}</small></span><span class="bw-acct"><span aria-hidden="true">👤</span> ${site ? "Training account" : "You · legal assistant"}</span></header>
      <div class="bw-main">${cur.home ? "" : `<nav class="bw-nav" id="ipdrail" aria-label="Apps and sites">${navHTML(id)}</nav>`}<div class="bw-page"><div class="aw-pane" id="ipdpane"><div class="aw-in"></div></div><section class="ym" id="ym" aria-label="Your move"></section></div></div>`;
    const rail = el.querySelector("#ipdrail"); if (rail) rail.onclick = (e) => { const b = e.target.closest(".bn"); if (b) openApp(b.dataset.app); };
    const pane = el.querySelector("#ipdpane");
    if (!note) { if (!cur.home) peekBar(pane, id); (cur.home ? PANES.home : PANES[id] || (() => {}))(pane.querySelector(".aw-in")); }
    drawMove();
    refit();
  }
  function refit() {
    if (!onLab()) return;
    const v = document.querySelector("#labcf .pv"); if (v && v._pg) v._pg();
    navFit(); layWin();
  }
  function navFit() { const nav = document.getElementById("ipdrail"); if (!nav) return; nav.classList.remove("two"); if (fitMode() && overflowing(nav)) nav.classList.add("two"); }
  // YOUR MOVE takes the room it needs. The app's page keeps the rest; when that would be too small to use, the page shows
  // a one-line bar instead (Show the page folds YOUR MOVE down to its header, ▴ Show brings it back). Each part then fits
  // its box: the type eases a little, then the rest is paged.
  const PANE_MIN = 140, PEEK = 44;
  function layWin() {
    const page = document.querySelector("#ipd .bw-page"); if (!page) return;
    const ym = page.querySelector("#ym"), pane = page.querySelector("#ipdpane"), b = ym && ym.querySelector(".ym-b");
    // a paged page (CSS columns, column-fill:auto) squeezed to no height while YOUR MOVE is measured would lay out
    // thousands of columns: unpage it first, keeping its page for the refit below
    pane.querySelectorAll(".ipd-fit").forEach((x) => { if (x._pz) { x._at0 = x._pz.at; unpage(x); } });
    ym.style.height = ""; pane.classList.remove("peek");
    if (b) { unpage(b); b.style.setProperty("--k", 1); }
    if (fitMode() && b && !ym.classList.contains("min") && !ym.classList.contains("wnote")) {
      const H = page.clientHeight, nat = ym.offsetHeight - b.clientHeight + b.scrollHeight;
      if (nat > H - PANE_MIN && !cur.home) { pane.classList.add("peek"); ym.style.height = Math.max(60, H - PEEK) + "px"; }
      else ym.style.height = Math.max(60, Math.min(nat, H - PANE_MIN)) + "px";
    }
    if (pane && !pane.classList.contains("peek")) {
      pane.querySelectorAll(".ipd-fit").forEach((x) => fit(x, 0, true));
      // a page that still does not fit its strip (a long mail list, a pager with no room) folds to its bar too
      if (fitMode() && b && !cur.home && !ym.classList.contains("min") && !ym.classList.contains("wnote") && (overflowing(pane) || [...pane.querySelectorAll(".aw-in>*, .aw-in .pz-nav, .aw-in .ipd-fit, .aw-in .ml-l")].some((x) => x.getBoundingClientRect().bottom > pane.getBoundingClientRect().bottom + 1))) {
        pane.classList.add("peek"); ym.style.height = Math.max(60, page.clientHeight - PEEK) + "px";
      }
    }
    if (b) fit(b, 0, true);
    const cm = ym && ym.querySelector(".cm-b"); if (cm) fit(cm, 0, true);
  }
  function peekBar(pane, id) {
    const pk = document.createElement("div");
    pk.className = "pk";
    pk.innerHTML = `<span><span aria-hidden="true">${APPS[id].icon}</span> ${esc(APPS[id].site || APPS[id].name)} page</span><button type="button" class="btn lt sm">⤢ Show the page</button>`;
    pk.querySelector("button").onclick = () => { cur.ymMin = true; drawMove(); layWin(); document.querySelector("#ym .ym-x")?.focus(); };
    pane.prepend(pk);
  }
  function save() { if (cur.home) { MEM._home ||= {}; MEM._home[cur.d.day] = cur.cf; persist(); return; } Object.assign(cur.w.view, { step: cur.step, look: cur.look, mail: cur.mail, cf: cur.cf }); persist(); }
  function openApp(id) {
    // the app already open, folded to its one-line bar: show its page (YOUR MOVE folds to its header)
    if (id === curApp() && document.querySelector("#ipdpane.peek")) { cur.ymMin = true; drawMove(); layWin(); return; }
    cur.look = id === stepApp() && cur.step < tasks().length ? null : id; if (cur.mail === "reply") cur.mail = "assign"; save(); drawWin(); }
  function setStep(j) {
    const n = tasks().length; j = Math.max(0, Math.min(n, +j || 0));
    cur.step = j; cur.look = null; cur.ymMin = false;
    const t = tasks()[j], m = t && t.prompt.match(/\bExhibit\s*(\d+)/i);
    if (m) { const xi = (cur.a.exhibits || []).findIndex((x) => new RegExp(`^Exhibit\\s*${m[1]}\\b`, "i").test(x.label)); if (xi >= 0) cur.cf = "x" + xi; }
    save(); drawChips(); drawCase(); drawWin();
  }
  const fmtPts = (x) => Number.isInteger(x) ? String(x) : x.toFixed(1);
  function drawChips() {
    const el = document.getElementById("sgch"); if (!el || !cur) return;
    const sc = `<span class="sgc-s"><span aria-hidden="true">🎯</span> Scenario 1 of 1 <i class="sdot on" aria-hidden="true"></i></span>`;
    if (cur.home) {
      const L = cur.L, p = K.dp(cur.d.day), done = L.activities.filter((a) => p.act[a.id]).length, lp = K.labPct(cur.d);
      el.innerHTML = `<span class="sgc">${sc}<span class="sgc-d" aria-hidden="true"></span><span>${L.activities.length} activities · ${done} done</span></span><span class="sgc">Lab score: <b>${lp ?? 0}%</b></span>`;
      return;
    }
    const n = tasks().length, M = n + 1, s = cur.step, g = cur.p.aig?.[cur.a.id];
    const dots = [...Array(M)].map((_, j) => { const v = j < n ? cur.w.run.v[j] : g?.score != null ? 1 : null, c = v == null ? "" : v === 1 ? "ok" : v > 0 ? "pt" : "no";
      return `<button type="button" class="sd ${c} ${j === s ? "on" : ""}" data-step="${j}" aria-label="Step ${j + 1}${j === n ? ", work note" : ""}${v == null ? "" : j === n ? ", graded" : v === 1 ? ", right" : ", answered"}" ${j === s ? 'aria-current="step"' : ""}></button>`; }).join("");
    const pts = tasks().reduce((a, _, j) => a + (cur.w.run.v[j] || 0), 0);
    el.innerHTML = `<span class="sgc">${sc}<span class="sgc-d" aria-hidden="true"></span><button type="button" class="sa" data-step="${s - 1}" ${s === 0 ? "disabled" : ""} aria-label="Previous step">‹</button><span class="sgc-n">Step ${s + 1} of ${M}</span><span class="sds" role="group" aria-label="Steps">${dots}</span><button type="button" class="sa" data-step="${s + 1}" ${s >= n ? "disabled" : ""} aria-label="Next step">›</button></span><span class="sgc">Score so far: <b>${fmtPts(pts)} / ${n}</b></span>`;
    el.onclick = (e) => { const b = e.target.closest("[data-step]"); if (b && !b.disabled) setStep(+b.dataset.step); };
  }

  /* ---------- YOUR MOVE: the step's question and its answer controls, at the foot of the app's page ---------- */
  function drawMove() {
    const el = document.getElementById("ym"); if (!el) return;
    if (cur.home) return homeMove(el);
    const n = tasks().length, sa = stepApp();
    el.className = "ym";
    if (cur.look && (cur.look !== sa || cur.step >= n)) {
      el.classList.add("min", "away");
      el.innerHTML = `<div class="ym-h"><span class="ym-k">Your move</span><span class="ym-t">Step ${cur.step + 1} of ${n + 1}${cur.step >= n ? ", the work note," : ""} is in ${APPS[sa].icon} ${esc(APPS[sa].name)}</span><button type="button" class="btn pri sm" id="ymback">← Back to your move</button></div>`;
      el.querySelector("#ymback").onclick = () => { cur.look = null; cur.ymMin = false; save(); drawWin(); document.querySelector("#ym .ym-q, #ym #aigta")?.focus?.(); };
      return;
    }
    if (cur.step >= n) return noteMove(el);
    const i = cur.step, t = tasks()[i], v = cur.w.run.v[i], done = v != null;
    if (cur.ymMin) el.classList.add("min");
    el.innerHTML = `<div class="ym-h"><span class="ym-k">Your move</span><span class="ym-t" title="${esc(t.prompt)}">${cur.ymMin ? esc(t.prompt) : `Step ${i + 1} of ${n + 1} · ${KIND[t.type]}`}</span><button type="button" class="ym-x" aria-expanded="${!cur.ymMin}" aria-controls="wkb">${cur.ymMin ? "▴ Show" : "▾ Hide"}</button></div>
      <div class="ym-b wk-b" id="wkb"><p class="ym-q" id="wkp${i}" tabindex="-1">${esc(t.prompt)}</p>${widget(t, i, done)}<div class="wk-fb" aria-live="polite">${done ? feedback(t, i) : ""}</div></div>
      <div class="ym-f wk-f">${done ? nextBtn(i) : t.type === "mc" ? `<span class="ym-hint pk1" id="wkmsg" role="status">Choose the answer you would give.</span>` : `<button type="button" class="btn pri" id="wkgo">✓ Check my answer</button><span class="ym-hint" id="wkmsg" role="status"></span>`}</div>`;
    el.querySelector(".ym-x").onclick = () => { cur.ymMin = !cur.ymMin; drawMove(); layWin(); el.querySelector(".ym-x").focus(); };
    wireWidget(el, t, i, done);
    const go = el.querySelector("#wkgo"); if (go) go.onclick = () => complete(t, i, el);
    el.querySelectorAll("[data-pick]").forEach((b) => b.onclick = () => complete(t, i, el, [+b.dataset.pick]));
    wireNext(el);
  }
  function wireNext(el) {
    el.querySelectorAll("[data-step]").forEach((b) => b.onclick = () => setStep(+b.dataset.step));
    el.querySelectorAll("[data-next]").forEach((b) => b.onclick = () => { if (b.dataset.next === "retry") retry(); });
  }
  function nextStep(i) { const n = tasks().length; for (let j = i + 1; j < n; j++) if (cur.w.run.v[j] == null) return j; const f = firstOpen(); return f == null ? n : f; }
  function nextBtn(i) {
    const nx = nextStep(i), n = tasks().length;
    return `<button type="button" class="btn pri" data-step="${nx}">${nx < n ? `Next step <span class="xl">· ${APPS[tasks()[nx].app].icon} ${esc(APPS[tasks()[nx].app].name)}</span> →` : "Write your work note →"}</button>`;
  }
  function summaryHTML() {
    const sc = scoreNow(), { d, k, L } = cur;
    const nx = k < L.activities.length ? `<a class="btn lt sm" href="#day-${d.day}-lab-${k + 1}">Next activity →</a>` : `<a class="btn lt sm" href="#day-${d.day}-quiz">Knowledge Check →</a>`;
    return `<div class="wk-sum"><span class="chip ${K.tint(sc)}">${sc}%</span><span class="xl">Steps done · saved to your Scorecard.</span><button type="button" class="btn lt sm" data-next="retry">↻ Retry activity</button>${nx}</div>`;
  }
  function noteMove(el) {
    const n = tasks().length, open = tasks().filter((_, j) => cur.w.run.v[j] == null).length;
    el.className = "ym wnote";
    el.innerHTML = `<div class="ym-h"><span class="ym-k">Your move</span><span class="ym-t">Step ${n + 1} of ${n + 1} · Reply to ${esc(K.ATTY_SHORT)} with your work note</span>${allDone() ? "" : `<span class="ym-hint">${open} open</span><button type="button" class="btn lt sm" data-step="${firstOpen()}" title="${open} step${open > 1 ? "s" : ""} still open: finish them first for the best note">Go to step ${firstOpen() + 1} →</button>`}</div>
      ${allDone() ? `<div class="ym-s">${summaryHTML()}</div>` : ""}
      <div class="ym-c" id="ymc"></div>`;
    composeReply(el.querySelector("#ymc"));
    wireNext(el);
  }

  /* ---------- the Practice Lab home: the matter's case file and the inbox of assignments ---------- */
  function homeMove(el) {
    const { d, L } = cur, p = K.dp(d.day), nx = L.activities.findIndex((a) => !p.act[a.id]), go = nx < 0 ? 1 : nx + 1, a = L.activities[go - 1];
    el.className = "ym";
    el.innerHTML = `<div class="ym-h"><span class="ym-k">Your move</span><span class="ym-t">${nx < 0 ? "Every assignment is done: review one, or take the Knowledge Check" : nx === 0 && !Object.keys(p.act).length ? "Open your first assignment" : "Open your next assignment"}</span></div>
      <div class="ym-b wk-b" id="wkb"><div class="ym-go"><a class="btn pri" href="#day-${d.day}-lab-${go}" title="${esc(a.title)}">${nx < 0 ? "Review" : nx === 0 && !Object.keys(p.act).length ? "Start" : "Continue with"} Activity ${two(go)} →</a>${nx < 0 ? `<a class="btn lt" href="#day-${d.day}-quiz">✅ Knowledge Check →</a>` : `<span class="ym-hint">${esc(a.title)}</span>`}</div></div>`;
  }
  const PANES = {};
  PANES.home = (el) => {
    const { d, L } = cur;
    el.innerHTML = `<div class="hin ipd-fit"><div class="hin-h"><b>✉️ Inbox</b><span>${L.activities.length} assignments · ${esc(K.ATTY)}</span></div>
      <ol class="hin-l">${L.activities.map((a, i) => { const s = actStatus(d, a); return `<li><a class="hin-i ${s.cls}" href="#day-${d.day}-lab-${i + 1}"><span class="n">${two(i + 1)}</span><span class="tx"><b>${esc(a.title)}</b><small>${a.minutes || 10} min · ${a.tasks.length + 1} steps · ${[...new Set(a.tasks.map((t) => APPS[t.app].icon))].join(" ")}</small></span><span class="st">${esc(s.txt.replace(/^In progress · /, "In progress "))}</span></a></li>`; }).join("")}</ol></div>`;
  };
  function home(d, kit) {
    K = kit;
    const L = d.practiceLab;
    cur = { home: true, d, k: 0, L, cf: (MEM._home || {})[d.day] || "all" };
    shell(frame(d, 0, L.title));
    K.app.querySelector("#labtips").onclick = () => openTips(d, null);
    drawChips(); drawCase(); drawWin();
  }

  /* ---------- a Skill Activity ---------- */
  function activity(d, k, kit) {
    K = kit;
    const L = d.practiceLab, a = L.activities[k - 1];
    const w = W(a.id), p = K.dp(d.day);
    if (!w.run || w.run.n == null) w.run = { n: 1, v: {}, ans: {}, ord: {} };
    if (!w.read.includes("assign")) w.read.push("assign");
    const n = a.tasks.length, vw = w.view;
    cur = { d, k, a, L, w, p, ms: mails(d, a, K), mail: vw.mail && vw.mail !== "reply" ? vw.mail : "assign", cf: vw.cf || "all", look: vw.look && APPS[vw.look] ? vw.look : null, ymMin: false, aigView: null, aigSig: null };
    const st = vw.step ?? vw.task;
    cur.step = st != null && +st >= 0 && +st <= n ? +st : (firstOpen() ?? n);
    if (cur.look === stepApp()) cur.look = null;
    persist();
    shell(frame(d, k, a.title));
    K.app.querySelector("#labtips").onclick = () => openTips(d, a);
    drawChips(); drawCase(); drawWin();
  }

  /* ---------- panes: the apps' own pages ---------- */
  PANES.mail = (el) => {
    const m = cur.ms.find((x) => x.id === cur.mail) || cur.ms[0];
    if (!cur.w.read.includes(m.id)) { cur.w.read.push(m.id); persist(); }
    const n = tasks().length, fo = firstOpen();
    el.innerHTML = `<div class="ml"><div class="ml-l" role="list" aria-label="Messages">${cur.ms.map((x) => `<button type="button" role="listitem" class="ml-i ${x.id === m.id ? "on" : ""} ${cur.w.read.includes(x.id) ? "" : "un"}" data-m="${x.id}" aria-current="${x.id === m.id}"><span class="ml-f">${cur.w.read.includes(x.id) ? "" : '<i class="dot" aria-label="unread"></i>'}${esc(who(x.from))}</span><span class="ml-s">${esc(x.subject)}</span><span class="ml-d">${esc(x.date)}${x.atts?.length ? " · 📎" : ""}</span></button>`).join("")}</div>
      <div class="ml-rw"><div class="ml-r ipd-fit"><div class="ml-h"><h3>${esc(m.subject)}</h3><div><b>From</b> ${esc(m.from)}</div>${m.to ? `<div><b>To</b> ${esc(m.to)}</div>` : ""}${m.cc ? `<div><b>Cc</b> ${esc(m.cc)}</div>` : ""}<div><b>Date</b> ${esc(m.date)}</div></div>
        <div class="ml-body">${esc(m.body).replace(/\n/g, "<br>")}</div>
        ${m.atts?.length ? `<div class="ml-at">${m.atts.map((i) => `<button type="button" class="att" data-cf="x${i}">📎 ${esc(exLabel(cur.a.exhibits[i], i))}<small>${esc(exName(cur.a.exhibits[i]))} · opens in the case file</small></button>`).join("")}</div>` : ""}
        ${m.assign ? `<div class="ml-act"><button type="button" class="btn pri sm" data-step="${n}">↩ Reply with your work note</button>${fo == null ? "" : `<button type="button" class="btn lt sm" data-step="${fo}">Go to step ${fo + 1} →</button>`}</div>` : ""}</div></div></div>`;
    el.querySelector(".ml-l").onclick = (e) => { const b = e.target.closest(".ml-i"); if (!b) return; cur.mail = b.dataset.m; save(); PANES.mail(el); layWin(); };
    el.querySelectorAll(".att").forEach((b) => b.onclick = () => { cur.cf = b.dataset.cf; save(); drawCase(); document.querySelector("#labcf .pv")?.focus(); });
    el.querySelectorAll("[data-step]").forEach((b) => b.onclick = () => setStep(+b.dataset.step));
  };
  PANES.phone = (el) => {
    el.innerHTML = `<div class="ph ipd-fit"><div class="ph-card"><span class="ph-ic" aria-hidden="true">📞</span><div><b>Incoming call · line 1</b><small>${TODAY} · Raman IP Law Group front desk</small></div><span class="ph-live">● On the line</span></div>
      <div class="ph-rule"><b>Before you say anything</b><ul><li>Confirm who is calling and whether they are the client.</li><li>No legal advice, and no client information to anyone who is not the client.</li><li>Take a full message for ${esc(K.ATTY_SHORT)}: name, number, what they want, when.</li></ul></div>
      <div class="ph-log"><b>Call log</b><div>${TODAY} · Line 1 · the caller in YOUR MOVE → message for ${esc(K.ATTY_SHORT)}</div></div></div>`;
  };
  const KIND_NAME = { uspto: "Office record", contract: "Agreement", form: "Intake form", docket: "Docket sheet", letter: "Correspondence", memo: "Memo" };
  PANES.docs = (el) => {
    const ex = cur.a.exhibits || [], mno = mnoOf(cur.d), c = conv("docs");
    const rows = [{ id: "brief", n: `Assignment from ${K.ATTY_SHORT}: ${cur.a.title}`, k: "E-mail", dt: TODAY }, ...ex.map((x, i) => ({ id: "x" + i, n: x.label, k: KIND_NAME[docKind(x)], dt: "12/02/2026" })), { id: "cover", n: "Matter cover sheet", k: "Cover sheet", dt: "12/02/2026" }];
    el.innerHTML = `<div class="dhl ipd-fit"><div class="cn-h"><b>📁 ${esc(shortName(cur.L))} · <span class="mono-f">${esc(mno)}</span></b><span>${rows.length} documents</span></div>
      <table class="st-t dh-t"><thead><tr><th>Document</th><th>Type</th><th class="m">Saved</th></tr></thead><tbody>${rows.map((r) => `<tr class="${cur.cf === r.id ? "on" : ""}"><td><button type="button" class="dh-o" data-cf="${r.id}" aria-pressed="${cur.cf === r.id}">📄 ${esc(r.n)}</button></td><td>${esc(r.k)}</td><td class="m mono-f">${esc(r.dt)}</td></tr>`).join("")}</tbody></table>
      ${c ? `<div class="cn-rule"><b>File naming</b> <code>${esc(c.rule)}</code> · a document opens in the case file at left.</div>` : ""}</div>`;
    el.querySelectorAll(".dh-o").forEach((b) => b.onclick = () => { cur.cf = b.dataset.cf; save(); drawCase(); PANES.docs(el); layWin(); });
  };
  PANES.notes = (el) => {
    const seed = [{ text: `12/02/2026 - Matter opened; exhibits saved to the Doc Hub - Assistant to work the file 12/03 - (PR)`, by: "PR" }];
    const all = [...seed, ...cur.w.notes.map((n) => ({ ...n, mine: true }))].reverse();
    const draw = (q) => { const t = q.trim().toLowerCase(); const hit = all.filter((n) => !t || n.text.toLowerCase().includes(t));
      el.querySelector(".cn-l").innerHTML = hit.map((n) => `<div class="cn-i ${n.mine ? "mine" : ""}"><p>${esc(n.text)}</p>${n.mine ? `<small>${n.ok ? "✓ Matches the convention" : "Check the convention"}</small>` : ""}</div>`).join("") || '<p class="none">No Case Note matches.</p>'; };
    el.innerHTML = `<div class="cn ipd-fit"><div class="cn-h"><b>🕑 Latest updates</b><input type="search" placeholder="Search the Case Notes: a word or a date" aria-label="Search the Case Notes"></div><div class="cn-l"></div>
      <div class="cn-rule"><b>Convention</b> <code>MM/DD/YYYY - What you did - Next step - (initials)</code> · facts only, no legal conclusions.</div></div>`;
    el.querySelector("input").oninput = (e) => draw(e.target.value); draw("");
  };
  PANES.calendar = (el) => {
    const ent = cur.w.docket.map((x, i) => ({ ...x, i, dt: pd(x.date) })).sort((p, q) => (p.dt || 0) - (q.dt || 0));
    el.innerHTML = `<div class="cal ipd-fit"><div class="cal-h"><b>📅 Docket</b><span>Today <b>${TODAY}</b></span></div>
      <div class="cal-l">${ent.map((x) => `<div class="cal-i ${x.ok === false ? "bad" : ""}"><span class="cal-d">${esc(x.date)}<small>${x.dt ? (dayDiff(TODAY_D, x.dt) >= 0 ? `in ${dayDiff(TODAY_D, x.dt)} days` : `${-dayDiff(TODAY_D, x.dt)} days ago`) : "no date"}</small></span><span class="cal-t">${esc(x.text)}${x.task != null ? `<small>Work item ${x.task + 1}${x.ok === false ? " · check this date" : ""}</small>` : '<small>Your entry</small>'}</span>${x.task == null ? `<button type="button" class="x" data-del="${x.i}" aria-label="Delete entry">✕</button>` : ""}</div>`).join("") || '<p class="none">Nothing docketed on this matter yet.</p>'}</div>
      <form class="cal-f" id="calf"><b>＋ Add an entry</b><input name="dt" placeholder="MM/DD/YYYY" aria-label="Date" inputmode="numeric" maxlength="10"><input name="tx" placeholder="What is due, and for which mark or matter" aria-label="What is due"><button class="btn lt sm" type="submit">Add</button></form>
      <form class="cal-c" id="calc"><b>🧮 Date calculator</b><input name="from" value="${TODAY}" aria-label="From date" maxlength="10"><select name="op" aria-label="Plus or minus"><option value="1">+</option><option value="-1">−</option></select><input name="n" value="3" aria-label="How many" inputmode="numeric" size="3"><select name="u" aria-label="Unit"><option>months</option><option>days</option><option>years</option></select><button class="btn lt sm" type="submit">=</button><output id="calo" aria-live="polite"></output>
        <span class="cal-or">Days between <input name="a" value="${TODAY}" aria-label="First date" maxlength="10"> and <input name="b" placeholder="MM/DD/YYYY" aria-label="Second date" maxlength="10"></span></form></div>`;
    el.querySelector("#calf").onsubmit = (e) => { e.preventDefault(); const f = e.target; const dt = pd(f.dt.value); if (!dt || !f.tx.value.trim()) { f.dt.focus(); return; } cur.w.docket.push({ date: fd(dt), text: f.tx.value.trim() }); persist(); PANES.calendar(el); refit(); };
    el.querySelectorAll("[data-del]").forEach((b) => b.onclick = () => { cur.w.docket.splice(+b.dataset.del, 1); persist(); PANES.calendar(el); refit(); });
    el.querySelector("#calc").onsubmit = (e) => { e.preventDefault(); const f = e.target, o = el.querySelector("#calo");
      if (f.b.value.trim()) { const x = pd(f.a.value), y = pd(f.b.value); o.textContent = x && y ? `${dayDiff(x, y)} days` : "Enter two dates"; return; }
      const x = pd(f.from.value), n = parseInt(f.n.value, 10); o.textContent = x && isFinite(n) ? fd(addTo(x, n * +f.op.value, f.u.value)) : "Enter a date and a number"; };
  };
  PANES.time = (el) => {
    const rate = course().desk?.rates?.assistant || 150;
    const rows = [{ date: "12/02/2026", who: "PR", hours: "0.5", text: "Reviewed new matter materials; assigned file work to legal assistant", mine: false }, ...cur.w.time.map((t) => ({ ...t, who: "You", mine: true }))];
    const tot = rows.filter((r) => r.mine).reduce((s, r) => s + (parseNum(r.hours) || 0), 0);
    el.innerHTML = `<div class="tb ipd-fit"><div class="tb-h"><b>⏱️ Time entries</b><span>Assistant rate $${rate}/hr · tenths of an hour</span></div>
      <table><thead><tr><th>Date</th><th>By</th><th>Hours</th><th>Narrative</th><th>Amount</th></tr></thead><tbody>${rows.map((r) => `<tr class="${r.mine ? "mine" : ""}"><td>${esc(r.date)}</td><td>${esc(r.who)}</td><td>${esc(r.hours)}</td><td>${esc(r.text)}</td><td>${r.mine && isFinite(parseNum(r.hours)) ? money(Math.round(parseNum(r.hours) * rate * 100) / 100) : r.mine ? "–" : "(attorney)"}</td></tr>`).join("")}</tbody></table>
      <div class="tb-t">Your time on this matter today: <b>${tot.toFixed(1)} hr</b></div>
      <div class="cn-rule"><b>Billing rule</b> 0.1 hr = 6 minutes, rounded up: 1–6 min 0.1 · 7–12 min 0.2 · 13–18 min 0.3. Narratives in the past tense, no legal conclusions.</div></div>`;
  };
  PANES.tasks = (el) => {
    const n = tasks().length, g = cur.p.aig?.[cur.a.id]?.score != null;
    el.innerHTML = `<div class="tl ipd-fit"><div class="tl-h"><b>✔️ My Day · ${esc(shortName(cur.L))} matter</b><span>${tasks().filter((_, i) => cur.w.run.v[i] != null).length} of ${n} done</span></div>
      <ul>${tasks().map((t, i) => { const v = cur.w.run.v[i]; return `<li class="${v != null ? "done" : ""} ${i === cur.step ? "on" : ""}"><button type="button" data-step="${i}"><span class="bx" aria-hidden="true">${v != null ? "✓" : ""}</span><span class="tx">${APPS[t.app].icon} ${esc(t.prompt.length > 96 ? t.prompt.slice(0, 94) + "…" : t.prompt)}</span><span class="ap">Step ${i + 1}</span></button></li>`; }).join("")}
      <li class="${g ? "done" : ""} ${cur.step === n ? "on" : ""}"><button type="button" data-step="${n}"><span class="bx" aria-hidden="true">${g ? "✓" : ""}</span><span class="tx">📝 Reply to ${esc(K.ATTY_SHORT)} with the work note</span><span class="ap">Step ${n + 1}</span></button></li></ul></div>`;
    el.querySelector("ul").onclick = (e) => { const b = e.target.closest("[data-step]"); if (b) setStep(+b.dataset.step); };
  };
  const allTm = () => course().days.flatMap((d) => (d.trademarkRecords || []).map((r) => ({ ...r, day: d.day })));
  const lev = (a, b) => { const m = a.length, n = b.length, dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]); for (let j = 1; j <= n; j++) dp[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return dp[m][n]; };
  PANES.marks = (el) => {
    const q0 = cur.w.view.mq || "";
    el.innerHTML = `<div class="site ipd-fit"><div class="st-brand">🔤 Federal Mark Search <small>Simulated register for training: fictional records only</small></div>
      <form class="st-f" id="mkf"><label for="mkq">Word mark</label><input id="mkq" value="${esc(q0)}" placeholder="e.g. KESTRYL" autocomplete="off" spellcheck="false"><label class="st-ck"><input type="checkbox" id="mkd" checked> Include similar spellings</label><label class="st-ck"><input type="checkbox" id="mkdead" checked> Include dead records</label><button class="btn pri sm" type="submit">Search</button></form>
      <div id="mko" aria-live="polite"></div><p class="st-note">Report what the search shows: whether a mark is available is the attorney's call. Save the search terms and the date with the results.</p></div>`;
    const run = () => {
      const q = el.querySelector("#mkq").value.trim().toUpperCase().replace(/[^A-Z0-9& ]/g, ""), sim = el.querySelector("#mkd").checked, dead = el.querySelector("#mkdead").checked, o = el.querySelector("#mko");
      cur.w.view.mq = q; persist();
      if (!q) { o.innerHTML = '<p class="none">Enter a word mark to search.</p>'; return; }
      const hits = allTm().filter((r) => (dead || r.status === "LIVE") && (r.mark.includes(q) || (sim && r.mark.split(" ").some((wd) => lev(wd, q.split(" ")[0]) <= 2 || (q.length >= 4 && wd.slice(0, 4) === q.slice(0, 4))))));
      o.innerHTML = `<p class="st-cnt">${hits.length} record${hits.length === 1 ? "" : "s"} for “${esc(q)}”${sim ? " and similar spellings" : ""} · searched ${TODAY}</p>` + (hits.length ? `<table class="st-t"><thead><tr><th>Mark</th><th>Serial / Reg. No.</th><th>Class</th><th>Goods / services</th><th>Owner</th><th>Status</th></tr></thead><tbody>${hits.map((r) => `<tr><td><b>${esc(r.mark)}</b></td><td>SN ${esc(r.sn)}${r.reg ? `<br>Reg. ${esc(Number(r.reg).toLocaleString("en-US"))}` : ""}</td><td>${esc(r.cls)}</td><td>${esc(r.goods)}</td><td>${esc(r.owner)}</td><td><span class="lv ${r.status === "LIVE" ? "on" : ""}">${esc(r.status)}</span><small>${esc(r.detail || "")}</small></td></tr>`).join("")}</tbody></table>` : "");
      refit();
    };
    el.querySelector("#mkf").onsubmit = (e) => { e.preventDefault(); run(); };
    if (q0) run();
  };
  const CASES = () => course().days.flatMap((d) => (d.statusRecords || []).map((c) => ({ ...c, r: String(c.id).toUpperCase().replace(/[\s/,-]/g, ""), day: d.day })));
  PANES.status = (el) => {
    const q0 = cur.w.view.sq || "";
    el.innerHTML = `<div class="site ipd-fit"><div class="st-brand">🔎 IP Records Status <small>Trademark status · patent application status · copyright records · simulated, fictional matters</small></div>
      <form class="st-f" id="ssf"><label for="ssq">Serial, application or registration number</label><input id="ssq" value="${esc(q0)}" placeholder="8 digits, or e.g. VA0002412345" autocomplete="off" spellcheck="false" maxlength="20"><button class="btn pri sm" type="submit">Check status</button></form>
      <div class="st-dir"><span>Firm matters on file:</span>${CASES().map((c) => `<button type="button" data-r="${esc(c.r)}">${esc(c.r)}<small>${esc(c.office.replace(/\s*\(.*\)/, ""))}</small></button>`).join("")}</div>
      <div id="sso" aria-live="polite"></div></div>`;
    const show = (raw) => { const k = String(raw).trim().toUpperCase().replace(/[\s/,-]/g, ""), o = el.querySelector("#sso"); cur.w.view.sq = k; persist();
      let c;
      if (!/^([0-9]{8}|[A-Z]{2,3}[0-9]{7,10})$/.test(k)) o.innerHTML = '<div class="st-err">That number is not in a valid format. Serial and application numbers are 8 digits (no slash or comma); copyright numbers are letters then digits.</div>';
      else if (!(c = CASES().find((x) => x.r === k))) o.innerHTML = `<div class="st-err"><b>No record found for ${esc(k)}.</b> Check every digit against the filing receipt.</div>`;
      else o.innerHTML = `<div class="st-res"><small>${esc(c.office)} · ${esc(c.form)}</small><h3>${esc(c.status)}</h3><p><b>${esc(c.who)}</b></p><p>${esc(c.text)}</p><ol class="st-h">${c.hist.map(([dt, t]) => `<li><span>${esc(dt)}</span>${esc(t)}</li>`).join("")}</ol></div>`;
      refit(); };
    el.querySelector("#ssf").onsubmit = (e) => { e.preventDefault(); show(el.querySelector("#ssq").value); };
    el.querySelector(".st-dir").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; el.querySelector("#ssq").value = b.dataset.r; show(b.dataset.r); };
    if (q0) show(q0);
  };
  PANES.fees = (el) => {
    const F = course().fees || { groups: [] }, g = F.groups.find((x) => x.id === cur.w.view.fg) || F.groups[0];
    el.innerHTML = `<div class="site ipd-fit"><div class="st-brand">💵 Official Fee Schedules <small>${esc(F.note || "")} As of ${esc(F.asOf || "")}.</small></div>
      <div class="fs-tabs" role="tablist">${F.groups.map((x) => `<button type="button" role="tab" aria-selected="${x === g}" class="${x === g ? "on" : ""}" data-g="${x.id}">${esc(x.title)}</button>`).join("")}</div>
      <table class="st-t fs"><thead><tr><th>Fee</th>${g.cols.map((c) => `<th class="m">${esc(c)}</th>`).join("")}</tr></thead><tbody>${g.rows.map((r) => `<tr><td>${esc(r[0])}</td>${r.slice(1).map((v) => `<td class="m">${money(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    el.querySelector(".fs-tabs").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; cur.w.view.fg = b.dataset.g; persist(); PANES.fees(el); refit(); };
  };
  PANES.copyright = (el) => {
    const ex = (cur.a.exhibits || []).find((x) => /eCO|copyright/i.test(x.content));
    const kv = ex ? String(ex.content).split("\n").map((l) => l.match(/^([A-Za-z][A-Za-z ./()-]{2,40}):\s*(.+)$/)).filter(Boolean) : [];
    const recs = CASES().filter((c) => /copyright/i.test(c.office) && c.day === cur.d.day);
    el.innerHTML = `<div class="site ipd-fit"><div class="st-brand">©️ Copyright Registration Portal <small>Simulated: nothing is filed or paid here</small></div>
      <div class="cp-steps"><span class="on">1 Type of work</span><span class="on">2 Titles</span><span class="on">3 Authors</span><span class="on">4 Claimants</span><span>5 Limitation</span><span>6 Deposit</span><span>7 Fee</span><span>8 Submit</span></div>
      ${kv.length ? `<div class="cp-form">${kv.map((m) => `<label><span>${esc(m[1])}</span><output>${esc(m[2])}</output></label>`).join("")}</div><p class="st-note">Draft saved · status: NOT SUBMITTED. Submission and payment wait for ${esc(K.ATTY_SHORT)}'s approval.</p>`
        : recs.map((c) => `<div class="st-res"><small>${esc(c.office)} · ${esc(c.form)}</small><h3>${esc(c.status)}</h3><p>${esc(c.text)}</p></div>`).join("") || '<p class="none">No draft application on this matter.</p>'}</div>`;
  };
  const ASSIGN = {
    4: { conv: "Samuel O. Adeyemi (Adeyemi Design Studio)", rec: "Kestrel Cycle Works, Inc.", prop: "TrailLock rack-lock invention · no application filed yet", note: "DRAFT · not signed. Section 7 of the Design Services Agreement only promises to assign on written request." },
    5: { conv: "M. Kessler; J. Oduya (inventors)", rec: "Ostrander Coatings, Inc.", prop: "U.S. Application No. 18/412,775 · Method for spray-curing marine coatings", note: "Assignment from the inventors is not yet recorded (status record 18412775)." },
  };
  PANES.assign = (el) => {
    const A = ASSIGN[cur.d.day] || { conv: "—", rec: cur.L.caseFile.client, prop: "—", note: "" };
    el.innerHTML = `<div class="site ipd-fit"><div class="st-brand">📜 Assignment Recordation <small>Simulated: patent assignment recordation cover sheet (Form PTO-1595 style)</small></div>
      <div class="cp-form"><label><span>1. Conveying party</span><output>${esc(A.conv)}</output></label><label><span>2. Receiving party</span><output>${esc(A.rec)}</output></label><label><span>3. Nature of conveyance</span><output>Assignment of the entire interest</output></label><label><span>4. Property</span><output>${esc(A.prop)}</output></label><label><span>5. Correspondent</span><output>Raman IP Law Group, for ${esc(K.ATTY)}</output></label></div>
      <p class="st-note">${esc(A.note)} Nothing is recorded until ${esc(K.ATTY_SHORT)} reviews and approves the cover sheet.</p></div>`;
  };

  // ---- widgets
  function seedShuffle(n, seed) { let o = [...Array(n).keys()], tries = 0; const sh = (s) => { const a = o.slice(); for (let i = a.length - 1; i > 0; i--) { s = s * 16807 % 2147483647; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }; let r; do { r = sh(seed + tries++); } while (r.every((v, i) => v === i) && tries < 9); return r; }
  function widget(t, i, done) {
    const a = cur.w.run.ans[i];
    if (t.type === "mc") {   // one click answers: full-width outlined choices, as in the sibling LSH labs
      const picked = a != null ? [].concat(a) : [];
      return `<div class="wk-o" role="group" aria-labelledby="wkp${i}">${t.options.map((o, j) => { const r = done && j === t.answer, w = done && !r && picked.includes(j);
        return `<button type="button" class="wo ch ${r ? "right" : w ? "wrong" : ""}" data-pick="${j}" ${done ? "disabled" : ""} aria-pressed="${picked.includes(j)}">${r ? '<span class="mk" aria-label="Right answer">✓</span>' : w ? '<span class="mk" aria-label="Your answer">✗</span>' : ""}<span>${esc(o)}</span></button>`; }).join("")}</div>`;
    }
    if (t.type === "multi") {
      const ans = t.answer, picked = Array.isArray(a) ? a : a != null ? [a] : [];
      return `<div class="wk-o" role="group" aria-labelledby="wkp${i}">${t.options.map((o, j) => `<label class="wo ${done ? (ans.includes(j) ? "right" : picked.includes(j) ? "wrong" : "") : ""}"><input type="${t.type === "mc" ? "radio" : "checkbox"}" name="wk${i}" value="${j}" ${picked.includes(j) ? "checked" : ""} ${done ? "disabled" : ""}><span>${esc(o)}</span></label>`).join("")}</div>`;
    }
    if (t.type === "order") {
      const ord = (cur.w.run.ord[i] ||= seedShuffle(t.items.length, 97 + i * 13 + cur.k));
      return `<ol class="wk-ord" aria-labelledby="wkp${i}">${ord.map((kk, pos) => `<li class="${done ? (kk === pos ? "right" : "wrong") : ""}"><span class="ix">${pos + 1}</span><span class="it">${esc(t.items[kk])}${done && kk !== pos ? `<small>Belongs in position ${kk + 1}</small>` : ""}</span>${done ? "" : `<span class="mv"><button type="button" data-u="${pos}" aria-label="Move up: ${esc(t.items[kk])}" ${pos === 0 ? "disabled" : ""}>↑</button><button type="button" data-d="${pos}" aria-label="Move down: ${esc(t.items[kk])}" ${pos === ord.length - 1 ? "disabled" : ""}>↓</button></span>`}</li>`).join("")}</ol>`;
    }
    if (t.type === "fields") {
      const vals = Array.isArray(a) ? a : [];
      return `<div class="wk-fl">${t.fields.map((f, j) => { const ok = done && fieldOk(f, vals[j]); const tag = f.long ? "textarea" : "input";
        return `<label class="wf ${done ? (ok ? "right" : "wrong") : ""}"><span>${esc(f.label)}</span>${tag === "textarea" ? `<textarea rows="2" data-f="${j}" spellcheck="true" ${done ? "disabled" : ""} placeholder="${esc(f.placeholder || "")}">${esc(vals[j] || "")}</textarea>` : `<input data-f="${j}" value="${esc(vals[j] || "")}" autocomplete="off" spellcheck="false" ${done ? "disabled" : ""} placeholder="${esc(f.placeholder || "")}">`}
          ${done ? `<small>${ok ? "✓ Right" : `✗ Expected, for example: <code>${esc(f.answer)}</code>`}</small>` : ""}</label>`; }).join("")}</div>`;
    }
    if (t.type === "number") {
      const ok = done && Math.abs(parseNum(a) - t.answer) <= t.tol;
      return `<label class="wf num ${done ? (ok ? "right" : "wrong") : ""}"><span>${t.unit === "$" ? "Amount ($)" : t.unit === "days" ? "Number of days" : t.unit === "hours" ? "Hours" : t.unit === "year" ? "Year" : "Answer"}</span><span class="nb">${t.unit === "$" ? '<i aria-hidden="true">$</i>' : ""}<input data-n="1" inputmode="decimal" value="${esc(a ?? "")}" autocomplete="off" ${done ? "disabled" : ""}>${t.unit && t.unit !== "$" && t.unit !== "year" ? `<i aria-hidden="true">${esc(t.unit)}</i>` : ""}</span>${done ? `<small>${ok ? "✓ Right" : `✗ The answer is ${esc(fmtNum(t, t.answer))}`}</small>` : ""}</label>`;
    }
    return "";
  }
  function wireWidget(box, t, i, done) {
    if (done) return;
    const run = cur.w.run;
    if (t.type === "multi") box.querySelectorAll(".wk-o input").forEach((x) => x.onchange = () => { run.ans[i] = [...box.querySelectorAll(".wk-o input:checked")].map((y) => +y.value); persist(); });
    if (t.type === "order") box.querySelector(".wk-ord").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; const up = b.dataset.u != null, a = +(up ? b.dataset.u : b.dataset.d), j = up ? a - 1 : a + 1, o = run.ord[i]; [o[a], o[j]] = [o[j], o[a]]; persist();
      const wb = box.querySelector(".wk-ord"); wb.outerHTML = widget(t, i, false); wireWidget(box, t, i, false); box.querySelector(`.wk-ord [data-${up ? "u" : "d"}="${j}"]:not([disabled])`)?.focus() || box.querySelector(`.wk-ord [data-${up ? "d" : "u"}="${j}"]`)?.focus(); };
    let tm;
    if (t.type === "fields") box.querySelectorAll("[data-f]").forEach((x) => x.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { run.ans[i] = [...box.querySelectorAll("[data-f]")].map((y) => y.value); persist(); }, 300); });
    if (t.type === "number") box.querySelector("[data-n]").oninput = (e) => { run.ans[i] = e.target.value; persist(); };
    box.querySelectorAll("[data-f],[data-n]").forEach((x) => x.addEventListener("keydown", (e) => { if (e.key === "Enter" && x.tagName === "INPUT") { e.preventDefault(); box.querySelector("#wkgo")?.click(); } }));
  }
  function feedback(t, i) {
    const v = cur.w.run.v[i];
    const head = v === 1 ? "Correct." : t.type === "order" ? `${Math.round(v * 100)}% in the right place.` : t.type === "fields" && v > 0 ? `${Math.round(v * t.fields.length)} of ${t.fields.length} entries right.` : "Not quite.";
    return `<div class="fb ${v === 1 ? "ok" : "no"}"><b>${head}</b> ${esc(t.explanation)}${t.slideRef && t.slideRef <= cur.d.slides.length ? ` <a href="#day-${cur.d.day}-s${t.slideRef}">Review slide ${t.slideRef}</a>` : ""}</div>`;
  }
  function complete(t, i, box, pick) {
    const run = cur.w.run, msg = box.querySelector("#wkmsg");
    let v;
    if (t.type === "mc" || t.type === "multi") {
      const p = pick || [...box.querySelectorAll(".wk-o input:checked")].map((y) => +y.value);
      if (!p.length) { msg.textContent = "Choose an answer first."; return; }
      run.ans[i] = t.type === "mc" ? p[0] : p;
      const ans = t.type === "multi" ? t.answer : [t.answer];
      v = p.length === ans.length && ans.every((x) => p.includes(x)) ? 1 : 0;
    } else if (t.type === "order") {
      v = run.ord[i].filter((kk, pos) => kk === pos).length / t.items.length;
    } else if (t.type === "fields") {
      const vals = [...box.querySelectorAll("[data-f]")].map((y) => y.value);
      const miss = vals.findIndex((x) => !x.trim()); if (miss >= 0) { msg.textContent = `Fill in “${t.fields[miss].label}” first.`; box.querySelector(`[data-f="${miss}"]`).focus(); return; }
      run.ans[i] = vals;
      const oks = t.fields.map((f, j) => fieldOk(f, vals[j]));
      v = oks.filter(Boolean).length / t.fields.length;
      // the entries land where they belong: docket dates on the Calendar, notes in Case Notes, time in Time & Billing
      t.fields.forEach((f, j) => { if (f.docket) cur.w.docket.push({ date: fd(pd(vals[j])) || vals[j], text: f.docket, ok: oks[j], task: i }); });
      if (t.app === "notes") cur.w.notes.push({ text: vals[0], ok: oks[0], task: i });
      if (t.app === "time") cur.w.time.push({ date: vals[0], hours: vals[1], text: vals[2], ok: oks.every(Boolean), task: i });
    } else if (t.type === "number") {
      const raw = box.querySelector("[data-n]").value;
      if (!isFinite(parseNum(raw))) { msg.textContent = "Enter a number."; return; }
      run.ans[i] = raw; v = Math.abs(parseNum(raw) - t.answer) <= t.tol ? 1 : 0;
    }
    run.v[i] = v;
    if (allDone() && !run.saved) {
      const r = cur.p.act[cur.a.id];
      cur.p.act[cur.a.id] = { score: scoreNow(), attempts: (r?.attempts || 0) + 1, at: new Date().toISOString() };
      run.saved = true; K.save();
    }
    persist(); drawSide(); drawChips();
    const id = curApp(), pane = document.getElementById("ipdpane");
    if (pane && ["notes", "calendar", "time", "tasks"].includes(id)) PANES[id](pane.querySelector(".aw-in"));
    const rail = document.getElementById("ipdrail"); if (rail) rail.innerHTML = navHTML(id);
    drawMove(); refit();
    const wb = document.getElementById("wkb"); showIn(wb, wb && wb.querySelector(".wk-fb"));
    document.querySelector("#ym .ym-f [data-step]")?.focus();
  }
  function retry() {
    const w = cur.w; w.run = { n: (w.run?.n || 1) + 1, v: {}, ans: {}, ord: {} };
    w.docket = w.docket.filter((x) => x.task == null); w.notes = []; w.time = [];
    drawSide(); setStep(0);
  }

  /* ---------- the reply to Atty. Raman: the AI Grader's work note (index.html drawGrader, unchanged) ---------- */
  function composeReply(el) {
    const { a, L } = cur;
    el.innerHTML = `<div class="cm"><div class="cm-h"><div class="cm-to" title="To ${esc(K.ATTY)} · RE: ${esc(shortName(L))} - ${esc(a.title)}"><b>To</b> ${esc(K.ATTY)} <b class="cm-s">Subject</b> RE: ${esc(shortName(L))} - ${esc(a.title)}</div>
        <div class="cm-tabs" role="tablist" aria-label="Work note views"><button type="button" role="tab" data-v="draft">✍️ Draft</button><button type="button" role="tab" data-v="result">📊 <span class="xl">Grader </span>Feedback</button><button type="button" role="tab" data-v="key">🔑 <span class="xl">Answer </span>Key</button></div></div>
      <div class="cm-b"><div class="aig" id="aig"></div></div><div class="cm-f wk-f" hidden></div></div>`;
    const aig = el.querySelector("#aig");
    el.querySelector(".cm-tabs").onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; cur.aigView = b.dataset.v; tabAig(aig); };
    new MutationObserver(() => tabAig(aig)).observe(aig, { childList: true });
    K.drawGrader(cur.d, a);
    tabAig(aig);
  }
  function tabAig(aig) {
    if (!aig || !aig.isConnected) return;
    const has = { draft: true, result: !!aig.querySelector(".aig-r, :scope > .fb"), key: !!aig.querySelector(".key") };
    const r = cur.p.aig?.[cur.a.id] || {}, sig = `${r.tries || 0}|${r.score ?? ""}|${!!aig.querySelector(":scope > .fb")}|${!!r.pending}`;
    const changed = cur.aigSig !== null && sig !== cur.aigSig;
    if (changed && has.result) cur.aigView = "result";
    if (cur.aigSig === null && has.result && (r.done || (r.tries || 0) >= 3)) cur.aigView = "result";
    cur.aigSig = sig;
    const v = cur.aigView && has[cur.aigView] ? cur.aigView : "draft";
    aig.dataset.view = v;
    // in the lab the Submit row is pinned in the panel's footer (beside the pager) so it is always on screen,
    // and the note box sits right under the header with the full instructions after it
    const ta = aig.querySelector("#aigta"), how = aig.querySelector(":scope > p"), foot = aig.closest(".cm")?.querySelector(":scope > .cm-f");
    if (ta && how && how.nextElementSibling === ta) { ta.after(how); how.classList.add("aig-how"); }
    if (ta && !ta.value && ta.placeholder === "Work note: ...") ta.placeholder = `Your note to ${K.ATTY}: what you checked, what you found for each task, and what needs her decision (4 to 10 sentences). Full instructions below.`;
    const pill = aig.querySelector(":scope > .aig-h .pill");
    if (pill && / attempts left$/.test(pill.textContent)) { pill.title = pill.textContent; pill.textContent = pill.textContent.replace(" attempts left", " left"); }
    const nc = aig.querySelector(":scope > .ctl");
    if (foot && nc) { foot.querySelector(":scope > .ctl")?.remove(); foot.prepend(nc); }
    const fc = foot?.querySelector(":scope > .ctl");
    const dn = fc?.querySelector("#aigdone"); if (dn && !dn.title) { dn.title = dn.textContent; dn.textContent = "Done · answer key"; }
    if (fc) fc.hidden = v !== "draft" || !fc.children.length;
    document.querySelectorAll(".cm-tabs [data-v]").forEach((b) => { const k = b.dataset.v; if (k === "inbox") return; b.disabled = !has[k]; b.classList.toggle("on", k === v); b.setAttribute("aria-selected", String(k === v)); });
    if (changed) { drawChips(); drawSide(); }
    requestAnimationFrame(() => {
      const cm = aig.closest(".cm-b"), f = cm?.parentElement.querySelector(":scope > .cm-f");
      if (f) f.hidden = false;   // reserve the footer's room before measuring
      if (cm) fit(cm, 0, true);
      if (f) f.hidden = ![...f.children].some((c) => !c.hidden);
    });
  }

  window.IPDesk = { home, activity, tidy, fieldOk };
})();
