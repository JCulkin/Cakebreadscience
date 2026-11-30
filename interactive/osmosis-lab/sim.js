/* Cakebread Science — Bio 2d Osmosis, Diffusion & SA:V Lab
   Palette & shapes matched directly to Biology 2d Class Slides & Revision Notes:
   - Diffusion: #1f6e8c accent, #ef5350 particles, #7b4fa0 dashed membrane
   - Osmosis: #2e7d32 accent, #42a5f5 small water, #ffb74d large sugar, #7b4fa0 segmented membrane
   - Active transport: #c0611b accent, #8e24aa mineral ions, #ffd600 ATP lightning pump
   - Plant cell: #2e7d32 wall, #c2185b/#fce4ec cytoplasm, #90caf9 vacuole, #9575cd nucleus
   - Agar cubes: #ec407a pink phenolphthalein -> #fff colourless */
(function () {
  'use strict';

  var CW = 560, CH = 340, MEM_X = 280;
  var S = {
    tab: 'mem',
    proc: 'osmosis', // osmosis | diffusion | active
    grad: 8,         // 0..10
    temp: 25,        // 5..55
    atpOn: true,
    paused: false,
    particles: [],
    pumpFlash: 0
  };

  /* ═══════════════════════ DOM REFS ═══════════════════════ */
  var tabMem = document.getElementById('tab-mem');
  var tabCell = document.getElementById('tab-cell');
  var tabSav = document.getElementById('tab-sav');
  var paneMem = document.getElementById('pane-mem');
  var paneCell = document.getElementById('pane-cell');
  var paneSav = document.getElementById('pane-sav');

  var procPicker = document.getElementById('proc-picker');
  var canvas = document.getElementById('mem-canvas');
  var ctx = canvas.getContext('2d');
  var memLegend = document.getElementById('mem-legend');
  var rngGrad = document.getElementById('rng-grad');
  var lblGrad = document.getElementById('lbl-grad');
  var valGrad = document.getElementById('val-grad');
  var tkL = document.getElementById('tk-l');
  var tkM = document.getElementById('tk-m');
  var tkR = document.getElementById('tk-r');
  var rngTemp = document.getElementById('rng-temp');
  var valTemp = document.getElementById('val-temp');
  var btnPause = document.getElementById('btn-mem-pause');
  var btnReset = document.getElementById('btn-mem-reset');
  var btnAtp = document.getElementById('btn-atp');
  var cntLLbl = document.getElementById('cnt-l-lbl');
  var cntRLbl = document.getElementById('cnt-r-lbl');
  var cntL = document.getElementById('cnt-l');
  var cntR = document.getElementById('cnt-r');
  var netDir = document.getElementById('net-dir');
  var memStatus = document.getElementById('mem-status');
  var memTrap = document.getElementById('mem-trap');

  /* ═══════════════════════ TAB 1: MEMBRANE PARTICLES ═══════════════════════ */
  var PORES = [62, 118, 174, 230, 286]; // y-centres of membrane gaps

  function mkP(kind, side) {
    var r = kind === 'sugar' ? 14 : (kind === 'water' ? 6 : 8);
    var minX = side === 'L' ? 18 + r : MEM_X + 18 + r;
    var maxX = side === 'L' ? MEM_X - 18 - r : CW - 18 - r;
    var a = Math.random() * Math.PI * 2;
    return {
      kind: kind,
      r: r,
      x: minX + Math.random() * (maxX - minX),
      y: 26 + r + Math.random() * (CH - 52 - 2 * r),
      vx: Math.cos(a),
      vy: Math.sin(a),
      pumpedCooldown: 0
    };
  }

  function configureProcess() {
    S.particles = [];
    btnAtp.classList.toggle('hidden', S.proc !== 'active');
    if (S.proc === 'osmosis') {
      lblGrad.textContent = 'Right-side sugar concentration';
      tkL.textContent = 'Pure water (0)'; tkM.textContent = 'Equal'; tkR.textContent = 'Very concentrated';
      memLegend.innerHTML =
        '<span class="leg-item"><i class="leg-sw" style="background:#42a5f5"></i>Water molecule (passes pores)</span>' +
        '<span class="leg-item"><i class="leg-sw big" style="background:#ffb74d"></i>Sugar molecule (too big)</span>' +
        '<span class="leg-item"><i class="leg-sw bar" style="background:#7b4fa0"></i>Partially permeable membrane</span>';
      // Left: dilute (2 sugars, more free water); Right: depends on grad (0..14 sugars)
      var rightSugars = Math.round(S.grad * 1.4);
      var leftSugars = 2;
      var leftWater = 32;
      var rightWater = Math.max(8, 32 - Math.round((rightSugars - leftSugars) * 1.6));
      for (var i = 0; i < leftSugars; i++) S.particles.push(mkP('sugar', 'L'));
      for (var j = 0; j < rightSugars; j++) S.particles.push(mkP('sugar', 'R'));
      for (var k = 0; k < leftWater; k++) S.particles.push(mkP('water', 'L'));
      for (var m = 0; m < rightWater; m++) S.particles.push(mkP('water', 'R'));
      cntLLbl.textContent = 'Water (Left)';
      cntRLbl.textContent = 'Water (Right)';
    } else if (S.proc === 'diffusion') {
      lblGrad.textContent = 'Starting concentration gradient';
      tkL.textContent = 'Balanced'; tkM.textContent = 'Medium'; tkR.textContent = 'Very steep';
      memLegend.innerHTML =
        '<span class="leg-item"><i class="leg-sw" style="background:#ef5350"></i>Diffusing particles (O₂ / CO₂)</span>' +
        '<span class="leg-item"><i class="leg-sw bar" style="background:#7b4fa0"></i>Permeable cell membrane</span>';
      var total = 44;
      var nLeft = Math.round(22 + S.grad * 2);
      var nRight = total - nLeft;
      for (var a = 0; a < nLeft; a++) S.particles.push(mkP('diff', 'L'));
      for (var b = 0; b < nRight; b++) S.particles.push(mkP('diff', 'R'));
      cntLLbl.textContent = 'Particles (Left)';
      cntRLbl.textContent = 'Particles (Right)';
    } else {
      lblGrad.textContent = 'Initial ions inside root cell (Right)';
      tkL.textContent = 'Equal'; tkM.textContent = 'Higher inside'; tkR.textContent = 'Much higher inside';
      memLegend.innerHTML =
        '<span class="leg-item"><i class="leg-sw" style="background:#8e24aa"></i>Mineral ion (e.g. nitrate)</span>' +
        '<span class="leg-item"><i class="leg-sw" style="background:#ffd600"></i>Carrier protein + ATP energy</span>' +
        '<span class="leg-item"><i class="leg-sw bar" style="background:#7b4fa0"></i>Cell membrane</span>';
      var nIn = 14 + S.grad * 2;
      var nOut = 10;
      for (var c = 0; c < nOut; c++) S.particles.push(mkP('ion', 'L'));
      for (var d = 0; d < nIn; d++) S.particles.push(mkP('ion', 'R'));
      cntLLbl.textContent = 'Soil ions (Low)';
      cntRLbl.textContent = 'Root cell ions (High)';
    }
    updateMemUI();
  }

  function stepMem(dt) {
    if (S.paused) return;
    var speed = 38 + S.temp * 2.1;
    if (S.pumpFlash > 0) S.pumpFlash = Math.max(0, S.pumpFlash - dt * 2.5);

    S.particles.forEach(function (p) {
      if (p.pumpedCooldown > 0) p.pumpedCooldown -= dt;
      var oldX = p.x;
      var sp = p.kind === 'sugar' ? speed * 0.42 : speed;
      p.x += p.vx * sp * dt;
      p.y += p.vy * sp * dt;
      if (Math.random() < 0.04) {
        var ang = Math.atan2(p.vy, p.vx) + (Math.random() - 0.5) * 0.9;
        p.vx = Math.cos(ang); p.vy = Math.sin(ang);
      }
      if (p.x < 12 + p.r) { p.x = 12 + p.r; p.vx = Math.abs(p.vx); }
      if (p.x > CW - 12 - p.r) { p.x = CW - 12 - p.r; p.vx = -Math.abs(p.vx); }
      if (p.y < 24 + p.r) { p.y = 24 + p.r; p.vy = Math.abs(p.vy); }
      if (p.y > CH - 12 - p.r) { p.y = CH - 12 - p.r; p.vy = -Math.abs(p.vy); }

      // Membrane interaction at MEM_X
      var crossed = (oldX < MEM_X && p.x >= MEM_X - p.r - 4) || (oldX > MEM_X && p.x <= MEM_X + p.r + 4);
      if (crossed) {
        if (S.proc === 'osmosis') {
          if (p.kind === 'sugar') {
            // Sugar is too big to fit through partially permeable pores!
            if (oldX < MEM_X) { p.x = MEM_X - p.r - 6; p.vx = -Math.abs(p.vx); }
            else { p.x = MEM_X + p.r + 6; p.vx = Math.abs(p.vx); }
          } else {
            // Water passes freely if aligned with a pore
            var nearPore = PORES.some(function (py) { return Math.abs(p.y - py) < 16; });
            if (!nearPore) {
              if (oldX < MEM_X) { p.x = MEM_X - p.r - 6; p.vx = -Math.abs(p.vx); }
              else { p.x = MEM_X + p.r + 6; p.vx = Math.abs(p.vx); }
            }
          }
        } else if (S.proc === 'active') {
          // Active transport carrier protein at y = 170 pumps Left -> Right when ATP is ON
          var atPump = Math.abs(p.y - 170) < 28;
          if (S.atpOn && oldX < MEM_X && atPump && p.pumpedCooldown <= 0) {
            p.x = MEM_X + p.r + 14;
            p.vx = Math.abs(p.vx) + 0.3;
            p.pumpedCooldown = 1.5;
            S.pumpFlash = 1;
          } else {
            // Membrane blocks passive back-leak of pumped mineral ions
            if (oldX < MEM_X) { p.x = MEM_X - p.r - 6; p.vx = -Math.abs(p.vx); }
            else { p.x = MEM_X + p.r + 6; p.vx = Math.abs(p.vx); }
          }
        }
        // Diffusion: particles cross freely through the dashed membrane!
      }
    });
  }

  function renderMem() {
    if (S.tab !== 'mem') return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }
    ctx.save();
    ctx.scale((rect.width * dpr) / CW, (rect.height * dpr) / CH);

    ctx.fillStyle = '#fbfaf6';
    ctx.fillRect(0, 0, CW, CH);
    // Subtle left/right labels
    ctx.fillStyle = '#666';
    ctx.font = '800 12px Barlow, Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(S.proc === 'osmosis' ? 'DILUTE (HIGH WATER POTENTIAL)' : (S.proc === 'active' ? 'SOIL WATER (LOW CONC.)' : 'SIDE A'), 14, 17);
    ctx.textAlign = 'right';
    ctx.fillText(S.proc === 'osmosis' ? 'SUGAR SOLUTION' : (S.proc === 'active' ? 'ROOT CELL (HIGH CONC.)' : 'SIDE B'), CW - 14, 17);

    // Draw purple membrane matching Bio 2d (#7b4fa0)
    if (S.proc === 'osmosis') {
      ctx.fillStyle = '#7b4fa0';
      var segs = [[24, 48], [76, 104], [132, 160], [188, 216], [244, 272], [300, 328]];
      segs.forEach(function (sg) {
        ctx.fillRect(MEM_X - 5, sg[0], 10, sg[1] - sg[0]);
      });
    } else if (S.proc === 'active') {
      ctx.fillStyle = '#7b4fa0';
      ctx.fillRect(MEM_X - 5, 24, 10, 120);
      ctx.fillRect(MEM_X - 5, 196, 10, 132);
      // Carrier protein pump in middle
      ctx.fillStyle = S.atpOn ? (S.pumpFlash > 0 ? '#ff9800' : '#c0611b') : '#9e9e9e';
      ctx.strokeStyle = '#111'; ctx.lineWidth = 2;
      ctx.fillRect(MEM_X - 14, 144, 28, 52);
      ctx.strokeRect(MEM_X - 14, 144, 28, 52);
      // Yellow ATP lightning bolt (Bio 2d #ffd600)
      if (S.atpOn) {
        ctx.fillStyle = '#ffd600';
        ctx.beginPath();
        ctx.moveTo(MEM_X - 4, 152); ctx.lineTo(MEM_X + 7, 152); ctx.lineTo(MEM_X + 1, 168);
        ctx.lineTo(MEM_X + 8, 168); ctx.lineTo(MEM_X - 5, 189); ctx.lineTo(MEM_X - 1, 172);
        ctx.lineTo(MEM_X - 8, 172); ctx.closePath();
        ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = '#fff'; ctx.font = '800 10px Barlow, Arial'; ctx.textAlign = 'center';
        ctx.fillText('NO', MEM_X, 167); ctx.fillText('ATP', MEM_X, 180);
      }
    } else {
      ctx.strokeStyle = '#7b4fa0';
      ctx.lineWidth = 6;
      ctx.setLineDash([16, 10]);
      ctx.beginPath(); ctx.moveTo(MEM_X, 24); ctx.lineTo(MEM_X, CH - 12); ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw particles
    S.particles.forEach(function (p) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.kind === 'sugar' ? '#ffb74d' : (p.kind === 'water' ? '#42a5f5' : (p.kind === 'ion' ? '#8e24aa' : '#ef5350'));
      ctx.fill();
      ctx.lineWidth = p.kind === 'sugar' ? 2.2 : 1.5;
      ctx.strokeStyle = '#111';
      ctx.stroke();
    });
    ctx.restore();
  }

  function updateMemUI() {
    valTemp.textContent = S.temp + ' °C';
    var trackKind = S.proc === 'osmosis' ? 'water' : (S.proc === 'active' ? 'ion' : 'diff');
    var nL = 0, nR = 0;
    S.particles.forEach(function (p) {
      if (p.kind !== trackKind) return;
      if (p.x < MEM_X) nL++; else nR++;
    });
    cntL.textContent = String(nL);
    cntR.textContent = String(nR);

    if (S.proc === 'osmosis') {
      valGrad.textContent = S.grad === 0 ? 'Pure water' : (S.grad <= 3 ? 'Dilute' : (S.grad <= 6 ? 'Medium' : 'Concentrated'));
      netDir.textContent = nL > nR + 2 ? '→' : (nR > nL + 2 ? '←' : '⇌');
      memStatus.className = 'status-box';
      memStatus.innerHTML = '<strong>Osmosis: water moves from dilute → concentrated solution</strong>Small blue water molecules pass through membrane pores in both directions, with <b>net movement</b> toward the higher sugar side. Large amber sugar molecules cannot cross.';
      memTrap.innerHTML = '<b>Examiner trap:</b> Osmosis is the net movement of <b>WATER molecules only</b> across a partially permeable membrane. Never write that sugar or salt moves by osmosis!';
    } else if (S.proc === 'diffusion') {
      valGrad.textContent = S.grad <= 2 ? 'Gentle' : (S.grad <= 6 ? 'Medium' : 'Steep');
      netDir.textContent = nL > nR + 2 ? '→' : (nR > nL + 2 ? '←' : '⇌');
      memStatus.className = 'status-box';
      memStatus.innerHTML = nL > nR + 2
        ? '<strong>Passive diffusion (high → low concentration)</strong>Random particle motion creates net movement down the concentration gradient. Raising temperature increases kinetic energy and speeds up equilibrium.'
        : '<strong>Dynamic equilibrium reached!</strong>Particles still move randomly in both directions, but the concentration is equal on both sides so net movement is zero.';
      memTrap.innerHTML = '<b>Examiner trap:</b> At equilibrium, particles do <b>NOT</b> stop moving — they keep moving equally in both directions so there is zero <em>net</em> movement.';
    } else {
      valGrad.textContent = S.grad <= 3 ? 'Mild gradient' : 'Steep gradient';
      netDir.textContent = S.atpOn ? '→ ⚡' : '✕';
      memStatus.className = S.atpOn ? 'status-box warn' : 'status-box bad';
      memStatus.innerHTML = S.atpOn
        ? '<strong>Active transport (low → high concentration using ATP)</strong>Carrier proteins pump mineral ions <b>against</b> the concentration gradient using energy released by aerobic respiration in mitochondria.'
        : '<strong>Respiration stopped — active transport halts!</strong>Without oxygen/ATP from respiration, carrier proteins cannot pump ions against the concentration gradient. Passive diffusion and osmosis would still continue.';
      memTrap.innerHTML = '<b>Examiner trap:</b> Active transport moves particles <b>against</b> the concentration gradient (low → high) and requires <b>energy released by respiration</b> (never say "energy is made").';
    }
  }

  /* ═══════════════════════ TAB 2: PLANT & ANIMAL CELLS + POTATO PRACTICAL ═══════════════════════ */
  var rngConc = document.getElementById('rng-conc');
  var valConc = document.getElementById('val-conc');
  var cellsSvgWrap = document.getElementById('cells-svg-wrap');
  var cellStatus = document.getElementById('cell-status');

  function renderCells(c) {
    valConc.textContent = c.toFixed(2) + ' mol/dm³' + (c === 0 ? ' (pure water)' : (Math.abs(c - 0.35) < 0.06 ? ' (isotonic)' : (c > 0.35 ? ' (concentrated)' : ' (dilute)')));
    // Plant cell shrinks cytoplasm inward as c rises above 0.35
    var t = Math.max(0, Math.min(1, c / 1.0));
    var pull = c <= 0.3 ? 0 : Math.min(1, (c - 0.3) / 0.65); // 0 = turgid, 0.4 = flaccid, 1 = plasmolysed
    var inset = pull * 34;
    var vacW = 148 - pull * 72;
    var vacH = 166 - pull * 84;
    var vacX = 180 - vacW / 2;
    var vacY = 175 - vacH / 2;

    var plantState = c < 0.25 ? 'TURGID' : (c < 0.55 ? 'FLACCID' : 'PLASMOLYSED');
    var plantCol = c < 0.25 ? '#1b5e20' : (c < 0.55 ? '#c0611b' : '#c62828');
    var plantSub = c < 0.25 ? 'Water enters → pushes firmly on cellulose cell wall' : (c < 0.55 ? 'Loses turgor pressure → cell goes limp' : 'Water leaves → membrane pulls away from cell wall');

    var animalState = c < 0.15 ? 'BURST (LYSIS)' : (c < 0.28 ? 'SWOLLEN' : (c <= 0.45 ? 'NORMAL' : 'SHRIVELLED'));
    var animalCol = c < 0.15 ? '#c62828' : (c <= 0.45 ? '#1b5e20' : '#c0611b');
    var animalSub = c < 0.15 ? 'No cell wall! Swells too much and bursts' : (c < 0.28 ? 'Water enters → swells rapidly' : (c <= 0.45 ? 'No net water movement (isotonic)' : 'Water leaves → shrinks & crinkles'));

    var arrowsPlant = c < 0.28
      ? '<g stroke="#0288d1" stroke-width="5"><line x1="20" y1="150" x2="72" y2="150"/><line x1="20" y1="205" x2="72" y2="205"/><line x1="340" y1="175" x2="288" y2="175"/></g><g fill="#0288d1"><polygon points="82,150 66,142 66,158"/><polygon points="82,205 66,197 66,213"/><polygon points="278,175 294,167 294,183"/></g>'
      : (c > 0.42
        ? '<g stroke="#c62828" stroke-width="5"><line x1="88" y1="155" x2="30" y2="155"/><line x1="88" y1="200" x2="30" y2="200"/><line x1="272" y1="175" x2="330" y2="175"/></g><g fill="#c62828"><polygon points="20,155 36,147 36,163"/><polygon points="20,200 36,192 36,208"/><polygon points="340,175 324,167 324,183"/></g>'
        : '');

    var rbcSvg = '';
    if (c < 0.15) {
      // Burst red blood cell (dashed ruptured edge + escaping droplets)
      rbcSvg = '<circle cx="560" cy="175" r="76" fill="#ffcdd2" stroke="#c62828" stroke-width="5" stroke-dasharray="14 10"/>' +
        '<g fill="#ef5350"><circle cx="476" cy="135" r="8"/><circle cx="645" cy="145" r="9"/><circle cx="634" cy="236" r="7"/><circle cx="486" cy="232" r="8"/></g>' +
        '<text x="560" y="182" text-anchor="middle" font-size="22" font-weight="900" fill="#8e0000">BURST!</text>';
    } else if (c > 0.45) {
      // Shrivelled / crenated red blood cell
      var sr = Math.max(36, 62 - (c - 0.45) * 42);
      var pts = [];
      for (var k = 0; k < 20; k++) {
        var ang = (k / 20) * Math.PI * 2;
        var rad = k % 2 === 0 ? sr + 7 : sr - 6;
        pts.push((560 + Math.cos(ang) * rad).toFixed(1) + ',' + (175 + Math.sin(ang) * rad).toFixed(1));
      }
      rbcSvg = '<polygon points="' + pts.join(' ') + '" fill="#ef5350" stroke="#8e0000" stroke-width="4"/>' +
        '<circle cx="560" cy="175" r="' + (sr * 0.4).toFixed(1) + '" fill="#c62828" opacity="0.45"/>';
    } else {
      var nr = 58 + (0.35 - c) * 48;
      rbcSvg = '<circle cx="560" cy="175" r="' + nr.toFixed(1) + '" fill="#ef5350" stroke="#8e0000" stroke-width="4.5"/>' +
        '<circle cx="560" cy="175" r="' + (nr * 0.42).toFixed(1) + '" fill="#ffcdd2" opacity="0.55"/>';
    }

    cellsSvgWrap.innerHTML =
      '<svg viewBox="0 0 740 345" role="img" aria-label="Plant cell and animal red blood cell in sucrose solution" font-family="Barlow,Arial,sans-serif">' +
      '<text x="180" y="28" text-anchor="middle" font-size="20" font-weight="900" fill="#005e22">PLANT CELL (has cell wall)</text>' +
      '<rect x="64" y="44" width="232" height="248" rx="16" fill="#e8f5e9" stroke="#2e7d32" stroke-width="10"/>' +
      '<rect x="' + (76 + inset).toFixed(1) + '" y="' + (56 + inset).toFixed(1) + '" width="' + (208 - inset * 2).toFixed(1) + '" height="' + (224 - inset * 2).toFixed(1) + '" rx="' + (10 + pull * 22).toFixed(1) + '" fill="#fce4ec" stroke="#c2185b" stroke-width="4"/>' +
      '<rect x="' + vacX.toFixed(1) + '" y="' + vacY.toFixed(1) + '" width="' + vacW.toFixed(1) + '" height="' + vacH.toFixed(1) + '" rx="22" fill="#90caf9" stroke="#1976d2" stroke-width="3"/>' +
      '<circle cx="' + (96 + inset * 0.8).toFixed(1) + '" cy="' + (82 + inset * 0.8).toFixed(1) + '" r="13" fill="#9575cd" stroke="#4527a0" stroke-width="2.5"/>' +
      arrowsPlant +
      '<text x="180" y="317" text-anchor="middle" font-size="21" font-weight="900" fill="' + plantCol + '">' + plantState + '</text>' +
      '<text x="180" y="337" text-anchor="middle" font-size="13.5" font-weight="700" fill="#555">' + plantSub + '</text>' +
      '<line x1="370" y1="20" x2="370" y2="335" stroke="#d4cfc3" stroke-width="2" stroke-dasharray="6 6"/>' +
      '<text x="560" y="28" text-anchor="middle" font-size="20" font-weight="900" fill="#c62828">ANIMAL CELL (no cell wall)</text>' +
      rbcSvg +
      '<text x="560" y="317" text-anchor="middle" font-size="21" font-weight="900" fill="' + animalCol + '">' + animalState + '</text>' +
      '<text x="560" y="337" text-anchor="middle" font-size="13.5" font-weight="700" fill="#555">' + animalSub + '</text>' +
      '</svg>';

    cellStatus.className = c < 0.15 ? 'status-box bad' : (c > 0.55 ? 'status-box warn' : 'status-box');
    cellStatus.innerHTML = c < 0.25
      ? '<strong>Dilute outside (higher water potential than inside the cell)</strong>Water moves <b>into</b> both cells by osmosis. The plant cell’s tough cellulose cell wall resists expansion (<b>turgid</b>), whereas the animal cell has no cell wall and can burst.'
      : (c <= 0.45
        ? '<strong>Near isotonic (~0.35 mol/dm³)</strong>Water potential outside roughly equals inside, so there is little or no net movement of water.'
        : '<strong>Concentrated outside (lower water potential than inside the cell)</strong>Water moves <b>out</b> of both cells by osmosis. The plant cell becomes flaccid then <b>plasmolysed</b> (membrane pulls away from the rigid cell wall); the animal cell shrivels.');
  }

  // Potato cylinder practical data (matches Bio 2d graph crossing 0% at ~0.35 M)
  var POT_CONCS = [
    { m: 0.0, start: 2.40, fin: 2.86, note: 'Pure water: water entered by osmosis → cylinder gained mass & felt turgid.' },
    { m: 0.2, start: 2.50, fin: 2.71, note: 'Dilute sucrose: water still entered by osmosis → smaller mass gain.' },
    { m: 0.4, start: 2.45, fin: 2.38, note: 'Just above cell concentration: slight water loss by osmosis.' },
    { m: 0.6, start: 2.35, fin: 2.09, note: 'Concentrated sucrose: water left potato cells → cylinder lost mass & went limp.' },
    { m: 0.8, start: 2.55, fin: 2.13, note: 'Strong sucrose: large net water loss → flaccid / plasmolysed.' },
    { m: 1.0, start: 2.42, fin: 1.94, note: 'Very concentrated: biggest percentage loss in mass.' }
  ];
  var potSel = 0.0;
  var potRes = {};
  var concPills = document.getElementById('conc-pills');
  var btnSoak = document.getElementById('btn-soak');
  var btnSoakAll = document.getElementById('btn-soak-all');
  var btnClearPot = document.getElementById('btn-clear-pot');
  var potMsg = document.getElementById('pot-msg');
  var potTbody = document.getElementById('pot-tbody');
  var potGraphWrap = document.getElementById('pot-graph-wrap');

  function renderPotato() {
    concPills.innerHTML = POT_CONCS.map(function (r) {
      var k = r.m.toFixed(1);
      return '<button type="button" class="cpill' + (potSel === r.m ? ' on' : '') + (potRes[k] ? ' done' : '') + '" data-m="' + r.m + '">' + k + ' M' + (potRes[k] ? ' ✓' : '') + '</button>';
    }).join('');
    concPills.querySelectorAll('.cpill').forEach(function (b) {
      b.addEventListener('click', function () {
        potSel = parseFloat(b.dataset.m);
        rngConc.value = String(potSel);
        renderCells(potSel);
        renderPotato();
      });
    });

    var rows = POT_CONCS.filter(function (r) { return potRes[r.m.toFixed(1)]; });
    if (!rows.length) {
      potTbody.innerHTML = '<tr><td colspan="4" style="color:#666">Pick a concentration above and click <b>Soak &amp; weigh</b>.</td></tr>';
    } else {
      potTbody.innerHTML = rows.map(function (r) {
        var pct = potRes[r.m.toFixed(1)];
        var col = pct > 0 ? '#1b5e20' : '#c62828';
        return '<tr><td><b>' + r.m.toFixed(1) + ' M</b></td><td>' + r.start.toFixed(2) + '</td><td>' + r.fin.toFixed(2) + '</td><td style="font-weight:800;color:' + col + '">' + (pct >= 0 ? '+' : '') + pct.toFixed(1) + '%</td></tr>';
      }).join('');
    }

    var X = function (m) { return 58 + (m / 1.0) * 370; };
    var Y = function (p) { return 126 - (p / 25) * 98; }; // 0% at y=126, +25% at y=28, -25% at y=224
    var poly = rows.length >= 2
      ? '<path d="' + rows.map(function (r, i) { return (i ? 'L' : 'M') + X(r.m).toFixed(1) + ' ' + Y(potRes[r.m.toFixed(1)]).toFixed(1); }).join(' ') + '" fill="none" stroke="#c0611b" stroke-width="3.5"/>'
      : '';
    var dots = rows.map(function (r) {
      return '<circle cx="' + X(r.m).toFixed(1) + '" cy="' + Y(potRes[r.m.toFixed(1)]).toFixed(1) + '" r="6" fill="#c0611b" stroke="#111" stroke-width="2"/>';
    }).join('');
    var isoHit = rows.length >= 4
      ? '<circle cx="' + X(0.35).toFixed(1) + '" cy="126" r="10" fill="none" stroke="#2e7d32" stroke-width="3"/><text x="' + (X(0.35) + 14).toFixed(1) + '" y="114" font-size="12" font-weight="800" fill="#1b5e20">0% ≈ 0.35 M (cell conc.)</text>'
      : '';

    potGraphWrap.innerHTML =
      '<svg viewBox="0 0 460 256" role="img" aria-label="Percentage change in potato mass against sucrose concentration" font-family="Barlow,Arial,sans-serif">' +
      '<line x1="58" y1="24" x2="58" y2="226" stroke="#111" stroke-width="2.5"/>' +
      '<line x1="58" y1="126" x2="440" y2="126" stroke="#111" stroke-width="2.5"/>' +
      [0, 0.2, 0.4, 0.6, 0.8, 1.0].map(function (v) {
        return '<text x="' + X(v).toFixed(1) + '" y="143" text-anchor="middle" font-size="11.5" font-weight="700" fill="#333">' + v.toFixed(1) + '</text>';
      }).join('') +
      [20, 10, 0, -10, -20].map(function (v) {
        return '<text x="50" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="11.5" font-weight="700" fill="' + (v > 0 ? '#1b5e20' : (v < 0 ? '#c62828' : '#111')) + '">' + (v > 0 ? '+' : '') + v + '</text>';
      }).join('') +
      poly + dots + isoHit +
      '<text x="248" y="248" text-anchor="middle" font-size="12.5" font-weight="700" fill="#111">Sucrose concentration / mol dm⁻³</text>' +
      '<text x="16" y="126" text-anchor="middle" font-size="12.5" font-weight="700" fill="#111" transform="rotate(-90 16 126)">% change in mass</text>' +
      '</svg>';
  }

  btnSoak.addEventListener('click', function () {
    var r = POT_CONCS.find(function (x) { return x.m === potSel; });
    if (!r) return;
    var pct = ((r.fin - r.start) / r.start) * 100;
    potRes[r.m.toFixed(1)] = pct;
    potMsg.innerHTML = '<b>' + r.m.toFixed(1) + ' M:</b> ' + r.start.toFixed(2) + ' g → ' + r.fin.toFixed(2) + ' g (<b>' + (pct >= 0 ? '+' : '') + pct.toFixed(1) + '%</b>). ' + r.note;
    renderPotato();
  });
  btnSoakAll.addEventListener('click', function () {
    POT_CONCS.forEach(function (r) { potRes[r.m.toFixed(1)] = ((r.fin - r.start) / r.start) * 100; });
    potMsg.innerHTML = '<b>All 6 tested!</b> Notice the curve crosses <b>0% change in mass at ~0.35 M</b> — the concentration inside the potato cells.';
    renderPotato();
  });
  btnClearPot.addEventListener('click', function () {
    potRes = {}; potMsg.textContent = ''; renderPotato();
  });

  /* ═══════════════════════ TAB 3: SA:V & AGAR CUBES ═══════════════════════ */
  var rngCube = document.getElementById('rng-cube');
  var valCube = document.getElementById('val-cube');
  var btnAgarRun = document.getElementById('btn-agar-run');
  var btnAgarRst = document.getElementById('btn-agar-rst');
  var agarWrap = document.getElementById('agar-svg-wrap');
  var savMetrics = document.getElementById('sav-metrics');
  var savTbody = document.getElementById('sav-tbody');

  var agar = { sel: 2, depthCm: 0, running: false }; // acid diffuses inward up to 0.75 cm in 5 min

  function renderAgar() {
    valCube.textContent = agar.sel + ' cm cube';
    var sizes = [1, 2, 3, 4, 5];
    var scale = 26; // px per cm
    var xs = [54, 152, 274, 424, 602];
    var baseY = 162;

    var cubesSvg = sizes.map(function (s, idx) {
      var px = s * scale;
      var x = xs[idx] - px / 2;
      var y = baseY - px;
      var remCm = Math.max(0, s - 2 * agar.depthCm);
      var remPx = remCm * scale;
      var rx = xs[idx] - remPx / 2;
      var ry = y + (px - remPx) / 2;
      var hi = s === agar.sel;
      return (hi ? '<rect x="' + (x - 8) + '" y="' + (y - 10) + '" width="' + (px + 16) + '" height="' + (px + 42) + '" rx="8" fill="#fff8e1" stroke="#c0611b" stroke-width="2.5"/>' : '') +
        '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + px + '" height="' + px + '" fill="#fff" stroke="#ad1457" stroke-width="3.5"/>' +
        (remPx > 1 ? '<rect x="' + rx.toFixed(1) + '" y="' + ry.toFixed(1) + '" width="' + remPx.toFixed(1) + '" height="' + remPx.toFixed(1) + '" fill="#ec407a"/>' : '') +
        '<text x="' + xs[idx] + '" y="' + (baseY + 22) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#111">' + s + ' cm (' + (6 / s).toFixed(1).replace('.0', '') + ':1)</text>';
    }).join('');

    agarWrap.innerHTML =
      '<svg viewBox="0 0 700 200" role="img" aria-label="1 cm to 5 cm pink agar cubes turning colourless from outside in as hydrochloric acid diffuses" font-family="Barlow,Arial,sans-serif">' +
      '<text x="14" y="20" font-size="13.5" font-weight="800" fill="#ad1457">Acid penetration depth: ' + agar.depthCm.toFixed(2) + ' cm from every face (pink left = acid has not reached centre)</text>' +
      cubesSvg +
      '</svg>';

    var s = agar.sel, sa = 6 * s * s, vol = s * s * s;
    var remVol = Math.pow(Math.max(0, s - 2 * agar.depthCm), 3);
    var pct = ((vol - remVol) / vol) * 100;
    savMetrics.innerHTML =
      '<div class="smet"><small>Surface area</small><b>' + sa + ' cm²</b></div>' +
      '<div class="smet"><small>Volume</small><b>' + vol + ' cm³</b></div>' +
      '<div class="smet"><small>SA : V ratio</small><b>' + (6 / s).toFixed(2).replace(/\.?0+$/, '') + ' : 1</b></div>' +
      '<div class="smet"><small>Volume reached</small><b>' + Math.round(pct) + '%</b></div>';

    savTbody.innerHTML = sizes.map(function (sz) {
      var a2 = 6 * sz * sz, v2 = sz * sz * sz;
      var rv = Math.pow(Math.max(0, sz - 2 * agar.depthCm), 3);
      var p2 = Math.round(((v2 - rv) / v2) * 100);
      return '<tr' + (sz === agar.sel ? ' class="hi"' : '') + '><td><b>' + sz + ' cm</b></td><td>' + a2 + ' cm²</td><td>' + v2 + ' cm³</td><td><b>' + (6 / sz).toFixed(2).replace(/\.?0+$/, '') + ' : 1</b></td><td>' + p2 + '%</td></tr>';
    }).join('');
  }

  rngCube.addEventListener('input', function () {
    agar.sel = parseInt(rngCube.value, 10);
    renderAgar();
  });
  btnAgarRun.addEventListener('click', function () {
    if (agar.depthCm >= 0.74) agar.depthCm = 0;
    agar.running = !agar.running;
    btnAgarRun.textContent = agar.running ? '❚❚ Pause acid' : '▶ Drop in HCl acid';
  });
  btnAgarRst.addEventListener('click', function () {
    agar.running = false; agar.depthCm = 0;
    btnAgarRun.textContent = '▶ Drop in HCl acid';
    renderAgar();
  });

  /* ═══════════════════════ 3 DIAGNOSTIC IGCSE QUESTIONS ═══════════════════════ */
  var QUIZ = [
    {
      q: '1. A potato cylinder loses mass when placed in 0.8 mol/dm³ sucrose solution. Why?',
      opts: [
        'Sucrose moves into the potato cells by osmosis.',
        'Water moves out of the potato cells by osmosis from a higher water potential to a lower water potential.',
        'Active transport pumps water out of the potato.',
        'The cellulose cell wall dissolves in sucrose.'
      ],
      ans: 1,
      why: 'Osmosis is ALWAYS the net movement of water molecules across a partially permeable membrane from a dilute solution (higher water potential) to a more concentrated solution (lower water potential).'
    },
    {
      q: '2. Why do root hair cells require oxygen for active transport of nitrate ions from soil?',
      opts: [
        'Oxygen carries nitrate ions through the cell wall.',
        'Oxygen stops osmosis from diluting the cytoplasm.',
        'Aerobic respiration uses oxygen to release the energy (ATP) needed to move ions against the concentration gradient.',
        'Active transport only happens in pure oxygen gas.'
      ],
      ans: 2,
      why: 'Active transport moves mineral ions from low concentration (soil) to high concentration (root cell) using energy released by aerobic respiration in mitochondria.'
    },
    {
      q: '3. A 1 cm agar cube turns colourless much faster than a 3 cm agar cube in acid. Why?',
      opts: [
        'The 1 cm cube has a larger surface area to volume ratio (6:1 vs 2:1) and shorter distance to the centre.',
        'The 1 cm cube has a larger total surface area than the 3 cm cube.',
        'Acid molecules move faster inside smaller cubes.',
        'The 3 cm cube is impermeable to acid.'
      ],
      ans: 0,
      why: 'Watch out! The 3 cm cube has a bigger total surface area (54 cm² vs 6 cm²), but the 1 cm cube has a much larger surface area to VOLUME ratio (6:1 vs 2:1) and a shorter diffusion distance to the middle.'
    }
  ];

  function buildQuiz() {
    var list = document.getElementById('q-list');
    list.innerHTML = QUIZ.map(function (it, qi) {
      return '<div class="q-item" data-qi="' + qi + '"><div class="q-stem">' + it.q + '</div><div class="q-opts">' +
        it.opts.map(function (o, oi) { return '<button type="button" class="q-opt" data-oi="' + oi + '">' + o + '</button>'; }).join('') +
        '</div><div class="q-fb hidden"></div></div>';
    }).join('');
    list.querySelectorAll('.q-item').forEach(function (box) {
      var item = QUIZ[parseInt(box.dataset.qi, 10)], fb = box.querySelector('.q-fb');
      box.querySelectorAll('.q-opt').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var ok = parseInt(btn.dataset.oi, 10) === item.ans;
          box.querySelectorAll('.q-opt').forEach(function (b) {
            b.disabled = true;
            if (parseInt(b.dataset.oi, 10) === item.ans) b.classList.add('right');
          });
          if (!ok) btn.classList.add('wrong');
          fb.innerHTML = '<b>' + (ok ? 'Correct.' : 'Not quite.') + '</b> ' + item.why;
          fb.classList.toggle('bad', !ok);
          fb.classList.remove('hidden');
        });
      });
    });
  }

  /* ═══════════════════════ EVENTS & LOOP ═══════════════════════ */
  function setTab(t) {
    S.tab = t;
    tabMem.classList.toggle('active', t === 'mem');
    tabCell.classList.toggle('active', t === 'cell');
    tabSav.classList.toggle('active', t === 'sav');
    paneMem.classList.toggle('hidden', t !== 'mem');
    paneCell.classList.toggle('hidden', t !== 'cell');
    paneSav.classList.toggle('hidden', t !== 'sav');
  }
  tabMem.addEventListener('click', function () { setTab('mem'); });
  tabCell.addEventListener('click', function () { setTab('cell'); });
  tabSav.addEventListener('click', function () { setTab('sav'); });

  procPicker.querySelectorAll('.proc-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      S.proc = b.dataset.proc;
      procPicker.querySelectorAll('.proc-btn').forEach(function (x) { x.classList.toggle('on', x === b); });
      configureProcess();
    });
  });
  rngGrad.addEventListener('input', function () {
    S.grad = parseInt(rngGrad.value, 10);
    configureProcess();
  });
  rngTemp.addEventListener('input', function () {
    S.temp = parseInt(rngTemp.value, 10);
    updateMemUI();
  });
  btnPause.addEventListener('click', function () {
    S.paused = !S.paused;
    btnPause.textContent = S.paused ? '▶ Play' : '❚❚ Pause';
  });
  btnReset.addEventListener('click', configureProcess);
  btnAtp.addEventListener('click', function () {
    S.atpOn = !S.atpOn;
    btnAtp.textContent = S.atpOn ? '⚡ Respiration (ATP): ON' : '✕ Respiration (ATP): OFF';
    btnAtp.classList.toggle('off', !S.atpOn);
    updateMemUI();
  });
  rngConc.addEventListener('input', function () {
    renderCells(parseFloat(rngConc.value));
  });

  configureProcess();
  renderCells(0);
  renderPotato();
  renderAgar();
  buildQuiz();

  var lastT = performance.now(), uiAcc = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    var dt = Math.min((now - lastT) / 1000, 0.08);
    lastT = now;
    if (document.hidden) return;
    if (S.tab === 'mem') {
      stepMem(dt);
      renderMem();
      uiAcc += dt;
      if (uiAcc >= 0.3) { uiAcc = 0; updateMemUI(); }
    } else if (S.tab === 'sav' && agar.running) {
      agar.depthCm = Math.min(0.75, agar.depthCm + dt * 0.14);
      if (agar.depthCm >= 0.75) {
        agar.running = false;
        btnAgarRun.textContent = '↻ Replay acid';
      }
      renderAgar();
    }
  }
  requestAnimationFrame(loop);
})();
