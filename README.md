# Intellectual Property Law Training (Legal Support Help)

A static, five-day Intellectual Property law training portal (trademarks, copyright, patents, trade secrets and IP enforcement) in the Legal Support Help course dashboard design, the same system as the Case Management Training. It uses League Spartan type, LSH navy and orange, gold buttons, white day cards in the navy-to-gold frame and a stats band. The top bar follows the LSH course pattern: the course name, then 📊 Dashboard, 📘 Lessons, 🧪 Practice Lab, ✅ Knowledge Checks, 🛠 Admin and 🏅 Scorecards. Admin gathers the trainer tools: Trainee Scorecards, the Autograders status, the Revision Log and the Roadmap. Practice Lab and Knowledge Checks open section pages of day cards. Each day has these parts:

1. **Lesson Deck** (the day's landing page): one deck in the LSH lesson-deck pattern. Slide 0 is the Lesson Card, which scales its type to fill the deck and centres itself, with the Activity & Task Sequence, Today's Focus, the Objective and the Key Takeaways. It is followed by the original slides (with the legal updates), each under its section band. A bottom bar holds Previous, 🗺 Roadmap, a progress row, Next up and Next.

**One screen fits all:** on laptops and desktops (1001×480 and up) the window never scrolls. The top bar and footer stay in place. The dashboard and the lesson deck fit the screen exactly, with each slide sized to the room left. Longer pages (Practice Lab, Knowledge Check, Scorecards) scroll inside the area between the bar and the footer. **The 🗺 Roadmap is a pop-up** that lists every day's sections, labs and checks; it opens from the dashboard and from the deck.
2. **Key Points**: a summary of each section, plus the glossary.
3. **Practice Lab**: five graded Skill Activities on one running client file at the fictional Raman IP Law Group (supervising attorney: Atty. Priya Raman). Each takes about 10 minutes and uses single-choice, select-all and ordering tasks. The latest attempt counts.
4. **Knowledge Check**: 20 questions, shown one at a time on a question ladder. **70% passes and opens the next day**; the best score counts. Two written **Takeaways** follow. They are AI-graded against a rubric, with a self-assessment fallback when AI grading is unavailable.

The **Final Assessment** draws 25 random questions from all five Knowledge Checks.

## Scorecards (same model as the Case Management training)
There are six grading systems, each weighted the same. The overall score is the average of the systems that have a score. A trainee is **Ready** at 80% or more overall with all five days passed. Tints are green at 85% and above, amber at 70–84%, and red under 70%.

| Grading system | Grader | What it counts |
|---|---|---|
| Knowledge Checks | Automatic | Each day's 20-question check; 70% passes and opens the next day (best score) |
| Takeaways | AI Grader | The two written answers after each check, graded against a rubric |
| Skill Activities | Automatic | Each activity's tasks on the day's case file (latest attempt) |
| AI Grader | AI Grader | Each activity's written work note, graded against the case file (latest of 3 attempts) |
| Trainer Review | Trainer | The trainer's 0–100 score and note on each day's work |
| Final Assessment | Automatic | 25 questions across all five days (best attempt) |

**The AI Grader** sits at the end of every Skill Activity. The trainee writes the note they would leave on the file for the attorney. The grader is given the activity's brief, exhibits and every task's correct answer as its answer key, and it scores four dimensions:
- Accuracy (35%);
- Completeness (30%);
- Scope and escalation (20%): stays within a legal assistant's role;
- File-ready writing (15%).

The page computes the total from those four scores. The result shows a coach's note, what went well, each challenge (what happened, why it matters, how to fix it) and one thing to try next time. Trainees get 3 graded attempts. The answer key opens only when no attempt is left or the trainee chooses "I'm done". If the grader can't be reached, no attempt is used. Where AI isn't available at all, the trainee self-assesses against the answer key.

- **Trainees** see their own scorecard, including the Trainer Review notes, and can enter a Batch ID.
- **Trainers** (the artifact owner or editors) see every trainee in one sheet. The sheet is sortable and can be filtered by batch, and a Download .csv button exports it.
  - It has columns for each grading system, the Overall and the Result.
  - Clicking a trainee opens their card: every graded work note and a Trainer Review box per day (score and note).

Scores are saved in the browser. When the course is opened as a published artifact, they also sync to its shared database. In `scorecards`, each trainee writes only their own record, and only trainers can read the whole collection. In `reviews`, only trainers write, and each trainee can read only their own review. Trainees must be shared as **Contributors** for their scores to save there.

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

`GET /api/grade/status` reports whether the key is set; it never returns the key. Each browser address is limited to 60 gradings an hour.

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
