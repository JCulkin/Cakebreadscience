/* Breadventure Land — Phase 3: Dungeons v2 (3-Node Floors), 5 Zone Micro-Shops, Roadside Oddities & Sticky Notes
   100% Edexcel IGCSE Double Award (4SD0). Pulls live questions directly from window.QUESTIONS when available. */
const BL_DUN = (() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ==================== DUNGEONS V2 (3-NODE FLOOR LOOP) ==================== */
  const DUNGEONS = {
    seedvault: {
      id: 'seedvault', name: 'The Dormant Seed Vault', zone: 'Deep Fungal Woods', sci: 'b', reward: '+60 coins · Unlocks Underworld Shortcut 1!',
      unlockQuest: 'uw1',
      choice: {
        title: 'Node 2 · The Humid Control Console',
        prompt: 'A 1,000-year-old brass thermostat hums nervously. A sticky note on it reads: "DO NOT SET ABOVE 45 °C — ENZYMES GET DRAMATIC."',
        opts: [
          { lbl: 'Set to 25 °C & mist with pure water', out: 'Optimal germination conditions! A tray of glowing First-Lab oats pops open (+15 coins & +4 HP!).' },
          { lbl: 'Tap the glass politely and compliment its wiring', out: 'The console purrs and prints out First-Lab Sticky Note #2 (+10 coins!).' }
        ]
      }
    },
    terracotta: {
      id: 'terracotta', name: 'Shattered Terracotta Ruins', zone: 'The Old Mini Greenhouse', sci: 'b', reward: '+65 coins · Guard Cell Pass!',
      unlockQuest: 'terracotta',
      choice: {
        title: 'Node 2 · The Giant Plastic Label',
        prompt: 'You climb past a 40-foot faded plastic plant label reading "BASIL? (PLEASE WATER TUESDAYS)". Two exhausted guard cells are arguing beside a cracked pot.',
        opts: [
          { lbl: 'Angle a sunbeam onto the guard cells', out: 'They absorb water by osmosis, become turgid, and swing the stoma gate wide open (+20 coins!).' },
          { lbl: 'Offer them a sip from your canteen', out: 'They thank you profusely and point out a hidden shelf of Glucose Berries (+4 HP!).' }
        ]
      }
    },
    overdue: {
      id: 'overdue', name: 'The Overdue Annex', zone: 'Sublimation Crags', sci: 'c', reward: '+65 coins · Librarian Receipt!',
      unlockQuest: 'overdue',
      choice: {
        title: 'Node 2 · The Frozen Returns Slot',
        prompt: 'A solid block of dry ice is wedged in the library returns chute, sublimating straight into cold white mist.',
        opts: [
          { lbl: 'Wait patiently for it to sublime completely', out: 'No messy puddle left behind! A 1,000-year-old overdue slip floats out (+15 coins & Sticky Note #6!).' },
          { lbl: 'Gently warm the brass chute with a hand-warmer', out: 'The dry ice vanishes in a dramatic theatre-fog puff, revealing a spare Gold Star Sticker!' }
        ]
      }
    },
    resit: {
      id: 'resit', name: 'Exam Hall Annex B (The Resit Shed)', zone: 'The Syllabus', sci: 'p', reward: '+80 coins · Margin Pass!',
      unlockQuest: 'resit',
      choice: {
        title: 'Node 2 · The Squeaky Floorboard',
        prompt: 'A Silent Invigilator glides past row 4. A Rogue Highlighted Paragraph (every single word neon yellow) blocks the aisle.',
        opts: [
          { lbl: 'Show your working neatly on scrap paper', out: 'The Invigilator gives a microscopic nod of approval and steps aside (+20 coins!).' },
          { lbl: 'Tiptoe strictly 3 cm inside the pink margin', out: 'The Margin Gremlin has zero grounds to complain — you slip straight into the Vault!' }
        ]
      }
    },
    obsidian: {
      id: 'obsidian', name: 'Obsidian Smugglers\' Tunnel', zone: 'Crags ↔ The Syllabus', sci: 'c', reward: '+75 coins · Bypasses Gate 8 Turnstile!',
      unlockQuest: 'obsidian',
      choice: {
        title: 'Node 2 · The Smugglers\' Kettle',
        prompt: 'An antique copper lab tunnel bends under the Obsidian Wall. Someone left a thermos of suspiciously hot tea beside a sign: "NO CANDIDATE NUMBERS REQUIRED."',
        opts: [
          { lbl: 'Check the tunnel ventilation first', out: 'Smart lab safety! You spot a concealed lever that opens the northern exit hatch (+15 coins!).' },
          { lbl: 'Leave a polite thank-you note for the smugglers', out: 'You find 20 coins taped under the saucer and breeze through to the Vault!' }
        ]
      }
    },
    faultline: {
      id: 'faultline', name: 'The Fault-Line Passage', zone: 'Clockfields ↔ Prism Peaks', sci: 'p', reward: '+75 coins · Bypasses Gate 6 Granite Ridge!',
      unlockQuest: 'faultline',
      choice: {
        title: 'Node 2 · The Crystal Echo Chamber',
        prompt: 'A narrow shaft of white light hits a natural quartz prism hanging from the cave ceiling, splitting into a vivid spectrum across three doors.',
        opts: [
          { lbl: 'Follow the violet beam (most refracted!)', out: 'Correct! Violet slows down most in glass — the secret door clicks open (+20 coins!).' },
          { lbl: 'Follow the red beam (least refracted)', out: 'Leads to a small alcove with a spare brass gear (+10 coins) before looping back to the Vault!' }
        ]
      }
    },
    pneumatic: {
      id: 'pneumatic', name: 'First-Lab Pneumatic Tube', zone: 'Alkali Flats ↔ Echo Canyons', sci: 'c', reward: '+75 coins · Unlocks SE Tube Shortcut!',
      unlockQuest: 'pneumatic',
      choice: {
        title: 'Node 2 · The Jammed Brass Capsule',
        prompt: 'A 1,000-year-old brass message canister is wedged halfway down the tube, rattling with acoustic echoes from the canyon beyond.',
        opts: [
          { lbl: 'Release the pressure valve slowly', out: 'The canister pops loose with a crisp whoosh — inside is a vintage First-Lab stamp (+20 coins!).' },
          { lbl: 'Tap it gently with a rubber bung', out: 'It slides cleanly down the greased brass pipe, clearing the shortcut to Echo Canyons!' }
        ]
      }
    }
  };

  /* ==================== 5 WEIRD ZONE MICRO-SHOPS ==================== */
  const SHOPS = {
    sal: {
      name: 'Tide-Watcher Sal\'s Brine Barrel', zone: 'Osmosis Fjord', npc: 'Tide-Watcher Sal',
      line: '"You look a bit dilute today, kid. Fancy something concentrated?"',
      stock: [
        { name: 'Pure-Water Turgid Tonic', cost: 20, desc: 'Restores +8 HP by osmosis (B2d).' },
        { name: 'Salt-Spray Poncho Wax', cost: 30, desc: 'Protects forage from wilting on coastal tiles.' }
      ]
    },
    tock: {
      name: 'Tock\'s Steed Tuning Bench', zone: 'Clockwork Clockfields', npc: 'Tock the Horologist',
      line: '"Tick-tock! Every wonky shopping-trolley wheel is just a pendulum out of phase."',
      stock: [
        { name: 'Brass Bearing Grease', cost: 35, desc: '+1 bonus Steed move tomorrow.' },
        { name: 'Hooke\'s Calibration Spring', cost: 40, desc: 'Boosts Pogo & Space Hopper leap range.' }
      ]
    },
    bookdrop: {
      name: 'The Overdue Book-Drop', zone: 'Sublimation Crags', npc: 'The Librarian\'s Chute',
      line: '"Return one stray charm; receive something equally questionable."',
      stock: [
        { name: 'Mystery Pencil Case Charm', cost: 25, desc: 'Random revision buff for your next dungeon.' },
        { name: 'First-Lab Safety Footnote', cost: 20, desc: 'Reveals 1 clue toward the Buried First Lab.' }
      ]
    },
    kiln: {
      name: 'The Salt-Pan Kiln Forge', zone: 'Copper Sulphate Shallows', npc: 'Salty Pete',
      line: '"Keep your copper sulphate dry, friend, or the Pentahydrate\'ll have it!"',
      stock: [
        { name: 'Dehydrated Travel Rations', cost: 20, desc: 'Compact lunchbox snack (+6 HP).' },
        { name: 'Anhydrous Dust Pouch', cost: 30, desc: 'Weakens water-based bosses by 10%.' }
      ]
    },
    distilla: {
      name: 'Distilla\'s Fractional Espresso Café', zone: 'Shallows / Oil-Fields', npc: 'Distilla the Barista-Alchemist',
      line: '"Short-chain light roast at the top of the column; thick bitumen hot chocolate at the bottom!"',
      stock: [
        { name: 'Top-Fraction Espresso (C4b)', cost: 25, desc: '+4 Mana immediately — low boiling point, high energy!' },
        { name: 'Bitumen Mocha', cost: 30, desc: 'Slow-release +10% boss armour all night.' }
      ]
    }
  };

  /* ==================== INTERACTIVE ROADSIDE ODDITIES ==================== */
  const ODDITIES = {
    bench: {
      title: 'The Suspiciously Warm Bench',
      text: 'A stone bench outside Lab City radiating gentle heat. A brass plaque says: "High specific heat capacity. Still warm from last Tuesday."',
      opts: [
        { lbl: 'Sit for 5 minutes and absorb infrared', out: 'Delightfully cosy! You gain +2 Mana and feel oddly prepared for P4b.' },
        { lbl: 'Check underneath for dropped coins', out: 'You find 8 warm coins and a forgotten paperclip!' }
      ]
    },
    coatrack: {
      title: 'The Unclaimed Lab Coat Rack',
      text: 'A dusty coat stand outside Lab City Mall draped in 1,000-year-old white lab coats. Something crinkles in the left pocket.',
      opts: [
        { lbl: 'Rummage through the pockets', out: 'You pull out a vintage First-Lab receipt and +10 coins!' },
        { lbl: 'Check the name tags', out: 'Every single tag reads "A. CAKE (DO NOT BORROW)" — intriguing!' }
      ]
    },
    signpost: {
      title: 'The Slightly Tilted Signpost',
      text: 'Four wooden arrows pointing in four opposite directions, all carefully painted "PROBABLY NORTH."',
      opts: [
        { lbl: 'Spin it until it stops creaking', out: 'A hidden brass latch pops open inside the post — +12 coins!' },
        { lbl: 'Ignore it and trust your compass', out: 'Smart! You spot a clear shortcut path along the dry-ice ridge.' }
      ]
    },
    picnic: {
      title: 'The Floating Picnic',
      text: 'In the Upside-Down Orchard, a checkered cloth is pinned down with bricks while cucumber sandwiches hover peacefully two metres overhead.',
      opts: [
        { lbl: 'Jump and snag a floating sandwich', out: 'Crisp, gravity-defying, and delicious (+5 HP!).' },
        { lbl: 'Leave a coin on the cloth as payment', out: 'A floating apple drifts down into your pocket as a thank-you!' }
      ]
    },
    cart: {
      title: 'The Unlabelled Reagent Cart',
      text: 'Three suspiciously clear bottles sit on a wooden cart beside the Shallows road. Their labels dissolved in 1998.',
      opts: [
        { lbl: 'Dip a drop of Universal Indicator in Bottle B', out: 'Turns bright green — pure neutral water! Safe to drink (+5 HP & +10 coins!).' },
        { lbl: 'Politely wheel the cart off the road', out: 'Periodic League scouts thank you for good lab etiquette (+12 coins!).' }
      ]
    },
    echo: {
      title: 'The Pedantic Echo',
      text: 'You peer into a terracotta Echo Canyon crevice and say "Hello!" The canyon waits 1.2 seconds and replies: "Actually, at 340 m/s, that cliff is 204 metres away."',
      opts: [
        { lbl: 'Shout back "Distance = speed × time ÷ 2!"', out: 'The echo murmurs "Acceptable. Full marks." and rattles 10 coins down the ledge!' },
        { lbl: 'Whisper a terrible pun instead', out: 'The canyon groans for 4 full seconds, shaking loose a shiny pebble (+8 coins!).' }
      ]
    }
  };

  /* ==================== SAMPLE FIRST-LAB STICKY NOTES ==================== */
  const STICKY_NOTES = [
    '#1 (Lab City): "Whoever tiled over the First Lab hatch with cobblestones, please tell me you left the key under the fountain."',
    '#2 (Deep Fungal Woods): "Day 412: The sourdough starter is humming in B-flat again. Nobody eat it."',
    '#3 (Equilibrium Valley): "Built the waterwheel in the gorge so we\'d have somewhere quiet when the Periodic League tests Group 1."',
    '#4 (Osmosis Fjord): "Note to self: do NOT store pickled cucumbers next to pure freshwater tanks."',
    '#5 (The Old Mini Greenhouse): "Just a small terracotta herb box for the windowsill. Should never get bigger than 30 cm."',
    '#6 (Sublimation Crags): "Left 4 kg of dry ice on the shelf. Came back after lunch. Shelf is empty. No puddle. Suspicious."'
  ];

  function shuffleOpts(arr) {
    // In quiz/questions.js, q.o[0] is ALWAYS the correct answer — shuffle into { text, ok } pairs!
    const pairs = arr.map((text, i) => ({ text, ok: i === 0 }));
    for (let i = pairs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
    }
    return pairs;
  }

  function pickQuestions(sci, count = 2) {
    const pool = (typeof QUESTIONS !== 'undefined' && Array.isArray(QUESTIONS))
      ? QUESTIONS.filter(q => !q.gen && !q.dg && Array.isArray(q.o) && q.o.length >= 2 && (!sci || (q.s || '').toLowerCase().startsWith(sci)))
      : [];
    const chosen = [];
    if (pool.length >= count) {
      const copy = pool.slice();
      for (let i = 0; i < count; i++) chosen.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
    } else {
      chosen.push(
        { q: 'Which reagent turns blue-black in the presence of starch?', o: ['Iodine solution', 'Biuret reagent', 'Ethanol', 'Limewater'], x: 'Iodine turns blue-black with starch.' },
        { q: 'What is the unit of force in IGCSE Physics?', o: ['Newton (N)', 'Joule (J)', 'Watt (W)', 'Pascal (Pa)'], x: 'Force is measured in newtons (N).' }
      );
    }
    return chosen.slice(0, count).map(q => ({ q: q.q, opts: shuffleOpts(q.o), x: q.x || '' }));
  }

  function openDungeon(id, panelEl, onComplete) {
    const d = DUNGEONS[id]; if (!d || !panelEl) return;
    panelEl.hidden = false;
    const qs = pickQuestions(d.sci, 2);
    let step = 0, qIdx = 0, choiceOut = '';

    function draw() {
      const bar = `<div style="display:flex;gap:5px;margin-bottom:8px;font:800 11.5px Barlow;text-transform:uppercase">
        <span style="padding:3px 7px;border:1.5px solid #111;background:${step === 0 ? '#facc15' : '#dcfce7'}">1. Science Challenge</span>
        <span style="padding:3px 7px;border:1.5px solid #111;background:${step === 1 ? '#facc15' : step > 1 ? '#dcfce7' : '#e5e7eb'}">2. Weird Choice Room</span>
        <span style="padding:3px 7px;border:1.5px solid #111;background:${step === 2 ? '#facc15' : '#e5e7eb'}">3. Vault &amp; Shortcut</span>
      </div>`;
      let body = '';
      if (step === 0) {
        const q = qs[qIdx];
        body = `<div style="font-size:15px;font-weight:700;margin-bottom:8px">Q${qIdx + 1}/2: ${q.q}</div>
          <div style="display:grid;gap:6px">${q.opts.map((opt, i) => `<button type="button" data-ans="${i}" style="text-align:left;padding:7px 10px;font:700 13.5px Barlow;border:2px solid #111;background:#fff;cursor:pointer">${opt.text}</button>`).join('')}</div>
          <div id="dunFeedback" style="margin-top:6px;font-size:13px;font-weight:700"></div>`;
      } else if (step === 1) {
        body = `<div style="font-size:15px;font-weight:800;margin-bottom:4px">${d.choice.title}</div>
          <p style="font-size:13.5px;margin-bottom:8px">${d.choice.prompt}</p>
          <div style="display:grid;gap:6px">${d.choice.opts.map((o, i) => `<button type="button" data-ch="${i}" style="text-align:left;padding:7px 10px;font:700 13px Barlow;border:2px solid #111;background:#fffdf5;cursor:pointer">▸ ${o.lbl}</button>`).join('')}</div>`;
      } else {
        body = `<div style="padding:10px;background:#dcfce7;border:2px solid #16a34a;margin-bottom:8px">
          <b>🏆 DUNGEON CLEARED: ${d.name}!</b><div style="font-size:13.5px;margin-top:4px">${choiceOut}</div>
          <div style="font-size:13.5px;font-weight:800;color:#14532d;margin-top:6px">Reward: ${d.reward}</div>
        </div>
        <button type="button" id="dunDoneBtn" style="padding:6px 12px;font:800 13px Barlow;border:2px solid #111;background:#facc15;cursor:pointer">Claim &amp; Return to Map →</button>`;
      }

      panelEl.innerHTML = `<div style="background:#f6f4ee;color:#111;border-bottom:2px solid #111;padding:11px 14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <b>🚪 Dungeons v2 · ${d.name} (${d.zone})</b>
          <button type="button" id="dunCloseBtn" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Exit</button>
        </div>
        ${bar}${body}
      </div>`;

      panelEl.querySelector('#dunCloseBtn').onclick = () => { panelEl.hidden = true; };
      panelEl.querySelectorAll('[data-ans]').forEach(b => b.onclick = () => {
        const q = qs[qIdx], picked = q.opts[+b.dataset.ans];
        const fb = panelEl.querySelector('#dunFeedback');
        if (picked && picked.ok) {
          qIdx++;
          if (qIdx >= qs.length) { step = 1; draw(); } else draw();
        } else {
          if (fb) { fb.style.color = '#dc2626'; fb.textContent = 'Not quite — try another answer!' + (q.x ? ' Hint: ' + q.x.replace(/<[^>]+>/g, '') : ''); }
        }
      });
      panelEl.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => {
        choiceOut = d.choice.opts[+b.dataset.ch].out;
        step = 2;
        if (typeof BL_SYS !== 'undefined') {
          const st = BL_SYS.load();
          if (!st.questsDone.includes(d.unlockQuest)) { st.questsDone.push(d.unlockQuest); BL_SYS.save(st); }
          const sciKey = d.sci === 'b' ? 'bio' : d.sci === 'c' ? 'chem' : 'phys';
          const aw = BL_SYS.award({ coins: 60, sci: sciKey, rep: 25, onceKey: 'dun:' + d.id });
          if (aw.ok) choiceOut += ` (+60c & +25 ${sciKey.toUpperCase()} Rep${aw.rankedUp || ''})`;
          else choiceOut += ' (Daily dungeon reward already claimed!)';
        }
        draw();
        if (onComplete) onComplete(d);
      });
      const doneBtn = panelEl.querySelector('#dunDoneBtn');
      if (doneBtn) doneBtn.onclick = () => { panelEl.hidden = true; };
    }
    draw();
  }

  function openShop(id, panelEl, onUpdate) {
    const sh = SHOPS[id]; if (!sh || !panelEl) return;
    panelEl.hidden = false;
    panelEl.innerHTML = `<div style="background:#fffdf5;color:#111;border-bottom:2px solid #111;padding:11px 14px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
        <b>🛍️ ${sh.name} (${sh.zone})</b>
        <button type="button" id="shCloseBtn" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Close</button>
      </div>
      <div style="font-size:13px;font-style:italic;color:#52525b;margin-bottom:8px">${sh.npc}: ${sh.line}</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px">${sh.stock.map((it, i) => `
        <div style="border:1.5px solid #111;padding:7px 9px;background:#fff">
          <b>${it.name}</b> <span style="font-size:12px;color:#b45309;font-weight:800">${it.cost}c</span>
          <div style="font-size:12px;color:#52525b;margin:2px 0 6px">${it.desc}</div>
          <button type="button" data-buy="${i}" style="padding:4px 8px;font:700 12px Barlow;border:1.5px solid #111;background:#fde047;cursor:pointer">Buy (${it.cost}c)</button>
        </div>`).join('')}</div>
      <div id="shOut" style="margin-top:6px;font-size:13px;font-weight:700;color:#15803d"></div>
    </div>`;
    panelEl.querySelector('#shCloseBtn').onclick = () => { panelEl.hidden = true; };
    panelEl.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
      const it = sh.stock[+b.dataset.buy], out = panelEl.querySelector('#shOut');
      if (typeof BL_SYS !== 'undefined' && !BL_SYS.spendCoins(it.cost)) {
        out.style.color = '#dc2626';
        out.textContent = `Not enough coins! Need ${it.cost}c (you have ${BL_SYS.getCoins()}c).`;
        return;
      }
      out.style.color = '#15803d';
      out.textContent = `✓ Bought ${it.name} for ${it.cost}c! (${it.desc})`;
      if (onUpdate) onUpdate();
    });
  }

  function openOddity(id, panelEl, onUpdate) {
    const o = ODDITIES[id]; if (!o || !panelEl) return;
    panelEl.hidden = false;
    panelEl.innerHTML = `<div style="background:#fefce8;color:#111;border-bottom:2px solid #111;padding:11px 14px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px">
        <b>❓ Roadside Oddity · ${o.title}</b>
        <button type="button" id="odCloseBtn" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Close</button>
      </div>
      <p style="font-size:13.5px;margin-bottom:8px">${o.text}</p>
      <div style="display:grid;gap:6px">${o.opts.map((op, i) => `<button type="button" data-od="${i}" style="text-align:left;padding:6px 10px;font:700 13px Barlow;border:2px solid #111;background:#fff;cursor:pointer">▸ ${op.lbl}</button>`).join('')}</div>
      <div id="odOut" style="margin-top:8px;font-size:13.5px;font-weight:700;color:#14532d"></div>
    </div>`;
    panelEl.querySelector('#odCloseBtn').onclick = () => { panelEl.hidden = true; };
    panelEl.querySelectorAll('[data-od]').forEach(b => b.onclick = () => {
      const out = panelEl.querySelector('#odOut');
      let note = '';
      if (typeof BL_SYS !== 'undefined') {
        const aw = BL_SYS.award({ coins: 10, onceKey: 'odd:' + id });
        note = aw.ok ? ' (+10c added!)' : ' (Already claimed today!)';
      }
      out.textContent = '★ ' + o.opts[+b.dataset.od].out + note;
      if (onUpdate) onUpdate();
    });
  }

  function openNotes(panelEl) {
    if (!panelEl) return;
    panelEl.hidden = false;
    panelEl.innerHTML = `<div style="background:#f6f4ee;color:#111;border-bottom:2px solid #111;padding:11px 14px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <b>📜 First-Lab Sticky Notes &amp; Multi-Zone Quest Chains</b>
        <button type="button" id="ntCloseBtn" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Close</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:7px">
        ${STICKY_NOTES.map(n => `<div style="background:#fef9c3;border:1.5px solid #ca8a04;padding:7px 9px;font-size:12.5px">${n}</div>`).join('')}
      </div>
    </div>`;
    panelEl.querySelector('#ntCloseBtn').onclick = () => { panelEl.hidden = true; };
  }

  return { DUNGEONS, SHOPS, ODDITIES, STICKY_NOTES, openDungeon, openShop, openOddity, openNotes };
})();
