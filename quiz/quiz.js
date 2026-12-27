/* Cakebread Questing quick quiz: spec picker (subject → topic → sub-topic → points), solo mode and team (projector) mode.
   Needs spec.js (SPEC) and questions.js (QUESTIONS). Question spec ids: subject letter + point id, e.g. 'P3.5'. */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('specquiz.' + k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('specquiz.' + k, JSON.stringify(v)); } catch (e) {} }
};
const SUBJ_COL = { Biology: 'var(--bio)', Chemistry: 'var(--chem)', Physics: 'var(--phys)' };
const TEAM_COLS = ['#d62828', '#1d4ed8', '#2e7d32', '#f59e0b', '#7b1fa2', '#0e7490'];
const TEAM_NAMES = ['Red', 'Blue', 'Green', 'Gold', 'Purple', 'Teal'];

/* nuclide notation: <span class="nuc"><sup>A</sup><sub>Z</sub>X</span> → stacked numbers */
const nuc = h => String(h || '').replace(/<span class="nuc"><sup>(.*?)<\/sup><sub>(.*?)<\/sub>/g, '<span class="nuc"><span class="ns"><i>$1</i><i>$2</i></span>');

/* Physics 'Units' sub-topics are not shown (user's choice, 7 Nov): unit questions live inside the sub-topics that use them.
   Skip non-destructively instead of mutating SPEC in place. */
const visibleSubs = t => t.subs.filter(sb => sb.name !== 'Units');

/* ---------- index the spec ---------- */
const POINTS = {};          // key → {key, id, text, subject, topic, sub, ...}
SPEC.forEach(s => s.topics.forEach(t => visibleSubs(t).forEach(sb => sb.points.forEach(p => {
  const key = s.name[0] + p.id;
  POINTS[key] = { ...p, key, subject: s.name, topic: t, sub: sb };
}))));
const QBY = {};             // key → [questions]
QUESTIONS.forEach((q, i) => {
  q.i = i;
  if (!POINTS[q.s]) { console.warn('Question tied to unknown spec point', q.s, q.q); return; }
  if (q.dg && !(typeof DQ !== 'undefined' && DQ.ok())) return;   // diagram questions only where diagrams.js is loaded
  (QBY[q.s] = QBY[q.s] || []).push(q);
});
const qCount = keys => keys.reduce((n, k) => n + (QBY[k] ? QBY[k].length : 0), 0);
SPEC.forEach(s => s.topics.forEach(t => visibleSubs(t).forEach(sb => sb.points.forEach(p => { p.key = s.name[0] + p.id; }))));
const keysOfSub = sb => sb.points.map(p => p.key);

/* ---------- selection ---------- */
const withQs = () => Object.keys(QBY);
let SEL = new Set(store.get('sel') || []);   // last visit's ticks; nothing ticked on a first visit (user, 9 Nov)
let OPEN = new Set(store.get('open') || []);
const saveSel = () => store.set('sel', [...SEL]);
const saveOpen = () => store.set('open', [...OPEN]);

function nodeKeys(kind, obj) {
  if (kind === 'subj') return obj.topics.flatMap(t => visibleSubs(t).flatMap(keysOfSub));
  if (kind === 'topic') return visibleSubs(obj).flatMap(keysOfSub);
  return keysOfSub(obj);
}

function pill(n) { return n ? `<span class="pill">${n} question${n === 1 ? '' : 's'}</span>` : '<span class="pill none">no questions yet</span>'; }

function drawTree() {
  const html = SPEC.map((s, si) => {
    const sid = 's' + si;
    const topics = s.topics.map((t, ti) => {
      const tid = sid + 't' + ti;
      const subs = visibleSubs(t).map((sb, bi) => {
        const bid = tid + 'b' + bi;
        let lastH = null;
        const pts = sb.points.map(p => {
          const n = (QBY[p.key] || []).length;
          let h = '';
          if (p.h && p.h !== lastH) { h = `<li class="pthead">${esc(p.h)}</li>`; lastH = p.h; }
          return h + `<li><label class="pt ${n ? '' : 'empty'}"><input type="checkbox" data-key="${p.key}" ${SEL.has(p.key) ? 'checked' : ''}>
            <span class="pid">${p.id}</span>
            <span class="ptx">${esc(p.text)}${p.eq ? `<span class="eq">${esc(p.eq)}</span>` : ''}${p.note ? `<span class="det"><i>Note: ${esc(p.note)}</i></span>` : ''}${p.bullets ? `<ul>${p.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}${p.detail ? `<span class="det">${esc(p.detail)}</span>` : ''}</span>
            ${pill(n)}</label></li>`;
        }).join('');
        return node('sub', bid, `(${sb.l})`, sb.name, nodeKeys('sub', sb), `<ul class="points">${pts}</ul>`);
      }).join('');
      return node('topic', tid, t.n, t.name, nodeKeys('topic', t), `<ul>${subs}</ul>`);
    }).join('');
    return node('subj', sid, '', s.name, nodeKeys('subj', s), `<ul>${topics}</ul>`, SUBJ_COL[s.name]);
  }).join('');
  $('tree').innerHTML = html;
  $('tree').querySelectorAll('.node').forEach(el => setCheck(el));
  updateCount();
}

function node(kind, id, num, name, keys, inner, col) {
  const n = qCount(keys);
  return `<li class="node ${kind} ${n ? '' : 'empty'} ${OPEN.has(id) ? 'open' : ''}" data-id="${id}" data-keys="${keys.join(' ')}" ${col ? `style="--sc:${col}"` : ''}>
    <div class="row"><span style="width:${kind === 'subj' ? 12 : 0}px"></span><input type="checkbox" class="cb" aria-label="Include ${esc(name)}">
    <button class="exp" aria-expanded="${OPEN.has(id)}"><span class="chev">▶</span>${num !== '' ? `<span class="num">${num}</span>` : ''}<span class="nm">${esc(name)}</span></button>${pill(n)}</div>${inner}</li>`;
}

/* a box counts as ticked when all its points WITH questions are ticked (or all points, if none have questions yet) */
function liveKeys(keys) { const q = keys.filter(k => QBY[k]); return q.length ? q : keys; }
function setCheck(el) {
  const all = el.dataset.keys.split(' '), keys = liveKeys(all);
  const on = keys.filter(k => SEL.has(k)).length;
  const cb = el.querySelector(':scope > .row > .cb');
  cb.checked = on === keys.length;
  cb.indeterminate = !cb.checked && all.some(k => SEL.has(k));
}

function refreshChecks() {
  $('tree').querySelectorAll('.node').forEach(setCheck);
  $('tree').querySelectorAll('.pt input').forEach(i => { i.checked = SEL.has(i.dataset.key); });
  updateCount();
}

/* lv = the difficulty levels to include, e.g. [1, 2] (questions.js); anything else = all levels */
const lvOk = (lv, q) => !Array.isArray(lv) || lv.includes(q.lv || 1);
const keepQ = (q, lv, calc, diag) => lvOk(lv, q) && (calc || !q.calc) && (diag !== false || !q.dg);
function selectedPool(lv = null, calc = true, diag = true) { return [...SEL].flatMap(k => QBY[k] || []).filter(q => keepQ(q, lv, calc, diag)); }
/* saved settings from before levels had hard: true|false */
const cfgLv = s => { if (!Array.isArray(s.lv) || !s.lv.length) s.lv = s.hard === false ? [1, 2] : [1, 2, 3]; delete s.hard; return s; };
const TEAM_PTS = { 1: 100, 2: 150, 3: 200 };
const lvChips = s => `<h3 style="margin-top:16px">Levels</h3><div class="chips">${[1, 2, 3].map(l => `<button class="chip ${s.lv.includes(l) ? 'on' : ''}" data-lv="${l}">Level ${l}${l === 3 ? ' ★' : ''}</button>`).join('')}</div>
        <p class="small" style="margin-top:6px">Level 1: facts and definitions. Level 2: explain, apply, calculate. Level 3 ★: several steps or a trap.</p>`;
const lvWire = (box, s, draw) => box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { const l = +b.dataset.lv, on = s.lv.includes(l); if (on && s.lv.length === 1) return; s.lv = on ? s.lv.filter(x => x !== l) : s.lv.concat(l).sort(); draw(); });

function updateCount() {
  const pool = selectedPool();
  const pts = new Set(pool.map(q => q.s)).size, byLv = [1, 2, 3].map(l => pool.filter(q => (q.lv || 1) === l).length);
  $('selCount').innerHTML = pool.length ? `<b>${pool.length}</b> questions from ${pts} spec point${pts === 1 ? '' : 's'} <span class="small" style="color:#bbb">(level 1: ${byLv[0]} · level 2: ${byLv[1]} · level 3 ★: ${byLv[2]})</span>` : '<b>0</b> questions: tick some spec points with questions';
  $('soloBtn').disabled = $('teamBtn').disabled = !pool.length;
}

$('tree').addEventListener('click', e => {
  const exp = e.target.closest('.exp');
  if (exp) {
    const li = exp.closest('.node'); li.classList.toggle('open');
    const open = li.classList.contains('open'); exp.setAttribute('aria-expanded', open);
    open ? OPEN.add(li.dataset.id) : OPEN.delete(li.dataset.id); saveOpen();
  }
});
$('tree').addEventListener('change', e => {
  const t = e.target;
  if (t.classList.contains('cb')) {
    const keys = t.closest('.node').dataset.keys.split(' ');
    const on = liveKeys(keys).every(k => SEL.has(k));
    keys.forEach(k => on ? SEL.delete(k) : SEL.add(k));
  } else if (t.dataset.key) {
    t.checked ? SEL.add(t.dataset.key) : SEL.delete(t.dataset.key);
  }
  saveSel(); refreshChecks();
});
$('selAll').onclick = () => { SEL = new Set(withQs()); saveSel(); refreshChecks(); };
$('selNone').onclick = () => { SEL.clear(); saveSel(); refreshChecks(); };
$('expAll').onclick = () => { $('tree').querySelectorAll('.node').forEach(li => { li.classList.add('open'); OPEN.add(li.dataset.id); }); saveOpen(); };
$('colAll').onclick = () => { $('tree').querySelectorAll('.node').forEach(li => li.classList.remove('open')); OPEN.clear(); saveOpen(); };

/* ---------- screens ---------- */
let SOLO = null, TEAM = null, KEYS = null;
function show(id) {
  ['menu', 'warmup', 'solosetup', 'teamsetup', 'play', 'results'].forEach(x => $(x).classList.toggle('hidden', x !== id));
  const isWarmup = id === 'warmup' || (!!SOLO && !!SOLO.warmup && (id === 'play' || id === 'results'));
  const isWarmupPlay = !!SOLO && !!SOLO.warmup && (id === 'play' || id === 'results');
  document.body.classList.toggle('proj', !!TEAM && (id === 'play' || id === 'results'));
  document.body.classList.toggle('warmup-mode', isWarmup);
  document.body.classList.toggle('warmup-play', isWarmupPlay);
  document.body.classList.toggle('warmup-need-auth', id === 'warmup' && !!WARMUP.err);
  window.scrollTo(0, 0);
}
function menu() { if (TEAM && TEAM.stop) TEAM.stop(); SOLO = TEAM = KEYS = null; show('menu'); }
$('quit').onclick = () => {
  if (SOLO && SOLO.warmup) { const ex = SOLO.exclude || ''; SOLO = TEAM = KEYS = null; showWarmupPicker(ex); return; }
  menu();
};

function scopeText() {
  const pts = [...new Set(selectedPool().map(q => q.s))];
  const by = {};
  pts.forEach(k => { const p = POINTS[k]; const lab = `${p.subject} ${p.topic.n}(${p.sub.l}) ${p.sub.name}`; by[lab] = (by[lab] || 0) + 1; });
  return Object.keys(by).join(' · ');
}

/* build a quiz of n questions spread evenly over the selected spec points (optional keys overrides global SEL) */
function buildQuiz(n, lv = null, calc = true, diag = true, keys = null) {
  const src = keys ? [...keys] : [...SEL];
  const groups = shuffle(src.filter(k => QBY[k]).map(k => shuffle(QBY[k].filter(q => keepQ(q, lv, calc, diag)))).filter(g => g.length));
  const out = [], cap = Math.ceil(n / 3); let nd = 0;   // diagram questions: aim for at most a third of the quiz, then relax if needed
  const draw = relax => {
    const can = q => relax || !q.dg || nd < cap;
    while (out.length < n && groups.some(g => g.some(can))) {
      groups.forEach(g => { if (out.length >= n) return; const j = g.map(can).lastIndexOf(true); if (j < 0) return; const q = g.splice(j, 1)[0]; if (q.dg) nd++; out.push(q); });
    }
  };
  draw(false);
  if (out.length < n) draw(true);
  return shuffle(out).sort((a, b) => (a.lv || 1) - (b.lv || 1)).map(inst);   // climbs from level 1 to level 3
}

/* build a fair Team Quiz: every team gets the exact same difficulty level (and points available) in each round */
function buildTeamQuiz(nTeams, perTeam, lv = null, calc = true, diag = true) {
  const totalN = nTeams * perTeam;
  const levels = (Array.isArray(lv) && lv.length ? lv : [1, 2, 3]).slice().sort((a, b) => a - b);
  const byLv = {};
  levels.forEach(l => {
    byLv[l] = shuffle([...SEL].filter(k => QBY[k]).map(k => shuffle(QBY[k].filter(q => keepQ(q, [l], calc, diag)))).filter(g => g.length));
  });
  const avail = l => byLv[l].reduce((s, g) => s + g.length, 0);
  const maxR = {}; levels.forEach(l => { maxR[l] = Math.floor(avail(l) / nTeams); });
  // Assign whole rounds across levels fairly (each available level gets a round first, then by remaining capacity)
  const rCnt = {}; levels.forEach(l => { rCnt[l] = 0; });
  let assigned = 0;
  while (assigned < perTeam) {
    const cands = levels.filter(l => rCnt[l] < maxR[l]);
    if (!cands.length) break;
    cands.sort((a, b) => (rCnt[a] - rCnt[b]) || ((avail(b) - rCnt[b] * nTeams) - (avail(a) - rCnt[a] * nTeams)) || (a - b));
    rCnt[cands[0]]++;
    assigned++;
  }
  const roundLvs = [];
  levels.forEach(l => { for (let i = 0; i < rCnt[l]; i++) roundLvs.push(l); });
  const cap = Math.ceil(totalN / 3); let nd = 0;
  const pickFrom = (groups, count) => {
    const picked = [];
    const draw = relaxDiag => {
      const can = q => relaxDiag || !q.dg || nd < cap;
      while (picked.length < count && groups.some(g => g.some(can))) {
        for (const g of groups) {
          if (picked.length >= count) break;
          const j = g.map(can).lastIndexOf(true);
          if (j < 0) continue;
          const q = g.splice(j, 1)[0];
          if (q.dg) nd++;
          picked.push(q);
        }
      }
    };
    draw(false);
    if (picked.length < count) draw(true);
    return shuffle(picked);
  };
  const out = [];
  roundLvs.forEach(l => {
    pickFrom(byLv[l], nTeams).forEach(q => out.push(inst(q)));
  });
  // Rare edge case (tiny pool without enough same-level questions for a full round): fill & equalize points for that round
  while (out.length < totalN) {
    const leftovers = shuffle(levels.flatMap(l => byLv[l]).filter(g => g.length));
    const round = pickFrom(leftovers, Math.min(nTeams, totalN - out.length));
    if (!round.length) break;
    const sameLv = round.every(q => (q.lv || 1) === (round[0].lv || 1));
    round.forEach(q => {
      const iq = { ...inst(q) };
      if (!sameLv) iq.teamPts = 100;
      out.push(iq);
    });
  }
  return out;
}

/* ---------- "Report this question" ----------
   Reports go to Realtime Database specQuizReports/{pushId}; only admins can read them (reports.html).
   One report per question per page visit, max 10 per visit. If sending fails they wait in localStorage and are retried. */
const REPORT_REASONS = ['The marked answer is wrong', 'More than one answer is right', 'The wording is confusing', 'Spelling or typing mistake', 'Not on the spec / too hard', 'Something else'];
const REPORTED = new Set();
function reportPayload(q, opts, pickedIdx, reason, comment) {
  const u = (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length && firebase.auth && firebase.auth().currentUser) || null;
  const n = u && u.displayName ? u.displayName.trim().split(/\s+/) : null;
  return {
    qid: q.id, reason, comment: (comment || '').slice(0, 400),
    shown: (q.q || '').replace(/<[^>]+>/g, '').slice(0, 400), ...(q.seed ? { seed: q.seed } : {}),
    options: opts.map(o => (o.t || '').replace(/<[^>]+>/g, '').slice(0, 120)),
    correct: opts.findIndex(o => o.ok), picked: pickedIdx === null ? -1 : pickedIdx,
    mode: TEAM ? 'team' : 'solo',
    name: n ? n[0] + (n.length > 1 ? ' ' + n[n.length - 1][0] + '.' : '') : '', uid: u ? u.uid : '',
    t: Date.now()
  };
}
function pushReport(rep) {
  try {
    if (window.CBSNet && CBSNet.rtPush) return CBSNet.rtPush('specQuizReports', rep, 8000);
    if (typeof firebase === 'undefined' || !firebase.apps || !firebase.apps.length || !firebase.database) return Promise.reject(new Error('offline'));
    return Promise.race([
      firebase.database().ref('specQuizReports').push(rep),
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 8000))
    ]);
  } catch (e) { return Promise.reject(e); }
}
function queueReport(rep) { const q = store.get('reportQueue') || []; q.push(rep); store.set('reportQueue', q.slice(-30)); }
function flushReports(uid) {
  const curUid = uid || (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length && firebase.auth && firebase.auth().currentUser && firebase.auth().currentUser.uid) || '';
  if (!curUid) return;
  const q = store.get('reportQueue') || []; if (!q.length) return;
  const mine = q.filter(r => r && r.uid === curUid);
  const rest = q.filter(r => r && r.uid && r.uid !== curUid);
  store.set('reportQueue', rest);
  mine.forEach(rep => pushReport(rep).catch(() => queueReport(rep)));
}
try {
  if (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length && firebase.auth) {
    firebase.auth().onAuthStateChanged(u => { if (u) flushReports(u.uid); });
  }
} catch (e) {}
function reportUI(box, q, opts, getPicked) {
  const link = box.querySelector('.replink'), panel = box.querySelector('.repbox');
  if (REPORTED.has(q.id)) { link.textContent = '⚑ Reported, thank you'; link.disabled = true; }
  link.onclick = () => {
    if (link.disabled) return;
    panel.classList.toggle('hidden');
    if (panel.innerHTML) return;
    panel.innerHTML = `<b>What’s wrong with this question?</b>
      <div class="chips">${REPORT_REASONS.map((r, i) => `<button type="button" class="chip" data-r="${i}">${esc(r)}</button>`).join('')}</div>
      <textarea maxlength="400" placeholder="Optional: tell us more (e.g. what you think the answer should be)"></textarea>
      <div class="reprow"><button type="button" class="btn green repsend" disabled>Send report</button><button type="button" class="btn alt repcancel">Cancel</button><span class="repmsg"></span></div>`;
    let reason = null;
    panel.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { reason = REPORT_REASONS[+b.dataset.r]; panel.querySelectorAll('[data-r]').forEach(x => x.classList.toggle('on', x === b)); panel.querySelector('.repsend').disabled = false; });
    panel.querySelector('.repcancel').onclick = () => panel.classList.add('hidden');
    panel.querySelector('.repsend').onclick = () => {
      if (!reason) return;
      const u = (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length && firebase.auth && firebase.auth().currentUser) || null;
      if (!u) { panel.querySelector('.repmsg').textContent = 'Sign in with Google first to report a question.'; return; }
      if (REPORTED.size >= 10) { panel.querySelector('.repmsg').textContent = 'That’s the limit for this visit. Thank you!'; return; }
      const rep = reportPayload(q, opts, getPicked(), reason, panel.querySelector('textarea').value);
      REPORTED.add(q.id);
      const done = (ok) => { panel.innerHTML = ok ? '<b>Thank you!</b> Your teacher will check this question.' : '<b>Saved.</b> It couldn’t be sent right now, so it will be sent next time you open the quiz.'; link.textContent = '⚑ Reported, thank you'; link.disabled = true; };
      panel.querySelector('.repsend').disabled = true;
      pushReport(rep).then(() => done(true)).catch(() => { queueReport(rep); done(false); });
    };
  };
}

/* a question ready to show: generators make fresh numbers each time */
function inst(q) { return q.gen ? { ...q, ...q.gen(R) } : q; }
const QBYID = {}; QUESTIONS.forEach(q => { QBYID[q.id] = q; });

/* ---------- render one question ---------- */
function renderQ(q, box, onAnswer) {
  const p = POINTS[q.s];
  const isTF = 'tf' in q;
  let opts = isTF ? [{ t: 'True', ok: q.tf === true }, { t: 'False', ok: q.tf === false }] : shuffle(q.o.map((t, i) => ({ t, ok: i === 0 })));
  let keys = isTF ? ['T', 'F'] : ['A', 'B', 'C', 'D'];
  if (q.svg && typeof DQ !== 'undefined') { const d = DQ.order(opts, o => o.t); opts = d.opts; if (d.letters) keys = ['1', '2', '3', '4']; }   // letter answers in order, numbered keys
  box.innerHTML = `<span class="qtag" style="--sc:${SUBJ_COL[p.subject]}">${p.subject} ${p.id} <span class="tf">· ${isTF ? 'True or false?' : 'Multiple choice'}</span>${q.lv ? `<span class="hardtag lv${q.lv}">${lvLabel(q)}</span>` : ''}</span>
    ${typeof DQ !== 'undefined' ? DQ.fig(q) : ''}<div class="prompt">${nuc(q.q)}</div>
    <div class="opts ${isTF ? 'n2' : ''}">${opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="key">${keys[i]}</span><span>${nuc(o.t)}</span></button>`).join('')}</div>
    <div class="qfoot"><button class="replink" type="button">⚑ Report this question</button><div class="repbox hidden"></div></div>`;
  const btns = [...box.querySelectorAll('.opt')];
  let locked = false, picked = null;
  reportUI(box, q, opts, () => picked);
  const ctl = {
    keys, isTF, answer: opts.findIndex(o => o.ok),
    pick(i) { if (locked || !btns[i] || btns[i].disabled) return; const ok = opts[i].ok; if (picked === null) picked = i; btns[i].classList.add(ok ? 'right' : 'wrong'); if (!ok) btns[i].disabled = true; onAnswer(ok, i); },
    stop() { locked = true; btns.forEach(b => b.disabled = true); },
    reveal() { btns.forEach((b, i) => { if (opts[i].ok) b.classList.add('right'); else b.classList.add('dead'); }); },
    retry() { /* wrong buttons stay crossed out; others stay live */ }
  };
  btns.forEach((b, i) => b.onclick = () => ctl.pick(i));
  return ctl;
}

document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (e.target.closest && e.target.closest('.repbox')) return;
  if (document.querySelector('.dqbig')) return;
  if (e.key === 'Enter') {
    const nx = $('nx');
    if (nx && !$('play').classList.contains('hidden')) {
      const ae = document.activeElement;
      if (ae && ae !== nx && /^(BUTTON|A)$/.test(ae.tagName)) return;
      e.preventDefault(); nx.click();
    }
    return;
  }
  if (!KEYS) return;
  const i = KEYS.keys.indexOf(e.key.toUpperCase());
  if (i >= 0) KEYS.pick(i);
});

/* ---------- solo ---------- */
$('soloBtn').onclick = () => {
  const s = cfgLv(Object.assign({ n: 10, calc: true, diag: true }, store.get('solocfg') || {}));
  const box = $('solosetup');
  const draw = () => {
    const total = selectedPool(s.lv, s.calc, s.diag).length;
    if (!total && !(s.calc && s.lv.length === 3 && s.diag)) { s.calc = s.diag = true; s.lv = [1, 2, 3]; return draw(); }
    const choices = [5, 10, 20, 30].filter(n => n < total).concat([total]);
    if (!choices.includes(s.n)) s.n = Math.min(10, total);
    box.innerHTML = `<a class="back" href="#" id="ssBack">← Choose content</a><h1>Solo</h1>
      <p class="scope">${esc(scopeText())}</p>
      <div class="card" style="margin-top:14px"><div class="in setup">
        <h3>How many questions?</h3>
        <div class="chips">${choices.map(n => `<button class="chip ${s.n === n ? 'on' : ''}" data-n="${n}">${n === total ? `All ${n}` : n}</button>`).join('')}</div>
        ${lvChips(s)}
        <label class="toggle"><input type="checkbox" id="calcOn" ${s.calc ? 'checked' : ''}> Include calculation questions</label>
        <label class="toggle"><input type="checkbox" id="diagOn" ${s.diag ? 'checked' : ''}> Include diagram and graph questions</label>
        <div style="margin-top:18px"><button class="btn big green" id="ssGo">Start →</button></div>
      </div></div>`;
    box.querySelector('#ssBack').onclick = ev => { ev.preventDefault(); menu(); };
    box.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { s.n = +b.dataset.n; draw(); });
    lvWire(box, s, draw);
    box.querySelector('#calcOn').onchange = ev => { s.calc = ev.target.checked; draw(); };
    box.querySelector('#diagOn').onchange = ev => { s.diag = ev.target.checked; draw(); };
    box.querySelector('#ssGo').onclick = () => { store.set('solocfg', s); startSolo(s.n, s.lv, s.calc, s.diag); };
  };
  draw(); show('solosetup');
};

function startSolo(n, lv, calc, diag) {
  SOLO = { qs: buildQuiz(n, lv, calc, diag), qi: -1, score: 0, res: [], n, lv, calc, diag };
  TEAM = null; show('play'); nextSolo();
}
function soloHud() {
  const pips = SOLO.qs.map((_, i) => `<i class="${i < SOLO.res.length ? (SOLO.res[i] ? 'done' : 'miss') : i === SOLO.qi ? 'now' : ''}"></i>`).join('');
  if (SOLO.warmup) {
    const ksLab = KS_DEF[SOLO.ks] ? KS_DEF[SOLO.ks].label : '';
    $('hud').innerHTML = `<div class="whud-l"><span class="whud-k">🔥 ${esc(ksLab)}</span><span class="whud-n">${SOLO.qi + 1} / ${SOLO.qs.length}</span><div class="pips">${pips}</div></div>` +
      `<div class="whud-r"><button type="button" class="whud-btn" id="wNew5" title="Draw 5 fresh questions">↻ New 5</button><button type="button" class="whud-btn" id="wFull" title="Full screen">⛶</button><button type="button" class="whud-btn" id="wBack" title="Back to KS3 / KS4">✕</button></div>`;
    const nw = $('wNew5'); if (nw) nw.onclick = () => launchWarmup(SOLO.ks, SOLO.exclude);
    const fl = $('wFull'); if (fl) fl.onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (e) {} };
    const wb = $('wBack'); if (wb) wb.onclick = () => { const ex = SOLO.exclude; SOLO = KEYS = null; showWarmupPicker(ex); };
    return;
  }
  const label = SOLO.title || 'Solo';
  $('hud').innerHTML = `<div><span class="meta">Question ${SOLO.qi + 1} of ${SOLO.qs.length}${SOLO.sub ? ' · ' + esc(SOLO.sub) : ''}</span><div class="rname">${esc(label)}</div><div class="pips">${pips}</div></div><div class="score">${SOLO.score}<small>CORRECT</small></div>`;
}
function nextSolo() {
  SOLO.qi++;
  if (SOLO.qi >= SOLO.qs.length) return soloResults();
  const q = SOLO.qs[SOLO.qi];
  soloHud();
  $('stage').innerHTML = '<div id="qbox"></div><div id="fb"></div><div class="nextrow" id="nextrow"></div>';
  const ctl = renderQ(q, $('qbox'), ok => {
    ctl.stop(); if (!ok) ctl.reveal();
    SOLO.res.push(ok); if (ok) SOLO.score++;
    soloHud();
    $('fb').innerHTML = `<div class="fb ${ok ? '' : 'bad'}"><b>${ok ? 'Correct!' : 'Not quite.'}</b> ${nuc(q.x)}</div>`;
    $('nextrow').innerHTML = `<button class="btn big green" id="nx">${SOLO.qi === SOLO.qs.length - 1 ? 'See results' : 'Next'} →</button>`;
    $('nx').onclick = nextSolo; $('nx').focus({ preventScroll: true });
  });
  KEYS = ctl;
}
function soloResults() {
  KEYS = null;
  const n = SOLO.qs.length, pct = n ? Math.round(SOLO.score / n * 100) : 0;
  const missed = SOLO.qs.filter((q, i) => !SOLO.res[i]);
  const pts = [...new Set(missed.map(q => q.s))];
  $('results').innerHTML = `<div class="card"><div class="in">
    <h2>Results</h2><div class="bigscore">${SOLO.score} / ${n}</div>
    <p style="font-size:18px;margin-top:4px">${pct}% · ${pct === 100 ? 'Perfect!' : pct >= 80 ? 'Great work.' : pct >= 50 ? 'Good start. Revise the points below.' : 'Go back over the points below, then try again.'}</p>
    ${pts.length ? `<h3>Revise these spec points</h3><ul class="revise">${pts.map(k => { const p = POINTS[k]; return `<li style="--sc:${SUBJ_COL[p.subject]}"><b>${p.subject} ${p.id}</b>${esc(p.text)}${missed.filter(q => q.s === k).map(q => `<span class="q">✗ ${nuc(q.q)}</span>`).join('')}</li>`; }).join('')}</ul>` : ''}
    <div style="margin-top:18px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn big green" id="again">${SOLO.warmup ? '↻ Another 5' : 'Play again'}</button><button class="btn big alt" id="tomenu">${SOLO.warmup ? 'KS3 / KS4' : 'Change content'}</button>${SOLO.warmup ? '<button class="btn big alt" id="wClose">✕ Close</button>' : ''}</div>
  </div></div>`;
  $('again').onclick = () => SOLO.warmup ? launchWarmup(SOLO.ks, SOLO.exclude) : startSolo(SOLO.n, SOLO.lv, SOLO.calc, SOLO.diag);
  $('tomenu').onclick = () => SOLO.warmup ? showWarmupPicker(SOLO.exclude) : menu();
  const wc = $('wClose');
  if (wc) wc.onclick = () => { window.close(); };
  show('results');
}

/* ---------- team ---------- */
/* ?team (the admin's "Team quiz" button, 17 Nov): team game only */
if (new URLSearchParams(location.search).has('team')) { $('soloBtn').hidden = true; $('teamBtn').textContent = 'Set up the teams →'; $('teamBtn').classList.remove('alt'); $('teamBtn').classList.add('green'); }
$('teamBtn').onclick = () => {
  const s = cfgLv(Object.assign({ n: 4, names: TEAM_NAMES.slice(), per: 3, timer: 30, steal: true, calc: false, diag: true }, store.get('teamcfg') || {}));
  const box = $('teamsetup');
  const draw = () => {
    const total = selectedPool(s.lv, s.calc, s.diag).length;
    if (!total && !(s.calc && s.diag && s.lv.length === 3)) { s.calc = s.diag = true; s.lv = [1, 2, 3]; return draw(); }
    if (total >= 2 && s.n > total) s.n = total;
    const perChoices = [2, 3, 5, 8, 10].filter(p => p * s.n <= total);
    if (!perChoices.length) perChoices.push(Math.max(1, Math.floor(total / s.n)));
    if (!perChoices.includes(s.per)) s.per = perChoices.reduce((a, b) => Math.abs(b - 3) < Math.abs(a - 3) ? b : a);
    const tooFew = total < 2;
    box.innerHTML = `<a class="back" href="#" id="tsBack">← Choose content</a><h1>Team game</h1>
      <p class="lede">For the board. Teams take turns; tap the answer the team chooses (or press A–D / T–F). A wrong answer can be stolen by another team for half points.</p>
      <p class="scope">${esc(scopeText())}</p>
      <div class="card" style="margin-top:14px"><div class="in setup">
        <h3>1. How many teams?</h3><div class="chips">${[2, 3, 4, 5, 6].map(n => `<button class="chip ${s.n === n ? 'on' : ''}" data-n="${n}" ${n > total ? 'disabled title="Not enough questions ticked for this many teams"' : ''}>${n}</button>`).join('')}</div>
        <div class="teamnames">${Array.from({ length: s.n }, (_, i) => `<label style="--c:${TEAM_COLS[i]}"><i></i><input value="${esc(s.names[i] || TEAM_NAMES[i])}" data-i="${i}" maxlength="18" aria-label="Team ${i + 1} name"></label>`).join('')}</div>
        <h3>2. Questions per team</h3><div class="chips">${perChoices.map(n => `<button class="chip ${s.per === n ? 'on' : ''}" data-p="${n}">${n}</button>`).join('')}</div>
        <p class="small" style="margin-top:6px">${tooFew ? `Only ${total} question available — tick at least 2 questions for a team game.` : `${s.n * s.per} questions in total (${total} available in the content you ticked).`}</p>
        <h3>3. Timer (optional)</h3><div class="chips">${[0, 20, 30, 45, 60].map(n => `<button class="chip ${s.timer === n ? 'on' : ''}" data-t="${n}">${n ? n + ' s' : 'Off'}</button>`).join('')}</div>
        <label class="toggle"><input type="checkbox" id="steal" ${s.steal ? 'checked' : ''}> Steals: a wrong answer passes to a random other team for half points (not on true-or-false questions)</label>
        ${lvChips(s).replace('Level 3 ★: several steps or a trap.', 'Level 3 ★: several steps or a trap. Points: 100, 150 and 200 (half for a steal).')}
        <label class="toggle"><input type="checkbox" id="calcOn" ${s.calc ? 'checked' : ''}> Include calculation questions (off by default: they need working out, which is slow on the board)</label>
        <label class="toggle"><input type="checkbox" id="diagOn" ${s.diag ? 'checked' : ''}> Include diagram and graph questions</label>
        <div style="margin-top:18px"><button class="btn big green" id="tsGo" ${tooFew ? 'disabled' : ''}>${tooFew ? 'Tick at least 2 questions first' : `Start: ${s.n * s.per} questions →`}</button></div>
      </div></div>`;
    box.querySelector('#tsBack').onclick = ev => { ev.preventDefault(); menu(); };
    box.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { s.n = +b.dataset.n; draw(); });
    box.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { s.per = +b.dataset.p; draw(); });
    box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { s.timer = +b.dataset.t; draw(); });
    box.querySelectorAll('.teamnames input').forEach(i => i.oninput = () => { s.names[+i.dataset.i] = i.value; });
    box.querySelector('#steal').onchange = ev => { s.steal = ev.target.checked; };
    lvWire(box, s, draw);
    box.querySelector('#calcOn').onchange = ev => { s.calc = ev.target.checked; draw(); };
    box.querySelector('#diagOn').onchange = ev => { s.diag = ev.target.checked; draw(); };
    box.querySelector('#tsGo').onclick = () => { store.set('teamcfg', s); startTeam(s); };
  };
  draw(); show('teamsetup');
};

function startTeam(s) {
  SOLO = null;
  TEAM = { cfg: s, teams: Array.from({ length: s.n }, (_, i) => ({ name: (s.names[i] || '').trim() || TEAM_NAMES[i], col: TEAM_COLS[i], score: 0, right: 0 })), qs: buildTeamQuiz(s.n, s.per, s.lv, s.calc, s.diag), qi: -1 };
  show('play'); nextTeamQ();
}

function nextTeamQ() {
  if (TEAM.stop) TEAM.stop();
  TEAM.qi++;
  if (TEAM.qi >= TEAM.qs.length) return podium();
  const q = TEAM.qs[TEAM.qi], n = TEAM.teams.length;
  let turn = TEAM.qi % n, steal = false, over = false, timer = null;
  const qBasePts = q.teamPts || TEAM_PTS[q.lv] || 100;
  const hud = () => {
    $('hud').innerHTML = `<div class="teamturn" style="--c:${TEAM.teams[turn].col}"><span class="meta">Question ${TEAM.qi + 1} of ${TEAM.qs.length}${` · ${lvLabel(q)}: ${qBasePts} points`}</span><span class="tname">${steal ? 'STEAL! ' : ''}${esc(TEAM.teams[turn].name)}${steal ? ' (half points)' : '’s turn'}</span></div>
      <div class="board">${TEAM.teams.map((t, i) => `<div class="tscore ${i === turn && !over ? 'now' : ''}" style="--c:${t.col}"><span>${esc(t.name)}</span><b>${t.score}</b></div>`).join('')}</div>`;
  };
  $('stage').innerHTML = `<div class="tbar hidden" id="tbar"><i></i><span></span></div><div id="qbox"></div><div id="fb"></div>
    <div class="nextrow" id="nextrow"><button class="btn alt" id="reveal">Reveal answer</button></div>`;
  const startTimer = () => {
    clearInterval(timer); const T = TEAM.cfg.timer; if (!T) return;
    const bar = $('tbar'); bar.classList.remove('hidden'); const t0 = Date.now();
    timer = setInterval(() => {
      const left = Math.max(0, T - (Date.now() - t0) / 1000);
      bar.querySelector('i').style.width = (left / T * 100) + '%';
      bar.querySelector('span').textContent = Math.ceil(left) + ' s';
      bar.classList.toggle('low', left <= 5);
      if (left <= 0) { clearInterval(timer); onWrong(true); }
    }, 100);
  };
  const ctl = renderQ(q, $('qbox'), ok => { if (over) return; clearInterval(timer); ok ? onRight() : onWrong(false); });
  KEYS = ctl;
  function onRight() {
    over = true; const pts = steal ? qBasePts / 2 : qBasePts;
    TEAM.teams[turn].score += pts; TEAM.teams[turn].right++; ctl.stop();
    $('fb').innerHTML = `<div class="fb"><span class="pts">+${pts}</span><b>${esc(TEAM.teams[turn].name)} ${steal ? 'steal it!' : 'got it!'}</b> ${nuc(q.x)}</div>`;
    finish();
  }
  function onWrong(timeout) {
    if (TEAM.cfg.steal && !steal && n > 1 && !ctl.isTF) {
      steal = true; const others = TEAM.teams.map((_, i) => i).filter(i => i !== turn);
      turn = others[Math.floor(Math.random() * others.length)];
      hud();
      $('fb').innerHTML = `<div class="fb bad"><b>${timeout ? 'Time’s up!' : 'Not quite.'}</b> ${esc(TEAM.teams[turn].name)}, can you steal it?</div>`;
      startTimer(); return;
    }
    over = true; ctl.stop(); ctl.reveal();
    $('fb').innerHTML = `<div class="fb bad"><span class="pts">+0</span><b>${timeout ? 'Time’s up!' : 'Not quite.'}</b> ${nuc(q.x)}</div>`;
    finish();
  }
  function finish() {
    clearInterval(timer); KEYS = null; hud();
    $('nextrow').innerHTML = `<button class="btn big green" id="nx">${TEAM.qi === TEAM.qs.length - 1 ? 'Final scores' : 'Next question'} →</button>`;
    $('nx').onclick = nextTeamQ; $('nx').focus({ preventScroll: true });
  }
  $('reveal').onclick = () => { if (over) return; over = true; clearInterval(timer); ctl.stop(); ctl.reveal(); $('fb').innerHTML = `<div class="fb bad"><b>Answer revealed.</b> ${nuc(q.x)}</div>`; finish(); };
  TEAM.stop = () => clearInterval(timer);
  hud(); startTimer();
}

function podium() {
  KEYS = null;
  const ranked = TEAM.teams.slice().sort((a, b) => b.score - a.score), top = ranked[0].score, win = ranked.filter(t => t.score === top);
  $('results').innerHTML = `<div class="card podium"><div class="in">
    <h1>${win.length > 1 ? 'It’s a tie!' : esc(win[0].name) + ' win!'}</h1>
    <div class="pod">${ranked.map((t, i) => `<div class="pl" style="--c:${t.col};--h:${Math.max(6, top ? t.score / top * 100 : 6)}"><div class="barbox"><b>${t.score}</b><div class="col"></div></div><span>${i + 1}. ${esc(t.name)}</span><span class="small">${t.right} right</span></div>`).join('')}</div>
    <div style="margin-top:22px;display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><button class="btn big green" id="again">Play again</button><button class="btn big alt" id="tomenu">Change content</button></div>
  </div></div>`;
  $('again').onclick = () => startTeam(TEAM.cfg);
  $('tomenu').onclick = menu;
  show('results');
}

drawTree();

/* ---------- Brain Warm-Up (?warmup=1) & Admin Reteach Quiz (?subs=...&n=5&auto=1) ---------- */
const SUB_KEYS_MAP = {};
SPEC.forEach(s => s.topics.forEach(t => visibleSubs(t).forEach(sb => {
  const sk = s.name[0] + t.n + sb.l;
  SUB_KEYS_MAP[sk.toUpperCase()] = keysOfSub(sb);
})));

const KS_DEF = {
  ks3: { label: 'KS3', short: 'Y8 & Y9', years: ['Y8', 'Y9'], desc: 'Years 8 & 9' },
  ks4: { label: 'KS4', short: 'Y10 & Y11', years: ['Y10', 'Y11'], desc: 'Years 10 & 11' }
};
const WARMUP = { exclude: '', data: null, err: '', loading: false, lastErrHtml: '' };

function waitAuthReady(ms = 2500) {
  return new Promise(resolve => {
    if (!window.firebase || !firebase.apps || !firebase.apps.length || !firebase.auth) return resolve();
    if (firebase.auth().currentUser) return resolve();
    let done = false, unsub = null;
    const finish = () => { if (!done) { done = true; clearTimeout(t); if (unsub) { try { unsub(); } catch (e) {} unsub = null; } resolve(); } };
    const t = setTimeout(finish, ms);
    unsub = firebase.auth().onAuthStateChanged(() => finish());
    if (done && unsub) { try { unsub(); } catch (e) {} unsub = null; }
  });
}

async function fetchAllTaught(force) {
  if (!force && WARMUP.data) return { ok: true, data: WARMUP.data };
  WARMUP.loading = true;
  await waitAuthReady(2500);
  let lastErr = '';
  try {
    if (window.CBSNet && CBSNet.rtGet) {
      const v = await CBSNet.rtGet('school/taught', 8000);
      WARMUP.data = (v && typeof v === 'object') ? v : {};
      WARMUP.err = ''; WARMUP.loading = false;
      return { ok: true, data: WARMUP.data };
    }
    if (window.firebase && firebase.apps && firebase.apps.length && firebase.database) {
      const snap = await Promise.race([
        firebase.database().ref('school/taught').once('value'),
        new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 8000))
      ]);
      const v = snap && snap.val();
      WARMUP.data = (v && typeof v === 'object') ? v : {};
      WARMUP.err = ''; WARMUP.loading = false;
      return { ok: true, data: WARMUP.data };
    }
    lastErr = 'Firebase is not available.';
  } catch (e) {
    lastErr = (e && e.message) ? e.message : 'Could not read covered topics.';
  }
  WARMUP.data = null; WARMUP.err = lastErr; WARMUP.loading = false;
  return { ok: false, err: lastErr };
}

/* Strict intersection: ONLY sub-topics covered by BOTH year groups in the chosen key stage (minus excluded lesson). */
function warmupPool(ksKey, excludeCode, taughtData) {
  const def = KS_DEF[ksKey];
  const ex = String(excludeCode || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const [yA, yB] = def.years;
  const setA = new Set(Object.entries((taughtData && taughtData[yA]) || {}).filter(([, v]) => !!v).map(([k]) => k.toUpperCase()));
  const setB = new Set(Object.entries((taughtData && taughtData[yB]) || {}).filter(([, v]) => !!v).map(([k]) => k.toUpperCase()));
  const sharedAll = [...setA].filter(k => setB.has(k));
  const shared = sharedAll.filter(sk => !ex || !sk.startsWith(ex));
  const pts = [...new Set(shared.flatMap(sk => SUB_KEYS_MAP[sk] || []))].filter(k => QBY[k]);
  const qTotal = qCount(pts);
  return { def, yA, yB, countA: setA.size, countB: setB.size, sharedAll, shared, pts, qTotal, ex };
}

function renderWarmupPicker() {
  document.body.classList.toggle('warmup-need-auth', !!WARMUP.err);
  const box = $('warmup');
  const ex = String(WARMUP.exclude || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const statusFor = ksKey => {
    if (WARMUP.loading) return 'Checking covered topics…';
    if (WARMUP.err) return 'Sign in or check connection to load covered topics';
    if (!WARMUP.data) return 'Covered topics not loaded yet';
    const p = warmupPool(ksKey, WARMUP.exclude, WARMUP.data);
    if (!p.shared.length || !p.qTotal) return `No shared topics covered by both ${p.yA} & ${p.yB}`;
    return `${p.shared.length} topic${p.shared.length === 1 ? '' : 's'} covered by both · ${p.qTotal} question${p.qTotal === 1 ? '' : 's'} available`;
  };
  box.innerHTML = `<h1>🔥 Warm-Up</h1>
    <p class="lede">Choose a key stage first. Questions are drawn <b>only</b> from topics covered by <b>both</b> year groups${ex ? ` (excluding current lesson <b>${esc(ex)}</b>)` : ''}.</p>
    <div class="wgrid">
      <button type="button" class="wcard" data-wks="ks3">
        <span class="wk">KS3</span>
        <span class="wy">Years 8 &amp; 9</span>
        <span class="ws">${esc(statusFor('ks3'))}</span>
        <span class="wgo">Start KS3 Warm-Up →</span>
      </button>
      <button type="button" class="wcard" data-wks="ks4">
        <span class="wk">KS4</span>
        <span class="wy">Years 10 &amp; 11</span>
        <span class="ws">${esc(statusFor('ks4'))}</span>
        <span class="wgo">Start KS4 Warm-Up →</span>
      </button>
    </div>
    ${WARMUP.lastErrHtml ? `<div class="werr" role="alert">${WARMUP.lastErrHtml}</div>` : ''}
    <div class="wfoot">
      <button type="button" class="btn alt" id="wReload">↻ Refresh covered topics</button>
      <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><button type="button" class="linkbtn" id="wToMenu">Full Quick Quiz</button><a class="linkbtn" href="/">🏠 Home</a></div>
    </div>`;
  box.querySelectorAll('[data-wks]').forEach(b => b.onclick = () => launchWarmup(b.dataset.wks, WARMUP.exclude));
  const rl = $('wReload');
  if (rl) rl.onclick = async () => { WARMUP.lastErrHtml = ''; renderWarmupPicker(); await fetchAllTaught(true); renderWarmupPicker(); };
  const tm = $('wToMenu');
  if (tm) tm.onclick = menu;
}

async function showWarmupPicker(excludeCode, errHtml) {
  WARMUP.exclude = excludeCode || '';
  WARMUP.lastErrHtml = errHtml || '';
  SOLO = TEAM = KEYS = null;
  const needLoad = !WARMUP.data && !WARMUP.loading;
  if (needLoad) WARMUP.loading = true;
  show('warmup');
  renderWarmupPicker();
  if (needLoad) {
    await fetchAllTaught(false);
    if (!$('warmup').classList.contains('hidden')) renderWarmupPicker();
  }
}

async function launchWarmup(ksKey, excludeCode) {
  const ks = ksKey === 'ks3' ? 'ks3' : 'ks4';
  WARMUP.exclude = excludeCode || '';
  const res = await fetchAllTaught(!WARMUP.data);
  if (!res.ok) {
    showWarmupPicker(WARMUP.exclude,
      `<b>⚠️ No questions error — could not load covered topics</b>` +
      `<p>Could not read covered topics from the school list (${esc(res.err)}). Sign in at the top right or check your connection, then try again. No questions were drawn so students aren’t shown uncovered topics.</p>`);
    return;
  }
  const p = warmupPool(ks, WARMUP.exclude, res.data);
  if (!p.pts.length || !p.qTotal) {
    const detail = p.ex && p.sharedAll.length && !p.shared.length
      ? `The only shared covered topic (${esc(p.sharedAll.join(', '))}) is excluded because it’s the current lesson (${esc(p.ex)}).`
      : `${p.yA} has <b>${p.countA}</b> covered topic${p.countA === 1 ? '' : 's'}, ${p.yB} has <b>${p.countB}</b>, and <b>${p.shared.length}</b> ${p.shared.length === 1 ? 'is' : 'are'} covered by both${p.ex ? ` (excluding ${esc(p.ex)})` : ''}.`;
    showWarmupPicker(WARMUP.exclude,
      `<b>⚠️ No questions error — no ${p.def.label} (${p.def.desc}) questions available</b>` +
      `<p>Warm-Up only draws questions from topics covered by <b>both</b> ${p.yA.replace('Y', 'Year ')} and ${p.yB.replace('Y', 'Year ')}. ${detail} Tick shared topics in <b>Admin → Teaching</b> and refresh.</p>`);
    return;
  }
  // Strictly draw from p.pts (covered by both) without mutating global SEL — prefer Level 1 recall first
  let qs = buildQuiz(5, [1], false, false, p.pts);
  if (qs.length < 5) {
    const q12 = buildQuiz(5, [1, 2], false, false, p.pts);
    if (q12.length > qs.length) qs = q12;
  }
  if (qs.length < 5) {
    const qAll = buildQuiz(5, [1, 2, 3], true, true, p.pts);
    if (qAll.length > qs.length) qs = qAll;
  }
  if (!qs.length) {
    showWarmupPicker(WARMUP.exclude,
      `<b>⚠️ No questions error — no ${p.def.label} (${p.def.desc}) questions available</b>` +
      `<p>None of the shared topics covered by both ${p.yA.replace('Y', 'Year ')} and ${p.yB.replace('Y', 'Year ')} have questions ready yet.</p>`);
    return;
  }
  const subNote = `${p.def.label} (${p.def.short}) · ${p.shared.length} shared covered topic${p.shared.length === 1 ? '' : 's'}`;
  SOLO = { qs, qi: -1, score: 0, res: [], n: qs.length, lv: [1], calc: false, diag: false, warmup: true, ks, exclude: WARMUP.exclude, title: '🔥 Warm-Up', sub: subNote };
  TEAM = null; show('play'); nextSolo();
}

// If teacher signs in while on the neutral Warm-Up screen, automatically refresh covered topics
try {
  if (window.firebase && firebase.apps && firebase.apps.length && firebase.auth) {
    firebase.auth().onAuthStateChanged(u => {
      if (u && !$('warmup').classList.contains('hidden') && !WARMUP.data && !WARMUP.loading) {
        fetchAllTaught(true).then(() => { if (!$('warmup').classList.contains('hidden')) renderWarmupPicker(); });
      }
    });
  }
} catch (e) {}

(function bootUrlModes() {
  const sp = new URLSearchParams(location.search);
  if (sp.get('warmup') === '1') {
    showWarmupPicker(sp.get('exclude') || '');
    return;
  }
  const subsParam = sp.get('subs') || sp.get('sub') || sp.get('point') || '';
  if (subsParam) {
    const tokens = subsParam.split(',').map(s => s.trim()).filter(Boolean);
    const pts = [];
    tokens.forEach(tok => {
      if (POINTS[tok]) pts.push(tok);
      else if (SUB_KEYS_MAP[tok.toUpperCase()]) pts.push(...SUB_KEYS_MAP[tok.toUpperCase()]);
    });
    if (pts.length) {
      SEL = new Set(pts);
      refreshChecks();
      if (sp.get('auto') === '1') {
        const n = Math.max(1, Math.min(20, +(sp.get('n') || 5)));
        const qs = buildQuiz(n, [1, 2, 3], true, true);
        if (qs.length) {
          SOLO = { qs, qi: -1, score: 0, res: [], n: qs.length, lv: [1, 2, 3], calc: true, diag: true, title: '⚡ Board Reteach', sub: tokens.join(', ') };
          TEAM = null; show('play'); nextSolo();
        }
      }
    }
  }
})();
