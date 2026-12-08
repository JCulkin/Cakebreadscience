/* Breadventure Land — Phase 4: Multi-Zone Quest Chains, Zone Boss Battles & Act 3 Finale (The Buried First Lab + 5 Dilemmas)
   100% Edexcel IGCSE Double Award (4SD0). Zero impact on live Act 1 / Chapter 2. */
const BL_END = (() => {
  const KEY = 'cbs.bv.exp.p4.v1';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const CHAINS = [
    {
      id: 'mailbag', name: 'Chain 1 · Barnaby\'s Missing Mailbag', reward: 'Unlocks Northern Syllabus Pigeon Perch + 80 coins!',
      steps: [
        'Lab City: Recover Barnaby\'s torn leather satchel behind the Breadventure Mall.',
        'Sublimation Crags: Catch 3 frost-covered letters drifting past the Overdue Annex.',
        'The Syllabus: Rescue the final stamped bundle from Exam Hall Annex B (The Resit Shed).'
      ]
    },
    {
      id: 'weights', name: 'Chain 2 · The Three Calibration Weights', reward: 'Opens Fault-Line Passage Shortcut + 80 coins!',
      steps: [
        'Clockwork Clockfields: Retrieve the 100 g brass weight from Tock\'s Pendulum Windmill.',
        'Magnetic Badlands: Unstick the 500 g iron weight from the cliff beside Scrap-Magnet Bernie.',
        'Prism Peaks: Balance the giant scales outside The Newtonians\' Rainbow Hall.'
      ]
    },
    {
      id: 'notes14', name: 'Chain 3 · The 14 First-Lab Sticky Notes', reward: 'Unlocks M.A.R.V.-42\'s Secret Archive + Master Historian Title!',
      steps: [
        'Collect Notes #1–5 across Ring 1 (Lab City, Equilibrium Valley, Fungal Woods, Shallows, Clockfields).',
        'Collect Notes #6–10 across Ring 2 (Old Mini Greenhouse, Osmosis Fjord, Alkali Flats, Static Hills, Sublimation).',
        'Collect Notes #11–14 across Ring 3 (Magnetic Badlands, Prism Peaks, Echo Canyons, The Syllabus).'
      ]
    }
  ];

  const ALL_14_NOTES = [
    '#1 Lab City: "Whoever tiled over the First Lab hatch with cobblestones, please tell me you left the key under the fountain."',
    '#2 Deep Fungal Woods: "Day 412: The sourdough starter is humming in B-flat again. Nobody eat it."',
    '#3 Equilibrium Valley: "Built the waterwheel in the gorge so we\'d have somewhere quiet when the Periodic League tests Group 1."',
    '#4 Osmosis Fjord: "Note to self: do NOT store pickled cucumbers next to pure freshwater tanks."',
    '#5 Old Mini Greenhouse: "Just a small terracotta herb box for the windowsill. Should never get bigger than 30 cm."',
    '#6 Sublimation Crags: "Left 4 kg of dry ice on the shelf. Came back after lunch. Shelf is empty. No puddle. Suspicious."',
    '#7 Clockfields: "Someone changed the pendulum length by 4 cm and now Tuesday is 11 minutes late."',
    '#8 Shallows: "Whoever knocked over the 50-litre carboy of copper(II) sulphate — please sweep it up before it rains."',
    '#9 Alkali Flats: "Reminder: lithium, sodium and potassium are NOT bath bombs."',
    '#10 Static Hills: "Kevin escaped his outer shell again. If found, please do not offer him a Noble Gas flatmate."',
    '#11 Prism Peaks: "The Rainbow Arch is strictly for dispersion experiments, NOT for showing off to the Compost Guild."',
    '#12 Magnetic Badlands: "Lost my favourite spanner near the basalt ridge. Also lost my compass. And my belt buckle."',
    '#13 Echo Canyons: "Note: the canyon now knows the speed of sound in air (340 m/s) and will judge you if you round it."',
    '#14 The Syllabus: "Crumbmaw wasn\'t a mistake. We baked him to sit on the Spillage seal if anything ever went wrong. Good boy."'
  ];

  const DILEMMAS = [
    { id: 'DIL-01', title: 'Clean the Shallows vs Power the Prism Beacon', a: 'Neutralise the Shallows (Compost & Periodic win)', b: 'Keep crystals to power the Prism Beacon (Newtonians win)' },
    { id: 'DIL-02', title: 'Return the Safety Manual vs Keep It for the Seal', a: 'Return the 1,000-year overdue Manual to the Librarian', b: 'Keep the diagrams to reinforce Crumbmaw\'s seal' },
    { id: 'DIL-03', title: 'Wake Crumbmaw vs Leave the Seal Plugged', a: 'Wake Crumbmaw & free Professor Cake immediately', b: 'Build a replacement lid first so the Spillage stays sealed' },
    { id: 'DIL-04', title: 'Lord Rote\'s Point About Lab Safety', a: 'Adopt Rote\'s sensible safety checks into all 3 Science Guilds', b: 'Dismantle The Crammer\'s Guild and turn Exam Hall into a library' },
    { id: 'DIL-05', title: 'Share the Forgotten Sourdough Starter or Keep It Wild?', a: 'Keep the Starter wild & solemn in the Cakelab Cellar', b: 'Share a tiny wild culture with Equilibrium Valley' }
  ];

  const BOSS_INFO = {
    mito: { name: 'The Misplaced Mitochondrion', sci: 'b', mech: 'Aggressively respires fallen logs & sandwiches into ATP — expose its oxygen limit (B2g)!' },
    stoma: { name: 'The Sunken Stoma', sci: 'b', mech: 'Inhales CO₂ and blasts high-pressure O₂ gusts — answer B2f photosynthesis & guard-cell questions!' },
    fluffington: { name: 'Sir Fluffington IV', sci: 'b', mech: 'Over-bred prize show-pigeon with immense dignity — outwit selective breeding (B5b)!' },
    timer90: { name: 'The 90-Minute Invigilator', sci: 'p', mech: 'Glides silently down exam aisles docking marks — show full working!' },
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
    margin: { name: 'The Margin Gremlin', sci: 'p', mech: 'Screeches furiously if your foot crosses within 2 cm of a hex edge.' }
  };

  function load() {
    if (typeof BL_SYS !== 'undefined' && BL_SYS.load) return BL_SYS.load();
    let s = { chains: { mailbag: 0, weights: 0, notes14: 0 }, bossesDefeated: [], firstLabStage: 0, dilemmas: {} };
    try { s = Object.assign(s, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
    return s;
  }
  function save(s) {
    if (typeof BL_SYS !== 'undefined' && BL_SYS.save) return BL_SYS.save(s);
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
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

  function pickQs(sci, n = 3) {
    const pool = (typeof QUESTIONS !== 'undefined' && Array.isArray(QUESTIONS))
      ? QUESTIONS.filter(q => !q.gen && !q.dg && Array.isArray(q.o) && q.o.length >= 2 && (!sci || (q.s || '').toLowerCase().startsWith(sci)))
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
    return chosen.slice(0, n).map(q => ({ q: q.q, opts: shuffleOpts(q.o), x: q.x || '' }));
  }

  function openChains(panelEl, onUpdate) {
    if (!panelEl) return;
    panelEl.hidden = false;
    const s = load();
    panelEl.innerHTML = `<div style="background:#f6f4ee;color:#111;border-bottom:2px solid #111;padding:11px 14px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <b>⛓️ Multi-Zone Quest Chains &amp; All 14 First-Lab Sticky Notes</b>
        <button type="button" id="chClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Close</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:8px;margin-bottom:10px">${CHAINS.map(c => {
        const prog = s.chains[c.id] || 0;
        return `<div style="border:2px solid #111;background:#fff;padding:8px 10px">
          <div style="display:flex;justify-content:space-between"><b>${c.name}</b><span style="font:800 11px ui-monospace,monospace;background:#111;color:#facc15;padding:2px 6px">${prog}/3</span></div>
          <ol style="margin:5px 0 6px 18px;font-size:12.5px">${c.steps.map((st, i) => `<li style="color:${i < prog ? '#16a34a' : '#27272a'};text-decoration:${i < prog ? 'line-through' : 'none'}">${st}</li>`).join('')}</ol>
          <div style="font-size:12px;font-weight:700;color:#7c3aed;margin-bottom:6px">${c.reward}</div>
          <button type="button" data-cadv="${c.id}" style="padding:4px 9px;font:700 12px Barlow;border:1.5px solid #111;background:${prog >= 3 ? '#dcfce7' : '#fde047'};cursor:pointer">${prog >= 3 ? 'Chain Complete ✓' : `Complete Step ${prog + 1} →`}</button>
        </div>`;
      }).join('')}</div>
      <details><summary style="font-weight:800;cursor:pointer;font-size:13px">📜 Read All 14 First-Lab Sticky Notes</summary>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:6px;margin-top:6px">${ALL_14_NOTES.map(n => `<div style="background:#fef9c3;border:1px solid #ca8a04;padding:6px 8px;font-size:12px">${n}</div>`).join('')}</div>
      </details>
    </div>`;
    panelEl.querySelector('#chClose').onclick = () => { panelEl.hidden = true; };
    panelEl.querySelectorAll('[data-cadv]').forEach(b => b.onclick = () => {
      const id = b.dataset.cadv; s.chains[id] = Math.min(3, (s.chains[id] || 0) + 1);
      save(s); openChains(panelEl, onUpdate); if (onUpdate) onUpdate();
    });
  }

  function openBoss(bossId, panelEl, onUpdate) {
    const b = BOSS_INFO[bossId]; if (!b || !panelEl) return;
    panelEl.hidden = false;
    const isDryPent = bossId === 'pentahydrate' && typeof BL_EXP !== 'undefined' && BL_EXP.dailyWeather().id === 'sun';
    const s = load(), qs = pickQs(b.sci, isDryPent ? 2 : 3);
    let hp = isDryPent ? 2 : 3, qi = 0;
    function draw() {
      const done = hp <= 0;
      const q = qs[qi % qs.length];
      panelEl.innerHTML = `<div style="background:#1c1917;color:#fff;border-bottom:2px solid #facc15;padding:12px 14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px">
          <b style="color:#facc15;font-size:16px">⚔️ ZONE BOSS: ${b.name}${isDryPent ? ' (☀️ Weakened — White Anhydrous Form!)' : ''}</b>
          <button type="button" id="bsClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #facc15;background:#111;color:#fff;cursor:pointer">✕ Retreat</button>
        </div>
        <div style="font-size:13px;color:#e5e5e5;margin-bottom:8px">${b.mech} · <b>Boss HP:</b> ${'❤️'.repeat(Math.max(0, hp)) || '💀 DEFEATED!'}</div>
        ${done
          ? `<div style="padding:10px;background:#14532d;border:2px solid #22c55e;font-size:14px"><b>🏆 VICTORY!</b> You defeated ${b.name} (+85 coins &amp; Guild Rank progress)!</div>`
          : `<div style="font-size:14.5px;font-weight:700;margin-bottom:7px">${q.q}</div>
             <div style="display:grid;gap:6px">${q.opts.map((opt, i) => `<button type="button" data-ba="${i}" style="text-align:left;padding:7px 10px;font:700 13px Barlow;border:2px solid #666;background:#292524;color:#fff;cursor:pointer">${opt.text}</button>`).join('')}</div>
             <div id="bsMsg" style="margin-top:6px;font-size:13px;font-weight:700;color:#fca5a5"></div>`}
      </div>`;
      panelEl.querySelector('#bsClose').onclick = () => { panelEl.hidden = true; };
      panelEl.querySelectorAll('[data-ba]').forEach(btn => btn.onclick = () => {
        const picked = q.opts[+btn.dataset.ba];
        if (picked && picked.ok) {
          hp--; qi++;
          if (hp <= 0) {
            if (!s.bossesDefeated.includes(bossId)) { s.bossesDefeated.push(bossId); save(s); }
            if (typeof BL_SYS !== 'undefined') {
              const sciKey = b.sci === 'b' ? 'bio' : b.sci === 'c' ? 'chem' : 'phys';
              BL_SYS.award({ coins: 85, sci: sciKey, rep: 45, onceKey: 'boss:' + bossId });
            }
            if (onUpdate) onUpdate();
          }
          draw();
        } else {
          const m = panelEl.querySelector('#bsMsg'); if (m) m.textContent = 'Blocked by the boss! Try again.' + (q.x ? ' Hint: ' + q.x.replace(/<[^>]+>/g, '') : '');
        }
      });
    }
    draw();
  }

  function openFirstLab(panelEl, onUpdate) {
    if (!panelEl) return;
    panelEl.hidden = false;
    const s = load();
    function draw() {
      const st = s.firstLabStage || 0;
      const stages = ['1. M.A.R.V.-42 Reception', '2. First-Lab Corridors', '3. Crumbmaw\'s Seal', '4. Faction Dilemmas'];
      let body = '';
      if (st === 0) {
        body = `<p style="font-size:14px;margin-bottom:8px"><b>M.A.R.V.-42 (Brass CRT Terminal):</b> <i>"Oh, splendid. Another visitor. Only 1,000 years late. Before you inspect the Cobblestone Leak or save the continent, please sign the Visitor's Book. Brain the size of a planet and I'm still checking lanyards."</i></p>
          <button type="button" id="flNext" style="padding:6px 12px;font:800 13px Barlow;border:2px solid #111;background:#facc15;cursor:pointer">✍️ Sign the 1,000-Year Visitor's Book →</button>`;
      } else if (st === 1) {
        body = `<p style="font-size:14px;margin-bottom:8px">You descend past glowing glassware, a lonely <b>Unattended Bunsen</b> still on its yellow safety flame, a shambling <b>Half-Finished Lab Report</b> begging you to write "human error", and a <b>Runaway Plasmid</b> rolling past the sealed Underworld blast door!</p>
          <button type="button" id="flNext" style="padding:6px 12px;font:800 13px Barlow;border:2px solid #111;background:#facc15;cursor:pointer">🔓 Unseal the Underworld Blast Door →</button>`;
      } else if (st === 2) {
        body = `<p style="font-size:14px;margin-bottom:8px"><b>THE TRUTH OF CRUMBMAW:</b> The Cobblestone Leak drains straight into the central First-Lab Seal — directly linked to Cakeland's Underworld! You discover Crumbmaw was baked right here as an overprotective guard dog, dragged the cracked lid up to Cakeland to sit on it safely, and snatched Professor Cake to <i>protect</i> him from Lord Rote while they repair it together!</p>
          <button type="button" id="flNext" style="padding:6px 12px;font:800 13px Barlow;border:2px solid #111;background:#facc15;cursor:pointer">⚖️ Choose Your Act 3 Faction Dilemmas →</button>`;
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
        (chosenCount >= 5 ? `<div style="padding:9px 11px;background:#dcfce7;border:2px solid #16a34a;font-size:13.5px"><b>🌟 ACT 3 FINALE COMPLETE!</b> Your 5 choices have reshaped Breadventure Land — Professor Cake, Granny Mycelia, Baron Von Beaker, Sir Isaac Pip, and even a slightly relieved Lord Rote toast your victory in Equilibrium Valley!</div>` : `<div style="font-size:12.5px;color:#52525b">Pick all 5 dilemmas (${chosenCount}/5 chosen) to lock your Act 3 Finale epilogue!</div>`);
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

      panelEl.querySelector('#flClose').onclick = () => { panelEl.hidden = true; };
      const nx = panelEl.querySelector('#flNext');
      if (nx) nx.onclick = () => { s.firstLabStage = st + 1; save(s); draw(); if (onUpdate) onUpdate(); };
      panelEl.querySelectorAll('[data-dil]').forEach(btn => btn.onclick = () => {
        s.dilemmas = s.dilemmas || {}; s.dilemmas[btn.dataset.dil] = btn.dataset.v;
        save(s); draw(); if (onUpdate) onUpdate();
      });
    }
    draw();
  }

  function openDen(denId, panelEl, onUpdate) {
    const d = DEN_INFO[denId]; if (!d || !panelEl) return;
    panelEl.hidden = false;
    const qs = pickQs(d.sci, 2);
    let hp = 2, qi = 0, rewardNote = '';
    function draw() {
      const done = hp <= 0, q = qs[qi % qs.length];
      panelEl.innerHTML = `<div style="background:#18181b;color:#fff;border-bottom:2px solid #38bdf8;padding:11px 14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px">
          <b style="color:#38bdf8;font-size:15.5px">👾 SOLO DEN: ${d.name}</b>
          <button type="button" id="dnClose" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #38bdf8;background:#111;color:#fff;cursor:pointer">✕ Retreat</button>
        </div>
        <div style="font-size:13px;color:#e5e5e5;margin-bottom:8px">${d.mech} · <b>HP:</b> ${'💙'.repeat(Math.max(0, hp)) || '✓ CLEARED!'}</div>
        ${done
          ? `<div style="padding:9px;background:#14532d;border:2px solid #22c55e;font-size:13.5px"><b>✓ SOLO DEN CLEARED!</b> ${rewardNote}</div>`
          : `<div style="font-size:14px;font-weight:700;margin-bottom:7px">${q.q}</div>
             <div style="display:grid;gap:6px">${q.opts.map((opt, i) => `<button type="button" data-da="${i}" style="text-align:left;padding:7px 10px;font:700 13px Barlow;border:2px solid #52525b;background:#27272a;color:#fff;cursor:pointer">${opt.text}</button>`).join('')}</div>
             <div id="dnMsg" style="margin-top:6px;font-size:12.5px;font-weight:700;color:#fca5a5"></div>`}
      </div>`;
      panelEl.querySelector('#dnClose').onclick = () => { panelEl.hidden = true; };
      panelEl.querySelectorAll('[data-da]').forEach(btn => btn.onclick = () => {
        const picked = q.opts[+btn.dataset.da];
        if (picked && picked.ok) {
          hp--; qi++;
          if (hp <= 0) {
            if (typeof BL_SYS !== 'undefined') {
              const sciKey = d.sci === 'b' ? 'bio' : d.sci === 'c' ? 'chem' : 'phys';
              const aw = BL_SYS.award({ coins: 25, sci: sciKey, rep: 15, onceKey: 'den:' + denId });
              rewardNote = aw.ok ? `+25c & +15 ${sciKey.toUpperCase()} Rep!${aw.rankedUp || ''}` : 'Already cleared today — respawns tomorrow!';
            }
            if (onUpdate) onUpdate();
          }
          draw();
        } else {
          const m = panelEl.querySelector('#dnMsg'); if (m) m.textContent = 'Missed! Try again.' + (q.x ? ' Hint: ' + q.x.replace(/<[^>]+>/g, '') : '');
        }
      });
    }
    draw();
  }

  return { CHAINS, ALL_14_NOTES, DILEMMAS, BOSS_INFO, DEN_INFO, load, save, openChains, openBoss, openDen, openFirstLab };
})();
