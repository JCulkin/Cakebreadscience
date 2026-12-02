/* Cakebread Science — Living Cell Explorer (KS3 · Edexcel IGCSE Double Award · Deep Dive)
   Zoomable, sprite-cached moving cell model with 4 kingdoms, 3 detail tiers (KS3 / IGCSE / Deep Dive),
   exact membrane permeability (starch/proteins blocked, water channels, ATP active-transport pumps,
   O2/CO2 diffusion, full phospholipid bilayer + Rough ER + Golgi + cytoskeleton in Deep Dive),
   and 30–2,500 molecule density slider with live FPS meter. */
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
    level: 'igcse',   // 'ks3' | 'igcse' | 'beyond'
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

  /* ═══════════════════════ MOLECULES & SPRITE CACHE ═══════════════════════ */
  var MOLS = {
    water:   { name: 'Water (H₂O)',          col: '#38bdf8', ks3: true,  size: 13, speed: 60, shape: 'dot' },
    o2:      { name: 'Oxygen (O₂)',          col: '#ef4444', ks3: true,  size: 12, speed: 78, shape: 'dot' },
    co2:     { name: 'Carbon dioxide (CO₂)', col: '#94a3b8', ks3: true,  size: 13, speed: 70, shape: 'dot' },
    glucose: { name: 'Glucose',              col: '#f59e0b', ks3: true,  size: 16, speed: 40, shape: 'hex' },
    starch:  { name: 'Starch (too big)',     col: '#d97706', ks3: true,  size: 30, speed: 22, shape: 'hex' },
    atp:     { name: 'ATP (energy)',         col: '#fde047', ks3: true,  size: 15, speed: 56, shape: 'star' },
    amino:   { name: 'Amino acid',           col: '#2dd4bf', ks3: false, size: 12, speed: 48, shape: 'dot' },
    protein: { name: 'Protein',              col: '#f472b6', ks3: false, size: 20, speed: 24, shape: 'dot' },
    enzyme:  { name: 'Enzyme',               col: '#4ade80', ks3: false, size: 22, speed: 22, shape: 'dot' },
    ion:     { name: 'Mineral ion (+)',      col: '#c084fc', ks3: false, size: 14, speed: 46, shape: 'dot' },
    mrna:    { name: 'mRNA strand',          col: '#fb923c', ks3: false, size: 18, speed: 34, shape: 'dot' }
  };

  var SPRITES = {};
  function makeSprite(type) {
    var sz = 56, c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    var g = c.getContext('2d'), h = sz / 2;
    g.save(); g.translate(h, h);
    if (type === 'water') {
      g.fillStyle = '#0ea5e9'; g.strokeStyle = '#0369a1'; g.lineWidth = 2;
      g.beginPath(); g.arc(0, -2, 8.5, 0, 6.283); g.fill(); g.stroke();
      g.fillStyle = '#e0f2fe'; g.strokeStyle = '#0369a1'; g.lineWidth = 1.6;
      g.beginPath(); g.arc(-8, 6, 5.2, 0, 6.283); g.fill(); g.stroke();
      g.beginPath(); g.arc(8, 6, 5.2, 0, 6.283); g.fill(); g.stroke();
    } else if (type === 'o2') {
      g.fillStyle = '#ef4444'; g.strokeStyle = '#7f1d1d'; g.lineWidth = 2;
      g.beginPath(); g.arc(-6, 0, 7.5, 0, 6.283); g.fill(); g.stroke();
      g.beginPath(); g.arc(6, 0, 7.5, 0, 6.283); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.45)';
      g.beginPath(); g.arc(-8, -2.5, 2.2, 0, 6.283); g.arc(4, -2.5, 2.2, 0, 6.283); g.fill();
    } else if (type === 'co2') {
      g.fillStyle = '#ef4444'; g.strokeStyle = '#450a0a'; g.lineWidth = 1.8;
      g.beginPath(); g.arc(-11, 0, 6.2, 0, 6.283); g.fill(); g.stroke();
      g.beginPath(); g.arc(11, 0, 6.2, 0, 6.283); g.fill(); g.stroke();
      g.fillStyle = '#64748b'; g.strokeStyle = '#1e293b';
      g.beginPath(); g.arc(0, 0, 7.2, 0, 6.283); g.fill(); g.stroke();
    } else if (type === 'glucose') {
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
    } else if (type === 'starch') {
      // Large 3-ring linked glucose polymer (visibly too big to cross membrane!)
      [[-14, 3], [0, -5], [14, 3]].forEach(function (off) {
        g.beginPath();
        for (var j = 0; j < 6; j++) {
          var aa = j * Math.PI / 3;
          var x2 = off[0] + Math.cos(aa) * 9.5, y2 = off[1] + Math.sin(aa) * 9.5;
          if (j === 0) g.moveTo(x2, y2); else g.lineTo(x2, y2);
        }
        g.closePath();
        g.fillStyle = '#d97706'; g.fill();
        g.lineWidth = 2.2; g.strokeStyle = '#451a03'; g.stroke();
      });
    } else if (type === 'atp') {
      var gr = g.createRadialGradient(0, 0, 2, 0, 0, 22);
      gr.addColorStop(0, 'rgba(254,240,138,1)');
      gr.addColorStop(0.55, 'rgba(250,204,21,0.55)');
      gr.addColorStop(1, 'rgba(250,204,21,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 22, 0, 6.283); g.fill();
      g.beginPath();
      for (var k = 0; k < 12; k++) {
        var r = k % 2 === 0 ? 14 : 6, a2 = k * Math.PI / 6;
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
      g.strokeStyle = '#ec4899'; g.lineWidth = 5.5; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(-14, 6); g.bezierCurveTo(-15, -12, 0, -14, 2, 0); g.bezierCurveTo(4, 13, 16, 8, 14, -7); g.stroke();
      g.strokeStyle = '#fbcfe8'; g.lineWidth = 2; g.stroke();
    } else if (type === 'enzyme') {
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
      info: '<b>Animal cell:</b> Partially permeable plasma membrane (no cell wall, no chloroplasts, no permanent vacuole). Stores glycogen.'
    },
    plant: {
      title: 'Plant Cell',
      shape: 'rect', rx: 345, ry: 235, wall: { col: '#22c55e', dark: '#14532d', name: 'Cell wall (cellulose)', desc: 'Made of cellulose — gives the plant cell strength and support (freely permeable to water & small solutes).' },
      cytoCol: 'rgba(17,45,42,0.92)', memCol: '#86efac',
      info: '<b>Plant cell:</b> Cellulose cell wall, large permanent vacuole, chloroplasts (photosynthesis in light) + mitochondria (respiration 24/7).'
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
  var pumps = [];    // Orange ATP active-transport carrier proteins
  var pores = [];    // Blue water channels (aquaporins) for osmosis
  var molecules = [];
  var flashes = [];  // {x,y,r,life,col,ring}

  /* ═══════════════════════ EXACT MATCHED BOUNDARY GEOMETRY ═══════════════════════ */
  function boundaryRadius(ang, scale) {
    var m = CELL_META[S.kind], rx = m.rx * (scale || 1), ry = m.ry * (scale || 1);
    var ca = Math.cos(ang), sa = Math.sin(ang);
    if (m.shape === 'rect') {
      var p = 4.5;
      return 0.94 / Math.pow(Math.pow(Math.abs(ca / rx), p) + Math.pow(Math.abs(sa / ry), p), 1 / p);
    }
    if (m.shape === 'capsule') {
      var p2 = 3.2;
      return 0.96 / Math.pow(Math.pow(Math.abs(ca / rx), p2) + Math.pow(Math.abs(sa / ry), p2), 1 / p2);
    }
    var ellR = 1 / Math.sqrt((ca * ca) / (rx * rx) + (sa * sa) / (ry * ry));
    if (m.shape === 'blob') {
      var wobble = 1 + 0.042 * Math.sin(ang * 3 + clock * 0.45) + 0.025 * Math.cos(ang * 5 - clock * 0.3);
      return ellR * wobble;
    }
    return ellR;
  }

  function boundaryPoint(ang, scale) {
    var r = boundaryRadius(ang, scale);
    return { x: Math.cos(ang) * r, y: Math.sin(ang) * r };
  }

  function isInsideCell(x, y, margin) {
    var ang = Math.atan2(y, x);
    return Math.hypot(x, y) < boundaryRadius(ang, 1.0) - (margin || 0);
  }

  function buildOrganelles() {
    organelles = [];
    pumps = [];
    pores = [];
    var ig = S.level !== 'ks3';
    var deep = S.level === 'beyond';
    var k = S.kind;

    // Place water channels (pores) & ATP pumps cleanly around the membrane
    // Put a pump (0.14 rad) right next to a water channel (0.28 rad) so Membrane focus shows BOTH clearly!
    pumps = [{ ang: 0.14, flash: 0 }, { ang: 2.85, flash: 0 }, { ang: -1.45, flash: 0 }];
    pores = [0.29, 0.95, 1.75, 2.38, -2.55, -1.92, -0.82, -0.25].map(function (a) { return { ang: a, flash: 0 }; });

    if (k === 'animal') {
      organelles.push({ id: 'nucleus', kind: 'nucleus', name: 'Nucleus', x: -35, y: -15, rx: 76, ry: 66,
        desc: 'Contains genetic material (DNA) that controls the cell’s activities.' });
      if (deep) {
        organelles.push({ id: 'rer', kind: 'rer', name: 'Rough ER', x: -35, y: -15, rx: 108, ry: 92,
          desc: 'Beyond IGCSE — Rough endoplasmic reticulum: folded membranes studded with ribosomes that fold and transport new proteins.' });
        organelles.push({ id: 'golgi', kind: 'golgi', name: 'Golgi apparatus', x: 78, y: 112, rx: 46, ry: 28, ang: -0.3,
          desc: 'Beyond IGCSE — Modifies, packages and sorts proteins into tiny vesicles for secretion or delivery.' });
      }
      organelles.push({ id: 'mito1', kind: 'mito', name: 'Mitochondrion', x: 145, y: -85, rx: 50, ry: 25, ang: 0.35,
        desc: 'Site of aerobic respiration: glucose + oxygen → carbon dioxide + water (+ ATP energy).' });
      organelles.push({ id: 'mito2', kind: 'mito', name: 'Mitochondrion', x: -185, y: 78, rx: 48, ry: 24, ang: -0.45,
        desc: 'Site of aerobic respiration: glucose + oxygen → carbon dioxide + water (+ ATP energy).' });
      organelles.push({ id: 'mito3', kind: 'mito', name: 'Mitochondrion', x: 168, y: 72, rx: 46, ry: 23, ang: -0.22,
        desc: 'Site of aerobic respiration: glucose + oxygen → carbon dioxide + water (+ ATP energy).' });
      organelles.push({ id: 'mito4', kind: 'mito', name: 'Mitochondrion', x: -168, y: -98, rx: 44, ry: 22, ang: 0.6,
        desc: 'Site of aerobic respiration: glucose + oxygen → carbon dioxide + water (+ ATP energy).' });
      if (ig) {
        [[66,-56],[86,12],[48,82],[-112,68],[-96,-116],[12,138],[225,-12],[-235,-10]].forEach(function (pt, idx) {
          organelles.push({ id: 'rib' + idx, kind: 'ribosome', name: 'Ribosome', x: pt[0], y: pt[1], rx: 10, ry: 10,
            desc: 'Site of protein synthesis — joins amino acids into proteins using instructions from mRNA.' });
        });
        [[-120,145],[140,148],[-220,25]].forEach(function (pt, idx) {
          organelles.push({ id: 'gly' + idx, kind: 'granule', name: 'Glycogen granule', x: pt[0], y: pt[1], rx: 16, ry: 13, col: '#fcd34d',
            desc: 'Insoluble carbohydrate store in animal cells (broken back into glucose when needed).' });
        });
      }
    } else if (k === 'plant') {
      organelles.push({ id: 'vacuole', kind: 'vacuole', name: 'Permanent vacuole', x: 25, y: 12, rx: 152, ry: 102,
        desc: 'Filled with cell sap (water + dissolved solutes) — keeps the plant cell turgid and firm.' });
      organelles.push({ id: 'nucleus', kind: 'nucleus', name: 'Nucleus', x: -215, y: -62, rx: 58, ry: 50,
        desc: 'Contains DNA controlling cell activities (pushed to the edge by the large vacuole).' });
      if (deep) {
        organelles.push({ id: 'rer', kind: 'rer', name: 'Rough ER', x: -215, y: -62, rx: 80, ry: 68,
          desc: 'Beyond IGCSE — Rough endoplasmic reticulum hugging the nucleus, folding newly made proteins.' });
        organelles.push({ id: 'golgi', kind: 'golgi', name: 'Golgi apparatus', x: 82, y: -158, rx: 40, ry: 22, ang: 0.12,
          desc: 'Beyond IGCSE — Packages proteins and cell-wall polysaccharides into vesicles.' });
      }
      organelles.push({ id: 'chloro1', kind: 'chloro', name: 'Chloroplast', x: -195, y: 112, rx: 52, ry: 26, ang: 0.2,
        desc: 'Contains chlorophyll to absorb light for photosynthesis: CO₂ + water → glucose + oxygen.' });
      organelles.push({ id: 'chloro2', kind: 'chloro', name: 'Chloroplast', x: 205, y: -154, rx: 50, ry: 25, ang: -0.15,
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
        [[-150,-145],[-138,48],[125,-168],[132,165],[262,40],[-270,30]].forEach(function (pt, idx) {
          organelles.push({ id: 'rib' + idx, kind: 'ribosome', name: 'Ribosome', x: pt[0], y: pt[1], rx: 10, ry: 10,
            desc: 'Site of protein synthesis — assembles amino acids into proteins.' });
        });
        [[-265,148],[265,-125]].forEach(function (pt, idx) {
          organelles.push({ id: 'sta' + idx, kind: 'granule', name: 'Starch grain', x: pt[0], y: pt[1], rx: 17, ry: 13, col: '#fef08a',
            desc: 'Insoluble carbohydrate store made from excess glucose produced in photosynthesis.' });
        });
      }
    } else if (k === 'fungus') {
      organelles.push({ id: 'nucleus', kind: 'nucleus', name: 'Nucleus', x: -85, y: -35, rx: 64, ry: 56,
        desc: 'Eukaryotic nucleus containing DNA.' });
      if (deep) {
        organelles.push({ id: 'rer', kind: 'rer', name: 'Rough ER', x: -85, y: -35, rx: 90, ry: 78,
          desc: 'Beyond IGCSE — Rough endoplasmic reticulum folding digestive enzymes for secretion.' });
        organelles.push({ id: 'golgi', kind: 'golgi', name: 'Golgi apparatus', x: -12, y: 122, rx: 40, ry: 22, ang: 0.15,
          desc: 'Beyond IGCSE — Packages enzymes into vesicles for saprotrophic secretion.' });
      }
      organelles.push({ id: 'vacuole', kind: 'vacuole', name: 'Vacuole', x: 96, y: 26, rx: 78, ry: 62,
        desc: 'Stores water and solutes inside the yeast cell.' });
      organelles.push({ id: 'mito1', kind: 'mito', name: 'Mitochondrion', x: 90, y: -110, rx: 46, ry: 22, ang: 0.3,
        desc: 'Site of aerobic respiration (yeast can also respire anaerobically in cytoplasm to make ethanol + CO₂).' });
      organelles.push({ id: 'mito2', kind: 'mito', name: 'Mitochondrion', x: -95, y: 112, rx: 46, ry: 22, ang: -0.35,
        desc: 'Site of aerobic respiration releasing ATP energy.' });
      if (ig) {
        [[-8,-128],[42,126],[-180,32],[200,-42],[-175,-95]].forEach(function (pt, idx) {
          organelles.push({ id: 'rib' + idx, kind: 'ribosome', name: 'Ribosome', x: pt[0], y: pt[1], rx: 10, ry: 10,
            desc: 'Site of protein synthesis (including digestive enzymes secreted onto food).' });
        });
        [[-165,112],[182,102]].forEach(function (pt, idx) {
          organelles.push({ id: 'gly' + idx, kind: 'granule', name: 'Glycogen granule', x: pt[0], y: pt[1], rx: 15, ry: 12, col: '#fcd34d',
            desc: 'Fungi store carbohydrate as glycogen (like animals, not starch).' });
        });
      }
    } else {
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
    }

    var chips = [{ id: 'whole', label: 'Whole cell' }];
    var seenKinds = {};
    organelles.forEach(function (o) {
      if (seenKinds[o.kind]) return;
      seenKinds[o.kind] = true;
      chips.push({ id: o.id, label: o.name.replace(/ of DNA$/, '') });
    });
    chips.push({ id: 'membrane', label: S.level === 'beyond' ? 'Bilayer membrane' : 'Membrane' });
    focusStrip.innerHTML = chips.map(function (c, i) {
      return '<button type="button" class="fchip' + (i === 0 ? ' on' : '') + '" data-focus="' + c.id + '">' + c.label + '</button>';
    }).join('');
    Array.prototype.forEach.call(focusStrip.querySelectorAll('.fchip'), function (b) {
      b.onclick = function () { focusOn(b.dataset.focus); };
    });
  }

  /* ═══════════════════════ MOLECULE POOL ═══════════════════════ */
  function allowedTypes() {
    var base = ['water', 'water', 'water', 'o2', 'co2', 'glucose', 'atp', 'starch'];
    if (S.level !== 'ks3') base.push('amino', 'protein', 'enzyme', 'ion', 'mrna');
    return base;
  }

  function spawnMolecule(forceType) {
    var pool = allowedTypes();
    var type = forceType || pool[Math.floor(Math.random() * pool.length)];
    // Starch is ALWAYS outside (blocked large food molecule!); proteins/enzymes/glucose/ATP/amino/mRNA stay strictly inside
    var inside = true;
    if (type === 'starch') inside = false;
    else if ((type === 'water' || type === 'o2' || type === 'co2' || type === 'ion') && Math.random() < 0.34) inside = false;

    var x, y, m = CELL_META[S.kind], halfSz = MOLS[type].size * 0.5 + 8;
    if (inside) {
      var angIn = Math.random() * 6.283;
      var radIn = Math.sqrt(Math.random()) * Math.max(20, boundaryRadius(angIn, 1.0) - halfSz - 12);
      x = Math.cos(angIn) * radIn; y = Math.sin(angIn) * radIn;
    } else {
      var angOut = Math.random() * 6.283;
      var rMem = boundaryRadius(angOut, m.wall ? 1.08 : 1.02);
      var radOut = rMem + halfSz + 10 + Math.random() * 140;
      x = Math.cos(angOut) * radOut; y = Math.sin(angOut) * radOut;
    }
    var a = Math.random() * 6.283, sp = MOLS[type].speed * (0.7 + Math.random() * 0.6);
    return { type: type, x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, cd: 0 };
  }

  function syncMoleculeCount() {
    var target = S.targetCount;
    if (S.level === 'ks3') {
      molecules = molecules.filter(function (p) { return MOLS[p.type].ks3; });
    }
    while (molecules.length < target) molecules.push(spawnMolecule());
    if (molecules.length > target) molecules.length = target;
    valCount.textContent = String(target);
  }

  function renderKey() {
    var keys = Object.keys(MOLS).filter(function (k) { return S.level !== 'ks3' || MOLS[k].ks3; });
    molKey.innerHTML = keys.map(function (k) {
      var d = MOLS[k];
      return '<div class="mk-item"><i class="mk-dot ' + d.shape + '" style="background:' + d.col + '"></i><span>' + d.name + '</span></div>';
    }).join('');
    molKey.classList.toggle('hidden', !S.showKey);
  }

  /* ═══════════════════════ SIMULATION STEP (EXACT PERMEABILITY & REACTIONS) ═══════════════════════ */
  function bounceOffMembrane(p, rMem, keepInside, pad) {
    var ang = Math.atan2(p.y, p.x);
    var nx = Math.cos(ang), ny = Math.sin(ang);
    var targetR = keepInside ? (rMem - pad) : (rMem + pad);
    p.x = nx * targetR; p.y = ny * targetR;
    // Reflect radial component cleanly along exact normal
    var vn = p.vx * nx + p.vy * ny;
    if ((keepInside && vn > 0) || (!keepInside && vn < 0)) {
      p.vx -= 2 * vn * nx; p.vy -= 2 * vn * ny;
    }
  }

  function step(dt) {
    if (S.paused) return;
    clock += dt;

    var m = CELL_META[S.kind];
    var maxX = m.rx * 1.72, maxY = m.ry * 1.72;
    var detailedMem = S.level !== 'ks3';

    var mitos = [], chloros = [], ribs = [], nuc = null;
    for (var oi = 0; oi < organelles.length; oi++) {
      var o = organelles[oi];
      if (o.kind === 'mito') mitos.push(o);
      else if (o.kind === 'chloro') chloros.push(o);
      else if (o.kind === 'ribosome') ribs.push(o);
      else if (o.kind === 'nucleus') nuc = o;
    }

    for (var fi = flashes.length - 1; fi >= 0; fi--) {
      flashes[fi].life -= dt * 1.8;
      if (flashes[fi].life <= 0) flashes.splice(fi, 1);
    }
    for (var pi = 0; pi < pumps.length; pi++) if (pumps[pi].flash > 0) pumps[pi].flash = Math.max(0, pumps[pi].flash - dt * 2.2);
    for (var wi = 0; wi < pores.length; wi++) if (pores[wi].flash > 0) pores[wi].flash = Math.max(0, pores[wi].flash - dt * 2.6);

    for (var i = 0; i < molecules.length; i++) {
      var p = molecules[i];
      if (p.cd > 0) p.cd -= dt;

      if (Math.random() < 0.08) {
        var angJ = Math.atan2(p.vy, p.vx) + (Math.random() - 0.5) * 1.1;
        var sp = MOLS[p.type].speed * (0.75 + Math.random() * 0.5);
        p.vx = Math.cos(angJ) * sp; p.vy = Math.sin(angJ) * sp;
      }

      var ang0 = Math.atan2(p.y, p.x);
      var r0 = Math.hypot(p.x, p.y);
      var rMem0 = boundaryRadius(ang0, 1.0);
      var wasIn = r0 < rMem0;

      if (wasIn) {
        p.vx += (-p.y * 0.035) * dt;
        p.vy += (p.x * 0.035) * dt;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      var ang1 = Math.atan2(p.y, p.x);
      var r1 = Math.hypot(p.x, p.y);
      var rMem1 = boundaryRadius(ang1, 1.0);
      var pad = MOLS[p.type].size * 0.45 + 4;

      // Exact selective membrane permeability!
      var hittingFromInside = wasIn && (r1 > rMem1 - pad);
      var hittingFromOutside = !wasIn && (r1 < rMem1 + pad);

      if (hittingFromInside || hittingFromOutside) {
        if (p.type === 'starch') {
          // Large starch polymer is ALWAYS visibly blocked outside the membrane!
          bounceOffMembrane(p, rMem1, false, pad + 3);
          if (flashes.length < 20) flashes.push({ x: Math.cos(ang1) * rMem1, y: Math.sin(ang1) * rMem1, r: 10, life: 0.7, col: '#f59e0b', ring: true });
        } else if (p.type === 'glucose' || p.type === 'atp' || p.type === 'protein' || p.type === 'enzyme' || p.type === 'amino' || p.type === 'mrna') {
          // Large cytoplasmic molecules & ATP stay strictly inside the membrane!
          bounceOffMembrane(p, rMem1, true, pad);
        } else if (p.type === 'ion') {
          // Mineral ions blocked by bilayer EXCEPT entering through an ATP carrier protein pump!
          if (hittingFromInside) {
            bounceOffMembrane(p, rMem1, true, pad);
          } else {
            var pumped = false;
            for (var k = 0; k < pumps.length; k++) {
              var bp = boundaryPoint(pumps[k].ang, 1.0);
              if (Math.hypot(p.x - bp.x, p.y - bp.y) < 34) {
                pumped = true; pumps[k].flash = 1;
                p.x = Math.cos(pumps[k].ang) * (rMem1 - pad - 10);
                p.y = Math.sin(pumps[k].ang) * (rMem1 - pad - 10);
                p.vx = -Math.cos(pumps[k].ang) * 55; p.vy = -Math.sin(pumps[k].ang) * 55;
                if (flashes.length < 20) flashes.push({ x: bp.x, y: bp.y, r: 16, life: 1, col: '#fde047', ring: false });
                break;
              }
            }
            if (!pumped) bounceOffMembrane(p, rMem1, false, pad);
          }
        } else if (p.type === 'water' && detailedMem) {
          // In IGCSE / Deep Dive: water crosses specifically through blue Water Channels (pores)!
          var nearPore = false;
          for (var w = 0; w < pores.length; w++) {
            var wp = boundaryPoint(pores[w].ang, 1.0);
            if (Math.hypot(p.x - wp.x, p.y - wp.y) < 26) {
              nearPore = true; pores[w].flash = 0.8;
              break;
            }
          }
          if (!nearPore) bounceOffMembrane(p, rMem1, wasIn, pad);
        }
        // O2 & CO2 (tiny nonpolar gases) diffuse directly between the phospholipid tails!
      }

      if (p.x < -maxX) { p.x = -maxX; p.vx = Math.abs(p.vx); }
      if (p.x > maxX)  { p.x = maxX;  p.vx = -Math.abs(p.vx); }
      if (p.y < -maxY) { p.y = -maxY; p.vy = Math.abs(p.vy); }
      if (p.y > maxY)  { p.y = maxY;  p.vy = -Math.abs(p.vy); }

      if (p.cd > 0) continue;

      // Live Organelle Reactions
      if (mitos.length && (p.type === 'glucose' || p.type === 'o2')) {
        for (var mi = 0; mi < mitos.length; mi++) {
          var mt = mitos[mi];
          if (Math.abs(p.x - mt.x) < mt.rx && Math.abs(p.y - mt.y) < mt.ry) {
            p.type = Math.random() < 0.62 ? 'atp' : 'co2';
            p.cd = 3.2;
            if (flashes.length < 20) flashes.push({ x: mt.x, y: mt.y, r: 22, life: 0.9, col: '#fde047', ring: false });
            break;
          }
        }
      } else if (chloros.length && S.light && (p.type === 'co2' || p.type === 'water')) {
        for (var ci = 0; ci < chloros.length; ci++) {
          var ch = chloros[ci];
          if (Math.abs(p.x - ch.x) < ch.rx && Math.abs(p.y - ch.y) < ch.ry) {
            if (Math.random() < 0.35) {
              p.type = Math.random() < 0.55 ? 'glucose' : 'o2';
              p.cd = 3.5;
              if (flashes.length < 20) flashes.push({ x: ch.x, y: ch.y, r: 22, life: 0.9, col: '#4ade80', ring: false });
            }
            break;
          }
        }
      } else if (S.level !== 'ks3' && ribs.length && p.type === 'amino') {
        for (var ri = 0; ri < ribs.length; ri++) {
          var rb = ribs[ri];
          if (Math.abs(p.x - rb.x) < 16 && Math.abs(p.y - rb.y) < 16) {
            p.type = 'protein'; p.cd = 5.0;
            if (flashes.length < 20) flashes.push({ x: rb.x, y: rb.y, r: 14, life: 0.8, col: '#f472b6', ring: false });
            break;
          }
        }
      } else if (p.type === 'atp' && Math.random() < 0.004) {
        p.type = (S.kind === 'plant' && S.light) ? 'co2' : (Math.random() < 0.5 ? 'glucose' : 'o2');
        p.cd = 2.0;
      } else if (p.type === 'protein' && Math.random() < 0.002) {
        p.type = 'amino'; p.cd = 2.5;
      } else if (p.type === 'mrna' && nuc && Math.hypot(p.x - nuc.x, p.y - nuc.y) > 210) {
        var aN = Math.random() * 6.283;
        p.x = nuc.x + Math.cos(aN) * nuc.rx; p.y = nuc.y + Math.sin(aN) * nuc.ry;
      }
    }
  }

  /* ═══════════════════════ RENDERER (WITH TRUE PHOSPHOLIPID BILAYER) ═══════════════════════ */
  function traceCellPath(scale) {
    ctx.beginPath();
    var steps = 110;
    for (var i = 0; i <= steps; i++) {
      var a = (i / steps) * Math.PI * 2;
      var pt = boundaryPoint(a, scale);
      if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
    }
    ctx.closePath();
  }

  function nearEmbeddedProtein(ang) {
    for (var i = 0; i < pumps.length; i++) {
      var d = Math.abs(Math.atan2(Math.sin(ang - pumps[i].ang), Math.cos(ang - pumps[i].ang)));
      if (d < 0.055) return true;
    }
    for (var j = 0; j < pores.length; j++) {
      var d2 = Math.abs(Math.atan2(Math.sin(ang - pores[j].ang), Math.cos(ang - pores[j].ang)));
      if (d2 < 0.045) return true;
    }
    return false;
  }

  function drawMembraneAndProteins(m) {
    var deep = S.level === 'beyond';
    var ig = S.level !== 'ks3';

    // 1. Cell wall (if Plant / Fungus / Bacterium)
    if (m.wall) {
      traceCellPath(1.065);
      ctx.fillStyle = m.wall.dark; ctx.fill();
      ctx.lineWidth = 10; ctx.strokeStyle = m.wall.col; ctx.stroke();
    }

    // 2. Cytoplasm fill
    traceCellPath(1.0);
    ctx.fillStyle = m.cytoCol; ctx.fill();

    // 3. Membrane rendering by detail tier
    if (!ig) {
      // KS3: crisp clean single plasma membrane
      ctx.lineWidth = 5; ctx.strokeStyle = m.memCol; ctx.stroke();
    } else if (!deep) {
      // IGCSE: crisp double-rimmed partially permeable membrane
      ctx.lineWidth = 8.5; ctx.strokeStyle = 'rgba(14,116,144,0.45)'; ctx.stroke();
      ctx.lineWidth = 3.2; ctx.strokeStyle = m.memCol; ctx.stroke();
    } else {
      // DEEP DIVE: True Phospholipid Bilayer (hydrophobic tail core + hydrophilic phosphate head rings!)
      ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(251,191,36,0.22)'; ctx.stroke();
      traceCellPath(1.018); ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(56,189,248,0.55)'; ctx.stroke();
      traceCellPath(0.982); ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(56,189,248,0.55)'; ctx.stroke();

      // Individual phospholipid heads & wavy tails (always drawn cleanly; crispest when zoomed in!)
      var count = cam.z >= 1.5 ? 210 : 120;
      for (var i = 0; i < count; i++) {
        var a = (i / count) * Math.PI * 2;
        if (nearEmbeddedProtein(a)) continue;
        var rBase = boundaryRadius(a, 1.0);
        var ca = Math.cos(a), sa = Math.sin(a);
        var rOut = rBase + 5.8, rIn = rBase - 5.8;
        // Hydrophobic lipid tails facing inward
        ctx.strokeStyle = 'rgba(253,224,71,0.52)'; ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(ca * (rOut - 2), sa * (rOut - 2));
        ctx.lineTo(ca * (rIn + 2), sa * (rIn + 2));
        ctx.stroke();
        // Outer & inner hydrophilic phosphate heads
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.arc(ca * rOut, sa * rOut, 2.3, 0, 6.283); ctx.fill();
        ctx.beginPath(); ctx.arc(ca * rIn, sa * rIn, 2.3, 0, 6.283); ctx.fill();
      }
    }

    // 4. Embedded Water Channels (blue aquaporin pores) & ATP Carrier Pumps (IGCSE & Deep Dive)
    if (ig) {
      for (var wi = 0; wi < pores.length; wi++) {
        var wp = boundaryPoint(pores[wi].ang, 1.0);
        ctx.save(); ctx.translate(wp.x, wp.y); ctx.rotate(pores[wi].ang);
        // Channel tunnel opening + twin blue protein walls
        ctx.fillStyle = pores[wi].flash > 0 ? '#7dd3fc' : '#0284c7';
        ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.roundRect(-8, -11, 16, 6.5, 3); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(-8, 4.5, 16, 6.5, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(12,32,48,0.85)';
        ctx.fillRect(-9, -4.2, 18, 8.4);
        ctx.restore();
      }
      for (var pi = 0; pi < pumps.length; pi++) {
        var bp = boundaryPoint(pumps[pi].ang, 1.0);
        ctx.save(); ctx.translate(bp.x, bp.y); ctx.rotate(pumps[pi].ang);
        ctx.fillStyle = pumps[pi].flash > 0 ? '#fde047' : '#d97706';
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(-9.5, -13, 19, 26, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#111'; ctx.font = '900 8.5px Barlow,Arial,sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('ATP', 0, 3);
        ctx.restore();
      }
    }
  }

  function drawOrganelle(o) {
    ctx.save();
    ctx.translate(o.x, o.y);
    var sel = S.selectedOrg && S.selectedOrg.id === o.id;
    var sway = Math.sin(clock * 0.9 + o.x * 0.02) * 0.03;

    if (o.kind === 'rer') {
      // Beyond IGCSE: Rough ER folded ribbons wrapping around nucleus
      ctx.strokeStyle = sel ? '#fde047' : 'rgba(99,102,241,0.75)';
      ctx.lineWidth = 6.5; ctx.lineCap = 'round';
      for (var r = 0; r < 2; r++) {
        var scR = 0.86 + r * 0.14;
        ctx.beginPath(); ctx.ellipse(0, 0, o.rx * scR, o.ry * scR, sway, -0.7, 2.2); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, 0, o.rx * scR, o.ry * scR, sway, 2.55, 5.1); ctx.stroke();
      }
      // Studded ribosomes along Rough ER
      ctx.fillStyle = '#38bdf8';
      for (var rd = 0; rd < 14; rd++) {
        var ra = (rd / 14) * Math.PI * 2;
        if (Math.abs(ra - 2.35) < 0.25 || Math.abs(ra - 5.4) < 0.3) continue;
        ctx.beginPath(); ctx.arc(Math.cos(ra) * o.rx * 0.96, Math.sin(ra) * o.ry * 0.96, 3.2, 0, 6.283); ctx.fill();
      }
    } else if (o.kind === 'golgi') {
      // Beyond IGCSE: Curved Golgi stacks + budding transport vesicles
      ctx.rotate((o.ang || 0) + sway);
      ctx.strokeStyle = sel ? '#fde047' : '#f472b6'; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
      [-12, -4, 4, 12].forEach(function (gy, idx) {
        var w = o.rx * (0.95 - Math.abs(idx - 1.5) * 0.14);
        ctx.beginPath(); ctx.moveTo(-w, gy + 4); ctx.quadraticCurveTo(0, gy - 8, w, gy + 4); ctx.stroke();
      });
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath(); ctx.arc(o.rx * 0.92, -6 + Math.sin(clock * 2) * 3, 4.5, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.arc(-o.rx * 0.88, 10 + Math.cos(clock * 2) * 3, 4, 0, 6.283); ctx.fill();
    } else if (o.kind === 'nucleus') {
      var gr = ctx.createRadialGradient(-12, -12, 8, 0, 0, o.rx);
      gr.addColorStop(0, '#581c87'); gr.addColorStop(0.72, '#3b0764'); gr.addColorStop(1, '#2e1065');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.ellipse(0, 0, o.rx, o.ry, sway, 0, 6.283); ctx.fill();
      ctx.strokeStyle = sel ? '#fde047' : '#c084fc'; ctx.lineWidth = sel ? 4.5 : 3.2;
      ctx.setLineDash([12, 5]); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(233,213,255,0.55)'; ctx.lineWidth = 2.2;
      for (var d = 0; d < 3; d++) {
        ctx.beginPath();
        for (var t = -o.rx * 0.55; t <= o.rx * 0.55; t += 6) {
          var yy = (d - 1) * 18 + Math.sin(t * 0.12 + clock * 0.8 + d * 2) * 8;
          if (t === -o.rx * 0.55) ctx.moveTo(t, yy); else ctx.lineTo(t, yy);
        }
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(192,132,252,0.45)';
      ctx.beginPath(); ctx.arc(10, -4, o.rx * 0.24, 0, 6.283); ctx.fill();
    } else if (o.kind === 'mito') {
      ctx.rotate((o.ang || 0) + sway);
      ctx.fillStyle = '#9a3412'; ctx.strokeStyle = sel ? '#fde047' : '#fb923c'; ctx.lineWidth = sel ? 3.8 : 2.6;
      ctx.beginPath(); ctx.ellipse(0, 0, o.rx, o.ry, 0, 0, 6.283); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#fdba74'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath();
      for (var f = 0; f < 5; f++) {
        var fx = -o.rx * 0.65 + (f / 4) * o.rx * 1.3, dir = f % 2 === 0 ? 1 : -1;
        ctx.moveTo(fx, -o.ry * 0.58 * dir); ctx.lineTo(fx, o.ry * 0.42 * dir);
      }
      ctx.stroke();
    } else if (o.kind === 'chloro') {
      ctx.rotate((o.ang || 0) + sway);
      ctx.fillStyle = S.light ? '#15803d' : '#14532d';
      ctx.strokeStyle = sel ? '#fde047' : '#4ade80'; ctx.lineWidth = sel ? 3.8 : 2.6;
      ctx.beginPath(); ctx.ellipse(0, 0, o.rx, o.ry, 0, 0, 6.283); ctx.fill(); ctx.stroke();
      ctx.fillStyle = S.light ? '#86efac' : '#4ade80';
      [-24, 0, 24].forEach(function (gx) {
        for (var s = -2; s <= 1; s++) { ctx.beginPath(); ctx.roundRect(gx - 8, s * 5.2 - 1, 16, 3.6, 2); ctx.fill(); }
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

    cam.x += (cam.tx - cam.x) * 0.12;
    cam.y += (cam.ty - cam.y) * 0.12;
    cam.z += (cam.tz - cam.z) * 0.12;
    lblZoom.textContent = cam.z.toFixed(1) + '×';

    ctx.save(); ctx.scale(dpr, dpr);

    var bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 40, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    bg.addColorStop(0, '#0c2030'); bg.addColorStop(1, '#050d14');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    var baseScale = Math.min(W / 860, H / 640);
    var sc = baseScale * cam.z;
    ctx.translate(W / 2, H / 2 - 6);
    ctx.scale(sc, sc);
    ctx.translate(-cam.x, -cam.y);

    var m = CELL_META[S.kind];

    // 1. Cell wall + cytoplasm + plasma membrane / phospholipid bilayer + pores + pumps
    drawMembraneAndProteins(m);

    // 2. Deep Dive cytoskeleton filaments inside cytoplasm
    if (S.level === 'beyond' && S.kind !== 'bacterium') {
      ctx.save();
      traceCellPath(0.97); ctx.clip();
      ctx.strokeStyle = 'rgba(148,163,184,0.12)'; ctx.lineWidth = 1.6;
      [[-280,-120,260,160],[-240,140,280,-110],[-120,-210,140,210],[180,-190,-160,190]].forEach(function (ln) {
        ctx.beginPath(); ctx.moveTo(ln[0], ln[1]); ctx.quadraticCurveTo(0, 0, ln[2], ln[3]); ctx.stroke();
      });
      ctx.restore();
    }

    // 3. Plant sunlight rays
    if (S.kind === 'plant' && S.light) {
      ctx.save();
      var gRay = ctx.createLinearGradient(-420, -340, 120, 160);
      gRay.addColorStop(0, 'rgba(253,224,71,0.16)'); gRay.addColorStop(1, 'rgba(253,224,71,0)');
      ctx.fillStyle = gRay;
      [-260, -80, 110].forEach(function (ox) {
        ctx.beginPath();
        ctx.moveTo(ox - 160, -340); ctx.lineTo(ox - 95, -340);
        ctx.lineTo(ox + 180, 260); ctx.lineTo(ox + 90, 260);
        ctx.closePath(); ctx.fill();
      });
      ctx.restore();
    }

    // 4. Organelles (draw Rough ER underneath Nucleus cleanly)
    for (var oi = 0; oi < organelles.length; oi++) if (organelles[oi].kind === 'rer') drawOrganelle(organelles[oi]);
    for (var oi2 = 0; oi2 < organelles.length; oi2++) if (organelles[oi2].kind !== 'rer') drawOrganelle(organelles[oi2]);

    // 5. Reaction glows & blocked-molecule bounce ripples
    for (var fi = 0; fi < flashes.length; fi++) {
      var fl = flashes[fi];
      ctx.save();
      ctx.globalAlpha = Math.max(0, fl.life * 0.65);
      if (fl.ring) {
        ctx.strokeStyle = fl.col; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(fl.x, fl.y, fl.r * (1.8 - fl.life), 0, 6.283); ctx.stroke();
      } else {
        ctx.fillStyle = fl.col;
        ctx.beginPath(); ctx.arc(fl.x, fl.y, fl.r * (1.4 - fl.life * 0.4), 0, 6.283); ctx.fill();
      }
      ctx.restore();
    }

    // 6. Sprite-stamped Molecules
    for (var i = 0; i < molecules.length; i++) {
      var p = molecules[i], sp = SPRITES[p.type], sz = MOLS[p.type].size;
      ctx.drawImage(sp, p.x - sz / 2, p.y - sz / 2, sz, sz);
    }

    // 7. Organelle & Membrane Labels
    if (S.showLabels) {
      var seen = {};
      var fPx = Math.max(9.5, 14 / Math.sqrt(cam.z));
      ctx.font = '800 ' + fPx.toFixed(1) + 'px Barlow,Arial,sans-serif';
      ctx.textAlign = 'center';
      for (var li = 0; li < organelles.length; li++) {
        var o = organelles[li];
        if (cam.z < 1.8 && seen[o.kind]) continue;
        seen[o.kind] = true;
        var ly = o.y + o.ry + fPx * 1.05;
        ctx.fillStyle = 'rgba(7,18,27,0.74)';
        var tw = ctx.measureText(o.name).width + 10;
        ctx.beginPath(); ctx.roundRect(o.x - tw / 2, ly - fPx * 0.9, tw, fPx * 1.25, 4); ctx.fill();
        ctx.fillStyle = (o.kind === 'rer' || o.kind === 'golgi') ? '#e9d5ff' : '#f8fafc';
        ctx.fillText(o.name, o.x, ly);
      }
      var topPt = boundaryPoint(-Math.PI / 2, m.wall ? 1.09 : 1.05);
      var memTxt = S.level === 'beyond' ? 'Phospholipid bilayer membrane' : 'Partially permeable membrane';
      var bTxt = m.wall ? m.wall.name + ' + ' + memTxt : memTxt;
      var bw = ctx.measureText(bTxt).width + 12;
      ctx.fillStyle = 'rgba(7,18,27,0.8)';
      ctx.beginPath(); ctx.roundRect(topPt.x - bw / 2, topPt.y - fPx * 1.2, bw, fPx * 1.3, 4); ctx.fill();
      ctx.fillStyle = '#86efac';
      ctx.fillText(bTxt, topPt.x, topPt.y - fPx * 0.25);

      // Zoomed-in membrane callouts for Water Channel & ATP Pump!
      if (S.level !== 'ks3' && cam.z >= 2.0) {
        var pPt = boundaryPoint(pumps[0].ang, 1.07);
        var wPt = boundaryPoint(pores[0].ang, 1.07);
        ctx.fillStyle = 'rgba(7,18,27,0.82)';
        var pw = ctx.measureText('ATP carrier pump').width + 8;
        ctx.beginPath(); ctx.roundRect(pPt.x - pw / 2, pPt.y - fPx, pw, fPx * 1.2, 4); ctx.fill();
        ctx.fillStyle = '#fde047'; ctx.fillText('ATP carrier pump', pPt.x, pPt.y - fPx * 0.15);
        var ww = ctx.measureText('Water channel').width + 8;
        ctx.beginPath(); ctx.roundRect(wPt.x - ww / 2, wPt.y - fPx, ww, fPx * 1.2, 4); ctx.fill();
        ctx.fillStyle = '#7dd3fc'; ctx.fillText('Water channel', wPt.x, wPt.y - fPx * 0.15);
      }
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
      var bp = boundaryPoint(0.21, 1.0);
      cam.tx = bp.x; cam.ty = bp.y; cam.tz = S.level === 'beyond' ? 3.9 : 3.1; S.selectedOrg = null;
      infoLine.innerHTML = S.level === 'beyond'
        ? '<b>Phospholipid bilayer (Deep Dive):</b> Hydrophilic phosphate heads + hydrophobic tails block starch & ions; O₂/CO₂ slip between tails, water uses blue channels, ions enter via ATP pumps.'
        : (S.level === 'igcse'
          ? '<b>Partially permeable membrane:</b> Large starch bounces off; O₂/CO₂ diffuse freely; water crosses blue channels (osmosis); mineral ions enter via orange ATP pumps.'
          : '<b>Cell membrane:</b> Partially permeable — small molecules (water, O₂, CO₂) cross in and out while large starch molecules bounce off.');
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
    var sc = Math.min(W / 860, H / 640) * cam.z;
    return { x: (sx - W / 2) / sc + cam.x, y: (sy - (H / 2 - 6)) / sc + cam.y };
  }

  function pickOrganelle(wx, wy) {
    // Check smaller organelles first (so Nucleus wins over Rough ER wrapping it)
    var sorted = organelles.slice().sort(function (a, b) { return (a.rx * a.ry) - (b.rx * b.ry); });
    for (var i = 0; i < sorted.length; i++) {
      var o = sorted[i], dx = wx - o.x, dy = wy - o.y;
      var rx = Math.max(o.rx, 18), ry = Math.max(o.ry, 18);
      if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1.15) return o;
    }
    return null;
  }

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
      if (pinchDist > 0) cam.tz = Math.max(0.65, Math.min(5.5, cam.tz * (d / pinchDist)));
      pinchDist = d; moved = true; return;
    }
    if (!dragging) return;
    var dx = e.clientX - lastX, dy = e.clientY - lastY;
    if (Math.hypot(dx, dy) > 3) moved = true;
    var sc = Math.min(window.innerWidth / 860, window.innerHeight / 640) * cam.z;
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
        if (hit) { S.selectedOrg = hit; infoLine.innerHTML = '<b>' + hit.name + ':</b> ' + hit.desc; }
        else { S.selectedOrg = null; infoLine.innerHTML = CELL_META[S.kind].info; }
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
    cam.tx += before.x - after.x; cam.ty += before.y - after.y;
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
      if (S.level === 'beyond') {
        infoLine.innerHTML = '<b>Deep Dive (Beyond IGCSE):</b> Zoom into the <b>Bilayer membrane</b> to see phospholipids, water channels &amp; ATP pumps, plus Rough ER, Golgi apparatus &amp; cytoskeleton.';
      } else {
        infoLine.innerHTML = CELL_META[S.kind].info;
      }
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

  rngDensity.oninput = function () { S.targetCount = sliderToCount(+rngDensity.value); syncMoleculeCount(); };
  btnPause.onclick = function () { S.paused = !S.paused; btnPause.textContent = S.paused ? '▶ Play' : '❚❚ Pause'; };
  chkLabels.onchange = function () { S.showLabels = chkLabels.checked; };
  chkKey.onchange = function () { S.showKey = chkKey.checked; molKey.classList.toggle('hidden', !S.showKey); };

  document.getElementById('btn-zin').onclick = function () { cam.tz = Math.min(5.5, cam.tz * 1.35); };
  document.getElementById('btn-zout').onclick = function () { cam.tz = Math.max(0.65, cam.tz / 1.35); };
  document.getElementById('btn-reset').onclick = function () { focusOn('whole'); };

  S.targetCount = sliderToCount(+rngDensity.value);
  switchCell();

  var lastT = performance.now(), frames = 0, fpsAcc = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    var dt = Math.min((now - lastT) / 1000, 0.06);
    lastT = now;
    if (document.hidden) return;
    step(dt);
    render();
    frames++; fpsAcc += dt;
    if (fpsAcc >= 0.45) {
      var fps = Math.round(frames / fpsAcc);
      valFps.textContent = fps + ' FPS';
      valFps.className = fps >= 45 ? '' : (fps >= 24 ? 'warn' : 'slow');
      frames = 0; fpsAcc = 0;
    }
  }
  requestAnimationFrame(loop);
})();
