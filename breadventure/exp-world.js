/* Breadventure Land — Act 2+ Expanded Continent Engine & World Data (Phase 1)
   Loaded alongside bland.js with ZERO changes to live Act 1 / Chapter 2 (Cakeland Island 0..19, 0..25).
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
    const jan1 = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
    const wk = Math.ceil((((dt - jan1) / 86400000) + jan1.getUTCDay() + 1) / 7);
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
    { id: 'NB-01', sci: 'bio', title: 'Floating Apples in the Shallows', desc: 'Three apples drifted south out of the Upside-Down Orchard. Fish them out before they turn blue.', reward: '+35 coins · Compost Rep' },
    { id: 'NB-02', sci: 'chem', title: 'Dry CuSO₄ Delivery', desc: 'Collect anhydrous white powder from the Shallows and reach Lab City before it rains.', reward: '+40 coins · Periodic Rep' },
    { id: 'NB-03', sci: 'phys', title: 'Clockfields Pendulum Drift', desc: 'Tock says the east windmill is running 0.4 s slow. Recalibrate its length.', reward: '+35 coins · Newtonian Rep' },
    { id: 'NB-04', sci: 'bio', title: 'Turgid Turnip Emergency', desc: 'Salty spray wilted 3 turnip crates in Osmosis Fjord. Soak them in pure water.', reward: '+35 coins · +1 Brew' },
    { id: 'NB-05', sci: 'chem', title: 'Fizzing Puddle Patrol', desc: 'Sweep 2 stray lithium pebbles off the Alkali Flats boardwalk before high tide.', reward: '+40 coins · Periodic Rep' },
    { id: 'NB-06', sci: 'phys', title: 'Echo Canyon Noise Complaint', desc: 'A rogue echo is correcting hikers\' units. Damp 2 canyon reflectors.', reward: '+35 coins · Newtonian Rep' },
    { id: 'NB-07', sci: 'bio', title: 'Over-Watered Fern Mop-Up', desc: 'Clear 2 soggy ferns flooding the Old Mini Greenhouse footpath.', reward: '+35 coins · Compost Rep' },
    { id: 'NB-08', sci: 'chem', title: 'Distilla\'s Boiling-Point Rush', desc: 'Deliver 2 flasks of fractional espresso from Shallows Café to Lab City warm.', reward: '+45 coins · +2 Mana Brew' },
    { id: 'NB-09', sci: 'phys', title: 'Bernie\'s Missing Spanner', desc: 'Magnetically unstick Scrap-Magnet Bernie\'s favourite spanner from the Lodestone Quarry.', reward: '+40 coins · Newtonian Rep' },
    { id: 'NB-10', sci: 'bio', title: 'Equilibrium Valley Spring Sample', desc: 'Bring a crystal-clear vial from the Equilibrium Valley waterfall to Granny Mycelia.', reward: '+35 coins · Full Heal' },
    { id: 'NB-11', sci: 'chem', title: 'Lab City Welcome Mat Spill', desc: 'Neutralise an acid drip outside Captains Till & Bell\'s Mall without overshooting pH 7.', reward: '+35 coins · Mall Discount' },
    { id: 'NB-12', sci: 'phys', title: 'Margin Inspection Dodging', desc: 'Deliver 3 un-highlighted revision sheets past a Margin Gremlin in The Syllabus.', reward: '+50 coins · +1 Charm' }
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
    { id: 'kevin', name: 'Kevin the Last Electron', role: 'Roaming · Static Hills ↔ Lab City', route: [[36,10],[34,12],[31,15],[33,13],[38,10],[40,11]], desc: 'Zips daily between Static Hills & Lab City looking for a welcoming outer shell (insists he is NOT one of those unruly Rogue Electrons back on Cakeland Island!).' },
    { id: 'examiner', name: 'The Lost Examiner', role: 'Roaming · Sublimation Crags', route: [[23,10],[25,11],[23,12],[19,10],[21,9]], desc: 'Took a wrong turn at Obsidian Pass 3 years ago and refuses to ask for directions because "maps weren\'t on the specification."' }
  ];
  function roamingPos(id, dateStr) {
    const r = ROAMERS.find(x => x.id === id);
    if (!r) return null;
    const k = dateStr || todayKey();
    const idx = Math.floor(strHash('roam:' + id + ':' + k) * r.route.length);
    const [c, row] = r.route[idx];
    return { c, r: row, npc: r };
  }

  /* ==================== 60×38 VARIED-GEOMETRY CONTINENT ==================== */
  function biomeAt(c, r) {
    if (r < 1 || r > 36 || c < 1 || c > 58) return 'sea';

    // Ruler-straight northern plateau for The Syllabus (1-hex Obsidian Pass at c=29, r=7 + Smugglers' Tunnel entrance at c=25, r=8!)
    if (r >= 2 && r <= 7 && c >= 20 && c <= 39) {
      if (r === 7 && c !== 29) return 'mtn';
      return 'crammer';
    }

    // Deep dramatic Osmosis Fjord inlet
    const fjordCenter = 27.5 + Math.sin(c * 0.42) * 1.4;
    if (c <= 16 && Math.abs(r - fjordCenter) < (c < 9 ? 2.4 : 1.5)) return 'sea';

    // Sweeping southern crescent Salt-Bay
    const bayDx = (c - 39) / 7.5, bayDy = (r - 36.5) / 5.2;
    if (bayDx * bayDx + bayDy * bayDy < 0.92) return 'sea';

    // Eastern sea-inlet & true 1-hex offshore treasure islets (surrounded by sea, reachable ONLY by Space Hopper!)
    if (c >= 51 && r >= 20 && r <= 21) return 'sea';
    if (c === 58 && r === 15) return 'magnetic';
    if ((c === 57 && r === 15) || (c === 58 && (r === 14 || r === 16))) return 'sea';
    if (c === 58 && r === 24) return 'prism';
    if ((c === 57 && (r === 23 || r === 24 || r === 25)) || (c === 58 && (r === 23 || r === 25))) return 'sea';
    // Fjord Cliff Alcove (reachable ONLY with Sentient Pogo Stick!)
    if (c === 17 && r === 27) return 'cliff';

    // Organic continent boundary with peninsulas
    const nx = (c - 29.5) / 27.8, ny = (r - 19.2) / 17.2;
    const peninBoost =
      (c > 44 && r >= 13 && r <= 20 ? -0.22 : 0) +
      (c > 45 && r >= 22 && r <= 27 ? -0.20 : 0) +
      (c < 14 && r >= 11 && r <= 21 ? -0.18 : 0) +
      (c < 14 && r >= 29 && r <= 33 ? -0.18 : 0);
    const coastNoise = (hash(Math.floor(c / 2), Math.floor(r / 2), 11) - 0.5) * 0.24 + Math.sin(c * 0.31) * 0.08 + Math.cos(r * 0.37) * 0.07;
    if (nx * nx + ny * ny + peninBoost + coastNoise > 1.05) return 'sea';

    // Bigger Great Inland Lake cradling untouched Live Cakeland Island (with southern sea outlet)
    const lx = (c - 29) / 8.2, ly = (r - 28.5) / 6.0;
    const inIsland = ((c - 29) / 5.4) ** 2 + ((r - 28.5) / 4.2) ** 2 <= 0.78;
    const inLakeRing = !inIsland && (lx * lx + ly * ly) <= 1.08;
    if (inLakeRing || (r >= 33 && Math.abs(c - 29) <= 1)) {
      if (r === 28 && c >= 21 && c <= 24) return 'bridge';    // Live (0,4) Broken Bridge
      if (r === 29 && c >= 34 && c <= 37) return 'gate_path'; // Live (18,7) Ancient Gate
      return 'lake';
    }
    if (inIsland) {
      if (Math.abs(c - 29) === 0 && r >= 25 && r <= 31) return (r === 27 || r === 30) ? 'bridge' : 'river';
      return 'heart';
    }

    // Impassable Northern Mountain Spine + 2 Real Rivers + The Equilibrium Valley (Rivendell!)
    if ((r === 8 && c >= 14 && c <= 42 && c !== 29 && c !== 25 && c !== 21) || (r === 7 && (c < 20 || c > 39) && c >= 14 && c <= 44)) return 'mtn';
    const glacialCol = Math.round(21 + Math.max(0, (r - 9) * 0.42) + Math.sin(r * 0.45) * 0.9);
    if (r >= 9 && r <= 23 && Math.abs(c - glacialCol) === 0) return (r === 13 || r === 18) ? 'bridge' : 'river';
    const brookRow = Math.round(23 + Math.sin(c * 0.4) * 0.8);
    if (c >= 12 && c <= 22 && Math.abs(r - brookRow) === 0) return (c === 16) ? 'bridge' : 'river';
    if (r >= 10 && r <= 14 && c >= 19 && c <= 24) return 'valley';

    // Interior ridges, cliffs & bog pools
    if (r === 13 && c >= 36 && c <= 49 && !(c >= 41 && c <= 42)) return 'mtn';
    if (c === 48 && r >= 22 && r <= 27 && r !== 24) return 'mtn';
    if (r === 28 && c >= 46 && c <= 55 && c !== 49) return 'cliff';
    if (c === 18 && r >= 15 && r <= 19 && r !== 17) return 'cliff';
    if ((c === 16 && r === 20) || (c === 17 && r === 21) || (c === 8 && r === 17)) return 'bog';

    const jx = c + (hash(c, r, 3) - 0.5) * 1.8, jy = r + (hash(c, r, 5) - 0.5) * 1.6;
    if (jy <= 13.5 && jx >= 13 && jx <= 33) return 'sublimation';
    if (jy <= 13.5 && jx > 33) return jx >= 43 ? 'orchard' : 'static';
    if (jy >= 13.5 && jy <= 22.5 && jx >= 23 && jx <= 35.5) return 'labcity';
    if (jy < 22.5 && jx < 13.5) return 'jungle';
    if (jy < 22.5 && jx < 23) return 'fungal';
    if (jy >= 22.5 && jx < 22) return 'osmosis';
    if (jy >= 13.5 && jy <= 21.8 && jx > 35.5 && jx <= 47.5) return 'clock';
    if (jy >= 12 && jy <= 21.8 && jx > 47.5) return 'magnetic';
    if (jy >= 21.8 && jy <= 28.2 && jx > 35.5 && jx <= 47.5) return 'shallows';
    if (jy >= 21.8 && jy <= 28.2 && jx > 47.5) return 'prism';
    if (jy > 28.2 && jx > 34 && jx <= 41.5) return 'oil';
    if (jy > 28.2 && jx > 41.5 && jx <= 47.5) return 'reef';
    if (jy > 28.2 && jx > 47.5) return 'echo';
    return 'labcity';
  }

  /* ==================== ZONES, PACING GATES & UNDERWORLD LOOPBACKS ==================== */
  const ZONES = [
    { id: 'heart', ring: 0, name: 'Cakeland Island (Live Act 1–2)', c: 28, r: 29, desc: 'Untouched 20×13 starter island inside the Great Inland Lake. Connects post-Crumbmaw via (0,4) Broken Bridge & (18,7) Ancient Gate.' },
    { id: 'labcity', ring: 1, name: 'Lab City (Town Hub)', c: 29, r: 18, desc: 'Breadventure Mall (Till & Bell), 4 Chapter Houses, Lost & Found, Weekly Noticeboard & the Cobblestone Leak bubbling up from the late-game Buried First Lab.' },
    { id: 'valley', ring: 1, name: 'The Equilibrium Valley', c: 21, r: 12, desc: 'Hidden Rivendell-style waterfall sanctuary where the Glacial River meets mossy foothills — bioluminescent bridges, First-Lab waterwheel & full-heal spring!' },
    { id: 'fungal', ring: 1, name: 'Deep Fungal Woods', c: 19, r: 18, desc: 'Compost Guildhall (Granny Mycelia & Bramble), Dormant Seed Vault, The Misplaced Mitochondrion & Moss-Brook.' },
    { id: 'shallows', ring: 1, name: 'Copper Sulphate Shallows', c: 42, r: 25, desc: 'Periodic League Hall (Baron Von Beaker, Chroma, Salty Pete), Distilla\'s Fractional Café & The Pentahydrate (blue in rain, white when dry!).' },
    { id: 'clock', ring: 1, name: 'Clockwork Clockfields', c: 42, r: 18, desc: 'Pendulum Windmill, Tock\'s Steed Tuning Bench, Grand Clocktower & The Late Mayor.' },
    { id: 'jungle', ring: 2, name: 'The Old Mini Greenhouse', c: 8, r: 16, desc: '300-foot feral jungle cape still stubbornly called "The Old Mini Greenhouse" — Dr. Moss, Shattered Terracotta Ruins & The Sunken Stoma.' },
    { id: 'osmosis', ring: 2, name: 'The Osmosis Fjord', c: 11, r: 29, desc: 'Deep coastal fjord — Semi-Permeable Lighthouse (Tide-Watcher Sal), Brine Barrel micro-shop, Wilted Celery, Plasmolysed Raisin & Sir Fluffington IV.' },
    { id: 'reef', ring: 2, name: 'The Alkali Flats', c: 44, r: 32, desc: 'Southern crescent Salt-Bay — Fizzing Lithium Pebbles, Tarnished Copper Pennies & The Halide Bullies (Chlorine & Bromine).' },
    { id: 'static', ring: 2, name: 'Static Hills & Upside-Down Orchard', c: 41, r: 9, desc: 'Patrolled by ROAMING Kevin the Last Electron! Voltage Spire, Fallen Apple Crater & Floating Picnic.' },
    { id: 'sublimation', ring: 2, name: 'The Sublimation Crags', c: 23, r: 10, desc: 'Dry-ice ridges north of Equilibrium Valley — Overdue Library Annex, Book-Drop & ROAMING Lost Examiner.' },
    { id: 'oil', ring: 2, name: 'The Cracking Oil-Fields', c: 39, r: 29, desc: 'Ancient buried-plankton hydrocarbon basins linking Bio & Chem (C4b) — Fractional Sloth & Passive-Aggressive Thermometer.' },
    { id: 'magnetic', ring: 3, name: 'The Magnetic Badlands', c: 53, r: 16, desc: 'Eastern headland — Lodestone Quarry (Scrap-Magnet Bernie), Sir Friction & The North-Pole Monolith.' },
    { id: 'prism', ring: 3, name: 'Prism Peaks', c: 53, r: 24, desc: 'Newtonians\' Rainbow Hall (Sir Isaac Pip & Mira), Stellar Observatory & Perpetual-Motion Golem.' },
    { id: 'echo', ring: 3, name: 'The Echo Canyons', c: 51, r: 31, desc: 'Whispering Amphitheatre (Hark the Unheard), Echo-Chamber Bat, Longitudinal Worm, Pedantic Echo & The Infinite Reverb.' },
    { id: 'crammer', ring: 3, name: 'The Syllabus', c: 29, r: 4, desc: 'Ruler-straight northern plateau — Beige Exam Hall (Lord Rote & Proctor Margin), Resit Shed, Margin Gremlins & The 90-Minute Invigilator.' }
  ];

  const GATES = [
    { id: 'G1W', c: 23, r: 28, type: 'hard', name: 'Exit (0,4): The Broken Bridge', req: 'Beat Crumbmaw / Free Professor Cake (Chapter 3)', desc: 'Professor Cake repairs the western bridge across the Great Inland Lake straight to Lab City.' },
    { id: 'G1E', c: 35, r: 29, type: 'hard', name: 'Exit (18,7): The Ancient Gate', req: 'Complete Chapter 2 Bosses', desc: 'Humming blue gate opening onto the eastern shore near Copper Sulphate Shallows.' },
    { id: 'G3', c: 13, r: 16, type: 'hard', name: 'Dense Bramble Wall', req: 'Compost Rank 2 Shears OR Overclocked Lawnmower steed', desc: 'Blocks The Old Mini Greenhouse until you can trim the feral undergrowth.' },
    { id: 'G4', c: 16, r: 23, type: 'hard', name: 'Brackish Sluice Gate', req: 'Beat The Misplaced Mitochondrion OR Sal\'s Osmosis Key', desc: 'Controls the tidal bridge down into Osmosis Fjord.' },
    { id: 'G5', c: 41, r: 30, type: 'soft', name: 'Fizzing Alkali Mist (Soft Gate)', req: 'Periodic Rank 2 Gear OR clear Great Neutralisation Spill (or brave hazard HP drain!)', desc: 'Pokémon-style soft barrier — daring players can chug brews and dash in early.' },
    { id: 'G6', c: 48, r: 16, type: 'hard', name: 'Granite Ridge Rockfall', req: 'Sentient Pogo Stick (F = kx leap) OR clear Fault-Line Passage dungeon', desc: 'Blocks the eastern Magnetic Badlands headland.' },
    { id: 'G7', c: 48, r: 24, type: 'hard', name: 'Broken Prism Switchbacks', req: 'Newtonians Rank 2 Tool OR 2 Stolen Units recovered', desc: 'Blocks the climb up to Prism Peaks & Echo Canyons.' },
    { id: 'G8', c: 29, r: 7, type: 'hard', name: 'The Over-Polite Turnstile (Obsidian Pass)', req: 'Guild Rank 3 Candidate Number OR sneak via Obsidian Smugglers\' Tunnel', desc: 'Apologises profusely while refusing entry into The Syllabus without Rank 3.' }
  ];

  const UNDERWORLD_LINKS = [
    { id: 'UW1', name: 'Glowshroom Grove ↔ Dormant Seed Vault', path: [[28,29],[23,24],[15,19]], req: 'Unlock from the Seed Vault surface side (Deep Fungal Woods)!' },
    { id: 'UW2', name: 'Crystal Gallery ↔ Anhydrous Cavern', path: [[28,29],[35,27],[40,24]], req: 'Unlock from Periodic HQ (Copper Sulphate Shallows)!' },
    { id: 'UW3', name: 'Underworld Deep Vault ↔ The Buried First Lab', path: [[28,29],[28,23],[28,19]], req: 'Act 3 Finale — unlocks once the 3 Guild Grand Tasks solve the Cobblestone Leak!' }
  ];

  const POIS = [
    { ly: 'place', c: 28, r: 29, ic: '🏠', name: 'The Cakelab (Live Start)', desc: 'Untouched live Act 1 base on Cakeland Island.' },
    { ly: 'place', c: 29, r: 18, ic: '🏛️', hubTab: 'guilds', name: 'Lab City · Mall & 4 Chapter Houses', desc: 'Central hub! Till & Bell\'s Mall, 4 Faction Chapter Houses, Weekly Noticeboard & Cobblestone Leak.' },
    { ly: 'place', c: 28, r: 19, ic: '🕳️', firstlab: true, name: 'Buried First Lab Hatch (Act 3 Finale)', desc: 'Beneath Lab City Fountain — M.A.R.V.-42, Half-Finished Lab Reports, Unattended Bunsens & Runaway Plasmids!' },
    { ly: 'place', c: 32, r: 19, ic: '🕊️', hubTab: 'pigeon', name: 'Barnaby\'s Perch & Lost-and-Found', desc: 'Pigeon Post fast-travel hub + daily lucky-dip Lost & Found micro-shop.' },
    { ly: 'place', c: 21, r: 12, ic: '🌿', spring: true, name: 'The Equilibrium Valley (Rivendell)', desc: 'Hidden waterfall sanctuary on the Glacial River — glowing footbridges, First-Lab waterwheel & full-heal spring!' },
    { ly: 'place', c: 19, r: 17, ic: '🍄', name: 'The Compost Guildhall', desc: 'Granny Mycelia & Bramble\'s toadstool greenhouse HQ.' },
    { ly: 'place', c: 15, r: 19, ic: '🚪', dun: 'seedvault', name: 'Dungeon v2: Dormant Seed Vault', desc: '3-node floors + unlocks Underworld Loopback Shortcut 1!' },
    { ly: 'place', c: 6, r: 14, ic: '🏺', dun: 'terracotta', name: 'Dungeon v2: Shattered Terracotta Ruins', desc: 'Giant cracked plant-pot ruins inside The Old Mini Greenhouse.' },
    { ly: 'place', c: 11, r: 30, ic: '🗼', shop: 'sal', name: 'Semi-Permeable Lighthouse & Brine Barrel', desc: 'Tide-Watcher Sal\'s micro-shop selling osmotic brews at the tip of Osmosis Fjord.' },
    { ly: 'place', c: 18, r: 10, ic: '📚', dun: 'overdue', name: 'Dungeon v2: Overdue Annex', desc: 'Frozen Spilled Stacks branch in Sublimation Crags.' },
    { ly: 'place', c: 19, r: 11, ic: '📮', shop: 'bookdrop', name: 'Micro-Shop: The Overdue Book-Drop', desc: 'Swap stray Pencil Case charms & First-Lab footnotes beside the Overdue Annex.' },
    { ly: 'place', c: 29, r: 4, ic: '🏫', name: 'The Syllabus · Beige Exam Hall', desc: 'Lord Rote & Proctor Margin\'s sterile examination hall.' },
    { ly: 'place', c: 34, r: 5, ic: '📝', dun: 'resit', name: 'Dungeon v2: Exam Hall Resit Shed', desc: 'Patrolled by Silent Invigilators, Margin Gremlins & Rogue Highlighted Paragraphs.' },
    { ly: 'place', c: 39, r: 17, ic: '⚙️', shop: 'tock', name: 'Pendulum Windmill & Tock\'s Steed Bench', desc: 'Tune your Steed for extra moves & terrain hops!' },
    { ly: 'place', c: 40, r: 24, ic: '🧪', shop: 'kiln', name: 'Periodic League Hall & Kiln Forge', desc: 'V3b Brick Labhouse & Twin Cylinders + Salt-Pan Kiln Forge micro-shop.' },
    { ly: 'place', c: 37, r: 26, ic: '☕', shop: 'distilla', name: 'Distilla\'s Fractional Espresso Café', desc: 'Boiling-point coffee brews bridging Shallows & Oil-Fields (C4b).' },
    { ly: 'place', c: 53, r: 24, ic: '🌈', name: 'The Newtonians\' Rainbow Hall', desc: 'Sir Isaac Pip & Prism-Maker Mira\'s rainbow-arched pendulum spire.' },
    { ly: 'place', c: 51, r: 31, ic: '🐸', name: 'Whispering Amphitheatre (Hark)', desc: 'Hark the Unheard\'s acoustic bowl in Echo Canyons.' },
    // Pathway Dungeons
    { ly: 'gate', c: 25, r: 8, ic: '⛏️', dun: 'obsidian', name: 'Pathway Dungeon: Obsidian Smugglers\' Tunnel', desc: '3-floor shortcut under Obsidian Wall bypassing the Over-Polite Turnstile into The Syllabus!' },
    { ly: 'gate', c: 46, r: 21, ic: '💎', dun: 'faultline', name: 'Pathway Dungeon: Fault-Line Passage', desc: 'Crystal cave linking Clockfields ↔ Prism Peaks under Granite Ridge.' },
    { ly: 'gate', c: 46, r: 30, ic: '📯', dun: 'pneumatic', name: 'Pathway Dungeon: First-Lab Pneumatic Tube', desc: '1,000-year-old brass delivery pipe linking Alkali Flats ↔ Echo Canyons.' },
    // Zone Bosses
    { ly: 'boss', c: 15, r: 15, ic: '⚡', boss: 'mito', name: 'BOSS: The Misplaced Mitochondrion', desc: 'Deep Fungal Woods (Bio) — aggressively respiring fallen logs & sandwiches into ATP.' },
    { ly: 'boss', c: 9, r: 17, ic: '🌱', boss: 'stoma', name: 'BOSS: The Sunken Stoma', desc: 'Old Mini Greenhouse (Bio) — inhales CO₂ and blasts high-pressure O₂ gusts.' },
    { ly: 'boss', c: 12, r: 31, ic: '🐦', boss: 'fluffington', name: 'BOSS: Sir Fluffington IV', desc: 'Osmosis Fjord (Bio) — sheep-sized over-bred prize pigeon attacking with immense dignity.' },
    { ly: 'boss', c: 25, r: 4, ic: '⏱️', boss: 'timer90', name: 'BOSS: The 90-Minute Invigilator', desc: 'The Syllabus — giant walking exam timer docking marks for not showing working.' },
    { ly: 'boss', c: 44, r: 18, ic: '🕰️', boss: 'mayor', name: 'BOSS: The Late Mayor', desc: 'Clockfields (Phys) — attacks speed up & slow down with wave frequency.' },
    { ly: 'boss', c: 55, r: 17, ic: '🧭', boss: 'compass', name: 'BOSS: The North-Pole Monolith', desc: 'Magnetic Badlands (Phys) — wildly spinning brass compass monolith.' },
    { ly: 'boss', c: 44, r: 25, ic: '💠', boss: 'pentahydrate', name: 'BOSS: The Pentahydrate', desc: 'Copper Sulphate Shallows (Chem) — blue titan in rain, white anhydrous powder when dry.' },
    { ly: 'boss', c: 55, r: 23, ic: '♾️', boss: 'perpetual', name: 'BOSS: Perpetual-Motion Golem', desc: 'Prism Peaks (Phys) — claims 110% efficiency until you expose wasted thermal heat.' },
    { ly: 'boss', c: 44, r: 31, ic: '☣️', boss: 'halides', name: 'BOSS: The Halide Bullies (Cl & Br)', desc: 'The Alkali Flats (Chem) — Group 7 displacement thugs.' },
    { ly: 'boss', c: 49, r: 30, ic: '🔊', boss: 'reverb', name: 'BOSS: The Infinite Reverb', desc: 'Echo Canyons (Phys) — eerie stone mouth echoing your own attacks 1 turn later.' },
    // Events & Treasure Coves
    { ly: 'event', c: 25, r: 22, ic: '❓', odd: 'bench', name: 'Oddity: Suspiciously Warm Bench', desc: 'High specific heat capacity; still warm from last Tuesday. Sit for +2 Mana!' },
    { ly: 'event', c: 31, r: 16, ic: '❓', odd: 'coatrack', name: 'Oddity: Unclaimed Lab Coat Rack', desc: 'Rummage 1,000-year-old pockets for stray Pencil Case charms or lore notes.' },
    { ly: 'event', c: 25, r: 12, ic: '❓', odd: 'signpost', name: 'Oddity: Slightly Tilted Signpost', desc: 'Four arrows all painted "PROBABLY NORTH."' },
    { ly: 'event', c: 44, r: 11, ic: '❓', odd: 'picnic', name: 'Oddity: The Floating Picnic', desc: 'Hovering cucumber sandwiches in Upside-Down Orchard (+5 HP!).' },
    { ly: 'event', c: 38, r: 22, ic: '❓', odd: 'cart', name: 'Oddity: Unlabelled Reagent Cart', desc: 'Three suspiciously clear bottles — test one with indicator for a free brew!' },
    { ly: 'event', c: 50, r: 29, ic: '❓', odd: 'echo', name: 'Oddity: The Pedantic Echo', desc: 'Corrects your units ("metres per second, actually!") and drops 10 coins.' },
    { ly: 'event', c: 58, r: 15, ic: '📦', cove: 'magstack', sci: 'phys', name: 'Treasure Cove: Magnetic Sea-Stack', desc: 'Hop 1 water tile with Gerald the Space Hopper for a Cursed Chest (+60c & +15 Phys Rep)!' },
    { ly: 'event', c: 58, r: 24, ic: '📦', cove: 'prismislet', sci: 'phys', name: 'Treasure Cove: Prism Islet', desc: 'Space-Hopper islet holding First-Lab Sticky Note #11 & optics loot (+60c & +15 Phys Rep)!' },
    { ly: 'event', c: 17, r: 27, ic: '📦', cove: 'fjordalcove', sci: 'bio', name: 'Treasure Cove: Fjord Cliff Alcove', desc: 'Sentient Pogo Stick cliff-leap alcove overlooking Osmosis Fjord (+60c & +15 Bio Rep)!' },
    // 9 Locked Round 9 Solo Den Mobs (3-Hex Rule!)
    { ly: 'boss', c: 10, r: 15, ic: '🐝', den: 'bee', name: 'Solo Den: The Pollinator Bouncer', desc: 'Old Mini Greenhouse (Bio B3a) · +25c & +15 Bio Rep.' },
    { ly: 'boss', c: 14, r: 24, ic: '🥬', den: 'celery', name: 'Solo Den: The Wilted Celery Stalk', desc: 'Osmosis Fjord (Bio B2d) · +25c & +15 Bio Rep.' },
    { ly: 'boss', c: 27, r: 19, ic: '🧬', den: 'plasmid', name: 'Solo Den: The Runaway Plasmid', desc: 'Lab City / First Lab (Bio B5c) · +25c & +15 Bio Rep.' },
    { ly: 'boss', c: 7, r: 19, ic: '🌿', den: 'fern', name: 'Solo Den: The Over-Watered Fern', desc: 'Old Mini Greenhouse (Bio B2e) · +25c & +15 Bio Rep.' },
    { ly: 'boss', c: 43, r: 30, ic: '🫧', den: 'lithium', name: 'Solo Den: The Fizzing Lithium Pebble', desc: 'Alkali Flats (Chem C2a) · +25c & +15 Chem Rep.' },
    { ly: 'boss', c: 42, r: 27, ic: '🪙', den: 'penny', name: 'Solo Den: The Tarnished Copper Penny', desc: 'Shallows / Alkali Flats (Chem C2d) · +25c & +15 Chem Rep.' },
    { ly: 'boss', c: 37, r: 11, ic: '🦡', den: 'badger', name: 'Solo Den: The Three-Coat Badger (α/β/γ)', desc: 'Static Hills (Phys P7c) · +25c & +15 Phys Rep.' },
    { ly: 'boss', c: 43, r: 20, ic: '📐', den: 'protractor', name: 'Solo Den: The Uncalibrated Protractor', desc: 'Clockfields / Prism (Phys P3b) · +25c & +15 Phys Rep.' },
    { ly: 'boss', c: 32, r: 5, ic: '📏', den: 'margin', name: 'Solo Den: The Margin Gremlin', desc: 'The Syllabus · +25c & +15 Phys/Syllabus Rep.' }
  ];

  const ROADS = [
    [[23,28],[20,26],[22,22],[26,20],[29,18]],
    [[35,29],[38,27],[40,24],[42,18]],
    [[29,18],[24,18],[19,17],[13,16],[8,16]],
    [[29,18],[25,15],[21,12],[23,10],[29,7],[29,4]],
    [[19,17],[16,22],[14,25],[12,30],[5,31]],
    [[29,18],[34,14],[38,9],[46,9]],
    [[29,18],[35,18],[39,17],[44,18],[49,17],[54,16]],
    [[29,18],[35,21],[40,24],[45,25],[49,24],[53,24]],
    [[40,24],[38,29],[38,32],[44,32],[51,31]]
  ];

  /* Hex cube distance & odd-r neighbours for real hex-by-hex walking & fog-of-war */
  const cube = (c, r) => { const x = c - (r - (r & 1)) / 2; return [x, r, -x - r]; };
  const hexDist = (a, b) => { const p = cube(a[0], a[1]), q = cube(b[0], b[1]); return Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2])); };
  const oddNb = (c, r) => { const o = r & 1; return [[c+1,r],[c+o,r+1],[c-1+o,r+1],[c-1,r],[c-1+o,r-1],[c+o,r-1]].filter(([x,y]) => x >= 0 && y >= 0 && x < CCOLS && y < CROWS); };
  const unkey = k => String(k || '23,28').split(',').map(Number);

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
      BL_SYS.syncFromCloud().then(updated => {
        if (_activeDraw) _activeDraw();
        if (updated && _activeCenter) {
          const pos = unkey(BL_SYS.load().at);
          _activeCenter(pos[0], pos[1]);
        }
      });
    }
    if (_activeDraw) _activeDraw();
  }

  /* ==================== INTERACTIVE 60×38 VIEWPORT RENDERER ==================== */
  function mount(containerEl, opts = {}) {
    const wx = dailyWeather(opts.date);
    const board = weeklyBounties(opts.date);
    const kevin = roamingPos('kevin', opts.date);
    const exam = roamingPos('examiner', opts.date);
    const layers = { place: true, boss: true, gate: true, event: true, roam: true };
    const isDev = (typeof location !== 'undefined' && /^staging--|^deploy-preview-|^localhost$|^127\.0\.0\.1$/.test(location.hostname));
    let zoom = isDev ? 'fit' : '1.4', fogOn = !isDev;

    containerEl.innerHTML = `
      <div style="background:#14131d;color:#fff;border:2px solid #111;font-family:Barlow,Arial,sans-serif;max-width:100%;overflow:hidden;box-sizing:border-box">
        <div style="padding:7px 10px;background:#1d1b29;border-bottom:1.5px solid #312e44;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between">
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
            <b style="font:900 18px/1 'Barlow Condensed',sans-serif;text-transform:uppercase;color:#facc15">Act 2+ Continent (60×38)</b>
            <span id="expHudStats" style="font-size:12.5px;color:#fef08a;font-weight:700"></span>
            <span style="font-size:12px;color:#cbd5e1">${wx.icon} <b>${wx.name}</b></span>
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center">
            <button type="button" class="btn" id="expHubBtn" style="padding:4px 8px;font-size:12px;background:#dcfce7;color:#14532d">🏛 Hub</button>
            <button type="button" class="btn" id="expChainsBtn" style="padding:4px 8px;font-size:12px;background:#ede9fe;color:#4c1d95">⛓️ Chains</button>
            <button type="button" class="btn" id="expLabBtn" style="padding:4px 8px;font-size:12px;background:#fee2e2;color:#7f1d1d">🕳️ Act 3</button>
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
            <button type="button" data-ly="event" style="padding:3px 7px;font:700 11.5px Barlow;border:1.5px solid #111;background:#facc15;color:#111;cursor:pointer">❓ Events</button>
            <button type="button" data-ly="roam" style="padding:3px 7px;font:700 11.5px Barlow;border:1.5px solid #111;background:#facc15;color:#111;cursor:pointer">👣 Roamers</button>
          </div>
        </div>
        <div id="expVp" style="width:100%;height:min(620px,74vh);overflow:auto;background:#4f9fd1;cursor:grab;user-select:none">
          <svg id="expSvg" viewBox="0 0 ${VB_W} ${VB_H}" width="${VB_W}" height="${VB_H}" style="display:block;background:#4f9fd1"></svg>
        </div>
        <div id="expInfo" style="padding:8px 12px;background:#fffdf5;color:#111;border-top:2px solid #111;font-size:13.5px">
          <b>Walk hex-by-hex!</b> Click any golden-outlined neighbouring hex to step there (1 move), click any nearby landmark/boss/dungeon, or toggle <b>👁️ Fog</b> to test exploration fog.
        </div>
      </div>
    `;

    const pal = {
      heart: '#9fcf6e', labcity: '#e7dfd1', fungal: '#4d8b55', jungle: '#65b867', osmosis: '#4fb3a5',
      valley: '#52c498', sublimation: '#dbeafe', crammer: '#e2e8f0', static: '#c4b5fd', orchard: '#95df9b',
      clock: '#e5c158', magnetic: '#b58663', shallows: wx.id === 'rain' ? '#38bdf8' : '#f1f5f9',
      prism: '#b79cf7', oil: '#64748b', reef: '#67c6eb', echo: '#df9547', mtn: '#8c96a4', cliff: '#a85a3a',
      river: '#64b3dd', lake: '#64b3dd', bog: '#4c8078', bridge: '#b45309', gate_path: '#818cf8'
    };

    const vp = containerEl.querySelector('#expVp');
    const svg = containerEl.querySelector('#expSvg');
    const info = containerEl.querySelector('#expInfo');
    const hudStats = containerEl.querySelector('#expHudStats');

    function isWalkableBiome(b, st) {
      if (['sea', 'lake', 'mtn', 'river'].includes(b)) return false;
      if (b === 'cliff') return !!(st && st.steeds && st.steeds.includes('pogo'));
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
      // Space Hopper ONLY hops across 1 water tile (sea/lake/river), NEVER over impassable mountains!
      const canHop = d === 2 && st.steeds.includes('hopper') && isWalkableBiome(b, st) && hasWaterBetween(cur, [c, r]);
      if (d !== 1 && !canHop) return;
      if (!isWalkableBiome(b, st)) {
        info.innerHTML = `<b>Blocked terrain (${b}):</b> Cannot walk here${b === 'cliff' ? ' without Sentient Pogo Stick!' : '.'}`;
        return;
      }
      // Enforce BOTH exact-hex AND zone-boundary Pacing Gates (impossible to walk around!)
      let softWarn = '';
      const gate = zoneGateFor(c, r);
      if (gate) {
        const gSt = BL_SYS.checkGate(gate.id, st);
        if (!gSt.open) {
          if (gate.type === 'hard') {
            info.innerHTML = `<b>🔒 BLOCKED by ${gate.name}:</b> ${gSt.why}`;
            return;
          }
          softWarn = ' · ⚠️ Fizzing Alkali Mist (−2 HP! Get Periodic Rank 2 to immunise!)';
          if (typeof ADV !== 'undefined' && ADV.S && typeof ADV.S.health === 'number') {
            ADV.S.health = Math.max(1, ADV.S.health - 2);
            try { if (ADV.save) ADV.save(); } catch (e) {}
            try { if (typeof BL !== 'undefined' && BL.uid && BL.saveMine) Promise.resolve(BL.saveMine({ health: ADV.S.health }, { healthDelta: -2, healthFloor: 1 })).catch(() => {}); } catch (e) {}
          }
        }
      }
      const isBogSlow = b === 'bog' && !(st.steeds || []).includes('bin');
      const freeChair = (st.activeSteed === 'chair' && (b === 'bridge' || b === 'gate_path')) || (st.activeClass === 'spring' && (b === 'cliff' || b === 'bridge'));
      const costMoves = freeChair ? 0 : isBogSlow ? 2 : 1;
      if (costMoves > 0 && BL_SYS.getMoves() < costMoves) {
        info.innerHTML = isBogSlow
          ? `<b>Sticky Bog!</b> Needs 2 moves to trudge through (or buy <b>Wheelie Bin with Ambitions</b> to glide across for 1 move!).`
          : `<b>Out of moves for today!</b> Come back tomorrow (or do a revision mission / equip a Steed) for more moves!`;
        return;
      }
      if (costMoves > 0) (BL_SYS.spendMoves ? BL_SYS.spendMoves(costMoves) : BL_SYS.spendMove());
      // Reload fresh state AFTER spendMove() so we never overwrite the decremented moves count!
      const nextSt = BL_SYS.load();
      const nextKey = c + ',' + r;
      nextSt.at = nextKey;
      if (!nextSt.visited.includes(nextKey)) nextSt.visited.push(nextKey);
      BL_SYS.save(nextSt);
      const stepNote = freeChair ? ' · 🪑 Swivel Chair free spin!' : isBogSlow ? ' · 🫧 Bog slow (−2 moves; Wheelie Bin ignores!)' : '';
      info.innerHTML = `<b>${canHop ? '🟠 Hopped' : 'Stepped'} to (${c},${r})</b> · Biome: <b>${b.toUpperCase()}</b> · Moves left: <b>${BL_SYS.getMoves()}</b>${stepNote}${softWarn}`;
      draw();
      const hit = POIS.find(p => p.c === c && p.r === r);
      if (hit) triggerPoi(hit);
    }

    function triggerPoi(p) {
      info.innerHTML = `<b>${p.ic} ${p.name}</b> — ${p.desc} <span style="color:#6b7280">(${p.c},${p.r})</span>`;
      if (p.cove && typeof BL_SYS !== 'undefined') {
        const res = BL_SYS.award({ coins: 60, sci: p.sci || 'phys', rep: 15, onceKey: 'cove:' + p.cove });
        info.innerHTML = res.ok
          ? `<b>📦 ${p.name} Looted!</b> +60 coins &amp; +15 Guild Rep${res.rankedUp || ''}!`
          : `<b>📦 ${p.name}:</b> Already looted today — come back tomorrow for a fresh tide!`;
        draw();
        return;
      }
      if (p.spring && typeof BL_SYS !== 'undefined') {
        const res = BL_SYS.award({ coins: 0, onceKey: 'valley_spring' });
        if (res.ok) {
          BL_SYS.addMoves(2);
          let manaNote = '';
          if (BL_SYS.load().activeClass === 'barista' && typeof ADV !== 'undefined' && ADV.S && typeof ADV.S.mana === 'number') {
            const cap = (ADV.stats && ADV.stats().mana) || 20;
            ADV.S.mana = Math.min(cap, ADV.S.mana + 3);
            try { if (ADV.save) ADV.save(); } catch (e) {}
            try { if (typeof BL !== 'undefined' && BL.uid && BL.saveMine) Promise.resolve(BL.saveMine({ mana: ADV.S.mana })).catch(() => {}); } catch (e) {}
            manaNote = ' &amp; <b>+3 Mana</b> (Bunsen Barista)';
          }
          info.innerHTML = `<b>🌿 Equilibrium Valley Spring!</b> You drink from the glowing Rivendell waterfall — <b>+2 Bonus Moves</b>${manaNote} restored!`;
          draw();
        } else {
          info.innerHTML = `<b>🌿 Equilibrium Valley Spring:</b> Already refreshed at the spring today — enjoy the bioluminescent view!`;
        }
        return;
      }
      if (!hubPanel) return;
      if (p.hubTab && typeof BL_SYS !== 'undefined') {
        hubPanel.hidden = false;
        BL_SYS.renderHub(hubPanel, p.hubTab, draw, jumpZone);
      } else if (p.firstlab && typeof BL_END !== 'undefined') BL_END.openFirstLab(hubPanel, draw);
      else if (p.boss && typeof BL_END !== 'undefined') BL_END.openBoss(p.boss, hubPanel, draw);
      else if (p.den && typeof BL_END !== 'undefined') BL_END.openDen(p.den, hubPanel, draw);
      else if (typeof BL_DUN !== 'undefined') {
        if (p.dun) BL_DUN.openDungeon(p.dun, hubPanel, () => draw());
        else if (p.shop) BL_DUN.openShop(p.shop, hubPanel, draw);
        else if (p.odd) BL_DUN.openOddity(p.odd, hubPanel, draw);
      }
    }

    function draw() {
      const st = (typeof BL_SYS !== 'undefined') ? BL_SYS.load() : { at: '23,28', visited: ['23,28'], steeds: [] };
      const cur = unkey(st.at);
      const visPts = (st.visited || ['23,28']).map(unkey);
      const sight = (st.charms && st.charms.includes('ruler')) ? 3 : 2;
      const isVis = (c, r) => !fogOn || visPts.some(p => hexDist(p, [c, r]) <= sight);
      if (hudStats && typeof BL_SYS !== 'undefined') {
        hudStats.textContent = `🪙 ${BL_SYS.getCoins()}c · 👣 ${BL_SYS.getMoves()} moves · 📍 (${cur[0]},${cur[1]})`;
      }

      let sea = `<rect width="${VB_W}" height="${VB_H}" fill="#4f9fd1"/>`, rims = '', land = '', coast = '', decor = '', roads = '', markers = '', labels = '';
      const poiSet = new Set(POIS.map(p => p.c + ',' + p.r));
      const hasStudio = typeof window !== 'undefined' && !!window.BV_STUDIO;
      const isWaterB = bm => bm === 'sea' || bm === 'lake' || bm === 'river';
      for (let r = 0; r < CROWS; r++) {
        for (let c = 0; c < CCOLS; c++) {
          const b = biomeAt(c, r); if (b === 'sea') continue;
          const [x, y] = hPos(c, r), seen = isVis(c, r), dCur = hexDist(cur, [c, r]);
          const adj = dCur === 1 && isWalkableBiome(b, st);
          const hop = !adj && dCur === 2 && st.steeds && st.steeds.includes('hopper') && isWalkableBiome(b, st) && hasWaterBetween(cur, [c, r]);
          const col = seen ? (pal[b] || '#9fcf6e') : '#dfe4ea';
          if (seen && !isWaterB(b) && b !== 'bog') {
            const c0 = hCorner(x, y, 0, HR + 0.4), c1 = hCorner(x, y, 1, HR + 0.4), c2 = hCorner(x, y, 2, HR + 0.4), c3 = hCorner(x, y, 3, HR + 0.4);
            const lift = b === 'mtn' ? 8 : b === 'cliff' ? 7 : 4.5;
            rims += `<polygon pointer-events="none" points="${c0[0].toFixed(1)},${c0[1].toFixed(1)} ${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${c3[0].toFixed(1)},${c3[1].toFixed(1)} ${c3[0].toFixed(1)},${(c3[1]+lift).toFixed(1)} ${c2[0].toFixed(1)},${(c2[1]+lift).toFixed(1)} ${c1[0].toFixed(1)},${(c1[1]+lift).toFixed(1)} ${c0[0].toFixed(1)},${(c0[1]+lift).toFixed(1)}" fill="${shadeHex(col, -0.24)}" stroke="#1b1b1f88" stroke-width="0.6"/>`;
          }
          const jit = seen ? (hash(c, r, 7) - 0.5) * (b === 'crammer' || b === 'lake' || b === 'river' ? 0.02 : 0.07) : (hash(c, r, 9) - 0.5) * 0.03;
          land += `<polygon data-hex="${c},${r}" points="${hPts(x, y, HR + 0.4)}" fill="${shadeHex(col, jit)}" stroke="${adj ? '#facc15' : hop ? '#fb923c' : seen ? '#1b1b1f33' : '#cbd5e1'}" stroke-width="${adj || hop ? '2.6' : '0.75'}" style="${adj || hop ? 'cursor:pointer' : ''}"/>`;
          if (seen && !isWaterB(b) && b !== 'bridge' && b !== 'gate_path') {
            const o = r & 1, dirs = [[c+1,r],[c+o,r+1],[c-1+o,r+1],[c-1,r],[c-1+o,r-1],[c+o,r-1]];
            for (let d = 0; d < 6; d++) {
              const nbB = biomeAt(dirs[d][0], dirs[d][1]);
              if (nbB === 'sea' || nbB === 'lake') {
                const a = hCorner(x, y, d), b2 = hCorner(x, y, (d + 1) % 6);
                coast += `<line pointer-events="none" x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b2[0].toFixed(1)}" y2="${b2[1].toFixed(1)}" stroke="#f1e2b4" stroke-width="3.6" stroke-linecap="round"/>`;
              }
            }
          }
          if (seen && b === 'mtn') {
            land += `<polygon pointer-events="none" points="${x.toFixed(1)},${(y-13).toFixed(1)} ${(x-11).toFixed(1)},${(y+7).toFixed(1)} ${(x+11).toFixed(1)},${(y+7).toFixed(1)}" fill="#64748b" stroke="#1b1b1f" stroke-width="1.2"/><polygon pointer-events="none" points="${x.toFixed(1)},${(y-13).toFixed(1)} ${(x-4.5).toFixed(1)},${(y-5).toFixed(1)} ${(x+4.5).toFixed(1)},${(y-5).toFixed(1)}" fill="#f8fafc"/>`;
          } else if (seen && b === 'bridge') {
            land += `<rect pointer-events="none" x="${(x - 13).toFixed(1)}" y="${(y - 5).toFixed(1)}" width="26" height="10" rx="2" fill="#b45309" stroke="#1b1b1f" stroke-width="1.3"/><line pointer-events="none" x1="${(x - 11).toFixed(1)}" y1="${(y - 3).toFixed(1)}" x2="${(x + 11).toFixed(1)}" y2="${(y - 3).toFixed(1)}" stroke="#fde68a" stroke-width="1.2"/>`;
          } else if (seen && hasStudio && !poiSet.has(c + ',' + r) && hash(c, r, 17) < 0.24) {
            const dk = b === 'shallows' ? (wx.id === 'rain' ? 'sc_cu_blue' : 'sc_cu_white')
              : b === 'fungal' || b === 'jungle' || b === 'valley' || b === 'heart' ? 'tree_o'
              : b === 'orchard' ? 'sc_floatapple' : b === 'static' ? 'sc_sparkbush'
              : b === 'sublimation' ? 'sc_dryice' : b === 'magnetic' ? 'sc_magpole'
              : b === 'echo' ? 'sc_tuning' : b === 'reef' ? 'sc_alkali' : '';
            const dsrc = dk ? window.BV_STUDIO.mini(dk) : '';
            if (dsrc) decor += `<image pointer-events="none" href="${dsrc}" x="${(x - 11).toFixed(1)}" y="${(y - 12).toFixed(1)}" width="22" height="22" style="image-rendering:pixelated" opacity=".9"/>`;
          }
        }
      }
      ROADS.forEach(p => {
        for (let i = 0; i < p.length - 1; i++) {
          const [c1, r1] = p[i], [c2, r2] = p[i + 1];
          if (fogOn && (!isVis(c1, r1) || !isVis(c2, r2))) continue;
          const [x1, y1] = hPos(c1, r1), [x2, y2] = hPos(c2, r2);
          roads += `<line pointer-events="none" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#78350f" stroke-width="6.5" stroke-linecap="round" opacity=".55"/><line pointer-events="none" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#fef08a" stroke-width="3" stroke-linecap="round" stroke-dasharray="7 5"/>`;
        }
      });
      if (layers.gate) {
        UNDERWORLD_LINKS.forEach((u, idx) => {
          const unlocked = (u.id === 'UW1' && (st.questsDone || []).includes('uw1'))
            || (u.id === 'UW2' && ((st.guilds && st.guilds.chem >= 2) || (st.bossesDefeated || []).includes('pentahydrate')))
            || (u.id === 'UW3' && (st.firstLabStage || 0) >= 2);
          if (fogOn && !unlocked) return;
          const pts = u.path.map(([c, r]) => hPos(c, r).map(v => v.toFixed(1)).join(',')).join(' ');
          roads += `<g style="cursor:pointer" data-uw="${idx}"><polyline points="${pts}" fill="none" stroke="${unlocked ? '#4c1d95' : '#1e1b4b'}" stroke-width="8" stroke-linecap="round" opacity="${unlocked ? '.85' : '.45'}"/><polyline points="${pts}" fill="none" stroke="${unlocked ? '#34d399' : '#c084fc'}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="5 6"/></g>`;
        });
        GATES.forEach((g, idx) => {
          if (fogOn && !isVis(g.c, g.r)) return;
          const [x, y] = hPos(g.c, g.r);
          const gst = (typeof BL_SYS !== 'undefined') ? BL_SYS.checkGate(g.id, st) : { open: false };
          const col = gst.open ? '#16a34a' : g.type === 'soft' ? '#f59e0b' : '#dc2626';
          markers += `<g style="cursor:pointer" data-gate="${idx}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="14" fill="${col}" stroke="#111" stroke-width="2"/><text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}" text-anchor="middle" font-size="14">${gst.open ? '🔓' : '🔒'}</text></g>`;
        });
      }
      POIS.forEach((p, idx) => {
        if (!layers[p.ly] || !isVis(p.c, p.r)) return;
        const [x, y] = hPos(p.c, p.r);
        const sp = hasStudio && window.BV_STUDIO.poiSprite ? window.BV_STUDIO.poiSprite(p) : null;
        if (sp && sp.src) {
          markers += `<g style="cursor:pointer" data-poi="${idx}"><title>${p.name}</title><ellipse cx="${x.toFixed(1)}" cy="${(y + sp.sz * 0.34).toFixed(1)}" rx="${(sp.sz * 0.34).toFixed(1)}" ry="4.5" fill="#0006"/><image href="${sp.src}" x="${(x - sp.sz / 2).toFixed(1)}" y="${(y - sp.sz / 2 - 4).toFixed(1)}" width="${sp.sz}" height="${sp.sz}" style="image-rendering:pixelated"/></g>`;
        } else {
          const bg = p.den ? '#0284c7' : p.ly === 'boss' ? '#991b1b' : p.ly === 'event' ? '#facc15' : p.ly === 'gate' ? '#7c3aed' : '#111827';
          markers += `<g style="cursor:pointer" data-poi="${idx}"><title>${p.name}</title><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${p.ly === 'event' || p.den ? 12 : 15}" fill="${bg}" stroke="#fff" stroke-width="1.8"/><text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}" text-anchor="middle" font-size="${p.ly === 'event' || p.den ? 13 : 16}">${p.ic}</text></g>`;
        }
      });
      if (layers.roam) {
        [kevin, exam].filter(Boolean).forEach((rm, idx) => {
          if (!isVis(rm.c, rm.r)) return;
          const [x, y] = hPos(rm.c, rm.r);
          const rsrc = hasStudio && window.BV_STUDIO.roamerSprite ? window.BV_STUDIO.roamerSprite(rm.npc.id) : '';
          markers += rsrc
            ? `<g style="cursor:pointer" data-roam="${idx}"><title>${rm.npc.name}</title><ellipse cx="${x.toFixed(1)}" cy="${(y + 15).toFixed(1)}" rx="13" ry="4.5" fill="#0007"/><image href="${rsrc}" x="${(x - 19).toFixed(1)}" y="${(y - 28).toFixed(1)}" width="38" height="46" style="image-rendering:pixelated"/></g>`
            : `<g style="cursor:pointer" data-roam="${idx}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15" fill="#0ea5e9" stroke="#fef08a" stroke-width="2.4"/><text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}" text-anchor="middle" font-size="15">👣</text></g>`;
        });
      }
      // Live Player Pixel Avatar on current hex!
      {
        const [px, py] = hPos(cur[0], cur[1]);
        let figUrl = '';
        try { if (typeof PIXEL !== 'undefined' && typeof ADV !== 'undefined') figUrl = PIXEL.figure(ADV.eq(), ADV.look()); } catch (e) {}
        markers += figUrl
          ? `<g pointer-events="none"><ellipse cx="${px.toFixed(1)}" cy="${(py + 12).toFixed(1)}" rx="13" ry="5" fill="#0007"/><image href="${figUrl}" x="${(px - 19).toFixed(1)}" y="${(py - 32).toFixed(1)}" width="38" height="48" style="image-rendering:pixelated"/></g>`
          : `<g pointer-events="none"><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="13" fill="#facc15" stroke="#111" stroke-width="2.5"/><text x="${px.toFixed(1)}" y="${(py + 5).toFixed(1)}" text-anchor="middle" font-size="14">🧑</text></g>`;
      }
      ZONES.forEach(z => {
        if (fogOn && !isVis(z.c, z.r)) return;
        const [x, y] = hPos(z.c, z.r);
        const disp = z.name.split(' (')[0];
        const w = Math.max(118, disp.length * 7.4 + 20);
        labels += `<g pointer-events="none" data-zone="${z.id}"><rect x="${(x - w / 2).toFixed(1)}" y="${(y + 17).toFixed(1)}" width="${w.toFixed(1)}" height="20" rx="4" fill="#111111dd" stroke="${z.id === 'valley' ? '#34d399' : z.id === 'labcity' ? '#fb923c' : '#facc15'}" stroke-width="1.4"/><text x="${x.toFixed(1)}" y="${(y + 31).toFixed(1)}" text-anchor="middle" fill="#fff" font-family="Barlow Condensed,sans-serif" font-weight="900" font-size="12.5">${disp.toUpperCase()}</text></g>`;
      });
      svg.innerHTML = sea + rims + land + coast + decor + roads + markers + labels;

      svg.querySelectorAll('[data-hex]').forEach(el => el.onclick = () => {
        if (didDrag) return;
        const [hc, hr] = el.dataset.hex.split(',').map(Number);
        stepTo(hc, hr);
      });
      svg.querySelectorAll('[data-poi]').forEach(el => el.onclick = () => {
        if (didDrag) return;
        const p = POIS[+el.dataset.poi]; if (!p) return;
        const g = zoneGateFor(p.c, p.r);
        if ((!isDev || fogOn) && g && g.type === 'hard' && typeof BL_SYS !== 'undefined' && !BL_SYS.checkGate(g.id, st).open) {
          info.innerHTML = `<b>🔒 ${p.name} is behind ${g.name}:</b> ${BL_SYS.checkGate(g.id, st).why}`;
          return;
        }
        const needStand = !!(p.cove || p.spring);
        const maxDist = needStand ? 0 : 1;
        const dHere = hexDist(cur, [p.c, p.r]);
        if ((isDev && !fogOn) || dHere <= maxDist) triggerPoi(p);
        else if (needStand && (dHere === 1 || (dHere === 2 && st.activeSteed === 'hopper'))) stepTo(p.c, p.r);
        else info.innerHTML = `<b>${p.ic} ${p.name}</b> — ${needStand ? 'Step onto this hex' : 'Walk right up next to it (distance ≤ 1)'} to interact!`;
      });
      svg.querySelectorAll('[data-gate]').forEach(el => el.onclick = () => {
        if (didDrag) return;
        const g = GATES[+el.dataset.gate]; if (!g) return;
        const gst = (typeof BL_SYS !== 'undefined') ? BL_SYS.checkGate(g.id) : { open: false, why: g.req };
        if ((gst.open || g.type === 'soft') && hexDist(cur, [g.c, g.r]) === 1) { stepTo(g.c, g.r); return; }
        info.innerHTML = `<b>${gst.open ? '🔓 UNLOCKED' : '🔒 LOCKED'}: ${g.name}</b> (${g.type.toUpperCase()} GATE) — <b>Status:</b> ${gst.why} ${g.desc}`;
      });
      svg.querySelectorAll('[data-uw]').forEach(el => el.onclick = () => {
        if (didDrag) return;
        const u = UNDERWORLD_LINKS[+el.dataset.uw]; if (!u || typeof BL_SYS === 'undefined') return;
        const curS = BL_SYS.load(), pos = unkey(curS.at);
        const unlocked = (u.id === 'UW1' && (curS.questsDone || []).includes('uw1'))
          || (u.id === 'UW2' && ((curS.guilds && curS.guilds.chem >= 2) || (curS.bossesDefeated || []).includes('pentahydrate')))
          || (u.id === 'UW3' && (curS.firstLabStage || 0) >= 2);
        if (!unlocked) { info.innerHTML = `<b>🔒 Underworld Shortcut Locked (${u.name}):</b> ${u.req}`; return; }
        const a = u.path[0], b = u.path[u.path.length - 1];
        const nearA = hexDist(pos, a) <= 2, nearB = hexDist(pos, b) <= 2;
        if (!nearA && !nearB && !(isDev && !fogOn)) {
          info.innerHTML = `<b>🚇 ${u.name} (UNLOCKED!):</b> Stand near either entrance (${a[0]},${a[1]}) or (${b[0]},${b[1]}) and click this tunnel for free 0-move travel!`;
          return;
        }
        const dest = nearA ? b : a, dk = dest[0] + ',' + dest[1];
        curS.at = dk; if (!curS.visited.includes(dk)) curS.visited.push(dk);
        BL_SYS.save(curS); draw(); applyZoom(zoom, dest[0], dest[1]);
        info.innerHTML = `<b>🚇 Travelled Underworld Shortcut (${u.name}) to (${dest[0]},${dest[1]}) for 0 moves!</b>`;
      });
      svg.querySelectorAll('[data-roam]').forEach(el => el.onclick = () => {
        if (didDrag) return;
        const rm = [kevin, exam][+el.dataset.roam]; if (!rm) return;
        if ((isDev && !fogOn) || hexDist(cur, [rm.c, rm.r]) <= 1) {
          if (typeof BL_END !== 'undefined' && BL_END.openRoamer && hubPanel) BL_END.openRoamer(rm, hubPanel, draw);
          else info.innerHTML = `<b>👣 ROAMING TODAY (${rm.c},${rm.r}): ${rm.npc.name}</b> — ${rm.npc.desc}`;
        } else {
          info.innerHTML = `<b>👣 ROAMING TODAY (${rm.c},${rm.r}): ${rm.npc.name}</b> — Walk right up next to them (distance ≤ 1) for a +35c roaming encounter! ${rm.npc.desc}`;
        }
      });
      svg.querySelectorAll('[data-zone]').forEach(el => el.onclick = () => {
        const z = ZONES.find(x => x.id === el.dataset.zone); if (!z) return;
        info.innerHTML = `<b>${z.name}</b> (Ring ${z.ring}) — ${z.desc}`;
      });
    }

    function applyZoom(zMode, fc, fr) {
      zoom = zMode;
      const vw = vp.clientWidth || 1200;
      const sc = zMode === 'fit' ? Math.max(0.52, vw / VB_W) : parseFloat(zMode);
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
      if (typeof BL_SYS !== 'undefined') {
        const s = BL_SYS.load();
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
    const devBtn = containerEl.querySelector('#expDevBtn');
    if (devBtn && typeof BL_SYS !== 'undefined') devBtn.onclick = () => {
      BL_SYS.addMoves(5);
      BL_SYS.award({ coins: 100 });
      draw();
      info.innerHTML = `<b>🛠 Staging Test Boost:</b> +5 moves &amp; +100 coins added!`;
    };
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
        info.innerHTML = `<b>📋 Weekly Noticeboard (${board.week} · Zero-Admin Auto-Rotation):</b> ` +
          board.items.map(b => `<b>${b.title}</b> (${b.reward})`).join(' &nbsp;|&nbsp; ');
      }
    };
    const backBtn = containerEl.querySelector('#expBackBtn');
    if (backBtn && opts.onBack) backBtn.onclick = opts.onBack;

    let down = false, didDrag = false, sx = 0, sy = 0, sl = 0, st = 0;
    const onMove = e => {
      if (!down) return;
      if (Math.hypot(e.clientX - sx, e.clientY - sy) > 5) didDrag = true;
      vp.scrollLeft = sl - (e.clientX - sx); vp.scrollTop = st - (e.clientY - sy);
    };
    const onUp = () => { down = false; setTimeout(() => { didDrag = false; }, 0); };
    const onKey = e => { if (e.key === 'Escape' && hubPanel && !hubPanel.hidden) hubPanel.hidden = true; };
    if (containerEl._expCleanup) containerEl._expCleanup();
    vp.addEventListener('mousedown', e => { if (e.target.closest('[data-poi],[data-gate],[data-roam],[data-zone],[data-uw]')) return; down = true; didDrag = false; sx = e.clientX; sy = e.clientY; sl = vp.scrollLeft; st = vp.scrollTop; });
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('keydown', onKey);
    containerEl._expCleanup = () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); window.removeEventListener('keydown', onKey); };

    const startPos = (typeof BL_SYS !== 'undefined') ? unkey(BL_SYS.load().at) : [23, 28];
    _activeDraw = draw;
    _activeCenter = (fc, fr) => applyZoom(zoom, fc, fr);
    draw();
    applyZoom(zoom, startPos[0], startPos[1]);
    if (typeof BL_SYS !== 'undefined' && BL_SYS.syncFromCloud) {
      BL_SYS.syncFromCloud().then(updated => {
        if (updated) {
          draw();
          const p = unkey(BL_SYS.load().at);
          applyZoom(zoom, p[0], p[1]);
        }
      });
    }
  }

  return { CCOLS, CROWS, ZONES, GATES, UNDERWORLD_LINKS, POIS, ROAMERS, ROADS, WEATHER_MODES, NOTICE_POOL, BIOME_GATE, zoneGateFor, hasWaterBetween, biomeAt, dailyWeather, weeklyBounties, roamingPos, mount, refresh };
})();
