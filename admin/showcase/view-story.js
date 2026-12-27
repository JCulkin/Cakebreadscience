/* Breadventure Land Showcase View — Story, Popups & Comics (?view=story) */
window.SC_VIEWS = window.SC_VIEWS || {};
window.SC_VIEWS.story = function() {
  const { hasExp, storyPic, PXS, CH12_PANELS, renderGamePopupPreview } = window.SC;
  const B = window.SC.createBuilder();
  const { addGroup, addPartBanner, sec } = B;

  addGroup('2B. Plot & Lore (Settled)');
  addPartBanner('', '2B · The Complete Linked Plot & World Lore Bible (Prologue → Chapters 1–11 & Finale)', 'The Pre-Spec Trio, Misconception Empathy, The Great Schism, Chapters 1–11 (no Acts!), Popup UI Sketches & all 14 Technician Note Comics');

  const grab = f => { const m = f(); const bx = m.querySelector('.bx'); bx.querySelector('.go') && bx.querySelector('.go').remove(); const h = bx.innerHTML; if (m._dismiss) m._dismiss(false); else m.remove(); return h; };
  const intro = grab(() => ADV.storyIntro()), rescue = grab(() => ADV.storyRescue()), ch3Intro = grab(() => ADV.storyChapter3());
  const chPrologue = `<div class="ch">Prologue · Year 0</div><h2>The Hubris Phase &amp; The Great Schism</h2>
    <div class="pics schism">${storyPic(ic('prof'), 'Archimedes Cake', 78)}${storyPic(studioSrc('npc', 'lord_rote'), 'Inspector Rote', 74)}${storyPic(studioSrc('npc', 'marv42'), 'M.A.R.V.-42', 78)}${storyPic(studioSrc('boss', 'crumbmaw_combined'), 'Crumbmaw', 88)}</div>
    <p>Before humans arrived, three primordial beings — <b>Magmaw</b> (Physics · Geothermal Heat), <b>Crumbmaw</b> (Chemistry · Calorimetry), and <b>Sporomaw</b> (Biology · Nutrient Cycling) — kept the continent alive in a billion-year homeostatic loop.</p>
    <p>For 50 greedy years before Year 0, First-Lab scholars tried to accelerate the Trio's loop for extra energy. After losing his apprentice in a runaway exothermic explosion, a traumatised <b>Inspector Rote</b> slammed Emergency Lockdown mid-cycle against <b>Archimedes Cake's</b> pleas — rupturing the Containment Vessel and scattering shattered lab notes across Cakeland Island as confused, living <b>Scientific Misconceptions</b>.</p>`;
  const ch2Card = `<div class="ch">Chapter 2 · The Deep Seam &amp; Missing Goggle</div><h2>Confused Misconceptions &amp; The Cracked Seal</h2>
    <div class="pics under">${storyPic(ic('mine'), 'Abandoned Mine', 66)}${storyPic(ic('superbug'), 'The Superbug', 72)}${storyPic(ic('rustwyrm'), 'The Rust Wyrm', 72)}${storyPic(ic('halflife'), 'Half-Life Horror', 72)}${storyPic(ic('magmaw'), 'Magmaw', 86)}</div>
    <p>Freeing Professor Cake reveals something uncanny: he is oddly evasive, <b>missing his left goggle</b>, and smells of <b>volcanic sulphur</b>. Out in the wastes, three frightened Misconceptions wake — the cold-terrified <b>Superbug</b>, the puddle-hoarding <b>Rust Wyrm</b>, and the vanishing-fearing <b>Half-Life Horror</b> — each calmed peacefully when understood.</p>
    <p>Beneath the Year 800 <b>Abandoned Mine</b>, <b>Magmaw</b> overheats beside the cracked <b>First-Lab Vent Pipe</b> — where Cake's missing goggle lies wedged right beside the brass conduit needed to mend the Broken Bridge!</p>`;
  const chMainlandCard = `<div class="ch">Chapters 3–10 · The Fractured Continent</div><h2>Lab City's Four Gates, Prefect Vance &amp; The 3 cm Curse</h2>
    <div class="pics">${storyPic(studioSrc('world', 'town_chapter_houses'), 'Lab City Guildhalls', 84)}${storyPic(studioSrc('npc', 'granny_mycelia'), 'Granny Mycelia', 68)}${storyPic(studioSrc('npc', 'baron_beaker'), 'Baron Von Beaker', 68)}${storyPic(studioSrc('npc', 'phys_leaders'), 'Sir Isaac Pip', 68)}${storyPic(studioSrc('npc', 'lord_rote'), 'Lord Rote & Prefect Vance', 68)}</div>
    <p>Crossing the mended Broken Bridge brings you to <b>Lab City</b> — built atop the buried First Lab from half-burned manuals (each Guild found only one subject's chapters!). All four directional gates are jammed by absurd bureaucracy (the East Gate is <b>3 cm too narrow</b> for the guard's clipboard, while Clockfields pendulums swing fast so everyone is <b>4 minutes early</b>).</p>
    <p>When you confront Professor Cake with his sulphur-stained goggle, he drops the act and becomes your equal partner — while Crammer's operative <b>Prefect Vance</b> stalks the continent with a glowing <b>Red-Ink Stylus</b> until an off-syllabus hybrid Misconception jams it!</p>`;
  const ch11Card = `<div class="ch">Chapter 11 &amp; Finale · The Second Lab</div><h2>The Buried First Lab &amp; Re-Linking The Pre-Spec Trio</h2>
    <div class="pics lab">${storyPic(studioSrc('npc', 'marv42'), 'M.A.R.V.-42', 82)}${storyPic(studioSrc('boss', 'crumbmaw_combined'), 'Crumbmaw', 92)}${storyPic(ic('magmaw'), 'Magmaw', 76)}${storyPic(ic('prof'), 'Professor Cake', 76)}</div>
    <p>Descending beneath Lab City Fountain reveals <b>M.A.R.V.-42</b> (Master Automated Research Validator — clinically depressed after 1,000 years locked in the dark with a dripping pipe and a humming sourdough starter) and the full truth of the <b>Pre-Spec Trio</b>.</p>
    <p>After your <b>Five Morally Grey Dilemmas</b> permanently update Lab City's central plaque to <b>"The Second Lab"</b>, the school-wide <b>Crumbmaw Awakened</b> convergence doesn't slay Crumbmaw — it re-links <b>Magmaw, Crumbmaw, and Sporomaw</b> into a stable homeostatic loop!</p>`;

  sec('plot', 'The Whole Story & World Lore (Chapters 1–11)', 'Core Thesis · Pre-Spec Trio · Misconception Empathy · 3 cm Gag · Chapters 1–11 & Finale (No Acts!)', `
    <div class="plot-wrap">
      <div class="plot-act" style="--act-col:#b45309;background:#fffbeb">
        <div class="akick">Core Thesis, Tone &amp; Running Gags</div>
        <h3>Rote Memorisation Fails Off-Syllabus — Real Understanding Fixes the World</h3>
        <p><b>Grand Theme:</b> Cramming definitions only holds together until the world goes off-syllabus; genuine scientific understanding is what heals broken systems. <b>Misconception Empathy (Blade Runner tone):</b> Misconceptions are NOT evil monsters — they are confused beings born from shattered First-Lab notes who sincerely believe their own broken science. Answering IGCSE questions correctly resolves them peacefully rather than slaying them.</p>
        <div class="plot-threads">
          <div class="plot-thread" style="--tc:#b45309"><b>📏 The 3 cm Running Gag (Hitchhiker's Tone)</b>First-Lab maintenance drones miscalculated thermal expansion and accidentally shaved <b>3 cm off the Standard Metre</b>. Every doorway in Lab City is slightly too short, the East Gate is 3 cm too narrow for the guard's clipboard, and Clockfields' shorter pendulums swing slightly fast — making everyone perpetually <b>4 minutes early</b>!</div>
          <div class="plot-thread" style="--tc:#7c3aed"><b>🗣️ Authentic Guild Slang</b>Periodic League calls boring people <b>"Noble Gases"</b>; Compost Guild calls Crammer's bureaucrats <b>"Dead Wood"</b>; and Newtonians say clumsy people have <b>"zero net momentum."</b></div>
          <div class="plot-thread" style="--tc:#16a34a"><b>🔥🎂🍄 The Pre-Spec Trio (Homeostatic Loop)</b>Before humans arrived, three primordial beings forged the continent in a billion-year loop: <b>Magmaw</b> (Physics · Geothermal Heat), <b>Crumbmaw</b> (Chemistry · Calorimetry — cake, not 0 kJ/g gold!), and <b>Sporomaw</b> (Biology · Nutrient Cycling, a mycelial intelligence sleeping beneath the Dormant Seed Vault whose nerve endings are Deep Fungal Woods &amp; the Old Mini Greenhouse).</div>
        </div>
      </div>

      <div class="plot-act" style="--act-col:#7c3aed">
        <div class="akick">Prologue · 1,000 Years Before Chapter 1</div>
        <h3>The First Lab, The 50-Year Hubris Phase &amp; The Great Schism (Year 0)</h3>
        <p>Shipwrecked scholars built <b>The First Lab</b> over the central nexus to study unified Natural Philosophy. For <b>50 greedy years before Year 0</b> (the Hubris Phase), they tried to accelerate the Pre-Spec Trio's homeostatic loop for extra energy, destabilising Magmaw, Crumbmaw, and Sporomaw alike.</p>
        <p><b>The Great Schism (Year 0):</b> An ideological rupture between <b>Archimedes Cake</b> (curiosity &amp; coexistence) and <b>Inspector Rote</b> (control &amp; safety — driven by deep PTSD after losing his own apprentice in a runaway exothermic explosion). Terrified of another blowout, Rote slammed <b>Emergency Exam-Conditions Lockdown</b> mid-cycle, rupturing the Containment Vessel and unleashing <b>The Great Spillage</b>.</p>
        <ul style="margin:6px 0 8px 20px;font-size:14.5px">
          <li><b>48-Hour Panic Log &amp; M.A.R.V.-42:</b> A panicked junior lab technician scribbled all <b>14 Sticky Notes</b> during the final 48 hours before the Schism, while <b>M.A.R.V.-42</b> (Master Automated Research Validator) was sealed in the dark for 1,000 years with a dripping pipe and a humming sourdough starter.</li>
          <li><b>Equilibrium Valley:</b> A peaceful waterfall valley along the Glacial River with glowing footbridges, an ancient First-Lab waterwheel, and a refreshing daily +2 Bonus Moves spring.</li>
          <li><b>Dark Ages &amp; Lab City:</b> Centuries later, scavengers built Lab City atop the buried lab from half-burned manuals — Compost found only Biology pages, Periodic only Chemistry, Newtonians only Physics, forgetting they were chapters of the same book.</li>
          <li><b>Year 800 Abandoned Mine &amp; Cake Bloodline:</b> Rogue Newtonian &amp; Periodic miners punched into Cakeland's Underworld, saw Magmaw, panicked, and boarded it up overnight. Meanwhile, for 1,000 years the <b>Cake family</b> posed as eccentric island bakers, secretly hauling Revision Sponges up Cold Store Hills on solstices alone. Professor Cake and current Lord Rote were once friends in Lab City until Rote dismissed Cake's warnings as <i>"off-syllabus fearmongering."</i></li>
        </ul>
        <div class="storybox" style="margin-top:10px">${chPrologue}</div>
        <span class="plot-link" style="margin-top:10px">🔗 Connects to: <a href="#note-comics" style="color:#713f12">All 14 Junior-Tech 48-Hour Sticky Note Comics (below)</a> + <a href="#popup-sketches" style="color:#713f12">Live Popup &amp; Dialogue UI Sketches</a>.</span>
      </div>

      <div class="plot-act" style="--act-col:#16a34a">
        <div class="akick">Chapter 1 · Live Cakeland Island (Levels 1–6 · Personal Phasing)</div>
        <h3>The Professor Is Missing — And Hiding a Secret</h3>
        <p>Overwhelmed by maintaining the Ancient Pact alone, <b>Professor Cake</b> secretly descended to reopen the First Lab's Underworld Seal and accidentally cracked it wider. <b>Crumbmaw</b> kidnapped him out of frustration to force the last Cake to fix it, entrusting the three cage key pieces to mutated First-Lab specimens too stubborn to lose them: <b>The Spore Lord</b> (prize oyster-mushroom culture), <b>Granitus</b> (static-soaked geology boulder), and <b>The Acid Hydra</b> (three-necked distillation flask fused with a salamander).</p>
        <p>When each student frees Professor Cake in their own world, he acts weirdly evasive — <b>missing his left goggle</b> and smelling of <b>volcanic sulphur</b> instead of cold-store frost!</p>
        <div class="grid" style="--w:400px;margin-top:10px"><div class="storybox">${intro}</div><div class="storybox">${rescue}</div></div>
      </div>

      <div class="plot-act" style="--act-col:#b45309">
        <div class="akick">Chapter 2 · The Awakening, The Underworld &amp; The Missing Goggle (Levels 6–10)</div>
        <h3>Empathy Bosses, The Expanded Underworld &amp; Prefect Vance's Cameo</h3>
        <p>As the cracked Seal trembles, three deeply frightened Misconceptions stir across Cakeland — <b>The Superbug</b> (terrified of the cold, trying to choose mutations on purpose), <b>The Rust Wyrm</b> (flaking apart and hoarding water to "heal" itself), and <b>The Half-Life Horror</b> (terrified it will vanish into nothing after two half-lives). Each is resolved peacefully when understood.</p>
        <p>Digging down the Year 800 <b>Abandoned Mine</b> opens the expanded 17-row <b>Underworld</b> (including <b>Magmaw</b>, <b>The Crude Kraken</b>, Geode Hollows, Root Tangle, Thermal Springs camp, and 5 sealed blast doors). Right at the cracked <b>First-Lab Vent Pipe</b>, players find the brass conduit needed to mend the Broken Bridge sitting right next to <b>Professor Cake's sulphur-stained missing goggle</b>! Meanwhile, across the snapped Broken Bridge mist, <b>Prefect Vance</b> appears briefly tapping a glowing <b>Red-Ink Stylus</b>, muttering about <i>"unapproved island tremors."</i></p>
        <div class="grid" style="--w:400px;margin-top:10px"><div class="storybox">${ch2Card}</div><div class="storybox">${ch3Intro}</div></div>
      </div>

      <div class="plot-act" style="--act-col:#0284c7">
        <div class="akick">Chapters 3–10 · The 60×38 Mainland (8 Regional Chapters · Levels 10–24)</div>
        <h3>Broken Chain Symptoms, Lab City's Four Gates &amp; Prefect Vance</h3>
        <p>Across the mainland, the Pre-Spec Trio's homeostatic loop is visibly breaking: <b>Magmaw</b> is overheating, <b>Crumbmaw</b> is starving, and <b>Sporomaw</b> is panicking and overgrowing the western woods. In <b>Chapter 3 (Lab City)</b>, players confront Professor Cake with his goggle — he breaks down like an exhausted teacher who didn't want to burden his students, turning you from errand-runner into equal partner — while all four Saffron-City-style directional gates start jammed by absurd guild bureaucracy:</p>
        <div class="plot-threads">
          <div class="plot-thread" style="--tc:#16a34a"><b>🚪 West Gate (Ch. 4–5 · Compost)</b>Blocked by an <b>invasive-weed classification check</b> leading into Deep Fungal Woods, Old Mini Greenhouse &amp; Osmosis Fjord (Sporomaw's overgrown nerve endings!).</div>
          <div class="plot-thread" style="--tc:#64748b"><b>🚪 North Gate (Ch. 10 · Crammer's)</b>Blocked by the <b>Over-Polite Turnstile</b> demanding <b>Form 42-B in black ink</b> on the road up to The Syllabus.</div>
          <div class="plot-thread" style="--tc:#d97706"><b>🚪 East Gate (Ch. 7–9 · Newtonians)</b>Literally <b>3 cm too narrow for the guard's clipboard</b> — opening onto Clockfields (everyone 4 minutes early!), Static Hills, Badlands, Prism Peaks &amp; Echo Canyons.</div>
          <div class="plot-thread" style="--tc:#dc2626"><b>🚪 South Gate (Ch. 4 &amp; 6 · Periodic)</b>Quarantined over a bitter <b>pH 6 vs. pH 7 pavement argument</b> leading toward Shallows, Alkali Flats, Oil-Fields &amp; Sublimation Crags.</div>
        </div>
        <div class="plot-threads" style="margin-top:10px">
          <div class="plot-thread" style="--tc:#be123c"><b>✒️ Recurring Rival: Prefect Vance</b>Crammer's Guild operative wielding a <b>Red-Ink Stylus</b> that stamps Misconceptions with <code>0 MARKS</code> (suppressing instead of understanding them). Mid-journey (Equilibrium Valley / Clockfields), a hybrid off-syllabus Misconception ambushes them; Vance's Stylus jams, you save them from first principles, and Vance becomes a reluctant ally!</div>
          <div class="plot-thread" style="--tc:#0284c7"><b>🕊️ Optional Side-Lore: Barnaby &amp; The 14 Notes</b>Barnaby's Missing Mailbag connects clues across all four biomes, while the 14 Technician Sticky Notes reconstruct the final 48 hours before Year 0.</div>
        </div>
        <div class="storybox" style="margin-top:10px">${chMainlandCard}</div>
      </div>

      <div class="plot-act" style="--act-col:#dc2626">
        <div class="akick">Chapter 11 &amp; Finale · Beneath Lab City Fountain (Levels 24–26+)</div>
        <h3>The Buried First Lab, The Second Lab &amp; Re-Linking The Trio</h3>
        <p>Unlocking the brass hatch beneath Lab City Fountain opens <b>Chapter 11: The Buried First Lab</b> (and Underworld Shortcut 3 straight back to the Deep Vault): meeting clinically depressed <b>M.A.R.V.-42</b>, walking the frozen Year 0 corridor, uncovering the full <b>Pre-Spec Trio</b> loop, and deciding the <b>Five Morally Grey Dilemmas</b>.</p>
        <p><b>The Ending:</b> Lab City's central plaque permanently updates to <b>"THE SECOND LAB"</b> reflecting the school's collective choices — and in the school-wide <b>Crumbmaw Awakened</b> finale, rather than slaying Crumbmaw, students work together to re-link <b>Magmaw, Crumbmaw, and Sporomaw</b> into a stable homeostatic loop!</p>
        <div class="storybox" style="margin:10px 0 12px">${ch11Card}</div>
        ${hasExp ? `<div class="wrapx" style="border-width:1.5px"><table><thead><tr><th>Dilemma</th><th>Choice A</th><th>Choice B</th></tr></thead><tbody>
          ${BL_END.DILEMMAS.map(d => `<tr><td><b>${esc(d.id)} · ${esc(d.title)}</b></td><td class="small"><b>A:</b> ${esc(d.a)}</td><td class="small"><b>B:</b> ${esc(d.b)}</td></tr>`).join('')}
        </tbody></table></div>` : ''}
      </div>
    </div>
  `);


  /* Interactive Popup & Encounter Preview Deck (18 Live Clickable Demos — ALL Upgraded to Approved 16-Bit Pixel Art!) */
  const popArt = (src, alt, demo) => `<div class="pop-art-box" data-pop-demo="${esc(demo)}" title="Click to launch real 1:1 popup"><img src="${src}" loading="lazy" alt="${esc(alt)}"><span>▶ 1:1 Popup</span></div>`;
  const vanceImg = studioSrc('npc', 'lord_rote') || ic('gate');
  sec('popup-sketches', 'Live Popup & Encounter Preview Deck', '18 clickable in-game popups & playable encounters — all upgraded to your approved 16-bit pixel art!', `
    <p class="lede">Every chapter milestone, NPC encounter, Lab City gate, Equilibrium spring, Sticky Note comic, side quest, and Chapter 11 finale now uses your approved crisp 16-bit pixel art inside interactive modals. <b>Click any card image or button below to launch the real live popup or interactive sandbox right here!</b></p>
    <div id="popSandbox" class="pop-sandbox" hidden></div>
    <div class="pop-grid">
      <div class="pop-sketch">
        <div class="pop-sketch-hd"><b>1. Chapter Transition Popup</b><span>LIVE IN CH. 2 → 3</span></div>
        ${popArt(PXS.seal, 'Chapter 2 to 3 Cracked Underworld Seal', 'ch3')}
        <div class="small" style="padding:4px 0"><b>The Missing Goggle &amp; Broken Bridge</b> — full illustrated chapter milestone card with Cake's sulphur-stained goggle + brass conduit.</div>
        <button type="button" class="pop-btn" data-pop-demo="ch3">▶ Preview Live Chapter 3 Popup</button>
      </div>

      <div class="pop-sketch">
        <div class="pop-sketch-hd"><b>2. NPC Portrait Dialogue Box</b><span>PREFECT VANCE CAMEO</span></div>
        ${popArt(PXS.vanceBridge, 'Prefect Vance across Broken Bridge', 'vance')}
        <div class="small" style="padding:4px 0"><b>Prefect Vance · Crammer's Guild</b> — <i>“Unapproved island tremors… zero marks for containment.”</i></div>
        <button type="button" class="pop-btn" data-pop-demo="vance">▶ Preview Live NPC Dialogue Popup</button>
      </div>

      <div class="pop-sketch">
        <div class="pop-sketch-hd"><b>3. Emotional Confrontation Popup</b><span>CAKE IN LAB CITY</span></div>
        ${popArt('/img/breadventure/px-labcity-square.webp?v=20261215b', 'Confronting Professor Cake in Lab City Square', 'cake')}
        <div class="small" style="padding:4px 0"><b>The Missing Goggle</b> — confronting exhausted Professor Cake by Lab City Fountain to become equal partners.</div>
        <button type="button" class="pop-btn" data-pop-demo="cake">▶ Preview Live Confrontation Popup</button>
      </div>

      <div class="pop-sketch">
        <div class="pop-sketch-hd"><b>4. Landmark &amp; Clue Discovery Card</b><span>LIVE IN UNDERWORLD</span></div>
        ${popArt(PXS.seal, 'First-Lab Vent Pipe Discovery', 'seal')}
        <div class="small" style="padding:4px 0"><b>The First-Lab Vent Pipe (13,23)</b> — auto-opens with Cake's missing left goggle &amp; brass conduit clue!</div>
        <button type="button" class="pop-btn" data-pop-demo="seal">▶ Preview Live Landmark Popup</button>
      </div>

      <div class="pop-sketch">
        <div class="pop-sketch-hd"><b>5. Misconception Empathy Resolution</b><span>BLADE RUNNER TONE</span></div>
        ${popArt(PXS.halflife, 'The Half-Life Horror Calms Down', 'empathy')}
        <div class="small" style="padding:4px 0"><b>The Half-Life Horror Calms Down</b> — peaceful exponential decay resolution (1 → ½ → ¼ → ⅛) + loot!</div>
        <button type="button" class="pop-btn" data-pop-demo="empathy">▶ Preview Live Empathy Popup</button>
      </div>

      <div class="pop-sketch">
        <div class="pop-sketch-hd"><b>6. Sticky Note + 2-Panel Pixel Comic</b><span>48-HOUR TECH LOG</span></div>
        ${popArt(PXS.comic7, 'Sticky Note #7 — 3 cm Standard Metre Comic', 'note7')}
        <div class="small" style="padding:4px 0"><b>Sticky Note #7 (3 cm Off the Standard Metre)</b> — opens the pinned note + crisp 2-panel pixel comic!</div>
        <button type="button" class="pop-btn" data-pop-demo="note7">▶ Preview Live Comic Note Popup</button>
      </div>

      <div class="pop-sketch">
        <div class="pop-sketch-hd"><b>7. Roaming Challenge Popup</b><span>LIVE ON CAKELAND</span></div>
        ${popArt(PXS.roamFlex, 'Flex Lactic Arm Wrestle Encounter', 'flex')}
        <div class="small" style="padding:4px 0"><b>Flex Lactic Wants an Arm Wrestle!</b> — scales with level; beat aerobic output for coins &amp; a Tuck Shop brew!</div>
        <button type="button" class="pop-btn" data-pop-demo="flex">▶ Preview Live Roamer Popup</button>
      </div>

      <div class="pop-sketch">
        <div class="pop-sketch-hd"><b>8. Prefect Vance Ambush &amp; Redemption</b><span>CLOCKFIELDS (35,15)</span></div>
        ${popArt('/img/breadventure/px-clockfields-vance.webp?v=20261215b', 'Clockfields Vance Ambush', 'vance_ambush')}
        <div class="small" style="padding:4px 0"><b>Red-Ink Stylus Jammed!</b> — hybrid Bio+Phys chimera encounter; saving Vance earns their North Gate Pass!</div>
        <button type="button" class="pop-btn" data-pop-demo="vance_ambush">▶ Launch Live Vance Ambush</button>
      </div>

      <div class="pop-sketch">
        <div class="pop-sketch-hd"><b>9. Lab City's 4 Bureaucratic Gates</b><span>WEST · NORTH · EAST · SOUTH</span></div>
        ${popArt('/img/breadventure/px-labcity-gate-east.webp?v=20261215b', 'Lab City East Gate 3 cm Clipboard Jam', 'city_gate_east')}
        <div class="small" style="padding:4px 0"><b>Pokémon Plot-Driven Gates</b> — 0 moves wasted; collect key items across the city &amp; biomes to unseal all 4 gates!</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
          <button type="button" class="pop-btn" data-pop-demo="city_gate_west">▶ West Gate (Bio)</button>
          <button type="button" class="pop-btn" data-pop-demo="city_gate_east">▶ East Gate (3 cm)</button>
        </div>
      </div>

      <div class="pop-sketch">
        <div class="pop-sketch-hd"><b>10. Equilibrium Valley Waterfall Spring</b><span>TRANQUIL SPRING (22,12)</span></div>
        ${popArt('/img/breadventure/px-equilibrium-waterfall.webp?v=20261215b', 'Equilibrium Valley Glacial Waterfall', 'eq_clean_spring')}
        <div class="small" style="padding:4px 0"><b>Equilibrium Waterfall Spring</b> — daily random Oasis Rest (Full HP/Mana + 4 Moves) OR portable Homeostasis Flask!</div>
        <button type="button" class="pop-btn" data-pop-demo="eq_clean_spring">▶ Preview Equilibrium Spring Popup</button>
      </div>

      <div class="pop-sketch">
        <div class="pop-sketch-hd"><b>11. Quest [SQ-N16]: Goggles Walkout</b><span>LAB CITY (24,20)</span></div>
        <div class="pop-art-box" data-pop-demo="goggles_walkout" title="Click to launch live Goggles Walkout encounter" style="background:linear-gradient(135deg,#1e1b4b 0%,#312e81 55%,#78350f 100%);aspect-ratio:16/9;display:flex;align-items:center;justify-content:center;gap:14px;padding:12px">
          <img src="${studioSrc('boss', 'new_gogglesmob')}" alt="Goggles Union" style="width:92px;height:92px;object-fit:contain;aspect-ratio:auto;flex:none;background:#0f172a;border:2px solid #facc15;border-radius:4px;padding:4px">
          <div style="color:#fef9c3;font-size:12.5px;line-height:1.35;text-align:left"><b style="display:block;color:#facc15;font-family:'Barlow Condensed',sans-serif;font-size:16px;text-transform:uppercase">Shop Steward Bifocal · Local 404</b><i>“EYES NOT FOREHEADS! Stop stretching our straps past their elastic limit!”</i></div>
          <span>▶ Live Quest</span>
        </div>
        <div class="small" style="padding:4px 0"><b>Goggles Union Walkout (24,20)</b> — 2-Q negotiation over elastic limits &amp; lab safety → +55c &amp; Flame-Test Goggles!</div>
        <button type="button" class="pop-btn" data-pop-demo="goggles_walkout">▶ Launch Live Goggles Walkout</button>
      </div>

      <div class="pop-sketch">
        <div class="pop-sketch-hd"><b>12. Hark the Unheard Acoustic Challenge</b><span>ECHO CANYONS (52,31)</span></div>
        ${popArt(PXS.comic13, 'Hark the Sandstone Acoustic Toad in Echo Canyons', 'hark_echo')}
        <div class="small" style="padding:4px 0"><b>Hark the Sandstone Acoustic Toad</b> — 340 m/s through dry canyon air (halve 2d for return echo!) → +35c &amp; +15 Phys Rep!</div>
        <button type="button" class="pop-btn" data-pop-demo="hark_echo">▶ Launch Live Hark Challenge</button>
      </div>

      <div class="pop-sketch">
        <div class="pop-sketch-hd"><b>13. Permanent "THE SECOND LAB" Plaque</b><span>CHAPTER 11 PAYOFF</span></div>
        ${popArt('/img/breadventure/px-firstlab-marv42.webp?v=20261215b', 'Buried First Lab & Second Lab Plaque', 'second_lab_plaque')}
        <div class="small" style="padding:4px 0"><b>✦ THE SECOND LAB ✦</b> — Lab City permanently renames on the 60×38 map and engraves all 5 Chapter 11 dilemmas!</div>
        <button type="button" class="pop-btn" data-pop-demo="second_lab_plaque">▶ Preview Bronze Plaque Popup</button>
      </div>

      <div class="pop-sketch">
        <div class="pop-sketch-hd"><b>14. Crumbmaw Awakened 3-Phase Finale</b><span>WORLD BOSS CONVERGENCE</span></div>
        ${popArt('/img/breadventure/px-crumbmaw-awakened.webp?v=20261215', 'Pre-Spec Trio Convergence Finale', 'crumbmaw_finale')}
        <div class="small" style="padding:4px 0"><b>Re-Link Magmaw, Sporomaw &amp; Crumbmaw</b> — 3-phase 6-Q climax (+250c &amp; +50 all guild reps)!</div>
        <button type="button" class="pop-btn" data-pop-demo="crumbmaw_finale">▶ Launch Live 3-Phase Finale Sandbox</button>
      </div>

      <div class="pop-sketch">
        <div class="pop-sketch-hd"><b>15. Professor Cake at Cakelab (Ch. 2)</b><span>CAKELAB (7,4)</span></div>
        ${popArt(PXS.cakeLab, 'Evasive Professor Cake back at The Cakelab', 'cake_cakelab')}
        <div class="small" style="padding:4px 0"><b>Suspiciously Evasive Cake</b> — <i>“Sulphur? Nonsense! That's artisanal baking powder!”</i> (2-state dialogue!)</div>
        <button type="button" class="pop-btn" data-pop-demo="cake_cakelab">▶ Preview Cakelab Dialogue</button>
      </div>

      <div class="pop-sketch">
        <div class="pop-sketch-hd"><b>16. Welcome to the Underworld</b><span>FIRST LIFT RIDE</span></div>
        ${popArt(PXS.underIntro, 'Stepping off the Mine Lift into the Underworld', 'under_welcome')}
        <div class="small" style="padding:4px 0"><b>Year 800 Mine Breakthrough</b> — 12 subterranean caverns, 2 mythic bosses, 2 dungeons &amp; 5 sealed blast doors.</div>
        <button type="button" class="pop-btn" data-pop-demo="under_welcome">▶ Preview Underworld Intro</button>
      </div>

      <div class="pop-sketch">
        <div class="pop-sketch-hd"><b>17. Thermal Springs Safe Camp</b><span>ROWS 26–29</span></div>
        ${popArt(PXS.thermalCamp, 'Thermal Springs Safe Camp', 'thermal_springs')}
        <div class="small" style="padding:4px 0"><b>Miner's Rest, Mole-Folk Stall &amp; Bubbling Spring</b> — safe glowing turquoise sanctuary deep below Cakeland.</div>
        <button type="button" class="pop-btn" data-pop-demo="thermal_springs">▶ Preview Thermal Springs Popup</button>
      </div>

      <div class="pop-sketch">
        <div class="pop-sketch-hd"><b>18. Morning Dispatch &amp; Field Journal</b><span>LIVE MAP HUD</span></div>
        ${popArt(PXS.morningDisp, 'Morning Dispatch Sunrise & Carrier Pigeons', 'morning_dispatch')}
        <div class="small" style="padding:4px 0"><b>Daily Illustrated Report + 📖 Field Journal</b> — sunrise banner, overnight fights, Boss Empathy &amp; Sticky Note Album!</div>
        <button type="button" class="pop-btn" data-pop-demo="morning_dispatch">▶ Preview Dispatch &amp; Journal</button>
      </div>
    </div>
  `);

  if (hasExp && BL_END.NOTE_COMICS) {
    sec('note-comics', 'All 14 Backstory Sticky Note Comics (14/14 16-Bit Pixel Strips Live!)', 'Zero rough storyboard drafts left — every single note from T−48h to T−0h now has a crisp zero-text 1344×756 2-panel 16-bit pixel comic!', `
      <p class="lede">Click any pixel strip to zoom full-screen, or click <b>▶ Open Live Note Popup</b> to see the exact in-game Sticky Note archive modal!</p>
      <div class="comic-grid" id="comicRevGrid">
        ${BL_END.NOTE_COMICS.map((c, idx) => {
          const pxUrl = PXS['comic' + c.num];
          return `<div class="comic-card" style="border-top:5px solid ${c.col || '#16a34a'}">
            <div class="comic-note"><span class="tag" style="color:${c.col || '#15803d'};margin-bottom:4px">✓ #${c.num} · ${esc(c.tag)} · ${esc(c.title)}</span><br>${esc(BL_END.ALL_14_NOTES[idx] || '')}</div>
            <div class="comic-stage" style="cursor:zoom-in"><img src="${pxUrl}" loading="lazy" data-zoom="Sticky Note #${c.num} — ${esc(c.title || '')}" alt="Sticky Note #${c.num} pixel comic" style="display:block;width:100%;aspect-ratio:16/9;object-fit:cover;image-rendering:pixelated"></div>
            <button type="button" class="btn alt sm" data-open-note="${c.num}">▶ Open Live Note #${c.num} Popup (1:1)</button>
          </div>`;
        }).join('')}
      </div>
    `);
  }


  addGroup('Approved 16-Bit Art Archive');
  sec('settled-ch3-popups', '2A-0. Approved Chapters 3–11 1:1 Popup Art Deck (All 20 Crisp 1344×756 Panels!)', 'Click any card to launch its exact real in-game 1:1 ADV.storyPopup modal', `
    <div class="rv-grid">
      <div class="rv-card ok"><div class="rv-hd"><b>Lab City Square · Prof. Cake</b><span class="rv-tag" style="background:#16a34a">APPROVED</span></div>${renderGamePopupPreview({ kicker: 'Chapter 3 · Lab City Square (28,17)', title: 'Confronting Professor Cake', theme: 'clue', imgSrc: '/img/breadventure/px-labcity-square.webp?v=20261215b', imgAlt: 'Lab City Square & Professor Cake', badge: '🥽 MISSING LEFT GOGGLE · YELLOW SULPHUR', body: '<i>“…Equal partners from now on!”</i>', btnTxt: 'Partner up (+40c) →' })}</div>
      <div class="rv-card ok"><div class="rv-hd"><b>East Gate · 3 cm Clipboard Jam</b><span class="rv-tag" style="background:#16a34a">APPROVED</span></div>${renderGamePopupPreview({ kicker: 'Lab City East Gate (34,17)', title: 'The 3 cm Clipboard Jam', theme: 'clue', imgSrc: '/img/breadventure/px-labcity-gate-east.webp?v=20261215b', imgAlt: 'Lab City East Gate 3 cm Clipboard Jam', badge: '📏 97 CM HINGE + 3 CM ASSAY WAIVER', body: '<i>“Doorway is 3 cm narrower than my regulation clipboard!”</i>', btnTxt: '📐 Fit 97 cm Clipboard Rig →' })}</div>
      <div class="rv-card ok"><div class="rv-hd"><b>South Gate · pH 6 vs pH 7</b><span class="rv-tag" style="background:#16a34a">APPROVED</span></div>${renderGamePopupPreview({ kicker: 'Lab City South Gate (33,20)', title: 'pH 6 vs. pH 7 Quarantine', theme: 'clue', imgSrc: '/img/breadventure/px-labcity-gate-south.webp?v=20261215b', imgAlt: 'Lab City South Gate pH 6 vs pH 7', badge: '🧪 DISTILLA ESPRESSO + INDICATOR VIAL', body: '<i>“Do NOT step on that damp cobble!”</i>', btnTxt: '🧪 Present pH 7 Kit →' })}</div>
      <div class="rv-card ok"><div class="rv-hd"><b>Till &amp; Bell's Mall</b><span class="rv-tag" style="background:#16a34a">APPROVED</span></div>${renderGamePopupPreview({ kicker: 'Lab City Hub (29,17)', title: 'Captains Till &amp; Bell\'s Mall', theme: 'day', imgSrc: '/img/breadventure/px-labcity-mall.webp?v=20261215b', imgAlt: 'Captains Till & Bell\'s Mall', badge: '🛍️ STEEDS · CHARMS · FORM 42-B STAMP', body: 'Two bustling timber tiers of steeds, charms &amp; notary counter!', btnTxt: '🛍️ Browse Mall →' })}</div>
      <div class="rv-card ok"><div class="rv-hd"><b>Admin Whisk-Away Popup</b><span class="rv-tag" style="background:#16a34a">APPROVED</span></div>${renderGamePopupPreview({ kicker: 'Hitchhiker\'s Guide · Entry 42', title: 'Whisked Away by an Unscheduled Tornado!', theme: 'clue', imgSrc: '/img/breadventure/px-whisk-away.webp?v=20261215b', imgAlt: 'Admin Whisk Away Tornado Popup', badge: '🌪️ 6 HITCHHIKER RELOCATION STYLES', body: 'Admin wizard whisks a student to any hex with a Hitchhiker\'s popup!', btnTxt: 'Don\'t Panic — look around →' })}</div>
      <div class="rv-card ok"><div class="rv-hd"><b>West Gate · Bramble &amp; Vine</b><span class="rv-tag" style="background:#16a34a">APPROVED</span></div>${renderGamePopupPreview({ kicker: 'Lab City West Gate (22,18)', title: 'Invasive-Weed Quarantine', theme: 'empathy', imgSrc: '/img/breadventure/px-labcity-gate-west.webp?v=20261215b', imgAlt: 'Lab City West Gate Bramble', badge: '🌿 GRANNY MYCELIA\'S SPECIMEN PERMIT', body: 'Bramble grills a basil seedling while a giant vine sneaks over the wall!', btnTxt: '🌿 Present Specimen Permit →' })}</div>
      <div class="rv-card ok"><div class="rv-hd"><b>North Gate · Form 42-B</b><span class="rv-tag" style="background:#16a34a">APPROVED</span></div>${renderGamePopupPreview({ kicker: 'Lab City North Gate (27,12)', title: 'The Over-Polite Turnstile', theme: 'clue', imgSrc: '/img/breadventure/px-labcity-gate-north.webp?v=20261215b', imgAlt: 'Lab City North Gate Turnstile', badge: '📋 VANCE\'S PASS OR NOTARISED FORM 42-B', body: 'Over-Polite Clerk bowing beside three towering triplicate stacks!', btnTxt: '📋 Present Paperwork →' })}</div>
      <div class="rv-card ok"><div class="rv-hd"><b>Clockfields · Vance Ambush</b><span class="rv-tag" style="background:#16a34a">APPROVED</span></div>${renderGamePopupPreview({ kicker: 'Clockfields Crossroads (35,15)', title: 'Prefect Vance Is Ambushed!', theme: 'dusk', imgSrc: '/img/breadventure/px-clockfields-vance.webp?v=20261215b', imgAlt: 'Clockfields Vance Ambush', badge: '⚠️ RED-INK STYLUS JAMMED!', body: 'Vance\'s Stylus sparks solid against the Thermal-Osmotic Chimera!', btnTxt: '🔬 Save Vance →' })}</div>
      <div class="rv-card ok"><div class="rv-hd"><b>Barnaby's Perch · Pigeon Post</b><span class="rv-tag" style="background:#16a34a">APPROVED</span></div>${renderGamePopupPreview({ kicker: 'Lab City Rooftops (32,18)', title: 'Barnaby\'s Perch &amp; Pigeon Post', theme: 'day', imgSrc: '/img/breadventure/px-barnaby-perch.webp?v=20261215b', imgAlt: 'Barnaby\'s Perch Pigeon Post', badge: '🕊️ POKÉMON-FLY FAST TRAVEL PERCHES', body: 'Five aviator-goggled carrier pigeons ready on Lab City\'s rooftop dovecote!', btnTxt: '🕊️ Open Pigeon Post →' })}</div>
      <div class="rv-card ok"><div class="rv-hd"><b>Compost Guildhall (17,17)</b><span class="rv-tag" style="background:#16a34a">APPROVED</span></div>${renderGamePopupPreview({ kicker: 'Deep Fungal Woods (17,17)', title: 'The Compost Guildhall', theme: 'empathy', imgSrc: '/img/breadventure/px-guildhall-compost.webp?v=20261215b', imgAlt: 'Compost Guildhall Granny Mycelia', badge: '🍄 GRANNY MYCELIA · SPECIMEN PERMIT', body: 'Cosy hollow-oak mushroom conservatory glowing in Deep Fungal Woods!', btnTxt: '🏛 Open Compost Hub →' })}</div>
      <div class="rv-card ok"><div class="rv-hd"><b>Periodic League Hall (41,24)</b><span class="rv-tag" style="background:#16a34a">APPROVED</span></div>${renderGamePopupPreview({ kicker: 'Copper Sulphate Shallows (41,24)', title: 'The Periodic League Hall', theme: 'clue', imgSrc: '/img/breadventure/px-guildhall-periodic.webp?v=20261215b', imgAlt: 'Periodic League Hall Baron Von Beaker', badge: '⚗️ DYNAMIC-COLOUR BARON + INDICATOR VIAL', body: 'Baron Von Beaker beside turquoise crystal pools &amp; Distilla\'s tower!', btnTxt: '🏛 Open Periodic Hub →' })}</div>
      <div class="rv-card ok"><div class="rv-hd"><b>Equilibrium Waterfall (21,12)</b><span class="rv-tag" style="background:#16a34a">APPROVED</span></div>${renderGamePopupPreview({ kicker: 'The Equilibrium Valley (21,12)', title: 'Equilibrium Waterfall Spring', theme: 'empathy', imgSrc: '/img/breadventure/px-equilibrium-waterfall.webp?v=20261215b', imgAlt: 'Equilibrium Valley Waterfall', badge: '✨ DAILY OASIS REST OR HOMEOSTASIS FLASK', body: 'Glacial waterfall, mossy wooden waterwheel &amp; lantern footbridge!', btnTxt: 'Back to Valley →' })}</div>
      <div class="rv-card ok"><div class="rv-hd"><b>Buried First Lab · M.A.R.V.-42</b><span class="rv-tag" style="background:#16a34a">APPROVED</span></div>${renderGamePopupPreview({ kicker: 'Chapter 11 · Buried First Lab', title: 'M.A.R.V.-42 Reception Console', theme: 'under', imgSrc: '/img/breadventure/px-firstlab-marv42.webp?v=20261215b', imgAlt: 'M.A.R.V.-42 Terminal', badge: '🖥️ 1,000 YEARS WITH A DRIPPING PIPE', body: 'Depressed antique brass CRT beside the humming sourdough starter jar!', btnTxt: '✍️ Sign Visitor\'s Book →' })}</div>
      <div class="rv-card ok"><div class="rv-hd"><b>Newtonians' Rainbow Hall (53,24)</b><span class="rv-tag" style="background:#16a34a">APPROVED</span></div>${renderGamePopupPreview({ kicker: 'Prism Peaks · Newtonians HQ (53,24)', title: 'The Newtonians\' Rainbow Hall', theme: 'clue', imgSrc: '/img/breadventure/px-guildhall-newtonians.webp?v=20261215', imgAlt: 'Newtonians Rainbow Hall', badge: '🌈 SIR ISAAC PIP &amp; PRISM-MAKER MIRA', body: 'Brass-and-crystal prism spire splitting a sunbeam into a rainbow arch!', btnTxt: '🏛 Open Newtonians Hub →' })}</div>
      <div class="rv-card ok"><div class="rv-hd"><b>The Beige Exam Hall (29,4)</b><span class="rv-tag" style="background:#16a34a">APPROVED</span></div>${renderGamePopupPreview({ kicker: 'The Syllabus · Crammer\'s HQ (29,4)', title: 'The Beige Exam Hall', theme: 'dusk', imgSrc: '/img/breadventure/px-guildhall-crammers.webp?v=20261215', imgAlt: 'The Beige Exam Hall', badge: '🏫 LORD ROTE &amp; PROCTOR MARGIN', body: 'Symmetrical oak exam desks beneath a giant numberless brass clock!', btnTxt: '🏛 Open Crammer\'s Hub →' })}</div>
      <div class="rv-card ok"><div class="rv-hd"><b>Misplaced Mitochondrion (15,15)</b><span class="rv-tag" style="background:#16a34a">APPROVED</span></div>${renderGamePopupPreview({ kicker: 'Deep Fungal Woods (15,15)', title: 'The Misplaced Mitochondrion Calms Down', theme: 'empathy', imgSrc: '/img/breadventure/px-boss-mito-empathy.webp?v=20261215', imgAlt: 'Misplaced Mitochondrion Calms Down', badge: '✓ CELLULAR RESPIRATION RESOLVED', body: 'Peaceful glowing emerald-and-gold mitochondrion surrounded by ATP orbs!', btnTxt: 'Continue exploring →' })}</div>
      <div class="rv-card ok"><div class="rv-hd"><b>Ch. 11 Finale · Pre-Spec Trio</b><span class="rv-tag" style="background:#16a34a">APPROVED</span></div>${renderGamePopupPreview({ kicker: 'Chapter 11 Grand Finale', title: 'Crumbmaw Awakened — The Second Lab', theme: 'empathy', imgSrc: '/img/breadventure/px-crumbmaw-awakened.webp?v=20261215', imgAlt: 'Pre-Spec Trio Convergence', badge: '🌟 MAGMAW + CRUMBMAW + SPOROMAW', body: 'The Pre-Spec Trio re-linked in harmony above The Second Lab!', btnTxt: 'Celebrate in The Second Lab →' })}</div>
      <div class="rv-card ok"><div class="rv-hd"><b>Proctor Margin · 2 cm Checkpoint (30,6)</b><span class="rv-tag" style="background:#16a34a">APPROVED</span></div>${renderGamePopupPreview({ kicker: 'The Syllabus Road · Square (30,6)', title: 'Proctor Margin\'s 2 cm Checkpoint', theme: 'clue', imgSrc: '/img/breadventure/px-npc-proctor-margin.webp?v=20261215', imgAlt: 'Proctor Margin measuring pigeon feet by pink chalk margin line', badge: '📋 PLAYABLE NPC · DAILY +30c &amp; +15 CRAMMER REP', body: '<i>“This avian candidate\'s left talon is 0.4 cm into the margin!”</i>', btnTxt: '📋 Begin Margin Inspection →' })}<div class="rv-actions"><button type="button" class="btn gold sm" data-pop-demo="proctor_margin">▶ Try Live Proctor Margin Encounter</button></div></div>
      <div class="rv-card ok"><div class="rv-hd"><b>The Pentahydrate Calms Down</b><span class="rv-tag" style="background:#16a34a">APPROVED</span></div>${renderGamePopupPreview({ kicker: 'Mainland Boss Calmed · Shallows', title: 'The Pentahydrate Calms Down', theme: 'empathy', imgSrc: '/img/breadventure/px-boss-pentahydrate.webp?v=20261215', imgAlt: 'Pentahydrate crystal golem calming down in turquoise tidal pool', badge: '✓ WHITE CuSO₄ + WATER ⇌ BLUE CuSO₄·5H₂O', body: 'Powdery white patches bloom into calm turquoise crystal in the tidal shallows.', btnTxt: 'Continue exploring →' })}</div>
      <div class="rv-card ok"><div class="rv-hd"><b>The Late Mayor Calms Down</b><span class="rv-tag" style="background:#16a34a">APPROVED</span></div>${renderGamePopupPreview({ kicker: 'Mainland Boss Calmed · Clockfields', title: 'The Late Mayor Calms Down', theme: 'empathy', imgSrc: '/img/breadventure/px-boss-late-mayor.webp?v=20261215', imgAlt: 'Late Mayor relaxing with steaming tea before brass windmill', badge: '✓ WAVE EQUATION RESOLVED: v = f × λ', body: 'Tipping his top hat, the Mayor sits down for tea once the 3 cm pendulum mystery is solved!', btnTxt: 'Continue exploring →' })}</div>
    </div>
  `);

  sec('settled-ch12-art', 'Approved Chapters 1–2 & Underworld Art Deck (All Live!)', 'Every Ch. 1–2 story panel, 9 Boss Empathy scenes, 4 Cakeland Roamers & Morning Dispatch banner', `
    <div class="grid" style="--w:260px">
      ${CH12_PANELS.filter(p => p.grp === 'settled').map(p => `<div class="card">
        <div class="rv-meta"><span class="tag" style="color:${p.col}">${esc(p.tag)}</span></div>
        <img loading="lazy" src="${p.imgSrc}" data-zoom="${esc(p.imgAlt)}" alt="${esc(p.imgAlt)}" style="width:100%;aspect-ratio:16/9;object-fit:${p.id === 'POP-PANEL-VEND0' || p.id === 'PX-DAVE' ? 'contain;background:#18181b' : 'cover'};border:2px solid #111;image-rendering:pixelated;cursor:zoom-in;margin:4px 0 6px">
        <b>${esc(p.cardTitle)}</b>
        <p class="small">${p.cardDesc}</p>
        <button type="button" class="btn gold sm" data-pop-demo="${esc(p.demo)}" style="margin-top:6px">▶ Launch Live Popup</button>
      </div>`).join('')}
    </div>
  `);

  window.SC.mountPage(B, null, { showDock: false });
};
