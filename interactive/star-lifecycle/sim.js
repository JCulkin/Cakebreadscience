/* Cakebread Science — Physics 8 Star Mass & Life-Cycle Lab (P8.7–P8.10)
   Combines real local NASA/ESA astronomy imagery (feathered seamlessly into deep space)
   with a real-time boiling solar-granulation star photosphere, limb darkening, corona,
   diffraction spikes, supernova shockwave, and pulsar beams. */
(function () {
  'use strict';

  var CW = 640, CH = 410;

  function sliderToMass(v) {
    var m = 0.5 * Math.pow(50, v / 100); // 0 -> 0.5, 18 -> 1.0, 71 -> 8.0, 100 -> 25.0
    return m < 2 ? Math.round(m * 10) / 10 : Math.round(m * 2) / 2;
  }
  function massToSlider(m) {
    return Math.round((Math.log(m / 0.5) / Math.log(50)) * 100);
  }

  var S = {
    mass: 1.0,
    age: 45,
    playing: false,
    showForces: false // Starts OFF by default
  };

  /* ═══════════════════════ DOM REFS ═══════════════════════ */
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

  /* ═══════════════════════ LOCAL ASTRONOMY IMAGERY & FEATHERED CACHE ═══════════════════════ */
  var IMGS = {};
  var FEATHERED = {};
  var IMG_URLS = {
    nebula: 'img/orion.webp',
    protostar: 'img/protostar.webp',
    helix: 'img/helix.webp',
    supernova: 'img/supernova-v2.webp',
    neutron: 'img/neutron-star-v2.webp',
    blackhole: 'img/black-hole-v2.webp',
    sunTex: 'img/sun-tex.webp'
  };

  function makeFeatheredSprite(img) {
    var sz = 512;
    var oc = document.createElement('canvas');
    oc.width = sz; oc.height = sz;
    var octx = oc.getContext('2d');
    // Centre-crop square
    var side = Math.min(img.naturalWidth, img.naturalHeight);
    var sx = (img.naturalWidth - side) / 2;
    var sy = (img.naturalHeight - side) / 2;
    octx.drawImage(img, sx, sy, side, side, 0, 0, sz, sz);
    // Multiply by smooth radial alpha mask so edges melt cleanly into space
    octx.globalCompositeOperation = 'destination-in';
    var g = octx.createRadialGradient(sz / 2, sz / 2, sz * 0.22, sz / 2, sz / 2, sz * 0.5);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.68, 'rgba(255,255,255,0.92)');
    g.addColorStop(0.88, 'rgba(255,255,255,0.35)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    octx.fillStyle = g;
    octx.fillRect(0, 0, sz, sz);
    return oc;
  }

  // Offscreen canvas for colour-tinted boiling star sphere
  var starBuf = document.createElement('canvas');
  starBuf.width = 360; starBuf.height = 360;
  var sctx = starBuf.getContext('2d');

  Object.keys(IMG_URLS).forEach(function (k) {
    var im = new Image();
    im.onload = function () {
      IMGS[k] = im;
      if (k !== 'sunTex') FEATHERED[k] = makeFeatheredSprite(im);
    };
    im.src = IMG_URLS[k];
  });

  /* ═══════════════════════ ASTROPHYSICS MODEL ═══════════════════════ */
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp01(t) { return Math.max(0, Math.min(1, t)); }

  function msProps(m) {
    if (m < 0.75) return { temp: 3500, col: 'Red-orange', tint: '#ff5232', core: '#ffe2c2', corona: '#c62828', lifeYrs: 8e10, lifeTxt: '~80 billion yrs', barPos: 88, spike: 0.25 };
    if (m < 1.35) return { temp: 5800, col: 'Yellow (Sun-like)', tint: '#ffbe2e', core: '#fffde7', corona: '#f57c00', lifeYrs: 1e10, lifeTxt: '~10 billion yrs', barPos: 54, spike: 0.45 };
    if (m < 3.5)  return { temp: 9500, col: 'White', tint: '#dbeafe', core: '#ffffff', corona: '#60a5fa', lifeYrs: 1e9, lifeTxt: '~1 billion yrs', barPos: 30, spike: 0.72 };
    if (m < 8.0)  return { temp: 16000, col: 'Blue-white', tint: '#93c5fd', core: '#ffffff', corona: '#3b82f6', lifeYrs: 1e8, lifeTxt: '~100 million yrs', barPos: 16, spike: 0.85 };
    if (m <= 20)  return { temp: 26000, col: 'Blue-white (hot)', tint: '#60a5fa', core: '#ffffff', corona: '#2563eb', lifeYrs: 2e7, lifeTxt: '~20 million yrs', barPos: 8, spike: 1.0 };
    return { temp: 36000, col: 'Blue-white (hottest)', tint: '#4c6ef5', core: '#ffffff', corona: '#1d4ed8', lifeYrs: 5e6, lifeTxt: '~5 million yrs', barPos: 3, spike: 1.15 };
  }

  function pathwayOf(m) {
    if (m < 8) {
      return [
        { id: 'nebula', name: 'Nebula', jump: 6 },
        { id: 'protostar', name: 'Protostar', jump: 20 },
        { id: 'main', name: 'Main sequence', jump: 45 },
        { id: 'giant', name: 'Red giant', jump: 73 },
        { id: 'wdwarf', name: 'White dwarf', jump: 95 }
      ];
    }
    return [
      { id: 'nebula', name: 'Nebula', jump: 6 },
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
    if (agePct >= 90) return 'Final remnant';
    var frac = Math.max(0.02, (agePct - 26) / 40);
    var yrs = lifeYrs * Math.min(1.15, frac);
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
        explain: '<strong>Nebula — giant cloud of hydrogen gas and dust</strong>Gravitational attraction pulls scattered dust and hydrogen gas inward, forming dense collapsing clumps.'
      };
    }
    if (age < 26) {
      return {
        id: 'protostar', label: 'Protostar', temp: '~2 500 K', col: 'Dim red-orange', barPos: 93,
        force: 'Gravity > Pressure',
        explain: '<strong>Protostar — collapsing and heating up</strong>Gravity pulls gas into a spinning disk and dense core. Gravitational potential energy transfers to thermal energy until the core gets hot enough for nuclear fusion.'
      };
    }
    if (age < 62) {
      return {
        id: 'main', label: 'Main sequence', temp: ms.temp.toLocaleString('en-GB') + ' K', col: ms.col, barPos: ms.barPos,
        force: 'Gravity = Pressure',
        explain: massive
          ? '<strong>Main sequence (massive · faster H fusion)</strong>Inward <b>gravity balances outward thermal/radiation pressure</b> from hydrogen fusion. Greater mass creates higher core temperature and pressure, burning fuel millions of times faster than the Sun.'
          : '<strong>Main sequence (H fusion · balanced forces)</strong>Stable for billions of years because inward <b>gravity balances outward radiation/thermal pressure</b> from nuclear fusion of hydrogen into helium.'
      };
    }
    if (!massive) {
      if (age < 84) {
        return {
          id: 'giant', label: 'Red giant', temp: '~3 400 K', col: 'Red-orange (cool surface)', barPos: 86,
          force: 'Outer layers expand',
          explain: '<strong>Red giant — expands and cools</strong>Core hydrogen runs out. The core contracts and fuses helium while the outer layers swell hugely and cool, turning the surface red.'
        };
      }
      if (age < 90) {
        return {
          id: 'wdwarf', label: 'Planetary nebula → White dwarf', temp: '~25 000 K', col: 'Hot white core + gas shell', barPos: 15,
          force: 'Outer layers drift away',
          explain: '<strong>Outer layers thrown off (planetary nebula)</strong>The red giant sheds its glowing outer gas shell into space, revealing the small, dense, white-hot core at the centre.'
        };
      }
      return {
        id: 'wdwarf', label: 'White dwarf', temp: '~18 000 K (cooling)', col: 'White-blue (very hot)', barPos: 22,
        force: 'No fusion — dense core',
        explain: '<strong>White dwarf — small, dense, very hot core</strong>Nuclear fusion has stopped. The Earth-sized remnant glows bright white because it is extremely hot, then slowly cools over billions of years.'
      };
    } else {
      if (age < 82) {
        return {
          id: 'supergiant', label: 'Red supergiant', temp: '~3 500 K', col: 'Red (huge, cool surface)', barPos: 88,
          force: 'Outer layers expand hugely',
          explain: '<strong>Red supergiant — huge, cool outer layers</strong>Core hydrogen runs out; the massive star swells to hundreds of times the Sun’s radius while fusing heavier elements (up to iron) in its core.'
        };
      }
      if (age < 91) {
        return {
          id: 'supernova', label: 'Supernova', temp: '>100 000 K flash', col: 'Blinding explosion', barPos: 2,
          force: 'Core collapse → explosion',
          explain: '<strong>Supernova — catastrophic explosion</strong>When fusion stops in the iron core, gravity crushes it violently and the outer layers explode outward, forging elements heavier than iron and scattering them into space.'
        };
      }
      if (m >= 20) {
        return {
          id: 'blackhole', label: 'Black hole', temp: 'No light escapes', col: 'Black (+ hot glowing disk)', barPos: 4,
          force: 'Extreme gravity wins',
          explain: '<strong>Black hole — largest stars only (≥20 M☉)</strong>The collapsing core is so massive that nothing halts gravity. Its gravitational field is so strong that not even light can escape.'
        };
      }
      return {
        id: 'neutron', label: 'Neutron star', temp: '~100 000 K+', col: 'Blue-white (tiny, super-dense)', barPos: 3,
        force: 'Ultra-dense neutron core',
        explain: '<strong>Neutron star — tiny, super-dense core</strong>Gravity crushes protons and electrons into neutrons, packing more mass than our Sun into a spinning sphere only ~20 km wide.'
      };
    }
  }

  /* ═══════════════════════ DEEP SPACE BACKGROUND & VISUAL HELPERS ═══════════════════════ */
  var bgStars = [];
  for (var i = 0; i < 150; i++) {
    var tintPick = i % 7 === 0 ? '#bfdbfe' : (i % 11 === 0 ? '#fde68a' : (i % 13 === 0 ? '#fecaca' : '#ffffff'));
    bgStars.push({
      x: Math.random() * CW,
      y: Math.random() * CH,
      r: 0.45 + Math.pow(Math.random(), 2.2) * 1.6,
      a: 0.2 + Math.random() * 0.75,
      tw: Math.random() * 6.28,
      col: tintPick
    });
  }

  function drawFeathered(key, cx, cy, diam, alpha, rot) {
    var sp = FEATHERED[key];
    if (!sp || alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = clamp01(alpha);
    ctx.translate(cx, cy);
    if (rot) ctx.rotate(rot);
    ctx.drawImage(sp, -diam / 2, -diam / 2, diam, diam);
    ctx.restore();
  }

  function drawDiffractionSpikes(cx, cy, r, col, strength) {
    if (strength <= 0.05) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var len = r * (2.2 + strength * 1.4);
    [0, Math.PI / 2].forEach(function (ang) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      var g = ctx.createLinearGradient(-len, 0, len, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.42, col + '33');
      g.addColorStop(0.5, 'rgba(255,255,255,' + Math.min(0.95, 0.55 * strength) + ')');
      g.addColorStop(0.58, col + '33');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-len, -1.6, len * 2, 3.2);
      ctx.restore();
    });
    ctx.restore();
  }

  // High-detail boiling plasma star using real solar granulation texture + blackbody tint + limb darkening + corona
  function drawTexturedStar(cx, cy, r, tintHex, coreHex, coronaHex, nowSec, opts) {
    opts = opts || {};
    var boilScale = opts.boilScale || 1.0; // larger convection cells for red giants/supergiants
    var flareAmt = opts.flareAmt || 1.0;
    var spikeAmt = opts.spikeAmt || 0.4;

    // 1. Multi-layer atmospheric corona glow
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var outerR = r * (2.5 + 0.35 * flareAmt);
    var g1 = ctx.createRadialGradient(cx, cy, r * 0.72, cx, cy, outerR);
    g1.addColorStop(0, tintHex + 'cc');
    g1.addColorStop(0.28, coronaHex + '66');
    g1.addColorStop(0.62, coronaHex + '1a');
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g1;
    ctx.beginPath(); ctx.arc(cx, cy, outerR, 0, Math.PI * 2); ctx.fill();

    // Subtle coronal streamers / prominences around limb
    for (var p = 0; p < 7; p++) {
      var a = p * 0.91 + nowSec * (0.09 + (p % 3) * 0.03);
      var h = r * (0.14 + 0.08 * Math.sin(nowSec * 1.4 + p * 2)) * flareAmt;
      var px = cx + Math.cos(a) * (r * 0.96);
      var py = cy + Math.sin(a) * (r * 0.96);
      var gp = ctx.createRadialGradient(px, py, 1, px, py, r * 0.24 + h);
      gp.addColorStop(0, tintHex + '66');
      gp.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gp;
      ctx.beginPath(); ctx.arc(px, py, r * 0.24 + h, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // 2. Render rotating solar granulation surface clipped to sphere onto offscreen starBuf
    var sz = starBuf.width, half = sz / 2, radB = half - 4;
    sctx.clearRect(0, 0, sz, sz);
    sctx.save();
    sctx.beginPath(); sctx.arc(half, half, radB, 0, Math.PI * 2); sctx.clip();

    // Base hot photosphere gradient
    var gBase = sctx.createRadialGradient(half - radB * 0.16, half - radB * 0.16, radB * 0.06, half, half, radB);
    gBase.addColorStop(0, coreHex);
    gBase.addColorStop(0.55, tintHex);
    gBase.addColorStop(1, coronaHex);
    sctx.fillStyle = gBase;
    sctx.fillRect(0, 0, sz, sz);

    // Overlay real scrolling solar granulation texture (sun-tex.webp) in luminosity/soft-light style
    if (IMGS.sunTex) {
      var tw = sz * 2.2 / boilScale;
      var th = sz * 1.15 / boilScale;
      var shift = ((nowSec * 11) % tw);
      sctx.save();
      sctx.globalAlpha = opts.texAlpha !== undefined ? opts.texAlpha : 0.58;
      sctx.globalCompositeOperation = 'overlay';
      sctx.drawImage(IMGS.sunTex, -shift, half - th / 2, tw, th);
      sctx.drawImage(IMGS.sunTex, tw - shift, half - th / 2, tw, th);
      // Second counter-drifting layer for genuine boiling depth
      var shift2 = ((nowSec * 5.5) % tw);
      sctx.globalAlpha = 0.28;
      sctx.drawImage(IMGS.sunTex, -shift2 - tw * 0.35, half - th * 0.52, tw * 1.1, th * 1.1);
      sctx.restore();
    }

    // Spherical limb darkening (darker, richer rim gives authentic 3D ball depth!)
    var gLimb = sctx.createRadialGradient(half - radB * 0.14, half - radB * 0.14, radB * 0.42, half, half, radB);
    gLimb.addColorStop(0, 'rgba(255,255,255,0.22)');
    gLimb.addColorStop(0.65, 'rgba(0,0,0,0)');
    gLimb.addColorStop(0.92, 'rgba(0,0,0,0.42)');
    gLimb.addColorStop(1, 'rgba(0,0,0,0.68)');
    sctx.fillStyle = gLimb;
    sctx.fillRect(0, 0, sz, sz);

    // Bright rim rim-glow tint
    sctx.strokeStyle = tintHex + '99';
    sctx.lineWidth = 4;
    sctx.beginPath(); sctx.arc(half, half, radB - 1, 0, Math.PI * 2); sctx.stroke();
    sctx.restore();

    ctx.drawImage(starBuf, cx - r, cy - r, r * 2, r * 2);
    drawDiffractionSpikes(cx, cy, r, tintHex, spikeAmt);
  }

  function drawArrow(x1, y1, x2, y2, col) {
    var ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.save();
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 11 * Math.cos(ang - 0.45), y2 - 11 * Math.sin(ang - 0.45));
    ctx.lineTo(x2 - 11 * Math.cos(ang + 0.45), y2 - 11 * Math.sin(ang + 0.45));
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawForceRing(cx, cy, rad, gravLen, presLen) {
    if (!S.showForces) return;
    [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach(function (a) {
      var ux = Math.cos(a), uy = Math.sin(a);
      if (gravLen > 4) {
        drawArrow(cx + ux * (rad + 14 + gravLen), cy + uy * (rad + 14 + gravLen), cx + ux * (rad + 12), cy + uy * (rad + 12), '#38bdf8');
      }
      if (presLen > 4) {
        drawArrow(cx + ux * Math.max(8, rad - 8), cy + uy * Math.max(8, rad - 8), cx + ux * (rad - 8 + presLen), cy + uy * (rad - 8 + presLen), '#fbbf24');
      }
    });
    ctx.save();
    ctx.font = '700 12.5px Barlow, Arial, sans-serif';
    ctx.textAlign = 'left';
    if (gravLen > 4) { ctx.fillStyle = '#38bdf8'; ctx.fillText('→ Inward gravity', 14, CH - 30); }
    if (presLen > 4) { ctx.fillStyle = '#fbbf24'; ctx.fillText('→ Outward fusion pressure', 14, CH - 13); }
    ctx.restore();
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

    // Rich deep-space backdrop with faint Milky Way tint
    var bg = ctx.createRadialGradient(CW * 0.5, CH * 0.5, 40, CW * 0.5, CH * 0.5, CW * 0.72);
    bg.addColorStop(0, '#0a1020');
    bg.addColorStop(1, '#03050a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CW, CH);

    bgStars.forEach(function (st) {
      var tw = 0.75 + 0.25 * Math.sin(nowSec * 1.6 + st.tw);
      ctx.globalAlpha = st.a * tw;
      ctx.fillStyle = st.col;
      ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    var cx = CW / 2, cy = CH / 2 + 8;
    var m = S.mass, age = S.age, massive = m >= 8, ms = msProps(m);

    if (age < 14) {
      // 1. NEBULA: Real feathered Orion Nebula contracting gently + warm collapsing core hint
      var p = age / 14;
      var diam = lerp(420, 310, p);
      drawFeathered('nebula', cx, cy, diam, 0.94, nowSec * 0.015);
      // Warm dusty core starting to brighten near age 10-14%
      if (p > 0.55) {
        var cp = (p - 0.55) / 0.45;
        drawFeathered('protostar', cx, cy, lerp(260, 290, cp), cp * 0.45, -nowSec * 0.02);
      }
      drawForceRing(cx, cy, lerp(115, 72, p), 32, 0);
    } else if (age < 26) {
      // 2. PROTOSTAR: Real swirling accretion disk & bipolar jets + igniting warm core
      var p2 = (age - 14) / 12;
      drawFeathered('nebula', cx, cy, lerp(310, 250, p2), 0.75 * (1 - p2 * 0.7), nowSec * 0.02);
      drawFeathered('protostar', cx, cy, lerp(300, 350, p2), 0.55 + 0.45 * Math.sin(p2 * Math.PI * 0.75), 0);
      var coreR = lerp(16, 32, p2);
      drawTexturedStar(cx, cy, coreR, '#ff922b', '#fff4e6', '#c62828', nowSec, { boilScale: 0.7, flareAmt: 0.8 + p2 * 0.5, spikeAmt: 0.35 + p2 * 0.4, texAlpha: 0.42 });
      drawForceRing(cx, cy, coreR + 18, 34, p2 * 18);
    } else if (age < 62) {
      // 3. MAIN SEQUENCE: Real textured boiling star scaling in size & blackbody colour with Mass!
      var baseR = 36 + Math.log(m / 0.4) * 15.5;
      var pulse = Math.sin(nowSec * 2.1) * 1.2;
      // Smoothly crossfade out last protostar dust at age 26-30%
      if (age < 31) {
        drawFeathered('protostar', cx, cy, 340, (1 - (age - 26) / 5) * 0.45, 0);
      }
      drawTexturedStar(cx, cy, baseR + pulse, ms.tint, ms.core, ms.corona, nowSec, { boilScale: 1.0, flareAmt: 0.9, spikeAmt: ms.spike });
      drawForceRing(cx, cy, baseR + 6, 32, 32);
    } else if (!massive && age < 84) {
      // 4A. RED GIANT: Smooth expansion & cooling into deep billowing crimson convective star
      var p3 = clamp01((age - 62) / 10);
      var startR = 36 + Math.log(m / 0.4) * 15.5;
      var rG = lerp(startR, 126, p3) + Math.sin(nowSec * 1.8) * 1.8;
      drawTexturedStar(cx, cy, rG, '#ff6b35', '#ffd8a8', '#b71c1c', nowSec, { boilScale: 0.55, flareAmt: 1.35, spikeAmt: 0.15, texAlpha: 0.72 });
      drawForceRing(cx, cy, rG + 2, 18, 38);
    } else if (!massive && age < 90) {
      // 5A. PLANETARY NEBULA: Real Helix Nebula expanding smoothly around exposed white-hot core!
      var p4 = (age - 84) / 6;
      drawFeathered('helix', cx, cy, lerp(210, 395, p4), 0.96, nowSec * 0.03);
      drawTexturedStar(cx, cy, lerp(26, 15, p4), '#e0f2fe', '#ffffff', '#0288d1', nowSec, { boilScale: 1.4, flareAmt: 0.7, spikeAmt: 1.1, texAlpha: 0.25 });
    } else if (!massive) {
      // 6A. WHITE DWARF: Tiny diamond-bright hot core with crisp diffraction spikes + faint nebula wisps
      var p5 = clamp01((age - 90) / 10);
      drawFeathered('helix', cx, cy, 415, 0.32 * (1 - p5 * 0.65), nowSec * 0.02);
      drawTexturedStar(cx, cy, 14, '#e0f2fe', '#ffffff', '#38bdf8', nowSec, { boilScale: 1.5, flareAmt: 0.55, spikeAmt: 1.35, texAlpha: 0.2 });
    } else if (age < 82) {
      // 4B. RED SUPERGIANT: Enormous turbulent crimson star filling the viewport!
      var p6 = clamp01((age - 62) / 9);
      var startR2 = 36 + Math.log(m / 0.4) * 15.5;
      var rSG = lerp(startR2, 154, p6) + Math.sin(nowSec * 1.9) * 2.2;
      drawTexturedStar(cx, cy, rSG, '#ff5226', '#ffccbc', '#991b1b', nowSec, { boilScale: 0.42, flareAmt: 1.65, spikeAmt: 0.12, texAlpha: 0.78 });
      drawForceRing(cx, cy, rSG + 2, 20, 40);
    } else if (age < 91) {
      // 5B. SUPERNOVA: Blinding shockwave expanding into real Crab Nebula supernova remnant!
      var p7 = (age - 82) / 9;
      drawFeathered('supernova', cx, cy, lerp(160, 420, p7), clamp01(p7 * 1.25), nowSec * 0.04);
      // Expanding luminous shockwave ring + brilliant flash core
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var shR = lerp(30, 195, p7);
      var gSh = ctx.createRadialGradient(cx, cy, Math.max(2, shR - 22), cx, cy, shR + 12);
      gSh.addColorStop(0, 'rgba(255,255,255,0)');
      gSh.addColorStop(0.55, 'rgba(255,235,120,' + (0.9 - p7 * 0.55) + ')');
      gSh.addColorStop(0.85, 'rgba(56,189,248,' + (0.65 - p7 * 0.45) + ')');
      gSh.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gSh;
      ctx.beginPath(); ctx.arc(cx, cy, shR + 12, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      var flashR = lerp(46, 18, p7);
      drawTexturedStar(cx, cy, flashR, '#fff9c4', '#ffffff', '#f59e0b', nowSec, { flareAmt: 2.2 * (1 - p7 * 0.5), spikeAmt: 1.6 * (1 - p7 * 0.4), texAlpha: 0.15 });
    } else if (m >= 20) {
      // 6B. BLACK HOLE: Real relativistic black hole with faint supernova remnant backdrop
      var p8 = clamp01((age - 91) / 9);
      drawFeathered('supernova', cx, cy, 430, 0.25 * (1 - p8 * 0.7), 0);
      drawFeathered('blackhole', cx, cy, 380, 0.98, Math.sin(nowSec * 0.4) * 0.03);
      drawForceRing(cx, cy, 64, 44, 0);
    } else {
      // 6C. NEUTRON STAR: Real pulsar nebula + live sweeping relativistic beams & glowing magnetic core
      var p9 = clamp01((age - 91) / 9);
      drawFeathered('supernova', cx, cy, 420, 0.35 * (1 - p9 * 0.5), 0);
      drawFeathered('neutron', cx, cy, 340, 0.88, 0);
      // Sweeping blue-white pulsar beams
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(cx, cy);
      ctx.rotate(nowSec * 2.8);
      var gBeam = ctx.createLinearGradient(0, -175, 0, 175);
      gBeam.addColorStop(0, 'rgba(147,197,253,0)');
      gBeam.addColorStop(0.45, 'rgba(191,219,254,0.65)');
      gBeam.addColorStop(0.55, 'rgba(191,219,254,0.65)');
      gBeam.addColorStop(1, 'rgba(147,197,253,0)');
      ctx.fillStyle = gBeam;
      ctx.beginPath();
      ctx.moveTo(-3, 0); ctx.lineTo(-22, -175); ctx.lineTo(22, -175); ctx.lineTo(3, 0);
      ctx.lineTo(22, 175); ctx.lineTo(-22, 175); ctx.closePath(); ctx.fill();
      ctx.restore();
      drawTexturedStar(cx, cy, 11, '#bfdbfe', '#ffffff', '#2563eb', nowSec, { flareAmt: 0.8, spikeAmt: 1.25, texAlpha: 0.15 });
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
  }

  /* ═══════════════════════ EVENTS & LOOP ═══════════════════════ */
  rngMass.value = String(massToSlider(S.mass));
  chkForces.checked = false;

  rngMass.addEventListener('input', function () {
    S.mass = sliderToMass(parseInt(rngMass.value, 10));
    updateUI();
  });
  rngAge.addEventListener('input', function () {
    S.age = parseFloat(rngAge.value);
    updateUI();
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

  var lastT = performance.now();
  function loop(now) {
    requestAnimationFrame(loop);
    var dt = Math.min((now - lastT) / 1000, 0.08);
    lastT = now;
    if (document.hidden) return;
    if (S.playing) {
      S.age = Math.min(100, S.age + dt * 7.2);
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
