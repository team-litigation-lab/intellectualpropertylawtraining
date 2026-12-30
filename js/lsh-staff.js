/* 🧑‍💼 lsh-staff.js — the self-paced staff edition of this course, on the course's own site.
   LSH staff open the course from its Staff card on the LSH Training Portal, whose ticket names the topic "STAFF …". This file sees
   that and takes out everything a trainer runs, because nobody runs this edition: every day is open, there is no attendance,
   Presenter view, facilitator guide, trainer review or ranking, and the wording says staff / admin / group. The slides, activities,
   Knowledge Checks and their scores are the course's own, unchanged. For a trainee or a trainer it does nothing at all.
   index.html loads it before its own script and asks window.lshStaff.on() where a page differs. */
(function(){
"use strict";
var EDITION = "", TOKENS = ["ip.adminToken", "ip.traineeToken"];   // where this browser remembers which card it was opened from ("" = a signed-in token says)
function topic(){ // the ticket in the address, read before js/portal-gate.js or index.html takes it out (the Worker checks its signature)
  try{ var t = new URL(location.href).searchParams.get("ticket"); if(!t) return null;
    return String(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.split(".")[0].replace(/-/g, "+").replace(/_/g, "/")), function(c){ return c.charCodeAt(0); }))).p || ""); }catch(e){ return ""; }
}
var isStaff = function(tok){ var p = String(tok || "").split("."); return p.length === 4 && p[3].indexOf("staff-") === 0; };
function read(k){ try{ return localStorage.getItem(k) || ""; }catch(e){ return ""; } }
var asked = topic(), yes = asked !== null ? /^STAFF /.test(asked) : EDITION ? read(EDITION) === "staff" : isStaff(read(TOKENS[0]) || read(TOKENS[1]));
if(asked !== null && EDITION) try{ yes ? localStorage.setItem(EDITION, "staff") : localStorage.removeItem(EDITION); }catch(e){}
function on(){ var s = window.state || {}, t = s.adminToken || s.authToken; return yes && (!t || isStaff(t)); }
window.lshStaff = {on: on};
if(!yes) return;

var css = document.createElement("style");
css.textContent = [".lsc-fb", ".trv", "#navsw", "#swview", "#pvopen", "[href='#admin-open']", "[href='#attendance']", "[href='#guide']", "#nav [href='#admin']", "[href^='#sop']", ".lsh-staff-off"]
  .map(function(s){ return "html.lsh-staff " + s; }).join(",") + "{display:none !important}";
document.head.appendChild(css);

var WORDS = [
  [/Rankings & Progress Report/g, "Progress Report"], [/Weekly Progress & Ranking( Report)?/g, "Progress$1"], [/🏆 Rankings/g, "🏆 Progress"], [/^\s*Ranking\s*$/g, "Average score"], [/Cohort rankings/g, "Everyone's progress"],
  [/Progress, scores, daily outputs, rank/g, "Each day's scores and progress"], [/Ranked by/g, "Sorted by"], [/ranked by/g, "sorted by"], [/Each trainee ranked in the batch/g, "Each person's progress"], [/\bRank\b/g, "#"],
  [/, and trainers see the batch's check-ins on the same page/g, ""], [/your trainer sees this Scorecard/g, "training administrators see this Scorecard"], [/the same overall your trainer sees/g, "the same overall a training administrator sees"],
  [/ Your trainer adds a Trainer Review for each day\./g, ""], [/ and visible to your trainer/g, ""], [/ to send (?:your )?scores to your trainer/g, " to keep your scores on your record"],
  [/(\d+% )(?:on the Knowledge Check )?(?:passes,? the day and )?opens (?:the next(?: day| one)?|Day \d|course completion)/gi, "$1passes the day"], [/passes the day and opens the next(?: one)?/g, "passes the day"], [/(\d+% or more )opens Day \d/g, "$1passes the day"], [/You need (\d+%) to open the next day/g, "You need $1 to pass the day"],
  [/it counts 0 in (the day's score|Day 5's score) until it is/gi, "it isn't in $1 until it is"], [/It counts 0 until then/g, "It isn't counted until then"], [/one not done counts 0/g, "one not done yet isn't counted"],
  [/a Knowledge Check that opens the next day/g, "a Knowledge Check. Every day is open: go at your own pace"], [/Day \d is now open\. /g, ""], [/ It opened Day \d\./g, ""], [/Classroom Discussion: /g, "Lesson: "], [/Classroom Discussion/g, "Lesson"], [/^(\s*)Classroom(?: Activity)?(\s*)$/gi, "$1Lesson$2"],
  [/70% passes and opens the next day/g, "70% passes"], [/(?:Pass|pass)(?:ing)? (?:it )?(?:to open|opens) Day \d/g, "70% passes"], [/Before each new cohort/g, "Each year"], [/before each new cohort/g, "each year"],
  [/\b(?:tell|contact) your trainer\b/gi, "tell a training administrator"], [/\byour trainer\b/g, "a training administrator"], [/\bYour trainer\b/g, "A training administrator"],
  [/\bBatch ID\b/g, "Group"], [/\bBatch [Ss]heet\b/g, "Scorecard"], [/\bAll batches\b/g, "All groups"], [/\bNo batch\b/g, "No group"], [/\(no batch\)/g, "(no group)"], [/\b(this|every|the|whole) batch\b/gi, "$1 group"], [/\bby batch\b/g, "by group"], [/^\s*Batch(\s*)$/g, "Group$1"], [/\bBatch (?=B\d)/g, "Group "], [/\bArchive This Batch\b/g, "Archive This Group"],
  [/\bTrainees will\b/g, "You will"], [/asks trainees to/g, "asks you to"],
  [/(students, )?\btrainees\b/g, function(m, s){ return s ? m : "staff"; }], [/\bTrainees\b/g, "Staff"], [/\bTrainee\b/g, "Staff member"], [/\btrainee\b/g, "staff member"],
  [/\bTrainers\b/g, "Admins"], [/\btrainers\b/g, "admins"], [/\ba trainer\b/g, "an admin"], [/\bTrainer\b/g, "Admin"], [/\btrainer\b/g, "admin"]
];
var MAYBE = /train|batch|rank|cohort|class|counts 0|open(?:s|ed)? |open\./i;
function say(t){ for(var i = 0; i < WORDS.length; i++) t = t.replace(WORDS[i][0], WORDS[i][1]); return t; }
function words(root){
  var n, w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while((n = w.nextNode())){ var p = n.parentElement;
    if(!p || !MAYBE.test(n.data) || p.closest("script,style,textarea,[contenteditable]")) continue;
    var t = say(n.data); if(t !== n.data) n.data = t; }
  [].forEach.call(root.querySelectorAll("[title],[aria-label],[placeholder]"), function(el){
    ["title", "aria-label", "placeholder"].forEach(function(a){ var v = el.getAttribute(a); if(v && MAYBE.test(v)){ var t = say(v); if(t !== v) el.setAttribute(a, t); } }); });
}
function apply(){ document.documentElement.classList.toggle("lsh-staff", on()); if(on() && document.body) words(document.body); }
var watch = new MutationObserver(function(){ watch.disconnect(); try{ apply(); }finally{ look(); } });
function look(){ watch.observe(document.documentElement, {childList: true, subtree: true, characterData: true}); }
look();
})();
