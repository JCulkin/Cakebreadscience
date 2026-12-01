/* Cakebread Science — Living Cell Explorer (Edexcel IGCSE Double Award B1.2, B1.3, B2.2–B2.4 + KS3 Core)
   Zoomable, sprite-cached living cell simulation with 4 kingdoms, KS3/IGCSE complexity toggle,
   live molecular transport & reactions, organelle focus camera, and 30–2,500 molecule density + FPS readout. */
(function () {
  'use strict';

  var canvas = document.getElementById('cell-canvas');
  var ctx = canvas.getContext('2d');
  var hudTitle = document.getElementById('hud-title');
  var focusStrip = document.getElementById('focus-strip');
  var molKey = document.getElementById('mol-key');
  var infoLine = document.getElementById('info-line');
  var rngDensity = document.getElementById('rng-density');
  var valCount = document.getElementById('val-count');
  var valFps = document.getElementById('val-fps');
  var lblZoom = document.getElementById('lbl-zoom');
  var btnLight = document.getElementById('btn-light');
  var btnPause = document.getElementById('btn-pause');
  var chkLabels = document.getElementById('chk-labels');
  var chkKey = document.getElementById('chk-key');

  /* ═══════════════════════ STATE & CAMERA ═══════════════════════ */
  var S = {
    kind: 'animal',   // 'animal' | 'plant' | 'fungus' | 'bacterium'
    level: 'igcse',   // 'ks3' | 'igcse'
    light: true,
    paused: false,
    showLabels: true,
    showKey: true,
    targetCount: 220,
    selectedOrg: null
  };

  var cam = { x: 0, y: 0, z: 1.0, tx: 0, ty: 0, tz: 1.0 };
  var clock = 0;

  function sliderToCount(v) {
    var n = 30 * Math.pow(2500 / 30, v / 100);
    return n < 100 ? Math.round(n / 5) * 5 : (n < 500 ? Math.round(n / 10) * 10 : Math.round(n / 25) * 25);
  }

  /* ═══════════════════════ MOLECULE DEFINITIONS & SPRITE CACHE ═══════════════════════ */
  var MOLS = {
    water:   { name: 'Water (H₂O)',          col: '#38bdf8', ks3: true,  size: 13, speed: 62, shape: 'dot' },
    o2:      { name: 'Oxygen (O₂)',          col: '#ef4444', ks3: true,  size: 12, speed: 78, shape: 'dot' },
    co2:     { name: 'Carbon dioxide (CO₂)', col: '#94a3b8', ks3: true,  size: 13, speed: 70, shape: 'dot' },
    glucose: { name: 'Glucose',              col: '#f59e0b', ks3: true,  size: 16, speed: 40, shape: 'hex' },
    atp:     { name: 'ATP (energy)',         col: '#fde047', ks3: true,  size: 15, speed: 56, shape: 'star' },
    amino:   { name: 'Amino acid',           col: '#2dd4bf', ks3: false, size: 12, speed: 48, shape: 'dot' },
    protein: { name: 'Protein',              col: '#f472b6', ks3: false, size: 20, speed: 24, shape: 'dot' },
    enzyme:  { name: 'Enzyme',               col: '#4ade80', ks3: false, size: 22, speed: 22, shape: 'dot' },
    ion:     { name: 'Mineral ion',          col: '#c084fc', ks3: false, size: 14, speed: 46, shape: 'dot' },
    mrna:    { name: 'mRNA strand',          col: '#fb923c', ks3: false, size: 18, speed: 34, shape: 'dot' }
  };

  var SPRITES = {};
  function makeSprite(type) {
    var sz = 48, c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    var g = c.getContext('2d'), h = sz / 2;
    g.save(); g.translate(h, h);
    if (type === 'water') {
      // Bent V-shaped H2O
      g.fillStyle = '#0ea5e9'; g.strokeStyle = '#0369a1'; g.lineWidth = 2;
      g.beginPath(); g.arc(0, -2, 8.5, 0, 6.283); g.fill(); g.stroke();
      g.fillStyle = '#e0f2fe'; g.strokeStyle = '#0369a1'; g.lineWidth = 1.6;
      g.beginPath(); g.arc(-8, 6, 5.2, 0, 6.283); g.fill(); g.stroke();
      g.beginPath(); g.arc(8, 6, 5.2, 0, 6.283); g.fill(); g.stroke();
    } else if (type === 'o2') {
      // Crimson O=O dumbbell
      g.fillStyle = '#ef4444'; g.strokeStyle = '#7f1d1d'; g.lineWidth = 2;
      g.beginPath(); g.arc(-6, 0, 7.5, 0, 6.283); g.fill(); g.stroke();
      g.beginPath(); g.arc(6, 0, 7.5, 0, 6.283); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.45)';
      g.beginPath(); g.arc(-8, -2.5, 2.2, 0, 6.283); g.arc(4, -2.5, 2.2, 0, 6.283); g.fill();
    } else if (type === 'co2') {
      // Linear O=C=O
      g.fillStyle = '#ef4444'; g.strokeStyle = '#450a0a'; g.lineWidth = 1.8;
      g.beginPath(); g.arc(-11, 0, 6.2, 0, 6.283); g.fill(); g.stroke();
      g.beginPath(); g.arc(11, 0, 6.2, 0, 6.283); g.fill(); g.stroke();
      g.fillStyle = '#64748b'; g.strokeStyle = '#1e293b';
      g.beginPath(); g.arc(0, 0, 7.2, 0, 6.283); g.fill(); g.stroke();
    } else if (type === 'glucose') {
      // Golden hexagon ring
      g.beginPath();
      for (var i = 0; i < 6; i++) {
        var a = i * Math.PI / 3 - Math.PI / 6;
        var px = Math.cos(a) * 14, py = Math.sin(a) * 14;
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.closePath();
      g.fillStyle = '#f59e0b'; g.fill();
      g.lineWidth = 2.6; g.strokeStyle = '#78350f'; g.stroke();
      g.beginPath(); g.arc(0, 0, 5.5, 0, 6.283);
      g.fillStyle = '#fef3c7'; g.fill();
    } else if (type === 'atp') {
      // Glowing yellow ATP star burst
      var gr = g.createRadialGradient(0, 0, 2, 0, 0, 20);
      gr.addColorStop(0, 'rgba(254,240,138,1)');
      gr.addColorStop(0.55, 'rgba(250,204,21,0.55)');
      gr.addColorStop(1, 'rgba(250,204,21,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 20, 0, 6.283); g.fill();
      g.beginPath();
      for (var k = 0; k < 12; k++) {
        var r = k % 2 === 0 ? 13 : 5.5, a2 = k * Math.PI / 6;
        if (k === 0) g.moveTo(Math.cos(a2) * r, Math.sin(a2) * r);
        else g.lineTo(Math.cos(a2) * r, Math.sin(a2) * r);
      }
      g.closePath();
      g.fillStyle = '#fef08a'; g.fill();
      g.lineWidth = 1.6; g.strokeStyle = '#ca8a04'; g.stroke();
    } else if (type === 'amino') {
      g.fillStyle = '#2dd4bf'; g.strokeStyle = '#115e59'; g.lineWidth = 2;
      g.beginPath(); g.arc(0, 0, 8.5, 0, 6.283); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.arc(-2.5, -2.5, 2.5, 0, 6.283); g.fill();
    } else if (type === 'protein') {
      // Folded polypeptide chain
      g.strokeStyle = '#ec4899'; g.lineWidth = 5.5; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(-13, 6); g.bezierCurveTo(-14, -12, 0, -14, 2, 0); g.bezierCurveTo(4, 13, 15, 8, 13, -7); g.stroke();
      g.strokeStyle = '#fbcfe8'; g.lineWidth = 2; g.stroke();
    } else if (type === 'enzyme') {
      // Notched green enzyme catalyst
      g.fillStyle = '#22c55e'; g.strokeStyle = '#14532d'; g.lineWidth = 2.4;
      g.beginPath(); g.arc(0, 0, 15, 0.42, 6.283 - 0.42); g.lineTo(2, 0); g.closePath(); g.fill(); g.stroke();
    } else if (type === 'ion') {
      g.fillStyle = '#a855f7'; g.strokeStyle = '#3b0764'; g.lineWidth = 2;
      g.beginPath(); g.arc(0, 0, 10, 0, 6.283); g.fill(); g.stroke();
      g.strokeStyle = '#fff'; g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(-4.5, 0); g.lineTo(4.5, 0); g.moveTo(0, -4.5); g.lineTo(0, 4.5); g.stroke();
    } else if (type === 'mrna') {
      g.strokeStyle = '#fb923c'; g.lineWidth = 3.2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-15, 2); g.quadraticCurveTo(-7, -9, 0, 0); g.quadraticCurveTo(7, 9, 15, -2); g.stroke();
    }
    g.restore();
    return c;
  }
  Object.keys(MOLS).forEach(function (k) { SPRITES[k] = makeSprite(k); });

  /* ═══════════════════════ CELL ANATOMY (4 KINGDOMS) ═══════════════════════ */
  var CELL_META = {
    animal: {
      title: 'Animal Cell',
      shape: 'blob', rx: 330, ry: 235, wall: null,
      cytoCol: 'rgba(19,43,64,0.92)', memCol: '#38bdf8',
      info: '<b>Animal cell:</b> No cell wall, no chloroplasts, no permanent vacuole. Stores carbohydrate as glycogen.'
    },
    plant: {
      title: 'Plant Cell',
      shape: 'rect', rx: 345, ry: 235, wall: { col: '#22c55e', dark: '#14532d', name: 'Cell wall (cellulose)', desc: 'Made of cellulose — gives the plant cell strength and support.' },
      cytoCol: 'rgba(17,45,42,0.92)', memCol: '#86efac',
      info: '<b>Plant cell:</b> Cellulose cell wall, large permanent vacuole, and chloroplasts (photosynthesis in light) plus mitochondria (respiration 24/7).'
    },
    fungus: {
      title: 'Fungus (Yeast Cell)',
      shape: 'oval', rx: 285, ry: 225, wall: { col: '#d97706', dark: '#78350f', name: 'Cell wall (chitin)', desc: 'Made of chitin (not cellulose) — strengthens the fungal cell.' },
      cytoCol: 'rgba(42,31,24,0.92)', memCol: '#fbbf24',
      info: '<b>Yeast (fungus):</b> Chitin cell wall, nucleus, vacuole, and mitochondria — no chloroplasts. Stores glycogen.'
    },
    bacterium: {
      title: 'Bacterium (Prokaryote)',
      shape: 'capsule', rx: 325, ry: 155, wall: { col: '#a855f7', dark: '#4c1d95', name: 'Cell wall (peptidoglycan)', desc: 'Strengthens the single-celled bacterium (no cellulose or chitin).' },
      cytoCol: 'rgba(32,23,52,0.92)', memCol: '#d8b4fe',
      info: '<b>Bacterium (prokaryote):</b> No nucleus and no mitochondria — has one circular chromosome of DNA, small plasmids, and ribosomes.'
    }
  };

  var organelles = [];
  var pumps = [];
  var molecules = [];
  var flashes = []; // {x,y,r,life,col}

  function buildOrganelles() {
    organelles = [];
    pumps = [];
    var ig = S.level === 'igcse';
    var k = S.kind;

    if (k === 'animal') {
      organelles.push({ id: 'nucleus', kind: 'nucleus', name: 'Nucleus', x: -35, y: -15, rx: 76, ry: 66,
        desc: 'Contains genetic material (DNA) that controls the cell’s activities.' });
      organelles.push({ id: 'mito1', kind: 'mito', name: 'Mitochondrion', x: 145, y: -85, rx: 50, ry: 25, ang: 0.35,
        desc: 'Site of aerobic respiration: glucose + oxygen → carbon dioxide + water (+ ATP energy).' });
      organelles.push({ id: 'mito2', kind: 'mito', name: 'Mitochondrion', x: -185, y: 78, rx: 48, ry: 24, ang: -0.45,
        desc: 'Site of aerobic respiration: glucose + oxygen → carbon dioxide + water (+ ATP energy).' });
      organelles.push({ id: 'mito3', kind: 'mito', name: 'Mitochondrion', x: 158, y: 88, rx: 46, ry: 23, ang: -0.22,
        desc: 'Site of aerobic respiration: glucose + oxygen → carbon dioxide + water (+ ATP energy).' });
      organelles.push({ id: 'mito4', kind: 'mito', name: 'Mitochondrion', x: -168, y: -98, rx: 44, ry: 22, ang: 0.6,
        desc: 'Site of aerobic respiration: glucose + oxygen → carbon dioxide + water (+ ATP energy).' });
      if (ig) {
        [[66,-56],[82,12],[48,82],[-112,68],[-96,-116],[12,128],[225,-12],[-235,-10]].forEach(function (pt, idx) {
          organelles.push({ id: 'rib' + idx, kind: 'ribosome', name: 'Ribosome', x: pt[0], y: pt[1], rx: 10, ry: 10,
            desc: 'Site of protein synthesis — joins amino acids into proteins using instructions from mRNA.' });
        });
        [[-120,145],[95,152],[-220,25]].forEach(function (pt, idx) {
          organelles.push({ id: 'gly' + idx, kind: 'granule', name: 'Glycogen granule', x: pt[0], y: pt[1], rx: 16, ry: 13, col: '#fcd34d',
            desc: 'Insoluble carbohydrate store in animal cells (broken back into glucose when needed).' });
        });
      }
      pumps.push({ ang: 0.15, flash: 0 }, { ang: 2.85, flash: 0 }, { ang: -1.45, flash: 0 });
    } else if (k === 'plant') {
      organelles.push({ id: 'vacuole', kind: 'vacuole', name: 'Permanent vacuole', x: 25, y: 12, rx: 152, ry: 102,
        desc: 'Filled with cell sap (water + dissolved solutes) — keeps the plant cell turgid and firm.' });
      organelles.push({ id: 'nucleus', kind: 'nucleus', name: 'Nucleus', x: -215, y: -62, rx: 58, ry: 50,
        desc: 'Contains DNA controlling cell activities (pushed to the edge by the large vacuole).' });
      organelles.push({ id: 'chloro1', kind: 'chloro', name: 'Chloroplast', x: -195, y: 112, rx: 52, ry: 26, ang: 0.2,
        desc: 'Contains chlorophyll to absorb light for photosynthesis: CO₂ + water → glucose + oxygen.' });
      organelles.push({ id: 'chloro2', kind: 'chloro', name: 'Chloroplast', x: 195, y: -158, rx: 50, ry: 25, ang: -0.15,
        desc: 'Contains chlorophyll to absorb light for photosynthesis: CO₂ + water → glucose + oxygen.' });
      organelles.push({ id: 'chloro3', kind: 'chloro', name: 'Chloroplast', x: 245, y: 118, rx: 50, ry: 25, ang: -0.35,
        desc: 'Contains chlorophyll to absorb light for photosynthesis: CO₂ + water → glucose + oxygen.' });
      organelles.push({ id: 'chloro4', kind: 'chloro', name: 'Chloroplast', x: -55, y: -162, rx: 48, ry: 24, ang: 0.1,
        desc: 'Contains chlorophyll to absorb light for photosynthesis: CO₂ + water → glucose + oxygen.' });
      organelles.push({ id: 'mito1', kind: 'mito', name: 'Mitochondrion', x: -55, y: 162, rx: 44, ry: 21, ang: 0.12,
        desc: 'Plants respire 24/7 (day and night!) — mitochondria release ATP from glucose + oxygen.' });
      organelles.push({ id: 'mito2', kind: 'mito', name: 'Mitochondrion', x: 255, y: -42, rx: 42, ry: 20, ang: 1.38,
        desc: 'Plants respire 24/7 (day and night!) — mitochondria release ATP from glucose + oxygen.' });
      if (ig) {
        [[-150,-145],[-138,48],[115,-168],[132,165],[262,40],[-270,30]].forEach(function (pt, idx) {
          organelles.push({ id: 'rib' + idx, kind: 'ribosome', name: 'Ribosome', x: pt[0], y: pt[1], rx: 10, ry: 10,
            desc: 'Site of protein synthesis — assembles amino acids into proteins.' });
        });
        [[-265,148],[265,-125]].forEach(function (pt, idx) {
          organelles.push({ id: 'sta' + idx, kind: 'granule', name: 'Starch grain', x: pt[0], y: pt[1], rx: 17, ry: 13, col: '#fef08a',
            desc: 'Insoluble carbohydrate store made from excess glucose produced in photosynthesis.' });
        });
      }
      pumps.push({ ang: 0.0, flash: 0 }, { ang: Math.PI, flash: 0 });
    } else if (k === 'fungus') {
      organelles.push({ id: 'nucleus', kind: 'nucleus', name: 'Nucleus', x: -85, y: -35, rx: 64, ry: 56,
        desc: 'Eukaryotic nucleus containing DNA.' });
      organelles.push({ id: 'vacuole', kind: 'vacuole', name: 'Vacuole', x: 96, y: 26, rx: 78, ry: 62,
        desc: 'Stores water and solutes inside the yeast cell.' });
      organelles.push({ id: 'mito1', kind: 'mito', name: 'Mitochondrion', x: 90, y: -110, rx: 46, ry: 22, ang: 0.3,
        desc: 'Site of aerobic respiration (yeast can also respire anaerobically in cytoplasm to make ethanol + CO₂).' });
      organelles.push({ id: 'mito2', kind: 'mito', name: 'Mitochondrion', x: -95, y: 112, rx: 46, ry: 22, ang: -0.35,
        desc: 'Site of aerobic respiration releasing ATP energy.' });
      if (ig) {
        [[-8,-128],[4,118],[-180,32],[200,-42],[-175,-95]].forEach(function (pt, idx) {
          organelles.push({ id: 'rib' + idx, kind: 'ribosome', name: 'Ribosome', x: pt[0], y: pt[1], rx: 10, ry: 10,
            desc: 'Site of protein synthesis (including digestive enzymes secreted onto food).' });
        });
        [[-165,112],[182,102]].forEach(function (pt, idx) {
          organelles.push({ id: 'gly' + idx, kind: 'granule', name: 'Glycogen granule', x: pt[0], y: pt[1], rx: 15, ry: 12, col: '#fcd34d',
            desc: 'Fungi store carbohydrate as glycogen (like animals, not starch).' });
        });
      }
      pumps.push({ ang: 0.25, flash: 0 }, { ang: 3.0, flash: 0 });
    } else {
      // Bacterium (prokaryote — NO nucleus, NO mitochondria, NO chloroplasts!)
      organelles.push({ id: 'dna', kind: 'circdna', name: 'Circular chromosome of DNA', x: -30, y: 0, rx: 118, ry: 72,
        desc: 'Prokaryotic bacteria have NO nucleus — one large circular loop of DNA floats freely in the cytoplasm.' });
      if (ig) {
        [[152,-48],[186,38],[-205,-42],[-188,52]].forEach(function (pt, idx) {
          organelles.push({ id: 'plas' + idx, kind: 'plasmid', name: 'Plasmid', x: pt[0], y: pt[1], rx: 22, ry: 22,
            desc: 'Small circular ring of extra DNA (can carry extra genes such as antibiotic resistance).' });
        });
        [[112,68],[230,-10],[-140,-78],[-115,82],[62,-84],[18,-88],[-242,6]].forEach(function (pt, idx) {
          organelles.push({ id: 'rib' + idx, kind: 'ribosome', name: 'Ribosome', x: pt[0], y: pt[1], rx: 9, ry: 9,
            desc: 'Site of protein synthesis inside the bacterial cytoplasm.' });
        });
      }
      pumps.push({ ang: 0.0, flash: 0 }, { ang: Math.PI, flash: 0 });
    }

    // Build quick-focus buttons dynamically for what exists in this cell + level
    var chips = [{ id: 'whole', label: 'Whole cell' }];
    var seenKinds = {};
    organelles.forEach(function (o) {
      if (seenKinds[o.kind]) return;
      seenKinds[o.kind] = true;
      chips.push({ id: o.id, label: o.name.replace(/ of DNA$/, '') });
    });
    chips.push({ id: 'membrane', label: 'Membrane' });
    focusStrip.innerHTML = chips.map(function (c, i) {
      return '<button type="button" class="fchip' + (i === 0 ? ' on' : '') + '" data-focus="' + c.id + '">' + c.label + '</button>';
    }).join('');
    Array.prototype.forEach.call(focusStrip.querySelectorAll('.fchip'), function (b) {
      b.onclick = function () { focusOn(b.dataset.focus); };
    });
  }

  /* ═══════════════════════ CELL BOUNDARY GEOMETRY ═══════════════════════ */
  function boundaryPoint(ang, scale) {
    var m = CELL_META[S.kind], rx = m.rx * scale, ry = m.ry * scale;
    if (m.shape === 'blob') {
      var wobble = 1 + 0.045 * Math.sin(ang * 3 + clock * 0.5) + 0.03 * Math.cos(ang * 5 - clock * 0.35);
      return { x: Math.cos(ang) * rx * wobble, y: Math.sin(ang) * ry * wobble };
    }
    if (m.shape === 'rect') {
      // Rounded plant cell rectangle
      var ca = Math.cos(ang), sa = Math.sin(ang);
      var k = 1 / Math.pow(Math.pow(Math.abs(ca), 4.5) + Math.pow(Math.abs(sa), 4.5), 1 / 4.5);
      return { x: ca * rx * k * 0.94, y: sa * ry * k * 0.94 };
    }
    if (m.shape === 'capsule') {
      var c2 = Math.cos(ang), s2 = Math.sin(ang);
      var k2 = 1 / Math.pow(Math.pow(Math.abs(c2), 3.2) + Math.pow(Math.abs(s2), 3.2), 1 / 3.2);
      return { x: c2 * rx * k2 * 0.96, y: s2 * ry * k2 * 0.96 };
    }
    return { x: Math.cos(ang) * rx, y: Math.sin(ang) * ry };
  }

  function isInsideCell(x, y, margin) {
    var m = CELL_META[S.kind], rx = m.rx - (margin || 0), ry = m.ry - (margin || 0);
    if (m.shape === 'rect') {
      return Math.pow(Math.abs(x / (rx * 0.92)), 4.5) + Math.pow(Math.abs(y / (ry * 0.92)), 4.5) < 1;
    }
    if (m.shape === 'capsule') {
      return Math.pow(Math.abs(x / (rx * 0.94)), 3.2) + Math.pow(Math.abs(y / (ry * 0.94)), 3.2) < 1;
    }
    return (x * x) / (rx * rx) + (y * y) / (ry * ry) < 1;
  }

  /* ═══════════════════════ MOLECULE POOL MANAGEMENT ═══════════════════════ */
  function allowedTypes() {
    var base = ['water', 'water', 'water', 'o2', 'co2', 'glucose', 'atp'];
    if (S.level === 'igcse') base.push('amino', 'protein', 'enzyme', 'ion', 'mrna');
    return base;
  }

  function spawnMolecule(forceType) {
    var pool = allowedTypes();
    var type = forceType || pool[Math.floor(Math.random() * pool.length)];
    var inside = true;
    // Place some water, O2, CO2 & mineral ions outside the cell membrane so students watch transport across it!
    if ((type === 'water' || type === 'o2' || type === 'co2' || type === 'ion') && Math.random() < 0.28) {
      inside = false;
    }
    var x, y, m = CELL_META[S.kind];
    if (inside) {
      for (var tries = 0; tries < 10; tries++) {
        x = (Math.random() * 2 - 1) * (m.rx - 18);
        y = (Math.random() * 2 - 1) * (m.ry - 18);
        if (isInsideCell(x, y, 16)) break;
      }
    } else {
      var ang = Math.random() * 6.283;
      var bp = boundaryPoint(ang, 1.08 + Math.random() * 0.48);
      x = bp.x; y = bp.y;
    }
    var a = Math.random() * 6.283, sp = MOLS[type].speed * (0.7 + Math.random() * 0.6);
    return {
      type: type, x: x, y: y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      rot: Math.random() * 6.283, vr: (Math.random() - 0.5) * 2.4,
      cd: 0
    };
  }

  function syncMoleculeCount() {
    var target = S.targetCount;
    var ig = S.level === 'igcse';
    if (!ig) {
      molecules = molecules.filter(function (p) { return MOLS[p.type].ks3; });
    }
    while (molecules.length < target) molecules.push(spawnMolecule());
    if (molecules.length > target) molecules.length = target;
    valCount.textContent = String(target);
  }

  function renderKey() {
    var keys = Object.keys(MOLS).filter(function (k) { return S.level === 'igcse' || MOLS[k].ks3; });
    molKey.innerHTML = keys.map(function (k) {
      var d = MOLS[k];
      return '<div class="mk-item"><i class="mk-dot ' + d.shape + '" style="background:' + d.col + '"></i><span>' + d.name + '</span></div>';
    }).join('');
    molKey.classList.toggle('hidden', !S.showKey);
  }

  /* ═══════════════════════ SIMULATION STEP (REACTIONS & TRANSPORT) ═══════════════════════ */
  function step(dt) {
    if (S.paused) return;
    clock += dt;

    var m = CELL_META[S.kind];
    var maxX = m.rx * 1.7, maxY = m.ry * 1.7;

    // Organelle references for active biological reactions
    var mitos = [], chloros = [], ribs = [], nuc = null;
    for (var oi = 0; oi < organelles.length; oi++) {
      var o = organelles[oi];
      if (o.kind === 'mito') mitos.push(o);
      else if (o.kind === 'chloro') chloros.push(o);
      else if (o.kind === 'ribosome') ribs.push(o);
      else if (o.kind === 'nucleus') nuc = o;
    }

    for (var fi = flashes.length - 1; fi >= 0; fi--) {
      flashes[fi].life -= dt * 1.6;
      if (flashes[fi].life <= 0) flashes.splice(fi, 1);
    }
    for (var pi = 0; pi < pumps.length; pi++) {
      if (pumps[pi].flash > 0) pumps[pi].flash = Math.max(0, pumps[pi].flash - dt * 2.2);
    }

    for (var i = 0; i < molecules.length; i++) {
      var p = molecules[i];
      if (p.cd > 0) p.cd -= dt;

      // Subtle random Brownian jostle + gentle cytoplasmic streaming swirl
      if (Math.random() < 0.08) {
        var ang = Math.atan2(p.vy, p.vx) + (Math.random() - 0.5) * 1.1;
        var sp = MOLS[p.type].speed * (0.75 + Math.random() * 0.5);
        p.vx = Math.cos(ang) * sp; p.vy = Math.sin(ang) * sp;
      }

      var wasIn = isInsideCell(p.x, p.y, 4);
      // Gentle cytoplasmic streaming inside cell
      if (wasIn) {
        p.vx += (-p.y * 0.04) * dt;
        p.vy += (p.x * 0.04) * dt;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;

      var nowIn = isInsideCell(p.x, p.y, 4);

      // Membrane permeability rules!
      if (wasIn !== nowIn) {
        // Large cytoplasmic molecules & ATP stay inside the cell!
        if (p.type === 'glucose' || p.type === 'atp' || p.type === 'protein' || p.type === 'enzyme' || p.type === 'amino' || p.type === 'mrna') {
          var back = Math.atan2(-p.y, -p.x);
          var sp2 = Math.hypot(p.vx, p.vy) || 40;
          p.vx = Math.cos(back) * sp2; p.vy = Math.sin(back) * sp2;
          p.x += p.vx * dt * 2; p.y += p.vy * dt * 2;
        } else if (p.type === 'ion') {
          // Mineral ions ONLY enter via active transport pumps (never leak back out!)
          if (wasIn && !nowIn) {
            p.vx = -p.vx; p.vy = -p.vy;
            p.x += p.vx * dt * 2; p.y += p.vy * dt * 2;
          } else if (!wasIn && nowIn) {
            var pumped = false;
            for (var k = 0; k < pumps.length; k++) {
              var bp = boundaryPoint(pumps[k].ang, 1.0);
              if (Math.hypot(p.x - bp.x, p.y - bp.y) < 42) {
                pumped = true; pumps[k].flash = 1;
                flashes.push({ x: bp.x, y: bp.y, r: 16, life: 1, col: '#fde047' });
                break;
              }
            }
            if (!pumped) {
              p.vx = -p.vx; p.vy = -p.vy;
              p.x += p.vx * dt * 2; p.y += p.vy * dt * 2;
            }
          }
        }
        // Water, O2, and CO2 cross the partially permeable membrane freely (osmosis & diffusion)!
      }

      // Outer extracellular world boundary
      if (p.x < -maxX) { p.x = -maxX; p.vx = Math.abs(p.vx); }
      if (p.x > maxX)  { p.x = maxX;  p.vx = -Math.abs(p.vx); }
      if (p.y < -maxY) { p.y = -maxY; p.vy = Math.abs(p.vy); }
      if (p.y > maxY)  { p.y = maxY;  p.vy = -Math.abs(p.vy); }

      if (p.cd > 0) continue;

      // 1. Aerobic Respiration at Mitochondria (Glucose / O2 -> ATP / CO2)
      if (mitos.length && (p.type === 'glucose' || p.type === 'o2')) {
        for (var mi = 0; mi < mitos.length; mi++) {
          var mt = mitos[mi];
          if (Math.abs(p.x - mt.x) < mt.rx && Math.abs(p.y - mt.y) < mt.ry) {
            p.type = Math.random() < 0.62 ? 'atp' : 'co2';
            p.cd = 3.2;
            if (flashes.length < 18) flashes.push({ x: mt.x, y: mt.y, r: 22, life: 0.9, col: '#fde047' });
            break;
          }
        }
      }
      // 2. Photosynthesis at Chloroplasts (Plant + Light ON: CO2 / H2O -> Glucose / O2)
      else if (chloros.length && S.light && (p.type === 'co2' || p.type === 'water')) {
        for (var ci = 0; ci < chloros.length; ci++) {
          var ch = chloros[ci];
          if (Math.abs(p.x - ch.x) < ch.rx && Math.abs(p.y - ch.y) < ch.ry) {
            if (Math.random() < 0.35) {
              p.type = Math.random() < 0.55 ? 'glucose' : 'o2';
              p.cd = 3.5;
              if (flashes.length < 18) flashes.push({ x: ch.x, y: ch.y, r: 22, life: 0.9, col: '#4ade80' });
            }
            break;
          }
        }
      }
      // 3. Protein Synthesis at Ribosomes (IGCSE: Amino acid -> Protein)
      else if (S.level === 'igcse' && ribs.length && p.type === 'amino') {
        for (var ri = 0; ri < ribs.length; ri++) {
          var rb = ribs[ri];
          if (Math.abs(p.x - rb.x) < 16 && Math.abs(p.y - rb.y) < 16) {
            p.type = 'protein';
            p.cd = 5.0;
            if (flashes.length < 18) flashes.push({ x: rb.x, y: rb.y, r: 14, life: 0.8, col: '#f472b6' });
            break;
          }
        }
      }
      // 4. ATP consumed near membrane pumps or ribosomes -> recycles to keep ecosystem balanced
      else if (p.type === 'atp' && Math.random() < 0.004) {
        p.type = (S.kind === 'plant' && S.light) ? 'co2' : (Math.random() < 0.5 ? 'glucose' : 'o2');
        p.cd = 2.0;
      }
      // 5. Slow turnover of old proteins so amino acids stay replenished
      else if (p.type === 'protein' && Math.random() < 0.002) {
        p.type = 'amino'; p.cd = 2.5;
      }
      // 6. Keep mRNA originating near nucleus
      else if (p.type === 'mrna' && nuc && Math.hypot(p.x - nuc.x, p.y - nuc.y) > 210) {
        var aN = Math.random() * 6.283;
        p.x = nuc.x + Math.cos(aN) * nuc.rx;
        p.y = nuc.y + Math.sin(aN) * nuc.ry;
      }
    }
  }

  /* ═══════════════════════ RENDERER ═══════════════════════ */
  function traceCellPath(scale) {
    ctx.beginPath();
    var steps = 96;
    for (var i = 0; i <= steps; i++) {
      var a = (i / steps) * Math.PI * 2;
      var pt = boundaryPoint(a, scale);
      if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
    }
    ctx.closePath();
  }

  function drawOrganelle(o) {
    ctx.save();
    ctx.translate(o.x, o.y);
    var sel = S.selectedOrg && S.selectedOrg.id === o.id;
    var sway = Math.sin(clock * 0.9 + o.x * 0.02) * 0.03;

    if (o.kind === 'nucleus') {
      // Double nuclear envelope + pores + DNA chromatin loops
      var gr = ctx.createRadialGradient(-12, -12, 8, 0, 0, o.rx);
      gr.addColorStop(0, '#581c87'); gr.addColorStop(0.72, '#3b0764'); gr.addColorStop(1, '#2e1065');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.ellipse(0, 0, o.rx, o.ry, sway, 0, 6.283); ctx.fill();
      ctx.strokeStyle = sel ? '#fde047' : '#c084fc'; ctx.lineWidth = sel ? 4.5 : 3.2;
      ctx.setLineDash([12, 5]); ctx.stroke(); ctx.setLineDash([]);
      // DNA chromatin helices inside
      ctx.strokeStyle = 'rgba(233,213,255,0.55)'; ctx.lineWidth = 2.2;
      for (var d = 0; d < 3; d++) {
        ctx.beginPath();
        for (var t = -o.rx * 0.55; t <= o.rx * 0.55; t += 6) {
          var yy = (d - 1) * 18 + Math.sin(t * 0.12 + clock * 0.8 + d * 2) * 8;
          if (t === -o.rx * 0.55) ctx.moveTo(t, yy); else ctx.lineTo(t, yy);
        }
        ctx.stroke();
      }
      // Nucleolus
      ctx.fillStyle = 'rgba(192,132,252,0.45)';
      ctx.beginPath(); ctx.arc(10, -4, o.rx * 0.24, 0, 6.283); ctx.fill();
    } else if (o.kind === 'mito') {
      ctx.rotate((o.ang || 0) + sway);
      ctx.fillStyle = '#9a3412'; ctx.strokeStyle = sel ? '#fde047' : '#fb923c'; ctx.lineWidth = sel ? 3.8 : 2.6;
      ctx.beginPath(); ctx.ellipse(0, 0, o.rx, o.ry, 0, 0, 6.283); ctx.fill(); ctx.stroke();
      // Folded inner cristae
      ctx.strokeStyle = '#fdba74'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath();
      var nF = 5;
      for (var f = 0; f < nF; f++) {
        var fx = -o.rx * 0.65 + (f / (nF - 1)) * o.rx * 1.3;
        var dir = f % 2 === 0 ? 1 : -1;
        ctx.moveTo(fx, -o.ry * 0.58 * dir);
        ctx.lineTo(fx, o.ry * 0.42 * dir);
      }
      ctx.stroke();
    } else if (o.kind === 'chloro') {
      ctx.rotate((o.ang || 0) + sway);
      ctx.fillStyle = S.light ? '#15803d' : '#14532d';
      ctx.strokeStyle = sel ? '#fde047' : '#4ade80'; ctx.lineWidth = sel ? 3.8 : 2.6;
      ctx.beginPath(); ctx.ellipse(0, 0, o.rx, o.ry, 0, 0, 6.283); ctx.fill(); ctx.stroke();
      // Stacked green thylakoid discs (grana)
      ctx.fillStyle = S.light ? '#86efac' : '#4ade80';
      [-24, 0, 24].forEach(function (gx) {
        for (var s = -2; s <= 1; s++) {
          ctx.beginPath(); ctx.roundRect(gx - 8, s * 5.2 - 1, 16, 3.6, 2); ctx.fill();
        }
      });
    } else if (o.kind === 'vacuole') {
      var breathe = 1 + Math.sin(clock * 0.8) * 0.015;
      var vg = ctx.createRadialGradient(-20, -20, 10, 0, 0, o.rx);
      vg.addColorStop(0, 'rgba(56,189,248,0.34)'); vg.addColorStop(1, 'rgba(14,116,144,0.22)');
      ctx.fillStyle = vg; ctx.strokeStyle = sel ? '#fde047' : '#38bdf8'; ctx.lineWidth = sel ? 3.8 : 2.2;
      ctx.beginPath(); ctx.ellipse(0, 0, o.rx * breathe, o.ry * breathe, 0, 0, 6.283); ctx.fill(); ctx.stroke();
    } else if (o.kind === 'ribosome') {
      ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = sel ? '#fde047' : '#0f172a'; ctx.lineWidth = sel ? 3 : 1.5;
      ctx.beginPath(); ctx.arc(0, -3.5, 6.5, 0, 6.283); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#818cf8';
      ctx.beginPath(); ctx.arc(0, 4, 4.8, 0, 6.283); ctx.fill(); ctx.stroke();
    } else if (o.kind === 'granule') {
      ctx.fillStyle = o.col || '#fcd34d'; ctx.strokeStyle = sel ? '#fde047' : '#78350f'; ctx.lineWidth = sel ? 3.5 : 1.8;
      ctx.beginPath(); ctx.ellipse(0, 0, o.rx, o.ry, 0.2, 0, 6.283); ctx.fill(); ctx.stroke();
    } else if (o.kind === 'circdna') {
      // Tangled prokaryotic circular chromosome
      ctx.strokeStyle = sel ? '#fde047' : '#c084fc'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath();
      for (var u = 0; u <= 140; u++) {
        var th = (u / 140) * Math.PI * 2;
        var r1 = o.rx * (0.55 + 0.32 * Math.sin(th * 5 + clock * 0.4));
        var r2 = o.ry * (0.55 + 0.35 * Math.cos(th * 7 - clock * 0.3));
        var dx = Math.cos(th) * r1, dy = Math.sin(th) * r2;
        if (u === 0) ctx.moveTo(dx, dy); else ctx.lineTo(dx, dy);
      }
      ctx.closePath(); ctx.stroke();
    } else if (o.kind === 'plasmid') {
      ctx.strokeStyle = sel ? '#fde047' : '#f472b6'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, o.rx * 0.65, 0, 6.283); ctx.stroke();
    }
    ctx.restore();
  }

  function render() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = window.innerWidth, H = window.innerHeight;
    if (!W || !H) return;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    }

    // Smooth camera glide
    cam.x += (cam.tx - cam.x) * 0.12;
    cam.y += (cam.ty - cam.y) * 0.12;
    cam.z += (cam.tz - cam.z) * 0.12;
    lblZoom.textContent = cam.z.toFixed(1) + '×';

    ctx.save();
    ctx.scale(dpr, dpr);

    // Extracellular fluid background
    var bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 40, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    bg.addColorStop(0, '#0c2030'); bg.addColorStop(1, '#050d14');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // Camera transform (responsive base scale so cell fills screen cleanly)
    var baseScale = Math.min(W / 860, H / 640);
    var sc = baseScale * cam.z;
    ctx.translate(W / 2, H / 2 - 6);
    ctx.scale(sc, sc);
    ctx.translate(-cam.x, -cam.y);

    var m = CELL_META[S.kind];

    // 1. Cell wall (Plant / Fungus / Bacterium)
    if (m.wall) {
      traceCellPath(1.06);
      ctx.fillStyle = m.wall.dark; ctx.fill();
      ctx.lineWidth = 10; ctx.strokeStyle = m.wall.col; ctx.stroke();
    }

    // 2. Cytoplasm + Plasma Membrane
    traceCellPath(1.0);
    ctx.fillStyle = m.cytoCol; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = m.memCol; ctx.stroke();

    // 3. Membrane Carrier Protein Pumps (IGCSE)
    if (S.level === 'igcse') {
      for (var pi = 0; pi < pumps.length; pi++) {
        var bp = boundaryPoint(pumps[pi].ang, 1.0);
        ctx.save(); ctx.translate(bp.x, bp.y); ctx.rotate(pumps[pi].ang);
        ctx.fillStyle = pumps[pi].flash > 0 ? '#fde047' : '#d97706';
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(-9, -13, 18, 26, 5); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }

    // 4. Plant sunlight rays (when Plant + Light ON)
    if (S.kind === 'plant' && S.light) {
      ctx.save();
      var gRay = ctx.createLinearGradient(-420, -340, 120, 160);
      gRay.addColorStop(0, 'rgba(253,224,71,0.16)');
      gRay.addColorStop(1, 'rgba(253,224,71,0)');
      ctx.fillStyle = gRay;
      [-260, -80, 110].forEach(function (ox) {
        ctx.beginPath();
        ctx.moveTo(ox - 160, -340); ctx.lineTo(ox - 95, -340);
        ctx.lineTo(ox + 180, 260); ctx.lineTo(ox + 90, 260);
        ctx.closePath(); ctx.fill();
      });
      ctx.restore();
    }

    // 5. Organelles
    for (var oi = 0; oi < organelles.length; oi++) drawOrganelle(organelles[oi]);

    // 6. Reaction glow flashes (ATP bursts / photosynthesis sparks)
    for (var fi = 0; fi < flashes.length; fi++) {
      var fl = flashes[fi];
      ctx.save();
      ctx.globalAlpha = Math.max(0, fl.life * 0.55);
      ctx.fillStyle = fl.col;
      ctx.beginPath(); ctx.arc(fl.x, fl.y, fl.r * (1.4 - fl.life * 0.4), 0, 6.283); ctx.fill();
      ctx.restore();
    }

    // 7. Sprite-stamped Molecules (fast even at 2,500 molecules!)
    for (var i = 0; i < molecules.length; i++) {
      var p = molecules[i], sp = SPRITES[p.type], sz = MOLS[p.type].size;
      ctx.drawImage(sp, p.x - sz / 2, p.y - sz / 2, sz, sz);
    }

    // 8. Clean Organelle Labels (scale-invariant legible font)
    if (S.showLabels) {
      var seen = {};
      var fPx = Math.max(11, 14 / Math.sqrt(cam.z));
      ctx.font = '800 ' + fPx.toFixed(1) + 'px Barlow,Arial,sans-serif';
      ctx.textAlign = 'center';
      for (var li = 0; li < organelles.length; li++) {
        var o = organelles[li];
        // Label one of each repeated organelle unless zoomed in > 1.8x
        if (cam.z < 1.8 && seen[o.kind]) continue;
        seen[o.kind] = true;
        var ly = o.y + o.ry + fPx * 1.05;
        ctx.fillStyle = 'rgba(7,18,27,0.72)';
        var tw = ctx.measureText(o.name).width + 10;
        ctx.beginPath(); ctx.roundRect(o.x - tw / 2, ly - fPx * 0.9, tw, fPx * 1.25, 4); ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(o.name, o.x, ly);
      }
      // Label membrane / cell wall at top
      var topPt = boundaryPoint(-Math.PI / 2, m.wall ? 1.09 : 1.04);
      var bTxt = m.wall ? m.wall.name + ' + Cell membrane' : 'Cell membrane';
      var bw = ctx.measureText(bTxt).width + 12;
      ctx.fillStyle = 'rgba(7,18,27,0.78)';
      ctx.beginPath(); ctx.roundRect(topPt.x - bw / 2, topPt.y - fPx * 1.2, bw, fPx * 1.3, 4); ctx.fill();
      ctx.fillStyle = '#86efac';
      ctx.fillText(bTxt, topPt.x, topPt.y - fPx * 0.25);
    }

    ctx.restore();
  }

  /* ═══════════════════════ CAMERA FOCUS & INTERACTION ═══════════════════════ */
  function focusOn(id) {
    Array.prototype.forEach.call(focusStrip.querySelectorAll('.fchip'), function (b) {
      b.classList.toggle('on', b.dataset.focus === id);
    });
    if (id === 'whole') {
      cam.tx = 0; cam.ty = 0; cam.tz = 1.0; S.selectedOrg = null;
      infoLine.innerHTML = CELL_META[S.kind].info;
      return;
    }
    if (id === 'membrane') {
      var bp = boundaryPoint(0.15, 1.0);
      cam.tx = bp.x; cam.ty = bp.y; cam.tz = 2.9; S.selectedOrg = null;
      infoLine.innerHTML = S.level === 'igcse'
        ? '<b>Cell membrane:</b> Partially permeable — controls movement in and out (diffusion of O₂/CO₂, osmosis of water, active transport pumps using ATP).'
        : '<b>Cell membrane:</b> Controls which substances enter and leave the cell.';
      return;
    }
    for (var i = 0; i < organelles.length; i++) {
      if (organelles[i].id === id) {
        var o = organelles[i];
        S.selectedOrg = o;
        cam.tx = o.x; cam.ty = o.y;
        cam.tz = o.kind === 'ribosome' || o.kind === 'plasmid' ? 3.8 : (o.kind === 'vacuole' ? 1.6 : 2.6);
        infoLine.innerHTML = '<b>' + o.name + ':</b> ' + o.desc;
        return;
      }
    }
  }

  function screenToWorld(sx, sy) {
    var W = window.innerWidth, H = window.innerHeight;
    var baseScale = Math.min(W / 860, H / 640);
    var sc = baseScale * cam.z;
    return {
      x: (sx - W / 2) / sc + cam.x,
      y: (sy - (H / 2 - 6)) / sc + cam.y
    };
  }

  function pickOrganelle(wx, wy) {
    for (var i = organelles.length - 1; i >= 0; i--) {
      var o = organelles[i];
      var dx = wx - o.x, dy = wy - o.y;
      var rx = Math.max(o.rx, 18), ry = Math.max(o.ry, 18);
      if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1.15) return o;
    }
    return null;
  }

  // Pointer drag pan + tap-to-inspect + wheel zoom + 2-finger pinch zoom
  var pointers = new Map(), dragging = false, moved = false, lastX = 0, lastY = 0, pinchDist = 0;

  canvas.addEventListener('pointerdown', function (e) {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) {
      dragging = true; moved = false; lastX = e.clientX; lastY = e.clientY;
      canvas.classList.add('dragging');
    } else if (pointers.size === 2) {
      var arr = Array.from(pointers.values());
      pinchDist = Math.hypot(arr[0].x - arr[1].x, arr[0].y - arr[1].y);
    }
  });

  canvas.addEventListener('pointermove', function (e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      var arr = Array.from(pointers.values());
      var d = Math.hypot(arr[0].x - arr[1].x, arr[0].y - arr[1].y);
      if (pinchDist > 0) {
        cam.tz = Math.max(0.65, Math.min(5.5, cam.tz * (d / pinchDist)));
      }
      pinchDist = d; moved = true; return;
    }
    if (!dragging) return;
    var dx = e.clientX - lastX, dy = e.clientY - lastY;
    if (Math.hypot(dx, dy) > 3) moved = true;
    var W = window.innerWidth, H = window.innerHeight;
    var sc = Math.min(W / 860, H / 640) * cam.z;
    cam.tx -= dx / sc; cam.ty -= dy / sc;
    cam.x = cam.tx; cam.y = cam.ty;
    lastX = e.clientX; lastY = e.clientY;
  });

  function endPtr(e) {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchDist = 0;
    if (pointers.size === 0) {
      if (dragging && !moved) {
        var wp = screenToWorld(e.clientX, e.clientY);
        var hit = pickOrganelle(wp.x, wp.y);
        if (hit) {
          S.selectedOrg = hit;
          infoLine.innerHTML = '<b>' + hit.name + ':</b> ' + hit.desc;
        } else {
          S.selectedOrg = null;
          infoLine.innerHTML = CELL_META[S.kind].info;
        }
      }
      dragging = false; canvas.classList.remove('dragging');
    }
  }
  canvas.addEventListener('pointerup', endPtr);
  canvas.addEventListener('pointercancel', endPtr);

  canvas.addEventListener('wheel', function (e) {
    e.preventDefault();
    var factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
    var before = screenToWorld(e.clientX, e.clientY);
    cam.tz = Math.max(0.65, Math.min(5.5, cam.tz * factor));
    cam.z = cam.tz;
    var after = screenToWorld(e.clientX, e.clientY);
    cam.tx += before.x - after.x;
    cam.ty += before.y - after.y;
    cam.x = cam.tx; cam.y = cam.ty;
  }, { passive: false });

  /* ═══════════════════════ UI WIRING ═══════════════════════ */
  function switchCell() {
    hudTitle.textContent = CELL_META[S.kind].title;
    btnLight.classList.toggle('hidden', S.kind !== 'plant');
    S.selectedOrg = null;
    buildOrganelles();
    molecules = [];
    syncMoleculeCount();
    renderKey();
    focusOn('whole');
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-kind]'), function (b) {
    b.onclick = function () {
      S.kind = b.dataset.kind;
      Array.prototype.forEach.call(document.querySelectorAll('[data-kind]'), function (x) { x.classList.toggle('on', x === b); });
      switchCell();
    };
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-lvl]'), function (b) {
    b.onclick = function () {
      S.level = b.dataset.lvl;
      Array.prototype.forEach.call(document.querySelectorAll('[data-lvl]'), function (x) { x.classList.toggle('on', x === b); });
      buildOrganelles();
      syncMoleculeCount();
      renderKey();
    };
  });

  btnLight.onclick = function () {
    S.light = !S.light;
    btnLight.textContent = S.light ? '☀ Light: ON' : '🌙 Light: OFF';
    btnLight.classList.toggle('dark', !S.light);
    infoLine.innerHTML = S.light
      ? '<b>Light ON:</b> Chloroplasts absorb light for photosynthesis (making glucose + O₂) while mitochondria also respire.'
      : '<b>Light OFF (dark):</b> Photosynthesis stops in chloroplasts, but mitochondria keep respiring 24/7 using glucose + O₂.';
  };

  rngDensity.oninput = function () {
    S.targetCount = sliderToCount(+rngDensity.value);
    syncMoleculeCount();
  };

  btnPause.onclick = function () {
    S.paused = !S.paused;
    btnPause.textContent = S.paused ? '▶ Play' : '❚❚ Pause';
  };
  chkLabels.onchange = function () { S.showLabels = chkLabels.checked; };
  chkKey.onchange = function () { S.showKey = chkKey.checked; molKey.classList.toggle('hidden', !S.showKey); };

  document.getElementById('btn-zin').onclick = function () { cam.tz = Math.min(5.5, cam.tz * 1.35); };
  document.getElementById('btn-zout').onclick = function () { cam.tz = Math.max(0.65, cam.tz / 1.35); };
  document.getElementById('btn-reset').onclick = function () { focusOn('whole'); };

  S.targetCount = sliderToCount(+rngDensity.value);
  switchCell();

  /* ═══════════════════════ MAIN LOOP + LIVE FPS METER ═══════════════════════ */
  var lastT = performance.now(), frames = 0, fpsAcc = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    var dt = Math.min((now - lastT) / 1000, 0.06);
    lastT = now;
    if (document.hidden) return;
    step(dt);
    render();
    frames++;
    fpsAcc += dt;
    if (fpsAcc >= 0.45) {
      var fps = Math.round(frames / fpsAcc);
      valFps.textContent = fps + ' FPS';
      valFps.className = fps >= 45 ? '' : (fps >= 24 ? 'warn' : 'slow');
      frames = 0; fpsAcc = 0;
    }
  }
  requestAnimationFrame(loop);
})();
