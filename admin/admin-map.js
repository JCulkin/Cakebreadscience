/* Cakebread Science — Admin Spec Map, Questions, Leaderboards & Breadventure Land controls */
/* ---------- Spec map ---------- */
const COL = { s: 'var(--s)', r: 'var(--r)', l: 'var(--l)', n: 'var(--n)' };
const mapOpen = new Set();
function drawMap() {
  const yf = $('mYear') ? $('mYear').value : '';
  const S = D.students.filter(s => s.a && s.answered + Object.keys(s.prog.cards || {}).length > 0 && matchYr(s.year, yf));
  if (!S.length) { $('mTable').innerHTML = `<div class="empty">${yf ? 'No active students in this year group yet.' : 'Nobody has started Breadventure Land or Flashcards yet.'}</div>`; return; }
  const sci = $('mSci').value, all = $('mOpen').checked;
  const short = s => googleName(s);   // students' real names (user, 23 Nov: "not their questing names"); full name on hover
  const shade = p => p == null ? 'var(--n)' : `color-mix(in srgb, var(--s) ${Math.round(p * 100)}%, #f3f0e6)`;
  let h = `<table class="map"><thead><tr><th class="row">Topic / spec point</th><th>Everyone</th>${S.map(s => `<th title="${esc(s.name)}">${esc(short(s))}</th>`).join('')}</tr></thead><tbody>`;
  TOPICS.filter(t => !sci || t.sci === sci).forEach(t => {
    const isOpen = all || mapOpen.has(t.key);
    const pc = s => { const x = s.a.topics[t.key]; return x ? (x.s + x.r) / x.n : 0; };
    const avg = S.reduce((n, s) => n + pc(s), 0) / S.length;
    h += `<tr class="topic ${isOpen ? 'open' : ''}" data-t="${t.key}"><td class="row">${t.key} ${esc(t.name)}</td><td class="c" style="background:${shade(avg)}"><b>${Math.round(avg * 100)}</b></td>${S.map(s => `<td class="c" style="background:${shade(pc(s))}">${Math.round(pc(s) * 100) || ''}</td>`).join('')}</tr>`;
    if (isOpen) t.keys.forEach(k => {
      const P = QE.POINTS[k], sec = S.filter(s => ['s', 'r'].includes(s.a.points[k])).length;
      h += `<tr class="pt"><td class="row" title="${esc(P ? P.text : '')}">${k.slice(1)} ${esc(P ? strip(P.text).slice(0, 60) : '')}</td><td class="c" style="background:${shade(sec / S.length)}">${sec}/${S.length}</td>${S.map(s => `<td class="c" style="background:${COL[s.a.points[k]]}" title="${esc(short(s))}: ${({ s: 'secured', r: 'rusty', l: 'learning', n: 'not started' })[s.a.points[k]]}"></td>`).join('')}</tr>`;
    });
  });
  $('mTable').innerHTML = h + '</tbody></table>';
}
$('mSci').onchange = drawMap; $('mOpen').onchange = drawMap; if ($('mYear')) $('mYear').onchange = drawMap;
$('mTable').addEventListener('click', e => { const r = e.target.closest('tr.topic'); if (!r) return; const k = r.dataset.t; mapOpen.has(k) ? mapOpen.delete(k) : mapOpen.add(k); drawMap(); });

/* ---------- Questions ---------- */
function qSample(q) {
  if (!q) return { text: '(question no longer in the bank)', ans: '' };
  // the bank is our own HTML (nuclide notation, sub/superscripts), so it is shown as written
  if (q.dg) { const g = typeof DQ !== 'undefined' && DQ.make(q.id); return g ? { text: `<div style="max-width:240px">${DQ.fig(g)}</div>` + g.q + ' <i class="muted">(a new drawing each time; this is one example)</i>', ans: g.o[0] } : { text: '(diagram question)', ans: '' }; }
  if (q.gen) { try { const g = q.gen(R); return { text: g.q + ' <i class="muted">(random numbers each time)</i>', ans: g.o ? g.o[0] : '' }; } catch (e) { return { text: '(calculation)', ans: '' }; } }
  return { text: q.q, ans: 'tf' in q ? (q.tf ? 'True' : 'False') : q.o[0] };
}
/* difficulty levels (questions.js): a level 2 or 3 question that 95%+ get right, over at least 10 answers, is probably giving itself away */
const easyFlag = (q, x) => q && q.lv >= 2 && x.n >= 10 && x.pct >= 0.95;
function qRow(x, compact) {
  const q = QBYID[x.id], smp = qSample(q), p = Math.round(x.pct * 100);
  return `<tr><td class="small"><b>${esc(x.id)}</b>${q && q.lv ? `<div class="muted">Level ${q.lv}</div>` : ''}${x.rep ? ` <span class="tag red">⚑ ${x.rep}</span>` : ''}</td><td class="qtext small">${smp.text}${compact ? '' : `<br><span class="ans">✓ ${smp.ans}</span>`}</td>
    <td class="n"><span class="pct ${p < 40 ? 'low' : ''}">${p}%</span>${easyFlag(q, x) ? '<div class="tag" title="Almost everyone gets this right: toughen the wrong answers or lower its level">too easy?</div>' : ''}<div class="small muted">${x.r}/${x.n}${compact ? '' : ` · ${x.who} student${x.who === 1 ? '' : 's'}`}</div></td></tr>`;
}
function drawQuestions() {
  const all = questionStats(), sci = $('qSci').value, lv = +$('qLv').value, min = +$('qMin').value, sort = $('qSort').value;
  let rows = all.filter(q => q.n >= min && (!sci || q.id[0] === sci) && (!lv || (QBYID[q.id] && QBYID[q.id].lv === lv)));
  rows.sort(sort === 'n' ? (a, b) => b.n - a.n : sort === 'rep' ? (a, b) => b.rep - a.rep || a.pct - b.pct : sort === 'easy' ? (a, b) => b.pct - a.pct || b.n - a.n : (a, b) => a.pct - b.pct || b.n - a.n);
  const answered = new Set(all.map(q => q.id));
  $('qSum').textContent = `${answered.size} of ${QUESTIONS.length} questions have been answered at least once; ${all.reduce((n, q) => n + q.n, 0)} answers in total. % = answers right (all attempts, all students). Under 40% usually means a hard question — or a wrong answer key. “Too easy?” marks a level 2 or 3 question that 95%+ get right.`;
  $('qTable').innerHTML = rows.length ? `<table><thead><tr><th>Question</th><th>Text and answer</th><th class="n">Right</th></tr></thead><tbody>${rows.slice(0, 300).map(q => qRow(q)).join('')}</tbody></table>` : '<div class="empty">No questions with that many answers yet.</div>';
}
['qSci', 'qLv', 'qMin', 'qSort'].forEach(id => $(id).onchange = drawQuestions);

/* ---------- Leaderboards (Breadventure Land board lives on Breadventure tab; Game leaderboards live on Games tab) ---------- */
function drawBoards() {
  const hid = (D && D.hiddenUids) || new Set();
  const rows = Object.entries(D.board).filter(([uid]) => !hid.has(uid)).map(([uid, x]) => Object.assign({ uid }, x)).sort((a, b) => (b.xp || 0) - (a.xp || 0));
  rows.forEach(r => { r.l7 = QE.boardLast7(r); });
  const leg = [['B', 'Biology', 'Syringe of Plot Armour'], ['C', 'Chemistry', "The Philosopher's Pebble"], ['P', 'Physics', 'Definitely-Not-Uranium Dodgeball']].map(([k, s, item]) => {
    const best = rows.filter(r => !r.hide && r.l7[k]).sort((a, b) => b.l7[k] - a.l7[k])[0]; return `<tr><td>${s}</td><td class="small muted">${item}</td><td>${best ? `<b>${esc(best.name)}</b> (${best.l7[k]} right)` : '<span class="muted">nobody yet</span>'}</td></tr>`; }).join('');
  const prevBoard = $('gb') && $('gb').value;
  const boards = Object.keys(D.games).sort();
  if ($('p-bland-boards')) {
    $('p-bland-boards').innerHTML = `${D.rtOk ? '' : '<div class="card" style="border-color:var(--bad)">Couldn\'t read the Realtime Database.</div>'}
      <div class="card"><h2>Main Character items · last 7 days</h2><table>${leg}</table></div>
      <div class="card"><h2>Breadventure Land board</h2><div class="wrapx"><table><thead><tr><th>Name on the board</th><th class="n">XP</th><th class="n">Points secured</th><th class="n">Last 7 days B / C / P</th><th>Last saved</th><th></th></tr></thead><tbody>
        ${rows.map(r => `<tr><td><b>${esc(r.name)}</b>${r.hide ? ' <span class="tag">hidden</span>' : ''}</td><td class="n">${r.xp || 0}</td><td class="n">${r.pts || 0}</td><td class="n">${r.l7.t ? `${r.l7.B} / ${r.l7.C} / ${r.l7.P}` : '–'}</td><td class="small">${ago(r.t)}</td><td><button class="btn alt sm" data-del="specQuizBoard/${r.uid}">Delete</button></td></tr>`).join('') || '<tr><td colspan="6" class="muted">Empty.</td></tr>'}</tbody></table></div></div>
      <div class="msg" id="blLbMsg"></div>`;
  }
  $('p-boards').innerHTML = `${D.rtOk ? '' : '<div class="card" style="border-color:var(--bad)">Couldn\'t read the Realtime Database.</div>'}
    <div class="card"><div class="toolbar"><select id="gb">${boards.map(b => `<option value="${esc(b)}"${b === prevBoard ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select></div><div id="gbt"></div></div>
    <div class="msg" id="lbMsg"></div>`;
  const drawG = () => { const b = $('gb') && $('gb').value; if (!b) { $('gbt').innerHTML = '<p class="muted">No scores yet.</p>'; return; }
    const r = Object.entries(D.games[b] || {}).filter(([uid]) => !hid.has(uid)).map(([uid, x]) => Object.assign({ uid }, x)).sort((a, c) => (c.score || 0) - (a.score || 0));
    $('gbt').innerHTML = `<table><thead><tr><th>#</th><th>Name</th><th class="n">Score</th><th>When</th><th></th></tr></thead><tbody>${r.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x.name)}</td><td class="n">${x.score}${x.extra ? ` <span class="small muted">${esc(x.extra)}</span>` : ''}</td><td class="small">${ago(x.t)}</td><td><button class="btn alt sm" data-del="gameScores/${esc(b)}/${esc(x.uid)}">Delete</button></td></tr>`).join('')}</tbody></table>`; };
  if ($('gb')) $('gb').onchange = drawG; drawG();
}
async function handleBoardDel(e, msgId) {
  const b = e.target.closest('[data-del]'); if (!b) return;
  if (!confirm('Delete this leaderboard row?')) return;
  try { await RT.ref(b.dataset.del).remove(); const p = b.dataset.del.split('/'); if (p[0] === 'specQuizBoard') delete D.board[p[1]]; else delete D.games[p[1]][p[2]]; drawBoards(); }
  catch (err) { const m = $(msgId); if (m) { m.className = 'msg err'; m.textContent = 'Not allowed: the Realtime Database rules need the admin line for ' + b.dataset.del.split('/')[0] + '.'; } }
}
$('p-boards').addEventListener('click', e => handleBoardDel(e, 'lbMsg'));
if ($('p-bland-boards')) $('p-bland-boards').addEventListener('click', e => handleBoardDel(e, 'blLbMsg'));

/* ---------- Breadventure Land (the shared world, bland.js) ---------- */
let BL_EXP_DATA = {};
const asArr = v => Array.isArray(v) ? v : (v && typeof v === 'object' ? Object.values(v) : []);
async function loadBland() {
  const el = $('p-bland');
  try {
    BL.init(RT, ME);
    const getExp = window.CBSNet && CBSNet.rtGet ? CBSNet.rtGet('bland/exp', 12000).catch(() => null) : CBSUI.within(RT.ref('bland/exp').once('value'), 12000, 'bland/exp timeout').then(s => s.val()).catch(() => null);
    const [, expVal] = await Promise.all([BL.load(), getExp]);
    BL_EXP_DATA = expVal || {};
    drawBland();
  } catch (e) { el.innerHTML = `<div class="card" style="border-color:var(--bad)">Couldn't read Breadventure Land (${esc(e.code || e.message)}). Check the Realtime Database rules include the <code>bland</code> block.</div>`; }
}
const placeName = k => { const P = BL.PLACES[k]; if (P) return P.name; const [c, r] = BL.unkey(k); const L = BL.LAND[BL.T_AT(c, r)]; return L ? L.name : k; };
/* extra moves (17 Nov): the teacher gives (or takes back) moves to one student, a year group or everyone. They go into
   bland/state/{uid}/bonus: no cap, kept until used, spent after the normal moves. A student who hasn't opened the map yet
   gets them waiting (the state holds only bonus + inbox until they join). The student sees a toast next time they open the map. */
function grantRows() {
  const hid = (D && D.hiddenUids) || new Set();
  const adminUids = new Set((D ? D.allStudents : []).filter(s => isAdminEmail(s.email)).map(s => s.uid));
  const list = (D ? D.students : []).filter(s => !isAdminEmail(s.email) && !hid.has(s.uid)).map(s => ({ s, st: BL.states[s.uid] || null }));
  Object.keys(BL.states).forEach(u => { if (!hid.has(u) && !adminUids.has(u) && !(BL.pubs[u] && BL.pubs[u].admin) && !list.some(x => x.s.uid === u)) list.push({ s: { uid: u, name: (BL.pubs[u] || {}).name || u, year: 0 }, st: BL.states[u] }); });
  return list.sort((a, b) => (!!(b.st && b.st.at) - !!(a.st && a.st.at)) || (a.s.year || 99) - (b.s.year || 99) || a.s.name.localeCompare(b.s.name));
}
function grantCard() {
  const rows = grantRows(), years = [8, 9, 10, 11].filter(y => rows.some(r => r.s.year === y));
  return `<div class="card" id="grant"><h2>Give extra moves</h2>
    <p class="small muted" style="margin-bottom:8px">Extra moves are on top of the normal 2 a day: no cap, kept until used, spent after the normal ones. Students who haven't opened the map yet get them waiting. Use a minus number to take extra moves back.</p>
    <div class="toolbar"><b>Tick:</b> <button class="btn alt sm" data-gsel="map">Everyone on the map</button>${years.map(y => `<button class="btn alt sm" data-gsel="y${y}">Year ${y}</button>`).join('')}<button class="btn alt sm" data-gsel="all">Everyone</button><button class="btn alt sm" data-gsel="none">Nobody</button>
      <span style="margin-left:auto"></span><label><b>Moves</b> <input type="number" id="gN" value="2" min="-20" max="20" style="width:64px"></label><button class="btn" id="gGo">🎁 Give to the ticked students</button></div>
    <div class="wrapx" style="max-height:340px;overflow:auto"><table><thead><tr><th></th><th>Student</th><th class="n">Year</th><th>On the map?</th><th class="n">Moves now</th><th class="n">Extra</th></tr></thead><tbody>
      ${rows.map(({ s, st }) => { const on = !!(st && st.at);
        return `<tr><td><input type="checkbox" data-g="${esc(s.uid)}" data-gy="${s.year || 0}" data-gm="${on ? 1 : 0}"></td><td><b>${esc(s.name)}</b>${BL.pubs[s.uid] && BL.pubs[s.uid].name && BL.pubs[s.uid].name !== s.name ? ` <span class="nick">${esc(BL.pubs[s.uid].name)}</span>` : ''}</td><td class="n">${s.year || '–'}</td>
          <td class="small">${on ? 'yes' : '<span class="muted">not yet</span>'}</td><td class="n">${on ? BL.movesOf(st) : '<span class="muted">6 on joining</span>'}</td><td class="n">${st && st.bonus ? `<span class="tag green">+${st.bonus}</span>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="6" class="muted">No students yet.</td></tr>'}</tbody></table></div>
    <div class="msg" id="gMsg"></div></div>`;
}
function grantWire(el, fail) {
  const boxes = () => [...el.querySelectorAll('[data-g]')];
  el.querySelectorAll('[data-gsel]').forEach(b => b.onclick = () => { const k = b.dataset.gsel;
    boxes().forEach(x => { if (k === 'none') x.checked = false; else if (k === 'all') x.checked = true; else if (k === 'map') x.checked = x.checked || x.dataset.gm === '1'; else x.checked = x.checked || x.dataset.gy === k.slice(1); }); });
  $('gGo').onclick = async () => {
    const n = Math.round(+$('gN').value || 0), who = boxes().filter(x => x.checked).map(x => x.dataset.g);
    if (!n || !who.length) { $('gMsg').className = 'msg err'; $('gMsg').textContent = !n ? 'Choose a number of moves.' : 'Tick at least one student.'; return; }
    if (who.length > 5 && !confirm(`${n > 0 ? 'Give' : 'Take back'} ${Math.abs(n)} extra move${Math.abs(n) === 1 ? '' : 's'} ${n > 0 ? 'to' : 'from'} ${who.length} students?`)) return;
    $('gGo').disabled = true;
    try {
      for (const u of who) {
        await RT.ref(`bland/state/${u}/bonus`).transaction(b => Math.max(0, (b || 0) + n) || null);
        if (n > 0) await RT.ref(`bland/state/${u}/inbox`).transaction(a => asArr(a).concat(`🎁 Your teacher gave you ${n} extra move${n === 1 ? '' : 's'} on Breadventure Land. They're yours until you use them.`).slice(-5));
      }
      await BL.load(); drawBland(`${n > 0 ? 'Gave' : 'Took back'} ${Math.abs(n)} extra move${Math.abs(n) === 1 ? '' : 's'} ${n > 0 ? 'to' : 'from'} ${who.length} student${who.length === 1 ? '' : 's'}.`);
    } catch (e) { fail(e); $('gGo').disabled = false; }
  };
}
/* treasure chests (17 Nov): bland/world/chests/{k} = { t, d, m }; the night tops them up; the first player there opens one */
function chestCard(w) {
  const ch = Object.entries(w.chests || {}), now = BL.dayNum(BL.TODAY), finds = asArr(w.finds).slice().reverse();
  return `<div class="card"><h2>Treasure chests</h2>
    <p class="small muted">Every night tops the surface up to ${BL.CHEST_TARGET} chests (2 new at most) and, half the time, puts ${BL.CHEST_UNDER} in the Underworld. Each lasts ${BL.CHEST_DAYS} days. Everyone sees them through the fog; the first student to step on one opens it. About 1 in ${Math.round(1 / BL.MIMIC)} wooden chests is a mimic (bites for 3, gives 5 coins).</p>
    <table><thead><tr><th>Chest</th><th>Where</th><th class="n">Days left</th><th></th></tr></thead><tbody>
    ${ch.map(([k, c]) => `<tr><td><b>${esc((BL.CHESTS[c.t] || {}).name || c.t)}</b>${c.m ? ' <span class="tag" title="a mimic">mimic</span>' : ''}</td><td>${esc(placeName(k))}${BL.isUnder(k) ? ' <span class="small muted">(Underworld)</span>' : ''} <span class="small muted">${k}</span></td><td class="n">${Math.max(0, BL.CHEST_DAYS - (now - (c.d || now)))}</td><td><button class="btn alt sm" data-chdel="${k}">Remove</button></td></tr>`).join('') || '<tr><td colspan="4" class="muted">No chests on the map right now.</td></tr>'}</tbody></table>
    <p style="margin-top:10px">Drop a chest now: <select id="chKind" style="font:inherit;padding:4px"><option value="">Random (wooden, silver or golden)</option><option value="wood">Wooden</option><option value="silver">Silver</option><option value="gold">Golden</option><option value="cursed">Cursed (in the Underworld)</option></select> <button class="btn sm" id="chDrop">✨ Drop it</button></p>
    ${finds.length ? `<h3>Recently opened</h3><ul style="margin-left:18px">${finds.map(f => `<li>${esc(f.n || '?')} · ${esc((BL.CHESTS[f.t] || {}).name || f.t)}${f.it ? ' · ' + esc(f.it) : ''} <span class="small muted">${esc(f.day || '')}</span></li>`).join('')}</ul>` : ''}</div>`;
}
/* personal progression (12 Dec 2026): every student has their own chapter and fallen bosses (state.beat, state.chapter).
   The teacher can see and correct each one here, e.g. give back a boss kill a student really was there for. */
function progressCard(players, bosses) {
  const short = n => esc(String(n || '?').replace(/^The /, '').split(' ').slice(0, 2).join(' '));
  return `<div class="card"><h2>Each student's progress</h2>
    <p class="small muted">Everyone moves through the chapters in their own world. A boss only falls for the students standing on it when it goes down. Tick a boss to give a student the kill (it then shows as fallen for them and auto-recovers its drop item next map visit); untick to bring it back for them. The chapter follows the bosses: 3 key bosses = Chapter 2, plus the 3 Chapter 2 bosses = Chapter 3.</p>
    <div class="wrapx"><table><thead><tr><th>Student</th><th class="n">Chapter</th><th class="n" title="Underworld mine lift unlocked" style="font-size:11px">⛏️ Under</th>${bosses.map(([k, P]) => {
      const cnt = players.filter(x => BL.hasBeat(x.st, k)).length;
      return `<th class="n" title="${esc(P.name)} — beaten by ${cnt}" style="font-size:11px">${short(P.name)}<div style="font-weight:700;color:var(--ink)">(${cnt})</div></th>`;
    }).join('')}<th></th></tr></thead><tbody>
    ${players.map(({ u, st, p, s }) => `<tr data-prog="${u}"><td><a href="#" data-openst="${esc(u)}" style="text-decoration:none;color:inherit"><b>${esc(p.name || '?')}</b></a><div class="small muted">${esc(s ? s.name : u)}</div></td><td class="n"><b>${BL.chapterOf(st)}</b></td>
      <td class="n"><input type="checkbox" data-punder="${u}" ${st.under ? 'checked' : ''} title="Underworld lift unlocked"></td>
      ${bosses.map(([k]) => `<td class="n"><input type="checkbox" data-pk="${k}" ${BL.hasBeat(st, k) ? 'checked' : ''}></td>`).join('')}
      <td style="white-space:nowrap"><button class="btn alt sm" data-psave="${u}">Save</button> <button class="btn alt sm" data-preset="${u}" title="Clear every boss kill: back to Chapter 1">Chapter 1</button></td></tr>`).join('') || `<tr><td colspan="${bosses.length + 4}" class="muted">No players yet.</td></tr>`}</tbody></table></div></div>`;
}
function progressWire(el, fail) {
  const save = async (u, ticked, under) => {
    const cur = BL.states[u] || {}, today = BL.dayNum(BL.TODAY), old = BL.beatOf(cur), beat = { _v: 1 };
    ticked.forEach(k => { beat[k] = old[k] != null && BL.hasBeat(cur, k) ? old[k] : today; });
    const ch = BL.chapterOf({ beat, chapter: 1 });
    const upd = { beat, bBeat: null, chapter: ch, camp: null, rev: (cur.rev || 0) + 1 };
    if (cur.camp && cur.camp.day === (BL.world && BL.world.day) && (cur.camp.n || 0) > 0) {
      const bn = Math.max(0, cur.camp.bn || 0), reg = Math.max(0, (cur.camp.n || 0) - bn);
      if (reg) upd.moves = Math.min(10, (cur.moves || 0) + reg);
      if (bn) upd.bonus = (cur.bonus || 0) + bn;
    }
    if (typeof under === 'boolean') {
      upd.under = under;
      if (!under && cur.at && BL.isUnder(cur.at)) upd.at = BL.HOME;
    }
    await RT.ref('bland/state/' + u).update(upd);
    await BL.load(); return ch;
  };
  el.querySelectorAll('[data-psave]').forEach(b => b.onclick = async () => { const u = b.dataset.psave, row = el.querySelector(`[data-prog="${u}"]`);
    const ticked = [...row.querySelectorAll('[data-pk]')].filter(x => x.checked).map(x => x.dataset.pk);
    const underEl = row.querySelector('[data-punder]');
    const under = underEl ? !!underEl.checked : undefined;
    try { const ch = await save(u, ticked, under); drawBland(`${(BL.pubs[u] || {}).name || 'Student'}: saved (Chapter ${ch}${under ? ', Underworld open' : ''}).`); } catch (e) { fail(e); } });
  el.querySelectorAll('[data-preset]').forEach(b => b.onclick = async () => { const u = b.dataset.preset;
    if (!confirm('Send this student back to Chapter 1? Every boss comes back for them (coins and items they already have stay).')) return;
    try { await save(u, []); drawBland(`${(BL.pubs[u] || {}).name || 'Student'} is back in chapter 1.`); } catch (e) { fail(e); } });
}
const ADMIN_ROAMERS = [
  { ic: '💪', name: 'Flex Lactic', what: 'Arm-wrestle challenger' },
  { ic: '🧪', name: 'Dodgy Dave', what: 'Myth-busting tonics' },
  { ic: '🤖', name: 'V.E.N.D.-0', what: '3×3 Science CAPTCHA' },
  { ic: '🦺', name: 'Sergeant Safety', what: 'Lab safety inspection' }
];
function pulseCard(w, players, bosses) {
  const stuPlayers = players.filter(x => !x.p.admin && !(x.s && isAdminEmail(x.s.email)));
  const ev = BL.eventOf ? BL.eventOf(BL.TODAY) : null;
  const rIdx = ((BL.dayNum(BL.TODAY) % ADMIN_ROAMERS.length) + ADMIN_ROAMERS.length) % ADMIN_ROAMERS.length;
  const roamer = ADMIN_ROAMERS[rIdx];
  const expEntries = stuPlayers.map(x => Object.assign({ exp: BL_EXP_DATA[x.u] || null }, x));
  const inUnder = stuPlayers.filter(x => x.st.under || BL.isUnder(x.st.at || BL.HOME)).length;
  const onMainland = expEntries.filter(x => BL.chapterOf(x.st) >= 3 || (x.exp && asArr(x.exp.visited).length > 1)).length;
  const totalNotes = expEntries.reduce((n, x) => n + (x.exp ? asArr(x.exp.notesFound).length : 0), 0);
  const totalGates = expEntries.reduce((n, x) => n + Object.values((x.exp && x.exp.cityGates) || {}).filter(Boolean).length, 0);
  const sLink = x => `<a href="#" data-openst="${esc(x.u)}" style="font-weight:700;text-decoration:none">${esc(x.p.name || (x.s && x.s.name) || '?')}</a>`;

  /* 1. Active boss raids tonight */
  const raids = bosses.map(([k, P]) => {
    const camp = players.filter(x => x.st.camp && x.st.camp.day === w.day && x.st.camp.k === k && x.st.at === k);
    return { k, P, camp, hp: BL.bossNow(w)[k] };
  }).filter(r => r.camp.length > 0);
  const buffsOf = st => [st.shield && '🛡️', st.titan && '🧪', !st.titan && st.aura && '✨', !st.titan && st.fizz && '🫧', st.calm && '☕'].filter(Boolean).join('');
  const raidHtml = raids.length
    ? raids.map(r => {
        const pct = Math.max(0, Math.min(100, Math.round(r.hp / r.P.max * 100)));
        const atks = r.camp.reduce((n, x) => n + (x.st.camp.n || 0), 0);
        return `<div style="border:1.5px solid var(--line);background:var(--soft);padding:7px 10px;margin-bottom:6px">
          <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap">
            <b>⚔️ ${esc(r.P.name)}</b>
            <span class="small"><b>${r.camp.length}</b> camped · <b>${atks}</b> atk · HP ${r.hp}/${r.P.max}</span>
          </div>
          <div style="height:6px;background:#ddd;margin:4px 0 5px"><div style="height:100%;width:${pct}%;background:var(--bad)"></div></div>
          <div class="small">${r.camp.map(x => `${sLink(x)} (${x.st.camp.n}${buffsOf(x.st) ? ' ' + buffsOf(x.st) : ''})`).join(' · ')}</div>
        </div>`;
      }).join('')
    : '<p class="small muted">Nobody is camped at a boss tonight yet.</p>';

  /* 2. Class highlights & records */
  const withScores = expEntries.map(x => {
    const cTiles = asArr(x.st.visited).length;
    const mTiles = x.exp ? asArr(x.exp.visited).length : 0;
    const cBoss = bosses.filter(([k]) => BL.hasBeat(x.st, k)).length;
    const mBoss = x.exp ? asArr(x.exp.bossesDefeated).length : 0;
    const mQuests = x.exp ? asArr(x.exp.questsDone).length : 0;
    const mDuns = x.exp ? asArr(x.exp.dungeonsCleared).length : 0;
    const maxG = x.exp && x.exp.guilds ? Math.max(0, ...Object.values(x.exp.guilds)) : 0;
    return Object.assign({ tiles: cTiles + mTiles, cTiles, mTiles, bossesN: cBoss + mBoss, mQuests, mDuns, maxG, coins: x.s ? x.s.coins : 0, bagN: x.s ? x.s.bag : 0 }, x);
  });
  const topBy = (arr, fn) => arr.filter(x => fn(x) > 0).sort((a, b) => fn(b) - fn(a))[0] || null;
  const topExp = topBy(withScores, x => x.tiles);
  const topBoss = topBy(withScores, x => x.bossesN);
  const topBag = topBy(withScores, x => x.bagN);
  const topCoin = topBy(withScores, x => x.coins);
  const topMain = topBy(withScores, x => x.mQuests * 10 + x.mDuns * 10 + x.mTiles);
  const hlRows = [
    topExp && `🗺️ <b>Furthest explorer:</b> ${sLink(topExp)} (${topExp.tiles} tiles${topExp.mTiles ? `, ${topExp.mTiles} Mainland` : ''})`,
    topBoss && `🏆 <b>Most bosses calmed:</b> ${sLink(topBoss)} (${topBoss.bossesN} boss${topBoss.bossesN === 1 ? '' : 'es'})`,
    topBag && `🎒 <b>Biggest wardrobe:</b> ${sLink(topBag)} (${topBag.bagN} items)`,
    topCoin && `🪙 <b>Richest adventurer:</b> ${sLink(topCoin)} (${topCoin.coins} coins)`,
    topMain && `⛵ <b>Mainland pioneer:</b> ${sLink(topMain)} (${topMain.mQuests} quests · ${topMain.mDuns} dungeons · Rank ${topMain.maxG})`
  ].filter(Boolean);

  /* 3. Actionable alerts: Missing boss drops, Waiting loot, Low HP */
  const missingDrops = [];
  const waitingLoot = [];
  const lowHp = [];
  stuPlayers.forEach(x => {
    const bag = new Set(asArr(x.s && x.s.game && x.s.game.bag));
    const pendItems = x.st.pending ? (Array.isArray(x.st.pending.items) ? x.st.pending.items : Object.values(x.st.pending.items || {})) : [];
    const pendSet = new Set(pendItems);
    bosses.forEach(([k, P]) => {
      if (!P.item || P.respawn) return;
      if (BL.hasBeat(x.st, k) && !bag.has(P.item) && !pendSet.has(P.item)) {
        const it = typeof ADV_BY !== 'undefined' ? ADV_BY[P.item] : null;
        missingDrops.push({ x, boss: P.name, itemId: P.item, itemName: it ? it.name : P.item });
      }
    });
    if (x.st.pending && ((x.st.pending.coins || 0) > 0 || pendItems.length > 0)) {
      waitingLoot.push({ x, coins: x.st.pending.coins || 0, items: pendItems.map(id => (typeof ADV_BY !== 'undefined' && ADV_BY[id] ? ADV_BY[id].name : id)) });
    }
    if (typeof x.st.health === 'number' && x.st.health <= 3) {
      lowHp.push(x);
    }
  });
  const alertParts = [];
  missingDrops.forEach(m => {
    alertParts.push(`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:5px 8px;background:#fef2f2;border:1.5px solid #fca5a5;margin-bottom:5px;flex-wrap:wrap">
      <span class="small">⚠️ ${sLink(m.x)} beat <b>${esc(m.boss)}</b> but is missing <b>${esc(m.itemName)}</b></span>
      <button class="btn sm" data-grantitem="${esc(m.x.u)}|${esc(m.itemId)}">🎁 Send item</button>
    </div>`);
  });
  if (waitingLoot.length) {
    alertParts.push(`<div class="small" style="margin-bottom:4px">🎁 <b>Waiting on map:</b> ${waitingLoot.map(w0 => `${sLink(w0.x)} (${w0.coins}c${w0.items.length ? ' + ' + esc(w0.items.join(', ')) : ''})`).join(' · ')}</div>`);
  }
  if (lowHp.length) {
    alertParts.push(`<div class="small">❤️‍🩹 <b>Low Health (≤3 HP):</b> ${lowHp.map(x => `${sLink(x)} (${x.st.health} HP)`).join(' · ')}</div>`);
  }

  return `<div class="card"><h2>Live World Pulse</h2>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
      ${ev ? `<span class="tag amber" title="${esc(ev.text)}">📅 ${esc(ev.name)}</span>` : ''}
      <span class="tag" title="${esc(roamer.what)}">${roamer.ic} Roamer: ${esc(roamer.name)}</span>
      <span class="tag">⛏️ ${inUnder} Underworld</span>
      <span class="tag ${onMainland ? 'green' : ''}">⛵ ${onMainland} Mainland</span>
      ${totalGates ? `<span class="tag">🏰 ${totalGates} City gates</span>` : ''}
      ${totalNotes ? `<span class="tag">📜 ${totalNotes} Sticky notes</span>` : ''}
    </div>
    <h3>Tonight's raid parties</h3>
    ${raidHtml}
    <h3>Class highlights</h3>
    ${hlRows.length ? `<ul class="small" style="margin:0 0 8px 18px;line-height:1.55">${hlRows.map(r => `<li>${r}</li>`).join('')}</ul>` : '<p class="small muted">Highlights appear once students start exploring.</p>'}
    <h3>Needs a look</h3>
    ${alertParts.length ? alertParts.join('') : '<p class="small" style="color:var(--dk)">✓ No missing boss drops, no critical-HP players, and no uncollected loot.</p>'}
  </div>`;
}
function drawBland(msg) {
  const el = $('p-bland'), w = BL.world;
  if (!w) { el.innerHTML = '<div class="card"><h2>Breadventure Land</h2><p class="muted">Nobody has opened it yet. The world is created the first time a signed-in student opens the map.</p></div>'; return; }
  const due = w.day < BL.TODAY;
  const hid = (D && D.hiddenUids) || new Set();
  const players = Object.entries(BL.states).filter(([u, st]) => st && st.at && !hid.has(u)).map(([u, st]) => ({ u, st, p: BL.pubs[u] || {}, s: D && D.students.find(x => x.uid === u) }));
  const bosses = Object.entries(BL.PLACES).filter(([, P]) => P.type === 'boss');
  el.innerHTML = `${msg ? `<div class="msg ok" style="margin-bottom:10px">${esc(msg)}</div>` : ''}
    <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:#fffaf0">
      <div><b>🌳 Quest Progress Tree &amp; Floating Side Quests</b><div class="small muted">Visual map of every main quest by prerequisite + floating side-quest bubbles — click any node or bubble to see which students completed it.</div></div>
      <a class="btn" href="/admin/quest-tree.html">Open Quest Tree →</a>
    </div>
    <div class="kpis"><div class="kpi"><div class="big">${[1, 2, 3].map(c => players.filter(x => BL.chapterOf(x.st) === c).length).join(' · ')}</div><small>players in chapter 1 · 2 · 3 (everyone has their own world)</small></div>
      <div class="kpi"><div class="big">${BL.dayNum(w.day) - BL.dayNum(w.started || w.day) + 1}</div><small>day · last night run ${esc(w.day)}</small></div>
      <div class="kpi"><div class="big">${players.length}</div><small>players · ${players.filter(x => x.st.camp && x.st.camp.day === w.day).length} camped at a boss for tonight</small></div>
      <div class="kpi"><div class="big" style="${due ? 'color:var(--bad)' : ''}">${due ? 'Due' : 'Done'}</div><small>tonight's night ${due ? 'runs when the next player opens the map' : 'has run'}</small></div></div>
    <div class="cols">
      ${pulseCard(w, players, bosses)}
      <div class="card"><h2>World</h2>
        <p style="margin-top:10px"><button class="btn sm" id="blRun" ${due ? '' : 'disabled'}>🌙 Run tonight's night now</button> <span class="small muted">${due ? 'Runs tonight\'s boss fights and gives everyone their new moves, as if a student had opened the map.' : 'Already run today. It runs again after midnight.'}</span></p>
        ${asArr(w.log).length ? `<h3>What's happened</h3><ul style="margin-left:18px">${asArr(w.log).slice(-8).map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}
        <h3>Danger</h3><button class="btn warn sm" id="blReset">Reset the whole world</button> <span class="small muted">Bosses back to full, chapter 1, every player back to the Cakelab with 6 moves.</span></div>
    </div>
    ${grantCard()}
    ${progressCard(players, bosses)}
    ${chestCard(w)}
    <div class="card"><h2>Players</h2><div class="wrapx"><table><thead><tr><th>Player</th><th>Where</th><th class="n">Health</th><th class="n">Moves</th><th>Camped for tonight</th><th>Waiting to collect</th><th></th></tr></thead><tbody>
      ${players.map(({ u, st, p, s }) => { const camp = st.camp && st.camp.day === w.day && BL.PLACES[st.camp.k];
        const pendItems = st.pending ? (Array.isArray(st.pending.items) ? st.pending.items : Object.values(st.pending.items || {})) : [];
        return `<tr><td><a href="#" data-openst="${esc(u)}" style="text-decoration:none;color:inherit"><b>${esc(p.name || '?')}</b></a> <span class="tag">Ch.${BL.chapterOf(st)}</span>${st.under ? ' <span class="tag" title="Underworld lift unlocked">⛏️</span>' : ''}<div class="small muted">${esc(s ? s.name : u)}</div></td><td>${esc(placeName(st.at || BL.HOME))}${BL.isUnder(st.at || BL.HOME) ? ' <span class="small muted">(Underworld)</span>' : ''}</td><td class="n">${st.health ?? '–'} / ${p.hp ?? '–'}</td><td class="n">${st.moves ?? 0}${st.bonus ? ` <span class="tag green" title="extra moves from you, kept until used">+${st.bonus}</span>` : ''}</td>
          <td class="small">${camp ? `⛺ ${esc(camp.name)} · ${st.camp.n} attack${st.camp.n > 1 ? 's' : ''}` : '<span class="muted">–</span>'}</td><td class="small">${st.pending ? `🪙 ${st.pending.coins || 0}${pendItems.length ? ' + ' + pendItems.length + ' item' + (pendItems.length === 1 ? '' : 's') : ''}` : ''}</td>
          <td style="white-space:nowrap"><button class="btn alt sm" data-bheal="${u}">Heal + to Cakelab</button> <button class="btn alt sm" data-bdel="${u}">Remove</button></td></tr>`; }).join('') || '<tr><td colspan="7" class="muted">No players yet.</td></tr>'}</tbody></table></div></div>
    <div class="msg" id="blMsg"></div>`;
  const fail = e => { $('blMsg').className = 'msg err'; $('blMsg').textContent = 'Not saved: ' + (e.code || e.message) + '. Check the bland block in the Realtime Database rules.'; };
  el.querySelectorAll('[data-openst]').forEach(a => a.onclick = e => { e.preventDefault(); if (typeof openStudent === 'function') openStudent(a.dataset.openst); });
  el.querySelectorAll('[data-grantitem]').forEach(b => b.onclick = async () => {
    const [u, itemId] = b.dataset.grantitem.split('|');
    const s = D && D.students.find(x => x.uid === u);
    const it = typeof ADV_BY !== 'undefined' ? ADV_BY[itemId] : null;
    if (!u || !itemId) return;
    b.disabled = true;
    try {
      const ref = DB.collection('users').doc(u);
      const snap = await ref.get();
      const remoteG = (snap.exists && snap.data() && snap.data().questing) || {};
      const curBag = [...new Set([...asArr(remoteG.bag), ...asArr(s && s.game && s.game.bag), itemId])];
      const now = Math.max(Date.now(), (remoteG.updatedAt || 0) + 1);
      await ref.update({
        'questing.bag': curBag,
        'questing.lastLoot': itemId,
        'questing.updatedAt': now
      });
      if (s && s.game) { s.game.bag = curBag; s.game.lastLoot = itemId; s.game.updatedAt = now; s.bag = curBag.length; }
      await RT.ref(`bland/state/${u}/inbox`).transaction(a => asArr(a).concat(`🎁 Restored missing boss item: ${it ? it.name : itemId} (check your Wardrobe!).`).slice(-5)).catch(() => {});
      drawBland(`Sent ${it ? it.name : itemId} to ${(BL.pubs[u] || {}).name || (s && s.name) || 'student'}.`);
    } catch (e) { fail(e); b.disabled = false; }
  });
  progressWire(el, fail);
  const onStaging = /^staging--|^deploy-preview-|^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/i.test(location.hostname || '');
  $('blRun').onclick = async () => {
    if (onStaging) { drawBland('Night runs are paused on local/staging previews (shared database with live) so live students\' nights always run on live.'); return; }
    try { const r = await BL.runNightIfDue(false); await BL.load(); drawBland(r ? `Night run for ${Object.keys(r.states).length} players.` : 'Someone else ran it just now.'); } catch (e) { fail(e); }
  };
  $('blReset').onclick = async () => { if (!confirm('Reset Breadventure Land for everyone? Bosses, chapter, positions, fog and banked moves all start again. Coins and items already collected stay.')) return;
    try { const upd = { world: BL.newWorld() }; Object.entries(BL.states).forEach(([u, st]) => { if (!st || !st.at) return; upd['state/' + u] = Object.assign(BL.newState((BL.pubs[u] || {}).hp || 15), { bonus: st.bonus || null, pending: st.pending || null, rev: ((st && st.rev) || 0) + 1 }); });
      await RT.ref('bland').update(upd); await BL.load(); drawBland('The world has been reset.'); } catch (e) { fail(e); } };
  grantWire(el, fail);
  if ($('chDrop')) $('chDrop').onclick = async () => { try { const made = await BL.dropChests(1, $('chKind').value || undefined); await BL.load(); drawBland(made.length ? `Dropped a ${(BL.CHESTS[BL.world.chests[made[0]].t] || {}).name.toLowerCase()} at ${placeName(made[0])}.` : 'No free square for a chest.'); } catch (e) { fail(e); } };
  el.querySelectorAll('[data-chdel]').forEach(b => b.onclick = async () => { try { await RT.ref('bland/world/chests/' + b.dataset.chdel).remove(); await BL.load(); drawBland('Chest removed.'); } catch (e) { fail(e); } });
  el.querySelectorAll('[data-bheal]').forEach(b => b.onclick = async () => { const u = b.dataset.bheal, cur = BL.states[u] || {};
    const upd = { at: BL.HOME, camp: null, health: (BL.pubs[u] || {}).hp || 15, rev: (cur.rev || 0) + 1 };
    if (cur.camp && cur.camp.day === (BL.world && BL.world.day) && (cur.camp.n || 0) > 0) {
      const bn = Math.max(0, cur.camp.bn || 0), reg = Math.max(0, (cur.camp.n || 0) - bn);
      if (reg) upd.moves = Math.min(10, (cur.moves || 0) + reg);
      if (bn) upd.bonus = (cur.bonus || 0) + bn;
    }
    try { await RT.ref('bland/state/' + u).update(upd); await BL.load(); drawBland('Sent to the Cakelab with full Health.'); } catch (e) { fail(e); } });
  el.querySelectorAll('[data-bdel]').forEach(b => b.onclick = async () => { const u = b.dataset.bdel; if (!confirm('Remove this player from Breadventure Land? They start again in the Cakelab next time they open the map.')) return;
    try { await Promise.all([RT.ref('bland/state/' + u).remove(), RT.ref('bland/pub/' + u).remove(), RT.ref('bland/exp/' + u).remove().catch(() => {})]); delete BL_EXP_DATA[u]; await BL.load(); drawBland('Player removed.'); } catch (e) { fail(e); } });
}

