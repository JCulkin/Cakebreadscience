/* Cakebread Science — Admin Breadventure Land Quest Tree & Floating Side-Quest Bubbles
   Shared widget used by BOTH /admin/quest-tree.html (live Firebase student data)
   and /admin/showcase.html (interactive teacher preview with realistic sample class data). */
window.CBSQuestTree = (() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ==================== QUEST DEFINITIONS (TREES + FLOATING SIDE QUESTS) ====================
     Every student object passed in has shape:
     { uid, name, nick, year, st (bland/state), exp (bland/exp), game (users.questing) } */
  const hasBeat = (s, k) => {
    const st = s.st || {};
    if (st.beat && st.beat._v) return st.beat[k] != null;
    return !!(st.bBeat && st.bBeat[k]);
  };
  const chOf = s => {
    if (typeof BL !== 'undefined' && BL.chapterOf && s.st && s.st.at) return BL.chapterOf(s.st);
    return (s.st && s.st.chapter) || 0;
  };
  const visited = (s, k) => Array.isArray(s.st && s.st.visited) && s.st.visited.includes(k);
  const seen = (s, k) => !!((s.game && s.game.seen) || {})[k];
  const tally = (s, k) => ((s.game && s.game.tally) || {})[k] || 0;
  const expDone = (s, id) => Array.isArray(s.exp && s.exp.questsDone) && s.exp.questsDone.includes(id);
  const expBoss = (s, id) => Array.isArray(s.exp && s.exp.bossesDefeated) && s.exp.bossesDefeated.includes(id);

  /* Tree 1: Cakeland Main Story (Chapters 1 -> 3) with explicit Chapter Bands */
  const TREE_MAIN = {
    id: 'tree-main',
    title: 'Cakeland Isle · Main Story Tree (Chapters 1 → 3)',
    sub: 'Live now for students · Coloured horizontal bands clearly separate each Chapter; arrows show prerequisites',
    scope: 'live',
    w: 940, h: 468,
    bands: [
      { y: 10, h: 184, label: 'CHAPTER 1 · FREE PROFESSOR CAKE', col: '#15803d', bg: '#f0fdf4' },
      { y: 202, h: 172, label: 'CHAPTER 2 · THE DEEP SEAM & MISCONCEPTIONS', col: '#7c3aed', bg: '#faf5ff' },
      { y: 382, h: 78, label: 'CHAPTER 3 · CROSSING TO THE MAINLAND', col: '#0284c7', bg: '#f0f9ff' }
    ],
    nodes: [
      { id: 'join', x: 500, y: 58, col: '#16a34a', tag: 'CH.1 · START', title: 'Entered Cakelab', sub: 'Joined World Map (7,4)', req: 'None (Entry point)', check: s => !!(s.st && s.st.at) },
      { id: 'k1_spore', x: 230, y: 152, col: '#005e22', tag: 'CH.1 · BIO', title: 'The Spore Lord', sub: 'Key Piece 1 (2,2)', req: 'Entered Cakelab', check: s => hasBeat(s, '2,2') },
      { id: 'k2_golem', x: 500, y: 152, col: '#b45309', tag: 'CH.1 · PHYS', title: 'Granitus Golem', sub: 'Key Piece 2 (11,2)', req: 'Entered Cakelab', check: s => hasBeat(s, '11,2') },
      { id: 'k3_hydra', x: 770, y: 152, col: '#c8001e', tag: 'CH.1 · CHEM', title: 'The Acid Hydra', sub: 'Key Piece 3 (4,7)', req: 'Entered Cakelab', check: s => hasBeat(s, '4,7') },
      { id: 'ch2', x: 500, y: 244, col: '#7c3aed', tag: 'CHAPTER 2 UNLOCKED', title: 'Professor Cake Freed', sub: 'All 3 Key Pieces Held', req: 'Spore Lord + Granitus + Acid Hydra', check: s => chOf(s) >= 2 },
      { id: 'b_superbug', x: 230, y: 332, col: '#005e22', tag: 'CH.2 · BIO', title: 'The Superbug', sub: 'Petri Swamp (3,10)', req: 'Professor Cake Freed (Ch.2)', check: s => hasBeat(s, '3,10') },
      { id: 'b_rustwyrm', x: 500, y: 332, col: '#c8001e', tag: 'CH.2 · CHEM', title: 'The Rust Wyrm', sub: 'Scrap Heap (16,4)', req: 'Professor Cake Freed (Ch.2)', check: s => hasBeat(s, '16,4') },
      { id: 'b_halflife', x: 770, y: 332, col: '#b45309', tag: 'CH.2 · PHYS', title: 'Half-Life Horror', sub: 'Old Reactor (17,6)', req: 'Professor Cake Freed (Ch.2)', check: s => hasBeat(s, '17,6') },
      { id: 'ch3', x: 500, y: 422, col: '#0284c7', tag: 'CHAPTER 3 UNLOCKED', title: 'Ready for Broken Bridge', sub: 'All 3 Ch.2 Bosses Calmed', req: 'Superbug + Rust Wyrm + Half-Life Horror', check: s => chOf(s) >= 3 }
    ],
    edges: [
      ['join', 'k1_spore'], ['join', 'k2_golem'], ['join', 'k3_hydra'],
      ['k1_spore', 'ch2'], ['k2_golem', 'ch2'], ['k3_hydra', 'ch2'],
      ['ch2', 'b_superbug'], ['ch2', 'b_rustwyrm'], ['ch2', 'b_halflife'],
      ['b_superbug', 'ch3'], ['b_rustwyrm', 'ch3'], ['b_halflife', 'ch3']
    ]
  };

  /* Tree 2: Abandoned Mine & Expanded Underworld (Live Now!) */
  const TREE_UNDER = {
    id: 'tree-under',
    title: 'The Abandoned Mine & Underworld Tree (Level 7+ · Ch. 2 Parallel)',
    sub: 'Live now · Unlocks at Level 7 — dig through all 5 Mine floors to open the Lift into the 12-cavern Underworld',
    scope: 'live',
    w: 940, h: 380,
    bands: [
      { y: 10, h: 172, label: 'SURFACE SHAFT · ABANDONED MINE', col: '#92400e', bg: '#fffbeb' },
      { y: 190, h: 182, label: 'THE UNDERWORLD · 12 CAVERNS & MISSING GOGGLE CLUE', col: '#6d28d9', bg: '#f5f3ff' }
    ],
    nodes: [
      { id: 'mine_start', x: 500, y: 56, col: '#92400e', tag: 'LV 7 · MINE', title: 'Entered Abandoned Mine', sub: 'Dug Floor 1+ (12,4)', req: 'Level 7 unlocked', check: s => !!(s.st && ((s.st.depth && s.st.depth['12,4'] > 0) || s.st.under || seen(s, 'd:12,4'))) },
      { id: 'under_open', x: 500, y: 144, col: '#6d28d9', tag: 'FLOOR 5 CLEAR', title: 'Underworld Lift Unlocked', sub: 'Broke through to (9,19)', req: 'Cleared all 5 Mine floors', check: s => !!(s.st && s.st.under) },
      { id: 'uw_vent', x: 155, y: 244, col: '#b45309', tag: 'CH.2 CLUE', title: 'First-Lab Vent Pipe', sub: 'Cake\'s Goggle & Conduit (13,23)', req: 'Underworld Lift Unlocked', check: s => visited(s, '13,23') },
      { id: 'uw_magmaw', x: 325, y: 244, col: '#ea580c', tag: 'MYTHIC · PHYS', title: 'Magmaw', sub: 'Lava Lake Boss (18,21)', req: 'Underworld Lift Unlocked', check: s => hasBeat(s, '18,21') },
      { id: 'uw_kraken', x: 495, y: 244, col: '#c8001e', tag: 'MYTHIC · CHEM', title: 'The Crude Kraken', sub: 'Sunless Lake Boss (4,22)', req: 'Underworld Lift Unlocked', check: s => hasBeat(s, '4,22') },
      { id: 'uw_bonelib', x: 665, y: 244, col: '#005e22', tag: 'DUNGEON · BIO', title: 'The Bone Library', sub: 'Cleared 3 Floors (9,23)', req: 'Underworld Lift Unlocked', check: s => seen(s, 'd:9,23') },
      { id: 'uw_crystal', x: 835, y: 244, col: '#0284c7', tag: 'DUNGEON · CHEM', title: 'The Crystal Vault', sub: 'Cleared 3 Floors (11,17)', req: 'Underworld Lift Unlocked', check: s => seen(s, 'd:11,17') },
      { id: 'uw_springs', x: 155, y: 332, col: '#0f766e', tag: 'SAFE CAMP', title: 'Thermal Springs Camp', sub: 'Reached Rows 26–29 (16,26)', req: 'Underworld Lift Unlocked', check: s => visited(s, '16,26') || visited(s, '17,27') || visited(s, '18,27') || visited(s, '16,29') }
    ],
    edges: [
      ['mine_start', 'under_open'],
      ['under_open', 'uw_vent'], ['under_open', 'uw_magmaw'], ['under_open', 'uw_kraken'],
      ['under_open', 'uw_bonelib'], ['under_open', 'uw_crystal'], ['uw_vent', 'uw_springs']
    ]
  };

  /* Tree 3: COMPLETE Chapters 3–11 Mainland Continent Arc (Every Future Main Quest Mapped by Chapter!) */
  const TREE_MAINLAND = {
    id: 'tree-mainland',
    title: 'Mainland Continent · Full Chapters 3 → 11 Story Tree (All Future Quests)',
    sub: 'Tracked via bland/exp once CONTINENT_LIVE is enabled — every chapter from Lab City Gates to the Crumbmaw Finale',
    scope: 'exp',
    w: 940, h: 668,
    bands: [
      { y: 10,  h: 170, label: 'CHAPTER 3 · BROKEN BRIDGE, LAB CITY WALLS & CAKE CONFRONTATION', col: '#0284c7', bg: '#f0f9ff' },
      { y: 188, h: 104, label: 'CHAPTERS 4–5 · RING 1 BIOMES & PREFECT VANCE AMBUSH', col: '#15803d', bg: '#f0fdf4' },
      { y: 300, h: 104, label: 'CHAPTERS 6–8 · RING 2 FRONTIER & GUILD RANK 3 SPECIALIST', col: '#b45309', bg: '#fffbeb' },
      { y: 412, h: 104, label: 'CHAPTERS 9–10 · RING 3 PEAKS & THE SYLLABUS (LORD ROTE)', col: '#dc2626', bg: '#fef2f2' },
      { y: 524, h: 136, label: 'CHAPTER 11 · BURIED FIRST LAB, 5 DILEMMAS & GRAND FINALE', col: '#7c3aed', bg: '#faf5ff' }
    ],
    nodes: [
      // Chapter 3
      { id: 'exp_enter', x: 500, y: 56, col: '#0284c7', tag: 'CH.3 · CROSSING', title: 'Crossed Broken Bridge', sub: 'Entered Mainland (20,28)', req: 'Chapter 3 + Brass Conduit', check: s => !!(s.exp && Array.isArray(s.exp.visited) && s.exp.visited.length > 3) },
      { id: 'exp_cake', x: 260, y: 142, col: '#b45309', tag: 'CH.3 · STORY', title: 'Confronted Prof. Cake', sub: 'Missing Goggle Reveal (28,17)', req: 'Crossed Broken Bridge', check: s => expDone(s, 'cake_partner') },
      { id: 'exp_gates', x: 500, y: 142, col: '#6d28d9', tag: 'CH.3 · HUB', title: 'Lab City 4 Gates (All 4)', sub: 'W · N · E (3 cm) · S Cleared', req: 'Crossed Broken Bridge', check: s => { const g = (s.exp && s.exp.cityGates) || {}; return !!(g.west && g.north && g.east && g.south); } },
      { id: 'exp_guild1', x: 740, y: 142, col: '#0f766e', tag: 'CH.3 · GUILD', title: 'Joined a Science Guild', sub: 'Compost / Periodic / Newtonian', req: 'Entered Lab City', check: s => { const g = (s.exp && s.exp.guilds) || {}; return Object.values(g).some(v => v >= 1); } },
      // Chapters 4-5
      { id: 'exp_mito', x: 170, y: 246, col: '#005e22', tag: 'CH.4 · BIO', title: 'Misplaced Mitochondrion', sub: 'Deep Fungal Woods (15,15)', req: 'Lab City West Gate', check: s => expBoss(s, 'mito') },
      { id: 'exp_penta', x: 385, y: 246, col: '#0284c7', tag: 'CH.4 · CHEM', title: 'The Pentahydrate', sub: 'CuSO₄ Shallows (45,25)', req: 'Lab City South Gate', check: s => expBoss(s, 'pentahydrate') },
      { id: 'exp_mayor', x: 600, y: 246, col: '#b45309', tag: 'CH.5 · PHYS', title: 'The Late Mayor', sub: 'Clockfields (44,18)', req: 'Lab City East Gate (3 cm)', check: s => expBoss(s, 'mayor') },
      { id: 'exp_vance', x: 815, y: 246, col: '#dc2626', tag: 'CH.5 · RIVAL', title: 'Saved Prefect Vance', sub: 'Clockfields Ambush (35,15)', req: 'Lab City East Gate', check: s => expDone(s, 'vance_ally') },
      // Chapters 6-8
      { id: 'exp_stoma', x: 170, y: 358, col: '#005e22', tag: 'CH.6 · BIO', title: 'The Sunken Stoma', sub: 'Old Mini Greenhouse (9,17)', req: 'Gate 3 (Bramble Wall)', check: s => expBoss(s, 'stoma') },
      { id: 'exp_fluff', x: 385, y: 358, col: '#0f766e', tag: 'CH.7 · BIO', title: 'Sir Fluffington IV', sub: 'Osmosis Fjord (11,32)', req: 'Gate 4 (Brackish Sluice)', check: s => expBoss(s, 'fluffington') },
      { id: 'exp_halides', x: 600, y: 358, col: '#c8001e', tag: 'CH.7 · CHEM', title: 'The Halide Bullies', sub: 'Alkali Flats (45,32)', req: 'Soft Gate 5 (Alkali Mist)', check: s => expBoss(s, 'halides') },
      { id: 'exp_guild3', x: 815, y: 358, col: '#7c3aed', tag: 'CH.8 · CLASS', title: 'Guild Rank 3 Specialist', sub: 'Unlocked 1 of 13 Classes', req: '100+ Guild Reputation', check: s => { const g = (s.exp && s.exp.guilds) || {}; return Object.values(g).some(v => v >= 3); } },
      // Chapters 9-10
      { id: 'exp_compass', x: 170, y: 470, col: '#b45309', tag: 'CH.9 · PHYS', title: 'North-Pole Monolith', sub: 'Magnetic Badlands (54,17)', req: 'Gate 6 (Granite Ridge)', check: s => expBoss(s, 'compass') },
      { id: 'exp_perpetual', x: 385, y: 470, col: '#7c3aed', tag: 'CH.9 · PHYS', title: 'Perpetual-Motion Golem', sub: 'Prism Peaks (55,22)', req: 'Gate 7 (Prism Switchbacks)', check: s => expBoss(s, 'perpetual') },
      { id: 'exp_reverb', x: 600, y: 470, col: '#ea580c', tag: 'CH.10 · PHYS', title: 'The Infinite Reverb', sub: 'Echo Canyons (50,30)', req: 'Gate 7 (Prism Switchbacks)', check: s => expBoss(s, 'reverb') },
      { id: 'exp_invig', x: 815, y: 470, col: '#dc2626', tag: 'CH.10 · BOSS', title: '90-Minute Invigilator', sub: 'The Syllabus (24,4)', req: 'Gate 8 (Rank 3 / Obsidian)', check: s => expBoss(s, 'timer90') },
      // Chapter 11 Finale
      { id: 'exp_firstlab', x: 250, y: 586, col: '#7c3aed', tag: 'CH.11 · VAULT', title: 'Buried First Lab', sub: 'M.A.R.V.-42 Hatch (28,19)', req: 'Vance Ally + Ring 3 Cleared', check: s => ((s.exp && s.exp.firstLabStage) || 0) >= 2 },
      { id: 'exp_2lab', x: 500, y: 586, col: '#b45309', tag: 'CH.11 · 5 CHOICES', title: 'THE SECOND LAB Plaque', sub: 'All 5 Dilemmas Decided', req: 'Buried First Lab Unlocked', check: s => Object.keys((s.exp && s.exp.dilemmas) || {}).length >= 5 },
      { id: 'exp_finale', x: 750, y: 586, col: '#ea580c', tag: 'CH.11 · FINALE', title: 'Crumbmaw Awakened', sub: 'Pre-Spec Trio Re-Linked!', req: 'First Lab + 5 Dilemmas', check: s => expDone(s, 'crumbmaw_awakened') }
    ],
    edges: [
      ['exp_enter', 'exp_cake'], ['exp_enter', 'exp_gates'], ['exp_enter', 'exp_guild1'],
      ['exp_gates', 'exp_mito'], ['exp_gates', 'exp_penta'], ['exp_gates', 'exp_mayor'], ['exp_gates', 'exp_vance'],
      ['exp_mito', 'exp_stoma'], ['exp_mito', 'exp_fluff'], ['exp_penta', 'exp_halides'], ['exp_guild1', 'exp_guild3'],
      ['exp_mayor', 'exp_compass'], ['exp_halides', 'exp_perpetual'], ['exp_halides', 'exp_reverb'], ['exp_guild3', 'exp_invig'],
      ['exp_compass', 'exp_firstlab'], ['exp_perpetual', 'exp_firstlab'], ['exp_reverb', 'exp_firstlab'], ['exp_invig', 'exp_firstlab'],
      ['exp_firstlab', 'exp_2lab'], ['exp_2lab', 'exp_finale']
    ]
  };

  /* Tree 4: Multi-Zone Quest Chains (#4–#9) — Step-by-Step Connected Horizontal Chains */
  const chainAt = (s, cid, step) => (((s.exp && s.exp.chains && s.exp.chains[cid]) || 0) >= step) || expDone(s, cid);
  const TREE_CHAINS = {
    id: 'tree-chains',
    title: 'Mainland Multi-Zone Quest Chains (#4–#9 · Step-by-Step Trees)',
    sub: 'All 6 approved Pokémon / WoW / Stardew multi-biome chains — horizontal arrows trace each step from start to reward',
    scope: 'exp',
    w: 980, h: 648,
    bands: [
      { y: 10,  h: 98, label: 'CHAIN 4 · ONE SCIENTIST\'S BEAKER (5-BIOME TRADING SWAP · +140c)', col: '#16a34a', bg: '#f0fdf4' },
      { y: 116, h: 98, label: 'CHAIN 5 · DR. SNELL\'S SEVEN-BEAM ALIGNMENT (OPTICS · PRISM HELMET)', col: '#0284c7', bg: '#f0f9ff' },
      { y: 222, h: 98, label: 'CHAIN 6 · CASE OF THE PHANTOM 4-MINUTE THIEF (DETECTIVE · CLOCK BOOTS)', col: '#7c3aed', bg: '#faf5ff' },
      { y: 328, h: 98, label: 'CHAIN 7 · WHO SALTED OSMOSIS FJORD? (BIO-CHEM FORENSIC · +115c)', col: '#0d9488', bg: '#f0fdfa' },
      { y: 434, h: 98, label: 'CHAIN 8 · THE SUBLIMATING PARCEL RUN (FRAGILE COURIER · +110c)', col: '#0369a1', bg: '#eff6ff' },
      { y: 540, h: 98, label: 'CHAIN 9 · HOT FRACTIONAL ESPRESSO EXPRESS (C4b RELAY · LAB TOWEL)', col: '#b45309', bg: '#fffbeb' }
    ],
    nodes: [
      // Chain 4 (5 stops)
      { id: 'c4_1', x: 104, y: 68, col: '#16a34a', tag: 'CH.4 · STEP 1', title: 'Soggy Celery Stick', sub: 'Sal\'s Brine Barrel (9,31)', req: 'Reach Osmosis Fjord', check: s => chainAt(s, 'swap5', 1) },
      { id: 'c4_2', x: 296, y: 68, col: '#16a34a', tag: 'CH.4 · STEP 2', title: 'Pure Osmotic Sap', sub: 'Trade w/ Dr. Moss (8,16)', req: 'Soggy Celery Stick', check: s => chainAt(s, 'swap5', 2) },
      { id: 'c4_3', x: 488, y: 68, col: '#16a34a', tag: 'CH.4 · STEP 3', title: 'Hydrocarbon Wax Seal', sub: 'Distilla\'s Café (42,28)', req: 'Pure Osmotic Sap', check: s => chainAt(s, 'swap5', 3) },
      { id: 'c4_4', x: 680, y: 68, col: '#16a34a', tag: 'CH.4 · STEP 4', title: 'True 1.00 m Bob', sub: 'Tock\'s Windmill (39,17)', req: 'Hydrocarbon Wax Seal', check: s => chainAt(s, 'swap5', 4) },
      { id: 'c4_5', x: 872, y: 68, col: '#15803d', tag: 'REWARD · +140c', title: 'Dr. Snell\'s Loop Done', sub: 'Prism Peaks (56,25)', req: 'True 1.00 m Pendulum Bob', check: s => chainAt(s, 'swap5', 5) },
      // Chain 5 (4 stops)
      { id: 'c5_1', x: 134, y: 174, col: '#0284c7', tag: 'CH.5 · STEP 1', title: 'Meet Dr. Snell', sub: 'Spectrum Overlook (56,25)', req: 'Reach Prism Peaks', check: s => chainAt(s, 'snell7', 1) },
      { id: 'c5_2', x: 370, y: 174, col: '#0284c7', tag: 'CH.5 · STEP 2', title: 'Polish UV Mirror', sub: 'Ultraviolet Crag (54,21)', req: 'Measured Snell\'s Helmet', check: s => chainAt(s, 'snell7', 2) },
      { id: 'c5_3', x: 606, y: 174, col: '#0284c7', tag: 'CH.5 · STEP 3', title: 'Align TIR Prism', sub: 'Fault-Line Pass (47,21)', req: 'Polished Incidence Mirror', check: s => chainAt(s, 'snell7', 3) },
      { id: 'c5_4', x: 842, y: 174, col: '#0369a1', tag: 'REWARD · HELM', title: '7-Colour Valley Beam', sub: 'Equilibrium Valley (21,12)', req: 'Aligned Quartz TIR Prism', check: s => chainAt(s, 'snell7', 4) },
      // Chain 6 (4 stops)
      { id: 'c6_1', x: 134, y: 280, col: '#7c3aed', tag: 'CH.6 · CLUE 1', title: 'Red-Ink Prints', sub: 'Grand Clocktower (42,16)', req: 'Lab City East Gate', check: s => chainAt(s, 'clockthief', 1) },
      { id: 'c6_2', x: 370, y: 280, col: '#7c3aed', tag: 'CH.6 · CLUE 2', title: 'Calibration Ledgers', sub: 'Guild Assay Office (30,14)', req: 'Red-Ink Fingerprints', check: s => chainAt(s, 'clockthief', 2) },
      { id: 'c6_3', x: 606, y: 280, col: '#7c3aed', tag: 'CH.6 · CLUE 3', title: '4-Min Brisk Dispatch', sub: 'Clock Telegraph (32,14)', req: 'Checked Year 0 Serial', check: s => chainAt(s, 'clockthief', 3) },
      { id: 'c6_4', x: 842, y: 280, col: '#6d28d9', tag: 'REWARD · BOOTS', title: 'Confront Margin', sub: 'Beige Exam Hall (29,4)', req: 'Intercepted Dispatch', check: s => chainAt(s, 'clockthief', 4) },
      // Chain 7 (4 stops)
      { id: 'c7_1', x: 134, y: 386, col: '#0d9488', tag: 'CH.7 · CLUE 1', title: 'Flaccid Turnip Patch', sub: 'Osmosis Fjord (10,25)', req: 'Reach Osmosis Fjord', check: s => chainAt(s, 'fjordbrine', 1) },
      { id: 'c7_2', x: 370, y: 386, col: '#0d9488', tag: 'CH.7 · CLUE 2', title: 'Salinity Gradient', sub: 'Lighthouse (9,31)', req: 'Tested Plasmolysed Cells', check: s => chainAt(s, 'fjordbrine', 2) },
      { id: 'c7_3', x: 606, y: 386, col: '#0d9488', tag: 'CH.7 · CLUE 3', title: 'Rusted Brine Valve', sub: 'Moss-Brook Bend (15,21)', req: 'Mapped Bay Salinity', check: s => chainAt(s, 'fjordbrine', 3) },
      { id: 'c7_4', x: 842, y: 386, col: '#0f766e', tag: 'REWARD · +115c', title: 'Seal Valve w/ Baron', sub: 'Periodic Hall (41,24)', req: 'Found Year 0 Brine Valve', check: s => chainAt(s, 'fjordbrine', 4) },
      // Chain 8 (3 stops)
      { id: 'c8_1', x: 180, y: 492, col: '#0369a1', tag: 'CH.8 · LEG 1', title: 'Pack 4 kg Dry Ice', sub: 'Sublimation Crags (15,10)', req: 'Reach Northern Highlands', check: s => chainAt(s, 'dryicerun', 1) },
      { id: 'c8_2', x: 490, y: 492, col: '#0369a1', tag: 'CH.8 · LEG 2', title: 'Glacial Melt Jacket', sub: 'Equilibrium Valley (21,12)', req: 'Packed Dry-Ice Core', check: s => chainAt(s, 'dryicerun', 2) },
      { id: 'c8_3', x: 800, y: 492, col: '#1d4ed8', tag: 'REWARD · +110c', title: 'Cool Bathhouse Boiler', sub: 'Bunsen Bathhouse (25,19)', req: 'Chilled Flask in Valley', check: s => chainAt(s, 'dryicerun', 3) },
      // Chain 9 (3 stops)
      { id: 'c9_1', x: 180, y: 598, col: '#b45309', tag: 'CH.9 · LEG 1', title: '3 Coffee Fractions', sub: 'Distilla\'s Café (42,28)', req: 'Reach Cracking Oil-Fields', check: s => chainAt(s, 'espressopost', 1) },
      { id: 'c9_2', x: 490, y: 598, col: '#b45309', tag: 'CH.9 · LEG 2', title: 'Light Roast to Tock', sub: 'Pendulum Windmill (39,17)', req: '3 Fractional Flasks', check: s => chainAt(s, 'espressopost', 2) },
      { id: 'c9_3', x: 800, y: 598, col: '#92400e', tag: 'REWARD · TOWEL', title: 'Bitumen Cocoa Stop', sub: 'Mayor\'s Town Hall (26,14)', req: 'Delivered Light Roast', check: s => chainAt(s, 'espressopost', 3) }
    ],
    edges: [
      ['c4_1', 'c4_2'], ['c4_2', 'c4_3'], ['c4_3', 'c4_4'], ['c4_4', 'c4_5'],
      ['c5_1', 'c5_2'], ['c5_2', 'c5_3'], ['c5_3', 'c5_4'],
      ['c6_1', 'c6_2'], ['c6_2', 'c6_3'], ['c6_3', 'c6_4'],
      ['c7_1', 'c7_2'], ['c7_2', 'c7_3'], ['c7_3', 'c7_4'],
      ['c8_1', 'c8_2'], ['c8_2', 'c8_3'],
      ['c9_1', 'c9_2'], ['c9_2', 'c9_3']
    ]
  };

  /* Tree 0 (THE PROPER BIG TREE): Unified Ch. 1 -> Ch. 11 Master Progression Tree — EVERYTHING tied together! */
  const hasCityGate = (s, dir) => !!(s.exp && s.exp.cityGates && s.exp.cityGates[dir]);
  const TREE_MASTER = {
    id: 'tree-master',
    title: 'Breadventure Land · Complete Unified Progression Tree (Chapters 1 → 11)',
    sub: 'Everything tied together in ONE continuous tree — Cakeland Ch.1–2 + Underworld Goggle/Conduit → Broken Bridge → All 4 Lab City Plot Gates → Ring 1–3 Bosses → Chains #4–#9 & Specimen Hall → Crumbmaw Finale! Click any node to highlight its connected path.',
    scope: 'all',
    w: 1080, h: 1456,
    bands: [
      { y: 10,   h: 184, label: 'CHAPTER 1 · CAKELAND ISLE — FREE PROFESSOR CAKE', col: '#15803d', bg: '#f0fdf4' },
      { y: 202,  h: 268, label: 'CHAPTER 2 · DEEP SEAM MISCONCEPTIONS + PARALLEL UNDERWORLD (LV 7+)', col: '#7c3aed', bg: '#faf5ff' },
      { y: 478,  h: 196, label: 'CHAPTER 3 · BROKEN BRIDGE, LAB CITY WALLS & ALL 4 PLOT GATES', col: '#0284c7', bg: '#f0f9ff' },
      { y: 682,  h: 200, label: 'CHAPTERS 4–5 · RING 1 BIOMES, VANCE AMBUSH, SPECIMEN HALL & EARLY CHAINS', col: '#16a34a', bg: '#f0fdf4' },
      { y: 890,  h: 200, label: 'CHAPTERS 6–8 · RING 2 FRONTIER, TRADING/FORENSIC CHAINS & GUILD RANK 3', col: '#b45309', bg: '#fffbeb' },
      { y: 1098, h: 126, label: 'CHAPTERS 9–10 · RING 3 PEAKS, DR. SNELL & THE SYLLABUS (LORD ROTE)', col: '#dc2626', bg: '#fef2f2' },
      { y: 1232, h: 208, label: 'CHAPTER 11 · BURIED FIRST LAB, 5 DILEMMAS & CRUMBMAW GRAND FINALE', col: '#6d28d9', bg: '#f5f3ff' }
    ],
    nodes: [
      // Band 1: Chapter 1
      { id: 'join', x: 534, y: 68, col: '#16a34a', tag: 'CH.1 · START', title: 'Entered Cakelab', sub: 'Joined World Map (7,4)', req: 'Entry point', check: s => !!(s.st && s.st.at) },
      { id: 'k1_spore', x: 276, y: 154, col: '#005e22', tag: 'CH.1 · BIO', title: 'The Spore Lord', sub: 'Key Piece 1 (2,2)', req: 'Entered Cakelab', check: s => hasBeat(s, '2,2') },
      { id: 'k2_golem', x: 534, y: 154, col: '#b45309', tag: 'CH.1 · PHYS', title: 'Granitus Golem', sub: 'Key Piece 2 (11,2)', req: 'Entered Cakelab', check: s => hasBeat(s, '11,2') },
      { id: 'k3_hydra', x: 792, y: 154, col: '#c8001e', tag: 'CH.1 · CHEM', title: 'The Acid Hydra', sub: 'Key Piece 3 (4,7)', req: 'Entered Cakelab', check: s => hasBeat(s, '4,7') },
      // Band 2: Chapter 2 + Parallel Underworld
      { id: 'ch2', x: 276, y: 260, col: '#7c3aed', tag: 'CHAPTER 2 UNLOCK', title: 'Professor Cake Freed', sub: 'All 3 Key Pieces Held', req: 'Spore Lord + Granitus + Acid Hydra', check: s => chOf(s) >= 2 },
      { id: 'mine_start', x: 792, y: 260, col: '#92400e', tag: 'LV 7 · PARALLEL', title: 'Abandoned Mine', sub: 'Dug Shaft Floors (12,4)', req: 'Level 7 unlocked', check: s => !!(s.st && ((s.st.depth && s.st.depth['12,4'] > 0) || s.st.under || seen(s, 'd:12,4'))) },
      { id: 'b_superbug', x: 104, y: 346, col: '#005e22', tag: 'CH.2 · BIO', title: 'The Superbug', sub: 'Petri Swamp (3,10)', req: 'Professor Cake Freed', check: s => hasBeat(s, '3,10') },
      { id: 'b_rustwyrm', x: 276, y: 346, col: '#c8001e', tag: 'CH.2 · CHEM', title: 'The Rust Wyrm', sub: 'Scrap Heap (16,4)', req: 'Professor Cake Freed', check: s => hasBeat(s, '16,4') },
      { id: 'b_halflife', x: 448, y: 346, col: '#b45309', tag: 'CH.2 · PHYS', title: 'Half-Life Horror', sub: 'Old Reactor (17,6)', req: 'Professor Cake Freed', check: s => hasBeat(s, '17,6') },
      { id: 'under_open', x: 792, y: 346, col: '#6d28d9', tag: 'FLOOR 5 CLEAR', title: 'Underworld Lift Open', sub: '12 Caverns Beneath (9,19)', req: 'Cleared all 5 Mine floors', check: s => !!(s.st && s.st.under) },
      { id: 'uw_vent', x: 620, y: 432, col: '#b45309', tag: 'CH.2 KEY CLUE', title: 'Cake\'s Goggle & Conduit', sub: 'First-Lab Vent Pipe (13,23)', req: 'Underworld Lift Open', check: s => visited(s, '13,23') },
      { id: 'uw_magmaw', x: 792, y: 432, col: '#ea580c', tag: 'MYTHIC · PHYS', title: 'Magmaw', sub: 'Lava Lake Boss (18,21)', req: 'Underworld Lift Open', check: s => hasBeat(s, '18,21') },
      { id: 'uw_kraken', x: 964, y: 432, col: '#c8001e', tag: 'MYTHIC · CHEM', title: 'The Crude Kraken', sub: 'Sunless Lake Boss (4,22)', req: 'Underworld Lift Open', check: s => hasBeat(s, '4,22') },
      // Band 3: Chapter 3 — Mainland Crossing & Lab City 4 Plot Gates
      { id: 'ch3', x: 448, y: 536, col: '#0284c7', tag: 'CHAPTER 3 · CROSS', title: 'Broken Bridge Repaired', sub: 'Entered Mainland (20,28)', req: 'All 3 Ch.2 Bosses + Brass Conduit', check: s => chOf(s) >= 3 },
      { id: 'exp_cake', x: 706, y: 536, col: '#b45309', tag: 'CH.3 · STORY', title: 'Confronted Prof. Cake', sub: 'Goggle Reveal (28,17)', req: 'Broken Bridge Repaired', check: s => expDone(s, 'cake_partner') },
      { id: 'exp_guild1', x: 924, y: 536, col: '#0f766e', tag: 'CH.3 · GUILD', title: 'Joined a Science Guild', sub: 'Compost / Periodic / Newtonian', req: 'Entered Lab City', check: s => Object.values((s.exp && s.exp.guilds) || {}).some(v => v >= 1) },
      { id: 'gate_w', x: 150, y: 632, col: '#16a34a', tag: 'PLOT GATE W', title: 'Lab City West Gate', sub: 'Weed Check → Fungal Woods', req: 'Broken Bridge Repaired', check: s => hasCityGate(s, 'west') },
      { id: 'gate_s', x: 376, y: 632, col: '#dc2626', tag: 'PLOT GATE S', title: 'Lab City South Gate', sub: 'pH 7 Kit → CuSO₄ Shallows', req: 'Broken Bridge Repaired', check: s => hasCityGate(s, 'south') },
      { id: 'gate_e', x: 602, y: 632, col: '#d97706', tag: 'PLOT GATE E', title: 'Lab City East Gate', sub: '3 cm Hinge → Clockfields', req: 'Confronted Prof. Cake', check: s => hasCityGate(s, 'east') },
      { id: 'gate_n', x: 828, y: 632, col: '#4f46e5', tag: 'PLOT GATE N', title: 'Lab City North Gate', sub: 'Form 42-B → Valley / North', req: 'Form 42-B Triplicate Kit', check: s => hasCityGate(s, 'north') },
      // Band 4: Chapters 4-5 — Ring 1 Bosses, Vance & Early Chains
      { id: 'exp_mito', x: 150, y: 742, col: '#005e22', tag: 'CH.4 · BIO BOSS', title: 'Misplaced Mitochondrion', sub: 'Deep Fungal Woods (15,15)', req: 'Lab City West Gate', check: s => expBoss(s, 'mito') },
      { id: 'exp_penta', x: 376, y: 742, col: '#0284c7', tag: 'CH.4 · CHEM BOSS', title: 'The Pentahydrate', sub: 'CuSO₄ Shallows (45,25)', req: 'Lab City South Gate', check: s => expBoss(s, 'pentahydrate') },
      { id: 'exp_mayor', x: 560, y: 742, col: '#b45309', tag: 'CH.5 · PHYS BOSS', title: 'The Late Mayor', sub: 'Clockfields (44,18)', req: 'Lab City East Gate', check: s => expBoss(s, 'mayor') },
      { id: 'exp_vance', x: 744, y: 742, col: '#dc2626', tag: 'CH.5 · RIVAL', title: 'Saved Prefect Vance', sub: 'Clockfields Ambush (35,15)', req: 'Lab City East Gate', check: s => expDone(s, 'vance_ally') },
      { id: 'chain_8', x: 944, y: 742, col: '#0369a1', tag: 'CHAIN 8 · COURIER', title: 'Sublimating Parcel Run', sub: 'Crags → Valley → Bathhouse', req: 'Lab City North Gate', check: s => expDone(s, 'dryicerun') },
      { id: 'chain_9', x: 376, y: 838, col: '#92400e', tag: 'CHAIN 9 · C4b', title: 'Fractional Espresso Run', sub: 'Distilla → Windmill → Hall', req: 'CuSO₄ Shallows / Oil-Fields', check: s => expDone(s, 'espressopost') },
      { id: 'chain_6', x: 560, y: 838, col: '#7c3aed', tag: 'CHAIN 6 · MYSTERY', title: 'Phantom 4-Min Thief', sub: 'Clock → Assay → Exam Hall', req: 'Clockwork Clockfields', check: s => expDone(s, 'clockthief') },
      { id: 'exp_museum', x: 828, y: 838, col: '#6d28d9', tag: '4 STARDEW BUNDLES', title: 'Specimen Hall (16/16)', sub: '4 Biome Wings Restored', req: 'Entered Lab City', check: s => ((s.exp && s.exp.museumDonated) || []).length >= 16 },
      // Band 5: Chapters 6-8 — Ring 2 Frontier, Trading/Forensic Chains & Rank 3
      { id: 'exp_stoma', x: 118, y: 950, col: '#005e22', tag: 'CH.6 · BIO BOSS', title: 'The Sunken Stoma', sub: 'Old Mini Greenhouse (9,17)', req: 'Gate 3 (Mower / Bio Rk 2)', check: s => expBoss(s, 'stoma') },
      { id: 'exp_fluff', x: 310, y: 950, col: '#0f766e', tag: 'CH.7 · BIO BOSS', title: 'Sir Fluffington IV', sub: 'Osmosis Fjord (11,32)', req: 'Gate 4 (Beat Mito / Bio Rk 2)', check: s => expBoss(s, 'fluffington') },
      { id: 'exp_halides', x: 534, y: 950, col: '#c8001e', tag: 'CH.7 · CHEM BOSS', title: 'The Halide Bullies', sub: 'Alkali Flats (45,32)', req: 'Soft Gate 5 (Alkali Mist)', check: s => expBoss(s, 'halides') },
      { id: 'exp_guild3', x: 924, y: 950, col: '#7c3aed', tag: 'CH.8 · CLASS', title: 'Guild Rank 3 Specialist', sub: 'Unlocked 1 of 13 Classes', req: '100+ Guild Reputation', check: s => Object.values((s.exp && s.exp.guilds) || {}).some(v => v >= 3) },
      { id: 'chain_7', x: 204, y: 1046, col: '#0d9488', tag: 'CHAIN 7 · FORENSIC', title: 'Who Salted Osmosis Fjord?', sub: 'Turnips → Light → Baron', req: 'Osmosis Fjord Unlocked', check: s => expDone(s, 'fjordbrine') },
      { id: 'chain_4', x: 416, y: 1046, col: '#16a34a', tag: 'CHAIN 4 · 5-BIOME', title: 'One Scientist\'s Beaker', sub: 'Fjord→Green→Oil→Clock→Prism', req: 'Ring 2 Biomes Unlocked', check: s => expDone(s, 'swap5') },
      { id: 'exp_duns2', x: 720, y: 1046, col: '#6d28d9', tag: 'SHORTCUT VAULTS', title: 'Mainland Dungeons v2', sub: 'Seed / Obsidian / Pneumatic', req: 'Ring 1–2 Biomes', check: s => ((s.exp && s.exp.dungeonsCleared) || []).length >= 2 },
      // Band 6: Chapters 9-10 — Ring 3 Peaks, Dr. Snell & The Syllabus
      { id: 'exp_compass', x: 140, y: 1172, col: '#b45309', tag: 'CH.9 · PHYS BOSS', title: 'North-Pole Monolith', sub: 'Magnetic Badlands (54,17)', req: 'Gate 6 (Pogo / Fault-Line)', check: s => expBoss(s, 'compass') },
      { id: 'exp_perpetual', x: 345, y: 1172, col: '#7c3aed', tag: 'CH.9 · PHYS BOSS', title: 'Perpetual-Motion Golem', sub: 'Prism Peaks (55,22)', req: 'Gate 7 (Switchbacks)', check: s => expBoss(s, 'perpetual') },
      { id: 'chain_5', x: 550, y: 1172, col: '#0284c7', tag: 'CHAIN 5 · OPTICS', title: 'Dr. Snell\'s 7-Beam', sub: 'Prism Peaks (56,25) → Valley', req: 'Reach Prism Peaks', check: s => expDone(s, 'snell7') },
      { id: 'exp_reverb', x: 755, y: 1172, col: '#ea580c', tag: 'CH.10 · PHYS BOSS', title: 'The Infinite Reverb', sub: 'Echo Canyons (50,30)', req: 'Gate 7 (Switchbacks)', check: s => expBoss(s, 'reverb') },
      { id: 'exp_invig', x: 950, y: 1172, col: '#dc2626', tag: 'CH.10 · SYLLABUS', title: '90-Minute Invigilator', sub: 'Beige Exam Hall (24,4)', req: 'Gate 8 (Rank 3 / Obsidian)', check: s => expBoss(s, 'timer90') },
      // Band 7: Chapter 11 Grand Finale
      { id: 'exp_firstlab', x: 534, y: 1294, col: '#7c3aed', tag: 'CH.11 · VAULT', title: 'Buried First Lab', sub: 'M.A.R.V.-42 Hatch (28,19)', req: 'Vance Ally + Ring 3 Bosses', check: s => ((s.exp && s.exp.firstLabStage) || 0) >= 2 },
      { id: 'exp_2lab', x: 345, y: 1390, col: '#b45309', tag: 'CH.11 · 5 CHOICES', title: 'THE SECOND LAB Plaque', sub: 'All 5 Dilemmas Decided', req: 'Buried First Lab Unlocked', check: s => Object.keys((s.exp && s.exp.dilemmas) || {}).length >= 5 },
      { id: 'exp_finale', x: 720, y: 1390, col: '#ea580c', tag: 'CH.11 · FINALE', title: 'Crumbmaw Awakened!', sub: 'Pre-Spec Trio Re-Linked!', req: 'First Lab + 5 Dilemmas', check: s => expDone(s, 'crumbmaw_awakened') }
    ],
    edges: [
      ['join', 'k1_spore'], ['join', 'k2_golem'], ['join', 'k3_hydra'],
      ['k1_spore', 'ch2'], ['k2_golem', 'ch2'], ['k3_hydra', 'ch2'],
      ['ch2', 'b_superbug'], ['ch2', 'b_rustwyrm'], ['ch2', 'b_halflife'],
      ['mine_start', 'under_open'], ['under_open', 'uw_vent'], ['under_open', 'uw_magmaw'], ['under_open', 'uw_kraken'],
      ['b_superbug', 'ch3'], ['b_rustwyrm', 'ch3'], ['b_halflife', 'ch3'], ['uw_vent', 'ch3'],
      ['ch3', 'exp_cake'], ['ch3', 'exp_guild1'],
      ['ch3', 'gate_w'], ['ch3', 'gate_s'], ['exp_cake', 'gate_e'], ['exp_cake', 'gate_n'],
      ['gate_w', 'exp_mito'], ['gate_s', 'exp_penta'], ['gate_e', 'exp_mayor'], ['gate_e', 'exp_vance'], ['gate_n', 'chain_8'],
      ['exp_penta', 'chain_9'], ['exp_mayor', 'chain_6'], ['exp_guild1', 'exp_museum'],
      ['exp_mito', 'exp_stoma'], ['exp_mito', 'exp_fluff'], ['exp_penta', 'exp_halides'], ['exp_guild1', 'exp_guild3'],
      ['exp_fluff', 'chain_7'], ['exp_fluff', 'chain_4'], ['exp_stoma', 'chain_4'], ['exp_halides', 'exp_duns2'],
      ['exp_mayor', 'exp_compass'], ['exp_halides', 'exp_perpetual'], ['exp_perpetual', 'chain_5'], ['chain_4', 'chain_5'], ['exp_halides', 'exp_reverb'], ['exp_guild3', 'exp_invig'], ['chain_6', 'exp_invig'],
      ['exp_vance', 'exp_firstlab'], ['exp_compass', 'exp_firstlab'], ['exp_perpetual', 'exp_firstlab'], ['exp_reverb', 'exp_firstlab'], ['exp_invig', 'exp_firstlab'],
      ['exp_firstlab', 'exp_2lab'], ['exp_2lab', 'exp_finale']
    ]
  };

  /* Floating Side-Quest Bubbles (No Precedent Needed!) */
  const FLOATING_BUBBLES = [
    /* Live Cakeland & Underworld floating quests */
    { id: 'sq_goblin', scope: 'live', col: '#16a34a', ic: '👺', tag: 'Starter Boss', title: 'The Crumb Goblin', sub: 'Solo-friendly lookout (6,2)', req: 'No prerequisite — floating side quest', check: s => hasBeat(s, '6,2') || !!(s.st && s.st.bBeat && s.st.bBeat['6,2']) },
    { id: 'sq_flex', scope: 'live', col: '#0284c7', ic: '💪', tag: 'Roaming NPC', title: 'Beat Flex Lactic', sub: 'Won a Cakeland arm-wrestle', req: 'No prerequisite — roams every 90 min', check: s => tally(s, 'wrestle_win') > 0 },
    { id: 'sq_petri', scope: 'live', col: '#005e22', ic: '🧫', tag: 'Bio Dungeon', title: 'The Petri Dish Pit', sub: 'Cleared 3 floors (2,5)', req: 'Level 5 · no story prerequisite', check: s => seen(s, 'd:2,5') },
    { id: 'sq_fume', scope: 'live', col: '#c8001e', ic: '🧪', tag: 'Chem Dungeon', title: 'Fume Cupboard of Doom', sub: 'Cleared 3 floors (5,8)', req: 'Level 5 · no story prerequisite', check: s => seen(s, 'd:5,8') },
    { id: 'sq_bh', scope: 'live', col: '#b45309', ic: '🕳️', tag: 'Phys Dungeon', title: 'Black Hole Basement', sub: 'Cleared 3 floors (12,6)', req: 'Level 5 · no story prerequisite', check: s => seen(s, 'd:12,6') },
    { id: 'sq_reactor', scope: 'live', col: '#d97706', ic: '☢️', tag: 'Ch.2 Dungeon', title: 'The Old Reactor', sub: 'Cleared 3 floors (16,7)', req: 'Chapter 2 · optional dungeon', check: s => seen(s, 'd:16,7') },
    { id: 'sq_chest', scope: 'live', col: '#ca8a04', ic: '🎁', tag: 'Exploration', title: 'Treasure Hunter', sub: 'Opened any map chest', req: 'No prerequisite — spawns nightly', check: s => ['wood', 'silver', 'gold', 'cursed'].some(t => tally(s, 'chest_' + t) > 0) },
    { id: 'sq_mimic', scope: 'live', col: '#7c3aed', ic: '🦷', tag: 'Surprise!', title: 'Bitten by a Mimic', sub: 'Found a disguised wooden chest', req: 'No prerequisite — 15% of wood chests', check: s => tally(s, 'mimics') > 0 },
    { id: 'sq_help', scope: 'live', col: '#0f766e', ic: '🤝', tag: 'Co-op', title: 'Team Medic', sub: 'Patched up or gifted a brew', req: 'Level 6 · stand with a classmate', check: s => tally(s, 'helped') > 0 },
    { id: 'sq_dens5', scope: 'live', col: '#ea580c', ic: '⚔️', tag: 'Wild Mobs', title: '5+ Small Monster Dens', sub: 'Beaten 5 different solo dens', req: 'No prerequisite — any order', check: s => Object.keys((s.game && s.game.seen) || {}).filter(k => k.startsWith('m:')).length >= 5 },
    { id: 'sq_sights', scope: 'live', col: '#4f46e5', ic: '🪨', tag: 'Underworld Lore', title: 'Underworld Landmarks', sub: 'Visited Arch, Fossil, Geode or Roots', req: 'Optional Underworld sightseeing', check: s => ['13,18', '10,24', '3,27', '8,28'].some(k => visited(s, k)) },
    /* Mainland & Future Floating Side Quests, Chains & Roamers */
    { id: 'sq_dave', scope: 'live', col: '#0284c7', ic: '🧪', tag: 'Roaming NPC', title: 'Busted Dodgy Dave', sub: 'Debunked his "Miracle" Tonic', req: 'No prerequisite — Cakeland daily roamer', check: s => seen(s, 'roam:dave') || expDone(s, 'roam_dave') },
    { id: 'sq_vend0', scope: 'live', col: '#7c3aed', ic: '🤖', tag: 'Roaming NPC', title: 'Passed V.E.N.D.-0 CAPTCHA', sub: 'Outsmarted the antique machine', req: 'No prerequisite — Cakeland daily roamer', check: s => seen(s, 'roam:vend0') || expDone(s, 'roam_vend0') },
    { id: 'sq_safety', scope: 'live', col: '#ca8a04', ic: '🦺', tag: 'Roaming NPC', title: 'Sergeant Safety Pass', sub: 'Aced the meadow lab inspection', req: 'No prerequisite — Cakeland daily roamer', check: s => seen(s, 'roam:safety') || expDone(s, 'roam_safety') },
    { id: 'sq_city_reopen', scope: 'exp', col: '#f59e0b', ic: '🏮', tag: 'Lab City Exploration', title: 'Circular 42-Z Reopening', sub: 'Visited 8/9 Lab City buildings', req: 'No prerequisite once in Lab City', check: s => expDone(s, 'city_reopen') || ((s.exp && s.exp.cityVisited && s.exp.cityVisited.length) || 0) >= 8 },
    { id: 'sq_four_corners', scope: 'exp', col: '#0284c7', ic: '🧭', tag: 'Continent Exploration', title: 'Four-Corner Field Survey', sub: 'Reached NW, SW, NE & SE edges', req: 'No prerequisite — 4 outer corners', check: s => expDone(s, 'four_corners') || ((s.exp && s.exp.cornersVisited && s.exp.cornersVisited.length) || 0) >= 4 },
    { id: 'sq_botany_permit', scope: 'exp', col: '#16a34a', ic: '🌿', tag: 'West Gate Plot', title: 'Granny Mycelia\'s Specimen Permit', sub: 'Compost Guildhall (17,17)', req: 'For Lab City West Gate Quarantine', check: s => Array.isArray(s.exp && s.exp.keyItems) && s.exp.keyItems.includes('botany_permit') },
    { id: 'sq_guild_arcs', scope: 'exp', col: '#005e22', ic: '💚', tag: 'Guild Heart Arcs', title: 'Guild Character Heart Arcs', sub: 'Compost · Periodic · Newtonian · Crammer', req: 'No prerequisite — 4 guild arcs', check: s => ['arc_bio', 'arc_chem', 'arc_phys', 'arc_rote'].some(id => expDone(s, id)) },
    { id: 'sq_steed_hunts', scope: 'exp', col: '#7c3aed', ic: '🗺️', tag: 'Steed Expeditions', title: 'Steed-Gated Secret Hunts', sub: 'Duck Coves · Pogo Cliffs · Mower Glade', req: 'Unlock Duck, Pogo Stick or Lawnmower', check: s => ['hunt_hopper', 'hunt_pogo', 'hunt_mower'].some(id => expDone(s, id)) },
    { id: 'sq_goggles', scope: 'exp', col: '#b45309', ic: '🥽', tag: 'Lab City Dispute', title: 'Goggles Union Walkout', sub: 'Negotiated the Lab City strike', req: 'No prerequisite once in Lab City', check: s => expDone(s, 'goggles_walkout') },
    { id: 'sq_mailbag', scope: 'exp', col: '#0284c7', ic: '✉️', tag: '3-Zone Chain', title: 'Barnaby\'s Mailbag (3/3)', sub: 'Completed all 3 deliveries', req: 'No prerequisite — any order', check: s => ((s.exp && s.exp.chains && s.exp.chains.mailbag) || 0) >= 3 },
    { id: 'sq_weights', scope: 'exp', col: '#7c3aed', ic: '⚖️', tag: '3-Zone Chain', title: '3 Calibration Weights', sub: 'Found all 3 First-Lab weights', req: 'No prerequisite — any order', check: s => ((s.exp && s.exp.chains && s.exp.chains.weights) || 0) >= 3 },
    { id: 'sq_notes14', scope: 'exp', col: '#ca8a04', ic: '🗒️', tag: 'Continent Archive', title: 'All 14 Sticky Notes', sub: 'Collected every Year 0 note', req: 'No prerequisite — across 14 zones', check: s => ((s.exp && s.exp.notesFound) || []).length >= 14 },
    { id: 'sq_hark', scope: 'exp', col: '#d97706', ic: '🐸', tag: 'Daily Acoustic', title: 'Hark the Unheard', sub: 'Echo Canyons sound challenge', req: 'No prerequisite — Echo Canyons', check: s => expDone(s, 'hark_echo') || !!(s.exp && s.exp.claimedToday && s.exp.claimedToday.hark_echo) },
    { id: 'sq_lunch', scope: 'exp', col: '#16a34a', ic: '🥪', tag: 'Food Tests', title: 'Balanced Lunchbox (4/4)', sub: 'Passed all 4 Bio food reagent tests', req: 'No prerequisite — Lab City Mall', check: s => Object.keys((s.exp && s.exp.lunchbox && s.exp.lunchbox.tested) || {}).length >= 4 },
    { id: 'sq_duns_exp', scope: 'exp', col: '#6d28d9', ic: '🗝️', tag: 'Continent Dungeons', title: 'Pathway & Vault Dungeons', sub: 'Seed Vault / Obsidian / Pneumatic', req: 'No prerequisite — optional shortcuts', check: s => ((s.exp && s.exp.dungeonsCleared) || []).length >= 1 },
    { id: 'sq_roamers_exp', scope: 'exp', col: '#0f766e', ic: '👣', tag: 'Mainland Roamers', title: 'Kevin, Examiner & Salty Pete', sub: 'Met continent daily roamers', req: 'No prerequisite — daily routes', check: s => expDone(s, 'roam_kevin') || expDone(s, 'roam_examiner') || expDone(s, 'roam_pipette') || !!(s.exp && s.exp.claimedToday && (s.exp.claimedToday['roam:kevin'] || s.exp.claimedToday['roam:examiner'] || s.exp.claimedToday['roam:pipette'])) },
    { id: 'sq_proctor', scope: 'exp', col: '#dc2626', ic: '📐', tag: 'Daily Checkpoint', title: 'Proctor Margin\'s 2 cm Check', sub: 'Syllabus Road pigeon ruler (30,6)', req: 'Lab City North Gate or Obsidian Tunnel', check: s => expDone(s, 'npc_proctor_margin') || !!(s.exp && s.exp.claimedToday && s.exp.claimedToday.npc_proctor_margin) },
    { id: 'sq_invig_npc', scope: 'exp', col: '#b45309', ic: '☕', tag: 'Daily Tea-Break', title: '90-Minute Invigilator Desk', sub: 'Exam Hall courtyard check (27,5)', req: 'Reach The Syllabus courtyard', check: s => expDone(s, 'npc_invigilator') || !!(s.exp && s.exp.claimedToday && s.exp.claimedToday.npc_invigilator) },
    { id: 'sq_audit3cm', scope: 'exp', col: '#b45309', ic: '📏', tag: 'Daily Lab City', title: '3 cm Doorway Audit', sub: 'Measure Lab City doors (+25c)', req: 'No prerequisite once in Lab City', check: s => expDone(s, 'lab_doorway_audit') || !!(s.exp && s.exp.claimedToday && s.exp.claimedToday.lab_doorway_audit) },
    { id: 'sq_baron_vial', scope: 'exp', col: '#2563eb', ic: '🧪', tag: 'South Gate Plot', title: 'Baron\'s Indicator Vial', sub: 'Periodic League Hall (41,24)', req: 'For Lab City South Gate pH 7 Kit', check: s => Array.isArray(s.exp && s.exp.keyItems) && s.exp.keyItems.includes('indicator_vial') },
    { id: 'sq_distilla', scope: 'exp', col: '#92400e', ic: '☕', tag: 'South Gate Plot', title: 'Distilla\'s pH 7.00 Espresso', sub: 'Fractional Espresso Café (42,28)', req: 'For Lab City South Gate pH 7 Kit', check: s => Array.isArray(s.exp && s.exp.keyItems) && s.exp.keyItems.includes('distilla_espresso') },
    { id: 'sq_hinge', scope: 'exp', col: '#ea580c', ic: '⚙️', tag: 'East Gate Plot', title: '97 cm Folding Hinge & Waiver', sub: 'Foundry (31,19) + Assay (30,14)', req: 'For Lab City East Gate Clipboard Jam', check: s => Array.isArray(s.exp && s.exp.keyItems) && s.exp.keyItems.includes('brass_hinge') && s.exp.keyItems.includes('metre_waiver') },
    { id: 'sq_form42b', scope: 'exp', col: '#4f46e5', ic: '📄', tag: 'North Gate Plot', title: 'Form 42-B Triplicate Kit', sub: 'Town Hall + Apothecary + Mall Stamp', req: 'For Lab City North Gate Turnstile', check: s => Array.isArray(s.exp && s.exp.keyItems) && s.exp.keyItems.includes('blank_42b') && s.exp.keyItems.includes('carbon_ink') && s.exp.keyItems.includes('mall_stamp') },
    { id: 'sq_swap5', scope: 'exp', col: '#16a34a', ic: '🔁', tag: '5-Biome Trading Chain', title: 'One Scientist\'s Beaker (5/5)', sub: 'Fjord → Greenhouse → Oil → Clock → Prism', req: 'No prerequisite — Pokémon/Zelda swap chain', check: s => expDone(s, 'swap5') },
    { id: 'sq_snell7', scope: 'exp', col: '#38bdf8', ic: '💎', tag: 'Optics Chain · Dr. Snell', title: 'Seven-Beam Alignment', sub: 'Dr. Quartz-Head Snell (56,25) → Valley', req: 'Reach Prism Peaks · rewards Prism Helmet!', check: s => expDone(s, 'snell7') },
    { id: 'sq_clockthief', scope: 'exp', col: '#7c3aed', ic: '🔎', tag: 'Detective Mystery', title: 'Phantom 4-Minute Thief', sub: 'Clocktower → Assay → Telegraph → Exam Hall', req: 'No prerequisite — 4-clue forensic chain', check: s => expDone(s, 'clockthief') },
    { id: 'sq_fjordbrine', scope: 'exp', col: '#0d9488', ic: '🥒', tag: 'Detective Mystery', title: 'Who Salted Osmosis Fjord?', sub: 'Turnips → Lighthouse → Moss-Brook → Hall', req: 'No prerequisite — Bio/Chem forensic trail', check: s => expDone(s, 'fjordbrine') },
    { id: 'sq_dryicerun', scope: 'exp', col: '#0284c7', ic: '🧊', tag: 'Fragile Courier', title: 'Sublimating Parcel Run', sub: 'Sublimation Crags → Valley → Bathhouse', req: 'No prerequisite — deliver before it sublimates!', check: s => expDone(s, 'dryicerun') },
    { id: 'sq_espressopost', scope: 'exp', col: '#92400e', ic: '☕', tag: 'Fragile Courier', title: 'Hot Fractional Espresso Express', sub: 'Distilla\'s Café → Windmill → Town Hall', req: 'No prerequisite — C4b boiling-point relay', check: s => expDone(s, 'espressopost') },
    { id: 'sq_museum', scope: 'exp', col: '#6d28d9', ic: '🏛️', tag: 'Stardew Bundles', title: 'Specimen Hall (4 Bundles)', sub: '16 specimens across all biomes!', req: 'Donate at Lab City Hub for permanent perks', check: s => ((s.exp && s.exp.museumDonated) || []).length >= 16 },
    { id: 'sq_wx_rain', scope: 'exp', col: '#2563eb', ic: '🌧️', tag: 'Weather · Rain Only', title: 'The Blue-Beach Bloom', sub: 'Hydrated CuSO₄ harvest (45,25)', req: 'Rainy days only · +65c & Cobalt Baron', check: s => expDone(s, 'wx_rain_bloom') || !!(s.exp && s.exp.claimedToday && s.exp.claimedToday.wx_rain_bloom) },
    { id: 'sq_wx_sun', scope: 'exp', col: '#d97706', ic: '☀️', tag: 'Weather · Sun Only', title: 'Dr. Snell\'s Solar Alignment', sub: 'Spectrum Overlook (56,25)', req: 'Sunny days only · +65c & +1 Move', check: s => expDone(s, 'snell_daily') || !!(s.exp && s.exp.claimedToday && s.exp.claimedToday.snell_daily) },
    { id: 'sq_wx_still', scope: 'exp', col: '#ea580c', ic: '🌫️', tag: 'Weather · Still Air', title: '340 m/s Whisper Relay', sub: 'Echo Canyons (50,30)', req: 'Still-Air days only · +65c & +1 Move', check: s => expDone(s, 'wx_still_echo') || !!(s.exp && s.exp.claimedToday && s.exp.claimedToday.wx_still_echo) },
    { id: 'sq_wknd_barge', scope: 'exp', col: '#9a3412', ic: '🚢', tag: 'Fri–Sun Only', title: 'Weekend Travelling Lab-Barge', sub: 'Captain Crumbs at Pier (28,21)', req: 'Friday–Sunday only · Luxury rotating stock!', check: s => expDone(s, 'wx_wknd_barge') || !!(s.exp && s.exp.claimedToday && s.exp.claimedToday.wx_wknd_barge) }
  ];

  /* Realistic sample student class for Showcase / signed-out preview */
  function sampleStudents() {
    const names = [
      ['Amira Patel', 'Cosmic Proton', 10], ['Oliver Grant', 'Turbo Enzyme', 10], ['Maya Chen', 'Quantum Biscuit', 10],
      ['Leo Brooks', 'Wobbly Neutron', 10], ['Freya Hughes', 'Sparkly Catalyst', 10], ['Noah Ali', 'Brave Isotope', 10],
      ['Zara Okafor', 'Fizzy Photon', 9], ['Ethan Ward', 'Sneaky Electron', 9], ['Chloe Evans', 'Curious Alkane', 9],
      ['Samir Khan', 'Mighty Ribosome', 9], ['Isla Reid', 'Gentle Magnet', 9], ['Max Turner', 'Lowkey Beaker', 9],
      ['Ruby Davies', 'Valiant Comet', 8], ['Theo Bennett', 'Sleepy Pipette', 8], ['Hannah Scott', 'Chaotic Quark', 8],
      ['Liam Cooper', 'Electric Cell', 8], ['Sofia Rossi', 'Unbothered Nucleus', 11], ['Jack Murphy', 'Turbo Photon', 11]
    ];
    return names.map(([name, nick, year], i) => {
      const ch = i < 2 ? 3 : i < 7 ? 2 : i < 15 ? 1 : 0;
      const beat = { _v: 1 };
      if (i < 13) beat['6,2'] = 20790;
      if (i < 11) beat['2,2'] = 20791;
      if (i < 9) beat['11,2'] = 20792;
      if (i < 8) beat['4,7'] = 20793;
      if (ch >= 2) { beat['2,2'] = 20791; beat['11,2'] = 20792; beat['4,7'] = 20793; }
      if (i < 5) beat['3,10'] = 20794;
      if (i < 3) beat['16,4'] = 20795;
      if (ch >= 3) { beat['3,10'] = 20794; beat['16,4'] = 20795; beat['17,6'] = 20796; }
      if (i < 2) beat['18,21'] = 20797;
      if (i < 1) beat['4,22'] = 20798;
      const under = i < 6;
      const visited = ch > 0 ? ['7,4', '6,5'] : [];
      if (under) visited.push('9,19');
      if (i < 4) visited.push('13,23', '13,18');
      if (i < 3) visited.push('16,26', '10,24');
      const seenMap = {};
      if (i < 10) seenMap['d:2,5'] = 1;
      if (i < 8) seenMap['d:5,8'] = 1;
      if (i < 6) seenMap['d:12,6'] = 1;
      if (i < 3) seenMap['d:16,7'] = 1;
      if (i < 3) seenMap['d:9,23'] = 1;
      if (i < 2) seenMap['d:11,17'] = 1;
      if (i < 9) { seenMap['m:5,3'] = 1; seenMap['m:3,1'] = 1; seenMap['m:12,3'] = 1; seenMap['m:3,6'] = 1; seenMap['m:11,7'] = 1; }
      const tallyMap = {
        wrestle_win: i < 7 ? 1 + (i % 3) : 0,
        chest_wood: i < 12 ? 2 : 0,
        chest_silver: i < 6 ? 1 : 0,
        mimics: i === 2 || i === 5 || i === 9 ? 1 : 0,
        helped: i < 5 ? 2 : 0
      };
      const exp = i < 3 ? {
        visited: ['20,28', '22,18', '29,17', '28,17', '34,17'],
        guilds: i === 0 ? { bio: 3, chem: 2, phys: 2 } : i === 1 ? { chem: 2, phys: 1 } : { bio: 1 },
        questsDone: i === 0 ? ['cake_partner', 'vance_ally', 'goggles_walkout', 'arc_bio', 'hunt_hopper', 'roam_kevin', 'hark_echo', 'npc_proctor_margin', 'lab_doorway_audit', 'crumbmaw_awakened'] : i === 1 ? ['cake_partner', 'vance_ally', 'goggles_walkout', 'arc_chem', 'lab_doorway_audit'] : ['cake_partner'],
        keyItems: i === 0 ? ['botany_permit', 'indicator_vial', 'distilla_espresso', 'brass_hinge', 'metre_waiver', 'blank_42b', 'carbon_ink', 'mall_stamp'] : i === 1 ? ['botany_permit', 'brass_hinge', 'metre_waiver'] : ['botany_permit'],
        cityGates: i < 2 ? { west: true, north: true, east: true, south: true } : { west: true },
        bossesDefeated: i === 0 ? ['mito', 'pentahydrate', 'mayor', 'stoma', 'fluffington', 'halides', 'compass', 'perpetual', 'reverb', 'timer90'] : i === 1 ? ['mito', 'pentahydrate', 'mayor', 'stoma'] : ['mito'],
        dungeonsCleared: i === 0 ? ['seedvault', 'obsidian'] : i === 1 ? ['seedvault'] : [],
        firstLabStage: i === 0 ? 2 : 1,
        dilemmas: i === 0 ? { d1: 'a', d2: 'b', d3: 'a', d4: 'a', d5: 'b' } : {},
        chains: { mailbag: i === 0 ? 3 : 1, weights: i < 2 ? 3 : 1, notes14: i === 0 ? 14 : 5 },
        notesFound: i === 0 ? [1,2,3,4,5,6,7,8,9,10,11,12,13,14] : [1,2,3,4,5],
        claimedToday: i === 0 ? { hark_echo: '2026-12-14' } : {},
        lunchbox: { tested: i < 2 ? { s1: 1, s2: 1, s3: 1, s4: 1 } : { s1: 1 } }
      } : null;
      return {
        uid: 'sample_' + i, name, nick, year,
        st: ch > 0 ? { at: under ? '9,19' : '7,4', chapter: ch, beat, under, visited, depth: { '12,4': under ? 4 : i < 9 ? 2 : 0 } } : null,
        exp,
        game: { seen: seenMap, tally: tallyMap }
      };
    });
  }

  function injectCss() {
    if (document.getElementById('cbsQtCss')) return;
    const st = document.createElement('style');
    st.id = 'cbsQtCss';
    st.textContent = `
.qt-root{font-family:Barlow,Arial,sans-serif;color:#111}
.qt-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;background:#18181b;color:#fff;border:2px solid #111;padding:10px 14px;margin-bottom:12px}
.qt-bar .qt-grp{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.qt-btn{font:700 13px Barlow,Arial;padding:5px 11px;border:2px solid #52525b;background:#27272a;color:#e4e4e7;cursor:pointer}
.qt-btn:hover{border-color:#facc15;color:#fff}
.qt-btn.on{background:#facc15;color:#111;border-color:#facc15}
.qt-layout{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:14px;align-items:start}
@media(max-width:1180px){.qt-layout{grid-template-columns:minmax(0,1fr)}}
.qt-layout>*{min-width:0}
.qt-card{background:#fff;border:2px solid #111;box-shadow:3px 3px 0 #111;padding:12px 14px;margin-bottom:14px}
.qt-card h3{font:900 20px/1.05 'Barlow Condensed',Arial;text-transform:uppercase;margin:0 0 2px}
.qt-card .qt-sub{font-size:13px;color:#52525b;margin:0 0 10px}
.qt-svgwrap{overflow-x:auto;background:#faf7ef;border:2px solid #d6d0c0;border-radius:4px;padding:6px}
.qt-svg{display:block;width:100%;min-width:640px;height:auto}
.qt-node{cursor:pointer;transition:transform .12s}
.qt-node:hover rect.qt-box{stroke:#facc15;stroke-width:3}
.qt-node.sel rect.qt-box{stroke:#111;stroke-width:3.6;filter:drop-shadow(0 0 6px #facc15)}
.qt-bubbles{display:flex;flex-wrap:wrap;gap:12px 14px;padding:10px 6px;background:radial-gradient(circle at 20% 20%,#fffbeb,#f3f0e6);border:2px dashed #b5ae9a;border-radius:10px;align-items:center}
.qt-bub{position:relative;display:inline-flex;align-items:center;gap:9px;padding:9px 14px 9px 11px;border-radius:999px;background:#fff;border:2.5px solid var(--bc,#111);box-shadow:3px 3px 0 #111;cursor:pointer;text-align:left;transition:transform .14s,background .14s;font:inherit;color:#111}
.qt-bub:nth-child(3n+2){transform:translateY(5px)}
.qt-bub:nth-child(3n+3){transform:translateY(-4px)}
.qt-bub:hover{transform:translateY(-2px) scale(1.02);background:#fef9c3}
.qt-bub.sel{background:#fef08a;outline:3px solid #111;outline-offset:2px}
.qt-bub .qt-bic{font-size:20px;line-height:1;flex:none}
.qt-bub .qt-bt{display:block;font:900 15px/1.05 'Barlow Condensed',Arial;text-transform:uppercase}
.qt-bub .qt-bs{display:block;font-size:11.5px;color:#52525b;margin-top:1px}
.qt-bub .qt-cnt{flex:none;min-width:38px;padding:4px 8px;border-radius:999px;background:var(--bc,#111);color:#fff;font:900 14px/1 'Barlow Condensed',Arial;text-align:center;letter-spacing:.4px}
.qt-bub .qt-cnt.zero{background:#9ca3af}
.qt-drawer{position:sticky;top:14px;background:#fffaf0;border:2.5px solid #111;box-shadow:4px 4px 0 #111;padding:14px}
@media(max-width:980px){.qt-drawer{position:static}}
.qt-drawer h4{font:900 22px/1.05 'Barlow Condensed',Arial;text-transform:uppercase;margin:2px 0 4px}
.qt-tag{display:inline-block;padding:2px 7px;font:800 11px Barlow,Arial;text-transform:uppercase;letter-spacing:.6px;background:#111;color:#facc15;margin-bottom:4px}
.qt-meter{height:12px;border:2px solid #111;background:#eee;margin:8px 0 6px;overflow:hidden}
.qt-meter i{display:block;height:100%;background:#16a34a}
.qt-list{list-style:none;margin:6px 0 0;padding:0;max-height:260px;overflow:auto;border:1.5px solid #d6d0c0;background:#fff}
.qt-list li{display:flex;justify-content:space-between;align-items:center;gap:6px;padding:5px 8px;border-bottom:1px solid #eee;font-size:13px}
.qt-list li:last-child{border-bottom:0}
.qt-list .qt-yr{font:800 11px Barlow,Arial;padding:1px 6px;background:#f3f0e6;border:1px solid #bbb;color:#333;white-space:nowrap}
.qt-list .qt-nk{display:block;font-size:11.5px;color:#71717a}
.qt-det{margin-top:10px;font-size:13px}
.qt-det summary{cursor:pointer;font-weight:700;color:#52525b}
.qt-badge-sample{background:#fde047;color:#111;padding:2px 8px;font:800 11.5px Barlow,Arial;border-radius:3px}
`;
    document.head.appendChild(st);
  }

  function renderTreeSvg(tree, students, selectedId, showCounts = true) {
    const total = students.length;
    const byId = Object.fromEntries(tree.nodes.map(n => [n.id, n]));
    const W = 156, H = 56;
    const bands = (tree.bands || []).map(b => `
      <g pointer-events="none">
        <rect x="8" y="${b.y}" width="${tree.w - 16}" height="${b.h}" rx="8" fill="${b.bg}" stroke="${b.col}" stroke-opacity=".35" stroke-width="1.8" stroke-dasharray="6 4"/>
        <rect x="8" y="${b.y}" width="8" height="${b.h}" rx="3" fill="${b.col}"/>
        <rect x="22" y="${b.y + 6}" width="${Math.max(150, b.label.length * 6.9 + 18)}" height="18" rx="4" fill="${b.col}"/>
        <text x="30" y="${b.y + 18.5}" font-family="'Barlow Condensed',Arial,sans-serif" font-weight="900" font-size="11.5" fill="#fff" letter-spacing=".7">${esc(b.label)}</text>
      </g>
    `).join('');
    const edges = tree.edges.map(([aId, bId]) => {
      const a = byId[aId], b = byId[bId];
      if (!a || !b) return '';
      const hi = selectedId && (aId === selectedId || bId === selectedId);
      const col = hi ? '#ea580c' : '#52525b';
      const sw = hi ? 3.6 : 2.2;
      const op = selectedId ? (hi ? 1 : 0.35) : 0.85;
      const mk = hi ? `qtArrHi_${tree.id}` : `qtArr_${tree.id}`;
      if (Math.abs(a.y - b.y) < 12) {
        const goR = b.x > a.x;
        const x1 = goR ? a.x + W / 2 : a.x - W / 2, x2 = goR ? b.x - W / 2 - 5 : b.x + W / 2 + 5;
        return `<line x1="${x1}" y1="${a.y}" x2="${x2}" y2="${b.y}" stroke="${col}" stroke-width="${sw}" opacity="${op}" marker-end="url(#${mk})"/>`;
      }
      const x1 = a.x, y1 = a.y + H / 2, x2 = b.x, y2 = b.y - H / 2;
      const midY = (y1 + y2) / 2;
      return `<path d="M${x1},${y1} C${x1},${midY} ${x2},${midY} ${x2},${y2 - 5}" fill="none" stroke="${col}" stroke-width="${sw}" opacity="${op}" marker-end="url(#${mk})"/>`;
    }).join('');

    const nodes = tree.nodes.map(n => {
      const done = showCounts ? students.filter(n.check).length : 0;
      const pct = showCounts && total ? Math.round(done / total * 100) : 100;
      const sel = selectedId === n.id;
      const fill = !showCounts ? '#ffffff' : done === 0 ? '#f4f4f5' : pct >= 50 ? '#ecfdf5' : '#fffbeb';
      const pillBg = done === 0 ? '#71717a' : n.col;
      return `<g class="qt-node${sel ? ' sel' : ''}" data-qtid="${esc(n.id)}" transform="translate(${n.x - W / 2},${n.y - H / 2})">
        <rect class="qt-box" width="${W}" height="${H}" rx="7" fill="${fill}" stroke="${n.col}" stroke-width="2.2"/>
        <rect x="0" y="0" width="${W}" height="15" rx="6" fill="${n.col}"/>
        <rect x="0" y="8" width="${W}" height="7" fill="${n.col}"/>
        <text x="7" y="11" font-family="Barlow,Arial,sans-serif" font-weight="800" font-size="8.8" fill="#fff" letter-spacing=".5">${esc(n.tag)}</text>
        <text x="7" y="31" font-family="'Barlow Condensed',Arial,sans-serif" font-weight="900" font-size="13.5" fill="#111">${esc(n.title)}</text>
        <text x="7" y="44" font-family="Barlow,Arial,sans-serif" font-size="9.5" fill="#52525b">${esc(n.sub)}</text>
        ${showCounts ? `<rect x="6" y="49" width="${W - 12}" height="4" rx="2" fill="#e5e7eb"/>
        <rect x="6" y="49" width="${Math.round((W - 12) * pct / 100)}" height="4" rx="2" fill="${n.col}"/>
        <g transform="translate(${W - 44},-9)">
          <rect width="48" height="20" rx="10" fill="${pillBg}" stroke="#111" stroke-width="1.8"/>
          <text x="24" y="13.5" text-anchor="middle" font-family="'Barlow Condensed',Arial,sans-serif" font-weight="900" font-size="12" fill="#fff">${done}/${total}</text>
        </g>` : `<rect x="6" y="49" width="${W - 12}" height="3" rx="1.5" fill="${n.col}" opacity=".35"/>`}
      </g>`;
    }).join('');

    return `<svg class="qt-svg" viewBox="0 0 ${tree.w} ${tree.h + 26}" role="img" aria-label="${esc(tree.title)}">
      <defs>
        <marker id="qtArr_${tree.id}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0,1 L9,5 L0,9 z" fill="#52525b"/>
        </marker>
        <marker id="qtArrHi_${tree.id}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0,1 L9,5 L0,9 z" fill="#ea580c"/>
        </marker>
      </defs>
      ${bands}${edges}${nodes}
    </svg>`;
  }

  function mount(el, opts = {}) {
    injectCss();
    const showCounts = opts.showCounts !== false;
    const allStudents = showCounts ? (opts.students || sampleStudents()) : [];
    const isSample = !!opts.isSample;
    let yearFilter = '';
    let scope = opts.defaultScope || (showCounts ? 'live' : 'all');   // 'all' (Unified Big Tree Ch.1-11), 'live' (Ch.1-2 + Underworld), 'chains' (Step-by-step Chains 4-9)
    let selectedId = opts.defaultSelected || 'ch3';

    const ALL_TREES = [TREE_MASTER, TREE_MAIN, TREE_UNDER, TREE_MAINLAND, TREE_CHAINS];
    const allQuests = () => {
      const byId = new Map();
      [
        ...TREE_MASTER.nodes.map(n => Object.assign({ _tree: TREE_MASTER.title, _scope: n.id.startsWith('exp_') || n.id.startsWith('gate_') || n.id.startsWith('chain_') ? 'exp' : 'live' }, n)),
        ...TREE_MAIN.nodes.map(n => Object.assign({ _tree: TREE_MAIN.title, _scope: 'live' }, n)),
        ...TREE_UNDER.nodes.map(n => Object.assign({ _tree: TREE_UNDER.title, _scope: 'live' }, n)),
        ...TREE_MAINLAND.nodes.map(n => Object.assign({ _tree: TREE_MAINLAND.title, _scope: 'exp' }, n)),
        ...TREE_CHAINS.nodes.map(n => Object.assign({ _tree: TREE_CHAINS.title, _scope: 'exp' }, n)),
        ...FLOATING_BUBBLES.map(b => Object.assign({ _tree: 'Floating Side Quest (No Precedent)', _scope: b.scope }, b))
      ].forEach(q => { if (!byId.has(q.id)) byId.set(q.id, q); });
      return [...byId.values()];
    };
    const findRelations = id => {
      const prev = [], next = [], seenP = new Set(), seenN = new Set();
      const map = Object.fromEntries(allQuests().map(q => [q.id, q]));
      const activeTrees = scope === 'all' ? [TREE_MASTER, TREE_CHAINS] : scope === 'chains' ? [TREE_CHAINS] : [TREE_MAIN, TREE_UNDER];
      activeTrees.forEach(t => t.edges.forEach(([a, b]) => {
        if (b === id && map[a] && !seenP.has(a)) { seenP.add(a); prev.push(map[a]); }
        if (a === id && map[b] && !seenN.has(b)) { seenN.add(b); next.push(map[b]); }
      }));
      return { prev, next };
    };

    function filteredStudents() {
      return yearFilter ? allStudents.filter(s => String(s.year || '') === yearFilter) : allStudents;
    }

    function draw() {
      const sts = filteredStudents().slice().sort((a, b) => (a.year || 99) - (b.year || 99) || String(a.name || '').localeCompare(String(b.name || '')));
      const years = [...new Set(allStudents.map(s => s.year).filter(Boolean))].sort((a, b) => a - b);
      const trees = scope === 'all' ? [TREE_MASTER] : scope === 'chains' ? [TREE_CHAINS] : [TREE_MAIN, TREE_UNDER];
      const bubbles = scope === 'live' ? FLOATING_BUBBLES.filter(b => b.scope === 'live') : FLOATING_BUBBLES;
      const quest = allQuests().find(q => q.id === selectedId) || allQuests()[0];
      const doneList = showCounts ? sts.filter(quest.check) : [];
      const todoList = showCounts ? sts.filter(s => !quest.check(s)) : [];
      const pct = showCounts && sts.length ? Math.round(doneList.length / sts.length * 100) : 0;
      const rel = findRelations(quest.id);
      const totalTreeNodes = trees.reduce((a, t) => a + t.nodes.length, 0);

      el.innerHTML = `<div class="qt-root">
        <div class="qt-bar">
          <div class="qt-grp">
            <b style="font:900 18px/1 'Barlow Condensed',Arial;text-transform:uppercase;color:#facc15;letter-spacing:.5px">🌳 ${showCounts ? 'Quest Progress Map' : 'Full Quest Progression Tree'}</b>
            ${!showCounts
              ? `<span class="qt-badge-sample" style="background:#38bdf8;color:#082f49">${totalTreeNodes} ORDERED NODES + ${bubbles.length} FLOATING SIDE QUESTS</span>`
              : isSample ? '<span class="qt-badge-sample">MOCKUP · 18 SAMPLE STUDENTS</span>' : `<span class="qt-badge-sample" style="background:#22c55e;color:#fff">LIVE · ${sts.length} STUDENT${sts.length === 1 ? '' : 'S'}</span>`}
            <button type="button" class="qt-btn${scope === 'all' ? ' on' : ''}" data-qtscope="all">🗺️ Unified Master Tree (Ch. 1–11)</button>
            <button type="button" class="qt-btn${scope === 'live' ? ' on' : ''}" data-qtscope="live">🏝️ Live Ch. 1–2 &amp; Underworld</button>
            <button type="button" class="qt-btn${scope === 'chains' ? ' on' : ''}" data-qtscope="chains">🔗 Step-by-Step Chains (#4–#9)</button>
          </div>
          ${showCounts ? `<div class="qt-grp">
            <span style="font-size:12px;color:#a1a1aa;font-weight:700">Year:</span>
            <button type="button" class="qt-btn${yearFilter === '' ? ' on' : ''}" data-qtyr="">All (${allStudents.length})</button>
            ${years.map(y => `<button type="button" class="qt-btn${yearFilter === String(y) ? ' on' : ''}" data-qtyr="${y}">Y${y}</button>`).join('')}
          </div>` : `<div class="qt-grp"><a class="qt-btn" href="/admin/quest-tree.html" style="text-decoration:none">📊 Open Live Student Counts →</a></div>`}
        </div>

        <div class="qt-layout">
          <div>
            ${trees.map(t => `<div class="qt-card">
              <h3>${esc(t.title)}</h3>
              <p class="qt-sub">${esc(t.sub)} · <b>${showCounts ? 'Click any node to see who completed it.' : 'Click any node to inspect prerequisites &amp; what it unlocks.'}</b></p>
              <div class="qt-svgwrap">${renderTreeSvg(t, sts, selectedId, showCounts)}</div>
            </div>`).join('')}

            <div class="qt-card">
              <h3>🫧 Floating Side Quests &amp; Optional Milestones (${bubbles.length} · No Precedent Needed)</h3>
              <p class="qt-sub">Independent quests, dungeons, plot key-item hunts, roaming challenges &amp; discoveries that players can tackle in any order. <b>${showCounts ? 'Click any bubble to see who did it!' : 'Click any bubble to inspect its quest card!'}</b></p>
              <div class="qt-bubbles">
                ${bubbles.map(b => {
                  const nDone = showCounts ? sts.filter(b.check).length : 0;
                  return `<button type="button" class="qt-bub${selectedId === b.id ? ' sel' : ''}" style="--bc:${b.col}" data-qtid="${esc(b.id)}">
                    <span class="qt-bic">${b.ic}</span>
                    <span><span class="qt-bt">${esc(b.title)}</span><span class="qt-bs">${esc(b.tag)} · ${esc(b.sub)}</span></span>
                    ${showCounts ? `<span class="qt-cnt${nDone === 0 ? ' zero' : ''}" title="${nDone} of ${sts.length} students completed">${nDone}</span>` : ''}
                  </button>`;
                }).join('')}
              </div>
            </div>
          </div>

          <aside class="qt-drawer" aria-live="polite">
            <span class="qt-tag">${esc(quest.tag || 'Quest')}</span>
            <h4>${esc(quest.title)}</h4>
            <div style="font-size:13px;color:#52525b">${esc(quest.sub || '')}</div>
            <div style="font-size:12px;margin-top:6px;padding:5px 8px;background:#fff;border:1.5px solid #d6d0c0"><b>Branch:</b> ${esc(quest._tree || '')}</div>
            <div style="font-size:12px;margin-top:5px;padding:5px 8px;background:#fff;border:1.5px solid #d6d0c0"><b>Prerequisite:</b> ${esc(quest.req || 'None')}</div>
            <div style="font-size:12px;margin-top:5px;padding:5px 8px;background:${quest._scope === 'exp' ? '#eff6ff' : '#f0fdf4'};border:1.5px solid ${quest._scope === 'exp' ? '#93c5fd' : '#86efac'}"><b>Release Status:</b> ${quest._scope === 'exp' ? 'Chapters 3–11 Expansion (Staging)' : 'Live on Cakeland / Underworld'}</div>
            ${!showCounts ? `
              ${rel.prev.length ? `<div style="margin-top:9px;font-size:12.5px"><b>Requires first (${rel.prev.length}):</b><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">${rel.prev.map(p => `<button type="button" data-qtid="${esc(p.id)}" style="padding:3px 7px;font:700 11.5px Barlow;background:#fff;border:1.5px solid #111;cursor:pointer">↑ ${esc(p.title)}</button>`).join('')}</div></div>` : ''}
              ${rel.next.length ? `<div style="margin-top:9px;font-size:12.5px"><b>Unlocks next (${rel.next.length}):</b><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">${rel.next.map(p => `<button type="button" data-qtid="${esc(p.id)}" style="padding:3px 7px;font:700 11.5px Barlow;background:#fef9c3;border:1.5px solid #111;cursor:pointer">↓ ${esc(p.title)}</button>`).join('')}</div></div>` : ''}
            ` : `
              <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:10px;font-weight:800;font-size:14px">
                <span>✓ Completed by ${doneList.length} / ${sts.length}</span>
                <span style="color:${quest.col || '#16a34a'}">${pct}%</span>
              </div>
              <div class="qt-meter"><i style="width:${pct}%;background:${quest.col || '#16a34a'}"></i></div>

              ${doneList.length
                ? `<ul class="qt-list">${doneList.map(s => `<li><span><b>${esc(s.name)}</b>${s.nick && s.nick !== s.name ? `<span class="qt-nk">${esc(s.nick)}</span>` : ''}</span>${s.year ? `<span class="qt-yr">Y${s.year}</span>` : ''}</li>`).join('')}</ul>`
                : `<div style="padding:10px;background:#fff;border:1.5px dashed #d6d0c0;font-size:13px;color:#71717a;margin-top:6px">Nobody has completed this quest yet.</div>`}

              <details class="qt-det" ${doneList.length === 0 ? 'open' : ''}>
                <summary>Not yet completed (${todoList.length})</summary>
                ${todoList.length
                  ? `<ul class="qt-list" style="max-height:190px">${todoList.map(s => `<li style="opacity:.82"><span>${esc(s.name)}${s.nick && s.nick !== s.name ? `<span class="qt-nk">${esc(s.nick)}</span>` : ''}</span>${s.year ? `<span class="qt-yr">Y${s.year}</span>` : ''}</li>`).join('')}</ul>`
                  : `<div style="font-size:12.5px;color:#15803d;margin-top:5px;font-weight:700">Everyone in this group has done it!</div>`}
              </details>
            `}
          </aside>
        </div>
      </div>`;

      el.querySelectorAll('[data-qtid]').forEach(node => node.onclick = () => {
        selectedId = node.dataset.qtid;
        draw();
      });
      el.querySelectorAll('[data-qtscope]').forEach(b => b.onclick = () => {
        scope = b.dataset.qtscope;
        draw();
      });
      el.querySelectorAll('[data-qtyr]').forEach(b => b.onclick = () => {
        yearFilter = b.dataset.qtyr;
        draw();
      });
    }

    draw();
  }

  return { mount, sampleStudents, TREE_MASTER, TREE_MAIN, TREE_UNDER, TREE_MAINLAND, TREE_CHAINS, FLOATING_BUBBLES };
})();
