# Cakebread Science — Owner's Manual

**Live site:** https://cakebreadscience.com  
**Course:** Pearson Edexcel International GCSE Science (Double Award + Single Award subset + KS3 Years 8–9).  
**Stack:** Pure static HTML5 / CSS3 / ES6+ JavaScript — **zero build step**, hosted on Netlify, auth & student data in Firebase.

---

## Site Map & Where Everything Lives

| Area | Path | Purpose |
|---|---|---|
| **Student Home & Guides** | `today/`, `guide/`, `work/`, `how-to-use/`, `research/`, `ai-use/` | Daily revision loop, Y11 Past Papers tracker, upcoming test Study Guides, set homework, student tutorial & staging-review pages (`/research/`, `/ai-use/` blocked on live until approved) |
| **Spec Trackers** | `specifications/` | Biology, Chemistry, Physics & Maths spec browsers with confidence vs 2-day proof |
| **Lessons** | `lessons/` | Teacher **Class Slides** (`deck.html`) + student **Revision Notes** (`index.html`) + synthetic exam bank |
| **Printables** | `printables/` (`worksheets/`, `booklets/`) | Printable A4 worksheets, mark schemes (KS4 / SA / KS3) & Topic Booklets |
| **Flashcards** | `Flashcards/` | SM-2 spaced repetition decks (`Flashcards/data/*.json`) + Family Quiz |
| **Exam Questions & Quiz** | `quiz/` | Subject-split question bank (`questions-{bio,chem,phys}.js` — Exam Qs) + Practice, Team/Board Quick Quiz, Reports & Diagram Lab runner UIs (MAIN) |
| **Breadventure Land** | `breadventure/` | Revision game world, adventurer gear, map & missions (mechanics & visuals only — loads questions read-only from `/quiz/`) |
| **Topic Interactives** | `interactive/*` | Subject simulations, diagrams, `/interactive/catalog.json` & `/interactive/review/` Showcase (+ lesson `data-comp` widgets in `lessons/assets/{bio,chem,phys}.js`) |
| **Shared Libraries** | `js/` & `css/` | Single source of truth: `spec.js`, `course.js`, `diagrams.js`, `cells.js`, `diagq.js`, `cbs-ui.js`, `key-words.js`, `exam-traps.js`, `notes-read.js`, `past-papers.js`, `firebase-config.js`, `account.js`, `auth-gate.js` |
| **Admin & Review** | `admin/`, `staging-review/` | Teacher console, Misconception Radar, Student approval & staging-only Review Hub |
| **Firebase Rules Backup** | `firebase/` | Version-controlled `firestore.rules` & `database.rules.json` (404 on live; paste into Firebase Console) |
| **Legacy Companion Site** | `Elevenstudents/` | Frozen legacy student games archive |

---

## Common Tasks (Zero Build Step)

- **Fix a typo on any page:** Edit the `.html` or `.js` file on `staging` and push — no build step needed.
- **Edit or add a quiz question:** Edit `quiz/questions-bio.js`, `quiz/questions-chem.js`, or `quiz/questions-phys.js` (never renumber or delete IDs — student progress saves against them). Verify with:
  ```bash
  node tools/spec-quiz/check_bank.js quiz
  ```
- **Edit or add a flashcard:** Edit the deck JSON under `Flashcards/data/` (never change card IDs).
- **Update the site-wide spec index** (after adding questions, flashcards, lessons, worksheets, or equations):
  ```bash
  node tools/spec/build_index.js
  ```
- **Approve & freeze a lesson draft:**
  ```bash
  python tools/lessons/freeze.py biology/2b            # both Class Slides & Revision Notes
  python tools/lessons/freeze.py physics/8b --deck-only # Class Slides only
  python tools/lessons/freeze.py biology/2b --notes-only
  ```
- **Rebuild staging review diffs:**
  ```bash
  python tools/lessons/build_diff.py
  python tools/worksheets/build_diff.py
  python tools/staging/build_review_hub.py
  ```

---

## Running Checks & Releasing

1. **Always work on `staging` and review locally at `http://localhost:8765`** (`tools/preview.bat`; `main` costs 15 Netlify credits per deploy, Netlify Deploy Previews are off to save bandwidth, and `staging` on GitHub serves as a free backup + CI branch).
2. **Checks run automatically on every push** via `.git/hooks/pre-push` and `.github/workflows/check.yml` (including Playwright `e2e_journeys.py` & `smoke.py` in CI), or run locally on Windows:
   ```powershell
   node tools/test/audit_static.js
   node tools/spec-quiz/check_bank.js quiz
   python tools/test/links.py .
   # Optional local browser tests (with python -m http.server 8765 --bind 127.0.0.1 running):
   python tools/test/e2e_journeys.py
   python tools/test/smoke.py
   ```
3. **Releasing to `cakebreadscience.com`:** Download a full backup at `/admin/#backup`, then tell the **MAIN** chat **"release"**. It runs `.agents/rules/release.md`, merges `staging` → `main` pinned to the verified SHA, confirms Netlify is `ready`, fast-forwards `staging` to `main`, and reminds you to paste the updated Firebase rules from `firebase/` into the Firebase Console.
4. **Full agent instructions:** See `AGENTS.md`, `CLAUDE.md`, `firebase/RELEASE_TO_MAIN_NOTES.md`, and `.agents/rules/*.md`. Full changelog: `admin/VERSION_HISTORY.md`.
