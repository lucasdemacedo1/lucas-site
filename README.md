# lucasdemacedo.dev

Personal site of Lucas de Macedo. Plain static files, no build step.

Everything that gets published lives in `public/`:

- `public/index.html`: home page (work, side projects, story, kitchen) and the guided tour. All of its text, the project
  list and the tour stops live in the `window.SITE` object near the bottom of the file; the comment above it says how to add things.
  `lucasdemacedo.dev/#tour` opens the page with the tour already running.
- `public/racetrac.html`: RaceTrac summer 2026 case studies
- `public/TormachQuest/`: Crib Quest, a pixel-art Tormach 1100M training game (source: github.com/lucasdemacedo1/tormach-quest)
- `public/ACT/`: ACT prep home page linking every section and level
- `public/ACT_ENG/`: ACT English drills for tutoring (21 original practice questions, timed passage); `advanced/` is a harder 24-question set
- `public/ACT_MATH/`: ACT math drills, same format (`advanced/` is the harder set)
- `public/ACT_READ/`: ACT reading drills, same format with the passage beside the questions (`advanced/` is the harder set)
- `public/ACT_SPEED/`: speed reading trainer: text flashes at a chosen words-per-minute and words-per-flash, then ACT-style questions; passages and questions live in `passages.js`
- `public/ACT/diagnostic/`, `public/SSAT/diagnostic/`: timed diagnostics (62 and 48 original questions, each tagged by skill); questions live in `questions.js`, the runner is `public/prep/test.js`
- `public/ACT/official/`, `public/SSAT/official/`: bubble sheet for official practice tests; graded on the server against keys entered on `/tutor/` (runner `public/prep/official.js`). Keys can also be loaded from a test-pack JSON (Import on `/tutor/`); a pack can carry ACT scale tables, field-test flags and per-question explanations, which unlock for a student only after they submit that section. Packs are kept out of this public repo on purpose
- `public/SSAT/`: Upper Level SSAT home; `public/SSAT_QUANT/`, `public/SSAT_VERBAL/`, `public/SSAT_READ/` drills (same format as the ACT drills, A–E choices); `public/SSAT/writing/` timed writing-sample practice
- `public/progress/`: a student's progress report (accuracy by section, week and skill; tests; misses). The tutor opens any student's with `?student=ID`
- `public/tutor/`: tutor dashboard: first-time setup, add students and reset passwords, enter official test answer keys
- `public/study.js`: sign-in chip and answer logging used by every prep page; `public/prep/prep.css`: shared styles for the new prep pages
- `public/act-nav.js`: shared bar on every ACT and SSAT page for switching section, level and tests, with the sign-in chip; it loads `study.js`. Add a section's path there
- `public/apps/`: offline demos of JARVIS and the Remaining Spend dashboard (sample data, no API calls)
- `public/img/`: screenshots and kitchen photos (location data stripped)
- `public/404.html`: shown for any missing page

Hosted as a Cloudflare Worker with static assets (`wrangler.jsonc`). Requests to `/api/*` run `src/worker.js`, which keeps
student accounts, every logged answer, official test keys and writing samples in one SQLite-backed Durable Object (created on deploy).
The tutor account is created once at `/tutor/` with a one-time setup code; only its SHA-256 hash is in the code. Every push to `main`
deploys automatically through Cloudflare's Git integration (deploy command `npx wrangler deploy`).
Only `public/` is served, so `.git`, this README and the config never reach the site.
