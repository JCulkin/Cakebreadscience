# Firebase Rules Checklist — Next `staging` → `main` Release

`staging` and live `main` share the same Firebase project (`elevenstudents-76f31`), so **publish the updated rules right after `staging` is merged and live on `main`**.

## Step 0 — Before Merging `staging` → `main`
- Open **`https://cakebreadscience.com/admin/#backup`**, click **Download full backup (.json)**, and save the JSON snapshot off-site before merging.

## Step 1 — Immediately After Merging `staging` → `main`
Paste and publish **both** rule files from `/firebase/` in the Firebase Console:

1. **Realtime Database → Rules → Publish:** paste the full contents of [`firebase/database.rules.json`](./database.rules.json)
   - Separates **site login** (`gameAccess/$uid/status`) from **Elevenstudents games opt-in approval** (`gameAccess/$uid/games`), allows pending/new accounts to update cleanly without `PERMISSION_DENIED`, blocks pending users from clearing `games: 'blocked'`, locks dead `baconPanHighScores` & `neonCarHighScores` (`.write: false`) while keeping active legacy `*HighScores`/`battle*`/`musicBook` open (legacy games do not load Firebase Auth), prevents hidden students from unhiding themselves on `specQuizBoard/$uid` by deleting/omitting `hide`, bounds cross-player `bland/state/$uid/health` healing by `bland/pub/$uid/hp` (+50 cap), validates known brew keys on `bland/state/$uid/brews/$brew`, bounds `bland/state/$uid/inbox` (≤5 strings) and `bland/world/finds` (≤10 entries), validates `gameLog/$id` (`uid`, `t`, `last`), adds night-lock bypasses on `bland/state/$uid/{moves,mana}` + raises `hp`/`health`/`mana` caps to `600`, and enforces child-scoped `school/.read` (admin-only `school/review`, own-read `school/pastPaperChecks/$uid`, signed-in read on `taught`/`assign`/`guides`/`pastPapers`).
2. **Firestore Database → Rules → Publish:** paste the full contents of [`firebase/firestore.rules`](./firestore.rules)
   - Locks `users/{uid}/{sub=**}` to `isAdmin()` while explicitly allowing validated owner writes to `users/{uid}/attempts/{attemptId}` (Pablo F1 reaction game), adds public email-free `f1Scores/{uid}` summaries so signed-in students can view the F1 leaderboard without reading private `users` docs, restricts `teams/{teamId}` to signed-in `create` (admin-only `update`/`delete`), validates `specProgress/{uid}` map shape (admin-only `delete`), and preserves `course`, `yearBy`, `nickPending`, `specQuiz.hide`, `coins <= 100000`, and `xp <= 500000` guards.

## Step 2 — Verify Daily `ntfy` Homework Reminders (`hw-reminders.yml`)
- Open **`https://github.com/JCulkin/Cakebreadscience/actions/workflows/hw-reminders.yml`** → click **Run workflow** (leave **`Send a test push...`** ticked) → confirm the Nothing 3a receives the push notification and tapping it opens `https://cakebreadscience.com/admin/`, then check the next morning (~**07:45 CET/CEST**) that scheduled runs fire cleanly. *(Remove this reminder block once verified.)*
