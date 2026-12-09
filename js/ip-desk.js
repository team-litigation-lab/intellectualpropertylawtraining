/* ============================================================
   🖥 The IP Desk: the Practice Lab as the matter system an IP legal assistant works in

   Each Skill Activity (#day-N-lab-K) opens as one screen at the fictional Raman IP Law Group: the matter header with the
   work queue, an app rail, and the window of the app the work happens in. Every task sits in that app's window,
   beside what it is about (the "app" of each task in content/dayN.json):
     ✉️ Mail            Atty. Raman's assignment (built from the brief), the client e-mails in the exhibits, and the
                        reply with the work note (the AI Grader: drawGrader from index.html, unchanged)
     📞 Phone           a caller on the line
     📄 Doc Hub         the exhibits as documents (intake form, office action, letter …), paged to fit, the matter
                        cover sheet and the desk manual (file naming, subject lines, Case Notes, docket, time)
     🗒️ Case Notes      the matter's notes, searchable
     📅 Calendar        the docket: entries the trainee makes, a date calculator
     ⏱️ Time & Billing  time entries in tenths
     ✔️ Tasks           the matter's work list, and the ordering tasks
     🔤 Mark Search, 🔎 Records Status, 💵 Fees, ©️ Copyright Portal, 📜 Assignment Recordation:
                        simulated sites on the course's own fictional data (trademarkRecords, statusRecords, fees)
   Task kinds: mc, multi and order (the original skill tasks), fields (typed entries, each checked against its rule,
   "re", after tidy()) and number (a figure within "tol"). Each task is worth 1; an order task or a fields task earns
   its share of items in place / fields right. When the last task is done the activity's score is saved exactly as
   before: P.days[n].act[activityId] = {score, attempts, at}.
   Desk conveniences (read mail, docket and note entries, the attempt in progress, the open app) are kept per browser in
   localStorage "lsh-ip-desk-v1"; losing them never touches a score.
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
    docket: (x, L) => `<div class="pp-lh dk"><b>Raman IP Law Group · Docket</b><small>${esc(L.caseFile.client)}</small></div>`,
    letter: (x, L) => `<div class="pp-lh lt"><b>Correspondence</b><small>Saved to the matter from Mail · ${esc(L.caseFile.client)}</small></div>`,
    memo: (x, L) => `<div class="pp-lh mm"><b>Raman IP Law Group</b><small>Confidential · prepared for Atty. Priya Raman</small></div>`,
  };
  function bodyHTML(text) {
    const lines = String(text).split("\n"), out = [];
    let list = null, table = null;
    const flush = () => { if (list) { out.push(`<ul>${list.join("")}</ul>`); list = null; } if (table) { out.push(`<table>${table.join("")}</table>`); table = null; } };
    lines.forEach((raw) => {
      const l = raw.replace(/\s+$/, "");
      if (!l.trim()) { flush(); out.push('<div class="sp"></div>'); return; }
      if (/^\s*\|.*\|\s*$/.test(l)) {
        if (list) { out.push(`<ul>${list.join("")}</ul>`); list = null; }
        const cells = l.trim().slice(1, -1).split("|").map((c) => c.trim());
        table ||= []; const th = table.length === 0;
        table.push(`<tr>${cells.map((c) => `<${th ? "th" : "td"}>${esc(c)}</${th ? "th" : "td"}>`).join("")}</tr>`); return;
      }
      if (/^\s*-{3,}\s*$/.test(l) || /^-{3,}/.test(l.trim()) && /-{3,}$/.test(l.trim())) { flush(); out.push(l.replace(/-/g, "").trim() ? `<div class="hr"><span>${esc(l.replace(/-+/g, "").trim())}</span></div>` : '<div class="hr"></div>'); return; }
      const li = l.match(/^\s*(?:-|•)\s+(.*)$/);
      if (li) { if (table) { out.push(`<table>${table.join("")}</table>`); table = null; } (list ||= []).push(`<li>${inline(li[1])}</li>`); return; }
      flush();
      const t = l.trim();
      if (t.length < 90 && /[A-Z]/.test(t) && t === t.toUpperCase() && !/^\[/.test(t)) { out.push(`<h4>${esc(t)}</h4>`); return; }
      out.push(`<p>${inline(t)}</p>`);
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
  function docHTML(x, L, n) {
    const k = docKind(x);
    return `<article class="pp pp-${k}">${KIND_HEAD[k](x, L)}<h3 class="pp-t">${esc(x.label)}</h3><div class="pp-b">${bodyHTML(x.content)}</div><div class="pp-end">End of document · ${esc(L.caseFile.client)}</div></article>`;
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
    const at = keep && el._pz ? el._pz.at : 0;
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
    const nav = document.createElement("div");
    nav.className = "pz-nav";
    nav.innerHTML = `<button type="button" class="btn lt sm" data-pz="-1" aria-label="Previous page">◀ Prev</button><span aria-live="polite"></span><button type="button" class="btn pri sm" data-pz="1" aria-label="Next page">Next ▶</button>`;
    // the work panel's pager sits in its footer, beside the Complete button, so the item keeps the room
    const host = el.classList.contains("wk-b") && el.parentElement.querySelector(":scope > .wk-f");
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
  function pager(view, onPage) {
    const cols = view.querySelector(".pv-cols"); if (!cols) return;
    const gap = 40;
    const lay = () => {
      const w = cols.clientWidth, n = fitMode() && w > 760 ? 2 : 1;
      cols.style.columnGap = gap + "px"; cols.style.columnWidth = ((w - (n - 1) * gap) / n) + "px"; cols.style.columnCount = String(n);
      return Math.max(1, Math.round((cols.scrollWidth + gap) / (w + gap)));
    };
    let pages = 1;
    const fsz = fitMode() ? [17, 16.5, 16, 15.5, 15, 14.5, 14, 13.5] : [16];
    // the largest type that fits on one page; failing that, on two; failing that, 14px over as many pages as it takes
    const sizes = {};
    for (const f of fsz) { cols.style.fontSize = f + "px"; sizes[f] = pages = lay(); if (pages === 1) break; }
    if (pages > 1 && fitMode()) { const two = fsz.find((f) => sizes[f] <= 2); cols.style.fontSize = (two || 14) + "px"; pages = lay(); }
    if (!fitMode()) { cols.style.columnWidth = ""; cols.style.columnCount = ""; pages = 1; }
    let at = Math.min(+view.dataset.page || 0, pages - 1);
    const go = (p) => { at = Math.max(0, Math.min(pages - 1, p)); view.dataset.page = at; cols.scrollLeft = 0; cols.style.transform = pages > 1 ? `translateX(${-at * (cols.clientWidth + gap)}px)` : ""; onPage && onPage(at, pages); };
    view._go = go; go(at);
  }

  /* ---------- the desk ---------- */
  let K = null, cur = null, roT = null;
  addEventListener("resize", () => { clearTimeout(roT); roT = setTimeout(() => { if (cur && document.getElementById("ipd")) refit(); else if (document.getElementById("ipdh")) fitHome(); }, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (cur && document.getElementById("ipd")) refit(); });

  function shell(inner, d) {
    K.app.innerHTML = `<section class="band ipd-band"><div class="wrap">${inner}${K.flowBar(d)}</div></section>`;
  }
  function matterHead(d, mid) {
    const L = d.practiceLab, mno = (course().desk?.matters || {})[d.day] || "";
    return `<div class="mh-f"><span class="mh-logo" aria-hidden="true">⚖</span><div><b>Raman IP Law Group</b><small>IP Desk · Matter ${esc(mno)}</small></div></div>
      <div class="mh-c"><b title="${esc(L.caseFile.client)}">${esc(L.caseFile.client.replace(/\s*\(.*\)$/, ""))}</b><small title="${esc(L.caseFile.matter)}">${esc(L.caseFile.matter)}</small></div>${mid || ""}`;
  }

  /* ---------- 🏛 the LSH Academy lab frame: breadcrumb, the day's activities, the activity card (Brief | Desk) ----------
     The left card lists the day's activities (✓ done, the one you're on, the rest numbered); the right card has the navy
     header (title, SKILL ACTIVITY, Your Task, 💡 Tips, Brief | Desk) and either the Brief (Your Case, What to do, the desk's
     apps) or the IP Desk itself. Which view shows is kept in memory only (MODE); nothing new is saved. */
  const MODE = {};
  function sideHTML(d, k) {
    const L = d.practiceLab, p = K.dp(d.day);
    const kc = p.kc?.best;
    return `<div class="ls-h">Day ${d.day}’s Activities</div><ol class="ls-l">${L.activities.map((a, i) => { const r = p.act[a.id], on = i + 1 === k;
      return `<li><a class="ls-i ${on ? "on" : r ? "dn" : ""}" href="#day-${d.day}-lab-${i + 1}" ${on ? 'aria-current="step"' : ""} title="${esc(a.title)}"><span class="ls-n" aria-hidden="true">${r && !on ? "✓" : two(i + 1)}</span>${r && !on ? `<span class="lsr">Completed: </span>` : ""}<span class="ls-t">${esc(a.title)}${r ? `<small>Tasks ${r.score}%${p.aig?.[a.id]?.score != null ? ` · Note ${p.aig[a.id].score}%` : ""}</small>` : `<small>${a.minutes || 10} min · ${a.tasks.length} items</small>`}</span></a></li>`; }).join("")}
      <li><a class="ls-i kc ${kc != null && kc >= K.PASS ? "dn" : ""}" href="#day-${d.day}-quiz"><span class="ls-n" aria-hidden="true">${kc != null && kc >= K.PASS ? "✓" : "✅"}</span><span class="ls-t">Knowledge Check<small>${kc != null ? `Best ${kc}%` : `20 questions · ${K.PASS}% to pass`}</small></span></a></li></ol>`;
  }
  function frame(d, k, o) {
    const L = d.practiceLab, n = L.activities.length;
    return `<div class="lab" id="lab" data-mode="${o.mode}">
      <nav class="lab-crumb" aria-label="Breadcrumb"><a class="lab-back" href="#day-${d.day}">← Back to Day ${d.day}</a><span class="lc-t">Practice Lab · Day ${d.day}${k ? ` · Activity ${k} of ${n}` : ""} · <b>${esc(o.title)}</b></span></nav>
      <div class="lab-g">
        <aside class="lab-side" id="labside" aria-label="Day ${d.day}’s activities">${sideHTML(d, k)}</aside>
        <section class="lab-card" aria-labelledby="labt">
          <header class="lab-hd"><div class="lh-t"><div class="lh-r1"><h2 id="labt">${esc(o.title)}</h2><span class="sa-b">${o.badge}</span></div><small>${o.sub}</small></div>
            <div class="lh-a">${o.toggle ? `<div class="lab-tog" role="tablist" aria-label="View"><button type="button" role="tab" data-mode="brief" aria-selected="${o.mode === "brief"}">📋 Brief</button><button type="button" role="tab" data-mode="desk" aria-selected="${o.mode === "desk"}">🖥 Desk</button></div>` : ""}<button type="button" class="btn tips" id="labtips" aria-haspopup="dialog">💡 Tips</button>${o.go || ""}</div></header>
          <div class="lab-bd">${o.body}</div>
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
        <div class="lt-s"><div class="lt-k">How the desk works</div><ul><li>Each assignment arrives in ✉️ Mail; every work item opens in the app where it really happens.</li><li>Typed entries are checked against the firm's desk manual; figures must be exact.</li><li>Your score is the share of work items right, latest attempt. Then reply to ${esc(K.ATTY_SHORT)} with your work note: 3 attempts, latest counts.</li></ul>
        ${a && a.slideRefs?.length ? `<div class="lt-k">Review the lesson</div><div class="lt-sl">${a.slideRefs.map((n) => `<a href="#day-${d.day}-s${n}">Slide ${n}</a>`).join("")}</div>` : ""}</div></div></div></div>`;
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

  /* ---------- the Practice Lab home: the matter and its five assignments ---------- */
  function home(d, kit) {
    K = kit; cur = null;
    const L = d.practiceLab, p = K.dp(d.day), lp = K.labPct(d), mno = (course().desk?.matters || {})[d.day] || "";
    const nx = L.activities.findIndex((a) => !p.act[a.id]), go = nx < 0 ? 1 : nx + 1;
    const body = `<div class="ipd ipd-home lb-home" id="ipdh"><div class="lb-hg">
        <div class="lb-hc"><div class="lb ipd-fit"><div class="lb-case"><div class="lb-cb"><span aria-hidden="true">📁</span> Your Case</div><div class="lb-cx">
          <p class="lb-cl"><b>${esc(L.caseFile.client)}</b><span class="mono-f">Matter ${esc(mno)}</span>${lp == null ? "" : K.chip(lp, "Lab " + lp + "%")}</p>
          <p class="lb-mt">${esc(L.caseFile.matter)}</p>
          <p class="lb-br">${esc(L.caseFile.summary)}</p></div></div></div></div>
        <div class="lb-hc"><div class="lb ipd-fit"><div><div class="lb-k">Your role</div><p class="lb-p">${esc(L.role)}. ${esc(K.ATTY)} supervises the file and makes every legal call.</p></div>
          <div><div class="lb-k">How the desk works</div><ul class="lb-ul">
            <li>Each assignment arrives in ✉️ Mail. Every work item opens in the app where it really happens: 📄 Doc Hub, 🗒️ Case Notes, 📅 Calendar, ⏱️ Time & Billing, ✔️ Tasks, and the simulated 🔤 Mark Search, 🔎 Records Status and 💵 Fees sites.</li>
            <li>Typed entries (file names, subject lines, notes, deadlines, time) are checked against the firm's desk manual; figures must be exact.</li>
            <li>Your score is the share of work items right, latest attempt. Then reply to ${esc(K.ATTY_SHORT)} with your work note for the AI Grader: 3 attempts, latest counts.</li></ul></div>
</div></div>
      </div></div>`;
    shell(frame(d, 0, { mode: "home", go: `<a class="btn pri lb-gob" href="#day-${d.day}-lab-${go}" title="${esc(L.activities[go - 1].title)}">${nx < 0 ? "Review" : p.act[L.activities[0].id] ? "Continue" : "Start"} Activity ${two(go)} →</a>`, title: L.title, badge: "Practice Lab", sub: `The matter · ${L.activities.length} assignments from ${esc(K.ATTY_SHORT)}`, body }), d);
    K.app.querySelector("#labtips").onclick = () => openTips(d, null);
    fitHome();
  }
  function fitHome() { document.querySelectorAll("#ipdh .ipd-fit").forEach((el) => fit(el, 0, true)); }

  /* ---------- a Skill Activity at the desk ---------- */
  function activity(d, k, kit) {
    K = kit;
    const L = d.practiceLab, a = L.activities[k - 1];
    const w = W(a.id), p = K.dp(d.day);
    if (!w.run || w.run.n == null) w.run = { n: 1, v: {}, ans: {}, ord: {} };
    const ms = mails(d, a, K);
    if (!w.read.includes("assign")) { w.read.push("assign"); }
    cur = { d, k, a, L, w, p, ms, app: w.view.app || "mail", task: w.view.task ?? null, mail: w.view.mail || "assign", doc: w.view.doc ?? 1, aigView: null, aigSig: null };
    if (cur.task == null) cur.task = firstOpen();
    persist();
    const mode = MODE[a.id] || (Object.keys(w.run.v || {}).length || w.view.app ? "desk" : "brief");
    shell(frame(d, k, { mode, toggle: true, title: a.title, badge: "Skill Activity", sub: `Your Task · from ${esc(K.ATTY_SHORT)} · ${a.minutes || 10} min · ${a.tasks.length} work items`,
      body: `<div class="lab-brief" id="labbrief">${briefHTML()}</div><div class="ipd" id="ipd"><header class="ipd-mh" id="ipdmh"></header><div class="ipd-body"><nav class="ipd-rail" id="ipdrail" aria-label="Desk apps"></nav><section class="ipd-win" id="ipdwin"></section></div></div>` }), d);
    const lab = K.app.querySelector("#lab");
    lab.querySelector(".lab-tog").onclick = (e) => { const b = e.target.closest("[data-mode]"); if (b) setMode(b.dataset.mode); };
    lab.querySelector("#labtips").onclick = () => openTips(d, a);
    lab.querySelector("#labbrief").onclick = (e) => { const b = e.target.closest("[data-go]"); if (!b) return; const g = b.dataset.go; setMode("desk"); if (g === "reply") openReply(); else if (/^\d+$/.test(g)) openTask(+g); else openApp(g); };
    drawHead(); drawRail(); drawWin();
    if (mode === "brief") requestAnimationFrame(() => fit(K.app.querySelector("#labbrief .lb"), 0, true));
  }
  function setMode(m) {
    const lab = document.getElementById("lab"); if (!lab || !cur) return;
    MODE[cur.a.id] = m; lab.dataset.mode = m;
    lab.querySelectorAll(".lab-tog [data-mode]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.mode === m)));
    if (m === "brief") { const b = document.getElementById("labbrief"); b.innerHTML = briefHTML(); fit(b.querySelector(".lb"), 0, true); }
    else refit();
  }
  // the Brief: Your Case (the assignment, from the activity's brief) and What to do (its work items, in order)
  function briefHTML() {
    const { d, a, L, w } = cur, mno = (course().desk?.matters || {})[d.day] || "", used = usedApps(), sites = [...SITES, "copyright", "assign"].filter((x) => used.includes(x));
    const steps = tasks().map((t, i) => { const v = w.run.v[i]; return `<li class="${v == null ? "" : v === 1 ? "ok" : "dn"}"><button type="button" data-go="${i}"><span class="n">${v == null ? i + 1 : "✓"}</span><span class="tx">${esc(t.prompt)}</span><em>${APPS[t.app].icon} ${esc(APPS[t.app].name)}</em></button></li>`; }).join("");
    const app = (id) => `<button type="button" class="btn nv" data-go="${id}"><span aria-hidden="true">${APPS[id].icon}</span> ${esc(APPS[id].name)}</button>`;
    return `<div class="lb ipd-fit">
      <div class="lb-case"><div class="lb-cb"><span aria-hidden="true">📁</span> Your Case</div><div class="lb-cx"><p class="lb-cl"><b>${esc(L.caseFile.client)}</b><span class="mono-f">Matter ${esc(mno)}</span></p><p class="lb-br">${esc(a.brief)}</p></div></div>
      <div class="lb-k">What to do</div>
      <ol class="lb-st">${steps}<li class="${cur.p.aig?.[a.id]?.score != null ? "ok" : ""}"><button type="button" data-go="reply"><span class="n">${cur.p.aig?.[a.id]?.score != null ? "✓" : tasks().length + 1}</span><span class="tx">Reply to ${esc(K.ATTY_SHORT)} with your work note: what you checked, what you found and what needs her decision.</span><em>📝 Mail</em></button></li></ol>
      <div class="lb-apps" role="group" aria-label="Open the IP Desk">${ALWAYS.map(app).join("")}${sites.map(app).join("")}</div>
    </div>`;
  }
  const tasks = () => cur.a.tasks;
  const firstOpen = () => { const i = tasks().findIndex((_, j) => cur.w.run.v[j] == null); return i < 0 ? null : i; };
  const allDone = () => tasks().every((_, j) => cur.w.run.v[j] != null);
  const scoreNow = () => Math.round(100 * tasks().reduce((s, _, j) => s + (cur.w.run.v[j] || 0), 0) / tasks().length);
  const usedApps = () => [...new Set(tasks().map((t) => t.app))];

  function drawHead() {
    const { d, k, a, p, w } = cur, r = p.act[a.id], g = p.aig?.[a.id];
    const chips = tasks().map((t, i) => { const v = w.run.v[i]; const cls = v == null ? "" : v === 1 ? "ok" : v > 0 ? "part" : "no";
      return `<button type="button" class="wq ${cls} ${cur.task === i && cur.app === t.app ? "on" : ""}" data-t="${i}" title="Work item ${i + 1}: ${esc(APPS[t.app]?.name)}" aria-label="Work item ${i + 1} in ${esc(APPS[t.app]?.name)}${v == null ? ", open" : v === 1 ? ", right" : ", done"}"><span>${i + 1}</span>${APPS[t.app]?.icon || ""}</button>`; }).join("");
    document.getElementById("ipdmh").innerHTML = matterHead(d, `<div class="mh-a"><small>Skill Activity ${two(k)} of ${two(cur.L.activities.length)}</small><b title="${esc(a.title)}">${esc(a.title)}</b></div>
      <div class="mh-q" role="group" aria-label="Work queue"><small>Work queue</small><div>${chips}<button type="button" class="wq note ${cur.app === "mail" && cur.mail === "reply" ? "on" : ""}" data-reply="1" title="Reply to ${esc(K.ATTY_SHORT)} with your work note" aria-label="Work note to ${esc(K.ATTY_SHORT)}">📝</button></div></div>
      <div class="mh-r">${allDone() ? K.chip(scoreNow(), "Tasks " + scoreNow() + "%") : r ? K.chip(r.score, "Last " + r.score + "%") : `<span class="pill">${a.minutes || 10} min</span>`}${g?.score != null ? K.chip(g.score, "Note " + g.score + "%") : ""}<a class="btn lt sm" href="#day-${d.day}-lab">All assignments</a></div>`);
    document.getElementById("ipdmh").onclick = (e) => { const b = e.target.closest(".wq"); if (!b) return; if (b.dataset.reply) openReply(); else openTask(+b.dataset.t); };
    const side = document.getElementById("labside"); if (side) side.innerHTML = sideHTML(d, k);
  }
  function unread() { return cur.ms.filter((m) => !cur.w.read.includes(m.id)).length; }
  function drawRail() {
    const used = usedApps(), list = [...ALWAYS, ...(used.includes("phone") ? ["phone"] : [])], sites = [...SITES, ...["copyright", "assign"].filter((x) => used.includes(x))];
    const btn = (id) => { const A = APPS[id], open = tasks().filter((t, i) => t.app === id && cur.w.run.v[i] == null).length, badge = id === "mail" ? unread() : 0;
      return `<button type="button" class="rl ${cur.app === id ? "on" : ""}" data-app="${id}" ${cur.app === id ? 'aria-current="page"' : ""} aria-label="${esc(A.name)}${badge ? `, ${badge} unread` : ""}${open ? `, ${open} work item${open > 1 ? "s" : ""}` : ""}"><span class="ic" aria-hidden="true">${A.icon}</span><span class="nm">${esc(A.name)}</span>${badge ? `<span class="bd">${badge}</span>` : open ? `<span class="bd wk">${open}</span>` : ""}</button>`; };
    const rail = document.getElementById("ipdrail");
    rail.innerHTML = `<div class="rl-g">Matter</div>${list.map(btn).join("")}<div class="rl-g">Sites · simulated</div>${sites.map(btn).join("")}`;
    rail.onclick = (e) => { const b = e.target.closest(".rl"); if (!b) return; openApp(b.dataset.app); };
  }
  function save() { cur.w.view = { app: cur.app, task: cur.task, mail: cur.mail, doc: cur.doc }; persist(); }
  function openApp(id) { cur.app = id; if (id !== "mail" && cur.mail === "reply") cur.mail = "assign"; const t = tasks().findIndex((x, i) => x.app === id && cur.w.run.v[i] == null); const any = tasks().findIndex((x) => x.app === id); cur.task = t >= 0 ? t : any >= 0 ? any : cur.task; save(); drawHead(); drawRail(); drawWin(); }
  function openTask(i) { cur.task = i; cur.app = tasks()[i].app; if (cur.mail === "reply") cur.mail = "assign"; save(); drawHead(); drawRail(); drawWin(); }
  function openReply() { cur.app = "mail"; cur.mail = "reply"; save(); drawHead(); drawRail(); drawWin(); }

  const winTitle = (id) => {
    const { L, a } = cur, sn = shortName(L);
    return { mail: cur.mail === "reply" ? `RE: ${sn} - ${a.title}` : `Inbox · ${sn} matter`, phone: "Front desk · line 1", docs: `${sn} · Doc Hub`, notes: `${sn} · Case Notes`, calendar: `${sn} · Calendar (docket)`, time: `${sn} · Time & Billing`, tasks: `${sn} · Work list`,
      marks: "Federal Mark Search · simulated register", status: "IP Records Status · simulated", fees: "Official fee schedules · course snapshot", copyright: "Copyright Registration Portal · simulated", assign: "Assignment Recordation · simulated" }[id];
  };
  function drawWin() {
    const id = cur.app, A = APPS[id], win = document.getElementById("ipdwin");
    const reply = id === "mail" && cur.mail === "reply", wide = reply || !tasks().some((t) => t.app === id);
    win.className = `ipd-win app-${id}${wide ? " wide" : ""}`;
    win.setAttribute("aria-label", `${A.name} window`);
    win.innerHTML = `<div class="aw-bar"><span class="aw-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="aw-app"><b aria-hidden="true">${A.icon}</b>${esc(A.site || A.name)}</span><span class="aw-title">${esc(winTitle(id))}</span>${A.site ? '<span class="aw-sim">SIMULATED · fictional records</span>' : ""}</div>
      <div class="aw-main"><div class="aw-pane" id="ipdpane"></div>${wide ? "" : `<aside class="aw-work" id="ipdwork" aria-label="${esc(A.work)}"></aside>`}</div>`;
    (PANES[id] || (() => {}))(document.getElementById("ipdpane"));
    if (!wide) drawWork();
    refit();
  }
  function refit() {
    const lab = document.getElementById("lab");
    if (lab && lab.dataset.mode === "brief") { fit(lab.querySelector("#labbrief .lb"), 0, true); return; }
    const pane = document.getElementById("ipdpane");
    if (!pane) return;
    pane.querySelectorAll(".pv").forEach((v) => v._pg && v._pg());
    pane.querySelectorAll(".ipd-fit").forEach((el) => fit(el, 0, true));
    const wk = document.getElementById("ipdwork"); if (wk) fit(wk.querySelector(".wk-b"), 0, true);
    const aig = document.getElementById("aig"); if (aig) fit(aig.closest(".cm-b"), 0, true);
  }

  /* ---------- panes ---------- */
  const PANES = {};
  PANES.mail = (el) => {
    if (cur.mail === "reply") return composeReply(el);
    const m = cur.ms.find((x) => x.id === cur.mail) || cur.ms[0];
    if (!cur.w.read.includes(m.id)) { cur.w.read.push(m.id); persist(); setTimeout(drawRail, 0); }
    el.innerHTML = `<div class="ml"><div class="ml-l" role="list" aria-label="Messages">${cur.ms.map((x) => `<button type="button" role="listitem" class="ml-i ${x.id === m.id ? "on" : ""} ${cur.w.read.includes(x.id) ? "" : "un"}" data-m="${x.id}"><span class="ml-f">${cur.w.read.includes(x.id) ? "" : '<i class="dot" aria-label="unread"></i>'}${esc(who(x.from))}</span><span class="ml-s">${esc(x.subject)}</span><span class="ml-d">${esc(x.date)}${x.atts?.length ? " · 📎" : ""}</span></button>`).join("")}</div>
      <div class="ml-rw"><div class="ml-r ipd-fit"><div class="ml-h"><h3>${esc(m.subject)}</h3><div><b>From</b> ${esc(m.from)}</div>${m.to ? `<div><b>To</b> ${esc(m.to)}</div>` : ""}${m.cc ? `<div><b>Cc</b> ${esc(m.cc)}</div>` : ""}<div><b>Date</b> ${esc(m.date)}</div></div>
        <div class="ml-body">${esc(m.body).replace(/\n/g, "<br>")}</div>
        ${m.atts?.length ? `<div class="ml-at">${m.atts.map((i) => `<button type="button" class="att" data-doc="${i + 1}">📎 ${esc(exLabel(cur.a.exhibits[i], i))}<small>${esc(cur.a.exhibits[i].label.replace(/^Exhibit\s*\S+\s*(\(excerpt\))?\s*-\s*/i, ""))}</small></button>`).join("")}</div>` : ""}
        ${m.assign ? `<div class="ml-act"><button type="button" class="btn pri" id="mlreply">↩ Reply with your work note</button><span>${allDone() ? "" : `${tasks().filter((_, i) => cur.w.run.v[i] == null).length} work item(s) still open in your work queue.`}</span>${allDone() ? summaryHTML() : `<button type="button" class="btn lt sm" data-next="${firstOpen()}">Start item ${firstOpen() + 1}: ${APPS[tasks()[firstOpen()].app].icon} ${esc(APPS[tasks()[firstOpen()].app].name)} →</button>`}</div>` : ""}</div></div></div>`;
    el.querySelector(".ml-l").onclick = (e) => { const b = e.target.closest(".ml-i"); if (!b) return; cur.mail = b.dataset.m; save(); drawRail(); PANES.mail(el); refit(); };
    el.querySelectorAll(".att").forEach((b) => b.onclick = () => { cur.doc = +b.dataset.doc; openApp("docs"); });
    const rb = el.querySelector("#mlreply"); if (rb) rb.onclick = openReply;
    el.querySelectorAll("[data-next]").forEach((b) => b.onclick = () => { const n = b.dataset.next; if (n === "reply") openReply(); else if (n === "retry") retry(); else openTask(+n); });
  };
  PANES.phone = (el) => {
    el.innerHTML = `<div class="ph ipd-fit"><div class="ph-card"><span class="ph-ic" aria-hidden="true">📞</span><div><b>Incoming call · line 1</b><small>${TODAY} · Raman IP Law Group front desk</small></div><span class="ph-live">● On the line</span></div>
      <div class="ph-rule"><b>Before you say anything</b><ul><li>Confirm who is calling and whether they are the client.</li><li>No legal advice, and no client information to anyone who is not the client.</li><li>Take a full message for ${esc(K.ATTY_SHORT)}: name, number, what they want, when.</li></ul></div>
      <div class="ph-log"><b>Call log</b><div>${TODAY} · Line 1 · caller in the work item → message for ${esc(K.ATTY_SHORT)}</div></div></div>`;
  };
  PANES.docs = (el) => {
    const ex = cur.a.exhibits || [];
    const docs = [{ t: "Cover sheet", h: coverHTML(cur.d, cur.L, K) }, ...ex.map((x, i) => ({ t: exLabel(x, i), h: docHTML(x, cur.L, i) })), { t: "Desk manual", h: manualHTML() }];
    const at = Math.min(cur.doc ?? 1, docs.length - 1);
    el.innerHTML = `<div class="dh"><div class="dh-tabs" role="tablist" aria-label="Documents">${docs.map((x, i) => `<button type="button" role="tab" aria-selected="${i === at}" class="${i === at ? "on" : ""}" data-i="${i}">${i === 0 ? "🗂 " : i === docs.length - 1 ? "📘 " : "📄 "}${esc(x.t)}</button>`).join("")}</div>
      <div class="pv" tabindex="0" role="document" aria-label="${esc(docs[at].t)}, use the arrow keys to turn pages"><div class="pv-clip"><div class="pv-cols">${docs[at].h}</div></div></div>
      <div class="pv-nav"><button type="button" class="btn lt sm" id="pvp" aria-label="Previous page">◀</button><span id="pvn" aria-live="polite">Page 1 of 1</span><button type="button" class="btn lt sm" id="pvx" aria-label="Next page">▶</button><span class="pv-fn">${at > 0 && at < docs.length - 1 ? "Saved in the Doc Hub" : at === 0 ? "Matter cover sheet" : "Firm conventions"}</span></div></div>`;
    el.querySelector(".dh-tabs").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; cur.doc = +b.dataset.i; save(); PANES.docs(el); refit(); };
    const v = el.querySelector(".pv"), n = el.querySelector("#pvn");
    v._pg = () => pager(v, (p, ps) => { n.textContent = `Page ${p + 1} of ${ps}`; el.querySelector("#pvp").disabled = p === 0; el.querySelector("#pvx").disabled = p >= ps - 1; });
    el.querySelector("#pvp").onclick = () => v._go && v._go(+v.dataset.page - 1);
    el.querySelector("#pvx").onclick = () => v._go && v._go(+v.dataset.page + 1);
    v.onkeydown = (e) => { if (e.key === "ArrowRight" || e.key === "PageDown") { v._go(+v.dataset.page + 1); e.preventDefault(); } if (e.key === "ArrowLeft" || e.key === "PageUp") { v._go(+v.dataset.page - 1); e.preventDefault(); } };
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
    el.innerHTML = `<div class="tl ipd-fit"><div class="tl-h"><b>✔️ My Day · ${esc(shortName(cur.L))} matter</b><span>${tasks().filter((_, i) => cur.w.run.v[i] != null).length} of ${tasks().length} done</span></div>
      <ul>${tasks().map((t, i) => { const v = cur.w.run.v[i]; return `<li class="${v != null ? "done" : ""}"><button type="button" data-t="${i}"><span class="bx" aria-hidden="true">${v != null ? "✓" : ""}</span><span class="tx">${APPS[t.app].icon} ${esc(t.prompt.length > 96 ? t.prompt.slice(0, 94) + "…" : t.prompt)}</span><span class="ap">${esc(APPS[t.app].name)}</span></button></li>`; }).join("")}
      <li class="${cur.p.aig?.[cur.a.id]?.score != null ? "done" : ""}"><button type="button" data-reply="1"><span class="bx" aria-hidden="true">${cur.p.aig?.[cur.a.id]?.score != null ? "✓" : ""}</span><span class="tx">📝 Reply to ${esc(K.ATTY_SHORT)} with the work note</span><span class="ap">Mail</span></button></li></ul></div>`;
    el.querySelector("ul").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.reply) openReply(); else openTask(+b.dataset.t); };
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

  /* ---------- the work panel: the current app's work item ---------- */
  function drawWork() {
    const box = document.getElementById("ipdwork"); if (!box) return;
    const id = cur.app, mine = tasks().map((t, i) => [t, i]).filter(([t]) => t.app === id);
    let i = cur.task != null && tasks()[cur.task]?.app === id ? cur.task : mine.length ? (mine.find(([, j]) => cur.w.run.v[j] == null) || mine[0])[1] : null;
    if (i == null) { box.innerHTML = `<div class="wk-h"><b>${APPS[id].icon} ${esc(APPS[id].work)}</b></div><div class="wk-b">${queueHTML()}</div>`; wireQueue(box); return; }
    cur.task = i; save();
    const t = tasks()[i], v = cur.w.run.v[i], done = v != null;
    box.innerHTML = `<div class="wk-h"><b>${APPS[id].icon} ${esc(APPS[id].work)}</b>${mine.length > 1 ? `<span class="wk-n">${mine.map(([, j]) => `<button type="button" class="${j === i ? "on" : ""} ${cur.w.run.v[j] != null ? "dn" : ""}" data-t="${j}" aria-label="Work item ${j + 1}">${j + 1}</button>`).join("")}</span>` : ""}<span class="wk-c">Item ${i + 1} of ${tasks().length} · ${KIND[t.type]}</span></div>
      <div class="wk-b" id="wkb"><div class="wk-p" id="wkp${i}">${esc(t.prompt)}</div>${widget(t, i, done)}<div class="wk-fb" aria-live="polite">${done ? feedback(t, i) : ""}</div></div>
      <div class="wk-f">${done ? nextBtn(i) : `<button type="button" class="btn pri" id="wkgo">✓ Complete item ${i + 1}</button><span id="wkmsg" role="status"></span>`}</div>`;
    box.querySelectorAll(".wk-n button").forEach((b) => b.onclick = () => openTask(+b.dataset.t));
    wireWidget(box, t, i, done);
    const go = box.querySelector("#wkgo"); if (go) go.onclick = () => complete(t, i, box);
    box.querySelectorAll("[data-next]").forEach((b) => b.onclick = () => { const n = b.dataset.next; if (n === "reply") openReply(); else if (n === "retry") retry(); else openTask(+n); });
  }
  function queueHTML() {
    return `<p class="wk-q">No work item in this app. Your work queue:</p><ol class="wk-ql">${tasks().map((t, i) => { const v = cur.w.run.v[i]; return `<li><button type="button" data-t="${i}" class="${v == null ? "" : v === 1 ? "ok" : "no"}">${APPS[t.app].icon} <b>${esc(APPS[t.app].name)}</b> · ${esc(t.prompt.slice(0, 70))}${t.prompt.length > 70 ? "…" : ""}<span>${v == null ? "open" : Math.round(v * 100) + "%"}</span></button></li>`; }).join("")}</ol>${allDone() ? summaryHTML() : ""}`;
  }
  function wireQueue(box) { box.querySelectorAll(".wk-ql button").forEach((b) => b.onclick = () => openTask(+b.dataset.t)); box.querySelectorAll("[data-next]").forEach((b) => b.onclick = () => { const n = b.dataset.next; if (n === "reply") openReply(); else if (n === "retry") retry(); }); }
  function summaryHTML() {
    const sc = scoreNow(), { d, k, L } = cur;
    const nx = k < L.activities.length ? `<a class="btn lt sm" href="#day-${d.day}-lab-${k + 1}">Next<span class="xl"> assignment</span> →</a>` : `<a class="btn lt sm" href="#day-${d.day}-quiz">Knowledge Check →</a>`;
    return `<div class="wk-sum"><span class="chip ${K.tint(sc)}">${sc}%</span><span class="xl">Work queue done · saved to your Scorecard.</span><button type="button" class="btn pri sm" data-next="reply">📝 Reply<span class="xl"> to ${esc(K.ATTY_SHORT)}</span></button><button type="button" class="btn lt sm" data-next="retry">↻ Retry<span class="xl"> activity</span></button>${nx}</div>`;
  }
  function nextBtn(i) {
    const nxt = tasks().findIndex((_, j) => cur.w.run.v[j] == null);
    if (nxt >= 0) return `<button type="button" class="btn pri" data-next="${nxt}">Next work item: ${APPS[tasks()[nxt].app].icon} ${esc(APPS[tasks()[nxt].app].name)} →</button>`;
    return summaryHTML();
  }

  // ---- widgets
  function seedShuffle(n, seed) { let o = [...Array(n).keys()], tries = 0; const sh = (s) => { const a = o.slice(); for (let i = a.length - 1; i > 0; i--) { s = s * 16807 % 2147483647; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }; let r; do { r = sh(seed + tries++); } while (r.every((v, i) => v === i) && tries < 9); return r; }
  function widget(t, i, done) {
    const a = cur.w.run.ans[i];
    if (t.type === "mc" || t.type === "multi") {
      const ans = t.type === "multi" ? t.answer : [t.answer], picked = Array.isArray(a) ? a : a != null ? [a] : [];
      return `<div class="wk-o" role="${t.type === "mc" ? "radiogroup" : "group"}" aria-labelledby="wkp${i}">${t.options.map((o, j) => `<label class="wo ${done ? (ans.includes(j) ? "right" : picked.includes(j) ? "wrong" : "") : ""}"><input type="${t.type === "mc" ? "radio" : "checkbox"}" name="wk${i}" value="${j}" ${picked.includes(j) ? "checked" : ""} ${done ? "disabled" : ""}><span>${esc(o)}</span></label>`).join("")}</div>`;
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
    if (t.type === "mc" || t.type === "multi") box.querySelectorAll(".wk-o input").forEach((x) => x.onchange = () => { const p = [...box.querySelectorAll(".wk-o input:checked")].map((y) => +y.value); run.ans[i] = t.type === "mc" ? p[0] : p; persist(); });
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
    return `<div class="fb ${v === 1 ? "ok" : "no"}"><b>${head}</b> ${esc(t.explanation)}${t.slideRef ? ` <a href="#day-${cur.d.day}-s${t.slideRef}">Review slide ${t.slideRef}</a>` : ""}</div>`;
  }
  function complete(t, i, box) {
    const run = cur.w.run, msg = box.querySelector("#wkmsg");
    let v;
    if (t.type === "mc" || t.type === "multi") {
      const p = [...box.querySelectorAll(".wk-o input:checked")].map((y) => +y.value);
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
    persist(); drawHead(); drawRail(); PANES[cur.app] && ["notes", "calendar", "time", "tasks"].includes(cur.app) && PANES[cur.app](document.getElementById("ipdpane")); drawWork(); refit();
    const wb = document.getElementById("wkb"); showIn(wb, wb && wb.querySelector(".wk-fb"));
    document.querySelector("#ipdwork [data-next]")?.focus();
  }
  function retry() {
    const w = cur.w; w.run = { n: (w.run?.n || 1) + 1, v: {}, ans: {}, ord: {} };
    w.docket = w.docket.filter((x) => x.task == null); w.notes = []; w.time = [];
    cur.task = 0; cur.app = tasks()[0].app; save(); drawHead(); drawRail(); drawWin();
  }

  /* ---------- the reply to Atty. Raman: the AI Grader's work note (index.html drawGrader, unchanged) ---------- */
  function composeReply(el) {
    const { a, L } = cur;
    el.innerHTML = `<div class="cm"><div class="cm-h"><div><b>To</b> ${esc(K.ATTY)}</div><div><b>Subject</b> RE: ${esc(shortName(L))} - ${esc(a.title)}</div>
        <div class="cm-tabs" role="tablist" aria-label="Work note views"><button type="button" role="tab" data-v="draft">✍️ Draft</button><button type="button" role="tab" data-v="result">📊 Grader feedback</button><button type="button" role="tab" data-v="key">🔑 Answer key</button><button type="button" class="cm-back" data-v="inbox">← Inbox</button></div></div>
      <div class="cm-b"><div class="aig" id="aig"></div></div></div>`;
    const aig = el.querySelector("#aig");
    el.querySelector(".cm-tabs").onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; if (b.dataset.v === "inbox") { cur.mail = "assign"; save(); drawHead(); drawWin(); return; } cur.aigView = b.dataset.v; tabAig(aig); };
    new MutationObserver(() => tabAig(aig)).observe(aig, { childList: true });
    K.drawGrader(cur.d, a);
    tabAig(aig);
  }
  function tabAig(aig) {
    if (!aig || !aig.isConnected) return;
    const has = { draft: true, result: !!aig.querySelector(".aig-r, :scope > .fb"), key: !!aig.querySelector(".key") };
    const r = cur.p.aig?.[cur.a.id] || {}, sig = `${r.tries || 0}|${r.score ?? ""}|${!!aig.querySelector(":scope > .fb")}|${!!r.pending}`;
    if (cur.aigSig !== null && sig !== cur.aigSig && has.result) cur.aigView = "result";
    if (cur.aigSig === null && has.result && (r.done || (r.tries || 0) >= 3)) cur.aigView = "result";
    cur.aigSig = sig;
    let v = cur.aigView && has[cur.aigView] ? cur.aigView : "draft";
    aig.dataset.view = v;
    document.querySelectorAll(".cm-tabs [data-v]").forEach((b) => { const k = b.dataset.v; if (k === "inbox") return; b.disabled = !has[k]; b.classList.toggle("on", k === v); b.setAttribute("aria-selected", String(k === v)); });
    drawHead();
    requestAnimationFrame(() => fit(aig.closest(".cm-b"), 0, true));
  }

  window.IPDesk = { home, activity, tidy, fieldOk };
})();
