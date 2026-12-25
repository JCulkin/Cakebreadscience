window.firebaseConfig = {
    apiKey: "AIzaSyANnocUqbtGDJgHj1MtnhCdhmnUfJnTJb8",
    authDomain: "elevenstudents-76f31.firebaseapp.com",
    databaseURL: "https://elevenstudents-76f31-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "elevenstudents-76f31",
    storageBucket: "elevenstudents-76f31.firebasestorage.app",
    messagingSenderId: "692298982954",
    appId: "1:692298982954:web:d0aeab82f81dd18af8c553",
    measurementId: "G-W9RMF38FLL"
};

/* Staging-only Year 10 student simulator loader (does nothing on live cakebreadscience.com or /admin/).
   Loaded synchronously only when simulation mode is active so it wraps window.firebase before compat SDKs initialize. */
(function () {
  try {
    if (typeof location === 'undefined' || /^(www\.)?cakebreadscience\.com$/i.test(location.hostname)) return;
    if (/^\/admin(\/|$)/.test(location.pathname || '')) return;
    if (localStorage.getItem('cbs.sim.y10') === '1' && !window.CBSSim) {
      var xhr = new XMLHttpRequest();
      xhr.open('GET', '/js/staging-sim.js', false);
      xhr.send(null);
      if (xhr.status >= 200 && xhr.status < 300 && xhr.responseText) (0, eval)(xhr.responseText);
    }
  } catch (e) {}
})();

/* School Wi-Fi transport layer (27 Nov 2026):
   - Auto-configures Firestore with experimentalAutoDetectLongPolling so SSL-inspecting school proxies don't stall streams.
   - Provides full HTTPS REST fallbacks for RTDB (get/set/update/push/ETag transactions) and Firestore (get/merge-set),
     routed through same-origin /_fb/rtdb/* and /_fb/fs/* Netlify proxies on live/staging hosts so school filters that
     block WebSockets or *.firebasedatabase.app / firestore.googleapis.com don't break Questing, Breadventure Land, or To do.
   - Tracks recent failures and provides probe() for bottom-of-screen diagnostics. */
(function () {
  if (window.CBSNet) return;
  const CFG = window.firebaseConfig || {};
  const IS_LIVE = typeof location !== 'undefined' && /^(www\.)?cakebreadscience\.com$/i.test(location.hostname || '');
  const RTDB_DIRECT = String(CFG.databaseURL || '').replace(/\/+$/, '');
  const FS_DIRECT = CFG.projectId ? `https://firestore.googleapis.com/v1/projects/${CFG.projectId}/databases/(default)/documents` : '';
  const USE_PROXY = typeof location !== 'undefined' && /^https?:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/.test(location.hostname);
  const RTDB_PROXY = '/_fb/rtdb';
  const FS_PROXY = '/_fb/fs';
  const K_RT = 'cbs.net.rtdb', K_FS = 'cbs.net.fs';
  const K_RT_VIA = 'cbs.net.rtdb.via', K_FS_VIA = 'cbs.net.fs.via', K_CLK = 'cbs.net.clk';
  const ssGet = k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  const ssSet = (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} };
  const clean = p => String(p || '').replace(/^\/+|\/+$/g, '');
  const encPath = p => clean(p).split('/').filter(Boolean).map(encodeURIComponent).join('/');
  const within = (p, ms = 12000, label = 'timeout') => new Promise((ok, no) => {
    const t = setTimeout(() => no(new Error(label)), ms);
    Promise.resolve(p).then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); no(e); });
  });

  const log = [];
  let lastTransport = { rtdb: 'auto', fs: 'auto' };
  function note(op, path, err) {
    const msg = err && err.message ? err.message : String(err || 'unknown error');
    log.push({ t: Date.now(), op, path: path || '', msg: msg.slice(0, 180) });
    if (log.length > 25) log.shift();
  }

  /* Track whether RTDB WebSocket SDK is actually connected + tamper-resistant server clock offset */
  let rtConnected = false, rtWatched = false, fsConfigured = false, serverOffsetMs = 0, clockCalibrated = false;
  const ADMIN_SET = new Set(['culkincakebread@gmail.com', 'stem@elevenschool.com']);
  function noteDateHeader(res) {
    try {
      if (!res || !res.headers || typeof res.headers.get !== 'function') return;
      const raw = res.headers.get('date');
      if (!raw) return;
      const srv = Date.parse(raw);
      if (isFinite(srv)) {
        serverOffsetMs = srv - Date.now();
        clockCalibrated = true;
        ssSet(K_CLK, JSON.stringify({ off: serverOffsetMs, at: Date.now() }));
      }
    } catch (e) {}
  }
  function nowMs() { return Date.now() + serverOffsetMs; }
  function localDstr(ms) {
    const d = new Date(ms);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function allowDateOverride() {
    if (typeof location === 'undefined' || IS_LIVE) return false;
    if (/^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/i.test(location.hostname || '') || window.CBSSim) return true;
    let u = null;
    try {
      if (window.firebase && firebase.apps && firebase.apps.length && firebase.auth) u = firebase.auth().currentUser;
    } catch (e) {}
    const em = u && u.email ? String(u.email).toLowerCase() : '';
    return !!(em && (ADMIN_SET.has(em) || (Array.isArray(window.ADMIN_EMAILS) && window.ADMIN_EMAILS.some(x => String(x).toLowerCase() === em))));
  }
  function todayStr() {
    if (allowDateOverride() && typeof location !== 'undefined') {
      const m = /[?&]today=(\d{4}-\d{2}-\d{2})/.exec(location.search || '');
      if (m) return m[1];
    }
    return localDstr(nowMs());
  }
  function watchRt() {
    if (rtWatched || !window.firebase || !firebase.database) return;
    try {
      if (!firebase.apps.length) firebase.initializeApp(CFG);
      rtWatched = true;
      firebase.database().ref('.info/connected').on('value', s => { rtConnected = !!s.val(); });
      firebase.database().ref('.info/serverTimeOffset').on('value', s => {
        const v = Number(s && s.val());
        if (isFinite(v)) { serverOffsetMs = v; clockCalibrated = true; }
      });
    } catch (e) {}
  }
  function fsDb() {
    if (!window.firebase || !firebase.firestore) return null;
    if (!firebase.apps.length) firebase.initializeApp(CFG);
    const db = firebase.firestore();
    if (!fsConfigured) {
      fsConfigured = true;
      try { if (typeof db.settings === 'function') db.settings({ experimentalAutoDetectLongPolling: true, merge: true }); } catch (e) {}
    }
    return db;
  }
  function rtDb() {
    if (!window.firebase || !firebase.database) return null;
    if (!firebase.apps.length) firebase.initializeApp(CFG);
    watchRt();
    return firebase.database();
  }
  async function token(ms = 6000) {
    const u = window.firebase && firebase.auth && firebase.auth().currentUser;
    if (!u || typeof u.getIdToken !== 'function') return null;
    return within(u.getIdToken(), ms, 'auth token timeout');
  }
  function hasRealAuth() {
    const u = window.firebase && firebase.auth && firebase.auth().currentUser;
    return !!(u && typeof u.getIdToken === 'function');
  }

  /* ---------- RTDB REST (direct first to save proxy bandwidth, sticky same-origin proxy failover on school Wi-Fi) ---------- */
  async function rtFetch(path, opts = {}, ms = 12000) {
    const isPub = !!(opts && opts.public);
    const isSilent = !!(opts && opts.silent);
    let tok = null;
    try { tok = await token(); } catch (e) { if (!isPub) throw e; }
    const ep = encPath(path);
    const preferProxy = USE_PROXY && ssGet(K_RT_VIA) === 'proxy';
    const bases = USE_PROXY ? (preferProxy ? [RTDB_PROXY, RTDB_DIRECT] : [RTDB_DIRECT, RTDB_PROXY]) : [RTDB_DIRECT];
    const fetchOpts = Object.assign({}, opts);
    delete fetchOpts.public;
    delete fetchOpts.silent;
    const t0 = Date.now();
    let lastErr = null, refreshed = false;
    for (let i = 0; i < bases.length; i++) {
      const base = bases[i]; if (!base) continue;
      const isProxy = base === RTDB_PROXY;
      const rem = Math.max(2500, ms - (Date.now() - t0));
      const attemptMs = (!isProxy && bases.length > 1 && i === 0 && !refreshed)
        ? Math.max(1500, Math.min(2500, Math.floor(ms * 0.35)))
        : rem;
      const qParts = [];
      if (tok) qParts.push(`auth=${encodeURIComponent(tok)}`);
      if (isSilent) qParts.push('print=silent');
      const qs = qParts.length ? '?' + qParts.join('&') : '';
      const url = `${base}${ep ? '/' + ep : ''}.json${qs}`;
      const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = ac ? setTimeout(() => ac.abort(), attemptMs) : null;
      try {
        const res = await within(fetch(url, Object.assign({ cache: 'no-store' }, fetchOpts, ac ? { signal: ac.signal } : {})), attemptMs, `HTTP timeout (${isProxy ? 'proxy' : 'direct'})`);
        if (timer) clearTimeout(timer);
        noteDateHeader(res);
        const ct = res.headers.get('content-type') || '';
        if (res.status === 412) {
          if (/text\/html/i.test(ct) && i + 1 < bases.length) { lastErr = new Error(`RTDB ${isProxy ? 'proxy' : 'direct'} HTML 412`); continue; }
          if (isProxy && i > 0) ssSet(K_RT_VIA, 'proxy');
          return { status: 412, etag: res.headers.get('etag'), data: await res.json().catch(() => null), via: isProxy ? 'proxy' : 'direct' };
        }
        if (res.status === 401 && !refreshed && hasRealAuth()) {
          refreshed = true;
          try { tok = await within(firebase.auth().currentUser.getIdToken(true), 4000, 'auth refresh timeout'); i--; continue; } catch (e2) {}
        }
        if (res.status === 404 && isProxy && i + 1 < bases.length) { lastErr = new Error('proxy 404'); continue; }
        if (!res.ok) {
          const txt = await res.text().catch(() => '');
          const isFbJson = /application\/json/i.test(ct) || /^\s*\{[\s\S]*"error"/i.test(txt);
          const err = new Error(`RTDB ${isProxy ? 'proxy' : 'direct'} HTTP ${res.status}${txt ? ': ' + txt.slice(0, 80) : ''}`);
          if ((res.status === 401 || res.status === 403) && (isFbJson || i + 1 >= bases.length)) { err.fatal = true; throw err; } // real Firebase auth/rule denial (let school-filter HTML/text 403 fall over to proxy)
          lastErr = err; continue;
        }
        if (/text\/html/i.test(ct) || (isSilent && res.status !== 204 && !/application\/json/i.test(ct))) {
          lastErr = new Error(`RTDB ${isProxy ? 'proxy' : 'direct'} unexpected ${res.status} (${ct || 'no content-type'})`);
          continue;
        }
        const data = isSilent ? null : await res.json();
        if (isProxy && i > 0) ssSet(K_RT_VIA, 'proxy');
        lastTransport.rtdb = isProxy ? 'proxy' : 'direct-rest';
        return { status: res.status, etag: res.headers.get('etag'), data, via: isProxy ? 'proxy' : 'direct' };
      } catch (e) {
        if (timer) clearTimeout(timer);
        lastErr = e;
        if (e && e.fatal) throw e;
      }
    }
    throw lastErr || new Error('RTDB request failed');
  }

  function preferRestRt() {
    if (ssGet(K_RT) === 'rest') return true;
    return !rtConnected && USE_PROXY && hasRealAuth();
  }

  async function rtGet(path, ms = 12000, opts = {}) {
    const db = rtDb();
    const isPub = !!(opts && opts.public);
    const canRest = hasRealAuth() || isPub;
    if (!db && !canRest) throw new Error('Firebase offline');
    if (canRest && ssGet(K_RT) === 'rest') {
      try { return (await rtFetch(path, { method: 'GET', public: isPub }, ms)).data; }
      catch (e) { note('rtGet', path, e); throw e; }
    }
    if (!canRest) {
      try {
        const snap = await within(db.ref(clean(path)).once('value'), ms, 'RTDB SDK timeout');
        lastTransport.rtdb = 'sdk'; return snap.val();
      } catch (e) { note('rtGet', path, e); throw e; }
    }
    let sdkDone = false;
    const sdk = db ? db.ref(clean(path)).once('value').then(s => { sdkDone = true; lastTransport.rtdb = 'sdk'; return s.val(); }) : Promise.reject(new Error('no sdk'));
    const rest = (async () => {
      const delay = rtConnected ? 1500 : 350;
      await new Promise(r => setTimeout(r, delay));
      if (sdkDone) throw new Error('sdk won');
      const r = await rtFetch(path, { method: 'GET', public: isPub }, Math.max(3000, ms - delay - 200));
      if (!sdkDone) ssSet(K_RT, 'rest');
      return r.data;
    })();
    const race = Promise.any ? Promise.any([sdk, rest]) : sdk;
    try { return await within(race, ms, `RTDB read timeout (${clean(path)})`); }
    catch (e) {
      const msg = e && e.errors ? e.errors.map(x => x && x.message).filter(m => m && m !== 'sdk won').join(' | ') : (e && e.message) || String(e);
      const err = new Error(msg || 'RTDB read failed');
      note('rtGet', path, err); throw err;
    }
  }

  async function rtSet(path, val, ms = 12000) {
    const db = rtDb();
    const canRest = hasRealAuth();
    if (canRest && preferRestRt()) {
      try {
        await rtFetch(path, { method: 'PUT', silent: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(val === undefined ? null : val) }, ms);
        ssSet(K_RT, 'rest'); return;
      } catch (e) { note('rtSet', path, e); throw e; }
    }
    if (!db) {
      if (!canRest) throw new Error('Firebase offline');
      try { await rtFetch(path, { method: 'PUT', silent: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(val === undefined ? null : val) }, ms); return; }
      catch (e) { note('rtSet', path, e); throw e; }
    }
    try {
      await within(db.ref(clean(path)).set(val), canRest ? Math.min(3500, ms) : ms, 'RTDB SDK write timeout');
      lastTransport.rtdb = 'sdk';
    } catch (e) {
      if (!canRest) { note('rtSet', path, e); throw e; }
      try {
        await rtFetch(path, { method: 'PUT', silent: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(val === undefined ? null : val) }, ms);
        ssSet(K_RT, 'rest');
      } catch (e2) {
        const err = new Error(`SDK: ${e.message}; REST: ${e2.message}`);
        note('rtSet', path, err); throw err;
      }
    }
  }

  async function rtUpdate(path, fields, ms = 12000) {
    const db = rtDb();
    const canRest = hasRealAuth();
    if (canRest && preferRestRt()) {
      try {
        await rtFetch(path, { method: 'PATCH', silent: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(fields || {}) }, ms);
        ssSet(K_RT, 'rest'); return;
      } catch (e) { note('rtUpdate', path, e); throw e; }
    }
    if (!db) {
      if (!canRest) throw new Error('Firebase offline');
      try { await rtFetch(path, { method: 'PATCH', silent: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(fields || {}) }, ms); return; }
      catch (e) { note('rtUpdate', path, e); throw e; }
    }
    try {
      await within(db.ref(clean(path)).update(fields), canRest ? Math.min(3500, ms) : ms, 'RTDB SDK update timeout');
      lastTransport.rtdb = 'sdk';
    } catch (e) {
      if (!canRest) { note('rtUpdate', path, e); throw e; }
      try {
        await rtFetch(path, { method: 'PATCH', silent: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(fields || {}) }, ms);
        ssSet(K_RT, 'rest');
      } catch (e2) {
        const err = new Error(`SDK: ${e.message}; REST: ${e2.message}`);
        note('rtUpdate', path, err); throw err;
      }
    }
  }

  async function rtPush(path, val, ms = 12000) {
    const db = rtDb();
    const canRest = hasRealAuth();
    if (canRest && preferRestRt()) {
      try {
        const r = await rtFetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(val) }, ms);
        ssSet(K_RT, 'rest'); return r.data && r.data.name;
      } catch (e) { note('rtPush', path, e); throw e; }
    }
    if (!db) {
      if (!canRest) throw new Error('Firebase offline');
      const r = await rtFetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(val) }, ms);
      return r.data && r.data.name;
    }
    try {
      const ref = await within(db.ref(clean(path)).push(val), canRest ? Math.min(3500, ms) : ms, 'RTDB SDK push timeout');
      lastTransport.rtdb = 'sdk'; return ref && ref.key;
    } catch (e) {
      if (!canRest) { note('rtPush', path, e); throw e; }
      try {
        const r = await rtFetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(val) }, ms);
        ssSet(K_RT, 'rest'); return r.data && r.data.name;
      } catch (e2) {
        const err = new Error(`SDK: ${e.message}; REST: ${e2.message}`);
        note('rtPush', path, err); throw err;
      }
    }
  }

  /* Atomic transaction: uses SDK when live-connected, else Firebase REST X-Firebase-ETag + If-Match with retry on HTTP 412 */
  async function rtTxRest(path, updateFn, ms = 12000) {
    for (let attempt = 0; attempt < 5; attempt++) {
      const cur = await rtFetch(path, { method: 'GET', headers: { 'X-Firebase-ETag': 'true' } }, ms);
      const next = updateFn(cur.data == null ? null : JSON.parse(JSON.stringify(cur.data)));
      if (next === undefined) return { committed: false, value: cur.data };
      const headers = { 'Content-Type': 'application/json' };
      if (cur.etag) headers['If-Match'] = cur.etag;
      const put = await rtFetch(path, { method: 'PUT', headers, body: JSON.stringify(next) }, ms);
      if (put.status === 412) continue;   // concurrent write — retry with fresh value
      ssSet(K_RT, 'rest');
      return { committed: true, value: next };
    }
    throw new Error('RTDB transaction conflict (retried 5x)');
  }

  async function rtTx(path, updateFn, ms = 12000) {
    const db = rtDb();
    const canRest = hasRealAuth();
    if (canRest && preferRestRt()) {
      try { return await rtTxRest(path, updateFn, ms); }
      catch (e) { note('rtTx', path, e); throw e; }
    }
    if (!db) {
      if (!canRest) throw new Error('Firebase offline');
      try { return await rtTxRest(path, updateFn, ms); }
      catch (e) { note('rtTx', path, e); throw e; }
    }
    const ref = db.ref(clean(path));
    const keep = () => {};
    try {
      /* Warm the RTDB SDK cache with a temporary listener so updateFn(null) never aborts cold-cache transactions locally */
      ref.on('value', keep);
      await within(ref.once('value'), canRest ? Math.min(3000, ms) : ms, 'RTDB SDK seed timeout');
      const r = await within(ref.transaction(updateFn), canRest ? Math.min(4000, ms) : ms, 'RTDB SDK transaction timeout');
      lastTransport.rtdb = 'sdk';
      return { committed: !!(r && r.committed), value: r && r.snapshot ? r.snapshot.val() : null };
    } catch (e) {
      if (!canRest) { note('rtTx', path, e); throw e; }
      try { return await rtTxRest(path, updateFn, ms); }
      catch (e2) {
        const err = new Error(`SDK: ${e.message}; REST: ${e2.message}`);
        note('rtTx', path, err); throw err;
      }
    } finally {
      try { ref.off('value', keep); } catch (_) {}
    }
  }

  /* ---------- Firestore REST v1 converter & fallback ---------- */
  function toFsVal(v) {
    if (v === null) return { nullValue: null };
    const t = typeof v;
    if (t === 'boolean') return { booleanValue: v };
    if (t === 'number') return Number.isInteger(v) && Math.abs(v) <= 9007199254740991 ? { integerValue: String(v) } : { doubleValue: isFinite(v) ? v : 0 };
    if (t === 'string') return { stringValue: v };
    if (Array.isArray(v)) return { arrayValue: { values: v.filter(x => x !== undefined).map(toFsVal) } };
    if (t === 'object') {
      const fields = {};
      Object.keys(v).forEach(k => { if (v[k] !== undefined) fields[k] = toFsVal(v[k]); });
      return { mapValue: { fields } };
    }
    return { stringValue: String(v) };
  }
  function fromFsVal(v) {
    if (!v || typeof v !== 'object') return null;
    if ('nullValue' in v) return null;
    if ('booleanValue' in v) return !!v.booleanValue;
    if ('integerValue' in v) return Number(v.integerValue);
    if ('doubleValue' in v) return Number(v.doubleValue);
    if ('stringValue' in v) return v.stringValue;
    if ('timestampValue' in v) return v.timestampValue;
    if ('arrayValue' in v) return (v.arrayValue.values || []).map(fromFsVal);
    if ('mapValue' in v) {
      const o = {}, f = v.mapValue.fields || {};
      Object.keys(f).forEach(k => { o[k] = fromFsVal(f[k]); });
      return o;
    }
    return null;
  }
  function fromFsDoc(doc) {
    const o = {}, f = (doc && doc.fields) || {};
    Object.keys(f).forEach(k => { o[k] = fromFsVal(f[k]); });
    return o;
  }
  const maskEsc = s => /^[A-Za-z_][A-Za-z0-9_]*$/.test(s) ? s : '`' + String(s).replace(/`/g, '\\`') + '`';

  async function fsFetch(relPath, opts = {}, ms = 10000) {
    let tok = await token();
    if (!tok) throw new Error('no auth token');
    const preferProxy = USE_PROXY && ssGet(K_FS_VIA) === 'proxy';
    const bases = USE_PROXY ? (preferProxy ? [FS_PROXY, FS_DIRECT] : [FS_DIRECT, FS_PROXY]) : [FS_DIRECT];
    const t0 = Date.now();
    let lastErr = null, refreshed = false;
    for (let i = 0; i < bases.length; i++) {
      const base = bases[i]; if (!base) continue;
      const isProxy = base === FS_PROXY;
      const rem = Math.max(2500, ms - (Date.now() - t0));
      const attemptMs = (!isProxy && bases.length > 1 && i === 0 && !refreshed)
        ? Math.max(1500, Math.min(2500, Math.floor(ms * 0.35)))
        : rem;
      const url = `${base}/${relPath}`;
      const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = ac ? setTimeout(() => ac.abort(), attemptMs) : null;
      try {
        const headers = Object.assign({ Authorization: 'Bearer ' + tok }, opts.headers || {});
        const res = await within(fetch(url, Object.assign({ cache: 'no-store' }, opts, { headers }, ac ? { signal: ac.signal } : {})), attemptMs, `Firestore HTTP timeout (${isProxy ? 'proxy' : 'direct'})`);
        if (timer) clearTimeout(timer);
        noteDateHeader(res);
        const ct = res.headers.get('content-type') || '';
        if (res.status === 401 && !refreshed && hasRealAuth()) {
          refreshed = true;
          try { tok = await within(firebase.auth().currentUser.getIdToken(true), 4000, 'auth refresh timeout'); i--; continue; } catch (e2) {}
        }
        if (res.status === 404) {
          const txt = await res.text().catch(() => '');
          if (!/NOT_FOUND|"error"/.test(txt) && i + 1 < bases.length) { lastErr = new Error(`${isProxy ? 'proxy' : 'direct'} 404`); continue; }
          if (isProxy && i > 0) ssSet(K_FS_VIA, 'proxy');
          lastTransport.fs = isProxy ? 'proxy' : 'direct-rest';
          return { status: 404, data: null };
        }
        if (!res.ok) {
          const txt = await res.text().catch(() => '');
          const isFbJson = /application\/json/i.test(ct) || /^\s*\{[\s\S]*"error"/i.test(txt);
          const err = new Error(`Firestore ${isProxy ? 'proxy' : 'direct'} HTTP ${res.status}${txt ? ': ' + txt.slice(0, 80) : ''}`);
          if ((res.status === 401 || res.status === 403) && (isFbJson || i + 1 >= bases.length)) { err.fatal = true; throw err; }
          lastErr = err; continue;
        }
        if (/text\/html/i.test(ct)) {
          lastErr = new Error(`Firestore ${isProxy ? 'proxy' : 'direct'} HTML ${res.status}`);
          continue;
        }
        const data = await res.json();
        if (isProxy && i > 0) ssSet(K_FS_VIA, 'proxy');
        lastTransport.fs = isProxy ? 'proxy' : 'direct-rest';
        return { status: res.status, data };
      } catch (e) {
        if (timer) clearTimeout(timer);
        lastErr = e;
        if (e && e.fatal) throw e;
      }
    }
    throw lastErr || new Error('Firestore request failed');
  }

  async function fsGet(col, docId, ms = 8000) {
    const db = fsDb();
    const canRest = hasRealAuth();
    const path = `${encodeURIComponent(col)}/${encodeURIComponent(docId)}`;
    if (canRest && ssGet(K_FS) === 'rest') {
      try {
        const r = await fsFetch(path, { method: 'GET' }, ms);
        if (r.status === 404 || !r.data) return { exists: false, id: docId, data: () => undefined };
        const d = fromFsDoc(r.data);
        return { exists: true, id: docId, data: () => d };
      } catch (e) { note('fsGet', `${col}/${docId}`, e); throw e; }
    }
    if (!canRest) {
      if (!db) throw new Error('Firestore offline');
      try { const snap = await within(db.collection(col).doc(docId).get(), ms, 'Firestore SDK timeout'); lastTransport.fs = 'sdk'; return snap; }
      catch (e) { note('fsGet', `${col}/${docId}`, e); throw e; }
    }
    let sdkDone = false;
    const sdk = db ? db.collection(col).doc(docId).get().then(s => { sdkDone = true; lastTransport.fs = 'sdk'; return s; }) : Promise.reject(new Error('no sdk'));
    const rest = (async () => {
      const delay = 2200;
      await new Promise(r => setTimeout(r, delay));
      if (sdkDone) throw new Error('sdk won');
      const r = await fsFetch(path, { method: 'GET' }, Math.max(3000, ms - delay - 200));
      if (!sdkDone) ssSet(K_FS, 'rest');
      if (r.status === 404 || !r.data) return { exists: false, id: docId, data: () => undefined };
      const d = fromFsDoc(r.data);
      return { exists: true, id: docId, data: () => d };
    })();
    const race = Promise.any ? Promise.any([sdk, rest]) : sdk;
    try { return await within(race, ms, `Firestore read timeout (${col}/${docId})`); }
    catch (e) {
      const msg = e && e.errors ? e.errors.map(x => x && x.message).filter(m => m && m !== 'sdk won').join(' | ') : (e && e.message) || String(e);
      const err = new Error(msg || 'Firestore read failed');
      note('fsGet', `${col}/${docId}`, err); throw err;
    }
  }

  async function fsList(col, ms = 12000) {
    const db = fsDb();
    const canRest = hasRealAuth();
    const restList = async () => {
      const docs = []; let pageToken = '';
      for (let page = 0; page < 20; page++) {
        const qs = '?pageSize=300' + (pageToken ? '&pageToken=' + encodeURIComponent(pageToken) : '');
        const r = await fsFetch(`${encodeURIComponent(col)}${qs}`, { method: 'GET' }, ms);
        const arr = (r.data && r.data.documents) || [];
        arr.forEach(raw => {
          const id = (raw.name || '').split('/').pop();
          const d = fromFsDoc(raw);
          docs.push({ id, exists: true, data: () => d });
        });
        pageToken = (r.data && r.data.nextPageToken) || '';
        if (!pageToken) break;
      }
      ssSet(K_FS, 'rest');
      return { docs, forEach: fn => docs.forEach(fn) };
    };
    if (canRest && ssGet(K_FS) === 'rest') return restList();
    if (!db) { if (!canRest) throw new Error('Firestore offline'); return restList(); }
    try {
      const snap = await within(db.collection(col).get(), canRest ? Math.min(5000, ms) : ms, 'Firestore list timeout');
      lastTransport.fs = 'sdk'; return snap;
    } catch (e) {
      if (!canRest) { note('fsList', col, e); throw e; }
      return restList();
    }
  }

  async function fsSetMerge(col, docId, obj, opts = {}) {
    const ms = opts.ms || 10000;
    const db = fsDb();
    const canRest = hasRealAuth();
    const mergeMaps = new Set(opts.mergeMaps || []);
    const nestedMerges = {};
    mergeMaps.forEach(m => {
      if (m.includes('.')) { const p = m.split('.'); (nestedMerges[p[0]] = nestedMerges[p[0]] || new Set()).add(p[1]); }
    });
    const restWrite = async () => {
      const fields = {}, masks = [];
      Object.keys(obj || {}).forEach(k => {
        const v = obj[k]; if (v === undefined) return;
        fields[k] = toFsVal(v);
        if (nestedMerges[k] && v && typeof v === 'object' && !Array.isArray(v)) {
          Object.keys(v).forEach(sub => {
            const sv = v[sub]; if (sv === undefined) return;
            if (nestedMerges[k].has(sub) && sv && typeof sv === 'object' && !Array.isArray(sv)) {
              Object.keys(sv).forEach(leaf => { if (sv[leaf] !== undefined) masks.push(`${maskEsc(k)}.${maskEsc(sub)}.${maskEsc(leaf)}`); });
            } else masks.push(`${maskEsc(k)}.${maskEsc(sub)}`);
          });
        } else if (mergeMaps.has(k) && v && typeof v === 'object' && !Array.isArray(v)) {
          Object.keys(v).forEach(sub => { if (v[sub] !== undefined) masks.push(`${maskEsc(k)}.${maskEsc(sub)}`); });
        } else masks.push(maskEsc(k));
      });
      if (!masks.length) return;
      const qs = masks.map(m => 'updateMask.fieldPaths=' + encodeURIComponent(m)).join('&') + '&mask.fieldPaths=_ok';
      await fsFetch(`${encodeURIComponent(col)}/${encodeURIComponent(docId)}?${qs}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields })
      }, ms);
      ssSet(K_FS, 'rest');
    };
    const sdkWrite = async (tMs) => {
      const ref = db.collection(col).doc(docId);
      const needsReplace = Object.keys(obj || {}).some(k => {
        const v = obj[k];
        return v && typeof v === 'object' && !Array.isArray(v) && !mergeMaps.has(k) && !nestedMerges[k];
      });
      if (needsReplace && window.firebase && firebase.firestore && firebase.firestore.FieldPath) {
        const args = [];
        Object.keys(obj || {}).forEach(k => {
          const v = obj[k]; if (v === undefined) return;
          if (nestedMerges[k] && v && typeof v === 'object' && !Array.isArray(v)) {
            Object.keys(v).forEach(sub => {
              const sv = v[sub]; if (sv === undefined) return;
              if (nestedMerges[k].has(sub) && sv && typeof sv === 'object' && !Array.isArray(sv)) {
                Object.keys(sv).forEach(leaf => { if (sv[leaf] !== undefined) args.push(new firebase.firestore.FieldPath(k, sub, leaf), sv[leaf]); });
              } else args.push(new firebase.firestore.FieldPath(k, sub), sv);
            });
          } else if (mergeMaps.has(k) && v && typeof v === 'object' && !Array.isArray(v)) {
            Object.keys(v).forEach(sub => { if (v[sub] !== undefined) args.push(new firebase.firestore.FieldPath(k, sub), v[sub]); });
          } else args.push(new firebase.firestore.FieldPath(k), v);
        });
        if (!args.length) return;
        try {
          await within(ref.update.apply(ref, args), tMs, 'Firestore SDK write timeout');
          lastTransport.fs = 'sdk'; return;
        } catch (ue) {
          if (!(ue && (ue.code === 'not-found' || /No document to update/i.test(ue.message || '')))) throw ue;
        }
      }
      await within(ref.set(obj, { merge: true }), tMs, 'Firestore SDK write timeout');
      lastTransport.fs = 'sdk';
    };
    if (canRest && ssGet(K_FS) === 'rest') {
      try { await restWrite(); return; } catch (e) { note('fsSet', `${col}/${docId}`, e); throw e; }
    }
    if (!db) {
      if (!canRest) throw new Error('Firestore offline');
      try { await restWrite(); return; } catch (e) { note('fsSet', `${col}/${docId}`, e); throw e; }
    }
    try {
      await sdkWrite(canRest ? Math.min(4500, ms) : ms);
    } catch (e) {
      if (!canRest) { note('fsSet', `${col}/${docId}`, e); throw e; }
      try { await restWrite(); }
      catch (e2) {
        const err = new Error(`SDK: ${e.message}; REST: ${e2.message}`);
        note('fsSet', `${col}/${docId}`, err); throw err;
      }
    }
  }

  /* ---------- Live school-network diagnostic probe ---------- */
  async function probe() {
    const out = [];
    const u = window.firebase && firebase.auth && firebase.auth().currentUser;
    const run = async (name, fn) => {
      const t0 = Date.now();
      try { const detail = await fn(); out.push({ name, ok: true, ms: Date.now() - t0, detail: detail || 'OK' }); }
      catch (e) { out.push({ name, ok: false, ms: Date.now() - t0, detail: (e && e.message) || String(e) }); }
    };
    let tok = null;
    await run('Google sign-in token', async () => {
      if (!u) throw new Error('Not signed in');
      if (typeof u.getIdToken !== 'function') return 'Signed in (test mode)';
      tok = await within(u.getIdToken(), 5000, 'Token timed out');
      return 'Signed in';
    });
    const qs = tok ? `?auth=${encodeURIComponent(tok)}` : '';
    const testUrl = async (url, headers) => {
      const r = await within(fetch(url, { cache: 'no-store', headers }), 5000, 'Timed out (5s)');
      if (!r.ok && r.status !== 404) throw new Error(`HTTP ${r.status}`);
      return `HTTP ${r.status}`;
    };
    const tests = [];
    if (USE_PROXY) {
      tests.push(run('Site proxy → Realtime DB (/_fb/rtdb)', () => testUrl(`${RTDB_PROXY}/bland/world/day.json${qs}`)));
      if (tok && u) tests.push(run('Site proxy → Firestore (/_fb/fs)', () => testUrl(`${FS_PROXY}/users/${encodeURIComponent(u.uid)}?mask.fieldPaths=_ok`, { Authorization: 'Bearer ' + tok })));
    }
    tests.push(run('Direct Realtime DB (firebasedatabase.app)', () => testUrl(`${RTDB_DIRECT}/bland/world/day.json${qs}`)));
    if (tok && u) tests.push(run('Direct Firestore (firestore.googleapis.com)', () => testUrl(`${FS_DIRECT}/users/${encodeURIComponent(u.uid)}?mask.fieldPaths=_ok`, { Authorization: 'Bearer ' + tok })));
    tests.push(run('Realtime DB live WebSocket (SDK)', async () => {
      const db = rtDb(); if (!db) throw new Error('SDK not loaded');
      if (rtConnected) return 'Connected';
      await within(db.ref('bland/world/day').once('value'), 4000, 'Blocked or timed out (4s)');
      return 'Connected';
    }));
    await Promise.all(tests);
    return out;
  }

  /* ---------- Clear cloud-save failure screen (school Wi-Fi / offline) ---------- */
  const saveFails = new Map();   // area -> { detail, retry }
  let failDismissed = false, failStyled = false, failOverlay = null, failBar = null;
  const escHtml = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function ensureFailStyle() {
    if (failStyled || typeof document === 'undefined') return;
    failStyled = true;
    const st = document.createElement('style');
    st.id = 'cbs-savefail-style';
    st.textContent =
      '#cbs-savefail-overlay{position:fixed;inset:0;z-index:2147483630;background:rgba(238,234,224,.97);color:#111;display:flex;align-items:center;justify-content:center;padding:20px;font-family:Barlow,Arial,sans-serif;overflow:auto;text-align:center}' +
      '#cbs-savefail-overlay .card{background:#fff;border:3px solid #111;box-shadow:0 6px 0 #111;max-width:500px;width:100%;padding:26px 24px;text-align:center}' +
      '#cbs-savefail-overlay img.prof{width:86px;height:86px;object-fit:contain;display:block;margin:0 auto 8px}' +
      '#cbs-savefail-overlay h2{font-family:"Barlow Condensed","Arial Narrow",Arial,sans-serif;font-weight:900;text-transform:uppercase;font-size:clamp(28px,6vw,36px);line-height:1.05;margin:4px 0 10px;color:#b91c1c}' +
      '#cbs-savefail-overlay p{font-size:16px;line-height:1.45;color:#222;margin:0 auto 12px;max-width:44ch}' +
      '#cbs-savefail-overlay .det{font:600 12.5px/1.4 ui-monospace,Consolas,monospace;color:#666;background:#f6f4ee;border:1.5px solid #d8d3c4;padding:8px 10px;margin:10px 0 14px;text-align:left;word-break:break-word}' +
      '#cbs-savefail-overlay .acts{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:8px}' +
      '#cbs-savefail-overlay .btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;background:#facc15;color:#111;border:2px solid #111;box-shadow:0 3px 0 #111;font:900 18px "Barlow Condensed","Arial Narrow",Arial,sans-serif;text-transform:uppercase;letter-spacing:.4px;padding:9px 18px;cursor:pointer;border-radius:4px}' +
      '#cbs-savefail-overlay .btn:hover{background:#fde047}' +
      '#cbs-savefail-overlay .btn.alt{background:#fff;box-shadow:none}' +
      '#cbs-savefail-overlay .btn.alt:hover{background:#f3f0e7}' +
      '#cbs-savefail-overlay .skip{margin-top:14px;background:none;border:0;color:#555;text-decoration:underline;font:600 13.5px Barlow,Arial,sans-serif;cursor:pointer;padding:4px 6px}' +
      '#cbs-savefail-overlay .probe{margin-top:12px;text-align:left;font-size:13.5px;border:1.5px solid #111;background:#faf8f2;padding:10px 12px}' +
      '#cbs-savefail-overlay .probe div{padding:3px 0;border-bottom:1px dashed #d8d3c4}' +
      '#cbs-savefail-overlay .probe div:last-child{border-bottom:0}' +
      '#cbs-savefail-bar{position:fixed;top:0;left:0;right:0;z-index:2147483625;background:#b91c1c;color:#fff;border-bottom:3px solid #111;padding:9px 14px;font:700 14.5px/1.3 Barlow,Arial,sans-serif;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;text-align:center}' +
      '#cbs-savefail-bar button{background:#facc15;color:#111;border:2px solid #111;padding:4px 12px;font:900 15px "Barlow Condensed","Arial Narrow",Arial,sans-serif;text-transform:uppercase;cursor:pointer;border-radius:4px}' +
      '@media print{#cbs-savefail-overlay,#cbs-savefail-bar{display:none!important}}';
    (document.head || document.documentElement).appendChild(st);
  }

  function hideSaveFailUI() {
    if (failOverlay && failOverlay.parentNode) failOverlay.parentNode.removeChild(failOverlay);
    failOverlay = null;
    if (failBar && failBar.parentNode) failBar.parentNode.removeChild(failBar);
    failBar = null;
  }

  function renderSaveFailUI() {
    if (typeof document === 'undefined' || !document.body) return;
    if (!saveFails.size) { hideSaveFailUI(); failDismissed = false; return; }
    ensureFailStyle();
    const areas = [...saveFails.keys()];
    const last = saveFails.get(areas[areas.length - 1]) || {};
    const areaText = areas.join(' & ');

    const runRetries = async btn => {
      if (btn) { btn.disabled = true; btn.textContent = 'Trying again…'; }
      const tasks = [...saveFails.values()].map(x => x.retry).filter(fn => typeof fn === 'function');
      if (!tasks.length) { location.reload(); return; }
      for (const fn of tasks) { try { await fn(); } catch (e) {} }
      if (btn && btn.isConnected) { btn.disabled = false; btn.textContent = 'Try saving again'; }
      renderSaveFailUI();
    };

    if (failDismissed) {
      if (failOverlay && failOverlay.parentNode) { failOverlay.parentNode.removeChild(failOverlay); failOverlay = null; }
      if (!failBar) {
        failBar = document.createElement('div');
        failBar.id = 'cbs-savefail-bar';
        failBar.setAttribute('role', 'alert');
        document.body.appendChild(failBar);
      }
      failBar.innerHTML = `<span>⚠️ Not saving ${escHtml(areaText)} to your account (school Wi-Fi or network blocked).</span>` +
        `<button type="button" data-act="retry">Try saving again</button>` +
        `<button type="button" data-act="open" style="background:#fff">Details</button>`;
      failBar.querySelector('[data-act="retry"]').onclick = function () { runRetries(this); };
      failBar.querySelector('[data-act="open"]').onclick = function () { failDismissed = false; renderSaveFailUI(); };
      return;
    }

    if (failBar && failBar.parentNode) { failBar.parentNode.removeChild(failBar); failBar = null; }
    if (!failOverlay) {
      failOverlay = document.createElement('div');
      failOverlay.id = 'cbs-savefail-overlay';
      failOverlay.setAttribute('role', 'alertdialog');
      failOverlay.setAttribute('aria-modal', 'true');
      document.body.appendChild(failOverlay);
    }
    failOverlay.innerHTML = `<div class="card">` +
      `<img class="prof" src="/img/mascot/head-worried.webp" alt="">` +
      `<h2>Progress could not be saved</h2>` +
      `<p>Your <b>${escHtml(areaText)}</b> progress did not reach your Cakebread Science account. This usually happens when school Wi-Fi blocks or drops the connection.</p>` +
      `<p><b>Do not close this tab yet</b> — tap <b>Try saving again</b>, or show this screen to your teacher.</p>` +
      (last.detail ? `<div class="det">Detail: ${escHtml(last.detail)}</div>` : '') +
      `<div class="acts">` +
        `<button type="button" class="btn" id="cbsSfRetry">Try saving again</button>` +
        `<button type="button" class="btn alt" id="cbsSfProbe">Test school Wi-Fi</button>` +
      `</div>` +
      `<div class="probe" id="cbsSfProbeOut" hidden></div>` +
      `<button type="button" class="skip" id="cbsSfSkip">Continue offline (will not save to account)</button>` +
      `</div>`;
    failOverlay.querySelector('#cbsSfRetry').onclick = function () { runRetries(this); };
    failOverlay.querySelector('#cbsSfProbe').onclick = async function () {
      const outEl = failOverlay.querySelector('#cbsSfProbeOut');
      this.disabled = true; this.textContent = 'Testing…';
      outEl.hidden = false; outEl.innerHTML = 'Checking connection to Cakebread Science &amp; Firebase…';
      try {
        const rows = await probe();
        outEl.innerHTML = rows.map(r => `<div><b style="color:${r.ok ? '#005e22' : '#b91c1c'}">${r.ok ? '✓' : '✗'} ${escHtml(r.name)}</b> — ${escHtml(r.detail)} (${r.ms} ms)</div>`).join('');
      } catch (e) {
        outEl.innerHTML = `<div style="color:#b91c1c">Test failed: ${escHtml(e && e.message || e)}</div>`;
      }
      this.disabled = false; this.textContent = 'Test school Wi-Fi';
    };
    failOverlay.querySelector('#cbsSfSkip').onclick = function () {
      failDismissed = true;
      renderSaveFailUI();
    };
  }

  function reportSaveFailure(opts) {
    const u = window.firebase && firebase.auth && firebase.auth().currentUser;
    if (!u) return;
    const o = typeof opts === 'string' ? { area: opts } : (opts || {});
    const area = o.area || 'Account';
    const detail = o.detail ? String(o.detail).slice(0, 220) : 'Connection blocked or timed out';
    saveFails.set(area, { detail, retry: typeof o.retry === 'function' ? o.retry : null });
    note('saveFail', area, detail);
    if (typeof document !== 'undefined') {
      if (document.body) renderSaveFailUI();
      else document.addEventListener('DOMContentLoaded', renderSaveFailUI, { once: true });
    }
  }

  function clearSaveFailure(area) {
    if (!area) saveFails.clear();
    else saveFails.delete(area);
    renderSaveFailUI();
  }

  const USER_LS_KEYS = [
    'cbs.adventurer.nick', 'cbs.adventurer.base', 'cbs.adventurer.eq', 'cbs.adventurer.state', 'cbs.adventurer.admin',
    'cbs.bland.activeTab', 'cbs.questbar.min', 'cbs.free.missions',
    'cbs.plain', 'cbs.course', 'cbs.year.cache', 'cbs.questing.uid', 'cbs.tour.v1',
    'cbs.games.ok', 'cbs.games.ok2',
    'specquiz.sel', 'specquiz.open', 'specquiz.solocfg', 'specquiz.teamcfg', 'specquiz.reportQueue'
  ];
  const USER_LS_PREFIXES = ['cbs.bv.exp.'];
  const USER_SS_KEYS = ['cbs.dir', 'cbs.auth.ok', 'cbs.course.reloaded', 'cbs.questing.toast', 'cbs.adv.legendChk', 'cbs.questing.reloaded', 'cbs:pendingScore'];
  const USER_SS_PREFIXES = ['cbs.work.', 'cbs.guide.seen.'];
  function clearSession() {
    try {
      USER_LS_KEYS.forEach(k => localStorage.removeItem(k));
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (k && USER_LS_PREFIXES.some(p => k.startsWith(p))) localStorage.removeItem(k);
      }
    } catch (e) {}
    try {
      USER_SS_KEYS.forEach(k => sessionStorage.removeItem(k));
      for (let i = sessionStorage.length - 1; i >= 0; i--) {
        const k = sessionStorage.key(i);
        if (k && USER_SS_PREFIXES.some(p => k.startsWith(p))) sessionStorage.removeItem(k);
      }
    } catch (e) {}
    clearSaveFailure();
  }
  function hasExistingActivity(doc) {
    if (!doc || !doc.exists) return false;
    const d = (typeof doc.data === 'function' ? doc.data() : doc) || {};
    if ([8, 9, 10, 11].includes(Number(d.year))) return true;
    if (d.specQuiz && (d.specQuiz.xp || d.specQuiz.missions || (d.specQuiz.q && Object.keys(d.specQuiz.q).length))) return true;
    if (d.progress && Object.keys(d.progress).length) return true;
    if (d.specSubjects && Object.keys(d.specSubjects).length) return true;
    if (d.longAnswers && Object.keys(d.longAnswers).length) return true;
    if (d.work && Object.keys(d.work).length) return true;
    if (d.notesRead && Object.keys(d.notesRead).length) return true;
    if (d.pastPaperClaims && Object.values(d.pastPaperClaims).some(Boolean)) return true;
    if (d.questing && (d.questing.coins || (d.questing.bag && d.questing.bag.length))) return true;
    return false;
  }
  // Auto-clear save-failure banner when signed out on a shared PC
  let lastAuthUid = null;
  function hookSignOutCleanup() {
    try {
      if (!(window.firebase && firebase.apps && firebase.apps.length && firebase.auth)) return false;
      firebase.auth().onAuthStateChanged(u => {
        if (!u && lastAuthUid) clearSession();
        lastAuthUid = u ? u.uid : null;
      });
      return true;
    } catch (e) { return false; }
  }
  if (!hookSignOutCleanup()) {
    let tries = 0;
    const t = setInterval(() => { if (hookSignOutCleanup() || ++tries > 30) clearInterval(t); }, 300);
  }

  if (USE_PROXY && typeof fetch === 'function') {
    let clkFresh = false;
    try {
      const c = JSON.parse(ssGet(K_CLK) || 'null');
      if (c && typeof c.off === 'number' && isFinite(c.off) && (Date.now() - (c.at || 0)) < 1800000) {
        serverOffsetMs = c.off;
        clockCalibrated = true;
        clkFresh = true;
      }
    } catch (e) {}
    if (!clkFresh) {
      fetch('/favicon.png', { method: 'HEAD', cache: 'no-store' }).then(noteDateHeader).catch(() => {});
    }
  }

  window.CBSNet = {
    USE_PROXY, IS_LIVE, RTDB_PROXY, FS_PROXY, RTDB_DIRECT, FS_DIRECT,
    within, fsDb, rtDb, token, hasRealAuth, clearSession, hasExistingActivity,
    now: nowMs, today: todayStr, allowDateOverride,
    get clockCalibrated() { return clockCalibrated; }, get serverOffsetMs() { return serverOffsetMs; },
    rtGet, rtSet, rtUpdate, rtPush, rtTx,
    fsGet, fsList, fsSetMerge, toFsVal, fromFsVal, fromFsDoc,
    reportSaveFailure, clearSaveFailure,
    probe, note, get log() { return log.slice(); }, get transport() { return Object.assign({}, lastTransport); },
    get rtConnected() { return rtConnected; }
  };
})();

/* Revision style preference (28 Nov 2026): Breadventure Land (Game mode, default) vs Plain mode (hide the game).
   Saved synchronously in localStorage['cbs.plain'] ('1' = plain) so pages render with zero flicker,
   and synced to Firestore users/{uid}.settings.plainMode (using mergeMaps:['settings']) across devices.
   API: CBSMode.isPlain(), CBSMode.set(bool, opts), CBSMode.syncFromDoc(doc), CBSMode.onChange(fn),
        CBSMode.missionUrl(qs). Window event: 'cbs-mode' ({ detail: { plain } }). */
(function () {
  if (window.CBSMode) return;
  const KEY = 'cbs.plain';
  const subs = [];
  const readLocal = () => { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } };
  const applyClass = on => {
    try { if (document.documentElement) document.documentElement.classList.toggle('cbs-plain', !!on); } catch (e) {}
  };
  applyClass(readLocal());

  function emit(val) {
    subs.forEach(fn => { try { fn(val); } catch (e) {} });
    try { window.dispatchEvent(new CustomEvent('cbs-mode', { detail: { plain: val } })); } catch (e) {}
  }

  function isPlain() { return readLocal(); }

  let localSetAt = 0, modeWriteInFlight = 0;

  function set(val, opts) {
    const on = !!val;
    const prev = readLocal();
    localSetAt = Date.now();
    try { on ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY); } catch (e) {}
    applyClass(on);
    if (!opts || !opts.localOnly) {
      const u = window.firebase && firebase.auth && firebase.auth().currentUser;
      if (u && u.uid) {
        const targetUid = u.uid;
        const body = { settings: { plainMode: on } };
        const saveMode = () => {
          const cur = window.firebase && firebase.auth && firebase.auth().currentUser;
          if (!cur || cur.uid !== targetUid) return Promise.resolve();
          modeWriteInFlight++;
          const p = (window.CBSNet && CBSNet.fsSetMerge)
            ? CBSNet.fsSetMerge('users', targetUid, body, { ms: 6000, mergeMaps: ['settings'] })
            : (window.firebase && firebase.firestore)
              ? Promise.race([firebase.firestore().collection('users').doc(targetUid).set(body, { merge: true }), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 6000))])
              : Promise.resolve();
          return p.then(() => {
            modeWriteInFlight = Math.max(0, modeWriteInFlight - 1);
            const c2 = window.firebase && firebase.auth && firebase.auth().currentUser;
            if (c2 && c2.uid === targetUid && window.CBSNet && CBSNet.clearSaveFailure) CBSNet.clearSaveFailure('Mode preference');
          }).catch(e => {
            modeWriteInFlight = Math.max(0, modeWriteInFlight - 1);
            const c2 = window.firebase && firebase.auth && firebase.auth().currentUser;
            if (c2 && c2.uid === targetUid && window.CBSNet && CBSNet.reportSaveFailure) CBSNet.reportSaveFailure({ area: 'Mode preference', detail: (e && e.message) || e, retry: saveMode });
          });
        };
        saveMode();
      }
    }
    if (on !== prev || (opts && opts.force)) emit(on);
    return on;
  }

  function syncFromDoc(doc) {
    if (!doc) return false;
    if (modeWriteInFlight > 0 || (Date.now() - localSetAt) < 3500) return false;
    const on = !!(doc.settings && doc.settings.plainMode === true);
    const prev = readLocal();
    try { on ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY); } catch (e) {}
    applyClass(on);
    if (on !== prev) emit(on);
    return true;
  }

  function onChange(fn) {
    if (typeof fn === 'function') subs.push(fn);
  }

  function missionUrl(qs) {
    const s = qs ? (String(qs)[0] === '?' ? String(qs) : '?' + qs) : '';
    return (isPlain() ? '/quiz/practice.html' : '/breadventure/adventurer-mission.html') + s;
  }

  let syncedUid = null;
  function autoSync() {
    if (!window.firebase || !firebase.auth || !window.firebaseConfig) return;
    try {
      if (!firebase.apps.length) firebase.initializeApp(window.firebaseConfig);
      firebase.auth().onAuthStateChanged(u => {
        if (!u || !u.uid) {
          const hadSynced = !!syncedUid;
          syncedUid = null;
          const prev = readLocal();
          try { localStorage.removeItem(KEY); } catch (e) {}
          applyClass(false);
          if (prev) emit(false);
          if (window.CBSCourse && (hadSynced || !localStorage.getItem('cbs.questing.uid'))) CBSCourse.update(null, null);
          return;
        }
        if (u.uid === syncedUid) return;
        syncedUid = u.uid;
        if (!window.CBSNet && !firebase.firestore) return;
        const p = window.CBSNet && CBSNet.fsGet
          ? CBSNet.fsGet('users', u.uid, 6000)
          : (firebase.firestore ? firebase.firestore().collection('users').doc(u.uid).get() : Promise.resolve(null));
        p.then(d => {
          if (syncedUid !== u.uid) return;
          const docData = d && d.exists ? (d.data() || {}) : {};
          syncFromDoc(docData);
          if (window.CBSCourse && d && d.exists) CBSCourse.update(u.uid, docData.course);
        }).catch(() => {});
      });
    } catch (e) {}
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoSync);
    else setTimeout(autoSync, 0);
  }

  window.CBSMode = { isPlain, set, syncFromDoc, onChange, missionUrl, KEY };
})();
