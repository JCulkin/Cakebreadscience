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

/* ---------- Leaderboards ---------- */
function drawBoards() {
  const rows = Object.entries(D.board).map(([uid, x]) => Object.assign({ uid }, x)).sort((a, b) => (b.xp || 0) - (a.xp || 0));
  rows.forEach(r => { r.l7 = QE.boardLast7(r); });
  const leg = [['B', 'Biology', 'Syringe of Plot Armour'], ['C', 'Chemistry', "The Philosopher's Pebble"], ['P', 'Physics', 'Definitely-Not-Uranium Dodgeball']].map(([k, s, item]) => {
    const best = rows.filter(r => !r.hide && r.l7[k]).sort((a, b) => b.l7[k] - a.l7[k])[0]; return `<tr><td>${s}</td><td class="small muted">${item}</td><td>${best ? `<b>${esc(best.name)}</b> (${best.l7[k]} right)` : '<span class="muted">nobody yet</span>'}</td></tr>`; }).join('');
  const prevBoard = $('gb') && $('gb').value;
  const boards = Object.keys(D.games).sort();
  $('p-boards').innerHTML = `${D.rtOk ? '' : '<div class="card" style="border-color:var(--bad)">Couldn\'t read the Realtime Database.</div>'}
    <div class="card"><h2>Main Character items · last 7 days</h2><table>${leg}</table></div>
    <div class="card"><h2>Breadventure Land board</h2><div class="wrapx"><table><thead><tr><th>Name on the board</th><th class="n">XP</th><th class="n">Points secured</th><th class="n">Last 7 days B / C / P</th><th>Last saved</th><th></th></tr></thead><tbody>
      ${rows.map(r => `<tr><td><b>${esc(r.name)}</b>${r.hide ? ' <span class="tag">hidden</span>' : ''}</td><td class="n">${r.xp || 0}</td><td class="n">${r.pts || 0}</td><td class="n">${r.l7.t ? `${r.l7.B} / ${r.l7.C} / ${r.l7.P}` : '–'}</td><td class="small">${ago(r.t)}</td><td><button class="btn alt sm" data-del="specQuizBoard/${r.uid}">Delete</button></td></tr>`).join('') || '<tr><td colspan="6" class="muted">Empty.</td></tr>'}</tbody></table></div></div>
    <div class="card"><h2>Game leaderboards</h2><div class="toolbar"><select id="gb">${boards.map(b => `<option value="${esc(b)}"${b === prevBoard ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select></div><div id="gbt"></div></div>
    <div class="msg" id="lbMsg"></div>`;
  const drawG = () => { const b = $('gb') && $('gb').value; if (!b) { $('gbt').innerHTML = '<p class="muted">No scores yet.</p>'; return; }
    const r = Object.entries(D.games[b] || {}).map(([uid, x]) => Object.assign({ uid }, x)).sort((a, c) => (c.score || 0) - (a.score || 0));
    $('gbt').innerHTML = `<table><thead><tr><th>#</th><th>Name</th><th class="n">Score</th><th>When</th><th></th></tr></thead><tbody>${r.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x.name)}</td><td class="n">${x.score}${x.extra ? ` <span class="small muted">${esc(x.extra)}</span>` : ''}</td><td class="small">${ago(x.t)}</td><td><button class="btn alt sm" data-del="gameScores/${esc(b)}/${esc(x.uid)}">Delete</button></td></tr>`).join('')}</tbody></table>`; };
  if ($('gb')) $('gb').onchange = drawG; drawG();
}
$('p-boards').addEventListener('click', async e => {
  const b = e.target.closest('[data-del]'); if (!b) return;
  if (!confirm('Delete this leaderboard row?')) return;
  try { await RT.ref(b.dataset.del).remove(); const p = b.dataset.del.split('/'); if (p[0] === 'specQuizBoard') delete D.board[p[1]]; else delete D.games[p[1]][p[2]]; drawBoards(); }
  catch (err) { $('lbMsg').className = 'msg err'; $('lbMsg').textContent = 'Not allowed: the Realtime Database rules need the admin line for ' + b.dataset.del.split('/')[0] + '.'; }
});

/* ---------- Breadventure Land (the shared world, bland.js) ---------- */
async function loadBland() {
  const el = $('p-bland');
  try { BL.init(RT, ME); await BL.load(); drawBland(); }
  catch (e) { el.innerHTML = `<div class="card" style="border-color:var(--bad)">Couldn't read Breadventure Land (${esc(e.code || e.message)}). Check the Realtime Database rules include the <code>bland</code> block.</div>`; }
}
const placeName = k => { const P = BL.PLACES[k]; if (P) return P.name; const [c, r] = BL.unkey(k); const L = BL.LAND[BL.T_AT(c, r)]; return L ? L.name : k; };
/* extra moves (17 Nov): the teacher gives (or takes back) moves to one student, a year group or everyone. They go into
   bland/state/{uid}/bonus: no cap, kept until used, spent after the normal moves. A student who hasn't opened the map yet
   gets them waiting (the state holds only bonus + inbox until they join). The student sees a toast next time they open the map. */
function grantRows() {
  const admins = window.ADMIN_EMAILS || [];
  const list = (D ? D.students : []).filter(s => !admins.includes(s.email)).map(s => ({ s, st: BL.states[s.uid] || null }));
  Object.keys(BL.states).forEach(u => { if (!list.some(x => x.s.uid === u)) list.push({ s: { uid: u, name: (BL.pubs[u] || {}).name || u, year: 0 }, st: BL.states[u] }); });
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
        if (n > 0) await RT.ref(`bland/state/${u}/inbox`).transaction(a => (a || []).concat(`🎁 Your teacher gave you ${n} extra move${n === 1 ? '' : 's'} on Breadventure Land. They're yours until you use them.`).slice(-5));
      }
      await BL.load(); drawBland(`${n > 0 ? 'Gave' : 'Took back'} ${Math.abs(n)} extra move${Math.abs(n) === 1 ? '' : 's'} ${n > 0 ? 'to' : 'from'} ${who.length} student${who.length === 1 ? '' : 's'}.`);
    } catch (e) { fail(e); $('gGo').disabled = false; }
  };
}
/* treasure chests (17 Nov): bland/world/chests/{k} = { t, d, m }; the night tops them up; the first player there opens one */
function chestCard(w) {
  const ch = Object.entries(w.chests || {}), now = BL.dayNum(BL.TODAY), finds = (w.finds || []).slice().reverse();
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
    <p class="small muted">Everyone moves through the chapters in their own world. A boss only falls for the students standing on it when it goes down. When this went in (12 Dec), only students who already held all three key pieces kept their bosses; everyone else went back to Chapter 1. Tick a boss to give a student the kill (it then shows as fallen for them); untick to bring it back for them. The chapter follows the bosses: 3 key bosses = Chapter 2, plus the 3 Chapter 2 bosses = Chapter 3.</p>
    <div class="wrapx"><table><thead><tr><th>Student</th><th class="n">Chapter</th><th class="n" title="Underworld mine lift unlocked" style="font-size:11px">⛏️ Under</th>${bosses.map(([, P]) => `<th class="n" title="${esc(P.name)}" style="font-size:11px">${short(P.name)}</th>`).join('')}<th></th></tr></thead><tbody>
    ${players.map(({ u, st, p, s }) => `<tr data-prog="${u}"><td><b>${esc(p.name || '?')}</b><div class="small muted">${esc(s ? s.name : u)}</div></td><td class="n"><b>${BL.chapterOf(st)}</b></td>
      <td class="n"><input type="checkbox" data-punder="${u}" ${st.under ? 'checked' : ''} title="Underworld lift unlocked"></td>
      ${bosses.map(([k]) => `<td class="n"><input type="checkbox" data-pk="${k}" ${BL.hasBeat(st, k) ? 'checked' : ''}></td>`).join('')}
      <td style="white-space:nowrap"><button class="btn alt sm" data-psave="${u}">Save</button> <button class="btn alt sm" data-preset="${u}" title="Clear every boss kill: back to Chapter 1">Chapter 1</button></td></tr>`).join('') || `<tr><td colspan="${bosses.length + 4}" class="muted">No players yet.</td></tr>`}</tbody></table></div></div>`;
}
function progressWire(el, fail) {
  const save = async (u, ticked, under) => {
    const cur = BL.states[u] || {}, today = BL.dayNum(BL.TODAY), old = BL.beatOf(cur), beat = { _v: 1 };
    ticked.forEach(k => { beat[k] = old[k] != null && BL.hasBeat(cur, k) ? old[k] : today; });
    const ch = BL.chapterOf({ beat, chapter: 1 });
    const upd = { beat, chapter: ch, camp: null, rev: (cur.rev || 0) + 1 };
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
    try { const ch = await save(u, ticked, under); drawBland(`${esc((BL.pubs[u] || {}).name || 'Student')}: saved (Chapter ${ch}${under ? ', Underworld open' : ''}).`); } catch (e) { fail(e); } });
  el.querySelectorAll('[data-preset]').forEach(b => b.onclick = async () => { const u = b.dataset.preset;
    if (!confirm('Send this student back to Chapter 1? Every boss comes back for them (coins and items they already have stay).')) return;
    try { await save(u, []); drawBland(`${esc((BL.pubs[u] || {}).name || 'Student')} is back in chapter 1.`); } catch (e) { fail(e); } });
}
function drawBland(msg) {
  const el = $('p-bland'), w = BL.world;
  if (!w) { el.innerHTML = '<div class="card"><h2>Breadventure Land</h2><p class="muted">Nobody has opened it yet. The world is created the first time a signed-in student opens the map.</p></div>'; return; }
  const due = w.day < BL.TODAY;
  const players = Object.entries(BL.states).filter(([, st]) => st && st.at).map(([u, st]) => ({ u, st, p: BL.pubs[u] || {}, s: D && D.students.find(x => x.uid === u) }));
  const bosses = Object.entries(BL.PLACES).filter(([, P]) => P.type === 'boss');
  el.innerHTML = `${msg ? `<div class="msg ok" style="margin-bottom:10px">${msg}</div>` : ''}
    <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:#fffaf0">
      <div><b>🌳 Quest Progress Tree &amp; Floating Side Quests</b><div class="small muted">Visual map of every main quest by prerequisite + floating side-quest bubbles — click any node or bubble to see which students completed it.</div></div>
      <a class="btn" href="/admin/quest-tree.html">Open Quest Tree →</a>
    </div>
    <div class="kpis"><div class="kpi"><div class="big">${[1, 2, 3].map(c => players.filter(x => BL.chapterOf(x.st) === c).length).join(' · ')}</div><small>players in chapter 1 · 2 · 3 (everyone has their own world)</small></div>
      <div class="kpi"><div class="big">${BL.dayNum(w.day) - BL.dayNum(w.started || w.day) + 1}</div><small>day · last night run ${esc(w.day)}</small></div>
      <div class="kpi"><div class="big">${players.length}</div><small>players · ${players.filter(x => x.st.camp && x.st.camp.day === w.day).length} camped at a boss for tonight</small></div>
      <div class="kpi"><div class="big" style="${due ? 'color:var(--bad)' : ''}">${due ? 'Due' : 'Done'}</div><small>tonight's night ${due ? 'runs when the next player opens the map' : 'has run'}</small></div></div>
    <div class="cols">
      <div class="card"><h2>Bosses</h2><p class="small muted">Health is the shared fight in progress (minimum 1 — use <i>Each student's progress</i> below to mark a boss beaten for a student). When a boss falls, only the students standing on it get the kill; it is then back at full health for everyone else.</p><table><thead><tr><th>Boss</th><th class="n">Health</th><th class="n">Tonight</th><th class="n">Beaten by</th><th>Set health</th></tr></thead><tbody>
        ${bosses.map(([k, P]) => { const nCamp = players.filter(x => x.st.camp && x.st.camp.day === w.day && x.st.camp.k === k && x.st.at === k).length;
          return `<tr><td><b>${esc(P.name)}</b><div class="small muted">${P.starter ? 'Starter · comes back after 2 days' : P.deep ? 'Underworld' : P.ch === 2 ? 'Chapter 2' : 'Chapter 1 · key piece'}${P.tier && !P.starter ? ' · ' + P.tier : ''}</div></td><td class="n">${BL.bossNow(w)[k]} / ${P.max}</td><td class="n">${nCamp ? `<span class="tag green">⛺ ${nCamp}</span>` : '<span class="muted">–</span>'}</td><td class="n">${players.filter(x => BL.hasBeat(x.st, k)).length}</td>
          <td><input type="number" min="1" max="${P.max}" value="${BL.bossNow(w)[k]}" data-bhp="${k}" style="width:80px;font:inherit;padding:3px 6px;border:2px solid var(--ink)"> <button class="btn alt sm" data-bset="${k}">Save</button></td></tr>`; }).join('')}</tbody></table></div>
      <div class="card"><h2>World</h2>
        <p style="margin-top:10px"><button class="btn sm" id="blRun" ${due ? '' : 'disabled'}>🌙 Run tonight's night now</button> <span class="small muted">${due ? 'Runs tonight\'s boss fights and gives everyone their new moves, as if a student had opened the map.' : 'Already run today. It runs again after midnight.'}</span></p>
        ${(w.log || []).length ? `<h3>What's happened</h3><ul style="margin-left:18px">${w.log.slice(-8).map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}
        <h3>Danger</h3><button class="btn warn sm" id="blReset">Reset the whole world</button> <span class="small muted">Bosses back to full, chapter 1, every player back to the Cakelab with 6 moves.</span></div>
    </div>
    ${grantCard()}
    ${progressCard(players, bosses)}
    ${chestCard(w)}
    <div class="card"><h2>Players</h2><div class="wrapx"><table><thead><tr><th>Player</th><th>Where</th><th class="n">Health</th><th class="n">Moves</th><th>Camped for tonight</th><th>Waiting to collect</th><th></th></tr></thead><tbody>
      ${players.map(({ u, st, p, s }) => { const camp = st.camp && st.camp.day === w.day && BL.PLACES[st.camp.k];
        return `<tr><td><b>${esc(p.name || '?')}</b> <span class="tag">Ch.${BL.chapterOf(st)}</span>${st.under ? ' <span class="tag" title="Underworld lift unlocked">⛏️</span>' : ''}<div class="small muted">${esc(s ? s.name : u)}</div></td><td>${esc(placeName(st.at || BL.HOME))}${BL.isUnder(st.at || BL.HOME) ? ' <span class="small muted">(Underworld)</span>' : ''}</td><td class="n">${st.health ?? '–'} / ${p.hp ?? '–'}</td><td class="n">${st.moves ?? 0}${st.bonus ? ` <span class="tag green" title="extra moves from you, kept until used">+${st.bonus}</span>` : ''}</td>
          <td class="small">${camp ? `⛺ ${esc(camp.name)} · ${st.camp.n} attack${st.camp.n > 1 ? 's' : ''}` : '<span class="muted">–</span>'}</td><td class="small">${st.pending ? `🪙 ${st.pending.coins || 0}${(st.pending.items || []).length ? ' + ' + st.pending.items.length + ' item' : ''}` : ''}</td>
          <td style="white-space:nowrap"><button class="btn alt sm" data-bheal="${u}">Heal + to Cakelab</button> <button class="btn alt sm" data-bdel="${u}">Remove</button></td></tr>`; }).join('') || '<tr><td colspan="7" class="muted">No players yet.</td></tr>'}</tbody></table></div></div>
    <div class="msg" id="blMsg"></div>`;
  const fail = e => { $('blMsg').className = 'msg err'; $('blMsg').textContent = 'Not saved: ' + (e.code || e.message) + '. Check the bland block in the Realtime Database rules.'; };
  el.querySelectorAll('[data-bset]').forEach(b => b.onclick = async () => { const k = b.dataset.bset, v = Math.max(1, Math.min(BL.PLACES[k].max, +el.querySelector(`[data-bhp="${k}"]`).value || 1));
    try { await RT.ref('bland/world/boss/' + k).set(v); await BL.load(); drawBland(`${BL.PLACES[k].name}: health set to ${v}.`); } catch (e) { fail(e); } });
  progressWire(el, fail);
  const onStaging = /^staging--|^deploy-preview-|^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/i.test(location.hostname || '');
  $('blRun').onclick = async () => {
    if (onStaging) { drawBland('Night runs are paused on local/staging previews (shared database with live) so live students\' nights always run on live.'); return; }
    try { const r = await BL.runNightIfDue(false); await BL.load(); drawBland(r ? `Night run for ${Object.keys(r.states).length} players.` : 'Someone else ran it just now.'); } catch (e) { fail(e); }
  };
  $('blReset').onclick = async () => { if (!confirm('Reset Breadventure Land for everyone? Bosses, chapter, positions, fog and banked moves all start again. Coins and items already collected stay.')) return;
    try { const upd = { world: BL.newWorld() }; Object.entries(BL.states).forEach(([u, st]) => { upd['state/' + u] = Object.assign(BL.newState((BL.pubs[u] || {}).hp || 15), { pending: st.pending || null, rev: ((st && st.rev) || 0) + 1 }); });
      await RT.ref('bland').update(upd); await BL.load(); drawBland('The world has been reset.'); } catch (e) { fail(e); } };
  grantWire(el, fail);
  if ($('chDrop')) $('chDrop').onclick = async () => { try { const made = await BL.dropChests(1, $('chKind').value || undefined); await BL.load(); drawBland(made.length ? `Dropped a ${(BL.CHESTS[BL.world.chests[made[0]].t] || {}).name.toLowerCase()} at ${placeName(made[0])}.` : 'No free square for a chest.'); } catch (e) { fail(e); } };
  el.querySelectorAll('[data-chdel]').forEach(b => b.onclick = async () => { try { await RT.ref('bland/world/chests/' + b.dataset.chdel).remove(); await BL.load(); drawBland('Chest removed.'); } catch (e) { fail(e); } });
  el.querySelectorAll('[data-bheal]').forEach(b => b.onclick = async () => { const u = b.dataset.bheal, cur = BL.states[u] || {}; try { await RT.ref('bland/state/' + u).update({ at: BL.HOME, camp: null, health: (BL.pubs[u] || {}).hp || 15, rev: (cur.rev || 0) + 1 }); await BL.load(); drawBland('Sent to the Cakelab with full Health.'); } catch (e) { fail(e); } });
  el.querySelectorAll('[data-bdel]').forEach(b => b.onclick = async () => { const u = b.dataset.bdel; if (!confirm('Remove this player from Breadventure Land? They start again in the Cakelab next time they open the map.')) return;
    try { await RT.ref('bland/state/' + u).remove(); await RT.ref('bland/pub/' + u).remove(); await BL.load(); drawBland('Player removed.'); } catch (e) { fail(e); } });
}

