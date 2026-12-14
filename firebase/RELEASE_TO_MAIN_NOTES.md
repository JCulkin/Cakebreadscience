# Firebase Rules Checklist — When Merging `staging` → `main`

`staging` and live `main` share the same Firebase project, so **do NOT publish the stricter `staging` rules until `staging` is merged to `main`** (otherwise live `main` clients that don't yet write `bland/world/lock/dayNum` or `nickPending` would get `PERMISSION_DENIED`).

## Step 0 — Before Merging `staging` → `main`
- Open **`/admin/#backup`** (on live `cakebreadscience.com`), click **Download full backup (.json)**, and save the JSON snapshot safely off-site before merging.

## Step 1 — Right Now (While Testing on `staging`)
- **Realtime Database:** Keep live `main` rules, with ONLY the `bland/exp/$uid` block added (so Chapters 3–11 cloud sync works on staging without affecting live `main`).
- **Firestore:** No changes needed right now — current live rules already allow Chapters 3–11 coin saves under `/users/{uid}`.

## Step 2 — Immediately After Merging `staging` → `main`
Once the `staging` code is live on `main`, publish **both** full hardened rule files from this folder in the Firebase Console:

1. **Realtime Database → Rules → Publish:** paste the full contents of [`firebase/database.rules.json`](./database.rules.json)
   - Enables hardened `bland/world/lock` (`dayNum` clock validation), `bland/state/$uid` (`beat`, `chapter`, `bonus` conservation), `bland/pub/$uid`, `bland/exp/$uid` (`moves <= 10`), `specQuizBoard/$uid` (`name <= 40`, anti-tamper `hide`), `gameScores` validation, `musicBook` validation, `gameLog` admin write, and **child-scoped `school/.read`** (admin-only `school/review`, own-read `school/pastPaperChecks/$uid`, signed-in read on `taught`/`assign`/`guides`/`pastPapers`).
2. **Firestore Database → Rules → Publish:** paste the full contents of [`firebase/firestore.rules`](./firestore.rules)
   - Enables null-safe validation helpers, `nickPending`, `yearBy` (`'self'`), `coins <= 100000`, `xp <= 500000`, and blocks non-admins from clearing `specQuiz.hide == true`.

## Breadventure Land personal progression (added 12 Dec 2026)
- **Rules included in Step 2 above:** `firebase/database.rules.json` now also locks `bland/state/$uid/beat`, `bland/state/$uid/chapter`, and `bland/pub/$uid/admin` so students cannot self-edit their chapter, boss kills, or admin flag, while allowing new-player `join()` (`chapter: 1`, empty `beat: {_v: 1}`), night-run updates, and admin edits. (Do NOT publish before merging `staging` → `main`.)
- **What happens on the first live night after the merge:** every student's progress is set from their old data. Students who already held all three key pieces keep their bosses and stay in Chapter 2; everyone else goes back to Chapter 1, and every boss is back at full health for them. Nothing to run by hand.
- **Until the merge:** staging no longer runs the night on its own (it shares the live database), so live nights keep running on the live code. Opening the staging map is safe.
- **After the merge:** check `/admin/` → Breadventure Land → *Each student's progress*. Tick any boss a student really was there for, if you want to give it back.

## Also in this release (12 Dec 2026) — nothing to do by hand
- **Underworld expansion:** rows 25–33 added below the old Underworld (Geode Hollows, Root Tangle, Thermal Springs safe camp with a rest spot, stall and spring, the Deep Road loop). Three sealed areas show on the map behind locked doors; they can't be entered or receive chests.
- **Flex Lactic**, the roaming arm-wrestler on the surface: his position comes from the date and time (no database writes). Each student's once-a-day match is saved as `bland/state/$uid/wrestleDay`.
- **Admin test tools** (the 🧙 button on the map, teacher accounts only): free moves, wizard look, level override. An admin's boss fights run as a private copy, so they never change a student's boss.
- **The mainland continent stays teacher-only on live**, even for students who reach Chapter 3 (`CONTINENT_LIVE = false` in `breadventure/adventurer-map.html`). Students in Chapter 3 see "the mainland opens soon".
- **Cache-busting (`?v=20261214`)** is wired on all Breadventure & Admin JS scripts so school Chromebooks pick up the new `bland.js` / `adventurer-shell.js` immediately after the merge before the hardened Firebase rules take effect.
- **Extra moves (`bonus`) rule:** `firebase/database.rules.json` allows spending down any existing teacher-granted `bonus` moves without a 50-move ceiling (and caps break-camp refunds at 200), so granting extra moves across weeks never triggers `PERMISSION_DENIED`.
