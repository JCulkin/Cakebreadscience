/* Cakebread Science — Admin Misconception & Reteach Radar */
/* Teaching-ready Misconception & Reteach Radar (27 Nov 2026): groups student misses + over-confident blind spots by year/KS and spec point,
   linking directly to the exact Class Slide (js/lesson-slides.js), a 5-question board reteach quiz, or 2-day spaced homework. */
function drawTeachRadar() {
  const el = $('p-teach'), S = CBSSchool, R = TCH.radar;
  const SL = window.LESSON_SLIDES || { byPt: {}, bySub: {} };
  const inGrp = s => R.grp === 'all' ? true : R.grp === 'ks3' ? (s.year === 8 || s.year === 9) : R.grp === 'ks4' ? (s.year === 10 || s.year === 11) : s.year === +R.grp;
  const kids = D.students.filter(s => s.used && inGrp(s));
  const cut = R.days > 0 ? dstr(Date.now() - R.days * DAY) : '';
  const byPt = {};
  const ensure = k => byPt[k] || (byPt[k] = { k, n: 0, r: 0, miss: 0, whoMiss: new Set(), overConf: new Set(), qs: {} });
  kids.forEach(s => {
    const pq = (s.prog && s.prog.q) || {};
    Object.entries(pq).forEach(([qid, x]) => {
      const q = QBYID[qid]; if (!q || !q.s) return;
      if (R.subj && q.s[0] !== R.subj) return;
      if (cut && x.l && x.l < cut && !(s.prog.weak && s.prog.weak[q.s] && s.prog.weak[q.s] >= cut)) return;
      const attempts = x.n || 0, right = x.r || 0, missed = Math.max(0, attempts - right);
      if (!attempts) return;
      const b = ensure(q.s);
      b.n += attempts; b.r += right; b.miss += missed;
      if (missed > 0) {
        b.whoMiss.add(s.uid);
        const qb = b.qs[qid] || (b.qs[qid] = { id: qid, miss: 0, n: 0, r: 0 });
        qb.miss += missed; qb.n += attempts; qb.r += right;
      }
    });
    if (R.showConf && s.conf) {
      Object.entries(s.conf).forEach(([pk, v]) => {
        if (v !== 3 || !QE.POINT_QS[pk]) return;
        if (R.subj && pk[0] !== R.subj) return;
        const ps = s.a && s.a.points && s.a.points[pk];
        if (ps === 's') return;
        ensure(pk).overConf.add(s.uid);
      });
    }
  });
  const rows = Object.values(byPt)
    .filter(b => b.miss > 0 || (R.showConf && b.overConf.size > 0))
    .map(b => {
      const pct = b.n ? Math.round(b.r / b.n * 100) : null;
      const topQ = Object.values(b.qs).sort((a, c) => c.miss - a.miss)[0] || null;
      const prio = b.whoMiss.size * 3.5 + (pct != null ? (100 - pct) / 14 : 0) + b.overConf.size * 2.5 + Math.min(b.miss, 20) * 0.25;
      return Object.assign(b, { pct, topQ, prio });
    })
    .sort((a, c) => c.prio - a.prio)
    .slice(0, 35);

  const grpLabel = R.grp === 'all' ? 'All years' : R.grp === 'ks3' ? 'KS3 (Y8–9)' : R.grp === 'ks4' ? 'KS4 (Y10–11)' : 'Year ' + R.grp;
  const hwYear = ['8', '9', '10', '11'].includes(R.grp) ? +R.grp : (R.grp === 'ks3' || R.grp === 'ks4') ? R.grp : 10;
  const isLiveHost = typeof ON_LIVE !== 'undefined' ? ON_LIVE : (window.CBSNet && CBSNet.IS_LIVE);
  const rowHtml = b => {
    const pt = S.POINT[b.k] || { id: b.k.slice(1), text: '', sub: '' };
    const sub = pt.sub && S.SUBS[pt.sub];
    const sl = SL.byPt[b.k] || (pt.sub && SL.bySub[pt.sub] ? { url: SL.bySub[pt.sub].url, n: 1, title: SL.bySub[pt.sub].title } : null);
    const slBlockedLive = !!(sl && isLiveHost && /\/draft\//.test(sl.url || ''));
    const qObj = b.topQ && QBYID[b.topQ.id];
    const qSnip = qObj ? esc(strip(qObj.q || '(calculation / diagram)')).slice(0, 120) : '';
    const slideBtn = sl && !slBlockedLive
      ? `<a class="btn sm" style="background:#005e22;border-color:#005e22;color:#fff" href="${esc(sl.url)}?slide=${sl.n}&amp;reveal=1#present" target="_blank" title="Open projector deck directly on Slide ${sl.n}: ${esc(sl.title)}">🎬 Slide ${sl.n}: ${esc((sl.title || 'Open deck').slice(0, 26))}</a>`
      : slBlockedLive
        ? `<span class="small muted" title="Unfrozen draft deck — available on staging preview">Draft deck (staging)</span>`
        : `<span class="small muted">No slide deck yet</span>`;
    return `<tr>
      <td><span class="subj ${b.k[0]}"><b>${esc(b.k)}</b></span>${sub ? `<div class="small muted">${esc(sub.key.slice(1))} ${esc(sub.name)}</div>` : ''}</td>
      <td><div>${esc(strip(pt.text)).slice(0, 130)}${strip(pt.text).length > 130 ? '…' : ''}</div>
        ${qSnip ? `<div class="small muted" style="margin-top:3px"><b>Most missed:</b> ${qSnip} (${b.topQ.r}/${b.topQ.n} right)</div>` : ''}</td>
      <td class="n">${b.pct != null ? `<span class="pct ${b.pct < 55 ? 'low' : ''}">${b.pct}%</span><div class="small muted">${b.r}/${b.n}</div>` : '<span class="muted">—</span>'}</td>
      <td class="n">${b.whoMiss.size ? `<b>${b.whoMiss.size}</b> missed` : '<span class="muted">0</span>'}${b.overConf.size ? `<div style="margin-top:3px"><span class="tag amber" title="Rated Confident on Spec Tracker without 2-day proof">⚠️ ${b.overConf.size} over-confident</span></div>` : ''}</td>
      <td><div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center">${slideBtn}
        <a class="btn alt sm" href="/quiz/quiz.html?subs=${encodeURIComponent(b.k)}&amp;n=5&amp;auto=1" target="_blank" title="Launch a 5-question board reteach quiz on ${esc(b.k)}">⚡ Reteach 5-Q</a>
        <button class="btn alt sm" data-rhw="${esc(pt.sub || b.k)}" data-rtitle="${esc((sub ? sub.name : b.k) + ' reteach')}">📌 Set 2-day HW</button>
      </div></td>
    </tr>`;
  };

  el.innerHTML = teachBar('radar')
    + `<div class="card">
        <h2 style="display:flex;gap:8px;align-items:baseline;flex-wrap:wrap">🎯 Misconception &amp; Reteach Radar <span class="small muted" style="text-transform:none;font-family:Barlow,Arial,sans-serif;font-weight:600">Pick a year group to see where students are stumbling and jump straight to the exact Class Slide to reteach it.</span></h2>
        <div class="toolbar" style="margin-top:10px">
          <select id="rGrp"><option value="8"${R.grp === '8' ? ' selected' : ''}>Year 8</option><option value="9"${R.grp === '9' ? ' selected' : ''}>Year 9</option><option value="10"${R.grp === '10' ? ' selected' : ''}>Year 10</option><option value="11"${R.grp === '11' ? ' selected' : ''}>Year 11</option><option value="ks3"${R.grp === 'ks3' ? ' selected' : ''}>KS3 (Years 8–9)</option><option value="ks4"${R.grp === 'ks4' ? ' selected' : ''}>KS4 (Years 10–11)</option><option value="all"${R.grp === 'all' ? ' selected' : ''}>All years</option></select>
          <select id="rDays"><option value="14"${R.days === 14 ? ' selected' : ''}>Active in last 14 days</option><option value="30"${R.days === 30 ? ' selected' : ''}>Active in last 30 days</option><option value="0"${R.days === 0 ? ' selected' : ''}>All time</option></select>
          <select id="rSubj"><option value=""${!R.subj ? ' selected' : ''}>All sciences</option><option value="B"${R.subj === 'B' ? ' selected' : ''}>Biology</option><option value="C"${R.subj === 'C' ? ' selected' : ''}>Chemistry</option><option value="P"${R.subj === 'P' ? ' selected' : ''}>Physics</option></select>
          <label class="small"><input type="checkbox" id="rConf"${R.showConf ? ' checked' : ''}> Include over-confident blind spots</label>
          <a class="btn sm" style="margin-left:auto;background:#facc15;color:#111" href="/quiz/quiz.html?warmup=1" target="_blank">🔥 Warm-Up ↗</a>
        </div>
        <p class="small muted" style="margin-bottom:10px">Showing <b>${rows.length}</b> priority spec point${rows.length === 1 ? '' : 's'} across <b>${kids.length}</b> active student${kids.length === 1 ? '' : 's'} in <b>${esc(grpLabel)}</b>. Ranked by students struggling + low % right + over-confident tracker ratings.</p>
        ${rows.length ? `<div class="wrapx"><table><thead><tr><th>Spec</th><th>Point &amp; top missed question</th><th class="n">% right</th><th class="n">Students</th><th>Teach from board</th></tr></thead><tbody>${rows.map(rowHtml).join('')}</tbody></table></div>` : `<p class="muted">No recorded misses or over-confident blind spots for ${esc(grpLabel)} in this window yet.</p>`}
      </div>`;
  el.querySelectorAll('[data-ty]').forEach(b => b.onclick = () => { TCH.y = ['all', 'work', 'radar', 'pastpapers', 'ks3', 'ks4'].includes(b.dataset.ty) ? b.dataset.ty : +b.dataset.ty; TCH.form = false; drawTeach(); });
  $('rGrp').onchange = e => { R.grp = e.target.value; drawTeachRadar(); };
  $('rDays').onchange = e => { R.days = +e.target.value; drawTeachRadar(); };
  $('rSubj').onchange = e => { R.subj = e.target.value; drawTeachRadar(); };
  $('rConf').onchange = e => { R.showConf = e.target.checked; drawTeachRadar(); };
  el.querySelectorAll('[data-rhw]').forEach(b => b.onclick = () => {
    TCH.y = hwYear;
    TCH.prefill = { title: b.dataset.rtitle || 'Reteach mission', items: [b.dataset.rhw] };
    TCH.form = true;
    drawTeach();
    setTimeout(() => $('aForm') && $('aForm').scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  });
}
/* "All years" (user, 17 Nov): every sub-topic × Year 8–11 tick boxes in one table, to compare and fill in everyone at once */
