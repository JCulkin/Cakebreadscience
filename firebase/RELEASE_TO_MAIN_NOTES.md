# Firebase Rules Checklist — Next `staging` → `main` Release

`staging` and live `main` share the same Firebase project (`elevenstudents-76f31`), so **publish the updated rules right after `staging` is merged and live on `main`**.

## Step 0 — Before Merging `staging` → `main`
- Open **`https://cakebreadscience.com/admin/#backup`**, click **Download full backup (.json)**, and save the JSON snapshot off-site before merging.

## Step 1 — Immediately After Merging `staging` → `main`
Paste and publish **both** rule files from `/firebase/` in the Firebase Console:

1. **Realtime Database → Rules → Publish:** paste the full contents of [`firebase/database.rules.json`](./database.rules.json)
   - Separates **site login** (`gameAccess/$uid/status`) from **Elevenstudents games opt-in approval** (`gameAccess/$uid/games`), allows pending/new accounts to update cleanly without `PERMISSION_DENIED`, blocks pending users from clearing `games: 'blocked'`, locks unused `baconPanHighScores` & `neonCarHighScores` (`.write: false`), and enforces child-scoped `school/.read` (admin-only `school/review`, own-read `school/pastPaperChecks/$uid`, signed-in read on `taught`/`assign`/`guides`/`pastPapers`).
2. **Firestore Database → Rules → Publish:** paste the full contents of [`firebase/firestore.rules`](./firestore.rules)
   - Locks the unused `users/{uid}/{sub=**}` subcollection wildcard to `isAdmin()` so top-level `users/{uid}` validation rules cannot be bypassed via subcollections (alongside existing `course`, `yearBy`, `nickPending`, `specQuiz.hide`, `coins <= 100000`, and `xp <= 500000` guards).

## Step 2 — Verify Daily `ntfy` Homework Reminders (`hw-reminders.yml`)
- If not yet tested after `v6.5.0`: open **`https://github.com/JCulkin/Cakebreadscience/actions/workflows/hw-reminders.yml`** → click **Run workflow** (leave **`Send a test push...`** ticked) → confirm the Nothing 3a receives the push notification and tapping it opens `https://cakebreadscience.com/admin/`, then check the next morning (~**07:45 CET/CEST**) that scheduled runs fire cleanly. *(Remove this reminder block once verified.)*
