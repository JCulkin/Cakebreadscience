/* Breadventure Land Showcase View — Wearables, Dungeons & Mechanics (?view=gear) */
window.SC_VIEWS = window.SC_VIEWS || {};
window.SC_VIEWS.gear = function() {
  const { hasExp, dungeons, icons, monsters20, qs, bySci, renderDunIconPreview } = window.SC;
  const B = window.SC.createBuilder();
  const { addGroup, addPartBanner, sec } = B;

  addGroup('Wearables, Stores & Companions');
  addPartBanner('green', '🎒 Wearables, Rotating Stores, Dungeons & Mechanics', 'All 10 new Luxury Wearables (290c–1,200c), All 8 Stores with Day/Weather/Random rotating stock + Weekend Travelling Lab-Barge, 25 Steeds/Familiars/Charms, playable Dungeons & Rules');
  const expBiomeCounts = {};
  if (hasExp) {
    for (let r = 0; r < BL_EXP.CROWS; r++) for (let c = 0; c < BL_EXP.CCOLS; c++) {
      const bm = BL_EXP.biomeAt(c, r); expBiomeCounts[bm] = (expBiomeCounts[bm] || 0) + 1;
    }
  }

  /* Full 8-Store Rotating Stock Matrix */
  if (hasExp && BL_DUN.SHOPS) {
    const tuckToday = BL.tuckStockToday ? BL.tuckStockToday() : Object.keys(BL.BREWS);
    sec('gal-stores', 'All 8 Stores · Luxury Tiers & Day / Weather / Random Rotating Stock', 'Cakeland Tuck Shop + Mole-Folk Stall + Lab City Mall Luxury Counter + 5 Zone Micro-Shops + Fri–Sun Weekend Travelling Lab-Barge!', `
      <div id="popSandbox" class="pop-sandbox" hidden></div>
      <div class="grid" style="--w:340px">
        <div class="card" style="border-top:6px solid #16a34a">
          <b>🛒 Cakeland Tuck Shop (6,5) &amp; Mole-Folk Stall (18,27)</b>
          <p class="small muted" style="margin:2px 0 6px">Core brews (20–40c) + 3 rotating high-tier specials (95c–160c) changing by day of the week!</p>
          <ul class="q-steps">${Object.entries(BL.BREWS).map(([k, br]) => `<li><b>${esc(br.name)}</b> (<b>${br.cost}c</b>)${br.rare ? (tuckToday.includes(k) ? ' <span class="tag" style="color:#16a34a">IN STOCK TODAY</span>' : ' <span class="tag" style="color:#b45309">ROTATING</span>') : ''} — ${esc(br.what)}</li>`).join('')}</ul>
        </div>
        ${Object.entries(BL_DUN.SHOPS).map(([sid, sh]) => {
          const live = BL_DUN.getShopStock ? BL_DUN.getShopStock(sid) : { open: true, items: sh.stock || [], upcoming: [] };
          return `<div class="card" style="border-top:6px solid ${sh.weekendOnly ? '#9a3412' : '#0284c7'}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
              <b>🛍️ ${esc(sh.name)}</b>
              <span class="tag" style="color:${live.open ? '#16a34a' : '#b45309'}">${live.open ? 'OPEN TODAY' : 'FRI–SUN ONLY'}</span>
            </div>
            <div class="small muted">${esc(sh.zone)} · ${esc(sh.npc)}</div>
            <ul class="q-steps" style="margin-top:5px">${(sh.stock || []).map(it => `<li><b>${esc(it.name)}</b> (<b>${it.cost}c</b>)${it.tag ? ` <span class="tag">${it.tag}</span>` : ''} — ${esc(it.desc)}</li>`).join('')}</ul>
            ${(sh.randomPool || []).length ? `<div class="small" style="margin-top:6px;padding:5px 7px;background:#fffbeb;border:1.5px dashed #d97706"><b>🎲 Random Daily Rare/Luxury Pool (${sh.randomCount || 1}/day):</b> ${sh.randomPool.map(r => `<b>${esc(r.name)}</b> (${r.cost}c)`).join(' · ')}</div>` : ''}
            <button type="button" class="btn gold sm" data-pop-demo="shop_${sid}" style="margin-top:8px">▶ Open Live ${esc(sh.name)}</button>
          </div>`;
        }).join('')}
      </div>
    `);
  }

  /* 3.7 Items, Approved Expansion Gear, Steeds, Familiars, Charms & Lunchbox */
  const oneItem = it => {
    const fig = PIXEL.figure(ADV_PUT({}, it), PIXEL.DEFAULT), fx = ADV_FX_TXT(it.fx);
    return `<div class="card item"><img loading="lazy" class="px ic" src="${PIXEL.item(it.id)}" alt=""><img loading="lazy" class="px fig" src="${fig}" alt="">
      <div><b>${esc(it.name)}</b> <span class="tag r-${it.r}">${ADV_TAG(it)}</span>
      <p class="small" style="margin-top:2px">${ADV_WHERE(it)}${it.s ? ` · <span style="font-weight:700;color:${SCOL[it.s]}">${SNAME[it.s]}</span>` : ''}${ADV_STATS_TXT(it) ? ' · <b>' + ADV_STATS_TXT(it) + '</b>' : ''}</p>
      ${fx.map(f => `<p class="small" style="color:#7c2d12;font-weight:700">★ ${esc(f)}</p>`).join('')}
      <p class="small" style="margin-top:2px"><i>${esc(it.d)}</i></p><p class="small muted">From: ${esc(it.from)}</p></div></div>`;
  };
  const chestPool = C => { const no = new Set([...Object.values(BL.PLACES).map(P => P.item).filter(Boolean), 'calc67']); return ADV_ITEMS.filter(i => i.r !== 'legend' && i.from !== 'Starter outfit' && !i.exp && !no.has(i.id) && (C.dark ? i.dark : C.rar.includes(i.r))); };
  const STEED_STUDIO = { trolley:'steed_trolley', chair:'steed_chair', bin:'steed_bin', hopper:'steed_hopper', woodlouse:'steed_woodlouse', pogo:'steed_pogo', mower:'steed_mower', pennyfarthing:'steed_pennyfarthing', maglev:'steed_maglev' };
  const FAM_MINI = { tardigrade:'pet_tardigrade', axolotl:'pet_axolotl', petri:'pet_petri', potassium:'pet_potassium', saltcrystal:'pet_saltcrystal', cat:'pet_cat', kg:'pet_kg', albinoaxolotl:'pet_albinoaxolotl', teslacoil:'pet_teslacoil' };
  const CHARM_MINI = { star:'pc_star', rubber:'pc_rubber', pencil:'pc_pencil', ruler:'pc_ruler', highlighter:'pc_highlighter', tippex:'pc_tippex', glue:'pc_glue' };
  const FOOD_MINI = { oats:'fg_oats', berries:'fg_berries', pods:'fg_chickpea', kelp:'fg_kelp' };
  const REAG_MINI = { iodine:'rg_iodine', benedict:'rg_benedict', biuret:'rg_biuret', ethanol:'rg_ethanol' };
  const EXP_WEARABLES = ADV_ITEMS.filter(i => i.exp);
  const reagentName = id => (BL_SYS.REAGENTS.find(r => r.id === id) || {}).name || id;
  sec('gal-items', 'Items, Steeds, Familiars, Charms & Lunchbox', `${ADV_ITEMS.length} live wearables (incl. ${EXP_WEARABLES.length} Mainland boss/dungeon drops) + 21 Steeds/Familiars/Charms`, `
    ${hasExp ? `
      <h3>9 Steeds (Till &amp; Bell's Mall · Studio Pixel Art, incl. 2 Luxury)</h3>
      <div class="grid" style="--w:240px">${BL_SYS.STEEDS.map(st => `<div class="card">
        <div class="stage day"><img class="px" src="${studioSrc('world', STEED_STUDIO[st.id])}" width="84" height="84" alt="${esc(st.name)}" data-zoom="${esc(st.name)}"></div>
        <div style="display:flex;justify-content:space-between"><b>${esc(st.name)}</b><span class="exp-badge">${st.cost}c</span></div>
        <p class="small" style="margin-top:3px">${esc(st.perk)}</p>
      </div>`).join('')}</div>

      <h3>9 Lab Familiars &amp; 7 Pencil Case Charms</h3>
      <div class="grid" style="--w:240px">${BL_SYS.FAMILIARS.map(f => `<div class="card">
        <div class="stage day" style="min-height:82px"><img class="px" src="${miniSrc(FAM_MINI[f.id])}" width="64" height="60" alt="${esc(f.name)}" data-zoom="${esc(f.name)}"></div>
        <div style="display:flex;justify-content:space-between"><b>${esc(f.name)}</b><span class="exp-badge">${f.cost ? f.cost + 'c' : 'Free'}</span></div>
        <span class="tag">${esc(f.sci)}</span><p class="small" style="margin-top:2px">${esc(f.perk)}</p>
      </div>`).join('')}</div>
      <div class="grid" style="--w:230px;margin-top:10px">${BL_SYS.CHARMS.map(ch => `<div class="card">
        <div class="stage soft" style="min-height:68px"><img class="px" src="${miniSrc(CHARM_MINI[ch.id])}" width="48" height="48" alt="${esc(ch.name)}"></div>
        <div style="display:flex;justify-content:space-between"><b>${esc(ch.name)}</b><span class="exp-badge">${ch.cost}c</span></div>
        <p class="small" style="margin-top:2px">${esc(ch.perk)}</p>
      </div>`).join('')}</div>

      <h3>Biomolecule Lunchbox (B2c Food Tests) &amp; Lab City Lost &amp; Found</h3>
      <div class="grid" style="--w:420px">
        <div class="card">
          <h3 style="margin-top:0">🍱 Biomolecule Lunchbox (+15% Coins &amp; Rep; +25% Compost Whisperers)</h3>
          <table><thead><tr><th>Sample</th><th>Reagent</th><th>Positive Colour Change</th></tr></thead><tbody>
            ${BL_SYS.FOOD_SAMPLES.map(f => `<tr><td><img class="px" src="${miniSrc(FOOD_MINI[f.id])}" width="26" style="vertical-align:middle;margin-right:6px" alt=""><b>${esc(f.name)}</b></td><td><img class="px" src="${miniSrc(REAG_MINI[f.reagent])}" width="26" style="vertical-align:middle;margin-right:4px" alt="">${esc(reagentName(f.reagent))}</td><td class="small">${esc(f.result)}</td></tr>`).join('')}
          </tbody></table>
        </div>
        <div class="card">
          <h3 style="margin-top:0">📦 Lab City Lost &amp; Found (All ${(BL_SYS.LOST_FOUND_POOL || []).length} Daily Lucky-Dip Prizes)</h3>
          <ul style="margin:6px 0 0 18px;font-size:13.5px">${(BL_SYS.LOST_FOUND_POOL || []).map(p => `<li>${esc(p.text)}</li>`).join('')}</ul>
        </div>
      </div>

      <h3>17 Approved Expansion Wearable Gear Items (Live in Wardrobe · Boss &amp; Dungeon Drops!)</h3>
      <div class="grid" style="--w:340px">${EXP_WEARABLES.map(oneItem).join('')}</div>
    ` : ''}

    <h3>Treasure Chests (Live)</h3>
    <div class="grid" style="--w:260px">${Object.entries(BL.CHESTS).map(([id, C]) => `<div class="card" style="text-align:center"><div style="display:flex;justify-content:center;gap:10px;background:${id === 'cursed' ? '#2b2733' : '#b9d77f'};padding:8px;border:2px solid ${C.glow}"><img class="px" src="${ADV.icon('chest', C.col)}" style="width:58px" alt=""><img class="px" src="${ADV.icon('chest_open', C.col)}" style="width:58px" alt="">${id === 'wood' ? `<img class="px" src="${ADV.icon('mimic', C.col)}" style="width:58px" alt="">` : ''}</div>
      <h3 style="margin:6px 0 2px">${esc(C.name)}</h3><p class="small">🪙 ${C.coins[0]}–${C.coins[1]} · ${esc(C.odds)} · ${chestPool(C).length} items</p></div>`).join('')}</div>

    <h3>All ${ADV_ITEMS.length} Live Wearable Items</h3>
    ${ADV_GROUPS.map(sl => {
      const a = ADV_ITEMS.filter(i => i.slot === sl.k).sort((x, y) => (x.lv || 1) - (y.lv || 1));
      return `<details style="margin-bottom:8px;border:2px solid var(--ink);background:var(--paper);padding:8px 12px"><summary style="font:900 18px 'Barlow Condensed',sans-serif;text-transform:uppercase;cursor:pointer">${esc(sl.name)} <span class="cnt">(${a.length} items)</span></summary><div class="grid" style="--w:340px;margin-top:10px">${a.map(oneItem).join('')}</div></details>`;
    }).join('')}
  `);

  /* 3.8 Micro-Shops, Roadside Oddities, Coves & Chapters 1–2 Places */

  addGroup('Dungeons & Mechanics');
  sec('playable-dungeons', 'Playable Underworld Dungeons (Live Prototypes!)', 'Try all 3 approved dungeon gameplay loops right here + Twin-Torch DUN-ICO-D map icon', `
    <div class="card" style="border-left:6px solid #16a34a;background:#f0fdf4;margin-bottom:12px">
      <b>✓ Approved Twin-Torch Skull-and-Swords Dungeon Map Icon (DUN-ICO-D)</b>
      <div style="max-width:440px;margin-top:8px">${renderDunIconPreview('D')}</div>
    </div>
    <div class="grid" style="--w:340px">
      <div class="card">
        <div class="rv-meta"><span class="tag" style="color:#15803d">LIVE · Concept B (The Bone Library 9,23)</span></div>
        <div id="demoDunB" class="dun-vis" style="margin:6px 0"></div>
        <b>Walkable 5×5 Pixel Room</b>
        <p class="small">0 overworld moves; walk tile-by-tile, open fossil chests, calm guard with 1 Bio Q, grab key &amp; unlock exit.</p>
      </div>
      <div class="card">
        <div class="rv-meta"><span class="tag" style="color:#b45309">LIVE · Concept D (The Abandoned Mine 12,4)</span></div>
        <div id="demoDunD" class="dun-vis" style="margin:6px 0"></div>
        <b>Vertical Push-Your-Luck Dig Shaft</b>
        <p class="small">Dig deeper (1× → 3× haul + permanent Underworld Lift at Depth 5) or bank safely before 2 wrong answers snap the rope!</p>
      </div>
      <div class="card">
        <div class="rv-meta"><span class="tag" style="color:#7c3aed">LIVE · B+D Hybrid (The Crystal Vault 11,17)</span></div>
        <div id="demoDunBD" class="dun-vis" style="margin:6px 0"></div>
        <b>"The Delve-Floor" Hybrid</b>
        <p class="small">Walkable 5×5 crystal rooms with BOTH a left-wall 🏃 Escape Rope (bank bag) AND guarded right-wall 🪜 Ladder Deeper (2×/3× loot!).</p>
      </div>
    </div>
  `);
  /* 3.6 Dungeons (Chapters 1–2 + All 7 Upgraded Interactive Mainland Dungeons) */
  sec('gal-dungeons', 'Dungeons', `${dungeons.length} Chapters 1–2 Dungeons + ${hasExp ? Object.keys(BL_DUN.DUNGEONS).length : 0} Upgraded Interactive Mainland Dungeons`, `
    ${hasExp ? `
      <h3>7 Upgraded Interactive Mainland Dungeons (Chapters 3–11 · 5×5 Vaults, Deep Push-Your-Luck Shafts &amp; Delve Ruins)</h3>
      <div class="grid" style="--w:420px">${Object.values(BL_DUN.DUNGEONS).map(d => {
        const poi = BL_EXP.POIS.find(p => p.dun === d.id);
        const eng = d.engine || {};
        return `<div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><h3 style="margin:0">${poi ? poi.ic + ' ' : '🚪 '}${esc(d.name)}</h3><span class="tag" style="background:#111;color:#facc15">${esc(eng.tag || 'INTERACTIVE')}</span></div>
          <div style="margin:4px 0"><span class="tag" style="color:${SCOL[d.sci]}">${SNAME[d.sci]}</span><span class="tag">${esc(d.zone)}${poi ? ` (${poi.c},${poi.r})` : ''}</span><span class="tag" style="color:#16a34a">${esc(d.reward)}</span></div>
          <button type="button" class="btn gold sm" data-pop-demo="dun_${d.id}" style="margin:4px 0 8px">▶ Play 1:1 Interactive Dungeon</button>
          <div class="choice-box"><b>${esc(d.choice.title)}</b><p style="margin:3px 0">${esc(d.choice.prompt)}</p>
            <ul>${d.choice.opts.map(o => `<li><b>${esc(o.lbl)}</b> → ${esc(o.out)}${o.note ? ` <span class="exp-badge">Sticky Note #${o.note}</span>` : ''}</li>`).join('')}</ul>
          </div>
        </div>`;
      }).join('')}</div>
    ` : ''}
    <h3>Chapters 1–2 Live Dungeons (${dungeons.length})</h3>
    <div class="grid" style="--w:400px">${dungeons.map(([k, P]) => `<div class="card" id="pl-${k.replace(',', '-')}"><div class="mon"><img class="px" src="${ic(P.icon)}" alt="" style="background:${layerOf(k) === 'Underworld' ? '#6b6475' : '#b9d77f'}"><div><b>${esc(P.name)}</b>
      ${P.science ? `<span class="tag" style="color:${SCOL[P.science]}">${SNAME[P.science]}</span>` : '<span class="tag">Mixed</span>'}<span class="tag">${layerOf(k)} · ${k}</span><span class="tag" style="color:#7c3aed">🔓 Lv ${ADV.unlockLv(k === BL.MINE ? 'mine' : 'dungeons')}</span>
      <p class="small" style="margin-top:4px">${esc(P.text)}</p></div></div>
      ${BL.dungeonSVG ? BL.dungeonSVG(k, 0, { preview: true }) : ''}
      <dl class="kv"><dt>Floors</dt><dd>${P.rooms.map((r, i) => `${i + 1}. ${esc(r)}`).join('<br>')}</dd><dt>Sub-topics</dt><dd>${P.subs.map(s => `<span class="tag" style="color:${SCOL[s[0]]}">${s.slice(1)}</span>${esc(subName(s))}`).join('<br>')}</dd></dl></div>`).join('')}</div>
  `);

  const todayWx = hasExp ? BL_EXP.dailyWeather() : null;
  const thisWeekBoard = hasExp ? BL_EXP.weeklyBounties() : { week: '', items: [] };
  const activeBIds = new Set((thisWeekBoard.items || []).map(x => x.id));
  sec('gal-brews', 'Brews, Spells, Weather & Weekly Bounties', 'Tuck Shop brews, live spells, weekly events, 3 daily weather modes & 12 auto-rotating bounties', `
    <div class="grid" style="--w:380px">
      <div class="card"><h3 style="margin-top:0">Tuck Shop Brews</h3><table>${Object.values(BL.BREWS).map(b => `<tr><td>${ADV.ui(b.px, 26)}</td><td><b>${esc(b.name)}</b><div class="small">${esc(b.what)}</div></td><td class="n">${ADV.ui('coin', 15)} ${b.cost}</td></tr>`).join('')}</table></div>
      <div class="card"><h3 style="margin-top:0">Spells</h3><table>${BL.SPELL_INFO.map(s => `<tr><td>${ADV.ui(s.px, 26)}</td><td><b>${esc(s.name)}</b><div class="small">${esc(s.what)}</div></td><td class="n">${ADV.ui('mana', 15)} ${s.cost}</td></tr>`).join('')}</table></div>
      <div class="card"><h3 style="margin-top:0">Chapters 1–2 Weekly Events</h3><table>${BL.EVENTS.map(e => `<tr><td>${ADV.ui(e.px, 26)}</td><td><b>${esc(e.name)}</b>${BL.eventOf(BL.TODAY).id === e.id ? ' <span class="tag" style="color:#16a34a">this week</span>' : ''}<div class="small">${esc(e.text)}</div></td></tr>`).join('')}</table></div>
    </div>
    ${hasExp ? `
      <h3>3 Deterministic Daily Weather Modes <small class="cnt">today (${esc(todayWx.day)}) is ${todayWx.icon} ${esc(todayWx.name)}</small></h3>
      <div class="grid" style="--w:300px">${(BL_EXP.WEATHER_MODES || []).map(w => `<div class="card" style="${w.id === todayWx.id ? 'border-left:8px solid #16a34a;background:#f0fdf4' : ''}"><h3 style="margin-top:0">${w.icon} ${esc(w.name)}${w.id === todayWx.id ? ' <span class="tag" style="color:#16a34a">Today</span>' : ''}</h3><p class="small">${esc(w.effect)}</p></div>`).join('')}</div>
      <h3>All ${(BL_EXP.NOTICE_POOL || []).length} Auto-Rotating Weekly Noticeboard Bounties <small class="cnt">3 active per week (${esc(thisWeekBoard.week)} highlighted)</small></h3>
      <div class="wrapx"><table><thead><tr><th>ID</th><th>Science</th><th>Bounty &amp; Objective</th><th>Reward</th></tr></thead><tbody>
        ${(BL_EXP.NOTICE_POOL || []).map(b => `<tr style="${activeBIds.has(b.id) ? 'background:#fefce8' : ''}"><td><code>${esc(b.id)}</code>${activeBIds.has(b.id) ? '<br><span class="tag" style="color:#b45309">Active</span>' : ''}</td><td><span class="tag" style="color:${SCOL[b.sci[0]]}">${SNAME[b.sci[0]]}</span></td><td><b>${esc(b.title)}</b><div class="small muted">${esc(b.desc)}</div></td><td class="small"><b>${esc(b.reward)}</b></td></tr>`).join('')}
      </tbody></table></div>
    ` : ''}
  `);

  /* 3.11 Character Creator, Terrain, Approved UI Icon Kit & Every Pixel Sprite */

  addGroup('Sprites & Rules');
  const O = PIXEL.OPTIONS, D0 = PIXEL.DEFAULT, look = o => PIXEL.portrait(Object.assign({}, D0, o));
  const lookRow = (title, list, mk) => `<h4 style="margin:10px 0 4px;font:900 16px 'Barlow Condensed',sans-serif;text-transform:uppercase">${title} (${list.length})</h4><div class="tiles" style="--tw:88px;--iw:68px">${list.map(o => `<div class="tile"><img loading="lazy" class="px" src="${look(mk(o))}" alt=""><span>${esc(o.name)}</span></div>`).join('')}</div>`;
  const uiKeys = ['sword','heart','spark','coin','mana','shield','camp','key','lock','chest','mine','lift','torch','fog','patch','bed','slushie','fizz','aura','calm','calendar','compass','map','shirt','stats','hat','gauntlet'];
  sec('gal-sprites', 'Character Creator, Terrain, Approved UI Icons & Pixel Sprites', `${icons.length} map sprites + approved 12×12 UI icon kit`, `
    <h3>Approved Pixel-Art UI Icon Kit (Live across Breadventure Land)</h3>
    <div class="tiles" style="--tw:96px;--iw:44px;margin-bottom:14px">${uiKeys.map(k => `<div class="tile"><div style="padding:6px;background:var(--soft);display:inline-block">${ADV.ui(k, 40)}</div><span>${k}</span></div>`).join('')}</div>
    <details style="margin-bottom:10px;border:2px solid var(--ink);background:var(--paper);padding:8px 12px"><summary style="font:900 18px 'Barlow Condensed',sans-serif;text-transform:uppercase;cursor:pointer">Character Creator Options (My Look)</summary>
      ${lookRow('Skin tones', O.skin, o => ({ skin: o.id }))}${lookRow('Hair', O.hair, o => ({ hair: o.id }))}${lookRow('Hair colours', O.hc, o => ({ hair: 'long', hc: o.id }))}${lookRow('Cloth colours (hijab)', O.cloth, o => ({ hair: 'hijab', hc: o.id }))}${lookRow('Eyes', O.eyes, o => ({ eyes: o.id }))}${lookRow('Mouths', O.mouth, o => ({ mouth: o.id }))}${lookRow('Extras', O.extras, o => ({ extras: [o.id], hair: o.id === 'kippah' ? 'crop' : D0.hair }))}
    </details>
    <details style="margin-bottom:10px;border:2px solid var(--ink);background:var(--paper);padding:8px 12px"><summary style="font:900 18px 'Barlow Condensed',sans-serif;text-transform:uppercase;cursor:pointer">Chapters 1–2 Land, Water &amp; Wild Critters + Mainland 25 Biomes</summary>
      <div class="wrapx" style="margin-top:8px;border-width:1px"><table><thead><tr><th></th><th>Terrain</th><th>Map</th><th>Wild Critter / Rule</th></tr></thead><tbody>
        ${(() => { const uTiles = new Set(BL.ROWS_TXT.slice(BL.UNDER0).join('')); return Object.entries(BL.LAND).filter(([, L]) => L.col).map(([t, L]) => `<tr><td><span class="swatch" style="background:${L.col}"></span></td><td><b>${esc(L.name)}</b>${L.sealed ? ' <span class="tag">sealed</span>' : ''}</td><td>${uTiles.has(t) ? 'Underworld' : 'Cakeland'}</td><td class="small">${esc(BL.WILD[t] || (L.safe ? 'Safe camp — no wild critters' : L.sealed ? 'Sealed for a later chapter' : '–'))}</td></tr>`).join(''); })()}
        ${hasExp ? Object.entries(EXP_BIOME_META).filter(([k]) => expBiomeCounts[k]).map(([k, m]) => `<tr><td><span class="swatch" style="background:${m.col}"></span></td><td><b>${esc(m.name)}</b> (${expBiomeCounts[k]})</td><td>Chapters 3–11 Continent</td><td class="small">${esc(m.note)}</td></tr>`).join('') : ''}
      </tbody></table></div>
    </details>
    <details style="border:2px solid var(--ink);background:var(--paper);padding:8px 12px"><summary style="font:900 18px 'Barlow Condensed',sans-serif;text-transform:uppercase;cursor:pointer">All ${icons.length} Base Map &amp; Monster Pixel Sprites</summary>
      <div class="tiles" style="--tw:104px;--iw:76px;margin-top:10px">${icons.map(n => `<div class="tile"><img loading="lazy" class="px" src="${ic(n)}" alt="" style="background:var(--soft)"><span>${n}</span></div>`).join('')}</div>
    </details>
  `);

  /* 3.12 Rules, Question Bank & Level Unlocks */
  const lv = [...Array(16)].map((_, i) => i + 1);
  sec('gal-rules', 'Rules, Question Bank & Level Unlocks', `${qs.length.toLocaleString()} questions · ${ADV.UNLOCKS.length} level unlocks`, `
    <div class="grid" style="--w:400px">
      <div class="card"><h3 style="margin-top:0">Stats &amp; Level Formula</h3><dl class="kv">
        <dt>Strength</dt><dd>${ADV.BASE.str} + Physics spec pts + ${ADV.LV.str}/level + gear</dd>
        <dt>Health</dt><dd>${ADV.BASE.hp} + Biology spec pts + ${ADV.LV.hp}/level + gear</dd>
        <dt>Magic</dt><dd>Chemistry spec pts + ${ADV.LV.mag}/level + gear</dd>
        <dt>Level cap</dt><dd>Lv 1–5 XP only; Lv 6 = 3 pts, Lv 7 = 7 pts, then +5 pts/level (2 / 5 / +4 Single Award)</dd>
        <dt>Spec bank</dt><dd>${qs.length.toLocaleString()} Qs (Bio ${bySci('B')} · Chem ${bySci('C')} · Phys ${bySci('P')} · ${Object.keys(QE.POINT_QS).length} spec points)</dd>
      </dl>
      <div class="wrapx" style="margin-top:8px;border-width:1px"><table><tr><th>Lv</th>${lv.map(l => `<td class="n">${l}</td>`).join('')}</tr><tr><th>XP</th>${lv.map(l => `<td class="n small">${ADV.xpFor(l)}</td>`).join('')}</tr></table></div></div>
      <div class="card"><h3 style="margin-top:0">Level Unlocks</h3><table><thead><tr><th class="n">Lv</th><th class="n">Spec Pts</th><th>Unlocks</th></tr></thead><tbody>
        ${[...new Set(ADV.UNLOCKS.map(u => u.lv))].map(l => `<tr><td class="n"><b>${l}</b></td><td class="n">${ADV.capFor(l)}</td><td class="small">${ADV.UNLOCKS.filter(u => u.lv === l).map(u => `${ADV.ui(u.px, 15)} <b>${esc(u.name)}</b>`).join('<br>')}</td></tr>`).join('')}
      </tbody></table></div>
    </div>
  `);


  window.SC.mountPage(B, () => {
  (function mountDungeonDemos() {
    // 1. CONCEPT B: Playable 5x5 Walkable Pixel Room (The Bone Library)
    const elB = $('demoDunB');
    if (elB) {
      let s = { x: 2, y: 2, key: false, chest: false, guard: true, done: false, ask: false, msg: 'Tap any yellow-glowing adjacent tile to walk! Grab 🔑 to unlock 🚪.' };
      const walls = new Set(['0,0','1,0','2,0','3,0','4,0','0,1','4,1','0,2','0,3','4,3','0,4','1,4','2,4','3,4','4,4','2,1']);
      const drawB = () => {
        const adj = (cx, cy) => Math.abs(cx - s.x) + Math.abs(cy - s.y) === 1 && !walls.has(cx + ',' + cy);
        let cells = '';
        for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
          const k = c + ',' + r, isW = walls.has(k), can = !s.done && !s.ask && adj(c, r);
          let ic = '·', bg = '#44403c', bdr = can ? '#facc15' : '#3f3f46';
          if (isW) { ic = '🧱'; bg = '#27272a'; }
          else if (c === s.x && r === s.y) { ic = '🧙'; bg = '#14532d'; bdr = '#4ade80'; }
          else if (c === 1 && r === 1 && !s.chest) { ic = '🎁'; bg = '#4c1d95'; }
          else if (c === 3 && r === 1 && s.guard) { ic = '👾'; bg = '#7f1d1d'; }
          else if (c === 3 && r === 3 && !s.key) { ic = '🔑'; bg = '#713f12'; }
          else if (c === 4 && r === 2) { ic = s.key ? '🚪' : '🔒'; bg = s.key ? '#15803d' : '#334155'; }
          cells += `<button type="button" data-db="${c},${r}" ${can ? '' : 'disabled'} style="aspect-ratio:1;display:grid;place-items:center;font-size:17px;border:2px solid ${bdr};background:${bg};color:#a8a29e;border-radius:3px;cursor:${can ? 'pointer' : 'default'};padding:0">${ic}</button>`;
        }
        elB.innerHTML = `<div style="display:flex;justify-content:space-between;font:800 11px ui-monospace,monospace;color:#fde047;margin-bottom:6px"><span>THE BONE LIBRARY · ROOM 1/3</span><span>${s.key ? '🔑 KEY HELD' : '🔒 NEED KEY'} · ${s.chest ? '🪙 +20c' : '🎁 CHEST'}</span></div>
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;max-width:230px;margin:0 auto 7px">${cells}</div>
          ${s.ask ? `<div style="background:#0f172a;border:2px solid #facc15;padding:7px;font-size:12px;margin-bottom:6px"><b>👾 Fossil Guard Q (Bio):</b> Which substance makes up fungal cell walls?
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:5px">
              <button type="button" data-dbq="1" style="padding:5px;background:#16a34a;color:#fff;border:1.5px solid #fff;font:700 12px Barlow;cursor:pointer">Chitin ✓</button>
              <button type="button" data-dbq="0" style="padding:5px;background:#334155;color:#fff;border:1.5px solid #94a3b8;font:700 12px Barlow;cursor:pointer">Cellulose</button>
            </div></div>` : ''}
          <div style="font-size:12px;color:${s.done ? '#86efac' : '#e4e4e7'};text-align:center">${s.msg}</div>
          ${s.done ? `<div style="text-align:center;margin-top:6px"><button type="button" data-dbr="1" style="padding:4px 10px;background:#facc15;color:#111;border:1.5px solid #111;font:800 12px Barlow;cursor:pointer">↺ Reset 5×5 Demo</button></div>` : ''}`;
        elB.querySelectorAll('[data-db]').forEach(b => b.onclick = () => {
          const [nc, nr] = b.dataset.db.split(',').map(Number);
          if (nc === 3 && nr === 1 && s.guard) { s.ask = true; s.msg = 'Answer the Fossil Guard\'s Bio question to clear the hall!'; drawB(); return; }
          if (nc === 4 && nr === 2 && !s.key) { s.msg = '🔒 Door locked! Grab the 🔑 Key at the bottom-right first.'; drawB(); return; }
          s.x = nc; s.y = nr;
          if (nc === 1 && nr === 1 && !s.chest) { s.chest = true; s.msg = '🎁 Opened Fossil Chest! +20 bonus coins!'; }
          else if (nc === 3 && nr === 3 && !s.key) { s.key = true; s.msg = '🔑 Bone Key collected! Exit door 🚪 on the right is now unlocked!'; }
          else if (nc === 4 && nr === 2 && s.key) { s.done = true; s.msg = '🎉 WING CLEARED! (0 overworld moves spent — on to Room 2/3!)'; }
          else { s.msg = 'Stepped to (' + nc + ',' + nr + ') — 0 overworld moves!'; }
          drawB();
        });
        elB.querySelectorAll('[data-dbq]').forEach(b => b.onclick = () => {
          if (b.dataset.dbq === '1') { s.guard = false; s.ask = false; s.x = 3; s.y = 1; s.msg = '✓ Correct! Chitin! The Fossil Guard steps peacefully aside (+10c).'; }
          else { s.msg = '✗ Not cellulose (that\'s plants!) — try Chitin!'; }
          drawB();
        });
        const rb = elB.querySelector('[data-dbr]'); if (rb) rb.onclick = () => { s = { x: 2, y: 2, key: false, chest: false, guard: true, done: false, ask: false, msg: 'Tap any yellow-glowing adjacent tile to walk!' }; drawB(); };
      };
      drawB();
    }

    // 2. CONCEPT D: Playable Vertical Push-Your-Luck Dig Shaft (The Abandoned Mine)
    const elD = $('demoDunD');
    if (elD) {
      const layers = [
        { nm: 'Surface Seam', mult: '1×', add: 15, q: 'Group 1 metals react with water to form an alkaline solution and…', ok: 'Hydrogen gas', bad: 'Carbon dioxide' },
        { nm: 'Cart Tracks', mult: '1.5×', add: 22, q: 'Ionic bonding occurs between…', ok: 'A metal & a non-metal', bad: 'Two non-metals' },
        { nm: 'Flooded Gallery', mult: '2×', add: 30, q: 'Which separation method obtains pure water from salty water?', ok: 'Simple distillation', bad: 'Filtration' },
        { nm: 'Old Workings', mult: '2.5×', add: 38, q: 'A catalyst speeds up a reaction by…', ok: 'Lowering activation energy', bad: 'Increasing temperature' },
        { nm: 'Deep Seam (LIFT!)', mult: '3×', add: 55, q: 'Work done (J) equals…', ok: 'Force × distance', bad: 'Mass × speed' }
      ];
      let d = { depth: 0, bag: 0, strikes: 0, ask: false, state: 'play', msg: 'Dig deeper for bigger multipliers — or bank your bag before 2 wrong answers snap the rope!' };
      const drawD = () => {
        const cur = layers[Math.min(d.depth, layers.length - 1)];
        const rows = layers.map((L, i) => {
          const done = i < d.depth, here = i === d.depth && d.state === 'play';
          const bg = done ? '#14532d' : here ? '#713f12' : '#27272a';
          const bdr = done ? '#22c55e' : here ? '#facc15' : '#52525b';
          return `<div style="display:flex;justify-content:space-between;padding:4px 8px;background:${bg};border:1.5px solid ${bdr};font:800 11.5px ui-monospace,monospace;color:${here ? '#fef08a' : '#e4e4e7'}"><span>D${i + 1} · ${L.nm} ${done ? '✓' : here ? '★' : '🔒'}</span><span>+${L.add}c (${L.mult})</span></div>`;
        }).join('');
        elD.innerHTML = `<div style="display:flex;justify-content:space-between;font:800 11px ui-monospace,monospace;color:#fde047;margin-bottom:5px"><span>UNBANKED BAG: 🪙 ${d.bag}c</span><span>ROPE: ${'❤️'.repeat(2 - d.strikes)}${'💔'.repeat(d.strikes)}</span></div>
          <div style="display:grid;gap:4px;margin-bottom:7px">${rows}</div>
          ${d.ask && d.state === 'play' ? `<div style="background:#0f172a;border:2px solid #facc15;padding:7px;font-size:12px;margin-bottom:6px"><b>⛏️ Depth ${d.depth + 1} Q:</b> ${cur.q}
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:5px">
              <button type="button" data-ddq="1" style="padding:5px;background:#16a34a;color:#fff;border:1.5px solid #fff;font:700 12px Barlow;cursor:pointer">${cur.ok}</button>
              <button type="button" data-ddq="0" style="padding:5px;background:#334155;color:#fff;border:1.5px solid #94a3b8;font:700 12px Barlow;cursor:pointer">${cur.bad}</button>
            </div></div>` : ''}
          ${d.state === 'play' && !d.ask ? `<div style="display:flex;gap:6px;margin-bottom:6px">
            <button type="button" data-dddig="1" style="flex:1;padding:6px;background:#facc15;color:#111;border:1.5px solid #111;font:800 12px Barlow;cursor:pointer">⛏️ Dig Depth ${d.depth + 1} (+${cur.add}c)</button>
            <button type="button" data-ddbank="1" ${d.bag === 0 ? 'disabled' : ''} style="flex:1;padding:6px;background:${d.bag ? '#16a34a' : '#3f3f46'};color:#fff;border:1.5px solid #111;font:800 12px Barlow;cursor:${d.bag ? 'pointer' : 'default'}">🏃 Bank ${d.bag}c Safely</button>
          </div>` : ''}
          <div style="font-size:12px;color:${d.state === 'win' || d.state === 'bank' ? '#86efac' : d.state === 'snap' ? '#fca5a5' : '#e4e4e7'};text-align:center">${d.msg}</div>
          ${d.state !== 'play' ? `<div style="text-align:center;margin-top:6px"><button type="button" data-ddr="1" style="padding:4px 10px;background:#facc15;color:#111;border:1.5px solid #111;font:800 12px Barlow;cursor:pointer">↺ Dig Again</button></div>` : ''}`;
        const digB = elD.querySelector('[data-dddig]'); if (digB) digB.onclick = () => { d.ask = true; drawD(); };
        const bankB = elD.querySelector('[data-ddbank]'); if (bankB) bankB.onclick = () => { d.state = 'bank'; d.msg = `✓ ESCAPED SAFELY! Banked all 🪙 ${d.bag} coins into your pouch!`; drawD(); };
        elD.querySelectorAll('[data-ddq]').forEach(b => b.onclick = () => {
          if (b.dataset.ddq === '1') {
            d.bag += cur.add; d.depth++; d.ask = false;
            if (d.depth >= layers.length) { d.state = 'win'; d.msg = `🎉 DEPTH 5 CLEARED! Underworld Lift Unlocked + 🪙 ${d.bag}c banked!`; }
            else { d.msg = `✓ Dug through ${cur.nm}! Bag is now 🪙 ${d.bag}c — bank now or risk Depth ${d.depth + 1}?`; }
          } else {
            d.strikes++; d.ask = false;
            if (d.strikes >= 2) { const kept = Math.floor(d.bag / 2); d.state = 'snap'; d.msg = `💥 ROPE SNAPPED! Escaped with half your unbanked bag (🪙 ${kept}c kept).`; }
            else { d.msg = `⚠ Wrong! Rope frayed (1 strike left!) — play safe and Bank 🪙 ${d.bag}c, or risk digging again?`; }
          }
          drawD();
        });
        const rb = elD.querySelector('[data-ddr]'); if (rb) rb.onclick = () => { d = { depth: 0, bag: 0, strikes: 0, ask: false, state: 'play', msg: 'Dig deeper for bigger multipliers — or bank safely!' }; drawD(); };
      };
      drawD();
    }

    // 3. CONCEPT B+D HYBRID: Playable "The Delve-Floor" (The Crystal Vault — Walkable 5x5 + Push-Your-Luck Descent!)
    const elH = $('demoDunBD');
    if (elH) {
      const qs = [
        { q: 'Giant ionic lattices have high melting points because of…', ok: 'Strong electrostatic attraction', bad: 'Weak intermolecular forces' },
        { q: 'Diamond is hard because each carbon forms…', ok: '4 strong covalent bonds', bad: 'Delocalised electrons' },
        { q: 'Graphite conducts electricity because it has…', ok: 'Delocalised electrons', bad: 'Free-moving ions' }
      ];
      let h = { fl: 1, x: 2, y: 2, bag: 0, gem: false, guard: true, ask: false, state: 'play', msg: 'Walk to 💎 for crystals, beat 👾 to unlock 🪜 Deeper (2×/3×!), or walk to 🏃 Escape Rope to bank!' };
      const walls = new Set(['0,0','1,0','2,0','3,0','4,0','0,1','4,1','0,3','4,3','0,4','1,4','2,4','3,4','4,4']);
      const drawH = () => {
        const mult = h.fl, adj = (cx, cy) => Math.abs(cx - h.x) + Math.abs(cy - h.y) === 1 && !walls.has(cx + ',' + cy);
        let cells = '';
        for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
          const k = c + ',' + r, isW = walls.has(k), can = h.state === 'play' && !h.ask && adj(c, r);
          let ic = '·', bg = '#1e1b4b', bdr = can ? '#facc15' : '#312e81';
          if (isW) { ic = '🪨'; bg = '#0f172a'; }
          else if (c === h.x && r === h.y) { ic = '🧙'; bg = '#14532d'; bdr = '#4ade80'; }
          else if (c === 0 && r === 2) { ic = '🏃'; bg = '#15803d'; bdr = '#86efac'; }
          else if (c === 2 && r === 1 && !h.gem) { ic = '💎'; bg = '#0369a1'; }
          else if (c === 3 && r === 2 && h.guard) { ic = '👾'; bg = '#7f1d1d'; }
          else if (c === 4 && r === 2) { ic = h.guard ? '🔒' : (h.fl < 3 ? '🪜' : '👑'); bg = h.guard ? '#334155' : '#7c3aed'; }
          cells += `<button type="button" data-dh="${c},${r}" ${can ? '' : 'disabled'} style="aspect-ratio:1;display:grid;place-items:center;font-size:17px;border:2px solid ${bdr};background:${bg};color:#94a3b8;border-radius:3px;cursor:${can ? 'pointer' : 'default'};padding:0">${ic}</button>`;
        }
        const curQ = qs[(h.fl - 1) % qs.length];
        elH.innerHTML = `<div style="display:flex;justify-content:space-between;font:800 11px ui-monospace,monospace;color:#c4b5fd;margin-bottom:6px"><span>CRYSTAL VAULT · FL ${h.fl}/3 (${mult}×)</span><span>BAG: 🪙 ${h.bag}c</span></div>
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;max-width:230px;margin:0 auto 7px">${cells}</div>
          <div style="display:flex;justify-content:space-between;font:700 10.5px ui-monospace,monospace;color:#94a3b8;max-width:230px;margin:0 auto 5px"><span>← 🏃 BANK SAFELY</span><span>🪜 DEEPER (${Math.min(3, h.fl + 1)}×) →</span></div>
          ${h.ask ? `<div style="background:#0f172a;border:2px solid #c084fc;padding:7px;font-size:12px;margin-bottom:6px"><b>👾 Lattice Guard (Floor ${h.fl} · Chem):</b> ${curQ.q}
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:5px">
              <button type="button" data-dhq="1" style="padding:5px;background:#16a34a;color:#fff;border:1.5px solid #fff;font:700 12px Barlow;cursor:pointer">${curQ.ok}</button>
              <button type="button" data-dhq="0" style="padding:5px;background:#334155;color:#fff;border:1.5px solid #94a3b8;font:700 12px Barlow;cursor:pointer">${curQ.bad}</button>
            </div></div>` : ''}
          <div style="font-size:12px;color:${h.state === 'done' ? '#86efac' : '#e4e4e7'};text-align:center">${h.msg}</div>
          ${h.state !== 'play' ? `<div style="text-align:center;margin-top:6px"><button type="button" data-dhr="1" style="padding:4px 10px;background:#facc15;color:#111;border:1.5px solid #111;font:800 12px Barlow;cursor:pointer">↺ Delve Again</button></div>` : ''}`;
        elH.querySelectorAll('[data-dh]').forEach(b => b.onclick = () => {
          const [nc, nr] = b.dataset.dh.split(',').map(Number);
          if (nc === 3 && nr === 2 && h.guard) { h.ask = true; h.msg = 'Beat the Lattice Guard to unlock the 🪜 Ladder Deeper!'; drawH(); return; }
          if (nc === 4 && nr === 2 && h.guard) { h.msg = '🔒 Beat the 👾 Guard first to open the ladder!'; drawH(); return; }
          h.x = nc; h.y = nr;
          if (nc === 0 && nr === 2) { h.state = 'done'; h.msg = `🏃 CLIMBED ESCAPE ROPE! Safely banked 🪙 ${h.bag}c from Floor ${h.fl}!`; }
          else if (nc === 2 && nr === 1 && !h.gem) { h.gem = true; const g = 15 * mult; h.bag += g; h.msg = `💎 Crystal Chest! +${g}c (${mult}× floor bonus)! Bank at 🏃 or push deeper?`; }
          else if (nc === 4 && nr === 2 && !h.guard) {
            if (h.fl < 3) { h.fl++; h.x = 1; h.y = 2; h.gem = false; h.guard = true; h.msg = `🪜 DESCENDED TO FLOOR ${h.fl}/3 (${h.fl}× LOOT)! Grab 💎, bank at 🏃, or go deeper!`; }
            else { h.bag += 60; h.state = 'done'; h.msg = `👑 GIANT LATTICE CLEARED! Banked 🪙 ${h.bag}c + Rare Crystal Brew!`; }
          } else { h.msg = `Floor ${h.fl} (${mult}×) · Left = 🏃 Bank · Right = 🪜 Deeper!`; }
          drawH();
        });
        elH.querySelectorAll('[data-dhq]').forEach(b => b.onclick = () => {
          if (b.dataset.dhq === '1') { h.guard = false; h.ask = false; h.x = 3; h.y = 2; h.bag += 10 * mult; h.msg = `✓ Guard calmed (+${10 * mult}c)! Now choose: 🏃 Escape Rope or 🪜 Floor ${Math.min(3, h.fl + 1)}!`; }
          else { h.ask = false; h.bag = Math.floor(h.bag * 0.75); h.msg = `⚠ Wrong! Lost 25% of unbanked crystals (🪙 ${h.bag}c left) — try again or flee via 🏃!`; }
          drawH();
        });
        const rb = elH.querySelector('[data-dhr]'); if (rb) rb.onclick = () => { h = { fl: 1, x: 2, y: 2, bag: 0, gem: false, guard: true, ask: false, state: 'play', msg: 'Walk to 💎 for crystals, beat 👾 to unlock 🪜 Deeper, or 🏃 Bank!' }; drawH(); };
      };
      drawH();
    }
  })();

  }, { showDock: false });
};
