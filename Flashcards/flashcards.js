/* Cakebread Science — Flashcards app logic (extracted from Flashcards/index.html) */
/* Cakebread Science Flashcards — spaced repetition integrated with Breadventure Land.
   Card data: Flashcards/data/<deck>.json (permanent Anki card ids).
   Progress: Firestore users/{uid}.progress['<deck>_<cardId>'] + localStorage fallback so the page works signed out or offline. */

const FB_READY = (typeof firebase !== 'undefined' && !!window.firebaseConfig);
let auth = null, db = null, rt = null;
if (FB_READY) {
  try {
    if (!firebase.apps.length) firebase.initializeApp(window.firebaseConfig);
    auth = firebase.auth();
    db = firebase.firestore();
    rt = firebase.database();
  } catch (e) { console.warn('[FC] Firebase init skipped:', e); }
}

const withTimeout = (p, ms = 8000) => new Promise((ok, no) => {
  const t = setTimeout(() => no(new Error('timeout')), ms);
  Promise.resolve(p).then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); no(e); });
});

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ymd = t => {
  const d = new Date(t);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
const shuffle = a => {
  const out = a.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

const DECK_META = {
  biology: { name: 'Biology', file: 'data/biology.json', color: '#005e22', icon: '🌿', subj: 'B' },
  chemistry: { name: 'Chemistry', file: 'data/chemistry.json', color: '#c8001e', icon: '🧪', subj: 'C' },
  physics: { name: 'Physics', file: 'data/physics.json', color: '#d08000', icon: '🚀', subj: 'P' },
  'physics-eqns': { name: 'Physics Equations', file: 'data/physics-eqns.json', color: '#d08000', icon: '🧮', subj: 'P', optional: true, blurb: 'All 26 IGCSE Physics equations — learn-for-exam and equation-sheet formulae.' },
  keywords: { name: 'Examiner Key Words', color: '#6d28d9', icon: '🔑', subj: 'ALL', optional: true, fromKeywords: true, blurb: 'Mark-earning scientific & practical terms examiners look for across all three sciences.' }
};
const SUBJ_URL = { B: '/specifications/biology.html', C: '/specifications/chemistry.html', P: '/specifications/physics.html' };
const SUBJ_NAME = { B: 'Biology', C: 'Chemistry', P: 'Physics' };

const BADGES = {
  'first-steps': { name: 'First Steps', icon: '👣', desc: 'cards studied', metric: 'studied', levels: [10, 50, 200] },
  'scholar': { name: 'Scholar', icon: '🎓', desc: 'cards mastered', metric: 'mastered', levels: [10, 50, 200] },
  'biologist': { name: 'Biologist', icon: '🧬', desc: 'Biology mastered', metric: 'deck-mastered', deck: 'biology', levels: [10, 30, 75] },
  'chemist': { name: 'Chemist', icon: '🧪', desc: 'Chemistry mastered', metric: 'deck-mastered', deck: 'chemistry', levels: [10, 30, 75] },
  'physicist': { name: 'Physicist', icon: '⚡', desc: 'Physics mastered', metric: 'deck-mastered', deck: 'physics', levels: [10, 30, 75] },
  'well-rounded': { name: 'Well Rounded', icon: '🌟', desc: 'decks with mastered cards', metric: 'decks-touched', levels: [2, 3, 4] }
};
const LEVEL_NAMES = ['Bronze', 'Silver', 'Gold'];
const LEVEL_CLASSES = ['badge-bronze', 'badge-silver', 'badge-gold'];

// State
let currentUser = null;
let userYear = null;
let taughtSubs = null;       // Set of sub-topic keys covered in class for student's year (null if unknown/none)
let decksLoaded = false;
let deckCards = {};          // { deckId: [card, ...] }
let userProgress = {};       // { '<deck>_<id>': { easiness, repetitions, interval, nextReview, lapses? } }
let settings = { newCardsPerDay: 5, lastStudyDate: null, newCardsToday: {}, enabledDecks: {}, studyAhead: false };

// Study session state
let currentDeck = null;
let currentCard = null;
let isFlipped = false;
let studyQueue = [];
let sessionDone = 0;
let sessionInitialTotal = 0;
let sessionSeen = new Set(); // cardKeys already rewarded (quality >= 2) in this session
let sessionRequeuedDue = new Set(); // due cardKeys rated Again (1) and re-queued so their retry still earns daily rewards
let sessionSpecs = [];       // unique spec points reviewed in this session (in order)
let sessionWeakSpecs = [];   // unique spec points rated Again (1) or Hard (2) in this session
let sessionMode = 'deck';    // 'deck' | 'mixed' | 'weak' | 'topic' | 'spec'
let sessionLabel = '';
let lastUndo = null;         // snapshot for Undo
let activeTopicSubj = 'B';
let progressFilterDeck = null;
let urlHandled = false;
let ratingBusy = false;

const userDocRef = () => (db && currentUser) ? db.collection('users').doc(currentUser.uid) : null;
const localKey = () => 'cbs.flashcards.' + (currentUser ? currentUser.uid : 'anon');

/* ---------- Spec hierarchy lookup (for topic browser + taught filter) ---------- */
const PT_TO_SUB = {};
const TOPIC_TREE = { B: [], C: [], P: [] };
if (typeof SPEC !== 'undefined') {
  SPEC.forEach(s => {
    const L = s.name[0];
    s.topics.forEach(t => {
      const subs = [];
      t.subs.forEach(sb => {
        if (sb.name === 'Units') return;
        const subKey = L + t.n + sb.l;
        const pts = sb.points.map(p => L + p.id);
        pts.forEach(k => { PT_TO_SUB[k] = subKey; });
        subs.push({ key: subKey, l: sb.l, name: sb.name, pts });
      });
      if (subs.length) TOPIC_TREE[L].push({ key: L + t.n, n: t.n, name: t.name, subs });
    });
  });
}

/* ---------- SM-2 Algorithm (fixed: Hard stays in learning; Again re-queues in session) ---------- */
class SM2 {
  static calculate(quality, repetitions, easiness, interval) {
    const q = Math.min(4, Math.max(1, quality || 1));
    const ef0 = typeof easiness === 'number' && easiness >= 1.3 ? easiness : 2.5;
    const reps0 = repetitions || 0;
    const int0 = interval || 0;
    let ef = ef0, reps = reps0, days = int0;

    if (q === 1) {
      // Again: reset reps to 0, re-queue in session, keep due immediately if user leaves before retrying
      reps = 0;
      days = 0;
      ef = Math.max(1.3, ef0 - 0.2);
    } else if (q === 2) {
      // Hard: keep in learning (reps >= 1), shorter interval than Good
      reps = Math.max(1, reps0);
      ef = Math.max(1.3, ef0 - 0.15);
      days = reps0 <= 1 ? 1 : Math.max(1, Math.round(int0 * 1.2));
    } else if (q === 3) {
      // Good: standard SM-2 progression
      reps = reps0 + 1;
      if (reps === 1) days = 1;
      else if (reps === 2) days = 6;
      else days = Math.max(int0 + 1, Math.round(int0 * ef0));
    } else {
      // Easy: faster progression
      reps = reps0 + 1;
      ef = Math.min(3.0, ef0 + 0.15);
      if (reps === 1) days = 4;
      else if (reps === 2) days = 10;
      else days = Math.max(int0 + 2, Math.round(int0 * ef * 1.3));
    }

    const dayStart = new Date(); dayStart.setHours(4, 0, 0, 0);
    const nextReview = days > 0 ? dayStart.getTime() + days * 86400000 : Date.now();
    return {
      easiness: Math.round(ef * 100) / 100,
      repetitions: reps,
      interval: days,
      nextReview
    };
  }
  static formatInterval(days, quality) {
    if (quality === 1) return 'This session';
    if (days === 1) return '1 day';
    if (days < 30) return `${days} days`;
    const mo = Math.round(days / 30 * 10) / 10;
    return mo === 1 ? '1 month' : `${mo} months`;
  }
}

/* ---------- Optional deck & covered-in-class helpers ---------- */
function isDeckEnabled(deckId) {
  const m = DECK_META[deckId];
  if (!m || !m.optional) return true;
  if (settings.enabledDecks && typeof settings.enabledDecks[deckId] === 'boolean') {
    return settings.enabledDecks[deckId];
  }
  // Keep an optional deck enabled automatically if the student already has saved progress on it
  const prefix = deckId + '_';
  return Object.keys(userProgress).some(k => k.startsWith(prefix));
}
const isCoveredOnly = () => !!taughtSubs && !settings.studyAhead;

/* ---------- Storage (localStorage + Firestore merge with timeout) ---------- */
function saveLocal() {
  try {
    localStorage.setItem(localKey(), JSON.stringify({ progress: userProgress, settings }));
  } catch (e) {}
}
function loadLocal() {
  try {
    const raw = JSON.parse(localStorage.getItem(localKey()) || 'null');
    if (raw && typeof raw === 'object') {
      userProgress = raw.progress || {};
      settings = Object.assign({ newCardsPerDay: 5, lastStudyDate: null, newCardsToday: {}, enabledDecks: {}, studyAhead: false }, raw.settings || {});
    } else {
      userProgress = {};
      settings = { newCardsPerDay: 5, lastStudyDate: null, newCardsToday: {}, enabledDecks: {}, studyAhead: false };
    }
  } catch (e) {
    userProgress = {};
    settings = { newCardsPerDay: 5, lastStudyDate: null, newCardsToday: {}, enabledDecks: {}, studyAhead: false };
  }
  rollDayIfNeeded();
}
function rollDayIfNeeded() {
  if (!settings || typeof settings !== 'object') settings = { newCardsPerDay: 5, lastStudyDate: null, newCardsToday: {}, enabledDecks: {}, studyAhead: false };
  if (!settings.newCardsToday || typeof settings.newCardsToday !== 'object') settings.newCardsToday = {};
  if (!settings.enabledDecks || typeof settings.enabledDecks !== 'object') settings.enabledDecks = {};
  if (typeof settings.studyAhead !== 'boolean') settings.studyAhead = false;
  if (!settings.newCardsPerDay || settings.newCardsPerDay < 1) settings.newCardsPerDay = 5;
  const today = new Date().toDateString();
  if (settings.lastStudyDate !== today) {
    settings.lastStudyDate = today;
    settings.newCardsToday = {};
  }
}

async function syncSettingsToFirestore() {
  saveLocal();
  const ref = userDocRef();
  if (!ref && !(currentUser && window.CBSNet && CBSNet.fsSetMerge)) return;
  try {
    if (window.CBSNet && CBSNet.fsSetMerge) await CBSNet.fsSetMerge('users', currentUser.uid, { settings }, { ms: 8000, mergeMaps: ['settings'] });
    else await withTimeout(ref.set({ settings }, { merge: true }), 8000);
    if (window.CBSNet && CBSNet.clearSaveFailure) CBSNet.clearSaveFailure('Flashcards');
  } catch (e) {
    console.warn('[FC] Settings save failed:', e.message || e);
    if (window.CBSNet && CBSNet.reportSaveFailure) {
      CBSNet.reportSaveFailure({ area: 'Flashcards', detail: (e && e.message) || e, retry: () => syncSettingsToFirestore() });
    }
  }
}

const DELETE_SENTINEL = Symbol('delete');
const pendingCloud = new Map(); // cardKey -> cardProg | DELETE_SENTINEL
let cloudWriteChain = Promise.resolve();
let cloudChainUid = null;

function enqueueCloudWrite(uid, task) {
  if (cloudChainUid !== uid) {
    cloudChainUid = uid;
    cloudWriteChain = Promise.resolve();
  }
  const next = cloudWriteChain.then(() => {
    if (!currentUser || currentUser.uid !== uid) return;
    return task();
  }, () => {
    if (!currentUser || currentUser.uid !== uid) return;
    return task();
  });
  cloudWriteChain = next.catch(() => {});
  return next;
}

function pickNewerCard(a, b) {
  if (!a) return b;
  if (!b) return a;
  const ta = Number(a.reviewedAt) || 0;
  const tb = Number(b.reviewedAt) || 0;
  if (ta !== tb) return ta > tb ? a : b;
  const ra = (Number(a.repetitions) || 0) + (Number(a.lapses) || 0);
  const rb = (Number(b.repetitions) || 0) + (Number(b.lapses) || 0);
  if (ra !== rb) return ra > rb ? a : b;
  return (Number(a.nextReview) || 0) >= (Number(b.nextReview) || 0) ? a : b;
}

async function writePendingCard(uid, cardKey, val) {
  const ref = userDocRef();
  if (!ref && !(currentUser && window.CBSNet && CBSNet.fsSetMerge)) return;
  if (val === DELETE_SENTINEL) {
    let deleted = false;
    if (ref && firebase.firestore && firebase.firestore.FieldPath && !(window.CBSNet && CBSNet.transport && CBSNet.transport.fs && CBSNet.transport.fs !== 'sdk')) {
      try {
        await withTimeout(ref.update(
          new firebase.firestore.FieldPath('progress', cardKey),
          firebase.firestore.FieldValue.delete(),
          'settings',
          settings
        ), 5000);
        deleted = true;
      } catch (sdkErr) {
        if (!(window.CBSNet && CBSNet.fsSetMerge)) throw sdkErr;
      }
    }
    if (!deleted && window.CBSNet && CBSNet.fsSetMerge) {
      await CBSNet.fsSetMerge('users', uid, { progress: userProgress, settings }, { ms: 8000, mergeMaps: ['settings'] });
    }
  } else {
    const body = { progress: { [cardKey]: val }, settings };
    if (window.CBSNet && CBSNet.fsSetMerge) await CBSNet.fsSetMerge('users', uid, body, { ms: 8000, mergeMaps: ['progress', 'settings'] });
    else await withTimeout(ref.set(body, { merge: true }), 8000);
  }
}

async function flushPendingCloud() {
  const uid = currentUser && currentUser.uid;
  if (!uid || !pendingCloud.size) return;
  return enqueueCloudWrite(uid, async () => {
    let lastErr = null;
    for (const [k, v] of [...pendingCloud.entries()]) {
      if (!currentUser || currentUser.uid !== uid) return;
      try {
        await writePendingCard(uid, k, v);
        if (pendingCloud.get(k) === v) pendingCloud.delete(k);
      } catch (e) {
        lastErr = e;
      }
    }
    if (!currentUser || currentUser.uid !== uid) return;
    if (pendingCloud.size === 0) {
      if (window.CBSNet && CBSNet.clearSaveFailure) CBSNet.clearSaveFailure('Flashcards');
    } else if (lastErr && window.CBSNet && CBSNet.reportSaveFailure) {
      CBSNet.reportSaveFailure({ area: 'Flashcards', detail: (lastErr && lastErr.message) || lastErr, retry: flushPendingCloud });
    }
  });
}

async function syncUserFromFirestore() {
  const reqUid = currentUser && currentUser.uid;
  const ref = userDocRef();
  if (!reqUid || (!ref && !(window.CBSNet && CBSNet.fsGet))) return;
  let anonProg = {};
  let hadAnon = false;
  try {
    const rawAnon = JSON.parse(localStorage.getItem('cbs.flashcards.anon') || 'null');
    if (rawAnon && rawAnon.progress && Object.keys(rawAnon.progress).length) {
      anonProg = rawAnon.progress;
      hadAnon = true;
    }
  } catch (e) {}
  try {
    const snap = (window.CBSNet && CBSNet.fsGet)
      ? await CBSNet.fsGet('users', reqUid, 8000)
      : await withTimeout(ref.get(), 8000);
    if (!currentUser || currentUser.uid !== reqUid) return;
    const data = snap && snap.exists ? snap.data() : null;
    if (data) {
      userYear = data.year || null;
      const cloudProg = data.progress || {};
      const localBase = Object.assign({}, userProgress);
      Object.entries(anonProg).forEach(([k, v]) => { localBase[k] = pickNewerCard(localBase[k], v); });
      const merged = Object.assign({}, cloudProg);
      const toPush = {};
      Object.entries(localBase).forEach(([k, lv]) => {
        const cv = cloudProg[k];
        const win = pickNewerCard(lv, cv);
        merged[k] = win;
        if (win === lv && (!cv || JSON.stringify(lv) !== JSON.stringify(cv))) toPush[k] = lv;
      });
      userProgress = merged;
      if (data.settings) {
        const localEnabled = (settings && settings.enabledDecks) || {};
        const cloudEnabled = (data.settings && data.settings.enabledDecks) || {};
        settings = Object.assign(
          { newCardsPerDay: 5, lastStudyDate: null, newCardsToday: {}, enabledDecks: {}, studyAhead: false },
          data.settings,
          { enabledDecks: Object.assign({}, localEnabled, cloudEnabled) }
        );
        if (window.CBSMode) CBSMode.syncFromDoc(data);
      }
      rollDayIfNeeded();
      try { localStorage.setItem('cbs.questing.uid', JSON.stringify(reqUid)); } catch (e) {}
      if (window.CBSCourse) CBSCourse.update(reqUid, data.course || null);
      if (Object.keys(toPush).length) {
        Object.entries(toPush).forEach(([k, v]) => pendingCloud.set(k, v));
        await flushPendingCloud();
        if (!currentUser || currentUser.uid !== reqUid) return;
      }
      if (hadAnon && pendingCloud.size === 0) {
        try { localStorage.removeItem('cbs.flashcards.anon'); } catch (e) {}
      }
    } else {
      Object.entries(anonProg).forEach(([k, v]) => { userProgress[k] = pickNewerCard(userProgress[k], v); });
      rollDayIfNeeded();
      const initBody = {
        email: currentUser.email,
        displayName: currentUser.displayName,
        createdAt: Date.now(),
        progress: userProgress,
        settings
      };
      if (window.CBSNet && CBSNet.fsSetMerge) await CBSNet.fsSetMerge('users', reqUid, initBody, { ms: 8000 });
      else await withTimeout(ref.set(initBody, { merge: true }), 8000);
      if (!currentUser || currentUser.uid !== reqUid) return;
      if (hadAnon) { try { localStorage.removeItem('cbs.flashcards.anon'); } catch (e) {} }
    }
    if (pendingCloud.size === 0 && window.CBSNet && CBSNet.clearSaveFailure) CBSNet.clearSaveFailure('Flashcards');
    saveLocal();
    await loadTaughtTopics();
  } catch (e) {
    if (!currentUser || currentUser.uid !== reqUid) return;
    console.warn('[FC] Firestore load failed, using browser copy:', e.message || e);
    showSyncBanner('offline');
    if (window.CBSNet && CBSNet.reportSaveFailure) {
      CBSNet.reportSaveFailure({ area: 'Flashcards', detail: (e && e.message) || e, retry: () => syncUserFromFirestore() });
    }
  }
}

async function saveCardToFirestore(cardKey, cardProg) {
  saveLocal();
  const uid = currentUser && currentUser.uid;
  const ref = userDocRef();
  if (!uid || (!ref && !(window.CBSNet && CBSNet.fsSetMerge))) return;
  pendingCloud.set(cardKey, cardProg);
  return enqueueCloudWrite(uid, async () => {
    if (pendingCloud.get(cardKey) !== cardProg) return;
    try {
      await writePendingCard(uid, cardKey, cardProg);
      if (pendingCloud.get(cardKey) === cardProg) pendingCloud.delete(cardKey);
      if (pendingCloud.size === 0 && window.CBSNet && CBSNet.clearSaveFailure) CBSNet.clearSaveFailure('Flashcards');
    } catch (e) {
      console.warn('[FC] Could not sync card to cloud (saved in browser):', e.message || e);
      if (currentUser && currentUser.uid === uid && window.CBSNet && CBSNet.reportSaveFailure) {
        CBSNet.reportSaveFailure({ area: 'Flashcards', detail: (e && e.message) || e, retry: flushPendingCloud });
      }
    }
  });
}

function updateTaughtBar() {
  const wrap = document.getElementById('taughtToggleWrap');
  const statusEl = document.getElementById('taughtStatus');
  const chk = document.getElementById('studyAheadChk');
  if (!wrap) return;
  if (!taughtSubs || !taughtSubs.size) {
    wrap.hidden = true;
    return;
  }
  wrap.hidden = false;
  if (chk) chk.checked = !!settings.studyAhead;
  if (statusEl) {
    const n = taughtSubs.size;
    if (settings.studyAhead) {
      statusEl.classList.add('ahead');
      statusEl.textContent = `🚀 Studying ahead · All topics unlocked (Year ${userYear})`;
    } else {
      statusEl.classList.remove('ahead');
      statusEl.textContent = `📚 Covered in class only · Year ${userYear} (${n} sub-topic${n === 1 ? '' : 's'})`;
    }
  }
}

async function loadTaughtTopics() {
  const reqUid = currentUser && currentUser.uid;
  const reqYear = userYear;
  taughtSubs = null;
  if (!reqUid || !reqYear || !window.CBSSchool) {
    updateTaughtBar();
    return;
  }
  let val = null;
  if (rt) {
    try {
      val = await CBSSchool.rtGet(rt, 'school/taught/Y' + reqYear, 6000);
    } catch (e) {}
  }
  if (!currentUser || currentUser.uid !== reqUid) return;
  if (!val) {
    const cached = CBSSchool.cached && CBSSchool.cached();
    if (cached && cached.taught && cached.taught['Y' + reqYear]) {
      val = cached.taught['Y' + reqYear];
    }
  }
  const keys = val ? Object.keys(val).filter(k => val[k]) : [];
  if (keys.length) {
    taughtSubs = new Set(keys);
  }
  updateTaughtBar();
}

function showSyncBanner(mode) {
  const b = document.getElementById('syncBanner');
  const txt = document.getElementById('syncText');
  const btn = document.getElementById('bannerSignIn');
  if (!b) return;
  if (mode === 'signed-in') {
    b.hidden = true;
    return;
  }
  b.hidden = false;
  if (mode === 'offline' || !FB_READY || !auth) {
    b.classList.add('offline');
    txt.textContent = !FB_READY ? 'Offline / school filter mode: flashcards work normally and your progress is saved in this browser.'
      : 'Could not reach the cloud right now — your progress is saved in this browser.';
    btn.hidden = true;
  } else {
    b.classList.remove('offline');
    txt.textContent = isPlainMode()
      ? 'Sign in with Google to save your flashcard progress across devices — or start studying now (saved in this browser).'
      : 'Sign in with Google to save progress across devices and power your Breadventure Land adventurer — or start studying now (saved in this browser).';
    btn.hidden = false;
  }
}

window.loginWithGoogle = async function () {
  if (!auth) return;
  try {
    await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
    // onAuthStateChanged handles initialization once
  } catch (e) {
    if (e && e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') {
      alert('Sign-in did not work: ' + (e.message || e));
    }
  }
};

/* ---------- Card loading & course/taught filtering ---------- */
function processHtmlWithImages(html) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  tmp.querySelectorAll('img').forEach(img => {
    const src = img.getAttribute('src');
    if (src && !/^(https?:|data:|\/)/i.test(src)) {
      const clean = src.startsWith('media/') ? src.slice(6) : src;
      img.setAttribute('src', 'media/' + clean.split('/').map(encodeURIComponent).join('/'));
    }
  });
  return tmp.innerHTML;
}

function cardAllowedByCourse(c) {
  if (!window.CBSCourse) return true;
  if (!CBSCourse.has(c.spec)) return false;
  if (CBSCourse.sa && c.daOnly) return false;
  return true;
}

function cardAllowedByTaught(c) {
  if (!isCoveredOnly()) return true;
  if (c.spec) {
    const sub = PT_TO_SUB[c.spec];
    if (sub) return taughtSubs.has(sub);
  }
  const topicKey = c.topic || (c.spec ? c.spec.split('.')[0] : null);
  if (topicKey) {
    for (const s of taughtSubs) if (s.startsWith(topicKey)) return true;
    return false;
  }
  return false;
}

function activeCards(deckId) {
  return (deckCards[deckId] || []).filter(cardAllowedByTaught);
}

function enabledDeckCards(respectTaught = true) {
  return Object.keys(DECK_META)
    .filter(isDeckEnabled)
    .flatMap(id => respectTaught ? activeCards(id) : (deckCards[id] || []));
}

function slugifyTerm(s) {
  return String(s || '').toLowerCase()
    .replace(/[\u2018\u2019']/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '') || 'term';
}

function buildKeywordDeck() {
  const src = window.KEYWORDS || {};
  const out = [];
  const seen = new Set();
  Object.entries(src).forEach(([pt, list]) => {
    if (!Array.isArray(list)) return;
    if (window.CBSCourse && !CBSCourse.has(pt)) return;
    const subj = pt[0];
    const topic = pt.split('.')[0];
    const sub = PT_TO_SUB[pt] || null;
    list.forEach(entry => {
      if (!Array.isArray(entry) || entry.length < 2) return;
      const [word, meaning, tag] = entry;
      if (window.CBSCourse && CBSCourse.sa && tag === 'DA') return;
      const baseId = pt + '_' + slugifyTerm(word);
      let id = baseId, n = 2;
      while (seen.has(id)) { id = baseId + '_' + n++; }
      seen.add(id);
      out.push({
        id,
        deck: 'keywords',
        front: `<div class="fc-kw-kicker">Examiner Key Word · ${esc(SUBJ_NAME[subj] || '')}</div><div class="fc-kw-term">${esc(word)}</div><div class="fc-kw-ask">Define or explain this term as an examiner would mark it.</div>`,
        back: `<div class="fc-kw-def">${esc(meaning)}</div>`,
        spec: pt,
        topic,
        sub,
        subj
      });
    });
  });
  return out;
}

async function parseAllDecks(force = false) {
  if (decksLoaded && !force) return;
  await Promise.all(Object.keys(DECK_META).map(async deckId => {
    const meta = DECK_META[deckId];
    if (meta.fromKeywords) {
      deckCards[deckId] = buildKeywordDeck();
      return;
    }
    try {
      const res = await fetch(meta.file);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const raw = await res.json();
      deckCards[deckId] = raw
        .filter(cardAllowedByCourse)
        .map(c => ({
          id: c.id,
          deck: deckId,
          front: processHtmlWithImages(c.front),
          back: processHtmlWithImages(c.back),
          spec: c.spec || null,
          topic: c.topic || null,
          sub: c.spec ? (PT_TO_SUB[c.spec] || null) : null,
          subj: meta.subj
        }));
    } catch (e) {
      console.error('[FC] Failed to load', meta.file, e);
      deckCards[deckId] = [];
    }
  }));
  decksLoaded = true;
}

/* ---------- Stats & categorization (fixed: lapsed cards are 'learning', never 'unseen') ---------- */
function categorizeCard(cardKey) {
  const p = userProgress[cardKey];
  if (!p) return 'unseen';
  if (p.interval >= 21 && p.repetitions > 0) return 'mastered';
  return 'learning';
}

function getCardListStats(cards) {
  let unseen = 0, learning = 0, mastered = 0;
  cards.forEach(c => {
    const cat = categorizeCard(`${c.deck}_${c.id}`);
    if (cat === 'unseen') unseen++;
    else if (cat === 'learning') learning++;
    else mastered++;
  });
  return { unseen, learning, mastered, total: cards.length };
}

function getDueCardsForDeck(deckId, bypassLimit = false) {
  const cards = activeCards(deckId);
  const now = Date.now();
  const deckNewToday = (settings.newCardsToday && settings.newCardsToday[deckId]) || 0;
  const limit = bypassLimit ? (deckNewToday + 5) : settings.newCardsPerDay;
  const reviews = [], fresh = [];
  for (const card of cards) {
    const key = `${deckId}_${card.id}`;
    const p = userProgress[key];
    if (!p) {
      if (deckNewToday + fresh.length < limit) fresh.push(card);
    } else if (p.nextReview <= now) {
      reviews.push(card);
    }
  }
  // Reviews oldest-due first, then new cards
  reviews.sort((a, b) => (userProgress[`${deckId}_${a.id}`].nextReview || 0) - (userProgress[`${deckId}_${b.id}`].nextReview || 0));
  return { reviews, fresh, all: reviews.concat(fresh) };
}

function getDueCount(deckId) {
  if (!isDeckEnabled(deckId)) return 0;
  return getDueCardsForDeck(deckId, false).all.length;
}

const totalDue = () => Object.keys(DECK_META).reduce((n, id) => n + getDueCount(id), 0);

/* ---------- Badges ---------- */
function computeBadges(progressData) {
  const stats = { studied: 0, mastered: 0, deckMastered: {}, decksTouched: 0 };
  Object.keys(DECK_META).forEach(deckId => {
    let mastered = 0;
    (deckCards[deckId] || []).forEach(card => {
      const p = progressData[`${deckId}_${card.id}`];
      if (!p) return;
      stats.studied++;
      if (p.interval >= 21 && p.repetitions > 0) {
        mastered++;
        stats.mastered++;
      }
    });
    stats.deckMastered[deckId] = mastered;
    if (mastered > 0) stats.decksTouched++;
  });
  const earned = [];
  Object.entries(BADGES).forEach(([id, b]) => {
    let value = 0;
    if (b.metric === 'studied') value = stats.studied;
    else if (b.metric === 'mastered') value = stats.mastered;
    else if (b.metric === 'deck-mastered') value = stats.deckMastered[b.deck] || 0;
    else if (b.metric === 'decks-touched') value = stats.decksTouched;
    let level = 0;
    b.levels.forEach((th, i) => { if (value >= th) level = i + 1; });
    if (level > 0) earned.push({ id, ...b, level, threshold: b.levels[level - 1], next: b.levels[level] || null, value });
  });
  return { badges: earned, stats };
}

function renderBadges() {
  const row = document.getElementById('badgesRow');
  const det = document.getElementById('badgeDetail');
  if (!row) return;
  const { badges } = computeBadges(userProgress);
  if (!badges.length) { row.innerHTML = ''; if (det) det.hidden = true; return; }
  row.innerHTML = badges.map((b, i) =>
    `<button type="button" class="badge-chip ${LEVEL_CLASSES[b.level - 1]}" data-bi="${i}">`
    + `<span>${b.icon}</span><span>${esc(b.name)}</span><small>${LEVEL_NAMES[b.level - 1]}</small></button>`
  ).join('');
  row.querySelectorAll('.badge-chip').forEach(btn => {
    btn.onclick = () => {
      const b = badges[Number(btn.dataset.bi)];
      if (!b || !det) return;
      det.innerHTML = `<span><b>${b.icon} ${esc(b.name)} (${LEVEL_NAMES[b.level - 1]})</b> — ${b.value} ${esc(b.desc)}${b.next ? ` · next tier at ${b.next}` : ' · max tier!'}</span>`
        + `<button type="button" class="tb-btn" onclick="document.getElementById('badgeDetail').hidden=true">✕</button>`;
      det.hidden = false;
    };
  });
}

/* ---------- Breadventure Land integration ---------- */
function importOldReviews() {
  if (typeof QE === 'undefined' || !currentUser) return;
  const list = [];
  Object.keys(DECK_META).forEach(deckId => (deckCards[deckId] || []).forEach(card => {
    const key = `${deckId}_${card.id}`, p = userProgress[key];
    if (p && p.repetitions > 0) list.push({ key, spec: card.spec, reps: p.repetitions, last: ymd(p.nextReview - p.interval * 864e5) });
  }));
  QE.importCards(list);
}
function lootPick() {
  if (typeof ADV_ITEMS === 'undefined') return null;
  const pool = ADV_ITEMS.filter(i => ['common', 'uncommon'].includes(i.r) && i.from !== 'Starter outfit' && !i.dark);
  return pool.length ? pool[Math.floor(Math.random() * pool.length)].id : null;
}
const isPlainMode = () => !!(window.CBSMode && CBSMode.isPlain());
function applyPlainModeUI() {
  const plain = isPlainMode();
  const k = document.getElementById('fcKickLabel');
  const s = document.getElementById('fcSubText');
  if (k) k.textContent = plain ? '🃏 Spaced Repetition' : '🃏 Breadventure Land';
  if (s) s.textContent = plain
    ? 'Key facts and definitions, with spaced repetition: cards you find hard come back sooner.'
    : 'Key facts and definitions, with spaced repetition: cards you find hard come back sooner. Every card counts in Breadventure Land.';
}
function renderQuest() {
  applyPlainModeUI();
  const el = document.getElementById('questPanel');
  if (!el || typeof QE === 'undefined' || !currentUser || isPlainMode()) { if (el) el.hidden = true; return; }
  el.hidden = false;
  const d = QE.cardsToday(), target = QE.cardsTarget(), pct = Math.min(100, d.n / target * 100);
  let pic = '';
  try {
    if (typeof PIXEL !== 'undefined') {
      const look = (QE.game && QE.game.look) || null;
      const eq = (QE.game && QE.game.eq) || null;
      pic = PIXEL.portrait(look || PIXEL.DEFAULT, eq || {});
    }
  } catch (e) {}
  const title = d.done ? '✅ Today\'s flashcards done: <b>+1 move</b> on Breadventure Land and a loot drop'
    : QE.missionsToday() ? 'Today\'s +1 move is already won (you did a mission). Cards still give XP, ❤ Health and 🔮 mana.'
    : `Review <b>${target}</b> card${target > 1 ? 's' : ''} today for <b>+1 move</b> on Breadventure Land and a loot drop`;
  el.innerHTML = `${pic ? `<img class="px" src="${pic}" alt="">` : ''}
    <div class="q-main"><div class="q-kick">Breadventure Land · every card counts</div>
    <div class="q-title">${title}</div>
    <div class="q-bar ${d.done ? 'done' : ''}"><i style="width:${pct}%"></i></div>
    <div class="q-earned">Today: ${d.n} card${d.n === 1 ? '' : 's'} · +${d.xp} XP${d.xp >= QE.CARD.xpCap ? ' (daily max)' : ''} · ❤ +${d.n} Health · 🔮 +${d.n} mana · 🪙 +${d.coins}.
    A card rated Good or Easy on two different days is secured and counts for up to half of its spec point (prove the rest with Practice or Questing).</div></div>
    <a class="q-go" href="/breadventure/adventurer-home.html">My Adventurer →</a>`;
}
function gain(html) {
  const g = document.createElement('div');
  g.className = 'gain';
  g.innerHTML = html;
  document.body.appendChild(g);
  setTimeout(() => g.remove(), 1900);
}
function showLoot(id) {
  const it = (typeof ADV_ITEMS !== 'undefined') && ADV_ITEMS.find(i => i.id === id);
  if (!it || typeof PIXEL === 'undefined') return;
  const box = document.createElement('div');
  box.className = 'loot-pop';
  box.innerHTML = `<div class="box"><div style="color:#2563eb;font-weight:800;text-transform:uppercase;font-size:.75em;letter-spacing:.06em">Today's flashcards done · loot</div>
    <img src="/img/mascot/head-laugh.webp" alt="" style="width:68px;height:68px;image-rendering:auto;vertical-align:middle;margin-right:8px"><img src="${PIXEL.item(id)}" alt="" style="vertical-align:middle">
    <h3 style="margin:8px 0 4px">${esc(it.name)}</h3><p style="color:#555;margin-bottom:8px"><i>${esc(it.d)}</i></p>
    <p style="margin-bottom:10px"><b>+1 move</b> on Breadventure Land tonight.</p>
    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
      <a class="btn alt sm" href="/breadventure/adventurer-wardrobe.html">Wear it →</a>
      <button type="button" class="btn sm" onclick="this.closest('.loot-pop').remove()">Keep going</button>
    </div></div>`;
  document.body.appendChild(box);
}

/* ---------- Deck Selector & Topic Browser rendering ---------- */
function renderDeckTile(id) {
  const m = DECK_META[id];
  const enabled = isDeckEnabled(id);
  const cards = activeCards(id);
  const coveredOnly = isCoveredOnly();
  const st = getCardListStats(cards);

  if (m.optional && !enabled) {
    const countNote = coveredOnly
      ? `${st.total} covered card${st.total === 1 ? '' : 's'} (${(deckCards[id] || []).length} total)`
      : `${st.total} card${st.total === 1 ? '' : 's'}`;
    return `<div class="deck-item deck-off" data-deck="${id}" style="--dc:${m.color}" onclick="toggleOptionalDeck('${id}', true)">
      <div class="d-top">
        <span class="d-ic">${m.icon}</span>
        <div class="d-name">
          <h3>${esc(m.name)}</h3>
          <div class="d-count">${countNote}</div>
        </div>
        <div class="d-right"><span class="deck-opt-pill">Off</span><div class="d-duel" style="margin-top:3px">Optional</div></div>
      </div>
      <div class="d-blurb">${esc(m.blurb || '')}</div>
      <div class="d-actions">
        <button type="button" class="turn-on-btn" onclick="event.stopPropagation();toggleOptionalDeck('${id}', true)">+ Turn on deck</button>
      </div>
    </div>`;
  }

  const due = getDueCount(id);
  const masteredPct = st.total ? Math.round((st.mastered / st.total) * 100) : 0;
  const learningPct = st.total ? Math.round((st.learning / st.total) * 100) : 0;
  const unseenPct = st.total ? Math.max(0, 100 - masteredPct - learningPct) : 100;
  const hasMoreUnseen = st.unseen > 0;
  const dueHTML = !st.total
    ? `<div class="d-duel">0 covered</div>`
    : due > 0
      ? `<div class="d-due">${due}</div><div class="d-duel">due today</div>`
      : `<div class="d-none">All done ✓</div>`;
  const actionLeft = due > 0
    ? `<span class="d-go">Study ${due} due →</span>`
    : (st.total
      ? `<span class="d-go" style="color:var(--green)">Caught up</span>`
      : `<span class="d-count">Not covered in class yet</span>`);
  const actionRight = [
    (!st.total && coveredOnly) ? `<button type="button" class="study-more-btn" onclick="event.stopPropagation();toggleStudyAhead(true)">Study ahead</button>` : '',
    (due === 0 && hasMoreUnseen) ? `<button type="button" class="study-more-btn" onclick="event.stopPropagation();startDeck('${id}',true)">+5 new cards</button>` : '',
    m.optional ? `<button type="button" class="turn-off-btn" onclick="event.stopPropagation();toggleOptionalDeck('${id}', false)">Turn off</button>` : ''
  ].filter(Boolean).join('');

  return `<div class="deck-item" data-deck="${id}" style="--dc:${m.color}" onclick="startDeck('${id}', false)">
    <div class="d-top">
      <span class="d-ic">${m.icon}</span>
      <div class="d-name">
        <h3>${esc(m.name)}${m.optional ? ' <span class="deck-opt-pill on">Optional</span>' : ''}</h3>
        <div class="d-count">${st.total} card${st.total === 1 ? '' : 's'}${coveredOnly ? ' covered' : ''}</div>
      </div>
      <div class="d-right">${dueHTML}</div>
    </div>
    <div class="progress-bar-container">
      ${masteredPct ? `<div class="progress-segment progress-mastered" style="width:${masteredPct}%"></div>` : ''}
      ${learningPct ? `<div class="progress-segment progress-learning" style="width:${learningPct}%"></div>` : ''}
      ${unseenPct ? `<div class="progress-segment progress-unseen" style="width:${unseenPct}%"></div>` : ''}
    </div>
    <div class="progress-legend">
      ${st.mastered ? `<span><i class="lg-dot" style="background:${m.color}"></i>${st.mastered} mastered</span>` : ''}
      ${st.learning ? `<span><i class="lg-dot" style="background:#facc15"></i>${st.learning} learning</span>` : ''}
      <span><i class="lg-dot" style="background:#e7e2d6"></i>${st.unseen} unseen</span>
    </div>
    <div class="d-actions">
      ${actionLeft}
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">${actionRight}</div>
    </div>
  </div>`;
}

function renderAllDeckUI() {
  const deckList = document.getElementById('deckList');
  const ids = Object.keys(DECK_META);
  const totalCards = ids.reduce((n, id) => n + (deckCards[id] || []).length, 0);

  if (totalCards === 0) {
    deckList.innerHTML = `<div class="err-box"><h3>⚠️ Could not load flashcards</h3>
      <p style="margin-top:6px">The flashcard data files in <code>Flashcards/data/</code> could not be loaded. Refresh the page or check your connection.</p></div>`;
    return;
  }

  const coreIds = ids.filter(id => !DECK_META[id].optional);
  const optIds = ids.filter(id => DECK_META[id].optional);
  deckList.innerHTML = `<div class="deck-grid-core">${coreIds.map(renderDeckTile).join('')}</div>`
    + (optIds.length ? `<div class="deck-opt-head">Optional decks <span>— click to turn on and add to your study routine</span></div><div class="deck-grid-opt">${optIds.map(renderDeckTile).join('')}</div>` : '');

  updateTaughtBar();
  updateTotalDueToday();
  renderQuickActions();
  renderBadges();
  renderQuest();
  renderTopicBrowser();
  if (typeof QE !== 'undefined' && currentUser) QE.cardsDue(totalDue());
}

function getStrugglingCards() {
  const out = [];
  Object.keys(DECK_META).filter(isDeckEnabled).forEach(deckId => {
    activeCards(deckId).forEach(card => {
      const p = userProgress[`${deckId}_${card.id}`];
      if (p && ((p.lapses || 0) > 0 || (typeof p.easiness === 'number' && p.easiness < 2.4))) {
        out.push({ card, score: (p.lapses || 0) * 2 + (2.5 - (p.easiness || 2.5)) });
      }
    });
  });
  out.sort((a, b) => b.score - a.score);
  return out.map(x => x.card);
}

function renderQuickActions() {
  const box = document.getElementById('quickActs');
  if (!box) return;
  const due = totalDue();
  const weak = getStrugglingCards();
  const parts = [];
  if (due > 0) {
    parts.push(`<button type="button" class="btn sm" id="studyAllDueBtn" onclick="startAllDueMixed()">⚡ Study all ${due} due (mixed)</button>`);
  }
  if (weak.length > 0) {
    parts.push(`<button type="button" class="btn sm fc-weak-btn" id="studyWeakBtn" onclick="startWeakCards()">🔥 Struggling cards (${weak.length})</button>`);
  }
  box.innerHTML = parts.join('');
}

window.startAllDueMixed = function () {
  const reviews = [], fresh = [];
  Object.keys(DECK_META).filter(isDeckEnabled).forEach(deckId => {
    const d = getDueCardsForDeck(deckId, false);
    reviews.push(...d.reviews);
    fresh.push(...d.fresh);
  });
  const mixed = shuffle(reviews).concat(shuffle(fresh));
  const label = `⚡ All due · Mixed (${mixed.length})` + (isCoveredOnly() ? ' · Covered in class' : '');
  beginSession(mixed, label, '#111', 'mixed', null);
};

window.startWeakCards = function () {
  const weak = getStrugglingCards();
  const label = `🔥 Struggling cards (${weak.length})`;
  beginSession(weak.slice(0, 25), label, '#991b1b', 'weak', null);
};

function updateTotalDueToday() {
  const total = totalDue();
  const el = document.getElementById('totalDueToday');
  const countEl = document.getElementById('totalDueCount');
  const timeEl = document.getElementById('totalDueTime');
  if (!el || !countEl) return;
  el.hidden = false;
  countEl.textContent = total;
  const mins = Math.round(total * 0.45);
  if (total === 0) timeEl.textContent = 'All caught up!';
  else if (mins < 1) timeEl.textContent = '~1 min';
  else if (mins < 60) timeEl.textContent = `~${mins} min`;
  else {
    const hrs = Math.floor(mins / 60), rem = mins % 60;
    timeEl.textContent = rem ? `~${hrs}h ${rem}m` : `~${hrs}h`;
  }
}

function renderTopicBrowser() {
  const box = document.getElementById('topicBrowser');
  if (!box || !TOPIC_TREE.B.length) return;
  box.hidden = false;
  const colors = { B: '#005e22', C: '#c8001e', P: '#d08000' };
  const icons = { B: '🌿', C: '🧪', P: '🚀' };
  const tabsEl = document.getElementById('tbTabs');
  const noteEl = document.getElementById('tbNote');
  const gridEl = document.getElementById('tbGrid');
  const coveredOnly = isCoveredOnly();

  tabsEl.innerHTML = ['B', 'C', 'P'].map(L =>
    `<button type="button" class="tb-tab ${L === activeTopicSubj ? 'on' : ''}" style="--dc:${colors[L]}" onclick="setTopicTab('${L}')">${icons[L]} ${SUBJ_NAME[L]}</button>`
  ).join('');

  const allSubjCards = enabledDeckCards(true).filter(c => (c.subj || DECK_META[c.deck].subj) === activeTopicSubj);
  const now = Date.now();

  const cardsHtml = TOPIC_TREE[activeTopicSubj].map(t => {
    const tCards = allSubjCards.filter(c => c.topic === t.key || (c.spec && c.spec.startsWith(t.key + '.')));
    if (!tCards.length) return '';
    const st = getCardListStats(tCards);
    const dueN = tCards.filter(c => { const p = userProgress[`${c.deck}_${c.id}`]; return !p || p.nextReview <= now; }).length;
    const subBtns = t.subs.map(sb => {
      const sCards = allSubjCards.filter(c => c.sub === sb.key);
      if (!sCards.length) return '';
      const untaughtCls = (taughtSubs && !taughtSubs.has(sb.key)) ? 'untaught' : '';
      return `<button type="button" class="tb-sub ${untaughtCls}" onclick="startSubTopic('${sb.key}')">${esc(t.n + sb.l)} ${esc(sb.name)} (${sCards.length})</button>`;
    }).filter(Boolean).join('');

    return `<div class="tb-card" style="--dc:${colors[activeTopicSubj]}">
      <div class="tb-card-top">
        <div>
          <h4>${t.n}. ${esc(t.name)}</h4>
          <div class="tb-meta">${st.total} cards · ${st.mastered} mastered · ${st.learning} learning · ${st.unseen} unseen</div>
        </div>
      </div>
      <div class="tb-acts">
        ${dueN ? `<button type="button" class="tb-btn primary" onclick="startTopic('${t.key}', true)">Study due (${dueN})</button>` : ''}
        <button type="button" class="tb-btn" onclick="startTopic('${t.key}', false)">All ${st.total} cards</button>
      </div>
      ${subBtns ? `<div class="tb-sublist">${subBtns}</div>` : ''}
    </div>`;
  }).filter(Boolean).join('');

  if (noteEl) {
    if (coveredOnly && cardsHtml) {
      noteEl.hidden = false;
      noteEl.innerHTML = `<span>Showing topics covered in class (Year ${userYear}).</span><button type="button" class="tb-btn" onclick="toggleStudyAhead(true)">Study ahead (show all topics)</button>`;
    } else {
      noteEl.hidden = true;
      noteEl.innerHTML = '';
    }
  }

  gridEl.innerHTML = cardsHtml || `<div class="tb-empty">
    <span>${coveredOnly ? `No ${SUBJ_NAME[activeTopicSubj]} topics have been marked as covered in class for Year ${userYear} yet.` : `No ${SUBJ_NAME[activeTopicSubj]} cards available.`}</span>
    ${coveredOnly ? `<button type="button" class="tb-btn primary" onclick="toggleStudyAhead(true)">Study ahead (show all topics)</button>` : ''}
  </div>`;
}

window.setTopicTab = function (L) {
  activeTopicSubj = L;
  renderTopicBrowser();
};

window.toggleStudyAhead = function (checked) {
  settings.studyAhead = !!checked;
  syncSettingsToFirestore();
  renderAllDeckUI();
  gain(settings.studyAhead ? '🚀 Studying ahead — all topics unlocked' : '📚 Limited to topics covered in class');
};

window.toggleOptionalDeck = function (deckId, enable) {
  const m = DECK_META[deckId];
  if (!m || !m.optional) return;
  if (!settings.enabledDecks || typeof settings.enabledDecks !== 'object') settings.enabledDecks = {};
  settings.enabledDecks[deckId] = !!enable;
  syncSettingsToFirestore();
  renderAllDeckUI();
  gain(enable ? `✓ ${m.name} turned on` : `${m.name} turned off`);
};

/* ---------- Screens & Study Sessions ---------- */
function showScreen(name) {
  document.querySelectorAll('.deck-selector, .study-screen').forEach(el => el.classList.remove('active'));
  const target = document.querySelector('.' + name);
  if (target) target.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function beginSession(cards, label, color, mode, deckIdForBack) {
  currentDeck = deckIdForBack || (cards[0] ? cards[0].deck : null);
  studyQueue = cards.slice();
  sessionDone = 0;
  sessionInitialTotal = studyQueue.length;
  sessionSeen = new Set();
  sessionRequeuedDue = new Set();
  sessionSpecs = [];
  sessionWeakSpecs = [];
  sessionMode = mode;
  sessionLabel = label;
  lastUndo = null;
  document.getElementById('undoBtn').hidden = true;
  const st = document.querySelector('.study-screen');
  if (st) st.style.setProperty('--dc', color || '#111');
  document.getElementById('deckTitle').textContent = label;
  showScreen('study-screen');
  updateStats();
  showNextCard();
}

window.startDeck = function (deckId, bypassLimit = false) {
  const m = DECK_META[deckId];
  if (!m) return;
  if (!isDeckEnabled(deckId)) {
    toggleOptionalDeck(deckId, true);
    return;
  }
  const { all } = getDueCardsForDeck(deckId, bypassLimit);
  const label = `${m.icon} ${m.name}` + (bypassLimit ? ' (+5 new)' : '') + (isCoveredOnly() ? ' · Covered in class' : '');
  beginSession(all, label, m.color, 'deck', deckId);
};

window.startTopic = function (topicKey, dueOnly) {
  const L = topicKey[0];
  const colors = { B: '#005e22', C: '#c8001e', P: '#d08000' };
  const tObj = (TOPIC_TREE[L] || []).find(t => t.key === topicKey);
  const all = enabledDeckCards(true).filter(c => c.topic === topicKey || (c.spec && c.spec.startsWith(topicKey + '.')));
  const now = Date.now();
  const chosen = dueOnly ? all.filter(c => { const p = userProgress[`${c.deck}_${c.id}`]; return !p || p.nextReview <= now; }) : all;
  const ordered = dueOnly
    ? chosen.filter(c => userProgress[`${c.deck}_${c.id}`]).concat(chosen.filter(c => !userProgress[`${c.deck}_${c.id}`]))
    : shuffle(chosen);
  const label = `${SUBJ_NAME[L]} ${tObj ? tObj.n + ' · ' + tObj.name : topicKey}`;
  beginSession(ordered, label, colors[L], 'topic', ordered[0]?.deck);
};

window.startSubTopic = function (subKey) {
  const L = subKey[0];
  const colors = { B: '#005e22', C: '#c8001e', P: '#d08000' };
  let subName = subKey;
  (TOPIC_TREE[L] || []).forEach(t => t.subs.forEach(sb => { if (sb.key === subKey) subName = `${t.n}${sb.l} · ${sb.name}`; }));
  const chosen = enabledDeckCards(true).filter(c => c.sub === subKey);
  beginSession(shuffle(chosen), `${SUBJ_NAME[L]} ${subName}`, colors[L], 'topic', chosen[0]?.deck);
};

function handleUrlParams() {
  if (urlHandled) return;
  urlHandled = true;
  const q = new URLSearchParams(location.search);
  const spec = q.get('spec');
  const sub = q.get('sub');
  const subs = q.get('subs');
  const topic = q.get('topic');
  const deckParam = q.get('deck');
  const title = q.get('t');
  const colors = { B: '#005e22', C: '#c8001e', P: '#d08000' };
  const deckMeta = deckParam && DECK_META[deckParam] ? DECK_META[deckParam] : null;
  const pickPool = fn => {
    if (deckMeta) return (deckCards[deckParam] || []).filter(fn);
    const primary = enabledDeckCards(false).filter(fn);
    return primary.length ? primary : Object.values(deckCards).flat().filter(fn);
  };
  if (subs) {
    const toks = new Set(subs.split(',').map(s => s.trim()).filter(Boolean));
    const cards = pickPool(c => (c.spec && toks.has(c.spec)) || (c.sub && toks.has(c.sub)));
    if (!cards.length) {
      const dl = document.getElementById('deckList');
      if (dl) dl.insertAdjacentHTML('beforebegin', `<div class="fc-note" style="background:#fff3c4;border:2px solid #b45309;padding:10px 14px;margin-bottom:12px;font-weight:600">No flashcards are linked to ${esc(title || 'those spec points')} yet — pick a deck below or try Practice Questions.</div>`);
      return;
    }
    const firstL = cards[0].spec ? cards[0].spec[0] : (cards[0].sub ? cards[0].sub[0] : 'B');
    const label = title ? `${title} · ${deckMeta ? deckMeta.name : 'Flashcards'} (${cards.length})` : `${deckMeta ? deckMeta.name : 'Study guide'} · ${cards.length} card${cards.length === 1 ? '' : 's'}`;
    beginSession(shuffle(cards), label, (deckMeta && deckMeta.color) || colors[firstL] || '#111', 'topic', cards[0].deck);
  } else if (spec) {
    const cards = pickPool(c => c.spec === spec);
    if (!cards.length) return;
    const L = spec[0];
    const label = deckMeta
      ? `${deckMeta.icon} ${deckMeta.name} · ${spec} (${cards.length})`
      : `${SUBJ_NAME[L] || ''} ${spec.slice(1)} · ${cards.length} card${cards.length === 1 ? '' : 's'}`;
    beginSession(cards, label, (deckMeta && deckMeta.color) || colors[L], 'spec', cards[0].deck);
  } else if (sub) {
    const L = sub[0];
    let subName = sub;
    (TOPIC_TREE[L] || []).forEach(t => t.subs.forEach(sb => { if (sb.key === sub) subName = `${t.n}${sb.l} · ${sb.name}`; }));
    const chosen = pickPool(c => c.sub === sub);
    if (chosen.length) beginSession(shuffle(chosen), `${deckMeta ? deckMeta.icon + ' ' + deckMeta.name + ' · ' : ''}${SUBJ_NAME[L]} ${subName}`, (deckMeta && deckMeta.color) || colors[L], 'topic', chosen[0]?.deck);
  } else if (topic) {
    const L = topic[0];
    const tObj = (TOPIC_TREE[L] || []).find(t => t.key === topic);
    const chosen = pickPool(c => c.topic === topic || (c.spec && c.spec.startsWith(topic + '.')));
    if (chosen.length) beginSession(shuffle(chosen), `${deckMeta ? deckMeta.icon + ' ' + deckMeta.name + ' · ' : ''}${SUBJ_NAME[L]} ${tObj ? tObj.n + ' · ' + tObj.name : topic}`, (deckMeta && deckMeta.color) || colors[L], 'topic', chosen[0]?.deck);
  } else if (deckMeta) {
    const due = getDueCardsForDeck(deckParam, false).all;
    const label = `${deckMeta.icon} ${deckMeta.name}` + (isCoveredOnly() ? ' · Covered in class' : '');
    beginSession(due, label, deckMeta.color, 'deck', deckParam);
  }
}

function updateStats() {
  let remNew = 0, remRev = 0;
  studyQueue.forEach(c => {
    const cat = categorizeCard(`${c.deck}_${c.id}`);
    if (cat === 'unseen') remNew++;
    else remRev++;
  });
  document.getElementById('newCount').textContent = remNew;
  document.getElementById('reviewCount').textContent = remRev;
  document.getElementById('studiedToday').textContent = sessionDone;
  const denom = Math.max(1, sessionDone + studyQueue.length);
  document.getElementById('sessionBarFill').style.width = Math.min(100, Math.round(sessionDone / denom * 100)) + '%';
}

function renderSpecDrawer(card) {
  const sp = card.spec;
  const reportBtn = `<button type="button" class="report-link" onclick="openReport()">⚑ Report card</button>`;
  if (!sp) return `<div class="card-meta"><span></span>${reportBtn}</div>`;
  const L = sp[0];
  const pt = window.SPECPT ? SPECPT.of(sp) : null;
  const bullets = pt && pt.bullets ? `<ul>${pt.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : '';
  const extras = pt && window.SPECPT ? SPECPT.extras(pt) : '';
  const specUrl = (SUBJ_URL[L] || '/specifications/science.html') + '#' + encodeURIComponent(sp);
  const pracUrl = '/quiz/practice.html?point=' + encodeURIComponent(sp);
  const resIcons = { lesson: '🎓', booklet: '📚', sheet: '📄', long: '✍️', eq: '🧮', game: '🎮' };
  const sidx = typeof SPEC_INDEX !== 'undefined' ? SPEC_INDEX : window.SPEC_INDEX;
  const idxPt = sidx && sidx.pts && sidx.pts[sp];
  const extraLinks = idxPt && idxPt.r && sidx.res
    ? idxPt.r.map(i => sidx.res[i]).filter(Boolean).slice(0, 4)
        .map(([kind, title, url]) => `<a href="${esc(url)}">${resIcons[kind] || '🔗'} ${esc(title)}</a>`).join('')
    : '';
  return `<div class="card-meta">
    <details class="spec-drawer">
      <summary><span class="sd-code">${esc(sp)}</span> <span>Spec point &amp; practice ▾</span></summary>
      <div class="spec-box">
        ${pt ? `<div><b>${esc(sp)}:</b> ${esc(pt.text)}</div>${bullets}${extras}` : `<div>Specification point ${esc(sp)}</div>`}
        <div class="spec-box-links">
          <a href="${specUrl}">📋 Spec tracker</a>
          <a href="${pracUrl}">📝 Practice questions on ${esc(sp)}</a>
          ${extraLinks}
        </div>
      </div>
    </details>
    ${reportBtn}
  </div>`;
}

function showNextCard() {
  const box = document.getElementById('flashcardContainer');
  if (studyQueue.length === 0) {
    currentCard = null;
    isFlipped = false;
    const deckActive = currentDeck ? activeCards(currentDeck) : [];
    const noneCovered = sessionDone === 0 && sessionMode === 'deck' && currentDeck && deckActive.length === 0 && isCoveredOnly();
    const canAddMore = sessionMode === 'deck' && currentDeck && getCardListStats(deckActive).unseen > 0;
    const doneHead = sessionDone > 0
      ? 'Session complete!'
      : (noneCovered ? 'Not covered in class yet' : 'Nothing due right now!');
    const plain = isPlainMode();
    const doneBody = sessionDone > 0
      ? `You reviewed <b>${sessionDone}</b> card${sessionDone === 1 ? '' : 's'}. Come back tomorrow for your next reviews, or prove these spec points with Practice Questions${plain ? '.' : ' and Breadventure Land.'}`
      : (noneCovered
        ? `None of this deck has been marked as covered in class for Year ${userYear} yet. Turn on Study ahead if you want to revise topics ahead of lessons.`
        : 'All caught up on this deck for today.');
    const quizEligible = sp => (typeof QE !== 'undefined' && QE.POINT_QS) ? !!(QE.POINT_QS[sp] && QE.POINT_QS[sp].length) : !!PT_TO_SUB[sp];
    const revPts = sessionSpecs.filter(quizEligible);
    const weakPts = sessionWeakSpecs.filter(quizEligible);
    const cleanTitle = (sessionLabel || 'Flashcards').replace(/^[^\w]+/, '').trim();
    const pracHref = revPts.length
      ? `/quiz/practice.html?subs=${encodeURIComponent(revPts.join(','))}&n=10&t=${encodeURIComponent(cleanTitle)}`
      : '/quiz/practice.html';
    const pracLabel = revPts.length
      ? `📝 Prove ${revPts.length === 1 ? revPts[0] : `these ${revPts.length} points`} in Practice`
      : '📝 Practice Questions';
    const questPts = weakPts.length ? weakPts : revPts;
    const questHref = questPts.length
      ? `/breadventure/adventurer-mission.html?subs=${encodeURIComponent(questPts.join(','))}&n=10&t=${encodeURIComponent(cleanTitle)}`
      : '/breadventure/adventurer-home.html';
    const questLabel = weakPts.length
      ? `⚔️ Quest on the ${weakPts.length} you found hard`
      : (revPts.length ? `⚔️ Quest on these points` : '🧭 My Adventurer →');
    box.innerHTML = `<div class="fc-done">
      <img src="/img/mascot/head-laugh.webp" alt="">
      <h2>${doneHead}</h2>
      <p>${doneBody}</p>
      <div class="fc-done-acts">
        <button type="button" class="btn" onclick="backToDecks()">Back to decks</button>
        ${noneCovered ? `<button type="button" class="btn alt" onclick="toggleStudyAhead(true);startDeck('${currentDeck}',false)">🚀 Study ahead</button>` : ''}
        ${canAddMore ? `<button type="button" class="btn alt" onclick="startDeck('${currentDeck}',true)">+5 new cards</button>` : ''}
        ${sessionDone > 0 ? `<a class="btn" style="background:#bbf7d0" href="${pracHref}">${pracLabel}</a>` : `<a class="btn alt" href="${pracHref}">${pracLabel}</a>`}
        ${plain ? '' : `<a class="btn alt" href="${questHref}">${questLabel}</a>`}
        ${!plain && sessionDone > 0 && questPts.length ? `<a class="btn alt" href="/breadventure/adventurer-home.html">🧭 My Adventurer →</a>` : ''}
      </div>
    </div>`;
    updateStats();
    return;
  }

  currentCard = studyQueue[0];
  currentDeck = currentCard.deck;
  const m = DECK_META[currentDeck];
  const st = document.querySelector('.study-screen');
  if (st && m) st.style.setProperty('--dc', m.color);
  isFlipped = false;

  const key = `${currentDeck}_${currentCard.id}`;
  const p = userProgress[key] || { easiness: 2.5, repetitions: 0, interval: 0 };
  const preview = q => SM2.formatInterval(SM2.calculate(q, p.repetitions, p.easiness, p.interval).interval, q);

  box.innerHTML = `
    <div class="flashcard" id="activeCard" onclick="flipCard()">
      <div class="face" id="cardFace">Question</div>
      <div id="cardContent">${currentCard.front}</div>
    </div>
    <div class="hint" id="flipHint">Tap card or press Space to reveal answer</div>
    <div id="ratingButtons" style="display:none">
      <div class="rating-buttons">
        <button type="button" class="rating-btn rating-btn-1" onclick="rateCard(1)">
          <span class="r-key">1</span><span>Again</span><span class="r-int">${preview(1)}</span>
        </button>
        <button type="button" class="rating-btn rating-btn-2" onclick="rateCard(2)">
          <span class="r-key">2</span><span>Hard</span><span class="r-int">${preview(2)}</span>
        </button>
        <button type="button" class="rating-btn rating-btn-3" onclick="rateCard(3)">
          <span class="r-key">3</span><span>Good</span><span class="r-int">${preview(3)}</span>
        </button>
        <button type="button" class="rating-btn rating-btn-4" onclick="rateCard(4)">
          <span class="r-key">4</span><span>Easy</span><span class="r-int">${preview(4)}</span>
        </button>
      </div>
      <div class="hint">Rate honestly: press 1–4 · Z to undo</div>
    </div>
    ${renderSpecDrawer(currentCard)}
  `;
  updateStats();
}

window.flipCard = function () {
  if (isFlipped || !currentCard) return;
  isFlipped = true;
  const cardEl = document.getElementById('activeCard');
  const faceEl = document.getElementById('cardFace');
  const contentEl = document.getElementById('cardContent');
  const hintEl = document.getElementById('flipHint');
  const ratingEl = document.getElementById('ratingButtons');
  if (!cardEl || !contentEl) return;

  cardEl.classList.add('flipped');
  if (faceEl) faceEl.textContent = 'Answer';
  contentEl.innerHTML = `<div class="fc-q-prompt">${currentCard.front}</div><div class="fc-answer">${currentCard.back}</div>`;
  if (hintEl) hintEl.style.display = 'none';
  if (ratingEl) ratingEl.style.display = 'block';

  // Tap any image on the flipped card to zoom it cleanly
  contentEl.querySelectorAll('img').forEach(img => {
    img.onclick = e => {
      e.stopPropagation();
      const z = document.createElement('div');
      z.className = 'img-zoom';
      z.innerHTML = `<img src="${img.src}" alt="">`;
      z.onclick = () => z.remove();
      document.body.appendChild(z);
    };
  });
};

window.rateCard = async function (quality) {
  if (!isFlipped || !currentCard || ratingBusy) return;
  ratingBusy = true;
  try {
    const card = currentCard;
    const deckId = card.deck;
    const cardKey = `${deckId}_${card.id}`;
    const oldProgress = userProgress[cardKey] ? Object.assign({}, userProgress[cardKey]) : null;
    const wasUnseen = !oldProgress;
    const prevNewCount = (settings.newCardsToday && settings.newCardsToday[deckId]) || 0;
    const alreadyRatedThisSession = sessionSeen.has(cardKey);
    const wasRequeuedDue = sessionRequeuedDue.has(cardKey);
    const wasDue = !oldProgress || oldProgress.nextReview <= Date.now() || wasRequeuedDue;
    const prevQeCard = (typeof QE !== 'undefined' && QE.prog && QE.prog.cards && QE.prog.cards[cardKey]) ? Object.assign({}, QE.prog.cards[cardKey]) : null;
    const prevQeWeak = (typeof QE !== 'undefined' && QE.prog && QE.prog.weak && card.spec && card.spec in QE.prog.weak) ? QE.prog.weak[card.spec] : undefined;
    const prevQeState = (typeof QE !== 'undefined' && QE.prog && QE.game) ? {
      xp: QE.prog.xp,
      coins: QE.game.coins,
      pool: QE.game.pool ? Object.assign({}, QE.game.pool) : null,
      dayKey: QE.TODAY,
      cdToday: (QE.game.cd && QE.game.cd[QE.TODAY]) ? JSON.parse(JSON.stringify(QE.game.cd[QE.TODAY])) : null
    } : null;

    // Save undo snapshot before mutating
    lastUndo = {
      card,
      cardKey,
      oldProgress,
      prevNewCount,
      prevQueue: studyQueue.slice(),
      prevDone: sessionDone,
      prevSpecs: sessionSpecs.slice(),
      prevWeakSpecs: sessionWeakSpecs.slice(),
      wasAlreadySeen: alreadyRatedThisSession,
      wasRequeuedDue,
      prevQeCard,
      prevQeWeak,
      prevQeState
    };
    document.getElementById('undoBtn').hidden = false;

    const base = oldProgress || { easiness: 2.5, repetitions: 0, interval: 0, nextReview: Date.now() };
    const newProgress = SM2.calculate(quality, base.repetitions, base.easiness, base.interval);
    newProgress.reviewedAt = Date.now();
    if (quality === 1) newProgress.lapses = (base.lapses || 0) + 1;
    else if (base.lapses) newProgress.lapses = base.lapses;
    userProgress[cardKey] = newProgress;

    if (wasUnseen) {
      settings.newCardsToday[deckId] = prevNewCount + 1;
    }

    // Advance queue immediately so UI never blocks on network
    studyQueue.shift();
    if (quality === 1) {
      // Re-queue "Again" 3 cards later (or at end) so the student retries it this session
      const pos = Math.min(3, studyQueue.length);
      studyQueue.splice(pos, 0, card);
      if (wasDue) sessionRequeuedDue.add(cardKey);
    } else {
      sessionDone++;
      sessionSeen.add(cardKey);
      sessionRequeuedDue.delete(cardKey);
    }
    if (card.spec) {
      if (!sessionSpecs.includes(card.spec)) sessionSpecs.push(card.spec);
      if (quality <= 2 && !sessionWeakSpecs.includes(card.spec)) sessionWeakSpecs.push(card.spec);
    }

    // Questing rewards (award once per card per session; Again (1) retries still earn daily progress)
    if (typeof QE !== 'undefined' && currentUser && !alreadyRatedThisSession) {
      const res = QE.recordCard(cardKey, card.spec || null, quality, lootPick, wasDue);
      if (isPlainMode()) {
        if (quality === 1) gain('Back soon in this session');
        else if (res.notes && res.notes.length) gain(res.notes.join(' · '));
      } else {
        const faceImg = `<img src="/img/mascot/head-${['worried', 'worried', 'think', 'happy', 'laugh'][quality] || 'happy'}.webp" alt="" style="width:26px;vertical-align:middle;margin:-6px 6px -6px -4px">`;
        if (quality === 1) {
          gain(faceImg + 'Back soon in this session');
        } else {
          gain(faceImg + (res.rewarded
            ? [res.day.xp < QE.CARD.xpCap || res.day.n * QE.CARD.xp <= QE.CARD.xpCap ? '+2 XP' : '', '❤ +1', '🔮 +1'].filter(Boolean).join(' · ') + (res.notes.length ? ' · ' + res.notes.join(' · ') : '')
            : (res.notes.length ? res.notes.join(' · ') : (wasDue ? 'Already counted today' : 'Practice only (not due yet)'))));
        }
        if (res.done) {
          showLoot(res.loot);
          try {
            const it = res.loot && typeof ADV_ITEMS !== 'undefined' && ADV_ITEMS.find(i => i.id === res.loot);
            QE.log('🃏', `Finished today's flashcards${it ? ' · loot: ' + it.name : ''}`);
          } catch (e) {}
        }
      }
    } else if (quality === 1) {
      gain('Re-queued — you\'ll see this card again soon');
    }

    showNextCard();
    // Background cloud sync (non-blocking, with timeout)
    saveCardToFirestore(cardKey, newProgress);
  } finally {
    ratingBusy = false;
  }
};

window.undoLast = async function () {
  if (!lastUndo) return;
  const u = lastUndo;
  lastUndo = null;
  document.getElementById('undoBtn').hidden = true;

  if (u.oldProgress) userProgress[u.cardKey] = u.oldProgress;
  else delete userProgress[u.cardKey];

  settings.newCardsToday[u.card.deck] = u.prevNewCount;
  studyQueue = u.prevQueue;
  sessionDone = u.prevDone;
  if (u.prevSpecs) sessionSpecs = u.prevSpecs;
  if (u.prevWeakSpecs) sessionWeakSpecs = u.prevWeakSpecs;
  if (!u.wasAlreadySeen) sessionSeen.delete(u.cardKey);
  if (u.wasRequeuedDue) sessionRequeuedDue.add(u.cardKey); else sessionRequeuedDue.delete(u.cardKey);
  if (typeof QE !== 'undefined' && QE.prog) {
    if (QE.prog.cards) {
      if (u.prevQeCard) QE.prog.cards[u.cardKey] = u.prevQeCard;
      else delete QE.prog.cards[u.cardKey];
    }
    if (u.card && u.card.spec && QE.prog.weak) {
      if (u.prevQeWeak !== undefined) QE.prog.weak[u.card.spec] = u.prevQeWeak;
      else delete QE.prog.weak[u.card.spec];
    }
    if (u.prevQeState && QE.game) {
      QE.prog.xp = u.prevQeState.xp;
      QE.game.coins = u.prevQeState.coins;
      if (u.prevQeState.pool) QE.game.pool = u.prevQeState.pool;
      if (QE.game.cd) {
        if (u.prevQeState.cdToday) QE.game.cd[u.prevQeState.dayKey] = u.prevQeState.cdToday;
        else delete QE.game.cd[u.prevQeState.dayKey];
      }
    }
    if (typeof QE.save === 'function') QE.save();
  }

  saveLocal();
  gain('↩ Undid last rating');
  showNextCard();

  const uid = currentUser && currentUser.uid;
  const ref = userDocRef();
  if (uid && (ref || (window.CBSNet && CBSNet.fsSetMerge))) {
    const val = u.oldProgress ? u.oldProgress : DELETE_SENTINEL;
    pendingCloud.set(u.cardKey, val);
    enqueueCloudWrite(uid, async () => {
      if (pendingCloud.get(u.cardKey) !== val) return;
      try {
        await writePendingCard(uid, u.cardKey, val);
        if (pendingCloud.get(u.cardKey) === val) pendingCloud.delete(u.cardKey);
        if (pendingCloud.size === 0 && window.CBSNet && CBSNet.clearSaveFailure) CBSNet.clearSaveFailure('Flashcards');
      } catch (e) {
        console.warn('[FC] Undo sync failed:', e.message || e);
        if (currentUser && currentUser.uid === uid && window.CBSNet && CBSNet.reportSaveFailure) {
          CBSNet.reportSaveFailure({ area: 'Flashcards', detail: (e && e.message) || e, retry: flushPendingCloud });
        }
      }
    });
  }
};

window.backToDecks = function () {
  document.getElementById('deckTitle').textContent = '';
  currentCard = null;
  isFlipped = false;
  showScreen('deck-selector');
  renderAllDeckUI();
};

/* ---------- Modals: Guide, Settings, Progress (inline SVG, zero CDN), Report ---------- */
function anyModalOpen() {
  return !!document.querySelector('.modal-backdrop.open, .loot-pop, .img-zoom');
}

window.openGuide = () => document.getElementById('guide-screen').classList.add('open');
window.closeGuide = () => document.getElementById('guide-screen').classList.remove('open');

window.openSettings = function () {
  document.getElementById('newCardsPerDay').value = settings.newCardsPerDay;
  const pm = document.getElementById('plainModeChk');
  if (pm) pm.checked = isPlainMode();
  document.getElementById('settings-screen').classList.add('open');
};
window.closeSettings = () => document.getElementById('settings-screen').classList.remove('open');

window.saveSettings = async function () {
  const val = parseInt(document.getElementById('newCardsPerDay').value, 10);
  settings.newCardsPerDay = Math.min(100, Math.max(1, isNaN(val) ? 5 : val));
  const pm = document.getElementById('plainModeChk');
  if (pm) {
    settings.plainMode = !!pm.checked;
    if (window.CBSMode) CBSMode.set(!!pm.checked, { localOnly: true });
  }
  saveLocal();
  const ref = userDocRef();
  if (ref || (currentUser && window.CBSNet && CBSNet.fsSetMerge)) {
    try {
      if (window.CBSNet && CBSNet.fsSetMerge) await CBSNet.fsSetMerge('users', currentUser.uid, { settings }, { ms: 8000, mergeMaps: ['settings'] });
      else await withTimeout(ref.set({ settings }, { merge: true }), 8000);
      if (window.CBSNet && CBSNet.clearSaveFailure) CBSNet.clearSaveFailure('Flashcards');
    } catch (e) {
      console.warn('[flashcards] settings save failed', e);
      if (window.CBSNet && CBSNet.reportSaveFailure) {
        CBSNet.reportSaveFailure({ area: 'Flashcards', detail: (e && e.message) || e, retry: () => syncSettingsToFirestore() });
      }
    }
  }
  closeSettings();
  renderAllDeckUI();
  gain('⚙️ Settings saved');
};
if (window.CBSMode) CBSMode.onChange(() => { applyPlainModeUI(); renderQuest(); });

window.resetProgress = async function () {
  if (!confirm('⚠️ Reset ALL flashcard progress? This cannot be undone.')) return;
  if (!confirm('Really delete all your flashcard progress? Last chance.')) return;
  userProgress = {};
  pendingCloud.clear();
  settings.newCardsToday = {};
  settings.lastStudyDate = new Date().toDateString();
  saveLocal();
  const uid = currentUser && currentUser.uid;
  const ref = userDocRef();
  if (uid && (ref || (window.CBSNet && CBSNet.fsSetMerge))) {
    const persistReset = () => enqueueCloudWrite(uid, async () => {
      try {
        if (window.CBSNet && CBSNet.fsSetMerge) {
          await CBSNet.fsSetMerge('users', uid, { progress: {}, settings }, { ms: 8000, mergeMaps: ['settings'] });
        } else {
          try {
            await withTimeout(ref.update({ progress: {}, settings }), 8000);
          } catch (ue) {
            if (ue && (ue.code === 'not-found' || /No document to update/i.test(ue.message || ''))) {
              await withTimeout(ref.set({ progress: {}, settings }), 8000);
            } else throw ue;
          }
        }
        if (window.CBSNet && CBSNet.clearSaveFailure) CBSNet.clearSaveFailure('Flashcards');
      } catch (e) {
        console.warn('[flashcards] progress reset failed', e);
        if (window.CBSNet && CBSNet.reportSaveFailure) {
          CBSNet.reportSaveFailure({ area: 'Flashcards', detail: (e && e.message) || e, retry: persistReset });
        }
      }
    });
    await persistReset();
  }
  closeSettings();
  renderAllDeckUI();
  gain('✅ Flashcard progress reset');
};

function drawDonut(st, accent) {
  const total = st.total || 1;
  const r = 64, cx = 85, cy = 85, circ = 2 * Math.PI * r;
  const segs = [
    { n: st.mastered, color: accent || '#15803d', label: 'Mastered' },
    { n: st.learning, color: '#facc15', label: 'Learning' },
    { n: st.unseen, color: '#e7e2d6', label: 'Unseen' }
  ];
  let offset = 0;
  const arcs = segs.map(s => {
    const len = (s.n / total) * circ;
    const el = len > 0.1 ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="26" stroke-dasharray="${len.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"/>` : '';
    offset += len;
    return el;
  }).join('');
  const pct = Math.round((st.mastered / total) * 100);
  document.getElementById('donutBox').innerHTML = `<svg viewBox="0 0 170 170" width="180" height="180" role="img" aria-label="${pct}% mastered">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e7e2d6" stroke-width="26"/>
    ${arcs}
    <circle cx="${cx}" cy="${cy}" r="${r - 13}" fill="none" stroke="#111" stroke-width="1.5"/>
    <circle cx="${cx}" cy="${cy}" r="${r + 13}" fill="none" stroke="#111" stroke-width="1.5"/>
    <text x="${cx}" y="${cy - 2}" text-anchor="middle" font-family="Barlow Condensed, Arial" font-weight="900" font-size="32" fill="#111">${pct}%</text>
    <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-family="Barlow, Arial" font-weight="700" font-size="11" fill="#555">MASTERED</text>
  </svg>`;
  document.getElementById('donutLegend').innerHTML = segs.map(s =>
    `<span><i class="lg-dot" style="background:${s.color}"></i><b>${s.n}</b> ${s.label}</span>`
  ).join('');
}

function renderProgressModal() {
  const ids = Object.keys(DECK_META);
  const byDeck = {};
  const coveredOnly = isCoveredOnly();
  let all = { unseen: 0, learning: 0, mastered: 0, total: 0 };
  ids.forEach(id => {
    const st = getCardListStats(activeCards(id));
    byDeck[id] = st;
    if (isDeckEnabled(id)) {
      all.unseen += st.unseen;
      all.learning += st.learning;
      all.mastered += st.mastered;
      all.total += st.total;
    }
  });

  if (progressFilterDeck && byDeck[progressFilterDeck]) {
    const m = DECK_META[progressFilterDeck];
    document.getElementById('overallChartTitle').textContent = `${m.icon} ${m.name}` + (coveredOnly ? ' (covered)' : '');
    drawDonut(byDeck[progressFilterDeck], m.color);
  } else {
    document.getElementById('overallChartTitle').textContent = `Active Decks (${all.total} ${coveredOnly ? 'covered ' : ''}cards)`;
    drawDonut(all, '#15803d');
  }

  document.getElementById('deckBars').innerHTML = ids.map(id => {
    const m = DECK_META[id], st = byDeck[id], t = st.total || 1;
    const mp = (st.mastered / t * 100).toFixed(1), lp = (st.learning / t * 100).toFixed(1);
    const sel = progressFilterDeck === id ? 'selected' : '';
    const off = !isDeckEnabled(id);
    return `<div class="prog-row ${sel} ${off ? 'prog-off' : ''}" onclick="filterProgressDeck('${id}')">
      <div class="prog-row-head">
        <span>${m.icon} ${esc(m.name)}${off ? ' <small style="font-weight:600;color:#6b7280">(off)</small>' : ''}</span>
        <span>${st.mastered}/${st.total} mastered · ${st.learning} learning</span>
      </div>
      <div class="prog-bar">
        <div style="width:${mp}%;background:${m.color}"></div>
        <div style="width:${lp}%;background:#facc15"></div>
      </div>
    </div>`;
  }).join('') + (progressFilterDeck ? `<button type="button" class="btn alt sm" style="margin-top:4px" onclick="filterProgressDeck(null)">Show all active decks</button>` : '');
}

window.filterProgressDeck = function (deckId) {
  progressFilterDeck = (progressFilterDeck === deckId) ? null : deckId;
  renderProgressModal();
};
window.openProgress = function () {
  progressFilterDeck = null;
  renderProgressModal();
  document.getElementById('progress-screen').classList.add('open');
};
window.closeProgress = () => document.getElementById('progress-screen').classList.remove('open');

window.openReport = function () {
  if (!currentCard) return;
  const plain = currentCard.front.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  document.getElementById('reportCardPreview').textContent = `${currentCard.deck}_${currentCard.id}` + (currentCard.spec ? ` (${currentCard.spec})` : '') + (plain ? ` — ${plain.slice(0, 120)}` : '');
  document.getElementById('reportComment').value = '';
  document.getElementById('reportStatus').textContent = '';
  document.getElementById('reportSendBtn').disabled = false;
  document.getElementById('report-screen').classList.add('open');
};
window.closeReport = () => document.getElementById('report-screen').classList.remove('open');

window.submitCardReport = async function () {
  if (!currentCard) return;
  const reason = document.getElementById('reportReason').value;
  const comment = document.getElementById('reportComment').value.trim();
  const status = document.getElementById('reportStatus');
  const btn = document.getElementById('reportSendBtn');
  if (!currentUser) {
    status.style.color = '#b91c1c';
    status.textContent = 'Sign in with Google first to report a card.';
    return;
  }
  const cardKey = `${currentCard.deck}_${currentCard.id}`;
  btn.disabled = true;
  try {
    if (typeof QE !== 'undefined' && typeof QE.report === 'function') {
      await withTimeout(QE.report(
        { id: 'fc:' + cardKey + (currentCard.spec ? ' (' + currentCard.spec + ')' : ''), q: currentCard.front },
        [currentCard.back],
        0,
        -1,
        reason,
        comment
      ), 8000);
      status.style.color = '#15803d';
      status.textContent = '✓ Sent to your teacher. Thanks for spotting it!';
      setTimeout(closeReport, 1100);
    } else {
      throw new Error('offline');
    }
  } catch (e) {
    btn.disabled = false;
    status.style.color = '#b91c1c';
    status.textContent = 'Could not send while offline — please tell your teacher in class.';
  }
};

/* ---------- Scoped keyboard shortcuts (only active in study screen with no modal/input focused; ignores key-repeat) ---------- */
document.addEventListener('keydown', e => {
  if (e.repeat) return;
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'));
    document.querySelectorAll('.img-zoom').forEach(z => z.remove());
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (anyModalOpen()) return;
  const studyActive = document.querySelector('.study-screen.active');
  if (!studyActive || !currentCard) return;
  const tag = (document.activeElement && document.activeElement.tagName) || '';
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;

  if ((e.key === ' ' || e.key === 'Enter') && !isFlipped) {
    if (/^(BUTTON|A|SUMMARY)$/.test(tag)) return;
    e.preventDefault();
    flipCard();
  } else if (['1', '2', '3', '4'].includes(e.key) && isFlipped) {
    e.preventDefault();
    rateCard(parseInt(e.key, 10));
  } else if ((e.key === 'z' || e.key === 'Z') && lastUndo) {
    e.preventDefault();
    undoLast();
  }
});

/* ---------- Boot: draw immediately from local data, then sync Firebase if available ---------- */
(async function boot() {
  if (window.CBSCourse && CBSCourse.sa) {
    const pill = document.getElementById('saPill');
    if (pill) pill.hidden = false;
  }
  loadLocal();
  await parseAllDecks();
  renderAllDeckUI();

  if (!auth) {
    showSyncBanner('offline');
    handleUrlParams();
    return;
  }

  let authFired = false, activeUid = null, urlLaunchedBeforeAuth = false;
  setTimeout(() => {
    if (!authFired) showSyncBanner('offline');
  }, 5000);
  setTimeout(() => {
    if (!authFired) { urlLaunchedBeforeAuth = true; handleUrlParams(); }
  }, 9000);

  const resetStudySession = () => {
    studyQueue = []; currentCard = null; isFlipped = false; lastUndo = null;
    sessionSeen.clear(); sessionRequeuedDue.clear();
    const ub = document.getElementById('undoBtn'); if (ub) ub.hidden = true;
    if (document.querySelector('.study-screen.active')) backToDecks();
  };

  auth.onAuthStateChanged(async user => {
    const nextUid = user ? user.uid : null;
    const switched = authFired && nextUid !== activeUid;
    const relaunchUrl = urlLaunchedBeforeAuth && !authFired && !!user;
    authFired = true;
    activeUid = nextUid;
    currentUser = user || null;
    if (switched || relaunchUrl) {
      pendingCloud.clear();
      resetStudySession();
      if (relaunchUrl) { urlHandled = false; urlLaunchedBeforeAuth = false; }
    }
    if (user) {
      showSyncBanner('signed-in');
      loadLocal();
      await syncUserFromFirestore();
      if (!currentUser || currentUser.uid !== nextUid) return;
      const pill = document.getElementById('saPill');
      if (pill) pill.hidden = !(window.CBSCourse && CBSCourse.sa);
      importOldReviews();
      renderAllDeckUI();
      handleUrlParams();
    } else {
      pendingCloud.clear();
      resetStudySession();
      userYear = null;
      taughtSubs = null;
      const pill = document.getElementById('saPill');
      if (pill) pill.hidden = true;
      updateTaughtBar();
      showSyncBanner('signed-out');
      loadLocal();
      renderAllDeckUI();
      handleUrlParams();
    }
  });
})();

/* Family Quiz Mode (27 Nov 2026): 10 due/covered cards with tap-to-reveal + print strip */
let _familyList = [];
function openFamilyQuiz() {
  const m = document.getElementById('family-screen');
  if (!m) return;
  m.classList.add('open');
  renderFamilyQuiz();
}
function closeFamilyQuiz() {
  const m = document.getElementById('family-screen');
  if (m) m.classList.remove('open');
}
function renderFamilyQuiz() {
  const box = document.getElementById('familyCards');
  if (!box) return;
  const decks = Object.keys(DECK_META).filter(isDeckEnabled);
  let pool = [];
  decks.forEach(d => { try { const due = getDueCardsForDeck(d, true); pool.push(...(Array.isArray(due) ? due : (due && due.all) || [])); } catch (e) {} });
  if (pool.length < 10) {
    const seen = new Set(pool.map(c => c.deck + '_' + c.id));
    decks.forEach(d => {
      (activeCards(d) || []).forEach(c => { const k = d + '_' + c.id; if (!seen.has(k)) { seen.add(k); pool.push(c); } });
    });
  }
  _familyList = shuffle(pool).slice(0, 10);
  if (!_familyList.length) {
    box.innerHTML = isCoveredOnly()
      ? '<p style="color:#666">No covered-in-class cards match yet — turn on Study ahead if you want to quiz ahead of lessons.</p>'
      : '<p style="color:#666">No flashcards loaded yet — wait a second and tap New 10 cards.</p>';
    return;
  }
  box.innerHTML = _familyList.map((c, idx) => {
    const meta = DECK_META[c.deck] || { name: 'Science', color: '#111' };
    return `<div style="background:#fff;border:2px solid #111;border-left:7px solid ${meta.color};padding:11px 13px;border-radius:4px">
      <div style="font-size:12px;font-weight:800;text-transform:uppercase;color:${meta.color};margin-bottom:4px">Q${idx + 1} · ${esc(meta.name)}${c.spec ? ' ' + esc(c.spec) : ''}</div>
      <div style="font-size:16px;font-weight:700;line-height:1.4">${c.front}</div>
      <details style="margin-top:8px"><summary style="cursor:pointer;font-weight:700;font-size:14px;color:#005e22">Tap to show answer &amp; bold key words ▾</summary>
        <div style="margin-top:6px;padding:8px 10px;background:#f6f4ee;border-radius:4px;font-size:15px;line-height:1.45">${c.back}</div>
      </details>
    </div>`;
  }).join('');
}
function printFamilyQuiz() {
  if (!_familyList.length) return;
  const w = window.open('', '_blank', 'width=820,height=900');
  if (!w) { gain('Pop-up blocked — allow pop-ups for this site to print the Family Quiz strip'); return; }
  const cleanUrl = location.href.replace(/[#?].*/, '');
  const baseHref = cleanUrl.endsWith('/') ? cleanUrl : (cleanUrl.endsWith('/index.html') ? cleanUrl.slice(0, -10) : cleanUrl + '/');
  const rows = _familyList.map((c, i) => `<tr><td style="width:28px;font-weight:700">${i + 1}</td><td style="width:46%"><b>${esc((DECK_META[c.deck] || {}).name || '')} ${esc(c.spec || '')}</b><br>${c.front}</td><td>${c.back}</td></tr>`).join('');
  const extraCss = '.fc-eq{display:inline-flex;flex-wrap:wrap;align-items:center;gap:4px;margin:4px 0;font-weight:700}.fc-eq-card{text-align:left}.fc-frac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 3px;line-height:1.15}.fc-frac .fc-num{border-bottom:1.5px solid #111;padding:0 4px 1px}.fc-frac .fc-den{padding:1px 4px 0}.fc-points{margin:4px 0 0 16px;padding:0}.fc-points li{margin:2px 0}.fc-ind-row{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0}.fc-ind{border:1px solid #888;padding:1px 5px;border-radius:3px;font-size:9.5pt}.fc-kw-term{font-weight:800}.fc-kw-def{margin-top:2px}';
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><base href="${esc(baseHref)}"><title>Family Quiz Strip — Cakebread Science</title><style>body{font-family:Barlow,Arial,sans-serif;color:#111;margin:14mm;font-size:11pt}h1{font-size:18pt;margin:0 0 4px}p{font-size:10pt;color:#444;margin:0 0 10px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #888;padding:6px 8px;vertical-align:top;text-align:left}th{background:#eee}img{max-width:100%;height:auto;max-height:70px}${extraCss}@media print{body{margin:8mm}}</style></head><body><h1>Cakebread Science — 5-Minute Family Quiz</h1><p>Read the question aloud; fold or cover the Answer column and check whether they include the <b>bold key words</b>.</p><table><thead><tr><th>#</th><th>Question</th><th>Answer (check bold words)</th></tr></thead><tbody>${rows}</tbody></table><script>window.onload=function(){window.print();}<\/script></body></html>`);
  w.document.close();
}
