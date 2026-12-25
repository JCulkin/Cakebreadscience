/* Breadventure Land — Chapters 3–11 Expanded Continent Engine & World Data (Phase 1)
   Loaded alongside bland.js with ZERO changes to live Chapters 1–2 (Cakeland Island 0..19, 0..33).
   100% Edexcel IGCSE Double Award (4SD0). Zero-admin deterministic Weekly Noticeboard, Daily Weather & Roaming NPCs. */
const BL_EXP = (() => {
  const CCOLS = 60, CROWS = 38, HR = 20, HW3 = Math.sqrt(3) * HR;
  const VB_W = 2140, VB_H = 1200;
  const hPos = (c, r) => [HW3 * (c + 0.5 * (r & 1)) + 34, HR * 1.5 * r + 32];
  const hCorner = (x, y, i, rr = HR) => { const a = Math.PI / 180 * (60 * i - 30); return [x + rr * Math.cos(a), y + rr * Math.sin(a)]; };
  const hPts = (x, y, rr = HR) => [0, 1, 2, 3, 4, 5].map(i => hCorner(x, y, i, rr).map(v => v.toFixed(1)).join(',')).join(' ');
  const hash = (a, b, s = 0) => { let h = (a * 374761393 + b * 668265263 + s * 2246822519) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const strHash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
  const shadeHex = (hex, amt) => {
    const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
    return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join('');
  };

  /* ==================== ZERO-ADMIN DETERMINISTIC WORLD SYSTEMS ==================== */
  function todayKey(d) {
    if (!d && window.CBSNet && CBSNet.today) return CBSNet.today();
    const dt = d ? new Date(d) : new Date();
    return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
  }
  function weekKey(d) {
    const k = d ? todayKey(d) : todayKey();
    const dt = new Date(k + 'T12:00:00Z');
    const day = dt.getUTCDay() || 7;
    dt.setUTCDate(dt.getUTCDate() + 4 - day);
    const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
    const wk = Math.ceil((((dt - yearStart) / 86400000) + 1) / 7);
    return dt.getUTCFullYear() + '-W' + String(wk).padStart(2, '0');
  }

  const WEATHER_MODES = [
    { id: 'rain', icon: '🌧️', name: 'Rainy Front', effect: 'Copper Sulphate Shallows turn electric blue (Pentahydrate at full strength!); Pond Dippers gain +1 forage.' },
    { id: 'sun', icon: '☀️', name: 'Bright Sun', effect: 'Shallows dry into weak white anhydrous powder! Stomata Bucket Hat & Old Mini Greenhouse buffs active.' },
    { id: 'still', icon: '🌫️', name: 'Still Air', effect: 'Echo Canyons reverberate louder (+15% Waves XP); Lab City diffusion & scent quests shift slower.' }
  ];
  function dailyWeather(dateStr) {
    const k = dateStr || todayKey();
    const idx = Math.floor(strHash('wx:' + k) * WEATHER_MODES.length);
    return Object.assign({ day: k }, WEATHER_MODES[idx]);
  }

  /* Deterministic Weekly Noticeboard — pre-written pool, zero teacher maintenance! */
  const NOTICE_POOL = [
    { id: 'NB-01', sci: 'bio', title: 'Floating Apples in the Shallows', desc: 'Three apples drifted south out of the Upside-Down Orchard. Fish them out before they turn blue.', reward: '+40 coins · +20 Compost Rep' },
    { id: 'NB-02', sci: 'chem', title: 'Dry CuSO₄ Delivery', desc: 'Collect anhydrous white powder from the Shallows and reach Lab City before it rains.', reward: '+40 coins · +20 Periodic Rep' },
    { id: 'NB-03', sci: 'phys', title: 'Clockfields Pendulum Drift', desc: 'Tock says the east windmill is running 0.4 s slow. Recalibrate its length.', reward: '+40 coins · +20 Newtonian Rep' },
    { id: 'NB-04', sci: 'bio', title: 'Turgid Turnip Emergency', desc: 'Salty spray wilted 3 turnip crates in Osmosis Fjord. Soak them in pure water.', reward: '+40 coins · +20 Compost Rep' },
    { id: 'NB-05', sci: 'chem', title: 'Fizzing Puddle Patrol', desc: 'Sweep 2 stray lithium pebbles off the Alkali Flats boardwalk before high tide.', reward: '+40 coins · +20 Periodic Rep' },
    { id: 'NB-06', sci: 'phys', title: 'Echo Canyon Noise Complaint', desc: 'A rogue echo is correcting hikers\' units. Damp 2 canyon reflectors.', reward: '+40 coins · +20 Newtonian Rep' },
    { id: 'NB-07', sci: 'bio', title: 'Over-Watered Fern Mop-Up', desc: 'Clear 2 soggy ferns flooding the Old Mini Greenhouse footpath.', reward: '+40 coins · +20 Compost Rep' },
    { id: 'NB-08', sci: 'chem', title: 'Distilla\'s Boiling-Point Rush', desc: 'Deliver 2 flasks of fractional espresso from Shallows Café to Lab City warm.', reward: '+40 coins · +20 Periodic Rep' },
    { id: 'NB-09', sci: 'phys', title: 'Bernie\'s Missing Spanner', desc: 'Magnetically unstick Scrap-Magnet Bernie\'s favourite spanner from the Lodestone Quarry.', reward: '+40 coins · +20 Newtonian Rep' },
    { id: 'NB-10', sci: 'bio', title: 'Equilibrium Valley Spring Sample', desc: 'Bring a crystal-clear vial from the Equilibrium Valley waterfall to Granny Mycelia.', reward: '+40 coins · +20 Compost Rep' },
    { id: 'NB-11', sci: 'chem', title: 'Lab City Welcome Mat Spill', desc: 'Neutralise an acid drip outside Captains Till & Bell\'s Mall without overshooting pH 7.', reward: '+40 coins · +20 Periodic Rep' },
    { id: 'NB-12', sci: 'phys', title: 'Margin Inspection Dodging', desc: 'Deliver 3 un-highlighted revision sheets past a Margin Gremlin in The Syllabus.', reward: '+40 coins · +20 Newtonian Rep' }
  ];
  function weeklyBounties(dateStr) {
    const wk = weekKey(dateStr);
    const pool = NOTICE_POOL.slice();
    const out = [];
    for (let i = 0; i < 3 && pool.length; i++) {
      const idx = Math.floor(strHash(wk + ':' + i) * pool.length);
      out.push(pool.splice(idx, 1)[0]);
    }
    return { week: wk, items: out };
  }

  /* Deterministic Roaming NPCs — patrol real hex routes every day! */
  const ROAMERS = [
    { id: 'kevin', name: 'Kevin the Last Electron', role: 'Roaming · Static Hills ↔ Lab City', route: [[36,10],[34,11],[31,14],[33,12],[38,10],[40,11]], desc: 'Zips daily between Static Hills & Lab City looking for a welcoming outer shell (insists he is NOT one of those unruly Rogue Electrons back on Cakeland Island!).' },
    { id: 'examiner', name: 'The Lost Examiner', role: 'Roaming · Sublimation Crags', route: [[17,9],[18,9],[25,9],[27,9],[26,10],[25,10]], desc: 'Took a wrong turn at Obsidian Pass 3 years ago and refuses to ask for directions because "maps weren\'t on the specification."' },
    { id: 'pipette', name: 'Salty Pete (Shallows Scout)', role: 'Roaming · Shallows ↔ Alkali Flats', route: [[42,25],[43,27],[44,29],[45,27],[41,25],[41,26]], desc: 'Periodic League crystal-born scout whose beard turns blue in rain (hydrated CuSO₄) and flaky white in dry sun — trades daily Chemistry checks for +35c & +1 Free Move!' }
  ];
  function roamingPos(id, dateStr) {
    const r = ROAMERS.find(x => x.id === id);
    if (!r) return null;
    const k = dateStr || todayKey();
    const idx = Math.floor(strHash('roam:' + id + ':' + k) * r.route.length);
    const [c, row] = r.route[idx];
    return { c, r: row, npc: r };
  }

  /* ==================== 60×38 HAND-PAINTED CONTINENT (WITH REAL 1:1 LIVE CAKELAND EMBEDDED!) ==================== */
  const HEART_C0 = 20, HEART_R0 = 24; // Even row offset preserves exact odd-r hex parity of BL.ROWS_TXT (20x13)!
  const EXP_ROWS_TXT = [
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 00
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~^^^~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 01
    '~~~~~~~~~~~~~~~~~~~~~~~^yYYYyYYy^~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 02  The Syllabus
    '~~~~~~~~~~~~~~~~~~~~~^yYYYYYYYYYYy^~~~~~~~~~~~~~~~~~~~~~~~~~', // 03
    '~~~~~~~~~~~~~~~~~~~~^YYYYyYYYYyYYYY^~~~~~~~~~~~~~~~~~~~~~~~~', // 04
    '~~~~~~~~~~~~~~~~~~~~^yYYYYYYYYYYYYy^~~~~~~~~~~~~~~~~~~~~~~~~', // 05
    '~~~~~~~~~~~~~~^~~^^~^nYYYyyYYyyYYYn^~~~^^~~~~~~~~~~~~~~~~~~~', // 06
    '~~~~~~~~~~~~^II^^II^^^nnn^^^^Y^nnn^^^ssSSs^~~~~~~~~~~~~~~~~~', // 07  G8=(29,7)
    '~~~~~~~~~~~^IIiIIiII^nVVVIIiIi^nnssSSssSOo~~~~~~~~~~~~~~~~~~', // 08  obsidian=(25,8)
    '~~~~~~~~~^^IIiIIiIVV=VVVViiiIIinssSSSsSSsOOOo~~~~~~~~~~~~~~~', // 09  Glacial River
    '~~~~~~~^JJJ^IIiIVVVV=VVVVViiIIIisSSSSsSOoOOoOo~~~~~~~~~~~~~~', // 10
    '~~~~~^JJjJJJ^iIVVVVVWWVVVVViiIisssSSssOOOoOOoOo~~~~~~~~~~~~~', // 11  Equilibrium Tarn
    '~~~~JJjJJJjjJ^VVVVVVv=VVVV#L####SSnn^nOOoOoOO^~~~~~~~~~~~~~~', // 12  Equilibrium Valley + Lab City North Wall & Gate (27,12)
    '~~~JJJJjJJJJJFFVVVVVvB#####LLLL###nn^^n^noOo^^n^^MMmMM~~~~~~', // 13  Valley Bridge + Lab City North Battlements
    '~~JJjJJJjjJJJFFfVVVV=v#LLLLLLLLLL##KKkKKkKKkKKn^MMmMMmMM~~~~', // 14  Lab City Walled Quarter + Clockfields
    '~~JJJJJJJjJJJFFfFFff=f#LLLLLLLLLLl#KKWKKkKKkKKkK^nMmMMmMM~M~', // 15  Pendulum Pond + Magnetic Sea-Stack (58,15)
    '~~~JJjJJJJjjJJFfFFff=f#LlLLLLLLLLL#KKkKKkKKkKKkKMMMmMMmMM~~~', // 16  G3=(13,16), G6=(48,16)
    '~~~~jWjJJjJJJFFFfFF=ff#LLLLLLLLLLLLKKkKKkKKkKKKn^MmMMmMMm~~~', // 17  Jungle Lagoon (5,17) + Lab City East Gate (34,17)
    '~~~~JJjJJJjjJFFfFFfBffLLLLLLLLLLLL#KKkKKkKKkKKkK^nMMmMMm~~~~', // 18  Glacial Bridge (19,18) + Lab City West Gate (22,18)
    '~~~~~JJJJjJJJFFffFF=ff#LLLLLLLLLLL#KKkKKkKKkKKKn^MmMMmM~~~~~', // 19  Lab City East Battlements
    '~~~~~~JJJjJJJFFfbFFf=f#LlLLLLLLl#L#KkKKkKKkKKkKKnn^^n~~~~~~~~', // 20  Lab City South Gate (33,20) + Eastern sea inlet
    '~~~~~~~JJjJJJFFfFbFf=f###WWWBWWW#uuuUUuUUuUUuUUu^ppPPpP~~~~~', // 21  Lab City Stone Harbour Wall & Pier (28,21)
    '~~~~~~~~~^JJFFffFFFf=WWWWWWWWWWWWWWUUuUUuUUuUUun^pPPppPPp~~~', // 22
    '~~~~~~~~~~===B====B=WWWWWWWWWWWWWWWUUuUUuUUuUUuU^nPPppPPp~~~', // 23  Moss-Brook: G4 Sluice=(13,23), Main Hwy=(18,23)
    '~~~~~~~~~~ttTTTTnnFWWWWWWWWWWWWWWWWWWWWWWUUuUUuUpPPppPPpp~P~', // 24  Cliff headland divides Fjord from Ring-1; G7=(48,24)
    '~~~~~~~~~tTTTTTtnFWWWWWWWWWWWWWWWWWWWWWWWUUuUUuU^nPPppPPp~~~', // 25
    '~~~~~~~~tTTTttTC~FWWWWWWWWWWWWWWWWWWWWWWWuUUuUUun^ppPPppPP~~', // 26  Fjord Cliff Alcove (15,26)
    '~~~~~~~tTTt~~~~~~FWWWWWWWWWWWWWWWWWWWWWWWdDDdDuU^CEeCCnn~~~~', // 27  Osmosis Fjord inlet
    '~~~~~~tTT~~~~~~~~FBBBWWWWWWWWWWWWWWWWWWWWDDdDDdDCeEEeEEeE~~~', // 28  Broken Bridge (18..20,28)
    '~~~~TBtTTt~~~~~~~WWWWWWWWWWWWWWWWWWWWWWWWdDDdAaACeEEeEEeE~~~', // 29  Mendel's Atoll (4,29) + Jetty (5,29)!
    '~~~~~tTTTTt~~~~~~WWWWWWWWWWWWWWWWWWWWWWWWDDdAAaAAeEEeEEeE~~~', // 30  G5=(44,30), Pneumatic=(48,30)
    '~~~~tTTTTTTt~~~~~WWWWWWWWWWWWWWWWWWWWWGGGDDAAaAAaeEEeEEeE~~~', // 31  Ancient Gate (38..40,31)
    '~~~~tTTtTTTt~~~~~WWWWWWWWWWWWWWWWWWWWWWWWdDAAaAAaAeEEeEEe~~~', // 32
    '~~~~~ttTTTt~~~~~~~WWWWWWWWWWWWWWWWWWWWWWWDDAAaAAaAeEEeEE~~~~', // 33
    '~~~~~~~tt~~~~~~~~~~WWWWWWWWWWWWWWWWWWWWWW~~AAaAAa~eEEeE~~~~~', // 34  Alkali Salt-Bay
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~aAa~~~~~~~~~~~~~', // 35
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 36
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~'  // 37
  ];
  const CHAR_TO_BIOME = {
    '~': 'sea', 'W': 'lake', '=': 'river', 'B': 'bridge', 'G': 'gate_path',
    '^': 'mtn', 'n': 'mtn', 'C': 'cliff', 'b': 'bog', '#': 'wall',
    'Y': 'crammer', 'y': 'crammer',
    'I': 'sublimation', 'i': 'sublimation',
    'V': 'valley', 'v': 'valley',
    'L': 'labcity', 'l': 'labcity',
    'F': 'fungal', 'f': 'fungal',
    'J': 'jungle', 'j': 'jungle',
    'T': 'osmosis', 't': 'osmosis',
    'S': 'static', 's': 'static',
    'O': 'orchard', 'o': 'orchard',
    'K': 'clock', 'k': 'clock',
    'M': 'magnetic', 'm': 'magnetic',
    'U': 'shallows', 'u': 'shallows',
    'P': 'prism', 'p': 'prism',
    'D': 'oil', 'd': 'oil',
    'A': 'reef', 'a': 'reef',
    'E': 'echo', 'e': 'echo'
  };
  function heartTileAt(c, r) {
    const lc = c - HEART_C0, lr = r - HEART_R0;
    if (lc < 0 || lc >= 20 || lr < 0 || lr >= 13) return null;
    if (typeof BL !== 'undefined' && BL.ROWS_TXT && BL.ROWS_TXT[lr]) return BL.ROWS_TXT[lr][lc] || '~';
    return null;
  }
  function subTileAt(c, r) {
    if (r < 0 || r >= CROWS || c < 0 || c >= CCOLS) return '~';
    return (EXP_ROWS_TXT[r] && EXP_ROWS_TXT[r][c]) || '~';
  }
  function biomeAt(c, r) {
    if (r < 0 || r >= CROWS || c < 0 || c >= CCOLS) return 'sea';
    if (c >= HEART_C0 && c < HEART_C0 + 20 && r >= HEART_R0 && r < HEART_R0 + 13) {
      if (r === 28 && c === 20) return 'bridge';
      if (r === 31 && (c === 38 || c === 39)) return 'gate_path';
      const ch = heartTileAt(c, r);
      if (ch && ch !== '~') {
        if (ch === 'B') return 'bridge';
        if (ch === 'o' || ch === '=') return 'river';
        return 'heart';
      }
      return r >= 35 ? 'sea' : 'lake';
    }
    return CHAR_TO_BIOME[subTileAt(c, r)] || 'sea';
  }

  /* ==================== ZONES, PACING GATES & UNDERWORLD LOOPBACKS ==================== */
  const ZONES = [
    { id: 'heart', ring: 0, name: 'Cakeland Island (Chapters 1–2)', c: 27, r: 28, lc: 29, lr: 34.4, desc: 'Your real 1:1 20×13 live Cakeland Island inside the Great Inland Lake — connects in Chapter 3 via (0,4) Broken Bridge & (18,7) Ancient Gate.' },
    { id: 'labcity', ring: 1, name: 'Lab City (Town Hub)', c: 29, r: 17, lc: 28.2, lr: 12.95, desc: 'Walled grid-plan capital built atop the buried First Lab — lined with civic halls, apothecaries, workshops & 4 bureaucratic stone gates. Half the shopkeepers & citizens are currently away because Lord Rote issued Emergency Circular 42-Z summoning everyone north for a "Compulsory Doorway & Mock-Exam Audit" (impossible to pass thanks to the 3 cm Standard Metre mistake!), while guild crafters hurried out into the biomes to patch the Pre-Spec Trio leaks!' },
    { id: 'valley', ring: 1, name: 'The Equilibrium Valley', c: 22, r: 12, lc: 22, lr: 9.6, desc: 'Tranquil animated waterfall valley on the Glacial River — glowing footbridges, First-Lab waterwheel & daily Spring (randomly grants Oasis Rest: Full HP/Mana + 4 Moves OR fills your portable Homeostasis Flask!).' },
    { id: 'fungal', ring: 1, name: 'Deep Fungal Woods', c: 17, r: 17, lc: 16, lr: 21, desc: 'Compost Guildhall (Granny Mycelia & Bramble), Dormant Seed Vault (where Sporomaw sleeps beneath!), The Misplaced Mitochondrion & Moss-Brook.' },
    { id: 'shallows', ring: 1, name: 'Copper Sulphate Shallows', c: 41, r: 24, lc: 43, lr: 22.8, desc: 'Periodic League Hall (Baron Von Beaker, Chroma, Salty Pete), Distilla\'s Fractional Café & The Pentahydrate (blue in rain, white when dry!).' },
    { id: 'clock', ring: 1, name: 'Clockwork Clockfields', c: 42, r: 17, lc: 41, lr: 19.4, desc: 'Pendulum Windmill (3 cm too short — making everyone perpetually 4 minutes early!), Tock\'s Steed Tuning Bench, Grand Clocktower & The Late Mayor.' },
    { id: 'jungle', ring: 2, name: 'The Old Mini Greenhouse', c: 8, r: 16, lc: 7, lr: 18, desc: '300-foot feral jungle cape (Sporomaw\'s nerve endings reacting to leaking nutrients!) — Dr. Moss, Shattered Terracotta Ruins & The Sunken Stoma.' },
    { id: 'osmosis', ring: 2, name: 'The Osmosis Fjord', c: 9, r: 31, lc: 7, lr: 33, desc: 'Deep coastal fjord — Semi-Permeable Lighthouse (Tide-Watcher Sal), Brine Barrel shop, Wilted Celery, Plasmolysed Raisin & Sir Fluffington IV.' },
    { id: 'reef', ring: 2, name: 'The Alkali Flats', c: 45, r: 32, lc: 46, lr: 34.2, desc: 'Southern crescent Salt-Bay — Fizzing Lithium Pebbles, Tarnished Copper Pennies & The Halide Bullies (Chlorine & Bromine).' },
    { id: 'static', ring: 2, name: 'Static Hills & Upside-Down Orchard', mapLabel: 'STATIC HILLS & ORCHARD', c: 37, r: 10, lc: 40, lr: 8.2, desc: 'Patrolled by ROAMING Kevin the Last Electron! Voltage Spire, Fallen Apple Crater & Floating Picnic.' },
    { id: 'sublimation', ring: 2, name: 'The Sublimation Crags', c: 16, r: 9, lc: 15, lr: 7.4, desc: 'Dry-ice ridges north of Equilibrium Valley — Overdue Library Annex, Book-Drop & ROAMING Lost Examiner.' },
    { id: 'oil', ring: 2, name: 'The Cracking Oil-Fields', c: 42, r: 28, lc: 42, lr: 29.8, desc: 'Ancient buried-plankton hydrocarbon basins linking Biology & Chemistry — Fractional Sloth & Distilla\'s Fractional Café.' },
    { id: 'magnetic', ring: 3, name: 'The Magnetic Badlands', c: 53, r: 16, lc: 53, lr: 19, desc: 'Eastern headland — Lodestone Quarry (Scrap-Magnet Bernie), Sir Friction & The North-Pole Monolith.' },
    { id: 'prism', ring: 3, name: 'Prism Peaks', c: 53, r: 24, lc: 53, lr: 26, desc: 'Newtonians\' Rainbow Hall (Sir Isaac Pip & Mira), Stellar Observatory & Perpetual-Motion Golem.' },
    { id: 'echo', ring: 3, name: 'The Echo Canyons', c: 52, r: 31, lc: 52, lr: 33.2, desc: 'Whispering Amphitheatre (Hark the Unheard), Echo-Chamber Bat, Longitudinal Worm, Pedantic Echo & The Infinite Reverb.' },
    { id: 'crammer', ring: 3, name: 'The Syllabus', c: 29, r: 4, lc: 29, lr: 2, desc: 'Cliff-ringed northern fortress built by Inspector Rote\'s descendants after the Great Schism — Beige Exam Hall (Lord Rote & Proctor Margin), Resit Shed, Margin Gremlins & The 90-Minute Invigilator.' }
  ];

  const WATER_LABELS = [
    { name: 'THE REVISION SEA', c: 4.5, r: 6.5, sz: 15 },
    { name: 'THE REVISION SEA', c: 53, r: 6.5, sz: 15 },
    { name: 'GREAT INLAND LAKE', c: 29, r: 22.8, sz: 12 },
    { name: 'OSMOSIS FJORD', c: 13.5, r: 28.5, sz: 11.5 },
    { name: 'ALKALI SALT-BAY', c: 39.5, r: 35.8, sz: 11.5 }
  ];

  /* 60 Named Mainland Sub-Places across all 15 non-Cakeland zones (4 per zone — faint cartographic labels + step/hover names!) */
  const SUB_PLACES = [
    // Lab City (4 — positioned in clean open squares/avenues clear of building roofs & resident NPCs!)
    { b: 'labcity', c: 24.5, r: 17.65, name: 'Botanical Quarter' },
    { b: 'labcity', c: 28, r: 18, name: 'Fountain Square' },
    { b: 'labcity', c: 29.4, r: 14, name: 'North Terrace' },
    { b: 'labcity', c: 30.6, r: 20, name: 'Harbour Walk' },
    // Equilibrium Valley (4)
    { b: 'valley', c: 21, r: 10, name: 'Cascade Mist-Bank' },
    { b: 'valley', c: 24, r: 11, name: 'Millrace Terrace' },
    { b: 'valley', c: 19, r: 12, name: 'Control Monks\' Steps' },
    { b: 'valley', c: 21, r: 12, name: 'Glacial Moss Glen' },
    // Deep Fungal Woods (4)
    { b: 'fungal', c: 16, r: 15, name: 'Hyphae Clearing' },
    { b: 'fungal', c: 18, r: 18, name: 'Spore-Cap Canopy' },
    { b: 'fungal', c: 15, r: 21, name: 'Moss-Brook Bend' },
    { b: 'fungal', c: 17, r: 25, name: 'Lake-Road Brink' },
    // The Old Mini Greenhouse (4)
    { b: 'jungle', c: 8, r: 11, name: 'Shattered Glass Rim' },
    { b: 'jungle', c: 11, r: 15, name: 'Bramble Threshold' },
    { b: 'jungle', c: 6, r: 18, name: 'Jungle Lagoon Shore' },
    { b: 'jungle', c: 10, r: 19, name: 'Giant Fern Overpass' },
    // The Osmosis Fjord (4)
    { b: 'osmosis', c: 11, r: 25, name: 'Freshwater Spring Bank' },
    { b: 'osmosis', c: 8, r: 28, name: 'Brine-Spray Cliffs' },
    { b: 'osmosis', c: 6, r: 30, name: 'Mendel\'s Shoals' },
    { b: 'osmosis', c: 9, r: 33, name: 'Plasmolysis Point' },
    // Copper Sulphate Shallows (4)
    { b: 'shallows', c: 37, r: 21, name: 'Anhydrous Causeway' },
    { b: 'shallows', c: 44, r: 22, name: 'Blue-Crystal Pans' },
    { b: 'shallows', c: 41, r: 25, name: 'Titration Pier' },
    { b: 'shallows', c: 45, r: 26, name: 'Hydrate Flats' },
    // Clockwork Clockfields (4)
    { b: 'clock', c: 38, r: 15, name: 'Pendulum Pond Bank' },
    { b: 'clock', c: 44, r: 15, name: 'Four-Minutes-Early Meadow' },
    { b: 'clock', c: 37, r: 19, name: 'Gear-Tooth Heath' },
    { b: 'clock', c: 44, r: 19, name: 'Escapement Ridge' },
    // Static Hills & Upside-Down Orchard (4)
    { b: 'static', c: 35, r: 8, name: 'Amber-Rod Slope' },
    { b: 'static', c: 34, r: 11, name: 'Van de Graaff Bluff' },
    { b: 'orchard', c: 42, r: 9, name: 'Zero-G Cider Grove' },
    { b: 'orchard', c: 42, r: 12, name: 'Hovering Bough Lane' },
    // Sublimation Crags (4)
    { b: 'sublimation', c: 14, r: 8, name: 'Dry-Ice Terrace' },
    { b: 'sublimation', c: 18, r: 9, name: 'Hoarfrost Pass' },
    { b: 'sublimation', c: 26, r: 9, name: 'Obsidian Smuggler Ledge' },
    { b: 'sublimation', c: 29, r: 10, name: 'Turnstile Approach' },
    // The Cracking Oil-Fields (4)
    { b: 'oil', c: 41, r: 27, name: 'Plankton Shale Basin' },
    { b: 'oil', c: 45, r: 27, name: 'Refinery Catwalk' },
    { b: 'oil', c: 42, r: 30, name: 'Bitumen Hollow' },
    { b: 'oil', c: 41, r: 30, name: 'Ancient Causeway Landing' },
    // The Alkali Flats (4)
    { b: 'reef', c: 46, r: 29, name: 'Sodium Mist Crossing' },
    { b: 'reef', c: 44, r: 31, name: 'Halide Salt-Crust' },
    { b: 'reef', c: 47, r: 32, name: 'Universal Violet Shoal' },
    { b: 'reef', c: 45, r: 34, name: 'Group-1 Surf' },
    // The Magnetic Badlands (4)
    { b: 'magnetic', c: 50, r: 14, name: 'Iron-Filing Dunes' },
    { b: 'magnetic', c: 55, r: 14, name: 'Flux-Line Scarp' },
    { b: 'magnetic', c: 51, r: 18, name: 'Lodestone Pit Rim' },
    { b: 'magnetic', c: 55, r: 18, name: 'South-Seeking Cape' },
    // Prism Peaks (4)
    { b: 'prism', c: 50, r: 22, name: 'Refraction Saddle' },
    { b: 'prism', c: 54, r: 21, name: 'Ultraviolet Crag' },
    { b: 'prism', c: 50, r: 25, name: 'Dispersion Steps' },
    { b: 'prism', c: 56, r: 25, name: 'Spectrum Overlook' },
    // The Echo Canyons (4)
    { b: 'echo', c: 50, r: 28, name: 'Rarefaction Gorge' },
    { b: 'echo', c: 55, r: 28, name: 'Decibel Terrace' },
    { b: 'echo', c: 50, r: 32, name: 'Reverb Hollow' },
    { b: 'echo', c: 55, r: 32, name: 'Whisper-Wall Rim' },
    // The Syllabus (4)
    { b: 'crammer', c: 25, r: 3, name: 'Two-Centimetre Margin' },
    { b: 'crammer', c: 31, r: 2, name: 'Black-Ink Promenade' },
    { b: 'crammer', c: 26, r: 5, name: 'Candidate Courtyard' },
    { b: 'crammer', c: 32, r: 6, name: 'Mark-Scheme Rampart' }
  ];

  function subPlaceAt(c, r) {
    const b = biomeAt(c, r);
    let best = null, bestD = 5;
    for (let i = 0; i < SUB_PLACES.length; i++) {
      const sp = SUB_PLACES[i];
      if (sp.b !== b && !(b === 'orchard' && sp.b === 'static') && !(b === 'static' && sp.b === 'orchard')) continue;
      const d = hexDist([c, r], [sp.c, sp.r]);
      if (d < bestD) { bestD = d; best = sp; }
    }
    return best ? best.name : '';
  }

  const GATES = [
    { id: 'G1W', c: 20, r: 28, type: 'hard', name: 'Exit (0,4): The Broken Bridge', req: 'Beat Chapter 2 Bosses & Uncover the Mainland Blueprints', desc: 'Shattered during the Great Schism 1,000 years ago — Professor Cake rebuilds the western crossing across the Great Inland Lake straight to Lab City.' },
    { id: 'G1E', c: 39, r: 31, type: 'hard', name: 'Exit (18,7): The Ancient Gate', req: 'Complete Chapter 2 Bosses', desc: 'Sealed with blue containment runes during the First-Lab evacuation — opens onto the eastern shore near Copper Sulphate Shallows & Oil-Fields.' },
    { id: 'G3', c: 13, r: 16, type: 'hard', name: 'Dense Bramble Wall', req: 'Compost Rank 2 Shears OR Overclocked Lawnmower steed', desc: 'Blocks The Old Mini Greenhouse until you can trim the feral undergrowth.' },
    { id: 'G4', c: 13, r: 23, type: 'hard', name: 'Brackish Sluice Gate', req: 'Compost Rank 2 OR beat The Misplaced Mitochondrion', desc: 'Controls the tidal sluice bridge down into Osmosis Fjord.' },
    { id: 'G5', c: 44, r: 30, type: 'soft', name: 'Fizzing Alkali Mist', req: 'Periodic Rank 2 gear, Sal\'s Salt-Spray Poncho Wax, or your Tardigrade familiar (or brave the stinging mist with healing brews!)', desc: 'A stinging alkaline mist drifting off the Salt-Bay — prepared explorers breeze straight through, while daring ones can dash across with healing brews.' },
    { id: 'G6', c: 48, r: 16, type: 'hard', name: 'Granite Ridge Rockfall', req: 'Sentient Pogo Stick (F = kx leap) OR clear the Fault-Line Passage', desc: 'Blocks the eastern Magnetic Badlands headland.' },
    { id: 'G7', c: 48, r: 24, type: 'hard', name: 'Broken Prism Switchbacks', req: 'Newtonians Rank 2 tool, clear the First-Lab Pneumatic Tube, OR recover the Three Calibration Weights', desc: 'Blocks the climb up to Prism Peaks & Echo Canyons.' },
    { id: 'G8', c: 29, r: 7, type: 'hard', name: 'The Over-Polite Turnstile (Obsidian Pass)', req: 'Guild Rank 3 Candidate Number (Form 42-B in black ink) OR sneak via Obsidian Smugglers\' Tunnel', desc: 'Apologises profusely while demanding Form 42-B in black ink and refusing entry into The Syllabus without Rank 3.' }
  ];

  const UNDERWORLD_LINKS = [
    { id: 'UW1', name: 'Glowshroom Grove ↔ Dormant Seed Vault', path: [[32,28],[23,23],[15,19]], req: 'Unlock from the Seed Vault surface side (Deep Fungal Woods)!' },
    { id: 'UW2', name: 'Crystal Gallery ↔ Anhydrous Cavern', path: [[32,28],[37,26],[41,24]], req: 'Unlock from Periodic HQ (Copper Sulphate Shallows)!' },
    { id: 'UW3', name: 'Underworld Deep Vault ↔ The Buried First Lab', path: [[32,28],[30,23],[28,19]], req: 'Chapter 11 Finale — unlocks once the 3 Guild Grand Tasks solve the Cobblestone Leak!' }
  ];

  const POIS = [
    { ly: 'place', c: 27, r: 28, ic: '🏠', cakelab: true, name: 'The Cakelab', desc: 'Professor Cake\'s island workshop at (7,4) on Cakeland Island.' },
    { ly: 'place', c: 29, r: 17, ic: '🏛️', hubTab: 'guilds', name: 'Lab City · Mall & 4 Chapter Houses', desc: 'Central hub! Till & Bell\'s Mall, 4 Faction Chapter Houses & 4 bureaucratic gates (West: invasive-weed check · North: Form 42-B in black ink · East: 3 cm too narrow for the guard\'s clipboard · South: pH 6 vs pH 7 pavement quarantine).' },
    { ly: 'place', c: 28, r: 17, ic: '🥽', cakeLabCity: true, name: 'Professor Cake (Lab City Square)', desc: 'Confront Professor Cake beside Lab City Fountain with his sulphur-stained missing goggle from the Underworld Seal!' },
    { ly: 'event', c: 35, r: 15, ic: '✒️', vance: true, name: 'Prefect Vance (Clockfields Ambush)', desc: 'Crammer\'s operative Prefect Vance is ambushed by a hybrid off-syllabus Misconception — and their Red-Ink Stylus has jammed!' },
    { ly: 'gate', c: 22, r: 18, ic: '🌿', cityGate: 'west', name: 'Lab City West Gate (Invasive-Weed Quarantine)', desc: 'Compost Guild quarantine checkpoint — bring Granny Mycelia\'s Pressed Specimen Permit from Compost Guildhall (17,17) after proving yourself at the Dormant Seed Vault or Misplaced Mitochondrion!' },
    { ly: 'gate', c: 27, r: 12, ic: '📋', cityGate: 'north', name: 'Lab City North Gate (Form 42-B)', desc: 'Over-Polite Clerk demanding notarised Form 42-B in Carbon-Black Ink (from Town Hall, Apothecary & Till & Bell\'s Mall) OR Prefect Vance\'s Stamped Pass from Clockfields!' },
    { ly: 'gate', c: 34, r: 17, ic: '📏', cityGate: 'east', name: 'Lab City East Gate (3 cm Clipboard Jam)', desc: 'Cut into Lab City\'s eastern stone wall — 3 cm too narrow for the guard\'s clipboard! Confront Professor Cake (28,17), forge a 97 cm Folding Brass Hinge (31,19) & get the Assay Office 3 cm Tolerance Waiver (30,14).' },
    { ly: 'gate', c: 33, r: 20, ic: '🧪', cityGate: 'south', name: 'Lab City South Gate (pH 6 vs pH 7 Quarantine)', desc: 'Periodic League inspectors arguing over a damp cobblestone! Bring Distilla\'s Neutralised Espresso (42,28) + Standard Indicator Vial from Periodic League Hall (41,24) to settle it.' },
    { ly: 'place', c: 28, r: 19, ic: '🕳️', firstlab: true, name: 'Buried First Lab Hatch (Chapter 11)', desc: 'Beneath Lab City Fountain — M.A.R.V.-42, Half-Finished Lab Reports, Unattended Bunsens & the Pre-Spec Trio truth!' },
    { ly: 'place', c: 32, r: 18, ic: '🕊️', hubTab: 'pigeon', name: 'Barnaby\'s Perch & Lost-and-Found', desc: 'Pigeon Post fast-travel hub + daily lucky-dip Lost & Found stall.' },
    { ly: 'place', c: 22, r: 12, ic: '🌿', spring: true, name: 'The Equilibrium Valley', desc: 'Peaceful waterfall valley on the Glacial River — daily Spring randomly triggers Oasis Rest (Full HP/Mana + 4 Moves) OR fills your portable Homeostasis Flask (drink anywhere for Heal + 2 Moves)!' },
    { ly: 'place', c: 17, r: 17, ic: '🍄', guildhall: 'gh_bio', name: 'The Compost Guildhall', desc: 'Granny Mycelia & Bramble\'s toadstool greenhouse HQ.' },
    { ly: 'place', c: 15, r: 19, ic: '🚪', dun: 'seedvault', name: 'The Dormant Seed Vault', desc: 'Ancient underground vault — clearing it unseals the tunnel down to Glowshroom Grove!' },
    { ly: 'place', c: 6, r: 15, ic: '🏺', dun: 'terracotta', name: 'Shattered Terracotta Ruins', desc: 'Giant cracked plant-pot ruins inside The Old Mini Greenhouse.' },
    { ly: 'place', c: 9, r: 31, ic: '🗼', shop: 'sal', name: 'Semi-Permeable Lighthouse & Brine Barrel', desc: 'Tide-Watcher Sal\'s coastal shop selling osmotic brews at the tip of Osmosis Fjord.' },
    { ly: 'place', c: 16, r: 9, ic: '📚', dun: 'overdue', name: 'The Overdue Annex', desc: 'Frozen Spilled Stacks branch in Sublimation Crags.' },
    { ly: 'place', c: 15, r: 10, ic: '📮', shop: 'bookdrop', name: 'The Overdue Book-Drop', desc: 'Swap stray Pencil Case charms & First-Lab footnotes beside the Overdue Annex.' },
    { ly: 'place', c: 29, r: 4, ic: '🏫', guildhall: 'gh_rote_new', name: 'The Syllabus · Beige Exam Hall', desc: 'Lord Rote & Proctor Margin\'s sterile examination hall.' },
    { ly: 'place', c: 30, r: 6, ic: '📋', npcSprite: 'rote_margin', proctorMargin: true, name: 'Proctor Margin · 2 cm Margin Checkpoint', desc: 'Polite ruled-paper golem inspecting shoes, pigeons & working-out margins on the road to The Beige Exam Hall (+30c daily)!' },
    { ly: 'place', c: 27, r: 5, ic: '⏳', npcSprite: 'npc_invigilator', invigilatorNpc: true, name: 'The 90-Minute Invigilator (Tea-Break Desk)', desc: 'Hourglass-headed tweed gentleman outside The Beige Exam Hall — offers a stress-free daily Tea-Break Physics check (+30c & +15 Crammer\'s Rep)!' },
    { ly: 'place', c: 34, r: 5, ic: '📝', dun: 'resit', name: 'Exam Hall Resit Shed', desc: 'Patrolled by Silent Invigilators, Margin Gremlins & Rogue Highlighted Paragraphs.' },
    { ly: 'place', c: 39, r: 17, ic: '⚙️', shop: 'tock', name: 'Pendulum Windmill & Tock\'s Steed Bench', desc: 'Tune your Steed for extra moves & terrain hops!' },
    { ly: 'place', c: 41, r: 24, ic: '🧪', guildhall: 'gh_chem_new', shop: 'kiln', name: 'Periodic League Hall & Kiln Forge', desc: 'Baron Von Beaker & Chroma\'s crystal-trimmed guildhall + Salt-Pan Kiln Forge.' },
    { ly: 'place', c: 42, r: 28, ic: '☕', shop: 'distilla', name: 'Distilla\'s Fractional Espresso Café', desc: 'Boiling-point coffee brews bridging Shallows & Oil-Fields.' },
    { ly: 'place', c: 53, r: 24, ic: '🌈', guildhall: 'gh_phys_rainbow', name: 'The Newtonians\' Rainbow Hall', desc: 'Sir Isaac Pip & Prism-Maker Mira\'s Twin-Spire Prism Observatory casting a fading 7-band rainbow across Prism Peaks!' },
    { ly: 'place', c: 56, r: 25, ic: '💎', npcSprite: 'npc_snell', snellNpc: true, name: 'Dr. Quartz-Head Snell (Spectrum Overlook)', desc: 'Prism-Maker Mira\'s eccentric great-uncle whose crystal diffraction helmet fused to his lab collar in Year 0 — hosts the Seven-Beam Alignment & Sun-Only Solar Alignment!' },
    { ly: 'place', c: 28, r: 21, ic: '🚢', shop: 'barge', name: 'Weekend Travelling Lab-Barge (Fri–Sun)', desc: 'Captain Crumbs\' smuggled weekend barge docked beside H.M.S. Victoria Sponge — stocks rare luxury gear (290c–1,200c) & random rotating curios Friday–Sunday!' },
    { ly: 'place', c: 52, r: 31, ic: '🐸', npcSprite: 'hark_toad', name: 'Whispering Amphitheatre (Hark)', desc: 'Hark the Unheard\'s acoustic bowl in Echo Canyons.' },
    // Pathway Dungeons
    { ly: 'gate', c: 25, r: 8, ic: '⛏️', dun: 'obsidian', name: 'Obsidian Smugglers\' Tunnel', desc: 'Deep shortcut under Obsidian Wall sneaking past the Over-Polite Turnstile into The Syllabus!' },
    { ly: 'gate', c: 47, r: 21, ic: '💎', dun: 'faultline', name: 'The Fault-Line Passage', desc: 'Crystal cave linking Clockfields ↔ Prism Peaks under Granite Ridge.' },
    { ly: 'gate', c: 48, r: 30, ic: '📯', dun: 'pneumatic', name: 'First-Lab Pneumatic Tube', desc: '1,000-year-old brass delivery pipe linking Alkali Flats ↔ Echo Canyons.' },
    // Zone Bosses
    { ly: 'boss', c: 15, r: 15, ic: '⚡', boss: 'mito', name: 'The Misplaced Mitochondrion', desc: 'Deep Fungal Woods (Biology) — aggressively respiring fallen logs & sandwiches into ATP.' },
    { ly: 'boss', c: 9, r: 17, ic: '🌱', boss: 'stoma', name: 'The Sunken Stoma', desc: 'Old Mini Greenhouse (Biology) — inhales CO₂ and blasts high-pressure O₂ gusts.' },
    { ly: 'boss', c: 11, r: 32, ic: '🐦', boss: 'fluffington', name: 'Sir Fluffington IV', desc: 'Osmosis Fjord (Biology) — sheep-sized over-bred prize pigeon attacking with immense dignity.' },
    { ly: 'boss', c: 24, r: 4, ic: '⏱️', boss: 'timer90', name: 'The 90-Minute Invigilator', desc: 'The Syllabus — giant walking exam timer docking marks for not showing working.' },
    { ly: 'boss', c: 44, r: 18, ic: '🕰️', boss: 'mayor', name: 'The Late Mayor', desc: 'Clockfields (Physics) — attacks speed up & slow down with wave frequency.' },
    { ly: 'boss', c: 54, r: 17, ic: '🧭', boss: 'compass', name: 'The North-Pole Monolith', desc: 'Magnetic Badlands (Physics) — wildly spinning brass compass monolith.' },
    { ly: 'boss', c: 45, r: 25, ic: '💠', boss: 'pentahydrate', name: 'The Pentahydrate', desc: 'Copper Sulphate Shallows (Chemistry) — blue titan in rain, white anhydrous powder when dry.' },
    { ly: 'boss', c: 55, r: 22, ic: '♾️', boss: 'perpetual', name: 'Perpetual-Motion Golem', desc: 'Prism Peaks (Physics) — claims 110% efficiency until you expose wasted thermal heat.' },
    { ly: 'boss', c: 45, r: 32, ic: '☣️', boss: 'halides', name: 'The Halide Bullies (Cl & Br)', desc: 'The Alkali Flats (Chemistry) — Group 7 displacement thugs.' },
    { ly: 'boss', c: 50, r: 30, ic: '🔊', boss: 'reverb', name: 'The Infinite Reverb', desc: 'Echo Canyons (Physics) — eerie stone mouth echoing your own attacks 1 turn later.' },
    // Events & Treasure Coves
    { ly: 'event', c: 25, r: 20, ic: '✨', odd: 'bench', name: 'Suspiciously Warm Bench', desc: 'High specific heat capacity; still warm from last Tuesday. Sit for +2 Mana!' },
    { ly: 'event', c: 31, r: 15, ic: '✨', odd: 'coatrack', name: 'Unclaimed Lab Coat Rack', desc: 'Rummage 1,000-year-old pockets for stray Pencil Case charms or lore notes.' },
    { ly: 'event', c: 28, r: 10, ic: '✨', odd: 'signpost', name: 'Slightly Tilted Signpost', desc: 'Four arrows all painted "PROBABLY NORTH."' },
    { ly: 'event', c: 44, r: 11, ic: '✨', odd: 'picnic', name: 'The Floating Picnic', desc: 'Hovering cucumber sandwiches & a note from Dr. Snell in Upside-Down Orchard (+5 HP!).' },
    { ly: 'event', c: 39, r: 22, ic: '✨', odd: 'cart', name: 'Unlabelled Reagent Cart', desc: 'Three suspiciously clear bottles — test one with indicator for a free brew!' },
    { ly: 'event', c: 51, r: 29, ic: '✨', odd: 'echo', name: 'The Pedantic Echo', desc: 'Corrects your units ("metres per second, actually!") and drops 10 coins.' },
    { ly: 'place', c: 4, r: 29, ic: '⛵', odd: 'mendel', name: 'Skipper Mendel\'s Pea-Pod Sloop', desc: 'Walk out across the Osmosis Fjord wooden jetty to visit Skipper Mendel and test his tall/dwarf pea-plant genetics!' },
    { ly: 'event', c: 58, r: 15, ic: '📦', cove: 'magstack', sci: 'phys', name: 'Magnetic Sea-Stack Cove', desc: 'Paddle across 1 water tile on Archimedes\'s Duck for a Cursed Chest (+60c & +15 Phys Rep)!' },
    { ly: 'event', c: 58, r: 24, ic: '📦', cove: 'prismislet', sci: 'phys', name: 'Prism Islet Cove', desc: 'Offshore islet reachable on Archimedes\'s Duck holding First-Lab Sticky Note #11 & optics loot (+60c & +15 Phys Rep)!' },
    { ly: 'event', c: 15, r: 26, ic: '📦', cove: 'fjordalcove', sci: 'bio', name: 'Fjord Cliff Alcove', desc: 'Sentient Pogo Stick cliff-leap alcove overlooking Osmosis Fjord (+60c & +15 Bio Rep)!' },
    // Wild Creature Encounters
    { ly: 'boss', c: 10, r: 14, ic: '🐝', den: 'bee', name: 'The Pollinator Bouncer', desc: 'Old Mini Greenhouse (Biology) · +25c & +15 Bio Rep.' },
    { ly: 'boss', c: 14, r: 24, ic: '🥬', den: 'celery', name: 'The Wilted Celery Stalk', desc: 'Osmosis Fjord (Biology) · +25c & +15 Bio Rep.' },
    { ly: 'boss', c: 26, r: 18, ic: '🧬', den: 'plasmid', name: 'The Runaway Plasmid', desc: 'Lab City / First Lab (Biology) · +25c & +15 Bio Rep.' },
    { ly: 'boss', c: 8, r: 20, ic: '🌿', den: 'fern', name: 'The Over-Watered Fern', desc: 'Old Mini Greenhouse (Biology) · +25c & +15 Bio Rep.' },
    { ly: 'boss', c: 45, r: 30, ic: '🫧', den: 'lithium', name: 'The Fizzing Lithium Pebble', desc: 'Alkali Flats (Chemistry) · +25c & +15 Chem Rep.' },
    { ly: 'boss', c: 43, r: 26, ic: '🪙', den: 'penny', name: 'The Tarnished Copper Penny', desc: 'Shallows / Alkali Flats (Chemistry) · +25c & +15 Chem Rep.' },
    { ly: 'boss', c: 37, r: 10, ic: '🦡', den: 'badger', name: 'The Three-Coat Badger (α/β/γ)', desc: 'Static Hills (Physics) · +25c & +15 Phys Rep.' },
    { ly: 'boss', c: 34, r: 11, ic: '🧶', den: 'cardigan', name: 'The Static Cardigan', desc: 'Static Hills · Van de Graaff Bluff (Physics) · +25c & +15 Phys Rep.' },
    { ly: 'boss', c: 42, r: 20, ic: '📐', den: 'protractor', name: 'The Uncalibrated Protractor', desc: 'Clockfields / Prism (Physics) · +25c & +15 Phys Rep.' },
    { ly: 'boss', c: 32, r: 4, ic: '📏', den: 'margin', name: 'The Margin Gremlin', desc: 'The Syllabus · +25c & +15 Phys/Syllabus Rep.' },
    // The Goggles Union Walkout
    { ly: 'event', c: 24, r: 20, ic: '🥽', gogglesQuest: true, name: 'The Goggles Union Walkout', desc: '40 pairs of Lab City safety goggles are on strike over forehead-stretching & strap elasticity! (+55c & Flame-Test Goggles)' },
    // Wild Continent Creatures
    { ly: 'boss', c: 7, r: 18, ic: '🪷', den: 'lilypad', name: 'The Thing Under the Lily Pad', desc: 'Jungle Lagoon (Biology) · +25c & +15 Bio Rep.' },
    { ly: 'boss', c: 19, r: 13, ic: '🧬', den: 'denatured', name: 'The Denatured Protein', desc: 'Equilibrium Valley (Biology) · +25c & +15 Bio Rep.' },
    { ly: 'boss', c: 8, r: 13, ic: '🦠', den: 'amoeba', name: 'The Over-Qualified Amoeba', desc: 'Old Mini Greenhouse (Biology) · +25c & +15 Bio Rep.' },
    { ly: 'boss', c: 7, r: 30, ic: '🍇', den: 'raisin', name: 'The Plasmolysed Raisin', desc: 'Osmosis Fjord (Biology) · +25c & +15 Bio Rep.' },
    { ly: 'boss', c: 37, r: 22, ic: '⚗️', den: 'catalyst', name: 'The Catalyst Gremlin', desc: 'Copper Sulphate Shallows (Chemistry) · +25c & +15 Chem Rep.' },
    { ly: 'boss', c: 45, r: 22, ic: '🦎', den: 'chameleon', name: 'The Chromatography Chameleon', desc: 'Copper Sulphate Shallows (Chemistry) · +25c & +15 Chem Rep.' },
    { ly: 'boss', c: 24, r: 14, ic: '🔥', den: 'bunsen', name: 'The Unattended Bunsen', desc: 'Lab City North Quarter (Chemistry) · +25c & +15 Chem Rep.' },
    { ly: 'boss', c: 41, r: 29, ic: '🦥', den: 'sloth', name: 'The Fractional Sloth', desc: 'The Cracking Oil-Fields (Chemistry) · +25c & +15 Chem Rep.' },
    { ly: 'boss', c: 50, r: 24, ic: '👤', den: 'shadow', name: 'The Stray Shadow', desc: 'Prism Peaks (Physics) · +25c & +15 Phys Rep.' },
    { ly: 'boss', c: 18, r: 8, ic: '👻', den: 'aether', name: 'The Ghost of the Aether', desc: 'Sublimation Crags (Physics) · +25c & +15 Phys Rep.' },
    { ly: 'boss', c: 53, r: 28, ic: '🦇', den: 'echobat', name: 'The Echo-Chamber Bat', desc: 'The Echo Canyons (Physics) · +25c & +15 Phys Rep.' },
    { ly: 'boss', c: 50, r: 16, ic: '🛡️', den: 'friction', name: 'Sir Friction', desc: 'The Magnetic Badlands (Physics) · +25c & +15 Phys Rep.' }
  ];

  // 22 Bespoke Lore Flavour Landmarks — rich environmental storytelling across every zone (click to inspect!)
  const FLAVOUR_LANDMARKS = [
    { id: 'waterwheel', c: 23, r: 11, key: 'lm_waterwheel', name: 'First-Lab Waterwheel', desc: 'An ancient wooden hydro-wheel turning gently beside the Equilibrium Valley tarn — still converting GPE to KE 1,000 years later.' },
    { id: 'crater', c: 41, r: 10, key: 'lm_crater', name: 'Giant Fallen Apple Crater', desc: 'The historic impact crater from the day gravity briefly forgot which way was down in the Upside-Down Orchard.' },
    { id: 'clocktower', c: 42, r: 16, key: 'lm_clocktower', name: 'The Grand Clocktower', desc: 'Chimes slightly early whenever the wind blows east — Tock insists its pendulum period is "within experimental uncertainty."' },
    { id: 'sundial', c: 45, r: 15, key: 'lm_sundial', name: 'Giant Brass Sundial', desc: 'Cast in bronze by the First Lab horologists — only accurate on Bright Sun days (refuses to comment during Rainy Fronts).' },
    { id: 'voltage', c: 39, r: 8, key: 'lm_voltage', name: 'The Voltage Spire', desc: 'A crackling brass Van de Graaff mast that makes every traveller\'s hair stand straight up within 2 hexes.' },
    { id: 'observatory', c: 51, r: 22, key: 'lm_observatory', name: 'Stellar Observatory', desc: 'Prism-Maker Mira\'s brass-domed telescope perched high on Prism Peaks, splitting starlight into bright spectral lines.' },
    { id: 'biodome', c: 7, r: 12, key: 'lm_biodome', name: 'Cracked Glasshouse Dome', desc: 'The original "Mini Greenhouse" roof — now burst wide open by 300-foot tropical ferns and enthusiastic guard cells.' },
    { id: 'vinearch', c: 4, r: 14, key: 'lm_vinearch', name: 'Overgrown Conservatory Arch', desc: 'A mossy stone greenhouse archway swallowed by climbing vines and giant orchids — marks the deep western trail toward the Jungle Lagoon.' },
    { id: 'quarry', c: 52, r: 15, key: 'lm_quarry', name: 'Scrap-Magnet Bernie\'s Lodestone Quarry', desc: 'Every spanner within half a mile is stuck firmly to the north wall of this iron-rich pit.' },
    { id: 'oilrig', c: 43, r: 28, key: 'lm_oilrig', name: 'Fractional Cracking Tower', desc: 'Separates long-chain hydrocarbons by boiling point — coolest gases at the top, thick bitumen at the bottom.' },
    { id: 'canyonarch', c: 54, r: 30, key: 'lm_canyonarch', name: 'Acoustic Stone Arch', desc: 'Shout a formula at the west pillar and a crisp echo replies with the rearranged version 1.2 seconds later.' },
    { id: 'geyser', c: 13, r: 9, key: 'lm_geyser', name: 'Frozen Dry-Ice Geyser', desc: 'Periodically vents dramatic clouds of solid-to-gas CO₂ mist across Sublimation Crags — zero liquid puddle left behind.' },
    { id: 'shipwreck', c: 6, r: 31, key: 'lm_shipwreck', name: 'The S.S. Beaker Shipwreck', desc: 'Ran aground on the Osmosis Fjord shoals in 1998 when the crew tried to desalinate the sea using a tea strainer.' },
    { id: 'turnippatch', c: 10, r: 25, key: 'lm_turnippatch', name: 'The Turgid Turnip Patch', desc: 'Freshwater spring turnips swollen taut by osmosis — strictly walled off from the salty fjord spray.' },
    { id: 'visking', c: 7, r: 27, key: 'lm_visking', name: 'Visking Tubing Tidal Gate', desc: 'A giant semi-permeable membrane stretched across the tidal rock pool — lets water molecules slip through while blocking starch!' },
    { id: 'belltower', c: 33, r: 3, key: 'lm_belltower', name: 'The Exam-Bell Tower', desc: 'Tolls precisely every 90 minutes across The Syllabus plateau — Lord Rote sets his pocket watch by it.' },
    { id: 'alkaligeyser', c: 47, r: 33, key: 'lm_alkaligeyser', name: 'Fizzing Alkali Basin', desc: 'A bubbling lilac-and-cyan salt pool where stray Group 1 pebbles sizzle loudly into hydrogen gas.' },
    { id: 'sporetree', c: 14, r: 18, key: 'lm_sporetree', name: 'The Great Mother Toadstool', desc: 'A glowing 60-foot fungal canopy that releases bioluminescent spores across Deep Fungal Woods at dusk.' },
    { id: 'noticeboard', c: 30, r: 18, key: 'lm_noticeboard', name: 'Lab City Weekly Noticeboard', desc: 'Covered in pinned guild bounties, lost-spanner flyers, and Lord Rote\'s Emergency Circular 42-Z summons.' },
    { id: 'botanypark', c: 25, r: 16, key: 'lm_botanypark', name: 'Lab City Botanical Gardens', desc: 'A sunlit glass conservatory and specimen garden on West Avenue — tended only by a skeleton crew while most botanists are fighting feral ferns in the Old Mini Greenhouse.' },
    { id: 'alchemtower', c: 33, r: 16, key: 'lm_alchemtower', name: 'Periodic Glassworks & Market', desc: 'Striped market awnings and cobalt-roofed alchemy workshops on East Avenue — half the stalls stand shuttered under Circular 42-Z waiting to reopen.' },
    { id: 'harbour', c: 28, r: 20, key: 'lm_harbour', name: 'Great Lake Harbour Boathouse', desc: 'The timber customs house & boathouse overseeing Lab City Pier and watching across the Great Inland Lake toward Cakeland Island.' },
    // 9 Additional Useful Grid-City Buildings (shuttered by Circular 42-Z — ready to unlock as shops, trainers & quests!)
    { id: 'city_townhall', c: 26, r: 14, key: 'city_townhall', name: 'Mayor\'s Boarded-Up Town Hall', desc: 'Planked shut with a crisp Crammer notice: "CLOSED FOR COMPULSORY 1.00 m DOORWAY AUDIT (CURRENTLY 0.97 m)." Will reopen once the city regains control!' },
    { id: 'city_assay', c: 30, r: 14, key: 'city_assay', name: 'Guild Assay & Standards Office', desc: 'Where weights, balances, and pipettes are normally certified — currently deserted because every inspector was summoned north to The Syllabus.' },
    { id: 'city_telegraph', c: 32, r: 14, key: 'city_telegraph', name: 'Clockwork Post & Telegraph Office', desc: 'Brass pneumatic-tube exchange beside Barnaby\'s district; runs 4 minutes early due to the 3 cm pendulum error. Future continental dispatch hub!' },
    { id: 'city_library', c: 24, r: 15, key: 'city_library', name: 'Lab City Public Library & Map Room', desc: 'Tall slate-roofed reading hall packed with half-burned First-Lab manuals & continental charts — temporarily closed for "Off-Syllabus Stocktaking."' },
    { id: 'city_theatre', c: 27, r: 15, key: 'city_theatre', name: 'The Old Lecture Theatre', desc: 'Golden-domed amphitheatre where Archimedes Cake once taught unified Natural Philosophy. Waiting for students to bring all three sciences back together!' },
    { id: 'city_inn', c: 33, r: 15, key: 'city_inn', name: '"The Tilted Meniscus" Inn', desc: 'Warm timber tavern where visiting scholars used to trade rumours — a sign on the door reads: "Gone to Equilibrium Valley to calm down. Back once the audit blows over."' },
    { id: 'city_apothecary', c: 24, r: 17, key: 'city_apothecary', name: 'Grand Apothecary & Tonic Dispensary', desc: 'Emerald-roofed herbalist & brewmaker\'s shop on West Main Street — shuttered while the proprietor hunts clean reagents in the Shallows.' },
    { id: 'city_bathhouse', c: 25, r: 19, key: 'city_bathhouse', name: 'Bunsen Steamworks & Bathhouse', desc: 'Geothermal public steamworks fed by First-Lab pipes — closed for pressure safety while Magmaw is overheating beneath Cakeland!' },
    { id: 'city_foundry', c: 31, r: 19, key: 'city_foundry', name: 'Brass Foundry & Calibration Forge', desc: 'Brick-and-iron workshop for forging custom gear & steed upgrades — locked up while the smiths are queued at Lord Rote\'s mock-exam audit.' }
  ];

  // Scenic maritime Easter egg out in the northern Revision Sea (clickable for lore!)
  const SEA_DETAILS = [
    { id: 'serpent', c: 54, r: 4, key: 'sea_serpent', name: 'Loch Labby (Distant Sea-Serpent)', desc: 'Shy northern sea-serpent who only surfaces when nobody has a camera or a control variable.' }
  ];

  // 22 Verified Hex-by-Hex Dry Walking Roads (cross water ONLY over Bridges / Ancient Gate causeway!)
  const ROADS = [
    [[20,28],[19,28],[18,28],[17,28]],
    [[17,28],[17,27],[17,26],[17,25],[18,24],[18,23],[18,22],[17,21],[18,20],[18,19],[19,18],[20,18],[21,18],[22,18],[23,18],[24,18],[25,18],[26,18],[27,18],[28,18],[29,18],[29,17]],
    [[29,17],[29,18],[28,18],[27,18],[26,18],[25,18],[24,18],[23,18],[22,18],[21,18],[20,18],[19,18],[18,18],[17,17]],
    [[17,17],[16,17],[15,17],[14,17],[13,17],[13,16]],
    [[13,16],[12,16],[11,16],[10,16],[9,16],[8,16],[7,16],[6,15]],
    [[17,17],[17,18],[16,19],[16,20],[15,21],[15,22],[14,22],[13,23]],
    [[13,23],[13,24],[12,25],[12,26],[11,26],[10,27],[9,27],[8,27],[8,28],[8,29],[9,30],[9,31]],
    [[8,29],[7,29],[6,29],[5,29],[4,29]],
    [[29,17],[29,16],[28,15],[28,14],[27,13],[27,12],[27,11],[26,11],[25,11],[24,12],[23,12],[22,12]],
    [[27,12],[27,11],[28,10],[28,9],[29,8],[29,7],[29,6],[28,5],[29,4]],
    [[29,17],[30,17],[31,17],[32,17],[33,17],[34,17],[35,17],[36,17],[37,17],[38,17],[39,17]],
    [[39,17],[40,17],[41,17],[42,17],[43,17],[44,18]],
    [[44,18],[45,18],[46,18],[46,17],[47,16],[48,16],[49,16],[50,16],[51,16],[52,16],[53,16],[54,16],[54,17]],
    [[39,17],[40,17],[41,17],[42,16],[42,15],[43,14],[43,13],[44,12],[44,11]],
    [[27,12],[27,11],[28,10],[29,10],[30,11],[31,11],[32,11],[33,11],[34,11],[35,11],[36,11],[37,10]],
    [[29,17],[30,17],[31,17],[32,17],[33,18],[33,19],[33,20],[33,21],[34,21]],
    [[34,21],[35,21],[36,21],[37,21],[38,21],[39,21],[40,22],[40,23],[41,24]],
    [[41,24],[42,24],[43,24],[44,24],[45,24],[46,24],[47,24],[48,24],[49,24],[50,24],[51,24],[52,24],[53,24]],
    [[38,31],[39,31],[40,31],[41,30],[41,29],[42,28]],
    [[42,28],[41,27],[41,26],[41,25],[41,24]],
    [[42,28],[43,28],[43,29],[44,30],[44,31],[45,32]],
    [[45,32],[46,32],[47,32],[48,32],[49,32],[50,32],[51,32],[52,32],[52,31]],
    // Lab City neat grid-like cobbled avenues (East-West Boulevards + North-South Cross Streets!)
    [[23,15],[24,15],[25,15],[26,15],[27,15],[28,15],[29,15],[30,15],[31,15],[32,15],[33,15]],
    [[23,17],[24,17],[25,17],[26,17],[27,17],[28,17],[29,17],[30,17],[31,17],[32,17],[33,17]],
    [[23,19],[24,19],[25,19],[26,19],[27,19],[28,19],[29,19],[30,19],[31,19],[32,19],[33,19]],
    [[26,14],[26,15],[26,16],[26,17],[26,18],[26,19],[26,20]],
    [[31,14],[31,15],[31,16],[31,17],[31,18],[31,19],[31,20]]
  ];

  /* Hex cube distance & odd-r neighbours for real hex-by-hex walking & fog-of-war */
  const cube = (c, r) => { const x = c - (r - (r & 1)) / 2; return [x, r, -x - r]; };
  const hexDist = (a, b) => { const p = cube(a[0], a[1]), q = cube(b[0], b[1]); return Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2])); };
  const oddNb = (c, r) => { const o = r & 1; return [[c+1,r],[c+o,r+1],[c-1+o,r+1],[c-1,r],[c-1+o,r-1],[c+o,r-1]].filter(([x,y]) => x >= 0 && y >= 0 && x < CCOLS && y < CROWS); };
  const unkey = k => String(k || '20,28').split(',').map(Number);

  /* Strict Zone-Boundary Gate Map — makes EVERY Pacing Gate impossible to walk around! */
  const BIOME_GATE = { jungle: 'G3', osmosis: 'G4', reef: 'G5', magnetic: 'G6', prism: 'G7', echo: 'G7', crammer: 'G8' };
  function zoneGateFor(c, r) {
    const gOnTile = GATES.find(g => g.c === c && g.r === r);
    if (gOnTile) return gOnTile;
    const gid = BIOME_GATE[biomeAt(c, r)];
    return gid ? GATES.find(g => g.id === gid) : null;
  }
  function hasWaterBetween(a, b) {
    const nA = oddNb(a[0], a[1]), nB = new Set(oddNb(b[0], b[1]).map(([x, y]) => x + ',' + y));
    return nA.some(([x, y]) => nB.has(x + ',' + y) && ['sea', 'lake', 'river'].includes(biomeAt(x, y)));
  }

  let _activeDraw = null, _activeCenter = null;
  function refresh() {
    if (typeof BL_SYS !== 'undefined' && BL_SYS.syncFromCloud) {
      BL_SYS.syncFromCloud().then(() => {
        if (_activeDraw) _activeDraw();
      });
    }
    if (_activeDraw) _activeDraw();
  }

  /* ==================== SHARED RICH BREADVENTURE-LAND SVG RENDERER (PLAYABLE + SHOWCASE) ==================== */
  const SHORE_COL = {
    sublimation: ['#cbd5e1', '#ffffff'], mtn: ['#64748b', '#e2e8f0'], fungal: ['#4d6b47', '#bef264'],
    osmosis: ['#3f7668', '#99f6e4'], magnetic: ['#785946', '#e2e8f0'], oil: ['#64748b', '#cbd5e1'],
    jungle: ['#366942', '#dcfce7'], valley: ['#52c498', '#dcfce7'], _: ['#f1e2b4', '#ffffff']
  };
  const SUB_PAL = wxId => ({
    L: '#e7dfd1', l: '#b8d8a0',
    F: '#569748', f: '#7ab865',
    J: '#367c47', j: '#78a85e',
    T: '#5ca89a', t: '#7ec4b5',
    V: '#63c48a', v: '#96dfa5',
    I: '#e4effa', i: '#c5d6e8',
    Y: '#e5e2d8', y: '#c7d6b5',
    S: '#9aa5d6', s: '#7f8ec4',
    O: '#8bd683', o: '#b8e38a',
    K: '#ebd48e', k: '#d9b566',
    M: '#b87b60', m: '#8f7468',
    U: wxId === 'rain' ? '#38bdf8' : '#f1f5f9', u: '#e8dec0',
    P: '#d4b5ff', p: '#f3c4e8',
    D: '#838b96', d: '#8a947a',
    A: '#74d4f5', a: '#c2eefc',
    E: '#df944d', e: '#eab676',
    '^': '#636e7c', n: '#6e665c', C: '#8f4a2e', b: '#6a9685', '#': '#57534e'
  });
  const BIOME_PAL = wxId => ({
    heart: '#9fcf6e', labcity: '#e7dfd1', fungal: '#569748', jungle: '#367c47', osmosis: '#5ca89a',
    valley: '#63c48a', sublimation: '#e4effa', crammer: '#e5e2d8', static: '#9aa5d6', orchard: '#8bd683',
    clock: '#ebd48e', magnetic: '#b87b60', shallows: wxId === 'rain' ? '#38bdf8' : '#f1f5f9',
    prism: '#d4b5ff', oil: '#838b96', reef: '#74d4f5', echo: '#df944d', mtn: '#636e7c', cliff: '#8f4a2e', wall: '#57534e',
    river: '#5bc5e8', lake: '#64b3dd', bog: '#6a9685', bridge: '#64b3dd', gate_path: '#64b3dd'
  });
  const SUB_DECOR = wxId => ({
    L: [['sc_civic', .45], ['sc_stall', .38], ['sc_lamp', .48], ['house', .22], ['flower', .35]],
    l: [['tree', 1.05], ['flower', .9], ['sc_lamp', .36], ['sc_civic', .2]],
    V: [['tree', 1.5], ['glowcap', 1.0], ['flower', .85]],
    v: [['flower', 1.15], ['tree', .85], ['grass', .65]],
    F: [['mushroom', 1.5], ['tree', 1.35], ['pine', .55]],
    f: [['glowcap', 1.25], ['mushroom', .95], ['flower', .65]],
    J: [['tree_o', 1.75], ['tree', 1.2], ['sc_fern', .65]],
    j: [['sc_fern', 1.05], ['sc_orchid', .85], ['tree_o', .65]],
    T: [['reeds', 1.25], ['flower', .45], ['rock', .45]],
    t: [['reeds', 1.45], ['bubble', .9], ['sc_fern', .35]],
    I: [['sc_dryice', 1.25], ['snowpeak', .85]],
    i: [['rock', .75], ['sc_dryice', .8]],
    Y: [['sc_desk', .38], ['rock', .2]],
    y: [['sc_hedge', 1.2]],
    S: [['sc_sparkbush', 1.15], ['rock', .45]],
    s: [['sc_sparkbush', .85], ['grass', .7]],
    O: [['sc_floatapple', 1.55], ['tree', .7]],
    o: [['flower', .95], ['grass', .8], ['sc_floatapple', .4]],
    K: [['sc_wheat', .9], ['flower', .55], ['cog', .32]],
    k: [['cog', .95], ['rock', .45]],
    M: [['peak', .8], ['rock', .65], ['sc_magpole', .42]],
    m: [['sc_magpole', .9], ['rock', .65]],
    U: wxId === 'rain' ? [['sc_cu_blue', 1.45], ['gem', .5], ['bubble', .38]] : [['sc_cu_white', 1.3], ['rock', .45]],
    u: [['rock', .4], ['bubble', .4]],
    P: [['gem', 1.4], ['peak', .8]],
    p: [['gem', .9], ['flower', .8]],
    D: [['barrel', .9], ['rock', .55]],
    d: [['deadtree', .8], ['bubble', .55]],
    A: [['sc_alkali', 1.25], ['bubble', .9]],
    a: [['bubble', .75], ['rock', .38]],
    E: [['peak', .85], ['sc_tuning', .85]],
    e: [['cactus', .75], ['rock', .5]],
    '^': [['snowpeak', 1.6]],
    n: [['peak', 1.45]],
    C: [['peak', 1.2]],
    b: [['reeds', 1.5], ['bubble', 1.15]]
  });
  const propSrc = name => {
    if (typeof ADV !== 'undefined' && ADV.ICONS && ADV.ICONS[name] && ADV.icon) return ADV.icon(name);
    if (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.mini) return window.BV_STUDIO.mini(name);
    return '';
  };
  const liveElev = (b, ch) => {
    if (b === 'mtn' || b === 'cliff' || b === 'wall' || (ch && 'MSj'.includes(ch))) return 2;
    if (b === 'sea' || b === 'lake' || b === 'river' || b === 'bridge' || b === 'gate_path') return 0;
    return 1;
  };
  const escSvg = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function renderContinentSVG(o = {}) {
    const wxId = o.wxId || 'rain';
    const fogOn = !!o.fogOn;
    const isVis = o.isVis || (() => true);
    const layers = Object.assign({ place: true, boss: true, gate: true, event: true, roam: true, uw: false }, o.layers || {});
    const showNames = !!o.showNames;
    const showHeartBox = !!o.showHeartBox;
    const st = o.state || null;
    const cur = o.cur || null;
    const isWalkable = o.isWalkable || (() => false);
    const kevin = o.kevin !== undefined ? o.kevin : roamingPos('kevin');
    const exam = o.exam !== undefined ? o.exam : roamingPos('examiner');
    const pal = BIOME_PAL(wxId);
    const subPal = SUB_PAL(wxId);
    const subDecor = SUB_DECOR(wxId);
    const hasStudio = typeof window !== 'undefined' && !!window.BV_STUDIO;
    const hasBL = typeof BL !== 'undefined' && BL.LAND && BL.PLACES;
    const hasAdv = typeof ADV !== 'undefined' && ADV.ICONS && ADV.icon;
    const waveUrl = hasAdv && ADV.ICONS.wave ? ADV.icon('wave') : '';
    const lockUrl = hasAdv && ADV.ICONS.lock ? ADV.icon('lock') : '';
    const crumbsUrl = hasAdv && ADV.ICONS.crumbs ? ADV.icon('crumbs') : '';
    const isWaterB = bm => bm === 'sea' || bm === 'lake' || bm === 'river';

    // Track occupied hexes & road hexes so scenery never clutters under landmarks or awkwardly blocks roads
    const occSet = new Set([
      ...POIS.map(p => p.c + ',' + p.r),
      ...GATES.map(g => g.c + ',' + g.r),
      ...FLAVOUR_LANDMARKS.map(f => f.c + ',' + f.r)
    ]);
    const roadHexSet = new Set();
    ROADS.forEach(rp => rp.forEach(([rc, rr]) => roadHexSet.add(rc + ',' + rr)));
    if (hasBL) {
      Object.keys(BL.PLACES).forEach(k => {
        const [lc, lr] = k.split(',').map(Number);
        if (lr < BL.SURF_ROWS) occSet.add((lc + HEART_C0) + ',' + (lr + HEART_R0));
      });
    }

    // Lightweight CSS animations inside SVG <defs> so the map feels alive like Cakeland Island!
    let defs = `<style>
      @keyframes expBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3.5px)}}
      @keyframes expIdle{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.4px)}}
      @keyframes expFloat{0%,100%{transform:translate(0,0)}50%{transform:translate(1.5px,-3px)}}
      @keyframes expFlow{from{stroke-dashoffset:0}to{stroke-dashoffset:-16}}
      @keyframes expPulse{0%,100%{opacity:.6}50%{opacity:1}}
      @keyframes expFall{from{stroke-dashoffset:0}to{stroke-dashoffset:-24}}
      @keyframes expRipple{0%{transform:scale(.35);opacity:.95}100%{transform:scale(1.55);opacity:0}}
      @keyframes expMist{0%,100%{transform:translateY(0);opacity:.5}50%{transform:translateY(-3px);opacity:.92}}
      @keyframes expWalkX{0%,100%{transform:translateX(-15px)}50%{transform:translateX(15px)}}
      @keyframes expWalkY{0%,100%{transform:translateY(-11px)}50%{transform:translateY(11px)}}
      @keyframes expSteamUp{0%{transform:translateY(3px) scale(.45);opacity:0}30%{opacity:.82}100%{transform:translateY(-16px) scale(1.45);opacity:0}}
      @keyframes expBeacon{0%{transform:scale(.55);opacity:.95}100%{transform:scale(1.85);opacity:0}}
      .exp-fall{animation:expFall .62s linear infinite}
      .exp-ripple{transform-box:fill-box;transform-origin:center;animation:expRipple 1.9s ease-out infinite}
      .exp-mist{transform-box:fill-box;transform-origin:center;animation:expMist 2.3s ease-in-out infinite}
      .exp-bob{animation:expBob 1.35s ease-in-out infinite}
      .exp-idle{animation:expIdle 2.1s ease-in-out infinite}
      .exp-float{animation:expFloat 2.8s ease-in-out infinite}
      .exp-flow{animation:expFlow 1.2s linear infinite}
      .exp-pulse{animation:expPulse 2s ease-in-out infinite}
      .exp-walkx{animation:expWalkX 9.5s ease-in-out infinite}
      .exp-walky{animation:expWalkY 8.2s ease-in-out infinite}
      .exp-steamup{transform-box:fill-box;transform-origin:center;animation:expSteamUp 2.8s ease-out infinite}
      .exp-beacon{transform-box:fill-box;transform-origin:center;animation:expBeacon 1.3s ease-out infinite}
      @keyframes famWaddle{0%,46%,84%,100%{transform:translate(0px,0px)}54%{transform:translate(5px,-4px)}62%{transform:translate(8px,0px)}70%{transform:translate(4px,-6px)}78%{transform:translate(0px,0px)}}
      @keyframes famShWaddle{0%,46%,84%,100%{transform:translate(0px,0px) scale(1)}54%{transform:translate(5px,0px) scale(.84)}62%{transform:translate(8px,0px) scale(1)}70%{transform:translate(4px,0px) scale(.76)}78%{transform:translate(0px,0px) scale(1)}}
      @keyframes famSnuggle{0%,54%,88%,100%{transform:translate(0px,0px) scale(1,1)}64%{transform:translate(2px,1px) scale(1.12,.86)}72%{transform:translate(-3px,-4px) scale(.94,1.08)}80%{transform:translate(-1px,0px) scale(1.06,.92)}}
      @keyframes famShSnuggle{0%,54%,88%,100%{transform:translate(0px,0px) scale(1)}64%{transform:translate(2px,0px) scale(1.12)}72%{transform:translate(-3px,0px) scale(.82)}80%{transform:translate(-1px,0px) scale(1.04)}}
      @keyframes famTwitch{0%,48%,78%,100%{transform:translate(0px,0px)}52%{transform:translate(-1.5px,0px)}55%{transform:translate(1.5px,0px)}58%{transform:translate(-1.5px,0px)}64%{transform:translate(0px,-11px)}71%{transform:translate(0px,0px)}}
      @keyframes famShTwitch{0%,48%,78%,100%{transform:translate(0px,0px) scale(1)}64%{transform:translate(0px,0px) scale(.58)}71%{transform:translate(0px,0px) scale(1)}}
      @keyframes famShimmer{0%,52%,86%,100%{transform:translate(0px,0px)}62%{transform:translate(5px,-3px)}70%{transform:translate(6px,0px)}78%{transform:translate(2px,-2px)}}
      @keyframes famShShimmer{0%,52%,86%,100%{transform:translate(0px,0px) scale(1)}62%{transform:translate(5px,0px) scale(.88)}70%{transform:translate(6px,0px) scale(1)}78%{transform:translate(2px,0px) scale(.92)}}
      @keyframes famQuantum{0%,34%{transform:translate(0px,-2px);opacity:1}42%{transform:translate(0px,-4px);opacity:0}46%{transform:translate(-36px,-4px);opacity:0}54%,84%{transform:translate(-36px,-2px);opacity:1}91%{transform:translate(-36px,-4px);opacity:0}95%{transform:translate(0px,-4px);opacity:0}100%{transform:translate(0px,-2px);opacity:1}}
      @keyframes famShQuantum{0%,34%{transform:translate(0px,0px) scale(.92);opacity:1}42%{transform:translate(0px,0px) scale(.7);opacity:0}46%{transform:translate(-36px,0px) scale(.7);opacity:0}54%,84%{transform:translate(-36px,0px) scale(.92);opacity:1}91%{transform:translate(-36px,0px) scale(.7);opacity:0}95%{transform:translate(0px,0px) scale(.7);opacity:0}100%{transform:translate(0px,0px) scale(.92);opacity:1}}
      @keyframes famJelly{0%,38%,84%,100%{transform:translate(0px,0px) scale(1,1)}52%{transform:translate(3px,-5px) scale(.94,1.08)}66%{transform:translate(-3px,-3px) scale(1.07,.93)}76%{transform:translate(0px,-1px) scale(.98,1.02)}}
      @keyframes famShJelly{0%,38%,84%,100%{transform:translate(0px,0px) scale(1)}52%{transform:translate(3px,0px) scale(.84)}66%{transform:translate(-3px,0px) scale(.9)}}
      @keyframes famStately{0%,35%,100%{transform:translate(0px,-1px)}65%,75%{transform:translate(0px,-5px)}}
      @keyframes famShStately{0%,35%,100%{transform:translate(0px,0px) scale(.95)}65%,75%{transform:translate(0px,0px) scale(.82)}}
      @keyframes famZap{0%,44%{transform:translate(0px,-2px)}52%{transform:translate(-18px,-12px)}58%,86%{transform:translate(-34px,-2px)}93%{transform:translate(-16px,-10px)}100%{transform:translate(0px,-2px)}}
      @keyframes famShZap{0%,44%{transform:translate(0px,0px) scale(.9)}52%{transform:translate(-18px,0px) scale(.68)}58%,86%{transform:translate(-34px,0px) scale(.9)}93%{transform:translate(-16px,0px) scale(.72)}100%{transform:translate(0px,0px) scale(.9)}}
      .fam-waddle{animation:famWaddle 5.4s ease-in-out infinite}
      .fam-sh-waddle{transform-box:fill-box;transform-origin:center;animation:famShWaddle 5.4s ease-in-out infinite}
      .fam-snuggle{transform-box:fill-box;transform-origin:center bottom;animation:famSnuggle 6.2s ease-in-out infinite}
      .fam-sh-snuggle{transform-box:fill-box;transform-origin:center;animation:famShSnuggle 6.2s ease-in-out infinite}
      .fam-twitch{animation:famTwitch 4.4s ease-in-out infinite}
      .fam-sh-twitch{transform-box:fill-box;transform-origin:center;animation:famShTwitch 4.4s ease-in-out infinite}
      .fam-shimmer{animation:famShimmer 5.8s ease-in-out infinite}
      .fam-sh-shimmer{transform-box:fill-box;transform-origin:center;animation:famShShimmer 5.8s ease-in-out infinite}
      .fam-quantum{animation:famQuantum 6.8s ease-in-out infinite}
      .fam-sh-quantum{transform-box:fill-box;transform-origin:center;animation:famShQuantum 6.8s ease-in-out infinite}
      .fam-jelly{transform-box:fill-box;transform-origin:center;animation:famJelly 5.6s ease-in-out infinite}
      .fam-sh-jelly{transform-box:fill-box;transform-origin:center;animation:famShJelly 5.6s ease-in-out infinite}
      .fam-stately{animation:famStately 6.0s ease-in-out infinite}
      .fam-sh-stately{transform-box:fill-box;transform-origin:center;animation:famShStately 6.0s ease-in-out infinite}
      .fam-zap{animation:famZap 5.2s ease-in-out infinite}
      .fam-sh-zap{transform-box:fill-box;transform-origin:center;animation:famShZap 5.2s ease-in-out infinite}
    </style>`, defMap = new Map(), defIdx = 0;
    const useProp = (href, x, y, sz, extra = '') => {
      if (!href) return '';
      let id = defMap.get(href);
      if (!id) {
        id = 'ep' + (defIdx++);
        defMap.set(href, id);
        defs += `<symbol id="${id}" viewBox="0 0 16 16"><image href="${href}" width="16" height="16" style="image-rendering:pixelated"/></symbol>`;
      }
      return `<use href="#${id}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${sz}" height="${sz}" ${extra}/>`;
    };
    // Auto-joining Lab City perimeter wall & integrated architectural gatehouses
    const cityGateByCoord = new Map();
    POIS.forEach(p => { if (p.cityGate) cityGateByCoord.set(p.c + ',' + p.r, p); });
    const isWallOrGate = (c, r) => subTileAt(c, r) === '#' || cityGateByCoord.has(c + ',' + r);
    const hexNbs = (c, r) => (r % 2 ? [[1,0],[1,1],[0,1],[-1,0],[0,-1],[1,-1]] : [[1,0],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1]]).map(([dc, dr]) => [c + dc, r + dr]);
    let wallInk = '', wallMid = '', wallTop = '', wallCaps = '';
    const addWallSeg = (x1, y1, x2, y2) => {
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      wallInk += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="#18181b" stroke-width="15.5" stroke-linecap="round"/>`;
      wallMid += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="#78716c" stroke-width="11.5" stroke-linecap="round"/>`;
      wallTop += `<line x1="${x1.toFixed(1)}" y1="${(y1 - 2.2).toFixed(1)}" x2="${mx.toFixed(1)}" y2="${(my - 2.2).toFixed(1)}" stroke="#a8a29e" stroke-width="5.2" stroke-linecap="round"/>`;
    };
    const seaDepth = Array.from({ length: CROWS }, () => new Uint8Array(CCOLS));
    for (let r = 0; r < CROWS; r++) for (let c = 0; c < CCOLS; c++) {
      if (biomeAt(c, r) !== 'sea') continue;
      if (oddNb(c, r).some(([nc, nr]) => !isWaterB(biomeAt(nc, nr)))) seaDepth[r][c] = 1;
    }
    for (let r = 0; r < CROWS; r++) for (let c = 0; c < CCOLS; c++) {
      if (biomeAt(c, r) !== 'sea' || seaDepth[r][c]) continue;
      if (oddNb(c, r).some(([nc, nr]) => seaDepth[nr][nc] === 1)) seaDepth[r][c] = 2;
    }

    // Lab City Urban Districts & Grand Paved Boulevards (5 distinct quarters + clean sandstone streets, zero clutter!)
    const LC_PLAZA = new Set(['27,16','28,16','29,16','30,16','27,17','28,17','29,17','30,17','27,18','28,18','29,18']);
    const LC_BLVD = new Set([
      '27,12','27,13','28,13','28,14','28,15','28,19','28,20',
      '22,18','23,18','24,18','25,18','25,17','26,17','31,17','32,17','33,17','34,17',
      '33,18','33,19','33,20'
    ]);
    const labCityTile = (c, r) => {
      const k = c + ',' + r;
      if (LC_PLAZA.has(k)) return { kind: 'plaza', fill: '#efe0bc', stroke: '#cbb487' };
      if (LC_BLVD.has(k)) return { kind: 'blvd', fill: '#f5eedc', stroke: '#cfc1a3' };
      if (r <= 14 || (c === 27 && r === 15)) return { kind: 'terrace', fill: '#d8dee7', stroke: '#b4bfd0' };
      if (r >= 19) return { kind: 'harbour', fill: r === 20 ? '#d2bca1' : '#dcc7b0', stroke: '#b59d82' };
      if (c <= 26 && r >= 15 && r <= 18) return { kind: 'park', fill: ((c + r) & 1) ? '#bcdb9e' : '#c6e2aa', stroke: '#93b977' };
      if (c >= 31 && r >= 15 && r <= 18) return { kind: 'market', fill: '#ebd5ae', stroke: '#c9b084' };
      return { kind: 'plaza', fill: '#ede2cb', stroke: '#cbbca0' };
    };
    const LC_TREES = new Set(['23,15','23,16','25,15','26,15','26,16']);
    const LC_LAMPS = new Set(['27,16','30,16','27,18','29,18']);
    const LC_CYPRESS = new Set(['23,14','25,14','29,14','31,14']);
    const LC_STALLS = new Set(['31,16','32,15','29,15']);
    const LC_CRATES = new Set(['26,20','30,20']);

    let sea = `<rect width="${VB_W}" height="${VB_H}" fill="${fogOn ? '#d2dce6' : '#3b8ec2'}"/>`, water = '', rims = '', land = '', ridges = '', coast = '', roads = '', bridges = '', decor = '', liveThings = '', scaleOverlay = '', reachLayer = '', markers = '', atmo = '', labels = '';

    for (let r = 0; r < CROWS; r++) {
      for (let c = 0; c < CCOLS; c++) {
        const b = biomeAt(c, r);
        const [x, y] = hPos(c, r);
        const seen = isVis(c, r);
        const ch = heartTileAt(c, r);

        if (b === 'sea') {
          if (!seen) {
            water += `<polygon pointer-events="none" points="${hPts(x, y, HR + 0.5)}" fill="#d8e0e8" stroke="#cbd5e1" stroke-width="0.6"/>`;
            continue;
          }
          const sd = seaDepth[r][c];
          if (sd === 1) water += `<polygon pointer-events="none" points="${hPts(x, y, HR + 0.6)}" fill="#57b2de"/>`;
          else if (sd === 2) water += `<polygon pointer-events="none" points="${hPts(x, y, HR + 0.6)}" fill="#469fd0"/>`;
          else if (fogOn) water += `<polygon pointer-events="none" points="${hPts(x, y, HR + 0.6)}" fill="#3b8ec2"/>`;
          if (waveUrl && hash(c, r, 1) < (sd ? 0.36 : 0.24)) {
            water += useProp(waveUrl, x - 10 + hash(c, r, 2) * 8, y - 10 + hash(c, r, 3) * 8, 19, `pointer-events="none" opacity="${sd ? '.52' : '.38'}"`);
          }
          continue;
        }
        if (b === 'lake' || b === 'river') {
          if (!seen) {
            water += `<polygon pointer-events="none" points="${hPts(x, y, HR + 0.5)}" fill="#d8e0e8" stroke="#cbd5e1" stroke-width="0.6"/>`;
            continue;
          }
          const wCol = b === 'river' ? '#5bc5e8' : '#64b3dd';
          water += `<polygon pointer-events="none" points="${hPts(x, y, HR + 0.55)}" fill="${wCol}"/>`;
          if (b === 'river') {
            // Subtle flowing whitewater current strokes on river hexes
            water += `<path pointer-events="none" d="M${(x - 6).toFixed(1)},${(y - 3).toFixed(1)} q6,-3 12,0 M${(x - 4).toFixed(1)},${(y + 4).toFixed(1)} q5,-2.5 10,0" fill="none" stroke="#e0f2fe" stroke-width="1.3" stroke-linecap="round" opacity=".72"/>`;
          } else if (waveUrl && hash(c, r, 1) < 0.38) {
            water += useProp(waveUrl, x - 9 + hash(c, r, 2) * 7, y - 9 + hash(c, r, 3) * 7, 18, 'pointer-events="none" opacity=".48"');
          }
          continue;
        }

        const dCur = cur ? hexDist(cur, [c, r]) : 99;
        const adj = cur && dCur === 1 && isWalkable(b, st);
        const hop = cur && !adj && dCur === 2 && st && st.steeds && (st.steeds.includes('hopper') || st.steeds.includes('maglev')) && isWalkable(b, st) && hasWaterBetween(cur, [c, r]);

        // Auto-oriented Bridges (N-S vertical planks across E-W rivers/moats; E-W horizontal planks across N-S rivers/moats!) & Ancient Gate causeways
        if (b === 'bridge' || b === 'gate_path') {
          water += `<polygon data-hex="${c},${r}" points="${hPts(x, y, HR + 0.5)}" fill="${seen ? '#64b3dd' : '#dfe4ea'}" style="${adj || hop ? 'cursor:pointer' : ''}"/>`;
          if (adj || hop) {
            reachLayer += `<polygon pointer-events="none" points="${hPts(x, y, HR - 1.5)}" fill="${adj ? '#facc1528' : '#fb923c28'}" stroke="${adj ? '#facc15' : '#fb923c'}" stroke-width="2.8" stroke-dasharray="6 4"><animate attributeName="stroke-dashoffset" from="0" to="20" dur="1.2s" repeatCount="indefinite"/></polygon>`;
          }
          if (seen && b === 'bridge') {
            const verticalBridge = (isWaterB(biomeAt(c - 1, r)) || isWaterB(biomeAt(c + 1, r))) && !(biomeAt(c - 1, r) === 'bridge' || biomeAt(c + 1, r) === 'bridge');
            if (c === 21 && r === 13) {
              // Elegant stone-and-glowing-lantern bridge in Equilibrium Valley!
              bridges += `<g pointer-events="none" transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><rect x="${(-HW3 / 2 - 2).toFixed(1)}" y="-5" width="${(HW3 + 4).toFixed(1)}" height="11" rx="3" fill="#64748b" stroke="#1b1b1f" stroke-width="1.2"/><rect x="${(-HW3 / 2 - 2).toFixed(1)}" y="-8" width="${(HW3 + 4).toFixed(1)}" height="9" rx="3" fill="#cbd5e1" stroke="#1b1b1f" stroke-width="1.2"/><circle class="exp-pulse" cx="-11" cy="-9" r="2.8" fill="#fef08a" stroke="#15803d" stroke-width="1"/><circle class="exp-pulse" cx="11" cy="-9" r="2.8" fill="#fef08a" stroke="#15803d" stroke-width="1"/></g>`;
            } else if (verticalBridge) {
              // True N-S Vertical Wooden Plank Bridge (Moss-Brook Sluice, Moss-Brook Hwy, Lab City Pier!)
              bridges += `<g pointer-events="none" transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><rect x="-7" y="${(-HR - 1).toFixed(1)}" width="14" height="${(HR * 2 + 2).toFixed(1)}" rx="2" fill="#57534e" stroke="#1b1b1f" stroke-width="1.3"/><rect x="-6" y="${(-HR - 2).toFixed(1)}" width="12" height="${(HR * 2 + 2).toFixed(1)}" rx="2" fill="#b45309" stroke="#1b1b1f" stroke-width="1.3"/>${[-14,-8,-2,4,10,16].map(py => `<line x1="-5" y1="${py}" x2="5" y2="${py}" stroke="#451a03" stroke-width="1.2"/>`).join('')}<line x1="-5.2" y1="${(-HR).toFixed(1)}" x2="-5.2" y2="${(HR - 1).toFixed(1)}" stroke="#fde68a" stroke-width="1.2"/><line x1="5.2" y1="${(-HR).toFixed(1)}" x2="5.2" y2="${(HR - 1).toFixed(1)}" stroke="#fde68a" stroke-width="1.2"/></g>`;
            } else {
              // True E-W Horizontal Wooden Plank Bridge (Broken Bridge, Glacial Bridge, Mendel's Jetty!)
              bridges += `<g pointer-events="none" transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><rect x="${(-HW3 / 2 - 2).toFixed(1)}" y="-5" width="${(HW3 + 4).toFixed(1)}" height="12" rx="2" fill="#57534e" stroke="#1b1b1f" stroke-width="1.3"/><rect x="${(-HW3 / 2 - 2).toFixed(1)}" y="-8" width="${(HW3 + 4).toFixed(1)}" height="10" rx="2" fill="#b45309" stroke="#1b1b1f" stroke-width="1.3"/>${[0,1,2,3,4,5].map(i => `<line x1="${(-HW3 / 2 + (i + 1) * (HW3 + 1) / 7).toFixed(1)}" y1="-7" x2="${(-HW3 / 2 + (i + 1) * (HW3 + 1) / 7).toFixed(1)}" y2="1" stroke="#451a03" stroke-width="1.2"/>`).join('')}<line x1="${(-HW3 / 2).toFixed(1)}" y1="-6.5" x2="${(HW3 / 2).toFixed(1)}" y2="-6.5" stroke="#fde68a" stroke-width="1.2"/></g>`;
            }
          } else if (seen && b === 'gate_path') {
            bridges += `<g pointer-events="none" transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><rect x="${(-HW3 / 2 - 2).toFixed(1)}" y="-5" width="${(HW3 + 4).toFixed(1)}" height="11" rx="2" fill="#312e81" stroke="#1b1b1f" stroke-width="1.3"/><rect x="${(-HW3 / 2 - 2).toFixed(1)}" y="-7.5" width="${(HW3 + 4).toFixed(1)}" height="9" rx="2" fill="#6366f1" stroke="#1b1b1f" stroke-width="1.3"/><line class="exp-flow" x1="${(-HW3 / 2 + 2).toFixed(1)}" y1="-3" x2="${(HW3 / 2 - 2).toFixed(1)}" y2="-3" stroke="#e0e7ff" stroke-width="2" stroke-dasharray="4 3"/></g>`;
          }
          continue;
        }

        const sch = subTileAt(c, r);
        const liveL = (b === 'heart' && hasBL && ch && BL.LAND[ch] && BL.LAND[ch].col) ? BL.LAND[ch] : null;
        const lcInfo = b === 'labcity' ? labCityTile(c, r) : null;
        const baseCol = lcInfo ? lcInfo.fill : (liveL ? liveL.col : (subPal[sch] || pal[b] || '#9fcf6e'));
        const col = seen ? baseCol : '#dfe4ea';
        const el = liveElev(b, ch);
        const isBlocked = b === 'mtn' || b === 'cliff';
        const isWall = b === 'wall';

        // 2.5D cliff drops & high-contrast elevation ridges (blocked mountains & cliffs rise dramatically!)
        if (seen && b !== 'bog' && !isWall) {
          const drop = isBlocked ? 9.5 : el === 2 ? 7 : 4.5, skCol = shadeHex(col, isBlocked ? -0.32 : -0.25);
          const c1 = hCorner(x, y, 1, HR + 0.4), c2 = hCorner(x, y, 2, HR + 0.4), c3 = hCorner(x, y, 3, HR + 0.4);
          const o = r & 1, nb1 = [c + o, r + 1], nb2 = [c - 1 + o, r + 1];
          for (const [nb, pA, pB] of [[nb1, c1, c2], [nb2, c2, c3]]) {
            const nt = biomeAt(nb[0], nb[1]), nch = heartTileAt(nb[0], nb[1]);
            if (isWaterB(nt)) {
              rims += `<polygon pointer-events="none" points="${pA[0].toFixed(1)},${pA[1].toFixed(1)} ${pB[0].toFixed(1)},${pB[1].toFixed(1)} ${pB[0].toFixed(1)},${(pB[1] + drop).toFixed(1)} ${pA[0].toFixed(1)},${(pA[1] + drop).toFixed(1)}" fill="${skCol}" stroke="#1b1b1f99" stroke-width=".75"/>`;
            } else if (el > liveElev(nt, nch)) {
              ridges += `<polygon pointer-events="none" points="${pA[0].toFixed(1)},${pA[1].toFixed(1)} ${pB[0].toFixed(1)},${pB[1].toFixed(1)} ${pB[0].toFixed(1)},${(pB[1] + (isBlocked ? 7 : 4.5)).toFixed(1)} ${pA[0].toFixed(1)},${(pA[1] + (isBlocked ? 7 : 4.5)).toFixed(1)}" fill="${skCol}" stroke="#1b1b1f88" stroke-width=".75"/>`;
            }
          }
        }

        const jit = seen ? (hash(c, r, 7) - 0.5) * (b === 'crammer' || b === 'labcity' ? 0.012 : 0.08) : (hash(c, r, 9) - 0.5) * 0.03;
        if (seen && isWall) {
          // Split-biome wall hex: each side of the stone wall seamlessly matches the surrounding hexes (outside biome vs exact Lab City district)!
          const [lcX, lcY] = hPos(28.5, 16.8);
          const odd = r & 1, dirs = [[c + 1, r], [c + odd, r + 1], [c - 1 + odd, r + 1], [c - 1, r], [c - 1 + odd, r - 1], [c + odd, r - 1]];
          const nbInfos = dirs.map(([nc, nr]) => ({ c: nc, r: nr, b: biomeAt(nc, nr), ch: subTileAt(nc, nr) }));
          const outNb = nbInfos.find(n => n.b !== 'wall' && n.b !== 'labcity');
          const inNb = nbInfos.find(n => n.b === 'labcity');
          const outCol = outNb ? (outNb.b === 'lake' || outNb.b === 'river' ? '#64b3dd' : (subPal[outNb.ch] || pal[outNb.b] || '#7ab865')) : '#7ab865';
          const inCol = inNb ? labCityTile(inNb.c, inNb.r).fill : '#efe0bc';
          const dCenter = Math.hypot(x - lcX, y - lcY);
          land += `<polygon data-hex="${c},${r}" points="${hPts(x, y, HR + 0.55)}" fill="${outCol}" style="${o.showcase ? 'cursor:pointer' : ''}"/>`;
          for (let d = 0; d < 6; d++) {
            const pA = hCorner(x, y, d, HR + 0.55), pB = hCorner(x, y, (d + 1) % 6, HR + 0.55);
            const nbB = nbInfos[d].b, nbCh = nbInfos[d].ch;
            let wCol;
            if (nbB === 'labcity') wCol = labCityTile(nbInfos[d].c, nbInfos[d].r).fill;
            else if (nbB === 'wall') {
              const mx = (pA[0] + pB[0]) / 2, my = (pA[1] + pB[1]) / 2;
              wCol = Math.hypot(mx - lcX, my - lcY) < dCenter ? inCol : outCol;
            } else {
              wCol = (nbB === 'lake' || nbB === 'river') ? '#64b3dd' : (subPal[nbCh] || pal[nbB] || outCol);
            }
            land += `<polygon pointer-events="none" points="${x.toFixed(1)},${y.toFixed(1)} ${pA[0].toFixed(1)},${pA[1].toFixed(1)} ${pB[0].toFixed(1)},${pB[1].toFixed(1)}" fill="${wCol}"/>`;
          }
        } else {
          const strokeCol = seen ? (isBlocked ? '#1f2937' : lcInfo ? lcInfo.stroke : shadeHex(col, -0.14)) : '#cbd5e1';
          const strokeW = seen && isBlocked ? '1.5' : lcInfo ? '0.95' : '0.8';
          land += `<polygon data-hex="${c},${r}" points="${hPts(x, y, HR + 0.45)}" fill="${shadeHex(col, jit)}" stroke="${strokeCol}" stroke-width="${strokeW}" style="${adj || hop || o.showcase ? 'cursor:pointer' : ''}"/>`;
          // Subtle crisp district surface masonry / cobble / lawn detailing inside Lab City!
          if (seen && lcInfo) {
            if (lcInfo.kind === 'blvd') {
              land += `<polygon pointer-events="none" points="${hPts(x, y, HR - 3.6)}" fill="none" stroke="#d9ccb0" stroke-width="1" stroke-dasharray="6 3" opacity=".82"/>
                <path pointer-events="none" d="M${(x - 8).toFixed(1)},${(y - 3).toFixed(1)} h7 M${(x + 2).toFixed(1)},${(y + 3.5).toFixed(1)} h6" stroke="#c8b897" stroke-width="1.1" stroke-linecap="round" opacity=".75"/>`;
            } else if (lcInfo.kind === 'plaza') {
              land += `<polygon pointer-events="none" points="${x.toFixed(1)},${(y - 7).toFixed(1)} ${(x + 9).toFixed(1)},${y.toFixed(1)} ${x.toFixed(1)},${(y + 7).toFixed(1)} ${(x - 9).toFixed(1)},${y.toFixed(1)}" fill="#f6ecd2" stroke="#d5c095" stroke-width=".9" opacity=".85"/>`;
            } else if (lcInfo.kind === 'terrace') {
              land += `<path pointer-events="none" d="M${(x - 9).toFixed(1)},${(y - 4).toFixed(1)} h18 M${(x - 10).toFixed(1)},${(y + 3).toFixed(1)} h20 M${x.toFixed(1)},${(y - 4).toFixed(1)} v7" stroke="#b6c2d2" stroke-width=".9" opacity=".8"/>`;
            } else if (lcInfo.kind === 'market') {
              land += `<path pointer-events="none" d="M${(x - 7).toFixed(1)},${(y - 4).toFixed(1)} h5 M${(x + 3).toFixed(1)},${(y - 1).toFixed(1)} h5 M${(x - 5).toFixed(1)},${(y + 5).toFixed(1)} h6" stroke="#c6a97a" stroke-width="1.2" stroke-linecap="round" opacity=".78"/>`;
            } else if (lcInfo.kind === 'harbour') {
              land += `<path pointer-events="none" d="M${(x - 10).toFixed(1)},${(y - 4).toFixed(1)} h20 M${(x - 11).toFixed(1)},${(y + 2).toFixed(1)} h22 M${(x - 8).toFixed(1)},${(y + 7).toFixed(1)} h16" stroke="#a68b6d" stroke-width=".95" opacity=".7"/>`;
            } else if (lcInfo.kind === 'park') {
              land += `<circle pointer-events="none" cx="${(x - 6).toFixed(1)}" cy="${(y - 4).toFixed(1)}" r="1.4" fill="#84cc16" opacity=".7"/><circle pointer-events="none" cx="${(x + 7).toFixed(1)}" cy="${(y + 4).toFixed(1)}" r="1.3" fill="#fef08a" opacity=".85"/>`;
            }
          }
        }
        if (adj || hop) {
          reachLayer += `<polygon pointer-events="none" points="${hPts(x, y, HR - 1.5)}" fill="${adj ? '#facc1526' : '#fb923c26'}" stroke="${adj ? '#facc15' : '#fb923c'}" stroke-width="2.8" stroke-dasharray="6 4"><animate attributeName="stroke-dashoffset" from="0" to="20" dur="1.2s" repeatCount="indefinite"/></polygon>`;
        }
        // Subtle sheer cliff ledges on Pogo-only cliff walls so they stand out sharply from walkable terrain!
        if (seen && b === 'cliff') {
          land += `<path pointer-events="none" d="M${(x - 10).toFixed(1)},${(y - 4).toFixed(1)} h20 M${(x - 8).toFixed(1)},${(y + 3).toFixed(1)} h16" stroke="#451a03" stroke-width="1.5" stroke-linecap="round" opacity=".65"/>`;
        }

        // Sunlit top-left bevel highlight (makes hexes feel 3D like live Cakeland!)
        if (seen) {
          const u4 = hCorner(x, y, 4, HR - 1.0), u5 = hCorner(x, y, 5, HR - 1.0), u0 = hCorner(x, y, 0, HR - 1.0);
          land += `<polyline pointer-events="none" points="${[u4, u5, u0].map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#ffffff42" stroke-width="1.2" stroke-linecap="round"/>`;
        }

        // Biome-matched shorelines + dashed white foam along every water edge!
        if (seen) {
          const odd = r & 1, dirs = [[c + 1, r], [c + odd, r + 1], [c - 1 + odd, r + 1], [c - 1, r], [c - 1 + odd, r - 1], [c + odd, r - 1]];
          const [shoreCol, foamCol] = SHORE_COL[b] || SHORE_COL._;
          for (let d = 0; d < 6; d++) {
            const nt = biomeAt(dirs[d][0], dirs[d][1]);
            if (!isWaterB(nt)) continue;
            const pA = hCorner(x, y, d), pB = hCorner(x, y, (d + 1) % 6);
            coast += `<line pointer-events="none" x1="${pA[0].toFixed(1)}" y1="${pA[1].toFixed(1)}" x2="${pB[0].toFixed(1)}" y2="${pB[1].toFixed(1)}" stroke="${shoreCol}" stroke-width="3.6" stroke-linecap="round"/>`;
            const fA = hCorner(x, y, d, HR + 2.8), fB = hCorner(x, y, (d + 1) % 6, HR + 2.8);
            coast += `<line pointer-events="none" x1="${fA[0].toFixed(1)}" y1="${fA[1].toFixed(1)}" x2="${fB[0].toFixed(1)}" y2="${fB[1].toFixed(1)}" stroke="${foamCol}" stroke-opacity=".55" stroke-width="1.2" stroke-linecap="round" stroke-dasharray="5 4"/>`;
          }
        }

        // Rich multi-prop sub-biome scenery (keeps roads clean & makes impassable mountains tower unmistakably!)
        if (seen && !occSet.has(c + ',' + r)) {
          if (b === 'wall') {
            // Smoothly auto-joining stone curtain wall + corner watch-turrets!
            const nbs = hexNbs(c, r).filter(([nc, nr]) => isWallOrGate(nc, nr));
            nbs.forEach(([nc, nr]) => {
              const [nx, ny] = hPos(nc, nr);
              addWallSeg(x, y, nx, ny);
            });
            // Detect corner/junction (not a straight 180-degree run) for chunky watch-turrets vs sleek merlons
            let isCorner = nbs.length !== 2;
            if (nbs.length === 2) {
              const [a, d] = nbs;
              const [ax, ay] = hPos(a[0], a[1]), [dx, dy] = hPos(d[0], d[1]);
              const v1x = ax - x, v1y = ay - y, v2x = dx - x, v2y = dy - y;
              const dot = (v1x * v2x + v1y * v2y) / (Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y) || 1);
              if (dot > -0.85) isCorner = true;
            }
            if (isCorner) {
              // Chunky crenellated stone bastion tower at every bend/corner!
              wallCaps += `<g pointer-events="none">
                <rect x="${(x - 9).toFixed(1)}" y="${(y - 12).toFixed(1)}" width="18" height="19" rx="2.5" fill="#78716c" stroke="#18181b" stroke-width="1.8"/>
                <rect x="${(x - 9).toFixed(1)}" y="${(y - 1).toFixed(1)}" width="18" height="8" fill="#57534e" stroke="#18181b" stroke-width="1.1"/>
                <rect x="${(x - 10).toFixed(1)}" y="${(y - 16).toFixed(1)}" width="6" height="5" fill="#d6d3d1" stroke="#18181b" stroke-width="1.4"/>
                <rect x="${(x - 3).toFixed(1)}" y="${(y - 16).toFixed(1)}" width="6" height="5" fill="#d6d3d1" stroke="#18181b" stroke-width="1.4"/>
                <rect x="${(x + 4).toFixed(1)}" y="${(y - 16).toFixed(1)}" width="6" height="5" fill="#d6d3d1" stroke="#18181b" stroke-width="1.4"/>
                <rect x="${(x - 1.5).toFixed(1)}" y="${(y - 8).toFixed(1)}" width="3" height="6" fill="#18181b"/>
              </g>`;
            } else {
              // Neat stone parapet merlon cap along straight wall runs
              wallCaps += `<g pointer-events="none">
                <rect x="${(x - 4.5).toFixed(1)}" y="${(y - 7.5).toFixed(1)}" width="9" height="5.5" rx="1" fill="#d6d3d1" stroke="#18181b" stroke-width="1.3"/>
              </g>`;
            }
          } else if (b === 'mtn') {
            // Bold towering impassable mountain peaks — immediately obvious you cannot walk through!
            const pSrc = propSrc(sch === '^' ? 'snowpeak' : 'peak');
            if (pSrc) {
              decor += useProp(pSrc, x - 14, y - 18, 28, 'pointer-events="none"');
              if (hash(c, r, 15) < 0.55) decor += useProp(propSrc('peak'), x - 3 + (hash(c, r, 16) - 0.5) * 10, y - 9, 18, 'pointer-events="none"');
            }
          } else if (b === 'labcity') {
            // Hand-curated, scale-consistent urban street furniture inside Lab City (ZERO random 15px clutter cottages!)
            const lk = c + ',' + r;
            if (LC_TREES.has(lk)) {
              decor += `<g pointer-events="none">
                <ellipse cx="${x.toFixed(1)}" cy="${(y + 7.5).toFixed(1)}" rx="9" ry="3.5" fill="#0004"/>
                <rect x="${(x - 2).toFixed(1)}" y="${(y + 1).toFixed(1)}" width="4" height="7" fill="#78350f" stroke="#18181b" stroke-width="1.2"/>
                <circle cx="${(x - 4).toFixed(1)}" cy="${(y - 3).toFixed(1)}" r="6" fill="#15803d" stroke="#18181b" stroke-width="1.4"/>
                <circle cx="${(x + 4.5).toFixed(1)}" cy="${(y - 2.5).toFixed(1)}" r="5.5" fill="#16a34a" stroke="#18181b" stroke-width="1.4"/>
                <circle cx="${x.toFixed(1)}" cy="${(y - 7.5).toFixed(1)}" r="6.2" fill="#22c55e" stroke="#18181b" stroke-width="1.4"/>
                <circle cx="${(x - 2).toFixed(1)}" cy="${(y - 9).toFixed(1)}" r="2.2" fill="#86efac"/>
              </g>`;
            } else if (LC_CYPRESS.has(lk)) {
              decor += `<g pointer-events="none">
                <ellipse cx="${(x + 6).toFixed(1)}" cy="${(y + 6).toFixed(1)}" rx="5" ry="2.2" fill="#0004"/>
                <rect x="${(x + 4.5).toFixed(1)}" y="${(y + 2).toFixed(1)}" width="3" height="4.5" fill="#94a3b8" stroke="#18181b" stroke-width="1"/>
                <ellipse cx="${(x + 6).toFixed(1)}" cy="${(y - 4.5).toFixed(1)}" rx="4.2" ry="8" fill="#15803d" stroke="#18181b" stroke-width="1.3"/>
                <ellipse cx="${(x + 4.8).toFixed(1)}" cy="${(y - 6).toFixed(1)}" rx="1.6" ry="4" fill="#4ade80"/>
              </g>`;
            } else if (LC_LAMPS.has(lk)) {
              // Classy Victorian wrought-iron arched gas-lamp at the 4 corners of Fountain Square
              const lx = x + 10, ly = y + 2;
              decor += `<g pointer-events="none">
                <ellipse cx="${lx.toFixed(1)}" cy="${(ly + 5.5).toFixed(1)}" rx="3" ry="1.2" fill="#0004"/>
                <rect x="${(lx - 2.2).toFixed(1)}" y="${(ly + 3.2).toFixed(1)}" width="4.4" height="2.4" fill="#334155" stroke="#18181b" stroke-width=".9"/>
                <path d="M${lx.toFixed(1)},${(ly + 3.2).toFixed(1)} L${lx.toFixed(1)},${(ly - 8.5).toFixed(1)} Q${lx.toFixed(1)},${(ly - 11).toFixed(1)} ${(lx - 3.5).toFixed(1)},${(ly - 10).toFixed(1)}" fill="none" stroke="#1e293b" stroke-width="1.6" stroke-linecap="round"/>
                <polygon points="${(lx - 5.2).toFixed(1)},${(ly - 9.5).toFixed(1)} ${(lx - 1.8).toFixed(1)},${(ly - 9.5).toFixed(1)} ${(lx - 2.4).toFixed(1)},${(ly - 6.2).toFixed(1)} ${(lx - 4.6).toFixed(1)},${(ly - 6.2).toFixed(1)}" fill="#fef08a" stroke="#18181b" stroke-width=".9"/>
              </g>`;
            } else if (LC_STALLS.has(lk)) {
              decor += `<g pointer-events="none">
                <ellipse cx="${x.toFixed(1)}" cy="${(y + 7).toFixed(1)}" rx="10" ry="3.2" fill="#0004"/>
                <rect x="${(x - 8).toFixed(1)}" y="${(y - 2).toFixed(1)}" width="16" height="8" fill="#d97706" stroke="#18181b" stroke-width="1.3"/>
                <polygon points="${(x - 10).toFixed(1)},${(y - 2).toFixed(1)} ${(x - 8).toFixed(1)},${(y - 8).toFixed(1)} ${(x + 8).toFixed(1)},${(y - 8).toFixed(1)} ${(x + 10).toFixed(1)},${(y - 2).toFixed(1)}" fill="#0284c7" stroke="#18181b" stroke-width="1.3"/>
                <rect x="${(x - 4).toFixed(1)}" y="${(y - 8).toFixed(1)}" width="3.5" height="6" fill="#fef9c3"/>
                <rect x="${(x + 2).toFixed(1)}" y="${(y - 8).toFixed(1)}" width="3.5" height="6" fill="#fef9c3"/>
              </g>`;
            } else if (LC_CRATES.has(lk)) {
              decor += `<g pointer-events="none">
                <rect x="${(x - 7).toFixed(1)}" y="${(y - 1).toFixed(1)}" width="8" height="7" fill="#b45309" stroke="#18181b" stroke-width="1.2"/>
                <line x1="${(x - 7).toFixed(1)}" y1="${(y - 1).toFixed(1)}" x2="${(x + 1).toFixed(1)}" y2="${(y + 6).toFixed(1)}" stroke="#451a03" stroke-width="1"/>
                <rect x="${(x + 1).toFixed(1)}" y="${(y + 1).toFixed(1)}" width="6" height="5.5" fill="#92400e" stroke="#18181b" stroke-width="1.2"/>
              </g>`;
            }
          } else {
            const onRoad = roadHexSet.has(c + ',' + r);
            const dList = liveL ? liveL.decor : (subDecor[sch] || []);
            const lightOnly = new Set(['flower', 'grass', 'sc_lamp', 'sc_orchid', 'sc_wheat']);
            let placed = 0;
            for (let j = 0; j < dList.length && placed < (onRoad ? 1 : 3); j++) {
              const [pName, amt] = dList[j];
              if (onRoad && !lightOnly.has(pName)) continue;
              const cnt = Math.floor(amt * 0.72 + hash(c, r, 10 + j));
              const src = cnt > 0 ? propSrc(pName) : '';
              if (!src) continue;
              for (let q = 0; q < cnt && placed < (onRoad ? 1 : 3); q++, placed++) {
                const ang = hash(c, r, 20 + placed) * Math.PI * 2;
                const rad = (onRoad ? 9 : 3.5) + hash(c, r, 30 + placed) * (onRoad ? 4 : 8.5);
                const sz = ['house', 'sc_civic', 'snowpeak', 'peak', 'sc_floatapple', 'tree_o', 'sc_hedge', 'sc_stall'].includes(pName) ? 17 : 15;
                decor += useProp(src, x + Math.cos(ang) * rad - sz / 2, y + Math.sin(ang) * rad * 0.75 - sz / 2 - 2, sz, 'pointer-events="none"');
              }
            }
          }
        }
      }
    }

    // Live Cakeland Island internal roads + crumb trail + ALL 24 live Cakeland places/bosses/dungeons/dens!
    if (hasBL && hasAdv) {
      const liveRoads = [
        [[7,4],[8,4],[9,4],[10,4],[11,4],[12,4]],
        [[7,4],[6,5],[6,6],[7,6],[7,7],[8,7],[9,7]],
        [[6,5],[5,5],[4,5],[3,5],[2,5]]
      ];
      liveRoads.forEach(rp => {
        for (let i = 0; i < rp.length - 1; i++) {
          const c1 = rp[i][0] + HEART_C0, r1 = rp[i][1] + HEART_R0, c2 = rp[i + 1][0] + HEART_C0, r2 = rp[i + 1][1] + HEART_R0;
          if (fogOn && (!isVis(c1, r1) || !isVis(c2, r2))) continue;
          const [x1, y1] = hPos(c1, r1), [x2, y2] = hPos(c2, r2);
          roads += `<line pointer-events="none" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#78350f" stroke-width="5" stroke-linecap="round" opacity=".5"/><line pointer-events="none" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#e7d3a1" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="5 3"/>`;
        }
      });
      if (crumbsUrl && BL.CRUMBS) {
        BL.CRUMBS.forEach(k => {
          const [lc, lr] = k.split(',').map(Number), cc = lc + HEART_C0, rr = lr + HEART_R0;
          if (fogOn && !isVis(cc, rr)) return;
          const [x, y] = hPos(cc, rr);
          liveThings += `<image pointer-events="none" href="${crumbsUrl}" x="${(x - 12).toFixed(1)}" y="${(y - 10).toFixed(1)}" width="24" height="24" style="image-rendering:pixelated"/>`;
        });
      }
      Object.entries(BL.PLACES).forEach(([k, P]) => {
        const [lc, lr] = k.split(',').map(Number);
        if (lr >= BL.SURF_ROWS) return; // Surface Cakeland only
        if (k === '7,4' || k === '0,4' || k === '18,7') return; // Drawn as continent POIs / Gates
        const cc = lc + HEART_C0, rr = lr + HEART_R0;
        if (fogOn && !isVis(cc, rr)) return;
        if (!ADV.ICONS[P.icon] && !(ADV.IMG && ADV.IMG[P.icon])) return;
        const [x, y] = hPos(cc, rr);
        const big = P.type === 'worldboss' ? 42 : P.type === 'boss' ? 36 : ['cage', 'locked'].includes(P.type) || P.icon === 'reactor' ? 30 : P.type === 'monster' ? 26 : 28;
        const src = ADV.icon(P.icon, P.type === 'monster' ? P.col : undefined);
        liveThings += `<g style="cursor:pointer" data-livek="${k}"><title>${escSvg(P.name)} (Live Cakeland ${k})</title><ellipse cx="${x.toFixed(1)}" cy="${(y + big * 0.36).toFixed(1)}" rx="${(big * 0.34).toFixed(1)}" ry="3.5" fill="#0004"/><image href="${src}" x="${(x - big / 2).toFixed(1)}" y="${(y - big / 2 - 3).toFixed(1)}" width="${big}" height="${big}" style="image-rendering:pixelated"/>`;
        if (P.type === 'boss') liveThings += `<rect x="${(x - 14).toFixed(1)}" y="${(y + 11).toFixed(1)}" width="28" height="4.5" fill="#fff" stroke="#111" stroke-width="1"/><rect x="${(x - 13.5).toFixed(1)}" y="${(y + 11.5).toFixed(1)}" width="27" height="3.5" fill="#e11d48"/>`;
        if (P.type === 'monster') liveThings += `<rect x="${(x - 10).toFixed(1)}" y="${(y + 9).toFixed(1)}" width="20" height="4" fill="#fff" stroke="#111" stroke-width=".8"/><rect x="${(x - 9.5).toFixed(1)}" y="${(y + 9.5).toFixed(1)}" width="19" height="3" fill="#f59e0b"/>`;
        liveThings += `</g>`;
        if (showNames) labels += `<text class="cmap-pname" x="${x.toFixed(1)}" y="${(y + 22).toFixed(1)}" text-anchor="middle">${escSvg(P.name)}</text>`;
      });
    }

    // Equilibrium Valley Glacial Waterfall: rocky lip, tapering animated cascade, mist & ripple rings in Equilibrium Tarn (20,9 -> 20,11)
    if (!fogOn || isVis(20, 10) || isVis(20, 11)) {
      const [wx, wTop0] = hPos(20, 9), [, wBot0] = hPos(20, 11);
      const f = n => n.toFixed(1);
      const top = wTop0 - 8, bot = wBot0 - 3, tw = 8, bw = 13, mid = (top + bot) / 2;
      const streaks = [-6, -3, 0, 3, 6].map((dx, i) => {
        const x1 = wx + dx * (tw / 8), x2 = wx + dx * (bw / 8);
        return `<line class="exp-fall" style="animation-delay:-${(i * 0.13).toFixed(2)}s" x1="${f(x1)}" y1="${f(top + 3)}" x2="${f(x2)}" y2="${f(bot)}" stroke="${i % 2 ? '#ffffff' : '#e0f2fe'}" stroke-width="${i === 2 ? 2.4 : 1.6}" stroke-linecap="round" stroke-dasharray="${i % 2 ? '9 6' : '6 7'}" opacity=".95"/>`;
      }).join('');
      decor += `<g pointer-events="none">
        <defs><linearGradient id="expWfGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dd3fc"/><stop offset=".5" stop-color="#bae6fd"/><stop offset="1" stop-color="#f0f9ff"/></linearGradient></defs>
        <path d="M${f(wx - tw - 9)},${f(top - 2)} L${f(wx - tw)},${f(top)} L${f(wx - bw)},${f(bot)} L${f(wx - bw - 7)},${f(bot + 2)} Z" fill="#57534e" stroke="#1b1b1f" stroke-width="1.1"/>
        <path d="M${f(wx + tw + 9)},${f(top - 2)} L${f(wx + tw)},${f(top)} L${f(wx + bw)},${f(bot)} L${f(wx + bw + 7)},${f(bot + 2)} Z" fill="#44403c" stroke="#1b1b1f" stroke-width="1.1"/>
        <path d="M${f(wx - tw - 6)},${f(mid)} l3,-2 l2,3 Z M${f(wx + tw + 5)},${f(mid + 4)} l-3,-2 l-1,3 Z" fill="#4d7c0f"/>
        <path d="M${f(wx - tw)},${f(top)} L${f(wx + tw)},${f(top)} L${f(wx + bw)},${f(bot)} L${f(wx - bw)},${f(bot)} Z" fill="url(#expWfGrad)" stroke="#0369a1" stroke-width=".8" stroke-opacity=".55"/>
        ${streaks}
        <rect x="${f(wx - tw - 4)}" y="${f(top - 4)}" width="${f((tw + 4) * 2)}" height="6" rx="3" fill="#78716c" stroke="#1b1b1f" stroke-width="1.1"/>
        <rect x="${f(wx - tw - 3)}" y="${f(top - 4.5)}" width="${f((tw + 3) * 2)}" height="2.2" rx="1.1" fill="#65a30d"/>
        <ellipse class="exp-ripple" cx="${f(wx)}" cy="${f(bot + 3)}" rx="17" ry="5.5" fill="none" stroke="#ffffff" stroke-width="1.6"/>
        <ellipse class="exp-ripple" style="animation-delay:-.95s" cx="${f(wx)}" cy="${f(bot + 3)}" rx="17" ry="5.5" fill="none" stroke="#e0f2fe" stroke-width="1.4"/>
        <ellipse cx="${f(wx)}" cy="${f(bot + 1.5)}" rx="${f(bw + 3)}" ry="4" fill="#ffffff" opacity=".85"/>
        <circle class="exp-mist" cx="${f(wx - 9)}" cy="${f(bot - 1)}" r="4.2" fill="#ffffff" opacity=".7"/>
        <circle class="exp-mist" style="animation-delay:-.8s" cx="${f(wx + 1)}" cy="${f(bot - 3)}" r="5" fill="#ffffff" opacity=".75"/>
        <circle class="exp-mist" style="animation-delay:-1.5s" cx="${f(wx + 10)}" cy="${f(bot - 1)}" r="3.8" fill="#ffffff" opacity=".7"/>
      </g>`;
    }

    // Mainland Continent Roads (deduplicated hex-by-hex edges so crossroads never double-stack!)
    const seenRoadEdge = new Set();
    ROADS.forEach(p => {
      for (let i = 0; i < p.length - 1; i++) {
        const [c1, r1] = p[i], [c2, r2] = p[i + 1];
        if (fogOn && (!isVis(c1, r1) || !isVis(c2, r2))) continue;
        const a = `${c1},${r1}`, b = `${c2},${r2}`, ek = a < b ? `${a}|${b}` : `${b}|${a}`;
        if (seenRoadEdge.has(ek)) continue;
        seenRoadEdge.add(ek);
        const [x1, y1] = hPos(c1, r1), [x2, y2] = hPos(c2, r2);
        const inCity = biomeAt(c1, r1) === 'labcity' && biomeAt(c2, r2) === 'labcity';
        if (inCity) continue; // Inside Lab City, the paved sandstone boulevard hexes ARE the avenues (zero dashed spaghetti lines!)
        roads += `<line pointer-events="none" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#78350f" stroke-width="5.6" stroke-linecap="round" opacity=".46"/><line pointer-events="none" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#f5e6c4" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="5 3.5"/>`;
      }
    });

    // Optional Underworld Shortcut Tunnels (separate toggle so they never clutter Cakeland by default!)
    if (layers.uw) {
      UNDERWORLD_LINKS.forEach((u, idx) => {
        const unlocked = st && ((u.id === 'UW1' && (st.questsDone || []).includes('uw1'))
          || (u.id === 'UW2' && ((st.guilds && st.guilds.chem >= 2) || (st.bossesDefeated || []).includes('pentahydrate')))
          || (u.id === 'UW3' && (st.firstLabStage || 0) >= 2));
        if (fogOn && !unlocked) return;
        const pts = u.path.map(([c, r]) => hPos(c, r).map(v => v.toFixed(1)).join(',')).join(' ');
        roads += `<g style="cursor:pointer" data-uw="${idx}"><title>${escSvg(u.id + ': ' + u.name)}</title><polyline points="${pts}" fill="none" stroke="${unlocked ? '#14532d' : '#3b0764'}" stroke-width="6.5" stroke-linecap="round" opacity=".75"/><polyline points="${pts}" fill="none" stroke="${unlocked ? '#34d399' : '#c084fc'}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="5 6"/></g>`;
      });
    }

    if (showHeartBox) {
      const [x1, y1] = hPos(HEART_C0, HEART_R0), [x2, y2] = hPos(HEART_C0 + 19, HEART_R0 + 12);
      scaleOverlay = `<g pointer-events="none"><rect x="${(x1 - 14).toFixed(1)}" y="${(y1 - 14).toFixed(1)}" width="${(x2 - x1 + 28).toFixed(1)}" height="${(y2 - y1 + 28).toFixed(1)}" rx="10" fill="none" stroke="#ffffffcc" stroke-width="2.8" stroke-dasharray="9 6"/><rect x="${(x1 - 4).toFixed(1)}" y="${(y1 - 28).toFixed(1)}" width="248" height="20" rx="4" fill="#16a34a" stroke="#111" stroke-width="1.4"/><text x="${(x1 + 120).toFixed(1)}" y="${(y1 - 13.5).toFixed(1)}" text-anchor="middle" fill="#fff" font-family="Barlow Condensed,sans-serif" font-weight="900" font-size="12.5">LIVE CAKELAND ISLAND (1:1 · 20×13)</text></g>`;
    }

    if (layers.gate) {
      GATES.forEach((g, idx) => {
        if (fogOn && !isVis(g.c, g.r)) return;
        const [x, y] = hPos(g.c, g.r);
        const gst = (st && typeof BL_SYS !== 'undefined') ? BL_SYS.checkGate(g.id, st) : { open: g.id === 'G1W' || g.id === 'G1E' };
        const gSrc = (hasStudio && window.BV_STUDIO.gateSprite) ? window.BV_STUDIO.gateSprite(g.id) : '';
        if (gSrc && (!gst.open || g.id === 'G1W' || g.id === 'G1E')) {
          const badgeCol = gst.open ? '#16a34a' : g.type === 'soft' ? '#f59e0b' : '#dc2626';
          markers += `<g style="cursor:pointer" data-gate="${idx}"><title>${escSvg(g.id + ' · ' + g.name)} (${g.c},${g.r})</title><ellipse cx="${x.toFixed(1)}" cy="${(y + 13).toFixed(1)}" rx="13" ry="4" fill="#0005"/><image href="${gSrc}" x="${(x - 19).toFixed(1)}" y="${(y - 21).toFixed(1)}" width="38" height="38" style="image-rendering:pixelated"/>${!gst.open ? `<circle cx="${(x + 12).toFixed(1)}" cy="${(y - 12).toFixed(1)}" r="7.5" fill="${badgeCol}" stroke="#111" stroke-width="1.4"/>${lockUrl ? `<image href="${lockUrl}" x="${(x + 7.5).toFixed(1)}" y="${(y - 16.5).toFixed(1)}" width="9" height="9" style="image-rendering:pixelated"/>` : `<text x="${(x + 12).toFixed(1)}" y="${(y - 9).toFixed(1)}" text-anchor="middle" font-size="8.5">🔒</text>`}` : ''}</g>`;
        } else {
          const col = gst.open ? '#16a34a' : g.type === 'soft' ? '#f59e0b' : '#dc2626';
          markers += `<g style="cursor:pointer" data-gate="${idx}"><title>${escSvg(g.id + ' · ' + g.name)} (${g.c},${g.r})</title><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="12" fill="${col}" stroke="#111" stroke-width="1.8"/>${lockUrl && !gst.open ? `<image href="${lockUrl}" x="${(x - 7).toFixed(1)}" y="${(y - 7).toFixed(1)}" width="14" height="14" style="image-rendering:pixelated"/>` : `<text x="${x.toFixed(1)}" y="${(y + 4.5).toFixed(1)}" text-anchor="middle" font-size="12">${gst.open ? '🔓' : '🔒'}</text>`}</g>`;
        }
        if (showNames) labels += `<text class="cmap-pname" x="${x.toFixed(1)}" y="${(y + 22).toFixed(1)}" text-anchor="middle">${escSvg(g.id)}</text>`;
      });
    }

    // 14 Bespoke Lore Flavour Landmarks + Maritime Sea Easter Eggs + Cartographic Brass Compass Rose!
    // (All 13 Lab City landmarks below render in our unified crisp 2.5D RPG architectural set with true Y-sorted depth!)
    const LAB_CITY_FLAVOUR_IDS = new Set([
      'city_townhall', 'city_theatre', 'botanypark', 'alchemtower',
      'city_assay', 'city_telegraph', 'city_library', 'city_inn',
      'city_apothecary', 'city_bathhouse', 'city_foundry', 'harbour', 'noticeboard'
    ]);
    if (layers.place && hasStudio && window.BV_STUDIO.resolve) {
      FLAVOUR_LANDMARKS.forEach((f, idx) => {
        if (fogOn && !isVis(f.c, f.r)) return;
        if (LAB_CITY_FLAVOUR_IDS.has(f.id)) return;
        const arr = window.BV_STUDIO.resolve('world', f.key);
        if (!arr || !arr[0] || !arr[0].src) return;
        const [x, y] = hPos(f.c, f.r);
        markers += `<g style="cursor:pointer" data-flavour="${idx}"><title>${escSvg(f.name)} — ${escSvg(f.desc)}</title><ellipse cx="${x.toFixed(1)}" cy="${(y + 13).toFixed(1)}" rx="13" ry="4" fill="#0004"/><image href="${arr[0].src}" x="${(x - 18).toFixed(1)}" y="${(y - 22).toFixed(1)}" width="36" height="36" style="image-rendering:pixelated"/></g>`;
        if (showNames) labels += `<text class="cmap-pname" x="${x.toFixed(1)}" y="${(y + 22).toFixed(1)}" text-anchor="middle">${escSvg(f.name)}</text>`;
      });
      if (!fogOn) {
        SEA_DETAILS.forEach((sd, idx) => {
          const arr = window.BV_STUDIO.resolve('world', sd.key);
          if (!arr || !arr[0] || !arr[0].src) return;
          const [x, y] = hPos(sd.c, sd.r);
          markers += `<g style="cursor:pointer" data-seadet="${idx}"><title>${escSvg(sd.name)} — ${escSvg(sd.desc)}</title><image class="exp-float" href="${arr[0].src}" x="${(x - 20).toFixed(1)}" y="${(y - 22).toFixed(1)}" width="40" height="40" style="image-rendering:pixelated"/></g>`;
        });
      }
    }
    // Classic Cartographic Brass Compass Rose in the quiet SW sea corner!
    if (!fogOn) {
      const [cx, cy] = hPos(2.8, 34.2);
      labels += `<g pointer-events="none" transform="translate(${cx.toFixed(1)},${cy.toFixed(1)})" opacity=".84"><circle r="34" fill="#0c4a6e38" stroke="#fef08a" stroke-width="1.6"/><circle r="28" fill="none" stroke="#bae6fd" stroke-width="1" stroke-dasharray="3 3"/><polygon points="0,-30 6,-6 0,0 -6,-6" fill="#facc15" stroke="#1b1b1f" stroke-width="1"/><polygon points="0,30 6,6 0,0 -6,6" fill="#e2e8f0" stroke="#1b1b1f" stroke-width="1"/><polygon points="30,0 6,6 0,0 6,-6" fill="#e2e8f0" stroke="#1b1b1f" stroke-width="1"/><polygon points="-30,0 -6,6 0,0 -6,-6" fill="#e2e8f0" stroke="#1b1b1f" stroke-width="1"/><circle r="4.5" fill="#f59e0b" stroke="#1b1b1f" stroke-width="1.2"/><text y="-37" text-anchor="middle" fill="#fef08a" stroke="#0c4a6e" stroke-width="2.5" paint-order="stroke" font-family="Barlow Condensed,sans-serif" font-weight="900" font-size="13">N</text><text y="46" text-anchor="middle" fill="#e0f2fe" font-family="Barlow Condensed,sans-serif" font-weight="900" font-size="10">S</text><text x="41" y="4" text-anchor="middle" fill="#e0f2fe" font-family="Barlow Condensed,sans-serif" font-weight="900" font-size="10">E</text><text x="-41" y="4" text-anchor="middle" fill="#e0f2fe" font-family="Barlow Condensed,sans-serif" font-weight="900" font-size="10">W</text></g>`;
    }

    // Subtle non-obstructive Weather Atmosphere accents (Rain streaks / Golden Sunbeams / Still-Air Echo Mist!)
    if (!fogOn) {
      if (wxId === 'rain') {
        const [sx, sy] = hPos(43, 24);
        atmo = `<g pointer-events="none" opacity=".32">${[-180,-120,-60,0,60,120,180].map((dx, i) => `<line x1="${(sx + dx).toFixed(1)}" y1="${(sy - 90 + (i % 3) * 18).toFixed(1)}" x2="${(sx + dx - 16).toFixed(1)}" y2="${(sy - 56 + (i % 3) * 18).toFixed(1)}" stroke="#e0f2fe" stroke-width="1.6" stroke-linecap="round"/>`).join('')}</g>`;
      } else if (wxId === 'sun') {
        atmo = `<g pointer-events="none" opacity=".16"><polygon points="${VB_W},0 ${VB_W - 440},0 ${VB_W - 680},420 ${VB_W},260" fill="#fef08a"/><polygon points="${VB_W},0 ${VB_W - 220},0 ${VB_W - 360},340 ${VB_W},120" fill="#ffffff"/></g>`;
      } else if (wxId === 'still') {
        const [ex, ey] = hPos(51, 31), [vx, vy] = hPos(21, 11);
        atmo = `<g pointer-events="none" opacity=".45"><ellipse cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" rx="74" ry="44" fill="none" stroke="#fef08a" stroke-width="2" stroke-dasharray="6 7"/><ellipse cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" rx="108" ry="64" fill="none" stroke="#fde68a" stroke-width="1.4" stroke-dasharray="5 9"/><ellipse cx="${vx.toFixed(1)}" cy="${vy.toFixed(1)}" rx="68" ry="38" fill="#ffffff" opacity=".24"/></g>`;
      }
    }

    // Connect Lab City Gate hexes directly into their adjacent stone walls!
    cityGateByCoord.forEach(p => {
      if (fogOn && !isVis(p.c, p.r)) return;
      const [x, y] = hPos(p.c, p.r);
      hexNbs(p.c, p.r).filter(([nc, nr]) => subTileAt(nc, nr) === '#').forEach(([nc, nr]) => {
        const [nx, ny] = hPos(nc, nr);
        addWallSeg(x, y, nx, ny);
      });
    });
    if (wallInk) decor += `<g pointer-events="none">${wallInk}${wallMid}${wallTop}${wallCaps}</g>`;

    // Unified Lab City Architectural & Street-Life Layer:
    // 16 cohesive 2.5D RPG buildings (all 13 landmarks + 2-tile Mall + Barnaby's Perch + First Lab Hatch) sorted north→south with true walk-behind Y-depth!
    let cityLife = '', bgBuildings = '', fgBuildings = '', playerBehindTall = false;
    if (!fogOn || isVis(28, 17) || isVis(29, 17) || isVis(26, 15) || isVis(31, 18) || isVis(25, 19) || isVis(32, 14)) {
      const f1 = n => n.toFixed(1);
      const mallPoiIdx = POIS.findIndex(p => p.hubTab === 'guilds');
      const pigeonPoiIdx = POIS.findIndex(p => p.hubTab === 'pigeon');
      const firstLabPoiIdx = POIS.findIndex(p => p.firstlab);
      const flIdx = id => FLAVOUR_LANDMARKS.findIndex(f => f.id === id);
      const visitedCity = new Set((st && st.cityVisited) || []);
      const visBadge = (id, x, y, dx = 13, dy = 8) => visitedCity.has(id)
        ? `<circle cx="${f1(x + dx)}" cy="${f1(y + dy)}" r="4.6" fill="#f59e0b" stroke="#18181b" stroke-width="1.2"/><text x="${f1(x + dx)}" y="${f1(y + dy + 2.4)}" text-anchor="middle" font-size="6.8" font-weight="900" fill="#fff">★</text>`
        : '';
      const lcList = [];
      const addBldg = (b, svgStr) => {
        if (fogOn && !isVis(b.c, b.r)) return;
        lcList.push(Object.assign({ svg: svgStr, tall: true }, b));
      };

      // ---- ROW 14 (North Civic & Standards Terrace) ----
      // 1) Mayor's Clock-Spire Town Hall (26,14)
      {
        const [x, y] = hPos(26, 14), idx = flIdx('city_townhall');
        addBldg({ c: 26, r: 14 }, `<g style="cursor:pointer" data-flavour="${idx}"><title>Mayor's Clock-Spire Town Hall (26,14)</title>
          <ellipse cx="${f1(x)}" cy="${f1(y + 10.5)}" rx="19" ry="5.5" fill="#0005"/>
          <rect x="${f1(x - 16)}" y="${f1(y - 13)}" width="32" height="23" rx="1.5" fill="#e7e5e4" stroke="#18181b" stroke-width="1.8"/>
          <rect x="${f1(x - 17)}" y="${f1(y - 15)}" width="34" height="3.5" fill="#94a3b8" stroke="#18181b" stroke-width="1.2"/>
          <rect x="${f1(x - 8)}" y="${f1(y - 36)}" width="16" height="23" fill="#d6d3d1" stroke="#18181b" stroke-width="1.8"/>
          <polygon points="${f1(x - 11)},${f1(y - 36)} ${f1(x)},${f1(y - 51)} ${f1(x + 11)},${f1(y - 36)}" fill="#334155" stroke="#18181b" stroke-width="1.8"/>
          <circle cx="${f1(x)}" cy="${f1(y - 25)}" r="5.2" fill="#fef9c3" stroke="#18181b" stroke-width="1.3"/>
          <line x1="${f1(x)}" y1="${f1(y - 25)}" x2="${f1(x)}" y2="${f1(y - 29)}" stroke="#18181b" stroke-width="1.3"/>
          <line x1="${f1(x)}" y1="${f1(y - 25)}" x2="${f1(x + 3)}" y2="${f1(y - 23.5)}" stroke="#dc2626" stroke-width="1.3"/>
          <rect x="${f1(x - 5)}" y="${f1(y + 1)}" width="10" height="9" fill="#78350f" stroke="#18181b" stroke-width="1.4"/>
          <rect x="${f1(x - 13)}" y="${f1(y - 8)}" width="5" height="6" fill="#38bdf8" stroke="#18181b" stroke-width="1.1"/>
          <rect x="${f1(x + 8)}" y="${f1(y - 8)}" width="5" height="6" fill="#38bdf8" stroke="#18181b" stroke-width="1.1"/>
          ${visBadge('city_townhall', x, y, 15, 7)}
        </g>`);
      }
      // 2) Guild Assay & Standards Office (30,14 — classical limestone hall w/ gilded balance-scale finial!)
      {
        const [x, y] = hPos(30, 14), idx = flIdx('city_assay');
        addBldg({ c: 30, r: 14 }, `<g style="cursor:pointer" data-flavour="${idx}"><title>Guild Assay &amp; Standards Office (30,14)</title>
          <ellipse cx="${f1(x)}" cy="${f1(y + 10)}" rx="17" ry="5" fill="#0005"/>
          <rect x="${f1(x - 15)}" y="${f1(y - 10)}" width="30" height="20" rx="1.5" fill="#f1f5f9" stroke="#18181b" stroke-width="1.7"/>
          <polygon points="${f1(x - 17)},${f1(y - 10)} ${f1(x)},${f1(y - 22)} ${f1(x + 17)},${f1(y - 10)}" fill="#475569" stroke="#18181b" stroke-width="1.7"/>
          <line x1="${f1(x)}" y1="${f1(y - 22)}" x2="${f1(x)}" y2="${f1(y - 30)}" stroke="#ca8a04" stroke-width="1.8"/>
          <line x1="${f1(x - 6.5)}" y1="${f1(y - 28)}" x2="${f1(x + 6.5)}" y2="${f1(y - 28)}" stroke="#facc15" stroke-width="1.8" stroke-linecap="round"/>
          <circle cx="${f1(x - 6)}" cy="${f1(y - 25)}" r="2.2" fill="#fde047" stroke="#18181b" stroke-width=".9"/>
          <circle cx="${f1(x + 6)}" cy="${f1(y - 25)}" r="2.2" fill="#fde047" stroke="#18181b" stroke-width=".9"/>
          <rect x="${f1(x - 4)}" y="${f1(y + 1)}" width="8" height="9" fill="#64748b" stroke="#18181b" stroke-width="1.3"/>
          <rect x="${f1(x - 12)}" y="${f1(y - 6)}" width="5" height="6" fill="#fef08a" stroke="#18181b" stroke-width="1.1"/>
          <rect x="${f1(x + 7)}" y="${f1(y - 6)}" width="5" height="6" fill="#fef08a" stroke="#18181b" stroke-width="1.1"/>
          ${visBadge('city_assay', x, y, 14, 7)}
        </g>`);
      }
      // 3) Clockwork Post & Telegraph Office (32,14 — verdigris copper roof & brass pneumatic spires!)
      {
        const [x, y] = hPos(32, 14), idx = flIdx('city_telegraph');
        addBldg({ c: 32, r: 14 }, `<g style="cursor:pointer" data-flavour="${idx}"><title>Clockwork Post &amp; Telegraph Office (32,14)</title>
          <ellipse cx="${f1(x)}" cy="${f1(y + 10)}" rx="16.5" ry="5" fill="#0005"/>
          <rect x="${f1(x - 14)}" y="${f1(y - 11)}" width="28" height="21" rx="1.5" fill="#e2e8f0" stroke="#18181b" stroke-width="1.7"/>
          <polygon points="${f1(x - 16)},${f1(y - 11)} ${f1(x - 10)},${f1(y - 21)} ${f1(x + 10)},${f1(y - 21)} ${f1(x + 16)},${f1(y - 11)}" fill="#0f766e" stroke="#18181b" stroke-width="1.7"/>
          <rect x="${f1(x - 8)}" y="${f1(y - 31)}" width="3.5" height="10" fill="#d97706" stroke="#18181b" stroke-width="1.1"/>
          <rect x="${f1(x + 4.5)}" y="${f1(y - 31)}" width="3.5" height="10" fill="#d97706" stroke="#18181b" stroke-width="1.1"/>
          <line x1="${f1(x - 6)}" y1="${f1(y - 28)}" x2="${f1(x + 6)}" y2="${f1(y - 28)}" stroke="#facc15" stroke-width="1.2"/>
          <circle cx="${f1(x)}" cy="${f1(y - 16)}" r="3.6" fill="#fde047" stroke="#18181b" stroke-width="1.1"/>
          <rect x="${f1(x - 4)}" y="${f1(y + 1)}" width="8" height="9" fill="#92400e" stroke="#18181b" stroke-width="1.3"/>
          <rect x="${f1(x - 11)}" y="${f1(y - 7)}" width="4.5" height="5.5" fill="#38bdf8" stroke="#18181b" stroke-width="1.1"/>
          <rect x="${f1(x + 6.5)}" y="${f1(y - 7)}" width="4.5" height="5.5" fill="#38bdf8" stroke="#18181b" stroke-width="1.1"/>
          ${visBadge('city_telegraph', x, y, 13, 7)}
        </g>`);
      }

      // ---- ROW 15 (Academic & East Market) ----
      // 4) Lab City Public Library & Map Room (24,15 — indigo mansard roof & tall arched reading windows!)
      {
        const [x, y] = hPos(24, 15), idx = flIdx('city_library');
        addBldg({ c: 24, r: 15 }, `<g style="cursor:pointer" data-flavour="${idx}"><title>Lab City Public Library &amp; Map Room (24,15)</title>
          <ellipse cx="${f1(x)}" cy="${f1(y + 10.5)}" rx="18" ry="5.2" fill="#0005"/>
          <rect x="${f1(x - 16)}" y="${f1(y - 11)}" width="32" height="21" rx="1.5" fill="#f5e6c8" stroke="#18181b" stroke-width="1.7"/>
          <polygon points="${f1(x - 18)},${f1(y - 11)} ${f1(x - 13)},${f1(y - 23)} ${f1(x + 13)},${f1(y - 23)} ${f1(x + 18)},${f1(y - 11)}" fill="#312e81" stroke="#18181b" stroke-width="1.7"/>
          <polygon points="${f1(x - 7)},${f1(y - 11)} ${f1(x)},${f1(y - 20)} ${f1(x + 7)},${f1(y - 11)}" fill="#fef3c7" stroke="#18181b" stroke-width="1.3"/>
          <rect x="${f1(x - 3)}" y="${f1(y - 16)}" width="6" height="3.5" fill="#6366f1" stroke="#18181b" stroke-width=".9"/>
          <rect x="${f1(x - 13)}" y="${f1(y - 7)}" width="5" height="9" rx="2.5" fill="#fef08a" stroke="#18181b" stroke-width="1.1"/>
          <rect x="${f1(x + 8)}" y="${f1(y - 7)}" width="5" height="9" rx="2.5" fill="#fef08a" stroke="#18181b" stroke-width="1.1"/>
          <rect x="${f1(x - 4.5)}" y="${f1(y + 1)}" width="9" height="9" fill="#78350f" stroke="#18181b" stroke-width="1.3"/>
          ${visBadge('city_library', x, y, 15, 7)}
        </g>`);
      }
      // 5) The Old Lecture Theatre (27,15 — golden-domed classical amphitheatre!)
      {
        const [x, y] = hPos(27, 15), idx = flIdx('city_theatre');
        addBldg({ c: 27, r: 15 }, `<g style="cursor:pointer" data-flavour="${idx}"><title>The Old Lecture Theatre (27,15)</title>
          <ellipse cx="${f1(x)}" cy="${f1(y + 10.5)}" rx="21" ry="5.8" fill="#0005"/>
          <rect x="${f1(x - 19)}" y="${f1(y - 10)}" width="38" height="20" rx="2" fill="#f5f5f4" stroke="#18181b" stroke-width="1.8"/>
          <path d="M${f1(x - 17)},${f1(y - 10)} A17,16 0 0,1 ${f1(x + 17)},${f1(y - 10)} Z" fill="#f59e0b" stroke="#18181b" stroke-width="1.8"/>
          <path d="M${f1(x - 9)},${f1(y - 10)} A9,13 0 0,1 ${f1(x + 9)},${f1(y - 10)}" fill="none" stroke="#fef08a" stroke-width="1.4"/>
          <circle cx="${f1(x)}" cy="${f1(y - 28)}" r="3.2" fill="#fde047" stroke="#18181b" stroke-width="1.2"/>
          ${[-13, -6.5, 6.5, 13].map(dx => `<rect x="${f1(x + dx - 1.5)}" y="${f1(y - 7)}" width="3" height="16" fill="#e2e8f0" stroke="#18181b" stroke-width="1"/>`).join('')}
          <rect x="${f1(x - 4)}" y="${f1(y - 1)}" width="8" height="11" fill="#7c2d12" stroke="#18181b" stroke-width="1.3"/>
          ${visBadge('city_theatre', x, y, 17, 7)}
        </g>`);
      }
      // 6) "The Tilted Meniscus" Inn (33,15 — warm half-timbered tavern w/ pitched terracotta roof & hanging flask sign!)
      {
        const [x, y] = hPos(33, 15), idx = flIdx('city_inn');
        addBldg({ c: 33, r: 15 }, `<g style="cursor:pointer" data-flavour="${idx}"><title>&quot;The Tilted Meniscus&quot; Inn (33,15)</title>
          <ellipse cx="${f1(x)}" cy="${f1(y + 10)}" rx="17" ry="5" fill="#0005"/>
          <rect x="${f1(x + 7)}" y="${f1(y - 27)}" width="5" height="13" fill="#78716c" stroke="#18181b" stroke-width="1.3"/>
          <circle class="exp-steamup" cx="${f1(x + 9.5)}" cy="${f1(y - 30)}" r="2.6" fill="#f8fafc" opacity=".78"/>
          <rect x="${f1(x - 14)}" y="${f1(y - 10)}" width="28" height="20" rx="1.5" fill="#fef3c7" stroke="#18181b" stroke-width="1.7"/>
          <line x1="${f1(x - 14)}" y1="${f1(y - 2)}" x2="${f1(x + 14)}" y2="${f1(y - 2)}" stroke="#78350f" stroke-width="1.8"/>
          <line x1="${f1(x - 5)}" y1="${f1(y - 10)}" x2="${f1(x - 5)}" y2="${f1(y + 10)}" stroke="#78350f" stroke-width="1.3"/>
          <line x1="${f1(x + 5)}" y1="${f1(y - 10)}" x2="${f1(x + 5)}" y2="${f1(y + 10)}" stroke="#78350f" stroke-width="1.3"/>
          <polygon points="${f1(x - 17)},${f1(y - 9)} ${f1(x)},${f1(y - 24)} ${f1(x + 17)},${f1(y - 9)}" fill="#c2410c" stroke="#18181b" stroke-width="1.7"/>
          <rect x="${f1(x - 12)}" y="${f1(y - 8)}" width="5" height="4.5" fill="#fde047" stroke="#18181b" stroke-width="1"/>
          <rect x="${f1(x + 7)}" y="${f1(y - 8)}" width="5" height="4.5" fill="#fde047" stroke="#18181b" stroke-width="1"/>
          <rect x="${f1(x - 4)}" y="${f1(y + 1)}" width="8" height="9" fill="#92400e" stroke="#18181b" stroke-width="1.3"/>
          <circle cx="${f1(x - 16)}" cy="${f1(y - 2)}" r="3.4" fill="#38bdf8" stroke="#18181b" stroke-width="1.2"/>
          ${visBadge('city_inn', x, y, 13, 7)}
        </g>`);
      }

      // ---- ROW 16 (Botanical Park & Alchemy Quarter) ----
      // 7) Lab City Botanical Glass Conservatory (25,16)
      {
        const [x, y] = hPos(25, 16), idx = flIdx('botanypark');
        addBldg({ c: 25, r: 16 }, `<g style="cursor:pointer" data-flavour="${idx}"><title>Lab City Botanical Glass Conservatory (25,16)</title>
          <ellipse cx="${f1(x)}" cy="${f1(y + 10.5)}" rx="20" ry="5.5" fill="#0005"/>
          <rect x="${f1(x - 17)}" y="${f1(y - 12)}" width="34" height="22" rx="2" fill="#bae6fd" stroke="#18181b" stroke-width="1.8"/>
          <path d="M${f1(x - 17)},${f1(y - 12)} A17,18 0 0,1 ${f1(x + 17)},${f1(y - 12)} Z" fill="#7dd3fc" stroke="#18181b" stroke-width="1.8"/>
          <circle cx="${f1(x - 6)}" cy="${f1(y - 10)}" r="6" fill="#16a34a" opacity=".82"/>
          <circle cx="${f1(x + 6)}" cy="${f1(y - 12)}" r="7" fill="#22c55e" opacity=".82"/>
          <circle cx="${f1(x)}" cy="${f1(y - 18)}" r="5" fill="#4ade80" opacity=".85"/>
          <line x1="${f1(x)}" y1="${f1(y - 30)}" x2="${f1(x)}" y2="${f1(y + 10)}" stroke="#0f172a" stroke-width="1.2"/>
          <line x1="${f1(x - 9)}" y1="${f1(y - 25)}" x2="${f1(x - 9)}" y2="${f1(y + 10)}" stroke="#0f172a" stroke-width="1"/>
          <line x1="${f1(x + 9)}" y1="${f1(y - 25)}" x2="${f1(x + 9)}" y2="${f1(y + 10)}" stroke="#0f172a" stroke-width="1"/>
          <rect x="${f1(x - 17)}" y="${f1(y + 4)}" width="34" height="6" fill="#78716c" stroke="#18181b" stroke-width="1.3"/>
          ${visBadge('botanypark', x, y, 16, 7)}
        </g>`);
      }
      // 8) Periodic Glassworks & Alchemy Tower (33,16)
      {
        const [x, y] = hPos(33, 16), idx = flIdx('alchemtower');
        addBldg({ c: 33, r: 16 }, `<g style="cursor:pointer" data-flavour="${idx}"><title>Periodic Glassworks &amp; Alchemy Tower (33,16)</title>
          <ellipse cx="${f1(x)}" cy="${f1(y + 10.5)}" rx="18" ry="5.5" fill="#0005"/>
          <rect x="${f1(x - 15)}" y="${f1(y - 15)}" width="30" height="25" rx="1.5" fill="#cbd5e1" stroke="#18181b" stroke-width="1.8"/>
          <rect x="${f1(x - 9)}" y="${f1(y - 34)}" width="18" height="21" fill="#1d4ed8" stroke="#18181b" stroke-width="1.8"/>
          <polygon points="${f1(x - 12)},${f1(y - 34)} ${f1(x)},${f1(y - 48)} ${f1(x + 12)},${f1(y - 34)}" fill="#0284c7" stroke="#18181b" stroke-width="1.8"/>
          <rect x="${f1(x + 9)}" y="${f1(y - 36)}" width="5" height="21" fill="#b45309" stroke="#18181b" stroke-width="1.3"/>
          <circle class="exp-steamup" cx="${f1(x + 11.5)}" cy="${f1(y - 40)}" r="3.4" fill="#e0f2fe" opacity=".82"/>
          <circle cx="${f1(x)}" cy="${f1(y - 24)}" r="5" fill="#38bdf8" stroke="#18181b" stroke-width="1.3"/>
          <rect x="${f1(x - 5)}" y="${f1(y + 1)}" width="10" height="9" fill="#1e293b" stroke="#18181b" stroke-width="1.3"/>
          ${visBadge('alchemtower', x, y, 14, 7)}
        </g>`);
      }

      // ---- ROW 17 (Grand Avenue & Central Fountain Square) ----
      // 9) Grand Apothecary & Tonic Dispensary (24,17 — emerald-shingled roof, mint striped awning & glass alembic!)
      {
        const [x, y] = hPos(24, 17), idx = flIdx('city_apothecary');
        addBldg({ c: 24, r: 17 }, `<g style="cursor:pointer" data-flavour="${idx}"><title>Grand Apothecary &amp; Tonic Dispensary (24,17)</title>
          <ellipse cx="${f1(x)}" cy="${f1(y + 10)}" rx="17.5" ry="5" fill="#0005"/>
          <rect x="${f1(x - 15)}" y="${f1(y - 10)}" width="30" height="20" rx="1.5" fill="#fefce8" stroke="#18181b" stroke-width="1.7"/>
          <polygon points="${f1(x - 18)},${f1(y - 9)} ${f1(x)},${f1(y - 24)} ${f1(x + 18)},${f1(y - 9)}" fill="#15803d" stroke="#18181b" stroke-width="1.7"/>
          <circle cx="${f1(x)}" cy="${f1(y - 26)}" r="3.8" fill="#4ade80" stroke="#18181b" stroke-width="1.2"/>
          <rect x="${f1(x - 14)}" y="${f1(y - 2)}" width="28" height="4.5" fill="#10b981" stroke="#18181b" stroke-width="1.1"/>
          <rect x="${f1(x - 11)}" y="${f1(y - 2)}" width="4" height="4.5" fill="#fef9c3"/>
          <rect x="${f1(x - 2)}" y="${f1(y - 2)}" width="4" height="4.5" fill="#fef9c3"/>
          <rect x="${f1(x + 7)}" y="${f1(y - 2)}" width="4" height="4.5" fill="#fef9c3"/>
          <rect x="${f1(x - 12)}" y="${f1(y + 3)}" width="6" height="5.5" fill="#86efac" stroke="#18181b" stroke-width="1"/>
          <rect x="${f1(x + 6)}" y="${f1(y + 3)}" width="6" height="5.5" fill="#fde047" stroke="#18181b" stroke-width="1"/>
          <rect x="${f1(x - 3.5)}" y="${f1(y + 2.5)}" width="7" height="7.5" fill="#78350f" stroke="#18181b" stroke-width="1.2"/>
          ${visBadge('city_apothecary', x, y, 14, 7)}
        </g>`);
      }
      // 10) Captains Till & Bell's Grand 2-Tile-Wide Two-Tier Mall (29,17 -> 30,17!)
      {
        const [x1, y1] = hPos(29, 17), [x2] = hPos(30, 17);
        const mx = (x1 + x2) / 2, y = y1;
        addBldg({ c: 29, r: 17, span: 1 }, `<g style="cursor:pointer" data-poi="${mallPoiIdx}"><title>Captains Till &amp; Bell's Grand Two-Tier Mall (29,17–30,17)</title>
          <ellipse cx="${f1(mx)}" cy="${f1(y + 12)}" rx="36" ry="7.5" fill="#0005"/>
          <rect x="${f1(mx - 32)}" y="${f1(y - 16)}" width="64" height="27" rx="2" fill="#fef3c7" stroke="#18181b" stroke-width="1.9"/>
          <rect x="${f1(mx - 32)}" y="${f1(y - 4)}" width="64" height="3.5" fill="#92400e" stroke="#18181b" stroke-width="1.1"/>
          <rect x="${f1(mx - 28)}" y="${f1(y - 12)}" width="9" height="7" fill="#38bdf8" stroke="#18181b" stroke-width="1.2"/>
          <rect x="${f1(mx - 14)}" y="${f1(y - 12)}" width="9" height="7" fill="#fef08a" stroke="#18181b" stroke-width="1.2"/>
          <rect x="${f1(mx + 5)}" y="${f1(y - 12)}" width="9" height="7" fill="#fef08a" stroke="#18181b" stroke-width="1.2"/>
          <rect x="${f1(mx + 19)}" y="${f1(y - 12)}" width="9" height="7" fill="#38bdf8" stroke="#18181b" stroke-width="1.2"/>
          <rect x="${f1(mx - 30)}" y="${f1(y + 1)}" width="16" height="5" fill="#dc2626" stroke="#18181b" stroke-width="1.1"/>
          <rect x="${f1(mx + 14)}" y="${f1(y + 1)}" width="16" height="5" fill="#16a34a" stroke="#18181b" stroke-width="1.1"/>
          <path d="M${f1(mx - 7)},${f1(y + 11)} L${f1(mx - 7)},${f1(y + 2)} A7,6 0 0,1 ${f1(mx + 7)},${f1(y + 2)} L${f1(mx + 7)},${f1(y + 11)} Z" fill="#78350f" stroke="#18181b" stroke-width="1.5"/>
          <polygon points="${f1(mx - 36)},${f1(y - 15)} ${f1(mx - 16)},${f1(y - 34)} ${f1(mx + 2)},${f1(y - 15)}" fill="#b91c1c" stroke="#18181b" stroke-width="1.9"/>
          <polygon points="${f1(mx - 2)},${f1(y - 15)} ${f1(mx + 16)},${f1(y - 34)} ${f1(mx + 36)},${f1(y - 15)}" fill="#dc2626" stroke="#18181b" stroke-width="1.9"/>
          <rect x="${f1(mx - 6)}" y="${f1(y - 38)}" width="12" height="15" rx="1.5" fill="#fde047" stroke="#18181b" stroke-width="1.5"/>
          <polygon points="${f1(mx - 8)},${f1(y - 38)} ${f1(mx)},${f1(y - 47)} ${f1(mx + 8)},${f1(y - 38)}" fill="#ca8a04" stroke="#18181b" stroke-width="1.5"/>
          <circle cx="${f1(mx)}" cy="${f1(y - 31)}" r="3" fill="#b45309" stroke="#18181b" stroke-width="1"/>
        </g>`);
      }

      // ---- ROW 18 (South Square & Pigeon Post) ----
      // 11) Lab City Weekly Noticeboard Kiosk (30,18 — timber bounty pavilion!)
      {
        const [x, y] = hPos(30, 18), idx = flIdx('noticeboard');
        addBldg({ c: 30, r: 18, tall: false }, `<g style="cursor:pointer" data-flavour="${idx}"><title>Lab City Weekly Noticeboard (30,18)</title>
          <ellipse cx="${f1(x)}" cy="${f1(y + 9)}" rx="13" ry="3.8" fill="#0004"/>
          <rect x="${f1(x - 10)}" y="${f1(y - 7)}" width="2.5" height="16" fill="#78350f" stroke="#18181b" stroke-width="1.1"/>
          <rect x="${f1(x + 7.5)}" y="${f1(y - 7)}" width="2.5" height="16" fill="#78350f" stroke="#18181b" stroke-width="1.1"/>
          <rect x="${f1(x - 9)}" y="${f1(y - 7)}" width="18" height="11" fill="#b45309" stroke="#18181b" stroke-width="1.4"/>
          <rect x="${f1(x - 7)}" y="${f1(y - 5)}" width="4.5" height="5.5" fill="#fef08a" stroke="#18181b" stroke-width=".8"/>
          <rect x="${f1(x - 1.5)}" y="${f1(y - 5.5)}" width="4.5" height="6" fill="#fff" stroke="#18181b" stroke-width=".8"/>
          <rect x="${f1(x + 4)}" y="${f1(y - 4.5)}" width="3.5" height="5" fill="#bae6fd" stroke="#18181b" stroke-width=".8"/>
          <polygon points="${f1(x - 13)},${f1(y - 7)} ${f1(x)},${f1(y - 15)} ${f1(x + 13)},${f1(y - 7)}" fill="#92400e" stroke="#18181b" stroke-width="1.5"/>
        </g>`);
      }
      // 12) Barnaby's Rooftop Pigeon Perch (32,18 — tall timber dovecote tower w/ pigeon holes!)
      if (layers.place && pigeonPoiIdx >= 0) {
        const [x, y] = hPos(32, 18);
        addBldg({ c: 32, r: 18 }, `<g style="cursor:pointer" data-poi="${pigeonPoiIdx}"><title>Barnaby's Perch &amp; Pigeon Post (32,18)</title>
          <ellipse cx="${f1(x)}" cy="${f1(y + 10)}" rx="15" ry="4.8" fill="#0005"/>
          <rect x="${f1(x - 11)}" y="${f1(y - 24)}" width="22" height="34" rx="1.5" fill="#e7d3b3" stroke="#18181b" stroke-width="1.7"/>
          <rect x="${f1(x - 12)}" y="${f1(y - 8)}" width="24" height="3.5" fill="#92400e" stroke="#18181b" stroke-width="1.1"/>
          <polygon points="${f1(x - 14)},${f1(y - 24)} ${f1(x)},${f1(y - 37)} ${f1(x + 14)},${f1(y - 24)}" fill="#0369a1" stroke="#18181b" stroke-width="1.7"/>
          <rect x="${f1(x - 7)}" y="${f1(y - 20)}" width="4" height="5" rx="2" fill="#1e293b"/>
          <rect x="${f1(x - 1.8)}" y="${f1(y - 20)}" width="4" height="5" rx="2" fill="#1e293b"/>
          <rect x="${f1(x + 3.4)}" y="${f1(y - 20)}" width="4" height="5" rx="2" fill="#1e293b"/>
          <circle cx="${f1(x + 6)}" cy="${f1(y - 31)}" r="2.8" fill="#e2e8f0" stroke="#18181b" stroke-width="1"/>
          <rect x="${f1(x - 4)}" y="${f1(y + 1)}" width="8" height="9" fill="#78350f" stroke="#18181b" stroke-width="1.3"/>
        </g>`);
      }

      // ---- ROW 19 (Harbour & Foundry Quarter) ----
      // 13) Bunsen Steamworks & Bathhouse (25,19 — brick rotunda, verdigris copper dome & rising steam!)
      {
        const [x, y] = hPos(25, 19), idx = flIdx('city_bathhouse');
        addBldg({ c: 25, r: 19 }, `<g style="cursor:pointer" data-flavour="${idx}"><title>Bunsen Steamworks &amp; Bathhouse (25,19)</title>
          <ellipse cx="${f1(x)}" cy="${f1(y + 10.5)}" rx="18.5" ry="5.5" fill="#0005"/>
          <rect x="${f1(x + 9)}" y="${f1(y - 27)}" width="4.5" height="16" fill="#d97706" stroke="#18181b" stroke-width="1.2"/>
          <circle class="exp-steamup" cx="${f1(x + 11)}" cy="${f1(y - 30)}" r="3.4" fill="#f8fafc" opacity=".82"/>
          <circle class="exp-steamup" style="animation-delay:-1.2s" cx="${f1(x + 13)}" cy="${f1(y - 33)}" r="4" fill="#e0f2fe" opacity=".8"/>
          <rect x="${f1(x - 16)}" y="${f1(y - 9)}" width="32" height="19" rx="2" fill="#c2410c" stroke="#18181b" stroke-width="1.7"/>
          <path d="M${f1(x - 15)},${f1(y - 9)} A15,14 0 0,1 ${f1(x + 15)},${f1(y - 9)} Z" fill="#0d9488" stroke="#18181b" stroke-width="1.7"/>
          <path d="M${f1(x - 7)},${f1(y - 9)} A7,11 0 0,1 ${f1(x + 7)},${f1(y - 9)}" fill="none" stroke="#99f6e4" stroke-width="1.3"/>
          <circle cx="${f1(x)}" cy="${f1(y - 24)}" r="2.6" fill="#facc15" stroke="#18181b" stroke-width="1"/>
          <rect x="${f1(x - 12)}" y="${f1(y - 4)}" width="5" height="6" rx="2.5" fill="#bae6fd" stroke="#18181b" stroke-width="1.1"/>
          <rect x="${f1(x + 7)}" y="${f1(y - 4)}" width="5" height="6" rx="2.5" fill="#bae6fd" stroke="#18181b" stroke-width="1.1"/>
          <rect x="${f1(x - 4)}" y="${f1(y + 1)}" width="8" height="9" fill="#451a03" stroke="#18181b" stroke-width="1.3"/>
          ${visBadge('city_bathhouse', x, y, 15, 7)}
        </g>`);
      }
      // 14) Buried First Lab Containment Hatch (28,19 — flush bolted brass hatch inlaid into the central avenue!)
      if (layers.place && firstLabPoiIdx >= 0) {
        const [x, y] = hPos(28, 19);
        addBldg({ c: 28, r: 19, tall: false }, `<g style="cursor:pointer" data-poi="${firstLabPoiIdx}"><title>Buried First Lab Hatch (28,19)</title>
          <ellipse cx="${f1(x)}" cy="${f1(y + 1)}" rx="13.5" ry="9" fill="#78350f" stroke="#18181b" stroke-width="1.7"/>
          <ellipse cx="${f1(x)}" cy="${f1(y + 0.5)}" rx="10" ry="6.5" fill="#d97706" stroke="#18181b" stroke-width="1.3"/>
          <ellipse cx="${f1(x)}" cy="${f1(y + 0.5)}" rx="6.5" ry="4" fill="#1c1917" stroke="#18181b" stroke-width="1.1"/>
          <line class="exp-pulse" x1="${f1(x - 4)}" y1="${f1(y - 0.5)}" x2="${f1(x + 4)}" y2="${f1(y - 0.5)}" stroke="#facc15" stroke-width="1.6"/>
          <line class="exp-pulse" x1="${f1(x - 3.5)}" y1="${f1(y + 2)}" x2="${f1(x + 3.5)}" y2="${f1(y + 2)}" stroke="#fb923c" stroke-width="1.5"/>
          <circle cx="${f1(x - 8)}" cy="${f1(y + 0.5)}" r="1.2" fill="#fef08a"/>
          <circle cx="${f1(x + 8)}" cy="${f1(y + 0.5)}" r="1.2" fill="#fef08a"/>
        </g>`);
      }
      // 15) Brass Foundry & Calibration Forge (31,19 — industrial brick smithy, smokestack & glowing forge arch!)
      {
        const [x, y] = hPos(31, 19), idx = flIdx('city_foundry');
        addBldg({ c: 31, r: 19 }, `<g style="cursor:pointer" data-flavour="${idx}"><title>Brass Foundry &amp; Calibration Forge (31,19)</title>
          <ellipse cx="${f1(x)}" cy="${f1(y + 10.5)}" rx="18" ry="5.2" fill="#0005"/>
          <rect x="${f1(x + 8)}" y="${f1(y - 32)}" width="6" height="22" fill="#57534e" stroke="#18181b" stroke-width="1.5"/>
          <circle class="exp-steamup" cx="${f1(x + 11)}" cy="${f1(y - 35)}" r="3.4" fill="#cbd5e1" opacity=".78"/>
          <rect x="${f1(x - 16)}" y="${f1(y - 12)}" width="31" height="22" rx="1.5" fill="#9a3412" stroke="#18181b" stroke-width="1.8"/>
          <polygon points="${f1(x - 18)},${f1(y - 12)} ${f1(x - 13)},${f1(y - 21)} ${f1(x + 8)},${f1(y - 21)} ${f1(x + 14)},${f1(y - 12)}" fill="#44403c" stroke="#18181b" stroke-width="1.7"/>
          <path d="M${f1(x - 6)},${f1(y + 10)} L${f1(x - 6)},${f1(y + 1)} A6,6 0 0,1 ${f1(x + 6)},${f1(y + 1)} L${f1(x + 6)},${f1(y + 10)} Z" fill="#f97316" stroke="#18181b" stroke-width="1.5"/>
          <path class="exp-pulse" d="M${f1(x - 3.5)},${f1(y + 10)} L${f1(x - 3.5)},${f1(y + 3)} A3.5,3.5 0 0,1 ${f1(x + 3.5)},${f1(y + 3)} L${f1(x + 3.5)},${f1(y + 10)} Z" fill="#fef08a"/>
          <rect x="${f1(x - 13)}" y="${f1(y - 8)}" width="5" height="5" fill="#fbbf24" stroke="#18181b" stroke-width="1"/>
          <rect x="${f1(x + 8)}" y="${f1(y - 8)}" width="4.5" height="5" fill="#fbbf24" stroke="#18181b" stroke-width="1"/>
          ${visBadge('city_foundry', x, y, 14, 7)}
        </g>`);
      }

      // ---- ROW 20 (Waterfront Quay) ----
      // 16) Great Lake Harbour Boathouse (28,20 — cedar customs house w/ navy pitched roof overlooking Pier 28,21!)
      {
        const [x, y] = hPos(28, 20), idx = flIdx('harbour');
        addBldg({ c: 28, r: 20 }, `<g style="cursor:pointer" data-flavour="${idx}"><title>Great Lake Harbour Boathouse (28,20)</title>
          <ellipse cx="${f1(x)}" cy="${f1(y + 10.5)}" rx="18.5" ry="5" fill="#0005"/>
          <rect x="${f1(x - 16)}" y="${f1(y - 9)}" width="32" height="19" rx="1.5" fill="#b45309" stroke="#18181b" stroke-width="1.7"/>
          <polygon points="${f1(x - 19)},${f1(y - 9)} ${f1(x)},${f1(y - 23)} ${f1(x + 19)},${f1(y - 9)}" fill="#1e3a8a" stroke="#18181b" stroke-width="1.7"/>
          <rect x="${f1(x - 14)}" y="${f1(y - 5)}" width="6" height="5.5" fill="#fef08a" stroke="#18181b" stroke-width="1"/>
          <rect x="${f1(x + 8)}" y="${f1(y - 5)}" width="6" height="5.5" fill="#fef08a" stroke="#18181b" stroke-width="1"/>
          <path d="M${f1(x - 5)},${f1(y + 10)} L${f1(x - 5)},${f1(y + 2)} A5,4.5 0 0,1 ${f1(x + 5)},${f1(y + 2)} L${f1(x + 5)},${f1(y + 10)} Z" fill="#1e293b" stroke="#18181b" stroke-width="1.4"/>
          <circle cx="${f1(x)}" cy="${f1(y - 15)}" r="3.2" fill="#fde047" stroke="#18181b" stroke-width="1.1"/>
          ${visBadge('harbour', x, y, 15, 7)}
        </g>`);
      }

      // Y-sort all Lab City buildings strictly North → South, placing buildings south of player into fgBuildings for authentic walk-behind depth!
      lcList.sort((a, b) => a.r - b.r || a.c - b.c);
      lcList.forEach(b => {
        const behind = !!(b.tall && cur && cur[1] < b.r);
        if (b.tall && cur && cur[1] === b.r - 1 && cur[0] >= b.c - 1 && cur[0] <= b.c + (b.span || 0) + 1) playerBehindTall = true;
        if (behind) fgBuildings += b.svg;
        else bgBuildings += b.svg;
      });

      // Ornate Circular Fountain Square Courtyard & Animated Sculpted Fountain on (27,17) — cleanly separated from Prof. Cake at (28,17)!
      if (!fogOn || isVis(27, 17)) {
        const [fx, fy] = hPos(27, 17);
        cityLife += `<g pointer-events="none">
          <ellipse cx="${f1(fx)}" cy="${f1(fy + 3)}" rx="21" ry="11" fill="#f7efda" stroke="#c4aa79" stroke-width="1.6"/>
          <ellipse cx="${f1(fx)}" cy="${f1(fy + 3)}" rx="17" ry="8.4" fill="none" stroke="#d9c499" stroke-width="1" stroke-dasharray="4 3"/>
          <ellipse cx="${f1(fx)}" cy="${f1(fy + 4.5)}" rx="13" ry="6" fill="#cbd5e1" stroke="#18181b" stroke-width="1.4"/>
          <ellipse cx="${f1(fx)}" cy="${f1(fy + 3.5)}" rx="10.2" ry="4.2" fill="#38bdf8" stroke="#0369a1" stroke-width=".9"/>
          <ellipse class="exp-ripple" cx="${f1(fx)}" cy="${f1(fy + 3.5)}" rx="8" ry="3" fill="none" stroke="#e0f2fe" stroke-width="1.2"/>
          <path class="exp-pulse" d="M${f1(fx - 3.8)},${f1(fy + 1.5)} Q${f1(fx - 6.5)},${f1(fy - 5.5)} ${f1(fx)},${f1(fy - 7.5)} Q${f1(fx + 6.5)},${f1(fy - 5.5)} ${f1(fx + 3.8)},${f1(fy + 1.5)}" fill="none" stroke="#bae6fd" stroke-width="1.8" stroke-linecap="round"/>
          <circle class="exp-mist" cx="${f1(fx)}" cy="${f1(fy - 8.5)}" r="2.3" fill="#ffffff"/>
        </g>`;
      }

      // Your 4 Approved Permanent Lab City Resident NPCs!
      const cityResidents = o.cityResidents || [
        { id: 'lc_cand_litmus',    name: 'Sir Walter Litmus (North Terrace)',          c: 28, r: 15, del: 0.0 },
        { id: 'lc_cand_kilojoule', name: 'Constable Kilojoule (Fountain Square)',      c: 28, r: 18, del: -0.6 },
        { id: 'lc_cand_toast9',    name: 'T.O.A.S.T.-9 · Anxious Toaster (Foundry)',   c: 30, r: 19, del: -1.1 },
        { id: 'lc_cand_meniscus',  name: 'Petty Officer Meniscus (Harbour Walk)',      c: 29, r: 20, del: -1.6 }
      ];
      if (hasStudio && window.BV_STUDIO.resolve) {
        cityResidents.forEach(rn => {
          if (fogOn && !isVis(rn.c, rn.r)) return;
          const arr = window.BV_STUDIO.resolve('npc', rn.id);
          if (!arr || !arr[0] || !arr[0].src) return;
          const [rx, ry] = hPos(rn.c, rn.r);
          markers += `<g style="cursor:pointer" data-citynpc="${rn.id}"><title>Chat with ${escSvg(rn.name)}!</title>
            <ellipse cx="${f1(rx)}" cy="${f1(ry + 12.5)}" rx="10" ry="3.6" fill="#0005"/>
            <image class="exp-bob" href="${arr[0].src}" x="${f1(rx - 15)}" y="${f1(ry - 24)}" width="30" height="38" style="animation-delay:${rn.del}s;image-rendering:pixelated"/>
          </g>`;
        });
      }

      // Crisp Pixel-Art H.M.S. Victoria Sponge moored right beside Lab City Pier (28,21)!
      if ((!fogOn || isVis(28, 21) || isVis(29, 21)) && hasStudio && window.BV_STUDIO.resolve) {
        const bArr = window.BV_STUDIO.resolve('world', 'hms_victoria_sponge');
        if (bArr && bArr[0] && bArr[0].src) {
          const [px, py] = hPos(28, 21);
          const [bx0, by0] = hPos(29, 21);
          const bx = bx0 + 9, by = by0 + 2;
          cityLife += `<g style="cursor:pointer" data-cityboat="1"><title>H.M.S. Victoria Sponge — Waterproof Cake Ferry moored at Lab City Pier (28,21)</title>
            <path pointer-events="none" d="M${f1(px + 5.5)},${f1(py + 1)} Q${f1((px + bx) / 2 - 6)},${f1(py + 10)} ${f1(bx - 19)},${f1(by + 1)}" fill="none" stroke="#78350f" stroke-width="1.8" stroke-linecap="round"/>
            <circle pointer-events="none" cx="${f1(px + 5.5)}" cy="${f1(py + 1)}" r="2.2" fill="#451a03" stroke="#18181b" stroke-width="1"/>
            <image class="exp-float" href="${bArr[0].src}" x="${f1(bx - 27)}" y="${f1(by - 24)}" width="54" height="40.5" style="animation-duration:3.4s;image-rendering:pixelated"/>
          </g>`;
        }
      }
    }
    if (o.focusCoord && Array.isArray(o.focusCoord)) {
      const [fc, fr] = o.focusCoord;
      const [fx, fy] = hPos(fc, fr);
      cityLife += `<g pointer-events="none">
        <circle class="exp-beacon" cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="22" fill="none" stroke="#facc15" stroke-width="4"/>
        <circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="16" fill="none" stroke="#111" stroke-width="3.5"/>
        <circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="16" fill="none" stroke="#fef08a" stroke-width="2" stroke-dasharray="5 3"/>
      </g>`;
    }

    POIS.forEach((p, idx) => {
      if (!layers[p.ly] || (fogOn && !isVis(p.c, p.r))) return;
      if (p.hubTab === 'guilds' || p.hubTab === 'pigeon' || p.firstlab) return; // Drawn in the unified Lab City architectural layer above!
      const [x, y] = hPos(p.c, p.r);
      if (p.cityGate) {
        // Architectural Stone Gatehouse matching the auto-joined Lab City walls!
        const open = !!(st && st.cityGates && st.cityGates[p.cityGate]);
        const gMeta = {
          west:  { flag: '#16a34a', accent: '#4ade80', glyph: '🌿', w: 12 },
          north: { flag: '#475569', accent: '#cbd5e1', glyph: '📋', w: 12 },
          east:  { flag: '#d97706', accent: '#facc15', glyph: '📏', w: 9  }, // 3 cm narrower!
          south: { flag: '#dc2626', accent: '#38bdf8', glyph: '🧪', w: 12 }
        }[p.cityGate] || { flag: '#facc15', accent: '#fde047', glyph: '🚪', w: 12 };
        const aw = gMeta.w, ax = x - aw / 2;
        const bars = open
          ? `<rect x="${ax.toFixed(1)}" y="${(y - 10).toFixed(1)}" width="${aw}" height="3" fill="#334155" stroke="#18181b" stroke-width="1"/>`
          : `<line x1="${(ax + aw * 0.28).toFixed(1)}" y1="${(y - 10).toFixed(1)}" x2="${(ax + aw * 0.28).toFixed(1)}" y2="${(y + 7).toFixed(1)}" stroke="#18181b" stroke-width="1.8"/>
             <line x1="${(ax + aw * 0.5).toFixed(1)}" y1="${(y - 10).toFixed(1)}" x2="${(ax + aw * 0.5).toFixed(1)}" y2="${(y + 7).toFixed(1)}" stroke="#18181b" stroke-width="1.8"/>
             <line x1="${(ax + aw * 0.72).toFixed(1)}" y1="${(y - 10).toFixed(1)}" x2="${(ax + aw * 0.72).toFixed(1)}" y2="${(y + 7).toFixed(1)}" stroke="#18181b" stroke-width="1.8"/>
             <line x1="${ax.toFixed(1)}" y1="${(y - 3).toFixed(1)}" x2="${(ax + aw).toFixed(1)}" y2="${(y - 3).toFixed(1)}" stroke="#18181b" stroke-width="1.6"/>
             <line x1="${ax.toFixed(1)}" y1="${(y + 2).toFixed(1)}" x2="${(ax + aw).toFixed(1)}" y2="${(y + 2).toFixed(1)}" stroke="#18181b" stroke-width="1.6"/>`;
        markers += `<g style="cursor:pointer" data-poi="${idx}"><title>${escSvg(p.name)} (${p.c},${p.r})</title>
          <ellipse cx="${x.toFixed(1)}" cy="${(y + 10).toFixed(1)}" rx="18" ry="5" fill="#0005"/>
          <rect x="${(x - 16).toFixed(1)}" y="${(y - 15).toFixed(1)}" width="32" height="22" rx="2" fill="#78716c" stroke="#18181b" stroke-width="1.9"/>
          <rect x="${(x - 17).toFixed(1)}" y="${(y - 20).toFixed(1)}" width="9" height="27" rx="1.5" fill="#a8a29e" stroke="#18181b" stroke-width="1.8"/>
          <rect x="${(x + 8).toFixed(1)}" y="${(y - 20).toFixed(1)}" width="9" height="27" rx="1.5" fill="#a8a29e" stroke="#18181b" stroke-width="1.8"/>
          <rect x="${(x - 18).toFixed(1)}" y="${(y - 24).toFixed(1)}" width="11" height="5" fill="#d6d3d1" stroke="#18181b" stroke-width="1.5"/>
          <rect x="${(x + 7).toFixed(1)}" y="${(y - 24).toFixed(1)}" width="11" height="5" fill="#d6d3d1" stroke="#18181b" stroke-width="1.5"/>
          <polygon points="${(x - 12.5).toFixed(1)},${(y - 32).toFixed(1)} ${(x - 12.5).toFixed(1)},${(y - 24).toFixed(1)} ${(x - 5).toFixed(1)},${(y - 28).toFixed(1)}" fill="${gMeta.flag}" stroke="#18181b" stroke-width="1.1"/>
          <polygon points="${(x + 12.5).toFixed(1)},${(y - 32).toFixed(1)} ${(x + 12.5).toFixed(1)},${(y - 24).toFixed(1)} ${(x + 20).toFixed(1)},${(y - 28).toFixed(1)}" fill="${gMeta.flag}" stroke="#18181b" stroke-width="1.1"/>
          <path d="M${ax.toFixed(1)},${(y + 7).toFixed(1)} L${ax.toFixed(1)},${(y - 5).toFixed(1)} A${(aw / 2).toFixed(1)},6 0 0,1 ${(ax + aw).toFixed(1)},${(y - 5).toFixed(1)} L${(ax + aw).toFixed(1)},${(y + 7).toFixed(1)} Z" fill="${open ? '#fef08a' : '#292524'}" stroke="#18181b" stroke-width="1.7"/>
          ${bars}
          <rect x="${(x - 8).toFixed(1)}" y="${(y - 16).toFixed(1)}" width="16" height="4.5" fill="${gMeta.accent}" stroke="#18181b" stroke-width="1.1"/>
          <circle cx="${(x + 16).toFixed(1)}" cy="${(y - 15).toFixed(1)}" r="7.5" fill="${open ? '#16a34a' : '#dc2626'}" stroke="#111" stroke-width="1.4"/>
          <text x="${(x + 16).toFixed(1)}" y="${(y - 11.5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="900" fill="#fff">${open ? '✓' : '!'}</text>
        </g>`;
        if (showNames) labels += `<text class="cmap-pname" x="${x.toFixed(1)}" y="${(y + 25).toFixed(1)}" text-anchor="middle">${escSvg(p.name)}</text>`;
        return;
      }
      const sp = hasStudio && window.BV_STUDIO.poiSprite ? window.BV_STUDIO.poiSprite(p) : null;
      const animCls = (p.boss || p.den) ? 'exp-idle' : p.cove ? 'exp-bob' : p.odd === 'mendel' ? 'exp-float' : '';
      const animDel = animCls ? `animation-delay:-${(hash(p.c, p.r, 6) * 2.2).toFixed(2)}s;` : '';
      if (sp && sp.src) {
        const cgBadge = p.cityGate ? (() => {
          const open = !!(st && st.cityGates && st.cityGates[p.cityGate]);
          return `<circle cx="${(x + 12).toFixed(1)}" cy="${(y - 12).toFixed(1)}" r="7.5" fill="${open ? '#16a34a' : '#dc2626'}" stroke="#111" stroke-width="1.3"/><text x="${(x + 12).toFixed(1)}" y="${(y - 8.5).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="900" fill="#fff">${open ? '✓' : '!'}</text>`;
        })() : '';
        // Monumental Compost Guildhall (17,17 · Approved Giant Glowing Toadstool Conservatory) & Pink-Floyd Newtonians' Prism Observatory (53,24)!
        if (p.guildhall === 'gh_bio' && hasStudio && window.BV_STUDIO.resolve) {
          const cKey = o.compostStyle || 'gh_bio_shroom';
          const cArr = window.BV_STUDIO.resolve('world', cKey);
          if (cArr && cArr[0] && cArr[0].src) {
            const w = 78, h = 56.7;
            markers += `<g style="cursor:pointer" data-poi="${idx}"><title>${escSvg(p.name)} (${p.c},${p.r})</title><ellipse cx="${x.toFixed(1)}" cy="${(y + 16).toFixed(1)}" rx="34" ry="8" fill="#0005"/><image href="${cArr[0].src}" x="${(x - w / 2).toFixed(1)}" y="${(y - h + 21).toFixed(1)}" width="${w}" height="${h.toFixed(1)}" style="image-rendering:pixelated"/></g>`;
            if (showNames) labels += `<text class="cmap-pname" x="${x.toFixed(1)}" y="${(y + 27).toFixed(1)}" text-anchor="middle">${escSvg(p.name)}</text>`;
            return;
          }
        }
        if (p.guildhall === 'gh_phys_rainbow' && hasStudio && window.BV_STUDIO.resolve) {
          const nKey = o.newtonStyle || 'gh_phys_cathedral';
          const nArr = window.BV_STUDIO.resolve('world', nKey);
          if (nArr && nArr[0] && nArr[0].src) {
            const isWide = nKey === 'gh_phys_cathedral';
            const isFloat = nKey === 'gh_phys_floating';
            const w = isWide ? 82 : 66, h = isWide ? 59.6 : 58.6;
            const gid = 'np_' + nKey + '_' + (idx);
            const bands = [
              ['#ef4444', -14, -22], ['#f97316', -11, -15], ['#facc15', -8, -8],
              ['#22c55e', -5, -1], ['#38bdf8', -2, 6], ['#6366f1', 1, 13], ['#a855f7', 4, 20]
            ];
            const bx0 = x + 6, by0 = y - 16, bx1 = x + 108;
            const beamDefs = `<defs>
              <linearGradient id="${gid}_w" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ffffff" stop-opacity="0"/><stop offset="40%" stop-color="#ffffff" stop-opacity=".9"/><stop offset="100%" stop-color="#ffffff" stop-opacity="1"/></linearGradient>
              ${bands.map(([col], bi) => `<linearGradient id="${gid}_r${bi}" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${col}" stop-opacity=".92"/><stop offset="52%" stop-color="${col}" stop-opacity=".55"/><stop offset="100%" stop-color="${col}" stop-opacity="0"/></linearGradient>`).join('')}
            </defs>`;
            const whiteIn = isWide
              ? `<polygon pointer-events="none" points="${(x - 66).toFixed(1)},${(y - 46).toFixed(1)} ${(x - 62).toFixed(1)},${(y - 50).toFixed(1)} ${(x - 6).toFixed(1)},${(y - 14).toFixed(1)} ${(x - 10).toFixed(1)},${(y - 10).toFixed(1)}" fill="url(#${gid}_w)"/>`
              : `<polygon pointer-events="none" points="${(x - 78).toFixed(1)},${(y - 4).toFixed(1)} ${(x - 78).toFixed(1)},${(y - 9).toFixed(1)} ${(x - 8).toFixed(1)},${(y - 18).toFixed(1)} ${(x - 8).toFixed(1)},${(y - 13).toFixed(1)}" fill="url(#${gid}_w)"/>`;
            const rainbowOut = bands.map(([, yA, yB], bi) =>
              `<polygon pointer-events="none" points="${bx0.toFixed(1)},${(by0 + yA * 0.45).toFixed(1)} ${bx1.toFixed(1)},${(by0 + yB - 3).toFixed(1)} ${bx1.toFixed(1)},${(by0 + yB + 4.5).toFixed(1)} ${bx0.toFixed(1)},${(by0 + yA * 0.45 + 3.2).toFixed(1)}" fill="url(#${gid}_r${bi})"/>`
            ).join('');
            markers += `<g style="cursor:pointer" data-poi="${idx}"><title>${escSvg(p.name)} (${p.c},${p.r})</title>${beamDefs}${whiteIn}${rainbowOut}<ellipse cx="${x.toFixed(1)}" cy="${(y + 15).toFixed(1)}" rx="${isWide ? 34 : 26}" ry="7" fill="#0005"/><image ${isFloat ? 'class="exp-float"' : ''} href="${nArr[0].src}" x="${(x - w / 2).toFixed(1)}" y="${(y - h + 19).toFixed(1)}" width="${w}" height="${h.toFixed(1)}" style="image-rendering:pixelated"/></g>`;
            if (showNames) labels += `<text class="cmap-pname" x="${x.toFixed(1)}" y="${(y + 27).toFixed(1)}" text-anchor="middle">${escSvg(p.name)}</text>`;
            return;
          }
        }
        const cakeDone = !!(st && (st.questsDone || []).includes('cake_partner'));
        const spriteUrl = (p.cakeLabCity && cakeDone && typeof ADV !== 'undefined' && ADV.icon) ? ADV.icon('prof') : sp.src;
        markers += `<g style="cursor:pointer" data-poi="${idx}"><title>${escSvg(p.name)} (${p.c},${p.r})</title><ellipse cx="${x.toFixed(1)}" cy="${(y + sp.sz * 0.34).toFixed(1)}" rx="${(sp.sz * 0.34).toFixed(1)}" ry="4.5" fill="#0005"/><image ${animCls ? `class="${animCls}"` : ''} href="${spriteUrl}" x="${(x - sp.sz / 2).toFixed(1)}" y="${(y - sp.sz / 2 - 4).toFixed(1)}" width="${sp.sz}" height="${sp.sz}" style="${animDel}image-rendering:pixelated"/>${cgBadge}</g>`;
        // Show dynamic colour-changing Baron Von Beaker standing proudly outside Periodic League Hall (41,24)!
        if (p.guildhall === 'gh_chem_new' && hasStudio && window.BV_STUDIO.baronSprite) {
          const bSrc = window.BV_STUDIO.baronSprite(st, wxId);
          const bSt = window.BV_STUDIO.baronState ? window.BV_STUDIO.baronState(st, wxId) : null;
          markers += `<g style="cursor:pointer" data-poi="${idx}"><title>Baron Von Beaker — ${escSvg(bSt ? bSt.name : 'Periodic League Leader')}</title><ellipse cx="${(x + 17).toFixed(1)}" cy="${(y + 15).toFixed(1)}" rx="10" ry="3.5" fill="#0006"/><image class="exp-bob" href="${bSrc}" x="${(x + 2).toFixed(1)}" y="${(y - 23).toFixed(1)}" width="30" height="38" style="image-rendering:pixelated"/></g>`;
        }
      } else {
        const bg = p.den ? '#0284c7' : p.ly === 'boss' ? '#991b1b' : p.ly === 'event' ? '#facc15' : p.ly === 'gate' ? '#7c3aed' : '#111827';
        markers += `<g style="cursor:pointer" data-poi="${idx}"><title>${escSvg(p.name)} (${p.c},${p.r})</title><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${p.ly === 'event' || p.den ? 12 : 14}" fill="${bg}" stroke="#fff" stroke-width="1.8"/><text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}" text-anchor="middle" font-size="${p.ly === 'event' || p.den ? 12 : 15}">${p.ic}</text></g>`;
      }
      if (showNames) labels += `<text class="cmap-pname" x="${x.toFixed(1)}" y="${(y + 25).toFixed(1)}" text-anchor="middle">${escSvg(p.name.replace(/^(BOSS|Solo Den|Oddity|Dungeon v2|Pathway Dungeon|Micro-Shop|Treasure Cove):\s*/i, ''))}</text>`;
    });

    if (layers.roam) {
      const roamList = (o.roamers && o.roamers.length) ? o.roamers : [kevin, exam, roamingPos('pipette', o.date)].filter(Boolean);
      roamList.forEach((rm, idx) => {
        if (o.showRoamRoutes && rm.npc && rm.npc.route) {
          const rpts = rm.npc.route.map(([c, r]) => hPos(c, r).map(v => v.toFixed(1)).join(',')).join(' ');
          roads += `<polyline pointer-events="none" points="${rpts}" fill="none" stroke="#0284c7" stroke-width="2.4" stroke-dasharray="4 5" opacity=".75"/>`;
        }
        if (fogOn && !isVis(rm.c, rm.r)) return;
        const [x, y] = hPos(rm.c, rm.r);
        const rsrc = hasStudio && window.BV_STUDIO.roamerSprite ? window.BV_STUDIO.roamerSprite(rm.npc.id) : '';
        markers += rsrc
          ? `<g style="cursor:pointer" data-roam="${idx}"><title>${escSvg(rm.npc.name)} — ${escSvg(rm.npc.role)}</title><ellipse cx="${x.toFixed(1)}" cy="${(y + 15).toFixed(1)}" rx="12" ry="4" fill="#0006"/><image class="exp-bob" href="${rsrc}" x="${(x - 18).toFixed(1)}" y="${(y - 26).toFixed(1)}" width="36" height="44" style="animation-delay:-${(idx * 0.7).toFixed(1)}s;image-rendering:pixelated"/></g>`
          : `<g style="cursor:pointer" data-roam="${idx}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="14" fill="#0ea5e9" stroke="#fef08a" stroke-width="2"/><text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}" text-anchor="middle" font-size="14">👣</text></g>`;
        if (showNames) labels += `<text class="cmap-pname" x="${x.toFixed(1)}" y="${(y - 26).toFixed(1)}" text-anchor="middle">${escSvg(rm.npc.name)}</text>`;
      });
    }

    // Live Player Pixel Avatar + Active Steed Mount + Active Familiar Companion (Y-sorted behind tall Lab City roofs!)
    let playerLayer = '', playerGhost = '';
    if (cur) {
      const [px, py] = hPos(cur[0], cur[1]);
      const stObj = o.state || {};
      let figUrl = o.figUrl || '';
      if (!figUrl) { try { if (typeof PIXEL !== 'undefined' && typeof ADV !== 'undefined') figUrl = PIXEL.figure(ADV.eq(), ADV.look()); } catch (e) {} }
      const pOpts = { figUrl, eq: o.eq, look: o.look, rideStyle: o.rideStyle || 'hybrid', steedId: stObj.activeSteed || null, familiarId: stObj.activeFamiliar || null };
      playerLayer = renderPlayerToken(px, py, pOpts);
      if (playerBehindTall && figUrl) {
        playerGhost = `<g pointer-events="none" opacity=".36">${renderPlayerToken(px, py, Object.assign({}, pOpts, { ghost: true }))}</g>`;
      }
    }

    // Subtle italic cartographic water-body titles (matching live Cakeland's .rgn.wtr style!)
    WATER_LABELS.forEach(w => {
      if (fogOn && !isVis(Math.round(w.c), Math.round(w.r))) return;
      const [x, y] = hPos(w.c, w.r);
      labels += `<text pointer-events="none" style="font:italic 900 ${w.sz}px 'Barlow Condensed','Arial Narrow',Arial,sans-serif;letter-spacing:2.6px;fill:#e0f2fe;stroke:#0c4a6e;stroke-opacity:.58;stroke-width:2.6px;paint-order:stroke;opacity:.86" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle">${escSvg(w.name)}</text>`;
    });

    // Subtle italic cartographic sub-place names (60 named continent locales, visible through cleared fog!)
    SUB_PLACES.forEach(sp => {
      if (fogOn && !isVis(sp.c, sp.r)) return;
      const [x, y] = hPos(sp.c, sp.r);
      labels += `<text pointer-events="none" style="font:italic 800 8.5px 'Barlow Condensed','Arial Narrow',Arial,sans-serif;letter-spacing:1.1px;fill:#fefce8;stroke:#18181b;stroke-opacity:.68;stroke-width:2px;paint-order:stroke;opacity:.76" x="${x.toFixed(1)}" y="${(y + 13).toFixed(1)}" text-anchor="middle">${escSvg(sp.name.toUpperCase())}</text>`;
    });

    // Classic Breadventure Land cartographic region typography in verified negative space!
    const secondLab = (typeof BL_END !== 'undefined' && BL_END.isSecondLab) ? BL_END.isSecondLab(st) : false;
    ZONES.forEach(z => {
      const lc = z.lc != null ? z.lc : z.c, lr = z.lr != null ? z.lr : z.r;
      if (fogOn && !isVis(z.c, z.r) && !isVis(Math.round(lc), Math.round(lr))) return;
      const [x, y] = hPos(lc, lr);
      const isSL = z.id === 'labcity' && secondLab;
      const disp = isSL ? '✦ THE SECOND LAB ✦' : (z.mapLabel || z.name.split(' (')[0]).toUpperCase();
      labels += `<text data-zone="${z.id}" style="cursor:pointer;font:900 ${isSL ? 15 : 13.5}px 'Barlow Condensed','Arial Narrow',Arial,sans-serif;letter-spacing:2px;fill:${isSL ? '#fde047' : '#ffffff'};stroke:#1f2937;stroke-opacity:.86;stroke-width:3.6px;paint-order:stroke;opacity:.96" x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}" text-anchor="middle">${escSvg(disp)}</text>`;
    });

    return (defs ? `<defs>${defs}</defs>` : '') + sea + water + rims + land + ridges + coast + roads + bridges + decor + liveThings + scaleOverlay + reachLayer + cityLife + markers + bgBuildings + playerLayer + fgBuildings + playerGhost + atmo + labels;
  }

  /* ==================== INTERACTIVE 60×38 VIEWPORT RENDERER ==================== */
  function mount(containerEl, opts = {}) {
    const wx = dailyWeather(opts.date);
    const board = weeklyBounties(opts.date);
    const kevin = roamingPos('kevin', opts.date);
    const exam = roamingPos('examiner', opts.date);
    const pipette = roamingPos('pipette', opts.date);
    const roamersList = [kevin, exam, pipette].filter(Boolean);
    const layers = { place: true, boss: true, gate: true, event: true, roam: true, uw: false };
    const isDev = (typeof location !== 'undefined' && /^staging--|^deploy-preview-|^localhost$|^127\.0\.0\.1$/.test(location.hostname));
    let zoom = isDev ? 'fit' : '1.4', fogOn = !isDev;

    containerEl.innerHTML = `
      <div style="background:#14131d;color:#fff;border:2px solid #111;font-family:Barlow,Arial,sans-serif;max-width:100%;overflow:hidden;box-sizing:border-box">
        <div style="padding:7px 10px;background:#1d1b29;border-bottom:1.5px solid #312e44;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between">
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
            <b style="font:900 18px/1 'Barlow Condensed',sans-serif;text-transform:uppercase;color:#facc15">Chapters 3–11 Continent (60×38)</b>
            <span id="expHudStats" style="font-size:12.5px;color:#fef08a;font-weight:700"></span>
            <span id="expHoverLoc" style="font-size:11.5px;color:#93c5fd;font-weight:700"></span>
            <span style="font-size:12px;color:#cbd5e1">${wx.icon} <b>${wx.name}</b></span>
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center">
            <button type="button" class="btn" id="expFlaskBtn" hidden style="padding:4px 8px;font-size:12px;background:#bae6fd;color:#0c4a6e">🧪 Drink Flask (+2 Moves)</button>
            <button type="button" class="btn" id="expChatterBtn" style="padding:4px 8px;font-size:12px;background:#fce7f3;color:#831843">💬 Street Gossip</button>
            <button type="button" class="btn" id="expQuestsBtn" style="padding:4px 8px;font-size:12px;background:#fef08a;color:#713f12">🧭 Quests</button>
            <button type="button" class="btn" id="expHubBtn" style="padding:4px 8px;font-size:12px;background:#dcfce7;color:#14532d">🏛 Hub</button>
            <button type="button" class="btn" id="expChainsBtn" style="padding:4px 8px;font-size:12px;background:#ede9fe;color:#4c1d95">⛓️ Chains</button>
            <button type="button" class="btn" id="expLabBtn" style="padding:4px 8px;font-size:12px;background:#fee2e2;color:#7f1d1d">🕳️ First Lab</button>
            <button type="button" class="btn" id="expNoticeBtn" style="padding:4px 8px;font-size:12px;background:#fde047;color:#111">📋 Bounties</button>
            ${isDev ? `<button type="button" class="btn" id="expFogBtn" style="padding:4px 8px;font-size:12px;background:${fogOn ? '#334155' : '#16a34a'};color:#fff">${fogOn ? '🌫️ Fog: ON' : '👁️ Fog: OFF'}</button>` : ''}
            ${isDev ? '<button type="button" class="btn" id="expDevBtn" style="padding:4px 8px;font-size:12px;background:#fef9c3;color:#111;border-style:dashed">🛠 +5 Moves/+100c</button>' : ''}
            ${opts.onBack ? '<button type="button" class="btn" id="expBackBtn" style="padding:4px 8px;font-size:12px">← Cakeland</button>' : ''}
          </div>
        </div>
        <div id="expHubPanel" hidden></div>
        <div style="padding:5px 10px;background:#232132;border-bottom:1.5px solid #312e44;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between">
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            <div id="expZoomBar" style="display:flex;gap:3px;align-items:center">
              <span style="font-size:11px;color:#a1a1aa;text-transform:uppercase;font-weight:700">Zoom:</span>
              <button type="button" data-z="fit" style="padding:3px 7px;font:700 11.5px Barlow;border:1.5px solid #111;background:${zoom === 'fit' ? '#facc15' : '#181820'};color:${zoom === 'fit' ? '#111' : '#fff'};cursor:pointer">Fit</button>
              <button type="button" data-z="1.4" style="padding:3px 7px;font:700 11.5px Barlow;border:1.5px solid #111;background:${zoom === '1.4' ? '#facc15' : '#181820'};color:${zoom === '1.4' ? '#111' : '#fff'};cursor:pointer">1.4×</button>
              <button type="button" data-z="2.2" style="padding:3px 7px;font:700 11.5px Barlow;border:1.5px solid #555;background:#181820;color:#fff;cursor:pointer">2.2×</button>
            </div>
            <select id="expZoneSelect" aria-label="Jump to zone" style="padding:3px 7px;font:700 12px Barlow;border:1.5px solid #52525b;background:#181820;color:#facc15;border-radius:3px;cursor:pointer">
              <option value="">📍 Jump to zone…</option>
              ${ZONES.map(z => `<option value="${z.id}">${z.name.split(' (')[0]} (Ring ${z.ring})</option>`).join('')}
            </select>
          </div>
          <div id="expLayerBar" style="display:flex;gap:4px;flex-wrap:wrap;align-items:center">
            <button type="button" data-ly="place" style="padding:3px 7px;font:700 11.5px Barlow;border:1.5px solid #111;background:#facc15;color:#111;cursor:pointer">🏛 Places</button>
            <button type="button" data-ly="boss" style="padding:3px 7px;font:700 11.5px Barlow;border:1.5px solid #111;background:#facc15;color:#111;cursor:pointer">⚔ Bosses</button>
            <button type="button" data-ly="gate" style="padding:3px 7px;font:700 11.5px Barlow;border:1.5px solid #111;background:#facc15;color:#111;cursor:pointer">🚧 Gates</button>
            <button type="button" data-ly="uw" style="padding:3px 7px;font:700 11.5px Barlow;border:1.5px solid #555;background:#181820;color:#fff;cursor:pointer">🚇 Tunnels</button>
            <button type="button" data-ly="event" style="padding:3px 7px;font:700 11.5px Barlow;border:1.5px solid #111;background:#facc15;color:#111;cursor:pointer">❓ Events</button>
            <button type="button" data-ly="roam" style="padding:3px 7px;font:700 11.5px Barlow;border:1.5px solid #111;background:#facc15;color:#111;cursor:pointer">👣 Roamers</button>
          </div>
        </div>
        <div id="expVp" style="width:100%;height:min(620px,74vh);overflow:auto;background:#3b8ec2;cursor:grab;user-select:none">
          <svg id="expSvg" viewBox="0 0 ${VB_W} ${VB_H}" width="${VB_W}" height="${VB_H}" style="display:block;background:#3b8ec2"></svg>
        </div>
        <div id="expInfo" style="padding:8px 12px;background:#fffdf5;color:#111;border-top:2px solid #111;font-size:13.5px">
          <b>Walk hex-by-hex!</b> Your real 20×13 Cakeland Island sits inside the Great Inland Lake — cross <b>The Broken Bridge</b> (west) or <b>The Ancient Gate</b> (east) to explore the 60×38 continent!
        </div>
      </div>
    `;

    const vp = containerEl.querySelector('#expVp');
    const svg = containerEl.querySelector('#expSvg');
    const info = containerEl.querySelector('#expInfo');
    const hudStats = containerEl.querySelector('#expHudStats');
    const hoverLoc = containerEl.querySelector('#expHoverLoc');
    svg.addEventListener('mousemove', e => {
      if (!hoverLoc) return;
      const hx = e.target && e.target.closest ? e.target.closest('[data-hex]') : null;
      if (!hx) return;
      const [hc, hr] = hx.dataset.hex.split(',').map(Number);
      const stH = (typeof BL_SYS !== 'undefined') ? BL_SYS.load() : null;
      const sightH = (stH && stH.charms && stH.charms.includes('ruler')) ? 3 : 2;
      const inCake = hc >= HEART_C0 && hc < HEART_C0 + 20 && hr >= HEART_R0 && hr < HEART_R0 + 13;
      const visH = !fogOn || inCake || (stH && (stH.visited || ['20,28']).some(k => hexDist(unkey(k), [hc, hr]) <= sightH));
      const sp = visH ? subPlaceAt(hc, hr) : '';
      hoverLoc.textContent = visH ? (sp ? `· ${sp} (${hc},${hr})` : `· (${hc},${hr})`) : `· Unexplored (${hc},${hr})`;
    });

    function isWalkableBiome(b, st) {
      if (['sea', 'lake', 'mtn', 'river', 'wall'].includes(b)) return false;
      if (b === 'cliff') return !!(st && st.steeds && (st.steeds.includes('pogo') || st.steeds.includes('maglev')));
      return true;
    }

    function stepTo(c, r) {
      if (typeof BL_SYS === 'undefined') return;
      if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
        info.innerHTML = `<b>🔒 View-only mode:</b> Open in another window or offline — reconnect so moves &amp; progress never get lost.`;
        return;
      }
      const st = BL_SYS.load(), cur = unkey(st.at), b = biomeAt(c, r);
      const d = hexDist(cur, [c, r]);
      // Archimedes's Duck & Maglev Sledge cross 1 water tile (sea/lake/river), NEVER over impassable mountains!
      const canHop = d === 2 && ((st.steeds || []).includes('hopper') || (st.steeds || []).includes('maglev')) && isWalkableBiome(b, st) && hasWaterBetween(cur, [c, r]);
      if (d !== 1 && !canHop) return;
      if (!isWalkableBiome(b, st)) {
        info.innerHTML = b === 'cliff'
          ? `<b>🦘 Steep Cliff (${c},${r}):</b> Blocked without the <b>Sentient Pogo Stick</b> or <b>Maglev Sledge</b>!`
          : b === 'wall'
            ? `<b>🧱 Lab City Stone Wall (${c},${r}):</b> Impassable city battlements! Enter or leave Lab City through one of its <b>4 Bureaucratic Gates</b> (West, North, East, or South).`
            : `<b>⛔ Completely Blocked (${b === 'mtn' ? 'Impassable Mountain' : b}):</b> Cannot walk or hop onto this hex — follow a road, bridge, or mountain pass.`;
        return;
      }
      // Lab City 4 Bureaucratic Gates (Pokémon Saffron-City style): stepping onto a closed gate OR crossing Lab City's border opens its plot quest checklist (0 moves wasted!)
      const cgPoi = POIS.find(p => p.c === c && p.r === r && p.cityGate);
      const curB = biomeAt(cur[0], cur[1]);
      let reqCityGate = cgPoi ? cgPoi.cityGate : null;
      if (!reqCityGate && ((curB === 'labcity' && b !== 'labcity') || (curB !== 'labcity' && b === 'labcity'))) {
        const otherB = curB === 'labcity' ? b : curB;
        if (otherB === 'fungal' || (otherB === 'bridge' && c <= 26)) reqCityGate = 'west';
        else if (otherB === 'shallows' || (otherB === 'bridge' && c > 26 && r >= 18)) reqCityGate = 'south';
        else if (otherB === 'clock' || (otherB === 'bridge' && c > 26 && r < 18)) reqCityGate = 'east';
        else if (['valley', 'static', 'sublimation', 'crammer'].includes(otherB)) reqCityGate = 'north';
      }
      if (reqCityGate && !(st.cityGates && st.cityGates[reqCityGate]) && typeof BL_END !== 'undefined' && BL_END.openCityGate) {
        info.innerHTML = `<b>🚧 Lab City ${reqCityGate.toUpperCase()} Gate Sealed:</b> Complete this gate's plot quest to open it permanently (0 moves spent)!`;
        BL_END.openCityGate(reqCityGate, hubPanel, draw, focusHex);
        return;
      }
      // Progression-Order Guards: prevent walking around Lab City's walls into Clockfields (East) or Equilibrium Valley (North) before their respective City Gates open!
      if (curB === 'shallows' && b === 'clock' && !(st.cityGates && st.cityGates.east)) {
        info.innerHTML = `<b>⛰️ Clockfields Escarpment Blocked:</b> A steep bronze retaining wall rises above Copper Sulphate Shallows! Unlock <b>Lab City South Gate (33,20)</b> → enter Lab City → open <b>East Gate (34,17)</b> first!`;
        if (typeof BL_END !== 'undefined' && BL_END.openCityGate) BL_END.openCityGate('east', hubPanel, draw, focusHex);
        return;
      }
      const northZones = ['valley', 'sublimation', 'static', 'orchard'];
      const goingValleyBridge = b === 'bridge' && c === 21 && r === 13;
      if (!northZones.includes(curB) && curB !== 'crammer' && !(cur[0] === 21 && cur[1] === 13) && (northZones.includes(b) || goingValleyBridge) && !(st.cityGates && st.cityGates.north)) {
        info.innerHTML = `<b>🌉 Northern Highlands Sealed (Circular 42-Z):</b> Unlock <b>Lab City North Gate (27,12)</b> via Prefect Vance's Pass or notarised Form 42-B to open Equilibrium Valley, Upside-Down Orchard &amp; the Northern Highlands!`;
        if (typeof BL_END !== 'undefined' && BL_END.openCityGate) BL_END.openCityGate('north', hubPanel, draw, focusHex);
        return;
      }
      // Enforce BOTH exact-hex AND zone-boundary Pacing Gates (impossible to walk around!)
      let softWarn = '';
      let applySoftMist = false;
      const gate = zoneGateFor(c, r);
      if (gate) {
        const gSt = BL_SYS.checkGate(gate.id, st);
        if (!gSt.open) {
          if (gate.type === 'hard') {
            info.innerHTML = `<b>🔒 BLOCKED by ${gate.name}:</b> ${gSt.why}`;
            return;
          }
          softWarn = ' · ⚠️ Fizzing Alkali Mist (−2 HP! Get Periodic Rank 2 to immunise!)';
          applySoftMist = true;
        }
      }
      const isBogSlow = b === 'bog' && !(st.steeds || []).includes('bin') && !(st.steeds || []).includes('maglev');
      const adminFree = (typeof ADV !== 'undefined' && ADV.adminFreeMoves && ADV.adminFreeMoves());
      const freeChair = ((st.activeSteed === 'chair' || st.activeSteed === 'pennyfarthing') && (b === 'bridge' || b === 'gate_path')) || (st.activeClass === 'spring' && (b === 'cliff' || b === 'bridge'));
      const costMoves = (adminFree || freeChair) ? 0 : isBogSlow ? 2 : 1;
      if (costMoves > 0 && BL_SYS.getMoves() < costMoves) {
        info.innerHTML = isBogSlow
          ? `<b>Sticky Bog!</b> Needs 2 moves to trudge through (or buy <b>Wheelie Bin with Ambitions</b> to glide across for 1 move!).`
          : `<b>Out of moves for today!</b> Come back tomorrow (or do a revision mission / equip a Steed) for more moves!`;
        return;
      }
      if (costMoves > 0 && !(BL_SYS.spendMoves ? BL_SYS.spendMoves(costMoves) : BL_SYS.spendMove())) return;
      if (applySoftMist && typeof ADV !== 'undefined' && ADV.S && typeof ADV.S.health === 'number') {
        ADV.S.health = Math.max(1, ADV.S.health - 2);
        try { if (ADV.save) ADV.save(); } catch (e) {}
        try { if (typeof BL !== 'undefined' && BL.uid && BL.saveMine) Promise.resolve(BL.saveMine({ health: ADV.S.health }, { healthDelta: -2, healthFloor: 1 })).then(() => { if (window.BL_SYNC_SAVED) window.BL_SYNC_SAVED(); }).catch(e => { try { if (window.BL_SAVE_FAILED) window.BL_SAVE_FAILED('Saving to Breadventure Land', e); } catch (x) {} }); } catch (e) {}
      }
      // Reload fresh state AFTER spendMove() so we never overwrite the decremented moves count!
      const nextSt = BL_SYS.load();
      const nextKey = c + ',' + r;
      nextSt.at = nextKey;
      if (!nextSt.visited.includes(nextKey)) nextSt.visited.push(nextKey);
      let newNoteNum = 0;
      if (typeof BL_END !== 'undefined' && Array.isArray(BL_END.NOTE_BIOMES)) {
        const nbIdx = BL_END.NOTE_BIOMES.indexOf(b);
        if (nbIdx >= 0) {
          nextSt.notesFound = nextSt.notesFound || [];
          if (!nextSt.notesFound.includes(nbIdx + 1)) { nextSt.notesFound.push(nbIdx + 1); newNoteNum = nbIdx + 1; }
        }
      }
      BL_SYS.save(nextSt);
      const freeLbl = st.activeSteed === 'pennyfarthing' ? ' · 🚲 Penny-Farthing free coast!' : st.activeSteed === 'chair' ? ' · 🪑 Swivel Chair free spin!' : ' · 🦘 Spring Flinger free leap!';
      const stepNote = adminFree ? ' · 🧙 Admin free moves' : freeChair ? freeLbl : isBogSlow ? ' · 🫧 Bog slow (−2 moves; Wheelie Bin ignores!)' : '';
      const subName = subPlaceAt(c, r);
      const locTxt = subName ? `${subName} (${b.toUpperCase()})` : b.toUpperCase();
      const hopLbl = st.activeSteed === 'maglev' || (!(st.steeds || []).includes('hopper') && (st.steeds || []).includes('maglev')) ? '🛸 Glided' : '🦆 Paddled';
      info.innerHTML = `<b>${canHop ? hopLbl : 'Stepped'} to (${c},${r})</b> · <b>${locTxt}</b> · Moves left: <b>${adminFree ? '∞' : BL_SYS.getMoves()}</b>${stepNote}${softWarn}`;
      draw();
      const hit = POIS.find(p => p.c === c && p.r === r);
      if (hit) triggerPoi(hit);
      else if (newNoteNum && typeof BL_END !== 'undefined' && BL_END.openNotePopup) BL_END.openNotePopup(newNoteNum, true);
    }

    function expPopup(cfg) {
      if (typeof ADV !== 'undefined' && ADV.storyPopup) ADV.storyPopup(cfg);
    }

    function triggerPoi(p) {
      info.innerHTML = `<b>${p.ic} ${p.name}</b> — ${p.desc} <span style="color:#6b7280">(${p.c},${p.r})</span>`;
      if (p.cakeLabCity && typeof BL_END !== 'undefined' && BL_END.openCakeConfrontation) {
        BL_END.openCakeConfrontation(draw);
        return;
      }
      if (p.vance && typeof BL_END !== 'undefined' && BL_END.openVanceAmbush) {
        BL_END.openVanceAmbush(hubPanel, draw);
        return;
      }
      if (p.proctorMargin && typeof BL_END !== 'undefined' && BL_END.openProctorMargin) {
        BL_END.openProctorMargin(hubPanel, draw);
        return;
      }
      if (p.invigilatorNpc && typeof BL_END !== 'undefined' && BL_END.openInvigilatorNpc) {
        BL_END.openInvigilatorNpc(hubPanel, draw);
        return;
      }
      if (p.cityGate && typeof BL_END !== 'undefined' && BL_END.openCityGate) {
        BL_END.openCityGate(p.cityGate, hubPanel, draw, focusHex);
        return;
      }
      if (p.gogglesQuest && typeof BL_END !== 'undefined' && BL_END.openGogglesWalkout) {
        BL_END.openGogglesWalkout(hubPanel, draw);
        return;
      }
      if (p.cove && typeof BL_SYS !== 'undefined') {
        const res = BL_SYS.award({ coins: 60, sci: p.sci || 'phys', rep: 15, onceKey: 'cove:' + p.cove });
        const msg = res.ok
          ? `<b>📦 ${p.name} Looted!</b> +${res.coins || 60} coins &amp; +${res.rep || 15} Guild Rep${res.rankedUp || ''}!`
          : `<b>📦 ${p.name}:</b> Already looted today — come back tomorrow for a fresh tide!`;
        info.innerHTML = msg;
        const sp = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.poiSprite) ? window.BV_STUDIO.poiSprite(p) : null;
        expPopup({ kicker: 'Offshore Treasure Cove', title: p.name, theme: 'clue', pics: sp && sp.src ? [{ src: sp.src, w: 80, alt: p.name }] : [], badge: res.ok ? `🪙 +${res.coins || 60} COINS · +${res.rep || 15} REP` : '⏳ ALREADY LOOTED TODAY', body: `<p>${msg}</p><p>${p.desc}</p>`, btn: 'Back to the continent →' });
        draw();
        return;
      }
      if (p.spring && typeof BL_SYS !== 'undefined') {
        const res = BL_SYS.award({ coins: 0, onceKey: 'valley_spring' });
        let msg = '', badge = '🌿 ALREADY REFRESHED TODAY';
        if (res.ok) {
          const rollA = Math.random() < 0.5;
          if (rollA) {
            BL_SYS.addMoves(4);
            if (!(typeof window !== 'undefined' && window.BL_PREVIEW_SANDBOX) && typeof ADV !== 'undefined' && ADV.S && ADV.stats) {
              const stStats = ADV.stats();
              if (typeof ADV.S.health === 'number' && stStats.hp) ADV.S.health = stStats.hp;
              if (typeof ADV.S.mana === 'number' && stStats.mana) ADV.S.mana = stStats.mana;
              try { if (ADV.save) ADV.save(); } catch (e) {}
              try { if (typeof BL !== 'undefined' && BL.uid && BL.saveMine) Promise.resolve(BL.saveMine({ health: ADV.S.health, mana: ADV.S.mana }, { healthDelta: 0, healthSet: ADV.S.health, healthCap: stStats.hp })).then(() => { if (window.BL_SYNC_SAVED) window.BL_SYNC_SAVED(); }).catch(e => { try { if (window.BL_SAVE_FAILED) window.BL_SAVE_FAILED('Saving to Breadventure Land', e); } catch (x) {} }); } catch (e) {}
            }
            const totalMv = 4 + (res.herbMove ? 1 : 0);
            badge = `✨ OASIS REST: FULL HP · FULL MANA · +${totalMv} MOVES!`;
            msg = `The spring surges with golden balance — <b>Equilibrium Oasis Rest!</b> Full Health, Full Mana, and <b>+${totalMv} Bonus Moves</b> restored right now!`;
          } else {
            const curS = BL_SYS.load();
            curS.eqFlask = 1;
            BL_SYS.save(curS);
            badge = '🧪 HOMEOSTASAS FLASK FILLED! (DRINK ANYWHERE)'.replace('HOMEOSTASAS', 'HOMEOSTASIS');
            msg = `You fill your portable <b>Homeostasis Flask</b>! Tap <b>🧪 Drink Flask</b> on the top bar anywhere on the continent whenever you need a free <b>Heal + 2 Bonus Moves</b>!${res.herbMove ? ' <i>(+1 Botanical Herbarium Bonus Move granted!)</i>' : ''}`;
          }
          info.innerHTML = `<b>🌿 Equilibrium Valley Spring!</b> ${msg}`;
          draw();
        } else {
          msg = `Already visited the Equilibrium waterfall today — come back tomorrow for another random Oasis Rest or Homeostasis Flask refill!`;
          info.innerHTML = `<b>🌿 Equilibrium Valley Spring:</b> ${msg}`;
        }
        const eqSpr = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve) ? window.BV_STUDIO.resolve('world', 'lm_eq_spring')[0] : null;
        expPopup({ kicker: 'The Equilibrium Valley · Glacial Oasis (22,12)', title: 'Equilibrium Waterfall Spring', theme: 'empathy', panel: '/img/breadventure/px-equilibrium-waterfall.webp?v=20261215b', pics: eqSpr ? [{ src: eqSpr.src, w: 68, alt: 'Equilibrium Waterfall Spring' }] : [], badge, body: `<p>${msg}</p>`, btn: 'Back to Equilibrium Valley →' });
        return;
      }
      if (!hubPanel) return;
      if (p.hubTab && typeof BL_SYS !== 'undefined') {
        if (p.hubTab === 'guilds' && BL_SYS.grantKeyItem && BL_SYS.hasKeyItem) {
          const stM = BL_SYS.load();
          if (BL_SYS.hasKeyItem('blank_42b', stM) && !BL_SYS.hasKeyItem('mall_stamp', stM)) {
            const gRes = BL_SYS.grantKeyItem('mall_stamp');
            if (gRes.ok && !gRes.already) {
              info.innerHTML = `<b>🔖 KEY ITEM RECEIVED: Captains Till &amp; Bell's Notary Stamp!</b> They cheerfully counter-stamp your Form 42-B for Lab City's North Gate!`;
            }
          }
        }
        hubPanel.hidden = false;
        BL_SYS.renderHub(hubPanel, p.hubTab, draw, jumpZone);
      } else if (p.firstlab && typeof BL_END !== 'undefined') BL_END.openFirstLab(hubPanel, draw);
      else if (p.boss && typeof BL_END !== 'undefined') BL_END.openBoss(p.boss, hubPanel, draw);
      else if (p.den && typeof BL_END !== 'undefined') BL_END.openDen(p.den, hubPanel, draw);
      else if (p.guildhall === 'gh_chem_new') {
        const stNow = (typeof BL_SYS !== 'undefined') ? BL_SYS.load() : { guilds: { chem: 1 }, keyItems: [] };
        const rank = (stNow.guilds && stNow.guilds.chem) || 1;
        let vialLine = '';
        if (typeof BL_SYS !== 'undefined' && BL_SYS.grantKeyItem && !BL_SYS.hasKeyItem('indicator_vial', stNow)) {
          const gRes = BL_SYS.grantKeyItem('indicator_vial');
          if (gRes.ok) {
            vialLine = `<p style="padding:7px 9px;background:#dbeafe;border:2px solid #2563eb;color:#1e3a8a"><b>🧪 KEY ITEM EARNED: Standard Universal Indicator Vial!</b> Pair it with Distilla's pH 7.00 Neutralised Espresso (42,28) to open <b>Lab City South Gate (33,20)</b> permanently!</p>`;
            draw();
          }
        } else if (typeof BL_SYS !== 'undefined' && BL_SYS.hasKeyItem && BL_SYS.hasKeyItem('indicator_vial', stNow)) {
          vialLine = `<p style="padding:6px 9px;background:#eff6ff;border:1.5px solid #2563eb;color:#1e3a8a"><b>✓ Indicator Vial Issued:</b> Bring it with Distilla's Espresso to settle the pH 6 vs pH 7 argument at <b>Lab City South Gate (33,20)</b>!</p>`;
        }
        const bSt = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.baronState) ? window.BV_STUDIO.baronState(stNow, wx.id) : null;
        const bPort = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.baronSprite) ? window.BV_STUDIO.baronSprite(stNow, wx.id) : '';
        const cPort = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve && (window.BV_STUDIO.resolve('npc', 'chem_chroma')[0] || {}).src) || '';
        const chemLine = bSt ? `<p style="padding:6px 9px;background:#fefce8;border:1.5px solid ${bSt.liq};color:#111;font-size:13px"><b>${bSt.badge}</b><br><span style="color:#3f3f46">${bSt.why} <i>(His flask shifts colour with South Gate pH 7, Rain/Pentahydrate, Halides &amp; First Lab!)</i></span></p>` : '';
        expPopup({
          kicker: `Copper Sulphate Shallows · Periodic League HQ (Rank ${rank})`,
          title: 'The Periodic League Hall & Kiln Forge',
          theme: 'clue',
          panel: '/img/breadventure/px-guildhall-periodic.webp?v=20261215b',
          speaker: 'Baron Von Beaker & Chroma',
          portrait: bPort,
          pics: cPort ? [{ src: cPort, w: 64, alt: 'Chroma' }] : [],
          badge: `⚗️ PERIODIC LEAGUE · RANK ${rank} · ${bSt ? bSt.name.toUpperCase() : 'CHEMISTRY SPECIALISTS'}`,
          body: `${vialLine}${chemLine}<p>Turquoise copper(II) sulphate crystals chime softly above bubbling glass condensers. <b>Baron Von Beaker</b> tips a gleaming cobalt test tube while <b>Chroma</b> separates into bright cyan, yellow and magenta bands.</p>
            <p><i>“Splendid! Someone reactive — not one of those dull <b>Noble Gases</b> up in Crammer's offices! Watch the puddles: anhydrous CuSO₄ turns blazing blue the instant rain hits it!”</i></p>`,
          choices: [
            { label: '🧪 “Why are Litmus & Phenol arguing over pH 6 vs pH 7 at the South Gate?”', reply: '<b>Baron Von Beaker:</b> <i>“Damp rainwater dissolves tiny traces of CO₂ — slightly acidic! Take our calibrated Indicator Vial and Distilla\'s pH 7.00 Espresso so both inspectors can test side by side!”</i>' },
            { label: '🔥 “What happened to Crumbmaw\'s calorimetry balance in Year 0?”', reply: '<b>Chroma:</b> <i>“Crumbmaw digests chemical energy from cakes to balance Magmaw\'s geothermal heat — Rote\'s Lockdown broke the energy cycle across the whole continent! Even here across the lake we can hear Crumbmaw\'s stomach rumbling when too few solstice Revision Sponges reach Cold Store Hills — our calorimeters rattle off the shelves!”</i>' }
          ],
          btn: wx.id === 'rain' && typeof BL_END !== 'undefined' && BL_END.openWeatherQuest ? '🌧️ Play Rain-Only Blue-Beach Bloom (+65c) →' : '🔥 Open Salt-Pan Kiln Forge Shop →',
          onAction: () => {
            if (wx.id === 'rain' && typeof BL_END !== 'undefined' && BL_END.openWeatherQuest) BL_END.openWeatherQuest('wx_rain_bloom', hubPanel, draw);
            else if (typeof BL_DUN !== 'undefined' && BL_DUN.openShop) BL_DUN.openShop('kiln', null, draw, { modal: true });
          },
          secondaryBtn: wx.id === 'rain' ? '🔥 Open Salt-Pan Kiln Forge Shop' : '🏛 Open Periodic League Hub',
          onSecondary: () => {
            if (wx.id === 'rain' && typeof BL_DUN !== 'undefined' && BL_DUN.openShop) BL_DUN.openShop('kiln', null, draw, { modal: true });
            else { hubPanel.hidden = false; BL_SYS.renderHub(hubPanel, 'guilds', draw, jumpZone); }
          }
        });
      } else if (typeof BL_DUN !== 'undefined' && (p.dun || p.shop || p.odd)) {
        if (p.dun) BL_DUN.openDungeon(p.dun, hubPanel, () => draw());
        else if (p.shop) {
          if (typeof BL_SYS !== 'undefined' && BL_SYS.grantKeyItem) {
            if (p.shop === 'distilla') {
              const gRes = BL_SYS.grantKeyItem('distilla_espresso');
              if (gRes.ok && !gRes.already) info.innerHTML = `<b>☕ KEY ITEM RECEIVED: Distilla's Neutralised Espresso!</b> Brewed to an exact pH 7.00 reference standard for Lab City's South Gate!`;
            } else if (p.shop === 'kiln') {
              const gRes = BL_SYS.grantKeyItem('indicator_vial');
              if (gRes.ok && !gRes.already) info.innerHTML = `<b>🧪 KEY ITEM RECEIVED: Standard Universal Indicator Vial!</b> Calibrated by Periodic League Hall to settle Lab City's South Gate pH dispute!`;
            }
          }
          BL_DUN.openShop(p.shop, null, draw, { modal: true });
        } else if (p.odd) {
          if (p.odd === 'mendel' && typeof BL_SYS !== 'undefined' && BL_SYS.markCornerVisited) {
            const cRes = BL_SYS.markCornerVisited('mendel');
            if (cRes.ok && !cRes.already) info.innerHTML = `<b>🧭 Four-Corner Field Survey (SW):</b> Logged <b>Skipper Mendel's Pea-Pod Sloop (4,29)</b> (${cRes.count}/4 corners)!`;
          }
          BL_DUN.openOddity(p.odd, hubPanel, draw);
        }
      } else if (p.cakelab) {
        const cakePort = (typeof ADV !== 'undefined' && ADV.icon) ? ADV.icon('prof') : '';
        expPopup({
          kicker: 'Cakeland Island · Live Base (7,4)',
          title: 'The Cakelab',
          theme: 'day',
          panel: '/img/breadventure/px-ch2-cakelab-panel.webp?v=20261215b',
          speaker: 'Professor Cake · Home Hearth',
          portrait: cakePort,
          badge: '🏠 LIVE CHAPTERS 1–2 BASE · HEARTH & UNDERWORLD ACCESS',
          body: `<p>The warm, cinnamon-scented Cakelab sits right at the heart of Cakeland Island inside the Great Inland Lake. Revision Sponges cool on the counter beside Archimedes Cake's Year 0 continent blueprints.</p>
            <p><i>“Need to pop back to Cakeland Isle, check the Abandoned Mine, or visit the Underworld Blast Doors? Switch straight back any time!”</i></p>`,
          btn: opts.onBack ? '🏝️ Switch to Live Cakeland & Underworld →' : 'Back to the continent →',
          onAction: opts.onBack ? () => opts.onBack() : undefined,
          secondaryBtn: opts.onBack ? 'Stay on continent' : ''
        });
      } else if (p.guildhall === 'gh_bio') {
        const stNow = (typeof BL_SYS !== 'undefined') ? BL_SYS.load() : { guilds: { bio: 1 }, questsDone: [], bossesDefeated: [], keyItems: [] };
        const rank = (stNow.guilds && stNow.guilds.bio) || 1;
        const provedRoots = (stNow.questsDone || []).includes('uw1') || (stNow.bossesDefeated || []).includes('mito');
        let permitLine = '';
        if (typeof BL_SYS !== 'undefined' && BL_SYS.grantKeyItem && provedRoots && !BL_SYS.hasKeyItem('botany_permit', stNow)) {
          const gRes = BL_SYS.grantKeyItem('botany_permit');
          if (gRes.ok) {
            permitLine = `<p style="padding:7px 9px;background:#dcfce7;border:2px solid #16a34a;color:#14532d"><b>🌿 KEY ITEM EARNED: Granny Mycelia's Pressed Specimen Permit!</b> Present this at <b>Lab City West Gate (22,18)</b> to open the quarantine checkpoint permanently!</p>`;
            draw();
          }
        } else if (typeof BL_SYS !== 'undefined' && BL_SYS.hasKeyItem && BL_SYS.hasKeyItem('botany_permit', stNow)) {
          permitLine = `<p style="padding:6px 9px;background:#ecfdf5;border:1.5px solid #16a34a;color:#14532d"><b>✓ Specimen Permit Issued:</b> Show it to Bramble at <b>Lab City West Gate (22,18)</b>!</p>`;
        } else {
          permitLine = `<p style="padding:7px 9px;background:#fef9c3;border:1.5px solid #ca8a04;color:#713f12"><b>🌿 West Gate Quest:</b> Need a Pressed Specimen Permit to enter Lab City? Clear the <b>Dormant Seed Vault (15,19)</b> OR calm <b>The Misplaced Mitochondrion (15,15)</b>, then return here and Granny Mycelia will sign it!</p>`;
        }
        const gPort = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve && (window.BV_STUDIO.resolve('npc', 'granny_mycelia')[0] || {}).src) || '';
        const bPort = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve && (window.BV_STUDIO.resolve('npc', 'bio_bramble')[0] || {}).src) || '';
        expPopup({
          kicker: `Compost Guild HQ · Rank ${rank}`,
          title: 'The Compost Guildhall',
          theme: 'empathy',
          panel: '/img/breadventure/px-guildhall-compost.webp?v=20261215b',
          speaker: 'Granny Mycelia & Bramble',
          portrait: gPort,
          pics: bPort ? [{ src: bPort, w: 64, alt: 'Bramble' }] : [],
          badge: `🍄 COMPOST GUILD · RANK ${rank} · BIOLOGY SPECIALISTS`,
          body: `${permitLine}<p>Warm mycelial lanterns hang under a giant toadstool dome. <b>Granny Mycelia</b> brews nettle tea while <b>Bramble</b> trims an over-enthusiastic climbing fern.</p>
            <p><i>“Welcome, seedling! The roots beneath our floor have been shivering all year — Sporomaw is wide awake down under the Seed Vault, and those Crammer's bureaucrats are still acting like <b>Dead Wood</b>!”</i></p>`,
          choices: [
            { label: '🍄 “Tell me about Sporomaw beneath the Dormant Seed Vault.”', reply: '<b>Granny Mycelia:</b> <i>“Sporomaw isn\'t a monster — it\'s the continent\'s mycelial nutrient cycle! Every giant fern in the Old Mini Greenhouse is one of its nerve-endings reacting to leaked First-Lab nutrients.”</i>' },
            { label: '🌿 “How did the Compost Guild start after Year 0?”', reply: '<b>Bramble:</b> <i>“Our founders salvaged only the Biology chapters from the ruined First Lab — we forgot for centuries that Chemistry and Physics belonged to the same Unified Textbook!”</i>' }
          ],
          btn: '🏛 Open Compost Guild Hub →',
          onAction: () => { hubPanel.hidden = false; BL_SYS.renderHub(hubPanel, 'guilds', draw, jumpZone); },
          secondaryBtn: 'Close'
        });
      } else if (p.guildhall === 'gh_rote_new') {
        const stNow = (typeof BL_SYS !== 'undefined') ? BL_SYS.load() : { guilds: { rote: 1 } };
        const rank = (stNow.guilds && stNow.guilds.rote) || 1;
        const rPort = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve && (window.BV_STUDIO.resolve('npc', 'lord_rote')[0] || {}).src) || '';
        const mPort = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve && (window.BV_STUDIO.resolve('npc', 'rote_margin')[0] || {}).src) || '';
        expPopup({
          kicker: `The Syllabus · Crammer's Guild HQ (Rank ${rank})`,
          title: 'The Beige Exam Hall',
          theme: 'dusk',
          panel: '/img/breadventure/px-guildhall-crammers.webp?v=20261215',
          speaker: 'Lord Rote & Proctor Margin',
          portrait: rPort,
          pics: mPort ? [{ src: mPort, w: 64, alt: 'Proctor Margin' }] : [],
          badge: `🏫 CRAMMER'S GUILD · RANK ${rank} · BLACK INK ONLY`,
          body: `<p>Forty rows of perfectly aligned oak desks stretch beneath a ticking 90-minute wall clock. <b>Lord Rote</b> adjusts his stiff collar while <b>Proctor Margin</b> checks every shoe is at least 2 cm inside the floor margin.</p>
            <p><i>“Professor Cake always was reckless. My ancestor Inspector Rote pulled the Emergency Lockdown in Year 0 because unchecked curiosity killed his apprentice! Structure keeps everyone safe.”</i></p>`,
          choices: [
            { label: '📜 “Why did Inspector Rote tear out the final chapter of the Unified Textbook?”', reply: '<b>Lord Rote</b> hesitates. <i>“…Because the final chapter explains how to open the Buried First Lab and re-link the Pre-Spec Trio. If anyone botches it again, the whole continent could burn.”</i>' },
            { label: '✒️ “Have you heard what happened to Prefect Vance in the Clockfields?”', reply: '<b>Proctor Margin:</b> <i>“Hmph. If an off-syllabus hybrid really jammed a Regulation Red-Ink Stylus… perhaps memorisation alone has a tiny, unofficial blind spot.”</i>' }
          ],
          btn: '🏛 Open Crammer\'s Guild Hub →',
          onAction: () => { hubPanel.hidden = false; BL_SYS.renderHub(hubPanel, 'guilds', draw, jumpZone); },
          secondaryBtn: 'Close'
        });
      } else if (p.guildhall === 'gh_phys_rainbow') {
        const stNow = (typeof BL_SYS !== 'undefined') ? BL_SYS.load() : { guilds: { phys: 1 } };
        const rank = (stNow.guilds && stNow.guilds.phys) || 1;
        const pPort = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve && (window.BV_STUDIO.resolve('npc', 'phys_leaders')[0] || {}).src) || '';
        const mPort = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve && (window.BV_STUDIO.resolve('npc', 'phys_mira')[0] || {}).src) || '';
        expPopup({
          kicker: `Prism Peaks · Newtonians HQ (Rank ${rank})`,
          title: 'The Newtonians\' Rainbow Hall',
          theme: 'clue',
          panel: '/img/breadventure/px-guildhall-newtonians.webp?v=20261215',
          speaker: 'Sir Isaac Pip & Prism-Maker Mira',
          portrait: pPort,
          pics: mPort ? [{ src: mPort, w: 64, alt: 'Prism-Maker Mira' }] : [],
          badge: `🌈 NEWTONIANS GUILD · RANK ${rank} · PHYSICS SPECIALISTS`,
          body: `<p>Sunlight streams through a towering crystal prism overhead, painting a brilliant spectrum across brass pendulums and chalkboards. <b>Sir Isaac Pip</b> catches a falling apple without looking while <b>Prism-Maker Mira</b> polishes a lens.</p>
            <p><i>“Aha! Someone with decent velocity — not like those <b>zero-net-momentum</b> clerks back in Lab City! Mind your head on the doorway; the First-Lab drones shaved 3 cm off the Standard Metre.”</i></p>`,
          choices: [
            { label: '📏 “Wait — EVERY doorway in Lab City is 3 cm too short?!”', reply: '<b>Prism-Maker Mira:</b> <i>“And every pendulum in Clockfields is 3 cm too short! Shorter pendulum means shorter period T — so the whole biome runs 4 minutes early!”</i>' },
            { label: '🔥 “What do your instruments say about Magmaw below Cakeland?”', reply: '<b>Sir Isaac Pip:</b> <i>“Geothermal output is spiking! Magmaw is trapped in a closed thermal loop without Crumbmaw and Sporomaw balancing the energy transfer.”</i>' }
          ],
          btn: '🏛 Open Newtonians Guild Hub →',
          onAction: () => { hubPanel.hidden = false; BL_SYS.renderHub(hubPanel, 'guilds', draw, jumpZone); },
          secondaryBtn: 'Close'
        });
      } else if (p.snellNpc) {
        if (typeof BL_END !== 'undefined' && BL_END.openSnellEncounter) {
          BL_END.openSnellEncounter(hubPanel, draw);
        } else {
          const sPort = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve && (window.BV_STUDIO.resolve('npc', 'npc_snell')[0] || {}).src) || '';
          expPopup({ kicker: 'Prism Peaks · Spectrum Overlook (56,25)', title: 'Dr. Quartz-Head Snell', theme: 'clue', speaker: 'Dr. Quartz-Head Snell · Optics Scholar', portrait: sPort, body: `<p>${p.desc}</p>`, btn: 'Close' });
        }
      } else if (p.npcSprite === 'hark_toad') {
        if (typeof BL_SYS !== 'undefined' && BL_SYS.markCornerVisited) BL_SYS.markCornerVisited('hark');
        if (typeof BL_END !== 'undefined' && BL_END.openHarkChallenge) {
          BL_END.openHarkChallenge(hubPanel, draw);
        } else {
          const hPort = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve && (window.BV_STUDIO.resolve('npc', 'hark_toad')[0] || {}).src) || '';
          expPopup({ kicker: 'Echo Canyons · Acoustic Sanctuary', title: 'Hark the Unheard', theme: 'clue', speaker: 'Hark the Unheard', portrait: hPort, body: `<p>${p.desc}</p>`, btn: 'Close' });
        }
      } else {
        const sp = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.poiSprite) ? window.BV_STUDIO.poiSprite(p) : null;
        expPopup({
          kicker: p.guildhall ? 'Faction Guildhall' : p.npcSprite ? 'Mainland NPC' : 'Continent Location',
          title: p.name,
          theme: p.guildhall ? 'clue' : 'day',
          pics: sp && sp.src ? [{ src: sp.src, w: 92, alt: p.name }] : [],
          body: `<p>${p.desc}</p>`,
          btn: p.guildhall && typeof BL_SYS !== 'undefined' ? '🏛 Open Guilds Hub →' : 'Back to the map →',
          onAction: p.guildhall && typeof BL_SYS !== 'undefined' ? () => { hubPanel.hidden = false; BL_SYS.renderHub(hubPanel, 'guilds', draw, jumpZone); } : undefined,
          secondaryBtn: p.guildhall ? 'Close' : ''
        });
      }
    }

    let focusCoord = null, focusTimer = null;
    function focusHex(fc, fr) {
      focusCoord = [fc, fr];
      if (focusTimer) clearTimeout(focusTimer);
      draw();
      applyZoom('1.4', fc, fr);
      focusTimer = setTimeout(() => { focusCoord = null; draw(); }, 4800);
    }

    function draw() {
      const st = (typeof BL_SYS !== 'undefined') ? BL_SYS.load() : { at: '20,28', visited: ['20,28'], steeds: [] };
      const cur = unkey(st.at);
      const visPts = (st.visited || ['20,28']).map(unkey);
      const sight = (st.charms && st.charms.includes('ruler')) ? 3 : 2;
      const inCakeland = (c, r) => c >= HEART_C0 && c < HEART_C0 + 20 && r >= HEART_R0 && r < HEART_R0 + 13;
      const isVis = (c, r) => !fogOn || inCakeland(c, r) || visPts.some(p => hexDist(p, [c, r]) <= sight);
      if (hudStats && typeof BL_SYS !== 'undefined') {
        const adminFree = (typeof ADV !== 'undefined' && ADV.adminFreeMoves && ADV.adminFreeMoves());
        hudStats.textContent = `🪙 ${BL_SYS.getCoins()}c · 👣 ${adminFree ? '∞' : BL_SYS.getMoves()} moves · 📍 (${cur[0]},${cur[1]})`;
      }
      const qBtn = containerEl.querySelector('#expQuestsBtn');
      if (qBtn) {
        const ki = (st.keyItems || []).length;
        const gOpen = Object.values(st.cityGates || {}).filter(Boolean).length;
        qBtn.textContent = ki > 0 ? `🧭 Quests (${ki} 🔑 · ${gOpen}/4)` : `🧭 Quests (${gOpen}/4)`;
      }
      const flkBtn = containerEl.querySelector('#expFlaskBtn');
      if (flkBtn) flkBtn.hidden = !(st && st.eqFlask > 0);
      svg.innerHTML = renderContinentSVG({
        wxId: wx.id, fogOn, isVis, layers, state: st, cur, isWalkable: isWalkableBiome, kevin, exam, roamers: roamersList, focusCoord
      });
      svg.querySelectorAll('[data-citynpc]').forEach(el => el.onclick = () => {
        if (didDrag) return;
        if (typeof BL_END !== 'undefined' && BL_END.openStreetChatter) BL_END.openStreetChatter(hubPanel, draw, focusHex, el.dataset.citynpc);
      });
      svg.querySelectorAll('[data-cityboat]').forEach(el => el.onclick = () => {
        if (didDrag) return;
        const mPort = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve && (window.BV_STUDIO.resolve('npc', 'lc_cand_meniscus')[0] || {}).src) || '';
        const bPic = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve && (window.BV_STUDIO.resolve('world', 'hms_victoria_sponge')[0] || {}).src) || '';
        const isWknd = [0, 5, 6].includes(new Date(todayKey() + 'T12:00:00Z').getUTCDay());
        expPopup({
          kicker: 'Lab City Harbour · Moored at Pier (28,21)',
          title: 'The H.M.S. Victoria Sponge',
          theme: 'day',
          speaker: 'Petty Officer Meniscus · Harbour Captain',
          portrait: mPort,
          pics: bPic ? [{ src: bPic, w: 128, alt: 'H.M.S. Victoria Sponge' }] : [],
          badge: isWknd ? '⚓ WEEKEND LAB-BARGE AUDIT ACTIVE (+75c & −10% SHOP DISCOUNT)!' : '🍰 WATERPROOF SPONGE-CAKE FERRY · GREAT INLAND LAKE',
          body: `<p>A gleaming, waterproofed Victoria-sponge-cake ferry bobs gently beside Lab City Pier — complete with crimson jam waterline, rolling-pin bowsprit, and a flickering birthday-candle mast!</p>
            <p><i>“Archimedes Cake waterproofed the crust with beeswax a thousand years ago! Just read the waterline at eye-level from the bottom of the meniscus — no parallax errors on MY pier!”</i></p>`,
          btn: isWknd && typeof BL_END !== 'undefined' && BL_END.openWeatherQuest ? '⚓ Run Meniscus\'s Weekend Barge Audit (+75c & −10%) →' : 'Back to Lab City →',
          onAction: isWknd && typeof BL_END !== 'undefined' && BL_END.openWeatherQuest ? () => BL_END.openWeatherQuest('wx_wknd_barge', hubPanel, draw) : undefined,
          secondaryBtn: isWknd ? 'Back to Lab City' : ''
        });
      });

      svg.querySelectorAll('[data-hex]').forEach(el => el.onclick = () => {
        if (didDrag) return;
        const [hc, hr] = el.dataset.hex.split(',').map(Number);
        stepTo(hc, hr);
      });
      svg.querySelectorAll('[data-livek]').forEach(el => el.onclick = () => {
        if (didDrag) return;
        const P = (typeof BL !== 'undefined' && BL.PLACES) ? BL.PLACES[el.dataset.livek] : null;
        if (!P) return;
        info.innerHTML = `<b>🏝️ Live Cakeland · ${escSvg(P.name)}</b> (square <code>${el.dataset.livek}</code>) — ${escSvg(P.text)}`;
        const icUrl = (typeof ADV !== 'undefined' && ADV.icon) ? ADV.icon(P.icon, P.type === 'monster' ? P.col : undefined) : '';
        expPopup({ kicker: `Live Cakeland Island · Square (${el.dataset.livek})`, title: P.name, theme: 'day', pics: icUrl ? [{ src: icUrl, w: 84, alt: P.name }] : [], body: `<p>${P.text}</p>`, btn: 'Back to the continent →' });
      });
      svg.querySelectorAll('[data-poi]').forEach(el => el.onclick = () => {
        if (didDrag) return;
        const p = POIS[+el.dataset.poi]; if (!p) return;
        const g = zoneGateFor(p.c, p.r);
        if ((!isDev || fogOn) && g && g.type === 'hard' && typeof BL_SYS !== 'undefined' && !BL_SYS.checkGate(g.id, st).open) {
          info.innerHTML = `<b>🔒 ${p.name} is behind ${g.name}:</b> ${BL_SYS.checkGate(g.id, st).why}`;
          const gSrc = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.gateSprite) ? window.BV_STUDIO.gateSprite(g.id) : '';
          expPopup({ kicker: `Blocked · ${g.name}`, title: p.name, theme: 'dusk', pics: gSrc ? [{ src: gSrc, w: 84, alt: g.name }] : [], badge: `🔒 ${g.name.toUpperCase()}`, body: `<p><b>Requirement:</b> ${BL_SYS.checkGate(g.id, st).why}</p><p>${p.desc}</p>`, btn: 'Got it →' });
          return;
        }
        const needStand = !!(p.cove || p.spring);
        const maxDist = needStand ? 0 : 1;
        const dHere = hexDist(cur, [p.c, p.r]);
        if ((isDev && !fogOn) || dHere <= maxDist) triggerPoi(p);
        else if (needStand && (dHere === 1 || (dHere === 2 && ((st.steeds || []).includes('hopper') || (st.steeds || []).includes('maglev'))))) stepTo(p.c, p.r);
        else {
          info.innerHTML = `<b>${p.ic} ${p.name}</b> — ${needStand ? 'Step onto this hex' : 'Walk right up next to it (distance ≤ 1)'} to interact!`;
          const sp = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.poiSprite) ? window.BV_STUDIO.poiSprite(p) : null;
          expPopup({ kicker: `Continent POI · (${p.c},${p.r})`, title: p.name, theme: 'day', pics: sp && sp.src ? [{ src: sp.src, w: 84, alt: p.name }] : [], badge: needStand ? '👣 STEP ONTO THIS HEX TO INTERACT' : '👣 WALK ADJACENT (DISTANCE ≤ 1) TO INTERACT', body: `<p>${p.desc}</p>`, btn: 'Close' });
        }
      });
      svg.querySelectorAll('[data-gate]').forEach(el => el.onclick = () => {
        if (didDrag) return;
        const g = GATES[+el.dataset.gate]; if (!g) return;
        const gst = (typeof BL_SYS !== 'undefined') ? BL_SYS.checkGate(g.id) : { open: false, why: g.req };
        if ((gst.open || g.type === 'soft') && hexDist(cur, [g.c, g.r]) === 1) { stepTo(g.c, g.r); return; }
        info.innerHTML = `<b>${gst.open ? '🔓 UNLOCKED' : '🔒 LOCKED'}: ${g.name}</b> (${g.type.toUpperCase()} GATE) — <b>Status:</b> ${gst.why} ${g.desc}`;
        const gSrc = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.gateSprite) ? window.BV_STUDIO.gateSprite(g.id) : '';
        expPopup({ kicker: `Pacing Gate ${g.id} · ${g.type.toUpperCase()} GATE`, title: g.name, theme: gst.open ? 'clue' : 'dusk', pics: gSrc ? [{ src: gSrc, w: 88, alt: g.name }] : [], badge: gst.open ? '🔓 UNLOCKED — PASSAGE OPEN' : '🔒 LOCKED — REQUIREMENT NEEDED', body: `<p><b>Status:</b> ${gst.why}</p><p>${g.desc}</p>`, btn: 'Back to the map →' });
      });
      svg.querySelectorAll('[data-uw]').forEach(el => el.onclick = () => {
        if (didDrag) return;
        const u = UNDERWORLD_LINKS[+el.dataset.uw]; if (!u || typeof BL_SYS === 'undefined') return;
        const curS = BL_SYS.load(), pos = unkey(curS.at);
        const unlocked = (u.id === 'UW1' && (curS.questsDone || []).includes('uw1'))
          || (u.id === 'UW2' && ((curS.guilds && curS.guilds.chem >= 2) || (curS.bossesDefeated || []).includes('pentahydrate')))
          || (u.id === 'UW3' && (curS.firstLabStage || 0) >= 2);
        const a = u.path[0], b = u.path[u.path.length - 1];
        const nearA = hexDist(pos, a) <= 2, nearB = hexDist(pos, b) <= 2;
        if (!unlocked) {
          info.innerHTML = `<b>🔒 Underworld Shortcut Locked (${u.name}):</b> ${u.req}`;
          expPopup({ kicker: `Underworld Shortcut · ${u.id}`, title: u.name, theme: 'under', badge: '🔒 TUNNEL SEALED', body: `<p><b>How to unlock:</b> ${u.req}</p><p>Once opened, this tunnel grants free 0-move travel between (${a[0]},${a[1]}) and (${b[0]},${b[1]}).</p>`, btn: 'Back to the map →' });
          return;
        }
        const canTravel = nearA || nearB || (isDev && !fogOn);
        const doTravel = () => {
          if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
            info.innerHTML = `<b>🔒 View-only mode:</b> Reconnect to travel through Underworld shortcuts.`;
            return;
          }
          const freshS = BL_SYS.load(), dest = nearA ? b : a, dk = dest[0] + ',' + dest[1];
          freshS.at = dk; if (!freshS.visited.includes(dk)) freshS.visited.push(dk);
          BL_SYS.save(freshS); draw(); applyZoom(zoom, dest[0], dest[1]);
          info.innerHTML = `<b>🚇 Travelled Underworld Shortcut (${u.name}) to (${dest[0]},${dest[1]}) for 0 moves!</b>`;
        };
        expPopup({
          kicker: `Underworld Shortcut · ${u.id}`, title: u.name, theme: 'under',
          badge: canTravel ? '🚇 UNLOCKED · FREE 0-MOVE FAST TRAVEL' : `🚇 UNLOCKED · STAND NEAR (${a[0]},${a[1]}) OR (${b[0]},${b[1]})`,
          body: `<p>${canTravel ? `Step into the glowing Underworld passage to travel straight to (${(nearA ? b : a)[0]},${(nearA ? b : a)[1]}) for 0 moves.` : `Stand within 2 hexes of either tunnel entrance (${a[0]},${a[1]}) or (${b[0]},${b[1]}) to travel for 0 moves.`}</p>`,
          btn: canTravel ? '🚇 Travel Tunnel (0 moves) →' : 'Close',
          onAction: canTravel ? doTravel : undefined,
          secondaryBtn: canTravel ? 'Stay here' : ''
        });
      });
      svg.querySelectorAll('[data-roam]').forEach(el => el.onclick = () => {
        if (didDrag) return;
        const rm = roamersList[+el.dataset.roam]; if (!rm) return;
        if ((isDev && !fogOn) || hexDist(cur, [rm.c, rm.r]) <= 1) {
          if (typeof BL_END !== 'undefined' && BL_END.openRoamer && hubPanel) BL_END.openRoamer(rm, hubPanel, draw);
          else info.innerHTML = `<b>👣 TRAVELLER SPOTTED (${rm.c},${rm.r}): ${rm.npc.name}</b> — ${rm.npc.desc}`;
        } else {
          info.innerHTML = `<b>👣 TRAVELLER SPOTTED (${rm.c},${rm.r}): ${rm.npc.name}</b> — Walk right up beside them (distance ≤ 1) to say hello &amp; earn +35c! ${rm.npc.desc}`;
          const rsrc = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.roamerSprite) ? window.BV_STUDIO.roamerSprite(rm.npc.id) : '';
          expPopup({ kicker: `Traveller Spotted · (${rm.c},${rm.r})`, title: rm.npc.name, theme: 'clue', speaker: rm.npc.role, portrait: rsrc, badge: '👣 WALK BESIDE THEM TO SAY HELLO (+35c)', body: `<p>${rm.npc.desc}</p>`, btn: 'Track them down →' });
        }
      });
      svg.querySelectorAll('[data-flavour]').forEach(el => el.onclick = () => {
        if (didDrag) return;
        const f = FLAVOUR_LANDMARKS[+el.dataset.flavour]; if (!f) return;
        info.innerHTML = `<b>🏛️ Landmark · ${escSvg(f.name)}</b> (${f.c},${f.r}) — ${escSvg(f.desc)}`;
        const canInteract = (isDev && !fogOn) || hexDist(cur, [f.c, f.r]) <= 1;
        if (typeof BL_END !== 'undefined' && BL_END.openLandmark) {
          BL_END.openLandmark(f, hubPanel, draw, focusHex, canInteract);
          return;
        }
        const arr = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve) ? window.BV_STUDIO.resolve('world', f.key) : [];
        const src = arr && arr[0] ? arr[0].src : '';
        expPopup({ kicker: `Scenic Landmark · (${f.c},${f.r})`, title: f.name, theme: 'clue', pics: src ? [{ src, w: 92, alt: f.name }] : [], body: `<p>${f.desc}</p>`, btn: 'Back to the continent →' });
      });
      svg.querySelectorAll('[data-seadet]').forEach(el => el.onclick = () => {
        if (didDrag) return;
        const sd = SEA_DETAILS[+el.dataset.seadet]; if (!sd) return;
        info.innerHTML = `<b>⛵ Revision Sea · ${escSvg(sd.name)}</b> — ${escSvg(sd.desc)}`;
        const arr = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve) ? window.BV_STUDIO.resolve('world', sd.key) : [];
        const src = arr && arr[0] ? arr[0].src : '';
        expPopup({ kicker: 'Revision Sea Sighting', title: sd.name, theme: 'dusk', pics: src ? [{ src, w: 96, alt: sd.name }] : [], body: `<p>${sd.desc}</p>`, btn: 'Back to the continent →' });
      });
      svg.querySelectorAll('[data-zone]').forEach(el => el.onclick = () => {
        if (didDrag) return;
        const z = ZONES.find(x => x.id === el.dataset.zone); if (!z) return;
        info.innerHTML = `<b>${z.name}</b> (Ring ${z.ring}) — ${z.desc}`;
        expPopup({ kicker: `Continent Zone · Ring ${z.ring}`, title: z.name, theme: 'day', badge: `📍 CENTRE (${z.c},${z.r})`, body: `<p>${z.desc}</p>`, btn: 'Focus on zone →', onAction: () => applyZoom('1.4', z.c, z.r), secondaryBtn: 'Close' });
      });
    }

    let curScale = 1;
    function applyZoom(zMode, fc, fr) {
      const prevSc = curScale || (parseFloat(svg.style.width) / VB_W) || 1;
      const midX = (vp.scrollLeft + vp.clientWidth / 2) / prevSc;
      const midY = (vp.scrollTop + vp.clientHeight / 2) / prevSc;
      zoom = zMode;
      const vw = vp.clientWidth || 1200;
      const sc = zMode === 'fit' ? Math.max(0.52, vw / VB_W) : parseFloat(zMode);
      curScale = sc;
      svg.style.width = Math.round(VB_W * sc) + 'px';
      svg.style.height = Math.round(VB_H * sc) + 'px';
      containerEl.querySelectorAll('#expZoomBar button').forEach(b => {
        const on = b.dataset.z === String(zMode);
        b.style.background = on ? '#facc15' : '#181820'; b.style.color = on ? '#111' : '#fff';
      });
      if (fc != null && fr != null) {
        const [px, py] = hPos(fc, fr);
        vp.scrollLeft = Math.max(0, px * sc - vp.clientWidth / 2);
        vp.scrollTop = Math.max(0, py * sc - vp.clientHeight / 2);
      } else if (zMode !== 'fit') {
        vp.scrollLeft = Math.max(0, midX * sc - vp.clientWidth / 2);
        vp.scrollTop = Math.max(0, midY * sc - vp.clientHeight / 2);
      }
    }

    const zSel = containerEl.querySelector('#expZoneSelect');
    if (zSel) zSel.onchange = () => {
      const z = ZONES.find(x => x.id === zSel.value); if (!z) return;
      applyZoom('1.4', z.c, z.r);
      info.innerHTML = `<b>${z.name}</b> (Ring ${z.ring}) — ${z.desc}`;
      zSel.value = '';
    };
    containerEl.querySelectorAll('#expZoomBar button').forEach(b => b.onclick = () => applyZoom(b.dataset.z));
    containerEl.querySelectorAll('#expLayerBar button').forEach(b => b.onclick = () => {
      const k = b.dataset.ly; layers[k] = !layers[k];
      b.style.background = layers[k] ? '#facc15' : '#181820'; b.style.color = layers[k] ? '#111' : '#fff';
      draw();
    });
    const hubPanel = containerEl.querySelector('#expHubPanel');
    const hubBtn = containerEl.querySelector('#expHubBtn');
    const jumpZone = zid => {
      const z = ZONES.find(x => x.id === zid); if (!z) return;
      if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
        info.innerHTML = `<b>🔒 View-only mode:</b> Reconnect to fly via Barnaby's Pigeon Post.`;
        return;
      }
      if (typeof BL_SYS !== 'undefined') {
        const s = BL_SYS.load();
        const cg = s.cityGates || {};
        const vis = s.visited || [];
        const hasLabCity = !!(cg.west || cg.south || cg.east || cg.north || vis.some(k => { const [c, r] = k.split(',').map(Number); return c >= 23 && c <= 33 && r >= 13 && r <= 20; }));
        if (zid === 'labcity' && !hasLabCity) {
          info.innerHTML = `<b>🔒 Barnaby cannot fly to Lab City yet:</b> Unlock Lab City West Gate (22,18) OR South Gate (33,20) first!`;
          return;
        }
        if (zid === 'clock' && !cg.east) {
          info.innerHTML = `<b>🔒 Barnaby cannot fly to Clockwork Clockfields yet:</b> Unlock Lab City East Gate (34,17) first!`;
          return;
        }
        if (zid === 'valley' && !cg.north) {
          info.innerHTML = `<b>🔒 Barnaby cannot fly to Equilibrium Valley yet:</b> Unlock Lab City North Gate (27,12) first!`;
          return;
        }
        const g = zoneGateFor(z.c, z.r);
        const mailbagBypass = zid === 'crammer' && (s.questsDone || []).includes('mailbag');
        if (g && g.type === 'hard' && !mailbagBypass && !BL_SYS.checkGate(g.id, s).open) {
          info.innerHTML = `<b>🔒 Barnaby cannot fly to ${z.name} yet:</b> ${BL_SYS.checkGate(g.id, s).why}`;
          return;
        }
        const k = z.c + ',' + z.r;
        s.at = k; if (!s.visited.includes(k)) s.visited.push(k);
        BL_SYS.save(s); draw();
      }
      applyZoom('2.2', z.c, z.r);
      info.innerHTML = `<b>🕊️ Flew to ${z.name}</b> (Ring ${z.ring}) — ${z.desc}`;
    };
    const fogBtn = containerEl.querySelector('#expFogBtn');
    if (fogBtn) fogBtn.onclick = () => {
      fogOn = !fogOn;
      fogBtn.textContent = fogOn ? '🌫️ Fog: ON' : '👁️ Fog: OFF';
      fogBtn.style.background = fogOn ? '#334155' : '#16a34a';
      draw();
    };
    const flaskBtn = containerEl.querySelector('#expFlaskBtn');
    if (flaskBtn && typeof BL_SYS !== 'undefined') flaskBtn.onclick = () => {
      if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
        info.innerHTML = `<b>🔒 View-only mode:</b> Reconnect to drink your Homeostasis Flask.`;
        return;
      }
      const curS = BL_SYS.load();
      if (!(curS.eqFlask > 0)) return;
      curS.eqFlask = 0;
      BL_SYS.save(curS);
      BL_SYS.addMoves(2);
      if (!(typeof window !== 'undefined' && window.BL_PREVIEW_SANDBOX) && typeof ADV !== 'undefined' && ADV.S && ADV.stats) {
        const stStats = ADV.stats();
        if (typeof ADV.S.health === 'number' && stStats.hp) ADV.S.health = stStats.hp;
        try { if (ADV.save) ADV.save(); } catch (e) {}
        try { if (typeof BL !== 'undefined' && BL.uid && BL.saveMine) Promise.resolve(BL.saveMine({ health: ADV.S.health }, { healthDelta: 0, healthSet: ADV.S.health, healthCap: stStats.hp })).then(() => { if (window.BL_SYNC_SAVED) window.BL_SYNC_SAVED(); }).catch(e => { try { if (window.BL_SAVE_FAILED) window.BL_SAVE_FAILED('Saving to Breadventure Land', e); } catch (x) {} }); } catch (e) {}
      }
      draw();
      info.innerHTML = `<b>🧪 Drank Homeostasis Flask!</b> Full Health &amp; <b>+2 Bonus Moves</b> restored! Refill it tomorrow at Equilibrium Valley.`;
    };
    const devBtn = containerEl.querySelector('#expDevBtn');
    if (devBtn && typeof BL_SYS !== 'undefined') devBtn.onclick = () => {
      BL_SYS.addMoves(5);
      BL_SYS.award({ coins: 100 });
      draw();
      info.innerHTML = `<b>🛠 Staging Test Boost:</b> +5 moves &amp; +100 coins added!`;
    };
    const chatterBtn = containerEl.querySelector('#expChatterBtn');
    if (chatterBtn && typeof BL_END !== 'undefined' && BL_END.openStreetChatter) {
      chatterBtn.onclick = () => BL_END.openStreetChatter(hubPanel, draw, focusHex);
    }
    const questsBtn = containerEl.querySelector('#expQuestsBtn');
    if (questsBtn && hubPanel && typeof BL_END !== 'undefined' && BL_END.openQuests) {
      questsBtn.onclick = () => BL_END.openQuests(hubPanel, draw, focusHex);
    }
    if (hubBtn && hubPanel && typeof BL_SYS !== 'undefined') {
      hubBtn.onclick = () => {
        hubPanel.hidden = !hubPanel.hidden;
        if (!hubPanel.hidden) BL_SYS.renderHub(hubPanel, 'guilds', draw, jumpZone);
      };
    }
    const chainsBtn = containerEl.querySelector('#expChainsBtn');
    if (chainsBtn && hubPanel && typeof BL_END !== 'undefined') {
      chainsBtn.onclick = () => BL_END.openChains(hubPanel, draw);
    }
    const labBtn = containerEl.querySelector('#expLabBtn');
    if (labBtn && hubPanel && typeof BL_END !== 'undefined') {
      labBtn.onclick = () => BL_END.openFirstLab(hubPanel, draw);
    }
    const noticeBtn = containerEl.querySelector('#expNoticeBtn');
    if (noticeBtn) noticeBtn.onclick = () => {
      if (hubPanel && typeof BL_END !== 'undefined' && BL_END.openNoticeboard) {
        BL_END.openNoticeboard(board, hubPanel, draw);
      } else {
        info.innerHTML = `<b>📋 Weekly Noticeboard (${board.week} · Lab City Bounties):</b> ` +
          board.items.map(b => `<b>${b.title}</b> (${b.reward})`).join(' &nbsp;|&nbsp; ');
      }
    };
    const backBtn = containerEl.querySelector('#expBackBtn');
    if (backBtn && opts.onBack) backBtn.onclick = opts.onBack;

    let down = false, didDrag = false, sx = 0, sy = 0, sl = 0, st = 0, unmounted = false;
    const onMove = e => {
      if (!down) return;
      if (Math.hypot(e.clientX - sx, e.clientY - sy) > 5) didDrag = true;
      vp.scrollLeft = sl - (e.clientX - sx); vp.scrollTop = st - (e.clientY - sy);
    };
    const onUp = () => { down = false; setTimeout(() => { didDrag = false; }, 0); };
    const onKey = e => { if (e.key === 'Escape' && !document.querySelector('.advstory') && hubPanel && !hubPanel.hidden) hubPanel.hidden = true; };
    if (containerEl._expCleanup) containerEl._expCleanup();
    vp.addEventListener('mousedown', e => { if (e.target.closest('[data-poi],[data-gate],[data-roam],[data-zone],[data-uw],[data-flavour],[data-seadet],[data-citynpc],[data-cityboat]')) return; down = true; didDrag = false; sx = e.clientX; sy = e.clientY; sl = vp.scrollLeft; st = vp.scrollTop; });
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('keydown', onKey);
    containerEl._expCleanup = () => { unmounted = true; if (focusTimer) clearTimeout(focusTimer); if (window._blMainDunKey) { document.removeEventListener('keydown', window._blMainDunKey); window._blMainDunKey = null; } if (_activeDraw === draw) { _activeDraw = null; _activeCenter = null; } window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); window.removeEventListener('keydown', onKey); };

    const startPos = (typeof BL_SYS !== 'undefined') ? unkey(BL_SYS.load().at) : [20, 28];
    _activeDraw = draw;
    _activeCenter = (fc, fr) => applyZoom(zoom, fc, fr);
    draw();
    applyZoom(zoom, startPos[0], startPos[1]);
    if (typeof BL_SYS !== 'undefined' && BL_SYS.syncFromCloud) {
      BL_SYS.syncFromCloud().then(updated => {
        if (updated && !unmounted) {
          draw();
          const p = unkey(BL_SYS.load().at);
          applyZoom(zoom, p[0], p[1]);
        }
      });
    }
  }

  /* Unified 56×64 pixel-composited Steed Mount + 9 distinct calm-pausing Familiar personalities! */
  const FAM_ANIM = {
    tardigrade: 'snuggle',
    axolotl: 'waddle',
    albinoaxolotl: 'waddle',
    potassium: 'waddle',
    saltcrystal: 'shimmer',
    cat: 'quantum',
    petri: 'jelly',
    kg: 'stately',
    teslacoil: 'zap'
  };
  function renderPlayerToken(px, py, opts = {}) {
    const eq = opts.eq || ((typeof ADV !== 'undefined' && ADV.eq) ? ADV.eq() : {});
    const look = opts.look || ((typeof ADV !== 'undefined' && ADV.look) ? ADV.look() : (typeof PIXEL !== 'undefined' ? PIXEL.DEFAULT : {}));
    let figUrl = opts.figUrl || '';
    if (!figUrl) { try { if (typeof PIXEL !== 'undefined') figUrl = PIXEL.figure(eq, look); } catch (e) {} }
    const steedId = opts.steedId || null;
    const famId = opts.familiarId || null;
    const rideStyle = opts.rideStyle || 'hybrid';
    const mountUrl = (steedId && typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.mountedSprite)
      ? window.BV_STUDIO.mountedSprite(steedId, eq, look, rideStyle) : '';
    const famUrl = (famId && typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.familiarSprite)
      ? window.BV_STUDIO.familiarSprite(famId) : '';
    const filt = opts.ghost ? ';filter:drop-shadow(0 0 2px #facc15)' : '';
    const isHover = steedId === 'maglev';
    let out = `<g pointer-events="none">`;
    if (!opts.ghost) {
      out += `<ellipse cx="${px.toFixed(1)}" cy="${(py + 13).toFixed(1)}" rx="${mountUrl ? 18 : 13}" ry="5" fill="${isHover ? '#0284c788' : '#00a03a88'}"/>`;
      if (isHover) out += `<ellipse cx="${px.toFixed(1)}" cy="${(py + 12).toFixed(1)}" rx="14" ry="3" fill="#67e8f966"/>`;
    }
    if (mountUrl) {
      const bobCls = isHover ? 'exp-float' : 'exp-bob';
      out += `<image class="${bobCls}" href="${mountUrl}" x="${(px - 27).toFixed(1)}" y="${(py - 48).toFixed(1)}" width="54" height="62" style="image-rendering:pixelated${filt}"/>`;
    } else if (figUrl) {
      out += `<image class="exp-bob" href="${figUrl}" x="${(px - 19).toFixed(1)}" y="${(py - 32).toFixed(1)}" width="38" height="48" style="image-rendering:pixelated${filt}"/>`;
    } else {
      out += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="13" fill="#facc15" stroke="#111" stroke-width="2.5"/><text x="${px.toFixed(1)}" y="${(py + 5).toFixed(1)}" text-anchor="middle" font-size="14">🧑</text>`;
    }
    if (famUrl && !opts.ghost) {
      const fMode = FAM_ANIM[famId] || 'waddle';
      out += `<g class="fam-sh-${fMode}"><ellipse cx="${(px + 20).toFixed(1)}" cy="${(py + 14).toFixed(1)}" rx="6.5" ry="2.5" fill="#0005"/></g>`;
      out += `<g class="fam-${fMode}"><image href="${famUrl}" x="${(px + 9).toFixed(1)}" y="${(py - 8).toFixed(1)}" width="22" height="22" style="image-rendering:pixelated"/></g>`;
    }
    out += `</g>`;
    return out;
  }

  return { CCOLS, CROWS, HEART_C0, HEART_R0, EXP_ROWS_TXT, heartTileAt, subTileAt, ZONES, WATER_LABELS, SUB_PLACES, subPlaceAt, GATES, UNDERWORLD_LINKS, POIS, FLAVOUR_LANDMARKS, SEA_DETAILS, ROAMERS, ROADS, WEATHER_MODES, NOTICE_POOL, BIOME_GATE, zoneGateFor, hasWaterBetween, biomeAt, dailyWeather, weeklyBounties, roamingPos, renderPlayerToken, renderContinentSVG, mount, refresh };
})();
