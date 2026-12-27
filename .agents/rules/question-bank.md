---
trigger: model_decision
description: The question bank (quiz/questions*.js, quiz/gens.js, js/diagrams.js, js/diagq.js) — writing or fixing questions, generators, code-drawn diagram questions, difficulty levels, quality rules, the bank checker. Use whenever questions or diagram makers are added or changed.
---
# The question bank (`quiz/`, `js/diagrams.js`, `js/diagq.js`, `lessons/assets/exam-bank/`)

**Owner Chat: Exam Qs** — owns all question/diagram data:
- **MCQ / T/F / Generator / Diagram Bank (`3,358` Qs across all `403` spec points, `min 7`/pt, `1,214` L3 harder):** `/quiz/questions.js`, `/quiz/questions-bio.js`, `/quiz/questions-chem.js`, `/quiz/questions-phys.js` (`2,828` static items, `100%` `≥ 86`-char elaborative feedback) + `530` dynamic generators (`/quiz/gens.js` [`165` calculation generators] + `/js/diagq.js` [`365` permanent `DQ` items] across `/js/diagrams.js` [`126` seeded SVG makers]). Check with `node tools/spec-quiz/check_bank.js quiz`.
- **Synthetic Exam Bank (`479` multi-part Qs / `1,097` parts / `2,848` marks across all `60` topics, `395/395` content spec points hit):** `lessons/assets/exam-bank/` (`manifest.json`, `<Topic>.json`, `preview.html` Custom Printable Paper Builder) and `lessons/assets/exam-bank.{js,css}` (100% original multi-part IGCSE questions & 100% examiner guidance `accept`/`reject`/`ignore`/`ecf`/`ora` mark schemes with explicit `SA+DA` / `MIXED` / `DA` labels, `≥ 4` SA-visible Qs on every SA topic, `60/60` extended 5–6 mark parts, `60/60` experimental data tables, `~20–28%` AO3 across B/C/P, and `≥ 2` distinct SVGs per topic, consumed by Lessons & Printables — never edit lesson HTML from this chat).
- **Local Private Past-Paper Exams:** see `exams-local.md` (strict copyright firewall: never pull Pearson wording, numbers or diagrams into `/quiz/` or `lessons/assets/exam-bank/`).
- **Runner UI stays with MAIN:** `/quiz/practice.html`, `/quiz/quiz.html`, `/quiz/quiz.js`, `/quiz/reports.html`, `/quiz/diagram-lab.html` (and Firebase/Team Quiz UI wiring) are owned by **MAIN**.

## Role in the site learning strategy
- Feeds **Layer 3 (AO1 entry → AO2/AO3 application & misconception refutation)** across Questing, Practice, Quick/Team Quiz, Set Work, and Lesson `[data-comp="dq"]` checks: **L1** = low-friction recall entry, **L2–L3** = calculations, graphs, seeded diagrams (`gens.js` / `diagq.js`) and unfamiliar scenarios for near/far transfer, with plausible misconception distractors + elaborative feedback (Tippett / Butler).

## Files and ids
- `quiz/questions.js` (helpers + `LEVEL` overrides) + subject banks `quiz/questions-bio.js`, `quiz/questions-chem.js`, `quiz/questions-phys.js`: `M(id, question, [correct, wrong, wrong, wrong], why)` (**correct first**; pages shuffle),
  `T(id, statement, true|false, why)`, `MH` / `TH` = ★ harder. Ids `<point>-NN` (`P3.5-03`).
- `quiz/gens.js`: generators `G('P3.5-g1', r => ({q, o, x}), hard)` / `eqGen`; calculation ids go in `CALC_IDS`.
  Gotcha: `R.opts` drops non-positive values and `R.n` returns a string — pass raw numbers; build negative/zero options by hand.
- `/js/diagrams.js` (`DG`): seeded pure-SVG code-drawn diagram makers (graphs, circuits, dot-and-cross, cells, heart, eye, food webs, Sankey, ray
  diagrams…): `DG.make(name, hard, seed)` redraws the same picture in any browser. Browse them at
  `/quiz/diagram-lab.html`.
- `/js/diagq.js` (`DQ`): permanent diagram question ids `<point>-dN`; `LIST` rows `[id, maker, ★, regex the question must match]`.
  `DQ.make(id[, seed])`, `DQ.fig(q)` (drawing above the question, tap to enlarge), `DQ.order(opts)` for letter answers.
  Save `q.seed` with any stored answer (set-work tests do) so the same drawing can be shown again.
- **Ids are permanent**: never renumber, reuse or delete; fix wording in place; new ones get the next free number.
  Add questions in bulk with `py tools/spec-quiz/merge_new.py quiz/questions-<bio|chem|phys>.js scratch.js` (scratch uses bare ids like `M('B2.8', …)`).
- Nuclide notation: `<span class="nuc"><sup>14</sup><sub>6</sub>C</span>`.

## Levels (every question has `q.lv`)
- 1 recall · 2 explain / apply / calculate / read a diagram · 3 ★ several steps, data or a trap. Set automatically by `setLevel(q)` in
  `quiz/questions.js`; hand overrides in `LEVEL[id]`. `q.hard` must equal `lv === 3`.

## Quality rules (research-backed diagnostic MCQ design)
- **Distractor-driven design (BEST York / Sadler DDMC / Taber RSC / IOP Spark):** Check `/js/exam-traps.js` (`EXAM_TRAPS`, single shared per-subtopic trap reference; `research-and-design.md` §2) before writing. Every wrong option must map to a documented student misconception, reversal, unit/formula slip, or Edexcel mark-scheme `REJECT` trap (e.g., *enzymes killed*, *particles expand*, *current used up*, *bromine discoloured*, *capillaries vasodilate*, *half the time*). Zero joke or throwaway options.
- **Homogeneous length & parallel structure (Haladyna & Rodriguez):** Keep all 4 options grammatically parallel and closely matched in word/character count. The correct option must be strictly longest in **at most ~25%** of MCQs (never pack extra caveats into the right answer alone). Keep T/F ~50% true, and cap T/F share so new items prioritise 4-option MCQs.
- **2×2 Outcome × Reason ("because…") hinge items (Wiliam / AAAS 2061):** For L2/L3 conceptual questions, pair 2 plausible outcomes with 2 mechanisms (`[Outcome 1] because [Reason A/B]`, `[Outcome 2] because [Reason A/B]`) to eliminate convergence cues and catch "right outcome, wrong reason".
- **Zero test-wiseness cues & ≥ 86-char explanations:** State stems positively (bold **NOT** only when unavoidable); never use *All/None of the above*; avoid clang associations (repeating a stem keyword only in the correct option) or placing *always/never/only* solely in distractors. Every explanation (`x`, ≥ 86 chars across 100% of the bank) must state *why* the answer works **and** briefly refute the chief trap.
- **Scope, depth & uniqueness:** List existing questions on a point before writing new ones (zero duplicate stems across the bank; every spec point maintains `≥ 7` questions and every Single Award content point maintains `≥ 2` SA-safe L3 harder questions). Stay strictly inside **Double Award** spec wording (no electrolysis, transformers, moments, solubility curves…). Flag non-SA questions in `/js/course.js` `DA_ONLY`.
- **Diagrams:** Either drawn to scale (`"Drawn to scale"` + scale bar if a reading is asked) or `"Not to scale"`; must read in greyscale/colour-blind print (never rely on hex colour alone). Dot-and-cross: outer shells by default; shared pairs in one column in the overlap; lone pairs on the shell; repeated ions stacked. Vary units and prefixes.
- **Reported questions:** Students flag (`⚑`) → `/quiz/reports.html`; fix wording in place, never change the id.

## Checks (after every change)
- `node tools/spec-quiz/check_bank.js quiz` → **problems 0** (rolls each diagram id 40×, checks levels, enforces ≤26% length bias per subject, `correct <= maxWrong + 12` chars, no placeholder explanations, strict 3-option diagram allowlist, and warns on duplicate stems or `<12`-char explanations).
- `node tools/test/audit_static.js` → validates `lessons/assets/exam-bank/manifest.json` counts/mark sums, `diagq` references, and zero syntax/JSON errors.
- `node tools/spec/build_index.js` → commit `js/spec-index.js` and `js/question-manifest.js` if changed.
- Any change re-queues the question for the user's review automatically (fingerprint). If he asked for the edit on a checked question:
  `node tools/review/keep.js q <ids> --why "user asked: …"` and commit `admin/review-approved.json`.

## Pages that show bank questions
Load `/js/spec.js`, `/quiz/questions.js`, `/quiz/questions-{bio,chem,phys}.js`, `/quiz/gens.js`, `/js/cells.js`, `/js/diagrams.js`, then `/js/diagq.js` (once); put `DQ.fig(q)` above
the question text; pass options through `DQ.order`; save `q.seed` with stored answers. Non-quiz hubs (`/today/`, `/Flashcards/`, `/specifications/`) load `/js/question-manifest.js` (generated by `node tools/spec/build_index.js`) instead of the full question bank.
Lessons load the same shared `/js/diagrams.js`, `/js/cells.js`, and `/js/diagq.js` directly (no duplicate copies) — tell the user if you change a maker the lessons use.

## Key words — `/js/key-words.js`
- See `.agents/rules/flashcards.md` for the single-source-of-truth rules (`window.KEYWORDS`, optional `'DA'` Single Award flag, Review → Key words).
- **Diagram visual audit:** always inspect new or edited `/js/diagrams.js` makers visually in `/quiz/diagram-lab.html` (both colour and greyscale, normal and `hard`) so zero labels collide, zero arrowheads clip, and displayed organic formulae include every `C–H` bond.
