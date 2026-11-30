/* Cakebread Science — Enzyme Lock-and-Key & Denaturation Lab
   100% visually coherent with Biology 2c slides (S36–S49):
   - Active enzyme: teal-green (#2b8a6e / #0d4d3c) globular body with U-notch active site
   - Denatured enzyme: coral-red (#ef5350 / #8e0000) warped active site
   - Substrate: amber-orange (#f39c12 / #a35f00) rectangle with dashed cleavage line
   - Iodine spotting tile: blue-black (#15152e) starch left vs yellow-brown (#c27a2c) starch gone */
(function () {
  'use strict';

  var ENZYMES = {
    amylase: {
      id: 'amylase',
      name: 'Amylase',
      where: 'Mouth & small intestine',
      optTemp: 37,
      optPh: 7.0,
      phWidth: 2.3,
      color: '#1f6e8c',
      subName: 'Starch',
      prodName: 'Maltose (sugar)'
    },
    pepsin: {
      id: 'pepsin',
      name: 'Pepsin (protease)',
      where: 'Stomach acid',
      optTemp: 37,
      optPh: 2.0,
      phWidth: 1.7,
      color: '#8e24aa',
      subName: 'Protein',
      prodName: 'Amino acids'
    },
    lipase: {
      id: 'lipase',
      name: 'Lipase',
      where: 'Small intestine',
      optTemp: 37,
      optPh: 8.0,
      phWidth: 2.1,
      color: '#2e7d32',
      subName: 'Lipid (fat)',
      prodName: 'Fatty acids + glycerol'
    }
  };

  /* ═══════════════════════ STATE ═══════════════════════ */
  var S = {
    tab: 'sim', // sim | practical
    enzId: 'amylase',
    temp: 37,
    ph: 7.0,
    graphMode: 'temp', // temp | ph
    paused: false,
    productsMade: 0,
    recentCleaves: [], // timestamps for live reactions/min readout
    enzymes: [],
    substrates: [],
    products: [],
    sparks: []
  };

  /* ═══════════════════════ RATE & DENATURATION MATH ═══════════════════════ */
  function tempRateCurve(T, optT) {
    if (T <= 0) return 0.04;
    if (T <= optT) {
      // Smooth kinetic rise (Q10-like) up to 1.0 at optT
      return 0.04 + 0.96 * Math.pow(T / optT, 1.55);
    }
    // Steep asymmetric drop above optimum (Bio 2c S42)
    var over = (T - optT) / 24;
    return Math.max(0, Math.exp(-3.4 * over * over) * Math.max(0, 1 - (T - optT) / 26));
  }

  function phRateCurve(ph, enz) {
    var d = (ph - enz.optPh) / enz.phWidth;
    var val = Math.exp(-1.7 * d * d);
    return val < 0.03 ? 0 : val;
  }

  function currentPhDenat(ph, enz) {
    var d = Math.abs(ph - enz.optPh) / enz.phWidth;
    if (d <= 0.75) return 0;
    return Math.min(1, (d - 0.75) / 1.05);
  }

  function avgHeatDenat() {
    if (!S.enzymes.length) return 0;
    var sum = 0;
    S.enzymes.forEach(function (e) { sum += e.heatDenat; });
    return sum / S.enzymes.length;
  }

  function effectiveRate01() {
    var enz = ENZYMES[S.enzId];
    var intactFrac = Math.max(0, 1 - avgHeatDenat());
    var kinetic = S.temp <= enz.optTemp
      ? (0.06 + 0.94 * Math.pow(Math.max(0, S.temp) / enz.optTemp, 1.5))
      : 1.05;
    var phFac = phRateCurve(S.ph, enz);
    var theoretical = tempRateCurve(S.temp, enz.optTemp) * phFac;
    // If permanently heat-denatured, even cooling back down keeps rate near 0!
    return Math.min(theoretical, intactFrac * kinetic * phFac);
  }

  /* ═══════════════════════ DOM REFS ═══════════════════════ */
  var tabSim = document.getElementById('tab-sim');
  var tabPrac = document.getElementById('tab-prac');
  var paneSim = document.getElementById('pane-sim');
  var panePrac = document.getElementById('pane-prac');

  var enzPicker = document.getElementById('enz-picker');
  var rngTemp = document.getElementById('rng-temp');
  var rngPh = document.getElementById('rng-ph');
  var valTemp = document.getElementById('val-temp');
  var valPh = document.getElementById('val-ph');
  var btnPause = document.getElementById('btn-pause');
  var btnFresh = document.getElementById('btn-fresh');
  var btnCoolDemo = document.getElementById('btn-cool-demo');
  var statusBox = document.getElementById('status-box');
  var gtabTemp = document.getElementById('gtab-temp');
  var gtabPh = document.getElementById('gtab-ph');
  var graphWrap = document.getElementById('graph-svg-wrap');
  var metRate = document.getElementById('met-rate');
  var metActive = document.getElementById('met-active');
  var metProds = document.getElementById('met-prods');

  var canvas = document.getElementById('chamber-canvas');
  var ctx = canvas ? canvas.getContext('2d') : null;

  /* ═══════════════════════ INIT PARTICLES ═══════════════════════ */
  var CW = 560, CH = 360;

  function spawnSubstrate() {
    var ang = Math.random() * Math.PI * 2;
    return {
      x: 34 + Math.random() * (CW - 68),
      y: 34 + Math.random() * (CH - 68),
      vx: Math.cos(ang),
      vy: Math.sin(ang),
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 1.4,
      boundTo: null,
      cooldown: 0
    };
  }

  function resetParticles() {
    S.enzymes = [];
    S.substrates = [];
    S.products = [];
    S.sparks = [];
    S.productsMade = 0;
    S.recentCleaves = [];

    // 6 enzymes arranged smoothly in 2x3 grid with gentle drift
    for (var r = 0; r < 2; r++) {
      for (var c = 0; c < 3; c++) {
        var ang = Math.random() * Math.PI * 2;
        S.enzymes.push({
          x: 105 + c * 175 + (Math.random() - 0.5) * 28,
          y: 100 + r * 160 + (Math.random() - 0.5) * 24,
          vx: Math.cos(ang) * 0.35,
          vy: Math.sin(ang) * 0.35,
          rot: (Math.random() - 0.5) * 0.6,
          heatDenat: 0, // 0 = intact active site, 1 = permanently denatured by heat!
          busy: null,
          busyTimer: 0
        });
      }
    }
    for (var i = 0; i < 18; i++) {
      S.substrates.push(spawnSubstrate());
    }
    updateUI();
  }

  /* ═══════════════════════ BIO 2C CANVAS RENDERER ═══════════════════════ */
  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpHex(h1, h2, t) {
    var c1 = parseInt(h1.slice(1), 16), c2 = parseInt(h2.slice(1), 16);
    var r = Math.round(lerp((c1 >> 16) & 255, (c2 >> 16) & 255, t));
    var g = Math.round(lerp((c1 >> 8) & 255, (c2 >> 8) & 255, t));
    var b = Math.round(lerp(c1 & 255, c2 & 255, t));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  // Draw enzyme matching Bio 2c S36 & S45 globular body + U-notch -> warped red denatured shape
  function drawEnzyme(e, denat, nowSec) {
    ctx.save();
    ctx.translate(e.x, e.y);
    // Thermal jiggle increases at high temperatures
    var vib = S.temp > 42 ? (S.temp - 42) * 0.08 : 0;
    if (vib > 0 && !S.paused) {
      ctx.translate(Math.sin(nowSec * 45 + e.x) * vib, Math.cos(nowSec * 52 + e.y) * vib);
    }
    ctx.rotate(e.rot);

    var fill = lerpHex('#2b8a6e', '#ef5350', denat);
    var stroke = lerpHex('#0d4d3c', '#8e0000', denat);

    // Glow briefly when enzyme-substrate complex is formed
    if (e.busy) {
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(243, 156, 18, 0.24)';
      ctx.fill();
    }

    // Morph U-shaped complementary active site notch into warped flattened denatured top (Bio 2c S45!)
    var notchL = lerp(-10, -14, denat);
    var notchR = lerp(10, 16, denat);
    var notchDepth = lerp(-6, -22, denat); // intact cuts deep to y=-6; denatured flattens/bulges up to -22!
    var bulgeMid = lerp(-6, -15, denat);

    ctx.beginPath();
    ctx.moveTo(-28, 4);
    ctx.bezierCurveTo(-32, -16, -20, -28, notchL, -28);
    if (denat < 0.15) {
      // Crisp square U-notch active site (exact match to Bio 2c S36 & S45)
      ctx.lineTo(notchL, notchDepth);
      ctx.lineTo(notchR, notchDepth);
      ctx.lineTo(notchR, -28);
    } else {
      // Warped wavy denatured active site (exact match to Bio 2c S45 right panel)
      ctx.quadraticCurveTo(-4, notchDepth + 7 * denat, 2, bulgeMid);
      ctx.quadraticCurveTo(10, notchDepth - 4 * denat, notchR, -26);
    }
    ctx.bezierCurveTo(24, -26, 33, -12, 29, 8);
    ctx.bezierCurveTo(25, 27, 12, 32, 0, 31);
    ctx.bezierCurveTo(-15, 30, -25, 22, -28, 4);
    ctx.closePath();

    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = stroke;
    ctx.stroke();

    // Subtle label inside enzyme
    ctx.fillStyle = '#fff';
    ctx.font = '800 9.5px Barlow, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(denat > 0.55 ? 'DENAT.' : 'ENZYME', 0, 17);

    ctx.restore();
  }

  function drawRoundRect(x, y, w, h, r) {
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, h, r);
      return;
    }
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawSubstrate(sub) {
    ctx.save();
    ctx.translate(sub.x, sub.y);
    ctx.rotate(sub.rot);
    // Warm amber rounded rectangle with dashed centre cleavage line (Bio 2c S36!)
    var w = 18, h = 20;
    ctx.beginPath();
    drawRoundRect(-w / 2, -h / 2, w, h, 4);
    ctx.fillStyle = '#f39c12';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#a35f00';
    ctx.stroke();

    ctx.setLineDash([3, 2.5]);
    ctx.beginPath();
    ctx.moveTo(0, -h / 2 + 1);
    ctx.lineTo(0, h / 2 - 1);
    ctx.strokeStyle = '#a35f00';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawProduct(pr) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, pr.life));
    ctx.translate(pr.x, pr.y);
    ctx.rotate(pr.rot);
    ctx.beginPath();
    drawRoundRect(-4.5, -9, 9, 18, 3);
    ctx.fillStyle = '#f7b731';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#a35f00';
    ctx.stroke();
    ctx.restore();
  }

  function stepSim(dt) {
    if (S.paused) return;
    var enzCfg = ENZYMES[S.enzId];
    var phDen = currentPhDenat(S.ph, enzCfg);

    // Kinetic speed scales realistically with temperature (0 °C slow, 37 °C brisk, 70 °C very fast)
    var speedMult = 18 + Math.max(0, S.temp) * 2.15;

    // 1. Update enzymes & irreversible heat denaturation above 44 °C!
    S.enzymes.forEach(function (e) {
      if (S.temp > 44) {
        // Rate of irreversible bond breaking increases sharply with temperature
        var denRate = Math.pow((S.temp - 44) / 14, 2.2) * 0.55;
        e.heatDenat = Math.min(1, e.heatDenat + denRate * dt);
      }

      var totalDen = Math.max(e.heatDenat, phDen);

      // Gentle Brownian motion of enzymes
      e.x += e.vx * speedMult * 0.22 * dt;
      e.y += e.vy * speedMult * 0.22 * dt;
      if (e.x < 42) { e.x = 42; e.vx = Math.abs(e.vx); }
      if (e.x > CW - 42) { e.x = CW - 42; e.vx = -Math.abs(e.vx); }
      if (e.y < 42) { e.y = 42; e.vy = Math.abs(e.vy); }
      if (e.y > CH - 42) { e.y = CH - 42; e.vy = -Math.abs(e.vy); }

      // If holding a substrate in an enzyme-substrate complex
      if (e.busy) {
        if (totalDen > 0.55) {
          // Denatured mid-reaction -> eject substrate unbroken!
          e.busy.boundTo = null;
          e.busy.cooldown = 0.7;
          e.busy = null;
          e.busyTimer = 0;
        } else {
          e.busyTimer -= dt;
          // Pin substrate neatly inside the U-notch active site
          var nx = e.x + Math.sin(e.rot) * 18;
          var ny = e.y - Math.cos(e.rot) * 18;
          e.busy.x = nx;
          e.busy.y = ny;
          e.busy.rot = e.rot;

          if (e.busyTimer <= 0) {
            // Catalyse! Split into 2 product halves and keep enzyme unchanged!
            var ejectAng = e.rot - Math.PI / 2;
            for (var side = -1; side <= 1; side += 2) {
              S.products.push({
                x: nx + Math.cos(e.rot) * (side * 6),
                y: ny + Math.sin(e.rot) * (side * 6),
                vx: (Math.cos(ejectAng) + Math.cos(e.rot) * side * 0.5) * 68,
                vy: (Math.sin(ejectAng) + Math.sin(e.rot) * side * 0.5) * 68,
                rot: e.rot + side * 0.25,
                vrot: side * 2.4,
                life: 1.5
              });
            }
            S.productsMade += 1;
            S.recentCleaves.push(performance.now());
            // Respawn substrate at edge so chamber stays steady-state
            var s = e.busy;
            s.boundTo = null;
            s.x = Math.random() < 0.5 ? 20 : CW - 20;
            s.y = 26 + Math.random() * (CH - 52);
            var a2 = Math.random() * Math.PI * 2;
            s.vx = Math.cos(a2); s.vy = Math.sin(a2);
            s.cooldown = 0.6;
            e.busy = null;
          }
        }
      }
    });

    // 2. Move free substrates & check active-site collisions
    S.substrates.forEach(function (sub) {
      if (sub.boundTo) return;
      if (sub.cooldown > 0) sub.cooldown -= dt;

      sub.x += sub.vx * speedMult * dt;
      sub.y += sub.vy * speedMult * dt;
      sub.rot += sub.vrot * (0.4 + S.temp / 40) * dt;

      if (sub.x < 16) { sub.x = 16; sub.vx = Math.abs(sub.vx); }
      if (sub.x > CW - 16) { sub.x = CW - 16; sub.vx = -Math.abs(sub.vx); }
      if (sub.y < 16) { sub.y = 16; sub.vy = Math.abs(sub.vy); }
      if (sub.y > CH - 16) { sub.y = CH - 16; sub.vy = -Math.abs(sub.vy); }

      if (sub.cooldown > 0) return;

      for (var i = 0; i < S.enzymes.length; i++) {
        var e = S.enzymes[i];
        var dx = sub.x - e.x, dy = sub.y - e.y;
        var dist = Math.hypot(dx, dy);
        if (dist < 34) {
          var totalDen = Math.max(e.heatDenat, phDen);
          if (totalDen > 0.48) {
            // Denatured bounce-off with crisp red X spark!
            var nx = dx / (dist || 1), ny = dy / (dist || 1);
            sub.vx = nx; sub.vy = ny;
            sub.x = e.x + nx * 36;
            sub.y = e.y + ny * 36;
            sub.cooldown = 0.45;
            S.sparks.push({ x: (sub.x + e.x) / 2, y: (sub.y + e.y) / 2, life: 0.55 });
          } else if (!e.busy) {
            // Complementary fit! Lock into enzyme-substrate complex
            e.busy = sub;
            e.busyTimer = Math.max(0.24, 0.55 - S.temp * 0.005);
            sub.boundTo = e;
          } else {
            // Enzyme occupied — bounce gently
            var nx2 = dx / (dist || 1), ny2 = dy / (dist || 1);
            sub.vx = nx2; sub.vy = ny2;
            sub.cooldown = 0.25;
          }
          break;
        }
      }
    });

    // 3. Move & fade products + red X bounce sparks
    for (var p = S.products.length - 1; p >= 0; p--) {
      var pr = S.products[p];
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.rot += pr.vrot * dt;
      pr.life -= dt * 0.75;
      if (pr.life <= 0) S.products.splice(p, 1);
    }
    for (var k = S.sparks.length - 1; k >= 0; k--) {
      S.sparks[k].life -= dt * 1.4;
      if (S.sparks[k].life <= 0) S.sparks.splice(k, 1);
    }
  }

  function renderChamber(nowSec) {
    if (!ctx || S.tab !== 'sim') return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }

    ctx.save();
    ctx.scale((rect.width * dpr) / CW, (rect.height * dpr) / CH);

    // Subtle warm/cool water-bath tint matching temperature
    var bg = S.temp >= 52 ? '#fff5f5' : (S.temp <= 12 ? '#f2f8ff' : '#fbfaf6');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CW, CH);

    var enzCfg = ENZYMES[S.enzId];
    var phDen = currentPhDenat(S.ph, enzCfg);

    S.enzymes.forEach(function (e) {
      drawEnzyme(e, Math.max(e.heatDenat, phDen), nowSec);
    });
    S.substrates.forEach(drawSubstrate);
    S.products.forEach(drawProduct);

    // Draw red X sparks where substrates failed to fit denatured active sites
    S.sparks.forEach(function (sp) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sp.life * 1.8);
      ctx.fillStyle = '#c62828';
      ctx.font = '900 18px Barlow, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✘', sp.x, sp.y + 6);
      ctx.restore();
    });

    // Top-right corner live reaction label
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    drawRoundRect(10, 10, 232, 28, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#111';
    ctx.font = '700 13px Barlow, Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(enzCfg.subName + '  →  ' + enzCfg.prodName, 18, 28);

    ctx.restore();
  }

  /* ═══════════════════════ LIVE BIO 2C EXAM GRAPHS ═══════════════════════ */
  function renderGraph() {
    var enz = ENZYMES[S.enzId];
    var heatD = avgHeatDenat();
    var eff = effectiveRate01();

    if (S.graphMode === 'temp') {
      var X = function (t) { return 54 + (t / 70) * 410; };
      var Y = function (r) { return 212 - r * 172; };
      var pts = [];
      for (var t = 0; t <= 70; t += 1) {
        pts.push((t === 0 ? 'M' : 'L') + X(t).toFixed(1) + ' ' + Y(tempRateCurve(t, enz.optTemp)).toFixed(1));
      }
      var cx = X(S.temp);
      var cyTheory = Y(tempRateCurve(S.temp, enz.optTemp));
      var cyActual = Y(eff);
      var cooledDenat = heatD > 0.65 && S.temp < 48;

      graphWrap.innerHTML =
        '<svg viewBox="0 0 490 258" role="img" aria-label="Rate of enzyme reaction vs temperature graph" font-family="Barlow,Arial,sans-serif">' +
        '<rect x="' + X(48).toFixed(1) + '" y="26" width="' + (X(70) - X(48)).toFixed(1) + '" height="186" fill="#fdecea" opacity="0.72"/>' +
        '<text x="' + X(59).toFixed(1) + '" y="44" text-anchor="middle" font-size="12" font-weight="800" fill="#8e0000">Denatured zone</text>' +
        '<path d="M54 26 V212 H472" fill="none" stroke="#111" stroke-width="2.5"/>' +
        [0, 10, 20, 30, 40, 50, 60, 70].map(function (v) {
          return '<line x1="' + X(v).toFixed(1) + '" y1="212" x2="' + X(v).toFixed(1) + '" y2="218" stroke="#111" stroke-width="2"/>' +
            '<text x="' + X(v).toFixed(1) + '" y="233" text-anchor="middle" font-size="12" font-weight="700" fill="#333">' + v + '</text>';
        }).join('') +
        '<line x1="' + X(37).toFixed(1) + '" y1="36" x2="' + X(37).toFixed(1) + '" y2="212" stroke="#2b8a6e" stroke-dasharray="4 4" stroke-width="1.8"/>' +
        '<text x="' + X(37).toFixed(1) + '" y="22" text-anchor="middle" font-size="12" font-weight="800" fill="#0d4d3c">Optimum (37 °C)</text>' +
        '<path d="' + pts.join(' ') + '" fill="none" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/>' +
        '<text x="262" y="252" text-anchor="middle" font-size="13" font-weight="700" fill="#111">Temperature / °C</text>' +
        '<text x="18" y="122" text-anchor="middle" font-size="13" font-weight="700" fill="#111" transform="rotate(-90 18 122)">Rate of reaction</text>' +
        (cooledDenat
          ? '<line x1="' + cx.toFixed(1) + '" y1="' + cyTheory.toFixed(1) + '" x2="' + cx.toFixed(1) + '" y2="' + cyActual.toFixed(1) + '" stroke="#8e0000" stroke-dasharray="3 3" stroke-width="2"/>' +
            '<circle cx="' + cx.toFixed(1) + '" cy="' + cyActual.toFixed(1) + '" r="8" fill="#ef5350" stroke="#111" stroke-width="2.5"/>' +
            '<text x="' + Math.min(410, cx + 12).toFixed(1) + '" y="' + (cyActual - 6).toFixed(1) + '" font-size="12" font-weight="800" fill="#8e0000">Still denatured!</text>'
          : '<circle cx="' + cx.toFixed(1) + '" cy="' + cyActual.toFixed(1) + '" r="8" fill="#f39c12" stroke="#111" stroke-width="2.5"/>') +
        '</svg>';
    } else {
      var Xp = function (p) { return 54 + (p / 14) * 410; };
      var Yp = function (r) { return 212 - r * 172; };
      var curves = '';
      ['pepsin', 'amylase', 'lipase'].forEach(function (id) {
        var ec = ENZYMES[id];
        var pts = [];
        for (var p = 0; p <= 14; p += 0.2) {
          pts.push((p === 0 ? 'M' : 'L') + Xp(p).toFixed(1) + ' ' + Yp(phRateCurve(p, ec)).toFixed(1));
        }
        var active = id === S.enzId;
        curves += '<path d="' + pts.join(' ') + '" fill="none" stroke="' + ec.color + '" stroke-width="' + (active ? 4.2 : 2) + '" ' + (active ? '' : 'stroke-dasharray="5 4" opacity="0.45"') + '/>';
        curves += '<text x="' + Xp(ec.optPh).toFixed(1) + '" y="' + (active ? 26 : 38) + '" text-anchor="middle" font-size="' + (active ? 12.5 : 11) + '" font-weight="800" fill="' + ec.color + '">' + ec.name.split(' ')[0] + ' (pH ' + ec.optPh + ')</text>';
      });

      var cxp = Xp(S.ph);
      var cyp = Yp(phRateCurve(S.ph, enz) * (1 - heatD));

      graphWrap.innerHTML =
        '<svg viewBox="0 0 490 258" role="img" aria-label="Rate of enzyme reaction vs pH graph" font-family="Barlow,Arial,sans-serif">' +
        '<path d="M54 26 V212 H472" fill="none" stroke="#111" stroke-width="2.5"/>' +
        [0, 2, 4, 6, 7, 8, 10, 12, 14].map(function (v) {
          return '<line x1="' + Xp(v).toFixed(1) + '" y1="212" x2="' + Xp(v).toFixed(1) + '" y2="218" stroke="#111" stroke-width="2"/>' +
            '<text x="' + Xp(v).toFixed(1) + '" y="233" text-anchor="middle" font-size="12" font-weight="700" fill="#333">' + v + '</text>';
        }).join('') +
        curves +
        '<circle cx="' + cxp.toFixed(1) + '" cy="' + cyp.toFixed(1) + '" r="8" fill="#f39c12" stroke="#111" stroke-width="2.5"/>' +
        '<text x="262" y="252" text-anchor="middle" font-size="13" font-weight="700" fill="#111">pH (0 = strongly acidic · 7 = neutral · 14 = alkaline)</text>' +
        '<text x="18" y="122" text-anchor="middle" font-size="13" font-weight="700" fill="#111" transform="rotate(-90 18 122)">Rate of reaction</text>' +
        '</svg>';
    }
  }

  function updateUI() {
    var enz = ENZYMES[S.enzId];
    valTemp.textContent = S.temp + ' °C';
    valPh.textContent = 'pH ' + S.ph.toFixed(1);

    var heatD = avgHeatDenat();
    var phD = currentPhDenat(S.ph, enz);
    var totalD = Math.max(heatD, phD);
    var intactCount = S.enzymes.filter(function (e) { return Math.max(e.heatDenat, phD) < 0.5; }).length;
    var ratePct = Math.round(effectiveRate01() * 100);

    metRate.textContent = ratePct + '%';
    metActive.textContent = intactCount + ' / ' + S.enzymes.length;
    metProds.textContent = String(S.productsMade);

    // Show "Cool back to 37 °C" demo button when enzymes are heat-denatured at high temp!
    btnCoolDemo.classList.toggle('hidden', !(S.temp >= 55 && heatD > 0.5));

    // Biology status explanation matching Bio 2c exact phrasing
    statusBox.classList.remove('cold', 'denat');
    if (heatD > 0.65 && S.temp < 48) {
      statusBox.classList.add('denat');
      statusBox.innerHTML = '<strong>Still denatured after cooling back to ' + S.temp + ' °C!</strong>Heat broke the bonds holding the active site in shape <b>permanently</b>. Cooling down does NOT un-denature the enzyme — click <b>Fresh enzymes</b> to reset.';
    } else if (S.temp >= 52 || heatD > 0.55) {
      statusBox.classList.add('denat');
      statusBox.innerHTML = '<strong>Too hot — enzymes denatured!</strong>High heat breaks bonds inside the protein so the <b>active site changes shape</b>. ' + enz.subName + ' is no longer complementary and bounces off (✘).';
    } else if (phD > 0.55) {
      statusBox.classList.add('denat');
      statusBox.innerHTML = '<strong>Extreme pH for ' + enz.name + ' (optimum pH ' + enz.optPh + ') — denatured!</strong>The wrong pH disrupts bonds holding the active site together, so its shape changes and ' + enz.subName.toLowerCase() + ' no longer fits.';
    } else if (S.temp <= 15) {
      statusBox.classList.add('cold');
      statusBox.innerHTML = '<strong>Cold (' + S.temp + ' °C) — slow rate, NOT denatured!</strong>Enzymes keep their teal complementary active site, but molecules have low kinetic energy and move slowly, causing far fewer successful collisions.';
    } else if (Math.abs(S.temp - enz.optTemp) <= 5 && Math.abs(S.ph - enz.optPh) <= 0.8) {
      statusBox.innerHTML = '<strong>Near optimum (' + enz.optTemp + ' °C, pH ' + enz.optPh + ') — fastest rate!</strong>Molecules have high kinetic energy so frequent successful collisions form <b>enzyme–substrate complexes</b>, breaking ' + enz.subName.toLowerCase() + ' into ' + enz.prodName.toLowerCase() + '.';
    } else {
      statusBox.innerHTML = '<strong>Active — working below peak rate.</strong>Warmer temperatures up to 37 °C increase kinetic energy and collision frequency; moving closer to pH ' + enz.optPh + ' keeps the active site complementary.';
    }

    renderGraph();
  }

  /* ═══════════════════════ PRACTICAL TAB: AMYLASE & IODINE TILE (Bio 2c S47–S49) ═══════════════════════ */
  var PRAC_RUNS = [
    { id: '10', label: '10 °C', temp: 10, clearSec: 300, note: 'Cold: low kinetic energy → slow breakdown.' },
    { id: '20', label: '20 °C', temp: 20, clearSec: 150, note: 'Warmer: faster collisions → clears in 150 s.' },
    { id: '37', label: '37 °C', temp: 37, clearSec: 60, note: 'Optimum: fastest collisions, starch gone in 60 s!' },
    { id: '50', label: '50 °C', temp: 50, clearSec: 210, note: 'Too hot: many amylase molecules denaturing → slower.' },
    { id: '70', label: '70 °C', temp: 70, clearSec: null, note: 'Denatured: active site changed shape → starch never digested!' },
    { id: 'boiled', label: 'Boiled control', temp: null, clearSec: null, note: 'Control: boiled (denatured) amylase proves the enzyme causes starch breakdown.' }
  ];

  var pracState = {
    selected: '37',
    running: false,
    timerId: null,
    results: {} // id -> { clearSec, rate }
  };

  var tempPills = document.getElementById('temp-pills');
  var tileWells = document.getElementById('tile-wells');
  var btnRunPrac = document.getElementById('btn-run-prac');
  var btnClearPrac = document.getElementById('btn-clear-prac');
  var pracMsg = document.getElementById('prac-msg');
  var pracTbody = document.getElementById('prac-tbody');
  var pracGraphWrap = document.getElementById('prac-graph-wrap');

  function buildPracticalUI() {
    tempPills.innerHTML = PRAC_RUNS.map(function (r) {
      return '<button type="button" class="tpill' + (r.id === pracState.selected ? ' on' : '') + (pracState.results[r.id] ? ' done' : '') + '" data-pid="' + r.id + '">' + r.label + (pracState.results[r.id] ? ' ✓' : '') + '</button>';
    }).join('');
    tempPills.querySelectorAll('.tpill').forEach(function (b) {
      b.addEventListener('click', function () {
        if (pracState.running) return;
        pracState.selected = b.dataset.pid;
        buildPracticalUI();
        resetTileVisuals();
      });
    });

    // Results table
    var rows = PRAC_RUNS.filter(function (r) { return pracState.results[r.id]; });
    if (!rows.length) {
      pracTbody.innerHTML = '<tr><td colspan="3" style="color:#666">Pick a temperature above and click <b>Run test</b> to collect data.</td></tr>';
    } else {
      pracTbody.innerHTML = rows.map(function (r) {
        var res = pracState.results[r.id];
        return '<tr><td><b>' + r.label + '</b></td><td>' + (res.clearSec ? res.clearSec + ' s' : 'Never (>360 s)') + '</td><td><b>' + res.rate.toFixed(4) + ' s⁻¹</b></td></tr>';
      }).join('');
    }
    renderPracGraph();
  }

  function resetTileVisuals() {
    tileWells.innerHTML = '';
    for (var i = 1; i <= 12; i++) {
      var sec = i * 30;
      tileWells.innerHTML += '<div class="well-cell"><div class="well-cup"><div class="well-drop" id="well-' + i + '"></div></div>' + sec + ' s</div>';
    }
    pracMsg.textContent = 'Ready: starch + amylase warmed separately for 10 min, then mixed. Click Run test to sample every 30 s.';
  }

  function renderPracGraph() {
    var X = function (t) { return 54 + (t / 75) * 390; };
    var Y = function (r) { return 188 - (r / 0.02) * 150; };
    var measured = PRAC_RUNS.filter(function (r) { return r.temp !== null && pracState.results[r.id]; });
    var poly = measured.length >= 2
      ? '<path d="' + measured.map(function (r, i) { return (i ? 'L' : 'M') + X(r.temp).toFixed(1) + ' ' + Y(pracState.results[r.id].rate).toFixed(1); }).join(' ') + '" fill="none" stroke="#c0392b" stroke-width="3"/>'
      : '';
    var dots = measured.map(function (r) {
      var rate = pracState.results[r.id].rate;
      return '<circle cx="' + X(r.temp).toFixed(1) + '" cy="' + Y(rate).toFixed(1) + '" r="6" fill="#005e22" stroke="#111" stroke-width="2"/>';
    }).join('');

    pracGraphWrap.innerHTML =
      '<svg viewBox="0 0 470 226" role="img" aria-label="Measured rate (1 divided by time) vs temperature graph" font-family="Barlow,Arial,sans-serif">' +
      '<path d="M54 24 V188 H452" fill="none" stroke="#111" stroke-width="2.5"/>' +
      [0, 10, 20, 30, 40, 50, 60, 70].map(function (v) {
        return '<text x="' + X(v).toFixed(1) + '" y="206" text-anchor="middle" font-size="11.5" font-weight="700" fill="#333">' + v + '</text>';
      }).join('') +
      poly + dots +
      '<text x="253" y="222" text-anchor="middle" font-size="12.5" font-weight="700" fill="#111">Temperature / °C</text>' +
      '<text x="16" y="106" text-anchor="middle" font-size="12.5" font-weight="700" fill="#111" transform="rotate(-90 16 106)">Rate (1 ÷ time) / s⁻¹</text>' +
      (measured.length === 0 ? '<text x="253" y="108" text-anchor="middle" font-size="13" fill="#666">Test temperatures to plot your practical points</text>' : '') +
      '</svg>';
  }

  btnRunPrac.addEventListener('click', function () {
    if (pracState.running) return;
    var run = PRAC_RUNS.find(function (r) { return r.id === pracState.selected; });
    if (!run) return;
    resetTileVisuals();
    pracState.running = true;
    btnRunPrac.disabled = true;

    var step = 0;
    pracState.timerId = setInterval(function () {
      step += 1;
      var sec = step * 30;
      var el = document.getElementById('well-' + step);
      var cleared = run.clearSec !== null && sec >= run.clearSec;
      if (el) el.classList.add(cleared ? 'clear' : 'starch');

      if (cleared || step >= 12) {
        clearInterval(pracState.timerId);
        pracState.running = false;
        btnRunPrac.disabled = false;
        var rate = run.clearSec ? (1 / run.clearSec) : 0;
        pracState.results[run.id] = { clearSec: run.clearSec, rate: rate };
        pracMsg.innerHTML = '<b>' + run.label + ':</b> ' + (run.clearSec ? ('Iodine stayed yellow-brown at <b>' + run.clearSec + ' s</b> (rate = 1 ÷ ' + run.clearSec + ' = <b>' + rate.toFixed(4) + ' s⁻¹</b>). ') : 'Remained <b>blue-black</b> for all 360 s (rate = <b>0</b>). ') + run.note;
        buildPracticalUI();
      }
    }, 220);
  });

  btnClearPrac.addEventListener('click', function () {
    if (pracState.timerId) clearInterval(pracState.timerId);
    pracState.running = false;
    btnRunPrac.disabled = false;
    pracState.results = {};
    buildPracticalUI();
    resetTileVisuals();
  });

  /* ═══════════════════════ 3 DIAGNOSTIC IGCSE QUESTIONS ═══════════════════════ */
  var QUIZ = [
    {
      q: '1. At 70 °C, amylase stops digesting starch. Why?',
      opts: [
        'The heat kills the enzyme because enzymes are living cells.',
        'Its active site changes shape (denatured), so starch no longer fits.',
        'All the enzyme molecules get used up during the reaction.',
        'Starch molecules freeze and stop moving at 70 °C.'
      ],
      ans: 1,
      why: 'Enzymes are proteins, NOT living things — never write "killed" or "dies". High heat breaks bonds so the active site changes shape permanently (denatured).'
    },
    {
      q: '2. At 5 °C, the rate of an enzyme reaction is very slow. What is the reason?',
      opts: [
        'The enzyme has been permanently denatured by the cold.',
        'Cold temperatures destroy the substrate molecules.',
        'Molecules have less kinetic energy and move slowly, so fewer successful collisions occur.',
        'The active site shrinks shut below 10 °C.'
      ],
      ans: 2,
      why: 'Cold does NOT denature enzymes! Their active site stays complementary — warming back up to 37 °C restores the full reaction rate.'
    },
    {
      q: '3. Pepsin works fastest at pH 2 in the stomach, while amylase stops working at pH 2. Why?',
      opts: [
        'Each enzyme has its own optimum pH; pH 2 denatures amylase’s active site.',
        'Amylase is not a protein so acid dissolves it completely.',
        'Stomach acid turns starch into protein so amylase cannot find it.',
        'Pepsin does not have an active site.'
      ],
      ans: 0,
      why: 'Different enzymes evolved different optimum pH values (pepsin pH 2 in stomach acid; amylase pH 7 in mouth/small intestine). Moving far from an enzyme’s optimum pH changes its active site shape.'
    }
  ];

  function buildQuiz() {
    var list = document.getElementById('q-list');
    if (!list) return;
    list.innerHTML = QUIZ.map(function (item, qi) {
      return '<div class="q-item" data-qi="' + qi + '">' +
        '<div class="q-stem">' + item.q + '</div>' +
        '<div class="q-opts">' + item.opts.map(function (o, oi) {
          return '<button type="button" class="q-opt" data-oi="' + oi + '">' + o + '</button>';
        }).join('') + '</div>' +
        '<div class="q-fb hidden"></div></div>';
    }).join('');

    list.querySelectorAll('.q-item').forEach(function (box) {
      var qi = parseInt(box.dataset.qi, 10);
      var item = QUIZ[qi];
      var fb = box.querySelector('.q-fb');
      box.querySelectorAll('.q-opt').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var oi = parseInt(btn.dataset.oi, 10);
          var ok = oi === item.ans;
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

  /* ═══════════════════════ EVENTS & MAIN LOOP ═══════════════════════ */
  tabSim.addEventListener('click', function () {
    S.tab = 'sim';
    tabSim.classList.add('active'); tabPrac.classList.remove('active');
    paneSim.classList.remove('hidden'); panePrac.classList.add('hidden');
  });
  tabPrac.addEventListener('click', function () {
    S.tab = 'practical';
    tabPrac.classList.add('active'); tabSim.classList.remove('active');
    panePrac.classList.remove('hidden'); paneSim.classList.add('hidden');
  });

  enzPicker.querySelectorAll('.enz-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      S.enzId = btn.dataset.enz;
      var ec = ENZYMES[S.enzId];
      S.ph = ec.optPh;
      rngPh.value = String(ec.optPh);
      enzPicker.querySelectorAll('.enz-btn').forEach(function (b) {
        b.classList.toggle('on', b.dataset.enz === S.enzId);
      });
      resetParticles();
    });
  });

  rngTemp.addEventListener('input', function () {
    S.temp = parseInt(rngTemp.value, 10);
    if (S.graphMode !== 'temp') {
      S.graphMode = 'temp';
      gtabTemp.classList.add('on'); gtabPh.classList.remove('on');
    }
    updateUI();
  });
  rngPh.addEventListener('input', function () {
    S.ph = parseFloat(rngPh.value);
    if (S.graphMode !== 'ph') {
      S.graphMode = 'ph';
      gtabPh.classList.add('on'); gtabTemp.classList.remove('on');
    }
    updateUI();
  });

  btnPause.addEventListener('click', function () {
    S.paused = !S.paused;
    btnPause.textContent = S.paused ? '▶ Play' : '❚❚ Pause';
  });
  btnFresh.addEventListener('click', function () {
    resetParticles();
  });
  btnCoolDemo.addEventListener('click', function () {
    S.temp = 37;
    rngTemp.value = '37';
    updateUI();
  });

  gtabTemp.addEventListener('click', function () {
    S.graphMode = 'temp';
    gtabTemp.classList.add('on'); gtabPh.classList.remove('on');
    renderGraph();
  });
  gtabPh.addEventListener('click', function () {
    S.graphMode = 'ph';
    gtabPh.classList.add('on'); gtabTemp.classList.remove('on');
    renderGraph();
  });

  resetParticles();
  buildPracticalUI();
  resetTileVisuals();
  buildQuiz();

  var lastT = performance.now();
  var uiAccum = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    var dt = Math.min((now - lastT) / 1000, 0.08);
    lastT = now;
    if (S.tab === 'sim' && !document.hidden) {
      stepSim(dt);
      renderChamber(now / 1000);
      uiAccum += dt;
      if (uiAccum >= 0.25) {
        uiAccum = 0;
        updateUI();
      }
    }
  }
  requestAnimationFrame(loop);
})();
