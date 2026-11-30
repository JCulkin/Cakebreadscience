/* Cakebread Science — Physics 8 Star Mass & Life-Cycle Lab (P8.7–P8.10)
   Exact colour & stage coherence with Physics 8 Class Slides & Revision Notes:
   - Blue-white (#5c7cfa, >30 000 K) -> White (#e7f0ff) -> Yellow (#ffe066/#f9a825) -> Orange (#ffa94d) -> Red (#ff6b6b/#c62828)
   - Sun-like (<8 M☉): Nebula -> Protostar -> Main sequence -> Red giant -> White dwarf
   - Massive (8–20 M☉): Nebula -> Protostar -> Main sequence -> Red supergiant -> Supernova -> Neutron star
   - Largest (>20 M☉): Nebula -> Protostar -> Main sequence -> Red supergiant -> Supernova -> Black hole */
(function () {
  'use strict';

  var CW = 580, CH = 370;
  // Map slider 0..100 cleanly across 0.5 M☉ .. 25 M☉ (log-like so 0.5..8 has plenty of room!)
  function sliderToMass(v) {
    var m = 0.5 * Math.pow(50, v / 100); // 0 -> 0.5, 18 -> 1.0, 71 -> 8.0, 100 -> 25.0
    return m < 2 ? Math.round(m * 10) / 10 : Math.round(m * 2) / 2;
  }
  function massToSlider(m) {
    return Math.round((Math.log(m / 0.5) / Math.log(50)) * 100);
  }

  var S = {
    mass: 1.0,
    age: 45, // 0..100 % of stellar life
    playing: false,
    showForces: true
  };

  /* ═══════════════════════ DOM REFS ═══════════════════════ */
  var presetRow = document.getElementById('preset-row');
  var pathwayStrip = document.getElementById('pathway-strip');
  var canvas = document.getElementById('star-canvas');
  var ctx = canvas.getContext('2d');
  var hudStage = document.getElementById('hud-stage');
  var hudTime = document.getElementById('hud-time');
  var rngMass = document.getElementById('rng-mass');
  var rngAge = document.getElementById('rng-age');
  var valMass = document.getElementById('val-mass');
  var valAge = document.getElementById('val-age');
  var btnPlay = document.getElementById('btn-play');
  var btnRestart = document.getElementById('btn-restart');
  var chkForces = document.getElementById('chk-forces');
  var tempMarker = document.getElementById('temp-marker');
  var metTemp = document.getElementById('met-temp');
  var metCol = document.getElementById('met-col');
  var metLife = document.getElementById('met-life');
  var metForce = document.getElementById('met-force');
  var stageExplain = document.getElementById('stage-explain');

  /* ═══════════════════════ ASTROPHYSICS MODEL ═══════════════════════ */
  function msProps(m) {
    // Approximate Edexcel-accurate Main Sequence temperature, colour, and lifetime
    if (m < 0.75) return { temp: 3500, col: 'Red-orange', hex1: '#ffd8a8', hex2: '#ff6b6b', hex3: '#c62828', lifeYrs: 8e10, lifeTxt: '~80 billion yrs', barPos: 88 };
    if (m < 1.35) return { temp: 5800, col: 'Yellow (Sun-like)', hex1: '#ffffff', hex2: '#ffe066', hex3: '#f9a825', lifeYrs: 1e10, lifeTxt: '~10 billion yrs', barPos: 54 };
    if (m < 3.5)  return { temp: 9500, col: 'White', hex1: '#ffffff', hex2: '#e7f0ff', hex3: '#90caf9', lifeYrs: 1e9, lifeTxt: '~1 billion yrs', barPos: 30 };
    if (m < 8.0)  return { temp: 16000, col: 'Blue-white', hex1: '#ffffff', hex2: '#bfdbfe', hex3: '#60a5fa', lifeYrs: 1e8, lifeTxt: '~100 million yrs', barPos: 16 };
    if (m <= 20)  return { temp: 26000, col: 'Blue-white (hot)', hex1: '#ffffff', hex2: '#93c5fd', hex3: '#5c7cfa', lifeYrs: 2e7, lifeTxt: '~20 million yrs', barPos: 8 };
    return { temp: 36000, col: 'Blue-white (hottest)', hex1: '#ffffff', hex2: '#748ffc', hex3: '#3b5bdb', lifeYrs: 5e6, lifeTxt: '~5 million yrs', barPos: 3 };
  }

  function pathwayOf(m) {
    if (m < 8) {
      return [
        { id: 'nebula', name: 'Nebula', jump: 5 },
        { id: 'protostar', name: 'Protostar', jump: 20 },
        { id: 'main', name: 'Main sequence', jump: 45 },
        { id: 'giant', name: 'Red giant', jump: 73 },
        { id: 'wdwarf', name: 'White dwarf', jump: 95 }
      ];
    }
    return [
      { id: 'nebula', name: 'Nebula', jump: 5 },
      { id: 'protostar', name: 'Protostar', jump: 20 },
      { id: 'main', name: 'Main sequence', jump: 45 },
      { id: 'supergiant', name: 'Red supergiant', jump: 72 },
      { id: 'supernova', name: 'Supernova', jump: 86 },
      { id: m >= 20 ? 'blackhole' : 'neutron', name: m >= 20 ? 'Black hole' : 'Neutron star', jump: 96 }
    ];
  }

  function formatAge(agePct, lifeYrs) {
    if (agePct < 14) return 'Cloud collapsing (~100 000 yrs)';
    if (agePct < 26) return 'Protostar (~1 million yrs)';
    var frac = Math.max(0.02, (agePct - 26) / 40);
    var yrs = lifeYrs * Math.min(1.15, frac);
    if (agePct >= 90) return 'Remnant (post-fusion)';
    if (yrs >= 1e9) return (yrs / 1e9).toFixed(1) + ' billion yrs';
    return Math.round(yrs / 1e6) + ' million yrs';
  }

  function currentStageInfo(m, age) {
    var ms = msProps(m);
    var massive = m >= 8;
    if (age < 14) {
      return {
        id: 'nebula', label: 'Nebula', temp: '~100 K', col: 'Dark cloud & dust', barPos: 97,
        force: 'Gravity pulls inward',
        explain: '<strong>Nebula — giant cloud of hydrogen gas and dust</strong>Gravitational attraction pulls the scattered dust and hydrogen gas inward. Denser clumps begin to collapse.'
      };
    }
    if (age < 26) {
      return {
        id: 'protostar', label: 'Protostar', temp: '~2 500 K', col: 'Dim red-orange', barPos: 93,
        force: 'Gravity > Pressure',
        explain: '<strong>Protostar — collapsing and heating up</strong>As gravity pulls gas inward, gravitational potential energy transfers to thermal energy. The core becomes hotter and denser until hydrogen fusion can ignite.'
      };
    }
    if (age < 62) {
      return {
        id: 'main', label: 'Main sequence', temp: ms.temp.toLocaleString('en-GB') + ' K', col: ms.col, barPos: ms.barPos,
        force: 'Gravity = Pressure',
        explain: massive
          ? '<strong>Main sequence (massive · faster H fusion)</strong>Inward <b>gravity balances outward thermal/radiation pressure</b> from hydrogen fusion. Because its mass is so large, core pressure is huge and it fuses hydrogen millions of times faster than the Sun!'
          : '<strong>Main sequence (H fusion · balanced forces)</strong>Stable for billions of years because inward <b>gravity exactly balances outward radiation/thermal pressure</b> from nuclear fusion of hydrogen into helium.'
      };
    }
    if (!massive) {
      if (age < 84) {
        return {
          id: 'giant', label: 'Red giant', temp: '~3 400 K', col: 'Red-orange (cool surface)', barPos: 86,
          force: 'Outer layers expand',
          explain: '<strong>Red giant — expands and cools</strong>Hydrogen in the core runs out. The core contracts and fuses helium while the outer layers expand enormously and cool, turning the star red.'
        };
      }
      if (age < 90) {
        return {
          id: 'wdwarf', label: 'Planetary nebula → White dwarf', temp: '~25 000 K', col: 'Hot white core + gas shell', barPos: 15,
          force: 'Outer layers drift away',
          explain: '<strong>Outer layers thrown off (planetary nebula)</strong>The red giant sheds its outer gas layers into space, exposing the small, dense, white-hot core left behind.'
        };
      }
      return {
        id: 'wdwarf', label: 'White dwarf', temp: '~18 000 K (cooling)', col: 'White-blue (very hot)', barPos: 22,
        force: 'No fusion — dense core',
        explain: '<strong>White dwarf — small, dense, very hot core</strong>Nuclear fusion has stopped. The Earth-sized remnant glows bright white because it is very hot, then slowly cools over billions of years.'
      };
    } else {
      if (age < 82) {
        return {
          id: 'supergiant', label: 'Red supergiant', temp: '~3 500 K', col: 'Red (huge, cool surface)', barPos: 88,
          force: 'Outer layers expand hugely',
          explain: '<strong>Red supergiant — huge, cool outer layers</strong>Core hydrogen runs out; the massive star swells to hundreds of times the Sun’s radius while fusing heavier elements (helium, carbon, oxygen… up to iron) in its core.'
        };
      }
      if (age < 91) {
        return {
          id: 'supernova', label: 'Supernova', temp: '>100 000 K flash', col: 'Blinding flash (explodes)', barPos: 2,
          force: 'Violent core collapse → explosion',
          explain: '<strong>Supernova — catastrophic explosion!</strong>When fusion stops in the iron core, gravity crushes the core in less than a second and the outer layers rebound outward in a massive explosion, forging elements heavier than iron and scattering them into space.'
        };
      }
      if (m >= 20) {
        return {
          id: 'blackhole', label: 'Black hole', temp: 'No light escapes', col: 'Black (+ hot glowing disk)', barPos: 4,
          force: 'Extreme gravity wins',
          explain: '<strong>Black hole — largest stars only (≥20 M☉)</strong>The collapsing core is so massive that nothing stops gravity. Its gravitational field is so strong that not even light can escape from inside the event horizon.'
        };
      }
      return {
        id: 'neutron', label: 'Neutron star', temp: '~100 000 K+', col: 'Blue-white (tiny, super-dense)', barPos: 3,
        force: 'Ultra-dense neutron core',
        explain: '<strong>Neutron star — tiny, super-dense core</strong>Gravity crushes protons and electrons together into neutrons, packing more mass than our Sun into a spinning sphere only ~20 km wide!'
      };
    }
  }

  /* ═══════════════════════ BACKGROUND STARS & NEBULA PARTICLES ═══════════════════════ */
  var bgStars = [];
  for (var i = 0; i < 85; i++) {
    bgStars.push({ x: Math.random() * CW, y: Math.random() * CH, r: 0.6 + Math.random() * 1.4, a: 0.25 + Math.random() * 0.7 });
  }
  var cloudPuffs = [];
  for (var j = 0; j < 28; j++) {
    var ang = (j / 28) * Math.PI * 2 + (j % 3) * 0.25;
    var dist = 35 + (j % 5) * 26;
    cloudPuffs.push({ ang: ang, dist: dist, r: 22 + (j % 4) * 14, col: j % 2 === 0 ? '#ab47bc' : '#38bdf8' });
  }

  function drawArrow(x1, y1, x2, y2, col) {
    var ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.save();
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 10 * Math.cos(ang - 0.45), y2 - 10 * Math.sin(ang - 0.45));
    ctx.lineTo(x2 - 10 * Math.cos(ang + 0.45), y2 - 10 * Math.sin(ang + 0.45));
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawForceRing(cx, cy, rad, gravLen, presLen) {
    if (!S.showForces) return;
    var dirs = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
    dirs.forEach(function (a) {
      var ux = Math.cos(a), uy = Math.sin(a);
      if (gravLen > 4) {
        drawArrow(cx + ux * (rad + 14 + gravLen), cy + uy * (rad + 14 + gravLen), cx + ux * (rad + 12), cy + uy * (rad + 12), '#38bdf8');
      }
      if (presLen > 4) {
        drawArrow(cx + ux * Math.max(8, rad - 8), cy + uy * Math.max(8, rad - 8), cx + ux * (rad - 8 + presLen), cy + uy * (rad - 8 + presLen), '#fbbf24');
      }
    });
    // Legend bottom-left of canvas
    ctx.save();
    ctx.font = '700 12px Barlow, Arial, sans-serif';
    ctx.textAlign = 'left';
    if (gravLen > 4) { ctx.fillStyle = '#38bdf8'; ctx.fillText('→ Inward gravity', 14, CH - 28); }
    if (presLen > 4) { ctx.fillStyle = '#fbbf24'; ctx.fillText('→ Outward fusion pressure', 14, CH - 12); }
    ctx.restore();
  }

  function drawGlowingSphere(cx, cy, r, c1, c2, c3, glowAlpha) {
    var gGlow = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 2.1);
    gGlow.addColorStop(0, c2);
    gGlow.addColorStop(0.5, c3 + '55');
    gGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalAlpha = glowAlpha || 0.7;
    ctx.fillStyle = gGlow;
    ctx.beginPath(); ctx.arc(cx, cy, r * 2.1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    var gBody = ctx.createRadialGradient(cx - r * 0.22, cy - r * 0.22, r * 0.08, cx, cy, r);
    gBody.addColorStop(0, c1);
    gBody.addColorStop(0.55, c2);
    gBody.addColorStop(1, c3);
    ctx.fillStyle = gBody;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  }

  function renderStar(nowSec) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }
    ctx.save();
    ctx.scale((rect.width * dpr) / CW, (rect.height * dpr) / CH);

    ctx.fillStyle = '#080e1a';
    ctx.fillRect(0, 0, CW, CH);
    bgStars.forEach(function (st) {
      ctx.fillStyle = 'rgba(255,255,255,' + st.a + ')';
      ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill();
    });

    var cx = CW / 2, cy = CH / 2 + 12;
    var m = S.mass, age = S.age, massive = m >= 8, ms = msProps(m);

    if (age < 14) {
      // Nebula cloud swirling & starting to contract
      var prog = age / 14;
      cloudPuffs.forEach(function (pf) {
        var a = pf.ang + nowSec * 0.14;
        var d = pf.dist * (1.1 - prog * 0.45);
        var px = cx + Math.cos(a) * d;
        var py = cy + Math.sin(a) * d * 0.78;
        var g = ctx.createRadialGradient(px, py, 2, px, py, pf.r * 1.4);
        g.addColorStop(0, pf.col + '88');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(px, py, pf.r * 1.4, 0, Math.PI * 2); ctx.fill();
      });
      drawForceRing(cx, cy, 85 - prog * 28, 30, 0);
    } else if (age < 26) {
      // Protostar condensing & warming
      var p2 = (age - 14) / 12;
      cloudPuffs.forEach(function (pf) {
        var a = pf.ang + nowSec * 0.35;
        var d = pf.dist * (0.65 - p2 * 0.45);
        ctx.fillStyle = pf.col + '44';
        ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, pf.r * (1 - p2 * 0.4), 0, Math.PI * 2); ctx.fill();
      });
      var pr = 22 + p2 * 18;
      drawGlowingSphere(cx, cy, pr, '#fff3e0', '#ff8a65', '#c62828', 0.65);
      drawForceRing(cx, cy, pr + 10, 34, p2 * 16);
    } else if (age < 62) {
      // Main Sequence — colour & radius scale with mass; balanced gravity = pressure arrows!
      var baseR = 32 + Math.log(m / 0.4) * 14;
      var pulse = Math.sin(nowSec * 2.5) * 1.5;
      drawGlowingSphere(cx, cy, baseR + pulse, ms.hex1, ms.hex2, ms.hex3, 0.8);
      drawForceRing(cx, cy, baseR + 4, 30, 30);
    } else if (!massive && age < 84) {
      // Red Giant expansion
      var p3 = Math.min(1, (age - 62) / 10);
      var rG = 48 + p3 * 64 + Math.sin(nowSec * 2) * 2;
      drawGlowingSphere(cx, cy, rG, '#ffe0b2', '#ff8a65', '#c62828', 0.78);
      drawForceRing(cx, cy, rG + 2, 18, 36);
    } else if (!massive && age < 90) {
      // Planetary nebula shedding outer shell -> exposing white dwarf
      var p4 = (age - 84) / 6;
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248,' + (0.75 - p4 * 0.3) + ')';
      ctx.lineWidth = 14 - p4 * 6;
      ctx.beginPath(); ctx.arc(cx, cy, 48 + p4 * 78, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(171, 71, 188,' + (0.6 - p4 * 0.25) + ')';
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(cx, cy, 38 + p4 * 62, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      drawGlowingSphere(cx, cy, 16, '#ffffff', '#e1f5fe', '#0288d1', 0.85);
    } else if (!massive) {
      // White dwarf remnant
      drawGlowingSphere(cx, cy, 15, '#ffffff', '#e0f2fe', '#0288d1', 0.85);
    } else if (age < 82) {
      // Red Supergiant (massive!)
      var p5 = Math.min(1, (age - 62) / 9);
      var rSG = 72 + p5 * 62 + Math.sin(nowSec * 2.2) * 2.5;
      drawGlowingSphere(cx, cy, rSG, '#ffccbc', '#ff7043', '#b71c1c', 0.85);
      drawForceRing(cx, cy, rSG + 2, 20, 40);
    } else if (age < 91) {
      // Supernova explosion!
      var p6 = (age - 82) / 9;
      var shR = 25 + p6 * 145;
      // Expanding golden shockwave & debris rays
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 235, 59,' + (1 - p6 * 0.6) + ')';
      ctx.lineWidth = 5;
      for (var k = 0; k < 16; k++) {
        var a6 = (k / 16) * Math.PI * 2 + p6 * 0.2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a6) * (shR * 0.35), cy + Math.sin(a6) * (shR * 0.35));
        ctx.lineTo(cx + Math.cos(a6) * shR, cy + Math.sin(a6) * shR);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255, 138, 101,' + (0.85 - p6 * 0.5) + ')';
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(cx, cy, shR * 0.82, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      drawGlowingSphere(cx, cy, 38 * (1 - p6 * 0.45), '#ffffff', '#fff59d', '#f59e0b', 0.95);
    } else if (m >= 20) {
      // Black hole with glowing orange accretion ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.22);
      ctx.strokeStyle = '#ff9800';
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.ellipse(0, 0, 96, 26, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#ffe082';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(0, 0, 74, 18, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      var gBh = ctx.createRadialGradient(cx, cy, 26, cx, cy, 52);
      gBh.addColorStop(0, '#000');
      gBh.addColorStop(0.62, '#000');
      gBh.addColorStop(0.76, '#ff9800');
      gBh.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gBh;
      ctx.beginPath(); ctx.arc(cx, cy, 52, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.arc(cx, cy, 32, 0, Math.PI * 2); ctx.fill();
      drawForceRing(cx, cy, 42, 42, 0);
    } else {
      // Neutron star with rotating pulsar beams
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(nowSec * 3.4);
      var gBeam = ctx.createLinearGradient(0, -135, 0, 135);
      gBeam.addColorStop(0, 'rgba(147,197,253,0)');
      gBeam.addColorStop(0.45, 'rgba(147,197,253,0.7)');
      gBeam.addColorStop(0.55, 'rgba(147,197,253,0.7)');
      gBeam.addColorStop(1, 'rgba(147,197,253,0)');
      ctx.fillStyle = gBeam;
      ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-18, -135); ctx.lineTo(18, -135); ctx.lineTo(4, 0);
      ctx.lineTo(18, 135); ctx.lineTo(-18, 135); ctx.closePath(); ctx.fill();
      ctx.restore();
      drawGlowingSphere(cx, cy, 12, '#ffffff', '#bfdbfe', '#2563eb', 0.9);
    }

    ctx.restore();
  }

  function updateUI() {
    var ms = msProps(S.mass);
    var st = currentStageInfo(S.mass, S.age);
    var path = pathwayOf(S.mass);

    valMass.textContent = S.mass.toFixed(1) + ' M☉ ' + (S.mass < 8 ? '(Sun-like pathway)' : (S.mass >= 20 ? '(Largest → Black hole)' : '(Massive → Neutron star)'));
    valAge.textContent = Math.round(S.age) + '% · ' + st.label;
    hudStage.textContent = st.label;
    hudTime.textContent = formatAge(S.age, ms.lifeYrs);

    tempMarker.style.left = st.barPos + '%';
    metTemp.textContent = st.temp;
    metCol.textContent = st.col;
    metLife.textContent = ms.lifeTxt;
    metForce.textContent = st.force;
    stageExplain.innerHTML = st.explain;

    // Render clickable pathway stepper
    pathwayStrip.innerHTML = path.map(function (p, i) {
      return (i ? '<span class="parr">→</span>' : '') +
        '<button type="button" class="pstep' + (p.id === st.id ? ' now' : '') + '" data-jump="' + p.jump + '">' + p.name + '</button>';
    }).join('');
    pathwayStrip.querySelectorAll('.pstep').forEach(function (b) {
      b.addEventListener('click', function () {
        S.age = parseFloat(b.dataset.jump);
        rngAge.value = String(S.age);
        updateUI();
      });
    });

    presetRow.querySelectorAll('.pre-btn').forEach(function (b) {
      var pm = parseFloat(b.dataset.m);
      b.classList.toggle('on', Math.abs(pm - S.mass) < 0.25);
    });
  }

  /* ═══════════════════════ 3 DIAGNOSTIC IGCSE QUESTIONS ═══════════════════════ */
  var QUIZ = [
    {
      q: '1. Which star colour has the HIGHEST surface temperature?',
      opts: [
        'Red',
        'Yellow',
        'Blue-white',
        'Orange'
      ],
      ans: 2,
      why: 'Blue-white stars have the highest surface temperature (>30 000 K), and red stars have the lowest (~3 000 K) — just like a roaring blue Bunsen flame is hotter than a yellow/red flame.'
    },
    {
      q: '2. Why does a main sequence star stay a stable size for billions of years?',
      opts: [
        'Inward gravitational force is balanced by outward thermal/radiation pressure from nuclear fusion.',
        'There is no gravity acting on the star during the main sequence.',
        'Nuclear fusion has stopped so the star cannot expand.',
        'The star is surrounded by a solid shell.'
      ],
      ans: 0,
      why: 'During the main sequence, inward gravity exactly balances outward radiation and thermal pressure produced by hydrogen fusion in the core.'
    },
    {
      q: '3. What is the correct life-cycle order for a star MUCH MORE MASSIVE than our Sun after the main sequence?',
      opts: [
        'Red giant → white dwarf',
        'Red supergiant → supernova → neutron star or black hole',
        'White dwarf → supernova → red giant',
        'Protostar → nebula → black hole'
      ],
      ans: 1,
      why: 'Massive stars (Double Award P8.10) expand into a red supergiant, explode as a supernova, and leave behind an ultra-dense neutron star or (for the very largest stars) a black hole.'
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
  rngMass.value = String(massToSlider(S.mass));
  rngMass.addEventListener('input', function () {
    S.mass = sliderToMass(parseInt(rngMass.value, 10));
    updateUI();
  });
  rngAge.addEventListener('input', function () {
    S.age = parseFloat(rngAge.value);
    updateUI();
  });
  presetRow.querySelectorAll('.pre-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      S.mass = parseFloat(b.dataset.m);
      rngMass.value = String(massToSlider(S.mass));
      updateUI();
    });
  });
  btnPlay.addEventListener('click', function () {
    if (S.age >= 99) S.age = 0;
    S.playing = !S.playing;
    btnPlay.textContent = S.playing ? '❚❚ Pause life cycle' : '▶ Play full life cycle';
  });
  btnRestart.addEventListener('click', function () {
    S.age = 0;
    rngAge.value = '0';
    S.playing = true;
    btnPlay.textContent = '❚❚ Pause life cycle';
    updateUI();
  });
  chkForces.addEventListener('change', function () {
    S.showForces = chkForces.checked;
  });

  updateUI();
  buildQuiz();

  var lastT = performance.now();
  function loop(now) {
    requestAnimationFrame(loop);
    var dt = Math.min((now - lastT) / 1000, 0.08);
    lastT = now;
    if (document.hidden) return;
    if (S.playing) {
      S.age = Math.min(100, S.age + dt * 7.5);
      rngAge.value = S.age.toFixed(1);
      if (S.age >= 100) {
        S.playing = false;
        btnPlay.textContent = '↻ Replay life cycle';
      }
      updateUI();
    }
    renderStar(now / 1000);
  }
  requestAnimationFrame(loop);
})();
