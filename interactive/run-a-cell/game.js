/* Cakebread Science — Run a Cell (8-Cycle IGCSE Biology Cell Manager)
   Turn-based engine, live animated organelle canvas, 4-kingdom dish comparison,
   and 3 embedded Edexcel IGCSE diagnostic checkpoints. */
(function () {
  'use strict';

  var D = window.CELL_DATA;
  if (!D) return;

  var ORDER = ['animal', 'plant', 'fungus', 'bacteria'];

  /* ═══════════════════════ STATE ═══════════════════════ */
  var S = {
    screen: 'pick', // pick | play | end
    playerId: null,
    cycleIdx: 0, // 0..7
    cells: {},
    activeTransport: false,
    buildsThisCycle: 0,
    maxBuildsPerCycle: 2,
    logs: [],
    stats: { qRight: 0, qTotal: 0, anaerobicCycles: 0, activeCycles: 0, storeUsed: 0 },
    pulseT: 0
  };

  /* ═══════════════════════ DOM REFS ═══════════════════════ */
  var screenPick = document.getElementById('screen-pick');
  var screenPlay = document.getElementById('screen-play');
  var screenEnd = document.getElementById('screen-end');
  var kGrid = document.getElementById('k-grid');

  var cNum = document.getElementById('c-num');
  var cBadge = document.getElementById('c-badge');
  var cSpec = document.getElementById('c-spec');
  var cTitle = document.getElementById('c-title');
  var cDesc = document.getElementById('c-desc');
  var cForecast = document.getElementById('c-forecast');

  var resStrip = document.getElementById('res-strip');
  var cellTitle = document.getElementById('cell-title');
  var cellWallTag = document.getElementById('cell-wall-tag');
  var envTags = document.getElementById('env-tags');
  var rivalsList = document.getElementById('rivals-list');

  var chkActive = document.getElementById('chk-active');
  var btnStore = document.getElementById('btn-store');
  var btnRelease = document.getElementById('btn-release');
  var buildsLeftEl = document.getElementById('builds-left');
  var upgradeList = document.getElementById('upgrade-list');
  var btnRunCycle = document.getElementById('btn-run-cycle');
  var logList = document.getElementById('log-list');

  var qModal = document.getElementById('q-modal');
  var qSpec = document.getElementById('q-spec');
  var qPrompt = document.getElementById('q-prompt');
  var qOpts = document.getElementById('q-opts');
  var qFb = document.getElementById('q-fb');
  var btnQContinue = document.getElementById('btn-q-continue');

  var endRank = document.getElementById('end-rank');
  var endTakeaways = document.getElementById('end-takeaways');
  var endHeadline = document.getElementById('end-headline');
  var endSub = document.getElementById('end-sub');

  var canvas = document.getElementById('cell-canvas');
  var ctx = canvas ? canvas.getContext('2d') : null;

  /* ═══════════════════════ HELPERS ═══════════════════════ */
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function cloneCell(id) {
    var k = D.KINGDOMS[id];
    var st = Object.assign({}, k.start);
    st.id = id;
    st.waterStatus = 'Balanced';
    return st;
  }

  function myCell() {
    return S.cells[S.playerId];
  }

  function currentCycle() {
    return D.CYCLES[Math.min(S.cycleIdx, D.CYCLES.length - 1)];
  }

  /* ═══════════════════════ PICK SCREEN ═══════════════════════ */
  function buildPickScreen() {
    kGrid.innerHTML = '';
    ORDER.forEach(function (id) {
      var k = D.KINGDOMS[id];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'k-card';
      btn.style.setProperty('--kc', k.color);
      btn.dataset.kingdom = id;
      btn.innerHTML =
        '<div class="k-bar" style="background:' + k.color + '"></div>' +
        '<div class="k-in">' +
          '<span class="k-group">' + esc(k.group) + '</span>' +
          '<div class="k-name" style="color:' + k.color + '">' + esc(k.name) + '</div>' +
          '<p>' + esc(k.summary) + '</p>' +
          '<ul class="k-facts">' +
            '<li><b>Cell wall:</b> ' + esc(k.wall) + '</li>' +
            '<li><b>Carbohydrate store:</b> ' + esc(k.storeName) + '</li>' +
            '<li><b>DNA &amp; energy:</b> ' + (k.hasNucleus ? 'Nucleus + Mitochondria' : 'Circular DNA + Plasmids (no nucleus/mitochondria)') + '</li>' +
          '</ul>' +
          '<div class="k-go">Run as ' + esc(k.short) + ' →</div>' +
        '</div>';
      btn.addEventListener('click', function () { startRun(id); });
      kGrid.appendChild(btn);
    });
  }

  function startRun(kingdomId) {
    S.playerId = kingdomId;
    S.cycleIdx = 0;
    S.activeTransport = false;
    S.buildsThisCycle = 0;
    S.cells = {};
    ORDER.forEach(function (id) { S.cells[id] = cloneCell(id); });
    S.logs = [{ cls: 'good', text: 'You are running a ' + D.KINGDOMS[kingdomId].name + '. Build organelles, manage glucose/ATP, and beat the other 3 cells over 8 cycles.' }];
    S.stats = { qRight: 0, qTotal: 0, anaerobicCycles: 0, activeCycles: 0, storeUsed: 0 };
    S.pulseT = 1;

    setScreen('play');
    renderPlayUI();
  }

  function setScreen(name) {
    S.screen = name;
    screenPick.classList.toggle('hidden', name !== 'pick');
    screenPlay.classList.toggle('hidden', name !== 'play');
    screenEnd.classList.toggle('hidden', name !== 'end');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /* ═══════════════════════ BIOLOGY CYCLE ENGINE ═══════════════════════ */
  function runBiologyStep(cell, cycle, useActive, isPlayer) {
    var k = D.KINGDOMS[cell.id];
    var log = [];

    // 1. Glucose gain (kingdom-specific IGCSE nutrition!)
    var gluIn = 0;
    if (cell.id === 'plant') {
      gluIn = Math.round(cell.chloro * 6.5 * cycle.light);
      if (cycle.light === 0) {
        log.push({ cls: 'warn', text: 'Darkness: photosynthesis stopped (+0 glucose). Release stored starch if needed!' });
      } else {
        log.push({ cls: 'good', text: 'Photosynthesis in ' + cell.chloro + ' chloroplasts: +' + gluIn + ' glucose.' });
      }
      // Magnesium uptake for chlorophyll
      var mgGain = Math.round(3 * cycle.extNitrates + (useActive ? 2 : 0));
      cell.magnesium += mgGain;
    } else if (cell.id === 'fungus') {
      var sap = Math.round((4 + cell.hyphae * 4.5) * cycle.extOrganic);
      var diffG = Math.round(3 * cycle.extGlucose);
      gluIn = sap + diffG;
      log.push({ cls: 'good', text: 'Saprotrophic nutrition (secreted digestive enzymes): +' + gluIn + ' glucose.' });
    } else if (cell.id === 'animal') {
      gluIn = Math.round(13.5 * cycle.extGlucose + 2.5 * cycle.extOrganic);
      log.push({ cls: 'good', text: 'Diffusion & absorption of dissolved glucose across membrane: +' + gluIn + ' glucose.' });
    } else {
      // Bacterium: high SA:V absorption + plasmid boost
      gluIn = Math.round(10.5 * cycle.extGlucose + cell.plasmids * 1.5);
      log.push({ cls: 'good', text: 'Fast glucose uptake across bacterial cell surface: +' + gluIn + ' glucose.' });
    }
    cell.glucose += gluIn;

    // 2. Nitrate ion uptake (Diffusion vs Active Transport)
    var nitPassive = Math.round(7 * cycle.extNitrates);
    var nitActive = 0;
    if (useActive) {
      if (cell.atp >= 3) {
        cell.atp -= 3;
        nitActive = 5 + cell.pumps * 3;
        var extraGlu = cell.id === 'plant' ? 0 : (1 + cell.pumps);
        cell.glucose += extraGlu;
        if (isPlayer) S.stats.activeCycles++;
        log.push({ cls: 'good', text: 'Active transport (-3 ATP): pumped +' + nitActive + ' nitrate ions' + (extraGlu ? ' & +' + extraGlu + ' glucose' : '') + ' against the gradient.' });
      } else {
        log.push({ cls: 'warn', text: 'Not enough ATP for active transport! Only passive diffusion occurred.' });
      }
    }
    cell.nitrates += nitPassive + nitActive;
    if (!useActive && cycle.extNitrates < 0.4) {
      log.push({ cls: 'warn', text: 'Outside nitrates are low — diffusion only gave +' + nitPassive + ' nitrates. Active transport needs ATP!' });
    }

    // 3. Respiration (Aerobic vs Anaerobic)
    var desiredBurn = k.hasMito
      ? Math.round(2 + cell.mito * 2.4)
      : Math.round(3 + cell.plasmids * 1.4);
    var burnTotal = Math.min(cell.glucose, desiredBurn);
    var aeroBurn = Math.round(burnTotal * cycle.oxygen);
    var anaeroBurn = burnTotal - aeroBurn;

    var atpGain = 0;
    if (aeroBurn > 0) {
      atpGain += Math.round(aeroBurn * (k.hasMito ? 3.2 : 2.6));
    }
    if (anaeroBurn > 0) {
      atpGain += Math.max(1, Math.round(anaeroBurn * 0.75));
      if (isPlayer) S.stats.anaerobicCycles++;
    }
    cell.glucose -= burnTotal;
    cell.atp += atpGain;

    if (cycle.oxygen < 0.5) {
      var waste = cell.id === 'animal' ? 'lactic acid' : 'ethanol & CO₂';
      var stress = Math.min(cell.protein, 4);
      cell.protein = Math.max(0, cell.protein - stress);
      log.push({ cls: 'warn', text: 'Low O₂ → anaerobic respiration: burned ' + burnTotal + ' glucose for only +' + atpGain + ' ATP (' + waste + ' stress: -' + stress + ' growth).' });
    } else if (burnTotal > 0) {
      log.push({ cls: 'good', text: 'Aerobic respiration (' + (k.hasMito ? 'mitochondria' : 'cytoplasm') + '): -' + burnTotal + ' glucose → +' + atpGain + ' ATP.' });
    } else {
      log.push({ cls: 'warn', text: 'No glucose left to respire! ATP output dropped to 0.' });
    }

    // 4. Osmosis & Cell Wall / Vacuole Effect
    if (cycle.waterMode === 'dilute') {
      if (cell.id === 'animal') {
        cell.waterStatus = 'Swollen (no wall!)';
        if (cell.atp >= 4) {
          cell.atp -= 4;
          log.push({ cls: 'warn', text: 'Osmosis into wall-less animal cell! Spent 4 ATP pumping ions to avoid bursting.' });
        } else {
          cell.protein = Math.max(0, cell.protein - 6);
          log.push({ cls: 'warn', text: 'Osmosis into wall-less animal cell caused swelling damage (-6 growth).' });
        }
      } else {
        cell.waterStatus = 'Turgid (firm)';
        var bonus = cell.id === 'plant' ? (2 + cell.vacuole) : 2;
        cell.protein += bonus;
        log.push({ cls: 'good', text: 'Osmosis into cell: ' + k.wall.toLowerCase() + ' prevented bursting → cell turgid (+' + bonus + ' growth).' });
      }
    } else if (cycle.waterMode === 'concentrated') {
      cell.waterStatus = 'Losing water';
      var pen = cell.id === 'plant' ? Math.max(1, 5 - cell.vacuole * 2) : 4;
      cell.protein = Math.max(0, cell.protein - pen);
      log.push({ cls: 'warn', text: 'Osmosis out of cell into salty solution: water lost (-' + pen + ' growth' + (cell.id === 'plant' ? ', cushioned by permanent vacuole' : '') + ').' });
    } else {
      cell.waterStatus = 'Balanced';
    }

    // 5. Protein Synthesis at Ribosomes (Growth = Score!)
    var maxUnits = cell.ribosomes * 2;
    var units = Math.min(maxUnits, Math.floor(cell.glucose / 1), Math.floor(cell.nitrates / 1.5), Math.floor(cell.atp / 1.5));
    if (units > 0) {
      var gUse = units;
      var nUse = Math.ceil(units * 1.5);
      var aUse = Math.ceil(units * 1.5);
      cell.glucose = Math.max(0, cell.glucose - gUse);
      cell.nitrates = Math.max(0, cell.nitrates - nUse);
      cell.atp = Math.max(0, cell.atp - aUse);
      var pGain = units * 4;
      cell.protein += pGain;
      log.push({ cls: 'good', text: 'Ribosomes (protein synthesis): +' + pGain + ' Protein (used ' + gUse + ' glucose, ' + nUse + ' nitrates, ' + aUse + ' ATP).' });
    } else {
      log.push({ cls: 'warn', text: 'Ribosomes stalled — missing glucose, nitrate ions, or ATP for protein synthesis.' });
    }

    return log;
  }

  // Sensible IGCSE AI decisions for the 3 non-player cells on the dish
  function runAiTurn(cell, cycle, nextCycle) {
    // Store starch/glycogen before darkness or low food; release when low on glucose
    if (nextCycle && nextCycle.light === 0 && cell.id === 'plant' && cell.glucose >= 10) {
      cell.glucose -= 8;
      cell.store += 8;
    }
    if (cell.glucose < 8 && cell.store >= 4) {
      var rel = Math.min(cell.store, 8);
      cell.store -= rel;
      cell.glucose += rel;
    }

    // Try 1 sensible organelle upgrade if affordable
    var prefs = {
      animal: ['ribosome', 'mito', 'pumps'],
      plant: ['chloro', 'ribosome', 'vacuole', 'mito'],
      fungus: ['hyphae', 'ribosome', 'mito'],
      bacteria: ['plasmids', 'ribosome', 'pumps']
    }[cell.id];

    for (var i = 0; i < prefs.length; i++) {
      var upg = D.UPGRADES.find(function (u) { return u.id === prefs[i]; });
      if (!upg) continue;
      if (cell[upg.key] >= upg.max) continue;
      if (cell.atp >= upg.costAtp + 5 && cell.protein >= upg.costProtein + 8 && cell.magnesium >= upg.costMg) {
        cell.atp -= upg.costAtp;
        cell.protein -= upg.costProtein;
        cell.magnesium -= upg.costMg;
        cell[upg.key] += 1;
        break;
      }
    }

    var useActive = (cycle.extNitrates < 0.45 || cell.nitrates < 5) && cell.atp >= 6;
    runBiologyStep(cell, cycle, useActive, false);
  }

  /* ═══════════════════════ PLAYER ACTIONS ═══════════════════════ */
  function buyUpgrade(upgId) {
    var cell = myCell();
    var upg = D.UPGRADES.find(function (u) { return u.id === upgId; });
    if (!cell || !upg) return;
    if (S.buildsThisCycle >= S.maxBuildsPerCycle) return;
    if (upg.allowed.indexOf(cell.id) === -1) return;
    if (cell[upg.key] >= upg.max) return;
    if (cell.atp < upg.costAtp || cell.protein < upg.costProtein || cell.magnesium < upg.costMg) return;

    cell.atp -= upg.costAtp;
    cell.protein -= upg.costProtein;
    cell.magnesium -= upg.costMg;
    cell[upg.key] += 1;
    S.buildsThisCycle += 1;
    S.pulseT = 1;

    S.logs.unshift({ cls: 'good', text: 'Built: ' + upg.name + ' (now level ' + cell[upg.key] + ').' });
    renderPlayUI();
  }

  btnStore.addEventListener('click', function () {
    var cell = myCell();
    if (!cell || cell.glucose < 4) return;
    cell.glucose -= 4;
    cell.store += 4;
    S.pulseT = 0.6;
    renderPlayUI();
  });

  btnRelease.addEventListener('click', function () {
    var cell = myCell();
    if (!cell || cell.store < 4) return;
    cell.store -= 4;
    cell.glucose += 4;
    S.stats.storeUsed += 4;
    S.pulseT = 0.6;
    renderPlayUI();
  });

  chkActive.addEventListener('change', function () {
    S.activeTransport = chkActive.checked;
  });

  btnRunCycle.addEventListener('click', function () {
    var cycle = currentCycle();
    var nextCycle = D.CYCLES[S.cycleIdx + 1] || null;
    var pCell = myCell();

    var playerLog = runBiologyStep(pCell, cycle, S.activeTransport, true);
    ORDER.forEach(function (id) {
      if (id !== S.playerId) runAiTurn(S.cells[id], cycle, nextCycle);
    });

    S.logs = playerLog;
    S.buildsThisCycle = 0;
    S.pulseT = 1;

    var completedCycleNum = cycle.n;
    var cp = D.CHECKPOINTS[completedCycleNum];
    S.cycleIdx += 1;

    if (cp) {
      renderPlayUI();
      openCheckpoint(cp);
    } else if (S.cycleIdx >= D.CYCLES.length) {
      showEndDebrief();
    } else {
      renderPlayUI();
    }
  });

  /* ═══════════════════════ EMBEDDED IGCSE CHECKPOINT ═══════════════════════ */
  function openCheckpoint(cp) {
    S.stats.qTotal += 1;
    qSpec.textContent = 'IGCSE Checkpoint · Edexcel ' + cp.spec;
    qPrompt.textContent = cp.q;
    qFb.classList.add('hidden');
    qFb.classList.remove('bad');
    btnQContinue.classList.add('hidden');

    // Shuffle display order deterministically per question while tracking correct index
    var idxs = cp.opts.map(function (_, i) { return i; });
    for (var i = idxs.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = idxs[i]; idxs[i] = idxs[j]; idxs[j] = t;
    }

    qOpts.innerHTML = '';
    idxs.forEach(function (origIdx) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'q-opt';
      b.textContent = cp.opts[origIdx];
      b.dataset.orig = origIdx;
      b.addEventListener('click', function () {
        var right = origIdx === cp.answer;
        qOpts.querySelectorAll('.q-opt').forEach(function (btn) {
          btn.disabled = true;
          if (parseInt(btn.dataset.orig, 10) === cp.answer) btn.classList.add('right');
        });
        if (right) {
          S.stats.qRight += 1;
          var c = myCell();
          c.atp += 5;
          c.protein += 4;
          qFb.innerHTML = '<b>Correct! (+5 ATP, +4 Protein)</b> ' + esc(cp.explain);
          qFb.classList.remove('bad');
        } else {
          b.classList.add('wrong');
          qFb.innerHTML = '<b>Not quite.</b> ' + esc(cp.explain);
          qFb.classList.add('bad');
        }
        qFb.classList.remove('hidden');
        btnQContinue.classList.remove('hidden');
        renderPlayUI();
      });
      qOpts.appendChild(b);
    });

    qModal.classList.remove('hidden');
  }

  btnQContinue.addEventListener('click', function () {
    qModal.classList.add('hidden');
    if (S.cycleIdx >= D.CYCLES.length) {
      showEndDebrief();
    } else {
      renderPlayUI();
    }
  });

  /* ═══════════════════════ RENDER PLAY UI ═══════════════════════ */
  function renderPlayUI() {
    var cell = myCell();
    var k = D.KINGDOMS[S.playerId];
    var cycle = currentCycle();
    var nextCycle = D.CYCLES[S.cycleIdx + 1] || null;

    cNum.textContent = 'Cycle ' + Math.min(S.cycleIdx + 1, D.CYCLES.length) + ' of ' + D.CYCLES.length;
    cBadge.textContent = cycle.badge;
    cSpec.textContent = 'Edexcel ' + cycle.spec;
    cTitle.textContent = cycle.title;
    cDesc.textContent = cycle.desc;

    if (nextCycle) {
      cForecast.innerHTML = '<small>Next cycle forecast</small><b>' + esc(nextCycle.title) + '</b> — ' + esc(nextCycle.badge);
    } else {
      cForecast.innerHTML = '<small>Final cycle</small><b>Dish tally after this turn!</b>';
    }

    cellTitle.textContent = k.name + ' (' + k.group + ')';
    cellTitle.style.color = k.color;
    cellWallTag.textContent = 'Wall: ' + k.wall + ' · Water: ' + cell.waterStatus;

    // Environment badges on canvas
    envTags.innerHTML =
      '<span class="env-tag">Light: ' + (cycle.light === 0 ? 'DARK (0%)' : Math.round(cycle.light * 100) + '%') + '</span>' +
      '<span class="env-tag">O₂: ' + (cycle.oxygen < 0.5 ? 'LOW' : 'High') + '</span>' +
      '<span class="env-tag">Outside nitrates: ' + (cycle.extNitrates < 0.4 ? 'LOW (use active transport)' : 'Good') + '</span>' +
      '<span class="env-tag">Water: ' + (cycle.waterMode === 'dilute' ? 'Dilute (osmosis IN)' : cycle.waterMode === 'concentrated' ? 'Salty (osmosis OUT)' : 'Balanced') + '</span>';

    // Resource cards
    var cards = [
      { label: 'Protein (Growth)', val: cell.protein, sub: 'Your main score', cls: 'score-card' },
      { label: 'ATP (Energy)', val: cell.atp, sub: 'From respiration', cls: '' },
      { label: 'Glucose (Fuel)', val: cell.glucose, sub: k.storeName + ' store: ' + cell.store, cls: '' },
      { label: 'Nitrate ions', val: cell.nitrates, sub: 'Needed for protein', cls: '' }
    ];
    if (cell.id === 'plant') {
      cards.push({ label: 'Magnesium ions', val: cell.magnesium, sub: 'Needed for chlorophyll', cls: '' });
    }
    resStrip.innerHTML = cards.map(function (c) {
      return '<div class="res-card ' + c.cls + '"><small>' + esc(c.label) + '</small><div class="val">' + c.val + '</div><div class="sub">' + esc(c.sub) + '</div></div>';
    }).join('');

    // Store / release buttons
    btnStore.textContent = 'Store 4 glucose → ' + k.storeName;
    btnStore.disabled = cell.glucose < 4;
    btnRelease.textContent = 'Release 4 ' + k.storeName + ' → glucose';
    btnRelease.disabled = cell.store < 4;
    chkActive.checked = S.activeTransport;
    buildsLeftEl.textContent = (S.maxBuildsPerCycle - S.buildsThisCycle) + ' builds left this cycle';

    // Organelle upgrades list (show allowed + explicitly show why off-kingdom organelles are locked!)
    upgradeList.innerHTML = '';
    D.UPGRADES.forEach(function (u) {
      var allowed = u.allowed.indexOf(cell.id) !== -1;
      // Show all universal upgrades + own kingdom upgrades + key contrast locks (Mitochondria for Bacteria, Chloroplasts for non-Plants)
      if (!allowed && u.id !== 'mito' && u.id !== 'chloro') return;

      var lvl = cell[u.key] || 0;
      var maxed = lvl >= u.max;
      var canAfford = allowed && !maxed && S.buildsThisCycle < S.maxBuildsPerCycle &&
        cell.atp >= u.costAtp && cell.protein >= u.costProtein && cell.magnesium >= u.costMg;

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'upg-btn';
      btn.disabled = !canAfford;

      var costStr = 'Cost: ' + u.costAtp + ' ATP · ' + u.costProtein + ' Protein' + (u.costMg ? ' · ' + u.costMg + ' Mg²⁺' : '');
      btn.innerHTML =
        '<div class="upg-top">' +
          '<span class="upg-name">' + esc(u.name) + ' <small style="color:#555;font-weight:600">(' + esc(u.spec) + ')</small></span>' +
          '<span class="upg-lvl">' + (allowed ? (lvl + ' / ' + u.max) : 'Not in ' + k.short) + '</span>' +
        '</div>' +
        '<div class="upg-desc">' + esc(u.desc) + '</div>' +
        (allowed
          ? '<div class="upg-cost">' + (maxed ? 'Max level reached' : esc(costStr)) + '</div>'
          : '<div class="upg-lock">' + esc(u.lockedReason) + '</div>');

      if (allowed) {
        btn.addEventListener('click', function () { buyUpgrade(u.id); });
      }
      upgradeList.appendChild(btn);
    });

    btnRunCycle.textContent = S.cycleIdx >= D.CYCLES.length - 1
      ? 'Run final cycle (8 of 8) →'
      : 'Run cycle ' + (S.cycleIdx + 1) + ' →';

    // 4-cell dish comparison bars
    var maxP = Math.max(40, Math.max.apply(null, ORDER.map(function (id) { return S.cells[id].protein; })));
    rivalsList.innerHTML = ORDER.map(function (id) {
      var c = S.cells[id];
      var kd = D.KINGDOMS[id];
      var pct = Math.min(100, Math.round((c.protein / maxP) * 100));
      var me = id === S.playerId;
      return '<div class="rival-row' + (me ? ' me' : '') + '">' +
        '<div class="rival-name"><span class="rival-dot" style="background:' + kd.color + '"></span>' + esc(kd.short) + (me ? ' (You)' : '') + '</div>' +
        '<div class="rival-track"><div class="rival-fill" style="width:' + pct + '%;background:' + kd.color + '"></div></div>' +
        '<div class="rival-val">' + c.protein + ' pt</div>' +
      '</div>';
    }).join('');

    // Cycle log
    logList.innerHTML = S.logs.map(function (item) {
      return '<li class="' + esc(item.cls) + '">' + esc(item.text) + '</li>';
    }).join('');
  }

  /* ═══════════════════════ END DEBRIEF SCREEN ═══════════════════════ */
  function showEndDebrief() {
    setScreen('end');
    var ranked = ORDER.slice().sort(function (a, b) { return S.cells[b].protein - S.cells[a].protein; });
    var place = ranked.indexOf(S.playerId) + 1;
    var k = D.KINGDOMS[S.playerId];
    var suffix = place === 1 ? 'st' : place === 2 ? 'nd' : place === 3 ? 'rd' : 'th';

    endHeadline.textContent = 'Finished ' + place + suffix + ' on the dish (' + myCell().protein + ' Protein)';
    endSub.textContent = 'You ran a ' + k.name + ' across all 8 cycles and answered ' + S.stats.qRight + ' / ' + S.stats.qTotal + ' IGCSE checkpoints correctly.';

    var maxP = Math.max(40, S.cells[ranked[0]].protein);
    endRank.innerHTML = ranked.map(function (id, idx) {
      var c = S.cells[id];
      var kd = D.KINGDOMS[id];
      var pct = Math.round((c.protein / maxP) * 100);
      var me = id === S.playerId;
      return '<div class="rival-row' + (me ? ' me' : '') + '">' +
        '<div class="rival-name"><b>#' + (idx + 1) + '</b> <span class="rival-dot" style="background:' + kd.color + '"></span>' + esc(kd.short) + (me ? ' (You)' : '') + '</div>' +
        '<div class="rival-track"><div class="rival-fill" style="width:' + pct + '%;background:' + kd.color + '"></div></div>' +
        '<div class="rival-val">' + c.protein + ' pt</div>' +
      '</div>';
    }).join('');

    var takeaways = [
      '<b>Organelle jobs (B2.3):</b> Ribosomes built your Protein (growth) from glucose + nitrate ions + ATP; ' + (k.hasMito ? 'mitochondria released most of your ATP by aerobic respiration.' : 'bacteria lack mitochondria and a nucleus, respiring in the cytoplasm using circular DNA and plasmids.'),
      '<b>Active transport &amp; osmosis (B2.15):</b> Pulling scarce nitrate ions against a concentration gradient required <b>ATP</b> (' + S.stats.activeCycles + ' cycles used). In dilute and salty water, water moved passively by <b>osmosis</b> — cell walls prevented bursting and kept walled cells turgid.',
      '<b>Kingdom differences (B1.2–1.3):</b> Plants photosynthesise in chloroplasts (needing light + magnesium ions) and store <b>starch</b>; Fungi use <b>saprotrophic nutrition</b> (secreting extracellular digestive enzymes) and have <b>chitin</b> cell walls; Animals have no cell wall and store <b>glycogen</b>.'
    ];
    endTakeaways.innerHTML = takeaways.map(function (t) { return '<li>' + t + '</li>'; }).join('');
  }

  document.getElementById('btn-replay-same').addEventListener('click', function () {
    startRun(S.playerId || 'plant');
  });
  document.getElementById('btn-pick-other').addEventListener('click', function () {
    setScreen('pick');
  });

  /* ═══════════════════════ LIVE CELL CANVAS RENDERER ═══════════════════════ */
  function drawCellCanvas(t) {
    if (!ctx || S.screen !== 'play' || !S.playerId) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }

    var w = rect.width, h = rect.height;
    ctx.save();
    ctx.scale(dpr, dpr);

    var cell = myCell();
    var k = D.KINGDOMS[cell.id];
    var cycle = currentCycle();

    // 1. Background dish tint matching environment (bright vs darkness vs dilute vs salty)
    var bg = cycle.light === 0 ? '#09101c' : (cycle.waterMode === 'dilute' ? '#0e2436' : (cycle.waterMode === 'concentrated' ? '#241c10' : '#0f201a'));
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle sunlight beams when light > 0
    if (cycle.light > 0) {
      var g = ctx.createLinearGradient(0, 0, w * 0.8, h);
      g.addColorStop(0, 'rgba(254, 240, 138,' + (0.16 * cycle.light) + ')');
      g.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    // Floating external molecules (O2, nitrates, organic food, or osmosis water arrows)
    var cx = w * 0.5, cy = h * 0.54;
    for (var i = 0; i < 24; i++) {
      var ang = (i / 24) * Math.PI * 2 + t * 0.14;
      var rad = Math.min(w, h) * 0.40 + Math.sin(t * 0.9 + i * 1.7) * 14;
      var mx = cx + Math.cos(ang) * rad * 1.25;
      var my = cy + Math.sin(ang) * rad * 0.85;
      ctx.fillStyle = cycle.waterMode === 'dilute' ? 'rgba(96,165,250,0.6)'
        : (cycle.extOrganic > 1.2 ? 'rgba(217,119,6,0.65)' : 'rgba(148,163,184,0.4)');
      ctx.beginPath();
      ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Draw Cell Shape (Plant rectangle, Animal blob, Fungus branching hypha, Bacteria rod)
    var pulse = 1 + S.pulseT * 0.04 * Math.sin(t * 14);
    var rx = Math.min(w * 0.34, 155) * pulse;
    var ry = Math.min(h * 0.33, 95) * pulse;
    if (cycle.waterMode === 'dilute' && cell.id === 'animal') { rx *= 1.07; ry *= 1.07; }
    if (cycle.waterMode === 'concentrated') { rx *= 0.94; ry *= 0.94; }

    function roundedRectPath(x, y, rw, rh, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + rw - r, y);
      ctx.quadraticCurveTo(x + rw, y, x + rw, y + r);
      ctx.lineTo(x + rw, y + rh - r);
      ctx.quadraticCurveTo(x + rw, y + rh, x + rw - r, y + rh);
      ctx.lineTo(x + r, y + rh);
      ctx.quadraticCurveTo(x, y + rh, x, y + rh - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    if (cell.id === 'plant') {
      // Rigid cellulose cell wall
      roundedRectPath(cx - rx, cy - ry, rx * 2, ry * 2, 24);
      ctx.fillStyle = '#1b4332';
      ctx.fill();
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#52b788';
      ctx.stroke();

      // Inner cell membrane + cytoplasm
      roundedRectPath(cx - rx + 9, cy - ry + 9, rx * 2 - 18, ry * 2 - 18, 17);
      ctx.fillStyle = '#d8f3dc';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#2d6a4f';
      ctx.stroke();

      // Permanent vacuole
      var vw = rx * (0.62 + cell.vacuole * 0.14);
      var vh = ry * (0.55 + cell.vacuole * 0.12);
      ctx.beginPath();
      ctx.ellipse(cx - rx * 0.12, cy + 4, vw * 0.55, vh * 0.55, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.42)';
      ctx.fill();
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (cell.id === 'animal') {
      // Flexible cell membrane (no wall!)
      ctx.beginPath();
      for (var a = 0; a <= 48; a++) {
        var th = (a / 48) * Math.PI * 2;
        var wob = 1 + 0.045 * Math.sin(th * 3 + t * 1.4) + 0.025 * Math.cos(th * 5 - t);
        var px = cx + Math.cos(th) * rx * wob;
        var py = cy + Math.sin(th) * ry * wob;
        if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = '#fde2e1';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#c0392b';
      ctx.stroke();
    } else if (cell.id === 'fungus') {
      // Hyphal branches for saprotrophic nutrition
      for (var hb = 0; hb < cell.hyphae; hb++) {
        var ha = -0.6 + hb * 0.55;
        ctx.beginPath();
        ctx.moveTo(cx + rx * 0.65, cy);
        ctx.lineTo(cx + rx * 1.32, cy + Math.sin(ha) * ry * 0.95);
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#8d5524';
        ctx.stroke();
        ctx.lineWidth = 8;
        ctx.strokeStyle = '#f3dfc9';
        ctx.stroke();
      }
      // Main hypha body (chitin cell wall)
      roundedRectPath(cx - rx, cy - ry * 0.72, rx * 2, ry * 1.44, ry * 0.72);
      ctx.fillStyle = '#f5e4d2';
      ctx.fill();
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#8d5524';
      ctx.stroke();
    } else {
      // Bacterium rod (cell wall + membrane, smaller compact prokaryote)
      var brx = rx * 0.82, bry = ry * 0.58;
      roundedRectPath(cx - brx, cy - bry, brx * 2, bry * 2, bry);
      ctx.fillStyle = '#efe2f8';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#6a1b9a';
      ctx.stroke();

      // Circular chromosome of DNA (no nucleus!)
      ctx.beginPath();
      for (var j = 0; j <= 40; j++) {
        var ang2 = (j / 40) * Math.PI * 2;
        var dx = Math.cos(ang2) * 30 + Math.sin(ang2 * 3) * 7;
        var dy = Math.sin(ang2) * 18 + Math.cos(ang2 * 4) * 5;
        if (j === 0) ctx.moveTo(cx - 18 + dx, cy + dy);
        else ctx.lineTo(cx - 18 + dx, cy + dy);
      }
      ctx.strokeStyle = '#7e22ce';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Plasmids (small rings of DNA)
      for (var pl = 0; pl < cell.plasmids; pl++) {
        var px2 = cx + 28 + (pl % 2) * 26;
        var py2 = cy - 14 + Math.floor(pl / 2) * 24;
        ctx.beginPath();
        ctx.arc(px2, py2, 8, 0, Math.PI * 2);
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }
    }

    // 3. Eukaryotic Nucleus (or multiple nuclei in Fungus hypha!)
    if (k.hasNucleus) {
      var nuclei = cell.id === 'fungus' ? [[-44, -6], [6, 10], [52, -8]] : (cell.id === 'plant' ? [[rx * 0.42, -ry * 0.34]] : [[-24, -8]]);
      nuclei.forEach(function (np) {
        ctx.beginPath();
        ctx.arc(cx + np[0], cy + np[1], cell.id === 'fungus' ? 14 : 22, 0, Math.PI * 2);
        ctx.fillStyle = '#4c1d95';
        ctx.fill();
        ctx.strokeStyle = '#2e1065';
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    }

    // 4. Chloroplasts (Plant only)
    for (var ch = 0; ch < cell.chloro; ch++) {
      var cAng = 0.5 + ch * 1.15;
      var chx = cx + Math.cos(cAng) * (rx * 0.58);
      var chy = cy + Math.sin(cAng) * (ry * 0.55);
      ctx.save();
      ctx.translate(chx, chy);
      ctx.rotate(cAng);
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 7.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#15803d';
      ctx.fill();
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // 5. Mitochondria (Animal / Plant / Fungus)
    for (var mi = 0; mi < cell.mito; mi++) {
      var mAng = 2.1 + mi * 1.25;
      var mx2 = cx + Math.cos(mAng) * (rx * 0.48);
      var my2 = cy + Math.sin(mAng) * (ry * 0.44);
      ctx.save();
      ctx.translate(mx2, my2);
      ctx.rotate(mAng + 0.6);
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 6.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ea580c';
      ctx.fill();
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Cristae squiggle
      ctx.beginPath();
      ctx.moveTo(-8, 0); ctx.lineTo(-4, -3); ctx.lineTo(0, 3); ctx.lineTo(4, -3); ctx.lineTo(8, 0);
      ctx.strokeStyle = '#ffedd5';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.restore();
    }

    // 6. Ribosomes (small crisp dots — 3 dots per ribosome level)
    ctx.fillStyle = '#111827';
    for (var rb = 0; rb < cell.ribosomes * 3; rb++) {
      var rAng = rb * 2.39996;
      var rDist = 14 + (rb % 5) * 14;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(rAng) * rDist * 1.3, cy + Math.sin(rAng) * rDist * 0.8, 2.7, 0, Math.PI * 2);
      ctx.fill();
    }

    // 7. Starch / Glycogen storage granules
    var granCount = Math.min(8, Math.floor(cell.store / 3));
    for (var sg = 0; sg < granCount; sg++) {
      ctx.beginPath();
      ctx.arc(cx - rx * 0.55 + sg * 11, cy + ry * 0.48, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = cell.id === 'plant' ? '#eab308' : '#f59e0b';
      ctx.fill();
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // 8. Active Transport Pumps along membrane
    for (var pm = 0; pm < cell.pumps; pm++) {
      var pAng = -Math.PI * 0.5 + (pm - (cell.pumps - 1) / 2) * 0.42;
      var px3 = cx + Math.cos(pAng) * rx * (cell.id === 'bacteria' ? 0.82 : 0.96);
      var py3 = cy + Math.sin(pAng) * ry * (cell.id === 'bacteria' ? 0.58 : (cell.id === 'fungus' ? 0.72 : 0.96));
      ctx.fillStyle = S.activeTransport ? '#22c55e' : '#64748b';
      ctx.fillRect(px3 - 5, py3 - 5, 10, 10);
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px3 - 5, py3 - 5, 10, 10);
    }

    // Legend strip at bottom of canvas
    ctx.fillStyle = 'rgba(10, 16, 24, 0.78)';
    ctx.fillRect(0, h - 26, w, 26);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 12px Barlow, Arial, sans-serif';
    var legend = (k.hasNucleus ? '● Nucleus  ' : '◯ Circular DNA + Plasmids  ') +
      (k.hasMito ? '● Mitochondria (' + cell.mito + ')  ' : '') +
      (k.hasChloro ? '● Chloroplasts (' + cell.chloro + ')  ' : '') +
      '• Ribosomes (' + cell.ribosomes + ')  ■ Pumps (' + cell.pumps + ')';
    ctx.fillText(legend, 10, h - 9);

    ctx.restore();
  }

  /* ═══════════════════════ ANIMATION LOOP & INIT ═══════════════════════ */
  buildPickScreen();
  var lastT = performance.now();
  function tick(now) {
    requestAnimationFrame(tick);
    var dt = Math.min((now - lastT) / 1000, 0.1);
    lastT = now;
    if (S.pulseT > 0) S.pulseT = Math.max(0, S.pulseT - dt * 2.2);
    drawCellCanvas(now / 1000);
  }
  requestAnimationFrame(tick);
})();
