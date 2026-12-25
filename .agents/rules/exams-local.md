---
trigger: model_decision
description: The teacher's private exam question bank and exam builder (past-paper based). Use when the user asks to make an exam, test, revision pack or mark scheme from past papers, or mentions the exam bank.
---
# The exam question bank — local only, never in this repo

- The user builds class tests and revision packs from Edexcel past-paper questions (his ExamWizard exports) plus our own questions.
  **It lives only in his private folder `G:\My Drive\THE WEBSITE\Exam bank`** (Google Drive FS, never shared — check `Test-Path "G:\My Drive\THE WEBSITE\Exam bank"` directly in PowerShell, and use `py` rather than `python` on this Windows PC). Layout: `Exams\<year-term>\`
  finished PDFs, `Sources\` his ExamWizard PDFs (read-only), `_system (don't edit)\exam-bank-data.tar.gz` = the tool (`examtool/`: Python
  extraction with PyMuPDF/tesseract, `tool/compose_exam.py` automated zero-repeat composer, `tool/render_exam.js` node renderer to `.docx`/HTML/A4 PDF, `bank/bank.json`, `log/exams_given.json`).
- **Automated Composer CLI (`examtool/tool/compose_exam.py`):** Run from `examtool/` using `py -3`:
  - Compose & render (300-dpi cropped figures + `.docx` + `.html` + Chrome A4 `.pdf`, auto-excluding every question in `bank.json` `used_in` and live `log/exams_given.json`): `py -3 tool/compose_exam.py --subject <bio|chem|phys> --specs <e.g. B2e,B2f,B2g,B2h | C2.15..C2.21> --course <DA|SA> --target-marks 40 --difficulty <balanced|foundation|higher> --title "..." --out <folder/slug> --render` (3 ready Term 2 KS4 DA drafts live in `out/term2_drafts/`).
  - Record an administered exam to `log/exams_given.json`: dry-run preview by default (`py -3 tool/compose_exam.py --log-exam out/<path>/exam.json`); pass `--commit --exam-type test --ks KS4` only once actually given to students.
- **Nothing from it goes into this repo, the website or anything published** (Pearson copyright). It may *read* this repo
  (`/js/spec.js`, `/js/course.js`, `/js/key-words.js`, `/js/diagrams.js`, `/quiz/questions*.js`) but never push.
- Naming (project instruction): "Term 3 - KS4 - Science depth - Energy and electromagnetism" (+ " - Revision practice"; KS4 adds
  " (Double Award)" / " (Single Award)"). If term, KS3/KS4 or breadth/depth isn't given, ask.
- The user's checklist for every set: a **real test** (cover page "B": black banner `"2026/27 TERM <1|2|3> · TEST · …"`, dotted Name and Date, marks/time,
  "Your mark __/total" box, instructions panel, no footer on the cover) + separate mark-scheme PDF, and a **revision pack** (~20% longer, mark scheme
  inside starting on a new page); they never share a question. About half our own recall questions, half real Edexcel questions, matched to what
  the group has been taught. **Every PDF has an even number of printed pages** (double-sided printing). Big clear word boxes (one cell per word).
  **Timing on every paper:** always calculate and print the **exact Double Award timing** (`round(total_marks × 120 / 110)` minutes, based on 110 marks
  in 120 minutes — e.g. 40 marks → `44 minutes`) and **print the `+25%` extra time directly below it** (`round(base_minutes × 1.25)` minutes — e.g.
  `Extra time (+25%): 55 minutes`, i.e. `44 / 55`).
  **End of exam:** print **`END OF EXAM`** neatly centred at the end of every exam paper.
  **Mark schemes (real-exam depth):** write out every possible marking point (matching full Edexcel mark schemes), alternative correct wording/methods,
  `Accept:` / `Allow:` / `Ignore:` / `Reject:` / `Does not score:` boundaries, and `ECF` (error carried forward) rules for calculations — never terse
  1-line answers. Plain table (Question | Answer | Accept / does not score | Mark), a "How to mark your work" box, and a small source line under each
  Edexcel answer. No "(Total for Question …)" lines; marks "(n)" on the right; greyscale-safe; no wasted space.
- Course facts: Double Award has no tiers; Single Award is a subset with the same numbering; keys `B2.27`; academic year `2026/27` (confirm Term 1 / Term 2 / Term 3 with the user if not stated).
