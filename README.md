# Intellectual Property Law Training (Legal Support Help)

A static, five-day Intellectual Property law training portal (trademarks, copyright, patents, trade secrets and IP enforcement) in the Legal Support Help course dashboard design, the same system as the Case Management Training. It uses League Spartan type, LSH navy and orange, gold buttons, white day cards in the navy-to-gold frame and a stats band. The top bar follows the LSH course pattern: the course name, then 📊 Dashboard, 📘 Lessons, 🧪 Practice Lab, ✅ Knowledge Checks, 🛠 Admin and 🏅 Scorecards. Admin gathers the trainer tools: Trainee Scorecards, the Autograders status, the Revision Log and the Roadmap. Practice Lab and Knowledge Checks open section pages of day cards. Each day has these parts:

1. **Lesson Deck** (the day's landing page): one deck in the LSH lesson-deck pattern. Slide 0 is the Lesson Card, which scales its type to fill the deck and centres itself, with the Activity & Task Sequence, Today's Focus, the Objective and the Key Takeaways. It is followed by the original slides (with the legal updates), each under its section band. A bottom bar holds Previous, 🗺 Roadmap, a progress row, Next up and Next.

**Design: the LSH Academy UI** (`css/lsh-academy.css`, loaded last; presentation only, every route, link, saved key and score is unchanged). Tokens: navy `#0F172A` / `#1E293B`, amber `#F59E0B` / `#D97706` (amber text on white `#B45309`), white cards with a `#CBD5E1` border and 12px radius, status emerald / amber / coral. League Spartan for everything; **JetBrains Mono** for figures, deadlines, codes, matter and serial numbers and fees. Micro-labels are 12–13px uppercase; nothing is smaller than 12px.
- **Top bar:** the square LSH monogram and the gold course title; pills Dashboard · Case Profile · Practice · Tools ▾ (Know Your Tools, IP Status Lookup) · Guides ▾ (Key Points, Revision Log, Knowledge Checks, Scorecard, Final) · Open Lessons · Switch View · Admin · LSH Academy Index (+ Sign out). The active pill is solid amber; the menus work from the keyboard. **Switch View** flips a signed-in trainer between the trainer view (every day open) and the trainee view (days unlock as a trainee's do), in memory only; signed out it opens Admin.
- **Dashboard** (`#overview`): navy hero; one onboarding card (**Know Your Tools**; training expectations and company policies live in the Foundational module, and `#expectations` goes to the Dashboard) beside five status tiles (program %, lessons passed, ranking, batch sheet, today's checks); a 4 × 2 grid of Days 1–5, the Final, the Case Profile and the **LSH Atlas** (colour-coded links into Key Points, the Case Profile and the status lookup).
- **Lesson:** a navy module banner with the gold day number and a SLIDE X OF Y badge, a thin gold progress bar; the Lesson Card is 35 / 65 (Activity & Task Sequence | Today's Focus, Objective, Key Takeaways and a Deck → IP Desk → Check diagram); each slide is the centrepiece under a centred headline with a gold-bordered **Key Takeaway** taken from the slide's own text (omitted when the slide has none).
- **Practice Lab:** breadcrumb, the day's activities on the left (✓ done, the current one, the rest), and the activity card with **Brief** (Your Case, What to do, the desk's apps) and **Desk** (the IP Desk, unchanged); 💡 Tips opens the firm's desk manual and the slides to review.
- **Admin:** navy headers with a gold rule, gold primary buttons, colour-coded score cells and a spreadsheet-style rankings table.

**One screen fits all:** on laptops and desktops (1001×480 and up) the window never scrolls. The top bar and footer stay in place. The dashboard, the lesson deck and every Practice Lab screen (the IP Desk) fit the screen exactly, with each slide sized to the room left. Longer pages (Key Points, Knowledge Check, Scorecards, Admin, Revision Log, Tools, IP Status Lookup) split into pages with a Prev / Next pager instead of scrolling. **The 🗺 Roadmap is a pop-up** that lists every day's sections, labs and checks; it opens from the dashboard and from the deck.
2. **Key Points**: a summary of each section, plus the glossary.
3. **Practice Lab: the 🖥 IP Desk.** Five graded Skill Activities on one running client file at the fictional Raman IP Law Group (supervising attorney: Atty. Priya Raman). The lab stays on its own pages (`#day-N-lab`, `#day-N-lab-K`), not in the deck, and opens with the day's matter and its five assignments. Each activity opens as a one-screen matter desk (`js/ip-desk.js`, `css/ip-desk.css`), the way an IP legal assistant works a file:
   - **The matter header** (navy band): firm, matter number, client, the activity, and the **work queue** (one chip per work item, coloured as it is done, plus 📝 for the work note).
   - **Matter apps:**
     - **✉️ Mail:** the assignment arrives as an e-mail from Atty. Raman (built from the brief) with the exhibits attached. Every e-mail in the exhibits is its own message, with unread state.
     - **📄 Doc Hub:** the cover sheet and each exhibit styled as the real document (intake form, USPTO office action, letter, agreement, docket, memo). Long documents are paged and their type scales to fit. The firm's desk manual (file names `Client_Document-Name_YYYY-MM-DD`, subject lines, Case Notes, docket and time entry rules) opens from 💡 Tips, with the rules the activity uses.
     - **🗒️ Case Notes** (searchable), **📅 Calendar** (the docket, with entries and a date calculator), **⏱️ Time & Billing** (tenths of an hour) and **✔️ Tasks** (the matter's work list).
     - **📞 Phone** when a caller is on the line.
   - **Simulated sites**, marked as such, on the course's fictional data: 🔤 Mark Search (`trademarkRecords` in each day's file), 🔎 Records Status (`statusRecords`), 💵 Fees (`fees` in `content/course.json`, a snapshot as of December 3, 2026), and, where an activity needs them, ©️ the Copyright Registration Portal and 📜 Assignment Recordation. Nothing links out for the work.
   - **Every task sits in the window of the app where it happens** (its `app` in the content), beside what it is about:
     - the original single-choice, select-all and ordering tasks;
     - 51 hands-on tasks: `fields` (a Doc Hub file name, an e-mail subject line, a Case Note, a docket date, a time entry, a number from the lookup or the search), each checked against a rule; and `number` (a fee total, a day or hour count), checked within a tolerance.

     A completed entry lands in its app: docket dates on the Calendar, notes in Case Notes, time in Time & Billing. Each task shows its feedback when completed.
   - **Scoring:** each task is worth 1; ordering and multi-field tasks earn their share right. When the last work item is done, the activity's score is saved to the Scorecard's Skill Activities as before. The latest attempt counts.
   - **The work note:** the AI Grader is the reply to Atty. Raman in Mail, with Draft, Grader feedback and Answer key views. It keeps its 3 attempts, automatic re-grading and self-assessment fallback, and its answer key includes the hands-on tasks.
   - Desk conveniences (read mail, entries, the attempt in progress) are kept per browser in `lsh-ip-desk-v1`; scores stay in the progress record.
4. **Knowledge Check**: 20 questions, shown one at a time on a question ladder. **70% passes and opens the next day**; the best score counts. Two written **Takeaways** follow. They are AI-graded against a rubric, with a self-assessment fallback when AI grading is unavailable.

The **Final Assessment** draws 25 random questions from all five Knowledge Checks.

## Scorecards (the standard LSH Scorecard)
🏅 My Scorecard and Admin's 🏅 Scorecards are the **standard LSH Scorecard** (`js/lsh-scorecard.js`, the same file in every linear LSH course, copied unchanged from Business Law Training), set up for this course in `js/ip-scorecard-setup.js` the EA / PA way. Each day's card lists every graded piece with its score and 🧾 why it scored that, ⭐ what was done well, ❌ what was wrong and 💡 what to do better.

| Graded piece | Grader | What it counts |
|---|---|---|
| ✅ Knowledge Check | Automatic | Each day's 20 questions, best attempt; 70% passes the day and opens the next |
| ✍ Takeaways | AI Grader | The two written answers after each check, point by point against the rubric |
| 🧪 Skill Activities | Automatic | Each IP Desk activity's tasks (latest attempt) |
| 📝 Work notes | AI Grader | Each activity's note to the attorney, against the case file (latest of 3 attempts) |
| 🎓 Final Assessment | Automatic | 25 questions across all five days (best attempt), graded on Day 5 |

- **A day's score** is every graded piece of the day together, one not done counting 0. **A day's result** is Passed when its Knowledge Check is at 70% or more, Needs work under 70%, In progress once anything is done.
- **Overall** is the average of the days started. The course result is **Ready** at 80% or more with every day passed, Below standard when every day is passed under 80%.
- 💬 **Trainer feedback:** a trainer writes it under any graded piece on a trainee's card (`scfb:<id>`); the trainee reads it on 🏅 My Scorecard. (It replaces the old numeric Trainer Review.)

**The AI Grader** sits at the end of every Skill Activity. The trainee writes the note they would leave on the file for the attorney. The grader is given the activity's brief, exhibits and every task's correct answer as its answer key, and it scores four dimensions:
- Accuracy (35%);
- Completeness (30%);
- Scope and escalation (20%): stays within a legal assistant's role;
- File-ready writing (15%).

The page computes the total from those four scores. The result shows a coach's note, what went well, each challenge (what happened, why it matters, how to fix it) and one thing to try next time. Trainees get 3 graded attempts. The answer key opens only when no attempt is left or the trainee chooses "I'm done". If the grader can't be reached, no attempt is used. Where AI isn't available at all, the trainee self-assesses against the answer key.

### Sign-in, records and Admin
- **Trainees** open the course from the LSH Training Portal. The Portal's ticket signs them in (`js/portal-gate.js`, the same file in every LSH course; the hooks it needs are in `js/ip-session.js`). Their progress is still kept in the browser (`lsh-ip-progress-v1`) and is also saved on the Worker: `progress:<id>` (the whole progress record) and `trainee:<id>` (with `dayProgress`, which the Portal's program progress reads). The newer copy wins, so work done while signed out or offline is sent up at the next sign-in. Nobody signed in, the course works from the browser alone, as before.
- **Trainers** open 🛡 Admin (the admin password, or the Portal's admin ticket): 🏅 Scorecard (🏅 Scorecards · 🏆 Rankings & Progress Report · 👥 Trainees & Actions · 📐 Feedback Rubric) and 🛡 Admin Master Control (`js/lsh-admin-shell.js`, Business Law's admin shell adapted to this course). Every approved trainee is on the Scorecards by batch, read again once a minute.
- **🛡 No copying for trainees:** while a trainee is signed in, `js/lsh-no-copy.js` (the same file in every LSH course; told who is signed in by `js/lsh-no-copy-wire.js`) lays a faint watermark with their name and the date over the course and turns off copying, right-click, printing and the screenshot keys the page can see; typing and pasting into answers still work. Trainers and nobody signed in are unrestricted. (A trainee's 🖨 Print on My Scorecard prints it, watermark and all: it calls `lshNoCopy.printOwn()`, which lets that one print through; Ctrl/⌘+P stays off.) Test: `node tools/no-copy-test.cjs`.
- **The Worker** (`worker/lsh-storage.js`, Business Law's sign-in and storage rules) keeps the records in the shared course KV (`LSH_KV`, the namespace the Portal reads as `COURSE_KV`) under the `ip:` prefix. Secrets: `MASTER_ADMIN_PASSWORD` (the Portal's master admin password; until it is set the trainee records are off and work stays in each browser) and `PORTAL_SSO_SECRET` (the Portal's value). `GET /api/version` shows how they look, never their values.

## Autograders (Claude)

Every written answer is graded by Claude: each Skill Activity's work note and each Knowledge Check Takeaway. The prompts, rubrics and scoring live in one file, `grading.js`, used by both graders:
- **On the deployed site:** the page sends the answer to the Worker's `POST /api/grade` (`worker/index.js`).
  - The Worker reads the rubric, case file and answer key from `data/course.js`, so the endpoint grades this course's work and nothing else.
  - It calls Claude through the official Anthropic SDK: model `claude-opus-5-5` (the `ANTHROPIC_MODEL` var), effort `medium`, a JSON schema for the answer, and server-side fallbacks if the model declines.
  - The page works out the total from the four dimension scores.
- **In the published Claude page:** Claude grades inside the page itself, with the same prompts.
- **Auto-grade:** if the grader is busy, the work is kept as handed in and sent again automatically while the trainee has the course open. Retries back off at 1 minute, 10 minutes, 1 hour, then every 6 hours, with at most 6 failed tries a day. A retry uses none of the trainee's 3 attempts.
- **No grader available:** the trainee self-assesses against the answer key.

**Setup (one time):** add the Anthropic API key as a Worker secret named `ANTHROPIC_API_KEY`, either in Cloudflare → Workers & Pages → intellectualpropertylawtraining → Settings → Variables and Secrets, or with:

```bash
npx wrangler secret put ANTHROPIC_API_KEY
```

`GET /api/grade/status` checks the key with Claude (`GET /v1/models`, no tokens) and reports `state`: `connected`, `refused` (expired or revoked: replace `ANTHROPIC_API_KEY`), `unchecked` (Claude couldn't be reached: not a verdict on the key), `gateway` (no key, the Portal's AI gateway) or `no-key`; the answer is kept 5 minutes (30 s when unchecked), and a grading refused for the key marks it refused at once. It never returns or logs the key. Test: `node tools/grade-status-test.cjs`. Each browser address is limited to 60 gradings an hour.

**Checks:** `npm install`, then `npm run check` (syntax plus `wrangler deploy --dry-run`).

## Run
Open `index.html` in a browser. To serve it instead, run `python3 -m http.server` and visit http://localhost:8000. No build step is needed to view.

## Edit content
Each day's content is stored in `content/dayN.json`; course-wide settings (review date, supervising attorney, firm) are in `content/course.json`. That covers slide text, sections, glossary, `practiceLab`, `knowledgeCheck` (20) and `takeaways` (2). After editing, rebuild the bundle the page loads:

    python3 scripts/build_course.py

The script validates slide counts, question and activity counts, slide references and answer indexes, then writes `data/course.js`.

## Legal review and slide revisions (as of December 3, 2026)
Every slide was checked against current US IP law. Two kinds of fixes:

- **Revised slides:** wrong or outdated wording was corrected **in the original deck design**. Only the wording changed; layout, fonts, colours and photos are kept. Examples: retired USPTO systems (TESS, EFS-Web, PatFT), the trademark fee structure since January 18, 2025, three-month office action responses, and the public-domain cutoff.
  - Originals: `assets/slides/original/dayN/K.webp` (never edited).
  - Corrections: `content/slide_revisions/dayN.json`. Each entry is a set of text patches drawn over the original slide.
  - Rebuild: `python3 tools/revise_slides.py [N:K ...]`. It needs Node with Playwright, plus Pillow. It renders the patches over each original and writes `assets/slides/dayN/K.webp`.
- **Current-law notes:** where a slide is right but incomplete (registration before suit, human authorship and AI, incontestability limits, provisional rights, maintenance fee windows), a note sits beside the slide in the Lesson Deck.

Each `content/dayN.json` has an `updates` list giving the reason and sources for every fix. Updates with `"ba": true` were revised on the slide. The portal shows the list at `#updates`, with before and after images at `#updates-ba`.

## Slide images
All slides are 1600×900 WebP at quality 68, about half the size of the original exports. To compress new slides the same way:

    python3 -c "from PIL import Image; import sys; [Image.open(f).convert('RGB').resize((1600,900), Image.LANCZOS).save(f, 'WEBP', quality=68, method=6) for f in sys.argv[1:]]" assets/slides/dayN/*.webp

Re-check the sources before each new cohort. USPTO fees change by rule-making, and the public-domain year moves forward every January 1.

## 🧑‍💼 Staff edition (self-paced)

LSH staff take this same course from its Staff card on the LSH Training Portal: same site, nothing a trainer runs. The Portal's ticket names the topic `STAFF INTELLECTUAL PROPERTY LAW`; `js/lsh-staff.js` (loaded before the course's own script) sees it, and then every day is open, the trainer's parts (Presenter view, attendance, facilitator guide, trainer review, rankings) are out, and the wording says staff instead of trainee. `worker/lsh-storage.js` (`editionEnv`) keeps staff records under `ipstaff:`, apart from the trainees' `ip:`, with sessions of their own. For trainees and trainers nothing changes. Checked by `node tools/staff-edition-test.cjs`.
