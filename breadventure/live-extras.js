/* Breadventure Land — Live Cakeland & Underworld Extras (15 Dec 2026)
   1) 4-Roamer Cakeland Daily Rotation: Flex Lactic, Dodgy Dave, V.E.N.D.-0, Sergeant Safety
   2) 3 Interactive Underworld & Mine Dungeons:
      - Abandoned Mine (12,4): Concept D — Vertical Push-Your-Luck Dig Shaft
      - Bone Library (9,23):   Concept B — Walkable 5x5 Pixel Dungeon Room
      - Crystal Vault (11,17): Concept B+D Hybrid — "The Delve-Floor"
   Zero RTDB rule changes: reuses S.wrestleDay, S.delve, S.depth, S.under, S.coins, S.brews, QE.recordAnswer & persist(). */
window.BL_LIVE = (() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nuc = h => String(h || '').replace(/<span class="nuc"><sup>(.*?)<\/sup><sub>(.*?)<\/sub>/g, '<span class="nuc"><span class="ns"><i>$1</i><i>$2</i></span>');
  const sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ==================== 1. 4-ROAMER DAILY ROTATION ==================== */
  const ROAMERS = [
    {
      id: 'flex',
      name: 'Flex Lactic',
      role: 'Anaerobic Champion · Roaming Challenger',
      icon: 'flexer',
      tiredIcon: 'flexer_tired',
      mapBadge: '💪 Challenge!',
      panel: '/img/breadventure/px-roam-flex.webp?v=20261215',
      panelAlt: 'Flex Lactic flexing beside an arm-wrestling barrel in the Cakeland meadow',
      badge: '💪 ARM WRESTLE · SCALES WITH YOUR LEVEL · COINS, BREWS & RARE LOOT',
      btn: '💪 Arm Wrestle Now!',
      text: 'A walking bicep who wanders Cakeland Island looking for a quick arm-wrestle. Right answers push his arm down; wrong ones let him push yours. Scales with your level.',
      blurb: 'A tug-of-war of IGCSE questions across all three sciences. Win for coins, a brew (sometimes two) and a chance of rare gear. Once a day.'
    },
    {
      id: 'dave',
      name: 'Dodgy Dave',
      role: 'Questionable Myth-Pedlar · Travelling Merchant',
      icon: 'dave',
      tiredIcon: 'dave',
      mapBadge: '🧪 Tonics?!',
      panel: '/img/breadventure/px-dodgy-dave.webp?v=20261215',
      panelAlt: 'Dodgy Dave opening his trench coat lined with bubbling suspect tonics',
      badge: '🧪 MYTH-BUSTING QUIZ · SPOT DODGY SCIENCE · COINS, BREWS & RARE LOOT',
      btn: '🧪 Inspect Dave\'s Tonics!',
      text: 'Psst! Dave flicks open his trench coat lined with suspiciously fizzing bottles — each making a wild scientific claim. Spot which claims are genuinely solid IGCSE science and which are utter bunk!',
      blurb: 'Inspect 3 of Dave\'s "miracle" bottles and decide whether each claim is Solid Science or Dodgy Bunk. Get at least 2 right to make him cough up a proper prize!'
    },
    {
      id: 'vend0',
      name: 'V.E.N.D.-0',
      role: 'Antique First-Lab Automaton · Wandering Curio',
      icon: 'vend0',
      tiredIcon: 'vend0',
      mapBadge: '🤖 CAPTCHA!',
      panel: '/img/breadventure/px-vend0.webp?v=20261215',
      panelAlt: 'V.E.N.D.-0 antique brass First-Lab vending machine on spindly legs in the meadow',
      badge: '🤖 SCIENCE CAPTCHA · VERIFY YOU ARE NOT A ROBOT · COINS, BREWS & LOOT',
      btn: '🤖 Take Science CAPTCHA!',
      text: 'A walking 1,000-year-old First-Lab vending machine rattling through the meadow on spindly iron legs. It refuses to dispense anything until you prove you understand real science!',
      blurb: 'Pass V.E.N.D.-0\'s 3×3 IGCSE Science CAPTCHA grid by selecting all 4 matching tiles. Pass to make it clunk out coins, brews, and occasional vintage gear!'
    },
    {
      id: 'safety',
      name: 'Sergeant Safety',
      role: 'Meadow Lab Inspector · Surprise Patrol',
      icon: 'safety',
      tiredIcon: 'safety',
      mapBadge: '🦺 Inspect!',
      panel: '/img/breadventure/px-roam-safety.webp?v=20261215b',
      panelAlt: 'Sergeant Safety in yellow hard-hat, goggles and hi-vis vest inspecting a Bunsen burner in the meadow',
      badge: '🦺 SURPRISE LAB INSPECTION · PRACTICAL SAFETY · COINS, BREWS & LOOT',
      btn: '🦺 Begin Lab Inspection!',
      text: 'FWEET! Sergeant Safety blows a brass whistle and whips out a giant clipboard. Pass 3 practical lab-safety & method checks on the spot to earn an Official Meadow Safety Commendation!',
      blurb: 'Spot the hazard or pick the safest IGCSE lab procedure across 3 quick inspections. Pass at least 2 of 3 for coins, brews and a shot at rare gear!'
    }
  ];

  function todayRoamer(dayStr) {
    try {
      const ov = (typeof ADV !== 'undefined' && ADV.adminOpts && ADV.adminOpts().roamer) || '';
      if (ov) {
        const hit = ROAMERS.find(r => r.id === ov);
        if (hit) return hit;
      }
    } catch (e) {}
    const n = (typeof BL !== 'undefined' && BL.dayNum) ? BL.dayNum(dayStr || (typeof QE !== 'undefined' ? QE.TODAY : '')) : 0;
    return ROAMERS[((n % ROAMERS.length) + ROAMERS.length) % ROAMERS.length];
  }

  /* Dodgy Dave's 6 IGCSE myth-busting tonics */
  const DAVE_TONICS = [
    { bottle: '⚡ Heavy-Drop Elixir', claim: '"Drink this so heavy cannonballs fall twice as fast as light ones in a vacuum!"', valid: false, why: 'Dodgy bunk! Without air resistance, ALL objects accelerate at the same gravitational field strength g (~10 m/s²) regardless of mass.' },
    { bottle: '🧬 Enzyme Tonic', claim: '"Boil my digestive enzyme bottle to 100 °C to make the enzymes work twice as fast!"', valid: false, why: 'Dodgy bunk! High temperatures denature enzymes — changing the shape of their active site so the substrate no longer fits.' },
    { bottle: '🫧 Acid-Neutraliser Fizz', claim: '"Reacting a metal carbonate with dilute acid produces a salt, water and carbon dioxide gas."', valid: true, why: 'Solid IGCSE Chemistry! Acid + metal carbonate → salt + water + CO₂ (which turns limewater cloudy).' },
    { bottle: '🌿 Midnight Photosynthesis Juice', claim: '"Plants only respire at night — they completely stop respiring during the day!"', valid: false, why: 'Dodgy bunk! Living plant cells respire continuously 24 hours a day to release energy; they only photosynthesise in the light.' },
    { bottle: '🔋 Current-Saver Drops', claim: '"In a series circuit, the current is the exact same value at every point around the loop."', valid: true, why: 'Solid IGCSE Physics! Series circuits have only one path, so current I is identical everywhere in the loop.' },
    { bottle: '🧪 Pure Crude Oil Draft', claim: '"Crude oil is a single pure compound with one sharp boiling point!"', valid: false, why: 'Dodgy bunk! Crude oil is a mixture of many hydrocarbons of different chain lengths, separated by fractional distillation.' }
  ];

  /* V.E.N.D.-0's 4 rotating 3x3 IGCSE Science CAPTCHA puzzles (4 correct tiles per puzzle) */
  const VEND_PUZZLES = [
    {
      prompt: 'Select ALL 4 tiles that are NOBLE GASES (Group 0) or INERT monatomic elements:',
      tiles: [
        { t: 'Helium (He)', ok: true }, { t: 'Chlorine (Cl₂)', ok: false }, { t: 'Neon (Ne)', ok: true },
        { t: 'Oxygen (O₂)', ok: false }, { t: 'Argon (Ar)', ok: true }, { t: 'Sodium (Na)', ok: false },
        { t: 'Nitrogen (N₂)', ok: false }, { t: 'Krypton (Kr)', ok: true }, { t: 'Hydrogen (H₂)', ok: false }
      ],
      why: 'Group 0 Noble Gases (He, Ne, Ar, Kr) have full outer electron shells, so they are unreactive monatomic gases!'
    },
    {
      prompt: 'Select ALL 4 tiles that are EXOTHERMIC processes (transfer energy OUT to surroundings):',
      tiles: [
        { t: 'Combustion', ok: true }, { t: 'Photosynthesis', ok: false }, { t: 'Neutralisation', ok: true },
        { t: 'Thermal decomposition', ok: false }, { t: 'Aerobic respiration', ok: true }, { t: 'Melting ice', ok: false },
        { t: 'Hand-warmer oxidation', ok: true }, { t: 'Evaporating water', ok: false }, { t: 'Citric acid + NaHCO₃', ok: false }
      ],
      why: 'Combustion, neutralisation, respiration and oxidation all release heat to the surroundings (ΔH negative)!'
    },
    {
      prompt: 'Select ALL 4 tiles that are TRANSVERSE WAVES (oscillations ⟂ direction of energy transfer):',
      tiles: [
        { t: 'Visible light', ok: true }, { t: 'Sound in air', ok: false }, { t: 'Radio waves', ok: true },
        { t: 'Ultrasound', ok: false }, { t: 'X-rays', ok: true }, { t: 'Seismic P-waves', ok: false },
        { t: 'Water ripples', ok: true }, { t: 'Compression spring', ok: false }, { t: 'Echo in a canyon', ok: false }
      ],
      why: 'All electromagnetic waves (light, radio, X-rays) and surface water ripples are transverse; sound & P-waves are longitudinal!'
    },
    {
      prompt: 'Select ALL 4 organelles found in BOTH typical animal cells AND plant cells:',
      tiles: [
        { t: 'Nucleus', ok: true }, { t: 'Chloroplast', ok: false }, { t: 'Mitochondria', ok: true },
        { t: 'Cellulose cell wall', ok: false }, { t: 'Cell membrane', ok: true }, { t: 'Permanent vacuole', ok: false },
        { t: 'Ribosomes', ok: true }, { t: 'Starch grain', ok: false }, { t: 'Plasmid ring', ok: false }
      ],
      why: 'Both animal and plant cells have a nucleus, mitochondria, cell membrane and ribosomes — chloroplasts, cellulose cell walls and large permanent vacuoles are plant features!'
    }
  ];

  /* Sergeant Safety's 5 IGCSE Lab Inspection scenarios */
  const SAFETY_CASES = [
    {
      scene: '🔥 Bunsen Burner Left Unattended',
      q: 'A student steps away from a roaring blue Bunsen flame to fetch tongs. What should they have done first?',
      opts: [
        { t: 'Close the air hole to switch to the visible yellow safety flame (or turn it off)', ok: true },
        { t: 'Open the air hole even wider so the flame stays hot and ready', ok: false },
        { t: 'Balance a plastic beaker over the chimney to mark it', ok: false }
      ],
      why: 'A roaring blue flame is almost invisible — closing the air hole switches to a bright yellow safety flame so nobody burns a sleeve!'
    },
    {
      scene: '🧪 Heating Ethanol in a Chlorophyll Test',
      q: 'You need to boil a leaf in flammable ethanol to remove chlorophyll before testing with iodine. How MUST you heat the ethanol?',
      opts: [
        { t: 'Turn OFF the Bunsen burner and heat the ethanol tube in a hot water bath', ok: true },
        { t: 'Hold the open boiling tube directly over a roaring blue Bunsen flame', ok: false },
        { t: 'Tilt the tube towards your lab partner so you can see it boil', ok: false }
      ],
      why: 'Ethanol is highly flammable! Always extinguish naked flames first and warm it safely in a beaker of hot water.'
    },
    {
      scene: '🥽 Acid-Alkali Titration Check',
      q: 'During a titration with dilute hydrochloric acid, when is it safe to push your safety goggles up onto your forehead?',
      opts: [
        { t: 'Never during the practical — keep goggles over your eyes until all chemicals are cleared away', ok: true },
        { t: 'As soon as you finish pouring and are just reading the burette', ok: false },
        { t: 'Whenever the acid is dilute rather than concentrated', ok: false }
      ],
      why: 'Even dilute acids can splash during swirling or eye-level burette readings — goggles stay on your eyes until the bench is tidy!'
    },
    {
      scene: '📏 Measuring Liquid Volume Accurately',
      q: 'To avoid parallax error when reading 25.0 cm³ of solution in a measuring cylinder, where should your eyes be?',
      opts: [
        { t: 'Level with the bottom of the curved meniscus on a flat bench', ok: true },
        { t: 'Looking down from directly above the rim while holding the cylinder up', ok: false },
        { t: 'Level with the very top edge where water clings to the glass', ok: false }
      ],
      why: 'Reading at eye level with the bottom of the meniscus on a flat surface prevents systematic parallax error.'
    },
    {
      scene: '⚡ Electrical Circuit Overheating',
      q: 'A fixed-resistor circuit starts getting unusually warm while you pause to write down a result. What is the best practical habit?',
      opts: [
        { t: 'Switch off the power supply between readings so temperature stays constant', ok: true },
        { t: 'Turn the voltage up to maximum so it reaches steady temperature faster', ok: false },
        { t: 'Pour cold water over the variable resistor to cool it down', ok: false }
      ],
      why: 'Switching off between readings prevents wires/resistors from overheating (keeping temperature constant for Ohm\'s Law and preventing burns)!'
    }
  ];

  async function grantRoamerPrize(win, rm, ctx, summaryHtml) {
    if (ctx._roamerPrized) return;
    ctx._roamerPrized = true;
    const { S, ADV, BL, QE, ADV_ITEMS, coinsX, ui, persist, LOG, renderAll } = ctx;
    const isSh = () => (ctx.isShared ? ctx.isShared() : ctx.shared);
    if (!isSh() || !ctx.isActiveTab()) { ctx._roamerPrized = false; return; }
    const lvl = ADV.stats().l;
    let got = [];
    if (win) {
      const coins = coinsX(Math.min(60, 15 + lvl * 2));
      S.coins = S.coins + coins;
      got.push(`${ui('coin', 15)} ${coins} coins`);
      const nb = Math.random() < .35 ? 2 : 1;
      for (let n = 0; n < nb; n++) {
        const b = BL.pickBrew ? BL.pickBrew(0.08) : 'slushie';
        S.brews[b] = Math.min(99, (S.brews[b] || 0) + 1);
        got.push(`${ui(BL.BREWS[b].px, 15)} ${BL.BREWS[b].name}`);
      }
      if (Math.random() < .12) {
        const items = ADV_ITEMS.filter(i => ['common', 'uncommon'].includes(i.r) && i.from !== 'Starter outfit' && !i.dark && !i.exp && !(QE.game.bag || []).includes(i.id));
        if (items.length) {
          const it = items[Math.floor(Math.random() * items.length)];
          QE.game.bag = (QE.game.bag || []).concat(it.id);
          QE.game.lastLoot = it.id;
          got.push(`${ui('chest', 15)} ${esc(it.name)}`);
        }
      }
      QE.tally(rm && rm.id === 'flex' ? 'wrestle_win' : 'roam_win');
      if (QE.mark && rm && rm.id) QE.mark('roam:' + rm.id);
      LOG('•', `Passed ${rm.name}'s challenge: ${got.map(g => g.replace(/<[^>]+>/g, '').trim()).join(', ')}`);
    } else {
      S.coins = S.coins + 3;
      QE.tally(rm && rm.id === 'flex' ? 'wrestle_loss' : 'roam_loss');
      LOG('•', `Tried ${rm.name}'s challenge (+3 coins)`);
    }
    QE.gameChanged();
    if (QE.online && QE.user && QE.save) Promise.resolve(QE.save(true)).catch(() => {});
    const pool = QE.takePool(), stNow = ADV.stats();
    if (pool.hp) S.health = Math.min(stNow.hp, S.health + pool.hp);
    if (pool.mana) S.mana = Math.min(stNow.mana, (S.mana || 0) + pool.mana);
    try { await persist(); } catch (e) {}
    const body = document.getElementById('dunBody'), m = document.getElementById('dunModal');
    const isSq = rm.id === 'dave' || rm.id === 'vend0';
    body.innerHTML = `<h2 style="margin:0">${win ? `You beat ${esc(rm.name)}!` : `${esc(rm.name)} gets the better of you!`}</h2>
      <div style="margin:8px 0;border:2px solid #facc15;overflow:hidden;border-radius:4px;background:#18181b"><img src="${rm.panel}" alt="${esc(rm.panelAlt)}" style="display:block;width:100%;${isSq ? 'max-height:220px;object-fit:contain' : 'aspect-ratio:16/9;object-fit:cover'};image-rendering:pixelated"></div>
      ${summaryHtml}
      ${win ? `<p class="lt"><b>Prize:</b> ${got.join(' · ')}</p>` : `<p class="lt">+3 coins for having a go. A fresh roaming visitor arrives on Cakeland tomorrow!</p>`}
      <button class="btn gold" id="wrDone">Back to the map →</button>`;
    document.getElementById('wrDone').onclick = () => { m.classList.remove('on'); QE.busy = false; renderAll(); };
  }

  let roamerBusy = false;
  async function runRoamer(ctx) {
    const rm = (ctx.roamerOverride && ROAMERS.find(r => r.id === ctx.roamerOverride)) || todayRoamer(ctx.QE.TODAY);
    if (rm.id === 'flex') return ctx.wrestle();
    const { S, QE, isActiveTab, roamK, toast, persist, renderAll } = ctx;
    const isSh = () => (ctx.isShared ? ctx.isShared() : ctx.shared);
    if (!isSh() || !isActiveTab() || roamerBusy || S.wrestleDay === QE.TODAY) return;
    if (S.at !== roamK()) { toast(`<b>${esc(rm.name)}</b> just wandered onto a nearby square — catch up!`); renderAll(); return; }
    roamerBusy = true;
    const prevWrestleDay = S.wrestleDay;
    ctx._roamerPrized = false;
    let lockedOk = false;
    try {
      S.wrestleDay = QE.TODAY;
      lockedOk = await persist();
    } finally {
      roamerBusy = false;
    }
    if (!lockedOk) { S.wrestleDay = prevWrestleDay; renderAll(); return; }

    QE.busy = true;
    const body = document.getElementById('dunBody'), m = document.getElementById('dunModal');
    m.classList.add('on');

    if (rm.id === 'dave') {
      const picks = sh(DAVE_TONICS).slice(0, 3);
      let idx = 0, score = 0;
      const draw = () => {
        const cur = picks[idx];
        body.innerHTML = `<h2 style="margin:0">🧪 Dodgy Dave's Tonic Check (${idx + 1}/3)</h2>
          <div class="small" style="color:#d4d4d8">Score: <b>${score}/${idx}</b> · Need at least 2/3 to win Dave's real stash!</div>
          <div style="margin:8px 0;border:2px solid #a855f7;overflow:hidden;border-radius:4px;background:#18181b"><img src="${rm.panel}" alt="${esc(rm.panelAlt)}" style="display:block;width:100%;max-height:210px;object-fit:contain;image-rendering:pixelated"></div>
          <div style="background:#27272a;border:2px solid #facc15;padding:10px 12px;margin:8px 0">
            <div style="color:#facc15;font-weight:900;font-size:15px;margin-bottom:4px">${esc(cur.bottle)}</div>
            <div style="font-size:15.5px;font-weight:700">${esc(cur.claim)}</div>
          </div>
          <div class="dopts">
            <button class="dopt" data-dv="1">✓ Solid IGCSE Science — legit!</button>
            <button class="dopt" data-dv="0">✗ Dodgy Bunk — total myth!</button>
          </div>
          <div id="wrFb"></div>`;
        body.querySelectorAll('[data-dv]').forEach(b => b.onclick = () => {
          if (!isSh() || !isActiveTab()) return;
          const pickedValid = b.dataset.dv === '1', ok = pickedValid === cur.valid;
          body.querySelectorAll('[data-dv]').forEach(x => { x.disabled = true; if ((x.dataset.dv === '1') === cur.valid) x.classList.add('right'); });
          if (!ok) b.classList.add('wrong');
          if (ok) score++;
          idx++;
          const done = idx >= picks.length;
          document.getElementById('wrFb').innerHTML = `<div class="dx"><b class="${ok ? 'good' : 'bad'}">${ok ? 'Sharp eye!' : 'Dave nearly had you!'}</b> ${esc(cur.why)}</div>
            <button class="btn gold" id="wrNext">${done ? 'See verdict →' : 'Next bottle →'}</button>`;
          document.getElementById('wrNext').onclick = ev => {
            if (done) { ev.currentTarget.disabled = true; grantRoamerPrize(score >= 2, rm, ctx, `<p>${score >= 2 ? `You spotted <b>${score}/3</b> of Dave's claims! He grumbles, tips his purple hat, and hands over the genuinely good brews from his inside pocket.` : `You only spotted <b>${score}/3</b> — Dave snaps his trench coat shut with a wink and vanishes behind a hedge.`}</p>`); }
            else draw();
          };
          document.getElementById('wrNext').focus();
        });
      };
      draw();
      return;
    }

    if (rm.id === 'vend0') {
      const pz = VEND_PUZZLES[Math.floor(Math.random() * VEND_PUZZLES.length)];
      const tiles = sh(pz.tiles);
      const picked = new Set();
      let submitted = false, capHint = '';
      const draw = () => {
        body.innerHTML = `<h2 style="margin:0">🤖 V.E.N.D.-0 · Science CAPTCHA</h2>
          <div class="small" style="color:#d4d4d8">Select <b>4 matching tiles</b> to prove you aren't a rote-memorising robot!</div>
          <div style="margin:8px 0;border:2px solid #38bdf8;overflow:hidden;border-radius:4px;background:#18181b"><img src="${rm.panel}" alt="${esc(rm.panelAlt)}" style="display:block;width:100%;max-height:190px;object-fit:contain;image-rendering:pixelated"></div>
          <div style="background:#0f172a;border:2px solid #38bdf8;padding:8px 10px;margin:6px 0;font-weight:800;font-size:14.5px;color:#e0f2fe">${esc(pz.prompt)}</div>
          <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:8px 0">
            ${tiles.map((t, i) => {
              const on = picked.has(i);
              let bg = on ? '#0284c7' : '#27272a', bd = on ? '#facc15' : '#52525b';
              if (submitted) {
                if (t.ok && on) { bg = '#15803d'; bd = '#4ade80'; }
                else if (t.ok && !on) { bg = '#854d0e'; bd = '#facc15'; }
                else if (!t.ok && on) { bg = '#991b1b'; bd = '#f87171'; }
              }
              return `<button type="button" data-vt="${i}" ${submitted ? 'disabled' : ''} style="padding:9px 5px;font:800 12.5px Barlow,Arial;border:2.5px solid ${bd};background:${bg};color:#fff;cursor:${submitted ? 'default' : 'pointer'};min-height:52px;line-height:1.2;word-break:break-word">${on ? '✓ ' : ''}${esc(t.t)}</button>`;
            }).join('')}
          </div>
          ${capHint && !submitted ? `<div style="font-size:12.5px;font-weight:700;color:#fde047;margin-bottom:6px">${esc(capHint)}</div>` : ''}
          ${submitted ? `<div id="wrFb"></div>` : `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><span class="small" style="color:${picked.size === 4 ? '#86efac' : '#d4d4d8'}">Selected: <b>${picked.size}/4</b>${picked.size === 4 ? ' · Ready!' : ''}</span><div style="display:flex;gap:6px">${picked.size > 0 ? `<button type="button" class="btn alt" id="vClear" style="padding:5px 9px;font-size:13px">Clear</button>` : ''}<button type="button" class="btn gold" id="vVerify" ${picked.size === 0 ? 'disabled' : ''}>Verify Selection →</button></div></div>`}`;
        body.querySelectorAll('[data-vt]').forEach(b => b.onclick = () => {
          const i = +b.dataset.vt;
          if (picked.has(i)) { picked.delete(i); capHint = ''; }
          else if (picked.size >= 4) { capHint = 'Max 4 tiles selected — tap a blue tile to unselect one, or tap Verify Selection!'; }
          else { picked.add(i); capHint = ''; }
          draw();
        });
        const vc = document.getElementById('vClear');
        if (vc) vc.onclick = () => { picked.clear(); capHint = ''; draw(); };
        const vb = document.getElementById('vVerify');
        if (vb) vb.onclick = () => {
          if (!isSh() || !isActiveTab() || submitted) return;
          submitted = true;
          let exact = true, rightHits = 0;
          tiles.forEach((t, i) => {
            if (t.ok && picked.has(i)) rightHits++;
            if (t.ok !== picked.has(i)) exact = false;
          });
          const win = exact || (rightHits >= 3 && picked.size <= 4);
          draw();
          document.getElementById('wrFb').innerHTML = `<div class="dx"><b class="${win ? 'good' : 'bad'}">${exact ? 'BEEP-BOOP! 100% HUMAN SCIENTIST VERIFIED!' : win ? 'CLOSE ENOUGH — VERIFICATION ACCEPTED (3/4)!' : 'ACCESS DENIED! CAPTCHA FAILED.'}</b> ${esc(pz.why)}</div>
            <button class="btn gold" id="wrNext">Collect machine output →</button>`;
          document.getElementById('wrNext').onclick = ev => { ev.currentTarget.disabled = true; grantRoamerPrize(win, rm, ctx, `<p>${win ? 'V.E.N.D.-0\'s brass flap clunks open with a proud chime, dispensing coins and vintage brews!' : 'V.E.N.D.-0 prints a tiny paper receipt reading "REVISE & RETRY TOMORROW" and clanks away across the grass.'}</p>`); };
          document.getElementById('wrNext').focus();
        };
      };
      draw();
      return;
    }

    if (rm.id === 'safety') {
      const picks = sh(SAFETY_CASES).slice(0, 3);
      let idx = 0, score = 0;
      const draw = () => {
        const cur = picks[idx], opts = sh(cur.opts);
        body.innerHTML = `<h2 style="margin:0">🦺 Sergeant Safety · Inspection ${idx + 1}/3</h2>
          <div class="small" style="color:#d4d4d8">Passed: <b>${score}/${idx}</b> · Pass at least 2/3 for your Safety Commendation!</div>
          <div style="margin:8px 0;border:2px solid #facc15;overflow:hidden;border-radius:4px"><img src="${rm.panel}" alt="${esc(rm.panelAlt)}" style="display:block;width:100%;aspect-ratio:16/9;object-fit:cover;image-rendering:pixelated"></div>
          <div style="background:#27272a;border-left:4px solid #facc15;padding:9px 11px;margin:8px 0">
            <div style="color:#facc15;font-weight:900;font-size:14px">${esc(cur.scene)}</div>
            <div style="font-size:15px;font-weight:700;margin-top:3px">${esc(cur.q)}</div>
          </div>
          <div class="dopts">${opts.map((o, j) => `<button class="dopt" data-sf="${j}">${esc(o.t)}</button>`).join('')}</div>
          <div id="wrFb"></div>`;
        body.querySelectorAll('[data-sf]').forEach(b => b.onclick = () => {
          if (!isSh() || !isActiveTab()) return;
          const j = +b.dataset.sf, ok = !!(opts[j] && opts[j].ok);
          body.querySelectorAll('[data-sf]').forEach((x, xi) => { x.disabled = true; if (opts[xi] && opts[xi].ok) x.classList.add('right'); });
          if (!ok) b.classList.add('wrong');
          if (ok) score++;
          idx++;
          const done = idx >= picks.length;
          document.getElementById('wrFb').innerHTML = `<div class="dx"><b class="${ok ? 'good' : 'bad'}">${ok ? '✓ Regulation Approved!' : '✗ FWEET! Safety Violation!'}</b> ${esc(cur.why)}</div>
            <button class="btn gold" id="wrNext">${done ? 'Inspection report →' : 'Next bench →'}</button>`;
          document.getElementById('wrNext').onclick = ev => {
            if (done) { ev.currentTarget.disabled = true; grantRoamerPrize(score >= 2, rm, ctx, `<p>${score >= 2 ? `<b>${score}/3 PASSED!</b> Sergeant Safety stamps your clipboard in emerald green and salutes crisply.` : `Only <b>${score}/3</b> passed — Sergeant Safety hands you a bright yellow safety leaflet and marches off.`}</p>`); }
            else draw();
          };
          document.getElementById('wrNext').focus();
        });
      };
      draw();
    }
  }

  /* ==================== 2. THREE INTERACTIVE UNDERWORLD / MINE DUNGEONS ==================== */
  function awardBottomLoot(D, ctx) {
    const { S, BL, QE, ADV_ITEMS, ui, k, MINE } = ctx;
    if (k === MINE && S.under) return; // Mine bottom treasure only pays out once
    if (k === MINE) { S.under = true; D.broke = true; }
    const b = Math.random() < .5 ? 'fizz' : 'aura';
    S.brews[b] = Math.min(99, (S.brews[b] || 0) + 1);
    D.got.push(`${ui(BL.BREWS[b].px, 15)} ${BL.BREWS[b].name}`);
    const pool = ADV_ITEMS.filter(i => ['common', 'uncommon'].includes(i.r) && i.from !== 'Starter outfit' && !i.dark && !i.exp && !(QE.game.bag || []).includes(i.id));
    if (pool.length) {
      const it = pool[Math.floor(Math.random() * pool.length)];
      QE.game.bag = (QE.game.bag || []).concat(it.id);
      QE.game.lastLoot = it.id;
      D.got.push(`${ui('chest', 15)} ${esc(it.name)}`);
    } else {
      D.coins += 10; // finishInteractive adds D.coins to S.coins once
    }
  }

  async function finishInteractive(D, won, reasonHtml, ctx) {
    if (D.finished) return;
    D.finished = true;
    const { S, QE, ADV, P, k, MINE, persist, renderAll, LOG, BL } = ctx;
    if (D.coins > 0) S.coins += D.coins;
    QE.gameChanged();
    if (QE.online && QE.user && QE.save) Promise.resolve(QE.save(true)).catch(() => {});
    const p = QE.takePool(), stNow = ADV.stats();
    if (p.hp) S.health = Math.min(stNow.hp, S.health + p.hp);
    if (p.mana) S.mana = Math.min(stNow.mana, (S.mana || 0) + p.mana);
    LOG('•', `${P.name}: ${won ? 'cleared' : won === false ? 'rope/floor snapped' : 'banked early'} · ${D.right} right, +${D.coins} coins`);
    const body = document.getElementById('dunBody'), m = document.getElementById('dunModal');
    body.innerHTML = `${BL.dungeonSVG ? BL.dungeonSVG(k, won ? P.rooms.length : D.floor, { unlockedEnd: k === MINE && S.under }) : ''}
      <h2 style="margin:0">${D.broke ? '⛏️ You break through to the Underworld!' : won ? `🏆 ${esc(P.name)} Cleared!` : won === false ? `💥 Run Ended in ${esc(P.name)}` : `🏃 Banked Your Haul!`}</h2>
      ${D.broke ? `<p class="new">The last rock seam collapses into a glowing chamber! Behind it: a rusty lift cage, a long steel cable, and warm sulphur air rising from below. <b>The Underworld is open!</b> Stand at the Mine to ride the lift down any time.</p>` : ''}
      ${reasonHtml}
      <p>You answered <b>${D.right}</b> right${D.coins ? ` and banked <span class="lt">${D.coins} coins</span>` : ''}${D.got.length ? ', plus ' + D.got.map(g => `<span class="lt">${g}</span>`).join(', ') : ''}. Right answers here count towards securing spec points, just like a mission.</p>
      <p class="small" style="color:#d4d4d8">The dungeon resets overnight — you can delve again tomorrow.</p>
      <button class="btn gold" id="dunOut" disabled>Saving…</button>`;
    try { await persist(); } catch (e) {}
    const outBtn = document.getElementById('dunOut');
    if (outBtn) {
      outBtn.disabled = false;
      outBtn.textContent = 'Back to the map →';
      outBtn.onclick = () => { m.classList.remove('on'); QE.busy = false; renderAll(); };
      outBtn.focus();
    }
  }

  /* Helper: ask a single real IGCSE question from ctx.nextQ() inside #dunBody */
  function askRealQ(q, headerHtml, ctx, onDone) {
    const { QE, S, DQ, lvLabel, isActiveTab, persist } = ctx;
    const isSh = () => (ctx.isShared ? ctx.isShared() : ctx.shared);
    const body = document.getElementById('dunBody');
    let opts = q.tf !== undefined ? [['True', q.tf === true], ['False', q.tf === false]] : sh(q.o.map((o, j) => [o, j === 0]));
    if (q.svg && typeof DQ !== 'undefined') opts = DQ.order(opts, o => o[0]).opts;
    body.innerHTML = `${headerHtml}
      <div class="small" style="margin-bottom:4px;color:#d4d4d8">${lvLabel(q)}</div>
      ${typeof DQ !== 'undefined' ? DQ.fig(q) : ''}
      <div class="dq">${nuc((q.tf !== undefined ? 'True or false? ' : '') + q.q)}</div>
      <div class="dopts">${opts.map(([t], j) => `<button class="dopt" data-idx="${j}">${nuc(t)}</button>`).join('')}</div>
      <div id="dunFb"></div>`;
    body.querySelectorAll('.dopt').forEach(b => b.onclick = () => {
      if (!isSh() || !isActiveTab()) return;
      const idx = +b.dataset.idx, ok = !!(opts[idx] && opts[idx][1]);
      body.querySelectorAll('.dopt').forEach((o, j) => { o.disabled = true; if (opts[j] && opts[j][1]) o.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      QE.recordAnswer(q, ok);
      let hurt = 0;
      if (ok) { if (ctx.onRight) ctx.onRight(); }
      else { hurt = Math.min(2, Math.max(0, S.health - 1)); S.health -= hurt; if (hurt > 0) persist(); }
      document.getElementById('dunFb').innerHTML = `<div class="dx"><b class="${ok ? 'good' : 'bad'}">${ok ? '✓ Right!' : `✗ Wrong${hurt ? ` (−${hurt} Health)` : ''}.`}</b> ${nuc(q.x || '')}</div>
        <button class="btn gold" id="dunNext">Continue →</button>`;
      document.getElementById('dunNext').onclick = () => onDone(ok);
      document.getElementById('dunNext').focus();
    });
  }

  /* ---- 2A. CONCEPT D: VERTICAL PUSH-YOUR-LUCK SHAFT (Abandoned Mine 12,4 & Black Hole Basement 12,6) ---- */
  function runPushShaft(ctx, cfg) {
    const { S, P, k, QE, coinsX, FLOOR_COINS, persist } = ctx;
    const NF = P.rooms.length;
    const startDepth = P.keep ? Math.min((S.depth || {})[k] || 0, NF - 1) : 0;
    const MULT = NF === 5 ? [1, 1.5, 2, 2.5, 3] : [1, 2, 3];
    const D = { floor: startDepth, bag: 0, coins: 0, rope: 2, shield: 0, right: 0, got: [], stepInDepth: 0 };
    const body = document.getElementById('dunBody'), m = document.getElementById('dunModal');
    QE.busy = true; m.classList.add('on');
    const qCtx = Object.assign({}, ctx, { onRight: () => { D.right++; if (D.right % 3 === 0) QE.earn({ mana: 1 }); } });
    let seamEv = null, seamUsed = false, seamBanner = '';
    const rollSeamEv = f => {
      seamUsed = false;
      const r = Math.random();
      if (r < 0.30) return { type: 'vein', ic: '✨', title: 'RICH MINERAL VEIN!', bg: '#14532d', bd: '#4ade80', text: `Sparkling seam ahead — ${cfg.stageWord} ${f + 1} pays DOUBLE coins!` };
      if (r < 0.62) return { type: 'pocket', ic: '🎁', title: 'GLOWING SIDE-POCKET!', bg: '#3b0764', bd: '#c084fc', text: 'A glittering side alcove splits off the wall — pry it open for a 60% jackpot + Mistake Shield (or risk a 40% ambush!)?' };
      if (r < 0.82) return { type: 'quake', ic: '⚠️', title: 'UNSTABLE STRATA!', bg: '#7f1d1d', bd: '#f87171', text: `Pebbles rattle overhead! Push through ${cfg.stageWord} ${f + 1} for a +18c nerve bonus — or bank safely now!` };
      return { type: 'kit', ic: '🧰', title: 'ABANDONED MINER\'S KIT!', bg: '#1e3a8a', bd: '#60a5fa', text: 'A dusty brass first-aid tin sits on a ledge — grab a free +1 ❤️ or +1 🛡️ Mistake Shield!' };
    };
    seamEv = rollSeamEv(D.floor);

    const shaftVisual = () => `<div style="background:${cfg.bg};border:2px solid ${cfg.border};padding:8px;margin-bottom:8px;border-radius:4px">
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;margin-bottom:6px;flex-wrap:wrap;gap:6px">
        <span><b>${cfg.icon} ${cfg.stageWord} ${D.floor + 1}/${NF}:</b> ${esc(P.rooms[D.floor])}</span>
        <span><b>${cfg.lifeWord}:</b> ${'❤️'.repeat(Math.max(0, Math.min(2, D.rope)))}${'🖤'.repeat(Math.max(0, 2 - Math.max(0, Math.min(2, D.rope))))}${D.shield > 0 ? ` · <b style="color:#fde047">🛡️${D.shield}</b>` : ''} · <b>Unbanked Bag:</b> <span style="color:#fde047">🪙 ${D.bag}c</span> (${MULT[D.floor]}×)</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(${NF},minmax(0,1fr));gap:4px">
        ${P.rooms.map((rm, i) => {
          const done = i < D.floor, cur = i === D.floor;
          return `<div style="text-align:center;padding:5px 3px;font:800 11px Barlow,Arial;border:2px solid ${cur ? '#facc15' : done ? '#22c55e' : cfg.cellBd};background:${cur ? cfg.curBg : done ? '#14532d' : cfg.cellBg};color:${cur ? '#fde047' : done ? '#86efac' : '#cbd5e1'}">
            ${cfg.shortPrefix}${i + 1} ${done ? '✓' : cur ? cfg.icon : i === NF - 1 ? cfg.endIcon : cfg.rockIcon}<br><span style="font-size:9.5px">${MULT[i]}×</span>
          </div>`;
        }).join('')}
      </div>
    </div>`;

    const showShaftChoice = (justCleared) => {
      const evHtml = seamEv ? `<div style="background:${seamEv.bg};color:#fff;border:2px solid ${seamEv.bd};padding:8px 10px;border-radius:4px;margin-bottom:8px;font-size:13px"><b style="color:${seamEv.bd}">${seamEv.ic} ${seamEv.title}</b> ${seamEv.text}</div>` : '';
      const banHtml = seamBanner ? `<div style="background:#14532d;color:#dcfce7;border:2px solid #4ade80;padding:6px 9px;border-radius:4px;margin-bottom:8px;font-size:13px;font-weight:700">${seamBanner}</div>` : '';
      const digBonus = seamEv && seamEv.type === 'vein' ? ' · 2× VEIN!' : (seamEv && seamEv.type === 'quake' ? ' · +18c NERVE!' : '');
      body.innerHTML = `<h2 style="margin:0">${cfg.icon} ${esc(P.name)} — ${cfg.subtitle}</h2>${shaftVisual()}${evHtml}${banHtml}
        ${justCleared ? `<p class="lt">${cfg.stageWord} ${D.floor} cleared! Your bag now holds <b>${D.bag} coins</b>${P.keep ? ' (remembered checkpoint updated!)' : ''}.</p>` : `<p>${cfg.intro}</p>`}
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
          <button type="button" class="btn gold" id="digBtn">${cfg.goIcon} ${cfg.goVerb} ${cfg.stageWord} ${D.floor + 1} (${D.floor === NF - 1 ? `3 Qs · ${cfg.finalLabel}` : `2 Qs · ${MULT[D.floor]}×`}${digBonus})</button>
          ${seamEv && seamEv.type === 'pocket' && !seamUsed ? `<button type="button" class="btn alt" id="pocketBtn" style="background:#9333ea;color:#fff">🎲 Pry Glowing Side-Pocket?</button>` : ''}
          ${seamEv && seamEv.type === 'kit' && !seamUsed ? `<button type="button" class="btn alt" id="kitBtn" style="background:#2563eb;color:#fff">🧰 Grab Kit (+1 ❤️/🛡️)</button>` : ''}
          ${D.bag > 0
            ? `<button type="button" class="btn alt" id="bankBtn" style="background:#16a34a;color:#fff">${cfg.bankLbl} (Bank ${D.bag}c Safely)</button>`
            : `<button type="button" class="btn alt" id="leaveBtn">🚪 Leave</button>`}
        </div>`;
      document.getElementById('digBtn').onclick = () => { seamBanner = ''; D.stepInDepth = 0; digNextQ(); };
      if (document.getElementById('leaveBtn')) document.getElementById('leaveBtn').onclick = () => {
        if (typeof ctx.close === 'function') ctx.close();
        else {
          m.classList.remove('on');
          QE.busy = false;
          if (typeof ctx.renderAll === 'function') ctx.renderAll();
        }
      };
      if (document.getElementById('pocketBtn')) document.getElementById('pocketBtn').onclick = () => {
        seamUsed = true;
        if (Math.random() < 0.60) {
          const c = coinsX(Math.round(18 * MULT[D.floor]));
          D.bag += c; D.shield++;
          seamBanner = `💎 JACKPOT SIDE-POCKET! Snagged +${c}c & +1 🛡️ Mistake Shield!`;
          showShaftChoice(false);
        } else {
          const q = ctx.nextQ(D.floor);
          if (!q) { seamBanner = 'Empty alcove — close call!'; return showShaftChoice(false); }
          askRealQ(q, `${shaftVisual()}<h2 style="margin:0;color:#fca5a5">⚡ SIDE-POCKET AMBUSH!</h2><div class="small" style="color:#d4d4d8">A startled cavern creature jumps out — answer right for bonus treasure!</div>`, qCtx, ok => {
            if (ok) {
              const c = coinsX(Math.round(16 * MULT[D.floor]));
              D.bag += c;
              seamBanner = `✓ Ambush calmed! Snagged +${c}c from the side-pocket!`;
              showShaftChoice(false);
            } else if (D.shield > 0) {
              D.shield--;
              seamBanner = '🛡️ Your Mistake Shield absorbed the ambush hit!';
              showShaftChoice(false);
            } else {
              D.rope--;
              if (D.rope <= 0) {
                const kept = Math.floor(D.bag / 2); D.coins = kept;
                return finishInteractive(D, false, `<p><b>${cfg.snapTitle}</b> The ambush frayed your line — you salvaged half your bag (<b>${kept} coins</b>)!</p>`, ctx);
              }
              seamBanner = `⚠️ Singed by the ambush (−1 ❤️, ${D.rope} left)!`;
              showShaftChoice(false);
            }
          });
        }
      };
      if (document.getElementById('kitBtn')) document.getElementById('kitBtn').onclick = () => {
        seamUsed = true;
        if (D.rope < 2) { D.rope++; seamBanner = `🧰 Patched up +1 ❤️ (${D.rope}/2)!`; }
        else { D.shield++; seamBanner = `🧰 Gained +1 🛡️ Mistake Shield (now ${D.shield})!`; }
        showShaftChoice(false);
      };
      if (document.getElementById('bankBtn')) document.getElementById('bankBtn').onclick = () => {
        D.coins = D.bag;
        finishInteractive(D, null, `<p>${cfg.bankMsg}${P.keep ? ` Next time you start at <b>${cfg.stageWord} ${D.floor + 1}</b>.` : ''}</p>`, ctx);
      };
    };

    const digNextQ = () => {
      const need = D.floor === NF - 1 ? 3 : 2;
      const q = ctx.nextQ(D.floor);
      if (!q) { D.coins = D.bag; return finishInteractive(D, null, '<p>You reached the end of today\'s question seam — your haul is safely banked!</p>', ctx); }
      askRealQ(q, `${shaftVisual()}<h2 style="margin:0">${cfg.icon} ${cfg.qTitle} (${D.stepInDepth + 1}/${need})</h2>`, qCtx, ok => {
        if (ok) {
          D.stepInDepth++;
          const gain = coinsX(Math.round((FLOOR_COINS[D.floor] || 12) * 0.65 * MULT[D.floor]));
          const veinExtra = seamEv && seamEv.type === 'vein' ? gain : 0;
          D.bag += gain + veinExtra;
          if (D.stepInDepth >= need) {
            if (seamEv && seamEv.type === 'quake') D.bag += coinsX(18);
            QE.tally('floors');
            if (P.keep) {
              S.depth = S.depth || {};
              S.depth[k] = Math.min(NF - 1, Math.max(S.depth[k] || 0, D.floor + 1));
            }
            if (D.floor === NF - 1) {
              QE.mark('d:' + k);
              D.coins = D.bag;
              awardBottomLoot(D, ctx);
              return finishInteractive(D, true, `<p>${cfg.winMsg}</p>`, ctx);
            }
            D.floor++;
            seamEv = rollSeamEv(D.floor);
            if (P.keep) persist();
            showShaftChoice(true);
          } else digNextQ();
        } else if (D.shield > 0) {
          D.shield--;
          digNextQ();
        } else {
          D.rope--;
          if (D.rope <= 0) {
            const kept = Math.floor(D.bag / 2);
            D.coins = kept;
            finishInteractive(D, false, `<p><b>${cfg.snapTitle}</b> ${cfg.snapMsg} You salvaged half your bag (<b>${kept} coins</b>)${P.keep ? ` and your checkpoint stays at <b>${cfg.stageWord} ${D.floor + 1}</b> for tomorrow` : ''}!</p>`, ctx);
          } else digNextQ();
        }
      });
    };
    showShaftChoice(false);
  }

  /* ---- 2B. CONCEPT B & B+D HYBRID: WALKABLE 5x5 PIXEL ROOM (Petri Pit, Fume Cupboard, Old Reactor, Bone Library, Crystal Vault) ---- */
  function runWalkableRoom(ctx, cfg) {
    const { P, k, QE, coinsX, FLOOR_COINS } = ctx;
    const isHybrid = !!cfg.hybrid;
    const NF = P.rooms.length; // 3 floors
    const MULT = [1, 2, 3];
    const D = { floor: 0, bag: 0, coins: 0, hp: 2, shield: 0, right: 0, got: [] };
    const body = document.getElementById('dunBody'), m = document.getElementById('dunModal');
    QE.busy = true; m.classList.add('on');
    const qCtx = Object.assign({}, ctx, { onRight: () => { D.right++; if (D.right % 3 === 0) QE.earn({ mana: 1 }); } });
    const ROOM_RELICS = [
      { title: '⚙️ Humming Brass Valve', text: 'A pressurised pipe hisses beside a locked drawer. Pull the wheel?', pull: '🎲 Turn it! (60% Jackpot / 40% Ambush)', safe: 'Play safe (+4c)' },
      { title: '🧪 Glowing Sample Jar', text: 'Coins glint at the bottom of an unlabelled jar!', pull: '🎲 Reach in! (60% Jackpot / 40% Ambush)', safe: 'Leave it sealed (+4c)' },
      { title: '📦 Rattling Supply Crate', text: 'Something clinks inside — treasure or a grumpy specimen?', pull: '🎲 Pry open! (60% Jackpot / 40% Ambush)', safe: 'Pocket bolts (+4c)' }
    ];

    const ROOM_WALLS = cfg.layouts || (isHybrid
      ? [['1,1', '3,1', '1,3', '3,3'], ['2,0', '1,1', '3,3', '2,4'], ['1,1', '2,1', '3,3', '1,3']]
      : [['1,1', '1,3', '3,1', '3,3'], ['2,1', '2,3', '1,2'], ['1,1', '3,1', '2,2', '1,3']]);

    let room = null;
    const initFloor = f => {
      const walls = new Set(ROOM_WALLS[f % ROOM_WALLS.length]);
      ['0,2', '3,2', '4,2', ...(isHybrid ? ['0,0'] : [])].forEach(k0 => walls.delete(k0));
      const chest = walls.has('2,0') ? { x: 0, y: 4, got: false } : { x: 2, y: 0, got: false };
      const key = isHybrid ? null : (walls.has('2,4') ? { x: 1, y: 4, got: false } : { x: 2, y: 4, got: false });
      const rope = isHybrid ? { x: 0, y: 0 } : null;
      const reserved = new Set(['0,2', '3,2', '4,2', `${chest.x},${chest.y}`, ...(key ? [`${key.x},${key.y}`] : []), ...(rope ? [`${rope.x},${rope.y}`] : [])]);
      const pool = [];
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
        const k0 = `${x},${y}`;
        if (!walls.has(k0) && !reserved.has(k0)) pool.push(k0);
      }
      const myst = new Set();
      while (myst.size < 3 && pool.length) myst.add(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
      room = {
        walls, px: 0, py: 2,
        chest, guard: { x: 3, y: 2, calm: false },
        key, rope, exit: { x: 4, y: 2 },
        myst, seen: new Set(['0,2']), tone: 'info',
        msg: isHybrid
          ? `Floor ${f + 1} (${MULT[f]}×): Torchlight flickers! Explore ❓ mystery tiles, loot 🪙 chest (watch for mimics!), calm ${cfg.guardIcon} ${cfg.guardName}, or bank via ${cfg.ropeIcon} ${cfg.ropeName}.`
          : `Floor ${f + 1}: Torchlight flickers! Explore ❓ mystery tiles, grab 🗝️ ${cfg.keyName}, loot 🪙 chest (watch for mimics!), calm ${cfg.guardIcon} ${cfg.guardName} & reach ${cfg.exitName}!`
      };
    };

    const cleanupKey = () => { if (window._blRoomKey) { document.removeEventListener('keydown', window._blRoomKey); window._blRoomKey = null; } };
    const endRun = (won, reason) => { cleanupKey(); finishInteractive(D, won, reason, ctx); };

    const triggerAmbush = (title, bonusCoins, grantShield, winTxt) => {
      cleanupKey();
      const q = ctx.nextQ(D.floor);
      if (!q) { D.bag += bonusCoins; room.tone = 'good'; room.msg = winTxt; return drawRoom(); }
      askRealQ(q, `<h2 style="margin:0;color:#fca5a5">${title}</h2><div class="small" style="color:#d4d4d8">Answer right to calm it &amp; claim the bonus! (${D.hp} hearts left${D.shield > 0 ? ` · 🛡️${D.shield}` : ''})</div>`, qCtx, ok => {
        if (ok) {
          D.bag += bonusCoins;
          if (grantShield) D.shield++;
          room.tone = 'good'; room.msg = winTxt;
          drawRoom();
        } else if (D.shield > 0) {
          D.shield--;
          room.tone = 'info'; room.msg = `🛡️ Your Mistake Shield absorbed the ambush hit!`;
          drawRoom();
        } else {
          D.hp--;
          if (D.hp <= 0) {
            const kept = isHybrid ? Math.floor(D.bag / 2) : D.bag;
            D.coins = kept;
            return endRun(false, `<p>${cfg.failMsg} You carried out <b>${kept} coins</b>.</p>`);
          }
          room.tone = 'danger'; room.msg = `⚡ Singed by the ambush (−1 ❤️, ${D.hp} left)!`;
          drawRoom();
        }
      });
    };

    const showRelicGamble = () => {
      cleanupKey();
      const rp = ROOM_RELICS[Math.floor(Math.random() * ROOM_RELICS.length)];
      const jack = coinsX(Math.round((isHybrid ? 16 * MULT[D.floor] : 18 + D.floor * 4)));
      const amb = coinsX(Math.round((isHybrid ? 12 * MULT[D.floor] : 14 + D.floor * 3)));
      body.innerHTML = `<div style="background:#3b0764;border:2.5px solid #c084fc;padding:12px 14px;border-radius:6px;color:#fff">
        <div style="font:800 11px ui-monospace,monospace;color:#facc15;margin-bottom:3px">MYSTERY TILE · RISK OR PLAY SAFE?</div>
        <h2 style="margin:0 0 6px">${rp.title}</h2>
        <p style="margin:0 0 10px;color:#f3e8ff">${rp.text}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn gold" id="rlPull">${rp.pull}</button>
          <button type="button" class="btn alt" id="rlSafe" style="background:#1e1b2e;color:#fff;border:1.5px solid #fff">${rp.safe}</button>
        </div>
      </div>`;
      document.getElementById('rlPull').onclick = () => {
        if (Math.random() < 0.60) {
          D.bag += jack; room.tone = 'good'; room.msg = `💎 NERVE PAID OFF! Popped open a hidden cache: +${jack}c! (Bag: ${D.bag}c)`;
          drawRoom();
        } else {
          triggerAmbush(`⚡ TRAP SPRUNG! Something jumps out of ${rp.title}!`, amb, true, `✓ Trap calmed! Claimed +${amb}c & +1 🛡️ Mistake Shield!`);
        }
      };
      document.getElementById('rlSafe').onclick = () => {
        const gained = coinsX(4);
        D.bag += gained; room.tone = 'info'; room.msg = `Played it safe & pocketed +${gained}c. (Bag: ${D.bag}c)`;
        drawRoom();
      };
    };

    const tryMove = (nx, ny) => {
      if (!room || nx < 0 || nx > 4 || ny < 0 || ny > 4) return;
      if (Math.abs(nx - room.px) + Math.abs(ny - room.py) !== 1) return;
      if (room.walls.has(`${nx},${ny}`)) { room.tone = 'info'; room.msg = cfg.wallMsg; drawRoom(); return; }

      if (!room.guard.calm && nx === room.guard.x && ny === room.guard.y) {
        cleanupKey();
        const q = ctx.nextQ(D.floor);
        if (!q) { room.guard.calm = true; room.px = nx; room.py = ny; drawRoom(); return; }
        askRealQ(q, `<h2 style="margin:0">${cfg.guardIcon} ${cfg.guardName} · Floor ${D.floor + 1}</h2><div class="small" style="color:#d4d4d8">Answer right to calm it peacefully and clear the path! (${D.hp} hearts left${D.shield > 0 ? ` · 🛡️${D.shield}` : ''})</div>`, qCtx, ok => {
          if (ok) {
            room.guard.calm = true;
            room.px = nx; room.py = ny;
            room.seen.add(`${nx},${ny}`);
            const bonus = coinsX(Math.round((FLOOR_COINS[D.floor] || 10) * (isHybrid ? 0.6 * MULT[D.floor] : 0.7)));
            D.bag += bonus;
            room.tone = 'good';
            room.msg = `✓ ${cfg.guardName} calmed! +${bonus} coins added to bag. ${cfg.exitName} is now clear!`;
            drawRoom();
          } else if (D.shield > 0) {
            D.shield--;
            room.tone = 'info';
            room.msg = `🛡️ Your Mistake Shield absorbed that hit! Step into ${cfg.guardName} again for a fresh question.`;
            drawRoom();
          } else {
            D.hp--;
            if (D.hp <= 0) {
              const kept = isHybrid ? Math.floor(D.bag / 2) : D.bag;
              D.coins = kept;
              return endRun(false, `<p>${cfg.failMsg} You carried out <b>${kept} coins</b>.</p>`);
            }
            room.tone = 'danger';
            room.msg = `✗ Wrong answer (−1 ❤️, ${D.hp} left)! Step into ${cfg.guardName} again for a fresh question.`;
            drawRoom();
          }
        });
        return;
      }

      room.px = nx; room.py = ny;
      room.seen.add(`${nx},${ny}`);
      room.tone = 'info';

      const mk = `${nx},${ny}`;
      if (room.myst && room.myst.has(mk)) {
        room.myst.delete(mk);
        const r = Math.random();
        if (r < 0.28) {
          const c = coinsX(Math.round((isHybrid ? 8 * MULT[D.floor] : 9 + D.floor * 3)));
          D.bag += c; room.tone = 'good'; room.msg = `💎 GLITTERING STASH! Loose flagstones hide +${c}c! (Bag: ${D.bag}c)`;
        } else if (r < 0.56) {
          const c = coinsX(Math.round((isHybrid ? 11 * MULT[D.floor] : 12 + D.floor * 3)));
          return triggerAmbush('⚡ SUDDEN AMBUSH! A lurking specimen drops from above!', c, true, `✓ Ambush calmed! Snagged +${c}c & +1 🛡️ Mistake Shield!`);
        } else if (r < 0.78) {
          return showRelicGamble();
        } else {
          if (D.hp < 2) { D.hp++; room.tone = 'good'; room.msg = `🩹 FIRST-LAB AID KIT! Patched up +1 ❤️ (${D.hp}/2)!`; }
          else { D.shield++; room.tone = 'good'; room.msg = `🛡️ FIRST-LAB AID KIT! Found a spare Mistake Shield (+1 🛡️, now ${D.shield})!`; }
        }
      }

      if (!room.chest.got && nx === room.chest.x && ny === room.chest.y) {
        room.chest.got = true;
        if (Math.random() < 0.30) {
          const c = coinsX(Math.round((isHybrid ? 14 * MULT[D.floor] : 16 + D.floor * 5)));
          return triggerAmbush(`👹 CHOMP! IT'S A LAB-CUPBOARD MIMIC!`, c, false, `✓ Mimic calmed! Scored DOUBLE treasure: +${c}c!`);
        }
        const c = coinsX(Math.round((isHybrid ? 6 * MULT[D.floor] : 7 + D.floor * 3)));
        D.bag += c;
        const bonusShield = Math.random() < 0.25;
        if (bonusShield) D.shield++;
        room.tone = 'good';
        room.msg = `🪙 Opened hidden chest: +${c} coins!${bonusShield ? ' Plus a spare 🛡️ Mistake Shield!' : ''} (Bag: ${D.bag}c)`;
      }
      if (room.key && !room.key.got && nx === room.key.x && ny === room.key.y) {
        room.key.got = true;
        room.tone = 'good';
        room.msg = `🗝️ Picked up the ${cfg.keyName}! Now head to ${cfg.exitName} on the east wall!`;
      }
      if (room.rope && nx === room.rope.x && ny === room.rope.y) {
        D.coins = D.bag;
        return endRun(null, `<p>You exited via <b>${cfg.ropeIcon} ${cfg.ropeName}</b> out of ${esc(P.name)} with every single coin safely banked!</p>`);
      }
      if (nx === room.exit.x && ny === room.exit.y) {
        if (!isHybrid && room.key && !room.key.got) {
          room.tone = 'danger';
          room.msg = `🔒 ${cfg.exitName} is locked! Grab the 🗝️ ${cfg.keyName} first.`;
          drawRoom();
          return;
        }
        if (!room.guard.calm) {
          room.tone = 'danger';
          room.msg = `🛡️ Calm ${cfg.guardName} before going deeper!`;
          drawRoom();
          return;
        }
        QE.tally('floors');
        if (D.floor === NF - 1) {
          QE.mark('d:' + k);
          D.coins = D.bag + coinsX(FLOOR_COINS[D.floor] || 15);
          awardBottomLoot(D, ctx);
          return endRun(true, `<p>You conquered all 3 floors of <b>${esc(P.name)}</b> and claimed the deep vault treasure!</p>`);
        }
        D.floor++;
        initFloor(D.floor);
      }
      drawRoom();
    };

    const drawRoom = () => {
      cleanupKey();
      const cells = [];
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
        const k0 = `${x},${y}`;
        const isW = room.walls.has(k0);
        const isP = x === room.px && y === room.py;
        const dist = Math.abs(x - room.px) + Math.abs(y - room.py);
        const adj = dist === 1 && !isW;
        const inTorch = dist <= 2 || (room.seen && room.seen.has(k0));
        const isMyst = room.myst && room.myst.has(k0);
        let glyph = '', bg = isW ? cfg.wallCol : cfg.floorCol, title = isW ? 'Wall' : 'Walkable tile';
        if (isW) glyph = cfg.wallIcon;
        else if (isP) { glyph = '🧙'; bg = '#15803d'; title = 'You'; }
        else if (!room.guard.calm && x === room.guard.x && y === room.guard.y) { glyph = cfg.guardIcon; bg = '#7f1d1d'; title = `${cfg.guardName} (IGCSE Q)`; }
        else if (!room.chest.got && x === room.chest.x && y === room.chest.y) { glyph = '🪙'; bg = '#713f12'; title = 'Treasure Chest (Watch for mimics!)'; }
        else if (room.key && !room.key.got && x === room.key.x && y === room.key.y) { glyph = '🗝️'; bg = '#854d0e'; title = cfg.keyName; }
        else if (room.rope && x === room.rope.x && y === room.rope.y) { glyph = cfg.ropeIcon; bg = '#0f766e'; title = `${cfg.ropeName} (Bank Loot!)`; }
        else if (x === room.exit.x && y === room.exit.y) { glyph = isHybrid ? '🪜' : (room.key && !room.key.got ? '🔒' : '🚪'); bg = '#312e81'; title = cfg.exitName; }
        else if (isMyst) { glyph = '❓'; bg = '#4c1d95'; title = 'Mystery Tile — step to discover!'; }
        const dim = !inTorch && !isP ? 'filter:brightness(0.46);' : '';
        cells.push(`<button type="button" data-rx="${x}" data-ry="${y}" title="${title}" ${isW || isP ? 'disabled' : ''} style="aspect-ratio:1;font-size:22px;display:flex;align-items:center;justify-content:center;border:2.5px solid ${adj ? '#facc15' : isMyst ? '#a855f7' : '#18181b'};background:${bg};color:#fff;cursor:${isW || isP ? 'default' : 'pointer'};border-radius:4px;box-shadow:${adj ? 'inset 0 0 0 1px #fde04788' : 'none'};${dim}">${glyph}</button>`);
      }
      const msgBg = room.tone === 'good' ? '#14532d' : room.tone === 'danger' ? '#7f1d1d' : '#27272a';
      const msgBd = room.tone === 'good' ? '#4ade80' : room.tone === 'danger' ? '#f87171' : '#facc15';
      body.innerHTML = `<h2 style="margin:0">${cfg.guardIcon} ${esc(P.name)} · Floor ${D.floor + 1}/${NF} (${esc(P.rooms[D.floor])})</h2>
        <div class="small" style="color:#d4d4d8;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin:4px 0 8px">
          <span><b>Hearts:</b> ${'❤️'.repeat(Math.max(0, Math.min(2, D.hp)))}${'🖤'.repeat(Math.max(0, 2 - Math.max(0, Math.min(2, D.hp))))}${D.shield > 0 ? ` · <b style="color:#fde047">🛡️${D.shield}</b>` : ''} · <b>Bag:</b> <span style="color:#fde047">🪙 ${D.bag}c</span>${isHybrid ? ` (${MULT[D.floor]}×)` : ''}</span>
          <span>${room.myst ? `${room.myst.size} ❓ · ` : ''}${room.key ? (room.key.got ? `🗝️ ${cfg.keyName} Held` : `🗝️ Find ${cfg.keyName}`) : `${cfg.ropeIcon} ${cfg.ropeName} = Bank · 🪜 Deeper`}</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(5,minmax(44px,56px));max-width:310px;width:100%;gap:5px;justify-content:center;background:#09090b;padding:8px;border:2px solid ${cfg.frameBd};border-radius:6px;margin:6px auto;box-sizing:border-box">${cells.join('')}</div>
        <div style="display:flex;justify-content:center;gap:6px;margin:6px 0">
          <button type="button" data-rstep="0,-1" style="padding:3px 11px;font:800 13px Barlow;border:1.5px solid #facc15;background:#27272a;color:#fff;border-radius:3px;cursor:pointer">⬆</button>
          <button type="button" data-rstep="-1,0" style="padding:3px 11px;font:800 13px Barlow;border:1.5px solid #facc15;background:#27272a;color:#fff;border-radius:3px;cursor:pointer">⬅</button>
          <button type="button" data-rstep="0,1" style="padding:3px 11px;font:800 13px Barlow;border:1.5px solid #facc15;background:#27272a;color:#fff;border-radius:3px;cursor:pointer">⬇</button>
          <button type="button" data-rstep="1,0" style="padding:3px 11px;font:800 13px Barlow;border:1.5px solid #facc15;background:#27272a;color:#fff;border-radius:3px;cursor:pointer">➡</button>
        </div>
        <p style="font-size:13.5px;margin:8px 0;background:${msgBg};padding:7px 10px;border-left:4px solid ${msgBd}">${esc(room.msg)}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;align-items:center">
          <span class="small" style="color:#d4d4d8">Click any tile, ⬆⬇⬅➡ buttons, or <b>Arrow / WASD</b></span>
          ${isHybrid && D.bag > 0
            ? `<button type="button" class="btn alt" id="rmBank" style="background:#16a34a;color:#fff;padding:4px 10px;font-size:13px">${cfg.ropeIcon} Bank ${D.bag}c &amp; Leave</button>`
            : `<button type="button" class="btn alt" id="rmBank" style="background:#3f3f46;color:#fff;padding:4px 10px;font-size:12.5px">🚪 Leave${D.bag > 0 ? ` (Keep ${D.bag}c)` : ''}</button>`}
        </div>`;
      body.querySelectorAll('[data-rx]').forEach(b => b.onclick = () => {
        const cx = +b.dataset.rx, cy = +b.dataset.ry;
        if (Math.abs(cx - room.px) + Math.abs(cy - room.py) === 1) return tryMove(cx, cy);
        const dx = cx - room.px, dy = cy - room.py;
        const opts = Math.abs(dx) >= Math.abs(dy)
          ? [[room.px + Math.sign(dx), room.py], [room.px, room.py + Math.sign(dy)]]
          : [[room.px, room.py + Math.sign(dy)], [room.px + Math.sign(dx), room.py]];
        const pick = opts.find(([tx, ty]) => (tx !== room.px || ty !== room.py) && tx >= 0 && tx <= 4 && ty >= 0 && ty <= 4 && !room.walls.has(`${tx},${ty}`));
        if (pick) tryMove(pick[0], pick[1]);
      });
      body.querySelectorAll('[data-rstep]').forEach(b => b.onclick = () => {
        const [dx, dy] = b.dataset.rstep.split(',').map(Number);
        tryMove(room.px + dx, room.py + dy);
      });
      if (document.getElementById('rmBank')) document.getElementById('rmBank').onclick = () => {
        D.coins = D.bag;
        const exitTxt = cfg.ropeName ? `<b>${cfg.ropeIcon || '🏃'} ${cfg.ropeName}</b>` : 'the entrance';
        endRun(null, `<p>You exited via ${exitTxt} out of ${esc(P.name)} with <b>${D.bag} coins</b> safely banked!</p>`);
      };
      window._blRoomKey = e => {
        if (!m.classList.contains('on')) return cleanupKey();
        const k2 = e.key.toLowerCase();
        const d = k2 === 'arrowup' || k2 === 'w' ? [0, -1] : k2 === 'arrowdown' || k2 === 's' ? [0, 1] : k2 === 'arrowleft' || k2 === 'a' ? [-1, 0] : k2 === 'arrowright' || k2 === 'd' ? [1, 0] : null;
        if (d) { e.preventDefault(); tryMove(room.px + d[0], room.py + d[1]); }
      };
      document.addEventListener('keydown', window._blRoomKey);
    };

    initFloor(0);
    drawRoom();
  }

  /* Bespoke interactive configs for ALL 7 live Cakeland & Underworld dungeons! */
  const SHAFT_CFGS = {
    '12,4': {
      icon: '⛏️', goIcon: '⛏️', goVerb: 'Dig', subtitle: 'Dig Shaft', stageWord: 'Depth', shortPrefix: 'D',
      lifeWord: 'Rope', rockIcon: '🪨', endIcon: '🔥', finalLabel: 'Final Seam!',
      bg: '#1c1917', border: '#78350f', cellBg: '#292524', cellBd: '#44403c', curBg: '#422006',
      qTitle: 'Breaking Rock Seam', bankLbl: '🏃 Haul Rope Up',
      intro: 'Dig deeper through rock strata for bigger coin multipliers and the <b>Underworld Breakthrough</b> at Depth 5 — or haul your rope up at any time to bank your bag safely! Two wrong answers snap the rope (you lose half your unbanked bag).',
      bankMsg: 'You haul the bucket safely to daylight with every coin intact!',
      winMsg: 'You shattered the final bedrock seam at <b>3× multiplier</b>!',
      snapTitle: 'SNAP!', snapMsg: 'Your safety rope frayed under the rockfall.'
    },
    '12,6': {
      icon: '🕳️', goIcon: '🚀', goVerb: 'Descend', subtitle: 'Gravity Well Shaft', stageWord: 'Orbit', shortPrefix: 'O',
      lifeWord: 'Tether', rockIcon: '🪐', endIcon: '✨', finalLabel: 'Event Horizon!',
      bg: '#0f172a', border: '#4f46e5', cellBg: '#1e1b4b', cellBd: '#3730a3', curBg: '#312e81',
      qTitle: 'Stabilising Orbital Thrusters', bankLbl: '🚀 Fire Thrusters',
      intro: 'Drop deeper into the Black Hole Basement\'s gravity well for <b>1× → 2× → 3×</b> coin multipliers and vault loot at the Event Horizon — or fire your thrusters between orbits to bank your haul safely! Two wrong answers snap the tether (keeping half your bag).',
      bankMsg: 'Thrusters fired! You slingshot safely back to the basement stairs with every coin banked!',
      winMsg: 'You escaped the Event Horizon at <b>3× gravity-assist multiplier</b>!',
      snapTitle: 'TETHER SNAPPED!', snapMsg: 'Tidal forces spun you back out of the gravity well!'
    }
  };

  const ROOM_CFGS = {
    '2,5': {
      hybrid: false, guardIcon: '🦠', guardName: 'Microbe Colony Guard', wallIcon: '🧫',
      wallCol: '#14532d', floorCol: '#052e16', frameBd: '#4ade80',
      keyName: 'Incubator Key', exitName: 'the 🚪 Incubator Hatch',
      wallMsg: 'Thick sterile agar barrier — walk around the petri ring!',
      failMsg: 'Two wrong answers and the agar slides gently eject you back to daylight.',
      layouts: [['1,1', '1,3', '3,1', '3,3'], ['2,1', '1,2', '2,3'], ['1,0', '3,1', '2,2', '1,4']]
    },
    '5,8': {
      hybrid: true, guardIcon: '🧪', guardName: 'Volatile Reagent Guard', wallIcon: '⚗️',
      wallCol: '#581c87', floorCol: '#1e1b2e', frameBd: '#c084fc',
      ropeIcon: '🏃', ropeName: 'Sash Escape', exitName: 'the 🪜 Deeper Shelf Ladder',
      wallMsg: 'Stacked conical flasks and acid bottles — navigate around!',
      failMsg: 'Two wrong answers triggered the fume-hood alarm! You salvaged half your unbanked bag.',
      layouts: [['1,1', '3,1', '1,3', '3,3'], ['2,0', '1,1', '3,3', '2,4'], ['1,1', '2,2', '3,3', '1,3']]
    },
    '16,7': {
      hybrid: true, guardIcon: '☢️', guardName: 'Isotope Core Guard', wallIcon: '🧱',
      wallCol: '#78350f', floorCol: '#1c1917', frameBd: '#f59e0b',
      ropeIcon: '🏃', ropeName: 'Lead Airlock', exitName: 'the 🪜 Reactor Core Ladder',
      wallMsg: 'Thick lead shielding blocks — route around the turbine wall!',
      failMsg: 'Two wrong answers sounded the Geiger klaxon! You banked half your haul at the airlock.',
      layouts: [['1,1', '3,1', '2,3', '3,3'], ['2,0', '1,3', '3,1', '2,4'], ['1,1', '2,1', '1,3', '3,3']]
    },
    '9,23': {
      hybrid: false, guardIcon: '🦴', guardName: 'Fossil Stack Guardian', wallIcon: '🧱',
      wallCol: '#57534e', floorCol: '#292524', frameBd: '#a8a29e',
      keyName: 'Brass Key', exitName: 'the 🚪 Exit Door',
      wallMsg: 'Packed limestone fossil shelves — walk around!',
      failMsg: 'Two wrong answers and the Bone Library doors gently sweep you back outside.',
      layouts: [['1,1', '1,3', '3,1', '3,3'], ['2,1', '2,3', '1,2'], ['1,1', '3,1', '2,2', '1,3']]
    },
    '11,17': {
      hybrid: true, guardIcon: '💎', guardName: 'Crystal Lattice Guardian', wallIcon: '🔷',
      wallCol: '#4c1d95', floorCol: '#1e1b4b', frameBd: '#38bdf8',
      ropeIcon: '🏃', ropeName: 'Escape Rope', exitName: 'the 🪜 Ladder Deeper',
      wallMsg: 'Solid amethyst crystal wall!',
      failMsg: 'The crystal floor cracked under the shockwave! You salvaged half your unbanked bag.',
      layouts: [['1,1', '3,1', '1,3', '3,3'], ['2,0', '1,1', '3,3', '2,4'], ['1,1', '2,1', '3,3', '1,3']]
    }
  };

  function runInteractiveDungeon(k, ctx) {
    if (SHAFT_CFGS[k]) { runPushShaft(ctx, SHAFT_CFGS[k]); return true; }
    if (ROOM_CFGS[k]) { runWalkableRoom(ctx, ROOM_CFGS[k]); return true; }
    return false;
  }

  return { ROAMERS, todayRoamer, runRoamer, runInteractiveDungeon };
})();
