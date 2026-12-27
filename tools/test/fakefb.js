/* Used by tools/test/smoke.py. Fake Firebase compat SDK for tests: auth (popup sign-in), Firestore (users docs) and Realtime Database, all kept in
   localStorage so data survives page loads like the real thing. */
(function () {
  if (window.firebase) return;
  const DBK = '__fake_db', UK = '__fake_user';
  const load = () => { try { return JSON.parse(localStorage.getItem(DBK)) || { fs: {}, rt: {} }; } catch (e) { return { fs: {}, rt: {} }; } };
  const store = d => localStorage.setItem(DBK, JSON.stringify(d));
  const clone = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));
  let user = null; try { user = JSON.parse(localStorage.getItem(UK)); } catch (e) {}
  const subs = [];
  const DEL_SENTINEL = '__fake_delete__';
  const auth = {
    get currentUser() { return user; },
    onAuthStateChanged(cb) { subs.push(cb); setTimeout(() => cb(user), 30); return () => {}; },
    signInWithPopup() { user = { uid: 'u1', displayName: 'Test Student', email: 'test@example.com', getIdToken: () => Promise.resolve('fake-tok') }; localStorage.setItem(UK, JSON.stringify({ uid: user.uid, displayName: user.displayName, email: user.email })); subs.forEach(f => setTimeout(() => f(user), 10)); return Promise.resolve({ user }); },
    signOut() { user = null; localStorage.removeItem(UK); subs.forEach(f => setTimeout(() => f(null), 10)); return Promise.resolve(); },
  };
  if (user && !user.getIdToken) user.getIdToken = () => Promise.resolve('fake-tok');
  const isPlainObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  function deepMerge(dst, src) {
    const out = isPlainObj(dst) ? Object.assign({}, dst) : {};
    Object.entries(src || {}).forEach(([k, v]) => {
      if (v === DEL_SENTINEL) delete out[k];
      else if (isPlainObj(v) && isPlainObj(out[k])) out[k] = deepMerge(out[k], v);
      else out[k] = clone(v);
    });
    return out;
  }
  function doc(col, id) {
    return {
      get() { const d = load(); const v = (d.fs[col] || {})[id]; return Promise.resolve({ exists: !!v, data: () => clone(v), id }); },
      delete() { const d = load(); if (d.fs[col]) delete d.fs[col][id]; store(d); return Promise.resolve(); },
      collection(sub) { return colRef(col + '/' + id + '/' + sub); },
      update(...args) {
        const d = load(); d.fs[col] = d.fs[col] || {}; const o = d.fs[col][id] = d.fs[col][id] || {};
        const pairs = (typeof args[0] === 'object' && args[0] && !args[0]._parts)
          ? Object.entries(args[0]).map(([k, v]) => [k.split('.'), v])
          : Array.from({ length: Math.floor(args.length / 2) }, (_, i) => [args[i * 2]._parts || String(args[i * 2]).split('.'), args[i * 2 + 1]]);
        pairs.forEach(([ks, v]) => {
          let a = o;
          ks.slice(0, -1).forEach(x => { a[x] = a[x] && typeof a[x] === 'object' ? a[x] : {}; a = a[x]; });
          if (v === DEL_SENTINEL) delete a[ks[ks.length - 1]];
          else a[ks[ks.length - 1]] = clone(v);
        });
        store(d); return Promise.resolve();
      },
      set(val, opt) {
        const d = load(); d.fs[col] = d.fs[col] || {};
        if (opt && Array.isArray(opt.mergeFields)) {
          const cur = Object.assign({}, d.fs[col][id] || {});
          opt.mergeFields.forEach(f => {
            const k = f && f._parts ? f._parts[0] : String(f).split('.')[0];
            if (val[k] === undefined || val[k] === DEL_SENTINEL) delete cur[k];
            else cur[k] = clone(val[k]);
          });
          d.fs[col][id] = cur;
        } else if (opt && opt.merge) {
          d.fs[col][id] = deepMerge(d.fs[col][id] || {}, val);
        } else {
          d.fs[col][id] = deepMerge({}, val);
        }
        store(d); return Promise.resolve();
      },
    };
  }
  function colRef(col) {
    const q = {
      doc: id => doc(col, id || ('auto_' + Date.now() + Math.random().toString(36).slice(2, 6))),
      add(val) { const r = doc(col, 'auto_' + Date.now() + Math.random().toString(36).slice(2, 6)); return r.set(val).then(() => r); },
      where() { return q; },
      orderBy() { return q; },
      limit() { return q; },
      get: () => {
        const d = load(); const c = d.fs[col] || {};
        const docs = Object.entries(c).map(([id, v]) => ({ id, exists: true, data: () => clone(v) }));
        return Promise.resolve({ empty: docs.length === 0, size: docs.length, docs, forEach: f => docs.forEach(f) });
      }
    };
    return q;
  }
  const firestore = () => ({
    collection: col => colRef(col),
    batch() {
      const ops = [];
      return {
        set(refObj, val, opt) { ops.push(() => refObj.set(val, opt)); return this; },
        update(refObj, ...a) { ops.push(() => refObj.update(...a)); return this; },
        delete(refObj) { ops.push(() => refObj.delete()); return this; },
        commit() { return Promise.all(ops.map(fn => fn())).then(() => {}); }
      };
    }
  });
  const getP = (o, path) => path.split('/').filter(Boolean).reduce((a, k) => a == null ? undefined : a[k], o);
  const setP = (o, path, v) => { const ks = path.split('/').filter(Boolean); if (!ks.length) return; let a = o; ks.slice(0, -1).forEach(k => { a[k] = a[k] && typeof a[k] === 'object' ? a[k] : {}; a = a[k]; }); if (v === null || v === undefined) delete a[ks[ks.length - 1]]; else a[ks[ks.length - 1]] = v; };
  function ref(path) {
    path = path || '';
    const snap = () => { const v = clone(getP(load().rt, path)); return { val: () => v === undefined ? null : v, exists: () => v !== undefined, key: path.split('/').pop(), forEach: f => { Object.entries(v || {}).forEach(([k, x]) => f({ key: k, val: () => x })); } }; };
    return {
      once: () => Promise.resolve(snap()), get: () => Promise.resolve(snap()),
      on(ev, cb) { setTimeout(() => cb(snap()), 10); return cb; }, off() {},
      set(v) { const d = load(); setP(d.rt, path, clone(v)); store(d); return Promise.resolve(); },
      remove() { const d = load(); setP(d.rt, path, null); store(d); return Promise.resolve(); },
      update(v) { const d = load(); Object.entries(v).forEach(([k, x]) => setP(d.rt, path + '/' + k, clone(x))); store(d); return Promise.resolve(); },
      push(v) { const k = 'p' + Date.now() + Math.random().toString(36).slice(2, 6); const r = ref(path + '/' + k); if (v === undefined) return r; return r.set(v).then(() => r); },
      transaction(fn) { const d = load(); const nv = fn(clone(getP(d.rt, path))); if (nv !== undefined) setP(d.rt, path, clone(nv)); store(d); return Promise.resolve({ committed: true, snapshot: snap() }); },
      child: p => ref(path + '/' + p), orderByChild() { return this; }, limitToLast() { return this; },
    };
  }
  const app = { auth: () => auth, firestore, database: () => ({ ref }) };
  window.firebase = {
    apps: [], initializeApp() { this.apps.push(app); return app; }, app: () => app,
    auth: Object.assign(() => auth, { GoogleAuthProvider: function () {} }),
    firestore: Object.assign(() => firestore(), {
      FieldValue: { serverTimestamp: () => Date.now(), delete: () => DEL_SENTINEL },
      FieldPath: function (...parts) { return { _parts: parts, toString: () => parts.join('.') }; },
    }),
    database: Object.assign(() => ({ ref }), { ServerValue: { get TIMESTAMP() { return Date.now(); } } }),
  };
})();
