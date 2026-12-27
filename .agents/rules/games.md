---
trigger: model_decision
description: Games and interactives (interactive/cell-game, elements-game, typing-game, older interactives), shared leaderboards, game access gate, and the Elevenstudents/ section of students' own games. Use when editing a game, adding a student's game or touching leaderboards.
---
# Games, interactives and Eleven Students (`interactive/*`)

**Owner Chat: Interactives** — owns `/interactive/*` (standalone subject simulations & interactive diagrams ONLY — **NOT `/quiz/`** and **NOT `/breadventure/`**), `/interactive/catalog.json`, `/interactive/review/` (permanent showcase with **⚑ Needs Check & Sign-Off First** at top + full catalogue below), and interactive lesson `data-comp` widgets in `lessons/assets/{bio,chem,phys}.js`. **`Elevenstudents/` is a frozen legacy archive** — do not refactor or upgrade its legacy Firebase games unless the user explicitly asks.
- **Staging Review rule:** Register every new or changed interactive/widget in `/interactive/catalog.json` (`status: "staging"`) and `/interactive/review/` — it automatically appears at the top of the Interactives & Widgets Showcase. Do **not** duplicate individual interactives/widgets in `staging-review/site-changes.json`'s `Other` tab. Always link previews locally via `http://localhost:8765/interactive/review/` (launch with `tools/preview.bat`; never hand out `deploy-preview-*.netlify.app` links).

## Role in the site learning strategy
- **Interactives vs Widgets (strict distinction):**
  - **Interactives (`/interactive/<name>/`, `29` live standalone apps):** full standalone pages linked from `/interactive/`, hubs, spec trackers, and lessons (incl. `living-cell`, `respiration-lab`, `photosynthesis-lab`, `breathing-heart`, `organisms`, `genetics-game`, `cell-game`, `food-webs`, `ecological-pyramids`, `rates-lab`, `balancing-equations`, `elements-game`, `chemical-tests`, `halogen_lab_10.html`, `carbon-allotropes`, `dc-circuits`, `motion-forces`, `optics-lab`, `radioactivity-lab`, `solar-system`, `star-lifecycle`, `waves`, `physics-equations`, `physics-long-answer`, `typing-game`, `presentation-roulette`, and Maths `angle-rules`, `quadrilaterals`, `triangle-solver_3.html`).
  - **Widgets (`19` `data-comp="..."` applets in `lessons/assets/{bio,chem}.js` + shared `L.physLoop`/canvas helpers in `lessons/assets/phys.js`, plus `7` inline slide interactives `D-01..D-07`):** smaller, focused single-concept applets built specifically to sit inside Class Slides and Revision Notes — NOT standalone `/interactive/` pages (e.g. `enzyme-denat`, `membrane-lab`, `diff-temp`, `diff-distance`, `sav-lab`, `carbon-trio`, `crystal-infinite`, `conduct-test`, `heat-state`, `chromatography`, `state-predictor`).
- **Master database (`/interactive/catalog.json`):** machine-readable inventory of every standalone interactive (`standalone`), every lesson-embedded widget (`lessonWidgets`), inline deck interactive (`inlineDeckInteractives`), and genuinely unbuilt `planned` item. Other chats (Lessons, Printables, Exam Qs, Flashcards) query this file before linking or requesting new tools; keep it updated whenever interactives or widgets are added, fixed, or approved (prune `planned` entries once promoted to `live`).
- **Curriculum interactives** (`Elements 1–20`, `What The Cell`, `Type Fast or Perish v2`, `Physics Equations`, `Waves`, `Chemical Tests`, `Food Webs`, etc.) build **visual/symbolic automaticity & fluency** so core facts don't clog working memory during multi-step AO2/AO3 problems (indexed in `tools/spec/build_index.js`).
- **`Elevenstudents/`** are student-made reward games — keep them clearly separate from core curriculum tools and gated behind `/js/game-gate.js`.

## Game access
- **Curriculum interactives (`/interactive/*`):** open to everyone without sign-in; games with play logging load `<script src="/js/game-gate.js" data-mode="log"></script>` (`data-mode="log"` logs plays when signed in and never blocks).
- **`Elevenstudents/` reward games (`Games/*`, `Extras/*`):** require Google sign-in + explicit opt-in teacher approval (`gameAccess/{uid}.games === 'approved'`) via `<script src="/js/game-gate.js"></script>` **first in `<head>`**. Approval requests route to `/play/`; the teacher approves in Admin → Games (`Elevenstudents/{index,highscores}.html` and `Simulations/*` stay open).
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
- **Five Kingdoms & Organisms** `/interactive/organisms/` (`game.html`, `gallery.html`, `credits.html`): `live`, 156 verified Public Domain / CC0 / CC BY / CC BY-SA field photos & micrographs with full per-photo attribution (`organisms_credits.js`), Classroom Team Reveal, Solo Kingdom Quiz, and Lightbox Gallery.
- **Presentation Roulette** `/interactive/presentation-roulette/`: classroom speaking improv game with 279 local CC0/PD `.webp` photos (`gallery.html` approval contact sheet is gated off on live `cakebreadscience.com`).
- **Curriculum trainers & `?embed=1` labs** (all tracked in `/interactive/catalog.json`): `DC Circuits & I–V`, `Motion & Terminal Velocity`, `Rates of Reaction`, `Photosynthesis Pondweed`, `Optics Ray Box & TIR`, `Radioactivity & Half-Life`, `Balancing Equations`, `Breathing & Heart`, `Genetics Adventure`, `Halogens Lab`, `Chemical Tests`, `Physics Equations`, `Waves`, and `Physics Long Answers` (`index.html` + `learned.html`) load `/js/course.js` where applicable to filter Double-Award-only items (`Diode`, Snell's law `sin i / sin r`, `Pedigree`, `Halogen Displacement`, `P3.2` wave types, DA 6-markers) for Single Award students.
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
