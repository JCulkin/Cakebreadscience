/* Cakebread Science — Respiration Lab (Edexcel IGCSE Double Award B2.34–B2.39)
   Atom-conserving visualiser comparing Aerobic respiration (mitochondrion, 32 ATP)
   vs Anaerobic respiration in Animals (cytoplasm, 2 lactic acid, 2 ATP)
   and Yeast (cytoplasm, 2 ethanol + 2 CO2, 2 ATP). Minimal text, smooth motion. */
(function () {
  'use strict';

  var canvas = document.getElementById('resp-canvas');
  var ctx = canvas.getContext('2d');
  var eqPill = document.getElementById('eq-pill');
  var atpFill = document.getElementById('atp-fill');
  var atpVal = document.getElementById('atp-val');
  var btnPause = document.getElementById('btn-pause');
  var btnStep = document.getElementById('btn-step');
  var chkAuto = document.getElementById('chk-auto');
  var chkAtoms = document.getElementById('chk-atoms');
  var chkLabels = document.getElementById('chk-labels');
  var atomKey = document.getElementById('atom-key');

  var MODES = {
    aerobic: {
      eq: 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O',
      atp: 32,
      inMito: true
    },
    animal: {
      eq: 'glucose → lactic acid',
      atp: 2,
      inMito: false
    },
    yeast: {
      eq: 'glucose → ethanol + carbon dioxide',
      atp: 2,
      inMito: false
    }
  };

  var S = {
    mode: 'aerobic',
    speed: 1.0,
    paused: false,
    autoLoop: true,
    showAtoms: true,
    showLabels: true,
    phase: 0,       // 0..1 continuous reaction progress
    clock: 0
  };

  /* ═══════════════════════ ATOM & MOLECULE GEOMETRY ═══════════════════════ */
  // World coordinate space: centred at (0, 0), ~880 x 520 logical units.
  // Left zone (-220, 0) = Cytoplasm; Right zone (+105, 0) = Hero Mitochondrion.
  var MITO = { x: 105, y: -6, rx: 245, ry: 122 };
  var CYTO_SITE = { x: -175, y: -6 };

  var atoms = [];      // { el:'C'|'O'|'H', start:[x,y], mid:[x,y], end:[x,y], arc:number, rMol:number, pMol:number }
  var rBonds = [];     // [atomIdxA, atomIdxB] in reactants
  var pBonds = [];     // [atomIdxA, atomIdxB] in products
  var rMols = [];      // { name, col, cx, cy, start:[x,y], mid:[x,y], kind }
  var pMols = [];      // { name, col, mid:[x,y], end:[x,y], kind }
  var atps = [];       // { sx, sy, ex, ey, delay, rot }

  function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function clamp01(t) { return t < 0 ? 0 : (t > 1 ? 1 : t); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function addGlucose(cx, cy, startOff, midPt) {
    // 6 C in a clean hexagon + 6 O + 12 H (exact C6H12O6 = 24 atoms)
    var baseIdx = atoms.length;
    var rC = 28, rO = 46, rH = 56;
    var cIdx = [], oIdx = [], hIdx = [];
    for (var i = 0; i < 6; i++) {
      var a = (i / 6) * Math.PI * 2 - Math.PI / 6;
      var lx = Math.cos(a) * rC, ly = Math.sin(a) * rC;
      cIdx.push(atoms.length);
      atoms.push({ el: 'C', lx: lx, ly: ly, s: [cx + startOff[0] + lx, cy + startOff[1] + ly], m: [midPt[0] + lx * 0.85, midPt[1] + ly * 0.85], e: [0, 0], arc: (i % 2 ? 1 : -1) * 18 });

      var ox = Math.cos(a) * rO, oy = Math.sin(a) * rO;
      oIdx.push(atoms.length);
      atoms.push({ el: 'O', lx: ox, ly: oy, s: [cx + startOff[0] + ox, cy + startOff[1] + oy], m: [midPt[0] + ox * 0.85, midPt[1] + oy * 0.85], e: [0, 0], arc: (i % 2 ? -1 : 1) * 22 });

      var hx1 = Math.cos(a - 0.24) * rH, hy1 = Math.sin(a - 0.24) * rH;
      hIdx.push(atoms.length);
      atoms.push({ el: 'H', lx: hx1, ly: hy1, s: [cx + startOff[0] + hx1, cy + startOff[1] + hy1], m: [midPt[0] + hx1 * 0.85, midPt[1] + hy1 * 0.85], e: [0, 0], arc: 14 });

      var hx2 = Math.cos(a + 0.24) * rH, hy2 = Math.sin(a + 0.24) * rH;
      hIdx.push(atoms.length);
      atoms.push({ el: 'H', lx: hx2, ly: hy2, s: [cx + startOff[0] + hx2, cy + startOff[1] + hy2], m: [midPt[0] + hx2 * 0.85, midPt[1] + hy2 * 0.85], e: [0, 0], arc: -14 });
    }
    for (var b = 0; b < 6; b++) {
      rBonds.push([cIdx[b], cIdx[(b + 1) % 6]]);
      rBonds.push([cIdx[b], oIdx[b]]);
      rBonds.push([oIdx[b], hIdx[b * 2]]);
      rBonds.push([cIdx[b], hIdx[b * 2 + 1]]);
    }
    rMols.push({ name: 'Glucose', col: '#f59e0b', s: [cx + startOff[0], cy + startOff[1]], m: [midPt[0], midPt[1]], kind: 'glucose' });
    return { C: cIdx, O: oIdx, H: hIdx, base: baseIdx };
  }

  function buildReaction() {
    atoms = []; rBonds = []; pBonds = []; rMols = []; pMols = []; atps = [];
    var mode = S.mode;
    var site = MODES[mode].inMito ? [MITO.x - 10, MITO.y] : [CYTO_SITE.x, CYTO_SITE.y];

    if (mode === 'aerobic') {
      // 1 Glucose (from left cytoplasm) + 6 O2 (surrounding) -> enter Mitochondrion -> 6 CO2 + 6 H2O + 32 ATP
      var glu = addGlucose(-270, -10, [0, 0], [MITO.x - 18, MITO.y]);
      var o2Starts = [[-225,-145],[-135,-168],[-40,-165],[-225,135],[-130,158],[-35,155]];
      var o2Mids   = [[MITO.x-115,MITO.y-52],[MITO.x-30,MITO.y-64],[MITO.x+65,MITO.y-55],[MITO.x-115,MITO.y+52],[MITO.x-25,MITO.y+64],[MITO.x+68,MITO.y+52]];
      var extraO = [];
      for (var k = 0; k < 6; k++) {
        var i1 = atoms.length, i2 = atoms.length + 1;
        var sx = o2Starts[k][0], sy = o2Starts[k][1];
        var mx = o2Mids[k][0], my = o2Mids[k][1];
        atoms.push({ el: 'O', s: [sx - 8, sy], m: [mx - 7, my], e: [0, 0], arc: 16 });
        atoms.push({ el: 'O', s: [sx + 8, sy], m: [mx + 7, my], e: [0, 0], arc: -16 });
        rBonds.push([i1, i2]);
        extraO.push(i1, i2);
        rMols.push({ name: 'O₂', col: '#ef4444', s: [sx, sy], m: [mx, my], kind: 'o2' });
      }
      // Total pools: 6 C, 18 O (6 from glucose + 12 from 6 O2), 12 H
      var poolC = glu.C.slice();
      var poolO = glu.O.concat(extraO);
      var poolH = glu.H.slice();

      // 6 CO2 products (clean upper/right arc outside mitochondrion)
      var co2Ends = [[220,-172],[315,-142],[380,-62],[115,-185],[22,-180],[384,26]];
      for (var c = 0; c < 6; c++) {
        var ci = poolC[c], oa = poolO[c * 2], ob = poolO[c * 2 + 1];
        var ex = co2Ends[c][0], ey = co2Ends[c][1];
        atoms[ci].e = [ex, ey];
        atoms[oa].e = [ex - 16, ey];
        atoms[ob].e = [ex + 16, ey];
        pBonds.push([ci, oa], [ci, ob]);
        pMols.push({ name: 'CO₂', col: '#94a3b8', m: [site[0], site[1]], e: [ex, ey], kind: 'co2' });
      }

      // 6 H2O products (clean lower arc outside mitochondrion & away from label)
      var h2oEnds = [[228,176],[318,144],[362,92],[122,184],[24,180],[-66,174]];
      for (var w = 0; w < 6; w++) {
        var ow = poolO[12 + w], ha = poolH[w * 2], hb = poolH[w * 2 + 1];
        var wx = h2oEnds[w][0], wy = h2oEnds[w][1];
        atoms[ow].e = [wx, wy - 3];
        atoms[ha].e = [wx - 11, wy + 8];
        atoms[hb].e = [wx + 11, wy + 8];
        pBonds.push([ow, ha], [ow, hb]);
        pMols.push({ name: 'H₂O', col: '#38bdf8', m: [site[0], site[1]], e: [wx, wy], kind: 'h2o' });
      }
    } else if (mode === 'animal') {
      // Anaerobic Animal (CYTOPLASM): 1 Glucose -> 2 Lactic acid (C3H6O3) + 2 ATP
      var gluA = addGlucose(-315, -6, [0, 0], [CYTO_SITE.x, CYTO_SITE.y]);
      var lacEnds = [[-220, -112], [-175, 110]];
      for (var l = 0; l < 2; l++) {
        var lx = lacEnds[l][0], ly = lacEnds[l][1];
        var c0 = gluA.C[l * 3], c1 = gluA.C[l * 3 + 1], c2 = gluA.C[l * 3 + 2];
        var o0 = gluA.O[l * 3], o1 = gluA.O[l * 3 + 1], o2 = gluA.O[l * 3 + 2];
        var hs = gluA.H.slice(l * 6, l * 6 + 6);
        // 3 linked carbons in a clear zig-zag backbone: CH3-CH(OH)-COOH (lactic acid)
        atoms[c0].e = [lx - 26, ly + 4];
        atoms[c1].e = [lx,      ly - 7];
        atoms[c2].e = [lx + 26, ly + 4];
        atoms[o0].e = [lx,      ly - 26];
        atoms[o1].e = [lx + 26, ly - 17];
        atoms[o2].e = [lx + 42, ly + 12];
        atoms[hs[0]].e = [lx - 40, ly + 4];
        atoms[hs[1]].e = [lx - 30, ly - 10];
        atoms[hs[2]].e = [lx - 28, ly + 19];
        atoms[hs[3]].e = [lx,      ly + 9];
        atoms[hs[4]].e = [lx + 12, ly - 34];
        atoms[hs[5]].e = [lx + 51, ly + 6];
        pBonds.push([c0, c1], [c1, c2], [c1, o0], [o0, hs[4]], [c1, hs[3]], [c0, hs[0]], [c0, hs[1]], [c0, hs[2]], [c2, o1], [c2, o2], [o2, hs[5]]);
        pMols.push({ name: 'Lactic acid', col: '#f59e0b', m: [site[0], site[1]], e: [lx, ly], kind: 'lactic' });
      }
    } else {
      // Anaerobic Yeast (CYTOPLASM): 1 Glucose -> 2 Ethanol (C2H5OH) + 2 CO2 + 2 ATP
      var gluY = addGlucose(-315, -6, [0, 0], [CYTO_SITE.x, CYTO_SITE.y]);
      var ethEnds = [[-238, -108], [-228, 108]];
      var co2YEnds = [[-95, -135], [-88, 130]];
      // 2 Ethanol: 2C + 1O + 6H each (uses C 0..3, O 0..1, H 0..11)
      for (var e = 0; e < 2; e++) {
        var ex2 = ethEnds[e][0], ey2 = ethEnds[e][1];
        var ec0 = gluY.C[e * 2], ec1 = gluY.C[e * 2 + 1], eo = gluY.O[e];
        var eh = gluY.H.slice(e * 6, e * 6 + 6);
        atoms[ec0].e = [ex2 - 16, ey2];
        atoms[ec1].e = [ex2 + 10, ey2];
        atoms[eo].e  = [ex2 + 30, ey2 - 6];
        atoms[eh[0]].e = [ex2 - 28, ey2 - 9];
        atoms[eh[1]].e = [ex2 - 28, ey2 + 9];
        atoms[eh[2]].e = [ex2 - 16, ey2 - 16];
        atoms[eh[3]].e = [ex2 + 10, ey2 - 16];
        atoms[eh[4]].e = [ex2 + 10, ey2 + 16];
        atoms[eh[5]].e = [ex2 + 41, ey2 + 1];
        pBonds.push([ec0, ec1], [ec1, eo], [ec0, eh[0]], [ec0, eh[1]], [ec0, eh[2]], [ec1, eh[3]], [ec1, eh[4]], [eo, eh[5]]);
        pMols.push({ name: 'Ethanol', col: '#c084fc', m: [site[0], site[1]], e: [ex2, ey2], kind: 'ethanol' });
      }
      // 2 CO2: uses C 4..5 and O 2..5
      for (var yc = 0; yc < 2; yc++) {
        var yci = gluY.C[4 + yc], yoa = gluY.O[2 + yc * 2], yob = gluY.O[3 + yc * 2];
        var qx = co2YEnds[yc][0], qy = co2YEnds[yc][1];
        atoms[yci].e = [qx, qy];
        atoms[yoa].e = [qx - 16, qy];
        atoms[yob].e = [qx + 16, qy];
        pBonds.push([yci, yoa], [yci, yob]);
        pMols.push({ name: 'CO₂', col: '#94a3b8', m: [site[0], site[1]], e: [qx, qy], kind: 'co2' });
      }
    }

    // Build ATP burst stars (32 for Aerobic, 2 for Anaerobic!)
    var nAtp = MODES[mode].atp;
    for (var a = 0; a < nAtp; a++) {
      var ang = (a / nAtp) * Math.PI * 2 + (a % 2) * 0.14;
      var dist = mode === 'aerobic' ? (105 + (a % 3) * 44) : 78;
      if (mode !== 'aerobic') ang = (a === 0 ? -0.55 : 0.55);
      atps.push({
        sx: site[0] + Math.cos(ang) * 14,
        sy: site[1] + Math.sin(ang) * 10,
        ex: site[0] + Math.cos(ang) * dist,
        ey: site[1] + Math.sin(ang) * (mode === 'aerobic' ? dist * 0.72 : dist * 0.65),
        delay: (a / Math.max(1, nAtp)) * 0.22
      });
    }
  }

  /* ═══════════════════════ DRAWING PRIMITIVES ═══════════════════════ */
  function drawHeroMitochondrion(active, glow) {
    ctx.save();
    ctx.translate(MITO.x, MITO.y);
    var rx = MITO.rx, ry = MITO.ry;

    // Warm respiration aura when active
    if (active && glow > 0.01) {
      var aura = ctx.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx * 1.25);
      aura.addColorStop(0, 'rgba(250,204,21,' + (glow * 0.28).toFixed(3) + ')');
      aura.addColorStop(1, 'rgba(250,204,21,0)');
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.ellipse(0, 0, rx * 1.25, ry * 1.35, 0, 0, 6.283); ctx.fill();
    }

    ctx.globalAlpha = active ? 1.0 : 0.34;
    // Outer smooth membrane
    var mg = ctx.createRadialGradient(-rx * 0.15, -ry * 0.2, 20, 0, 0, rx);
    mg.addColorStop(0, active ? '#b45309' : '#475569');
    mg.addColorStop(0.65, active ? '#7c2d12' : '#334155');
    mg.addColorStop(1, active ? '#431407' : '#1e293b');
    ctx.fillStyle = mg;
    ctx.strokeStyle = active ? '#fb923c' : '#64748b';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, 6.283); ctx.fill(); ctx.stroke();

    // Continuous folded inner membrane (clean U-shaped cristae)
    var irx = rx * 0.88, iry = ry * 0.76;
    ctx.fillStyle = active ? 'rgba(251,146,60,0.14)' : 'rgba(148,163,184,0.08)';
    ctx.strokeStyle = active ? '#fdba74' : '#64748b';
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-irx, 0);
    // Top wall with 3 inward folds
    ctx.quadraticCurveTo(-irx, -iry, -irx * 0.64, -iry);
    ctx.lineTo(-irx * 0.57, -iry * 0.18);
    ctx.quadraticCurveTo(-irx * 0.49, iry * 0.14, -irx * 0.41, -iry * 0.18);
    ctx.lineTo(-irx * 0.34, -iry);
    ctx.lineTo(-irx * 0.06, -iry);
    ctx.lineTo(0.01 * irx, -iry * 0.18);
    ctx.quadraticCurveTo(0.09 * irx, iry * 0.14, 0.17 * irx, -iry * 0.18);
    ctx.lineTo(0.24 * irx, -iry);
    ctx.lineTo(0.46 * irx, -iry);
    ctx.lineTo(0.53 * irx, -iry * 0.18);
    ctx.quadraticCurveTo(0.61 * irx, iry * 0.14, 0.69 * irx, -iry * 0.18);
    ctx.lineTo(0.75 * irx, -iry);
    ctx.quadraticCurveTo(irx, -iry, irx, 0);
    // Bottom wall with 2 alternating upward folds
    ctx.quadraticCurveTo(irx, iry, 0.44 * irx, iry);
    ctx.lineTo(0.37 * irx, iry * 0.16);
    ctx.quadraticCurveTo(0.29 * irx, -iry * 0.16, 0.21 * irx, iry * 0.16);
    ctx.lineTo(0.14 * irx, iry);
    ctx.lineTo(-0.14 * irx, iry);
    ctx.lineTo(-0.21 * irx, iry * 0.16);
    ctx.quadraticCurveTo(-0.29 * irx, -iry * 0.16, -0.37 * irx, iry * 0.16);
    ctx.lineTo(-0.44 * irx, iry);
    ctx.quadraticCurveTo(-irx, iry, -irx, 0);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Minimal organelle label
    ctx.globalAlpha = active ? 0.92 : 0.5;
    ctx.fillStyle = active ? '#fed7aa' : '#94a3b8';
    ctx.font = '800 13px Barlow,Arial,sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(active ? 'MITOCHONDRION' : 'MITOCHONDRION (not used)', 0, ry + 22);
    ctx.restore();
  }

  function drawAtom(el, x, y, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    var r = el === 'C' ? 8.5 : (el === 'O' ? 7.2 : 4.6);
    ctx.fillStyle = el === 'C' ? '#334155' : (el === 'O' ? '#ef4444' : '#f8fafc');
    ctx.strokeStyle = el === 'C' ? '#cbd5e1' : (el === 'O' ? '#7f1d1d' : '#64748b');
    ctx.lineWidth = el === 'H' ? 1.2 : 1.7;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.38)';
    ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.28, 0, 6.283); ctx.fill();
    ctx.restore();
  }

  function drawSimpleMolecule(kind, x, y, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    if (kind === 'glucose') {
      ctx.beginPath();
      for (var i = 0; i < 6; i++) {
        var a = i * Math.PI / 3 - Math.PI / 6;
        if (i === 0) ctx.moveTo(Math.cos(a) * 28, Math.sin(a) * 28);
        else ctx.lineTo(Math.cos(a) * 28, Math.sin(a) * 28);
      }
      ctx.closePath();
      ctx.fillStyle = '#f59e0b'; ctx.fill();
      ctx.strokeStyle = '#78350f'; ctx.lineWidth = 3; ctx.stroke();
    } else if (kind === 'o2') {
      ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-7, 0, 8, 0, 6.283); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(7, 0, 8, 0, 6.283); ctx.fill(); ctx.stroke();
    } else if (kind === 'co2') {
      ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#450a0a'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(-13, 0, 6.5, 0, 6.283); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(13, 0, 6.5, 0, 6.283); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#64748b'; ctx.strokeStyle = '#cbd5e1';
      ctx.beginPath(); ctx.arc(0, 0, 7.8, 0, 6.283); ctx.fill(); ctx.stroke();
    } else if (kind === 'h2o') {
      ctx.fillStyle = '#0ea5e9'; ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, -2, 8.5, 0, 6.283); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.arc(-9, 7, 4.6, 0, 6.283); ctx.arc(9, 7, 4.6, 0, 6.283); ctx.fill();
    } else if (kind === 'lactic') {
      // Half-hexagon 3-carbon pill (clearly shows incomplete split!)
      ctx.fillStyle = '#f59e0b'; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.roundRect(-28, -12, 56, 24, 12); ctx.fill(); ctx.stroke();
    } else if (kind === 'ethanol') {
      ctx.fillStyle = '#a855f7'; ctx.strokeStyle = '#3b0764'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.roundRect(-22, -11, 44, 22, 11); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function drawAtpStar(x, y, scale, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;
    var g = ctx.createRadialGradient(0, 0, 1, 0, 0, 14);
    g.addColorStop(0, 'rgba(254,240,138,0.95)');
    g.addColorStop(1, 'rgba(250,204,21,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, 6.283); ctx.fill();
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var r = i % 2 === 0 ? 9 : 4.2, a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = '#fef08a'; ctx.fill();
    ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore();
  }

  function drawPillTag(txt, x, y, col, alpha) {
    if (!S.showLabels || alpha <= 0.04) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '800 12px Barlow,Arial,sans-serif';
    ctx.textAlign = 'center';
    var w = ctx.measureText(txt).width + 12;
    ctx.fillStyle = 'rgba(7,18,27,0.78)';
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 10, w, 17, 5); ctx.fill();
    ctx.fillStyle = col || '#f8fafc';
    ctx.fillText(txt, x, y + 3);
    ctx.restore();
  }

  /* ═══════════════════════ RENDER FRAME ═══════════════════════ */
  function render() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = window.innerWidth, H = window.innerHeight;
    if (!W || !H) return;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    }

    ctx.save(); ctx.scale(dpr, dpr);
    var bg = ctx.createRadialGradient(W * 0.45, H * 0.48, 30, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    bg.addColorStop(0, '#0d2233'); bg.addColorStop(1, '#060f18');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    var sc = Math.min(W / 880, (H - 150) / 460);
    ctx.translate(W / 2, H / 2 - 12);
    ctx.scale(sc, sc);

    var mode = MODES[S.mode];
    var p = S.phase;
    var fadeIn = clamp01(p / 0.08);
    var fadeOut = p > 0.92 && S.autoLoop ? clamp01((1 - p) / 0.08) : 1;
    var vis = fadeIn * fadeOut;

    // 1. Cytoplasm ambient cue + subtle reaction zone in Anaerobic modes
    ctx.fillStyle = 'rgba(148,163,184,0.45)';
    ctx.font = '800 13px Barlow,Arial,sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('CYTOPLASM', -390, -195);

    if (!mode.inMito) {
      var pulse = p > 0.32 && p < 0.72 ? Math.sin(((p - 0.32) / 0.4) * Math.PI) : 0;
      ctx.save();
      ctx.strokeStyle = 'rgba(251,191,36,' + (0.18 + pulse * 0.35).toFixed(2) + ')';
      ctx.setLineDash([6, 6]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(CYTO_SITE.x, CYTO_SITE.y, 82, 0, 6.283); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // 2. Hero Mitochondrion
    var mitoGlow = mode.inMito && p > 0.34 && p < 0.76 ? Math.sin(((p - 0.34) / 0.42) * Math.PI) : 0;
    drawHeroMitochondrion(mode.inMito, mitoGlow);

    // 3. Compute exact continuous positions for every atom
    var tMove = easeInOut(clamp01((p - 0.02) / 0.28));
    var tSplit = easeInOut(clamp01((p - 0.38) / 0.34));
    var vib = (p > 0.28 && p < 0.44) ? Math.sin(((p - 0.28) / 0.16) * Math.PI) * 2.4 : 0;

    var pos = new Array(atoms.length);
    for (var i = 0; i < atoms.length; i++) {
      var a = atoms[i], x, y;
      if (p < 0.38) {
        x = lerp(a.s[0], a.m[0], tMove);
        y = lerp(a.s[1], a.m[1], tMove);
      } else {
        x = lerp(a.m[0], a.e[0], tSplit);
        y = lerp(a.m[1], a.e[1], tSplit) + Math.sin(tSplit * Math.PI) * a.arc;
      }
      if (vib > 0.05) {
        x += Math.sin(S.clock * 42 + i * 1.7) * vib;
        y += Math.cos(S.clock * 38 + i * 2.3) * vib;
      }
      pos[i] = [x, y];
    }

    // 4. Draw molecules (Atoms mode vs Simplified mode)
    var rBondAlpha = clamp01(1 - (p - 0.36) / 0.14) * vis;
    var pBondAlpha = clamp01((p - 0.48) / 0.16) * vis;

    if (S.showAtoms) {
      if (rBondAlpha > 0.02) {
        ctx.strokeStyle = 'rgba(226,232,240,' + (rBondAlpha * 0.65).toFixed(3) + ')';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (var rb = 0; rb < rBonds.length; rb++) {
          var pA = pos[rBonds[rb][0]], pB = pos[rBonds[rb][1]];
          ctx.moveTo(pA[0], pA[1]); ctx.lineTo(pB[0], pB[1]);
        }
        ctx.stroke();
      }
      if (pBondAlpha > 0.02) {
        ctx.strokeStyle = 'rgba(226,232,240,' + (pBondAlpha * 0.72).toFixed(3) + ')';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (var pb = 0; pb < pBonds.length; pb++) {
          var qA = pos[pBonds[pb][0]], qB = pos[pBonds[pb][1]];
          ctx.moveTo(qA[0], qA[1]); ctx.lineTo(qB[0], qB[1]);
        }
        ctx.stroke();
      }
      for (var ai = 0; ai < atoms.length; ai++) {
        drawAtom(atoms[ai].el, pos[ai][0], pos[ai][1], vis);
      }
    } else {
      // Simplified molecule shapes (no individual atoms)
      if (rBondAlpha > 0.02) {
        for (var rm = 0; rm < rMols.length; rm++) {
          var rObj = rMols[rm];
          drawSimpleMolecule(rObj.kind, lerp(rObj.s[0], rObj.m[0], tMove), lerp(rObj.s[1], rObj.m[1], tMove), rBondAlpha);
        }
      }
      if (pBondAlpha > 0.02) {
        for (var pm = 0; pm < pMols.length; pm++) {
          var pObj = pMols[pm];
          drawSimpleMolecule(pObj.kind, lerp(pObj.m[0], pObj.e[0], tSplit), lerp(pObj.m[1], pObj.e[1], tSplit), pBondAlpha);
        }
      }
    }

    // 5. Minimal Molecule Labels (Reactants fade out, Products fade in)
    var rLblA = clamp01(1 - (p - 0.24) / 0.12) * vis;
    if (rLblA > 0.04) {
      drawPillTag('Glucose', lerp(rMols[0].s[0], rMols[0].m[0], tMove), lerp(rMols[0].s[1], rMols[0].m[1], tMove) + 64, '#fde68a', rLblA);
      if (S.mode === 'aerobic') {
        drawPillTag('6 O₂', lerp(-135, MITO.x - 30, tMove), lerp(-196, MITO.y - 88, tMove), '#fca5a5', rLblA);
      }
    }
    var pLblA = clamp01((p - 0.64) / 0.12) * vis;
    if (pLblA > 0.04) {
      for (var lm = 0; lm < pMols.length; lm++) {
        var lo = pMols[lm];
        var dyL = lo.kind === 'lactic' || lo.kind === 'ethanol' ? 34 : 23;
        drawPillTag(lo.name, lo.e[0], lo.e[1] + dyL, lo.col, pLblA);
      }
    }

    // 6. Glowing ATP Burst (32 stars in Aerobic vs 2 in Anaerobic!)
    var releasedCount = 0;
    for (var ti = 0; ti < atps.length; ti++) {
      var st = atps[ti];
      var localT = clamp01((p - (0.42 + st.delay)) / 0.28);
      if (localT > 0.01) {
        if (localT > 0.25) releasedCount++;
        var eT = easeOut(localT);
        var ax = lerp(st.sx, st.ex, eT);
        var ay = lerp(st.sy, st.ey, eT);
        var aAlpha = Math.min(1, localT * 3) * fadeOut;
        drawAtpStar(ax, ay, 0.75 + 0.35 * Math.sin(eT * Math.PI), aAlpha);
      }
    }

    ctx.restore();

    // 7. Smooth Visual ATP Yield Meter (always scaled out of 32 so Aerobic vs Anaerobic contrast is instant!)
    var pct = (releasedCount / 32) * 100;
    atpFill.style.width = pct.toFixed(1) + '%';
    atpVal.textContent = releasedCount + ' / ' + mode.atp;
  }

  /* ═══════════════════════ UI WIRING & LOOP ═══════════════════════ */
  function setMode(m) {
    S.mode = m;
    S.phase = 0;
    eqPill.textContent = MODES[m].eq;
    Array.prototype.forEach.call(document.querySelectorAll('[data-mode]'), function (b) {
      b.classList.toggle('on', b.dataset.mode === m);
    });
    buildReaction();
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-mode]'), function (b) {
    b.onclick = function () { setMode(b.dataset.mode); };
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-spd]'), function (b) {
    b.onclick = function () {
      S.speed = parseFloat(b.dataset.spd) || 1;
      Array.prototype.forEach.call(document.querySelectorAll('[data-spd]'), function (x) { x.classList.toggle('on', x === b); });
    };
  });
  var dirty = true;
  window.addEventListener('resize', function () { dirty = true; });

  btnPause.onclick = function () {
    S.paused = !S.paused;
    if (!S.paused && S.phase >= 1) S.phase = 0;
    btnPause.textContent = S.paused ? '▶ Play' : '❚❚ Pause';
    dirty = true;
  };
  btnStep.onclick = function () {
    S.phase = 0;
    if (S.paused) { S.paused = false; btnPause.textContent = '❚❚ Pause'; }
    dirty = true;
  };
  chkAuto.onchange = function () { S.autoLoop = chkAuto.checked; };
  chkAtoms.onchange = function () {
    S.showAtoms = chkAtoms.checked;
    atomKey.classList.toggle('hidden', !S.showAtoms);
    dirty = true;
  };
  chkLabels.onchange = function () { S.showLabels = chkLabels.checked; dirty = true; };

  setMode('aerobic');

  var lastT = performance.now();
  function loop(now) {
    requestAnimationFrame(loop);
    var dt = Math.min((now - lastT) / 1000, 0.05);
    lastT = now;
    if (document.hidden) return;
    if (!S.paused) {
      S.clock += dt;
      S.phase += (dt / 7.8) * S.speed;
      if (S.phase >= 1) {
        if (S.autoLoop) S.phase = 0;
        else { S.phase = 1; S.paused = true; btnPause.textContent = '▶ Play'; }
      }
      dirty = true;
    }
    if (dirty) {
      dirty = false;
      render();
    }
  }
  requestAnimationFrame(loop);
})();
