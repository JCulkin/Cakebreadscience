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
3. **Windows Python & Shell traps on this PC:**
   - **Use `py` (NOT `python` or `python3`)** on this Windows PC — `python` and `python3` hit broken `WindowsApps` Microsoft Store stubs in both PowerShell and Git Bash. Example: `py tools/test/links.py .`
   - In Windows PowerShell 5.1, chain commands with `;` (not `&&`).
4. **Git Authorship & Shared Working-Tree Safety:**
   - **NEVER add `Co-Authored-By:` trailers** to commit messages and **NEVER** alter `git config user.name` / `user.email` (commits must stay authored solely by `JCulkin`).
   - Always check `git status --short` first. Never touch, revert, or stage `recipes/`, `family/`, unstaged `/family/*` blocks in `netlify.toml`, or uncommitted files belonging to another active session (`git add -- <explicit-paths>` only; **never** `git add -A`, `git checkout -- .`, `git reset --hard`, or `git clean`).
   - Always commit and push finished work to **`origin/staging`** (`git fetch origin`, `git pull --rebase --autostash origin staging`, then `git push origin staging`), and verify GitHub Actions `Site checks` passes via `https://api.github.com/repos/JCulkin/Cakebreadscience/actions/runs?branch=staging&per_page=3`.
5. **Single-Agent vs Parallel-Session Mode:**
   - If you are the only active AI session working with the teacher, you may work across any area the teacher asks for (and act as `MAIN` for releases when asked) — just read each area's `.agents/rules/*.md` file before editing.
   - Read only the top ~40 lines (`## [Unreleased]`) of `admin/VERSION_HISTORY.md` when adding your changelog bullet.

---

## Local Hosting, Teacher Review Hubs & Visual Testing (`http://localhost:8765`)

Netlify Branch Deploys and Deploy Previews are **permanently turned OFF** to save Netlify credits (`main` production deploys cost 15 of 300 monthly credits; pushing to `origin/staging` costs **0 credits** and is purely for cloud backup + GitHub Actions CI). **100% of teacher reviewing happens locally at `http://localhost:8765`.**

### 1. How the Local Server Runs (Already Auto-Started on Boot!)
- **Auto-start at Windows login:** `%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\CakebreadSciencePreview.vbs` silently launches `node tools/serve_local.js 8765` in the background from `C:\Users\culki\.gemini\antigravity\scratch\Cakebreadscience` every time Windows starts (and `tools\preview.bat` checks port `8765` and opens the browser, starting `serve_local.js` only if needed).
- **Check before starting — NEVER kill or change ports:** Before starting any server, probe `http://localhost:8765/favicon.png` (`curl -sfI http://localhost:8765/favicon.png` in bash or `Invoke-WebRequest -Uri http://localhost:8765/favicon.png -Method Head` in PowerShell). If it returns `200`, **leave it running**! **NEVER** kill the background port-8765 `node.exe` process, **NEVER** switch to another port (`3000`, `8000`, `8766`, etc.), and **NEVER** use `python -m http.server` (it hangs on multi-tab asset bursts and lacks `Cache-Control: no-store` and clean `/folder/` → `index.html` routing). Only run `node tools/serve_local.js 8765` if port `8765` is not responding.
- **Zero build step, live off disk:** `serve_local.js` serves files directly from `C:\Users\culki\.gemini\antigravity\scratch\Cakebreadscience` with `Cache-Control: no-store`. Saving a file on disk updates Chrome on refresh immediately. *(Warning: if you ever commit/push via a separate `git worktree`, the teacher will **not** see those changes at `http://localhost:8765` until the main working folder is also updated! If the repo folder is ever moved on disk, update `%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\CakebreadSciencePreview.vbs`.)*
- **Always send `http://localhost:8765/...` links to the teacher:** Firebase Auth (`elevenstudents-76f31`) authorises `localhost` for Google Sign-In, **not** `127.0.0.1`. Never give the teacher `127.0.0.1` or `deploy-preview-*.netlify.app` links.
- **Live Firebase caution:** `http://localhost:8765` talks to the **real production Firebase project (`elevenstudents-76f31`)** so the teacher can use `/admin/` locally (Breadventure's night-run world clock automatically pauses on `localhost`/`127.0.0.1`). Automated agent tests **must** stub Firebase via `tools/test/fakefb.js` (as `smoke.py` and `e2e_journeys.py` do) and **never** write test junk to live Firebase.

### 2. Local Teacher Review Hubs (Refresh Diff JSONs Before Sending Links!)
| Review Hub URL | What the Teacher Reviews There | Rebuild Command to Run After Edits |
|---|---|---|
| `http://localhost:8765/staging-review/` | Master Staging Review Hub (`site-changes.json`, `#flashcards` diff) | `py tools/staging/build_review_hub.py` |
| `http://localhost:8765/lessons/diff/` | Side-by-side Lesson Comparer (Round 1 local `.gitignore`d `lessons/diff/pptx/*/*.webp` vs draft slides; Round 2+ `.snap` HTML diff; Revision Notes diff) | `py tools/lessons/build_diff.py` *(mandatory before push & review!)* |
| `http://localhost:8765/printables/worksheets/diff/` | Side-by-side Worksheet & Booklet Diff Viewer | `py tools/worksheets/build_diff.py` |
| `http://localhost:8765/interactive/review/` | Interactives & Lesson Widgets Showcase (`I-01..I-29`, `W-*`, `D-*`) | Driven live by `interactive/catalog.json` |
| `http://localhost:8765/lessons/assets/exam-bank/preview.html` | Synthetic Exam Bank Preview & Custom Printable Paper Builder | Driven live by `lessons/assets/exam-bank/manifest.json` + `<Topic>.json` |
| `http://localhost:8765/admin/showcase.html` | Breadventure Land Art & Feature Prototype Showcase | Live HTML |
| `http://localhost:8765/admin/` & `/admin/review.html` | Teacher Admin Console & Question/Keyword Review (Google Sign-In works on `localhost:8765`) | Live HTML + Firebase |
| `http://localhost:8765/test.html` | Review cards for newly built `noindex` pages awaiting sign-off | Edit `test.html` directly |

### 3. Visual Inspection & Automated Browser Testing (Playwright + Local Chrome)
- **Visual screenshot inspection:** Python Playwright + local Chrome are installed. Render PNG screenshots (e.g. `py tools/lessons/verify_lesson.py <subj>/<code> --shots <temp_dir>` for `1600×900` slides + `1150px`/`390px` Notes, or a short `py` Playwright script against `http://127.0.0.1:8765` at desktop + `390×844` mobile) and **inspect the PNGs with your `Read` tool** before telling the teacher UI/SVG/print layout is clean.
- **Full mocked-Firebase browser suites:**
  ```powershell
  py tools/test/e2e_journeys.py http://127.0.0.1:8765
  py tools/test/smoke.py http://127.0.0.1:8765
  ```
