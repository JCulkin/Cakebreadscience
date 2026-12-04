---
trigger: model_decision
description: Release checklist for merging staging into main (publishing the site). Use only when the user says "release", "publish to main" or "launch it".
---
# Releasing staging → main

**Release-chat only:** Only the **MAIN** chat may merge
`staging` → `main` or trigger a production deploy, and only when the user says **"release" / "publish to main"**. All other chats
must stop at `staging` and direct the user to the **MAIN** chat to publish. Each production deploy costs 15 Netlify credits (300 a month,
renewing on the 29th); previews are free. Versions: major = platform change, minor = new feature, patch = fixes/content.
Last release: **v6.2.0 "Pre-Expansion Release: 12/12 Standardised Lessons, 2,816-Q Bank, Living Cell & Respiration Labs, World Map Upgrade & Student Home Redesign"** (3 Dec 2026, PR #10). **Next staging PR: #11** (`https://deploy-preview-11--cakebreadscience.netlify.app`).

1. `git fetch origin`; list commits since the last release (`git log origin/main..origin/staging`).
2. **Database paths:** `git diff origin/main..origin/staging | grep -oE "\.ref\(['\`][^'\`]+|collection\(['\"][a-zA-Z]+"` and compare
   with the published rules; also read commits that mention new data (new fields inside existing objects aren't caught by the grep).
   List anything new so the user adds the rule **before** the merge.
3. **Past-paper check:** make sure no real exam questions, mark schemes or scans were committed.
4. `node tools/spec-quiz/check_bank.js quiz` → must say problems 0.
5. `node tools/spec/build_index.js`; commit `js/spec-index.js` / `js/lesson-slides.js` / `admin/worksheets.json` if changed (builders skip date-only rewrites). **Do NOT advance `staging-review/flashcards-baseline.txt` on release** unless the teacher explicitly confirmed all flashcards in `/staging-review/#flashcards` are reviewed.
6. Tests: locally run `python tools/test/links.py .` (expected hits only: `admin/templates/MATHS_TEMPLATE.html`, `tools/pptx/b_template.html`). Playwright (`tools/test/smoke.py` & `homelinks.py`) is not installed on local Windows — verify GitHub Actions **Site checks** (runs once per push on `staging`/`main`) is **100% green** on the exact SHA being merged.
7. Sitemap/noindex: approved live pages in `sitemap.xml`; drafts and "Under review" worksheets stay noindex; archived worksheets out.
8. Changelog & rule hygiene: in `admin/VERSION_HISTORY.md` tidy `## [Unreleased]` (duplicates, missing commits) and rename it `## [x.y.z] - date`;
   README "Recent updates"; homepage footer version (`index.html`); if students need a dismiss-once announcement, trigger `CBSAnnounce.show(...)` via `/js/whats-new.js` with a fresh storage key; remove released items' cards from `test.html`. Confirm `AGENTS.md` is under 15 KB and prune any retired/legacy rules in `.agents/rules/`.
9. Check nothing was pushed since your checks (PR head = the SHA you checked). Rename the PR to the version and merge **pinned to that SHA**:
   `gh api repos/JCulkin/Cakebreadscience/pulls/<n>/merge -X PUT -f sha=<sha> -f merge_method=merge`
   (`gh pr list` may fail; use `gh api "repos/JCulkin/Cakebreadscience/pulls?state=open"`).
10. Wait a minute and confirm the Netlify production deploy for the merge commit is "ready" (Netlify dashboard, or
    `gh api repos/JCulkin/Cakebreadscience/commits/<sha>/statuses`).
11. Fast-forward staging to main: `git push origin origin/main:refs/heads/staging`; check with `git ls-remote origin main staging`.
12. Open the next PR (title "Next release (staging → main)", head staging, base main) when new work lands. If a GitHub MCP PR form does not appear for the user, provide the direct compare link: `https://github.com/JCulkin/Cakebreadscience/compare/main...staging?expand=1`. **Immediately update the live staging preview URL (`https://deploy-preview-<N>--cakebreadscience.netlify.app`) in `AGENTS.md`, `CLAUDE.md`, and `release.md`** so parallel chats never hand out stale preview links from the closed PR.
13. Tell the user: version, what's in it, any Firebase rules he must add, what was only tested against the fake Firebase.
