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
  /* Lessons whose studentStatus === 'checked' in lessons/lessons.json (safe on live cakebreadscience.com).
     All other /lessons/<subj>/<code>/ links appear automatically on localhost / staging review. */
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
    'biology/cells-molecules-transport': {
      subs: ['B2a', 'B2b', 'B2c', 'B2d'],
      lessons: [
        { href: '/lessons/biology/2b/', text: 'Revision notes (2b)' },
        { href: '/lessons/biology/2c/', text: 'Revision notes (2c)' },
        { href: '/lessons/biology/2d/', text: 'Revision notes (2d)' }
      ],
      extra: [{ href: '/printables/worksheets/biology/ks4/2d_diffusion_osmosis.html', text: 'Worksheets (2ab–2d)' }]
    },
    'biology/nutrition-and-respiration': {
      subs: ['B2e', 'B2f'],
      lessons: [
        { href: '/lessons/biology/2e1/', text: 'Revision notes (2e1)' },
        { href: '/lessons/biology/2e2/', text: 'Revision notes (2e2)' },
        { href: '/lessons/biology/2f/', text: 'Revision notes (2f)' }
      ],
      extra: [{ href: '/printables/worksheets/biology/ks4/2f_respiration.html', text: 'Worksheets (2e–2f)' }]
    },
    'chemistry/ionic-covalent-bonding': {
      subs: ['C1f', 'C1g'],
      lessons: [
        { href: '/lessons/chemistry/1f/', text: 'Revision notes (1f)' },
        { href: '/lessons/chemistry/1g/', text: 'Revision notes (1g)' }
      ],
      extra: [{ href: '/printables/worksheets/chemistry/ks4/1fg1_bonding_electrons_charge.html', text: 'Worksheets (1fg1–2)' }]
    },
    'physics/forces-and-motion': {
      subs: ['P1b', 'P1c'],
      lessons: [
        { href: '/lessons/physics/1b/', text: 'Revision notes (1b)' },
        { href: '/lessons/physics/1c1/', text: 'Revision notes (1c1)' },
        { href: '/lessons/physics/1c2/', text: 'Revision notes (1c2)' }
      ],
      extra: [
        { href: '/printables/worksheets/physics/ks4/1b_movement_position.html', text: 'Worksheets (1b–1c2)' },
        { href: '/interactive/physics-equations/', text: 'Equations trainer' }
      ]
    },
    'physics/astrophysics': {
      subs: ['P8b', 'P8c'],
      lessons: [
        { href: '/lessons/physics/8b/', text: 'Revision notes (8b)' },
        { href: '/lessons/physics/8c/', text: 'Revision notes (8c)' }
      ],
      extra: [{ href: '/printables/worksheets/physics/ks4/8b_orbits_gravity.html', text: 'Worksheets (8b–8c)' }]
    }
  };

  var MAP = {
    'biology/1_living_organisms':        { subs: ['B1a', 'B1b'], lessons: [{ href: '/lessons/biology/1a/', text: 'Revision notes (1a)' }, { href: '/lessons/biology/1b/', text: 'Revision notes (1b)' }] },
    'biology/1b_classifying_organisms':  { subs: ['B1b'], lesson: '/lessons/biology/1b/' },
    'biology/2ab_cells_organisation':    { subs: ['B2a', 'B2b'], lessons: [{ href: '/lessons/biology/2a/', text: 'Revision notes (2a)' }, { href: '/lessons/biology/2b/', text: 'Revision notes (2b)' }], booklet: '/printables/booklets/biology/cells-molecules-transport.html' },
    'biology/2c_molecules_enzymes':      { subs: ['B2c'], lesson: '/lessons/biology/2c/', booklet: '/printables/booklets/biology/cells-molecules-transport.html' },
    'biology/2c1_molecules_food_tests':  { subs: ['B2c'], lesson: '/lessons/biology/2c/', booklet: '/printables/booklets/biology/cells-molecules-transport.html' },
    'biology/2c2_enzymes':               { subs: ['B2c'], lesson: '/lessons/biology/2c/', booklet: '/printables/booklets/biology/cells-molecules-transport.html' },
    'biology/2d_diffusion_osmosis':      { subs: ['B2d'], lesson: '/lessons/biology/2d/', booklet: '/printables/booklets/biology/cells-molecules-transport.html' },
    'biology/2e1_photosynthesis_plants': { subs: ['B2e'], lesson: '/lessons/biology/2e1/', booklet: '/printables/booklets/biology/nutrition-and-respiration.html' },
    'biology/2e2_human_nutrition':       { subs: ['B2e'], lesson: '/lessons/biology/2e2/', booklet: '/printables/booklets/biology/nutrition-and-respiration.html' },
    'biology/2f_respiration':            { subs: ['B2f'], lesson: '/lessons/biology/2f/', booklet: '/printables/booklets/biology/nutrition-and-respiration.html' },
    'biology/2g_gas_exchange':           { subs: ['B2g'], lesson: '/lessons/biology/2g/' },
    'biology/3a1_reproduction_plants':   { subs: ['B3a'], lesson: '/lessons/biology/3a1/' },
    'biology/3a2_human_reproduction':    { subs: ['B3a'], lesson: '/lessons/biology/3a2/' },
    'biology/4ab_ecosystems_feeding':    { subs: ['B4a', 'B4b'], lessons: [{ href: '/lessons/biology/4a/', text: 'Revision notes (4a)' }, { href: '/lessons/biology/4b/', text: 'Revision notes (4b)' }] },

    'chemistry/1a_states_of_matter':            { subs: ['C1a'], lesson: '/lessons/chemistry/1a/' },
    'chemistry/1b_elements_compounds_mixtures': { subs: ['C1b'], lesson: '/lessons/chemistry/1b/' },
    'chemistry/1c_atomic_structure':            { subs: ['C1c'], lesson: '/lessons/chemistry/1c/' },
    'chemistry/1d_periodic_table':              { subs: ['C1d'], lesson: '/lessons/chemistry/1d/' },
    'chemistry/1e1_balancing_equations':        { subs: ['C1e'], lesson: '/lessons/chemistry/1e/' },
    'chemistry/1e2_moles_1':                    { subs: ['C1e'], lesson: '/lessons/chemistry/1e/' },
    'chemistry/1e3_reacting_masses':            { subs: ['C1e'], lesson: '/lessons/chemistry/1e/' },
    'chemistry/1e4_empirical_formulae':         { subs: ['C1e'], lesson: '/lessons/chemistry/1e/' },
    'chemistry/1e5_moles_2':                    { subs: ['C1e'], lesson: '/lessons/chemistry/1e/' },
    'chemistry/1fg1_bonding_electrons_charge':  { subs: ['C1f', 'C1g'], lessons: [{ href: '/lessons/chemistry/1f/', text: 'Revision notes (1f)' }, { href: '/lessons/chemistry/1g/', text: 'Revision notes (1g)' }], booklet: '/printables/booklets/chemistry/ionic-covalent-bonding.html' },
    'chemistry/1fg2_structure_properties':      { subs: ['C1f', 'C1g'], lessons: [{ href: '/lessons/chemistry/1f/', text: 'Revision notes (1f)' }, { href: '/lessons/chemistry/1g/', text: 'Revision notes (1g)' }], booklet: '/printables/booklets/chemistry/ionic-covalent-bonding.html' },
    'chemistry/1_review':                       { subs: ['C1a', 'C1b', 'C1c', 'C1d', 'C1e', 'C1f', 'C1g'], booklet: '/printables/booklets/chemistry/ionic-covalent-bonding.html' },
    'chemistry/2a_alkali_metals':               { subs: ['C2a'], lesson: '/lessons/chemistry/2a/' },
    'chemistry/2b_halogens':                    { subs: ['C2b'], lesson: '/lessons/chemistry/2b/', extra: [{ href: '/interactive/halogen_lab_10.html', text: 'Halogens Lab' }] },
    'chemistry/2d_reactivity_series':           { subs: ['C2d'], lesson: '/lessons/chemistry/2d/' },
    'chemistry/2f_making_salts':                { subs: ['C2f'], lesson: '/lessons/chemistry/2f/' },

    'physics/1b_movement_position':             { subs: ['P1b'], lesson: '/lessons/physics/1b/', booklet: '/printables/booklets/physics/forces-and-motion.html' },
    'physics/1c1_forces_newtons_laws':          { subs: ['P1c'], lesson: '/lessons/physics/1c1/', booklet: '/printables/booklets/physics/forces-and-motion.html' },
    'physics/1c2_terminal_velocity_springs':    { subs: ['P1c'], lesson: '/lessons/physics/1c2/', booklet: '/printables/booklets/physics/forces-and-motion.html' },
    'physics/1bc_forces_motion':                { subs: ['P1b', 'P1c'], lessons: [{ href: '/lessons/physics/1b/', text: 'Revision notes (1b)' }, { href: '/lessons/physics/1c1/', text: 'Revision notes (1c1)' }], booklet: '/printables/booklets/physics/forces-and-motion.html' },
    'physics/2b_mains_electricity':             { subs: ['P2b'], lesson: '/lessons/physics/2b/' },
    'physics/3b2_wave_speed':                   { subs: ['P3b'], lesson: '/lessons/physics/3b/' },
    'physics/3b3_wave_speed_problems':          { subs: ['P3b'], lesson: '/lessons/physics/3b/' },
    'physics/8b_orbits_gravity':                { subs: ['P8b'], lesson: '/lessons/physics/8b/', booklet: '/printables/booklets/physics/astrophysics.html' },
    'physics/8c_stellar_evolution':             { subs: ['P8c'], lesson: '/lessons/physics/8c/', booklet: '/printables/booklets/physics/astrophysics.html' },
    'physics/8bc_space_stars':                  { subs: ['P8b', 'P8c'], lessons: [{ href: '/lessons/physics/8b/', text: 'Revision notes (8b)' }, { href: '/lessons/physics/8c/', text: 'Revision notes (8c)' }], booklet: '/printables/booklets/physics/astrophysics.html' },
    'physics/8_review':                         { subs: ['P8b', 'P8c'], lessons: [{ href: '/lessons/physics/8b/', text: 'Revision notes (8b)' }, { href: '/lessons/physics/8c/', text: 'Revision notes (8c)' }], booklet: '/printables/booklets/physics/astrophysics.html' }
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
