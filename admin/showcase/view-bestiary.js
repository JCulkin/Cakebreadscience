/* Breadventure Land Showcase View — Bosses, Monsters & NPCs (?view=bestiary) */
window.SC_VIEWS = window.SC_VIEWS || {};
window.SC_VIEWS.bestiary = function() {
  const { hasExp, bosses, dens, misc, PXS, REVISED_CAST, BARON_MODES_LIST } = window.SC;
  const B = window.SC.createBuilder();
  const { addGroup, addPartBanner, sec } = B;

  addGroup('Bosses & Creatures');
  addPartBanner('green', '👾 Bosses, Monsters, NPCs & Guilds', 'Unified 20-Boss Compendium (Alive · Calmed _down · Empathy Art), Solo Dens, 17-Hero GBA Cast, 5-Colour Baron, 4 Factions & 61 Misconceptions');

  /* 3.2 Unified Bosses Compendium (ALL 20 Bosses in ONE Coherent Card Style — Live + Underworld + Mainland + World Boss!) */
  const lootOf = P => `${P.item && ITEM(P.item) ? `<span style="display:inline-flex;gap:5px;align-items:center"><img class="px" src="${PIXEL.item(P.item)}" style="width:24px;height:24px;background:var(--soft);border:1.5px solid var(--ink)" alt=""><b>${esc(ITEM(P.item).name)}</b> <span class="tag r-${ITEM(P.item).r}">${ADV_RARITY[ITEM(P.item).r]}</span></span>` : ''}`;
  const storyOf = k => { const s = BL.BOSS_STORY[k]; return s ? `<details><summary>Lore, Taunts &amp; Calming Dialogue</summary><p style="margin:5px 0 3px"><b>Meeting it:</b> ${s.meet}</p><p style="margin:3px 0"><b>Taunts:</b> ${s.taunt.map(t => `<q>${t}</q>`).join(' · ')}</p><p style="margin:3px 0"><b>Under a third:</b> ${s.low}</p><p style="margin:3px 0 0"><b>Calmed:</b> ${s.fall}</p></details>` : ''; };
  const BOSS_STUDIO = { mito:'boss_mito', stoma:'boss_stoma', fluffington:'boss_fluffington', timer90:'boss_timer90', mayor:'late_mayor', compass:'boss_compass', pentahydrate:'pentahydrate', perpetual:'perpetual_golem', halides:'boss_halides', reverb:'boss_reverb' };
  const LIVE_BOSS_ART = {
    '6,2': PXS.goblin, '2,2': PXS.spore, '11,2': PXS.granitus, '4,7': PXS.hydra,
    '3,10': PXS.superbug, '16,4': PXS.rustwyrm, '17,6': PXS.halflife,
    '18,21': PXS.magmaw, '4,22': PXS.kraken, '7,0': PXS.crumbSleep
  };
  const MAINLAND_BOSS_ART = {
    mito: '/img/breadventure/px-boss-mito-empathy.webp?v=20261215',
    pentahydrate: '/img/breadventure/px-boss-pentahydrate.webp?v=20261215',
    mayor: '/img/breadventure/px-boss-late-mayor.webp?v=20261215'
  };
  const unifiedBossCards = [];
  // 1) Chapters 1–2 Cakeland & Underworld Bosses (ALL 9 have Normal + Hurt + Defeated _down sprites + 1344×756 Empathy Art!)
  bosses.forEach(([k, P]) => {
    const grp = P.deep ? 'under' : 'ch12';
    const art = LIVE_BOSS_ART[k] || '';
    const hasDown = !!(ADV.ICONS && ADV.ICONS[P.icon + '_down']);
    unifiedBossCards.push(`<div class="boss-card" data-bgrp="${grp}" id="pl-${k.replace(',', '-')}" style="--bc:${SCOL[P.science] || '#111'}">
      <div class="boss-hd">
        <div><h3>${esc(P.name)}</h3><div style="margin-top:3px"><span class="tag" style="color:${SCOL[P.science]}">${SNAME[P.science]}</span><span class="tag">${P.deep ? 'Underworld' : P.starter ? 'Ch. 1 Starter' : 'Ch. ' + (P.ch || 1) + ' Cakeland'}</span>${(BL.CH1 || []).includes(k) ? '<span class="tag" style="color:#b45309">🔑 Key</span>' : ''}</div></div>
        <code style="font-size:11.5px">(${k})</code>
      </div>
      <div class="boss-stage">
        <div class="boss-sprites">
          <figure><img src="${ic(P.icon)}" loading="lazy" alt="Live"><figcaption>Alive</figcaption></figure>
          <figure>${hasDown ? `<img src="${ic(P.icon + '_down')}" loading="lazy" alt="Defeated"><figcaption>✓ Calmed</figcaption>` : `<div class="boss-dead-miss">No _down yet</div><figcaption>Calmed</figcaption>`}</figure>
        </div>
        ${art ? `<div class="boss-empathy-thumb" data-zoom-src="${art}" data-zoom-cap="${esc(P.name)} — Calmed Empathy Art"><img src="${art}" loading="lazy" alt="${esc(P.name)}"><span>✓ Empathy Art</span></div>` : `<div class="boss-empathy-empty">Empathy Art Pending</div>`}
      </div>
      <div class="small" style="display:flex;flex-wrap:wrap;gap:4px 10px">
        <span><b>HP:</b> ${P.max.toLocaleString()}</span><span><b>Power:</b> ${P.power}</span><span><b>Loot:</b> ${esc(P.loot.join(' · '))}</span>
      </div>
      ${P.item ? `<div class="small">${lootOf(P)}</div>` : ''}
      <p class="small" style="margin:0;color:#3f3f46">${esc(P.text)}</p>
      ${storyOf(k)}
    </div>`);
  });
  // 2) Crumbmaw World Boss
  unifiedBossCards.push(`<div class="boss-card" data-bgrp="world" id="pl-7-0" style="--bc:#dc2626">
    <div class="boss-hd">
      <div><h3>${esc(P_['7,0'].name)}</h3><div style="margin-top:3px"><span class="tag" style="color:#dc2626">World Boss</span><span class="tag">Pre-Spec Trio · Ch. 11 Climax</span></div></div>
      <code style="font-size:11.5px">(7,0)</code>
    </div>
    <div class="boss-stage">
      <div class="boss-sprites">
        <figure><img src="${ic('dragonzz')}" loading="lazy" alt="Asleep"><figcaption>Asleep</figcaption></figure>
        <figure><img src="${ic('dragon')}" loading="lazy" alt="Awake"><figcaption>Awake</figcaption></figure>
      </div>
      <div class="boss-empathy-thumb" data-zoom-src="/img/breadventure/px-crumbmaw-awakened.webp?v=20261215" data-zoom-cap="Crumbmaw Awakened — Pre-Spec Trio Finale"><img src="/img/breadventure/px-crumbmaw-awakened.webp?v=20261215" loading="lazy" alt="Crumbmaw Finale"><span>✓ Finale Art</span></div>
    </div>
    <p class="small" style="margin:0;color:#3f3f46">${esc(P_['7,0'].text)} Re-linked with Magmaw &amp; Sporomaw in Chapter 11 (never slain — restored to homeostatic balance!).</p>
  </div>`);
  // 3) Chapters 3–11 Mainland Zone Bosses (10 Approved — unified card style, explicitly tracking _down sprite & Empathy art status!)
  if (hasExp) {
    Object.entries(BL_END.BOSS_INFO).forEach(([id, b]) => {
      const poi = BL_EXP.POIS.find(p => p.boss === id);
      const vers = typeof BV_STUDIO !== 'undefined' && BOSS_STUDIO[id] ? BV_STUDIO.resolve('boss', BOSS_STUDIO[id]) : [];
      const spr = vers[0] ? vers[0].src : '';
      const art = MAINLAND_BOSS_ART[id] || '';
      unifiedBossCards.push(`<div class="boss-card" data-bgrp="mainland" style="--bc:${SCOL[b.sci] || '#7c3aed'}">
        <div class="boss-hd">
          <div><h3>${esc(b.name)}</h3><div style="margin-top:3px"><span class="tag" style="color:${SCOL[b.sci]}">${SNAME[b.sci]}</span><span class="tag">Ch. 3–11 Mainland</span><span class="tag" style="color:#b45309">+85c · +45 Rep</span></div></div>
          ${poi ? `<code style="font-size:11.5px">(${poi.c},${poi.r})</code>` : ''}
        </div>
        <div class="boss-stage">
          <div class="boss-sprites">
            <figure>${spr ? `<img src="${spr}" loading="lazy" alt="${esc(b.name)}" data-zoom="${esc(b.name)}">` : ''}<figcaption>Alive</figcaption></figure>
            <figure><div class="boss-dead-miss">Needs _down sprite</div><figcaption>Calmed</figcaption></figure>
          </div>
          ${art ? `<div class="boss-empathy-thumb" data-zoom-src="${art}" data-zoom-cap="${esc(b.name)} — Calmed Empathy Art"><img src="${art}" loading="lazy" alt="${esc(b.name)}"><span>✓ Empathy Art</span></div>` : `<div class="boss-empathy-empty">16-Bit Empathy Art<br>Pending (Future Wave)</div>`}
        </div>
        <div class="small"><b>Format:</b> 3 HP Solo/Co-op Continent Fight · ${b.repGuild === 'rote' ? 'Crammer Rep' : SNAME[b.sci] + ' Rep'}</div>
        <p class="small" style="margin:0;color:#3f3f46">${esc(b.mech)}</p>
      </div>`);
    });
  }
  const totalBosses = unifiedBossCards.length;
  sec('gal-bosses', `Unified Bosses Compendium (${totalBosses} Bosses)`, 'All Chapters 1–2, Underworld, Mainland & World Bosses in one consistent style — showing Live Sprite, Calmed/_down Status & Empathy Art', `
    <div style="padding:8px 11px;background:#fefce8;border:1.5px solid #ca8a04;font-size:13px;margin-bottom:10px">
      <b>✓ Dead / Calmed Sprite Audit:</b> All <b>9/9 live Cakeland &amp; Underworld bosses</b> have full <code>_hurt</code> + <code>_down</code> calmed sprites AND 1344×756 Boss Empathy art (plus Crumbmaw Asleep/Awake). The <b>10 Mainland Zone Bosses</b> have live sprites (and 3/10 have Empathy art: Mitochondrion, Pentahydrate &amp; Late Mayor), and still need <code>_down</code> calmed map sprites built before Chapters 3–11 go live!
    </div>
    <div class="boss-filter" id="bossFilterBar">
      <button type="button" data-bf="all" class="on">All Bosses (${totalBosses})</button>
      <button type="button" data-bf="ch12">Ch. 1–2 Cakeland (7)</button>
      <button type="button" data-bf="under">Underworld (2)</button>
      <button type="button" data-bf="mainland">Ch. 3–11 Mainland (10)</button>
      <button type="button" data-bf="world">World Boss (1)</button>
    </div>
    <div class="boss-grid" id="bossCompGrid">${unifiedBossCards.join('')}</div>
  `);

  /* 3.3 Solo Monsters, Den Mobs & Approved Expansion Creatures */
  const DEN_STUDIO = {
    bee:'den_bee', celery:'den_celery', plasmid:'den_plasmid', fern:'den_fern', lithium:'den_lithium', penny:'den_penny', badger:'den_badger', protractor:'den_protractor', margin:'den_margin',
    lilypad:'lilypad_thing', denatured:'denatured_protein', amoeba:'new_amoeba', raisin:'mob_raisin', catalyst:'new_catalyst', chameleon:'new_chameleon', bunsen:'mob_bunsen', sloth:'mob_sloth', shadow:'stray_shadow', aether:'aether_ghost', echobat:'new_echobat', friction:'new_friction'
  };
  const EXP_MOBS = [
    { studio:'new_longworm', sci:'p', name:'The Longitudinal Worm', zone:'Echo Canyons (P3b)', desc:'Bunches into compressions and stretches into rarefactions — deeply offended if asked to wiggle sideways.' },
    { studio:'new_thermo', sci:'c', name:'The Passive-Aggressive Thermometer', zone:'Oil-Fields / Crags', desc:'Mutters "well, it feels like 19 °C to ME" every time you try to read the scale.' },
    { studio:'mob_invigilator', sci:'p', name:'The Silent Invigilator', zone:'The Syllabus (Resit Shed)', desc:'Creaks one single wooden floorboard behind you whenever you hesitate on an answer.' },
    { studio:'mob_highlighted', sci:'p', name:'The Rogue Highlighted Paragraph', zone:'The Syllabus (Resit Shed)', desc:'A neon-yellow floating block of text where EVERY word has been highlighted, making it unreadable.' },
    { studio:'mob_labreport', sci:'b', name:'The Half-Finished Lab Report', zone:'Buried First Lab', desc:'Shambling 1,000-year-old damp paper stack begging you to "just write human error and let me rest."' }
  ];
  sec('gal-monsters', 'Solo Monsters & Expansion Creatures', `${dens.length} Chapters 1–2 dens + ${hasExp ? Object.keys(BL_END.DEN_INFO).length : 0} Playable Mainland Dens & Wild Creatures + ${EXP_MOBS.length} Dungeon Creatures`, `
    ${hasExp ? `
      <h3>Playable Mainland Solo Dens (9) &amp; Approved Wild Creatures (12) — All 21 Live on 60×38 Map!</h3>
      <div class="grid" style="--w:280px">${Object.entries(BL_END.DEN_INFO).map(([id, d]) => {
        const poi = BL_EXP.POIS.find(p => p.den === id), src = studioSrc('boss', DEN_STUDIO[id]);
        return `<div class="card">
          ${src ? `<div class="stage"><img class="px" src="${src}" width="84" height="84" alt="${esc(d.name)}" data-zoom="${esc(d.name)}"></div>` : ''}
          <div style="display:flex;justify-content:space-between;align-items:center"><b>${esc(d.name)}</b>${poi ? `<code>${poi.c},${poi.r}</code>` : ''}</div>
          <div style="margin:4px 0"><span class="tag" style="color:${SCOL[d.sci]}">${SNAME[d.sci]}</span><span class="tag">${d.wild ? 'Wild Creature (NEW!)' : 'Round 9 Solo Den'}</span><span class="tag">${d.repGuild === 'rote' ? 'Crammer Rep' : SNAME[d.sci] + ' Rep'}</span></div>
          <p class="small">${esc(d.mech)}</p>
        </div>`;
      }).join('')}</div>
      <h3>Dungeon &amp; Narrative Flavour Creatures (${EXP_MOBS.length})</h3>
      <div class="grid" style="--w:260px">${EXP_MOBS.map(m => {
        const src = studioSrc('boss', m.studio);
        return `<div class="card">
          ${src ? `<div class="stage"><img class="px" src="${src}" width="78" height="78" alt="${esc(m.name)}" data-zoom="${esc(m.name)}"></div>` : ''}
          <b>${esc(m.name)}</b>
          <div style="margin:3px 0"><span class="tag" style="color:${SCOL[m.sci]}">${SNAME[m.sci]}</span><span class="tag">${esc(m.zone)}</span></div>
          <p class="small">${esc(m.desc)}</p>
        </div>`;
      }).join('')}</div>
    ` : ''}
    <h3>Chapters 1–2 Live Small Monsters (${dens.length})</h3>
    <div class="grid" style="--w:320px">${dens.map(([k, P]) => `<div class="card mon" id="pl-${k.replace(',', '-')}"><img class="px" src="${ic(P.icon, P.col)}" alt=""><div><b>${esc(P.name)}</b>
      <span class="tag" style="color:${SCOL[P.science]}">${SNAME[P.science]}</span><span class="tag">${layerOf(k)} · ${k}</span>
      <div class="hp"><i style="width:${P.max / 75 * 100}%"></i></div><div class="small"><b>${P.max}</b> health · hits for ~<b>${P.power}</b></div>
      <p class="small" style="margin-top:4px">${esc(P.text)}</p></div></div>`).join('')}</div>
  `);

  /* 3.4 NPCs & Guild Casts */
  const faces = ['happy', 'laugh', 'think', 'surprised', 'worried', 'determined'];
  /* ==================== Settled Gallery Updates ==================== */

  addGroup('NPCs & Factions');
  sec('gba-cast-baron', '17-Hero GBA Cast & Dynamic 5-Colour Baron Von Beaker', 'Approved heroic GBA map cast (including all 4 permanent Lab City residents) + interactive chemistry colour switcher', `
    <div class="grid" style="--w:420px">
      <div class="card">
        <h3 style="margin-top:0">🧪 Dynamic 5-Colour Baron Von Beaker</h3>
        <div style="display:flex;gap:12px;align-items:center;background:#16141f;border:2px solid #111;border-radius:4px;padding:10px;margin:6px 0">
          <img id="baronDemoImg" class="px" src="${typeof BV_STUDIO !== 'undefined' && BV_STUDIO.baronSprite ? BV_STUDIO.baronSprite('copper') : studioSrc('npc', 'baron_beaker')}" width="84" height="84" alt="Baron Von Beaker">
          <div style="color:#f4f4f5">
            <div id="baronDemoBadge" style="font:800 12px ui-monospace,monospace;color:#38bdf8">${BARON_MODES_LIST[0] ? esc(BARON_MODES_LIST[0].badge) : ''}</div>
            <div id="baronDemoWhy" style="font-size:13px;color:#d4d4d8;margin-top:4px">${BARON_MODES_LIST[0] ? esc(BARON_MODES_LIST[0].why) : ''}</div>
          </div>
        </div>
        <div style="display:flex;gap:5px;flex-wrap:wrap">
          ${BARON_MODES_LIST.map((m, i) => `<button type="button" data-baron-mode="${m.id}" style="padding:5px 9px;font:800 12px Barlow;border:2px solid #111;background:${m.col};color:${m.id === 'indicator' || m.id === 'gold' ? '#111' : '#fff'};cursor:pointer;border-radius:4px;opacity:${i === 0 ? '1' : '.75'}">${esc(m.name)}</button>`).join('')}
        </div>
      </div>
      <div class="card">
        <h3 style="margin-top:0">👥 Approved 17-Hero GBA Pixel Map Cast</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:6px;margin-top:6px">
          ${REVISED_CAST.map(([k, nm]) => `<div style="background:#16141f;border:1.5px solid #3f3a54;border-radius:4px;padding:5px;text-align:center"><img class="px" src="${studioSrc('npc', k)}" width="46" height="46" data-zoom="${esc(nm)}" alt="${esc(nm)}"><div style="font:700 10.5px/1.15 Barlow;color:#f4f4f5;margin-top:2px">${esc(nm)}</div></div>`).join('')}
        </div>
      </div>
    </div>
  `);
  const APPROVED_NPCS = [
    { studio:'librarian', name:'The Librarian (V1b · Approved!)', role:'Sublimation Crags · Overdue Annex', desc:'Stern "SHHH!" hooded candle-keeper with half-moon glasses guarding the 1,000-year overdue First-Lab Safety Manual — locked in from your V1b pick!' },
    { studio:'lord_rote', name:'Lord Rote (V2f · Approved!)', role:'Leader · Crammer\'s Guild (The Syllabus)', desc:'Armoured with a brass metre rule (3 cm short!) and glowing Red-Ink Stylus — locked in from your V2f pick!' },
    { img:'/img/breadventure/px-roam-safety.webp?v=20261215b', name:'Sergeant Safety (LIVE Roamer!)', role:'Roaming · Cakeland Lab Inspector', desc:'Hi-vis meadow safety inspector popping up in the 4-Roamer daily rotation for surprise practical-safety spot checks (Bunsen safety flame, ethanol water-bath, meniscus & goggles)!' },
    { img:'/img/breadventure/px-vend0.webp?v=20261214f', name:'V.E.N.D.-0 (Approved Roamer!)', role:'Roaming · First-Lab Vending Machine', desc:'Walking antique mint-and-brass snack machine dispensing free brews when you pass its passive-aggressive science CAPTCHA (displayed full-size!).' },
    { studio:'baron_beaker', name:'Baron Von Beaker (V1b · Approved!)', role:'Leader · Periodic League', desc:'White lab coat, amber conical-flask head & gleaming brass collar — promoted from your V1b pick!' },
    { studio:'phys_mira', name:'Prism-Maker Mira (V2 · Approved!)', role:'The Newtonians · Prism Peaks', desc:'Translucent crystal-glass Prism-Born optic artisan splitting starlight — promoted from your V2 pick!' },
    { studio:'skipper_mendel', name:'Skipper Mendeleev-ish (Approved!)', role:'Alkali Flats · Chem Angler', desc:'Salt-crusted angler insisting there are still three missing lures in his tackle box!' },
    { studio:'granny_mycelia', name:'Granny Mycelia', role:'Leader · The Compost Guild', desc:'Warm brown coat, red-spotted toadstool cap & glowing bioluminescent mushroom lantern.' },
    { studio:'bio_bramble', name:'Bramble (Stump-Folk)', role:'Compost Guild · Quartermaster', desc:'Gnarled oak-bark skin, moss-mantle shoulders, glowing amber knot-eyes & root boots.' },
    { studio:'bio_moss', name:'Dr. Moss (Pond-Moss Slime)', role:'Compost Guild · Microscopist', desc:'Translucent emerald slime-biologist with floating chloroplasts inside his skin.' },
    { studio:'chem_chroma', name:'Chroma (Filter-Paper Spirit)', role:'Periodic League · Lab Officer', desc:'Living filter-paper spirit separating into vibrant cyan, yellow & magenta ink bands.' },
    { studio:'chem_salty', name:'Salty Pete (CuSO₄ Crystal-Born)', role:'Periodic League · Shallows Scout', desc:'Electric-blue copper sulphate crystal skin and flaky white anhydrous beard.' },
    { studio:'phys_leaders', name:'Sir Isaac Pip', role:'Leader · The Newtonians', desc:'Dignified silver-armoured knight whose head is a crisp red orchard apple floating 3 cm above his collar.' },
    { studio:'phys_tock', name:'Tock the Horologist', role:'The Newtonians · Clockfields Scout', desc:'Riveted brass automaton with a wind-up key and ticking gears behind his chest glass.' },
    { studio:'rote_margin', name:'Proctor Margin', role:'Crammer\'s Guild · Deputy', desc:'Beige-cardigan ruled-notebook-paper golem with pale-blue lines, pink margin stripe & clipboard.' },
    { studio:'twinshop', name:'Captains Till & Bell', role:'Lab City · Breadventure Mall', desc:'Two-headed Mall shopkeeper who bicker cheerfully through every steed & charm sale (now with approved Mall Permit intro quest!).' },
    { studio:'barnaby_pigeon', name:'Barnaby the Retired Pigeon', role:'Lab City · Pigeon Post', desc:'Aviator-goggled pigeon running the continent fast-travel perch network.' },
    { studio:'sourdough_starter', name:'The Forgotten Sourdough Starter', role:'Cakelab Cellar Oracle', desc:'Solemn, ancient, heavy-lidded cellar jar remembering the Great Spillage.' },
    { studio:'marv42', name:'M.A.R.V.-42', role:'Chapter 11 · Buried First Lab Terminal', desc:'Depressed, overly polite 1,000-year-old brass CRT terminal who checks visitor lanyards.' },
    { studio:'tide_sal', name:'Tide-Watcher Sal', role:'Osmosis Fjord · Pickled Hermit', desc:'Pickled-cucumber lighthouse keeper speaking exclusively in concentration metaphors.' },
    { studio:'magnet_bernie', name:'Scrap-Magnet Bernie', role:'Magnetic Badlands · Scavenger', desc:'Tin-plated scavenger stuck sideways to a basalt cliff because he won\'t drop a nice spanner.' },
    { studio:'hark_toad', name:'Hark the Unheard', role:'Echo Canyons · Sandstone Toad', desc:'Tiny acoustic toad whose profound whispers bounce off canyon walls as terrible puns.' },
    { studio:'distilla_chem', name:'Distilla the Barista-Alchemist', role:'Shallows / Oil-Fields · Café', desc:'Runs a towering fractional-distillation coffee rig separating espressos by boiling point.' },
    { liveIcon:'flexer', name:'Flex Lactic (ROAMING · LIVE)', role:'Roaming · Cakeland Island', desc:'Roams Cakeland every 90 minutes challenging students to a once-a-day science arm wrestle (scales with level; awards coins & a random Tuck Shop brew).' },
    { studio:'kevin_electron', name:'Kevin the Last Electron (ROAMING)', role:'Roaming · Static Hills ↔ Lab City', desc:'Anxious electric-cyan particle patrolling 6 hexes daily searching for a welcoming outer shell (+35c & +20 Rep).' },
    { studio:'lost_examiner', name:'The Lost Examiner (ROAMING)', role:'Roaming · Sublimation Crags', desc:'Patrols 5 hexes daily refusing to ask directions because "maps weren\'t on the specification" (+35c & +20 Rep).' }
  ];
  sec('gal-npcs', 'NPCs & Guild Casts', `Professor Cake + ${APPROVED_NPCS.length} Approved Expansion NPCs & Roamers`, `
    <h3>Professor Cake (Live Hero Mascot &amp; Reaction Faces)</h3>
    <div class="faces" style="margin-bottom:10px">
      <figure><img loading="lazy" src="/img/mascot/professor-pixel-hd.webp" alt=""><figcaption>Professor (HD)</figcaption></figure>
      <figure><img loading="lazy" class="px" src="/img/mascot/professor-pixel.png" alt=""><figcaption>Map Pixel</figcaption></figure>
      <figure><img loading="lazy" src="/img/mascot/professor.webp" alt=""><figcaption>Smooth</figcaption></figure>
      ${['front','three-quarter','side','back'].map(t => `<figure><img loading="lazy" src="/img/mascot/turn-${t}.webp" alt=""><figcaption>${t}</figcaption></figure>`).join('')}
      ${faces.map(f => `<figure><img loading="lazy" src="${ADV.face(f)}" alt=""><figcaption>Face: ${f}</figcaption></figure>`).join('')}
    </div>
    <h3>Approved Expansion NPCs &amp; Both Deterministic Roaming NPCs (${APPROVED_NPCS.length})</h3>
    <p class="small muted" style="margin-bottom:10px">ALL NPC character picks are now locked in — including newly approved <b>The Librarian (V1b)</b>, <b>Lord Rote (V2f)</b>, <b>Sergeant Safety</b> &amp; <b>Pixel V.E.N.D.-0</b>! (Only chunkier Pixel Dodgy Dave remains in <a href="#dec-popups"><b>Part 1A</b></a> above.)</p>
    <div class="grid" style="--w:260px">${APPROVED_NPCS.map(n => {
      const src = n.img ? n.img : n.liveIcon ? ic(n.liveIcon) : studioSrc('npc', n.studio);
      const w = n.img ? 120 : n.liveIcon ? 88 : 84, h = n.img ? 120 : n.liveIcon ? 88 : 108;
      return `<div class="card">
        ${src ? `<div class="stage" style="min-height:126px"><img class="px" src="${src}" width="${w}" height="${h}" style="${n.img ? 'object-fit:cover;border:2px solid #111;border-radius:3px' : ''}" alt="${esc(n.name)}" data-zoom="${esc(n.name)} — ${esc(n.role)}"></div>` : ''}
        <b>${esc(n.name)}</b><div class="small" style="color:var(--purp);font-weight:700;margin:2px 0">${esc(n.role)}</div>
        <p class="small">${esc(n.desc)}</p>
      </div>`;
    }).join('')}</div>
  `);

  /* 3.5 Factions, Guildhalls & 13 Rank 3 Classes */
  if (hasExp) {
    const GH_STUDIO = { bio:'gh_bio_shroom', chem:'gh_chem_new', phys:'gh_phys_cathedral', rote:'gh_rote_new' };
    const CLS_MINI = { ponddip:'cls_ponddip', compost:'cls_compost', symbiont:'cls_symbiont', enzyme:'cls_enzyme', juggler:'cls_juggler', litmus:'cls_litmus', barista:'cls_barista', exo:'cls_exo', pendulum:'cls_pendulum', spring:'cls_spring', protractor:'cls_protractor', prism:'cls_prism', candidate:'cls_candidate' };
    const rankNames = ['Unjoined', 'Rank 1 · Apprentice', 'Rank 2 · Field Tech', 'Rank 3 · Specialist Class', 'Rank 4 · Senior Fellow', 'Rank 5 · Grand Laureate'];
    sec('gal-factions', 'Factions, Guildhalls & 13 Rank 3 Classes', '4 locked factions, 4 studio-art Guildhalls & 13 mechanically wired classes', `
      <div class="wrapx" style="margin-bottom:12px"><table><thead><tr>${(BL_SYS.RANK_THRESH || [0,1,40,100,180,280]).slice(1).map((t, i) => `<th>${esc(rankNames[i + 1])}</th>`).join('')}</tr></thead><tbody>
        <tr>${(BL_SYS.RANK_THRESH || [0,1,40,100,180,280]).slice(1).map(t => `<td><b>${t} Rep</b></td>`).join('')}</tr>
      </tbody></table></div>
      <div class="grid" style="--w:340px">${BL_SYS.GUILDS.map(g => {
        const ghSrc = studioSrc('world', GH_STUDIO[g.id]);
        return `<div class="card" style="border-top:6px solid ${g.col}">
          ${ghSrc ? `<div class="stage day"><img class="px" src="${ghSrc}" width="92" height="92" alt="${esc(g.name)} Guildhall" data-zoom="${esc(g.name)} Guildhall"></div>` : ''}
          <h3 style="margin:0">${esc(g.name)}</h3>
          <p class="small muted"><b>Leader:</b> ${esc(g.leader)} · <b>HQ:</b> ${esc(g.hq)}</p>
          <div style="display:grid;gap:6px;margin-top:8px">${g.classes.map(c => `<div style="display:flex;gap:8px;align-items:flex-start;background:var(--soft);border:1px solid var(--line);padding:6px 8px">
            ${miniSrc(CLS_MINI[c.id]) ? `<img class="px" src="${miniSrc(CLS_MINI[c.id])}" width="32" height="32" alt="">` : ''}
            <div class="small"><b>${esc(c.name)}</b><br>${esc(c.perk)}</div>
          </div>`).join('')}</div>
        </div>`;
      }).join('')}</div>
    `);
  }


  addGroup('Mission Misconceptions');
  sec('gal-missions', 'Missions: The Misconceptions', `${misc.length} bosses, one per sub-topic`, `
    <p class="lede">Each mission is 10 questions against one misconception. 7 hits defeat it (a ★ question hits 1.5×); a second wind gives half-hits for corrected answers.</p>
    <div class="sci-tabs" id="mTabs">${['B','C','P'].map((L, i) => `<button style="--sc:${SCOL[L]}" data-l="${L}" class="${i ? '' : 'on'}">${SNAME[L]} · ${misc.filter(([k]) => k[0] === L).length}</button>`).join('')}<button style="--sc:#111" data-l="*">All</button></div>
    <div id="mList"></div>
  `);

  /* 3.10 Brews, Spells, Weather & Weekly Bounties */

  window.SC.mountPage(B, () => {
  /* Unified 20-Boss Compendium Filter Pills */
  if ($('bossFilterBar') && $('bossCompGrid')) {
    $('bossFilterBar').addEventListener('click', e => {
      const b = e.target.closest('[data-bf]'); if (!b) return;
      const flt = b.dataset.bf;
      $('bossFilterBar').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      $('bossCompGrid').querySelectorAll('.boss-card').forEach(card => {
        card.classList.toggle('hidden-b', flt !== 'all' && card.dataset.bgrp !== flt);
      });
    });
  }

  /* Misconceptions tabs */
  const drawM = L => {
    const list = Object.entries(MISCON).filter(([k]) => L === '*' || k[0] === L), tops = [...new Set(list.map(([k]) => k.slice(0, 2)))];
    $('mList').innerHTML = tops.map(t => `<h3>${SNAME[t[0]]} ${t.slice(1)} · ${esc(TOPIC[t] || '')}</h3><div class="grid" style="--w:380px">${list.filter(([k]) => k.slice(0, 2) === t).map(([k, m]) => `<div class="card misc" style="--sc:${SCOL[k[0]]}">
      <div class="top"><img class="px" src="${ic(ADV.ICONS[m.s] ? m.s : 'boss', SCOL[k[0]])}" alt=""><div><b>${esc(m.n)}</b><span class="small muted">${k.slice(1)} · ${esc(subName(k))}${SUBS[k] ? ` · ${SUBS[k].nq} questions` : ''}</span></div></div>
      <p class="small" style="margin-top:6px"><b>Opens:</b> <q>${esc(m.o)}</q></p>
      <ul><li><b>Wrong:</b> ${m.w.map(x => `<q>${esc(x)}</q>`).join(' · ')}</li><li><b>Hit:</b> ${m.h.map(x => `<q>${esc(x)}</q>`).join(' · ')}</li><li><b>Last words:</b> <q>${esc(m.d)}</q></li></ul>
      <div class="truth"><b>What's actually true:</b> ${esc(m.t)}</div></div>`).join('')}</div>`).join('');
  };
  drawM('B');
  $('mTabs').onclick = e => { const b = e.target.closest('[data-l]'); if (!b) return; $('mTabs').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); drawM(b.dataset.l); };

    document.querySelectorAll('[data-baron-mode]').forEach(btn => btn.onclick = () => {
      const id = btn.dataset.baronMode;
      if (typeof BV_STUDIO === 'undefined' || !BV_STUDIO.BARON_CHEM_MODES || !BV_STUDIO.BARON_CHEM_MODES[id]) return;
      const m = BV_STUDIO.BARON_CHEM_MODES[id];
      if ($('baronDemoImg')) $('baronDemoImg').src = BV_STUDIO.baronSprite(id);
      if ($('baronDemoBadge')) $('baronDemoBadge').textContent = m.badge;
      if ($('baronDemoWhy')) $('baronDemoWhy').textContent = m.why;
      document.querySelectorAll('[data-baron-mode]').forEach(x => { x.style.opacity = x === btn ? '1' : '.72'; x.style.transform = x === btn ? 'scale(1.06)' : 'none'; });
    });
  }, { showDock: false });
};
