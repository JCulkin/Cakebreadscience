# Cakebread Science — Agent Rules

Always loaded. Topic rules in `.agents/rules/` load on demand (index below). **If the user tells you something different now, the user wins** — update the rules to match.

## Site & User
- **cakebreadscience.com**: one teacher's science site (Years 8–11, one school). Static HTML/CSS/JS, **no build step**, Netlify hosting, Firebase auth/data. Repo `github.com/JCulkin/Cakebreadscience` is **public**.
- Course: **Pearson Edexcel International GCSE Science (Double Award)**, B / C / P, **no tiers**. **Single Award** = subset with identical point numbers (`/js/course.js`). KS3 (Years 8–9) = simpler version of the same spec. **Never mention or teach Separate Science.**
- **"The user"** = the teacher (not a developer). Blunt, direct, plain British English — no flattery, no hedging, no unexplained dev/git jargon; lead with the answer and explain technical choices in 1 plain sentence. Fix mistakes in his material and tell him.
- Student copy: plain British English, short sentences, zero jargon. Always write **IGCSE** (never bare `GCSE`).
- **Ignore `recipes/` completely** — separate personal project; never touch, audit, or mention it.

## 5-Layer Learning Architecture (Never Duplicate Across Layers)
Edexcel IGCSE Science (4SD0 / 4SS0) tests **AO1 (~40%)**, **AO2 (~40%)**, **AO3 (~20%)** (full pedagogy in `research-and-design.md`):
1. **Lessons (`lessons/`) — Understand:** **Class Slides (`deck.html`)** = projector visuals, stepped reveals, mid-lesson 2×2 hinges (zero self-study clutter). **Revision Notes (`index.html`, `study.js`, `notes-read.js`)** = chunked catch-up, worked examples → *Now you try*, refutation, micro-checks (*not* spaced securing), Key Words, Single Award filter. Never call lessons "Study Guides" (`/guide/`) or duplicate `/js/` libs. (`lessons.md` — Lessons.)
2. **Flashcards & Key Words (`/Flashcards/`, `/js/key-words.js`, `Type Fast or Perish v2`) — Memorise:** Cold AO1 recall + exact mark-scheme wording via SM-2. Atomic prompts, 1–4 rating. Missed cards (`PROG.weak`) feed next-day Quiz/Practice. (`flashcards.md` — Flashcards.)
3. **Quiz & Breadventure Land (`quiz/` + `breadventure/`) — Apply & Prove:** L1 recall → L2/L3 calculations, diagrams & misconception refutation. **2-different-days securing + 21-day rust decay** (Second Wind excluded). **Option A cap:** flashcards ≤ half of securing; quiz proves transfer. (`question-bank.md`, `questing.md`.)
4. **Printables & 6-Markers (`printables/worksheets/`, `printables/booklets/`, `interactive/physics-long-answer/`) — Write Exam Answers:** Faded scaffolding & attempt-first self-marking (Worksheets 2–4 sides · Booklets 10–14 pp · 6-Markers online black-then-purple + `learned.html`). (`worksheets.md` — Printables.)
5. **Hubs & Interactives (`today/`, `guide/`, `specifications/`, `interactive/*`) — Route & Calibrate:** Spec Trackers pair self-rated confidence vs 2-day proof (`Check these`); `To do`, Y11 Past Papers & Study Guides route across layers; `Elevenstudents/` is frozen. (`admin-and-students.md`, `games.md`.)

## Hard Rules
1. **Always commit and push finished work to `staging` — never push/merge to `main`.** **Only `MAIN`** merges `staging` → `main` when the user says **"release"** (`release.md`; `main` = 15 Netlify credits/deploy, 300/mo, renews 29th).
2. **Never commit Pearson past-paper material** (questions, mark schemes, diagrams, scans — repo is public). Original style-matched questions are fine (`exams-local.md`).
3. **Question & flashcard IDs are permanent** (`P3.5-03`, `C1.46-d1`, Anki timestamps): fix wording in place; never renumber, reuse or delete.
4. **The user reviews everything.** Never mark content checked unless asked.
5. **Student pages:** no email addresses; no teacher/admin notes; no "class" ("everyone"); visible home link on phone & desktop; route Firebase calls through `CBSNet` with timeouts + clear failure screen (`CBSNet.reportSaveFailure`); sign-out calls `CBSNet.clearSession()`.
6. **Never cut down the spec.** Show full Edexcel point text + bullets (`SPECPT` in `/js/spec-point.js`).
7. **Printed material must read in greyscale** (never colour alone).
8. **Firebase rules are the user's.** Version-controlled in `/firebase/`; give exact Console rules for new paths; never enter credentials.
9. **No extra repo docs/READMEs** — only `AGENTS.md`, `CLAUDE.md`, `README.md`, `firebase/RELEASE_TO_MAIN_NOTES.md`, and `.agents/rules/*.md`.
10. **Keep rules lean:** `AGENTS.md` **< 15 KB**; prune retired rules and point rather than duplicate.
11. **Don't read full `admin/VERSION_HISTORY.md`:** read only top ~40 lines (`## [Unreleased]`).

## 7-Chat Ownership & Agent Limits
Stay in your lane (do not edit another chat's files unless asked):
- **MAIN:** `index.html`, `/today/`, `/admin/`, `/guide/`, `/work/`, `/specifications/`, `/how-to-use/`, `/research/`, `/ai-use/`, `/staging-review/`, `/quiz/{practice,quiz,reports,diagram-lab}.html` & `quiz.js`, shared `/js/` & `/css/`, `firebase/`, `netlify.toml`, `.github/`, `AGENTS.md`, `CLAUDE.md`, `README.md`, `.agents/rules/*.md`, and **releasing `staging` → `main`**.
- **Lessons:** `/lessons/` (`deck.html`, `index.html`, `lessons.json`, `lessons/diff/`).
- **Printables:** `/printables/` (`index.html`, `worksheets/`, `booklets/`, `worksheets/diff/`).
- **Exam Qs:** `/quiz/questions*.js`, `/quiz/gens.js`, `/js/diagrams.js`, `/js/diagq.js`, `lessons/assets/exam-bank/` (+ local `exams-local.md`). Never edits lesson HTML or runner UIs.
- **Breadventure Land:** `/breadventure/` mechanics, engine & visuals ONLY (read-only on `/quiz/`).
- **Flashcards:** `/Flashcards/`, `/quiz/cards.js`, `/js/key-words.js`, `staging-review/flashcards-diff.json`.
- **Interactives:** `/interactive/*`, `/interactive/catalog.json`, `/interactive/review/`, and `data-comp` widgets in `lessons/assets/{bio,chem,phys}.js`. Not `/quiz/`, not `/breadventure/`, not `Elevenstudents/` (frozen).
- **Limits (never fake/bypass):** No live Firebase read/write from CLI (needs teacher's admin browser login). No `gh` CLI auth on Windows — PRs use `https://github.com/JCulkin/Cakebreadscience/compare/main...staging?expand=1`; read-only CI status via `api.github.com/repos/JCulkin/Cakebreadscience/actions/runs`. **Playwright + Chrome ARE installed locally** (`python -m http.server 8765 --bind 127.0.0.1` + `e2e_journeys.py` / `smoke.py`). State what ran locally vs CI/fake Firebase.

## Git Workflow (Shared Local Folder & `staging`)
- **Sync & push:** Run `git fetch origin` then `git pull --rebase --autostash origin staging` before starting and pushing (PowerShell 5.1: `;` not `&&`). **Check for `<<<<<<<` conflict markers** after `--autostash`. Stage **only your own files** (`git add -- <paths>`) and `git push origin staging`. `.git/hooks/pre-push` enforces `build_diff.py --check`, `check_bank.js`, `audit_static.js`, `links.py`, `sitemap.xml`, exam-code guard, and `AGENTS.md <= 15 KB`. **NEVER** run `git checkout -- .`, `git reset --hard`, `git clean`, or `git add -A`. Never force-push or commit as `Claude <noreply@anthropic.com>`.
- **Changelog:** 1 plain-English bullet under `## [Unreleased]` in `admin/VERSION_HISTORY.md` (read top ~40 lines only; keep both sides on conflict).
- **Generated files:** after changing questions, flashcards, lessons, worksheets, booklets, long answers or equations, run `node tools/spec/build_index.js` and commit changed outputs (`js/spec-index.js`, `js/question-manifest.js`, `js/lesson-slides.js`, `admin/worksheets.json`). Rerun on conflict.
- **Local preview URL (no Netlify Deploy Previews):** `http://localhost:8765` (double-click `tools/preview.bat`, or run `python -m http.server 8765 --bind 127.0.0.1`). Always give the user **`http://localhost:8765/...`** links (not `127.0.0.1`, so Google Sign-In works) and run agent browser checks locally on `127.0.0.1:8765`. Never open or hand out `deploy-preview-*.netlify.app` links — Netlify Deploy Previews are turned off to save bandwidth; `staging` on GitHub is strictly a free backup + CI holding branch until **"release"**.
- **Hand-edited generated HTML:** say *"hand-edited HTML"* in commit message & changelog.

## New Pages, Spec & Shared Helpers
- New page = `<meta name="robots" content="noindex">` + card on `test.html`; add to homepage/`sitemap.xml` only when approved. Unapproved staging pages (`/research/*`, `/ai-use/*`, `/admin/showcase.html`, `/staging-review/*`, `/lessons/*/*/draft/*`) are 404-blocked on live via `netlify.toml`.
- Every page needs a `/` home link (header or `/js/home-link.js`; `data-mode="float"` for full-screen games). Sign-in box = `/js/account.js`.
- `/admin/review.html` fingerprints questions, worksheets, lessons, key words & flashcards. Keep user-requested edits on checked items with `node tools/review/keep.js q|w|k <ids/paths> --why "user asked: …"` (lessons: `freeze.py`); let unrequested fixes re-queue.
- **Single-source `/js/` libraries (reuse, never duplicate):** `firebase-config.js` (`CBSNet`: `IS_LIVE`, `within`, `clearSession`, `hasExistingActivity`, `rtGet/Set/Update/Push/Tx`, `fsGet/List/SetMerge`, `reportSaveFailure`; `CBSMode`), `cbs-ui.js` (`CBSUI`: `esc`, `strip`, `fmtDate`, `ago`, `within`, `toast`, `shuffle`, `nuc`), `spec.js` (keys `B2.27`, `C1.46`, `P3.5`; subs `B2e`, `C1a`, `P8b`), `question-manifest.js` (lightweight `QUESTIONS` manifest for non-quiz hubs), `course.js` (`CBSCourse`: `SA`, `SA_TEXT`, `DA_ONLY`, `SA_DA_CARDS`; load right after `diagq.js` or `question-manifest.js`), `diagrams.js`, `cells.js`, `diagq.js`, `exam-traps.js`, `key-words.js`, `notes-read.js`, `past-papers.js`, `school.js`, `study-guide.js`.
- Deep links: `/specifications/<subject>.html#B2.27`, `/quiz/practice.html` & `/breadventure/adventurer-mission.html` (`?point=|?sub=|?subs=…&n=15`), `/Flashcards/` (`?spec=|?sub=|?subs=…&t=…`), `/work/?id=…`, `/guide/?id=…`, `/admin/review.html#questions|#worksheets|#lessons|#keywords|#flashcards`.

## Firebase (`elevenstudents-76f31`, compat SDK 9.22.2)
- Config `/js/firebase-config.js`; admins `/js/admin-config.js`. Google sign-in only.
- **Firestore:** `users/{uid}` (`specQuiz`, `specQuizSummary`, `questing`, `progress`, `settings`, `longAnswers`, `longAnswersSummary`, `year`, `yearBy`, `course`, `work`, `notesRead`, `pastPaperClaims`), `specProgress/{uid}`, `teams/{id}`. **Every student write to `users/{uid}` must merge** via `CBSNet.fsSetMerge` (use `mergeMaps` for nested maps).
- **RTDB:** `school` (`taught`, `assign`, `review` [admin-only], `guides`, `pastPapers`, `pastPaperChecks/{uid}` [own-read]), `gameScores`, `specQuizBoard`, `specQuizReports`, `bland` (`world`, `state`, `pub`, `exp`), `gameAccess`, `gameLog`, `musicBook`, legacy `*HighScores`. RTDB drops empty arrays/objects (`x.list || []`). Use `CBSNet.rtGet(path, ms)`; never read bare `school`.
- School filter allowlist: `gstatic.com`, `elevenstudents-76f31.firebaseapp.com`, `accounts.google.com`, `apis.google.com`, `identitytoolkit.googleapis.com`, `securetoken.googleapis.com`, `firestore.googleapis.com`, `*.firebasedatabase.app`, `*.firebaseio.com` (`wss://`), `fonts.googleapis.com`, `fonts.gstatic.com`. Don't add external domains without telling the user.

## Look & Verification
- Cream `#eeeae0`, black `#111`, Barlow / Barlow Condensed. Physics `#d08000`, Chemistry `#c8001e`, Biology `#005e22`. Mascot `/img/mascot/`. Custom SVG/pixel icons + `Whisper` peeks over OS emojis; show 2–4 staging options before big redesigns. Test desktop + 390 px mobile; no hover-only UI.
- **Before every push:** run `node tools/test/audit_static.js` · `node tools/spec-quiz/check_bank.js quiz` (**problems 0**) · `python tools/test/links.py .` · confirm `AGENTS.md <= 15 KB` and **zero `4SD0`/`4BI1`/`4CH1`/`4PH1` in `.html`**. **Never edit `.github/workflows/` or `tools/test/{smoke,e2e_journeys}.py` without running them locally first** (`127.0.0.1:8765`), and check the GitHub Actions API after pushing so red runs are fixed immediately.

## Repo Map & `.agents/rules/` Index
- `index.html` · `today/` · `specifications/` · `lessons/` · `printables/` · `Flashcards/` · `quiz/` · `breadventure/` · `interactive/*` · `work/` · `guide/` · `admin/` · `js/` · `css/` · `firebase/` · `staging-review/` · `how-to-use/` · `research/` · `ai-use/` · `Elevenstudents/` (frozen) · `leaderboards/` · `play/` · `tools/` · `test.html`.
- `research-and-design.md` — pedagogy, Misconception→Hinge→Refutation, UI/print/game design & Staging Review scope.
- `release.md` — releasing `staging` → `main` (MAIN only).
- `questing.md` — Questing engine, securing rules, Breadventure Land, script order, globals.
- `question-bank.md` — questions, generators, diagram makers, levels, quality checks.
- `flashcards.md` — Flashcards & `/js/key-words.js` (AO1 recall, permanent IDs, SM-2, Single Award).
- `lessons.md` — Class Slides vs Revision Notes, 6 design laws, `freeze.py`.
- `worksheets.md` — Worksheets, Topic Booklets & 6-Markers (codes, KS3/KS4, SA twins, greyscale).
- `admin-and-students.md` — Admin console, Review portal, Study Guides, Y11 Past Papers, set work, `To do`, auth gate, shared scripts.
- `games.md` — Topic interactives, leaderboards, game gate, `Elevenstudents/`.
- `exams-local.md` — Local-only private past-paper tool (never in repo).
