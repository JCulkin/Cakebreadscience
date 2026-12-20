/* Cakebread Science — Revision Notes manual completion tracker.
   Students tick off Revision Notes when finished reading. Completion-only:
   never grants XP, game moves, or spec-point securing credit.
   Stored in Firestore users/{uid}.notesRead = { biology_2b: <ms timestamp>, ... }
   (null when unticked) + localStorage['cbs.notesRead.<uid|anon>'] mirror. */
(function () {
  if (window.CBSNotesRead) return;

  const LS_PREFIX = 'cbs.notesRead.';
  const SUBJ_NAMES = { biology: 'Biology', chemistry: 'Chemistry', physics: 'Physics' };
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  let uid = null;
  let data = readLocal('anon');
  let fetchedUid = null;
  const subs = [];

  function normKey(raw) {
    if (!raw) return '';
    let s = String(raw).trim().toLowerCase();
    const m = s.match(/(?:^|\/)(?:lessons\/)?(biology|chemistry|physics)[/_]([0-9]+[a-z0-9]*)(?:\/|$)/);
    if (m) return m[1] + '_' + m[2];
    return s.replace(/^\/+|\/+$/g, '').replace(/[^a-z0-9_]+/g, '_');
  }

  function fmtKey(key) {
    const k = normKey(key);
    const m = k.match(/^(biology|chemistry|physics)_([0-9]+[a-z0-9]*)$/);
    if (!m) return k;
    return (SUBJ_NAMES[m[1]] || m[1]) + ' ' + m[2];
  }

  function fmtShortDate(ts) {
    if (!ts) return '';
    try {
      const d = new Date(ts);
      return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
    } catch (e) { return ''; }
  }

  function cleanMap(obj) {
    const out = {};
    if (!obj || typeof obj !== 'object') return out;
    Object.keys(obj).forEach(k => {
      const v = obj[k];
      if (typeof v === 'number' && v > 0) out[normKey(k)] = v;
    });
    return out;
  }

  function readLocal(id) {
    try { return cleanMap(JSON.parse(localStorage.getItem(LS_PREFIX + id) || '{}')); } catch (e) { return {}; }
  }

  function writeLocal(id, map) {
    try { localStorage.setItem(LS_PREFIX + id, JSON.stringify(map)); } catch (e) {}
  }

  function emit() {
    const snap = getMap();
    subs.forEach(fn => { try { fn(snap, uid); } catch (e) {} });
  }

  function getMap() { return Object.assign({}, data); }
  function isRead(topic) { return data[normKey(topic)] || 0; }
  function count() { return Object.keys(data).length; }

  const dirtyKeys = new Set();

  function persistKey(k, val) {
    const targetUid = uid;
    if (!targetUid) return;
    const payload = { notesRead: {} };
    payload.notesRead[k] = val;
    const retry = () => {
      if (uid !== targetUid) return;
      return persistKey(k, val);
    };
    const onOk = () => {
      if (uid !== targetUid) return;
      dirtyKeys.delete(k);
      if (window.CBSNet && CBSNet.clearSaveFailure) CBSNet.clearSaveFailure('Revision Notes');
    };
    const onErr = e => {
      console.warn('[notes-read] Firestore save failed', e);
      if (uid !== targetUid) return;
      if (window.CBSNet && CBSNet.reportSaveFailure) CBSNet.reportSaveFailure({ area: 'Revision Notes', detail: (e && e.message) || e, retry });
    };
    if (window.CBSNet && CBSNet.fsSetMerge) {
      return CBSNet.fsSetMerge('users', targetUid, payload, { mergeMaps: ['notesRead'], ms: 8000 }).then(onOk, onErr);
    }
    if (window.firebase && firebase.apps && firebase.apps.length && firebase.firestore) {
      return Promise.race([
        firebase.firestore().collection('users').doc(targetUid).set(payload, { merge: true }),
        new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 8000))
      ]).then(onOk, onErr);
    }
  }

  function setRead(topic, on) {
    const k = normKey(topic);
    if (!k) return 0;
    const ts = on ? Date.now() : 0;
    if (ts) data[k] = ts;
    else delete data[k];
    dirtyKeys.add(k);
    writeLocal(uid || 'anon', data);
    persistKey(k, ts || null);
    emit();
    return ts;
  }

  function onChange(fn) {
    if (typeof fn === 'function') subs.push(fn);
  }

  async function syncFromCloud(u) {
    if (!u || !u.uid || u.uid === fetchedUid) return;
    fetchedUid = u.uid;
    uid = u.uid;
    dirtyKeys.clear();
    const localU = readLocal(uid);
    const localAnon = readLocal('anon');
    data = Object.assign({}, localAnon, localU);
    writeLocal(uid, data);
    emit();

    const reqUid = u.uid;
    let remoteDoc = null;
    try {
      if (window.CBSNet && CBSNet.fsGet) {
        const snap = await CBSNet.fsGet('users', reqUid, 7000);
        remoteDoc = snap && snap.exists ? snap.data() : null;
      } else if (window.firebase && firebase.apps && firebase.apps.length && firebase.firestore) {
        const snap = await Promise.race([
          firebase.firestore().collection('users').doc(reqUid).get(),
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 8000))
        ]);
        remoteDoc = snap && snap.exists ? snap.data() : null;
      }
    } catch (e) {
      console.warn('[notes-read] Firestore load failed', e);
      if (fetchedUid === reqUid) fetchedUid = null;
      return;
    }
    if (uid !== reqUid) return;

    const rawRemote = (remoteDoc && remoteDoc.notesRead && typeof remoteDoc.notesRead === 'object') ? remoteDoc.notesRead : {};
    const remote = cleanMap(rawRemote);
    const merged = Object.assign({}, remote);
    const toPush = {};
    Object.keys(localAnon).forEach(k => {
      if (!merged[k] && rawRemote[k] !== null) { merged[k] = localAnon[k]; toPush[k] = localAnon[k]; }
    });
    dirtyKeys.forEach(k => {
      if (data[k]) merged[k] = data[k];
      else delete merged[k];
    });
    data = merged;
    writeLocal(reqUid, data);
    const clearAnon = () => { try { localStorage.removeItem(LS_PREFIX + 'anon'); } catch (e) {} };
    if (Object.keys(toPush).length) {
      const pushAnon = () => {
        if (uid !== reqUid) return;
        const p = (window.CBSNet && CBSNet.fsSetMerge)
          ? CBSNet.fsSetMerge('users', reqUid, { notesRead: toPush }, { mergeMaps: ['notesRead'], ms: 8000 })
          : (window.firebase && firebase.firestore
              ? Promise.race([firebase.firestore().collection('users').doc(reqUid).set({ notesRead: toPush }, { merge: true }), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 8000))])
              : Promise.reject(new Error('offline')));
        return p.then(() => {
          if (uid !== reqUid) return;
          clearAnon();
          if (window.CBSNet && CBSNet.clearSaveFailure) CBSNet.clearSaveFailure('Revision Notes');
        }).catch(e => {
          console.warn('[notes-read] anon merge failed', e);
          if (uid === reqUid && window.CBSNet && CBSNet.reportSaveFailure) {
            CBSNet.reportSaveFailure({ area: 'Revision Notes', detail: (e && e.message) || e, retry: pushAnon });
          }
        });
      };
      pushAnon();
    } else if (Object.keys(localAnon).length) {
      clearAnon();
    }
    emit();
  }

  let authHooked = false;
  function hookAuth() {
    if (authHooked) return true;
    if (!window.firebase || !firebase.auth || !window.firebaseConfig) return false;
    try {
      if (!firebase.apps.length) firebase.initializeApp(window.firebaseConfig);
      authHooked = true;
      firebase.auth().onAuthStateChanged(u => {
        if (u && u.uid) {
          syncFromCloud(u);
        } else {
          uid = null;
          fetchedUid = null;
          data = readLocal('anon');
          emit();
        }
      });
      return true;
    } catch (e) { return false; }
  }

  // Try immediately, and re-check briefly if auth-gate.js loads Firebase lazily
  if (!hookAuth()) {
    let tries = 0;
    const timer = setInterval(() => {
      tries++;
      if (hookAuth() || tries >= 60) clearInterval(timer);
    }, 350);
    if (typeof window !== 'undefined') window.addEventListener('load', () => { if (hookAuth()) clearInterval(timer); }, { once: true });
  }

  /* ---------- Lesson page end-of-notes completion card ---------- */
  function injectStyle() {
    if (document.getElementById('cbs-notes-read-css')) return;
    const st = document.createElement('style');
    st.id = 'cbs-notes-read-css';
    st.textContent = `
.nr-card{margin:24px 0 18px;padding:16px 18px;background:#fff;border:2.5px solid #111;border-left:8px solid var(--acc,#005e22);box-shadow:0 4px 0 rgba(0,0,0,.1);display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}
.nr-card.done{background:#ecfdf5;border-color:#15803d;border-left-color:#15803d}
.nr-info{flex:1;min-width:220px}
.nr-title{font:800 18px/1.2 'Barlow Condensed',Arial,sans-serif;text-transform:uppercase;letter-spacing:.4px;color:#111}
.nr-card.done .nr-title{color:#14532d}
.nr-sub{font-size:13.5px;color:#555;margin-top:3px;line-height:1.35}
.nr-acts{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.nr-btn{font:800 16px 'Barlow Condensed',Arial,sans-serif;text-transform:uppercase;letter-spacing:.5px;padding:9px 16px;border:2px solid #111;background:#111;color:#fff;cursor:pointer;display:inline-flex;align-items:center;gap:7px;box-shadow:0 3px 0 rgba(0,0,0,.22)}
.nr-btn:hover{background:#005e22;border-color:#005e22}
.nr-card.done .nr-btn{background:#fff;color:#14532d;border-color:#15803d;box-shadow:none;font-size:14px;padding:6px 12px}
.nr-card.done .nr-btn:hover{background:#dcfce7}
@media print{.nr-card{display:none!important}}`;
    (document.head || document.documentElement).appendChild(st);
  }

  function mountLessonCard(topicHint) {
    if (typeof document === 'undefined') return;
    if (document.getElementById('cbsNotesReadCard')) return;
    const k = normKey(topicHint || (document.body && document.body.dataset && document.body.dataset.topic) || location.pathname);
    if (!k || !/^(biology|chemistry|physics)_/.test(k)) return;
    const steps = [...document.querySelectorAll('section.step')];
    const target = document.getElementById('check') || steps[steps.length - 1];
    if (!target) return;

    injectStyle();
    const card = document.createElement('div');
    card.id = 'cbsNotesReadCard';
    card.className = 'nr-card';
    const anchor = target.querySelector('.next-hub') || target.querySelector('.practise');
    if (anchor) target.insertBefore(card, anchor);
    else target.appendChild(card);

    function paint() {
      const ts = isRead(k);
      card.classList.toggle('done', !!ts);
      const syncHint = uid ? 'Synced to your account.' : 'Saved in this browser · sign in to sync across devices.';
      if (ts) {
        card.innerHTML = `<div class="nr-info"><div class="nr-title">✓ Revision notes read${ts ? ' · ' + fmtShortDate(ts) : ''}</div><div class="nr-sub">Ticked off for your own tracking (does not count toward game XP or turning spec points green). ${syncHint}</div></div><div class="nr-acts"><button type="button" class="nr-btn" id="nrToggleBtn">Untick</button></div>`;
      } else {
        card.innerHTML = `<div class="nr-info"><div class="nr-title">Finished reading these revision notes?</div><div class="nr-sub">Tick them off to keep track of what you've covered — completion only (no XP or spec-point securing). ${syncHint}</div></div><div class="nr-acts"><button type="button" class="nr-btn" id="nrToggleBtn">☐ Mark as read</button></div>`;
      }
      const btn = card.querySelector('#nrToggleBtn');
      if (btn) btn.onclick = () => setRead(k, !isRead(k));
    }

    onChange(paint);
    paint();
  }

  window.CBSNotesRead = { normKey, fmtKey, fmtShortDate, getMap, isRead, count, setRead, onChange, mountLessonCard };
})();
