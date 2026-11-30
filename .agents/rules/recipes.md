---
trigger: model_decision
description: Personal recipe notebook (/recipes.html) — ONLY load when the user explicitly asks about recipes or /recipes.html. Ignore completely in all Cakebread Science chats.
---
# Recipes (`/recipes.html`) — Style & Conversion Rules

> **IGNORE IN OTHER CHATS:** `/recipes.html` (and `img/recipes/`) is the user's private personal kitchen notebook — **NOT part of Cakebread Science**. Do **not** integrate it into site plans, navigation, homepages, sitemaps, `test.html`, review portals, or `admin/VERSION_HISTORY.md`. Forget about it completely unless the user explicitly asks about recipes.

When the user pastes a recipe website URL, text, or PDF to add to `/recipes.html`, convert it strictly into his style below.

## 1. Measurements (non-negotiable)
- **Use `g` or `ml` for every measured ingredient, step amount, note, and yield.**
- **Never use:** `cups`, `tbsp`, `tsp`, `oz`, `lb`, `inches`, `cans/tins`, `boxes`, `packs`, `handfuls`, `bunches`, `thumbs`, or whole produce/meat (`1 cabbage`, `2 onions`, `4 carrots`, `2 chicken breasts`, `2 salmon fillets`).
- **Round to sensible kitchen numbers** (nearest `5 g`/`5 ml` above 15; `1–10 g` or `0.5 g` for spices/salt; never raw conversions like `1360 g` or `27 ml`).
- **Counted exceptions ONLY where weighing isn't sensible:** whole shell `eggs`, `bay leaves`, `cinnamon stick`, `star anise`, `whole cloves`, `cardamom pods`, `sheets nori`.
- **Unmeasured (`q: null`):** only genuinely "to taste" or garnish items (`salt and black pepper`, `lemon wedges`, `sesame seeds`, `optional: ...`). Never leave main ingredients (butter, oil, onions, garlic, ginger, spinach, herbs) unmeasured.
- **No unscaled counts in `name`:** `recipes.html` has a live serving scaler (`q * factor`), so never write `(about 3 cloves)` or `(2 carrots)` inside `name` where it would break when scaled.

### Standard conversion defaults
| Source | Convert to |
|---|---|
| `1 tsp` / `1 tbsp` liquid (oil, soy, vinegar, juice, sauce) | `5 ml` / `15 ml` |
| `1 tsp` / `1 tbsp` salt | `5 g` / `15 g` |
| `1 tsp` baking powder / baking soda | `4 g` / `5 g` |
| `1 tbsp` flour / cornstarch / breadcrumbs | `8 g` |
| `1 tbsp` sugar / brown sugar / honey / tomato paste | `12 g` / `15 g` / `20 g` / `15 g` |
| `1 tsp` ground spice / dried herb (`½ tsp`, `¼ tsp`) | `3 g` / `2 g` (`1 g`, `0.5 g`) |
| `1` garlic clove / `1` bulb | `5 g` / `50 g` |
| `1` thumb / `1 inch` ginger | `15 g` (`5 cm` = `25 g`) |
| `1` onion (small / medium / large) | `100 g` / `150 g` / `200 g` |
| `1` carrot / courgette / bell pepper / leek | `100 g` / `200 g` / `150 g` / `150 g` |
| `1` medium potato / sweet potato | `150 g` / `250 g` |
| `1` cabbage / cauliflower / pumpkin | `800 g` / `600 g` (`450 g` small, `750 g` large) / `1000 g` |
| `400 g` tin chopped tomatoes / drained beans or chickpeas / drained jackfruit | `400 g` / `240 g` / `250 g` |
| `1` lemon / lime / orange (juiced) | `45 ml` / `30 ml` / `80–100 ml` |
| `1` chicken breast / salmon fillet | `175 g` / `150 g` |
| `1` handful / ½ pack fresh herbs (`1` small bunch) | `15 g` (`20 g`) |
| `1` handful leafy greens (spinach / kale) | `40–50 g` |

## 2. Voice & Wording
- **Strip 100% of recipe-blog prose, stories, and filler.** Never write "In a large heavy-bottomed Dutch oven over medium-high heat, warm the oil until shimmering."
- **Telegraphic, direct, British English:** short imperative steps (`Fry onion 5 min`, `Simmer 15–20 min till thick`, `Season, serve with parsley`).
- **Oven temperatures — fan °C only:** write only the fan oven temperature (e.g. `170 °C fan`, `180 °C fan`, `200 °C fan`). Drop Gas Marks and conventional/no-fan numbers; if a source gives conventional °C only, convert to fan (−20 °C). Pan sizes in `cm` (`23×33 cm`).
- **Keep practical cues & personal notes:** don't drop pan tricks, texture cues (`until seeds pop`, `leaves a clear trail`), serving pairings (`Goes with: …`), or uncertain/optional tweaks (`maybe not`, `?`).

## 3. Data Schema & Technical Rules
- **IDs are permanent:** `localStorage` (`cakebread-recipes-v1`) stores stars and `CHECK` clears against `r.id`. Never rename or reuse an existing `id`.
- **Standalone personal page:** no Cakebread Science banner (`home-link.js`), no Google sign-in / Firebase scripts.
- **Untried web recipes:** add `"CHECK"` to `tags` and include `source: "https://..."` so the user can check the original until cooked and cleared.
- **Categories (`CAT_ORDER`):** `"Breads"`, `"Mains"`, `"Bits"`, `"Dressings"`, `"Pickles"`, `"Preserves"`, `"Meat"`, `"Sweet"`.
- **Visual grouping (optional):** use `{head: "Sauce"}` for sub-sections and `tone: "red" | "green" | "blue" | "warn"` on related ingredient/step groups (e.g. spice mix, optional finish, uncertain tweak).
- **Images:** save dish photos locally to `img/recipes/<id>.jpg` (never hotlink third-party blog URLs) and set `img: "img/recipes/<id>.jpg"`.
- **Before finishing:** syntax-check the inline `<script>` in `recipes.html` with Node, verify zero `cup`/`tbsp`/`tsp`/whole-veg units remain, check 390 px mobile layout, then **always commit and `git push origin staging`** (never leave finished edits local-only; only `MAIN` merges `staging` → `main`).
