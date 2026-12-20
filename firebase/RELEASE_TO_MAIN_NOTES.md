# Firebase Rules Checklist — When Merging `staging` → `main`

`staging` and live `main` share the same Firebase project, so **do NOT publish the stricter `staging` rules until `staging` is merged to `main`** (otherwise live `main` clients that don't yet write `bland/world/lock/dayNum` or `nickPending` would get `PERMISSION_DENIED`).

## Step 0 — Before Merging `staging` → `main`
- Open **`/admin/#backup`** (on live `cakebreadscience.com`), click **Download full backup (.json)**, and save the JSON snapshot safely off-site before merging.

## Next Push to `main` — Separate `gameAccess.games` & Hardened RTDB Rules (18–20 Dec 2026)
- **Realtime Database → Rules → Publish:** paste the updated [`firebase/database.rules.json`](./database.rules.json) (`gameAccess/$uid` block adding `status`, `t`, `games`, `gamesAt`, `name`, `email` child rules + `games !== 'blocked'` guard, plus setting `.write: false` on unused `battleLobby1`–`3` and read-only `baconPanHighScores`/`neonCarHighScores`).
- **Why:** separates **site login** (`gameAccess/$uid/status`) from **Elevenstudents games opt-in approval** (`gameAccess/$uid/games`), lets pending/new accounts update cleanly without hitting `PERMISSION_DENIED` when `name`/`email` are empty or `games` is pre-populated, blocks pending users from clearing `games: 'blocked'`, and shuts unused unauthenticated write nodes. 100% backwards-compatible with live clients.

## Next Push to `main` — Test Daily `ntfy` Homework Reminders (15 Dec 2026)
- **Why:** `.github/workflows/hw-reminders.yml` (`tools/notify_due_homework.js`) is on `staging` and the two GitHub Secrets (`NTFY_TOPIC` + `FIREBASE_SERVICE_ACCOUNT`) + phone `ntfy` app are already set up, **but GitHub Actions only registers new workflows and `on: schedule` crons once they reach `main`**.
- **Right after merging `staging` → `main`:**
  1. Open **`https://github.com/JCulkin/Cakebreadscience/actions/workflows/hw-reminders.yml`** → click **Run workflow** (leave **`Send a test push...`** ticked) → confirm the Nothing 3a receives the push notification and tapping it opens `https://cakebreadscience.com/admin/`.
  2. Remind the user to check the next morning (~**07:45 CET/CEST**) that automatic scheduled runs fire silently when nothing is due (or ping on a due day).
  3. *(Once verified, remove this reminder block from `RELEASE_TO_MAIN_NOTES.md`.)*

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

## Also in this release (12–15 Dec 2026) — nothing to do by hand
- **Underworld expansion:** rows 25–33 added below the old Underworld (Geode Hollows, Root Tangle, Thermal Springs safe camp with Miner's Rest, Mole-Folk Stall & Bubbling Spring, and the Deep Road loop). Five sealed blast doors show future chapters without letting students enter or spawn chests behind them.
- **3 Interactive Underworld & Mine Dungeons (`breadventure/live-extras.js`):** Abandoned Mine (`12,4`) plays as a vertical push-your-luck Dig Shaft; Bone Library (`9,23`) plays as a walkable 5×5 pixel room; Crystal Vault (`11,17`) plays as a B+D hybrid Delve-Floor (Escape Rope vs Ladder Deeper). All reuse existing `bland/state/$uid/delve`, `depth`, `under`, and `QE.recordAnswer()`.
- **4-Roamer Daily Cakeland Rotation (`breadventure/live-extras.js`):** deterministically rotates daily across **Flex Lactic**, **Dodgy Dave**, **V.E.N.D.-0**, and **Sergeant Safety** (no extra DB paths — reuses `bland/state/$uid/wrestleDay`).
- **28 Cohesive 16-Bit Pixel Art Panels & Illustrated Field Journal Collectible Album:** wired across Ch. 1–2 story intros, all 9 Boss Empathy resolutions, Crumbmaw Asleep, Thermal Springs, Ancient Gate, Morning Dispatch sunrise banner, and 5 First-Lab Sticky Note pixel comics (`#1`, `#2`, `#4`, `#7`, `#14`), plus bold flickering-torch `DUN-ICO-D` dungeon icons on the map.
- **Admin test tools** (the 🧙 button on the map, teacher accounts only): free moves, wizard look, level override, chapter switcher, and daily roamer override. An admin's boss fights run as a private copy, so they never change a student's boss.
- **Chapters 3–11 Mainland is now LIVE (`CONTINENT_LIVE = true` in `breadventure/adventurer-map.html`):** students who reach Chapter 3 can enter Lab City and the Mainland (5 districts, 16 2.5D buildings, 14 dungeons, Static Cardigan, 64 WebP panels at 7.1 MB total after `-78%` WebP art diet). No extra Firebase rules beyond `bland/exp/$uid` (already included in `firebase/database.rules.json` from `v6.4.0`) are needed.
- **Cache-busting (`?v=20261215` / `?v=20261215b`)** is wired on Breadventure & Admin JS scripts so school Chromebooks pick up the new `bland.js`, `adventurer-shell.js`, and `live-extras.js` immediately after the merge before the hardened Firebase rules take effect.
- **Extra moves (`bonus`) rule:** `firebase/database.rules.json` allows spending down any existing teacher-granted `bonus` moves without a 50-move ceiling (and caps break-camp refunds at 200), so granting extra moves across weeks never triggers `PERMISSION_DENIED`.
