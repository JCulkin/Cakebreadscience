/* Cakebread Science — Admin Backup/Restore & Games/Account Approvals */
/* ---------- Backup (Firestore + Realtime Database, v3) ---------- */
const RTDB_NODES = ['school', 'bland', 'gameAccess', 'gameScores', 'specQuizBoard', 'specQuizReports', 'musicBook'];
$('exp').onclick = async () => {
  $('exp').disabled = true; $('impBtn').disabled = true; $('bMsg').className = 'msg'; $('bMsg').textContent = 'Exporting Firestore and Realtime Database…';
  try {
    const [snap, spRes, ...rtVals] = await Promise.all([
      DB.collection('users').get(),
      DB.collection('specProgress').get().then(s => ({ ok: true, s })).catch(e => ({ ok: false, err: e.code || e.message })),
      ...RTDB_NODES.map(k => RT.ref(k).once('value').then(s => ({ ok: true, v: s.val() })).catch(e => ({ ok: false, err: e.code || e.message })))
    ]);
    const out = { exportedAt: new Date().toISOString(), version: 3, users: {}, specProgress: {}, rtdb: {} };
    snap.forEach(d => out.users[d.id] = d.data());
    const failed = [];
    if (spRes.ok && spRes.s) spRes.s.forEach(d => out.specProgress[d.id] = d.data());
    else failed.push('specProgress');
    RTDB_NODES.forEach((k, i) => { if (rtVals[i].ok) { if (rtVals[i].v != null) out.rtdb[k] = rtVals[i].v; } else failed.push(k); });
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' }));
    a.download = `cakebread-backup-${TODAY}.json`; a.click();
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
      const b = JSON.parse(rd.result); if (!b.users && !b.rtdb) throw new Error('nothing recognisable in this backup file');
      const uCount = Object.keys(b.users || {}).length, spCount = Object.keys(b.specProgress || {}).length;
      const rtKeys = Object.keys(b.rtdb || {}).filter(k => RTDB_NODES.includes(k));
      const parts = []; if (uCount) parts.push(`${uCount} students`); if (spCount) parts.push(`${spCount} trackers`); if (rtKeys.length) parts.push(`Realtime Database (${rtKeys.join(', ')})`);
      if (!confirm(`Restore the backup from ${b.exportedAt ? new Date(b.exportedAt).toLocaleString('en-GB') : 'an unknown date'}?\n\nWill overwrite: ${parts.join(' + ')}.\nThis cannot be undone.`)) return;
      $('exp').disabled = true; $('impBtn').disabled = true;
      $('bMsg').className = 'msg'; $('bMsg').textContent = 'Restoring…';
      for (const [uid, d] of Object.entries(b.users || {})) await DB.collection('users').doc(uid).set(d);
      for (const [uid, d] of Object.entries(b.specProgress || {})) await DB.collection('specProgress').doc(uid).set(d);
      const rtFail = [];
      for (const k of rtKeys) { try { await RT.ref(k).set(b.rtdb[k]); } catch (err) { rtFail.push(k + ': ' + (err.code || err.message)); } }
      $('bMsg').className = rtFail.length ? 'msg err' : 'msg ok';
      $('bMsg').textContent = rtFail.length ? `Firestore restored, but some Realtime Database nodes failed: ${rtFail.join('; ')}` : `Restored ${parts.join(' + ')}.`;
      load();
    } catch (err) { $('bMsg').className = 'msg err'; $('bMsg').textContent = 'Restore failed: ' + err.message; }
    finally { $('exp').disabled = false; $('impBtn').disabled = false; e.target.value = ''; }
  };
  rd.readAsText(f); };

/* ---------- Games: who may play, and every play (17 Nov 2026) ----------
   RTDB gameAccess/{uid} = {status: 'pending'|'approved'|'blocked', name, email, t, by, at}   (written by /play/ and here)
   RTDB gameLog/{id} = {uid, name, email, game, title, page, mode: 'gate'|'log', t, last}     (written by /play/check.html) */
const GM = { access: {}, log: [], ok: true, loaded: false, err: '', filt: { who: '', game: '' } };
const gameName = r => r.title || r.game || '?';
const mins = r => Math.max(0, Math.round(((r.last || r.t) - r.t) / 60000));
async function loadGames() {
  $('p-games').innerHTML = '<div class="empty">Loading accounts and games…</div>';
  try {
    const [a, l] = await Promise.all([RT.ref('gameAccess').once('value'), RT.ref('gameLog').orderByChild('t').limitToLast(3000).once('value')]);
    GM.access = a.val() || {}; GM.log = []; l.forEach(c => { const v = c.val(); if (v && v.t) GM.log.push(v); }); GM.log.reverse(); GM.ok = true; GM.loaded = true;
  } catch (e) { GM.ok = false; GM.loaded = true; GM.err = e.code || e.message; }
  drawGames();
}
async function setAccess(uid, status, extra) {
  const cur = GM.access[uid] || {};
  const v = Object.assign({ name: cur.name || '', email: cur.email || '', t: cur.t || Date.now() }, extra || {}, { status, by: ME.email, at: Date.now() });
  await RT.ref('gameAccess/' + uid).set(v); GM.access[uid] = v;
}
function renderOverviewApprovals(ovMsg) {
  const oldNote = $('gPendNote'); if (oldNote) oldNote.remove();
  if (!GM.loaded || !GM.ok) return;
  const pend = Object.entries(GM.access).filter(([, v]) => v && v.status === 'pending').sort((a, b) => (a[1].t || 0) - (b[1].t || 0));
  if (!pend.length && !ovMsg) return;
  const rows = pend.map(([u, v]) => `<tr><td><b>${esc(v.name || v.email || u)}</b>${v.email ? `<div class="small muted">${esc(v.email)}</div>` : ''}</td><td class="small muted">asked ${ago(v.t)}</td><td style="text-align:right;white-space:nowrap"><button class="btn sm" data-ov-ga="${esc(u)}" data-s="approved">Approve</button> <button class="btn sm warn" data-ov-ga="${esc(u)}" data-s="blocked">Block</button></td></tr>`).join('');
  $('p-overview').insertAdjacentHTML('afterbegin', `<div class="card" id="gPendNote" style="border-color:#ca8a04;background:#fffbe6"><h2>🔐 Accounts waiting for approval (${pend.length})</h2>${ovMsg ? `<div class="msg ok" style="margin-bottom:8px">${esc(ovMsg)}</div>` : ''}${pend.length ? `<p class="small muted">New Google accounts need your approval before they can open lessons, worksheets, flashcards, Questing or games.</p>${pend.length > 1 ? '<div class="acts"><button class="btn sm" id="ovGAll">Approve all waiting</button></div>' : ''}<table>${rows}</table>` : ''}<div class="acts" style="margin-top:8px"><button class="btn alt sm" data-go="games">All accounts &amp; games →</button></div></div>`);
  const card = $('gPendNote');
  card.querySelectorAll('[data-ov-ga]').forEach(b => b.onclick = async () => {
    try { await setAccess(b.dataset.ovGa, b.dataset.s); drawGames(); renderOverviewApprovals(b.dataset.s === 'approved' ? 'Account approved.' : 'Account blocked.'); }
    catch (e) { renderOverviewApprovals('Could not save: ' + (e.code || e.message)); }
  });
  if ($('ovGAll')) $('ovGAll').onclick = async () => {
    try { for (const [u] of pend) await setAccess(u, 'approved'); drawGames(); renderOverviewApprovals('Approved everyone who was waiting.'); }
    catch (e) { renderOverviewApprovals('Could not save: ' + (e.code || e.message)); }
  };
}
function drawGames(msg) {
  const el = $('p-games');
  const pend = Object.entries(GM.access).filter(([, v]) => v && v.status === 'pending').sort((a, b) => (a[1].t || 0) - (b[1].t || 0));
  $('gTab').textContent = pend.length ? `Games (${pend.length})` : 'Games';
  renderOverviewApprovals();
  drawInactiveCard();
  if (!GM.ok) { el.innerHTML = `<div class="card"><h2>Account approvals aren't switched on yet</h2><p class="muted">Couldn't read <code>gameAccess</code> / <code>gameLog</code> (${esc(GM.err)}). Publish the Realtime Database rules first.</p></div>`; return; }
  const appr = Object.entries(GM.access).filter(([, v]) => v && v.status === 'approved');
  const blk = Object.entries(GM.access).filter(([, v]) => v && v.status === 'blocked');
  const since = Date.now() - 7 * DAY;
  const byUid = {}; GM.log.forEach(r => { const b = byUid[r.uid] = byUid[r.uid] || { n: 0, n7: 0, m7: 0, last: 0 }; b.n++; b.last = Math.max(b.last, r.t); if (r.t >= since) { b.n7++; b.m7 += mins(r); } });
  const nm = (uid, v) => esc((v && (v.name || v.email)) || (D.students.find(s => s.uid === uid) || {}).name || uid);
  const em = v => v && v.email ? `<div class="small muted">${esc(v.email)}</div>` : '';
  const play = uid => { const b = byUid[uid]; return b ? `${b.n7} plays · ${b.m7} min this week<div class="small muted">last ${ago(b.last)}</div>` : '<span class="muted">never played</span>'; };
  const rowsP = pend.map(([u, v]) => `<tr><td class="sname">${nm(u, v)}${em(v)}</td><td>${ago(v.t)}</td><td><button class="btn sm" data-ga="${u}" data-s="approved">Approve</button> <button class="btn sm warn" data-ga="${u}" data-s="blocked">Block</button></td></tr>`).join('');
  const rowsA = appr.sort((a, b) => ((byUid[b[0]] || {}).last || 0) - ((byUid[a[0]] || {}).last || 0)).map(([u, v]) => `<tr><td class="sname">${nm(u, v)}${em(v)}</td><td>${play(u)}</td><td><button class="btn sm warn" data-ga="${u}" data-s="blocked">Block</button></td></tr>`).join('');
  const rowsB = blk.map(([u, v]) => `<tr><td class="sname">${nm(u, v)}${em(v)}</td><td>blocked ${ago(v.at)}</td><td><button class="btn sm alt" data-ga="${u}" data-s="approved">Unblock</button></td></tr>`).join('');
  const others = D.students.filter(s => !GM.access[s.uid] && s.email && !(window.ADMIN_EMAILS || []).includes(s.email)).sort((a, b) => b.last - a.last);
  const rowsO = others.map(s => `<tr><td class="sname">${esc(s.name)}<div class="small muted">${esc(s.email)}</div></td><td>on the site ${ago(s.last)}</td><td><button class="btn sm alt" data-gpre="${s.uid}">Approve</button></td></tr>`).join('');
  // play log
  const games = [...new Set(GM.log.map(gameName))].sort();
  const people = [...new Set(GM.log.map(r => r.uid))].map(u => [u, (GM.log.find(r => r.uid === u) || {}).name || u]).sort((a, b) => String(a[1]).localeCompare(b[1]));
  const L = GM.log.filter(r => (!GM.filt.who || r.uid === GM.filt.who) && (!GM.filt.game || gameName(r) === GM.filt.game));
  const per = {}; GM.log.filter(r => r.t >= since).forEach(r => { const k = gameName(r); const b = per[k] = per[k] || { n: 0, m: 0, who: new Set(), gate: r.mode !== 'log' }; b.n++; b.m += mins(r); b.who.add(r.uid); });
  const rowsG = Object.entries(per).sort((a, b) => b[1].n - a[1].n).map(([k, b]) => `<tr><td>${esc(k)} ${b.gate ? '<span class="tag">approval</span>' : '<span class="tag green">open</span>'}</td><td class="n">${b.n}</td><td class="n">${b.who.size}</td><td class="n">${b.m}</td></tr>`).join('');
  const rowsL = L.slice(0, 300).map(r => `<tr><td>${new Date(r.t).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td><td>${esc(r.name || r.email || r.uid)}</td><td><a href="/${esc(r.page || '').replace(/^\/+/, '')}" target="_blank">${esc(gameName(r))}</a></td><td class="n">${mins(r)}</td></tr>`).join('');
  const tbl = (head, rows, empty) => rows ? `<div class="wrapx"><table><tr>${head}</tr>${rows}</table></div>` : `<p class="muted">${empty}</p>`;
  el.innerHTML = (msg ? `<div class="msg ${/^Could not/i.test(msg) ? 'err' : 'ok'}" style="margin-bottom:10px">${esc(msg)}</div>` : '')
    + `<div class="cols"><div>`
    + `<div class="card"><h2>Accounts waiting for approval (${pend.length})</h2><p class="small muted">New accounts that signed in with Google and are waiting for site &amp; game access.</p>${pend.length > 1 ? '<div class="acts"><button class="btn sm" id="gAll">Approve all waiting</button></div>' : ''}${tbl('<th>Student</th><th>Asked</th><th></th>', rowsP, 'Nobody is waiting.')}</div>`
    + `<div class="card"><h2>Approved (${appr.length})</h2><p class="small muted">Full access to the whole site and games.</p>${tbl('<th>Student</th><th>Playing</th><th></th>', rowsA, 'Nobody approved yet.')}</div>`
    + `<div class="card"><h2>Blocked (${blk.length})</h2>${tbl('<th>Student</th><th></th><th></th>', rowsB, 'Nobody is blocked.')}</div>`
    + `<div class="card"><h2>Existing students (${others.length})</h2><p class="small muted">Students who already have site activity (auto-approved for lessons, worksheets &amp; Questing; approve here to include gated games too).</p>${tbl('<th>Student</th><th></th><th></th>', rowsO, 'Everyone on the site already has an explicit entry.')}</div>`
    + `</div><div>`
    + `<div class="card"><h2>Last 7 days by game</h2>${tbl('<th>Game</th><th class="n">Plays</th><th class="n">Students</th><th class="n">Minutes</th>', rowsG, 'No plays this week.')}</div>`
    + `<div class="card"><h2>Every play</h2><div class="toolbar"><select id="gWho"><option value="">Everyone</option>${people.map(([u, n]) => `<option value="${esc(u)}"${u === GM.filt.who ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>`
    + `<select id="gGame"><option value="">Every game</option>${games.map(g => `<option${g === GM.filt.game ? ' selected' : ''}>${esc(g)}</option>`).join('')}</select><button class="btn alt sm" id="gRe">↻ Refresh</button></div>`
    + `<p class="small muted">${L.length} plays${L.length > 300 ? ' (newest 300 shown)' : ''}. Minutes = time the game tab was open and in front.</p>${tbl('<th>When</th><th>Student</th><th>Game</th><th class="n">Min</th>', rowsL, 'No plays logged yet.')}</div>`
    + `</div></div>`;
  const fail = e => drawGames('Could not save: ' + (e.code || e.message));
  el.querySelectorAll('[data-ga]').forEach(b => b.onclick = async () => { try { await setAccess(b.dataset.ga, b.dataset.s); drawGames(b.dataset.s === 'approved' ? 'Approved.' : 'Blocked.'); } catch (e) { fail(e); } });
  el.querySelectorAll('[data-gpre]').forEach(b => b.onclick = async () => { const s = D.students.find(x => x.uid === b.dataset.gpre); try { await setAccess(s.uid, 'approved', { name: s.name, email: s.email }); drawGames('Approved ' + s.name + '.'); } catch (e) { fail(e); } });
  if ($('gAll')) $('gAll').onclick = async () => { try { for (const [u] of pend) await setAccess(u, 'approved'); drawGames('Approved everyone who was waiting.'); } catch (e) { fail(e); } };
  $('gWho').onchange = e => { GM.filt.who = e.target.value; drawGames(); };
  $('gGame').onchange = e => { GM.filt.game = e.target.value; drawGames(); };
  $('gRe').onclick = loadGames;
}

