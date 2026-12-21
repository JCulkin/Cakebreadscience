---
trigger: model_decision
description: Single source of truth for Cakebread Lessons (lessons/) — teacher taste & visual design rules, Class Slides (deck.html) vs. Revision Notes (index.html), Physics blueprints, Beyond-IGCSE rule, and Staging Review / freeze.py lifecycle.
---
# Cakebread Lessons (`lessons/`) — Single Source of Truth

**Owner Chat: Lessons** — owns `/lessons/` (Class Slides `deck.html`, Revision Notes `index.html`, `lessons.json`, `lessons/diff/`, `lessons/assets/lesson.{css,js}`). **Never duplicate `/js/diagrams.js`, `/js/cells.js`, `/js/diagq.js`, or `/js/spec.js`** — always load them from `/js/`.

General site pedagogy lives in `research-and-design.md` (don't repeat it here); **every teacher lesson-design preference lives ONCE below.**

---

## 1. Pre-Flight & Workflow (Carbon vs Neon)
- **Model split:** Use **Carbon** for bulk first-draft builds (`deck.html` + `index.html` from raw `.pptx` + spec), bespoke SVGs, 2×2 hinges, and 3-slide Physics spines; use **Neon** for fast iterative tweaks during Staging Review and `freeze.py` runs.
- **Inspect 5 shared sources before drafting any topic:**
  1. **Spec CLI pre-flight (MANDATORY):** Run `python tools/lessons/verify_lesson.py --spec <subj>/<code>` to read verbatim Double Award (`js/spec.js`) and Single Award (`CBSCourse.SA` / `SA_TEXT`) points. Points omitted from `js/spec.js` (e.g. `P3.24–3.29`, `C2.33`, `C2.40–2.41`, `C3.5–3.7`, `C3.19–3.22`) are **Beyond IGCSE** (`<i class="stag beyond">` / `<details class="beyond-block">`), NEVER `DA-only`.
  2. **`/js/exam-traps.js`:** shared misconceptions (`EXAM_TRAPS`) + BEST / Taber / IOP Spark (original wording only).
  3. **`/interactive/catalog.json`:** `live`/`staging` standalone interactives (never `"retire-candidate"`) and `lessonWidgets` (`bio.js`/`chem.js`/`phys.js` — owned by Interactives chat). Wire every primary `live` standalone interactive into **both** `deck.html` (`lab-embed`) and `index.html` (`.linkcard` + `.next-links`).
  4. **`/lessons/assets/exam-bank/manifest.json`:** synthetic multi-part exam questions (`data-comp="examq"`, owned by Exam Qs chat — replace pasted past-paper screenshots with these; repeat `data-img="..."` across paired question/answer slides).
  5. **`/js/key-words.js`:** auto-injected on `#check` by `study.js` (never hardcode manual vocab tables in Notes).

---

## 2. Teacher Taste — Class Slides (`draft/deck.html`, 1600×900)
Umbrella brand is **Lessons** (split into **Class Slides** and **Revision Notes** — never call them *"Study Guides"*).

### Content, Scope & Exam Precision
- **Keep full `.pptx` narrative & extensions:** Preserve curiosity hooks, examples, and enrichment from the teacher's `.pptx`. Never delete extension topics — strip any `"Separate science"` wording (never mention Separate Science anywhere) and tag them `<i class="stag beyond"></i>` (*Beyond IGCSE*). In Chemistry & Physics **states of matter** lessons (`chemistry/1a`, future `physics/5a–5b`), always include a `<i class="stag beyond"></i>` slide on weird everyday states (foam, gel, oobleck, plasma).
- **One clear idea per slide (anti-bloat & anti-over-compression):** Target **24–38 words/slide** (≤ 65 max) and **≥ 55% visual slides** (photos, standard molecules, clean SVGs, interactive widgets, `lab-embed`, or `examq` diagrams) — NEVER crush a 30–80 slide `.pptx` into a text-heavy 8–15 slide outline! Include `data-comp="tf"` rapid-fire checks, 1–3 2×2 hinges, every matching live `lab-embed`, and every matching `data-comp="examq"` from `exam-bank/manifest.json`. Omit redundant subtitles (`.pt-h`) whenever `<h2>` already names the topic, write words (`alpha`/`beta`/`gamma`) instead of raw Greek symbols inside uppercase `<h2>`s, and wrap `.trap-box` prose in a single `<div>` so inline tags never stack vertically. Preview multi-method sections lightly and save comparison tables for summary.
- **Zero spec codes & zero worksheet links on slides:** Never put Edexcel spec numbers (`(2.21)`, `2.42`) or section codes (`3c.4`) on projected slides (launcher/Notes metadata only). Never add printable worksheet link slides (`/printables/worksheets/...`) to `deck.html` — worksheets live on Revision Notes `#check` and Printables only (interactive game cards like `Elements 1–20` are fine).
- **Exact Edexcel IGCSE trigger wording:** Teach exact mark-scheme phrases naturally — e.g. `more soluble (in the solvent / water)` for chromatography $R_f$, `(hydrated) iron(III) oxide` (always include `(III)`), `cold water` / `dilute acid` where scientifically needed, `intermolecular forces` for simple molecular boiling points, and accept both ratio and decimal number for SA:V.
- **Conceptual "why & pattern" before rote:** Anchor in familiar phenomena → expose Periodic Table / physical scaling buckets (e.g. Reactivity Series groups + Olympic medals, Group 7 cutouts) → finish with a locked mnemonic.
- **Admin-only Teacher Notes (`<aside class="t-note">`):** Put extra teacher scripts, analogy limits, and prep inside `<aside class="t-note">` (auto-renders as bottom-left amber pill `📝 Teacher note · press N` for admins only — never add visible teacher-only buttons on slides).
- **2×2 Hinge Checks (`.opts.hinge`):** Include 1–3 `<i class="sico qc">` 4-option mid-lesson hinges crossing `[Outcome × Mechanism]`. Pair with a left-hand concrete visual (`flex: 0.56–0.78`) when helpful; stack `.opts.hinge` single-column (`grid-template-columns: 1fr; font-size: 32px`) whenever options are multi-part or `> 45` chars so they never clash. Reserve `<i class="sico wb">` strictly for mini-whiteboard drawing or multi-step working.

### Visual Craft, Layout & Equations
- **De-box relentlessly (ZERO boxes around photos):** Never wrap `<img>` photos in `<div class="fig">`, `.card`, or white/grey padded borders — photos sit bare with clean rounded corners and subtle shadow (threshold near-white AI cutouts to pure `#ffffff` + `mix-blend-mode:multiply`). Full-bleed edge-to-edge (`padding:0`, no `<h2>`, no box) for discussion photo collages. Single visuals, cells, vessels, `.bare-lattice`, `.pt-item`, `.ilist` hyphen lists (never middle-dot `·`), `.mnem`, `.ep-pair`/`.calc-steps` (never 4-box FIFA), and mark schemes sit bare on cream. Earn boxes **only** for multi-specimen galleries, `.eq-card` (`.learn` green / `.given` blue, inline units, stacked fractions, zero prose), `.cmp` tables, `.opt` choices, and partial `.da-block`s.
- **Real / high-craft imagery & standard molecules:** Prefer real CC0/Wikimedia photos/micrographs or crisp text-free AI photographs — never crude hand-coded SVG doodles. Crop baked-in titles/URLs off external images. Use **tight, zoomed-in close-ups** for small thumbnails so substances are instantly recognisable. Reuse `/lessons/assets/molecules/svg/*.svg`, `/lessons/assets/molecules/pdb/*.webp`, and `/js/diagrams.js`; keep one consistent standard molecule drawing style across a lesson (bonds drawn behind atoms, never overlapping atoms or clipping; hexagons for sugars and recognisable `H₂O` molecules in bio transport). Scatter particles/chloroplasts organically and randomly (never rigid grids or dice-5 patterns).
- **Consistent palette, orientation & visual rhythm:** Keep category colours consistent across sequential slides (e.g. same colour for `halogen` on every row; matching nutrient colours across `2e2`), colour colour-words appropriately (`pale green`, `red-brown`, `purple vapour`), keep split-slide left/right orientation consistent across a series (don't randomly flip one element), keep label contrast crisp with uniform leader lines, and use side keys + `data-s` stepped reveals. Check vertical balance (never squashed at top with dead space below) and zero clipping.
- **Front-and-centre pill-swap equations (Chemistry standard):** For general word equations (`2b` S13, `1a` S35, `2e` S11, `2f` S7/S10/S12), use **BIG, dead-centred colour-coded pills** that swap stock words directly into real examples via **one subtle faded dashed `↻ Example` button** parked at the far-right margin, **one clean formula line underneath**, and unboxed close-up thumbnails **only** above visually recognisable specific substances (no image on generic `halogen` or colourless gases; fixed-height thumbnail slot so pills never jump vertically).
- **Widgets & full-screen interactives:** Give widgets full canvas + `≥ 28px` buttons and strip wordy sidebars/footers. Every animated Physics/Science loop needs **Pause / Step** (`L.physLoop`). Don't auto-run reactions when switching dropdowns/tabs — use an explicit `React` button. Full-screen `data-comp="lab-embed"` slides fill `1600×900` edge-to-edge (`.ps:has([data-comp="lab-embed"])`) with visible floating **`‹ Prev | Next slide →`** pills (`lesson.{css,js}`) so teachers never get trapped. Delete superseded static art/widgets.

### Projector Floor & Geometry (UNBREAKABLE)
- **2-tier typography floor:** Primary body/stimulus/question/table/mark-scheme/card-Q&A text **`≥ 32px`** (never shrink to `28px` on spacious cards); secondary metadata (`[1]`, step numbers, `↓`, captions, `.tip-line`) **`≥ 28px`**; SVG labels target `≥ 26–32px` rendered; single-line `<h2>` clear of `<i class="stag>` / `<i class="sico">`. **Split, NEVER shrink.**
- **SVG centring & dark-art hygiene:** Tighten `<svg viewBox>` symmetrically (`check_projector.py` flags `OFF-CENTRE-SVG` if `|leftGap - rightGap| > 15%`). Never add `data-nomatch` to `.darkbg` slides unless setting an explicit dark `style="background:..."`. Give full-art slides generous padding (`24px 36px 36px`). High-res `.webp` only (`≥ 1600px` `tslide`, `≥ 1000px` content; GIFs → looping `.mp4` + `.webp` poster).
- **Scientific precision:** Match `/js/diagrams.js` & `/js/cells.js` rules (constant particle size/colour, bottom-settled touching liquids, bare covalent shells clear of nuclei, `e⁻ → +` vs conventional `I: + → −`, standardized `--vec-*` arrow colours, and **`g = 10 N/kg`** on Edexcel IGCSE Physics). Always parse slides with `<section class="ps\b` (never `class="ps"`).

---

## 3. Physics 3-Slide Equation & Practical Blueprints (`P1–P8`)
- **Equations (algebraic rearranging only — zero formula triangles):**
  1. **Slide 1:** Physical meaning + proportional intuition + `.eq-card` (`.learn`/`.given`) + `.eq-vars` unit-conversion trap strip.
  2. **Slide 2:** `<i class="sico wb">` `.ep-pair` (*Worked model* | 2–3 minimally varied problems with `.ep-chg` highlighting the single changed feature).
  3. **Slide 3:** `<i class="sico wb">` `.calc-drill` (*1. Direct SI → 2. Unit trap → 3. Rearrange / 2-step*). Mirror `.eq-card` + `.calc-steps` + `.worked`/`.your-turn` in Notes.
- **Practicals (`.prac-vars`):** Apparatus SVG/photo + Independent / Dependent / Control variables + Precision / Zero-error / Parallax guard + Graph gradient/area meaning.

---

## 4. Revision Notes (`draft/index.html`, `study.js` + `study.css`)
Student catch-up & revision — **Cognito / Save My Exams / Bitesize style** (never a slide dump):
- **First-screen anchoring:** `4–8` single-model `.step` sections (never multiple `<h2>`s in one step). Open every `.step` with `<h2>` + 1 orienting sentence → immediate visual, `.eq-card`, or widget (never `p → .key-box`). Never squeeze wide SVGs (`viewBox > 2.2:1`) into `.grid3`. Paint centre SVG badges LAST; use plain GCSE words (`NOT THE SAME!`) over `≠`.
- **Visual variety & cross-linking:** Never share `> 2` identical `img/*.webp` photos across neighbouring sub-topics or repeat a photo twice on one Notes page. Maintain the **`…1` (Plants) / `…2` (Humans)** split on multi-organism Biology topics (`2e1/2e2`, `2h1/2h2`, `2j1/2j2`, `3a1/3a2`) and link new Biology topics from `biology/2a` Notes `#systems`. Test connector arrows at `1200px` and `390px` (`.ion-branch-desk` + `.ion-branch-mob`).
- **Double / Single Award (`hide-da`):** Whole-page DA steps (`<section class="step da-only">`) get auto-injected `.da-step-banner` (no redundant `.da-block`). Partial-page DA sections wrap inside one `<div class="da-block"><span class="tag-pill da">Double Award only · X.Y</span>…</div>`. Tag DA `.mq` `.da-only` and DA `#qsrc .q` `data-da="1"`.
- **Worked-example fading & `#check` order:** Pair every `.worked` with `<details class="your-turn">`; cap `.mistake-box`/`.exam-tip` at 1–2 real traps; never repeat a diagram in an adjacent `.key-box`. Locked `#check` order: **1. `.summary-box` (3–4 bullets) → 2. `.kw-box` (auto-injected) → 3. `<h3 class="test-head">End-of-topic test</h3>` + `#qs` (100% `data-why`) + `[data-comp="examq"]` + optional `[data-comp="dq"]` → 4. `.next-hub`**.

---

## 5. Templates, Staging Review & Freeze Lifecycle (UNBREAKABLE)
- **Shared template rules:** Both `draft/deck.html` and `draft/index.html` set `data-topic="<subject>/<code>"` on `<body>` and link `/lessons/assets/exam-bank.css`. Do not load `home-link.js` or duplicate `.launcher` CSS / `#launchPresent` scripts (`lesson.css`/`lesson.js` wire them). Generic `tf`, `rolodex`, `gallery` live in `lesson.js`/`study.js` — Physics/Chemistry must never load `bio.js`. Standard callouts: `.kw-box` (`KEYWORDS`), `.trap-box` (`⚠ EXAMINER TRAP`).
- **ZERO-SHORTCUT VISUAL INSPECTION RULE:** Never trust `PASS` CLI output alone! Before presenting ANY new or modified slide/step to the teacher, **ALWAYS render Playwright screenshots (`verify_lesson.py <subj>/<code> --shots <dir>`, `1600×900` slides + `1150px`/`390px` Notes) and inspect every PNG with `read_file`**.
- **Edit `draft/` ONLY — NEVER edit frozen `v<date>/` folders in-place (hard-enforced by `build_diff.py --check` on every push!):**
  1. Whenever you edit ANY previously `checked` half (`deck.html` or `index.html`) — even for a 1-slide tweak, worksheet removal, or shared `lesson.{css,js}` update — leave `v<latest>/` untouched, bump `data-updated` + `draftUpdated`, and flip `status` (or `studentStatus`) back to `"draft"` in `lessons.json` so Staging Review (`/lessons/diff/`) shows the exact change.
  2. **Round 1 (PPTX) → Round 2+ (HTML diff):** New drafts render native PPTX screenshots (`python tools/lessons/render_pptx.py <subj>/<code> "<source.pptx>"`, `reviewRound: 1`). When the teacher moves to Round 2 — **and on EVERY follow-up round where some/most slides are approved** — run `python tools/lessons/render_pptx.py --round2 <subj>/<code> --from-ref HEAD` BEFORE editing so `.snap` advances and already-approved slides are **NEVER shown again**.
  3. **Before EVERY push to `staging`:** Run `python tools/lessons/build_diff.py`, `python tools/lessons/build_diff.py --check`, and `node tools/test/audit_static.js`, and commit `lessons/diff/data.json`.
  4. **On teacher sign-off:** Run `python tools/lessons/freeze.py <subj>/<code> [--deck-only|--notes-only] --date <today>` (automatically prunes old `v*/`, syncs shared `img/`, cleans `.snap`/PPTX shots, and writes live-safe `v<date>/deck.html` redirectors whenever `studentStatus: "draft"`), then `node tools/spec/build_index.js` and `python tools/lessons/build_diff.py`.
