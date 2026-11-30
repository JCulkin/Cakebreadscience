/* Cakebread Science — Bio 2c Enzymes & Denaturation Lab (B2.10, B2.11, B2.13)
   Each enzyme has a VISUALLY DISTINCT complementary active site & substrate shape:
   - Amylase (opt pH 7): teal (#2b8a6e) square U-notch  <-> amber rectangle (Starch -> Maltose)
   - Pepsin  (opt pH 2): plum (#7b3fa0) sharp V-notch   <-> blue diamond/wedge (Protein -> Amino acids)
   - Lipase  (opt pH 8): green (#2e7d32) round pocket   <-> gold globule (Lipid -> Fatty acids + glycerol)
   - Any denatured enzyme warps & flattens its active site and shifts to coral-red (#ef5350 / #8e0000). */
(function () {
  'use strict';

  var ENZYMES = {
    amylase: {
      id: 'amylase',
      name: 'Amylase',
      optTemp: 37,
      optPh: 7.0,
      phWidth: 2.3,
      fill: '#2b8a6e',
      stroke: '#0d4d3c',
      curveCol: '#1f6e8c',
      subFill: '#f39c12',
      subStroke: '#a35f00',
      prodFill: '#f7b731',
      shape: 'square',
      subName: 'Starch',
      prodName: 'Maltose (sugar)'
    },
    pepsin: {
      id: 'pepsin',
      name: 'Pepsin (protease)',
      optTemp: 37,
      optPh: 2.0,
      phWidth: 1.7,
      fill: '#7b3fa0',
      stroke: '#3e1959',
      curveCol: '#8e24aa',
      subFill: '#2980b9',
      subStroke: '#14486b',
      prodFill: '#5dade2',
      shape: 'wedge',
      subName: 'Protein',
      prodName: 'Amino acids'
    },
    lipase: {
      id: 'lipase',
      name: 'Lipase',
      optTemp: 37,
      optPh: 8.0,
      phWidth: 2.1,
      fill: '#2e7d32',
      stroke: '#134218',
      curveCol: '#2e7d32',
      subFill: '#d4a017',
      subStroke: '#785800',
      prodFill: '#f1c40f',
      shape: 'round',
      subName: 'Lipid (fat)',
      prodName: 'Fatty acids + glycerol'
    }
  };

  var S = {
    enzId: 'amylase',
    temp: 37,
    ph: 7.0,
    graphMode: 'temp',
    paused: false,
    productsMade: 0,
    enzymes: [],
    substrates: [],
    products: [],
    sparks: []
  };

  /* ═══════════════════════ RATE & DENATURATION MATH ═══════════════════════ */
  function tempRateCurve(T, optT) {
    if (T <= 0) return 0.04;
    if (T <= optT) return 0.04 + 0.96 * Math.pow(T / optT, 1.55);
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
    return Math.min(theoretical, intactFrac * kinetic * phFac);
  }

  /* ═══════════════════════ DOM REFS ═══════════════════════ */
  var enzPicker = document.getElementById('enz-picker');
  var legendStrip = document.getElementById('legend-strip');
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
  var ctx = canvas.getContext('2d');

  /* ═══════════════════════ PARTICLES ═══════════════════════ */
  var CW = 560, CH = 365;

  function spawnSubstrate() {
    var ang = Math.random() * Math.PI * 2;
    return {
      x: 34 + Math.random() * (CW - 68),
      y: 44 + Math.random() * (CH - 74),
      vx: Math.cos(ang),
      vy: Math.sin(ang),
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 1.4,
      boundTo: null,
      cooldown: 0
    };
  }

  function updateLegend() {
    var enz = ENZYMES[S.enzId];
    var subSw = enz.shape === 'wedge'
      ? '<i class="leg-sw tri" style="border-bottom-color:' + enz.subFill + '"></i>'
      : (enz.shape === 'round'
        ? '<i class="leg-sw cir" style="background:' + enz.subFill + '"></i>'
        : '<i class="leg-sw" style="background:' + enz.subFill + '"></i>');
    legendStrip.innerHTML =
      '<span class="leg-item"><i class="leg-sw" style="background:' + enz.fill + '"></i>Active ' + enz.name.split(' ')[0] + '</span>' +
      '<span class="leg-item"><i class="leg-sw" style="background:#ef5350"></i>Denatured enzyme</span>' +
      '<span class="leg-item">' + subSw + enz.subName + '</span>' +
      '<span class="leg-item"><i class="leg-sw' + (enz.shape === 'round' ? ' cir' : '') + '" style="background:' + enz.prodFill + ';width:8px"></i>' + enz.prodName + '</span>';
  }

  function resetParticles() {
    S.enzymes = [];
    S.substrates = [];
    S.products = [];
    S.sparks = [];
    S.productsMade = 0;

    for (var r = 0; r < 2; r++) {
      for (var c = 0; c < 3; c++) {
        var ang = Math.random() * Math.PI * 2;
        S.enzymes.push({
          x: 105 + c * 175 + (Math.random() - 0.5) * 26,
          y: 112 + r * 155 + (Math.random() - 0.5) * 22,
          vx: Math.cos(ang) * 0.35,
          vy: Math.sin(ang) * 0.35,
          rot: (Math.random() - 0.5) * 0.55,
          heatDenat: 0,
          busy: null,
          busyTimer: 0
        });
      }
    }
    for (var i = 0; i < 18; i++) S.substrates.push(spawnSubstrate());
    updateLegend();
    updateUI();
  }

  /* ═══════════════════════ DISTINCT ENZYME & SUBSTRATE RENDERER ═══════════════════════ */
  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpHex(h1, h2, t) {
    var c1 = parseInt(h1.slice(1), 16), c2 = parseInt(h2.slice(1), 16);
    var r = Math.round(lerp((c1 >> 16) & 255, (c2 >> 16) & 255, t));
    var g = Math.round(lerp((c1 >> 8) & 255, (c2 >> 8) & 255, t));
    var b = Math.round(lerp(c1 & 255, c2 & 255, t));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }
  function drawRoundRect(x, y, w, h, r) {
    if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; }
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawEnzyme(e, denat, nowSec, enz) {
    ctx.save();
    ctx.translate(e.x, e.y);
    var vib = S.temp > 42 ? (S.temp - 42) * 0.08 : 0;
    if (vib > 0 && !S.paused) {
      ctx.translate(Math.sin(nowSec * 45 + e.x) * vib, Math.cos(nowSec * 52 + e.y) * vib);
    }
    ctx.rotate(e.rot);

    var fill = lerpHex(enz.fill, '#ef5350', denat);
    var stroke = lerpHex(enz.stroke, '#8e0000', denat);

    if (e.busy) {
      ctx.beginPath();
      ctx.arc(0, 0, 39, 0, Math.PI * 2);
      ctx.fillStyle = enz.subFill + '38';
      ctx.fill();
    }

    ctx.beginPath();
    if (enz.shape === 'square') {
      // AMYLASE: rounded globular body with crisp SQUARE U-notch active site (Bio 2c S36/S45)
      var nL = lerp(-10, -14, denat), nR = lerp(10, 16, denat), nD = lerp(-6, -22, denat);
      ctx.moveTo(-28, 4);
      ctx.bezierCurveTo(-32, -16, -20, -28, nL, -28);
      if (denat < 0.15) {
        ctx.lineTo(nL, nD); ctx.lineTo(nR, nD); ctx.lineTo(nR, -28);
      } else {
        ctx.quadraticCurveTo(-4, nD + 7 * denat, 2, lerp(-6, -15, denat));
        ctx.quadraticCurveTo(10, nD - 4 * denat, nR, -26);
      }
      ctx.bezierCurveTo(24, -26, 33, -12, 29, 8);
      ctx.bezierCurveTo(25, 27, 12, 32, 0, 31);
      ctx.bezierCurveTo(-15, 30, -25, 22, -28, 4);
    } else if (enz.shape === 'wedge') {
      // PEPSIN: angular faceted bean-like body with sharp V-NOTCH active site
      var vL = lerp(-15, -18, denat), vR = lerp(15, 19, denat), vTipY = lerp(-3, -23, denat), vTipX = lerp(0, 8, denat);
      ctx.moveTo(-30, 8);
      ctx.lineTo(-27, -18);
      ctx.quadraticCurveTo(-24, -29, vL, -28);
      if (denat < 0.15) {
        ctx.lineTo(0, -3);
        ctx.lineTo(vR, -28);
      } else {
        ctx.quadraticCurveTo(-5, vTipY - 5 * denat, vTipX, vTipY);
        ctx.quadraticCurveTo(11, -29, vR, -24);
      }
      ctx.quadraticCurveTo(26, -27, 29, -15);
      ctx.lineTo(31, 10);
      ctx.quadraticCurveTo(20, 30, 0, 29);
      ctx.quadraticCurveTo(-22, 29, -30, 8);
    } else {
      // LIPASE: wide scalloped clover-like body with smooth SEMICIRCULAR POCKET active site
      ctx.moveTo(-30, 2);
      ctx.bezierCurveTo(-34, -18, -24, -30, -14, -27);
      if (denat < 0.15) {
        // Deep crisp semicircular pocket matching round lipid globule
        ctx.arc(0, -26, 14, Math.PI, 0, true);
      } else {
        ctx.bezierCurveTo(-8, lerp(-12, -25, denat), 6, lerp(-12, -31, denat), 15, -24);
      }
      ctx.bezierCurveTo(25, -29, 35, -15, 30, 6);
      ctx.bezierCurveTo(32, 24, 15, 33, 0, 28);
      ctx.bezierCurveTo(-16, 33, -32, 22, -30, 2);
    }
    ctx.closePath();

    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = stroke;
    ctx.stroke();

    ctx.fillStyle = '#fff';
    ctx.font = '800 9.5px Barlow, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(denat > 0.55 ? 'DENAT.' : enz.name.split(' ')[0].toUpperCase(), 0, 17);
    ctx.restore();
  }

  function drawSubstrate(sub, enz) {
    ctx.save();
    ctx.translate(sub.x, sub.y);
    ctx.rotate(sub.rot);
    ctx.fillStyle = enz.subFill;
    ctx.strokeStyle = enz.subStroke;
    ctx.lineWidth = 2;

    if (enz.shape === 'square') {
      // STARCH: warm amber rounded rectangle matching square U-notch
      ctx.beginPath();
      drawRoundRect(-9, -10, 18, 20, 4);
      ctx.fill(); ctx.stroke();
      ctx.setLineDash([3, 2.5]);
      ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(0, 9); ctx.stroke();
      ctx.setLineDash([]);
    } else if (enz.shape === 'wedge') {
      // PROTEIN: blue diamond/kite wedge whose bottom point locks snugly into Pepsin's V-notch!
      ctx.beginPath();
      ctx.moveTo(0, 13);
      ctx.lineTo(13, -3);
      ctx.lineTo(0, -13);
      ctx.lineTo(-13, -3);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.setLineDash([3, 2.5]);
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, 12); ctx.stroke();
      ctx.setLineDash([]);
    } else {
      // LIPID: golden circular globule with tiny notched ring matching Lipase's round pocket!
      ctx.beginPath();
      ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.setLineDash([3, 2.5]);
      ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(0, 11); ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  function drawProduct(pr, enz) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, pr.life));
    ctx.translate(pr.x, pr.y);
    ctx.rotate(pr.rot);
    ctx.fillStyle = enz.prodFill;
    ctx.strokeStyle = enz.subStroke;
    ctx.lineWidth = 1.6;

    if (enz.shape === 'square') {
      ctx.beginPath(); drawRoundRect(-4.5, -9, 9, 18, 3); ctx.fill(); ctx.stroke();
    } else if (enz.shape === 'wedge') {
      ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(9, -3); ctx.lineTo(0, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(0, 0, 6.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function stepSim(dt) {
    if (S.paused) return;
    var enzCfg = ENZYMES[S.enzId];
    var phDen = currentPhDenat(S.ph, enzCfg);
    var speedMult = 18 + Math.max(0, S.temp) * 2.15;

    S.enzymes.forEach(function (e) {
      if (S.temp > 44) {
        var denRate = Math.pow((S.temp - 44) / 14, 2.2) * 0.55;
        e.heatDenat = Math.min(1, e.heatDenat + denRate * dt);
      }
      var totalDen = Math.max(e.heatDenat, phDen);

      e.x += e.vx * speedMult * 0.22 * dt;
      e.y += e.vy * speedMult * 0.22 * dt;
      if (e.x < 44) { e.x = 44; e.vx = Math.abs(e.vx); }
      if (e.x > CW - 44) { e.x = CW - 44; e.vx = -Math.abs(e.vx); }
      if (e.y < 52) { e.y = 52; e.vy = Math.abs(e.vy); }
      if (e.y > CH - 42) { e.y = CH - 42; e.vy = -Math.abs(e.vy); }

      if (e.busy) {
        if (totalDen > 0.55) {
          e.busy.boundTo = null;
          e.busy.cooldown = 0.7;
          e.busy = null;
          e.busyTimer = 0;
        } else {
          e.busyTimer -= dt;
          var seatDist = enzCfg.shape === 'round' ? 24 : 18;
          var nx = e.x + Math.sin(e.rot) * seatDist;
          var ny = e.y - Math.cos(e.rot) * seatDist;
          e.busy.x = nx; e.busy.y = ny; e.busy.rot = e.rot;

          if (e.busyTimer <= 0) {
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
            var s = e.busy;
            s.boundTo = null;
            s.x = Math.random() < 0.5 ? 20 : CW - 20;
            s.y = 46 + Math.random() * (CH - 68);
            var a2 = Math.random() * Math.PI * 2;
            s.vx = Math.cos(a2); s.vy = Math.sin(a2);
            s.cooldown = 0.6;
            e.busy = null;
          }
        }
      }
    });

    S.substrates.forEach(function (sub) {
      if (sub.boundTo) return;
      if (sub.cooldown > 0) sub.cooldown -= dt;

      sub.x += sub.vx * speedMult * dt;
      sub.y += sub.vy * speedMult * dt;
      sub.rot += sub.vrot * (0.4 + S.temp / 40) * dt;

      if (sub.x < 16) { sub.x = 16; sub.vx = Math.abs(sub.vx); }
      if (sub.x > CW - 16) { sub.x = CW - 16; sub.vx = -Math.abs(sub.vx); }
      if (sub.y < 42) { sub.y = 42; sub.vy = Math.abs(sub.vy); }
      if (sub.y > CH - 16) { sub.y = CH - 16; sub.vy = -Math.abs(sub.vy); }

      if (sub.cooldown > 0) return;

      for (var i = 0; i < S.enzymes.length; i++) {
        var e = S.enzymes[i];
        var dx = sub.x - e.x, dy = sub.y - e.y;
        var dist = Math.hypot(dx, dy);
        if (dist < 35) {
          var totalDen = Math.max(e.heatDenat, phDen);
          if (totalDen > 0.48) {
            var nx = dx / (dist || 1), ny = dy / (dist || 1);
            sub.vx = nx; sub.vy = ny;
            sub.x = e.x + nx * 37;
            sub.y = e.y + ny * 37;
            sub.cooldown = 0.45;
            S.sparks.push({ x: (sub.x + e.x) / 2, y: (sub.y + e.y) / 2, life: 0.55 });
          } else if (!e.busy) {
            e.busy = sub;
            e.busyTimer = Math.max(0.24, 0.55 - S.temp * 0.005);
            sub.boundTo = e;
          } else {
            var nx2 = dx / (dist || 1), ny2 = dy / (dist || 1);
            sub.vx = nx2; sub.vy = ny2;
            sub.cooldown = 0.25;
          }
          break;
        }
      }
    });

    for (var p = S.products.length - 1; p >= 0; p--) {
      var pr = S.products[p];
      pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.rot += pr.vrot * dt; pr.life -= dt * 0.75;
      if (pr.life <= 0) S.products.splice(p, 1);
    }
    for (var k = S.sparks.length - 1; k >= 0; k--) {
      S.sparks[k].life -= dt * 1.4;
      if (S.sparks[k].life <= 0) S.sparks.splice(k, 1);
    }
  }

  function renderChamber(nowSec) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }
    ctx.save();
    ctx.scale((rect.width * dpr) / CW, (rect.height * dpr) / CH);

    ctx.fillStyle = S.temp >= 52 ? '#fff5f5' : (S.temp <= 12 ? '#f2f8ff' : '#fbfaf6');
    ctx.fillRect(0, 0, CW, CH);

    var enzCfg = ENZYMES[S.enzId];
    var phDen = currentPhDenat(S.ph, enzCfg);

    S.enzymes.forEach(function (e) { drawEnzyme(e, Math.max(e.heatDenat, phDen), nowSec, enzCfg); });
    S.substrates.forEach(function (sub) { drawSubstrate(sub, enzCfg); });
    S.products.forEach(function (pr) { drawProduct(pr, enzCfg); });

    S.sparks.forEach(function (sp) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sp.life * 1.8);
      ctx.fillStyle = '#c62828';
      ctx.font = '900 18px Barlow, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✘', sp.x, sp.y + 6);
      ctx.restore();
    });

    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    drawRoundRect(10, 10, 250, 28, 6);
    ctx.fill(); ctx.stroke();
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
      var cx = X(S.temp), cyTheory = Y(tempRateCurve(S.temp, enz.optTemp)), cyActual = Y(eff);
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
          : '<circle cx="' + cx.toFixed(1) + '" cy="' + cyActual.toFixed(1) + '" r="8" fill="' + enz.subFill + '" stroke="#111" stroke-width="2.5"/>') +
        '</svg>';
    } else {
      var Xp = function (p) { return 54 + (p / 14) * 410; };
      var Yp = function (r) { return 212 - r * 172; };
      var curves = '';
      ['pepsin', 'amylase', 'lipase'].forEach(function (id) {
        var ec = ENZYMES[id], pts2 = [];
        for (var p = 0; p <= 14; p += 0.2) {
          pts2.push((p === 0 ? 'M' : 'L') + Xp(p).toFixed(1) + ' ' + Yp(phRateCurve(p, ec)).toFixed(1));
        }
        var active = id === S.enzId;
        curves += '<path d="' + pts2.join(' ') + '" fill="none" stroke="' + ec.curveCol + '" stroke-width="' + (active ? 4.2 : 2) + '" ' + (active ? '' : 'stroke-dasharray="5 4" opacity="0.45"') + '/>';
        curves += '<text x="' + Xp(ec.optPh).toFixed(1) + '" y="' + (active ? 26 : 38) + '" text-anchor="middle" font-size="' + (active ? 12.5 : 11) + '" font-weight="800" fill="' + ec.curveCol + '">' + ec.name.split(' ')[0] + ' (pH ' + ec.optPh + ')</text>';
      });

      var cxp = Xp(S.ph), cyp = Yp(phRateCurve(S.ph, enz) * (1 - heatD));
      graphWrap.innerHTML =
        '<svg viewBox="0 0 490 258" role="img" aria-label="Rate of enzyme reaction vs pH graph" font-family="Barlow,Arial,sans-serif">' +
        '<path d="M54 26 V212 H472" fill="none" stroke="#111" stroke-width="2.5"/>' +
        [0, 2, 4, 6, 7, 8, 10, 12, 14].map(function (v) {
          return '<line x1="' + Xp(v).toFixed(1) + '" y1="212" x2="' + Xp(v).toFixed(1) + '" y2="218" stroke="#111" stroke-width="2"/>' +
            '<text x="' + Xp(v).toFixed(1) + '" y="233" text-anchor="middle" font-size="12" font-weight="700" fill="#333">' + v + '</text>';
        }).join('') +
        curves +
        '<circle cx="' + cxp.toFixed(1) + '" cy="' + cyp.toFixed(1) + '" r="8" fill="' + enz.subFill + '" stroke="#111" stroke-width="2.5"/>' +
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
    var intactCount = S.enzymes.filter(function (e) { return Math.max(e.heatDenat, phD) < 0.5; }).length;

    metRate.textContent = Math.round(effectiveRate01() * 100) + '%';
    metActive.textContent = intactCount + ' / ' + S.enzymes.length;
    metProds.textContent = String(S.productsMade);
    btnCoolDemo.classList.toggle('hidden', !(S.temp >= 55 && heatD > 0.5));

    statusBox.classList.remove('cold', 'denat');
    if (heatD > 0.65 && S.temp < 48) {
      statusBox.classList.add('denat');
      statusBox.innerHTML = '<strong>Still denatured after cooling back to ' + S.temp + ' °C!</strong>Heat broke bonds inside the protein so the active site changed shape <b>permanently</b>. Cooling back down does not restore it — click <b>Fresh enzymes</b> to reset.';
    } else if (S.temp >= 52 || heatD > 0.55) {
      statusBox.classList.add('denat');
      statusBox.innerHTML = '<strong>Too hot — enzymes denatured!</strong>High heat breaks bonds inside the protein so the <b>active site changes shape</b>. ' + enz.subName + ' is no longer complementary and bounces off (✘).';
    } else if (phD > 0.55) {
      statusBox.classList.add('denat');
      statusBox.innerHTML = '<strong>Extreme pH for ' + enz.name + ' (optimum pH ' + enz.optPh + ') — denatured!</strong>The wrong pH disrupts bonds holding the active site together, altering its shape so ' + enz.subName.toLowerCase() + ' no longer fits.';
    } else if (S.temp <= 15) {
      statusBox.classList.add('cold');
      statusBox.innerHTML = '<strong>Cold (' + S.temp + ' °C) — slow rate, NOT denatured!</strong>The active site keeps its complementary shape, but molecules have low kinetic energy and move slowly, causing fewer successful collisions.';
    } else if (Math.abs(S.temp - enz.optTemp) <= 5 && Math.abs(S.ph - enz.optPh) <= 0.8) {
      statusBox.innerHTML = '<strong>Near optimum (' + enz.optTemp + ' °C, pH ' + enz.optPh + ') — fastest rate!</strong>High kinetic energy causes frequent successful collisions forming <b>enzyme–substrate complexes</b>, breaking ' + enz.subName.toLowerCase() + ' into ' + enz.prodName.toLowerCase() + '.';
    } else {
      statusBox.innerHTML = '<strong>Active — working below peak rate.</strong>Warmer temperatures up to 37 °C increase kinetic energy and collisions; staying near pH ' + enz.optPh + ' keeps the active site complementary.';
    }

    renderGraph();
  }

  /* ═══════════════════════ EVENTS & LOOP ═══════════════════════ */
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
  btnFresh.addEventListener('click', resetParticles);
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

  var lastT = performance.now(), uiAccum = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    var dt = Math.min((now - lastT) / 1000, 0.08);
    lastT = now;
    if (document.hidden) return;
    stepSim(dt);
    renderChamber(now / 1000);
    uiAccum += dt;
    if (uiAccum >= 0.25) { uiAccum = 0; updateUI(); }
  }
  requestAnimationFrame(loop);
})();
