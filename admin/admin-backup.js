/* Cakebread Science — Admin Backup/Restore & Games/Account Approvals */
/* ---------- Backup (Firestore + Realtime Database, v3) ---------- */
const RTDB_NODES = [
  'school', 'bland', 'gameAccess', 'gameLog', 'gameScores', 'specQuizBoard', 'specQuizReports', 'musicBook',
  'solarSystemHighScores', 'desertTaxiHighScores', 'koiFishHighScores', 'pongHighScores',
  'jumpyHighScores', 'snakeHighScores', 'azulDungeonHighScores', 'jumpTrianglesHighScores'
];
const GAME_SCORE_BOARDS = ['elements-game', 'cell-game', 'typing-game'];
$('exp').onclick = async () => {
  $('exp').disabled = true; $('impBtn').disabled = true; $('bMsg').className = 'msg'; $('bMsg').textContent = 'Exporting Firestore and Realtime Database…';
  try {
    const [snap, spRes, f1Res, tmRes, ...rtVals] = await Promise.all([
      DB.collection('users').get(),
      DB.collection('specProgress').get().then(s => ({ ok: true, s })).catch(e => ({ ok: false, err: e.code || e.message })),
      DB.collection('f1Scores').get().then(s => ({ ok: true, s })).catch(e => ({ ok: false, err: e.code || e.message })),
      DB.collection('teams').get().then(s => ({ ok: true, s })).catch(e => ({ ok: false, err: e.code || e.message })),
      ...RTDB_NODES.map(k => RT.ref(k).once('value').then(s => ({ ok: true, v: s.val() })).catch(e => ({ ok: false, err: e.code || e.message })))
    ]);
    const out = { exportedAt: new Date().toISOString(), version: 3, users: {}, specProgress: {}, f1Scores: {}, teams: {}, rtdb: {} };
    snap.forEach(d => out.users[d.id] = d.data());
    const failed = [];
    if (spRes.ok && spRes.s) spRes.s.forEach(d => out.specProgress[d.id] = d.data());
    else failed.push('specProgress');
    if (f1Res.ok && f1Res.s) f1Res.s.forEach(d => out.f1Scores[d.id] = d.data());
    if (tmRes.ok && tmRes.s) tmRes.s.forEach(d => out.teams[d.id] = d.data());
    RTDB_NODES.forEach((k, i) => { if (rtVals[i].ok) { if (rtVals[i].v != null) out.rtdb[k] = rtVals[i].v; } else failed.push(k); });
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' }));
    a.download = `cakebread-backup-${TODAY}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    const rtList = Object.keys(out.rtdb);
    $('bMsg').className = failed.length ? 'msg err' : 'msg ok';
    $('bMsg').textContent = `Downloaded ${Object.keys(out.users).length} students, ${Object.keys(out.specProgress).length} trackers, and ${rtList.length} Realtime Database nodes (${rtList.join(', ') || 'none'}).` + (failed.length ? ` Could not read: ${failed.join(', ')}.` : '');
  } catch (e) { $('bMsg').className = 'msg err'; $('bMsg').textContent = 'Backup failed: ' + e.message; }
  $('exp').disabled = false; $('impBtn').disabled = false;
};
$('impBtn').onclick = () => $('imp').click();
$('imp').onchange = e => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader();
  rd.onload = async () => {
    try {
      const b = JSON.parse(rd.result); if (!b || typeof b !== 'object' || (!b.users && !b.rtdb && !b.specProgress)) throw new Error('nothing recognisable in this backup file');
      const uCount = Object.keys(b.users || {}).length, spCount = Object.keys(b.specProgress || {}).length;
      const rtKeys = Object.keys(b.rtdb || {}).filter(k => RTDB_NODES.includes(k));
      if (uCount + spCount + rtKeys.length === 0) throw new Error('backup file contains no student, tracker or database data');
      const parts = []; if (uCount) parts.push(`${uCount} students`); if (spCount) parts.push(`${spCount} trackers`); if (rtKeys.length) parts.push(`Realtime Database (${rtKeys.join(', ')})`);
      if (!confirm(`Restore the backup from ${b.exportedAt ? new Date(b.exportedAt).toLocaleString('en-GB') : 'an unknown date'}?\n\nWill overwrite: ${parts.join(' + ')}.\nThis cannot be undone.`)) return;
      $('exp').disabled = true; $('impBtn').disabled = true;
      $('bMsg').className = 'msg'; $('bMsg').textContent = 'Restoring…';
      const fsFail = [];
      async function writeBatchCol(colName, entries) {
        const list = Object.entries(entries || {});
        for (let i = 0; i < list.length; i += 400) {
          const chunk = list.slice(i, i + 400);
          try {
            const batch = DB.batch();
            chunk.forEach(([id, d]) => batch.set(DB.collection(colName).doc(id), d));
            await batch.commit();
          } catch (_) {
            for (const [id, d] of chunk) {
              try { await DB.collection(colName).doc(id).set(d); }
              catch (err) { fsFail.push(colName + '/' + id + ': ' + (err.code || err.message)); }
            }
          }
        }
      }
      await writeBatchCol('users', b.users);
      await writeBatchCol('specProgress', b.specProgress);
      if (b.f1Scores) await writeBatchCol('f1Scores', b.f1Scores);
      if (b.teams) await writeBatchCol('teams', b.teams);
      const rtFail = [];
      for (const k of rtKeys) { try { await RT.ref(k).set(b.rtdb[k]); } catch (err) { rtFail.push(k + ': ' + (err.code || err.message)); } }
      const allFail = [...fsFail, ...rtFail];
      $('bMsg').className = allFail.length ? 'msg err' : 'msg ok';
      $('bMsg').textContent = allFail.length ? `Partial restore — some items failed (${allFail.length}): ${allFail.slice(0, 5).join('; ')}` : `Restored ${parts.join(' + ')}.`;
      await load();
    } catch (err) { $('bMsg').className = 'msg err'; $('bMsg').textContent = 'Restore failed: ' + err.message; }
    finally { $('exp').disabled = false; $('impBtn').disabled = false; e.target.value = ''; }
  };
  rd.readAsText(f); };

/* ---------- Games: Elevenstudents games access & play log (separated from site login 18 Dec 2026) ----------
   RTDB gameAccess/{uid} = {status: 'pending'|'approved'|'blocked' (site), games: 'pending'|'approved'|'blocked' (Elevenstudents),
                            name, email, t, by, at, gamesAt, gamesBy}
   RTDB gameLog/{id}     = {uid, name, email, game, title, page, mode: 'gate'|'log', t, last} */
const GM = { access: {}, log: [], ok: true, loaded: false, err: '', filt: { who: '', game: '', stu: 'all' } };
const gameName = r => r.title || r.game || '?';
const mins = r => Math.max(0, Math.round(((r.last || r.t) - r.t) / 60000));
async function loadGames() {
  $('p-games').innerHTML = '<div class="empty">Loading games…</div>';
  try {
    const getAcc = window.CBSNet && CBSNet.rtGet ? CBSNet.rtGet('gameAccess', 15000) : CBSUI.within(RT.ref('gameAccess').once('value'), 15000, 'gameAccess timeout').then(s => s.val());
    const getLog = CBSUI.within(RT.ref('gameLog').orderByChild('t').limitToLast(3000).once('value'), 15000, 'gameLog timeout')
      .then(l => { const out = []; l.forEach(c => { const v = c.val(); if (v && v.t) out.push(v); }); return out.reverse(); })
      .catch(async () => {
        if (!(window.CBSNet && CBSNet.rtGet)) throw new Error('gameLog timeout');
        const raw = await CBSNet.rtGet('gameLog', 15000);
        return Object.values(raw || {}).filter(v => v && v.t).sort((a, b) => b.t - a.t).slice(0, 3000);
      });
    const [aVal, logArr] = await Promise.all([getAcc, getLog]);
    GM.access = aVal || {}; GM.log = logArr; GM.ok = true; GM.loaded = true;
    if (typeof refreshStudentLists === 'function') refreshStudentLists();
  } catch (e) { GM.ok = false; GM.loaded = true; GM.err = e.code || e.message; }
  drawOverview(); drawStudents(); drawMap(); drawQuestions(); drawBoards();
  if (typeof BL !== 'undefined' && BL.world) drawBland();
  if (typeof TCH !== 'undefined' && TCH.data) { computeHomework(); drawTeach(); }
  drawGames();
}
function redrawAllAdmin() {
  if (typeof refreshStudentLists === 'function') refreshStudentLists();
  if (typeof computeHomework === 'function') computeHomework();
  drawOverview(); drawStudents(); drawMap(); drawQuestions(); drawBoards();
  if (typeof BL !== 'undefined' && BL.world) drawBland();
  if (typeof TCH !== 'undefined' && TCH.data) drawTeach();
  drawGames();
}
async function scrubBlockedLeaderboards(uid) {
  const boards = new Set([...GAME_SCORE_BOARDS, ...Object.keys((D && D.games) || {})]);
  await Promise.all([
    RT.ref('specQuizBoard/' + uid).remove().catch(() => {}),
    ...[...boards].map(b => RT.ref(`gameScores/${b}/${uid}`).remove().catch(() => {})),
    DB.collection('f1Scores').doc(uid).delete().catch(() => {})
  ]);
  if (D && D.board) delete D.board[uid];
  if (D && D.games) boards.forEach(b => { if (D.games[b]) delete D.games[b][uid]; });
}
async function setAccess(uid, status, extra) {
  const cur = GM.access[uid] || {};
  const v = Object.assign({ name: cur.name || '', email: cur.email || '', t: cur.t || Date.now() }, cur, extra || {}, { status, by: ME.email, at: Date.now() });
  await RT.ref('gameAccess/' + uid).set(v); GM.access[uid] = v;
  if (status === 'blocked') await scrubBlockedLeaderboards(uid);
  redrawAllAdmin();
}
async function setGameAccess(uid, gamesStatus, extra) {
  const cur = GM.access[uid] || {};
  const upd = Object.assign({}, extra || {}, { games: gamesStatus, gamesBy: ME.email, gamesAt: Date.now() });
  if (!cur.name && upd.name) {} else if (cur.name) upd.name = cur.name;
  if (!cur.email && upd.email) {} else if (cur.email) upd.email = cur.email;
  await RT.ref('gameAccess/' + uid).update(upd);
  GM.access[uid] = Object.assign({}, cur, upd);
  drawGames();
  renderOverviewApprovals();
}
function renderOverviewApprovals(ovMsg) {
  const oldNote = $('gPendNote'); if (oldNote) oldNote.remove();
  if (!GM.loaded || !GM.ok) return;
  const sitePend = Object.entries(GM.access).filter(([, v]) => v && v.status === 'pending' && !isAdminEmail(v.email)).sort((a, b) => (a[1].t || 0) - (b[1].t || 0));
  const hidUids = (D && D.hiddenUids) || new Set();
  const gamePend = Object.entries(GM.access).filter(([u, v]) => v && v.games === 'pending' && v.status !== 'blocked' && v.status !== 'pending' && !hidUids.has(u) && !isAdminEmail(v.email));
  if (!sitePend.length && !gamePend.length && !ovMsg) return;
  const rows = sitePend.map(([u, v]) => `<tr><td><b>${esc(v.name || v.email || u)}</b>${v.email ? `<div class="small muted">${esc(v.email)}</div>` : ''}</td><td class="small muted">asked ${ago(v.t)}</td><td style="text-align:right;white-space:nowrap"><button class="btn sm" data-ov-ga="${esc(u)}" data-s="approved">Approve</button> <button class="btn sm warn" data-ov-ga="${esc(u)}" data-s="blocked">Block</button></td></tr>`).join('');
  const heading = sitePend.length ? `🔐 Accounts waiting for approval (${sitePend.length})` : gamePend.length ? `🎮 Games approval waiting (${gamePend.length})` : '🔐 Account approvals';
  $('p-overview').insertAdjacentHTML('afterbegin', `<div class="card" id="gPendNote" style="border-color:#ca8a04;background:#fffbe6"><h2>${heading}</h2>${ovMsg ? `<div class="msg ok" style="margin-bottom:8px">${esc(ovMsg)}</div>` : ''}${sitePend.length ? `<p class="small muted">New Google accounts need your approval before they can open lessons, worksheets, flashcards or Questing. Blocking removes them everywhere (kept only in Blocked accounts at the bottom of Students).</p>${sitePend.length > 1 ? '<div class="acts"><button class="btn sm" id="ovGAll">Approve all waiting</button></div>' : ''}<table>${rows}</table>` : ''}${gamePend.length ? `<p class="small" style="margin-top:8px">🎮 <b>${gamePend.length}</b> approved student${gamePend.length === 1 ? '' : 's'} asking to play Elevenstudents games · <button class="btn alt sm" data-go="games">Review on Games tab →</button></p>` : ''}</div>`);
  const card = $('gPendNote');
  card.querySelectorAll('[data-ov-ga]').forEach(b => b.onclick = async () => {
    b.disabled = true;
    try { await setAccess(b.dataset.ovGa, b.dataset.s); renderOverviewApprovals(b.dataset.s === 'approved' ? 'Account approved.' : 'Account blocked (moved to Students → Blocked accounts).'); }
    catch (e) { b.disabled = false; renderOverviewApprovals('Could not save: ' + (e.code || e.message)); }
  });
  if ($('ovGAll')) $('ovGAll').onclick = async () => {
    const btn = $('ovGAll'); btn.disabled = true;
    try {
      const now = Date.now();
      for (const [u, cur] of sitePend) {
        const v = Object.assign({ name: cur.name || '', email: cur.email || '', t: cur.t || now }, cur, { status: 'approved', by: ME.email, at: now });
        await RT.ref('gameAccess/' + u).set(v); GM.access[u] = v;
      }
      redrawAllAdmin();
      renderOverviewApprovals('Approved everyone who was waiting.');
    } catch (e) { btn.disabled = false; renderOverviewApprovals('Could not save: ' + (e.code || e.message)); }
  };
}
function drawGames(msg) {
  const el = $('p-games');
  if (!GM.loaded) return;
  const hidUids = (D && D.hiddenUids) || new Set();
  const realStudents = (D ? D.students : []).filter(s => !isAdminEmail(s.email) && !hidUids.has(s.uid));
  const byUidStu = new Map(realStudents.map(s => [s.uid, s]));
  // Only show approved/real students on the Games tab — never blocked or unapproved strangers
  const gamePend = Object.entries(GM.access)
    .filter(([u, v]) => v && v.games === 'pending' && v.status !== 'blocked' && v.status !== 'pending' && !hidUids.has(u) && !isAdminEmail(v.email || (byUidStu.get(u) || {}).email))
    .sort((a, b) => (a[1].gamesAt || a[1].t || 0) - (b[1].gamesAt || b[1].t || 0));
  if ($('gTab')) $('gTab').textContent = gamePend.length ? `Games (${gamePend.length})` : 'Games';
  renderOverviewApprovals();
  if (typeof drawInactiveCard === 'function') drawInactiveCard();
  if (typeof drawBlockedCard === 'function') drawBlockedCard();
  if (!GM.ok) { el.innerHTML = `<div class="card"><h2>Games access isn't switched on yet</h2><p class="muted">Couldn't read <code>gameAccess</code> / <code>gameLog</code> (${esc(GM.err)}). Publish the Realtime Database rules first.</p></div>`; return; }

  const since = Date.now() - 7 * DAY;
  const cleanLog = GM.log.filter(r => !hidUids.has(r.uid));
  const byUid = {}; cleanLog.forEach(r => { const b = byUid[r.uid] = byUid[r.uid] || { n: 0, n7: 0, m7: 0, last: 0 }; b.n++; b.last = Math.max(b.last, r.t); if (r.t >= since) { b.n7++; b.m7 += mins(r); } });
  const nm = (uid, v) => esc((byUidStu.get(uid) || {}).name || (v && (v.name || v.email)) || uid);
  const em = (uid, v) => { const e = (byUidStu.get(uid) || {}).email || (v && v.email) || ''; return e ? `<div class="small muted">${esc(e)}</div>` : ''; };
  const play = uid => { const b = byUid[uid]; return b ? `${b.n7} plays · ${b.m7} min this week<div class="small muted">last ${ago(b.last)}</div>` : '<span class="muted">never played</span>'; };

  // Build unified list of approved students for Games allow/block controls
  const stuList = realStudents.map(s => {
    const v = GM.access[s.uid] || {};
    const gst = v.games === 'approved' ? 'approved' : v.games === 'blocked' ? 'blocked' : v.games === 'pending' ? 'pending' : 'none';
    return { uid: s.uid, name: s.name, email: s.email, year: s.year, gst, lastPlay: (byUid[s.uid] || {}).last || 0 };
  });
  // Also include site-approved accounts in GM.access that haven't created a Firestore doc yet
  Object.entries(GM.access).forEach(([u, v]) => {
    if (!v || v.status !== 'approved' || byUidStu.has(u) || hidUids.has(u) || isAdminEmail(v.email)) return;
    const gst = v.games === 'approved' ? 'approved' : v.games === 'blocked' ? 'blocked' : v.games === 'pending' ? 'pending' : 'none';
    stuList.push({ uid: u, name: v.name || v.email || u, email: v.email || '', year: 0, gst, lastPlay: (byUid[u] || {}).last || 0 });
  });
  const cAll = stuList.length, cOk = stuList.filter(x => x.gst === 'approved').length, cBlk = stuList.filter(x => x.gst === 'blocked').length;
  const fStu = GM.filt.stu || 'all';
  const shownStu = stuList
    .filter(x => fStu === 'all' || (fStu === 'approved' ? x.gst === 'approved' : fStu === 'blocked' ? x.gst === 'blocked' : x.gst === 'none' || x.gst === 'pending'))
    .sort((a, b) => ({ blocked: 0, pending: 1, approved: 2, none: 3 }[a.gst] - { blocked: 0, pending: 1, approved: 2, none: 3 }[b.gst]) || (b.lastPlay - a.lastPlay) || a.name.localeCompare(b.name));

  const gTag = gst => gst === 'approved' ? '<span class="tag green">Allowed</span>' : gst === 'blocked' ? '<span class="tag red">Blocked</span>' : gst === 'pending' ? '<span class="tag amber">Asked</span>' : '<span class="tag">Not requested</span>';
  const rowsP = gamePend.map(([u, v]) => `<tr><td class="sname">${nm(u, v)}${em(u, v)}</td><td class="small muted">${ago(v.gamesAt || v.t)}</td><td style="text-align:right;white-space:nowrap"><button class="btn sm" data-gm-uid="${esc(u)}" data-gs="approved">Allow games</button> <button class="btn sm warn" data-gm-uid="${esc(u)}" data-gs="blocked">Block</button></td></tr>`).join('');
  const rowsS = shownStu.map(s => `<tr><td class="sname"><b>${esc(s.name)}</b>${s.year ? ` <span class="tag">Y${s.year}</span>` : ''}${s.email ? `<div class="small muted">${esc(s.email)}</div>` : ''}</td><td>${gTag(s.gst)}</td><td class="small">${play(s.uid)}</td><td style="text-align:right;white-space:nowrap">${s.gst !== 'approved' ? `<button class="btn sm${s.gst === 'blocked' ? ' alt' : ''}" data-gm-uid="${esc(s.uid)}" data-gs="approved">Allow</button>` : ''}${s.gst !== 'blocked' ? ` <button class="btn sm warn" data-gm-uid="${esc(s.uid)}" data-gs="blocked">Block</button>` : ''}</td></tr>`).join('');

  // play log (real students only)
  const games = [...new Set(cleanLog.map(gameName))].sort();
  const people = [...new Set(cleanLog.map(r => r.uid))].map(u => [u, (cleanLog.find(r => r.uid === u) || {}).name || u]).sort((a, b) => String(a[1]).localeCompare(b[1]));
  const L = cleanLog.filter(r => (!GM.filt.who || r.uid === GM.filt.who) && (!GM.filt.game || gameName(r) === GM.filt.game));
  const per = {}; cleanLog.filter(r => r.t >= since).forEach(r => { const k = gameName(r); const b = per[k] = per[k] || { n: 0, m: 0, who: new Set(), gate: r.mode !== 'log' }; b.n++; b.m += mins(r); b.who.add(r.uid); });
  const rowsG = Object.entries(per).sort((a, b) => b[1].n - a[1].n).map(([k, b]) => `<tr><td>${esc(k)} ${b.gate ? '<span class="tag">approval</span>' : '<span class="tag green">open</span>'}</td><td class="n">${b.n}</td><td class="n">${b.who.size}</td><td class="n">${b.m}</td></tr>`).join('');
  const safeRelPage = p => String(p || '').replace(/^[\/\\]+/, '').replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:/, '');
  const rowsL = L.slice(0, 300).map(r => `<tr><td>${new Date(r.t).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td><td>${esc(r.name || r.email || r.uid)}</td><td><a href="/${esc(safeRelPage(r.page))}" target="_blank" rel="noopener">${esc(gameName(r))}</a></td><td class="n">${mins(r)}</td></tr>`).join('');
  const tbl = (head, rows, empty) => rows ? `<div class="wrapx"><table><tr>${head}</tr>${rows}</table></div>` : `<p class="muted">${empty}</p>`;

  el.innerHTML = (msg ? `<div class="msg ${/^Could not/i.test(msg) ? 'err' : 'ok'}" style="margin-bottom:10px">${esc(msg)}</div>` : '')
    + `<div class="cols"><div>`
    + `<div class="card"${gamePend.length ? ' style="border-color:#ca8a04;background:#fffbe6"' : ''}><h2>Waiting for games approval (${gamePend.length})</h2><p class="small muted">Students must sign in and tap <b>Ask teacher for approval</b> before playing any Elevenstudents game. Blocking games never affects their science lessons or homework.</p>${gamePend.length > 1 ? '<div class="acts"><button class="btn sm" id="gAll">Allow all waiting</button></div>' : ''}${tbl('<th>Student</th><th>Asked</th><th></th>', rowsP, 'Nobody is waiting for games approval.')}</div>`
    + `<div class="card"><h2>Student games access (${cOk} allowed · ${cBlk} blocked)</h2><div class="toolbar"><select id="gStuFilt"><option value="all"${fStu === 'all' ? ' selected' : ''}>All students (${cAll})</option><option value="approved"${fStu === 'approved' ? ' selected' : ''}>Allowed (${cOk})</option><option value="blocked"${fStu === 'blocked' ? ' selected' : ''}>Blocked (${cBlk})</option><option value="none"${fStu === 'none' ? ' selected' : ''}>Not requested yet (${cAll - cOk - cBlk})</option></select></div><div style="max-height:460px;overflow:auto">${tbl('<th>Student</th><th>Games</th><th>Playing</th><th></th>', rowsS, 'No matching students.')}</div></div>`
    + `</div><div>`
    + `<div class="card"><h2>Last 7 days by game</h2>${tbl('<th>Game</th><th class="n">Plays</th><th class="n">Students</th><th class="n">Minutes</th>', rowsG, 'No plays this week.')}</div>`
    + `<div class="card"><h2>Every play</h2><div class="toolbar"><select id="gWho"><option value="">Everyone</option>${people.map(([u, n]) => `<option value="${esc(u)}"${u === GM.filt.who ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>`
    + `<select id="gGame"><option value="">Every game</option>${games.map(g => `<option${g === GM.filt.game ? ' selected' : ''}>${esc(g)}</option>`).join('')}</select><button class="btn alt sm" id="gRe">↻ Refresh</button></div>`
    + `<p class="small muted">${L.length} plays${L.length > 300 ? ' (newest 300 shown)' : ''}. Minutes = time the game tab was open and in front.</p>${tbl('<th>When</th><th>Student</th><th>Game</th><th class="n">Min</th>', rowsL, 'No plays logged yet.')}</div>`
    + `</div></div>`;
  const fail = e => drawGames('Could not save: ' + (e.code || e.message));
  el.querySelectorAll('[data-gm-uid]').forEach(b => b.onclick = async () => {
    const uid = b.dataset.gmUid, st = b.dataset.gs, stu = byUidStu.get(uid);
    try { await setGameAccess(uid, st, stu ? { name: stu.name, email: stu.email } : {}); drawGames(st === 'approved' ? 'Allowed games.' : 'Blocked games.'); } catch (e) { fail(e); }
  });
  if ($('gAll')) $('gAll').onclick = async () => {
    const btn = $('gAll'); btn.disabled = true;
    try {
      const now = Date.now();
      for (const [u, cur] of gamePend) {
        const upd = { games: 'approved', gamesBy: ME.email, gamesAt: now };
        if (cur.name) upd.name = cur.name;
        if (cur.email) upd.email = cur.email;
        await RT.ref('gameAccess/' + u).update(upd);
        GM.access[u] = Object.assign({}, cur, upd);
      }
      drawGames('Allowed games for everyone waiting.');
    } catch (e) { btn.disabled = false; fail(e); }
  };
  if ($('gStuFilt')) $('gStuFilt').onchange = e => { GM.filt.stu = e.target.value; drawGames(); };
  $('gWho').onchange = e => { GM.filt.who = e.target.value; drawGames(); };
  $('gGame').onchange = e => { GM.filt.game = e.target.value; drawGames(); };
  $('gRe').onclick = loadGames;
}

