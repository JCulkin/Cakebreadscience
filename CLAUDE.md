@AGENTS.md

# Claude Code & Non-Gemini Agent Onboarding (`CLAUDE.md`)

`AGENTS.md` (imported above) and `.agents/rules/*.md` inside this repository are the **complete, self-contained source of truth** for Cakebread Science. Ignore any historical references to external `claude/notes-*.md` files from an old web-chat setup — everything you need lives right here in git.

## Critical First-Session Checklist
1. **Read `.agents/rules/<file>.md` before editing!**
   Claude Code and other CLI/IDE agents do **not** auto-load `.agents/rules/*.md`. Before editing any file, use your file-read tool to open the matching rule file from the routing table at the bottom of `AGENTS.md`:
   - `admin/`, `today/`, `guide/`, `work/`, `specifications/`, `index.html`, `js/`, `css/` → `.agents/rules/admin-and-students.md`
   - `lessons/` → `.agents/rules/lessons.md`
   - `printables/` & 6-markers → `.agents/rules/worksheets.md`
   - `quiz/`, `js/diagrams.js`, `js/diagq.js`, `lessons/assets/exam-bank/` → `.agents/rules/question-bank.md`
   - `breadventure/` → `.agents/rules/questing.md`
   - `Flashcards/`, `js/key-words.js` → `.agents/rules/flashcards.md`
   - `interactive/`, `lessons/assets/{bio,chem,phys}.js`, `Elevenstudents/` → `.agents/rules/games.md`
   - Design / pedagogy / `/staging-review/` → `.agents/rules/research-and-design.md`
   - Releasing `staging` → `main` (only when the user says `"release"` / `"publish to main"`) → `.agents/rules/release.md` + `firebase/RELEASE_TO_MAIN_NOTES.md`
2. **Ensure the tracked git pre-push hook is active:**
   ```bash
   git config core.hooksPath tools/git-hooks
   ```
3. **Windows Python & Local Preview Server traps on this PC:**
   - **Use `py` (NOT `python` or `python3`)** on this Windows PC — `python` and `python3` hit broken `WindowsApps` Microsoft Store stubs in both PowerShell and Git Bash. Example: `py tools/test/links.py .`
   - **Preview server:** run `node tools/serve_local.js 8765` (or `tools/preview.bat`), **not** `python -m http.server` (which hangs on multi-tab asset bursts and misses `Cache-Control: no-store`).
   - Always give the user **`http://localhost:8765/...`** URLs (never `127.0.0.1` so Firebase Google Sign-In works, and never `deploy-preview-*.netlify.app` — Netlify Deploy Previews are turned off).
4. **Git Authorship & Shared Working-Tree Safety:**
   - **NEVER add `Co-Authored-By:` trailers** to commit messages and **NEVER** alter `git config user.name` / `user.email` (commits must stay authored solely by `JCulkin`).
   - Always check `git status --short` first. Never touch, revert, or stage `recipes/`, `family/`, unstaged `/family/*` blocks in `netlify.toml`, or uncommitted files belonging to another active session (`git add -- <explicit-paths>` only; **never** `git add -A`, `git checkout -- .`, `git reset --hard`, or `git clean`).
   - Always commit and push finished work to **`origin/staging`** (`git fetch origin`, `git pull --rebase --autostash origin staging`, then `git push origin staging`), and verify GitHub Actions `Site checks` passes via `https://api.github.com/repos/JCulkin/Cakebreadscience/actions/runs?branch=staging&per_page=3`.
5. **Single-Agent vs Parallel-Session Mode:**
   - If you are the only active AI session working with the teacher, you may work across any area the teacher asks for (and act as `MAIN` for releases when asked) — just read each area's `.agents/rules/*.md` file before editing.
   - Read only the top ~40 lines (`## [Unreleased]`) of `admin/VERSION_HISTORY.md` when adding your changelog bullet.
