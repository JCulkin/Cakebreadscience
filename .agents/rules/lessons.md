---
trigger: model_decision
description: Cakebread Lessons (lessons/) — Class Slides (deck.html) vs. Revision Notes (index.html, study.js), slide style guide, draft → checked lifecycle with freeze.py, templates and slide tags. Use when building or editing any lesson.
---
# Cakebread Lessons (`lessons/`)

**Owner Chat: Lessons** — owns `/lessons/` (Class Slides `deck.html`, Revision Notes `index.html`, and lesson assets). **Never duplicate `/js/diagrams.js`, `/js/cells.js`, `/js/diagq.js`, or `/js/spec.js`** — always load them from `/js/`.

## Pre-flight check before building or expanding any topic
Always inspect these 5 shared sources before drafting a lesson so every layer stays aligned without duplication:
1. **`/js/spec.js` + `/js/course.js`:** verbatim Double Award spec points + exact Single Award exclusions (`CBSCourse.SA` / `SA_TEXT`).
2. **`/js/exam-traps.js`:** shared per-subtopic misconceptions & mark-scheme traps (`EXAM_TRAPS`) + BEST / Taber / IOP Spark (`research-and-design.md` §2; original wording only).
3. **`/interactive/catalog.json`:** existing `standalone` interactives (`status: "live"`/`"staging"`, never link `"retire-candidate"`) and `lessonWidgets` (`data-comp` in `bio.js`/`chem.js` — owned by Interactives chat).
4. **`/lessons/assets/exam-bank/manifest.json`:** synthetic multi-part exam questions (`data-comp="examq"`, owned by Exam Qs chat — request new `<Topic>.json` slices from Exam Qs rather than duplicating inline exam HTML).
5. **`/js/key-words.js`:** auto-injected on `#check` by `study.js` (owned by Flashcards chat — never hardcode a manual vocab table in Notes; flag missing spec terms for Flashcards).

## Official naming & strategy (Layer 1 — Understand)
Umbrella brand: **Lessons** — split strictly into two named parts (**never** call lesson pages *"Study Guides"*, which is `/guide/`):
- **Class Slides (`draft/deck.html` / `#present`, 1600×900):** Teacher projector deck (Sweller / Mayer / Wiliam):
  - **Dual Coding & Coherence:** Picture or diagram on every slide paired with spoken narration — never word-only slides, flashcard drills, or self-study clutter.
  - **Admin-only Teacher Notes (`<aside class="t-note">…</aside>`):** Optional speaker/pedagogy briefings inside `<section class="ps">`. `lesson.js` detaches `.t-note` from the live slide DOM so students/projector never see them; signed-in admins view them via the launcher's **🔒 Teacher notes** card or `N` drawer in presenter mode.
  - **Segmenting & Signalling:** Stepped `data-s` reveals, bold key terms, colour-coded boxes/indents (`.ilist`) rather than walls of text.
  - **Misconception-first Hinge AfL (`research-and-design.md` §2):** Mid-lesson mini-whiteboard **2×2 Outcome × Mechanism hinge slides** built around `/js/exam-traps.js` so every wrong vote identifies *which* misconception is in the room.
  - **Spatial Contiguity & Live Labs:** Label directly on diagrams; share one label across comparisons. Use `data-comp="..."` (`bio.js`/`chem.js`), `data-comp="dq"` (`diagq.js`), or `data-comp="lab-embed"` (`lesson.js`, embeds an approved standalone `/interactive/<slug>/` lab with zero page chrome).
- **Revision Notes (`draft/index.html`, `study.js` + `study.css`):** Student catch-up & revision — **strict Edexcel IGCSE core content, Cognito / Seneca / Bitesize / Save My Exams style** (NOT a slide dump):
  - **Segmenting:** One `<section class="step">` at a time + sticky progress bar (`All on one page` toggle), short scannable paragraphs, `.pts` bullets, and `.cmp` tables.
  - **Visual discipline:** Purposeful representational visuals (labelled SVGs, organism/process thumbnails, apparatus, `data-comp` widgets). Strip classroom photo-gallery dumps, reading-passage worksheets, and YouTube/Kahoot/Wordwall linkcard walls (keep those in `deck.html`). Never pair tiny text next to a huge awkward image in `.grid2`.
  - **Strict IGCSE focus & Double Award boxing:** Anything Beyond IGCSE is omitted or inside `<details class="beyond-block">`. On **whole-page** DA steps (`<section class="step da-only">`), `study.js` auto-injects `.da-step-banner` — **do NOT** add redundant inline `.da-block` notes or `<h2>` pills. On **partial-page** DA subsections, wrap the **entire** DA block (heading, prose, diagrams, widgets) inside one `<div class="da-block"><span class="tag-pill da">Double Award only · X.Y</span>…</div>`.
  - **Worked-Example Fading:** `.worked` models paired with `<details class="your-turn">` (`.worked-split` / `.worked-thumbs` when a visual anchors the answer).
  - **No repetition & targeted refutation:** Never add a `.key-box` repeating a diagram/grid directly above; keep `.mistake-box` / `.exam-tip` to 1–2 genuine traps per topic aligned with `/js/exam-traps.js`.
  - **Immediate Retrieval & `#check` Order:** `.micro-check` (1–2 MCQs with `data-why`) per step. Final `#check` step order: **1. `.summary-box` (3–4 bullets) → 2. `.kw-box` (auto-injected from `/js/key-words.js`) → 3. `#qs` progressive End-of-topic test (`Show all` toggle, 100% `data-why`) → 4. `.next-hub`**. (`#check` is immediate comprehension only; spaced securing happens in Practice/Questing.)
  - **Auto-wired scripts (`study.js`):** Auto-loads `/js/key-words.js`, `/js/course.js`, `/js/spec-index.js` (links `.spec` chips + enriches `.next-hub` with live interactives), `/js/notes-read.js` (completion-only read tick, zero XP/securing), `/js/tour.js`, and `/js/auth-gate.js`.
  - **Handoffs (`.next-hub`):** Link Flashcards (`?sub=`), Practice (`practice.html?sub=`), Breadventure Land (`adventurer-mission.html?sub=`), matching Worksheets, and any matching Topic Booklet (`/printables/booklets/…`). Never build a separate SRS inside a lesson.

## Format & lifecycle
- **Format:** Split architecture (`"split": true`): `draft/index.html` (`study.css` + `study.js`, `#present` → `deck.html#present` redirect) + `draft/deck.html` (`lesson.css` + `lesson.js` + `tags.css`, launcher + `#qsrc` + `#deck-src`).
- `lessons.json`: `{code, title, spec, status 'checked'|'draft', studentStatus 'checked'|'draft', split: true, draftUpdated, versions[]}`. Frozen `<subject>/<code>/v<date>/` folders: **never edit**.
- Keep `/lessons/` landing & headers minimal: code, title, spec, Open / ▶ Present, plain "Under review" chip on drafts.
- **Workflow:**
  1. Edit `draft/` only; bump `data-updated` on `<body>` and `draftUpdated` in `lessons.json`. **Whenever you edit a previously `checked` half (`deck.html` or `index.html`), ALWAYS flip its `status` or `studentStatus` back to `"draft"` in `lessons.json` and rebuild `diff/data.json`!**
  2. Teacher reviews **Class Slides** (`school/review/l/{subj|code}`) and **Revision Notes** (`school/review/l/{subj|code|student}`) independently on Staging Review / Admin → Review → Lessons. Give a numbered slide list for slide edits.
  3. **Partial-approval checkpoint rule (never re-show approved slides!):** When the teacher approves a deck except for specific slide(s), **BEFORE editing**, save pre-edit `draft/deck.html` to `lessons/diff/checkpoints/<subject>-<code>.snap` prefixed with `<!-- checkpoint-after: v<latest> -->` (when a frozen version exists). Edit only the flagged slide(s) (touch `data-rev="…"` on the `<section>` if the fix is in shared CSS/JS). Delete `.snap` once frozen (`freeze.py` also auto-deletes it).
  4. When marked checked (or user-asked edit on checked): `python tools/lessons/freeze.py <subject>/<code> [--deck-only|--notes-only] --date <today>` (`--roots` rewrites all root redirects; `build_index.js` also auto-creates missing `lessons/<subj>/<code>/index.html` redirects for new drafts). Unrequested edits stay draft.
  5. Run `node tools/spec/build_index.js` (rebuilds `js/spec-index.js`, `admin/worksheets.json`, and `js/lesson-slides.js`), `python tools/lessons/build_diff.py` (diffs against latest approved `v<latest>/deck.html` or valid `.snap`, tracking both `chem.js` & `bio.js` widget changes), update `VERSION_HISTORY.md` (top ~40 lines only), and push to `staging`.

## Slide style guide (check every projector slide)
1. **Picture or diagram on every slide.** No word-only slides, no end recap slide (auto quiz/exam slides excepted).
2. **Clear visual hierarchy:** big readable type without making every line `big`; use **indents (`.ilist`) or colour-coded boxes/cards** — prefer hyphens (`-`) or sub-bullets over middle-dot (`·`) lists.
3. Fewer, cleaner points; key terms in **bold**.
4. Activity slides state the task ("Your turn: …, then click to check"). Discussion slides = pictures only.
5. **High-resolution images only:** title/section photos ≥1600 px wide with cream title box (`tslide`) clear of subject; content photos ≥1000 px on long edge.
6. Own crisp diagrams over text screenshots or blurry rasters. **Diagram labels classroom-readable** (target ≥26–32 px rendered at 1600×900, bold/high-contrast, wrapped onto 2 lines when long so wide labels never shrink the SVG).
7. Comparisons: same object drawn identically in each panel; shared parts labelled once. Avoid boxes-within-boxes clutter — let particle containers and flow/cycle diagrams sit bare on the slide when a frame adds no meaning.
8. Individual organisms, not scenery; short captions; many examples → rolodex (`data-comp="rolodex"`, optional `data-sync="1"`).
9. **Question-bank diagrams first** (`data-comp="dq"`, id from `DQ.LIST` + fixed `data-seed`).
10. Mnemonics/cartoons big; acrostics vertical (Mrs C Gren).
11. Ions = balls with floating charge; dot-and-cross only where spec asks (overlapping-lens model, **no light shell fill**, nuclei clear of overlap rings). Equations = colour-coded boxes on one line where possible, centred with aligned reaction arrows. Data tables colour-shaded, highest at top. Readable colours on dark slides.
12. Keep source deck's images, links (one `.linkcard` per slide), order and examples. **Never mention Separate Science.**
13. Kingdom order: animals, plants, fungi, bacteria, protoctists (then pathogens, viruses).
14. Slide tags: only `<i class="stag da|beyond"></i>` and `<i class="sico qc|wb"></i>` as direct children of `section.ps`; no spec numbers on slides; mixed slides untagged. **Keep `<h2>` titles on one single line** clear of corner tags.
15. **Exam Question Slide Standard & UNBREAKABLE Projector Readability Floor (`tools/lessons/check_projector.py`, 1600×900):**
    - **2-tier font floor:** Primary readable text (body, stimulus, question parts, table cells, mark-scheme answers & reminders) **`≥ 32px`** (target `33–42px`); secondary metadata only (step numbers, `[1]` tags, `↓` connectors, `Watch out`, captions) **`≥ 28px`**. Nothing readable `< 28px`.
    - **Split, NEVER shrink:** If content overflows (`check_projector.py` checks `--min-body-px 32`, `--min-px 28`, bottom/right/clipped `CLIP-Y`/`CLIP-X`), stack wide tables full-width, split across slides (`data-parts="a,b"` + `data-part="c"`), or drop non-essential side photos — never shrink fonts.
    - **Visual continuity (`exam-bank.js`):** Referenced `q.diagram` / `q.table` carry over automatically onto Mark Scheme slides (`.eba-ref-dg` / `.eba-ref-tbl`, or in-place `p.table` reveal at `≥ 32px`; opt out via `data-ref="none"` only when unreferenced). **Never swap `data-img` photos** between Question and Mark Scheme slides.
    - **Two-phase full-canvas layout:** 1) `data-view="question"` (prompt + visual fill slide) → 2) `data-view="answer"` (answers + 1-line `32px` reminder per part; 1 rich part or 2–3 short parts per slide).
    - **Unboxed editorial hierarchy:** Keep mark points, exam diagrams, and tables bare on the cream canvas (`exam-bank.js` auto-crops `diagrams.js` SVG `viewBox`es via `getBBox()`). Use vertical green causal spine (`1 → 2 → 3` with `↓ so…` connectors) for **Explain** chains, bold marking keywords, and 1-line **Watch out** footer. Strictly original Edexcel-style items (zero Pearson past-paper content).
16. **Vertical flex safety:** never stack `.ps .fig` (`height: 100%`) above another block in a column slide — give top diagrams an explicit pixel height (`flex:none;height:…px`) and verify at 1600×900 in headless Chrome before pushing.

## Revision Notes template (`draft/index.html`)
- `<head>`: `#present` → `deck.html#present` redirect + `/lessons/assets/study.css`.
- `<body class="subj-biology|subj-chemistry|subj-physics" data-status="draft" data-updated="…" data-topic="subject/code">`; `.shead` (`.crumb` Home + All lessons + optional status chip, `.kick`, `h1`). Do **not** load `home-link.js`.
- `<main class="wrap">`: `<details class="specbox">` (verbatim spec points), then `<section class="step" id data-toc="Short label">` chunks with `<h2>Title <span class="spec">1.44</span></h2>`.
- Callouts: `.key-box`, `.exam-tip`, `.mistake-box`, `.worked` (+ `<details class="your-turn">`), `.da-only`/`.da-block`, `.beyond-only`/`.beyond-block`.
- End every content step with `.micro-check` (`.mq` with `data-a` & `data-why`, `.flip-q`, and/or `[data-comp="dq"]`).
- Final step `<section class="step" id="check" data-toc="End-of-topic test">`: `#qs` (built from hidden `#qsrc`), optional `[data-comp="dq"]`, and `.next-hub` (Flashcards + Practice + Questing + Worksheets + matching Topic Booklet).
- Scripts last: `/js/cells.js` (if needed), `/js/diagrams.js` + `/js/diagq.js`, `/lessons/assets/{bio,chem}.js`, then `study.js`.

## Class Slides template (`draft/deck.html`)
- `<body class="subj-…" data-status="draft" data-updated="…" data-deck-ui="v2">`; `.lhead` + launcher card (`.pbtn,#hdrPresent{display:none!important}`). `lesson.js` adds the home link and loads `/js/auth-gate.js` — don't load `home-link.js`.
- Slides in `#deck-src`: `<section class="ps">…</section>`; `data-s`, `data-hide-from`, `data-hide-until`, `data-auto="quiz"|"exam"`. Unique inline SVG IDs per copy. **Check every `<section>` is closed.**
- Scripts last: `/js/cells.js` (if needed), `/js/diagrams.js` + `/js/diagq.js`, `/lessons/assets/{bio,chem}.js`, then `lesson.js`. Note hand-edited HTML in commits/changelog.

## Sources & status
- Source decks: teacher's Google Drive (`2. Science\<Subject>\…`). Never publish from `# Resources/`, no watermarked/past-paper images, keep CC credits, GIFs → MP4.
- **Live status:** Always read `lessons/lessons.json` (`status` = Class Slides, `studentStatus` = Revision Notes) — never hardcode lesson statuses in rules.
- **Future cross-linking backlog:** When building future Biology lessons (`2e` Nutrition, `2g` Gas exchange, `2h` Transport, `2i` Excretion, `2j` Coordination & response, `3a` Reproduction), link to them from the organ-system cards on **Biology 2a Revision Notes Step 3 (`#systems`)** (also noted in an HTML comment there).
- **Staging comparer rule:** `tools/lessons/build_diff.py` ALWAYS compares each lesson's `draft/deck.html` against its **most recently approved frozen snapshot (`v<latest>/deck.html`)** regardless of whether that version is on `main` yet or whether `--base` was passed (falling back to `--base` only for brand-new lessons never frozen yet). `freeze.py` auto-clears `diff/checkpoints/<subj>-<code>.snap` and prunes superseded older `v<date>/` folders (keeping only the latest frozen snapshot; Git keeps full history). Rebuild `diff/data.json` before handing staging over for review.
