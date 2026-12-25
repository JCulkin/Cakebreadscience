/* Cakebread Questing: shared bits for every Questing page.
   Top bar (with Google sign-in), the Adventurer's stats, story pop-ups and the 12×12 pixel icons.
   Real progress (XP, secured spec points, coins, loot, missions today) comes from questing-engine.js (QE), which
   saves to the student's account. The map state (moves, plan, position, health, brews, bosses) lives in the shared
   Breadventure Land (bland.js, Realtime Database); ADV.S keeps a copy in this browser so every page can draw at once.
   Needs, first: questing-engine.js (and its scripts) and adventurer-pixel.js. */
const ADV = (() => {
  const KEY = 'cbs.adventurer.state';
  /* Totals of non-Units spec points per science (computed live from QE.POINT_QS + CBSCourse so Single Award students always see their own totals). */
  function getTotals() {
    const o = { b: 0, c: 0, p: 0 };
    if (typeof QE !== 'undefined' && QE.POINT_QS) {
      for (const k in QE.POINT_QS) {
        if (window.CBSCourse && !CBSCourse.has(k)) continue;
        const l = k[0].toLowerCase();
        if (l in o) o[l]++;
      }
    }
    return o.b || o.c || o.p ? o : { b: 134, c: 130, p: 139 };
  }
  const TOTAL = { get b() { return getTotals().b; }, get c() { return getTotals().c; }, get p() { return getTotals().p; } };
  const SCI = { b: 'Biology', c: 'Chemistry', p: 'Physics' };
  const STARTER = { head: 'paperhat', top: 'jumper', bottom: 'joggers', shoes: 'oddsocks', lhand: 'crisps', rhand: 'ruler' };
  const DEF = () => ({
    v: 2, day: 1, health: null,
    moves: 6, plan: [], at: '7,4', visited: ['7,4'],   // map: 6 moves on day one, then 2 a day (+1 for the day's first mission)
    brews: {}, boss: {}, dens: {}, missionsSeen: 0, reportSeen: 0, report: null, chapter: 1, storySeen: false, rescueSeen: false,
    mana: 0, bonusDay: null, shield: false,   // mana for spells; the day the +1 revision move was last given; Shield spell for tonight
  });
  const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  /* real values live in the engine; the map state is plain data */
  function attach(o) {
    ['xp', 'secured', 'coins', 'bag', 'lastLoot', 'missionsToday'].forEach(k => delete o[k]);   // left over from the mock-up
    const def = (k, get, set) => Object.defineProperty(o, k, { get, set: set || (() => {}), enumerable: false, configurable: true });
    def('xp', () => QE.prog.xp);
    def('secured', () => QE.securedBySci());
    def('coins', () => QE.game.coins || 0, v => { QE.game.coins = v; QE.gameChanged(); });
    def('bag', () => QE.game.bag || [], v => { QE.game.bag = v; QE.gameChanged(); });
    def('lastLoot', () => QE.game.lastLoot, v => { QE.game.lastLoot = v; QE.gameChanged(); });
    def('missionsToday', () => QE.missionsToday());
    return o;
  }
  let stored = load(KEY);
  if (stored && stored.v !== 2) stored = null;   // the mock-up's pretend game: start again from the real numbers
  let S = attach(Object.assign(DEF(), stored || {}));
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('storage', e => {
      if (e && e.key === KEY && e.newValue) {
        try {
          const next = JSON.parse(e.newValue);
          if (next && next.v === 2 && (!QE.user || !next.owner || next.owner === QE.user.uid)) Object.assign(S, next);
        } catch (_) {}
      }
    });
  }
  /* 17 Nov fix: this copy is one per browser, so on a shared school computer the next student saw the last one's moves
     ("No moves left today") and lost their +1 revision move. It now belongs to one account and starts fresh for another. */
  function claim() {
    if (!QE.known) return;
    if (!QE.user) {
      if (S.owner) {
        Object.keys(S).forEach(k => delete S[k]);
        Object.assign(S, DEF());
        try { localStorage.removeItem(KEY); } catch (e) {}
      }
      return;
    }
    if (S.owner === QE.user.uid) return;
    const keep = S.owner ? {} : { storySeen: S.storySeen, rescueSeen: S.rescueSeen, ch3Seen: S.ch3Seen, underIntroSeen: S.underIntroSeen, springsSeen: S.springsSeen, bossMet: S.bossMet, sightsSeen: S.sightsSeen, seenRep: S.seenRep, bossSeen: S.bossSeen };   // an older copy with no owner: probably theirs
    Object.keys(S).forEach(k => delete S[k]); Object.assign(S, DEF(), keep, { owner: QE.user.uid }); save();
  }
  claim(); QE.onChange(claim);
  const reset = () => { try { localStorage.removeItem(KEY); } catch (e) {} S = attach(DEF()); };

  /* look, name, gear (saved by the creator and wardrobe pages; the engine copies them into the account) */
  /* ---------- admin test tools (12 Dec 2026, user: "give my admin account infinite or near infinite moves so i can explore the map
     freely, and make me look like a wizard. Let me be able to alter my own level whenever to test things"). Only for the
     teacher's accounts; saved in this browser. The map gives free moves; boss fights for an admin happen in a private copy of the
     fight (bland.js) so testing never changes any student's boss. ---------- */
  const ADMIN_KEY = 'cbs.adventurer.admin';
  const WIZARD = { head: 'wizhat', top: 'wizrobe', rhand: 'wizstaff' };
  const isAdmin = () => !!(typeof QE !== 'undefined' && QE.user && (window.ADMIN_EMAILS || ['culkincakebread@gmail.com', 'stem@elevenschool.com']).includes(QE.user.email));
  const adminOpts = () => isAdmin() ? Object.assign({ moves: true, wizard: true, lv: 0 }, load(ADMIN_KEY) || {}) : {};
  const adminFreeMoves = () => !!(isAdmin() && adminOpts().moves);
  const setAdmin = o => { if (!isAdmin()) return; try { localStorage.setItem(ADMIN_KEY, JSON.stringify(Object.assign(adminOpts(), o))); } catch (e) {} };
  const look = () => load('cbs.adventurer.base') || PIXEL.DEFAULT;
  const hasLook = () => !!load('cbs.adventurer.base');
  const nick = () => { const n = localStorage.getItem('cbs.adventurer.nick'); return n && !QE.checkName(n) ? n : QE.user ? QE.googleName() : 'Adventurer'; };
  const rawEq = () => {
    const raw = load('cbs.adventurer.eq') || Object.assign({}, STARTER);
    if (typeof ADV_BY === 'undefined' || !QE.known || !QE.user) return raw;
    const bag = new Set(QE.game.bag || []);
    const out = Object.assign({}, raw);
    for (const k in out) {
      const id = out[k], it = id && ADV_BY[id];
      if (!id) continue;
      if (!it || (it.from !== 'Starter outfit' && !it.legend && !bag.has(id))) {
        out[k] = STARTER[k] || null;
      }
    }
    return out;
  };
  const eq = () => {
    const base = rawEq();
    const ao = adminOpts();
    if (ao.wizard) return Object.assign({}, base, WIZARD);   // admin test look: robes, pointy hat and a staff (drawn by adventurer-pixel.js, not real items)
    return base;
  };

  /* stats = quiz half (secured spec points) + level + gear. Level comes from XP, capped by spec points secured.
     22 Nov: gear = what each worn item adds (adventurer-items.js ADV_GEAR; the starter outfit adds the old flat +2 Strength),
     and a full science set adds 15% (at least 3) to its stat. */
  const LV = { str: 2, hp: 3, mag: 1 };
  const SET_PCT = 0.15;
  const gear = () => ADV_GEAR(rawEq());
  const BASE = { str: 8, hp: 15 };   // every adventurer starts with this, so a brand-new student can still win small fights
  const securedTotal = () => { const s = S.secured; return s.p + s.b + s.c; };
  /* Levels 1–5 are earned purely from XP (gives early momentum: hats, two-handed gear, Tuck Shop, events, dungeons).
     Level 6+ is capped by secured spec points on a gentle graduated curve:
       Double Award: Lv 6 → 3, Lv 7 → 7, Lv 8 → 12, then +5 per level
       Single Award: Lv 6 → 2, Lv 7 → 5, Lv 8 → 9,  then +4 per level */
  const CAP_BASE = QE.CAP_BASE || 5;
  const CAP_STEP = () => (typeof CBSCourse !== 'undefined' && CBSCourse.sa ? 4 : 5);
  const capFor = l => QE.capForPts ? QE.capForPts(l) : 0;
  const levelCap = () => {
    const tot = securedTotal();
    let cap = CAP_BASE;
    while (tot >= capFor(cap + 1)) cap++;
    return cap;
  };
  const toNextCap = () => Math.max(0, capFor(levelCap() + 1) - securedTotal());
  const xpFor = l => QE.xpFor ? QE.xpFor(l) : 100 * l * (l - 1) / 2;
  const rawLevel = () => { let l = 1; while (xpFor(l + 1) <= S.xp) l++; return l; };
  const level = () => { const ov = +adminOpts().lv; return ov >= 1 ? Math.min(99, Math.round(ov)) : Math.min(rawLevel(), levelCap()); };
  /* ---------- unlocks (17 Nov, user: "the game should look simpler at first"): features open as you level up.
     Level is capped by spec points secured, so every unlock is earned by revision. Nothing a player already owns is
     taken away: worn items stay worn and held brews stay held, they just can't be changed or used until the level. ---------- */
  const UNLOCKS = [
    { lv: 1, id: 'clothes', px: 'shirt', ic: '', name: 'Clothes and gear', what: 'Change your outfit and single-hand items in the Wardrobe.' },
    { lv: 2, id: 'spells', px: 'mana', ic: '', name: 'Mana and your first spell', what: 'Patch Up: +5 Health (+1 per 5 Magic) on Breadventure Land. Flashcards, missions and overnight rest fill your mana.' },
    { lv: 2, id: 'hats', px: 'hat', ic: '', name: 'Hats', what: 'Wear hats you have found for your head.' },
    { lv: 3, id: 'hands', px: 'gauntlet', ic: '', name: 'Two-handed items', what: 'Wield bigger items that take both hands.' },
    { lv: 4, id: 'shop', px: 'slushie', ic: '', name: 'The Tuck Shop and brews', what: 'Spend your coins on brews that help in fights.' },
    { lv: 4, id: 'events', px: 'calendar', ic: '', name: 'Weekly events', what: 'Every week something different happens on Breadventure Land.' },
    { lv: 5, id: 'dungeons', px: 'torch', ic: '', name: 'Dungeons', what: 'Floors of questions with loot on every floor.' },
    { lv: 6, id: 'shield', px: 'shield', ic: '', name: 'Jam Shield', what: 'A spell that halves the damage you take tonight.' },
    { lv: 6, id: 'help', px: 'patch', ic: '', name: 'Helping other players', what: 'Patch up other players or give them brews when you share a square.' },
    { lv: 7, id: 'fog', px: 'fog', ic: '', name: 'Lift the Fog', what: 'A spell that clears the fog around you for good.' },
    { lv: 7, id: 'mine', px: 'mine', ic: '', name: 'The Abandoned Mine', what: 'Five floors down, and something underneath…' },
  ];
  const unlockLv = id => (UNLOCKS.find(u => u.id === id) || { lv: 1 }).lv;
  const can = id => level() >= unlockLv(id);
  const nextUnlock = () => UNLOCKS.find(u => u.lv > level()) || null;
  const SLOT_LOCK = { head: 'hats', lhand: 'hands', rhand: 'hands' };
  const stats = () => {
    const l = level(), sec = S.secured;
    const g = gear(), s = { l, str: BASE.str + sec.p + LV.str * l + g.str, hp: BASE.hp + sec.b + LV.hp * l + g.hp, mag: Math.max(0, sec.c + LV.mag * l + g.mag), gear: g, set: 0 };
    if (g.set) { const k = ADV_SETS[g.set].stat; s.set = Math.max(3, Math.round(s[k] * SET_PCT)); s[k] += s.set; }
    if (S.health == null || S.health > s.hp) S.health = s.hp;
    s.mana = 10 + s.mag;   // most mana a student can hold
    if (S.mana == null) S.mana = 0;
    if (S.mana > s.mana) S.mana = s.mana;
    return s;
  };

  /* ---------- revision → Breadventure Land: Health and mana stay in Firestore's GAME.pool until the map itself claims them
     (so switching devices between a mission and the map never loses them); same for today's +1 revision move (GAME.moveDay). ---------- */
  const MOVE_CAP = 5;
  function pending() {
    const s = stats(), p = Object.assign({ hp: 0, mana: 0 }, QE.game.pool), o = S.out || {};
    const extra = s.gear.fx.revise ? 1 : 0;   // e.g. Roller Skates: +1 more move for the day's first revision
    const revMove = QE.revisedToday() && QE.game.moveDay !== QE.TODAY && S.bonusDay !== QE.TODAY ? (1 + extra) : 0;
    return { hp: (p.hp || 0) + (o.hp || 0), mana: (p.mana || 0) + (o.mana || 0), move: revMove + (o.move || 0) };
  }
  function collect(drain) {
    if (!drain) return pending();
    const s = stats(), p = QE.takePool(), o = S.out || {};
    const extra = s.gear.fx.revise ? 1 : 0;
    let revMove = 0;
    if (QE.revisedToday() && QE.game.moveDay !== QE.TODAY && S.bonusDay !== QE.TODAY) {
      revMove = 1 + extra;
      QE.game.moveDay = QE.TODAY; QE.gameChanged();
      S.bonusDay = QE.TODAY;
    }
    if (S.out) S.out = null;
    if (revMove || o.hp || o.mana || o.move) save();
    return { hp: (p.hp || 0) + (o.hp || 0), mana: (p.mana || 0) + (o.mana || 0), move: revMove + (o.move || 0) };
  }
  let gained = { hp: 0, mana: 0, move: 0 };

  /* ---------- nav bar (one bar: brand, Cakelab, the two big actions, then small links) ---------- */
  const DRAGON = 'Crumbmaw';
  /* Keep bland/pub/{uid} synced when a player levels up, finishes a mission, or changes gear/look outside the World Map
     so midnight boss fights never run with stale stats/fx. Uses rtUpdate to preserve any existing pub fields. */
  function syncPub() {
    if (!QE.online || !QE.user || QE.status === 'loading' || !S.joinedMap) return;
    const s = stats();
    const fields = { name: QE.boardName(), look: look(), eq: eq(), lvl: s.l, str: s.str, hp: s.hp, mag: s.mag, fx: s.gear.fx, admin: isAdmin() || null, t: Date.now() };
    const path = 'bland/pub/' + QE.user.uid;
    const p = (window.CBSNet && CBSNet.rtUpdate)
      ? CBSNet.rtUpdate(path, fields, 8000)
      : (typeof firebase !== 'undefined' && firebase.database)
        ? Promise.race([firebase.database().ref(path).update(fields), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 8000))])
        : Promise.resolve();
    p.catch(e => console.warn('[ADV] pub sync failed:', (e && e.message) || e));
  }
  /* Auto-unequip expired weekly Main Character items (syringe / pebble / dodgeball) on any Breadventure page,
     checked at most once per session and only when the player currently has a Main Character item equipped. */
  let legendChecked = false;
  function checkLegends() {
    if (legendChecked || !QE.online || !QE.user || typeof ADV_BY === 'undefined') return;
    const cur = rawEq();
    const worn = Object.entries(cur).filter(([, id]) => id && ADV_BY[id] && ADV_BY[id].legend);
    if (!worn.length) return;
    const sig = QE.user.uid + '|' + QE.TODAY;
    try { if (sessionStorage.getItem('cbs.adv.legendChk') === sig) { legendChecked = true; return; } } catch (e) {}
    legendChecked = true;
    QE.board().then(rows => {
      if (!Array.isArray(rows) || !rows.length) { legendChecked = false; return; }
      try { sessionStorage.setItem('cbs.adv.legendChk', sig); } catch (e) {}
      const holders = {};
      [['syringe', 'B'], ['pebble', 'C'], ['dodgeball', 'P']].forEach(([id, f]) => {
        const top = rows.filter(r => r.l7[f] > 0).sort((a, c) => c.l7[f] - a.l7[f])[0];
        if (top && top.me) holders[id] = true;
      });
      let changed = false;
      const next = Object.assign({}, cur);
      worn.forEach(([k, id]) => {
        if (!holders[id]) {
          const st = ADV_ITEMS.find(i => ADV_FITS(i, k) && i.from === 'Starter outfit' && (i.slot !== 'hand' || i.side === k[0]));
          next[k] = st ? st.id : null;
          changed = true;
        }
      });
      if (changed) {
        try { localStorage.setItem('cbs.adventurer.eq', JSON.stringify(next)); } catch (e) {}
        QE.syncLook();
        syncPub();
      }
    }).catch(() => { legendChecked = false; });
  }
  QE.onChange(checkLegends);

  /* level-up pop-up: once per level, on any Questing page with the nav bar (never mid-mission) */
  let navOn = false;
  function levelCheck() {
    if (!navOn || !QE.known || QE.status === 'loading' || QE.busy || document.querySelector('.advstory') || +adminOpts().lv >= 1) return;   // no level-up pop-ups while loading or testing levels
    const l = level();
    if (S.lvSeen == null || S.lvSeen > l) { S.lvSeen = l; save(); return; }   // first time on this account: no flood of pop-ups
    if (l === S.lvSeen) return;
    const news = UNLOCKS.filter(u => u.lv > S.lvSeen && u.lv <= l), nx = UNLOCKS.find(u => u.lv > l);
    S.lvSeen = l; save(); syncPub(); try { QE.log('★', `Reached level ${l}`); } catch (e) {}
    storyModal(`<div class="ch">Level up</div><h2>Level ${l}!</h2><div class="pics"><img src="${PIXEL.figure(eq(), look())}" width="100" alt=""></div>
      ${news.length ? `<p><b>New for you:</b></p>${news.map(u => `<p>${ui(u.px, 20)} <b>${u.name}.</b> ${u.what}</p>`).join('')}` : '<p>Stronger, tougher and more magical.</p>'}
      ${nx ? `<p style="color:#666;font-size:15px">Next: ${ui(nx.px, 16)} ${nx.name} at level ${nx.lv}.${nx.lv > CAP_BASE ? ` Level ${nx.lv} needs ${capFor(nx.lv)} secured spec points.` : ' Earn XP from missions and flashcards to reach it.'}</p>` : ''}`, 'Nice →');
  }
  QE.onChange(levelCheck);
  function nav(active) {
    navOn = true; setTimeout(levelCheck, 50);
    const css = document.createElement('style');
    css.textContent = `body>header{display:none}
.advnav{position:sticky;top:0;z-index:50;background:#151518;border-bottom:3px solid #00a03a;display:flex;align-items:center;gap:6px;padding:7px 12px;overflow-x:auto;scrollbar-width:none;font-family:Barlow,Arial,sans-serif}
.advnav::-webkit-scrollbar{display:none}
.advnav a{text-decoration:none;white-space:nowrap}
.advnav .brand{font:900 21px 'Barlow Condensed',Arial,sans-serif;text-transform:uppercase;color:#eeeae0;letter-spacing:-.5px;margin-right:8px;line-height:1}
.advnav .brand b{color:#00a03a}
.advnav .site{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:34px;padding:0 10px 0 4px;border-radius:999px;background:#1e1e24;color:#eeeae0;border:2px solid #00a03a;margin-right:4px;font:700 13px/1 Barlow,Arial,sans-serif;transition:border-color .14s,background .14s,color .14s}
.advnav .site:hover{border-color:#facc15;background:#005e22;color:#fff}
.advnav .site img{width:26px;height:26px;object-fit:contain;display:block}
@media(max-width:740px){.advnav .site{padding:0;width:34px}.advnav .site span{display:none}}
.advnav .tab{color:#ccc;font-weight:700;font-size:15px;padding:7px 11px;border-radius:7px;border:2px solid transparent;display:inline-flex;align-items:center;gap:6px}
img.ui-ic{display:inline-block;width:1.15em;height:1.15em;vertical-align:-0.2em;image-rendering:pixelated;image-rendering:crisp-edges;flex:none}
img.ui-svg{display:inline-block;width:1.1em;height:1.1em;vertical-align:-0.18em;flex:none}
.advnav .tab:not(.on):not(.cta) img.ui-svg,.advmenu a:not(.on) img.ui-svg,.advnav a.tab.due img.ui-svg{filter:brightness(0) invert(1)}
.advnav .tab:hover{color:#fff;background:#ffffff14}
.advnav .tab.on{background:#eeeae0;color:#111}
.advnav .cta{font-size:17px;padding:8px 15px;color:#111;border:2px solid #111;box-shadow:0 3px 0 #000}
.advnav .cta.mission{background:#facc15}
.advnav .cta.map{background:#4ade80}
.advnav .cta:hover{filter:brightness(1.08);color:#111;background:auto}
.advnav .cta.mission:hover{background:#fde047}.advnav .cta.map:hover{background:#86efac}
.advnav .cta.on{outline:3px solid #fff;outline-offset:2px}
.advnav a.tab.due{background:#dc2626;color:#fff;border-color:#111}.advnav a.tab.due .dot{background:#fff;color:#dc2626}
.advnav .dot{background:#e11d48;color:#fff;border-radius:10px;font-size:12px;font-weight:900;padding:0 6px;line-height:18px;animation:advpulse 1.6s infinite}
@keyframes advpulse{50%{transform:scale(1.18)}}
.advnav .sm{font-size:14px;padding:6px 8px}
.advnav .morebtn{background:none;font-family:inherit;cursor:pointer;white-space:nowrap}
.advmenu{position:fixed;z-index:120;background:#1b1b20;border:2px solid #00a03a;border-radius:8px;box-shadow:0 8px 24px #000a;padding:6px;min-width:176px;display:flex;flex-direction:column;gap:2px;font-family:Barlow,Arial,sans-serif}
.advmenu[hidden]{display:none}
.advmenu a{color:#eeeae0;text-decoration:none;font-weight:700;font-size:15px;padding:9px 12px;border-radius:6px;display:flex;align-items:center;gap:8px;min-height:40px;white-space:nowrap}
.advmenu a:hover,.advmenu a:focus-visible{background:#ffffff1a;color:#fff;outline:none}
.advmenu a.on{background:#eeeae0;color:#111}
.advnav .gap{flex:1;min-width:8px}
.advnav .acct{display:flex;gap:6px;align-items:center;white-space:nowrap;padding-left:8px;border-left:1px solid #333;color:#ccc;font-size:14px;font-weight:700}
.advnav .acct button{font:700 14px Barlow,Arial;background:#eeeae0;border:2px solid #111;color:#111;padding:4px 10px;border-radius:7px;cursor:pointer}
.advnav .acct button.out{background:none;border:1px solid #555;color:#aaa;font-size:12px;padding:2px 7px}
.advnav .acct .sv{font-size:11px;color:#888;font-weight:600}
.advnav .soon{background:#111;color:#4ade80;border-radius:10px;font-size:11px;font-weight:900;padding:0 6px;line-height:17px;text-transform:uppercase;letter-spacing:.5px}
@media(max-width:640px){.advnav{flex-wrap:wrap;overflow-x:visible;gap:4px;padding:6px 8px}.advnav .brand,.advnav .acct .nm,.advnav .acct .sv,.advnav .gap{display:none}.advnav .tab{padding:5px 7px}.advnav .tab .lbl{display:none}.advnav .cta .lbl{display:inline}.advnav .cta{font-size:14px;padding:5px 9px}.advnav .acct{margin-left:auto;padding-left:4px;border-left:0}}`;
    if (!css.parentNode) document.head.appendChild(css);
    const noMission = !QE.revisedToday();   // the "!" goes once the day's revision is done: a mission or today's flashcards
    const n = document.createElement('nav');
    n.className = 'advnav';
    n.setAttribute('aria-label', 'Breadventure Land');
    const tab = (k, href, icon, label, cls = '', badge = '') => `<a href="${href}" class="tab ${cls} ${k === active ? 'on' : ''}"${k === active ? ' aria-current="page"' : ''}>${icon}<span class="lbl">${label}</span>${badge}</a>`;
    const moreActive = ['cards', 'stats', 'guide'].includes(active);
    n.innerHTML = `<a class="site" href="/" title="Cakebread Science home" aria-label="Cakebread Science home"><img src="/img/mascot/head-pixel-hd.webp" alt=""><span>Home</span></a>`
      + `<a class="brand" href="${hasLook() ? 'adventurer-home.html' : 'index.html'}" title="Breadventure Land">Breadventure <b>Land</b></a>`
      + tab('home', 'adventurer-home.html', ui('compass', 18), 'My Adventurer')
      + tab('mission', 'adventurer-mission.html', ui('sword', 18), 'Mission', 'cta mission', noMission ? '<span class="dot">!</span>' : '')
      + tab('map', 'adventurer-map.html', ui('map', 18), 'World Map', 'cta map')
      + tab('wardrobe', 'adventurer-wardrobe.html', ui('shirt', 18), 'Wardrobe')
      + tab('today', '/today/', mono('ui-check', 16), 'To do')
      + `<span class="gap"></span>`
      + `<button type="button" class="tab sm morebtn${moreActive ? ' on' : ''}" id="advMoreBtn" aria-haspopup="menu" aria-expanded="false" aria-controls="advMoreMenu" title="More pages">⋯<span class="lbl"> More</span> ▾</button>`
      + `<span class="acct" id="advAcct"></span>`;
    document.body.prepend(n);
    const menu = document.createElement('div');
    menu.className = 'advmenu'; menu.id = 'advMoreMenu'; menu.setAttribute('role', 'menu'); menu.hidden = true;
    const mlink = (k, href, icon, label) => `<a href="${href}" role="menuitem" class="${k === active ? 'on' : ''}"${k === active ? ' aria-current="page"' : ''}>${icon} <span>${label}</span></a>`;
    menu.innerHTML = mlink('cards', '/Flashcards/', mono('res-flashcards', 16), 'Flashcards')
      + mlink('stats', 'adventurer-stats.html', ui('stats', 18), 'Stats')
      + mlink('guide', '/how-to-use/', mono('ui-guide', 16), 'Help');
    document.body.appendChild(menu);
    const mBtn = n.querySelector('#advMoreBtn');
    const closeMenu = () => { if (!menu.hidden) { menu.hidden = true; mBtn.setAttribute('aria-expanded', 'false'); } };
    const placeMenu = () => {
      const r = mBtn.getBoundingClientRect(), mw = menu.offsetWidth || 180;
      menu.style.top = Math.min(window.innerHeight - 200, Math.max(8, r.bottom + 6)) + 'px';
      menu.style.left = Math.max(8, Math.min(window.innerWidth - mw - 8, r.right - mw)) + 'px';
    };
    mBtn.onclick = e => { e.stopPropagation(); menu.hidden = !menu.hidden; mBtn.setAttribute('aria-expanded', String(!menu.hidden)); if (!menu.hidden) placeMenu(); };
    document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target) && e.target !== mBtn) closeMenu(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
    window.addEventListener('resize', closeMenu);
    window.addEventListener('scroll', closeMenu, { passive: true });
    if (!window.CBSTour) { const ts = document.createElement('script'); ts.src = '/js/tour.js'; document.head.appendChild(ts); }
    /* open set work (18 Nov, user): the To do tab turns red with a "!" (/js/openwork.js) */
    { const todo = n.querySelector('a[href="/today/"]'), go = () => CBSWork.onChange(w => {
        todo.classList.toggle('due', w.n > 0); todo.querySelectorAll('.dot').forEach(x => x.remove());
        const mis = n.querySelector('a.mission'); if (w.n > 0 && mis) mis.after(todo);   // next to Mission, so it shows on a phone too
        if (w.n > 0) { todo.insertAdjacentHTML('beforeend', `<span class="dot">${w.n}</span>`); todo.title = `${w.n} piece${w.n > 1 ? 's' : ''} of set work to do${w.late ? ` (${w.late} overdue)` : ''}`; } else todo.title = ''; });
      if (todo && window.firebase) { if (window.CBSWork) go(); else { const sc = document.createElement('script'); sc.src = '/js/openwork.js'; sc.onload = go; document.head.appendChild(sc); } } }
    const acct = n.querySelector('#advAcct');
    const draw = () => {
      const misLink = n.querySelector('a.mission');
      if (misLink) {
        const dot = misLink.querySelector('.dot');
        if (QE.revisedToday()) { if (dot) dot.remove(); }
        else if (!dot) misLink.insertAdjacentHTML('beforeend', '<span class="dot">!</span>');
      }
      const u = QE.user;
      if (!QE.online) { acct.innerHTML = '<span class="sv">Offline · saved in this browser</span>'; return; }
      if (!u && !QE.known) { acct.innerHTML = ''; return; }
      if (!u) { acct.innerHTML = `<span class="sv">Not signed in</span><button type="button" id="advIn">Sign in</button>`; acct.querySelector('#advIn').onclick = () => QE.signIn().catch(e => { if (e && e.code !== 'auth/popup-closed-by-user') alert('Sign-in did not work: ' + (e.message || e)); }); return; }
      const st = { saving: 'Saving…', saved: 'Saved ✓', error: 'Not saved', loading: 'Loading…' }[QE.status] || '';
      const firstEsc = String((u.displayName || 'Student').split(' ')[0]).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      acct.innerHTML = `<span class="sv">${st}</span><span class="nm">${firstEsc}</span><button type="button" class="out" id="advOut">Sign out</button>`;
      acct.querySelector('#advOut').onclick = () => QE.signOut();
    };
    draw(); QE.onChange(draw);
    gained = pending();
    const toastSig = [QE.TODAY, gained.hp, gained.mana, gained.move].join('|');
    let lastToast = ''; try { lastToast = sessionStorage.getItem('cbs.questing.toast') || ''; } catch (e) {}
    if ((gained.hp || gained.mana || gained.move) && toastSig !== lastToast) {
      try { sessionStorage.setItem('cbs.questing.toast', toastSig); } catch (e) {}
      const t = document.createElement('div');
      t.setAttribute('role', 'status');
      t.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);background:#111;color:#fff;padding:9px 16px;border-radius:999px;font:700 15px Barlow,Arial;z-index:150;box-shadow:0 3px 0 #000;max-width:92vw;text-align:center;transition:opacity .5s';
      t.innerHTML = 'From your revision: ' + [gained.hp && `${ui('heart')} +${gained.hp} Health`, gained.mana && `${ui('mana')} +${gained.mana} mana`, gained.move && `+${gained.move} move${gained.move > 1 ? 's' : ''} on Breadventure Land`].filter(Boolean).join(' · ');
      document.body.appendChild(t); setTimeout(() => { t.style.opacity = 0; setTimeout(() => t.remove(), 600); }, 4200);
    }
  }

  /* ---------- story & dialogue pop-ups (Chapters 1–3, landmarks, NPC cameos & clues) ---------- */
  function storyModal(html, btn, onClose) {
    const css = document.getElementById('advStoryCss') || Object.assign(document.createElement('style'), { id: 'advStoryCss', textContent: `.advstory{position:fixed;inset:0;background:rgba(12,11,18,.78);backdrop-filter:blur(2px);z-index:200;display:flex;align-items:center;justify-content:center;padding:16px}
.advstory .bx{background:#fffaf0;color:#111;border:4px solid #111;box-shadow:8px 8px 0 #0009;max-width:620px;width:100%;max-height:90vh;overflow:auto;padding:20px 22px;font-family:Barlow,Arial,sans-serif;opacity:1;animation:advPop .18s ease-out}
@keyframes advPop{from{transform:translateY(8px) scale(.98)}to{transform:none}}
@media(prefers-reduced-motion:reduce){.advstory .bx{animation:none}}
.advstory .ch{font-weight:800;letter-spacing:2px;font-size:12px;text-transform:uppercase;color:#b45309}
.advstory h2{font:900 30px 'Barlow Condensed',Arial;text-transform:uppercase;line-height:1;margin:3px 0 10px;color:#111}
.advstory .pics{display:flex;align-items:flex-end;justify-content:center;gap:14px;background:linear-gradient(#cfe8f7 0 60%,#b9d77f 60%);border:2.5px solid #111;padding:12px;margin-bottom:12px;min-height:110px}
.advstory .pics.under{background:linear-gradient(#1c1926 0 58%,#7f1d1d 58%,#b45309 100%)}
.advstory .pics.dusk{background:linear-gradient(#312e81 0 58%,#64748b 58%,#334155 100%)}
.advstory .pics.clue{background:linear-gradient(#fef3c7 0 64%,#d6d3d1 64%)}
.advstory .pics.empathy{background:linear-gradient(#0f172a 0 62%,#1e3a5f 62%,#0d9488 100%)}
.advstory .pics img{image-rendering:pixelated;max-height:112px;width:auto}
.advstory .px-panel{border:2.5px solid #111;border-radius:3px;overflow:hidden;background:#18181b;margin-bottom:12px}
.advstory .px-panel img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;image-rendering:pixelated}
.advstory .dlg{display:grid;grid-template-columns:96px 1fr;gap:14px;align-items:start;background:#fff;border:2.5px solid #111;padding:12px;margin:10px 0}
.advstory .dlg .port{width:96px;height:96px;border:2px solid #111;background:#1e1b2e;display:flex;align-items:center;justify-content:center;overflow:hidden}
.advstory .dlg .port img{image-rendering:pixelated;max-width:86px;max-height:86px}
.advstory .dlg .spk{font:900 15px 'Barlow Condensed',Arial;text-transform:uppercase;letter-spacing:.8px;color:#7c3aed;margin-bottom:3px}
.advstory .clue-pill{display:inline-block;margin:4px 0 6px;padding:4px 9px;background:#fef08a;border:2px solid #111;font:800 12px ui-monospace,Consolas,monospace;color:#713f12}
.advstory .choices{display:grid;gap:6px;margin:10px 0 4px}
.advstory .ch-btn{text-align:left;padding:8px 11px;background:#fff;color:#111;border:2px solid #111;font:700 14.5px Barlow,Arial;cursor:pointer;box-shadow:2px 2px 0 #111}
.advstory .ch-btn:hover{background:#fef9c3}
.advstory .ch-btn.picked{background:#111;color:#facc15}
.advstory .ch-reply{margin-top:8px;padding:9px 11px;background:#fef9c3;border-left:4px solid #b45309;font-size:15px;color:#18181b;display:none}
.advstory .ch-reply.on{display:block}
.advstory .btn-row{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap}
.advstory .btn-row .go{flex:1;margin-top:0;min-width:160px}
.advstory .go.sec{background:#e5e7eb;color:#111}
.advstory .go.sec:hover{background:#d4d4d8}
.advstory p{font-size:16.5px;margin:8px 0;line-height:1.48;color:#18181b}
.advstory .go{display:block;width:100%;margin-top:14px;background:#facc15;color:#111;border:2.5px solid #111;box-shadow:0 3px 0 #000;font:800 18px Barlow,Arial;padding:10px;cursor:pointer}
.advstory .go:hover{background:#fde047}
.advstory .mk{margin-top:10px;font-size:12px;color:#777;text-align:center}.advstory .mk button{font:inherit;background:none;border:1px solid #aaa;padding:2px 6px;cursor:pointer}` });
    if (!css.parentNode) document.head.appendChild(css);
    const m = document.createElement('div');
    m.className = 'advstory'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = `<div class="bx">${html}<button class="go">${btn}</button></div>`;
    document.body.appendChild(m);
    const dismiss = (runClose = true) => { document.removeEventListener('keydown', onEsc); m.remove(); if (runClose && onClose) onClose(); };
    const close = () => dismiss(true);
    const onEsc = e => {
      if (e.key !== 'Escape') return;
      const all = document.querySelectorAll('.advstory');
      if (all[all.length - 1] === m) close();
    };
    document.addEventListener('keydown', onEsc);
    m._dismiss = dismiss;
    m.onclick = e => { if (e.target === m) close(); };
    m.querySelector('.go').onclick = close;
    try { m.querySelector('.go').focus({ preventScroll: true }); } catch (e) { m.querySelector('.go').focus(); }
    return m;
  }
  function storyPopup({ kicker = '', title = '', theme = '', panel = '', panelAlt = '', pics = [], speaker = '', portrait = '', badge = '', body = '', choices = [], btn = 'Continue →', onAction, secondaryBtn = '', onSecondary, onClose } = {}) {
    const picHtml = panel
      ? `<div class="px-panel"><img src="${panel}" alt="${panelAlt || title || ''}"></div>`
      : pics.length ? `<div class="pics${theme ? ' ' + theme : ''}">${pics.map(p => `<img src="${p.src}" width="${p.w || 92}" alt="${p.alt || ''}"${p.style ? ` style="${p.style}"` : ''}>`).join('')}</div>` : '';
    const dlgHtml = speaker ? `<div class="dlg"><div class="port">${portrait ? `<img src="${portrait}" alt="${speaker}">` : ''}</div><div><div class="spk">${speaker}</div>${body}</div></div>` : body;
    const badgeHtml = badge ? `<div class="clue-pill">${badge}</div>` : '';
    const chHtml = choices.length ? `<div class="choices">${choices.map((c, i) => `<button type="button" class="ch-btn" data-ch="${i}">${c.label}</button>`).join('')}</div><div class="ch-reply" id="advChReply"></div>` : '';
    /* Backdrop click and Escape always dismiss (onClose), while the primary button triggers onAction (or onClose). */
    const m = storyModal(`${kicker ? `<div class="ch">${kicker}</div>` : ''}<h2>${title}</h2>${picHtml}${badgeHtml}${dlgHtml}${chHtml}`, btn, onClose);
    const goBtn = m.querySelector('.go');
    if (onAction) {
      goBtn.onclick = () => { if (m._dismiss) m._dismiss(false); else m.remove(); onAction(); };
    }
    if (secondaryBtn) {
      const row = document.createElement('div');
      row.className = 'btn-row';
      goBtn.parentNode.insertBefore(row, goBtn);
      row.appendChild(goBtn);
      const sec = document.createElement('button');
      sec.type = 'button'; sec.className = 'go sec'; sec.textContent = secondaryBtn;
      sec.onclick = () => {
        if (onSecondary) { if (m._dismiss) m._dismiss(false); else m.remove(); onSecondary(); }
        else if (m._dismiss) m._dismiss(true);
        else { m.remove(); onClose && onClose(); }
      };
      row.appendChild(sec);
    }
    if (choices.length) {
      const rep = m.querySelector('#advChReply');
      m.querySelectorAll('.ch-btn').forEach(b => b.onclick = () => {
        const c = choices[+b.dataset.ch]; if (!c) return;
        m.querySelectorAll('.ch-btn').forEach(x => x.classList.toggle('picked', x === b));
        if (rep && c.reply) { rep.innerHTML = c.reply; rep.classList.add('on'); }
        if (c.onPick) c.onPick();
      });
    }
    return m;
  }
  function storyIntro(onClose) {
    const m = storyModal(`<div class="ch">Chapter 1</div><h2>The Professor is missing</h2>
      <div class="px-panel"><img src="/img/breadventure/px-ch1-intro-panel.webp?v=20261214j" alt="Empty Cakelab with golden cake crumbs leading toward snowy Cold Store Hills where ${DRAGON} sleeps"></div>
      <p>You arrive at the <b>Cakelab</b> and it's empty. The Professor's coffee is still warm. There are scorch marks on the ceiling and a trail of <b>cake crumbs</b> leading north.</p>
      <p><b>${DRAGON}</b> — an ancient dragon with a very scientific sweet tooth — has carried Professor Cake off to its lair in Cold Store Hills and locked him in a cage. It entrusted the three pieces of the cage key to three stubborn, confused First-Lab specimens: <b>the Spore Lord</b>, <b>Granitus the Stone Golem</b> and <b>the Acid Hydra</b>.</p>
      <p>Revise to build real understanding, camp beside friends at midnight, and resolve all three keyholders in your world to free the Professor.</p>`,
      'Follow the crumbs →', () => { S.storySeen = true; save(); onClose && onClose(); });
    return m;
  }
  function storyRescue(onClose) {
    return storyModal(`<div class="ch">Chapter 1 complete · Chapter 2 begins</div><h2>The Professor is free… mostly</h2>
      <div class="px-panel"><img src="/img/breadventure/px-ch1-freed-panel.webp?v=20261214j" alt="Professor Cake freed from the cage with his missing left goggle"></div>
      <p>With all three key pieces the cage clicks open while ${DRAGON} snores on. Yet Professor Cake seems weirdly evasive as he scrambles out — he is <b>missing his left goggle</b>, brushes off your questions, and smells faintly of <b>volcanic sulphur</b> instead of cold-store frost.</p>
      <p><i>“Nothing to worry about! Just… back to the Cakelab! And whatever you do, stay away from the Abandoned Mine!”</i></p>
      <p><b>Chapter 2 begins:</b> tremors shake Cakeland Island. Three deeply confused Misconceptions stir in the outer wastes — <b>the Superbug</b> (Petri Swamp), <b>the Rust Wyrm</b> (Scrap Heap Hills) and <b>the Half-Life Horror</b> (Old Reactor) — and somebody has pried the boards off <b>The Abandoned Mine</b>.</p>`,
      'Investigate Chapter 2 →', () => { S.rescueSeen = true; save(); onClose && onClose(); });
  }
  function storyChapter3(onClose, foundSeal = true) {
    const body = foundSeal
      ? `<div class="clue-pill">🔎 CLUE FOUND: Professor Cake's Sulphur-Stained Goggle + Brass Conduit</div>
        <p>You have calmed all three Chapter 2 Misconceptions and traced the tremors down beneath the Abandoned Mine — right to the cracked <b>First-Lab Vent Pipe</b> where Professor Cake's missing goggle lay wedged beside the brass conduit needed to mend the Broken Bridge.</p>
        <p>Across the western sea mist, a figure in a Crammer's cloak — <b>Prefect Vance</b> — was spotted tapping a glowing <b>Red-Ink Stylus</b>, muttering about <i>“unapproved island tremors.”</i> Professor Cake unrolls his ancestor's blueprints: the crossing to <b>Lab City</b> and the mainland is nearly ready.</p>`
      : `<div class="clue-pill">🧭 NEXT LEAD: Descend the Abandoned Mine to the Underworld Pipeworks</div>
        <p>You have calmed all three Chapter 2 Misconceptions across Cakeland! Yet Professor Cake still hasn't explained his missing left goggle or the sulphur smell — and he says he needs an intact <b>brass conduit</b> from the deep pipeworks beneath <b>The Abandoned Mine</b> to repair the Broken Bridge.</p>
        <p>Meanwhile, across the western mist, a stern figure in a Crammer's cloak — <b>Prefect Vance</b> — was spotted tapping a glowing <b>Red-Ink Stylus</b>. Dig down the Mine and inspect the rattling <b>First-Lab Vent Pipe</b> to uncover what Cake is hiding!</p>`;
    return storyModal(`<div class="ch">Chapter 2 complete · Chapter 3 unlocked</div><h2>The Missing Goggle &amp; The Broken Bridge</h2>
      <div class="px-panel"><img src="/img/breadventure/px-ch2-underworld-seal.webp?v=20261214j" alt="The cracked First-Lab Vent Pipe, Professor Cake's sulphur-stained goggle, and Magmaw in the Underworld"></div>
      ${body}`,
      'Back to Cakeland →', () => { S.ch3Seen = true; save(); onClose && onClose(); });
  }
  /* key pieces = chapter-1 bosses the class has beaten */
  const CH1 = ['2,2', '11,2', '4,7'];
  const keys = () => CH1.filter(k => S.boss && S.boss[k] === 0).length;

  /* ---------- 12×12 pixel icons ---------- */
  const PAL = { K: '#1b1b1f', W: '#fff', R: '#e11d48', G: '#22c55e', g: '#166534', B: '#92400e', b: '#2563eb', Y: '#facc15', y: '#e9d48b',
    S: '#9ca3af', s: '#4b5563', P: '#7c3aed', O: '#f97316', C: '#67e8f9', c: '#bfe9f5', L: '#a3e635', D: '#475569', N: '#78350f', w: '#cbd5e1',
    E: '#7f1d1d', A: '#f59e0b', V: '#c4b5fd', Q: '#fde68a', T: '#0f766e', M: '#a21caf', U: '#57534e', Z: '#d6d3d1',
    h: '#ecfccb', I: '#f9a8d4', H: '#2dd4bf', F: '#fbbf24',
    e: '#fff6e3', J: '#f5b840', X: '#d4902a', p: '#f472b6',
    r: '#9f1239', l: '#fb7185', q: '#4c1d95', d: '#1e293b', n: '#451a03' };   // r / l = darker / lighter shade of R (recoloured with it)
  const shade = (hex, f) => '#' + [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f).toString(16).padStart(2, '0'); }).join('');
  const ICONS = {
    /* misconception monsters, 20×20 (16 Nov 2026; drawn with the shape kit): R = body colour, r / l = its shades */
    slime: ['....................', '....................', '....................', '......K......K......', '.....K.......R......', '.....RKKKKKKKK......', '....KKlllllllrKK....', '...KllRRRRRRRRlrK...', '...KlRRRRRRRRRRrK...', '..KlRRWWRRRRWWRRrK..', '..KlRRWKRRRRWKRRrK..', '..KlRRRRRRRRRRRRrK..', '..KrRRRRRRRRRRRRrK..', '...KlRRRRRRRRRRrK...', '...KlRRKKKKKKRRrK...', '...KlRRRWKWKRRRrK...', '...KlRrrRRRRrrRrK...', '..KlRrKKrRRrKKrRrK..', '..KrrK..KrrK..KrrK..', '...KK....KK....KK...'],
    bat: ['....................', '....................', '....................', '......K......K......', '......KK....KK......', 'K.....KKK..KrK.....K', 'KKK...K.KKKlrK...KKK', 'KlrKKK.KlllrK.KKKlrK', 'KlRllrKlRRRRrKlllRrK', 'KlRRRrKWWRRWWKlRRRrK', 'KrRrrKlWKRRKWrKrrRrK', '.KrKKKrRRRRRRrKKKrK.', '.KK..KKlRRRRrKK..KK.', '......KrKKKKrK......', '.......KWrrWK.......', '........KKKK........', '....................', '........K..K........', '.........KK.........', '....................'],
    cyclops: ['..........K.........', '..........K.........', '...K..KKKKKKKK..K...', '....KKlllllllrKK....', '....KlRRRKKRRRrK....', '...KlRRKKWWKKRRrK...', '..KlRRKWWWWWWKRRrK..', '..KlRRKWWWKKWKRRrK..', '..KlRKWWWKKKWWKRrK..', '..KlRRKWWKKKWKRRrK..', '..KlRRKWWKKKWKRRrK..', '..KrRRRKKWWKKRRRrK..', '...KrRRRRKKRRRRrK...', '....KrRRRRRRRRrK....', '.....KrKKKKKKrK.....', '.....KKKWKKWKKK.....', '.....KrK....KrK.....', '.....KrK....KrK.....', '....KKKK....KKKK....', '....KKKK....KKKK....'],
    spike: ['....................', '.........KK.........', '.........KK.........', '..K......KK.....KK..', '...KKK..KKKK.KKKK...', '...KrrKKKKKKKKrK....', '....KKlllllllrKK....', '....KlRRRRRRRRrK....', '...KKlWWRRRRWWrKK...', '.KKKKlWKRRRRWKrKKKK.', '.KKKrRRRRRRRRRRrKKK.', '...KKlRRRRRRRRrKK...', '....KlRRRRRRRRrK....', '....KrRKWKWKWRrK....', '....KKrKKKKKKrKK....', '...KrKKKKKKKKKKrK...', '...KK..........KK...', '..K..............K..', '....................', '....................'],
    imp: ['...K............K...', '...KK.........KKK...', '...KrKKKKKKKKKrK....', '....KKKlllllrKKK....', '....KKKRRRRRRKKK....', '....KlWWRRRRWWrK....', '....KlWKRRRRKWrK....', '....KlRRRRRRRRrK....', '....KlRRRRRRRRrK....', '....KrrKKKKKKrrK....', '.....KKrWrrWrKK...KK', '......KKKKKKKK....KK', '..KKKKlRRRRRRrKKR.KK', '...R.KlRRRRRRrK.KKrK', '.....KlRRRRRRrK.KrK.', '.....KrRRRRRRrKKrK..', '......KrrrrrrK.KK...', '......KKKKKKKK......', '......KrK..KrK......', '......KKK..KKK......'],
    worm: ['....................', '....KKKK............', '..KKlllrKK..........', '..KlRRRRrK....KKKK..', '.KlWWRRWWrK...KlrK..', '.KlWKRRWKrK...KlRrK.', '.KlRRRRRRrK...KlRrK.', '.KrRRRRRRrK...KlrrK.', '..KlKKKKrK....KlRrK.', '..KrRWRRrK....KlRrK.', '...KlRRRrK...KlrRrK.', '...KlRRRRrK..KlRRrK.', '...KlRRRRRrK.KlRRrK.', '...KrRRrRRRrKlRRRrK.', '...KlRRRRRRRlRRRRrK.', '...KlRRRRRrRRrRRRrK.', '...KrRRRRRRRRRRRrK..', '....KrrrrrrrrrrrrK..', '.....KKKKKKKKKKKKK..', '....................'],
    jelly: ['....................', '.....KKKKKKKKKK.....', '....KWWlllllllrK....', '...KWRRRRRRRRRRrK...', '..KlRRRRRRRRRRRRrK..', '..KlRRWWRRRRWWRRrK..', '..KlRRWKRRRRWKRRrK..', '..KlRRRRRRRRRRRRrK..', '..KlRRRRRRRRRRRRrK..', '..KlRRRRKWWKRRRRrK..', '..KrrrrrrKKrrrrrrK..', '..KKKKKKKKKKKKKKKK..', '...KrK..KrK..KrKKK..', '...KrK..KrK..KrKKK..', '...KrK..KrK..KrKKK..', '...KrK..KrK..KrKKK..', '...KrK..KrK..KrK....', '...KKK..KrK..KKK....', '........KrK.........', '........KKK.........'],
    robot: ['.........YYY........', '..........K.........', '..........K.........', '.....KKKKKKKKKK.....', '....KlllllllllrK....', '...KlKKKKKKKKKKrK...', '...KlKCCKKCCKKKrK...', '...KlKCCKKCCKKKrK...', '.KKKlKKKKKKKKKKrKKK.', '.KrKlKKKKKKKKKKrKrK.', '.KrKlRRRRRRRRRRrKrK.', '.KrKlRRRRRRRRRRrKrK.', '.KrKlRKWKWKWKWRrKrK.', '.KKKlRKKKKKKKKRrKKK.', '...KrYRRRRRRRRYrK...', '....KrrrrrrrrrrK....', '.....KKKKKKKKKK.....', '.....KlrK..KlrK.....', '.....KrrK..KrrK.....', '.....KKKK..KKKK.....'],
    flame: ['....................', '.........KK.........', '.........KrK........', '........KlrK........', '........KlRrK...K...', '.......KlRRRrK.KK...', '...K...KlRRRRrKrK...', '...KK.KKRRRRKKlrK...', '..KlrKWWRRRRWWRRrK..', '..KlRlWKRRRRWKRRrK..', '..KlRRRRRRRRRRRRrK..', '..KlRRRRRRRRRRRRrK..', '..KrRRRRRYRRRRRRrK..', '...KlRRRYYYRRRRrK...', '...KlRRYYYYYRRRrK...', '...KrRRYYYYYYRrK....', '....KlRYYKKYRRrK....', '....KrrrYYYYrrrK....', '.....KKKKKKKKKK.....', '....................'],
    crab: ['....................', '....................', '.KKKK.........KKKK..', 'KlllrK.......KlllrK.', 'KlRKrK.......KlRKrK.', 'KlRKrK.......KlRKrK.', 'KrrrrK.......KrrrrK.', '.KKKK.........KKKK..', '....KK.KKKKKK.KK....', '....KKKlllllrKKK....', '...KllWWRRRRWWlrK...', '..KlRRWKRRRRWKRRrK..', '..KlRRRRRRRRRRRRrK..', '..KlRRRRRRRRRRRRrK..', '..KrRRRRRRRRRRRRrK..', '..KKrrrKKKKKKrrrKK..', '..KKKKKrWrrWrKKKKK..', '..KK.KKKKKKKKKK.KK..', '..KK.KK......KK.KK..', '....................'],
    cloud: ['....................', '...........KKKK.....', '.........KKlllrKK...', '....KKKKKllWWRRlrK..', '..KKlllllRRRRRRRrK..', '..KlRRRRRRRRRRRRRrK.', '.KlRWRRRRRRRRRRRRrK.', '.KlRRRRRRRRRRRRRRrK.', '.KlRRRWWRRRRWWRRRrK.', '.KrRRRWKRRRRWKRRrK..', '..KlRRRRRRRRRRRRrK..', '.KlRRRRRRRRRRRRRRrK.', '.KlRRRRRRRRRRRRRRrK.', '.KlRRRRRKKKKRRRRRrK.', '.KrrrrrRRWWRRrrrrrK.', '..KKKKKrRRrrrKKKKK..', '.......KrrKKK.......', '........KK..........', '....................', '....................'],
    crystal: ['....................', '.........KK.........', '........KWrK........', '.......KlRrK........', '.......KWRRrK.......', '......KlWRRRrK......', '.....KlRRRRRRrKKK...', '...KKKlWRRRRRrKrK...', '..KlrKlWRRRRRrKRrK..', '.KlRRKlRRRRRRrKRRrK.', '.KlRRKlWWRRWWrKRRrK.', '.KrRRKlWKRRWKrKRRrK.', '..KlRKrRRRRRRrKRrK..', '..KlRrKlRRRRrKrRrK..', '..KlrKKlKKKKrKKlrK..', '..KlrKKlKRRKrKKlrK..', '..KrrKKlRRRRrKKlrK..', '...KrKKrrrrrrKKrK...', '...KKKKKKKKKKKKKK...', '....................'],
    plant: ['....................', '......KKKKKKKK......', '....KKlllllllrKK....', '...KllWWRRRRWWlrK...', '..KlRRWKRRRRWKRRrK..', '..KlRRRRRRRRRRRRrK..', '..KlRRRRRRRRRRRRrK..', '..KKWKWKWKWKWKWKKK..', '..KKKKppppppppKKKK..', '...KKKppppppppKKK...', '....KKWKWKWKWKWK....', '.K....KKKKKKKK....K.', '.KKK....KgggK...KKK.', '.KGGK...KgggK..KGGK.', '.KGGGKK.KgggKKKGGGK.', '.KKGGGK.KgggKKGGGKK.', '...KKK.KKKKKK.KKK...', '......KBBBBBBK......', '.....KKKKKKKKKK.....', '....................'],
    book: ['....................', '....................', '...KKKKKKKKKKKKKK...', '..KreeeeeeeeeeeeeK..', '..KreKKeeeeeKKeeeK..', '..KreeWWeeeWWeeeeK..', '..KreeWKeeeWKeeeeK..', '..KreeeeeeeeeeeeeK..', '..KreeeeeeeeeeeeeK..', '..KreeeeeeeeeeeeeK..', '..KreeeKeeeeKeeeeK..', '..KreeeeKKKKeeeeeK..', '..KreeeeeeeeeeeeeK..', '..KreeDDDDDDDDeeeK..', '..KreeeeeeeeeeeeeK..', '..KreeDDDDDeeeeeeK..', '..KreeeeeeeeeeeeeK..', '...KKKKKKKKKKKKKK...', '.....KrK....KrK.....', '.....KKK....KKK.....'],
    magnet: ['.......KKKKKK.......', '.....KKlllllrKK.....', '....KllRRRRRRlrK....', '...KlWWRRRRRRWWrK...', '..KlRWKRKKKKRKWRrK..', '..KlRRRrKKKKrRRRrK..', '.KlRRRrK....KrRRRrK.', '.KlRRrK......KrRRrK.', '.KlRrK........KlRrK.', '.KlRrK........KlRrK.', '.KlRrK........KlRrK.', '.KlRrK...Y....KlRrK.', '.KlRrK..Y.Y...KlRrK.', '.KlRrK...Y.Y..KlRrK.', '.KlRrK....Y...KlRrK.', '.KKKKK........KKKKK.', '.KwwwK........KwwwK.', '.KwwwK........KwwwK.', '.KKKKK........KKKKK.', '....................'],
    star: ['....................', '.........KK.........', '.........KK.........', '.........KK.........', '........KlrK........', '........KlrK........', '....KKKKlRRrKKKK....', '.KKKlllWWRRWWllrKKK.', '..KrRRRWKRRWKRRRrK..', '...KrRRRRRRRRRrrK...', '....KrRRRRRRRrKK....', '.....KlRKKKKrK......', '.....KlRRKKRRrK.....', '.....KlRRrrRRrK.....', '.....KlRrKKrRrK.....', '.....KrrK..KrrK.....', '....KrKK....KKK.....', '....KK........KK....', '....K..........K....', '....................'],
    boss: ['....KKKK....', '..KKRRRRKK..', '.KRRRRRRRRK.', 'KRRWWRRWWRRK', 'KRRWKRRWKRRK', 'KRRRRRRRRRRK', 'KRRKWKKWKRRK', 'KRRRKWWKRRRK', '.KRRRRRRRRK.', '.KRKRRRRKRK.', '.KK.KKKK.KK.', '............'],
    ghost: ['....KKKK....', '..KKRRRRKK..', '.KRRRRRRRRK.', '.KRWWRRWWRK.', 'KRRWKRRWKRRK', 'KRRRRRRRRRRK', 'KRRRRKKRRRRK', 'KRRRKRRKRRRK', 'KRRRRRRRRRRK', 'KRRRRRRRRRRK', 'KRKRRKKRRKRK', 'KK.KK..KK.KK'],
    cube: ['............', '.KKKKKKKKKK.', '.KRRRRRRRRK.', '.KRWWRRWWRK.', '.KRKWRRKWRK.', '.KRRRRRRRRK.', '.KRRKKKKRRK.', '.KRRRRRRRRK.', '.KRRRRRRRRK.', '.KKKKKKKKKK.', '..KK....KK..', '............'],
    shadow: ['....DDDD....', '..DDDDDDDD..', '.DDDDDDDDDD.', 'DDDYDDDDYDDD', 'DDDDDDDDDDDD', 'DDDDDDDDDDDD', 'DDDDDDDDDDDD', 'DDDDDDDDDDDD', '.DDDDDDDDDD.', '.DD.DDDD.DD.', '............', '............'],
    cave: ['............', '....SSSS....', '..SSSSSSSS..', '.SSSKKKKSSS.', '.SSKKKKKKSS.', 'SSKKKKKKKKSS', 'SSKKKYKKKKSS', 'SSKKKKKKKKSS', 'SSSKKKKKKSSS', 'ssssssssssss', '............', '............'],
    /* 24×24 outlined map landmarks & unique themed dungeon entrances (G-02) */
    home: [
      '...............cc.......', '..............cWWc......', '.............cW..Wc.....', '............KKKK........',
      '............KSSK........', '.....KKKKKKKKSSKKKK.....', '....KWWWWWWWWWWWWWWK....', '...KWWpWWpWWWWpWWpWWK...',
      '..KWWWWpWWWWpWWpWWWWWK..', '.KWWpWWWWpWWWWWWWWpWWWK.', '.KKKKWWKKKKKKKKKKWWKKKK.', '..K..KK..KeeeeK..KK..K..',
      '..KeeeeeeKeeeeKeeeeeeK..', '..KeKKKKeKeeeeKeKKKKeK..', '..KeKYYKeKeeeeKeKCCKeK..', '..KeKFFKeKeeeeKeKccKeK..',
      '..KeKKKKeKBBBBKeKKKKeK..', '..KeeeeeeKBnnBKeeeeeeK..', '..KeeeeeeKBYnBKeeeeeeK..', '..KXXXXXXKBnnBKXXXXXXK..',
      '.KKKKKKKKKKKKKKKKKKKKKK.', '.KUUUUUUUUUUUUUUUUUUUUK.', '..KKKKKKKKKKKKKKKKKKKK..', '........................'
    ],
    shop: [
      '........................', '....KKKKKKKKKKKKKKKK....', '...KRRRRWWWWRRRRWWWWK...', '..KRRRRRWWWWRRRRWWWWWK..',
      '.KRRRRRRWWWWRRRRWWWWWWK.', '.KrrKKKKwwwwKKKKrrrrKKK.', '..KKddddKKKKKKKKddddKK..', '..KBNddddddddddddddNBK..',
      '..KBNdKKddKKddKKdddNBK..', '..KBNdKCKdKLKdKPKddNBK..', '..KBNdKCKdKLKdKPKddNBK..', '..KKKKKKKKKKKKKKKKKKKK..',
      '.KJJJJJJJJJJJJJJJJJJJJK.', '.KXXXXXXXXXXXXXXXXXXXXK.', '..KBBBBBBBBBBBBBBBBBBK..', '..KBnBBBBKKYYKKBBBBnBK..',
      '..KBnBBBBKYYYYKBBBBnBK..', '..KBnBBBBKKYYKKBBBBnBK..', '..KBBBBBBBBBBBBBBBBBBK..', '..KnnnnnnnnnnnnnnnnnnK..',
      '.KKKKKKKKKKKKKKKKKKKKKK.', '........................', '........................', '........................'
    ],
    puddle: [
      '........................', '........................', '..........LL............', '.........LWWL....VV.....',
      '..........LL....VWWV....', '......KK.........VV.....', '.....KRRK...............', '....KRWWRK...KKKKKK.....',
      '....KRRRRK.KKPPPPPPKK...', '...KKKKKKK.KPPVVLLPPPK..', '..KPPPPPPKKPPVWWLLLPPPK.', '.KPPVVVPPPPPVPPPLLPPPPPK',
      'KPPVVWVVPPPPPPPKYYKPPPPK', 'KPPVPPPPLLLPPPPKWWKPPPPK', 'KPPPPPPPLWWLPPPKYYKPPPPK', '.KPPPPPPPLLLPPPqKKqqPPK.',
      '..KKPPPPqPPPPqqqqqqqKK..', '....KKKKqqqqqqqqKKKK....', '........KKKKKKKK........', '........................',
      '........................', '........................', '........................', '........................'
    ],
    petri: [
      '........................', '.......KKKKKKKKKK.......', '.....KKcCCCCCCCCcKK.....', '....KcCCWWWWWWWWCCcK....',
      '...KcCWWggggggggWWCcK...', '..KcCWggGGGGGGGGggWCcK..', '..KcCWgGLLGGGGLLGgWCcK..', '.KcCCWgGLWGGGGWLGgWCCcK.',
      '.KcCWggGGGGKKKKGGGggWCcK', '.KcCWgGGGGKddddKGGGgWCcK', '.KcCWgGGGKddddddKGGgWCcK', '.KcCWgGGKddddddddKGgWCcK',
      '.KKKKKKKddddLLddddKKKKKK', 'KgggggGKdddLWWLdddKGgggg', 'KGGGGGGKddddLLddddKGGGGG', '.KgggggKddddddddddKggggK',
      '.KUUUUUKddddddddddKUUUUK', '.KUUUUUKKKKKKKKKKKKUUUUK', '..KKKKKKKKKKKKKKKKKKKK..', '........................',
      '........................', '........................', '........................', '........................'
    ],
    blackhole: [
      '........................', '......KKKKKKKKKKKK......', '....KKddddddddddddKK....', '...KdddsSSSSSSSSsdddK...',
      '..KddsSKKKKKKKKKKSsddK..', '..KdsSKOOFFFFFFOOKSsdK..', '.KdsSKOFYYYYYYYYFOKSsdK.', '.KdsSKFYKKKKKKKKYFKSsdK.',
      '.KdsSKYKKKKKKKKKKYKSsdK.', '.KdsSKYKddddddddKYKSsdK.', '.KdsSKYKdKKKKKKdKYKSsdK.', '.KdsSKYKdK....KdKYKSsdK.',
      '.KdsSKYKdK....KdKYKSsdK.', '..KdsSKYKdKKKKKdKYKSsdK.', '..KdsSKFYKKKKKKYFKsSsdK.', '..KddsSKOFFFFFFOKsSsddK.',
      '...KddsSKKKKKKKKsSsddK..', '...KddKKSSSSSSSSKKdddK..', '..KKddKwwwwwwwwwwKdddKK.', '.KUUUUUKKKKKKKKKKUUUUUUK',
      '.KUUUUUKSSSSSSSSKUUUUUUK', '..KKKKKKKKKKKKKKKKKKKK..', '........................', '........................'
    ],
    fume: [
      '.......LL......VV.......', '......LhhL....VWWV......', '.......LL......VV.......', '...KKKKKKKKKKKKKKKKKK...',
      '..KYYKKYYKKYYKKYYKKYYK..', '..KKYYKKYYKKYYKKYYKKYK..', '..KKKKKKKKKKKKKKKKKKKK..', '..KSSKccccccccccccKSSK..',
      '..KSSKcWWWWWWWWWWcKSSK..', '..KSSKcWddddddddWcKSSK..', '..KSSKcWdLLddVVdWcKSSK..', '..KSSKKKKKKKKKKKKKKSSK..',
      '..KSSKddddLhhLddddKSSK..', '..KSSKdddLLLLLLdddKSSK..', '..KSSKddLGGGGGGLddKSSK..', '..KSSKddKLLLLLLKddKSSK..',
      '..KSSKddKKKKKKKKddKSSK..', '..KSSKddddddddddddKSSK..', '.KKKKKKSSSSSSSSSSKKKKKK.', '.KUUUUUUUUUUUUUUUUUUUUK.',
      '..KKKKKKKKKKKKKKKKKKKK..', '........................', '........................', '........................'
    ],
    bonelib: [
      '........................', '.......KKKKKKKKKK.......', '.....KKZZZZZZZZZZKK.....', '....KZZWWWWWWWWWWZZK....',
      '...KZWZKKKKKKKKKKZWZK...', '..KZWZKddddddddddKZWZK..', '..KZWZKdKKKKKKKKdKZWZK..', '.KZWZKddKWWWWWWKddKZWZK.',
      '.KZWZKdKKZZZZZZKKdKZWZK.', '.KZWZKdKddddddddKdKZWZK.', '.KZWZKdKdKKKKKKdKdKZWZK.', '.KZWZKdKdKddddKdKdKZWZK.',
      '.KZWZKdKdKddddKdKdKZWZK.', '..KZZKdKdKddddKdKdKZZK..', '..KZWKdKdKddddKdKdKWZK..', '.KKZWKdKdKddddKdKdKWZKK.',
      'KWWZZKdKdKddddKdKdKZZWWK', 'KZZZZKKKKKKKKKKKKKKZZZZK', '.KKKKKUUUUUUUUUUUUUKKKK.', '....KKKKKKKKKKKKKKKK....',
      '........................', '........................', '........................', '........................'
    ],
    crystalvault: [
      '...........KK...........', '..........KCCK..........', '.........KCWWCK.........', '......KKKKCCCCKKKK......',
      '....KKddddKKKKddddKK....', '...KddKKVVVVVVVVKKddK...', '..KddKVVWWWWWWWWVVKddK..', '..KdKVVPPKKKKKKPPVVKdK..',
      '.KdKCVPPKddddddKPPVCKdK.', '.KdKCWPKddKCCKddKPWCKdK.', '.KdKCCPKdKCWWCKdKPCCKdK.', '.KdKCVPKdKCCCCKdKPVCKdK.',
      '.KdKPPPKdKddddKdKPPPKdK.', '..KdKPPKdKddddKdKPPKdK..', '..KdKCVKdKddddKdKVCKdK..', '..KddKCKdKddddKdKCKddK..',
      '.KKddKKKdKddddKdKKKddKK.', 'KCCddKUUUUUUUUUUUUUKddCC', 'KCCCCKKKKKKKKKKKKKKCCCCK', '.KKKK..............KKKK.',
      '........................', '........................', '........................', '........................'
    ],
    portal: ['....PPPP....', '..PPKKKKPP..', '.PKKCCCCKKP.', '.PKCCWWCCKP.', 'PKCCWWWWCCKP', 'PKCCWWWWCCKP', '.PKCCWWCCKP.', '.PKKCCCCKKP.', '..PPKKKKPP..', '....PPPP....', '..ssssssss..', '............'],
    ask: ['............', '....YYYY....', '...YKKKKY...', '...YK..KY...', '.......KY...', '......KY....', '.....KY.....', '.....KY.....', '............', '.....KY.....', '............', '............'],
    boat: ['............', '.....K......', '.....KW.....', '.....KWW....', '.....KWWW...', '.....K......', '.BBBBBBBBBB.', '..BBBBBBBB..', '...bbbbbb...', '............', '............', '............'],
    bridge: ['............', '............', 'N..N.....N..', 'NNNN.....NNN', 'NNNN..N..NNN', 'N..N...N.N..', 'N..N.....N..', '............', '............', '............', '............', '............'],
    mine: [
      '........................', '....KKKKKKKKKKKKKKKK....', '...KNNNNNNNNNNNNNNNNK...', '..KNBBBBBBBBBBBBBBBBnK..',
      '..KKKKKKKKKKKKKKKKKKKK..', '...KNBKddddddddddKBNK...', '...KNBKddddKKddddKBNK...', '...KNBKdddKYYKdddKBNK...',
      '...KNBKdddKWWKdddKBNK...', '...KNBKdddKFFKdddKBNK...', '..KKNBKddddKKddddKBNKK..', '.KSSNBKddddddddddKBNSsK.',
      '.KSsNBKddddddddddKBNSsK.', '.KSsNBKddddddddddKBNSsK.', '.KSsNBKddKKKKKKddKBNSsK.', '..KKNBKdKSSSSSSKdKBNKK..',
      '...KNBKdKKKKKKKKdKBNK...', '...KNBKKKKnnnnKKKKBNK...', '..KKKKKKKKSSSSKKKKKKKK..', '.KSSSSSSKKnnnnKKSSSSSSK.',
      '..KKKKKK........KKKKKK..', '........................', '........................', '........................'
    ],
    lock: ['............', '....KKKK....', '...K....K...', '...K....K...', '..YYYYYYYY..', '..YYYKKYYY..', '..YYYKKYYY..', '..YYYYYYYY..', '............', '............', '............', '............'],

    /* map monsters (bigger sprites; any size works) */
    golem: ['............................', '..........KKKKKKKK..........', '.........KwwwwwwwsK.........', '........KKKKKKKKKKKK........', '........KKAAKKKKAAKK........', '........KKAAKKKKAAKK........', '........KKKKKKKKKKKK........', '........KwSSSSSSSSsK........', '........KsSKKKKKKSsK........', '...KK..KwKssssssssKsK..KK...', '..KwsKKwSSKKKKKKKKSSsKKwsK..', '.KwSSsKwSSSSSsSSSSSSsKwSSsK.', '.KwSSsKwSsSSSSsSSSSSsKwSSsK.', '.KwSSsKwSSsSSSSGSSSSsKwSSsK.', '.KwSSsKwSSsSSSSSGSSSsKwSSsK.', '.KwSSsKwGSSsSSSSSSSSsKwSSsK.', '.KwSSsKwSGSSSSSSSSSSsKwSSsK.', '.KwSSsKwSSSSSSSSSsSSsKwSSsK.', '.KsSSsKwSSSSSSSSSSsSsKsSSsK.', 'KKKKKKKwSSSSSSSSSSsSsKKKKKKK', 'KwwwwwKwSSSSSSSSSSSSsKwwwwsK', 'KwSSSSKsSSSSSSSSSSSSsKSSSSsK', 'KwSSSSsKssssssssssssKwSSSSsK', 'KssssssKKKKKKKKKKKKKKssssssK', 'KKKKKKKKKwSsK..KwSsKKKKKKKKK', '........KwSsK..KwSsK........', '........KsssK..KsssK........', '........KKKKK..KKKKK........'],
    golem_hurt: ['............................', '..........KKKKKKKK..........', '.........KwwwwwwwsK.....Y...', '...Y....KKKAKKKKAKKK...YWY..', '..YWY...KKAKAKKAKAKK....Y...', '...Y....KKKKKKKKKKKK........', '........KKKKKKKKKKKK........', '........KwSSSSSSSSsK........', '........KsSKKKKKKSsK........', '...KK..KwKssssssssKsK..KK...', '..KwsKKwSSKKKKKKKKSSsKKwsK..', '.KwSSsKwSSSSSsSSSKSSsKwSSsK.', '.KwSSsKwSsSSSSsSSSSSsKwSSsK.', '.KwSSsKwSSsSSKSGSSSSsKwSSsK.', '.KwSSsKwSSsSSKSSGSSSsKwSSsK.', '.KwSSsKwGSSsSSKSSSSSsKwSSsK.', '.KwSSsKwSGSSSKSSSSSSsKwSSsK.', '.KwSSsKwSSSSKSSSSsSSsKwSSsK.', '.KsSSsKwSSSSSKSSSSsSsKsSSsK.', 'KKKKKKKwSSSSSSKSSSsSsKKKKKKK', 'KwwwwwKwSSSSSSSSSSSSsKwwwwsK', 'KwSSSSKsSSSSSSSSSSSSsKSSSSsK', 'KwSSSSsKssssssssssssKwSSSSsK', 'KssssssKKKKKKKKKKKKKKssssssK', 'KKKKKKKKKwSsK..KwSsKKKKKKKKK', '........KwSsK..KwSsK........', '........KsssK..KsssK........', '........KKKKK..KKKKK........'],
    golem_down: ['...KKKKKK...................', '...KswwwKKKKKKKKK...........', '...KsSSwKswwwwwwwK..........', '...KsSSwKSSSSSSSSwK.........', '...KsSSwKSSSSSSSSsK.........', '...KsSSwKssssssssK..........', '...KssKKKKKKKKKKKK..........', '...KKKswwwwwwwwwwwK.........', 'KKKKKsSSSSSSSSSSSSwKKKKKK...', 'KswwKsSSSSSSSSSsSSKswKKKKK..', 'KsSSKsSSSSSSSssSSKsSSKSKKwK.', 'KsssKsSSSSSSsSSSSKsKSKSKKwK.', 'KKKKKsSSSSKSSSSSSKsKSKKKKwK.', '....KsSSSKSKSKKSsKsKSKKKKwK.', '....KsSSKSSSKSSsSKsKSKKKKwK.', 'KKKKKsSSSSSSSSSSSKsKSKKKKwK.', 'KswwKsSSSSSSSSSSSKsKSKSKKwK.', 'KsSSKsSSSSsSSSSSKKsSSKSKKsK.', 'KsssKsSSssSSSSSSSSKssKKKKK..', 'KKKKKsSSSSSSSSSSSSsKKKKKK...', '...KKKssssssssssssK.........', '...KswKKKKKKKKKKKK..........', '...KsSSwKswwwwwwwK..........', '...KsSSwKSSSSSSSSwK.........', '...KsSSwKSSSSSSSSsK.........', '...KsSSwKssssssssK..........', '...KssssKKKKKKKKK...........', '...KKKKKK...................'],
    spore: ['............................', '........KKKKKKKKKKKK........', '......KKlllllWWWWllrKK......', '....KKllRRRRRWWWWRRRlrKK....', '...KlWWWWRRRRWWWWRRRRRlrK...', '..KlRWWWWRRRRWWWWRRRRRRRrK..', '..KlRWWWWRRRRRRRRRRRRRRRrK..', '.KlRRWWWWRRRRRRRRRRRWWRRRrK.', '.KlRRRRRRRRRRRRRRRRWWWWRRrK.', '.KlRRRRRRRRRRRRRRRRWWWWRRrK.', '.KrRRRRRRRWWRRRRRRRRWWRRRrK.', '..KlRRRRRRWWRRRRRRRRRRRRrK..', '..KlRRRRRRRRRRRRRRRRRRRRrK..', '..KlRRRRRRRRRRRRRRRRRRRRrK..', '..KrrrrrrrrrrrrrrrrrrrrrrK..', '..KKKKKKKKKKKKKKKKKKKKKKKK..', '....K..K.KeyyyyyyXK.K..K....', '....K..KKeWWWyyWWWXKK..K....', '....G..GKeWKKyyKKWXKG..G....', '........KeWKKyyKKWXK........', '........KeyyyyyyyyXK........', '........KeyyyyyyyyXK........', '........KeyKKKKKKyXK........', '........KXyyWKWKyyXK........', '.........KXyyyyyyXK.........', '.........KKXXXXXXKK.........', '...........KKKKKK...........', '............................'],
    spore_hurt: ['............................', '........KKKKKKKKKKKK........', '...Y..KKlllllWWWWllrKK......', '..YWYKllRRRRRWWWWRRRlrKK.Y..', '...YlWWWWRRRRWWWWRRRRRlrYWY.', '..KlRWWWWRRRRWWWWRRRRRRRrY..', '..KlRWWWWRRRRRRRRRRRRRRRrK..', '.KlRRWWWWRRRRRRRRRRRWWRRRrK.', '.KlRRRRRRRRRRRRRRRRWWWWRRrK.', '.KlRRRRRRRRRRRRRRRRWWWWRRrK.', '.KrRRRRRRRWWRRRRRRRRWWRRRrK.', '..KlRRRRRRWWRRRRRRRRRRRRrK..', '..KlRRRRRRRRRRRRRRRRRRRRrK..', '..KlRRRRRRRRRRRRRRRRRRRRrK..', '..KrrrrrrrrrrrrrrrrrrrrrrK..', '..KKKKKKKKKKKKKKKKKKKKKKKK..', '....K..K.KeyyyyyyXK.K..K....', '....K..KKeKyyyyyyKXKK..K....', '....G..GKeyKyyyyKyXKG..G....', '........KeKyyyyyyKXK........', '........KeyyyyyyyyXK........', '........KeyyyyyyyyXK........', '........KeyyKKKKyyXK........', '........KXyyKppKyyXK........', '.........KXyKKKKyXK.........', '.........KKXXXXXXKK.........', '...........KKKKKK...........', '............................'],
    spore_down: ['............................', '............................', '.................KKKK.......', '............KKKKKsSSSKK.....', '............KsSSSssssSSK....', '.........SKKKssssssssssSK...', '............KssssssswwwwK...', '............KssssssswwwwSK..', '.........SKKKssssssswwwwSK..', '....KKKKKKK.KssssssswwwwsSK.', '..KKSwwwwwwKKssssssssssssSK.', '..KSwwwwKwKwKssswwsssssssSK.', '.KSwwwwwwKwwKssswwsssssssSK.', '.KSKKKwwKwKwKssssssssssssSK.', '.KSKSKwwwwwwKssssssssswwwwK.', '.KSKSKwwwwwwKssssssssswwwwK.', '.KSKKKwwKwKwKssssssssswwwwK.', '.KSwwwwwwKwwKssssssssswwwwK.', '..KSwwwwKwKSKssssssssssssSK.', '..KKSSSSSSSKKssssssssssssSK.', '....KKKKKKK.KssssswwssssssK.', '.........SKKKsssswwwwsssSK..', '............KsssswwwwssssK..', '............KssssswwsssSK...', '.........SKKKsssssssssssK...', '............KssssssssssK....', '............KKKKKssssKK.....', '.................KKKK.......'],
    hydra: ['............KKKK............', '..........KKYVYqKK..........', '...KKK....KVKPKPqK....KKK...', '.KKVVqKK..KVPPPPqK..KKVVqKK.', '.KYPYPqK..KqKWKPqK..KYPYPqK.', 'KVKPKPPqK.KKqqqqKK.KVKPKPPqK', 'KqPPPPPqK...KKKKK..KqPPPPPqK', '.KKWKPqK.....KVqK...KKWKPqK.', '.KKqqqKK.....KLqK...KKqqqKK.', '...KKKK......KVqK.....KKKK..', '.L.KVVqK.....KVqK....KVVqKL.', '..LKVPqK.....KVqK....KVPqL..', '...KVPPqK....KVqK....KVPqK..', '...KqPPqK....KVqK...KVPPqK..', '....KVPPqK...KVqK...KVPqK...', '....KqPPqK...KVqK...KVPqK...', '.....KVPPqK..KVqK..KVPqK....', '.....KqPPqKKKKVqKKKKVPqK....', '......KVPPqKVKVqKVKVPPqK....', '....KKKqPPqKPKVqKPKVPqKK....', '...KVVPKVPqKPKVqKPKVPqKqK...', '...KVPPKqqqKPKqqKPqqqqKqK...', '...KVPPPKKKKPKKKKPKKKKPqK...', '...KqqPPPPPPPqPPPPPPqPqqK...', '....KKqqPPPqPPPPPPPPqqKK....', '......KKqqqqqqqqqqqqKK......', '........KKKKKKKKKKKK........', '............................'],
    hydra_hurt: ['.........Y..KKKK....Y.......', '........YWYKKVKqKK.YWY......', '...KKK...YKVKPKPqK..Y.KKK...', '.KKVVqKK..KVPPPPqK..KKVVqKK.', '.KKPKPqK..KqKpKPqK..KKPKPqK.', 'KVKPKPPqK.KKqqqqKK.KVKPKPPqK', 'KqPPPPPqK...KKKKK..KqPPPPPqK', '.KKpKPqK.....KVqK...KKpKPqK.', '.KKqqqKK.....KLqK...KKqqqKK.', '...KKKK......KVqK.....KKKK..', '.L.KVVqK.....KVqK....KVVqKL.', '..LKVPqK.....KVqK....KVPqL..', '...KVPPqK....KVqK....KVPqK..', '...KqPPqK....KVqK...KVPPqK..', '....KVPPqK...KVqK...KVPqK...', '....KqPPqK...KVqK...KVPqK...', '.....KVPPqK..KVqK..KVPqK....', '.....KqPPqKKKKVqKKKKVPqK....', '......KVPPqKVKVqKVKVPPqK....', '....KKKqPPqKPKVqKPKVPqKK....', '...KVVPKVPqKPKVqKPKVPqKqK...', '...KVPPKqqqKPKqqKPqqqqKqK...', '...KVPPPKKKKPKKKKPKKKKPqK...', '...KqqPPPPPPPqPPPPPPqPqqK...', '....KKqqPPPqPPPPPPPPqqKK....', '......KKqqqqqqqqqqqqKK......', '........KKKKKKKKKKKK........', '............................'],
    hydra_down: ['.....................KK.....', '.................w.KKswKK...', '................w..KKsKKK...', '....KKKK......KKKKKsSssswK..', '...KswwwK...KKswwwKsKsKKwK..', '...KssswK.KKswssswKssssssK..', '..KsssssKKswssssssKKssssK...', '..KsssKKswssssssKK.KKssKK...', '.KsssKswssssssKK.....KK.....', '.KsssKssssssKK..............', '.KsssKssssKK..........KKKKK.', '.KsssKKKKKK...........KswwK.', '.KssssssswK..........KsKsKKK', '.KsssKKKKKKKKKKKKKKKKKsSsswK', '.KsssKswwwwwwwwwwwwwwKsKsKKK', '.KsssKsssssssssssssssKsssssK', '.KsssKKKKKKKKKKKKKKKKKKsssK.', '.KssssssswK...........KKKKK.', '.KsssKsKKKK.................', '.KsssKswwwKK.........KK.....', '..KssKsssswwKKK....KKswKK...', '..KssKsssssswwwKKK.KKsKKK...', '...KssKKKsssssswwwKsSssswK..', '...KssssKKKKssssswKsKsKKwK..', '....KKKK....KKssssKssssssK..', '..............KKwKKKssssK...', '.................w.KKssKK...', '.....................KK.....'],
    dragon: ['........K.............K.........', '.........K..........KK..........', '.........KKK.......KXK..........', 'K........KXK.KKKKKKKXK........K.', 'Kr........KKKlllllrKK........Kr.', 'Krr.......KKKKRRRRKKKK......Kr..', '.Krr......KYYYRRRRYYYK.....Krr..', '.Klrr....KlYKYRRRRYKYrK...KrrK..', '.KlRrK...KlYYYRRRRYYYrK..KlrrK..', '.KlRRrK..KlRRKKKKKKRRrK.KlrRrK..', '.KlRRrrK.KrRKlllllrKRrKKlrrRrK..', 'KlRRRRrrK.KKlKRRRRKrKKKlrrRRRrK.', 'KrrRRRRrK.KKlRRRRRRrKKKlrRRRRrr.', 'KrrrrRRrr..KKWKWKWKWK.KrRRRrrrK.', '.KrRRrrrK..KKKKKKKKKK.KrrrrRrK..', '..KlRRrrr.KlRKKKKKKRrK.rrRRrK...', '..KlRRrK.KlRRRRRRRRRRrKKrRRrK...', '..KrrrKrrKlRRYYYYYYRRrKrrrrrK...', '.KrKrrr.KlRRRYYYYYYRRRrK.rrrrK..', '.Krr....KlRRYFFFFFFYRRrK....rr..', '........KlRRYYYYYYYYRRrK......K.', '........KlRYYYYYYYYYYRrK....KKK.', '........KlRYYFFFFFFYYRrK...KrK..', '........KrRYYYYYYYYYYRrKKKKrKK..', '.........KlRYYYYYYYYRrKrKKKK....', '.........KrRYFFFFFFYRrKK........', '........KKKKKKYYYYKKKKKK........', '........KlllrKYYYYKlllrK........', '........KlRRrKKKKKKlRRrK........', '........KrrrrK....KrrrrK........', '........KWKWKW....KWKWKW........', '................................'],
    dragonzz: ['................................', '................................', '................................', '................................', '................................', '................................', '................................', '................................', '.................KK....K........', '................KlrK..KK........', '..K........K....KrrrKKrr........', '...K......KK...KlrRRllrrK.......', '...KKK....KKKKKlRrRRRrRrK.......', '...KXKKKKKKKllKlrRRRrRRRrKK.....', '...KKllllrKKRKlRrRRrRRRRrrr.....', '..KllRRRRRlrKlRrRRrRRRRrrr......', '..KlRRRRRRRrKrRrRrRRRrrrKK......', '.KlKKKKRRKKKrKrrrRRrrrrrKrK...K.', '.KKKKKKKRRRRrKrrrrrrKKKKRrK..KK.', '.KlllllrKRRRrKKKrrKRRRRRRrK.KK..', 'KlRRRRRRrKRRrKRRRRRRRRRRRrKKrK..', 'KlKRRKRRrKRrrRRRRRRRRRRRrKKrKK..', 'KlRRRRRRrKrrKRRrRRRRRRRrrKKK....', 'KrKKKKKKrKKKRRRRRRRrRRrrK.......', '.KrrrrrrKKKKrrrrrrrrrrKK........', '..KKKKKKKKKKKKKKKKKKKKKKKKKKK...', '..KeeeeeeeeWeeeeeeeeeeeWeeeAK...', '..KeYYYYYYYYYYYYYYYYYYYYYYYYAK..', '.KeWYYYYYYYYYYWYYYYYYYYYYYWYAK..', '.KAAAAAAWAAAAAAAAAAAWAAAAAAAAK..', 'KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.', '................................'],
    gate: ['....KKKKKKKK....', '...KUUUUUUUUK...', '..KUZZZZZZZZUK..', '..KUZKKKKKKZUK..', '..KUZKCCCCKZUK..', '..KUZKCWWCKZUK..', '..KUZKCCCCKZUK..', '..KUZKCCCCKZUK..', '..KUZKKKKKKZUK..', '.KKUUUUUUUUUUKK.', '.KUUUUUUUUUUUUK.'],

    /* the Professor's map/story sprite is an image file in IMG below */
    crumbs: ['............', '............', '............', '............', '...F........', '.......Q....', '..I.........', '.....F...Y..', '.Q......F...', '....Q.......', '............', '............'],
    superbug: ['..............K.............', '..............K.............', '..............K.............', '.............KK.............', '..........KKKLgKKK..........', '...g....KKLLLGGLLgKK....g...', '....K..KLhhGGGGGGGLgK..K....', '.....K.KhGGGGGGGGGGgK.K.....', '......KLGGGGGGGGGGGGgK......', '......KLKKGGGGGGGGKKgK......', '......KLGGKKGGGKKGGGgK......', '.....KLGGWWWGGGWWWGGGgK.....', '.....KLGGWKKGGGKKWGGGgK.....', '.gKK.KLGGWKKGGGKKWGGGgK.KKg.', '...KKKLGGGGGGGGGGGGGGgKKK...', '.....KLgGGGGGGGGGGGGGgK.....', '.....KgGGGGGGGGGGGGGggK.....', '......KLGGKKKKKKKKGGgK......', '......KLGGKWKWKWKKGGgK......', '......KggGGKKKKKKGGGgK......', '......KKLGGGGGGGGGGgKK......', '.....K.KggGGgGGGGGggK.K.....', '....K...KKgggGGgggKK...K....', '...g......KKKggKKK......g...', '.............KK.............', '..............K.............', '..............K.............', '..............K.............'],
    superbug_hurt: ['...Y..........K.........Y...', '..YWY.........K........YWY..', '...Y..........K.........Y...', '.............KK.............', '..........KKKLgKKK..........', '...g....KKLLLGGLLgKK....g...', '....K..KLhhGGGGGGGLgK..K....', '.....K.KhGGGGGGGGGGgK.K.....', '......KLGGGGGGGGGGGGgK......', '......KLGGGGGGGGGGGGgK......', '......KLGGGGGGGGGGGGgK......', '.....KLGGKGGGGGGGKGGGgK.....', '.....KLGGGKGGGGGKGGGGgK.....', '.gKK.KLGGKGGGGGGGKGGGgK.KKg.', '...KKKLGGGGGGGGGGGGGGgKKK...', '.....KLgGGGGGGGGGGGGGgK.....', '.....KgGGGGGGGGGGGGGggK.....', '......KLGGGKKKKKKGGGgK......', '......KLGGGKppppKGGGgK......', '......KggGGKKKKKKGGGgK......', '......KKLGGGGGGGGGGgKK......', '.....K.KggGGgGGGGGggK.K.....', '....K...KKgggGGgggKK...K....', '...g......KKKggKKK......g...', '.............KK.............', '..............K.............', '..............K.............', '..............K.............'],
    superbug_down: ['............................', '............................', '..............s.............', '..............K.............', '....s........KK.......s.....', '.....K.......K.......K......', '......K....KKKKKK...K.......', '.......KKKKswwwwwKKK........', '......KKswwSsSSSSwwwKK......', '.....KswsSSSSSSSSSSSwwK.....', '.....KsSSSSSSSKSKSSSSwK.....', '....KsSSSSSSSSSKSSSSSwwK....', '....KsSSKKKSSSKSKSSSSSwK....', '....KssSKSKSSSSSSSSSSSwK....', '...KsSSSKSKSSSSSSSSSSSSwK...', 'KKKKsSSSKSKSSSSSSSSSSSSsKKKK', '....KsSSKSKSSSKSKSSSSSwK....', '....KsSSKKKSSSSKSSSSSSwK....', '....KsSSSSSSSSKSKSSSSSsK....', '.....KsSSSSSSSSSSSSSSwK.....', '.....KssSSSSSSSSSSSSssK.....', '......KKssssSSSSSsssKK......', '.......KKKKssssssKKK........', '......K....KKKKKK...K.......', '.....K.......K.......K......', '....s........KK.......s.....', '..............K.............', '..............s.............'],
    /* the starter boss (17 Nov 2026): the Crumb Goblin, 28×28 */
    goblin: ['............................', '............................', '............................', '....................K.K.KK..', '...................KK.K.KKK.', '...................Kw.w.wsK.', 'K..........KKKKK...Kw.S.SsK.', '.KK......KKLLLLgKK.KwSSSSsK.', '.KgKKK..KLLGGGGGLgKKssssssK.', '..KLLgKKLGGGGGGGGGgKKKKKKKK.', '..KgGGKLGWWWGGGWWWGgKKwsK...', '...KgGKLGWKKGGGKKWGgKKwsK...', '....KgKLGWKKGGGKKWGgKKwsK...', '.....KKLGGGGGggGGGGgKKwsK...', '......KLGGGGGGGGGGGgKKwsK...', '......KgGGGGGGGGGGGgKKwsK...', '.......KgGKWKWKWKGgK.KwsK...', '........KggKKKKKggK..KwsK...', '......KKKKKgggggKKK..KwsK...', '....KKXXKKKKKKKKqKK..KwsK...', '....KyBpBKKqqqqqqqKK.KwsK...', '...KXBBByBKKqqqqqqKK.KwsK...', '...KKpBBBBKKqqqqqqKK.KwsK...', '....KKyBByKqqqqqqqKK.KwsK...', '....KKKKKKKqqqqqqqKK.KwsK...', '......KKKKKKKqqKKKK..KwsK...', '.........KggKKKKggK..KssK...', '.........KKKKKKKKKK..KKKK...'],
    goblin_hurt: ['............................', '........................Y...', '...Y...................YWY..', '..YWY...............K.K.YK..', '...Y...............KK.K.KKK.', '...................Kw.w.wsK.', 'K..........KKKKK...Kw.S.SsK.', '.KK......KKLLLLgKK.KwSSSSsK.', '.KgKKK..KLLGGGGGLgKKssssssK.', '..KLLgKKLGGGGGGGGGgKKKKKKKK.', '..KgGGKLGKGGGGGGGKGgKKwsK...', '...KgGKLGGKGGGGGKGGgKKwsK...', '....KgKLGKGGGGGGGKGgKKwsK...', '.....KKLGGGGGggGGGGgKKwsK...', '......KLGGGGGGGGGGGgKKwsK...', '......KgGGGGGGGGGGGgKKwsK...', '.......KgGGKKKKKGGgK.KwsK...', '........KggKpppKggK..KwsK...', '......KKKKKgggggKKK..KwsK...', '....KKXXKKKKKKKKqKK..KwsK...', '....KyBpBKKqqqqqqqKK.KwsK...', '...KXBBByBKKqqqqqqKK.KwsK...', '...KKpBBBBKKqqqqqqKK.KwsK...', '....KKyBByKqqqqqqqKK.KwsK...', '....KKKKKKKqqqqqqqKK.KwsK...', '......KKKKKKKqqKKKK..KwsK...', '.........KggKKKKggK..KssK...', '.........KKKKKKKKKK..KKKK...'],
    goblin_down: ['............................', '.....................K......', '...................KK.......', '.................KKsK.......', '.....KK.........KswK........', '...KKKSKK......KsSwK........', '...KKSswK.....KsSSsK........', '..KKwsssSK..KKKKKKK.........', '..KKsssSSK.KswwwwwK.........', '..KKsswsKKKsSSSSSSwK........', 'KKKKwssKKKsSSSSKSKSwK.......', 'KsKKKKKKKKsSSSSSKSSwK.......', 'KsKssKKsKsKKSSSKSKSSwK......', 'KKKsssssKsSKSSSSSSSSwK......', 'KKssssssKsSKSSsSSSSSwK......', 'KKssssssKsSKSSsSSSSSwK......', 'KKKsssssKsKKSSSKSKSSsK......', 'KsKssssssKsSSSSSKSSwK.......', 'KsKsssssKKsSSSSKSKSsK.......', 'KKKKKKKKKKKsSSSSSSsK........', '...KKKKK...KssssssKKKKKK....', '............KKKKKKKswwwKK...', 'KKKKKKKKKKKKKKKKKKKsS.......', 'KswwwwwwwwwwwwwwwwKsSSwKK...', 'KsssssssssssssssssKsS.......', 'KKKKKKKKKKKKKKKKKKKsSSwKK...', '..................KssssKK...', '..................KKKKKK....'],
    /* the Underworld (17 Nov 2026): its boss, 28×28 like the others */
    magmaw: ['............................', '............................', '............................', '............................', '.....KK.............K.......', '.....KK............KKK......', '.....KKK..KKKKKKKK.KKK......', '....KKKKKKSSSOSSSDKKKK......', '....KKKKSSssssFsssSDKKK.....', '.....KSSssssssOsssssSDK.....', '....KSOsssssssssssssOsDK....', '...KSssFssssssssssssFssDK...', '...KSssOWWWsssssWWWOsssDK...', '..KSssssWOOsssssOOWsssssDK..', '..KSssssWOOsssssOOWsssssDK..', '..KSssssssssssssssssssssDK..', '..KSssssssssssssssssssssDK..', '..KSssssssKKKKKKKsssssssDK..', '..KKsssssKWOWOWOWKssssssKK..', '.KwsKsssKOOFFFFFOOKssssKwsK.', 'KwSSOKssKOFFFFFFFOKsssOwSSsK', 'KwSSsFOssKOFFFFFOKsssFKwSSsK', 'KsSSsKsOssKWKWKWKsssOsKsSSsK', '.KssKssssssssssssssssssKssK.', 'K.KKKDDDDDDDDDDDDDDDDDKDKKK.', 'W.WKWKKKKKKKKKKKKKKKKKWKWKW.', 'W.W.W....OF......O....W.W.W.', '..........O..O...FO.........'],
    magmaw_hurt: ['............................', '............................', '............................', '.........................Y..', '..Y..KK.............K...YWY.', '.YWY.KK............KKK...Y..', '..Y..KKK..KKKKKKKK.KKK......', '....KKKKKKSSSOSSSDKKKK......', '....KKKKSSssssFsssSDKKK.....', '.....KSSssssssOsssssSDK.....', '....KSOsssssssssssssOsDK....', '...KSssFssssssssssssFssDK...', '...KSssOKsssssssssKOsssDK...', '..KSssssOKsssssssKssssssDK..', '..KSssssKsssssssssKsssssDK..', '..KSssssssssssssssssssssDK..', '..KSssssssssssssssssssssDK..', '..KSssssssssssssssssssssDK..', '..KKssssssssssssssssssssKK..', '.KwsKssssssKKKKKKssssssKwsK.', 'KwSSOKsssssKOOOOKsssssOwSSsK', 'KwSSsFOssssKKKKKKssssFKwSSsK', 'KsSSsKsOssssssssssssOsKsSSsK', '.KssKssssssssssssssssssKssK.', 'K.KKKDDDDDDDDDDDDDDDDDKDKKK.', 'W.WKWKKKKKKKKKKKKKKKKKWKWKW.', 'W.W.W....OF......O....W.W.W.', '..........O..O...FO.........'],
    magmaw_down: ['.wwK.KKK....................', '....KswwK...................', '.wwKsSSSwKKKKKK.............', '..KKsSSSsKSSSSSKK...........', '.wwKKssSKssssssSSK.KK.......', '..KssKwKsssssssssSKKKKKK....', '..KsssSssssssssssSSKKKKK....', '..KssSsssssssssSwsSKKK......', '..KssssssssssKSKsssSK.......', '.SKsssssssssssKssssSK.......', 'SwKssssssssssKsKssssSK......', '..KsssKKKsssssssssssSK......', '..KsssKSKsssssssssssSK......', 'S.KsssKSKsssssssssssSK......', '..KsssKSKsssssssssSwSK......', '..KsssKSKsssssssssssSK......', '..KsssKKKssssKsKssssSK......', 'wSKsssssssssssKssssssK......', 'S.KssssssssssKsKsssSK.......', '..KssssssssssssSssssKKK.....', '..KssSsssssssssswSSKKKKK....', '..KssswssssssssssssKKKK.....', '.wwKsKKSssssssssssKK........', '..KsKswwKssssssssK..........', '.wwKsSSSwKsssssKK...........', '..KKsSSSsKKKKKK.............', '.wwKKsssK...................', '.....KKK....................'],
    rustwyrm: ['............................', '....................K...K...', '.................KKKKKKKK...', '................KFFFFFBKK...', '...............KKKKOOOOBK...', '..............KKOWWWOOOOBK..', '............KKKKOKKWOOOOBK..', '............KBBKOKKWOOOOBK..', '.............KKKOOOOOOOOBK..', '...............KBOOOOOOOOBKK', '............KWKWKBBBBBBOOOBK', '.K...............KKKKUKBOOBK', 'KBK....................KFOBK', '.KBK...................KFOBK', '.KBK.....KKKKKKKKKK...BFOOBK', '.KBBK.KKKFFFFFFFFFBKKKKFOOBK', '..KFBKFFFOOOOOOOOOOFFBKFOOBK', '..KBKFOOOOOOOOOOOOOOOOKBOOBK', '...KFOOOUOOOOOOOOBOOOOKFOOBK', '...KFOOBOOOOOOOOOOUOOOKFOBK.', '...KFOBBBOOOOOOOOBBOOOKFOBK.', '...KBOOOBBBBBBBBBBOOBOKFOBK.', '...KKBOOOOOUOOOOOOOOOOKBBBK.', '.....KBBBBOOOOOOOOOBBBKKKKK.', '......KKKBBBBBBBBBBKKK......', '.........KKKKKKKKKK.........', '............................', '............................'],
    rustwyrm_hurt: ['............................', '....................K...K...', '........Y........KKKKKKKK...', '.......YWY......KFFFFFBKK...', '........Y......KFOOOOOOBK...', '..............KKOOOKOOOOBK..', '............KKKKOOKOOOOOBKY.', '............KBBKOOOKOOOOBYWY', '.............KKKOOOOOOOOBKY.', '...............KBOOOOOOOOBKK', '............KKKKKBBBBBBOOOBK', '.K..........KppK.KKKKUKBOOBK', 'KBK....................KFOBK', '.KBK...................KFOBK', '.KBK.....KKKKKKKKKK...BFOOBK', '.KBBK.KKKFFFFFFFFFBKKKKFOOBK', '..KFBKFFFOOOOOOOOOOFFBKFOOBK', '..KBKFOOOOOOOOOOOOOOOOKBOOBK', '...KFOOOUOOOOOOOOBOOOOKFOOBK', '...KFOOBOOOOOOOOOOUOOOKFOBK.', '...KFOBBBOOOOOOOOBBOOOKFOBK.', '...KBOOOBBBBBBBBBBOOBOKFOBK.', '...KKBOOOOOUOOOOOOOOOOKBBBK.', '.....KBBBBOOOOOOOOOBBBKKKKK.', '......KKKBBBBBBBBBBKKK......', '.........KKKKKKKKKK.........', '............................', '............................'],
    rustwyrm_down: ['...............K............', '............KKKsK...........', '..........KKsssK............', '.....KKKKKswsKK.............', '.....KswwwKsK...............', '....KsSSSSwK................', '...KsSSsSSSwK...............', '...KsSSssSSwK...............', '...KsSssSsSwK...............', '..KssSsSSSSSwK..............', '..KsSSsSSSSSwK..............', '..KsSssSSSSSwK..............', '..KsSSsSSSSSwK..KK..KK......', '..KsSSsSSSSSwK..SK.KsK......', '..KsSSsSSSSSwK..SK.KsKK.....', '..KsSSsSSSSSwK..KKKKKKKK....', '..KsSSsSSSSSwK...KsSSSSwK...', '..KsSSssSsSSwK..KsSSKSKSwK..', '..KsSSSssSSSsK..KsSSSKSSwK..', '...KsSSSSSSwK...KsSSKSKSwK..', '...KsSsSSSSwK...KsSSSSSSwKK.', '...KsSSSSSSsK...ssSSSSSSwK..', '....KKKKKKKKKs..KsSSSSSSsK..', '....KswwwwswwwKKsSSSSSSsKK..', '....KsSSSSSSSSwwSSSssssKKKK.', '....KssssSSSSSSSSSsKKKK.....', '....KKKKKsssssssssK.........', '.........KKKKKKKKKK.........'],
    halflife: ['............................', '...........KKKKKK...........', '........KKKhhhLWLKKK........', '.......KhhhLLhhhhWWLK.......', '......KhLLLLLLLhhhhhLK......', '.....KhLLLLLLhhhhhhhhLK...h.', '....KhLLLLLLLLLhhhhhhhLK....', '....KhLLLLLLLhhhhhhhhhLK.h..', '...KhLLKKKKLLLLhKKKKhhhLK...', '...KhLLKYYKLLhhhKYYKhhhLK..h', '...KhLLKYKKLLLLhKYKKhhhLK...', '...KhLLLKKLLLhhhhKKhhhhLK...', '...KhLLLLLLLLLLhhhhhhhhLK.h.', '...KhLLLLLLLLhhhhhhhhhhLK...', '...KhLLLLLLLLKKhhhhhhhhLK...', '...KhLLLLLLKKKKKKhhhhhWLK...', '...KhLLLLLLKKKKKKhhhhWhLK...', '...KhLLLLLLKKKKKKhhhhhhLK...', '...KhLLLLLLKKKKKKhhhhhhLK...', '...KhLLLLLLLLKKhhhhhWhhLK...', '...KhLLLLLLLLLLhhhhhhhhWK...', '...KhLLLLLLLLhhhhhhhhhhLK...', '...KhLGGGGLLGGLLhhLLLLhLK...', '...KGGKKKKGGKhKKLLKKKKLLK...', '....KK....KK....KK....KK....', '....KK....KK....KK....KK....', '............................', '............................'],
    halflife_hurt: ['........................Y...', '...Y.......KKKKKK......YWY..', '..YWY...KKKhhhLWLKKK....Y...', '...Y...KhhhLLhhhhWWLK.......', '......KhLLLLLLLhhhhhLK......', '.....KhLLLLLLhhhhhhhhLK...h.', '....KhLLLLLLLLLhhhhhhhLK....', '....KhLLLLLLLhhhhhhhhhLK.h..', '...KhLLLLLLLLLLhhhhhhhhLK...', '...KhLLKLLKLLhhhKhhKhhhLK..h', '...KhLLLKKLLLLLhhKKhhhhLK...', '...KhLLLLLLLLhhhhhhhhhhLK...', '...KhLLLLLLLLLLhhhhhhhhLK.h.', '...KhLLLLLLLLhhhhhhhhhhLK...', '...KhLLLLLLLKKKKhhhhhhhLK...', '...KhLLLLLLKKKKKKhhhhhWLK...', '...KhLLLLLLKKKKKKhhhhWhLK...', '...KhLLLLLLKKKKKKhhhhhhLK...', '...KhLLLLLLKKKKKKhhhhhhLK...', '...KhLLLLLLLKKKKhhhhWhhLK...', '...KhLLLLLLLLLLhhhhhhhhWK...', '...KhLLLLLLLLhhhhhhhhhhLK...', '...KhLGGGGLLGGLLhhLLLLhLK...', '...KGGKKKKGGKhKKLLKKKKLLK...', '....KK....KK....KK....KK....', '....KK....KK....KK....KK....', '............................', '............................'],
    halflife_down: ['............................', '............................', '............................', '....KKKKKKKKKKKKKKKK........', '..KKSwwwwwwwwwwwwwwwKK......', '..KKSwwwwwwwwwwwwwwwwwK.....', '....KSwwwwwwwwwwwwwwwwwK....', '....KSwwwwwwwwwwwKKKwwwwK...', '....KSwwwwwwwwwwKKKKwwwwwK..', '....KSwwwwwwwwwwKKKKwwwwwK..', '..KKSwwwwwwwwwwwwKKKwwwwwK..', '..KKSwwwwKKKKwwwwwwwwwwwwwK.', '....KSwwKKKKKKwwwwwwwwwwwwK.', '....wSwwKKKKKKwwwwwwwwwwwwK.', '....KwwwKKKKKKwwwwwwwwwwwwK.', '....KwwwKKKKKKwwwwwwwwwwwwK.', '..KKwwwwwKKKKwwwwKKKwwwwwwK.', '..KKwwwwwwwwwwwwKKKKwwwwwK..', '....KwwwwwwwwwwwKKKKwwwwwK..', '....KwwwwwwwwwwwwKKKwwwwwK..', '....KwwwwwwwwwwwwwwwwwwwK...', '....KwwwwwwwwwwwwwwwwwwK....', '..KKwwwwwwwwwwwwwwwwwwK.....', '..KKwwwwwwwwwwwwwwwwKK......', '....KKKKKKKKKKKKKKKK........', '....................w.......', '...............w......w.....', '..................w.........'],
    /* the Underworld rebuild (12 Dec 2026): the Crude Kraken (28×28, 3 frames), 3 blast doors and 3 landmarks (24×24), pipework decor (12×12) */
    kraken: ['............................', '..............K.............', '..........KKKKqKKKK.........', '.........KqqqqPqqqqK........', '........KqVVVPPPPCqqK.......', '.......KqVVVVVPPPPCPqK......', '......KqqPVVVPPPPPPYqqK.....', '......KqPCPPPPPPPPPPPqK.....', '.....KqqPPPPPPPPPPPPpqqK....', '.....KqqPPPPPPPPPPPPPqqK....', '.....KqqqqqqqqqqqqqqqqqK....', '.....KqqqqWYYqqqWYYqqqqK....', '.....KqqqYYKYYqYYKYYqqqK....', '......KqqqYKYqqqYKYqqqdK....', '.....KdqqqqqKqqqKqqqqqdK....', '.....KdKqqqqqKKKqqqqqKK.....', '......K.KqqqqqqqqqqqKK......', '......KKqqqqqqqqqqqKqqKK....', '.....KqqqqqqKKdKKKqqqqqqK...', '....KqqqqKqqKqdqqKqqqqqqqK..', '...KqqqKKqqqKqqqqKKqqKKqqqK.', '...KqqK.KqqKKqqqqqKqqqKKqqK.', '..KqqqKKqqqKKqqKqqKKqqKKqqqK', '..KqqK.KqqK.KVqKVqKKqqqKKqqK', '.KqqqKKVqqK.KqqKqqK.KVqKKqqq', '.KVqKKKqqqKKqqqKqqqKKqqKKKVq', '.KqqqqKKqqKKqqK.KqqKqqqKqqqq', '.dKqqqKKqqKKqqKPKqqKqqKKqqqK'],
    kraken_hurt: ['............................', '..............K.............', '...Y......KKKKqKKKK.........', '..Y......KqqqqPqqqqK....Y...', '........KqVVVPPPPCqqK....O..', '.......KqVVVVVPPPPCPqK......', '......KqqPVVVPPPPPPYqqK.....', '....W.KqPCPPPPPPPPPPPqK.....', '.....KqqPPPPPPPPPPPPpqqW....', '.....KqqPPPPPPPPPPPPPqqK....', '.....KqqqqqqqqqqqqqqqqqK....', '.....KqqqKqqqKqKqqqKqqqK..Y.', '.O...KqqqqKKKqqqKKKqqqqK....', '......KqqqqqqqqqqqqqqqdK....', '.....KdqqqqqKqqqKqqqqqdK....', '.....KdKqqqqqKKKqqqqqKK.....', '......K.KqqqqqqqqqqqKK......', '......KKqqqqqqqqqqqKqqKK....', '.....KqqqqqqKKdKKKqqqqqqK...', '....KqqqqKqqKqdqqKqqqqqqqK..', '...KqqqKKqqqKqqqqKKqqKKqqqK.', '...KqqK.KqqKKqqqqqKqqqKKqqK.', '..KqqqKKqqqKKqqKqqKKqqKKqqqK', '..KqqK.KqqK.KVqKVqKKqqqKKqqK', '.KqqqKKVqqK.KqqKqqK.KVqKKqqq', '.KVqKKKqqqKKqqqKqqqKKqqKKKVq', '.KqqqqKKqqKKqqK.KqqKqqqKqqqq', '.dKqqqKKqqKKqqKPKqqKqqKKqqqK'],
    kraken_down: ['............................', '............................', '............................', '............................', '............................', '............................', '............................', '............................', '............................', '............................', '............................', '............................', '............................', '............w.K.............', '.........KKKKKsKKKKK...w....', '....w..KKsssssSsssssKK......', '......KssSSSSSSSSSSSssK.....', '..KK.KssSSSSSSSSSSSSSssK.KK.', '.KssKKsSSKSKSSSSSKSKSSsKKssK', '.KssKsssssKsssssssKsssssKsss', 'KsssKKsssKsKsssssKsKsssK.Kss', 'KsssKKsssssssssssssssssKKsss', '.KsssddssssssKKKssssssddsssK', '.KdssddsssssssssssssssddssdK', 'Kdddddsssdddddsdddddsssddddd', '.KdddsssdddddddddddddsssdddK', '..KKKssdddddddddddddddssKKK.', '.....KKKKKKKKKdKKKKKKKKK....'],
    blastdoor: ['.KKKKKKKKKKKKKKKKKKKKKK.', 'KUUUUUUUUUUOOUUUUUUUUUUK', 'KZUUUUZUUUUZUUUUZUUUUZUK', 'KUUUUUUUUUUUDUUUUUUUUUUK', 'KUUUUUUUDDDDKDDDDUUUUUUK', 'KUUUUUUDDDDSSSDDDDUUUUUK', 'KZUUUUKDDSSSSSSSDDKUUZUK', 'KUUUUDDSSSSSsSSSSSDDUUUK', 'KUUUDDDSSssswsssSSDDDUUK', 'KUUUDDSSswsswsswsSSDDUUK', 'KZUUDDSSsswswswssSSDDZUK', 'KUUUDSSSssswYwsssSSSDUUK', 'KUUDKSSswwwYYYwwwsSSKDUK', 'KUUUDSSSssswYwsssSSSDUUK', 'KZUUDDSSsswswswssSSDDZUK', 'KUUUDDSSswsswsswsSSDDUUK', 'KUUUDDDSSssswsssSSDDDUUK', 'KUUUUDDSSSSSsSSSSSDDUUUK', 'KZUUUUKDDSSSSSSSDDKUUZUK', 'KUUUUUUDDDDSSSDDDDUUUUUK', 'KUUUUUUUDDDDKDDDDUUUUUUK', 'KUUUUUUUUUUUDUUUUUUUUUUK', '.KYYKKYYKKYYKKYYKKYYKKYK', '..KK..KK..KK..KK..KK..K.'],
    fossilskel: ['........................', '........................', '........................', '............K...........', '.......KKKKKUKKKKK......', '......KUUUUUUUUUUUK.....', '....KKUUUUUUUUUUUUUKK...', '...KUUUUZUUZUUZUUUUUUK..', '..KUUUUZUUZUUZUUUUUUUUK.', '..KUUUZUUZUUZUUZUUUUUUK.', '.KUUUZUUZUeeeeeUUUUUUUUK', '.KUUZUUZeeeUeZeeeUUUUUUK', '.KUUUUeeeUeUeUeUeeeUUUUK', 'KUUUUeUUeeUeUeUUeUUeUUUU', '.KUUUeUeUeUeUeUeUUUeUUUK', '.KUUeUUeUUeUeUeeUUUUeUUK', '.KeeeeeUeeeUeUeeeUUUeUUK', '.KeeKeeUeeUUUUUeeUUUUeK.', '.KeeeeeUUeUUUUUUeUUUUeK.', '.KeeeUUUeUUUUUUUeUUUUeK.', '..KKKKUUeUUUUUUUeUUKeK..', '......KUUUUUUUUUUUK.K...', '.......KKKKKUKKKKK......', '............K...........'],
    crystalarch: ['........................', '............K...........', '...........KWKK.........', '.........KKCCCCKK.......', '........KCCCWCCCCK......', '.......KCCWWKWWCCCK.....', '......KCWWKK.KKWWCK.....', '.....KCCCCK...KCCCCK....', '.....KcCCK....KccCCK....', '....KKCCCK....KCCCK.....', '...KWKCCCK.....KCCCK....', '....KCCCK......KCCCK....', '....KcccK......KcccWK...', '....KCCCK......KCCCK....', '....KCCCK.......KCCCK...', '..KKCCCK........KCCCKK..', '.KbKcccK..K.....KcccKbK.', '.KbKCCCK.KVK..K.KCCCKbK.', '.KbKCCCK.KVK.KCK.KCCCKbK', 'KbKCCCK..KVK.KCK.KCCCKbK', 'KbKcccKKKKVKKCKKKKcccKbK', '.KssssssssssssssssssssK.', '.KssssssssssssssssssssK.', '..KKKKKKKKKKKKKKKKKKKK..'],
    ventpipe: ['........................', '........................', '................www...w.', '...............wwwwwW...', '................wwwWWWW.', '..................WWWWW.', '..................WWWWW.', '............KK......W...', '.....KKKKKKKXXKKKKK.....', '....KAAAAAAAAXAAAAEK....', '....KAFFFFFFFXFFFEEEK...', '....KAFAAAAAAXAAEEYEEK..', '...KXAFAAAAXAXAAAEEEK...', '....KAFAAAAAAXAAAAEK....', '....KAFAAAKKXXKKKKK.....', '...KXXXXXXXKKKKKKKK.....', '....KAFAAAKQQQQQQQQK....', '...KXAFAAAKQssssssQK....', '....KAFAAAKQQQQQQQQK....', '...KKAFAAAKKKKKKKKKKK...', '..KUUAAAAAUUUUUUUUUUUK..', '..KUUUUUUUUUUUUUUUUUUK..', '..KUUUUUUUUUUUUUUUUUUK..', '...KKKKKKKKKKKKKKKKKK...'],
    pipe: ['............', '............', '............', '............', '....K...K...', '.KKKXKKKXKK.', 'KFFFXFFFXFFK', 'KAAAXAAAXAAK', 'KAAAXAAAXAAK', '.KKKXKKKXKK.', '....K...K...', '............'],
    /* 12 Dec 2026, Underworld expansion: the Giant Geode and the Root Tangle (24×24), root decor (12×12), the dungeon skull badge (14×14), Flex Lactic the roaming arm-wrestler (26×28, 2 frames) */
    geode: ['........................', '........................', '........................', '............K...........', '........KKKKsKKKK.......', '......KKsssssssssKK.....', '.....KssssssUssssssK....', '....KsssUUUUUUUUUsssK...', '...KsssUUqqqWqqqUUsssK..', '..KSssUWqqqqVqqqqUUsssK.', '..KssUUVqPPPPPPPWqUUssK.', '.KssUUqqPPPVVVPPVqqUUssK', '.KssUUqPPPVVWVVPPPqUUssK', '.KssUqqPPVVWWWVVPPqqUssK', '.KssUUqPPPVVWVVPPPqUUssK', '.KssUUqqPPPVVVPWPqqUUssK', '..KssUUqqWPPPPPVqqUUssK.', '..KsssUUqVqqPqqqqUUsSsK.', '...KsZsUUqqqqqqqUUsssK..', '....KsssUUUUUUUUUsssK...', '.....KssssssUssssssK....', '......KKsssssssssKK.....', '........KKKKsKKKK.......', '............K...........'],
    rootslm: ['UUUUUUUUUUUUUUUUUUUUUUUU', 'UUUUUUUUUUUUUUUUUUUUUUUU', 'UUUUUNNUUUUNNUUUUUNNUUUU', 'KKKKKNNKKKKNNKKKKKNNKKKK', '....KNNLK.KNNK...KNLK...', '....KNNNK.KNNNK.KNNNK...', '.....KNNK..KNNK.KNNK....', '.....KBNK..KNNK.KNNK....', '.....KNBK..KBNK.KNNNK...', '....KNNNBK.KNBK..KNNK...', '....KNNKKBKNNNBK.KNNNK..', '...KNNNK.KKNNKBK..KNNK..', '...KNNK..KNNNKKBK.KNNK..', '...KNNK..KNNK.KBK.KNNK..', '...KNNK..KGNK..KBKNNNK..', '...KNNNK.KNNNK.KBKNNK...', '....KNNK..KNNKKBBKNNK...', '....KNNK..KNNK.KKKNNK...', '....KNNK..KNNNK..KNNNK..', '....KNNK...KNNK...KNNK..', '...KNNNK..KBBNK...KNNNK.', '...KNNK....KKK.....KNNK.', '..KNNNK...........KBBNK.', '.KBBNK.............KKK..'],
    root: ['.....KNK....', '.....KNK....', '.....KNK....', '.....KNK....', '.....KBK....', '....KNKBK...', '....KNKBK...', '...KNK.KBK..', '...KNK.KBK..', '....KNKKBK..', '....KNK.K...', '.....K......'],
    dskull: ['.....KKKK.....', '...KKEEEEKK...', '..KEEEEEEEEK..', '.KZEEEWWEEEZK.', '.KEZEWWWWEZEK.', 'KEEEWKWWKWEEEK', 'KEEEWWWWWWEEEK', 'KEEEEWWWWEEEEK', 'KEEEZWWWWZEEEK', '.KEZEWKWWEZEK.', '.KZEEEEEEEEZK.', '..KEEEEEEEEK..', '...KKEEEEKK...', '.....KKKK.....'],
    flexer: ['..........................', '..........KKKKKK..........', '.........KNNNNNNK.........', '....K....KNNNNNNK.........', '...KJK..KYYYYYYYYK........', '..KJJJK..KJJJJJJJK.C......', '..KJJJK..KJJJJJJJK........', '.KJJJJK.KJJKJJJKJJK.C.....', '.KJJJJK..KJJJJJJJK........', '.KJJJJK..KJKKKKKWK........', '.KJJJJK...KJJJJJK....KK...', '..KJJJJKKKKKJJJKKK..KJJK..', '.KJJJJJJWWWWWWWWWWKKJJJJK.', '.KJJJJJJRRRRRRRRRRKJJJJJJK', '.KJJJJJJRRRRRRRRRRKJJJJJJK', '..KJJJJKRRRRRRRRRRKJJJJJJK', '...KJJKKRRRRRRRRRRKKJJJJK.', '....KK.KRRRRRRRRRRKKJJJK..', '.......KRRRRRRRRRRKKJJJK..', '.......KRRRRRRRRRRKKJJJKK.', '.......KRRRRRRRRRRSKJJJKSK', '........KdddKKdddKSsssssSK', '........KdddKKdddKSKKKKKSK', '........KdddKKdddKK.....K.', '........KdddKKdddK........', '........KdddKKdddK........', '........KKKK..KKKK........', '..........................'],
    flexer_tired: ['.............ww...........', '......C...KKKKKK..........', '.........KNNNNNNK.........', '....K..C.KNNNNNNK.........', '...KJK..KOOOOOOOOK........', '..KJJJK..KJJJJJJJK.C......', '..KJJJK..KJJJJJJJK........', '.KJJJJK.KJJKJJJKJJK.C.....', '.KJJJJK..KJJJJJJJK........', '.KJJJJK..KJKKKKKJK........', '.KJJJJK...KJJJJJK....CK...', '..KJJJJKKKKKJJJKKK..KJJK..', '.KJJJJJJWWWWWWWWWWKKJJJJK.', '.KJJJJJJDDDDDDDDDDKJJJJJJK', '.KJJJJJJDDDDDDDDDDKJJJJJJK', '..KJJJJKDDDDDDDDDDKJJJJJJK', '...KJJKKDDDDDDDDDDKKJJJJK.', '....KK.KDDDDDDDDDDKKJJJK..', '.......KDDDDDDDDDDKKJJJK..', '.......KDDDDDDDDDDKKJJJKK.', '.......KDDDDDDDDDDSKJJJKSK', '........KdddKKdddKSsssssSK', '........KdddKKdddKSKKKKKSK', '........KdddKKdddKK.....K.', '........KdddKKdddK........', '........KdddKKdddK........', '........KKKK..KKKK........', '..........................'],
    /* 15 Dec 2026: 4-Roamer Cakeland rotation map icons (Dodgy Dave, V.E.N.D.-0, Sergeant Safety — 24×24) */
    dave: ['........................', '.......KKKKKKKKKK.......', '......KPPPPPPPPPPK......', '.....KPPYYYYYYYYPPK.....', '...KKKKKKKKKKKKKKKKKK...', '....KqqqqqqqqqqqqqqK....', '.....KKJJJJJJJJJJKK.....', '......KJJKJKKJJKJK......', '......KJJJJJJJJJJK......', '......KJKKKKKKKKJK......', '.....KKJJJJJJJJJJKK.....', '...KKBBBBKKKKKKKKBBKK...', '..KBBBKLLKBBBBKCCKBBBK..', '..KBBBKGLKBBBBKCWKBBBK..', '..KBBBKGGKBBBBKCCKBBBK..', '..KBBBKKKKBBBBKKKKBBBK..', '..KBBBKPPKBBBBKRRKBBBK..', '..KBBBKVPKBBBBKLRKBBBK..', '..KBBBKKKKBBBBKKKKBBBK..', '...KBBBBBBBBBBBBBBBBK...', '....KBBBBBBKKBBBBBBK....', '.....KddddK..KddddK.....', '.....KKKKKK..KKKKKK.....', '........................'],
    vend0: ['........................', '........KK....KK........', '.......KYYK..KYYK.......', '........KK....KK........', '....KKKKKKKKKKKKKKKK....', '...KXXXXXXXXXXXXXXXXK...', '...KXKKKKKKKKKKKKKKXK...', '...KXKddddddddddddKXK...', '...KXKdCCddKKddCCdKXK...', '...KXKdCWddKKddCWdKXK...', '...KXKddddddddddddKXK...', '...KXKKKKKKKKKKKKKKXK...', '...KXKWWWKKKKKKWWWKXK...', '...KXKWGLWKddKWCCWKXK...', '...KXKWGGWKddKWCCWKXK...', '...KXKKKKKKddKKKKKKXK...', '...KXXXXXXXXXXXXXXXXK...', '...KXKKddddddddddKKXK...', '...KXXXXXXXXXXXXXXXXK...', '....KKKKKKKKKKKKKKKK....', '.....KSSK......KSSK.....', '.....KSSK......KSSK.....', '....KKKKKK....KKKKKK....', '........................'],
    safety: ['........................', '.......KKKKKKKKKK.......', '......KYYYYYYYYYYK......', '.....KYYYWWWWWWYYYK.....', '...KKKKKKKKKKKKKKKKKK...', '.....KKCCKKKKKKCCKK.....', '.....KCWWKJJJJKWWCK.....', '......KKKKJJJJKKKK......', '......KJJKKKKKKJJK......', '.....KKJJJJJJJJJJKK.....', '...KKWWLLLLLLLLLLWWKK...', '..KWWLLYYYYYYYYYYLLWWK..', '..KWWLLKKKKKKKKKKLLWWK..', '..KWWLLYYYYYYYYYYLLWWK..', '..KWWLLLLLLLLLLLLWWKBBK.', '..KWWWLWWWWWWWWWWWKBNBK.', '..KWWWLWWWWWWWWWWWKBWBK.', '..KWWWLWWWWWWWWWWWKBNBK.', '...KWWWWWWWWWWWWWWKBBK..', '....KWWWWWWKKWWWWWWK....', '.....KddddK..KddddK.....', '.....KKKKKK..KKKKKK.....', '........................', '........................'],
    reactor: ['....L..L..L.....', '.....L..L..L....', '...KKKKKKKKKK...', '...KZZZZZZZZK...', '....KZZZKZZK....', '....KZZZKZZK....', '...KZZZZZKZZK...', '..KZZZZZZKZZZK..', '..KZZYYZZZZZZK..', '..KZYKYZZZZZZK..', '.KZZZYZZZZZZZZK.', '.KZZZZZZZZZZZZK.', 'KKKKKKKKKKKKKKKK', 'LL..LLL...LL..LL'],
    germ: ['............', '............', '............', '....KKK.....', '...KGGGK....', '..KGLGGGK...', '..KGGGLGK.K.', '...KGGGK.K..', '....KKKKK...', '............', '............', '............'],
    barrel: ['............', '............', '...KKKKKK...', '...KYYYYK...', '...KYKKYK...', '...KYYKYK...', '...KYKKYK...', '...KYYYYK...', '...KKKKKK...', '..LL....LL..', '............', '............'],
    cog: ['............', '............', '....K..K....', '...KNKKNK...', '..KNNNNNNK..', '...KNKKNK...', '..KNNNNNNK..', '...KNKKNK...', '....K..K....', '............', '............', '............'],
    deadtree: ['............', '.....K......', '..K..K..K...', '...K.K.K....', '....KKK.....', '.....K......', '.....K......', '....KKK.....', '............', '............', '............', '............'],
    /* decoration (outlined in #1b1b1f to match characters & landmarks) */
    tree: ['....KKKK....', '..KKGGGGKK..', '.KGGLLLLGGK.', 'KGGLGGGGGGGK', '.KGGGGGGGGK.', 'KGGLLLLGGGGK', 'KGGGGGGGGggK', '.KKggggggKK.', '....KBBK....', '....KBBK....', '...KKKKKK...', '............'],
    pine: ['.....KK.....', '....KGGK....', '...KGLLGK...', '..KGGGGGGK..', '...KGGGGK...', '..KGLLLLGK..', '.KGGGGGGGGK.', 'KGGGGGGGGggK', '.KKKKKKKKKK.', '....KBBK....', '....KKKK....', '............'],
    peak: ['.....KK.....', '....KWWK....', '...KWWWWK...', '..KWWSSssK..', '.KWSSSSsssK.', 'KSSSSSSssssK', 'KKKKKKKKKKKK', '............', '............', '............', '............', '............'],
    snowpeak: ['.....KK.....', '....KWWK....', '...KWWWWK...', '..KWWWWWWK..', '.KWWWWwSSsK.', 'KWWwSSSSsssK', 'KKKKKKKKKKKK', '............', '............', '............', '............', '............'],
    /* Underworld scenery (17 Nov 2026) */
    gem: ['............', '............', '.....c......', '....cCc.....', '....cCC.....', '...ccCCC.c..', '...cCCCC.cC.', '...cCCCC.CC.', '..sssssssss.', '............', '............', '............'],
    /* treasure chests (17 Nov): R = the metal bands, recoloured per kind of chest (iron, silver, gold, cursed purple) */
    chest: ["................", "................", "................", "...KKKKKKKKKK...", "..KllJJJJJJllK..", ".KXRRXXXXXXRRXK.", ".KXRRXKKKKXRRXK.", "..KRRXKlRKXRRK..", ".KKKKKKRRKKKKKK.", ".KBRRBKKRKBRRBK.", ".KNRRNKKKKNRRNK.", ".KBRRBBBBBBRRBK.", ".KNRRNNNNNNRRNK.", ".KBrrBBBBBBrrBK.", ".KKKKKKKKKKKKKK.", "................"],
    chest_open: ["..KKKKKKKKKKKW..", ".KWRRNNNNNNRRNK.", ".KNRRNNNNNNRRNK.", ".KNRRNNNNNNRRNKW", "W.KKKKKKKKKKKK..", ".KKKYKFFKKFYKKK.", ".KNFFNbYNFNFFNK.", ".KNNNFNNFYFNbNK.", ".KKKKKKKKKKKKKK.", ".KBRRBKKKKBRRBK.", ".KNRRNKKKKNRRNK.", ".KBRRBBBBBBRRBK.", ".KNRRNNNNNNRRNK.", ".KBrrBBBBBBrrBK.", ".KKKKKKKKKKKKKK.", "................"],
    mimic: ["..KKKKKKKKKKKK..", ".KNRRNNNNNNRRNK.", ".KNRYKNNNNYKRNK.", ".KNRRNNNNNNRRNK.", "..KKKKKKKKKKKK..", ".KWKWKWKWKWKWKK.", ".KEEEEppppEEEEK.", ".KEEEEEppEEEEEK.", ".KKWKWKKKKKWKWK.", ".KBRRBKKKKBRRBK.", ".KNRRNKKKKNRRNK.", ".KBRRBBBBBBRRBK.", ".KNRRNNNNNNRRNK.", ".KBrrBBBBBBrrBK.", ".KKKKKKKKKKKKKK.", "................"],
    spire: ['............', '............', '.....w......', '.....S......', '....wSs.....', '....wSs.....', '...wSSs..w..', '...wSSs.wSs.', '..wSSSSswSSs', '..ssssssssss', '............', '............'],
    bone: ['............', '............', '............', '............', '.ZW.....WZ..', '.WWWWWWWWW..', '.ZW.....WZ..', '............', '............', '............', '............', '............'],
    glowcap: ['............', '............', '............', '............', '....HHHH....', '...HCHHCH...', '..HHHHHHHH..', '.....ee.....', '.....ee.....', '....eeee....', '............', '............'],
    ember: ['............', '............', '............', '............', '............', '.....A......', '....AOA.....', '....OEO..A..', '...UUUUU.O..', '............', '............', '............'],
    lift: ['.....SS.....', '.....SS.....', '.NNNNNNNNNN.', '.NYYYYYYYYN.', '.NKUKUKUKUN.', '.NKUKUKUKUN.', '.NKUKUKUKUN.', '.NKUKUKUKUN.', '.NKKKKKKKKN.', '.NNNNNNNNNN.', 'SSSSSSSSSSSS', '............'],
    rock: ['............', '............', '............', '............', '...KKKKKK...', '..KsSSSSsK..', '.KsSSWSSSsK.', '.KsSSSSSSsK.', '..KKKKKKKK..', '............', '............', '............'],
    flower: ['............', '............', '............', '............', '...R....Y...', '..RYR..YOY..', '...R....Y...', '...g..g.g...', '..g.gg.g....', '...gg.gg....', '............', '............'],
    grass: ['............', '............', '............', '............', '............', '............', '..g...g.....', '..g.g.g..g..', '.gg.ggg.gg..', '............', '............', '............'],
    reeds: ['............', '..N.....N...', '..N..N..N...', '..g..N..g...', '..g..g..g...', '.gg..g.gg...', '..g.gg..g...', '..ggg.g.g...', '...gggggg...', '............', '............', '............'],
    mushroom: ['............', '............', '............', '...KKKKKK...', '..KRRRRRRK..', '.KRWRRWRRRK.', '..KKKKKKKK..', '....KWWK....', '....KWWK....', '....KKKK....', '............', '............'],
    bubble: ['............', '...L........', '..L.L...L...', '...L...L.L..', '........L...', '....OO......', '...O..O.....', '....OO......', '............', '............', '............', '............'],
    cactus: ['....KKKK....', '....KGGK.KK.', '.KK.KGGKKGK.', '.KGKKGGGGGK.', '.KGGGGGGGGK.', '..KKKGGKKKK.', '....KGGK....', '....KGGK....', '...KyyyyK...', '....KKKK....', '............', '............'],
    house: ['....KKKK....', '...KRRRRK...', '..KRRRRRRK..', '.KRRRRRRRRK.', '.KKKKKKKKKK.', '..KWWWWWWK..', '..KWCWWNWK..', '..KWWWWNWK..', '..KKKKKKKK..', '............', '............', '............'],
    wave: ['............', '............', '............', '............', '...cc...cc..', '..c..c.c..c.', '.c....c.....', '............', '............', '............', '............', '............'],
    flask: ['....KKKK....', '....KWWK....', '....KWWK....', '...KWWWWK...', '..KWWWWWWK..', '.KWGGGGGGWK.', '.KGGGLGGGGK.', '.KGGGGGLGGK.', '..KKKKKKKK..', '............', '............', '............'],
    coin: ['............', '....KKKK....', '...KYYYYK...', '..KYYWYYYK..', '..KYWYYYYK..', '..KYYYYYYK..', '..KYYYYYYK..', '...KYYYYK...', '....KKKK....', '............', '............', '............'],
    heart: ['............', '.KK....KK...', 'KRRK..KRRK..', 'KRWRKKRRRK..', 'KRRRRRRRRK..', '.KRRRRRRK...', '..KRRRRK....', '...KRRK.....', '....KK......', '............', '............', '............'],
    /* 12x12 pixel-art UI icons (replacing OS emojis across Breadventure Land) */
    sword: ['........KKK.', '.......KWWK.', '......KWSWK.', '.....KWSWK..', '....KWSWK...', '..KKWSWK....', '.KYYWWK.....', '..KYYK......', '..KBYK......', '.KBNK.......', '.KKK........', '............'],
    spark: ['.....KK.....', '....KWWK....', '....KRRK....', '.KK.KRYK.KK.', 'KWWKKYYKKWWK', 'KRRYYWWYYRRK', 'KWWKKYYKKWWK', '.KK.KRYK.KK.', '....KRRK....', '....KWWK....', '.....KK.....', '............'],
    mana: ['....KKKK....', '..KKVVPPKK..', '.KVWWVVPPPK.', '.KVVWVVPPqK.', '.KVVVVPPqqK.', '.KPPPPPPqqK.', '..KPPPPqqK..', '...KKKKKK...', '..KYYYYYYK..', '.KKKKKKKKKK.', '............', '............'],
    key: ['............', '..KKKK......', '.KYYYYK.....', '.KYKKYK.....', '.KYKKYKKKKK.', '.KYYYYYYYYYK', '..KKKKKKYKYK', '........K.KK', '............', '............', '............', '............'],
    camp: ['.....KK.....', '....KYYK....', '...KYQQYK...', '..KYQFFQYK..', '.KYQQKKQQYK.', '.KYQKrrKQYK.', 'KYQQKrrKQQYK', 'KYQFKrrKFQYK', 'KKKKKKKKKKKK', '.gg..OO..gg.', '............', '............'],
    shield: ['..KKKKKKKK..', '.KwwSSSSssK.', '.KwKPPPPKsK.', '.KwKPWWPKsK.', '.KwKPPPPKsK.', '.KwKPPqqKsK.', '..KwKqqKsK..', '..KwKKKKsK..', '...KwSSsK...', '....KssK....', '.....KK.....', '............'],
    compass: ['...KKKKKK...', '..KYYYYYYK..', '.KYWeeeeWYK.', '.KYeKRRKeYK.', '.KYeeRRWeYK.', '.KYeWbbKeYK.', '.KYeeKKeeYK.', '.KYWeeeeWYK.', '..KYYYYYYK..', '...KKKKKK...', '............', '............'],
    map: ['............', '.KKKK..KKKK.', 'KeeeKKKeeeKK', 'KeGGKeebGeKK', 'KeGGKeebGGKK', 'KeeGKeebeeKK', 'KeRRKeebGeKK', 'KeeeKeebeeKK', 'KKKKKKKeeeeK', '.......KKKK.', '............', '............'],
    shirt: ['............', '..KKK..KKK..', '.KbbKKKKbbK.', 'KbbbbbbbbbbK', 'KbbKbbbbKbbK', '.KKKbbbbKKK.', '...KbbbbK...', '...KbWWbK...', '...KbbbbK...', '...KbbbbK...', '...KKKKKK...', '............'],
    pencil: ['........KK..', '.......KppK.', '......KpWK..', '.....KSSK...', '....KYYK....', '...KYYFK....', '..KYYFK.....', '.KeYFK......', '.KeKK.......', '.KK.........', '............', '............'],
    stats: ['............', '........KKK.', '........KRK.', '....KKK.KRK.', '....KYK.KRK.', '....KYK.KRK.', 'KKK.KYK.KRK.', 'KGK.KYK.KRK.', 'KGK.KYK.KRK.', 'KGK.KYK.KRK.', 'KKKKKKKKKKKK', '............'],
    dice: ['............', '.KKKKKKKKKK.', '.KWWWWWWWWK.', '.KWKKWWKKWK.', '.KWKKWWKKWK.', '.KWWWWWWWWK.', '.KWWWKKWWWK.', '.KWKKWWKKWK.', '.KWKKWWKKWK.', '.KwwwwwwwwK.', '.KKKKKKKKKK.', '............'],
    scroll: ['..KKKKKKKK..', '.KeeeeeeeeK.', '.KeKKKKKKeK.', '.KeeeeeeeeK.', '.KeDDDDDDeK.', '.KeeeeeeeeK.', '.KeDDDDDDeK.', '.KeeeRRReeK.', '.KeeeeReeeK.', 'KeeeeeeeeKK.', 'KKKKKKKKKK..', '............'],
    pin: ['...KKKKKK...', '..KRRRRRRK..', '.KRRWWRRRRK.', '.KRRWWRRRRK.', '.KRRRRRRRRK.', '..KRRRRRRK..', '...KRRRRK...', '....KRRK....', '.....KK.....', '.....KK.....', '............', '............'],
    torch: ['.....KK.....', '....KOYK....', '...KOYYOK...', '...KOYWOK...', '....KOOOK...', '....KKKK....', '....KBBK....', '....KBNK....', '....KBNK....', '....KBNK....', '.....KK.....', '............'],
    hat: ['.....KK.....', '....KPPK....', '...KPPPK....', '...KPPqK....', '..KPPPqqK...', '..KYYYYYK...', '.KPPPPPPqK..', 'KKKKKKKKKKKK', '............', '............', '............', '............'],
    gauntlet: ['..KKKKKKKK..', '.KwSKwSKwSK.', '.KwSKwSKwSK.', '.KwwSSSSssK.', '.KwwSSSSssK.', '..KwSSSSsK..', '..KYYYYYYK..', '..KwSSSSsK..', '..KssssssK..', '...KKKKKK...', '............', '............'],
    slushie: ['.......KK...', '......KRRK..', '..KKKKKKKK..', '.KCCWWWWCCK.', '.KCCCCCCCCK.', '..KCCbbCCK..', '..KCbbbbCK..', '..KbbbbbbK..', '...KbbbbK...', '...KKKKKK...', '............', '............'],
    aura: ['....KKKK....', '....KBBK....', '...KWWWWK...', '..KWWYYWWK..', '.KWWYYYYWWK.', '.KWPYYYYPWK.', '.KWPPYYPPWK.', '..KPPPPPPK..', '...KKKKKK...', '............', '............', '............'],
    fizz: ['....L..L....', '...KKKKKK...', '....KWWK....', '...KWWWWK...', '..KWLLLLWK..', '.KWLWLLWLLK.', '.KLLLLLLLLK.', '.KGGGGGGGGK.', '..KKKKKKKK..', '............', '............', '............'],
    calm: ['....w..w....', '...w..w.....', '.KKKKKKKK...', '.KeeeeeeeKK.', '.KeBBBBBeK.K', '.KeBBBBBeK.K', '.KeeeeeeeKK.', '.KeeeeeeeK..', '..KKKKKKK...', '............', '............', '............'],
    elixir: ['..Y..KKKK..Y', '....KYYYYK..', '...KKWYYWKK.', '..KYWYYYYWYK', '.KYYWGGYYWYK', '.KYYYYGYYYYK', '.KYYYOYYYYYK', '..KYYYYYYYK.', '...KOOOOOK..', '....KKKKK...', '............', '............'],
    rocket: ['....w..w....', '..KKKKKKKK..', '.KRRRRRRRRKK', '.KRWWSSWWKRK', '.KRRRRRRRRKK', '.KSSSSSSSSK.', '..KRRRRRRK..', '...KKKKKK...', '...KOOOOOK..', '....KOYYOK..', '.....KYYK...', '......KK....'],
    titan: ['....KKKK....', '...KSSSSK...', '..KKWWWWKK..', '.KSSCCCCSSK.', '.KSCWYYWCSK.', '.KSSCYWCSSK.', '.KbbCYYCbbK.', '.KbbbbbbbbK.', '..KSSSSSSK..', '...KKKKKK...', '............', '............'],
    patch: ['...KKKKKK...', '..KWWWWWWK..', '.KWWKGGKWWK.', '.KWKKGGKKWK.', '.KWGGGGGGWK.', '.KWGGGGGGWK.', '.KWKKGGKKWK.', '.KWWKGGKWWK.', '..KWWWWWWK..', '...KKKKKK...', '............', '............'],
    fog: ['............', '....KKKK....', '..KKwwwwKK..', '.KwwWWWWwwK.', 'KwwWWccWWwwK', 'KwSSccccSSwK', '.KKKKKKKKKK.', '..SS....SS..', '....SSSS....', '............', '............', '............'],
    calendar: ['..K......K..', '.KKKKKKKKKK.', '.KRRRRRRRRK.', '.KKKKKKKKKK.', '.KWWKWWKWWK.', '.KWWWWWWWWK.', '.KWWKYYKWWK.', '.KWWWWWWWWK.', '.KKKKKKKKKK.', '............', '............', '............'],
    eye: ['............', '............', '...KKKKKK...', '.KKWWWWWWKK.', 'KWWKbbbbKWWK', 'KWKbWKKbKWKK', 'KWWKbbbbKWWK', '.KKWWWWWWKK.', '...KKKKKK...', '............', '............', '............'],
    unlock: ['......KKKK..', '.....K....K.', '.....K....K.', '.....K......', '..KKKKKKKK..', '..KYYYYYYK..', '..KYYKKYYK..', '..KYYKKYYK..', '..KYYYYYYK..', '..KKKKKKKK..', '............', '............'],
    flame_ui: ['.....KK.....', '....KOOK....', '...KOOYOK...', '..KOOYYOOK..', '..KOYWWYOK..', '..KOYWWYOK..', '...KOYYOK...', '....KOOOK...', '.....KK.....', '............', '............', '............'],
    trophy_ui: ['..KKKKKKKK..', '.KKYYYYYYKK.', 'K.KYWYYYYK.K', 'K.KYYYYYYK.K', '.KKYYYYYYKK.', '...KYYYYK...', '....KYYK....', '....KYYK....', '..KKKKKKKK..', '..KXXXXXXK..', '..KKKKKKKK..', '............'],
    horn: ['............', '........KK..', '......KKYYK.', '....KKYYYYK.', '..KKYYWYYYK.', '.KYYYYYYYYK.', '.KYYYYYYYYK.', '..KKYYKKYYK.', '....KK..KK..', '............', '............', '............'],
    leaf: ['.......KKK..', '.....KKGGGK.', '....KGGLLGK.', '...KGGLLGGK.', '..KGGgGGGGK.', '..KGgGGGGK..', '..KgGGGGK...', '.KgKKKKK....', '.KK.........', '............', '............', '............'],
    bed: ['............', '............', '.KK.........', '.KBK.KKKK...', '.KBKKWWWWKK.', '.KBKRRRRRRK.', '.KBBBBBBBBK.', '.KBBBBBBBBK.', '.KBK....KBK.', '.KK......KK.', '............', '............'],
    gift: ['...KK..KK...', '..KYYKKYYK..', '.KKKKKKKKKK.', '.KRRKYYKRRK.', '.KKKKKKKKKK.', '..KRKYYKRK..', '..KRKYYKRK..', '..KRKYYKRK..', '..KKKKKKKK..', '............', '............', '............'],
    flag: ['..KK........', '..KRRRRRKK..', '..KRRRRRRRK.', '..KRRRRRRK..', '..KRRRRKK...', '..KKKK......', '..KK........', '..KK........', '..KK........', '.KKKK.......', '............', '............'],
    rage: ['..K......K..', '.KRK....KRK.', '.KRRKKKKRRK.', '.KRRRRRRRRK.', '.KRWWRRWWRK.', '.KRRKRRKRRK.', '.KRRRRRRRRK.', '..KRKKKKRK..', '..KRRRRRRK..', '...KKKKKK...', '............', '............'],
  };
  const UI_ICONS = ['sword', 'heart', 'spark', 'mana', 'coin', 'key', 'camp', 'shield', 'lock', 'unlock', 'flask', 'slushie', 'aura', 'fizz', 'calm', 'elixir', 'rocket', 'titan', 'patch', 'fog', 'compass', 'map', 'shirt', 'pencil', 'stats', 'dice', 'scroll', 'pin', 'torch', 'hat', 'gauntlet', 'calendar', 'eye', 'flame_ui', 'trophy_ui', 'horn', 'leaf', 'bed', 'gift', 'flag', 'rage', 'mine', 'lift', 'chest'];
  const cache = {};
  // Sprites drawn from the mascot art (10 Nov 2026) are image files, not grids. icon() returns their URL.
  const IMG = { prof: '/img/mascot/professor-pixel.png', profHead: '/img/mascot/head-pixel.png' };
  // Professor reactions (smooth "pixel look" heads): happy, laugh, think, surprised, worried, determined
  const face = f => `/img/mascot/head-${f}.webp`;
  function icon(name, swap) {
    if (IMG[name]) return IMG[name];
    const k = name + (swap || '');
    if (cache[k]) return cache[k];
    const g = ICONS[name], c = document.createElement('canvas'), wd = Math.max(...g.map(r => r.length)); c.width = c.height = Math.max(wd, g.length);
    const x = c.getContext('2d');
    const ox = Math.floor((c.width - wd) / 2), oy = c.height - g.length;
    g.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '.') return; x.fillStyle = swap && ch === 'R' ? swap : swap && ch === 'r' ? shade(swap, -.32) : swap && ch === 'l' ? shade(swap, .38) : PAL[ch]; x.fillRect(i + ox, j + oy, 1, 1); }));
    return cache[k] = c.toDataURL();
  }
  const ui = (name, sz, swap) => `<img class="px ui-ic" src="${icon(name, swap)}"${sz ? ` style="width:${sz}px;height:${sz}px"` : ''} alt="" aria-hidden="true">`;
  const mono = (name, sz) => `<img class="ui-svg" src="/img/icons/${name}.svg"${sz ? ` style="width:${sz}px;height:${sz}px"` : ''} alt="" aria-hidden="true">`;

  return { get S() { return S; }, get gained() { return gained; }, pending, collect, syncPub, MOVE_CAP, UNLOCKS, unlockLv, can, nextUnlock, SLOT_LOCK, save, reset, look, hasLook, nick, eq, rawEq, gear, SET_PCT, LV, BASE, TOTAL, SCI, securedTotal, CAP_BASE, CAP_STEP, capFor, levelCap, toNextCap, xpFor, rawLevel, level, stats, nav, icon, ui, mono, face, IMG, ICONS, UI_ICONS, DRAGON, storyIntro, storyRescue, storyChapter3, storyPopup, keys, CH1, isAdmin, adminOpts, adminFreeMoves, setAdmin, WIZARD };
})();
