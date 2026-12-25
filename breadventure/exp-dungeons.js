/* Breadventure Land — Phase 3: Dungeons v2 (3-Node Floors), 5 Zone Micro-Shops, Roadside Oddities & Sticky Notes
   100% Edexcel IGCSE Double Award (4SD0). Pulls live questions directly from window.QUESTIONS when available. */
const BL_DUN = (() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nuc = h => String(h || '').replace(/<span class="nuc"><sup>(.*?)<\/sup><sub>(.*?)<\/sub>/g, '<span class="nuc"><span class="ns"><i>$1</i><i>$2</i></span>');

  /* ==================== DUNGEONS V2 (3-NODE FLOOR LOOP) ==================== */
  const DUNGEONS = {
    seedvault: {
      id: 'seedvault', name: 'The Dormant Seed Vault', zone: 'Deep Fungal Woods', sci: 'b', coins: 60, drop: 'sporeboots', reward: '+60 coins · Mycelium Spore-Stompers · Unseals the Glowshroom Grove tunnel!',
      unlockQuest: 'uw1',
      engine: { mode: 'grid5', tag: 'UNDERGROUND VAULT', bg: '#14261c', cell: '#1e3a2b', wall: '#365314', wallIc: '🍄', guardIc: '🦠', guardName: 'Spore Sentinel', keyName: 'Germination Key', exitName: 'Vault Hatch', floors: ['Root Airlock', 'Dormant Seed Chamber'] },
      choice: {
        title: 'Deep Chamber · The Humid Control Console',
        prompt: 'A 1,000-year-old brass thermostat hums nervously. A sticky note on it reads: "DO NOT SET ABOVE 45 °C — ENZYMES GET DRAMATIC."',
        opts: [
          { lbl: 'Set to 25 °C & mist with pure water', out: 'Optimal germination conditions! A tray of glowing First-Lab oats pops open (+15 bonus coins!).', bonusCoins: 15 },
          { lbl: 'Tap the glass politely and compliment its wiring', out: 'The console purrs and prints out First-Lab Sticky Note #2 (+10 bonus coins!).', bonusCoins: 10, note: 2 }
        ]
      }
    },
    terracotta: {
      id: 'terracotta', name: 'Shattered Terracotta Ruins', zone: 'The Old Mini Greenhouse', sci: 'b', coins: 65, drop: 'solarcloak', reward: '+65 coins · Chloroplast Solar Cloak · Guard Cell Pass!',
      unlockQuest: 'terracotta',
      engine: { mode: 'delve', tag: 'DELVE RUINS', bg: '#2c1810', cell: '#452418', wall: '#9a3412', wallIc: '🏺', guardIc: '🌿', guardName: 'Guard-Cell Golem', ropeIc: '🪢', ropeName: 'Vine Rope', exitName: 'Sunlit Stairs', floors: ['Cracked Clay Courtyard', 'Basil Canopy Tier'] },
      choice: {
        title: 'Deep Chamber · The Giant Plastic Label',
        prompt: 'You climb past a 40-foot faded plastic plant label reading "BASIL? (PLEASE WATER TUESDAYS)". Two exhausted guard cells are arguing beside a cracked pot.',
        opts: [
          { lbl: 'Angle a sunbeam onto the guard cells', out: 'They absorb water by osmosis, become turgid, and swing the stoma gate wide open (+20 bonus coins!).', bonusCoins: 20 },
          { lbl: 'Offer them a sip from your canteen', out: 'They thank you profusely and hand you Sticky Note #5 (+10 bonus coins!).', bonusCoins: 10, note: 5 }
        ]
      }
    },
    overdue: {
      id: 'overdue', name: 'The Overdue Annex', zone: 'Sublimation Crags', sci: 'c', coins: 65, drop: 'clearbeaker', reward: '+65 coins · Beaker of Suspiciously Clear Liquid · Librarian Receipt!',
      unlockQuest: 'overdue',
      engine: { mode: 'grid5', tag: 'RESTRICTED ARCHIVE', bg: '#0f1f2e', cell: '#172e44', wall: '#334155', wallIc: '📚', guardIc: '🌫️', guardName: 'Sublimation Spectre', keyName: 'Library Card', exitName: 'Returns Chute', floors: ['Frosted Stacks', 'Restricted Archive'] },
      choice: {
        title: 'Deep Chamber · The Frozen Returns Slot',
        prompt: 'A solid block of dry ice is wedged in the library returns chute, sublimating straight into cold white mist.',
        opts: [
          { lbl: 'Wait patiently for it to sublime completely', out: 'No messy puddle left behind! A 1,000-year-old overdue slip & Sticky Note #6 float out (+15 bonus coins!).', bonusCoins: 15, note: 6 },
          { lbl: 'Gently warm the brass chute with a hand-warmer', out: 'The dry ice vanishes in a dramatic theatre-fog puff (+10 bonus coins!).', bonusCoins: 10 }
        ]
      }
    },
    resit: {
      id: 'resit', name: 'Exam Hall Annex B (The Resit Shed)', zone: 'The Syllabus', sci: 'p', repGuild: 'rote', coins: 80, drop: 'exogloves', reward: '+80 coins · Gloves of Exothermic Clapping · Margin Pass!',
      unlockQuest: 'resit',
      engine: { mode: 'grid5', tag: 'EXAM HALL ANNEX', bg: '#272018', cell: '#3a3024', wall: '#78350f', wallIc: '🪑', guardIc: '📝', guardName: 'Margin Gremlin', keyName: 'Candidate Slip', exitName: 'Exam Exit', floors: ['Row A–D Aisles', 'Chief Invigilator Vault'] },
      choice: {
        title: 'Deep Chamber · The Squeaky Floorboard',
        prompt: 'A Silent Invigilator glides past row 4. A Rogue Highlighted Paragraph (every single word neon yellow) blocks the aisle.',
        opts: [
          { lbl: 'Show your working neatly on scrap paper', out: 'The Invigilator gives a microscopic nod of approval and steps aside (+20 bonus coins!).', bonusCoins: 20 },
          { lbl: 'Tiptoe strictly 3 cm inside the pink margin', out: 'The Margin Gremlin has zero grounds to complain — you spot Sticky Note #14 (+10 bonus coins!).', bonusCoins: 10, note: 14 }
        ]
      }
    },
    obsidian: {
      id: 'obsidian', name: 'Obsidian Smugglers\' Tunnel', zone: 'Crags ↔ The Syllabus', sci: 'c', coins: 75, drop: 'flamegoggles', reward: '+75 coins · Flame-Test Goggles · Sneaks past the Over-Polite Turnstile!',
      unlockQuest: 'obsidian',
      engine: { mode: 'shaft', tag: 'DEEP SHAFT', bg: '#1e1b2e', border: '#a855f7', icon: '⛏️', stageWord: 'Seam', rockIc: '🪨', endIc: '💎', stages: ['Basalt Entry', 'Smugglers\' Kettle Seam', 'Under-Wall Bypass'] },
      choice: {
        title: 'Deep Chamber · The Smugglers\' Kettle',
        prompt: 'An antique copper lab tunnel bends under the Obsidian Wall. Someone left a thermos of suspiciously hot tea beside a sign: "NO CANDIDATE NUMBERS REQUIRED."',
        opts: [
          { lbl: 'Check the tunnel ventilation first', out: 'Smart lab safety! You spot a concealed lever that opens the northern exit hatch (+15 bonus coins!).', bonusCoins: 15 },
          { lbl: 'Leave a polite thank-you note for the smugglers', out: 'You find 20 bonus coins taped under the saucer and breeze through to the Vault!', bonusCoins: 20 }
        ]
      }
    },
    faultline: {
      id: 'faultline', name: 'The Fault-Line Passage', zone: 'Clockfields ↔ Prism Peaks', sci: 'p', coins: 75, drop: 'permgloves', reward: '+75 coins · Gloves of Selective Permeability · Bypasses Granite Ridge!',
      unlockQuest: 'faultline',
      engine: { mode: 'shaft', tag: 'CRYSTAL SHAFT', bg: '#172554', border: '#38bdf8', icon: '🔦', stageWord: 'Stratum', rockIc: '💠', endIc: '🌈', stages: ['Quartz Crack', 'Refraction Shaft', 'Prism Ridge Exit'] },
      choice: {
        title: 'Deep Chamber · The Crystal Echo Chamber',
        prompt: 'A narrow shaft of white light hits a natural quartz prism hanging from the cave ceiling, splitting into a vivid spectrum across three doors.',
        opts: [
          { lbl: 'Follow the violet beam (most refracted!)', out: 'Correct! Violet slows down most in glass — the secret door clicks open (+20 bonus coins!).', bonusCoins: 20 },
          { lbl: 'Follow the red beam (least refracted)', out: 'Leads to a small alcove with Sticky Note #11 (+10 bonus coins) before looping back to the Vault!', bonusCoins: 10, note: 11 }
        ]
      }
    },
    pneumatic: {
      id: 'pneumatic', name: 'First-Lab Pneumatic Tube', zone: 'Alkali Flats ↔ Echo Canyons', sci: 'c', coins: 75, drop: 'sootsocks', reward: '+75 coins · Socks of Incomplete Combustion · Unlocks SE Tube Shortcut!',
      unlockQuest: 'pneumatic',
      engine: { mode: 'delve', tag: 'PNEUMATIC DELVE', bg: '#18242b', cell: '#1e323d', wall: '#b45309', wallIc: '⚙️', guardIc: '🫧', guardName: 'Alkali Pressure Sprite', ropeIc: '🪢', ropeName: 'Vent Hatch', exitName: 'Brass Valve', floors: ['Brass Manifold', 'Acoustic Tube Core'] },
      choice: {
        title: 'Deep Chamber · The Jammed Brass Capsule',
        prompt: 'A 1,000-year-old brass message canister is wedged halfway down the tube, rattling with acoustic echoes from the canyon beyond.',
        opts: [
          { lbl: 'Release the pressure valve slowly', out: 'The canister pops loose with a crisp whoosh — inside is a vintage First-Lab stamp (+20 bonus coins!).', bonusCoins: 20 },
          { lbl: 'Tap it gently with a rubber bung', out: 'It slides cleanly down the greased brass pipe, revealing Sticky Note #13 (+10 bonus coins)!', bonusCoins: 10, note: 13 }
        ]
      }
    }
  };

  /* ==================== 6 STORES WITH CORE, HIGH-ROLLER LUXURY & DAY/WEATHER/RANDOM ROTATING STOCK ==================== */
  const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function shopHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0);
  }
  const SHOPS = {
    sal: {
      name: 'Tide-Watcher Sal\'s Brine Barrel', zone: 'Osmosis Fjord (9,31)', npc: 'Tide-Watcher Sal',
      line: '"You look a bit dilute today, kid — and the bay\'s gone weirdly salty since Tuesday! Grab a soggy celery stick if you\'re trading north, or check back on rainy days for the rare stuff!"',
      stock: [
        { id: 'turgid', name: 'Pure-Water Turgid Tonic', cost: 20, desc: 'Restores +8 HP immediately by osmosis & +1 Bonus Move!' },
        { id: 'wax', name: 'Salt-Spray Poncho Wax', cost: 30, desc: 'Protects against Alkali Flats mist & grants +10 Bio Rep!' },
        { id: 'sal_flask', name: 'Isotonic Field Flask', cost: 110, desc: 'Field-grade flask: Full HP heal + +2 Bonus Moves + +20 Compost Rep!' },
        { id: 'sal_rain', name: 'Storm-Surge Kelp Serum', cost: 145, wx: 'rain', tag: '🌧️ RAIN SPECIAL', desc: 'Rainy days only! +3 Bonus Moves & +25 Bio Rep!' },
        { id: 'sal_wed', name: 'Sal\'s Pickled Mystery Jar', cost: 85, days: [3, 6], tag: '📅 WED / SAT', desc: 'Wed & Sat special: +15 HP, +2 Moves & +20 Rep!' }
      ],
      randomPool: [
        { id: 'wear_turgidcape', wearable: 'turgidcape', name: 'Velvet Osmosis Greatcoat', cost: 310, tag: '🎲 LUCKY RARE', desc: 'Rare Wearable (Top · +2 HP · 10% Armour) — puffs up to max turgor!' },
        { id: 'wear_velvettowel', wearable: 'velvettowel', name: 'Hitchhiker\'s Monogrammed Towel', cost: 290, tag: '🎲 LUCKY RARE', desc: 'Rare Wearable (Hand · +2 HP · +1 MAG · +2 Rest) — always know where it is!' },
        { id: 'sal_mega', name: 'Captain\'s Osmotic Reserve', cost: 220, tag: '🎲 LUCKY RARE', desc: 'Reserve tonic: Full HP + +3 Bonus Moves + +35 Compost Rep!' }
      ]
    },
    tock: {
      name: 'Tock\'s Steed Tuning Bench', zone: 'Clockwork Clockfields (39,17)', npc: 'Tock the Horologist',
      line: '"Tick-tock! Somebody nicked my calibration weights AND left red-ink prints on the Grand Clocktower — everyone here\'s 4 minutes early!"',
      stock: [
        { id: 'grease', name: 'Brass Bearing Grease', cost: 35, desc: '+2 immediate Bonus Moves + +1 Steed move tomorrow!' },
        { id: 'spring', name: 'Hooke\'s Calibration Spring', cost: 40, desc: '+15 Newtonians Rep & tunes your Steed (+1 Move now)!' },
        { id: 'tock_oil', name: 'Zero-Friction Graphite Oil', cost: 130, desc: 'Workshop grade: +3 immediate Bonus Moves & +25 Newtonians Rep!' },
        { id: 'tock_fri', wearable: 'chronoboots', name: '4-Minutes-Early Clockwork Boots', cost: 380, days: [5, 0], tag: '📅 FRI / SUN LUXURY', desc: 'Lowkey Wearable (Shoes · +1 Night Move · +1 STR · +1 MAG) — always 4 mins early!' },
        { id: 'tock_sun', name: 'Sundial Overdrive Gear', cost: 165, wx: 'sun', tag: '☀️ SUN SPECIAL', desc: 'Sunny days only! +3 Bonus Moves & +30 Newtonians Rep!' }
      ],
      randomPool: [
        { id: 'wear_solenoidstaff', wearable: 'solenoidstaff', name: 'Overcharged Solenoid Staff', cost: 460, tag: '🎲 LUCKY LUXURY', desc: 'Lowkey Iconic Wearable (Hand · +2 STR · +1 MAG · +20% Coins)!' },
        { id: 'wear_platinummetre', wearable: 'platinummetre', name: 'Solid Platinum Standard Metre (100.00 cm)', cost: 850, tag: '🎲 ULTRA-RARE', desc: 'Mythic Treasure (2H · +6 STR · +2 HP · +20% Boss Dmg) — NOT 97 cm!' },
        { id: 'tock_chrono', name: '97 cm Pocket Chronograph', cost: 240, tag: '🎲 LUCKY RARE', desc: '+4 immediate Bonus Moves & +40 Newtonians Rep!' }
      ]
    },
    bookdrop: {
      name: 'The Overdue Book-Drop', zone: 'Sublimation Crags (15,10)', npc: 'The Librarian\'s Chute',
      line: '"Return one stray charm; receive something equally questionable. Rare editions drop Tue & Thu."',
      stock: [
        { id: 'mystcharm', name: 'Mystery Pencil Case Charm', cost: 25, desc: 'Unlocks 1 random unowned Pencil Case Charm (or +20 Rep if all owned)!' },
        { id: 'footnote', name: 'First-Lab Safety Footnote', cost: 20, desc: 'Uncovers 1 locked First-Lab Sticky Note in your Archive!' },
        { id: 'book_folio', name: 'Annotated Unified Folio', cost: 140, desc: 'Collector\'s folio: Unlocks 1 Sticky Note + +25 Rep across Bio, Chem & Phys!' },
        { id: 'book_still', name: 'Silent-Archive Whisper Scroll', cost: 155, wx: 'still', tag: '🌫️ STILL-AIR SPECIAL', desc: 'Still-Air days only! +2 Bonus Moves + +35 Rep!' },
        { id: 'book_tuethu', name: 'Overdue Collector\'s Slip', cost: 195, days: [2, 4], tag: '📅 TUE / THU', desc: 'Tue & Thu special: Unlocks 1 random Charm + 1 Sticky Note + +25 Rep!' }
      ],
      randomPool: [
        { id: 'wear_cakemonocle', wearable: 'cakemonocle', name: 'Professor Cake\'s Spare Brass Monocle', cost: 340, tag: '🎲 LUCKY RARE', desc: 'Rare Wearable (Head · +3 MAG · +15% Coins) — smells of sulphur & cake!' },
        { id: 'wear_goldlabcoat', wearable: 'goldlabcoat', name: 'Golden Lab Coat of 0 kJ/g', cost: 650, tag: '🎲 RARE LUXURY', desc: 'Mythic Wearable (Top · +3 MAG · +1 HP · +25% Coins) — pure 24ct gold!' },
        { id: 'book_tome', name: 'First-Edition Mark Scheme', cost: 260, tag: '🎲 LUCKY RARE', desc: 'Grants +45 Crammer & Periodic Rep + +2 Bonus Moves!' }
      ]
    },
    kiln: {
      name: 'The Salt-Pan Kiln Forge', zone: 'Copper Sulphate Shallows (41,24)', npc: 'Salty Pete',
      line: '"Keep your copper sulphate dry, friend — unless it\'s raining, then I haul out the blue specials!"',
      stock: [
        { id: 'rations', name: 'Dehydrated Travel Rations', cost: 20, desc: 'Restores +6 HP & +1 Bonus Move!' },
        { id: 'anhydrous', name: 'Anhydrous Dust Pouch', cost: 30, desc: 'Weakens your next Chem/Water Guardian by −1 HP right away!' },
        { id: 'kiln_crucible', name: 'Refractory Crucible Pack', cost: 135, desc: 'Kiln-forged pack: Full HP + +2 Bonus Moves + +25 Periodic Rep!' },
        { id: 'kiln_rain', name: 'Hydrated Cobalt Crystal Vial', cost: 175, wx: 'rain', tag: '🌧️ RAIN SPECIAL', desc: 'Rainy days only! Guardian −1 HP debuff + +35 Periodic Rep!' },
        { id: 'kiln_mon', wearable: 'bunsencrown', name: 'Roaring Blue-Flame Crown', cost: 520, days: [1, 4], tag: '📅 MON / THU LUXURY', desc: 'Lowkey Wearable (Head · +3 MAG · +15% Boss Dmg) — air hole wide open!' }
      ],
      randomPool: [
        { id: 'wear_bunsencrown', wearable: 'bunsencrown', name: 'Roaring Blue-Flame Crown', cost: 520, tag: '🎲 LUCKY LUXURY', desc: 'Lowkey Iconic Wearable (Head · +3 MAG · +15% Boss Dmg)!' },
        { id: 'wear_goldlabcoat', wearable: 'goldlabcoat', name: 'Golden Lab Coat of 0 kJ/g', cost: 650, tag: '🎲 RARE LUXURY', desc: 'Mythic Wearable (Top · +3 MAG · +1 HP · +25% Coins)!' },
        { id: 'kiln_ingot', name: 'Pure Sodium Collector Ingot (Under Oil!)', cost: 250, tag: '🎲 LUCKY RARE', desc: '+45 Periodic Rep & +2 Bonus Moves!' }
      ]
    },
    distilla: {
      name: 'Distilla\'s Fractional Espresso Café', zone: 'Shallows / Oil-Fields (42,28)', npc: 'Distilla the Barista-Alchemist',
      line: '"Short-chain light roast at the top of the column; thick bitumen hot chocolate at the bottom! If you\'re heading to Tock\'s Windmill or Lab City, I\'ve hot flasks waiting for a courier!"',
      stock: [
        { id: 'espresso', name: 'Top-Fraction Espresso', cost: 25, desc: '+4 Mana & +1 Bonus Move immediately!' },
        { id: 'mocha', name: 'Bitumen Mocha', cost: 30, desc: 'Boss Armour Buff: absorbs your next wrong answer in a Guardian fight!' },
        { id: 'dist_carafe', name: 'Reflux Column Carafe', cost: 125, desc: 'Barista grade: Full Mana refill + +2 Bonus Moves + +20 Periodic Rep!' },
        { id: 'dist_sun', name: 'Solar-Distilled Iced Cold Brew', cost: 150, wx: 'sun', tag: '☀️ SUN SPECIAL', desc: 'Sunny days only! Full HP + Full Mana + +2 Bonus Moves!' },
        { id: 'dist_wed', wearable: 'velvettowel', name: 'Hitchhiker\'s Monogrammed Towel', cost: 290, days: [3, 5], tag: '📅 WED / FRI RARE', desc: 'Rare Wearable (Hand · +2 HP · +1 MAG · +2 Rest)!' }
      ],
      randomPool: [
        { id: 'wear_cakemonocle', wearable: 'cakemonocle', name: 'Professor Cake\'s Spare Brass Monocle', cost: 340, tag: '🎲 LUCKY RARE', desc: 'Rare Wearable (Head · +3 MAG · +15% Coins)!' },
        { id: 'wear_turgidcape', wearable: 'turgidcape', name: 'Velvet Osmosis Greatcoat', cost: 310, tag: '🎲 LUCKY RARE', desc: 'Rare Wearable (Top · +2 HP · 10% Armour)!' },
        { id: 'dist_reserve', name: 'Year-0 Vintage Fraction Reserve', cost: 280, tag: '🎲 LUCKY LUXURY', desc: 'Full HP + Full Mana + +4 Bonus Moves + +30 Rep!' }
      ]
    },
    barge: {
      name: 'Weekend Travelling Lab-Barge', zone: 'Lab City Harbour Pier (28,21)', npc: 'Captain Crumbs (Barnaby\'s Uncle)',
      weekendOnly: true,
      line: '"Psst! Docked Friday to Sunday only! Fell off the back of a First-Lab hover-skiff — a weekend tonic plus three random rare pulls every weekend day!"',
      stock: [
        { id: 'barge_tonic', name: 'Smuggled 3-Move Vintage Tonic', cost: 140, days: [5, 6, 0], tag: '📅 FRI–SUN', desc: '+3 Bonus Moves & Full HP immediately!' }
      ],
      randomCount: 3,
      randomPool: [
        { id: 'wear_diamondapron', wearable: 'diamondapron', name: 'Crumbmaw\'s Diamond-Crusted Baker\'s Apron', cost: 1200, tag: '💎 ULTRA-LUXURY', desc: 'Mythic Treasure (Top · +3 HP · +1 STR · +1 MAG · 15% Armour · 10% Rally)!' },
        { id: 'wear_platinummetre', wearable: 'platinummetre', name: 'Solid Platinum Standard Metre (100.00 cm)', cost: 850, tag: '💎 RARE LUXURY', desc: 'Mythic 2-Hander (+6 STR · +2 HP · +20% Boss Dmg) — exact 100.00 cm!' },
        { id: 'wear_goldlabcoat', wearable: 'goldlabcoat', name: 'Golden Lab Coat of 0 kJ/g', cost: 650, tag: '💎 RARE LUXURY', desc: 'Mythic Top (+3 MAG · +1 HP · +25% Coins) — blinding 24ct gold!' },
        { id: 'wear_bunsencrown', wearable: 'bunsencrown', name: 'Roaring Blue-Flame Crown', cost: 520, tag: '🎲 LUXURY', desc: 'Lowkey Iconic Head (+3 MAG · +15% Boss Dmg)!' },
        { id: 'wear_solenoidstaff', wearable: 'solenoidstaff', name: 'Overcharged Solenoid Staff', cost: 460, tag: '🎲 LUXURY', desc: 'Lowkey Iconic Hand (+2 STR · +1 MAG · +20% Coins)!' },
        { id: 'wear_snellhelm', wearable: 'snellhelm', name: 'Dr. Snell\'s Dispersion Prism Helmet', cost: 420, tag: '🎲 LUXURY', desc: 'Lowkey Iconic Head (+2 STR · +1 MAG · +1 Fog Sight)!' },
        { id: 'wear_chronoboots', wearable: 'chronoboots', name: '4-Minutes-Early Clockwork Boots', cost: 380, tag: '🎲 LOWKEY', desc: 'Lowkey Shoes (+1 STR · +1 MAG · +1 Night Move)!' },
        { id: 'wear_cakemonocle', wearable: 'cakemonocle', name: 'Professor Cake\'s Spare Brass Monocle', cost: 340, tag: '🎲 RARE', desc: 'Rare Head (+3 MAG · +15% Coins)!' }
      ]
    }
  };

  function getShopStock(id, dateObj, wxOverride) {
    const sh = SHOPS[id]; if (!sh) return { open: false, items: [], upcoming: [] };
    const dayKey = dateObj
      ? dateObj.toISOString().slice(0, 10)
      : ((window.CBSNet && typeof CBSNet.today === 'function') ? CBSNet.today() : new Date().toISOString().slice(0, 10));
    const d = dateObj || new Date(dayKey + 'T12:00:00Z');
    const dow = d.getUTCDay();
    const wx = wxOverride || ((typeof BL_EXP !== 'undefined' && BL_EXP.dailyWeather) ? BL_EXP.dailyWeather().id : 'rain');
    const isWeekend = dow === 0 || dow === 5 || dow === 6;
    if (sh.weekendOnly && !isWeekend) {
      return { open: false, dowName: DAY_NAMES[dow], wx, reason: `Docked Friday–Sunday only! (Today is ${DAY_NAMES[dow]} — check back Friday for 1 weekend tonic + 3 random rare & luxury items!)`, items: [], upcoming: sh.randomPool || [] };
    }
    const items = [];
    const upcoming = [];
    (sh.stock || []).forEach(it => {
      const dayOk = !it.days || it.days.includes(dow);
      const wxOk = !it.wx || it.wx === wx;
      if (dayOk && wxOk) items.push(it);
      else upcoming.push(it);
    });
    const pool = (sh.randomPool || []).slice();
    const need = Math.min(sh.randomCount || 1, pool.length);
    const pickedIds = new Set();
    for (let k = 0; k < need; k++) {
      const idx = shopHash(`${dayKey}:${id}:${k}`) % pool.length;
      const chosen = pool.splice(idx, 1)[0];
      if (chosen && !items.some(x => x.id === chosen.id || (chosen.wearable && x.wearable === chosen.wearable))) {
        items.push(chosen);
        pickedIds.add(chosen.id);
      }
    }
    pool.forEach(p => { if (!pickedIds.has(p.id)) upcoming.push(p); });
    return { open: true, dowName: DAY_NAMES[dow], wx, items, upcoming };
  }

  const SHOP_NPC_KEY = { sal: 'bio_moss', tock: 'phys_tock', bookdrop: 'librarian', kiln: 'chem_salty', distilla: 'distilla_chem', barge: 'lc_cand_meniscus' };
  function shopItemThumb(it) {
    try {
      if (it.wearable && typeof PIXEL !== 'undefined' && PIXEL.has && PIXEL.has(it.wearable)) {
        return `<img src="${PIXEL.item(it.wearable)}" alt="${it.name}" style="width:44px;height:44px;object-fit:contain;image-rendering:pixelated;background:#fef9c3;border:2px solid #111;border-radius:3px;padding:2px;flex:none">`;
      }
      const pxMap = { turgid: 'slushie', wax: 'aura', sal_flask: 'slushie', sal_rain: 'slushie', sal_wed: 'calm', sal_mega: 'slushie', grease: 'fizz', spring: 'spark', tock_oil: 'fizz', tock_sun: 'spark', tock_chrono: 'calendar', mystcharm: 'gift', footnote: 'map', book_folio: 'map', book_still: 'fog', book_tuethu: 'gift', book_tome: 'map', rations: 'heart', anhydrous: 'aura', kiln_crucible: 'heart', kiln_rain: 'aura', kiln_ingot: 'coin', espresso: 'mana', mocha: 'shield', dist_carafe: 'mana', dist_sun: 'slushie', dist_reserve: 'fizz', barge_tonic: 'fizz' };
      const pxk = pxMap[it.id] || 'coin';
      if (typeof ADV !== 'undefined' && ADV.ui) {
        return `<span style="width:44px;height:44px;display:grid;place-items:center;background:#f4f1e6;border:2px solid #111;border-radius:3px;flex:none">${ADV.ui(pxk, 28)}</span>`;
      }
    } catch (e) {}
    return `<span style="width:44px;height:44px;display:grid;place-items:center;background:#f4f1e6;border:2px solid #111;border-radius:3px;font-size:22px;flex:none">🛍️</span>`;
  }

  /* ==================== INTERACTIVE ROADSIDE ODDITIES ==================== */
  const ODDITIES = {
    bench: {
      title: 'The Suspiciously Warm Bench',
      text: 'A stone bench outside Lab City radiating gentle heat. A brass plaque says: "High specific heat capacity. Still warm from last Tuesday."',
      opts: [
        { lbl: 'Sit for 5 minutes and absorb infrared', out: 'Delightfully cosy! You gain +2 Mana and feel warmed straight through by thermal radiation.', mana: 2, coins: 0 },
        { lbl: 'Check underneath for dropped coins', out: 'You find 8 warm coins and a forgotten paperclip!', coins: 8 }
      ]
    },
    coatrack: {
      title: 'The Unclaimed Lab Coat Rack',
      text: 'A dusty coat stand outside Lab City Mall draped in 1,000-year-old white lab coats. Something crinkles in the left pocket.',
      opts: [
        { lbl: 'Rummage through the pockets', out: 'You pull out a vintage First-Lab receipt and +10 coins!', coins: 10 },
        { lbl: 'Check the name tags', out: 'Every single tag reads "A. CAKE (DO NOT BORROW)" — intriguing! (+5 coins tucked behind the collar)', coins: 5 }
      ]
    },
    signpost: {
      title: 'The Slightly Tilted Signpost',
      text: 'Four wooden arrows pointing in four opposite directions, all carefully painted "PROBABLY NORTH."',
      opts: [
        { lbl: 'Spin it until it stops creaking', out: 'A hidden brass latch pops open inside the post — +12 coins!', coins: 12 },
        { lbl: 'Ignore it and trust your compass', out: 'Smart! You spot a clear shortcut path along the dry-ice ridge (+1 Bonus Move!).', moves: 1, coins: 0 }
      ]
    },
    picnic: {
      title: 'The Floating Picnic',
      text: 'In the Upside-Down Orchard, a checkered cloth is pinned down with bricks while cucumber sandwiches hover peacefully two metres overhead. A scribbled note from Dr. Quartz-Head Snell is tucked under a teacup: "If you\'re heading east to Prism Peaks, bring a true 1.00 m brass bob from Tock — my seven-beam rig is itching to fire!"',
      opts: [
        { lbl: 'Jump and snag a floating sandwich', out: 'Crisp, gravity-defying, and delicious (+5 HP!).', hp: 5, coins: 0 },
        { lbl: 'Leave a polite note on the cloth', out: 'A floating apple drifts down with +8 coins pinned to the stem!', coins: 8 }
      ]
    },
    cart: {
      title: 'The Unlabelled Reagent Cart',
      text: 'Three suspiciously clear bottles sit on a wooden cart beside the Shallows road. Their labels dissolved in 1998.',
      opts: [
        { lbl: 'Dip a drop of Universal Indicator in Bottle B', out: 'Turns bright green — pure neutral water! Safe to drink (+5 HP & +10 coins!).', hp: 5, coins: 10 },
        { lbl: 'Politely wheel the cart off the road', out: 'Periodic League scouts thank you for good lab etiquette (+12 coins!).', coins: 12 }
      ]
    },
    echo: {
      title: 'The Pedantic Echo',
      text: 'You peer into a terracotta Echo Canyon crevice and say "Hello!" The canyon waits 1.2 seconds and replies: "Actually, at 340 m/s, that cliff is 204 metres away."',
      opts: [
        { lbl: 'Shout back "Distance = speed × time ÷ 2!"', out: 'The echo murmurs "Acceptable. Full marks." and rattles 10 coins down the ledge!', coins: 10 },
        { lbl: 'Whisper a terrible pun instead', out: 'The canyon groans for 4 full seconds, shaking loose a shiny pebble (+8 coins!).', coins: 8 }
      ]
    },
    mendel: {
      title: 'Skipper Mendel\'s Pea-Pod Sloop',
      text: 'Moored at the end of the Osmosis Fjord jetty, Skipper Mendel leans over a barrel of wrinkled and smooth green peas. "Ahoy! Cross two heterozygous Tt tall sea-peas for me — what ratio of tall to dwarf seedlings do I pack for the voyage?"',
      opts: [
        { lbl: 'Answer "3 Tall : 1 Dwarf (TT, Tt, Tt, tt)"', out: 'Skipper Mendel beams! "Spot-on Punnett square!" He tosses you a pouch of 15 coins & +1 Bonus Move!', coins: 15, moves: 1 },
        { lbl: 'Help him sort the recessive tt dwarf pods into sacks', out: 'Tidy genetics work! Mendel hands you 12 coins and a warm mug of pea-soup (+4 HP!).', coins: 12, hp: 4 }
      ]
    }
  };

  /* ==================== SAMPLE FIRST-LAB STICKY NOTES ==================== */
  const STICKY_NOTES = [
    '#1 (Lab City · A. Cake, Year 0): "If the Inspectorate locks us out of the First Lab hatch, tell whoever settles above the cobblestones that the bypass key is under the central fountain."',
    '#2 (Deep Fungal Woods): "Day 412: The Cakelab sourdough starter has been humming in B-flat ever since the lower vents rattled. It remembers the First Lab better than we do. Nobody eat it."',
    '#3 (Equilibrium Valley): "We built the waterwheel and lantern bridge in the gorge for the scientists who refused to pick a side in the Great Schism. Meet here if the Containment Vessel blows."',
    '#4 (Osmosis Fjord): "Note to self: do NOT store pickled cucumbers next to pure freshwater tanks — and never tell Tide-Watcher Sal we accidentally leaked hypertonic brine into the bay."',
    '#5 (The Old Mini Greenhouse): "Just a small terracotta windowsill herb box for photosynthesis trials. Should never grow taller than 30 cm unless the First-Lab nutrient line ruptures."',
    '#6 (Sublimation Crags): "Left 4 kg of dry ice on the shelf during the Schism evacuation. Came back a week later. Shelf is empty. No puddle. Suspicious. Also the Librarian locked the Safety Manual inside."'
  ];

  function shuffleOpts(arr) {
    // In quiz/questions.js, q.o[0] is ALWAYS the correct answer — shuffle into { text, ok } pairs!
    const pairs = arr.map((text, i) => ({ text, ok: i === 0 }));
    for (let i = pairs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
    }
    return pairs;
  }

  function pickQuestions(sci, count = 2, excludeIds = null) {
    const pool = (typeof QUESTIONS !== 'undefined' && Array.isArray(QUESTIONS))
      ? QUESTIONS.filter(q => !q.gen && !q.dg && Array.isArray(q.o) && q.o.length >= 2 && (!window.CBSCourse || CBSCourse.has(q.s)) && (!sci || (q.s || '').toLowerCase().startsWith(sci)) && (!excludeIds || !excludeIds.has(q.id)))
      : [];
    const chosen = [];
    const copy = pool.slice();
    while (chosen.length < count && copy.length) {
      chosen.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
    }
    if (chosen.length < count && typeof QUESTIONS !== 'undefined' && Array.isArray(QUESTIONS)) {
      const topUp = QUESTIONS.filter(q => !q.gen && !q.dg && Array.isArray(q.o) && q.o.length >= 2 && (!sci || (q.s || '').toLowerCase().startsWith(sci)) && !chosen.includes(q));
      while (chosen.length < count && topUp.length) {
        chosen.push(topUp.splice(Math.floor(Math.random() * topUp.length), 1)[0]);
      }
    }
    if (chosen.length < count) {
      chosen.push(
        { q: 'Which reagent turns blue-black in the presence of starch?', o: ['Iodine solution', 'Biuret reagent', 'Ethanol', 'Limewater'], x: 'Iodine turns blue-black with starch.' },
        { q: 'What is the unit of force in IGCSE Physics?', o: ['Newton (N)', 'Joule (J)', 'Watt (W)', 'Pascal (Pa)'], x: 'Force is measured in newtons (N).' }
      );
    }
    return chosen.slice(0, count).map(q => {
      let opts = shuffleOpts(q.o).map(o => ({ text: nuc(o.text), ok: o.ok }));
      if (q.svg && typeof DQ !== 'undefined' && DQ.order) opts = DQ.order(opts, o => o.text).opts;
      const fig = (q.svg && typeof DQ !== 'undefined' && DQ.fig) ? DQ.fig(q) : '';
      return { q: nuc(q.q), opts, fig, x: nuc(q.x || ''), raw: q, recorded: false };
    });
  }

  /* ==================== VISUAL 3-NODE DUNGEON ROOM-GRAPH MAPS (ALL 7 MAINLAND DUNGEONS V2) ==================== */
  const DUN_THEME = {
    seedvault:  { bg: '#052e16', wall: '#16a34a', acc: '#86efac', exit: 'Glowshroom Tunnel' },
    terracotta: { bg: '#29150c', wall: '#c2410c', acc: '#86efac', exit: 'Guard Cell Pass' },
    overdue:    { bg: '#0c2742', wall: '#0284c7', acc: '#bae6fd', exit: 'Librarian Receipt' },
    resit:      { bg: '#1e293b', wall: '#64748b', acc: '#facc15', exit: 'Margin Pass' },
    obsidian:   { bg: '#1e1b2e', wall: '#7c3aed', acc: '#c4b5fd', exit: 'Bypass Turnstile' },
    faultline:  { bg: '#2e1065', wall: '#a855f7', acc: '#fde047', exit: 'Bypass Ridge' },
    pneumatic:  { bg: '#3b1c0a', wall: '#d97706', acc: '#fed7aa', exit: 'SE Tube Shortcut' }
  };
  function dungeonSVG(id, stepNow = 0, opts = {}) {
    const d = DUNGEONS[id]; if (!d) return '';
    const th = DUN_THEME[id] || { bg: '#18181b', wall: '#52525b', acc: '#facc15', exit: 'Shortcut Vault' };
    const preview = !!opts.preview, W = 480, H = 132;
    const pts = [[74, 68], [220, 44], [220, 96], [398, 68]]; // Node 1 -> 2 branching Choice wings -> Node 3 Vault
    const d0 = !preview && stepNow > 0, d1 = !preview && stepNow > 1, d2 = !preview && stepNow >= 2;
    const a0 = !preview && stepNow === 0, a1 = !preview && stepNow === 1;
    const n1Title = '1. Science Trial (2 Qs)';
    const cTitle = (d.choice && d.choice.title ? d.choice.title.replace(/^Node 2\s*·\s*/i, '') : 'Choice Room');
    const c0 = d.choice && d.choice.opts[0] ? d.choice.opts[0].lbl.slice(0, 22) + (d.choice.opts[0].lbl.length > 22 ? '…' : '') : 'Option A';
    const c1 = d.choice && d.choice.opts[1] ? d.choice.opts[1].lbl.slice(0, 22) + (d.choice.opts[1].lbl.length > 22 ? '…' : '') : 'Option B';
    const hasNote = d.choice && d.choice.opts.some(o => o.note);
    const lines = [[0, 1], [0, 2], [1, 3], [2, 3]].map(([a, b]) => {
      const [x1, y1] = pts[a], [x2, y2] = pts[b];
      const lit = (a === 0 && d0) || (b === 3 && d1);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#09090b" stroke-width="10" stroke-linecap="round"/>`
        + `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${lit ? '#22c55e' : th.wall}" stroke-width="4.5" stroke-linecap="round"/>`
        + `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${lit ? '#bbf7d0' : th.acc}" stroke-width="1.6" stroke-dasharray="4 4"/>`;
    }).join('');
    const tag = preview ? `VAULT ROUTE · ${th.exit.toUpperCase()}` : `CHAMBER ${Math.min(3, stepNow + 1)} OF 3 · ${th.exit.toUpperCase()}`;
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="display:block;width:100%;max-width:520px;height:auto;border:2px solid #111;border-radius:4px;margin:4px 0 8px;background:${th.bg}" role="img" aria-label="Vault map for ${esc(d.name)}">`
      + `<rect width="${W}" height="${H}" fill="${th.bg}"/>`
      + `<rect x="10" y="10" width="460" height="112" rx="6" fill="none" stroke="${th.wall}" stroke-opacity=".35" stroke-width="1.8" stroke-dasharray="7 5"/>`
      + lines
      // Node 1: Science Challenge
      + (a0 ? `<circle cx="${pts[0][0]}" cy="${pts[0][1]}" r="28" fill="none" stroke="#facc15" stroke-width="2.5" stroke-dasharray="5 3"/>` : '')
      + `<circle cx="${pts[0][0]}" cy="${pts[0][1]}" r="22" fill="${d0 ? '#14532d' : a0 ? '#422006' : '#27272a'}" stroke="${d0 ? '#4ade80' : a0 ? '#facc15' : th.acc}" stroke-width="2.8"/>`
      + `<text x="${pts[0][0]}" y="${pts[0][1] + 5}" text-anchor="middle" font-family="'Barlow Condensed',Arial" font-weight="900" font-size="16" fill="${d0 ? '#86efac' : '#fff'}">${d0 ? '✓' : '🔬'}</text>`
      + `<text x="${pts[0][0]}" y="${pts[0][1] + 35}" text-anchor="middle" font-family="Barlow,Arial" font-weight="700" font-size="10" fill="#f4f4f5" paint-order="stroke" stroke="#09090b" stroke-width="3">${esc(n1Title)}</text>`
      // Node 2: Branching Choice Wings
      + (a1 ? `<rect x="150" y="20" width="142" height="96" rx="10" fill="none" stroke="#facc15" stroke-width="2.2" stroke-dasharray="5 3"/>` : '')
      + `<rect x="158" y="28" width="126" height="30" rx="6" fill="${d1 ? '#14532d' : a1 ? '#422006' : '#27272a'}" stroke="${d1 ? '#4ade80' : a1 ? '#facc15' : th.acc}" stroke-width="2.2"/>`
      + `<text x="221" y="47" text-anchor="middle" font-family="Barlow,Arial" font-weight="700" font-size="9.5" fill="#fef9c3">${esc(c0)}</text>`
      + `<rect x="158" y="80" width="126" height="30" rx="6" fill="${d1 ? '#14532d' : a1 ? '#422006' : '#27272a'}" stroke="${d1 ? '#4ade80' : a1 ? '#facc15' : th.acc}" stroke-width="2.2"/>`
      + `<text x="221" y="99" text-anchor="middle" font-family="Barlow,Arial" font-weight="700" font-size="9.5" fill="#fef9c3">${esc(c1)}</text>`
      + `<text x="221" y="72" text-anchor="middle" font-family="'Barlow Condensed',Arial" font-weight="900" font-size="10.5" fill="${th.acc}" paint-order="stroke" stroke="#09090b" stroke-width="3">2. ${esc(cTitle)}${hasNote ? ' 📜' : ''}</text>`
      // Node 3: Vault & Shortcut
      + (d2 ? `<circle cx="${pts[3][0]}" cy="${pts[3][1]}" r="30" fill="none" stroke="#4ade80" stroke-width="2.8"/>` : '')
      + `<rect x="${pts[3][0] - 26}" y="${pts[3][1] - 22}" width="52" height="44" rx="8" fill="${d2 ? '#14532d' : '#312e81'}" stroke="${d2 ? '#4ade80' : th.acc}" stroke-width="2.8"/>`
      + `<text x="${pts[3][0]}" y="${pts[3][1] + 6}" text-anchor="middle" font-family="'Barlow Condensed',Arial" font-weight="900" font-size="18" fill="${d2 ? '#86efac' : '#fde047'}">${d2 ? '🏆' : '🚪'}</text>`
      + `<text x="${pts[3][0]}" y="${pts[3][1] + 36}" text-anchor="middle" font-family="Barlow,Arial" font-weight="700" font-size="10" fill="#fde68a" paint-order="stroke" stroke="#09090b" stroke-width="3">3. ${esc(th.exit)}</text>`
      + `<rect x="12" y="8" width="${Math.min(250, tag.length * 6.5 + 14)}" height="16" rx="3" fill="#09090bcc" stroke="${th.acc}" stroke-width="1"/>`
      + `<text x="19" y="19.5" font-family="ui-monospace,Consolas,monospace" font-weight="800" font-size="9" fill="${th.acc}">${esc(tag)}</text>`
      + `</svg>`;
  }

  function openDungeon(id, panelEl, onComplete, opts = {}) {
    const d = DUNGEONS[id]; if (!d) return;
    let modalWrap = null;
    if (opts.modal || !panelEl) {
      ensureShopModalCss();
      modalWrap = document.createElement('div');
      modalWrap.className = 'advstory'; modalWrap.setAttribute('role', 'dialog'); modalWrap.setAttribute('aria-modal', 'true');
      modalWrap.onclick = ev => { if (ev.target === modalWrap) closeDun(); };
      const bx = document.createElement('div');
      bx.className = 'bx'; bx.style.cssText = 'max-width:680px;width:min(94vw,680px);padding:0;overflow:hidden;border:3px solid #111;max-height:90vh;overflow-y:auto';
      modalWrap.appendChild(bx); document.body.appendChild(modalWrap);
      panelEl = bx;
    } else {
      panelEl.hidden = false;
    }

    const eng = d.engine || { mode: 'grid5', tag: '5×5 DUNGEON', bg: '#18181b', cell: '#27272a', wall: '#52525b', wallIc: '🧱', guardIc: '👾', guardName: 'Guardian', keyName: 'Vault Key', exitName: 'Exit', floors: ['Floor 1', 'Floor 2'] };
    const seenIds = new Set();
    const nextQ = () => {
      const q = pickQuestions(d.sci, 1, seenIds)[0];
      if (q && q.raw && q.raw.id) seenIds.add(q.raw.id);
      return q;
    };
    const st0 = (typeof BL_SYS !== 'undefined' && BL_SYS.load) ? (BL_SYS.load() || {}) : {};
    const hasRubber = Array.isArray(st0.charms) && st0.charms.includes('rubber');
    const hasWoodlouse = Array.isArray(st0.steeds) && st0.steeds.includes('woodlouse');
    const hasEnzyme = st0.activeClass === 'enzyme';
    let shieldLeft = (hasRubber ? 1 : 0) + (hasWoodlouse ? 1 : 0) + (hasEnzyme ? 1 : 0);
    const shieldSrc = [hasWoodlouse && 'Woodlouse', hasRubber && 'Rubber', hasEnzyme && 'Enzyme'].filter(Boolean).join('+');

    let phase = eng.mode === 'shaft' ? 'shaft_pick' : 'room'; // 'shaft_pick' | 'shaft_q' | 'room' | 'room_q' | 'ambush_q' | 'gamble' | 'choice' | 'done' | 'banked'
    let floor = 0, lives = 2, bag = 0, choiceOut = '', rewardSummary = '', activeQ = null, stepInFloor = 0, bankNote = '';
    let ambushCtx = null, gambleCtx = null, shaftEv = null, shaftEvUsed = false, shaftBanner = '';
    const NF = eng.mode === 'shaft' ? 3 : 2;
    const MULT = eng.mode === 'shaft' ? [1, 1.5, 2] : [1, 2];
    const LAYOUTS = [
      ['1,1', '3,1', '1,3', '3,3'],
      ['2,0', '1,1', '3,3', '2,4']
    ];
    const RELIC_PROMPTS = [
      { title: '⚙️ Humming Brass Valve', text: 'A pressurised First-Lab pipe hisses beside a locked specimen drawer. Risk turning the wheel?', pull: '🎲 Turn the Valve! (60% Jackpot / 40% Ambush)', safe: 'Walk past safely (+5c)' },
      { title: '🧪 Bubbling Sample Jar', text: 'An unlabelled jar glows faintly on a stone ledge — treasure coins glint at the bottom!', pull: '🎲 Reach inside! (60% Jackpot / 40% Ambush)', safe: 'Leave it sealed (+5c)' },
      { title: '📦 Dusty Supply Crate', text: 'A bolted crate rattles slightly as you approach. Could be vintage coins — or a grumpy specimen!', pull: '🎲 Pry open the lid! (60% Jackpot / 40% Ambush)', safe: 'Pocket loose bolts (+5c)' }
    ];
    const rollShaftEvent = f => {
      shaftEvUsed = false;
      const r = Math.random();
      if (r < 0.30) return { type: 'vein', ic: '✨', title: 'RICH MINERAL VEIN!', bg: '#14532d', bd: '#4ade80', text: `Sparkling seam ahead — digging ${eng.stageWord} ${f + 1} pays DOUBLE coins!` };
      if (r < 0.62) return { type: 'pocket', ic: '🎁', title: 'GLOWING SIDE-POCKET!', bg: '#3b0764', bd: '#c084fc', text: 'A narrow glittering alcove splits off the wall — pry it open for a 60% jackpot + Mistake Shield (or risk a 40% ambush!)?' };
      if (r < 0.82) return { type: 'quake', ic: '⚠️', title: 'UNSTABLE CEILING!', bg: '#7f1d1d', bd: '#f87171', text: `Pebbles rattle overhead! Brave ${eng.stageWord} ${f + 1} for a +20c nerve bonus — or bank safely now!` };
      return { type: 'kit', ic: '🧰', title: 'ABANDONED MINER\'S KIT!', bg: '#1e3a8a', bd: '#60a5fa', text: 'Someone left a dusty brass first-aid tin on a ledge — grab a free +1 ❤️ or +1 🛡️ Mistake Shield!' };
    };
    if (eng.mode === 'shaft') shaftEv = rollShaftEvent(0);

    let room = null;
    const initRoom = f => {
      const isDelve = eng.mode === 'delve';
      const walls = new Set(LAYOUTS[f % LAYOUTS.length]);
      ['0,2', '3,2', '4,2', ...(isDelve ? ['0,0'] : [])].forEach(k0 => walls.delete(k0));
      const chest = walls.has('2,0') ? { x: 0, y: 4, got: false } : { x: 2, y: 0, got: false };
      const key = isDelve ? null : (walls.has('2,4') ? { x: 1, y: 4, got: false } : { x: 2, y: 4, got: false });
      const rope = isDelve ? { x: 0, y: 0 } : null;
      const reserved = new Set(['0,2', '3,2', '4,2', `${chest.x},${chest.y}`, ...(key ? [`${key.x},${key.y}`] : []), ...(rope ? [`${rope.x},${rope.y}`] : [])]);
      const openPool = [];
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
        const k0 = `${x},${y}`;
        if (!walls.has(k0) && !reserved.has(k0)) openPool.push(k0);
      }
      const myst = new Set();
      while (myst.size < 3 && openPool.length) {
        myst.add(openPool.splice(Math.floor(Math.random() * openPool.length), 1)[0]);
      }
      room = {
        walls, px: 0, py: 2,
        chest,
        guard: { x: 3, y: 2, calm: false },
        key, rope,
        exit: { x: 4, y: 2 },
        myst, seen: new Set(['0,2']),
        tone: 'info',
        msg: isDelve
          ? `Floor ${f + 1}/${NF} (${MULT[f]}×): Torchlight flickers ahead! Explore ❓ mystery tiles, loot 🪙 chest (watch for mimics!), calm ${eng.guardIc} ${eng.guardName}, or bank via ${eng.ropeIc} ${eng.ropeName}.`
          : `Floor ${f + 1}/${NF}: Torchlight flickers ahead! Explore ❓ mystery tiles, grab 🗝️ ${eng.keyName}, loot 🪙 chest (watch for mimics!), calm ${eng.guardIc} ${eng.guardName} & reach 🚪 ${eng.exitName}!`
      };
    };
    if (eng.mode !== 'shaft') initRoom(0);

    const cleanupKey = () => { if (window._blMainDunKey) { document.removeEventListener('keydown', window._blMainDunKey); window._blMainDunKey = null; } };
    const closeDun = () => { cleanupKey(); if (modalWrap) modalWrap.remove(); else panelEl.hidden = true; };
    const canAct = () => typeof window === 'undefined' || typeof window.BL_EXP_CAN_ACT !== 'function' || !!window.BL_EXP_CAN_ACT();
    const todayKey = () => (window.CBSNet && CBSNet.today) ? CBSNet.today() : new Date().toLocaleDateString('en-CA');

    const bankEarly = (reason) => {
      cleanupKey();
      phase = 'banked';
      bankNote = reason;
      if (!canAct()) {
        rewardSummary = '🔒 View-only mode — reconnect to bank dungeon coins!';
        draw();
        return;
      }
      if (bag > 0 && typeof BL_SYS !== 'undefined') {
        const stCheck = BL_SYS.load(), tdy = todayKey();
        if (stCheck.claimedToday && stCheck.claimedToday['dun:' + d.id] === tdy) {
          rewardSummary = 'Daily dungeon coin reward already claimed today!';
        } else {
          const sciKey = d.repGuild || (d.sci === 'b' ? 'bio' : d.sci === 'c' ? 'chem' : 'phys');
          const aw = BL_SYS.award({ coins: bag, sci: sciKey, rep: 10, onceKey: 'dunbank:' + d.id });
          if (aw.ok) {
            const stAfter = BL_SYS.load();
            stAfter.claimedToday['dunbank_amt:' + d.id + ':' + tdy] = bag;
            BL_SYS.save(stAfter);
          }
          rewardSummary = aw.ok ? `Safely banked +${aw.coins}c & +${aw.rep} ${sciKey.toUpperCase()} Rep!` : `Haul already banked today — push all the way to the Vault for the remaining Vault reward, shortcut & drop!`;
        }
      } else {
        rewardSummary = 'Returned safely to the entrance (0 coins lost).';
      }
      draw();
    };

    const launchAmbush = (title, bonusCoins, grantShield, returnPhase, onCalmMsg) => {
      cleanupKey();
      activeQ = nextQ();
      ambushCtx = { title, bonusCoins, grantShield, returnPhase, onCalmMsg };
      phase = 'ambush_q';
      draw();
    };

    const tryMove = (nx, ny) => {
      if (phase !== 'room' || !room || nx < 0 || nx > 4 || ny < 0 || ny > 4) return;
      if (Math.abs(nx - room.px) + Math.abs(ny - room.py) !== 1) return;
      if (room.walls.has(`${nx},${ny}`)) { room.tone = 'info'; room.msg = `${eng.wallIc} Blocked! Walk around the obstacle.`; draw(); return; }
      if (!room.guard.calm && nx === room.guard.x && ny === room.guard.y) {
        cleanupKey();
        activeQ = nextQ();
        phase = 'room_q';
        draw();
        return;
      }
      room.px = nx; room.py = ny;
      room.seen.add(`${nx},${ny}`);
      room.tone = 'info';

      // Mystery tile surprise!
      const mk = `${nx},${ny}`;
      if (room.myst && room.myst.has(mk)) {
        room.myst.delete(mk);
        const r = Math.random();
        if (r < 0.28) {
          const c = Math.round((12 + Math.floor(Math.random() * 9)) * MULT[floor]);
          bag += c;
          room.tone = 'good';
          room.msg = `💎 GLITTERING STASH! Hidden coins glint beneath a loose flagstone: +${c}c added to bag!`;
        } else if (r < 0.56) {
          const c = Math.round(18 * MULT[floor]);
          return launchAmbush(`⚡ SUDDEN AMBUSH! A lurking specimen drops from the ceiling!`, c, true, 'room', `✓ Ambush calmed! Snagged +${c}c & +1 🛡️ Mistake Shield!`);
        } else if (r < 0.78) {
          const rp = RELIC_PROMPTS[Math.floor(Math.random() * RELIC_PROMPTS.length)];
          gambleCtx = Object.assign({ jackpot: Math.round(26 * MULT[floor]), ambushGain: Math.round(18 * MULT[floor]) }, rp);
          phase = 'gamble';
          draw();
          return;
        } else {
          if (lives < 2) {
            lives++;
            room.tone = 'good';
            room.msg = `🩹 FIRST-LAB AID KIT! Patched up +1 ❤️ (now ${lives}/2 hearts)!`;
          } else {
            shieldLeft++;
            room.tone = 'good';
            room.msg = `🛡️ FIRST-LAB AID KIT! Found a spare Mistake Shield (+1 🛡️, now ${shieldLeft})!`;
          }
        }
      }

      // Chest suspense (30% Lab-Cupboard Mimic!)
      if (!room.chest.got && nx === room.chest.x && ny === room.chest.y) {
        room.chest.got = true;
        if (Math.random() < 0.30) {
          const c = Math.round(24 * MULT[floor]);
          return launchAmbush(`👹 CHOMP! IT'S A LAB-CUPBOARD MIMIC! Calm it for DOUBLE treasure (+${c}c)!`, c, false, 'room', `✓ Mimic calmed & purring! Scored DOUBLE treasure: +${c}c!`);
        }
        const c = Math.round(12 * MULT[floor]);
        bag += c;
        const extraShield = Math.random() < 0.25;
        if (extraShield) shieldLeft++;
        room.tone = 'good';
        room.msg = `🪙 Opened hidden chest: +${c}c!${extraShield ? ' Plus a spare 🛡️ Mistake Shield!' : ''} (Bag: ${bag}c)`;
      }
      if (room.key && !room.key.got && nx === room.key.x && ny === room.key.y) {
        room.key.got = true;
        room.tone = 'good';
        room.msg = `🗝️ Picked up ${eng.keyName}! Calm ${eng.guardName} & head to ${eng.exitName} on the east wall!`;
      }
      if (room.rope && nx === room.rope.x && ny === room.rope.y) {
        return bankEarly(`Climbed out via ${eng.ropeName} with your unbanked loot intact!`);
      }
      if (nx === room.exit.x && ny === room.exit.y) {
        if (room.guard && !room.guard.calm) {
          room.tone = 'danger';
          room.msg = `⚔️ Calm ${eng.guardName} first before passing through ${eng.exitName}!`;
          draw(); return;
        }
        if (room.key && !room.key.got) {
          room.tone = 'danger';
          room.msg = `🔒 ${eng.exitName} is locked — grab the 🗝️ ${eng.keyName} first!`;
          draw(); return;
        }
        if (floor + 1 < NF) {
          floor++;
          initRoom(floor);
        } else {
          cleanupKey();
          phase = 'choice';
        }
      }
      draw();
    };

    const renderHeader = () => `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap">
      <div>
        <span style="font:800 10px ui-monospace,monospace;background:#111;color:#facc15;padding:2px 6px;border-radius:3px;margin-right:5px">${eng.tag}</span>
        <b style="font-size:15.5px">🚪 ${d.name} (${d.zone})</b>
      </div>
      <div style="display:flex;gap:8px;align-items:center;font-size:12.5px;font-weight:700">
        <span>${'❤️'.repeat(Math.max(0, lives))}${'🖤'.repeat(Math.max(0, 2 - lives))}</span>
        ${shieldLeft > 0 ? `<span style="background:#fef9c3;border:1px solid #ca8a04;padding:1px 5px;font-size:11px">🛡️ ${shieldLeft}${shieldSrc ? ` (${shieldSrc})` : ''}</span>` : ''}
        <span style="background:#18181b;color:#fde047;padding:2px 6px;border-radius:3px">🪙 Bag: ${bag}c</span>
        <button type="button" id="dunCloseBtn" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Exit</button>
      </div>
    </div>`;

    const renderShaftBar = () => `<div style="background:${eng.bg};color:#fff;border:2px solid ${eng.border || '#facc15'};padding:9px;margin-bottom:9px;border-radius:4px">
      <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px;flex-wrap:wrap;gap:6px">
        <span><b>${eng.icon} ${eng.stageWord} ${floor + 1}/${NF}:</b> ${eng.stages[floor]}</span>
        <span style="color:#fde047"><b>Multiplier: ${MULT[floor]}×</b></span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(${NF},1fr);gap:5px">${eng.stages.map((stNm, i) => {
        const dn = i < floor, cur = i === floor;
        return `<div style="text-align:center;padding:6px 4px;border:2px solid ${cur ? '#facc15' : dn ? '#22c55e' : '#475569'};background:${cur ? '#312e81' : dn ? '#14532d' : '#0f172a'};font:800 11px Barlow;border-radius:3px">
          ${eng.stageWord} ${i + 1} ${dn ? '✓' : cur ? eng.icon : i === NF - 1 ? eng.endIc : eng.rockIc}<br><span style="font-size:10px;color:#fde047">${MULT[i]}× · ${stNm}</span>
        </div>`;
      }).join('')}</div>
    </div>`;

    const renderRoomGrid = () => {
      const cells = [];
      for (let y = 0; y < 5; y++) {
        for (let x = 0; x < 5; x++) {
          const k0 = `${x},${y}`;
          const isMe = x === room.px && y === room.py;
          const isWall = room.walls.has(k0);
          const dist = Math.abs(x - room.px) + Math.abs(y - room.py);
          const isAdj = dist === 1 && !isWall;
          const inTorch = dist <= 2 || (room.seen && room.seen.has(k0));
          const isMyst = room.myst && room.myst.has(k0);
          let ic = '', bg = eng.cell, bd = isAdj ? '#facc15' : '#3f3f46';
          if (isWall) { ic = eng.wallIc; bg = eng.wall; bd = '#111'; }
          else if (isMe) { ic = '🧙'; bg = '#15803d'; bd = '#fde047'; }
          else if (!room.guard.calm && x === room.guard.x && y === room.guard.y) { ic = eng.guardIc; bg = '#7f1d1d'; bd = '#f87171'; }
          else if (!room.chest.got && x === room.chest.x && y === room.chest.y) { ic = '🪙'; bg = '#713f12'; }
          else if (room.key && !room.key.got && x === room.key.x && y === room.key.y) { ic = '🗝️'; bg = '#1e3a8a'; }
          else if (room.rope && x === room.rope.x && y === room.rope.y) { ic = eng.ropeIc; bg = '#14532d'; }
          else if (x === room.exit.x && y === room.exit.y) { ic = room.key && !room.key.got ? '🔒' : '🚪'; bg = '#4c1d95'; }
          else if (isMyst) { ic = '❓'; bg = '#4c1d95'; bd = isAdj ? '#facc15' : '#a855f7'; }
          const dim = !inTorch && !isMe ? 'filter:brightness(0.46);' : '';
          cells.push(`<button type="button" data-dcell="${x},${y}" ${isWall || isMe ? 'disabled' : ''} style="height:46px;font-size:21px;border:2px solid ${bd};background:${bg};color:#fff;border-radius:4px;cursor:${isWall || isMe ? 'default' : 'pointer'};box-shadow:${isAdj ? '0 0 0 1.5px #facc15 inset' : 'none'};${dim}">${ic}</button>`);
        }
      }
      const msgCol = room.tone === 'good' ? '#14532d' : room.tone === 'danger' ? '#7f1d1d' : 'rgba(0,0,0,.42)';
      const msgBd = room.tone === 'good' ? '#4ade80' : room.tone === 'danger' ? '#f87171' : '#facc15';
      return `<div style="background:${eng.bg};border:2.5px solid #111;border-radius:5px;padding:9px;margin-bottom:8px;color:#fff">
        <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px;flex-wrap:wrap;gap:6px">
          <b>🔥 ${eng.floors[floor] || `Floor ${floor + 1}`} (${floor + 1}/${NF}) · ${room.myst ? room.myst.size : 0} ❓ left</b>
          <span style="color:#fde047">${room.key ? (room.key.got ? `✓ ${eng.keyName} held` : `🗝️ Find ${eng.keyName}`) : `${eng.ropeIc} Step on Rope to Bank`}</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;max-width:290px;margin:0 auto">${cells.join('')}</div>
        <div style="display:flex;justify-content:center;gap:5px;margin-top:7px">
          <button type="button" data-dstep="0,-1" style="padding:3px 10px;font:800 13px Barlow;border:1.5px solid #facc15;background:#27272a;color:#fff;border-radius:3px;cursor:pointer" title="Move Up (W / ↑)">⬆</button>
          <button type="button" data-dstep="-1,0" style="padding:3px 10px;font:800 13px Barlow;border:1.5px solid #facc15;background:#27272a;color:#fff;border-radius:3px;cursor:pointer" title="Move Left (A / ←)">⬅</button>
          <button type="button" data-dstep="0,1" style="padding:3px 10px;font:800 13px Barlow;border:1.5px solid #facc15;background:#27272a;color:#fff;border-radius:3px;cursor:pointer" title="Move Down (S / ↓)">⬇</button>
          <button type="button" data-dstep="1,0" style="padding:3px 10px;font:800 13px Barlow;border:1.5px solid #facc15;background:#27272a;color:#fff;border-radius:3px;cursor:pointer" title="Move Right (D / →)">➡</button>
        </div>
        <div style="margin-top:6px;font-size:12.5px;background:${msgCol};border-left:4px solid ${msgBd};padding:6px 8px;border-radius:3px;color:#f8fafc">${room.msg}</div>
      </div>`;
    };

    const renderQuestionBox = (titleTxt, q) => `<div style="background:#18181b;color:#fff;border:2px solid #facc15;padding:10px 12px;border-radius:4px">
      <div style="font:800 12px ui-monospace,monospace;color:#facc15;margin-bottom:4px">${titleTxt}</div>
      ${q.fig ? `<div style="background:#fff;color:#111;padding:6px;border-radius:4px;margin-bottom:6px">${q.fig}</div>` : ''}
      <div style="font-size:14.5px;font-weight:700;margin-bottom:8px">${q.q}</div>
      <div style="display:grid;gap:6px">${q.opts.map((opt, i) => `<button type="button" data-ans="${i}" style="text-align:left;padding:7px 10px;font:700 13px Barlow;border:2px solid #666;background:#27272a;color:#fff;cursor:pointer">${opt.text}</button>`).join('')}</div>
      <div id="dunFeedback" style="margin-top:6px;font-size:12.5px;font-weight:700"></div>
    </div>`;

    function draw() {
      cleanupKey();
      let body = '';
      if (phase === 'shaft_pick') {
        const evHtml = shaftEv ? `<div style="background:${shaftEv.bg};color:#fff;border:2px solid ${shaftEv.bd};padding:8px 10px;border-radius:4px;margin-bottom:8px;font-size:13px">
          <b style="color:${shaftEv.bd}">${shaftEv.ic} ${shaftEv.title}</b> ${shaftEv.text}
        </div>` : '';
        const banHtml = shaftBanner ? `<div style="background:#dcfce7;color:#14532d;border:2px solid #16a34a;padding:6px 9px;border-radius:4px;margin-bottom:8px;font-size:13px;font-weight:700">${shaftBanner}</div>` : '';
        const digBonusTxt = shaftEv && shaftEv.type === 'vein' ? ' · 2× VEIN!' : (shaftEv && shaftEv.type === 'quake' ? ' · +20c NERVE!' : '');
        body = `${renderShaftBar()}${evHtml}${banHtml}
          <p style="font-size:13.5px;margin:0 0 9px">${floor === 0 ? `Push down all 3 vertical strata for <b>${d.name}</b>'s Vault &amp; Shortcut — or bank your unbanked bag safely between depths!` : `✓ <b>${eng.stageWord} ${floor}</b> cleared! Your unbanked bag holds <b>${bag} coins</b>. Dig deeper for <b>${MULT[floor]}×</b> loot &amp; the Vault, or bank safely now?`}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" id="dunDigBtn" style="padding:7px 12px;font:800 13px Barlow;border:2px solid #111;background:#facc15;color:#111;cursor:pointer">${eng.icon} Dig ${eng.stageWord} ${floor + 1} (${MULT[floor]}×${digBonusTxt} · 1 Q) →</button>
            ${shaftEv && shaftEv.type === 'pocket' && !shaftEvUsed ? `<button type="button" id="dunPocketBtn" style="padding:7px 12px;font:800 13px Barlow;border:2px solid #111;background:#9333ea;color:#fff;cursor:pointer">🎲 Pry Glowing Side-Pocket?</button>` : ''}
            ${shaftEv && shaftEv.type === 'kit' && !shaftEvUsed ? `<button type="button" id="dunKitBtn" style="padding:7px 12px;font:800 13px Barlow;border:2px solid #111;background:#2563eb;color:#fff;cursor:pointer">🧰 Grab Miner's Kit (+1 ❤️/🛡️)</button>` : ''}
            ${bag > 0 ? `<button type="button" id="dunBankBtn" style="padding:7px 12px;font:800 13px Barlow;border:2px solid #111;background:#16a34a;color:#fff;cursor:pointer">🪢 Bank ${bag}c Safely</button>` : ''}
          </div>`;
      } else if (phase === 'shaft_q') {
        body = `${renderShaftBar()}${renderQuestionBox(`${eng.icon} ${eng.stageWord.toUpperCase()} ${floor + 1}/${NF} · ${eng.stages[floor]}`, activeQ)}`;
      } else if (phase === 'room') {
        body = renderRoomGrid();
      } else if (phase === 'gamble' && gambleCtx) {
        body = `<div style="background:#3b0764;color:#fff;border:2.5px solid #c084fc;padding:11px 13px;border-radius:5px">
          <div style="font:800 11px ui-monospace,monospace;color:#facc15;margin-bottom:3px">MYSTERY TILE · RISK OR PLAY IT SAFE?</div>
          <div style="font-size:16px;font-weight:800;margin-bottom:5px">${gambleCtx.title}</div>
          <p style="font-size:13.5px;margin:0 0 10px;color:#f3e8ff">${gambleCtx.text}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" id="dunGamblePull" style="padding:7px 12px;font:800 13px Barlow;border:2px solid #111;background:#facc15;color:#111;cursor:pointer">${gambleCtx.pull}</button>
            <button type="button" id="dunGambleSafe" style="padding:7px 12px;font:800 13px Barlow;border:2px solid #fff;background:#1e1b2e;color:#fff;cursor:pointer">${gambleCtx.safe}</button>
          </div>
        </div>`;
      } else if (phase === 'ambush_q' && ambushCtx) {
        body = `${renderQuestionBox(ambushCtx.title, activeQ)}`;
      } else if (phase === 'room_q') {
        body = `${renderQuestionBox(`${eng.guardIc} ${eng.guardName} · Floor ${floor + 1}/${NF} — Answer to Calm & Pass!`, activeQ)}`;
      } else if (phase === 'choice') {
        body = `<div style="background:#fffdf5;border:2px solid #b45309;padding:10px 12px;border-radius:4px">
          <div style="font:800 11px ui-monospace,monospace;color:#b45309;margin-bottom:3px">VAULT CLIMAX · WEIRD CHOICE ROOM</div>
          <div style="font-size:15.5px;font-weight:800;margin-bottom:4px">${d.choice.title}</div>
          <p style="font-size:13.5px;margin:0 0 8px">${d.choice.prompt}</p>
          <div style="display:grid;gap:6px">${d.choice.opts.map((o, i) => `<button type="button" data-ch="${i}" style="text-align:left;padding:7px 10px;font:700 13px Barlow;border:2px solid #111;background:#fff;cursor:pointer">▸ ${o.lbl}</button>`).join('')}</div>
        </div>`;
      } else if (phase === 'banked') {
        body = `<div style="padding:10px;background:#fef3c7;border:2px solid #d97706;margin-bottom:8px">
          <b>🪢 RETURNED SAFELY: ${d.name}</b><div style="font-size:13.5px;margin-top:4px">${bankNote}</div>
          <div style="font-size:13.5px;font-weight:800;color:#92400e;margin-top:5px">${rewardSummary}</div>
        </div>
        <button type="button" id="dunDoneBtn" style="padding:6px 12px;font:800 13px Barlow;border:2px solid #111;background:#facc15;cursor:pointer">Return to Map →</button>`;
      } else {
        body = `<div style="padding:10px;background:#dcfce7;border:2px solid #16a34a;margin-bottom:8px">
          <b>🏆 DUNGEON CLEARED: ${d.name}!</b><div style="font-size:13.5px;margin-top:4px">${choiceOut}</div>
          <div style="font-size:13.5px;font-weight:800;color:#14532d;margin-top:6px">${rewardSummary || d.reward}</div>
        </div>
        <button type="button" id="dunDoneBtn" style="padding:6px 12px;font:800 13px Barlow;border:2px solid #111;background:#facc15;cursor:pointer">Claim &amp; Return to Map →</button>`;
      }

      panelEl.innerHTML = `<div style="background:#f6f4ee;color:#111;border-bottom:2px solid #111;padding:11px 14px">${renderHeader()}${body}</div>`;

      const dcBtn = panelEl.querySelector('#dunCloseBtn');
      if (dcBtn) dcBtn.onclick = closeDun;
      const doneBtn = panelEl.querySelector('#dunDoneBtn');
      if (doneBtn) doneBtn.onclick = closeDun;
      const digBtn = panelEl.querySelector('#dunDigBtn');
      if (digBtn) digBtn.onclick = () => { shaftBanner = ''; activeQ = nextQ(); phase = 'shaft_q'; draw(); };
      const bankBtn = panelEl.querySelector('#dunBankBtn');
      if (bankBtn) bankBtn.onclick = () => bankEarly(`Haul banked cleanly before ${eng.stageWord} ${floor + 1}!`);
      const pocketBtn = panelEl.querySelector('#dunPocketBtn');
      if (pocketBtn) pocketBtn.onclick = () => {
        shaftEvUsed = true;
        if (Math.random() < 0.60) {
          const c = Math.round(22 * MULT[floor]);
          bag += c; shieldLeft++;
          shaftBanner = `💎 JACKPOT SIDE-POCKET! Snagged +${c}c & +1 🛡️ Mistake Shield!`;
          draw();
        } else {
          const c = Math.round(18 * MULT[floor]);
          launchAmbush(`⚡ SIDE-POCKET AMBUSH! A startled rock-dweller leaps out!`, c, false, 'shaft_pick', `✓ Ambush calmed! Grabbed +${c}c from the alcove!`);
        }
      };
      const kitBtn = panelEl.querySelector('#dunKitBtn');
      if (kitBtn) kitBtn.onclick = () => {
        shaftEvUsed = true;
        if (lives < 2) { lives++; shaftBanner = `🧰 Used Miner's Kit: restored +1 ❤️ (now ${lives}/2 hearts)!`; }
        else { shieldLeft++; shaftBanner = `🧰 Used Miner's Kit: gained +1 🛡️ Mistake Shield (now ${shieldLeft})!`; }
        draw();
      };
      const gPull = panelEl.querySelector('#dunGamblePull');
      if (gPull && gambleCtx) gPull.onclick = () => {
        const g = gambleCtx; gambleCtx = null;
        if (Math.random() < 0.60) {
          bag += g.jackpot;
          room.tone = 'good';
          room.msg = `💎 NERVE PAID OFF! Popped open a hidden cache: +${g.jackpot}c! (Bag: ${bag}c)`;
          phase = 'room'; draw();
        } else {
          launchAmbush(`⚡ TRAP SPRUNG! Something jumps out of ${g.title}!`, g.ambushGain, true, 'room', `✓ Trap calmed! Claimed +${g.ambushGain}c & +1 🛡️ Mistake Shield!`);
        }
      };
      const gSafe = panelEl.querySelector('#dunGambleSafe');
      if (gSafe && gambleCtx) gSafe.onclick = () => {
        gambleCtx = null; bag += 5;
        room.tone = 'info';
        room.msg = `Played it smart & pocketed +5c safely. (Bag: ${bag}c)`;
        phase = 'room'; draw();
      };

      panelEl.querySelectorAll('[data-dcell]').forEach(btn => btn.onclick = () => {
        const [cx, cy] = btn.dataset.dcell.split(',').map(Number);
        if (Math.abs(cx - room.px) + Math.abs(cy - room.py) === 1) {
          tryMove(cx, cy);
        } else {
          // Smart 1-step walk toward any clicked tile!
          const dx = cx - room.px, dy = cy - room.py;
          const opts = Math.abs(dx) >= Math.abs(dy)
            ? [[room.px + Math.sign(dx), room.py], [room.px, room.py + Math.sign(dy)]]
            : [[room.px, room.py + Math.sign(dy)], [room.px + Math.sign(dx), room.py]];
          const pick = opts.find(([tx, ty]) => (tx !== room.px || ty !== room.py) && tx >= 0 && tx <= 4 && ty >= 0 && ty <= 4 && !room.walls.has(`${tx},${ty}`));
          if (pick) tryMove(pick[0], pick[1]);
          else { room.msg = 'Move onto a yellow-bordered tile (or use Arrow/WASD / ⬆⬇⬅➡ buttons) to walk around walls!'; draw(); }
        }
      });
      panelEl.querySelectorAll('[data-dstep]').forEach(btn => btn.onclick = () => {
        const [dx, dy] = btn.dataset.dstep.split(',').map(Number);
        tryMove(room.px + dx, room.py + dy);
      });
      window._blMainDunKey = ev => {
        if (!panelEl || !panelEl.isConnected || panelEl.hidden || !panelEl.querySelector('#dunCloseBtn')) { cleanupKey(); return; }
        if (ev.key === 'Escape') { ev.preventDefault(); closeDun(); return; }
        if (phase !== 'room') return;
        const dm = { ArrowUp: [0, -1], w: [0, -1], W: [0, -1], ArrowDown: [0, 1], s: [0, 1], S: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0], ArrowRight: [1, 0], d: [1, 0], D: [1, 0] }[ev.key];
        if (!dm) return;
        ev.preventDefault();
        tryMove(room.px + dm[0], room.py + dm[1]);
      };
      document.addEventListener('keydown', window._blMainDunKey);

      panelEl.querySelectorAll('[data-ans]').forEach(b => b.onclick = () => {
        const q = activeQ, picked = q.opts[+b.dataset.ans];
        const fb = panelEl.querySelector('#dunFeedback');
        if (!q.recorded && q.raw && q.raw.id && !(typeof window !== 'undefined' && window.BL_PREVIEW_SANDBOX) && typeof QE !== 'undefined' && QE.recordAnswer) {
          q.recorded = true;
          try { QE.recordAnswer(q.raw, !!(picked && picked.ok)); if (QE.save) QE.save(); } catch (e) {}
        }
        if (picked && picked.ok) {
          if (phase === 'ambush_q' && ambushCtx) {
            const ac = ambushCtx; ambushCtx = null;
            bag += ac.bonusCoins || 0;
            if (ac.grantShield) shieldLeft++;
            if (ac.returnPhase === 'shaft_pick') {
              shaftBanner = ac.onCalmMsg;
              phase = 'shaft_pick';
            } else {
              room.tone = 'good';
              room.msg = ac.onCalmMsg;
              phase = 'room';
            }
            draw();
          } else if (phase === 'shaft_q') {
            const baseGain = Math.round(12 * MULT[floor]);
            const extra = shaftEv && shaftEv.type === 'vein' ? baseGain : (shaftEv && shaftEv.type === 'quake' ? 20 : 0);
            bag += baseGain + extra;
            stepInFloor++;
            if (floor + 1 >= NF) { phase = 'choice'; }
            else {
              floor++;
              shaftBanner = extra ? `✨ Seam bonus collected: +${baseGain + extra}c total!` : '';
              shaftEv = rollShaftEvent(floor);
              phase = 'shaft_pick';
            }
            draw();
          } else {
            const gain = Math.round(12 * MULT[floor]);
            bag += gain;
            room.guard.calm = true;
            room.px = room.guard.x; room.py = room.guard.y;
            room.seen.add(`${room.px},${room.py}`);
            room.tone = 'good';
            room.msg = `✓ ${eng.guardName} calmed! +${gain}c added to bag — ${eng.exitName} is clear!`;
            phase = 'room';
            draw();
          }
        } else if (shieldLeft > 0) {
          shieldLeft--;
          b.disabled = true; b.style.opacity = '0.35';
          if (fb) { fb.style.color = '#fde047'; fb.innerHTML = '🛡️ Mistake Shield erased that hit! Pick again.' + (q.x ? ' Hint: ' + q.x : ''); }
        } else {
          lives--;
          if (lives <= 0) {
            const salvaged = Math.floor(bag / 2);
            bag = salvaged;
            return bankEarly(salvaged > 0 ? `Your safety line snapped! You scrambled back to the entrance salvaging half your bag (${salvaged}c).` : 'Your safety line snapped! You scrambled safely back to the entrance.');
          }
          panelEl.querySelectorAll('[data-ans]').forEach(x => { x.disabled = true; x.style.opacity = '0.45'; });
          if (fb) {
            fb.style.color = '#fca5a5';
            fb.innerHTML = `Not quite (−1 ❤️)! ${q.x ? '<span style="color:#e5e5e5">' + q.x + '</span> ' : ''}<button type="button" id="dunNextQ" style="margin-left:6px;padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#fde047;color:#111;cursor:pointer">Try a fresh question →</button>`;
            const nq = panelEl.querySelector('#dunNextQ');
            if (nq) nq.onclick = () => { activeQ = nextQ(); draw(); };
          }
        }
      });

      panelEl.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => {
        if (!canAct()) {
          choiceOut = '🔒 View-only mode — reconnect so your dungeon completion & drops are saved!';
          rewardSummary = '';
          phase = 'done';
          draw();
          return;
        }
        const chosen = d.choice.opts[+b.dataset.ch];
        choiceOut = chosen.out;
        phase = 'done';
        if (typeof BL_SYS !== 'undefined') {
          const st = BL_SYS.load(), tdy = todayKey();
          const alreadyBanked = (st.claimedToday && st.claimedToday['dunbank:' + d.id] === tdy) ? (+st.claimedToday['dunbank_amt:' + d.id + ':' + tdy] || 0) : 0;
          const alreadyBankRep = (st.claimedToday && st.claimedToday['dunbank:' + d.id] === tdy) ? 10 : 0;
          let dirty = false;
          if (!st.questsDone.includes(d.unlockQuest)) { st.questsDone.push(d.unlockQuest); dirty = true; }
          st.dungeonsCleared = st.dungeonsCleared || [];
          if (!st.dungeonsCleared.includes(d.id)) { st.dungeonsCleared.push(d.id); dirty = true; }
          if (chosen.note && !(st.notesFound || []).includes(chosen.note)) {
            st.notesFound = (st.notesFound || []).concat(chosen.note); dirty = true;
            if (typeof BL_END !== 'undefined' && BL_END.openNotePopup) setTimeout(() => BL_END.openNotePopup(chosen.note, true), 60);
          }
          if (dirty) BL_SYS.save(st);
          const sciKey = d.repGuild || (d.sci === 'b' ? 'bio' : d.sci === 'c' ? 'chem' : 'phys');
          const totalCoins = Math.max(0, (d.coins || 60) + bag + (chosen.bonusCoins || 0) - alreadyBanked);
          const remRep = Math.max(0, 25 - alreadyBankRep);
          const aw = BL_SYS.award({ coins: totalCoins, sci: sciKey, rep: remRep, onceKey: 'dun:' + d.id });
          const dr = d.drop && BL_SYS.grantWearable ? BL_SYS.grantWearable(d.drop) : null;
          const dropTxt = dr && dr.ok ? (dr.already ? ` · 🎒 ${dr.name} (already in Wardrobe)` : ` · 🎁 Wardrobe Drop: ${dr.name}!`) : '';
          rewardSummary = (aw.ok
            ? `Claimed: +${aw.coins}c${alreadyBanked ? ` (after ${alreadyBanked}c banked earlier today)` : ` (incl. +${bag}c delve bag!)`} & +${aw.rep} ${sciKey.toUpperCase()} Rep${aw.rankedUp || ''}!`
            : 'Daily dungeon coin reward already claimed today (shortcut & drop stay unlocked!).') + dropTxt;
        }
        draw();
        if (onComplete) onComplete(d);
      });
    }
    draw();
  }

  function ensureShopModalCss() {
    if (typeof document === 'undefined' || document.getElementById('advStoryCss') || document.getElementById('blDunModalCss')) return;
    const s = document.createElement('style');
    s.id = 'blDunModalCss';
    s.textContent = '.advstory{position:fixed;inset:0;background:rgba(15,23,42,.72);z-index:9999;display:grid;place-items:center;padding:16px;overflow:auto}.advstory .bx{background:#fffdf5;color:#111;border:3px solid #111;box-shadow:6px 6px 0 #111;width:min(94vw,680px);max-height:90vh;overflow:auto}';
    document.head.appendChild(s);
  }

  function openShop(id, panelEl, onUpdate, opts = {}) {
    const sh = SHOPS[id]; if (!sh) return;
    let modalWrap = null;
    const onShopEsc = ev => {
      if (ev.key !== 'Escape' || !modalWrap || !modalWrap.isConnected) return;
      const open = document.querySelectorAll('.advstory');
      if (open[open.length - 1] === modalWrap) closeShopModal();
    };
    const closeShopModal = () => { document.removeEventListener('keydown', onShopEsc); if (modalWrap) modalWrap.remove(); };
    /* item effect key (Hydrated Cobalt Vial sets the same Guardian debuff as the Anhydrous Dust Pouch) */
    const buffKeyOf = itemId => itemId === 'kiln_rain' ? 'anhydrous' : itemId;
    /* prices: the Barge's weekend audit discount and the Periodic Mineral Cabinet museum perk (10% at every regional shop) stack */
    const MINERAL_CABINET = ['bluecuso4', 'drycore', 'alkalicrust', 'bitumen'];
    const priceFor = (it, st) => {
      let f = 1;
      const b = (st && st.shopBuffs) || {};
      if (id === 'barge' && b.bargeDiscount) f *= 0.9;
      const don = Array.isArray(st && st.museumDonated) ? st.museumDonated : [];
      if (MINERAL_CABINET.every(x => don.includes(x))) f *= 0.9;
      return f < 1 ? Math.max(1, Math.round(it.cost * f)) : it.cost;
    };
    if (opts.modal || !panelEl) {
      ensureShopModalCss();
      modalWrap = document.createElement('div');
      modalWrap.className = 'advstory';
      modalWrap.setAttribute('role', 'dialog');
      modalWrap.setAttribute('aria-modal', 'true');
      modalWrap.onclick = ev => { if (ev.target === modalWrap) closeShopModal(); };
      document.addEventListener('keydown', onShopEsc);
      const bx = document.createElement('div');
      bx.className = 'bx';
      bx.style.cssText = 'max-width:680px;width:min(94vw,680px);padding:0;overflow:hidden;border:3px solid #111;background:#fffdf5';
      modalWrap.appendChild(bx);
      document.body.appendChild(modalWrap);
      panelEl = bx;
    } else {
      panelEl.hidden = false;
    }
    let simDate = opts.dateObj || null;
    let simWx = opts.wxOverride || null;
    const npcSpr = (() => {
      try {
        const k = SHOP_NPC_KEY[id];
        const a = k && typeof BV_STUDIO !== 'undefined' && BV_STUDIO.resolve ? BV_STUDIO.resolve('npc', k) : [];
        return (a && a[0] && a[0].src) || '';
      } catch (e) { return ''; }
    })();
    function drawShop(msg, err) {
      const curSt = typeof BL_SYS !== 'undefined' ? BL_SYS.load() : {};
      const buffs = curSt.shopBuffs || {};
      const bag = new Set([...(curSt.expBag || []), ...((typeof ADV !== 'undefined' && ADV.S && ADV.S.bag) || [])]);
      const oneTimeBuffs = new Set(['wax', 'grease', 'anhydrous', 'mocha', 'kiln_rain']);
      const live = getShopStock(id, simDate, simWx);
      const coinsNow = typeof BL_SYS !== 'undefined' ? BL_SYS.getCoins() : 0;
      const wxLbl = live.wx === 'rain' ? '🌧️ Rain' : live.wx === 'sun' ? '☀️ Sun' : '🌫️ Still Air';
      const simBar = opts.previewControls ? `<div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;padding:6px 12px;background:#18181b;color:#e4e4e7;font-size:11.5px;border-bottom:2px solid #111">
        <b style="color:#facc15;margin-right:3px">PREVIEW DAY/WEATHER:</b>
        ${[['Mon', '2026-12-14'], ['Tue', '2026-12-15'], ['Wed', '2026-12-16'], ['Fri (Wknd)', '2026-12-18'], ['Sat (Wknd)', '2026-12-19']].map(([lb, dt]) => {
          const on = simDate && simDate.toISOString().slice(0, 10) === dt;
          return `<button type="button" data-simday="${dt}" style="padding:2px 7px;font:700 11px Barlow;border:1.5px solid ${on ? '#facc15' : '#52525b'};background:${on ? '#facc15' : '#27272a'};color:${on ? '#111' : '#fff'};cursor:pointer;border-radius:3px">${lb}</button>`;
        }).join('')}
        <span style="margin:0 3px;color:#52525b">|</span>
        ${[['rain', '🌧️ Rain'], ['sun', '☀️ Sun'], ['still', '🌫️ Still']].map(([wk, lb]) => {
          const on = live.wx === wk;
          return `<button type="button" data-simwx="${wk}" style="padding:2px 7px;font:700 11px Barlow;border:1.5px solid ${on ? '#38bdf8' : '#52525b'};background:${on ? '#38bdf8' : '#27272a'};color:${on ? '#111' : '#fff'};cursor:pointer;border-radius:3px">${lb}</button>`;
        }).join('')}
      </div>` : '';
      panelEl.innerHTML = `${simBar}<div style="background:#fffdf5;color:#111;padding:12px 14px;max-height:80vh;overflow:auto">
        <div style="display:flex;gap:10px;align-items:center;background:#18181b;color:#fff;padding:10px 12px;border:2px solid #111;border-radius:4px;margin-bottom:10px">
          ${npcSpr ? `<img src="${npcSpr}" alt="${sh.npc}" style="width:54px;height:54px;object-fit:contain;image-rendering:pixelated;background:#27272a;border:2px solid #facc15;border-radius:4px;flex:none">` : ''}
          <div style="flex:1;min-width:0">
            <div style="font:800 10.5px ui-monospace,monospace;color:#facc15;letter-spacing:.7px;text-transform:uppercase">${sh.zone} · ${live.dowName || 'Today'} · ${wxLbl}</div>
            <div style="font:900 22px/1.05 'Barlow Condensed',sans-serif;text-transform:uppercase;color:#fff">${sh.name}</div>
            <div style="font-size:12.5px;font-style:italic;color:#d4d4d8;margin-top:2px">${sh.npc}: ${sh.line}</div>
          </div>
          <div style="text-align:right;flex:none">
            <div style="font:900 15px ui-monospace,monospace;background:#facc15;color:#111;padding:3px 9px;border-radius:4px;border:1.5px solid #111;margin-bottom:5px">🪙 ${coinsNow}c</div>
            <button type="button" id="shCloseBtn" style="padding:3px 9px;font:800 12px Barlow;border:1.5px solid #fff;background:#27272a;color:#fff;cursor:pointer">✕ Close</button>
          </div>
        </div>
        ${!live.open ? `<div style="padding:12px 14px;background:#fef3c7;border:2px solid #b45309;font-size:13.5px;font-weight:700;margin-bottom:10px">⚓ ${live.reason}${opts.previewControls ? ' <i>(Click <b>Fri (Wknd)</b> in the preview bar above to see it open!)</i>' : ''}</div>` : `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:8px">${live.items.map((it, i) => {
          const ownedWear = it.wearable && bag.has(it.wearable);
          const active = ownedWear || (oneTimeBuffs.has(it.id) && !!buffs[buffKeyOf(it.id)]);
          const isLux = it.cost >= 250;
          const priceNow = priceFor(it, curSt);
          const disc = priceNow < it.cost;
          return `<div style="display:flex;gap:9px;align-items:flex-start;border:${isLux ? '2.5px solid #b45309' : '2px solid #111'};padding:8px 10px;background:${active ? '#dcfce7' : isLux ? '#fffbeb' : '#fff'};border-radius:4px">
            ${shopItemThumb(it)}
            <div style="flex:1;min-width:0">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:4px">
                <b style="font-size:14px;line-height:1.15">${it.name}</b>
                <span style="font-size:13px;color:${isLux ? '#9a3412' : '#b45309'};font-weight:900;white-space:nowrap">${disc ? `<s style="opacity:.55;margin-right:3px">${it.cost}c</s>` : ''}${priceNow}c</span>
              </div>
              ${it.tag ? `<div style="display:inline-block;margin:3px 0;padding:1px 6px;font:800 10px ui-monospace,monospace;background:#111;color:#facc15;border-radius:3px">${it.tag}</div>` : ''}
              <div style="font-size:12px;color:#52525b;margin:2px 0 6px;line-height:1.35">${it.desc}</div>
              <button type="button" data-buy="${i}" ${active ? 'disabled' : ''} style="padding:4px 9px;font:800 12px Barlow;border:1.5px solid #111;background:${active ? '#16a34a' : isLux ? '#f59e0b' : '#fde047'};color:${active ? '#fff' : '#111'};cursor:${active ? 'default' : 'pointer'};border-radius:3px">${ownedWear ? 'Owned in Wardrobe ✓' : active ? 'Active Buff ✓' : `Buy (${priceNow}c)`}</button>
            </div>
          </div>`;
        }).join('')}</div>`}
        ${live.upcoming.length ? `<details style="margin-top:10px;font-size:12px;color:#52525b;border:1.5px dashed #a1a1aa;padding:6px 9px;background:#faf8f3"><summary style="cursor:pointer;font-weight:800;color:#111">🔮 Other Rotating / Day-Specific Stock (${live.upcoming.length} items appear on other days or weather!)</summary><div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:5px">${live.upcoming.map(u => `<span style="padding:2px 7px;background:#fff;border:1px solid #cbd5e1;border-radius:3px">${u.tag ? u.tag + ' · ' : ''}<b>${u.name}</b> (${priceFor(u, curSt)}c)</span>`).join('')}</div></details>` : ''}
        <div id="shOut" style="margin-top:7px;font-size:13px;font-weight:700;color:${err ? '#dc2626' : '#15803d'}">${msg || ''}</div>
      </div>`;
      const sc = panelEl.querySelector('#shCloseBtn');
      if (sc) sc.onclick = () => { if (modalWrap) closeShopModal(); else panelEl.hidden = true; };
      panelEl.querySelectorAll('[data-simday]').forEach(b => b.onclick = () => { simDate = new Date(b.dataset.simday + 'T12:00:00Z'); drawShop('', false); });
      panelEl.querySelectorAll('[data-simwx]').forEach(b => b.onclick = () => { simWx = b.dataset.simwx; drawShop('', false); });
      panelEl.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
        const it = live.items[+b.dataset.buy];
        if (!it) return;
        if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
          drawShop('🔒 View-only mode (offline or open in another tab) — reconnect to buy items.', true);
          return;
        }
        const checkS = typeof BL_SYS !== 'undefined' ? BL_SYS.load() : {};
        if (oneTimeBuffs.has(it.id) && checkS.shopBuffs && checkS.shopBuffs[buffKeyOf(it.id)]) {
          drawShop(it.id === 'wax' ? `${it.name} is already protecting you — it never wears off!` : `That effect is already active! Use it in a Guardian fight before buying another.`, true);
          return;
        }
        if (it.wearable && bag.has(it.wearable)) {
          drawShop(`You already own ${it.name} in your Wardrobe!`, true);
          return;
        }
        const payCost = priceFor(it, checkS);
        if (typeof BL_SYS !== 'undefined' && !BL_SYS.spendCoins(payCost)) {
          drawShop(`Not enough coins! Need ${payCost}c (you have ${BL_SYS.getCoins()}c).`, true);
          return;
        }
        let eff = it.desc;
        if (typeof BL_SYS !== 'undefined') {
          const s = BL_SYS.load();
          s.shopBuffs = s.shopBuffs || {};
          if (it.wearable && BL_SYS.grantWearable) {
            const dr = BL_SYS.grantWearable(it.wearable);
            eff = dr && dr.ok ? `🎒 Sent straight to your Wardrobe (${dr.name})!` : 'Added to Wardrobe!';
          } else if (it.id === 'turgid' || it.id === 'rations') {
            if (!(typeof window !== 'undefined' && window.BL_PREVIEW_SANDBOX) && typeof ADV !== 'undefined' && ADV.S && typeof ADV.S.health === 'number') {
              const cap = (ADV.stats && ADV.stats().hp) || 30, delta = it.id === 'turgid' ? 8 : 6;
              ADV.S.health = Math.min(cap, ADV.S.health + delta);
              try { if (ADV.save) ADV.save(); } catch (e) {}
              try { if (typeof BL !== 'undefined' && BL.uid && BL.saveMine) Promise.resolve(BL.saveMine({ health: ADV.S.health }, { healthDelta: delta, healthCap: cap })).then(() => { if (window.BL_SYNC_SAVED) window.BL_SYNC_SAVED(); }).catch(e => { try { if (window.BL_SAVE_FAILED) window.BL_SAVE_FAILED('Saving to Breadventure Land', e); } catch (x) {} }); } catch (e) {}
            }
            BL_SYS.addMoves(1);
            eff = `Restored HP & +1 Bonus Move (now ${BL_SYS.getMoves()} moves)!`;
          } else if (it.id === 'wax') {
            s.shopBuffs.wax = true; BL_SYS.save(s);
            BL_SYS.award({ sci: 'bio', rep: 10 });
            eff = 'Alkali mist wax applied & +10 Compost Rep!';
          } else if (it.id === 'grease') {
            s.shopBuffs.grease = true; BL_SYS.save(s);
            BL_SYS.addMoves(2);
            eff = `+2 Bonus Moves now (total ${BL_SYS.getMoves()}) + +1 Steed move tomorrow!`;
          } else if (it.id === 'spring') {
            BL_SYS.addMoves(1);
            BL_SYS.award({ sci: 'phys', rep: 15 });
            eff = '+15 Newtonians Rep & +1 Bonus Move!';
          } else if (it.id === 'mystcharm') {
            const unowned = (BL_SYS.CHARMS || []).filter(c => !(s.charms || []).includes(c.id));
            if (unowned.length) {
              const pick = unowned[Math.floor(Math.random() * unowned.length)];
              s.charms = (s.charms || []).concat(pick.id); BL_SYS.save(s);
              eff = `Unlocked Pencil Case Charm: ${pick.ic} ${pick.name}!`;
            } else {
              BL_SYS.award({ sci: 'chem', rep: 20 });
              eff = 'All charms already owned — gained +20 Periodic Rep instead!';
            }
          } else if (it.id === 'footnote') {
            s.notesFound = s.notesFound || [];
            const noteBiomes = ['labcity', 'fungal', 'valley', 'osmosis', 'jungle', 'sublimation', 'clock', 'shallows', 'reef', 'static', 'prism', 'magnetic', 'echo', 'crammer'];
            const visitedBiomes = new Set();
            if (typeof BL_EXP !== 'undefined' && BL_EXP.biomeAt) {
              (s.visited || []).forEach(k => { const [vc, vr] = k.split(',').map(Number); if (!isNaN(vc)) visitedBiomes.add(BL_EXP.biomeAt(vc, vr)); });
            }
            const alreadyHave = new Set(s.notesFound);
            noteBiomes.forEach((bm, idx) => { if (visitedBiomes.has(bm)) alreadyHave.add(idx + 1); });
            const missing = Array.from({ length: 14 }, (_, idx) => idx + 1).filter(n => !alreadyHave.has(n));
            if (missing.length) {
              const n = missing[0];
              s.notesFound.push(n); BL_SYS.save(s);
              eff = `Uncovered First-Lab Sticky Note #${n} in your Field Journal!`;
              if (typeof BL_END !== 'undefined' && BL_END.openNotePopup) setTimeout(() => BL_END.openNotePopup(n, true), 60);
            } else {
              BL_SYS.award({ sci: 'phys', rep: 15 });
              eff = 'All 14 Sticky Notes already found — gained +15 Rep!';
            }
          } else if (it.id === 'anhydrous') {
            s.shopBuffs.anhydrous = true; BL_SYS.save(s);
            eff = 'Equipped! Your next Chem/Water Boss starts with −1 HP!';
          } else if (it.id === 'espresso') {
            if (!(typeof window !== 'undefined' && window.BL_PREVIEW_SANDBOX) && typeof ADV !== 'undefined' && ADV.S && typeof ADV.S.mana === 'number') {
              const cap = (ADV.stats && ADV.stats().mana) || 20;
              ADV.S.mana = Math.min(cap, ADV.S.mana + 4);
              try { if (ADV.save) ADV.save(); } catch (e) {}
              try { if (typeof BL !== 'undefined' && BL.uid && BL.saveMine) Promise.resolve(BL.saveMine({ mana: ADV.S.mana })).then(() => { if (window.BL_SYNC_SAVED) window.BL_SYNC_SAVED(); }).catch(e => { try { if (window.BL_SAVE_FAILED) window.BL_SAVE_FAILED('Saving to Breadventure Land', e); } catch (x) {} }); } catch (e) {}
            }
            BL_SYS.addMoves(1);
            eff = `+4 Mana & +1 Bonus Move (total ${BL_SYS.getMoves()})!`;
          } else if (it.id === 'mocha') {
            s.shopBuffs.mocha = true; BL_SYS.save(s);
            eff = 'Equipped! Absorbs your next wrong answer in a Zone Boss fight!';
          } else {
            // Mid-tier & rotating rare/luxury consumable effects — every item delivers 100% of its described effect!
            const healHp = amt => {
              if (!(typeof window !== 'undefined' && window.BL_PREVIEW_SANDBOX) && typeof ADV !== 'undefined' && ADV.S && typeof ADV.S.health === 'number') {
                const cap = (ADV.stats && ADV.stats().hp) || 30;
                const next = amt === 'full' ? cap : Math.min(cap, ADV.S.health + amt);
                const dHp = Math.max(0, next - ADV.S.health);
                ADV.S.health = next;
                try { if (ADV.save) ADV.save(); } catch (e) {}
                try { if (typeof BL !== 'undefined' && BL.uid && BL.saveMine) Promise.resolve(BL.saveMine({ health: next }, amt === 'full' ? { healthDelta: 0, healthSet: next, healthCap: cap } : { healthDelta: dHp, healthCap: cap })).then(() => { if (window.BL_SYNC_SAVED) window.BL_SYNC_SAVED(); }).catch(e => { try { if (window.BL_SAVE_FAILED) window.BL_SAVE_FAILED('Saving to Breadventure Land', e); } catch (x) {} }); } catch (e) {}
              }
            };
            const fillMana = () => {
              if (!(typeof window !== 'undefined' && window.BL_PREVIEW_SANDBOX) && typeof ADV !== 'undefined' && ADV.S && typeof ADV.S.mana === 'number') {
                const cap = (ADV.stats && ADV.stats().mana) || 20;
                ADV.S.mana = cap;
                try { if (ADV.save) ADV.save(); } catch (e) {}
                try { if (typeof BL !== 'undefined' && BL.uid && BL.saveMine) Promise.resolve(BL.saveMine({ mana: cap })).then(() => { if (window.BL_SYNC_SAVED) window.BL_SYNC_SAVED(); }).catch(e => { try { if (window.BL_SAVE_FAILED) window.BL_SAVE_FAILED('Saving to Breadventure Land', e); } catch (x) {} }); } catch (e) {}
              }
            };
            const unlockNote = () => {
              s.notesFound = s.notesFound || [];
              const noteBiomes = ['labcity', 'fungal', 'valley', 'osmosis', 'jungle', 'sublimation', 'clock', 'shallows', 'reef', 'static', 'prism', 'magnetic', 'echo', 'crammer'];
              const visitedBiomes = new Set();
              if (typeof BL_EXP !== 'undefined' && BL_EXP.biomeAt) {
                (s.visited || []).forEach(k => { const [vc, vr] = k.split(',').map(Number); if (!isNaN(vc)) visitedBiomes.add(BL_EXP.biomeAt(vc, vr)); });
              }
              const alreadyHave = new Set(s.notesFound);
              noteBiomes.forEach((bm, idx) => { if (visitedBiomes.has(bm)) alreadyHave.add(idx + 1); });
              const missing = Array.from({ length: 14 }, (_, idx) => idx + 1).filter(n => !alreadyHave.has(n));
              if (missing.length) {
                const n = missing[0]; s.notesFound.push(n); BL_SYS.save(s);
                if (typeof BL_END !== 'undefined' && BL_END.openNotePopup) setTimeout(() => BL_END.openNotePopup(n, true), 60);
                return `Uncovered Sticky Note #${n}`;
              }
              return '';
            };
            const unlockCharm = () => {
              const unowned = (BL_SYS.CHARMS || []).filter(c => !(s.charms || []).includes(c.id));
              if (unowned.length) {
                const pick = unowned[Math.floor(Math.random() * unowned.length)];
                s.charms = (s.charms || []).concat(pick.id); BL_SYS.save(s);
                return `Unlocked Charm: ${pick.ic} ${pick.name}`;
              }
              return '';
            };
            const parts = [];
            if (['sal_flask', 'sal_mega', 'kiln_crucible', 'dist_sun', 'dist_reserve', 'barge_tonic'].includes(it.id)) { healHp('full'); parts.push('Full HP'); }
            else if (it.id === 'sal_wed') { healHp(15); parts.push('+15 HP'); }
            if (['dist_carafe', 'dist_sun', 'dist_reserve'].includes(it.id)) { fillMana(); parts.push('Full Mana'); }
            if (it.id === 'kiln_rain') { s.shopBuffs.anhydrous = true; BL_SYS.save(s); parts.push('Guardian −1 HP debuff'); }
            if (it.id === 'book_folio' || it.id === 'book_tuethu') {
              const nt = unlockNote();
              if (nt) parts.push(nt);
              else { BL_SYS.award({ sci: 'phys', rep: 15 }); parts.push('All 14 Notes owned (+15 PHYS Rep)'); }
            }
            if (it.id === 'book_tuethu') {
              const cm = unlockCharm();
              if (cm) parts.push(cm);
              else { BL_SYS.award({ sci: 'chem', rep: 20 }); parts.push('All Charms owned (+20 CHEM Rep)'); }
            }
            const mvMap = { sal_flask: 2, sal_rain: 3, sal_wed: 2, sal_mega: 3, tock_oil: 3, tock_sun: 3, tock_chrono: 4, book_still: 2, book_tome: 2, kiln_crucible: 2, kiln_ingot: 2, dist_carafe: 2, dist_sun: 2, dist_reserve: 4, barge_tonic: 3 };
            const mvAdd = mvMap[it.id] || 0;
            if (mvAdd > 0) { BL_SYS.addMoves(mvAdd); parts.push(`+${mvAdd} Bonus Moves`); }
            if (it.id === 'book_folio') {
              ['bio', 'chem', 'phys'].forEach(g => BL_SYS.award({ sci: g, rep: 25 }));
              parts.push('+25 Bio/Chem/Phys Rep');
            } else if (it.id === 'book_tome') {
              ['rote', 'chem'].forEach(g => BL_SYS.award({ sci: g, rep: 45 }));
              parts.push('+45 Crammer & Periodic Rep');
            } else {
              const repMap = { sal_flask: ['bio', 20], sal_rain: ['bio', 25], sal_wed: ['bio', 20], sal_mega: ['bio', 35], tock_oil: ['phys', 25], tock_sun: ['phys', 30], tock_chrono: ['phys', 40], book_still: ['chem', 35], book_tuethu: ['chem', 25], kiln_crucible: ['chem', 25], kiln_rain: ['chem', 35], kiln_ingot: ['chem', 45], dist_carafe: ['chem', 20], dist_reserve: ['chem', 30] };
              const rSpec = repMap[it.id];
              if (rSpec) { BL_SYS.award({ sci: rSpec[0], rep: rSpec[1] }); parts.push(`+${rSpec[1]} ${rSpec[0].toUpperCase()} Rep`); }
            }
            eff = parts.length ? `Applied: ${parts.join(' · ')}!` : 'Applied!';
          }
        }
        drawShop(`✓ Bought ${it.name} for ${payCost}c! ${eff}`, false);
        if (onUpdate) onUpdate();
      });
    }
    drawShop('', false);
  }

  function openOddity(id, panelEl, onUpdate) {
    const o = ODDITIES[id]; if (!o || !panelEl) return;
    panelEl.hidden = false;
    panelEl.innerHTML = `<div style="background:#fefce8;color:#111;border-bottom:2px solid #111;padding:11px 14px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px">
        <b>✨ Roadside Discovery · ${o.title}</b>
        <button type="button" id="odCloseBtn" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Close</button>
      </div>
      <p style="font-size:13.5px;margin-bottom:8px">${o.text}</p>
      <div style="display:grid;gap:6px">${o.opts.map((op, i) => `<button type="button" data-od="${i}" style="text-align:left;padding:6px 10px;font:700 13px Barlow;border:2px solid #111;background:#fff;cursor:pointer">▸ ${op.lbl}</button>`).join('')}</div>
      <div id="odOut" style="margin-top:8px;font-size:13.5px;font-weight:700;color:#14532d"></div>
    </div>`;
    const oc = panelEl.querySelector('#odCloseBtn');
    if (oc) oc.onclick = () => { panelEl.hidden = true; };
    panelEl.querySelectorAll('[data-od]').forEach(b => b.onclick = () => {
      const out = panelEl.querySelector('#odOut');
      const op = o.opts[+b.dataset.od];
      if (!op) return;
      panelEl.querySelectorAll('[data-od]').forEach(x => { x.disabled = true; x.style.opacity = x === b ? '1' : '0.45'; });
      let note = '';
      if (typeof BL_SYS !== 'undefined') {
        const aw = BL_SYS.award({ coins: op.coins || 0, onceKey: 'odd:' + id });
        if (aw.ok) {
          const bits = [];
          if (aw.coins > 0) bits.push(`+${aw.coins}c`);
          if (op.hp && typeof ADV !== 'undefined' && ADV.S && typeof ADV.S.health === 'number') {
            const cap = (ADV.stats && ADV.stats().hp) || 30;
            ADV.S.health = Math.min(cap, ADV.S.health + op.hp);
            try { if (ADV.save) ADV.save(); } catch (e) {}
            try { if (typeof BL !== 'undefined' && BL.uid && BL.saveMine) Promise.resolve(BL.saveMine({ health: ADV.S.health }, { healthDelta: op.hp, healthCap: cap })).then(() => { if (window.BL_SYNC_SAVED) window.BL_SYNC_SAVED(); }).catch(e => { try { if (window.BL_SAVE_FAILED) window.BL_SAVE_FAILED('Saving to Breadventure Land', e); } catch (x) {} }); } catch (e) {}
            bits.push(`+${op.hp} HP`);
          }
          if (op.mana && typeof ADV !== 'undefined' && ADV.S && typeof ADV.S.mana === 'number') {
            const cap = (ADV.stats && ADV.stats().mana) || 20;
            ADV.S.mana = Math.min(cap, ADV.S.mana + op.mana);
            try { if (ADV.save) ADV.save(); } catch (e) {}
            try { if (typeof BL !== 'undefined' && BL.uid && BL.saveMine) Promise.resolve(BL.saveMine({ mana: ADV.S.mana })).then(() => { if (window.BL_SYNC_SAVED) window.BL_SYNC_SAVED(); }).catch(e => { try { if (window.BL_SAVE_FAILED) window.BL_SAVE_FAILED('Saving to Breadventure Land', e); } catch (x) {} }); } catch (e) {}
            bits.push(`+${op.mana} Mana`);
          }
          if (op.moves) { BL_SYS.addMoves(op.moves); bits.push(`+${op.moves} Move`); }
          note = bits.length ? ` (${bits.join(' & ')} applied!)` : '';
        } else {
          note = ` (${aw.msg || 'Already claimed today!'})`;
        }
      }
      out.textContent = '★ ' + op.out + note;
      if (onUpdate) onUpdate();
    });
  }

  function openNotes(panelEl) {
    if (typeof BL_END !== 'undefined' && BL_END.openChains) return BL_END.openChains(panelEl);
    if (!panelEl) return;
    panelEl.hidden = false;
    panelEl.innerHTML = `<div style="background:#f6f4ee;color:#111;border-bottom:2px solid #111;padding:11px 14px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <b>📜 First-Lab Sticky Notes &amp; Continent Expeditions</b>
        <button type="button" id="ntCloseBtn" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Close</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:7px">
        ${STICKY_NOTES.map(n => `<div style="background:#fef9c3;border:1.5px solid #ca8a04;padding:7px 9px;font-size:12.5px">${n}</div>`).join('')}
      </div>
    </div>`;
    const nc = panelEl.querySelector('#ntCloseBtn');
    if (nc) nc.onclick = () => { panelEl.hidden = true; };
  }

  return { DUNGEONS, SHOPS, getShopStock, ODDITIES, STICKY_NOTES, dungeonSVG, openDungeon, openShop, openOddity, openNotes };
})();
