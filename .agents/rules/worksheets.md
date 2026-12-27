---
trigger: model_decision
description: Printable worksheets and booklets (printables/worksheets/, printables/booklets/) — codes, KS3 and KS4 sets, Single Award twins, mark schemes, A4 print and greyscale rules, the printables hub. Use when making or editing any worksheet, mark scheme or booklet.
---
# Worksheets and booklets (`printables/`)

**Owner Chat: Printables** — owns `/printables/` (`printables/index.html`, `printables/worksheets/`, `printables/booklets/`). Always load shared diagram libraries from `/js/diagrams.js` and `/js/cells.js`.

## Role in the site learning strategy & research principles
- Own **Layer 4 (written exam practice — assembling recalled facts into coherent 2–6 mark answers)**, grounded in **Faded Worked-Example Scaffolding** (Sweller; Pearson & Gallagher: worked first rows, word banks on KS3/SA, progressive ramp `recall → single-step → multi-step → unfamiliar`) and **Attempt-First Self-Explanation** (students write answers first, then mark in another colour pen using the mark scheme).
- **Three distinct Layer-4 formats (do not blur them):**
  - **Worksheets (`printables/worksheets/`, `156` science sheets + `19` maths sheets, 2–4 sides):** Single-lesson / sub-topic scaffolded classwork & homework (KS3 + KS4 + Single Award `_sa` twins), used *during* a topic right after a projector lesson (100% Double Award spec coverage across `403 / 403` points).
  - **Exam-Bridge Topic Booklets (`printables/booklets/<subject>/<slug>.html` + `…_ms.html`, `20` booklets across B/C/P, exact even 10–14 A4 pages for duplex printing):** Closed-book whole-topic exam workbooks (Part A diagnostic & `exam-traps.js` refutations → Part B core `SA+DA` multi-part exam questions → Part C `DA` extension & 6-marker, exact Double Award `round(marks × 120 / 110)` min + `+25%` timing, `END OF BOOKLET`, and full `Accept`/`Reject`/`ECF` mark schemes). Cover must carry `.cv-title` + `.cv-sub` starting with `Spec X.Y–Z.W` so `node tools/spec/build_index.js` indexes them onto Spec Trackers, Study Guides, and Revision Notes automatically. Load `/printables/booklets/assets/booklet.js` + `/js/home-link.js`; list on `printables/booklets/index.html`.
  - **6-Marker Long-Answer Apps (`116` total: Biology 28 Qs at `printables/booklets/biology-6-markers/`, Chemistry 32 Qs at `printables/booklets/chemistry-6-markers/`, Physics 56 Qs at `interactive/physics-long-answer/`):** Extended 4–6 mark exam technique with online **black-then-purple** `CBSNet` self-marking (`users/{uid}.longAnswers.<subject>` + `longAnswersSummary.<subject>`), Single Award filtering (`pts.every(...)` on `CBSCourse.SA`), 3-mode A4 printing, and `learned.html` gap banks.
- **Concrete research checklist for every worksheet + mark scheme:**
  - **Worked example + fading:** worked first row (`.ex` italic blue) on KS3/SA/drill tables; worked model or scaffolded starter before unguided KS4 explanations/calculations.
  - **Refutation:** at least one *"Spot the mistake" / "A student wrote… explain why this is wrong"* (KS4) or guided T/F-and-fix / circle-the-correction check (KS3/SA) targeting a real misconception from `/js/exam-traps.js` (`research-and-design.md` §2; original wording only).
  - **Examiner Key Words (`/js/key-words.js`):** reinforce the exact mark-earning terms for the sheet's spec points; avoid banned/vague exam phrasing (`amount of` for measurable quantities, `reliable` alone, `germs`, `enzymes are killed` outside refutation).
  - **Attempt-first self-marking (mark schemes):** `.howto` banner at the top (*mark in a different colour, add missing key words*), explicit bulleted credit points with **bolded key words** on extended answers, and **≥2 targeted `.tip` misconception notes** explaining *why* common slips lose marks.
  - **Cross-layer glue & Print/PDF tools (screen-only):** `printables/worksheets/science.html` links to Topic Booklets and 6-Marker Booklets; `/printables/worksheets/sheet-links.js` injects top-bar **Print** & **Save PDF** buttons (plus `@media print`-hidden toast) and screen-only Flashcards / Practice (`?subs=` for multi-subtopic sheets) / Revision Notes links without touching worksheet HTML fingerprints.

## Products
- **Worksheet** (KS4 and KS3 sets) and **Booklet** (whole topic, 10–14 pages). Built in teaching order
  (what each year group has been taught is stored in RTDB `school/taught` via Admin → Teaching; ask the user if unsure).
- Multiple worksheets can cover the same spec point (numbered in sequence, e.g. `3b2` + `3b3`, `1` + `1b`). No separate "Challenge" tier;
  genuinely hard sheets carry a **`★ Harder`** marker on the sheet header and `science.html` (greyscale-safe, matching the question bank's `★`).
- Home page `printables/worksheets/science.html` (3 columns, KS4 and KS3 lists, defaults to the signed-in student's year; `#ks3` / `#ks4` wins;
  course-aware: Single Award students see their versions; admins see everything with a "view as" switch). Unified hub: `printables/index.html`. Old sheets: `printables/worksheets/archive.html`.
- Files: `printables/worksheets/<subject>/ks4|ks3/<code>_<name>.html` + `…_ms.html` flowing mark scheme; `_sa` (Single Award) twins alongside in `ks4/`.
  The home page (`printables/worksheets/science.html`) is edited directly in HTML — note `"hand-edited HTML"` in the commit message and run `node tools/spec/build_index.js` whenever sheets, booklets, or 6-markers change.

## Codes (user, 20 Nov 2026) — no hyphens
- The code names every spec sub-topic the sheet covers: `3d` = topic 3(d); two sub-topics → both letters (`2ab`, `4cd`, `8bc`);
  a whole-topic sheet is just the number (biology `1`); reviews are just the topic number (not "1R"). Sheets sharing letters are numbered
  (`1e1`–`1e5`, `3a1`/`3a2`). Physics sub-topic (a) = units, ignored. `0` = skills. **Codes clash across subjects: ask which subject.**

## Rules
- **KS3: exactly 2 sides**, fundamentals. **KS4: covers everything**, 2 or 4 sides. Every topic ends with a review sheet. Hard skills are met
  twice (e.g. moles again after topic 2).
- **Greyscale (user, 22 Nov):** everything must read when printed in black and white — atoms carry symbols, ions + / −, chromatogram spots a
  letter + key, second graph line dashed, lines labelled. **No overlapping atoms** ("too messy").
- Fixed A4 pages with `css/print-sheet.css`; header `{code} · {title}`, `IGCSE Edexcel {Subject} · KS4|KS3`; spec line `.ps-spec` starting
  with the point numbers (read by `tools/spec/build_index.js`). Titles fit on one line. `<meta name="viewport" content="width=820">`.
- Fill pages properly: growing ruled lines, bigger diagrams/tables. Big open writing boxes read as too open — break them up.
- Order: recall → single-step → multi-step → unfamiliar; units; mark schemes step by step with a tip (answers green; biology blue).
  KS3: word banks, tick tables, match-ups, worked first rows. The user likes drawing and particle/electron understanding, fewer long answers.
- `/js/home-link.js` on every sheet and mark scheme.
- The teacher's own worksheets can be reused as ideas, rebuilt in our own words and numbers. **Never copy publisher or past-paper text or diagrams.**
- Limiting reactants and the Avogadro constant are not in the Double Award spec.
- KS3 leaves out: physics 1.10, 3.18, 3.19, 3.22, 4.14 calc, 5.7, 5.19, 5.21, 5.22, 7.7, 7.8, 8.6, standard form; chemistry 1.17, 1e2–1e5,
  electron part of 2.20, 2.35–2.36, 3.3–3.4, 4.5; biology SA:V calcs (2.16), symbol equations (2.19, 2.37), 2.89, 3.9, 3.30, 5.8, 5.12–5.14.
- Code-drawn diagrams can come from `/js/diagrams.js` and `/js/cells.js`.

## Single Award (KS4 only)
- No tags scattered through a sheet. **One Double-Award-only section → move it to the end** with `<span class="da">Double Award only</span>`.
  Otherwise make a Single Award twin `{code}_{name}_sa.html` (+ `_sa_ms.html`), 2 sides, one tag at the top of each version.
- Single Award sheets are friendlier: no challenge sections, no open explain boxes — gap fills with word banks, circle-the-word, tables,
  tick boxes, matching, diagrams to read, room for calculations.
- Sheets with no Single Award content are hidden from Single Award students (`data-c="skip"` on `science.html`).

## Under review
- Every new or changed sheet shows an **"Under review"** chip until the user approves it, and stays noindex/out of the sitemap while under review.
  He reviews in Admin → Review → Worksheets (fingerprint of visible text + images + mark scheme).
- When he approves a sheet (or asks for an edit to a checked one): `node tools/review/keep.js w <path under printables/worksheets/> --why "…"`,
  commit `admin/review-approved.json`, and remove that sheet's "Under review" chip. Your own changes are not kept.
- **Staging Worksheet Comparer (`/printables/worksheets/diff/`):** whenever you add or edit any worksheet or mark scheme, run `py tools/worksheets/build_diff.py --base <commit-before-prompt> --label "before last prompt"` and commit `printables/worksheets/diff/data.json` + `printables/worksheets/diff/base-assets/`.
- Changelog line under `## [Unreleased]` → Added / Changed.

## Visual & Icon Design Principles (Monoline SVG System)
Applies to all worksheets, booklets, covers, hub banners, and shared icons (`img/icons/`, `printables/booklets/assets/covers/`):
- **Strictly within Edexcel IGCSE Double Award (`4SD0`):** every scientific motif must depict real, accurate Double Award science. Never use A-level motifs (e.g. aromatic benzene rings), Separate-only structures (e.g. DNA double-helix base-pair ladders — use plant cell `B2.2`, leaf `B2.18`, or 2×2 Punnett square `B3.22`), pop-culture clichés (tilted Rutherford oval orbits — use concentric circular shells `C1.15/P7.2`, prism refraction `P3.17`, transverse waves `P3.2`, or star + planet/comet orbits `P8.5`), or mismatched electron counts.
- **Mayer's Coherence Principle (no seductive details):** graphics must signal structure or teach, never clutter. Keep printable worksheets quiet — one compact `7.5 mm` subject emblem in the header and a monochrome warning triangle on mark-scheme tips, with zero decorative watermarks behind questions.
- **Consistent monoline SVG grids:** use pure rounded monoline line art (`fill="none"`, `stroke-linecap="round"`, `stroke-linejoin="round"`, zero gradients, zero OS emojis). Stick to two pixel-snapped grids: `24×24` (`2px` stroke, `2px` padding) for UI/cue icons, and `32×32` (`2.2px` stroke, `3px` padding) for subject emblems, optically balanced so circles/triangles match square visual weight.
- **Greyscale & photocopy-first print rules:** every printable emblem and cover must have a dedicated `-bw.svg` greyscale counterpart (`#111` / `#1a1a1a` ink on white or light `#f3f3f3` paper via `@media print` — never dark toner blocks). Keep physical printed stroke widths `≥ 0.35 mm` (`2.2px` on `32×32` at `7.5 mm` = `0.52 mm`) so lines never drop out on school photocopiers.
- **Accessibility:** always pair UI icons with visible text labels (`alt=""` on decorative pairings), rely on shape + negative space rather than colour alone, and keep `≥ 3:1` graphical contrast on screen (`≥ 7:1` for text headers).
