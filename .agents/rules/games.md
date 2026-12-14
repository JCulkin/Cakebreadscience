---
trigger: model_decision
description: Games and interactives (interactive/cell-game, elements-game, typing-game, older interactives), shared leaderboards, game access gate, and the Elevenstudents/ section of students' own games. Use when editing a game, adding a student's game or touching leaderboards.
---
# Games, interactives and Eleven Students (`interactive/*`)

**Owner Chat: Interactives** — owns `/interactive/*` (standalone subject simulations & interactive diagrams ONLY — **NOT `/quiz/`** and **NOT `/breadventure/`**), `/interactive/catalog.json`, `/interactive/review/` (permanent showcase with **⚑ Needs Check & Sign-Off First** at top + full catalogue below), and interactive lesson `data-comp` widgets in `lessons/assets/{bio,chem,phys}.js`. **`Elevenstudents/` is a frozen legacy archive** — do not refactor or upgrade its legacy Firebase games unless the user explicitly asks.
- **Staging Review rule:** Register every new or changed interactive/widget in `/interactive/catalog.json` (`status: "staging"`) and `/interactive/review/` — it automatically appears at the top of the Interactives & Widgets Showcase. Do **not** duplicate individual interactives/widgets in `staging-review/site-changes.json`'s `Other` tab. Always link previews using the current live URL in `AGENTS.md` (`https://deploy-preview-13--cakebreadscience.netlify.app`, PR #13 once opened — never reuse closed PR #10, #11 or #12).

## Role in the site learning strategy
- **Interactives vs Widgets (strict distinction):**
  - **Interactives (`/interactive/<name>/`):** full standalone pages linked from hubs, spec trackers, and lessons (e.g. `solar-system`, `star-lifecycle`, `living-cell`, `cell-game`, `waves`, `chemical-tests`, `carbon-allotropes`).
  - **Widgets (`data-comp="..."` in `lessons/assets/{bio,chem,phys}.js`):** smaller, focused single-concept applets built specifically to sit inside Class Slides and Revision Notes — NOT standalone `/interactive/` pages (e.g. `enzyme-denat`, `membrane-lab`, `carbon-trio`, `crystal-infinite`, `conduct-test`, `heat-state`).
- **Master database (`/interactive/catalog.json`):** machine-readable inventory of every standalone interactive (`standalone`), every lesson-embedded widget (`lessonWidgets`), spec mappings, status (`live`/`staging`/`planned`/`retire-candidate`), known issues, and reference benchmarks. Other chats (Lessons, Printables, Exam Qs, Flashcards) should query this file before linking or requesting new tools; keep it updated whenever interactives or widgets are added, fixed, or approved.
- **Curriculum interactives** (`Elements 1–20`, `What The Cell`, `Type Fast or Perish v2`, `Physics Equations`, `Waves`, `Chemical Tests`, `Food Webs`, etc.) build **visual/symbolic automaticity & fluency** so core facts don't clog working memory during multi-step AO2/AO3 problems (indexed in `tools/spec/build_index.js`).
- **`Elevenstudents/`** are student-made reward games — keep them clearly separate from core curriculum tools and gated behind `/js/game-gate.js`.

## Game access
- Games need a signed-in, teacher-approved account: `<script src="/js/game-gate.js"></script>` **first in `<head>`**
  (`data-mode="log"` = log only, never blocks). Approval at `/play/`; the teacher approves in Admin → Games.
- Full-screen games load `<script src="/js/home-link.js" data-mode="float"></script>` before `</body>` (keep the top-left 48 px clear,
  or `data-pos="bottom"`).

## Leaderboards — `/js/leaderboards.js` (LB), page `/leaderboards/`
- RTDB `gameScores/<board>/<uid>` = {name, score, t, extra}, best kept (transaction via `CBSNet`). Name = approved Questing name, else first name + initial. Sign-out calls `CBSNet.clearSession()`.
- Boards `elements_{s1|s2|all}_{rounds|random}`, `cell_{normal|hard}_{full|all}`, `typing_v2_{sprint|storm}` (with `typing_{sprint|storm}` + `typingHighScores` kept read-only as the v1 archive). Old name-only boards
  (`elements20HighScores`, `typingHighScores`) are read-only history: never delete them. A new board path needs a Firebase rule from the user if `gameScores` doesn't use a `$board` wildcard.

## The games
- **What The Cell** `/interactive/cell-game/`: uses the shared `/js/cells.js` seeded SVG cell engine (also used by lessons, printables and the question bank —
  change carefully), 9 rounds, team mode with steals, 108 Wikimedia micrographs with credits (`img/wiki/photos.js`, `credits.html`).
  Only spec 2.2 structures + plasmid / circular chromosome are named.
- **Elements 1–20** `/interactive/elements-game/`: spec C1.14–1.24, 1.37–1.38; table design "D" (user's); solo and team modes.
- **Type Fast or Perish v2** `/interactive/typing-game/`: draws directly from `/js/key-words.js` (plus core Double-Award spec terms, UK spelling, zero Separate-Science-only words) + silly phrases (no named creators, no swearing). Uses `typing_v2_{sprint|storm}` boards with read-only access to the archived v1 leaderboards.
- Curriculum trainers & labs (all tracked in `/interactive/catalog.json`): Physics Equations Trainer, Waves, and Physics Long Answers (`index.html` + `learned.html`) load `/js/course.js` to filter Double-Award-only items for Single Award students. Stock Market Challenge is a test page. `interactive/organisms/` is `retire-candidate` (image licences unknown).
- Images from the web: only CC0 / public domain / CC BY / CC BY-SA, record title, author, licence, URL, and publish credits.

## Eleven Students — `/Elevenstudents/` (students' own AI-made games)
- `index.html` gallery (retro look, tabs Games / Simulations). The newest game = `project-card featured-card` with a flashing NEW badge
  (only one NEW at a time); Light Switch Puzzle keeps its VERSION 2 tag.
- **Adding a student's game:** save as `Elevenstudents/Games/<student>-<name>.html`; first commit = the original unchanged; second commit
  = fixes. Keep the student's language, design, jokes and credit; add game-gate, `/favicon.png`, the floating home link, "by Name"; list the
  fixes in a comment at the top. Gameplay changes beyond bug fixes: small only, and tell the user how to undo them.
  Draft first (noindex + test.html card, no gallery card) unless the user says to add it straight away.
- "No changes, comments" = report bugs and appropriateness only; don't edit.
- Compare a new upload with earlier ones (students send copies or old drafts).
- **Appropriateness (school site):** cartoon violence OK; real people as targets not OK (swap for made-up names); rename brand names
  in titles; nothing collected from players.
- p5.js gotchas: a phone tap fires `mousePressed` twice (ignore presses within 400 ms of a state change); scale movement by `deltaTime`
  (120 Hz screens); `touchMoved(){return false}` + `touch-action:none` to stop dragging scrolling the page.
- Test on desktop and a phone size with real taps: no page errors, no sideways overflow, and wait 3 s untouched (games that end on their own).

## Pre-Release Check Notes (from MAIN — 14 Dec 2026)
MAIN applied these fixes in `interactive/` (`0eb1f7b`) — please verify and run a pre-release audit across `/interactive/*` and `lessons/assets/{bio,chem,phys}.js`:
1. **What MAIN updated:** added Single Award filtering (`/js/course.js`) to `physics-long-answer/{index,learned}.html`, `physics-equations/index.html` (also now selects Topic 8 by default), and `waves/index.html` (hides DA-only Doppler & `f = 1/T`); hardened `physics-long-answer/tracker.js` (`authSeq`, `loadFailed` write gate, `CBSNet.fsSetMerge` with dotted `mergeMaps`, `CBSNet.fsList`); fixed lactic acid isomer connectivity (`CH₃-CH(OH)-COOH`) in `respiration-lab/sim.js`; fixed pluralisation (`foxes`/`mice`) in `food-webs/index.html`; reconciled `interactive/catalog.json` (`elements-game` & `typing-game` `gate: "log"`, cleared resolved `physics-long-answer` note).
2. **Checks to run before release:** visually verify `respiration-lab` anaerobic animal mode (`CH₃-CH(OH)-COOH`) and Single Award view on `physics-long-answer`, `physics-equations`, and `waves`; check all other `/interactive/*` sims & `bio.js`/`chem.js`/`phys.js` widgets for Single Award leaks, 390 px phone overflow/HUD overlap, shared-PC sign-out (`CBSNet.clearSession()`), duplicate helpers (`esc`/`within`), and unused assets/dead code; ensure `/interactive/catalog.json` matches every HTML page; run `node tools/test/audit_static.js`, `python tools/test/links.py .`, and local Playwright `e2e_journeys.py` + `smoke.py`.
