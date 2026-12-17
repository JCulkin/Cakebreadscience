/* Breadventure Land Showcase View — Hub & Active Decisions (?view=hub)
   HARD RULE: Show every single item literally right next to its Keep / Tweak / Cut buttons! */
window.SC_VIEWS = window.SC_VIEWS || {};
window.SC_VIEWS.hub = function() {
  const { hasExp, bosses, rvVoteBlock, secNoteBlock } = window.SC;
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

  addGroup('Active Decisions (1)');

  B.BLOCKS.push(`<div id="part1-decisions" class="half-banner dec">
    <div>
      <span class="pill">ALL 14 DUNGEONS UPGRADED WITH RANDOM SUSPENSE &amp; SURPRISES!</span>
      <h2>Test the New Dungeon Suspense Engine (Mystery Tiles · Mimic Chests · Torchlight Fog · Shaft Gambles!)</h2>
      <p>Every dungeon across <b>Cakeland, the Underworld &amp; the Mainland</b> now rolls live random events on every run — click any dungeon below to feel the difference 1:1 right here!</p>
    </div>
    <a class="btn gold sm" href="#hub-directory">↓ Jump to 5 Showcase Wings</a>
  </div><div id="popSandbox" class="pop-sandbox" hidden></div><div id="rvRoot">`);

  sec('dec-dun-suspense', 'All 14 Dungeons: Random Suspense, Mystery Tiles, Mimics & Seam Gambles!', 'Play any of the 3 dungeon engines below — every single run now has torchlight fog, 3 mystery ❓ tiles, 30% Mimic Chests, risky relic valves, and live shaft seam events!', `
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
