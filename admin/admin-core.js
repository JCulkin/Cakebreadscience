/* Cakebread Science — Admin console core state, auth boot, tab routing, Overview & Site Build progress */
/* Admin console (rebuilt 10 Nov 2026): the whole site + Breadventure Land. Reads Firestore users/*, specProgress/*,
   and Realtime Database specQuizBoard, specQuizReports, gameScores. Progress maths comes from QE.analyse (same rules as the game). */
const $ = id => document.getElementById(id);
const { esc, strip, ago } = window.CBSUI;
const SCI = { B: 'Biology', C: 'Chemistry', P: 'Physics' };
const DAY = 864e5, TODAY = QE.TODAY, WEEK = QE.WEEK;
const dstr = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const lastDays = n => { const t = new Date(TODAY + 'T12:00:00').getTime(); return [...Array(n)].map((_, i) => dstr(t - (n - 1 - i) * DAY)); };
const xpFor = l => 100 * l * (l - 1) / 2;
const capForPts = (l, course) => {
  if (l <= 5) return 0;
  const sa = course === 'SA', early = sa ? [2, 5] : [3, 7], step = sa ? 4 : 5;
  const k = l - 5;
  return k <= early.length ? early[k - 1] : early[early.length - 1] + (k - early.length) * step;
};
const levelOf = (xp, pts, course) => {
  let l = 1; while (xpFor(l + 1) <= xp) l++;
  let cap = 5; while (pts >= capForPts(cap + 1, course)) cap++;
  return Math.min(l, cap);
};
const QBYID = {}; QUESTIONS.forEach(q => QBYID[q.id] = q);
const ON_LIVE = window.CBSNet ? CBSNet.IS_LIVE : /^(www\.)?cakebreadscience\.com$/i.test(location.hostname);
const TOPICS = []; SPEC.forEach(s => s.topics.forEach(t => { const keys = []; t.subs.forEach(sb => { if (sb.name === 'Units') return; sb.points.forEach(p => { if (QE.POINT_QS[p.key]) keys.push(p.key); }); }); if (keys.length) TOPICS.push({ key: s.name[0] + t.n, sci: s.name, name: t.name, keys }); }));

let DB, RT, ME, D = null;   // D = loaded data


let auth = null;
function bootAdmin() {
  if (ON_LIVE) { const sh = $('p-bland-show'); if (sh) sh.remove(); }
  /* ---------- sign in (admins only) ---------- */
  if (!firebase.apps.length) firebase.initializeApp(window.firebaseConfig);
  auth = firebase.auth();
  auth.onAuthStateChanged(u => {
    ME = u;
    $('who').innerHTML = u ? `${esc(u.email)} <button id="so">Sign out</button>` : '';
    if (u) $('so').onclick = () => auth.signOut();
    const isAdmin = u && (window.ADMIN_EMAILS || []).includes(u.email);
    $('tabs').hidden = !isAdmin; $('gate').style.display = isAdmin ? 'none' : '';
    document.querySelectorAll('.panel').forEach(p => p.style.visibility = isAdmin ? '' : 'hidden');
    if (!u) { $('gateMsg').textContent = 'Sign in with your admin Google account.'; $('gateBtn').innerHTML = '<button class="btn" id="si">Sign in with Google</button>'; $('si').onclick = () => auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()); return; }
    if (!isAdmin) { $('gateMsg').textContent = 'This account is not an admin.'; $('gateBtn').innerHTML = ''; return; }
    DB = window.CBSNet ? CBSNet.fsDb() : firebase.firestore();
    RT = window.CBSNet ? CBSNet.rtDb() : firebase.database();
    load();
  });

}
window.CBSAdmin = { boot: bootAdmin, get D() { return D; }, get DB() { return DB; }, get RT() { return RT; }, get ME() { return ME; }, $, esc, strip, ago, dstr, lastDays, load, show };

/* ---------- tabs ---------- */
/* admin menu (/admin/admin-nav.js): console items carry data-t and switch here; Review, Study guides and Game showcase are real links */
$('tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; e.preventDefault(); show(b.dataset.t); };
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h && $('p-' + h)) show(h); });
function show(t) { if (t === 'boards') t = 'games';   // Leaderboards live inside Games now (23 Nov)
  document.querySelectorAll('#tabs [data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === t)); document.querySelectorAll('.panel').forEach(p => p.classList.toggle('on', p.id === 'p-' + t || p.dataset.in === t)); try { history.replaceState(null, '', '#' + t); } catch (e) {} }
document.addEventListener('click', e => {
  if (e.target.closest('[data-reload]')) load();
  if (e.target.closest('#ovRadar')) { e.preventDefault(); TCH.y = 'radar'; show('teach'); drawTeach(); return; }
  const g = e.target.closest('[data-go]'); if (g) show(g.dataset.go);
});

/* ---------- load everything ---------- */
async function load() {
  BUILD = null; BUILD_PROM = null;
  $('p-overview').innerHTML = '<div class="empty">Loading everyone\'s data…</div>';
  const safe = p => p.catch(e => { console.warn(e); return null; });
  const fsAll = col => window.CBSNet && CBSNet.fsList ? CBSNet.fsList(col, 20000) : CBSUI.within(DB.collection(col).get(), 20000, col + ' timeout');
  const rtAll = path => (window.CBSNet && CBSNet.rtGet
    ? CBSNet.rtGet(path, 15000).then(v => ({ ok: true, v: v || {} }))
    : CBSUI.within(RT.ref(path).once('value'), 15000, path + ' timeout').then(s => ({ ok: true, v: s.val() || {} })));
  const [us, sp, board, reps, games, accSnap] = await Promise.all([
    safe(fsAll('users')), safe(fsAll('specProgress')),
    safe(rtAll('specQuizBoard')), safe(rtAll('specQuizReports')), safe(rtAll('gameScores')),
    safe(rtAll('gameAccess'))]);
  if (accSnap && typeof GM !== 'undefined') GM.access = accSnap.v || {};
  if (!us) { $('p-overview').innerHTML = '<div class="empty">Could not read the users. Check your connection or Firestore rules for <code>users</code>.</div>'; return; }
  const specMap = {}; if (sp) sp.forEach(d => specMap[d.id] = d.data());
  const days7 = lastDays(7), days14 = lastDays(14);
  const students = [];
  us.forEach(doc => {
    const u = doc.data(), prog = u.specQuiz || null, game = u.questing || {};
    const a = prog ? QE.analyse(prog) : null;
    const fc = Object.values(u.progress || {}).filter(p => p && p.repetitions > 0).length;
    const subj = (specMap[doc.id] && specMap[doc.id].subjects) || u.specSubjects || {};
    const cf = specMap[doc.id] && specMap[doc.id].conf;
    const trk = ['biology', 'chemistry', 'physics'].map(k => { if (cf) { const L = k[0].toUpperCase(), all = Object.keys(QE.POINTS).filter(x => x[0] === L), n = all.filter(x => cf[x] === 3).length; return all.length ? Math.round(n / all.length * 100) : null; } const s = subj[k]; if (!s) return null; const it = s.items || {}, tot = s.total || Object.keys(it).length; return tot ? Math.round(Object.values(it).filter(v => v && v.checkbox).length / tot * 100) : null; });
    const ppTimes = Object.values(u.pastPaperClaims || {}).filter(v => typeof v === 'number' && v > 0);
    const nrTimes = Object.values(u.notesRead || {}).filter(v => typeof v === 'number' && v > 0);
    const wkTimes = Object.values(u.work || {}).map(w => w && (w.at || w.started)).filter(v => typeof v === 'number' && v > 0);
    const times = [Date.parse(u.lastAccess), Date.parse(u.settings && u.settings.lastStudyDate), Date.parse(u.specQuizSummary && u.specQuizSummary.updatedAt), prog && prog.updatedAt, game.updatedAt, ...ppTimes, ...nrTimes, ...wkTimes].filter(x => x && !isNaN(x));
    const day = d => ({ m: (game.days || {})[d] || 0, c: ((game.cd || {})[d] || {}).n || 0 });
    const st = a ? a.stats : { securedP: 0, securedQ: 0, per: { Biology: 0, Chemistry: 0, Physics: 0 } };
    const notesRead = Object.entries(u.notesRead || {}).filter(([, v]) => typeof v === 'number' && v > 0).sort((a, b) => b[1] - a[1]);
    const yr = Number(u.year);
    const hasPP = Object.values(u.pastPaperClaims || {}).some(Boolean);
    const hasWork = Object.keys(u.work || {}).length > 0;
    students.push({
      uid: doc.id, raw: u, prog, game, a, conf: cf || null, notesRead,
      name: u.displayName || u.email || doc.id, email: u.email || '', year: [8, 9, 10, 11].includes(yr) ? yr : 0, course: u.course === 'SA' ? 'SA' : '',
      nick: game.nick && !QE.checkName(game.nick) ? game.nick : '', badNick: game.nick && game.nick !== '-' && QE.checkName(game.nick) ? game.nick : '',
      last: times.length ? Math.max(...times) : 0,
      xp: Number(prog && prog.xp) || 0, pts: Number(st.securedP) || 0, secQ: Number(st.securedQ) || 0, per: st.per,
      level: prog ? levelOf(Number(prog.xp) || 0, Number(st.securedP) || 0, u.course) : 0,
      answered: prog ? Object.values(prog.q || {}).reduce((n, x) => n + (Number(x && x.n) || 0), 0) : 0,
      att: prog ? Object.values(prog.q || {}).filter(x => x && Number(x.n) > 0).length : 0,   // different questions attempted (18 Nov)
      right: Number(prog && prog.correct) || 0, missions: Number(prog && prog.missions) || 0,
      l7: QE.last7(prog || {}), get wk() { return Number(this.l7 && this.l7.t) || 0; },
      m7: days7.reduce((n, d) => n + (Number(day(d).m) || 0), 0), c7: days7.reduce((n, d) => n + (Number(day(d).c) || 0), 0),
      d14: days14.map(d => Object.assign({ d }, day(d))), fc, trk, hide: !!(prog && prog.hide),
      used: !!(prog && Object.keys(prog.q || {}).length) || fc > 0 || trk.some(x => x != null) || !!(u.longAnswers) || notesRead.length > 0 || hasPP || hasWork,
      weak: prog ? Object.keys(prog.weak || {}) : [], coins: Number(game.coins) || 0, bag: (game.bag || []).length,
      pending: game.nickPending && !QE.checkName(game.nickPending) ? game.nickPending : '', pendingAt: game.nickAt || 0,
      hwAssigned: 0, hwOpen: [], hwCount: 0, hwOverdue: 0, hw: 0,
    });
  });
  students.sort((a, b) => b.last - a.last);
  D = { allStudents: students, students: [], blockedAccounts: [], blockedUids: new Set(), hiddenUids: new Set(), board: (board && board.v) || {}, reps: (reps && reps.v) || {}, games: (games && games.v) || {}, at: Date.now(), rtOk: !!board };
  refreshStudentLists();
  drawOverview(); drawStudents(); drawMap(); drawQuestions(); drawBoards(); loadBland(); loadGames(); loadTeach(); if (typeof loadPastPapers === 'function') loadPastPapers();
  const h = location.hash.slice(1); if (h && $('p-' + h)) show(h);
}
function refreshStudentLists() {
  if (!D) return;
  const acc = (typeof GM !== 'undefined' && GM.access) ? GM.access : {};
  const byUid = new Map(D.allStudents.map(s => [s.uid, s]));
  const blocked = [];
  const blockedUids = new Set();
  const pendingUnapprovedUids = new Set();
  Object.entries(acc).forEach(([uid, v]) => {
    if (!v || typeof v !== 'object') return;
    const stu = byUid.get(uid);
    const email = (stu && stu.email) || v.email || '';
    if (isAdminEmail(email)) return;
    if (v.status === 'blocked') {
      blockedUids.add(uid);
      blocked.push({
        uid,
        name: (stu && stu.name) || v.name || v.email || uid,
        email,
        at: v.at || v.t || (stu && stu.last) || 0,
        hasDoc: !!stu,
        stu: stu || null
      });
    } else if (v.status === 'pending' && (!stu || !stu.used)) {
      pendingUnapprovedUids.add(uid);
    }
  });
  blocked.sort((a, b) => (b.at || 0) - (a.at || 0) || a.name.localeCompare(b.name));
  D.blockedAccounts = blocked;
  D.blockedUids = blockedUids;
  D.hiddenUids = new Set([...blockedUids, ...pendingUnapprovedUids]);
  D.students = D.allStudents.filter(s => !D.hiddenUids.has(s.uid));
}

/* ---------- Overview ---------- */
function openReports() {
  const hid = (D && D.hiddenUids) || new Set();
  return Object.values(D.reps).filter(r => r && !r.resolved && !(r.uid && hid.has(r.uid))).length;
}
function questionStats() {
  const o = {};
  const hid = (D && D.hiddenUids) || new Set();
  D.students.forEach(s => { if (!s.prog) return; for (const [id, x] of Object.entries(s.prog.q || {})) { if (!x.n) continue; const q = o[id] = o[id] || { id, n: 0, r: 0, who: 0 }; q.n += Number(x.n) || 0; q.r += Number(x.r) || 0; q.who++; } });
  const rep = {}; Object.values(D.reps).forEach(r => { if (r && !r.resolved && !(r.uid && hid.has(r.uid))) rep[r.qid] = (rep[r.qid] || 0) + 1; });
  return Object.values(o).map(q => Object.assign(q, { pct: q.n ? q.r / q.n : 0, rep: rep[q.id] || 0 }));
}
function drawOverview() {
  const S = D.students, act = S.filter(s => s.used), now = Date.now();
  const today = S.filter(s => dstr(s.last) === TODAY).length, week = S.filter(s => now - s.last < 7 * DAY).length;
  const players = S.filter(s => s.prog && s.answered).length;
  const m7 = S.reduce((n, s) => n + s.m7, 0), c7 = S.reduce((n, s) => n + s.c7, 0), wk = S.reduce((n, s) => n + s.wk, 0);
  const qs = questionStats(), hard = qs.filter(q => q.n >= 3).sort((a, b) => a.pct - b.pct).slice(0, 5);
  const quiet = act.filter(s => now - s.last >= 7 * DAY).sort((a, b) => b.last - a.last).slice(0, 8);
  const top = S.filter(s => s.wk).sort((a, b) => b.wk - a.wk).slice(0, 5);
  const rep = openReports();
  const kpi = (n, label, go) => `<div class="kpi ${go ? 'link' : ''}" ${go ? `data-go="${go}"` : ''}><div class="big">${n}</div><small>${label}</small></div>`;
  const waiting = S.filter(s => s.pending).sort((a, b) => a.pendingAt - b.pendingAt);
  $('p-overview').innerHTML = `${waiting.length ? `<div class="card" style="border-color:#7c3aed"><h2>Names waiting for you (${waiting.length})</h2><table>${waiting.map(s => `<tr><td><b class="nick" style="font-size:15px">${esc(s.pending)}</b></td><td>${esc(s.name)} <span class="small muted">now shown as ${esc(s.nick || googleName(s))} · asked ${ago(s.pendingAt)}</span></td><td style="text-align:right;white-space:nowrap"><button class="btn sm" data-ok="${s.uid}">Approve</button> <button class="btn alt sm" data-no="${s.uid}">Reject</button></td></tr>`).join('')}</table><div class="msg" id="nqMsg"></div></div>` : ''}
    <div id="ovPastPapers" hidden></div>
    <div class="kpis">${kpi(act.length, 'students who have used the site', 'students')}${kpi(today, 'active today', 'students')}${kpi(week, 'active in the last 7 days', 'students')}
      ${kpi(players, 'play Breadventure Land', 'students')}${kpi(m7, 'missions in the last 7 days')}${kpi(c7, 'flashcards reviewed, last 7 days')}${kpi(wk, 'right answers, last 7 days')}
      <a class="kpi link" href="/quiz/reports.html" style="text-decoration:none;color:inherit${rep ? ';border-color:var(--bad)' : ''}"><div class="big" style="${rep ? 'color:var(--bad)' : ''}">${rep}</div><small>open question reports ⚑</small></a></div>
    <div class="card" id="buildCard"><h2>Building the site</h2><p class="muted">Counting lessons and worksheets…</p></div>
    <div class="cols">
      <div class="card"><h2>Most correct · last 7 days</h2>${top.length ? `<table>${top.map((s, i) => `<tr class="click" data-uid="${s.uid}"><td>${i + 1}</td><td>${esc(s.name)}${s.nick ? `<span class="nick">${esc(s.nick)}</span>` : ''}</td><td class="n">${s.wk}</td></tr>`).join('')}</table>` : '<p class="muted">Nobody has answered anything in the last 7 days.</p>'}</div>
      <div class="card"><h2>Hardest questions</h2>${hard.length ? `<table>${hard.map(q => qRow(q, true)).join('')}</table><p style="margin-top:8px;display:flex;gap:14px;flex-wrap:wrap"><a href="#questions" data-go="questions">All questions →</a><a href="#teach" id="ovRadar">🎯 Open Misconception Radar →</a></p>` : '<p class="muted">Not enough answers yet (needs 3+ on a question).</p>'}</div>
      <div class="card links"><h2>Quick links</h2>
        <a href="/test.html">Test page</a><a href="https://github.com/JCulkin/Cakebreadscience/pulls">Next release (open pull request → its preview)</a>
        <a href="/quiz/reports.html">Question reports</a><a href="/leaderboards/">Leaderboards (student view)</a>
        <a href="/breadventure/">Breadventure Land</a><a href="/mascot/">Mascot sheet</a>
        <p class="small muted" style="margin-top:8px">Data loaded ${new Date(D.at).toLocaleTimeString('en-GB')} · <a href="#" data-reload>reload</a>${D.rtOk ? '' : ' · <b style="color:var(--bad)">Realtime Database unreadable</b>'}</p></div>
    </div>
    <div class="card" style="margin-top:14px"><h2>Gone quiet <span class="small muted" style="text-transform:none;font-family:Barlow">7+ days</span></h2>${quiet.length ? `<table>${quiet.map(s => `<tr class="click" data-uid="${s.uid}"><td>${esc(s.name)}</td><td class="muted">${ago(s.last)}</td></tr>`).join('')}</table>` : '<p class="muted">Everyone has been on in the last week.</p>'}</div>`;
  drawBuild();
  renderOverviewApprovals();
  if (typeof renderOverviewPastPapers === 'function') renderOverviewPastPapers();
}


/* ---------- Building the site (user, 18 Nov: "a box showing the progress I'm making through the website, through the lessons
   (split by subject) and through the worksheets"). Everything is counted live from the site's own files:
   lessons = /lessons/lessons.json (checked / under review), worksheets = the links on /printables/worksheets/science.html
   and /printables/worksheets/maths.html (what students can see; mark schemes not counted), spec coverage = /js/spec-index.js,
   maths sections = the headings on /specifications/maths.html. ---------- */
let BUILD = null, BUILD_PROM = null;
async function loadBuild() {
  const get = (u, how) => fetch(u, { cache: 'no-store' }).then(r => r.ok ? r[how]() : null).catch(() => null);
  const [lj, sci, ma, mt] = await Promise.all([get('/lessons/lessons.json', 'json'), get('/printables/worksheets/science.html', 'text'),
    get('/printables/worksheets/maths.html', 'text'), get('/specifications/maths.html', 'text')]);
  const [rev, ws] = await Promise.all([REVIEW.loadReview(RT).catch(() => ({ q: {}, w: {} })), REVIEW.sheetsList().catch(() => [])]);
  return { lj, sci: sci || '', ma: ma || '', mt: mt || '', rev, ws, wsHashed: false };
}
function drawBuild() {
  const box = $('buildCard'); if (!box) return;
  if (!BUILD) {
    if (!BUILD_PROM) BUILD_PROM = loadBuild().then(b => { BUILD = b; BUILD_PROM = null; drawBuild(); }).catch(() => { BUILD_PROM = null; });
    return;
  }
  const IX = (typeof SPEC_INDEX !== 'undefined' && SPEC_INDEX) || { pts: {}, res: [] };
  const SUB = { biology: 'Biology', chemistry: 'Chemistry', physics: 'Physics' }, LETTER = { biology: 'B', chemistry: 'C', physics: 'P' };
  const subsOf = id => { const sp = SPEC.find(x => x.name === SUB[id]); return sp ? sp.topics.flatMap(t => t.subs.filter(sb => sb.name !== 'Units').map(sb => LETTER[id] + t.n + sb.l)) : []; };
  const links = (html, re) => [...new Set([...html.matchAll(re)].map(m => m[1].replace(/^.*?(biology|chemistry|physics|maths)\//, '$1/')))].filter(u => !/_ms\.html$/.test(u));
  const kindOf = u => /_challenge/.test(u) ? 'challenge' : /_practice/.test(u) ? 'practice' : 'sheet';
  const sheets = links(BUILD.sci, /href="([^"#?]*(?:biology|chemistry|physics)\/[^"#?]+\.html)"/g);
  const bar = (a, b, tot) => `<div class="bar" style="height:14px;border:1.5px solid var(--ink)"><i class="s" style="width:${tot ? a / tot * 100 : 0}%"></i><i class="l" style="width:${tot ? b / tot * 100 : 0}%"></i></div>`;
  const all = Object.keys(IX.pts), with_ = f => all.filter(k => f(IX.pts[k])).length;
  const isSheet = i => IX.res[i] && IX.res[i][0] === 'sheet';
  const done = [], review = [];
  const RQ = REVIEW.counts(QUESTIONS, BUILD.rev.q, q => q.id, REVIEW.qHash);
  const wst = s => REVIEW.statusWFast(BUILD.rev.w, s);
  const wline = sub => { const all = BUILD.ws.filter(s => s.subj === sub && !s.archived), c = { todo: 0, changed: 0, fix: 0, ok: 0 }; all.forEach(s => c[wst(s)]++);
    return { all, c, html: `<br><b>${all.length}</b> made · <span style="color:var(--s)"><b>${c.ok}</b> checked</span> · <b>${c.todo + c.changed}</b> to review${c.changed ? ` (${c.changed} changed)` : ''}${c.fix ? ` · <span style="color:var(--bad)">${c.fix} need a fix</span>` : ''}${all.some(s => !s.live) ? ` · ${all.filter(s => !s.live).length} not on the worksheet pages yet` : ''}` }; };
  const rows = Object.keys(SUB).map(id => {
    const subs = subsOf(id), L = LETTER[id];
    const ls = BUILD.lj && (BUILD.lj.subjects || []).find(x => x.id === id);
    const tops = ls ? ls.sections.flatMap(sec => sec.topics) : [];
    const ck = tops.filter(t => t.status === 'checked'), dr = tops.filter(t => t.status === 'draft');
    ck.forEach(t => done.push(`<a href="/lessons/${id}/${t.code}/">${SUB[id]} ${esc(t.code)} ${esc(t.title.replace(/\s*\(.*\)$/, ''))}</a>`));
    dr.forEach(t => review.push(ON_LIVE
      ? `<span>${SUB[id]} ${esc(t.code)} ${esc(t.title.replace(/\s*\(.*\)$/, ''))} <span class="muted">(staging)</span></span>`
      : `<a href="/lessons/${id}/${t.code}/draft/">${SUB[id]} ${esc(t.code)} ${esc(t.title.replace(/\s*\(.*\)$/, ''))}</a>`));
    const nTop = tops.length || subs.length;
    const mine = sheets.filter(u => u.startsWith(id + '/')), k = { sheet: 0, practice: 0, challenge: 0 }; mine.forEach(u => k[kindOf(u)]++);
    const covered = new Set(all.filter(x => x[0] === L && (IX.pts[x].r || []).some(isSheet)).map(x => IX.pts[x].s)).size;
    const pts = all.filter(x => x[0] === L), pSheet = pts.filter(x => (IX.pts[x].r || []).some(isSheet)).length;
    return `<tr><td><b class="subj ${L}">${SUB[id]}</b></td>
      <td>${bar(ck.length, dr.length, nTop)}<div class="small">${ck.length} checked · ${dr.length} under review · ${nTop - ck.length - dr.length} to make <span class="muted">of ${nTop}${ls ? ' lessons' : ' sub-topics (no lesson list yet)'}</span></div></td>
      <td>${bar(covered, 0, subs.length)}<div class="small">${covered} of ${subs.length} sub-topics · ${pSheet} of ${pts.length} spec points<br><span class="muted">${k.sheet} worksheets · ${k.practice} practice · ${k.challenge} challenge</span>${wline(id).html}</div></td></tr>`;
  });
  /* maths: sections from the maths tracker, sheets from the maths worksheet page (filenames start with the section, e.g. 4.1_4.2_…) */
  const msec = [...new Set([...BUILD.mt.matchAll(/>\s*(\d\.\d+)\s*-\s*[^<]+</g)].map(m => m[1]))];
  const msheets = links(BUILD.ma, /href="([^"#?]*maths\/[^"#?]+\.html)"/g);
  const mcov = new Set(msheets.flatMap(u => (u.split('/').pop().match(/^(?:\d\.\d+_)+/) || [''])[0].split('_').filter(Boolean)));
  const mhit = msec.filter(x => mcov.has(x)).length;
  rows.push(`<tr><td><b class="subj M">Maths</b></td><td class="muted small">No maths lessons planned yet</td>
    <td>${bar(mhit, 0, msec.length)}<div class="small">${mhit} of ${msec.length} spec sections · ${msheets.length} worksheets${wline('maths').html}${msec.length ? `<br><span class="muted">No sheet numbered for: ${msec.filter(x => !mcov.has(x)).join(', ') || 'none'}</span>` : ''}</div></td></tr>`);
  const tl = rows.length;
  box.innerHTML = `<h2>Building the site</h2>
    <div class="bkpi"><span><b>${with_(p => p.n)}</b>/${all.length} spec points have quiz questions</span><span><b>${with_(p => p.c)}</b>/${all.length} have flashcards</span>
      <span><b>${with_(p => (p.r || []).some(isSheet))}</b>/${all.length} have a worksheet</span><span><b>${sheets.length + msheets.length}</b> worksheets live</span>
      <span><b>${done.length}</b> lessons checked · <b>${review.length}</b> under review</span></div>
    <div class="bkpi" style="background:#f6f4ee;border:1.5px solid var(--ink);padding:8px 12px;align-items:center"><span><b style="color:var(--s)">${RQ.ok}</b>/${RQ.total} questions you've checked</span><span><b>${RQ.todo + RQ.changed}</b> to review${RQ.changed ? ` (${RQ.changed} changed since checked)` : ''}</span>${RQ.fix ? `<span><b style="color:var(--bad)">${RQ.fix}</b> need a fix</span>` : ''}
      <span><b style="color:var(--s)">${BUILD.ws.filter(s => !s.archived && wst(s) === 'ok').length}</b>/${BUILD.ws.filter(s => !s.archived).length} worksheets checked${BUILD.wsHashed ? '' : ' <button class="btn alt sm" id="wsHashBtn" style="margin-left:4px">Check for edits</button>'}</span><a class="btn" href="/admin/review.html" style="margin-left:auto">✅ Review questions and worksheets →</a></div>
    <div style="overflow-x:auto"><table class="build"><thead><tr><th></th><th>Lessons</th><th>Worksheets</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>
    ${done.length || review.length ? `<p class="small" style="margin-top:8px">${done.length ? `<b>Checked:</b> ${done.join(' · ')}` : ''}${done.length && review.length ? '<br>' : ''}${review.length ? `<b>Under review:</b> ${review.join(' · ')}` : ''}</p>` : ''}
    <p class="small muted" style="margin-top:6px">Green = done (checked lesson / sub-topic with a worksheet), amber = lesson under review. Checked = you pressed “It's good” in Review and it hasn't changed since. Counted from the live lesson list, the worksheet pages and the spec index (built ${esc(IX.built || '?')}). <a href="/lessons/">Lessons</a> · <a href="/printables/worksheets/science.html">Science worksheets</a> · <a href="/printables/worksheets/maths.html">Maths worksheets</a></p>`;
  if ($('wsHashBtn')) $('wsHashBtn').onclick = async () => {
    const b = $('wsHashBtn'); b.disabled = true; b.textContent = 'Checking…';
    try { BUILD.ws = await REVIEW.sheets((d, n) => { if ($('wsHashBtn')) $('wsHashBtn').textContent = `Checking ${d}/${n}…`; }); BUILD.wsHashed = true; drawBuild(); }
    catch (e) { b.disabled = false; b.textContent = 'Check for edits'; }
  };
}

/* Students table columns (user, 18 Nov: "change which columns display, to switch them, and a column for questions attempted").
   Shown + order saved in this browser (localStorage cbs.admin.cols). Student name is always first. */
const isAdminEmail = email => !!(email && (window.ADMIN_EMAILS || []).includes(email));
const fmtDue = x => x ? new Date(x + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : '';
