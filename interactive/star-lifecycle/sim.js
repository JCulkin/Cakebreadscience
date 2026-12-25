/* Cakebread Science — Physics 8 Star Life-Cycle Lab (P8.7–P8.10)
   Full-bleed dark-space visualiser: zero clutter, real feathered NASA/ESA imagery
   + live boiling solar-granulation star photosphere + continuous Mass & Age sliders. */
(function () {
  'use strict';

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
    showForces: false
  };

  /* ═══════════════════════ DOM REFS ═══════════════════════ */
  var canvas = document.getElementById('star-canvas');
  var ctx = canvas.getContext('2d');
  var hudStage = document.getElementById('hud-stage');
  var hudMeta = document.getElementById('hud-meta');
  var tempMarker = document.getElementById('temp-marker');
  var pathwayStrip = document.getElementById('pathway-strip');
  var stageCaption = document.getElementById('stage-caption');
  var rngMass = document.getElementById('rng-mass');
  var rngAge = document.getElementById('rng-age');
  var valMass = document.getElementById('val-mass');
  var valAge = document.getElementById('val-age');
  var btnPlay = document.getElementById('btn-play');
  var btnRestart = document.getElementById('btn-restart');
  var chkForces = document.getElementById('chk-forces');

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
    var side = Math.min(img.naturalWidth, img.naturalHeight);
    var sx = (img.naturalWidth - side) / 2;
    var sy = (img.naturalHeight - side) / 2;
    octx.drawImage(img, sx, sy, side, side, 0, 0, sz, sz);
    octx.globalCompositeOperation = 'destination-in';
    var g = octx.createRadialGradient(sz / 2, sz / 2, sz * 0.2, sz / 2, sz / 2, sz * 0.5);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.66, 'rgba(255,255,255,0.92)');
    g.addColorStop(0.88, 'rgba(255,255,255,0.32)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    octx.fillStyle = g;
    octx.fillRect(0, 0, sz, sz);
    return oc;
  }

  var starBuf = document.createElement('canvas');
  starBuf.width = 400; starBuf.height = 400;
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
    if (m < 1.35) return { temp: 5800, col: 'Yellow', tint: '#ffbe2e', core: '#fffde7', corona: '#f57c00', lifeYrs: 1e10, lifeTxt: '~10 billion yrs', barPos: 54, spike: 0.45 };
    if (m < 3.5)  return { temp: 9500, col: 'White', tint: '#dbeafe', core: '#ffffff', corona: '#60a5fa', lifeYrs: 1e9, lifeTxt: '~1 billion yrs', barPos: 30, spike: 0.72 };
    if (m < 8.0)  return { temp: 16000, col: 'Blue-white', tint: '#93c5fd', core: '#ffffff', corona: '#3b82f6', lifeYrs: 1e8, lifeTxt: '~100 million yrs', barPos: 16, spike: 0.85 };
    if (m <= 20)  return { temp: 26000, col: 'Blue-white', tint: '#60a5fa', core: '#ffffff', corona: '#2563eb', lifeYrs: 2e7, lifeTxt: '~20 million yrs', barPos: 8, spike: 1.0 };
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
    if (agePct < 14) return '~100 000 yrs';
    if (agePct < 26) return '~1 million yrs';
    if (agePct >= 90) return 'Remnant';
    var frac = Math.max(0.02, (agePct - 26) / 40);
    var yrs = lifeYrs * Math.min(1.15, frac);
    if (yrs >= 1e9) return (yrs / 1e9).toFixed(1) + ' billion yrs';
    if (yrs < 1e6) return '~' + (Math.round(yrs / 1e4) * 10) + ' 000 yrs';
    if (yrs < 1e7) return (yrs / 1e6).toFixed(1) + ' million yrs';
    return Math.round(yrs / 1e6) + ' million yrs';
  }

  function currentStageInfo(m, age) {
    var ms = msProps(m), massive = m >= 8;
    if (age < 14) return { id: 'nebula', label: 'Nebula', temp: '~100 K', col: 'Gas & dust cloud', barPos: 97, caption: 'Gravity pulls a giant cloud of dust and hydrogen gas inward.' };
    if (age < 26) return { id: 'protostar', label: 'Protostar', temp: '~2 500 K', col: 'Dim red-orange', barPos: 93, caption: 'Collapsing gas heats up as gravitational energy becomes thermal energy.' };
    if (age < 62) return {
      id: 'main', label: 'Main sequence', temp: ms.temp.toLocaleString('en-GB') + ' K', col: ms.col, barPos: ms.barPos,
      caption: massive
        ? 'Inward gravity balances outward pressure from rapid hydrogen fusion.'
        : 'Stable for billions of years: inward gravity balances outward pressure from hydrogen fusion.'
    };
    if (!massive) {
      if (age < 84) return { id: 'giant', label: 'Red giant', temp: '~3 400 K', col: 'Cool red surface', barPos: 86, caption: 'Core hydrogen runs out; outer layers expand hugely and cool to red.' };
      if (age < 90) return { id: 'wdwarf', label: 'Planetary nebula', temp: '~25 000 K', col: 'Hot core + gas shell', barPos: 15, caption: 'Outer gas layers drift off into space, exposing the small, white-hot core.' };
      return { id: 'wdwarf', label: 'White dwarf', temp: '~18 000 K', col: 'White-hot dense core', barPos: 22, caption: 'Fusion has stopped; the dense Earth-sized core glows white-hot and slowly cools.' };
    }
    if (age < 82) return { id: 'supergiant', label: 'Red supergiant', temp: '~3 500 K', col: 'Huge cool red star', barPos: 88, caption: 'Core hydrogen runs out; this massive star swells hugely and cools to red.' };
    if (age < 91) return { id: 'supernova', label: 'Supernova', temp: '>100 000 K', col: 'Exploding star', barPos: 2, caption: 'Fusion stops; the core collapses violently and the outer layers explode outward.' };
    if (m >= 20) return { id: 'blackhole', label: 'Black hole', temp: 'Extreme gravity', col: 'Light cannot escape', barPos: 4, caption: 'Largest stars only: gravity is so strong that not even light can escape.' };
    return { id: 'neutron', label: 'Neutron star', temp: '~100 000 K+', col: 'Tiny, super-dense', barPos: 3, caption: 'Gravity crushes the remnant core into a tiny, spinning, ultra-dense sphere.' };
  }

  /* ═══════════════════════ FULL-SCREEN STARFIELD & RENDERER ═══════════════════════ */
  var bgStars = [];
  for (var i = 0; i < 190; i++) {
    var col = i % 7 === 0 ? '#bfdbfe' : (i % 11 === 0 ? '#fde68a' : (i % 13 === 0 ? '#fecaca' : '#ffffff'));
    bgStars.push({ nx: Math.random(), ny: Math.random(), r: 0.45 + Math.pow(Math.random(), 2.2) * 1.65, a: 0.18 + Math.random() * 0.78, tw: Math.random() * 6.28, col: col });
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
    var len = r * (2.2 + strength * 1.45);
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
      ctx.fillRect(-len, -1.7, len * 2, 3.4);
      ctx.restore();
    });
    ctx.restore();
  }

  function drawTexturedStar(cx, cy, r, tintHex, coreHex, coronaHex, nowSec, opts) {
    opts = opts || {};
    var boilScale = opts.boilScale || 1.0;
    var flareAmt = opts.flareAmt || 1.0;
    var spikeAmt = opts.spikeAmt || 0.4;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var outerR = r * (2.5 + 0.35 * flareAmt);
    var g1 = ctx.createRadialGradient(cx, cy, r * 0.7, cx, cy, outerR);
    g1.addColorStop(0, tintHex + 'cc');
    g1.addColorStop(0.28, coronaHex + '66');
    g1.addColorStop(0.62, coronaHex + '1a');
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g1;
    ctx.beginPath(); ctx.arc(cx, cy, outerR, 0, Math.PI * 2); ctx.fill();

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

    var sz = starBuf.width, half = sz / 2, radB = half - 4;
    sctx.clearRect(0, 0, sz, sz);
    sctx.save();
    sctx.beginPath(); sctx.arc(half, half, radB, 0, Math.PI * 2); sctx.clip();

    var gBase = sctx.createRadialGradient(half - radB * 0.16, half - radB * 0.16, radB * 0.06, half, half, radB);
    gBase.addColorStop(0, coreHex);
    gBase.addColorStop(0.55, tintHex);
    gBase.addColorStop(1, coronaHex);
    sctx.fillStyle = gBase;
    sctx.fillRect(0, 0, sz, sz);

    if (IMGS.sunTex) {
      var tw = sz * 2.2 / boilScale, th = sz * 1.15 / boilScale;
      var shift = (nowSec * 11) % tw;
      sctx.save();
      sctx.globalAlpha = opts.texAlpha !== undefined ? opts.texAlpha : 0.58;
      sctx.globalCompositeOperation = 'overlay';
      sctx.drawImage(IMGS.sunTex, -shift, half - th / 2, tw, th);
      sctx.drawImage(IMGS.sunTex, tw - shift, half - th / 2, tw, th);
      var shift2 = (nowSec * 5.5) % tw;
      sctx.globalAlpha = 0.28;
      sctx.drawImage(IMGS.sunTex, -shift2 - tw * 0.35, half - th * 0.52, tw * 1.1, th * 1.1);
      sctx.restore();
    }

    var gLimb = sctx.createRadialGradient(half - radB * 0.14, half - radB * 0.14, radB * 0.42, half, half, radB);
    gLimb.addColorStop(0, 'rgba(255,255,255,0.22)');
    gLimb.addColorStop(0.65, 'rgba(0,0,0,0)');
    gLimb.addColorStop(0.92, 'rgba(0,0,0,0.42)');
    gLimb.addColorStop(1, 'rgba(0,0,0,0.68)');
    sctx.fillStyle = gLimb;
    sctx.fillRect(0, 0, sz, sz);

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
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 12 * Math.cos(ang - 0.45), y2 - 12 * Math.sin(ang - 0.45));
    ctx.lineTo(x2 - 12 * Math.cos(ang + 0.45), y2 - 12 * Math.sin(ang + 0.45));
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawForceRing(cx, cy, rad, gravLen, presLen, H) {
    if (!S.showForces) return;
    [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach(function (a) {
      var ux = Math.cos(a), uy = Math.sin(a);
      if (gravLen > 4) drawArrow(cx + ux * (rad + 14 + gravLen), cy + uy * (rad + 14 + gravLen), cx + ux * (rad + 12), cy + uy * (rad + 12), '#38bdf8');
      if (presLen > 4) drawArrow(cx + ux * Math.max(8, rad - 8), cy + uy * Math.max(8, rad - 8), cx + ux * (rad - 8 + presLen), cy + uy * (rad - 8 + presLen), '#fbbf24');
    });
    ctx.save();
    ctx.font = '700 13.5px Barlow, Arial, sans-serif';
    ctx.textAlign = 'left';
    var dock = document.querySelector('.hud-bottom');
    var legY = dock ? Math.min(H - 170, Math.round(dock.getBoundingClientRect().top) - 34) : H - 170;
    if (gravLen > 4) { ctx.fillStyle = '#38bdf8'; ctx.fillText('→ Inward gravity', 20, legY); }
    if (presLen > 4) { ctx.fillStyle = '#fbbf24'; ctx.fillText('→ Outward fusion pressure', 20, legY + 20); }
    ctx.restore();
  }

  function renderStar(nowSec) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = window.innerWidth, H = window.innerHeight;
    if (!W || !H) return;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    ctx.save();
    ctx.scale(dpr, dpr);

    // Rich deep-space backdrop
    var bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 40, W * 0.5, H * 0.45, Math.max(W, H) * 0.72);
    bg.addColorStop(0, '#0a1020');
    bg.addColorStop(1, '#03050a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    bgStars.forEach(function (st) {
      var tw = 0.75 + 0.25 * Math.sin(nowSec * 1.6 + st.tw);
      ctx.globalAlpha = st.a * tw;
      ctx.fillStyle = st.col;
      ctx.beginPath(); ctx.arc(st.nx * W, st.ny * H, st.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Centre star cleanly in the open visual space between top HUD and bottom dock
    var cx = W / 2;
    var cy = H * 0.44;
    var unit = Math.min(W, H * 0.76) / 420; // responsive scale factor
    var m = S.mass, age = S.age, massive = m >= 8, ms = msProps(m);

    if (age < 14) {
      var p = age / 14;
      drawFeathered('nebula', cx, cy, lerp(440, 320, p) * unit, 0.94, nowSec * 0.015);
      if (p > 0.55) {
        var cp = (p - 0.55) / 0.45;
        drawFeathered('protostar', cx, cy, lerp(270, 305, cp) * unit, cp * 0.45, -nowSec * 0.02);
      }
      drawForceRing(cx, cy, lerp(115, 72, p) * unit, 34 * unit, 0, H);
    } else if (age < 26) {
      var p2 = (age - 14) / 12;
      drawFeathered('nebula', cx, cy, lerp(320, 260, p2) * unit, 0.72 * (1 - p2 * 0.7), nowSec * 0.02);
      drawFeathered('protostar', cx, cy, lerp(310, 365, p2) * unit, 0.55 + 0.45 * Math.sin(p2 * Math.PI * 0.75), 0);
      var coreR = lerp(18, 34, p2) * unit;
      drawTexturedStar(cx, cy, coreR, '#ff922b', '#fff4e6', '#c62828', nowSec, { boilScale: 0.7, flareAmt: 0.8 + p2 * 0.5, spikeAmt: 0.35 + p2 * 0.4, texAlpha: 0.42 });
      drawForceRing(cx, cy, coreR + 18 * unit, 36 * unit, p2 * 18 * unit, H);
    } else if (age < 62) {
      var baseR = (38 + Math.log(m / 0.4) * 16.5) * unit;
      var pulse = Math.sin(nowSec * 2.1) * 1.2 * unit;
      if (age < 31) drawFeathered('protostar', cx, cy, 355 * unit, (1 - (age - 26) / 5) * 0.45, 0);
      drawTexturedStar(cx, cy, baseR + pulse, ms.tint, ms.core, ms.corona, nowSec, { boilScale: 1.0, flareAmt: 0.9, spikeAmt: ms.spike });
      drawForceRing(cx, cy, baseR + 6 * unit, 34 * unit, 34 * unit, H);
    } else if (!massive && age < 84) {
      var p3 = clamp01((age - 62) / 10);
      var startR = (38 + Math.log(m / 0.4) * 16.5) * unit;
      var rG = lerp(startR, 134 * unit, p3) + Math.sin(nowSec * 1.8) * 1.8 * unit;
      drawTexturedStar(cx, cy, rG, '#ff6b35', '#ffd8a8', '#b71c1c', nowSec, { boilScale: 0.55, flareAmt: 1.35, spikeAmt: 0.15, texAlpha: 0.72 });
      drawForceRing(cx, cy, rG + 2 * unit, 18 * unit, 38 * unit, H);
    } else if (!massive && age < 90) {
      var p4 = (age - 84) / 6;
      drawFeathered('helix', cx, cy, lerp(225, 420, p4) * unit, 0.96, nowSec * 0.03);
      drawTexturedStar(cx, cy, lerp(26, 15, p4) * unit, '#e0f2fe', '#ffffff', '#0288d1', nowSec, { boilScale: 1.4, flareAmt: 0.7, spikeAmt: 1.1, texAlpha: 0.25 });
    } else if (!massive) {
      var p5 = clamp01((age - 90) / 10);
      drawFeathered('helix', cx, cy, 435 * unit, 0.32 * (1 - p5 * 0.65), nowSec * 0.02);
      drawTexturedStar(cx, cy, 15 * unit, '#e0f2fe', '#ffffff', '#38bdf8', nowSec, { boilScale: 1.5, flareAmt: 0.55, spikeAmt: 1.35, texAlpha: 0.2 });
    } else if (age < 82) {
      var p6 = clamp01((age - 62) / 9);
      var startR2 = (38 + Math.log(m / 0.4) * 16.5) * unit;
      var rSG = lerp(startR2, 162 * unit, p6) + Math.sin(nowSec * 1.9) * 2.2 * unit;
      drawTexturedStar(cx, cy, rSG, '#ff5226', '#ffccbc', '#991b1b', nowSec, { boilScale: 0.42, flareAmt: 1.65, spikeAmt: 0.12, texAlpha: 0.78 });
      drawForceRing(cx, cy, rSG + 2 * unit, 20 * unit, 42 * unit, H);
    } else if (age < 91) {
      var p7 = (age - 82) / 9;
      drawFeathered('supernova', cx, cy, lerp(175, 450, p7) * unit, clamp01(p7 * 1.25), nowSec * 0.04);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var shR = lerp(34, 210, p7) * unit;
      var gSh = ctx.createRadialGradient(cx, cy, Math.max(2, shR - 24 * unit), cx, cy, shR + 12 * unit);
      gSh.addColorStop(0, 'rgba(255,255,255,0)');
      gSh.addColorStop(0.55, 'rgba(255,235,120,' + (0.9 - p7 * 0.55) + ')');
      gSh.addColorStop(0.85, 'rgba(56,189,248,' + (0.65 - p7 * 0.45) + ')');
      gSh.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gSh;
      ctx.beginPath(); ctx.arc(cx, cy, shR + 12 * unit, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      drawTexturedStar(cx, cy, lerp(48, 18, p7) * unit, '#fff9c4', '#ffffff', '#f59e0b', nowSec, { flareAmt: 2.2 * (1 - p7 * 0.5), spikeAmt: 1.6 * (1 - p7 * 0.4), texAlpha: 0.15 });
    } else if (m >= 20) {
      var p8 = clamp01((age - 91) / 9);
      drawFeathered('supernova', cx, cy, 450 * unit, 0.24 * (1 - p8 * 0.7), 0);
      drawFeathered('blackhole', cx, cy, 410 * unit, 0.98, Math.sin(nowSec * 0.4) * 0.03);
      drawForceRing(cx, cy, 68 * unit, 44 * unit, 0, H);
    } else {
      var p9 = clamp01((age - 91) / 9);
      drawFeathered('supernova', cx, cy, 440 * unit, 0.34 * (1 - p9 * 0.5), 0);
      drawFeathered('neutron', cx, cy, 365 * unit, 0.88, 0);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(cx, cy);
      ctx.rotate(nowSec * 2.8);
      var bLen = 195 * unit;
      var gBeam = ctx.createLinearGradient(0, -bLen, 0, bLen);
      gBeam.addColorStop(0, 'rgba(147,197,253,0)');
      gBeam.addColorStop(0.45, 'rgba(191,219,254,0.65)');
      gBeam.addColorStop(0.55, 'rgba(191,219,254,0.65)');
      gBeam.addColorStop(1, 'rgba(147,197,253,0)');
      ctx.fillStyle = gBeam;
      ctx.beginPath();
      ctx.moveTo(-3 * unit, 0); ctx.lineTo(-24 * unit, -bLen); ctx.lineTo(24 * unit, -bLen); ctx.lineTo(3 * unit, 0);
      ctx.lineTo(24 * unit, bLen); ctx.lineTo(-24 * unit, bLen); ctx.closePath(); ctx.fill();
      ctx.restore();
      drawTexturedStar(cx, cy, 12 * unit, '#bfdbfe', '#ffffff', '#2563eb', nowSec, { flareAmt: 0.8, spikeAmt: 1.25, texAlpha: 0.15 });
    }

    ctx.restore();
  }

  function updateUI() {
    var ms = msProps(S.mass);
    var st = currentStageInfo(S.mass, S.age);
    var path = pathwayOf(S.mass);

    hudStage.textContent = st.label;
    hudMeta.textContent = st.temp + '  ·  ' + st.col + '  ·  Main seq: ' + ms.lifeTxt;
    tempMarker.style.left = st.barPos + '%';
    stageCaption.textContent = st.caption;

    valMass.textContent = S.mass.toFixed(1) + ' M☉ ' + (S.mass < 8 ? '(Sun-like)' : (S.mass >= 20 ? '(Black hole)' : '(Massive)'));
    valAge.textContent = formatAge(S.age, ms.lifeYrs);

    var pathKey = path.map(function (p) { return p.id; }).join('|') + '@' + st.id;
    if (pathwayStrip.dataset.key !== pathKey) {
      pathwayStrip.dataset.key = pathKey;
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
    btnPlay.textContent = S.playing ? '❚❚ Pause' : '▶ Play';
  });
  btnRestart.addEventListener('click', function () {
    S.age = 0; rngAge.value = '0'; S.playing = true;
    btnPlay.textContent = '❚❚ Pause';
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
        btnPlay.textContent = '↻ Replay';
      }
      updateUI();
    }
    renderStar(now / 1000);
  }
  requestAnimationFrame(loop);
})();
