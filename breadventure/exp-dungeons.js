/* Breadventure Land — Phase 3: Dungeons v2 (3-Node Floors), 5 Zone Micro-Shops, Roadside Oddities & Sticky Notes
   100% Edexcel IGCSE Double Award (4SD0). Pulls live questions directly from window.QUESTIONS when available. */
const BL_DUN = (() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nuc = h => String(h || '').replace(/<span class="nuc"><sup>(.*?)<\/sup><sub>(.*?)<\/sub>/g, '<span class="nuc"><span class="ns"><i>$1</i><i>$2</i></span>');

  /* ==================== DUNGEONS V2 (3-NODE FLOOR LOOP) ==================== */
  const DUNGEONS = {
    seedvault: {
      id: 'seedvault', name: 'The Dormant Seed Vault', zone: 'Deep Fungal Woods', sci: 'b', coins: 60, drop: 'sporeboots', reward: '+60 coins · Mycelium Spore-Stompers · Unlocks Underworld Shortcut 1!',
      unlockQuest: 'uw1',
      choice: {
        title: 'Node 2 · The Humid Control Console',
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
      choice: {
        title: 'Node 2 · The Giant Plastic Label',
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
      choice: {
        title: 'Node 2 · The Frozen Returns Slot',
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
      choice: {
        title: 'Node 2 · The Squeaky Floorboard',
        prompt: 'A Silent Invigilator glides past row 4. A Rogue Highlighted Paragraph (every single word neon yellow) blocks the aisle.',
        opts: [
          { lbl: 'Show your working neatly on scrap paper', out: 'The Invigilator gives a microscopic nod of approval and steps aside (+20 bonus coins!).', bonusCoins: 20 },
          { lbl: 'Tiptoe strictly 3 cm inside the pink margin', out: 'The Margin Gremlin has zero grounds to complain — you spot Sticky Note #14 (+10 bonus coins!).', bonusCoins: 10, note: 14 }
        ]
      }
    },
    obsidian: {
      id: 'obsidian', name: 'Obsidian Smugglers\' Tunnel', zone: 'Crags ↔ The Syllabus', sci: 'c', coins: 75, drop: 'flamegoggles', reward: '+75 coins · Flame-Test Goggles · Bypasses Gate 8 Turnstile!',
      unlockQuest: 'obsidian',
      choice: {
        title: 'Node 2 · The Smugglers\' Kettle',
        prompt: 'An antique copper lab tunnel bends under the Obsidian Wall. Someone left a thermos of suspiciously hot tea beside a sign: "NO CANDIDATE NUMBERS REQUIRED."',
        opts: [
          { lbl: 'Check the tunnel ventilation first', out: 'Smart lab safety! You spot a concealed lever that opens the northern exit hatch (+15 bonus coins!).', bonusCoins: 15 },
          { lbl: 'Leave a polite thank-you note for the smugglers', out: 'You find 20 bonus coins taped under the saucer and breeze through to the Vault!', bonusCoins: 20 }
        ]
      }
    },
    faultline: {
      id: 'faultline', name: 'The Fault-Line Passage', zone: 'Clockfields ↔ Prism Peaks', sci: 'p', coins: 75, drop: 'permgloves', reward: '+75 coins · Gloves of Selective Permeability · Bypasses Gate 6!',
      unlockQuest: 'faultline',
      choice: {
        title: 'Node 2 · The Crystal Echo Chamber',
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
      choice: {
        title: 'Node 2 · The Jammed Brass Capsule',
        prompt: 'A 1,000-year-old brass message canister is wedged halfway down the tube, rattling with acoustic echoes from the canyon beyond.',
        opts: [
          { lbl: 'Release the pressure valve slowly', out: 'The canister pops loose with a crisp whoosh — inside is a vintage First-Lab stamp (+20 bonus coins!).', bonusCoins: 20 },
          { lbl: 'Tap it gently with a rubber bung', out: 'It slides cleanly down the greased brass pipe, revealing Sticky Note #13 (+10 bonus coins)!', bonusCoins: 10, note: 13 }
        ]
      }
    }
  };

  /* ==================== 5 WEIRD ZONE MICRO-SHOPS (REAL GAMEPLAY EFFECTS!) ==================== */
  const SHOPS = {
    sal: {
      name: 'Tide-Watcher Sal\'s Brine Barrel', zone: 'Osmosis Fjord', npc: 'Tide-Watcher Sal',
      line: '"You look a bit dilute today, kid. Fancy something concentrated?"',
      stock: [
        { id: 'turgid', name: 'Pure-Water Turgid Tonic', cost: 20, desc: 'Restores +8 HP immediately by osmosis (B2d) & +1 Bonus Move!' },
        { id: 'wax', name: 'Salt-Spray Poncho Wax', cost: 30, desc: 'Protects against Alkali Flats mist & grants +10 Bio Rep!' }
      ]
    },
    tock: {
      name: 'Tock\'s Steed Tuning Bench', zone: 'Clockwork Clockfields', npc: 'Tock the Horologist',
      line: '"Tick-tock! Every wonky shopping-trolley wheel is just a pendulum out of phase."',
      stock: [
        { id: 'grease', name: 'Brass Bearing Grease', cost: 35, desc: '+2 immediate Bonus Moves + +1 Steed move tomorrow!' },
        { id: 'spring', name: 'Hooke\'s Calibration Spring', cost: 40, desc: '+15 Newtonians Rep & tunes your Steed (+1 Move now)!' }
      ]
    },
    bookdrop: {
      name: 'The Overdue Book-Drop', zone: 'Sublimation Crags', npc: 'The Librarian\'s Chute',
      line: '"Return one stray charm; receive something equally questionable."',
      stock: [
        { id: 'mystcharm', name: 'Mystery Pencil Case Charm', cost: 25, desc: 'Unlocks 1 random unowned Pencil Case Charm (or +20 Rep if all owned)!' },
        { id: 'footnote', name: 'First-Lab Safety Footnote', cost: 20, desc: 'Uncovers 1 locked First-Lab Sticky Note in your Archive!' }
      ]
    },
    kiln: {
      name: 'The Salt-Pan Kiln Forge', zone: 'Copper Sulphate Shallows', npc: 'Salty Pete',
      line: '"Keep your copper sulphate dry, friend, or the Pentahydrate\'ll have it!"',
      stock: [
        { id: 'rations', name: 'Dehydrated Travel Rations', cost: 20, desc: 'Restores +6 HP & +1 Bonus Move!' },
        { id: 'anhydrous', name: 'Anhydrous Dust Pouch', cost: 30, desc: 'Weakens your next Chem/Water Boss by −1 HP right away!' }
      ]
    },
    distilla: {
      name: 'Distilla\'s Fractional Espresso Café', zone: 'Shallows / Oil-Fields', npc: 'Distilla the Barista-Alchemist',
      line: '"Short-chain light roast at the top of the column; thick bitumen hot chocolate at the bottom!"',
      stock: [
        { id: 'espresso', name: 'Top-Fraction Espresso (C4b)', cost: 25, desc: '+4 Mana & +1 Bonus Move immediately!' },
        { id: 'mocha', name: 'Bitumen Mocha', cost: 30, desc: 'Boss Armour Buff: absorbs your next wrong answer in a Boss fight!' }
      ]
    }
  };

  /* ==================== INTERACTIVE ROADSIDE ODDITIES ==================== */
  const ODDITIES = {
    bench: {
      title: 'The Suspiciously Warm Bench',
      text: 'A stone bench outside Lab City radiating gentle heat. A brass plaque says: "High specific heat capacity. Still warm from last Tuesday."',
      opts: [
        { lbl: 'Sit for 5 minutes and absorb infrared', out: 'Delightfully cosy! You gain +2 Mana and feel oddly prepared for P4b.', mana: 2, coins: 0 },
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
      text: 'In the Upside-Down Orchard, a checkered cloth is pinned down with bricks while cucumber sandwiches hover peacefully two metres overhead.',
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
        { lbl: 'Answer "3 Tall : 1 Dwarf (TT, Tt, Tt, tt)"', out: 'Skipper Mendel beams! "Spot-on B5b Punnett square!" He tosses you a pouch of 15 coins & +1 Bonus Move!', coins: 15, moves: 1 },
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
    '#5 (The Old Mini Greenhouse): "Just a small terracotta windowsill herb box for B2f photosynthesis trials. Should never grow taller than 30 cm unless the First-Lab nutrient line ruptures."',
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
    if (pool.length >= count) {
      const copy = pool.slice();
      for (let i = 0; i < count; i++) chosen.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
    } else {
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
    seedvault:  { bg: '#052e16', wall: '#16a34a', acc: '#86efac', exit: 'UW Shortcut 1' },
    terracotta: { bg: '#29150c', wall: '#c2410c', acc: '#86efac', exit: 'Guard Cell Pass' },
    overdue:    { bg: '#0c2742', wall: '#0284c7', acc: '#bae6fd', exit: 'Librarian Receipt' },
    resit:      { bg: '#1e293b', wall: '#64748b', acc: '#facc15', exit: 'Margin Pass' },
    obsidian:   { bg: '#1e1b2e', wall: '#7c3aed', acc: '#c4b5fd', exit: 'Bypass Gate 8' },
    faultline:  { bg: '#2e1065', wall: '#a855f7', acc: '#fde047', exit: 'Bypass Gate 6' },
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
    const tag = preview ? `3-NODE LOOP · ${th.exit.toUpperCase()}` : `NODE ${Math.min(3, stepNow + 1)} OF 3 · ${th.exit.toUpperCase()}`;
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="display:block;width:100%;max-width:520px;height:auto;border:2px solid #111;border-radius:4px;margin:4px 0 8px;background:${th.bg}" role="img" aria-label="3-node dungeon map for ${esc(d.name)}">`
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

  function openDungeon(id, panelEl, onComplete) {
    const d = DUNGEONS[id]; if (!d || !panelEl) return;
    panelEl.hidden = false;
    const seenIds = new Set();
    const qs = pickQuestions(d.sci, 2);
    qs.forEach(x => { if (x.raw && x.raw.id) seenIds.add(x.raw.id); });
    const st0 = typeof BL_SYS !== 'undefined' ? BL_SYS.load() : {};
    const hasRubber = (st0.charms || []).includes('rubber');
    const hasWoodlouse = (st0.steeds || []).includes('woodlouse');
    const hasEnzyme = st0.activeClass === 'enzyme';
    let step = 0, qIdx = 0, choiceOut = '', rewardSummary = '', shieldLeft = (hasRubber ? 1 : 0) + (hasWoodlouse ? 1 : 0) + (hasEnzyme ? 1 : 0);

    function draw() {
      const bar = `<div style="display:flex;gap:5px;margin-bottom:8px;font:800 11.5px Barlow;text-transform:uppercase">
        <span style="padding:3px 7px;border:1.5px solid #111;background:${step === 0 ? '#facc15' : '#dcfce7'}">1. Science Challenge</span>
        <span style="padding:3px 7px;border:1.5px solid #111;background:${step === 1 ? '#facc15' : step > 1 ? '#dcfce7' : '#e5e7eb'}">2. Weird Choice Room</span>
        <span style="padding:3px 7px;border:1.5px solid #111;background:${step === 2 ? '#facc15' : '#e5e7eb'}">3. Vault &amp; Shortcut</span>
      </div>`;
      let body = '';
      if (step === 0) {
        const q = qs[qIdx];
        const shieldSrc = [hasWoodlouse && 'Woodlouse', hasRubber && 'Rubber', hasEnzyme && 'Enzyme'].filter(Boolean).join('+');
        body = `${q.fig ? `<div style="margin-bottom:6px">${q.fig}</div>` : ''}<div style="font-size:15px;font-weight:700;margin-bottom:8px">Q${qIdx + 1}/2: ${q.q}${shieldLeft > 0 ? ` <span style="font-size:11.5px;background:#fef9c3;border:1px solid #ca8a04;padding:1px 5px">🛡️ ${shieldLeft} Mistake Shield${shieldLeft > 1 ? 's' : ''}${shieldSrc ? ` (${shieldSrc})` : ''}</span>` : ''}</div>
          <div style="display:grid;gap:6px">${q.opts.map((opt, i) => `<button type="button" data-ans="${i}" style="text-align:left;padding:7px 10px;font:700 13.5px Barlow;border:2px solid #111;background:#fff;cursor:pointer">${opt.text}</button>`).join('')}</div>
          <div id="dunFeedback" style="margin-top:6px;font-size:13px;font-weight:700"></div>`;
      } else if (step === 1) {
        body = `<div style="font-size:15px;font-weight:800;margin-bottom:4px">${d.choice.title}</div>
          <p style="font-size:13.5px;margin-bottom:8px">${d.choice.prompt}</p>
          <div style="display:grid;gap:6px">${d.choice.opts.map((o, i) => `<button type="button" data-ch="${i}" style="text-align:left;padding:7px 10px;font:700 13px Barlow;border:2px solid #111;background:#fffdf5;cursor:pointer">▸ ${o.lbl}</button>`).join('')}</div>`;
      } else {
        body = `<div style="padding:10px;background:#dcfce7;border:2px solid #16a34a;margin-bottom:8px">
          <b>🏆 DUNGEON CLEARED: ${d.name}!</b><div style="font-size:13.5px;margin-top:4px">${choiceOut}</div>
          <div style="font-size:13.5px;font-weight:800;color:#14532d;margin-top:6px">${rewardSummary || d.reward}</div>
        </div>
        <button type="button" id="dunDoneBtn" style="padding:6px 12px;font:800 13px Barlow;border:2px solid #111;background:#facc15;cursor:pointer">Claim &amp; Return to Map →</button>`;
      }

      panelEl.innerHTML = `<div style="background:#f6f4ee;color:#111;border-bottom:2px solid #111;padding:11px 14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <b>🚪 Dungeons v2 · ${d.name} (${d.zone})</b>
          <button type="button" id="dunCloseBtn" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Exit</button>
        </div>
        ${dungeonSVG(id, step)}${bar}${body}
      </div>`;

      const dcBtn = panelEl.querySelector('#dunCloseBtn');
      if (dcBtn) dcBtn.onclick = () => { panelEl.hidden = true; };
      panelEl.querySelectorAll('[data-ans]').forEach(b => b.onclick = () => {
        const q = qs[qIdx], picked = q.opts[+b.dataset.ans];
        const fb = panelEl.querySelector('#dunFeedback');
        if (!q.recorded && q.raw && q.raw.id && typeof QE !== 'undefined' && QE.recordAnswer) {
          q.recorded = true;
          try { QE.recordAnswer(q.raw, !!(picked && picked.ok)); if (QE.save) QE.save(); } catch (e) {}
        }
        if (picked && picked.ok) {
          qIdx++;
          if (qIdx >= qs.length) { step = 1; draw(); } else draw();
        } else if (shieldLeft > 0) {
          shieldLeft--;
          b.disabled = true; b.style.opacity = '0.4';
          if (fb) { fb.style.color = '#b45309'; fb.innerHTML = '🛡️ Mistake erased! Pick again.' + (q.x ? ' Hint: ' + q.x : ''); }
        } else {
          panelEl.querySelectorAll('[data-ans]').forEach(x => { x.disabled = true; x.style.opacity = '0.5'; });
          if (fb) {
            fb.style.color = '#dc2626';
            fb.innerHTML = `Not quite! ${q.x ? '<span style="color:#111">' + q.x + '</span> ' : ''}<button type="button" id="dunNextQ" style="margin-left:6px;padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#fde047;cursor:pointer">Try a fresh question →</button>`;
            const nq = panelEl.querySelector('#dunNextQ');
            if (nq) nq.onclick = () => {
              const fresh = pickQuestions(d.sci, 1, seenIds)[0];
              if (fresh.raw && fresh.raw.id) seenIds.add(fresh.raw.id);
              qs[qIdx] = fresh;
              draw();
            };
          }
        }
      });
      panelEl.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => {
        const chosen = d.choice.opts[+b.dataset.ch];
        choiceOut = chosen.out;
        step = 2;
        if (typeof BL_SYS !== 'undefined') {
          const st = BL_SYS.load();
          let dirty = false;
          if (!st.questsDone.includes(d.unlockQuest)) { st.questsDone.push(d.unlockQuest); dirty = true; }
          if (chosen.note && !(st.notesFound || []).includes(chosen.note)) {
            st.notesFound = (st.notesFound || []).concat(chosen.note); dirty = true;
            if (typeof BL_END !== 'undefined' && BL_END.openNotePopup) setTimeout(() => BL_END.openNotePopup(chosen.note, true), 60);
          }
          if (dirty) BL_SYS.save(st);
          const sciKey = d.repGuild || (d.sci === 'b' ? 'bio' : d.sci === 'c' ? 'chem' : 'phys');
          const totalCoins = (d.coins || 60) + (chosen.bonusCoins || 0);
          const aw = BL_SYS.award({ coins: totalCoins, sci: sciKey, rep: 25, onceKey: 'dun:' + d.id });
          const dr = d.drop && BL_SYS.grantWearable ? BL_SYS.grantWearable(d.drop) : null;
          const dropTxt = dr && dr.ok ? (dr.already ? ` · 🎒 ${dr.name} (already in Wardrobe)` : ` · 🎁 Wardrobe Drop: ${dr.name}!`) : '';
          rewardSummary = (aw.ok
            ? `Claimed: +${aw.coins}c & +${aw.rep} ${sciKey.toUpperCase()} Rep${aw.rankedUp || ''}!`
            : 'Daily dungeon coin reward already claimed today (shortcut stays unlocked!).') + dropTxt;
        }
        draw();
        if (onComplete) onComplete(d);
      });
      const doneBtn = panelEl.querySelector('#dunDoneBtn');
      if (doneBtn) doneBtn.onclick = () => { panelEl.hidden = true; };
    }
    draw();
  }

  function openShop(id, panelEl, onUpdate) {
    const sh = SHOPS[id]; if (!sh || !panelEl) return;
    panelEl.hidden = false;
    function drawShop(msg, err) {
      const curSt = typeof BL_SYS !== 'undefined' ? BL_SYS.load() : {};
      const buffs = curSt.shopBuffs || {};
      const oneTimeBuffs = new Set(['wax', 'grease', 'anhydrous', 'mocha']);
      panelEl.innerHTML = `<div style="background:#fffdf5;color:#111;border-bottom:2px solid #111;padding:11px 14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
          <b>🛍️ ${sh.name} (${sh.zone})</b>
          <button type="button" id="shCloseBtn" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Close</button>
        </div>
        <div style="font-size:13px;font-style:italic;color:#52525b;margin-bottom:8px">${sh.npc}: ${sh.line}</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px">${sh.stock.map((it, i) => {
          const active = oneTimeBuffs.has(it.id) && !!buffs[it.id];
          return `<div style="border:1.5px solid #111;padding:7px 9px;background:${active ? '#dcfce7' : '#fff'}">
            <b>${it.name}</b> <span style="font-size:12px;color:#b45309;font-weight:800">${it.cost}c</span>
            <div style="font-size:12px;color:#52525b;margin:2px 0 6px">${it.desc}</div>
            <button type="button" data-buy="${i}" ${active ? 'disabled' : ''} style="padding:4px 8px;font:700 12px Barlow;border:1.5px solid #111;background:${active ? '#16a34a' : '#fde047'};color:${active ? '#fff' : '#111'};cursor:${active ? 'default' : 'pointer'}">${active ? 'Active Buff ✓' : `Buy (${it.cost}c)`}</button>
          </div>`;
        }).join('')}</div>
        <div id="shOut" style="margin-top:6px;font-size:13px;font-weight:700;color:${err ? '#dc2626' : '#15803d'}">${msg || ''}</div>
      </div>`;
      const sc = panelEl.querySelector('#shCloseBtn');
      if (sc) sc.onclick = () => { panelEl.hidden = true; };
      panelEl.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
        const it = sh.stock[+b.dataset.buy];
        if (!it) return;
        if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) {
          drawShop('🔒 View-only mode (offline or open in another tab) — reconnect to buy items.', true);
          return;
        }
        const checkS = typeof BL_SYS !== 'undefined' ? BL_SYS.load() : {};
        if (oneTimeBuffs.has(it.id) && checkS.shopBuffs && checkS.shopBuffs[it.id]) {
          drawShop(`${it.name} is already active! Use it before buying another.`, true);
          return;
        }
        if (typeof BL_SYS !== 'undefined' && !BL_SYS.spendCoins(it.cost)) {
          drawShop(`Not enough coins! Need ${it.cost}c (you have ${BL_SYS.getCoins()}c).`, true);
          return;
        }
        let eff = it.desc;
        if (typeof BL_SYS !== 'undefined') {
          const s = BL_SYS.load();
          s.shopBuffs = s.shopBuffs || {};
          if (it.id === 'turgid' || it.id === 'rations') {
            if (typeof ADV !== 'undefined' && ADV.S && typeof ADV.S.health === 'number') {
              const cap = (ADV.stats && ADV.stats().hp) || 30, delta = it.id === 'turgid' ? 8 : 6;
              ADV.S.health = Math.min(cap, ADV.S.health + delta);
              try { if (ADV.save) ADV.save(); } catch (e) {}
              try { if (typeof BL !== 'undefined' && BL.uid && BL.saveMine) Promise.resolve(BL.saveMine({ health: ADV.S.health }, { healthDelta: delta, healthCap: cap })).then(() => { if (window.BL_SYNC_SAVED) window.BL_SYNC_SAVED(); }).catch(() => {}); } catch (e) {}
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
              eff = `Uncovered First-Lab Sticky Note #${n} in your Chains & 14 Notes archive!`;
              if (typeof BL_END !== 'undefined' && BL_END.openNotePopup) setTimeout(() => BL_END.openNotePopup(n, true), 60);
            } else {
              BL_SYS.award({ sci: 'phys', rep: 15 });
              eff = 'All 14 Sticky Notes already found — gained +15 Rep!';
            }
          } else if (it.id === 'anhydrous') {
            s.shopBuffs.anhydrous = true; BL_SYS.save(s);
            eff = 'Equipped! Your next Chem/Water Boss starts with −1 HP!';
          } else if (it.id === 'espresso') {
            if (typeof ADV !== 'undefined' && ADV.S && typeof ADV.S.mana === 'number') {
              const cap = (ADV.stats && ADV.stats().mana) || 20;
              ADV.S.mana = Math.min(cap, ADV.S.mana + 4);
              try { if (ADV.save) ADV.save(); } catch (e) {}
              try { if (typeof BL !== 'undefined' && BL.uid && BL.saveMine) Promise.resolve(BL.saveMine({ mana: ADV.S.mana })).then(() => { if (window.BL_SYNC_SAVED) window.BL_SYNC_SAVED(); }).catch(() => {}); } catch (e) {}
            }
            BL_SYS.addMoves(1);
            eff = `+4 Mana & +1 Bonus Move (total ${BL_SYS.getMoves()})!`;
          } else if (it.id === 'mocha') {
            s.shopBuffs.mocha = true; BL_SYS.save(s);
            eff = 'Equipped! Absorbs your next wrong answer in a Zone Boss fight!';
          }
        }
        drawShop(`✓ Bought ${it.name} for ${it.cost}c! ${eff}`, false);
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
        <b>❓ Roadside Oddity · ${o.title}</b>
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
            try { if (typeof BL !== 'undefined' && BL.uid && BL.saveMine) Promise.resolve(BL.saveMine({ health: ADV.S.health }, { healthDelta: op.hp, healthCap: cap })).then(() => { if (window.BL_SYNC_SAVED) window.BL_SYNC_SAVED(); }).catch(() => {}); } catch (e) {}
            bits.push(`+${op.hp} HP`);
          }
          if (op.mana && typeof ADV !== 'undefined' && ADV.S && typeof ADV.S.mana === 'number') {
            const cap = (ADV.stats && ADV.stats().mana) || 20;
            ADV.S.mana = Math.min(cap, ADV.S.mana + op.mana);
            try { if (ADV.save) ADV.save(); } catch (e) {}
            try { if (typeof BL !== 'undefined' && BL.uid && BL.saveMine) Promise.resolve(BL.saveMine({ mana: ADV.S.mana })).then(() => { if (window.BL_SYNC_SAVED) window.BL_SYNC_SAVED(); }).catch(() => {}); } catch (e) {}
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
        <b>📜 First-Lab Sticky Notes &amp; Multi-Zone Quest Chains</b>
        <button type="button" id="ntCloseBtn" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Close</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:7px">
        ${STICKY_NOTES.map(n => `<div style="background:#fef9c3;border:1.5px solid #ca8a04;padding:7px 9px;font-size:12.5px">${n}</div>`).join('')}
      </div>
    </div>`;
    const nc = panelEl.querySelector('#ntCloseBtn');
    if (nc) nc.onclick = () => { panelEl.hidden = true; };
  }

  return { DUNGEONS, SHOPS, ODDITIES, STICKY_NOTES, dungeonSVG, openDungeon, openShop, openOddity, openNotes };
})();
