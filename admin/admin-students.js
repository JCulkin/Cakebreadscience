/* Cakebread Science — Admin Students tab, homework summary, inactive cleanup & Student drawer */
/* ---------- Students ---------- */
let sSort = 'last', sDir = -1;
const sciChips = p => `<span class="sci"><b class="B">${p.Biology}</b><b class="C">${p.Chemistry}</b><b class="P">${p.Physics}</b></span>`;
const stripHtml = d14 => `<span class="strip" title="Last 14 days: green = mission, blue = flashcards">${d14.map(d => `<i class="${d.m && d.c ? 'mc' : d.m ? 'm' : d.c ? 'c' : ''}" title="${d.d}: ${d.m} mission${d.m === 1 ? '' : 's'}, ${d.c} card${d.c === 1 ? '' : 's'}"></i>`).join('')}</span>`;

function openWorkFor(s) {
  if (!TCH.data || !TCH.data.assign) return { assigned: 0, open: [], overdue: 0 };
  const S = CBSSchool, all = S.forMe(TCH.data.assign, s.year, s.uid, s.course || '');
  const open = [];
  all.forEach(a => {
    const overdue = !!(a.due && a.due < TODAY);
    if (S.isTest(a)) {
      const r = S.testOf(s.raw, a, s.course || '');
      if (r.state !== 'done') open.push({ a, test: true, state: r.state, label: r.state === 'started' ? `${r.answered}/${r.n} answered` : 'not started', overdue });
    } else if (S.isSpaced(a)) {
      const r = S.spacedOf(s.raw, a, TODAY);
      if (r.state !== 'done') open.push({ a, spaced: true, state: r.state, label: r.daysDone ? `Day ${r.daysDone}/${r.daysNeed}${r.doneToday ? ' (done today)' : ''}` : `0/${r.daysNeed} days`, overdue });
    } else {
      const p = S.progress(s.prog, a, s.course || '');
      if (!p.done) open.push({ a, test: false, state: p.got ? 'started' : 'todo', label: `${p.got}/${p.target}`, overdue });
    }
  });
  return { assigned: all.length, open, overdue: open.filter(x => x.overdue).length };
}
function computeHomework() {
  if (!D) return;
  D.students.forEach(s => {
    const h = openWorkFor(s);
    s.hwAssigned = h.assigned; s.hwOpen = h.open; s.hwCount = h.open.length; s.hwOverdue = h.overdue;
    s.hw = h.overdue * 1000 + h.open.length;
  });
}
function hwCell(s) {
  if (!TCH.data) return '<span class="small muted">…</span>';
  if (s.hwCount > 0) {
    const tip = s.hwOpen.map(x => `${x.a.title || 'Work'} (${x.label}${x.a.due ? ', due ' + fmtDue(x.a.due) : ''}${x.overdue ? ' — OVERDUE' : ''})`).join('\n');
    const rest = s.hwCount - s.hwOverdue;
    const tags = (s.hwOverdue ? `<span class="tag red">${s.hwOverdue} overdue</span>` : '')
      + (s.hwOverdue && rest ? ' ' : '')
      + (rest ? `<span class="tag amber">${s.hwOverdue ? '+' : ''}${rest} open</span>` : '');
    return `<span title="${esc(tip)}">${tags}</span>`;
  }
  return s.hwAssigned > 0 ? '<span class="tag green">All done ✓</span>' : '<span class="muted">–</span>';
}
const S_COLS = [
  { k: 'year', t: 'Year', n: 1, on: 1, td: s => s.year || '–' },
  { k: 'course', t: 'Course', on: 1, td: s => s.course === 'SA' ? '<b>Single</b>' : 'Double', tip: 'Science (Single Award) students only see Single Award content. Set it on the student (click their name).' },
  { k: 'last', t: 'Last on', on: 1, td: s => ago(s.last), cls: 'small' },
  { k: 'hw', t: 'Homework', on: 1, td: hwCell, tip: 'Unfinished non-archived work set for this student (overdue sorts to the top)' },
  { k: 'level', t: 'Level', n: 1, on: 1, td: s => s.level || '–' },
  { k: 'xp', t: 'XP', n: 1, on: 1, td: s => s.xp },
  { k: 'pts', t: 'Spec points secured', n: 1, on: 1, td: s => `${s.pts} ${s.pts ? sciChips(s.per) : ''}` },
  { k: 'att', t: 'Questions attempted', n: 1, on: 1, td: s => s.att, tip: 'Different questions tried at least once (missions, Practice, tests, map)' },
  { k: 'answered', t: 'Answers given', n: 1, td: s => s.answered, tip: 'Every answer, counting repeats' },
  { k: 'right', t: 'Right answers', n: 1, td: s => s.right },
  { k: 'secQ', t: 'Questions secured', n: 1, td: s => s.secQ },
  { k: 'wk', t: 'Right, last 7 days', n: 1, on: 1, td: s => s.wk },
  { k: 'missions', t: 'Missions (all time)', n: 1, td: s => s.missions },
  { k: 'm7', t: 'Missions 7d', n: 1, on: 1, td: s => s.m7 },
  { k: 'c7', t: 'Cards 7d', n: 1, on: 1, td: s => s.c7 },
  { k: 'd14', t: 'Last 14 days', on: 1, nosort: 1, td: s => stripHtml(s.d14) },
  { k: 'fc', t: 'Cards studied (all time)', n: 1, on: 1, td: s => s.fc },
  { k: 'trk', t: 'Tracker: confident B / C / P', on: 1, nosort: 1, cls: 'small', td: s => s.trk.map(x => x == null ? '–' : x + '%').join(' / ') },
  { k: 'coins', t: 'Coins', n: 1, td: s => s.coins },
  { k: 'bag', t: 'Items found', n: 1, td: s => s.bag },
];
const colPrefs = () => { let p = null; try { p = JSON.parse(localStorage.getItem('cbs.admin.cols') || 'null'); } catch (e) {}
  const known = S_COLS.map(c => c.k), order = p && p.order ? p.order.filter(k => known.includes(k)).concat(known.filter(k => !p.order.includes(k))) : known;
  const on = p && p.on ? p.on : S_COLS.filter(c => c.on).map(c => c.k);
  return { order, on: new Set(on.concat(p && p.order ? known.filter(k => !p.order.includes(k) && S_COLS.find(c => c.k === k).on) : [])) }; };
const saveCols = (order, on) => { try { localStorage.setItem('cbs.admin.cols', JSON.stringify({ order, on: [...on] })); } catch (e) {} };
function drawColBox() {
  const P = colPrefs(), box = $('sColBox'); if (!box) return;
  box.innerHTML = `<div class="small muted" style="margin-bottom:4px">Tick to show · ↑↓ to move</div>` + P.order.map((k, i) => { const c = S_COLS.find(x => x.k === k);
    return `<div class="colrow"><label><input type="checkbox" data-col="${k}"${P.on.has(k) ? ' checked' : ''}> ${esc(c.t)}</label><span><button type="button" data-mv="${i}" data-d="-1" ${i ? '' : 'disabled'} aria-label="Move up">↑</button><button type="button" data-mv="${i}" data-d="1" ${i < P.order.length - 1 ? '' : 'disabled'} aria-label="Move down">↓</button></span></div>`; }).join('')
    + `<div style="margin-top:6px"><button type="button" class="btn alt sm" id="colReset">Reset to default</button></div>`;
  box.querySelectorAll('[data-col]').forEach(c => c.onchange = () => { const P2 = colPrefs(); c.checked ? P2.on.add(c.dataset.col) : P2.on.delete(c.dataset.col); saveCols(P2.order, P2.on); drawStudents(); });
  box.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => { const P2 = colPrefs(), i = +b.dataset.mv, j = i + +b.dataset.d; [P2.order[i], P2.order[j]] = [P2.order[j], P2.order[i]]; saveCols(P2.order, P2.on); drawColBox(); drawStudents(); });
  $('colReset').onclick = () => { try { localStorage.removeItem('cbs.admin.cols'); } catch (e) {} drawColBox(); drawStudents(); };
}
let sInactMode = 'unused', sInactOpen = false, sBlockedOpen = false;
function drawBlockedCard() {
  const box = $('sBlocked'); if (!box || !D) return;
  const list = D.blockedAccounts || [];
  box.innerHTML = `<details class="card" id="sBlockedCard"${sBlockedOpen ? ' open' : ''} style="border-color:${list.length ? 'var(--bad)' : 'var(--line)'}"><summary style="cursor:pointer;display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b style="font-family:'Barlow Condensed',Arial,sans-serif;font-size:19px;text-transform:uppercase">Blocked accounts</b> <span class="tag${list.length ? ' red' : ''}">${list.length}</span><span class="small muted">Hidden everywhere else on the site</span></summary>
    <div style="margin-top:10px">
      <p class="small muted" style="margin-bottom:10px">Accounts you rejected or blocked from joining the site. They do not appear in Overview, Students, Teaching, Games, Breadventure Land or Leaderboards.</p>
      ${list.length ? `<div class="wrapx"><table><thead><tr><th>Account</th><th>Blocked</th><th></th></tr></thead><tbody>${list.map(b => `<tr><td class="sname"><b>${esc(b.name)}</b>${b.email ? `<div class="small muted">${esc(b.email)}</div>` : ''}</td><td class="small muted">${b.at ? ago(b.at) : '–'}</td><td style="text-align:right;white-space:nowrap"><button class="btn alt sm" data-blk-ok="${esc(b.uid)}">Approve</button> <button class="btn warn sm" data-blk-del="${esc(b.uid)}">Delete</button></td></tr>`).join('')}</tbody></table></div>`
        : '<p class="muted small">No blocked accounts.</p>'}
    </div></details>`;
  const det = $('sBlockedCard');
  if (det) det.ontoggle = () => { sBlockedOpen = det.open; };
  box.querySelectorAll('[data-blk-ok]').forEach(btn => btn.onclick = async () => {
    const uid = btn.dataset.blkOk, item = list.find(x => x.uid === uid);
    try {
      await setAccess(uid, 'approved', item ? { name: item.name, email: item.email } : {});
      if ($('sDelMsg')) { $('sDelMsg').className = 'msg ok'; $('sDelMsg').textContent = `Approved ${item ? item.name : 'account'}.`; }
    } catch (e) {
      if ($('sDelMsg')) { $('sDelMsg').className = 'msg err'; $('sDelMsg').textContent = 'Could not approve: ' + (e.code || e.message); }
    }
  });
  box.querySelectorAll('[data-blk-del]').forEach(btn => btn.onclick = () => deleteBlockedAccount(btn.dataset.blkDel));
}
async function deleteBlockedAccount(uid) {
  const item = (D && D.blockedAccounts || []).find(x => x.uid === uid); if (!item) return;
  if (item.hasDoc) return deleteStudent(uid, $('sDelMsg'));
  if (!confirm(`Remove blocked record for ${item.name}${item.email ? ` (${item.email})` : ''}?\n\nTheir Google login stays in Firebase Authentication; if they try to sign in again they will appear as a new pending request.`)) return;
  try {
    const rtDel = [
      RT.ref('gameAccess/' + uid).remove(),
      RT.ref('specQuizBoard/' + uid).remove().catch(() => {}),
      RT.ref('bland/state/' + uid).remove().catch(() => {}),
      RT.ref('bland/pub/' + uid).remove().catch(() => {}),
      RT.ref('bland/exp/' + uid).remove().catch(() => {}),
      RT.ref('school/pastPaperChecks/' + uid).remove().catch(() => {}),
      DB.collection('specProgress').doc(uid).delete().catch(() => {}),
      DB.collection('f1Scores').doc(uid).delete().catch(() => {}),
      ...[...new Set(['elements-game', 'cell-game', 'typing-game', ...Object.keys(D.games || {})])].map(b => RT.ref(`gameScores/${b}/${uid}`).remove().catch(() => {}))
    ];
    await Promise.all(rtDel);
    delete GM.access[uid];
    if (D.board) delete D.board[uid];
    Object.keys(D.games || {}).forEach(b => { if (D.games[b]) delete D.games[b][uid]; });
    if (typeof BL !== 'undefined') { if (BL.states) delete BL.states[uid]; if (BL.pubs) delete BL.pubs[uid]; }
    if (typeof BL_EXP_DATA !== 'undefined') delete BL_EXP_DATA[uid];
    refreshStudentLists();
    drawBlockedCard(); drawOverview(); drawBoards(); drawGames();
    if (typeof BL !== 'undefined' && BL.world) drawBland();
    if ($('sDelMsg')) { $('sDelMsg').className = 'msg ok'; $('sDelMsg').textContent = `Removed blocked record for ${item.name}.`; }
  } catch (e) {
    if ($('sDelMsg')) { $('sDelMsg').className = 'msg err'; $('sDelMsg').textContent = 'Could not remove: ' + (e.code || e.message); }
  }
}
function drawInactiveCard() {
  const box = $('sInactive'); if (!box || !D) return;
  const now = Date.now(), nonAdm = D.students.filter(s => !isAdminEmail(s.email));
  const unused = nonAdm.filter(s => !s.used);
  const d30 = nonAdm.filter(s => !s.last || (now - s.last) >= 30 * DAY);
  const d90 = nonAdm.filter(s => !s.last || (now - s.last) >= 90 * DAY);
  const list = (sInactMode === 'd90' ? d90 : sInactMode === 'd30' ? d30 : unused).slice().sort((a, b) => (a.last || 0) - (b.last || 0) || a.name.localeCompare(b.name));
  const accTag = s => { const st = GM.access[s.uid] && GM.access[s.uid].status; return st === 'approved' ? '<span class="tag green">Approved</span>' : st === 'blocked' ? '<span class="tag red">Blocked</span>' : st === 'pending' ? '<span class="tag amber">Pending</span>' : '<span class="tag">None</span>'; };
  box.innerHTML = `<details class="card" id="sInactCard"${sInactOpen ? ' open' : ''}><summary style="cursor:pointer;display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b style="font-family:'Barlow Condensed',Arial,sans-serif;font-size:20px;text-transform:uppercase">Clean up inactive accounts</b> <span class="tag">${unused.length} no recorded work</span>${d30.length ? ` <span class="small muted">· ${d30.length} silent 30+ days</span>` : ''}</summary>
    <div style="margin-top:10px">
      <div class="toolbar"><label class="small">Show: <select id="sInactSel"><option value="unused"${sInactMode === 'unused' ? ' selected' : ''}>No recorded work (${unused.length})</option><option value="d30"${sInactMode === 'd30' ? ' selected' : ''}>No activity in 30+ days (${d30.length})</option><option value="d90"${sInactMode === 'd90' ? ' selected' : ''}>No activity in 90+ days (${d90.length})</option></select></label></div>
      <p class="small muted" style="margin-bottom:10px">Deletes all of a student's saved data across Firestore and Realtime Database (account, trackers, Questing, Breadventure Land, leaderboards and site access). Their Google login itself stays in Firebase Console → Authentication; if they sign in again later, they will queue as a new unapproved account.</p>
      ${list.length ? `<div class="wrapx"><table><thead><tr><th>Student</th><th class="n">Year</th><th>Activity</th><th>Last on</th><th>Access</th><th></th></tr></thead><tbody>${list.map(s => `<tr class="click" data-uid="${s.uid}"><td class="sname"><b>${esc(s.name)}</b><div class="small muted">${esc(s.email)}</div></td><td class="n">${s.year || '–'}</td><td class="small">${s.used ? `${s.answered} answers · ${s.fc} cards` : '<span class="muted">no recorded work</span>'}</td><td class="small">${ago(s.last)}</td><td>${accTag(s)}</td><td style="text-align:right;white-space:nowrap"><button class="btn warn sm" data-del-stu="${esc(s.uid)}">Delete</button></td></tr>`).join('')}</tbody></table></div>`
        : '<p class="muted small">No matching inactive accounts.</p>'}
    </div></details>`;
  const det = $('sInactCard');
  if (det) det.ontoggle = () => { sInactOpen = det.open; };
  if ($('sInactSel')) $('sInactSel').onchange = e => { sInactMode = e.target.value; sInactOpen = true; drawInactiveCard(); };
  box.querySelectorAll('[data-del-stu]').forEach(b => b.onclick = () => deleteStudent(b.dataset.delStu, $('sDelMsg')));
}
async function deleteStudent(uid, msgEl) {
  const s = D && (D.allStudents || D.students).find(x => x.uid === uid); if (!s) return;
  const showMsg = (t, ok) => {
    [$('sDelMsg'), msgEl].filter(Boolean).forEach(el => { el.className = 'msg ' + (ok ? 'ok' : 'err'); el.textContent = t; });
  };
  if (isAdminEmail(s.email)) return showMsg('Admin accounts cannot be deleted here.', false);
  const summary = s.used
    ? `WARNING: ${s.name} HAS recorded work (${s.answered} quiz answers, ${s.fc} flashcards, last on ${ago(s.last)}).`
    : `This account is inactive (no recorded quiz answers, flashcards, tracker ratings or long answers; last on ${ago(s.last)}).`;
  if (!confirm(`Delete account data for ${s.name}${s.email ? ` (${s.email})` : ''}?\n\n${summary}\n\nThis permanently removes their Firestore profile & spec tracker plus Realtime Database entries (access, leaderboards, Breadventure Land, named set work). Their Google login stays in Firebase Console → Authentication (if they sign in again, they will need approval).`)) return;
  if (s.used && !confirm(`Second check: permanently delete ${s.name}'s recorded progress? This cannot be undone without restoring a backup.`)) return;
  showMsg('Deleting ' + s.name + '…', true);
  try {
    await DB.collection('users').doc(uid).delete();
  } catch (e) {
    return showMsg('Could not delete from Firestore: ' + (e.code || e.message) + '. Make sure your Firestore rules allow admins to delete from users and specProgress.', false);
  }
  const warns = [];
  const tryDel = (label, p) => p.catch(e => { if (e && e.code !== 'not-found') warns.push(label + ': ' + (e.code || e.message)); });
  const tasks = [
    tryDel('specProgress', DB.collection('specProgress').doc(uid).delete()),
    tryDel('f1Scores', DB.collection('f1Scores').doc(uid).delete()),
    tryDel('gameAccess', RT.ref('gameAccess/' + uid).remove()),
    tryDel('specQuizBoard', RT.ref('specQuizBoard/' + uid).remove()),
    tryDel('bland/state', RT.ref('bland/state/' + uid).remove()),
    tryDel('bland/pub', RT.ref('bland/pub/' + uid).remove()),
    tryDel('bland/exp', RT.ref('bland/exp/' + uid).remove()),
    tryDel('school/pastPaperChecks', RT.ref('school/pastPaperChecks/' + uid).remove()),
  ];
  [...new Set(['elements-game', 'cell-game', 'typing-game', ...Object.keys(D.games || {})])].forEach(g => {
    tasks.push(tryDel('gameScores/' + g, RT.ref(`gameScores/${g}/${uid}`).remove()));
  });
  Object.entries((TCH.data && TCH.data.assign) || {}).forEach(([id, a]) => {
    if (a && a.students && a.students[uid]) tasks.push(tryDel('school/assign/' + id, RT.ref(`school/assign/${id}/students/${uid}`).remove()));
  });
  await Promise.all(tasks);
  D.allStudents = (D.allStudents || D.students).filter(x => x.uid !== uid);
  delete D.board[uid];
  Object.values(D.games || {}).forEach(rows => { if (rows) delete rows[uid]; });
  delete GM.access[uid];
  refreshStudentLists();
  if (typeof BL !== 'undefined') { if (BL.states) delete BL.states[uid]; if (BL.pubs) delete BL.pubs[uid]; }
  if (typeof BL_EXP_DATA !== 'undefined') delete BL_EXP_DATA[uid];
  if (typeof PP_ADM !== 'undefined' && PP_ADM.checks) delete PP_ADM.checks[uid];
  Object.values((TCH.data && TCH.data.assign) || {}).forEach(a => { if (a && a.students) delete a.students[uid]; });
  computeHomework();
  if (openUid === uid) closeD();
  drawOverview(); drawStudents(); drawMap(); drawQuestions(); drawBoards();
  if (typeof BL !== 'undefined' && BL.world) drawBland();
  if (GM.loaded) drawGames();
  if (TCH.data) drawTeach();
  showMsg(`Deleted account data for ${s.name}.` + (warns.length ? ` (Partial cleanup note: ${warns.join('; ')})` : ''), !warns.length);
}
const matchYr = (yr, yf) => yf === '' || (yf === 'ks3' ? (yr === 8 || yr === 9) : yf === 'ks4' ? (yr === 10 || yr === 11) : yr === +yf);
function drawStudents() {
  const q = $('sq').value.trim().toLowerCase();
  const yf = $('sYear').value;
  const hwOnly = $('sHw') && $('sHw').checked;
  let rows = D.students.filter(s => ($('sAll').checked || s.used || yf !== '' || (hwOnly && s.hwCount > 0)) && (!hwOnly || s.hwCount > 0) && matchYr(s.year, yf) && (!q || (s.name + ' ' + s.email + ' ' + s.nick).toLowerCase().includes(q)));
  rows.sort((a, b) => { const x = a[sSort], y = b[sSort]; return (typeof x === 'string' ? x.localeCompare(y) : (x || 0) - (y || 0)) * sDir; });
  const P = colPrefs(), cols = P.order.filter(k => P.on.has(k)).map(k => S_COLS.find(c => c.k === k));
  const th = (k, t, n, tip) => `<th class="${n ? 'n' : ''}" data-k="${k}"${tip ? ` title="${esc(tip)}"` : ''}>${t}${sSort === k ? (sDir < 0 ? ' ▾' : ' ▴') : ''}</th>`;
  $('sTable').innerHTML = rows.length ? `<table><thead><tr>${th('name', 'Student')}${cols.map(c => c.nosort ? `<th>${c.t}</th>` : th(c.k, c.t, c.n, c.tip)).join('')}</tr></thead><tbody>
    ${rows.map(s => `<tr class="click${s.hwOverdue ? ' overdue' : ''}" data-uid="${s.uid}"><td class="sname"><b>${esc(s.name)}</b>${s.nick ? `<span class="nick">${esc(s.nick)}</span>` : ''}${s.badNick ? ' <span class="tag red">name blocked</span>' : ''}${s.pending ? ` <span class="tag" style="background:#ede9fe">wants “${esc(s.pending)}”</span>` : ''}${s.hide ? ' <span class="tag">hidden</span>' : ''}${s.docBytes >= 500000 ? ` <span class="tag ${s.docBytes >= 750000 ? 'red' : 'amber'}" title="Firestore users/{uid} size (${Math.round(s.docBytes / 1024)} KB of 1,024 KB limit)">⚠️ ${Math.round(s.docBytes / 1024)} KB</span>` : ''}<div class="small muted">${esc(s.email)}</div></td>`
      + cols.map(c => `<td class="${c.n ? 'n' : ''}${c.cls ? ' ' + c.cls : ''}">${c.td(s)}</td>`).join('') + `</tr>`).join('')}</tbody></table>` : '<div class="empty">Nobody matches.</div>';
  drawColBox();
  drawInactiveCard();
  drawBlockedCard();
}
document.addEventListener('click', e => { const d = $('sCols'); if (d && d.open && !d.contains(e.target)) d.open = false; });
$('sq').oninput = drawStudents; $('sAll').onchange = drawStudents; $('sYear').onchange = drawStudents; $('sHw').onchange = drawStudents;
$('sTable').addEventListener('click', e => { const h = e.target.closest('th[data-k]'); if (h) { const k = h.dataset.k; sDir = sSort === k ? -sDir : (k === 'name' ? 1 : -1); sSort = k; drawStudents(); } });
document.addEventListener('click', e => { const r = e.target.closest('tr[data-uid]'); if (r && !e.target.closest('button,a')) openStudent(r.dataset.uid); });

/* ---------- one student ---------- */
function topicBars(a) {
  return TOPICS.map(t => { const x = a.topics[t.key] || { n: t.keys.length, s: 0, r: 0, l: 0 }; const w = v => (v / x.n * 100).toFixed(1) + '%';
    return `<tr><td class="small" style="white-space:nowrap"><b>${t.key}</b> ${esc(t.name)}</td><td style="width:45%"><div class="bar" title="${x.s} secured, ${x.r} rusty, ${x.l} learning of ${x.n}"><i class="s" style="width:${w(x.s)}"></i><i class="r" style="width:${w(x.r)}"></i><i class="l" style="width:${w(x.l)}"></i></div></td><td class="n small">${x.s + x.r}/${x.n}</td></tr>`; }).join('');
}
/* ---------- a student's character (22 Nov, user: "check out what's gone on with any particular student's character. Like find
   out what just happened to them and what they've got on"): what they wear (gear, stats, abilities, set), their bag, where they
   are on Breadventure Land, last night's report and their activity log (users/{uid}.questing.log, written by QE.log). ---------- */
async function drawChar(s) {
  const el = $('dChar'); if (!el) return;
  const g = s.game || {}, eq = g.eq || {}, look = g.look || null;
  if (typeof ADV_GEAR !== 'function' || typeof PIXEL === 'undefined') { el.innerHTML = '<h3 style="margin-top:0">Their character</h3><p class="muted">The item files didn\'t load.</p>'; return; }
  if (!BL.world) { try { BL.init(RT, ME); await BL.load(); } catch (e) {} }
  if (!$('dChar') || $('dChar') !== el) return;
  const st = BL.states[s.uid] || null, pub = BL.pubs[s.uid] || null, w = BL.world || {};
  const gear = ADV_GEAR(eq), set = gear.set ? ADV_SETS[gear.set] : null;
  const pic = id => { try { return PIXEL.item(id); } catch (e) { return ''; } };
  const statTxt = o => ['str', 'hp', 'mag'].filter(k => o[k]).map(k => `${o[k] > 0 ? '+' : '−'}${Math.abs(o[k])} ${ADV_STAT[k][0]}`).join(' ');
  const shown = new Set();
  const wearing = ADV_SLOTS.map(sl => { const id = eq[sl.k], it = id && ADV_BY[id];
    if (it && it.two && shown.has(id)) return '';
    if (it) shown.add(id);
    return `<div class="crow"><span class="cslot">${it && it.two ? 'Both hands' : sl.name}</span>${it ? `<img class="px" src="${pic(id)}" alt=""><span><b>${esc(it.name)}</b> <span class="tag">${ADV_TAG(it)}</span>${it.s ? ` <span class="small" style="color:${ADV_SETS[it.s].col};font-weight:700">${ADV_SETS[it.s].name}</span>` : ''}<br><span class="small">${statTxt(it) || 'no stats'}${ADV_FX_TXT(it.fx).map(f => ' · ★ ' + esc(f)).join('')}</span></span>` : '<span class="muted small">nothing</span>'}</div>`; }).join('');
  const rawBag = Array.isArray(g.bag) ? g.bag : Object.values(g.bag || {});
  const bag = [...new Set([...ADV_ITEMS.filter(i => i.from === 'Starter outfit').map(i => i.id), ...rawBag])].map(id => ADV_BY[id]).filter(Boolean);
  const RK = { common: 0, uncommon: 1, rare: 2, lowkey: 3, unhinged: 4, legend: 5 };
  bag.sort((a, b) => RK[b.r] - RK[a.r] || (b.lv || 1) - (a.lv || 1));
  const last = g.lastLoot && ADV_BY[g.lastLoot];
  /* Breadventure Land */
  let land = '<p class="muted small">Not on Breadventure Land yet.</p>';
  if (st && st.at) {
    const camp = st.camp && st.camp.day === w.day && BL.PLACES[st.camp.k];
    const on = [st.shield && '🛡 Jam Shield', st.titan && '🧪 Titanium Boss Tonic', !st.titan && st.aura && '✨ Bottled Aura', !st.titan && st.fizz && '🫧 Fizzy Courage', st.calm && '☕ Decaf Panic'].filter(Boolean);
    const brews = Object.entries(st.brews || {}).filter(([, n]) => n > 0).map(([b, n]) => `${(BL.BREWS[b] || {}).ic || ''} ${esc((BL.BREWS[b] || { name: b }).name)} ×${n}`);
    const pendItems = st.pending ? (Array.isArray(st.pending.items) ? st.pending.items : Object.values(st.pending.items || {})) : [];
    const inboxList = Array.isArray(st.inbox) ? st.inbox : Object.values(st.inbox || {});
    land = `<table class="ctab"><tr><td>Where</td><td><b>${esc(placeName(st.at))}</b> <span class="small muted">(${esc(st.at)}${BL.isUnder(st.at) ? ', Underworld' : ''})</span></td></tr>
      <tr><td>Health</td><td>${st.health ?? '–'} / ${pub ? pub.hp : '–'}${st.health === 0 ? ' <span class="tag red">knocked out</span>' : ''}</td></tr>
      <tr><td>Mana</td><td>${st.mana || 0}</td></tr>
      <tr><td>Moves</td><td>${BL.movesOf(st)}${st.bonus ? ` <span class="small muted">(${st.bonus} extra from you)</span>` : ''}</td></tr>
      <tr><td>Tonight</td><td>${camp ? `⛺ camped at <b>${esc(camp.name)}</b> with ${st.camp.n} attack${st.camp.n > 1 ? 's' : ''}` : '<span class="muted">not camped</span>'}${on.length ? ' · ' + on.join(', ') : ''}</td></tr>
      ${brews.length ? `<tr><td>Brews held</td><td>${brews.join(' · ')}</td></tr>` : ''}
      ${st.under || (st.depth || {})[BL.MINE] ? `<tr><td>The mine</td><td>${st.under ? 'dug through: can reach the Underworld' : `deepest floor ${esc((st.depth || {})[BL.MINE])}`}</td></tr>` : ''}
      ${st.pending ? `<tr><td>Waiting</td><td>🎁 ${st.pending.coins || 0} coins${pendItems.length ? ' + ' + pendItems.map(i => esc((ADV_BY[i] || { name: i }).name)).join(', ') : ''} (collected next time they open the map)</td></tr>` : ''}
      ${inboxList.length ? `<tr><td>Unread</td><td class="small">${inboxList.map(esc).join('<br>')}</td></tr>` : ''}
      ${pub ? `<tr><td>Last map visit</td><td>${ago(pub.t)} · stats then: 💪 ${pub.str} ❤ ${pub.hp} ✨ ${pub.mag}, level ${pub.lvl}</td></tr>` : ''}</table>
      ${st.report ? `<details style="margin-top:8px"${st.reportDay === w.day ? ' open' : ''}><summary><b>Their last night's report</b> <span class="small muted">(${esc(st.reportDay || '')})</span></summary><div class="crep">${BL.safeReport(st.report).join('')}</div></details>` : ''}`;
  }
  const log = (Array.isArray(g.log) ? g.log : Object.values(g.log || {})).slice().reverse();
  el.innerHTML = `<h3 style="margin-top:0">Their character</h3>
    <div class="cfig"><img class="px" src="${PIXEL.figure(eq, look)}" alt="" style="${set ? `background:${set.col}22` : ''}">
      <div><b style="font-size:20px">${esc(s.nick || s.name)}</b><div class="small muted">“${set ? set.title : 'Side Quest Enjoyer'}”</div>
        <p style="margin-top:6px">Level <b>${s.level}</b> · 🪙 ${g.coins || 0} coins</p>
        <p class="small">Gear adds <b>${statTxt(gear) || 'nothing'}</b>${set ? ` · <b style="color:${set.col}">full ${set.name} set</b> (+15% ${ADV_STAT[set.stat][1]}, glowing)` : ''}</p>
        ${ADV_FX_TXT(gear.fx).length ? `<ul class="small" style="margin:4px 0 0 18px">${ADV_FX_TXT(gear.fx).map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
        <p class="small muted" style="margin-top:4px">What they last saved from the Wardrobe (it reaches their account when they next open a Questing page).</p></div></div>
    <h4>Wearing</h4>${wearing}
    <h4>Owns ${bag.length} of ${ADV_ITEMS.filter(i => i.r !== 'legend').length} items${last ? ` · latest: <b>${esc(last.name)}</b>` : ''}</h4>
    <div class="cbag">${bag.map(i => `<img class="px r-${i.r}" src="${pic(i.id)}" alt="${esc(i.name)}" title="${esc(i.name)} · ${ADV_TAG(i)}${eq.head === i.id || Object.values(eq).includes(i.id) ? ' · wearing' : ''}">`).join('')}</div>
    <h4>Breadventure Land</h4>${land}
    <h4>What they've been doing</h4>
    ${log.length ? `<ul class="clog">${log.slice(0, 25).map(e => `<li><span title="${new Date(e.t).toLocaleString('en-GB')}">${ago(e.t)}</span> ${esc(e.i || '')} ${esc(e.m)}</li>`).join('')}</ul>${log.length > 25 ? `<details><summary class="small">${log.length - 25} older</summary><ul class="clog">${log.slice(25).map(e => `<li><span>${new Date(e.t).toLocaleString('en-GB')}</span> ${esc(e.i || '')} ${esc(e.m)}</li>`).join('')}</ul></details>` : ''}`
      : '<p class="muted small">Nothing logged yet. The log started on 22 Nov 2026 and fills up as they play (missions, practice, flashcards, the map, the Wardrobe).</p>'}`;
}
let openUid = null;
function openStudent(uid) {
  const s = D.students.find(x => x.uid === uid); if (!s) return;
  openUid = uid;
  const P = s.prog, missed = P ? Object.entries(P.q || {}).filter(([, x]) => x.n - (x.r || 0) >= 1).sort((a, b) => (b[1].n - (b[1].r || 0)) - (a[1].n - (a[1].r || 0))).slice(0, 8) : [];
  const hwCard = !TCH.data ? '' : s.hwCount > 0
    ? `<div class="card" style="margin-top:12px;border-color:${s.hwOverdue ? 'var(--bad)' : '#eab308'}"><h3 style="margin-top:0">Outstanding homework (${s.hwCount}${s.hwOverdue ? ` · <span style="color:var(--bad)">${s.hwOverdue} overdue</span>` : ''})</h3>
        <table>${s.hwOpen.map(x => `<tr class="${x.overdue ? 'overdue' : ''}"><td><b>${esc(x.a.title || 'Work')}</b>${x.test ? ' <span class="tag">test</span>' : ''}</td><td class="small">${esc(x.label)}</td><td class="small" style="white-space:nowrap">${x.a.due ? `${x.overdue ? '<span class="tag red">overdue</span> ' : ''}due ${fmtDue(x.a.due)}` : '<span class="muted">no due date</span>'}</td></tr>`).join('')}</table></div>`
    : s.hwAssigned > 0 ? `<div class="small" style="margin-top:8px"><span class="tag green">Homework: all ${s.hwAssigned} set piece${s.hwAssigned === 1 ? '' : 's'} finished ✓</span></div>` : '';
  const dangerCard = isAdminEmail(s.email) ? '' : `<div class="card" style="border-color:var(--bad)"><h3 style="margin-top:0;color:var(--bad)">Remove account</h3>
    <p class="small">${s.used ? `This student has recorded work (${s.answered} quiz answers, ${s.fc} flashcards).` : '<b>Inactive account</b> — no recorded quiz answers, flashcards, tracker ratings or long answers.'}</p>
    <p class="small muted" style="margin-top:4px">Deletes all their saved data from Firestore and Realtime Database so they disappear from Admin, Teaching and Leaderboards. Their Google login itself stays in Firebase Console → Authentication (if they sign in again, they will queue for approval).</p>
    <div class="acts"><button class="btn warn sm" id="dDelStu">Delete student account data</button></div><div class="msg" id="dDelMsg"></div></div>`;
  $('dBody').innerHTML = `<h2>${esc(s.name)}</h2><div class="small muted">${esc(s.email)} · last on ${ago(s.last)}${s.docBytes ? ` · account doc ${Math.round(s.docBytes / 1024)} KB${s.docBytes >= 500000 ? ' ⚠️ approaching 1,024 KB Firestore limit' : ''}` : ''}</div>
    <div class="acts" style="align-items:center"><b>Year</b><select id="dYear" style="font:inherit;padding:4px 8px;border:2px solid var(--ink)"><option value="">not chosen</option>${[8, 9, 10, 11].map(y => `<option value="${y}"${s.year === y ? ' selected' : ''}>Year ${y}</option>`).join('')}</select><span class="small muted" id="dYearMsg">${s.raw.yearBy === 'admin' ? 'set by you' : s.year ? 'chosen by the student' : ''}</span></div>
    <div class="acts" style="align-items:center"><b>Course</b><select id="dCourse" style="font:inherit;padding:4px 8px;border:2px solid var(--ink)"><option value="">Science (Double Award)</option><option value="SA"${s.course === 'SA' ? ' selected' : ''}>Science (Single Award)</option></select><span class="small muted" id="dCourseMsg">${s.course === 'SA' ? 'they only see Single Award spec points, questions and flashcards' : ''}</span></div>
    <div class="acts" style="align-items:center" id="dAccessRow"><b>Site access</b>${(() => { const ga = GM.access[s.uid] && GM.access[s.uid].status; const lbl = ga === 'approved' ? '<span class="tag green">Approved</span>' : ga === 'blocked' ? '<span class="tag red">Blocked</span>' : ga === 'pending' ? '<span class="tag amber">Waiting</span>' : s.used ? '<span class="tag green">Existing student</span>' : '<span class="tag">Not approved</span>'; return `${lbl}${ga !== 'approved' ? ` <button class="btn sm" id="dAccOk">Approve</button>` : ''}${ga !== 'blocked' && !isAdminEmail(s.email) ? ` <button class="btn sm warn" id="dAccBlk">Block from site</button>` : ''}<span class="small muted" id="dAccMsg"></span>`; })()}</div>
    <div class="acts" style="align-items:center" id="dGamesRow"><b>Elevenstudents games</b>${(() => { const g = GM.access[s.uid] && GM.access[s.uid].games; const lbl = g === 'approved' ? '<span class="tag green">Allowed</span>' : g === 'blocked' ? '<span class="tag red">Blocked</span>' : g === 'pending' ? '<span class="tag amber">Asked for approval</span>' : '<span class="tag">Not allowed yet</span>'; return `${lbl}${g !== 'approved' ? ` <button class="btn sm" id="dGamOk">Allow games</button>` : ''}${g !== 'blocked' ? ` <button class="btn sm warn" id="dGamBlk">Block games</button>` : ''}<span class="small muted" id="dGamMsg"></span>`; })()}</div>
    ${hwCard}
    ${typeof studentPastPapersCard === 'function' ? studentPastPapersCard(s) : ''}
    <div class="card" style="margin-top:12px"><h3 style="margin-top:0">Public name</h3>
      <p>${s.nick ? `<b>${esc(s.nick)}</b> (their Breadventure Land name)` : 'First name + initial from Google (no Questing name chosen)'}${s.badNick ? `<br><span class="tag red">blocked</span> they typed “${esc(s.badNick)}”, which the rules reject, so the boards show their Google name` : ''}</p>
      ${s.pending ? `<p style="margin-top:6px">⏳ Wants to be <b>${esc(s.pending)}</b> (asked ${ago(s.pendingAt)}) <button class="btn sm" data-ok="${s.uid}">Approve</button> <button class="btn alt sm" data-no="${s.uid}">Reject</button></p>` : ''}
      <div class="acts"><input id="nn" placeholder="New name" maxlength="16" style="font:inherit;padding:5px 8px;border:2px solid var(--ink)"><button class="btn sm" id="ren">Rename</button><button class="btn alt sm" id="clr">Use their Google name</button>
      ${s.prog ? `<button class="btn alt sm" id="hid">${s.hide ? 'Show on leaderboards' : 'Hide from leaderboards'}</button>` : ''}</div><div class="msg" id="dMsg"></div></div>
    <div class="card" id="dChar"><h3 style="margin-top:0">Their character</h3><p class="muted small">Loading…</p></div>
    ${P ? `<div class="kpis" style="margin-top:4px"><div class="kpi"><div class="big">${s.level}</div><small>level · ${s.xp} XP</small></div><div class="kpi"><div class="big">${s.pts}</div><small>spec points secured ${sciChips(s.per)}</small></div>
      <div class="kpi"><div class="big">${s.secQ}</div><small>questions secured</small></div><div class="kpi"><div class="big">${s.answered}</div><small>answers given · ${Number(P.correct) || 0} right</small></div>
      <div class="kpi"><div class="big">${Number(P.missions) || 0}</div><small>missions in total</small></div><div class="kpi"><div class="big">${s.coins}</div><small>coins · ${s.bag} items found</small></div></div>
      <div class="card"><h3 style="margin-top:0">Last 14 days</h3>${stripHtml(s.d14)}<p class="small muted" style="margin-top:4px">Green = mission, blue = flashcards. Last 7 days: ${s.m7} missions, ${s.c7} cards.</p></div>
      <div class="card"><h3 style="margin-top:0">Topics</h3><div class="legend"><span style="--c:var(--s)">Secured</span><span style="--c:var(--r)">Rusty</span><span style="--c:var(--l)">Learning</span></div><table>${topicBars(s.a)}</table></div>
      ${s.weak.length ? `<div class="card"><h3 style="margin-top:0">Flashcards they found hard</h3><p>${s.weak.map(k => `<span class="tag">${esc(k)}</span>`).join(' ')}</p></div>` : ''}
      ${missed.length ? `<div class="card"><h3 style="margin-top:0">Questions they get wrong most</h3><table>${missed.map(([id, x]) => { const q = QBYID[id]; return `<tr><td class="small"><b>${esc(id)}</b> ${q ? esc(strip(q.q || '(calculation)').slice(0, 140)) : ''}</td><td class="n small">${Number(x.r) || 0}/${Number(x.n) || 0} right</td></tr>`; }).join('')}</table></div>` : ''}`
    : '<p class="muted" style="margin:12px 0">Hasn\'t played Breadventure Land yet.</p>'}
    <div class="card"><h3 style="margin-top:0">Other tools</h3><p>Flashcards studied (all time): <b>${s.fc}</b><br>Revision notes read: ${(() => { const nr = s.notesRead || []; if (!nr.length) return '<span class="muted">none</span>'; const fmtK = k => { const m = String(k).match(/^(biology|chemistry|physics)[/_]([0-9]+[a-z]?)$/i); return m ? m[1][0].toUpperCase() + m[1].slice(1).toLowerCase() + ' ' + m[2] : k; }; return `<b>${nr.length}</b> (${nr.map(([k, ts]) => `<span title="Marked read ${new Date(ts).toLocaleDateString('en-GB')}">${esc(fmtK(k))}</span>`).join(', ')})`; })()}<br>Spec tracker, rated confident: Biology ${s.trk[0] ?? '–'}% · Chemistry ${s.trk[1] ?? '–'}% · Physics ${s.trk[2] ?? '–'}%${[['Biology 6-markers', 'biology', '/printables/booklets/biology-6-markers/learned.html'], ['Chemistry 6-markers', 'chemistry', '/printables/booklets/chemistry-6-markers/learned.html'], ['Physics 6-markers', 'physics', '/interactive/physics-long-answer/learned.html']].map(([lbl, key, path]) => { const p = s.raw.longAnswersSummary && s.raw.longAnswersSummary[key]; const lnk = `<a href="${path}?uid=${encodeURIComponent(s.uid)}" target="_blank">Learning bank →</a>`; return `<br>${lbl}: ` + (p ? `<b>${Number(p.attempted) || 0}</b> attempted · <b>${Number(p.firstMarks) || 0}/${Number(p.possibleMarks) || 0}</b> first-answer marks · <b>${Number(p.learnedPoints) || 0}</b> points learned · ${lnk}` : `none · ${lnk}`); }).join('')}</p></div>
    ${dangerCard}`;
  $('dim').classList.add('on'); $('drawer').classList.add('on'); $('drawer').scrollTop = 0;
  if (typeof wireStudentPastPapers === 'function') wireStudentPastPapers(s);
  drawChar(s);
  const msg = (t, ok) => { $('dMsg').className = 'msg ' + (ok ? 'ok' : 'err'); $('dMsg').textContent = t; };
  const setNick = async nick => {
    try {
      await DB.collection('users').doc(uid).update({ 'questing.nick': nick, 'questing.nickPending': null, 'questing.updatedAt': Date.now() });
      let boardNote = '';
      if (D.board[uid]) { const shown = nick === '-' ? googleName(s) : nick; try { await RT.ref('specQuizBoard/' + uid + '/name').set(shown); D.board[uid].name = shown; } catch (e) { boardNote = ' The Questing board updates next time they play.'; } }
      s.game.nick = nick; s.game.nickPending = null; s.nick = nick === '-' ? '' : nick; s.badNick = ''; s.pending = '';
      drawOverview(); drawStudents(); drawBoards(); openStudent(uid);
      msg('Saved.' + boardNote + ' Game leaderboards pick it up next time they play.', true);
    } catch (e) { msg('Could not save: ' + (e.code || e.message) + '. The Firestore rules may not let admins edit students.'); }
  };
  $('dYear').onchange = async e => { const y = e.target.value ? +e.target.value : null;
    try { await DB.collection('users').doc(s.uid).set({ year: y, yearAt: Date.now(), yearBy: 'admin' }, { merge: true }); s.year = y || 0; s.raw.year = y; s.raw.yearBy = 'admin'; if (window.estimateDocBytes) s.docBytes = window.estimateDocBytes(s.raw); computeHomework(); drawStudents(); drawMap(); if (typeof renderOverviewPastPapers === 'function') renderOverviewPastPapers(); if (TCH.data) drawTeach(); openStudent(s.uid); $('dYearMsg').textContent = 'Saved ✓'; }
    catch (err) { $('dYearMsg').textContent = 'Could not save: ' + (err.code || err.message); } };
  $('dCourse').onchange = async e => { const c = e.target.value === 'SA' ? 'SA' : null;
    try { await DB.collection('users').doc(s.uid).set({ course: c, courseAt: Date.now() }, { merge: true }); s.course = c || ''; s.raw.course = c; if (window.estimateDocBytes) s.docBytes = window.estimateDocBytes(s.raw); s.level = s.prog ? levelOf(s.xp, s.pts, c) : 0; computeHomework(); drawStudents(); if (TCH.data) drawTeach(); openStudent(s.uid); $('dCourseMsg').textContent = 'Saved ✓ They switch next time they open a page.'; }
    catch (err) { $('dCourseMsg').textContent = 'Could not save: ' + (err.code || err.message); } };
  if ($('dAccOk')) $('dAccOk').onclick = async () => { try { await setAccess(s.uid, 'approved', { name: s.name, email: s.email }); openStudent(s.uid); } catch (err) { $('dAccMsg').textContent = 'Could not save: ' + (err.code || err.message); } };
  if ($('dAccBlk')) $('dAccBlk').onclick = async () => { if (!confirm(`Block ${s.name} from the entire website? They will be hidden everywhere and moved to Blocked accounts at the bottom of Students.`)) return; try { await setAccess(s.uid, 'blocked', { name: s.name, email: s.email }); closeD(); } catch (err) { $('dAccMsg').textContent = 'Could not save: ' + (err.code || err.message); } };
  if ($('dGamOk')) $('dGamOk').onclick = async () => { try { await setGameAccess(s.uid, 'approved', { name: s.name, email: s.email }); openStudent(s.uid); } catch (err) { $('dGamMsg').textContent = 'Could not save: ' + (err.code || err.message); } };
  if ($('dGamBlk')) $('dGamBlk').onclick = async () => { try { await setGameAccess(s.uid, 'blocked', { name: s.name, email: s.email }); openStudent(s.uid); } catch (err) { $('dGamMsg').textContent = 'Could not save: ' + (err.code || err.message); } };
  if ($('dDelStu')) $('dDelStu').onclick = () => deleteStudent(s.uid, $('dDelMsg'));
  $('ren').onclick = () => { const n = QE.cleanName($('nn').value), bad = QE.checkName(n); if (bad) return msg(bad); setNick(n); };
  $('clr').onclick = () => setNick('-');
  if ($('hid')) $('hid').onclick = async () => {
    const next = !s.hide;
    try { await DB.collection('users').doc(uid).update({ 'specQuiz.hide': next, 'specQuiz.updatedAt': Date.now() }); s.hide = next; s.prog.hide = next;
      try { if (D.board[uid]) { await RT.ref('specQuizBoard/' + uid + '/hide').set(next); D.board[uid].hide = next; } } catch (e) { console.warn('[admin] board hide sync failed', e); }
      msg(next ? 'Hidden from the Breadventure Land boards.' : 'Shown on the Breadventure Land boards again.', true);
      $('hid').textContent = next ? 'Show on leaderboards' : 'Hide from leaderboards'; drawStudents(); drawBoards();
    } catch (e) { msg('Could not save: ' + (e.code || e.message)); }
  };
}
/* name approvals (students' new names wait for the admin) */
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-ok],[data-no]'); if (!b) return;
  const uid = b.dataset.ok || b.dataset.no, ok = !!b.dataset.ok, s = D.students.find(x => x.uid === uid); if (!s || !s.pending) return;
  const out = $('dMsg') && $('drawer').classList.contains('on') ? $('dMsg') : $('nqMsg');
  try {
    const upd = { 'questing.nickPending': null, 'questing.updatedAt': Date.now() };
    if (ok) upd['questing.nick'] = s.pending;
    await DB.collection('users').doc(uid).update(upd);
    if (ok) { try { if (D.board[uid]) { await RT.ref('specQuizBoard/' + uid + '/name').set(s.pending); D.board[uid].name = s.pending; } } catch (err) { console.warn('[admin] board name sync failed', err); } s.nick = s.pending; s.game.nick = s.pending; }
    s.pending = ''; s.game.nickPending = null;
    drawOverview(); drawStudents(); drawBoards(); if ($('drawer').classList.contains('on')) openStudent(uid);
  } catch (err) { if (out) { out.className = 'msg err'; out.textContent = 'Could not save: ' + (err.code || err.message) + '. The Firestore rules may not let admins edit students.'; } }
});
const googleName = s => { const n = (s.raw.displayName || 'Student').trim().split(/\s+/); return n[0] + (n.length > 1 ? ' ' + n[n.length - 1][0] + '.' : ''); };
const closeD = () => { openUid = null; $('dim').classList.remove('on'); $('drawer').classList.remove('on'); };
$('dx').onclick = closeD; $('dim').onclick = closeD; document.addEventListener('keydown', e => { if (e.key === 'Escape') closeD(); });

