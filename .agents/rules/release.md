---
trigger: model_decision
description: Release checklist for merging staging into main (publishing the site). Use only when the user says "release", "publish to main" or "launch it".
---
# Releasing staging → main

**Release-chat only:** Only the **MAIN** chat may merge
`staging` → `main` or trigger a production deploy, and only when the user says **"release" / "publish to main"**. All other chats
must stop at `staging` and direct the user to the **MAIN** chat to publish. Each production deploy costs 15 Netlify credits (300 a month,
renewing on the 29th); Netlify Deploy Previews are turned **OFF** and all reviewing happens locally at `http://localhost:8765` (`tools/preview.bat`). Versions: major = platform change, minor = new feature, patch = fixes/content.
Last release: **v6.5.0 "Breadventure Ch. 3–11 Mainland & WebP Art Diet, Netlify Credit & Local-Preview Overhaul, Bio 2d & Chem 1a Slides, Daily ntfy Reminders & Songbook Expansion"** (17 Dec 2026).

1. **Backup reminder:** remind the user to download a full JSON backup at `/admin/#backup` before merging. Run `git fetch origin` and list commits since the last release (`git log origin/main..origin/staging --oneline`).
2. **Database paths & rules:** inspect `git diff origin/main..origin/staging` for new Firestore/RTDB paths or rule changes, and review `firebase/RELEASE_TO_MAIN_NOTES.md`. Never tell the user to publish stricter rules *before* merging if live clients would hit `PERMISSION_DENIED` — publish immediately *after* live deploys (unless a brand-new path needs a read/write rule first).
3. **Past-paper check:** confirm zero real exam questions, mark schemes, scans, or `4SD0`/`4BI1`/`4CH1`/`4PH1` codes in `.html` files.
4. `node tools/test/audit_static.js` and `node tools/spec-quiz/check_bank.js quiz` → must report `STATIC AUDIT OK` and `problems 0`.
5. `node tools/spec/build_index.js`; commit `js/spec-index.js` / `js/lesson-slides.js` / `admin/worksheets.json` if changed. Run `python tools/lessons/build_diff.py --check`. **Do NOT advance `staging-review/flashcards-baseline.txt` on release** unless the teacher explicitly confirmed all flashcards in `/staging-review/#flashcards` are reviewed.
6. **Tests (local + CI):** run `python tools/test/links.py .` (expected hits only: `admin/templates/MATHS_TEMPLATE.html`, `tools/pptx/b_template.html`), check `sitemap.xml`/noindex & `AGENTS.md <= 15 KB`, and run local Playwright `e2e_journeys.py` + `smoke.py` against `python -m http.server 8765 --bind 127.0.0.1` (Playwright + Chrome ARE installed locally). Confirm GitHub Actions **Site checks** (`api.github.com/repos/JCulkin/Cakebreadscience/actions/runs`) is **100% green (`0` annotations)** on the exact SHA being merged.
7. **Sitemap/noindex & live draft guard:** approved live pages in `sitemap.xml`; drafts, unapproved staging pages (`/research/*`, `/ai-use/*`, `/admin/showcase.html`, `/staging-review/*`), and "Under review" worksheets stay noindex/404-blocked on live (`netlify.toml`). Unfrozen draft lessons show as non-clickable `Coming soon` on live (`lessons/index.html`) and are omitted from `js/spec-index.js`.
8. **Changelog & rule hygiene:** in `admin/VERSION_HISTORY.md` tidy `## [Unreleased]` and rename it `## [x.y.z] - date`; bump homepage footer version (`index.html`); if students need a dismiss-once announcement, trigger `CBSAnnounce.show(...)` via `/js/whats-new.js` with a fresh key; remove released items' cards from `test.html`. Confirm `AGENTS.md <= 15 KB` and prune retired/completed notes in `.agents/rules/`.
9. **Merge:** check nothing was pushed since your checks (PR head = verified SHA). **`gh` CLI is not authenticated on Windows** — open and merge a temporary release PR (`staging` → `main`) via GitHub MCP if connected, or give the teacher the exact compare link (`https://github.com/JCulkin/Cakebreadscience/compare/main...staging?expand=1`) to merge on GitHub.
10. Wait ~1 minute and confirm the Netlify production deploy for the merge commit is `"ready"` (via `netlify-deploy-services-reader` MCP or Netlify dashboard), and spot-check any changed `netlify.toml` redirects/headers on live `https://cakebreadscience.com/`.
11. Fast-forward `staging` to `main`: `git push origin origin/main:refs/heads/staging`; verify with `git ls-remote origin main staging`.
12. Update the `Last release` line at the top of `release.md` (do **not** leave a permanent open release PR — Netlify previews are off and all reviewing stays local at `http://localhost:8765`).
13. Tell the user: version, what's in it, the exact Firebase rules to paste from `firebase/` (`RELEASE_TO_MAIN_NOTES.md`), any post-release action (e.g. testing `hw-reminders.yml`), and what was only tested against fake Firebase.
