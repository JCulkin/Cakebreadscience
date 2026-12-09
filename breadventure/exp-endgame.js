/* Breadventure Land — Phase 4: Multi-Zone Quest Chains, Zone Boss Battles & Act 3 Finale (The Buried First Lab + 5 Dilemmas)
   100% Edexcel IGCSE Double Award (4SD0). Zero impact on live Act 1 / Chapter 2. */
const BL_END = (() => {
  const KEY_BASE = 'cbs.bv.exp.p4.v1';
  const storageKey = () => KEY_BASE + '.' + ((typeof QE !== 'undefined' && QE.user && QE.user.uid) ? QE.user.uid : 'anon');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nuc = h => String(h || '').replace(/<span class="nuc"><sup>(.*?)<\/sup><sub>(.*?)<\/sub>/g, '<span class="nuc"><span class="ns"><i>$1</i><i>$2</i></span>');
  function recordSpecQ(q, ok) {
    if (!q || q.recorded || !q.raw || !q.raw.id) return;
    q.recorded = true;
    try { if (typeof QE !== 'undefined' && QE.recordAnswer) { QE.recordAnswer(q.raw, !!ok); if (QE.save) QE.save(); } } catch (e) {}
  }

  const CHAINS = [
    {
      id: 'mailbag', sci: 'b', unlockQuest: 'mailbag', name: 'Chain 1 · Barnaby\'s Missing Mailbag', reward: 'Unlocks Northern Syllabus Pigeon Perch + 80 coins & +30 Rep!',
      biomes: ['labcity', 'sublimation', 'crammer'],
      steps: [
        'Lab City: Recover Barnaby\'s torn leather satchel behind the Breadventure Mall.',
        'Sublimation Crags: Catch 3 frost-covered letters drifting past the Overdue Annex.',
        'The Syllabus: Rescue the final stamped bundle from Exam Hall Annex B (The Resit Shed).'
      ]
    },
    {
      id: 'weights', sci: 'p', unlockQuest: 'faultline', name: 'Chain 2 · The Three Calibration Weights', reward: 'Opens Fault-Line Passage Shortcut + 80 coins & +30 Rep!',
      biomes: ['clock', 'magnetic', 'prism'],
      steps: [
        'Clockwork Clockfields: Retrieve the 100 g brass weight from Tock\'s Pendulum Windmill.',
        'Magnetic Badlands: Unstick the 500 g iron weight from the cliff beside Scrap-Magnet Bernie.',
        'Prism Peaks: Balance the giant scales outside The Newtonians\' Rainbow Hall.'
      ]
    },
    {
      id: 'notes14', sci: 'c', unlockQuest: 'notes14', name: 'Chain 3 · The 14 First-Lab Sticky Notes', reward: 'Unlocks M.A.R.V.-42\'s Secret Archive + 80 coins & +30 Rep!',
      biomes: ['labcity', 'sublimation', 'prism'],
      steps: [
        'Collect Notes #1–5 across Lab City, Deep Fungal Woods, Equilibrium Valley, Osmosis Fjord & Old Mini Greenhouse.',
        'Collect Notes #6–10 across Sublimation Crags, Clockfields, Shallows, Alkali Flats & Static Hills.',
        'Collect Notes #11–14 across Prism Peaks, Magnetic Badlands, Echo Canyons & The Syllabus.'
      ]
    }
  ];

  const NOTE_BIOMES = ['labcity', 'fungal', 'valley', 'osmosis', 'jungle', 'sublimation', 'clock', 'shallows', 'reef', 'static', 'prism', 'magnetic', 'echo', 'crammer'];

  const ALL_14_NOTES = [
    '#1 Lab City (A. Cake, Year 0): "If the Inspectorate locks us out of the First Lab hatch, tell whoever settles above the cobblestones that the bypass key is under the central fountain."',
    '#2 Deep Fungal Woods: "Day 412: The Cakelab sourdough starter has been humming in B-flat ever since the lower vents rattled. It remembers the First Lab better than we do. Nobody eat it."',
    '#3 Equilibrium Valley: "We built the waterwheel and lantern bridge in the gorge for the scientists who refused to pick a side in the Great Schism. Meet here if the Containment Vessel blows."',
    '#4 Osmosis Fjord: "Note to self: do NOT store pickled cucumbers next to pure freshwater tanks — and never tell Tide-Watcher Sal we accidentally leaked hypertonic brine into the bay."',
    '#5 Old Mini Greenhouse: "Just a small terracotta windowsill herb box for B2f photosynthesis trials. Should never grow taller than 30 cm unless the First-Lab nutrient line ruptures."',
    '#6 Sublimation Crags: "Left 4 kg of dry ice on the shelf during the Schism evacuation. Came back a week later. Shelf is empty. No puddle. Suspicious. Also the Librarian locked the Safety Manual inside."',
    '#7 Clockfields: "The First Lab\'s maintenance drones stole our 100 g brass calibration weight and clipped 3 cm off the Standard Metre. Without base units, Tuesday is already 11 minutes late."',
    '#8 Shallows: "Whoever knocked over the 50-litre carboy of copper(II) sulphate during the lockdown — it is flowing straight out of the Crystal Gallery vents. Sweep it up before it rains."',
    '#9 Alkali Flats: "Safety Bulletin #9 (Inspector Rote): Lithium, sodium and potassium are NOT bath bombs. This is precisely why I called for Exam-Conditions Containment!"',
    '#10 Static Hills: "Kevin escaped his outer shell again when the Van de Graaff mast discharged. If found, please do not offer him a Noble Gas flatmate — they never share."',
    '#11 Prism Peaks: "The Rainbow Arch was built to align the First Lab\'s optical relays, NOT for showing off to the Compost Guild. Also, stop blaming the Newtonians for the floating apples."',
    '#12 Magnetic Badlands: "Lost my favourite spanner near the basalt ridge after the monopole canister cracked. Also lost my compass. And my belt buckle."',
    '#13 Echo Canyons: "The canyon now remembers the speed of sound in air (340 m/s) and echoes the First Lab\'s old warning siren every time the subterranean vents rumble beneath Magmaw."',
    '#14 The Syllabus (A. Cake\'s Final Log): "Crumbmaw is NO monster we made. He is the last Ancient Calorimetric Dragon — cousin to Underworld\'s Magmaw. Gold has 0 kJ/g; cake has glorious chemical energy. Our Pact kept him fed and sleeping over the deep pressure vent. If the Seal ever cracks, he will come looking for a Cake."'
  ];

  const DILEMMAS = [
    { id: 'DIL-01', title: 'Clean the Shallows vs Power the Prism Beacon', a: 'Neutralise the Shallows so life recovers (Compost & Periodic win)', b: 'Channel the CuSO₄ crystals to stabilise the Prism Energy Grid (Newtonians win)' },
    { id: 'DIL-02', title: 'Return the Safety Manual vs Reinforce the Seal Now', a: 'Return the 1,000-year overdue First-Lab Safety Manual to The Librarian', b: 'Use its containment schematics immediately to reinforce the Underworld Blast Door' },
    { id: 'DIL-03', title: 'Honour Crumbmaw\'s Ancient Pact vs Build a Mechanical Valve', a: 'Restore the Cakelab Hearth Pact — feed the Calorimetric Dragon peacefully so he guards the deep vent', b: 'Engineer a permanent Mechanical Pressure Valve so the continent never depends on a sleeping dragon again' },
    { id: 'DIL-04', title: 'Lord Rote\'s Point About Lab Safety', a: 'Adopt Rote\'s sensible safety checks across all 3 Science Guilds — officially healing the 1,000-year Schism', b: 'Dissolve The Crammer\'s Guild and turn The Syllabus Exam Hall into an open Public Science Library' },
    { id: 'DIL-05', title: 'Share the Forgotten Sourdough Starter or Keep It Wild?', a: 'Keep the 1,000-year-old Starter wild & solemn in the Cakelab Cellar as living memory of the First Lab', b: 'Share a living culture with Equilibrium Valley to unite all four Guilds in a continent-wide feast' }
  ];

  const BOSS_INFO = {
    mito: { name: 'The Misplaced Mitochondrion', sci: 'b', mech: 'Aggressively respires fallen logs & sandwiches into ATP — expose its oxygen limit (B2g)!' },
    stoma: { name: 'The Sunken Stoma', sci: 'b', mech: 'Inhales CO₂ and blasts high-pressure O₂ gusts — answer B2f photosynthesis & guard-cell questions!' },
    fluffington: { name: 'Sir Fluffington IV', sci: 'b', mech: 'Over-bred prize show-pigeon with immense dignity — outwit selective breeding (B5b)!' },
    timer90: { name: 'The 90-Minute Invigilator', sci: 'p', repGuild: 'rote', mech: 'Glides silently down exam aisles docking marks — show full working!' },
    mayor: { name: 'The Late Mayor', sci: 'p', mech: 'Attacks speed up and slow down with wave frequency (v = fλ, P3b)!' },
    compass: { name: 'The North-Pole Monolith', sci: 'p', mech: 'Wildly spinning iron compass monolith — align its magnetic field lines (P6b)!' },
    pentahydrate: { name: 'The Pentahydrate', sci: 'c', mech: 'Electric blue CuSO₄·5H₂O in rain; weakens into white anhydrous powder on Bright Sun days!' },
    perpetual: { name: 'Perpetual-Motion Golem', sci: 'p', mech: 'Claims 110% efficiency — shatter its shield by exposing wasted thermal energy (P4a)!' },
    halides: { name: 'The Halide Bullies (Cl & Br)', sci: 'c', mech: 'Group 7 displacement thugs — beat them with reactivity order (C2b)!' },
    reverb: { name: 'The Infinite Reverb', sci: 'p', mech: 'Stone amphitheatre mouth echoing your attacks back 1 turn later unless damped (P3d)!' }
  };

  /* 9 Locked Round 9 Solo Den Mobs (2-question bite-sized fights, +25c & +15 Rep!) */
  const DEN_INFO = {
    bee: { name: 'The Pollinator Bouncer', sci: 'b', mech: 'Massive bumblebee in sunglasses checking pollen passes (B3a).' },
    celery: { name: 'The Wilted Celery Stalk', sci: 'b', mech: 'Floppy vegetable that perks up into a crunchy club in freshwater (B2d).' },
    plasmid: { name: 'The Runaway Plasmid', sci: 'b', mech: 'Glowing DNA ring rolling down corridors trying to splice into lab coats (B5c).' },
    fern: { name: 'The Over-Watered Fern', sci: 'b', mech: 'Dripping xylem water everywhere and apologising profusely (B2e).' },
    lithium: { name: 'The Fizzing Lithium Pebble', sci: 'c', mech: 'Skitters across wet salt-pans leaving hydrogen bubbles (C2a).' },
    penny: { name: 'The Tarnished Copper Penny', sci: 'c', mech: 'Grumpy unreactive metal who refuses to displace anyone (C2d).' },
    badger: { name: 'The Three-Coat Badger (α/β/γ)', sci: 'p', mech: 'Wears paper, tin foil, and a comically heavy lead overcoat (P7c).' },
    protractor: { name: 'The Uncalibrated Protractor', sci: 'p', mech: 'Insists every 90° angle is 87° and bends attacks off-target (P3b).' },
    margin: { name: 'The Margin Gremlin', sci: 'p', repGuild: 'rote', mech: 'Screeches furiously if your foot crosses within 2 cm of a hex edge.' }
  };

  function load() {
    if (typeof BL_SYS !== 'undefined' && BL_SYS.load) return BL_SYS.load();
    let s = { chains: { mailbag: 0, weights: 0, notes14: 0 }, bossesDefeated: [], firstLabStage: 0, dilemmas: {} };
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
      ? QUESTIONS.filter(q => !q.gen && !q.dg && Array.isArray(q.o) && q.o.length >= 2 && (!sci || (q.s || '').toLowerCase().startsWith(sci)) && (!excludeIds || !excludeIds.has(q.id)))
      : [];
    const chosen = [];
    if (pool.length >= n) {
      const copy = pool.slice();
      for (let i = 0; i < n; i++) chosen.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
    } else {
      chosen.push(
        { q: 'Which gas is produced when a Group 1 metal reacts with water?', o: ['Hydrogen', 'Carbon dioxide', 'Oxygen', 'Nitrogen'] },
        { q: 'What is the equation linking wave speed, frequency and wavelength?', o: ['v = f × λ', 'v = f ÷ λ', 'v = f + λ', 'v = λ ÷ f'] },
        { q: 'Where does aerobic respiration mainly take place in a eukaryotic cell?', o: ['Mitochondria', 'Chloroplast', 'Cell wall', 'Vacuole'] }
      );
    }
    return chosen.slice(0, n).map(q => ({ q: nuc(q.q), opts: shuffleOpts(q.o).map(o => ({ text: nuc(o.text), ok: o.ok })), x: nuc(q.x || ''), raw: q, recorded: false }));
  }

  function hasVisitedBiome(s, biome) {
    if (!biome || typeof BL_EXP === 'undefined') return true;
    return (s.visited || []).some(k => {
      const [c, r] = String(k).split(',').map(Number);
      return BL_EXP.biomeAt(c, r) === biome;
    });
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
        <div style="font-size:13px;font-weight:800;color:#5b21b6;margin-bottom:5px">🔬 Science Check for ${activeQuiz.chain.name} (Step ${activeQuiz.step + 1}/3)</div>
        <div style="font-size:14px;font-weight:700;margin-bottom:7px">${activeQuiz.q.q}</div>
        <div style="display:grid;gap:5px">${activeQuiz.q.opts.map((o, i) => `<button type="button" data-cq="${i}" style="text-align:left;padding:6px 9px;font:700 13px Barlow;border:2px solid #111;background:#fff;cursor:pointer">${o.text}</button>`).join('')}</div>
        <div id="cqFb" style="margin-top:5px;font-size:12.5px;font-weight:700;color:#dc2626"></div>
      </div>` : '';

      panelEl.innerHTML = `<div style="background:#f6f4ee;color:#111;border-bottom:2px solid #111;padding:11px 14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <b>⛓️ Multi-Zone Quest Chains &amp; 14 First-Lab Sticky Notes (${foundSet.size}/14 Found)</b>
          <button type="button" id="chClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Close</button>
        </div>
        ${chainMsg ? `<div style="padding:6px 9px;background:#dcfce7;border:1.5px solid #16a34a;font-size:12.5px;font-weight:700;color:#14532d;margin-bottom:8px">${chainMsg}</div>` : ''}
        ${quizHtml}
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:8px;margin-bottom:10px">${CHAINS.map(c => {
          const prog = s.chains[c.id] || 0;
          const needBiome = c.biomes[prog];
          const visitedOk = prog >= 3 || isDev || hasVisitedBiome(s, needBiome);
          return `<div style="border:2px solid #111;background:#fff;padding:8px 10px">
            <div style="display:flex;justify-content:space-between"><b>${c.name}</b><span style="font:800 11px ui-monospace,monospace;background:#111;color:#facc15;padding:2px 6px">${prog}/3</span></div>
            <ol style="margin:5px 0 6px 18px;font-size:12.5px">${c.steps.map((st, i) => `<li style="color:${i < prog ? '#16a34a' : '#27272a'};text-decoration:${i < prog ? 'line-through' : 'none'}">${st}</li>`).join('')}</ol>
            <div style="font-size:12px;font-weight:700;color:#7c3aed;margin-bottom:6px">${c.reward}</div>
            <button type="button" data-cadv="${c.id}" ${prog >= 3 || !visitedOk ? 'disabled' : ''} style="padding:4px 9px;font:700 12px Barlow;border:1.5px solid #111;background:${prog >= 3 ? '#dcfce7' : visitedOk ? '#fde047' : '#e5e7eb'};cursor:${prog >= 3 || !visitedOk ? 'default' : 'pointer'}">${prog >= 3 ? 'Chain Complete ✓' : visitedOk ? `Solve Step ${prog + 1} Check →` : `🔒 Explore ${needBiome.toUpperCase()} first`}</button>
          </div>`;
        }).join('')}</div>
        <details><summary style="font-weight:800;cursor:pointer;font-size:13px">📜 First-Lab Sticky Notes Archive (${foundSet.size}/14 uncovered)</summary>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:6px;margin-top:6px">${ALL_14_NOTES.map((n, idx) => {
            const unlocked = foundSet.has(idx + 1) || (s.chains.notes14 >= 3);
            return unlocked
              ? `<div style="background:#fef9c3;border:1px solid #ca8a04;padding:6px 8px;font-size:12px">${n}</div>`
              : `<div style="background:#e5e7eb;border:1px dashed #71717a;padding:6px 8px;font-size:12px;color:#52525b">🔒 Sticky Note #${idx + 1} — Explore <b>${NOTE_BIOMES[idx].toUpperCase()}</b> or buy a Footnote at the Book-Drop!</div>`;
          }).join('')}</div>
        </details>
      </div>`;

      const chCl = panelEl.querySelector('#chClose');
      if (chCl) chCl.onclick = () => { panelEl.hidden = true; };
      panelEl.querySelectorAll('[data-cadv]').forEach(b => b.onclick = () => {
        const c = CHAINS.find(x => x.id === b.dataset.cadv);
        if (!c) return;
        const prog = s.chains[c.id] || 0;
        if (prog >= 3) return;
        activeQuiz = { chain: c, step: prog, q: pickQs(c.sci, 1)[0] };
        draw();
      });
      panelEl.querySelectorAll('[data-cq]').forEach(b => b.onclick = () => {
        if (!activeQuiz) return;
        const picked = activeQuiz.q.opts[+b.dataset.cq];
        recordSpecQ(activeQuiz.q, !!(picked && picked.ok));
        if (picked && picked.ok) {
          const curS = load();
          const c = activeQuiz.chain;
          const next = Math.min(3, (curS.chains[c.id] || 0) + 1);
          curS.chains[c.id] = next;
          if (next >= 3 && c.unlockQuest && !curS.questsDone.includes(c.unlockQuest)) curS.questsDone.push(c.unlockQuest);
          save(curS);
          if (next >= 3 && typeof BL_SYS !== 'undefined') {
            const sciKey = c.sci === 'b' ? 'bio' : c.sci === 'c' ? 'chem' : 'phys';
            const aw = BL_SYS.award({ coins: 80, sci: sciKey, rep: 30, onceKey: 'chain:' + c.id, permanent: true });
            chainMsg = `🏆 ${c.name} COMPLETE! ${aw.ok ? `+${aw.coins}c & +${aw.rep} ${sciKey.toUpperCase()} Rep${aw.rankedUp || ''}!` : 'Reward already claimed!'}`;
          } else {
            chainMsg = `✓ Completed Step ${next}/3 of ${c.name}!`;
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
              const ex = new Set(activeQuiz.q.raw && activeQuiz.q.raw.id ? [activeQuiz.q.raw.id] : []);
              activeQuiz.q = pickQs(activeQuiz.chain.sci, 1, ex)[0];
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
    const isCandClass = s.activeClass === 'candidate';
    const isExoClass = s.activeClass === 'exo';
    const startHp = Math.max(1, (isDryPent ? 2 : 3) - (useAnhydrous ? 1 : 0) - (isWetBonus ? 1 : 0) - (isPrismClass ? 1 : 0));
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
        isWetBonus ? '⚡ Nervous Potassium (−1 HP)' : '',
        isPrismClass ? '🌈 Prism Striker (−1 HP)' : '',
        exoCharged ? '🔥 Exothermic Spike Ready (2× hit!)' : '',
        shieldLeft > 0 ? `🛡️ ${shieldLeft} Boss Shield${shieldLeft > 1 ? 's' : ''}` : ''
      ].filter(Boolean).join(' · ');
      panelEl.innerHTML = `<div style="background:#1c1917;color:#fff;border-bottom:2px solid #facc15;padding:12px 14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px">
          <b style="color:#facc15;font-size:16px">⚔️ ZONE BOSS: ${b.name}${buffs ? ` <span style="font-size:12px;color:#fde68a">(${buffs})</span>` : ''}</b>
          <button type="button" id="bsClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #facc15;background:#111;color:#fff;cursor:pointer">✕ Retreat</button>
        </div>
        <div style="font-size:13px;color:#e5e5e5;margin-bottom:8px">${b.mech} · <b>Boss HP:</b> ${'❤️'.repeat(Math.max(0, hp)) || '💀 DEFEATED!'}</div>
        ${done
          ? `<div style="padding:10px;background:#14532d;border:2px solid #22c55e;font-size:14px"><b>🏆 VICTORY!</b> You defeated ${b.name} — ${rewardNote || 'Victory recorded!'}</div>`
          : `<div style="font-size:14.5px;font-weight:700;margin-bottom:7px">${q.q}</div>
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
              const aw = BL_SYS.award({ coins: 85, sci: sciKey, rep: 45, onceKey: 'boss:' + bossId });
              rewardNote = aw.ok ? `+${aw.coins}c & +${aw.rep} ${sciKey.toUpperCase()} Rep${aw.rankedUp || ''}!` : 'Daily boss loot already claimed — respawns tomorrow!';
            }
            if (onUpdate) onUpdate();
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
            try { if (typeof BL !== 'undefined' && BL.uid && BL.saveMine) Promise.resolve(BL.saveMine({ health: ADV.S.health }, { healthDelta: -dmg, healthFloor: 1 })).catch(() => {}); } catch (e) {}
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
      const stages = ['1. M.A.R.V.-42 Reception', '2. Corridor of the Schism', '3. The Truth of Crumbmaw', '4. Five Continent Dilemmas'];
      let body = '';
      if (gateQuiz) {
        body = `<div style="border:2px solid #dc2626;background:#fff5f5;padding:10px 12px;margin-bottom:8px">
          <div style="font-size:13px;font-weight:800;color:#991b1b;margin-bottom:5px">🔐 M.A.R.V.-42 First-Lab Security Check (${(window.CBSCourse && CBSCourse.label) || 'Science (Double Award)'})</div>
          <div style="font-size:14px;font-weight:700;margin-bottom:7px">${gateQuiz.q}</div>
          <div style="display:grid;gap:5px">${gateQuiz.opts.map((o, i) => `<button type="button" data-flq="${i}" style="text-align:left;padding:6px 9px;font:700 13px Barlow;border:2px solid #111;background:#fff;cursor:pointer">${o.text}</button>`).join('')}</div>
          <div id="flqFb" style="margin-top:5px;font-size:12.5px;font-weight:700;color:#dc2626"></div>
        </div>`;
      } else if (st === 0) {
        body = `<p style="font-size:14px;margin-bottom:8px"><b>M.A.R.V.-42 (Brass CRT Terminal):</b> <i>"Oh, splendid. Someone finally answered the containment alarm. Only 1,000 years late. The Naturalists, Alchemists, Mechanists and Inspector Rote all stormed out mid-experiment during the Great Schism, slammed the lockdown lever, and left me down here watching the pressure gauges. Brain the size of a planet and I'm still checking visitor lanyards."</i></p>
          <button type="button" id="flNext" style="padding:6px 12px;font:800 13px Barlow;border:2px solid #111;background:#facc15;cursor:pointer">✍️ Sign Visitor's Book (Security Check) →</button>`;
      } else if (st === 1) {
        body = `<p style="font-size:14px;margin-bottom:8px">You descend into the exact moment the <b>Great Schism</b> froze time 1,000 years ago — past a lonely <b>Unattended Bunsen</b> still humming on its yellow safety flame, a shambling <b>Half-Finished Lab Report</b> muttering <i>"just blame human error"</i>, and a <b>Runaway Plasmid</b> rolling past the roaring geothermal Blast Door leading straight down to Cakeland's Underworld and <b>Magmaw's Ember Flats</b>!</p>
          ${canUnseal
            ? `<button type="button" id="flNext" style="padding:6px 12px;font:800 13px Barlow;border:2px solid #111;background:#facc15;cursor:pointer">🔓 Unseal the Underworld Blast Door (Security Check) →</button>`
            : `<div style="padding:8px 10px;background:#fee2e2;border:1.5px solid #dc2626;font-size:13px;font-weight:700;color:#7f1d1d">🔒 Blast Door Sealed! Reach Rank 2 in at least 2 Guilds (${rank2Guilds}/2) OR defeat 3 Zone Bosses (${(s.bossesDefeated || []).length}/3) to unlock Act 3!</div>`}`;
      } else if (st === 2) {
        body = `<p style="font-size:14px;margin-bottom:8px"><b>ARCHIMEDES CAKE'S FINAL LOG — THE TRUE NATURE OF CRUMBMAW:</b> M.A.R.V.-42 projects a flickering brass-green hologram of the continent's crust. <b>Crumbmaw was never baked and never built in a lab.</b> He is the last <b>Ancient Calorimetric Dragon</b> — a primordial deep-earth reptile (and tectonic cousin to Underworld's <b>Magmaw</b>) who evolved to feed on pure <b>chemical energy</b> instead of useless 0 kJ/g gold!</p>
          <p style="font-size:14px;margin-bottom:8px">A millennium ago, Professor Cake's ancestor <b>Archimedes Cake</b> forged an <b>Ancient Pact</b>: the First Lab's hearth kept Crumbmaw well-fed on high-calorie sponges and sourdough, and in return the dragon slept peacefully atop the subterranean pressure vent, acting as a living heat-sink keeping the Underworld and Containment Vessel calm. When the <b>Great Schism</b> ruptured the vessel and unleashed the <b>Great Spillage</b> (and the cloud of <b>Misconceptions</b> onto Cakeland Island!), Crumbmaw retreated north to Cold Store Hills. When he carried off Professor Cake in Act 1, he wasn't just hungry — he recognised the Cakelab scent, felt the Underworld Seal failing beneath his lair, and dragged the last Cake straight to his hoard to demand the Caretakers fix the Seal before he wakes in full fury!</p>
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
        (chosenCount >= 5 ? `<div style="padding:9px 11px;background:#dcfce7;border:2px solid #16a34a;font-size:13.5px"><b>🌟 ACT 3 FINALE COMPLETE — THE GREAT SCHISM HEALS!</b> ${finaleAwardMsg} Your 5 choices have reshaped Breadventure Land — Professor Cake, Granny Mycelia, Baron Von Beaker, Sir Isaac Pip, and even a quietly relieved Lord Rote raise a toast beside the Equilibrium Valley waterfall, while high atop Cold Store Hills, <b>Crumbmaw the Calorimetric Dragon</b> opens one amber eye in approval!</div>` : `<div style="font-size:12.5px;color:#52525b">Pick all 5 dilemmas (${chosenCount}/5 chosen) to lock your Act 3 Finale epilogue &amp; claim +150 coins!</div>`);
      }

      panelEl.innerHTML = `<div style="background:#f6f4ee;color:#111;border-bottom:2px solid #111;padding:12px 14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <b>🕳️ ACT 3 FINALE · The Buried First Lab (Beneath Lab City)</b>
          <button type="button" id="flClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Close</button>
        </div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px;font:800 11px Barlow;text-transform:uppercase">
          ${stages.map((lbl, i) => `<span style="padding:3px 7px;border:1.5px solid #111;background:${st === i ? '#facc15' : i < st ? '#dcfce7' : '#e5e7eb'}">${lbl}</span>`).join('')}
        </div>
        ${body}
      </div>`;

      const flCl = panelEl.querySelector('#flClose');
      if (flCl) flCl.onclick = () => { panelEl.hidden = true; };
      const nx = panelEl.querySelector('#flNext');
      if (nx) nx.onclick = () => {
        if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function' && !window.BL_EXP_CAN_ACT()) return;
        if (st < 2) { gateQuiz = pickQs('', 1)[0]; draw(); }
        else { const curS = load(); curS.firstLabStage = (curS.firstLabStage || 0) + 1; save(curS); draw(); if (onUpdate) onUpdate(); }
      };
      panelEl.querySelectorAll('[data-flq]').forEach(btn => btn.onclick = () => {
        if (!gateQuiz) return;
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
          <b style="color:#38bdf8;font-size:15.5px">👾 SOLO DEN: ${d.name}${glueLeft ? ' <span style="font-size:11.5px;color:#fde047">(🧴 Glue Stick Ready)</span>' : ''}</b>
          <button type="button" id="dnClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #38bdf8;background:#111;color:#fff;cursor:pointer">✕ Retreat</button>
        </div>
        <div style="font-size:13px;color:#e5e5e5;margin-bottom:8px">${d.mech} · <b>HP:</b> ${'💙'.repeat(Math.max(0, hp)) || '✓ CLEARED!'}</div>
        ${done
          ? `<div style="padding:9px;background:#14532d;border:2px solid #22c55e;font-size:13.5px"><b>✓ SOLO DEN CLEARED!</b> ${rewardNote}</div>`
          : `<div style="font-size:14px;font-weight:700;margin-bottom:7px">${q.q}</div>
             <div style="display:grid;gap:6px">${q.opts.map((opt, i) => `<button type="button" data-da="${i}" style="text-align:left;padding:7px 10px;font:700 13px Barlow;border:2px solid #52525b;background:#27272a;color:#fff;cursor:pointer">${opt.text}</button>`).join('')}</div>
             <div id="dnMsg" style="margin-top:6px;font-size:12.5px;font-weight:700;color:#fca5a5"></div>`}
      </div>`;
      const dnCl = panelEl.querySelector('#dnClose');
      if (dnCl) dnCl.onclick = () => { panelEl.hidden = true; };
      panelEl.querySelectorAll('[data-da]').forEach(btn => btn.onclick = () => {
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
    const sci = rm.npc.id === 'kevin' ? 'p' : 'c';
    const seenIds = new Set();
    let q = pickQs(sci, 1)[0];
    if (q.raw && q.raw.id) seenIds.add(q.raw.id);
    let done = false, outMsg = '';
    function draw() {
      panelEl.innerHTML = `<div style="background:#0f172a;color:#fff;border-bottom:2px solid #38bdf8;padding:11px 14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px">
          <b style="color:#38bdf8;font-size:15.5px">👣 ROAMING ENCOUNTER: ${rm.npc.name}</b>
          <button type="button" id="rmClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #38bdf8;background:#111;color:#fff;cursor:pointer">✕ Close</button>
        </div>
        <div style="font-size:13px;color:#cbd5e1;margin-bottom:8px">${rm.npc.desc}</div>
        ${done
          ? `<div style="padding:9px;background:#14532d;border:2px solid #22c55e;font-size:13.5px"><b>✓ ENCOUNTER COMPLETE!</b> ${outMsg}</div>`
          : `<div style="font-size:14px;font-weight:700;margin-bottom:7px">${q.q}</div>
             <div style="display:grid;gap:6px">${q.opts.map((o, i) => `<button type="button" data-ra="${i}" style="text-align:left;padding:7px 10px;font:700 13px Barlow;border:2px solid #475569;background:#1e293b;color:#fff;cursor:pointer">${o.text}</button>`).join('')}</div>
             <div id="rmFb" style="margin-top:6px;font-size:12.5px;font-weight:700;color:#fca5a5"></div>`}
      </div>`;
      const rmCl = panelEl.querySelector('#rmClose');
      if (rmCl) rmCl.onclick = () => { panelEl.hidden = true; };
      panelEl.querySelectorAll('[data-ra]').forEach(btn => btn.onclick = () => {
        const picked = q.opts[+btn.dataset.ra];
        recordSpecQ(q, !!(picked && picked.ok));
        if (picked && picked.ok) {
          done = true;
          if (typeof BL_SYS !== 'undefined') {
            const sciKey = sci === 'p' ? 'phys' : 'chem';
            const aw = BL_SYS.award({ coins: 35, sci: sciKey, rep: 20, onceKey: 'roam:' + rm.npc.id });
            outMsg = aw.ok ? `+${aw.coins}c & +${aw.rep} ${sciKey.toUpperCase()} Rep${aw.rankedUp || ''}!` : 'Already helped this roamer today — find them again tomorrow!';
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

  function openNoticeboard(board, panelEl, onUpdate) {
    if (!board || !panelEl) return;
    panelEl.hidden = false;
    let activeB = null, activeQ = null, msg = '';
    const seenIds = new Set();
    function draw() {
      const s = load();
      const quizBox = activeB && activeQ ? `<div style="border:2px solid #b45309;background:#fffbeb;padding:10px 12px;margin-bottom:8px">
        <div style="font-size:13px;font-weight:800;color:#92400e;margin-bottom:4px">📋 Bounty Check: ${activeB.title}</div>
        <div style="font-size:14px;font-weight:700;margin-bottom:6px">${activeQ.q}</div>
        <div style="display:grid;gap:5px">${activeQ.opts.map((o, i) => `<button type="button" data-nbq="${i}" style="text-align:left;padding:6px 9px;font:700 13px Barlow;border:2px solid #111;background:#fff;cursor:pointer">${o.text}</button>`).join('')}</div>
        <div id="nbFb" style="margin-top:5px;font-size:12.5px;font-weight:700;color:#dc2626"></div>
      </div>` : '';
      panelEl.innerHTML = `<div style="background:#fefce8;color:#111;border-bottom:2px solid #111;padding:11px 14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <b>📋 Weekly Noticeboard (${board.week} · Zero-Admin Auto-Rotation)</b>
          <button type="button" id="nbClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Close</button>
        </div>
        ${msg ? `<div style="padding:6px 9px;background:#dcfce7;border:1.5px solid #16a34a;font-size:12.5px;font-weight:700;color:#14532d;margin-bottom:8px">${msg}</div>` : ''}
        ${quizBox}
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px">${board.items.map((b, i) => {
          const wkKey = 'nb:' + board.week + ':' + b.id;
          const done = !!(s.claimedToday && s.claimedToday[wkKey]);
          return `<div style="border:1.5px solid #111;background:${done ? '#dcfce7' : '#fff'};padding:8px 10px">
            <b>${b.title}</b>
            <div style="font-size:12.5px;color:#52525b;margin:3px 0 5px">${b.desc}</div>
            <div style="font-size:12px;font-weight:700;color:#b45309;margin-bottom:6px">${b.reward}</div>
            <button type="button" data-nbs="${i}" ${done ? 'disabled' : ''} style="padding:4px 8px;font:700 12px Barlow;border:1.5px solid #111;background:${done ? '#16a34a' : '#fde047'};color:${done ? '#fff' : '#111'};cursor:${done ? 'default' : 'pointer'}">${done ? 'Claimed This Week ✓' : 'Accept Bounty →'}</button>
          </div>`;
        }).join('')}</div>
      </div>`;
      const nbCl = panelEl.querySelector('#nbClose');
      if (nbCl) nbCl.onclick = () => { panelEl.hidden = true; };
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
        const picked = activeQ.opts[+btn.dataset.nbq];
        recordSpecQ(activeQ, !!(picked && picked.ok));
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
    }
    draw();
  }

  return { CHAINS, ALL_14_NOTES, DILEMMAS, BOSS_INFO, DEN_INFO, load, save, openChains, openBoss, openDen, openRoamer, openFirstLab, openNoticeboard };
})();
