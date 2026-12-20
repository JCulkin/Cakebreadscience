/* Year 11 Past Papers tracker (14 Dec 2026):
   Teacher assigns past papers per science (target: 5 Biology + 5 Chemistry + 5 Physics = 15 overall).
   - Assigned papers (admin write, signed-in read):      RTDB school/pastPapers/{id}
   - Teacher confirmations (admin write, signed-in read): RTDB school/pastPaperChecks/{uid}/{paperId}
   - Student provisional ticks (student self-write):      Firestore users/{uid}.pastPaperClaims.{paperId}
   Students can only provisionally tick (orange); only the teacher can confirm (green).
   A bold vertical marker line on each bar moves along as papers are assigned (e.g. 2/5 Bio, 1/5 Chem, 3/15 overall). */
(function () {
  const TARGET_SCI = 5;
  const TARGET_ALL = 15;
  const SCIS = [
    { k: 'B', name: 'Biology', col: '#005e22', soft: '#dcfce7' },
    { k: 'C', name: 'Chemistry', col: '#c8001e', soft: '#fee2e2' },
    { k: 'P', name: 'Physics', col: '#d08000', soft: '#fef3c7' }
  ];
  const SCI_BY = Object.fromEntries(SCIS.map(s => [s.k, s]));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function listAll(papersMap) {
    const order = { B: 0, C: 1, P: 2 };
    return Object.entries(papersMap || {})
      .filter(([, p]) => p && typeof p === 'object' && p.title)
      .map(([id, p]) => Object.assign({ id }, p))
      .sort((a, b) => (order[a.subj] ?? 9) - (order[b.subj] ?? 9) || (a.t || 0) - (b.t || 0) || (a.title || '').localeCompare(b.title || ''));
  }

  function listActive(papersMap) {
    return listAll(papersMap).filter(p => !p.archived);
  }

  function stateOf(paperId, claims, checks) {
    if (checks && checks[paperId]) return 'confirmed';
    if (claims && claims[paperId]) return 'claimed';
    return 'todo';
  }

  function stats(papersList, claims, checks) {
    const list = Array.isArray(papersList) ? papersList : listActive(papersList);
    const by = {};
    SCIS.forEach(s => {
      const sub = list.filter(p => p.subj === s.k);
      let confirmed = 0, claimed = 0;
      sub.forEach(p => {
        const st = stateOf(p.id, claims, checks);
        if (st === 'confirmed') confirmed++;
        else if (st === 'claimed') claimed++;
      });
      by[s.k] = {
        k: s.k, name: s.name, col: s.col, soft: s.soft,
        target: TARGET_SCI,
        assigned: sub.length,
        confirmed,
        claimed,
        done: confirmed >= TARGET_SCI,
        papers: sub
      };
    });
    /* Overall progress caps each science's bar contribution at 5 so 6 Bio papers can't mask missing Physics */
    const ovConf = SCIS.reduce((n, s) => n + Math.min(TARGET_SCI, by[s.k].confirmed), 0);
    const ovClaim = SCIS.reduce((n, s) => n + Math.min(Math.max(0, TARGET_SCI - Math.min(TARGET_SCI, by[s.k].confirmed)), by[s.k].claimed), 0);
    const ovAss = SCIS.reduce((n, s) => n + Math.min(TARGET_SCI, by[s.k].assigned), 0);
    const rawConf = SCIS.reduce((n, s) => n + by[s.k].confirmed, 0);
    const rawClaim = SCIS.reduce((n, s) => n + by[s.k].claimed, 0);
    const rawAss = SCIS.reduce((n, s) => n + by[s.k].assigned, 0);
    const overall = {
      k: 'ALL', name: 'Overall', col: '#111', soft: '#f3efe5',
      target: TARGET_ALL,
      assigned: ovAss,
      rawAssigned: rawAss,
      confirmed: ovConf,
      rawConfirmed: rawConf,
      claimed: ovClaim,
      rawClaimed: rawClaim,
      done: ovConf >= TARGET_ALL
    };
    return { overall, by, list };
  }

  function ensureStyles() {
    if (document.getElementById('cbs-pp-css')) return;
    const st = document.createElement('style');
    st.id = 'cbs-pp-css';
    st.textContent = `
.pp-bar-wrap{position:relative;padding-top:18px}
.pp-bar-wrap.compact{padding-top:12px}
.pp-track{position:relative;height:18px;border:2px solid #111;border-radius:4px;background:#ebe6d9;overflow:visible}
.pp-bar-wrap.compact .pp-track{height:12px;border-width:1.5px;border-radius:3px}
.pp-fills{position:absolute;inset:0;display:flex;overflow:hidden;border-radius:2px}
.pp-fill-ok{height:100%;background:#16a34a;transition:width .25s ease}
.pp-fill-wait{height:100%;background:repeating-linear-gradient(-45deg,#f59e0b 0 6px,#fbbf24 6px 12px);transition:width .25s ease}
.pp-ticks{position:absolute;inset:0;display:flex;pointer-events:none}
.pp-ticks i{flex:1;border-right:1.5px solid rgba(17,17,17,.22)}
.pp-ticks i:last-child{border-right:0}
.pp-bar-wrap.compact .pp-ticks i{border-right-width:1px}
.pp-mark{position:absolute;top:-5px;bottom:-5px;width:3px;background:#111;transform:translateX(-50%);z-index:3;pointer-events:none;border-radius:1px;box-shadow:0 0 0 1.5px #fff}
.pp-bar-wrap.compact .pp-mark{top:-3px;bottom:-3px;width:2px;box-shadow:0 0 0 1px #fff}
.pp-mark-lbl{position:absolute;top:-17px;left:50%;transform:translateX(-50%);background:#111;color:#fde047;font:800 10.5px/1 'Barlow',Arial,sans-serif;padding:2px 5px;border-radius:3px;white-space:nowrap;letter-spacing:.2px}
.pp-mark.at-end .pp-mark-lbl{left:auto;right:-2px;transform:none}
.pp-mark.at-start .pp-mark-lbl{left:-2px;transform:none}
.pp-bar-wrap.compact .pp-mark-lbl{font-size:9px;top:-13px;padding:1px 3px}
.pp-leg{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;font-size:12.5px;color:#444}
.pp-leg-i{display:inline-flex;align-items:center;gap:5px;font-weight:700}
.pp-sw{width:13px;height:10px;border:1.5px solid #111;border-radius:2px;display:inline-block}
.pp-sw.ok{background:#16a34a}
.pp-sw.wait{background:repeating-linear-gradient(-45deg,#f59e0b 0 4px,#fbbf24 4px 8px)}
.pp-sw.line{width:3px;height:13px;border:0;background:#111;margin:0 4px}
`;
    document.head.appendChild(st);
  }

  function barHtml(st, opts) {
    ensureStyles();
    const o = opts || {};
    const target = st.target || TARGET_SCI;
    const confCapped = Math.min(target, st.confirmed || 0);
    const waitCapped = Math.min(Math.max(0, target - confCapped), st.claimed || 0);
    const assCapped = Math.min(target, st.assigned || 0);
    const okPct = (confCapped / target) * 100;
    const waitPct = (waitCapped / target) * 100;
    const markPct = (assCapped / target) * 100;
    const showLabel = !o.hideMarkLabel;
    const markCls = markPct >= 88 ? ' at-end' : markPct <= 14 ? ' at-start' : '';
    const ticks = Array.from({ length: target }, () => '<i></i>').join('');
    const markCount = st.assigned || 0;
    const tip = `${st.name}: ${st.confirmed} confirmed (green), ${st.claimed} waiting for teacher check (orange), ${markCount} set of ${target}${st.rawAssigned && st.rawAssigned !== markCount ? ` (${st.rawAssigned} total assigned)` : ''}`;
    const markHtml = assCapped > 0
      ? `<span class="pp-mark${markCls}" style="left:${markPct.toFixed(2)}%" title="${markCount} paper${markCount === 1 ? '' : 's'} set toward target">${showLabel ? `<span class="pp-mark-lbl">${markCount} set</span>` : ''}</span>`
      : '';
    return `<div class="pp-bar-wrap${o.compact ? ' compact' : ''}" title="${esc(tip)}">
      <div class="pp-track" role="img" aria-label="${esc(tip)}">
        <div class="pp-fills">
          ${okPct > 0 ? `<span class="pp-fill-ok" style="width:${okPct.toFixed(2)}%"></span>` : ''}
          ${waitPct > 0 ? `<span class="pp-fill-wait" style="width:${waitPct.toFixed(2)}%"></span>` : ''}
        </div>
        <div class="pp-ticks">${ticks}</div>
        ${markHtml}
      </div>
    </div>`;
  }

  async function rtRead(rt, path, ms = 12000) {
    if (window.CBSNet && CBSNet.rtGet) return CBSNet.rtGet(path, ms);
    if (window.CBSSchool && CBSSchool.rtGet) return CBSSchool.rtGet(rt, path, ms);
    const sdk = rt.ref(path).once('value').then(s => s.val());
    return new Promise((ok, no) => {
      const t = setTimeout(() => no(new Error('timeout')), ms);
      sdk.then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); no(e); });
    });
  }

  async function loadPapers(rt) {
    const v = await rtRead(rt, 'school/pastPapers', 12000);
    return (v && typeof v === 'object') ? v : {};
  }

  async function loadMyChecks(rt, uid) {
    if (!uid) return {};
    const v = await rtRead(rt, 'school/pastPaperChecks/' + uid, 12000);
    return (v && typeof v === 'object') ? v : {};
  }

  async function loadAllChecks(rt) {
    const v = await rtRead(rt, 'school/pastPaperChecks', 15000);
    return (v && typeof v === 'object') ? v : {};
  }

  const pendingRetries = new Map();
  const currentAuthUid = () => (window.firebase && firebase.auth && firebase.auth().currentUser && firebase.auth().currentUser.uid) || null;
  function pruneRetriesFor(activeUid) {
    for (const [k, it] of pendingRetries.entries()) {
      if (!activeUid || it.uid !== activeUid) pendingRetries.delete(k);
    }
  }
  async function toggleClaim(fs, uid, paperId, on, onSuccess) {
    if (!uid || !paperId) return false;
    const key = uid + ':' + paperId;
    const val = on ? Date.now() : null;
    try {
      if (window.CBSNet && CBSNet.fsSetMerge) {
        await CBSNet.fsSetMerge('users', uid, { pastPaperClaims: { [paperId]: val } }, { ms: 8000, mergeMaps: ['pastPaperClaims'] });
      } else if (fs) {
        await Promise.race([
          fs.collection('users').doc(uid).set({ pastPaperClaims: { [paperId]: val } }, { merge: true }),
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 8000))
        ]);
      } else {
        throw new Error('Firestore unavailable');
      }
      pendingRetries.delete(key);
      if (typeof onSuccess === 'function') { try { onSuccess(val); } catch (e) {} }
      const curUid = currentAuthUid();
      pruneRetriesFor(curUid || uid);
      if (!pendingRetries.size && window.CBSNet && CBSNet.clearSaveFailure) CBSNet.clearSaveFailure('Past Papers');
      return true;
    } catch (e) {
      const curUid = currentAuthUid();
      if (!curUid || curUid === uid) {
        pruneRetriesFor(uid);
        pendingRetries.set(key, { fs, uid, paperId, on, onSuccess });
        if (window.CBSNet && CBSNet.reportSaveFailure) {
          CBSNet.reportSaveFailure({
            area: 'Past Papers',
            detail: (e && e.message) || e,
            retry: async () => {
              const nowUid = currentAuthUid();
              pruneRetriesFor(nowUid);
              const list = [...pendingRetries.values()].filter(it => !nowUid || it.uid === nowUid);
              let lastErr = null;
              for (const it of list) {
                try { await toggleClaim(it.fs, it.uid, it.paperId, it.on, it.onSuccess); }
                catch (err) { lastErr = err; }
              }
              if (lastErr) throw lastErr;
            }
          });
        }
      }
      throw e;
    }
  }

  window.CBSPastPapers = {
    TARGET_SCI, TARGET_ALL, SCIS, SCI_BY,
    listAll, listActive, stateOf, stats,
    ensureStyles, barHtml,
    loadPapers, loadMyChecks, loadAllChecks, toggleClaim
  };
})();
