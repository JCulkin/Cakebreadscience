/* Breadventure Land — Phase 2 Hub & Progression Systems (Guilds, Classes, Steeds, Familiars, Lunchbox, Mall & Gate Checks)
   Zero changes to live Chapters 1–2 state. Stores expansion progress under its own localStorage/ADV.S.exp slice.
   100% Edexcel IGCSE Double Award (4SD0). */
const BL_SYS = (() => {
  const KEY_BASE = 'cbs.bv.exp.p2.v1';
  /* The admin showcase sets window.BL_PREVIEW_SANDBOX so live previews of quests/shops/dungeons never touch real progress */
  const isSandbox = () => typeof window !== 'undefined' && !!window.BL_PREVIEW_SANDBOX;
  const storageKey = () => isSandbox() ? KEY_BASE + '.showcase-sandbox' : KEY_BASE + '.' + ((typeof QE !== 'undefined' && QE.user && QE.user.uid) ? QE.user.uid : 'anon');
  let cloudSyncedUid = null;   // set once syncFromCloud() has merged this account's cloud copy in this tab
  const todayStr = () => (window.CBSNet && CBSNet.today) ? CBSNet.today() : new Date().toLocaleDateString('en-CA');

  const GUILDS = [
    { id: 'bio', name: 'The Compost Guild', col: '#16a34a', leader: 'Granny Mycelia', hq: 'Deep Fungal Woods',
      classes: [
        { id: 'ponddip', name: 'Pond Dipper', perk: '+1 bonus forage on wet hexes; Active: Scoop Sample (+6 HP).' },
        { id: 'compost', name: 'Compost Whisperer', perk: '+25% Lunchbox duration; Active: Decomposer Swarm (-15% boss armour).' },
        { id: 'symbiont', name: 'Symbiont Ranger', perk: '+10% squad Aid bonus; Active: Mutualism (shares half your heal).' },
        { id: 'enzyme', name: 'Enzyme Brewer', perk: 'Prevents 1 denaturation/day; Active: Optimal Temp (2× next heal).' }
      ]
    },
    { id: 'chem', name: 'The Periodic League', col: '#dc2626', leader: 'Baron Von Beaker', hq: 'Copper Sulphate Shallows',
      classes: [
        { id: 'juggler', name: 'Test-Tube Juggler', perk: '+15% splash damage on boss streaks; Active: Exothermic Toss.' },
        { id: 'litmus', name: 'Indicator Fortune-Teller', perk: 'Telegraphs boss attack element early; Active: Neutralise (blocks 1 debuff).' },
        { id: 'barista', name: 'Bunsen Barista', perk: 'Rests restore +3 Mana; Active: Precision Brew (+2 moves to teammate).' },
        { id: 'exo', name: 'Exothermic Alchemist', perk: 'Banks heat from missed hits and dumps it back as a reaction-profile spike.' }
      ]
    },
    { id: 'phys', name: 'The Newtonians', col: '#d97706', leader: 'Sir Isaac Pip', hq: 'Prism Peaks',
      classes: [
        { id: 'pendulum', name: 'Pendulum Swinger', perk: 'Every 2nd consecutive right answer crits in harmonic rhythm (+25%).' },
        { id: 'spring', name: 'Spring Flinger', perk: 'Stores elastic charge each turn; Active: Hooke\'s Release (F = kx hit).' },
        { id: 'protractor', name: 'Protractor Ninja', perk: '+15% crit on Light/Waves; Active: Ricochet (hits through shields).' },
        { id: 'prism', name: 'Prism Striker', perk: 'Splits 1 attack into 3 multi-science hits to crack boss barriers.' }
      ]
    },
    { id: 'rote', name: 'The Crammer\'s Guild', col: '#64748b', leader: 'Lord Rote', hq: 'The Syllabus',
      classes: [
        { id: 'candidate', name: 'Certified Candidate', perk: 'Grants an official 4-digit Candidate Number & +10% exam-hall defence.' }
      ]
    }
  ];

  const STEEDS = [
    { id: 'trolley', ic: '🛒', name: 'Feral Shopping Trolley', cost: 40, perk: '+3 moves/day (drifts slightly left downhill)' },
    { id: 'chair', ic: '🪑', name: 'Swivel Chair of Destiny', cost: 55, perk: '0-move spin across bridges & Ancient Gate causeways' },
    { id: 'bin', ic: '🗑️', name: 'Wheelie Bin with Ambitions', cost: 65, perk: 'Ignores marsh & bog slow' },
    { id: 'hopper', ic: '🦆', name: 'Archimedes\'s Duck', cost: 80, perk: 'Paddles across 1-hex water gaps (unlocks offshore Sea-Stack Treasure Coves!)' },
    { id: 'woodlouse', ic: '🪲', name: 'Retired Giant Woodlouse', cost: 75, perk: 'Armoured curl inside Mainland dungeons (absorbs 1 mistake!)' },
    { id: 'pogo', ic: '🦘', name: 'Sentient Pogo Stick', cost: 95, perk: 'Hooke\'s Law cliff leap (crosses Granite Ridge & Cliff Alcoves!)' },
    { id: 'mower', ic: '🚜', name: 'Overclocked Lawnmower', cost: 90, perk: 'Clears fungal brambles into The Old Mini Greenhouse!' },
    { id: 'pennyfarthing', ic: '🚲', name: 'Clockwork Penny-Farthing of Momentum', cost: 320, luxury: true, perk: 'Collector\'s Steed: +4 moves/day & 0-move coasting across bridges!' },
    { id: 'maglev', ic: '🛸', name: 'Hovering Magnetic Maglev Sledge', cost: 550, luxury: true, perk: 'Ultimate Steed: +4 moves/day, glides over bogs, 1-hex water gaps & steep cliffs!' }
  ];

  const FAMILIARS = [
    { id: 'tardigrade', sci: 'bio', ic: '🐻', cost: 0, name: 'Moss Piglet (Tardigrade)', perk: 'Survives lethal hazards once per week.' },
    { id: 'axolotl', sci: 'bio', ic: '🦎', cost: 50, name: 'Regenerating Axolotl', perk: 'Regenerates +2 HP after every fight.' },
    { id: 'petri', sci: 'bio', ic: '🧫', cost: 45, name: 'Slightly Sentient Petri Dish', perk: 'Comments sarcastically & boosts forage drops.' },
    { id: 'potassium', sci: 'chem', ic: '💧', cost: 55, name: 'Sodium Fizz-Slime', perk: '+15% damage on wet hexes & −1 HP vs wet bosses (fizzes with yellow-gold alkali sparks!).' },
    { id: 'saltcrystal', sci: 'chem', ic: '🧊', cost: 50, name: 'The Petty Salt Crystal', perk: 'Refuses to bend; +10% armour vs elemental hits.' },
    { id: 'cat', sci: 'phys', ic: '🐱', cost: 60, name: 'Schrödinger\'s Cat', perk: '50% chance to dodge an attack until observed.' },
    { id: 'kg', sci: 'phys', ic: '⚖️', cost: 55, name: 'Floating Standard Kilogram', perk: 'Weighs exactly 1.000 kg; +10% crit on Physics.' },
    { id: 'albinoaxolotl', sci: 'bio', ic: '👑', cost: 280, luxury: true, name: 'Albino Axolotl Sovereign', perk: 'Royal Familiar: +4 HP regen after every fight & +10% coin bonus!' },
    { id: 'teslacoil', sci: 'phys', ic: '⚡', cost: 420, luxury: true, name: 'Pocket Van de Graaff Familiar', perk: 'Ultimate Familiar: +18% crit on Physics/Chem & zaps stray mimics!' }
  ];

  const CHARMS = [
    { id: 'star', ic: '⭐', name: 'Gold Star Sticker', cost: 25, perk: '+10% XP on first 3 correct answers daily.' },
    { id: 'rubber', ic: '🧽', name: 'Scented Rubber', cost: 30, perk: 'Erases 1 wrong-answer penalty per dungeon run.' },
    { id: 'pencil', ic: '✏️', name: 'Lucky Bendy Pencil', cost: 25, perk: '+1 Luck on loot drops.' },
    { id: 'ruler', ic: '📏', name: 'Glow-in-the-Dark Ruler', cost: 35, perk: '+1 fog sight ring in dark zones.' },
    { id: 'highlighter', ic: '🖍️', name: 'Highlighter of Destiny', cost: 40, perk: 'Highlights a hint keyword once per boss fight.' },
    { id: 'tippex', ic: '🧴', name: 'Tippex of Second Chances', cost: 45, perk: 'Retry 1 flubbed boss-camp question per day.' },
    { id: 'glue', ic: '🧴', name: 'Emergency Glue Stick', cost: 30, perk: 'Sticks a fleeing monster for 1 extra turn.' }
  ];

  /* Biomolecule Lunchbox — 100% Double Award Biology B2c Food Tests! */
  const FOOD_SAMPLES = [
    { id: 'oats', name: 'Wild Oats', reagent: 'iodine', result: 'Blue-black → Starch confirmed!', group: 'Carbohydrate (Starch)' },
    { id: 'berries', name: 'Glucose Berries', reagent: 'benedict', result: 'Brick-red (heated) → Reducing sugar confirmed!', group: 'Simple Sugar' },
    { id: 'pods', name: 'Protein Pods', reagent: 'biuret', result: 'Lilac / Purple → Protein confirmed!', group: 'Protein' },
    { id: 'kelp', name: 'Pond Kelp Oil', reagent: 'ethanol', result: 'Cloudy white emulsion → Lipid confirmed!', group: 'Lipid' }
  ];
  const REAGENTS = [
    { id: 'iodine', name: 'Iodine Solution' },
    { id: 'benedict', name: 'Benedict\'s (Heated)' },
    { id: 'biuret', name: 'Biuret Reagent' },
    { id: 'ethanol', name: 'Ethanol + Water' }
  ];

  const LOST_FOUND_POOL = [
    { text: 'a single damp left-handed lab glove (+5 coins)', coins: 5 },
    { text: 'a slightly chewed 2B pencil (+1 Bonus Move!)', moves: 1 },
    { text: 'an expired 1998 Breadventure Mall voucher (+8 coins)', coins: 8 },
    { text: 'a mysterious brass bolt from the First Lab (+10 coins)', coins: 10 },
    { text: 'a laminated Periodic Table bookmark (+1 Bonus Move & +4 coins)', coins: 4, moves: 1 },
    { text: 'a tiny apologetic note from Barnaby (+6 coins)', coins: 6 }
  ];

  function defaultState() {
    return {
      at: '20,28',
      visited: ['20,28', '19,28', '21,28'],
      moves: 6,
      moveDay: '',
      guilds: { bio: 0, chem: 0, phys: 0, rote: 0 },
      rep: { bio: 0, chem: 0, phys: 0, rote: 0 },
      activeClass: null,
      steeds: [], activeSteed: null,
      familiars: ['tardigrade'], activeFamiliar: 'tardigrade',
      charms: [],
      lunchbox: { tested: {}, day: '' },
      perches: ['labcity', 'valley'],
      lostFoundDay: '',
      questsDone: [],
      claimedToday: {},
      chains: { mailbag: 0, weights: 0, notes14: 0 },
      bossesDefeated: [],
      firstLabStage: 0,
      dilemmas: {},
      cityGates: {},
      shopBuffs: {},
      notesFound: [],
      expBag: [],
      keyItems: [],
      cityVisited: [],
      cornersVisited: [],
      museumDonated: [],
      updatedAt: 0,
      localCoins: isSandbox() ? 2500 : 100
    };
  }

  /* Pokémon-Style Plot Key Items (used to unlock Lab City's 4 Gates via real exploration & story quests — NEVER 1-question gates!) */
  const KEY_ITEMS = {
    botany_permit:    { id: 'botany_permit',    ic: '🌿', name: 'Granny Mycelia\'s Pressed Specimen Permit', gate: 'west',  desc: 'Signed in glowing spore-ink at Compost Guildhall after proving yourself in the Seed Vault or against the Misplaced Mitochondrion.' },
    distilla_espresso:{ id: 'distilla_espresso',ic: '☕', name: 'Distilla\'s Neutralised Espresso',         gate: 'south', desc: 'Brewed to an exact pH 7.00 reference standard at Distilla\'s Fractional Espresso Café (42,28).' },
    indicator_vial:   { id: 'indicator_vial',   ic: '🧪', name: 'Standard Universal Indicator Vial',        gate: 'south', desc: 'Calibrated by Baron Von Beaker\'s lab at Periodic League Hall (41,24) to settle pavement pH disputes.' },
    brass_hinge:      { id: 'brass_hinge',      ic: '⚙️', name: '97 cm Folding Brass Hinge',                gate: 'east',  desc: 'Forged at Lab City Brass Foundry (31,19) so a regulation clipboard folds cleanly past a 3 cm-short doorway.' },
    metre_waiver:     { id: 'metre_waiver',     ic: '📏', name: '3 cm Standard-Metre Tolerance Waiver',     gate: 'east',  desc: 'Issued by the Guild Assay & Standards Office (30,14) acknowledging the First-Lab drone thermal-expansion blunder.' },
    blank_42b:        { id: 'blank_42b',        ic: '📄', name: 'Blank Form 42-B (Triplicate)',             gate: 'north', desc: 'Recovered from the Mayor\'s Boarded-Up Town Hall (26,14) beneath an urgent Circular 42-Z clipboard.' },
    carbon_ink:       { id: 'carbon_ink',       ic: '🖋️', name: 'Regulation Carbon-Black Ink Bottle',      gate: 'north', desc: 'Mixed from pure carbon soot at the Grand Apothecary (24,17) — guaranteed acceptable to Crammer\'s Guild clerks.' },
    mall_stamp:       { id: 'mall_stamp',       ic: '🔖', name: 'Captains Till & Bell\'s Notary Stamp',     gate: 'north', desc: 'Counter-stamped at Till & Bell\'s Mall (29,17) so Form 42-B clears Lab City\'s Over-Polite North Gate Clerk.' }
  };

  const RANK_THRESH = [0, 1, 40, 100, 180, 280];
  function rankFromRep(r) {
    let rk = 0;
    for (let i = 1; i < RANK_THRESH.length; i++) if ((r || 0) >= RANK_THRESH[i]) rk = i;
    return rk;
  }

  function load() {
    let s = defaultState();
    try {
      const k = storageKey();
      const raw = JSON.parse(localStorage.getItem(k) || '{}');
      const toArr = v => Array.isArray(v) ? v : (v && typeof v === 'object' ? Object.values(v) : []);
      s = Object.assign(s, raw);
      s.guilds = Object.assign({ bio: 0, chem: 0, phys: 0, rote: 0 }, raw.guilds || {});
      s.rep = Object.assign({ bio: 0, chem: 0, phys: 0, rote: 0 }, raw.rep || {});
      s.lunchbox = Object.assign({ tested: {}, day: '' }, raw.lunchbox || {});
      s.claimedToday = raw.claimedToday || {};
      s.chains = Object.assign({ mailbag: 0, weights: 0, notes14: 0 }, raw.chains || {});
      s.bossesDefeated = toArr(raw.bossesDefeated);
      s.dilemmas = raw.dilemmas || {};
      s.cityGates = raw.cityGates || {};
      s.shopBuffs = raw.shopBuffs || {};
      s.notesFound = toArr(raw.notesFound);
      s.keyItems = toArr(raw.keyItems);
      s.cityVisited = toArr(raw.cityVisited);
      s.cornersVisited = toArr(raw.cornersVisited);
      s.steeds = toArr(raw.steeds);
      s.questsDone = toArr(raw.questsDone);
      s.expBag = toArr(raw.expBag);
      s.museumDonated = toArr(raw.museumDonated);
      s.dungeonsCleared = toArr(raw.dungeonsCleared);
      const rawFam = toArr(raw.familiars);
      s.familiars = rawFam.length ? rawFam : ['tardigrade'];
      s.charms = toArr(raw.charms);
      const rawVis = toArr(raw.visited);
      s.visited = rawVis.length ? rawVis : ['20,28'];
      // Rescue any invalid/legacy saved position (water, mountain, NaN, or cliff without Pogo Stick) safely onto Broken Bridge (20,28)
      if (typeof BL_EXP !== 'undefined' && BL_EXP.biomeAt && s.at) {
        const [ac, ar] = String(s.at).split(',').map(Number);
        const bm = (isNaN(ac) || isNaN(ar)) ? 'sea' : BL_EXP.biomeAt(ac, ar);
        if (['sea', 'lake', 'river', 'mtn', 'wall'].includes(bm) || (bm === 'cliff' && !(s.steeds || []).includes('pogo') && !(s.steeds || []).includes('maglev'))) {
          s.at = '20,28';
          if (!s.visited.includes('20,28')) s.visited.push('20,28');
        }
      }
      // Daily move refresh (2 base moves/day + Feral Shopping Trolley +3 + Grease +1; wait for signed-in live state so RTDB sync never clobbers or double-grants)
      const today = todayStr();
      const signedInWaiting = !isSandbox() && typeof QE !== 'undefined' && QE.user && (typeof BL === 'undefined' || !BL.uid || typeof ADV === 'undefined' || !ADV.S || cloudSyncedUid !== QE.user.uid);
      if (s.moveDay && s.moveDay !== today && !signedInWaiting && canActNow()) {
        const bonus = (s.activeSteed === 'pennyfarthing' || s.activeSteed === 'maglev') ? 4 : s.activeSteed === 'trolley' ? 3 : 0;
        const grease = s.shopBuffs.grease ? 1 : 0;
        const optics = ['snellshard', 'echofork', 'lodestone', 'pendbob'].every(x => s.museumDonated.includes(x)) ? 1 : 0;
        if (s.shopBuffs.grease) delete s.shopBuffs.grease;
        s.moves = Math.min(10, (s.moves || 0) + 2 + bonus + grease + optics);
        s.moveDay = today;
        save(s);
        if ((bonus + grease + optics) > 0 && !isSandbox() && typeof ADV !== 'undefined' && ADV.S && typeof ADV.S.moves === 'number' && typeof QE !== 'undefined' && QE.user) {
          addMoves(bonus + grease + optics);
        }
      } else if (!s.moveDay) {
        s.moveDay = today;
        try { localStorage.setItem(k, JSON.stringify(s)); } catch (e) {}
      }
    } catch (e) {}
    return s;
  }
  function save(s) {
    // Sync guild ranks from rep (never demote)
    for (const k of ['bio', 'chem', 'phys', 'rote']) {
      s.guilds[k] = Math.max(s.guilds[k] || 0, rankFromRep(s.rep[k] || 0));
    }
    // Prune expired daily & weekly keys from claimedToday so RTDB/localStorage never grow unbounded over a school year!
    if (s.claimedToday && typeof s.claimedToday === 'object') {
      const today = todayStr();
      let curWeek = '';
      if (typeof BL_EXP !== 'undefined' && BL_EXP.weeklyBounties) {
        try { curWeek = BL_EXP.weeklyBounties(today).week || ''; } catch (e) {}
      }
      if (!curWeek) {
        const dt = new Date(today + 'T12:00:00Z');
        const day = dt.getUTCDay() || 7;
        dt.setUTCDate(dt.getUTCDate() + 4 - day);
        const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
        const wk = Math.ceil((((dt - yearStart) / 86400000) + 1) / 7);
        curWeek = `${dt.getUTCFullYear()}-W${String(wk).padStart(2, '0')}`;
      }
      for (const ck of Object.keys(s.claimedToday)) {
        const v = s.claimedToday[ck];
        const wm = curWeek && ck.match(/^(?:nb|so):(\d{4}-W\d{2}):/);
        if (wm) { if (wm[1] < curWeek) delete s.claimedToday[ck]; continue; }
        if (v === 'forever') continue;
        if (ck.startsWith('star:') && ck !== 'star:' + today) { delete s.claimedToday[ck]; continue; }
        if (ck.startsWith('dunbank_amt:') && !ck.endsWith(':' + today)) { delete s.claimedToday[ck]; continue; }
        if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && v < today) delete s.claimedToday[ck];
      }
    }
    // Always clamp moves <= 10 to satisfy Firebase RTDB bland/exp/$uid/moves validation rule!
    s.moves = Math.max(0, Math.min(10, Math.round(s.moves || 0)));
    s.updatedAt = Date.now();
    try { localStorage.setItem(storageKey(), JSON.stringify(s)); } catch (e) {}
    if (isSandbox()) return s;
    if (typeof ADV !== 'undefined' && ADV.S) { ADV.S.exp = s; }
    // Persist to Firebase RTDB bland/exp/{uid} when signed in & online!
    try {
      if (typeof QE !== 'undefined' && QE.online && QE.user && QE.user.uid && window.CBSNet && CBSNet.rtSet) {
        const snap = Object.assign({}, s), path = 'bland/exp/' + QE.user.uid;
        const syncExp = () => Promise.resolve(CBSNet.rtSet(path, snap))
          .then(() => { if (CBSNet.clearSaveFailure) CBSNet.clearSaveFailure('Breadventure Land'); })
          .catch(e => { if (CBSNet.reportSaveFailure) CBSNet.reportSaveFailure({ area: 'Breadventure Land', detail: (e && e.message) || e, retry: syncExp }); });
        syncExp();
      }
    } catch (e) {}
    return s;
  }

  async function syncFromCloud() {
    try {
      if (isSandbox() || typeof QE === 'undefined' || !QE.online || !QE.user || !QE.user.uid || !window.CBSNet || !CBSNet.rtGet) return false;
      const uidNow = QE.user.uid;
      const remote = await CBSNet.rtGet('bland/exp/' + uidNow);
      if (!QE.user || QE.user.uid !== uidNow) return false;
      if (!remote || typeof remote !== 'object') { cloudSyncedUid = uidNow; return true; }   // brand-new Mainland player: nothing to merge
      if (remote && typeof remote === 'object') {
        const local = load();
        const remoteNewer = (remote.updatedAt || 0) > (local.updatedAt || 0);
        const merged = Object.assign(defaultState(), remoteNewer ? local : remote, remoteNewer ? remote : local);
        // Never lose monotonic progress or unlocked sets across devices (safe against RTDB object-maps)!
        const arr = v => Array.isArray(v) ? v : (v && typeof v === 'object' ? Object.values(v) : []);
        merged.visited = [...new Set([...arr(local.visited), ...arr(remote.visited)])];
        merged.steeds = [...new Set([...arr(local.steeds), ...arr(remote.steeds)])];
        merged.familiars = [...new Set([...(arr(local.familiars).length ? arr(local.familiars) : ['tardigrade']), ...arr(remote.familiars)])];
        merged.charms = [...new Set([...arr(local.charms), ...arr(remote.charms)])];
        merged.questsDone = [...new Set([...arr(local.questsDone), ...arr(remote.questsDone)])];
        merged.bossesDefeated = [...new Set([...arr(local.bossesDefeated), ...arr(remote.bossesDefeated)])];
        merged.notesFound = [...new Set([...arr(local.notesFound), ...arr(remote.notesFound)])];
        merged.expBag = [...new Set([...arr(local.expBag), ...arr(remote.expBag)])];
        merged.keyItems = [...new Set([...arr(local.keyItems), ...arr(remote.keyItems)])];
        merged.cityVisited = [...new Set([...arr(local.cityVisited), ...arr(remote.cityVisited)])];
        merged.cornersVisited = [...new Set([...arr(local.cornersVisited), ...arr(remote.cornersVisited)])];
        merged.museumDonated = [...new Set([...arr(local.museumDonated), ...arr(remote.museumDonated)])];
        merged.dungeonsCleared = [...new Set([...arr(local.dungeonsCleared), ...arr(remote.dungeonsCleared)])];
        if (merged.activeSteed && !merged.steeds.includes(merged.activeSteed)) merged.activeSteed = merged.steeds[0] || null;
        if (merged.activeFamiliar && !merged.familiars.includes(merged.activeFamiliar)) merged.activeFamiliar = merged.familiars[0] || 'tardigrade';
        for (const k of ['bio', 'chem', 'phys', 'rote']) {
          merged.guilds[k] = Math.max((local.guilds && local.guilds[k]) || 0, (remote.guilds && remote.guilds[k]) || 0);
          merged.rep[k] = Math.max((local.rep && local.rep[k]) || 0, (remote.rep && remote.rep[k]) || 0);
        }
        for (const ck of ['mailbag', 'weights', 'notes14', 'swap5', 'snell7', 'clockthief', 'fjordbrine', 'dryicerun', 'espressopost']) {
          merged.chains[ck] = Math.max((local.chains && local.chains[ck]) || 0, (remote.chains && remote.chains[ck]) || 0);
        }
        merged.specialOrders = merged.specialOrders || {};
        for (const sk of new Set([...Object.keys(local.specialOrders || {}), ...Object.keys(remote.specialOrders || {})])) {
          merged.specialOrders[sk] = Math.max((local.specialOrders && local.specialOrders[sk]) || 0, (remote.specialOrders && remote.specialOrders[sk]) || 0);
        }
        merged.firstLabStage = Math.max(local.firstLabStage || 0, remote.firstLabStage || 0);
        /* claims: never let an older copy undo a claim (double-claims) — 'forever' wins, later dates win, counters take the max */
        merged.claimedToday = {};
        const lc = local.claimedToday || {}, rc = remote.claimedToday || {};
        for (const ck of new Set([...Object.keys(lc), ...Object.keys(rc)])) {
          const a = lc[ck], b = rc[ck];
          if (a === undefined || a === null) { merged.claimedToday[ck] = b; continue; }
          if (b === undefined || b === null) { merged.claimedToday[ck] = a; continue; }
          if (a === 'forever' || b === 'forever') merged.claimedToday[ck] = 'forever';
          else if (typeof a === 'number' || typeof b === 'number') merged.claimedToday[ck] = Math.max(+a || 0, +b || 0);
          else merged.claimedToday[ck] = String(a) >= String(b) ? a : b;
        }
        merged.dilemmas = Object.assign({}, remoteNewer ? (local.dilemmas || {}) : (remote.dilemmas || {}), remoteNewer ? (remote.dilemmas || {}) : (local.dilemmas || {}));
        const maxStr = (a, b) => ((a || '') >= (b || '') ? (a || b || null) : b);
        merged.moveDay = maxStr(local.moveDay, remote.moveDay);
        merged.lostFoundDay = maxStr(local.lostFoundDay, remote.lostFoundDay);
        merged.cityGates = {};
        for (const gk of new Set(['west', 'east', 'south', 'north', ...Object.keys(local.cityGates || {}), ...Object.keys(remote.cityGates || {})])) {
          merged.cityGates[gk] = !!((local.cityGates && local.cityGates[gk]) || (remote.cityGates && remote.cityGates[gk]));
        }
        /* one-time buffs are deleted when used, so only the newer copy's buffs count (merging would resurrect used ones) */
        merged.shopBuffs = Object.assign({}, remoteNewer ? (remote.shopBuffs || {}) : (local.shopBuffs || {}));
        if ((local.shopBuffs && local.shopBuffs.bargeDiscount) || (remote.shopBuffs && remote.shopBuffs.bargeDiscount)) {
          merged.shopBuffs.bargeDiscount = true;
        }
        merged.lunchbox = { tested: Object.assign({}, (local.lunchbox && local.lunchbox.tested) || {}, (remote.lunchbox && remote.lunchbox.tested) || {}), day: (remote.lunchbox && remote.lunchbox.day) || local.lunchbox.day || '' };
        merged.moves = Math.max(0, Math.min(10, Math.round(merged.moves || 0)));
        if (typeof BL_EXP !== 'undefined' && BL_EXP.biomeAt && merged.at) {
          const [ac, ar] = String(merged.at).split(',').map(Number);
          const bm = (isNaN(ac) || isNaN(ar)) ? 'sea' : BL_EXP.biomeAt(ac, ar);
          if (['sea', 'lake', 'river', 'mtn', 'wall'].includes(bm) || (bm === 'cliff' && !(merged.steeds || []).includes('pogo') && !(merged.steeds || []).includes('maglev'))) {
            merged.at = '20,28';
            if (!merged.visited.includes('20,28')) merged.visited.push('20,28');
          }
        }
        merged.updatedAt = Math.max(local.updatedAt || 0, remote.updatedAt || 0);
        try { localStorage.setItem(storageKey(), JSON.stringify(merged)); } catch (e) {}
        if (typeof ADV !== 'undefined' && ADV.S) ADV.S.exp = merged;
        cloudSyncedUid = uidNow;
        return true;
      }
    } catch (e) {}
    return false;
  }

  function canActNow() {
    if (typeof window !== 'undefined' && typeof window.BL_EXP_CAN_ACT === 'function') return !!window.BL_EXP_CAN_ACT();
    return true;
  }
  function flushCoins() {
    if (isSandbox()) return;
    try { if (typeof ADV !== 'undefined' && ADV.save) ADV.save(); } catch (e) {}
    try { if (typeof QE !== 'undefined' && QE.online && QE.user && QE.save) Promise.resolve(QE.save(true)).catch(() => {}); } catch (e) {}
  }
  function getCoins() {
    if (!isSandbox() && typeof ADV !== 'undefined' && ADV.S && typeof ADV.S.coins === 'number' && typeof QE !== 'undefined' && QE.user) return ADV.S.coins;
    return load().localCoins || 0;
  }
  function spendCoins(cost) {
    if (!canActNow()) return false;
    if (typeof cost !== 'number' || !isFinite(cost) || cost < 0) return false;
    cost = Math.round(cost);
    if (getCoins() < cost) return false;
    if (!isSandbox() && typeof ADV !== 'undefined' && ADV.S && typeof ADV.S.coins === 'number' && typeof QE !== 'undefined' && QE.user) {
      ADV.S.coins = Math.max(0, ADV.S.coins - cost);
      flushCoins();
      return true;
    }
    const s = load(); s.localCoins = Math.max(0, (s.localCoins || 0) - cost); save(s);
    return true;
  }
  function award({ coins = 0, sci = null, rep = 0, onceKey = null, permanent = false } = {}) {
    if (!canActNow()) return { ok: false, msg: 'View-only mode — reconnect to save progress!' };
    const s = load(), today = todayStr();
    if (onceKey) {
      const prev = s.claimedToday[onceKey];
      if (prev === 'forever' || (!permanent && prev === today)) return { ok: false, msg: permanent ? 'Already claimed!' : 'Already claimed today!' };
      s.claimedToday[onceKey] = permanent ? 'forever' : today;
    }
    // Apply real progression multipliers: Balanced Lunchbox (+15%, or +25% for Compost Whisperer!), Herbarium Bundle (+15% forage!), Lucky Pencil (+10%), Familiars & Rank 3 Classes!
    const lunchDone = FOOD_SAMPLES.every(x => s.lunchbox && s.lunchbox.tested && s.lunchbox.tested[x.id]);
    const lunchPct = lunchDone ? (s.activeClass === 'compost' ? 0.25 : 0.15) : 0;
    const herbDone = ['hypha', 'guardfern', 'turgidturnip', 'zeroapple'].every(x => (s.museumDonated || []).includes(x));
    const herbBonus = (herbDone && onceKey && /^(den|odd|cove):/.test(onceKey)) ? 0.15 : 0;
    let grantHerbMove = false;
    if (herbDone && onceKey && /^(odd|cove|valley_spring)/.test(onceKey) && s.claimedToday['herb_move'] !== today) {
      s.claimedToday['herb_move'] = today;
      grantHerbMove = true;
    }
    const petriBonus = (s.activeFamiliar === 'petri' && onceKey && /^(den|odd):/.test(onceKey)) ? 0.15 : 0;
    const albinoCoinBonus = s.activeFamiliar === 'albinoaxolotl' ? 0.10 : 0;
    const kgBonus = (s.activeFamiliar === 'kg' && sci === 'phys') ? 0.20 : 0;
    const clsCoinBonus = (s.activeClass === 'juggler' && onceKey && /^boss:/.test(onceKey) ? 0.20 : 0)
      + (s.activeClass === 'protractor' && sci === 'phys' ? 0.25 : 0)
      + (s.activeClass === 'ponddip' && onceKey && /^cove:/.test(onceKey) ? 0.25 : 0);
    const clsRepBonus = (s.activeClass === 'pendulum' ? 0.20 : 0)
      + (s.activeClass === 'ponddip' && onceKey && /^(cove|den):/.test(onceKey) ? 0.20 : 0);
    const mult = 1 + lunchPct + herbBonus + ((s.charms || []).includes('pencil') ? 0.10 : 0) + petriBonus + albinoCoinBonus + clsCoinBonus;
    const finalCoins = coins > 0 ? Math.round(coins * mult) : 0;
    const finalRep = rep > 0 ? Math.round(rep * (1 + lunchPct + kgBonus + clsRepBonus)) : 0;
    // Gold Star Sticker charm: +10 real revision XP on first 3 rewards/day!
    if (!isSandbox() && (s.charms || []).includes('star') && typeof QE !== 'undefined' && QE.earn) {
      const starKey = 'star:' + today;
      const used = s.claimedToday[starKey] || 0;
      if (used < 3) { s.claimedToday[starKey] = used + 1; try { QE.earn({ xp: 10 }); } catch (e) {} }
    }
    // Regenerating Axolotl (+2 HP), Albino Axolotl Sovereign (+4 HP) & Symbiont Ranger Class (+3 HP) after Den/Boss/Dungeon victories!
    const healWin = (s.activeFamiliar === 'albinoaxolotl' && onceKey && /^(den|boss|dun):/.test(onceKey) ? 4 : s.activeFamiliar === 'axolotl' && onceKey && /^(den|boss):/.test(onceKey) ? 2 : 0)
      + (s.activeClass === 'symbiont' && onceKey && /^(den|boss|dun):/.test(onceKey) ? 3 : 0);
    if (!isSandbox() && healWin > 0 && typeof ADV !== 'undefined' && ADV.S && typeof ADV.S.health === 'number') {
      const cap = (ADV.stats && ADV.stats().hp) || 30;
      ADV.S.health = Math.min(cap, ADV.S.health + healWin);
      try { if (ADV.save) ADV.save(); } catch (e) {}
      try { if (typeof BL !== 'undefined' && BL.uid && BL.saveMine) Promise.resolve(BL.saveMine({ health: ADV.S.health }, { healthDelta: healWin, healthCap: cap })).then(() => { if (window.BL_SYNC_SAVED) window.BL_SYNC_SAVED(); }).catch(e => { try { if (window.BL_SAVE_FAILED) window.BL_SAVE_FAILED('Saving to Breadventure Land', e); } catch (x) {} }); } catch (e) {}
    }
    if (finalCoins > 0) {
      if (!isSandbox() && typeof ADV !== 'undefined' && ADV.S && typeof ADV.S.coins === 'number' && typeof QE !== 'undefined' && QE.user) {
        ADV.S.coins += finalCoins;
        flushCoins();
      } else {
        s.localCoins = (s.localCoins || 0) + finalCoins;
      }
    }
    let rankedUp = '';
    if (sci && finalRep > 0 && s.rep[sci] != null) {
      const before = s.guilds[sci] || 0;
      s.rep[sci] = (s.rep[sci] || 0) + finalRep;
      const after = Math.max(before, rankFromRep(s.rep[sci]));
      s.guilds[sci] = after;
      if (after > before) rankedUp = ` 🎉 Promoted to Rank ${after}!`;
    }
    save(s);
    if (grantHerbMove) addMoves(1);
    return { ok: true, coins: finalCoins, rep: finalRep, rankedUp, herbMove: grantHerbMove };
  }
  function getMoves() {
    if (!isSandbox() && typeof ADV !== 'undefined' && ADV.S && typeof ADV.S.moves === 'number' && typeof QE !== 'undefined' && QE.user) return ADV.S.moves;
    return load().moves || 0;
  }
  let moveSaveChain = Promise.resolve();
  function spendMoves(count = 1) {
    if (!canActNow()) return false;
    if (!isSandbox() && typeof ADV !== 'undefined' && ADV.adminFreeMoves && ADV.adminFreeMoves()) return true;
    count = Math.max(1, Math.round(count || 1));
    if (getMoves() < count) return false;
    if (!isSandbox() && typeof ADV !== 'undefined' && ADV.S && typeof ADV.S.moves === 'number' && typeof QE !== 'undefined' && QE.user) {
      let bonusSpent = 0;
      for (let i = 0; i < count; i++) {
        if (ADV.S.moves - (ADV.S.bonus || 0) <= 0 && (ADV.S.bonus || 0) > 0) {
          ADV.S.bonus = Math.max(0, (ADV.S.bonus || 0) - 1);
          bonusSpent++;
        }
        ADV.S.moves = Math.max(0, ADV.S.moves - 1);
      }
      const normalMoves = Math.max(0, Math.min(10, ADV.S.moves - (ADV.S.bonus || 0)));
      try { if (ADV.save) ADV.save(); } catch (e) {}
      try {
        if (typeof BL !== 'undefined' && BL.uid && BL.saveMine) {
          moveSaveChain = moveSaveChain.then(() => BL.saveMine({ moves: normalMoves }, bonusSpent ? { bonusSpent } : {})).then(() => { if (window.BL_SYNC_SAVED) window.BL_SYNC_SAVED(); }).catch(e => { try { if (window.BL_SAVE_FAILED) window.BL_SAVE_FAILED('Saving to Breadventure Land', e); } catch (x) {} });
        }
      } catch (e) {}
      return true;
    }
    const s = load(); s.moves = Math.max(0, (s.moves || 0) - count); save(s);
    return true;
  }
  const spendMove = () => spendMoves(1);

  /* Live Gate Evaluator — directly connects Guild Ranks & Steeds to the 8 Pacing Gates on the 60×38 Map! */
  function checkGate(gateId, st) {
    const s = st || load();
    const g = s.guilds || {}, stArr = s.steeds || [], qDone = s.questsDone || [], bDef = s.bossesDefeated || [];
    const maxRank = Math.max(g.bio || 0, g.chem || 0, g.phys || 0, g.rote || 0);
    if (gateId === 'G1W' || gateId === 'G1E') {
      const ch = (typeof ADV !== 'undefined' && ADV.S && typeof ADV.S.chapter === 'number') ? ADV.S.chapter : null;
      const isAdmin = typeof ADV !== 'undefined' && ADV.isAdmin && ADV.isAdmin();
      const isDev = (typeof location !== 'undefined' && /^staging--|^deploy-preview-|^localhost$|^127\.0\.0\.1$/.test(location.hostname));
      if (ch != null && ch >= 3) return { open: true, why: 'Chapter 2 complete — mainland crossing open!' };
      if (isAdmin) return { open: true, why: 'Teacher / Admin preview access enabled!' };
      if (ch === null && isDev) return { open: true, why: 'Staging preview mode (beat Chapter 2 bosses on Cakeland to open live).' };
      return { open: false, why: 'Beat all 3 Chapter 2 bosses on Cakeland Island (Superbug, Rust Wyrm & Half-Life Horror) to unlock Chapter 3!' };
    }
    if (gateId === 'G3') return (g.bio >= 2 || stArr.includes('mower'))
      ? { open: true, why: stArr.includes('mower') ? 'Cleared with Overclocked Lawnmower!' : 'Cleared with Compost Rank 2 Shears!' }
      : { open: false, why: 'Needs Compost Guild Rank 2 OR Overclocked Lawnmower steed.' };
    if (gateId === 'G4') return (g.bio >= 2 || bDef.includes('mito'))
      ? { open: true, why: 'Tidal sluice opened!' }
      : { open: false, why: 'Needs Compost Rank 2 OR beating The Misplaced Mitochondrion.' };
    if (gateId === 'G5') return (g.chem >= 2 || (s.shopBuffs && s.shopBuffs.wax) || s.activeFamiliar === 'tardigrade')
      ? { open: true, why: s.activeFamiliar === 'tardigrade' ? 'Protected by Moss Piglet (Tardigrade) hazard resistance!' : (s.shopBuffs && s.shopBuffs.wax) ? 'Protected by Salt-Spray Poncho Wax!' : 'Protected by Periodic League Rank 2 Gear!' }
      : { open: false, soft: true, why: 'Stinging Alkali Mist: Bring Periodic Rank 2 gear, Sal\'s Salt-Spray Poncho Wax, or your Tardigrade familiar (or brave the mist with healing brews!).' };
    if (gateId === 'G6') return (stArr.includes('pogo') || stArr.includes('maglev') || qDone.includes('faultline'))
      ? { open: true, why: 'Cleared with Sentient Pogo Stick / Maglev Sledge or Fault-Line Passage!' }
      : { open: false, why: 'Needs Sentient Pogo Stick (or Maglev Sledge) OR clearing the Fault-Line Passage.' };
    if (gateId === 'G7') return (g.phys >= 2 || qDone.includes('pneumatic') || qDone.includes('faultline'))
      ? { open: true, why: qDone.includes('pneumatic') ? 'Unlocked via First-Lab Pneumatic Tube!' : qDone.includes('faultline') ? 'Switchbacks balanced with the Calibration Weights!' : 'Switchbacks aligned with Newtonians Rank 2 Tool!' }
      : { open: false, why: 'Needs Newtonians Guild Rank 2, clearing the First-Lab Pneumatic Tube, or recovering the Three Calibration Weights.' };
    if (gateId === 'G8') return (maxRank >= 3 || qDone.includes('obsidian') || qDone.includes('mailbag'))
      ? { open: true, why: maxRank >= 3 ? 'Valid Guild Rank 3 Candidate Number accepted!' : qDone.includes('mailbag') ? 'Admitted via Barnaby\'s Emergency Mailbag Pass!' : 'Bypassed via Obsidian Smugglers\' Tunnel!' }
      : { open: false, why: 'Needs Rank 3 in any Guild (OR sneak via Obsidian Smugglers\' Tunnel).' };
    return { open: true, why: '' };
  }

  function testFood(sampleId, reagentId) {
    if (!canActNow()) return { ok: false, msg: '🔒 View-only mode — reconnect to save lab tests.' };
    const s = load();
    const f = FOOD_SAMPLES.find(x => x.id === sampleId);
    if (!f) return { ok: false, msg: 'Unknown sample.' };
    if (f.reagent !== reagentId) return { ok: false, msg: `No colour change on ${f.name} with that reagent — check your food tests!` };
    s.lunchbox.tested[sampleId] = true;
    save(s);
    const done = FOOD_SAMPLES.every(x => s.lunchbox.tested[x.id]);
    return { ok: true, msg: f.result + (done ? ' 🍱 BALANCED LUNCHBOX COMPLETE (+15% Coins & Guild Rep Buff!)' : ''), allDone: done };
  }

  function claimLostFound(dateStr) {
    if (!canActNow()) return { ok: false, msg: '🔒 View-only mode — reconnect to rummage Lost & Found.' };
    const s = load();
    const d = dateStr || todayStr();
    if (s.lostFoundDay === d) return { ok: false, msg: 'You already rummaged the Lost & Found bin today — come back tomorrow!' };
    s.lostFoundDay = d; save(s);
    let h = 2166136261; for (let i = 0; i < d.length; i++) { h ^= d.charCodeAt(i); h = Math.imul(h, 16777619); }
    const prize = LOST_FOUND_POOL[(h >>> 0) % LOST_FOUND_POOL.length];
    if (prize.coins) award({ coins: prize.coins });
    if (prize.moves) addMoves(prize.moves);
    return { ok: true, msg: 'You fished out ' + prize.text + '!' };
  }

  /* Interactive Lab City Hub Modal/Drawer */
  function renderHub(panelEl, tab, onStateChange, onJumpZone) {
    const s = load();
    const isDev = (typeof location !== 'undefined' && /^staging--|^deploy-preview-|^localhost$|^127\.0\.0\.1$/.test(location.hostname));
    const allDone = FOOD_SAMPLES.every(x => s.lunchbox.tested[x.id]);
    const tabBtn = (id, lbl) => `<button type="button" data-htab="${id}" style="padding:5px 9px;font:700 12px Barlow;border:1.5px solid #111;background:${tab === id ? '#facc15' : '#fff'};cursor:pointer">${lbl}</button>`;

    let body = '';
    if (tab === 'guilds') {
      body = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px">` + GUILDS.map(g => {
        const rk = s.guilds[g.id] || 0, rep = s.rep[g.id] || 0, nextReq = RANK_THRESH[Math.min(5, rk + 1)] || 280;
        return `<div style="border:2px solid #111;border-top:5px solid ${g.col};padding:8px 10px;background:#fff">
          <div style="display:flex;justify-content:space-between;align-items:center"><b>${g.name}</b><span style="font:800 11px ui-monospace,monospace;background:#111;color:#facc15;padding:2px 6px">RANK ${rk}/5 · ${rep}/${nextReq} REP</span></div>
          <div style="font-size:12px;color:#52525b;margin:2px 0 6px">${g.leader} · ${g.hq}</div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px">
            ${rk === 0 ? `<button type="button" data-gjoin="${g.id}" style="padding:4px 8px;font:700 12px Barlow;border:1.5px solid #111;background:#dcfce7;cursor:pointer">Join Guild (Rank 1)</button>` : '<span style="font-size:11.5px;color:#15803d;font-weight:700">Earn Rep from Wild Creatures, Guardians &amp; Dungeons!</span>'}
            <button type="button" data-garc="arc_${g.id}" style="padding:3px 8px;font:800 11.5px Barlow;border:1.5px solid #111;background:${(s.questsDone || []).includes('arc_' + g.id) ? '#dcfce7' : '#fef08a'};color:#111;cursor:pointer">${(s.questsDone || []).includes('arc_' + g.id) ? '💬 Guild Story ✓' : '💬 Guild Story (+120c)'}</button>
            ${isDev && rk < 5 ? `<button type="button" data-gup="${g.id}" style="padding:3px 7px;font:700 11px Barlow;border:1px dashed #666;background:#fef9c3;cursor:pointer">🛠 Staging +1 Rank</button>` : ''}
          </div>
          ${rk >= 3 ? `<div style="font-size:12px;border-top:1px dashed #ccc;padding-top:5px"><b>Rank 3 Specialisation:</b><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">${g.classes.map(c => `<button type="button" data-cls="${c.id}" title="${c.perk}" style="padding:3px 6px;font:700 11.5px Barlow;border:1.5px solid #111;background:${s.activeClass === c.id ? '#111' : '#f6f4ee'};color:${s.activeClass === c.id ? '#facc15' : '#111'};cursor:pointer">${c.name}</button>`).join('')}</div></div>` : '<div style="font-size:11.5px;color:#71717a">Reach Rank 3 (100 Rep) to unlock Guild Specialisations &amp; a Candidate Number for the Over-Polite Turnstile!</div>'}
        </div>`;
      }).join('') + `</div>`;
    } else if (tab === 'mall') {
      const bagSet = new Set([...(s.expBag || []), ...((!isSandbox() && typeof ADV !== 'undefined' && ADV.S && ADV.S.bag) || [])]);
      const dow = new Date(todayStr() + 'T12:00:00Z').getUTCDay();
      const mallLuxPool = [
        { id: 'cakemonocle', name: 'Professor Cake\'s Spare Brass Monocle', cost: 340, days: [1, 3, 5, 0], tag: '📅 MON/WED/FRI/SUN', desc: 'Rare Head (+3 MAG · +15% Coins)' },
        { id: 'goldlabcoat', name: 'Golden Lab Coat of 0 kJ/g', cost: 650, days: [2, 4, 6, 0], tag: '💎 RARE LUXURY · TUE/THU/WKND', desc: 'Mythic Top (+3 MAG · +1 HP · +25% Coins)' },
        { id: 'platinummetre', name: 'Solid Platinum Standard Metre (100.00 cm)', cost: 850, days: [5, 6, 0], tag: '💎 FRI–SUN ULTRA-RARE', desc: 'Mythic 2H (+6 STR · +2 HP · +20% Boss Dmg)' },
        { id: 'solenoidstaff', name: 'Overcharged Solenoid Staff', cost: 460, days: [1, 2, 3, 4], tag: '📅 WEEKDAY LUXURY', desc: 'Lowkey Iconic Hand (+2 STR · +1 MAG · +20% Coins)' }
      ];
      const steedImg = id => (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.steedSprite) ? window.BV_STUDIO.steedSprite(id) : '';
      const charmImg = id => (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.charmSprite) ? window.BV_STUDIO.charmSprite(id) : '';
      const curSteedObj = STEEDS.find(x => x.id === s.activeSteed);
      const curFamObj = FAMILIARS.find(x => x.id === s.activeFamiliar);
      const ridePreviewSvg = (typeof BL_EXP !== 'undefined' && BL_EXP.renderPlayerToken)
        ? `<svg viewBox="-38 -56 88 76" width="88" height="76" style="background:#8cc65b;border:2px solid #111;border-radius:4px;flex:none" aria-label="Your adventurer riding your active steed"><polygon points="0,-24 28,-10 28,12 0,26 -28,12 -28,-10" fill="#a7dc74" stroke="#6aa340" stroke-width="1.5"/>${BL_EXP.renderPlayerToken(0, 2, { steedId: s.activeSteed, familiarId: s.activeFamiliar })}</svg>`
        : '';
      body = `<div style="margin-bottom:8px;font-size:13px"><b>Captains Till &amp; Bell's Mall · Your Coins: <span style="color:#b45309">${getCoins()}c</span></b> (Pick up the <b>Overclocked Lawnmower</b> for the Greenhouse brambles, the <b>Sentient Pogo Stick</b> for Granite Ridge, or save up for rare Steeds &amp; rotating curios!)</div>
        ${ridePreviewSvg ? `<div style="display:flex;gap:10px;align-items:center;margin-bottom:8px;padding:7px 9px;background:#f0fdf4;border:2px solid #15803d">${ridePreviewSvg}<div style="font-size:12.5px"><b>🐎 Currently Mounted on Map:</b> ${curSteedObj ? curSteedObj.name : 'On Foot (click any Steed below to mount!)'}<br><b>🐾 Active Familiar:</b> ${curFamObj ? curFamObj.name : 'None'}</div></div>` : ''}
        <div id="mallMsg" style="font-size:12.5px;font-weight:700;color:#dc2626;margin-bottom:6px"></div>
        <div style="margin-bottom:10px;padding:8px 10px;background:#fffbeb;border:2px solid #b45309">
          <b style="font-size:13px;color:#9a3412">💎 Upper-Tier Rotating Luxury Counter (Changes by Day of Week!)</b>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(235px,1fr));gap:6px;margin-top:6px">${mallLuxPool.map(lx => {
            const own = bagSet.has(lx.id);
            const inToday = lx.days.includes(dow);
            const pxUrl = (typeof PIXEL !== 'undefined' && PIXEL.has && PIXEL.has(lx.id)) ? PIXEL.item(lx.id) : '';
            return `<div style="border:1.5px solid ${inToday ? '#b45309' : '#d6d3d1'};padding:6px 8px;background:${own ? '#dcfce7' : inToday ? '#fff' : '#fafaf9'};opacity:${inToday || own ? '1' : '.72'};display:flex;gap:8px;align-items:flex-start">
              ${pxUrl ? `<img src="${pxUrl}" alt="${lx.name}" width="44" height="44" style="image-rendering:pixelated;background:#fef9c3;border:1.5px solid #111;border-radius:3px;padding:2px;flex:none">` : ''}
              <div style="flex:1;min-width:0">
                <div style="display:flex;justify-content:space-between;gap:4px"><b>${lx.name}</b><b style="color:#9a3412;white-space:nowrap">${lx.cost}c</b></div>
                <div style="display:inline-block;margin:2px 0;padding:1px 5px;font:800 10px ui-monospace,monospace;background:${inToday ? '#111' : '#71717a'};color:#facc15">${inToday ? '✓ TODAY · ' : ''}${lx.tag}</div>
                <div style="font-size:11.5px;color:#52525b;margin:2px 0 5px">${lx.desc}</div>
                <button type="button" data-mlux="${lx.id}:${lx.cost}" ${own || !inToday ? 'disabled' : ''} style="padding:3px 7px;font:700 11.5px Barlow;border:1.5px solid #111;background:${own ? '#16a34a' : inToday ? '#f59e0b' : '#e4e4e7'};color:${own ? '#fff' : '#111'};cursor:${own || !inToday ? 'default' : 'pointer'}">${own ? 'Owned in Wardrobe ✓' : inToday ? `Buy Luxury (${lx.cost}c)` : 'Not in stock today'}</button>
              </div>
            </div>`;
          }).join('')}</div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(235px,1fr));gap:7px">` +
        STEEDS.map(st => {
          const own = s.steeds.includes(st.id), act = s.activeSteed === st.id;
          const imgUrl = steedImg(st.id);
          return `<div style="border:${st.luxury ? '2px solid #b45309' : '1.5px solid #111'};padding:7px 9px;background:${act ? '#fef9c3' : st.luxury ? '#fffbeb' : '#fff'};display:flex;gap:8px;align-items:flex-start">
            ${imgUrl ? `<img src="${imgUrl}" alt="${st.name}" width="48" height="48" style="image-rendering:pixelated;background:#f4f1e6;border:1.5px solid #111;border-radius:3px;flex:none">` : `<span style="font-size:26px;flex:none">${st.ic}</span>`}
            <div style="flex:1;min-width:0">
              <b>${st.name}</b> ${st.luxury ? '<span style="font:800 10px ui-monospace,monospace;background:#111;color:#facc15;padding:1px 5px">LUXURY</span>' : ''}<div style="font-size:12px;color:#52525b;margin:2px 0 5px">${st.perk}</div>
              <button type="button" data-steed="${st.id}" style="padding:3px 8px;font:700 11.5px Barlow;border:1.5px solid #111;background:${act ? '#111' : own ? '#dcfce7' : st.luxury ? '#f59e0b' : '#fde047'};color:${act ? '#facc15' : '#111'};cursor:pointer">${act ? 'Riding ✓' : own ? 'Mount Steed' : `Buy (${st.cost}c)`}</button>
            </div>
          </div>`;
        }).join('') + `</div>
        <div style="margin-top:10px;border-top:1px dashed #ccc;padding-top:8px">
          <b style="font-size:13px">✏️ Pencil Case Charms (Passive Perks)</b>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:6px;margin-top:5px">` +
        CHARMS.map(ch => {
          const own = (s.charms || []).includes(ch.id);
          const cUrl = charmImg(ch.id);
          return `<div style="border:1.5px solid #111;padding:6px 8px;background:${own ? '#dcfce7' : '#fff'};display:flex;gap:7px;align-items:flex-start">
            ${cUrl ? `<img src="${cUrl}" alt="${ch.name}" width="34" height="34" style="image-rendering:pixelated;background:#f4f1e6;border:1.5px solid #111;border-radius:3px;padding:2px;flex:none">` : `<span style="font-size:20px;flex:none">${ch.ic}</span>`}
            <div style="flex:1;min-width:0">
              <b>${ch.name}</b><div style="font-size:11.5px;color:#52525b;margin:2px 0 4px">${ch.perk}</div>
              <button type="button" data-charm="${ch.id}" ${own ? 'disabled' : ''} style="padding:3px 7px;font:700 11px Barlow;border:1.5px solid #111;background:${own ? '#16a34a' : '#fde047'};color:${own ? '#fff' : '#111'};cursor:${own ? 'default' : 'pointer'}">${own ? 'Owned ✓' : `Buy (${ch.cost}c)`}</button>
            </div>
          </div>`;
        }).join('') + `</div></div>
        <div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap;align-items:center">
          <button type="button" id="hubLostBtn" style="padding:5px 10px;font:700 12.5px Barlow;border:2px solid #111;background:#ede9fe;cursor:pointer">📦 Rummage Lab City Lost &amp; Found (Daily)</button>
          <span id="hubLostOut" style="font-size:12.5px;font-weight:700;color:#4c1d95"></span>
        </div>`;
    } else if (tab === 'familiars') {
      const famImg = id => (typeof window !== 'undefined' && window.BV_STUDIO && window.BV_STUDIO.familiarSprite) ? window.BV_STUDIO.familiarSprite(id) : '';
      body = `<div style="margin-bottom:6px;font-size:13px"><b>Lab Companions / Familiars · Coins: <span style="color:#b45309">${getCoins()}c</span></b> <span id="famMsg" style="color:#dc2626;font-weight:700;margin-left:6px"></span></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(235px,1fr));gap:7px">` +
        FAMILIARS.map(f => {
          const own = (s.familiars || ['tardigrade']).includes(f.id), act = s.activeFamiliar === f.id;
          const imgUrl = famImg(f.id);
          return `<div style="border:${f.luxury ? '2px solid #7c3aed' : '1.5px solid #111'};padding:7px 9px;background:${act ? '#fef9c3' : f.luxury ? '#faf5ff' : '#fff'};display:flex;gap:8px;align-items:flex-start">
            ${imgUrl ? `<img src="${imgUrl}" alt="${f.name}" width="44" height="44" style="image-rendering:pixelated;background:#f4f1e6;border:1.5px solid #111;border-radius:3px;padding:2px;flex:none">` : `<span style="font-size:24px;flex:none">${f.ic}</span>`}
            <div style="flex:1;min-width:0">
              <b>${f.name}</b> <span style="font-size:11px;text-transform:uppercase;color:#7c3aed;font-weight:700">${f.sci}</span> ${f.luxury ? '<span style="font:800 9.5px ui-monospace,monospace;background:#7c3aed;color:#fff;padding:1px 4px">LUXURY</span>' : ''}
              <div style="font-size:12px;color:#52525b;margin:2px 0 5px">${f.perk}</div>
              <button type="button" data-fam="${f.id}" style="padding:3px 8px;font:700 11.5px Barlow;border:1.5px solid #111;background:${act ? '#111' : own ? '#dcfce7' : f.luxury ? '#a855f7' : '#fde047'};color:${act ? '#facc15' : f.luxury && !own ? '#fff' : '#111'};cursor:pointer">${act ? 'Active Familiar ✓' : own ? 'Set Active' : `Adopt (${f.cost}c)`}</button>
            </div>
          </div>`;
        }).join('') + `</div>`;
    } else if (tab === 'lunchbox') {
      const courseLbl = (window.CBSCourse && CBSCourse.label) || 'Science (Double Award)';
      body = `<div style="margin-bottom:8px;font-size:13px"><b>Biomolecule Lunchbox Lab (${courseLbl} · Food Tests)</b> — Test each mystery forage sample with the right reagent to unlock the <b>Balanced Lunchbox (+15% Coins &amp; Guild Rep Buff)</b>! ${allDone ? '<span style="color:#16a34a;font-weight:800">✓ ALL 4 TESTED!</span>' : ''}</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px">` +
        FOOD_SAMPLES.map(f => {
          const ok = !!s.lunchbox.tested[f.id];
          return `<div style="border:1.5px solid #111;padding:8px 9px;background:${ok ? '#dcfce7' : '#fff'}">
            <b>${f.name}</b> ${ok ? `<span style="color:#15803d;font-size:12px;font-weight:800">✓ ${f.group}</span>` : ''}
            <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:5px">${REAGENTS.map(r => `<button type="button" data-fs="${f.id}" data-rg="${r.id}" style="padding:3px 6px;font:700 11px Barlow;border:1px solid #111;background:#f8fafc;cursor:pointer">${r.name}</button>`).join('')}</div>
          </div>`;
        }).join('') + `</div><div id="hubFoodOut" style="margin-top:7px;font-size:13px;font-weight:700;color:#14532d"></div>`;
    } else if (tab === 'pigeon') {
      const cg = s.cityGates || {};
      const vis = s.visited || [];
      const hasLabCity = !!(cg.west || cg.south || cg.east || cg.north || vis.some(k => { const [c, r] = k.split(',').map(Number); return c >= 23 && c <= 33 && r >= 13 && r <= 20; }));
      const perches = [
        { id: 'fungal', name: 'Deep Fungal Woods (Compost HQ)', ok: true, why: 'Reached west across The Broken Bridge.' },
        { id: 'shallows', name: 'Copper Sulphate Shallows (Periodic HQ)', ok: true, why: 'Reached east through The Ancient Gate.' },
        { id: 'labcity', name: 'Lab City (Main Perch)', ok: hasLabCity, why: 'Unlock Lab City West Gate (22,18) OR South Gate (33,20) first!' },
        { id: 'clock', name: 'Clockwork Clockfields', ok: !!cg.east, why: 'Unlock Lab City East Gate (34,17) to reach Clockwork Clockfields!' },
        { id: 'valley', name: 'The Equilibrium Valley', ok: !!cg.north, why: 'Unlock Lab City North Gate (27,12) to reach Equilibrium Valley!' },
        { id: 'prism', name: 'Prism Peaks (Newtonians HQ)', ok: checkGate('G7', s).open, why: checkGate('G7', s).why },
        { id: 'crammer', name: 'The Syllabus (Crammer\'s HQ)', ok: checkGate('G8', s).open || (s.questsDone || []).includes('mailbag'), why: checkGate('G8', s).why }
      ];
      body = `<div style="margin-bottom:6px;font-size:13px"><b>🕊️ Barnaby's Pigeon Post Fast-Travel Network</b> — Fly straight to any perch you've already discovered on foot (0 moves!):</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${perches.map(p => {
          return `<button type="button" data-fly="${p.id}" ${p.ok ? '' : 'disabled'} title="${p.ok ? 'Fly here now (0 moves)' : p.why}" style="padding:6px 10px;font:700 12.5px Barlow;border:2px solid #111;background:${p.ok ? '#fffdf5' : '#e5e7eb'};opacity:${p.ok ? '1' : '.55'};cursor:${p.ok ? 'pointer' : 'not-allowed'}">${p.ok ? '🕊️ Fly to ' : '🔒 Locked: '}${p.name}</button>`;
        }).join('')}</div>`;
    }

    const cakeDone = (s.questsDone || []).includes('cake_partner');
    const vanceDone = (s.questsDone || []).includes('vance_ally');
    const gogDone = (s.questsDone || []).includes('goggles_walkout');
    const secondLab = (typeof BL_END !== 'undefined' && BL_END.isSecondLab) ? BL_END.isSecondLab(s) : false;
    const awakened = (s.questsDone || []).includes('crumbmaw_awakened');
    const cg = s.cityGates || {};
    const cgOpen = ['west', 'north', 'east', 'south'].filter(k => cg[k]).length;
    const storyStrip = `<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:6px 9px;margin-bottom:8px;background:${secondLab ? '#dcfce7' : '#fffbeb'};border:1.5px solid ${secondLab ? '#16a34a' : '#ca8a04'};font-size:12px">
      ${secondLab ? `<button type="button" id="hubPlaqueBtn" style="padding:3px 8px;font:900 12px Barlow;border:1.5px solid #111;background:#fde047;color:#111;cursor:pointer">🏛️ THE SECOND LAB Plaque</button>` : ''}
      ${(secondLab || isDev) ? `<button type="button" id="hubFinaleBtn" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:${awakened ? '#16a34a' : '#7c3aed'};color:#fff;cursor:pointer">${awakened ? '🐉 Crumbmaw Awakened ✓' : '🐉 Crumbmaw Finale →'}</button>` : ''}
      <button type="button" id="hubCakeBtn" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:${cakeDone ? '#dcfce7' : '#facc15'};color:#111;cursor:pointer">${cakeDone ? '🤝 Professor Cake (Partner ✓)' : '🥽 Confront Professor Cake (Missing Goggle!)'}</button>
      <button type="button" id="hubGogBtn" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:${gogDone ? '#dcfce7' : '#fed7aa'};color:#111;cursor:pointer">${gogDone ? '🥽 Goggles Union ✓' : '🪧 Goggles Union Walkout!'}</button>
      <button type="button" id="hubMuseumBtn" style="padding:3px 8px;font:800 12px Barlow;border:1.5px solid #111;background:#ede9fe;color:#4c1d95;cursor:pointer">🏛️ Specimen Hall (${(s.museumDonated || []).length}/16)</button>
      <span style="font-weight:700;color:#713f12">🚪 ${secondLab ? 'Second Lab' : 'Lab City'} Gates: <b>${cgOpen}/4</b> open</span>
      <span style="font-weight:700;color:${vanceDone ? '#15803d' : '#9f1239'}">✒️ Prefect Vance: <b>${vanceDone ? 'Reluctant Ally ✓' : 'Patrolling Clockfields (35,15)'}</b></span>
    </div>`;
    panelEl.innerHTML = `
      <div style="background:#f6f4ee;color:#111;border-bottom:2px solid #111;padding:10px 12px">
        ${storyStrip}
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px">
          <div style="display:flex;gap:5px;flex-wrap:wrap">
            ${tabBtn('guilds', '🏛 4 Guilds & Classes')}
            ${tabBtn('mall', '🛍️ Mall, Steeds & Lost/Found')}
            ${tabBtn('familiars', '🐾 Familiars')}
            ${tabBtn('lunchbox', '🍱 Biomolecule Lunchbox')}
            ${tabBtn('pigeon', '🕊️ Pigeon Post')}
          </div>
          <button type="button" id="hubCloseBtn" style="padding:4px 9px;font:800 12px Barlow;border:1.5px solid #111;background:#111;color:#fff;cursor:pointer">✕ Close Hub</button>
        </div>
        ${tab === 'mall' ? `<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px;padding:7px 9px;background:#fffaf0;border:2px solid #111">
          <img src="/img/breadventure/px-labcity-mall.webp?v=20261215b" alt="Captains Till &amp; Bell's Mall" style="width:min(240px,100%);aspect-ratio:16/9;object-fit:cover;border:2px solid #111;image-rendering:pixelated;flex:none">
          <div style="flex:1;min-width:200px;font-size:13px"><b>🛍️ Captains Till &amp; Bell's Mall</b><div style="color:#52525b;margin-top:2px">Lab City's grand two-tier Guild Emporium — browse steeds, charms, Barnaby's daily Lost &amp; Found, and get your Form 42-B counter-stamped at the notary desk!</div></div>
        </div>` : ''}
        ${tab === 'pigeon' ? `<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px;padding:7px 9px;background:#f0f9ff;border:2px solid #111">
          <img src="/img/breadventure/px-barnaby-perch.webp?v=20261215b" alt="Barnaby's Perch &amp; Pigeon Post Hub" style="width:min(240px,100%);aspect-ratio:16/9;object-fit:cover;border:2px solid #111;image-rendering:pixelated;flex:none">
          <div style="flex:1;min-width:200px;font-size:13px"><b>🕊️ Barnaby's Perch &amp; Pigeon Post</b><div style="color:#52525b;margin-top:2px">Lab City's rooftop dovecote! Goggled carrier pigeons ferry adventurers across every unlocked biome perch for 0 moves.</div></div>
        </div>` : ''}
        ${body}
      </div>
    `;

    panelEl.querySelectorAll('[data-htab]').forEach(b => b.onclick = () => renderHub(panelEl, b.dataset.htab, onStateChange, onJumpZone));
    const hcBtn = panelEl.querySelector('#hubCloseBtn');
    if (hcBtn) hcBtn.onclick = () => { panelEl.hidden = true; };
    const plqBtn = panelEl.querySelector('#hubPlaqueBtn');
    if (plqBtn && typeof BL_END !== 'undefined' && BL_END.openSecondLabPlaque) {
      plqBtn.onclick = () => BL_END.openSecondLabPlaque();
    }
    const finBtn = panelEl.querySelector('#hubFinaleBtn');
    if (finBtn && typeof BL_END !== 'undefined' && BL_END.openCrumbmawFinale) {
      finBtn.onclick = () => BL_END.openCrumbmawFinale(panelEl, () => { if (onStateChange) onStateChange(); });
    }
    const cakeBtn = panelEl.querySelector('#hubCakeBtn');
    if (cakeBtn && typeof BL_END !== 'undefined' && BL_END.openCakeConfrontation) {
      cakeBtn.onclick = () => BL_END.openCakeConfrontation(() => { renderHub(panelEl, tab, onStateChange, onJumpZone); if (onStateChange) onStateChange(); });
    }
    const gogBtn = panelEl.querySelector('#hubGogBtn');
    if (gogBtn && typeof BL_END !== 'undefined' && BL_END.openGogglesWalkout) {
      gogBtn.onclick = () => BL_END.openGogglesWalkout(panelEl, () => { if (onStateChange) onStateChange(); });
    }
    panelEl.querySelectorAll('[data-gjoin]').forEach(b => b.onclick = () => {
      if (!canActNow()) return;
      const cur = load(), id = b.dataset.gjoin;
      cur.guilds[id] = Math.max(1, cur.guilds[id] || 0); cur.rep[id] = Math.max(1, cur.rep[id] || 0);
      save(cur); renderHub(panelEl, 'guilds', onStateChange, onJumpZone); if (onStateChange) onStateChange();
    });
    panelEl.querySelectorAll('[data-gup]').forEach(b => b.onclick = () => {
      if (!canActNow()) return;
      const cur = load(), id = b.dataset.gup, next = Math.min(5, (cur.guilds[id] || 0) + 1);
      cur.guilds[id] = next; cur.rep[id] = Math.max(cur.rep[id] || 0, RANK_THRESH[next]);
      save(cur); renderHub(panelEl, 'guilds', onStateChange, onJumpZone); if (onStateChange) onStateChange();
    });
    panelEl.querySelectorAll('[data-cls]').forEach(b => b.onclick = () => {
      if (!canActNow()) return;
      const cur = load();
      cur.activeClass = b.dataset.cls; save(cur); renderHub(panelEl, 'guilds', onStateChange, onJumpZone); if (onStateChange) onStateChange();
    });
    const musBtn = panelEl.querySelector('#hubMuseumBtn');
    if (musBtn && typeof BL_END !== 'undefined' && BL_END.openMuseumBundles) {
      musBtn.onclick = () => BL_END.openMuseumBundles(panelEl, () => { if (onStateChange) onStateChange(); });
    }
    panelEl.querySelectorAll('[data-garc]').forEach(b => b.onclick = () => {
      if (typeof BL_END !== 'undefined' && BL_END.openGuildArc) BL_END.openGuildArc(b.dataset.garc, panelEl, () => { if (onStateChange) onStateChange(); });
    });
    panelEl.querySelectorAll('[data-mlux]').forEach(b => b.onclick = () => {
      if (!canActNow()) return;
      const [id, cStr] = b.dataset.mlux.split(':'), cost = +cStr;
      const curS = load();
      const curBag = new Set([...(curS.expBag || []), ...((typeof ADV !== 'undefined' && ADV.S && ADV.S.bag) || [])]);
      if (curBag.has(id)) { renderHub(panelEl, 'mall', onStateChange, onJumpZone); return; }
      if (!spendCoins(cost)) {
        const m = panelEl.querySelector('#mallMsg');
        if (m) m.textContent = `Not enough coins! Need ${cost}c (you have ${getCoins()}c).`;
        return;
      }
      grantWearable(id);
      renderHub(panelEl, 'mall', onStateChange, onJumpZone);
      if (onStateChange) onStateChange();
    });
    panelEl.querySelectorAll('[data-steed]').forEach(b => b.onclick = () => {
      if (!canActNow()) return;
      const id = b.dataset.steed, item = STEEDS.find(x => x.id === id);
      let cur = load();
      if (!cur.steeds.includes(id)) {
        if (!spendCoins(item ? item.cost : 50)) {
          const m = panelEl.querySelector('#mallMsg');
          if (m) m.textContent = `Not enough coins! Need ${item.cost}c (you have ${getCoins()}c). Earn coins from Solo Dens, Bosses & Dungeons!`;
          return;
        }
        cur = load(); // Reload fresh state after spendCoins() so localCoins isn't overwritten!
        cur.steeds.push(id);
      }
      cur.activeSteed = id; save(cur); renderHub(panelEl, 'mall', onStateChange, onJumpZone); if (onStateChange) onStateChange();
    });
    panelEl.querySelectorAll('[data-charm]').forEach(b => b.onclick = () => {
      if (!canActNow()) return;
      const id = b.dataset.charm, ch = CHARMS.find(x => x.id === id);
      let cur = load();
      if (!ch || (cur.charms || []).includes(id)) return;
      if (!spendCoins(ch.cost)) {
        const m = panelEl.querySelector('#mallMsg');
        if (m) m.textContent = `Not enough coins! Need ${ch.cost}c (you have ${getCoins()}c).`;
        return;
      }
      cur = load(); // Reload fresh state after spendCoins()!
      cur.charms = cur.charms || []; cur.charms.push(id); save(cur);
      renderHub(panelEl, 'mall', onStateChange, onJumpZone); if (onStateChange) onStateChange();
    });
    panelEl.querySelectorAll('[data-fam]').forEach(b => b.onclick = () => {
      if (!canActNow()) return;
      const id = b.dataset.fam, f = FAMILIARS.find(x => x.id === id);
      let cur = load();
      cur.familiars = cur.familiars || ['tardigrade'];
      if (!cur.familiars.includes(id)) {
        if (f && f.cost > 0 && !spendCoins(f.cost)) {
          const m = panelEl.querySelector('#famMsg');
          if (m) m.textContent = `Need ${f.cost}c to adopt ${f.name} (you have ${getCoins()}c)!`;
          return;
        }
        cur = load(); // Reload fresh state after spendCoins()!
        cur.familiars = cur.familiars || ['tardigrade'];
        cur.familiars.push(id);
      }
      cur.activeFamiliar = id; save(cur); renderHub(panelEl, 'familiars', onStateChange, onJumpZone); if (onStateChange) onStateChange();
    });
    panelEl.querySelectorAll('[data-fs]').forEach(b => b.onclick = () => {
      const res = testFood(b.dataset.fs, b.dataset.rg);
      renderHub(panelEl, 'lunchbox', onStateChange, onJumpZone);
      const out = panelEl.querySelector('#hubFoodOut'); if (out) out.textContent = res.msg;
      if (onStateChange) onStateChange();
    });
    const lf = panelEl.querySelector('#hubLostBtn');
    if (lf) lf.onclick = () => { const r = claimLostFound(); const o = panelEl.querySelector('#hubLostOut'); if (o) o.textContent = r.msg; if (r.ok && onStateChange) onStateChange(); };
    panelEl.querySelectorAll('[data-fly]').forEach(b => b.onclick = () => {
      panelEl.hidden = true; if (onJumpZone) onJumpZone(b.dataset.fly);
    });
  }

  function addMoves(n) {
    if (!canActNow()) return getMoves();
    if (!isSandbox() && typeof ADV !== 'undefined' && ADV.adminFreeMoves && ADV.adminFreeMoves()) return getMoves();   // never clamp an admin's unlimited moves to 10
    n = Math.max(0, Math.round(n || 0));
    if (!n) return getMoves();
    // Cap normal moves at 10 to match Firebase RTDB bland/state/$uid/moves <= 10 (keeping teacher bonus separate)
    if (!isSandbox() && typeof ADV !== 'undefined' && ADV.S && typeof ADV.S.moves === 'number' && typeof QE !== 'undefined' && QE.user) {
      const curNormal = Math.max(0, ADV.S.moves - (ADV.S.bonus || 0));
      const nextNormal = Math.min(10, curNormal + n);
      ADV.S.moves = nextNormal + (ADV.S.bonus || 0);
      try { if (ADV.save) ADV.save(); } catch (e) {}
      try {
        if (typeof BL !== 'undefined' && BL.uid && BL.saveMine) {
          moveSaveChain = moveSaveChain.then(() => BL.saveMine({ moves: nextNormal })).catch(e => { try { if (window.BL_SAVE_FAILED) window.BL_SAVE_FAILED('Saving to Breadventure Land', e); } catch (x) {} });
        }
      } catch (e) {}
      return ADV.S.moves;
    }
    const s = load(); s.moves = Math.min(10, (s.moves || 0) + n); save(s);
    return s.moves;
  }

  function grantWearable(itemId) {
    if (!itemId) return { ok: false, name: '' };
    const it = (typeof ADV_BY !== 'undefined' && ADV_BY[itemId]) || (typeof ADV_ITEMS !== 'undefined' && ADV_ITEMS.find(x => x.id === itemId));
    const name = it ? it.name : itemId;
    if (!canActNow()) return { ok: false, id: itemId, name, already: false };
    let already = false;
    if (typeof QE !== 'undefined' && QE.game && !isSandbox()) {
      QE.game.bag = QE.game.bag || [];
      if (QE.game.bag.includes(itemId)) already = true;
      else {
        QE.game.bag.push(itemId);
        QE.game.lastLoot = itemId;
        try { if (QE.gameChanged) QE.gameChanged(); } catch (e) {}
        try { if (QE.online && QE.user && QE.save) Promise.resolve(QE.save(true)).catch(() => {}); } catch (e) {}
      }
    }
    const s = load();
    s.expBag = s.expBag || [];
    if (!s.expBag.includes(itemId)) { s.expBag.push(itemId); save(s); }
    return { ok: true, id: itemId, name, already };
  }

  function hasKeyItem(id, sOpt) {
    const s = sOpt || load();
    return Array.isArray(s.keyItems) && s.keyItems.includes(id);
  }
  function grantKeyItem(id) {
    if (!id || !canActNow()) return { ok: false, already: false, item: KEY_ITEMS[id] || null };
    const s = load();
    s.keyItems = Array.isArray(s.keyItems) ? s.keyItems : [];
    const already = s.keyItems.includes(id);
    if (!already) { s.keyItems.push(id); save(s); }
    return { ok: true, already, item: KEY_ITEMS[id] || { id, ic: '🔑', name: id, desc: '' } };
  }
  function markCityVisited(id) {
    if (!id || !canActNow()) return { ok: false, already: false, count: 0 };
    const s = load();
    s.cityVisited = Array.isArray(s.cityVisited) ? s.cityVisited : [];
    const already = s.cityVisited.includes(id);
    if (!already) { s.cityVisited.push(id); save(s); }
    return { ok: true, already, count: s.cityVisited.length };
  }
  function markCornerVisited(id) {
    if (!id || !canActNow()) return { ok: false, already: false, count: 0 };
    const s = load();
    s.cornersVisited = Array.isArray(s.cornersVisited) ? s.cornersVisited : [];
    const already = s.cornersVisited.includes(id);
    if (!already) { s.cornersVisited.push(id); save(s); }
    return { ok: true, already, count: s.cornersVisited.length };
  }

  return { GUILDS, STEEDS, FAMILIARS, CHARMS, FOOD_SAMPLES, REAGENTS, LOST_FOUND_POOL, RANK_THRESH, KEY_ITEMS, load, save, syncFromCloud, getCoins, spendCoins, award, grantWearable, hasKeyItem, grantKeyItem, markCityVisited, markCornerVisited, getMoves, spendMove, spendMoves, addMoves, checkGate, testFood, claimLostFound, renderHub };
})();
