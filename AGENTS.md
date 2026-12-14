# Cakebread Science — how we work (for Antigravity and any other AI agent)

This file is always loaded. Topic rules in `.agents/rules/` load on demand (index at the end). **If the user tells you something different now, the user wins** — say so, so the rules stay current.

## The site and the user
- **cakebreadscience.com**: one teacher's science site (Years 8–11 at one school). Static HTML/CSS/JS, **no build step**, Netlify hosting, Firebase sign-in/data. Repo `github.com/JCulkin/Cakebreadscience` is **public**.
- Course: **Pearson Edexcel International GCSE Science (Double Award)**, B / C / P, **no tiers**. **Single Award** = subset of Double Award with the same point numbers (`/js/course.js`). KS3 (Years 8–9) = simpler version of the same spec. **Never mention or teach Separate Science.**
- **"The user"** = the teacher (not a developer). Blunt, direct, plain-English answers — no flattery, no hedging, no unexplained dev/git jargon; lead with the answer and explain technical choices in 1 plain sentence. If he is wrong, say so and why. Fix mistakes in his material and tell him.
- Student copy: plain British English, short sentences, zero jargon.
- **Ignore `recipes/` completely** — it is a separate personal project and must never be touched, audited, or mentioned in Cakebread Science work.

## Learning strategy & research principles
Edexcel IGCSE Science (4SD0 / 4SS0) tests **AO1 Knowledge (~40%)**, **AO2 Application & Calculations (~40%)**, and **AO3 Practical & Data (~20%)**. Each area owns one job — never duplicate another layer:
1. **Lessons (`lessons/`) — Understand:** **Class Slides (`deck.html`)** = whole-class teacher-led visuals, stepped reveals & mid-lesson hinge AfL (Cognitive Load / Dual Coding / Wiliam; zero self-study clutter). **Revision Notes (`index.html`, `study.js`, `/js/notes-read.js`)** = chunked catch-up with Worked Example → *Now you try*, Common Mistakes refutation, immediate micro-checks (*not* spaced securing), Examiner Key Words (`/js/key-words.js`), Single Award filter (`/js/course.js`), and handoffs. **Never call lessons "Study Guides"** (`/guide/`) and **never duplicate `/js/{diagrams,cells,diagq,spec}.js`.** (`lessons.md` — Owner: Lessons.)
2. **Flashcards & Key Words (`/Flashcards/`, `/js/key-words.js`, `Type Fast or Perish v2`) — Memorise:** Cold AO1 recall + exact examiner wording via SM-2 spaced repetition (Testing Effect). Atomic prompts, bulleted idea units, 1–4 rating. Missed cards (`PROG.weak`) feed next-day Questing/Practice. (`flashcards.md` — Owner: Flashcards.)
3. **Quiz & Breadventure Land (`quiz/` + `breadventure/`) — Apply & Prove:** L1 recall entry → L2/L3 calculations, diagrams & misconception refutation (plausible distractors + elaborative feedback). **Two-different-days securing + 21-day rust decay** (Second Wind excluded). **Option A cap:** flashcards count for ≤ half of securing; quiz proves transfer. Split ownership: **Exam Qs** (data), **MAIN** (`/quiz/` runner UIs), **Breadventure Land** (`/breadventure/` mechanics & visuals ONLY). (`question-bank.md`, `questing.md`.)
4. **Printables & 6-Markers (`printables/worksheets/`, `printables/booklets/`, `interactive/physics-long-answer/`) — Write Exam Answers:** Faded scaffolding & attempt-first self-explanation. **Worksheets** (2–4 sides, single-lesson) · **Topic Booklets** (10–14 pp whole-topic) · **6-Markers** (online black-then-purple self-marking + `learned.html` gap bank). (`worksheets.md` — Owner: Printables.)
5. **Hubs & Topic Interactives (`today/`, `guide/`, `specifications/`, `interactive/*`) — Route & Calibrate:** Spec Trackers pair self-rated confidence vs. 2-day proof (`Check these`); `To do` & Study Guides route across all 4 layers; `/js/key-words.js` is the single vocab source; **Interactives** owns `/interactive/*` simulations/diagrams + lesson widgets (not `/quiz/` or `/breadventure/`). `Elevenstudents/` is a frozen archive. (`admin-and-students.md`, `games.md`.)

## Hard rules (never break these)
1. **Always commit and push finished work to `staging` — never push or merge to `main`.** Commit & `git push origin staging` when done. **Only `MAIN`** merges `staging` → `main` when the user says **"release"** / **"publish to main"** (`release.md`; `main` = 15 Netlify credits/deploy, 300/mo, renews 29th).
2. **Never commit Pearson past-paper material** (real questions, mark schemes, diagrams, scans — repo is public). Original style-matched questions are fine. (Local exam tool: `exams-local.md`.)
3. **Question & flashcard IDs are permanent** (`P3.5-03`, `C1.46-d1`, Anki timestamps): progress saves against them. Fix wording in place; never renumber, reuse or delete.
4. **The user reviews everything.** Never mark content checked yourself unless he asks.
5. **Student pages:** no email addresses; no teacher/admin notes; no "class" ("everyone"); visible home link on phone & desktop; every Firebase call has a timeout and degrades cleanly when Firebase is blocked (school filter).
6. **Never cut down the spec.** Always show full Edexcel point text + bullets (`SPECPT` in `/js/spec-point.js`).
7. **Printed material must read in greyscale** (nothing told apart by colour alone).
8. **Firebase rules are the user's.** New DB paths need a rule he adds in Firebase console — give him the exact rule; never enter credentials.
9. **No extra repo docs/READMEs** — only `AGENTS.md` and `.agents/rules/*.md`.
10. **Keep rule files lean:** `AGENTS.md` must stay under **15 KB**; keep `.agents/rules/*.md` current (delete retired rules, point rather than duplicate).
11. **Don't read full `admin/VERSION_HISTORY.md`:** read only the top ~40 lines (`## [Unreleased]`) when adding a changelog entry.

## Chat roles & agent limitations
- **7-chat ownership (stay in your lane; do not edit another chat's files unless asked):**
  - **MAIN:** `index.html`, `/today/`, `/admin/`, `/guide/`, `/work/`, `/specifications/`, `/how-to-use/`, `/research/`, `/ai-use/`, `/staging-review/`, `/quiz/{practice,quiz,reports,diagram-lab}.html` & `quiz.js`, shared `/js/` & `/css/`, `netlify.toml`, `.github/`, `AGENTS.md`, `.agents/rules/*.md`, and **the ONLY chat allowed to release `staging` → `main`**.
  - **Lessons:** `/lessons/` (Class Slides `deck.html`, Revision Notes `index.html`, `lessons.json`, `lessons/diff/`). Never duplicate `/js/` libs.
  - **Printables:** `/printables/` (`index.html`, `worksheets/`, `booklets/`, `worksheets/diff/`).
  - **Exam Qs:** `/quiz/questions*.js`, `/quiz/gens.js`, `/js/diagrams.js`, `/js/diagq.js`, `lessons/assets/exam-bank/` (+ local-only `exams-local.md`). Never edits lesson HTML or runner UIs.
  - **Breadventure Land:** `/breadventure/` mechanics, engine & visuals ONLY (read-only on `/quiz/`).
  - **Flashcards:** `/Flashcards/`, `/quiz/cards.js`, `/js/key-words.js`, `staging-review/flashcards-diff.json`.
  - **Interactives:** `/interactive/*` simulations/diagrams, `/interactive/catalog.json`, `/interactive/review/`, and `data-comp` widgets in `lessons/assets/{bio,chem,phys}.js`. **Not `/quiz/`, not `/breadventure/`, not `Elevenstudents/` (frozen archive).**
- **Real agent limitations (never fake or bypass these):**
  - **No live Firebase read/write from CLI/agents:** Firestore (`users/*`, `specProgress/*`) & RTDB (`school/*`, `gameAccess`, `bland`, `gameScores`) need the teacher's signed-in admin browser session. Build safe admin UI tools (e.g. `/admin/#teach` `⇄ Merge`) or provide exact Firebase Console rules.
  - **No `gh` CLI auth on Windows (Playwright + Chrome ARE installed locally):** `smoke.py` & `e2e_journeys.py` auto-use local Chrome (`python -m http.server 8765 --bind 127.0.0.1`). PRs/merges use the compare URL (`https://github.com/JCulkin/Cakebreadscience/compare/main...staging?expand=1`); read-only CI status is readable via the public GitHub REST API (`api.github.com/repos/JCulkin/Cakebreadscience/actions/runs`). State what ran locally vs CI/fake Firebase.

## Git workflow (multiple AI chats share ONE local folder & `staging`)
- **Push safely to `staging`:** Before starting and pushing run `git fetch origin && git pull --rebase --autostash origin staging`. **Always check for conflict markers (`<<<<<<<`) after any `--autostash` rebase** before committing! Stage **only your own files** (`git add -- <paths>`) and `git push origin staging` when verified (a local `pre-push` hook blocks pushes if `lessons/diff/data.json` is stale — run `python tools/lessons/build_diff.py` if triggered). **NEVER** run `git checkout -- .`, `git reset --hard`, `git clean`, or whole-repo `git add -A` — another chat may be editing the same working tree! Never force-push or reformat untouched files.
- Don't commit as `Claude <noreply@anthropic.com>` (reserved for Claude).
- **Changelog:** add one plain-English bullet under `## [Unreleased]` (`#### Added` / `Changed` / `Fixed`) in `admin/VERSION_HISTORY.md` (read top ~40 lines only). On rebase conflict, keep both sides.
- **Generated files:** after changing questions, flashcards, lessons, worksheets, booklets, long answers or equations, run `node tools/spec/build_index.js` and commit `js/spec-index.js` / `js/lesson-slides.js` / `admin/worksheets.json` only when changed (builders skip date-only rewrites automatically). On conflict in `js/spec-index.js`, rerun the builder.
- **Live staging preview URL (ALWAYS use this — never reuse an older PR number from chat history):** `https://deploy-preview-12--cakebreadscience.netlify.app` (**PR #12** once opened; PR #11 was merged in v6.3.0 and is closed/stale). Check this line after every release.
- **Hand-editing generated HTML** (worksheets, most lesson drafts, item sprites — built by private Claude workspaces): say *"hand-edited HTML"* in the commit message and changelog so builders don't silently overwrite it.

## New pages & review lifecycle
- New page = `<meta name="robots" content="noindex">` + card on `test.html`; add to homepage/`sitemap.xml` and drop `noindex` only when approved.
- Every page needs a `/` home link (header or `<script src="/js/home-link.js"></script>` before `</body>`; `data-mode="float"` for full-screen games). Sign-in box = `/js/account.js` only.
- `/admin/review.html` fingerprints questions, worksheets, lessons and key words — **any edit re-queues the item automatically**.
  - **User-requested edit on a checked item (or "mark X checked"):** keep checked with `node tools/review/keep.js q|w|k <ids/paths> --why "user asked: …"` and commit `admin/review-approved.json` (lessons: `python tools/lessons/freeze.py <subject>/<code>`).
  - **Unrequested tidy/fix:** do nothing — let it re-queue for review.

## The spec (one source)
- `/js/spec.js` (verbatim spec; keys `B2.27`, `C1.46`, `P3.5`; sub-topics `B2e`, `C1a`, `P8b`; Topic 0 / physics `(a)` = units/skills; Maths not in `spec.js`). Shared libraries live ONCE in `/js/` (`spec.js`, `diagrams.js`, `cells.js`, `diagq.js`, `cbs-ui.js`, `exam-traps.js`).
- Single Award: `/js/course.js` (`CBSCourse`: `SA`, `SA_TEXT`, `DA_ONLY`), set by admin in `users/{uid}.course = 'SA'`. Load right after `/js/diagq.js` on student pages; static text supports `data-course-sa="…"`.
- Spec chips link to `/specifications/<subject>.html#B2.27`. Key words: `/js/key-words.js` (`KEYWORDS['B2.11'] = [[word, meaning, 'DA'?], …]`).
- Deep links: `/quiz/practice.html` & `/breadventure/adventurer-mission.html` (`?point=|?sub=|?subs=…&n=15`), `/Flashcards/` (`?spec=|?sub=|?subs=…&t=…`), `/work/?id=…`, `/guide/?id=…`, `/admin/review.html#questions|#worksheets|#lessons|#keywords|#flashcards`.

## Firebase (`elevenstudents-76f31`, compat SDK 9.22.2)
- Config `/js/firebase-config.js`; admins `/js/admin-config.js`. Google sign-in only.
- **Firestore:** `users/{uid}` (fields `specQuiz`, `specQuizSummary`, `questing`, `progress`, `settings`, `longAnswers`, `year`, `course`, `work`), `specProgress/{uid}`, `teams/{id}`. **Every student-side write to `users/{uid}` must merge** (`{merge: true}` / `update`).
- **RTDB:** `school` (`taught`, `assign`, `review`, `guides`), `gameScores`, `specQuizBoard`, `specQuizReports`, `bland`, `gameAccess`, `gameLog`, legacy `*HighScores`. RTDB drops empty arrays/objects (`x.list || []`). On student pages use `CBSSchool.rtGet(rt, path, ms)` (SDK + REST fallback), never read whole `school`.
- School filter allowlist: `gstatic.com`, `elevenstudents-76f31.firebaseapp.com`, `accounts.google.com`, `apis.google.com`, `identitytoolkit.googleapis.com`, `securetoken.googleapis.com`, `firestore.googleapis.com`, `*.firebasedatabase.app`, `*.firebaseio.com` (incl. `wss://`), `fonts.googleapis.com`, `fonts.gstatic.com`. Don't add external domains without telling the user.

## Look & Testing
- Cream `#eeeae0`, black `#111`, Barlow / Barlow Condensed. Subject colours (`css/{subject}.css`): Physics `#d08000`, Chemistry `#c8001e`, Biology `#005e22`. Mascot `/img/mascot/`. Use custom SVG/pixel icons + `Whisper` peeks over OS emojis/text-only hub tiles; cut duplicate counts/redundant headings; show 2–4 staging showcase options before big visual redesigns. Check desktop + 390 px width on every UI edit; no hover-only UI.
- **Before every push (no CI failure emails):** run `node tools/test/audit_static.js` · `node tools/spec-quiz/check_bank.js quiz` (**problems 0**) · `python tools/test/links.py .` · verify `sitemap.xml`/`noindex`, `AGENTS.md <= 15 KB`, and **zero `4SD0`/`4BI1`/`4CH1`/`4PH1` codes in `.html`**. **Never edit `.github/workflows/` or `tools/test/{smoke,e2e_journeys}.py` without running the script locally first** against `127.0.0.1:8765`, and check the public GitHub Actions API after pushing so a red CI run is fixed immediately instead of spamming emails across later pushes.

## Repo map & `.agents/rules/` index
- `index.html` · `today/` · `specifications/` · `lessons/` · `printables/` (`worksheets/`, `booklets/`) · `Flashcards/` · `quiz/` · `breadventure/` · `interactive/*` · `work/` · `guide/` · `admin/` · `js/` · `css/` · `firebase/` · `staging-review/` · `how-to-use/` · `research/` · `ai-use/` · `Elevenstudents/` (frozen archive) · `leaderboards/` · `play/` · `tools/` · `test.html`.
- `research-and-design.md` — *(always_on)* pedagogy, Misconception→Hinge→Refutation, UI/print/game design & Staging Review scope.
- `release.md` — merging `staging` → `main` (release chat only).
- `questing.md` — Cakebread Questing engine, securing rules, Breadventure Land, script order, globals.
- `question-bank.md` — questions, generators, diagram makers, difficulty levels, quality rules.
- `flashcards.md` — Flashcards & `/js/key-words.js` (AO1 recall, permanent IDs, SM-2, Single Award).
- `lessons.md` — Class Slides (`deck.html`) vs. Revision Notes (`index.html`, `study.js`), slide style guide, `freeze.py`.
- `worksheets.md` — Worksheets, Topic Booklets & 6-Markers (codes, KS3/KS4, SA twins, print/greyscale).
- `admin-and-students.md` — Admin console, Review portal, Study Guides, set work, `To do`, auth gate, shared scripts.
- `games.md` — Topic interactives, leaderboards, game gate, `Elevenstudents/`.
- `exams-local.md` — Local-only private past-paper tool (never in repo).
