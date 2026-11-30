---
trigger: model_decision
description: Cakebread Lessons (lessons/) — Class Slides (deck.html) vs. Revision Notes (index.html, study.js), slide style guide, draft → checked lifecycle with freeze.py, templates and slide tags. Use when building or editing any lesson.
---
# Cakebread Lessons (`lessons/`)

**Owner Chat: Lessons** — owns `/lessons/` (Class Slides `deck.html`, Revision Notes `index.html`, and lesson assets). **Never duplicate `/js/diagrams.js`, `/js/cells.js`, `/js/diagq.js`, or `/js/spec.js`** — always load them from `/js/`.

## Official naming & strategy (Layer 1 — Understand)
Umbrella brand: **Cakebread Lessons** — split strictly into two named parts (**never** call lesson pages *"Study Guides"*, which is reserved by the school for printable test study guides in `/guide/`):
- **Class Slides (`draft/deck.html` / `#present`, 1600×900):** Teacher projector deck grounded in **Cognitive Load Theory** (Sweller), **Mayer's Multimedia Principles**, and **Formative Hinge Checks** (Wiliam):
  - **Dual Coding & Coherence:** Picture or diagram on every slide paired with spoken narration — never word-only slides, never individual flashcard drills or self-study widgets on slides.
  - **Segmenting & Signalling:** Stepped `data-s` reveals, bold key terms, colour-coded boxes/indents (`.ilist`) rather than walls of text.
  - **Hinge AfL:** Brief mid-lesson mini-whiteboard / whole-class checks at natural breakpoints before moving on.
  - **Spatial Contiguity:** Label directly on diagrams; share one label across comparisons.
- **Revision Notes (`draft/index.html`, `study.js` + `study.css`):** Student at-home catch-up and revision — **strict Edexcel IGCSE core content, Cognito / Seneca / Bitesize / Save My Exams style** (NOT a dump of Class Slides!):
  - **Segmenting:** One `<section class="step">` at a time + sticky progress bar (`All on one page` toggle for scanning/printing), short scannable paragraphs, crisp `.pts` bullets, and comparison `.cmp` tables.
  - **Visual discipline (Dual Coding + Coherence):** Include purposeful representational visuals (labelled SVGs, organism/process thumbnails on concept cards like MRS C GREN & 5 Kingdoms, practical apparatus, interactive `data-comp="cell"`/`particles`/`dq`). Strip only *seductive/decorative* clutter — classroom photo-gallery dumps, reading-passage worksheets, and external YouTube/Kahoot/Wordwall linkcard walls (those stay in `deck.html`). Never pair tiny text next to a huge awkward image in `.grid2`.
  - **Strict IGCSE focus & Double Award boxing:** Anything Beyond IGCSE is omitted or tucked inside a collapsed `<details class="beyond-block">`. For **whole-page** Double Award steps (`<section class="step da-only">`), `study.js` auto-injects the top `.da-step-banner` — **do NOT** add redundant inline `.da-block` intro notes or `<span class="tag-pill da">` pills inside `<h2>` on those pages. For **partial-page** Double Award content on a shared SA+DA step, wrap the **ENTIRE** DA subsection (heading, prose, diagrams, interactives) inside one `<div class="da-block"><span class="tag-pill da">Double Award only · X.Y</span>…</div>` so students see clearly where DA-only content starts and ends (never a dangling 1-sentence note above unboxed content).
  - **Worked-Example Fading:** `.worked` models paired with `<details class="your-turn">` (use `.worked-split` / `.worked-thumbs` to include a relevant photo or diagram where it helps anchor the answer).
  - **No repetition & sparse warnings:** Never add a `.key-box` that repeats a diagram or card grid directly above it; use `.mistake-box` / `.exam-tip` ONLY where there is a genuine, high-frequency exam trap not already stated above (1–2 per topic is typical).
  - **Immediate Retrieval & End-Page Order (`#check`):** `.micro-check` (1–2 MCQs with `data-why`) at the end of each step. The final `#check` step follows a strict clean order: **1. High-level Topic Summary (`.summary-box`, 3–4 bullets) → 2. Key words for this topic (`.kw-box`, auto-injected by `study.js`) → 3. Progressive reveal-as-you-go End-of-topic test (`#qs`, one question at a time + `Show all` toggle, 100% `data-why`) → 4. `.next-hub`**. `#check` is an *immediate comprehension check* only (`study.js` notes that spaced securing happens on two different days in Practice/Breadventure Land).
  - **Auto vocabulary & course:** `study.js` auto-loads `/js/key-words.js` (one consolidated **Key words for this topic** card on `#check` right before `#qs`, with Flashcards & Typing links), `/js/course.js` (auto-hides `.da-only`/`.da-block` + `'DA'` key words, DA steps & `.specbox` items for Single Award), `/js/spec-index.js` (auto-enriches `.next-hub` & links `.spec` chips to Spec Trackers), and `/js/auth-gate.js`.
  - **Handoffs (`.next-hub`):** Link to **Flashcards** (`?sub=`), **Practice Questions** (`practice.html?sub=`), **Breadventure Land** (`adventurer-mission.html?sub=`), matching **Worksheets**, and any matching **Exam Booklet** (`/printables/booklets/…`). Never build a separate flashcard/SRS engine inside a lesson.

## Format & lifecycle
- **Format:** All lessons use the split architecture (`"split": true`): `draft/index.html` (`study.css` + `study.js`, with `#present` → `deck.html#present` redirect) + `draft/deck.html` (`lesson.css` + `lesson.js` + `tags.css`, clean launcher + `#qsrc` + `#deck-src`).
- `lessons.json`: `{code, title, spec, status 'checked'|'draft', studentStatus 'checked'|'draft', split: true, draftUpdated, versions[]}`. Frozen `<subject>/<code>/v<date>/` folders: **never edit**.
- Keep `/lessons/` landing & headers minimal: code, title, spec, Open / ▶ Present, plain "Under review" chip on drafts (no extra badges, dates, or older-version dropdowns).
- **Workflow:**
  1. Edit `draft/` only; bump `data-updated` on `<body>` and `draftUpdated` in `lessons.json`. **Whenever you edit a previously `checked` half (`deck.html` or `index.html`), ALWAYS flip its `status` or `studentStatus` back to `"draft"` in `lessons.json` and rebuild `diff/data.json`** so it automatically moves back into **Needs review** on `/staging-review/`!
  2. Teacher reviews **Class Slides** (by slide number, `school/review/l/{subj|code}`) and **Revision Notes** (`school/review/l/{subj|code|student}`) independently on Staging Review / Admin → Review → Lessons. Give a numbered slide list for slide edits.
  3. When marked checked (or user-asked edit on checked): `python tools/lessons/freeze.py <subject>/<code> --date <today>` (`--roots` after adding a new lesson folder) and update `status` / `studentStatus` in `lessons.json`. Unrequested edits stay draft.
  4. Run `node tools/spec/build_index.js`, `python tools/lessons/build_diff.py` (always diffs each lesson against its latest approved `v<latest>/deck.html`, whether or not on `main`), update `VERSION_HISTORY.md` (read top ~40 lines only), push to `staging`.

## Slide style guide (check every projector slide)
1. **Picture or diagram on every slide.** No word-only slides, no recap slide at the end (auto quiz/exam slides excepted).
2. **Clear visual hierarchy:** big readable type without making every line giant (`big`); use **indents (`.ilist`) or colour-coded boxes/cards** (e.g. Bio 2c Slides 5, 13, 17) — prefer hyphens (`-`) or sub-bullets over middle-dot (`·`) lists.
3. Fewer, cleaner points; key terms in **bold**.
4. Activity slides state the task ("Your turn: …, then click to check"). Discussion slides = pictures only.
5. **High-resolution images only:** full-screen title/section photos ≥1600 px wide with a cream title box (`tslide`) clear of the main subject; content photos ≥1000 px on long edge (no blurry thumbnails).
6. Own crisp diagrams (coloured circle photo nodes, revealed boxes) over screenshots of text or blurry rasters. **Diagram labels must be classroom-readable** from the back of the room (target ≥26–32 px rendered at 1600×900, bold/high-contrast, wrapped onto 2 lines when long so wide labels never shrink the SVG).
7. Comparisons: same object drawn the same way in each panel; shared parts labelled once. Avoid boxes-within-boxes clutter — let particle containers and clean flow/cycle diagrams sit naked on the slide when a frame adds no meaning.
8. Individual organisms, not scenery; short captions; many examples → rolodex (`data-comp="rolodex"`, optional `data-sync="1"`).
9. **Question-bank diagrams first** (`data-comp="dq"`, id from `DQ.LIST` + fixed `data-seed`).
10. Mnemonics/cartoons big; acrostics vertical (Mrs C Gren).
11. Ions = balls with floating charge; dot-and-cross only where spec asks (overlapping-lens model, **no light shell fill**, nuclei nudged clear of overlap rings). Equations = colour-coded boxes on one line where possible, centred with vertically aligned reaction arrows and a large spaced arrow. Data tables colour-shaded, highest at top. Readable colours on dark slides.
12. Keep source deck's images, links (one `.linkcard` per slide), order and examples. **Never mention Separate Science.**
13. Kingdom order: animals, plants, fungi, bacteria, protoctists (then pathogens, viruses).
14. Slide tags: only `<i class="stag da|beyond"></i>` ("Double Award only" / "Beyond IGCSE") and activity badges `<i class="sico qc|wb"></i>` (Quick check / Whiteboards) as direct children of `section.ps`; no spec numbers on slides; mixed slides untagged. **Keep `<h2>` titles short enough to sit on one single line** clear of corner tags (even when both `.stag` and `.sico` are present).
15. **Exam Question Slide Standard & UNBREAKABLE Projector Readability Floor (1600×900):**
    - **Unbreakable 2-tier font-size floor (enforced by `tools/lessons/check_projector.py`):**
      - **Primary readable text** (body, stimulus, question parts, table headers & cells, mark-scheme answers & question reminders): **HARD FLOOR `≥ 32px`** (target `33–42px`).
      - **Secondary metadata only** (step numbers, `[1]` mark tags, `↓` chain connectors, `Watch out` footer, image captions): **HARD FLOOR `≥ 28px`**. Nothing readable on a Class Slide may **EVER** drop below `28px` (zero `26px` loopholes!).
    - **Split, NEVER shrink:** If a Question or Mark Scheme overflows at `≥ 32px` primary / `≥ 28px` secondary, **NEVER shrink the font size** to squeeze it in — stack wide tables full-width, split the question/mark scheme cleanly across two slides (e.g. `data-parts="a,b"` + `data-part="c"`), or remove a non-essential side photo. `check_projector.py` enforces `--min-body-px 32` and `--min-px 28` plus bottom, right, and clipped-container (`CLIP-Y`/`CLIP-X`) overflow checks by default.
    - **Visual continuity across Question → Mark Scheme slides (enforced by `exam-bank.js` & `check_projector.py`):**
      - **Keep referenced question visuals:** Any diagram, graph, or data table (`q.diagram`, `q.table`) that a question part references MUST stay visible on its Mark Scheme slide(s) (`exam-bank.js` carries them over automatically — diagrams in `.eba-ref-dg`, compact tables at `≥ 28px` in `.eba-ref-tbl` / `.eba-ref-top`, and fill-in-the-table `p.table` parts reveal answers in-place directly inside the table at `≥ 32px`). Only opt out (`data-ref="none"`) on a part that does **not** reference the diagram/table and needs full width.
      - **NEVER swap images mid-question:** A Mark Scheme slide (`data-view="answer"`) must **NEVER** introduce a new/different `data-img` photo that wasn't on its Question slide (`check_projector.py` fails automatically on image swaps). Purely illustrative `data-img` photos on text-only questions may either stay identical on the Mark Scheme slide or be omitted cleanly when space is needed (e.g. 6-mark CORMS).
    - **Full-canvas two-phase layout (never cram Q + Data + Answers onto one slide!):**
      1. **Question + Data slide (`data-view="question"`):** The question prompt(s) and diagram/graph/table take up the **entire slide** at big projector size (`32–44px` text + large crisp visual).
      2. **Mark Scheme slide(s) (`data-view="answer"`, optional `data-parts="a,b"`):** Answers take over the **entire slide** (with a brief 1-line `32px` question reminder per part so students see Q + A together). Fit **1 rich part per slide** when answers are long, or **2–3 short parts** when answers are brief — NEVER shrink text to squeeze extra parts onto one slide!
    - **Unboxed editorial hierarchy & full-bleed exam visuals (Caviglioli / Mayer Coherence):** Do **not** wrap mark-scheme points, exam diagrams (`.ebq-fig`, `.eba-ref-box`), or exam tables (`.ebq-fig-tbl`, `.eba-ref-box-tbl`, `.eba-ref-top`) in decorative outer card boxes — tables and vector diagrams sit **bare on the cream slide** (never a box within a useless box!), and `exam-bank.js` automatically tight-crops `diagrams.js` SVG `viewBox`es via `getBBox()` so diagrams fill 100% of their slot with zero wasted margin. Use open cream canvas, a clean vertical green causal spine (`1 → 2 → 3` with `↓ so…` / `↓ therefore…` connectors) for **Explain** chains, crisp hairline dividers between parts, bold marking keywords, more valid mark points than max marks where appropriate, and a clean 1-line **Watch out** footer. Never copy verbatim from the private Pearson Exam Bank (write original Edexcel-style questions).
16. **Vertical flex safety:** never stack `.ps .fig` (which has `height: 100%` in `lesson.css`) above another block inside a column slide — give top diagrams an explicit pixel height (`flex:none;height:…px`) and verify visually in headless Chrome at 1600×900 before pushing so nothing overflows or clips.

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
- **Current status (all 10 lessons split):** Both checked (`Bio 1`, `Bio 2a`, `Bio 2c`, `Chem 1g`) · Class Slides checked / Revision Notes under review (`Bio 2b`, `Bio 2d`, `Chem 1f`) · Both under review (`Bio 2f`, `Chem 1a`, `Phys 8`).
- **Staging comparer rule:** `tools/lessons/build_diff.py` ALWAYS compares each lesson's `draft/deck.html` against its **most recently approved frozen snapshot (`v<latest>/deck.html`)** regardless of whether that version is on `main` yet or whether `--base` was passed (falling back to `--base` only for brand-new lessons never frozen yet). `freeze.py` auto-clears `diff/checkpoints/<subj>-<code>.snap`; partial checkpoints are ignored unless they carry `<!-- checkpoint-after: v<latest> -->`. Rebuild `diff/data.json` before handing staging over for review.
