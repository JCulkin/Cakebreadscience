/* Cakebread Science — 3D Solar System Simulation Engine (Three.js r148)
   Supports Explore Mode & True 1:1 Scale (Accurate Sizes & Distances),
   Keplerian orbits, Earth day/night city lights + clouds, planetary rings,
   instanced Asteroid & Kuiper belts, twin-tailed comets, and interactive fact files. */
(function () {
  'use strict';

  var DATA = window.SOLAR_DATA;
  if (!DATA) return;

  var AU_KM = DATA.AU_KM;
  var TRUE_KM_PER_UNIT = DATA.TRUE_SCALE_KM_PER_UNIT; // 100,000 km per scene unit
  var DEG = Math.PI / 180;
  var MU_SUN = 1.3271244e11; // km^3 / s^2

  // Gravitational parameter mu (km^3 / s^2) for parent planets so moon vis-viva speeds are exact
  var MU_PARENT = {
    sun: MU_SUN,
    earth: 398600.44,
    mars: 42828.37,
    jupiter: 126686534,
    saturn: 37931187,
    uranus: 5793939,
    neptune: 6836529,
    pluto: 871.0
  };

  /* ═══════════════════════ STATE ═══════════════════════ */
  var DEFAULT_SPEED_SLIDER = 76; // ~14 days/sec so inner planets & comets visibly orbit on load!
  var state = {
    trueScale: false,
    paused: false,
    speedSlider: DEFAULT_SPEED_SLIDER,
    simDays: 0,
    focusId: 'sun',
    selectedId: null,
    activePhotoIdx: 0,
    activeEduTab: 'igcse',
    layers: {
      orbits: true,
      labels: true,
      moons: true,
      belts: true,
      comets: true,
      vectors: false,
      zones: false
    }
  };

  var bodyById = {};
  DATA.bodies.forEach(function (b) { bodyById[b.id] = b; });

  /* ═══════════════════════ DOM REFS ═══════════════════════ */
  var canvas = document.getElementById('sim-canvas');
  var labelsLayer = document.getElementById('labels-layer');
  var chkTrueScale = document.getElementById('chk-true-scale');
  var scaleTogglePill = document.getElementById('scale-toggle-pill');
  var scaleBanner = document.getElementById('scale-banner');
  var vectorLegend = document.getElementById('vector-legend');
  var btnOptions = document.getElementById('btn-options');
  var optionsPanel = document.getElementById('options-panel');
  var btnCompare = document.getElementById('btn-compare');
  var compareModal = document.getElementById('compare-modal');
  var btnCloseCompare = document.getElementById('btn-close-compare');
  var jumpBar = document.getElementById('jump-bar');
  var btnPlay = document.getElementById('btn-play');
  var btnReset = document.getElementById('btn-reset');
  var speedRange = document.getElementById('speed-range');
  var speedReadout = document.getElementById('speed-readout');
  var simClock = document.getElementById('sim-clock');
  var hintToast = document.getElementById('hint-toast');

  // Fact drawer refs
  var factDrawer = document.getElementById('fact-drawer');
  var factKicker = document.getElementById('fact-kicker');
  var factTitle = document.getElementById('fact-title');
  var factBody = document.getElementById('fact-scroll');
  var btnFly = document.getElementById('btn-fly');
  var btnCloseFact = document.getElementById('btn-close-fact');

  /* ═══════════════════════ SPEED MAPPING ═══════════════════════ */
  // Slider 0..100 -> real-time (1/86400 day/s) up to 365 days/sec
  function getSimDaysPerSec() {
    var v = state.speedSlider;
    if (v <= 0) return 0;
    // Smooth log curve from 1/1440 day/s (1 min/s) to 200 days/s
    var minLog = Math.log10(1 / 1440);
    var maxLog = Math.log10(200);
    return Math.pow(10, minLog + (v / 100) * (maxLog - minLog));
  }

  function formatSpeedLabel(daysPerSec) {
    if (state.paused || daysPerSec <= 0) return 'Paused';
    var mins = daysPerSec * 1440;
    if (mins < 60) return mins.toFixed(0) + ' min / s';
    var hrs = daysPerSec * 24;
    if (hrs < 24) return hrs.toFixed(1) + ' hr / s';
    if (daysPerSec < 10) return daysPerSec.toFixed(1) + ' days / s';
    if (daysPerSec < 365) return Math.round(daysPerSec) + ' days / s';
    return (daysPerSec / 365.25).toFixed(2) + ' yr / s';
  }

  function formatSimClock(days) {
    var d = Math.abs(days);
    if (d < 365.25) return 'Day ' + Math.floor(d);
    return 'Year ' + (d / 365.25).toFixed(2);
  }

  /* ═══════════════════════ WEBGL INIT ═══════════════════════ */
  if (typeof THREE === 'undefined') {
    if (labelsLayer) {
      labelsLayer.innerHTML = '<div style="padding:24px;color:#fff">3D engine failed to load. Please reload the page.</div>';
    }
    return;
  }

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      powerPreference: 'high-performance',
      logarithmicDepthBuffer: true
    });
  } catch (e) {
    labelsLayer.innerHTML = '<div style="position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;color:#eeeae0;background:#03050a">WebGL is disabled in this browser. Enable hardware acceleration to view the 3D Solar System.</div>';
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.0004, 800000);

  /* ═══════════════════════ TEXTURES & PROCEDURAL SPRITES ═══════════════════════ */
  var texLoader = new THREE.TextureLoader();
  var texCache = {};
  function loadTex(url) {
    if (!url) return null;
    if (!texCache[url]) {
      var t = texLoader.load(url);
      t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      texCache[url] = t;
    }
    return texCache[url];
  }

  function makeRadialGlowTexture(stops) {
    var c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    var t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }

  var sunGlowTex = makeRadialGlowTexture([
    [0.0, 'rgba(255, 252, 230, 1.0)'],
    [0.16, 'rgba(255, 215, 110, 0.88)'],
    [0.36, 'rgba(255, 145, 35, 0.36)'],
    [0.68, 'rgba(220, 75, 10, 0.09)'],
    [1.0, 'rgba(0, 0, 0, 0.0)']
  ]);

  var comaGlowTex = makeRadialGlowTexture([
    [0.0, 'rgba(235, 252, 255, 0.95)'],
    [0.25, 'rgba(120, 225, 255, 0.55)'],
    [0.6, 'rgba(56, 189, 248, 0.14)'],
    [1.0, 'rgba(0, 0, 0, 0.0)']
  ]);

  /* ═══════════════════════ BACKGROUND SKYBOX & STARS ═══════════════════════ */
  var skyGeo = new THREE.SphereGeometry(320000, 36, 24);
  var skyMat = new THREE.MeshBasicMaterial({
    map: loadTex('assets/tex/milkyway.webp'),
    side: THREE.BackSide,
    color: new THREE.Color(0x7082a4),
    depthWrite: false
  });
  var skyMesh = new THREE.Mesh(skyGeo, skyMat);
  skyMesh.renderOrder = -10;
  scene.add(skyMesh);

  // 3,200 crisp spectral-coloured stars (O/B/A/F/G/K/M)
  (function buildStarfield() {
    var count = 3200;
    var pos = new Float32Array(count * 3);
    var col = new Float32Array(count * 3);
    var palette = [
      new THREE.Color('#9bb8ff'), // O/B blue-white
      new THREE.Color('#cad8ff'), // A white-blue
      new THREE.Color('#f8f7ff'), // F white
      new THREE.Color('#fff2cc'), // G yellow-white
      new THREE.Color('#ffd2a1'), // K orange
      new THREE.Color('#ffad75')  // M red-orange
    ];
    var seed = 4219;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    for (var i = 0; i < count; i++) {
      var u = rnd(), v = rnd();
      var theta = 2 * Math.PI * u;
      var phi = Math.acos(2 * v - 1);
      var r = 240000 + rnd() * 50000;
      pos[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      var c = palette[Math.floor(Math.pow(rnd(), 0.7) * palette.length)];
      var bright = 0.55 + rnd() * 0.45;
      col[i * 3]     = c.r * bright;
      col[i * 3 + 1] = c.g * bright;
      col[i * 3 + 2] = c.b * bright;
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    var m = new THREE.PointsMaterial({
      size: 1.9,
      sizeAttenuation: false,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false
    });
    scene.add(new THREE.Points(g, m));
  })();

  /* ═══════════════════════ LIGHTING ═══════════════════════ */
  var sunLight = new THREE.PointLight(0xfff6e8, 2.7, 0, 0);
  sunLight.position.set(0, 0, 0);
  scene.add(sunLight);
  scene.add(new THREE.AmbientLight(0x283655, 0.28));

  /* ═══════════════════════ CUSTOM SHADERS (EARTH, ATMO, COMET TAILS) ═══════════════════════ */
  function makeEarthMaterial() {
    return new THREE.ShaderMaterial({
      uniforms: {
        dayMap:   { value: loadTex('assets/tex/earth.webp') },
        nightMap: { value: loadTex('assets/tex/earth_night.webp') },
        sunPos:   { value: new THREE.Vector3(0, 0, 0) }
      },
      vertexShader: [
        '#include <common>',
        '#include <logdepthbuf_pars_vertex>',
        'varying vec2 vUv;',
        'varying vec3 vWorldNormal;',
        'varying vec3 vWorldPos;',
        'void main() {',
        '  vUv = uv;',
        '  vec4 wp = modelMatrix * vec4(position, 1.0);',
        '  vWorldPos = wp.xyz;',
        '  vWorldNormal = normalize(mat3(modelMatrix) * normal);',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '  #include <logdepthbuf_vertex>',
        '}'
      ].join('\n'),
      fragmentShader: [
        '#include <common>',
        '#include <logdepthbuf_pars_fragment>',
        'uniform sampler2D dayMap;',
        'uniform sampler2D nightMap;',
        'uniform vec3 sunPos;',
        'varying vec2 vUv;',
        'varying vec3 vWorldNormal;',
        'varying vec3 vWorldPos;',
        'void main() {',
        '  #include <logdepthbuf_fragment>',
        '  vec3 N = normalize(vWorldNormal);',
        '  vec3 L = normalize(sunPos - vWorldPos);',
        '  vec3 V = normalize(cameraPosition - vWorldPos);',
        '  float ndl = dot(N, L);',
        '  float dayMix = smoothstep(-0.16, 0.22, ndl);',
        '  vec3 dayCol = texture2D(dayMap, vUv).rgb;',
        '  vec3 nightCol = texture2D(nightMap, vUv).rgb;',
        '  float diff = max(ndl, 0.0) * 1.18 + 0.08;',
        '  // Subtle specular ocean glint where blue dominates',
        '  float ocean = smoothstep(0.08, 0.28, dayCol.b - max(dayCol.r, dayCol.g * 0.92));',
        '  vec3 H = normalize(L + V);',
        '  float spec = pow(max(dot(N, H), 0.0), 34.0) * ocean * 0.45 * max(ndl, 0.0);',
        '  vec3 litDay = dayCol * diff + vec3(0.95, 0.97, 1.0) * spec;',
        '  vec3 litNight = dayCol * 0.085 + nightCol * vec3(1.35, 1.05, 0.62) * 1.35;',
        '  // Subtle twilight orange scatter right along the terminator',
        '  float twi = exp(-pow(ndl * 7.5, 2.0)) * 0.14;',
        '  vec3 col = mix(litNight, litDay, dayMix) + vec3(0.95, 0.42, 0.14) * twi;',
        '  gl_FragColor = vec4(col, 1.0);',
        '}'
      ].join('\n')
    });
  }

  function makeAtmosphereMesh(hexColor, opacity) {
    var mat = new THREE.ShaderMaterial({
      uniforms: {
        glowColor: { value: new THREE.Color(hexColor) },
        intensity: { value: opacity || 0.28 }
      },
      vertexShader: [
        '#include <common>',
        '#include <logdepthbuf_pars_vertex>',
        'varying vec3 vNormal;',
        'varying vec3 vViewDir;',
        'void main() {',
        '  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);',
        '  vNormal = normalize(normalMatrix * normal);',
        '  vViewDir = normalize(-mvPos.xyz);',
        '  gl_Position = projectionMatrix * mvPos;',
        '  #include <logdepthbuf_vertex>',
        '}'
      ].join('\n'),
      fragmentShader: [
        '#include <common>',
        '#include <logdepthbuf_pars_fragment>',
        'uniform vec3 glowColor;',
        'uniform float intensity;',
        'varying vec3 vNormal;',
        'varying vec3 vViewDir;',
        'void main() {',
        '  #include <logdepthbuf_fragment>',
        '  float rim = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 3.0);',
        '  gl_FragColor = vec4(glowColor, rim * intensity);',
        '}'
      ].join('\n'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.FrontSide
    });
    return new THREE.Mesh(new THREE.SphereGeometry(1.055, 36, 28), mat);
  }

  function makeRadialRingMesh(innerR, outerR, ringTexUrl, tintColor, opacity) {
    var geo = new THREE.RingGeometry(innerR, outerR, 128, 1);
    var pos = geo.attributes.position;
    var uv = geo.attributes.uv;
    var v3 = new THREE.Vector3();
    for (var i = 0; i < pos.count; i++) {
      v3.fromBufferAttribute(pos, i);
      var r = v3.length();
      var u = (r - innerR) / (outerR - innerR);
      uv.setXY(i, u, 0.5);
    }
    uv.needsUpdate = true;

    var mat;
    if (ringTexUrl) {
      // Flat planetary rings lie near the Sun's equatorial plane (dot(N,L) ≈ 0),
      // so self-lit MeshBasicMaterial keeps icy bands & Cassini Division crisp from every angle.
      mat = new THREE.MeshBasicMaterial({
        map: loadTex(ringTexUrl),
        color: new THREE.Color(0xf7ecd6),
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        depthWrite: false
      });
    } else {
      // Procedural faint ring gradient for Uranus / Neptune
      var c = document.createElement('canvas');
      c.width = 256; c.height = 16;
      var ctx = c.getContext('2d');
      var g = ctx.createLinearGradient(0, 0, 256, 0);
      g.addColorStop(0.0, 'rgba(255,255,255,0)');
      g.addColorStop(0.25, 'rgba(255,255,255,0.22)');
      g.addColorStop(0.45, 'rgba(255,255,255,0.06)');
      g.addColorStop(0.7, 'rgba(255,255,255,0.28)');
      g.addColorStop(0.85, 'rgba(255,255,255,0.12)');
      g.addColorStop(1.0, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 16);
      var t = new THREE.CanvasTexture(c);
      mat = new THREE.MeshBasicMaterial({
        map: t,
        color: new THREE.Color(tintColor || '#a5d8ff'),
        transparent: true,
        opacity: opacity || 0.36,
        side: THREE.DoubleSide,
        depthWrite: false
      });
    }
    var mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = Math.PI / 2;
    return mesh;
  }

  function makeIrregularGeometry(seedVal) {
    var g = new THREE.IcosahedronGeometry(1, 2);
    var p = g.attributes.position;
    for (var i = 0; i < p.count; i++) {
      var x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      var n = 0.82 + 0.22 * Math.sin(x * 3.1 + seedVal) * Math.cos(y * 2.7 - seedVal) + 0.12 * Math.sin(z * 5.2 + seedVal * 2);
      p.setXYZ(i, x * n * 1.18, y * n * 0.84, z * n * 0.96);
    }
    g.computeVertexNormals();
    return g;
  }

  function makeIssMesh() {
    var g = new THREE.Group();
    var metal = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.45, roughness: 0.4 });
    var solar = new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0x3b2204, metalness: 0.35, roughness: 0.35 });
    var truss = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 0.22), metal);
    var core = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.35, 12), metal);
    core.rotation.x = Math.PI / 2;
    g.add(truss);
    g.add(core);
    [-1.12, -0.62, 0.62, 1.12].forEach(function (xp) {
      var wing = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.04, 1.65), solar);
      wing.position.x = xp;
      g.add(wing);
    });
    var hit = new THREE.Mesh(
      new THREE.SphereGeometry(1.5, 12, 10),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.userData.bodyId = 'iss';
    g.add(hit);
    g.userData.hitMesh = hit;
    return g;
  }

  function makeCometTailMesh(hexColor, maxOpacity) {
    // Open cone extending along +Z from 0 to 1, fading smoothly from apex to base
    var geo = new THREE.ConeGeometry(0.18, 1.0, 20, 1, true);
    geo.translate(0, -0.5, 0); // apex at y=0, flares to y=-1
    geo.rotateX(-Math.PI / 2); // apex at z=0, extends to z=+1
    var mat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(hexColor) },
        uAlpha: { value: maxOpacity }
      },
      vertexShader: [
        '#include <common>',
        '#include <logdepthbuf_pars_vertex>',
        'varying vec2 vUv;',
        'varying vec3 vNormal;',
        'varying vec3 vViewDir;',
        'void main() {',
        '  vUv = uv;',
        '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
        '  vNormal = normalize(normalMatrix * normal);',
        '  vViewDir = normalize(-mv.xyz);',
        '  gl_Position = projectionMatrix * mv;',
        '  #include <logdepthbuf_vertex>',
        '}'
      ].join('\n'),
      fragmentShader: [
        '#include <common>',
        '#include <logdepthbuf_pars_fragment>',
        'uniform vec3 uColor;',
        'uniform float uAlpha;',
        'varying vec2 vUv;',
        'varying vec3 vNormal;',
        'varying vec3 vViewDir;',
        'void main() {',
        '  #include <logdepthbuf_fragment>',
        '  // vUv.y = 1 near apex (nucleus), 0 at far tail tip',
        '  float along = pow(clamp(vUv.y, 0.0, 1.0), 1.65);',
        '  float edge = pow(abs(dot(vNormal, vViewDir)), 0.65);',
        '  gl_FragColor = vec4(uColor, along * edge * uAlpha);',
        '}'
      ].join('\n'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    return new THREE.Mesh(geo, mat);
  }

  /* ═══════════════════════ KEPLERIAN ORBIT MATH ═══════════════════════ */
  function solveKepler(M, e) {
    // Wrap M to [-PI, PI]
    var m = ((M + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    var E = e > 0.8 ? Math.PI : m;
    for (var i = 0; i < 8; i++) {
      var f = E - e * Math.sin(E) - m;
      var fp = 1 - e * Math.cos(E);
      E -= f / fp;
    }
    return E;
  }

  function getOrbitScale(b) {
    if (b.semiMajorKm <= 0) return { a: 0, e: 0 };
    if (state.trueScale) {
      return { a: b.semiMajorKm / TRUE_KM_PER_UNIT, e: b.eccentricity || 0 };
    }
    return {
      a: b.exploreDist,
      e: b.exploreEccentricity !== undefined ? b.exploreEccentricity : (b.eccentricity || 0)
    };
  }

  function getBodyRadius(b) {
    if (b.isRegion) return 0;
    if (state.trueScale) {
      // Exact 1:1 true radius in scene units (1 unit = 100,000 km)
      return Math.max(b.radiusKm / TRUE_KM_PER_UNIT, 0.00008);
    }
    return b.exploreRadius;
  }

  // Compute local orbital position (x, y, z) relative to parent at mean anomaly M
  function orbitPosAt(b, M, outVec) {
    var sc = getOrbitScale(b);
    var a = sc.a, e = sc.e;
    if (a <= 0) return outVec.set(0, 0, 0);

    var E = solveKepler(M, e);
    var cosE = Math.cos(E), sinE = Math.sin(E);
    var xp = a * (cosE - e);
    var zp = -a * Math.sqrt(Math.max(0, 1 - e * e)) * sinE;

    // Apply argument of perihelion, inclination, longitude of ascending node
    var w = (b.argPeriDeg || 0) * DEG;
    var inc = (b.inclinationDeg || 0) * DEG;
    var Om = (b.ascNodeDeg || 0) * DEG;

    var cw = Math.cos(w), sw = Math.sin(w);
    var x1 = xp * cw - zp * sw;
    var z1 = xp * sw + zp * cw;

    var ci = Math.cos(inc), si = Math.sin(inc);
    var y2 = z1 * si;
    var z2 = z1 * ci;

    var cO = Math.cos(Om), sO = Math.sin(Om);
    var x3 = x1 * cO - z2 * sO;
    var z3 = x1 * sO + z2 * cO;

    // For moons of tilted planets (Uranus 97.8°, Saturn 26.7°), tilt the moon's orbital plane with parent obliquity
    if (b.parent && b.parent !== 'sun' && b.id !== 'triton') {
      var p = bodyById[b.parent];
      if (p && p.axialTiltDeg) {
        var tilt = p.axialTiltDeg * DEG;
        var ct = Math.cos(tilt), st = Math.sin(tilt);
        var tx = x3 * ct - y2 * st;
        var ty = x3 * st + y2 * ct;
        x3 = tx; y2 = ty;
      }
    }

    return outVec.set(x3, y2, z3);
  }

  function computeMeanAnomaly(b, simDays) {
    if (!b.periodDays) return 0;
    var dir = (b.realRetrograde ? -1 : 1) * (b.periodDays < 0 && (b.inclinationDeg || 0) > 90 ? -1 : 1);
    // PeriodDays may already be negative for retrograde moons (e.g. Triton, whose inclinationDeg > 90 already flips the plane)
    return (b.meanAnomaly0 || 0) + dir * (2 * Math.PI * simDays) / b.periodDays;
  }

  // Real physical distance (km) and vis-viva orbital speed (km/s) at current simDays
  function computeLiveTelemetry(b, simDays) {
    if (!b.semiMajorKm || !b.periodDays) {
      return { distKm: 0, speedKmS: 0 };
    }
    var M = computeMeanAnomaly(b, simDays);
    var e = b.eccentricity || 0;
    var E = solveKepler(M, e);
    var rKm = b.semiMajorKm * (1 - e * Math.cos(E));
    var mu = MU_PARENT[b.parent || 'sun'] || MU_SUN;
    var vKmS = Math.sqrt(Math.max(0, mu * (2 / rKm - 1 / b.semiMajorKm)));
    return { distKm: rKm, speedKmS: vKmS };
  }

  /* ═══════════════════════ BUILD ALL 3D BODIES & ORBITS ═══════════════════════ */
  var entries = {}; // id -> { data, group, mesh, clouds, atmo, ring, orbitLine, pinEl, worldPos, coma, ionTail, dustTail }
  var clickableMeshes = [];

  var orbitsGroup = new THREE.Group();
  scene.add(orbitsGroup);

  function buildOrbitLine(b) {
    if (b.isRegion || !b.semiMajorKm) return null;
    var segs = b.category === 'comet' ? 220 : (b.category === 'moon' ? 96 : 160);
    var pts = new Float32Array((segs + 1) * 3);
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
    var col = b.category === 'comet' ? 0x38bdf8 : (b.category === 'satellite' ? 0x38bdf8 : (b.category === 'moon' ? 0x94a3b8 : new THREE.Color(b.color)));
    var op = b.category === 'comet' ? 0.45 : (b.category === 'satellite' ? 0.55 : (b.category === 'moon' ? 0.30 : (b.category === 'dwarf' || b.category === 'asteroid' ? 0.25 : 0.36)));
    var mat = new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false });
    var line = new THREE.Line(geo, mat);
    line.frustumCulled = false;
    return line;
  }

  function updateOrbitLineGeometry(ent) {
    if (!ent.orbitLine) return;
    var b = ent.data;
    var attr = ent.orbitLine.geometry.attributes.position;
    var segs = attr.count - 1;
    var tmp = new THREE.Vector3();
    for (var i = 0; i <= segs; i++) {
      // Sample uniformly in eccentric anomaly so highly elliptical comet perihelia stay razor smooth!
      var sc = getOrbitScale(b);
      var E = (i / segs) * Math.PI * 2;
      var M = E - sc.e * Math.sin(E);
      orbitPosAt(b, M, tmp);
      attr.setXYZ(i, tmp.x, tmp.y, tmp.z);
    }
    attr.needsUpdate = true;
  }

  DATA.bodies.forEach(function (b, idx) {
    if (b.isRegion) {
      // Virtual clickable entry (Asteroid Belt)
      entries[b.id] = { data: b, worldPos: new THREE.Vector3(b.exploreDist, 0, 0) };
      return;
    }

    var group = new THREE.Group();
    scene.add(group);

    var tiltGroup = new THREE.Group();
    tiltGroup.rotation.z = (b.axialTiltDeg || 0) * DEG;
    group.add(tiltGroup);

    var mesh, clouds = null, atmo = null, ring = null, corona1 = null, corona2 = null;
    var coma = null, ionTail = null, dustTail = null;

    if (b.id === 'sun') {
      var sGeo = new THREE.SphereGeometry(1, 56, 40);
      var sMat = new THREE.MeshBasicMaterial({ map: loadTex(b.tex), color: 0xfff4d6 });
      mesh = new THREE.Mesh(sGeo, sMat);
      tiltGroup.add(mesh);

      corona1 = new THREE.Sprite(new THREE.SpriteMaterial({
        map: sunGlowTex,
        color: 0xffc857,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.92
      }));
      group.add(corona1);

      corona2 = new THREE.Sprite(new THREE.SpriteMaterial({
        map: sunGlowTex,
        color: 0xff7b1c,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.42
      }));
      group.add(corona2);
    } else if (b.id === 'earth') {
      var eGeo = new THREE.SphereGeometry(1, 56, 40);
      mesh = new THREE.Mesh(eGeo, makeEarthMaterial());
      tiltGroup.add(mesh);

      clouds = new THREE.Mesh(
        new THREE.SphereGeometry(1.016, 48, 36),
        new THREE.MeshLambertMaterial({
          map: loadTex(b.cloudsTex),
          alphaMap: loadTex(b.cloudsTex),
          transparent: true,
          opacity: 0.72,
          depthWrite: false
        })
      );
      tiltGroup.add(clouds);

      atmo = makeAtmosphereMesh(b.atmoColor, b.atmoOpacity);
      tiltGroup.add(atmo);
    } else if (b.category === 'satellite') {
      mesh = makeIssMesh();
      tiltGroup.add(mesh);
      if (mesh.userData.hitMesh) clickableMeshes.push(mesh.userData.hitMesh);
    } else {
      var geo = (b.irregular || b.category === 'comet' || b.category === 'asteroid')
        ? makeIrregularGeometry(idx * 1.7 + 0.5)
        : new THREE.SphereGeometry(1, b.category === 'planet' ? 48 : 28, b.category === 'planet' ? 36 : 20);
      var mat = new THREE.MeshStandardMaterial({
        map: loadTex(b.tex),
        roughness: b.category === 'planet' ? 0.82 : 0.94,
        metalness: 0.04
      });
      mesh = new THREE.Mesh(geo, mat);
      if (b.oblateness) mesh.scale.set(1, 1 - b.oblateness, 1);
      tiltGroup.add(mesh);

      if (b.atmoColor) {
        atmo = makeAtmosphereMesh(b.atmoColor, b.atmoOpacity);
        if (b.oblateness) atmo.scale.set(1, 1 - b.oblateness, 1);
        tiltGroup.add(atmo);
      }

      if (b.ringTex || b.ringColor) {
        ring = makeRadialRingMesh(b.ringInnerScale, b.ringOuterScale, b.ringTex, b.ringColor, 0.34);
        tiltGroup.add(ring);
      }

      if (b.category === 'comet') {
        coma = new THREE.Sprite(new THREE.SpriteMaterial({
          map: comaGlowTex,
          color: 0xaef4ff,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          opacity: 0.85
        }));
        group.add(coma);

        ionTail = makeCometTailMesh('#38bdf8', 0.62);
        dustTail = makeCometTailMesh('#fde68a', 0.42);
        group.add(ionTail);
        group.add(dustTail);
      }
    }

    if (b.category !== 'satellite') {
      mesh.userData.bodyId = b.id;
      clickableMeshes.push(mesh);
    }

    var orbitLine = buildOrbitLine(b);
    if (orbitLine) {
      if (b.parent === 'sun') {
        orbitsGroup.add(orbitLine);
      } else {
        // Moon orbit attached to a holder that follows the parent planet
        var moonOrbitHolder = new THREE.Group();
        moonOrbitHolder.add(orbitLine);
        orbitsGroup.add(moonOrbitHolder);
        orbitLine.userData.holder = moonOrbitHolder;
      }
    }

    // Floating clickable label pin
    var pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'body-pin' + ((b.category === 'moon' || b.category === 'satellite') ? ' moon-pin' : '');
    pin.dataset.id = b.id;
    pin.innerHTML = '<span class="dot" style="background:' + b.color + ';color:' + b.color + '"></span><span>' + b.name + '</span>';
    pin.addEventListener('click', function (ev) {
      ev.stopPropagation();
      selectBody(b.id, 'focus');
    });
    pin.addEventListener('dblclick', function (ev) {
      ev.stopPropagation();
      focusCameraOn(b.id);
    });
    labelsLayer.appendChild(pin);

    entries[b.id] = {
      data: b,
      group: group,
      tiltGroup: tiltGroup,
      mesh: mesh,
      clouds: clouds,
      atmo: atmo,
      ring: ring,
      corona1: corona1,
      corona2: corona2,
      coma: coma,
      ionTail: ionTail,
      dustTail: dustTail,
      orbitLine: orbitLine,
      pinEl: pin,
      worldPos: new THREE.Vector3(),
      prevPos: new THREE.Vector3()
    };
  });

  /* ═══════════════════════ INSTANCED ASTEROID & KUIPER BELTS ═══════════════════════ */
  var beltsGroup = new THREE.Group();
  scene.add(beltsGroup);

  function createBelt(count, seedStart, config) {
    var rockGeo = makeIrregularGeometry(seedStart);
    var rockMat = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0.08 });
    var inst = new THREE.InstancedMesh(rockGeo, rockMat, count);
    inst.frustumCulled = false;

    var items = [];
    var seed = seedStart;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

    var col = new THREE.Color();
    for (var i = 0; i < count; i++) {
      var frac = rnd(); // 0..1 across radial band
      var angle = rnd() * Math.PI * 2;
      var yNorm = (rnd() - 0.5) * 2 * (0.4 + 0.6 * rnd());
      var sizeNorm = 0.35 + Math.pow(rnd(), 2.2) * 1.45;
      var rx = rnd() * Math.PI, ry = rnd() * Math.PI, rz = rnd() * Math.PI;
      items.push({ frac: frac, angle: angle, yNorm: yNorm, sizeNorm: sizeNorm, rx: rx, ry: ry, rz: rz });

      var shade = config.minShade + rnd() * (config.maxShade - config.minShade);
      col.setRGB(shade * config.tint[0], shade * config.tint[1], shade * config.tint[2]);
      inst.setColorAt(i, col);
    }
    inst.instanceColor.needsUpdate = true;
    beltsGroup.add(inst);
    return { mesh: inst, items: items, config: config };
  }

  var mainBelt = createBelt(2400, 1337, {
    exploreIn: 41.2, exploreOut: 52.0, exploreThick: 2.3, exploreSize: 0.14,
    trueInAU: 2.15, trueOutAU: 3.28, trueThickAU: 0.18, trueSize: 0.09,
    minShade: 0.38, maxShade: 0.72, tint: [1.0, 0.94, 0.86],
    rotSpeed: 0.00018
  });

  var kuiperBelt = createBelt(1400, 7919, {
    exploreIn: 129.0, exploreOut: 158.0, exploreThick: 9.0, exploreSize: 0.24,
    trueInAU: 30.5, trueOutAU: 49.5, trueThickAU: 3.5, trueSize: 0.85,
    minShade: 0.48, maxShade: 0.82, tint: [0.80, 0.90, 1.0],
    rotSpeed: 0.000025
  });

  var dummyObj = new THREE.Object3D();
  function layoutBelt(belt) {
    var c = belt.config;
    var rIn = state.trueScale ? (c.trueInAU * AU_KM / TRUE_KM_PER_UNIT) : c.exploreIn;
    var rOut = state.trueScale ? (c.trueOutAU * AU_KM / TRUE_KM_PER_UNIT) : c.exploreOut;
    var thick = state.trueScale ? (c.trueThickAU * AU_KM / TRUE_KM_PER_UNIT) : c.exploreThick;
    var baseSz = state.trueScale ? c.trueSize : c.exploreSize;

    for (var i = 0; i < belt.items.length; i++) {
      var it = belt.items[i];
      var r = rIn + it.frac * (rOut - rIn);
      dummyObj.position.set(
        Math.cos(it.angle) * r,
        it.yNorm * thick,
        Math.sin(it.angle) * r
      );
      dummyObj.rotation.set(it.rx, it.ry, it.rz);
      var s = baseSz * it.sizeNorm;
      dummyObj.scale.set(s * 1.2, s * 0.8, s);
      dummyObj.updateMatrix();
      belt.mesh.setMatrixAt(i, dummyObj.matrix);
    }
    belt.mesh.instanceMatrix.needsUpdate = true;
  }

  /* ═══════════════════════ HABITABLE ZONE & FROST LINE OVERLAYS ═══════════════════════ */
  var zonesGroup = new THREE.Group();
  zonesGroup.visible = state.layers.zones;
  scene.add(zonesGroup);

  var hzMesh = null;
  var frostLine = null;
  function rebuildZones() {
    while (zonesGroup.children.length) zonesGroup.remove(zonesGroup.children[0]);

    var hzIn = state.trueScale ? (0.95 * AU_KM / TRUE_KM_PER_UNIT) : 25.4;
    var hzOut = state.trueScale ? (1.37 * AU_KM / TRUE_KM_PER_UNIT) : 33.4;
    var hzGeo = new THREE.RingGeometry(hzIn, hzOut, 128);
    var hzMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    hzMesh = new THREE.Mesh(hzGeo, hzMat);
    hzMesh.rotation.x = Math.PI / 2;
    zonesGroup.add(hzMesh);

    var frostR = state.trueScale ? (2.7 * AU_KM / TRUE_KM_PER_UNIT) : 46.5;
    var fPts = [];
    for (var i = 0; i <= 128; i++) {
      var a = (i / 128) * Math.PI * 2;
      fPts.push(new THREE.Vector3(Math.cos(a) * frostR, 0.05, Math.sin(a) * frostR));
    }
    var fGeo = new THREE.BufferGeometry().setFromPoints(fPts);
    frostLine = new THREE.Line(fGeo, new THREE.LineDashedMaterial({
      color: 0x38bdf8,
      dashSize: frostR * 0.04,
      gapSize: frostR * 0.025,
      transparent: true,
      opacity: 0.65
    }));
    frostLine.computeLineDistances();
    zonesGroup.add(frostLine);
  }

  /* ═══════════════════════ SCALE SYNC (EXPLORE <-> TRUE 1:1) ═══════════════════════ */
  function applyScaleToScene() {
    DATA.bodies.forEach(function (b) {
      var ent = entries[b.id];
      if (!ent || b.isRegion) return;

      var r = getBodyRadius(b);
      ent.tiltGroup.scale.setScalar(r);

      if (b.id === 'sun') {
        var gScale = state.trueScale ? r * 5.8 : r * 4.4;
        ent.corona1.scale.set(gScale, gScale, 1);
        ent.corona2.scale.set(gScale * 1.9, gScale * 1.9, 1);
      }

      if (b.category === 'comet' && ent.coma) {
        var comaR = state.trueScale ? Math.max(r * 120, 0.4) : 1.75;
        ent.coma.scale.set(comaR, comaR, 1);
      }

      updateOrbitLineGeometry(ent);
    });

    layoutBelt(mainBelt);
    layoutBelt(kuiperBelt);
    rebuildZones();
    updateBodyPositions(0);
  }

  /* ═══════════════════════ UPDATE POSITIONS & COMET TAILS ═══════════════════════ */
  var tmpPos = new THREE.Vector3();
  var tmpDir = new THREE.Vector3();
  var tmpVel = new THREE.Vector3();
  var tmpDustDir = new THREE.Vector3();
  var zAxis = new THREE.Vector3(0, 0, 1);
  var tmpQuat = new THREE.Quaternion();

  function updateBodyPositions(dtSec) {
    // 1. Update Sun-orbiting bodies first so moons can add parent's exact world position
    DATA.bodies.forEach(function (b) {
      var ent = entries[b.id];
      if (!ent || b.isRegion) return;
      if (b.parent && b.parent !== 'sun') return;

      ent.prevPos.copy(ent.worldPos);
      if (b.id === 'sun') {
        ent.worldPos.set(0, 0, 0);
      } else {
        var M = computeMeanAnomaly(b, state.simDays);
        orbitPosAt(b, M, ent.worldPos);
      }
      ent.group.position.copy(ent.worldPos);

      // Axial rotation
      if (b.rotationHours && !state.paused && dtSec > 0) {
        var simHrs = getSimDaysPerSec() * 24 * dtSec;
        // Clamp visual spin rate at super-high time warp so textures don't strobe unpleasantly
        var dTheta = (2 * Math.PI * simHrs) / b.rotationHours;
        var maxStep = 2.6 * dtSec;
        if (Math.abs(dTheta) > maxStep) dTheta = Math.sign(dTheta) * maxStep;
        ent.mesh.rotation.y += dTheta;
        if (ent.clouds) ent.clouds.rotation.y += dTheta * 1.18;
      }

      // Dynamic comet tails pointing strictly AWAY from the Sun!
      if (b.category === 'comet' && ent.ionTail) {
        var tele = computeLiveTelemetry(b, state.simDays);
        var rAU = tele.distKm / AU_KM;
        // Activity peaks inside 2.8 AU and fades gently beyond 6 AU
        var activity = Math.max(0.06, Math.min(1.0, Math.pow(2.4 / Math.max(rAU, 0.45), 1.35)));
        var baseLen = state.trueScale ? (0.28 * AU_KM / TRUE_KM_PER_UNIT) : 13.5;
        var ionLen = baseLen * (0.25 + 0.95 * activity);
        var dustLen = ionLen * 0.68;

        // Radially away from Sun
        tmpDir.copy(ent.worldPos).normalize();
        tmpQuat.setFromUnitVectors(zAxis, tmpDir);
        ent.ionTail.quaternion.copy(tmpQuat);
        var wIon = ionLen * 0.22;
        ent.ionTail.scale.set(wIon, wIon, ionLen);
        ent.ionTail.material.uniforms.uAlpha.value = 0.68 * activity;

        // Dust tail trails slightly behind anti-solar vector along -velocity
        var M2 = computeMeanAnomaly(b, state.simDays + 0.8);
        orbitPosAt(b, M2, tmpPos);
        tmpVel.subVectors(tmpPos, ent.worldPos).normalize();
        tmpDustDir.copy(tmpDir).multiplyScalar(0.84).addScaledVector(tmpVel, -0.34).normalize();
        tmpQuat.setFromUnitVectors(zAxis, tmpDustDir);
        ent.dustTail.quaternion.copy(tmpQuat);
        var wDust = dustLen * 0.44;
        ent.dustTail.scale.set(wDust, wDust, dustLen);
        ent.dustTail.material.uniforms.uAlpha.value = 0.46 * activity;

        if (ent.coma) {
          ent.coma.material.opacity = 0.28 + 0.65 * activity;
        }
      }
    });

    // 2. Update Moons relative to their parent planets
    DATA.bodies.forEach(function (b) {
      var ent = entries[b.id];
      if (!ent || !b.parent || b.parent === 'sun') return;
      var parentEnt = entries[b.parent];
      if (!parentEnt) return;

      var M = computeMeanAnomaly(b, state.simDays);
      orbitPosAt(b, M, tmpPos);
      ent.worldPos.copy(parentEnt.worldPos).add(tmpPos);
      ent.group.position.copy(ent.worldPos);

      if (ent.orbitLine && ent.orbitLine.userData.holder) {
        ent.orbitLine.userData.holder.position.copy(parentEnt.worldPos);
      }

      if (b.rotationHours && !state.paused && dtSec > 0) {
        var simHrs = getSimDaysPerSec() * 24 * dtSec;
        var dTheta = (2 * Math.PI * simHrs) / b.rotationHours;
        var maxStep = 2.0 * dtSec;
        if (Math.abs(dTheta) > maxStep) dTheta = Math.sign(dTheta) * maxStep;
        ent.mesh.rotation.y += dTheta;
      }
    });

    // 3. Slowly rotate asteroid & Kuiper belts
    if (!state.paused && dtSec > 0) {
      var rate = Math.min(getSimDaysPerSec(), 120) * dtSec;
      mainBelt.mesh.rotation.y += mainBelt.config.rotSpeed * rate;
      kuiperBelt.mesh.rotation.y += kuiperBelt.config.rotSpeed * rate;
    }

    // Virtual asteroid belt pin anchor
    var ab = entries['asteroid-belt'];
    if (ab) {
      var abR = state.trueScale ? (2.7 * AU_KM / TRUE_KM_PER_UNIT) : 46.5;
      ab.worldPos.set(abR * 0.72, 0, abR * 0.69);
    }
  }

  /* ═══════════════════════ CAMERA ORBIT & SMOOTH FLY-TO CONTROLLER ═══════════════════════ */
  var camCtrl = {
    yaw: 0.62,
    pitch: 0.44,
    dist: 138,
    targetYaw: 0.62,
    targetPitch: 0.44,
    targetDist: 138,
    lookAt: new THREE.Vector3(0, 0, 0),
    desiredLookAt: new THREE.Vector3(0, 0, 0),
    minDist: 0.002,
    maxDist: 260000
  };

  function getIdealViewDist(id) {
    var b = bodyById[id];
    if (!b) return state.trueScale ? 5500 : 138;
    if (id === 'asteroid-belt') {
      return state.trueScale ? 9500 : 115;
    }
    if (id === 'sun') {
      return state.trueScale ? 3200 : 138;
    }
    var r = getBodyRadius(b);
    if (b.id === 'saturn') return r * 6.8;
    if (b.id === 'uranus') return r * 6.0;
    if (b.category === 'comet') return state.trueScale ? Math.max(r * 2500, 120) : 14;
    if (b.category === 'satellite') return state.trueScale ? 0.015 : 1.25;
    if (b.category === 'moon' || b.category === 'asteroid') return Math.max(r * 5.4, 0.004);
    return Math.max(r * 4.8, 0.08);
  }

  function focusCameraOn(id, customDist, customPitch) {
    state.focusId = id;
    var ideal = customDist !== undefined ? customDist : getIdealViewDist(id);
    camCtrl.targetDist = Math.max(camCtrl.minDist, Math.min(camCtrl.maxDist, ideal));
    if (customPitch !== undefined) camCtrl.targetPitch = customPitch;
    updateJumpBarActive();
  }

  function switchFocusOnly(id) {
    state.focusId = id;
    var b = bodyById[id];
    if (b && !b.isRegion) {
      // Preserve current zoom distance; only push out slightly if zoomed so close we'd clip inside a larger body
      var minSafe = Math.max(getBodyRadius(b) * 2.4, camCtrl.minDist);
      if (camCtrl.targetDist < minSafe) camCtrl.targetDist = minSafe;
    }
    updateJumpBarActive();
  }

  function updateCamera(dt) {
    var focusEnt = entries[state.focusId];
    if (focusEnt) {
      camCtrl.desiredLookAt.copy(focusEnt.worldPos);
    }
    var ease = 1 - Math.exp(-Math.min(dt, 0.1) * 7.5);
    camCtrl.lookAt.lerp(camCtrl.desiredLookAt, ease);
    camCtrl.yaw += (camCtrl.targetYaw - camCtrl.yaw) * ease;
    camCtrl.pitch += (camCtrl.targetPitch - camCtrl.pitch) * ease;
    camCtrl.dist += (camCtrl.targetDist - camCtrl.dist) * ease;

    // Keep skybox centered on camera so stars never parallax awkwardly
    skyMesh.position.copy(camera.position);

    var cp = Math.cos(camCtrl.pitch), sp = Math.sin(camCtrl.pitch);
    var cy = Math.cos(camCtrl.yaw), sy = Math.sin(camCtrl.yaw);
    camera.position.set(
      camCtrl.lookAt.x + camCtrl.dist * cp * sy,
      camCtrl.lookAt.y + camCtrl.dist * sp,
      camCtrl.lookAt.z + camCtrl.dist * cp * cy
    );
    camera.lookAt(camCtrl.lookAt);
  }

  /* ═══════════════════════ POINTER, WHEEL, PINCH & RAYCASTING ═══════════════════════ */
  var raycaster = new THREE.Raycaster();
  var pointerDown = false;
  var downX = 0, downY = 0, lastX = 0, lastY = 0, movedPx = 0;
  var activePointers = {};
  var prevPinchDist = null;

  canvas.addEventListener('pointerdown', function (e) {
    canvas.setPointerCapture(e.pointerId);
    activePointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(activePointers);
    if (ids.length === 1) {
      pointerDown = true;
      downX = lastX = e.clientX;
      downY = lastY = e.clientY;
      movedPx = 0;
      prevPinchDist = null;
    } else if (ids.length === 2) {
      var p1 = activePointers[ids[0]], p2 = activePointers[ids[1]];
      prevPinchDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    }
    fadeHint();
  });

  canvas.addEventListener('pointermove', function (e) {
    if (!activePointers[e.pointerId]) return;
    activePointers[e.pointerId].x = e.clientX;
    activePointers[e.pointerId].y = e.clientY;
    var ids = Object.keys(activePointers);

    if (ids.length === 2) {
      var p1 = activePointers[ids[0]], p2 = activePointers[ids[1]];
      var d = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      if (prevPinchDist && d > 0) {
        var ratio = prevPinchDist / d;
        camCtrl.targetDist = Math.max(camCtrl.minDist, Math.min(camCtrl.maxDist, camCtrl.targetDist * ratio));
      }
      prevPinchDist = d;
      movedPx += 10;
      return;
    }

    if (!pointerDown) return;
    var dx = e.clientX - lastX;
    var dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    movedPx += Math.hypot(dx, dy);

    camCtrl.targetYaw -= dx * 0.0058;
    camCtrl.targetPitch = Math.max(-1.48, Math.min(1.48, camCtrl.targetPitch + dy * 0.0058));
  });

  function endPointer(e) {
    delete activePointers[e.pointerId];
    if (Object.keys(activePointers).length < 2) prevPinchDist = null;
    if (pointerDown && Object.keys(activePointers).length === 0) {
      pointerDown = false;
      if (movedPx < 6) {
        handleCanvasClick(e.clientX, e.clientY);
      }
    }
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  canvas.addEventListener('wheel', function (e) {
    e.preventDefault();
    var factor = Math.exp(e.deltaY * 0.0012);
    camCtrl.targetDist = Math.max(camCtrl.minDist, Math.min(camCtrl.maxDist, camCtrl.targetDist * factor));
    fadeHint();
  }, { passive: false });

  function handleCanvasClick(clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    var ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(ndc, camera);
    var hits = raycaster.intersectObjects(clickableMeshes, false);
    if (hits.length > 0) {
      var id = hits[0].object.userData.bodyId;
      if (id) {
        selectBody(id, 'focus');
        return;
      }
    }
    // Fallback proximity screen pick (super helpful for small moons/asteroids!)
    var bestId = null, bestPx = 26;
    var proj = new THREE.Vector3();
    DATA.bodies.forEach(function (b) {
      if (b.isRegion) return;
      var ent = entries[b.id];
      if (!ent || !ent.group.visible) return;
      proj.copy(ent.worldPos).project(camera);
      if (proj.z > 1) return;
      var sx = (proj.x * 0.5 + 0.5) * rect.width;
      var sy = (-proj.y * 0.5 + 0.5) * rect.height;
      var d = Math.hypot(sx - (clientX - rect.left), sy - (clientY - rect.top));
      if (d < bestPx) { bestPx = d; bestId = b.id; }
    });
    if (bestId) selectBody(bestId, 'focus');
  }

  /* ═══════════════════════ FORCE & MOTION 3D ARROWS (P8.4) ═══════════════════════ */
  var vectorsGroup = new THREE.Group();
  vectorsGroup.visible = state.layers.vectors;
  scene.add(vectorsGroup);

  // Two pairs of arrows so when viewing the Sun overview we show BOTH Earth (circular) & Halley's Comet (elliptical!)
  var arrowPairs = [0, 1].map(function () {
    var grav = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 5, 0xf97316, 1.2, 0.7);
    var vel = new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(), 5, 0x38bdf8, 1.2, 0.7);
    grav.visible = false;
    vel.visible = false;
    vectorsGroup.add(grav);
    vectorsGroup.add(vel);
    return { grav: grav, vel: vel };
  });

  var vecOrigin = new THREE.Vector3();
  var vecParent = new THREE.Vector3();
  var vecGravDir = new THREE.Vector3();
  var vecNext = new THREE.Vector3();
  var vecVelDir = new THREE.Vector3();

  function updateForceArrows() {
    vectorsGroup.visible = state.layers.vectors;
    if (vectorLegend) {
      vectorLegend.classList.toggle('hidden', !state.layers.vectors);
      vectorLegend.classList.toggle('pushed', state.trueScale);
    }
    if (!state.layers.vectors) return;

    // Pick which 1–2 orbiting bodies get Force & Velocity arrows
    var targets = [];
    var sel = state.selectedId || state.focusId;
    if (sel && sel !== 'sun' && sel !== 'asteroid-belt' && bodyById[sel] && bodyById[sel].semiMajorKm > 0) {
      targets.push(sel);
    } else {
      targets.push('earth', 'halley');
    }

    for (var i = 0; i < arrowPairs.length; i++) {
      var pair = arrowPairs[i];
      var tid = targets[i];
      var ent = tid ? entries[tid] : null;
      if (!ent || !ent.group.visible) {
        pair.grav.visible = false;
        pair.vel.visible = false;
        continue;
      }

      var b = ent.data;
      var pEnt = entries[b.parent || 'sun'];
      vecOrigin.copy(ent.worldPos);
      vecParent.copy(pEnt ? pEnt.worldPos : new THREE.Vector3(0, 0, 0));

      // Gravity vector points strictly INWARD toward parent body
      vecGravDir.subVectors(vecParent, vecOrigin);
      var distScene = vecGravDir.length();
      if (distScene < 0.0001) {
        pair.grav.visible = false;
        pair.vel.visible = false;
        continue;
      }
      vecGravDir.normalize();

      // Velocity vector points strictly TANGENT along instantaneous motion
      var dDays = Math.max(0.0005, Math.abs(b.periodDays) * 0.0015);
      var M1 = computeMeanAnomaly(b, state.simDays);
      var M2 = computeMeanAnomaly(b, state.simDays + dDays);
      orbitPosAt(b, M1, vecVelDir);
      orbitPosAt(b, M2, vecNext);
      vecVelDir.subVectors(vecNext, vecVelDir);
      if (vecVelDir.lengthSq() < 1e-12) {
        pair.grav.visible = false;
        pair.vel.visible = false;
        continue;
      }
      vecVelDir.normalize();

      // Scale arrow length cleanly relative to body/camera so arrows are crisp in BOTH Explore and True Scale
      // AND dynamically scale with 1/r (gravity) & live orbital speed v (velocity) so comets visibly surge at perihelion!
      var tele = computeLiveTelemetry(b, state.simDays);
      var rRatio = b.semiMajorKm / Math.max(tele.distKm, 1);
      var vRatio = b.meanSpeedKmS > 0 ? (tele.speedKmS / b.meanSpeedKmS) : 1;
      var rBody = getBodyRadius(b);
      var camD = camera.position.distanceTo(vecOrigin);
      var baseLen = Math.max(rBody * 3.0, Math.min(distScene * 0.55, camD * 0.14));

      var gLen = baseLen * Math.max(0.45, Math.min(2.2, Math.pow(rRatio, 0.9)));
      var vLen = baseLen * Math.max(0.45, Math.min(2.2, vRatio));

      pair.grav.position.copy(vecOrigin);
      pair.grav.setDirection(vecGravDir);
      pair.grav.setLength(gLen, gLen * 0.24, gLen * 0.14);
      pair.grav.visible = true;

      pair.vel.position.copy(vecOrigin);
      pair.vel.setDirection(vecVelDir);
      pair.vel.setLength(vLen, vLen * 0.24, vLen * 0.14);
      pair.vel.visible = true;
    }
  }

  /* ═══════════════════════ PROJECTED 3D LABELS & TRUE-SCALE RETICLES ═══════════════════════ */
  var projVec = new THREE.Vector3();
  function updateLabels() {
    var w = window.innerWidth, h = window.innerHeight;
    var showLabels = state.layers.labels;

    DATA.bodies.forEach(function (b) {
      var ent = entries[b.id];
      if (!ent || !ent.pinEl) return;

      var visible = showLabels;
      if ((b.category === 'moon' || b.category === 'satellite') && !state.layers.moons) visible = false;
      if (b.category === 'comet' && !state.layers.comets) visible = false;

      var isFocused = (state.selectedId === b.id || state.focusId === b.id);

      // Declutter overview: show moons & ISS only when zoomed near their parent planet or selected
      if (visible && (b.category === 'moon' || b.category === 'satellite')) {
        var pEnt = entries[b.parent];
        var distToParent = pEnt ? camera.position.distanceTo(pEnt.worldPos) : 9999;
        var thresh = state.trueScale
          ? Math.max((b.semiMajorKm / TRUE_KM_PER_UNIT) * 18, 25)
          : (b.category === 'satellite' ? 16 : 34);
        if (distToParent > thresh && !isFocused && state.focusId !== b.parent) {
          visible = false;
        }
      }

      // Declutter inner Solar System overview: hide small asteroid, Ceres, and secondary comet labels unless zoomed close or selected
      if (visible && !isFocused && (b.category === 'asteroid' || b.id === 'ceres' || b.id === 'comet67p' || b.id === 'halebopp')) {
        var dCam = camera.position.distanceTo(ent.worldPos);
        var minorThresh = state.trueScale ? 900 : 48;
        if (dCam > minorThresh) visible = false;
      }

      if (!visible) {
        ent.pinEl.style.display = 'none';
        return;
      }

      projVec.copy(ent.worldPos).project(camera);
      if (projVec.z > 1 || projVec.x < -1.1 || projVec.x > 1.1 || projVec.y < -1.1 || projVec.y > 1.1) {
        ent.pinEl.style.display = 'none';
        return;
      }

      var sx = (projVec.x * 0.5 + 0.5) * w;
      var sy = (-projVec.y * 0.5 + 0.5) * h;

      // Estimate projected screen radius in pixels to offset label nicely above sphere (or show true-scale reticle!)
      var camD = Math.max(0.0001, camera.position.distanceTo(ent.worldPos));
      var r = getBodyRadius(b);
      var pxRadius = (r / (camD * Math.tan(camera.fov * 0.5 * DEG))) * (h * 0.5);

      var isReticle = state.trueScale && pxRadius < 4.5;
      ent.pinEl.classList.toggle('true-reticle', isReticle);
      ent.pinEl.classList.toggle('active', state.selectedId === b.id);

      var yOffset = isReticle ? 0 : -(Math.min(pxRadius, 70) + 14);
      ent.pinEl.style.display = 'inline-flex';
      ent.pinEl.style.transform = 'translate(-50%, -50%) translate(' + sx.toFixed(1) + 'px,' + (sy + yOffset).toFixed(1) + 'px)';
    });
  }

  /* ═══════════════════════ POP-UP FACT FILE RENDERER ═══════════════════════ */
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function formatRadius(km) {
    if (!km) return '2.2 – 3.2 AU wide';
    if (km < 10) return km.toFixed(2) + ' km';
    return Math.round(km).toLocaleString('en-GB') + ' km';
  }

  function formatPeriod(days) {
    if (!days) return '—';
    var d = Math.abs(days);
    var suffix = days < 0 ? ' (retrograde)' : '';
    if (d < 2) return (d * 24).toFixed(1) + ' hours' + suffix;
    if (d < 500) return d.toFixed(1) + ' Earth days' + suffix;
    return (d / 365.25).toFixed(1) + ' Earth years' + suffix;
  }

  function formatSci(val) {
    if (!val) return '0';
    var exp = Math.floor(Math.log10(Math.abs(val)));
    var mant = val / Math.pow(10, exp);
    var supMap = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
    var sup = String(exp).split('').map(function (c) { return supMap[c] || c; }).join('');
    return mant.toFixed(2) + ' × 10' + sup;
  }

  function formatWeight60(b) {
    if (!b.gravity) return 'Almost weightless';
    var w = 60 * b.gravity;
    var wStr = w >= 100 ? Math.round(w).toLocaleString('en-GB') + ' N' : (w >= 1 ? w.toFixed(1) + ' N' : w.toFixed(3) + ' N');
    if (b.id === 'iss') return 'Free-fall (60 kg pull = ' + Math.round(w) + ' N!)';
    return '60 kg student weighs ' + wStr;
  }

  function buildVCalcHtml(b) {
    if (b.isRegion || !b.semiMajorKm || !b.periodDays) return '';
    if (b.category === 'comet') {
      return '<div class="vcalc-box"><div class="vcalc-head">Orbital speed (P8.5 &amp; P8.6)</div>' +
        '<div>v = 2πr ÷ T is for circular orbits. Comets follow stretched ellipses — watch the live speed above climb near the Sun and drop far away!</div></div>';
    }
    var rM = b.semiMajorKm * 1000;
    var tSec = Math.abs(b.periodDays) * 86400;
    var vMS = Math.round((2 * Math.PI * rM) / tSec);
    var rLabel = (b.vCalc && b.vCalc.r) || (formatSci(rM) + ' m');
    var tLabel = (b.vCalc && b.vCalc.T) || (formatSci(tSec) + ' s');
    var vLabel = (b.vCalc && b.vCalc.v) || (vMS.toLocaleString('en-GB') + ' m/s');
    return '<div class="vcalc-box"><div class="vcalc-head">Edexcel P8.6 Orbital speed check</div>' +
      '<div class="vcalc-eq"><span>v =</span>' +
      '<span class="vcalc-frac"><span class="num">2 × π × ' + esc(rLabel) + '</span><span class="den">' + esc(tLabel) + '</span></span>' +
      '<span>≈ <b>' + esc(vLabel) + '</b></span></div></div>';
  }

  function renderFactFile(id) {
    var b = bodyById[id];
    if (!b) return;

    factKicker.textContent = b.typeLabel;
    factTitle.textContent = b.name;
    btnFly.style.display = b.isRegion ? 'none' : 'inline-flex';

    // Real spacecraft photos
    var photos = b.photos || [];
    if (state.activePhotoIdx >= photos.length) state.activePhotoIdx = 0;
    var p = photos[state.activePhotoIdx] || null;

    var photoHtml = '';
    if (p) {
      photoHtml += '<div class="photo-stage">' +
        '<img src="' + esc(p.src) + '" alt="' + esc(p.caption) + '" loading="eager">' +
        '<div class="photo-cap">' + esc(p.caption) +
        '<span class="credit">Real spacecraft/telescope image · ' + esc(p.credit) + '</span></div></div>';
      if (photos.length > 1) {
        photoHtml += '<div class="photo-tabs">';
        photos.forEach(function (ph, i) {
          photoHtml += '<button type="button" class="photo-tab' + (i === state.activePhotoIdx ? ' active' : '') + '" data-photo="' + i + '">Real photo ' + (i + 1) + '</button>';
        });
        photoHtml += '</div>';
      }
    }

    // Compact 4-tile above-the-fold key strip (Live distance, Live speed, Gravity + W=mg, Size/Period)
    var hasOrbit = b.semiMajorKm > 0 && !b.isRegion;
    var keyStripHtml = '<div class="key-strip">' +
      (hasOrbit
        ? '<div class="key-tile live"><span class="k">Live distance (' + (b.parent === 'sun' ? 'Sun' : esc(bodyById[b.parent].name)) + ')</span><span class="v" id="live-dist">—</span></div>' +
          '<div class="key-tile live"><span class="k">Live orbital speed</span><span class="v" id="live-speed">—</span></div>'
        : '<div class="key-tile"><span class="k">Location</span><span class="v">' + esc(b.distanceLabel) + '</span></div>' +
          '<div class="key-tile"><span class="k">Temperature</span><span class="v">' + esc(b.meanTempC) + '</span></div>') +
      '<div class="key-tile grav"><span class="k">Gravity g (P8.3)</span><span class="v">' + (b.gravity ? esc(b.gravity + ' N/kg') : 'Negligible') + '</span><span class="sub">' + esc(formatWeight60(b)) + '</span></div>' +
      '<div class="key-tile"><span class="k">' + (hasOrbit ? 'Orbit period · Radius' : 'Mean radius') + '</span><span class="v">' + (hasOrbit ? esc(b.displayPeriod || formatPeriod(b.periodDays)) : esc(formatRadius(b.radiusKm))) + '</span><span class="sub">' + (hasOrbit ? 'Radius: ' + esc(formatRadius(b.radiusKm)) : esc(b.massKg)) + '</span></div>' +
      '</div>';

    // Related bodies (moons/satellites, parent planet, belt objects, or sibling comets)
    var relHtml = '';
    var children = DATA.bodies.filter(function (x) { return x.parent === b.id; });
    if (children.length) {
      var lbl = b.id === 'earth' ? 'Satellites:' : 'Moons:';
      relHtml = '<div class="rel-row"><span class="rel-label">' + lbl + '</span>' +
        children.map(function (m) {
          return '<button type="button" class="rel-chip" data-jump="' + m.id + '">' + esc(m.name) + '</button>';
        }).join('') + '</div>';
    } else if (b.id === 'asteroid-belt') {
      relHtml = '<div class="rel-row"><span class="rel-label">Notable bodies:</span>' +
        ['ceres', 'vesta', 'bennu'].map(function (aid) {
          return '<button type="button" class="rel-chip" data-jump="' + aid + '">' + esc(bodyById[aid].name) + '</button>';
        }).join('') + '</div>';
    } else if (b.category === 'comet') {
      var others = ['halley', 'comet67p', 'halebopp'].filter(function (cid) { return cid !== b.id; });
      relHtml = '<div class="rel-row"><span class="rel-label">Other comets:</span>' +
        others.map(function (cid) {
          return '<button type="button" class="rel-chip" data-jump="' + cid + '">' + esc(bodyById[cid].name) + '</button>';
        }).join('') + '</div>';
    } else if (b.parent && b.parent !== 'sun' && bodyById[b.parent]) {
      relHtml = '<div class="rel-row"><span class="rel-label">Orbits:</span>' +
        '<button type="button" class="rel-chip" data-jump="' + b.parent + '">← ' + esc(bodyById[b.parent].name) + '</button></div>';
    } else if (b.category === 'asteroid' || b.id === 'ceres') {
      relHtml = '<div class="rel-row"><span class="rel-label">Region:</span>' +
        '<button type="button" class="rel-chip" data-jump="asteroid-belt">Main Asteroid Belt</button></div>';
    }

    // IGCSE vs Beyond IGCSE educational tabs (immediately visible above the fold!)
    var specChips = (b.igcse && b.igcse.specs || []).map(function (sp) {
      return '<a class="spec-chip" href="/specifications/physics.html#' + esc(sp) + '" target="_blank" rel="noopener">Edexcel ' + esc(sp) + '</a>';
    }).join('');

    var igcseBullets = (b.igcse && b.igcse.points || []).map(function (pt) {
      return '<li>' + pt + '</li>';
    }).join('');

    var miscBox = (b.igcse && b.igcse.misconception)
      ? '<div class="misc-box"><strong>Watch out — common misconception</strong>' + b.igcse.misconception + '</div>'
      : '';

    var beyondBullets = (b.beyond && b.beyond.points || []).map(function (pt) {
      return '<li>' + pt + '</li>';
    }).join('');

    var eduHtml =
      '<div class="edu-tabs" role="tablist">' +
        '<button type="button" class="edu-tab' + (state.activeEduTab === 'igcse' ? ' active' : '') + '" data-tab="igcse" role="tab">IGCSE Physics (P8)</button>' +
        '<button type="button" class="edu-tab beyond' + (state.activeEduTab === 'beyond' ? ' active' : '') + '" data-tab="beyond" role="tab">Beyond IGCSE</button>' +
      '</div>' +
      '<div class="edu-pane' + (state.activeEduTab !== 'igcse' ? ' hidden' : '') + '" data-pane="igcse">' +
        (specChips ? '<div class="spec-chips">' + specChips + '</div>' : '') +
        buildVCalcHtml(b) +
        '<ul class="edu-list">' + igcseBullets + '</ul>' +
        miscBox +
      '</div>' +
      '<div class="edu-pane' + (state.activeEduTab !== 'beyond' ? ' hidden' : '') + '" data-pane="beyond">' +
        (b.beyond && b.beyond.title ? '<div class="beyond-title">' + esc(b.beyond.title) + '</div>' : '') +
        '<ul class="edu-list">' + beyondBullets + '</ul>' +
      '</div>';

    // Secondary reference data tucked neatly below the educational tabs
    var secStats = [
      ['Mass', b.massKg],
      ['Temperature', b.meanTempC],
      ['Distance / light', b.distanceLabel + (b.lightTime ? ' (' + b.lightTime + ')' : '')]
    ];
    if (b.axialTiltDeg !== undefined && !b.isRegion) {
      secStats.push(['Axial tilt', b.axialTiltDeg + '°']);
    }
    var secHtml = '<div class="sec-stats-head">More physical data</div><div class="stat-grid">' + secStats.map(function (st) {
      return '<div class="stat-box"><span class="k">' + esc(st[0]) + '</span><span class="v">' + esc(st[1]) + '</span></div>';
    }).join('') + '</div>';

    factBody.innerHTML =
      photoHtml +
      '<p class="fact-summary">' + esc(b.summary) + '</p>' +
      keyStripHtml +
      relHtml +
      eduHtml +
      secHtml;

    // Wire photo switcher, related chips, and edu tabs
    factBody.querySelectorAll('[data-photo]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.activePhotoIdx = parseInt(btn.dataset.photo, 10) || 0;
        renderFactFile(id);
      });
    });

    factBody.querySelectorAll('[data-jump]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectBody(btn.dataset.jump, 'focus');
      });
    });

    factBody.querySelectorAll('[data-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.activeEduTab = btn.dataset.tab;
        factBody.querySelectorAll('[data-tab]').forEach(function (t) {
          t.classList.toggle('active', t.dataset.tab === state.activeEduTab);
        });
        factBody.querySelectorAll('[data-pane]').forEach(function (pn) {
          pn.classList.toggle('hidden', pn.dataset.pane !== state.activeEduTab);
        });
      });
    });

    updateLiveFactTelemetry();
  }

  function updateLiveFactTelemetry() {
    if (!state.selectedId) return;
    var b = bodyById[state.selectedId];
    if (!b || b.isRegion || !b.semiMajorKm) return;
    var distEl = document.getElementById('live-dist');
    var speedEl = document.getElementById('live-speed');
    if (!distEl || !speedEl) return;

    var tele = computeLiveTelemetry(b, state.simDays);
    if (b.parent === 'sun') {
      distEl.textContent = (tele.distKm / AU_KM).toFixed(2) + ' AU (' + Math.round(tele.distKm / 1e6).toLocaleString('en-GB') + 'M km)';
    } else {
      distEl.textContent = Math.round(tele.distKm).toLocaleString('en-GB') + ' km';
    }
    speedEl.textContent = tele.speedKmS.toFixed(2) + ' km/s (' + Math.round(tele.speedKmS * 1000).toLocaleString('en-GB') + ' m/s)';
  }

  function setSpeedSlider(val) {
    state.speedSlider = Math.max(0, Math.min(100, Math.round(val)));
    if (speedRange) speedRange.value = String(state.speedSlider);
    speedReadout.textContent = formatSpeedLabel(getSimDaysPerSec());
  }

  function selectBody(id, camMode) {
    var b = bodyById[id];
    if (!b) return;
    state.selectedId = id;
    state.activePhotoIdx = 0;

    // Only slow speed automatically when actually flying close (or inspecting tiny fast moons/ISS)
    if (camMode === true || camMode === 'zoom') {
      if (b.category === 'satellite' && state.speedSlider > 22) {
        setSpeedSlider(16);
      } else if (b.category === 'moon' && Math.abs(b.periodDays) < 8 && state.speedSlider > 45) {
        setSpeedSlider(38);
      } else if (b.id === 'earth' && state.speedSlider > 68) {
        setSpeedSlider(54);
      }
    }

    renderFactFile(id);
    factDrawer.classList.remove('hidden');
    factBody.scrollTop = 0;
    if (camMode === 'focus') {
      switchFocusOnly(id);
    } else if (camMode === true || camMode === 'zoom') {
      focusCameraOn(id);
    }
    updateJumpBarActive();
    fadeHint();
  }

  function closeFactFile() {
    state.selectedId = null;
    factDrawer.classList.add('hidden');
    updateJumpBarActive();
  }

  /* ═══════════════════════ JUMP BAR & UI WIRING ═══════════════════════ */
  // Clean 12-pill bar (fits desktop with zero scrolling; moons, ISS, asteroids & extra comets live inside Fact File chips & 3D clicks!)
  var JUMP_GROUPS = [
    ['sun', 'mercury', 'venus', 'earth', 'mars'],
    ['asteroid-belt', 'jupiter', 'saturn', 'uranus', 'neptune'],
    ['pluto', 'halley']
  ];

  function buildJumpBar() {
    jumpBar.innerHTML = '';
    JUMP_GROUPS.forEach(function (grp, gi) {
      if (gi > 0) {
        var sep = document.createElement('span');
        sep.className = 'jump-sep';
        jumpBar.appendChild(sep);
      }
      grp.forEach(function (id) {
        var b = bodyById[id];
        if (!b) return;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'jump-btn';
        btn.dataset.id = id;
        var shortName = b.name.replace(/^The /, '').replace(/^Comet /, '').replace(/^Main /, '').replace(/^101955 /, '').replace(/^4 /, '');
        btn.innerHTML = '<span class="jdot" style="background:' + b.color + '"></span>' + esc(shortName);
        btn.addEventListener('click', function () {
          selectBody(id, 'focus');
        });
        btn.addEventListener('dblclick', function () {
          focusCameraOn(id);
        });
        jumpBar.appendChild(btn);
      });
    });
  }

  function updateJumpBarActive() {
    var active = state.selectedId || state.focusId;
    jumpBar.querySelectorAll('.jump-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.id === active);
    });
  }

  function applyLayerVisibility() {
    orbitsGroup.visible = state.layers.orbits;
    beltsGroup.visible = state.layers.belts;
    zonesGroup.visible = state.layers.zones;

    DATA.bodies.forEach(function (b) {
      var ent = entries[b.id];
      if (!ent || b.isRegion) return;
      if (b.category === 'moon' || b.category === 'satellite') {
        ent.group.visible = state.layers.moons;
        if (ent.orbitLine && ent.orbitLine.userData.holder) {
          ent.orbitLine.userData.holder.visible = state.layers.moons;
        }
      } else if (b.category === 'comet') {
        ent.group.visible = state.layers.comets;
        if (ent.orbitLine) ent.orbitLine.visible = state.layers.comets;
      }
    });
  }

  /* ═══════════════════════ TRUE SCALE CHECKBOX & PRESETS ═══════════════════════ */
  function setTrueScale(enabled) {
    state.trueScale = !!enabled;
    chkTrueScale.checked = state.trueScale;
    scaleTogglePill.classList.toggle('on', state.trueScale);
    scaleBanner.classList.toggle('hidden', !state.trueScale);

    applyScaleToScene();

    if (state.trueScale) {
      // If viewing whole system (Sun), default to framing Inner Solar System clearly so Earth/Mars/Venus orbits are immediately dramatic!
      if (state.focusId === 'sun') {
        focusCameraOn('sun', 3800, 0.55);
      } else {
        focusCameraOn(state.focusId);
      }
    } else {
      if (state.focusId === 'sun') {
        focusCameraOn('sun', 138, 0.44);
      } else {
        focusCameraOn(state.focusId);
      }
    }
  }

  chkTrueScale.addEventListener('change', function () {
    setTrueScale(chkTrueScale.checked);
  });

  document.getElementById('preset-earth-moon').addEventListener('click', function () {
    if (!state.trueScale) setTrueScale(true);
    selectBody('earth', false);
    // Distance = 7.4 units frames BOTH Earth (r=0.064) and Moon (3.844 units away) in exact 1:1 true scale!
    focusCameraOn('earth', 7.4, 0.34);
  });

  document.getElementById('preset-sun-earth').addEventListener('click', function () {
    if (!state.trueScale) setTrueScale(true);
    focusCameraOn('sun', 2800, 0.48);
  });

  document.getElementById('preset-full-true').addEventListener('click', function () {
    if (!state.trueScale) setTrueScale(true);
    focusCameraOn('sun', 88000, 0.62);
  });

  /* ═══════════════════════ COMPARE SIZES MODAL (TRUE 1:1 DIAMETER LINE-UP) ═══════════════════════ */
  function buildCompareSvg() {
    var box = document.getElementById('compare-svg-wrap');
    if (!box) return;
    // Compare all 8 planets + Pluto + Moon to exact proportional diameters (Jupiter = 100px diameter)
    // Plus a curved limb of the Sun on the left (10× Jupiter's diameter!)
    var list = ['mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
    var pxPerKm = 48 / 69911; // Jupiter radius = 48px
    var sunR = 696340 * pxPerKm; // ~478px radius!!

    var svgParts = [
      '<svg viewBox="0 0 880 270" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="True-to-scale diameter comparison of the Sun, planets, Moon and Pluto">',
      '<defs><radialGradient id="sunRim" cx="100%" cy="50%" r="100%"><stop offset="0%" stop-color="#fff8d6"/><stop offset="65%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/></radialGradient></defs>',
      '<rect width="880" height="270" fill="#040711"/>',
      // Sun giant limb peeking from left edge
      '<circle cx="' + (52 - sunR).toFixed(1) + '" cy="135" r="' + sunR.toFixed(1) + '" fill="url(#sunRim)"/>',
      '<rect x="8" y="8" width="154" height="40" rx="6" fill="rgba(4,7,17,0.82)"/>',
      '<text x="16" y="26" fill="#fde68a" font-family="Barlow Condensed,sans-serif" font-weight="900" font-size="18">SUN (109× EARTH)</text>',
      '<text x="16" y="42" fill="#cbd5e1" font-family="Barlow,sans-serif" font-size="11.5">Only the edge fits!</text>'
    ];

    var x = 96;
    list.forEach(function (id) {
      var b = bodyById[id];
      var r = Math.max(1.5, b.radiusKm * pxPerKm);
      var pad = id === 'saturn' ? r * 1.45 : Math.max(r + 6, 17);
      x += pad;
      var cy = 135;

      if (id === 'saturn') {
        svgParts.push('<ellipse cx="' + x.toFixed(1) + '" cy="' + cy + '" rx="' + (r * 2.1).toFixed(1) + '" ry="' + (r * 0.42).toFixed(1) + '" fill="none" stroke="#e4cfa0" stroke-width="5" opacity="0.82" transform="rotate(-14 ' + x.toFixed(1) + ' ' + cy + ')"/>');
      }
      svgParts.push('<circle cx="' + x.toFixed(1) + '" cy="' + cy + '" r="' + r.toFixed(2) + '" fill="' + b.color + '"/>');

      var small = r < 10;
      var above = small && (id === 'mercury' || id === 'earth' || id === 'mars');
      var lblY = small ? (above ? cy - 42 : cy + 36) : (cy + r + 22);
      if (small) {
        var yStart = above ? (cy - r - 4) : (cy + r + 4);
        var yEnd = above ? (lblY + 18) : (lblY - 14);
        svgParts.push('<line x1="' + x.toFixed(1) + '" y1="' + yStart.toFixed(1) + '" x2="' + x.toFixed(1) + '" y2="' + yEnd.toFixed(1) + '" stroke="#64748b" stroke-width="1"/>');
      }
      var shortN = b.name.replace('The ', '');
      svgParts.push('<text x="' + x.toFixed(1) + '" y="' + lblY.toFixed(0) + '" text-anchor="middle" fill="#f1f5f9" font-family="Barlow,sans-serif" font-weight="700" font-size="12">' + shortN + '</text>');
      svgParts.push('<text x="' + x.toFixed(1) + '" y="' + (lblY + 13).toFixed(0) + '" text-anchor="middle" fill="#94a3b8" font-family="Barlow,sans-serif" font-size="10.5">' + Math.round(b.radiusKm * 2).toLocaleString('en-GB') + ' km</text>');

      x += pad + (id === 'jupiter' ? 38 : (id === 'saturn' ? 32 : 11));
    });

    svgParts.push('</svg>');
    box.innerHTML = svgParts.join('');
  }

  /* ═══════════════════════ CONTROLS EVENTS ═══════════════════════ */
  btnOptions.addEventListener('click', function () {
    var open = optionsPanel.classList.toggle('hidden');
    btnOptions.classList.toggle('active', !open);
  });

  btnCompare.addEventListener('click', function () {
    buildCompareSvg();
    compareModal.classList.remove('hidden');
  });
  btnCloseCompare.addEventListener('click', function () {
    compareModal.classList.add('hidden');
  });
  compareModal.addEventListener('click', function (e) {
    if (e.target === compareModal) compareModal.classList.add('hidden');
  });

  btnPlay.addEventListener('click', function () {
    state.paused = !state.paused;
    btnPlay.textContent = state.paused ? '▶ Play' : '❚❚ Pause';
    speedReadout.textContent = formatSpeedLabel(getSimDaysPerSec());
  });

  btnReset.addEventListener('click', function () {
    closeFactFile();
    setSpeedSlider(DEFAULT_SPEED_SLIDER);
    camCtrl.targetYaw = 0.62;
    camCtrl.targetPitch = 0.44;
    focusCameraOn('sun', state.trueScale ? 3800 : 138, 0.44);
  });

  speedRange.addEventListener('input', function () {
    state.speedSlider = parseInt(speedRange.value, 10) || 0;
    if (state.paused && state.speedSlider > 0) {
      state.paused = false;
      btnPlay.textContent = '❚❚ Pause';
    }
    speedReadout.textContent = formatSpeedLabel(getSimDaysPerSec());
  });

  btnFly.addEventListener('click', function () {
    if (!state.selectedId) return;
    var b = bodyById[state.selectedId];
    if (b) {
      if (b.category === 'satellite' && state.speedSlider > 22) setSpeedSlider(16);
      else if (b.category === 'moon' && Math.abs(b.periodDays) < 8 && state.speedSlider > 45) setSpeedSlider(38);
      else if (b.id === 'earth' && state.speedSlider > 68) setSpeedSlider(54);
    }
    focusCameraOn(state.selectedId);
  });
  btnCloseFact.addEventListener('click', closeFactFile);

  // Layer checkboxes
  [
    ['opt-orbits', 'orbits'],
    ['opt-labels', 'labels'],
    ['opt-moons', 'moons'],
    ['opt-belts', 'belts'],
    ['opt-comets', 'comets'],
    ['opt-vectors', 'vectors'],
    ['opt-zones', 'zones']
  ].forEach(function (pair) {
    var el = document.getElementById(pair[0]);
    if (!el) return;
    el.checked = state.layers[pair[1]];
    el.addEventListener('change', function () {
      state.layers[pair[1]] = el.checked;
      applyLayerVisibility();
    });
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      compareModal.classList.add('hidden');
      optionsPanel.classList.add('hidden');
      btnOptions.classList.remove('active');
      closeFactFile();
    } else if (e.key === ' ' && document.activeElement.tagName !== 'BUTTON' && document.activeElement.tagName !== 'INPUT') {
      e.preventDefault();
      btnPlay.click();
    }
  });

  // Resize handler
  window.addEventListener('resize', function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  var hintFaded = false;
  function fadeHint() {
    if (hintFaded || !hintToast) return;
    hintFaded = true;
    hintToast.classList.add('fade');
  }
  setTimeout(fadeHint, 8000);

  /* ═══════════════════════ INITIALISE & MAIN LOOP ═══════════════════════ */
  buildJumpBar();
  applyScaleToScene();
  applyLayerVisibility();
  speedReadout.textContent = formatSpeedLabel(getSimDaysPerSec());
  updateJumpBarActive();

  var lastTime = performance.now();
  var telemetryAccum = 0;

  function animate(now) {
    requestAnimationFrame(animate);
    if (document.hidden) { lastTime = now; return; }
    var dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    if (!state.paused) {
      state.simDays += getSimDaysPerSec() * dt;
    }

    // Gentle Sun corona pulse
    var sunEnt = entries.sun;
    if (sunEnt && sunEnt.corona1) {
      var pulse = 1 + 0.03 * Math.sin(now * 0.0018);
      var r = getBodyRadius(sunEnt.data);
      var gScale = (state.trueScale ? r * 5.8 : r * 4.4) * pulse;
      sunEnt.corona1.scale.set(gScale, gScale, 1);
    }

    updateBodyPositions(dt);
    updateForceArrows();
    updateCamera(dt);
    renderer.render(scene, camera);
    updateLabels();

    telemetryAccum += dt;
    if (telemetryAccum >= 0.25) {
      telemetryAccum = 0;
      if (simClock) simClock.textContent = formatSimClock(state.simDays);
      updateLiveFactTelemetry();
    }
  }

  requestAnimationFrame(animate);
})();
