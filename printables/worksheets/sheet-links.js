/* Screen-only tools for printable science worksheets, mark schemes and topic booklets:
 * 1. "Print" and "Save PDF" buttons in the dark Cakebread Science bar at the top of the page
 *    (drawn by /js/home-link.js; hidden when printing);
 * 2. cross-layer Flashcards, Practice, Revision notes and booklet / worksheet links in .screen-links,
 *    which css/print-sheet.css hides completely on @media print.
 *    Draft Revision notes links appear on staging/localhost for teacher review and stay hidden on live
 *    cakebreadscience.com until their studentStatus is checked (preventing live 404s).
 * Zero print footprint and no change to the sheet HTML (review fingerprints unaffected). */
(function () {
  var bar = document.querySelector('.screen-links');
  if (!bar) return;
  var m = location.pathname.match(/\/printables\/worksheets\/(biology|chemistry|physics)\/(ks[34])\/([^/]+)\.html$/i);
  var bm = !m && location.pathname.match(/\/printables\/booklets\/(biology|chemistry|physics)\/([^/]+)\.html$/i);
  if (!m && !bm) return;

  var isLiveHost = /^(www\.)?cakebreadscience\.com$/i.test(location.hostname);

  /* ---- 1. Print and Save PDF in the top bar ---- */
  var old = bar.querySelectorAll('a[href^="javascript:window.print"]');
  for (var o = 0; o < old.length; o++) old[o].parentNode.removeChild(old[o]);

  var stEl = document.createElement('style');
  stEl.textContent = '@media print{.cbs-print-toast{display:none!important}}';
  (document.head || document.documentElement).appendChild(stEl);
  window.addEventListener('beforeprint', function () {
    var ts = document.querySelectorAll('.cbs-print-toast');
    for (var i = 0; i < ts.length; i++) if (ts[i].parentNode) ts[i].parentNode.removeChild(ts[i]);
  });

  var toast = function (msg) {
    var t = document.createElement('div');
    t.className = 'cbs-print-toast';
    t.textContent = msg;
    t.style.cssText = 'position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:9999;background:#111;color:#eeeae0;font:700 14px Barlow,Arial,sans-serif;padding:10px 16px;border-radius:6px;border-left:4px solid #00a03a;box-shadow:0 4px 14px rgba(0,0,0,.25)';
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 4500);
  };
  var mkBtn = function (label, solid) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.style.cssText = 'font:700 13px/1 Barlow,Arial,sans-serif;border-radius:999px;padding:6px 14px;cursor:pointer;white-space:nowrap;' +
      (solid ? 'background:#eeeae0;color:#111;border:1.5px solid #eeeae0' : 'background:transparent;color:#eeeae0;border:1.5px solid #888');
    return b;
  };
  var printBtn = mkBtn('Print', true);
  printBtn.title = 'Print this sheet (A4)';
  printBtn.onclick = function () { window.print(); };
  var pdfBtn = mkBtn('Save PDF', false);
  pdfBtn.title = 'Download as a PDF';
  pdfBtn.onclick = function () {
    toast('Choose "Save as PDF" as the printer, then press Save.');
    setTimeout(function () { window.print(); }, 350);
  };

  var placeButtons = function () {
    var top = document.querySelector('.cbs-home-bar') || document.querySelector('.cbs-sitebar');
    if (!top) return false;
    var grp = document.createElement('span');
    grp.className = 'cbs-print-tools';
    grp.style.cssText = 'margin-left:auto;display:inline-flex;gap:8px;align-items:center';
    grp.appendChild(printBtn);
    grp.appendChild(pdfBtn);
    var home = top.querySelector('.homebtn');
    if (home) { home.style.marginLeft = '0'; top.insertBefore(grp, home); } else top.appendChild(grp);
    return true;
  };
  if (!placeButtons()) {
    var grp2 = document.createElement('span');
    grp2.style.cssText = 'margin-left:auto;display:inline-flex;gap:8px';
    printBtn.style.cssText += ';background:#111;color:#fff;border-color:#111';
    pdfBtn.style.cssText += ';color:#111;border-color:#111';
    grp2.appendChild(printBtn); grp2.appendChild(pdfBtn);
    bar.appendChild(grp2);
  }

  /* ---- 2. Cross-layer links ---- */
  var LIVE_NOTES = {
    'biology/1a': 1, 'biology/1b': 1, 'biology/2a': 1, 'biology/2b': 1, 'biology/2c': 1, 'biology/2f': 1,
    'chemistry/1f': 1, 'chemistry/1g': 1,
    'physics/8b': 1, 'physics/8c': 1
  };
  var noteAllowed = function (href) {
    if (!isLiveHost) return true;
    var lm = String(href || '').match(/^\/lessons\/([^/]+\/[^/]+)\/?$/);
    return lm ? !!LIVE_NOTES[lm[1]] : true;
  };

  var subj = (m ? m[1] : bm[1]).toLowerCase();
  var stem = (m ? m[3] : bm[2]).replace(/_ms$/i, '').replace(/_sa$/i, '');

  var BOOKLET_MAP = {
    'biology/living-organisms':                    { subs: ['B1a','B1b'], lessons: [{ href:'/lessons/biology/1a/', text:'Notes (1a)' }, { href:'/lessons/biology/1b/', text:'Notes (1b)' }], extra: [{ href:'/printables/worksheets/biology/ks4/1_living_organisms.html', text:'Worksheets (1)' }, { href:'/printables/booklets/biology-6-markers/#organisms', text:'6-Markers' }] },
    'biology/cells-molecules-transport':           { subs: ['B2a','B2b','B2c','B2d'], lessons: [{ href:'/lessons/biology/2b/', text:'Notes (2b)' }, { href:'/lessons/biology/2c/', text:'Notes (2c)' }, { href:'/lessons/biology/2d/', text:'Notes (2d)' }], extra: [{ href:'/printables/worksheets/biology/ks4/2d_diffusion_osmosis.html', text:'Worksheets (2ab–2d)' }, { href:'/printables/booklets/biology-6-markers/#physiology', text:'6-Markers' }] },
    'biology/nutrition-and-respiration':           { subs: ['B2e','B2f'], lessons: [{ href:'/lessons/biology/2e1/', text:'Notes (2e1)' }, { href:'/lessons/biology/2e2/', text:'Notes (2e2)' }, { href:'/lessons/biology/2f/', text:'Notes (2f)' }], extra: [{ href:'/printables/worksheets/biology/ks4/2f_respiration.html', text:'Worksheets (2e–2f)' }, { href:'/printables/booklets/biology-6-markers/#physiology', text:'6-Markers' }] },
    'biology/gas-exchange-transport-coordination': { subs: ['B2g','B2h','B2i','B2j'], lessons: [{ href:'/lessons/biology/2g/', text:'Notes (2g)' }, { href:'/lessons/biology/2h2/', text:'Notes (2h2)' }, { href:'/lessons/biology/2j2/', text:'Notes (2j2)' }], extra: [{ href:'/printables/worksheets/biology/ks4/2_review.html', text:'Worksheets (2g–2j)' }, { href:'/printables/booklets/biology-6-markers/#physiology', text:'6-Markers' }] },
    'biology/reproduction-and-inheritance':        { subs: ['B3a','B3b'], lessons: [{ href:'/lessons/biology/3a1/', text:'Notes (3a)' }, { href:'/lessons/biology/3b1/', text:'Notes (3b1)' }], extra: [{ href:'/printables/worksheets/biology/ks4/3_review.html', text:'Worksheets (3)' }, { href:'/printables/booklets/biology-6-markers/#inheritance', text:'6-Markers' }] },
    'biology/ecology-and-biological-resources':    { subs: ['B4a','B4b','B4c','B4d','B5a','B5b','B5c'], lessons: [{ href:'/lessons/biology/4a/', text:'Notes (4a)' }, { href:'/lessons/biology/5a/', text:'Notes (5a)' }], extra: [{ href:'/printables/worksheets/biology/ks4/4_review.html', text:'Worksheets (4–5)' }, { href:'/printables/booklets/biology-6-markers/#ecology', text:'6-Markers' }] },

    'chemistry/states-atoms-periodic-table':       { subs: ['C1a','C1b','C1c','C1d'], lessons: [{ href:'/lessons/chemistry/1a/', text:'Notes (1a)' }, { href:'/lessons/chemistry/1c/', text:'Notes (1c)' }, { href:'/lessons/chemistry/1d/', text:'Notes (1d)' }], extra: [{ href:'/printables/worksheets/chemistry/ks4/1_review.html', text:'Worksheets (1a–1d)' }, { href:'/printables/booklets/chemistry-6-markers/#principles', text:'6-Markers' }] },
    'chemistry/formulae-equations-moles':          { subs: ['C1e'], lesson: '/lessons/chemistry/1e/', extra: [{ href:'/printables/worksheets/chemistry/ks4/1e2_moles_1.html', text:'Worksheets (1e1–5)' }, { href:'/printables/booklets/chemistry-6-markers/#principles', text:'6-Markers' }] },
    'chemistry/ionic-covalent-bonding':            { subs: ['C1f','C1g'], lessons: [{ href:'/lessons/chemistry/1f/', text:'Notes (1f)' }, { href:'/lessons/chemistry/1g/', text:'Notes (1g)' }], extra: [{ href:'/printables/worksheets/chemistry/ks4/1fg1_bonding_electrons_charge.html', text:'Worksheets (1fg1–2)' }, { href:'/printables/booklets/chemistry-6-markers/#principles', text:'6-Markers' }] },
    'chemistry/inorganic-chemistry':               { subs: ['C2a','C2b','C2c','C2d','C2e','C2f','C2g'], lessons: [{ href:'/lessons/chemistry/2b/', text:'Notes (2b)' }, { href:'/lessons/chemistry/2d/', text:'Notes (2d)' }, { href:'/lessons/chemistry/2g/', text:'Notes (2g)' }], extra: [{ href:'/printables/worksheets/chemistry/ks4/2_review.html', text:'Worksheets (2a–2g)' }, { href:'/printables/booklets/chemistry-6-markers/#inorganic', text:'6-Markers' }] },
    'chemistry/physical-chemistry':                { subs: ['C3a','C3b','C3c'], lessons: [{ href:'/lessons/chemistry/3a/', text:'Notes (3a)' }, { href:'/lessons/chemistry/3b/', text:'Notes (3b)' }], extra: [{ href:'/printables/worksheets/chemistry/ks4/3_review.html', text:'Worksheets (3a–3c)' }, { href:'/printables/booklets/chemistry-6-markers/#physical', text:'6-Markers' }] },
    'chemistry/organic-chemistry':                 { subs: ['C4a','C4b','C4c','C4d','C4e'], lessons: [{ href:'/lessons/chemistry/4b/', text:'Notes (4b)' }, { href:'/lessons/chemistry/4c/', text:'Notes (4c)' }], extra: [{ href:'/printables/worksheets/chemistry/ks4/4_review.html', text:'Worksheets (4a–4e)' }, { href:'/printables/booklets/chemistry-6-markers/#organic', text:'6-Markers' }] },

    'physics/forces-and-motion':                   { subs: ['P1b','P1c'], lessons: [{ href:'/lessons/physics/1b/', text:'Notes (1b)' }, { href:'/lessons/physics/1c1/', text:'Notes (1c1)' }, { href:'/lessons/physics/1c2/', text:'Notes (1c2)' }], extra: [{ href:'/printables/worksheets/physics/ks4/1_review.html', text:'Worksheets (1)' }, { href:'/interactive/physics-equations/', text:'Equations' }, { href:'/interactive/physics-long-answer/#forces', text:'6-Markers' }] },
    'physics/electricity':                         { subs: ['P2b','P2c'], lessons: [{ href:'/lessons/physics/2b/', text:'Notes (2b)' }, { href:'/lessons/physics/2c1/', text:'Notes (2c1)' }], extra: [{ href:'/printables/worksheets/physics/ks4/2_review.html', text:'Worksheets (2)' }, { href:'/interactive/dc-circuits/', text:'DC Circuits Lab' }, { href:'/interactive/physics-long-answer/#electricity', text:'6-Markers' }] },
    'physics/waves':                               { subs: ['P3b','P3c','P3d'], lessons: [{ href:'/lessons/physics/3b/', text:'Notes (3b)' }, { href:'/lessons/physics/3c/', text:'Notes (3c)' }, { href:'/lessons/physics/3d/', text:'Notes (3d)' }], extra: [{ href:'/printables/worksheets/physics/ks4/3_review.html', text:'Worksheets (3)' }, { href:'/interactive/optics-lab/', text:'Optics Lab' }, { href:'/interactive/physics-long-answer/#waves', text:'6-Markers' }] },
    'physics/energy':                              { subs: ['P4b','P4c'], lessons: [{ href:'/lessons/physics/4b1/', text:'Notes (4b1)' }, { href:'/lessons/physics/4c/', text:'Notes (4c)' }], extra: [{ href:'/printables/worksheets/physics/ks4/4_review.html', text:'Worksheets (4)' }, { href:'/interactive/physics-long-answer/#energy', text:'6-Markers' }] },
    'physics/solids-liquids-gases':                { subs: ['P5b','P5c'], lessons: [{ href:'/lessons/physics/5b/', text:'Notes (5b)' }, { href:'/lessons/physics/5c/', text:'Notes (5c)' }], extra: [{ href:'/printables/worksheets/physics/ks4/5_review.html', text:'Worksheets (5)' }, { href:'/interactive/physics-long-answer/#slg', text:'6-Markers' }] },
    'physics/magnetism-and-electromagnetism':      { subs: ['P6b','P6c','P6d'], lessons: [{ href:'/lessons/physics/6b/', text:'Notes (6b)' }, { href:'/lessons/physics/6c/', text:'Notes (6c)' }], extra: [{ href:'/printables/worksheets/physics/ks4/6_review.html', text:'Worksheets (6)' }, { href:'/interactive/physics-long-answer/#magnetism', text:'6-Markers' }] },
    'physics/radioactivity-and-nuclear':           { subs: ['P7b','P7c'], lessons: [{ href:'/lessons/physics/7b1/', text:'Notes (7b1)' }, { href:'/lessons/physics/7c/', text:'Notes (7c)' }], extra: [{ href:'/printables/worksheets/physics/ks4/7_review.html', text:'Worksheets (7)' }, { href:'/interactive/radioactivity-lab/', text:'Radioactivity Lab' }, { href:'/interactive/physics-long-answer/#radioactivity', text:'6-Markers' }] },
    'physics/astrophysics':                        { subs: ['P8b','P8c'], lessons: [{ href:'/lessons/physics/8b/', text:'Notes (8b)' }, { href:'/lessons/physics/8c/', text:'Notes (8c)' }], extra: [{ href:'/printables/worksheets/physics/ks4/8_review.html', text:'Worksheets (8)' }, { href:'/interactive/physics-long-answer/#astro', text:'6-Markers' }] }
  };

  var MAP = {
    'biology/1_living_organisms':                { subs:['B1a','B1b'], lessons:[{href:'/lessons/biology/1a/',text:'Notes (1a)'},{href:'/lessons/biology/1b/',text:'Notes (1b)'}], booklet:'/printables/booklets/biology/living-organisms.html' },
    'biology/1b_classifying_organisms':          { subs:['B1b'], lesson:'/lessons/biology/1b/', booklet:'/printables/booklets/biology/living-organisms.html' },
    'biology/2ab_cells_organisation':            { subs:['B2a','B2b'], lessons:[{href:'/lessons/biology/2a/',text:'Notes (2a)'},{href:'/lessons/biology/2b/',text:'Notes (2b)'}], booklet:'/printables/booklets/biology/cells-molecules-transport.html' },
    'biology/2c_molecules_enzymes':              { subs:['B2c'], lesson:'/lessons/biology/2c/', booklet:'/printables/booklets/biology/cells-molecules-transport.html' },
    'biology/2c1_molecules_food_tests':          { subs:['B2c'], lesson:'/lessons/biology/2c/', booklet:'/printables/booklets/biology/cells-molecules-transport.html' },
    'biology/2c2_enzymes':                       { subs:['B2c'], lesson:'/lessons/biology/2c/', booklet:'/printables/booklets/biology/cells-molecules-transport.html' },
    'biology/2d_diffusion_osmosis':              { subs:['B2d'], lesson:'/lessons/biology/2d/', booklet:'/printables/booklets/biology/cells-molecules-transport.html' },
    'biology/2e_nutrition_photosynthesis':       { subs:['B2e'], lessons:[{href:'/lessons/biology/2e1/',text:'Notes (2e1)'},{href:'/lessons/biology/2e2/',text:'Notes (2e2)'}], booklet:'/printables/booklets/biology/nutrition-and-respiration.html' },
    'biology/2e1_photosynthesis_plants':         { subs:['B2e'], lesson:'/lessons/biology/2e1/', booklet:'/printables/booklets/biology/nutrition-and-respiration.html', extra:[{href:'/interactive/photosynthesis-lab/',text:'Photosynthesis Lab'}] },
    'biology/2e2_human_nutrition':               { subs:['B2e'], lesson:'/lessons/biology/2e2/', booklet:'/printables/booklets/biology/nutrition-and-respiration.html' },
    'biology/2f_respiration':                    { subs:['B2f'], lesson:'/lessons/biology/2f/', booklet:'/printables/booklets/biology/nutrition-and-respiration.html' },
    'biology/2g_gas_exchange':                   { subs:['B2g'], lesson:'/lessons/biology/2g/', booklet:'/printables/booklets/biology/gas-exchange-transport-coordination.html', extra:[{href:'/interactive/breathing-heart/',text:'Breathing & Heart Lab'}] },
    'biology/2gh_gas_exchange_transport':        { subs:['B2g','B2h'], lesson:'/lessons/biology/2g/', booklet:'/printables/booklets/biology/gas-exchange-transport-coordination.html' },
    'biology/2h1_transport_plants':              { subs:['B2h'], lesson:'/lessons/biology/2h1/', booklet:'/printables/booklets/biology/gas-exchange-transport-coordination.html' },
    'biology/2h2_transport_humans':              { subs:['B2h'], lesson:'/lessons/biology/2h2/', booklet:'/printables/booklets/biology/gas-exchange-transport-coordination.html', extra:[{href:'/interactive/breathing-heart/',text:'Breathing & Heart Lab'}] },
    'biology/2i_excretion':                      { subs:['B2i'], lesson:'/lessons/biology/2i/', booklet:'/printables/booklets/biology/gas-exchange-transport-coordination.html' },
    'biology/2ij_excretion_coordination':        { subs:['B2i','B2j'], lesson:'/lessons/biology/2j2/', booklet:'/printables/booklets/biology/gas-exchange-transport-coordination.html' },
    'biology/2j1_coordination_plants':           { subs:['B2j'], lesson:'/lessons/biology/2j1/', booklet:'/printables/booklets/biology/gas-exchange-transport-coordination.html' },
    'biology/2j2_coordination_humans':           { subs:['B2j'], lesson:'/lessons/biology/2j2/', booklet:'/printables/booklets/biology/gas-exchange-transport-coordination.html' },
    'biology/2_review':                          { subs:['B2a','B2b','B2c','B2d','B2e','B2f','B2g','B2h','B2i','B2j'], booklet:'/printables/booklets/biology/gas-exchange-transport-coordination.html' },
    'biology/3a1_reproduction_plants':           { subs:['B3a'], lesson:'/lessons/biology/3a1/', booklet:'/printables/booklets/biology/reproduction-and-inheritance.html' },
    'biology/3a2_human_reproduction':            { subs:['B3a'], lesson:'/lessons/biology/3a2/', booklet:'/printables/booklets/biology/reproduction-and-inheritance.html' },
    'biology/3b_inheritance_selection':          { subs:['B3b'], lesson:'/lessons/biology/3b1/', booklet:'/printables/booklets/biology/reproduction-and-inheritance.html' },
    'biology/3b1_dna_cell_division_genetics':    { subs:['B3b'], lesson:'/lessons/biology/3b1/', booklet:'/printables/booklets/biology/reproduction-and-inheritance.html', extra:[{href:'/interactive/genetics-game/',text:'Genetics Adventure'}] },
    'biology/3b2_variation_natural_selection':   { subs:['B3b'], lesson:'/lessons/biology/3b2/', booklet:'/printables/booklets/biology/reproduction-and-inheritance.html' },
    'biology/3_review':                          { subs:['B3a','B3b'], booklet:'/printables/booklets/biology/reproduction-and-inheritance.html' },
    'biology/4ab_ecosystems_feeding':            { subs:['B4a','B4b'], lessons:[{href:'/lessons/biology/4a/',text:'Notes (4a)'},{href:'/lessons/biology/4b/',text:'Notes (4b)'}], booklet:'/printables/booklets/biology/ecology-and-biological-resources.html' },
    'biology/4cd_carbon_cycle_human_influences': { subs:['B4c','B4d'], lesson:'/lessons/biology/4d/', booklet:'/printables/booklets/biology/ecology-and-biological-resources.html' },
    'biology/4cd_carbon_cycle_human_impact':     { subs:['B4c','B4d'], lesson:'/lessons/biology/4d/', booklet:'/printables/booklets/biology/ecology-and-biological-resources.html' },
    'biology/4_review':                          { subs:['B4a','B4b','B4c','B4d'], booklet:'/printables/booklets/biology/ecology-and-biological-resources.html' },
    'biology/5a_food_production':                { subs:['B5a'], lesson:'/lessons/biology/5a/', booklet:'/printables/booklets/biology/ecology-and-biological-resources.html' },
    'biology/5b_selective_breeding':             { subs:['B5b'], lesson:'/lessons/biology/5b/', booklet:'/printables/booklets/biology/ecology-and-biological-resources.html' },
    'biology/5c_genetic_modification':           { subs:['B5c'], lesson:'/lessons/biology/5b/', booklet:'/printables/booklets/biology/ecology-and-biological-resources.html' },
    'biology/5_review':                          { subs:['B5a','B5b','B5c'], booklet:'/printables/booklets/biology/ecology-and-biological-resources.html' },
    'biology/5_biological_resources':            { subs:['B5a','B5b'], lesson:'/lessons/biology/5a/', booklet:'/printables/booklets/biology/ecology-and-biological-resources.html' },

    'chemistry/1a_states_of_matter':             { subs:['C1a'], lesson:'/lessons/chemistry/1a/', booklet:'/printables/booklets/chemistry/states-atoms-periodic-table.html' },
    'chemistry/1b_elements_compounds_mixtures':  { subs:['C1b'], lesson:'/lessons/chemistry/1b/', booklet:'/printables/booklets/chemistry/states-atoms-periodic-table.html' },
    'chemistry/1c_atomic_structure':             { subs:['C1c'], lesson:'/lessons/chemistry/1c/', booklet:'/printables/booklets/chemistry/states-atoms-periodic-table.html' },
    'chemistry/1d_periodic_table':               { subs:['C1d'], lesson:'/lessons/chemistry/1d/', booklet:'/printables/booklets/chemistry/states-atoms-periodic-table.html' },
    'chemistry/1e1_balancing_equations':         { subs:['C1e'], lesson:'/lessons/chemistry/1e/', booklet:'/printables/booklets/chemistry/formulae-equations-moles.html', extra:[{href:'/interactive/balancing-equations/',text:'Balancing Lab'}] },
    'chemistry/1e2_moles_1':                     { subs:['C1e'], lesson:'/lessons/chemistry/1e/', booklet:'/printables/booklets/chemistry/formulae-equations-moles.html' },
    'chemistry/1e3_reacting_masses':             { subs:['C1e'], lesson:'/lessons/chemistry/1e/', booklet:'/printables/booklets/chemistry/formulae-equations-moles.html' },
    'chemistry/1e4_empirical_formulae':          { subs:['C1e'], lesson:'/lessons/chemistry/1e/', booklet:'/printables/booklets/chemistry/formulae-equations-moles.html' },
    'chemistry/1e5_moles_2':                     { subs:['C1e'], lesson:'/lessons/chemistry/1e/', booklet:'/printables/booklets/chemistry/formulae-equations-moles.html' },
    'chemistry/1fg1_bonding_electrons_charge':   { subs:['C1f','C1g'], lessons:[{href:'/lessons/chemistry/1f/',text:'Notes (1f)'},{href:'/lessons/chemistry/1g/',text:'Notes (1g)'}], booklet:'/printables/booklets/chemistry/ionic-covalent-bonding.html' },
    'chemistry/1fg2_structure_properties':       { subs:['C1f','C1g'], lessons:[{href:'/lessons/chemistry/1f/',text:'Notes (1f)'},{href:'/lessons/chemistry/1g/',text:'Notes (1g)'}], booklet:'/printables/booklets/chemistry/ionic-covalent-bonding.html' },
    'chemistry/1_review':                        { subs:['C1a','C1b','C1c','C1d','C1e','C1f','C1g'], booklet:'/printables/booklets/chemistry/states-atoms-periodic-table.html' },
    'chemistry/2a_alkali_metals':                { subs:['C2a'], lesson:'/lessons/chemistry/2a/', booklet:'/printables/booklets/chemistry/inorganic-chemistry.html' },
    'chemistry/2b_halogens':                     { subs:['C2b'], lesson:'/lessons/chemistry/2b/', booklet:'/printables/booklets/chemistry/inorganic-chemistry.html', extra:[{href:'/interactive/halogen_lab_10.html',text:'Halogens Lab'}] },
    'chemistry/2c_gases_atmosphere':             { subs:['C2c'], lesson:'/lessons/chemistry/2c/', booklet:'/printables/booklets/chemistry/inorganic-chemistry.html' },
    'chemistry/2d_reactivity_series':            { subs:['C2d'], lesson:'/lessons/chemistry/2d/', booklet:'/printables/booklets/chemistry/inorganic-chemistry.html' },
    'chemistry/2e_acids_alkalis_titrations':     { subs:['C2e'], lesson:'/lessons/chemistry/2e/', booklet:'/printables/booklets/chemistry/inorganic-chemistry.html' },
    'chemistry/2e_acids_alkalis':                { subs:['C2e'], lesson:'/lessons/chemistry/2e/', booklet:'/printables/booklets/chemistry/inorganic-chemistry.html' },
    'chemistry/2f_making_salts':                 { subs:['C2f'], lesson:'/lessons/chemistry/2f/', booklet:'/printables/booklets/chemistry/inorganic-chemistry.html' },
    'chemistry/2g_chemical_tests':               { subs:['C2g'], lesson:'/lessons/chemistry/2g/', booklet:'/printables/booklets/chemistry/inorganic-chemistry.html', extra:[{href:'/interactive/chemical-tests/',text:'Chemical Tests Lab'}] },
    'chemistry/2_review':                        { subs:['C2a','C2b','C2c','C2d','C2e','C2f','C2g'], booklet:'/printables/booklets/chemistry/inorganic-chemistry.html' },
    'chemistry/3a_energetics':                   { subs:['C3a'], lesson:'/lessons/chemistry/3a/', booklet:'/printables/booklets/chemistry/physical-chemistry.html' },
    'chemistry/3b_rates_of_reaction':            { subs:['C3b'], lesson:'/lessons/chemistry/3b/', booklet:'/printables/booklets/chemistry/physical-chemistry.html', extra:[{href:'/interactive/rates-lab/',text:'Rates Lab'}] },
    'chemistry/3c_reversible_reactions':         { subs:['C3c'], lesson:'/lessons/chemistry/3c/', booklet:'/printables/booklets/chemistry/physical-chemistry.html' },
    'chemistry/3ab_energetics_rates':            { subs:['C3a','C3b'], lesson:'/lessons/chemistry/3b/', booklet:'/printables/booklets/chemistry/physical-chemistry.html' },
    'chemistry/3_review':                        { subs:['C3a','C3b','C3c'], booklet:'/printables/booklets/chemistry/physical-chemistry.html' },
    'chemistry/4a_organic_intro':                { subs:['C4a'], lesson:'/lessons/chemistry/4a/', booklet:'/printables/booklets/chemistry/organic-chemistry.html' },
    'chemistry/4b_crude_oil':                    { subs:['C4b'], lesson:'/lessons/chemistry/4b/', booklet:'/printables/booklets/chemistry/organic-chemistry.html' },
    'chemistry/4cd_alkanes_alkenes':             { subs:['C4c','C4d'], lesson:'/lessons/chemistry/4c/', booklet:'/printables/booklets/chemistry/organic-chemistry.html' },
    'chemistry/4e_synthetic_polymers':           { subs:['C4e'], lesson:'/lessons/chemistry/4e/', booklet:'/printables/booklets/chemistry/organic-chemistry.html' },
    'chemistry/4_review':                        { subs:['C4a','C4b','C4c','C4d','C4e'], booklet:'/printables/booklets/chemistry/organic-chemistry.html' },
    'chemistry/4_organic_chemistry':             { subs:['C4a','C4b','C4c','C4d','C4e'], lesson:'/lessons/chemistry/4b/', booklet:'/printables/booklets/chemistry/organic-chemistry.html' },

    'physics/1b_movement_position':              { subs:['P1b'], lesson:'/lessons/physics/1b/', booklet:'/printables/booklets/physics/forces-and-motion.html', extra:[{href:'/interactive/motion-forces/',text:'Motion Lab'}] },
    'physics/1c1_forces_newtons_laws':           { subs:['P1c'], lesson:'/lessons/physics/1c1/', booklet:'/printables/booklets/physics/forces-and-motion.html' },
    'physics/1c2_terminal_velocity_springs':     { subs:['P1c'], lesson:'/lessons/physics/1c2/', booklet:'/printables/booklets/physics/forces-and-motion.html' },
    'physics/1bc_forces_motion':                 { subs:['P1b','P1c'], lessons:[{href:'/lessons/physics/1b/',text:'Notes (1b)'},{href:'/lessons/physics/1c1/',text:'Notes (1c1)'}], booklet:'/printables/booklets/physics/forces-and-motion.html' },
    'physics/1_review':                          { subs:['P1b','P1c'], booklet:'/printables/booklets/physics/forces-and-motion.html' },
    'physics/2b_mains_electricity':              { subs:['P2b'], lesson:'/lessons/physics/2b/', booklet:'/printables/booklets/physics/electricity.html' },
    'physics/2c1_current_voltage_resistance':    { subs:['P2c'], lesson:'/lessons/physics/2c1/', booklet:'/printables/booklets/physics/electricity.html', extra:[{href:'/interactive/dc-circuits/',text:'DC Circuits Lab'}] },
    'physics/2c2_series_parallel_circuits':      { subs:['P2c'], lesson:'/lessons/physics/2c2/', booklet:'/printables/booklets/physics/electricity.html', extra:[{href:'/interactive/dc-circuits/',text:'DC Circuits Lab'}] },
    'physics/2bc_electricity_circuits':          { subs:['P2b','P2c'], lesson:'/lessons/physics/2c1/', booklet:'/printables/booklets/physics/electricity.html' },
    'physics/2_review':                          { subs:['P2b','P2c'], booklet:'/printables/booklets/physics/electricity.html' },
    'physics/3b1_wave_properties':               { subs:['P3b'], lesson:'/lessons/physics/3b/', booklet:'/printables/booklets/physics/waves.html' },
    'physics/3b2_wave_speed':                    { subs:['P3b'], lesson:'/lessons/physics/3b/', booklet:'/printables/booklets/physics/waves.html' },
    'physics/3b3_wave_speed_problems':           { subs:['P3b'], lesson:'/lessons/physics/3b/', booklet:'/printables/booklets/physics/waves.html' },
    'physics/3c_em_spectrum':                    { subs:['P3c'], lesson:'/lessons/physics/3c/', booklet:'/printables/booklets/physics/waves.html' },
    'physics/3d_light_sound':                    { subs:['P3d'], lesson:'/lessons/physics/3d/', booklet:'/printables/booklets/physics/waves.html', extra:[{href:'/interactive/optics-lab/',text:'Optics Lab'}] },
    'physics/3bcd_waves_light_sound':            { subs:['P3b','P3c','P3d'], lesson:'/lessons/physics/3b/', booklet:'/printables/booklets/physics/waves.html' },
    'physics/3_review':                          { subs:['P3b','P3c','P3d'], booklet:'/printables/booklets/physics/waves.html' },
    'physics/4b1_energy_stores_efficiency':      { subs:['P4b'], lesson:'/lessons/physics/4b1/', booklet:'/printables/booklets/physics/energy.html' },
    'physics/4b2_thermal_transfer':              { subs:['P4b'], lesson:'/lessons/physics/4b2/', booklet:'/printables/booklets/physics/energy.html' },
    'physics/4c_work_power':                     { subs:['P4c'], lesson:'/lessons/physics/4c/', booklet:'/printables/booklets/physics/energy.html' },
    'physics/4bc_energy_work_power':             { subs:['P4b','P4c'], lesson:'/lessons/physics/4b1/', booklet:'/printables/booklets/physics/energy.html' },
    'physics/4_review':                          { subs:['P4b','P4c'], booklet:'/printables/booklets/physics/energy.html' },
    'physics/5b_density_pressure':               { subs:['P5b'], lesson:'/lessons/physics/5b/', booklet:'/printables/booklets/physics/solids-liquids-gases.html' },
    'physics/5c_ideal_gas_molecules':            { subs:['P5c'], lesson:'/lessons/physics/5c/', booklet:'/printables/booklets/physics/solids-liquids-gases.html' },
    'physics/5bc_density_pressure_gases':        { subs:['P5b','P5c'], lesson:'/lessons/physics/5b/', booklet:'/printables/booklets/physics/solids-liquids-gases.html' },
    'physics/5_review':                          { subs:['P5b','P5c'], booklet:'/printables/booklets/physics/solids-liquids-gases.html' },
    'physics/6b_magnetism':                      { subs:['P6b'], lesson:'/lessons/physics/6b/', booklet:'/printables/booklets/physics/magnetism-and-electromagnetism.html' },
    'physics/6c_electromagnetism':               { subs:['P6c'], lesson:'/lessons/physics/6c/', booklet:'/printables/booklets/physics/magnetism-and-electromagnetism.html' },
    'physics/6d_electromagnetic_induction':      { subs:['P6d'], lesson:'/lessons/physics/6d/', booklet:'/printables/booklets/physics/magnetism-and-electromagnetism.html' },
    'physics/6bc_magnetism_electromagnets':      { subs:['P6b','P6c'], lesson:'/lessons/physics/6b/', booklet:'/printables/booklets/physics/magnetism-and-electromagnetism.html' },
    'physics/6_review':                          { subs:['P6b','P6c','P6d'], booklet:'/printables/booklets/physics/magnetism-and-electromagnetism.html' },
    'physics/7b1_atoms_nuclear_decay':           { subs:['P7b'], lesson:'/lessons/physics/7b1/', booklet:'/printables/booklets/physics/radioactivity-and-nuclear.html', extra:[{href:'/interactive/radioactivity-lab/',text:'Radioactivity Lab'}] },
    'physics/7b2_half_life_uses_hazards':        { subs:['P7b'], lesson:'/lessons/physics/7b2/', booklet:'/printables/booklets/physics/radioactivity-and-nuclear.html', extra:[{href:'/interactive/radioactivity-lab/',text:'Radioactivity Lab'}] },
    'physics/7c_fission_fusion':                 { subs:['P7c'], lesson:'/lessons/physics/7c/', booklet:'/printables/booklets/physics/radioactivity-and-nuclear.html' },
    'physics/7bc_radioactivity_nuclear':         { subs:['P7b','P7c'], lesson:'/lessons/physics/7b1/', booklet:'/printables/booklets/physics/radioactivity-and-nuclear.html' },
    'physics/7_review':                          { subs:['P7b','P7c'], booklet:'/printables/booklets/physics/radioactivity-and-nuclear.html' },
    'physics/8b_orbits_gravity':                 { subs:['P8b'], lesson:'/lessons/physics/8b/', booklet:'/printables/booklets/physics/astrophysics.html' },
    'physics/8c_stellar_evolution':              { subs:['P8c'], lesson:'/lessons/physics/8c/', booklet:'/printables/booklets/physics/astrophysics.html' },
    'physics/8bc_space_stars':                   { subs:['P8b','P8c'], lessons:[{href:'/lessons/physics/8b/',text:'Notes (8b)'},{href:'/lessons/physics/8c/',text:'Notes (8c)'}], booklet:'/printables/booklets/physics/astrophysics.html' },
    'physics/8_review':                          { subs:['P8b','P8c'], lessons:[{href:'/lessons/physics/8b/',text:'Notes (8b)'},{href:'/lessons/physics/8c/',text:'Notes (8c)'}], booklet:'/printables/booklets/physics/astrophysics.html' }
  };

  var info = bm ? BOOKLET_MAP[subj + '/' + stem] : MAP[subj + '/' + stem];
  if (!info) return;

  var items = [];
  if (info.subs && info.subs.length) {
    var fcHref = info.subs.length === 1
      ? '/Flashcards/?sub=' + encodeURIComponent(info.subs[0])
      : '/Flashcards/?subs=' + encodeURIComponent(info.subs.join(','));
    items.push({ href: fcHref, text: 'Flashcards' });
    var prHref = info.subs.length === 1
      ? '/quiz/practice.html?sub=' + encodeURIComponent(info.subs[0])
      : '/quiz/practice.html?subs=' + encodeURIComponent(info.subs.join(','));
    items.push({ href: prHref, text: 'Practice' });
  }
  if (info.lessons && info.lessons.length) {
    for (var j = 0; j < info.lessons.length; j++) {
      if (noteAllowed(info.lessons[j].href)) items.push(info.lessons[j]);
    }
  } else if (info.lesson && noteAllowed(info.lesson)) {
    items.push({ href: info.lesson, text: 'Revision notes' });
  }
  if (info.booklet) items.push({ href: info.booklet, text: 'Exam booklet' });
  if (info.extra && info.extra.length) {
    for (var k = 0; k < info.extra.length; k++) items.push(info.extra[k]);
  }
  if (!items.length) return;

  var anchor = bar.querySelector('.review-chip');
  var sep = document.createElement('span');
  sep.textContent = '·';
  sep.setAttribute('aria-hidden', 'true');
  sep.style.cssText = 'color:#999;user-select:none';
  bar.insertBefore(sep, anchor || null);

  for (var i = 0; i < items.length; i++) {
    var a = document.createElement('a');
    a.href = items[i].href;
    a.textContent = items[i].text;
    bar.insertBefore(a, anchor || null);
  }
})();
