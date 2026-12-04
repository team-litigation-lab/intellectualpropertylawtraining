/* ============================================================
   🏅 This course on the standard LSH Scorecard (js/lsh-scorecard.js, the same file in every linear LSH course), the
   EA / PA way (js/eapa-scorecard-setup.js there): it plugs in IP Law's five days, its 70% pass mark, the records it grades
   and how it grades them. Every approved trainee (trainee:<id>, written by the Worker when the LSH Training Portal signs
   them in) is on the trainer's 🏅 Scorecards by themselves, in their batch, read again once a minute while the page is open.

   What a trainee has done is the course's own progress record (localStorage "lsh-ip-progress-v1", and progress:<id>
   {rev, state} on the Worker once signed in: js/ip-session.js). Per day N, P.days[N]:
     seen      the slides seen                                  → the day's progress line (📚 Slides 12 / 74)
     kc        {best, last, attempts, at}  the Knowledge Check  → ✅ Knowledge Check (20 questions, best attempt)
     tk[i]     {score, met[], answer, feedback, by}             → ✍ Takeaway 1 and 2 (AI Grader, point by point on the rubric)
     act[id]   {score, attempts, at}       the IP Desk          → 🧪 each Skill Activity's tasks (latest attempt)
     aig[id]   {score, dims, summary, strengths, gaps, next, tries, by}
                                                                → 📝 each activity's work note (AI Grader, latest of 3)
   and P.final {best, attempts}                                 → 🎓 Final Assessment, graded on Day 5 (it closes the course)

     a day's score  = every graded piece of the day together, one not done counting 0 (the standard: EA / PA's dayTotal);
                      none done yet: no score
     a day's result = Passed when its Knowledge Check is at 70% or more (the course's own day pass rule, which opens the
                      next day); Needs work when the Knowledge Check was taken and is under 70%; In progress once
                      anything is done; else Not started
     Overall        = the average of the days started so far
     the course     = Ready when every day is passed and the Overall is 80% or more (READY, as before); Below standard
                      when every day is passed but the Overall is under 80%; In progress; Not started
   Each piece carries 🧾 why it scored that, ⭐ what was done well, ❌ what was wrong and 💡 what to do better, written
   from what was saved (and saying so when a detail wasn't). The rubric profile uses the AI Grader's four dimensions.
   The old numeric Trainer Review (the published-artifact database) is replaced by the standard's 💬 trainer feedback on
   each piece (scfb:<id>), which the trainee reads on 🏅 My Scorecard.
   ============================================================ */
(function () {
  "use strict";
  if (!window.LSHScorecard) return;
  const PASS = 70, READY = 80;
  const COURSE = () => window.COURSE || { days: [] };
  const D = () => COURSE().days || [];
  const fin = (v) => typeof v === "number" && isFinite(v);
  const two = (n) => String(n).padStart(2, "0");
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const asObj = (v) => { if (v && typeof v === "string") { try { v = JSON.parse(v); } catch (e) { return null; } } return v && typeof v === "object" ? v : null; };
  const when = (t) => { try { return t ? new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : ""; } catch (e) { return ""; } };
  const passLine = (v, mark = PASS) => v >= mark ? `${mark}% passes: this passes.` : `${mark}% passes: this is below the pass mark.`;
  const GR = () => window.LSH_GRADING || { DIMS: [] };

  /* ---------- 🧾 the graded pieces of a day ---------- */
  function kcPiece(d, x) {
    const k = x.kc, n = (d.knowledgeCheck || []).length || 20;
    if (!k || !fin(k.best)) return { name: "✅ Knowledge Check", sub: `${n} questions · not taken yet`, score: null, dims: ["accuracy"],
      why: ["Not taken yet: it counts 0 in the day's score until it is."], great: [], wrong: [], better: [`Take the Day ${d.day} Knowledge Check: ${PASS}% passes the day and opens the next one.`] };
    const b = k.best, right = Math.round(b * n / 100), att = k.attempts || 1;
    return { name: "✅ Knowledge Check", sub: `${n} questions · best of ${plural(att, "attempt")}${k.at ? " · " + when(k.at) : ""}`, score: b, dims: ["accuracy"],
      why: [`${right} of ${n} correct on the best attempt${att > 1 && fin(k.last) ? ` (last attempt ${k.last}%)` : ""}: a lower retake never lowers it.`, passLine(b) + (b >= PASS ? (d.day < D().length ? ` It opened Day ${d.day + 1}.` : " Every day's check is in.") : "")],
      great: b >= 100 ? ["Every question right."] : b >= PASS ? [`Passed at ${b}%: ${right} of ${n} right.`] : right ? [`${right} of ${n} questions right.`] : [],
      wrong: b < 100 ? [`${n - right} question${n - right === 1 ? "" : "s"} missed. Which ones isn't saved with the score: the result screen lists them with their slide after each attempt.`] : [],
      better: b >= 100 ? [] : b >= PASS ? ["Retake it to lift the score: review the missed questions' slides first."] : [`Review the missed questions' slides, then retake it: ${PASS}% passes and opens the next day.`] };
  }
  function takeawayPiece(d, x, i) {
    const t = (d.takeaways || [])[i] || {}, r = (x.tk || {})[i], rub = t.rubric || [];
    const name = `✍ Takeaway ${i + 1}`;
    if (!r || !fin(r.score)) return { name, sub: r && r.pending ? "AI Grader · handed in, waiting for the grader" : "AI Grader · not answered yet", score: null, dims: ["accuracy", "completeness", "scope"],
      why: [r && r.pending ? "Handed in: the grader grades it by itself when it's free. It counts 0 until then." : "Not answered yet: it counts 0 in the day's score until it is."], great: [], wrong: [],
      better: [r && r.pending ? "Nothing to do: the grade comes in by itself." : `Answer Takeaway ${i + 1} after the Day ${d.day} Knowledge Check (${plural(rub.length, "rubric point")}).`] };
    const met = Array.isArray(r.met) ? r.met : [], hit = rub.filter((_, j) => met[j]), miss = rub.filter((_, j) => !met[j]);
    const self = r.by === "self";
    return { name, sub: `${self ? "Self-assessed" : "AI Grader"} · ${rub.length ? `${hit.length} of ${rub.length} rubric points` : "rubric"}${r.at ? " · " + when(r.at) : ""}`, score: r.score, dims: ["accuracy", "completeness", "scope"],
      why: [self ? "Self-assessed against the rubric (no AI grader was available)." : "The AI Grader checked the answer point by point against the rubric and the model answer.",
        rub.length && met.length ? `${hit.length} of ${rub.length} rubric points met.` : "", r.feedback ? `Grader's note: ${r.feedback}` : "", passLine(r.score)].filter(Boolean),
      great: met.length ? hit.map((p) => `Met: ${p}.`) : r.score >= PASS ? [`Passed at ${r.score}%.`] : [],
      wrong: met.length ? miss.map((p) => `Missed: ${p}.`) : r.score < 100 ? ["Which rubric points were missed wasn't saved with this score."] : [],
      better: miss.length ? miss.map((p) => `Cover it next time: ${p.charAt(0).toLowerCase() + p.slice(1)}.`).concat(t.modelAnswer ? ["Compare your answer with the model answer under the Takeaway."] : []) : [] };
  }
  function actPiece(d, x, a, k) {
    const r = (x.act || {})[a.id], n = (a.tasks || []).length, name = `🧪 ${two(k + 1)} ${a.title}`;
    if (!r || !fin(r.score)) return { name, sub: `Skill Activity · ${plural(n, "task")} · not done yet`, score: null, dims: ["accuracy", "completeness"],
      why: ["Not done yet: it counts 0 in the day's score until it is."], great: [], wrong: [], better: [`Open it in the Day ${d.day} Practice Lab (the IP Desk) and work every task.`] };
    const s = r.score, got = Math.round(s * n / 100) / 1, att = r.attempts || 1;
    return { name, sub: `Skill Activity · ${plural(n, "task")} · ${att > 1 ? `attempt ${att}, the latest counts` : "1 attempt"}${r.at ? " · " + when(r.at) : ""}`, score: s, dims: ["accuracy", "completeness"],
      why: [`Each of the ${n} tasks is worth 1 (an ordering or multi-field task earns its share): about ${got} of ${n} earned.`, att > 1 ? "The latest attempt counts." : "", passLine(s)].filter(Boolean),
      great: s >= 100 ? ["Every task right."] : s >= PASS ? [`Passed at ${s}%: most of the tasks right.`] : got ? [`About ${got} of ${n} tasks' points earned.`] : [],
      wrong: s < 100 ? [`${100 - s} of the 100 points were lost. Which tasks lost them isn't saved with the score: the IP Desk marks each task when the activity is submitted.`] : [],
      better: s >= 100 ? [] : ["Re-open the activity, check each task against the exhibits and the desk manual, and submit again: the latest attempt counts."] };
  }
  function notePiece(d, x, a, k) {
    const r = (x.aig || {})[a.id], name = `📝 ${two(k + 1)} Work note`, dims = ["accuracy", "completeness", "scope", "writing"];
    if (!r || !fin(r.score)) return { name, sub: r && r.pending ? "AI Grader · handed in, waiting for the grader" : "AI Grader · not handed in yet", score: null, dims,
      why: [r && r.pending ? "Handed in: the grader grades it by itself when it's free. It counts 0 until then." : "Not handed in yet: it counts 0 in the day's score until it is."], great: [], wrong: [],
      better: [r && r.pending ? "Nothing to do: the grade comes in by itself." : `Write the work note for ${a.title} (4 to 10 sentences) and submit it to the AI Grader.`] };
    if (r.by === "self") return { name, sub: "Self-assessed against the answer key", score: r.score, dims,
      why: ["No AI grader was available, so the note was marked against the answer key by the trainee.", r.summary || "", passLine(r.score)].filter(Boolean),
      great: r.score >= PASS ? [`${r.score}% of the task results covered.`] : [], wrong: r.score < 100 ? ["Some task results weren't covered in the note."] : [],
      better: r.score < 100 ? ["Cover every task's result in the note: what was checked, what was found and what needs the attorney's decision."] : [] };
    const G = GR().DIMS || [], dl = G.map(([key, l, w]) => fin((r.dims || {})[key]) ? `${l} ${r.dims[key]}% (${w}%)` : "").filter(Boolean);
    return { name, sub: `AI Grader · attempt ${r.tries || 1} of 3, the latest counts${r.at ? " · " + when(r.at) : ""}`, score: r.score, dims,
      why: ["The AI Grader scored the note against the case file and every task's answer key, on four weighted dimensions.", dl.length ? dl.join(" · ") + "." : "", r.summary ? `Grader's note: ${r.summary}` : "", passLine(r.score)].filter(Boolean),
      great: (r.strengths || []).filter(Boolean),
      wrong: (r.gaps || []).map((g) => g && g.what ? g.what + (g.why ? ` (why it matters: ${g.why})` : "") : "").filter(Boolean),
      better: (r.gaps || []).map((g) => g && g.fix ? g.fix : "").filter(Boolean).concat(r.next ? [r.next] : []) };
  }
  function finalPiece(P) {
    const f = P.final, n = 25;
    if (!f || !fin(f.best)) return { name: "🎓 Final Assessment", sub: `${n} questions across all five days · not taken yet`, score: null, dims: ["accuracy"],
      why: ["Not taken yet: it counts 0 in Day 5's score until it is."], great: [], wrong: [], better: ["Take the Final Assessment once every day's Knowledge Check is passed."] };
    const b = f.best, right = Math.round(b * n / 100);
    return { name: "🎓 Final Assessment", sub: `${n} questions · best of ${plural(f.attempts || 1, "attempt")}${f.at ? " · " + when(f.at) : ""}`, score: b, dims: ["accuracy"],
      why: [`${right} of ${n} correct on the best attempt, drawn from all five days' Knowledge Checks.`, passLine(b)],
      great: b >= 100 ? ["Every question right."] : right ? [`${right} of ${n} right.`] : [], wrong: b < 100 ? [`${n - right} missed: which ones isn't saved with the score.`] : [],
      better: b >= 100 ? [] : ["Review the days whose questions were missed, then retake it: the best attempt counts."] };
  }
  function piecesOf(d, P) {
    const x = (P.days || {})[d.day] || {}, acts = (d.practiceLab || {}).activities || [];
    const out = [kcPiece(d, x)];
    (d.takeaways || []).forEach((_, i) => out.push(takeawayPiece(d, x, i)));
    acts.forEach((a, k) => { out.push(actPiece(d, x, a, k)); out.push(notePiece(d, x, a, k)); });
    if (d.day === D().length) out.push(finalPiece(P));
    return out;
  }
  // a day's score: every piece together, one not done counting 0; none done: no score
  function dayScore(d, P) { const ps = piecesOf(d, P || {}); return ps.some((p) => fin(p.score)) ? Math.round(ps.reduce((s, p) => s + (fin(p.score) ? p.score : 0), 0) / ps.length) : null; }

  function dayCard(d, P) {
    const x = (P.days || {})[d.day] || {}, pieces = piecesOf(d, P), kc = x.kc && x.kc.best;
    const score = dayScore(d, P), any = pieces.some((p) => fin(p.score)) || (x.seen || []).length > 0;
    const result = fin(kc) && kc >= PASS ? "Passed" : fin(kc) ? "Needs work" : any ? "In progress" : "Not started";
    const todo = pieces.filter((p) => !fin(p.score)), low = pieces.filter((p) => fin(p.score) && p.score < PASS);
    const name = (p) => p.name.replace(/^\S+\s/, "");
    let remark;
    if (result === "Not started") remark = "Not started yet.";
    else if (result === "Needs work") remark = `Knowledge Check at ${kc}%: ${PASS}% passes the day and opens the next. Review the missed questions' slides and retake it.`;
    else remark = [result === "Passed" ? `Knowledge Check passed at ${kc}%.` : `Knowledge Check still to pass (${PASS}%).`,
      low.length ? `Below ${PASS}%: ${low.map((p) => `${name(p)} (${p.score}%)`).join(", ")}.` : "",
      todo.length ? `Still to do: ${todo.length > 4 ? plural(todo.length, "graded piece") : todo.map(name).join(", ")}.` : "Every graded piece is in."].filter(Boolean).join(" ");
    const slides = (d.slides || []).length;
    return { n: d.day, score, result, remark, progress: slides ? `📚 Slides ${Math.min(slides, (x.seen || []).length)} / ${slides}` : "",
      pieces: pieces.map((p) => ({ name: p.name, sub: p.sub, score: p.score, dims: p.dims, why: p.why, great: p.great, wrong: p.wrong, better: p.better })) };
  }
  // one trainee's whole card, from their progress record
  function card(P) {
    P = P && typeof P === "object" ? P : {};
    const days = D().map((d) => dayCard(d, P));
    const started = days.filter((x) => fin(x.score)), overall = started.length ? Math.round(started.reduce((s, x) => s + x.score, 0) / started.length) : null;
    const allPassed = days.length && days.every((x) => x.result === "Passed");
    const result = overall == null && !days.some((x) => x.result !== "Not started") ? "Not started" : allPassed ? (overall >= READY ? "Ready" : "Below standard") : "In progress";
    return { days, overall, result };
  }
  const stateOf = (prog) => { prog = asObj(prog) || {}; return asObj(prog.state) || (prog.days ? prog : {}); };
  function compute(rec, extra) { return card(stateOf((extra || {})["progress:" + rec.id])); }

  /* ---------- the store: the Worker's /api/storage/list and get-many, 100 keys a request ---------- */
  const SRC = {
    async list(prefix) { const j = await window.api("/api/storage/list", { prefix }); return (j && j.keys) || []; },
    async getMany(keys) {
      const out = [], S = window.state || {};
      if (S.secure && !S.adminToken && !S.authToken) return keys.map(() => null);   // signed out: nothing to read on the Worker
      for (let i = 0; i < keys.length; i += 100) {
        const part = keys.slice(i, i + 100); let vals = null;
        try { vals = ((await window.api("/api/storage/get-many", { keys: part })) || {}).values || null; } catch (e) { vals = null; }
        part.forEach((k) => out.push(vals && vals[k] != null ? vals[k] : null));
      }
      return out;
    },
  };

  // the signed-in trainee's own records (this browser holds their latest work); signed out: this browser's progress
  function me() {
    const S = window.state || {}, A = window.IPApp; if (!A) return null;
    const id = S.traineeId || "me", t = S.trainee || {};
    return { rec: { id, name: t.fullName || t.name || (S.traineeId ? id : "You (this browser)"), batch: t.batch || A.P.batch || "" },
      extra: { ["trainee:" + id]: t, ["progress:" + id]: { state: A.P } } };
  }

  // 📐 Admin → Feedback Rubric: how the Scorecard grades (index.html's adminRubric shows it)
  function rubricHtml() {
    const R = [["✅ Knowledge Check", `Each day's 20 questions, the best attempt. ${PASS}% passes the day and opens the next.`],
      ["✍ Takeaways", "The two written answers after each Knowledge Check, graded by the AI Grader point by point against the rubric and the model answer."],
      ["🧪 Skill Activities", "Each IP Desk activity's tasks (1 point a task; an ordering or multi-field task earns its share), the latest attempt."],
      ["📝 Work notes", "Each activity's note to the attorney, graded by the AI Grader on Accuracy 35%, Completeness 30%, Scope and escalation 20% and File-ready writing 15%; the latest of 3 attempts."],
      ["🎓 Final Assessment", "25 questions across all five days, the best attempt, graded on Day 5."],
      ["📅 A day's score", "Every graded piece of the day together (13 a day, 14 on Day 5); one not done counts 0."],
      ["📅 A day's result", `Passed when its Knowledge Check is at ${PASS}% or more; Needs work under ${PASS}%; In progress once anything is done.`],
      ["🏅 Overall and Result", `The average of the days started. Ready at ${READY}% or more with every day passed; Below standard when every day is passed under ${READY}%.`],
      ["💬 Trainer feedback", "A trainer writes it under any graded piece on the trainee's card (🏅 Scorecards); the trainee reads it on 🏅 My Scorecard."]];
    const e = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
    return `<div class="tbl"><table><thead><tr><th>Graded piece</th><th>What it counts</th></tr></thead><tbody>${R.map(([t, x]) => `<tr><td><b>${e(t)}</b></td><td style="white-space:normal">${e(x)}</td></tr>`).join("")}</tbody></table></div>`;
  }
  window.IPScore = { PASS, READY, compute, card, dayScore, piecesOf, stateOf, rubricHtml, SRC };
  LSHScorecard.setup({
    course: "Intellectual Property Law Training",
    pass: PASS,
    passText: `${PASS}% (Ready at ${READY}%)`,
    days: () => D().map((d) => ({ n: d.day, title: d.title })),
    keys: (id) => ["progress:" + id],
    compute,
    list: (prefix) => SRC.list(prefix),
    getMany: (keys) => SRC.getMany(keys),
    me,
    dims: (GR().DIMS || []).map(([id, label]) => ({ id, label, icon: { accuracy: "🎯", completeness: "🧩", scope: "⚖️", writing: "✍️" }[id] || "" })),
    redraw: () => window.IPPages && window.IPPages.redraw(),
  });

  /* ---------- 🏅 the pages: 🏅 My Scorecard (#scorecards) and Admin's 🏅 Scorecards (#admin) ---------- */
  const typing = () => { const a = document.activeElement; return !!(a && (a.tagName === "TEXTAREA" || (a.tagName === "INPUT" && !/^(checkbox|radio|button|submit)$/.test(a.type)))); };
  // the panels that scroll keep their place through a redraw
  function keepScroll(app, draw) {
    const pos = [...app.querySelectorAll(".ipsc-scroll, .lsc-sec, .eash-tw, .eash-part")].map((el) => [el.id || el.className, el.scrollTop]);
    const top = app.scrollTop; draw();
    app.scrollTop = top;
    const els = [...app.querySelectorAll(".ipsc-scroll, .lsc-sec, .eash-tw, .eash-part")];
    pos.forEach(([k, s], i) => { const el = els[i]; if (el && (el.id || el.className) === k) el.scrollTop = s; });
  }
  let mineSig = "";
  function mine(app) {
    const sig = JSON.stringify((window.IPApp || {}).P || {}) + "|" + ((window.state || {}).traineeId || "");
    if (sig !== mineSig) { mineSig = sig; setTimeout(() => LSHScorecard.reloadMine(), 0); }
    const A = window.IPApp, S = window.state || {};
    const note = S.traineeId && S.authToken ? (S.paused ? "Your access to this course is paused: your progress is kept in this browser only." : "Saved to your account: your trainer sees this Scorecard.")
      : "Saved in this browser only. Open the course from the LSH Training Portal to send your scores to your trainer.";
    keepScroll(app, () => { app.innerHTML = `<section class="band ipsc"><div class="wrap stack ipsc-wrap">${A ? A.backPill() : ""}<div class="adm ipsc-adm"><p class="ipsc-save">${note}</p>${LSHScorecard.mineHtml()}</div></div></section>`; });
  }
  function admin(app, h) { keepScroll(app, () => { const A = window.IPApp; app.innerHTML = `<section class="band ipsc"><div class="wrap stack ipsc-wrap">${A ? A.backPill() : ""}<div class="adm ipsc-adm">${window.LSHAdmin.page(h)}</div></div></section>`; }); window.LSHAdmin.after(h); }
  function redraw() {
    if (typing()) return;
    const h = location.hash.slice(1), app = document.getElementById("app"); if (!app) return;
    if (h === "scorecards") mine(app);
    else if (/^admin(-rank|-people)?$/.test(h) && window.state && window.state.isAdmin) admin(app, h);
  }
  window.IPPages = { mine, admin, redraw, workerRows: () => (window.state && window.state.isAdmin ? LSHScorecard.rows() : null) };
})();
