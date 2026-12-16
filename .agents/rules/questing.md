---
trigger: model_decision
description: Breadventure Land (breadventure/) — the revision game, its engine and securing rules, World Map, missions, items, Stats, Flashcards integration. Use when editing game mechanics or visuals in breadventure/.
---
# Breadventure Land (`breadventure/`)

**Owner Chat: Breadventure Land** — owns `/breadventure/` (**game mechanics, engine & visuals ONLY**). **Never write or edit questions in `/quiz/`** — load question data read-only from `/quiz/questions*.js` + `/quiz/gens.js` and shared libraries from `/js/`.

## Role in the site learning strategy & research principles
- Owns **Layer 3 (application, misconception busting & spaced proof)** alongside plain Practice (`practice.html`):
  - **Desirable Difficulties & Distributed Practice (Bjork):** Two-different-days securing + 21-day rust decay prove durable retention; immediate **Second Wind** retries are intentionally *excluded* from securing so short-term correction doesn't fake long-term mastery.
  - **Interleaving & Scaffolding:** `buildMission` mixes ready-to-secure → rusty → missed → new and climbs L1 → L2 → L3.
  - **Misconception Refutation & Transfer:** Plausible misconception distractors + elaborative feedback; Option A caps flashcards at half of securing so quiz questions prove AO2/AO3 transfer.

## Names (the user's)
- The whole revision game is **Breadventure Land** (character hub = **My Adventurer**, `adventurer-home.html`; map page = **World Map**, `adventurer-map.html`). Starting safe-spot in the story/map = **the Cakelab** (`7,4`).
  The mascot is the Professor; the dragon is Crumbmaw. One shared world, no classes, ≤ ~5 players at once.
- Pixel art is drawn in code (sprite grids in `adventurer-shell.js` `ADV.ICONS`, items as layers in `adventurer-pixel.js`). No downloaded assets.
- **Everything must also work without the game**: wherever a point offers "⚔️ Quiz me", also offer "📝 Prove it" (`practice.html?point=KEY`).
- Most numbers (stats, boss health, coins, unlock levels, moves) are Claude's and still untested with real students: change them only if asked.
- The 61 misconceptions (`misconceptions.js`), boss stories and item jokes are first drafts the user hasn't reviewed. Keep jokes school-safe
  (teen-meme words, nothing about bodies or dating, nothing gory). The science in them must stay inside the Double Award spec.

## Pages
- **Breadventure Land (`/breadventure/`):** `index.html` Breadventure Land menu · `adventurer-home.html` My Adventurer · `adventurer-mission.html` missions (10 questions vs a sub-topic's
  misconception; 7 hits defeat it; second wind on missed questions — not recorded) · `adventurer-map.html` World Map · `adventurer-wardrobe.html` · `adventurer-create.html` (look) ·
  `adventurer-stats.html` (percentages only, never totals — the user wants what's to come hidden).
- **Quiz & Practice (`/quiz/` — data owned by Exam Qs, runner UIs owned by MAIN):** `/quiz/practice.html` **Practice** = plain mode, same engine and progress, no game · `/quiz/quiz.html` Quick quiz / Team quiz / Warm-Up · `/quiz/reports.html` (admins: reported questions) · `/quiz/diagram-lab.html`.
- Deep links: `?point=B2.27`, `?sub=B2e`, `?subs=C1a,C2.5&n=15&t=<title>` (5–30 questions; results offer "Another n").
- Plain mode: `localStorage cbs.plain = '1'` (`window.CBSMode`) sends mission deep links to `/quiz/practice.html`.

## Script order (every Breadventure / Practice page and `/Flashcards/`)
`/js/firebase-config.js` → firebase app/auth/firestore/database compat 9.22.2 → `/js/spec.js` → `/quiz/questions.js` → `/quiz/questions-bio.js` → `/quiz/questions-chem.js` → `/quiz/questions-phys.js` → `/quiz/gens.js` →
(`/js/cells.js` + `/js/diagrams.js` on pages that show questions) → `/js/diagq.js` (every page that loads `gens.js`; **never twice**) →
`/js/course.js` (student pages only; not showcase, quiz.html, reports) → `/quiz/cards.js` → `/breadventure/questing-engine.js` → `/breadventure/adventurer-items.js` →
`/breadventure/adventurer-pixel.js` → (`/breadventure/bland.js` on map, Cakelab, To do, admin, showcase) → `/breadventure/adventurer-shell.js` (not on Flashcards or Practice) →
(`/breadventure/misconceptions.js` on mission, Cakelab, showcase).
- **Never redeclare these globals on a page:** `M`, `T`, `MH`, `TH`, `QUESTIONS`, `G`, `R`, `sub`, `AR`, `AN`, `CAT`, `cfg`, `gcd`, `mr`,
  `formula`, `eqGen`, `CALC_IDS`, `EL20`, `CMPDS`, `arList`, `MISCON`, `DG`, `DQ`, `KEYWORDS`.
- **`QE` and `MISCON` are top-level `const`s, not on `window`**: test with `typeof QE !== 'undefined'`.
- `window.QE_PASSIVE = true` before loading = no Firebase (admin console, showcase).

## The engine — `questing-engine.js` (QE)
- **Secured question** = right first time on two different days; a wrong answer drops it back; true/false counts half.
- **Secured spec point** = secured questions + capped secured flashcards ≥ min(4, its question value). Flashcards contribute at most **half** of `need` (`Math.floor(need / 2)`, normally 2 of 4), so flashcards alone cannot secure a spec point — students must prove the rest with quiz questions.
  **Rusty** after 21 days without a correct answer; one correct polishes it. These rules drive trackers, To do, study guides and admin.
- XP 5 / 7 / 10 per right answer at question level 1 / 2 / 3; +20 per secured question; +100 first time a point is secured.
- `buildMission(keys, fill, {n, avoid})`: ready-to-secure → rusty → got wrong → new (~40% L1 / 40% L2 / 20% L3), sorted by level,
  at most 2 diagram questions per 10. Other API: `recordAnswer`, `finishMission`, `picks`, `allSubs`, `pointState(key)`,
  `POINT_QS`, `inst(q)` (generator → concrete question), `onChange`, `report`, `log(icon, msg)`, `tally`, `mark`.
- **Data:** Firestore `users/{uid}.specQuiz` (progress: `q: {id: {c, d, l, n, r}}`, xp, dc per-day counts, cards, weak…),
  `specQuizSummary` (incl. `points: {'B2.27': 's'|'r'|'l'}` for trackers), `users/{uid}.questing` (coins, bag, look, eq, nick,
  best, tally, seen, log). Local copies in localStorage; signed-out progress merges in on sign-in (maxes / unions).
- Board: RTDB `specQuizBoard/{uid}` (self-reported; "most correct" = rolling last 7 days via `d7`, not Monday–Sunday).
- **Names:** a typed adventurer name stays private until the admin approves it (`checkName` rules: 2–16 letters, rude-word lists,
  no staff titles). Leaderboards otherwise use first name + initial.

## Shell, levels and items — `adventurer-shell.js` (ADV), `adventurer-items.js`
- Features unlock by level (`ADV.UNLOCKS`, `ADV.can(id)`): L1 clothes & single-hand items · L2 spells/mana, hats · L3 two-handed items · L4 shop, brews, weekly events ·
  L5 dungeons · L6 shield, helping · L7 fog, the Abandoned Mine → the Underworld. Common/Uncommon non-hat single-hand items, boss drops and Main Character items (the 3 weekly legendaries) have no level limit. Nothing owned is ever taken away.
- Level from XP: **Levels 1–5 uncapped** (early momentum); **Level 6+** graduated spec-point cap (`3` pts for Lv 6, `7` for Lv 7, then `+5`/level on Double Award; `2 / 5 / +4` on Single Award). Stats: Strength (Physics), Health (Biology), Magic (Chemistry) + per level + gear.
  Science affinity: Biology/Chemistry specialists hit matching-science monsters and bosses as hard as Strength; Magic also boosts Patch Up (+1 per 5 Magic) and overnight mana regen (+1 + floor(mag/10) a night).
- Items (`ADV.ITEMS`): `slot` head/top/bottom/shoes/hand, `side`, `two` (two-handed), `r` rarity (**Common · Uncommon · Rare · Lowkey Iconic · Mythic**;
  weekly science items are **Main Character** items), `lv`, `s` science, `str/hp/mag`, `fx` ability, `from`, `d` joke, `dark` (cursed chests).
  A science set (≥ 4 slots from one science; remaining slots can hold anything) = +15% and a coloured glow.
- `ADV.S` = this browser's copy of the map state, owned by one account (`S.owner`; shared school computers reset it).

## Breadventure Land — `bland.js` (BL) + `adventurer-map.html`
- One shared world in RTDB `bland/`: `world` (day, lock, chests, finds, log…), `state/{uid}` (position, health, mana, moves, bonus, camp, brews, personal `chapter`, `beat`, `wrestleDay`…), `pub/{uid}` (public profile incl. `fx`, admin-locked `admin`), and `exp/{uid}` (Chapters 3–11 mainland state; unlocked naturally on live at `S.chapter >= 3` via `CONTINENT_LIVE = true`).
- **Moves happen instantly** (user's rule) except boss fights: camp on a boss square, one attack per move, fought at midnight with everyone camped there (`BL.resolve`, run by the first browser on live after midnight; staging does not run live nights). Walking away refunds the camp. Small monsters = one bank question each. 6 moves on day one, +2 a night (bank up to 4), +1 for the day's first revision; teacher's extra moves in `state.bonus` (`BL.movesOf(st)` = moves + bonus — use it everywhere moves are shown).
- Treasure chests spawn each night, visible through the fog, first to reach one wins it (claimed by transaction), some are mimics.
- Dungeons = floors of bank questions (once a day each); the mine (5 floors) opens the Underworld (rows 17–33, incl. expansion rows 25–33). Flex Lactic roams the surface by date/time (`wrestleDay`). Admin test tools (🧙) run private boss copies.
- The night writes `world` field by field and players' states only in `NIGHT_FIELDS`, so it can't overwrite someone moving at that moment.
- **School Wi-Fi resilience (`js/firebase-config.js` `CBSNet` + `netlify.toml` `/_fb/rtdb/*`, `/_fb/fs/*`):** all `bland.js` reads/writes/transactions and Questing/To-do Firebase calls fall back to same-origin HTTPS REST through Netlify proxies (with Firestore `experimentalAutoDetectLongPolling: true`). When disconnected or a save fails, `adventurer-map.html` stays strictly view-only and surfaces `CBSNet.reportSaveFailure` / `CBSNet.probe()`.

## Flashcards — `/Flashcards/`
- See `.agents/rules/flashcards.md` for full rules (data, permanent IDs, SM-2, Single Award, deep links, and `js/key-words.js`).
- Card secured = Good/Easy on two different days (counts for up to half of a spec point's securing target). Today's cards (≤ 15) done = the day's revision (+1 move, loot).

## Admin pieces for the game
- **Modular Showcase Hub (`/admin/showcase.html` + `/admin/showcase/*.js`):** staging-only (404-blocked on live `cakebreadscience.com` via `netlify.toml` — because all views route through `/admin/showcase.html?view=<id>`, every view inherits the single live 404 block without touching `netlify.toml`!).
  - `admin/showcase.html` = slim router shell + top View Tab Bar; loads `admin/showcase/showcase.css`, `admin/showcase/core.js` (`window.SC` shared art/popup/map/dock helpers), and **lazily loads ONLY the active view script** (cutting image bandwidth ~80% per view!).
  - **6 Focused Views (never bloat `showcase.html` back into a monolith!):**
    - `?view=hub` (`view-hub.js`): Active Decisions Review Queue right at the top (literal visual + Keep/Tweak/Cut + sticky Decisions Bar) + 5 directory cards with live counts. Once an item is approved, promote it into its domain view below and remove it from the Hub queue.
    - `?view=quests` (`view-quests.js`): Count-free full Ch. 1–11 Quest Blueprint Trees + Floating Side-Quest Bubbles (`CBSQuestTree.mount(..., { showCounts: false })`), Lab City's 4 Pokémon-style Plot Gate Quests + 8 Key Items, 3 Multi-Zone Chains, Side Quests, Roamers, 12 Weekly Bounties, 5 Finale Dilemmas & Playthrough Pacing.
    - `?view=maps` (`view-maps.js`): 60×38 Continent Map, Cakeland + Underworld Maps, Lab City 5-District & Y-Depth Inspector, 60 Sub-Places, Zones, Gates, Micro-Shops, Oddities & Coves.
    - `?view=story` (`view-story.js`): Chapters 1–11 Narrative Bible, 18-card Live 1:1 Popup Preview Deck, All 14 Sticky Note Pixel Comics, Approved 16-bit Art Archives.
    - `?view=bestiary` (`view-bestiary.js`): Unified 20-Boss Compendium (Live / Calmed `_down` / Empathy Art audit), Solo Dens & Wild Creatures, 17-Hero GBA Cast & 5-Colour Baron, Roamers, Factions/Guildhalls & 13 Classes, 61 Misconceptions.
    - `?view=gear` (`view-gear.js`): Wearables on character figures, Steeds/Familiars/Charms, Playable Underworld & Mainland Dungeons, Brews/Spells/Weather, Character Creator, Sprites, Rules & Question Bank.
- `/admin/quest-tree.html` = live teacher Quest Progress Tree (`showCounts: true` default in `admin/quest-tree-widget.js`), showing student completion counts & clickable student rosters routed through `CBSNet`.
- Admin → Breadventure Land tab: players, bosses, give extra moves, drop/remove chests, run tonight's night now.
- Admin → Students → a student → "Their character" (gear, bag, map state, last night's report, activity log `users/{uid}.questing.log`).

## Pre-Release Check Status (14 Dec 2026)
- MAIN's 14 Dec pre-release checklist is completed and verified on `staging`: all `breadventure/` writes align with hardened Firestore/RTDB rules (`name <= 40`, `xp/coins` caps, `specQuiz.hide` anti-tamper & admin-unhide sync, UTC+2 `dayNum` guard, zero bare `school` reads), every sign-out scrubs `CBSNet.clearSession()` + Breadventure local/session keys, `admin/quest-tree.html` uses `CBSNet`, bare `GCSE` copy fixed to `IGCSE`, dead helpers removed, and static/link/Playwright suites pass locally.
