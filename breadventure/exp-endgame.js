/* Breadventure Land — Phase 4: Multi-Zone Quest Chains, Zone Boss Battles & Chapter 11 Finale (The Buried First Lab + 5 Dilemmas)
   100% Edexcel IGCSE Double Award (4SD0). Zero impact on live Chapters 1–2. */
const BL_END = (() => {
  const KEY_BASE = 'cbs.bv.exp.p4.v1';
  const storageKey = () => KEY_BASE + '.' + ((typeof QE !== 'undefined' && QE.user && QE.user.uid) ? QE.user.uid : 'anon');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nuc = h => String(h || '').replace(/<span class="nuc"><sup>(.*?)<\/sup><sub>(.*?)<\/sub>/g, '<span class="nuc"><span class="ns"><i>$1</i><i>$2</i></span>');
  function recordSpecQ(q, ok) {
    if (!q || q.recorded || !q.raw || !q.raw.id) return;
    q.recorded = true;
    if (typeof window !== 'undefined' && window.BL_PREVIEW_SANDBOX) return;
    try { if (typeof QE !== 'undefined' && QE.recordAnswer) { QE.recordAnswer(q.raw, !!ok); if (QE.save) QE.save(); } } catch (e) {}
  }

  const CHAINS = [
    {
      id: 'mailbag', sci: 'b', cat: 'courier', unlockQuest: 'mailbag', coins: 80, name: 'Barnaby\'s Missing Mailbag', reward: 'Unlocks Northern Syllabus Pigeon Perch + 80 coins & +30 Rep!',
      biomes: ['labcity', 'sublimation', 'crammer'],
      steps: [
        'Lab City (29,17): Recover Barnaby\'s torn leather satchel behind the Breadventure Mall.',
        'Sublimation Crags (15,10): Catch 3 frost-covered letters drifting past the Overdue Annex.',
        'The Syllabus (34,5): Rescue the final stamped bundle from Exam Hall Annex B (The Resit Shed).'
      ]
    },
    {
      id: 'weights', sci: 'p', cat: 'chain', unlockQuest: 'faultline', coins: 80, name: 'The Three Calibration Weights', reward: 'Opens Fault-Line Passage & Switchbacks + 80 coins & +30 Rep!',
      biomes: ['clock', 'magnetic', 'prism'],
      steps: [
        'Clockwork Clockfields (39,17): Retrieve the 100 g brass weight from Tock\'s Pendulum Windmill.',
        'Magnetic Badlands (51,18): Unstick the 500 g iron weight from the cliff beside Scrap-Magnet Bernie.',
        'Prism Peaks (53,24): Balance the giant scales outside The Newtonians\' Rainbow Hall.'
      ]
    },
    {
      id: 'notes14', sci: 'c', cat: 'detective', unlockQuest: 'notes14', coins: 80, name: 'The 14 First-Lab Sticky Notes', reward: 'Unlocks M.A.R.V.-42\'s Secret Archive + 80 coins & +30 Rep!',
      biomes: ['labcity', 'sublimation', 'prism'],
      steps: [
        'Collect Notes #1–5 across Lab City, Deep Fungal Woods, Equilibrium Valley, Osmosis Fjord & Old Mini Greenhouse.',
        'Collect Notes #6–10 across Sublimation Crags, Clockfields, Shallows, Alkali Flats & Static Hills.',
        'Collect Notes #11–14 across Prism Peaks, Magnetic Badlands, Echo Canyons & The Syllabus.'
      ]
    },
    {
      id: 'swap5', sci: 'b', cat: 'trading', unlockQuest: 'swap5', coins: 150, name: 'One Scientist\'s Beaker (5-Biome Swap!)', reward: '+150 coins, +40 Rep & Velvet Osmosis Greatcoat!', drop: 'turgidcape',
      biomes: ['osmosis', 'jungle', 'oil', 'clock', 'prism'],
      steps: [
        'Osmosis Fjord (9,31): Pick up a Soggy Celery Stick from Tide-Watcher Sal\'s Brine Barrel.',
        'Old Mini Greenhouse (8,16): Trade the celery to Dr. Moss for Pure Osmotic Sap.',
        'Cracking Oil-Fields (42,28): Swap the sap at Distilla\'s Café for a Warm Hydrocarbon Wax Seal.',
        'Clockwork Clockfields (39,17): Trade the wax to Tock for a True 1.00 m Pendulum Bob (not 97 cm!).',
        'Prism Peaks (56,25): Hand the bob to Dr. Quartz-Head Snell to complete the continent-wide swap!'
      ]
    },
    {
      id: 'snell7', sci: 'p', cat: 'chain', unlockQuest: 'snell7', coins: 130, name: 'Dr. Snell\'s Seven-Beam Alignment', reward: '+130 coins, +40 Newtonians Rep & Dr. Snell\'s Dispersion Prism Helmet!', drop: 'snellhelm',
      biomes: ['prism', 'prism', 'magnetic', 'valley'],
      steps: [
        'Spectrum Overlook (56,25): Speak with Dr. Quartz-Head Snell and measure his helmet\'s refractive index.',
        'Ultraviolet Crag (54,21): Polish the northern incidence mirror overlooking Prism Peaks.',
        'Fault-Line Passage (47,21): Align the Total Internal Reflection quartz prism above the critical angle.',
        'Equilibrium Valley (21,12): Catch the refracted 7-colour beacon across the Glacial Waterfall Tarn!'
      ]
    },
    {
      id: 'clockthief', sci: 'p', cat: 'detective', unlockQuest: 'clockthief', coins: 120, name: 'Case of the Phantom 4-Minute Thief', reward: '+120 coins, +35 Rep & 4-Minutes-Early Clockwork Boots!', drop: 'chronoboots',
      biomes: ['clock', 'labcity', 'labcity', 'crammer'],
      steps: [
        'Grand Clocktower (42,16): Inspect tiny red-ink fingerprints on the shortened 97 cm brass pendulum.',
        'Guild Assay Office (30,14): Cross-check the stolen gear serial number against Year 0 calibration ledgers.',
        'Clockwork Telegraph (32,14): Intercept a coded dispatch ordering clocks "4 minutes brisk for exam prep."',
        'The Beige Exam Hall (29,4): Confront Proctor Margin with the proof — catch Crammer\'s clerks red-handed!'
      ]
    },
    {
      id: 'fjordbrine', sci: 'c', cat: 'detective', unlockQuest: 'fjordbrine', coins: 115, name: 'Who Salted Osmosis Fjord?', reward: '+115 coins & +35 Bio/Chem Rep!',
      biomes: ['osmosis', 'osmosis', 'fungal', 'shallows'],
      steps: [
        'Turgid Turnip Patch (10,25): Test why coastal turnips suddenly went flaccid and plasmolysed.',
        'Semi-Permeable Lighthouse (9,31): Measure salinity gradient from the fjord mouth to the inner bay.',
        'Moss-Brook Bend (15,21): Trace a rusted Year 0 pickled-cucumber brine valve leaking beneath the stream.',
        'Periodic League Hall (41,24): Deliver your water-potential report to Baron Von Beaker to seal the leak!'
      ]
    },
    {
      id: 'dryicerun', sci: 'c', cat: 'courier', unlockQuest: 'dryicerun', coins: 110, name: 'The Sublimating Parcel Run', reward: '+110 coins, +30 Chem Rep & +2 Bonus Moves!',
      biomes: ['sublimation', 'valley', 'labcity'],
      steps: [
        'Sublimation Crags (15,10): Pack a frosty 4 kg dry-ice cooling core into an insulated vacuum flask.',
        'Equilibrium Valley (21,12): Splash glacial meltwater across the outer jacket to slow heat transfer.',
        'Bunsen Bathhouse (25,19): Deliver the dry ice before it sublimates straight to CO₂ gas to cool the boiler!'
      ]
    },
    {
      id: 'espressopost', sci: 'c', cat: 'courier', unlockQuest: 'espressopost', coins: 105, name: 'Hot Fractional Espresso Express', reward: '+105 coins, +30 Rep & Hitchhiker\'s Monogrammed Towel!', drop: 'velvettowel',
      biomes: ['oil', 'clock', 'labcity'],
      steps: [
        'Distilla\'s Café (42,28): Collect 3 temperature-graded fractional coffee flasks (short-chain → bitumen!).',
        'Pendulum Windmill (39,17): Deliver the volatile light-roast top fraction to Tock before it condenses.',
        'Mayor\'s Town Hall (26,14): Deliver the syrupy bottom-fraction bitumen cocoa to warm the archive clerks!'
      ]
    }
  ];

  /* ==================== 8 RESEARCHED RPG QUEST CATEGORIES (POKÉMON · WOW · STARDEW VALLEY) ==================== */
  const QUEST_CATEGORIES = [
    { id: 'trading', ic: '🔁', col: '#16a34a', name: '1. Cross-Continent Trading Chains', insp: 'Pokémon / Zelda Link\'s Awakening / WoW "Missing Diplomat"', why: 'Item A from Biome 1 solves a funny problem in Biome 2 → Item B for Biome 3, pulling players across all 4 corners of the continent.' },
    { id: 'detective', ic: '🔎', col: '#7c3aed', name: '2. Detective Breadcrumb Mysteries', insp: 'WoW Duskwood & Stalvan / Pokémon Looker Missions', why: 'Clue-to-clue forensic chains where each hex gives an IGCSE science clue pointing to the next suspect or coordinate.' },
    { id: 'bundles', ic: '🏛️', col: '#0284c7', name: '3. Museum Restoration Bundles', insp: 'Stardew Valley Community Centre / Pokémon Pokédex', why: 'Collect 4 distinct specimens from 4 totally different biomes to restore a Lab City Museum wing and unlock permanent city perks.' },
    { id: 'weather', ic: '🌦️', col: '#0d9488', name: '4. Weather & Day-of-Week Dynamic Quests', insp: 'Stardew Rain Fish & Night Market / Pokémon Weather Forms', why: 'Ties directly into daily Rain / Sun / Still Air weather and Fri–Sun Weekend Barge visits so the world feels genuinely alive!' },
    { id: 'courier', ic: '📦', col: '#d97706', name: '5. Fragile Science Courier Runs', insp: 'WoW Courier Relays / Pokémon Parcel Delivery', why: 'Haul temperature- or state-sensitive lab parcels (sublimating dry ice, fractional espresso, Barnaby\'s mail) across multiple zones.' },
    { id: 'guild', ic: '🛡️', col: '#dc2626', name: '6. Guild Character & Heart Arcs', insp: 'WoW Faction Class Chains / Stardew Heart Events', why: 'Deepens relationships with Granny Mycelia, Baron Von Beaker (5 colours!), Sir Isaac Pip + Dr. Snell, and Lord Rote.' },
    { id: 'steed', ic: '🦆', col: '#ea580c', name: '7. Steed-Gated Secret & Cove Hunts', insp: 'Pokémon HM Secrets / WoW Hidden World Treasures', why: 'Gives real exploration payoffs for buying Archimedes\'s Duck, Sentient Pogo Stick, and Overclocked Lawnmower.' },
    { id: 'orders', ic: '📋', col: '#4f46e5', name: '8. Weekly Special Orders & Rotating Bounties', insp: 'Stardew Special Orders Board / WoW Daily Hubs', why: 'Combines quick 1-Q Noticeboard Bounties with bigger 120–160c multi-biome Weekly Special Orders for big coin goals!' }
  ];

  /* ==================== STARDEW-STYLE MUSEUM RESTORATION BUNDLES (THE SECOND LAB SPECIMEN HALL) ==================== */
  const MUSEUM_BUNDLES = [
    {
      id: 'herbarium', ic: '🌿', col: '#16a34a', sci: 'b', name: 'Botanical Herbarium Bundle',
      perk: 'Restores Lab City Botanical Wing · +100c & Permanent +1 Daily Forage Bonus!',
      items: [
        { id: 'hypha', name: 'Sporomaw Bioluminescent Hypha', zone: 'Deep Fungal Woods', coord: '17,17', biome: 'fungal' },
        { id: 'guardfern', name: 'Guard-Cell Conservatory Fern', zone: 'Old Mini Greenhouse', coord: '4,14', biome: 'jungle' },
        { id: 'turgidturnip', name: 'Peak-Turgor Spring Turnip', zone: 'Osmosis Fjord', coord: '10,25', biome: 'osmosis' },
        { id: 'zeroapple', name: 'Zero-G Floating Apple Blossom', zone: 'Upside-Down Orchard', coord: '41,10', biome: 'orchard' }
      ]
    },
    {
      id: 'minerals', ic: '⚗️', col: '#2563eb', sci: 'c', name: 'Periodic Mineral Cabinet',
      perk: 'Restores Lab City Chemistry Wing · +100c & 10% Permanent Discount at Regional Shops!',
      items: [
        { id: 'bluecuso4', name: 'Hydrated Blue CuSO₄·5H₂O Cluster', zone: 'Copper Sulphate Shallows', coord: '41,24', biome: 'shallows' },
        { id: 'drycore', name: 'Sublimation Crags Dry-Ice Core', zone: 'Sublimation Crags', coord: '15,10', biome: 'sublimation' },
        { id: 'alkalicrust', name: 'Group-1 Alkali Salt Crust', zone: 'The Alkali Flats', coord: '45,32', biome: 'reef' },
        { id: 'bitumen', name: 'Fractional Bitumen Sample', zone: 'Cracking Oil-Fields', coord: '42,28', biome: 'oil' }
      ]
    },
    {
      id: 'opticsbench', ic: '🔭', col: '#d97706', sci: 'p', name: 'Optics & Waves Bench',
      perk: 'Restores Lab City Physics Wing · +100c & +1 Daily Bonus Move in the Outer Regions!',
      items: [
        { id: 'snellshard', name: 'Dr. Snell\'s Refracted Quartz Shard', zone: 'Prism Peaks', coord: '56,25', biome: 'prism' },
        { id: 'echofork', name: '340 m/s Canyon Tuning Fork', zone: 'The Echo Canyons', coord: '52,31', biome: 'echo' },
        { id: 'lodestone', name: 'Induced Lodestone Iron Filings', zone: 'Magnetic Badlands', coord: '51,18', biome: 'magnetic' },
        { id: 'pendbob', name: '97 cm Rogue Brass Pendulum', zone: 'Clockwork Clockfields', coord: '39,17', biome: 'clock' }
      ]
    },
    {
      id: 'fossils', ic: '⛏️', col: '#7c3aed', sci: 'b', name: 'Underworld & Deep Geology Vault',
      perk: 'Restores Deep Geology Wing · +150c & Professor Cake\'s Spare Brass Monocle!', drop: 'cakemonocle',
      items: [
        { id: 'trilobite', name: 'Amber Trilobite Cast', zone: 'Underworld Fossil Chamber', coord: '10,24', underCoord: '10,24', biome: 'heart' },
        { id: 'geode', name: 'Sunless Crystal Geode', zone: 'Underworld Crystal Cavern', coord: '3,27', underCoord: '3,27', biome: 'heart' },
        { id: 'sulphurdrop', name: 'First-Lab Vent Sulphur Bead', zone: 'Underworld Vent Pipe', coord: '13,23', underCoord: '13,23', biome: 'heart' },
        { id: 'magmaslag', name: 'Magmaw Obsidian Slag', zone: 'Underworld Ember Flats', coord: '18,21', underCoord: '18,21', biome: 'heart' }
      ]
    }
  ];

  /* ==================== DYNAMIC WEATHER & WEEKEND QUESTS ==================== */
  const WEATHER_QUESTS = [
    { id: 'wx_rain_bloom', cond: 'rain', badge: '🌧️ RAIN DAYS ONLY', col: '#2563eb', loc: 'Copper Sulphate Shallows (45,25)', title: 'The Blue-Beach Bloom', desc: 'Only triggers on Rainy days! Rainwater hydrates white anhydrous CuSO₄ powder into brilliant blue CuSO₄·5H₂O — collect 3 hydrated blooms for Baron Von Beaker!', reward: '+65c · +25 Periodic Rep · Unlocks Cobalt Baron Shade' },
    { id: 'wx_sun_snell', cond: 'sun', badge: '☀️ SUNNY DAYS ONLY', col: '#d97706', loc: 'Prism Peaks · Spectrum Overlook (56,25)', title: 'Dr. Snell\'s Solar Alignment', desc: 'Only triggers in clear Sun! Aim a pure white sunbeam straight through Dr. Quartz-Head Snell\'s prism head to light up the Twin-Spire Observatory!', reward: '+65c · +25 Newtonians Rep · +1 Bonus Move' },
    { id: 'wx_still_echo', cond: 'still', badge: '🌫️ STILL-AIR DAYS ONLY', col: '#ea580c', loc: 'The Echo Canyons (50,30)', title: 'The 340 m/s Whisper Relay', desc: 'Only triggers in Still Air! With zero wind distortion, time a crisp canyon echo across Whisper-Wall Rim with Hark the Unheard!', reward: '+65c · +25 Newtonians Rep · +1 Bonus Move' },
    { id: 'wx_wknd_barge', cond: 'weekend', badge: '📅 FRI–SUN ONLY', col: '#7c3aed', loc: 'Lab City Harbour Pier (28,21)', title: 'The Weekend Smuggled Lab-Barge Audit', desc: 'Only docked Friday–Sunday! Help Petty Officer Meniscus inspect Captain Crumbs\' Travelling Lab-Barge for illegal 97 cm rulers & rare curios!', reward: '+75c · Unlocks Weekend Barge Luxury Discount' }
  ];

  /* ==================== 4 GUILD CHARACTER HEART ARCS & 3 STEED-GATED SECRET HUNTS ==================== */
  const GUILD_ARCS = [
    { id: 'arc_bio', col: '#16a34a', leader: 'Granny Mycelia & Dr. Moss', title: 'The Mycelial Pulse (Compost Arc)', stops: 'Fungal Woods (17,17) → Seed Vault (15,19) → Conservatory Arch (4,14)', desc: 'Soothe Sporomaw\'s panicking nutrient-leaking nerve endings across three Biology biomes to earn Compost Rank 3–5 honours.', reward: '+120c · +60 Bio Rep · Compost Lore' },
    { id: 'arc_chem', col: '#dc2626', leader: 'Baron Von Beaker & Distilla', title: 'The 5-Colour Titration Trials (Periodic Arc)', stops: 'Periodic Hall (41,24) → Distilla\'s Café (42,28) → Alkali Flats (45,32)', desc: 'Run acid, neutral, alkali, hydrate & flame tests to cycle Baron Von Beaker through all 5 dynamic chemical colours!', reward: '+120c · +60 Chem Rep · Roaring Blue-Flame Crown Clue' },
    { id: 'arc_phys', col: '#d97706', leader: 'Sir Isaac Pip, Mira & Dr. Snell', title: 'Zero Net Momentum (Newtonian Arc)', stops: 'Upside-Down Orchard (41,10) → Clocktower (42,16) → Prism Peaks (53,24)', desc: 'Tame floating zero-G apples, recalibrate the 3 cm-short Clockfields pendulums, and align the Twin-Spire Prism Observatory.', reward: '+120c · +60 Phys Rep · Overcharged Solenoid Staff Clue' },
    { id: 'arc_rote', col: '#64748b', leader: 'Lord Rote & Proctor Margin', title: 'The Red-Ink Redemption (Crammer\'s Arc)', stops: 'Margin Checkpoint (30,6) → Beige Exam Hall (29,4) → Alkali Flats (45,32)', desc: 'Recover Year 0 Safety Bulletin #9 and show Lord Rote his lost apprentice wanted safe curiosity — not locked exam doors.', reward: '+120c · +60 Crammer Rep · Certified Candidate Honour' }
  ];

  const STEED_HUNTS = [
    { id: 'hunt_hopper', steed: '🦆 Archimedes\'s Duck', col: '#eab308', stops: 'Jungle Lagoon (6,18) · Magnetic Sea-Stack (58,15) · Prism Islet (58,24)', title: 'The Three Offshore Treasure Coves', desc: 'Paddle across 1-hex sea gaps on Archimedes\'s Duck to reach all 3 secret offshore coves for Cursed Chests & Sticky Note #11!', reward: '+180c total · Rare Cursed Chest Loot' },
    { id: 'hunt_pogo', steed: '🦘 Sentient Pogo Stick', col: '#7c3aed', stops: 'Fjord Cliff Alcove (15,26) · Granite Ridge (48,16) · Voltage Spire (39,8)', title: 'Hooke\'s Law High-Cliff Expedition', desc: 'Bounce straight up sheer impassable cliff faces using elastic potential energy (F = kx) to reach hidden cliff alcoves!', reward: '+140c · +40 Phys Rep · Cross Granite Ridge' },
    { id: 'hunt_mower', steed: '🚜 Overclocked Lawnmower', col: '#16a34a', stops: 'Dense Bramble Wall (13,16) · Conservatory Arch (4,14) · Shattered Terracotta (8,16)', title: 'The Feral Conservatory Clearance', desc: 'Trim through 300-foot overgrown basil vines into the deep western heart of The Old Mini Greenhouse!', reward: '+130c · +40 Bio Rep · Clear Greenhouse Brambles' }
  ];

  /* ==================== 4 WEEKLY GUILD COMMISSIONS (BIGGER MULTI-STOP PROJECTS · 135–160c!) ==================== */
  const SPECIAL_ORDERS = [
    { id: 'so_bio', sci: 'b', coins: 135, title: 'Guild Commission · Great Seed Census', stops: 'Deep Fungal Woods + Old Mini Greenhouse + Osmosis Fjord', desc: 'Collect plant transport & osmosis samples across all 3 Biology biomes this week for Granny Mycelia.' },
    { id: 'so_chem', sci: 'c', coins: 145, title: 'Guild Commission · The pH Rainbow Audit', stops: 'Periodic Hall + Cracking Oil-Fields + Alkali Flats', desc: 'Sample strong acid, neutral water, and Group-1 alkaline surf across all 3 Chemistry biomes for Baron Von Beaker.' },
    { id: 'so_phys', sci: 'p', coins: 150, title: 'Guild Commission · Grand Wave & Magnet Survey', stops: 'Clockfields + Magnetic Badlands + Prism Peaks + Echo Canyons', desc: 'Measure pendulum period, magnetic flux, refractive index & echo speed across 4 Physics biomes for Dr. Snell!' },
    { id: 'so_city', sci: 'c', coins: 160, title: 'Guild Commission · Second Lab Museum Supply Run', stops: 'Lab City Mall + 3 Regional Shops', desc: 'Buy or deliver 3 specialist reagents across the continent\'s regional shops to stock the Museum Specimen Hall.' }
  ];

  const NOTE_BIOMES = ['labcity', 'fungal', 'valley', 'osmosis', 'jungle', 'sublimation', 'clock', 'shallows', 'reef', 'static', 'prism', 'magnetic', 'echo', 'crammer'];

  const ALL_14_NOTES = [
    '#1 Lab City (Junior Tech Log, T−48h): "Archimedes Cake just whispered to me: if Inspector Rote slams lockdown on the First Lab hatch, tell whoever builds above the cobblestones that the bypass key is under the central fountain."',
    '#2 Deep Fungal Woods (T−44h): "The Cakelab sourdough starter has been humming in B-flat ever since Sporomaw\'s root-vents rattled beneath the Seed Vault. It remembers the old loop better than we do. Nobody eat it."',
    '#3 Equilibrium Valley (T−40h): "The neutral scholars — calling themselves the Control Variables — hauled The Unbroken Beaker and our last intact Unified Textbook into the gorge. Rote already tore out the final chapter."',
    '#4 Osmosis Fjord (T−36h): "Note to self: do NOT stack pickled cucumbers beside pure freshwater tanks — and never tell Tide-Watcher Sal we accidentally leaked hypertonic brine straight into the bay."',
    '#5 Old Mini Greenhouse (T−32h): "Just a 30 cm terracotta windowsill basil box for photosynthesis trials. Should stay tidy unless Sporomaw\'s First-Lab nutrient line ruptures and floods it."',
    '#6 Sublimation Crags (T−28h): "Set 4 kg of dry ice on the evacuation shelf. Two hours later: vanishing into white mist with ZERO puddle. Suspicious. Also The Librarian just locked the Safety Manual inside Overdue Annex."',
    '#7 Clockfields (T−24h): "Our maintenance drones miscalculated thermal expansion and shaved 3 cm off the Standard Metre! Now every Lab City doorway is slightly too short, and the shorter Clockfields pendulums swing fast — everyone there is perpetually 4 minutes early!"',
    '#8 Shallows (T−20h): "Whoever knocked over the 50-litre carboy of white anhydrous copper(II) sulphate during the alarm — it is pouring straight out of the Crystal Gallery vents. Sweep it up before it rains!"',
    '#9 Alkali Flats (T−16h): "Pinned Inspector Rote\'s shaking memo — he\'s never recovered from losing his apprentice in last month\'s exothermic blowout: \'Lithium, sodium and potassium are NOT bath bombs! Calling for Exam-Conditions Containment!\'"',
    '#10 Static Hills (T−12h): "Kevin got zapped out of his outer shell when the Van de Graaff mast discharged. Periodic League folks call boring people \'Noble Gases\' for a reason — do NOT offer Kevin a Noble Gas flatmate, they never share."',
    '#11 Prism Peaks (T−8h): "The Rainbow Arch aligns our optical relays, NOT showing off! Compost Guild keeps calling Crammers \'Dead Wood\', Newtonians say clumsy interns have \'zero net momentum\', and apples are floating skyward."',
    '#12 Magnetic Badlands (T−4h): "Lost my favourite steel spanner near the basalt ridge when the overcharged electromagnet core cracked. Also lost my compass. And my belt buckle."',
    '#13 Echo Canyons (T−2h): "The canyon echoes the First-Lab warning siren at 340 m/s every time Magmaw rumbles below. All three Ancients are destabilising from 50 years of trying to accelerate their loop!"',
    '#14 The Syllabus (T−0h · Copied from A. Cake\'s Journal): "The Pre-Spec Trio — Magmaw (Heat), Crumbmaw (Calorimetry) and Sporomaw (Nutrients) — kept this continent alive for a billion years. Crumbmaw wants chemical energy (cake, not 0 kJ/g gold!). Rote is reaching for the lockdown lever. If the Seal breaks, Crumbmaw will come looking for a Cake."'
  ];

  /* 14 Sketched 3-Panel Backstory Comics (1 per First-Lab Sticky Note, #1 -> #14 · Junior Tech 48-Hour Log) */
  const NOTE_COMICS = [
    { num: 1, zone: 'Lab City', tag: 'T−48h · Year 0', col: '#7c3aed', title: 'The Bypass Key Under the Fountain',
      plan: ['Inspector Rote slams the giant Exam-Conditions padlock onto the First Lab hatch.', 'Archimedes Cake slips the brass bypass key beneath the sunlit central fountain.', '1,000 years later, cobblestones cover the lab — until iridescent steam leaks up!'] },
    { num: 2, zone: 'Deep Fungal Woods', tag: 'T−44h · Sporomaw', col: '#16a34a', title: 'The Humming Sourdough Starter',
      plan: ['The antique Cakelab sourdough starter sits solemnly on a quiet cellar shelf.', 'Sporomaw\'s root-vents rattle red beneath the flagstones — the jar shakes!', 'The starter hums an eerie B-flat note; the panicked junior tech drops their spoon.'] },
    { num: 3, zone: 'Equilibrium Valley', tag: 'T−40h · Sanctuary', col: '#0284c7', title: 'The Control Variables\' Gorge',
      plan: ['Naturalists, Alchemists & Mechanists erupt in a blazing Guild Schism.', 'Neutral Control Variables haul The Unbroken Beaker & Unified Textbook to the gorge.', 'They build the waterwheel & lantern bridge as a sanctuary for unified science.'] },
    { num: 4, zone: 'Osmosis Fjord', tag: 'T−36h · Osmosis', col: '#0d9488', title: 'The Great Cucumber Brine Leak',
      plan: ['Someone stacks hypertonic pickled cucumbers right beside pure freshwater tanks.', 'A Schism tremor tips the barrel — salty brine floods straight into the bay!', 'Water shoots out of cells by osmosis; celery wilts while Sal stares in shock.'] },
    { num: 5, zone: 'Old Mini Greenhouse', tag: 'T−32h · Photosynthesis', col: '#15803d', title: 'The 30 cm Basil Box',
      plan: ['A modest terracotta herb pot measures a neat 30 cm for plant trials.', 'Overhead, Sporomaw\'s green First-Lab nutrient pipe ruptures in a spray!', 'A 300-foot jungle explodes straight through the conservatory glass roof.'] },
    { num: 6, zone: 'Sublimation Crags', tag: 'T−28h · Changes of State', col: '#0369a1', title: 'Zero Puddle & The Locked Manual',
      plan: ['During evacuation, the junior tech leaves 4 kg of frosty dry ice on a shelf.', 'Two hours later: sublimating straight to CO₂ gas wisps with ZERO puddle!', 'Meanwhile, The Librarian locks the First-Lab Safety Manual inside Overdue Annex.'] },
    { num: 7, zone: 'Clockfields', tag: 'T−24h · The 3 cm Mistake', col: '#d97706', title: '3 cm Off the Standard Metre!',
      plan: ['Maintenance drones miscalculate thermal expansion & shave 3 cm off the Metre!', 'Shorter Clockfields pendulums swing fast (and Lab City doors are 3 cm too short!).', 'Everyone in Clockfields is now perpetually 4 minutes early — Tuesday starts early!'] },
    { num: 8, zone: 'Copper Sulphate Shallows', tag: 'T−20h · Hydrated Salts', col: '#2563eb', title: 'The 50-Litre Carboy Spill',
      plan: ['Lockdown panic knocks over a 50 L carboy of white anhydrous CuSO₄ powder.', 'White crystals cascade straight through the Crystal Gallery grate to the beach.', 'First rain hits — the beach flashes ELECTRIC BLUE (CuSO₄·5H₂O) & wakes a guardian!'] },
    { num: 9, zone: 'The Alkali Flats', tag: 'T−16h · Group 1 Metals', col: '#dc2626', title: 'NOT Bath Bombs! (Rote\'s Trauma)',
      plan: ['An over-eager alchemist drops shiny lithium & potassium chunks into a pool.', 'A lilac flame & H₂ blast rocks the flats — echoing Rote\'s lost-apprentice trauma!', 'Shaken Inspector Rote slams red ink: "SAFETY BULLETIN #9: LOCKDOWN!"'] },
    { num: 10, zone: 'Static Hills', tag: 'T−12h · Static & Shells', col: '#7c3aed', title: 'Kevin Escapes His Outer Shell',
      plan: ['The towering Van de Graaff mast overcharges with crackling purple arcs.', 'ZAP! Kevin the Last Electron is ionised straight out of his outer shell!', 'A smug Noble Gas slams its door: "FULL SHELL — WE NEVER SHARE FLATS."'] },
    { num: 11, zone: 'Prism Peaks', tag: 'T−8h · Optics', col: '#ca8a04', title: 'Optical Relays & Floating Apples',
      plan: ['Newtonians align starlight through the Rainbow Arch into a crisp spectrum.', 'Compost Guild calls Crammers "Dead Wood" & accuses Newtonians of showing off!', 'Meanwhile, red apples drift UPWARD ("zero net momentum!") behind Mira.'] },
    { num: 12, zone: 'Magnetic Badlands', tag: 'T−4h · Electromagnets', col: '#475569', title: 'The Overcharged Electromagnet Core',
      plan: ['Near the dark basalt ridge, a First-Lab solenoid electromagnet core overloads and cracks.', 'YOINK! Ferromagnetic steel spanners, iron compasses & belt buckles fly across the ridge!', 'Everything sticks flat to the cliff wall while Bernie applauds induced magnetism.'] },
    { num: 13, zone: 'Echo Canyons', tag: 'T−2h · Sound Waves', col: '#ea580c', title: '340 m/s Warning Siren',
      plan: ['Far beneath the canyon, Magmaw rumbles in the vents — triggering the klaxon!', 'Red soundwave arcs ricochet across the sandstone canyon arch at 340 m/s.', 'The pedantic canyon echoes back — AND corrects someone\'s rounding!'] },
    { num: 14, zone: 'The Syllabus', tag: 'T−0h · Pre-Spec Trio', col: '#b45309', title: 'The Trio & The Ancient Pact',
      plan: ['Crumbmaw rejects 0 kJ/g gold for cake — linked with Magmaw & Sporomaw!', 'Archimedes Cake seals the Ancient Pact while the Pre-Spec Trio stays in balance.', '50 years of hubris + Rote\'s lockdown crack the Seal — Crumbmaw wakes for a Cake!'] }
  ];

  function comicSrc(kind, key) {
    try {
      if (kind === 'adv') return (typeof ADV !== 'undefined' && ADV.icon) ? (ADV.icon(key) || '') : '';
      if (kind === 'mini') return (typeof BV_STUDIO !== 'undefined' && BV_STUDIO.mini) ? (BV_STUDIO.mini(key) || '') : '';
      if (typeof BV_STUDIO !== 'undefined' && BV_STUDIO.resolve) {
        const a = BV_STUDIO.resolve(kind, key);
        return (a && a[0] && a[0].src) ? a[0].src : '';
      }
    } catch (e) {}
    return '';
  }

  let comicUid = 0;
  function renderNoteComic(num) {
    const meta = NOTE_COMICS[num - 1];
    if (!meta) return '';
    const uid = ++comicUid;
    const sp = (kind, key, x, y, w, h, extra = '') => {
      const src = comicSrc(kind, key);
      return src ? `<image href="${src}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" style="image-rendering:pixelated" ${extra}/>` : '';
    };
    const bub = (x, y, txt, tx, ty, w = 112) => {
      const h = 22, rx = 9;
      const tail = (tx != null && ty != null) ? `<polygon points="${x + w * 0.44},${y + h - 2} ${x + w * 0.56},${y + h - 2} ${tx},${ty}" fill="#fff" stroke="#18181b" stroke-width="1.6" stroke-linejoin="round"/>` : '';
      return `<g>${tail}<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="#fff" stroke="#18181b" stroke-width="1.7"/>${tail ? `<line x1="${x + w * 0.44 + 1}" y1="${y + h - 1}" x2="${x + w * 0.56 - 1}" y2="${y + h - 1}" stroke="#fff" stroke-width="2.6"/>` : ''}<text x="${x + w / 2}" y="${y + 14.5}" text-anchor="middle" font-family="'Barlow Condensed',Arial,sans-serif" font-weight="800" font-size="11.5" fill="#111">${esc(txt)}</text></g>`;
    };
    const sfx = (cx, cy, txt, fill = '#facc15', ink = '#dc2626') => {
      const pts = [];
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const r = i % 2 === 0 ? 31 : 19;
        pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r * 0.58).toFixed(1)}`);
      }
      return `<g transform="rotate(-7 ${cx} ${cy})"><polygon points="${pts.join(' ')}" fill="${fill}" stroke="#18181b" stroke-width="1.6"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" font-family="'Barlow Condensed',Arial,sans-serif" font-weight="900" font-size="12" fill="${ink}" letter-spacing=".4">${esc(txt)}</text></g>`;
    };
    const bg = (sky, gnd, line = '#18181b33', hY = 104) => `<rect width="204" height="176" fill="${sky}"/><rect y="${hY}" width="204" height="${176 - hY}" fill="${gnd}"/><line x1="0" y1="${hY}" x2="204" y2="${hY}" stroke="${line}" stroke-width="1.5" stroke-dasharray="6 3"/>`;
    const speedLines = (cx, cy, col = '#18181b38') => [0, 35, 70, 110, 145, 180, 215, 250, 290, 325].map(deg => {
      const a = deg * Math.PI / 180;
      return `<line x1="${(cx + Math.cos(a) * 28).toFixed(1)}" y1="${(cy + Math.sin(a) * 20).toFixed(1)}" x2="${(cx + Math.cos(a) * 98).toFixed(1)}" y2="${(cy + Math.sin(a) * 72).toFixed(1)}" stroke="${col}" stroke-width="1.2"/>`;
    }).join('');

    const scenes = {
      1: [
        { cap: '1. Inspector Rote seals the First Lab', art: () =>
          bg('#334155', '#475569', '#0f172a', 108) +
          `<ellipse cx="136" cy="118" rx="44" ry="15" fill="#94a3b8" stroke="#18181b" stroke-width="2"/><rect x="118" y="92" width="36" height="26" rx="5" fill="#eab308" stroke="#18181b" stroke-width="2"/><path d="M126 92 v-10 a10 10 0 0 1 20 0 v10" fill="none" stroke="#18181b" stroke-width="3.5"/>` +
          sp('npc', 'lord_rote', 24, 52, 64, 78) + sfx(140, 62, 'CLANG!') + bub(8, 12, 'LOCKDOWN!', 52, 46, 86) },
        { cap: '2. A. Cake hides key under fountain', art: () =>
          bg('#dbeafe', '#d6d3d1', '#78716c', 106) +
          sp('mini', 'sc_fountain', 112, 56, 70, 70) + sp('adv', 'prof', 26, 56, 62, 74) + sp('adv', 'key', 84, 96, 30, 30) +
          `<path d="M98 110 Q114 118 124 112" fill="none" stroke="#b45309" stroke-width="2" stroke-dasharray="3 2"/>` +
          bub(10, 12, 'Hide it under here...', 58, 50, 134) },
        { cap: '3. 1,000 yrs on: steam leaks up!', art: () =>
          bg('#e0f2fe', '#a8a29e', '#57534e', 102) +
          `<g stroke="#57534e" stroke-width="1.1" fill="#d6d3d1"><rect x="12" y="114" width="28" height="14" rx="2"/><rect x="44" y="118" width="32" height="14" rx="2"/><rect x="130" y="116" width="32" height="14" rx="2"/><rect x="166" y="112" width="26" height="14" rx="2"/></g>` +
          sp('mini', 'sc_fountain', 68, 48, 68, 68) +
          `<path d="M92 52 Q84 36 96 22 M104 48 Q114 32 104 16 M114 54 Q126 38 118 24" fill="none" stroke="#a855f7" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>` +
          `<rect x="148" y="34" width="32" height="28" fill="#fef08a" stroke="#18181b" stroke-width="1.6" transform="rotate(9 164 48)"/><text x="164" y="51" text-anchor="middle" font-size="8.5" font-weight="900" fill="#111" transform="rotate(9 164 48)">#1</text>` }
      ],
      2: [
        { cap: '1. Day 411: Quiet Cakelab cellar shelf', art: () =>
          bg('#292524', '#44403c', '#1c1917', 112) +
          `<rect x="18" y="96" width="168" height="10" fill="#78350f" stroke="#18181b" stroke-width="1.8"/>` +
          sp('npc', 'sourdough_starter', 72, 34, 62, 66) + sp('adv', 'glowcap', 24, 66, 36, 36) + sp('adv', 'mushroom', 144, 68, 34, 34) +
          bub(22, 10, 'Completely normal.', 96, 36, 122) },
        { cap: '2. Lower vents rumble red below!', art: () =>
          bg('#3b1720', '#572017', '#dc2626', 110) + speedLines(102, 86, '#f9731644') +
          `<path d="M20 132 L68 114 L106 128 L156 112 L188 128" fill="none" stroke="#f97316" stroke-width="3.2"/>` +
          `<g transform="rotate(-7 102 74)">${sp('npc', 'sourdough_starter', 70, 42, 64, 68)}</g>` +
          sfx(148, 34, 'RUMBLE!', '#fde047', '#b91c1c') },
        { cap: '3. It hums B-flat! "Nobody eat it!"', art: () =>
          bg('#1e293b', '#334155', '#0f172a', 108) +
          sp('npc', 'sourdough_starter', 22, 48, 62, 68) + sp('adv', 'prof', 124, 52, 62, 74) +
          `<text x="86" y="48" font-size="18" font-weight="900" fill="#fde047">♪</text><text x="104" y="34" font-size="15" font-weight="900" fill="#a5f3fc">♫ B♭</text><text x="92" y="72" font-size="16" font-weight="900" fill="#fde047">♪</text>` +
          bub(96, 8, 'NOBODY EAT IT!', 148, 48, 100) }
      ],
      3: [
        { cap: '1. Great Schism splits the 3 Guilds', art: () =>
          bg('#fef2f2', '#e2e8f0', '#94a3b8', 110) +
          sp('npc', 'granny_mycelia', 8, 56, 56, 68) + sp('npc', 'baron_beaker', 74, 56, 56, 68) + sp('npc', 'phys_leaders', 140, 56, 56, 68) +
          `<path d="M68 44 L76 62 L64 68 L74 88 M134 44 L142 62 L130 68 L140 88" fill="none" stroke="#dc2626" stroke-width="2.4"/>` +
          sfx(102, 24, 'SCHISM!', '#fca5a5', '#7f1d1d') },
        { cap: '2. Neutrals walk off to the gorge', art: () =>
          bg('#bae6fd', '#86efac', '#15803d', 106) +
          `<polygon points="0,106 38,38 78,106" fill="#64748b" stroke="#18181b" stroke-width="1.5"/><polygon points="126,106 168,32 204,106" fill="#64748b" stroke="#18181b" stroke-width="1.5"/>` +
          `<rect x="78" y="64" width="48" height="88" fill="#38bdf8" opacity=".7"/>` +
          sp('npc', 'bio_moss', 28, 60, 54, 66) + sp('npc', 'phys_mira', 120, 60, 54, 66) +
          bub(36, 10, 'We pick neither side!', 70, 56, 132) },
        { cap: '3. Equilibrium Valley truce bridge', art: () =>
          bg('#e0f2fe', '#38bdf8', '#0369a1', 108) +
          `<rect x="0" y="96" width="52" height="58" fill="#86efac" stroke="#18181b" stroke-width="1.4"/><rect x="152" y="96" width="52" height="58" fill="#86efac" stroke="#18181b" stroke-width="1.4"/>` +
          `<path d="M46 106 Q102 88 158 106" fill="none" stroke="#92400e" stroke-width="8"/><path d="M46 106 Q102 88 158 106" fill="none" stroke="#fde68a" stroke-width="1.8" stroke-dasharray="6 6"/>` +
          sp('world', 'lm_waterwheel', 68, 34, 68, 68) + sp('mini', 'sc_lamp', 34, 68, 26, 28) + sp('mini', 'sc_lamp', 144, 68, 26, 28) +
          bub(28, 8, 'Meet here if it blows.', 102, 34, 146) }
      ],
      4: [
        { cap: '1. Pickled cucumbers beside pure H₂O!', art: () =>
          bg('#f1f5f9', '#cbd5e1', '#64748b', 112) +
          `<rect x="20" y="54" width="54" height="62" rx="6" fill="#bef264" stroke="#18181b" stroke-width="2"/><text x="47" y="88" text-anchor="middle" font-size="10" font-weight="900" fill="#365314">BRINE</text><text x="47" y="100" text-anchor="middle" font-size="9" font-weight="800" fill="#365314">PICKLES</text>` +
          `<rect x="108" y="48" width="76" height="68" rx="4" fill="#7dd3fc" stroke="#18181b" stroke-width="2"/><text x="146" y="86" text-anchor="middle" font-size="11" font-weight="900" fill="#0c4a6e">PURE H₂O</text>` +
          bub(42, 10, 'Good shelf spot?', 72, 48, 118) },
        { cap: '2. Brine floods into the Fjord!', art: () =>
          bg('#e0f2fe', '#0284c7', '#0369a1', 102) +
          `<rect x="18" y="48" width="56" height="36" rx="5" fill="#bef264" stroke="#18181b" stroke-width="2" transform="rotate(32 46 66)"/>` +
          `<path d="M68 78 Q106 86 124 126 Q152 104 188 128" fill="none" stroke="#84cc16" stroke-width="9" stroke-linecap="round"/><path d="M68 78 Q106 86 124 126" fill="none" stroke="#ecfccb" stroke-width="2.5" stroke-dasharray="5 4"/>` +
          sfx(138, 42, 'SPLASH!', '#bef264', '#166534') },
        { cap: '3. Osmosis wilts celery! Hide it!', art: () =>
          bg('#bae6fd', '#0369a1', '#0c4a6e', 104) +
          sp('boss', 'den_celery', 24, 52, 62, 66) + sp('npc', 'tide_sal', 120, 48, 62, 74) +
          `<text x="86" y="76" font-size="10" font-weight="900" fill="#fde047">H₂O →</text><text x="84" y="92" font-size="10" font-weight="900" fill="#fde047">H₂O →</text>` +
          bub(84, 10, 'Don\'t tell Sal!', 144, 46, 108) }
      ],
      5: [
        { cap: '1. Humble 30 cm herb box', art: () =>
          bg('#fef9c3', '#e7e5e4', '#a8a29e', 112) +
          `<rect x="18" y="24" width="168" height="82" fill="#e0f2fe" stroke="#18181b" stroke-width="1.8"/><line x1="102" y1="24" x2="102" y2="106" stroke="#18181b" stroke-width="1.5"/>` +
          sp('mini', 'sc_terrapot', 66, 78, 44, 38) + sp('mini', 'sc_fern', 68, 52, 40, 34) +
          `<rect x="122" y="52" width="12" height="60" fill="#fde047" stroke="#18181b" stroke-width="1.5"/><text x="156" y="84" text-anchor="middle" font-size="11" font-weight="900" fill="#111">30 cm</text>` },
        { cap: '2. First-Lab nutrient line ruptures!', art: () =>
          bg('#dcfce7', '#a7f3d0', '#16a34a', 110) +
          `<rect x="0" y="24" width="102" height="16" fill="#15803d" stroke="#18181b" stroke-width="2"/><path d="M102 32 C122 36 124 64 114 96 M102 32 C136 44 148 76 140 108 M102 32 C110 56 88 80 94 106" fill="none" stroke="#22c55e" stroke-width="5" stroke-linecap="round"/>` +
          sp('mini', 'sc_terrapot', 88, 92, 42, 36) + sfx(148, 36, 'PSSSHH!', '#86efac', '#14532d') },
        { cap: '3. 300-ft jungle bursts the roof!', art: () =>
          bg('#bbf7d0', '#16a34a', '#14532d', 106) + speedLines(102, 74, '#15803d33') +
          sp('world', 'lm_biodome', 58, 34, 88, 88) + sp('world', 'lm_vinearch', 8, 46, 56, 68) + sp('mini', 'sc_orchid', 148, 66, 42, 42) +
          sfx(52, 30, 'BOOOOM!', '#fde047', '#dc2626') + bub(118, 12, 'Oops...', 146, 46, 74) }
      ],
      6: [
        { cap: '1. 4 kg dry ice left in the rush', art: () =>
          bg('#e0f2fe', '#cbd5e1', '#64748b', 110) +
          `<rect x="24" y="96" width="156" height="10" fill="#64748b" stroke="#18181b" stroke-width="1.8"/>` +
          sp('mini', 'sc_dryice', 72, 48, 56, 52) + `<text x="156" y="84" text-anchor="middle" font-size="11" font-weight="900" fill="#0369a1">4 kg CO₂(s)</text>` +
          bub(12, 10, 'Be right back!', 52, 46, 102) },
        { cap: '2. 2 hrs later: ZERO puddle!', art: () =>
          bg('#f0f9ff', '#cbd5e1', '#64748b', 110) +
          `<rect x="24" y="96" width="156" height="10" fill="#64748b" stroke="#18181b" stroke-width="1.8"/>` +
          `<path d="M84 92 Q74 68 90 48 M104 92 Q114 66 98 42 M122 92 Q132 70 118 50" fill="none" stroke="#38bdf8" stroke-width="2.6" stroke-dasharray="4 3"/>` +
          `<text x="104" y="34" text-anchor="middle" font-size="10.5" font-weight="900" fill="#0284c7">s → g (SUBLIMED!)</text>` +
          bub(16, 114, 'No puddle?! Suspicious.', 96, 106, 168) },
        { cap: '3. Librarian locks the Manual in!', art: () =>
          bg('#cbd5e1', '#94a3b8', '#475569', 108) +
          sp('world', 'dun_overdue', 14, 40, 74, 78) + sp('npc', 'librarian', 114, 48, 66, 78) +
          sfx(94, 40, 'CLICK!', '#fde047', '#1e3a8a') + bub(86, 10, 'OVERDUE!', 136, 46, 98) }
      ],
      7: [
        { cap: '1. Drones shave 3 cm off the Metre!', art: () =>
          bg('#fef3c7', '#d6d3d1', '#78716c', 110) +
          sp('npc', 'marv42', 18, 44, 62, 72) + sp('mini', 'pet_kg', 84, 52, 42, 42) + sp('mini', 'pc_ruler', 132, 68, 56, 44) +
          sfx(148, 36, 'SHAVE!', '#fde047', '#b91c1c') + `<text x="160" y="122" text-anchor="middle" font-size="10" font-weight="900" fill="#b91c1c">97 cm?!</text>` },
        { cap: '2. Shorter pendulums swing too fast', art: () =>
          bg('#fffbeb', '#fde68a', '#b45309', 108) +
          sp('world', 'lm_clocktower', 104, 34, 78, 86) + sp('npc', 'phys_tock', 20, 50, 64, 76) +
          `<path d="M126 32 A26 26 0 1 1 168 38" fill="none" stroke="#dc2626" stroke-width="2.4" stroke-dasharray="4 3"/>` +
          bub(8, 10, 'Too fast by 3 cm!', 52, 46, 112) },
        { cap: '3. Everyone is 4 minutes early!', art: () =>
          bg('#fef9c3', '#e5e7eb', '#64748b', 108) + speedLines(104, 86, '#b4530933') +
          `<rect x="18" y="34" width="66" height="58" fill="#fff" stroke="#18181b" stroke-width="2"/><rect x="18" y="34" width="66" height="16" fill="#0284c7"/><text x="51" y="45" text-anchor="middle" font-size="9.5" font-weight="900" fill="#fff">TUESDAY</text><text x="51" y="70" text-anchor="middle" font-size="11" font-weight="900" fill="#111">4 MIN</text><text x="51" y="84" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0284c7">EARLY!</text>` +
          sp('boss', 'late_mayor', 104, 42, 76, 82) + bub(96, 8, 'SLOW DOWN!', 140, 42, 96) }
      ],
      8: [
        { cap: '1. Panic tips a 50 L CuSO₄ carboy!', art: () =>
          bg('#f1f5f9', '#cbd5e1', '#475569', 110) +
          `<rect x="46" y="46" width="58" height="44" rx="10" fill="#ffffff" stroke="#18181b" stroke-width="2.2" transform="rotate(38 75 68)"/><text x="74" y="72" text-anchor="middle" font-size="9.5" font-weight="900" fill="#334155" transform="rotate(38 75 68)">50 L CuSO₄</text>` +
          sp('mini', 'sc_cu_white', 112, 82, 54, 42) + sfx(142, 34, 'CRASH!', '#fde047', '#dc2626') },
        { cap: '2. White powder floods Gallery vents', art: () =>
          bg('#e2e8f0', '#fef3c7', '#94a3b8', 102) +
          `<rect x="16" y="48" width="54" height="44" fill="#334155" stroke="#18181b" stroke-width="2"/><line x1="28" y1="48" x2="28" y2="92" stroke="#94a3b8" stroke-width="2"/><line x1="42" y1="48" x2="42" y2="92" stroke="#94a3b8" stroke-width="2"/><line x1="56" y1="48" x2="56" y2="92" stroke="#94a3b8" stroke-width="2"/>` +
          `<polygon points="62,92 184,130 62,130" fill="#ffffff" stroke="#94a3b8" stroke-width="1.6"/>` +
          sp('mini', 'sc_cu_white', 120, 88, 46, 36) + bub(56, 10, 'Sweep before rain!', 94, 44, 134) },
        { cap: '3. Rain hits → flashes ELECTRIC BLUE!', art: () =>
          bg('#93c5fd', '#2563eb', '#1d4ed8', 104) +
          `<path d="M30 22 l-6 18 M62 18 l-6 18 M98 22 l-6 18 M136 18 l-6 18 M172 22 l-6 18" stroke="#e0f2fe" stroke-width="2.4" stroke-linecap="round"/>` +
          sp('boss', 'pentahydrate', 66, 38, 76, 80) + sp('mini', 'sc_cu_blue', 14, 86, 44, 36) + sp('mini', 'sc_cu_blue', 148, 86, 44, 36) +
          bub(8, 10, 'CuSO₄·5H₂O!!', 68, 42, 92) }
      ],
      9: [
        { cap: '1. Group 1 metals as bath bombs?!', art: () =>
          bg('#fef3c7', '#7dd3fc', '#0284c7', 106) +
          sp('npc', 'baron_beaker', 18, 48, 62, 74) + sp('boss', 'den_lithium', 102, 78, 52, 46) +
          `<text x="164" y="72" text-anchor="middle" font-size="11" font-weight="900" fill="#7c2d12">Li · Na · K</text>` +
          bub(68, 10, 'Fizzy bath bomb?', 118, 44, 122) },
        { cap: '2. Lilac flame & H₂ blast the flats!', art: () =>
          bg('#fae8ff', '#bae6fd', '#7e22ce', 110) + speedLines(102, 80, '#a855f744') +
          sp('world', 'lm_alkaligeyser', 58, 28, 86, 94) + sp('mini', 'sc_alkali', 14, 82, 42, 42) + sp('mini', 'sc_alkali', 148, 82, 42, 42) +
          sfx(102, 34, 'KABOOM!', '#facc15', '#9333ea') },
        { cap: '3. Inspector Rote stamps Bulletin #9!', art: () =>
          bg('#f4f4f5', '#d4d4d8', '#52525b', 110) +
          sp('npc', 'lord_rote', 18, 44, 66, 82) +
          `<rect x="92" y="42" width="96" height="68" fill="#fff" stroke="#18181b" stroke-width="2" transform="rotate(-4 140 76)"/>` +
          `<rect x="102" y="58" width="76" height="24" fill="none" stroke="#dc2626" stroke-width="2.6" transform="rotate(-9 140 70)"/><text x="140" y="74" text-anchor="middle" font-size="10.5" font-weight="900" fill="#dc2626" transform="rotate(-9 140 70)">CONTAINMENT!</text>` +
          bub(78, 8, 'NOT bath bombs!!', 100, 42, 118) }
      ],
      10: [
        { cap: '1. Van de Graaff mast overcharges!', art: () =>
          bg('#ede9fe', '#c4b5fd', '#6d28d9', 108) +
          sp('world', 'lm_voltage', 62, 30, 80, 88) +
          `<path d="M52 54 L34 66 L48 76 L24 94 M152 54 L170 66 L156 76 L180 94" fill="none" stroke="#facc15" stroke-width="3"/>` +
          sfx(102, 26, 'BZZZT!', '#fef08a', '#7c3aed') },
        { cap: '2. Kevin zips out of his outer shell!', art: () =>
          bg('#1e1b4b', '#312e81', '#6366f1', 116) +
          `<circle cx="62" cy="84" r="34" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="5 3"/><circle cx="62" cy="84" r="10" fill="#f97316" stroke="#fff" stroke-width="1.5"/>` +
          `<path d="M96 78 L128 66" stroke="#fde047" stroke-width="2.6" stroke-dasharray="4 2"/>` +
          sp('npc', 'kevin_electron', 124, 42, 62, 68) + sfx(104, 34, 'ZAP!', '#fde047', '#dc2626') + bub(8, 10, 'I\'m ionised!!', 68, 46, 94) },
        { cap: '3. Noble Gas flatmate won\'t share!', art: () =>
          bg('#f3e8ff', '#d8b4fe', '#7e22ce', 108) +
          sp('npc', 'kevin_electron', 16, 56, 58, 66) + sp('boss', 'new_noblegas', 122, 48, 68, 74) +
          `<rect x="82" y="48" width="38" height="70" fill="#78350f" stroke="#18181b" stroke-width="2"/><text x="101" y="76" text-anchor="middle" font-size="8.5" font-weight="900" fill="#fde047">FULL</text><text x="101" y="88" text-anchor="middle" font-size="8.5" font-weight="900" fill="#fde047">SHELL</text>` +
          bub(86, 10, 'NO SHARING!', 144, 46, 102) }
      ],
      11: [
        { cap: '1. Newtonians align optical relays', art: () =>
          bg('#1e293b', '#475569', '#94a3b8', 110) +
          `<line x1="0" y1="68" x2="72" y2="74" stroke="#ffffff" stroke-width="3.5"/>` +
          `<path d="M126 68 L204 42" stroke="#ef4444" stroke-width="3"/><path d="M126 72 L204 56" stroke="#f59e0b" stroke-width="3"/><path d="M126 76 L204 70" stroke="#22c55e" stroke-width="3"/><path d="M126 80 L204 84" stroke="#3b82f6" stroke-width="3"/><path d="M126 84 L204 98" stroke="#a855f7" stroke-width="3"/>` +
          sp('world', 'gh_phys_rainbow', 62, 34, 76, 82) + bub(12, 10, 'Optical relay test.', 68, 40, 120) },
        { cap: '2. Compost Guild calls them show-offs', art: () =>
          bg('#dcfce7', '#86efac', '#16a34a', 108) +
          `<path d="M0 44 Q102 -8 204 44" fill="none" stroke="#ef4444" stroke-width="4"/><path d="M0 49 Q102 -3 204 49" fill="none" stroke="#facc15" stroke-width="4"/><path d="M0 54 Q102 2 204 54" fill="none" stroke="#3b82f6" stroke-width="4"/>` +
          sp('npc', 'granny_mycelia', 68, 52, 68, 76) + bub(36, 14, 'Just showing off!', 98, 50, 128) },
        { cap: '3. Meanwhile, apples float skyward!', art: () =>
          bg('#bae6fd', '#bbf7d0', '#16a34a', 112) +
          sp('npc', 'phys_mira', 22, 54, 62, 74) +
          sp('mini', 'sc_floatapple', 102, 74, 34, 34) + sp('mini', 'sc_floatapple', 142, 42, 34, 34) + sp('mini', 'sc_floatapple', 118, 16, 30, 30) +
          `<text x="180" y="64" font-size="14" font-weight="900" fill="#dc2626">↑</text><text x="166" y="34" font-size="14" font-weight="900" fill="#dc2626">↑</text>` +
          bub(8, 10, 'Not our fault!!', 52, 50, 102) }
      ],
      12: [
        { cap: '1. Electromagnet core cracks open!', art: () =>
          bg('#cbd5e1', '#52525b', '#27272a', 108) +
          `<ellipse cx="102" cy="84" rx="72" ry="40" fill="none" stroke="#ef4444" stroke-width="1.6" stroke-dasharray="5 3"/><ellipse cx="102" cy="84" rx="48" ry="26" fill="none" stroke="#3b82f6" stroke-width="1.6" stroke-dasharray="5 3"/>` +
          sp('mini', 'sc_magpole', 72, 52, 60, 60) + sfx(144, 34, 'CRACK!', '#fde047', '#dc2626') },
        { cap: '2. Spanner, compass & buckle fly!', art: () =>
          bg('#e2e8f0', '#64748b', '#334155', 110) + speedLines(160, 74, '#3b82f644') +
          sp('adv', 'prof', 14, 52, 58, 72) + sp('boss', 'boss_compass', 86, 42, 52, 52) +
          `<path d="M138 92 L176 74" stroke="#334155" stroke-width="6" stroke-linecap="round"/><circle cx="138" cy="92" r="7" fill="none" stroke="#334155" stroke-width="3.5"/>` +
          sfx(148, 32, 'YOINK!', '#93c5fd', '#1e3a8a') },
        { cap: '3. Everything sticks to the cliff!', art: () =>
          bg('#cbd5e1', '#52525b', '#27272a', 110) +
          sp('world', 'lm_quarry', 106, 36, 86, 86) + sp('npc', 'magnet_bernie', 20, 50, 62, 74) +
          `<rect x="122" y="72" width="16" height="10" fill="#facc15" stroke="#18181b" stroke-width="1.6"/>` +
          bub(8, 10, 'Nice belt buckle!', 54, 48, 118) }
      ],
      13: [
        { cap: '1. Deep vents rumble under Magmaw!', art: () =>
          bg('#450a0a', '#7f1d1d', '#f97316', 106) +
          sp('adv', 'magmaw', 62, 34, 82, 82) +
          `<path d="M16 116 Q58 96 102 116 T188 116" fill="none" stroke="#facc15" stroke-width="3"/>` +
          sfx(148, 34, 'ROOOAR!', '#fde047', '#b91c1c') },
        { cap: '2. First-Lab siren bounces at 340 m/s!', art: () =>
          bg('#ffedd5', '#ea580c', '#9a3412', 108) +
          sp('world', 'lm_canyonarch', 56, 36, 92, 86) +
          `<path d="M36 52 Q52 72 36 92 M48 44 Q68 72 48 100 M168 52 Q152 72 168 92 M156 44 Q136 72 156 100" fill="none" stroke="#dc2626" stroke-width="2.4"/>` +
          bub(50, 8, 'WEE-OOO! (340 m/s)', 102, 36, 134) },
        { cap: '3. Pedantic canyon fixes rounding!', art: () =>
          bg('#fed7aa', '#c2410c', '#7c2d12', 108) +
          sp('boss', 'boss_reverb', 108, 38, 82, 84) + sp('npc', 'hark_toad', 16, 54, 62, 70) +
          bub(6, 10, '330 m/s?', 48, 52, 72) + bub(88, 10, '340 m/s!!', 142, 42, 92) }
      ],
      14: [
        { cap: '1. Gold = 0 kJ/g! He prefers cake!', art: () =>
          bg('#292524', '#44403c', '#78350f', 110) +
          sp('boss', 'crumbmaw_combined', 76, 34, 88, 86) +
          `<ellipse cx="36" cy="110" rx="22" ry="10" fill="#eab308" stroke="#18181b" stroke-width="1.6"/><line x1="18" y1="98" x2="54" y2="122" stroke="#dc2626" stroke-width="3"/><text x="36" y="92" text-anchor="middle" font-size="9.5" font-weight="900" fill="#fca5a5">0 kJ/g!</text>` +
          `<rect x="164" y="88" width="28" height="24" rx="3" fill="#fef3c7" stroke="#18181b" stroke-width="1.8"/><rect x="164" y="88" width="28" height="8" fill="#f472b6" stroke="#18181b" stroke-width="1.4"/><text x="178" y="82" text-anchor="middle" font-size="9.5" font-weight="900" fill="#fde047">18 kJ/g</text>` +
          bub(18, 10, 'Gold has ZERO kJ!', 98, 42, 126) },
        { cap: '2. A. Cake seals the Ancient Pact', art: () =>
          bg('#451a03', '#78350f', '#f59e0b', 108) +
          sp('adv', 'prof', 14, 48, 58, 72) + sp('boss', 'crumbmaw_combined', 76, 36, 76, 78) + sp('adv', 'magmaw', 146, 68, 48, 48) +
          `<rect x="64" y="96" width="26" height="20" fill="#fef08a" stroke="#18181b" stroke-width="1.5"/><circle cx="77" cy="108" r="4" fill="#dc2626"/>` +
          bub(22, 8, 'Cake for peace!', 66, 46, 114) },
        { cap: '3. Seal cracks — he seeks a Cake!', art: () =>
          bg('#1e293b', '#e2e8f0', '#475569', 106) +
          `<path d="M22 128 L52 108 L44 92 L76 74" fill="none" stroke="#f97316" stroke-width="3.2"/>` +
          sp('adv', 'dragon', 94, 32, 92, 88) + sfx(50, 44, 'CRACK!', '#fde047', '#dc2626') +
          bub(78, 8, 'Find a Cake...', 136, 40, 108) }
      ]
    };

    const pList = scenes[num] || [];
    const xs = [12, 228, 444];
    const panelsHtml = pList.map((p, i) => {
      const cid = `bvc-${uid}-${num}-${i}`;
      return `<g transform="translate(${xs[i]},42)">
        <defs><clipPath id="${cid}"><rect width="204" height="176" rx="3"/></clipPath></defs>
        <g clip-path="url(#${cid})">
          ${p.art()}
          <rect x="0" y="150" width="204" height="26" fill="#fef9c3" stroke="#18181b" stroke-width="1.5"/>
          <text x="102" y="166.5" text-anchor="middle" font-family="'Barlow Condensed',Arial,sans-serif" font-weight="800" font-size="11.5" fill="#18181b">${esc(p.cap)}</text>
        </g>
        <rect width="204" height="176" rx="3" fill="none" stroke="#18181b" stroke-width="2.4"/>
      </g>`;
    }).join('');

    return `<svg class="bv-comic" viewBox="0 0 660 230" width="660" height="230" role="img" aria-label="Comic strip for Sticky Note #${num}: ${esc(meta.title)}">
      <rect x="1.5" y="1.5" width="657" height="227" rx="6" fill="#fffdf3" stroke="#18181b" stroke-width="3"/>
      <rect x="3" y="3" width="654" height="31" rx="3" fill="#18181b"/>
      <rect x="12" y="7" width="38" height="22" rx="3" fill="#facc15"/>
      <text x="31" y="22.5" text-anchor="middle" font-family="'Barlow Condensed',Arial,sans-serif" font-weight="900" font-size="15" fill="#111">#${num}</text>
      <text x="58" y="23" font-family="'Barlow Condensed',Arial,sans-serif" font-weight="900" font-size="17" fill="#ffffff" letter-spacing=".5">${esc(meta.title.toUpperCase())}</text>
      <rect x="478" y="7" width="170" height="22" rx="3" fill="${meta.col}"/>
      <text x="563" y="22" text-anchor="middle" font-family="Barlow,Arial,sans-serif" font-weight="800" font-size="11.5" fill="#ffffff">${esc(meta.tag)}</text>
      ${panelsHtml}
    </svg>`;
  }

  const DILEMMAS = [
    { id: 'DIL-01', title: 'Clean the Shallows vs Power the Prism Beacon', a: 'Neutralise the Shallows so life recovers (Compost & Periodic win)', b: 'Channel the CuSO₄ crystals to stabilise the Prism Energy Grid (Newtonians win)' },
    { id: 'DIL-02', title: 'Return the Safety Manual vs Reinforce the Seal Now', a: 'Return the 1,000-year overdue First-Lab Safety Manual to The Librarian', b: 'Use its containment schematics immediately to reinforce the Underworld Blast Door' },
    { id: 'DIL-03', title: 'Honour Crumbmaw\'s Ancient Pact vs Build a Mechanical Valve', a: 'Restore the Cakelab Hearth Pact — feed the Calorimetric Dragon peacefully so he guards the deep vent', b: 'Engineer a permanent Mechanical Pressure Valve so the continent never depends on a sleeping dragon again' },
    { id: 'DIL-04', title: 'Lord Rote\'s Point About Lab Safety', a: 'Adopt Rote\'s sensible safety checks across all 3 Science Guilds — officially healing the 1,000-year Schism', b: 'Dissolve The Crammer\'s Guild and turn The Syllabus Exam Hall into an open Public Science Library' },
    { id: 'DIL-05', title: 'Share the Forgotten Sourdough Starter or Keep It Wild?', a: 'Keep the 1,000-year-old Starter wild & solemn in the Cakelab Cellar as living memory of the First Lab', b: 'Share a living culture with Equilibrium Valley to unite all four Guilds in a continent-wide feast' }
  ];

  const BOSS_INFO = {
    mito: { name: 'The Misplaced Mitochondrion', sci: 'b', drop: 'crispr', mech: 'Aggressively respires fallen logs & sandwiches into ATP — expose its oxygen limit!', empathyArt: '/img/breadventure/px-boss-mito-empathy.webp?v=20261215', empathyBadge: '✓ CELLULAR RESPIRATION RESOLVED: GLUCOSE + O₂ → CO₂ + H₂O + ENERGY (ATP)', empathyText: 'Understanding washes over the over-caffeinated organelle. Realising it doesn\'t need to panic-respire every passing picnic sandwich, its glowing cristae relax into a warm, steady golden hum in the mossy clearing.' },
    stoma: { name: 'The Sunken Stoma', sci: 'b', drop: 'stomatahat', mech: 'Inhales CO₂ and blasts high-pressure O₂ gusts — calm it with photosynthesis & guard-cell science!', empathyArt: '/img/breadventure/px-boss-stoma.webp?v=20261216c', empathyBadge: '✓ GAS EXCHANGE RESOLVED: GUARD CELLS OPEN IN LIGHT FOR CO₂ UPTAKE & O₂ RELEASE', empathyText: 'The towering leafy guard-cell creature relaxes into a contented smile on the sunlit greenhouse flagstones, exhaling gentle cyan bubbles of oxygen instead of gale-force gusts.' },
    fluffington: { name: 'Sir Fluffington IV', sci: 'b', drop: 'activwellies', mech: 'Over-bred prize show-pigeon with immense dignity — outwit selective breeding!', empathyArt: '/img/breadventure/px-boss-fluffington.webp?v=20261216c', empathyBadge: '✓ SELECTIVE BREEDING RESOLVED: DESIRED ALLELES CHOSEN OVER GENERATIONS (REDUCES VARIATION)', empathyText: 'Adjusting his brass monocle with immense relief, Sir Fluffington IV settles his impossibly fluffy feathers on the fjord jetty, realising he doesn\'t have to defend his prize rosette from every passing naturalist.' },
    timer90: { name: 'The 90-Minute Invigilator', sci: 'p', repGuild: 'rote', drop: 'termboots', mech: 'Glides silently down exam aisles docking marks — show full working!', empathyArt: '/img/breadventure/px-boss-invigilator.webp?v=20261216c', empathyBadge: '✓ REAL UNDERSTANDING > ROTE TIMING: CLEAR WORKING & METHOD ALWAYS EARN FULL CREDIT', empathyText: 'The tall hourglass guardian sets its red stopwatch down on the front desk, pauses its golden sand mid-stream, and relaxes with a steaming mug of tea and a digestive biscuit.' },
    mayor: { name: 'The Late Mayor', sci: 'p', drop: 'stopwatch', mech: 'Attacks speed up and slow down with wave frequency (v = fλ)!', empathyArt: '/img/breadventure/px-boss-late-mayor.webp?v=20261215', empathyBadge: '✓ WAVE EQUATION RESOLVED: v = f × λ (HIGHER FREQUENCY = SHORTER WAVELENGTH)', empathyText: 'The frantic ticking slows into a calm, steady tock. Realising he was only 4 minutes early because First-Lab drones shaved 3 cm off the Clockfields pendulums, the Mayor tips his top hat and sits down for a well-earned cup of tea.' },
    compass: { name: 'The North-Pole Monolith', sci: 'p', drop: 'densitybrick', mech: 'Wildly spinning iron compass monolith — align its magnetic field lines!', empathyArt: '/img/breadventure/px-boss-compass.webp?v=20261216d', empathyBadge: '✓ MAGNETISM RESOLVED: FIELD LINES RUN NORTH TO SOUTH — EVERY MAGNET ALWAYS HAS TWO POLES', empathyText: 'Its frantic spinning slows to a serene hum as crisp cyan magnetic field lines arch smoothly from red pole to blue pole, letting nearby steel spanners and pocket compasses drift peacefully in orbit.' },
    pentahydrate: { name: 'The Pentahydrate', sci: 'c', drop: 'uiponcho', mech: 'Electric blue CuSO₄·5H₂O in rain; weakens into white anhydrous powder on Bright Sun days!', empathyArt: '/img/breadventure/px-boss-pentahydrate.webp?v=20261215', empathyBadge: '✓ REVERSIBLE HYDRATION: WHITE ANHYDROUS CuSO₄ + WATER ⇌ BLUE CuSO₄·5H₂O', empathyText: 'With a gentle hiss of sea mist, the Pentahydrate\'s powdery white patches bloom into calm, radiant turquoise crystal. It settles peacefully cross-legged in the tidal shallows as sunlight breaks through the clouds.' },
    perpetual: { name: 'Perpetual-Motion Golem', sci: 'p', drop: 'thermalhat', mech: 'Claims 110% efficiency — shatter its shield by exposing wasted thermal energy!', empathyArt: '/img/breadventure/px-boss-perpetual.webp?v=20261216d', empathyBadge: '✓ CONSERVATION OF ENERGY RESOLVED: NO MACHINE EXCEEDS 100% — FRICTION ALWAYS DISSIPATES THERMAL ENERGY', empathyText: 'With a relieved clank of brass gears, the Perpetual-Motion Golem sits cross-legged on the mossy overlook and lets gentle white wisps of thermal steam drift off its shoulders — finally accepting it doesn\'t have to spin forever.' },
    halides: { name: 'The Halide Bullies (Cl & Br)', sci: 'c', drop: 'alkalistaff', mech: 'Group 7 displacement thugs — beat them with reactivity order!', empathyArt: '/img/breadventure/px-boss-halides.webp?v=20261216c', empathyBadge: '✓ GROUP 7 REACTIVITY RESOLVED: MORE REACTIVE HALOGENS DISPLACE LESS REACTIVE HALIDES (Cl > Br > I)', empathyText: 'Chlorine and Bromine call off their salt-flat turf war and sit cross-legged sharing a teapot on the sparkling crust, happily letting gentle purple iodine bubbles drift past in peace.' },
    reverb: { name: 'The Infinite Reverb', sci: 'p', drop: 'metrestick', mech: 'Stone amphitheatre mouth echoing your attacks back 1 turn later unless damped!', empathyArt: '/img/breadventure/px-boss-reverb.webp?v=20261216d', empathyBadge: '✓ SOUND WAVES RESOLVED: REFLECTED ECHOES LOSE AMPLITUDE AS ENERGY IS ABSORBED BY SOFT SURFACES', empathyText: 'The carved canyon arch softens its deafening 340 m/s echoes into one warm, gentle golden hum rippling calmly across the canyon pool while two little bats nod off peacefully overhead.' }
  };

  /* Wild Continent Creatures (2-question bite-sized encounters, +25c & +15 Rep!) */
  const DEN_INFO = {
    bee: { name: 'The Pollinator Bouncer', sci: 'b', mech: 'Massive bumblebee in sunglasses checking pollen passes.' },
    celery: { name: 'The Wilted Celery Stalk', sci: 'b', mech: 'Floppy vegetable that perks up into a crunchy club in freshwater.' },
    plasmid: { name: 'The Runaway Plasmid', sci: 'b', mech: 'Glowing DNA ring rolling down corridors trying to splice into lab coats.' },
    fern: { name: 'The Over-Watered Fern', sci: 'b', mech: 'Dripping xylem water everywhere and apologising profusely.' },
    lithium: { name: 'The Fizzing Lithium Pebble', sci: 'c', mech: 'Skitters across wet salt-pans leaving hydrogen bubbles.' },
    penny: { name: 'The Tarnished Copper Penny', sci: 'c', mech: 'Grumpy unreactive metal who refuses to displace anyone.' },
    badger: { name: 'The Three-Coat Badger (α/β/γ)', sci: 'p', mech: 'Wears paper, tin foil, and a comically heavy lead overcoat.' },
    cardigan: { name: 'The Static Cardigan', sci: 'p', mech: 'Crackling purple wool jumper convinced friction creates brand-new electrons out of thin air — remind it charge is only transferred!' },
    protractor: { name: 'The Uncalibrated Protractor', sci: 'p', mech: 'Insists every 90° angle is 87° and bends attacks off-target.' },
    margin: { name: 'The Margin Gremlin', sci: 'p', repGuild: 'rote', mech: 'Screeches furiously if your foot crosses within 2 cm of a hex edge.' },
    lilypad: { name: 'The Thing Under the Lily Pad', sci: 'b', wild: true, mech: 'Pond-ecosystem mystery beneath Jungle Lagoon insisting plants don\'t respire at night.' },
    denatured: { name: 'The Denatured Protein', sci: 'b', wild: true, mech: 'Overheated enzyme convinced boiling makes reactions faster forever — its active site changed shape!' },
    amoeba: { name: 'The Over-Qualified Amoeba', sci: 'b', wild: true, mech: 'Single-celled scholar bragging about its huge surface-area-to-volume ratio for diffusion.' },
    raisin: { name: 'The Plasmolysed Raisin', sci: 'b', wild: true, mech: 'Shrivelled grape losing water by osmosis from high to lower water potential across Osmosis Fjord.' },
    catalyst: { name: 'The Catalyst Gremlin', sci: 'c', wild: true, mech: 'Speeds up nearby reactions by lowering activation energy — and smugly remains chemically unchanged.' },
    chameleon: { name: 'The Chromatography Chameleon', sci: 'c', wild: true, mech: 'Splits into separate cyan and yellow solvent spots every time it steps in a puddle.' },
    bunsen: { name: 'The Unattended Bunsen', sci: 'c', wild: true, mech: 'Flickers anxiously between yellow safety flame and roaring blue flame until you check the air hole.' },
    sloth: { name: 'The Fractional Sloth', sci: 'c', wild: true, mech: 'Thick, viscous long-chain hydrocarbon clinging lazily to the bottom of the fractionating tower.' },
    shadow: { name: 'The Stray Shadow', sci: 'p', wild: true, mech: 'Detached shadow that refuses to curve around walls because light travels in straight lines.' },
    aether: { name: 'The Ghost of the Aether', sci: 'p', wild: true, mech: 'Confused Victorian phantom insisting electromagnetic waves need an invisible medium to cross space.' },
    echobat: { name: 'The Echo-Chamber Bat', sci: 'p', wild: true, mech: 'Fires ultrasonic clicks and waits for 2d = v × t before swooping down the canyon.' },
    friction: { name: 'Sir Friction', sci: 'p', wild: true, mech: 'Rusty iron knight who opposes motion and transfers kinetic energy into the thermal energy store.' }
  };

  function load() {
    if (typeof BL_SYS !== 'undefined' && BL_SYS.load) return BL_SYS.load();
    let s = { chains: { mailbag: 0, weights: 0, notes14: 0 }, questsDone: [], bossesDefeated: [], firstLabStage: 0, dilemmas: {} };
    try { s = Object.assign(s, JSON.parse(localStorage.getItem(storageKey()) || '{}')); } catch (e) {}
    return s;
  }
  function save(s) {
    if (typeof BL_SYS !== 'undefined' && BL_SYS.save) return BL_SYS.save(s);
    try { localStorage.setItem(storageKey(), JSON.stringify(s)); } catch (e) {}
    return s;
  }

  function shuffleOpts(arr) {
    // In quiz/questions.js, q.o[0] is ALWAYS the correct answer — shuffle into { text, ok } pairs!
    const pairs = arr.map((text, i) => ({ text, ok: i === 0 }));
    for (let i = pairs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
    }
    return pairs;
  }

  function pickQs(sci, n = 3, excludeIds = null) {
    const pool = (typeof QUESTIONS !== 'undefined' && Array.isArray(QUESTIONS))
      ? QUESTIONS.filter(q => !q.gen && !q.dg && Array.isArray(q.o) && q.o.length >= 2 && (!window.CBSCourse || CBSCourse.has(q.s)) && (!sci || (q.s || '').toLowerCase().startsWith(sci)) && (!excludeIds || !excludeIds.has(q.id)))
      : [];
    const chosen = [];
    const copy = pool.slice();
    while (chosen.length < n && copy.length) {
      chosen.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
    }
    if (chosen.length < n && typeof QUESTIONS !== 'undefined' && Array.isArray(QUESTIONS)) {
      const topUp = QUESTIONS.filter(q => !q.gen && !q.dg && Array.isArray(q.o) && q.o.length >= 2 && (!sci || (q.s || '').toLowerCase().startsWith(sci)) && !chosen.includes(q));
      while (chosen.length < n && topUp.length) {
        chosen.push(topUp.splice(Math.floor(Math.random() * topUp.length), 1)[0]);
      }
    }
    if (chosen.length < n) {
      chosen.push(
        { q: 'Which gas is produced when a Group 1 metal reacts with water?', o: ['Hydrogen', 'Carbon dioxide', 'Oxygen', 'Nitrogen'] },
        { q: 'What is the equation linking wave speed, frequency and wavelength?', o: ['v = f × λ', 'v = f ÷ λ', 'v = f + λ', 'v = λ ÷ f'] },
        { q: 'Where does aerobic respiration mainly take place in a eukaryotic cell?', o: ['Mitochondria', 'Chloroplast', 'Cell wall', 'Vacuole'] }
      );
    }
    return chosen.slice(0, n).map(q => {
      let opts = shuffleOpts(q.o).map(o => ({ text: nuc(o.text), ok: o.ok }));
      if (q.svg && typeof DQ !== 'undefined' && DQ.order) opts = DQ.order(opts, o => o.text).opts;
      const fig = (q.svg && typeof DQ !== 'undefined' && DQ.fig) ? DQ.fig(q) : '';
      return { q: nuc(q.q), opts, fig, x: nuc(q.x || ''), raw: q, recorded: false };
    });
  }

  function hasVisitedBiome(s, biome) {
    if (!biome || typeof BL_EXP === 'undefined') return true;
    return (s.visited || []).some(k => {
      const [c, r] = String(k).split(',').map(Number);
      return BL_EXP.biomeAt(c, r) === biome;
    });
  }

  function biomeLabel(b) {
    if (typeof BL_EXP !== 'undefined' && BL_EXP.ZONES) {
      const z = BL_EXP.ZONES.find(x => x.id === b);
      if (z) return z.name;
    }
    return String(b || '').replace(/^\w/, c => c.toUpperCase());
  }

  function markQuestDone(id) {
    if (!id) return;
    if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) return;
    const s = load();
    s.questsDone = s.questsDone || [];
    if (!s.questsDone.includes(id)) { s.questsDone.push(id); save(s); }
  }

  function openChains(panelEl, onUpdate) {
    if (!panelEl) return;
    panelEl.hidden = false;
    const isDev = (typeof location !== 'undefined' && /^staging--|^deploy-preview-|^localhost$|^127\.0\.0\.1$/.test(location.hostname));
    let activeQuiz = null, chainMsg = '';

    function draw() {
      const s = load();
      const foundSet = new Set(s.notesFound || []);
      NOTE_BIOMES.forEach((b, idx) => { if (hasVisitedBiome(s, b)) foundSet.add(idx + 1); });

      const quizHtml = activeQuiz ? `<div style="border:2px solid #7c3aed;background:#faf5ff;padding:10px 12px;margin-bottom:10px">
        <div style="font-size:13px;font-weight:800;color:#5b21b6;margin-bottom:5px">🔬 Science Check for ${activeQuiz.chain.name} (Step ${activeQuiz.step + 1}/${activeQuiz.chain.steps.length})</div>
        ${activeQuiz.q.fig ? `<div style="margin-bottom:6px;background:#fff;color:#111;padding:6px;border-radius:4px">${activeQuiz.q.fig}</div>` : ''}
        <div style="font-size:14px;font-weight:700;margin-bottom:7px">${activeQuiz.q.q}</div>
        <div style="display:grid;gap:5px">${activeQuiz.q.opts.map((o, i) => `<button type="button" data-cq="${i}" style="text-align:left;padding:6px 9px;font:700 13px Barlow;border:2px solid #111;background:#fff;cursor:pointer">${o.text}</button>`).join('')}</div>
        <div id="cqFb" style="margin-top:5px;font-size:12.5px;font-weight:700;color:#dc2626"></div>
      </div>` : '';

      panelEl.innerHTML = `<div style="background:#f6f4ee;color:#111;border-bottom:2px solid #111;padding:11px 14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <b>🧭 Continent Expeditions &amp; 14 First-Lab Sticky Notes (${foundSet.size}/14 Found)</b>
          <button type="button" id="chClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Close</button>
        </div>
        ${chainMsg ? `<div style="padding:6px 9px;background:#dcfce7;border:1.5px solid #16a34a;font-size:12.5px;font-weight:700;color:#14532d;margin-bottom:8px">${chainMsg}</div>` : ''}
        ${quizHtml}
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:8px;margin-bottom:10px">${CHAINS.map(c => {
          const tot = c.steps.length;
          const prog = s.chains[c.id] || 0;
          const needBiome = c.biomes[prog] || c.biomes[c.biomes.length - 1];
          const visitedOk = prog >= tot || isDev || hasVisitedBiome(s, needBiome);
          return `<div style="border:2px solid #111;background:#fff;padding:8px 10px">
            <div style="display:flex;justify-content:space-between;gap:6px"><b>${c.name}</b><span style="font:800 11px ui-monospace,monospace;background:#111;color:#facc15;padding:2px 6px;flex:none">${prog}/${tot}</span></div>
            <ol style="margin:5px 0 6px 18px;font-size:12.5px">${c.steps.map((st, i) => `<li style="color:${i < prog ? '#16a34a' : '#27272a'};text-decoration:${i < prog ? 'line-through' : 'none'}">${st}</li>`).join('')}</ol>
            <div style="font-size:12px;font-weight:700;color:#7c3aed;margin-bottom:6px">${c.reward}</div>
            <button type="button" data-cadv="${c.id}" ${prog >= tot || !visitedOk ? 'disabled' : ''} style="padding:4px 9px;font:700 12px Barlow;border:1.5px solid #111;background:${prog >= tot ? '#dcfce7' : visitedOk ? '#fde047' : '#e5e7eb'};cursor:${prog >= tot || !visitedOk ? 'default' : 'pointer'}">${prog >= tot ? 'Chain Complete ✓' : visitedOk ? `Solve Step ${prog + 1} Check →` : `🔒 Explore ${biomeLabel(needBiome)} first`}</button>
          </div>`;
        }).join('')}</div>
        <details><summary style="font-weight:800;cursor:pointer;font-size:13px">📜 First-Lab Sticky Notes Archive &amp; Mini-Comics (${foundSet.size}/14 uncovered)</summary>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:8px;margin-top:6px">${ALL_14_NOTES.map((n, idx) => {
            const unlocked = foundSet.has(idx + 1) || (s.chains.notes14 >= 3);
            return unlocked
              ? `<div style="background:#fef9c3;border:1.5px solid #ca8a04;padding:7px 9px;font-size:12px"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;margin-bottom:6px"><span>${n}</span><button type="button" data-notecomic="${idx + 1}" style="flex:none;padding:2px 6px;font:800 11px Barlow;border:1.5px solid #111;background:#facc15;color:#111;cursor:pointer">📖 Comic</button></div><div style="width:100%;overflow:hidden">${renderNoteComic(idx + 1).replace('width="660" height="230"', 'style="display:block;width:100%;height:auto"')}</div></div>`
              : `<div style="background:#e5e7eb;border:1px dashed #71717a;padding:6px 8px;font-size:12px;color:#52525b">🔒 Sticky Note #${idx + 1} — Explore <b>${biomeLabel(NOTE_BIOMES[idx])}</b> or buy a Footnote at the Book-Drop!</div>`;
          }).join('')}</div>
        </details>
      </div>`;

      const chCl = panelEl.querySelector('#chClose');
      if (chCl) chCl.onclick = () => { panelEl.hidden = true; };
      panelEl.querySelectorAll('[data-notecomic]').forEach(b => b.onclick = () => openNotePopup(+b.dataset.notecomic, false));
      panelEl.querySelectorAll('[data-cadv]').forEach(b => b.onclick = () => {
        const c = CHAINS.find(x => x.id === b.dataset.cadv);
        if (!c) return;
        const prog = s.chains[c.id] || 0;
        if (prog >= c.steps.length) return;
        const seen = new Set();
        const q0 = pickQs(c.sci, 1, seen)[0];
        if (q0 && q0.raw && q0.raw.id) seen.add(q0.raw.id);
        activeQuiz = { chain: c, step: prog, q: q0, seen };
        draw();
      });
      panelEl.querySelectorAll('[data-cq]').forEach(b => b.onclick = () => {
        if (!activeQuiz) return;
        if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
          const fb = panelEl.querySelector('#cqFb'); if (fb) fb.textContent = '🔒 View-only mode — reconnect to save progress.'; return;
        }
        const picked = activeQuiz.q.opts[+b.dataset.cq];
        recordSpecQ(activeQuiz.q, !!(picked && picked.ok));
        if (picked && picked.ok) {
          const curS = load();
          const c = activeQuiz.chain;
          const tot = c.steps.length;
          const next = Math.min(tot, (curS.chains[c.id] || 0) + 1);
          curS.chains[c.id] = next;
          if (next >= tot && c.unlockQuest && !curS.questsDone.includes(c.unlockQuest)) curS.questsDone.push(c.unlockQuest);
          save(curS);
          if (next >= tot && typeof BL_SYS !== 'undefined') {
            const sciKey = c.sci === 'b' ? 'bio' : c.sci === 'c' ? 'chem' : 'phys';
            const aw = BL_SYS.award({ coins: c.coins || 80, sci: sciKey, rep: 35, onceKey: 'chain:' + c.id, permanent: true });
            const gotBonusMoves = !!(aw.ok && c.id === 'dryicerun' && BL_SYS.addMoves);
            if (gotBonusMoves) BL_SYS.addMoves(2);
            const dr = c.drop && BL_SYS.grantWearable ? BL_SYS.grantWearable(c.drop) : null;
            const dropTxt = dr && dr.ok && !dr.already ? ` · 🎁 Wardrobe Drop: ${dr.name}!` : '';
            chainMsg = `🏆 ${c.name} COMPLETE! ${aw.ok ? `+${aw.coins}c & +${aw.rep} ${sciKey.toUpperCase()} Rep${gotBonusMoves ? ' & +2 Bonus Moves' : ''}${aw.rankedUp || ''}!` : 'Reward already claimed!'}${dropTxt}`;
          } else {
            chainMsg = `✓ Completed Step ${next}/${tot} of ${c.name}!`;
          }
          activeQuiz = null;
          draw();
          if (onUpdate) onUpdate();
        } else {
          panelEl.querySelectorAll('[data-cq]').forEach(x => { x.disabled = true; x.style.opacity = '0.5'; });
          const fb = panelEl.querySelector('#cqFb');
          if (fb) {
            fb.innerHTML = `Not quite! ${activeQuiz.q.x ? '<span style="color:#111">' + activeQuiz.q.x + '</span> ' : ''}<button type="button" id="cqFresh" style="margin-left:6px;padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#fde047;color:#111;cursor:pointer">Try fresh question →</button>`;
            const nf = panelEl.querySelector('#cqFresh');
            if (nf) nf.onclick = () => {
              const ex = activeQuiz.seen || new Set();
              if (activeQuiz.q && activeQuiz.q.raw && activeQuiz.q.raw.id) ex.add(activeQuiz.q.raw.id);
              const next = pickQs(activeQuiz.chain.sci, 1, ex)[0];
              if (next && next.raw && next.raw.id) ex.add(next.raw.id);
              activeQuiz.seen = ex;
              activeQuiz.q = next;
              draw();
            };
          }
        }
      });
    }
    draw();
  }

  function openBoss(bossId, panelEl, onUpdate) {
    const b = BOSS_INFO[bossId]; if (!b || !panelEl) return;
    panelEl.hidden = false;
    const s = load();
    const isDryPent = bossId === 'pentahydrate' && typeof BL_EXP !== 'undefined' && BL_EXP.dailyWeather().id === 'sun';
    const isWetBonus = s.activeFamiliar === 'potassium' && (['pentahydrate', 'halides', 'stoma', 'fluffington'].includes(bossId) || (typeof BL_EXP !== 'undefined' && BL_EXP.dailyWeather().id === 'rain'));
    const useAnhydrous = !!(s.shopBuffs && s.shopBuffs.anhydrous && ['pentahydrate', 'halides', 'stoma'].includes(bossId));
    const useMocha = !!(s.shopBuffs && s.shopBuffs.mocha);
    const hasTippex = (s.charms || []).includes('tippex');
    const hasCatOrSalt = s.activeFamiliar === 'cat' || s.activeFamiliar === 'saltcrystal';
    const hasHighlighter = (s.charms || []).includes('highlighter') || s.activeClass === 'litmus';
    const isPrismClass = s.activeClass === 'prism' && ['perpetual', 'compass', 'reverb', 'timer90'].includes(bossId);
    const isTeslaFam = s.activeFamiliar === 'teslacoil' && (b.sci === 'p' || b.sci === 'c');
    const isCandClass = s.activeClass === 'candidate';
    const isExoClass = s.activeClass === 'exo';
    // Scale Mainland Boss HP & payouts by Ring (Ring 1 = 3 HP/75c/35 Rep, Ring 2 = 4 HP/95c/45 Rep, Ring 3 = 5 HP/120c/60 Rep)
    const bossRing = ['mito', 'pentahydrate', 'mayor'].includes(bossId) ? 1 : ['stoma', 'fluffington', 'halides'].includes(bossId) ? 2 : 3;
    const baseHp = bossRing === 1 ? 3 : bossRing === 2 ? 4 : 5;
    const startHp = Math.max(1, baseHp - (isDryPent ? 1 : 0) - (useAnhydrous ? 1 : 0) - (isWetBonus ? 1 : 0) - (isPrismClass ? 1 : 0) - (isTeslaFam ? 1 : 0));
    const seenIds = new Set();
    const qs = pickQs(b.sci, startHp);
    qs.forEach(x => { if (x.raw && x.raw.id) seenIds.add(x.raw.id); });
    let hp = startHp, qi = 0, rewardNote = '', hintUsed = false, exoCharged = false;
    let mochaAvail = useMocha, anhSpent = false;
    let shieldLeft = (useMocha ? 1 : 0) + (hasTippex ? 1 : 0) + (hasCatOrSalt ? 1 : 0) + (isCandClass && bossId === 'timer90' ? 1 : 0);

    function draw() {
      const done = hp <= 0;
      const q = qs[qi % qs.length];
      const buffs = [
        isDryPent ? '☀️ Dry Sun (−1 HP)' : '',
        useAnhydrous ? '🧪 Anhydrous Pouch (−1 HP)' : '',
        isWetBonus ? '💧 Sodium Fizz-Slime (−1 HP)' : '',
        isPrismClass ? '🌈 Prism Striker (−1 HP)' : '',
        isTeslaFam ? '⚡ Pocket Van de Graaff (−1 HP)' : '',
        exoCharged ? '🔥 Exothermic Spike Ready (2× hit!)' : '',
        shieldLeft > 0 ? `🛡️ ${shieldLeft} Boss Shield${shieldLeft > 1 ? 's' : ''}` : ''
      ].filter(Boolean).join(' · ');
      panelEl.innerHTML = `<div style="background:#1c1917;color:#fff;border-bottom:2px solid #facc15;padding:12px 14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px">
          <b style="color:#facc15;font-size:16px">⚔️ ${b.name}${buffs ? ` <span style="font-size:12px;color:#fde68a">(${buffs})</span>` : ''}</b>
          <button type="button" id="bsClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #facc15;background:#111;color:#fff;cursor:pointer">✕ Retreat</button>
        </div>
        <div style="font-size:13px;color:#e5e5e5;margin-bottom:8px">${b.mech} · <b>Boss HP:</b> ${'❤️'.repeat(Math.max(0, hp)) || '💀 DEFEATED!'}</div>
        ${done
          ? `<div style="padding:10px;background:#14532d;border:2px solid #22c55e;font-size:14px"><b>🏆 VICTORY!</b> You defeated ${b.name} — ${rewardNote || 'Victory recorded!'}</div>`
          : `${q.fig ? `<div style="margin-bottom:6px;background:#fff;color:#111;padding:6px;border-radius:4px">${q.fig}</div>` : ''}<div style="font-size:14.5px;font-weight:700;margin-bottom:7px">${q.q}</div>
             <div style="display:grid;gap:6px">${q.opts.map((opt, i) => `<button type="button" data-ba="${i}" style="text-align:left;padding:7px 10px;font:700 13px Barlow;border:2px solid #666;background:#292524;color:#fff;cursor:pointer">${opt.text}</button>`).join('')}</div>
             <div style="margin-top:6px;display:flex;gap:8px;align-items:center;flex-wrap:wrap">
               ${hasHighlighter && !hintUsed ? '<button type="button" id="bsHintBtn" style="padding:3px 8px;font:700 12px Barlow;border:1.5px solid #facc15;background:#fef08a;color:#111;cursor:pointer">🖍️ Use Highlighter Hint (1/fight)</button>' : ''}
               <span id="bsMsg" style="font-size:13px;font-weight:700;color:#fca5a5"></span>
             </div>`}
      </div>`;
      const bsCl = panelEl.querySelector('#bsClose');
      if (bsCl) bsCl.onclick = () => { panelEl.hidden = true; };
      const hb = panelEl.querySelector('#bsHintBtn');
      if (hb) hb.onclick = () => {
        hintUsed = true;
        const m = panelEl.querySelector('#bsMsg');
        const rightOpt = q.opts.find(o => o.ok);
        if (m) { m.style.color = '#fef08a'; m.textContent = '🖍️ Highlighter Clue: ' + (q.x ? q.x.replace(/<[^>]+>/g, '') : `Look for "${String(rightOpt ? rightOpt.text : '').slice(0, 18)}…"`); }
        hb.remove();
      };
      panelEl.querySelectorAll('[data-ba]').forEach(btn => btn.onclick = () => {
        if (hp <= 0) return;
        if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
          const m = panelEl.querySelector('#bsMsg'); if (m) m.textContent = '🔒 View-only mode — reconnect to save progress.'; return;
        }
        const picked = q.opts[+btn.dataset.ba];
        recordSpecQ(q, !!(picked && picked.ok));
        if (picked && picked.ok) {
          if (useAnhydrous && !anhSpent) {
            anhSpent = true;
            const curS = load();
            if (curS.shopBuffs && curS.shopBuffs.anhydrous) { delete curS.shopBuffs.anhydrous; save(curS); }
          }
          hp -= exoCharged ? 2 : 1; exoCharged = false; qi++;
          if (hp <= 0) {
            const curS = load();
            if (!curS.bossesDefeated.includes(bossId)) { curS.bossesDefeated.push(bossId); save(curS); }
            if (typeof BL_SYS !== 'undefined') {
              const sciKey = b.repGuild || (b.sci === 'b' ? 'bio' : b.sci === 'c' ? 'chem' : 'phys');
              const bCoins = bossRing === 1 ? 75 : bossRing === 2 ? 95 : 120;
              const bRep = bossRing === 1 ? 35 : bossRing === 2 ? 45 : 60;
              const aw = BL_SYS.award({ coins: bCoins, sci: sciKey, rep: bRep, onceKey: 'boss:' + bossId });
              const dr = b.drop && BL_SYS.grantWearable ? BL_SYS.grantWearable(b.drop) : null;
              const dropTxt = dr && dr.ok ? (dr.already ? ` · 🎒 ${dr.name} (already in Wardrobe)` : ` · 🎁 Wardrobe Drop: <b>${dr.name}</b>!`) : '';
              rewardNote = (aw.ok ? `+${aw.coins}c & +${aw.rep} ${sciKey.toUpperCase()} Rep${aw.rankedUp || ''}!` : 'Daily boss loot already claimed — respawns tomorrow!') + dropTxt;
            }
            if (onUpdate) onUpdate();
            if (b.empathyArt && typeof ADV !== 'undefined' && ADV.storyPopup) {
              ADV.storyPopup({
                kicker: 'Mainland Boss Calmed · Misconception Empathy',
                title: `${b.name} Calms Down`,
                theme: 'empathy',
                panel: b.empathyArt,
                badge: b.empathyBadge || '✓ SCIENCE TRUTH UNLOCKED',
                body: `<p>${b.empathyText || b.mech}</p><p><b>Reward:</b> ${rewardNote}</p>`,
                btn: 'Continue exploring →'
              });
            }
          }
          draw();
        } else if (shieldLeft > 0) {
          shieldLeft--;
          // Burn free permanent shields first; only consume the paid 30c Bitumen Mocha on the final shield!
          if (mochaAvail && shieldLeft === 0) {
            mochaAvail = false;
            const curS = load();
            if (curS.shopBuffs && curS.shopBuffs.mocha) { delete curS.shopBuffs.mocha; save(curS); }
          }
          btn.disabled = true; btn.style.opacity = '0.35';
          const m = panelEl.querySelector('#bsMsg');
          if (m) { m.style.color = '#fde047'; m.innerHTML = '🛡️ Shield absorbed that hit! Pick again.' + (q.x ? ' Hint: ' + q.x : ''); }
        } else {
          if (isExoClass) exoCharged = true;
          panelEl.querySelectorAll('[data-ba]').forEach(x => { x.disabled = true; x.style.opacity = '0.45'; });
          let hpTxt = '';
          const dmg = isCandClass ? 1 : 2;
          if (typeof ADV !== 'undefined' && ADV.S && typeof ADV.S.health === 'number' && typeof QE !== 'undefined' && QE.user) {
            ADV.S.health = Math.max(1, ADV.S.health - dmg);
            try { if (ADV.save) ADV.save(); } catch (e) {}
            try { if (typeof BL !== 'undefined' && BL.uid && BL.saveMine) Promise.resolve(BL.saveMine({ health: ADV.S.health }, { healthDelta: -dmg, healthFloor: 1 })).then(() => { if (window.BL_SYNC_SAVED) window.BL_SYNC_SAVED(); }).catch(e => { try { if (window.BL_SAVE_FAILED) window.BL_SAVE_FAILED('Saving to Breadventure Land', e); } catch (x) {} }); } catch (e) {}
            hpTxt = ` (−${dmg} HP!)`;
          }
          const m = panelEl.querySelector('#bsMsg');
          if (m) {
            m.style.color = '#fca5a5';
            m.innerHTML = `Blocked by ${b.name}${hpTxt}! ${q.x ? '<span style="color:#e5e5e5">' + q.x + '</span> ' : ''}<button type="button" id="bsNextQ" style="margin-left:6px;padding:3px 8px;font:800 12px Barlow;border:1.5px solid #facc15;background:#facc15;color:#111;cursor:pointer">Next question →</button>`;
            const nq = panelEl.querySelector('#bsNextQ');
            if (nq) nq.onclick = () => {
              const fresh = pickQs(b.sci, 1, seenIds)[0];
              if (fresh.raw && fresh.raw.id) seenIds.add(fresh.raw.id);
              qs[qi % qs.length] = fresh;
              draw();
            };
          }
        }
      });
    }
    draw();
  }

  function openFirstLab(panelEl, onUpdate) {
    if (!panelEl) return;
    panelEl.hidden = false;
    const isDev = (typeof location !== 'undefined' && /^staging--|^deploy-preview-|^localhost$|^127\.0\.0\.1$/.test(location.hostname));
    let gateQuiz = null, finaleAwardMsg = '';
    function draw() {
      const s = load();
      const st = s.firstLabStage || 0;
      const rank2Guilds = ['bio', 'chem', 'phys', 'rote'].filter(k => (s.guilds && s.guilds[k] || 0) >= 2).length;
      const canUnseal = isDev || rank2Guilds >= 2 || (s.bossesDefeated || []).length >= 3;
      const stages = ['1. M.A.R.V.-42 Reception', '2. Corridor of the Schism', '3. The Pre-Spec Trio', '4. Five Dilemmas & Second Lab'];
      let body = '';
      if (gateQuiz) {
        body = `<div style="border:2px solid #dc2626;background:#fff5f5;padding:10px 12px;margin-bottom:8px">
          <div style="font-size:13px;font-weight:800;color:#991b1b;margin-bottom:5px">🔐 M.A.R.V.-42 First-Lab Security Check (${(window.CBSCourse && CBSCourse.label) || 'Science (Double Award)'})</div>
          ${gateQuiz.fig ? `<div style="margin-bottom:6px">${gateQuiz.fig}</div>` : ''}
          <div style="font-size:14px;font-weight:700;margin-bottom:7px">${gateQuiz.q}</div>
          <div style="display:grid;gap:5px">${gateQuiz.opts.map((o, i) => `<button type="button" data-flq="${i}" style="text-align:left;padding:6px 9px;font:700 13px Barlow;border:2px solid #111;background:#fff;cursor:pointer">${o.text}</button>`).join('')}</div>
          <div id="flqFb" style="margin-top:5px;font-size:12.5px;font-weight:700;color:#dc2626"></div>
        </div>`;
      } else if (st === 0) {
        body = `<p style="font-size:14px;margin-bottom:8px"><b>M.A.R.V.-42 (Master Automated Research Validator):</b> <i>"Oh, splendid. Someone finally answered the containment alarm. Only 1,000 years locked in the dark with a dripping pipe and a humming sourdough starter. Brain the size of a planet and I'm still checking visitor lanyards."</i></p>
          <button type="button" id="flNext" style="padding:6px 12px;font:800 13px Barlow;border:2px solid #111;background:#facc15;cursor:pointer">✍️ Sign Visitor's Book (Security Check) →</button>`;
      } else if (st === 1) {
        body = `<p style="font-size:14px;margin-bottom:8px">You descend into the exact moment the <b>Great Schism</b> froze time 1,000 years ago — past a lonely <b>Unattended Bunsen</b> still humming on its yellow safety flame, a shambling <b>Half-Finished Lab Report</b> muttering <i>"just blame human error"</i>, and a <b>Runaway Plasmid</b> rolling past the roaring geothermal Blast Door connected straight to Cakeland's Underworld and <b>Magmaw's Ember Flats</b>!</p>
          ${canUnseal
            ? `<button type="button" id="flNext" style="padding:6px 12px;font:800 13px Barlow;border:2px solid #111;background:#facc15;cursor:pointer">🔓 Unseal the Underworld Blast Door (Security Check) →</button>`
            : `<div style="padding:8px 10px;background:#fee2e2;border:1.5px solid #dc2626;font-size:13px;font-weight:700;color:#7f1d1d">🔒 Blast Door Sealed! Reach Rank 2 in at least 2 Guilds (${rank2Guilds}/2) OR defeat 3 Zone Bosses (${(s.bossesDefeated || []).length}/3) to unlock Chapter 11!</div>`}`;
      } else if (st === 2) {
        body = `<p style="font-size:14px;margin-bottom:8px"><b>THE PRE-SPEC TRIO &amp; THE HOMEOSTATIC LOOP:</b> M.A.R.V.-42 projects a flickering brass-green hologram of the continent. Before humans ever arrived, three primordial beings forged Breadventure Land in a billion-year loop: <b>Magmaw</b> (Physics · Geothermal Heat), <b>Crumbmaw</b> (Chemistry · Calorimetry — feeding on glorious cake, not 0 kJ/g gold!), and <b>Sporomaw</b> (Biology · a continent-spanning mycelial intelligence sleeping beneath the Dormant Seed Vault).</p>
          <p style="font-size:14px;margin-bottom:8px">For 50 greedy years before Year 0, First-Lab scholars tried to accelerate the Trio's loop for extra energy, destabilising all three. After losing his apprentice in a runaway exothermic explosion, a traumatised <b>Inspector Rote</b> slammed Emergency Lockdown mid-cycle against <b>Archimedes Cake's</b> pleas — rupturing the Containment Vessel and unleashing the Great Spillage. For 1,000 years, the Cake bloodline quietly carried Revision Sponges up Cold Store Hills on solstices alone, until Professor Cake secretly cracked the Underworld Seal trying to repair it — and Crumbmaw dragged him off to force a real fix!</p>
          <button type="button" id="flNext" style="padding:6px 12px;font:800 13px Barlow;border:2px solid #111;background:#facc15;cursor:pointer">⚖️ Decide the 5 Continent Dilemmas →</button>`;
      } else {
        const chosenCount = Object.keys(s.dilemmas || {}).length;
        body = `<div style="display:grid;gap:7px;margin-bottom:8px">${DILEMMAS.map(d => {
          const pick = (s.dilemmas || {})[d.id];
          return `<div style="border:1.5px solid #111;background:#fff;padding:7px 9px">
            <b>${d.title}</b>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:5px">
              <button type="button" data-dil="${d.id}" data-v="a" style="padding:4px 8px;font:700 12px Barlow;border:1.5px solid #111;background:${pick === 'a' ? '#111' : '#f6f4ee'};color:${pick === 'a' ? '#facc15' : '#111'};cursor:pointer">A: ${d.a}</button>
              <button type="button" data-dil="${d.id}" data-v="b" style="padding:4px 8px;font:700 12px Barlow;border:1.5px solid #111;background:${pick === 'b' ? '#111' : '#f6f4ee'};color:${pick === 'b' ? '#facc15' : '#111'};cursor:pointer">B: ${d.b}</button>
            </div>
          </div>`;
        }).join('')}</div>` +
        (chosenCount >= 5 ? `<div style="padding:9px 11px;background:#dcfce7;border:2px solid #16a34a;font-size:13.5px"><b>🌟 CHAPTER 11 COMPLETE — THE SECOND LAB IS BORN!</b> ${finaleAwardMsg} Your 5 choices heal the 1,000-year Schism and permanently update Lab City's central plaque to <b>"THE SECOND LAB"</b>!
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
            <button type="button" id="flLaunchFinale" style="padding:6px 12px;font:800 13px Barlow;border:2px solid #111;background:#facc15;color:#111;cursor:pointer">${(s.questsDone || []).includes('crumbmaw_awakened') ? '🐉 Replay Crumbmaw Awakened Convergence ✓' : '🐉 Launch Crumbmaw Awakened Convergence →'}</button>
            <button type="button" id="flOpenPlaque" style="padding:6px 12px;font:800 13px Barlow;border:2px solid #111;background:#fffbeb;color:#713f12;cursor:pointer">🏛️ View "THE SECOND LAB" Plaque</button>
          </div></div>` : `<div style="font-size:12.5px;color:#52525b">Pick all 5 dilemmas (${chosenCount}/5 chosen) to lock your Chapter 11 epilogue &amp; claim +150 coins!</div>`);
      }

      panelEl.innerHTML = `<div style="background:#f6f4ee;color:#111;border-bottom:2px solid #111;padding:12px 14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <b>🕳️ CHAPTER 11 · The Buried First Lab (Beneath Lab City)</b>
          <button type="button" id="flClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Close</button>
        </div>
        <div style="margin-bottom:8px;border:2px solid #111;border-radius:3px;overflow:hidden;background:#0f172a">
          <img src="/img/breadventure/px-firstlab-marv42.webp?v=20261215b" alt="M.A.R.V.-42 antique emerald CRT terminal beside dripping pipe and sourdough starter in the Buried First Lab" style="display:block;width:100%;max-height:190px;object-fit:cover;image-rendering:pixelated">
        </div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px;font:800 11px Barlow;text-transform:uppercase">
          ${stages.map((lbl, i) => `<span style="padding:3px 7px;border:1.5px solid #111;background:${st === i ? '#facc15' : i < st ? '#dcfce7' : '#e5e7eb'}">${lbl}</span>`).join('')}
        </div>
        ${body}
      </div>`;

      const flCl = panelEl.querySelector('#flClose');
      if (flCl) flCl.onclick = () => { panelEl.hidden = true; };
      const flFin = panelEl.querySelector('#flLaunchFinale');
      if (flFin) flFin.onclick = () => openCrumbmawFinale(panelEl, onUpdate);
      const flPlq = panelEl.querySelector('#flOpenPlaque');
      if (flPlq) flPlq.onclick = () => openSecondLabPlaque(onUpdate);
      const nx = panelEl.querySelector('#flNext');
      if (nx) nx.onclick = () => {
        if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) return;
        if (st < 2) { gateQuiz = pickQs('', 1)[0]; draw(); }
        else { const curS = load(); curS.firstLabStage = (curS.firstLabStage || 0) + 1; save(curS); draw(); if (onUpdate) onUpdate(); }
      };
      panelEl.querySelectorAll('[data-flq]').forEach(btn => btn.onclick = () => {
        if (!gateQuiz) return;
        if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
          const fb = panelEl.querySelector('#flqFb'); if (fb) fb.textContent = '🔒 View-only mode — reconnect to save progress.'; return;
        }
        const picked = gateQuiz.opts[+btn.dataset.flq];
        recordSpecQ(gateQuiz, !!(picked && picked.ok));
        if (picked && picked.ok) {
          const curS = load();
          curS.firstLabStage = (curS.firstLabStage || 0) + 1;
          save(curS); gateQuiz = null; draw(); if (onUpdate) onUpdate();
        } else {
          panelEl.querySelectorAll('[data-flq]').forEach(x => { x.disabled = true; x.style.opacity = '0.5'; });
          const fb = panelEl.querySelector('#flqFb');
          if (fb) {
            fb.innerHTML = `M.A.R.V.-42 sighs: "Incorrect." ${gateQuiz.x ? '<span style="color:#111">' + gateQuiz.x + '</span> ' : ''}<button type="button" id="flqFresh" style="margin-left:6px;padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#fde047;color:#111;cursor:pointer">Try fresh question →</button>`;
            const nf = panelEl.querySelector('#flqFresh');
            if (nf) nf.onclick = () => {
              const ex = new Set(gateQuiz.raw && gateQuiz.raw.id ? [gateQuiz.raw.id] : []);
              gateQuiz = pickQs('', 1, ex)[0];
              draw();
            };
          }
        }
      });
      panelEl.querySelectorAll('[data-dil]').forEach(btn => btn.onclick = () => {
        if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) return;
        const curS = load();
        curS.dilemmas = curS.dilemmas || {}; curS.dilemmas[btn.dataset.dil] = btn.dataset.v;
        save(curS);
        if (Object.keys(curS.dilemmas).length >= 5 && typeof BL_SYS !== 'undefined') {
          curS.questsDone = curS.questsDone || [];
          if (!curS.questsDone.includes('act3_finale')) {
            curS.questsDone.push('act3_finale');
            save(curS);
            const aw = BL_SYS.award({ coins: 150, sci: 'bio', rep: 50, onceKey: 'act3_finale', permanent: true });
            if (aw.ok) finaleAwardMsg = `(+${aw.coins}c & +${aw.rep} Rep claimed!)`;
          }
        }
        draw(); if (onUpdate) onUpdate();
      });
    }
    draw();
  }

  function openDen(denId, panelEl, onUpdate) {
    const d = DEN_INFO[denId]; if (!d || !panelEl) return;
    panelEl.hidden = false;
    const seenIds = new Set();
    const qs = pickQs(d.sci, 2);
    qs.forEach(x => { if (x.raw && x.raw.id) seenIds.add(x.raw.id); });
    const hasGlue = typeof BL_SYS !== 'undefined' && (BL_SYS.load().charms || []).includes('glue');
    let hp = 2, qi = 0, rewardNote = '', glueLeft = hasGlue ? 1 : 0;
    function draw() {
      const done = hp <= 0, q = qs[qi % qs.length];
      panelEl.innerHTML = `<div style="background:#18181b;color:#fff;border-bottom:2px solid #38bdf8;padding:11px 14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px">
          <b style="color:#38bdf8;font-size:15.5px">👾 ${d.name}${glueLeft ? ' <span style="font-size:11.5px;color:#fde047">(🧴 Glue Stick Ready)</span>' : ''}</b>
          <button type="button" id="dnClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #38bdf8;background:#111;color:#fff;cursor:pointer">✕ Retreat</button>
        </div>
        <div style="font-size:13px;color:#e5e5e5;margin-bottom:8px">${d.mech} · <b>HP:</b> ${'💙'.repeat(Math.max(0, hp)) || '✓ CLEARED!'}</div>
        ${done
          ? `<div style="padding:9px;background:#14532d;border:2px solid #22c55e;font-size:13.5px"><b>✓ SOLO DEN CLEARED!</b> ${rewardNote}</div>`
          : `${q.fig ? `<div style="margin-bottom:6px;background:#fff;color:#111;padding:6px;border-radius:4px">${q.fig}</div>` : ''}<div style="font-size:14px;font-weight:700;margin-bottom:7px">${q.q}</div>
             <div style="display:grid;gap:6px">${q.opts.map((opt, i) => `<button type="button" data-da="${i}" style="text-align:left;padding:7px 10px;font:700 13px Barlow;border:2px solid #52525b;background:#27272a;color:#fff;cursor:pointer">${opt.text}</button>`).join('')}</div>
             <div id="dnMsg" style="margin-top:6px;font-size:12.5px;font-weight:700;color:#fca5a5"></div>`}
      </div>`;
      const dnCl = panelEl.querySelector('#dnClose');
      if (dnCl) dnCl.onclick = () => { panelEl.hidden = true; };
      panelEl.querySelectorAll('[data-da]').forEach(btn => btn.onclick = () => {
        if (hp <= 0) return;
        if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
          const m = panelEl.querySelector('#dnMsg'); if (m) m.textContent = '🔒 View-only mode — reconnect to save progress.'; return;
        }
        const picked = q.opts[+btn.dataset.da];
        recordSpecQ(q, !!(picked && picked.ok));
        if (picked && picked.ok) {
          hp--; qi++;
          if (hp <= 0) {
            if (typeof BL_SYS !== 'undefined') {
              const sciKey = d.repGuild || (d.sci === 'b' ? 'bio' : d.sci === 'c' ? 'chem' : 'phys');
              const aw = BL_SYS.award({ coins: 25, sci: sciKey, rep: 15, onceKey: 'den:' + denId });
              rewardNote = aw.ok ? `+${aw.coins}c & +${aw.rep} ${sciKey.toUpperCase()} Rep!${aw.rankedUp || ''}` : 'Already cleared today — respawns tomorrow!';
            }
            if (onUpdate) onUpdate();
          }
          draw();
        } else if (glueLeft > 0) {
          glueLeft--;
          btn.disabled = true; btn.style.opacity = '0.35';
          const m = panelEl.querySelector('#dnMsg'); if (m) { m.style.color = '#fde047'; m.innerHTML = '🧴 Emergency Glue Stick held it still! Try another answer.' + (q.x ? ' Hint: ' + q.x : ''); }
        } else {
          panelEl.querySelectorAll('[data-da]').forEach(x => { x.disabled = true; x.style.opacity = '0.45'; });
          const m = panelEl.querySelector('#dnMsg');
          if (m) {
            m.innerHTML = `Missed! ${q.x ? '<span style="color:#e5e5e5">' + q.x + '</span> ' : ''}<button type="button" id="dnNextQ" style="margin-left:6px;padding:3px 8px;font:800 12px Barlow;border:1.5px solid #38bdf8;background:#38bdf8;color:#111;cursor:pointer">Next question →</button>`;
            const nq = panelEl.querySelector('#dnNextQ');
            if (nq) nq.onclick = () => {
              const fresh = pickQs(d.sci, 1, seenIds)[0];
              if (fresh.raw && fresh.raw.id) seenIds.add(fresh.raw.id);
              qs[qi % qs.length] = fresh;
              draw();
            };
          }
        }
      });
    }
    draw();
  }

  function openRoamer(rm, panelEl, onUpdate) {
    if (!rm || !rm.npc || !panelEl) return;
    panelEl.hidden = false;
    const id = rm.npc.id;
    const sci = id === 'kevin' ? 'p' : id === 'pipette' ? 'c' : 'b';
    const sciKey = sci === 'p' ? 'phys' : sci === 'c' ? 'chem' : 'bio';
    const quote = id === 'kevin'
      ? '“Still looking for a friendly Group 7 halogen to share an outer shell! Please don\'t introduce me to any more Noble Gases — total bores!”'
      : id === 'pipette'
        ? '“Rain turns me electric-blue CuSO₄·5H₂O; dry sun flakes me white anhydrous! Answer one Chemistry check and I\'ll tip you from my crystal satchel!”'
        : '“I am NOT lost! This map is simply off-specification! Answer one real-science question and I\'ll award full method marks!”';
    const spr = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.roamerSprite) ? window.BV_STUDIO.roamerSprite(id) : '';
    const seenIds = new Set();
    let q = pickQs(sci, 1)[0];
    if (q.raw && q.raw.id) seenIds.add(q.raw.id);
    let done = false, outMsg = '';
    function draw() {
      panelEl.innerHTML = `<div style="background:#0f172a;color:#fff;border-bottom:2px solid #38bdf8;padding:11px 14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <b style="color:#38bdf8;font-size:15.5px">👣 TRAVELLER SPOTTED: ${esc(rm.npc.name)}</b>
          <button type="button" id="rmClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #38bdf8;background:#111;color:#fff;cursor:pointer">✕ Close</button>
        </div>
        <div style="display:flex;gap:10px;align-items:center;margin-bottom:9px;background:#1e293b;border:1.5px solid #334155;padding:8px 10px">
          ${spr ? `<img src="${spr}" alt="${esc(rm.npc.name)}" style="width:52px;height:62px;object-fit:contain;image-rendering:pixelated;flex:none">` : ''}
          <div>
            <div style="font-size:11.5px;font-weight:800;color:#7dd3fc;text-transform:uppercase">${esc(rm.npc.role || 'Continent Roamer')}</div>
            <div style="font-size:13px;color:#f8fafc;margin-top:2px"><i>${quote}</i></div>
            <div style="font-size:12px;color:#94a3b8;margin-top:2px">${esc(rm.npc.desc)}</div>
          </div>
        </div>
        ${done
          ? `<div style="padding:9px;background:#14532d;border:2px solid #22c55e;font-size:13.5px"><b>✓ ENCOUNTER COMPLETE!</b> ${outMsg}</div>`
          : `${q.fig ? `<div style="margin-bottom:6px;background:#fff;color:#111;padding:6px;border-radius:4px">${q.fig}</div>` : ''}<div style="font-size:14px;font-weight:700;margin-bottom:7px">${q.q}</div>
             <div style="display:grid;gap:6px">${q.opts.map((o, i) => `<button type="button" data-ra="${i}" style="text-align:left;padding:7px 10px;font:700 13px Barlow;border:2px solid #475569;background:#1e293b;color:#fff;cursor:pointer">${o.text}</button>`).join('')}</div>
             <div id="rmFb" style="margin-top:6px;font-size:12.5px;font-weight:700;color:#fca5a5"></div>`}
      </div>`;
      const rmCl = panelEl.querySelector('#rmClose');
      if (rmCl) rmCl.onclick = () => { panelEl.hidden = true; };
      panelEl.querySelectorAll('[data-ra]').forEach(btn => btn.onclick = () => {
        if (done) return;
        if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
          const fb = panelEl.querySelector('#rmFb'); if (fb) fb.textContent = '🔒 View-only mode — reconnect to save progress.'; return;
        }
        const picked = q.opts[+btn.dataset.ra];
        recordSpecQ(q, !!(picked && picked.ok));
        if (picked && picked.ok) {
          done = true;
          markQuestDone('roam_' + id);
          if (typeof BL_SYS !== 'undefined') {
            const aw = BL_SYS.award({ coins: 35, sci: sciKey, rep: 20, onceKey: 'roam:' + id });
            if (aw.ok && BL_SYS.addMoves) BL_SYS.addMoves(1);
            outMsg = aw.ok ? `+${aw.coins}c, +1 Free Move &amp; +${aw.rep} ${sciKey.toUpperCase()} Rep${aw.rankedUp || ''}!` : 'Already helped this roamer today — find them again tomorrow!';
          }
          draw();
          if (onUpdate) onUpdate();
        } else {
          panelEl.querySelectorAll('[data-ra]').forEach(x => { x.disabled = true; x.style.opacity = '0.45'; });
          const fb = panelEl.querySelector('#rmFb');
          if (fb) {
            fb.innerHTML = `Not quite! ${q.x ? '<span style="color:#e5e5e5">' + q.x + '</span> ' : ''}<button type="button" id="rmNextQ" style="margin-left:6px;padding:3px 8px;font:800 12px Barlow;border:1.5px solid #38bdf8;background:#38bdf8;color:#111;cursor:pointer">Try fresh question →</button>`;
            const nq = panelEl.querySelector('#rmNextQ');
            if (nq) nq.onclick = () => {
              q = pickQs(sci, 1, seenIds)[0];
              if (q.raw && q.raw.id) seenIds.add(q.raw.id);
              draw();
            };
          }
        }
      });
    }
    draw();
  }

  function openNoticeboard(board, panelEl, onUpdate, opts = {}) {
    if (!board || !panelEl) return;
    panelEl.hidden = false;
    let tab = opts.defaultTab || 'bounties';
    let activeB = null, activeQ = null, activeSO = null, soQs = [], soStep = 0, msg = '';
    const seenIds = new Set();
    /* If the board was this week's live board when opened, keep it live: a tab left open over the weekly rollover
       must switch to the new week's board instead of re-paying last week's keys (which save() prunes). */
    const liveBoard = () => (typeof BL_EXP !== 'undefined' && BL_EXP.weeklyBounties) ? BL_EXP.weeklyBounties() : null;
    const wasLive = (() => { const lb = liveBoard(); return !!(lb && lb.week === board.week); })();
    const syncWeek = () => {
      if (!wasLive) return false;
      const lb = liveBoard();
      if (lb && lb.week !== board.week) {
        board = lb; activeB = null; activeQ = null; activeSO = null; soQs = []; soStep = 0;
        msg = '🗓️ A new week has begun — the noticeboard has fresh bounties and orders!';
        return true;
      }
      return false;
    };
    function draw() {
      syncWeek();
      const s = load();
      const quizBox = activeB && activeQ ? `<div style="border:2px solid #b45309;background:#fffbeb;padding:10px 12px;margin-bottom:8px">
        <div style="font-size:13px;font-weight:800;color:#92400e;margin-bottom:4px">📋 Bounty Check: ${activeB.title}</div>
        ${activeQ.fig ? `<div style="margin-bottom:6px">${activeQ.fig}</div>` : ''}
        <div style="font-size:14px;font-weight:700;margin-bottom:6px">${activeQ.q}</div>
        <div style="display:grid;gap:5px">${activeQ.opts.map((o, i) => `<button type="button" data-nbq="${i}" style="text-align:left;padding:6px 9px;font:700 13px Barlow;border:2px solid #111;background:#fff;cursor:pointer">${o.text}</button>`).join('')}</div>
        <div id="nbFb" style="margin-top:5px;font-size:12.5px;font-weight:700;color:#dc2626"></div>
      </div>` : '';
      const soQ = activeSO && soQs[soStep];
      const soQuizBox = activeSO && soQ ? `<div style="border:2px solid #4f46e5;background:#eef2ff;padding:10px 12px;margin-bottom:8px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
          <b style="font-size:13px;color:#312e81">📦 ${activeSO.title} · Stage ${soStep + 1} of 3</b>
          <span style="font:800 11px ui-monospace,monospace;background:#4f46e5;color:#fff;padding:1px 7px;border-radius:3px">${'●'.repeat(soStep)}${'○'.repeat(3 - soStep)}</span>
        </div>
        ${soQ.fig ? `<div style="margin-bottom:6px">${soQ.fig}</div>` : ''}
        <div style="font-size:14px;font-weight:700;margin-bottom:6px">${soQ.q}</div>
        <div style="display:grid;gap:5px">${soQ.opts.map((o, i) => `<button type="button" data-soq="${i}" style="text-align:left;padding:6px 9px;font:700 13px Barlow;border:2px solid #111;background:#fff;cursor:pointer">${o.text}</button>`).join('')}</div>
        <div id="soFb" style="margin-top:5px;font-size:12.5px;font-weight:700;color:#dc2626"></div>
      </div>` : '';
      const tabBtn = (id, lbl) => `<button type="button" data-nbtab="${id}" style="padding:4px 10px;font:800 12px Barlow;border:1.5px solid #111;background:${tab === id ? '#facc15' : '#fff'};color:#111;cursor:pointer">${lbl}</button>`;
      panelEl.innerHTML = `<div style="background:#fefce8;color:#111;border-bottom:2px solid #111;padding:11px 14px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
            <b>📋 Lab City Noticeboard (${board.week})</b>
            ${tabBtn('bounties', '📌 3 Weekly Bounties (40c)')}
            ${tabBtn('orders', '📦 4 Special Orders (135–160c!)')}
          </div>
          <button type="button" id="nbClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Close</button>
        </div>
        ${msg ? `<div style="padding:6px 9px;background:#dcfce7;border:1.5px solid #16a34a;font-size:12.5px;font-weight:700;color:#14532d;margin-bottom:8px">${msg}</div>` : ''}
        ${tab === 'bounties' ? `${quizBox}<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px">${board.items.map((b, i) => {
          const wkKey = 'nb:' + board.week + ':' + b.id;
          const done = !!(s.claimedToday && s.claimedToday[wkKey]);
          return `<div style="border:1.5px solid #111;background:${done ? '#dcfce7' : '#fff'};padding:8px 10px">
            <b>${b.title}</b>
            <div style="font-size:12.5px;color:#52525b;margin:3px 0 5px">${b.desc}</div>
            <div style="font-size:12px;font-weight:700;color:#b45309;margin-bottom:6px">${b.reward}</div>
            <button type="button" data-nbs="${i}" ${done ? 'disabled' : ''} style="padding:4px 8px;font:700 12px Barlow;border:1.5px solid #111;background:${done ? '#16a34a' : '#fde047'};color:${done ? '#fff' : '#111'};cursor:${done ? 'default' : 'pointer'}">${done ? 'Claimed This Week ✓' : 'Accept Bounty →'}</button>
          </div>`;
        }).join('')}</div>` : `${soQuizBox}<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:8px">${SPECIAL_ORDERS.map((so, i) => {
          const wkKey = 'so:' + board.week + ':' + so.id;
          const done = !!(s.claimedToday && s.claimedToday[wkKey]);
          return `<div style="border:2px solid #4f46e5;background:${done ? '#dcfce7' : '#fff'};padding:8px 10px">
            <div style="display:flex;justify-content:space-between;gap:4px"><b>${so.title}</b><span style="font:800 11px ui-monospace,monospace;background:#4f46e5;color:#fff;padding:1px 6px">+${so.coins}c</span></div>
            <div style="font-size:11.5px;color:#4f46e5;font-weight:700;margin-top:2px">🧭 ${so.stops}</div>
            <div style="font-size:12px;color:#52525b;margin:3px 0 6px">${so.desc}</div>
            <button type="button" data-sos="${i}" ${done ? 'disabled' : ''} style="padding:4px 8px;font:800 12px Barlow;border:1.5px solid #111;background:${done ? '#16a34a' : '#fde047'};color:${done ? '#fff' : '#111'};cursor:${done ? 'default' : 'pointer'}">${done ? 'Completed This Week ✓' : 'Start 3-Stage Order →'}</button>
          </div>`;
        }).join('')}</div>`}
      </div>`;
      const nbCl = panelEl.querySelector('#nbClose');
      if (nbCl) nbCl.onclick = () => { panelEl.hidden = true; };
      panelEl.querySelectorAll('[data-nbtab]').forEach(b => b.onclick = () => { tab = b.dataset.nbtab; activeB = null; activeQ = null; activeSO = null; draw(); });
      panelEl.querySelectorAll('[data-nbs]').forEach(btn => btn.onclick = () => {
        activeB = board.items[+btn.dataset.nbs];
        if (!activeB) return;
        const sc = activeB.sci === 'bio' ? 'b' : activeB.sci === 'chem' ? 'c' : 'p';
        activeQ = pickQs(sc, 1, seenIds)[0];
        if (activeQ.raw && activeQ.raw.id) seenIds.add(activeQ.raw.id);
        draw();
      });
      panelEl.querySelectorAll('[data-nbq]').forEach(btn => btn.onclick = () => {
        if (!activeB || !activeQ) return;
        if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
          const fb = panelEl.querySelector('#nbFb'); if (fb) fb.textContent = '🔒 View-only mode — reconnect to save progress.'; return;
        }
        const picked = activeQ.opts[+btn.dataset.nbq];
        recordSpecQ(activeQ, !!(picked && picked.ok));
        if (syncWeek()) { draw(); return; }
        if (picked && picked.ok) {
          const wkKey = 'nb:' + board.week + ':' + activeB.id;
          if (typeof BL_SYS !== 'undefined') {
            const aw = BL_SYS.award({ coins: 40, sci: activeB.sci, rep: 20, onceKey: wkKey, permanent: true });
            msg = aw.ok ? `✓ Bounty Complete (${activeB.title})! +${aw.coins}c & +${aw.rep} ${activeB.sci.toUpperCase()} Rep${aw.rankedUp || ''}!` : 'Already claimed this week!';
          }
          activeB = null; activeQ = null; draw();
          if (onUpdate) onUpdate();
        } else {
          panelEl.querySelectorAll('[data-nbq]').forEach(x => { x.disabled = true; x.style.opacity = '0.45'; });
          const fb = panelEl.querySelector('#nbFb');
          if (fb) {
            fb.innerHTML = `Not quite! ${activeQ.x ? '<span style="color:#111">' + activeQ.x + '</span> ' : ''}<button type="button" id="nbFresh" style="margin-left:6px;padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#fde047;color:#111;cursor:pointer">Try fresh question →</button>`;
            const nf = panelEl.querySelector('#nbFresh');
            if (nf) nf.onclick = () => {
              const sc = activeB.sci === 'bio' ? 'b' : activeB.sci === 'chem' ? 'c' : 'p';
              activeQ = pickQs(sc, 1, seenIds)[0];
              if (activeQ.raw && activeQ.raw.id) seenIds.add(activeQ.raw.id);
              draw();
            };
          }
        }
      });
      panelEl.querySelectorAll('[data-sos]').forEach(btn => btn.onclick = () => {
        activeSO = SPECIAL_ORDERS[+btn.dataset.sos];
        if (!activeSO) return;
        soStep = 0;
        soQs = pickQs(activeSO.sci, 3, seenIds);
        soQs.forEach(q => { if (q.raw && q.raw.id) seenIds.add(q.raw.id); });
        draw();
      });
      panelEl.querySelectorAll('[data-soq]').forEach(btn => btn.onclick = () => {
        if (!activeSO || !soQs[soStep]) return;
        if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
          const fb = panelEl.querySelector('#soFb'); if (fb) fb.textContent = '🔒 View-only mode — reconnect to save progress.'; return;
        }
        const curQ = soQs[soStep], picked = curQ.opts[+btn.dataset.soq];
        recordSpecQ(curQ, !!(picked && picked.ok));
        if (syncWeek()) { draw(); return; }
        if (picked && picked.ok) {
          soStep++;
          if (soStep >= 3) {
            const wkKey = 'so:' + board.week + ':' + activeSO.id;
            const gKey = activeSO.sci === 'b' ? 'bio' : activeSO.sci === 'c' ? 'chem' : 'phys';
            if (typeof BL_SYS !== 'undefined') {
              const aw = BL_SYS.award({ coins: activeSO.coins, sci: gKey, rep: 40, onceKey: wkKey, permanent: true });
              msg = aw.ok ? `🏆 Special Order Complete (${activeSO.title})! +${aw.coins}c & +${aw.rep} ${gKey.toUpperCase()} Rep${aw.rankedUp || ''}!` : 'Special Order already completed this week!';
            }
            activeSO = null; soQs = []; soStep = 0;
            if (onUpdate) onUpdate();
          }
          draw();
        } else {
          panelEl.querySelectorAll('[data-soq]').forEach(x => { x.disabled = true; x.style.opacity = '0.45'; });
          const fb = panelEl.querySelector('#soFb');
          if (fb) {
            fb.innerHTML = `Not quite! ${curQ.x ? '<span style="color:#111">' + curQ.x + '</span> ' : ''}<button type="button" id="soFresh" style="margin-left:6px;padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#fde047;color:#111;cursor:pointer">Try fresh question →</button>`;
            const sf = panelEl.querySelector('#soFresh');
            if (sf) sf.onclick = () => {
              const nq = pickQs(activeSO.sci, 1, seenIds)[0];
              if (nq.raw && nq.raw.id) seenIds.add(nq.raw.id);
              soQs[soStep] = nq;
              draw();
            };
          }
        }
      });
    }
    draw();
  }

  /* ==================== LAB CITY 4 PLOT-DRIVEN GATES (POKÉMON SAFFRON-CITY STYLE — ZERO QUESTION-ONLY GATES!) ==================== */
  const CITY_GATES = {
    west: {
      id: 'west', dir: 'West Gate', c: 22, r: 18, art: '/img/breadventure/px-labcity-gate-west.webp?v=20261215b', name: 'Lab City West Gate · Invasive-Weed Quarantine', repGuild: 'bio', rewardCoins: 40, rewardRep: 20,
      guard: 'Compost Gatekeeper Bramble',
      badge: '🌿 WEST GATE: PRESSED SPECIMEN PERMIT REQUIRED',
      line: '"Hold it! Nobody passes between Deep Fungal Woods and Lab City without Granny Mycelia\'s Pressed Specimen Permit. Go prove you know real biology roots from feral Sporomaw weeds first!"',
      cleared: 'Bramble examines Granny Mycelia\'s glowing spore-ink Specimen Permit, grins wide, and swings Lab City\'s West Gate open permanently!',
      steps: s => {
        const proved = (s.questsDone || []).includes('uw1') || (s.bossesDefeated || []).includes('mito');
        const hasPerm = (s.keyItems || []).includes('botany_permit');
        return [
          { done: proved || hasPerm, label: 'Prove your root-knowledge: clear Dormant Seed Vault (15,19) OR calm The Misplaced Mitochondrion (15,15)', c: 15, r: 19 },
          { done: hasPerm, label: 'Speak to Granny Mycelia at The Compost Guildhall (17,17) to sign the Pressed Specimen Permit', c: 17, r: 17 }
        ];
      },
      isReady: s => (s.keyItems || []).includes('botany_permit'),
      presentLabel: '🌿 Present Pressed Specimen Permit & Open West Gate'
    },
    south: {
      id: 'south', dir: 'South Gate', c: 33, r: 20, art: '/img/breadventure/px-labcity-gate-south.webp?v=20261215b', name: 'Lab City South Gate · pH 6 vs. pH 7 Quarantine', repGuild: 'chem', rewardCoins: 40, rewardRep: 20,
      guard: 'Periodic Inspectors Litmus & Phenol',
      badge: '🧪 SOUTH GATE: CALIBRATED pH 7 KIT REQUIRED',
      line: '"Do NOT step on that damp cobblestone! My colleague insists it\'s neutral pH 7, while my strips say acidic pH 6! Bring us an exact pH 7 reference sample from Distilla\'s Café AND a calibrated Indicator Vial from Periodic League Hall!"',
      cleared: 'Litmus & Phenol drip the calibrated indicator beside Distilla\'s pH 7.00 reference espresso — exact emerald green! Both sheepishly peel back the quarantine tape and throw the South Gate wide open!',
      steps: s => {
        const ki = s.keyItems || [];
        return [
          { done: ki.includes('distilla_espresso'), label: 'Collect Distilla\'s Neutralised Espresso (pH 7.00 standard) at Distilla\'s Café (42,28)', c: 42, r: 28 },
          { done: ki.includes('indicator_vial'), label: 'Collect a Standard Universal Indicator Vial at Periodic League Hall (41,24)', c: 41, r: 24 }
        ];
      },
      isReady: s => (s.keyItems || []).includes('distilla_espresso') && (s.keyItems || []).includes('indicator_vial'),
      presentLabel: '🧪 Present Calibrated pH 7 Kit & Open South Gate'
    },
    east: {
      id: 'east', dir: 'East Gate', c: 34, r: 17, art: '/img/breadventure/px-labcity-gate-east.webp?v=20261215b', name: 'Lab City East Gate · The 3 cm Clipboard Jam', repGuild: 'phys', rewardCoins: 45, rewardRep: 20,
      guard: 'Newtonian Gate-Guard Pip-Junior',
      badge: '📏 EAST GATE: 97 CM FOLDING CLIPBOARD RIG REQUIRED',
      line: '"First-Lab drones shaved 3 cm off the Standard Metre, so this doorway is 3 cm narrower than my regulation 1.00 m clipboard! I can\'t bend it without Professor Cake\'s report, a Folding Brass Hinge from the Foundry, AND a 3 cm Waiver from the Assay Office!"',
      cleared: 'Pip-Junior bolts the 97 cm Folding Brass Hinge onto his clipboard, staples the Assay Office Waiver, folds it with a proud CLICK, and marches clear — throwing Lab City\'s East Gate open into Clockwork Clockfields!',
      steps: s => {
        const ki = s.keyItems || [];
        return [
          { done: (s.questsDone || []).includes('cake_partner'), label: 'Confront Professor Cake in Lab City Square (28,17) about the First-Lab incident', c: 28, r: 17 },
          { done: ki.includes('brass_hinge'), label: 'Forge a 97 cm Folding Brass Hinge at Lab City Brass Foundry (31,19)', c: 31, r: 19 },
          { done: ki.includes('metre_waiver'), label: 'Collect the 3 cm Metre Tolerance Waiver at Guild Assay Office (30,14)', c: 30, r: 14 }
        ];
      },
      isReady: s => (s.questsDone || []).includes('cake_partner') && (s.keyItems || []).includes('brass_hinge') && (s.keyItems || []).includes('metre_waiver'),
      presentLabel: '📐 Fit 97 cm Folding Clipboard Rig & Open East Gate'
    },
    north: {
      id: 'north', dir: 'North Gate', c: 27, r: 12, art: '/img/breadventure/px-labcity-gate-north.webp?v=20261215b', name: 'Lab City North Gate · Form 42-B in Black Ink', repGuild: 'rote', rewardCoins: 50, rewardRep: 25,
      guard: 'Over-Polite Clerk (Crammer\'s Guild)',
      badge: '📋 NORTH GATE: NOTARISED FORM 42-B OR VANCE\'S PASS',
      line: '"Terribly sorry to trouble you, candidate! Northern passage toward Equilibrium Valley & The Syllabus requires EITHER Prefect Vance\'s Stamped Pass from Clockfields OR a full Form 42-B filled in Carbon-Black Ink and notarised at Till & Bell\'s Mall!"',
      cleared: 'The Over-Polite Clerk bows three times, stamps your paperwork in triplicate with a resounding THWACK, and unlatches Lab City\'s North Gate toward Equilibrium Valley & The Syllabus!',
      steps: s => {
        const ki = s.keyItems || [];
        const hasVance = (s.questsDone || []).includes('vance_ally');
        return [
          { route: 'A', done: hasVance, label: 'Option 1: Exit East Gate & rescue Prefect Vance in Clockwork Clockfields (35,15) for Vance\'s Stamped Pass', c: 35, r: 15 },
          { route: 'B', done: ki.includes('blank_42b'), label: 'Option 2 (1/3): Recover Blank Form 42-B from Mayor\'s Town Hall (26,14)', c: 26, r: 14 },
          { route: 'B', done: ki.includes('carbon_ink'), label: 'Option 2 (2/3): Collect Regulation Carbon-Black Ink at Grand Apothecary (24,17)', c: 24, r: 17 },
          { route: 'B', done: ki.includes('mall_stamp'), label: 'Option 2 (3/3): Get Form 42-B notarised at Captains Till & Bell\'s Mall (29,17)', c: 29, r: 17 }
        ];
      },
      isReady: s => {
        const ki = s.keyItems || [];
        return (s.questsDone || []).includes('vance_ally') || (ki.includes('blank_42b') && ki.includes('carbon_ink') && ki.includes('mall_stamp'));
      },
      presentLabel: '📋 Present Paperwork / Vance\'s Pass & Open North Gate'
    }
  };

  function openCityGate(gateId, panelEl, onUpdate, focusHex) {
    const g = CITY_GATES[gateId]; if (!g) return;
    const s0 = load();
    const isOpen = !!(s0.cityGates && s0.cityGates[gateId]);
    if (isOpen && typeof ADV !== 'undefined' && ADV.storyPopup) {
      ADV.storyPopup({
        kicker: `Lab City Perimeter · ${g.dir} (Open ✓)`,
        title: g.name,
        theme: 'clue',
        panel: g.art || '',
        badge: '✓ CHECKPOINT CLEARED · PERMANENT FREE PASSAGE',
        body: `<p><b>${esc(g.guard)}:</b> <i>${esc(g.cleared)}</i></p><p>You have permanently unlocked this gate — stride straight through whenever you like.</p>`,
        btn: 'Back to the map →'
      });
      return;
    }
    const canAct = () => typeof window === 'undefined' || typeof window.BL_EXP_CAN_ACT !== 'function' || !!window.BL_EXP_CAN_ACT();
    const steps = g.steps(s0);
    const ready = g.isReady(s0);
    if (!panelEl) return;
    panelEl.hidden = false;
    panelEl.innerHTML = `<div style="background:#fffbeb;color:#111;border-bottom:2.5px solid #111;padding:12px 14px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
        <b style="font-size:15.5px">🚧 ${esc(g.name)}</b>
        <button type="button" id="cgClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Close</button>
      </div>
      <div style="display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap;margin-bottom:9px">
        ${g.art ? `<img src="${g.art}" alt="${esc(g.name)}" style="width:min(280px,100%);aspect-ratio:16/9;object-fit:cover;border:2px solid #111;image-rendering:pixelated;flex:none">` : ''}
        <div style="flex:1;min-width:220px">
          <div style="display:inline-block;padding:2px 8px;background:#fef08a;border:1.5px solid #111;font:800 11.5px Barlow;margin-bottom:7px">${esc(g.badge)}</div>
          <div style="font-size:13.5px;color:#3f3f46"><b>${esc(g.guard)}:</b> <i>${esc(g.line)}</i></div>
        </div>
      </div>
      <div style="display:grid;gap:6px;margin-bottom:10px">${steps.map((st, idx) => `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:6px 9px;border:1.5px solid ${st.done ? '#16a34a' : '#d97706'};background:${st.done ? '#dcfce7' : '#fff'}">
          <span style="font-size:13px;font-weight:700;color:${st.done ? '#14532d' : '#111'}">${st.done ? '✅' : '○'} ${esc(st.label)}</span>
          ${!st.done && focusHex ? `<button type="button" data-cgmap="${idx}" style="padding:3px 8px;font:800 11.5px Barlow;border:1.5px solid #111;background:#bae6fd;color:#0c4a6e;cursor:pointer;white-space:nowrap">📍 Show on Map</button>` : ''}
        </div>`).join('')}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        ${ready
          ? `<button type="button" id="cgUnlockBtn" style="padding:7px 13px;font:800 13.5px Barlow;border:2px solid #111;background:#22c55e;color:#fff;cursor:pointer">${esc(g.presentLabel)} →</button>`
          : `<span style="font-size:12.5px;font-weight:700;color:#92400e">🧭 Explore the continent &amp; gather the required Key Items — no single-question shortcuts!</span>`}
        <button type="button" id="cgAllQuests" style="padding:5px 10px;font:700 12px Barlow;border:1.5px solid #111;background:#fef9c3;color:#111;cursor:pointer">🧭 Open Full Quest Satchel</button>
      </div>
      <div id="cgFb" style="margin-top:6px;font-size:12.5px;font-weight:700;color:#dc2626"></div>
    </div>`;
    const cl = panelEl.querySelector('#cgClose'); if (cl) cl.onclick = () => { panelEl.hidden = true; };
    const aq = panelEl.querySelector('#cgAllQuests'); if (aq) aq.onclick = () => openQuests(panelEl, onUpdate, focusHex);
    panelEl.querySelectorAll('[data-cgmap]').forEach(btn => btn.onclick = () => {
      const st = steps[+btn.dataset.cgmap];
      if (st && focusHex) focusHex(st.c, st.r);
    });
    const ul = panelEl.querySelector('#cgUnlockBtn');
    if (ul) ul.onclick = () => {
      if (!canAct()) { const fb = panelEl.querySelector('#cgFb'); if (fb) fb.textContent = '🔒 View-only mode — reconnect to save progress.'; return; }
      const curS = load();
      curS.cityGates = curS.cityGates || {};
      curS.cityGates[gateId] = true;
      save(curS);
      let awTxt = '';
      if (typeof BL_SYS !== 'undefined') {
        const aw = BL_SYS.award({ coins: g.rewardCoins || 40, sci: g.repGuild, rep: g.rewardRep || 20, onceKey: 'citygate:' + gateId, permanent: true });
        if (aw.ok) awTxt = ` (+${aw.coins}c & +${aw.rep} ${g.repGuild.toUpperCase()} Rep${aw.rankedUp || ''}!)`;
      }
      panelEl.hidden = true;
      if (onUpdate) onUpdate();
      if (typeof ADV !== 'undefined' && ADV.storyPopup) {
        ADV.storyPopup({
          kicker: `Lab City ${g.dir} · Permanently Unlocked!`,
          title: g.name,
          theme: 'empathy',
          panel: g.art || '',
          badge: `🔓 GATE OPENED!${awTxt}`,
          body: `<p><b>${esc(g.guard)}:</b> <i>${esc(g.cleared)}</i></p><p>More townsfolk pour back onto Lab City's cobbled streets as commerce resumes!</p>`,
          btn: 'Stride through →'
        });
      }
    };
  }

  /* ==================== INTERACTIVE LAB CITY BUILDINGS & FOUR-CORNER EXPLORATION LANDMARKS ==================== */
  const CITY_BUILDINGS = {
    city_townhall: {
      c: 26, r: 14, name: 'Mayor\'s Boarded-Up Town Hall', keyItem: 'blank_42b',
      speaker: 'Deputy Clerk Pipsqueak',
      intro: 'Stacks of dusty Circular 42-Z notices flutter behind a slightly-too-short 0.97 m oak door. Inside, a flustered deputy clerk is sorting forgotten North Gate paperwork.',
      grantMsg: 'You rescue a crisp pad of <b>Blank Form 42-B (Triplicate)</b> from beneath a pile of doorway-height audits! Now take it to the <b>Grand Apothecary (24,17)</b> for Carbon-Black Ink and <b>Till &amp; Bell\'s Mall (29,17)</b> for a Notary Stamp.',
      rumour: { txt: 'Grand Apothecary (24,17) — Carbon-Black Ink for Form 42-B', c: 24, r: 17 }
    },
    city_assay: {
      c: 30, r: 14, name: 'Guild Assay & Standards Office', keyItem: 'metre_waiver',
      speaker: 'Chief Calibrator Vernier',
      intro: 'Brass balance scales and a suspiciously 97 cm "Standard Metre Bar" sit under velvet glass. The Chief Calibrator sighs at the First-Lab drones\' century-old thermal-expansion mishap.',
      grantMsg: 'Vernier stamps an official <b>3 cm Standard-Metre Tolerance Waiver</b>! Pair it with a <b>97 cm Folding Brass Hinge</b> from the <b>Brass Foundry (31,19)</b> and Professor Cake\'s briefing to clear the East Gate.',
      rumour: { txt: 'Brass Foundry (31,19) — Forge the 97 cm Folding Brass Hinge', c: 31, r: 19 }
    },
    city_foundry: {
      c: 31, r: 19, name: 'Brass Foundry & Calibration Forge', keyItem: 'brass_hinge',
      speaker: 'Master Smith Rivet',
      intro: 'Amber sparks dance over glowing brass ingots. Master Smith Rivet has been hammering hinges to adapt every oversized clipboard in Lab City to the 3 cm-narrow doorways.',
      grantMsg: 'Rivet quenches a gleaming <b>97 cm Folding Brass Hinge</b> with a hiss of steam and hands it over! Bring it to <b>Lab City East Gate (34,17)</b> with the Assay Waiver &amp; Cake\'s briefing.',
      rumour: { txt: 'Lab City East Gate (34,17) — Pip-Junior\'s 3 cm Clipboard Jam', c: 34, r: 17 }
    },
    city_apothecary: {
      c: 24, r: 17, name: 'Grand Apothecary & Tonic Dispensary', keyItem: 'carbon_ink',
      speaker: 'Apothecary Mallow',
      intro: 'Shelves of glowing green vials, dried rosemary, and charcoal pigments perfume West Main Street. Mallow is grinding pure carbon soot for Crammer-approved black ink.',
      grantMsg: 'Mallow corks a gleaming bottle of <b>Regulation Carbon-Black Ink</b> for your satchel! Combine it with <b>Blank Form 42-B (26,14)</b> and <b>Till &amp; Bell\'s Notary Stamp (29,17)</b> to open the North Gate.',
      rumour: { txt: 'Captains Till & Bell\'s Mall (29,17) — Notarise Form 42-B', c: 29, r: 17 }
    },
    city_inn: {
      c: 33, r: 15, name: '"The Tilted Meniscus" Inn', dailyPerk: 'inn',
      speaker: 'Innkeeper Pipette',
      intro: 'Lanterns swing warmly above crooked tables (all read from eye-level at the bottom of the meniscus!). Travellers swap tales of the continent\'s four farthest corners.',
      rumour: { txt: 'Skipper Mendel\'s Pea-Pod Sloop (4,29) — Far SW Atoll', c: 4, r: 29 }
    },
    city_bathhouse: {
      c: 25, r: 19, name: 'Bunsen Steamworks & Bathhouse', dailyPerk: 'bath',
      speaker: 'Boiler-Keeper Kelvin',
      intro: 'Warm geothermal steam puffs gently through copper vents piped all the way from Magmaw\'s caverns beneath Cakeland Island. The pressure gauges finally stopped rattling!',
      rumour: { txt: 'Bunsen pipes connect straight down to The Buried First Lab (28,19)', c: 28, r: 19 }
    },
    city_telegraph: {
      c: 32, r: 14, name: 'Clockwork Post & Telegraph Office', dailyPerk: 'telegraph',
      speaker: 'Operator Ticker',
      intro: 'Brass pneumatic tubes clatter 4 minutes early thanks to the 3 cm pendulum error! Live dispatches track roaming scholars and outer-corner expeditions across all 15 biomes.',
      rumour: { txt: 'Bernie\'s Lodestone Quarry (52,15) — Far NE Magnetic Badlands', c: 52, r: 15 }
    },
    city_library: {
      c: 24, r: 15, name: 'Lab City Public Library & Map Room', dailyPerk: 'library',
      speaker: 'Archivist Index',
      intro: 'Floor-to-ceiling mahogany shelves hold salvaged First-Lab charts and empty display slots waiting for all 14 Junior-Tech Sticky Notes.',
      rumour: { txt: 'Overgrown Conservatory Arch (4,14) — Far NW Old Mini Greenhouse', c: 4, r: 14 }
    },
    city_theatre: {
      c: 27, r: 15, name: 'The Old Lecture Theatre', dailyPerk: 'theatre',
      speaker: 'Curator Pendulum',
      intro: 'Beneath the golden dome where Archimedes Cake once taught Biology, Chemistry, and Physics from a single Unified Textbook, students are already sweeping the benches clean for reopening.',
      rumour: { txt: 'Whispering Amphitheatre (52,31) — Far SE Echo Canyons', c: 52, r: 31 }
    }
  };

  const FOUR_CORNERS = [
    { id: 'vinearch', dir: 'NW Corner', name: 'Overgrown Conservatory Arch (Old Mini Greenhouse)', c: 4, r: 14 },
    { id: 'mendel',   dir: 'SW Corner', name: 'Skipper Mendel\'s Pea-Pod Sloop (Osmosis Fjord)', c: 4, r: 29 },
    { id: 'quarry',   dir: 'NE Corner', name: 'Bernie\'s Lodestone Quarry (Magnetic Badlands)', c: 52, r: 15 },
    { id: 'hark',     dir: 'SE Corner', name: 'Hark\'s Whispering Amphitheatre (Echo Canyons)', c: 52, r: 31 }
  ];

  function openLandmark(f, panelEl, onUpdate, focusHex, canInteract) {
    if (!f) return;
    if (f.id === 'noticeboard' && typeof BL_EXP !== 'undefined' && BL_EXP.weeklyBounties && panelEl) {
      openNoticeboard(BL_EXP.weeklyBounties(), panelEl, onUpdate);
      return;
    }
    const arr = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve) ? window.BV_STUDIO.resolve('world', f.key) : [];
    const src = arr && arr[0] ? arr[0].src : '';
    const cb = CITY_BUILDINGS[f.id];
    const isCorner = f.id === 'vinearch' || f.id === 'quarry';
    const canAct = () => typeof window === 'undefined' || typeof window.BL_EXP_CAN_ACT !== 'function' || !!window.BL_EXP_CAN_ACT();

    if (cb) {
      let badge = canInteract ? '🏮 LAB CITY BUILDING · REOPENING UNDERWAY' : '👣 WALK ADJACENT (DISTANCE ≤ 1) TO ENTER';
      let extraHtml = '';
      if (canInteract && canAct() && typeof BL_SYS !== 'undefined') {
        if (BL_SYS.markCityVisited) {
          const vRes = BL_SYS.markCityVisited(f.id);
          if (vRes.ok && !vRes.already) extraHtml += `<p style="padding:6px 9px;background:#fef9c3;border:1.5px solid #ca8a04;color:#713f12"><b>🏮 Circular 42-Z Reopening (${vRes.count}/9 buildings):</b> Warm golden lanterns flicker back to life inside ${esc(cb.name)}!</p>`;
        }
        if (cb.keyItem && BL_SYS.grantKeyItem) {
          const gRes = BL_SYS.grantKeyItem(cb.keyItem);
          const ki = BL_SYS.KEY_ITEMS && BL_SYS.KEY_ITEMS[cb.keyItem];
          badge = `${ki ? ki.ic : '🔑'} KEY ITEM: ${ki ? ki.name.toUpperCase() : cb.keyItem}`;
          extraHtml += `<p style="padding:7px 9px;background:#dcfce7;border:2px solid #16a34a;color:#14532d"><b>${gRes.already ? '✓ Already in Satchel:' : '🔑 KEY ITEM COLLECTED!'}</b> ${cb.grantMsg}</p>`;
        } else if (cb.dailyPerk === 'inn') {
          const aw = BL_SYS.award({ coins: 10, onceKey: 'city_inn_tea' });
          if (aw.ok) {
            if (typeof ADV !== 'undefined' && ADV.S && ADV.stats && typeof ADV.S.health === 'number') {
              const cap = ADV.stats().hp || 30, before = ADV.S.health;
              ADV.S.health = Math.min(cap, ADV.S.health + 2);
              const gained = ADV.S.health - before;
              try { if (ADV.save) ADV.save(); } catch (e) {}
              try { if (gained > 0 && typeof BL !== 'undefined' && BL.uid && BL.saveMine) Promise.resolve(BL.saveMine({ health: ADV.S.health }, { healthDelta: gained, healthCap: cap })).then(() => { if (window.BL_SYNC_SAVED) window.BL_SYNC_SAVED(); }).catch(e => { try { if (window.BL_SAVE_FAILED) window.BL_SAVE_FAILED('Saving to Breadventure Land', e); } catch (x) {} }); } catch (e) {}
            }
            badge = '☕ DAILY MENISCUS TEA: +2 HP & +10 COINS!';
            extraHtml += `<p style="padding:6px 9px;background:#dcfce7;border:1.5px solid #16a34a;color:#14532d"><b>☕ Warm Hospitality:</b> Pipette pours a level meniscus tea (+2 HP &amp; +10c) and shares an explorer's rumour!</p>`;
          } else {
            badge = '☕ ALREADY HAD MENISCUS TEA TODAY';
          }
        } else if (cb.dailyPerk === 'bath') {
          const aw = BL_SYS.award({ coins: 15, onceKey: 'city_bath_steam' });
          badge = aw.ok ? '♨️ GEOTHERMAL STEAM SOAK: +15 COINS!' : '♨️ ALREADY SOAKED TODAY';
          if (aw.ok) extraHtml += `<p style="padding:6px 9px;background:#e0f2fe;border:1.5px solid #0284c7;color:#0c4a6e"><b>♨️ Steam-Room Clarity:</b> +15c found tucked beside the brass pressure gauge!</p>`;
        } else if (cb.dailyPerk === 'telegraph') {
          const kevin = (typeof BL_EXP !== 'undefined' && BL_EXP.roamingPos) ? BL_EXP.roamingPos('kevin') : null;
          const exam = (typeof BL_EXP !== 'undefined' && BL_EXP.roamingPos) ? BL_EXP.roamingPos('examiner') : null;
          badge = '📡 LIVE PNEUMATIC TELEGRAPH DISPATCH';
          extraHtml += `<p style="padding:6px 9px;background:#f0f9ff;border:1.5px solid #0284c7;color:#0c4a6e"><b>📡 Today's Roamer Sightings:</b>${kevin ? ` <b>Kevin the Last Electron</b> at (${kevin.c},${kevin.r})` : ''}${exam ? ` · <b>The Lost Examiner</b> at (${exam.c},${exam.r})` : ''}!</p>`;
        } else if (cb.dailyPerk === 'library') {
          const stNow = load();
          const nCnt = (stNow.notesFound || []).length;
          badge = `📚 FIRST-LAB ARCHIVES · ${nCnt}/14 STICKY NOTES CATALOGUED`;
          const missIdx = NOTE_BIOMES.findIndex((_, i) => !(stNow.notesFound || []).includes(i + 1));
          extraHtml += `<p style="padding:6px 9px;background:#ede9fe;border:1.5px solid #7c3aed;color:#4c1d95"><b>📚 Archivist's Lead:</b> ${missIdx >= 0 ? `Sticky Note #${missIdx + 1} was last sighted in <b>${biomeLabel(NOTE_BIOMES[missIdx])}</b> — explore there to catalogue it!` : 'All 14 First-Lab Sticky Notes catalogued!'}</p>`;
        } else if (cb.dailyPerk === 'theatre') {
          const stNow = load();
          const lowGuild = ['bio', 'chem', 'phys'].sort((a, b) => ((stNow.rep && stNow.rep[a]) || 0) - ((stNow.rep && stNow.rep[b]) || 0))[0];
          const aw = BL_SYS.award({ coins: 25, sci: lowGuild, rep: 15, onceKey: 'city_theatre_speech', permanent: true });
          badge = aw.ok ? `🎭 UNIFIED SCIENCE GRANT: +25c & +15 ${lowGuild.toUpperCase()} REP!` : '🎭 ARCHIMEDES CAKE\'S LECTURE HALL';
          if (aw.ok) extraHtml += `<p style="padding:6px 9px;background:#dcfce7;border:1.5px solid #16a34a;color:#14532d"><b>🎭 Unified Natural Philosophy Bonus:</b> +25c &amp; +15 ${lowGuild.toUpperCase()} Rep awarded!</p>`;
        }
        if (onUpdate) onUpdate();
      } else if (!canInteract) {
        const ki = cb.keyItem && typeof BL_SYS !== 'undefined' && BL_SYS.KEY_ITEMS ? BL_SYS.KEY_ITEMS[cb.keyItem] : null;
        extraHtml = `<p style="padding:6px 9px;background:#fef3c7;border:1.5px solid #d97706;color:#92400e"><b>👣 Step adjacent (${f.c},${f.r})</b> to go inside${ki ? ` and collect <b>${ki.ic} ${esc(ki.name)}</b>` : ' for its daily perk &amp; reopening credit'}!</p>`;
      }
      if (typeof ADV !== 'undefined' && ADV.storyPopup) {
        const bPanel = cb.art || (f.id === 'city_telegraph' ? '/img/breadventure/px-barnaby-perch.webp?v=20261215b' : (f.id === 'city_apothecary' || f.id === 'city_foundry') ? '/img/breadventure/px-labcity-mall.webp?v=20261215b' : '/img/breadventure/px-labcity-square.webp?v=20261215b');
        ADV.storyPopup({
          kicker: `Lab City District · (${f.c},${f.r})`,
          title: cb.name,
          theme: 'clue',
          panel: bPanel,
          speaker: cb.speaker,
          portrait: src || '',
          badge,
          body: `${extraHtml}<p>${cb.intro}</p>${cb.rumour ? `<p style="font-size:12.5px;color:#52525b"><b>🧭 Local Lead:</b> ${esc(cb.rumour.txt)}</p>` : ''}`,
          btn: cb.rumour && focusHex ? `📍 Show Lead on Map →` : 'Back to Lab City →',
          onAction: cb.rumour && focusHex ? () => focusHex(cb.rumour.c, cb.rumour.r) : undefined,
          secondaryBtn: cb.rumour && focusHex ? 'Close' : ''
        });
      }
      return;
    }

    let cornerHtml = '';
    let cornerBadge = `📍 (${f.c},${f.r})`;
    if (isCorner) {
      if (canInteract && canAct() && typeof BL_SYS !== 'undefined' && BL_SYS.markCornerVisited) {
        const cRes = BL_SYS.markCornerVisited(f.id);
        cornerBadge = `🧭 FOUR-CORNER SURVEY (${cRes.count}/4 CORNERS LOGGED!)`;
        cornerHtml = `<p style="padding:6px 9px;background:#dcfce7;border:1.5px solid #16a34a;color:#14532d"><b>🧭 Field Survey Milestone Logged!</b> ${f.id === 'vinearch' ? 'North-West' : 'North-East'} corner recorded in your Quest Satchel (${cRes.count}/4)!</p>`;
        if (onUpdate) onUpdate();
      } else {
        cornerBadge = '🧭 FOUR-CORNER SURVEY POINT · STEP ADJACENT TO LOG';
        cornerHtml = `<p style="padding:6px 9px;background:#fef3c7;border:1.5px solid #d97706;color:#92400e"><b>👣 Walk adjacent (${f.c},${f.r})</b> to log this outer corner for the Four-Corner Field Survey (+150c &amp; +40 Bio/Chem/Phys Rep)!</p>`;
      }
    }
    if (typeof ADV !== 'undefined' && ADV.storyPopup) {
      ADV.storyPopup({
        kicker: `Continent Landmark · (${f.c},${f.r})`,
        title: f.name,
        theme: 'clue',
        pics: src ? [{ src, w: 92, alt: f.name }] : [],
        badge: cornerBadge,
        body: `${cornerHtml}<p>${esc(f.desc)}</p>`,
        btn: 'Back to the continent →'
      });
    }
  }

  /* ==================== 🧭 QUESTS, KEY ITEMS SATCHEL & EXPLORATION TRACKER ==================== */
  function openQuests(panelEl, onUpdate, focusHex) {
    if (!panelEl) return;
    panelEl.hidden = false;
    let msg = '';
    function draw() {
      const s = load();
      const ki = s.keyItems || [];
      const cv = s.cityVisited || [];
      const corners = s.cornersVisited || [];
      const cityReopenDone = (s.questsDone || []).includes('city_reopen');
      const cornersDone = (s.questsDone || []).includes('four_corners');
      const keyDefs = (typeof BL_SYS !== 'undefined' && BL_SYS.KEY_ITEMS) ? BL_SYS.KEY_ITEMS : {};
      const gateIds = ['west', 'south', 'east', 'north'];
      const unvisitedCity = Object.entries(CITY_BUILDINGS).filter(([id]) => !cv.includes(id));

      panelEl.innerHTML = `<div style="background:#fefce8;color:#111;border-bottom:2.5px solid #111;padding:12px 14px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
          <b style="font-size:16px">🧭 Continent Quests &amp; Key Items Satchel</b>
          <div style="display:flex;gap:5px;flex-wrap:wrap">
            <button type="button" id="qsChainsBtn" style="padding:3px 8px;font:700 12px Barlow;border:1.5px solid #111;background:#ede9fe;color:#4c1d95;cursor:pointer">⛓️ 3-Zone Chains</button>
            <button type="button" id="qsGogBtn" style="padding:3px 8px;font:700 12px Barlow;border:1.5px solid #111;background:#dbeafe;color:#1e3a8a;cursor:pointer">🥽 Goggles Walkout</button>
            <button type="button" id="qsClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Close</button>
          </div>
        </div>
        ${msg ? `<div style="padding:7px 10px;background:#dcfce7;border:2px solid #16a34a;color:#14532d;font-size:13px;font-weight:700;margin-bottom:9px">${msg}</div>` : ''}

        <div style="margin-bottom:10px;padding:8px 10px;background:#fff;border:1.5px solid #111">
          <div style="font-size:12px;font-weight:800;text-transform:uppercase;color:#713f12;margin-bottom:5px">🔑 Key Items Carried (${ki.length})</div>
          ${ki.length
            ? `<div style="display:flex;gap:6px;flex-wrap:wrap">${ki.map(id => {
                const d = keyDefs[id] || { ic: '🔑', name: id };
                return `<span style="padding:3px 8px;background:#fef08a;border:1.5px solid #111;font-size:12px;font-weight:700">${d.ic} ${esc(d.name)}</span>`;
              }).join('')}</div>`
            : `<div style="font-size:12.5px;color:#52525b">No Key Items yet — talk to gate guards &amp; explore Lab City buildings, Compost Guildhall, Distilla's Café &amp; Periodic League Hall!</div>`}
        </div>

        <div style="font-size:12px;font-weight:800;text-transform:uppercase;color:#1e293b;margin-bottom:5px">🚧 Lab City's 4 Gatehouse Checkpoints</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;margin-bottom:11px">
          ${gateIds.map(gid => {
            const g = CITY_GATES[gid], isOpen = !!(s.cityGates && s.cityGates[gid]), ready = g.isReady(s), stps = g.steps(s);
            const doneCnt = stps.filter(x => x.done).length;
            return `<div style="border:2px solid ${isOpen ? '#16a34a' : ready ? '#0284c7' : '#111'};background:${isOpen ? '#dcfce7' : ready ? '#e0f2fe' : '#fff'};padding:8px 10px">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px">
                <b style="font-size:13.5px">${esc(g.dir)}</b>
                <span style="font-size:11px;font-weight:800;padding:1px 6px;border:1px solid #111;background:${isOpen ? '#16a34a' : ready ? '#0284c7' : '#fde047'};color:${isOpen || ready ? '#fff' : '#111'}">${isOpen ? 'OPEN ✓' : ready ? 'READY 🔓' : `${doneCnt}/${stps.length}`}</span>
              </div>
              <div style="font-size:12px;color:#52525b;margin-bottom:6px">${esc(g.name.split('·')[1] || g.name)}</div>
              <div style="display:flex;gap:5px;flex-wrap:wrap">
                <button type="button" data-qgate="${gid}" style="padding:3px 8px;font:700 11.5px Barlow;border:1.5px solid #111;background:${ready && !isOpen ? '#22c55e' : '#fef9c3'};color:${ready && !isOpen ? '#fff' : '#111'};cursor:pointer">${isOpen ? 'View ✓' : ready ? '🔓 Open Gate!' : 'Checklist →'}</button>
                ${focusHex ? `<button type="button" data-qfocus="${g.c},${g.r}" style="padding:3px 7px;font:700 11.5px Barlow;border:1.5px solid #111;background:#fff;color:#111;cursor:pointer">📍 Map</button>` : ''}
              </div>
            </div>`;
          }).join('')}
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:9px">
          <div style="border:2px solid #111;background:#fff;padding:9px 11px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
              <b style="font-size:14px">🏮 The Great Circular 42-Z Reopening</b>
              <span style="font-size:12px;font-weight:800;color:#b45309">${cv.length}/9 Buildings</span>
            </div>
            <div style="font-size:12.5px;color:#52525b;margin-bottom:6px">Visit at least 8 of Lab City's 9 grid buildings so golden lanterns relight the streets! Reward: <b>+80c &amp; +25 Rep (All 4 Guilds)</b>.</div>
            ${unvisitedCity.length ? `<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:7px">${unvisitedCity.slice(0, 5).map(([id, b]) => `<button type="button" data-qfocus="${b.c},${b.r}" style="padding:2px 6px;font:700 11px Barlow;border:1px solid #94a3b8;background:#f8fafc;color:#1e293b;cursor:pointer">📍 ${esc(b.name.replace(/^"|"$/g, '').split(' ')[0])} (${b.c},${b.r})</button>`).join('')}</div>` : ''}
            ${cityReopenDone
              ? `<div style="font-size:12.5px;font-weight:800;color:#16a34a">✓ Claimed! Lab City's avenues are bustling again!</div>`
              : cv.length >= 8
                ? `<button type="button" id="qsClaimCity" style="padding:5px 10px;font:800 12.5px Barlow;border:2px solid #111;background:#22c55e;color:#fff;cursor:pointer">🎉 Claim +80c &amp; +25 All-Guild Rep!</button>`
                : `<div style="font-size:12px;font-weight:700;color:#92400e">Walk up to ${8 - cv.length} more Lab City building${8 - cv.length === 1 ? '' : 's'} to claim!</div>`}
          </div>

          <div style="border:2px solid #111;background:#fff;padding:9px 11px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
              <b style="font-size:14px">🧭 The Four-Corner Field Survey</b>
              <span style="font-size:12px;font-weight:800;color:#0369a1">${corners.length}/4 Corners</span>
            </div>
            <div style="font-size:12.5px;color:#52525b;margin-bottom:6px">Reach all 4 outer edges of the 60×38 continent! Reward: <b>+150c &amp; +40 Bio/Chem/Phys Rep</b>.</div>
            <div style="display:grid;gap:4px;margin-bottom:7px">${FOUR_CORNERS.map(fc => {
              const ok = corners.includes(fc.id);
              return `<div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;padding:3px 6px;background:${ok ? '#dcfce7' : '#f8fafc'};border:1px solid ${ok ? '#16a34a' : '#cbd5e1'}">
                <span>${ok ? '✅' : '○'} <b>${fc.dir}:</b> ${esc(fc.name)}</span>
                ${!ok && focusHex ? `<button type="button" data-qfocus="${fc.c},${fc.r}" style="padding:1px 6px;font:700 11px Barlow;border:1px solid #111;background:#bae6fd;color:#0c4a6e;cursor:pointer">📍 Map</button>` : ''}
              </div>`;
            }).join('')}</div>
            ${cornersDone
              ? `<div style="font-size:12.5px;font-weight:800;color:#16a34a">✓ Claimed! Grand Continent Surveyor!</div>`
              : corners.length >= 4
                ? `<button type="button" id="qsClaimCorners" style="padding:5px 10px;font:800 12.5px Barlow;border:2px solid #111;background:#22c55e;color:#fff;cursor:pointer">🎉 Claim +150c &amp; +40 Bio/Chem/Phys Rep!</button>`
                : `<div style="font-size:12px;font-weight:700;color:#0369a1">Explore ${4 - corners.length} more outer corner${4 - corners.length === 1 ? '' : 's'}!</div>`}
          </div>
        </div>
        <div style="margin-top:10px;padding-top:8px;border-top:2px dashed #ca8a04;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:8px">
          <div style="border:2px solid #0d9488;background:#f0fdfa;padding:8px 10px">
            <b style="font-size:13px;color:#0f766e">🌦️ Dynamic Weather &amp; Weekend Quests</b>
            <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px">${WEATHER_QUESTS.map(w => `<button type="button" data-qwx="${w.id}" style="padding:4px 8px;font:800 11.5px Barlow;border:1.5px solid #111;background:#fff;color:#111;cursor:pointer">${w.badge.split(' ')[0]} ${w.title}</button>`).join('')}</div>
          </div>
          <div style="border:2px solid #ea580c;background:#fff7ed;padding:8px 10px">
            <b style="font-size:13px;color:#9a3412">🐎 Mounted Expeditions</b>
            <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px">
              ${STEED_HUNTS.map(h => `<button type="button" data-qhunt="${h.id}" style="padding:4px 8px;font:800 11.5px Barlow;border:1.5px solid #111;background:#fef08a;color:#111;cursor:pointer">${h.title}</button>`).join('')}
            </div>
          </div>
        </div>
      </div>`;

      const cl = panelEl.querySelector('#qsClose'); if (cl) cl.onclick = () => { panelEl.hidden = true; };
      const ch = panelEl.querySelector('#qsChainsBtn'); if (ch) ch.onclick = () => openChains(panelEl, onUpdate);
      const gg = panelEl.querySelector('#qsGogBtn'); if (gg) gg.onclick = () => openGogglesWalkout(panelEl, onUpdate);
      panelEl.querySelectorAll('[data-qwx]').forEach(btn => btn.onclick = () => openWeatherQuest(btn.dataset.qwx, panelEl, onUpdate));
      panelEl.querySelectorAll('[data-qhunt]').forEach(btn => btn.onclick = () => openSteedHunt(btn.dataset.qhunt, panelEl, onUpdate));
      panelEl.querySelectorAll('[data-qgate]').forEach(btn => btn.onclick = () => openCityGate(btn.dataset.qgate, panelEl, onUpdate, focusHex));
      panelEl.querySelectorAll('[data-qfocus]').forEach(btn => btn.onclick = () => {
        const [fc, fr] = btn.dataset.qfocus.split(',').map(Number);
        if (focusHex) focusHex(fc, fr);
      });
      const claimCity = panelEl.querySelector('#qsClaimCity');
      if (claimCity) claimCity.onclick = () => {
        if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) { msg = '🔒 View-only mode — reconnect to claim rewards!'; draw(); return; }
        const curS = load();
        if (!curS.questsDone.includes('city_reopen')) curS.questsDone.push('city_reopen');
        save(curS);
        if (typeof BL_SYS !== 'undefined') {
          const aw = BL_SYS.award({ coins: 80, sci: 'bio', rep: 25, onceKey: 'city_reopen', permanent: true });
          if (aw.ok) ['chem', 'phys', 'rote'].forEach(g => BL_SYS.award({ coins: 0, sci: g, rep: 25 }));
        }
        msg = '🏮 Lab City Reopened! +80 coins & +25 Rep across ALL 4 Guilds!';
        draw(); if (onUpdate) onUpdate();
      };
      const claimCorners = panelEl.querySelector('#qsClaimCorners');
      if (claimCorners) claimCorners.onclick = () => {
        if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) { msg = '🔒 View-only mode — reconnect to claim rewards!'; draw(); return; }
        const curS = load();
        if (!curS.questsDone.includes('four_corners')) curS.questsDone.push('four_corners');
        save(curS);
        if (typeof BL_SYS !== 'undefined') {
          const aw = BL_SYS.award({ coins: 150, sci: 'bio', rep: 40, onceKey: 'four_corners', permanent: true });
          if (aw.ok) ['chem', 'phys'].forEach(g => BL_SYS.award({ coins: 0, sci: g, rep: 40 }));
        }
        msg = '🧭 Four-Corner Field Survey Complete! +150 coins & +40 Bio/Chem/Phys Rep!';
        draw(); if (onUpdate) onUpdate();
      };
    }
    draw();
  }

  /* ==================== PREFECT VANCE MID-MAINLAND AMBUSH & REDEMPTION ARC ==================== */
  function openVanceAmbush(panelEl, onUpdate) {
    const s0 = load();
    const vancePort = comicSrc('npc', 'lord_rote') || comicSrc('adv', 'gate');
    if ((s0.questsDone || []).includes('vance_ally')) {
      if (typeof ADV !== 'undefined' && ADV.storyPopup) {
        ADV.storyPopup({
          kicker: 'Reluctant Ally · Clockfields Crossroads',
          title: 'Prefect Vance',
          theme: 'dusk',
          panel: '/img/breadventure/px-clockfields-vance.webp?v=20261215b',
          speaker: 'Prefect Vance · Jammed Red-Ink Stylus',
          portrait: vancePort,
          badge: '🤝 ALLY STATUS · VANCE\'S STAMPED PASS IN YOUR PACK',
          body: `<p>Vance is still shaking faint sparks out of their jammed Red-Ink Stylus — and quietly studying your first-principles diagram notes.</p>
            <p><i>“Don't tell Lord Rote I said this… but rote mark schemes couldn't touch that hybrid Misconception. When you finally unlock the Buried First Lab hatch under Lab City Fountain, I'll keep the Inspectorate off your back.”</i></p>`,
          choices: [
            { label: '💬 “Why is Lord Rote so terrified of opening the First Lab?”', reply: '<b>Prefect Vance:</b> <i>“His ancestor Inspector Rote lost an apprentice in an exothermic blowout just before Year 0. Rote genuinely believes strict control is the only thing keeping everyone safe.”</i>' },
            { label: '💬 “Ready to help re-link the Pre-Spec Trio?”', reply: '<b>Prefect Vance:</b> <i>“If it stops the continent shaking — and gets the Clockfields clocks off being 4 minutes early — count me in.”</i>' }
          ],
          btn: 'Back to the map →'
        });
      }
      return;
    }
    const startAmbushFight = () => {
      if (!panelEl) return;
      panelEl.hidden = false;
      const seenIds = new Set();
      const qs = [pickQs('b', 1)[0], pickQs('p', 1)[0]];
      qs.forEach(x => { if (x.raw && x.raw.id) seenIds.add(x.raw.id); });
      let idx = 0;
      function draw() {
        const q = qs[idx];
        const stageLbl = idx === 0 ? 'Part 1/2 · Biology First Principles (Osmotic half)' : 'Part 2/2 · Physics First Principles (Thermal half)';
        panelEl.innerHTML = `<div style="background:#1c1917;color:#fff;border-bottom:3px solid #facc15;padding:12px 14px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px">
            <b style="color:#facc15;font-size:16px">⚡ OFF-SYLLABUS AMBUSH: The Thermal-Osmotic Chimera</b>
            <button type="button" id="vnClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #facc15;background:#111;color:#fff;cursor:pointer">✕ Retreat</button>
          </div>
          <div style="font-size:12.5px;color:#fde68a;margin-bottom:8px">✒️ Vance's Red-Ink Stylus is jammed (<code>ERROR: HYBRID OFF-SYLLABUS</code>) · <b>${stageLbl}</b></div>
          ${q.fig ? `<div style="margin-bottom:6px;background:#fff;color:#111;padding:6px;border-radius:4px">${q.fig}</div>` : ''}
          <div style="font-size:14.5px;font-weight:700;margin-bottom:7px">${q.q}</div>
          <div style="display:grid;gap:6px">${q.opts.map((o, i) => `<button type="button" data-va="${i}" style="text-align:left;padding:7px 10px;font:700 13px Barlow;border:2px solid #666;background:#292524;color:#fff;cursor:pointer">${o.text}</button>`).join('')}</div>
          <div id="vnMsg" style="margin-top:6px;font-size:13px;font-weight:700;color:#fca5a5"></div>
        </div>`;
        const cl = panelEl.querySelector('#vnClose'); if (cl) cl.onclick = () => { panelEl.hidden = true; };
        panelEl.querySelectorAll('[data-va]').forEach(btn => btn.onclick = () => {
          if (idx >= qs.length) return;
          if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
            const m = panelEl.querySelector('#vnMsg'); if (m) m.textContent = '🔒 View-only mode — reconnect to save progress.'; return;
          }
          const picked = q.opts[+btn.dataset.va];
          recordSpecQ(q, !!(picked && picked.ok));
          if (picked && picked.ok) {
            idx++;
            if (idx >= qs.length) {
              const curS = load();
              if (!curS.questsDone.includes('vance_ally')) curS.questsDone.push('vance_ally');
              curS.cityGates = curS.cityGates || {}; curS.cityGates.north = true;
              save(curS);
              let rewardTxt = '+65c & +30 Crammer\'s Rep';
              if (typeof BL_SYS !== 'undefined') {
                const aw = BL_SYS.award({ coins: 65, sci: 'rote', rep: 30, onceKey: 'vance_ally', permanent: true });
                if (aw.ok) rewardTxt = `+${aw.coins}c & +${aw.rep} Crammer's Rep${aw.rankedUp || ''}`;
              }
              panelEl.hidden = true;
              if (onUpdate) onUpdate();
              if (typeof ADV !== 'undefined' && ADV.storyPopup) {
                ADV.storyPopup({
                  kicker: 'Ambush Resolved · Prefect Vance Turns Ally!',
                  title: 'The Red-Ink Stylus Jams',
                  theme: 'empathy',
                  panel: '/img/breadventure/px-clockfields-vance.webp?v=20261215b',
                  speaker: 'Prefect Vance · Reluctant Ally',
                  portrait: vancePort,
                  badge: `🤝 REWARD: ${rewardTxt} + VANCE'S STAMPED PASS (NORTH GATE OPEN!)`,
                  body: `<p>Your first-principles reasoning calmly unravels the hybrid Chimera, which settles peacefully into warm mist and turgid moss without a single red mark.</p>
                    <p><b>Prefect Vance</b> stares at their smoking, jammed Red-Ink Stylus in stunned silence — then signs a crisp counter-pass and presses it into your palm.</p>
                    <p><i>“…Alright. Memorised mark schemes couldn't fix that. Take my pass for Lab City's North Gate. If Professor Cake really knows how to mend the Pre-Spec loop, I won't stand in your way.”</i></p>`,
                  btn: 'Accept Vance\'s alliance →'
                });
              }
            } else draw();
          } else {
            panelEl.querySelectorAll('[data-va]').forEach(x => { x.disabled = true; x.style.opacity = '0.45'; });
            const m = panelEl.querySelector('#vnMsg');
            if (m) {
              m.innerHTML = `The Chimera surges! ${q.x ? '<span style="color:#e5e5e5">' + q.x + '</span> ' : ''}<button type="button" id="vnFresh" style="margin-left:6px;padding:3px 8px;font:800 12px Barlow;border:1.5px solid #facc15;background:#facc15;color:#111;cursor:pointer">Try fresh question →</button>`;
              const nf = panelEl.querySelector('#vnFresh');
              if (nf) nf.onclick = () => {
                const fresh = pickQs(idx === 0 ? 'b' : 'p', 1, seenIds)[0];
                if (fresh.raw && fresh.raw.id) seenIds.add(fresh.raw.id);
                qs[idx] = fresh; draw();
              };
            }
          }
        });
      }
      draw();
    };
    if (typeof ADV !== 'undefined' && ADV.storyPopup) {
      ADV.storyPopup({
        kicker: 'Mid-Mainland Story Event · Clockfields Crossroads',
        title: 'Prefect Vance Is Ambushed!',
        theme: 'dusk',
        panel: '/img/breadventure/px-clockfields-vance.webp?v=20261215b',
        speaker: 'Prefect Vance · Crammer\'s Guild Operative',
        portrait: vancePort,
        badge: '⚠️ HYBRID OFF-SYLLABUS MISCONCEPTION · RED-INK STYLUS JAMMED!',
        body: `<p>Halfway between Equilibrium Valley and Clockwork Clockfields, you find <b>Prefect Vance</b> cornered by a crackling <b>Thermal-Osmotic Chimera</b> — a confused hybrid Misconception combining Biology osmosis and Physics heat transfer!</p>
          <p>Vance furiously taps their glowing <b>Red-Ink Stylus</b> — <i>“ZERO MARKS! ZERO MARKS!”</i> — but the Stylus sparks and <b>jams solid</b> because the hybrid isn't on the memorised mark scheme!</p>`,
        btn: '🔬 Save Vance with First-Principles Science →',
        onAction: startAmbushFight,
        secondaryBtn: 'Step back'
      });
    } else startAmbushFight();
  }

  /* ==================== PROFESSOR CAKE'S LAB CITY CONFRONTATION ==================== */
  function openCakeConfrontation(onUpdate) {
    const s0 = load(), done = (s0.questsDone || []).includes('cake_partner');
    const cakePort = comicSrc('adv', 'prof');
    if (typeof ADV === 'undefined' || !ADV.storyPopup) return;
    const finishPartner = () => {
      if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) return;
      const curS = load();
      if (!curS.questsDone.includes('cake_partner')) {
        curS.questsDone.push('cake_partner'); save(curS);
        if (typeof BL_SYS !== 'undefined') BL_SYS.award({ coins: 40, sci: 'chem', rep: 20, onceKey: 'cake_partner', permanent: true });
      }
      if (onUpdate) onUpdate();
    };
    ADV.storyPopup(done ? {
      kicker: 'Chapter 3 · Lab City Square (Equal Partners ✓)',
      title: 'Professor Cake',
      theme: 'clue',
      panel: '/img/breadventure/px-labcity-square.webp?v=20261215b',
      speaker: 'Professor Cake · Your Equal Partner',
      portrait: cakePort,
      badge: '🤝 EQUAL PARTNERS · WORKING TOGETHER ON THE PRE-SPEC LOOP',
      body: `<p>Professor Cake has finally polished both goggles and spread Archimedes Cake's Year 0 notes across a Lab City café table.</p>
        <p><i>“No more secrets, partner. Clear Lab City's four bureaucratic gates, earn the Guilds' trust, and let's find out what M.A.R.V.-42 has been guarding beneath the central fountain!”</i></p>`,
      btn: 'Back to Lab City →'
    } : {
      kicker: 'Chapter 3 · Lab City Square',
      title: 'Confronting Professor Cake',
      theme: 'clue',
      panel: '/img/breadventure/px-labcity-square.webp?v=20261215b',
      speaker: 'Professor Cake · Exhausted Caretaker',
      portrait: cakePort,
      badge: '🥽 YOU HOLD UP HIS SULPHUR-STAINED LEFT GOGGLE FROM THE VENT PIPE',
      body: `<p>Right beside Lab City's sunlit fountain, you hold up the cracked, sulphur-stained left goggle you found wedged in the Underworld Seal. Professor Cake freezes mid-sentence — and all his cheerful professor bluster crumbles at once.</p>
        <p><i>“…You found it. I didn't want to put a thousand years of First-Lab hubris on my students' shoulders. Every solstice my family carried Revision Sponges alone — and when the Seal started failing, I tried to fix it secretly and cracked it worse.”</i></p>`,
      choices: [
        { label: '🤝 “You don\'t have to carry the Pact alone anymore — we\'re equal partners.”', reply: '<b>Professor Cake</b> blinks hard, slips the goggle back onto his forehead, and smiles properly for the first time since Chapter 1. <i>“Equal partners. Then let\'s heal Lab City\'s four gates and the Pre-Spec Trio together!”</i> (+40c & +20 Rep!)', onPick: finishPartner },
        { label: '🔎 “Tell me the truth about Magmaw, Crumbmaw and Sporomaw.”', reply: '<b>Professor Cake:</b> <i>“Three primordial beings in one homeostatic loop — heat, calorimetry, and nutrient cycling. Rote\'s Lockdown broke the circuit. Real understanding across all three sciences is the only weld that holds.”</i> (+40c & +20 Rep!)', onPick: finishPartner }
      ],
      btn: 'Partner up (+40c) →',
      onAction: finishPartner
    });
  }

  /* ==================== QUEST [SQ-N16]: THE GOGGLES UNION WALKOUT ==================== */
  function openGogglesWalkout(panelEl, onUpdate) {
    const s = load();
    const done = (s.questsDone || []).includes('goggles_walkout');
    const mobPort = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve && (window.BV_STUDIO.resolve('boss', 'new_gogglesmob')[0] || {}).src) || '';
    const startNegotiation = () => {
      if (!panelEl) return;
      panelEl.hidden = false;
      const seenIds = new Set();
      const qs = [pickQs('c', 1)[0], pickQs('p', 1)[0]];
      qs.forEach(x => { if (x.raw && x.raw.id) seenIds.add(x.raw.id); });
      let step = 0, solved = false, winMsg = '';
      function draw() {
        const q = qs[step];
        panelEl.innerHTML = `<div style="background:#fffbeb;color:#111;border-bottom:2px solid #b45309;padding:12px 14px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px">
            <b style="color:#92400e;font-size:15.5px">🥽 The Goggles Union Walkout (${step + 1}/2)</b>
            <button type="button" id="gwClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Retreat</button>
          </div>
          <div style="font-size:13px;color:#57534e;margin-bottom:8px">${step === 0 ? '<b>Demand 1 (Chemistry):</b> Prove you understand real lab materials &amp; chemical safety — no splashing acid!' : '<b>Demand 2 (Physics):</b> Prove you respect elastic strap limits (Hooke\'s Law, F = k × e) instead of stretching goggles over foreheads!'}</div>
          ${solved
            ? `<div style="padding:9px;background:#dcfce7;border:2px solid #16a34a;font-size:13.5px"><b>✓ STRIKE RESOLVED!</b> ${winMsg}</div>`
            : `${q.fig ? `<div style="margin-bottom:6px">${q.fig}</div>` : ''}<div style="font-size:14px;font-weight:700;margin-bottom:7px">${q.q}</div>
               <div style="display:grid;gap:6px">${q.opts.map((o, i) => `<button type="button" data-gwa="${i}" style="text-align:left;padding:7px 10px;font:700 13px Barlow;border:2px solid #111;background:#fff;cursor:pointer">${o.text}</button>`).join('')}</div>
               <div id="gwFb" style="margin-top:6px;font-size:12.5px;font-weight:700;color:#dc2626"></div>`}
        </div>`;
        const cl = panelEl.querySelector('#gwClose');
        if (cl) cl.onclick = () => { panelEl.hidden = true; };
        panelEl.querySelectorAll('[data-gwa]').forEach(btn => btn.onclick = () => {
          if (solved) return;
          if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
            const fb = panelEl.querySelector('#gwFb'); if (fb) fb.textContent = '🔒 View-only mode — reconnect to save progress.'; return;
          }
          const picked = q.opts[+btn.dataset.gwa];
          recordSpecQ(q, !!(picked && picked.ok));
          if (picked && picked.ok) {
            if (step === 0) { step = 1; draw(); return; }
            solved = true;
            const curS = load();
            curS.questsDone = curS.questsDone || [];
            if (!curS.questsDone.includes('goggles_walkout')) { curS.questsDone.push('goggles_walkout'); save(curS); }
            let extra = '';
            if (typeof BL_SYS !== 'undefined') {
              const aw = BL_SYS.award({ coins: 55, sci: 'chem', rep: 25, onceKey: 'goggles_walkout', permanent: true });
              const dr = BL_SYS.grantWearable ? BL_SYS.grantWearable('flamegoggles') : null;
              extra = (aw.ok ? `+${aw.coins}c & +${aw.rep} CHEM Rep${aw.rankedUp || ''}!` : 'Union agreement renewed!') + (dr && dr.ok && !dr.already ? ` · 🎁 Wardrobe Reward: <b>${dr.name}</b>!` : '');
            }
            winMsg = `The Goggles Union folds up its tiny cardboard picket signs and snaps neatly back onto every student's eyes! ${extra}`;
            draw();
            if (typeof ADV !== 'undefined' && ADV.storyPopup) {
              ADV.storyPopup({
                kicker: 'Lab City Square · Strike Resolved',
                title: 'The Goggles Union Returns to Work!',
                theme: 'empathy',
                panel: '/img/breadventure/px-labcity-square.webp?v=20261215b',
                speaker: 'Shop Steward Bifocal · Local 404',
                portrait: mobPort,
                badge: '🥽 +55c · +25 CHEM REP · FLAME-TEST GOGGLES UNLOCKED!',
                body: `<p>Forty pairs of safety goggles erupt into tiny elastic applause, hopping neatly back into the Lab City bench trays — <i>strictly</i> at eye height.</p>
                  <p><i>“Fair negotiations! You understand both chemical splash hazards AND the limit of proportionality on our straps. Take these ceremonial <b>Flame-Test Goggles</b> — wear them over your EYES!”</i></p>`,
                btn: 'Promise to wear them properly →'
              });
            }
            if (onUpdate) onUpdate();
          } else {
            panelEl.querySelectorAll('[data-gwa]').forEach(x => { x.disabled = true; x.style.opacity = '0.45'; });
            const fb = panelEl.querySelector('#gwFb');
            if (fb) {
              fb.innerHTML = `The picket line chants louder! ${q.x ? '<span style="color:#111">' + q.x + '</span> ' : ''}<button type="button" id="gwRetry" style="margin-left:6px;padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#fde047;color:#111;cursor:pointer">Try fresh question →</button>`;
              const rt = panelEl.querySelector('#gwRetry');
              if (rt) rt.onclick = () => {
                const fresh = pickQs(step === 0 ? 'c' : 'p', 1, seenIds)[0];
                if (fresh.raw && fresh.raw.id) seenIds.add(fresh.raw.id);
                qs[step] = fresh;
                draw();
              };
            }
          }
        });
      }
      draw();
    };
    if (typeof ADV !== 'undefined' && ADV.storyPopup) {
      ADV.storyPopup(done ? {
        kicker: 'Lab City · Strike Resolved',
        title: 'The Goggles Union (Back on Duty ✓)',
        theme: 'empathy',
        panel: '/img/breadventure/px-labcity-square.webp?v=20261215b',
        speaker: 'Shop Steward Bifocal',
        portrait: mobPort,
        badge: '✓ AGREEMENT SIGNED · ZERO FOREHEAD STRETCHING',
        body: `<p>Every pair of safety goggles in Lab City now sits gleaming in its tray with freshly calibrated elastic straps.</p>
          <p><i>“Solidarity, scientist! Keep those lenses clear and those straps below their elastic limit!”</i></p>`,
        btn: 'Back to Lab City →'
      } : {
        kicker: 'Lab City Square · Urgent Dispute',
        title: 'The Goggles Union Walkout',
        theme: 'clue',
        panel: '/img/breadventure/px-labcity-square.webp?v=20261215b',
        speaker: 'Shop Steward Bifocal · Local 404',
        portrait: mobPort,
        badge: '🪧 40 PAIRS OF SAFETY GOGGLES ARE ON STRIKE!',
        body: `<p>Every pair of safety goggles in Lab City has marched out of the labs on their own elastic straps, waving miniature picket signs reading <b>“EYES NOT FOREHEADS!”</b> and <b>“STOP EXCEEDING OUR ELASTIC LIMIT!”</b></p>
          <p><i>“For a thousand years students have perched us on top of their heads like plastic tiaras, fogged us up with heavy breathing, and stretched our straps into permanent plastic deformation! Answer 1 Chemistry &amp; 1 Physics question to prove you'll treat us right!”</i></p>`,
        btn: '🥽 Negotiate with the Union (2 Qs) →',
        onAction: startNegotiation,
        secondaryBtn: 'Maybe later'
      });
    } else startNegotiation();
  }

  /* ==================== WHISPERING AMPHITHEATRE: HARK THE UNHEARD ==================== */
  function openHarkChallenge(panelEl, onUpdate) {
    const harkPort = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve && (window.BV_STUDIO.resolve('npc', 'hark_toad')[0] || {}).src) || '';
    const startAcoustic = () => {
      if (!panelEl) return;
      panelEl.hidden = false;
      const seenIds = new Set();
      let q = pickQs('p', 1)[0];
      if (q.raw && q.raw.id) seenIds.add(q.raw.id);
      let solved = false, msg = '';
      function draw() {
        panelEl.innerHTML = `<div style="background:#1c1917;color:#fff;border-bottom:2px solid #f59e0b;padding:12px 14px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px">
            <b style="color:#fde047;font-size:15.5px">🐸 Whispering Amphitheatre · Hark's Acoustic Challenge</b>
            <button type="button" id="hkClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #f59e0b;background:#111;color:#fff;cursor:pointer">✕ Close</button>
          </div>
          <div style="font-size:13px;color:#d6d3d1;margin-bottom:8px">Tune the canyon's sandstone resonance by answering Hark's Physics challenge (+35c &amp; +15 Phys Rep daily)!</div>
          ${solved
            ? `<div style="padding:9px;background:#14532d;border:2px solid #22c55e;font-size:13.5px"><b>✓ PERFECT RESONANCE!</b> ${msg}</div>`
            : `${q.fig ? `<div style="margin-bottom:6px;background:#fff;color:#111;padding:6px;border-radius:4px">${q.fig}</div>` : ''}<div style="font-size:14px;font-weight:700;margin-bottom:7px">${q.q}</div>
               <div style="display:grid;gap:6px">${q.opts.map((o, i) => `<button type="button" data-hka="${i}" style="text-align:left;padding:7px 10px;font:700 13px Barlow;border:2px solid #57534e;background:#292524;color:#fff;cursor:pointer">${o.text}</button>`).join('')}</div>
               <div id="hkFb" style="margin-top:6px;font-size:12.5px;font-weight:700;color:#fca5a5"></div>`}
        </div>`;
        const cl = panelEl.querySelector('#hkClose');
        if (cl) cl.onclick = () => { panelEl.hidden = true; };
        panelEl.querySelectorAll('[data-hka]').forEach(btn => btn.onclick = () => {
          if (solved) return;
          if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
            const fb = panelEl.querySelector('#hkFb'); if (fb) fb.textContent = '🔒 View-only mode — reconnect to save progress.'; return;
          }
          const picked = q.opts[+btn.dataset.hka];
          recordSpecQ(q, !!(picked && picked.ok));
          if (picked && picked.ok) {
            solved = true;
            markQuestDone('hark_echo');
            if (typeof BL_SYS !== 'undefined') {
              const aw = BL_SYS.award({ coins: 35, sci: 'phys', rep: 15, onceKey: 'hark_echo' });
              msg = aw.ok ? `+${aw.coins}c & +${aw.rep} PHYS Rep${aw.rankedUp || ''}!` : 'Already harmonised with Hark today — return tomorrow!';
            }
            draw();
            if (onUpdate) onUpdate();
          } else {
            panelEl.querySelectorAll('[data-hka]').forEach(x => { x.disabled = true; x.style.opacity = '0.45'; });
            const fb = panelEl.querySelector('#hkFb');
            if (fb) {
              fb.innerHTML = `The echo bounced flat! ${q.x ? '<span style="color:#e5e5e5">' + q.x + '</span> ' : ''}<button type="button" id="hkRetry" style="margin-left:6px;padding:3px 8px;font:800 12px Barlow;border:1.5px solid #f59e0b;background:#f59e0b;color:#111;cursor:pointer">Try fresh question →</button>`;
              const rt = panelEl.querySelector('#hkRetry');
              if (rt) rt.onclick = () => {
                q = pickQs('p', 1, seenIds)[0];
                if (q.raw && q.raw.id) seenIds.add(q.raw.id);
                draw();
              };
            }
          }
        });
      }
      draw();
    };
    if (typeof ADV !== 'undefined' && ADV.storyPopup) {
      const isStill = typeof BL_EXP !== 'undefined' && BL_EXP.dailyWeather && BL_EXP.dailyWeather().id === 'still';
      ADV.storyPopup({
        kicker: 'The Echo Canyons · Acoustic Sanctuary',
        title: 'Hark the Unheard',
        theme: 'clue',
        panel: '/img/breadventure/px-comic-13-panel.webp?v=20261215b',
        speaker: 'Hark the Unheard · Sandstone Acoustic Toad',
        portrait: harkPort,
        badge: isStill ? '🌫️ STILL-AIR WHISPER RELAY ACTIVE (+65c & +1 MOVE)!' : '🔊 DAILY ACOUSTIC CHALLENGE · +35c & +15 PHYS REP',
        body: `<p>Cupping two enormous terracotta ears toward the canyon walls, <b>Hark</b> listens to waves bouncing off the cliffs. Every whisper arrives back twice — once clear, once slightly pedantic.</p>
          <p><i>“Hush! Can you hear that? 340 metres per second through dry canyon air — and right underneath our feet, a deep low-frequency hum from the First-Lab rockfall!”</i></p>`,
        choices: [
          { label: '🔊 “What causes the echoes in this amphitheatre?”', reply: '<b>Hark:</b> <i>“Longitudinal sound waves reflecting off hard sandstone cliffs! Measure the delay t and multiply by wave speed — remember to halve 2d for the return trip!”</i>' },
          { label: '🪨 “Wait — can you hear the Underworld from here?”', reply: '<b>Hark:</b> <i>“Clear as a tuning fork! There\'s a Great Rockfall down in Cakeland\'s deep tunnels just beneath this very gorge.”</i>' }
        ],
        btn: isStill ? '🌫️ Play Still-Air Whisper Relay (+65c & +1 Move) →' : '🐸 Take Acoustic Challenge (+35c) →',
        onAction: isStill ? () => openWeatherQuest('wx_still_echo', panelEl, onUpdate) : startAcoustic,
        secondaryBtn: isStill ? '🐸 Standard Acoustic Check (+35c)' : 'Listen quietly',
        onSecondary: isStill ? startAcoustic : undefined
      });
    } else startAcoustic();
  }

  /* ==================== STICKY NOTE + 2-PANEL PIXEL / FLASHBACK COMIC POPUP ==================== */
  const PX_NOTE_COMICS = {
    1:  '/img/breadventure/px-comic-01-panel.webp?v=20261215',
    2:  '/img/breadventure/px-comic-02-panel.webp?v=20261215',
    3:  '/img/breadventure/px-comic-03-panel.webp?v=20261215',
    4:  '/img/breadventure/px-comic-04-panel.webp?v=20261215',
    5:  '/img/breadventure/px-comic-05-panel.webp?v=20261215',
    6:  '/img/breadventure/px-comic-06-panel.webp?v=20261215',
    7:  '/img/breadventure/px-comic-07-panel.webp?v=20261215',
    8:  '/img/breadventure/px-comic-08-panel.webp?v=20261215',
    9:  '/img/breadventure/px-comic-09-panel.webp?v=20261215',
    10: '/img/breadventure/px-comic-10-panel.webp?v=20261215',
    11: '/img/breadventure/px-comic-11-panel.webp?v=20261215',
    12: '/img/breadventure/px-comic-12-panel.webp?v=20261215',
    13: '/img/breadventure/px-comic-13-panel.webp?v=20261215',
    14: '/img/breadventure/px-comic-14-panel.webp?v=20261215'
  };
  function openNotePopup(num, isNew) {
    const idx = Math.max(0, Math.min(13, (num | 0) - 1));
    const n = idx + 1;
    const noteText = ALL_14_NOTES[idx];
    const meta = NOTE_COMICS[idx] || { tag: 'First-Lab Memory', title: `Sticky Note #${n}` };
    const pxPanel = PX_NOTE_COMICS[n] || '';
    const comicSvg = pxPanel ? '' : renderNoteComic(n).replace('width="660" height="230"', 'style="display:block;width:100%;height:auto;border:2px solid #18181b;border-radius:4px;margin-top:8px"');
    if (typeof ADV !== 'undefined' && ADV.storyPopup) {
      ADV.storyPopup({
        kicker: isNew ? `New First-Lab Discovery · Sticky Note #${n}/14` : `First-Lab Archive · Sticky Note #${n}/14`,
        title: meta.title || `Sticky Note #${n}`,
        theme: 'clue',
        panel: pxPanel,
        panelAlt: `Sticky Note #${n}: ${meta.title || ''}`,
        badge: `🗒️ ${meta.tag.toUpperCase()} · FINAL 48 HOURS BEFORE YEAR 0`,
        body: `<div style="background:#fef9c3;border:2px solid #ca8a04;padding:8px 10px;color:#111;font-size:13.5px;line-height:1.45">${noteText}</div>${comicSvg}`,
        btn: isNew ? 'Pin to Sticky Note Archive →' : 'Close comic'
      });
    }
  }

  /* ==================== PERMANENT "THE SECOND LAB" PLAQUE ==================== */
  function isSecondLab(st) {
    const s = st || load();
    return !!((s.questsDone || []).includes('act3_finale') || (s.questsDone || []).includes('crumbmaw_awakened') || Object.keys(s.dilemmas || {}).length >= 5);
  }

  function openSecondLabPlaque() {
    const s = load();
    const awakened = (s.questsDone || []).includes('crumbmaw_awakened');
    const picks = DILEMMAS.map(d => {
      const ch = (s.dilemmas || {})[d.id];
      const txt = ch === 'a' ? d.a : ch === 'b' ? d.b : 'Not yet decided';
      return `<li style="margin-bottom:4px"><b>${d.title}:</b> ${txt}</li>`;
    }).join('');
    if (typeof ADV !== 'undefined' && ADV.storyPopup) {
      ADV.storyPopup({
        kicker: awakened ? 'The Second Lab · Homeostatic Loop Restored ✓' : 'Central Square Commemorative Plaque',
        title: 'THE SECOND LAB',
        theme: 'empathy',
        panel: '/img/breadventure/px-crumbmaw-awakened.webp?v=20261215b',
        badge: awakened ? '🌟 FOUNDER OF THE SECOND LAB · PRE-SPEC TRIO RE-LINKED' : '🏛️ LAB CITY PERMANENTLY RENAMED · 5 DILEMMAS ENGRAVED',
        body: `<div style="background:#fef3c7;border:2px solid #92400e;padding:9px 11px;color:#451a03;margin-bottom:8px">
            <div style="text-align:center;font-weight:900;letter-spacing:1.4px;font-size:14px;margin-bottom:4px">✦ THE SECOND LAB ✦</div>
            <div style="text-align:center;font-size:12px;font-style:italic">“Rote memorisation only works until the world goes off-syllabus; real understanding is what fixes things.”</div>
          </div>
          <p style="margin-bottom:4px"><b>Your engraved choices shaping the continent:</b></p>
          <ul style="margin:0 0 0 18px;font-size:12.5px">${picks}</ul>`,
        btn: 'Close plaque'
      });
    }
  }

  /* ==================== CHAPTER 11 FINALE: CRUMBMAW AWAKENED CONVERGENCE ==================== */
  function openCrumbmawFinale(panelEl, onUpdate) {
    if (!panelEl) return;
    panelEl.hidden = false;
    const phases = [
      { id: 'magmaw', sci: 'p', name: 'Stage I · Magmaw (Physics · Geothermal Heat)', col: '#ea580c', icon: () => (typeof ADV !== 'undefined' && ADV.icon) ? ADV.icon('magmaw') : '', desc: 'Calibrate Magmaw\'s deep convection currents so excess geothermal energy flows smoothly up into the continent loop (2 Physics Qs)!' },
      { id: 'sporomaw', sci: 'b', name: 'Stage II · Sporomaw (Biology · Mycelial Nutrient Cycling)', col: '#16a34a', icon: () => (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve && (window.BV_STUDIO.resolve('boss', 'boss_mito')[0] || {}).src) || '', desc: 'Soothe Sporomaw\'s continent-wide root network beneath the Dormant Seed Vault so nutrients cycle evenly instead of flooding the woods (2 Biology Qs)!' },
      { id: 'crumbmaw', sci: 'c', name: 'Stage III · Crumbmaw Awakened (Chemistry · Calorimetry)', col: '#7c3aed', icon: () => (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve && (window.BV_STUDIO.resolve('boss', 'crumbmaw_combined')[0] || {}).src) || '', desc: 'Re-link Crumbmaw\'s exothermic hearth with Archimedes Cake\'s Revision Sponge Pact — closing the billion-year Pre-Spec Trio homeostatic loop (2 Chemistry Qs)!' }
    ];
    const seenIds = new Set();
    let pIdx = 0, qStep = 0, done = false, winNote = '';
    let curQ = pickQs(phases[0].sci, 1, seenIds)[0];
    if (curQ.raw && curQ.raw.id) seenIds.add(curQ.raw.id);

    function draw() {
      const ph = phases[Math.min(pIdx, 2)];
      const spr = ph.icon();
      panelEl.innerHTML = `<div style="background:#18181b;color:#fff;border-bottom:3px solid #facc15;padding:12px 14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <b style="color:#facc15;font-size:16px">🐉 WORLD BOSS CONVERGENCE · Crumbmaw Awakened (Pre-Spec Trio Loop)</b>
          <button type="button" id="cfClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #facc15;background:#111;color:#fff;cursor:pointer">✕ Retreat</button>
        </div>
        <div style="margin-bottom:8px;border:2px solid #facc15;border-radius:3px;overflow:hidden;background:#0f172a">
          <img src="/img/breadventure/px-crumbmaw-awakened.webp?v=20261215" alt="Pre-Spec Trio Convergence — Crumbmaw, Magmaw and Sporomaw linked above Lab City" style="display:block;width:100%;max-height:190px;object-fit:cover;image-rendering:pixelated">
        </div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px;font:800 11px Barlow;text-transform:uppercase">
          ${phases.map((x, i) => `<span style="padding:3px 8px;border:1.5px solid #fff;background:${done || i < pIdx ? '#16a34a' : i === pIdx ? x.col : '#27272a'};color:#fff">${done || i < pIdx ? '✓ ' : ''}${x.id.toUpperCase()} (${x.sci === 'p' ? 'Phys' : x.sci === 'b' ? 'Bio' : 'Chem'})</span>`).join('')}
        </div>
        ${done
          ? `<div style="padding:10px 12px;background:#14532d;border:2px solid #22c55e;font-size:14px"><b>🌟 HOMEOSTATIC LOOP RESTORED!</b> ${winNote}</div>`
          : `<div style="display:flex;gap:10px;align-items:center;margin-bottom:8px;background:#27272a;padding:8px 10px;border-left:4px solid ${ph.col}">
              ${spr ? `<img src="${spr}" width="54" height="54" style="image-rendering:pixelated;flex:none" alt="">` : ''}
              <div style="font-size:13px"><b>${ph.name} (${qStep + 1}/2)</b><div style="color:#d4d4d8;margin-top:2px">${ph.desc}</div></div>
            </div>
            ${curQ.fig ? `<div style="margin-bottom:6px;background:#fff;color:#111;padding:6px;border-radius:4px">${curQ.fig}</div>` : ''}
            <div style="font-size:14.5px;font-weight:700;margin-bottom:7px">${curQ.q}</div>
            <div style="display:grid;gap:6px">${curQ.opts.map((o, i) => `<button type="button" data-cfa="${i}" style="text-align:left;padding:7px 10px;font:700 13px Barlow;border:2px solid #52525b;background:#27272a;color:#fff;cursor:pointer">${o.text}</button>`).join('')}</div>
            <div id="cfFb" style="margin-top:6px;font-size:12.5px;font-weight:700;color:#fca5a5"></div>`}
      </div>`;
      const cl = panelEl.querySelector('#cfClose');
      if (cl) cl.onclick = () => { panelEl.hidden = true; };
      panelEl.querySelectorAll('[data-cfa]').forEach(btn => btn.onclick = () => {
        if (done) return;
        if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
          const fb = panelEl.querySelector('#cfFb'); if (fb) fb.textContent = '🔒 View-only mode — reconnect to save progress.'; return;
        }
        const picked = curQ.opts[+btn.dataset.cfa];
        recordSpecQ(curQ, !!(picked && picked.ok));
        if (picked && picked.ok) {
          qStep++;
          if (qStep >= 2) { pIdx++; qStep = 0; }
          if (pIdx >= phases.length) {
            done = true;
            const curS = load();
            curS.questsDone = curS.questsDone || [];
            if (!curS.questsDone.includes('crumbmaw_awakened')) { curS.questsDone.push('crumbmaw_awakened'); save(curS); }
            if (typeof BL_SYS !== 'undefined') {
              const aw = BL_SYS.award({ coins: 250, sci: 'chem', rep: 50, onceKey: 'crumbmaw_awakened', permanent: true });
              if (aw.ok) {
                ['bio', 'phys', 'rote'].forEach(g => BL_SYS.award({ coins: 0, sci: g, rep: 50 }));
                winNote = `+${aw.coins} coins &amp; +50 Rep across ALL 4 Guilds! You are permanently honoured as Founder of <b>The Second Lab</b>!`;
              } else {
                winNote = 'You re-linked the Pre-Spec Trio once again! All four Guilds salute The Second Lab.';
              }
            }
            draw();
            const cSpr = phases[2].icon(), mSpr = phases[0].icon(), sSpr = phases[1].icon();
            if (typeof ADV !== 'undefined' && ADV.storyPopup) {
              ADV.storyPopup({
                kicker: 'Chapter 11 Grand Finale · The Pre-Spec Trio Re-Linked',
                title: 'Crumbmaw Awakened — The Second Lab',
                theme: 'empathy',
                panel: '/img/breadventure/px-crumbmaw-awakened.webp?v=20261215',
                badge: '🌟 +250c · +50 REP ALL 4 GUILDS · FOUNDER OF THE SECOND LAB',
                body: `<p>A warm, steady hum resonates beneath all 2,280 hexes of Breadventure Land. <b>Magmaw's</b> geothermal heat steadies, <b>Sporomaw's</b> emerald roots settle peacefully beneath the Dormant Seed Vault, and <b>Crumbmaw</b> curls beside the Cakelab hearth with a satisfied puff of cinnamon steam.</p>
                  <p>In the centre of the continent, Professor Cake, Granny Mycelia, Baron Von Beaker, Sir Isaac Pip, Lord Rote, and Prefect Vance unveil the glowing bronze plaque: <b>THE SECOND LAB</b> — proving that real understanding across every science heals what rote memorisation alone broke 1,000 years ago.</p>`,
                btn: 'Celebrate in The Second Lab →'
              });
            }
            if (onUpdate) onUpdate();
            return;
          }
          curQ = pickQs(phases[pIdx].sci, 1, seenIds)[0];
          if (curQ.raw && curQ.raw.id) seenIds.add(curQ.raw.id);
          draw();
        } else {
          panelEl.querySelectorAll('[data-cfa]').forEach(x => { x.disabled = true; x.style.opacity = '0.45'; });
          const fb = panelEl.querySelector('#cfFb');
          if (fb) {
            fb.innerHTML = `The loop wobbled! ${curQ.x ? '<span style="color:#e5e5e5">' + curQ.x + '</span> ' : ''}<button type="button" id="cfRetry" style="margin-left:6px;padding:3px 8px;font:800 12px Barlow;border:1.5px solid #facc15;background:#facc15;color:#111;cursor:pointer">Try fresh question →</button>`;
            const rt = panelEl.querySelector('#cfRetry');
            if (rt) rt.onclick = () => {
              curQ = pickQs(phases[pIdx].sci, 1, seenIds)[0];
              if (curQ.raw && curQ.raw.id) seenIds.add(curQ.raw.id);
              draw();
            };
          }
        }
      });
    }
    draw();
  }

  /* ==================== LAB CITY STREET CHATTER & DAILY 3 CM DOORWAY AUDIT ==================== */
  const STREET_CITIZENS = [
    { id: 'lc_cand_meniscus',  name: 'Petty Officer Meniscus', guild: 'Lab City Harbour · Pier 28,21', col: '#0284c7', line: '“Blast these tourists reading the Great Inland Lake tide from above! Always bend down and read from the BOTTOM of the meniscus — parallax error nearly grounded the H.M.S. Victoria Sponge!”' },
    { id: 'lc_cand_litmus',    name: 'Sir Walter Litmus',      guild: 'North Terrace · Periodic Aristocrat', col: '#7c3aed', line: '“Good heavens, mind the damp cobbles! One drop of slightly acidic rainwater and my left half turns positively magenta — and those Crammer\'s clerks at the North Turnstile are total Noble Gases!”' },
    { id: 'lc_cand_kilojoule', name: 'Constable Kilojoule',    guild: 'Fountain Square · Thermal Watch', col: '#b45309', line: '“Move along now, citizen — and don\'t you dare confuse temperature with thermal energy on my beat! Ever since Drone #4 shaved 3 cm off the Standard Metre, my police helmet scrapes every bakery doorway!”' },
    { id: 'lc_cand_toast9',    name: 'T.O.A.S.T.-9',           guild: 'Foundry Quarter · First-Lab Escapee', col: '#475569', line: '“*POP!* Oh dear — infrared radiation alert! My crumb tray keeps rattling from Crumbmaw\'s hungry grumbles over across the lake — not enough solstice sponges reaching Cold Store Hills! And my cousin M.A.R.V.-42 is still sulking down beneath the First Lab hatch (28,19). Please don\'t tell Lord Rote I escaped!”' },
    { id: 'city_finch', spr: 'lc_cand_097',        name: 'Off-Duty Clerk Finch',   guild: 'Crammer\'s Guild', col: '#475569', line: '“Keep this off the syllabus, alright? Nobody can actually pass Circular 42-Z because our own regulation rulers are 3 cm shorter than our regulation clipboards!”' },
    { id: 'city_steam', spr: 'lc_cand_bunsen',        name: 'Bathhouse Attendant Steam', guild: 'Geothermal Works', col: '#0d9488', line: '“The Bunsen Bathhouse pipes have been rattling in B-flat ever since Magmaw\'s loop slipped! Drop by (25,19) for a free steam soak — there\'s always a few coins tucked by the pressure gauge!”' }
  ];

  function nextCityHint(s) {
    const cg = s.cityGates || {};
    const ki = s.keyItems || [];
    if (!cg.west) {
      return !ki.includes('botany_permit')
        ? { txt: 'West Gate Tip: Clear Dormant Seed Vault (15,19) or calm Misplaced Mitochondrion (15,15), then get Granny Mycelia\'s Permit at Compost Guildhall (17,17)!', c: 17, r: 17 }
        : { txt: 'West Gate Tip: You already hold Granny Mycelia\'s Permit — bring it to West Gate (22,18)!', c: 22, r: 18 };
    }
    if (!cg.east) {
      if (!(s.questsDone || []).includes('cake_partner')) return { txt: 'East Gate Tip: Confront Professor Cake by Lab City Fountain (28,17) first!', c: 28, r: 17 };
      if (!ki.includes('brass_hinge')) return { txt: 'East Gate Tip: Pick up a Folding Brass Hinge at the Brass Foundry (31,19)!', c: 31, r: 19 };
      if (!ki.includes('metre_waiver')) return { txt: 'East Gate Tip: Grab a 3 cm Tolerance Waiver from the Assay Office (30,14)!', c: 30, r: 14 };
      return { txt: 'East Gate Tip: You have the full 97 cm Clipboard Rig — head to East Gate (34,17)!', c: 34, r: 17 };
    }
    if (!cg.south) {
      if (!ki.includes('distilla_espresso')) return { txt: 'South Gate Tip: Fetch a pH 7.00 Neutralised Espresso from Distilla\'s Café (42,28)!', c: 42, r: 28 };
      if (!ki.includes('indicator_vial')) return { txt: 'South Gate Tip: Collect a calibrated Indicator Vial at Periodic League Hall (41,24)!', c: 41, r: 24 };
      return { txt: 'South Gate Tip: You hold the full pH 7 Kit — bring it to South Gate (33,20)!', c: 33, r: 20 };
    }
    if (!cg.north) {
      if (!(s.questsDone || []).includes('vance_ally')) {
        if (!ki.includes('blank_42b')) return { txt: 'North Gate Tip: Rescue Blank Form 42-B at Town Hall (26,14) — OR rescue Prefect Vance in Clockfields (35,15)!', c: 26, r: 14 };
        if (!ki.includes('carbon_ink')) return { txt: 'North Gate Tip: Get Carbon-Black Ink from the Grand Apothecary (24,17)!', c: 24, r: 17 };
        if (!ki.includes('mall_stamp')) return { txt: 'North Gate Tip: Get your Form 42-B notarised at Till & Bell\'s Mall (29,17)!', c: 29, r: 17 };
      }
      return { txt: 'North Gate Tip: Present your paperwork or Vance\'s Pass at North Gate (27,12)!', c: 27, r: 12 };
    }
    return { txt: 'All 4 Lab City Gates are open! Check 🧭 Quests for the Circular 42-Z Reopening & Four-Corner Field Survey!', c: 28, r: 17 };
  }

  function openDoorwayAudit(panelEl, onUpdate) {
    if (!panelEl) return;
    panelEl.hidden = false;
    const seenIds = new Set();
    let q = pickQs('p', 1)[0];
    if (q.raw && q.raw.id) seenIds.add(q.raw.id);
    let done = false, outMsg = '';
    function draw() {
      panelEl.innerHTML = `<div style="background:#fefce8;color:#111;border-bottom:2.5px solid #111;padding:12px 14px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">
          <b style="font-size:15.5px">📏 DAILY LAB CITY EVENT · The 3 cm Doorway Inspection!</b>
          <button type="button" id="daClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Close</button>
        </div>
        <div style="display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap;margin-bottom:9px">
          <img src="/img/breadventure/px-labcity-gate-east.webp?v=20261215b" alt="3 cm Doorway Audit" style="width:min(240px,100%);aspect-ratio:16/9;object-fit:cover;border:2px solid #111;image-rendering:pixelated;flex:none">
          <div style="flex:1;min-width:210px">
            <div style="display:inline-block;padding:2px 8px;background:#fef08a;border:1.5px solid #111;font:800 11.5px Barlow;margin-bottom:6px">📐 DAILY CHALLENGE · +25c · +10 PHYS REP · +1 FREE MOVE</div>
            <div style="font-size:13.5px;color:#3f3f46"><b>Junior Measurer Pip-Minor:</b> <i>“Circular 42-Z says I must certify this 0.97 m doorway before lunch! Help me check one Physics principle so I don't jam another clipboard!”</i></div>
          </div>
        </div>
        ${done
          ? `<div style="padding:9px;background:#dcfce7;border:2px solid #16a34a;color:#14532d;font-size:13.5px"><b>✓ DOORWAY CERTIFIED (97 CM ± 0.1 CM)!</b> ${outMsg}</div>`
          : `${q.fig ? `<div style="margin-bottom:6px;background:#fff;color:#111;padding:6px;border:1px solid #d4d4d8">${q.fig}</div>` : ''}<div style="font-size:14.5px;font-weight:700;margin-bottom:7px">${q.q}</div>
             <div style="display:grid;gap:6px">${q.opts.map((o, i) => `<button type="button" data-daq="${i}" style="text-align:left;padding:7px 10px;font:700 13px Barlow;border:2px solid #111;background:#fff;color:#111;cursor:pointer">${o.text}</button>`).join('')}</div>
             <div id="daFb" style="margin-top:6px;font-size:12.5px;font-weight:700;color:#dc2626"></div>`}
      </div>`;
      const cl = panelEl.querySelector('#daClose'); if (cl) cl.onclick = () => { panelEl.hidden = true; };
      panelEl.querySelectorAll('[data-daq]').forEach(btn => btn.onclick = () => {
        if (done) return;
        if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
          const fb = panelEl.querySelector('#daFb'); if (fb) fb.textContent = '🔒 View-only mode — reconnect to save progress.'; return;
        }
        const picked = q.opts[+btn.dataset.daq];
        recordSpecQ(q, !!(picked && picked.ok));
        if (picked && picked.ok) {
          done = true;
          markQuestDone('lab_doorway_audit');
          if (typeof BL_SYS !== 'undefined') {
            const aw = BL_SYS.award({ coins: 25, sci: 'phys', rep: 10, onceKey: 'lab_doorway_audit' });
            if (aw.ok && BL_SYS.addMoves) BL_SYS.addMoves(1);
            outMsg = aw.ok ? `+${aw.coins}c, +1 Free Move &amp; +${aw.rep} PHYS Rep${aw.rankedUp || ''}!` : 'Already completed today\'s Doorway Audit — check back tomorrow!';
          }
          draw();
          if (onUpdate) onUpdate();
        } else {
          panelEl.querySelectorAll('[data-daq]').forEach(x => { x.disabled = true; x.style.opacity = '0.45'; });
          const fb = panelEl.querySelector('#daFb');
          if (fb) {
            fb.innerHTML = `Not quite! ${q.x ? '<span style="color:#3f3f46">' + q.x + '</span> ' : ''}<button type="button" id="daRetry" style="margin-left:6px;padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#facc15;color:#111;cursor:pointer">Try fresh question →</button>`;
            const rt = panelEl.querySelector('#daRetry');
            if (rt) rt.onclick = () => {
              q = pickQs('p', 1, seenIds)[0];
              if (q.raw && q.raw.id) seenIds.add(q.raw.id);
              draw();
            };
          }
        }
      });
    }
    draw();
  }

  function openStreetChatter(panelEl, onUpdate, focusHex, citizenId) {
    const s = load();
    const c = (citizenId && STREET_CITIZENS.find(x => x.id === citizenId)) || STREET_CITIZENS[Math.floor(Math.random() * STREET_CITIZENS.length)];
    const hint = nextCityHint(s);
    const portSrc = (c.id && typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve)
      ? ((window.BV_STUDIO.resolve('npc', c.spr || c.id) || [])[0] || {}).src || ''
      : '';
    if (typeof ADV !== 'undefined' && ADV.storyPopup) {
      ADV.storyPopup({
        kicker: `Lab City Residents · ${c.guild}`,
        title: `Chatting with ${c.name}`,
        theme: 'day',
        panel: '/img/breadventure/px-labcity-square.webp?v=20261215b',
        speaker: `${c.name} · ${c.guild}`,
        portrait: portSrc,
        badge: `💬 LAB CITY RESIDENT · ${c.guild.toUpperCase()}`,
        body: `<p style="font-size:14.5px"><b>${esc(c.name)}:</b> ${c.line}</p>
          <div style="padding:8px 10px;background:#fef9c3;border:1.5px solid #ca8a04;color:#713f12;font-size:13px;margin-top:8px"><b>🧭 Local Tip:</b> ${esc(hint.txt)}</div>`,
        choices: [
          ...(focusHex ? [{ label: `📍 Mark (${hint.c},${hint.r}) on my map!`, reply: `<b>${esc(c.name)}</b> taps your compass with a brass nib. <i>“Marked! Follow the golden beacon straight there!”</i>`, onPick: () => focusHex(hint.c, hint.r) }] : []),
          { label: '📏 “Heard anything about today\'s 3 cm Doorway Audit?”', reply: `<b>${esc(c.name)}</b> chuckles. <i>“Junior Measurer Pip-Minor is down by Lab City Square right now — pass their quick Physics check for +25c and a free move!”</i>` }
        ],
        btn: panelEl ? '📏 Try Daily 3 cm Doorway Audit (+25c) →' : 'Thanks for the tip! →',
        onAction: () => {
          if (focusHex && !panelEl) focusHex(hint.c, hint.r);
          else if (panelEl) openDoorwayAudit(panelEl, onUpdate);
        },
        secondaryBtn: focusHex && panelEl ? `📍 Show (${hint.c},${hint.r}) on Map` : 'Back to streets',
        onSecondary: focusHex && panelEl ? () => focusHex(hint.c, hint.r) : undefined
      });
    }
  }

  /* ==================== PLAYABLE NPC: PROCTOR MARGIN (30,6 ON THE SYLLABUS ROAD!) ==================== */
  function openProctorMargin(panelEl, onUpdate) {
    const startMarginCheck = () => {
      if (!panelEl) return;
      panelEl.hidden = false;
      const seenIds = new Set();
      let q = pickQs('p', 1)[0];
      if (q.raw && q.raw.id) seenIds.add(q.raw.id);
      let done = false, outMsg = '';
      function draw() {
        const mPort = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve && (window.BV_STUDIO.resolve('npc', 'rote_margin')[0] || {}).src) || '';
        panelEl.innerHTML = `<div style="background:#faf8f3;color:#111;border-bottom:2.5px solid #f43f5e;padding:12px 14px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:7px">
            <b style="font-size:15.5px">📋 PROCTOR MARGIN · Daily 2.0 cm Margin Inspection!</b>
            <button type="button" id="pmClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Close</button>
          </div>
          <div style="display:flex;gap:10px;align-items:center;margin-bottom:9px;background:#fff;border:1.5px solid #cbd5e1;border-left:5px solid #f43f5e;padding:8px 10px">
            ${mPort ? `<img src="${mPort}" alt="Proctor Margin" style="width:48px;height:60px;object-fit:contain;image-rendering:pixelated;flex:none">` : ''}
            <div style="font-size:13px;color:#3f3f46"><b>Proctor Margin:</b> <i>“Terribly sorry to interrupt your stroll, candidate! Keep both shoes neatly 2.0 cm inside the pink chalk line, show full working, and answer one crisp question for +30c &amp; +15 Crammer's Rep!”</i></div>
          </div>
          ${done
            ? `<div style="padding:9px;background:#dcfce7;border:2px solid #16a34a;color:#14532d;font-size:13.5px"><b>✓ MARGINS EXEMPLARY! (FULL WORKING CREDITED)</b> ${outMsg}</div>`
            : `${q.fig ? `<div style="margin-bottom:6px;background:#fff;color:#111;padding:6px;border:1px solid #d4d4d8">${q.fig}</div>` : ''}<div style="font-size:14.5px;font-weight:700;margin-bottom:7px">${q.q}</div>
               <div style="display:grid;gap:6px">${q.opts.map((o, i) => `<button type="button" data-pmq="${i}" style="text-align:left;padding:7px 10px;font:700 13px Barlow;border:2px solid #111;background:#fff;color:#111;cursor:pointer">${o.text}</button>`).join('')}</div>
               <div id="pmFb" style="margin-top:6px;font-size:12.5px;font-weight:700;color:#dc2626"></div>`}
        </div>`;
        const cl = panelEl.querySelector('#pmClose'); if (cl) cl.onclick = () => { panelEl.hidden = true; };
        panelEl.querySelectorAll('[data-pmq]').forEach(btn => btn.onclick = () => {
          if (done) return;
          if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
            const fb = panelEl.querySelector('#pmFb'); if (fb) fb.textContent = '🔒 View-only mode — reconnect to save progress.'; return;
          }
          const picked = q.opts[+btn.dataset.pmq];
          recordSpecQ(q, !!(picked && picked.ok));
          if (picked && picked.ok) {
            done = true;
            markQuestDone('npc_proctor_margin');
            if (typeof BL_SYS !== 'undefined') {
              const aw = BL_SYS.award({ coins: 30, sci: 'rote', rep: 15, onceKey: 'npc_proctor_margin' });
              outMsg = aw.ok ? `+${aw.coins}c &amp; +${aw.rep} Crammer's Rep${aw.rankedUp || ''}! (The baffled pigeon applauds politely behind the pink line.)` : 'Already passed today\'s Margin Inspection — Proctor Margin tips his clipboard until tomorrow!';
            }
            draw();
            if (onUpdate) onUpdate();
          } else {
            panelEl.querySelectorAll('[data-pmq]').forEach(x => { x.disabled = true; x.style.opacity = '0.45'; });
            const fb = panelEl.querySelector('#pmFb');
            if (fb) {
              fb.innerHTML = `Slightly over the pink line! ${q.x ? '<span style="color:#3f3f46">' + q.x + '</span> ' : ''}<button type="button" id="pmRetry" style="margin-left:6px;padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#facc15;color:#111;cursor:pointer">Try fresh question →</button>`;
              const rt = panelEl.querySelector('#pmRetry');
              if (rt) rt.onclick = () => {
                q = pickQs('p', 1, seenIds)[0];
                if (q.raw && q.raw.id) seenIds.add(q.raw.id);
                draw();
              };
            }
          }
        });
      }
      draw();
    };
    const mPort = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve && (window.BV_STUDIO.resolve('npc', 'rote_margin')[0] || {}).src) || '';
    if (typeof ADV !== 'undefined' && ADV.storyPopup) {
      ADV.storyPopup({
        kicker: 'The Syllabus Road · Square (30,6)',
        title: 'Proctor Margin\'s 2 cm Checkpoint',
        theme: 'clue',
        panel: '/img/breadventure/px-npc-proctor-margin.webp?v=20261215',
        speaker: 'Proctor Margin · Crammer\'s Guild Deputy',
        portrait: mPort,
        badge: '📋 STRICTLY 2.0 CM INSIDE THE PINK LINE · DAILY +30c & +15 REP',
        body: `<p>You find <b>Proctor Margin</b> earnestly kneeling on the cobblestones with a small wooden ruler, checking whether a deeply baffled pigeon's feet are properly behind a pink chalk margin line.</p>
          <p><i>“Ah, candidate! Forgive the delay — this avian candidate's left talon is 0.4 cm into the margin. Would you care for a quick, utterly polite Margin Inspection?”</i></p>`,
        choices: [
          { label: '📏 “Wait — didn\'t First-Lab drones shave 3 cm off the Standard Metre?!”', reply: '<b>Proctor Margin</b> gasps softly and rustles his pages. <i>“Good heavens, keep your voice down! My pink vertical line is strictly 2.00 cm — if Lord Rote hears it might be 1.94 cm, we\'ll have to re-rule the entire continent!”</i>' },
          { label: '🕊️ “Is the pigeon actually sitting an IGCSE exam?”', reply: '<b>Proctor Margin</b> checks his blank clipboard gravely. <i>“It arrived 4 minutes early from Clockfields without Form 42-B, so until proven otherwise, it must remain strictly inside the margin.”</i>' }
        ],
        btn: panelEl ? '📋 Begin Daily Margin Inspection (+30c) →' : 'Mind the pink line →',
        onAction: panelEl ? startMarginCheck : undefined,
        secondaryBtn: panelEl ? 'Leave him with the pigeon' : ''
      });
    } else startMarginCheck();
  }

  /* ==================== DR. QUARTZ-HEAD SNELL ENCOUNTER (PRISM PEAKS 56,25 — CANONISED FROM STICKY NOTE #11!) ==================== */
  function openSnellEncounter(panelEl, onUpdate, opts = {}) {
    const sPort = (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.resolve && (window.BV_STUDIO.resolve('npc', 'npc_snell')[0] || {}).src) || '';
    const wx = (typeof BL_EXP !== 'undefined' && BL_EXP.dailyWeather) ? BL_EXP.dailyWeather() : { id: 'sun', name: 'Sun' };
    const isSun = !!opts.preview || wx.id === 'sun';
    const startCheck = () => {
      if (!panelEl) return;
      panelEl.hidden = false;
      const seenIds = new Set();
      let q = pickQs('p', 1, seenIds)[0], done = false, outMsg = '';
      if (q && q.raw && q.raw.id) seenIds.add(q.raw.id);
      if (q.raw && q.raw.id) seenIds.add(q.raw.id);
      function draw() {
        panelEl.innerHTML = `<div style="background:#0f172a;color:#fff;border-bottom:2px solid #38bdf8;padding:11px 14px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px">
            <b>💎 Dr. Quartz-Head Snell · ${isSun ? '☀️ SUN-ONLY SOLAR ALIGNMENT (+65c!)' : 'Optics Check (+35c)'}</b>
            <button type="button" id="snClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #fff;background:#1e293b;color:#fff;cursor:pointer">✕ Close</button>
          </div>
          ${done
            ? `<div style="padding:9px;background:#14532d;border:2px solid #22c55e;font-size:13.5px"><b>🌈 PERFECT REFRACTION!</b> ${outMsg}</div>`
            : `${q.fig ? `<div style="margin-bottom:6px;background:#fff;color:#111;padding:6px;border-radius:4px">${q.fig}</div>` : ''}<div style="font-size:14px;font-weight:700;margin-bottom:7px">${q.q}</div>
               <div style="display:grid;gap:6px">${q.opts.map((o, i) => `<button type="button" data-snq="${i}" style="text-align:left;padding:7px 10px;font:700 13px Barlow;border:2px solid #475569;background:#1e293b;color:#fff;cursor:pointer">${o.text}</button>`).join('')}</div>
               <div id="snFb" style="margin-top:6px;font-size:12.5px;font-weight:700;color:#fca5a5"></div>`}
        </div>`;
        const cl = panelEl.querySelector('#snClose'); if (cl) cl.onclick = () => { panelEl.hidden = true; };
        panelEl.querySelectorAll('[data-snq]').forEach(btn => btn.onclick = () => {
          if (done) return;
          if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
            const fb = panelEl.querySelector('#snFb'); if (fb) fb.textContent = '🔒 View-only mode — reconnect to save progress.'; return;
          }
          const picked = q.opts[+btn.dataset.snq];
          recordSpecQ(q, !!(picked && picked.ok));
          if (picked && picked.ok) {
            done = true;
            markQuestDone('snell_daily');
            if (isSun) markQuestDone('wx_sun_snell');
            outMsg = 'A crisp 7-colour rainbow shoots out of Snell\'s crystal head into the Twin-Spire Observatory!';
            if (typeof BL_SYS !== 'undefined') {
              const aw = BL_SYS.award({ coins: isSun ? 65 : 35, sci: 'phys', rep: isSun ? 25 : 15, onceKey: 'snell_daily' });
              if (aw.ok && isSun && BL_SYS.addMoves) BL_SYS.addMoves(1);
              outMsg = aw.ok ? `A crisp 7-colour rainbow shoots out of Snell's crystal head into the Twin-Spire Observatory! +${aw.coins}c, +${aw.rep} Newtonians Rep${isSun ? ' & +1 Bonus Move' : ''}${aw.rankedUp || ''}!` : 'Already aligned beams with Dr. Snell today — visit again tomorrow!';
            }
            draw(); if (onUpdate) onUpdate();
          } else {
            panelEl.querySelectorAll('[data-snq]').forEach(x => { x.disabled = true; x.style.opacity = '0.45'; });
            const fb = panelEl.querySelector('#snFb');
            if (fb) {
              fb.innerHTML = `Ray refracted the wrong way! ${q.x ? '<span style="color:#e2e8f0">' + q.x + '</span> ' : ''}<button type="button" id="snRetry" style="margin-left:6px;padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#38bdf8;color:#111;cursor:pointer">Try fresh question →</button>`;
              const rt = panelEl.querySelector('#snRetry');
              if (rt) rt.onclick = () => { q = pickQs('p', 1, seenIds)[0]; if (q.raw && q.raw.id) seenIds.add(q.raw.id); draw(); };
            }
          }
        });
      }
      draw();
    };
    if (typeof ADV !== 'undefined' && ADV.storyPopup) {
      ADV.storyPopup({
        kicker: 'Prism Peaks · Spectrum Overlook (56,25)',
        title: 'Dr. Quartz-Head Snell',
        theme: 'clue',
        panel: '/img/breadventure/px-comic-11-panel.webp?v=20261215b',
        speaker: 'Dr. Quartz-Head Snell · Refracted First-Lab Scholar',
        portrait: sPort,
        badge: isSun ? '☀️ SUN-ONLY BONUS ACTIVE · +65c & +1 MOVE!' : '💎 PRISM-MAKER MIRA\'S ECCENTRIC GREAT-UNCLE',
        body: `<p>A cheerful scientist in a crisp white lab coat waves wildly from the ridge — his entire head is a <b>gleaming faceted crystal prism</b> projecting rainbow revision notes onto the cliffs behind him!</p>
          <p><i>“Aha! Don't mind the diffraction helmet — Year 0 glue accident! When white light slows down entering my quartz noggin, violet bends most and red bends least. Fancy helping me align the Twin-Spire Observatory?”</i></p>`,
        choices: [
          { label: '💎 “Wait — aren\'t you the crystal-headed scientist from Sticky Note #11?!”', reply: '<b>Dr. Snell</b> gleams violet with pride. <i>“Guilty as charged! My great-niece Prism-Maker Mira still tells everyone I was \'showing off\', but I was calibrating optical relays — and catching floating apples!”</i>' },
          { label: '🌈 “How do I earn your Dispersion Prism Helmet?”', reply: '<b>Dr. Snell:</b> <i>“Complete my 4-stop <b>Seven-Beam Alignment</b> across Prism Peaks, Fault-Line Passage &amp; Equilibrium Valley — or check the Weekend Travelling Barge if you\'ve got 420 coins to spare!”</i>' }
        ],
        btn: panelEl ? (isSun ? '☀️ Run Sun-Only Solar Alignment (+65c) →' : '💎 Run Optics Alignment Check (+35c) →') : 'Close',
        onAction: panelEl ? startCheck : undefined,
        secondaryBtn: panelEl ? 'Leave him sparkling' : ''
      });
    } else startCheck();
  }

  /* ==================== STARDEW-STYLE MUSEUM RESTORATION BUNDLES PANEL ==================== */
  function openMuseumBundles(panelEl, onUpdate) {
    if (!panelEl) return;
    panelEl.hidden = false;
    let msg = '';
    function draw() {
      const s = load();
      const donated = new Set(s.museumDonated || []);
      const isDev = (typeof ADV !== 'undefined' && ADV.isAdmin && ADV.isAdmin());
      panelEl.innerHTML = `<div style="background:#faf5ff;color:#111;border-bottom:2px solid #7c3aed;padding:11px 14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <b>🏛️ The Second Lab Specimen Hall · 4 Restoration Bundles (${donated.size}/16 Specimens Donated)</b>
          <button type="button" id="mbClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Close</button>
        </div>
        ${msg ? `<div style="padding:6px 9px;background:#dcfce7;border:1.5px solid #16a34a;font-size:12.5px;font-weight:700;color:#14532d;margin-bottom:8px">${msg}</div>` : ''}
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:8px">${MUSEUM_BUNDLES.map(b => {
          const got = b.items.filter(it => donated.has(it.id)).length;
          return `<div style="border:2px solid #111;border-top:5px solid ${b.col};background:#fff;padding:8px 10px">
            <div style="display:flex;justify-content:space-between;align-items:center"><b>${b.ic} ${b.name}</b><span style="font:800 11px ui-monospace,monospace;background:${got >= 4 ? '#16a34a' : '#111'};color:#fff;padding:2px 6px">${got}/4</span></div>
            <div style="font-size:12px;color:#15803d;font-weight:700;margin:3px 0 6px">${b.perk}</div>
            <div style="display:grid;gap:4px">${b.items.map(it => {
              const ok = donated.has(it.id);
              const visitedUw = coord => {
                if (typeof ADV === 'undefined' || !ADV.S) return false;
                const v = (typeof BL !== 'undefined' && BL.toArr) ? BL.toArr(ADV.S.visited) : (Array.isArray(ADV.S.visited) ? ADV.S.visited : []);
                return v.includes(coord) || !!(ADV.S.sightsSeen && ADV.S.sightsSeen[coord]);
              };
              const canDonate = !ok && (isDev || (it.underCoord ? visitedUw(it.underCoord) : hasVisitedBiome(s, it.biome)));
              return `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:4px 6px;background:${ok ? '#f0fdf4' : '#f8fafc'};border:1px solid ${ok ? '#86efac' : '#cbd5e1'};font-size:12px">
                <span>${ok ? '✓ ' : ''}${it.name} <code style="font-size:10.5px">(${it.coord})</code></span>
                ${ok ? '<b style="color:#16a34a">Donated</b>' : `<button type="button" data-mbdon="${b.id}:${it.id}" ${canDonate ? '' : 'disabled'} style="padding:2px 7px;font:700 11px Barlow;border:1.5px solid #111;background:${canDonate ? '#facc15' : '#e5e7eb'};cursor:${canDonate ? 'pointer' : 'default'}">${canDonate ? 'Donate' : 'Visit ' + it.zone.split(' ')[0]}</button>`}
              </div>`;
            }).join('')}</div>
          </div>`;
        }).join('')}</div>
      </div>`;
      const cl = panelEl.querySelector('#mbClose'); if (cl) cl.onclick = () => { panelEl.hidden = true; };
      panelEl.querySelectorAll('[data-mbdon]').forEach(btn => btn.onclick = () => {
        if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
          msg = '🔒 View-only mode — reconnect to donate specimens!'; draw(); return;
        }
        const [bid, iid] = btn.dataset.mbdon.split(':');
        const b = MUSEUM_BUNDLES.find(x => x.id === bid); if (!b) return;
        const cur = load();
        cur.museumDonated = [...new Set([...(cur.museumDonated || []), iid])];
        const nowGot = b.items.filter(it => cur.museumDonated.includes(it.id)).length;
        save(cur);
        if (nowGot >= 4 && typeof BL_SYS !== 'undefined') {
          const sciKey = b.sci === 'b' ? 'bio' : b.sci === 'c' ? 'chem' : 'phys';
          const aw = BL_SYS.award({ coins: b.id === 'fossils' ? 150 : 100, sci: sciKey, rep: 35, onceKey: 'bundle:' + b.id, permanent: true });
          const dr = b.drop && BL_SYS.grantWearable ? BL_SYS.grantWearable(b.drop) : null;
          msg = `🏆 ${b.name} RESTORED! ${aw.ok ? `+${aw.coins}c & +${aw.rep} Rep!` : ''}${dr && dr.ok && !dr.already ? ` 🎁 Unlocked ${dr.name}!` : ''}`;
        } else {
          msg = `✓ Specimen donated to ${b.name} (${nowGot}/4)!`;
        }
        draw(); if (onUpdate) onUpdate();
      });
    }
    draw();
  }

  /* ==================== PLAYABLE WEATHER & WEEKEND DYNAMIC QUESTS ==================== */
  function openWeatherQuest(wxQId, panelEl, onUpdate, opts = {}) {
    if (wxQId === 'wx_sun_snell') { openSnellEncounter(panelEl, onUpdate, opts); return; }
    const wq = WEATHER_QUESTS.find(x => x.id === wxQId);
    if (!wq) return;
    const nowWx = (typeof BL_EXP !== 'undefined' && BL_EXP.dailyWeather) ? BL_EXP.dailyWeather().id : 'rain';
    const todayD = (window.CBSNet && CBSNet.today) ? CBSNet.today() : new Date().toLocaleDateString('en-CA');
    const dow = new Date(todayD + 'T12:00:00Z').getUTCDay();
    const isWknd = dow === 0 || dow === 5 || dow === 6;
    const active = !!opts.preview || (wq.cond === 'weekend' ? isWknd : nowWx === wq.cond);
    const meta = {
      wx_rain_bloom: {
        sci: 'c', guild: 'chem', coins: 65, rep: 25, move: 0,
        speaker: 'Baron Von Beaker · Periodic League', npcKey: 'baron_beaker', panel: '/img/breadventure/px-guildhall-periodic.webp?v=20261215b',
        intro: 'Warm rain sweeps across the white anhydrous copper(II) sulphate dunes — instantly turning every dune vivid cobalt blue as exothermic hydration releases steam!',
        quote: '“Magnificent! CuSO₄ + 5H₂O ⇌ CuSO₄·5H₂O in real time! Answer one sharp Chemistry check to harvest 3 pristine blue blooms for the Periodic League!”',
        win: 'You seal 3 vivid blue hydrated crystals! Baron Von Beaker\'s flasks glow cobalt blue!'
      },
      wx_still_echo: {
        sci: 'p', guild: 'phys', coins: 65, rep: 25, move: 1,
        speaker: 'Hark the Unheard · Echo Canyons', npcKey: 'hark_toad', panel: '/img/breadventure/px-comic-13-panel.webp?v=20261215b',
        intro: 'Not a single breeze stirs across Whisper-Wall Rim. Today\'s dead-still air lets a 340 m/s acoustic pulse bounce crystal-clear from cliff to cliff!',
        quote: '“*AHEM!* Zero wind shear today! Help me time this 680-metre canyon return echo (remember: sound travels THERE and BACK!) for a rare acoustic reward!”',
        win: 'A razor-clean 2.00 s echo rings across the gorge! Hark grins and hands over a pocket chronometer!'
      },
      wx_wknd_barge: {
        sci: 'p', guild: 'phys', coins: 75, rep: 20, move: 0, bargeDiscount: true,
        speaker: 'Petty Officer Meniscus · Harbour Pier', npcKey: 'lc_cand_meniscus', panel: '/img/breadventure/px-labcity-mall.webp?v=20261215b',
        intro: 'Captain Crumbs\' Weekend Travelling Lab-Barge has creaked up to Lab City Harbour Pier (28,21) loaded with suspiciously shiny 97 cm rulers and First-Lab curios!',
        quote: '“Eyes level with the bottom of the meniscus, student! Help me verify Captain Crumbs\' cargo manifest and he\'ll knock 10% off his Weekend Barge luxury stock for you!”',
        win: 'Audit signed in triplicate! Captain Crumbs grumbles and activates your 10% Weekend Barge Luxury Discount!'
      }
    }[wxQId];
    if (!meta) return;
    const port = (typeof BV_STUDIO !== 'undefined' && BV_STUDIO.resolve) ? ((BV_STUDIO.resolve('npc', meta.npcKey)[0] || {}).src || '') : '';
    const launchQuiz = () => {
      if (!panelEl) return;
      panelEl.hidden = false;
      const seenIds = new Set();
      let q = pickQs(meta.sci, 1, seenIds)[0], done = false, outMsg = '';
      if (q && q.raw && q.raw.id) seenIds.add(q.raw.id);
      function draw() {
        panelEl.innerHTML = `<div style="background:#0f172a;color:#f8fafc;border-bottom:3px solid ${wq.col};padding:12px 14px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <b style="color:#facc15;font-size:15px">${wq.badge} · ${wq.title}</b>
            <button type="button" id="wxqClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #fff;background:#1e293b;color:#fff;cursor:pointer">✕ Close</button>
          </div>
          ${done ? `<div style="padding:10px;background:#14532d;border:2px solid #22c55e;font-size:13.5px"><b>✓ ${meta.win}</b><div style="margin-top:4px;color:#bbf7d0">${outMsg}</div></div>`
            : `${q.fig ? `<div style="background:#fff;color:#111;padding:6px;border-radius:4px;margin-bottom:6px">${q.fig}</div>` : ''}
               <div style="font-size:14.5px;font-weight:700;margin-bottom:7px">${q.q}</div>
               <div style="display:grid;gap:6px">${q.opts.map((o, i) => `<button type="button" data-wxqa="${i}" style="text-align:left;padding:7px 10px;font:700 13px Barlow;border:2px solid #38bdf8;background:#1e293b;color:#fff;cursor:pointer">${o.text}</button>`).join('')}</div>
               <div id="wxqFb" style="margin-top:6px;font-size:12.5px;font-weight:700;color:#fca5a5"></div>`}
        </div>`;
        const cl = panelEl.querySelector('#wxqClose'); if (cl) cl.onclick = () => { panelEl.hidden = true; };
        panelEl.querySelectorAll('[data-wxqa]').forEach(btn => btn.onclick = () => {
          if (done) return;
          if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
            const fb = panelEl.querySelector('#wxqFb'); if (fb) fb.textContent = '🔒 View-only mode — reconnect to save progress.'; return;
          }
          const picked = q.opts[+btn.dataset.wxqa];
          recordSpecQ(q, !!(picked && picked.ok));
          if (picked && picked.ok) {
            done = true;
            markQuestDone(wxQId);
            if (typeof BL_SYS !== 'undefined') {
              const aw = BL_SYS.award({ coins: meta.coins, sci: meta.guild, rep: meta.rep, onceKey: wxQId });
              if (aw.ok && meta.move && BL_SYS.addMoves) BL_SYS.addMoves(meta.move);
              if (aw.ok && meta.bargeDiscount) { const cur = load(); cur.shopBuffs = cur.shopBuffs || {}; cur.shopBuffs.bargeDiscount = true; save(cur); }
              outMsg = aw.ok ? `+${aw.coins}c · +${aw.rep} ${meta.guild.toUpperCase()} Rep${meta.move ? ' · +1 Bonus Move' : ''}${meta.bargeDiscount ? ' · 10% Barge Discount Unlocked!' : ''}${aw.rankedUp || ''}` : 'Already completed today — check back next matching day!';
            }
            draw(); if (onUpdate) onUpdate();
          } else {
            panelEl.querySelectorAll('[data-wxqa]').forEach(x => { x.disabled = true; x.style.opacity = '0.45'; });
            const fb = panelEl.querySelector('#wxqFb');
            if (fb) {
              fb.innerHTML = `Not quite! ${q.x ? '<span style="color:#e2e8f0">' + q.x + '</span> ' : ''}<button type="button" id="wxqRetry" style="margin-left:6px;padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#facc15;color:#111;cursor:pointer">Try fresh question →</button>`;
              const rt = panelEl.querySelector('#wxqRetry');
              if (rt) rt.onclick = () => { q = pickQs(meta.sci, 1, seenIds)[0]; if (q.raw && q.raw.id) seenIds.add(q.raw.id); draw(); };
            }
          }
        });
      }
      draw();
    };
    if (typeof ADV !== 'undefined' && ADV.storyPopup) {
      ADV.storyPopup({
        kicker: `${wq.badge} · ${wq.loc}`,
        title: wq.title,
        theme: wq.cond === 'weekend' ? 'clue' : 'day',
        panel: meta.panel,
        speaker: meta.speaker,
        portrait: port,
        badge: active ? `✓ ACTIVE RIGHT NOW · ${wq.reward}` : `⏳ WAITING FOR ${wq.badge}`,
        body: `<p>${meta.intro}</p><p><i>${meta.quote}</i></p>${!active ? `<p style="color:#b45309"><b>Come back when the forecast matches (${wq.badge})!</b></p>` : ''}`,
        btn: active && panelEl ? `▶ Start ${wq.title} →` : 'Close',
        onAction: active && panelEl ? launchQuiz : undefined,
        secondaryBtn: active && panelEl ? 'Not right now' : ''
      });
    } else if (active) launchQuiz();
  }

  /* ==================== PLAYABLE 4 GUILD CHARACTER HEART ARCS ==================== */
  function openGuildArc(arcId, panelEl, onUpdate) {
    const arc = GUILD_ARCS.find(x => x.id === arcId);
    if (!arc) return;
    const cfg = {
      arc_bio:  { sci: 'b', guild: 'bio',  npcKey: 'granny_mycelia', panel: '/img/breadventure/px-guildhall-compost.webp?v=20261215b',    quote: '“Sporomaw isn\'t angry, dearie — its underground hyphae are panicking because Year 0 nutrients flooded the Greenhouse. Help me balance its fungal pulse across our three Bio sanctuaries!”' },
      arc_chem: { sci: 'c', guild: 'chem', npcKey: 'baron_beaker',   panel: '/img/breadventure/px-guildhall-periodic.webp?v=20261215b',   quote: '“Five chemical colours — Crimson Acid, Emerald Neutral, Violet Alkali, Cobalt Hydrate, and Gold Flame! Pass my 2-stage Titration Trial and watch my flasks cycle in full glory!”' },
      arc_phys: { sci: 'p', guild: 'phys', npcKey: 'phys_leaders',  panel: '/img/breadventure/px-guildhall-newtonians.webp?v=20261215b', quote: '“Floating apples in the Orchard, 3 cm-fast pendulums in Clockfields, and Dr. Snell refracting everyone\'s lunch! Help us restore Zero Net Momentum across all three Physics peaks!”' },
      arc_rote: { sci: 'c', guild: 'rote', npcKey: 'lord_rote',      panel: '/img/breadventure/px-guildhall-crammers.webp?v=20261215b',   quote: '“My apprentice was lost in an exothermic blowout because the First Lab ignored safety. Prove to me that real understanding is safer than blind rote memorisation — and I shall reconsider the Lockdown.”' }
    }[arcId];
    if (!cfg) return;
    const port = (typeof BV_STUDIO !== 'undefined' && BV_STUDIO.resolve) ? ((BV_STUDIO.resolve('npc', cfg.npcKey)[0] || {}).src || '') : '';
    const startArc = () => {
      if (!panelEl) return;
      panelEl.hidden = false;
      const seenIds = new Set();
      let qs = pickQs(cfg.sci, 2, seenIds), step = 0, done = false, outMsg = '';
      qs.forEach(x => { if (x && x.raw && x.raw.id) seenIds.add(x.raw.id); });
      function draw() {
        const q = qs[step];
        panelEl.innerHTML = `<div style="background:#18181b;color:#f8fafc;border-bottom:3px solid ${arc.col};padding:12px 14px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <b style="color:#facc15;font-size:15px">🛡️ ${arc.title}${!done ? ` · Beat ${step + 1} of 2` : ''}</b>
            <button type="button" id="gaClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #fff;background:#27272a;color:#fff;cursor:pointer">✕ Close</button>
          </div>
          ${done ? `<div style="padding:10px;background:#14532d;border:2px solid #22c55e;font-size:13.5px"><b>🏆 GUILD HEART ARC COMPLETE!</b><div style="margin-top:4px;color:#bbf7d0">${outMsg}</div></div>`
            : `<div style="font-size:12px;color:#d4d4d8;margin-bottom:6px">🧭 ${arc.stops}</div>
               ${q.fig ? `<div style="background:#fff;color:#111;padding:6px;border-radius:4px;margin-bottom:6px">${q.fig}</div>` : ''}
               <div style="font-size:14.5px;font-weight:700;margin-bottom:7px">${q.q}</div>
               <div style="display:grid;gap:6px">${q.opts.map((o, i) => `<button type="button" data-gaa="${i}" style="text-align:left;padding:7px 10px;font:700 13px Barlow;border:2px solid ${arc.col};background:#27272a;color:#fff;cursor:pointer">${o.text}</button>`).join('')}</div>
               <div id="gaFb" style="margin-top:6px;font-size:12.5px;font-weight:700;color:#fca5a5"></div>`}
        </div>`;
        const cl = panelEl.querySelector('#gaClose'); if (cl) cl.onclick = () => { panelEl.hidden = true; };
        panelEl.querySelectorAll('[data-gaa]').forEach(btn => btn.onclick = () => {
          if (done) return;
          if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
            const fb = panelEl.querySelector('#gaFb'); if (fb) fb.textContent = '🔒 View-only mode — reconnect to save progress.'; return;
          }
          const picked = q.opts[+btn.dataset.gaa];
          recordSpecQ(q, !!(picked && picked.ok));
          if (picked && picked.ok) {
            step++;
            if (step >= 2) {
              done = true;
              const cur = load();
              if (!cur.questsDone.includes(arcId)) { cur.questsDone.push(arcId); save(cur); }
              if (typeof BL_SYS !== 'undefined') {
                const aw = BL_SYS.award({ coins: 120, sci: cfg.guild, rep: 60, onceKey: 'guildarc:' + arcId, permanent: true });
                outMsg = aw.ok ? `You deepened your bond with ${arc.leader}! +${aw.coins}c & +${aw.rep} ${cfg.guild.toUpperCase()} Rep${aw.rankedUp || ''}!` : `You already completed ${arc.title}!`;
              }
              if (onUpdate) onUpdate();
            }
            draw();
          } else {
            panelEl.querySelectorAll('[data-gaa]').forEach(x => { x.disabled = true; x.style.opacity = '0.45'; });
            const fb = panelEl.querySelector('#gaFb');
            if (fb) {
              fb.innerHTML = `Not quite! ${q.x ? '<span style="color:#e2e8f0">' + q.x + '</span> ' : ''}<button type="button" id="gaRetry" style="margin-left:6px;padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#facc15;color:#111;cursor:pointer">Try fresh question →</button>`;
              const rt = panelEl.querySelector('#gaRetry');
              if (rt) rt.onclick = () => { const nq = pickQs(cfg.sci, 1, seenIds)[0]; if (nq && nq.raw && nq.raw.id) seenIds.add(nq.raw.id); qs[step] = nq; draw(); };
            }
          }
        });
      }
      draw();
    };
    if (typeof ADV !== 'undefined' && ADV.storyPopup) {
      ADV.storyPopup({
        kicker: `Guild Character Heart Arc · ${arc.leader}`,
        title: arc.title,
        theme: 'empathy',
        panel: cfg.panel,
        speaker: arc.leader,
        portrait: port,
        badge: `🛡️ ${arc.reward}`,
        body: `<p>${arc.desc}</p><p><i>${cfg.quote}</i></p><p style="font-size:12.5px;color:#52525b"><b>Route:</b> ${arc.stops}</p>`,
        btn: panelEl ? `▶ Play 2-Stage Guild Arc (+120c) →` : 'Close',
        onAction: panelEl ? startArc : undefined,
        secondaryBtn: panelEl ? 'Later' : ''
      });
    } else startArc();
  }

  /* ==================== PLAYABLE 3 STEED-GATED SECRET & OFFSHORE COVE HUNTS ==================== */
  function openSteedHunt(huntId, panelEl, onUpdate, opts = {}) {
    const h = STEED_HUNTS.find(x => x.id === huntId);
    if (!h) return;
    const reqSteed = huntId === 'hunt_hopper' ? ['hopper', 'maglev'] : huntId === 'hunt_pogo' ? ['pogo', 'maglev'] : ['mower'];
    const sci = huntId === 'hunt_mower' ? 'b' : 'p';
    const guild = huntId === 'hunt_mower' ? 'bio' : 'phys';
    const coins = huntId === 'hunt_hopper' ? 180 : huntId === 'hunt_pogo' ? 140 : 130;
    const s = load();
    const hasSteed = !!opts.preview || reqSteed.some(id => (s.steeds || []).includes(id));
    const stSpr = (typeof BV_STUDIO !== 'undefined' && BV_STUDIO.steedSprite) ? BV_STUDIO.steedSprite(reqSteed[0]) : '';
    const startHunt = () => {
      if (!panelEl) return;
      panelEl.hidden = false;
      const seenIds = new Set();
      let qs = pickQs(sci, 2, seenIds), step = 0, done = false, outMsg = '';
      qs.forEach(x => { if (x && x.raw && x.raw.id) seenIds.add(x.raw.id); });
      function draw() {
        const q = qs[step];
        panelEl.innerHTML = `<div style="background:#1c1917;color:#fff;border-bottom:3px solid ${h.col};padding:12px 14px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <b style="color:#facc15;font-size:15px">🐎 ${h.title}${!done ? ` · Stop ${step + 1} of 2` : ''}</b>
            <button type="button" id="shClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #fff;background:#292524;color:#fff;cursor:pointer">✕ Close</button>
          </div>
          ${done ? `<div style="padding:10px;background:#14532d;border:2px solid #22c55e;font-size:13.5px"><b>🏆 STEED EXPEDITION COMPLETE!</b><div style="margin-top:4px;color:#bbf7d0">${outMsg}</div></div>`
            : `<div style="font-size:12px;color:#fde68a;margin-bottom:6px">📍 ${h.stops}</div>
               ${q.fig ? `<div style="background:#fff;color:#111;padding:6px;border-radius:4px;margin-bottom:6px">${q.fig}</div>` : ''}
               <div style="font-size:14.5px;font-weight:700;margin-bottom:7px">${q.q}</div>
               <div style="display:grid;gap:6px">${q.opts.map((o, i) => `<button type="button" data-sha="${i}" style="text-align:left;padding:7px 10px;font:700 13px Barlow;border:2px solid ${h.col};background:#292524;color:#fff;cursor:pointer">${o.text}</button>`).join('')}</div>
               <div id="shFb" style="margin-top:6px;font-size:12.5px;font-weight:700;color:#fca5a5"></div>`}
        </div>`;
        const cl = panelEl.querySelector('#shClose'); if (cl) cl.onclick = () => { panelEl.hidden = true; };
        panelEl.querySelectorAll('[data-sha]').forEach(btn => btn.onclick = () => {
          if (done) return;
          if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
            const fb = panelEl.querySelector('#shFb'); if (fb) fb.textContent = '🔒 View-only mode — reconnect to save progress.'; return;
          }
          const picked = q.opts[+btn.dataset.sha];
          recordSpecQ(q, !!(picked && picked.ok));
          if (picked && picked.ok) {
            step++;
            if (step >= 2) {
              done = true;
              const cur = load();
              if (!cur.questsDone.includes(huntId)) { cur.questsDone.push(huntId); save(cur); }
              if (typeof BL_SYS !== 'undefined') {
                const aw = BL_SYS.award({ coins, sci: guild, rep: 40, onceKey: 'steedhunt:' + huntId, permanent: true });
                outMsg = aw.ok ? `Secret caches cracked open! +${aw.coins}c & +${aw.rep} ${guild.toUpperCase()} Rep${aw.rankedUp || ''}!` : 'Expedition already cleared!';
              }
              if (onUpdate) onUpdate();
            }
            draw();
          } else {
            panelEl.querySelectorAll('[data-sha]').forEach(x => { x.disabled = true; x.style.opacity = '0.45'; });
            const fb = panelEl.querySelector('#shFb');
            if (fb) {
              fb.innerHTML = `Not quite! ${q.x ? '<span style="color:#e2e8f0">' + q.x + '</span> ' : ''}<button type="button" id="shRetry" style="margin-left:6px;padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#facc15;color:#111;cursor:pointer">Try fresh question →</button>`;
              const rt = panelEl.querySelector('#shRetry');
              if (rt) rt.onclick = () => { const nq = pickQs(sci, 1, seenIds)[0]; if (nq && nq.raw && nq.raw.id) seenIds.add(nq.raw.id); qs[step] = nq; draw(); };
            }
          }
        });
      }
      draw();
    };
    if (typeof ADV !== 'undefined' && ADV.storyPopup) {
      const huntPanel = huntId === 'hunt_hopper'
        ? '/img/breadventure/px-comic-04-panel.webp?v=20261215b'
        : huntId === 'hunt_pogo'
          ? '/img/breadventure/px-comic-12-panel.webp?v=20261215b'
          : '/img/breadventure/px-comic-05-panel.webp?v=20261215b';
      ADV.storyPopup({
        kicker: `Mounted Expedition · ${h.steed}`,
        title: h.title,
        theme: 'day',
        panel: huntPanel,
        speaker: `Required Mount: ${h.steed}`,
        portrait: stSpr,
        badge: hasSteed ? `✓ MOUNT READY · ${h.reward}` : `🔒 BUY ${h.steed} AT LAB CITY MALL FIRST`,
        body: `<p>${h.desc}</p><p style="font-size:12.5px;color:#52525b"><b>Hidden Targets:</b> ${h.stops}</p>`,
        btn: hasSteed && panelEl ? `▶ Launch 2-Stop Expedition (+${coins}c) →` : 'Close',
        onAction: hasSteed && panelEl ? startHunt : undefined,
        secondaryBtn: hasSteed && panelEl ? 'Later' : ''
      });
    } else if (hasSteed) startHunt();
  }

  /* ==================== PLAYABLE NPC: THE 90-MINUTE INVIGILATOR (TEA-BREAK DESK 27,5) ==================== */
  function openInvigilatorNpc(panelEl, onUpdate) {
    const s = load();
    const calmed = (s.bossesDefeated || []).includes('timer90');
    const port = (typeof BV_STUDIO !== 'undefined' && BV_STUDIO.resolve) ? ((BV_STUDIO.resolve('npc', 'npc_invigilator')[0] || {}).src || '') : '';
    const startCheck = () => {
      if (!panelEl) return;
      panelEl.hidden = false;
      const seenIds = new Set();
      let q = pickQs('p', 1, seenIds)[0], done = false, outMsg = '';
      if (q && q.raw && q.raw.id) seenIds.add(q.raw.id);
      function draw() {
        panelEl.innerHTML = `<div style="background:#1c1917;color:#fef9c3;border-bottom:3px solid #d97706;padding:12px 14px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <b style="color:#facc15;font-size:15px">⏳ The 90-Minute Invigilator · Stress-Free Tea-Break Check</b>
            <button type="button" id="invClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #fff;background:#292524;color:#fff;cursor:pointer">✕ Close</button>
          </div>
          ${done ? `<div style="padding:10px;background:#14532d;border:2px solid #22c55e;font-size:13.5px;color:#fff"><b>☕ TOP MARKS — ZERO EXAM PANIC!</b><div style="margin-top:4px;color:#bbf7d0">${outMsg}</div></div>`
            : `${q.fig ? `<div style="background:#fff;color:#111;padding:6px;border-radius:4px;margin-bottom:6px">${q.fig}</div>` : ''}
               <div style="font-size:14.5px;font-weight:700;margin-bottom:7px;color:#fff">${q.q}</div>
               <div style="display:grid;gap:6px">${q.opts.map((o, i) => `<button type="button" data-inva="${i}" style="text-align:left;padding:7px 10px;font:700 13px Barlow;border:2px solid #d97706;background:#292524;color:#fff;cursor:pointer">${o.text}</button>`).join('')}</div>
               <div id="invFb" style="margin-top:6px;font-size:12.5px;font-weight:700;color:#fca5a5"></div>`}
        </div>`;
        const cl = panelEl.querySelector('#invClose'); if (cl) cl.onclick = () => { panelEl.hidden = true; };
        panelEl.querySelectorAll('[data-inva]').forEach(btn => btn.onclick = () => {
          if (done) return;
          if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
            const fb = panelEl.querySelector('#invFb'); if (fb) fb.textContent = '🔒 View-only mode — reconnect to save progress.'; return;
          }
          const picked = q.opts[+btn.dataset.inva];
          recordSpecQ(q, !!(picked && picked.ok));
          if (picked && picked.ok) {
            done = true;
            markQuestDone('npc_invigilator');
            if (typeof BL_SYS !== 'undefined') {
              const aw = BL_SYS.award({ coins: 30, sci: 'rote', rep: 15, onceKey: 'npc_invigilator' });
              outMsg = aw.ok ? `The Invigilator flips his hourglass sideways and hands you a Hobnob biscuit! +${aw.coins}c & +${aw.rep} Crammer's Rep${aw.rankedUp || ''}!` : 'Already had your daily Tea-Break Check — have another biscuit on the house!';
            }
            draw(); if (onUpdate) onUpdate();
          } else {
            panelEl.querySelectorAll('[data-inva]').forEach(x => { x.disabled = true; x.style.opacity = '0.45'; });
            const fb = panelEl.querySelector('#invFb');
            if (fb) {
              fb.innerHTML = `No red ink! Take a breath: ${q.x ? '<span style="color:#e2e8f0">' + q.x + '</span> ' : ''}<button type="button" id="invRetry" style="margin-left:6px;padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#facc15;color:#111;cursor:pointer">Try fresh question →</button>`;
              const rt = panelEl.querySelector('#invRetry');
              if (rt) rt.onclick = () => { q = pickQs('p', 1, seenIds)[0]; if (q.raw && q.raw.id) seenIds.add(q.raw.id); draw(); };
            }
          }
        });
      }
      draw();
    };
    if (typeof ADV !== 'undefined' && ADV.storyPopup) {
      ADV.storyPopup({
        kicker: 'The Beige Exam Hall Courtyard · (27,5)',
        title: calmed ? 'The 90-Minute Invigilator (On Tea Break!)' : 'The 90-Minute Invigilator',
        theme: calmed ? 'empathy' : 'clue',
        panel: '/img/breadventure/px-boss-invigilator.webp?v=20261216c',
        speaker: calmed ? 'The Invigilator · Retired Stopwatch Fan' : 'The 90-Minute Invigilator · Crammer\'s Guild',
        portrait: port,
        badge: calmed ? '☕ OFF-DUTY TEA BREAK · DAILY +30c & +15 CRAMMER\'S REP' : '⏳ TRANSPARENT PENCIL CASE CHECK · DAILY +30c',
        body: calmed
          ? `<p>The hourglass-headed tweed gentleman waves cheerfully from his little mahogany tea desk, his red stopwatch switched firmly off beside a plate of digestive biscuits.</p><p><i>“Ah, my favourite student! Tea? Biscuit? Turns out understanding Physics beats panicking about 90-minute bells every single time. Fancy a completely stress-free 1-question refresher?”</i></p>`
          : `<p>An impeccably tailored tweed figure with a giant brass-and-wood hourglass for a head paces nervously outside the Beige Exam Hall, squinting at a glowing red stopwatch.</p><p><i>“SHHH! Eyes on your own hexagon! Ensure your pencil case is transparent and your water bottle has no label! …Wait — is that a Hobnob? Answer ONE quick Physics check to prove you actually understand the topic, not just rote flashcards!”</i></p>`,
        choices: [
          { label: '⏳ “Why is your head a giant wooden hourglass?”', reply: '<b>The Invigilator:</b> <i>“Year 0 side-effect! Lord Rote ordered a timekeeping automaton that could never run 4 minutes early like those dreadful 97 cm Clockfields pendulums. I do get terrible sand-headaches when I nod too fast.”</i>' },
          { label: '🍪 “Are biscuits permitted inside the Beige Exam Hall?”', reply: '<b>The Invigilator:</b> <i>“Officially? Section 14-C forbids audible crunching. Unofficially? Dunking a Hobnob in tea reduces acoustic amplitude to 0 dB — pure wave physics!”</i>' }
        ],
        btn: panelEl ? '☕ Take Stress-Free Tea-Break Check (+30c) →' : 'Close',
        onAction: panelEl ? startCheck : undefined,
        secondaryBtn: panelEl ? 'Back to Courtyard' : ''
      });
    } else startCheck();
  }

  return { CHAINS, QUEST_CATEGORIES, MUSEUM_BUNDLES, WEATHER_QUESTS, GUILD_ARCS, STEED_HUNTS, SPECIAL_ORDERS, ALL_14_NOTES, NOTE_BIOMES, NOTE_COMICS, renderNoteComic, DILEMMAS, BOSS_INFO, DEN_INFO, CITY_GATES, CITY_BUILDINGS, FOUR_CORNERS, STREET_CITIZENS, load, save, isSecondLab, openChains, openMuseumBundles, openSnellEncounter, openWeatherQuest, openGuildArc, openSteedHunt, openInvigilatorNpc, openBoss, openDen, openRoamer, openFirstLab, openNoticeboard, openCityGate, openLandmark, openQuests, openVanceAmbush, openCakeConfrontation, openGogglesWalkout, openHarkChallenge, openNotePopup, openSecondLabPlaque, openCrumbmawFinale, openStreetChatter, openDoorwayAudit, openProctorMargin };
})();
