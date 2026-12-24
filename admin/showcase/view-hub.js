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

  const VWB = '?v=20261224';
  const heroFig = (typeof PIXEL !== 'undefined' && PIXEL.figure)
    ? PIXEL.figure({ head: 'goggles', body: 'labcoat', legs: 'jeans', feet: 'wellies', hand: 'flask' }, (typeof ADV !== 'undefined' && ADV.look) ? ADV.look() : {})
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

  addGroup('Active Decisions (9)');

  B.BLOCKS.push(`<div id="part1-decisions" class="half-banner dec">
    <div>
      <span class="pill">WAVE B · 8 NEW CRISP 16-BIT CORE PANELS READY FOR APPROVAL!</span>
      <h2>Review Wave B Art Upgrades (3 Live Mission Battle Arenas + 5 Core Popups)</h2>
      <p><b>Nothing in Wave B is wired live yet</b> — inspect the 3 live 1:1 Mission Battle Arenas (with real sprites standing on them!) and click any of the 5 popup cards to open it at exact 1:1 in-game modal resolution. Mark <b>Keep / Tweak / Cut</b> right beside each card and copy your feedback!</p>
    </div>
    <a class="btn gold sm" href="#hub-directory">↓ Jump to 5 Showcase Wings</a>
  </div><div id="popSandbox" class="pop-sandbox" hidden></div><div id="rvRoot">`);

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
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(360px,100%),1fr));gap:14px">
      ${WAVEB_POPUPS.map(item => `
        <div class="rv-card" data-rvid="${item.id}" data-rvtitle="${esc(item.cardTitle)}">
          <div class="rv-hd"><b>${esc(item.cardTitle)}</b><span class="rv-tag" style="background:${item.col}">${item.tag}</span></div>
          ${renderGamePopupPreview(item.pop)}
          <div class="small muted">${esc(item.where)}</div>
          ${rvVoteBlock(item.id, item.cardTitle, 'Keep as-is, tweak something, or cut?')}
        </div>
      `).join('')}
    </div>
    ${secNoteBlock('dec-waveb-popups', 'Wave B Core Popup & Stop Panels')}
  `);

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
          <span class="hub-stat">7.1 MB WebP</span>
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

  window.SC.mountPage(B, null, { showDock: true, hideToc: false });
};
