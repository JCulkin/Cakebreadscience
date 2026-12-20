/* Cakebread Science — Admin Teaching tab (covered topics, set work & spaced homework) */
/* ---------- Teaching (17 Nov 2026): what each year has been taught, and work set for a year (js/school.js) ---------- */
const TCH = { y: 10, workYr: '', data: null, form: false, prefill: null, mergeId: null, showArch: false, overdueOnly: false, err: '', radar: { grp: '10', days: 14, subj: '', showConf: true } };
async function loadTeach() {
  try { TCH.data = await CBSSchool.load(RT); TCH.err = ''; } catch (e) { TCH.data = { taught: {}, assign: {} }; TCH.err = e.code || e.message; }
  /* practise work set before 18 Nov has no pts/need, which the students' "To do !" check needs: add them once */
  const fix = {}; Object.entries(TCH.data.assign).forEach(([id, a]) => { if (a && a.type !== 'test' && (!a.pts || !a.need)) { const x = CBSSchool.practiseNeed(a); fix[id + '/pts'] = x.pts; fix[id + '/need'] = x.need; Object.assign(a, x); } });
  /* 20 Nov: the Single Award size of each piece of work (needSA for practise, nSA for tests; /js/school.js), added once */
  Object.entries(TCH.data.assign).forEach(([id, a]) => { if (!a) return;
    if (a.type === 'test') { if (!('nSA' in a) && a.qids) { a.nSA = CBSSchool.testSA(a); if (a.nSA != null) fix[id + '/nSA'] = a.nSA; } }
    else if (!('needSA' in a)) { const x = CBSSchool.practiseNeed(a); if ('needSA' in x) { a.needSA = x.needSA; fix[id + '/needSA'] = x.needSA; } } });
  if (Object.keys(fix).length) RT.ref('school/assign').update(fix).catch(e => console.warn('pts backfill', e));
  computeHomework();
  drawStudents();
  drawTeach();
  if (openUid && $('drawer').classList.contains('on')) openStudent(openUid);
}
function teachBar(y) {
  const yCnt = n => D.students.filter(s => s.year === n).length;
  const ks3n = yCnt(8) + yCnt(9);
  const ks4n = yCnt(10) + yCnt(11);
  const noYr = D.students.filter(s => !s.year).length;
  return `<div class="tbar"><div class="tbar-row">
    <div class="ks-grp">
      <button class="ks-top${y === 'ks3' ? ' on' : ''}" data-ty="ks3">KS3 <span>(${ks3n})</span></button>
      <div class="ks-sub">
        <button class="${y === 8 ? 'on' : ''}" data-ty="8">Y8 <span>(${yCnt(8)})</span></button>
        <button class="${y === 9 ? 'on' : ''}" data-ty="9">Y9 <span>(${yCnt(9)})</span></button>
      </div>
    </div>
    <div class="ks-grp">
      <button class="ks-top${y === 'ks4' ? ' on' : ''}" data-ty="ks4">KS4 <span>(${ks4n})</span></button>
      <div class="ks-sub">
        <button class="${y === 10 ? 'on' : ''}" data-ty="10">Y10 <span>(${yCnt(10)})</span></button>
        <button class="${y === 11 ? 'on' : ''}" data-ty="11">Y11 <span>(${yCnt(11)})</span></button>
      </div>
    </div>
    <div class="tbar-tools">
      <button class="btn ${y === 'all' ? '' : 'alt'} sm" data-ty="all">All years · taught</button>
      <button class="btn ${y === 'work' ? '' : 'alt'} sm" data-ty="work">All set work</button>
      <button class="btn ${y === 'pastpapers' ? '' : 'alt'} sm" data-ty="pastpapers" style="${y === 'pastpapers' ? '' : 'background:#dcfce7;color:#14532d'}">📄 Y11 Past Papers${typeof pendingPastPaperChecks === 'function' && pendingPastPaperChecks().count ? ` <span class="tag amber" style="margin-left:4px">${pendingPastPaperChecks().count}</span>` : ''}</button>
      <button class="btn ${y === 'radar' ? '' : 'alt'} sm" data-ty="radar" style="${y === 'radar' ? '' : 'background:#fef3c7;color:#111'}">🎯 Misconception Radar</button>
    </div>
  </div>${noYr ? `<p class="small muted tbar-note">${noYr} student${noYr === 1 ? ' hasn\'t' : 's haven\'t'} chosen a year, so they don't see work set by year: add them by name on a piece of work (✏️ Edit), or set their year in the Students tab.</p>` : ''}</div>`;
}

function drawTeachAll(msg) {
  const el = $('p-teach'), S = CBSSchool, d = TCH.data, YS = S.YEARS, T = d.taught;
  const on = (n, k) => !!(T['Y' + n] && T['Y' + n][k]);
  const subsBy = {}; Object.values(S.SUBS).forEach(sb => { (subsBy[sb.L] = subsBy[sb.L] || {}); (subsBy[sb.L][sb.topic] = subsBy[sb.L][sb.topic] || { name: sb.topicName, subs: [] }).subs.push(sb); });
  const all = Object.keys(S.SUBS), cnt = n => all.filter(k => on(n, k)).length;
  let rows = '';
  ['B', 'C', 'P'].forEach(L => {
    rows += `<tr class="tsc"><th colspan="${YS.length + 2}">${({ B: 'Biology', C: 'Chemistry', P: 'Physics' })[L]}</th></tr>`;
    Object.entries(subsBy[L]).forEach(([n, t]) => {
      rows += `<tr class="ttp"><td><b>${n}. ${esc(t.name)}</b></td>${YS.map(y => `<td class="c small muted">${t.subs.filter(sb => on(y, sb.key)).length}/${t.subs.length}</td>`).join('')}<td></td></tr>`;
      t.subs.forEach(sb => {
        const k = sb.key, n4 = YS.filter(y => on(y, k)).length;
        rows += `<tr><td class="tsn">${n}${sb.l} ${esc(sb.name)}</td>${YS.map(y => `<td class="c"><input type="checkbox" data-ty2="${y}" data-k="${k}"${on(y, k) ? ` checked title="Taught ${esc(T['Y' + y][k])}"` : ` title="Year ${y}: not taught yet"`}></td>`).join('')}
          <td class="c"><input type="checkbox" data-allk="${k}"${n4 === YS.length ? ' checked' : ''}${n4 && n4 < YS.length ? ' data-mixed="1"' : ''} title="Every year"></td></tr>`;
      });
    });
  });
  el.innerHTML = (TCH.err ? `<div class="card"><h2>Teaching isn't switched on yet</h2><p class="muted">Couldn't read <code>school</code> (${esc(TCH.err)}). Publish the new Realtime Database rule first.</p></div>` : '')
    + teachBar('all') + (msg ? `<div class="msg ${/^Could not/i.test(msg) ? 'err' : 'ok'}" style="margin-bottom:10px">${esc(msg)}</div>` : '')
    + `<div class="card"><h2>Taught in class · all years</h2><p class="small muted">Tick what each year has done in lessons; students see these as "Covered in class" on To do. The last column ticks or unticks a sub-topic for every year.</p>
      <div class="wrapx"><table class="tall"><thead><tr><th>Sub-topic</th>${YS.map(y => `<th class="c">Year ${y}<div class="small">${cnt(y)}/${all.length}</div></th>`).join('')}<th class="c">All</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
  el.querySelectorAll('[data-mixed]').forEach(c => c.indeterminate = true);
  el.querySelectorAll('[data-ty]').forEach(b => b.onclick = () => { TCH.y = ['all', 'work', 'radar', 'pastpapers', 'ks3', 'ks4'].includes(b.dataset.ty) ? b.dataset.ty : +b.dataset.ty; TCH.form = false; drawTeach(); });
  const keepScroll = f => async () => { const y0 = scrollY; await f(); scrollTo(0, y0); };
  el.querySelectorAll('[data-ty2]').forEach(c => c.onchange = keepScroll(async () => { const Y = 'Y' + c.dataset.ty2, k = c.dataset.k;
    try { if (c.checked) { await RT.ref(`school/taught/${Y}/${k}`).set(TODAY); (T[Y] = T[Y] || {})[k] = TODAY; } else { await RT.ref(`school/taught/${Y}/${k}`).remove(); if (T[Y]) delete T[Y][k]; } drawTeachAll(); }
    catch (e) { drawTeachAll('Could not save: ' + (e.code || e.message)); } }));
  el.querySelectorAll('[data-allk]').forEach(c => c.onchange = keepScroll(async () => { const k = c.dataset.allk, upd = {};
    YS.forEach(y => { upd[`Y${y}/${k}`] = c.checked ? ((T['Y' + y] || {})[k] || TODAY) : null; });
    try { await RT.ref('school/taught').update(upd); YS.forEach(y => { const Y = 'Y' + y; if (c.checked) { T[Y] = T[Y] || {}; if (!T[Y][k]) T[Y][k] = TODAY; } else if (T[Y]) delete T[Y][k]; }); drawTeachAll(); }
    catch (e) { drawTeachAll('Could not save: ' + (e.code || e.message)); } }));
}
function drawTeach(msg) {
  if (TCH.y === 'pastpapers' && typeof drawTeachPastPapers === 'function') return drawTeachPastPapers(msg);
  if (TCH.y === 'radar' && TCH.data) return drawTeachRadar();
  if (TCH.y === 'all' && TCH.data) return drawTeachAll(msg);
  const el = $('p-teach'), S = CBSSchool, KS = (TCH.y === 'ks3' || TCH.y === 'ks4') ? TCH.y : '', ALLW = TCH.y === 'work' || !!KS, y = ALLW ? 0 : TCH.y, Y = 'Y' + y, d = TCH.data;
  if (!d) { el.innerHTML = '<div class="empty">Loading…</div>'; return; }
  const taught = d.taught[Y] || {};
  const KIDS = D.students, whoOf = a => S.audience(a, KIDS);   // everyone with an account (a student who has only signed in once can be picked by name)
  const subsBy = {}; Object.values(S.SUBS).forEach(sb => { (subsBy[sb.L] = subsBy[sb.L] || {}); (subsBy[sb.L][sb.topic] = subsBy[sb.L][sb.topic] || { name: sb.topicName, subs: [] }).subs.push(sb); });
  const nT = Object.keys(taught).filter(k => S.SUBS[k]).length, nAll = Object.keys(S.SUBS).length;
  const tree = (mode, picked) => ['B', 'C', 'P'].map(L => `<div class="tsci"><h3>${({ B: 'Biology', C: 'Chemistry', P: 'Physics' })[L]}</h3>${Object.entries(subsBy[L]).map(([n, t]) => `<div class="ttop"><b>${n}. ${esc(t.name)}</b>${t.subs.map(sb => {
      const on = mode === 'taught' ? !!taught[sb.key] : !!(picked && picked.includes(sb.key));
      return `<label class="tsub"><input type="checkbox" ${mode === 'taught' ? `data-taught="${sb.key}"` : `data-pick="${sb.key}"`}${on ? ' checked' : ''}> ${n}${sb.l} ${esc(sb.name)}${on ? ` <span class="small muted">${esc(taught[sb.key])}</span>` : ''}</label>`; }).join('')}</div>`).join('')}</div>`).join('');
  /* Filter assignments by Year, KS3 (Y8-9), KS4 (Y10-11), or All set work (+ optional workYr filter) */
  const workScope = KS || (TCH.y === 'work' ? TCH.workYr : '');
  const matchesAssign = a => {
    if (!ALLW) return (a.years && a.years[Y]) || whoOf(a).some(s => s.year === y);
    if (!workScope) return true;
    const ys = workScope === 'ks3' ? [8, 9] : workScope === 'ks4' ? [10, 11] : [+workScope];
    return ys.some(yr => (a.years && a.years['Y' + yr]) || whoOf(a).some(s => s.year === yr));
  };
  const list = Object.entries(d.assign).filter(([, a]) => a && (TCH.showArch || !a.archived) && matchesAssign(a))
    .map(([id, a]) => Object.assign({ id }, a)).sort((a, b) => (b.set || '').localeCompare(a.set || '') || (b.t || 0) - (a.t || 0));
  const forTxt = a => { const ys = Object.keys(a.years || {}).filter(k => a.years[k]).map(k => 'Year ' + k.slice(1)), named = Object.keys(a.students || {}).filter(u => a.students[u]);
    const nm = named.map(u => { const s = D.students.find(x => x.uid === u); return s ? s.name : 'a student'; });
    return [...ys, ...(nm.length ? [nm.length > 3 ? nm.length + ' named students' : nm.join(', ')] : [])].join(' + ') || 'nobody'; };
  const nameCell = (s, a) => `<td class="sname">${esc(s.name)}${!(s.year && a.years && a.years['Y' + s.year]) ? ' <span class="tag" title="Added by name">named</span>' : ''}${!s.year ? ' <span class="small muted">(no year)</span>' : ''}</td>`;
  const fmt = x => x ? new Date(x + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : '';
  const dueBadge = (a, done, total) => {
    if (a.archived || !total) return '';
    const left = total - done;
    if (!left) return ' <span class="tag green">all done ✓</span>';
    return a.due && a.due < TODAY ? ` <span class="tag red">overdue · ${left} left</span>` : ` <span class="tag amber">${left} left</span>`;
  };
  /* outstanding homework summary across active (non-archived) work in this view */
  const activeList = list.filter(a => !a.archived);
  const byStu = new Map();
  const scopeYs = workScope ? (workScope === 'ks3' ? [8, 9] : workScope === 'ks4' ? [10, 11] : [+workScope]) : null;
  activeList.forEach(a => {
    const overdue = !!(a.due && a.due < TODAY);
    whoOf(a).forEach(s => {
      if (!ALLW && s.year !== y && (s.year || !(a.students && a.students[s.uid]))) return;
      if (ALLW && scopeYs && s.year && !scopeYs.includes(s.year)) return;
      let item = null;
      if (S.isTest(a)) {
        const r = S.testOf(s.raw, a, s.course || '');
        if (r.state !== 'done') item = { a, test: true, label: r.state === 'started' ? `${r.answered}/${r.n} answered` : 'not started', overdue };
      } else if (S.isSpaced(a)) {
        const r = S.spacedOf(s.raw, a, TODAY);
        if (r.state !== 'done') item = { a, spaced: true, label: r.daysDone ? `Day ${r.daysDone}/${r.daysNeed}${r.doneToday ? ' (done today)' : ''}` : `0/${r.daysNeed} days`, overdue };
      } else {
        const p = S.progress(s.prog, a, s.course || '');
        if (!p.done) item = { a, test: false, label: `${p.got}/${p.target}`, overdue };
      }
      if (item) {
        const entry = byStu.get(s.uid) || { s, items: [], overdue: 0 };
        entry.items.push(item);
        if (overdue) entry.overdue++;
        byStu.set(s.uid, entry);
      }
    });
  });
  const outAll = [...byStu.values()].sort((a, b) => b.overdue - a.overdue || b.items.length - a.items.length || a.s.name.localeCompare(b.s.name));
  const outOver = outAll.filter(x => x.overdue > 0);
  const outShown = TCH.overdueOnly && outOver.length ? outOver : outAll;
  const hwSummary = !activeList.length ? ''
    : !outAll.length ? `<div class="card" style="border-color:var(--s)"><h2 style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:4px">Outstanding homework <span class="tag green">All caught up ✓</span></h2><p class="small muted">Everyone has finished the ${activeList.length} active piece${activeList.length === 1 ? '' : 's'} of work${ALLW ? '' : ' for Year ' + y}.</p></div>`
    : `<div class="card" style="border-color:${outOver.length ? 'var(--bad)' : '#eab308'}"><h2 style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">Outstanding homework <span class="tag">${outAll.length} student${outAll.length === 1 ? '' : 's'}</span>${outOver.length ? ` <span class="tag red">${outOver.length} overdue</span>` : ''}${outOver.length && outOver.length < outAll.length ? `<label class="small" style="margin-left:auto;font-family:Barlow,Arial,sans-serif;font-weight:600;text-transform:none"><input type="checkbox" id="tOverOnly"${TCH.overdueOnly ? ' checked' : ''}> Overdue only (${outOver.length})</label>` : ''}</h2>
        <div class="wrapx"><table><thead><tr><th>Student</th><th>Status</th><th>What's left</th><th>Last on</th></tr></thead><tbody>${outShown.map(({ s, items, overdue }) => {
          const rest = items.length - overdue;
          const badge = (overdue ? `<span class="tag red">${overdue} overdue</span>` : '') + (overdue && rest ? ' ' : '') + (rest ? `<span class="tag amber">${overdue ? '+' : ''}${rest} open</span>` : '');
          const pieces = items.map(it => `<div class="small"><b>${esc(it.a.title || 'Work')}</b> <span class="muted">(${esc(it.label)}${it.a.due ? ` · <span${it.overdue ? ' style="color:var(--bad);font-weight:700"' : ''}>due ${fmt(it.a.due)}</span>` : ''})</span></div>`).join('');
          return `<tr class="click${overdue ? ' overdue' : ''}" data-uid="${s.uid}"><td class="sname"><b>${esc(s.name)}</b>${ALLW && s.year ? ` <span class="tag">Y${s.year}</span>` : ''}${s.course === 'SA' ? ' <span class="small muted">(Single)</span>' : ''}</td><td style="white-space:nowrap">${badge}</td><td>${pieces}</td><td class="small" style="white-space:nowrap">${ago(s.last)}</td></tr>`;
        }).join('')}</tbody></table></div></div>`;
  const mergeCands = a => {
    const words = new Set((a.title || '').toLowerCase().match(/[a-z]{3,}/g) || []);
    return Object.entries(d.assign).filter(([id, x]) => id !== a.id && x && !S.isTest(x))
      .map(([id, x]) => {
        const w2 = (x.title || '').toLowerCase().match(/[a-z]{3,}/g) || [];
        const overlap = w2.filter(w => words.has(w)).length;
        return Object.assign({ id, _overlap: overlap }, x);
      })
      .sort((x, z) => (!!x.archived - !!z.archived) || (z._overlap - x._overlap) || (z.set || '').localeCompare(x.set || ''));
  };
  const mergeBox = a => {
    if (TCH.mergeId !== a.id) return '';
    const cands = mergeCands(a);
    if (!cands.length) return '';
    return `<div class="merge-box" id="mBox">
      <label for="mTarget">Merge another homework into this one:</label>
      <select id="mTarget">${cands.map(c => `<option value="${esc(c.id)}">${esc(c.title || 'Untitled')} — ${esc(forTxt(c))}${c.set ? ' · set ' + fmt(c.set) : ''}${c.archived ? ' (archived)' : ''}</option>`).join('')}</select>
      <label for="mTitle">Combined title:</label>
      <input id="mTitle" maxlength="80" value="${esc(a.title || '')}">
      <p class="small muted" style="margin-bottom:8px">Combines topics, years/students, and all completed student days into one homework, then removes the second one.</p>
      <div class="acts" style="margin:0"><button class="btn sm" id="mGo">Merge into one</button><button class="btn alt sm" id="mCancel">Cancel</button></div>
      <div class="msg err" id="mMsg"></div>
    </div>`;
  };
  const sCard = a => { const kids = whoOf(a), rows = kids.map(s => ({ s, r: S.spacedOf(s.raw, a, TODAY) }));
    const order = { done: 0, started: 1, todo: 2 }; rows.sort((x, z) => order[x.r.state] - order[z.r.state] || z.r.daysDone - x.r.daysDone || x.s.name.localeCompare(z.s.name));
    const done = rows.filter(x => x.r.state === 'done').length, isOver = !a.archived && !!(a.due && a.due < TODAY);
    const dNeed = Math.max(1, +a.days || 2), qDay = Math.max(5, +a.qPerDay || 10);
    const canMerge = mergeCands(a).length > 0;
    return `<div class="card"><h2 style="display:flex;gap:8px;align-items:baseline;flex-wrap:wrap">${esc(a.title || 'Spaced homework')} <span class="tag" style="background:#dbeafe;border-color:#93c5fd;color:#1e40af">${dNeed}-day mission</span>${a.archived ? ' <span class="tag">archived</span>' : ''}${dueBadge(a, done, kids.length)}<span class="small muted" style="text-transform:none;font-family:Barlow,Arial,sans-serif;font-weight:600">set ${fmt(a.set)}${a.due ? ' · due ' + fmt(a.due) : ''} · for ${esc(forTxt(a))}</span></h2>
      <p class="small">${(a.items || []).map(k => esc(S.label(k))).join(' · ')}</p>${a.note ? `<p class="small muted">${esc(a.note)}</p>` : ''}
      <p class="small" style="margin:6px 0"><b>${done} of ${kids.length}</b> students done (1 mission of ${qDay} questions on ${dNeed} different days).</p>
      ${rows.length ? `<div class="wrapx"><table>${rows.map(({ s, r }) => {
        const sc = r.scores.map((x, idx) => `D${idx + 1}: ${x.right}/${x.n}`).join(' · ');
        return `<tr class="click${r.state !== 'done' && isOver ? ' overdue' : ''}" data-uid="${s.uid}">${nameCell(s, a)}<td style="width:40%"><div class="bar"><i class="${r.state === 'done' ? 's' : 'l'}" style="width:${Math.min(100, r.daysDone / r.daysNeed * 100)}%"></i></div></td><td class="n">${r.daysDone}/${r.daysNeed} days${r.state === 'done' ? ' ✓' : ''}${sc ? `<div class="small muted">${esc(sc)}</div>` : ''}</td><td class="small">${r.lastAt ? ago(r.lastAt) : ago(s.last)}</td></tr>`;
      }).join('')}</table></div>` : `<p class="muted small">Nobody can see this yet: no student is in its years, and nobody is added by name.</p>`}
      <div class="acts"><button class="btn alt sm" data-aedit="${a.id}">✏️ Edit</button>${canMerge ? `<button class="btn alt sm" data-amerge="${a.id}">⇄ Merge</button>` : ''}<button class="btn alt sm" data-arch="${a.id}">${a.archived ? 'Unarchive' : 'Archive'}</button><button class="btn warn sm" data-adel="${a.id}">Delete</button></div>${mergeBox(a)}</div>`; };
  const aCard = a => { if (S.isTest(a)) return tCard(a); if (S.isSpaced(a)) return sCard(a); const kids = whoOf(a); const rows = kids.map(s => ({ s, p: S.progress(s.prog, a, s.course || '') })).sort((x, z) => z.p.got - x.p.got);
    const done = rows.filter(r => r.p.done).length, isOver = !a.archived && !!(a.due && a.due < TODAY);
    const canMerge = mergeCands(a).length > 0;
    return `<div class="card"><h2 style="display:flex;gap:8px;align-items:baseline;flex-wrap:wrap">${esc(a.title || 'Work set')}${a.archived ? ' <span class="tag">archived</span>' : ''}${dueBadge(a, done, kids.length)}<span class="small muted" style="text-transform:none;font-family:Barlow,Arial,sans-serif;font-weight:600">set ${fmt(a.set)}${a.due ? ' · due ' + fmt(a.due) : ''} · for ${esc(forTxt(a))}</span></h2>
      <p class="small">${(a.items || []).map(k => esc(S.label(k))).join(' · ')}</p>${a.note ? `<p class="small muted">${esc(a.note)}</p>` : ''}
      <p class="small" style="margin:6px 0"><b>${done} of ${kids.length}</b> students done (${a.target || 10} questions right since it was set${rows.some(r => r.s.course === 'SA') ? `; ${rows.find(r => r.s.course === 'SA').p.target} for Single Award` : ''}).</p>
      ${rows.length ? `<div class="wrapx"><table>${rows.map(({ s, p }) => `<tr class="click${!p.done && isOver ? ' overdue' : ''}" data-uid="${s.uid}">${nameCell(s, a)}<td style="width:45%"><div class="bar"><i class="${p.done ? 's' : 'l'}" style="width:${p.got / p.target * 100}%"></i></div></td><td class="n">${p.got}/${p.target}${p.done ? ' ✓' : ''}</td><td class="small">${ago(s.last)}</td></tr>`).join('')}</table></div>` : `<p class="muted small">Nobody can see this yet: no student is in its years, and nobody is added by name.</p>`}
      <div class="acts"><button class="btn alt sm" data-aedit="${a.id}">✏️ Edit</button>${canMerge ? `<button class="btn alt sm" data-amerge="${a.id}">⇄ Merge</button>` : ''}<button class="btn alt sm" data-arch="${a.id}">${a.archived ? 'Unarchive' : 'Archive'}</button><button class="btn warn sm" data-adel="${a.id}">Delete</button></div>${mergeBox(a)}</div>`; };
  const tCard = a => { const kids = whoOf(a), n = (a.qids || []).length, rows = kids.map(s => ({ s, r: S.testOf(s.raw, a, s.course || '') }));
    const order = { done: 0, started: 1, todo: 2 }; rows.sort((x, z) => order[x.r.state] - order[z.r.state] || z.r.score - x.r.score);
    const fin = rows.filter(x => x.r.state === 'done'), avg = fin.length ? Math.round(fin.reduce((t, x) => t + x.r.score, 0) / fin.length * 10) / 10 : null, isOver = !a.archived && !!(a.due && a.due < TODAY);
    const perQ = (a.qids || []).map(id => { const got = fin.filter(x => id in x.r.ans); const q = QBYID[id] || {}; return { id, q, n: got.length, r: got.filter(x => x.r.ans[id]).length }; });
    return `<div class="card"><h2 style="display:flex;gap:8px;align-items:baseline;flex-wrap:wrap">${esc(a.title || 'Test')} <span class="tag">test</span>${a.archived ? ' <span class="tag">archived</span>' : ''}${dueBadge(a, fin.length, kids.length)}<span class="small muted" style="text-transform:none;font-family:Barlow,Arial,sans-serif;font-weight:600">set ${fmt(a.set)}${a.due ? ' · due ' + fmt(a.due) : ''} · for ${esc(forTxt(a))}</span></h2>
      <p class="small">${n} questions on ${(a.items || []).map(k => esc(S.label(k))).join(' · ')}</p>${a.note ? `<p class="small muted">${esc(a.note)}</p>` : ''}
      <p class="small" style="margin:6px 0"><b>${fin.length} of ${kids.length}</b> students done${avg != null ? ` · average <b>${avg} / ${n}</b>` : ''}.</p>
      ${rows.length ? `<div class="wrapx"><table>${rows.map(({ s, r }) => `<tr class="click${r.state !== 'done' && isOver ? ' overdue' : ''}" data-uid="${s.uid}">${nameCell(s, a)}<td style="width:40%">${r.state === 'todo' ? '<span class="muted small">not started</span>' : `<div class="bar"><i class="${r.state === 'done' ? 's' : 'l'}" style="width:${(r.state === 'done' ? Number(r.score) || 0 : Number(r.answered) || 0) / (Number(r.n) || 1) * 100}%"></i></div>`}</td><td class="n">${r.state === 'done' ? `<b>${Number(r.score) || 0}/${Number(r.n) || 0}</b>` : r.state === 'started' ? `${Number(r.answered) || 0}/${Number(r.n) || 0} answered` : ''}</td><td class="small">${r.at ? ago(r.at) : ''}</td></tr>`).join('')}</table></div>` : `<p class="muted small">Nobody can see this yet: no student is in its years, and nobody is added by name.</p>`}
      ${fin.length ? `<details style="margin-top:8px"><summary class="small" style="cursor:pointer"><b>Question by question</b> (% of finished students who got it right)</summary><div class="wrapx" style="margin-top:6px"><table>${perQ.map((x, j) => `<tr><td class="n">${j + 1}</td><td class="small">${esc(strip(x.q.gen ? (x.q.q || 'Calculation (random numbers)') : x.q.q || x.id)).slice(0, 140)}</td><td class="n"><b style="color:${x.n && x.r / x.n < .5 ? 'var(--bad)' : 'inherit'}">${x.n ? Math.round(x.r / x.n * 100) + '%' : '–'}</b></td></tr>`).join('')}</table></div></details>` : ''}
      <div class="acts"><a class="btn alt sm" href="/work/?id=${a.id}" target="_blank">Preview</a><button class="btn alt sm" data-aedit="${a.id}">✏️ Edit</button><button class="btn alt sm" data-arch="${a.id}">${a.archived ? 'Unarchive' : 'Archive'}</button><button class="btn warn sm" data-adel="${a.id}">Delete</button></div></div>`; };
  /* the set-work form: new (TCH.form === true) or editing (TCH.form = its id) — 18 Nov, user: "edit the assignments after they're set,
     like date due and content and which students" */
  const ED = TCH.form && TCH.form !== true ? Object.assign({ id: TCH.form }, d.assign[TCH.form]) : null, F = ED || TCH.prefill || {};
  const fType = ED ? (S.isTest(ED) ? 'test' : S.isSpaced(ED) ? 'spaced' : 'practise') : 'spaced';
  const isT = fType === 'test', isS = fType === 'spaced';
  const pickedSubs = (F.items || []).filter(k => !S.isPoint(k)), pickedPts = (F.items || []).filter(k => S.isPoint(k));
  const stuPick = () => { const groups = [...S.YEARS.map(n => [n, 'Year ' + n]), [0, 'No year chosen yet']];
    return groups.map(([n, lab]) => { const list = KIDS.filter(s => (s.year || 0) === n).sort((a, b) => a.name.localeCompare(b.name)); if (!list.length) return '';
      return `<div class="ttop"><b>${lab}</b> <span class="small muted">(${list.length})</span>${list.map(s => `<label class="tsub"><input type="checkbox" data-as="${s.uid}"${F.students && F.students[s.uid] ? ' checked' : ''}> ${esc(s.name)}</label>`).join('')}</div>`; }).join(''); };
  const noYr = KIDS.filter(s => !s.year).length;
  const form = TCH.form ? `<div class="card" id="aForm"><h2>${ED ? 'Edit: ' + esc(ED.title || 'set work') : 'Set new work'}</h2>
      <div class="acts" style="flex-direction:column;align-items:stretch">
        <input id="aTitle" placeholder="Title, e.g. States of matter revision" maxlength="80" value="${esc(F.title || '')}" style="font:inherit;padding:6px 9px;border:2px solid var(--ink)">
        ${ED ? `<div><b>Type</b> <span class="small">${isS ? 'Spaced missions: 1 mission on different days' : isT ? 'Test: one go, scored' : 'Practise until they get N right'} (can't be changed once set)</span></div>`
          : `<div style="display:flex;flex-direction:column;gap:4px"><b>Type</b>
              <label class="small"><input type="radio" name="aType" value="spaced" checked> <b>Spaced missions (default):</b> 1 single mission on 2 different days</label>
              <label class="small"><input type="radio" name="aType" value="test"> <b>Test:</b> one go, scored (same questions for everyone)</label>
              <label class="small"><input type="radio" name="aType" value="practise"> <b>Practise:</b> keep going until they get N different questions right</label></div>`}
        <div><b>For these years</b> ${S.YEARS.map(n => { const defOn = ED ? (F.years && F.years['Y' + n]) : KS === 'ks3' ? (n === 8 || n === 9) : KS === 'ks4' ? (n === 10 || n === 11) : n === y; return `<label class="small" style="margin-right:10px"><input type="checkbox" data-ay="${n}"${defOn ? ' checked' : ''}> Year ${n}</label>`; }).join('')}
          <button type="button" class="btn alt sm" id="aTickKs3" style="padding:1px 7px;font-size:12px">KS3</button>
          <button type="button" class="btn alt sm" id="aTickKs4" style="padding:1px 7px;font-size:12px">KS4</button></div>
        <details${F.students && Object.keys(F.students).length ? ' open' : ''}><summary><b>…and these students by name</b> <span class="small muted">optional: anyone ticked sees it whatever their year${noYr ? ` · ${noYr} student${noYr > 1 ? 's haven\'t' : ' hasn\'t'} chosen a year, so only see work set for them by name` : ''}</span></summary><div class="tpick">${stuPick()}</div></details>
        <div><b>Sub-topics</b> <span class="small muted">tick any number</span><div class="tpick">${tree('pick', pickedSubs)}</div></div>
        <input id="aPts" placeholder="Extra spec points, e.g. C2.5, P3.12 (optional)" value="${esc(pickedPts.join(', '))}" style="font:inherit;padding:6px 9px;border:2px solid var(--ink)">
        <div class="small" style="display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center">
          <label id="aDaysWrap"${isS ? '' : ' style="display:none"'}>Different days <input id="aDays" type="number" min="1" max="5" value="${ED && isS ? (F.days || 2) : 2}" style="width:58px;font:inherit;padding:3px 6px;border:2px solid var(--ink)"></label>
          <label><span id="aTargetLbl">${isS ? 'Questions per mission' : isT ? 'Number of questions' : 'Questions to get right'}</span> <input id="aTarget" type="number" min="1" max="100" value="${ED ? (isS ? (F.qPerDay || 10) : isT ? (F.qids || []).length : F.target || 10) : 10}" style="width:70px;font:inherit;padding:3px 6px;border:2px solid var(--ink)"></label>
          <label>Due <input id="aDue" type="date" value="${esc(F.due || '')}" style="font:inherit;padding:3px 6px;border:2px solid var(--ink)"></label></div>
        <input id="aNote" placeholder="Note for students (optional)" maxlength="200" value="${esc(F.note || '')}" style="font:inherit;padding:6px 9px;border:2px solid var(--ink)">
        ${ED && isT ? '<p class="small muted">Changing the sub-topics or the number of questions picks new questions. Students who already finished keep their score.</p>' : ''}
      </div><div class="acts"><button class="btn" id="aSave">${ED ? 'Save changes' : 'Set it'}</button><button class="btn alt" id="aCancel">Cancel</button></div><div class="msg err" id="aMsg"></div></div>` : '';
  const workYrBar = TCH.y === 'work' ? `<select id="wYrFilt"><option value=""${!TCH.workYr ? ' selected' : ''}>All years</option><option value="ks3"${TCH.workYr === 'ks3' ? ' selected' : ''}>KS3 (Years 8–9)</option><option value="ks4"${TCH.workYr === 'ks4' ? ' selected' : ''}>KS4 (Years 10–11)</option><option value="8"${TCH.workYr === '8' ? ' selected' : ''}>Year 8</option><option value="9"${TCH.workYr === '9' ? ' selected' : ''}>Year 9</option><option value="10"${TCH.workYr === '10' ? ' selected' : ''}>Year 10</option><option value="11"${TCH.workYr === '11' ? ' selected' : ''}>Year 11</option></select>` : '';
  el.innerHTML = (TCH.err ? `<div class="card"><h2>Teaching isn't switched on yet</h2><p class="muted">Couldn't read <code>school</code> (${esc(TCH.err)}). Publish the new Realtime Database rule first.</p></div>` : '')
    + teachBar(KS || (ALLW ? 'work' : y))
    + (msg ? `<div class="msg ${/^Could not/i.test(msg) ? 'err' : 'ok'}" style="margin-bottom:10px">${esc(msg)}</div>` : '')
    + (ALLW ? `<div><div class="toolbar"><button class="btn" id="aNew">＋ Set new work</button>${workYrBar}<label class="small"><input type="checkbox" id="aArch"${TCH.showArch ? ' checked' : ''}> Show archived</label></div>${form}${hwSummary}
        ${list.length ? list.map(aCard).join('') : `<div class="card"><p class="muted">No work set${KS ? ' for ' + KS.toUpperCase() : ''}.</p></div>`}</div>` : '')
    + (ALLW ? '' : `<div class="cols"><div><div class="card"><h2>Taught in class · Year ${y}</h2><p class="small muted">Tick what Year ${y} has done in lessons. Students see these as “Covered in class” on To do. ${nT} of ${nAll} sub-topics ticked.</p>
        <div class="acts"><select id="tCopy"><option value="">Copy ticks from…</option>${S.YEARS.filter(n => n !== y).map(n => `<option value="${n}">Year ${n}</option>`).join('')}</select></div>${tree('taught')}</div></div>
      <div><div class="toolbar"><button class="btn" id="aNew">＋ Set new work</button><label class="small"><input type="checkbox" id="aArch"${TCH.showArch ? ' checked' : ''}> Show archived</label></div>${form}${hwSummary}
        ${list.length ? list.map(aCard).join('') : `<div class="card"><p class="muted">No work set for Year ${y}.</p></div>`}</div></div>`);
  const fail = e => drawTeach('Could not save: ' + (e.code || e.message));
  el.querySelectorAll('[data-ty]').forEach(b => b.onclick = () => { TCH.y = ['all', 'work', 'radar', 'pastpapers', 'ks3', 'ks4'].includes(b.dataset.ty) ? b.dataset.ty : +b.dataset.ty; TCH.form = false; TCH.mergeId = null; drawTeach(); });
  if ($('tOverOnly')) $('tOverOnly').onchange = e => { TCH.overdueOnly = e.target.checked; drawTeach(); };
  el.querySelectorAll('[data-taught]').forEach(c => c.onchange = async () => { const k = c.dataset.taught;
    try { if (c.checked) { await RT.ref(`school/taught/${Y}/${k}`).set(TODAY); (d.taught[Y] = d.taught[Y] || {})[k] = TODAY; } else { await RT.ref(`school/taught/${Y}/${k}`).remove(); if (d.taught[Y]) delete d.taught[Y][k]; } drawTeach(); } catch (e) { fail(e); } });
  if ($('tCopy')) $('tCopy').onchange = async e => { const from = e.target.value; if (!from) return; const src = d.taught['Y' + from] || {}, upd = {};
    Object.keys(src).forEach(k => { if (!taught[k]) upd[k] = src[k]; });
    try { if (Object.keys(upd).length) await RT.ref('school/taught/' + Y).update(upd); d.taught[Y] = Object.assign({}, taught, upd); drawTeach(`Copied ${Object.keys(upd).length} ticks from Year ${from}.`); } catch (err) { fail(err); } };
  $('aNew').onclick = () => { TCH.prefill = null; TCH.mergeId = null; TCH.form = true; drawTeach(); };
  el.querySelectorAll('[data-aedit]').forEach(b => b.onclick = () => { TCH.prefill = null; TCH.mergeId = null; TCH.form = b.dataset.aedit; drawTeach(); setTimeout(() => $('aForm') && $('aForm').scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); });
  el.querySelectorAll('[data-amerge]').forEach(b => b.onclick = () => { TCH.form = false; TCH.mergeId = TCH.mergeId === b.dataset.amerge ? null : b.dataset.amerge; drawTeach(); });
  if (TCH.mergeId && $('mGo')) {
    $('mCancel').onclick = () => { TCH.mergeId = null; drawTeach(); };
    $('mGo').onclick = async () => {
      const keepId = TCH.mergeId, dropId = $('mTarget').value;
      const a = d.assign[keepId], b = d.assign[dropId];
      if (!a || !b || keepId === dropId) return;
      const title = ($('mTitle').value || '').trim() || a.title || b.title || 'Homework';
      const isSp = S.isSpaced(a) || S.isSpaced(b);
      const affected = isSp ? D.students.filter(s => s.raw && s.raw.work && s.raw.work[dropId]) : [];
      if (!confirm(`Merge "${b.title || 'Untitled'}" into "${title}"?\n\nThis combines their topics, years/students${affected.length ? `, and ${affected.length} student${affected.length === 1 ? '\'s' : 's\''} saved mission progress` : ''}, then deletes the second homework.`)) return;
      $('mGo').disabled = true; $('mMsg').textContent = 'Merging…';
      const years = Object.assign({}, a.years || {}, b.years || {});
      const students = Object.assign({}, a.students || {}, b.students || {});
      const items = [...new Set([...(a.items || []), ...(b.items || [])])];
      const set = [a.set, b.set].filter(Boolean).sort()[0] || TODAY;
      const due = [a.due, b.due].filter(Boolean).sort().slice(-1)[0] || '';
      const notes = [a.note, b.note].map(x => (x || '').trim()).filter((x, i, arr) => x && arr.indexOf(x) === i);
      const merged = Object.assign({}, a, { title, type: isSp ? 'spaced' : 'practise', years, students, items, set, due, note: notes.join(' · ').slice(0, 200), archived: !!(a.archived && b.archived), edited: Date.now() });
      delete merged.id; delete merged.qids; delete merged.nSA;
      if (isSp) {
        merged.days = Math.max(1, Math.min(5, Math.max(S.isSpaced(a) ? (+a.days || 2) : 0, S.isSpaced(b) ? (+b.days || 2) : 0) || 2));
        merged.qPerDay = Math.max(5, Math.min(30, Math.max(S.isSpaced(a) ? (+a.qPerDay || 10) : 0, S.isSpaced(b) ? (+b.qPerDay || 10) : 0) || 10));
        merged.target = merged.qPerDay;
      } else {
        merged.target = Math.max(1, +a.target || 10, +b.target || 10);
        delete merged.days; delete merged.qPerDay;
      }
      Object.assign(merged, S.practiseNeed(merged));
      try {
        await RT.ref('school/assign/' + keepId).set(merged);
        for (const s of affected) {
          const wA = (s.raw.work && s.raw.work[keepId]) || {};
          const wB = (s.raw.work && s.raw.work[dropId]) || {};
          const days = Object.assign({}, wA.days || {});
          Object.entries(wB.days || {}).forEach(([day, entry]) => {
            if (!days[day] || (entry && (entry.right || 0) >= (days[day].right || 0))) days[day] = entry;
          });
          const done = Object.keys(days).length >= merged.days || !!wA.done || !!wB.done;
          const nextWork = { days, done, at: Math.max(wA.at || 0, wB.at || 0, Date.now()) };
          await DB.collection('users').doc(s.uid).set({ work: { [keepId]: nextWork, [dropId]: firebase.firestore.FieldValue.delete() } }, { merge: true });
          s.raw.work = s.raw.work || {};
          s.raw.work[keepId] = nextWork;
          delete s.raw.work[dropId];
        }
        await RT.ref('school/assign/' + dropId).remove();
        d.assign[keepId] = merged;
        delete d.assign[dropId];
        TCH.mergeId = null;
        computeHomework(); drawStudents();
        drawTeach(`Merged into "${title}"${affected.length ? ` (${affected.length} student record${affected.length === 1 ? '' : 's'} combined)` : ''}.`);
      } catch (e) {
        $('mGo').disabled = false;
        $('mMsg').textContent = 'Could not merge: ' + (e.code || e.message);
      }
    };
  }
  $('aArch').onchange = e => { TCH.showArch = e.target.checked; drawTeach(); };
  el.querySelectorAll('[data-arch]').forEach(b => b.onclick = async () => { const a = d.assign[b.dataset.arch]; try { await RT.ref('school/assign/' + b.dataset.arch + '/archived').set(!a.archived); a.archived = !a.archived; computeHomework(); drawStudents(); drawTeach(); } catch (e) { fail(e); } });
  el.querySelectorAll('[data-adel]').forEach(b => b.onclick = async () => { if (!confirm('Delete this work? Students\' answers are kept; only the task goes.')) return; try { await RT.ref('school/assign/' + b.dataset.adel).remove(); delete d.assign[b.dataset.adel]; computeHomework(); drawStudents(); drawTeach('Deleted.'); } catch (e) { fail(e); } });
  if ($('wYrFilt')) $('wYrFilt').onchange = e => { TCH.workYr = e.target.value; drawTeach(); };
  if (TCH.form) {
    if ($('aTickKs3')) $('aTickKs3').onclick = () => el.querySelectorAll('[data-ay]').forEach(c => { c.checked = c.dataset.ay === '8' || c.dataset.ay === '9'; });
    if ($('aTickKs4')) $('aTickKs4').onclick = () => el.querySelectorAll('[data-ay]').forEach(c => { c.checked = c.dataset.ay === '10' || c.dataset.ay === '11'; });
    $('aCancel').onclick = () => { TCH.prefill = null; TCH.form = false; drawTeach(); };
    el.querySelectorAll('[name="aType"]').forEach(r => r.onchange = () => {
      const v = (el.querySelector('[name="aType"]:checked') || {}).value || 'spaced';
      $('aTargetLbl').textContent = v === 'spaced' ? 'Questions per mission' : v === 'test' ? 'Number of questions' : 'Questions to get right';
      if ($('aDaysWrap')) $('aDaysWrap').style.display = v === 'spaced' ? '' : 'none';
    });
    $('aSave').onclick = async () => {
      const m = t => { $('aMsg').textContent = t; };
      const years = {}; el.querySelectorAll('[data-ay]:checked').forEach(c => years['Y' + c.dataset.ay] = true);
      const students = {}; el.querySelectorAll('[data-as]:checked').forEach(c => students[c.dataset.as] = true);
      const items = [...el.querySelectorAll('[data-pick]:checked')].map(c => c.dataset.pick);
      const extra = $('aPts').value.split(/[\s,;]+/).map(x => x.trim().toUpperCase()).filter(Boolean);
      const badPts = extra.filter(k => !S.POINT[k] || !S.qsOf(k).length);
      if (badPts.length) return m('No quiz questions for: ' + badPts.join(', ') + ' (use e.g. C2.5).');
      extra.forEach(k => { if (!items.includes(k)) items.push(k); });
      if (!$('aTitle').value.trim()) return m('Give it a title.');
      if (!Object.keys(years).length && !Object.keys(students).length) return m('Choose at least one year or one student.');
      if (!items.length) return m('Tick at least one sub-topic or add a spec point.');
      const type = ED ? fType : (el.querySelector('[name="aType"]:checked') || {}).value || 'spaced', num = Math.max(1, Math.min(100, +$('aTarget').value || 10));
      const a = Object.assign({}, ED || { set: TODAY, by: ME.email, t: Date.now() }, { title: $('aTitle').value.trim(), type, years, students, items, due: $('aDue').value || '', note: $('aNote').value.trim() });
      delete a.id;
      if (type === 'test') {
        const same = ED && JSON.stringify([...(ED.items || [])].sort()) === JSON.stringify([...items].sort()) && (ED.qids || []).length === Math.min(num, 40);
        if (!same) {
          const started = ED ? whoOf(ED).filter(s => S.testOf(s.raw, ED, s.course || '').state !== 'todo').length : 0;
          if (started && !confirm(`${started} student${started > 1 ? 's have' : ' has'} already started or finished this test. New questions will be picked: finished scores stay, but anyone half-way through starts the new questions. Carry on?`)) return;
          a.qids = S.pickTest(items, Math.min(num, 40)); if (!a.qids.length) return m('No questions in what you ticked.');
        }
        delete a.target; delete a.pts; delete a.need; delete a.needSA; delete a.days; delete a.qPerDay; const nSA = S.testSA(a); if (nSA != null) a.nSA = nSA;
      } else if (type === 'spaced') {
        a.days = Math.max(1, Math.min(5, +($('aDays') && $('aDays').value) || 2));
        a.qPerDay = Math.max(5, Math.min(30, num));
        a.target = a.qPerDay;
        Object.assign(a, S.practiseNeed(a));
        delete a.qids; delete a.nSA;
      } else { a.target = num; Object.assign(a, S.practiseNeed(a)); delete a.qids; delete a.nSA; delete a.days; delete a.qPerDay; }
      if (ED) a.edited = Date.now();
      try {
        if (ED) { await RT.ref('school/assign/' + ED.id).set(a); d.assign[ED.id] = a; }
        else { const r = RT.ref('school/assign').push(); await r.set(a); d.assign[r.key] = a; }
        TCH.prefill = null; TCH.form = false; computeHomework(); drawStudents(); drawTeach((ED ? 'Saved changes. ' : '') + 'For ' + forTxt(a) + '.');
      } catch (e) { m('Could not save: ' + (e.code || e.message)); }
    };
  }
}
