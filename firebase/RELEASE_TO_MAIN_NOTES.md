# Firebase Rules Checklist — When Merging `staging` → `main`

`staging` and live `main` share the same Firebase project, so **do NOT publish the stricter `staging` rules until `staging` is merged to `main`** (otherwise live `main` clients that don't yet write `bland/world/lock/dayNum` or `nickPending` would get `PERMISSION_DENIED`).

## Step 1 — Right Now (While Testing on `staging`)
- **Realtime Database:** Keep live `main` rules, with ONLY the `bland/exp/$uid` block added (so Act 2+ cloud sync works on staging without affecting live `main`).
- **Firestore:** No changes needed right now — current live rules already allow Act 2+ coin saves under `/users/{uid}`.

## Step 2 — Immediately After Merging `staging` → `main`
Once the `staging` code is live on `main`, publish **both** full hardened rule files from this folder in the Firebase Console:

1. **Realtime Database → Rules → Publish:** paste the full contents of [`firebase/database.rules.json`](./database.rules.json)
   - Enables the hardened `bland/world/lock` (`dayNum` clock validation), `bland/state/$uid`, `bland/pub/$uid`, `specQuizBoard/$uid`, and `bland/exp/$uid` (`moves <= 10`) rules.
2. **Firestore Database → Rules → Publish:** paste the full contents of [`firebase/firestore.rules`](./firestore.rules)
   - Enables the hardened nickname (`nickPending`), `yearBy`, `coins <= 100000`, and `xp <= 500000` validation rules.
