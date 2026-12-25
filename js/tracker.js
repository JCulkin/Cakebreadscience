/* One spec tracker (17 Nov 2026). One renderer for /specifications/{biology,chemistry,physics}.html (data-view="subject")
   and the overview /specifications/science.html (data-view="overview"), drawn from spec.js — no hand-written spec lists.

   Colour = EVIDENCE, from the same progress as Breadventure Land (QE.pointState): questions answered in Practice
   Questions (no game needed), Questing missions, Quick-quiz-free work, and Flashcards. So the tracker works with or
   without the game.
     not started · learning · secured (right on two different days) · rusty (secured, not practised for 3 weeks)
     points with no quiz questions (e.g. units, some practicals) → "No quiz yet": confidence + resources only
   Confidence = the student's own rating (1 not yet · 2 unsure · 3 confident); it never changes the colour.
     "Check these" = confident but not secured.  Saved by spec code: Firestore specProgress/{uid}.conf = {'B2.27': 3}
     (signed out: localStorage). Old ticks/RAG (specProgress/{uid}.subjects[s].items, by old position id) are carried over
     once via window.SPEC_LEGACY: green or ticked → 3, amber → 2, red → 1. The old data is left untouched.
   Covered in class = school/taught/Y{year} (js/school.js, js/year.js).
   Every point has an anchor id = its key (e.g. #B2.27) for links from worksheets, lessons and To do.
   Needs: firebase compat (app/auth/firestore/database) + config, spec.js, questions.js, gens.js, cards.js,
   questing-engine.js, /js/spec-index.js, /js/school.js, /js/year.js, /js/spec-legacy.js. */
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => window.CBSUI ? CBSUI.esc(s) : String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const within = (p, ms) => window.CBSNet ? CBSNet.within(p, ms) : new Promise((ok, no) => { const t = setTimeout(() => no(new Error('timeout')), ms); Promise.resolve(p).then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); no(e); }); });
  const root = $('tracker'); if (!root) return;
  const VIEW = root.dataset.view || 'subject';
  const SUBJ = { biology: 'Biology', chemistry: 'Chemistry', physics: 'Physics' };
  const LET = { biology: 'B', chemistry: 'C', physics: 'P' };
  const subject = root.dataset.subject;
  const IDX = (typeof SPEC_INDEX !== 'undefined' && SPEC_INDEX) || window.SPEC_INDEX || { pts: {}, res: [] };
  const QEx = () => (typeof QE !== 'undefined' ? QE : window.QE);
  const Q = '/quiz/', BV = '/breadventure/';
  SPEC.forEach(s => s.topics.forEach(t => t.subs.forEach(sb => sb.points.forEach(p => { if (!p.key) p.key = s.name[0] + p.id; }))));
  const specOf = name => SPEC.find(s => s.name === name);

  /* ---------- status (evidence) ---------- */
  const ST = { none: 'Not started', learning: 'Learning', secured: 'Secured', rusty: 'Rusty', na: 'No quiz yet' };
  function status(k) {
    const E = QEx(), p = (E && E.POINT_QS[k]) ? E.pointState(k) : null;
    if (!p || !p.has) return { s: 'na' };
    const got = p.got != null ? p.got : Math.min(p.need, (p.sec || 0) + (p.cCredit != null ? p.cCredit : (p.cSec || 0)));
    return { s: p.rusty ? 'rusty' : p.secured ? 'secured' : p.started ? 'learning' : 'none', got, need: p.need };
  }

  /* ---------- confidence (self-rating) ---------- */
  let CONF = {}, uid = null, saveT = null, pending = {}, inFlight = {};
  const lsKey = () => 'cbs.tracker.conf.' + (uid || 'anon');
  const readLocal = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } };
  const writeLocal = () => { try { localStorage.setItem(lsKey(), JSON.stringify(CONF)); } catch (e) {} };
  let legacyProm = null;
  function ensureLegacy() {
    if (window.SPEC_LEGACY || typeof document === 'undefined') return Promise.resolve(true);
    if (legacyProm) return legacyProm;
    legacyProm = new Promise(resolve => {
      const s = document.createElement('script');
      const done = ok => {
        clearTimeout(t);
        if (!ok || !window.SPEC_LEGACY) {
          try { if (s.parentNode) s.parentNode.removeChild(s); } catch (e) {}
          legacyProm = null;
          resolve(false);
        } else resolve(true);
      };
      const t = setTimeout(() => done(false), 5000);
      s.src = '/js/spec-legacy.js';
      s.onload = () => done(true);
      s.onerror = () => done(false);
      (document.head || document.documentElement).appendChild(s);
    });
    return legacyProm;
  }
  function migrate(subjects) {
    const out = {}, map = window.SPEC_LEGACY || {};
    Object.values(subjects || {}).forEach(sub => Object.entries((sub && sub.items) || {}).forEach(([id, e]) => {
      const k = map[id]; if (!k || !e) return;
      const v = e.rag === 'green' ? 3 : e.rag === 'amber' ? 2 : e.rag === 'red' ? 1 : e.checkbox ? 3 : 0;
      if (v) out[k] = v;
    }));
    return out;
  }
  /* The account is the source of truth. This browser keeps a copy (instant drawing) and a list of ratings
     that haven't reached the account yet (offline / school filter); those are pushed on the next load. */
  const unKey = () => 'cbs.tracker.conf.unsynced.' + uid;
  async function loadConf(user) {
    clearTimeout(saveT); pending = {}; inFlight = {};
    uid = user ? user.uid : null;
    CONF = readLocal(lsKey()); drawAll();
    if (!user || (!window.CBSNet && (!window.firebase || !firebase.firestore))) return;
    const reqUid = user.uid;
    const anon = readLocal('cbs.tracker.conf.anon'), uns = readLocal(unKey());
    try {
      const snap = window.CBSNet ? await CBSNet.fsGet('specProgress', reqUid, 7000) : await within(firebase.firestore().collection('specProgress').doc(reqUid).get(), 6000);
      if (uid !== reqUid) return;
      const d = (snap && snap.exists && snap.data()) || {};
      let remote = d.conf || null, fresh = false;
      if (!remote) {
        const hasLegacy = !!(d.subjects && Object.keys(d.subjects).length);
        if (hasLegacy) {
          const ok = await ensureLegacy();
          if (uid !== reqUid) return;
          if (!ok || !window.SPEC_LEGACY) { drawAll(); return; }
        }
        remote = migrate(d.subjects);
        fresh = true;
      }
      const liveUns = readLocal(unKey());
      CONF = Object.assign({}, remote, uns, liveUns, anon, inFlight);          // unsaved & in-flight ratings from this browser win, then the account
      writeLocal();
      const push = Object.assign({}, fresh ? CONF : {}, uns, liveUns, anon, inFlight);
      inFlight = {};
      if (Object.keys(push).length) { pending = push; saveRemote(fresh); }
      try { localStorage.removeItem('cbs.tracker.conf.anon'); } catch (e) {}
    } catch (e) { console.warn('tracker: confidence not loaded', e); }
    if (uid === reqUid) drawAll();
  }
  async function saveRemote(migrated) {
    if (!uid || !Object.keys(pending).length) return;
    const saveUid = uid;
    const uk = 'cbs.tracker.conf.unsynced.' + saveUid;
    const body = { conf: pending, confAt: Date.now() }; if (migrated) body.confMigrated = true;
    const sent = pending; pending = {};
    const uns = Object.assign(readLocal(uk), sent);
    try { localStorage.setItem(uk, JSON.stringify(uns)); } catch (e) {}
    try {
      if (window.CBSNet) await CBSNet.fsSetMerge('specProgress', saveUid, body, { ms: 8000, mergeMaps: ['conf'] });
      else await within(firebase.firestore().collection('specProgress').doc(saveUid).set(body, { merge: true }), 8000);
      const left = readLocal(uk); Object.keys(sent).forEach(k => { if (left[k] === sent[k]) delete left[k]; });
      try { Object.keys(left).length ? localStorage.setItem(uk, JSON.stringify(left)) : localStorage.removeItem(uk); } catch (e) {}
      if (uid === saveUid && window.CBSNet && CBSNet.clearSaveFailure) CBSNet.clearSaveFailure('Spec Tracker');
    } catch (e) {
      console.warn('tracker: confidence not saved yet (will retry)', e);
      if (uid !== saveUid) return;
      pending = Object.assign({}, sent, pending);
      if (window.CBSNet && CBSNet.reportSaveFailure) {
        CBSNet.reportSaveFailure({ area: 'Spec Tracker', detail: (e && e.message) || e, retry: () => saveRemote(migrated) });
      }
    }
  }
  function setConf(k, v) {
    CONF[k] = CONF[k] === v ? 0 : v; pending[k] = CONF[k]; inFlight[k] = CONF[k]; writeLocal();
    clearTimeout(saveT); saveT = setTimeout(saveRemote, 800);
    drawRow(k); drawSummary();
  }

  /* ---------- covered in class ---------- */
  let TAUGHT = {}, YEAR = null;
  async function loadTaught() {
    YEAR = window.CBSYear && CBSYear.year;
    if (!YEAR || !window.CBSSchool || ((!window.firebase || !firebase.database) && !window.CBSNet)) { TAUGHT = {}; drawAll(); return; }
    try {
      const rt = window.firebase && firebase.database ? firebase.database() : null;
      const d = await within(CBSSchool.load(rt), 12000);
      TAUGHT = (d && d.taught && d.taught['Y' + YEAR]) || {};
    } catch (e) {
      const c = CBSSchool.cached && CBSSchool.cached();
      TAUGHT = (c && c.taught && c.taught['Y' + YEAR]) || {};
    }
    drawAll();
  }

  /* ---------- resources from the one spec index ---------- */
  const KIND = { lesson: '🎓 Revision notes', sheet: '📄 Worksheet', booklet: '📚 Exam booklet', long: '✍️ 6-mark question', eq: '🧮 Equation', game: '🎮 Interactive' };
  const resOf = k => ((IDX.pts[k] || {}).r || []).map(i => IDX.res[i]).filter(Boolean);
  const cardsOf = k => (IDX.pts[k] || {}).c || (QEx() && QEx().CARDS_ON[k]) || 0;
  const kwOf = k => {
    const list = (window.KEYWORDS || {})[k] || [];
    const sa = !!(window.CBSCourse && CBSCourse.sa);
    return sa ? list.filter(x => x[2] !== 'DA') : list;
  };

  /* ---------- subject page ---------- */
  let FILTER = new URLSearchParams(location.search).get('f') || 'all';
  const FILTERS = [['all', 'All'], ['none', 'Not started'], ['learning', 'Learning'], ['rusty', 'Rusty'], ['secured', 'Secured'], ['check', 'Check these'], ['class', 'Covered in class']];
  function buildSubject() {
    const S = specOf(SUBJ[subject]), L = LET[subject];
    if (!FILTERS.some(f => f[0] === FILTER)) FILTER = 'all';
    root.innerHTML = `
      <div class="tr-head"><div class="tr-kick">Spec tracker · Edexcel International GCSE ${window.CBSCourse ? CBSCourse.label : 'Science (Double Award)'}</div>
        <h1>${SUBJ[subject]}</h1>
        <p class="tr-lede">A spec point turns <b class="c-secured">green</b> when you prove it on two different days in <a href="${Q}practice.html">Practice Questions</a> or Questing (flashcards count for up to half). Your own rating just records how you feel.</p></div>
      <div class="tr-sum" id="trSum"></div>
      <div class="tr-filters" id="trFilters">${FILTERS.map(([k, t]) => `<button type="button" data-f="${k}"${k === FILTER ? ' class="on"' : ''}>${t}<span></span></button>`).join('')}</div>
      <nav class="tr-topics">${S.topics.map(t => `<a href="#t-${L}${t.n}">${t.n}. ${esc(t.name)}</a>`).join('')}</nav>
      ${S.topics.map(t => `<section class="tr-topic" id="t-${L}${t.n}"><h2><span>${t.n}</span>${esc(t.name)}<i class="tbar" data-tbar="${L}${t.n}"></i></h2>
        ${t.subs.map(sb => { const sk = L + t.n + sb.l;
          return `<div class="tr-sub" data-sub="${sk}"><h3><span class="sl">${t.n}${sb.l}</span> ${esc(sb.name)} <em class="cic" data-cic="${sk}" hidden>✓ Covered in class</em>
              ${sb.name !== 'Units' && CBSSchool.SUBS[sk] && CBSSchool.qsOf(sk).length ? `<a class="tr-subgo" href="${Q}practice.html?sub=${sk}">Practise ${t.n}${sb.l} →</a>` : ''}</h3>
            ${sb.points.map(p => (window.SPECPT ? SPECPT.heading(p) : '') + row(p, sk)).join('')}</div>`; }).join('')}
      </section>`).join('')}`;
    root.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { FILTER = b.dataset.f; root.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === b)); applyFilter(); });
    root.addEventListener('click', e => {
      const c = e.target.closest('[data-conf]'); if (c) { setConf(c.closest('.tr-pt').dataset.k, +c.dataset.conf); return; }
      const r = e.target.closest('[data-res]'); if (r) { const box = r.closest('.tr-pt').querySelector('.tr-res'); box.hidden = !box.hidden; r.setAttribute('aria-expanded', !box.hidden); }
    });
    if (location.hash) {
      let hid = ''; try { hid = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
      const t = hid ? document.getElementById(hid) : null;
      if (t) setTimeout(() => { t.scrollIntoView({ block: 'center' }); t.classList.add('flash'); }, 300);
    }
  }
  const TR_IC = {
    sword: '<svg width="13" height="13" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><path d="M9 1h2v2L5 9H3V7z" fill="#38bdf8"/><path d="M2 8h2v2H2zM1 10h2v1H1z" fill="#d97706"/></svg>',
    cards: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true" style="margin-right:3px"><rect x="6.5" y="3.5" width="13" height="15" rx="2" fill="#fff"/><rect x="4" y="6" width="13" height="15" rx="2" fill="#fef08a"/></svg>',
    res: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" aria-hidden="true" style="margin-right:3px"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v16H6.5A2.5 2.5 0 0 0 4 21.5z" fill="#fef3c7"/><path d="M8.5 8h7M8.5 11.5h5"/></svg>',
    key: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px"><circle cx="8.5" cy="15.5" r="4.5" fill="#fef08a"/><path d="M12 12l8-8M17 7l3 3"/></svg>',
    biology: '<svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M7 25C7 13 15 6 26 6c0 11-7 19-19 19z" fill="#bbf7d0" stroke="#005e22" stroke-width="2.2" stroke-linejoin="round"/><path d="M7 25C13 19 18 14 25 7" stroke="#005e22" stroke-width="2" stroke-linecap="round"/></svg>',
    chemistry: '<svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M12 5h8M14 5v7l-7 12a2 2 0 0 0 1.7 3h14.6a2 2 0 0 0 1.7-3l-7-12V5" fill="#fee2e2" stroke="#c8001e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.5 21h13" stroke="#c8001e" stroke-width="1.8"/></svg>',
    physics: '<svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="2.6" fill="#d08000"/><ellipse cx="16" cy="16" rx="12" ry="5" transform="rotate(-30 16 16)" stroke="#d08000" stroke-width="2"/><ellipse cx="16" cy="16" rx="12" ry="5" transform="rotate(30 16 16)" stroke="#d08000" stroke-width="2"/></svg>',
    maths: '<svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true"><polygon points="6,25 26,25 26,7" fill="#dbeafe" stroke="#2563eb" stroke-width="2.2" stroke-linejoin="round"/><rect x="21" y="20" width="5" height="5" stroke="#2563eb" stroke-width="1.8"/></svg>'
  };
  function row(p, sk) {
    const k = p.key, res = resOf(k), nc = cardsOf(k), kws = kwOf(k), hasQ = QEx() && QEx().POINT_QS[k];
    const groups = {}; res.forEach(([kind, title, url]) => (groups[kind] = groups[kind] || []).push(`<a href="${esc(url)}">${esc(title)}</a>`));
    const hasDrawer = res.length || kws.length;
    const kwHtml = kws.length ? `<div><b>${TR_IC.key} Key words</b> ${kws.map(([w, m]) => `<span title="${esc(m)}"><b>${esc(w)}</b> (${esc(m)})</span>`).join(' · ')} · <a href="/Flashcards/?spec=${k}&deck=keywords">Practise as flashcards →</a></div>` : '';
    return `<div class="tr-pt" id="${k}" data-k="${k}" data-sub="${sk}">
      <div class="tr-main"><a class="code" href="#${k}" title="Link to this spec point">${k.slice(1)}</a>
        <div class="txt">${esc(p.text)}${p.bullets ? `<ul>${p.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}${window.SPECPT ? SPECPT.extras(p) : ''}</div></div>
      <div class="tr-side">
        <span class="pill" data-pill></span>
        <div class="conf" role="group" aria-label="How sure do you feel?"><button type="button" data-conf="1" title="Not yet">Not yet</button><button type="button" data-conf="2" title="Unsure">Unsure</button><button type="button" data-conf="3" title="Confident">Confident</button></div>
        <div class="acts">${hasQ ? `<a class="go" href="${Q}practice.html?point=${k}" title="Questions on this point, no game">Prove it →</a>${window.CBSMode && CBSMode.isPlain() ? '' : `<a href="${BV}adventurer-mission.html?point=${k}" title="A Breadventure Land mission on this point">${TR_IC.sword}</a>`}` : ''}${nc ? `<a href="/Flashcards/?spec=${k}" title="Flashcards on this point">${TR_IC.cards}${nc}</a>` : ''}${hasDrawer ? `<button type="button" data-res aria-expanded="false" title="Resources and key words">${TR_IC.res}${res.length}${kws.length ? ` · +${kws.length} kw` : ''}</button>` : ''}</div>
      </div>
      ${hasDrawer ? `<div class="tr-res" hidden>${kwHtml}${Object.entries(groups).map(([kind, links]) => `<div><b>${KIND[kind] || kind}</b> ${links.join(' · ')}</div>`).join('')}</div>` : ''}
    </div>`;
  }
  function drawRow(k) {
    const el = document.getElementById(k); if (!el) return;
    const st = status(k), c = CONF[k] || 0;
    el.dataset.s = st.s; el.dataset.c = c;
    el.querySelector('[data-pill]').textContent = st.s === 'learning' ? `Learning · ${Math.floor(st.got)}/${st.need}` : st.s === 'secured' ? 'Secured ✓' : ST[st.s];
    el.querySelectorAll('[data-conf]').forEach(b => b.classList.toggle('on', +b.dataset.conf === c));
    el.classList.toggle('check', c === 3 && st.s !== 'secured' && st.s !== 'na');
    el.classList.toggle('taught', !!TAUGHT[el.dataset.sub]);
  }
  function counts(L) {
    const c = { none: 0, learning: 0, secured: 0, rusty: 0, na: 0, check: 0, conf: 0, total: 0 };
    SPEC.find(s => s.name[0] === L).topics.forEach(t => t.subs.forEach(sb => sb.points.forEach(p => {
      const st = status(p.key).s; c[st]++; c.total++; if (CONF[p.key] === 3) { c.conf++; if (st !== 'secured' && st !== 'na') c.check++; }
    })));
    return c;
  }
  const bar = c => { const q = c.total - c.na || 1; return `<div class="sbar">${['secured', 'rusty', 'learning'].map(s => `<i class="c-${s}" style="width:${c[s] / q * 100}%"></i>`).join('')}</div>`; };
  function drawSummary() {
    const box = $('trSum'); if (!box) return;
    const c = counts(LET[subject]), q = c.total - c.na;
    box.innerHTML = `${bar(c)}<div class="snums"><span><b class="c-secured">${c.secured}</b> secured</span><span><b class="c-learning">${c.learning}</b> learning</span><span><b class="c-rusty">${c.rusty}</b> rusty</span><span><b>${c.none}</b> not started</span></div>
      <div class="snote">${uid ? '' : '<b>Not signed in:</b> progress is kept in this browser only. Sign in (top right) to save it to your account. · '}You rated <b>${c.conf}</b> point${c.conf === 1 ? '' : 's'} "Confident"${c.check ? ` — <a href="#" data-goto="check"><b>${c.check} to check</b></a> (not proved yet)` : ''}.${YEAR ? ` Year ${YEAR}: <b>${Object.keys(TAUGHT).filter(k => k[0] === LET[subject] && (!window.CBSSchool || CBSSchool.SUBS[k])).length}</b> sub-topics covered in class.` : ''}</div>`;
    const g = box.querySelector('[data-goto]'); if (g) g.onclick = e => { e.preventDefault(); root.querySelector('[data-f="check"]').click(); };
    const F = { all: c.total, none: c.none, learning: c.learning, rusty: c.rusty, secured: c.secured, check: c.check, class: root.querySelectorAll('.tr-pt.taught').length };
    root.querySelectorAll('[data-f]').forEach(b => { b.querySelector('span').textContent = F[b.dataset.f] != null ? ' ' + F[b.dataset.f] : ''; });
    root.querySelectorAll('[data-tbar]').forEach(t => { const L = t.dataset.tbar; const pts = [...root.querySelectorAll(`.tr-topic#t-${L} .tr-pt`)].filter(x => x.dataset.s !== 'na'); const sec = pts.filter(x => x.dataset.s === 'secured').length; t.textContent = pts.length ? `${sec}/${pts.length} secured` : ''; });
    root.querySelectorAll('[data-cic]').forEach(e => { e.hidden = !TAUGHT[e.dataset.cic]; });
  }
  function applyFilter() {
    root.classList.toggle('filtered', FILTER !== 'all');
    root.querySelectorAll('.tr-pt').forEach(el => {
      const show = FILTER === 'all' || (FILTER === 'check' ? el.classList.contains('check') : FILTER === 'class' ? el.classList.contains('taught') : el.dataset.s === FILTER);
      el.hidden = !show;
    });
    root.querySelectorAll('.tr-sub').forEach(s => { s.hidden = !s.querySelector('.tr-pt:not([hidden])'); });
    root.querySelectorAll('.tr-topic').forEach(s => { s.hidden = !s.querySelector('.tr-pt:not([hidden])'); });
  }

  /* ---------- overview page ---------- */
  function drawOverview() {
    root.innerHTML = `<div class="tr-head"><div class="tr-kick">Edexcel International GCSE · ${window.CBSCourse ? CBSCourse.label : 'Science (Double Award)'} and Maths</div><h1>Spec Trackers</h1>
      <p class="tr-lede">Every spec point in one place, with how much you've proved, how sure you feel, and everything on the site that teaches it.${window.CBSCourse && CBSCourse.sa ? ` Your course is <b>Science (Single Award)</b>: only its spec points are shown. The exam is ${CBSCourse.exam}.` : ''}</p></div>
      <div class="ov">${['biology', 'chemistry', 'physics'].map(s => { const c = counts(LET[s]), q = c.total - c.na;
        return `<a class="ovc s-${s}" href="${s}.html"><h2 style="display:flex;align-items:center;gap:8px">${TR_IC[s]}${SUBJ[s]}</h2>${bar(c)}<p><b>${c.secured}</b> of ${q} secured · ${c.learning} learning${c.rusty ? ` · ${c.rusty} rusty` : ''}</p>
          <p class="muted">${c.conf} rated confident${c.check ? ` · <b>${c.check} to check</b>` : ''}</p><span class="go">Open ${SUBJ[s]} →</span></a>`; }).join('')}
        <a class="ovc s-maths" href="maths.html"><h2 style="display:flex;align-items:center;gap:8px">${TR_IC.maths}Maths</h2><p class="muted">Every section of the Edexcel IGCSE Mathematics specification with linked topic worksheets.</p><span class="go">Open Maths →</span></a></div>
      <p class="tr-lede" style="margin-top:14px">${uid ? '' : '<b>Not signed in:</b> progress shown is this browser only. '}Points turn green when proved in <a href="${Q}practice.html">Practice Questions</a> or Breadventure Land (<a href="/Flashcards/">Flashcards</a> count for up to half).</p>`;
  }

  function drawAll() {
    if (VIEW === 'overview') return drawOverview();
    if (!root.querySelector('.tr-pt')) buildSubject();
    root.querySelectorAll('.tr-pt').forEach(el => drawRow(el.dataset.k));
    drawSummary(); applyFilter();
  }

  drawAll();
  if (QEx()) QEx().onChange(() => drawAll());
  try {
    if (!window.firebase || !window.firebaseConfig) throw new Error('no firebase');
    if (!firebase.apps.length) firebase.initializeApp(window.firebaseConfig);
    firebase.auth().onAuthStateChanged(u => { loadConf(u); });
  } catch (e) { loadConf(null); }
  if (window.CBSYear) CBSYear.onChange(() => loadTaught());
  if (window.CBSMode) CBSMode.onChange(() => { if (VIEW !== 'overview') { buildSubject(); drawAll(); } });
})();
