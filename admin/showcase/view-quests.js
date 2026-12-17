/* Breadventure Land Showcase View — Quests & Progression Tree (?view=quests) */
window.SC_VIEWS = window.SC_VIEWS || {};
window.SC_VIEWS.quests = function() {
  const { hasExp, PXS } = window.SC;
  const B = window.SC.createBuilder();
  const { addGroup, addPartBanner, sec } = B;

  const treeNodes = typeof CBSQuestTree !== 'undefined'
    ? (CBSQuestTree.TREE_MAIN.nodes.length + CBSQuestTree.TREE_UNDER.nodes.length + CBSQuestTree.TREE_MAINLAND.nodes.length + (CBSQuestTree.TREE_CHAINS ? CBSQuestTree.TREE_CHAINS.nodes.length : 0))
    : 59;
  const floatCnt = typeof CBSQuestTree !== 'undefined' ? CBSQuestTree.FLOATING_BUBBLES.length : 43;
  const gateQuests = hasExp && BL_END.CITY_GATES ? Object.values(BL_END.CITY_GATES) : [];
  const keyItems = hasExp && BL_SYS.KEY_ITEMS ? Object.values(BL_SYS.KEY_ITEMS) : [];
  const chains = hasExp && BL_END.CHAINS ? BL_END.CHAINS : [];
  const qCats = hasExp && BL_END.QUEST_CATEGORIES ? BL_END.QUEST_CATEGORIES : [];
  const bundles = hasExp && BL_END.MUSEUM_BUNDLES ? BL_END.MUSEUM_BUNDLES : [];
  const wxQuests = hasExp && BL_END.WEATHER_QUESTS ? BL_END.WEATHER_QUESTS : [];
  const guildArcs = hasExp && BL_END.GUILD_ARCS ? BL_END.GUILD_ARCS : [];
  const steedHunts = hasExp && BL_END.STEED_HUNTS ? BL_END.STEED_HUNTS : [];
  const specOrders = hasExp && BL_END.SPECIAL_ORDERS ? BL_END.SPECIAL_ORDERS : [];
  const dilemmas = hasExp && BL_END.DILEMMAS ? BL_END.DILEMMAS : [];
  const bounties = hasExp && BL_EXP.NOTICE_POOL ? BL_EXP.NOTICE_POOL : [];
  const thisWeek = hasExp && BL_EXP.weeklyBounties ? BL_EXP.weeklyBounties() : { week: '', items: [] };
  const activeBIds = new Set((thisWeek.items || []).map(x => x.id));

  addGroup('Quest Blueprint Tree');
  addPartBanner('', '🌳 The Mountain of Quests & Full Progression Tree', `8 Researched RPG Quest Categories (Pokémon · WoW · Stardew Valley) — ${treeNodes} ordered tree nodes (incl. Chains #4–#9!), ${floatCnt} floating side quests, 9 multi-zone chains, 4 Museum Bundles, 4 Weather/Weekend quests, 4 Guild Arcs, 3 Steed Hunts & 16 Weekly Bounties/Orders!`);

  B.BLOCKS.push(`<div class="q-kpi-strip">
    <div class="q-kpi" style="--qc:#16a34a"><b>${treeNodes} + ${floatCnt}</b><span>Tree Nodes &amp; Floating Quests</span></div>
    <div class="q-kpi" style="--qc:#7c3aed"><b>${chains.length} Chains</b><span>3–5 Step Cross-Biome Chains</span></div>
    <div class="q-kpi" style="--qc:#0284c7"><b>${bundles.length} Bundles</b><span>16 Museum Specimens (Stardew Style)</span></div>
    <div class="q-kpi" style="--qc:#0d9488"><b>${wxQuests.length} Dynamic</b><span>Rain · Sun · Still Air · Fri–Sun</span></div>
    <div class="q-kpi" style="--qc:#d97706"><b>${bounties.length} + ${specOrders.length}</b><span>Weekly Bounties &amp; Special Orders</span></div>
  </div>`);

  /* 0. 8 Researched RPG Quest Categories (Pokémon · WoW · Stardew Valley) */
  if (qCats.length) {
    sec('q-categories', '8 RPG Quest Categories (Pokémon · WoW · Stardew Valley Design)', 'Why great RPGs never feel repetitive — every category uses a different player verb and pulls explorers to a new corner of the 60×38 map!', `
      <div class="grid" style="--w:310px">
        ${qCats.map(c => `<div class="card" style="border-top:5px solid ${c.col}">
          <b>${c.ic} ${esc(c.name)}</b>
          <div class="small" style="color:${c.col};font-weight:700;margin:2px 0 4px">Inspired by: ${esc(c.insp)}</div>
          <p class="small">${esc(c.why)}</p>
        </div>`).join('')}
      </div>
    `);
  }

  /* 1. Count-Free Blueprint Quest Tree */
  sec('q-tree', 'Full Interactive Quest Trees & Floating Side-Quest Bubbles', 'Exact same tree structure as Admin Quest Tree — cleanly stripped of student counts so you can inspect game progression, prerequisites & unlock paths!', `
    <div id="scQuestTreeBlueprint" style="max-width:100%;overflow-x:auto"></div>
  `);

  /* 2. Lab City's 4 Pokémon-Style Plot Gate Quests + 8 Key Items */
  addGroup('Plot & Chain Quests');
  if (gateQuests.length) {
    const emptySt = { guilds: {}, questsDone: [], bossesDefeated: [], keyItems: [], cityGates: {} };
    sec('q-city-gates', 'Lab City\'s 4 Pokémon-Style Plot Gate Quests (Zero Question-Only Gates!)', 'Every directional gate in Lab City\'s stone wall requires real multi-stop exploration & Key Items — just like Pokémon Saffron City!', `
      <div class="q-grid">
        ${gateQuests.map(g => {
          const steps = typeof g.steps === 'function' ? g.steps(emptySt) : [];
          const demoKey = g.id === 'west' ? 'city_gate_west' : g.id === 'east' ? 'city_gate_east' : '';
          return `<div class="q-card" style="--qc:${g.id === 'west' ? '#16a34a' : g.id === 'south' ? '#2563eb' : g.id === 'east' ? '#d97706' : '#dc2626'}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
              <h3>${esc(g.dir)} · ${esc(g.name.replace(/^Lab City \w+ Gate · /, ''))}</h3>
              <code>(${g.c},${g.r})</code>
            </div>
            <div><span class="tag">${esc(g.guard)}</span><span class="tag" style="color:#b45309">+${g.rewardCoins}c · +${g.rewardRep} ${(g.repGuild || '').toUpperCase()} Rep</span></div>
            ${g.art ? `<img loading="lazy" src="${g.art}" data-zoom="${esc(g.name)}" alt="${esc(g.name)}" style="width:100%;aspect-ratio:16/9;object-fit:cover;border:2px solid #111;border-radius:3px;image-rendering:pixelated;cursor:zoom-in">` : ''}
            <p class="small"><i>${esc(g.line)}</i></p>
            <div style="background:#faf8f3;border:1.5px solid #d8d3c4;padding:7px 9px;border-radius:4px">
              <b style="font-size:12px;text-transform:uppercase;color:#52525b">Required Quest Steps (${steps.length}):</b>
              <ol class="q-steps">${steps.map(st => `<li>${esc(st.label)}${st.c != null ? ` <code>(${st.c},${st.r})</code>` : ''}</li>`).join('')}</ol>
            </div>
            <p class="small" style="color:#15803d"><b>Unlocks:</b> ${esc(g.cleared)}</p>
            ${demoKey ? `<button type="button" class="btn gold sm" data-pop-demo="${demoKey}">▶ Launch Live ${esc(g.dir)} Encounter</button>` : ''}
          </div>`;
        }).join('')}
      </div>
      <h3>All ${keyItems.length} Collectible Plot Key Items (Satchel)</h3>
      <div class="grid" style="--w:280px">
        ${keyItems.map(k => `<div class="card" style="border-left:5px solid ${k.gate === 'west' ? '#16a34a' : k.gate === 'south' ? '#2563eb' : k.gate === 'east' ? '#d97706' : '#dc2626'}">
          <div style="display:flex;justify-content:space-between;align-items:center"><b>${k.ic} ${esc(k.name)}</b><span class="tag">${esc(k.gate)} gate</span></div>
          <p class="small" style="margin-top:4px">${esc(k.desc)}</p>
        </div>`).join('')}
      </div>
    `);
  }

  /* 3. Multi-Zone Quest Chains (All 9 Chains!) */
  if (chains.length) {
    sec('q-chains', `All ${chains.length} Multi-Zone Continent Quest Chains`, 'Trading sequences, forensic detective mysteries, optics alignments & fragile courier runs forcing exploration across ALL 16 biomes!', `
      <div class="q-grid">
        ${chains.map(c => `<div class="q-card" style="--qc:${SCOL[c.sci] || '#7c3aed'}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
            <h3>${esc(c.name)}</h3>
            <span class="tag" style="color:${SCOL[c.sci]}">${SNAME[c.sci]} · ${(c.steps || []).length} Steps</span>
          </div>
          <p class="small" style="color:#15803d"><b>Chain Reward:</b> ${esc(c.reward)}</p>
          <ol class="q-steps">
            ${(c.steps || []).map(st => `<li>${esc(typeof st === 'string' ? st : (st.desc || st.task || ''))}</li>`).join('')}
          </ol>
          ${c.id === 'snell7' ? `<button type="button" class="btn gold sm" data-pop-demo="snell_npc" style="margin-top:auto">💎 Meet Dr. Quartz-Head Snell (56,25)</button>` : ''}
        </div>`).join('')}
      </div>
    `);
  }

  /* 3B. Stardew-Style Museum Restoration Bundles (4 Bundles × 4 Biomes = 16 Specimens!) */
  if (bundles.length) {
    sec('q-museum', 'The Second Lab Specimen Hall · 4 Museum Restoration Bundles (16 Specimens)', 'Stardew Community-Centre style: explore 4 distinct biomes per wing to restore Lab City\'s Specimen Hall and unlock permanent bonuses!', `
      <div style="margin-bottom:10px"><button type="button" class="btn gold" data-pop-demo="museum_bundles">▶ Launch Live Interactive Specimen Hall Sandbox</button></div>
      <div class="q-grid">
        ${bundles.map(b => `<div class="q-card" style="--qc:${b.col}">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <h3>${b.ic} ${esc(b.name)}</h3>
            <span class="tag" style="color:${b.col}">4 Biomes</span>
          </div>
          <p class="small" style="color:#15803d"><b>Restoration Perk:</b> ${esc(b.perk)}</p>
          <ul class="q-steps">${b.items.map(it => `<li><b>${esc(it.name)}</b> — ${esc(it.zone)} <code>(${it.coord})</code></li>`).join('')}</ul>
        </div>`).join('')}
      </div>
    `);
  }

  /* 3C. Dynamic Weather & Weekend Quests + 4 Guild Character Arcs + 3 Steed-Gated Secret Hunts */
  if (wxQuests.length) {
    sec('q-dynamic', 'Weather & Weekend Quests (4) · Guild Arcs (4) · Steed Secret Hunts (3)', 'Time-, weather- & steed-triggered quests that reward checking back on Rainy, Sunny, Still-Air & Weekend days!', `
      <h3 style="margin-top:0">🌦️ Dynamic Weather &amp; Day-of-Week Quests (4)</h3>
      <div class="q-grid" style="margin-bottom:14px">
        ${wxQuests.map(w => `<div class="q-card" style="--qc:${w.col}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><h3>${esc(w.title)}</h3><span class="tag" style="color:${w.col}">${w.badge}</span></div>
          <div class="small muted">📍 ${esc(w.loc)}</div>
          <p class="small">${esc(w.desc)}</p>
          <div class="small" style="font-weight:700;color:#15803d">🎁 ${esc(w.reward)}</div>
          ${w.id === 'wx_sun_snell' ? `<button type="button" class="btn gold sm" data-pop-demo="snell_npc">▶ Preview Dr. Snell</button>` : w.id === 'wx_wknd_barge' ? `<button type="button" class="btn gold sm" data-pop-demo="shop_barge">⚓ Preview Weekend Barge</button>` : ''}
        </div>`).join('')}
      </div>
      <h3>🛡️ 4 Guild Character &amp; Heart Arcs</h3>
      <div class="q-grid" style="margin-bottom:14px">
        ${guildArcs.map(a => `<div class="q-card" style="--qc:${a.col}">
          <h3>${esc(a.title)}</h3>
          <div class="small" style="font-weight:700;color:${a.col}">👤 ${esc(a.leader)}</div>
          <div class="small muted">🧭 ${esc(a.stops)}</div>
          <p class="small">${esc(a.desc)}</p>
          <div class="small" style="font-weight:700;color:#15803d">🎁 ${esc(a.reward)}</div>
        </div>`).join('')}
      </div>
      <h3>🦘 3 Steed-Gated Secret &amp; Offshore Cove Hunts</h3>
      <div class="q-grid">
        ${steedHunts.map(h => `<div class="q-card" style="--qc:${h.col}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><h3>${esc(h.title)}</h3><span class="tag" style="color:${h.col}">${h.steed}</span></div>
          <div class="small muted">📍 ${esc(h.stops)}</div>
          <p class="small">${esc(h.desc)}</p>
          <div class="small" style="font-weight:700;color:#b45309">🎁 ${esc(h.reward)}</div>
        </div>`).join('')}
      </div>
    `);
  }

  /* 4. Side Quests, Exploration Quests & Daily Roamers */
  addGroup('Side Quests & Bounties');
  const SIDE_QUESTS = [
    { col: '#7c3aed', tag: 'CH. 2 · UNDERWORLD', name: 'Brass Conduit & Missing Goggle Hunt', loc: '(13,23) First-Lab Vent Pipe', desc: 'Descend the Abandoned Mine, discover Professor Cake\'s sulphur-stained left goggle wedged beside the cracked Underworld Seal, and recover the Brass Conduit to mend the Broken Bridge & Ancient Gate.', demo: 'seal' },
    { col: '#b45309', tag: 'CH. 3 · LAB CITY STORY', name: 'Confronting Professor Cake', loc: '(28,17) Fountain Square', desc: 'Hold up Cake\'s missing left goggle in Lab City Square — Cake confesses he tried to patch the Seal alone and shifts you from errand-runner to equal partner (also unlocks East Gate step 1!).', demo: 'cake' },
    { col: '#dc2626', tag: 'CH. 5 · RIVAL ARC', name: 'Prefect Vance Ambush & Redemption', loc: '(35,15) Clockfields', desc: 'A hybrid off-syllabus Thermal-Osmotic Chimera jams Vance\'s Red-Ink Stylus! Saving Vance with first-principles science turns them into a reluctant ally and earns their North Gate Pass.', demo: 'vance_ambush' },
    { col: '#f59e0b', tag: 'LAB CITY EXPLORATION', name: 'Circular 42-Z Reopening Tour', loc: '9 Lab City Buildings', desc: 'Visit 8/9 shuttered Lab City landmarks (Town Hall, Library, Conservatory, Apothecary, Lecture Theatre, Assay Office, Telegraph, Inn, Bathhouse & Foundry) to coax citizens back after Circular 42-Z!', demo: 'street_gossip' },
    { col: '#0284c7', tag: 'CONTINENT EXPLORATION', name: 'Four-Corner Field Survey', loc: 'NW · SW · NE · SE Edges', desc: 'Chart all four outer edges of the 60×38 continent — Greenhouse Canopy, Osmosis Lighthouse, Magnetic Sea-Stack & Echo Canyons Amphitheatre — for a big exploration haul!', demo: '' },
    { col: '#ea580c', tag: 'SIDE QUEST [SQ-N16]', name: 'The Goggles Union Walkout', loc: '(24,20) Lab City Quay', desc: 'Shop Steward Bifocal & Local 404 are picketing over stretched elastic straps ("EYES NOT FOREHEADS!"). Pass 2 lab-safety & elasticity questions → +55c & Flame-Test Goggles!', demo: 'goggles_walkout' },
    { col: '#16a34a', tag: 'LAB CITY INTRO', name: 'Captains Till & Bell\'s Mall Permit', loc: '(29,17) Grand Mall', desc: 'Collect 4 Guild counter-signatures across Lab City to open the upper tier of Captains Till & Bell\'s Two-Tier Guild Emporium & earn the Notary Stamp for Form 42-B!', demo: '' },
    { col: '#005e22', tag: 'BIO SIDE QUEST', name: 'Three Drops of Benedict\'s & Pollinator Union', loc: 'Deep Fungal Woods & Greenhouse', desc: 'Run Dr. Moss\'s reducing-sugar Benedict\'s food test and negotiate with the striking Pollinator Union bees inside The Old Mini Greenhouse!', demo: '' },
    { col: '#15803d', tag: 'FOOD TESTS · B2b', name: 'Balanced Lunchbox (4/4 Reagents)', loc: 'Lab City Mall', desc: 'Test Glucose Berries (Benedict\'s), Starch Oats (Iodine), Chickpea Pods (Biuret) & Kelp Oil (Ethanol) to unlock daily Lunchbox buffs for boss fights!', demo: '' },
    { col: '#dc2626', tag: 'DAILY CHECKPOINT', name: 'Proctor Margin\'s 2 cm Checkpoint', loc: '(30,6) Syllabus Road', desc: 'Help pedantic Proctor Margin inspect a baffled pigeon whose left talon crossed 0.4 cm into the 2 cm pink chalk margin! Daily +30c & +15 Crammer Rep.', demo: 'proctor_margin' },
    { col: '#d97706', tag: 'DAILY ACOUSTIC', name: 'Hark the Unheard\'s Echo Challenge', loc: '(52,31) Echo Canyons', desc: 'Measure canyon echo distances at 340 m/s (don\'t forget to halve 2d!) for Hark the Sandstone Acoustic Toad → daily +35c & +15 Physics Rep.', demo: 'hark_echo' },
    { col: '#92400e', tag: 'DAILY LAB CITY', name: 'Daily 3 cm Doorway Audit', loc: 'Lab City Streets', desc: 'Spot which Lab City doorway or Clockfields pendulum was shrunk by the First-Lab drone thermal-expansion blunder → +25c daily!', demo: 'doorway_audit' }
  ];

  sec('q-side-quests', `Side Quests, Exploration & Daily Encounters (${SIDE_QUESTS.length} + 7 Roamers)`, 'Playable story side quests, continent-wide exploration goals, daily checkpoints & rotating roaming NPCs', `
    <div id="popSandbox" class="pop-sandbox" hidden></div>
    <div class="q-grid">
      ${SIDE_QUESTS.map(q => `<div class="q-card" style="--qc:${q.col}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
          <h3>${esc(q.name)}</h3>
          <span class="tag" style="color:${q.col}">${esc(q.tag)}</span>
        </div>
        <div class="small muted">📍 ${esc(q.loc)}</div>
        <p class="small">${esc(q.desc)}</p>
        ${q.demo ? `<button type="button" class="btn gold sm" data-pop-demo="${esc(q.demo)}" style="margin-top:auto">▶ Launch / Preview Quest</button>` : ''}
      </div>`).join('')}
    </div>
    <h3>7 Daily Rotating Roaming Challengers (4 Cakeland + 3 Mainland)</h3>
    <div class="grid" style="--w:260px">
      <div class="card" style="border-top:5px solid #b45309"><b>💪 Flex Lactic</b> <span class="tag">Cakeland</span><p class="small">Level-scaling science arm-wrestle for coins &amp; Tuck Shop brews.</p><button type="button" class="btn gold sm" data-pop-demo="flex" style="margin-top:6px">▶ Preview</button></div>
      <div class="card" style="border-top:5px solid #0284c7"><b>🧪 Dodgy Dave</b> <span class="tag">Cakeland</span><p class="small">Myth-busting pedlar hawking "100% Chemical-Free Water"!</p><button type="button" class="btn gold sm" data-pop-demo="roam_dodgy_dave" style="margin-top:6px">▶ Preview</button></div>
      <div class="card" style="border-top:5px solid #7c3aed"><b>🤖 V.E.N.D.-0</b> <span class="tag">Cakeland</span><p class="small">Walking antique First-Lab vending machine demanding science CAPTCHAs.</p><button type="button" class="btn gold sm" data-pop-demo="roam_vend0" style="margin-top:6px">▶ Preview</button></div>
      <div class="card" style="border-top:5px solid #ca8a04"><b>🦺 Sergeant Safety</b> <span class="tag">Cakeland</span><p class="small">Triple-goggled meadow lab inspector cordoning off one daisy with 4 cones!</p><button type="button" class="btn gold sm" data-pop-demo="roam_safety" style="margin-top:6px">▶ Preview</button></div>
      <div class="card" style="border-top:5px solid #0f766e"><b>🧂 Salty Pete &amp; Pipette</b> <span class="tag">Mainland</span><p class="small">Patrols Shallows &amp; Alkali Flats testing titration &amp; salts (+1 Free Move!).</p><button type="button" class="btn gold sm" data-pop-demo="roam_pete" style="margin-top:6px">▶ Launch Live</button></div>
      <div class="card" style="border-top:5px solid #6366f1"><b>⚡ Kevin the Last Electron</b> <span class="tag">Mainland</span><p class="small">Zaps across Static Hills &amp; Clockfields looking for an outer-shell flatmate (+1 Free Move!).</p></div>
      <div class="card" style="border-top:5px solid #dc2626"><b>📋 The Lost Examiner</b> <span class="tag">Mainland</span><p class="small">Wanders northern roads muttering about unapproved ink colours (+1 Free Move!).</p></div>
    </div>
  `);

  /* 5. All 12 Weekly Bounties + 4 Multi-Stop Weekly Special Orders */
  if (bounties.length) {
    sec('q-bounties', `12 Weekly Bounties + ${specOrders.length} High-Payout Special Orders (${esc(thisWeek.week)})`, 'Quick 1-Q Noticeboard Bounties (+40c) paired with Stardew-style multi-biome Special Orders (135c–160c) for saving up toward Luxury gear!', `
      ${specOrders.length ? `<h3 style="margin-top:0">🌟 4 Weekly Special Orders (Multi-Biome · 135c–160c)</h3>
      <div class="q-grid" style="margin-bottom:14px">
        ${specOrders.map(so => `<div class="q-card" style="--qc:${SCOL[so.sci] || '#b45309'}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><h3>${esc(so.title)}</h3><span class="tag" style="color:#b45309">+${so.coins}c</span></div>
          <div class="small muted">🧭 ${esc(so.stops)}</div>
          <p class="small">${esc(so.desc)}</p>
        </div>`).join('')}
      </div>` : ''}
      <h3>📋 12 Auto-Rotating Noticeboard Bounties (3 Active Weekly)</h3>
      <div class="grid" style="--w:280px">
        ${bounties.map(b => `<div class="card" style="border-top:5px solid ${activeBIds.has(b.id) ? '#16a34a' : '#94a3b8'};background:${activeBIds.has(b.id) ? '#f0fdf4' : '#fff'}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><b>${esc(b.title)}</b>${activeBIds.has(b.id) ? '<span class="tag" style="color:#16a34a">ACTIVE THIS WEEK</span>' : `<span class="tag">${esc((b.sci || '').toUpperCase())}</span>`}</div>
          <p class="small" style="margin:4px 0">${esc(b.desc)}</p>
          <div class="small" style="font-weight:700;color:#b45309">${esc(b.reward)}</div>
        </div>`).join('')}
      </div>
    `);
  }

  /* 6. Chapter 11 Endgame: Buried First Lab & Five Dilemmas */
  addGroup('Endgame & Pacing');
  if (dilemmas.length) {
    sec('q-finale', 'Chapter 11 Endgame · Buried First Lab, 5 Moral Dilemmas & Crumbmaw Finale', 'After clearing all 4 First-Lab stages with M.A.R.V.-42, students decide 5 morally grey dilemmas that permanently engrave "THE SECOND LAB" plaque!', `
      <div class="grid" style="--w:340px;margin-bottom:12px">
        ${dilemmas.map((d, i) => `<div class="card" style="border-left:6px solid #7c3aed">
          <div style="font:800 11px ui-monospace,monospace;color:#7c3aed">DILEMMA ${i + 1} OF ${dilemmas.length}</div>
          <h3 style="margin:2px 0 6px">${esc(d.title)}</h3>
          <p class="small" style="margin-bottom:6px">${esc(d.prompt || '')}</p>
          <div class="small" style="background:#f0fdf4;border:1.5px solid #86efac;padding:5px 8px;margin-bottom:4px"><b>Option A:</b> ${esc(d.a)}</div>
          <div class="small" style="background:#fffbeb;border:1.5px solid #fde047;padding:5px 8px"><b>Option B:</b> ${esc(d.b)}</div>
        </div>`).join('')}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn gold" data-pop-demo="first_lab_marv42">▶ Launch Buried First Lab (M.A.R.V.-42)</button>
        <button type="button" class="btn gold" data-pop-demo="second_lab_plaque">▶ Preview "THE SECOND LAB" Plaque</button>
        <button type="button" class="btn gold" data-pop-demo="crumbmaw_finale">▶ Launch 3-Phase Crumbmaw Convergence Finale</button>
      </div>
    `);
  }

  /* 7. Typical Full Playthrough Pacing */
  sec('playthrough', 'Typical Full Playthrough Pacing', 'Expected levels, active days, playtime & IGCSE questions answered across Chapters 1–11', `
    <p class="lede">Breadventure Land moves at the pace of real revision — players earn moves each night plus a daily revision bonus, level up from XP (capped by secured IGCSE spec points from Level 6 onward), and unlock gates in order. Switch student pace below:</p>
    <div class="pt-pace" id="ptPaceBar">
      <b>Student pace:</b>
      <button type="button" data-pace="casual">🐢 Casual (1 mission / 2–3 days)</button>
      <button type="button" data-pace="typical" class="on">🎒 Typical IGCSE Student (~4 missions/wk)</button>
      <button type="button" data-pace="keen">🚀 Keen Reviser (Daily missions + cards)</button>
      <span class="small muted" id="ptPaceLabel" style="margin-left:auto"></span>
    </div>
    <div class="pt-kpis" id="ptKpis"></div>
    <div class="wrapx"><table><thead><tr><th>Story Phase</th><th>Active Days</th><th>Playtime</th><th>Level &amp; Spec Pts</th><th>Guild Rank</th><th>Questions Answered</th><th>What the Player Unlocks &amp; Beats</th></tr></thead><tbody id="ptBody"></tbody></table></div>
  `);

  window.SC.mountPage(B, () => {
    if (typeof CBSQuestTree !== 'undefined' && $('scQuestTreeBlueprint')) {
      CBSQuestTree.mount($('scQuestTreeBlueprint'), { showCounts: false, defaultScope: 'all', defaultSelected: 'k1_spore' });
    }
    const PT_MODES = {
      casual: {
        lbl: '~10–12 mins, 2–3× a week (~35–45 Qs/wk)', time: '14–18 weeks', subTime: '~36–46 active days · ~11–14 hrs total',
        lv: 'Lv 24–28', subLv: '95–118 secured spec points (DA)', qs: '~1,450–1,800 Qs', subQs: 'Across Missions, Bosses, Dens & Dungeons',
        rows: [
          ['Ch. 1 · Cakeland & 3 Keys', 'Days 1–9', '2–2.5 hrs', 'Lv 1 → 5 (0–5 pts)', '—', '~160–210 Qs', 'Explores Cakeland, defeats Crumb Goblin & rallies on Spore Lord, Granitus & Acid Hydra to free Professor Cake.'],
          ['Ch. 2 · Mine & Underworld', 'Days 10–19', '4.5–5.5 hrs', 'Lv 5 → 9 (5–20 pts)', '—', '~420–530 Qs', 'Clears 5-floor Abandoned Mine, finds Cake\'s goggle & Brass Conduit, calms Ch. 2 bosses & repairs the Broken Bridge.'],
          ['Ch. 3–5 · Ring 1 (Lab City & Valley)', 'Days 20–29', '7–8.5 hrs', 'Lv 9 → 14 (20–45 pts)', 'Rank 1 → 2', '~720–900 Qs', 'Confronts Cake, clears Lab City\'s 4 Plot Gates, joins 1–2 guilds, saves Vance & calms Mito / Pentahydrate / Mayor.'],
          ['Ch. 6–8 · Ring 2 (Gates 3–6 & Classes)', 'Days 30–37', '9.5–11.5 hrs', 'Lv 14 → 19 (45–70 pts)', 'Rank 2 → 3', '~1,050–1,300 Qs', 'Unlocks Archimedes\'s Duck / Wheelie Bin, clears Ring 2 bosses & hits Guild Rank 3 to unlock a Specialist Class!'],
          ['Ch. 9–10 · Ring 3 (Gates 7–8 & Coves)', 'Days 38–42', '11–13 hrs', 'Lv 19 → 24 (70–95 pts)', 'Rank 3', '~1,280–1,580 Qs', 'Reaches Prism Peaks, Echo Canyons & The Syllabus; finishes 3 Chains & beats 90-Minute Invigilator.'],
          ['Ch. 11 · Buried First Lab & Finale', 'Days 43–46', '12–14 hrs', 'Lv 24–28 (95–118 pts)', 'Rank 3–4', '~1,450–1,800 Qs', 'Unlocks Buried First Lab, passes M.A.R.V.-42 trials, locks 5 Dilemmas & re-links the Pre-Spec Trio!', true],
          ['Post-Game · 100% Mastery', 'Exam Season', '30–40 hrs', 'Lv 45 → 86 (403/403 pts)', 'All 4 Rank 5', '~3,500–4,200 Qs', 'Secures all 403 Double Award spec points, all 14 Sticky Notes, all 13 Classes & 100% wardrobe.']
        ]
      },
      typical: {
        lbl: '~12–15 mins, 4× a week (~75–95 Qs/wk)', time: '10–13 weeks', subTime: '~45–56 active days · ~13–17 hrs total',
        lv: 'Lv 26–30', subLv: '105–128 secured spec points (~28% DA)', qs: '~1,750–2,150 Qs', subQs: 'Steady spaced repetition + 2-day securing',
        rows: [
          ['Ch. 1 · Cakeland & 3 Keys', 'Days 1–8', '2–2.5 hrs', 'Lv 1 → 5 (0–6 pts)', '—', '~180–230 Qs', 'Learns combat, clears starter dens & rallies on Spore Lord, Granitus & Acid Hydra to rescue Professor Cake.'],
          ['Ch. 2 · Mine & Underworld', 'Days 9–17', '4.5–5.5 hrs', 'Lv 5 → 10 (6–24 pts)', '—', '~470–580 Qs', 'Digs through Abandoned Mine (Lv 7), visits Underworld & Thermal Springs, calms Ch. 2 bosses & fixes the Bridge.'],
          ['Ch. 3–5 · Ring 1 (Lab City & Valley)', 'Days 18–28', '7.5–9 hrs', 'Lv 10 → 15 (24–48 pts)', 'Rank 1 → 2', '~820–1,000 Qs', 'Unlocks Lab City\'s 4 Plot Gates, earns Shopping Trolley & Archimedes\'s Duck, saves Vance & calms Ring 1 bosses.'],
          ['Ch. 6–8 · Ring 2 (Gates 3–6 & Classes)', 'Days 29–39', '10–12.5 hrs', 'Lv 15 → 20 (48–76 pts)', 'Rank 2 → 3', '~1,200–1,480 Qs', 'Explores Old Mini Greenhouse, Osmosis Fjord & Alkali Flats; hits Rank 3 to unlock first Specialist Class.'],
          ['Ch. 9–10 · Ring 3 (Gates 7–8 & Coves)', 'Days 40–49', '12–15 hrs', 'Lv 20 → 25 (76–102 pts)', 'Rank 3 → 4', '~1,520–1,860 Qs', 'Clears Magnetic Badlands, Prism Peaks, Echo Canyons & The Syllabus; finishes all 3 Multi-Zone Chains.'],
          ['Ch. 11 · Buried First Lab & Finale', 'Days 50–56', '13–17 hrs', 'Lv 26–30 (105–128 pts)', 'Rank 4', '~1,750–2,150 Qs', 'Unseals Buried First Lab, completes M.A.R.V.-42 trials, locks 5 Dilemmas & renames Lab City to The Second Lab!', true],
          ['Post-Game · 100% Mastery', 'Full School Year', '32–42 hrs', 'Lv 45 → 86 (403/403 pts)', 'All 4 Rank 5', '~3,600–4,500 Qs', 'Secures all 403 Double Award spec points, collects all 14 Sticky Notes & maxes every guild to Rank 5.']
        ]
      },
      keen: {
        lbl: '~20 mins daily (1–2 missions + flashcards, ~150+ Qs/wk)', time: '7–9 weeks', subTime: '~48–55 active days · ~15–18 hrs total',
        lv: 'Lv 28–32', subLv: '115–135 secured spec points (~32% DA)', qs: '~1,950–2,350 Qs', subQs: 'High mastery & rapid guild rank-ups',
        rows: [
          ['Ch. 1 · Cakeland & 3 Keys', 'Days 1–6', '2–2.5 hrs', 'Lv 1 → 6 (0–6 pts)', '—', '~200–250 Qs', '3–4 missions/day + flashcards hits Lv 5 fast; clears surface dens & rallies on the 3 Key Bosses.'],
          ['Ch. 2 · Mine & Underworld', 'Days 7–15', '4.5–5.5 hrs', 'Lv 6 → 11 (6–28 pts)', '—', '~520–640 Qs', 'Clears 5-floor Abandoned Mine at Lv 7, beats Underworld & Ch. 2 bosses, crosses to Chapter 3 by Week 2.'],
          ['Ch. 3–5 · Ring 1 (Lab City & Valley)', 'Days 16–24', '7.5–9 hrs', 'Lv 11 → 15 (28–50 pts)', 'Rank 1 → 2', '~880–1,050 Qs', 'Shopping Trolley + Equilibrium Spring + Lunchbox to blitz Ring 1 & unlock all 4 Lab City Plot Gates.'],
          ['Ch. 6–8 · Ring 2 (Gates 3–6 & Classes)', 'Days 25–36', '11–13 hrs', 'Lv 15 → 21 (50–80 pts)', 'Rank 2 → 3', '~1,320–1,580 Qs', 'Chains daily Bosses, Solo Dens & Dungeons v2 to unlock Rank 3 Classes across multiple guilds.'],
          ['Ch. 9–10 · Ring 3 (Gates 7–8 & Coves)', 'Days 37–47', '13.5–16 hrs', 'Lv 21 → 26 (80–108 pts)', 'Rank 3 → 4', '~1,700–2,050 Qs', 'Clears Obsidian Tunnel, Pneumatic Tube, Ring 3 Bosses, offshore coves & all 3 Chains.'],
          ['Ch. 11 · Buried First Lab & Finale', 'Days 48–55', '15–18 hrs', 'Lv 26–30 (110–130 pts)', 'Rank 4–5', '~1,900–2,300 Qs', 'Unseals Buried First Lab, passes M.A.R.V.-42 trials & locks all 5 Dilemmas with ~30% of the spec secured!', true],
          ['Post-Game · 100% Mastery', '~90–110 days', '32–42 hrs', 'Lv 45 → 86 (403/403 pts)', 'All 4 Rank 5', '~3,600–4,500+ Qs', 'Full pre-exam sweep securing all 403 Double Award spec points and maxing every guild to Rank 5.']
        ]
      }
    };
    const drawPT = key => {
      const m = PT_MODES[key] || PT_MODES.typical;
      if ($('ptPaceLabel')) $('ptPaceLabel').textContent = m.lbl;
      if ($('ptKpis')) $('ptKpis').innerHTML = `
        <div class="pt-kpi g"><div class="lbl">Story Clear Time (Chapters 1 → 11)</div><div class="big">${m.time}</div><div class="sub">${m.subTime}</div></div>
        <div class="pt-kpi y"><div class="lbl">Adventurer Level at Finale</div><div class="big">${m.lv}</div><div class="sub">${m.subLv}</div></div>
        <div class="pt-kpi"><div class="lbl">IGCSE Questions Answered</div><div class="big">${m.qs}</div><div class="sub">${m.subQs}</div></div>
        <div class="pt-kpi r"><div class="lbl">Chapters 3–11 Continent Scale</div><div class="big">${hasExp ? BL_EXP.POIS.length : 70} POIs · 31 Fights</div><div class="sub">10 Bosses · 9 Dens · 12 Wild Creatures · 60 Sub-Places · 7 Dungeons</div></div>`;
      if ($('ptBody')) $('ptBody').innerHTML = m.rows.map(r => `<tr class="${r[7] ? 'pt-end' : ''}"><td><b>${r[0]}</b></td><td><b>${r[1]}</b></td><td>${r[2]}</td><td><b>${r[3]}</b></td><td>${r[4]}</td><td><b>${r[5]}</b></td><td class="small">${r[6]}</td></tr>`).join('');
    };
    drawPT('typical');
    if ($('ptPaceBar')) $('ptPaceBar').onclick = e => {
      const b = e.target.closest('[data-pace]'); if (!b) return;
      $('ptPaceBar').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      drawPT(b.dataset.pace);
    };
  }, { showDock: false });
};
