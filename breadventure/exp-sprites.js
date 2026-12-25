/* Breadventure Land — Studio-Grade Auto-Outlined & 3-Tone-Shaded Pixel Art Engine (v2)
   Pure in-game pixel art matching breadventure/adventurer-pixel.js (PIXEL).
   Incorporates all user art-direction notes:
   - Granny Mycelia: glowing mushroom lantern + curved mushroom hat (V2) + warm brown coat (V3)
   - Kevin: refined V1 anxious cyan orb
   - Lord Rote: tall austere narrow-spectacled grey academic (3 refined takes)
   - Forgotten Sourdough Starter: solemn/mysterious antique cellar jar (NOT smiling!)
   - Baron Von Beaker: 3 brand-new alchemist takes
   - Librarian: 3 brand-new non-book character designs
   - Full Guild Casts (1 leader + related NPCs per guild)
   - Physics Guildhall with vibrant refracted rainbow + redesigned Chem & Crammer's halls
   - 12 brand-new original monsters & bosses + The Denatured Protein
   - 4 brand-new steeds replacing skipped ones */
window.BV_STUDIO = (() => {
  const INKC = '#1b1b1f';
  const hex = h => {
    const s = h.length === 4 ? '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h;
    return [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  };
  const tone = (h, f) => '#' + hex(h).map(v => Math.max(0, Math.min(255, Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f))))).map(v => v.toString(16).padStart(2, '0')).join('');

  function layer(fn) {
    const fill = new Map(), det = new Map(), glow = new Map();
    const key = (x, y) => Math.round(x) + ',' + Math.round(y);
    const api = {
      r(x, y, w, h, c) {
        for (let i = Math.round(x); i < Math.round(x + w); i++)
          for (let j = Math.round(y); j < Math.round(y + h); j++) fill.set(key(i, j), c);
        return api;
      },
      e(cx, cy, rx, ry, c) {
        for (let i = Math.floor(cx - rx); i <= Math.ceil(cx + rx); i++)
          for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++)
            if (((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2 <= 1.05) fill.set(key(i, j), c);
        return api;
      },
      tri(cx, topY, h, halfBase, c) {
        const steps = Math.abs(h), dir = h < 0 ? -1 : 1;
        for (let dy = 0; dy < steps; dy++) {
          const hw = Math.round((dy / Math.max(1, steps - 1)) * halfBase);
          for (let dx = -hw; dx <= hw; dx++) fill.set(key(cx + dx, topY + dy * dir), c);
        }
        return api;
      },
      line(x0, y0, x1, y1, c, thick = 1) {
        const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
        for (let s = 0; s <= steps; s++) {
          const x = Math.round(x0 + (x1 - x0) * s / steps), y = Math.round(y0 + (y1 - y0) * s / steps);
          for (let dx = 0; dx < thick; dx++) for (let dy = 0; dy < thick; dy++) fill.set(key(x + dx, y + dy), c);
        }
        return api;
      },
      f(c, ...pts) { pts.forEach(([x, y]) => fill.set(key(x, y), c)); return api; },
      cut(...pts) { pts.forEach(([x, y]) => fill.delete(key(x, y))); return api; },
      cutR(x, y, w, h) {
        for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) fill.delete(key(i, j));
        return api;
      },
      d(c, ...pts) { pts.forEach(([x, y]) => det.set(key(x, y), c)); return api; },
      dr(x, y, w, h, c) {
        for (let i = Math.round(x); i < Math.round(x + w); i++)
          for (let j = Math.round(y); j < Math.round(y + h); j++) det.set(key(i, j), c);
        return api;
      },
      g(c, ...pts) { pts.forEach(([x, y]) => glow.set(key(x, y), c)); return api; },
      spark(cx, cy, c, c2 = '#ffffff') {
        glow.set(key(cx, cy), c2);
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => glow.set(key(cx + a, cy + b), c));
        return api;
      }
    };
    fn(api);
    return { fill, det, glow };
  }

  function renderLayers(w, h, layers, ox = 0, oy = 0) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d');
    for (const L of layers) {
      if (!L) continue;
      const has = (x, y) => L.fill.has(x + ',' + y);
      const put = (x, y, c) => {
        const px = x + ox, py = y + oy;
        if (px < 0 || py < 0 || px >= w || py >= h) return;
        ctx.fillStyle = c; ctx.fillRect(px, py, 1, 1);
      };
      const out = new Set();
      for (const k of L.fill.keys()) {
        const [x, y] = k.split(',').map(Number);
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { if (!has(x + a, y + b)) out.add((x + a) + ',' + (y + b)); });
      }
      out.forEach(k => { const [x, y] = k.split(',').map(Number); put(x, y, INKC); });
      for (const [k, c] of L.fill) {
        const [x, y] = k.split(',').map(Number);
        const shaded = !has(x, y + 1) ? tone(c, -0.22) : !has(x, y - 1) ? tone(c, 0.26) : !has(x + 1, y) ? tone(c, -0.1) : c;
        put(x, y, shaded);
      }
      for (const [k, c] of L.det) { const [x, y] = k.split(',').map(Number); put(x, y, c); }
      for (const [k, c] of L.glow) { const [x, y] = k.split(',').map(Number); put(x, y, c); }
    }
    return cv.toDataURL();
  }

  const char42 = layers => renderLayers(42, 54, layers, 1, 12);
  const art48 = layers => renderLayers(48, 48, layers, 0, 0);

  const baseHuman = (skin = '#f1c27d', shoe = '#4b3621') => [
    layer(a => {
      a.r(15, 19, 10, 10, '#e5e7eb');
      a.r(11, 20, 3, 7, skin).r(26, 20, 3, 7, skin).r(11, 27, 3, 2, skin).r(26, 27, 3, 2, skin);
      a.r(16, 29, 3, 8, skin).r(21, 29, 3, 8, skin).r(15, 37, 4, 2, shoe).r(21, 37, 4, 2, shoe);
    }),
    layer(a => {
      a.r(13, 5, 14, 14, skin).cut([13, 5], [26, 5], [13, 18], [26, 18]);
      a.r(12, 10, 1, 3, skin).r(27, 10, 1, 3, skin);
    })
  ];

  const eyesWarm = (a, glasses = false) => {
    a.d(INKC, [16, 11], [17, 10], [18, 11], [21, 11], [22, 10], [23, 11]);
    a.d('#f4a3a3', [14, 13], [15, 13], [24, 13], [25, 13]);
    a.d(INKC, [18, 15], [19, 16], [20, 16], [21, 15]);
    if (glasses) a.d('#cbd5e1', [15, 10], [15, 11], [16, 12], [17, 12], [18, 11], [19, 11], [20, 11], [21, 11], [22, 12], [23, 12], [24, 11], [24, 10]);
  };
  const eyesNormal = (a, eyeCol = '#1b1b1f', smile = true) => {
    a.dr(16, 10, 2, 3, INKC).dr(22, 10, 2, 3, INKC).d('#ffffff', [16, 10], [22, 10]);
    if (eyeCol !== INKC) a.d(eyeCol, [17, 11], [23, 11]);
    if (smile) a.d(INKC, [18, 15], [19, 16], [20, 16], [21, 15]);
    else a.d(INKC, [18, 15], [19, 15], [20, 15], [21, 15]);
  };

  /* Dynamic Heroic GBA Character Helper — supports 7 varied characterful poses so the cast never looks copy-pasted! */
  const heroStance = (a, { coat = '#f8fafc', lapel = '#e2e8f0', shirt = '#1e293b', pants = '#1e293b', boot = '#573b26', glove = '#d4a359', raiseLeft = true, hipRight = true, pose = 'hero' } = {}) => {
    // Varied leg stances!
    if (pose === 'stride') {
      a.r(12, 30, 4, 7, pants).r(23, 29, 4, 7, pants);
      a.r(10, 36, 5, 4, boot).r(24, 35, 5, 4, boot).dr(10, 36, 5, 1, tone(boot, 0.28)).dr(24, 35, 5, 1, tone(boot, 0.28));
    } else if (pose === 'proctor') {
      // Crisp upright parallel paper-stack exam-proctor stance!
      a.r(15, 30, 4, 7, pants).r(21, 30, 4, 7, pants);
      a.r(14, 37, 5, 3, boot).r(21, 37, 5, 3, boot).dr(14, 37, 5, 1, tone(boot, 0.25)).dr(21, 37, 5, 1, tone(boot, 0.25));
    } else if (pose === 'inspect') {
      // Slight leaning stance stepping right!
      a.r(13, 30, 4, 7, pants).r(23, 30, 4, 7, pants);
      a.r(12, 36, 5, 4, boot).r(23, 36, 6, 4, boot).dr(12, 36, 5, 1, tone(boot, 0.28)).dr(23, 36, 6, 1, tone(boot, 0.28));
    } else {
      a.r(14, 30, 4, 7, pants).r(22, 30, 4, 7, pants);
      a.r(13, 36, 5, 4, boot).r(22, 36, 5, 4, boot).dr(13, 36, 5, 1, tone(boot, 0.28)).dr(22, 36, 5, 1, tone(boot, 0.28));
    }
    // Tailored coat / cardigan body
    a.r(13, 18, 14, 15, coat).r(12, 26, 16, 7, coat);
    a.r(17, 18, 6, 4, shirt);
    a.dr(14, 28, 3, 3, lapel).dr(23, 28, 3, 3, lapel);
    a.d('#64748b', [19, 22], [19, 25], [19, 28], [19, 31]);
    // Varied arm poses!
    if (pose === 'inspect') {
      // Left hand holds seedling low-left; right arm reaches out forward-right holding magnifying glass!
      a.r(9, 21, 4, 8, coat).r(8, 28, 4, 3, glove);
      a.line(27, 21, 32, 18, coat, 3).r(31, 16, 4, 4, glove);
    } else if (pose === 'cradle') {
      // Both arms curved warmly forward presenting prop right in front of chest!
      a.line(12, 20, 10, 25, coat, 3).line(11, 26, 15, 27, coat, 2).r(14, 25, 3, 3, glove);
      a.line(28, 20, 30, 25, coat, 3).line(29, 26, 25, 27, coat, 2).r(23, 25, 3, 3, glove);
    } else if (pose === 'stride') {
      // Left arm swept back joyfully; right arm lifted high waving chromatography strip!
      a.line(12, 21, 7, 26, coat, 3).r(5, 26, 3, 3, glove);
      a.line(27, 20, 32, 14, coat, 3).r(31, 11, 4, 4, glove);
    } else if (pose === 'proctor') {
      // Left arm hugs wooden clipboard snugly to chest; right arm bent neatly holding pencil!
      a.r(10, 20, 4, 9, coat).r(11, 27, 4, 3, glove);
      a.line(27, 21, 30, 24, coat, 3).r(29, 22, 3, 3, glove);
    } else if (pose === 'squint') {
      // Both hands raised slightly forward holding upside-down syllabus open in front!
      a.line(12, 20, 8, 22, coat, 3).r(7, 21, 4, 3, glove);
      a.line(28, 20, 31, 22, coat, 3).r(29, 21, 4, 3, glove);
    } else if (pose === 'pour') {
      // Right arm lifted high pouring copper kettle; left hand extended low catching espresso in flask!
      a.line(12, 22, 8, 25, coat, 3).r(6, 25, 4, 3, glove);
      a.line(27, 20, 32, 15, coat, 3).r(31, 13, 4, 4, glove);
    } else {
      if (raiseLeft) a.line(13, 21, 7, 16, coat, 3).r(5, 12, 4, 4, glove);
      else a.r(9, 20, 4, 9, coat).r(9, 28, 3, 3, glove);
      if (hipRight) a.line(27, 21, 31, 25, coat, 3).line(30, 26, 26, 28, coat, 2).r(25, 27, 4, 3, glove);
      else a.r(27, 20, 4, 9, coat).r(28, 28, 3, 3, glove);
    }
  };

  /* Baron Von Beaker — 5 Dynamic Quest/Weather Chemistry Indicator Colours! */
  const BARON_CHEM_MODES = {
    amber:   { id: 'amber',   name: 'Amber Reagent (Default)',     badge: '⚗️ AMBER REAGENT · STANDARD PERIODIC BREW',          liq: '#f59e0b', hi: '#fde047', tube: '#38bdf8', why: 'Default warm bubbling conical-flask brew at Periodic League Hall.' },
    green:   { id: 'green',   name: 'Neutral Emerald (pH 7.00)',   badge: '🧪 NEUTRAL EMERALD (pH 7.00) · SOUTH GATE SOLVED!',  liq: '#22c55e', hi: '#86efac', tube: '#38bdf8', why: 'Turned exact emerald Universal-Indicator green when you settled the South Gate pH 6 vs pH 7 dispute!' },
    blue:    { id: 'blue',    name: 'Hydrated CuSO₄ Blue',         badge: '💧 HYDRATED CuSO₄·5H₂O BLUE · RAIN / PENTAHYDRATE!', liq: '#0ea5e9', hi: '#7dd3fc', tube: '#facc15', why: 'Blazing copper(II) sulphate blue — reacting to Rain weather or calming The Pentahydrate!' },
    purple:  { id: 'purple',  name: 'Alkali Indicator Purple',     badge: '🟣 STRONG ALKALI PURPLE (pH 13) · HALIDES CALMED!',  liq: '#9333ea', hi: '#d8b4fe', tube: '#34d399', why: 'Universal Indicator swung royal purple after you calmed the Alkali Flats Halide Trio!' },
    crimson: { id: 'crimson', name: 'Exothermic Crimson-Orange',   badge: '🔥 EXOTHERMIC CRIMSON · BURIED FIRST LAB UNSEALED!', liq: '#ef4444', hi: '#fca5a5', tube: '#fde047', why: 'Glowing fierce exothermic crimson as the Buried First Lab & Pre-Spec Trio converge!' }
  };

  function baronState(st, wxId) {
    const s = st || {};
    if ((s.firstLabStage || 0) >= 2) return BARON_CHEM_MODES.crimson;
    if ((s.bossesDefeated || []).includes('halides')) return BARON_CHEM_MODES.purple;
    if ((s.cityGates && s.cityGates.south) && wxId !== 'rain') return BARON_CHEM_MODES.green;
    if (wxId === 'rain' || (s.bossesDefeated || []).includes('pentahydrate')) return BARON_CHEM_MODES.blue;
    return BARON_CHEM_MODES.amber;
  }

  const baronCache = {};
  function renderBaron(modeObj) {
    const m = modeObj || BARON_CHEM_MODES.amber;
    if (baronCache[m.id]) return baronCache[m.id];
    baronCache[m.id] = char42([
      layer(a => {
        heroStance(a, { coat: '#f8fafc', lapel: '#cbd5e1', shirt: '#1e293b', pants: '#1e293b', boot: '#5c4033', glove: '#d99b43', raiseLeft: true, hipRight: true });
        // Flared golden-brass high alchemist collar!
        a.r(12, 16, 16, 4, '#d97706').r(10, 14, 4, 4, '#f59e0b').r(26, 14, 4, 4, '#f59e0b');
        a.r(15, 17, 10, 3, '#1e293b').d('#fef08a', [11, 15], [28, 15], [14, 19], [25, 19]);
      }),
      layer(a => {
        // Raised glowing test tube in left gloved hand!
        a.r(5, 2, 4, 11, '#e0f2fe').r(6, 5, 2, 7, m.tube).d('#ffffff', [5, 4], [5, 7]).spark(7, -1, m.tube);
      }),
      layer(a => {
        // Iconic Wave 3 Corked Conical Erlenmeyer Flask Head + Dynamic Bubbling Chemical Liquid!
        a.r(17, -7, 6, 4, '#b45309').dr(18, -6, 4, 1, '#f59e0b'); // chunky cork stopper
        a.r(17, -3, 6, 6, '#e0f2fe').tri(19.5, 1, 16, 9, '#e0f2fe'); // clear glass conical flask
        a.tri(19.5, 7, 10, 8, m.liq); // bubbling chemical liquid!
        a.dr(14, 10, 11, 2, m.hi); // glowing meniscus
        a.d('#ffffff', [16, 4], [15, 7], [14, 11], [17, 13], [21, 12], [23, 14]); // glass specular + bubbles!
        a.d(m.hi, [18, 9], [22, 11], [19, 14]).spark(19, 4, m.hi);
      })
    ]);
    return baronCache[m.id];
  }

  function baronSprite(modeOrState, wxId) {
    if (typeof modeOrState === 'string' && BARON_CHEM_MODES[modeOrState]) return renderBaron(BARON_CHEM_MODES[modeOrState]);
    return renderBaron(baronState(modeOrState, wxId));
  }

  /* ==================== 1. NPCS (42x54 REFINED TO MATCH HEROIC BARON VON BEAKER STYLE!) ==================== */
  const NPCS = {
    /* Granny Mycelia: Revised in Baron Von Beaker heroic GBA coat/boots/staff silhouette! */
    granny_mycelia: [
      {
        label: 'Revised · Brown Wool Coat, Red Toadstool Hat & Lantern Staff',
        src: () => char42([
          layer(a => a.e(19.5, 11, 9, 6, '#e2e8f0')),
          layer(a => {
            heroStance(a, { coat: '#854d0e', lapel: '#713f12', shirt: '#a16207', pants: '#451a03', boot: '#5c4033', glove: '#f4cfa6', raiseLeft: true, hipRight: true });
            a.r(13, 18, 14, 3, '#a16207').d('#facc15', [19, 22], [19, 26], [19, 30]);
          }),
          layer(a => {
            a.r(13, 6, 14, 12, '#f4cfa6').cut([13, 6], [26, 6], [13, 17], [26, 17]);
            a.r(12, 7, 2, 6, '#f1f5f9').r(26, 7, 2, 6, '#f1f5f9');
            eyesWarm(a, true);
          }),
          layer(a => { // curved storybook red-spotted toadstool cap!
            a.e(19.5, 2, 13.5, 6.5, '#b91c1c').e(14, 4, 6, 3, '#dc2626').e(25, 4, 6, 3, '#dc2626');
            a.r(9, 6, 22, 2, '#fef3c7');
            a.e(14, 0, 2.2, 1.6, '#fff7ed').e(21, -1, 2.4, 1.8, '#fff7ed').e(27, 2, 2, 1.5, '#fff7ed');
          }),
          layer(a => { // crooked wooden staff with glowing green mushroom lantern!
            a.line(6, 11, 6, 39, '#78350f', 2).line(6, 11, 10, 9, '#78350f', 1);
            a.e(9, 14, 4, 2.4, '#22c55e').r(7, 16, 4, 4, '#a3e635').d('#ffffff', [9, 15], [9, 17]);
            a.spark(9, 11, '#fef08a');
          })
        ])
      }
    ],

    /* Kevin: User picked V1! Refined crisp version */
    kevin_electron: [
      {
        label: 'Locked In · V1 Anxious Cyan Orb',
        src: () => char42([
          layer(a => {
            a.line(4, 24, 35, 12, '#38bdf8', 1).line(6, 10, 34, 28, '#67e8f9', 1);
            a.spark(5, 10, '#ffffff').spark(35, 12, '#fde047').spark(33, 28, '#67e8f9');
          }),
          layer(a => {
            a.e(19.5, 18, 10, 10, '#06b6d4').e(18, 15, 5, 4, '#67e8f9');
            a.d('#ffffff', [15, 12], [16, 12], [15, 13]);
            a.dr(14, 15, 4, 5, '#ffffff').dr(21, 15, 4, 5, '#ffffff');
            a.dr(16, 17, 2, 3, INKC).dr(22, 17, 2, 3, INKC);
            a.d('#ffffff', [16, 17], [22, 17]);
            a.d(INKC, [14, 13], [15, 12], [24, 12], [25, 13]);
            a.d(INKC, [18, 22], [19, 21], [20, 21], [21, 22]);
          }),
          layer(a => {
            a.r(12, 26, 15, 3, '#facc15').r(22, 28, 3, 6, '#f59e0b');
            a.d('#dc2626', [14, 27], [18, 27], [22, 27], [23, 31]);
            a.r(15, 30, 3, 5, '#0891b2').r(21, 30, 3, 5, '#0891b2');
          }),
          layer(a => {
            a.r(6, 20, 5, 8, '#fef3c7').d('#b45309', [7, 22], [9, 23], [8, 25]).d('#dc2626', [8, 24]);
          })
        ])
      }
    ],

    /* Lord Rote: Revised in heroic Baron-style tailored coat, high collar, raised Red-Ink Stylus & brass 97 cm ruler! */
    lord_rote: [
      {
        label: 'Revised · Glowing Red-Ink Stylus & 97 cm Brass Rule',
        src: () => char42([
          layer(a => {
            heroStance(a, { coat: '#3f3f46', lapel: '#27272a', shirt: '#18181b', pants: '#18181b', boot: '#27272a', glove: '#18181b', raiseLeft: true, hipRight: false });
            a.r(12, 16, 16, 4, '#52525b').r(10, 14, 4, 4, '#27272a').r(26, 14, 4, 4, '#27272a');
            a.d('#dc2626', [19, 19], [19, 22], [19, 25], [19, 28]);
          }),
          layer(a => {
            a.r(14, 3, 12, 13, '#e5e7eb').cut([14, 3], [25, 3], [14, 15], [25, 15]);
            a.r(13, 0, 14, 4, '#334155').d('#cbd5e1', [15, 2], [24, 2]);
            a.dr(15, 7, 4, 2, '#f8fafc').dr(21, 7, 4, 2, '#f8fafc');
            a.d(INKC, [17, 8], [22, 8], [15, 6], [16, 6], [17, 7], [22, 7], [23, 6], [24, 6]);
            a.d(INKC, [18, 13], [19, 13], [20, 13], [21, 13]);
          }),
          layer(a => { // raised glowing Red-Ink Stylus in left hand + 97 cm brass ruler in right!
            a.line(6, 13, 3, 2, '#1e293b', 2).d('#ef4444', [3, 1], [2, 0]).spark(2, -1, '#f87171');
            a.r(31, 13, 4, 21, '#f59e0b').d('#78350f', [31, 15], [31, 18], [31, 21], [31, 24], [31, 27], [31, 30]);
          })
        ])
      }
    ],

    /* Forgotten Sourdough Starter: V1 Antique Jar — SOLEMN / MYSTERIOUS, NOT HAPPY! */
    sourdough_starter: [
      {
        label: 'V1 · Solemn Ancient Oracle Jar',
        src: () => char42([
          layer(a => {
            a.r(9, 10, 22, 26, '#bae6fd').cut([9, 10], [30, 10], [9, 35], [30, 35]);
            a.r(11, 15, 18, 19, '#e9d48b').e(16, 15, 5, 3, '#d4902a').e(24, 14, 5, 3, '#fde68a');
            a.d('#ffffff', [11, 14], [11, 18], [11, 22], [11, 26]);
            a.d('#92400e', [14, 29], [25, 31], [19, 32], [26, 23]); // ancient fermentation bubbles
            // heavy-lidded solemn ancient eyes (NOT smiling!)
            a.dr(14, 20, 5, 4, '#ffffff').dr(21, 20, 5, 4, '#ffffff');
            a.dr(14, 19, 5, 2, '#b45309').dr(21, 19, 5, 2, '#b45309'); // heavy ancient eyelids
            a.dr(16, 22, 2, 2, INKC).dr(22, 22, 2, 2, INKC);
            a.d('#78350f', [18, 28], [19, 28], [20, 28], [21, 28]); // quiet neutral/solemn line
          }),
          layer(a => {
            a.line(9, 8, 28, 3, '#64748b', 3).r(28, 8, 3, 6, '#92400e');
            a.spark(17, 1, '#facc15').spark(23, -3, '#2dd4bf').spark(11, -1, '#fde68a');
          })
        ])
      },
      {
        label: 'V2 · Brooding Glowing-Eyed Jar',
        src: () => char42([
          layer(a => {
            a.r(9, 10, 22, 26, '#94a3b8').cut([9, 10], [30, 10], [9, 35], [30, 35]);
            a.r(11, 14, 18, 20, '#d97706').e(19.5, 15, 8, 3, '#f59e0b');
            a.dr(15, 21, 3, 2, '#fef08a').dr(22, 21, 3, 2, '#fef08a'); // eerie glowing wise eyes
            a.d('#ffffff', [16, 21], [23, 21]);
            a.d('#78350f', [14, 27], [17, 29], [22, 28], [25, 26]);
          }),
          layer(a => {
            a.r(11, 6, 18, 4, '#475569').r(28, 8, 3, 7, '#b45309');
            a.spark(19, 1, '#fde047').spark(13, 3, '#a3e635').spark(26, 2, '#67e8f9');
          })
        ])
      }
    ],

    /* Baron Von Beaker: Wave 3 Heroic Design + Dynamic 5-Colour Chemistry Indicator! */
    baron_beaker: [
      {
        label: 'Wave 3 Heroic · Dynamic Chemistry Indicator Baron',
        src: () => renderBaron(BARON_CHEM_MODES.amber)
      }
    ],

    /* The Librarian: APPROVED V1b (Stern "SHHH!" Face + Half-Moon Glasses) promoted to canonical index 0! */
    librarian: [
      {
        label: 'V1b Approved · Stern "SHHH!" Face + Half-Moon Glasses',
        src: () => char42([
          layer(a => {
            a.tri(19.5, 1, 38, 13, '#312e81').r(13, 6, 14, 12, '#e2c2a2').cut([13, 6], [26, 6]);
            a.dr(15, 10, 4, 2, '#f8fafc').dr(21, 10, 4, 2, '#f8fafc');
            a.d(INKC, [17, 10], [22, 10], [15, 8], [16, 8], [17, 8], [22, 8], [23, 8], [24, 8]);
            a.r(19, 13, 2, 5, '#e2c2a2').d(INKC, [18, 14], [21, 14]);
            a.r(15, 22, 10, 14, '#1e1b4b').d('#facc15', [17, 24], [19, 25], [21, 24]);
          }),
          layer(a => {
            a.r(5, 18, 4, 11, '#fef3c7').e(7, 15, 2.5, 3, '#f97316').d('#ffffff', [7, 15]).spark(7, 11, '#fde047');
          })
        ])
      }
    ],

    /* Sergeant Safety: Roaming Lab Inspector (hi-vis vest, oversized lab goggles, peaked cap, clipboard & whistle!) */
    sgt_safety: [{
      label: 'Sergeant Safety · Meadow Lab Inspector',
      src: () => char42([
        ...baseHuman('#f1c7a1', '#1e293b'),
        layer(a => {
          a.r(12, 19, 16, 18, '#a3e635').r(10, 20, 3, 8, '#1e3a8a').r(27, 20, 3, 8, '#1e3a8a');
          a.dr(13, 24, 14, 2, '#e2e8f0').dr(13, 29, 14, 2, '#e2e8f0');
          a.r(18, 19, 4, 18, '#1e3a8a').d('#94a3b8', [19, 21], [20, 21]);
        }),
        layer(a => {
          a.r(12, 1, 16, 5, '#1e3a8a').r(11, 5, 18, 2, '#0f172a').d('#facc15', [19, 3], [20, 3]);
          a.r(13, 7, 6, 5, '#38bdf8').r(21, 7, 6, 5, '#38bdf8').r(19, 9, 2, 2, '#1e293b');
          a.d('#ffffff', [14, 8], [22, 8]).d(INKC, [16, 9], [23, 9]);
          a.d(INKC, [18, 14], [19, 14], [20, 14], [21, 14]);
        }),
        layer(a => {
          a.r(28, 18, 8, 12, '#92400e').dr(29, 20, 6, 8, '#ffffff').d('#16a34a', [30, 22], [31, 23], [32, 21]).d('#dc2626', [30, 26], [33, 26]);
          a.r(30, 17, 4, 2, '#94a3b8');
        })
      ])
    }],

    /* Captains Till & Bell + Barnaby (Locked In) */
    twinshop: [
      {
        label: 'Locked In · Captains Till & Bell',
        src: () => char42([
          layer(a => {
            a.r(10, 19, 20, 17, '#dc2626').dr(14, 19, 3, 17, '#ffffff').dr(23, 19, 3, 17, '#ffffff').r(14, 36, 4, 4, '#1e293b').r(22, 36, 4, 4, '#1e293b');
            a.r(8, 7, 11, 11, '#f1c27d').r(21, 7, 11, 11, '#f1c27d');
            a.r(7, 4, 13, 4, '#92400e').r(20, 4, 13, 4, '#1d4ed8');
            a.d(INKC, [11, 11], [15, 11], [12, 15], [13, 16], [14, 15]);
            a.d(INKC, [24, 11], [28, 11], [25, 15], [26, 15], [27, 15]);
            a.e(20, 27, 3.5, 3.5, '#facc15');
          })
        ])
      }
    ],
    barnaby_pigeon: [
      {
        label: 'Locked In · Barnaby Pigeon',
        src: () => char42([
          layer(a => {
            a.e(19.5, 24, 10, 11, '#94a3b8').e(19.5, 11, 7, 6.5, '#cbd5e1').r(13, 16, 13, 3, '#16a34a');
            a.r(26, 10, 5, 3, '#f59e0b');
            a.e(17, 10, 2.8, 2.5, '#67e8f9').e(23, 10, 2.8, 2.5, '#67e8f9').d(INKC, [17, 10], [23, 10]);
            a.r(14, 22, 11, 9, '#b91c1c').d('#fef3c7', [18, 24], [19, 24], [20, 24]);
            a.line(16, 35, 14, 40, '#f97316', 2).line(23, 35, 25, 40, '#f97316', 2);
          })
        ])
      }
    ],

    /* NEW NON-HUMAN GUILD NPCS (Unique non-human skins: bark, moss-slime, filter-paper, crystal, brass, ruled-paper!) */
    bio_bramble: [{
      label: 'Varied Pose · Bramble (Leaning Forward Inspecting Seedling)',
      src: () => char42([
        layer(a => {
          heroStance(a, { pose: 'inspect', coat: '#78350f', lapel: '#451a03', shirt: '#16a34a', pants: '#451a03', boot: '#3f2305', glove: '#92400e' });
          a.r(12, 16, 16, 4, '#16a34a').d('#a3e635', [14, 17], [20, 17], [25, 18]);
          a.d('#451a03', [15, 24], [15, 28], [24, 23], [24, 29]);
        }),
        layer(a => {
          a.r(13, 3, 14, 13, '#92400e').cut([13, 3], [26, 3]);
          a.r(12, 1, 16, 4, '#15803d').e(16, 0, 4, 2.5, '#22c55e').e(24, 0, 4, 2.5, '#4ade80');
          a.dr(16, 8, 2, 3, '#facc15').dr(22, 8, 2, 3, '#facc15').d('#ffffff', [16, 8], [22, 8]);
          a.d('#a3e635', [15, 7], [16, 7], [17, 7], [22, 7], [23, 7], [24, 7]);
          a.d('#451a03', [18, 13], [19, 14], [20, 14], [21, 13]);
        }),
        layer(a => {
          // Tiny potted basil seedling in left hand + gleaming magnifying glass reached out right!
          a.r(6, 28, 5, 4, '#c2410c').e(8, 25, 3, 2.5, '#22c55e').d('#86efac', [8, 24]);
          a.e(34, 11, 4, 4, '#bae6fd').e(34, 11, 2.5, 2.5, '#e0f2fe').d('#ffffff', [33, 10]).line(33, 15, 33, 18, '#d97706', 2);
        })
      ])
    }],
    bio_moss: [{
      label: 'Varied Pose · Dr. Moss (Two-Handed Petri Dish Presentation)',
      src: () => char42([
        layer(a => {
          heroStance(a, { pose: 'cradle', coat: '#f8fafc', lapel: '#cbd5e1', shirt: '#16a34a', pants: '#15803d', boot: '#14532d', glove: '#22c55e' });
          a.r(15, 18, 10, 11, '#16a34a').d('#86efac', [17, 21], [22, 24], [19, 27]);
        }),
        layer(a => {
          a.e(19.5, 9, 8, 7.5, '#22c55e').e(17, 6, 3, 2, '#86efac');
          a.d('#166534', [14, 11], [24, 5], [25, 11]);
          a.dr(16, 8, 2, 3, INKC).e(23, 9, 3, 3, '#facc15').d('#67e8f9', [23, 9]).d('#ffffff', [16, 8]);
          a.d(INKC, [18, 13], [19, 14], [20, 14], [21, 13]);
        }),
        layer(a => { // Proud two-handed glowing agar petri dish right in front!
          a.e(19.5, 25, 6, 5, '#bae6fd').e(19.5, 25, 4.2, 3.5, '#a3e635').d('#16a34a', [18, 24], [21, 26], [20, 23]).spark(19, 19, '#fef08a');
        })
      ])
    }],
    chem_chroma: [{
      label: 'Varied Pose · Chroma (Mid-Stride Trailing Rainbow Rf Strip)',
      src: () => char42([
        layer(a => {
          heroStance(a, { pose: 'stride', coat: '#fffbeb', lapel: '#fde68a', shirt: '#38bdf8', pants: '#334155', boot: '#be185d', glove: '#fef3c7' });
          a.dr(13, 22, 14, 3, '#38bdf8').dr(13, 26, 14, 3, '#facc15').dr(12, 30, 16, 3, '#ec4899');
        }),
        layer(a => {
          a.r(13, 3, 14, 13, '#fffbeb').cut([13, 3], [26, 3]);
          a.dr(14, 4, 12, 3, '#67e8f9').dr(14, 13, 12, 3, '#f9a8d4');
          a.dr(16, 8, 2, 3, '#1e293b').dr(22, 8, 2, 3, '#1e293b').d('#ffffff', [16, 8], [22, 8]);
          a.d('#7c3aed', [18, 13], [19, 14], [20, 14], [21, 13]);
        }),
        layer(a => { a.r(31, 1, 5, 11, '#ffffff').d('#ef4444', [33, 3]).d('#facc15', [33, 6]).d('#3b82f6', [33, 9]).spark(33, -1, '#ec4899'); })
      ])
    }],
    chem_salty: [{
      label: 'Revised · Salty Pete (Blue CuSO₄ Crystal-Born in Oilskin Coat)',
      src: () => char42([
        layer(a => {
          heroStance(a, { coat: '#1e3a5f', lapel: '#0f172a', shirt: '#38bdf8', pants: '#0f172a', boot: '#334155', glove: '#38bdf8', raiseLeft: true, hipRight: true });
          a.r(12, 16, 16, 3, '#0284c7').d('#ffffff', [18, 22], [21, 26], [17, 29]);
        }),
        layer(a => { // jagged electric-blue crystal head + flaky white anhydrous salt-crust beard!
          a.tri(19.5, -1, 8, 6, '#38bdf8').r(13, 5, 14, 11, '#0284c7').d('#bae6fd', [15, 7], [24, 7], [19, 2]);
          a.dr(16, 9, 2, 2, '#fef08a').dr(22, 9, 2, 2, '#fef08a');
          a.r(13, 13, 14, 5, '#f8fafc').d('#cbd5e1', [15, 16], [19, 17], [23, 16]);
        }),
        layer(a => { a.tri(6, 2, 11, 4, '#67e8f9').d('#ffffff', [6, 7]).spark(6, -1, '#38bdf8'); })
      ])
    }],
    /* Sir Isaac Pip: Revised in Baron-style heroic knight cape, cuffed greaves & raised glowing prism! */
    phys_leaders: [
      {
        label: 'Revised · Sir Isaac Pip (Apple-Headed Knight)',
        src: () => char42([
          layer(a => {
            heroStance(a, { coat: '#cbd5e1', lapel: '#94a3b8', shirt: '#1e3a8a', pants: '#334155', boot: '#475569', glove: '#f59e0b', raiseLeft: true, hipRight: true });
            a.r(12, 16, 16, 4, '#d97706').r(10, 15, 4, 4, '#facc15').r(26, 15, 4, 4, '#facc15');
            a.d('#facc15', [19, 21], [19, 25], [19, 29]);
          }),
          layer(a => { // crisp red orchard apple head floating above brass knight collar!
            a.e(19.5, 7, 7.5, 7, '#dc2626').e(16, 5, 2.5, 2, '#fca5a5');
            a.r(19, -2, 2, 4, '#78350f').e(23, -1, 3, 1.5, '#22c55e');
            a.dr(16, 7, 2, 2, INKC).dr(22, 7, 2, 2, INKC).d(INKC, [18, 11], [19, 12], [20, 12], [21, 11]);
            a.spark(12, 13, '#38bdf8').spark(27, 13, '#38bdf8');
          }),
          layer(a => { a.tri(6, 3, 9, 4, '#e0f2fe').d('#ef4444', [4, 11]).d('#facc15', [6, 11]).d('#38bdf8', [8, 11]).spark(6, 0, '#fef08a'); })
        ])
      }
    ],
    /* Prism-Maker Mira: Revised in Baron-style tailored astronomer coat + rainbow sash & crystal prism head! */
    phys_mira: [
      {
        label: 'Revised · Crystal-Glass Prism-Born Mira',
        src: () => char42([
          layer(a => {
            heroStance(a, { coat: '#1e1b4b', lapel: '#312e81', shirt: '#0f172a', pants: '#0f172a', boot: '#0284c7', glove: '#bae6fd', raiseLeft: true, hipRight: true });
            a.dr(14, 21, 12, 2, '#ef4444').dr(14, 23, 12, 2, '#facc15').dr(14, 25, 12, 2, '#22c55e').dr(14, 27, 12, 2, '#38bdf8');
          }),
          layer(a => {
            a.tri(19.5, 0, 16, 9, '#e0f2fe').d('#ffffff', [18, 5], [17, 9], [21, 4]).d('#ec4899', [13, 13]).d('#facc15', [16, 14]).d('#22c55e', [23, 14]).d('#38bdf8', [26, 13]);
            a.dr(16, 9, 2, 2, '#4c1d95').dr(22, 9, 2, 2, '#4c1d95');
          }),
          layer(a => { a.e(6, 8, 3.5, 3.5, '#7dd3fc').d('#ffffff', [5, 7]).spark(6, 3, '#facc15'); })
        ])
      }
    ],
    phys_tock: [{
      label: 'Revised · Tock the Horologist (Brass Coat & Raised Pocket-Watch)',
      src: () => char42([
        layer(a => {
          heroStance(a, { coat: '#b45309', lapel: '#92400e', shirt: '#1e293b', pants: '#451a03', boot: '#78350f', glove: '#f59e0b', raiseLeft: true, hipRight: true });
          a.r(15, 20, 10, 10, '#1e293b').e(18, 24, 2.2, 2.2, '#facc15').e(22, 27, 2.2, 2.2, '#38bdf8');
        }),
        layer(a => {
          a.r(18, -2, 4, 4, '#facc15').r(16, -2, 8, 2, '#facc15');
          a.e(19.5, 9, 8, 7.5, '#d97706').e(19.5, 9, 6, 5.5, '#fffbeb');
          a.dr(16, 8, 2, 2, INKC).dr(22, 8, 2, 2, INKC).line(19.5, 9, 23, 6, '#b91c1c', 1);
          a.d(INKC, [18, 12], [19, 12], [20, 12], [21, 12]);
        }),
        layer(a => { a.e(6, 8, 4, 4, '#facc15').e(6, 8, 2.5, 2.5, '#fffbeb').d(INKC, [6, 6], [6, 8]); })
      ])
    }],
    rote_margin: [{
      label: 'Varied Pose · Proctor Margin (Upright Paper-Stack Golem Hugging Clipboard)',
      src: () => char42([
        layer(a => {
          heroStance(a, { pose: 'proctor', coat: '#e5d3b3', lapel: '#cbb593', shirt: '#ffffff', pants: '#f1f5f9', boot: '#e2e8f0', glove: '#f8fafc' });
          a.dr(15, 32, 4, 1, '#bae6fd').dr(15, 35, 4, 1, '#bae6fd').dr(21, 32, 4, 1, '#bae6fd').dr(21, 35, 4, 1, '#bae6fd'); // lined paper-stack legs!
          a.r(19, 20, 2, 10, '#78716c');
        }),
        layer(a => {
          a.r(12, 1, 16, 16, '#ffffff').dr(28, 2, 2, 14, '#e2e8f0'); // 3D paper-ream edge matching Wave 4 Proctor Margin!
          a.dr(13, 4, 14, 1, '#bae6fd').dr(13, 8, 14, 1, '#bae6fd').dr(13, 12, 14, 1, '#bae6fd').dr(13, 15, 14, 1, '#bae6fd');
          a.dr(15, 2, 1, 14, '#f43f5e'); // crisp vertical pink margin stripe!
          a.dr(17, 7, 2, 2, '#1e293b').dr(23, 7, 2, 2, '#1e293b');
          a.dr(19, 12, 4, 1, '#475569');
        }),
        layer(a => { // hugs wooden clipboard across left chest + holds sharpened pencil right!
          a.r(8, 21, 8, 11, '#92400e').dr(10, 20, 4, 2, '#cbd5e1').dr(9, 23, 6, 8, '#fef3c7');
          a.line(31, 22, 34, 15, '#facc15', 1).d('#dc2626', [34, 14]);
        })
      ])
    }],
    /* 4 PERMANENT LAB CITY RESIDENT NPCS (Heroic GBA Style — replaces tiny blob walkers!) */
    city_pippa: [{
      label: 'Lab City Resident · Botanist Pippa (Botanical Quarter)',
      src: () => char42([
        layer(a => {
          heroStance(a, { pose: 'cradle', coat: '#15803d', lapel: '#14532d', shirt: '#fef9c3', pants: '#78350f', boot: '#451a03', glove: '#86efac' });
          a.r(15, 19, 10, 11, '#16a34a').d('#bbf7d0', [17, 22], [22, 24], [19, 27]);
        }),
        layer(a => {
          // Warm smiling botanist face under a wide straw sunhat with leafy ribbon!
          a.r(13, 5, 14, 11, '#fde68a').cut([13, 5], [26, 5]);
          a.r(10, 3, 20, 3, '#f59e0b').r(13, 0, 14, 4, '#fbbf24').dr(13, 3, 14, 1.5, '#16a34a').d('#ef4444', [24, 2]);
          a.dr(16, 9, 2, 2.5, INKC).dr(22, 9, 2, 2.5, INKC).d('#ffffff', [16, 9], [22, 9]);
          a.d('#f43f5e', [14, 12], [25, 12]).d(INKC, [18, 13], [19, 14], [20, 14], [21, 13]);
        }),
        layer(a => {
          // Terracotta herb pot blooming in both hands!
          a.r(15, 23, 9, 6, '#c2410c').dr(14, 22, 11, 2, '#ea580c');
          a.e(19.5, 20, 4.5, 2.5, '#22c55e').d('#fef08a', [17, 19], [22, 19]).d('#f43f5e', [19.5, 18]);
        })
      ])
    }],
    city_sprocket: [{
      label: 'Lab City Resident · Clockmaker Sprocket (East Plaza)',
      src: () => char42([
        layer(a => {
          heroStance(a, { pose: 'inspect', coat: '#b45309', lapel: '#78350f', shirt: '#334155', pants: '#1e293b', boot: '#451a03', glove: '#f59e0b' });
          a.r(15, 19, 10, 11, '#92400e').d('#facc15', [17, 21], [22, 21], [19, 26]);
        }),
        layer(a => {
          // Scruffy ginger hair + gleaming brass goggles pushed up on forehead!
          a.r(13, 5, 14, 11, '#fed7aa').cut([13, 5], [26, 5]);
          a.r(12, 1, 16, 5, '#c2410c').d('#ea580c', [14, 2], [23, 2]);
          a.e(16, 4, 3, 2.5, '#38bdf8').e(23, 4, 3, 2.5, '#38bdf8').dr(18, 3, 3, 1.5, '#facc15');
          a.dr(16, 9, 2, 2.5, INKC).dr(22, 9, 2, 2.5, INKC).d('#ffffff', [16, 9], [22, 9]);
          a.d(INKC, [18, 13], [19, 14], [20, 14], [21, 13]);
        }),
        layer(a => {
          // Gleaming golden pocket-watch in left hand + 97 cm wooden ruler held right!
          a.e(7, 29, 3.5, 3.5, '#facc15').e(7, 29, 2, 2, '#fffbeb');
          a.r(31, 7, 3.5, 14, '#fde68a').d('#92400e', [32, 9], [32, 12], [32, 15], [32, 18]);
        })
      ])
    }],
    city_vellum: [{
      label: 'Lab City Resident · Archivist Vellum (North Terrace)',
      src: () => char42([
        layer(a => {
          heroStance(a, { pose: 'proctor', coat: '#5b21b6', lapel: '#4c1d95', shirt: '#f5f3ff', pants: '#312e81', boot: '#1e1b4b', glove: '#e9d5ff' });
          a.r(18, 18, 4, 13, '#facc15').d('#fef08a', [19, 20], [19, 25], [19, 29]);
        }),
        layer(a => {
          // Silver hair + neat round spectacles!
          a.r(13, 5, 14, 11, '#fde68a').cut([13, 5], [26, 5]);
          a.r(12, 1, 16, 5, '#cbd5e1').d('#f8fafc', [15, 2], [22, 2]);
          a.e(16.5, 9.5, 2.8, 2.6, '#e0f2fe').e(22.5, 9.5, 2.8, 2.6, '#e0f2fe').dr(18.5, 9, 2, 1, '#475569');
          a.d(INKC, [16, 9], [22, 9], [18, 13], [19, 13.5], [20, 13.5], [21, 13]);
        }),
        layer(a => {
          // Open gilded Unified Textbook folio + bright white feather quill!
          a.r(7, 21, 10, 9, '#7c3aed').dr(8, 22, 4, 7, '#fffbeb').dr(12.5, 22, 3.5, 7, '#fef3c7');
          a.line(31, 22, 35, 13, '#f8fafc', 2).d('#facc15', [31, 22]);
        })
      ])
    }],
    city_barnacle: [{
      label: 'Lab City Resident · Sailor Barnacle (Harbour Walk & Ferry)',
      src: () => char42([
        layer(a => {
          heroStance(a, { pose: 'stride', coat: '#1d4ed8', lapel: '#1e3a8a', shirt: '#ffffff', pants: '#0f172a', boot: '#334155', glove: '#fde68a' });
          a.dr(14, 19, 12, 2, '#1e3a8a').dr(14, 23, 12, 2, '#1e3a8a').dr(14, 27, 12, 2, '#1e3a8a'); // classic navy sailor stripes!
        }),
        layer(a => {
          // Yellow fisherman's sou'wester hat + hearty grey-white sailor beard!
          a.r(13, 5, 14, 10, '#fed7aa').cut([13, 5], [26, 5]);
          a.r(10, 3, 20, 3, '#eab308').r(13, 0, 14, 4, '#facc15').dr(13, 3, 14, 1, '#ca8a04');
          a.dr(16, 8, 2, 2, INKC).dr(22, 8, 2, 2, INKC).d('#ffffff', [16, 8], [22, 8]);
          a.r(13, 11, 14, 6, '#e2e8f0').d('#94a3b8', [15, 14], [19, 15], [23, 14]);
        }),
        layer(a => {
          // Gleaming brass spyglass held aloft!
          a.line(30, 14, 36, 6, '#facc15', 3).d('#38bdf8', [36, 5]).d('#b45309', [32, 11]);
        })
      ])
    }],
    /* GUILTY / NERVOUS PROFESSOR CAKE FOR LAB CITY SQUARE (28,17) — missing left goggle, sweat drop & yellow sulphur smudge! */
    prof_guilty: [{
      label: 'Guilty Professor Cake (Lab City Square — Missing Left Goggle & Sulphur Smudge)',
      src: () => char42([
        layer(a => {
          // Slightly hunched white lab coat with bright yellow volcanic sulphur smudge on sleeve!
          heroStance(a, { pose: 'proctor', coat: '#f8fafc', lapel: '#cbd5e1', shirt: '#38bdf8', pants: '#334155', boot: '#451a03', glove: '#fef3c7' });
          a.r(10, 22, 4, 5, '#facc15').d('#eab308', [11, 24], [12, 26]); // unmistakable yellow sulphur smudge on left lab-coat sleeve!
          a.r(17, 19, 6, 4, '#dc2626'); // rumpled crimson bowtie/collar
        }),
        layer(a => {
          // Iconic Victoria-sponge cake head: pink frosting + sprinkles on top, golden sponge, strawberry jam & cream stripe!
          a.r(11, 4, 18, 12, '#fcd34d').cut([11, 4], [28, 4]);
          a.r(11, 2, 18, 4, '#f9a8d4').d('#ffffff', [13, 3], [19, 3], [25, 3]).d('#38bdf8', [16, 4]).d('#facc15', [22, 4]); // pink icing & sprinkles
          a.dr(12, 11, 16, 1.6, '#e11d48').dr(12, 12.5, 16, 1.4, '#fffbeb'); // jam & cream filling!
          // RIGHT eye has intact brass-rimmed cyan goggle; LEFT eye is MISSING its goggle (snapped strap dangling!)
          a.e(23.5, 8.5, 3.8, 3.2, '#d97706').e(23.5, 8.5, 2.4, 2, '#67e8f9').d(INKC, [23.5, 8.5]);
          a.dr(14.5, 8, 2.2, 2.6, INKC).d('#ffffff', [14.5, 8]); // bare nervous left eye!
          a.line(11, 7, 9, 11, '#78350f', 1.5); // snapped empty goggle strap dangling left!
          a.line(14, 6.5, 17, 7.5, INKC, 1); // worried angled eyebrow
          a.d(INKC, [17, 14], [18.5, 13.3], [20, 14], [21.5, 13.3]); // awkward wobbly nervous frown!
          a.e(29.5, 7, 2, 3, '#38bdf8').d('#ffffff', [29, 6]); // big blue nervous sweat drop!
        }),
        layer(a => {
          // Clutching a half-hidden steaming flask nervously behind his pocket
          a.e(32, 27, 3.2, 3.2, '#facc15').r(31, 22, 2.2, 3, '#cbd5e1');
        })
      ])
    }],
    /* 10 FUNNY, WEIRD, NON-HUMAN / ON-THEME LAB CITY RESIDENT CANDIDATES (Pick 4!) */
    lc_cand_meniscus: [{
      label: '01 · Petty Officer Meniscus (Curved-Water Measuring-Cylinder Sailor)',
      src: () => char42([
        layer(a => {
          heroStance(a, { pose: 'stride', coat: '#1e3a8a', lapel: '#172554', shirt: '#f8fafc', pants: '#0f172a', boot: '#334155', glove: '#fde047' });
          a.dr(14, 20, 12, 2, '#0284c7').dr(14, 24, 12, 2, '#0284c7');
        }),
        layer(a => {
          // Tall glass graduated-cylinder head filled with bright blue water + iconic U-shaped curved meniscus!
          a.r(13, 2, 14, 15, '#e0f2fe').dr(13, 1, 14, 2, '#bae6fd');
          a.r(14, 8, 12, 8, '#38bdf8').e(19.5, 8, 5, 2.5, '#e0f2fe'); // concave meniscus curve!
          a.dr(24, 5, 3, 1, '#334155').dr(24, 9, 3, 1, '#334155').dr(24, 13, 3, 1, '#334155'); // graduation marks
          a.r(11, 0, 18, 3, '#eab308').r(14, -2, 12, 3, '#facc15'); // yellow sou'wester hat perched on spout!
          a.dr(16, 11, 2, 2, INKC).dr(21, 11, 2, 2, INKC).d('#ffffff', [16, 11], [21, 11]);
          a.dr(17.5, 14.5, 4, 1, INKC);
        }),
        layer(a => { a.line(30, 14, 36, 7, '#facc15', 3).d('#38bdf8', [36, 6]); })
      ])
    }],
    lc_cand_097: [{
      label: '02 · Inspector 0.97 (Living 97 cm Wooden Metre-Rule w/ Bandaged Forehead)',
      src: () => char42([
        layer(a => {
          heroStance(a, { pose: 'inspect', coat: '#57534e', lapel: '#44403c', shirt: '#fef3c7', pants: '#292524', boot: '#1c1917', glove: '#d6d3d1' });
          a.r(18, 19, 4, 11, '#dc2626'); // crimson regulation tie
        }),
        layer(a => {
          // Tall wooden ruler head literally sawed 3 cm short at the top w/ sticking plaster on bumped forehead!
          a.r(13, 2, 14, 15, '#eab308').dr(14, 2, 12, 2, '#fef08a'); // freshly sawed wood top!
          a.dr(13, 5, 3, 1, '#78350f').dr(13, 8, 4, 1, '#78350f').dr(13, 11, 3, 1, '#78350f').dr(13, 14, 4, 1, '#78350f'); // cm ticks!
          a.r(18, 4, 8, 3.5, '#fecdd3').dr(20, 4.5, 4, 2.5, '#fff1f2'); // sticking plaster on bumped forehead!
          a.dr(16, 10, 2, 2.5, INKC).dr(22, 10, 2, 2.5, INKC).d(INKC, [18, 14], [19, 13.5], [20, 13.5], [21, 14]);
        }),
        layer(a => {
          // Green glowing spirit-level held right!
          a.r(29, 10, 9, 4, '#22c55e').dr(32, 11, 3, 2, '#fef08a');
        })
      ])
    }],
    lc_cand_bunsen: [{
      label: '03 · Madame Bunsen (Brass Burner Matron w/ Roaring Blue-and-Gold Flame Hair)',
      src: () => char42([
        layer(a => {
          heroStance(a, { pose: 'proctor', coat: '#7c2d12', lapel: '#9a3412', shirt: '#fef3c7', pants: '#451a03', boot: '#1c1917', glove: '#f59e0b' });
          a.r(12, 17, 16, 5, '#b45309').d('#fde047', [15, 19], [19, 19], [24, 19]); // Victorian shawl & brass collar!
        }),
        layer(a => {
          // Sleek brass Bunsen barrel head topped with dramatic roaring blue inner cone + luminous yellow hair flame!
          a.tri(19.5, -5, 12, 10, '#facc15').tri(19.5, -2, 8, 7, '#38bdf8').tri(19.5, 1, 5, 4, '#1d4ed8');
          a.r(14, 5, 12, 12, '#d97706').dr(15, 6, 3, 10, '#fef08a'); // gleaming brass barrel
          a.e(19.5, 14, 2.5, 2, '#1e293b'); // collar air-hole!
          a.dr(16, 8, 2, 2.5, INKC).dr(22, 8, 2, 2.5, INKC).d('#ffffff', [16, 8], [22, 8]);
        }),
        layer(a => {
          // Victorian flint spark-lighter held right!
          a.line(30, 22, 35, 14, '#94a3b8', 2).spark(35, 12, '#facc15');
        })
      ])
    }],
    lc_cand_litmus: [{
      label: '04 · Sir Walter Litmus (Half-Red / Half-Blue Paper-Strip Gentleman w/ Monocle)',
      src: () => char42([
        layer(a => {
          heroStance(a, { pose: 'proctor', coat: '#1e1b4b', lapel: '#312e81', shirt: '#ffffff', pants: '#1e293b', boot: '#0f172a', glove: '#f8fafc' });
          a.r(15, 19, 10, 10, '#7c3aed').d('#facc15', [19, 21], [19, 25], [19, 28]); // velvet waistcoat!
        }),
        layer(a => {
          // Crisp rectangular litmus paper strip head — acid pink-red on left, alkali royal-blue on right!
          a.r(13, 1, 7, 15, '#fb7185').r(20, 1, 7, 15, '#60a5fa');
          a.r(12, -1, 16, 3, '#1e293b').r(14, -4, 12, 4, '#334155'); // dapper mini top hat!
          a.dr(16, 8, 2, 2.5, INKC).e(23, 9, 3, 3, '#facc15').e(23, 9, 1.8, 1.8, '#e0f2fe').d(INKC, [23, 9]); // gold monocle!
          a.d(INKC, [18, 13], [19, 12.5], [20, 12.5], [21, 13]);
        }),
        layer(a => { a.line(31, 20, 34, 34, '#78350f', 2).e(31, 19, 2, 2, '#facc15'); }) // dapper cane
      ])
    }],
    lc_cand_pigeon42: [{
      label: '05 · Wing-Commander Coo #42 (Upright Aviator-Goggled Union Carrier Pigeon)',
      src: () => char42([
        layer(a => {
          // Plump upright pigeon torso in leather mail harness + orange webbed feet!
          a.e(19.5, 25, 10, 10, '#94a3b8').e(19.5, 24, 6.5, 7, '#cbd5e1');
          a.line(12, 18, 26, 31, '#92400e', 2.5); // leather postal cross-strap
          a.r(24, 24, 7, 7, '#b45309').dr(25, 25, 5, 2, '#fef08a'); // mail satchel!
          a.r(14, 35, 4, 4, '#f97316').r(21, 35, 4, 4, '#f97316'); // orange pigeon feet!
        }),
        layer(a => {
          // Round iridescent-necked pigeon head with brass aviator goggles & proud orange beak!
          a.e(19.5, 11, 8, 7.5, '#cbd5e1').dr(14, 14, 11, 3, '#10b981').dr(15, 16, 9, 2, '#a855f7'); // glossy green/purple neck sheen!
          a.e(16, 8, 3.2, 2.8, '#f59e0b').e(23, 8, 3.2, 2.8, '#f59e0b').e(16, 8, 2, 1.8, '#67e8f9').e(23, 8, 2, 1.8, '#67e8f9');
          a.tri(19.5, 11, 6, 4, '#f97316'); // proud beak!
        }),
        layer(a => {
          // Tiny brass union megaphone held out left!
          a.tri(8, 22, 8, 8, '#facc15').r(4, 20, 4, 5, '#dc2626');
        })
      ])
    }],
    lc_cand_sprout: [{
      label: '06 · Sprout the Conical-Flask Kid (Terrarium Glass Head & Yellow Wellies)',
      src: () => char42([
        layer(a => {
          heroStance(a, { pose: 'cradle', coat: '#16a34a', lapel: '#15803d', shirt: '#fef9c3', pants: '#3f6212', boot: '#facc15', glove: '#86efac' });
          a.r(13, 33, 5, 6, '#facc15').r(21, 33, 5, 6, '#facc15'); // bright yellow muddy wellies!
        }),
        layer(a => {
          // Triangular glass conical-flask head brimming with soil, lush fern fronds & a glowing flower!
          a.tri(19.5, 0, 18, 17, '#bae6fd').r(17, -2, 5, 4, '#e0f2fe');
          a.r(13, 12, 13, 5, '#78350f'); // rich compost at bottom of flask
          a.e(19.5, 8, 5, 4, '#22c55e').e(17, 6, 3, 2.5, '#4ade80').d('#f43f5e', [21, 5]).d('#fef08a', [21, 4]);
          a.dr(16, 11, 2, 2, INKC).dr(22, 11, 2, 2, INKC).d('#ffffff', [16, 11], [22, 11]);
        }),
        layer(a => {
          // Tiny blue garden spray bottle held in front!
          a.r(17, 23, 6, 6, '#38bdf8').r(19, 20, 3, 3, '#f8fafc').d('#bae6fd', [14, 21], [12, 20]);
        })
      ])
    }],
    lc_cand_kilojoule: [{
      label: '07 · Constable Kilojoule (Riveted Copper Calorimeter British Bobby)',
      src: () => char42([
        layer(a => {
          heroStance(a, { pose: 'proctor', coat: '#1e293b', lapel: '#0f172a', shirt: '#38bdf8', pants: '#0f172a', boot: '#111827', glove: '#f8fafc' });
          a.r(13, 19, 14, 11, '#b45309').dr(14, 20, 12, 9, '#d97706').d('#fef08a', [15, 21], [24, 21], [15, 27], [24, 27]); // riveted copper calorimeter belly!
        }),
        layer(a => {
          // Stout copper cylinder head under a tall British police custodian helmet w/ thermometer poking out the top!
          a.r(13, 6, 14, 11, '#d97706').dr(15, 7, 3, 9, '#fde047');
          a.e(19.5, 4, 8, 6, '#1e293b').r(12, 4, 16, 3, '#0f172a').e(19.5, 2, 2.5, 2.5, '#cbd5e1'); // British bobby helmet!
          a.r(19, -5, 2.5, 6, '#f8fafc').dr(19.5, -4, 1.5, 4, '#ef4444'); // red mercury thermometer sticking out top!
          a.dr(16, 10, 2, 2, INKC).dr(22, 10, 2, 2, INKC).dr(17, 14, 6, 2, '#78350f'); // stout handlebar moustache!
        }),
        layer(a => { a.r(30, 17, 4, 11, '#1e293b').dr(31, 18, 2, 2, '#facc15'); }) // truncheon!
      ])
    }],
    lc_cand_ohm: [{
      label: '08 · Old Man Ohm (Striped Ceramic Resistor Wizard w/ Lightning Beard)',
      src: () => char42([
        layer(a => {
          heroStance(a, { pose: 'inspect', coat: '#d6c7a9', lapel: '#a89a7e', shirt: '#fef3c7', pants: '#78350f', boot: '#451a03', glove: '#d97706' });
          // Iconic resistor colour-code bands across his ceramic tummy!
          a.dr(13, 20, 14, 2.5, '#dc2626').dr(13, 24, 14, 2.5, '#7c3aed').dr(13, 28, 14, 2.5, '#facc15');
        }),
        layer(a => {
          // Rounded tan resistor-cap head with copper wire antenna coils & crackling cyan-white beard!
          a.e(19.5, 9, 8.5, 7.5, '#d6c7a9').dr(13, 4, 13, 2, '#b45309');
          a.line(9, 9, 13, 9, '#d97706', 2.5).line(27, 9, 31, 9, '#d97706', 2.5); // copper wire leads sticking out his ears!
          a.dr(16, 8, 2, 2, INKC).dr(22, 8, 2, 2, INKC).dr(15, 6.5, 4, 1, '#f8fafc').dr(21, 6.5, 4, 1, '#f8fafc');
          a.tri(19.5, 19, 12, 8, '#f8fafc').d('#38bdf8', [16, 15], [23, 16], [19, 18]); // crackling static beard!
        }),
        layer(a => { a.line(32, 10, 32, 34, '#b45309', 2).spark(32, 8, '#38bdf8'); }) // copper resistor staff!
      ])
    }],
    lc_cand_toast9: [{
      label: '09 · T.O.A.S.T.-9 (Over-Anxious First-Lab Chrome Toaster on Legs)',
      src: () => char42([
        layer(a => {
          // Gleaming rounded chrome toaster body on spindly brass robot legs!
          a.r(10, 13, 20, 17, '#cbd5e1').dr(11, 14, 4, 15, '#f8fafc').dr(26, 14, 3, 15, '#94a3b8');
          a.r(30, 19, 4, 3, '#1e293b'); // toaster lever!
          a.line(15, 30, 14, 38, '#b45309', 2.5).line(25, 30, 26, 38, '#b45309', 2.5);
          a.r(11, 36, 5, 3, '#78350f').r(24, 36, 5, 3, '#78350f');
        }),
        layer(a => {
          // Two slices of slightly smoking burnt toast popping nervously out of the top slots!
          a.r(13, 4, 6, 9, '#d97706').dr(14, 5, 4, 7, '#78350f');
          a.r(21, 6, 6, 7, '#d97706').dr(22, 7, 4, 5, '#451a03');
          a.spark(16, 1, '#e2e8f0').spark(24, 2, '#cbd5e1');
          // Cute anxious safety goggles on the front of the chrome toaster!
          a.e(16, 21, 3.8, 3.2, '#f59e0b').e(24, 21, 3.8, 3.2, '#f59e0b').e(16, 21, 2.4, 2, '#67e8f9').e(24, 21, 2.4, 2, '#67e8f9');
          a.d(INKC, [16, 21], [24, 21], [18, 26], [19.5, 25.5], [21, 26]);
        })
      ])
    }],
    npc_snell: [{
      label: 'Dr. Quartz-Head Snell (Crystal-Prism Headed Optics Scholar · Prism Peaks)',
      src: () => char42([
        layer(a => {
          // Classic white Newtonian lab coat, brown trousers, arms cheering skyward!
          heroStance(a, { pose: 'inspect', coat: '#f8fafc', lapel: '#cbd5e1', shirt: '#38bdf8', pants: '#78350f', boot: '#451a03', glove: '#e2e8f0' });
          // Tiny brass pocket notebook & prism charm on coat
          a.r(22, 23, 4, 5, '#facc15').dr(23, 24, 2, 3, '#fef08a');
        }),
        layer(a => {
          // Giant glowing iridescent faceted quartz-crystal head (canonised straight from Sticky Note #11!)
          a.tri(20, 1, 6, 7, '#e0f2fe');
          a.r(13, 6, 14, 8, '#bae6fd').dr(14, 6, 6, 8, '#e0f2fe').dr(20, 6, 6, 8, '#c4b5fd');
          a.r(15, 14, 10, 2, '#93c5fd').r(17, 16, 6, 1, '#93c5fd');
          a.tri(20, 3, 6, 4, '#ffffff').dr(18, 8, 4, 4, '#f0f9ff');
          // Subtle refracted rainbow glints radiating off the crystal facets!
          a.d('#ef4444', [28, 5]).d('#facc15', [29, 7]).d('#22c55e', [29, 9]).d('#38bdf8', [28, 11]).d('#a855f7', [11, 8]);
          a.spark(12, 3, '#fef08a').spark(28, 2, '#e0f2fe');
        })
      ])
    }],
    npc_invigilator: [{
      label: 'The 90-Minute Invigilator (Off-Duty Tweed Hourglass Gentleman · Beige Exam Hall)',
      src: () => char42([
        layer(a => {
          // Smart tweed exam jacket, crisp cream shirt, charcoal trousers & polished shoes
          heroStance(a, { pose: 'proctor', coat: '#a1887f', lapel: '#795548', shirt: '#fef9c3', pants: '#334155', boot: '#1e293b', glove: '#d7ccc8' });
          a.r(19, 20, 2, 7, '#b91c1c'); // neat crimson tie
        }),
        layer(a => {
          // Iconic wooden-framed brass Hourglass Head with trickling golden sand!
          a.r(13, 1, 14, 3, '#78350f').r(13, 16, 14, 3, '#78350f'); // wooden top & bottom caps
          a.r(14, 4, 1, 12, '#b45309').r(25, 4, 1, 12, '#b45309'); // brass frame struts
          a.r(15, 4, 10, 5, '#e0f2fe').r(17, 9, 6, 2, '#bae6fd').r(15, 11, 10, 5, '#e0f2fe'); // pinched glass bulbs
          a.r(16, 6, 8, 3, '#f59e0b').d('#facc15', [19, 9], [20, 10], [19, 11], [20, 12]).r(16, 13, 8, 3, '#d97706'); // golden trickling sand!
          a.d('#ffffff', [16, 5], [16, 12]);
        }),
        layer(a => {
          // Steaming white mug of tea in right hand + golden digestive biscuit in left hand!
          a.r(6, 23, 6, 6, '#f8fafc').dr(12, 24, 2, 3, '#cbd5e1').d('#78350f', [7, 24], [8, 24], [9, 24], [10, 24]);
          a.spark(8, 20, '#e2e8f0'); // tea steam
          a.e(32, 24, 3, 3, '#d97706').d('#fef08a', [31, 23], [33, 25]); // biscuit!
        })
      ])
    }],
    lc_cand_mitosis: [{
      label: '10 · Lady Mitosis (Twin-Nucleus Dividing Plant-Cell Librarian in Cardigan)',
      src: () => char42([
        layer(a => {
          heroStance(a, { pose: 'cradle', coat: '#a16207', lapel: '#854d0e', shirt: '#dcfce7', pants: '#15803d', boot: '#14532d', glove: '#86efac' });
          a.r(15, 19, 10, 11, '#bbf7d0').d('#16a34a', [17, 22], [22, 26]);
        }),
        layer(a => {
          // Peanut-shaped translucent green dividing plant cell head with TWO smiling purple nuclei!
          a.e(15, 9, 6.5, 6.5, '#4ade80').e(24.5, 9, 6.5, 6.5, '#4ade80').r(16, 5, 8, 8, '#86efac');
          a.e(15, 9, 3.5, 3.5, '#9333ea').e(24.5, 9, 3.5, 3.5, '#9333ea');
          a.d('#ffffff', [14, 8], [23.5, 8]).d(INKC, [15, 9], [24.5, 9]);
          a.d(INKC, [14, 12], [16, 12], [23.5, 12], [25.5, 12]);
        }),
        layer(a => {
          // Tiny biology textbook cradled in front!
          a.r(15, 23, 10, 7, '#15803d').dr(16, 24, 8, 5, '#fef9c3');
        })
      ])
    }],
    /* 3 BRAND-NEW WILDCARD NON-HUMAN NPCS */
    wc_reagentfrog: [{
      label: 'NEW · Reggie the Reagent Frog',
      src: () => char42([
        layer(a => { // plump lab-coated colour-changing reagent frog!
          a.e(19.5, 28, 10, 8, '#22c55e').r(13, 23, 14, 12, '#f8fafc').r(16, 25, 8, 8, '#f97316'); // Benedict's brick-red belly patch!
          a.r(11, 35, 6, 3, '#16a34a').r(23, 35, 6, 3, '#16a34a');
          a.e(19.5, 16, 9, 6, '#22c55e').e(14, 10, 3.5, 3.5, '#4ade80').e(25, 10, 3.5, 3.5, '#4ade80');
          a.e(14, 10, 2.5, 2.5, '#67e8f9').e(25, 10, 2.5, 2.5, '#67e8f9').d(INKC, [14, 10], [25, 10]); // tiny lab goggles!
          a.d(INKC, [15, 18], [17, 19], [19, 19], [21, 19], [23, 18]);
        })
      ])
    }],
    wc_bunsenimp: [{
      label: 'NEW · Pip the Bunsen Imp',
      src: () => char42([
        layer(a => { // brass burner base + roaring blue-cone flame body!
          a.r(13, 31, 14, 7, '#64748b').r(11, 37, 18, 3, '#334155').r(17, 25, 6, 6, '#94a3b8');
          a.tri(19.5, 4, 22, 9, '#0284c7').tri(19.5, 11, 14, 5.5, '#67e8f9').tri(19.5, 16, 8, 3, '#ffffff');
          a.dr(16, 15, 2, 3, '#fef08a').dr(22, 15, 2, 3, '#fef08a').d(INKC, [17, 16], [23, 16]);
          a.spark(11, 12, '#38bdf8').spark(29, 10, '#fde047');
        })
      ])
    }],
    wc_cactus: [{
      label: 'NEW · The Bureaucratic Cactus',
      src: () => char42([
        layer(a => { // terracotta pot + grumpy saguaro cactus wearing a tiny red tie & holding a feedback slip!
          a.r(13, 30, 14, 10, '#c2410c').r(11, 28, 18, 3, '#ea580c');
          a.r(15, 8, 10, 20, '#16a34a').r(8, 14, 7, 4, '#15803d').r(8, 10, 4, 6, '#15803d').r(25, 16, 7, 4, '#15803d').r(28, 12, 4, 6, '#15803d');
          a.d('#fef08a', [14, 10], [25, 12], [14, 22], [25, 24]); // cactus spines
          a.dr(17, 13, 2, 2, INKC).dr(21, 13, 2, 2, INKC).d(INKC, [18, 17], [19, 17], [20, 17], [21, 17]);
          a.r(19, 20, 2, 7, '#dc2626'); // tiny office tie!
          a.r(30, 6, 6, 7, '#fef3c7').d('#dc2626', [32, 8], [33, 10]); // passive-aggressive slip!
        })
      ])
    }],
    /* ROUND 7 LOCKED LOCAL NPCS + NEW CHEMISTRY NPCS */
    marv42: [{
      label: 'Locked ★ · M.A.R.V.-42 (First-Lab Terminal)',
      src: () => char42([
        layer(a => { // brass-cased antique CRT terminal on stubby legs with depressed green screen face
          a.r(10, 8, 20, 17, '#b45309').r(12, 10, 16, 12, '#0f172a').r(14, 25, 12, 11, '#78350f');
          a.dr(15, 14, 3, 2, '#4ade80').dr(22, 14, 3, 2, '#4ade80').d('#4ade80', [17, 19], [18, 18], [19, 18], [20, 18], [21, 18], [22, 19]); // weary frown
          a.r(12, 36, 4, 4, '#475569').r(24, 36, 4, 4, '#475569').r(18, 3, 4, 5, '#64748b').spark(20, 1, '#facc15');
          a.r(30, 22, 6, 8, '#fef3c7').d('#0284c7', [32, 24], [33, 26]); // visitor sign-in book
        })
      ])
    }],
    tide_sal: [{
      label: 'Locked ★ · Tide-Watcher Sal (Pickled Hermit)',
      src: () => char42([
        layer(a => { // pickled-cucumber lighthouse hermit in yellow oilskin rain hat & coat!
          a.r(11, 19, 18, 18, '#eab308').r(9, 21, 3, 10, '#ca8a04').r(28, 21, 3, 10, '#ca8a04');
          a.r(14, 37, 4, 3, '#1e293b').r(22, 37, 4, 3, '#1e293b');
          a.e(19.5, 12, 6.5, 7, '#16a34a').d('#14532d', [15, 10], [23, 13], [16, 15], [22, 16]); // pickle bumps
          a.dr(16, 11, 2, 2, '#ffffff').dr(21, 11, 2, 2, '#ffffff').d(INKC, [17, 11], [22, 11]);
          a.r(10, 4, 20, 4, '#facc15').r(13, 1, 14, 4, '#eab308'); // sou'wester hat!
          a.r(4, 22, 5, 7, '#38bdf8').d('#ffffff', [6, 24]).spark(6, 19, '#67e8f9'); // brine lantern
        })
      ])
    }],
    magnet_bernie: [{
      label: 'Locked ★ · Scrap-Magnet Bernie',
      src: () => char42([
        layer(a => { // tin-plated scavenger stuck with red/blue magnets & holding a giant spanner!
          a.r(12, 18, 16, 18, '#64748b').r(10, 20, 3, 9, '#94a3b8').r(27, 20, 3, 9, '#94a3b8');
          a.r(14, 36, 4, 4, '#334155').r(22, 36, 4, 4, '#334155');
          a.r(13, 6, 14, 12, '#cbd5e1').dr(16, 10, 2, 2, '#facc15').dr(22, 10, 2, 2, '#facc15').d(INKC, [17, 14], [19, 15], [21, 14]);
          a.r(9, 10, 4, 4, '#dc2626').r(27, 11, 4, 4, '#2563eb').r(14, 23, 5, 4, '#dc2626').r(21, 26, 5, 4, '#2563eb'); // stuck magnets!
          a.r(31, 14, 3, 16, '#94a3b8').r(29, 11, 7, 4, '#cbd5e1'); // giant spanner
        })
      ])
    }],
    hark_toad: [{
      label: 'Locked ★ · Hark the Unheard (Sandstone Toad)',
      src: () => char42([
        layer(a => { // terracotta canyon toad with giant cupped acoustic ears & sound rings!
          a.e(19.5, 28, 11, 9, '#d97706').e(19.5, 30, 7, 5, '#fde68a');
          a.r(10, 35, 6, 4, '#b45309').r(24, 35, 6, 4, '#b45309');
          a.e(19.5, 16, 9, 6, '#ea580c').e(9, 15, 4, 5, '#f59e0b').e(30, 15, 4, 5, '#f59e0b'); // acoustic ears
          a.dr(15, 13, 3, 3, '#fef08a').dr(22, 13, 3, 3, '#fef08a').d(INKC, [16, 14], [23, 14]);
          a.spark(5, 8, '#38bdf8').spark(34, 8, '#38bdf8');
        })
      ])
    }],
    lost_examiner: [{
      label: 'Varied Pose · The Lost Examiner (Holding Upside-Down Syllabus in Both Hands)',
      src: () => char42([
        layer(a => {
          heroStance(a, { pose: 'squint', coat: '#d6d3d1', lapel: '#a8a29e', shirt: '#dc2626', pants: '#334155', boot: '#57534e', glove: '#78350f' });
          a.r(12, 16, 16, 3, '#dc2626');
        }),
        layer(a => {
          a.e(19.5, 9, 8, 7, '#e7e5e4').r(14, 6, 12, 5, '#bae6fd').d('#0284c7', [16, 8], [23, 8]);
        }),
        layer(a => { // oversized upside-down open syllabus held in front with both hands!
          a.r(10, 19, 20, 11, '#ffffff').dr(19, 19, 2, 11, '#cbd5e1').dr(12, 22, 5, 1, '#94a3b8').dr(12, 25, 5, 1, '#94a3b8').dr(23, 22, 5, 1, '#94a3b8').dr(23, 25, 5, 1, '#ef4444');
        })
      ])
    }],
    skipper_mendel: [{
      label: 'NEW Chem · Skipper Mendeleev-ish',
      src: () => char42([
        layer(a => { // salt-crusted angler in striped knit jumper with periodic tackle box!
          a.r(12, 19, 16, 17, '#1e3a8a').dr(12, 23, 16, 2, '#f8fafc').dr(12, 29, 16, 2, '#f8fafc');
          a.r(14, 36, 4, 4, '#78350f').r(22, 36, 4, 4, '#78350f');
          a.r(14, 7, 12, 11, '#f1c27d').r(12, 14, 16, 6, '#e2e8f0'); // salty white beard!
          a.r(13, 3, 14, 5, '#0f766e').dr(16, 10, 2, 2, INKC).dr(22, 10, 2, 2, INKC);
          a.r(30, 24, 8, 7, '#dc2626').dr(31, 25, 2, 2, '#facc15').dr(35, 25, 2, 2, '#38bdf8'); // periodic tackle box!
          a.line(8, 22, 4, 4, '#92400e', 2).spark(4, 3, '#67e8f9');
        })
      ])
    }],
    distilla_chem: [{
      label: 'Varied Pose · Distilla the Barista (Pouring Fractional Espresso)',
      src: () => char42([
        layer(a => {
          heroStance(a, { pose: 'pour', coat: '#78350f', lapel: '#15803d', shirt: '#15803d', pants: '#1e293b', boot: '#3f2305', glove: '#d97706' });
          a.r(14, 19, 12, 13, '#15803d').d('#facc15', [19, 22], [19, 26]);
        }),
        layer(a => {
          a.e(19.5, 9, 7, 7, '#f59e0b').r(14, 3, 12, 4, '#b45309');
          a.dr(16, 9, 2, 2, '#ffffff').dr(22, 9, 2, 2, '#ffffff').d(INKC, [17, 9], [23, 9]);
        }),
        layer(a => { // raised copper pouring pot right + steaming espresso flask low-left!
          a.r(31, 6, 6, 7, '#d97706').r(29, 8, 2, 2, '#b45309').spark(34, 3, '#fef08a');
          a.r(3, 21, 6, 9, '#bae6fd').r(4, 25, 4, 4, '#451a03').spark(6, 18, '#fde047');
        })
      ])
    }]
  };

  /* ==================== 2. MONSTERS & BOSSES (48x48 — LOCKED-IN + 12 BRAND-NEW!) ==================== */
  const BOSSES = {
    crumbmaw_combined: [
      {
        label: 'Awake (Overprotective + Vent Lid)',
        src: () => art48([
          layer(a => { a.r(4, 36, 40, 8, '#334155').line(6, 41, 42, 41, '#2dd4bf', 3).line(12, 38, 36, 38, '#a3e635', 2); }),
          layer(a => { a.tri(10, 9, 19, 8, '#b91c1c').tri(38, 9, 19, 8, '#b91c1c'); a.e(24, 27, 11, 10, '#dc2626').e(24, 29, 6.5, 6, '#facc15'); }),
          layer(a => { a.e(24, 14, 8.5, 6.5, '#dc2626').tri(18, 3, 6, 2.5, '#f97316').tri(30, 3, 6, 2.5, '#f97316'); a.dr(19, 12, 3, 3, '#facc15').dr(26, 12, 3, 3, '#facc15').d(INKC, [20, 13], [27, 13]); a.spark(8, 32, '#67e8f9').spark(40, 32, '#a3e635'); })
        ])
      },
      {
        label: 'Cooling Furnace (Woolly Scarf)',
        src: () => art48([
          layer(a => { a.tri(11, 13, 15, 7, '#991b1b').tri(37, 13, 15, 7, '#991b1b'); a.e(24, 29, 10, 10, '#dc2626').e(24, 31, 6, 6, '#93c5fd'); a.e(24, 15, 8.5, 6.5, '#dc2626').dr(19, 13, 3, 3, '#ffffff').dr(26, 13, 3, 3, '#ffffff').d(INKC, [20, 14], [27, 14]); }),
          layer(a => { a.r(13, 20, 22, 5, '#facc15').r(27, 23, 6, 11, '#eab308'); a.dr(16, 20, 3, 5, '#1d4ed8').dr(23, 20, 3, 5, '#1d4ed8').dr(27, 27, 6, 2, '#1d4ed8'); a.tri(24, 19, 5, 2, '#bae6fd').spark(10, 8, '#e0f2fe'); })
        ])
      }
    ],
    pentahydrate: [
      {
        label: 'Wet · Hydrated Blue',
        src: () => art48([layer(a => { a.tri(24, 2, 16, 8, '#0284c7').tri(13, 10, 18, 7, '#0ea5e9').tri(35, 10, 18, 7, '#0ea5e9'); a.r(14, 16, 20, 20, '#0284c7').r(8, 20, 7, 16, '#0369a1').r(33, 20, 7, 16, '#0369a1'); a.r(15, 35, 7, 10, '#0369a1').r(26, 35, 7, 10, '#0369a1'); a.dr(18, 20, 4, 3, '#ffffff').dr(26, 20, 4, 3, '#ffffff').d('#38bdf8', [19, 21], [27, 21]); a.spark(7, 12, '#67e8f9').spark(41, 14, '#ffffff'); })])
      },
      {
        label: 'Dry · White Anhydrous',
        src: () => art48([layer(a => { a.tri(24, 4, 14, 8, '#e2e8f0').tri(13, 12, 16, 7, '#f1f5f9').tri(35, 12, 16, 7, '#f1f5f9'); a.r(14, 16, 20, 20, '#e2e8f0').r(15, 35, 7, 9, '#cbd5e1').r(26, 35, 7, 9, '#cbd5e1'); a.line(18, 16, 28, 32, '#f97316', 2); a.dr(18, 20, 4, 3, '#475569').dr(26, 20, 4, 3, '#475569'); a.spark(38, 12, '#f97316'); })])
      }
    ],
    late_mayor: [{
      label: 'Clockfields Boss',
      src: () => art48([
        layer(a => { a.r(16, 24, 16, 13, '#1e293b').r(19, 25, 10, 11, '#b91c1c').d('#facc15', [23, 27], [23, 30], [23, 33]); a.line(18, 37, 13, 44, '#0f172a', 3).line(29, 37, 35, 43, '#0f172a', 3); a.line(16, 27, 8, 22, '#1e293b', 3).line(32, 27, 40, 21, '#1e293b', 3); }),
        layer(a => { a.r(21, 2, 6, 4, '#f59e0b').e(24, 15, 11, 10, '#d97706').e(24, 15, 8.5, 7.5, '#fffbeb'); a.line(24, 15, 24, 9, INKC, 2).line(24, 15, 30, 15, INKC, 2); a.line(17, 18, 31, 18, '#78350f', 2); a.e(7, 14, 4, 4, '#f59e0b').e(41, 15, 4, 4, '#f59e0b'); })
      ])
    }],
    perpetual_golem: [{
      label: 'Sky-Spire Boss',
      src: () => art48([layer(a => { a.r(16, 6, 16, 13, '#d97706').dr(19, 10, 3, 3, '#67e8f9').dr(26, 10, 3, 3, '#67e8f9'); a.r(12, 20, 24, 16, '#b45309').e(24, 28, 6, 6, '#a855f7').d('#ffffff', [24, 27]); a.r(5, 21, 6, 13, '#f59e0b').r(37, 21, 6, 13, '#f59e0b').r(15, 36, 6, 9, '#92400e').r(27, 36, 6, 9, '#92400e'); a.spark(24, 2, '#facc15'); })])
    }],
    damping_dave: [{
      label: 'Clockfields Mob',
      src: () => art48([layer(a => { a.r(8, 12, 32, 24, '#c4b5fd').dr(10, 14, 28, 20, '#ede9fe').r(8, 32, 32, 5, '#7c3aed'); a.dr(15, 20, 4, 4, INKC).dr(29, 20, 4, 4, INKC).d('#ffffff', [16, 21], [30, 21]); a.dr(19, 28, 10, 2, INKC); a.r(14, 37, 6, 6, '#a78bfa').r(28, 37, 6, 6, '#a78bfa'); })])
    }],
    lilypad_thing: [{
      label: 'Marsh Mob',
      src: () => art48([layer(a => { a.e(24, 34, 20, 8, '#0284c7').e(24, 24, 16, 10, '#16a34a').e(24, 22, 12, 6, '#4ade80'); a.dr(16, 24, 4, 4, '#facc15').dr(28, 24, 4, 4, '#facc15').d(INKC, [18, 25], [29, 25]); a.spark(36, 16, '#67e8f9'); })])
    }],
    stray_shadow: [{
      label: 'Optics Mob',
      src: () => art48([layer(a => { a.e(24, 16, 10, 10, '#1e293b').tri(24, 22, 22, 14, '#0f172a'); a.dr(18, 14, 4, 3, '#facc15').dr(26, 14, 4, 3, '#facc15').d('#ffffff', [19, 15], [27, 15]); a.line(12, 26, 4, 18, '#1e293b', 4).line(36, 26, 44, 18, '#1e293b', 4); })])
    }],
    aether_ghost: [{
      label: 'Physics Mob',
      src: () => art48([layer(a => { a.e(24, 18, 12, 11, '#c4b5fd').tri(24, 25, 18, 13, '#a78bfa'); a.e(24, 16, 9, 8, '#ede9fe'); a.dr(18, 16, 3, 4, INKC).dr(27, 16, 3, 4, INKC); a.d(INKC, [20, 23], [22, 22], [24, 23], [26, 22]); a.spark(9, 10, '#ffffff').spark(39, 12, '#67e8f9'); })])
    }],
    denatured_protein: [{
      label: 'Renamed · Denatured Protein',
      src: () => art48([layer(a => { a.e(15, 16, 7, 7, '#ef4444').e(32, 15, 7, 7, '#3b82f6').e(24, 24, 9, 8, '#facc15'); a.e(13, 31, 7, 6, '#a855f7').e(34, 30, 7, 6, '#22c55e').e(24, 35, 7, 6, '#f97316'); a.e(20, 22, 3.2, 3.2, '#ffffff').e(28, 23, 2.5, 2.5, '#ffffff').d(INKC, [20, 22], [28, 23]); a.d(INKC, [21, 28], [23, 27], [25, 28], [27, 27]); a.spark(8, 10, '#f472b6').spark(41, 12, '#a3e635'); })])
    }],

    /* 6 BRAND-NEW DOUBLE-AWARD ORIGINAL MONSTERS & BOSSES! */
    new_chameleon: [{
      label: 'NEW · Chromatography Chameleon',
      src: () => art48([layer(a => { a.e(25, 26, 13, 9, '#22c55e').e(14, 24, 6, 5, '#38bdf8').r(22, 19, 5, 14, '#facc15').r(28, 19, 5, 14, '#ec4899'); a.line(37, 28, 43, 22, '#a855f7', 3).line(43, 22, 39, 17, '#a855f7', 3); a.e(13, 23, 3, 3, '#ffffff').d(INKC, [12, 23]); a.r(15, 34, 4, 6, '#16a34a').r(29, 34, 4, 6, '#db2777'); a.spark(9, 16, '#facc15'); })])
    }],
    new_noblegas: [{
      label: 'NEW · The Noble Gas Snob',
      src: () => art48([layer(a => { a.e(24, 24, 17, 17, '#c4b5fd').cutR(10, 10, 28, 28); }), layer(a => { a.e(24, 24, 11, 11, '#a78bfa').e(24, 21, 7, 5, '#ede9fe'); a.dr(18, 21, 3, 2, INKC).e(29, 22, 3, 3, '#facc15').d(INKC, [29, 22]); a.d(INKC, [21, 28], [23, 27], [25, 27], [27, 28]); a.r(19, 5, 10, 8, '#1e293b').r(16, 12, 16, 2, '#1e293b'); })])
    }],
    new_convection: [{
      label: 'NEW · Convection Gremlin',
      src: () => art48([layer(a => { a.e(24, 16, 12, 9, '#f97316').e(24, 34, 12, 8, '#38bdf8'); a.line(12, 26, 12, 16, '#ef4444', 3).line(36, 18, 36, 32, '#0284c7', 3); a.dr(19, 14, 3, 3, '#fef08a').dr(26, 14, 3, 3, '#fef08a').d(INKC, [20, 15], [27, 15]); a.spark(12, 11, '#facc15').spark(36, 38, '#67e8f9'); })])
    }],
    new_crudeslime: [{
      label: 'NEW · Fractional Crude Slime',
      src: () => art48([layer(a => { a.e(24, 30, 16, 11, '#1e293b').e(24, 26, 12, 8, '#334155').d('#a855f7', [16, 23], [17, 23]).d('#38bdf8', [20, 21], [21, 21]).d('#facc15', [28, 22], [29, 22]); a.dr(17, 26, 4, 4, '#facc15').dr(27, 26, 4, 4, '#facc15').d(INKC, [19, 27], [28, 27]); a.e(10, 14, 4, 4, '#f97316').e(38, 15, 4, 4, '#22c55e'); })])
    }],
    new_echobat: [{
      label: 'NEW · Echo-Chamber Bat',
      src: () => art48([layer(a => { a.tri(10, 16, 14, 9, '#4c1d95').tri(38, 16, 14, 9, '#4c1d95'); a.e(24, 23, 8, 9, '#6d28d9').tri(20, 10, 6, 2.5, '#5b21b6').tri(28, 10, 6, 2.5, '#5b21b6'); a.dr(20, 20, 3, 3, '#fef08a').dr(26, 20, 3, 3, '#fef08a'); a.line(18, 36, 30, 36, '#38bdf8', 2).line(14, 41, 34, 41, '#67e8f9', 2); })])
    }],
    new_showpigeon: [{
      label: 'NEW · Selective-Breeding Pigeon',
      src: () => art48([layer(a => { a.e(33, 22, 11, 13, '#cbd5e1').e(22, 28, 11, 10, '#94a3b8').e(17, 16, 7, 6, '#e2e8f0'); a.e(18, 8, 7, 5, '#f8fafc').r(12, 19, 11, 5, '#22c55e'); a.r(8, 15, 5, 3, '#f59e0b').dr(14, 14, 2, 2, INKC); a.line(19, 38, 17, 43, '#f97316', 2).line(26, 38, 28, 43, '#f97316', 2); })])
    }],
    new_catalyst: [{
      label: 'Locked In · Catalyst Gremlin',
      src: () => art48([layer(a => { a.tri(13, 10, 10, 4, '#22c55e').tri(35, 10, 10, 4, '#22c55e'); a.e(24, 25, 11, 10, '#16a34a').e(24, 27, 7, 5, '#a3e635'); a.dr(18, 21, 4, 4, '#facc15').dr(26, 21, 4, 4, '#facc15').d(INKC, [19, 22], [27, 22]); a.line(35, 22, 43, 14, '#facc15', 3).spark(43, 13, '#ffffff'); })])
    }],
    new_halflifehound: [{
      label: 'Locked In · Half-Life Hound',
      src: () => art48([layer(a => { a.r(10, 20, 14, 12, '#475569').r(24, 20, 14, 12, '#84cc16'); a.e(12, 16, 6, 6, '#334155').e(36, 16, 6, 6, '#a3e635'); a.r(11, 32, 4, 9, '#334155').r(33, 32, 4, 9, '#65a30d'); a.dr(10, 15, 2, 2, '#facc15').dr(36, 15, 2, 2, '#ffffff'); a.spark(24, 14, '#a3e635'); })])
    }],
    new_equation: [{
      label: 'Unbalanced Equation',
      src: () => art48([layer(a => { a.r(22, 12, 4, 28, '#64748b').r(14, 38, 20, 5, '#475569'); a.line(7, 22, 41, 12, '#f59e0b', 3); a.e(10, 31, 6, 4, '#dc2626').e(38, 20, 6, 4, '#38bdf8'); a.dr(20, 14, 3, 3, '#facc15').dr(25, 14, 3, 3, '#facc15'); a.spark(10, 25, '#f87171').spark(38, 14, '#67e8f9'); })])
    }],
    /* 6 MORE BRAND-NEW ROUND 4 DOUBLE-AWARD MONSTERS! */
    new_sootimp: [{
      label: 'NEW · Soot Imp (Incomplete Combustion)',
      src: () => art48([layer(a => { a.e(24, 28, 12, 11, '#1e293b').e(14, 18, 5, 5, '#334155').e(34, 18, 5, 5, '#334155').e(24, 14, 7, 5, '#f59e0b'); a.dr(18, 25, 4, 4, '#facc15').dr(26, 25, 4, 4, '#facc15').d(INKC, [20, 26], [27, 26]); a.spark(24, 7, '#f97316').spark(10, 12, '#64748b').spark(38, 11, '#64748b'); })])
    }],
    new_turnip: [{
      label: 'NEW · The Turgid Turnip (Osmosis)',
      src: () => art48([layer(a => { a.tri(24, 3, 12, 9, '#16a34a').e(24, 27, 15, 13, '#a855f7').e(24, 33, 13, 8, '#fef3c7'); a.dr(17, 24, 4, 4, '#ffffff').dr(27, 24, 4, 4, '#ffffff').d(INKC, [19, 25], [28, 25]); a.d(INKC, [21, 31], [23, 32], [25, 32], [27, 31]); a.spark(10, 16, '#38bdf8').spark(38, 18, '#67e8f9'); })])
    }],
    new_friction: [{
      label: 'NEW · Sir Friction (Carpet-Dragger)',
      src: () => art48([layer(a => { a.r(13, 12, 22, 22, '#94a3b8').r(16, 15, 16, 5, '#1e293b').dr(18, 16, 3, 2, '#f97316').dr(27, 16, 3, 2, '#f97316'); a.r(10, 34, 12, 8, '#dc2626').r(26, 34, 12, 8, '#dc2626'); a.spark(9, 41, '#facc15').spark(39, 41, '#f97316').spark(24, 42, '#ef4444'); })])
    }],
    new_toaster: [{
      label: 'NEW · Exothermic Toaster',
      src: () => art48([layer(a => { a.r(12, 10, 10, 9, '#78350f').r(26, 8, 10, 11, '#451a03'); a.r(8, 18, 32, 22, '#cbd5e1').r(10, 20, 28, 18, '#e2e8f0').r(39, 26, 4, 5, '#dc2626'); a.dr(15, 25, 4, 4, '#f97316').dr(29, 25, 4, 4, '#f97316').d('#fef08a', [16, 26], [30, 26]); a.spark(16, 5, '#f97316').spark(31, 4, '#facc15'); })])
    }],
    new_longworm: [{
      label: 'NEW · Longitudinal Worm (Waves)',
      src: () => art48([layer(a => { a.e(10, 26, 5, 7, '#0ea5e9').e(16, 26, 4, 8, '#38bdf8').e(21, 26, 3.5, 8, '#67e8f9').e(29, 26, 6, 5, '#0284c7').e(38, 26, 5, 7, '#0ea5e9'); a.dr(8, 24, 3, 3, '#ffffff').d(INKC, [8, 25]); a.spark(21, 14, '#fde047'); })])
    }],
    new_amoeba: [{
      label: 'Locked In · Over-Qualified Amoeba',
      src: () => art48([layer(a => { a.e(24, 27, 15, 11, '#4ade80').e(13, 24, 7, 6, '#86efac').e(35, 30, 7, 5, '#22c55e').e(24, 29, 5, 4, '#7c3aed'); a.dr(18, 24, 3, 3, INKC).dr(28, 24, 3, 3, INKC).d('#ffffff', [18, 24], [28, 24]); a.r(15, 11, 18, 3, '#1e293b').r(19, 14, 10, 4, '#334155').line(32, 13, 34, 19, '#facc15', 2); })])
    }],
    /* 6 BRAND-NEW ROUND 5 FUNNY DOUBLE-AWARD MONSTERS! */
    new_thermo: [{
      label: 'NEW · Passive-Aggressive Thermometer',
      src: () => art48([layer(a => { a.r(19, 4, 10, 28, '#f8fafc').e(24, 36, 9, 8, '#dc2626').r(22, 15, 4, 20, '#ef4444'); [9, 14, 19, 24].forEach(y => a.dr(26, y, 3, 1, '#334155')); a.dr(18, 34, 3, 2, '#ffffff').dr(27, 34, 3, 2, '#ffffff').d(INKC, [19, 34], [28, 34]).d(INKC, [21, 39], [23, 38], [25, 39]); a.spark(34, 12, '#f97316'); })])
    }],
    new_litmus: [{
      label: 'NEW · Over-Dramatic Litmus Strip',
      src: () => art48([layer(a => { a.r(14, 6, 20, 14, '#dc2626').r(14, 20, 20, 8, '#a855f7').r(14, 28, 20, 14, '#2563eb'); a.dr(17, 13, 4, 5, '#ffffff').dr(27, 13, 4, 5, '#ffffff').d(INKC, [19, 15], [28, 15]).e(24, 24, 4, 3, '#1e1b4b'); a.line(14, 22, 5, 14, '#ef4444', 3).line(34, 22, 43, 14, '#3b82f6', 3); })])
    }],
    new_balance: [{
      label: 'NEW · The Uncalibrated Balance',
      src: () => art48([layer(a => { a.r(8, 24, 32, 16, '#e2e8f0').r(12, 18, 24, 6, '#94a3b8').r(14, 29, 20, 8, '#1e293b'); a.d('#4ade80', [17, 32], [18, 32], [20, 32], [23, 32], [26, 32], [29, 32]); a.dr(15, 20, 3, 2, '#facc15').dr(30, 20, 3, 2, '#facc15').d(INKC, [16, 20], [31, 20]); a.spark(37, 14, '#f87171'); })])
    }],
    new_gogglesmob: [{
      label: 'Clear · Goggles Union Walkout (Safety Goggles on Crate w/ Snapped Strap & Protest Sign)',
      src: () => art48([
        layer(a => {
          // Wooden harbour crate base
          a.r(10, 30, 26, 13, '#b45309').dr(11, 34, 24, 1, '#78350f').dr(11, 38, 24, 1, '#78350f').dr(16, 31, 1, 11, '#78350f').dr(29, 31, 1, 11, '#78350f');
        }),
        layer(a => {
          // Protest picket pole + bold cream sign with unmistakable crimson '!'
          a.r(33, 14, 3, 18, '#78350f');
          a.r(24, 5, 20, 13, '#fef9c3').dr(25, 6, 18, 2, '#dc2626');
          a.dr(33, 9, 2, 5, '#dc2626').dr(33, 15, 2, 2, '#dc2626'); // crisp bold '!'
        }),
        layer(a => {
          // Classic unmistakable lab safety goggles perched proudly on the crate + snapped dangling elastic strap!
          a.r(9, 19, 10, 10, '#334155').r(21, 19, 10, 10, '#334155').r(18, 22, 4, 4, '#475569');
          a.dr(11, 21, 6, 6, '#38bdf8').dr(23, 21, 6, 6, '#38bdf8');
          a.d('#ffffff', [12, 22], [13, 22], [24, 22], [25, 22]); // bright glass shine
          a.dr(13, 24, 2, 2, INKC).dr(25, 24, 2, 2, INKC); // fierce little striking eyes
          a.line(9, 24, 4, 29, '#1e293b', 2).line(4, 29, 7, 35, '#1e293b', 2); // snapped dangling elastic strap!
        })
      ])
    }],
    new_mitosis: [{
      label: 'NEW · Smug Mitosis Twins',
      src: () => art48([layer(a => { a.e(14, 25, 11, 11, '#22c55e').e(34, 25, 11, 11, '#22c55e').r(20, 22, 8, 6, '#4ade80'); a.e(14, 27, 4, 4, '#7c3aed').e(34, 27, 4, 4, '#7c3aed'); a.dr(10, 21, 3, 2, INKC).dr(16, 21, 3, 2, INKC).dr(30, 21, 3, 2, INKC).dr(36, 21, 3, 2, INKC); a.d(INKC, [12, 30], [14, 31], [16, 30], [32, 30], [34, 31], [36, 30]); })])
    }],
    new_ironfiling: [{
      label: 'NEW · Rogue Iron Filing Swarm',
      src: () => art48([layer(a => { a.e(24, 26, 14, 11, '#334155').r(8, 22, 8, 10, '#dc2626').r(32, 22, 8, 10, '#2563eb'); a.dr(18, 22, 4, 4, '#facc15').dr(26, 22, 4, 4, '#facc15').d(INKC, [20, 23], [27, 23]); a.line(12, 12, 24, 8, '#64748b', 2).line(24, 8, 36, 12, '#64748b', 2).spark(24, 5, '#38bdf8'); })])
    }],
    /* ROUND 7 LOCKED MOBS (6) + NEW BALANCED BIO/CHEM/ZONE BOSSES (8) */
    mob_invigilator: [{
      label: 'Locked ★ · The Silent Invigilator',
      src: () => art48([layer(a => { a.tri(24, 8, 32, 13, '#d6d3d1').r(16, 10, 16, 12, '#e7e5e4'); a.dr(19, 14, 3, 2, '#1e293b').dr(26, 14, 3, 2, '#1e293b'); a.r(23, 18, 2, 5, '#94a3b8'); a.r(8, 38, 32, 4, '#92400e').spark(36, 36, '#facc15'); })])
    }],
    mob_highlighted: [{
      label: 'Locked ★ · Rogue Highlighted Paragraph',
      src: () => art48([layer(a => { a.r(8, 10, 32, 28, '#fef08a').dr(11, 14, 26, 3, '#facc15').dr(11, 21, 26, 3, '#facc15').dr(11, 28, 20, 3, '#facc15'); a.dr(16, 17, 4, 4, '#ffffff').dr(28, 17, 4, 4, '#ffffff').d(INKC, [18, 18], [29, 18]); a.d(INKC, [20, 26], [22, 25], [24, 25], [26, 26]); a.spark(6, 10, '#fde047').spark(41, 10, '#fde047'); })])
    }],
    mob_raisin: [{
      label: 'Locked ★ · The Plasmolysed Raisin',
      src: () => art48([layer(a => { a.e(24, 27, 13, 11, '#581c87').e(21, 25, 6, 5, '#7e22ce').e(28, 29, 5, 4, '#4c1d95'); a.dr(18, 22, 4, 4, '#ffffff').dr(26, 22, 4, 4, '#ffffff').d(INKC, [20, 24], [27, 24]); a.d('#e9d5ff', [20, 31], [22, 30], [24, 30], [26, 31]); a.e(38, 14, 3, 4, '#38bdf8'); })])
    }],
    mob_labreport: [{
      label: 'Locked ★ · Half-Finished Lab Report',
      src: () => art48([layer(a => { a.r(11, 9, 26, 32, '#f8fafc').dr(14, 14, 20, 2, '#94a3b8').dr(14, 19, 16, 2, '#94a3b8'); a.r(15, 29, 18, 6, '#dc2626').d('#ffffff', [18, 31], [21, 31], [24, 31], [27, 31]); a.dr(17, 12, 3, 3, INKC).dr(28, 12, 3, 3, INKC); a.line(11, 24, 5, 20, '#cbd5e1', 3).line(37, 24, 43, 20, '#cbd5e1', 3); })])
    }],
    mob_bunsen: [{
      label: 'Locked ★ · The Unattended Bunsen',
      src: () => art48([layer(a => { a.r(13, 33, 22, 8, '#64748b').r(20, 22, 8, 11, '#94a3b8'); a.tri(24, 4, 20, 9, '#f59e0b').tri(24, 10, 12, 5, '#fef08a'); a.dr(20, 14, 3, 3, '#ffffff').dr(26, 14, 3, 3, '#ffffff').d(INKC, [21, 15], [27, 15]); a.spark(14, 10, '#fde047').spark(34, 10, '#f97316'); })])
    }],
    mob_sloth: [{
      label: 'Locked ★ · The Fractional Sloth',
      src: () => art48([layer(a => { a.r(4, 10, 40, 4, '#94a3b8'); a.e(24, 26, 14, 10, '#1e293b').r(13, 13, 5, 12, '#334155').r(30, 13, 5, 12, '#334155'); a.e(24, 23, 8, 6, '#475569').dr(20, 22, 3, 2, '#facc15').dr(26, 22, 3, 2, '#facc15'); a.spark(38, 22, '#f97316'); })])
    }],
    boss_decomposer: [{
      label: 'NEW Bio Boss · Chief Decomposer (Union Rep)',
      src: () => art48([layer(a => { a.e(24, 12, 18, 7, '#b45309').e(24, 15, 14, 5, '#fef3c7'); a.r(13, 18, 22, 22, '#facc15').dr(13, 26, 22, 3, '#e2e8f0').dr(13, 32, 22, 3, '#e2e8f0'); a.dr(18, 20, 3, 3, INKC).dr(27, 20, 3, 3, INKC); a.r(35, 20, 8, 12, '#92400e').dr(36, 22, 6, 8, '#ffffff'); })])
    }],
    boss_turgid: [{
      label: 'NEW Bio Boss · The Turgid King',
      src: () => art48([layer(a => { a.e(24, 26, 17, 14, '#38bdf8').e(20, 21, 6, 4, '#bae6fd'); a.r(18, 7, 12, 6, '#facc15').d('#dc2626', [24, 9]); a.dr(16, 22, 4, 4, '#ffffff').dr(28, 22, 4, 4, '#ffffff').d(INKC, [18, 23], [29, 23]); a.r(4, 20, 7, 6, '#ef4444').r(37, 20, 7, 6, '#ef4444'); })])
    }],
    boss_banyan: [{
      label: 'NEW Bio Boss · Grandpa Banyan, Hoarder of Lux',
      src: () => art48([layer(a => { a.e(24, 14, 19, 11, '#15803d').r(9, 10, 12, 7, '#1d4ed8').r(27, 10, 12, 7, '#1d4ed8'); a.r(16, 23, 16, 18, '#78350f'); a.r(17, 26, 6, 4, '#111111').r(25, 26, 6, 4, '#111111').r(23, 27, 2, 2, '#111111'); a.spark(24, 4, '#facc15'); })])
    }],
    boss_halides: [{
      label: 'NEW Chem Boss · The Halide Bullies (Cl & Br)',
      src: () => art48([layer(a => { a.e(15, 26, 11, 11, '#a3e635').e(33, 26, 11, 11, '#c2410c'); a.dr(11, 22, 3, 3, INKC).dr(17, 22, 3, 3, INKC).dr(29, 22, 3, 3, INKC).dr(35, 22, 3, 3, INKC); a.d('#ffffff', [12, 29], [15, 29], [18, 29], [30, 29], [33, 29], [36, 29]); a.spark(15, 12, '#bef264').spark(33, 12, '#f97316'); })])
    }],
    mob_kettle: [{
      label: 'NEW Chem Mob · The Exothermic Kettle',
      src: () => art48([layer(a => { a.e(24, 28, 14, 12, '#dc2626').e(24, 28, 10, 8, '#f97316').r(17, 14, 14, 4, '#78350f'); a.line(36, 24, 43, 16, '#b45309', 4); a.dr(18, 25, 4, 4, '#fef08a').dr(26, 25, 4, 4, '#fef08a').d(INKC, [20, 26], [27, 26]); a.e(43, 10, 4, 3, '#f8fafc').spark(24, 9, '#facc15'); })])
    }],
    boss_fridgemag: [{
      label: 'NEW Phys Boss · Baron Von Fridge-Magnet',
      src: () => art48([layer(a => { a.r(13, 12, 22, 28, '#64748b').r(16, 6, 16, 8, '#94a3b8'); a.r(15, 16, 6, 5, '#dc2626').r(26, 16, 6, 5, '#2563eb').r(17, 25, 5, 5, '#facc15').r(25, 27, 6, 4, '#22c55e'); a.dr(19, 9, 3, 2, '#facc15').dr(26, 9, 3, 2, '#facc15'); })])
    }],
    boss_reverb: [{
      label: 'NEW Phys Boss · The Infinite Reverb',
      src: () => art48([layer(a => { a.e(24, 24, 18, 16, '#b45309').e(24, 24, 12, 10, '#451a03').e(24, 24, 6, 5, '#facc15'); a.spark(6, 12, '#38bdf8').spark(42, 12, '#38bdf8').spark(6, 36, '#38bdf8').spark(42, 36, '#38bdf8'); })])
    }],
    boss_timer90: [{
      label: 'Locked ★ · The 90-Minute Invigilator',
      src: () => art48([layer(a => { a.r(8, 12, 32, 20, '#e7e5e4').r(11, 15, 26, 14, '#111111'); a.d('#ef4444', [14, 19], [15, 19], [16, 19], [16, 21], [16, 23], [20, 19], [20, 21], [20, 23], [22, 19], [22, 21], [22, 23], [25, 20], [25, 23], [29, 19], [29, 21], [29, 23], [33, 19], [33, 21], [33, 23]); a.r(15, 32, 5, 9, '#475569').r(28, 32, 5, 9, '#475569'); })])
    }],
    /* ROUND 8 NEW BOSSES (Adventure Time / KoL dry-weird tone!) */
    boss_mito: [{
      label: 'NEW Bio Boss · The Misplaced Mitochondrion',
      src: () => art48([layer(a => { a.e(24, 25, 19, 12, '#ea580c').e(24, 25, 15, 8, '#fbbf24'); a.line(13, 25, 17, 19, '#b45309', 2).line(17, 19, 21, 30, '#b45309', 2).line(21, 30, 27, 19, '#b45309', 2).line(27, 19, 32, 30, '#b45309', 2).line(32, 30, 35, 23, '#b45309', 2); a.dr(18, 22, 3, 3, '#ffffff').dr(27, 22, 3, 3, '#ffffff').d(INKC, [19, 23], [28, 23]); a.spark(8, 13, '#facc15').spark(40, 13, '#facc15').spark(24, 8, '#fde047'); })])
    }],
    boss_stoma: [{
      label: 'NEW Bio Boss · The Sunken Stoma',
      src: () => art48([layer(a => { a.e(24, 25, 19, 15, '#57534e').e(14, 25, 7, 12, '#16a34a').e(34, 25, 7, 12, '#16a34a').e(24, 25, 6, 11, '#0f172a'); a.dr(12, 21, 3, 3, '#fef08a').dr(33, 21, 3, 3, '#fef08a').d(INKC, [13, 22], [34, 22]); a.spark(24, 8, '#67e8f9').spark(20, 12, '#bae6fd').spark(28, 11, '#bae6fd'); })])
    }],
    boss_fluffington: [{
      label: 'NEW Bio Boss · Sir Fluffington IV (Over-Bred Pigeon)',
      src: () => art48([layer(a => { a.e(24, 27, 18, 13, '#f8fafc').e(11, 22, 9, 9, '#e2e8f0').e(37, 22, 9, 9, '#e2e8f0').e(24, 15, 8, 7, '#ffffff'); a.r(20, 6, 8, 5, '#facc15').d('#dc2626', [24, 8]); a.dr(20, 14, 2, 2, INKC).dr(26, 14, 2, 2, INKC).tri(24, 17, 3, 2, '#f97316'); a.r(19, 39, 3, 5, '#f97316').r(26, 39, 3, 5, '#f97316'); })])
    }],
    boss_compass: [{
      label: 'Locked ★ · The North-Pole Monolith',
      src: () => art48([layer(a => { a.e(24, 25, 16, 16, '#b45309').e(24, 25, 13, 13, '#fffbeb'); a.tri(24, 7, 18, 6, '#dc2626').tri(24, 43, -18, 6, '#2563eb'); a.e(24, 25, 4, 4, '#facc15').dr(18, 22, 2, 2, INKC).dr(28, 22, 2, 2, INKC); a.spark(24, 4, '#ef4444').spark(41, 25, '#38bdf8'); })])
    }],
    /* ROUND 9 · 16 NEW BITE-SIZED SOLO "DEN" MOBS (3-HEX RULE!) */
    den_bee: [{ label: 'Bio Den · The Pollinator Bouncer', src: () => art48([layer(a => { a.e(24, 26, 15, 11, '#facc15').dr(17, 16, 4, 20, '#1e293b').dr(27, 16, 4, 20, '#1e293b'); a.e(17, 13, 6, 4, '#e0f2fe').e(31, 13, 6, 4, '#e0f2fe'); a.r(10, 21, 6, 4, '#111111').r(18, 21, 6, 4, '#111111').r(16, 22, 2, 2, '#111111'); })]) }],
    den_celery: [{ label: 'Bio Den · The Wilted Celery Stalk', src: () => art48([layer(a => { a.line(18, 40, 22, 22, '#22c55e', 7).line(22, 22, 32, 16, '#4ade80', 6); a.e(35, 14, 6, 4, '#16a34a'); a.dr(20, 22, 3, 3, '#ffffff').dr(26, 20, 3, 3, '#ffffff').d(INKC, [21, 23], [27, 21]); a.d('#38bdf8', [33, 22], [35, 27]); })]) }],
    den_sporepuff: [{ label: 'Bio Den · Passive-Aggressive Spore Puff', src: () => art48([layer(a => { a.e(24, 28, 15, 12, '#a3e635').e(24, 26, 11, 8, '#d9f99d'); a.dr(18, 24, 3, 2, INKC).dr(27, 24, 3, 2, INKC).d(INKC, [21, 30], [23, 30], [25, 30]); a.spark(10, 12, '#bef264').spark(38, 12, '#bef264').spark(24, 8, '#fde047'); })]) }],
    den_plasmid: [{ label: 'Bio Den · The Runaway Plasmid', src: () => art48([layer(a => { a.e(24, 24, 16, 16, '#22c55e').e(24, 24, 10, 10, '#16141f'); a.r(21, 8, 6, 5, '#facc15').r(34, 21, 5, 6, '#ec4899').r(21, 35, 6, 5, '#38bdf8'); a.dr(19, 22, 3, 3, '#ffffff').dr(26, 22, 3, 3, '#ffffff').d(INKC, [20, 23], [27, 23]); })]) }],
    den_fern: [{ label: 'Bio Den · The Over-Watered Fern', src: () => art48([layer(a => { a.r(14, 30, 20, 11, '#c2410c'); a.line(24, 30, 10, 14, '#16a34a', 5).line(24, 30, 38, 14, '#16a34a', 5).line(24, 30, 24, 10, '#22c55e', 5); a.dr(18, 33, 3, 3, '#ffffff').dr(27, 33, 3, 3, '#ffffff').d(INKC, [19, 34], [28, 34]); a.d('#38bdf8', [10, 21], [38, 21], [24, 17]); })]) }],
    den_beetle: [{ label: 'Bio Den · Cheeky Decomposer Beetle', src: () => art48([layer(a => { a.e(24, 27, 16, 11, '#451a03').e(24, 25, 12, 7, '#78350f'); a.e(10, 27, 5, 5, '#1e293b').dr(8, 25, 2, 2, '#facc15'); a.r(16, 37, 3, 4, '#1e293b').r(23, 37, 3, 4, '#1e293b').r(30, 37, 3, 4, '#1e293b'); a.spark(36, 16, '#22c55e'); })]) }],
    den_lithium: [{ label: 'Chem Den · Fizzing Lithium Pebble', src: () => art48([layer(a => { a.e(24, 28, 13, 10, '#cbd5e1').e(24, 26, 9, 6, '#e2e8f0'); a.dr(19, 25, 3, 3, '#dc2626').dr(27, 25, 3, 3, '#dc2626'); a.spark(10, 18, '#f43f5e').spark(38, 18, '#f43f5e').spark(24, 10, '#ffffff'); a.r(8, 38, 32, 4, '#38bdf8'); })]) }],
    den_precip: [{ label: 'Chem Den · The Precipitate Puddle', src: () => art48([layer(a => { a.e(24, 34, 18, 7, '#bae6fd').e(24, 24, 12, 11, '#f8fafc').e(20, 20, 6, 5, '#e2e8f0'); a.dr(19, 22, 3, 3, '#0284c7').dr(27, 22, 3, 3, '#0284c7'); a.d(INKC, [21, 28], [23, 29], [25, 28]); })]) }],
    den_sublimer: [{ label: 'Chem Den · The Frostbite Sublimer', src: () => art48([layer(a => { a.r(14, 18, 20, 18, '#e0f2fe').r(17, 21, 14, 12, '#ffffff'); a.dr(19, 24, 3, 3, '#0284c7').dr(27, 24, 3, 3, '#0284c7'); a.e(16, 11, 7, 4, '#bae6fd').e(30, 10, 8, 4, '#e0f2fe').spark(24, 6, '#ffffff'); })]) }],
    den_alkene: [{ label: 'Chem Den · The Cracked Alkene', src: () => art48([layer(a => { a.e(14, 24, 9, 9, '#1e293b').e(34, 24, 9, 9, '#1e293b').r(20, 20, 8, 3, '#facc15').r(20, 26, 8, 3, '#facc15'); a.dr(11, 22, 3, 3, '#ffffff').dr(31, 22, 3, 3, '#ffffff').d(INKC, [12, 23], [32, 23]); a.spark(24, 11, '#f97316'); })]) }],
    den_penny: [{ label: 'Chem Den · Tarnished Copper Penny', src: () => art48([layer(a => { a.e(24, 25, 16, 16, '#b45309').e(24, 25, 13, 13, '#d97706').e(17, 17, 5, 4, '#14b8a6'); a.dr(18, 22, 3, 3, INKC).dr(27, 22, 3, 3, INKC).d(INKC, [20, 30], [22, 29], [24, 29], [26, 29], [28, 30]); })]) }],
    den_badger: [{ label: 'Phys Den · The Three-Coat Badger (α/β/γ)', src: () => art48([layer(a => { a.r(11, 18, 26, 22, '#475569').r(14, 20, 20, 18, '#cbd5e1').r(18, 22, 12, 14, '#ffffff'); a.e(24, 13, 9, 7, '#1e293b').r(21, 7, 6, 11, '#f8fafc').dr(18, 12, 2, 2, '#facc15').dr(28, 12, 2, 2, '#facc15'); })]) }],
    den_filing: [{ label: 'Phys Den · The Stray Iron Filing', src: () => art48([layer(a => { a.r(24, 16, 16, 18, '#dc2626').r(24, 25, 16, 9, '#2563eb').r(28, 20, 8, 10, '#16141f'); a.e(13, 28, 6, 5, '#334155').dr(10, 26, 2, 2, '#facc15').dr(14, 26, 2, 2, '#facc15'); a.line(18, 28, 24, 26, '#94a3b8', 2); })]) }],
    den_cardigan: [{ label: 'Phys Den · The Static Cardigan', src: () => art48([layer(a => { a.r(12, 12, 24, 26, '#7c3aed').r(6, 14, 7, 18, '#6d28d9').r(35, 14, 7, 18, '#6d28d9').dr(23, 12, 2, 26, '#c4b5fd'); a.dr(16, 20, 3, 3, '#fef08a').dr(29, 20, 3, 3, '#fef08a'); a.spark(8, 8, '#38bdf8').spark(40, 8, '#facc15'); })]) }],
    den_protractor: [{ label: 'Phys Den · Uncalibrated Protractor', src: () => art48([layer(a => { a.e(24, 34, 18, 18, '#bae6fd').cutR(4, 34, 40, 18).r(6, 32, 36, 4, '#38bdf8'); a.dr(17, 23, 3, 3, INKC).dr(28, 23, 3, 3, INKC).d(INKC, [21, 29], [23, 28], [25, 29]); a.spark(36, 16, '#facc15'); })]) }],
    den_margin: [{ label: 'Syllabus Den · The Margin Gremlin', src: () => art48([layer(a => { a.r(10, 12, 28, 26, '#ffffff').dr(16, 12, 2, 26, '#fb7185'); a.e(26, 25, 9, 8, '#64748b').dr(22, 22, 3, 3, '#ef4444').dr(29, 22, 3, 3, '#ef4444'); a.d('#ffffff', [23, 29], [25, 29], [27, 29]); })]) }]
  };

  /* ==================== 3. REDESIGNED FACTION GUILDHALLS (WITH RAINBOW PHYSICS!) + NEW STEEDS ==================== */
  const WORLD = {
    gh_bio: [{
      label: 'Locked In · Compost Guildhall',
      src: () => art48([layer(a => { a.e(24, 14, 16, 9, '#dc2626').e(16, 11, 3, 2.5, '#fff7ed').e(28, 10, 3.5, 2.5, '#fff7ed').e(23, 15, 2.5, 2, '#fff7ed'); a.r(11, 21, 26, 21, '#166534').r(14, 24, 20, 10, '#bae6fd').d('#22c55e', [18, 28], [24, 27], [29, 29]); a.r(20, 34, 8, 8, '#78350f').d('#facc15', [26, 38]); a.spark(8, 24, '#a3e635'); })])
    }],
    gh_phys_rainbow: [
      {
        label: 'Locked In · V2 Rainbow Bridge & Pendulum',
        src: () => art48([
          layer(a => {
            a.e(24, 22, 21, 16, '#ef4444').e(24, 22, 19, 14, '#facc15').e(24, 22, 17, 12, '#22c55e').e(24, 22, 15, 10, '#38bdf8').e(24, 22, 13, 8, '#7c3aed').cutR(1, 23, 46, 22);
          }),
          layer(a => {
            a.r(14, 18, 20, 24, '#b45309').e(24, 24, 6, 6, '#fffbeb').line(24, 24, 24, 34, '#facc15', 2).e(24, 36, 3.5, 3.5, '#f59e0b');
            a.tri(24, 6, 12, 10, '#d97706').spark(24, 4, '#ffffff');
          })
        ])
      }
    ],
    /* Locked Periodic League Hall: V3b Brick Labhouse & Twin Cylinder Turrets! */
    gh_chem_new: [
      {
        label: 'Locked In · V3b Brick Labhouse & Twin Cylinder Turrets',
        src: () => art48([layer(a => {
          a.tri(24, 12, 10, 14, '#475569').r(11, 22, 26, 20, '#b91c1c'); // classic Victorian brick labhouse!
          a.r(5, 8, 8, 34, '#e0f2fe').r(6, 18, 6, 24, '#0ea5e9').r(35, 8, 8, 34, '#e0f2fe').r(36, 21, 6, 21, '#a855f7'); // twin graduated cylinder turrets!
          [12, 17, 22, 27].forEach(y => { a.dr(6, y, 3, 1, '#1e293b'); a.dr(39, y, 3, 1, '#1e293b'); });
          a.dr(15, 25, 5, 6, '#fef08a').dr(28, 25, 5, 6, '#fef08a').r(21, 32, 6, 10, '#451a03');
          a.spark(9, 5, '#38bdf8').spark(39, 5, '#e879f9');
        })])
      }
    ],
    gh_rote_new: [
      {
        label: 'Locked In · V1 Beige Examination Hall',
        src: () => art48([layer(a => {
          a.tri(24, 6, 10, 19, '#94a3b8').r(7, 16, 34, 26, '#e7e5e4');
          a.e(24, 13, 4, 4, '#ffffff').d(INKC, [24, 11], [24, 13], [26, 13]);
          a.dr(10, 20, 5, 7, '#bae6fd').dr(17, 20, 5, 7, '#bae6fd').dr(26, 20, 5, 7, '#bae6fd').dr(33, 20, 5, 7, '#bae6fd');
          a.r(21, 31, 6, 11, '#78350f').r(6, 38, 12, 4, '#16a34a').r(30, 38, 12, 4, '#16a34a');
          a.r(24, 2, 1, 5, '#475569').r(25, 2, 4, 3, '#dc2626');
        })])
      }
    ],
    town_chapter_houses: [
      {
        label: 'Town Hub · Mall + 4 Chapter Houses',
        src: () => art48([layer(a => {
          a.e(24, 14, 12, 7, '#bae6fd').r(12, 15, 24, 24, '#d97706').r(12, 17, 24, 4, '#dc2626'); // central Mall
          a.r(2, 24, 10, 15, '#16a34a').e(7, 22, 6, 3, '#dc2626'); // Bio Chapter House (left)
          a.r(36, 24, 10, 15, '#0284c7').e(41, 22, 6, 3, '#facc15'); // Chem/Phys Chapter House (right)
          a.r(20, 28, 8, 11, '#1e293b');
        })])
      }
    ],

    /* 4 BRAND-NEW STEEDS + LOCKED-IN STEEDS */
    steed_trolley: [{ label: 'Feral Shopping Trolley', src: () => art48([layer(a => { a.r(34, 4, 2, 14, '#78350f').tri(40, 5, 7, 5, '#dc2626'); a.r(4, 12, 9, 4, '#dc2626').r(14, 16, 25, 14, '#e2e8f0').r(17, 14, 13, 6, '#92400e'); a.r(15, 32, 23, 3, '#64748b').e(18, 39, 4, 4, '#1e293b').e(36, 40, 4, 3, '#1e293b'); a.spark(43, 40, '#facc15'); })]) }],
    steed_chair: [{ label: 'Swivel Chair of Destiny', src: () => art48([layer(a => { a.r(14, 8, 20, 14, '#2563eb').r(11, 24, 26, 5, '#1d4ed8').r(22, 29, 4, 8, '#64748b'); a.r(12, 37, 24, 3, '#475569').e(13, 41, 2.5, 2.5, '#111111').e(24, 41, 2.5, 2.5, '#111111').e(35, 41, 2.5, 2.5, '#111111'); a.tri(8, 12, 14, 4, '#dc2626'); })]) }],
    steed_bin: [{ label: 'Wheelie Bin w/ Ambitions', src: () => art48([layer(a => { a.r(10, 8, 28, 5, '#15803d').r(12, 13, 24, 24, '#16a34a').d('#ffffff', [20, 22], [24, 22], [22, 25]); a.e(14, 39, 4, 4, '#1e293b').e(34, 39, 4, 4, '#1e293b'); a.spark(38, 12, '#a3e635'); })]) }],
    steed_hopper: [{ label: 'Archimedes\'s Duck (Giant Lab Rubber Duck)', src: () => art48([layer(a => {
      a.e(24, 39, 17, 4, '#38bdf8').e(24, 38, 12, 2, '#e0f2fe');
      a.e(21, 31, 14, 9, '#facc15').r(6, 22, 6, 8, '#eab308').e(20, 31, 10, 5, '#fde047');
      a.e(34, 16, 7.5, 7, '#facc15').e(32, 13, 3, 2, '#fef08a');
      a.r(40, 16, 6, 4, '#f97316').dr(41, 17, 4, 1, '#ea580c');
      a.r(31, 13, 6, 3, '#38bdf8').dr(32, 14, 4, 1, '#e0f2fe').d(INKC, [35, 14]);
    })]) }],
    steed_woodlouse: [{ label: 'Retired Giant Woodlouse', src: () => art48([layer(a => { a.e(24, 27, 19, 11, '#64748b').line(15, 18, 15, 36, '#334155', 2).line(24, 16, 24, 37, '#334155', 2).line(33, 18, 33, 36, '#334155', 2); a.r(19, 14, 10, 5, '#92400e'); a.d('#ffffff', [9, 26]).d(INKC, [8, 26]); [11, 17, 23, 29, 35].forEach(x => a.r(x, 37, 3, 5, '#475569')); })]) }],
    steed_pogo: [{ label: 'Sentient Pogo Stick', src: () => art48([layer(a => { a.r(12, 8, 24, 4, '#dc2626').r(22, 12, 4, 24, '#94a3b8').r(17, 20, 14, 3, '#cbd5e1').r(17, 26, 14, 3, '#cbd5e1').r(19, 36, 10, 4, '#1e293b'); a.dr(20, 14, 2, 2, '#ffffff').dr(26, 14, 2, 2, '#ffffff').spark(24, 42, '#facc15'); })]) }],
    steed_mower: [{ label: 'NEW · Overclocked Lawnmower', src: () => art48([layer(a => { a.line(10, 10, 17, 24, '#94a3b8', 3).r(14, 22, 24, 12, '#dc2626').r(18, 15, 12, 8, '#facc15'); a.e(17, 36, 5, 5, '#1e293b').e(35, 36, 4, 4, '#1e293b'); a.spark(38, 18, '#f97316').spark(42, 28, '#22c55e'); })]) }],
    steed_pennyfarthing: [{ label: 'LUXURY · Clockwork Penny-Farthing of Momentum', src: () => art48([
      layer(a => { // giant gleaming brass front wheel + tiny rear wheel + golden spokes
        a.e(28, 28, 13, 13, '#b45309').e(28, 28, 10, 10, '#f59e0b');
        // hollow out inner rim cleanly, keep brass hub & cross spokes
        for (let x = 19; x <= 37; x++) for (let y = 19; y <= 37; y++) {
          if (((x - 28) ** 2 + (y - 28) ** 2) <= 78 && Math.abs(x - 28) > 1 && Math.abs(y - 28) > 1 && Math.abs((x - 28) - (y - 28)) > 1 && Math.abs((x - 28) + (y - 28)) > 1) a.cut([x, y]);
        }
        a.e(28, 28, 3, 3, '#facc15'); // golden clockwork hub
        a.e(9, 36, 5, 5, '#78350f').e(9, 36, 2.5, 2.5, '#facc15'); // tiny rear wheel
      }),
      layer(a => { // curved brass frame, leather saddle, curved handlebars & glowing headlamp
        a.line(9, 35, 18, 17, '#d97706', 3).line(18, 17, 28, 11, '#b45309', 3).line(28, 11, 28, 27, '#f59e0b', 2);
        a.r(13, 13, 9, 4, '#7c2d12'); // leather saddle
        a.r(24, 7, 10, 3, '#cbd5e1').r(33, 6, 4, 4, '#fef08a'); // handlebars & lantern
        a.spark(39, 8, '#facc15').spark(5, 29, '#38bdf8');
      })
    ]) }],
    steed_maglev: [{ label: 'LUXURY · Hovering Magnetic Maglev Sledge', src: () => art48([
      layer(a => { // glowing cyan magnetic levitation field & sparks underneath
        a.e(24, 41, 16, 3, '#38bdf8').e(24, 41, 10, 1.5, '#e0f2fe');
        a.spark(8, 38, '#67e8f9').spark(40, 38, '#67e8f9').spark(24, 44, '#38bdf8');
      }),
      layer(a => { // sleek N/S red & cobalt magnetic horseshoe hover-sledge + gold rail & thruster
        a.r(7, 22, 34, 11, '#1e293b').r(9, 24, 14, 7, '#dc2626').r(25, 24, 14, 7, '#2563eb');
        a.r(6, 25, 4, 7, '#e2e8f0').r(38, 25, 4, 7, '#e2e8f0'); // metallic tips
        a.r(12, 18, 24, 5, '#f59e0b').r(15, 16, 18, 3, '#fde047'); // golden pilot rail & deck
        a.dr(13, 26, 2, 3, '#ffffff').dr(31, 26, 2, 3, '#ffffff'); // N & S highlights
        a.r(9, 33, 8, 3, '#38bdf8').r(31, 33, 8, 3, '#38bdf8'); // hover pods
        a.spark(4, 21, '#facc15').spark(43, 21, '#67e8f9');
      })
    ]) }],
    steed_magboat: [{ label: 'NEW · Giant Magnetic Paperboat', src: () => art48([layer(a => { a.tri(24, 8, 18, 12, '#f8fafc').r(8, 26, 32, 10, '#e2e8f0').r(8, 26, 10, 10, '#dc2626').r(30, 26, 10, 10, '#2563eb'); a.spark(24, 5, '#67e8f9'); })]) }],
    steed_stool: [{ label: 'NEW · Spring-Loaded Lab Stool', src: () => art48([layer(a => { a.e(24, 15, 13, 4, '#92400e').line(16, 19, 12, 36, '#64748b', 3).line(32, 19, 36, 36, '#64748b', 3).r(19, 22, 10, 3, '#facc15').r(19, 28, 10, 3, '#facc15'); a.spark(12, 40, '#facc15').spark(36, 40, '#facc15'); })]) }],
    steed_badgers: [{ label: 'NEW · Two Badgers Pulling a Tray', src: () => art48([layer(a => { a.r(24, 24, 18, 10, '#d97706').e(28, 36, 3, 3, '#1e293b').e(39, 36, 3, 3, '#1e293b'); a.e(13, 28, 9, 6, '#334155').r(6, 25, 12, 3, '#f8fafc').dr(7, 26, 2, 2, INKC); a.line(18, 28, 25, 28, '#f59e0b', 2); })]) }],

    /* 7 BESPOKE DUNGEON V2 ENTRANCES (48x48 auto-outlined studio pixel art!) */
    dun_seedvault: [{ label: 'Dormant Seed Vault', src: () => art48([layer(a => { a.e(24, 26, 17, 13, '#15803d').e(24, 27, 13, 10, '#64748b').e(24, 28, 8, 8, '#1e293b').r(21, 21, 6, 3, '#facc15').r(23, 25, 2, 7, '#a3e635').e(14, 16, 5, 3, '#22c55e').e(34, 16, 5, 3, '#22c55e').spark(24, 15, '#bef264'); })]) }],
    dun_terracotta: [{ label: 'Shattered Terracotta Ruins', src: () => art48([layer(a => { a.r(10, 14, 28, 5, '#c2410c').r(13, 19, 22, 21, '#ea580c').line(22, 16, 26, 28, '#1b1b1f', 2).line(26, 28, 20, 38, '#1b1b1f', 2).r(18, 27, 12, 13, '#1e293b').e(15, 11, 5, 4, '#22c55e').e(32, 11, 6, 4, '#16a34a').e(24, 9, 5, 4, '#84cc16'); })]) }],
    dun_overdue: [{ label: 'The Overdue Annex', src: () => art48([layer(a => { a.tri(24, 8, 9, 17, '#bae6fd').r(10, 17, 28, 23, '#94a3b8').r(12, 19, 24, 3, '#e0f2fe').r(18, 26, 12, 14, '#1e293b').r(13, 24, 3, 14, '#e2e8f0').r(32, 24, 3, 14, '#e2e8f0').spark(15, 13, '#ffffff').spark(33, 12, '#38bdf8'); })]) }],
    dun_resit: [{ label: 'Exam Hall Resit Shed', src: () => art48([layer(a => { a.r(9, 16, 30, 5, '#64748b').r(11, 21, 26, 19, '#e7e5e4').r(19, 27, 10, 13, '#475569').r(14, 11, 20, 5, '#fef08a').dr(17, 13, 14, 1, '#1b1b1f').dr(14, 25, 3, 5, '#bae6fd').dr(31, 25, 3, 5, '#bae6fd'); })]) }],
    dun_obsidian: [{ label: 'Obsidian Smugglers Tunnel', src: () => art48([layer(a => { a.e(24, 28, 17, 14, '#334155').e(24, 30, 10, 11, '#0f172a').r(11, 36, 26, 5, '#475569').r(11, 24, 3, 8, '#92400e').spark(12, 21, '#f97316', '#fef08a').r(34, 24, 3, 8, '#92400e').spark(35, 21, '#f97316', '#fef08a'); })]) }],
    dun_faultline: [{ label: 'Fault-Line Passage', src: () => art48([layer(a => { a.e(24, 28, 17, 14, '#64748b').e(24, 30, 9, 10, '#1e1b4b').tri(13, 14, 14, 4, '#a855f7').tri(35, 13, 15, 4, '#38bdf8').tri(24, 10, 11, 4, '#f472b6').spark(24, 8, '#ffffff'); })]) }],
    dun_pneumatic: [{ label: 'First-Lab Pneumatic Tube', src: () => art48([layer(a => { a.e(24, 24, 14, 14, '#b45309').e(24, 24, 10, 10, '#f59e0b').e(24, 24, 6, 6, '#1e293b').r(12, 34, 24, 7, '#92400e').r(21, 10, 6, 5, '#dc2626').spark(24, 8, '#fef08a'); })]) }],

    /* 6 BESPOKE ENVIRONMENTAL PACING GATE SPRITES */
    gate_bramble: [{ label: 'Dense Bramble Wall', src: () => art48([layer(a => { a.e(14, 26, 9, 10, '#14532d').e(34, 26, 9, 10, '#14532d').e(24, 22, 12, 12, '#166534').line(8, 28, 40, 20, '#78350f', 2).line(10, 18, 38, 32, '#78350f', 2).d('#ef4444', [16, 20], [28, 17], [32, 28], [19, 30]); })]) }],
    gate_sluice: [{ label: 'Brackish Sluice Gate', src: () => art48([layer(a => { a.r(8, 12, 6, 28, '#64748b').r(34, 12, 6, 28, '#64748b').r(14, 16, 20, 18, '#92400e').r(14, 22, 20, 3, '#475569').r(14, 28, 20, 3, '#475569').r(14, 34, 20, 6, '#38bdf8').e(24, 11, 5, 5, '#f59e0b'); })]) }],
    gate_mist: [{ label: 'Fizzing Alkali Mist', src: () => art48([layer(a => { a.e(16, 28, 10, 8, '#38bdf8').e(32, 28, 10, 8, '#a855f7').e(24, 22, 12, 9, '#c084fc').e(24, 31, 13, 6, '#e0f2fe').spark(15, 16, '#f472b6').spark(33, 15, '#38bdf8').spark(24, 11, '#ffffff'); })]) }],
    gate_rockfall: [{ label: 'Granite Ridge Rockfall', src: () => art48([layer(a => { a.e(15, 32, 10, 8, '#64748b').e(33, 32, 10, 8, '#475569').e(24, 25, 11, 9, '#94a3b8').e(20, 17, 7, 6, '#cbd5e1').e(31, 20, 6, 5, '#64748b'); })]) }],
    gate_switchback: [{ label: 'Broken Prism Switchbacks', src: () => art48([layer(a => { a.r(8, 30, 12, 8, '#78350f').r(28, 24, 12, 8, '#78350f').r(14, 18, 8, 6, '#a855f7').line(12, 32, 24, 22, '#ef4444', 2).line(24, 22, 36, 28, '#facc15', 2).spark(24, 15, '#38bdf8'); })]) }],
    gate_turnstile: [{ label: 'Over-Polite Turnstile', src: () => art48([layer(a => { a.r(10, 20, 8, 20, '#94a3b8').r(30, 20, 8, 20, '#94a3b8').r(18, 25, 12, 4, '#dc2626').r(18, 31, 12, 4, '#facc15').r(16, 10, 16, 8, '#fffdf5').dr(19, 13, 10, 2, '#dc2626'); })]) }],

    /* 6 BESPOKE ROADSIDE ODDITY SPRITES */
    odd_bench: [{ label: 'Suspiciously Warm Bench', src: () => art48([layer(a => { a.r(10, 22, 28, 6, '#92400e').r(8, 28, 32, 4, '#b45309').r(11, 32, 4, 8, '#475569').r(33, 32, 4, 8, '#475569').spark(16, 15, '#f97316', '#fef08a').spark(30, 14, '#f97316', '#fef08a'); })]) }],
    odd_coatrack: [{ label: 'Unclaimed Lab Coat Rack', src: () => art48([layer(a => { a.r(22, 10, 4, 30, '#78350f').r(14, 38, 20, 3, '#78350f').r(13, 14, 10, 18, '#f8fafc').r(25, 16, 10, 17, '#e2e8f0').dr(16, 22, 4, 4, '#bae6fd').dr(28, 24, 4, 4, '#fef08a'); })]) }],
    odd_signpost: [{ label: 'Slightly Tilted Signpost', src: () => art48([layer(a => { a.line(22, 40, 25, 10, '#78350f', 3).r(10, 12, 16, 5, '#fde047').r(22, 19, 16, 5, '#f59e0b').r(11, 25, 15, 5, '#fde047'); })]) }],
    odd_picnic: [{ label: 'The Floating Picnic', src: () => art48([layer(a => { a.r(10, 32, 28, 8, '#ef4444').dr(14, 32, 4, 4, '#ffffff').dr(22, 32, 4, 4, '#ffffff').dr(30, 32, 4, 4, '#ffffff').r(10, 37, 5, 3, '#991b1b').r(33, 37, 5, 3, '#991b1b').tri(20, 14, 8, 6, '#fde68a').r(16, 21, 8, 2, '#22c55e').e(32, 16, 4, 4, '#dc2626'); })]) }],
    odd_cart: [{ label: 'Unlabelled Reagent Cart', src: () => art48([layer(a => { a.r(10, 25, 28, 9, '#92400e').e(15, 37, 4, 4, '#1e293b').e(33, 37, 4, 4, '#1e293b').r(13, 14, 5, 11, '#e0f2fe').r(21, 12, 6, 13, '#bae6fd').r(30, 15, 5, 10, '#e0f2fe').spark(24, 9, '#22c55e'); })]) }],
    odd_echo: [{ label: 'The Pedantic Echo', src: () => art48([layer(a => { a.e(24, 27, 16, 13, '#c2410c').e(24, 28, 8, 9, '#1e293b').line(34, 20, 40, 15, '#fde047', 2).line(36, 26, 43, 26, '#fde047', 2).line(34, 32, 40, 37, '#fde047', 2); })]) }],

    /* ICONIC LORE FLAVOUR LANDMARKS (Dense environmental storytelling across the 60x38 continent!) */
    lm_waterwheel: [{ label: 'First-Lab Waterwheel', src: () => art48([layer(a => { a.r(10, 14, 18, 24, '#78350f').tri(19, 6, 9, 12, '#15803d').e(32, 28, 10, 10, '#b45309').e(32, 28, 5, 5, '#38bdf8').line(22, 28, 42, 28, '#fde68a', 2).line(32, 18, 32, 38, '#fde68a', 2).r(16, 26, 6, 12, '#451a03'); })]) }],
    lm_crater: [{ label: 'Fallen Apple Crater', src: () => art48([layer(a => { a.e(24, 30, 17, 9, '#78350f').e(24, 30, 12, 6, '#451a03').e(24, 20, 7, 7, '#dc2626').r(23, 11, 2, 4, '#78350f').e(28, 12, 3, 2, '#22c55e').spark(15, 16, '#facc15'); })]) }],
    lm_clocktower: [{ label: 'Grand Clocktower', src: () => art48([layer(a => { a.tri(24, 4, 10, 9, '#b45309').r(16, 14, 16, 28, '#d97706').e(24, 22, 6, 6, '#fffbeb').line(24, 22, 24, 18, '#1b1b1f', 2).line(24, 22, 28, 22, '#dc2626', 2).r(21, 33, 6, 9, '#451a03'); })]) }],
    lm_voltage: [{ label: 'The Voltage Spire', src: () => art48([layer(a => { a.r(19, 18, 10, 22, '#475569').r(15, 36, 18, 5, '#334155').e(24, 13, 7, 7, '#cbd5e1').e(24, 13, 4, 4, '#38bdf8').spark(12, 11, '#c084fc', '#ffffff').spark(36, 11, '#38bdf8', '#ffffff'); })]) }],
    lm_observatory: [{ label: 'Stellar Observatory', src: () => art48([layer(a => { a.e(24, 22, 14, 12, '#e2e8f0').r(10, 24, 28, 16, '#cbd5e1').line(24, 18, 38, 8, '#b45309', 4).r(20, 31, 8, 9, '#475569').spark(40, 6, '#facc15', '#ffffff'); })]) }],
    lm_biodome: [{ label: 'Cracked Glasshouse Dome', src: () => art48([layer(a => { a.e(24, 28, 17, 13, '#bae6fd').e(24, 30, 12, 9, '#22c55e').r(7, 30, 34, 10, '#64748b').line(19, 17, 25, 29, '#1b1b1f', 2).e(22, 14, 5, 4, '#16a34a').e(29, 15, 5, 4, '#84cc16'); })]) }],
    lm_quarry: [{ label: 'Lodestone Quarry', src: () => art48([layer(a => { a.e(24, 32, 17, 9, '#475569').e(24, 32, 11, 5, '#1e293b').r(14, 14, 6, 16, '#dc2626').r(28, 14, 6, 16, '#2563eb').r(14, 14, 20, 5, '#94a3b8').spark(24, 24, '#38bdf8'); })]) }],
    lm_lighthouse: [{ label: 'Semi-Permeable Lighthouse', src: () => art48([layer(a => { a.r(18, 12, 12, 28, '#f8fafc').r(18, 18, 12, 5, '#14b8a6').r(18, 28, 12, 5, '#14b8a6').tri(24, 4, 8, 8, '#0f766e').r(20, 9, 8, 5, '#fef08a').spark(10, 11, '#fde047').spark(38, 11, '#fde047'); })]) }],
    lm_bookdrop: [{ label: 'Overdue Book-Drop', src: () => art48([layer(a => { a.r(14, 14, 20, 24, '#1d4ed8').r(12, 12, 24, 5, '#1e40af').r(17, 19, 14, 4, '#0f172a').r(19, 17, 9, 4, '#facc15').r(16, 38, 16, 3, '#475569'); })]) }],
    lm_oilrig: [{ label: 'Fractional Cracking Tower', src: () => art48([layer(a => { a.r(18, 8, 12, 32, '#475569').r(14, 36, 20, 5, '#1e293b').r(16, 14, 16, 3, '#f59e0b').r(16, 22, 16, 3, '#f97316').r(16, 30, 16, 3, '#dc2626').spark(24, 5, '#fef08a'); })]) }],
    lm_canyonarch: [{ label: 'Acoustic Stone Arch', src: () => art48([layer(a => { a.e(24, 26, 18, 14, '#c2410c').e(24, 32, 10, 9, '#f59e0b').cutR(16, 28, 16, 14).r(8, 28, 8, 12, '#9a3412').r(32, 28, 8, 12, '#9a3412'); })]) }],
    lm_sundial: [{ label: 'Giant Brass Sundial', src: () => art48([layer(a => { a.e(24, 32, 16, 8, '#cbd5e1').e(24, 30, 13, 6, '#facc15').tri(24, 14, 8, 16, '#b45309').r(23, 14, 2, 16, '#fef08a').spark(34, 14, '#fde047'); })]) }],
    lm_geyser: [{ label: 'Frozen Dry-Ice Geyser', src: () => art48([layer(a => { a.e(24, 34, 14, 6, '#94a3b8').r(19, 14, 10, 20, '#e0f2fe').e(24, 11, 10, 6, '#ffffff').e(16, 16, 6, 4, '#bae6fd').e(32, 16, 6, 4, '#bae6fd').spark(24, 5, '#38bdf8'); })]) }],
    lm_shipwreck: [{ label: 'S.S. Beaker Shipwreck', src: () => art48([layer(a => { a.r(8, 26, 30, 10, '#78350f').r(12, 22, 22, 6, '#92400e').line(22, 10, 26, 28, '#451a03', 3).tri(28, 12, 8, 10, '#f8fafc').e(14, 36, 8, 3, '#38bdf8').e(30, 36, 9, 3, '#bae6fd'); })]) }],
    lm_belltower: [{ label: 'Exam-Bell Tower', src: () => art48([layer(a => { a.r(15, 14, 18, 26, '#cbd5e1').tri(24, 4, 11, 10, '#64748b').r(18, 18, 12, 10, '#1e293b').e(24, 24, 5, 5, '#facc15').r(22, 27, 4, 3, '#b45309').r(21, 32, 6, 8, '#475569'); })]) }],
    lm_alkaligeyser: [{ label: 'Fizzing Alkali Basin', src: () => art48([layer(a => { a.e(24, 32, 17, 8, '#38bdf8').e(24, 31, 12, 5, '#e0f2fe').e(19, 20, 5, 5, '#a855f7').e(28, 16, 6, 6, '#c084fc').e(23, 10, 4, 4, '#f5d0fe').spark(14, 15, '#ffffff').spark(35, 12, '#38bdf8'); })]) }],
    lm_noticeboard: [{ label: 'Weekly Noticeboard Kiosk', src: () => art48([layer(a => { a.r(10, 14, 28, 20, '#92400e').r(13, 17, 22, 14, '#fde68a').tri(24, 6, 17, 9, '#b45309').r(15, 19, 6, 5, '#ffffff').r(23, 19, 6, 5, '#dcfce7').r(19, 25, 8, 4, '#fecaca').r(14, 34, 4, 7, '#451a03').r(30, 34, 4, 7, '#451a03'); })]) }],
    lm_botanypark: [{ label: 'Lab City Botanical Gardens', src: () => art48([layer(a => { a.e(24, 32, 17, 8, '#86efac').e(24, 22, 14, 11, '#bae6fd').r(12, 24, 24, 10, '#e0f2fe').e(18, 22, 5, 5, '#16a34a').e(29, 21, 5, 5, '#22c55e').e(12, 34, 3, 2, '#f472b6').e(35, 34, 3, 2, '#facc15').r(21, 27, 6, 7, '#0f766e'); })]) }],
    lm_alchemtower: [{ label: 'Periodic Glassworks & Market', src: () => art48([layer(a => { a.r(10, 22, 28, 18, '#cbd5e1').r(12, 12, 12, 28, '#94a3b8').tri(18, 4, 8, 9, '#0284c7').r(26, 20, 12, 6, '#dc2626').r(28, 20, 4, 6, '#ffffff').r(16, 20, 4, 5, '#38bdf8').r(29, 30, 6, 10, '#78350f').spark(18, 2, '#38bdf8'); })]) }],
    lm_harbour: [{ label: 'Great Lake Harbour Boathouse', src: () => art48([layer(a => { a.r(10, 20, 28, 17, '#78350f').tri(24, 9, 17, 12, '#0369a1').r(17, 25, 14, 12, '#1e3a8a').r(8, 35, 32, 5, '#b45309').e(24, 39, 15, 2.5, '#38bdf8').r(33, 14, 2, 8, '#451a03').r(35, 14, 6, 4, '#facc15'); })]) }],
    lm_vinearch: [{ label: 'Overgrown Conservatory Arch', src: () => art48([layer(a => { a.e(24, 24, 17, 15, '#15803d').e(24, 28, 10, 11, '#bae6fd').cutR(16, 28, 16, 14).r(8, 24, 8, 16, '#64748b').r(32, 24, 8, 16, '#64748b').e(14, 14, 6, 5, '#22c55e').e(33, 15, 6, 5, '#4ade80').e(24, 11, 4, 3, '#f472b6').e(11, 27, 3, 3, '#facc15'); })]) }],
    lm_turnippatch: [{ label: 'The Turgid Turnip Patch', src: () => art48([layer(a => { a.e(24, 34, 17, 7, '#78350f').e(17, 26, 8, 8, '#f8fafc').e(17, 22, 8, 4, '#a855f7').e(31, 28, 7, 7, '#f8fafc').e(31, 24, 7, 4, '#c084fc').tri(17, 12, 6, 8, '#22c55e').tri(31, 15, 5, 7, '#16a34a').spark(24, 16, '#38bdf8'); })]) }],
    lm_visking: [{ label: 'Visking Tubing Tidal Gate', src: () => art48([layer(a => { a.r(9, 12, 6, 28, '#475569').r(33, 12, 6, 28, '#475569').r(15, 16, 18, 20, '#bae6fd').r(15, 16, 18, 3, '#0284c7').e(20, 22, 2.5, 2.5, '#0ea5e9').e(27, 26, 2.5, 2.5, '#0ea5e9').e(21, 31, 2.5, 2.5, '#0ea5e9').e(12, 24, 4, 4, '#f59e0b').e(36, 28, 3, 3, '#38bdf8'); })]) }],
    lm_sporetree: [{ label: 'Great Mother Toadstool', src: () => art48([layer(a => { a.r(19, 22, 10, 18, '#fef3c7').e(24, 18, 17, 10, '#dc2626').e(16, 15, 3.5, 3, '#ffffff').e(25, 12, 4, 3, '#ffffff').e(33, 17, 3, 2.5, '#ffffff').e(14, 36, 5, 3, '#4ade80').e(34, 36, 5, 3, '#a3e635').spark(24, 7, '#bef264'); })]) }],

    /* MARITIME & GATEWAY DETAILS */
    sea_sailboat: [{ label: 'Skipper Mendel\'s Pea-Pod Sloop', src: () => art48([layer(a => { a.r(11, 29, 26, 7, '#92400e').r(14, 34, 20, 4, '#78350f').r(23, 10, 2, 20, '#451a03').tri(25, 10, 12, 16, '#ffffff').tri(22, 14, 8, 12, '#fef08a').r(23, 8, 6, 3, '#22c55e').e(24, 38, 16, 2.5, '#bae6fd'); })]) }],
    sea_serpent: [{ label: 'Loch Labby (Distant Sea-Serpent)', src: () => art48([layer(a => { a.e(14, 29, 6, 5, '#0f766e').e(24, 27, 7, 6, '#14b8a6').r(31, 16, 6, 16, '#0f766e').e(34, 15, 6, 4.5, '#14b8a6').d('#facc15', [36, 14]).e(24, 34, 18, 2.5, '#bae6fd'); })]) }],
    gate_bridge_post: [{ label: 'Broken Bridge Toll Arch', src: () => art48([layer(a => { a.r(10, 16, 6, 24, '#78350f').r(32, 16, 6, 24, '#78350f').r(8, 12, 32, 7, '#b45309').r(14, 14, 20, 3, '#fde68a').e(24, 15, 3, 3, '#22c55e'); })]) }],
    gate_ancient_arch: [{ label: 'The Ancient Gate Portal', src: () => art48([layer(a => { a.r(9, 14, 8, 26, '#475569').r(31, 14, 8, 26, '#475569').r(7, 10, 34, 8, '#64748b').e(24, 26, 9, 12, '#6366f1').e(24, 26, 5, 8, '#e0e7ff').spark(24, 8, '#818cf8'); })]) }],
    lm_eq_spring: [{ label: 'Equilibrium Waterfall Spring', src: () => art48([layer(a => {
      a.r(6, 10, 36, 16, '#64748b').r(8, 8, 32, 6, '#16a34a').e(14, 11, 7, 4, '#22c55e').e(34, 11, 7, 4, '#4ade80');
      a.r(18, 11, 12, 21, '#38bdf8').r(20, 11, 4, 21, '#bae6fd').r(25, 13, 2, 18, '#ffffff');
      a.e(24, 34, 19, 8, '#0ea5e9').e(24, 33, 14, 5, '#7dd3fc').e(24, 31, 7, 2.5, '#ffffff');
      a.e(12, 35, 4, 2.5, '#22c55e').e(36, 34, 4, 2.5, '#16a34a').e(36, 32, 2.5, 2, '#facc15');
      a.spark(15, 22, '#e0f2fe').spark(33, 20, '#fde047').spark(24, 6, '#86efac');
    })]) }],
    /* LAB CITY GRID BUILDINGS (Distinct useful civic & merchant buildings — shuttered by Circular 42-Z!) */
    city_apothecary: [{ label: 'Grand Apothecary & Tonic Dispensary', src: () => art48([layer(a => { a.r(9, 19, 30, 21, '#fef3c7').tri(24, 7, 18, 13, '#15803d').r(19, 28, 10, 12, '#78350f').r(12, 23, 5, 6, '#38bdf8').r(31, 23, 5, 6, '#a855f7').e(24, 15, 4, 4, '#4ade80').r(38, 22, 4, 2, '#92400e').e(40, 27, 3, 4, '#38bdf8'); })]) }],
    city_library: [{ label: 'Lab City Public Library & Map Room', src: () => art48([layer(a => { a.r(8, 18, 32, 22, '#e2e8f0').tri(24, 6, 19, 13, '#1e3a8a').r(11, 20, 4, 18, '#f8fafc').r(22, 20, 4, 18, '#f8fafc').r(33, 20, 4, 18, '#f8fafc').r(15, 25, 7, 13, '#334155').r(26, 25, 7, 13, '#334155').r(6, 38, 36, 4, '#94a3b8'); })]) }],
    city_inn: [{ label: '"The Tilted Meniscus" Inn', src: () => art48([layer(a => { a.r(9, 19, 30, 21, '#fde68a').tri(24, 8, 18, 12, '#b45309').r(9, 19, 30, 3, '#78350f').r(9, 29, 30, 2, '#78350f').r(23, 19, 2, 21, '#78350f').r(13, 23, 6, 5, '#facc15').r(29, 23, 6, 5, '#facc15').r(14, 32, 6, 8, '#451a03').r(31, 10, 5, 8, '#92400e').e(33, 7, 4, 2.5, '#cbd5e1'); })]) }],
    city_bathhouse: [{ label: 'Bunsen Steamworks & Bathhouse', src: () => art48([layer(a => { a.r(8, 20, 32, 20, '#fed7aa').e(24, 20, 15, 10, '#c2410c').r(18, 28, 12, 12, '#1e3a8a').r(11, 25, 5, 7, '#38bdf8').r(32, 25, 5, 7, '#38bdf8').r(34, 8, 5, 14, '#64748b').e(36, 5, 5, 3, '#e0f2fe').spark(24, 9, '#f97316'); })]) }],
    city_foundry: [{ label: 'Brass Foundry & Calibration Forge', src: () => art48([layer(a => { a.r(8, 20, 32, 20, '#991b1b').r(8, 17, 32, 4, '#475569').r(30, 6, 7, 15, '#57534e').r(14, 27, 12, 13, '#1c1917').e(20, 35, 5, 5, '#f97316').e(20, 36, 3, 3, '#facc15').r(29, 25, 7, 6, '#fde047').e(33, 4, 5, 3, '#94a3b8'); })]) }],
    city_theatre: [{ label: 'The Old Lecture Theatre', src: () => art48([layer(a => { a.r(8, 21, 32, 19, '#f1f5f9').e(24, 21, 16, 12, '#ca8a04').e(24, 15, 5, 5, '#fef08a').r(12, 25, 5, 8, '#475569').r(31, 25, 5, 8, '#475569').r(19, 28, 10, 12, '#7c2d12').r(10, 38, 28, 3, '#64748b'); })]) }],
    city_townhall: [{ label: 'Mayor\'s Boarded-Up Town Hall', src: () => art48([layer(a => { a.r(7, 18, 34, 22, '#d6d3d1').tri(24, 5, 19, 13, '#475569').e(24, 13, 4.5, 4.5, '#fef9c3').r(18, 27, 12, 13, '#44403c').line(17, 29, 31, 37, '#b45309', 3).line(17, 37, 31, 29, '#b45309', 3).r(11, 23, 5, 6, '#94a3b8').r(32, 23, 5, 6, '#94a3b8'); })]) }],
    city_telegraph: [{ label: 'Clockwork Post & Telegraph Office', src: () => art48([layer(a => { a.r(10, 20, 28, 20, '#fef08a').r(10, 16, 28, 5, '#0369a1').r(23, 5, 2, 12, '#64748b').e(24, 5, 3.5, 3.5, '#facc15').r(14, 24, 6, 6, '#38bdf8').r(28, 24, 6, 6, '#38bdf8').r(20, 30, 8, 10, '#1e3a8a').spark(18, 6, '#38bdf8').spark(30, 6, '#38bdf8'); })]) }],
    city_assay: [{ label: 'Guild Assay & Standards Office', src: () => art48([layer(a => { a.r(9, 19, 30, 21, '#e7e5e4').r(9, 15, 30, 5, '#7c3aed').r(18, 28, 12, 12, '#3b0764').r(12, 24, 4, 6, '#c4b5fd').r(32, 24, 4, 6, '#c4b5fd').r(23, 8, 2, 8, '#facc15').r(16, 10, 16, 2, '#facc15').e(17, 14, 3, 2, '#fde047').e(31, 14, 3, 2, '#fde047'); })]) }],
    hms_victoria_sponge: [{
      label: 'Pixel Art · H.M.S. Victoria Sponge (Docked Cake Ferry)',
      src: () => renderLayers(64, 48, [
        layer(a => {
          // Wooden rolling-pin bowsprit & stern rudder
          a.line(50, 24, 60, 20, '#b45309', 3).d('#78350f', [61, 19], [61, 20], [60, 19]);
          a.r(6, 30, 4, 8, '#78350f');
          // Golden Victoria-sponge cake boat hull (tapered pixel hull!)
          a.r(9, 24, 44, 15, '#f59e0b').cut([9, 36], [9, 37], [9, 38], [10, 37], [10, 38], [11, 38], [52, 36], [52, 37], [52, 38], [51, 37], [51, 38], [50, 38], [52, 35], [51, 36]);
          // Rich crimson strawberry jam + fluffy buttercream middle stripe!
          a.dr(10, 31, 41, 3, '#e11d48').dr(11, 34, 39, 2, '#fffbeb');
          // 3 gleaming brass portholes along the upper sponge hull
          a.dr(16, 27, 3, 3, '#18181b').d('#fde047', [17, 28]);
          a.dr(28, 27, 3, 3, '#18181b').d('#fde047', [29, 28]);
          a.dr(40, 27, 3, 3, '#18181b').d('#fde047', [41, 28]);
        }),
        layer(a => {
          // Fluffy white/cream piped icing deck topped with Professor Cake's exact rainbow sprinkles!
          a.r(8, 20, 46, 5, '#fffbeb').dr(9, 23, 44, 2, '#fef3c7');
          for (let sx = 9; sx <= 50; sx += 6) a.e(sx + 1, 24, 2.2, 1.8, '#fffbeb');
          a.d('#ef4444', [12, 21], [13, 21], [31, 22], [32, 22], [47, 21], [48, 21]);
          a.d('#38bdf8', [19, 22], [20, 22], [38, 21], [39, 21]);
          a.d('#f97316', [25, 21], [26, 21], [43, 22], [44, 22]);
          a.d('#22c55e', [15, 22], [35, 21]);
        }),
        layer(a => {
          // Cosy wooden wheelhouse cabin on the stern deck!
          a.r(14, 13, 13, 8, '#b45309').dr(13, 12, 15, 2, '#1e3a8a');
          a.dr(16, 15, 3, 3, '#38bdf8').dr(21, 15, 4, 3, '#fef08a');
        }),
        layer(a => {
          // Tall striped birthday-candle mast + billowing wafer/cream sail + bright flickering pixel flame!
          a.r(33, 7, 4, 14, '#fffbeb').dr(33, 9, 4, 2, '#ef4444').dr(33, 14, 4, 2, '#ef4444').dr(33, 19, 4, 1, '#ef4444');
          a.r(37, 9, 10, 10, '#fef3c7').cut([46, 9], [46, 10], [45, 9], [46, 18]).dr(38, 12, 7, 1, '#fde68a').dr(38, 16, 8, 1, '#fde68a');
          a.r(34, 3, 3, 4, '#f97316').d('#fef08a', [35, 4], [35, 5]).spark(35, 2, '#facc15');
        }),
        layer(a => {
          // Crisp white pixel water-foam wake lapping along the waterline
          a.dr(8, 40, 11, 2, '#e0f2fe').dr(23, 41, 16, 2, '#ffffff').dr(43, 40, 10, 2, '#e0f2fe');
        })
      ])
    }],
    /* 3 FRESH MONUMENTAL COMPOST GUILDHALL IDEAS (2-Hex-Wide / Towering 88x64 Pixel Art!) */
    gh_bio_log: [{
      label: 'Compost A · Great Hollow Oak Log-Hall (2-Hex Wide)',
      src: () => renderLayers(88, 64, [
        layer(a => {
          // Colossal horizontal mossy oak trunk spanning 2 hexes!
          a.r(8, 25, 72, 29, '#78350f').cut([8, 25], [9, 25], [8, 26], [79, 25], [78, 25], [79, 26], [8, 53], [79, 53]);
          a.e(10, 39.5, 6, 14, '#92400e').e(10, 39.5, 3.5, 9, '#b45309'); // hollow cut-log left cross-section rings!
          a.dr(18, 30, 56, 2, '#451a03').dr(20, 40, 52, 2, '#451a03').dr(18, 49, 58, 2, '#451a03'); // bark ridges
          // Cosy chimney poking out of a knot-hole + smoke puffs
          a.r(60, 11, 7, 15, '#57534e').dr(59, 10, 9, 3, '#78716c').spark(63, 7, '#e2e8f0').spark(66, 4, '#f8fafc');
        }),
        layer(a => {
          // Thick lush emerald moss carpet & leafy ferns blanketing the top of the giant log!
          a.r(14, 21, 62, 8, '#16a34a').e(24, 21, 10, 5, '#22c55e').e(45, 20, 12, 6, '#22c55e').e(67, 22, 9, 5, '#15803d');
          a.d('#86efac', [20, 20], [28, 22], [44, 19], [50, 21], [66, 21]);
          // Climbing vines draping down the bark
          a.line(22, 28, 20, 46, '#15803d', 2).line(68, 28, 70, 44, '#15803d', 2);
        }),
        layer(a => {
          // Hobbit-style round timber doorway + warm glowing conservatory windows carved straight into the log!
          a.e(44, 46, 8, 9, '#451a03').e(44, 46, 6, 7, '#b45309').dr(43, 41, 2, 11, '#78350f').d('#facc15', [47, 46]);
          a.r(24, 34, 9, 10, '#fef08a').dr(28, 34, 1, 10, '#78350f').dr(24, 39, 9, 1, '#78350f');
          a.r(55, 34, 10, 10, '#fef08a').dr(60, 34, 1, 10, '#78350f').dr(55, 39, 10, 1, '#78350f');
        }),
        layer(a => {
          // Bioluminescent shelf-mushrooms & glowing hanging lanterns along the log!
          a.e(17, 47, 6, 3.5, '#38bdf8').e(73, 45, 7, 4, '#a3e635').e(75, 36, 5, 3, '#38bdf8');
          a.e(35, 31, 4, 2.5, '#facc15').e(53, 31, 4, 2.5, '#facc15');
          a.spark(17, 45, '#67e8f9').spark(73, 43, '#bef264');
        })
      ])
    }],
    gh_bio_shroom: [{
      label: 'Compost B · Giant Glowing Toadstool Conservatory (Towering 2-Hex Canopy)',
      src: () => renderLayers(88, 64, [
        layer(a => {
          // Companion baby mushroom side-turrets flanking the giant conservatory!
          a.r(13, 44, 9, 13, '#fef3c7').e(17.5, 42, 11, 6, '#15803d').d('#86efac', [13, 40], [21, 41]);
          a.r(66, 44, 9, 13, '#fef3c7').e(70.5, 42, 11, 6, '#dc2626').d('#fef9c3', [67, 40], [74, 41]);
          // Wide sturdy two-storey cream mushroom stem turned into a glass conservatory!
          a.r(25, 31, 38, 27, '#fef3c7').dr(25, 53, 38, 5, '#78716c');
          a.r(28, 35, 11, 14, '#bae6fd').dr(33, 35, 1, 14, '#1e293b').dr(28, 42, 11, 1, '#1e293b').d('#22c55e', [30, 44], [36, 45], [31, 40]);
          a.r(49, 35, 11, 14, '#bae6fd').dr(54, 35, 1, 14, '#1e293b').dr(49, 42, 11, 1, '#1e293b').d('#22c55e', [51, 44], [57, 45], [52, 40]);
          a.e(44, 49, 6, 9, '#78350f').d('#facc15', [47, 49]);
        }),
        layer(a => {
          // Colossal domed fairytale toadstool canopy spanning almost 2 full hexes!
          a.e(44, 24, 38, 17, '#dc2626').cutR(4, 32, 80, 14);
          a.e(44, 32, 36, 5, '#fde68a'); // ribbed glowing mushroom gills underneath!
          // Bold luminous cream & emerald-glow spots across the giant cap!
          a.e(23, 21, 5, 4, '#fef9c3').e(37, 13, 6, 4.5, '#fef9c3').e(54, 15, 5.5, 4, '#fef9c3').e(66, 22, 5, 3.8, '#fef9c3').e(44, 24, 4.5, 3.5, '#fef9c3');
          a.d('#86efac', [14, 26], [73, 26]);
        }),
        layer(a => {
          // Glowing cyan-gold spore lanterns hanging beneath the mushroom cap rim!
          a.line(18, 34, 18, 38, '#78350f', 1).e(18, 40, 2.5, 2.5, '#fef08a').spark(18, 40, '#fde047');
          a.line(70, 34, 70, 38, '#78350f', 1).e(70, 40, 2.5, 2.5, '#fef08a').spark(70, 40, '#fde047');
          a.spark(44, 6, '#86efac');
        })
      ])
    }],
    gh_bio_rootdome: [{
      label: 'Compost C · Living Root-Cradle & Glass Bio-Dome (2-Hex Hybrid)',
      src: () => renderLayers(88, 64, [
        layer(a => {
          // Left hex: carved mossy hollow-log porch & compost kiln
          a.r(10, 31, 30, 24, '#78350f').e(25, 31, 16, 7, '#15803d').r(16, 42, 10, 13, '#451a03').r(29, 38, 7, 8, '#fef08a');
          a.r(13, 18, 5, 13, '#57534e').spark(15, 14, '#a3e635');
        }),
        layer(a => {
          // Right hex: tall sunlit iron-and-glass botanical bio-dome bursting with lush ferns!
          a.r(38, 30, 40, 25, '#bae6fd').e(58, 30, 20, 19, '#7dd3fc').cutR(36, 30, 44, 20);
          a.e(52, 31, 7, 7, '#16a34a').e(64, 29, 8, 8, '#22c55e').e(58, 22, 6, 6, '#4ade80');
          a.dr(38, 48, 40, 7, '#78716c');
          a.dr(58, 12, 1, 38, '#0f172a').dr(47, 17, 1, 33, '#0f172a').dr(69, 17, 1, 33, '#0f172a');
          a.dr(38, 31, 40, 1, '#0f172a');
        }),
        layer(a => {
          // Giant gnarled living roots arcing across BOTH hexes with pulsing lime mycelial veins!
          a.line(8, 56, 20, 45, '#573617', 4).line(34, 56, 44, 41, '#573617', 4).line(80, 56, 72, 40, '#573617', 4);
          a.d('#a3e635', [12, 53], [16, 49], [37, 52], [41, 46], [76, 51], [74, 45]);
          a.spark(58, 10, '#bef264');
        })
      ])
    }],
    /* 3 FRESH PINK-FLOYD NEWTONIANS' PRISM GUILDHALL IDEAS (Chunky Pixel Art + Fading Rainbow Beams!) */
    gh_phys_floyd: [{
      label: 'Newtonians A · Great Dark-Side Crystal Prism (Classic Pink Floyd)',
      src: () => renderLayers(72, 64, [
        layer(a => {
          // Carved obsidian-stone terraced plinth with brass observatory arch!
          a.r(10, 49, 52, 10, '#334155').dr(12, 47, 48, 3, '#64748b');
          a.r(30, 49, 12, 10, '#0f172a').dr(31, 50, 10, 8, '#facc15').dr(33, 52, 6, 7, '#1e293b');
        }),
        layer(a => {
          // Monumental dark-obsidian & faceted ice-crystal triangular prism building!
          a.tri(36, 7, 42, 26, '#1e293b');
          a.tri(36, 11, 36, 22, '#38bdf8');
          a.tri(36, 15, 31, 18, '#0f172a');
          // Glowing internal white-to-rainbow crystal refraction band inside the prism!
          a.line(23, 31, 46, 25, '#ffffff', 3);
          a.line(25, 33, 48, 28, '#fef08a', 2);
          a.line(27, 35, 50, 32, '#38bdf8', 2);
          // Crisp sparkling crystal facet edge highlight on left face
          a.line(36, 9, 14, 46, '#e0f2fe', 2);
          a.spark(36, 5, '#ffffff');
        })
      ])
    }],
    gh_phys_cathedral: [{
      label: 'Newtonians B · Twin-Spire Prism Observatory (2-Hex Wide)',
      src: () => renderLayers(88, 64, [
        layer(a => {
          // Twin copper-domed observatory & pendulum side-towers flanking the central prism!
          a.r(10, 26, 16, 30, '#cbd5e1').e(18, 26, 8, 8, '#b45309').r(14, 34, 8, 8, '#38bdf8').r(15, 47, 6, 9, '#1e293b');
          a.r(62, 26, 16, 30, '#cbd5e1').e(70, 26, 8, 8, '#b45309').r(66, 34, 8, 8, '#fef08a').r(67, 47, 6, 9, '#1e293b');
          a.r(10, 52, 68, 6, '#475569');
        }),
        layer(a => {
          // Central towering faceted crystal-glass pyramid hall!
          a.tri(44, 6, 47, 25, '#e0f2fe');
          a.tri(44, 10, 42, 21, '#7dd3fc');
          a.tri(44, 15, 36, 15, '#1d4ed8');
          a.line(44, 8, 24, 50, '#ffffff', 2).line(44, 8, 44, 50, '#bae6fd', 1);
          a.r(38, 41, 12, 13, '#facc15').dr(40, 43, 8, 11, '#0f172a');
          a.spark(44, 4, '#fef08a');
        })
      ])
    }],
    gh_phys_floating: [{
      label: 'Newtonians C · Levitating Prism Citadel (Zero-Gravity Hover)',
      src: () => renderLayers(72, 64, [
        layer(a => {
          // Ancient circular stone Newton's-cradle plinth with glowing zero-gravity ring!
          a.e(36, 54, 24, 7, '#475569').e(36, 52, 20, 5, '#94a3b8').e(36, 52, 13, 3, '#38bdf8');
          a.e(20, 50, 3, 3, '#facc15').e(52, 50, 3, 3, '#facc15');
        }),
        layer(a => {
          // Hovering giant diamond-crystal prism floating high above the plinth!
          a.tri(36, 5, 28, 21, '#e0f2fe');
          a.tri(36, 9, 23, 17, '#38bdf8');
          a.tri(36, 13, 18, 12, '#312e81');
          // Inverted lower crystal pyramid tip floating above the cyan ring
          for (let dy = 0; dy < 10; dy++) {
            const hw = Math.round(((9 - dy) / 9) * 19);
            for (let dx = -hw; dx <= hw; dx++) a.f('#0284c7', [36 + dx, 33 + dy]);
          }
          a.line(24, 25, 48, 21, '#ffffff', 2).line(26, 28, 49, 25, '#facc15', 2);
          a.line(36, 7, 18, 31, '#ffffff', 2);
          a.spark(36, 3, '#ffffff').spark(36, 46, '#67e8f9');
        })
      ])
    }]
  };

  const XPAL = {
    K:'#1b1b1f', W:'#ffffff', Z:'#e2e8f0', S:'#94a3b8', U:'#475569',
    B:'#92400e', b:'#1d4ed8', O:'#f97316', Y:'#facc15', G:'#22c55e',
    g:'#15803d', L:'#84cc16', h:'#bef264', R:'#dc2626', P:'#7c3aed',
    V:'#c084fc', C:'#38bdf8', c:'#bae6fd',
    I:'#f9a8d4', H:'#2dd4bf', F:'#fbbf24', e:'#fff6e3', J:'#f5b840', X:'#d4902a', p:'#f472b6',
    r:'#9f1239', l:'#fb7185', q:'#4c1d95', d:'#1e293b', t:'#14b8a6', m:'#ec4899', k:'#38bdf8',
    v:'#a855f7', n:'#451a03', Q:'#fde68a'
  };
  const MINI = {
    cls_pendulum:['..KKKKKKKKKKKK..','..KBBBBBBBBBBK..','..KKKKKKKKKKKK..','.......KK.......','.......KK.......','.......KK.......','.......KK.......','......KKKK......','....KKJJJJKK....','...KJJYYYYJJK...','...KJYYWWYYJK...','...KJJYYYYJJK...','....KKJJJJKK....','......KKKK......','................','................'],
    cls_ponddip:['..........KKKK..','.........KccCCK.','........KcWWWWcK','.......KcWCCWWcK','.......KcCWWCCcK','......KKcCCCCcK.','.....KBBKKKKKK..','....KBBK........','...KBBK.........','..KBBK..........','.KBBK...........','KBBK............','KKK.............','................','................','................'],
    cls_compost:['......KKKK......','.....KGGGGK.....','....KGLLLLGK....','.....KGGGGK.....','......KggK......','....KKKggKKK....','...KBBBBBBBBK...','..KBBnnBBnnBBK..','.KBBBBBBBBBBBBK.','.KBnnBBLLBBnnBK.','.KBBBBBBBBBBBBK.','..KKKKKKKKKKKK..','................','................','................','................'],
    cls_juggler:['..KKKK....KKKK..','..KCCK....KPPK..','..KCCK....KPPK..','.KCWWCK..KPVVPK.','.KCCCCK..KPPPPK.','..KKKK....KKKK..','......KKKK......','......KLLK......','......KLLK......','.....KLWWLK.....','.....KLLLLK.....','......KKKK......','................','................','................','................'],
    cls_spring:['.....KKKKKK.....','....KSSSSSSK....','.....KKKKKK.....','....KSSSSSSK....','.....KKKKKK.....','....KSSSSSSK....','.....KKKKKK.....','....KSSSSSSK....','.....KKKKKK.....','....KSSSSSSK....','.....KKKKKK.....','................','................','................','................','................'],
    cls_litmus:['....KKKKKKKK....','...KRRRRRRRRK...','...KRRRRRRRRK...','...KRRRRRRRRK...','...KPPPPPPPPK...','...KPPPPPPPPK...','...KbbbbbbbbK...','...KbbbbbbbbK...','...KbbbbbbbbK...','...KbbbbbbbbK...','....KKKKKKKK....','................','................','................','................','................'],
    cls_barista:['......CC..CC....','.....C..CC..C...','...KKKKKKKKKK...','..KWWWWWWWWWWKK.','..KWWBBBBBBWWKWK','..KWWBBBBBBWWKWK','..KWWWWWWWWWWKK.','...KWWWWWWWWK...','....KKKKKKKK....','..KKKKKKKKKKKK..','..KSSSSSSSSSSK..','...KKKKKKKKKK...','................','................','................','................'],
    cls_protractor:['................','.....KKKKKK.....','...KKccccccKK...','..KccWWKKWWccK..','.KcWWccKKccWWcK.','.KcWccccccccWcK.','KcWccKKKKKKccWcK','KcWccK....KccWcK','KccccK....KccccK','KKKKKKKKKKKKKKKK','KccKccKccKccKccK','KKKKKKKKKKKKKKKK','................','................','................','................'],
    cls_enzyme:['....KKKKKKKK....','..KKGGGGGGGGKK..','.KGGLLLLLLLLGGK.','KGGLLGGGGGGLLGGK','KGGLGGKKKKGGLGGK','KGGLGK....KGLGGK','KGGLGK....KGLGGK','KGGLGGKKKKGGLGGK','.KGGLLLLLLLLGGK.','..KKGGGGGGGGKK..','....KKKKKKKK....','................','................','................','................','................'],
    cls_symbiont:['..KKKK....KKKK..','.KGGGGK..KRRRRK.','KGLLGGKKKKRRWWRK','KGGGGGK..KRRRRRK','.KKKKK....KKKKK.','....KKggggKK....','...KggGGGGggK...','..KggGLLLLGggK..','...KggGGGGggK...','....KKKKKKKK....','................','................','................','................','................','................'],
    cls_prism:['......KKKK......','.....KCCCCK.....','....KCWWWWCK....','...KCWCCCCWCKRRR','..KCWCCCCCCWCKYY','.KCWCCCCCCCCWCGG','KCCCCCCCCCCCCWbb','KKKKKKKKKKKKKKKK','................','................','................','................','................','................','................','................'],
    cls_exo:['......KK........','.....KRRK.......','....KROORK......','...KROYYORK.....','..KROYWWYORK....','..KROYYYYORK....','...KROOOORK.....','....KRRRRK......','..KKKKKKKKKK....','.KccWWccWWccK...','..KccccccccK....','...KKKKKKKK.....','................','................','................','................'],
    cls_candidate:['....KKKKKKKK....','...KWWWWWWWWK...','...KWWKKKKWWK...','...KWWKWWKWWK...','...KWWKKKKWWK...','...KWWWWWWWWK...','...KWWKKKKWWK...','...KWWWWWWWWK...','...KWWppppWWK...','...KWWWWWWWWK...','....KKKKKKKK....','................','................','................','................','................'],
    bio_benedict:['.....KKKKKK.....','.....KWWWWK.....','......KCCK......','......KCCK......','.....KCWWCK.....','....KcWWWWcK....','...KcOFFFFOcK...','..KcOORRRROOcK..','..KcORRRRRROcK..','..KcORRRRRROcK..','...KKKKKKKKKK...','................','................','................','................','................'],
    bio_protein:['..KKKK....KKKK..','.KRRRRK..KbbbbK.','.KRWWRKKKKbWWbK.','..KKKKYYYYKKKK..','.....KYWWYK.....','.....KYYYYK.....','..KKKKGGGGKKKK..','.KPPPPKGWGKOOOK.','.KPWWPKGGGKOWOK.','..KKKK.KKK.KKK..','................','................','................','................','................','................'],
    bio_lunchbox:['.....KKKKKK.....','....KRRRRRRK....','..KKKKKKKKKKKK..','.KRRRRRRRRRRRRK.','.KRWWWWWWWWWWWRK','.KRWGGWYYWbbWWRK','.KRWGGWYYWbbWWRK','.KRWWWWWWWWWWWRK','.KRRRRRRRRRRRRK.','..KKKKKKKKKKKK..','................','................','................','................','................','................'],
    pc_star:['.......KK.......','......KYYK......','.....KYYYYK.....','.KKKKYYWWYYKKKK.','KYYYYYYYYYYYYYYK','.KYYYYYYYYYYYYK.','..KYYYYYYYYYYK..','...KYYYYYYYYK...','..KYYYYKKYYYYK..','..KYYKK..KKYYK..','..KKK......KKK..','................','................','................','................','................'],
    pc_rubber:['................','....KKKKKKKK....','...KppppppppK...','..KppWWWWWWppK..','..KppppppppppK..','..KbbbbbbbbbbK..','..KbbWWWWWWbbK..','..KbbbbbbbbbbK..','...KKKKKKKKKK...','................','................','................','................','................','................','................'],
    pc_pencil:['...........KKK..','..........KppPK.','.........KSSKppK','........KYYKSSK.','.......KYYKYYK..','......KYYKYYK...','.....KYYKYYK....','....KYYKYYK.....','...KYYKYYK......','..KeeKYYK.......','.KdeeeKK........','.KKK............','................','................','................','................'],
    pc_ruler:['.KKKKKKKKKKKKKK.','KLLLLLLLLLLLLLLK','KLKLLKLLKLLKLLKK','KLhhhhhhLLLLLLLK','KLLLLLLLLLLLLLLK','.KKKKKKKKKKKKKK.','................','................','................','................','................','................','................','................','................','................'],
    pc_highlighter:['.....KKKKKK.....','....KYYYYYYK....','....KYYYYYYK....','...KKKKKKKKKK...','...KYYYYYYYYK...','...KYYWWWWYYK...','...KYYYYYYYYK...','...KYYYYYYYYK...','...KYYYYYYYYK...','...KKKKKKKKKK...','....KddddddK....','....KKKKKKKK....','................','................','................','................'],
    pc_tippex:['......KKKK......','.....KRRRRK.....','.....KRRRRK.....','....KKKKKKKK....','...KWWWWWWWWK...','...KWWbbbbWWK...','...KWWbWWbWWK...','...KWWbbbbWWK...','...KWWWWWWWWK...','...KKKKKKKKKK...','................','................','................','................','................','................'],
    pc_lid:['.....KKKKKK.....','....KbbbbbbK....','....KbWWWWbK....','....KbbbbbbKK...','....KbbbbbbKbK..','....KbbbbbbKbK..','....KbbbbbbKbK..','....KbbbbbbKK...','....KKKKKKKK....','................','................','................','................','................','................','................'],
    pc_glue:['.....KKKKKK.....','....KYYYYYYK....','....KKKKKKKK....','...KWWWWWWWWK...','...KWWPPPPWWK...','...KWWPWWPWWK...','...KWWPPPPWWK...','...KWWWWWWWWK...','...KKKKKKKKKK...','....KRRRRRRK....','....KKKKKKKK....','................','................','................','................','................'],
    windmill24:['....KK............KK....','...KYYK..........KYYK...','....KYYK........KYYK....','.....KYYK..KK..KYYK.....','......KYYKKJJKKYYK......','.......KKJJYYJJKK.......','........KJYYYYJK........','.......KKJJYYJJKK.......','......KYYKKJJKKYYK......','.....KYYK.KBBK.KYYK.....','....KYYK..KBBK..KYYK....','...KYYK..KBBBBK..KYYK...','....KK...KBBBBK...KK....','........KBBYYBBK........','.......KBBYYYYBBK.......','.......KBBBBBBBBK.......','......KBBBKddKBBBK......','......KBBBKddKBBBK......','.....KKKKKKddKKKKKK.....','......KKKKKKKKKKKK......'],
    pigeonpost24:['.........KKKKKK.........','........KSSSSSSK........','.......KSSWKFFWK........','........KSSSSSK.........','......KKKKKKKKKKKK......','.....KBBBBBBBBBBBBK.....','....KBBnnBBBBBBnnBBK....','...KKKKKKKKKKKKKKKKKK...','....KBBBKKKKKKKKBBBK....','....KBBBKddddddKBBBK....','....KBBBKdKKKKdKBBBK....','....KBBBKddddddKBBBK....','....KKKKKKKKKKKKKKKK....','.........KBBBBK.........','.........KBBBBK.........','.........KBBBBK.........','........KKBBBBKK........','.......KUUUUUUUUK.......','......KKKKKKKKKKKK......','........................'],
    sc_cu_blue:['.....KK.....','....KkkK....','...KkWWkK...','..KkkCCkkK..','.KbbkCCkbbK.','KbbkkCCkkbbK','KbbbbbbbbbbK','.KKKKKKKKKK.','............','............','............','............'],
    sc_cu_white:['............','............','....KKKK....','..KKZZZZKK..','.KZZWWWWZZK.','KZZWWZZWWZZK','KZZZZZZZZZZK','.KKKKKKKKKK.','............','............','............','............'],
    sc_sparkbush:['..C......C..','.C.KKKKKK.C.','..KVVVVVVK..','.KVVWWWWVVK.','KVVVCCCCVVVK','.KVVVVVVVVK.','..KKKKKKKK..','....KBBK....','....KKKK....','............','............','............'],
    sc_floatapple:['..KK....KK..','.KRRK..KRRK.','..KK....KK..','....KKKK....','..KKGGGGKK..','.KGGGGGGGGK.','..KKggggKK..','....KBBK....','....KBBK....','...KKKKKK...','............','............'],
    sc_magpole:['..KKKKKKKK..','.KRRRRRRRRK.','.KRWWWWWWWRK','.KRRRRRRRRK.','.KbbbbbbbbK.','.KbWWWWWWbK.','.KbbbbbbbbK.','..KKKKKKKK..','....KSSK....','....KSSK....','...KKKKKK...','............'],
    sc_tuning:['..KK....KK..','.KSSK..KSSK.','.KSSK..KSSK.','.KSSK..KSSK.','.KSSKKKKSSK.','..KKKKKKKK..','....KSSK....','....KSSK....','....KSSK....','...KKKKKK...','............','............'],
    sc_fountain:['....KKKK....','..KKCCCCKK..','.KCCWWWWCCK.','KCCWWCCWWCCK','.KKKKKKKKKK.','..KSSSSSSK..','.KSSWWWWSSK.','KSSSSSSSSSSK','.KKKKKKKKKK.','............','............','............'],
    sc_dryice:['...C....C...','..C..KK..C..','....KWWK....','..KKWWWWKK..','.KWWccccWWK.','KWWccccccWWK','KccccccccccK','.KKKKKKKKKK.','............','............','............','............'],
    sc_alkali:['...C....C.......','....KKKK....C...','..KKWWWWKK......','.KWWPVVVWWK.....','KWWVVWWVVWWK....','KbbVVVVVVbbK....','KbbbbbbbbbbK....','.KKKKKKKKKK.....','................','................','................','................'],
    tree_o:['....KKKK....','..KKGGGGKK..','.KGGLLLLGGK.','KGGLGGGGGGGK','.KGGGGGGGGK.','KGGLLLLGGGGK','KGGGGGGGGggK','.KKggggggKK.','....KBBK....','....KBBK....','...KKKKKK...','............'],
    fg_oats:['.....KK.....','....KYYK....','...KYWWYK...','..KYYKKYYK..','...KYYYYK...','..KYYKKYYK..','...KYYYYK...','....KJJ.....','....KJJ.....','....KKKK....','............','............'],
    fg_berries:['....KKKK....','...KGGGGK...','..KKKKKKKK..','.KPPKPPKPPK.','KPWPKPWPKPWK','KPPPKPPPKPPK','.KPPKPPKPPK.','..KKKKKKKK..','............','............','............','............'],
    fg_kelp:['...KK..KK...','..KGGKKGGK..','..KGLKKGLK..','...KGGKGGK..','..KGGKKGGK..','..KggKKggK..','...KggKggK..','..KKKKKKKK..','............','............','............','............'],
    fg_chickpea:['............','...KKKKKK...','..KQQQQQQK..','.KQWWQQQQQK.','KQQQQQQQQQQK','KQQQQJJQQQQK','.KQQJJJJQQK.','..KKKKKKKK..','............','............','............','............'],
    rg_benedict:['....KKKK....','....KCCK....','....KCCK....','...KCWWCK...','..KcOORRcK..','..KcORRRcK..','..KcORRRcK..','...KKKKKK...','............','............','............','............'],
    rg_iodine:['....KKKK....','....KBBK....','....KBBK....','...KBJJBK...','..KddbbddK..','..KddbbddK..','..KddddddK..','...KKKKKK...','............','............','............','............'],
    rg_biuret:['....KKKK....','....KCCK....','....KCCK....','...KCVVCK...','..KcPVVPcK..','..KcPPPPcK..','..KcPPPPcK..','...KKKKKK...','............','............','............','............'],
    rg_ethanol:['....KKKK....','....KCCK....','....KCCK....','...KcWWcK...','..KcWWWWcK..','..KcWZZWcK..','..KcWWWWcK..','...KKKKKK...','............','............','............','............'],
    pet_tardigrade:['................','....KKKKKKKK....','..KKLLLLLLLLKK..','.KLLhhhhhhhhLLK.','KLLhGGGGGGGGhLLK','KLhGGKGGGGKGGhLK','KLhGGGGKKGGGGhLK','KLLGGGGGGGGGGLLK','.KKKKKKKKKKKKKK.','.KLLK.KLLK.KLLK.','.KKKK.KKKK.KKKK.','................'],
    pet_cat:['..KK........KK..','.KddK......KCCK.','.KdddKKKKKKCCCk.','.KddddddddCCCCK.','KddWWKddddKCWWCK','KddWKKddddKKCWCK','KddddddKKddCCCCK','.KddddddddCCCCK.','..KKKKddddCCCCK.','...KdddddddCCCK.','...KdddddddCCKK.','...KddK..KCCK.CK','...KKKK..KKKK..K'],
    pet_axolotl:['.KK..........KK.','KmmK.KKKKKK.KmmK','.KmmKIIIIIIKmmK.','KmmKIIIIIIIIKmmK','.KKIIKIIIIKIIKK.','..KIIIIIIIIIIK..','..KIIIIppIIIIK..','...KKKKKKKKKK...','....KIIIIIIK....','...KIKIIIIKIK...','...KK.KKKK.KK...','......KIIK......','.......KK.......'],
    pet_dragonling:['..K..........K..','.KrK..KKKK..KrK.','KlrrKKRRRRKKrrlK','KlRRKRWWRWWRRRlK','.KKKRWKRRKWRKKK.','...KRRRRRRRRK...','...KRYYYYYYRK...','....KYYYYYYK....','....KRK..KRK....','....KKK..KKK....'],
    pet_petri:['................','....KKKKKKKK....','..KKcCCCCCCcKK..','.KcCCGGGGGGCCcK.','KcCGGLLLLLLGGCcK','KcCGLKGGGGKGLCcK','KcCGGGGKKGGGGCcK','.KcCCGGGGGGCCcK.','..KKcCCCCCCcKK..','....KKKKKKKK....','................','................'],
    pet_kg:['.....KKKKKK.....','....KSSSSSSK....','.....KSSSSK.....','...KKKKKKKKKK...','..KSSSSSSSSSSK..','..KSSWWSSWWSSK..','..KSSWKSSKWSSK..','..KSSSSSSSSSSK..','..KSSKKKKKKSSK..','..KSSSSSSSSSSK..','...KKKKKKKKKK...','................'],
    pet_potassium:['....P....Y......','.......KK...P...','......KCCK......','....KKCCCCKK....','...KCCWWWWCCK...','..KCCWCCCCWCCK..','.KCCCWKCCKWCCCK.','.KCCCKCCCCKCCCK.','.KCCCCKKKKCCCCK.','..KbbCCCCCCbbK..','...KbbbbbbbbK...','....KKKKKKKK....','................','................'],
    pet_saltcrystal:['......KKKK......','....KKWWWWKK....','...KWWccccWWK...','..KWccWWWWccWK..','..KWcWKWWKWcWK..','..KWccWWWWccWK..','..KWWccKKccWWK..','...KWWccccWWK...','....KKWWWWKK....','......KKKK......','................','................'],
    pet_albinoaxolotl:['.....K.KK.K.....','....KYKYYKYK....','..KKKYYYYYYKKK..','.KmmKWWWWWWKmmK.','KmmKWWWWWWWWKmmK','KmmKWWpWWpWWKmmK','.KKWWWKWWKWWWKK.','..KWWWWppWWWWK..','...KKKKKKKKKK...','....KWWWWWWK....','...KWKWWWWKWK...','...KK.KKKK.KK...','......KWWK......','.......KK.......'],
    pet_teslacoil:['..C...KKKK...C..','.....KWWWWK.....','..K.KWCCCCWK.K..','...KWWCKKCWWK...','..C.KWWCCWWK.C..','.....KCCCCK.....','....KKKKKKKK....','.....KYYYYK.....','.....KPPPPK.....','.....KYYYYK.....','....KPPPPPPK....','...KKKKKKKKKK...','...KSSSSSSSSK...','....KKKKKKKK....'],
    sc_event:['....KKKKKKKK....','..KKYYYYYYYYKK..','.KYYWWWWWWWWYYK.','.KYWWKKKKKKWWYK.','.KYWWKYYYYKWWYK.','.KYWWWWWWYKWWYK.','.KYWWWWWYYKWWYK.','.KYWWWWKWWKWWYK.','.KYWWWWWWWWWWYK.','.KYYWWWKWWWWYYK.','..KKYYYYYYYYKK..','....KKKKKKKK....'],
    sc_hedge:['................','...KKKKKKKKKK...','..KggggGGGGggK..','.KgGLLGGGGGGggK.','.KGGGGGGGGGGggK.','.KggGGGGGGGGggK.','..KKKKKKKKKKKK..','....KBBBBBBK....','....KKKKKKKK....','................','................','................'],
    sc_civic:['.....KKKKKK.....','...KKbbbbbbKK...','..KbbCCCCCCbbK..','.KKKKKKKKKKKKKK.','.KZZZZZZZZZZZZK.','.KZCCZWWWWZCCZK.','.KZCCZWWWWZCCZK.','.KZZZZKBBKZZZZK.','.KZZZZKBBKZZZZK.','.KKKKKKKKKKKKKK.','................','................'],
    sc_stall:['................','..KKKKKKKKKKKK..','.KRRWWbbWWbbRRK.','.KRRWWbbWWbbRRK.','.KKKKKKKKKKKKKK.','..KBB......BBK..','..KBBKYYYYKBBK..','..KBBKGGGGKBBK..','..KBBBBBBBBBBK..','..KKKKKKKKKKKK..','................','................'],
    sc_lamp:['......KKKK......','.....KYYYYK.....','.....KYWWYK.....','.....KYYYYK.....','......KKKK......','.......KK.......','.......KK.......','.......KK.......','......KSSK......','.....KSSSSK.....','.....KKKKKK.....','................'],
    sc_fern:['....KK....KK....','...KGK...KGK....','..KGLGK.KGLGK...','.KGLLGGKGLLGGK..','..KGGGGGGGGGgK..','...KKGGgGGGKK...','.....KgGGgK.....','......KggK......','......KKKK......','................','................','................'],
    sc_orchid:['.....KK..KK.....','....KmmKKmmK....','...KmmIWWImmK...','....KmmYYmmK....','.....KKmmKK.....','.......KgK......','.....KKgGgKK....','....KGGgggGGK...','.....KKKKKKK....','................','................','................'],
    sc_wheat:['...KK....KK.....','..KYYK..KYYK....','..KJJKK.KJJKK...','.KYYKYYKYYKYYK..','..KJJKKJJKKJJK..','...KYYKYYKYYK...','....KJJKKJJK....','.....KBBBBK.....','.....KKKKKK.....','................','................','................'],
    sc_desk:['................','..KKKKKKKKKKKK..','.KBBBBBBBBBBBBK.','.KBJJJJJJJJJJBK.','.KKKKKKKKKKKKKK.','...KBB....BBK...','...KBB....BBK...','...KBB....BBK...','...KKK....KKK...','................','................','................'],
    sc_terrapot:['................','..KKKKKKKKKKKK..','.KOOOOOOOOOOOOK.','..KOOrrrrrrOOK..','..KOrrrrrrrrOK..','...KrrrrrrrrK...','...KKKKKKKKKK...','................','................','................','................','................'],
    sc_dungeon:['...KKKKKKKKKK...','..KSSSSSSSSSSK..','.KSSUUUUUUUUSSK.','.KSUKKKKKKKKUSK.','.KSUKddddddKUSK.','.KSUKdKKKKdKUSK.','.KSUKdKYYKdKUSK.','.KSUKdKKKKdKUSK.','.KSUKddddddKUSK.','.KSSUUUUUUUUSSK.','..KKKKKKKKKKKK..','................'],
    sc_gate:['....KKKKKKKK....','...KRRRRRRRRK...','..KRKWWWWWWKRK..','..KRKWKKKKWKRK..','..KKKKKKKKKKKK..','.KOOOOOOOOOOOOK.','.KOOYYYYYYYYOOK.','.KOOYYKKKKYYOOK.','.KOOYYKYYKYYOOK.','.KOOYYYYYYYYOOK.','..KKKKKKKKKKKK..','................'],
    sc_chest:['................','..KKKKKKKKKKKK..','.KBBBBBBBBBBBBK.','.KBYYYYYYYYYYBK.','.KBBBBKKKKBBBBK.','.KBBBBKYYKBBBBK.','.KBBBBKKKKBBBBK.','.KBBBBBBBBBBBBK.','..KKKKKKKKKKKK..','................','................','................']
  };
  const miniCache = {}, resCache = {};
  function mini(key) {
    if (miniCache[key]) return miniCache[key];
    const grid = MINI[key]; if (!grid) return '';
    const h = grid.length, w = Math.max(...grid.map(r => r.length));
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const cx = cv.getContext('2d');
    grid.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const ch = row[x]; if (ch === '.' || ch === ' ') continue; cx.fillStyle = XPAL[ch] || '#ff00ff'; cx.fillRect(x, y, 1, 1); } });
    return (miniCache[key] = cv.toDataURL());
  }

  function resolve(group, key) {
    const ck = group + ':' + key;
    if (resCache[ck]) return resCache[ck];
    const bank = group === 'npc' ? NPCS : group === 'boss' ? BOSSES : WORLD;
    return (resCache[ck] = (bank[key] || []).map(v => ({ label: v.label, src: v.src() })));
  }

  const BOSS_MAP = { mito:'boss_mito', stoma:'boss_stoma', fluffington:'boss_fluffington', timer90:'boss_timer90', mayor:'late_mayor', compass:'boss_compass', pentahydrate:'pentahydrate', perpetual:'perpetual_golem', halides:'boss_halides', reverb:'boss_reverb' };
  const DEN_MAP = {
    bee:'den_bee', celery:'den_celery', plasmid:'den_plasmid', fern:'den_fern', lithium:'den_lithium', penny:'den_penny', badger:'den_badger', cardigan:'den_cardigan', protractor:'den_protractor', margin:'den_margin',
    lilypad:'lilypad_thing', denatured:'denatured_protein', amoeba:'new_amoeba', raisin:'mob_raisin', catalyst:'new_catalyst', chameleon:'new_chameleon', bunsen:'mob_bunsen', sloth:'mob_sloth', shadow:'stray_shadow', aether:'aether_ghost', echobat:'new_echobat', friction:'new_friction'
  };
  const DUN_MAP = { seedvault:'dun_seedvault', terracotta:'dun_terracotta', overdue:'dun_overdue', resit:'dun_resit', obsidian:'dun_obsidian', faultline:'dun_faultline', pneumatic:'dun_pneumatic' };
  const ODD_MAP = { bench:'odd_bench', coatrack:'odd_coatrack', signpost:'odd_signpost', picnic:'odd_picnic', cart:'odd_cart', echo:'odd_echo', mendel:'sea_sailboat' };
  const GATE_MAP = { G1W:'gate_bridge_post', G1E:'gate_ancient_arch', G3:'gate_bramble', G4:'gate_sluice', G5:'gate_mist', G6:'gate_rockfall', G7:'gate_switchback', G8:'gate_turnstile' };
  function poiSprite(p) {
    if (!p) return null;
    if (p.boss && BOSS_MAP[p.boss]) { const a = resolve('boss', BOSS_MAP[p.boss]); if (a[0]) return { src: a[0].src, sz: 44 }; }
    if (p.den && DEN_MAP[p.den]) { const a = resolve('boss', DEN_MAP[p.den]); if (a[0]) return { src: a[0].src, sz: 34 }; }
    if (p.hubTab === 'guilds') { const a = resolve('world', 'town_chapter_houses'); if (a[0]) return { src: a[0].src, sz: 46 }; }
    if (p.hubTab === 'pigeon') return { src: mini('pigeonpost24'), sz: 34 };
    if (p.firstlab) { const a = resolve('npc', 'marv42'); if (a[0]) return { src: a[0].src, sz: 36 }; }
    if (p.spring) return { src: mini('sc_fountain'), sz: 34 };
    if (p.guildhall) { const a = resolve('world', p.guildhall); if (a[0]) return { src: a[0].src, sz: 46 }; }
    if (p.shop === 'sal') { const a = resolve('world', 'lm_lighthouse'); if (a[0]) return { src: a[0].src, sz: 42 }; }
    if (p.shop === 'tock') return { src: mini('windmill24'), sz: 40 };
    if (p.shop === 'kiln') { const a = resolve('world', 'gh_chem_new'); if (a[0]) return { src: a[0].src, sz: 46 }; }
    if (p.shop === 'distilla') { const a = resolve('npc', 'distilla_chem'); if (a[0]) return { src: a[0].src, sz: 38 }; }
    if (p.shop === 'bookdrop') { const a = resolve('world', 'lm_bookdrop'); if (a[0]) return { src: a[0].src, sz: 32 }; }
    if (p.shop === 'barge') { const a = resolve('world', 'hms_victoria_sponge'); if (a[0]) return { src: a[0].src, sz: 42 }; }
    if (p.landmark) { const a = resolve('world', p.landmark); if (a[0]) return { src: a[0].src, sz: 40 }; }
    if (p.npcSprite) { const a = resolve('npc', p.npcSprite); if (a[0]) return { src: a[0].src, sz: 38 }; }
    if (p.cakelab && typeof ADV !== 'undefined' && ADV.ICONS && ADV.ICONS.home && ADV.icon) return { src: ADV.icon('home'), sz: 40 };
    if (p.dun && DUN_MAP[p.dun]) { const a = resolve('world', DUN_MAP[p.dun]); if (a[0]) return { src: a[0].src, sz: 36 }; }
    if (p.odd && ODD_MAP[p.odd]) { const a = resolve('world', ODD_MAP[p.odd]); if (a[0]) return { src: a[0].src, sz: 32 }; }
    if (p.cityGate) {
      const gm = { west: 'gate_bramble', north: 'gate_turnstile', east: 'gate_switchback', south: 'gate_mist' };
      const a = resolve('world', gm[p.cityGate] || 'gate_turnstile'); if (a[0]) return { src: a[0].src, sz: 34 };
    }
    if (p.vance) { const a = resolve('npc', 'lord_rote'); if (a[0]) return { src: a[0].src, sz: 40 }; }
    if (p.gogglesQuest) { const a = resolve('boss', 'new_gogglesmob'); if (a[0]) return { src: a[0].src, sz: 34 }; }
    if (p.cakeLabCity) return { src: '/img/mascot/professor-worried-pixel.png?v=20261215', sz: 38 };
    if (p.cove) return { src: mini('sc_chest'), sz: 28 };
    return null;
  }
  function gateSprite(gid) {
    const k = GATE_MAP[gid];
    if (!k) return '';
    const a = resolve('world', k);
    return a[0] ? a[0].src : '';
  }
  function roamerSprite(id) {
    const k = id === 'kevin' ? 'kevin_electron' : id === 'pipette' ? 'chem_salty' : 'lost_examiner';
    const a = resolve('npc', k);
    return a[0] ? a[0].src : '';
  }
  function steedSprite(id) {
    if (!id) return '';
    const a = resolve('world', 'steed_' + id);
    return a[0] ? a[0].src : '';
  }
  function familiarSprite(id) {
    if (!id) return '';
    return mini('pet_' + id) || '';
  }
  function charmSprite(id) {
    if (!id) return '';
    return mini('pc_' + id) || '';
  }

  /* ==================== PIXEL-COMPOSITED STEED RIDING ENGINE (56×56 TRUE DEPTH LAYERS) ====================
     Solves the "cardboard cutout glued behind a vehicle" look with true 3-layer compositing:
     [1. Steed Back Layer] -> [2. Cropped/Seated OR True Side-Profile Rider] -> [3. Steed Front Occlusion Layer]! */
  function paintOnto(ctx, layers, w = 56, h = 56, ox = 0, oy = 0) {
    for (const L of layers) {
      if (!L) continue;
      const has = (x, y) => L.fill.has(x + ',' + y);
      const put = (x, y, c) => {
        const px = x + ox, py = y + oy;
        if (px < 0 || py < 0 || px >= w || py >= h) return;
        ctx.fillStyle = c; ctx.fillRect(px, py, 1, 1);
      };
      const out = new Set();
      for (const k of L.fill.keys()) {
        const [x, y] = k.split(',').map(Number);
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { if (!has(x + a, y + b)) out.add((x + a) + ',' + (y + b)); });
      }
      out.forEach(k => { const [x, y] = k.split(',').map(Number); put(x, y, INKC); });
      for (const [k, c] of L.fill) {
        const [x, y] = k.split(',').map(Number);
        const shaded = !has(x, y + 1) ? tone(c, -0.22) : !has(x, y - 1) ? tone(c, 0.26) : !has(x + 1, y) ? tone(c, -0.1) : c;
        put(x, y, shaded);
      }
      for (const [k, c] of L.det) { const [x, y] = k.split(',').map(Number); put(x, y, c); }
      for (const [k, c] of L.glow) { const [x, y] = k.split(',').map(Number); put(x, y, c); }
    }
  }

  /* True GBA Pokémon-bike / Stardew-style side-profile rider wearing your real Wardrobe colours! */
  function sideRiderLayers(pal, pose, rx, ry) {
    const P = pal || { skin: '#f1c27d', hc: '#6b3f1d', top: '#3b82f6', bottom: '#334155', shoes: '#78350f', hat: null, glasses: false, shades: false };
    const coatDark = tone(P.top, -0.18);
    const legL = layer(a => {
      if (pose === 'pedal') {
        // Bent back leg + extended front leg reaching brass pedal crank
        a.r(rx + 1, ry + 18, 4, 6, tone(P.bottom, -0.15)).r(rx, ry + 23, 5, 3, tone(P.shoes, -0.15));
        a.line(rx + 5, ry + 18, rx + 11, ry + 24, P.bottom, 3).r(rx + 10, ry + 24, 5, 3, P.shoes);
      } else if (pose === 'straddle') {
        // Neat side leg straddling saddle/chassis with chunky boot
        a.r(rx + 3, ry + 17, 5, 6, P.bottom).r(rx + 4, ry + 22, 6, 3, P.shoes);
      } else if (pose === 'surf') {
        // Cool hoverboard Marty-McFly surf stance (knees bent wide apart!)
        a.line(rx + 2, ry + 17, rx - 2, ry + 23, P.bottom, 3).r(rx - 4, ry + 23, 6, 3, P.shoes);
        a.line(rx + 7, ry + 17, rx + 11, ry + 23, P.bottom, 3).r(rx + 9, ry + 23, 6, 3, P.shoes);
      }
      // 'tucked' draws ZERO legs (cleanly hidden inside trolley / wheelie bin!)
    });
    const torsoL = layer(a => {
      if (pose === 'pedal' || pose === 'straddle') {
        // Slightly forward-leaning torso + fluttering coat tail
        a.r(rx + 1, ry + 10, 8, 9, P.top).r(rx - 1, ry + 13, 3, 5, coatDark);
      } else if (pose === 'surf') {
        // Athletic balanced hover-surf torso + back arm outstretched
        a.r(rx + 1, ry + 10, 9, 9, P.top);
        a.line(rx + 1, ry + 12, rx - 5, ry + 10, P.top, 2).r(rx - 6, ry + 9, 2, 2, P.skin);
      } else {
        // Tucked upright-leaning torso inside vehicle
        a.r(rx + 1, ry + 10, 8, 8, P.top);
      }
    });
    const headL = layer(a => {
      // Chunky expressive GBA side-profile head facing right!
      a.r(rx + 1, ry, 10, 10, P.skin).cut([rx + 1, ry], [rx + 10, ry], [rx + 1, ry + 9], [rx + 10, ry + 9]);
      a.r(rx + 10, ry + 5, 2, 2, P.skin); // cute little nose tip
      // Hair cap + windblown back tuft
      a.r(rx, ry - 1, 10, 4, P.hc).r(rx - 1, ry + 2, 4, 6, P.hc).r(rx - 2, ry + 3, 2, 3, P.hc);
      // Expressive side eye + rosy cheek + grin
      a.dr(rx + 7, ry + 4, 2, 2, '#111111').d('#ffffff', [rx + 8, ry + 4]).d('#f472b6', [rx + 6, ry + 7]).d('#7c2d12', [rx + 9, ry + 8]);
      if (P.shades) a.dr(rx + 6, ry + 4, 5, 2, '#111111').d('#38bdf8', [rx + 7, ry + 4]);
      else if (P.glasses) a.dr(rx + 6, ry + 3, 4, 3, '#bae6fd').d('#111111', [rx + 7, ry + 4], [rx + 8, ry + 4]);
      if (P.hat) a.r(rx - 1, ry - 3, 12, 4, P.hat).r(rx + 1, ry - 5, 8, 3, P.hat);
    });
    const armL = layer(a => {
      if (pose === 'pedal') {
        a.line(rx + 5, ry + 12, rx + 13, ry + 13, P.top, 2).r(rx + 13, ry + 12, 3, 2, P.skin);
      } else if (pose === 'straddle') {
        a.line(rx + 5, ry + 12, rx + 12, ry + 14, P.top, 2).r(rx + 12, ry + 13, 3, 2, P.skin);
      } else if (pose === 'surf') {
        a.line(rx + 8, ry + 12, rx + 14, ry + 10, P.top, 2).r(rx + 14, ry + 9, 2, 2, P.skin);
      } else {
        a.line(rx + 5, ry + 12, rx + 11, ry + 15, P.top, 2).r(rx + 11, ry + 14, 3, 2, P.skin);
      }
    });
    return [legL, torsoL, headL, armL];
  }

  /* 9 Redesigned Two-Layer Steed Rigs (Back Layer + Rider Alignment + Front Occlusion Layer) on 56×56! */
  const STEED_RIGS = {
    trolley: {
      best: 'cropped', cropY: 39, fx: 7, fy: -4, sidePose: 'tucked', sx: 21, sy: 14,
      back: () => [layer(a => {
        a.r(42, 10, 2, 20, '#78350f').tri(48, 11, 8, 5, '#dc2626'); // red racing pennant flag!
        a.r(6, 25, 8, 4, '#dc2626'); // red push-handle
        a.r(13, 27, 30, 15, '#cbd5e1'); // back interior wall of basket
        a.r(15, 43, 27, 3, '#64748b').e(18, 49, 4, 4, '#1e293b').e(38, 49, 4, 4, '#1e293b');
        a.d('#94a3b8', [18, 49], [38, 49]).spark(47, 46, '#facc15');
      })],
      front: () => [layer(a => {
        // Front chrome wire-mesh basket bars drawn cleanly IN FRONT of the rider's waist!
        a.r(13, 30, 31, 2, '#f8fafc').r(13, 35, 31, 2, '#e2e8f0').r(14, 40, 29, 2, '#94a3b8');
        [15, 21, 27, 33, 39].forEach(x => a.r(x, 30, 2, 12, '#e2e8f0'));
        a.r(41, 29, 4, 6, '#dc2626'); // red corner bumper
      })]
    },
    bin: {
      best: 'cropped', cropY: 37, fx: 7, fy: -5, sidePose: 'tucked', sx: 21, sy: 12,
      back: () => [layer(a => {
        // Flipped-open green wheelie bin lid behind head + rear wheel
        a.r(9, 17, 6, 15, '#15803d').r(14, 28, 28, 4, '#14532d');
        a.e(16, 48, 4.5, 4.5, '#1e293b').d('#94a3b8', [16, 48]);
        a.spark(43, 18, '#a3e635');
      })],
      front: () => [layer(a => {
        // Front green wheelie-bin lip + ribbed body + recycling emblem IN FRONT of rider!
        a.r(13, 29, 30, 4, '#15803d').r(15, 33, 26, 16, '#16a34a');
        a.dr(19, 34, 2, 13, '#15803d').dr(35, 34, 2, 13, '#15803d');
        a.dr(26, 38, 4, 1, '#ffffff').dr(25, 40, 6, 1, '#ffffff').dr(27, 42, 2, 2, '#ffffff'); // recycling mark
        a.e(38, 49, 4.5, 4.5, '#1e293b').d('#94a3b8', [38, 49]);
      })]
    },
    chair: {
      best: 'cropped', cropY: 43, fx: 7, fy: -4, sidePose: 'straddle', sx: 21, sy: 12,
      back: () => [layer(a => {
        // Royal-blue ergonomic swivel chair backrest + heroic crimson ribbon + 5-star casters
        a.r(16, 14, 24, 20, '#2563eb').r(18, 16, 20, 16, '#3b82f6');
        a.tri(11, 20, 14, 4, '#dc2626'); // fluttering red capelet!
        a.r(26, 40, 4, 8, '#64748b').r(14, 47, 28, 3, '#475569');
        a.e(15, 51, 2.5, 2.5, '#111111').e(28, 51, 2.5, 2.5, '#111111').e(41, 51, 2.5, 2.5, '#111111');
      })],
      front: () => [layer(a => {
        // Padded armrests curving in front of elbows + thick seat cushion edge + spin whoosh!
        a.r(14, 36, 28, 5, '#1d4ed8');
        a.r(12, 29, 4, 9, '#1e3a8a').r(40, 29, 4, 9, '#1e3a8a');
        a.spark(8, 46, '#38bdf8').spark(48, 46, '#38bdf8');
      })]
    },
    hopper: {
      best: 'cropped', cropY: 38, fx: 7, fy: -6, sidePose: 'tucked', sx: 21, sy: 12,
      back: () => [layer(a => {
        // Archimedes's Duck — Giant inflatable bright-yellow science rubber duck wearing lab goggles!
        a.e(28, 49, 19, 4, '#38bdf8').e(28, 48, 14, 2, '#e0f2fe');
        a.e(26, 40, 16, 9, '#facc15').r(10, 30, 6, 8, '#eab308');
        a.e(40, 22, 7.5, 7, '#facc15').e(38, 19, 3, 2, '#fef08a');
        a.r(46, 22, 6, 4, '#f97316').dr(47, 23, 4, 1, '#ea580c');
        a.r(38, 19, 6, 3, '#38bdf8').dr(39, 20, 4, 1, '#e0f2fe').d(INKC, [42, 20]);
      })],
      front: () => [layer(a => {
        // Plump inflatable yellow duck wing + buoyant rim cleanly tucking the rider inside!
        a.r(14, 32, 24, 4, '#eab308').e(25, 40, 13, 6, '#fde047');
        a.dr(20, 38, 9, 2, '#facc15').dr(22, 41, 6, 2, '#eab308');
        a.spark(9, 48, '#bae6fd').spark(47, 48, '#bae6fd');
      })]
    },
    pogo: {
      best: 'cropped', cropY: 54, fx: 7, fy: -12, sidePose: 'straddle', sx: 21, sy: 9,
      back: () => [layer(a => {
        // Full-height Hooke's Law pogo shaft, wide footpegs right under BOTH boots (y=39), golden spring coils & rubber tip!
        a.r(26, 26, 4, 24, '#94a3b8').dr(27, 27, 1, 22, '#e2e8f0');
        a.r(18, 39, 20, 3, '#cbd5e1').dr(18, 39, 20, 1, '#f8fafc'); // wide footrest pegs right under boots!
        // Chunky visible coiled Hooke's Law compression spring!
        a.r(22, 42, 12, 2, '#f59e0b').r(23, 44, 10, 1, '#b45309').r(22, 45, 12, 2, '#facc15').r(23, 47, 10, 1, '#b45309').r(22, 48, 12, 2, '#f59e0b');
        a.r(25, 50, 6, 4, '#1e293b'); // rubber bounce tip
        a.spark(17, 51, '#facc15').spark(39, 51, '#facc15');
      })],
      front: () => [layer(a => {
        // Sentient red T-handlebar cleanly at hand height (y=26..28) with googly eyes + central shaft between the rider's legs!
        a.r(17, 26, 22, 3, '#dc2626').r(25, 25, 6, 5, '#ef4444');
        a.dr(26, 26, 2, 2, '#ffffff').dr(29, 26, 2, 2, '#ffffff').d(INKC, [27, 27], [30, 27]);
        a.r(27, 30, 2, 9, '#cbd5e1'); // central pole visible neatly between the rider's legs!
      })]
    },
    woodlouse: {
      best: 'side', cropY: 41, fx: 7, fy: -8, sidePose: 'straddle', sx: 20, sy: 10,
      back: () => [layer(a => {
        // Chunky armoured Giant Woodlouse facing right with glossy carapace segments & 6 legs!
        a.e(28, 40, 18, 10, '#64748b').e(28, 37, 15, 6, '#94a3b8');
        a.line(18, 32, 18, 48, '#334155', 2).line(26, 30, 26, 49, '#334155', 2).line(34, 31, 34, 48, '#334155', 2);
        a.r(21, 29, 12, 4, '#92400e'); // leather saddle
        a.line(44, 36, 49, 32, '#475569', 1).line(44, 39, 50, 38, '#475569', 1); // antennae
        a.dr(40, 38, 3, 3, '#ffffff').d(INKC, [42, 39]); // cheerful big eye
        [14, 20, 26, 32, 38, 42].forEach(x => a.r(x, 48, 3, 4, '#475569'));
      })],
      front: () => [layer(a => {
        // Leather saddle horn + stirrup strap in front of leg
        a.r(30, 27, 4, 4, '#78350f').r(24, 33, 3, 5, '#78350f');
      })]
    },
    mower: {
      best: 'side', cropY: 41, fx: 5, fy: -7, sidePose: 'straddle', sx: 14, sy: 10,
      back: () => [layer(a => {
        // Turbo red lawnmower chassis + golden V-twin engine + oversized rear wheel + exhaust flame!
        a.r(15, 34, 29, 11, '#dc2626').r(29, 27, 11, 8, '#facc15').r(31, 25, 7, 3, '#cbd5e1');
        a.r(16, 31, 10, 4, '#78350f'); // driver seat
        a.line(26, 34, 31, 21, '#94a3b8', 2); // steering column
        a.e(20, 46, 6, 6, '#1e293b').e(20, 46, 2.5, 2.5, '#cbd5e1');
        a.e(40, 47, 4.5, 4.5, '#1e293b').e(40, 47, 1.5, 1.5, '#cbd5e1');
        a.spark(10, 38, '#f97316').spark(47, 46, '#22c55e');
      })],
      front: () => [layer(a => {
        // Chrome handlebar grip + front fender guard
        a.r(28, 19, 6, 3, '#1e293b').r(42, 37, 4, 6, '#b91c1c');
      })]
    },
    pennyfarthing: {
      best: 'side', cropY: 40, fx: 4, fy: -11, sidePose: 'pedal', sx: 18, sy: 4,
      back: () => [
        layer(a => { // giant antique-brass spoked front wheel + tiny rear wheel!
          a.e(36, 37, 14, 14, '#b45309').e(36, 37, 11.5, 11.5, '#f59e0b');
          for (let x = 25; x <= 47; x++) for (let y = 26; y <= 48; y++) {
            if (((x - 36) ** 2 + (y - 37) ** 2) <= 95 && Math.abs(x - 36) > 1 && Math.abs(y - 37) > 1 && Math.abs((x - 36) - (y - 37)) > 1 && Math.abs((x - 36) + (y - 37)) > 1) a.cut([x, y]);
          }
          a.e(36, 37, 3, 3, '#facc15');
          a.e(12, 45, 5.5, 5.5, '#78350f').e(12, 45, 2.5, 2.5, '#facc15');
        }),
        layer(a => { // curved brass frame, high leather saddle & glowing brass headlamp
          a.line(12, 44, 23, 25, '#d97706', 3).line(23, 25, 36, 19, '#b45309', 3).line(36, 19, 36, 36, '#f59e0b', 2);
          a.r(18, 22, 9, 4, '#7c2d12'); // leather saddle
          a.r(39, 17, 4, 4, '#fef08a').spark(46, 18, '#facc15');
        })
      ],
      front: () => [layer(a => {
        // Curved handlebar grip in rider's hand + brass pedal crank
        a.r(31, 16, 8, 3, '#e2e8f0').r(31, 30, 5, 3, '#facc15');
      })]
    },
    maglev: {
      best: 'side', cropY: 48, fx: 7, fy: -12, sidePose: 'surf', sx: 22, sy: 10,
      back: () => [
        layer(a => { // glowing cyan magnetic levitation rings hovering below!
          a.e(28, 50, 18, 3, '#38bdf8').e(28, 50, 11, 1.5, '#e0f2fe');
          a.spark(8, 48, '#67e8f9').spark(48, 48, '#67e8f9').spark(28, 53, '#38bdf8');
        }),
        layer(a => { // sleek N/S red & cobalt magnetic hover-sledge deck
          a.r(9, 36, 38, 10, '#1e293b').r(11, 38, 16, 6, '#dc2626').r(29, 38, 16, 6, '#2563eb');
          a.r(7, 38, 4, 6, '#e2e8f0').r(45, 38, 4, 6, '#e2e8f0');
          a.r(14, 33, 28, 4, '#f59e0b').r(16, 32, 24, 2, '#fde047'); // golden hover deck
          a.r(12, 46, 8, 2, '#38bdf8').r(36, 46, 8, 2, '#38bdf8');
        })
      ],
      front: () => [layer(a => {
        // Glowing golden front hover-bumper + levitation sparks cleanly in front of boots!
        a.r(13, 35, 30, 2, '#fde047').spark(6, 35, '#facc15').spark(50, 35, '#67e8f9');
      })]
    }
  };

  const mountCache = {};
  function mountedSprite(steedId, eq, look, style = 'hybrid') {
    const rig = STEED_RIGS[steedId];
    if (!rig) return '';
    const mode = style === 'hybrid' ? rig.best : style;
    const ck = `${steedId}|${mode}|${JSON.stringify(eq || {})}|${JSON.stringify(look || {})}`;
    if (mountCache[ck]) return mountCache[ck];
    const H = 64, OY = 8; // 8px extra top headroom so tall pointy hats (Wizard Hat, Magma Crown) never clip!
    const cv = document.createElement('canvas');
    cv.width = 56; cv.height = H;
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    // 1. Steed Back Layer
    const pal = (typeof PIXEL !== 'undefined' && PIXEL.riderPalette) ? PIXEL.riderPalette(eq, look) : null;
    paintOnto(ctx, rig.back(pal), 56, H, 0, OY);
    // 2. Rider Layer (either Front-Cropped/Tucked OR True GBA Side-Profile matching Wardrobe!)
    if (mode === 'side') {
      paintOnto(ctx, sideRiderLayers(pal, rig.sidePose, rig.sx, rig.sy), 56, H, 0, OY);
    } else if (typeof PIXEL !== 'undefined' && PIXEL.figureCanvas) {
      const figC = PIXEL.figureCanvas(eq, look, { noHands: true, cropY: rig.cropY });
      ctx.drawImage(figC, rig.fx, rig.fy + OY);
    }
    // 3. Steed Front Occlusion Layer (mesh / rim / armrests / handlebars / straddling legs IN FRONT of rider!)
    paintOnto(ctx, rig.front(pal), 56, H, 0, OY);
    return (mountCache[ck] = cv.toDataURL());
  }

  return { NPCS, BOSSES, WORLD, MINI, BARON_CHEM_MODES, baronState, baronSprite, resolve, mini, poiSprite, gateSprite, roamerSprite, steedSprite, familiarSprite, charmSprite, mountedSprite };
})();
