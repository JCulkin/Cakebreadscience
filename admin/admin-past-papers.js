/* Cakebread Science — Admin Year 11 Past Papers panel (assign papers, confirm student ticks, class progress bars) */
const PP_ADM = { papers: {}, checks: {}, loaded: false, err: '', filter: 'all', q: '', editId: null, showArch: false };

async function loadPastPapers() {
  if (!window.CBSPastPapers || !RT) return;
  try {
    const [papers, checks] = await Promise.all([CBSPastPapers.loadPapers(RT), CBSPastPapers.loadAllChecks(RT)]);
    PP_ADM.papers = papers || {};
    PP_ADM.checks = checks || {};
    PP_ADM.loaded = true;
    PP_ADM.err = '';
  } catch (e) {
    PP_ADM.err = (e && (e.code || e.message)) || String(e);
    PP_ADM.loaded = true;
  }
  if (typeof drawTeach === 'function' && (TCH.data || TCH.y === 'pastpapers')) drawTeach();
  if (typeof renderOverviewPastPapers === 'function') renderOverviewPastPapers();
  if (typeof openUid !== 'undefined' && openUid && $('drawer') && $('drawer').classList.contains('on')) openStudent(openUid);
}

function y11Students() {
  return (D && D.students ? D.students : []).filter(s => s.year === 11).sort((a, b) => a.name.localeCompare(b.name));
}

function pendingPastPaperChecks() {
  if (!window.CBSPastPapers || !PP_ADM.loaded || !D) return { count: 0, rows: [] };
  const PP = CBSPastPapers;
  const active = PP.listActive(PP_ADM.papers);
  const rows = [];
  y11Students().forEach(s => {
    const claims = (s.raw && s.raw.pastPaperClaims) || {};
    const checks = (PP_ADM.checks && PP_ADM.checks[s.uid]) || {};
    active.forEach(p => {
      if (PP.stateOf(p.id, claims, checks) === 'claimed') {
        rows.push({ s, p, at: typeof claims[p.id] === 'number' ? claims[p.id] : 0 });
      }
    });
  });
  rows.sort((a, b) => (a.at || 0) - (b.at || 0) || a.s.name.localeCompare(b.s.name));
  return { count: rows.length, rows };
}

function renderOverviewPastPapers() {
  const host = $('ovPastPapers');
  if (!host) return;
  const pend = pendingPastPaperChecks();
  if (!pend.count) { host.innerHTML = ''; host.hidden = true; return; }
  host.hidden = false;
  host.innerHTML = `<div class="card" style="border-color:#d97706;background:#fffdf6">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
      <div><h2 style="margin:0">📄 Year 11 past papers waiting for your check (${pend.count})</h2>
        <p class="small muted" style="margin:3px 0 0">${pend.rows.slice(0, 4).map(r => `${esc(r.s.name.split(' ')[0])} · ${esc(r.p.title)}`).join(' · ')}${pend.count > 4 ? ` + ${pend.count - 4} more` : ''}</p>
      </div>
      <button type="button" class="btn" id="ovGoPP">Check &amp; confirm →</button>
    </div>
  </div>`;
  const btn = $('ovGoPP');
  if (btn) btn.onclick = () => { TCH.y = 'pastpapers'; show('teach'); drawTeach(); };
}

async function ppSetConfirmed(uid, paperId, on) {
  if (on) {
    const rec = { at: Date.now(), by: ME ? ME.email : 'admin' };
    await RT.ref(`school/pastPaperChecks/${uid}/${paperId}`).set(rec);
    (PP_ADM.checks[uid] = PP_ADM.checks[uid] || {})[paperId] = rec;
  } else {
    await RT.ref(`school/pastPaperChecks/${uid}/${paperId}`).remove();
    if (PP_ADM.checks[uid]) delete PP_ADM.checks[uid][paperId];
  }
}

async function ppReturnClaim(uid, paperId) {
  await DB.collection('users').doc(uid).set({ pastPaperClaims: { [paperId]: null } }, { merge: true });
  const stu = (D && D.students || []).find(x => x.uid === uid);
  if (stu && stu.raw && stu.raw.pastPaperClaims) delete stu.raw.pastPaperClaims[paperId];
}

function studentPastPapersCard(s) {
  if (!s || s.year !== 11 || !window.CBSPastPapers || !PP_ADM.loaded) return '';
  const PP = CBSPastPapers;
  const active = PP.listActive(PP_ADM.papers);
  const claims = (s.raw && s.raw.pastPaperClaims) || {};
  const checks = (PP_ADM.checks && PP_ADM.checks[s.uid]) || {};
  const st = PP.stats(active, claims, checks);
  const ov = st.overall;
  const barBlock = (x, col) => `<div style="margin-bottom:6px">
    <div style="display:flex;justify-content:space-between;font-size:13px"><b style="color:${col || '#111'}">${esc(x.name)}</b><span><b style="color:#15803d">${x.confirmed}</b>/${x.target}${x.claimed ? ` · <b style="color:#b45309">+${x.claimed} waiting</b>` : ''} <span class="muted">(${x.rawAssigned != null ? x.rawAssigned : x.assigned} set)</span></span></div>
    ${PP.barHtml(x, { compact: true })}
  </div>`;
  const rows = active.map(p => {
    const state = PP.stateOf(p.id, claims, checks);
    const sci = PP.SCI_BY[p.subj] || { name: p.subj, col: '#111' };
    const badge = state === 'confirmed'
      ? '<span class="tag green">✓ Confirmed</span>'
      : state === 'claimed'
        ? '<span class="tag amber">⏳ Waiting check</span>'
        : '<span class="muted small">Not done</span>';
    const act = state === 'confirmed'
      ? `<button type="button" class="btn alt sm" data-dpp-conf="${esc(p.id)}" data-on="0">Unconfirm</button>`
      : state === 'claimed'
        ? `<button type="button" class="btn sm" data-dpp-conf="${esc(p.id)}" data-on="1">✓ Confirm</button> <button type="button" class="btn alt sm" data-dpp-ret="${esc(p.id)}">Return</button>`
        : `<button type="button" class="btn alt sm" data-dpp-conf="${esc(p.id)}" data-on="1">Mark confirmed</button>`;
    return `<tr><td><span class="subj ${esc(p.subj)}">${esc(sci.name)}</span></td><td><b>${esc(p.title)}</b></td><td>${badge}</td><td style="text-align:right;white-space:nowrap">${act}</td></tr>`;
  }).join('');
  return `<div class="card" id="dPastPapers" style="margin-top:12px;border-color:#005e22">
    <h3 style="margin-top:0">📄 Year 11 Past Papers (${ov.confirmed}/${ov.target} confirmed${ov.claimed ? ` · ${ov.claimed} waiting` : ''})</h3>
    ${barBlock(ov, '#111')}
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-bottom:8px">${PP.SCIS.map(sc => barBlock(st.by[sc.k], sc.col)).join('')}</div>
    ${active.length ? `<div class="wrapx"><table>${rows}</table></div>` : '<p class="small muted">No past papers assigned yet.</p>'}
  </div>`;
}

function wireStudentPastPapers(s) {
  const box = $('dPastPapers');
  if (!box || !s) return;
  box.querySelectorAll('[data-dpp-conf]').forEach(b => b.onclick = async () => {
    b.disabled = true;
    try {
      await ppSetConfirmed(s.uid, b.dataset.dppConf, b.dataset.on === '1');
      renderOverviewPastPapers();
      if (TCH.data || TCH.y === 'pastpapers') drawTeach();
      openStudent(s.uid);
    } catch (e) { b.disabled = false; alert('Could not save: ' + (e.code || e.message)); }
  });
  box.querySelectorAll('[data-dpp-ret]').forEach(b => b.onclick = async () => {
    b.disabled = true;
    try {
      await ppReturnClaim(s.uid, b.dataset.dppRet);
      renderOverviewPastPapers();
      if (TCH.data || TCH.y === 'pastpapers') drawTeach();
      openStudent(s.uid);
    } catch (e) { b.disabled = false; alert('Could not return: ' + (e.code || e.message)); }
  });
}

function drawTeachPastPapers(msg, isErr) {
  const el = $('p-teach');
  if (!el || !window.CBSPastPapers) return;
  if (!PP_ADM.loaded) {
    el.innerHTML = teachBar('pastpapers') + '<div class="card"><p class="muted">Loading Year 11 past papers…</p></div>';
    el.querySelectorAll('[data-ty]').forEach(b => b.onclick = () => {
      TCH.y = ['all', 'work', 'radar', 'pastpapers', 'ks3', 'ks4'].includes(b.dataset.ty) ? b.dataset.ty : +b.dataset.ty;
      TCH.form = false; drawTeach();
    });
    return;
  }
  const PP = CBSPastPapers;
  PP.ensureStyles();
  const kids = y11Students();
  const allPapers = PP.listAll(PP_ADM.papers);
  const active = allPapers.filter(p => !p.archived);
  const archived = allPapers.filter(p => p.archived);
  const pend = pendingPastPaperChecks();
  const editPaper = PP_ADM.editId ? allPapers.find(p => p.id === PP_ADM.editId) : null;

  /* Section 1: Waiting for teacher check queue */
  const waitCard = `<div class="card" style="border-color:${pend.count ? '#d97706' : 'var(--line)'};background:${pend.count ? '#fffdf6' : 'var(--paper)'}">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px">
      <h2 style="margin:0">⏳ Waiting for your check (${pend.count})</h2>
      ${pend.count >= 2 ? `<button type="button" class="btn sm" id="ppConfAll">✓ Confirm all ${pend.count}</button>` : ''}
    </div>
    ${pend.count ? `<div class="wrapx"><table><thead><tr><th>Student</th><th>Subject</th><th>Paper</th><th>Ticked</th><th></th></tr></thead><tbody>
      ${pend.rows.map(r => {
        const sc = PP.SCI_BY[r.p.subj] || { name: r.p.subj };
        return `<tr>
          <td><a href="#" data-pp-stu="${esc(r.s.uid)}" style="font-weight:700">${esc(r.s.name)}</a></td>
          <td><span class="subj ${esc(r.p.subj)}">${esc(sc.name)}</span></td>
          <td><b>${esc(r.p.title)}</b></td>
          <td class="small muted">${r.at ? ago(r.at) : 'ticked'}</td>
          <td style="text-align:right;white-space:nowrap">
            <button type="button" class="btn sm" data-pp-ok="${esc(r.s.uid)}|${esc(r.p.id)}">✓ Confirm</button>
            <button type="button" class="btn alt sm" data-pp-ret="${esc(r.s.uid)}|${esc(r.p.id)}" title="Remove student's provisional tick">✗ Return</button>
          </td>
        </tr>`;
      }).join('')}
    </tbody></table></div>` : '<p class="small muted" style="margin:2px 0 0">Nothing waiting for confirmation right now. When Year 11 students provisionally tick a past paper, it appears here in orange for you to confirm.</p>'}
  </div>`;

  /* Section 2: Assign & Manage Past Papers */
  const sciCols = PP.SCIS.map(sc => {
    const list = active.filter(p => p.subj === sc.k);
    const itemsHtml = list.length ? list.map(p => {
      if (PP_ADM.editId === p.id) {
        return `<div class="pp-adm-row pp-adm-editing">
          <div class="pp-adm-edit-fields">
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <select id="ppEdSubj" style="font:inherit;padding:4px 6px;border:1.5px solid var(--ink)">
                ${PP.SCIS.map(opt => `<option value="${opt.k}"${p.subj === opt.k ? ' selected' : ''}>${opt.name}</option>`).join('')}
              </select>
              <input id="ppEdTitle" value="${esc(p.title)}" placeholder="Paper label" style="flex:1 1 130px;min-width:0;font:inherit;padding:4px 7px;border:1.5px solid var(--ink)">
            </div>
            <label class="small muted" style="display:flex;align-items:center;gap:6px;margin-top:6px">
              Due date:
              <input id="ppEdDue" type="date" value="${esc(p.due || '')}" style="font:inherit;padding:3px 6px;border:1.5px solid var(--ink);color:var(--ink)">
              <button type="button" class="btn alt sm" id="ppEdClearDue" style="padding:2px 6px">Clear</button>
            </label>
            <input id="ppEdNote" value="${esc(p.note || '')}" placeholder="Optional note" style="width:100%;margin-top:6px;font:inherit;padding:4px 7px;border:1.5px solid var(--ink)">
            <div style="display:flex;gap:6px;align-items:center;margin-top:7px">
              <button type="button" class="btn sm" id="ppEdSave">Save changes</button>
              <button type="button" class="btn alt sm" id="ppEdCancel">Cancel</button>
              <span class="msg" id="ppEdMsg" style="margin:0"></span>
            </div>
          </div>
        </div>`;
      }
      let nOk = 0, nWait = 0;
      kids.forEach(s => {
        const st = PP.stateOf(p.id, (s.raw && s.raw.pastPaperClaims) || {}, (PP_ADM.checks && PP_ADM.checks[s.uid]) || {});
        if (st === 'confirmed') nOk++; else if (st === 'claimed') nWait++;
      });
      return `<div class="pp-adm-row">
        <div style="flex:1;min-width:0">
          <b>${esc(p.title)}</b>
          <div class="small muted">${p.due ? `Due ${fmtDue(p.due)} · ` : 'No due date · '}<span style="color:#15803d;font-weight:700">${nOk}/${kids.length} ✓</span>${nWait ? ` · <span style="color:#b45309;font-weight:700">${nWait} ⏳</span>` : ''}${p.note ? ` · ${esc(p.note)}` : ''}</div>
          <div class="pp-adm-acts">
            <button type="button" class="btn alt sm" data-pp-ed="${esc(p.id)}" title="Edit title, subject, due date or note">✏️ Edit</button>
            <button type="button" class="btn alt sm" data-pp-arch="${esc(p.id)}" title="Hide from active list (keeps student records so you can restore later)">Archive</button>
            <button type="button" class="btn warn sm" data-pp-del="${esc(p.id)}" title="Permanently delete from every student's progress bar">Delete</button>
          </div>
        </div>
      </div>`;
    }).join('') : '<p class="small muted" style="margin:4px 0">No papers assigned yet.</p>';
    return `<div class="pp-adm-col" style="border-top:4px solid ${sc.col}">
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px">
        <b style="font:900 18px 'Barlow Condensed',sans-serif;text-transform:uppercase;color:${sc.col}">${sc.name}</b>
        <span class="tag">${list.length} / ${PP.TARGET_SCI} set</span>
      </div>
      ${itemsHtml}
    </div>`;
  }).join('');

  const archHtml = archived.length ? `<div style="margin-top:10px">
    <label class="small"><input type="checkbox" id="ppShowArch"${PP_ADM.showArch ? ' checked' : ''}> Show ${archived.length} archived paper${archived.length === 1 ? '' : 's'}</label>
    ${PP_ADM.showArch ? `<table style="margin-top:6px"><tbody>${archived.map(p => `<tr><td><span class="subj ${esc(p.subj)}">${esc((PP.SCI_BY[p.subj] || {}).name || p.subj)}</span></td><td>${esc(p.title)}</td><td style="text-align:right"><button type="button" class="btn alt sm" data-pp-arch="${esc(p.id)}">Restore</button> <button type="button" class="btn warn sm" data-pp-del="${esc(p.id)}">Delete</button></td></tr>`).join('')}</tbody></table>` : ''}
  </div>` : '';

  const manageCard = `<div class="card">
    <h2 style="margin-top:0">📄 Assign Year 11 Past Papers <span class="small muted" style="text-transform:none;font-family:Barlow">Target: 5 per science (15 overall) · moves the marker line along every Year 11 student's bars</span></h2>
    <div class="pp-adm-form">
      <select id="ppSubj" style="font:inherit;padding:6px 8px;border:2px solid var(--ink)">
        ${PP.SCIS.map(sc => `<option value="${sc.k}">${sc.name}</option>`).join('')}
      </select>
      <input id="ppTitle" placeholder="Paper label (e.g. June 2023 Paper 1)" style="flex:1 1 200px;font:inherit;padding:6px 9px;border:2px solid var(--ink)">
      <label class="small muted" style="display:inline-flex;align-items:center;gap:5px">Due: <input id="ppDue" type="date" title="Optional due date" style="font:inherit;padding:5px 8px;border:2px solid var(--ink);color:var(--ink)"></label>
      <input id="ppNote" placeholder="Optional note (e.g. bring marked script Friday)" style="flex:1 1 200px;font:inherit;padding:6px 9px;border:2px solid var(--ink)">
      <button type="button" class="btn" id="ppSaveBtn">+ Assign paper</button>
    </div>
    <div class="msg" id="ppFormMsg"></div>
    <div class="pp-adm-grid" style="margin-top:12px">${sciCols}</div>
    ${archHtml}
  </div>`;

  /* Section 3: Year 11 Class Progress Matrix */
  const qNorm = (PP_ADM.q || '').trim().toLowerCase();
  const enriched = kids.map(s => {
    const claims = (s.raw && s.raw.pastPaperClaims) || {};
    const checks = (PP_ADM.checks && PP_ADM.checks[s.uid]) || {};
    const st = PP.stats(active, claims, checks);
    const behind = PP.SCIS.some(sc => st.by[sc.k].confirmed < st.by[sc.k].assigned);
    return { s, claims, checks, st, behind };
  });
  const nWaitKids = enriched.filter(x => x.st.overall.rawClaimed > 0).length;
  const nBehind = enriched.filter(x => x.behind).length;
  const shown = enriched.filter(x => {
    if (PP_ADM.filter === 'waiting' && !x.st.overall.rawClaimed) return false;
    if (PP_ADM.filter === 'behind' && !x.behind) return false;
    if (qNorm && !x.s.name.toLowerCase().includes(qNorm) && !x.s.email.toLowerCase().includes(qNorm)) return false;
    return true;
  });

  const matrixRows = shown.map(({ s, claims, checks, st }) => {
    const ov = st.overall;
    const cells = active.map(p => {
      const state = PP.stateOf(p.id, claims, checks);
      const cls = state === 'confirmed' ? 'ok' : state === 'claimed' ? 'wait' : 'no';
      const sym = state === 'confirmed' ? '✓' : state === 'claimed' ? '⏳' : '·';
      const tip = state === 'confirmed'
        ? `${s.name} — ${p.title}: Confirmed (click to unconfirm)`
        : state === 'claimed'
          ? `${s.name} — ${p.title}: Provisionally ticked by student (click to confirm green)`
          : `${s.name} — ${p.title}: Not done (click to mark confirmed)`;
      return `<td class="c"><button type="button" class="pp-cell ${cls}" data-pp-cell="${esc(s.uid)}|${esc(p.id)}" data-next="${state === 'confirmed' ? '0' : '1'}" title="${esc(tip)}">${sym}</button></td>`;
    }).join('');
    return `<tr>
      <td><a href="#" data-pp-stu="${esc(s.uid)}" style="font-weight:700">${esc(s.name)}</a>${s.course === 'SA' ? ' <span class="tag">SA</span>' : ''}</td>
      <td style="min-width:130px">${PP.barHtml(ov, { compact: true, hideMarkLabel: true })}<div class="small" style="margin-top:2px"><b style="color:#15803d">${ov.confirmed}</b>/${ov.target}${ov.claimed ? ` <span style="color:#b45309">+${ov.claimed}⏳</span>` : ''}</div></td>
      ${PP.SCIS.map(sc => {
        const b = st.by[sc.k];
        return `<td style="min-width:74px">${PP.barHtml(b, { compact: true, hideMarkLabel: true })}<div class="small" style="margin-top:2px"><b style="color:#15803d">${b.confirmed}</b>/5${b.claimed ? ` <span style="color:#b45309">+${b.claimed}</span>` : ''}</div></td>`;
      }).join('')}
      ${cells}
    </tr>`;
  }).join('');

  const matrixCard = `<div class="card">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px">
      <h2 style="margin:0">📊 Year 11 Progress Matrix (${kids.length} student${kids.length === 1 ? '' : 's'})</h2>
      <span class="pp-leg">
        <span class="pp-leg-i"><i class="pp-sw ok"></i>Confirmed</span>
        <span class="pp-leg-i"><i class="pp-sw wait"></i>Waiting check</span>
        <span class="pp-leg-i"><i class="pp-sw line"></i>Assigned target</span>
      </span>
    </div>
    <div class="toolbar" style="margin-bottom:8px">
      <button type="button" class="btn ${PP_ADM.filter === 'all' ? '' : 'alt'} sm" data-ppf="all">All Y11 (${kids.length})</button>
      <button type="button" class="btn ${PP_ADM.filter === 'waiting' ? '' : 'alt'} sm" data-ppf="waiting">⏳ Waiting check (${nWaitKids})</button>
      <button type="button" class="btn ${PP_ADM.filter === 'behind' ? '' : 'alt'} sm" data-ppf="behind">Behind set target (${nBehind})</button>
      <input id="ppSearch" placeholder="Search Year 11 student…" value="${esc(PP_ADM.q)}" style="margin-left:auto">
    </div>
    ${!kids.length ? '<p class="muted">No students are set to Year 11 yet. Set their year group in the Students tab.</p>'
      : `<p class="small muted" style="margin-bottom:6px">Click any cell to toggle teacher confirmation (<b>⏳</b> orange → <b>✓</b> green, or click <b>✓</b> to unconfirm).</p>
      <div class="wrapx"><table class="pp-mat"><thead><tr>
        <th>Student</th><th>Overall (/15)</th><th style="color:#005e22">Bio (/5)</th><th style="color:#c8001e">Chem (/5)</th><th style="color:#d08000">Phys (/5)</th>
        ${active.map(p => `<th class="c" style="border-top:3px solid ${(PP.SCI_BY[p.subj] || {}).col || '#111'}" title="${esc(p.title)}"><span class="small">${esc(p.subj)}</span><div style="font-size:11px;font-weight:700;max-width:74px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.title)}</div></th>`).join('')}
      </tr></thead><tbody>${matrixRows || '<tr><td colspan="99" class="muted">No students match this filter.</td></tr>'}</tbody></table></div>`}
  </div>`;

  el.innerHTML = teachBar('pastpapers')
    + (PP_ADM.err ? `<div class="msg err" style="margin-bottom:10px">Could not read past papers: ${esc(PP_ADM.err)}</div>` : '')
    + (msg ? `<div class="msg ${isErr ? 'err' : 'ok'}" style="margin-bottom:10px">${esc(msg)}</div>` : '')
    + waitCard + manageCard + matrixCard;

  /* Wire nav & actions */
  el.querySelectorAll('[data-ty]').forEach(b => b.onclick = () => {
    TCH.y = ['all', 'work', 'radar', 'pastpapers', 'ks3', 'ks4'].includes(b.dataset.ty) ? b.dataset.ty : +b.dataset.ty;
    TCH.form = false; drawTeach();
  });
  el.querySelectorAll('[data-pp-stu]').forEach(a => a.onclick = e => { e.preventDefault(); openStudent(a.dataset.ppStu); });
  el.querySelectorAll('[data-ppf]').forEach(b => b.onclick = () => { PP_ADM.filter = b.dataset.ppf; drawTeachPastPapers(); });
  if ($('ppSearch')) $('ppSearch').oninput = e => {
    const pos = e.target.selectionStart, y0 = scrollY;
    PP_ADM.q = e.target.value;
    drawTeachPastPapers();
    const inp = $('ppSearch');
    if (inp) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch (er) {} }
    scrollTo(0, y0);
  };
  if ($('ppShowArch')) $('ppShowArch').onchange = e => { PP_ADM.showArch = e.target.checked; drawTeachPastPapers(); };

  if ($('ppSaveBtn')) $('ppSaveBtn').onclick = async () => {
    const subj = $('ppSubj').value;
    const title = ($('ppTitle').value || '').trim();
    const due = $('ppDue').value || '';
    const note = ($('ppNote').value || '').trim();
    if (!title) { $('ppFormMsg').textContent = 'Enter a paper title (e.g. June 2023 Paper 1).'; $('ppFormMsg').className = 'msg err'; return; }
    $('ppSaveBtn').disabled = true;
    try {
      const rec = { subj, title, due, note, archived: false, set: TODAY, by: ME ? ME.email : 'admin', t: Date.now() };
      const ref = RT.ref('school/pastPapers').push();
      await ref.set(rec);
      PP_ADM.papers[ref.key] = rec;
      drawTeachPastPapers('Assigned ' + title + ' to Year 11.');
      renderOverviewPastPapers();
    } catch (e) {
      $('ppSaveBtn').disabled = false;
      $('ppFormMsg').textContent = 'Could not save: ' + (e.code || e.message);
      $('ppFormMsg').className = 'msg err';
    }
  };
  if ($('ppEdClearDue')) $('ppEdClearDue').onclick = () => { if ($('ppEdDue')) $('ppEdDue').value = ''; };
  if ($('ppEdCancel')) $('ppEdCancel').onclick = () => { PP_ADM.editId = null; drawTeachPastPapers(); };
  if ($('ppEdSave') && editPaper) $('ppEdSave').onclick = async () => {
    const subj = $('ppEdSubj').value;
    const title = ($('ppEdTitle').value || '').trim();
    const due = $('ppEdDue').value || '';
    const note = ($('ppEdNote').value || '').trim();
    if (!title) { $('ppEdMsg').textContent = 'Enter a paper title.'; $('ppEdMsg').className = 'msg err'; return; }
    $('ppEdSave').disabled = true;
    try {
      const base = Object.assign({}, editPaper);
      delete base.id;
      const rec = Object.assign(base, { subj, title, due, note, archived: !!base.archived });
      await RT.ref('school/pastPapers/' + editPaper.id).set(rec);
      PP_ADM.papers[editPaper.id] = rec;
      PP_ADM.editId = null;
      drawTeachPastPapers('Saved changes to ' + title + '.');
      renderOverviewPastPapers();
    } catch (e) {
      $('ppEdSave').disabled = false;
      $('ppEdMsg').textContent = 'Could not save: ' + (e.code || e.message);
      $('ppEdMsg').className = 'msg err';
    }
  };

  el.querySelectorAll('[data-pp-ed]').forEach(b => b.onclick = () => {
    const y0 = scrollY;
    PP_ADM.editId = b.dataset.ppEd;
    drawTeachPastPapers();
    scrollTo(0, y0);
    if ($('ppEdDue')) $('ppEdDue').focus();
  });
  el.querySelectorAll('[data-pp-arch]').forEach(b => b.onclick = async () => {
    const id = b.dataset.ppArch, p = PP_ADM.papers[id]; if (!p) return;
    try {
      await RT.ref(`school/pastPapers/${id}/archived`).set(!p.archived);
      p.archived = !p.archived;
      if (PP_ADM.editId === id) PP_ADM.editId = null;
      renderOverviewPastPapers();
      drawTeachPastPapers(p.archived ? 'Archived ' + p.title + '.' : 'Restored ' + p.title + '.');
    } catch (e) { drawTeachPastPapers('Could not update: ' + (e.code || e.message), true); }
  });
  el.querySelectorAll('[data-pp-del]').forEach(b => b.onclick = async () => {
    const id = b.dataset.ppDel, p = PP_ADM.papers[id]; if (!p) return;
    if (!confirm(`Delete "${p.title}"? This removes it from every Year 11 student's progress bar.`)) return;
    try {
      await RT.ref('school/pastPapers/' + id).remove();
      delete PP_ADM.papers[id];
      const chkUpd = {};
      Object.keys(PP_ADM.checks || {}).forEach(uid => {
        if (PP_ADM.checks[uid] && PP_ADM.checks[uid][id]) {
          chkUpd[`${uid}/${id}`] = null;
          delete PP_ADM.checks[uid][id];
        }
      });
      if (Object.keys(chkUpd).length) {
        await RT.ref('school/pastPaperChecks').update(chkUpd).catch(() => {});
      }
      if (PP_ADM.editId === id) PP_ADM.editId = null;
      renderOverviewPastPapers();
      drawTeachPastPapers('Deleted ' + p.title + '.');
    } catch (e) { drawTeachPastPapers('Could not delete: ' + (e.code || e.message), true); }
  });

  el.querySelectorAll('[data-pp-ok]').forEach(b => b.onclick = async () => {
    const [uid, pid] = b.dataset.ppOk.split('|');
    b.disabled = true;
    try { await ppSetConfirmed(uid, pid, true); renderOverviewPastPapers(); drawTeachPastPapers('Confirmed ✓'); }
    catch (e) { b.disabled = false; alert('Could not confirm: ' + (e.code || e.message)); }
  });
  el.querySelectorAll('[data-pp-ret]').forEach(b => b.onclick = async () => {
    const [uid, pid] = b.dataset.ppRet.split('|');
    b.disabled = true;
    try { await ppReturnClaim(uid, pid); renderOverviewPastPapers(); drawTeachPastPapers('Returned to student.'); }
    catch (e) { b.disabled = false; alert('Could not return: ' + (e.code || e.message)); }
  });
  if ($('ppConfAll')) $('ppConfAll').onclick = async () => {
    if (!confirm(`Confirm all ${pend.count} provisionally ticked past papers?`)) return;
    $('ppConfAll').disabled = true;
    try {
      const upd = {};
      const rec = { at: Date.now(), by: ME ? ME.email : 'admin' };
      pend.rows.forEach(r => { upd[`${r.s.uid}/${r.p.id}`] = rec; });
      await RT.ref('school/pastPaperChecks').update(upd);
      pend.rows.forEach(r => { (PP_ADM.checks[r.s.uid] = PP_ADM.checks[r.s.uid] || {})[r.p.id] = rec; });
      renderOverviewPastPapers();
      drawTeachPastPapers(`Confirmed all ${pend.count} papers ✓`);
    } catch (e) { $('ppConfAll').disabled = false; alert('Could not confirm all: ' + (e.code || e.message)); }
  };
  el.querySelectorAll('[data-pp-cell]').forEach(b => b.onclick = async () => {
    const [uid, pid] = b.dataset.ppCell.split('|'), on = b.dataset.next === '1';
    b.disabled = true;
    const y0 = scrollY;
    try {
      await ppSetConfirmed(uid, pid, on);
      renderOverviewPastPapers();
      drawTeachPastPapers();
      scrollTo(0, y0);
    } catch (e) { b.disabled = false; alert('Could not update: ' + (e.code || e.message)); }
  });
}
