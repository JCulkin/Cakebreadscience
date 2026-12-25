# Cakebread Science — Owner's Manual

**Live site:** https://cakebreadscience.com  
**Course:** Pearson Edexcel International GCSE Science (Double Award + Single Award subset + KS3 Years 8–9).  
**Stack:** Pure static HTML5 / CSS3 / ES6+ JavaScript — **zero build step**, hosted on Netlify, auth & student data in Firebase (`elevenstudents-76f31`).

---

## Site Map & Where Everything Lives

| Area | Path | Purpose |
|---|---|---|
| **Student Home & Guides** | `today/`, `guide/`, `work/`, `how-to-use/`, `ai-use/`, `research/` | Daily revision loop, Y11 Past Papers tracker, upcoming test Study Guides, set homework, student tutorial, live AI transparency page (`/ai-use/`), & staging-only research guide (`/research/`) |
| **Spec Trackers** | `specifications/` | Biology, Chemistry, Physics & Maths spec browsers with confidence vs 2-day proof |
| **Lessons** | `lessons/` | Teacher **Class Slides** (`deck.html`) + student **Revision Notes** (`index.html`) + synthetic Exam Bank (`479` Qs / `2,848` marks + Paper Builder) |
| **Printables & 6-Markers** | `printables/` (`worksheets/`, `booklets/`, `{biology,chemistry}-6-markers/`) | `156` A4 science worksheets + mark schemes (KS4 / SA / KS3), `20` Exam-Bridge Topic Booklets, & Biology/Chemistry 6-Marker apps (Physics 6-Markers at `interactive/physics-long-answer/`) |
| **Flashcards** | `Flashcards/` | SM-2 spaced repetition decks (`1,018` cards in `Flashcards/data/*.json`) + Family Quiz |
| **Exam Questions & Quiz** | `quiz/` | Subject-split question bank (`3,358` total Qs: `2,828` static items in `questions-{bio,chem,phys}.js` + `530` dynamic generators across `165` `gens.js` calculation generators & `365` `diagq.js` diagram items) + Practice, Quick/Team Quiz, Reports & Diagram Lab runner UIs |
| **Breadventure Land** | `breadventure/` | Revision game world (Chapters 1–11), adventurer gear, map & missions (loads questions read-only from `/quiz/`) |
| **Topic Interactives** | `interactive/*` | `29` standalone simulations, 3D models & games, `/interactive/catalog.json`, & `/interactive/review/` Showcase (+ `19` lesson `data-comp` widgets in `lessons/assets/{bio,chem,phys}.js`) |
| **Shared Libraries** | `js/` & `css/` | Single source of truth (29 shared `/js/` modules: `spec.js`, `course.js`, `diagrams.js` [`126` SVG makers], `cells.js`, `diagq.js` [`365` `DQ`], `cbs-ui.js`, `key-words.js`, `exam-traps.js`, `notes-read.js`, `past-papers.js`, `firebase-config.js`, `account.js`, `auth-gate.js`, etc.) |
| **Admin & Review** | `admin/`, `staging-review/` | Teacher console, Misconception Radar, Y11 Past Papers, Student/Games approvals, Backup & local Staging Review Hub |
| **Firebase Rules Backup** | `firebase/` | Version-controlled `firestore.rules`, `database.rules.json` & `RELEASE_TO_MAIN_NOTES.md` (404 on live; paste into Firebase Console on release) |
| **Legacy Companion Site** | `Elevenstudents/` | Frozen legacy student games archive (gated behind teacher opt-in approval via `game-gate.js`) |

---

## First-Time Clone Setup & Local Preview (`http://localhost:8765`)

On this laptop, `%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\CakebreadSciencePreview.vbs` automatically starts `node tools/serve_local.js 8765` silently in the background every time Windows logs in (serving this folder live with `Cache-Control: no-store` so saved edits show up immediately on browser refresh, with real Google Sign-In working on `http://localhost:8765`).

```powershell
git config core.hooksPath tools/git-hooks
tools\preview.bat   # opens http://localhost:8765/staging-review/ (starts serve_local.js 8765 only if not already running)
```
*(On this Windows PC, always invoke Python via **`py`**, never `python` or `python3`. If you ever move this repo folder on disk, update the folder path inside `%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\CakebreadSciencePreview.vbs`.)*

**Local Teacher Review Hubs:**
- `http://localhost:8765/staging-review/` — Master Staging Review Hub (`py tools/staging/build_review_hub.py`)
- `http://localhost:8765/lessons/diff/` — Side-by-side PPTX / HTML Lesson Comparer (`py tools/lessons/build_diff.py`)
- `http://localhost:8765/printables/worksheets/diff/` — Worksheet & Booklet Diff Viewer (`py tools/worksheets/build_diff.py`)
- `http://localhost:8765/interactive/review/` — Interactives & Widgets Showcase (`interactive/catalog.json`)
- `http://localhost:8765/lessons/assets/exam-bank/preview.html` — Synthetic Exam Bank & Printable Paper Builder
- `http://localhost:8765/admin/showcase.html` — Breadventure Land Art & Prototype Showcase
- `http://localhost:8765/admin/` & `http://localhost:8765/admin/review.html` — Live Admin Console & Question Review

---

## Common Tasks (Zero Build Step)

- **Fix a typo on any page:** Edit the `.html` or `.js` file on `staging` and push — no build step needed.
- **Edit or add a quiz question:** Edit `quiz/questions-{bio,chem,phys}.js` (never renumber or delete IDs). Verify with:
  ```powershell
  node tools/spec-quiz/check_bank.js quiz
  ```
- **Edit or add a flashcard:** Edit the deck JSON under `Flashcards/data/` (never change card IDs).
- **Update the site-wide spec index** (after adding questions, flashcards, lessons, worksheets, booklets, 6-markers, or equations):
  ```powershell
  node tools/spec/build_index.js
  ```
- **Approve & freeze a lesson draft:**
  ```powershell
  py tools/lessons/freeze.py biology/2b            # both Class Slides & Revision Notes
  py tools/lessons/freeze.py physics/8b --deck-only # Class Slides only
  py tools/lessons/freeze.py biology/2b --notes-only
  ```
- **Rebuild staging review diffs:**
  ```powershell
  py tools/lessons/build_diff.py
  py tools/worksheets/build_diff.py
  py tools/staging/build_review_hub.py
  ```

---

## Running Checks & Releasing

1. **Always work on `staging` and review locally at `http://localhost:8765`** (`tools/preview.bat`; `main` costs 15 Netlify credits per deploy, Netlify Deploy Previews are off to save bandwidth, and `staging` on GitHub serves as a free backup + CI branch).
2. **Checks run automatically on every push** via `tools/git-hooks/pre-push` and `.github/workflows/check.yml`, or run locally on Windows:
   ```powershell
   node tools/test/audit_static.js
   node tools/spec-quiz/check_bank.js quiz
   py tools/test/links.py .
   # Local browser tests (with node tools/serve_local.js 8765 running):
   py tools/test/e2e_journeys.py http://127.0.0.1:8765
   py tools/test/smoke.py http://127.0.0.1:8765
   ```
3. **Releasing to `cakebreadscience.com`:** Download a full backup at `https://cakebreadscience.com/admin/#backup`, then tell the AI **"release"**. It follows `.agents/rules/release.md`, merges `staging` → `main` pinned to the verified SHA, confirms Netlify is `ready`, fast-forwards `staging` to `main`, and reminds you to paste the updated Firebase rules from `firebase/` into the Firebase Console.
4. **Full agent instructions:** See `AGENTS.md`, `CLAUDE.md`, `firebase/RELEASE_TO_MAIN_NOTES.md`, and `.agents/rules/*.md`. Full changelog: `admin/VERSION_HISTORY.md`.
