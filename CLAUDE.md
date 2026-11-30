# Notes for Claude

Claude's notes for this site live in the Claude project **"School"**, not in this repo:

- `claude/notes-shared.md` — read by every website chat (written only by the main chat)
- your own area doc: `claude/notes-main.md`, `notes-questing.md`, `notes-lessons.md`,
  `notes-worksheets.md`, `notes-interactives.md` or `notes-elevenstudents.md`

Read both before working here. Write only to your own area doc (`project_read` it immediately before
`project_write`). `claude/website-workflow.md` is a frozen archive: never write to it.
Do not write notes, guides or READMEs in this repo — except `AGENTS.md` and `.agents/rules/*.md` (user, 25 Nov 2026):
the repo copy of our rules for Google Antigravity and other agents. Only the main chat edits them; other chats put
rule changes under "For main" in their doc.
**Antigravity chats also push to `staging` (and share the local working folder).** Always run `git fetch origin && git pull --rebase --autostash origin staging` before starting/pushing, stage only your own files (`git add -- <paths>`), and **always commit and `git push origin staging`** when finished (only the `MAIN` chat merges `staging` → `main`). Before regenerating a file from a builder in your workspace, check `git log -- <file>` for edits made since your last build, and keep them.
Never commit past-paper questions, mark schemes or their images: this repo is public (see notes-shared).
The exam question bank tool (notes-exams.md) is local-only and never works in this repo.

## Current top-level folder structure & chat ownership (post-v6)
- `lessons/` *(Lessons chat)* — Class Slides (`deck.html`) + Revision Notes (`index.html`); 301 redirect from old path in `netlify.toml`
- `printables/` *(Printables chat)* — unified `index.html`, `worksheets/`, and `booklets/`; 301 redirects in `netlify.toml`
- `quiz/` *(Exam Qs chat)* — question bank (`questions.js` + `questions-{bio,chem,phys}.js`), `gens.js`, `cards.js`, `practice.html`, `quiz.html`/`quiz.js`, `reports.html`, `diagram-lab.html`
- `breadventure/` *(Breadventure Land chat)* — game mechanics & visuals ONLY (`index.html`, `adventurer-*`, `bland.js`, `questing-engine.js`, `misconceptions.js`; never edits `/quiz/` questions)
- `interactive/` *(Interactives chat)* — standalone subject games & simulations only (`Elevenstudents/` is a frozen legacy archive)
- `js/` *(MAIN / shared)* — single source of truth for shared libraries (`spec.js`, `diagrams.js`, `cells.js`, `diagq.js`, `cbs-ui.js`, `notes-read.js`, `key-words.js`, `firebase-config.js`, etc.; zero duplicates)
- `Flashcards/` *(Flashcards chat)* — split into `index.html`, `flashcards.css`, `flashcards.js` (`.apkg` exports removed; `data/*.json` is live source)
- `admin/` *(MAIN chat)* — split into `index.html`, `admin.css`, and 6 modular tab scripts (`admin-core/students/map/backup/teaching/radar.js`)
