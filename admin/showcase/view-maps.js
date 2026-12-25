/* Breadventure Land Showcase View — Maps & World (?view=maps) */
window.SC_VIEWS = window.SC_VIEWS || {};
window.SC_VIEWS.maps = function() {
  const { hasExp, places, bosses, dens, dungeons, storyPic, PXS, renderLabCityDepthSVG, LAB_CITY_DISTRICTS, LAB_CITY_BLDGS, LC_APPROVED_4, REVISED_CAST, BARON_MODES_LIST } = window.SC;
  const B = window.SC.createBuilder();
  const { addGroup, addPartBanner, sec } = B;

  addGroup('Maps & World');
  addPartBanner('green', '🗺️ Maps, World & Architecture', 'Interactive 60×38 Expanded Continent (live with Giant Toadstool Compost Guildhall & Twin-Spire Pink-Floyd Prism Observatory!), Cakeland + Underworld, Lab City Inspector & all 60 Sub-Places');

  const expBiomeCounts = {};
  if (hasExp) {
    for (let r = 0; r < BL_EXP.CROWS; r++) for (let c = 0; c < BL_EXP.CCOLS; c++) {
      const bm = BL_EXP.biomeAt(c, r); expBiomeCounts[bm] = (expBiomeCounts[bm] || 0) + 1;
    }
  }

  sec('maps', '2A. The Working Maps (Settled)', 'fog-free · studio pixel art · click anything to inspect', `
    ${hasExp ? `
      <div class="cmap-wrap" id="cmapWrap">
        <div class="cmap-head">
          <b>Full Chapters 3–11 Continent (60×38) · ${BL_EXP.ZONES.length} Zones · ${BL_EXP.POIS.length} Clickable POIs · ${(BL_EXP.FLAVOUR_LANDMARKS || []).length} Scenic Landmarks · ${BL_EXP.GATES.length} Pacing Gates</b>
          <a class="btn gold sm" href="/breadventure/adventurer-map.html?exp=1">▶ Play This Map Live (?exp=1)</a>
        </div>
        <div class="cmap-bar">
          <div class="cmap-grp" id="cmapZoomBar">
            <span>Zoom:</span>
            <button type="button" data-cz="fit" class="on">Fit Whole Continent</button>
            <button type="button" data-cz="1.2">1.2×</button>
            <button type="button" data-cz="1.8">1.8×</button>
            <button type="button" data-cz="2.4">2.4×</button>
          </div>
          <div class="cmap-grp" id="cmapWxBar">
            <span>Weather:</span>
            <button type="button" data-cwx="rain" class="on">🌧️ Rain (Blue Shallows)</button>
            <button type="button" data-cwx="sun">☀️ Sun (White Anhydrous)</button>
            <button type="button" data-cwx="still">🌫️ Still Air (Echo Mist)</button>
          </div>
          <div class="cmap-grp" id="cmapLayerBar">
            <span>Layers:</span>
            <button type="button" data-cly="place" class="on">🏛 Places &amp; Dungeons</button>
            <button type="button" data-cly="boss" class="on">⚔ Bosses &amp; Dens</button>
            <button type="button" data-cly="gate" class="on">🚧 Gates</button>
            <button type="button" data-cly="uw">🚇 Underworld Tunnels</button>
            <button type="button" data-cly="event" class="on">❓ Oddities &amp; Coves</button>
            <button type="button" data-cly="roam" class="on">👣 Roamers &amp; Routes</button>
            <button type="button" id="cmapHeartBtn" class="on">📦 1:1 Cakeland Box</button>
            <button type="button" id="cmapNamesBtn">🏷 POI Names</button>
            <button type="button" id="cmapSecondLabBtn">🏛️ Preview "THE SECOND LAB"</button>
          </div>
        </div>
        <div class="cmap-jumps" id="cmapJumps">
          <span style="font-size:11px;font-weight:700;text-transform:uppercase;color:#a1a1aa;margin-right:3px">Jump to zone:</span>
          ${BL_EXP.ZONES.map(z => `<button type="button" data-cjz="${z.id}">${esc(z.name.split(' (')[0])}</button>`).join('')}
        </div>
        <div class="cmap-vp" id="cmapVp"></div>
        <div class="cmap-info" id="cmapInfo"><b>Drag to pan · Click any hex, pixel-art landmark, boss, den, gate, Underworld tunnel, roaming NPC or zone label</b> to inspect its exact details.</div>
      </div>
      <div class="legend" style="margin-bottom:18px">${Object.entries(EXP_BIOME_META).filter(([k]) => expBiomeCounts[k]).map(([k, m]) => `<span><i style="background:${m.col}"></i>${esc(m.name)} (${expBiomeCounts[k]})</span>`).join('')}</div>
    ` : ''}

    <details open style="border:2px solid var(--ink);background:var(--paper);padding:10px 14px">
      <summary style="font:900 20px 'Barlow Condensed',sans-serif;text-transform:uppercase;cursor:pointer">Chapters 1–2 Live Maps · Cakeland Surface (${BL.COLS}×${BL.SURF_ROWS}) &amp; The Underworld</summary>
      <div class="maptools"><label><input type="checkbox" id="mapNames"> Show every place name</label><span class="small muted">Hover a sprite for its name; click it to jump to its card below.</span></div>
      <h3 style="margin-top:8px">Cakeland Island — Surface <small class="cnt">sits inside the Great Inland Lake on the 60×38 continent · includes roaming Flex Lactic</small></h3>
      <div class="mapbox" id="mapSurf"></div>
      <div class="legend">${(() => { const uTiles = new Set(BL.ROWS_TXT.slice(BL.UNDER0).join('')); return Object.entries(BL.LAND).filter(([t, L]) => L.col && !uTiles.has(t)).map(([, L]) => `<span><i style="background:${L.col}"></i>${esc(L.name)}</span>`).join(''); })()}<span><i style="background:#4f9fd1"></i>Water</span></div>
      <h3>The Underworld <small class="cnt">rows ${BL.UNDER0}–${BL.ROWS - 1} · 12 areas (3 sealed for later chapters) · links to the mainland via 3 shortcuts</small></h3>
      <div class="mapbox dark" id="mapUnder"></div>
      <div class="legend">${(() => { const uTiles = new Set(BL.ROWS_TXT.slice(BL.UNDER0).join('')); return Object.entries(BL.LAND).filter(([t, L]) => L.col && uTiles.has(t)).map(([, L]) => `<span><i style="background:${L.col}"></i>${esc(L.name)}${L.sealed ? ' (sealed)' : ''}</span>`).join(''); })()}<span><i style="background:#2b2733"></i>Rock</span><span><i style="background:#ea580c"></i>Lava</span><span><i style="background:#17384a"></i>Sunless Lake</span></div>
    </details>
  `);

  /* ==================== 2A-ii. APPROVED UNDERWORLD DUNGEONS (PLAYABLE!) & ADMIN QUEST TREE ==================== */

  sec('lab-city-inspector', 'Lab City Architectural & District Inspector', 'Approved 5 districts, 16 unified 2.5D buildings, Official Worried Prof. Cake, Pixel-Art H.M.S. Victoria Sponge & 4 Approved Resident NPCs', `
    <div class="card" style="margin-bottom:12px">
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
        <button type="button" class="btn gold sm" id="lcDepthPlaza">1. Fountain Square (27,18)</button>
        <button type="button" class="btn alt sm" id="lcDepthBehind">2. Walk Behind 2-Tile Mall (29,16)</button>
        <button type="button" class="btn alt sm" id="lcDepthSpire">3. North Civic Terrace (27,14)</button>
        <button type="button" class="btn alt sm" id="lcDepthPark">4. Botanical Park (25,15)</button>
        <button type="button" class="btn alt sm" id="lcToggleVisited" style="margin-left:auto">★ Stars: ON</button>
      </div>
      <div style="border:2.5px solid #111;border-radius:4px;overflow:hidden;background:#3b8ec2">
        <svg id="lcDepthSvg" viewBox="795 368 470 286" style="display:block;width:100%;height:auto" role="img" aria-label="Lab City live architectural overhaul">${renderLabCityDepthSVG([27, 18], true, 'victoria', LC_APPROVED_4.map(x => x.key))}</svg>
      </div>
      <div id="lcInspectOut" style="margin-top:8px;padding:7px 10px;background:#faf8f3;border:1.5px solid #111;font-size:13px"><b>🔍 Click any building, NPC, or H.M.S. Victoria Sponge on the map above</b> to inspect its coordinates &amp; role.</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:6px;margin-top:10px">
        ${LAB_CITY_DISTRICTS.map(d => `<div style="display:flex;gap:7px;align-items:flex-start;padding:6px 8px;background:#faf8f3;border:1.5px solid #d8d3c4;border-radius:4px;font-size:12px"><span style="width:16px;height:16px;flex:none;margin-top:2px;background:${d.col};border:2px solid ${d.bd};border-radius:3px"></span><div><b>${esc(d.name)}</b><br>${esc(d.desc)}</div></div>`).join('')}
      </div>
      <details style="margin-top:10px;border:1.5px solid #111;background:#fff;padding:8px 10px">
        <summary style="font:900 15px 'Barlow Condensed',sans-serif;text-transform:uppercase;cursor:pointer">📋 All 17 Lab City Landmarks &amp; Buildings (Coordinates Verified)</summary>
        <div class="wrapx" style="margin-top:8px;border-width:1px"><table><thead><tr><th>Coords</th><th>Building</th><th>District &amp; Purpose</th></tr></thead><tbody>
          ${LAB_CITY_BLDGS.map(([co, nm, ds]) => `<tr><td><code>${esc(co)}</code></td><td><b>${esc(nm)}</b></td><td class="small">${esc(ds)}</td></tr>`).join('')}
        </tbody></table></div>
      </details>
    </div>
  `);

  addGroup('Zones, Gates & Landmarks');
  /* 3.1 Zones, Gates, Shortcuts & All POIs */
  if (hasExp) {
    const poiGroup = p => p.boss ? 'Zone Bosses' : p.den ? 'Solo Den & Wild Creatures' : p.dun ? 'Dungeons v2 & Pathways' : p.shop ? 'Zone Micro-Shops' : p.cityGate ? 'Lab City Bureaucratic Gates' : (p.odd || p.vance || p.gogglesQuest) ? 'Roadside Oddities & Story Encounters' : p.cove ? 'Secret Treasure Coves' : 'Landmarks, Hubs & Guildhalls';
    const poiGroups = ['Landmarks, Hubs & Guildhalls', 'Lab City Bureaucratic Gates', 'Zone Bosses', 'Solo Den & Wild Creatures', 'Dungeons v2 & Pathways', 'Zone Micro-Shops', 'Roadside Oddities & Story Encounters', 'Secret Treasure Coves'];
    const perches = [
      { name: 'Lab City (Main Perch)', req: 'Unlocked on arrival' },
      { name: 'The Equilibrium Valley', req: 'Unlocked on arrival' },
      { name: 'Deep Fungal Woods (Compost HQ)', req: 'Unlocked on arrival' },
      { name: 'Copper Sulphate Shallows (Periodic HQ)', req: 'Unlocked on arrival' },
      { name: 'Clockwork Clockfields', req: 'Unlocked on arrival' },
      { name: 'Prism Peaks (Newtonians HQ)', req: 'Clear Gate G7 (Broken Prism Switchbacks)' },
      { name: 'The Syllabus (Crammer\'s HQ)', req: 'Clear Gate G8 OR finish Chain 1 (Barnaby\'s Mailbag)' }
    ];
    sec('gal-zones', `Zones, Pacing Gates & All ${BL_EXP.POIS.length} POIs`, `${BL_EXP.ZONES.length} zones · ${BL_EXP.GATES.length} gates · ${BL_EXP.UNDERWORLD_LINKS.length} Underworld tunnels · ${BL_EXP.POIS.length} POIs`, `
      <div class="wrapx"><table><thead><tr><th>Zone</th><th class="n">Ring</th><th>Centre</th><th>Overview</th></tr></thead><tbody>
        ${BL_EXP.ZONES.map(z => `<tr><td><b>${esc(z.name)}</b></td><td class="n">Ring ${z.ring}</td><td><code>${z.c},${z.r}</code></td><td class="small">${esc(z.desc)}</td></tr>`).join('')}
      </tbody></table></div>
      <h3>8 Airtight Pacing Gates</h3>
      <div class="wrapx"><table><thead><tr><th>Gate</th><th>Type</th><th>Coords</th><th>Unlock Requirement</th></tr></thead><tbody>
        ${BL_EXP.GATES.map(g => `<tr><td><b>${esc(g.id)} · ${esc(g.name)}</b></td><td><span class="tag" style="color:${g.type === 'hard' ? '#dc2626' : '#b45309'}">${esc(g.type)}</span></td><td><code>${g.c},${g.r}</code></td><td class="small"><b>${esc(g.req)}</b> — ${esc(g.desc)}</td></tr>`).join('')}
      </tbody></table></div>
      <div class="grid" style="--w:420px;margin-top:12px">
        <div class="card"><h3 style="margin-top:0">3 Underworld Loopback Shortcuts (0-Move Travel)</h3><table><thead><tr><th>Tunnel</th><th>Endpoints</th><th>Unlock</th></tr></thead><tbody>
          ${BL_EXP.UNDERWORLD_LINKS.map(u => `<tr><td><b>${esc(u.id)} · ${esc(u.name)}</b></td><td><code>${u.path[0].join(',')}</code> ↔ <code>${u.path[u.path.length - 1].join(',')}</code></td><td class="small">${esc(u.req)}</td></tr>`).join('')}
        </tbody></table></div>
        <div class="card"><h3 style="margin-top:0">7 Barnaby's Pigeon Post Perches</h3><table><thead><tr><th>Perch</th><th>Access</th></tr></thead><tbody>
          ${perches.map(p => `<tr><td>🕊️ <b>${esc(p.name)}</b></td><td class="small">${esc(p.req)}</td></tr>`).join('')}
        </tbody></table></div>
      </div>
      <h3>All ${(BL_EXP.SUB_PLACES || []).length} Named Mainland Sub-Places</h3>
      <details style="margin-bottom:10px;border:2px solid var(--ink);background:var(--paper);padding:8px 12px"><summary style="font:900 17px 'Barlow Condensed',sans-serif;text-transform:uppercase;cursor:pointer">Browse All ${(BL_EXP.SUB_PLACES || []).length} Sub-Places Across 15 Mainland Zones</summary>
        <div class="wrapx" style="margin-top:8px;border-width:1px"><table><thead><tr><th>Sub-Place</th><th>Biome</th><th>Coords</th></tr></thead><tbody>
          ${(BL_EXP.SUB_PLACES || []).map(sp => `<tr><td><b>${esc(sp.name)}</b></td><td><code>${esc(sp.b)}</code></td><td><code>${sp.c},${sp.r}</code></td></tr>`).join('')}
        </tbody></table></div>
      </details>
      <h3>All ${BL_EXP.POIS.length} Clickable POIs on the 60×38 Map</h3>
      ${poiGroups.map(gn => {
        const list = BL_EXP.POIS.filter(p => poiGroup(p) === gn);
        return `<details style="margin-bottom:6px;border:2px solid var(--ink);background:var(--paper);padding:8px 12px"><summary style="font:900 17px 'Barlow Condensed',sans-serif;text-transform:uppercase;cursor:pointer">${esc(gn)} <span class="cnt">(${list.length})</span></summary>
          <div class="wrapx" style="margin-top:8px;border-width:1px"><table><thead><tr><th>POI</th><th>Coords</th><th>Biome</th><th>Description</th></tr></thead><tbody>
            ${list.map(p => { const bm = BL_EXP.biomeAt(p.c, p.r); return `<tr><td>${p.ic} <b>${esc(p.name)}</b></td><td><code>${p.c},${p.r}</code></td><td><span class="tag">${esc((EXP_BIOME_META[bm] && EXP_BIOME_META[bm].name) || bm)}</span></td><td class="small">${esc(p.desc)}</td></tr>`; }).join('')}
          </tbody></table></div></details>`;
      }).join('')}
    `);
  }

  const others = places.filter(([, P]) => !['boss', 'monster', 'dungeon', 'worldboss'].includes(P.type));
  const shopCount = hasExp ? Object.keys(BL_DUN.SHOPS).length : 5;
  const shopItemCount = hasExp ? Object.values(BL_DUN.SHOPS).reduce((n, sh) => n + (sh.stock ? sh.stock.length : 0), 0) : 10;
  const oddCount = hasExp ? Object.keys(BL_DUN.ODDITIES).length : 6;
  sec('gal-places', 'Micro-Shops, Oddities, Secret Coves & Landmarks', `all ${shopCount} mainland micro-shops, ${oddCount} oddities, 3 coves & Chapters 1–2 places`, `
    ${hasExp ? `
      <h3>${shopCount} Zone Micro-Shops (${shopItemCount} Stock Entries)</h3>
      <div class="grid" style="--w:380px">${Object.entries(BL_DUN.SHOPS).map(([id, sh]) => {
        const poi = BL_EXP.POIS.find(p => p.shop === id);
        return `<div class="card"><div style="display:flex;justify-content:space-between"><h3 style="margin:0">${poi ? poi.ic + ' ' : ''}${esc(sh.name)}</h3>${poi ? `<code>${poi.c},${poi.r}</code>` : ''}</div>
          <p class="small muted">${esc(sh.zone)} · <b>${esc(sh.npc)}:</b> <q>${esc(sh.line)}</q></p>
          <table style="margin-top:6px">${sh.stock.map(it => `<tr><td><b>${esc(it.name)}</b><div class="small muted">${esc(it.desc)}</div></td><td class="n"><b>${it.cost}c</b></td></tr>`).join('')}</table></div>`;
      }).join('')}</div>

      <h3>${oddCount} Interactive Roadside Oddities (+10c daily) &amp; 3 Secret Treasure Coves (+60c daily)</h3>
      <div class="grid" style="--w:380px">${Object.entries(BL_DUN.ODDITIES).map(([id, o]) => {
        const poi = BL_EXP.POIS.find(p => p.odd === id);
        return `<div class="card"><div style="display:flex;justify-content:space-between"><b>❓ ${esc(o.title)}</b>${poi ? `<code>${poi.c},${poi.r}</code>` : ''}</div>
          <p class="small" style="margin:4px 0">${esc(o.text)}</p>
          <div class="choice-box"><ul>${o.opts.map(op => `<li><b>${esc(op.lbl)}</b> → ${esc(op.out)}</li>`).join('')}</ul></div></div>`;
      }).join('')}</div>
      <div class="grid" style="--w:300px;margin-top:10px">
        ${BL_EXP.POIS.filter(p => p.cove).map(c => `<div class="card"><div style="display:flex;justify-content:space-between"><b>${c.ic} ${esc(c.name)}</b><code>${c.c},${c.r}</code></div><p class="small" style="margin-top:4px">${esc(c.desc)}</p></div>`).join('')}
        <div class="card" style="border-left:6px solid #34d399"><div style="display:flex;justify-content:space-between"><b>🌿 Equilibrium Valley Spring</b><code>22,12</code></div><p class="small" style="margin-top:4px">Daily random +8 HP heal or +25c glacial mineral crystal (+3 Mana for Bunsen Baristas) at the Equilibrium waterfall.</p></div>
      </div>
    ` : ''}
    <h3>Chapters 1–2 Live Places</h3>
    <div class="grid" style="--w:310px">${others.map(([k, P]) => `<div class="card mon" id="pl-${k.replace(',', '-')}"><img class="px" src="${ic(P.icon)}" alt="" style="background:${layerOf(k) === 'Underworld' ? '#6b6475' : '#b9d77f'}"><div><b>${esc(P.name)}</b>
      <span class="tag">${layerOf(k)} · ${k}</span><p class="small" style="margin-top:4px">${esc(P.text)}</p></div></div>`).join('')}</div>
  `);

  /* 3.9 Misconceptions */

  window.SC.mountPage(B, () => {
  /* Chapters 1–2 maps */
  const drawLiveMaps = () => { const n = $('mapNames').checked; $('mapSurf').innerHTML = worldSVG(false, n); $('mapUnder').innerHTML = worldSVG(true, n); };
  drawLiveMaps(); $('mapNames').onchange = drawLiveMaps;

  /* Chapters 3–11 60x38 Continent Map (Studio Pixel Art, Fog-Free) */
  if (typeof BL_EXP !== 'undefined' && $('cmapVp')) {
    const vp = $('cmapVp'), info = $('cmapInfo');
    const cState = { wx: 'rain', zoom: 'fit', names: false, heart: true, secondLab: false, layers: { place: true, boss: true, gate: true, uw: false, event: true, roam: true } };
    const VB_W = 2140, VB_H = 1200, HR = 20, HW3 = Math.sqrt(3) * HR;
    const hPos = (c, r) => [HW3 * (c + 0.5 * (r & 1)) + 34, HR * 1.5 * r + 32];
    let cDown = false, cDrag = false, csx = 0, csy = 0, csl = 0, cst = 0;

    function applyCZoom(zMode, fc, fr) {
      cState.zoom = zMode;
      const svg = $('cmapSvg'); if (!svg) return;
      const vw = vp.clientWidth || 1100;
      const sc = zMode === 'fit' ? Math.max(0.45, vw / VB_W) : parseFloat(zMode);
      svg.style.width = Math.round(VB_W * sc) + 'px';
      svg.style.height = Math.round(VB_H * sc) + 'px';
      $('cmapZoomBar').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.cz === String(zMode)));
      if (fc != null && fr != null) {
        const [px, py] = hPos(fc, fr);
        vp.scrollLeft = Math.max(0, px * sc - vp.clientWidth / 2);
        vp.scrollTop = Math.max(0, py * sc - vp.clientHeight / 2);
      }
    }

    function drawCMap() {
      vp.innerHTML = continentSVG(cState.wx, cState.layers, cState.names, cState.heart, cState.secondLab);
      applyCZoom(cState.zoom);
      const svg = $('cmapSvg'); if (!svg) return;
      svg.querySelectorAll('[data-hex]').forEach(el => el.onclick = () => {
        if (cDrag) return;
        const [c, r] = el.dataset.hex.split(',').map(Number), b = BL_EXP.biomeAt(c, r);
        const ch = BL_EXP.heartTileAt ? BL_EXP.heartTileAt(c, r) : null;
        const liveName = (b === 'heart' && ch && BL.LAND[ch]) ? `Live Cakeland · ${BL.LAND[ch].name}` : null;
        const m = EXP_BIOME_META[b] || { name: b, note: '' };
        const g = BL_EXP.zoneGateFor ? BL_EXP.zoneGateFor(c, r) : null;
        const walkTag = b === 'mtn'
          ? '<span class="tag" style="color:#dc2626">⛔ COMPLETELY BLOCKED</span>'
          : b === 'cliff'
            ? '<span class="tag" style="color:#b45309">🦘 BLOCKED (Pogo Stick Only)</span>'
            : ['sea', 'lake', 'river'].includes(b)
              ? '<span class="tag" style="color:#0284c7">💧 WATER (Bridge / Archimedes\'s Duck)</span>'
              : '<span class="tag" style="color:#15803d">✓ Walkable</span>';
        const subP = BL_EXP.subPlaceAt ? BL_EXP.subPlaceAt(c, r) : '';
        info.innerHTML = `<b>Hex (${c},${r})</b> ${walkTag}${subP ? ` · 📍 <b>${esc(subP)}</b>` : ''} · Biome: <b>${esc(liveName || m.name)}</b> — ${esc(m.note)}${g ? ` · <span class="tag" style="color:#dc2626">Gated by ${esc(g.id)} (${esc(g.name)})</span>` : ''}`;
      });
      svg.querySelectorAll('[data-livek]').forEach(el => el.onclick = () => {
        if (cDrag) return;
        const P = BL.PLACES[el.dataset.livek]; if (!P) return;
        const plHref = ['boss', 'worldboss'].includes(P.type) ? `?view=bestiary#pl-${el.dataset.livek.replace(',', '-')}` : P.type === 'monster' ? '?view=bestiary#gal-monsters' : P.type === 'dungeon' ? '?view=gear#gal-dungeons' : `#pl-${el.dataset.livek.replace(',', '-')}`;
        info.innerHTML = `<b>🏝️ Live Cakeland · ${esc(P.name)}</b> (square <code>${el.dataset.livek}</code>) — ${esc(P.text)} <a href="${plHref}" style="font-weight:700;margin-left:6px">Jump to entry ↓</a>`;
      });
      svg.querySelectorAll('[data-poi]').forEach(el => el.onclick = () => {
        if (cDrag) return;
        const p = BL_EXP.POIS[+el.dataset.poi]; if (!p) return;
        const b = BL_EXP.biomeAt(p.c, p.r), m = EXP_BIOME_META[b] || { name: b };
        const secLink = p.boss ? '?view=bestiary#gal-bosses' : p.den ? '?view=bestiary#gal-monsters' : p.dun ? '?view=gear#gal-dungeons' : p.shop || p.odd || p.cove ? '#gal-places' : p.firstlab ? '?view=story#plot' : '#gal-zones';
        info.innerHTML = `<b>${p.ic} ${esc(p.name)}</b> <code>(${p.c},${p.r})</code> · <span class="tag">${esc(m.name)}</span> — ${esc(p.desc)} <a href="${secLink}" style="font-weight:700;margin-left:6px">See in Gallery ↓</a>`;
      });
      svg.querySelectorAll('[data-gate]').forEach(el => el.onclick = () => {
        if (cDrag) return;
        const g = BL_EXP.GATES[+el.dataset.gate]; if (!g) return;
        info.innerHTML = `<b>🔒 ${esc(g.id)} · ${esc(g.name)}</b> <code>(${g.c},${g.r})</code> <span class="tag" style="color:${g.type === 'hard' ? '#dc2626' : '#b45309'}">${esc(g.type)} gate</span> — <b>Requires:</b> ${esc(g.req)}. ${esc(g.desc)}`;
      });
      svg.querySelectorAll('[data-uw]').forEach(el => el.onclick = () => {
        if (cDrag) return;
        const u = BL_EXP.UNDERWORLD_LINKS[+el.dataset.uw]; if (!u) return;
        info.innerHTML = `<b>🚇 Underworld Shortcut ${esc(u.id)} · ${esc(u.name)}</b> (<code>${u.path[0].join(',')}</code> ↔ <code>${u.path[u.path.length - 1].join(',')}</code>) — ${esc(u.req)}`;
      });
      svg.querySelectorAll('[data-roam]').forEach(el => el.onclick = () => {
        if (cDrag) return;
        const npc = BL_EXP.ROAMERS[+el.dataset.roam]; if (!npc) return;
        const pos = BL_EXP.roamingPos(npc.id);
        info.innerHTML = `<b>👣 Roaming NPC: ${esc(npc.name)}</b> (${esc(npc.role)} · Today at <code>${pos ? pos.c + ',' + pos.r : ''}</code>) — ${esc(npc.desc)} <b>Route:</b> ${npc.route.map(pt => `(${pt[0]},${pt[1]})`).join(' → ')}`;
      });
      svg.querySelectorAll('[data-flavour]').forEach(el => el.onclick = () => {
        if (cDrag) return;
        const f = BL_EXP.FLAVOUR_LANDMARKS && BL_EXP.FLAVOUR_LANDMARKS[+el.dataset.flavour]; if (!f) return;
        info.innerHTML = `<b>🏛️ Scenic Landmark · ${esc(f.name)}</b> <code>(${f.c},${f.r})</code> — ${esc(f.desc)}`;
      });
      svg.querySelectorAll('[data-seadet]').forEach(el => el.onclick = () => {
        if (cDrag) return;
        const sd = BL_EXP.SEA_DETAILS && BL_EXP.SEA_DETAILS[+el.dataset.seadet]; if (!sd) return;
        info.innerHTML = `<b>⛵ Revision Sea · ${esc(sd.name)}</b> — ${esc(sd.desc)}`;
      });
      svg.querySelectorAll('[data-zone]').forEach(el => el.onclick = () => {
        if (cDrag) return;
        const z = BL_EXP.ZONES.find(x => x.id === el.dataset.zone); if (!z) return;
        info.innerHTML = `<b>${esc(z.name)}</b> (Ring ${z.ring} · Centre <code>${z.c},${z.r}</code>) — ${esc(z.desc)}`;
      });
    }

    $('cmapZoomBar').onclick = e => { const b = e.target.closest('[data-cz]'); if (b) applyCZoom(b.dataset.cz); };
    $('cmapWxBar').onclick = e => {
      const b = e.target.closest('[data-cwx]'); if (!b) return;
      cState.wx = b.dataset.cwx;
      $('cmapWxBar').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      drawCMap();
    };
    $('cmapLayerBar').onclick = e => {
      const nb = e.target.closest('#cmapNamesBtn');
      if (nb) { cState.names = !cState.names; nb.classList.toggle('on', cState.names); drawCMap(); return; }
      const hb = e.target.closest('#cmapHeartBtn');
      if (hb) { cState.heart = !cState.heart; hb.classList.toggle('on', cState.heart); drawCMap(); return; }
      const slb = e.target.closest('#cmapSecondLabBtn');
      if (slb) { cState.secondLab = !cState.secondLab; slb.classList.toggle('on', cState.secondLab); drawCMap(); info.innerHTML = cState.secondLab ? '<b>🏛️ Previewing Post-Chapter 11 Continent:</b> Lab City\'s central label updates permanently to gold <b>✦ THE SECOND LAB ✦</b> and all 4 Lab City gates show open ✓!' : '<b>Returned to default Chapter 3 continent view</b> (Lab City).'; return; }
      const b = e.target.closest('[data-cly]'); if (!b) return;
      cState.layers[b.dataset.cly] = !cState.layers[b.dataset.cly];
      b.classList.toggle('on', cState.layers[b.dataset.cly]);
      drawCMap();
    };
    $('cmapJumps').onclick = e => {
      const b = e.target.closest('[data-cjz]'); if (!b) return;
      const z = BL_EXP.ZONES.find(x => x.id === b.dataset.cjz); if (!z) return;
      applyCZoom('1.8', z.c, z.r);
      info.innerHTML = `<b>${esc(z.name)}</b> (Ring ${z.ring} · Centre <code>${z.c},${z.r}</code>) — ${esc(z.desc)}`;
    };
    vp.addEventListener('mousedown', e => {
      if (e.target.closest('[data-poi],[data-gate],[data-roam],[data-zone],[data-uw],[data-livek],[data-flavour],[data-seadet]')) return;
      cDown = true; cDrag = false; csx = e.clientX; csy = e.clientY; csl = vp.scrollLeft; cst = vp.scrollTop; vp.style.cursor = 'grabbing';
    });
    window.addEventListener('mousemove', e => {
      if (!cDown) return;
      if (Math.hypot(e.clientX - csx, e.clientY - csy) > 5) cDrag = true;
      vp.scrollLeft = csl - (e.clientX - csx); vp.scrollTop = cst - (e.clientY - csy);
    });
    window.addEventListener('mouseup', () => { cDown = false; vp.style.cursor = 'grab'; setTimeout(() => { cDrag = false; }, 0); });
    drawCMap();
  }

  /* Typical Full Playthrough table */
  /* Interactive Lab City Walk-Behind Y-Depth Switcher, Click Inspector & 5-Colour Baron Switcher */
  let lcCurCoord = [27, 18], lcCurBtn = 'lcDepthPlaza', lcShowVisited = true;
  const bindLcInspect = () => {
    const svg = $('lcDepthSvg'), out = $('lcInspectOut');
    if (!svg || !out || typeof BL_EXP === 'undefined') return;
    svg.querySelectorAll('[data-flavour]').forEach(el => el.onclick = () => {
      const f = BL_EXP.FLAVOUR_LANDMARKS[+el.dataset.flavour]; if (!f) return;
      out.innerHTML = `<b>🏛️ ${esc(f.name)}</b> <code>(${f.c},${f.r})</code> — ${esc(f.desc)}`;
    });
    svg.querySelectorAll('[data-poi]').forEach(el => el.onclick = () => {
      const p = BL_EXP.POIS[+el.dataset.poi]; if (!p) return;
      out.innerHTML = `<b>${p.ic || '📍'} ${esc(p.name)}</b> <code>(${p.c},${p.r})</code> — ${esc(p.desc)}`;
    });
    svg.querySelectorAll('[data-citynpc]').forEach(el => el.onclick = () => {
      const id = el.dataset.citynpc;
      const cand = (window.__LC_10_CANDIDATES || []).find(x => x.key === id);
      out.innerHTML = cand
        ? `<b>💬 ${esc(cand.name)}</b> <code>${esc(cand.spot)}</code> — ${cand.desc}`
        : `<b>💬 Lab City Resident NPC</b>`;
    });
    svg.querySelectorAll('[data-cityboat]').forEach(el => el.onclick = () => {
      out.innerHTML = `<b>🍰 H.M.S. Victoria Sponge (Docked at Pier 28,21)</b> — True 64×48 chunky pixel-art waterproof sponge-cake ferry with jam &amp; cream stripe, sprinkled icing deck, wheelhouse cabin, rolling-pin bowsprit &amp; striped birthday-candle mast!`;
    });
  };
  const redrawLc = () => {
    const svg = $('lcDepthSvg');
    if (svg && window.__renderLabCityDepthSVG) {
      svg.innerHTML = window.__renderLabCityDepthSVG(lcCurCoord, lcShowVisited);
      bindLcInspect();
    }
  };
  const setDepthDemo = (coord, activeId) => {
    lcCurCoord = coord; lcCurBtn = activeId;
    redrawLc();
    ['lcDepthPlaza', 'lcDepthBehind', 'lcDepthSpire', 'lcDepthPark'].forEach(id => {
      const b = $(id); if (!b) return;
      b.className = id === activeId ? 'btn gold sm' : 'btn alt sm';
    });
  };
  bindLcInspect();
  if ($('lcDepthPlaza'))  $('lcDepthPlaza').onclick  = () => setDepthDemo([27, 18], 'lcDepthPlaza');
  if ($('lcDepthBehind')) $('lcDepthBehind').onclick = () => setDepthDemo([29, 16], 'lcDepthBehind');
  if ($('lcDepthSpire'))  $('lcDepthSpire').onclick  = () => setDepthDemo([27, 14], 'lcDepthSpire');
  if ($('lcDepthPark'))   $('lcDepthPark').onclick   = () => setDepthDemo([25, 15], 'lcDepthPark');
  if ($('lcToggleVisited')) $('lcToggleVisited').onclick = () => {
    lcShowVisited = !lcShowVisited;
    $('lcToggleVisited').textContent = lcShowVisited ? '★ Stars: ON' : '★ Stars: OFF';
    redrawLc();
  };
  document.querySelectorAll('[data-baron-mode]').forEach(btn => btn.onclick = () => {
    const id = btn.dataset.baronMode;
    if (typeof BV_STUDIO === 'undefined' || !BV_STUDIO.BARON_CHEM_MODES || !BV_STUDIO.BARON_CHEM_MODES[id]) return;
    const m = BV_STUDIO.BARON_CHEM_MODES[id];
    if ($('baronDemoImg')) $('baronDemoImg').src = BV_STUDIO.baronSprite(id);
    if ($('baronDemoBadge')) $('baronDemoBadge').textContent = m.badge;
    if ($('baronDemoWhy')) $('baronDemoWhy').textContent = m.why;
    document.querySelectorAll('[data-baron-mode]').forEach(x => { x.style.opacity = x === btn ? '1' : '.72'; x.style.transform = x === btn ? 'scale(1.06)' : 'none'; });
  });

  if ($('popSandbox') && typeof MutationObserver !== 'undefined') {
    const sbEl = $('popSandbox');
    new MutationObserver(() => {
      if (!sbEl.hidden && sbEl.innerHTML.trim()) sbEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }).observe(sbEl, { attributes: true, attributeFilter: ['hidden'] });
  }

  }, { showDock: false });
};
