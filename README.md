# lucasdemacedo.dev

Personal site of Lucas de Macedo. Plain static files, no build step.

Everything that gets published lives in `public/`:

- `public/index.html`: home page (work, side projects, story, kitchen) and the guided tour. All of its text, the project
  list and the tour stops live in the `window.SITE` object near the bottom of the file; the comment above it says how to add things.
  `lucasdemacedo.dev/#tour` opens the page with the tour already running.
- `public/racetrac.html`: RaceTrac summer 2026 case studies
- `public/TormachQuest/`: Crib Quest, a pixel-art Tormach 1100M training game (source: github.com/lucasdemacedo1/tormach-quest)
- `public/ACT/`: ACT prep home page linking every section and level
- `public/prep/hub.css` + `public/prep/hub.js`: the shared look and motion of the ACT, SAT and SSAT home pages (test-day chart, section cards,
  the study-method statement). The motion is three React Bits effects rebuilt without React: the headline rises in word by word (SplitText), the
  question total rolls up (CountUp) and the study-method words light up on scroll (ScrollReveal). All of it rests under reduced motion
- `public/ACT_ENG/`: ACT English drills for tutoring (21 original practice questions, timed passage); `advanced/` is a harder 24-question set
- `public/ACT_MATH/`: ACT math drills, same format (`advanced/` is the harder set)
- `public/ACT_READ/`: ACT reading drills, same format with the passage beside the questions (`advanced/` is the harder set)
- `public/ACT_SPEED/`: speed reading trainer: text flashes at a chosen words-per-minute and words-per-flash, then ACT-style questions; passages and questions live in `passages.js`
- `public/ACT/diagnostic/`, `public/SSAT/diagnostic/`: timed diagnostics (62 and 48 original questions, each tagged by skill); questions live in `questions.js`, the runner is `public/prep/test.js`
- `public/ACT/official/`, `public/SSAT/official/`: bubble sheet for official practice tests; graded on the server against keys entered on `/tutor/` (runner `public/prep/official.js`). Keys can also be loaded from a test-pack JSON (Import on `/tutor/`); a pack can carry ACT scale tables, field-test flags and per-question explanations, which unlock for a student only after they submit that section. Packs are kept out of this public repo on purpose
- `public/SAT/`: digital SAT home, `tips/` (test-day page) and `diagnostic/` (18 Reading and Writing + 14 Math, with type-in math questions and a rough 400–1600 estimate); `public/SAT_RW/` and `public/SAT_MATH/` drills. The SAT drill pages hold only their questions (`window.DRILL`); the engine is `public/prep/drill.js` with `drill.css`, and type-in answers are checked by `public/prep/spr.js` using College Board's entry rules
- `public/SSAT/`: Upper Level SSAT home; `public/SSAT_QUANT/`, `public/SSAT_VERBAL/`, `public/SSAT_READ/` drills (same format as the ACT drills, A–E choices); `public/SSAT/writing/` timed writing-sample practice
- `public/progress/`: a student's progress report (accuracy by section, week and skill; tests; misses). The tutor opens any student's with `?student=ID`
- `public/tutor/`: tutor dashboard: first-time setup, add students and reset passwords, enter official test answer keys
- `public/tutor/live/`: live class console. Pick a student and a lesson, then drive the slides on her screen: see her picks and typing as they happen,
  reveal answers, draw on her screen (and see her scratch work), pause her screen, pop up a whiteboard or a quick A–E check, run a timer.
  It also holds the lesson plan (timings + notes per slide) and each class's results. A student's score report (JSON) is loaded here and
  stored on her account, never in this repo
- `public/tutor/student/`: one student's folder: assign homework (drill tabs, the diagnostic, official tests, writing, or any task, with a due date
  and a note), see it check itself off as she works, her and her parents' emails, and the family link
- `public/me/`: the student's own page (the "My work" chip): her to-do list, a join button when class is on, practice links for her exam only. SSAT students also get a
  "Review your misses" card: a few questions on topics she missed lately, with the answer right away (logged as kind `review`)
- `public/progress/?k=…`: the family page: homework, classes and progress, read only, no sign-in. The tutor makes or turns off the link
- Email: homework emails and a morning reminder on the due date go out through Resend. Set the `RESEND_API_KEY` secret once
  (`npx wrangler secret put RESEND_API_KEY`) and verify the sending domain in Resend; `MAIL_FROM` is in `wrangler.jsonc`. Without the key nothing is emailed
- `public/live/`: the student's side of a live class (`lucasdemacedo.dev/live`, signed in). `lessons.js` holds the lessons (slides, answers,
  tutor notes); `live.js` is the shared slide renderer, pen layer and connection; graded answers count on the progress page
- Spaced review (`public/prep/review.js`): questions she gets wrong come back later as different questions of the same type. The pool is
  `public/prep/ssat-bank.js` (the SSAT drill and diagnostic questions, rebuilt with `node scripts/build-ssat-bank.mjs` after editing those pages)
  plus the SSAT live lessons from classes she has had. A topic stays on her list until she gets it right on two different days.
  To add a review slide to a live lesson, put `{ id: 'rv8', type: 'review', count: 5, min: 5 }` in its `slides` (any unused id). The tutor console
  picks the questions when the class opens (most missed and most recent topics first, never the exact question she missed if another exists),
  shows which topics and why in the side panel, with Pick again; she answers them as a set and they log like any other set
- `public/ACT_MATH/lectures/`: ACT Math lectures a student clicks through alone (answers reveal on submit). Any lesson in `lessons.js` with
  `selfStudy: true` and `exam: 'ACT'` shows up there, and the same lesson can be run live from the tutor console. Assigned as homework, a lecture checks itself off when every question is answered
- `public/prep/theme.css`: the shared look of every other prep page (drills, tests, progress, My work, live class, tutor pages), loaded last on each
  page so it wins over the page's own styles. It never touches page behaviour or the inside of the live-class slide. Add it to any new prep page
- `public/study.js`: sign-in chip and answer logging used by every prep page; `public/prep/prep.css`: shared styles for the new prep pages
- `public/act-nav.js` + `public/prep/nav.css`: the test-prep bar on every ACT, SAT and SSAT page, progress, My work and the tutor pages: exam tabs (a student sees only hers), her or the tutor's pages, a light/dark toggle and the sign-in chip, then the exam's sections, tests and levels. The marker slides between tabs across pages with cross-document view transitions; include it as `<script src="/act-nav.js" defer blocking="render">`. Add a section's path there
- `public/apps/`: offline demos of JARVIS and the Remaining Spend dashboard (sample data, no API calls)
- `public/img/`: screenshots and kitchen photos (location data stripped)
- `public/404.html`: shown for any missing page

Hosted as a Cloudflare Worker with static assets (`wrangler.jsonc`). Requests to `/api/*` run `src/worker.js`, which keeps
student accounts, every logged answer, official test keys, writing samples and live classes in one SQLite-backed Durable Object (created on deploy).
Live classes use WebSockets to that object (hibernating, so an idle class costs nothing) and fall back to polling if a socket can't connect.
The tutor account is created once at `/tutor/` with a one-time setup code; only its SHA-256 hash is in the code. Every push to `main`
deploys automatically through Cloudflare's Git integration (deploy command `npx wrangler deploy`).
Only `public/` is served, so `.git`, this README and the config never reach the site.
