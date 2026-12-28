# Cakebread Science — Agent Rules

Canonical root instructions for **every coding AI** (Claude Code via `@AGENTS.md` in `CLAUDE.md`, Codex, Cursor, Windsurf, Copilot, Antigravity). **Domain rules in `.agents/rules/*.md` are NOT auto-loaded by most tools — you MUST read the matching `.agents/rules/<file>.md` (routing table at bottom) BEFORE editing files in that area.** If the user tells you something different now, **the user wins** — update the rules to match.

## Site & User
- **cakebreadscience.com**: one teacher's science site (Years 8–11, one school). Pure static HTML/CSS/JS, **zero build step**, Netlify hosting, Firebase auth/data. Repo `github.com/JCulkin/Cakebreadscience` is **public**.
- Course: **Pearson Edexcel International GCSE Science (Double Award)**, B / C / P, **no tiers**. **Single Award** = subset with identical point numbers (`/js/course.js`). KS3 (Years 8–9) = simpler version of the same spec. **Never mention or teach Separate Science.**
- **"The user"** = the teacher (not a developer). Blunt, direct, plain British English — no flattery, no hedging, no unexplained dev/git jargon; lead with the answer and explain technical choices in 1 plain sentence. Fix mistakes in his material and tell him.
- Student copy: plain British English, short sentences, zero jargon. Always write **IGCSE** (never bare `GCSE`).
- **Ignore untracked local `family/` completely** (music and recipes now live in a separate private repo) — personal; never touch, stage, audit, or mention them (nor unstaged `/family/*` lines in `netlify.toml`).

## 5-Layer Learning Architecture (Never Duplicate Across Layers)
Edexcel IGCSE Science (4SD0 / 4SS0) tests **AO1 (~40%)**, **AO2 (~40%)**, **AO3 (~20%)** (full pedagogy in `research-and-design.md`):
1. **Lessons (`lessons/`) — Understand:** **Class Slides (`deck.html`)** = projector visuals, stepped reveals, mid-lesson 2×2 hinges (zero self-study clutter). **Revision Notes (`index.html`, `study.js`, `notes-read.js`)** = chunked catch-up, worked examples → *Now you try*, refutation, micro-checks (*not* spaced securing), Key Words, Single Award filter. Never call lessons "Study Guides" (`/guide/`) or duplicate `/js/` libs. (`lessons.md`.)
2. **Flashcards & Key Words (`/Flashcards/`, `/js/key-words.js`, `Type Fast or Perish v2`) — Memorise:** Cold AO1 recall + exact mark-scheme wording via SM-2 (`1,018` cards, `402` key-word spec points). Atomic prompts, 1–4 rating. Missed cards (`PROG.weak`) feed next-day Quiz/Practice. (`flashcards.md`.)
3. **Quiz & Breadventure Land (`quiz/` + `breadventure/`) — Apply & Prove:** `3,358` bank Qs (`530` generators, `126` SVG makers, `365` `DQ`): L1 recall → L2/L3 calculations, diagrams & misconception refutation. **2-different-days securing + 21-day rust decay** (Second Wind excluded). **Option A cap:** flashcards ≤ half of securing; quiz proves transfer. (`question-bank.md`, `questing.md`.)
4. **Printables & 6-Markers (`printables/worksheets/`, `printables/booklets/{biology,chemistry}-6-markers/`, `interactive/physics-long-answer/`) — Write Exam Answers:** Faded scaffolding & attempt-first self-marking (`156` Worksheets 2–4 sides · `20` Exam-Bridge Booklets 10–14 pp · `116` B/C/P 6-Markers online black-then-purple + `learned.html`). (`worksheets.md`.)
5. **Hubs & Interactives (`today/`, `guide/`, `specifications/`, `interactive/*`) — Route & Calibrate:** Spec Trackers pair self-rated confidence vs 2-day proof (`Check these`); `To do`, Y11 Past Papers & Study Guides route across layers; `29` standalone interactives; `Elevenstudents/` is frozen. (`admin-and-students.md`, `games.md`.)

## Hard Rules
1. **Always commit and push finished work to `staging` — never push/merge to `main`** unless acting as **MAIN** when the user explicitly says **"release"** / **"publish to main"** (`release.md`; `main` = 15 Netlify credits/deploy, 300/mo, renews 29th).
2. **Never commit Pearson past-paper material** (questions, mark schemes, diagrams, scans, or `4SD0`/`4BI1`/`4CH1`/`4PH1` codes in `.html` — repo is public). Original style-matched questions are fine (`exams-local.md`).
3. **Question & flashcard IDs are permanent** (`P3.5-03`, `C1.46-d1`, Anki timestamps): fix wording in place; never renumber, reuse or delete.
4. **The user reviews everything.** Never mark content checked unless asked.
5. **Student pages:** no email addresses; no teacher/admin notes; no "class" ("everyone"); visible home link on phone & desktop; route Firebase calls through `CBSNet` with timeouts + clear failure screen (`CBSNet.reportSaveFailure`); sign-out calls `CBSNet.clearSession()`.
6. **Never cut down the spec.** Show full Edexcel point text + bullets (`SPECPT` in `/js/spec-point.js`).
7. **Printed material must read in greyscale** (never colour alone).
8. **Firebase rules are the user's.** Version-controlled in `/firebase/` (`RELEASE_TO_MAIN_NOTES.md`); give exact Console rules for new paths; never enter credentials.
9. **No extra repo docs/READMEs** — only `AGENTS.md`, `CLAUDE.md`, `README.md`, `firebase/RELEASE_TO_MAIN_NOTES.md`, and `.agents/rules/*.md`.
10. **Keep rules lean:** `AGENTS.md` **≤ 15 KB** (hard CI cap); prune retired rules and point rather than duplicate.
11. **Don't read full `admin/VERSION_HISTORY.md`:** read only top ~40 lines (`## [Unreleased]`).
12. **Git authorship:** commit as `JCulkin <247826776+JCulkin@users.noreply.github.com>` (user, 28 Dec 2026) — never his real address, and no `Co-Authored-By:` trailers.
13. **PC folder first (user, 28 Dec 2026):** edit `Documents\Websites\Cakebreadscience` directly so he sees it on `localhost:8765`, then send the same change to `staging`. Git on the PC lags: compare against GitHub, don't trust its `git status`. Never delete there; move files to `Websites\_to delete`.

## Lanes (Parallel Sessions vs Single Agent) & Environment Limits
When **multiple parallel AI sessions** share the workspace, stay strictly in your assigned lane. When the user works in **one single AI session** (or asks you to work across lanes / release), act as the requested owner(s) (including `MAIN`) after reading each touched area's `.agents/rules/*.md` file and checking `git status` for any uncommitted sibling-session files:
- **MAIN:** `index.html`, `/today/`, `/admin/`, `/guide/`, `/work/`, `/specifications/`, `/how-to-use/`, `/research/`, `/ai-use/`, `/staging-review/`, `/quiz/{practice,quiz,reports,diagram-lab}.html` & `quiz.js`, shared `/js/` & `/css/`, `firebase/`, `netlify.toml`, `.github/`, `tools/`, docs, and **releasing `staging` → `main`**.
- **Lessons:** `/lessons/` (`deck.html`, `index.html`, `lessons.json`, `lessons/diff/`, `lessons/assets/lesson.{css,js}`, `study.{css,js}`).
- **Printables:** `/printables/` (`index.html`, `worksheets/`, `booklets/`, `{biology,chemistry}-6-markers/`, `worksheets/diff/`).
- **Exam Qs:** `/quiz/questions*.js`, `/quiz/gens.js`, `/js/diagrams.js`, `/js/diagq.js`, `lessons/assets/exam-bank/` (+ local `exams-local.md`).
- **Breadventure Land:** `/breadventure/` mechanics, engine & visuals ONLY (read-only on `/quiz/`).
- **Flashcards:** `/Flashcards/`, `/quiz/cards.js`, `/js/key-words.js`, `staging-review/flashcards-diff.json`.
- **Interactives:** `/interactive/*`, `/interactive/catalog.json`, `/interactive/review/`, and `data-comp` widgets in `lessons/assets/{bio,chem,phys}.js`.
- **Windows PC & CLI facts (never fake/bypass):**
  - **Python on this Windows PC is `py`** (`py tools/test/links.py .`) — bare `python`/`python3` hit broken `WindowsApps` Microsoft Store stubs (`python3` on Linux CI / macOS).
  - **Local preview server (`http://localhost:8765`):** auto-starts silently on Windows boot via `%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\CakebreadSciencePreview.vbs` (`node tools/serve_local.js 8765` off this folder, `no-store`; manual launcher `tools/preview.bat`). Probe `http://localhost:8765/favicon.png` first — **never** kill the background server, change ports, or use `python -m http.server`. Connects to live Firebase (`elevenstudents-76f31`), so automated tests must mock via `tools/test/fakefb.js`.
  - **Playwright + local Chrome ARE installed** (`py tools/test/e2e_journeys.py http://127.0.0.1:8765` and `py tools/test/smoke.py http://127.0.0.1:8765`).
  - No live Firebase CLI read/write (needs teacher's admin Google login in browser). No `gh` CLI auth — release PRs use `https://github.com/JCulkin/Cakebreadscience/compare/main...staging?expand=1`; read-only CI status via `https://api.github.com/repos/JCulkin/Cakebreadscience/actions/runs?branch=staging&per_page=3`.

## Git Workflow (Shared Working Tree & `staging`)
- **Hooks:** Activate tracked pre-push hook once per clone: `git config core.hooksPath tools/git-hooks` (`tools/git-hooks/pre-push` enforces `build_diff.py --check`, `check_bank.js`, `audit_static.js`, `links.py`, `sitemap.xml`, exam-code guard, and `AGENTS.md <= 15 KB`). Never use `--no-verify` or force-push.
- **Sync & push:** Run `git fetch origin` then `git pull --rebase --autostash origin staging` before starting and pushing (Windows PowerShell 5.1 uses `;`, not `&&`). **Check for `<<<<<<<` conflict markers** after `--autostash`. Stage **only your own files** (`git add -- <paths>`) and `git push origin staging`. **NEVER** run `git checkout -- .`, `git reset --hard`, `git clean`, or `git add -A`.
- **Changelog:** 1 plain-English bullet under `## [Unreleased]` in `admin/VERSION_HISTORY.md` (read top ~40 lines only; keep both sides on conflict). Say *"hand-edited HTML"* when hand-editing generated HTML.
- **Generated files:** after changing questions, flashcards, lessons, worksheets, booklets, 6-markers or equations, run `node tools/spec/build_index.js` and commit changed outputs (`js/spec-index.js`, `js/question-manifest.js`, `js/lesson-slides.js`, `admin/worksheets.json`). Note: `lessons/diff/pptx/*/*.webp` screenshots are local-only (`.gitignore`d; `manifest.json` stays tracked).
- **Local preview & review hubs (no Netlify Deploy Previews):** always give the user **`http://localhost:8765/...`** links (never `127.0.0.1` so Firebase Google Sign-In works; never `deploy-preview-*.netlify.app` — Netlify previews are OFF). Serve live off this folder (worktree-only edits won't appear at `localhost:8765` until synced here). Review hubs: `/staging-review/` (`build_review_hub.py`), `/lessons/diff/` (`build_diff.py`), `/printables/worksheets/diff/` (`worksheets/build_diff.py`), `/interactive/review/`, `/lessons/assets/exam-bank/preview.html`, `/admin/showcase.html`, `/admin/`, `/test.html`.

## New Pages, Shared `/js/` & Firebase (`elevenstudents-76f31`, compat 9.22.2)
- New page = `<meta name="robots" content="noindex">` + card on `test.html`; add to homepage/`sitemap.xml` only when approved. `/ai-use/` is **live**; `/research/*`, `/how-to-use/science-of-learning.html`, `/admin/showcase.html`, `/interactive/review/*`, `/staging-review/*`, `/lessons/diff/*`, `/printables/worksheets/diff/*`, `/lessons/assets/exam-bank/preview.html`, `/lessons/*/*/draft/*`, and `/firebase/*` return `404` on live via `netlify.toml`.
- Every page needs a `/` home link (header or `/js/home-link.js`; `data-mode="float"` for full-screen games). Sign-in box = `/js/account.js`. Keep user-requested edits on checked items via `node tools/review/keep.js q|w|k|fc <ids> --why "user asked: …"` (lessons: `freeze.py`).
- **Single-source `/js/` (29 files — reuse, never duplicate):** `firebase-config.js` (`CBSNet`, `CBSMode`), `admin-config.js`, `cbs-ui.js` (`CBSUI`), `spec.js`, `spec-point.js` (`SPECPT`), `spec-index.js`, `spec-legacy.js`, `question-manifest.js`, `lesson-slides.js`, `course.js` (`CBSCourse`), `diagrams.js` (`DG`), `cells.js`, `diagq.js` (`DQ`), `exam-traps.js` (`EXAM_TRAPS`), `key-words.js` (`KEYWORDS`), `notes-read.js`, `past-papers.js`, `school.js`, `study-guide.js`, `tracker.js`, `year.js`, `openwork.js`, `leaderboards.js`, `account.js`, `auth-gate.js`, `game-gate.js`, `home-link.js`, `tour.js`, `staging-sim.js`.
- **Firestore:** `users/{uid}` (always merge via `CBSNet.fsSetMerge` + `mergeMaps`; `attempts/{id}` for F1 game), `specProgress/{uid}`, `f1Scores/{uid}` (public F1 summaries, no emails), `teams/{id}`. **RTDB:** `school` (`taught`, `assign`, `review` [admin], `guides`, `pastPapers`, `pastPaperChecks/{uid}`), `gameScores`, `specQuizBoard`, `specQuizReports`, `bland` (`world`, `state`, `pub`, `exp`), `gameAccess`, `gameLog`, `musicBook`, legacy `*HighScores` (note: legacy `Elevenstudents/Games/*.html` lack Auth SDK — keep active `*HighScores`/`battle*` open). School Wi-Fi allowlist: `gstatic.com`, `elevenstudents-76f31.firebaseapp.com`, `accounts.google.com`, `apis.google.com`, `identitytoolkit.googleapis.com`, `securetoken.googleapis.com`, `firestore.googleapis.com`, `*.firebasedatabase.app`, `*.firebaseio.com`, `fonts.googleapis.com`, `fonts.gstatic.com`.

## Look & Pre-Push Verification
- Cream `#eeeae0`, black `#111`, Barlow / Barlow Condensed. Physics `#d08000`, Chemistry `#c8001e`, Biology `#005e22`. Mascot `/img/mascot/`. Custom SVG/pixel icons + `Whisper` peeks over OS emojis. Test desktop + 390 px mobile; no hover-only UI.
- **Before every push:** `node tools/test/audit_static.js` · `node tools/spec-quiz/check_bank.js quiz` (**problems 0**) · `py tools/test/links.py .` · confirm `AGENTS.md <= 15 KB` and zero `4SD0|4BI1|4CH1|4PH1` in `.html`. Run `e2e_journeys.py` + `smoke.py` locally before touching `.github/workflows/` or `tools/test/`, and check GitHub Actions API after pushing.

## Mandatory Pre-Edit `.agents/rules/` Routing Table
**READ the matching rule file BEFORE editing files in its paths:**
- **Pedagogy, UI/print/game design, `/staging-review/`, `/research/`, `/ai-use/`** → `.agents/rules/research-and-design.md`
- **Releasing `staging` → `main`** → `.agents/rules/release.md` + `firebase/RELEASE_TO_MAIN_NOTES.md`
- **`index.html`, `today/`, `admin/`, `guide/`, `work/`, `specifications/`, `how-to-use/`, `js/`, `css/`** → `.agents/rules/admin-and-students.md`
- **`lessons/**` (`deck.html`, `index.html`, `lessons.json`, `lesson.{css,js}`, `study.{css,js}`)** → `.agents/rules/lessons.md`
- **`printables/**` & `interactive/physics-long-answer/`** → `.agents/rules/worksheets.md`
- **`quiz/**`, `js/diagrams.js`, `js/diagq.js`, `lessons/assets/exam-bank/**`** → `.agents/rules/question-bank.md`
- **`breadventure/**`** → `.agents/rules/questing.md`
- **`Flashcards/**`, `quiz/cards.js`, `js/key-words.js`** → `.agents/rules/flashcards.md`
- **`interactive/**`, `lessons/assets/{bio,chem,phys}.js`, `leaderboards/`, `play/`, `Elevenstudents/`** → `.agents/rules/games.md`
- **Private local past-paper exam builder (`G:\My Drive\THE WEBSITE\Exam bank`)** → `.agents/rules/exams-local.md`
