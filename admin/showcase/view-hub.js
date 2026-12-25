/* Breadventure Land Showcase View — Hub & Active Decisions (?view=hub)
   HARD RULE: Show every single item literally right next to its Keep / Tweak / Cut buttons! */
window.SC_VIEWS = window.SC_VIEWS || {};
window.SC_VIEWS.hub = function() {
  const { hasExp, bosses, renderGamePopupPreview, rvVoteBlock, secNoteBlock } = window.SC;
  const B = window.SC.createBuilder();
  const { addGroup, sec } = B;

  const totalTreeNodes = typeof CBSQuestTree !== 'undefined' && CBSQuestTree.TREE_MASTER
    ? CBSQuestTree.TREE_MASTER.nodes.length : 43;
  const totalFloating = typeof CBSQuestTree !== 'undefined' ? CBSQuestTree.FLOATING_BUBBLES.length : 43;
  const totalChains = hasExp && BL_END.CHAINS ? BL_END.CHAINS.length : 9;
  const totalBounties = hasExp && BL_EXP.NOTICE_POOL ? BL_EXP.NOTICE_POOL.length : 12;
  const totalBosses = bosses.length + 1 + (hasExp ? Object.keys(BL_END.BOSS_INFO).length : 10);
  const totalPois = hasExp ? BL_EXP.POIS.length : 74;
  const totalSubPlaces = hasExp && BL_EXP.SUB_PLACES ? BL_EXP.SUB_PLACES.length : 60;
  const dunList = hasExp && typeof BL_DUN !== 'undefined' && BL_DUN.DUNGEONS ? Object.values(BL_DUN.DUNGEONS) : [];

  const VWB = '?v=20261224b';
  const heroFig = (typeof PIXEL !== 'undefined' && PIXEL.figure)
    ? PIXEL.figure({ head: 'goggles', top: 'labcoat', bottom: 'jeans', shoes: 'wellies', lhand: 'flask' }, (typeof ADV !== 'undefined' && ADV.look) ? ADV.look() : {})
    : '';

  const WAVEB_ARENAS = [
    {
      id: 'WAVEB-ARENA-BIO',
      title: 'Biology Mission Arena — Sunlit Greenhouse Clearing',
      tag: 'BIOLOGY MISSIONS',
      col: '#16a34a',
      img: '/img/breadventure/px-arena-bio.webp' + VWB,
      alt: '16-bit sunlit greenhouse clearing battle arena with leafy hedges, wooden potting bench and clean mossy battle footing',
      foeName: "Plants Don't Move",
      foeIc: 'plant',
      foeQuote: '“Plants just sit there. Barely alive, if you ask me.”',
      hp: 70,
      note: 'Replaces the old flat blue/green CSS rectangle on every Biology mission.'
    },
    {
      id: 'WAVEB-ARENA-CHEM',
      title: 'Chemistry Mission Arena — Reagent Pools & Copper Stills',
      tag: 'CHEMISTRY MISSIONS',
      col: '#dc2626',
      img: '/img/breadventure/px-arena-chem.webp' + VWB,
      alt: '16-bit chemistry battle courtyard with bubbling emerald and magenta reagent pools, brass distillation coils and mossy flagstones',
      foeName: 'Balancing Changes Formulae',
      foeIc: 'robot',
      foeQuote: '“Equation won’t balance? Just change H₂O to H₂O₂.”',
      hp: 60,
      note: 'Replaces the old flat blue/green CSS rectangle on every Chemistry mission.'
    },
    {
      id: 'WAVEB-ARENA-PHYS',
      title: 'Physics Mission Arena — Gravity Peaks & Prism Spire',
      tag: 'PHYSICS MISSIONS',
      col: '#d97706',
      img: '/img/breadventure/px-arena-phys.webp' + VWB,
      alt: '16-bit physics mountain plateau with brass pendulum windmill, rainbow prism crystal and stone battle clearing',
      foeName: 'Motion Needs a Push',
      foeIc: 'boss',
      foeQuote: '“Stop pushing and it stops. Things need a force to keep moving.”',
      hp: 80,
      note: 'Replaces the old flat blue/green CSS rectangle on every Physics mission.'
    }
  ];

  const WAVEB_POPUPS = [
    {
      id: 'WAVEB-CHEST-OPEN',
      cardTitle: 'Treasure Chest Opened (Silver, Golden & Cursed Chests)',
      tag: 'MAP CHESTS',
      col: '#ca8a04',
      where: 'Will wire into adventurer-map.html chest openings (currently a tiny bare icon).',
      pop: {
        kicker: 'Cakeland Find · Golden Chest',
        title: 'Treasure Chest Opened!',
        theme: 'day',
        imgSrc: '/img/breadventure/px-chest-open.webp' + VWB,
        imgAlt: '16-bit gold-trimmed wooden treasure chest bursting open with golden light rays, spinning coins, a glowing blue potion and a folded lab coat',
        badge: '🪙 +35 COINS · 🧥 LAB COAT OF PROTECTION · 🧪 BOTTLED AURA',
        body: 'The brass clasp pops open with a burst of warm golden light! Inside the mossy chest sit a fresh bundle of coins, a crisp Lab Coat, and a bubbling vial of Bottled Aura.',
        btnTxt: 'Pocket the loot →'
      }
    },
    {
      id: 'WAVEB-CHEST-MIMIC',
      cardTitle: 'Mimic Chest Ambush! (30% Dungeon Chest Trap)',
      tag: 'DUNGEON MIMICS',
      col: '#9333ea',
      where: 'Will wire into exp-dungeons.js Mimic ambushes across all 14 dungeons.',
      pop: {
        kicker: 'Dungeon Ambush · 30% Chest Trap',
        title: 'Wait… That Chest Just Blinked!',
        theme: 'dusk',
        imgSrc: '/img/breadventure/px-chest-mimic.webp' + VWB,
        imgAlt: '16-bit embarrassed googly-eyed wooden mimic chest on tiny crab legs coughing up 5 gold coins, a boot and a stripy sock',
        badge: '👹 LAB-CUPBOARD MIMIC · ANSWER 1 IGCSE QUESTION FOR 2× TREASURE',
        body: 'The lid snaps wide, revealing two furious googly eyes and a startled tongue — it immediately coughs up five loose coins and somebody’s stray stripy sock! Calm it with one sharp IGCSE answer to claim <b>DOUBLE treasure</b>.',
        btnTxt: 'Answer for 2× Loot →'
      }
    },
    {
      id: 'WAVEB-LEVELUP',
      cardTitle: 'Level-Up Celebration Banner (Every Level-Up)',
      tag: 'ALL LEVEL-UPS',
      col: '#16a34a',
      where: 'Will wire into adventurer-shell.js levelUpModal() right behind your explorer sprite.',
      pop: {
        kicker: 'Level Up · The Cakelab',
        title: 'You Reached Level 5!',
        theme: 'day',
        imgSrc: '/img/breadventure/px-levelup-banner.webp' + VWB,
        imgAlt: '16-bit cosy Cakelab bench with three glowing Biology, Chemistry and Physics flasks, a sparkler Victoria sponge cake, gold star trophy and confetti',
        badge: '✨ +1 STRENGTH · +2 MAX HP · +1 MAGIC · NEW SPELL UNLOCKED',
        portrait: heroFig,
        speaker: 'Adventurer · Level 5 Promoted',
        body: 'Sparklers fizz atop a celebratory Victoria sponge at the Cakelab workbench! Your Biology, Chemistry and Physics skills are clicking together — you feel stronger, tougher and more magical.',
        btnTxt: 'Nice →'
      }
    },
    {
      id: 'WAVEB-TUCK-SHOP',
      cardTitle: 'The Tuck Shop Counter (Cakeland 6,5)',
      tag: 'TUCK SHOP',
      col: '#0284c7',
      where: 'Will wire into the Tuck Shop header banner in adventurer-map.html.',
      pop: {
        kicker: 'Cakeland Island (6,5) · Daily Rotating Brews',
        title: 'The Tuck Shop',
        theme: 'clue',
        imgSrc: '/img/breadventure/px-tuck-shop.webp' + VWB,
        imgAlt: '16-bit cosy striped-awning wooden tuck shop stall with a cheerful bespectacled badger shopkeeper holding a glowing cyan slushie and a padlocked velvet luxury top shelf',
        badge: '🧪 4 CORE BREWS + DAILY ROTATING LUXURY TOP SHELF',
        body: '<i>“Evening, scientist! Fresh Revision Slushies on tap, Chamomile for midnight boss nerves, and — if you’ve got the coin — I’ve just unlocked today’s velvet top-shelf special!”</i>',
        btnTxt: 'Browse Today’s Brews →'
      }
    },
    {
      id: 'WAVEB-PUDDLE',
      cardTitle: 'The Suspicious Puddle (Daily Lucky Dip)',
      tag: 'DAILY LUCKY DIP',
      col: '#0f766e',
      where: 'Will wire into the Suspicious Puddle daily stop in adventurer-map.html.',
      pop: {
        kicker: 'Cakeland Daily Dip · Suspicious Puddle',
        title: 'You Poke the Suspicious Puddle…',
        theme: 'day',
        imgSrc: '/img/breadventure/px-suspicious-puddle.webp' + VWB,
        imgAlt: '16-bit shimmering turquoise-purple meadow puddle with a shiny gold coin, glowing corked green bottle, floating stripy sock and wide-eyed pixel frog',
        badge: '🐸 DAILY LUCKY DIP · COINS, BREWS OR QUESTIONABLE SOCKS',
        body: 'A wide-eyed frog blinks once from the mossy bank as you fish cautiously past a damp stripy sock and pull out something unexpectedly useful from the shimmering turquoise water.',
        btnTxt: 'See what you fished out →'
      }
    }
  ];

  const WAVEC_PANELS = [
    {
      id: 'WAVEC-UW-CRYSTAL',
      cardTitle: 'Underworld Landmark: The Crystal Arch (13,18)',
      tag: 'UW LANDMARK 1/4',
      col: '#0284c7',
      where: 'Will wire into adventurer-map.html landmark popup + Field Journal album.',
      pop: {
        kicker: 'Underworld Field Journal · Landmark (13,18)',
        title: 'The Crystal Arch',
        theme: 'under',
        imgSrc: '/img/breadventure/px-uw-crystal-arch.webp' + VWB,
        imgAlt: '16-bit cavern with two colossal curving cyan crystal pillars forming a glowing natural archway over a lantern-lit footpath and mineral pools',
        badge: '💎 SLOW COOLING → GIANT REGULAR CRYSTAL LATTICES',
        body: 'Two pillars of giant crystals grew towards each other for a hundred thousand years and finally met in the middle. Slow cooling from solution lets particles pack into a huge, regular, repeating pattern.',
        btnTxt: 'Log in Field Journal →'
      }
    },
    {
      id: 'WAVEC-UW-FOSSIL',
      cardTitle: 'Underworld Landmark: The Great Fossil (10,24)',
      tag: 'UW LANDMARK 2/4',
      col: '#b45309',
      where: 'Will wire into adventurer-map.html landmark popup + Field Journal album.',
      pop: {
        kicker: 'Underworld Field Journal · Landmark (10,24)',
        title: 'The Great Fossil',
        theme: 'under',
        imgSrc: '/img/breadventure/px-uw-great-fossil.webp' + VWB,
        imgAlt: '16-bit subterranean cavern wall with an enormous prehistoric skeleton fossil embedded in layered sedimentary rock, lit by amber lanterns beside a rock hammer',
        badge: '🦴 MINERAL REPLACEMENT IN SEDIMENTARY STRATA',
        body: 'The skeleton of something enormous, preserved in layered cavern rock. Over millions of years its bones were slowly replaced by minerals — stone in the exact shape of ancient life.',
        btnTxt: 'Log in Field Journal →'
      }
    },
    {
      id: 'WAVEC-UW-GEODE',
      cardTitle: 'Underworld Landmark: The Giant Geode (3,27)',
      tag: 'UW LANDMARK 3/4',
      col: '#7c3aed',
      where: 'Will wire into adventurer-map.html landmark popup + Field Journal album.',
      pop: {
        kicker: 'Underworld Field Journal · Landmark (3,27)',
        title: 'The Giant Geode',
        theme: 'under',
        imgSrc: '/img/breadventure/px-uw-giant-geode.webp' + VWB,
        imgAlt: '16-bit dark slate house-sized boulder split open in a cavern to reveal glittering purple amethyst crystal walls reflected in a turquoise pool',
        badge: '🔮 CRYSTALLISATION BY SLOW EVAPORATION',
        body: 'A hollow boulder the size of a house, split cleanly open to reveal dazzling purple amethyst crystals. Mineral-rich water seeped inside and evaporated slowly over millennia.',
        btnTxt: 'Log in Field Journal →'
      }
    },
    {
      id: 'WAVEC-UW-ROOTS',
      cardTitle: 'Underworld Landmark: The Root Tangle (8,28)',
      tag: 'UW LANDMARK 4/4',
      col: '#0f766e',
      where: 'Will wire into adventurer-map.html landmark popup + Field Journal album.',
      pop: {
        kicker: 'Underworld Field Journal · Landmark (8,28)',
        title: 'The Root Tangle',
        theme: 'under',
        imgSrc: '/img/breadventure/px-uw-root-tangle.webp' + VWB,
        imgAlt: '16-bit massive gnarled golden-brown tree roots bursting down from the cavern ceiling above bioluminescent turquoise mineral pools and glowing mushrooms',
        badge: '🌿 ROOTS ABSORB WATER & MINERAL IONS (ZERO PHOTOSYNTHESIS)',
        body: 'The deep roots of Greenhouse Woods push straight through the cavern roof. No sunlight reaches down here — roots absorb water by osmosis and mineral ions by active transport, while the leaves far above photosynthesise.',
        btnTxt: 'Log in Field Journal →'
      }
    },
    {
      id: 'WAVEC-UW-BLASTDOOR',
      cardTitle: 'First-Lab Sealed Blast Door (All 5 Underworld Doors)',
      tag: '5 BLAST DOORS',
      col: '#475569',
      where: 'Will wire into all 5 Underworld Blast Door popups (Seed Vault, Copper Gallery, Deep Vault, Archive, Rockfall).',
      pop: {
        kicker: 'Underworld · Sealed First-Lab Passage',
        title: 'The Gallery Blast Door',
        theme: 'under',
        imgSrc: '/img/breadventure/px-uw-blast-door.webp' + VWB,
        imgAlt: '16-bit heavy riveted circular steel blast door with central brass locking wheel, warm golden porthole, brass pipes and glowing blue copper sulphate crystals around its rim',
        badge: '🔒 SEALED FROM THE MAINLAND SIDE · UNLOCKS 0-MOVE SHORTCUT',
        body: 'A thick riveted steel vault door set deep into the cavern wall. Electric-blue copper sulphate crystals crust its bolts, and a faint hum of brass machinery drifts through the porthole.',
        btnTxt: 'Note in Field Journal →'
      }
    },
    {
      id: 'WAVEC-DUN-VAULT',
      cardTitle: 'Dungeon Entrance Header: 5×5 Vault & Bone Library',
      tag: 'DUNGEON STYLE A',
      col: '#16a34a',
      where: 'Will sit as a crisp banner header atop all 5×5 Walkable Vault dungeons (Bone Library, Petri Dish Pit, Bio Vaults).',
      pop: {
        kicker: 'Dungeon Entrance · 5×5 Walkable Pixel Vault',
        title: 'The Bone Library',
        theme: 'under',
        imgSrc: '/img/breadventure/px-dun-vault.webp' + VWB,
        imgAlt: '16-bit carved stone dungeon archway flanked by crackling iron wall torches leading into a subterranean fossil-and-scroll gallery with a brass treasure chest ahead',
        badge: '🔥 TORCHLIGHT FOG · 3 MYSTERY TILES · 30% MIMIC CHESTS',
        body: 'Torchlight flickers down the fossil-lined gallery. Step carefully across the 5×5 stone floor, uncover mystery tiles, and outsmart the guardian before the shadows close in.',
        btnTxt: 'Enter the Vault →'
      }
    },
    {
      id: 'WAVEC-DUN-SHAFT',
      cardTitle: 'Dungeon Entrance Header: Deep Dig Shaft (Abandoned Mine)',
      tag: 'DUNGEON STYLE B',
      col: '#d97706',
      where: 'Will sit as a crisp banner header atop all Vertical Dig Shaft dungeons (Abandoned Mine, Kiln & Quarry Shafts).',
      pop: {
        kicker: 'Dungeon Entrance · Push-Your-Luck Dig Shaft',
        title: 'The Abandoned Mine',
        theme: 'dusk',
        imgSrc: '/img/breadventure/px-dun-shaft.webp' + VWB,
        imgAlt: '16-bit vertical timber-shored mine shaft descending into dark rock walls studded with gold and turquoise copper ore veins, with a pulley hoist, ladders and mine-cart',
        badge: '⛏️ DIG DEEPER FOR 2× RICH VEINS OR BANK YOUR LOOT SAFELY',
        body: 'The timber hoist creaks over the dark vertical shaft. Every depth rolls a fresh seam event — bank your ore safely or push one layer deeper for double treasure!',
        btnTxt: 'Descend the Shaft →'
      }
    },
    {
      id: 'WAVEC-DUN-DELVE',
      cardTitle: 'Dungeon Entrance Header: Crystal & Reactor Delve-Floor',
      tag: 'DUNGEON STYLE C',
      col: '#6366f1',
      where: 'Will sit as a crisp banner header atop all Delve-Floor dungeons (Crystal Vault, Old Reactor, Black Hole Basement).',
      pop: {
        kicker: 'Dungeon Entrance · Hybrid Delve-Floor',
        title: 'The Crystal Vault',
        theme: 'under',
        imgSrc: '/img/breadventure/px-dun-delve.webp' + VWB,
        imgAlt: '16-bit descending stone steps into a subterranean crystal chamber with floating cyan-violet crystals, sparking brass scientific coils and glowing geometric turquoise runes',
        badge: '💎 5×5 EXPLORATION + STAIRCASE DELVE RISK MULTIPLIER',
        body: 'Sparking brass coils hum beside floating crystal lattices. Clear the chamber, hunt the side vaults, and choose whether to extract your haul or take the stairs deeper.',
        btnTxt: 'Step Down Into the Lattice →'
      }
    }
  ];

  const WAVED_SHOPS = [
    {
      id: 'WAVED-SHOP-SAL',
      cardTitle: "Tide-Watcher Sal's Brine Barrel (Osmosis Fjord 9,31)",
      tag: 'SHOP 1/6',
      col: '#0284c7',
      where: 'Will wire as the shop header banner in exp-dungeons.js openShop("sal").',
      pop: {
        kicker: 'Osmosis Fjord (9,31) · Coastal Apothecary',
        title: "Tide-Watcher Sal's Brine Barrel",
        theme: 'day',
        imgSrc: '/img/breadventure/px-shop-sal.webp' + VWB,
        imgAlt: '16-bit coastal pier shop stall with Tide-Watcher Sal in yellow oilskin coat and green wellies beside a brine barrel of celery, turquoise tonics and pickled jars, lighthouse behind',
        badge: '🌧️ RAIN SPECIAL: STORM-SURGE KELP SERUM · 🎲 RARE VELVET OSMOSIS GREATCOAT',
        body: '<i>“You look a bit dilute today, kid — and the bay’s gone weirdly salty since Tuesday! Grab a soggy celery stick if you’re trading north, or check back on rainy days for the rare stuff!”</i>',
        btnTxt: 'Browse Brine Barrel →'
      }
    },
    {
      id: 'WAVED-SHOP-TOCK',
      cardTitle: "Tock's Steed Tuning Bench (Clockfields 39,17)",
      tag: 'SHOP 2/6',
      col: '#d97706',
      where: 'Will wire as the shop header banner in exp-dungeons.js openShop("tock").',
      pop: {
        kicker: 'Clockwork Clockfields (39,17) · Steed Workshop',
        title: "Tock's Steed Tuning Bench",
        theme: 'clue',
        imgSrc: '/img/breadventure/px-shop-tock.webp' + VWB,
        imgAlt: '16-bit sunlit meadow stall where wild-haired horologist Tock in brass goggles tinkers with cogs, springs and a pocket watch beside a penny-farthing wheel and yellow rubber duck',
        badge: '📅 FRI/SUN: 4-MINS-EARLY BOOTS · 🎲 SOLID PLATINUM STANDARD METRE (100.00 CM)',
        body: '<i>“Tick-tock! Somebody nicked my calibration weights AND left red-ink prints on the Grand Clocktower — everyone here’s 4 minutes early! Pull your steed up and I’ll oil the bearings!”</i>',
        btnTxt: 'Browse Tuning Bench →'
      }
    },
    {
      id: 'WAVED-SHOP-BOOKDROP',
      cardTitle: 'The Overdue Book-Drop (Sublimation Crags 15,10)',
      tag: 'SHOP 3/6',
      col: '#6366f1',
      where: 'Will wire as the shop header banner in exp-dungeons.js openShop("bookdrop").',
      pop: {
        kicker: 'Sublimation Crags (15,10) · Enchanted Alpine Kiosk',
        title: 'The Overdue Book-Drop',
        theme: 'dusk',
        imgSrc: '/img/breadventure/px-shop-bookdrop.webp' + VWB,
        imgAlt: '16-bit snowy alpine library kiosk on misty dry-ice crags with a glowing brass chute full of spellbooks, ribbon scrolls, monocle and charms on velvet, stern spectacled owl on roof',
        badge: '📅 TUE/THU COLLECTOR SLIP · 🎲 PROF. CAKE’S SPARE BRASS MONOCLE',
        body: '<i>“Return one stray charm; receive something equally questionable. Rare editions drop Tuesdays &amp; Thursdays — and please do not disturb the owl.”</i>',
        btnTxt: 'Check the Book-Drop →'
      }
    },
    {
      id: 'WAVED-SHOP-KILN',
      cardTitle: 'The Salt-Pan Kiln Forge (Shallows 41,24)',
      tag: 'SHOP 4/6',
      col: '#ea580c',
      where: 'Will wire as the shop header banner in exp-dungeons.js openShop("kiln").',
      pop: {
        kicker: 'Copper Sulphate Shallows (41,24) · Coastal Kiln',
        title: 'The Salt-Pan Kiln Forge',
        theme: 'day',
        imgSrc: '/img/breadventure/px-shop-kiln.webp' + VWB,
        imgAlt: '16-bit sunlit brick kiln forge built on turquoise coastal salt pans with a bearded forge-keeper in goggles, trays of glowing blue copper sulphate crystals and pale salt blocks',
        badge: '🌧️ RAIN SPECIAL: HYDRATED COBALT VIAL · 📅 MON/THU: ROARING BLUE-FLAME CROWN',
        body: '<i>“Keep your copper sulphate dry, friend — unless it’s raining, then I haul out the electric-blue specials straight off the salt pans!”</i>',
        btnTxt: 'Browse Kiln Forge →'
      }
    },
    {
      id: 'WAVED-SHOP-DISTILLA',
      cardTitle: "Distilla's Fractional Espresso Café (42,28)",
      tag: 'SHOP 5/6',
      col: '#9333ea',
      where: 'Will wire as the shop header banner in exp-dungeons.js openShop("distilla").',
      pop: {
        kicker: 'Shallows / Oil-Fields (42,28) · Fractional Roastery',
        title: "Distilla's Fractional Espresso Café",
        theme: 'dusk',
        imgSrc: '/img/breadventure/px-shop-distilla.webp' + VWB,
        imgAlt: '16-bit cosy fairy-lit roadside café where smiling barista-alchemist Distilla pours from a brass carafe beside a tall bubbling glass distillation column brewing espresso and hot chocolate',
        badge: '☕ TOP-FRACTION ESPRESSO (+4 MANA) · 🍫 BITUMEN MOCHA (BOSS SHIELD)',
        body: '<i>“Short-chain light roast at the top of the column; thick bitumen hot chocolate at the bottom! Heading past Tock’s Windmill or Lab City? I’ve hot flasks ready for a courier!”</i>',
        btnTxt: 'Order at the Counter →'
      }
    },
    {
      id: 'WAVED-SHOP-BARGE',
      cardTitle: "Captain Crumbs' Weekend Travelling Lab-Barge (28,21)",
      tag: 'SHOP 6/6 · FRI–SUN',
      col: '#b45309',
      where: 'Will wire as the shop header banner in exp-dungeons.js openShop("barge").',
      pop: {
        kicker: 'Lab City Harbour Pier (28,21) · Fri–Sun Only!',
        title: 'Weekend Travelling Lab-Barge',
        theme: 'clue',
        imgSrc: '/img/breadventure/px-shop-barge.webp' + VWB,
        imgAlt: '16-bit golden-sunset harbour barge piled with jewels, a golden lab coat on a stand, purple potions, brass telescope, goggled pigeons on rigging and jovial striped-sweater Captain Crumbs',
        badge: '💎 3 RANDOM ULTRA-LUXURY PULLS EVERY WEEKEND · UP TO 1,200c MYTHICS',
        body: '<i>“Psst! Docked Friday to Sunday only! Fell off the back of a First-Lab hover-skiff — step aboard and see what rare gear washed up this weekend!”</i>',
        btnTxt: 'Step Aboard the Barge →'
      }
    }
  ];

  const WAVED_ROAMERS = [
    {
      id: 'WAVED-ROAM-KEVIN',
      cardTitle: 'Mainland Roamer: Kevin the Unpaired Electron',
      tag: 'ROAMER 1/3',
      col: '#0284c7',
      where: 'Will wire into exp-endgame.js openRoamer("kevin") — brings Mainland roamers up to Cakeland parity!',
      pop: {
        kicker: 'Continent Traveller · Static Hills',
        title: 'Kevin the Unpaired Electron!',
        theme: 'clue',
        imgSrc: '/img/breadventure/px-roam-kevin.webp' + VWB,
        imgAlt: '16-bit stormy slate hills with brass lightning rods where spiky electric-blue orb Kevin in red sneakers waves a spark hopefully at a smug monocled green noble-gas balloon drifting away',
        badge: '⚡ +35 COINS · +1 FREE MOVE · +20 PHYSICS REP',
        body: '<i>“Still looking for a friendly Group 7 halogen to share an outer shell! Please don’t introduce me to any more Noble Gases — total bores!”</i>',
        btnTxt: 'Answer Physics Check →'
      }
    },
    {
      id: 'WAVED-ROAM-EXAMINER',
      cardTitle: 'Mainland Roamer: The Lost Examiner',
      tag: 'ROAMER 2/3',
      col: '#dc2626',
      where: 'Will wire into exp-endgame.js openRoamer("examiner").',
      pop: {
        kicker: 'Continent Traveller · Off-Syllabus Crossroads',
        title: 'The Lost Examiner!',
        theme: 'day',
        imgSrc: '/img/breadventure/px-roam-examiner.webp' + VWB,
        imgAlt: '16-bit sunny flower-meadow crossroads where a frazzled tweed examiner holds a crumpled map and giant glowing red fountain pen while two unimpressed sheep and a goggled pigeon watch',
        badge: '✒️ +35 COINS · +1 FREE MOVE · +20 BIOLOGY REP',
        body: '<i>“I am NOT lost! This map is simply off-specification! Answer one real-science question and I’ll award full method marks!”</i>',
        btnTxt: 'Earn Full Method Marks →'
      }
    },
    {
      id: 'WAVED-ROAM-PETE',
      cardTitle: 'Mainland Roamer: Salty Pete (Hydrated vs Anhydrous)',
      tag: 'ROAMER 3/3',
      col: '#0ea5e9',
      where: 'Will wire into exp-endgame.js openRoamer("pipette").',
      pop: {
        kicker: 'Continent Traveller · Copper Sulphate Shallows',
        title: 'Salty Pete!',
        theme: 'day',
        imgSrc: '/img/breadventure/px-roam-pete.webp' + VWB,
        imgAlt: '16-bit half-sunny half-rainy turquoise salt flats where grizzled chemist Salty Pete inspects a glowing blue copper sulphate crystal with a brass loupe as a red crab peeks from a tidepool',
        badge: '💎 +35 COINS · +1 FREE MOVE · +20 CHEMISTRY REP',
        body: '<i>“Rain turns me electric-blue CuSO₄·5H₂O; dry sun flakes me white anhydrous! Answer one Chemistry check and I’ll tip you from my crystal satchel!”</i>',
        btnTxt: 'Answer Chemistry Check →'
      }
    }
  ];

  const WAVEE_STEEDS = [
    {
      id: 'WAVEE-HUNT-DUCK',
      cardTitle: "Steed Expedition: Archimedes's Duck Offshore Coves",
      tag: 'DUCK EXPEDITION',
      col: '#ca8a04',
      where: 'Will wire into exp-endgame.js openSteedHunt("hunt_hopper") (currently text-only!).',
      pop: {
        kicker: "Steed-Gated Secret Expedition · Archimedes's Duck",
        title: 'The Three Offshore Treasure Coves',
        theme: 'day',
        imgSrc: '/img/breadventure/px-hunt-duck.webp' + VWB,
        imgAlt: '16-bit goggled adventurer in a lab coat waving happily atop a giant yellow rubber duck paddling across turquoise coastal waves toward a sunny sandy treasure cove',
        badge: '🦆 UPTHRUST = WEIGHT OF WATER DISPLACED · +130 COINS & RARE CHESTS',
        body: 'Your giant lab rubber duck displaces its own weight in sea water and paddles effortlessly across the 1-hex channel toward three untouched offshore treasure coves!',
        btnTxt: 'Paddle to the Coves →'
      }
    },
    {
      id: 'WAVEE-HUNT-POGO',
      cardTitle: "Steed Expedition: Hooke's Law High-Cliff Pogo Leap",
      tag: 'POGO EXPEDITION',
      col: '#ea580c',
      where: 'Will wire into exp-endgame.js openSteedHunt("hunt_pogo") (currently text-only!).',
      pop: {
        kicker: "Steed-Gated Secret Expedition · Sentient Pogo Stick",
        title: "Hooke's Law High-Cliff Expedition",
        theme: 'clue',
        imgSrc: '/img/breadventure/px-hunt-pogo.webp' + VWB,
        imgAlt: '16-bit goggled scientist soaring high across red terraced mountain cliffs on a giant brass coiled pogo stick toward a golden chest and rainbow crystal spire while a startled goat watches',
        badge: '🌀 F = kx ELASTIC POTENTIAL ENERGY · +155 COINS & PRISM RELIC',
        body: 'Staying neatly below the limit of proportionality, your Sentient Pogo Stick stores a heroic burst of elastic potential energy and launches you clean over the cliff face past a deeply alarmed goat!',
        btnTxt: 'Boing Up the Cliff →'
      }
    },
    {
      id: 'WAVEE-HUNT-MOWER',
      cardTitle: 'Steed Expedition: Feral Conservatory Clearance',
      tag: 'MOWER EXPEDITION',
      col: '#16a34a',
      where: 'Will wire into exp-endgame.js openSteedHunt("hunt_mower") (currently text-only!).',
      pop: {
        kicker: 'Steed-Gated Secret Expedition · Sentient Lawnmower',
        title: 'The Feral Conservatory Clearance',
        theme: 'empathy',
        imgSrc: '/img/breadventure/px-hunt-mower.webp' + VWB,
        imgAlt: '16-bit adventurer in goggles and lab coat driving a bright-red vintage ride-on lawnmower with glowing green headlamps through overgrown glasshouse brambles as tiny mushrooms hop away',
        badge: '🚜 HIGH-TORQUE BOTANICAL CLEARANCE · +180 COINS & COMPOST TROPHY',
        body: 'Headlamps blazing inside the 300-foot feral Victorian glasshouse, your Sentient Lawnmower carves a spotless bowling-green fairway straight through the brambles as startled toadstools scatter!',
        btnTxt: 'Clear the Conservatory →'
      }
    }
  ];

  const renderWaveGrid = list => `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(360px,100%),1fr));gap:14px">
    ${list.map(item => `
      <div class="rv-card" data-rvid="${item.id}" data-rvtitle="${esc(item.cardTitle)}">
        <div class="rv-hd"><b>${esc(item.cardTitle)}</b><span class="rv-tag" style="background:${item.col}">${item.tag}</span></div>
        ${renderGamePopupPreview(item.pop)}
        <div class="small muted">${esc(item.where)}</div>
        ${rvVoteBlock(item.id, item.cardTitle, 'Keep as-is, tweak something, or cut?')}
      </div>
    `).join('')}
  </div>`;

  addGroup('Active Decisions (32)');

  B.BLOCKS.push(`<div id="part1-decisions" class="half-banner dec">
    <div>
      <span class="pill">MEGA REVIEW DECK · 28 CRISP 16-BIT PANELS + 4 INTERACTIVE DECISIONS (32 TOTAL)!</span>
      <h2>Waves B, C, D &amp; E + 3 New Interactive Prototypes Ready to Check!</h2>
      <p><b>Zero unapproved art or prototypes are wired live yet</b> — inspect every Mission Arena, Underworld Landmark, Dungeon Header, Mainland Shop, Roamer, Steed Expedition &amp; interactive feature prototype right here at true 1:1 resolution, mark <b>Keep / Tweak / Cut</b>, and copy your review!</p>
      <div class="dec-jumps">
        <a href="#dec-waveb-arenas">⚔️ Wave B · Arenas &amp; Core (8)</a>
        <a href="#dec-wavec-uw">🕳️ Wave C · Underworld &amp; Dungeons (8)</a>
        <a href="#dec-waved-shops">🏪 Wave D · Mainland Shops &amp; Roamers (9)</a>
        <a href="#dec-wavee-steeds">🦆 Wave E · Steed Expeditions (3)</a>
        <a href="#dec-prototypes">✨ 3 New Feature Prototypes</a>
        <a href="#dec-dun-suspense">🔥 Dungeon Suspense (1)</a>
      </div>
    </div>
    <a class="btn gold sm" href="#hub-directory">↓ Jump to 5 Showcase Wings</a>
  </div><div id="popSandbox" class="pop-sandbox" hidden></div><div id="rvRoot">`);

  /* ===== WAVE B ===== */
  sec('dec-waveb-arenas', 'Wave B · Part 1: 3 Subject Mission Battle Arenas (Live 1:1 Preview!)', 'Students see this battle arena on EVERY single mission (currently a flat blue/green CSS stripe). Shown below at exact in-game battle framing with real explorer & misconception sprites standing on them!', `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(460px,100%),1fr));gap:14px">
      ${WAVEB_ARENAS.map(a => `
        <div class="rv-card" data-rvid="${a.id}" data-rvtitle="${esc(a.title)}">
          <div class="rv-hd"><b>⚔️ ${esc(a.title)}</b><span class="rv-tag" style="background:${a.col}">${a.tag}</span></div>
          <div class="wb-arena" style="background-image:url('${a.img}')">
            <div class="wb-quote">${a.foeQuote}</div>
            <div class="wb-side">
              <img class="px wb-you" src="${heroFig}" alt="Explorer sprite">
              <div class="wb-name">You (Lv. 5)</div>
            </div>
            <div class="wb-vs">VS</div>
            <div class="wb-side">
              <img class="px wb-foe" src="${ic(a.foeIc)}" alt="${esc(a.foeName)}">
              <div class="wb-name">${esc(a.foeName)}</div>
              <div class="wb-bar"><i style="width:${a.hp}%"></i></div>
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <span class="small muted">${esc(a.note)}</span>
            <button type="button" class="btn alt sm" data-zoom-src="${a.img}" data-zoom-cap="${esc(a.title)} (1344×756 crisp 16-bit WebP)">🔍 Zoom Clean Backdrop</button>
          </div>
          ${rvVoteBlock(a.id, a.title, 'How do the sprites read against this backdrop? Any tweaks?')}
        </div>
      `).join('')}
    </div>
    ${secNoteBlock('dec-waveb-arenas', 'Wave B Mission Battle Arenas')}
  `);

  sec('dec-waveb-popups', 'Wave B · Part 2: 5 High-Frequency Core Popup & Stop Panels (1:1 Modals!)', 'Click any thumbnail or “Open Real In-Game Popup” button to inspect it at exact student modal resolution — zero live wiring until you approve!', `
    ${renderWaveGrid(WAVEB_POPUPS)}
    ${secNoteBlock('dec-waveb-popups', 'Wave B Core Popup & Stop Panels')}
  `);

  /* ===== WAVE C ===== */
  sec('dec-wavec-uw', 'Wave C (NEW!): 4 Underworld Landmarks, Blast Door & 3 Dungeon Headers (8 Panels!)', 'Finishes Chapters 1–2 & the entire Underworld at 100% 16-bit visual parity — click any card for a 1:1 in-game popup preview!', `
    ${renderWaveGrid(WAVEC_PANELS)}
    ${secNoteBlock('dec-wavec-uw', 'Wave C Underworld Landmarks, Blast Door & Dungeon Headers')}
  `);

  /* ===== WAVE D ===== */
  sec('dec-waved-shops', 'Wave D · Part 1 (NEW!): All 6 Mainland Regional Shop Stalls (6 Panels!)', 'Turns every Mainland regional shop from a plain text box into a Stardew-style illustrated character stall — click any card for a 1:1 modal preview!', `
    ${renderWaveGrid(WAVED_SHOPS)}
    ${secNoteBlock('dec-waved-shops', 'Wave D Mainland Regional Shops')}
  `);

  sec('dec-waved-roamers', 'Wave D · Part 2 (NEW!): All 3 Mainland Daily Roamers (3 Panels!)', 'Brings Kevin the Unpaired Electron, The Lost Examiner, and Salty Pete up to the exact same Hitchhiker’s/Pokémon standard as Cakeland’s 4 roamers!', `
    ${renderWaveGrid(WAVED_ROAMERS)}
    ${secNoteBlock('dec-waved-roamers', 'Wave D Mainland Daily Roamers')}
  `);

  /* ===== WAVE E ===== */
  sec('dec-wavee-steeds', 'Wave E (NEW!): All 3 Steed-Gated Secret Expeditions (3 Panels!)', 'Gives Archimedes’s Duck, the Sentient Pogo Stick, and the Sentient Lawnmower their own unforgettable illustrated expedition splash panels!', `
    ${renderWaveGrid(WAVEE_STEEDS)}
    ${secNoteBlock('dec-wavee-steeds', 'Wave E Steed-Gated Secret Expeditions')}
  `);

  /* ===== 3 NEW LIVE INTERACTIVE FEATURE PROTOTYPES ===== */
  sec('dec-prototypes', 'Bonus (NEW!): 3 Live Interactive Gameplay Polish Prototypes (Zero Extra Art Needed!)', 'Click around inside these 3 live prototypes to see how we can make existing bosses, Field Journal collectibles, and Morning Dispatches feel even more Pokémon / Stardew / Hitchhiker’s!', `
    <div style="display:grid;grid-template-columns:1fr;gap:16px">

      <!-- PROTOTYPE 1: Boss First-Contact Dynamic Battle Stage -->
      <div class="rv-card" data-rvid="FEAT-BOSS-STAGE" data-rvtitle="Upgraded Boss First-Contact Stage (Reuses 16-Bit Arena & Cavern Backdrops Behind All 8 Live Bosses)">
        <div class="rv-hd"><b>⚔️ Prototype #1 · Boss First-Contact Stage (Upgrades All 8 Live Boss "Meet" Popups!)</b><span class="rv-tag" style="background:#dc2626">ZERO NEW ART · INSTANT UPGRADE</span></div>
        <div class="small muted">Right now, walking up to a living boss pops up a tiny sprite on a flat CSS colour. Reusing our 16-bit Arena &amp; Underworld backdrops turns every first-contact boss camp popup into a dramatic Pokémon-style boss confrontation! Click any boss below to preview:</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap" id="protoBossTabs">
          <button type="button" class="btn gold sm" data-pb="spore">🍄 Spore Lord</button>
          <button type="button" class="btn alt sm" data-pb="golem">🪨 Granitus</button>
          <button type="button" class="btn alt sm" data-pb="hydra">🐍 Acid Hydra</button>
          <button type="button" class="btn alt sm" data-pb="superbug">🦠 Superbug</button>
          <button type="button" class="btn alt sm" data-pb="magmaw">🔥 Magmaw</button>
          <button type="button" class="btn alt sm" data-pb="kraken">🐙 Crude Kraken</button>
        </div>
        <div id="protoBossStage"></div>
        ${rvVoteBlock('FEAT-BOSS-STAGE', 'Boss First-Contact Stage Prototype', 'Like how the living boss sprites pop over the 16-bit backdrops?')}
      </div>

      <!-- PROTOTYPE 2: Pokémon-Style Science Field Guide / Misconception Dex -->
      <div class="rv-card" data-rvid="FEAT-FIELD-DEX" data-rvtitle="Science Field Guide ('Misconception Dex') Collectible Trading Cards inside Field Journal">
        <div class="rv-hd"><b>📖 Prototype #2 · Pokémon-Style “Misconception Field Guide” Trading Cards</b><span class="rv-tag" style="background:#7c3aed">COLLECTOR HOOK</span></div>
        <div class="small muted">Adds a visual collectible card gallery inside the Field Journal where every calmed Boss &amp; busted Mission Misconception flips from a mysterious dark silhouette into a full-colour card stamped <b>MYTH BUSTED</b> with the IGCSE science truth!</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center" id="protoDexFilters">
          <button type="button" class="btn gold sm" data-dexf="all">All Cards (4)</button>
          <button type="button" class="btn alt sm" data-dexf="ok">✓ Myth Busted (2)</button>
          <button type="button" class="btn alt sm" data-dexf="other">⚡ Active / Unknown (2)</button>
          <span class="small muted" style="margin-left:auto">Progress sample: <b>2 / 4 discovered</b></span>
        </div>
        <div class="dex-grid" id="protoDexGrid"></div>
        ${rvVoteBlock('FEAT-FIELD-DEX', 'Misconception Field Guide Cards', 'Would students love filling out silhouettes into MYTH BUSTED cards?')}
      </div>

      <!-- PROTOTYPE 3: The Cakeland Daily Gazette -->
      <div class="rv-card" data-rvid="FEAT-DAILY-GAZETTE" data-rvtitle="The Cakeland Daily Gazette — Hitchhiker's/Stardew News Strip inside Morning Dispatch">
        <div class="rv-hd"><b>🗞️ Prototype #3 · “The Cakeland Daily Gazette” Morning News Strip</b><span class="rv-tag" style="background:#0f766e">DAILY REASON TO LOG IN</span></div>
        <div class="small muted">Slots cleanly into the daily Morning Dispatch: gives students today’s weather bonus, a cheeky sighting clue for today’s Cakeland Roamer, today’s Tuck Shop rotating top-shelf brew, and a funny Hitchhiker’s-style lab headline!</div>
        <div><button type="button" class="btn gold sm" id="protoGazRoll">🎲 Roll Another Day’s Edition</button></div>
        <div id="protoGazBox"></div>
        ${rvVoteBlock('FEAT-DAILY-GAZETTE', 'Cakeland Daily Gazette Morning Strip', 'Fun daily hook or too busy for the Morning Dispatch?')}
      </div>

    </div>
    ${secNoteBlock('dec-prototypes', '3 New Interactive Feature Prototypes')}
  `);

  /* ===== EARLIER ACTIVE ITEM: DUNGEON SUSPENSE ===== */
  sec('dec-dun-suspense', 'Earlier Active Item · All 14 Dungeons Suspense Engine', 'Already live on staging — play any of the 3 dungeon engines below (torchlight fog, 3 mystery ❓ tiles, 30% Mimic Chests & live shaft seam gambles).', `
    <div class="rv-card" data-rvid="DUN-SUSPENSE-OVERHAUL" data-rvtitle="All 14 Dungeons Suspense Overhaul (Torchlight Fog, 3 Mystery Tiles, Mimic Chests, Relic Gambles & Live Shaft Seam Events)">
      <div class="rv-hd"><b>🔥 Dungeon Suspense Engine (Live Across All 14 Cakeland, Underworld &amp; Mainland Dungeons!)</b><span class="rv-tag" style="background:#dc2626">REAL RISK &amp; SURPRISE</span></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:7px;margin-bottom:10px">
        <div style="border:2px solid #111;border-top:4px solid #7c3aed;background:#faf5ff;padding:8px 9px;border-radius:4px">
          <b>❓ 3 Mystery Tiles / Floor</b>
          <div class="small muted" style="margin-top:3px">Randomly rolls 💎 Glittering Stash, ⚡ Sudden Science Ambush (+Shield!), ⚙️ Risky Relic Valve gamble (60% jackpot / 40% trap), or 🩹 First-Aid / Shield Kit!</div>
        </div>
        <div style="border:2px solid #111;border-top:4px solid #d97706;background:#fffbeb;padding:8px 9px;border-radius:4px">
          <b>👹 30% Mimic Chests</b>
          <div class="small muted" style="margin-top:3px">Opening a golden chest might wake a <b>Lab-Cupboard Mimic</b>! Calm it with 1 surprise IGCSE question for <b>DOUBLE treasure</b>!</div>
        </div>
        <div style="border:2px solid #111;border-top:4px solid #0f766e;background:#f0fdfa;padding:8px 9px;border-radius:4px">
          <b>🔥 Torchlight Fog-of-War</b>
          <div class="small muted" style="margin-top:3px">Distant room tiles stay dimly shadowed until your torchlight moves within 2 steps — every step reveals more of the floor!</div>
        </div>
        <div style="border:2px solid #111;border-top:4px solid #0284c7;background:#eff6ff;padding:8px 9px;border-radius:4px">
          <b>⛏️ Live Shaft Seam Events</b>
          <div class="small muted" style="margin-top:3px">Every depth rolls a live condition: ✨ <b>2× Rich Vein</b>, 🎁 <b>Glowing Side-Pocket Gamble</b>, ⚠️ <b>Unstable Ceiling (+20c nerve bonus)</b>, or 🧰 <b>Miner's Kit</b>!</div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr));gap:8px">
        ${dunList.map(d => {
          const eng = d.engine || {};
          const col = eng.mode === 'shaft' ? '#0284c7' : eng.mode === 'delve' ? '#ea580c' : '#16a34a';
          return `<div style="border:2px solid #111;border-top:5px solid ${col};background:#fffdf5;padding:8px 10px;border-radius:4px;display:flex;flex-direction:column;gap:5px">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
              <b style="font-size:14px">${esc(d.name)}</b>
              <span style="font:800 9.5px ui-monospace,monospace;background:${col};color:#fff;padding:2px 5px;border-radius:3px;white-space:nowrap">${esc(eng.tag || '')}</span>
            </div>
            <div class="small muted">📍 ${esc(d.zone)} · ${d.sci === 'b' ? 'Biology' : d.sci === 'c' ? 'Chemistry' : 'Physics'}</div>
            <button type="button" class="btn gold sm" data-pop-demo="dun_${d.id}" style="margin-top:auto">▶ Play 1:1 With Suspense!</button>
          </div>`;
        }).join('')}
      </div>
      ${rvVoteBlock('DUN-SUSPENSE-OVERHAUL', 'Dungeon Suspense Engine (All 14 Dungeons)', 'Try walking over ❓ tiles, opening a 🪙 chest, and digging a Shaft seam — does it feel exciting & suspenseful now?')}
    </div>
    ${secNoteBlock('dec-dun-suspense', 'Dungeon Suspense Overhaul')}
  `);

  B.BLOCKS.push(`</div>`);

  addGroup('5 Showcase Wings');
  sec('hub-directory', 'Showcase Directory — 5 Focused Reference Wings', 'Everything settled & approved (incl. Static Cardigan, Immersion Audit & Crumbmaw Foreshadowing) lives cleanly in these 5 wings!', `
    <div class="hub-grid">
      <a class="hub-card" href="?view=quests" style="--hc:#7c3aed">
        <div class="hub-hd"><h3>🌳 Quests &amp; Progression Tree</h3><span class="hub-ic">🧭</span></div>
        <div class="hub-stats">
          <span class="hub-stat">${totalTreeNodes} Master Nodes</span>
          <span class="hub-stat">${totalFloating} Floating Quests</span>
          <span class="hub-stat">${totalChains} Expeditions</span>
          <span class="hub-stat">4 Museum Bundles</span>
          <span class="hub-stat">${totalBounties} + 4 Commissions</span>
        </div>
        <p class="small">Unified Ch. 1–11 Master Quest Tree, Step-by-Step Expeditions, Lab City's 4 Plot Gates, Specimen Hall Bundles, Weather/Weekend Quests &amp; Playthrough Pacing.</p>
        <div class="hub-go"><span>Open Quests &amp; Progression</span><span>→</span></div>
      </a>

      <a class="hub-card" href="?view=maps" style="--hc:#0284c7">
        <div class="hub-hd"><h3>🗺️ Maps &amp; World</h3><span class="hub-ic">🏝️</span></div>
        <div class="hub-stats">
          <span class="hub-stat">60×38 Continent</span>
          <span class="hub-stat">14 Biomes</span>
          <span class="hub-stat">${totalSubPlaces} Sub-Places</span>
          <span class="hub-stat">16 Lab City Bldgs</span>
          <span class="hub-stat">12 UW Caverns</span>
        </div>
        <p class="small">Interactive 60×38 Mainland Map (with Live Weather &amp; Fog toggles), Live Cakeland Isle, 17-Row Underworld, Lab City Architectural Showcase, Approved Guildhalls &amp; ALL ${totalPois} Map Places.</p>
        <div class="hub-go"><span>Open Maps &amp; World</span><span>→</span></div>
      </a>

      <a class="hub-card" href="?view=story" style="--hc:#d97706">
        <div class="hub-hd"><h3>📖 Story, Popups &amp; Comics</h3><span class="hub-ic">🎞️</span></div>
        <div class="hub-stats">
          <span class="hub-stat">Chapters 1–11</span>
          <span class="hub-stat">14/14 Pixel Comics</span>
          <span class="hub-stat">19/19 Boss Panels</span>
          <span class="hub-stat">92 WebP Panels</span>
        </div>
        <p class="small">Full Canon Narrative Timeline (Year 0 to The Second Lab), Interactive 1:1 In-Game Popup Deck (all story, boss empathy &amp; Lab City scenes) and all 14 completed Year 0 Sticky Note Comics.</p>
        <div class="hub-go"><span>Open Story &amp; Comics</span><span>→</span></div>
      </a>

      <a class="hub-card" href="?view=bestiary" style="--hc:#dc2626">
        <div class="hub-hd"><h3>👾 Bosses, Monsters &amp; NPCs</h3><span class="hub-ic">⚔️</span></div>
        <div class="hub-stats">
          <span class="hub-stat">${totalBosses} Bosses</span>
          <span class="hub-stat">22 Wild Mobs</span>
          <span class="hub-stat">17+ Pixel NPCs</span>
          <span class="hub-stat">5-Colour Baron</span>
          <span class="hub-stat">4+3 Travellers</span>
        </div>
        <p class="small">Unified Bestiary (with live Alive / Hurt / Fallen boss strips), Dynamic 5-Colour Baron Von Beaker, Dr. Quartz-Head Snell, The 90-Minute Invigilator, The Static Cardigan &amp; 4 Science Guilds.</p>
        <div class="hub-go"><span>Open Bestiary &amp; Cast</span><span>→</span></div>
      </a>

      <a class="hub-card" href="?view=gear" style="--hc:#16a34a">
        <div class="hub-hd"><h3>🎒 Wearables, Stores &amp; Mechanics</h3><span class="hub-ic">🛡️</span></div>
        <div class="hub-stats">
          <span class="hub-stat">${ADV_ITEMS.length} Wearables</span>
          <span class="hub-stat">8 Rotating Stores</span>
          <span class="hub-stat">9 Steeds (🦆 Duck!)</span>
          <span class="hub-stat">14 Suspense Duns</span>
        </div>
        <p class="small">Every Wardrobe Wearable (incl. rebalanced Luxury Items), all 8 Stores + Rotating Stock, 9 Hybrid Steeds, 9 Calm-Pausing Familiars, 7 Charms &amp; All 14 Interactive Suspense Dungeons.</p>
        <div class="hub-go"><span>Open Wearables &amp; Mechanics</span><span>→</span></div>
      </a>
    </div>
  `);

  function bindHubPrototypes() {
    /* Prototype #1: Boss First-Contact Stage */
    const BOSS_DEMOS = {
      spore:    { name: 'The Spore Lord', ic: 'spore', bg: '/img/breadventure/px-arena-bio.webp' + VWB, sci: 'Biology · Chapter 1 Keyholder', col: '#16a34a', hp: 520, max: 650, cry: '“I AM A VERY BIG GREENLESS PLANT! PHOTOSYNTHESIS IS OVERRATED!”', drop: 'Key Piece 1 · Mitochondria Gauntlet · +40c' },
      golem:    { name: 'Granitus the Stone Golem', ic: 'golem', bg: '/img/breadventure/px-arena-phys.webp' + VWB, sci: 'Physics · Chapter 1 Keyholder', col: '#d97706', hp: 710, max: 800, cry: '“NO FORCE? THEN I STOP IMMEDIATELY! INERTIA IS A MYTH!”', drop: 'Key Piece 2 · Frictionless Slippers · +40c' },
      hydra:    { name: 'The Acid Hydra', ic: 'hydra', bg: '/img/breadventure/px-arena-chem.webp' + VWB, sci: 'Chemistry · Chapter 1 Keyholder', col: '#dc2626', hp: 290, max: 450, cry: '“HEAD 1 SAYS pH 6 MELTS GRANITE! HEAD 2 SAYS IT TASTES LIKE LEMON!”', drop: 'Key Piece 3 · Periodic Table Shield · +40c' },
      superbug: { name: 'The Superbug', ic: 'superbug', bg: '/img/breadventure/px-arena-bio.webp' + VWB, sci: 'Biology · Chapter 2 Boss', col: '#16a34a', hp: 820, max: 1000, cry: '“BRRR! IF I CONCENTRATE HARD ENOUGH I CAN CHOOSE A WARMER MUTATION!”', drop: 'Touch-Grass Boots · Slushie · +50c' },
      magmaw:   { name: 'Magmaw', ic: 'magmaw', bg: '/img/breadventure/px-dun-shaft.webp' + VWB, sci: 'Physics · Underworld Ancient', col: '#ea580c', hp: 1350, max: 1500, cry: '“HEAT SINKS! COLD RISES! SOMEBODY UNCLOG THOSE NORTHERN VENTS!”', drop: 'Crown of Convection (Mythic) · +100c' },
      kraken:   { name: 'The Crude Kraken', ic: 'kraken', bg: '/img/breadventure/px-uw-crystal-arch.webp' + VWB, sci: 'Chemistry · Underworld Boss', col: '#0284c7', hp: 1120, max: 1300, cry: '“CRUDE OIL IS ONE SINGLE PURE SUBSTANCE — STOP TRYING TO DISTIL ME!”', drop: 'Oilskin of Fractions (Mythic) · +100c' }
    };
    let curBoss = 'spore';
    const drawBossStage = () => {
      const el = $('protoBossStage'); if (!el) return;
      const b = BOSS_DEMOS[curBoss];
      const pct = Math.round((b.hp / b.max) * 100);
      el.innerHTML = `<div class="boss-stage-demo" style="background-image:url('${b.bg}')">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap">
          <span style="font:800 11px ui-monospace,monospace;background:${b.col};color:#fff;border:2px solid #111;padding:2px 8px;border-radius:3px">${esc(b.sci)}</span>
          <div style="background:#fff;border:2px solid #111;border-radius:10px;padding:4px 10px;font:700 12.5px Barlow,Arial;font-style:italic;max-width:340px;box-shadow:2px 2px 0 rgba(0,0,0,.35)">${b.cry}</div>
        </div>
        <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-top:8px">
          <div style="display:flex;align-items:flex-end;gap:12px">
            <img class="px exp-bob" src="${ic(b.ic)}" alt="${esc(b.name)}" style="width:94px;height:94px;object-fit:contain;filter:drop-shadow(0 4px 0 rgba(0,0,0,.6))">
            <div style="background:rgba(17,17,17,.88);border:2px solid #facc15;padding:7px 10px;color:#fff;border-radius:4px;min-width:210px">
              <b style="font:900 18px/1 'Barlow Condensed',sans-serif;text-transform:uppercase;color:#facc15">${esc(b.name)}</b>
              <div style="height:10px;background:#27272a;border:1.5px solid #fff;margin:5px 0 4px"><i style="display:block;height:100%;width:${pct}%;background:#e11d48"></i></div>
              <div style="font:700 11.5px ui-monospace,monospace;color:#e4e4e7">HP ${b.hp}/${b.max} · Drops: ${esc(b.drop)}</div>
            </div>
          </div>
          <button type="button" class="btn gold sm" id="protoBossPopBtn">▶ Open 1:1 Boss Meet Popup</button>
        </div>
      </div>`;
      const pb = $('protoBossPopBtn');
      if (pb && typeof ADV !== 'undefined' && ADV.storyPopup) {
        pb.onclick = () => ADV.storyPopup({
          kicker: b.sci,
          title: b.name,
          theme: curBoss === 'magmaw' || curBoss === 'kraken' ? 'under' : 'dusk',
          panel: b.bg,
          panelAlt: b.name + ' battle stage',
          portrait: ic(b.ic),
          speaker: b.name + ' · Wild Misconception Boss',
          badge: `⛺ CAMP MADE (1 ATTACK TONIGHT) · ${b.hp}/${b.max} HP · RALLY +10% PER ALLY`,
          body: `<p><i>${b.cry}</i></p><p><b>Drops:</b> ${esc(b.drop)}. Stay standing on this square when it falls at midnight to claim the kill in your world!</p>`,
          btn: 'Ready for midnight →'
        });
      }
    };
    const tabs = $('protoBossTabs');
    if (tabs) {
      tabs.onclick = e => {
        const btn = e.target.closest('[data-pb]'); if (!btn) return;
        curBoss = btn.dataset.pb;
        tabs.querySelectorAll('[data-pb]').forEach(x => { x.classList.toggle('gold', x === btn); x.classList.toggle('alt', x !== btn); });
        drawBossStage();
      };
    }
    drawBossStage();

    /* Prototype #2: Science Field Guide / Misconception Dex */
    const DEX_SAMPLE = [
      { id: 'd1', state: 'ok', num: '#001', name: 'The Spore Lord', sci: 'Biology', col: '#16a34a', ic: 'spore', truth: 'Fungi are NOT plants — they have chitin cell walls and feed by saprotrophic digestion, never photosynthesis.' },
      { id: 'd2', state: 'ok', num: '#014', name: "Plants Don't Move", sci: 'Biology', col: '#16a34a', ic: 'plant', truth: 'Plants show all 8 life characteristics including movement: shoots grow towards light (phototropism).' },
      { id: 'd3', state: 'live', num: '#003', name: 'The Acid Hydra', sci: 'Chemistry', col: '#dc2626', ic: 'hydra', truth: 'Camped at 290/450 HP — calm this boss to unlock its IGCSE acid/base truth!' },
      { id: 'd4', state: 'unk', num: '#009', name: '??? (Unexplored)', sci: 'Physics', col: '#d97706', ic: 'halflife', truth: 'Encounter this Misconception in Cakeland or Missions to unlock its entry.' }
    ];
    let dexFilter = 'all';
    const drawDex = () => {
      const g = $('protoDexGrid'); if (!g) return;
      const rows = DEX_SAMPLE.filter(c => dexFilter === 'all' || (dexFilter === 'ok' ? c.state === 'ok' : c.state !== 'ok'));
      g.innerHTML = rows.map(c => `<div class="dex-card${c.state === 'unk' ? ' locked' : ''}">
        <div class="dex-art">
          <span class="dex-stamp ${c.state}">${c.state === 'ok' ? '✓ MYTH BUSTED' : c.state === 'live' ? '⚡ IN PROGRESS' : '??? LOCKED'}</span>
          <img class="px" src="${ic(c.ic)}" alt="${esc(c.name)}" style="width:62px;height:62px;object-fit:contain">
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:4px">
          <b style="font:900 15px/1.05 'Barlow Condensed',sans-serif;text-transform:uppercase">${esc(c.name)}</b>
          <span style="font:800 10px ui-monospace,monospace;color:${c.state === 'unk' ? '#a1a1aa' : c.col}">${c.num}</span>
        </div>
        <div style="font-size:12px;line-height:1.35">${esc(c.truth)}</div>
      </div>`).join('');
    };
    const df = $('protoDexFilters');
    if (df) {
      df.onclick = e => {
        const b = e.target.closest('[data-dexf]'); if (!b) return;
        dexFilter = b.dataset.dexf;
        df.querySelectorAll('[data-dexf]').forEach(x => { x.classList.toggle('gold', x === b); x.classList.toggle('alt', x !== b); });
        drawDex();
      };
    }
    drawDex();

    /* Prototype #3: Cakeland Daily Gazette */
    const GAZ_EDITIONS = [
      { day: 'ISSUE #42 · TUESDAY', head: 'CRUMBMAW RATES VICTORIA SPONGE 17 kJ/g — GOLD STILL 0 kJ/g', wx: '🌧️ Rainy Day · Copper Sulphate Shallows turned electric blue! (+15% Bio quests)', roam: '🦺 Sergeant Safety spotted cordoning off one daisy near Greenhouse Woods!', shop: '🚀 Tuck Shop Top Shelf: Rocket-Fuel Espresso (120c) unlocked today!' },
      { day: 'ISSUE #43 · FRIDAY', head: 'NORTH GATE QUEUE HITS 42 MINUTES AFTER STUDENT BRINGS 97 CM RULER', wx: '☀️ Sunny Day · Dr. Snell’s Prism Peaks solar beam aligned! (+15% Phys quests)', roam: '🧪 Dodgy Dave caught trying to sell “100% Pure Homeopathic Dihydrogen Monoxide”!', shop: '🛡️ Weekend Special: Titanium Boss Tonic (160c) + Captain Crumbs’ Lab-Barge docked at Pier (28,21)!' },
      { day: 'ISSUE #44 · WEDNESDAY', head: 'T.O.A.S.T.-9 FILES FORMAL COMPLAINT OVER UNCALORIMETERED CROISSANTS', wx: '🌫️ Still-Air Day · 340 m/s echoes crystal-clear in Echo Canyons!', roam: '🤖 V.E.N.D.-0 clanking around the meadow demanding students prove they are not robots!', shop: '✨ Tuck Shop Top Shelf: Gold-Leaf Elixir (95c) on tap today!' },
      { day: 'ISSUE #45 · SATURDAY', head: 'KEVIN THE UNPAIRED ELECTRON REJECTED BY SIXTH NOBLE GAS THIS WEEK', wx: '🌧️ Rainy Day · Tide-Watcher Sal opened her Storm-Surge Kelp Serum barrel!', roam: '💪 Flex Lactic flexing enthusiastically by the Cakeland coast — free brew if you pin him!', shop: '⚓ Captain Crumbs’ Weekend Lab-Barge open at (28,21) with 3 rare luxury pulls!' },
      { day: 'ISSUE #46 · MONDAY', head: 'LOST EXAMINER INSISTS GREENHOUSE WOODS IS “STRICTLY OFF-SPECIFICATION”', wx: '☀️ Sunny Day · Anhydrous white salt crusts sparkling across the Shallows!', roam: '💪 Flex Lactic setting up his tree-stump arm-wrestle table near Gravity Peaks!', shop: '🔥 Salt-Pan Kiln Forge special: Roaring Blue-Flame Crown available today!' }
    ];
    let gazIdx = 0;
    const drawGaz = () => {
      const box = $('protoGazBox'); if (!box) return;
      const g = GAZ_EDITIONS[gazIdx % GAZ_EDITIONS.length];
      box.innerHTML = `<div class="gazette">
        <div class="gazette-mast"><span>${esc(g.day)} · DELIVERED BY GOGGLED PIGEON POST</span><b>THE CAKELAND DAILY GAZETTE</b></div>
        <div style="font:900 20px/1.1 'Barlow Condensed',sans-serif;text-transform:uppercase;text-align:center;color:#7f1d1d;margin-bottom:6px">“${esc(g.head)}”</div>
        <div class="gazette-cols">
          <div class="gazette-box"><b>🌦️ Today’s Science Weather</b><div style="margin-top:3px">${esc(g.wx)}</div></div>
          <div class="gazette-box"><b>👣 Roamer Sighting Clue</b><div style="margin-top:3px">${esc(g.roam)}</div></div>
          <div class="gazette-box"><b>🏪 Today’s Rare Stock</b><div style="margin-top:3px">${esc(g.shop)}</div></div>
        </div>
      </div>`;
    };
    const gBtn = $('protoGazRoll');
    if (gBtn) gBtn.onclick = () => { gazIdx++; drawGaz(); };
    drawGaz();
  }

  window.SC.mountPage(B, bindHubPrototypes, { showDock: true, hideToc: false });
};
