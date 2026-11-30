# Cakebread Science

A collection of educational websites for IGCSE Edexcel students, featuring worksheets, interactive tools, flashcards, and games.

**Domain:** https://cakebreadscience.com

## 🌐 Project Structure

This repository contains **two separate educational sites**:

### 1. **Main Site** (Root Directory)
The primary IGCSE Edexcel resources site with printable worksheets (83 total) and curriculum tools.

**Homepage:** `index.html`

#### Folders:
- **`worksheets/`** - Subject-organized printable worksheets
  - `biology/` (18), `chemistry/` (14), `physics/` (31), `maths/` (19), `cross-curricular/` (1)
  - Indexes: `science.html`, `maths.html`, `cross-curricular.html`
  - Standards, naming, print rules and spec coverage: kept in the Claude project notes (see `CLAUDE.md`)

- **`specifications/`** - Interactive curriculum browsers
  - `maths.html` - Mathematics specification navigator
  - `science.html` - Integrated Biology/Chemistry/Physics navigator
  - `biology.html`, `chemistry.html`, `physics.html` - Individual subject navigators
  - All support per-user progress tracking synced to Firebase

- **`Flashcards/`** - Spaced repetition flashcard app
  - Firebase authentication (Google sign-in)
  - SM-2 algorithm for spaced repetition
  - Virtual pet system with gamification
  - Decks: Biology, Chemistry, Physics, Physics Equations
  - `blob-test.html` - Pet testing ground

- **`interactive/`** - Games and interactive tools
  - `chemical-tests/` - Chemical tests reference tool
  - `angle-rules/` - Geometry angle identification game
  - `triangle-solver_3.html` - Triangle solver
  - `organisms/` - Biology organisms classification tool (`game.html` + `gallery.html`)
  - `genetics-game/` - Genetics simulator
  - `food-webs/` - Food Webs tool: demonstration + interactive quiz modes, savanna & garden ecosystems
  - `ecological-pyramids/` - Ecological pyramids tool: 4 ecosystems, numbers/biomass/energy, true linear scale
  - `quadrilaterals/` - Quadrilateral/polygon classification quiz (WIP)

- **`admin/`** - Admin console (restricted access)
  - Firebase-authenticated; visible only to authorized admin emails
  - Flashcard Users tab: user stats (studied, learning, mastered, last access)
  - Spec Progress tab: per-student specification tracking with progress bars
  - Export/restore data backup tools

- **`admin/templates/`** - HTML/CSS templates for creating new worksheets

- **`css/`** - Shared stylesheets
  - `worksheet.css` - Base worksheet styles
  - `maths.css`, `biology.css`, `chemistry.css`, `physics.css` - Subject-specific color overrides
  - `index.css` - Homepage and navigation styles
  - `tracker.css` - Specification tracker styles

### 2. **Elevenstudents** (Separate Site)
A companion educational site with additional resources and games.

**Location:** `Elevenstudents/`
**Homepage:** `Elevenstudents/index.html`

#### Folders:
- **`Games/`** - Educational games with Firebase leaderboards
- **`Maths/`** - Mathematics resources
- **`Simulations/`** - Science simulations
- **`Extras/`** - Hidden/bonus content (`bonus-arcade.html`, `bonus-lab.html`, `adventure.html`, `minigames/`)

---

## 🎨 Design Principles

### Core Philosophy
- **No frameworks, no build tools** - Pure HTML/CSS/JS for maximum portability
- **Print-first design** - Worksheets optimized for A4 printing
- **Modular CSS** - Base styles + subject-specific color overrides
- **Template-based workflow** - Consistent structure across all worksheets

### Subject Color Scheme
- **Maths:** Blue (`#2255cc`)
- **Biology:** Green (`#005e22`)
- **Chemistry:** Red (`#c8001e`)
- **Physics:** Amber (`#d08000`)

### Site Design System (v2.0.0 — Lok)
- **Background:** Cream `#eeeae0`
- **Ink:** Jet black `#111111`
- **Accent:** Forest green `#005e22`
- **Fonts:** Barlow Condensed 900 (headings), Barlow 400/600 (body)
- **Style:** Zero border-radius, flat offset shadows (`3px 3px 0 #111`), unequal-width stripe motif

---

## 📂 File Organization

### Worksheets
```
worksheets/[subject]/[code]_[topic].html            e.g. physics/3b_wave_speed.html
worksheets/[subject]/[code]_[topic]_practice.html   Practice layer (+ _practice_ms.html)
worksheets/[subject]/[code]_[topic]_challenge.html  Challenge layer (+ _challenge_ms.html)
```
Maths keeps its older pattern, e.g. `worksheets/maths/1.1_decimals_sets.html`. Full rules: in the Claude project notes (see `CLAUDE.md`).

### CSS Structure
```
worksheets → ../../css/[subject].css
             ↓
        imports worksheet.css
             ↓
        overrides colors

Practice/Challenge sheets also link css/print-sheet.css
(fixed A4 pages, uses the subject colour variables)
```

### Interactive Tools
```
interactive/
├── [tool-name]/
│   ├── index.html
│   ├── [tool-name].js
│   └── [tool-name].css
```

---

## 🚀 Quick Start

### Adding a New Worksheet
1. Copy a template from `admin/templates/`
2. Save to `worksheets/{subject}/[code]_[topic].html` (naming rules: see `CLAUDE.md`)
3. Update CSS path: `../../css/{subject}.css`
4. Add link to the subject index (`worksheets/science.html`, `maths.html` or `cross-curricular.html`); new sheets go on the test pages first
5. Add to appropriate specification file (`specifications/maths.html` or `specifications/science.html`)

### Creating a New Interactive Tool
1. Create folder in `interactive/[tool-name]/`
2. Build with pure HTML/CSS/JS (no dependencies)
3. Add link to main `index.html` in the Interactive Tools section

### Adding Flashcard Decks
- Place `.apkg` files in `Flashcards/ANKI files/`
- Place media (images, audio) in `Flashcards/media/`
- App parses decks client-side using JSZip + sql.js

---

## 🎮 Flashcards App Features

### Spaced Repetition
- **Algorithm:** SM-2 (SuperMemo 2)
- **Rating:** 1-4 quality scale (Again, Hard, Good, Easy)
- **Stages:** New → Learning → Review → Mastered (21+ day interval)

### Virtual Pet System
- **Evolution:** 6 stages (Egg → Hatchling → Junior → Teen → Adult → Master)
- **Badges:** 6 achievement badges unlock accessories (bronze/silver/gold tiers)
- **Gamification:** Daily streak points, store with food & house items, daily feeding
- **Customization:** Floors, backgrounds, roofs, decorations

### Tech Stack
- **Auth:** Firebase Authentication (Google)
- **Database:** Cloud Firestore + Realtime Database
- **Libraries:** JSZip, sql.js (for .apkg parsing), Chart.js (for progress charts)

---

## 🔐 Admin Console (`admin/`)

Access is restricted to authorized emails (configured in `admin/index.html`).

**Features:**
- View all registered flashcard users and their study statistics
- Monitor specification progress per student/subject
- Export Firebase data backups (JSON)
- Restore data from backups

**Access:** Admin button appears on homepage only for authorized Google accounts.

---

## 🔧 Development Notes

### Git
Git is initialized; commit changes as needed. Line endings may vary (Windows CRLF / Unix LF) — safe to ignore.

### Python Scripts
- `interactive/organisms/download_organism_images.py` - Generates `organisms_data.js` from image files

### Browser Compatibility
- Modern browsers (Chrome, Firefox, Safari, Edge)
- Requires JavaScript enabled
- Print stylesheets optimized for Chrome/Edge

### Admin Emails
Admin access is currently hardcoded in two places:
- `index.html` (homepage admin button visibility)
- `admin/index.html` (admin console auth gate)

Keep these in sync when adding/removing admin users.

---

## 📊 Recent Updates

### 2026-11-30 - v6.0.0 Student Home, Split Lessons, Synthetic Exam Bank & Review Hub
- **3-zone Student Home (`/today/`)**, cross-device synced **Game / Plain mode** switch (`window.CBSMode`), **2-day spaced homework** default with live progress bars, one-click **Start now** revision launch, **Student Guide (`/how-to-use/`)** and site-wide Spotlight Guided Tours
- **Split Lesson architecture**: student-facing **Revision Notes** (`index.html`, Bitesize-style chunked steps, interactive Rolodexes, Single Award filters, micro-checks) separated from teacher **Class Slides** (`deck.html`, projector-verified 32px/28px floor across all decks) across 10 topics including **Physics 8 Astrophysics** (approved & frozen)
- **Synthetic Exam Bank v2.0** (58 original copyright-safe multi-part questions / 324 marks across all 10 lessons, live `diagrams.js` figures, SA+DA vs DA-only badges, CORMS/Show-that/AO3 mark schemes, calm one-at-a-time student UI & stepped projector slides) plus shared 3D PubChem/PDBe molecule library
- **Site-wide sign-in & admin approval gate**, **Admin Misconception & Reteach Radar**, **Outstanding homework** & inactive account cleanup, **Brain Warm-Up** lesson starters, **Family Quiz** on Flashcards, **DIRT** post-test repair, **Research & Design** page (`/research/`), **3D Solar System** & **Run a Cell** interactives (in testing)
- **Staging Review Hub (`/staging-review/`)** with split-screen Comparers for Projector Decks (including **Review All New**), Revision Notes, Worksheets, Flashcards, and Site & Features, plus a staging-only **Y10 Student Simulator** and automated GitHub Actions CI (`check.yml`)

### 2026-11-23 - v5.1.0 Worksheets, Study Guides and Review
- **New worksheets home** with separate KS4 and KS3 lists (opens on the student's year), new sheets for Chemistry topic 1, Biology 1–2 and Physics, mark schemes, greyscale-safe drawings
- **Science (Single Award)** per student, set by the admin: only their course across Questing, Practice, trackers, To do, Flashcards, set work and worksheets
- **219 diagram and graph questions** in the bank; Questing gear with stats, levels, abilities and science sets
- **Study guides**: the admin picks spec points and prints an A4 guide with key words; students see it on To do with Revise buttons (15 questions at a time)
- Admin: Review portal (questions, worksheets, key words), Building the site box, a student's character and activity log, one grouped admin menu; lessons checked and new drafts

### 2026-11-18 - v5.0.0 One Site
- **One spec tracker** for Biology, Chemistry and Physics: every point coloured by what the student has proved (Practice Questions, Questing or Flashcards — the game is optional), their own confidence rating, "Covered in class", and links to practise, flashcards and worksheets; every point has its own link
- **To do** (was My day) lists points to check, nearly secured and gone rusty, with Prove it buttons
- **One sign-in box** on every page; homepage Questing banner and Practice / Flashcards cards; Flashcards redesigned
- Admin: All years teaching view; games fail safe on blocked networks

### 2026-11-17 - v4.1.1 Fix
- My day no longer hangs for students who cleared their Breadventure Land moves, so set work shows up

### 2026-11-17 - v4.1.0 Teaching by Year Group
- **Year groups**, an admin **Teaching** tab (what each year has been taught, and set work: scored tests or practise-until-N-right) and "Set by your teacher" / "Covered in class" on My day
- **Games need sign-in and teacher approval**, with every play logged in the admin console
- A link back to the homepage on every page; 328 new questions (2,133); the Underworld and more in Breadventure Land; two new booklets

### 2026-11-10 - v4.0.0 One Revision Journey
- **Breadventure Land** is a shared world: plan moves, fight bosses together overnight, free the Professor
- **Flashcards feed Cakebread Questing** (XP, Health, mana, coins, loot); the pet is gone; same Google sign-in as the rest of the site
- **My day** revision planner, spec trackers that link every point to its quiz, flashcards and resources, the **Professor** mascot across the site, a rebuilt **admin console** with name approval
- Homepage tidy: Questing banner with Quick quiz + Flashcards, one Spec Trackers page (sciences + maths)

### 2026-11-09 - v3.1.0 Cakebread Questing, Shared Leaderboards & Question Booklets
- **Cakebread Questing** replaces the Spec Quiz: pixel adventurer, Base camp, missions as fights, wardrobe and loot, all on real progress saved to the student's Google account; Breadventure Land map as a preview; Quick quiz for the board
- Shared leaderboards with Google sign-in names for every game, plus a combined `/leaderboards/` page
- Question Booklets page; Google sign-in at the top right of the homepage

### 2026-11-07 - v3.0.0 New Homepage, Spec Quiz & Classroom Games
- New homepage with featured games, interactives by subject and a Resources section
- **Spec Quiz**: 1,805 questions on the whole Double Award spec; solo, team (projector) and Campaign modes with ranks, badges and leaderboards; report-a-question button
- **Elements 1–20**, **What The Cell** and **Type Fast or Perish** games, each with team/projector or online Top 10 modes
- Physics Long Answers, Equations Trainer and Waves linked from the homepage; sitemap fixed

### 2026-06-23 - v2.5.0 Ecology Tools (Food Webs & Ecological Pyramids)
- **Food Webs** rebuilt from placeholder into a finished tool with Demonstration and Interactive (quiz) modes, savanna & garden ecosystems, energy-pyramid view, food-chain tracing, and a "remove a species" knock-on demo
- **Ecological Pyramids** finished and expanded to 4 ecosystems (Grassland, Oak Tree, Sea, Desert), showing the oak's irregular pyramid of numbers and the sea's inverted pyramid of biomass
- Switched pyramids to a true linear scale (~10% per level), single organism per level, kg/joule units, and added a food-chain box diagram under each pyramid
- Removed WIP banners from both tools; homepage footer bumped to v2.5.0

### 2026-06-02 - v2.4.0 Admin Fix, WIP Tools & Housekeeping
- Admin spec progress now reads from the `specProgress` collection directly, falling back to `users.specSubjects`
- Linked `ecological-pyramids` and `quadrilaterals` from the homepage Interactive card
- Deleted orphaned `Elevenstudents/Flashcards/` duplicate and `Flashcards/blob-test.html`

### 2026-05-26 - v2.3.0 Filter Compatibility & Cleanup
- Renamed `Elevenstudents/Secret/` → `Elevenstudents/Extras/`; renamed all secret-* files to neutral names
- Removed dead logo click-counter, cleaned Easter Egg / Konami references from HTML and JS
- Deleted orphaned `Elevenstudents/Flashcards/` duplicate (root `Flashcards/` is the active app)

### 2026-05-01 - v2.2.0 Chemical Tests Tool & Iggy v2
- Added `interactive/chemical-tests/index.html` — interactive Chemical Tests reference tool
- `Elevenstudents/Games/iggy.html` upgraded to Version 2 with 5 difficulty levels

### 2026-03-12 - v2.1.0 Admin Console & Refactor
- Added `admin/` folder with full admin console
- Moved user management out of Flashcards app into admin console
- Admin button on homepage: only visible to authorized accounts
- Specification tracker now syncs `specSubjects` progress summary to Firebase
- Fixed duplicate DOCTYPE declaration in `specifications/science.html`

### 2026-03-10 - v2.0.0 Design Overhaul (Lok)
- Complete visual restyle to "Lok" design system (retro constructivist aesthetic)
- Cream background, jet black ink, forest green accent throughout
- Barlow Condensed 900 headings, zero border-radius, flat offset box-shadows
- Unequal-width stripe motif on hero cards and page headers
- All subject pages, worksheets, flashcards, interactive tools, and Elevenstudents updated
- Subject `theme-color` meta tags corrected per subject (bio/chem/phys/maths)
- Version bumped to 2.0.0

### 2025-02-16 - Pet Visual Overhaul
- Replaced emoji decorations with hand-drawn SVG
- Added animated backgrounds (clouds, stars, moon)
- Enhanced floors with SVG textures
- Added blob shadow and master stage sparkles

### 2025-02-12 - Major Reorganization
- Restructured into 4 main sections (worksheets, specifications, interactive, Flashcards)
- Created new 2x2 hero grid index.html
- Updated all CSS paths

---

## 📝 To-Do

### Immediate
- [x] Finish Food Web Builder — done in v2.5.0 (now the Food Webs tool)
- [x] Finish Ecological Pyramids — done in v2.5.0
- [ ] Finish Quadrilaterals quiz (still WIP)
- [ ] Decide whether to show/hide remaining WIP tools in main nav

### Future Enhancements
- [ ] Create backup strategy for Firebase data
- [ ] Add more interactive tools
- [ ] Expand flashcard decks (Maths, Economics, etc.)
- [ ] Mobile app version of flashcard system
- [ ] Collaborative study features

---

## 📄 License

Educational use only. All content aligned with IGCSE Edexcel curriculum specifications.

---

## 👤 Author

This project is maintained as a personal educational resource collection.

**Last Updated:** November 2026
