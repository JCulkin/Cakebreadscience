/* Breadventure Land Showcase — Shared Core Utilities, Art Registry & Modal Engine */
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ic = (n, sw) => ADV.icon(n, sw);
const SCOL = { B: '#16a34a', C: '#dc2626', P: '#d97706', b: '#16a34a', c: '#dc2626', p: '#d97706' };
const SNAME = { b: 'Biology', c: 'Chemistry', p: 'Physics', B: 'Biology', C: 'Chemistry', P: 'Physics' };
const P_ = BL.PLACES, layerOf = k => BL.unkey(k)[1] >= BL.UNDER0 ? 'Underworld' : 'Surface';
const SUBS = {}; QE.allSubs().forEach(s => SUBS[s.key] = s);
const subName = k => SUBS[k] ? SUBS[k].name : k;
const TOPIC = {}; SPEC.forEach(sc => sc.topics.forEach(t => TOPIC[sc.name[0] + t.n] = t.name));
const ITEM = id => ADV_ITEMS.find(i => i.id === id);
const studioSrc = (grp, key, idx = 0) => {
  if (typeof BV_STUDIO === 'undefined') return '';
  const a = BV_STUDIO.resolve(grp, key);
  return (a[idx] && a[idx].src) || (a[0] && a[0].src) || '';
};
const miniSrc = key => (typeof BV_STUDIO !== 'undefined' && BV_STUDIO.mini) ? BV_STUDIO.mini(key) : '';

/* ===================== Chapters 1–2 World Map Renderer (fog-free) ===================== */
const HX = 30, W3 = Math.sqrt(3) * HX, VBW = Math.ceil(W3 * (BL.COLS + 0.5) + 8);
const ctr = (c, r) => [W3 * (c + 0.5 * (r & 1)) + W3 / 2 + 4, HX * 1.5 * r + HX + 4];
const corner = (x, y, i, rr = HX) => { const a = Math.PI / 180 * (60 * i - 30); return [x + rr * Math.cos(a), y + rr * Math.sin(a)]; };
const hexPts = (x, y, rr = HX) => [0, 1, 2, 3, 4, 5].map(i => corner(x, y, i, rr).map(v => v.toFixed(1)).join(',')).join(' ');
const shade = (hex, amt) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v + amt * 255))); return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join(''); };
const im = (href, x, y, w, extra = '') => `<image href="${href}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w}" height="${w}" style="image-rendering:pixelated" ${extra}/>`;

function regions(R0, R1) {
  const seen = new Set(), out = [];
  for (let r = R0; r < R1; r++) for (let c = 0; c < BL.COLS; c++) {
    const t = BL.T_AT(c, r), k = BL.key(c, r); if (seen.has(k) || 'BsT~=#'.includes(t)) continue;
    const cells = [], q = [[c, r]]; seen.add(k);
    while (q.length) { const [a, b] = q.pop(); cells.push(BL.key(a, b)); for (const [x, y] of BL.neighbours(a, b)) if (y >= R0 && y < R1 && !seen.has(BL.key(x, y)) && BL.T_AT(x, y) === t) { seen.add(BL.key(x, y)); q.push([x, y]); } }
    if (cells.length >= 4) out.push({ cells, name: BL.WATER.has(t) ? BL.WATER_NAME[t][0] : BL.LAND[t].name, water: BL.WATER.has(t) });
  }
  const done = {}; let h = '';
  out.sort((a, b) => b.cells.length - a.cells.length).forEach(R => {
    if (done[R.name]) return; done[R.name] = 1;
    const pts = R.cells.map(k => ctr(...BL.unkey(k))), cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    let best = null, bd = 1e9;
    R.cells.forEach((k, i) => { if (P_[k]) return; const [c, r] = BL.unkey(k), crowd = [-2, -1, 1, 2].filter(o => P_[BL.key(c + o, r)]).length, d = (pts[i][0] - cx) ** 2 + (pts[i][1] - cy) ** 2 + crowd * 6000; if (d < bd) { bd = d; best = pts[i]; } });
    if (best) h += `<text class="rgn${R.water ? ' wtr' : ''}" x="${best[0].toFixed(1)}" y="${(best[1] + 4).toFixed(1)}" text-anchor="middle">${esc(R.name)}</text>`;
  });
  return h;
}
const SHORE_COL = { S: ['#cbd5e1', '#ffffff'], M: ['#64748b', '#e2e8f0'], m: ['#4d6b47', '#bef264'], b: ['#3f7668', '#99f6e4'], j: ['#785946', '#e2e8f0'], r: ['#848a47', '#d9f99d'], F: ['#7da668', '#ffffff'], _: ['#f1e2b4', '#ffffff'] };
const SURF_ROADS = [['7,4','8,4','9,4','10,4','11,4','12,4'], ['7,4','6,5','6,6','7,6','7,7','8,7','9,7'], ['6,5','5,5','4,5','3,5','2,5']];
const UNDER_ROADS = [
  ['9,19','8,19','7,19','7,20','7,21','7,22','6,23','5,23','5,24','5,25','5,26','4,27','3,27'],
  ['9,19','10,19','11,19','12,19','13,20','13,21','14,22','14,23','15,24','15,25','16,26'],
  ['4,27','5,27','6,27','7,27','8,27','9,27','10,28','10,29','11,30','12,30','13,30','14,30','15,30','16,30','16,29'],
  ['9,19','10,20','10,21','11,21','12,21','13,22','13,23']
];
const elevOf = t => 'MSj'.includes(t) ? 2 : (!t || BL.WATER.has(t) || t === 'B') ? 0 : 1;

function worldSVG(under, names) {
  const R0 = under ? BL.UNDER0 : 0, R1 = under ? BL.ROWS : BL.SURF_ROWS, T = (c, r) => (r >= R0 && r < R1 && BL.inMap(c, r)) ? BL.T_AT(c, r) : under ? '#' : '~';
  let water = '', land = '', ridges = '', coast = '', roads = '', decor = '', things = '', labels = '';
  for (let r = R0 - 1; r <= R1; r++) for (let c = -1; c <= BL.COLS; c++) {
    const t = T(c, r), [x, y] = ctr(c, r), k = BL.key(c, r), P = P_[k], L = BL.LAND[t];
    if (BL.WATER.has(t)) {
      if (under) {
        if (t === 'L') water += `<polygon points="${hexPts(x, y, HX + .6)}" fill="#ea580c"/><polygon class="lava" style="animation-delay:-${(BL.hash(c, r, 5) * 3).toFixed(1)}s" points="${hexPts(x, y, HX - 7)}" fill="#fbbf24"/>`;
        else if (t === 'u') water += `<polygon points="${hexPts(x, y, HX + .6)}" fill="#17384a"/>` + (BL.hash(c, r, 1) < .6 ? im(ic('wave'), x - 12, y - 10, 24, 'opacity=".28"') : '');
        else { water += `<polygon points="${hexPts(x, y, HX + .6)}" fill="${shade('#2b2733', (BL.hash(c, r, 4) - .5) * .06)}"/>`; if (BL.hash(c, r, 1) < .3) water += im(ic('spire'), x - 11 + BL.hash(c, r, 2) * 8, y - 13, 22, 'opacity=".35"'); }
      } else {
        if (t !== '~') water += `<polygon points="${hexPts(x, y, HX + .6)}" fill="#64b3dd"/>`;
        if (BL.hash(c, r, 1) < .45) water += im(ic('wave'), x - 12 + BL.hash(c, r, 2) * 10, y - 14 + BL.hash(c, r, 3) * 10, 24, 'opacity=".55"');
      }
      continue;
    }
    if (L && L.col) {
      const el = elevOf(t), drop = el === 2 ? 7 : 5.5, skCol = shade(L.col, under ? -.22 : -.26);
      const c1 = corner(x, y, 1, HX + .5), c2 = corner(x, y, 2, HX + .5), c3 = corner(x, y, 3, HX + .5);
      for (const [d, a, b] of [[1, c1, c2], [2, c2, c3]]) {
        const [nc, nr] = BL.nb(c, r, d), nt = T(nc, nr);
        if (BL.WATER.has(nt) && (!under || nt !== '#')) land += `<polygon points="${a[0].toFixed(1)},${a[1].toFixed(1)} ${b[0].toFixed(1)},${b[1].toFixed(1)} ${b[0].toFixed(1)},${(b[1] + drop).toFixed(1)} ${a[0].toFixed(1)},${(a[1] + drop).toFixed(1)}" fill="${skCol}" stroke="#1b1b1f" stroke-width=".75"/>`;
        else if (!under && el > elevOf(nt) && !BL.WATER.has(nt)) ridges += `<polygon points="${a[0].toFixed(1)},${a[1].toFixed(1)} ${b[0].toFixed(1)},${b[1].toFixed(1)} ${b[0].toFixed(1)},${(b[1] + 5).toFixed(1)} ${a[0].toFixed(1)},${(a[1] + 5).toFixed(1)}" fill="${skCol}" stroke="#1b1b1f66" stroke-width=".7"/>`;
      }
      land += `<polygon points="${hexPts(x, y, HX + .5)}" fill="${shade(L.col, (BL.hash(c, r, 4) - .5) * .09)}" stroke="${shade(L.col, -.14)}" stroke-width=".9"/>`;
      if (L.sealed) land += `<polygon points="${hexPts(x, y, HX + .5)}" fill="#05040a" opacity=".42"/><line x1="${(x - 12).toFixed(1)}" y1="${(y + 8).toFixed(1)}" x2="${(x + 12).toFixed(1)}" y2="${(y - 8).toFixed(1)}" stroke="#ffffff18" stroke-width="2"/>`;
      const u4 = corner(x, y, 4, HX - 1.3), u5 = corner(x, y, 5, HX - 1.3), u0 = corner(x, y, 0, HX - 1.3);
      land += `<polyline points="${[u4, u5, u0].map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${under ? '#ffffff1a' : '#ffffff45'}" stroke-width="1.5" stroke-linecap="round"/>`;
      const [shoreCol, foamCol] = SHORE_COL[t] || SHORE_COL._;
      for (let d = 0; d < 6; d++) {
        const [nc, nr] = BL.nb(c, r, d), nt = T(nc, nr); if (!BL.WATER.has(nt) || nt === 'B') continue;
        const a = corner(x, y, d), b = corner(x, y, (d + 1) % 6);
        if (under) coast += `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${nt === 'L' ? '#fdba74' : '#15131a'}" stroke-width="${nt === 'L' ? 3 : 5}" stroke-linecap="round"/>`;
        else {
          coast += `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${shoreCol}" stroke-width="4.6" stroke-linecap="round"/>`;
          const a2 = corner(x, y, d, HX + 3.5), b2 = corner(x, y, (d + 1) % 6, HX + 3.5);
          coast += `<line x1="${a2[0].toFixed(1)}" y1="${a2[1].toFixed(1)}" x2="${b2[0].toFixed(1)}" y2="${b2[1].toFixed(1)}" stroke="${foamCol}" stroke-opacity=".55" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="6 4"/>`;
        }
      }
      if (!P) { let n = 0; L.decor.forEach(([name, amt], j) => { const cnt = Math.floor(amt + BL.hash(c, r, 10 + j)); for (let q = 0; q < cnt && n < 4; q++, n++) { const ang = BL.hash(c, r, 20 + n) * Math.PI * 2, rad = 6 + BL.hash(c, r, 30 + n) * 11, sz = ['house', 'snowpeak', 'peak'].includes(name) ? 22 : 19; decor += im(ic(name), x + Math.cos(ang) * rad - sz / 2, y + Math.sin(ang) * rad * .8 - sz / 2 - 2, sz); } }); }
    }
    if (t === 'B') {
      water += `<polygon points="${hexPts(x, y, HX + .6)}" fill="#64b3dd"/>`;
      things += `<g transform="translate(${x},${y})"><rect x="${-W3 / 2 - 4}" y="-6" width="${W3 + 8}" height="16" rx="2" fill="#57534e" stroke="#1b1b1f" stroke-width="1.8"/><rect x="${-W3 / 2 - 4}" y="-10" width="${W3 + 8}" height="14" rx="2" fill="#b45309" stroke="#1b1b1f" stroke-width="1.8"/>${[...Array(7)].map((_, i) => `<line x1="${(-W3 / 2 + (i + 1) * (W3 + 2) / 8).toFixed(1)}" y1="-9" x2="${(-W3 / 2 + (i + 1) * (W3 + 2) / 8).toFixed(1)}" y2="3" stroke="#451a03" stroke-width="1.6"/>`).join('')}<line x1="${-W3 / 2 - 2}" y1="-8" x2="${W3 / 2 + 2}" y2="-8" stroke="#fde68a" stroke-width="1.5"/></g>`;
    }
    if (P) {
      const big = P.type === 'worldboss' ? 58 : P.type === 'boss' ? 52 : ['cage', 'locked'].includes(P.type) || P.icon === 'reactor' ? 40 : P.type === 'monster' ? 34 : 38;
      const plHref = ['boss', 'worldboss'].includes(P.type) ? `?view=bestiary#pl-${k.replace(',', '-')}` : P.type === 'monster' ? '?view=bestiary#gal-monsters' : P.type === 'dungeon' ? '?view=gear#gal-dungeons' : `#pl-${k.replace(',', '-')}`;
      things += `<a href="${plHref}"><title>${esc(P.name)} (${k})</title><ellipse cx="${x}" cy="${y + big / 2 - 6}" rx="${big / 2.6}" ry="4" fill="#0003"/>${im(ic(P.icon, P.type === 'monster' ? P.col : undefined), x - big / 2, y - big / 2 - 4, big)}</a>`;
      if (P.type === 'boss') things += `<rect x="${x - 20}" y="${y + 16}" width="40" height="6" fill="#fff" stroke="#111" stroke-width="1.2"/><rect x="${x - 19.4}" y="${y + 16.6}" width="38.8" height="4.8" fill="#e11d48"/>`;
      if (P.type === 'monster') things += `<rect x="${x - 13}" y="${y + 13}" width="26" height="5" fill="#fff" stroke="#111"/><rect x="${x - 12.5}" y="${y + 13.5}" width="25" height="4" fill="#f59e0b"/>`;
      if (P.type === 'locked') things += im(ic('lock'), x + 7, y - 24, 14);
      if (P.type === 'dungeon' && ADV.ICONS.dskull) things += im(ic('dskull'), x - 25, y - 25, 16);
      if (names) labels += `<text class="pname" x="${x}" y="${y + (P.type === 'boss' ? 33 : 27)}" text-anchor="middle">${esc(P.name)}</text>`;
    }
    if (!under && BL.CRUMBS.includes(k)) things += im(ic('crumbs'), x - 18, y - 14, 36);
  }
  if (!under && BL.ROAMER && BL.roamerAt) {
    const rk = BL.roamerAt(BL.TODAY), [rx, ry] = ctr(...BL.unkey(rk));
    things += `<g><title>${esc(BL.ROAMER.name)} (roaming today at ${rk})</title><ellipse cx="${rx}" cy="${ry + 16}" rx="15" ry="4" fill="#0004"/>${im(ic(BL.ROAMER.icon), rx - 21, ry - 26, 42)}</g>`;
    if (names) labels += `<text class="pname" x="${rx}" y="${ry + 28}" text-anchor="middle">${esc(BL.ROAMER.name)} (roams)</text>`;
  }
  if (under) {
    UNDER_ROADS.forEach(rp => {
      for (let i = 0; i < rp.length - 1; i++) {
        const [x1, y1] = ctr(...BL.unkey(rp[i])), [x2, y2] = ctr(...BL.unkey(rp[i + 1]));
        roads += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#16141f" stroke-width="6.5" stroke-linecap="round" opacity=".72"/><line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#a8a29e" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="4 4" opacity=".82"/>`;
      }
    });
    ['9,19', '7,19', '13,21', '5,25', '15,25', '10,29'].forEach(jk => {
      const [lx, ly] = ctr(...BL.unkey(jk));
      roads += `<circle cx="${(lx + 11).toFixed(1)}" cy="${(ly - 8).toFixed(1)}" r="2.8" fill="#fef08a" stroke="#b45309" stroke-width="1"/>`;
    });
  } else {
    SURF_ROADS.forEach(rp => {
      for (let i = 0; i < rp.length - 1; i++) {
        const [x1, y1] = ctr(...BL.unkey(rp[i])), [x2, y2] = ctr(...BL.unkey(rp[i + 1]));
        roads += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#78350f" stroke-width="6.5" stroke-linecap="round" opacity=".5"/><line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#e7d3a1" stroke-width="3.6" stroke-linecap="round" stroke-dasharray="6 4"/>`;
      }
    });
  }
  const y0 = HX * 1.5 * R0, h = Math.ceil(HX * 1.5 * (R1 - R0 - 1) + 2 * HX + 8);
  return `<svg viewBox="0 ${y0.toFixed(1)} ${VBW} ${h}" role="img" aria-label="${under ? 'The Underworld' : 'Breadventure Land'}, whole map"><rect y="${y0 - 60}" width="${VBW}" height="${h + 120}" fill="${under ? '#2b2733' : '#4f9fd1'}"/>${water}${land}${ridges}${coast}<g>${roads}</g>${decor}<g>${regions(R0, R1)}</g>${things}${labels}</svg>`;
}

/* ===================== Chapters 3–11 60x38 Continent SVG (Studio Pixel Art, Fog-Free) ===================== */
const EXP_BIOME_META = {
  heart:       { name: 'Cakeland Island (Chapters 1–2)', col: '#9fcf6e', note: 'Untouched live 1:1 20×13 starter island inside the Great Inland Lake' },
  labcity:     { name: 'Lab City & Leafy Outskirts', col: '#e7dfd1', note: 'Cobbled hub, Mall, 4 Chapter Houses, leafy lakeside promenade & Buried First Lab hatch' },
  valley:      { name: 'Equilibrium Valley', col: '#63c48a', note: 'Bioluminescent waterfall gorge, First-Lab Waterwheel & daily +2 Moves Spring' },
  fungal:      { name: 'Deep Fungal Woods', col: '#569748', note: 'Ring 1 Biology · Compost Guildhall, glowing spore glades & Dormant Seed Vault' },
  jungle:      { name: 'The Old Mini Greenhouse', col: '#367c47', note: 'Ring 2 Biology (Gate 3) · 300-ft feral conservatory rainforest & terracotta clearings' },
  osmosis:     { name: 'The Osmosis Fjord', col: '#5ca89a', note: 'Ring 2 Biology (Gate 4) · Deep coastal fjord & Semi-Permeable Lighthouse' },
  sublimation: { name: 'Sublimation Crags', col: '#e4effa', note: 'Ring 2 Chemistry · Dry-ice cliffs, alpine shale & Overdue Library Annex' },
  crammer:     { name: 'The Syllabus Plateau', col: '#e5e2d8', note: 'Ring 3 Exam Hall (Gate 8) · Cliff-ringed beige exam courtyards & clipped hedges' },
  static:      { name: 'Static Hills', col: '#9aa5d6', note: 'Ring 2 Physics · Storm-slate hills & Voltage Spire, patrolled by Kevin the Last Electron' },
  orchard:     { name: 'Upside-Down Orchard', col: '#8bd683', note: 'Ring 2 Physics · Floating Picnic & Giant Fallen Apple Crater' },
  clock:       { name: 'Clockwork Clockfields', col: '#ebd48e', note: 'Ring 1 Physics · Sunlit golden plains, Pendulum Windmill & Grand Clocktower' },
  magnetic:    { name: 'Magnetic Badlands', col: '#b87b60', note: 'Ring 3 Physics (Gate 6) · Iron-red badlands, Lodestone Quarry & Sea-Stack Cove' },
  shallows:    { name: 'Copper Sulphate Shallows', col: '#38bdf8', note: 'Ring 1 Chemistry · Electric blue in Rain, white anhydrous powder in Sun + sandy bars' },
  prism:       { name: 'Prism Peaks', col: '#d4b5ff', note: 'Ring 3 Physics (Gate 7) · Pale quartz peaks, rainbow meadows, Stellar Observatory & Prism Islet' },
  oil:         { name: 'Cracking Oil-Fields', col: '#838b96', note: 'Ring 2 Bio/Chem · Fractional Espresso Café, Cracking Tower & hydrocarbon basins' },
  reef:        { name: 'The Alkali Flats', col: '#74d4f5', note: 'Ring 2 Chemistry (Soft Gate 5) · Fizzing salt-bay & Halide Bullies' },
  echo:        { name: 'The Echo Canyons', col: '#df944d', note: 'Ring 3 Physics (Gate 7) · Terracotta mesas, Acoustic Stone Arch & Whispering Amphitheatre' },
  mtn:         { name: 'Impassable Mountains (Blocked)', col: '#636e7c', note: 'COMPLETELY BLOCKED — cannot walk or hop over; use passes & pathway dungeons' },
  cliff:       { name: 'Steep Cliff Wall (Pogo Only)', col: '#8f4a2e', note: 'BLOCKED without Sentient Pogo Stick (F = kx cliff leap)' },
  bog:         { name: 'Sticky Bog', col: '#6a9685', note: 'Costs 2 moves to cross unless riding Wheelie Bin with Ambitions' },
  bridge:      { name: 'Wooden Bridge', col: '#b45309', note: 'Crosses rivers & Great Inland Lake (0 moves on Swivel Chair)' },
  gate_path:   { name: 'Ancient Gate Causeway', col: '#6366f1', note: 'Eastern exit from Cakeland (18,7) across the Great Inland Lake' },
  river:       { name: 'Glacial River / Moss-Brook', col: '#64b3dd', note: 'Waterway — cross by bridge or Archimedes\'s Duck 1-tile water paddle' },
  lake:        { name: 'Great Inland Lake', col: '#64b3dd', note: 'Cradles live 1:1 Cakeland Island with southern sea outlet' },
  sea:         { name: 'Open Sea / Fjord Water', col: '#4f9fd1', note: 'Cross 1-hex sea gaps to offshore Treasure Coves on Archimedes\'s Duck' }
};

function continentSVG(wxId, layers, showNames, showHeartBox, secondLabPreview) {
  if (typeof BL_EXP === 'undefined' || !BL_EXP.renderContinentSVG) return '';
  const fakeSt = secondLabPreview ? { questsDone: ['act3_finale', 'crumbmaw_awakened'], cityGates: { west: true, north: true, east: true, south: true } } : undefined;
  const inner = BL_EXP.renderContinentSVG({
    wxId, fogOn: false, layers, showNames, showHeartBox, showRoamRoutes: true, showcase: true, state: fakeSt
  });
  return `<svg id="cmapSvg" viewBox="0 0 2140 1200" width="2140" height="1200" role="img" aria-label="Chapters 3 to 11 Expanded Continent 60 by 38 map">${inner}</svg>`;
}

/* Custom Pixel Gear Overlay helper for the 17 Approved Expansion Gear designs */
function customGearOverlay(fn) {
  const cv = document.createElement('canvas'); cv.width = 42; cv.height = 54; const cx = cv.getContext('2d'), fill = new Map(), det = new Map(), K = '#1b1b1f';
  let x0 = 42, y0 = 54, x1 = 0, y1 = 0; const mark = (px, py) => { if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; };
  const api = { r(x,y,w,h,c){ for(let i=x;i<x+w;i++) for(let j=y;j<y+h;j++) fill.set(i+','+j,c); return api; }, f(c,...pts){ pts.forEach(([x,y])=>fill.set(x+','+y,c)); return api; }, d(c,...pts){ pts.forEach(([x,y])=>det.set(x+','+y,c)); return api; } };
  fn(api);
  const has = (x, y) => fill.has(x + ',' + y), put = (x, y, c) => { const px = x + 1, py = y + 12; cx.fillStyle = c; cx.fillRect(px, py, 1, 1); mark(px, py); };
  const out = new Set(); for (const k of fill.keys()) { const [x, y] = k.split(',').map(Number); [[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b]) => { if (!has(x+a, y+b)) out.add((x+a)+','+(y+b)); }); }
  out.forEach(k => { const [x, y] = k.split(',').map(Number); put(x, y, K); });
  for (const [k, c] of fill) { const [x, y] = k.split(',').map(Number); put(x, y, !has(x, y - 1) ? shade(c, .16) : !has(x, y + 1) ? shade(c, -.14) : c); }
  for (const [k, c] of det) { const [x, y] = k.split(',').map(Number); put(x, y, c); }
  const s = Math.max(x1 - x0, y1 - y0) + 5, icv = document.createElement('canvas'); icv.width = icv.height = s;
  icv.getContext('2d').drawImage(cv, x0, y0, x1 - x0 + 1, y1 - y0 + 1, Math.floor((s - (x1 - x0 + 1)) / 2), Math.floor((s - (y1 - y0 + 1)) / 2), x1 - x0 + 1, y1 - y0 + 1);
  return { overlay: cv.toDataURL(), icon: icv.toDataURL() };
}

/* ===================== Build the 4-Part Unified Showcase ===================== */



window.SC = (() => {
  const hasExp = typeof BL_EXP !== 'undefined' && typeof BL_SYS !== 'undefined' && typeof BL_DUN !== 'undefined' && typeof BL_END !== 'undefined';
  const places = Object.entries(P_);
  const bosses = places.filter(([, P]) => P.type === 'boss');
  const dens = places.filter(([, P]) => P.type === 'monster');
  const dungeons = places.filter(([, P]) => P.type === 'dungeon');
  const icons = Object.keys(ADV.ICONS);
  const monsters20 = icons.filter(n => ADV.ICONS[n].length === 20 && !/_/.test(n));
  const qs = typeof QUESTIONS !== 'undefined' ? QUESTIONS : [];
  const misc = typeof MISCON !== 'undefined' ? Object.entries(MISCON) : [];
  const bySci = L => qs.filter(q => q.s && q.s[0] === L).length;

  const storyPic = (src, alt = '', w = 88) => src ? `<img src="${src}" width="${w}" alt="${esc(alt)}">` : '';
  const V = '?v=20261215b';
  const PXS = {
    ch1Intro:    '/img/breadventure/px-ch1-intro-panel.webp' + V,
    ch1Freed:    '/img/breadventure/px-ch1-freed-panel.webp' + V,
    goblin:      '/img/breadventure/px-boss-goblin-panel.webp' + V,
    spore:       '/img/breadventure/px-boss-spore-panel.webp' + V,
    granitus:    '/img/breadventure/px-boss-granitus-panel.webp' + V,
    hydra:       '/img/breadventure/px-boss-hydra-panel.webp' + V,
    cakeLab:     '/img/breadventure/px-ch2-cakelab-panel.webp' + V,
    vanceBridge: '/img/breadventure/px-ch2-vance-bridge.webp' + V,
    rustwyrm:    '/img/breadventure/px-boss-rustwyrm-panel.webp' + V,
    halflife:    '/img/breadventure/px-boss-halflife-panel.webp' + V,
    underIntro:  '/img/breadventure/px-underworld-intro.webp' + V,
    seal:        '/img/breadventure/px-ch2-underworld-seal.webp' + V,
    magmaw:      '/img/breadventure/px-boss-magmaw-panel.webp' + V,
    kraken:      '/img/breadventure/px-boss-kraken-panel.webp' + V,
    crumbSleep:  '/img/breadventure/px-crumbmaw-sleep.webp' + V,
    thermalCamp: '/img/breadventure/px-thermal-springs.webp' + V,
    roamFlex:    '/img/breadventure/px-roam-flex.webp' + V,
    roamSafety:  '/img/breadventure/px-roam-safety.webp' + V,
    ancientGate: '/img/breadventure/px-ancient-gate.webp' + V,
    morningDisp: '/img/breadventure/px-morning-dispatch.webp' + V,
    dave:        '/img/breadventure/px-dodgy-dave.webp' + V,
    vend0:       '/img/breadventure/px-vend0.webp' + V,
    comic1:      '/img/breadventure/px-comic-01-panel.webp' + V,
    comic2:      '/img/breadventure/px-comic-02-panel.webp' + V,
    comic3:      '/img/breadventure/px-comic-03-panel.webp' + V,
    comic4:      '/img/breadventure/px-comic-04-panel.webp' + V,
    comic5:      '/img/breadventure/px-comic-05-panel.webp' + V,
    comic6:      '/img/breadventure/px-comic-06-panel.webp' + V,
    comic7:      '/img/breadventure/px-comic-07-panel.webp' + V,
    comic8:      '/img/breadventure/px-comic-08-panel.webp' + V,
    comic9:      '/img/breadventure/px-comic-09-panel.webp' + V,
    comic10:     '/img/breadventure/px-comic-10-panel.webp' + V,
    comic11:     '/img/breadventure/px-comic-11-panel.webp' + V,
    comic12:     '/img/breadventure/px-comic-12-panel.webp' + V,
    comic13:     '/img/breadventure/px-comic-13-panel.webp' + V,
    comic14:     '/img/breadventure/px-comic-14-panel.webp' + V,
    superbug:    '/img/breadventure/px-superbug-panel.webp' + V
  };
  window.__PXS = PXS;

  const POP_SPECS = {};
  let popSpecSeq = 0;
  window.__POP_SPECS = POP_SPECS;

  const renderGamePopupPreview = ({ kicker, title, theme, imgSrc, imgAlt, aspect, badge, body, btnTxt, speaker, portrait, choices }) => {
    const pid = 'pop_' + (++popSpecSeq);
    POP_SPECS[pid] = {
      kicker: kicker || '',
      title: (title || '').replace(/&amp;/g, '&'),
      theme: theme || 'day',
      panel: imgSrc || '',
      panelAlt: imgAlt || title || '',
      badge: badge || '',
      speaker: speaker || '',
      portrait: portrait || '',
      body: `<p>${body || ''}</p>`,
      choices: choices || [],
      btn: (btnTxt || 'Continue →').replace(/&amp;/g, '&')
    };
    return `<div style="display:flex;flex-direction:column;gap:6px">
      <div class="pop-thumb-box" data-launch-pop="${pid}" role="button" tabindex="0" title="Click to open real in-game popup (exact 1:1 resolution)">
        <img src="${imgSrc}" alt="${esc(imgAlt || title || '')}">
        <span class="pop-thumb-pill">▶ Open Real Popup (1:1)</span>
      </div>
      ${badge ? `<div style="font:800 11px ui-monospace,Consolas,monospace;color:#713f12;background:#fef9c3;border:1.5px solid #ca8a04;padding:2px 6px;line-height:1.3">${badge}</div>` : ''}
      <div class="small" style="color:#3f3f46;line-height:1.38">${body}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
        <button type="button" class="btn gold sm" data-launch-pop="${pid}" style="flex:1">▶ Open Real In-Game Popup</button>
        <button type="button" class="btn alt sm" data-zoom-src="${imgSrc}" data-zoom-cap="${esc(imgAlt || title || '')}" title="Zoom raw pixel art">🔍 Art</button>
      </div>
    </div>`;
  };

  const rvVoteBlock = (id, title, placeholder) => `<div class="pvote">
    <div class="pvote-row">
      <div style="display:flex;gap:5px;flex-wrap:wrap">
        <button type="button" class="pbtn yes" data-rv="ok">✓ Keep</button>
        <button type="button" class="pbtn tweak" data-rv="tweak">⚠ Tweak</button>
        <button type="button" class="pbtn no" data-rv="cut">✗ Cut</button>
      </div>
      <span class="small muted">${esc(id)}</span>
    </div>
    <input type="text" class="pnote rv-note" placeholder="${esc(placeholder || 'Optional note or tweak request…')}">
  </div>`;

  const secNoteBlock = (gid, title) => `<div class="rv-secnote-wrap" data-rvgrp="${esc(gid)}" data-rvgtitle="${esc(title)}">
    <label for="sn-${esc(gid)}">Section Notes · ${esc(title)}</label>
    <textarea id="sn-${esc(gid)}" class="rv-secnote" data-secnote="${esc(gid)}" placeholder="Any general notes, ideas, or tweaks for ${esc(title)}…"></textarea>
  </div>`;

  const CH12_PANELS = [
    // === PROMOTED TO SETTLED & LIVE: SERGEANT SAFETY (OPTION A APPROVED!) ===
    {
      grp: 'settled', id: 'PX-ROAM-SAFETY', tag: 'LIVE · Roaming Inspector (Cakeland)', col: '#ca8a04',
      kicker: 'Roaming Encounter · Meadow Lab Inspection', title: 'Sergeant Safety\'s Surprise Spot Check!', theme: 'clue',
      imgSrc: PXS.roamSafety, imgAlt: 'Chunky 16-bit Sergeant Safety wearing 3 stacked pairs of goggles, orange beacon hard-hat and blue belt towel cautiously approaching one harmless daisy and teacup cordoned off by 4 mini cones and hazard tape while a baffled pigeon watches', aspect: '16/9',
      badge: '🦺 3 PAIRS OF GOGGLES · 4 CONES FOR 1 DAISY · PASS 2/3 FOR BREWS',
      body: '<i>“FWEET! STAND BACK! Unsupervised daisy and lukewarm teacup detected in the meadow! Show me proper lab procedure before I fetch cone number five!”</i>',
      btnTxt: '🦺 Begin Lab Inspection! →', demo: 'roam_safety',
      cardTitle: 'Roaming Inspector — Sergeant Safety (Chunky Meadow Hazard-Tape Scene)',
      cardDesc: 'Approved &amp; LIVE in the Cakeland 4-Roamer daily rotation! Snapped to a crisp 256×144 GBA pixel grid with triple goggles, Hitchhiker\'s towel, 4 cones for 1 daisy &amp; a baffled pigeon.'
    },
    // === PROMOTED TO SETTLED & LIVE: 5 CH. 1–2 / UNDERWORLD PANELS ===
    {
      grp: 'settled', id: 'POP-CRUMBMAW-SLEEP', tag: 'LIVE · Cold Store Hills (7,0)', col: '#dc2626',
      kicker: 'The Pre-Spec Trio · Chemistry & Calorimetry', title: 'Crumbmaw Asleep on the Hoard', theme: 'dusk',
      imgSrc: PXS.crumbSleep, imgAlt: 'Crimson dragon Crumbmaw sleeping peacefully atop Victoria sponge cakes and copper calorimetry flasks in snowy Cold Store Hills', aspect: '16/9',
      badge: '🔥 GOLD = 0 kJ/g · CAKE = GLORIOUS CHEMICAL ENERGY',
      body: 'Ancient scorch marks ring the Cold Store snow as the last Calorimetric Dragon snoozes atop a warm mountain of Revision Sponges and copper calorimetry flasks.',
      btnTxt: 'Back away quietly →', demo: 'pop_crumbmaw_sleep',
      cardTitle: 'Cold Store Hills (7,0) — Crumbmaw Asleep on the Cake Hoard',
      cardDesc: 'Approved &amp; LIVE in the Crumbmaw inspection popup at <code>7,0</code>!'
    },
    {
      grp: 'settled', id: 'POP-THERMAL-SPRINGS', tag: 'LIVE · Underworld Oasis (16,26)', col: '#0284c7',
      kicker: 'Underworld Safe Camp · Thermal Springs', title: 'Miner\'s Rest & Mole-Folk Stall', theme: 'under',
      imgSrc: PXS.thermalCamp, imgAlt: 'Lantern-lit Underworld Thermal Springs oasis with yellow Miner Rest tent, bubbling turquoise hot spring and three hard-hatted moles selling potions from an upturned mine cart', aspect: '16/9',
      badge: '⛺ SAFE CAMP · FREE REST · MOLE-FOLK BREW STALL · HOT SPRING',
      body: 'Warm geothermal mist rises off clear turquoise mineral pools lit by miners\' lanterns — rest by the kettle at <b>Miner\'s Rest</b> or buy brews from three hard-hatted moles at the <b>Mole-Folk Stall</b>!',
      btnTxt: 'Warm up at camp →', demo: 'pop_thermal_springs',
      cardTitle: 'Underworld Discovery (16,26) — Thermal Springs Safe Camp',
      cardDesc: 'Approved &amp; LIVE when entering the Underworld Thermal Springs safe camp!'
    },
    {
      grp: 'settled', id: 'POP-ROAM-FLEX', tag: 'LIVE · Roaming Challenger (Cakeland)', col: '#b45309',
      kicker: 'Roaming Encounter · Cakeland Island', title: 'Flex Lactic Wants an Arm Wrestle!', theme: 'clue',
      imgSrc: PXS.roamFlex, imgAlt: 'Flex Lactic with yellow sweatband, red jersey and giant flexing arm leaning over tree-stump arm-wrestling table beside coins, dumbbell and glowing potions', aspect: '16/9',
      badge: '💪 SCALES WITH YOUR LEVEL · WIN FOR RANDOM BREW & COINS',
      body: '<i>“Fancy a quick arm wrestle? Beat my aerobic output before lactic acid builds up and I\'ll tip a Tuck Shop brew straight out of my kitbag!”</i>',
      btnTxt: '💪 Arm Wrestle Now! →', demo: 'pop_roam_flex',
      cardTitle: 'Roaming Challenger — Flex Lactic Arm-Wrestle Popup',
      cardDesc: 'Approved &amp; LIVE in the Cakeland 4-Roamer daily rotation!'
    },
    {
      grp: 'settled', id: 'POP-ANCIENT-GATE', tag: 'LIVE · Cakeland East Border (18,7)', col: '#2563eb',
      kicker: 'Cakeland Border · Brass Conduit Match', title: 'The Ancient Gate Resonates', theme: 'dusk',
      imgSrc: PXS.ancientGate, imgAlt: 'Carved stone Ancient Gate inlaid with glowing electric-blue Year 0 runes as brass conduit slots in, looking east across causeway to Copper Sulphate Shallows crystals and refinery towers', aspect: '16/9',
      badge: '✓ BRASS CONDUIT FITS · BLUE YEAR 0 RUNES FLARING',
      body: 'As the recovered First-Lab brass conduit slots into the pillar, blue Year 0 containment runes flare to life — revealing the causeway east toward <b>Copper Sulphate Shallows</b> &amp; <b>The Cracking Oil-Fields</b>!',
      btnTxt: 'Note in field journal →', demo: 'pop_ancient_gate',
      cardTitle: 'Cakeland East Exit (18,7) — The Ancient Gate Resonating',
      cardDesc: 'Approved &amp; LIVE in the Ancient Gate popup at <code>18,7</code>!'
    },
    {
      grp: 'settled', id: 'POP-MORNING-DISPATCH', tag: 'LIVE · Daily Morning Report Banner', col: '#d97706',
      kicker: 'Morning Dispatch · New Day on Cakeland', title: 'Dawn Over Breadventure Land', theme: 'day',
      imgSrc: PXS.morningDisp, imgAlt: 'Golden-pink sunrise over pink-sprinkle Cakelab cottage and green meadows with two pixel carrier pigeons flying across carrying rolled Morning Dispatch scrolls', aspect: '16/9',
      badge: '🕊️ OVERNIGHT BOSS FIGHTS · NEW CHESTS · REFRESHED MOVES',
      body: 'Appears at the top of the daily <b>Morning Dispatch</b> modal every student sees each morning when overnight boss damage, loot &amp; fresh moves arrive!',
      btnTxt: 'To the map →', demo: 'pop_morning_dispatch',
      cardTitle: 'Daily Morning Dispatch — Sunrise & Carrier Pigeons Banner',
      cardDesc: 'Approved &amp; LIVE at the top of every daily Morning Dispatch!'
    },
    // === PROMOTED TO SETTLED & LIVE: 4 FIRST-LAB STICKY NOTE PIXEL COMICS ===
    {
      grp: 'settled', id: 'COMIC-02', tag: 'LIVE · Sticky Note #2 (P4b Specific Heat)', col: '#ea580c',
      kicker: 'Year 0 Archive · Sticky Note #2 of 14', title: 'The Boiling Tea Incident', theme: 'clue',
      imgSrc: PXS.comic2, imgAlt: 'Two-panel pixel comic: lab tech drops red-hot copper block in tiny teacup causing steam geyser on left, vs calm huge wooden tub with thumbs-up on right', aspect: '16/9',
      badge: '🗒️ SPECIFIC HEAT CAPACITY · MASS × c × ΔT',
      body: '<i>“Note to self: DO NOT quench a white-hot copper weight in the Deputy Head\'s teacup. Same energy, tiny mass of water = instant ceiling geyser. Use the giant wooden tub next time.”</i>',
      btnTxt: 'Pin to Sticky Note Archive →', demo: 'pop_comic_02',
      cardTitle: 'Sticky Note #2 — The Specific Heat Capacity Tea Incident',
      cardDesc: 'Approved &amp; LIVE in Field Journal Album + <code>exp-endgame.js</code>!'
    },
    {
      grp: 'settled', id: 'COMIC-04', tag: 'LIVE · Sticky Note #4 (M.A.R.V.-42)', col: '#16a34a',
      kicker: 'Year 0 Archive · Sticky Note #4 of 14', title: 'Locked In With the Sourdough', theme: 'under',
      imgSrc: PXS.comic4, imgAlt: 'Two-panel pixel comic: steel vault door slamming shut on sad boxy CRT robot MARV-42 on left, cobwebbed MARV-42 sitting with dripping pipe and happily glowing musical sourdough jar on right', aspect: '16/9',
      badge: '🗒️ 1,000 YEARS IN THE DARK · DRIPPING PIPE + SOURDOUGH',
      body: '<i>“Emergency vault sealed behind M.A.R.V.-42. Good news: its battery lasts a millennium. Bad news: its only company is a leaky copper pipe and a very cheerful jar of anaerobic sourdough yeast.”</i>',
      btnTxt: 'Pin to Sticky Note Archive →', demo: 'pop_comic_04',
      cardTitle: 'Sticky Note #4 — M.A.R.V.-42 & The Sourdough Starter',
      cardDesc: 'Approved &amp; LIVE in Field Journal Album + <code>exp-endgame.js</code>!'
    },
    {
      grp: 'settled', id: 'COMIC-07', tag: 'LIVE · Sticky Note #7 (Year 0 Climax!)', col: '#dc2626',
      kicker: 'Year 0 Archive · Sticky Note #7 of 14', title: 'Year 0: The Great Schism', theme: 'dusk',
      imgSrc: PXS.comic7, imgAlt: 'Two-panel pixel comic: bearded Victoria-sponge Archimedes Cake pleading beside swirling Containment Vessel on left, panicked flat-cap Inspector Rote pulling giant red Emergency Lockdown lever on right', aspect: '16/9',
      badge: '🗒️ YEAR 0 · ARCHIMEDES CAKE VS INSPECTOR ROTE',
      body: '<i>“Archimedes begged him to vent the Trio gently — but after losing his apprentice, Inspector Rote panicked and slammed Emergency Lockdown mid-cycle. The Containment Vessel ruptured instantly.”</i>',
      btnTxt: 'Pin to Sticky Note Archive →', demo: 'pop_comic_07',
      cardTitle: 'Sticky Note #7 — Year 0: The Great Schism',
      cardDesc: 'Approved &amp; LIVE in Field Journal Album + <code>exp-endgame.js</code>!'
    },
    {
      grp: 'settled', id: 'COMIC-14', tag: 'LIVE · Sticky Note #14 (Origin of the Guilds!)', col: '#7c3aed',
      kicker: 'Year 0 Archive · Sticky Note #14 of 14', title: 'The Torn Unified Textbook', theme: 'dusk',
      imgSrc: PXS.comic14, imgAlt: 'Two-panel pixel comic: Inspector Rote tearing glowing final chapter from Unified Science Textbook on left, three hooded guild scavengers walking apart clutching green Bio, blue Chem and gold Phys pages on right', aspect: '16/9',
      badge: '🗒️ FINAL NOTE · WHY THE THREE GUILDS SPLIT APART',
      body: '<i>“Rote tore out the final chapter so nobody could reopen the First Lab. Centuries later, scavengers divided the burned pages into three separate subjects — forgetting they were ever one book.”</i>',
      btnTxt: 'Pin to Sticky Note Archive →', demo: 'pop_comic_14',
      cardTitle: 'Sticky Note #14 — The Torn Final Chapter & Split Guilds',
      cardDesc: 'Approved &amp; LIVE in Field Journal Album + <code>exp-endgame.js</code>!'
    },
    // === SETTLED / APPROVED PIXEL PANELS (ALL 18 LOCKED IN & LIVE IN GAME!) ===
    {
      grp: 'settled', id: 'POP-CH1-INTRO', tag: 'LIVE · Ch. 1 Opening', col: '#0284c7',
      kicker: 'Chapter 1 · Welcome to Cakeland Isle', title: 'The Professor Is Missing!', theme: 'day',
      imgSrc: PXS.ch1Intro, imgAlt: 'Chapter 1 Intro — Pink-sprinkle Cakelab & distant snowy Crumbmaw peak', aspect: '16/9',
      badge: '🍰 FOLLOW THE CRUMB TRAIL · FIND ALL 3 KEY PIECES',
      body: 'You arrive at the <b>Cakelab</b> and it\'s empty. The Professor\'s mug is still steaming by the open door, his goggles lie on the path, and a long trail of <b>golden cake crumbs</b> winds far north toward snowy Cold Store Hills…',
      btnTxt: 'Follow the crumbs →', demo: 'pop_ch1_intro',
      cardTitle: 'Ch. 1 Opening — The Professor Is Missing!', cardDesc: 'Wired LIVE in <code>ADV.storyIntro()</code>.'
    },
    {
      grp: 'settled', id: 'POP-BOSS-GOBLIN', tag: 'LIVE · Ch. 1 Starter Boss', col: '#15803d',
      kicker: 'First Boss Resolved · B1 / B2 Starter', title: 'The Crumb Goblin Calms Down', theme: 'empathy',
      imgSrc: PXS.goblin, imgAlt: 'The Crumb Goblin Calms Down', aspect: '16/9',
      badge: '🍰 STARTER BOSS CLEARED · +25 COINS · ELECTROLYTE SLUSHIE',
      body: 'Setting down its stolen cake fork, the little Crumb Goblin sits happily by the path, sharing a shiny coin and an <b>Electrolyte Slushie</b>.',
      btnTxt: 'Collect starter loot →', demo: 'pop_boss_goblin',
      cardTitle: 'Ch. 1 Starter Boss — The Crumb Goblin', cardDesc: 'Wired LIVE for (6,2).'
    },
    {
      grp: 'settled', id: 'POP-BOSS-SPORE', tag: 'LIVE · Ch. 1 Boss #1', col: '#15803d',
      kicker: 'Misconception Resolved · B1a Fungi vs Plants', title: 'The Spore Lord Calms Down', theme: 'empathy',
      imgSrc: PXS.spore, imgAlt: 'The Spore Lord Calms Down', aspect: '16/9',
      badge: '✓ SAPROTROPHIC NUTRITION · KEY PIECE 1',
      body: 'With a quiet sigh, the Spore Lord settles peacefully onto the mossy log and offers up <b>Key Piece 1 of 3</b>.',
      btnTxt: 'Claim Key Piece 1 →', demo: 'pop_boss_spore',
      cardTitle: 'Ch. 1 Boss #1 — The Spore Lord', cardDesc: 'Wired LIVE for Greenhouse Woods (2,2).'
    },
    {
      grp: 'settled', id: 'POP-BOSS-GRANITUS', tag: 'LIVE · Ch. 1 Boss #2', col: '#b45309',
      kicker: 'Misconception Resolved · P1b Balanced Forces', title: 'Granitus Calms Down', theme: 'empathy',
      imgSrc: PXS.granitus, imgAlt: 'Granitus the Stone Golem Calms Down', aspect: '16/9',
      badge: '✓ BALANCED FORCES · KEY PIECE 2',
      body: 'The static sparks soften around Granitus\'s mossy shoulders as the stone giant uncovers <b>Key Piece 2 of 3</b>.',
      btnTxt: 'Claim Key Piece 2 →', demo: 'pop_boss_granitus',
      cardTitle: 'Ch. 1 Boss #2 — Granitus', cardDesc: 'Wired LIVE for Gravity Peaks (11,2).'
    },
    {
      grp: 'settled', id: 'POP-BOSS-HYDRA', tag: 'LIVE · Ch. 1 Boss #3', col: '#7c3aed',
      kicker: 'Misconception Resolved · C2f Acids & pH 7', title: 'The Acid Hydra Calms Down', theme: 'empathy',
      imgSrc: PXS.hydra, imgAlt: 'The Acid Hydra Calms Down', aspect: '16/9',
      badge: '✓ NEUTRALISATION → SALT + WATER · KEY PIECE 3',
      body: 'All three purple heads blink happily as the marsh turns calm neutral green, bobbing <b>Key Piece 3 of 3</b> onto the stone.',
      btnTxt: 'Claim Key Piece 3 →', demo: 'pop_boss_hydra',
      cardTitle: 'Ch. 1 Boss #3 — The Acid Hydra', cardDesc: 'Wired LIVE for Acid Marsh (4,7).'
    },
    {
      grp: 'settled', id: 'POP-PANEL-CH1', tag: 'LIVE · Ch. 1 Clear', col: '#15803d',
      kicker: 'Chapter 1 Complete · Chapter 2 Begins', title: 'The Professor Is Free… Mostly', theme: 'day',
      imgSrc: PXS.ch1Freed, imgAlt: 'Official Professor Cake Freed from Cage', aspect: '16/9',
      badge: '🔑 ALL 3 KEYS USED · MISSING LEFT GOGGLE',
      body: 'The cage clicks open while Crumbmaw snores on — yet Professor Cake is <b>missing his left goggle lens</b> and smells faintly of volcanic sulphur…',
      btnTxt: 'Investigate Chapter 2 →', demo: 'pop_ch1_panel',
      cardTitle: 'Ch. 1 Clear — Official Professor Cake Freed', cardDesc: 'Wired LIVE in <code>ADV.storyRescue()</code>.'
    },
    {
      grp: 'settled', id: 'POP-CAKE-CAKELAB', tag: 'LIVE · Ch. 2 Opening', col: '#b45309',
      kicker: 'Chapter 2 · Back at The Cakelab', title: 'Professor Cake Is Back… Mostly', theme: 'clue',
      imgSrc: PXS.cakeLab, imgAlt: 'Evasive Official Professor Cake at The Cakelab', aspect: '16/9',
      badge: '🔎 NOTICE: MISSING LEFT GOGGLE · YELLOW SULPHUR ON SLEEVE',
      body: '<i>“Wonderful rescue! Top marks! Now — whatever you do, definitely don\'t go poking round the pipes beneath the Abandoned Mine!”</i>',
      btnTxt: 'Keep investigating →', demo: 'pop_cake_cakelab',
      cardTitle: 'Ch. 2 Opening — Evasive Professor Cake', cardDesc: 'Wired LIVE for Cakelab (7,4).'
    },
    {
      grp: 'settled', id: 'POP-VANCE-BRIDGE', tag: 'LIVE · Ch. 2 Foreshadowing', col: '#991b1b',
      kicker: 'Foreshadowing · Across the Sea Mist', title: 'Prefect Vance at the Broken Bridge', theme: 'dusk',
      imgSrc: PXS.vanceBridge, imgAlt: 'Prefect Vance on Deep Fungal Woods shore across Broken Bridge', aspect: '16/9',
      badge: '✒️ RED-INK STYLUS SPOTTED ON THE MAINLAND SHORE',
      body: 'Prefect Vance glares from the mossy edge of Deep Fungal Woods with wooden ruler &amp; sparking Red-Ink Stylus.',
      btnTxt: 'Step back from the edge →', demo: 'pop_vance_bridge',
      cardTitle: 'Ch. 2 Foreshadowing — Prefect Vance', cardDesc: 'Wired LIVE for Broken Bridge (0,4).'
    },
    {
      grp: 'settled', id: 'PX-PANEL-SUPERBUG', tag: 'LIVE · Ch. 2 Boss #1', col: '#15803d',
      kicker: 'Misconception Resolved · B5b Natural Selection', title: 'The Superbug Calms Down', theme: 'empathy',
      imgSrc: PXS.superbug, imgAlt: 'The Superbug Calms Down', aspect: '16/9',
      badge: '✓ RANDOM MUTATION & NATURAL SELECTION',
      body: 'Understanding washes over the Superbug; its shivering fades and it settles peacefully into warm golden agar.',
      btnTxt: 'Claim reward →', demo: 'px_superbug_panel',
      cardTitle: 'Ch. 2 Boss #1 — The Superbug', cardDesc: 'Wired LIVE for Petri Swamp (3,10).'
    },
    {
      grp: 'settled', id: 'POP-BOSS-RUSTWYRM', tag: 'LIVE · Ch. 2 Boss #2', col: '#dc2626',
      kicker: 'Misconception Resolved · C2d Rusting (H₂O + O₂)', title: 'The Rust Wyrm Calms Down', theme: 'empathy',
      imgSrc: PXS.rustwyrm, imgAlt: 'The Rust Wyrm Calms Down', aspect: '16/9',
      badge: '✓ RUSTING NEEDS WATER & OXYGEN',
      body: 'Realising the rain puddle was oxidising its iron scales, the Rust Wyrm curls happily on a dry sunlit scrap ridge.',
      btnTxt: 'Claim reward →', demo: 'pop_boss_rustwyrm',
      cardTitle: 'Ch. 2 Boss #2 — The Rust Wyrm', cardDesc: 'Wired LIVE for Scrap Heap Hills (16,4).'
    },
    {
      grp: 'settled', id: 'POP-BOSS-HALFLIFE', tag: 'LIVE · Ch. 2 Boss #3', col: '#16a34a',
      kicker: 'Misconception Resolved · P7b Half-Life', title: 'The Half-Life Horror Calms Down', theme: 'empathy',
      imgSrc: PXS.halflife, imgAlt: 'The Half-Life Horror Calms Down', aspect: '16/9',
      badge: '✓ EXPONENTIAL DECAY (1 → ½ → ¼ → ⅛)',
      body: 'The split-tone dome ghost relaxes inside the Old Reactor\'s soft cyan glow — realising exponential decay never abruptly hits zero.',
      btnTxt: 'Claim reward →', demo: 'pop_boss_halflife',
      cardTitle: 'Ch. 2 Boss #3 — The Half-Life Horror', cardDesc: 'Wired LIVE for Old Reactor (17,6).'
    },
    {
      grp: 'settled', id: 'POP-UNDERWORLD-INTRO', tag: 'LIVE · Underworld Opening', col: '#7c3aed',
      kicker: 'Year 800 Mine Breakthrough · Beneath Cakeland', title: 'Welcome to the Underworld', theme: 'under',
      imgSrc: PXS.underIntro, imgAlt: 'Mine Lift Arriving in the Underworld', aspect: '16/9',
      badge: '⛏️ 12 CAVERNS · 2 MYTHIC BOSSES · 2 DUNGEONS',
      body: 'The rusty Mine Lift rattles down into glowing bioluminescent fungi, mine-cart rails, steaming Thermal Springs, and distant lava glow.',
      btnTxt: 'Explore the Underworld →', demo: 'pop_underworld_intro',
      cardTitle: 'Underworld Opening — Mine Lift Arrival', cardDesc: 'Wired LIVE on first descent (9,19).'
    },
    {
      grp: 'settled', id: 'POP-CH2-SEAL', tag: 'LIVE · Ch. 2 Seal & Ch. 3 Unlock', col: '#ea580c',
      kicker: 'Underworld Discovery (13,23) · Chapter 3 Unlocked', title: 'The Cracked Seal & Missing Goggle', theme: 'under',
      imgSrc: PXS.seal, imgAlt: 'Underworld Cracked Seal & Real Magmaw', aspect: '16/9',
      badge: '🔎 CAKE\'S SULPHUR-STAINED GOGGLE + BRASS CONDUIT',
      body: 'The cracked First-Lab Vent Pipe hisses steam beside a loose brass conduit and Cake\'s cracked left goggle — while Magmaw roars behind.',
      btnTxt: 'Pocket the clue →', demo: 'pop_ch2_seal',
      cardTitle: 'Ch. 2 Discovery — Cracked Seal & Goggle', cardDesc: 'Wired LIVE in Vent Pipe (13,23) &amp; <code>storyChapter3()</code>.'
    },
    {
      grp: 'settled', id: 'POP-BOSS-MAGMAW', tag: 'LIVE · Underworld Boss #1', col: '#ea580c',
      kicker: 'Ancient Resolved · P4b Heat Transfer', title: 'Magmaw Calms Down', theme: 'empathy',
      imgSrc: PXS.magmaw, imgAlt: 'Magmaw Calms Down with Authentic Basalt Crown of Convection', aspect: '16/9',
      badge: '✓ CROWN OF CONVECTION DROP',
      body: 'Magmaw cools to steady amber equilibrium beside the Lava Lake — offering up the volcanic basalt <b>Crown of Convection</b>.',
      btnTxt: 'Claim Mythic reward →', demo: 'pop_boss_magmaw',
      cardTitle: 'Underworld Boss #1 — Magmaw', cardDesc: 'Wired LIVE for Ember Flats (18,21).'
    },
    {
      grp: 'settled', id: 'POP-BOSS-KRAKEN', tag: 'LIVE · Underworld Boss #2', col: '#6d28d9',
      kicker: 'Misconception Resolved · C4b Fractional Distillation', title: 'The Crude Kraken Calms Down', theme: 'empathy',
      imgSrc: PXS.kraken, imgAlt: 'Crude Kraken Calms Down with Authentic 5-Band Oilskin of Fractions', aspect: '16/9',
      badge: '✓ OILSKIN OF FRACTIONS DROP',
      body: 'The shimmering indigo Kraken separates calmly into neat hydrocarbon fractions — leaving behind the 5-band <b>Oilskin of Fractions</b>.',
      btnTxt: 'Claim Mythic reward →', demo: 'pop_boss_kraken',
      cardTitle: 'Underworld Boss #2 — The Crude Kraken', cardDesc: 'Wired LIVE for Sunless Lake (4,22).'
    },
    {
      grp: 'settled', id: 'PX-DAVE', tag: 'APPROVED · Roaming NPC', col: '#b45309',
      kicker: 'Roaming Encounter · Cakeland Island', title: 'Dodgy Dave\'s "Miracle" Tonics!', theme: 'clue',
      imgSrc: PXS.dave, imgAlt: 'Funnier Chunky Pixel Dodgy Dave', aspect: '16/9',
      badge: '🧪 SPOT THE BOGUS SCIENCE → WIN A BREW!',
      body: '<i>“Psst! Step right up! 100% Chemical-Free Water — zero chemicals, guaranteed!”</i>',
      btnTxt: '🔬 Expose His Bunk Science →', demo: 'roam_dodgy_dave',
      cardTitle: 'Roaming NPC — Funnier Dodgy Dave', cardDesc: 'Locked in for Cakeland myth-busting encounters.'
    },
    {
      grp: 'settled', id: 'POP-PANEL-VEND0', tag: 'APPROVED · Roaming NPC', col: '#7c3aed',
      kicker: 'Roaming Encounter · First-Lab Relic', title: 'V.E.N.D.-0 (Antique Vending Machine)', theme: 'clue',
      imgSrc: PXS.vend0, imgAlt: 'Pixel V.E.N.D.-0 Full-Size', aspect: '16/9',
      badge: '🤖 ANTIQUE CAPTCHA CHALLENGE',
      body: 'A clanking First-Lab vending machine wobbles past on brass treads, dispensing brews to anyone who passes its science CAPTCHA.',
      btnTxt: '🤖 Test V.E.N.D.-0 →', demo: 'roam_vend0',
      cardTitle: 'Roaming NPC — Pixel V.E.N.D.-0', cardDesc: 'Locked in full-size, un-shrunk.'
    },
    {
      grp: 'settled', id: 'POP-PANEL-COMIC1', tag: 'APPROVED · Sticky Note #1', col: '#7c3aed',
      kicker: 'Year 0 Archive · Sticky Note #1 of 14', title: 'The 3 cm Standard Metre Incident', theme: 'clue',
      imgSrc: PXS.comic1, imgAlt: 'Chunky 16-Bit Pixel Comic #1 — 3 cm Standard Metre', aspect: '16/9',
      badge: '🗒️ FINAL 48 HOURS BEFORE YEAR 0',
      body: '<i>“Maintenance Drone #4 sawed 3 cm off the Standard Metre — now every Lab City doorway is 3 cm too short and Clockfields runs 4 minutes early.”</i>',
      btnTxt: 'Pin to Sticky Note Archive →', demo: 'pop_comic1_panel',
      cardTitle: 'Sticky Note Comic #1 (3 cm Metre)', cardDesc: 'Locked in as the chunky pixel comic style!'
    }
  ];
  window.__CH12_PANELS = CH12_PANELS;

  const renderPanelCard = p => `<div class="rv-card" data-rvid="${esc(p.id)}" data-rvtitle="${esc(p.cardTitle)}">
    <div class="rv-meta"><span class="tag" style="color:${p.col}">${esc(p.tag)}</span><span class="small muted">${esc(p.id)}</span></div>
    ${renderGamePopupPreview(p)}
    <h4>${esc(p.cardTitle)}</h4>
    <p class="small">${p.cardDesc}</p>
    <div class="rv-actions"><button type="button" class="btn gold" data-pop-demo="${esc(p.demo)}">▶ Launch Live Popup</button></div>
    ${rvVoteBlock(p.id, p.cardTitle, p.ph)}
  </div>`;



  /* Live SVG Hex Strip Renderer for Dungeon Map Icon Variants (actual HEXR=30 map scale on Surface + Underworld!) */
  const renderDunIconPreview = variant => {
    const HR = 30, W3 = Math.sqrt(3) * HR;
    const hPts = (x, y, rr = HR) => [0,1,2,3,4,5].map(i => { const a = Math.PI/180*(60*i-30); return (x+rr*Math.cos(a)).toFixed(1)+','+(y+rr*Math.sin(a)).toFixed(1); }).join(' ');
    const tiles = [
      { cx: 78,  cy: 56, bg: '#8bc35a', stroke: '#5d8a35', dark: false, icon: 'petri',   fl: '3 FL', tag: 'DUNGEON', lbl: 'Petri Dish Pit' },
      { cx: 214, cy: 56, bg: '#b8a99a', stroke: '#7a6f64', dark: false, icon: 'mine',    fl: '5 FL', tag: 'MINE',    lbl: 'Abandoned Mine' },
      { cx: 350, cy: 56, bg: '#3f384e', stroke: '#231e2e', dark: true,  icon: 'bonelib', fl: '3 FL', tag: 'DUNGEON', lbl: 'Bone Library' }
    ];
    const renderCrest = (t, v) => {
      const { cx: x, cy: y } = t;
      const sz = v === 'cur' ? 38 : 46;
      let under = '', over = '';
      if (v === 'cur') {
        over = `<circle cx="${x-17}" cy="${y-17}" r="10" fill="#fde68a" opacity=".35"/><image href="${ic('dskull')}" x="${x-25}" y="${y-25}" width="16" height="16" style="image-rendering:pixelated"/>`;
      } else if (v === 'A') {
        under = `<polygon points="${hPts(x,y,HR-2)}" fill="#facc1528" stroke="#facc15" stroke-width="2.8" stroke-dasharray="6 3"/>`;
        over = `<g transform="translate(${x-20},${y-20})">
          <path d="M0,-12 L11,-8 L10,4 L0,12 L-10,4 L-11,-8 Z" fill="#b91c1c" stroke="#111" stroke-width="2.2"/>
          <path d="M0,-9.5 L8.5,-6.2 L7.8,3 L0,9.5 L-7.8,3 L-8.5,-6.2 Z" fill="none" stroke="#facc15" stroke-width="1.4"/>
          <line x1="-5" y1="-5" x2="5" y2="5" stroke="#f8fafc" stroke-width="2.4" stroke-linecap="round"/>
          <line x1="5" y1="-5" x2="-5" y2="5" stroke="#f8fafc" stroke-width="2.4" stroke-linecap="round"/>
          <line x1="-6" y1="2" x2="-2" y2="6" stroke="#facc15" stroke-width="1.8"/>
          <line x1="6" y1="2" x2="2" y2="6" stroke="#facc15" stroke-width="1.8"/>
        </g>`;
      } else if (v === 'B') {
        under = `<circle cx="${x}" cy="${y-2}" r="24" fill="${t.dark ? '#facc1522' : '#18181b24'}" stroke="${t.dark ? '#facc15' : '#18181b'}" stroke-width="1.5" stroke-dasharray="3 3"/>`;
        over = `<g transform="translate(${x-21},${y-20})">
          <circle r="11" fill="#18181b" stroke="#facc15" stroke-width="2"/>
          <rect x="-5" y="-6" width="10" height="7" rx="3" fill="#fff"/>
          <rect x="-3.5" y="1" width="7" height="3.5" fill="#fff"/>
          <rect x="-3.5" y="-3.5" width="2.5" height="2.5" fill="#111"/>
          <rect x="1" y="-3.5" width="2.5" height="2.5" fill="#111"/>
          <line x1="-1.5" y1="2" x2="-1.5" y2="4.5" stroke="#111" stroke-width="1"/>
          <line x1="1.5" y1="2" x2="1.5" y2="4.5" stroke="#111" stroke-width="1"/>
        </g>
        <g transform="translate(${x},${y+20})">
          <rect x="-28" y="-7.5" width="56" height="15" rx="3" fill="#18181b" stroke="#facc15" stroke-width="1.6"/>
          <text y="3.5" text-anchor="middle" font-family="Barlow Condensed,Arial" font-weight="900" font-size="10.5" letter-spacing=".7" fill="#fef08a">⚔ ${t.tag}</text>
        </g>`;
      } else if (v === 'C') {
        under = `<polygon points="${hPts(x,y,HR-1.5)}" fill="#7c3aed38" stroke="#c084fc" stroke-width="3"/>`;
        over = `<g class="dun-bob" transform="translate(${x},${y-31})">
          <polygon points="0,12 -11,-4 0,-13 11,-4" fill="#dc2626" stroke="#111" stroke-width="2"/>
          <polygon points="0,8 -7.5,-3 0,-9.5 7.5,-3" fill="none" stroke="#fde047" stroke-width="1.3"/>
          <line x1="0" y1="-6.5" x2="0" y2="4.5" stroke="#fff" stroke-width="2.2"/>
          <line x1="-3.5" y1="-1.5" x2="3.5" y2="-1.5" stroke="#fde047" stroke-width="2"/>
        </g>`;
      } else if (v === 'D') {
        under = `<polygon points="${hPts(x,y,HR-2)}" fill="#ea580c24" stroke="#f97316" stroke-width="2.6"/>`;
        const torch = tx => `<g transform="translate(${tx},${y+2})">
          <rect x="-2" y="0" width="4" height="11" fill="#78350f" stroke="#111" stroke-width="1.1"/>
          <polygon class="dun-flk" points="0,-9 4.5,-1 0,2 -4.5,-1" fill="#f97316" stroke="#111" stroke-width="1"/>
          <polygon class="dun-flk" points="0,-6 2.2,-1 0,1 -2.2,-1" fill="#fef08a"/>
        </g>`;
        over = torch(x - 24) + torch(x + 24)
          + `<g transform="translate(${x-21},${y-21})">
              <circle r="11.5" fill="#991b1b" stroke="#facc15" stroke-width="2.2"/>
              <line x1="-6.5" y1="-6.5" x2="6.5" y2="6.5" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round"/>
              <line x1="6.5" y1="-6.5" x2="-6.5" y2="6.5" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round"/>
              <rect x="-4.5" y="-5" width="9" height="6.5" rx="2.5" fill="#fff" stroke="#111" stroke-width="1"/>
              <rect x="-3" y="-3" width="2" height="2" fill="#111"/><rect x="1" y="-3" width="2" height="2" fill="#111"/>
            </g>
            <g transform="translate(${x+18},${y+19})">
              <rect x="-15" y="-7" width="30" height="14" rx="3" fill="#18181b" stroke="#f97316" stroke-width="1.5"/>
              <text y="3.5" text-anchor="middle" font-family="Barlow Condensed,Arial" font-weight="900" font-size="10" fill="#fde047">${t.fl}</text>
            </g>`;
      }
      // Subtle surrounding neighbor hex hints so it looks like a real map snippet!
      const nbs = [[-W3, 0], [W3, 0]].map(([dx, dy]) => `<polygon points="${hPts(x+dx, y+dy, HR)}" fill="${t.bg}" opacity=".42" stroke="${t.stroke}" stroke-width="1"/>`).join('');
      return `${nbs}
        <polygon points="${hPts(x, y, HR)}" fill="${t.bg}" stroke="${t.stroke}" stroke-width="1.5"/>
        ${under}
        <ellipse cx="${x}" cy="${y + sz/2 - 6}" rx="${(sz/2.5).toFixed(1)}" ry="4" fill="#0004"/>
        <image href="${ic(t.icon)}" x="${x - sz/2}" y="${y - sz/2 - 4}" width="${sz}" height="${sz}" style="image-rendering:pixelated"/>
        ${over}
        <text x="${x}" y="108" text-anchor="middle" font-family="Barlow Condensed,Arial" font-weight="800" font-size="11.5" fill="${t.dark ? '#e2e8f0' : '#18181b'}">${t.lbl}</text>`;
    };
    return `<svg viewBox="0 0 428 118" style="display:block;width:100%;height:auto;border:2px solid #111;border-radius:4px;background:#e5efe0">
      <style>
        @keyframes dunBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
        @keyframes dunFlk{0%,100%{opacity:1}50%{opacity:.65}}
        .dun-bob{animation:dunBob 1.2s ease-in-out infinite}
        .dun-flk{animation:dunFlk .45s steps(2) infinite}
      </style>
      <rect x="0" y="0" width="284" height="118" fill="#dbe8d0"/>
      <rect x="284" y="0" width="144" height="118" fill="#1e1928"/>
      <line x1="284" y1="0" x2="284" y2="118" stroke="#111" stroke-width="2" stroke-dasharray="4 3"/>
      ${tiles.map(t => renderCrest(t, variant)).join('')}
    </svg>`;
  };

  const renderLabCityDepthSVG = (curCoord, showVisited = true, boatStyle = 'erlenmeyer', cityResidents = null) => {
    if (!hasExp) return '';
    const baseSt = (typeof BL_SYS !== 'undefined' && BL_SYS.load) ? BL_SYS.load() : {};
    const demoState = Object.assign({ guilds: { bio: 1, chem: 1, phys: 1, rote: 1 }, steeds: [], questsDone: [], bossesDefeated: [] }, baseSt, {
      cityGates: { west: true, south: true, east: true, north: false },
      cityVisited: showVisited ? ['city_townhall', 'city_assay', 'city_foundry', 'city_apothecary', 'city_inn', 'city_bathhouse', 'city_theatre'] : []
    });
    return BL_EXP.renderContinentSVG({
      wxId: 'sun', fogOn: false, isVis: () => true,
      layers: { place: true, boss: true, gate: true, event: true, roam: true, uw: false },
      state: demoState, cur: curCoord || [27, 18], showcase: true, boatStyle, cityResidents: cityResidents || undefined
    });
  };
  window.__renderLabCityDepthSVG = renderLabCityDepthSVG;

  const REVISED_CAST = [
    ['baron_beaker', 'Baron Von Beaker'],
    ['granny_mycelia', 'Granny Mycelia'],
    ['phys_leaders', 'Sir Isaac Pip'],
    ['lord_rote', 'Lord Rote'],
    ['chem_salty', 'Salty Pete'],
    ['phys_mira', 'Prism-Maker Mira'],
    ['phys_tock', 'Tock the Horologist'],
    ['bio_bramble', 'Bramble (Inspect)'],
    ['bio_moss', 'Dr. Moss (Petri)'],
    ['chem_chroma', 'Chroma (Stride)'],
    ['rote_margin', 'Proctor Margin'],
    ['lost_examiner', 'Lost Examiner'],
    ['distilla_chem', 'Distilla (Pour)'],
    ['lc_cand_meniscus', 'P.O. Meniscus'],
    ['lc_cand_litmus', 'Sir Walter Litmus'],
    ['lc_cand_kilojoule', 'Const. Kilojoule'],
    ['lc_cand_toast9', 'T.O.A.S.T.-9'],
    ['npc_snell', 'Dr. Quartz-Head Snell']
  ];
  const BARON_MODES_LIST = (typeof BV_STUDIO !== 'undefined' && BV_STUDIO.BARON_CHEM_MODES) ? Object.values(BV_STUDIO.BARON_CHEM_MODES) : [];

  const LAB_CITY_DISTRICTS = [
    { col: '#efe0bc', bd: '#cbb487', name: 'Fountain Square Plaza', desc: 'Inlaid sandstone-gold civic heart framing Prof. Cake, the sculpted animated Fountain & 2-Tile Grand Mall.' },
    { col: '#f5eedc', bd: '#cfc1a3', name: 'Grand Paved Boulevards', desc: 'Clean sandstone avenues linking all 4 Gates to Fountain Square & Pier (replaces all dashed white spaghetti roads!).' },
    { col: '#c6e2aa', bd: '#93b977', name: 'Botanical West Quarter', desc: 'Manicured park lawns, shade trees & flower planters around the Library, Glass Conservatory & Grand Apothecary.' },
    { col: '#d8dee7', bd: '#b4bfd0', name: 'North Civic Terrace', desc: 'Cool slate ashlar flagstones & ornamental cypresses framing Town Hall, Lecture Theatre, Assay & Telegraph Offices.' },
    { col: '#ebd5ae', bd: '#c9b084', name: 'East Market Quarter', desc: 'Warm ochre market cobbles & striped awning stalls framing Tilted Meniscus Inn, Alchemy Tower & Barnaby\'s Perch.' },
    { col: '#d2bca1', bd: '#b59d82', name: 'Harbour & Foundry Quay', desc: 'Weathered wharf brick & timber dockside paving framing Bunsen Bathhouse, First Lab Hatch, Brass Foundry & Boathouse.' }
  ];
  const LAB_CITY_BLDGS = [
    ['29–30,17', 'Captains Till & Bell\'s Mall', 'Plaza · 2-tile crimson twin-gable emporium + gold cupola · Mall Hub & Form 42-B Stamp'],
    ['28,17', 'Fountain Square & Prof. Cake', 'Plaza · Circular inlaid courtyard + sculpted animated fountain · Ch. 3 Confrontation'],
    ['26,14', 'Mayor\'s Clock-Spire Town Hall', 'North Terrace · Tall 2.5-storey slate spire + clock face · Blank Form 42-B Quest'],
    ['27,15', 'The Old Lecture Theatre', 'North Terrace · Wide golden dome + ionic columns · Unified Science Speech'],
    ['30,14', 'Guild Assay & Standards Office', 'North Terrace · Charcoal slate roof + gilded balance-scale finial · 3 cm Waiver'],
    ['32,14', 'Clockwork Telegraph Office', 'North Terrace · Verdigris copper roof + twin brass pneumatic spires · Dispatch Lore'],
    ['24,15', 'Public Library & Map Room', 'Botanical West · Indigo mansard roof + arched reading windows · Unified Lore'],
    ['25,16', 'Botanical Glass Conservatory', 'Botanical West · Tall ribbed sky-glass dome + emerald palms · Compost Clues'],
    ['24,17', 'Grand Apothecary', 'Botanical West · Emerald shingles + mint awning + glass alembic · Carbon-Black Ink'],
    ['33,15', '"The Tilted Meniscus" Inn', 'East Market · Half-timbered tavern + terracotta roof + blue flask sign · +10c Tea'],
    ['33,16', 'Periodic Alchemy Tower', 'East Market · Cobalt tiled spire + copper steam chimney · Chemistry Rumours'],
    ['32,18', 'Barnaby\'s Pigeon Perch', 'East Market · Tall timber dovecote tower + pigeon cubbies · Fast-Travel Hub'],
    ['30,18', 'Weekly Noticeboard Kiosk', 'Plaza South · Pitched cedar bulletin pavilion · Deterministic Weekly Bounties'],
    ['25,19', 'Bunsen Steamworks & Bathhouse', 'Harbour Quay · Brick rotunda + verdigris dome + rising steam · +1 Move Steam Soak'],
    ['28,19', 'Buried First Lab Hatch', 'Harbour Spine · Bolted brass containment grate glowing amber · Ch. 11 Finale Entry'],
    ['31,19', 'Brass Foundry & Forge', 'Harbour Quay · Red-brick smithy + tall smokestack + glowing forge · 97 cm Hinge'],
    ['28,20', 'Great Lake Harbour Boathouse', 'Harbour Quay · Cedar customs hall + navy roof overlooking Pier (28,21)']
  ];

  const LC_APPROVED_4 = [
    { key: 'lc_cand_meniscus',  spot: 'Harbour Walk (29,20)',    name: 'Petty Officer Meniscus', desc: 'Curved-water graduated-cylinder sailor guarding Pier (28,21) & the H.M.S. Victoria Sponge!' },
    { key: 'lc_cand_litmus',    spot: 'North Terrace (28,15)',   name: 'Sir Walter Litmus',      desc: 'Two-tone pink/blue litmus aristocrat in top hat & monocle.' },
    { key: 'lc_cand_kilojoule', spot: 'Fountain Square (28,18)', name: 'Constable Kilojoule',    desc: 'Copper calorimeter British Bobby patrolling Fountain Square.' },
    { key: 'lc_cand_toast9',    spot: 'Foundry / Plaza (30,19)', name: 'T.O.A.S.T.-9',           desc: 'M.A.R.V.-42\'s anxious First-Lab chrome toaster cousin.' }
  ];
  window.__LC_10_CANDIDATES = LC_APPROVED_4;

  function createBuilder() {
    const TOC_GROUPS = [], BLOCKS = [];
    const addGroup = title => TOC_GROUPS.push({ title, items: [] });
    const addPartBanner = (cls, title, sub) => BLOCKS.push(`<div class="part-banner ${cls}"><h2>${esc(title)}</h2><span>${esc(sub)}</span></div>`);
    const sec = (id, title, sub, html) => {
      if (TOC_GROUPS.length) TOC_GROUPS[TOC_GROUPS.length - 1].items.push({ id, title });
      BLOCKS.push(`<section class="sec" id="${id}"><h2>${esc(title)}${sub ? ` <small>${esc(sub)}</small>` : ''}</h2>${html}</section>`);
    };
    return { TOC_GROUPS, BLOCKS, addGroup, addPartBanner, sec };
  }

  let _globalBound = false;
  function bindGlobalHandlers() {
    if (_globalBound) return;
    _globalBound = true;
  /* Sprite, Comic & Interactive Popup Sketch handlers */
  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const lp = e.target.closest && e.target.closest('.pop-thumb-box[data-launch-pop]');
    if (!lp) return;
    e.preventDefault();
    const spec = (window.__POP_SPECS || {})[lp.dataset.launchPop];
    if (spec && typeof ADV !== 'undefined' && ADV.storyPopup) ADV.storyPopup(spec);
  });
  document.addEventListener('click', e => {
    const lp = e.target.closest('[data-launch-pop]');
    if (lp && typeof ADV !== 'undefined' && ADV.storyPopup) {
      const spec = (window.__POP_SPECS || {})[lp.dataset.launchPop];
      if (spec) { ADV.storyPopup(spec); return; }
    }
    const zb = e.target.closest('[data-zoom-src]');
    if (zb) {
      $('lbSvg').style.display = 'none'; $('lbSvg').innerHTML = '';
      $('lbImg').classList.add('wide');
      $('lbImg').style.display = 'block';
      $('lbImg').src = zb.dataset.zoomSrc; $('lbCap').textContent = zb.dataset.zoomCap || ''; $('lb').classList.add('on');
      return;
    }
    const noteBtn = e.target.closest('[data-open-note]');
    if (noteBtn && typeof BL_END !== 'undefined' && BL_END.openNotePopup) {
      BL_END.openNotePopup(+noteBtn.dataset.openNote, false);
      return;
    }
    const popBtn = e.target.closest('[data-pop-demo]');
    if (popBtn) {
      const id = popBtn.dataset.popDemo;
      const makeEarlyModalPanel = () => {
        const m = document.createElement('div');
        m.className = 'advstory'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
        m.style.display = 'none';
        const bx = document.createElement('div');
        bx.className = 'bx'; bx.hidden = true;
        bx.style.cssText = 'max-width:680px;width:min(94vw,680px);padding:0;overflow:hidden;border:3px solid #111;max-height:88vh;overflow-y:auto';
        m.appendChild(bx); document.body.appendChild(m);
        let opened = false;
        const obs = new MutationObserver(() => {
          if (!bx.hidden && bx.childNodes.length) { opened = true; m.style.display = 'grid'; }
          else if (opened && bx.hidden) { obs.disconnect(); m.remove(); }
        });
        obs.observe(bx, { childList: true, attributes: true, attributeFilter: ['hidden'] });
        m.onclick = ev => { if (ev.target === m) { obs.disconnect(); m.remove(); } };
        return bx;
      };
      if (id && id.startsWith('dun_') && typeof BL_DUN !== 'undefined' && BL_DUN.openDungeon) {
        BL_DUN.openDungeon(id.slice(4), null, null, { modal: true });
        return;
      }
      if (id && id.startsWith('shop_') && id !== 'shop_tuck' && id !== 'shop_mall' && typeof BL_DUN !== 'undefined' && BL_DUN.openShop) {
        const sid = id.slice(5);
        BL_DUN.openShop(sid, null, null, {
          modal: true,
          previewControls: true,
          dateObj: sid === 'barge' ? new Date('2026-12-18T12:00:00Z') : null
        });
        return;
      }
      if (id && id.startsWith('den_') && typeof BL_END !== 'undefined' && BL_END.openDen) {
        BL_END.openDen(id.slice(4), makeEarlyModalPanel());
        return;
      }
      if (id && id.startsWith('odd_') && typeof BL_DUN !== 'undefined' && BL_DUN.openOddity) {
        BL_DUN.openOddity(id.slice(4), makeEarlyModalPanel());
        return;
      }
      if (id === 'toast9_demo' && typeof ADV !== 'undefined' && ADV.storyPopup) {
        const tSrc = studioSrc('npc', 'lc_cand_toast9') || '';
        const tCit = (typeof BL_END !== 'undefined' && BL_END.STREET_CITIZENS) ? BL_END.STREET_CITIZENS.find(c => c.id === 'lc_cand_toast9') : null;
        ADV.storyPopup({
          kicker: 'Lab City · Foundry Quarter (30,19)',
          title: 'T.O.A.S.T.-9 (Lab City Resident)',
          theme: 'clue',
          panel: '/img/breadventure/px-labcity-square.webp?v=20261215e',
          speaker: 'T.O.A.S.T.-9 · First-Lab Escapee',
          portrait: tSrc,
          badge: '🍞 CRUMBMAW FORESHADOWING · FOUND IN LAB CITY CHATTER',
          body: `<p>${tCit ? tCit.line : '“*POP!* My crumb tray keeps rattling from Crumbmaw\'s hungry grumbles over across the lake — not enough solstice sponges reaching Cold Store Hills!”'}</p>`,
          btn: 'Close preview'
        });
        return;
      }
      if (id === 'periodic_chroma_demo' && typeof ADV !== 'undefined' && ADV.storyPopup) {
        const bSrc = studioSrc('npc', 'baron_beaker') || '';
        const cSrc = studioSrc('npc', 'chroma_slime') || '';
        ADV.storyPopup({
          kicker: 'Copper Sulphate Shallows · Periodic League Hall (41,24)',
          title: 'Baron Von Beaker & Chroma',
          theme: 'clue',
          panel: '/img/breadventure/px-guildhall-periodic.webp?v=20261215b',
          speaker: 'Baron Von Beaker & Chroma',
          portrait: bSrc,
          pics: cSrc ? [{ src: cSrc, w: 64, alt: 'Chroma' }] : [],
          badge: '🔥 CRUMBMAW CALORIMETRY FORESHADOWING',
          body: `<p>Turquoise copper(II) sulphate crystals chime softly above bubbling glass condensers.</p>
            <p><b>Chroma:</b> <i>“Crumbmaw digests chemical energy from cakes to balance Magmaw's geothermal heat — Rote's Lockdown broke the energy cycle across the whole continent! Even here across the lake we can hear Crumbmaw's stomach rumbling when too few solstice Revision Sponges reach Cold Store Hills — our calorimeters rattle off the shelves!”</i></p>`,
          btn: 'Close preview'
        });
        return;
      }
    }
    if (popBtn && typeof ADV !== 'undefined' && ADV.storyPopup) {
      const id = popBtn.dataset.popDemo;
      const PX = window.__PXS || {};
      if (id === 'ch3') { ADV.storyChapter3(); return; }
      if (id === 'vance') {
        ADV.storyPopup({
          kicker: 'Foreshadowing · The Broken Bridge',
          title: 'Prefect Vance',
          theme: 'dusk',
          panel: PX.vanceBridge || '/img/breadventure/px-ch2-vance-bridge.webp',
          panelAlt: 'Prefect Vance standing across the Broken Bridge holding a glowing Red-Ink Stylus',
          speaker: 'Prefect Vance · Crammer\'s Guild Operative',
          portrait: studioSrc('npc', 'lord_rote') || ic('gate'),
          badge: '✒️ RED-INK STYLUS: STAMPS "0 MARKS" ON MISCONCEPTIONS',
          body: `<p><i>“Unapproved island tremors… three off-syllabus Misconceptions… and nobody has filed Form 42-B in black ink.”</i></p>
            <p>Vance taps a glowing Red-Ink Stylus against their clipboard and narrows their eyes across the sea mist: <i>“Stay on your little island, student. Real containment is strictly on-syllabus.”</i></p>`,
          choices: [
            { label: '💬 “Who are you — and what happened in Year 0?”', reply: 'Vance\'s jaw tightens. “Crammer\'s Guild cleans up what Archimedes Cake broke. Read the approved syllabus, not ancient rumours.”' },
            { label: '💬 “You can\'t mark a dragon zero marks.”', reply: 'A faint crackle arcs off the Red-Ink Stylus. “Lord Rote believes everything can be scored, filed, and locked behind a red door. Including Crumbmaw.”' }
          ],
          btn: 'Close preview'
        });
        return;
      }
      if (id === 'cake') {
        ADV.storyPopup({
          kicker: 'Chapter 3 · Lab City Square',
          title: 'Confronting Professor Cake',
          theme: 'clue',
          panel: '/img/breadventure/px-labcity-square.webp?v=20261215e',
          panelAlt: 'Professor Cake confronted in Lab City Fountain Square with his sulphur-stained left goggle',
          speaker: 'Professor Cake · The Last Caretaker',
          portrait: '/img/mascot/professor-worried-pixel.png',
          badge: '🥽 YOU HOLD UP HIS SULPHUR-STAINED LEFT GOGGLE',
          body: `<p>Professor Cake freezes mid-sentence, staring at the cracked goggle in your palm. All his bluster evaporates at once — leaving an exhausted teacher who has been carrying a 1,000-year secret alone.</p>
            <p><i>“I didn't want to put a millennium of hubris on my students' shoulders… I thought I could patch the Underworld Seal quietly by myself. I cracked it worse. Please — will you help me fix it properly, as an equal partner?”</i></p>`,
          choices: [
            { label: '🤝 “You don\'t have to carry the Pact alone anymore.”', reply: 'Professor Cake blinks hard, adjusts his remaining goggle, and smiles properly for the first time since Chapter 1. “Then we fix the mainland together — starting with the four Guild gates.”' },
            { label: '🔎 “Tell me everything about the Pre-Spec Trio.”', reply: '“Magmaw heats the rock, Crumbmaw balances the calorimetry, and Sporomaw cycles every nutrient beneath the woods. Rote\'s Lockdown snapped their loop — and understanding is the only weld that holds.”' }
          ],
          btn: 'Partner up →'
        });
        return;
      }
      if (id === 'flex') {
        ADV.storyPopup({
          kicker: 'Roaming Encounter · Cakeland Island',
          title: 'Flex Lactic Wants an Arm Wrestle!',
          theme: 'clue',
          panel: PX.roamFlex || '/img/breadventure/px-roam-flex.webp',
          panelAlt: 'Flex Lactic leaning over a tree-stump arm-wrestling table beside glowing Tuck Shop brews',
          speaker: 'Flex Lactic · Roaming Challenger',
          portrait: ic('flexer'),
          badge: '💪 SCALES WITH YOUR LEVEL · WIN FOR RANDOM BREW & COINS',
          body: `<p><i>“Fancy a quick arm wrestle? Beat my aerobic output and I'll tip out a Tuck Shop brew from my kitbag!”</i></p>
            <p>One challenge per day — answer IGCSE Science questions under pressure to pin Flex Lactic before lactic acid catches up.</p>`,
          secondaryBtn: 'Maybe later',
          btn: '💪 Arm Wrestle Now!',
          onAction: () => { /* preview only */ }
        });
        return;
      }
      if (id === 'seal') {
        ADV.storyPopup({
          kicker: 'Underworld Discovery · Cracked Seal (13,23)',
          title: 'The First-Lab Vent Pipe',
          theme: 'under',
          panel: PX.seal || '/img/breadventure/px-ch2-underworld-seal.webp',
          panelAlt: 'Cracked First-Lab brass geothermal conduit wedged next to Professor Cake\'s sulphur-stained left goggle',
          badge: '🔎 CLUE FOUND: Missing Left Goggle + Brass Conduit',
          body: `<p>The immense brass pipe stamped <b>FIRST LAB · GEOTHERMAL MAIN · DO NOT BLOCK</b> rattles wildly where a fresh fracture vents volcanic sulphur.</p>
            <p>Wedged right beside the loose brass conduit needed to mend the Broken Bridge sits <b>Professor Cake's missing left goggle</b>, smeared with fresh sulphur.</p>`,
          btn: 'Pocket the clue →'
        });
        return;
      }
      if (id === 'empathy') {
        ADV.storyPopup({
          kicker: 'Misconception Resolved · P7b Radioactivity',
          title: 'The Half-Life Horror Calms Down',
          theme: 'empathy',
          panel: PX.halflife || '/img/breadventure/px-boss-halflife-panel.webp',
          panelAlt: 'The Half-Life Horror relaxing beside the Old Reactor as exponential decay clicks into place',
          badge: '✓ UNDERSTANDING UNLOCKED: 1 → ½ → ¼ → ⅛ (EXPONENTIAL DECAY)',
          body: `<p>The Horror's frantic flickering slows to a gentle blue pulse as the exponential curve clicks into place. After two half-lives, a quarter still remains — it was never going to suddenly vanish into nothing.</p>
            <p>With a quiet sigh of relief, it curls peacefully back beside the Old Reactor, leaving behind the <b>Kilt of Kinetic Energy</b>.</p>`,
          btn: 'Claim reward & continue →'
        });
        return;
      }
      if (id === 'note7' && typeof BL_END !== 'undefined' && BL_END.openNotePopup) {
        BL_END.openNotePopup(7, true);
        return;
      }
      const sb = $('popSandbox');
      const openSb = fn => {
        if (!sb) return;
        sb.hidden = false;
        fn(sb);
        sb.scrollIntoView({ behavior: 'smooth', block: 'center' });
      };
      if (id === 'vance_ambush' && typeof BL_END !== 'undefined' && BL_END.openVanceAmbush) {
        BL_END.openVanceAmbush(sb);
        return;
      }
      if (id === 'city_gate_west' && typeof BL_END !== 'undefined' && BL_END.openCityGate) {
        BL_END.openCityGate('west', sb);
        return;
      }
      if (id === 'city_gate_east' && typeof BL_END !== 'undefined' && BL_END.openCityGate) {
        BL_END.openCityGate('east', sb);
        return;
      }
      if (id === 'street_gossip' && typeof BL_END !== 'undefined' && BL_END.openStreetChatter) {
        BL_END.openStreetChatter(sb);
        return;
      }
      if (id === 'doorway_audit' && typeof BL_END !== 'undefined' && BL_END.openDoorwayAudit) {
        openSb(el => BL_END.openDoorwayAudit(el));
        return;
      }
      if (id === 'roam_pete' && typeof BL_END !== 'undefined' && BL_END.openRoamer && typeof BL_EXP !== 'undefined') {
        const pete = BL_EXP.roamingPos('pipette');
        if (pete) openSb(el => BL_END.openRoamer(pete, el));
        return;
      }
      if (id === 'first_lab_marv42' && typeof BL_END !== 'undefined' && BL_END.openFirstLab) {
        openSb(el => BL_END.openFirstLab(el));
        return;
      }
      if (id === 'proctor_margin' && typeof BL_END !== 'undefined' && BL_END.openProctorMargin) {
        BL_END.openProctorMargin(sb);
        return;
      }
      if (id === 'snell_npc' && typeof BL_END !== 'undefined' && BL_END.openSnellEncounter) {
        BL_END.openSnellEncounter(sb);
        return;
      }
      if (id === 'museum_bundles' && typeof BL_END !== 'undefined' && BL_END.openMuseumBundles) {
        const m = document.createElement('div');
        m.className = 'advstory'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
        m.onclick = ev => { if (ev.target === m || (ev.target.closest && ev.target.closest('#mbClose'))) m.remove(); };
        const bx = document.createElement('div');
        bx.className = 'bx'; bx.style.cssText = 'max-width:720px;width:min(94vw,720px);padding:0;overflow:hidden;border:3px solid #111';
        m.appendChild(bx); document.body.appendChild(m);
        BL_END.openMuseumBundles(bx);
        return;
      }
      if (id === 'shop_tuck') {
        const m = document.createElement('div');
        m.className = 'advstory'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
        m.onclick = ev => { if (ev.target === m) m.remove(); };
        let simDay = '2026-12-16';
        const drawTuck = () => {
          const dObj = new Date(simDay + 'T12:00:00Z');
          const dowName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dObj.getUTCDay()];
          const ids = BL.tuckStockToday ? BL.tuckStockToday(dObj) : Object.keys(BL.BREWS);
          const other = Object.keys(BL.BREWS).filter(k => BL.BREWS[k].rare && !ids.includes(k));
          m.innerHTML = `<div class="bx" style="max-width:600px;width:min(94vw,600px);padding:0;overflow:hidden;border:3px solid #111;background:#fffdf5">
            <div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;padding:6px 12px;background:#18181b;color:#e4e4e7;font-size:11.5px;border-bottom:2px solid #111">
              <b style="color:#facc15;margin-right:3px">PREVIEW DAY:</b>
              ${[['Mon (Elixir)', '2026-12-14'], ['Tue (Rocket)', '2026-12-15'], ['Wed (Elixir)', '2026-12-16'], ['Fri (Elixir+Titan)', '2026-12-18'], ['Sat (Rocket+Titan)', '2026-12-19']].map(([lb, dt]) => `<button type="button" data-td="${dt}" style="padding:2px 7px;font:700 11px Barlow;border:1.5px solid ${simDay === dt ? '#facc15' : '#52525b'};background:${simDay === dt ? '#facc15' : '#27272a'};color:${simDay === dt ? '#111' : '#fff'};cursor:pointer;border-radius:3px">${lb}</button>`).join('')}
            </div>
            <div style="padding:12px 14px;max-height:78vh;overflow:auto">
              <div style="display:flex;gap:10px;align-items:center;background:#18181b;color:#fff;padding:10px 12px;border:2px solid #111;border-radius:4px;margin-bottom:10px">
                <img src="${ic('shop')}" alt="Tuck Shop" style="width:52px;height:52px;image-rendering:pixelated;background:#27272a;border:2px solid #facc15;border-radius:4px;padding:3px">
                <div style="flex:1"><div style="font:800 10.5px ui-monospace,monospace;color:#facc15">CAKELAND (6,5) &amp; MOLE-FOLK STALL (18,27) · ${dowName.toUpperCase()}</div><div style="font:900 22px/1.05 'Barlow Condensed',sans-serif;text-transform:uppercase">The Tuck Shop &amp; Mole-Folk Stall</div></div>
                <button type="button" id="tuckClose" style="padding:3px 9px;font:800 12px Barlow;border:1.5px solid #fff;background:#27272a;color:#fff;cursor:pointer">✕ Close</button>
              </div>
              <div style="display:grid;gap:7px">${ids.map(bid => {
                const br = BL.BREWS[bid];
                return `<div style="display:flex;gap:10px;align-items:center;padding:8px 10px;border:${br.rare ? '2.5px solid #d97706' : '2px solid #111'};background:${br.rare ? '#fffbeb' : '#fff'};border-radius:4px">
                  <span style="width:40px;height:40px;display:grid;place-items:center;background:#f4f1e6;border:2px solid #111;border-radius:3px;flex:none">${ADV.ui(br.px, 26)}</span>
                  <div style="flex:1"><b>${esc(br.name)}</b> ${br.rare ? '<span style="font:800 10px ui-monospace,monospace;background:#111;color:#facc15;padding:1px 5px;border-radius:2px">TODAY\'S SPECIAL</span>' : ''}<div style="font-size:12px;color:#52525b">${esc(br.what)}</div></div>
                  <span style="font:900 14px ui-monospace,monospace;color:#b45309;white-space:nowrap">${br.cost}c</span>
                </div>`;
              }).join('')}</div>
              ${other.length ? `<div style="margin-top:8px;padding:7px 9px;background:#faf8f3;border:1.5px dashed #a1a1aa;font-size:12px;color:#52525b"><b>🔮 Rotating on other days:</b> ${other.map(k => `<b>${esc(BL.BREWS[k].name)}</b> (${BL.BREWS[k].cost}c)`).join(' · ')}</div>` : ''}
            </div>
          </div>`;
          m.querySelector('#tuckClose').onclick = () => m.remove();
          m.querySelectorAll('[data-td]').forEach(b => b.onclick = () => { simDay = b.dataset.td; drawTuck(); });
        };
        document.body.appendChild(m); drawTuck();
        return;
      }
      if (id === 'shop_mall' && typeof BL_SYS !== 'undefined' && BL_SYS.renderHub) {
        const m = document.createElement('div');
        m.className = 'advstory'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
        m.onclick = ev => { if (ev.target === m || (ev.target.closest && ev.target.closest('#hubCloseBtn'))) m.remove(); };
        const bx = document.createElement('div');
        bx.className = 'bx'; bx.style.cssText = 'max-width:760px;width:min(94vw,760px);padding:0;overflow:hidden;border:3px solid #111;max-height:88vh;overflow-y:auto';
        m.appendChild(bx); document.body.appendChild(m);
        BL_SYS.renderHub(bx, 'mall');
        return;
      }
      if (id && id.startsWith('boss_emp_') && typeof BL_END !== 'undefined' && BL_END.BOSS_INFO) {
        const bid = id.slice(9), b = BL_END.BOSS_INFO[bid];
        if (b && b.empathyArt) {
          ADV.storyPopup({
            kicker: 'Mainland Boss Calmed · Misconception Empathy',
            title: `${b.name} Calms Down`,
            theme: 'empathy',
            panel: b.empathyArt,
            panelAlt: `${b.name} calming down in 16-bit pixel art`,
            badge: b.empathyBadge || '✓ SCIENCE TRUTH UNLOCKED',
            body: `<p>${b.empathyText || b.mech}</p>`,
            btn: 'Close preview'
          });
          return;
        }
      }
      const makeLazyModalPanel = () => {
        const m = document.createElement('div');
        m.className = 'advstory'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
        m.style.display = 'none';
        const bx = document.createElement('div');
        bx.className = 'bx'; bx.hidden = true;
        bx.style.cssText = 'max-width:680px;width:min(94vw,680px);padding:0;overflow:hidden;border:3px solid #111;max-height:88vh;overflow-y:auto';
        m.appendChild(bx); document.body.appendChild(m);
        let opened = false;
        const obs = new MutationObserver(() => {
          if (!bx.hidden && bx.childNodes.length) { opened = true; m.style.display = 'flex'; }
          else if (opened && bx.hidden) { obs.disconnect(); m.remove(); }
        });
        obs.observe(bx, { childList: true, attributes: true, attributeFilter: ['hidden'] });
        m.onclick = ev => { if (ev.target === m) { obs.disconnect(); m.remove(); } };
        return bx;
      };
      if (id && id.startsWith('wx_') && typeof BL_END !== 'undefined' && BL_END.openWeatherQuest) {
        BL_END.openWeatherQuest(id, makeLazyModalPanel(), null, { preview: true });
        return;
      }
      if (id && id.startsWith('arc_') && typeof BL_END !== 'undefined' && BL_END.openGuildArc) {
        BL_END.openGuildArc(id, makeLazyModalPanel());
        return;
      }
      if (id && id.startsWith('hunt_') && typeof BL_END !== 'undefined' && BL_END.openSteedHunt) {
        BL_END.openSteedHunt(id, makeLazyModalPanel(), null, { preview: true });
        return;
      }
      if (id === 'invigilator_npc' && typeof BL_END !== 'undefined' && BL_END.openInvigilatorNpc) {
        BL_END.openInvigilatorNpc(makeLazyModalPanel());
        return;
      }
      if (id === 'special_orders' && typeof BL_END !== 'undefined' && BL_END.openNoticeboard && typeof BL_EXP !== 'undefined') {
        const m = document.createElement('div');
        m.className = 'advstory'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
        m.onclick = ev => { if (ev.target === m || (ev.target.closest && ev.target.closest('#nbClose'))) m.remove(); };
        const bx = document.createElement('div');
        bx.className = 'bx'; bx.style.cssText = 'max-width:740px;width:min(94vw,740px);padding:0;overflow:hidden;border:3px solid #111;max-height:88vh;overflow-y:auto';
        m.appendChild(bx); document.body.appendChild(m);
        BL_END.openNoticeboard(BL_EXP.weeklyBounties(), bx, null, { defaultTab: 'orders' });
        return;
      }
      if (id && id.startsWith('shop_') && typeof BL_DUN !== 'undefined' && BL_DUN.openShop) {
        const sid = id.slice(5);
        BL_DUN.openShop(sid, null, null, {
          modal: true,
          previewControls: true,
          dateObj: sid === 'barge' ? new Date('2026-12-18T12:00:00Z') : null
        });
        return;
      }
      if (id && id.startsWith('dun_') && typeof BL_DUN !== 'undefined' && BL_DUN.openDungeon) {
        BL_DUN.openDungeon(id.slice(4), null, null, { modal: true });
        return;
      }
      const ch12Hit = (window.__CH12_PANELS || []).find(x => x.demo === id && id !== 'roam_dodgy_dave' && id !== 'roam_safety');
      if (ch12Hit) {
        ADV.storyPopup({
          kicker: ch12Hit.kicker,
          title: ch12Hit.title,
          theme: ch12Hit.theme,
          panel: ch12Hit.imgSrc,
          panelAlt: ch12Hit.imgAlt || ch12Hit.title,
          badge: ch12Hit.badge,
          body: `<p>${ch12Hit.body}</p>`,
          btn: ch12Hit.btnTxt
        });
        return;
      }
      if (id === 'pop_ch1_panel') {
        ADV.storyPopup({
          kicker: 'Chapter 1 Complete · Cold Store Hills',
          title: 'The Professor Is Free!',
          theme: 'day',
          panel: '/img/breadventure/px-ch1-freed-panel.webp?v=20261214e',
          panelAlt: 'The Professor Is Free',
          badge: '🔑 ALL 3 KEYS USED · CHAPTER 2 UNLOCKED · +60 COINS',
          body: `<p>All three science keys click at once and the iron cage swings wide! Professor Cake leaps out beaming — though he smells faintly of sulphur and his <b>left goggle lens is noticeably missing</b>…</p>`,
          btn: 'Back to the Cakelab →'
        });
        return;
      }
      if (id === 'pop_comic1_panel') {
        ADV.storyPopup({
          kicker: 'Year 0 Archive · Sticky Note #1 of 14',
          title: 'The 3 cm Standard Metre Incident',
          theme: 'clue',
          panel: '/img/breadventure/px-comic-01-panel.webp?v=20261214e',
          panelAlt: '3 cm Standard Metre Comic',
          badge: '🗒️ FINAL 48 HOURS BEFORE YEAR 0 · STICKY NOTE #1',
          body: `<p><i>“Maintenance Drone #4 miscalculated thermal expansion and neatly sawed 3 cm off the Standard Metre. Now every doorway in Lab City is 3 cm too short and every Clockfields pendulum runs 4 minutes early.”</i></p>`,
          btn: 'Pin to Sticky Note Archive →'
        });
        return;
      }
      if (id === 'eq_clean_spring') {
        ADV.storyPopup({
          kicker: 'The Equilibrium Valley · (22,12)',
          title: 'Equilibrium Waterfall Spring',
          theme: 'empathy',
          panel: '/img/breadventure/px-equilibrium-waterfall.webp?v=20261215e',
          panelAlt: 'Glacial Equilibrium Waterfall cascading into the crystal spring pool beside the timber waterwheel',
          badge: '✨ DAILY RANDOM BLESSING: OASIS REST (+4 MOVES & HEAL) OR HOMEOSTASIS FLASK',
          body: `<p>Crystal glacial water cascades into the tranquil tarn — each daily visit grants either an <b>Oasis Rest (+4 Moves &amp; Full Heal)</b> or a <b>Portable Homeostasis Flask</b> tucked into your satchel for tough Chapter 4+ boss fights!</p>`,
          btn: 'Back to Equilibrium Valley →'
        });
        return;
      }
      if (id === 'px_superbug_panel') {
        ADV.storyPopup({
          kicker: 'Approved Pixel-Cartoon Panel · Boss Empathy Resolution',
          title: 'The Superbug Calms Down',
          theme: 'empathy',
          badge: '✓ NATURAL SELECTION: MUTATIONS ARE RANDOM — SURVIVAL FAVOURS EXISTING TRAITS',
          body: `<img src="/img/breadventure/px-superbug-panel.webp?v=20261214e" alt="The Superbug Calms Down" style="display:block;width:100%;border:2.5px solid #111;border-radius:3px;margin-bottom:10px;image-rendering:pixelated">
            <p>Understanding washes over the Superbug. Realising it never had to force new mutations by sheer willpower, its shivering fades and it settles peacefully into a warm puddle of agar, leaving behind the <b>Touch-Grass Boots</b>.</p>`,
          btn: 'Claim reward & continue →'
        });
        return;
      }
      if (id === 'roam_dodgy_dave') {
        ADV.storyPopup({
          kicker: 'Roaming Challenger · Mixed Science Myth-Busting',
          title: 'Dodgy Dave\'s "Miracle" Tonics!',
          theme: 'clue',
          badge: '🧪 SPOT THE BOGUS SCIENCE → WIN A REAL TUCK SHOP BREW!',
          body: `<img src="/img/breadventure/px-dodgy-dave.webp?v=20261214f" alt="Chunky Pixel Dodgy Dave" style="display:block;width:100%;max-width:340px;margin:0 auto 10px;border:2.5px solid #111;border-radius:3px;image-rendering:pixelated">
            <p><i>“Psst! Step right up, scientist! Finest bottle in Breadventure Land: <b>100% Chemical-Free Water</b> — zero chemicals, guaranteed! Only 40 coins!”</i></p>
            <p>Expose Dodgy Dave's bogus claim to make him cough up a genuine Tuck Shop brew!</p>`,
          choices: [
            { label: '🔬 “Impossible! Pure water IS a chemical compound (H₂O) — everything made of atoms is a chemical!”', reply: '<b>Dodgy Dave</b> grins sheepishly and zips his trench coat half-shut. <i>“Rumbled again! Fair play — take this real <b>Electrolyte Slushie</b> and +25 coins, and keep it quiet!”</i>' },
            { label: '🤔 “Sounds legit! Does it also have zero molecules?”', reply: '<b>Dodgy Dave</b> rubs his hands together. <i>“Nice try! Water is made of H₂O molecules covalently bonded together — try debunking me again!”</i>' }
          ],
          btn: 'Close preview'
        });
        return;
      }
      if (id === 'roam_vend0') {
        ADV.storyPopup({
          kicker: 'Roaming Challenger · First-Lab Relic',
          title: 'V.E.N.D.-0 Demands a Science CAPTCHA',
          theme: 'dusk',
          badge: '🤖 PASS 1 PASSIVE-AGGRESSIVE QUESTION → FREE BREW DISPENSED',
          body: `<img src="/img/breadventure/px-vend0.webp?v=20261214f" alt="Pixel V.E.N.D.-0" style="display:block;width:100%;max-width:340px;margin:0 auto 10px;border:2.5px solid #111;border-radius:3px;image-rendering:pixelated">
            <p><i>“BEEP. PROVE YOU ARE NOT A ROTE-MEMORISING BOT. WHY DOES INCREASING TEMPERATURE SPEED UP A CHEMICAL REACTION?”</i></p>`,
          choices: [
            { label: '⚡ “Particles move faster → more frequent collisions AND more collisions exceed activation energy!”', reply: '<b>V.E.N.D.-0</b> clunks happily and drops a steaming <b>Fizzy Courage</b> brew into its tray. <i>“ACCEPTABLE. HAVE A MODERATELY NICE DAY.”</i>' },
            { label: '❄️ “Particles get larger when heated so they bump into each other.”', reply: '<b>V.E.N.D.-0</b> flashes red. <i>“DENIED. PARTICLES DO NOT EXPAND. ONLY THEIR KINETIC ENERGY INCREASES.”</i>' }
          ],
          btn: 'Close preview'
        });
        return;
      }
      if (id === 'roam_safety') {
        ADV.storyPopup({
          kicker: 'Roaming Challenger · Practical Lab Safety Audit',
          title: 'Sergeant Safety\'s Surprise Spot Check!',
          theme: 'clue',
          panel: '/img/breadventure/px-roam-safety.webp?v=20261215b',
          panelAlt: 'Chunky Sergeant Safety cordoning off one daisy and teacup with 4 traffic cones while a baffled pigeon watches',
          speaker: 'Sergeant Safety · Meadow Lab Inspector',
          portrait: ic('safety'),
          badge: '🦺 PASS HIS LAB SAFETY CHECK → CERTIFIED TUCK SHOP BREW + COINS',
          body: `<p><i>“FWEET! STOP RIGHT THERE, SCIENTIST! You step away from your lit Bunsen burner for 30 seconds to fetch a boiling tube. Which flame MUST you leave it on?”</i></p>`,
          choices: [
            { label: '🟡 “Close the air hole for the luminous yellow safety flame (visible & cooler)!”', reply: '<b>Sergeant Safety</b> stamps your clipboard with a shiny gold tick. <i>“TEXTBOOK SAFETY! Take this certified <b>Bottled Aura</b> and +25 coins — carry on!”</i>' },
            { label: '🔵 “Open the air hole wide for a roaring blue flame so it stays hot.”', reply: '<b>Sergeant Safety</b> blows his whistle furiously. <i>“NEGATIVE! A roaring blue flame is nearly invisible and scorching hot — always close the air hole to the yellow safety flame!”</i>' }
          ],
          btn: 'Close preview'
        });
        return;
      }
      if (id === 'dungeon_student_view') {
        const m = document.createElement('div');
        m.className = 'advstory'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
        let floor = 1, ok = 2, no = 1, answered = false;
        const drawDun = () => {
          m.innerHTML = `<div class="bx" style="background:#111;color:#e5e5e5;border:3px solid #facc15;max-width:560px">
            <div style="font:800 11px ui-monospace,monospace;color:#facc15;margin-bottom:4px">EXACT LIVE STUDENT DUNGEON VIEW (WHAT STUDENTS SEE IN-GAME!)</div>
            ${BL.dungeonSVG ? BL.dungeonSVG('12,4', floor, { preview: false }) : ''}
            <div style="display:flex;gap:5px;margin:6px 0">${[1,2,3,4,5].map(f => `<span style="flex:1;text-align:center;font:700 11px Barlow;padding:3px;border:1.5px solid ${f - 1 < floor ? '#22c55e' : f - 1 === floor ? '#facc15' : '#555'};color:${f - 1 < floor ? '#22c55e' : f - 1 === floor ? '#facc15' : '#888'}">${f}</span>`).join('')}</div>
            <h2 style="color:#facc15;margin:4px 0 2px;font-size:24px">The Abandoned Mine</h2>
            <div style="font-size:13px;color:#a1a1aa">Floor ${floor + 1}: ${BL.PLACES['12,4'].rooms[floor]} · 3 right to clear it · Level 2</div>
            <div style="display:flex;gap:5px;margin:7px 0">${[0,1,2].map(j => `<i style="width:16px;height:16px;border-radius:50%;border:2px solid ${j < ok ? '#22c55e' : '#facc15'};background:${j < ok ? '#22c55e' : 'transparent'};display:inline-block"></i>`).join('')}<span style="width:10px"></span>${[0,1].map(j => `<i style="width:16px;height:16px;border-radius:50%;border:2px solid #ef4444;background:${j < no ? '#ef4444' : 'transparent'};display:inline-block"></i>`).join('')}</div>
            <div style="font-size:18px;font-weight:700;color:#fff;margin:8px 0">Which type of bonding occurs when a metal transfers electrons to a non-metal?</div>
            <div style="display:grid;gap:6px">
              <button type="button" data-dmo="1" style="text-align:left;padding:9px 11px;font:700 15px Barlow;background:${answered ? '#14532d' : '#222'};color:#fff;border:2px solid ${answered ? '#22c55e' : '#666'};cursor:pointer">Ionic bonding (electrostatic attraction between oppositely charged ions)</button>
              <button type="button" data-dmo="0" style="text-align:left;padding:9px 11px;font:700 15px Barlow;background:#222;color:#fff;border:2px solid #666;cursor:pointer">Covalent bonding (shared pairs of electrons)</button>
              <button type="button" data-dmo="0" style="text-align:left;padding:9px 11px;font:700 15px Barlow;background:#222;color:#fff;border:2px solid #666;cursor:pointer">Metallic bonding (delocalised electrons in a lattice)</button>
            </div>
            ${answered ? `<div style="margin-top:8px;padding:8px 10px;background:#1c1917;border-left:4px solid #22c55e;font-size:14px"><b style="color:#86efac">✓ Floor ${floor + 1} cleared!</b> Watch the room-graph above light up Floor ${floor + 1} green and advance the gold ★ to Floor ${Math.min(5, floor + 2)}!</div>` : ''}
            <button type="button" class="go" id="dmoClose">Close student dungeon preview</button>
          </div>`;
          m.querySelector('#dmoClose').onclick = () => m.remove();
          m.querySelectorAll('[data-dmo]').forEach(b => b.onclick = () => {
            if (b.dataset.dmo === '1' && !answered) { answered = true; ok = 3; floor = Math.min(4, floor + 1); drawDun(); }
          });
        };
        m.onclick = ev => { if (ev.target === m) m.remove(); };
        document.body.appendChild(m);
        drawDun();
        return;
      }
      if (id === 'goggles_walkout' && typeof BL_END !== 'undefined' && BL_END.openGogglesWalkout) {
        BL_END.openGogglesWalkout(sb);
        return;
      }
      if (id === 'hark_echo' && typeof BL_END !== 'undefined' && BL_END.openHarkChallenge) {
        BL_END.openHarkChallenge(sb);
        return;
      }
      if (id === 'second_lab_plaque' && typeof BL_END !== 'undefined' && BL_END.openSecondLabPlaque) {
        const cur = BL_END.load();
        if (Object.keys(cur.dilemmas || {}).length < 5) {
          ADV.storyPopup({
            kicker: 'The Second Lab · Commemorative Plaque Preview',
            title: 'THE SECOND LAB',
            theme: 'empathy',
            badge: '🌟 LAB CITY PERMANENTLY RENAMED · 5 DILEMMAS ENGRAVED',
            body: `<div style="background:#fef3c7;border:2px solid #92400e;padding:9px 11px;color:#451a03;margin-bottom:8px">
                <div style="text-align:center;font-weight:900;letter-spacing:1.4px;font-size:14px;margin-bottom:4px">✦ THE SECOND LAB ✦</div>
                <div style="text-align:center;font-size:12px;font-style:italic">“Rote memorisation only works until the world goes off-syllabus; real understanding is what fixes things.”</div>
              </div>
              <p style="margin-bottom:4px"><b>Sample engraved school choices (updates dynamically from each student's 5 Chapter 11 dilemmas):</b></p>
              <ul style="margin:0 0 0 18px;font-size:12.5px">${BL_END.DILEMMAS.map(d => `<li style="margin-bottom:3px"><b>${esc(d.title)}:</b> ${esc(d.a)}</li>`).join('')}</ul>`,
            btn: 'Close preview'
          });
        } else BL_END.openSecondLabPlaque();
        return;
      }
      if (id === 'crumbmaw_finale' && typeof BL_END !== 'undefined' && BL_END.openCrumbmawFinale) {
        openSb(el => BL_END.openCrumbmawFinale(el));
        return;
      }
      if (id === 'cake_cakelab') {
        ADV.storyPopup({
          kicker: 'Chapter 2 · The Cakelab (7,4)',
          title: 'Professor Cake Is Back… Mostly',
          theme: 'clue',
          panel: PX.cakeLab || '/img/breadventure/px-ch2-cakelab-panel.webp',
          panelAlt: 'Professor Cake fussing nervously with his kettle in the Cakelab while hiding his missing left goggle',
          speaker: 'Professor Cake · Suspiciously Evasive',
          portrait: '/img/mascot/professor-worried-pixel.png',
          badge: '🔎 NOTICE: MISSING LEFT GOGGLE · FAINT SMELL OF SULPHUR',
          body: `<p>Professor Cake fusses loudly with a kettle, carefully angling the left side of his face away from you. There is a smudge of yellow volcanic sulphur on his lab coat sleeve.</p>
            <p><i>“Wonderful rescue! Top marks! Now — focus on calming the Superbug, the Rust Wyrm and the Half-Life Horror. And please, whatever you do, don't go poking round the pipes beneath the Abandoned Mine!”</i></p>`,
          choices: [
            { label: '🤨 “Professor… where is your left goggle? And why do you smell of sulphur?”', reply: '<b>Professor Cake:</b> <i>“Sulphur? Nonsense! That\'s… artisanal baking powder! And my goggle probably rolled under a Bunsen burner. Definitely not into an Underworld pipeworks!”</i>' },
            { label: '🧭 “How do we repair the Broken Bridge to the mainland?”', reply: '<b>Professor Cake:</b> <i>“Ah — my ancestor\'s blueprints call for a heavy brass geothermal conduit. The only spare left is down in the Underworld… which you definitely shouldn\'t visit until you\'re ready!”</i>' }
          ],
          btn: 'Close preview'
        });
        return;
      }
      if (id === 'under_welcome') {
        ADV.storyPopup({
          kicker: 'Year 800 Mine Breakthrough · Beneath Cakeland',
          title: 'Welcome to the Underworld',
          theme: 'under',
          panel: PX.underIntro || '/img/breadventure/px-underworld-intro.webp',
          panelAlt: 'Stepping off the rusty mine lift into the glowing lantern-lit Underworld caverns',
          badge: '⛏️ 12 CAVERNS · 2 MYTHIC BOSSES · 3 DUNGEONS · THERMAL SPRINGS CAMP',
          body: `<p>The rusty cage rattles past 300 million years of rock until warm sulphur air rushes up from below. Somewhere in these caverns wait <b>Magmaw</b>, <b>The Crude Kraken</b>, three interactive dungeons, five sealed First-Lab blast doors — and the truth about why Professor Cake smells of sulphur.</p>
            <p>Look south for the glowing <b>Thermal Springs</b> safe camp if you need to rest or buy brews. Ride the Mine Lift back up to daylight any time for free.</p>`,
          btn: 'Step into the caverns →'
        });
        return;
      }
      if (id === 'thermal_springs') {
        ADV.storyPopup({
          kicker: 'Underworld Sanctuary · Thermal Springs (Rows 26–29)',
          title: 'The Thermal Springs Safe Camp',
          theme: 'under',
          panel: PX.thermalCamp || '/img/breadventure/px-thermal-springs.webp',
          panelAlt: 'Lantern-lit Underworld Thermal Springs safe camp with yellow Miner Rest tent and hard-hatted Mole-Folk brew stall',
          badge: '♨️ SAFE SUBTERRANEAN HUB · FREE REST · BREWS · DAILY SPRING',
          body: `<p>Warm turquoise pools steam softly beneath hanging amber lanterns. Three friendly stops shelter explorers deep below Cakeland:</p>
            <ul style="margin:6px 0 0 18px"><li><b>The Miner's Rest (16,26):</b> Free daily HP recovery without riding back up to the Cakelab.</li>
            <li><b>The Mole-Folk Stall (18,27):</b> Underground Tuck Shop selling brews for midnight fights against Magmaw &amp; the Crude Kraken.</li>
            <li><b>The Bubbling Spring (16,29):</b> Daily lucky dip for coins, glowing mineral water, and Underworld lore!</li></ul>`,
          btn: 'Close preview'
        });
        return;
      }
      if (id === 'morning_dispatch') {
        ADV.storyPopup({
          kicker: 'Illustrated Morning Dispatch · Day 14',
          title: 'Morning Dispatch & Field Journal',
          theme: 'day',
          panel: PX.morningDisp || '/img/breadventure/px-morning-dispatch.webp',
          panelAlt: 'Sunrise over the Cakelab with carrier pigeons delivering the daily Morning Dispatch',
          badge: '📜 CHAPTER 2 · 2/3 MISCONCEPTIONS CALMED · 📖 FIELD JOURNAL READY',
          body: `<p>Every morning report now opens with an illustrated Chapter header, active weekly event banner, quick-jump buttons to your <b>📖 Field Journal</b> &amp; <b>👕 Wardrobe</b>, and automatically pops up the illustrated <b>Boss Empathy Resolution</b> the morning after you calm a boss!</p>
            <p>Inside the <b>Field Journal</b>, students can replay Chapter 1–3 intros, Underworld welcome, every discovered landmark/blast-door clue, and every calmed boss's science truth any time.</p>`,
          btn: 'Close preview'
        });
        return;
      }
    }
    const comicEl = e.target.closest('[data-zoom-comic]');
    if (comicEl && typeof BL_END !== 'undefined' && BL_END.renderNoteComic) {
      const n = +comicEl.dataset.zoomComic;
      $('lbImg').style.display = 'none';
      $('lbSvg').style.display = 'block';
      $('lbSvg').innerHTML = BL_END.renderNoteComic(n);
      $('lbCap').textContent = BL_END.ALL_14_NOTES[n - 1] || `Sticky Note #${n}`;
      $('lb').classList.add('on');
      return;
    }
    const img = e.target.closest('img[data-zoom]');
    if (!img) return;
    $('lbSvg').style.display = 'none'; $('lbSvg').innerHTML = '';
    $('lbImg').classList.remove('wide');
    $('lbImg').style.display = 'block';
    $('lbImg').src = img.src; $('lbCap').textContent = img.dataset.zoom; $('lb').classList.add('on');
  });
  $('lbClose').onclick = () => $('lb').classList.remove('on');
  $('lb').onclick = e => { if (e.target === $('lb')) $('lb').classList.remove('on'); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') $('lb').classList.remove('on'); });
  }

  function bindReviewDock() {
  /* Part 1 Decisions Interactive Review Store + Sticky Dock */
  const RKEY = 'cbs.bv.review.v21';
  let rStore = { v: {}, n: {}, s: {} };
  try {
    const parsed = JSON.parse(localStorage.getItem(RKEY) || '{}');
    if (parsed && typeof parsed === 'object') {
      if (parsed.v && typeof parsed.v === 'object' && !Array.isArray(parsed.v)) rStore.v = parsed.v;
      if (parsed.n && typeof parsed.n === 'object' && !Array.isArray(parsed.n)) rStore.n = parsed.n;
      if (parsed.s && typeof parsed.s === 'object' && !Array.isArray(parsed.s)) rStore.s = parsed.s;
    }
  } catch (e) {}
  const saveR = () => { try { localStorage.setItem(RKEY, JSON.stringify(rStore)); } catch (e) {} };
  const syncRev = () => {
    const cards = document.querySelectorAll('[data-rvid]');
    let ok = 0, tw = 0, cut = 0;
    cards.forEach(card => {
      const id = card.dataset.rvid, v = rStore.v[id] || '';
      if (v === 'ok') ok++; else if (v === 'tweak') tw++; else if (v === 'cut') cut++;
      card.classList.toggle('ok', v === 'ok');
      card.classList.toggle('tweak', v === 'tweak');
      card.classList.toggle('cut', v === 'cut');
      card.querySelectorAll('[data-rv]').forEach(b => b.classList.toggle('on', b.dataset.rv === v));
      const inp = card.querySelector('.rv-note');
      if (inp && inp.value !== (rStore.n[id] || '')) inp.value = rStore.n[id] || '';
    });
    document.querySelectorAll('[data-secnote]').forEach(ta => {
      const gid = ta.dataset.secnote;
      if (ta.value !== (rStore.s[gid] || '')) ta.value = rStore.s[gid] || '';
    });
    const tot = ok + tw + cut;
    if ($('rvDockTotal')) $('rvDockTotal').textContent = `${tot} / ${cards.length} items reviewed`;
    if ($('rvDockOk')) $('rvDockOk').textContent = `✓ ${ok} Keep`;
    if ($('rvDockTw')) $('rvDockTw').textContent = `⚠ ${tw} Tweak`;
    if ($('rvDockCut')) $('rvDockCut').textContent = `✗ ${cut} Cut`;
  };
  const bindRevContainer = rootEl => {
    if (!rootEl) return;
    rootEl.addEventListener('click', e => {
      const b = e.target.closest('[data-rv]'); if (!b) return;
      const card = b.closest('[data-rvid]'); if (!card) return;
      const id = card.dataset.rvid;
      rStore.v[id] = rStore.v[id] === b.dataset.rv ? '' : b.dataset.rv;
      saveR(); syncRev();
    });
    rootEl.addEventListener('input', e => {
      const inp = e.target.closest('.rv-note');
      if (inp) { const card = inp.closest('[data-rvid]'); if (card) { rStore.n[card.dataset.rvid] = inp.value; saveR(); } return; }
      const ta = e.target.closest('[data-secnote]');
      if (ta) { rStore.s[ta.dataset.secnote] = ta.value; saveR(); }
    });
  };
  bindRevContainer($('rvRoot') || $('main'));
  syncRev();
  if ($('rvApproveAllBtn')) $('rvApproveAllBtn').onclick = () => {
    document.querySelectorAll('[data-rvid]').forEach(card => {
      const id = card.dataset.rvid;
      if (!rStore.v[id]) rStore.v[id] = 'ok';
    });
    saveR(); syncRev();
  };
  if ($('rvResetBtn')) $('rvResetBtn').onclick = () => {
    if (!confirm('Reset all Keep / Tweak / Cut votes and notes?')) return;
    rStore = { v: {}, n: {}, s: {} };
    saveR(); syncRev();
  };
  function copyAllReviewFeedback(btnEl, resetLbl) {
    const keep = [], tweak = [], cut = [], extraNotes = [], secNotes = [];
    document.querySelectorAll('[data-rvid]').forEach(card => {
      const id = card.dataset.rvid, t = card.dataset.rvtitle, v = rStore.v[id], n = (rStore.n[id] || '').trim();
      const line = `- [${id}] ${t}${n ? ' — Note: ' + n : ''}`;
      if (v === 'ok') keep.push(line); else if (v === 'tweak') tweak.push(line); else if (v === 'cut') cut.push(line); else if (n) extraNotes.push(line);
    });
    document.querySelectorAll('[data-rvgrp]').forEach(grp => {
      const gid = grp.dataset.rvgrp, gt = grp.dataset.rvgtitle, txt = (rStore.s[gid] || '').trim();
      if (txt) secNotes.push(`- ${gt}: ${txt}`);
    });
    const out = [
      '=== BREADVENTURE LAND DECISIONS REVIEW ===',
      '',
      '✓ KEEP / APPROVED:', ...(keep.length ? keep : ['(none marked)']),
      '',
      '⚠ NEEDS TWEAK:', ...(tweak.length ? tweak : ['(none)']),
      '',
      '✗ CUT / REWORK:', ...(cut.length ? cut : ['(none)']),
      ...(extraNotes.length ? ['', 'ITEM NOTES:', ...extraNotes] : []),
      ...(secNotes.length ? ['', 'SECTION NOTES:', ...secNotes] : [])
    ].join('\n');
    navigator.clipboard
      ? navigator.clipboard.writeText(out).then(() => { if (btnEl) { btnEl.textContent = 'Copied ✓'; setTimeout(() => { btnEl.textContent = resetLbl; }, 1800); } }).catch(() => prompt('Copy review feedback:', out))
      : prompt('Copy review feedback:', out);
  }
  if ($('rvCopyBtn')) $('rvCopyBtn').onclick = () => copyAllReviewFeedback($('rvCopyBtn'), '📋 Copy Review Feedback');

  }

  function mountPage(builder, onBind, opts = {}) {
    const layout = $('layout');
    if (layout) layout.classList.toggle('no-toc', !!opts.hideToc);
    if ($('toc')) {
      $('toc').innerHTML = builder.TOC_GROUPS.map(g => `<b>${esc(g.title)}</b>` + g.items.map(it => `<a href="#${it.id}">${esc(it.title)}</a>`).join('')).join('');
    }
    if ($('main')) $('main').innerHTML = builder.BLOCKS.join('');
    const dock = $('rvDock');
    if (dock) {
      dock.hidden = !opts.showDock;
      document.body.style.paddingBottom = opts.showDock ? '76px' : '28px';
    }
    bindGlobalHandlers();
    if (opts.showDock) bindReviewDock();
  /* Sidebar TOC Scroll-Spy Highlight */
  if (typeof IntersectionObserver !== 'undefined') {
    const tocLinks = [...document.querySelectorAll('nav.toc a[href^="#"]')];
    const linkById = new Map(tocLinks.map(a => [a.getAttribute('href').slice(1), a]));
    const obs = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const a = linkById.get(en.target.id);
        if (!a) return;
        tocLinks.forEach(x => x.classList.toggle('active', x === a));
      });
    }, { rootMargin: '-18% 0px -70% 0px', threshold: 0 });
    document.querySelectorAll('section.sec[id]').forEach(s => obs.observe(s));
  }

    if (typeof onBind === 'function') onBind();
    if (location.hash) {
      const t = document.querySelector(location.hash);
      if (t) setTimeout(() => t.scrollIntoView(), 60);
    }
  }

  return {
    hasExp, places, bosses, dens, dungeons, icons, monsters20, qs, misc, bySci,
    storyPic, PXS, POP_SPECS, renderGamePopupPreview, rvVoteBlock, secNoteBlock,
    CH12_PANELS, renderDunIconPreview, renderLabCityDepthSVG,
    REVISED_CAST, BARON_MODES_LIST, LAB_CITY_DISTRICTS, LAB_CITY_BLDGS, LC_APPROVED_4,
    createBuilder, mountPage
  };
})();
