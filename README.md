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
- `public/act-nav.js`: shared bar on every ACT page for switching section (English, Math, Reading, Speed reading) and level; add a section's path there
- `public/apps/`: offline demos of JARVIS and the Remaining Spend dashboard (sample data, no API calls)
- `public/img/`: screenshots and kitchen photos (location data stripped)
- `public/404.html`: shown for any missing page

Hosted as a Cloudflare Worker with static assets (`wrangler.jsonc`). Every push to `main`
deploys automatically through Cloudflare's Git integration (deploy command `npx wrangler deploy`).
Only `public/` is served, so `.git`, this README and the config never reach the site.
