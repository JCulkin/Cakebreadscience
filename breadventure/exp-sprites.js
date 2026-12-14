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
        for (let dy = 0; dy < h; dy++) {
          const hw = Math.round((dy / Math.max(1, h - 1)) * halfBase);
          for (let dx = -hw; dx <= hw; dx++) fill.set(key(cx + dx, topY + dy), c);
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

  /* ==================== 1. NPCS (42x54 REFINED PER USER ART DIRECTION + GUILD CASTS) ==================== */
  const NPCS = {
    /* Granny Mycelia: glowing mushroom lantern + curved mushroom hat (V2 feel) + warm brown coat (V3 feel) */
    granny_mycelia: [
      {
        label: 'V1 · Brown Coat + Toadstool Cap + Lantern',
        src: () => char42([
          layer(a => a.e(19.5, 11, 9, 6, '#e2e8f0')), // soft silver curls behind
          ...baseHuman('#f4cfa6', '#451a03'),
          layer(a => { // warm quilted brown coat + moss shawl trim
            a.r(12, 19, 16, 19, '#78350f').r(10, 20, 4, 8, '#92400e').r(26, 20, 4, 8, '#92400e');
            a.r(14, 19, 12, 4, '#3f6212'); // cosy mossy shawl collar
            a.r(18, 23, 4, 14, '#fef3c7'); // warm cream apron front
            a.d('#a3e635', [15, 20], [24, 21], [13, 35], [26, 35]).d('#facc15', [19, 21], [20, 21]);
          }),
          layer(a => {
            a.r(12, 7, 2, 7, '#f1f5f9').r(26, 7, 2, 7, '#f1f5f9');
            eyesWarm(a, true);
          }),
          layer(a => { // curved storybook red-spotted toadstool cap (V2 dome profile)
            a.e(19.5, 2, 13.5, 6.5, '#b91c1c').e(14, 4, 6, 3, '#dc2626').e(25, 4, 6, 3, '#dc2626');
            a.r(9, 6, 22, 2, '#fef3c7');
            a.e(14, 0, 2.2, 1.6, '#fff7ed').e(21, -1, 2.4, 1.8, '#fff7ed').e(27, 2, 2, 1.5, '#fff7ed');
          }),
          layer(a => { // glowing bioluminescent mushroom lantern + floating spore postcards
            a.line(7, 24, 7, 28, '#57534e', 1);
            a.e(7, 30, 4, 2.5, '#06b6d4').r(5, 32, 5, 4, '#2dd4bf').d('#ffffff', [7, 30], [7, 33]);
            a.spark(7, 27, '#67e8f9').spark(33, 14, '#fde047').spark(35, 22, '#a3e635');
            a.r(31, 17, 5, 3, '#fef3c7').d('#16a34a', [33, 18]);
          })
        ])
      },
      {
        label: 'V2 · Brown Coat + Glowing Shelf-Cap + Lantern',
        src: () => char42([
          layer(a => a.e(19.5, 11, 9, 6, '#e2e8f0')),
          ...baseHuman('#f4cfa6', '#451a03'),
          layer(a => { // warm brown herbalist coat with stitched pockets
            a.r(12, 19, 16, 19, '#854d0e').r(10, 20, 4, 8, '#713f12').r(26, 20, 4, 8, '#713f12');
            a.r(13, 19, 14, 3, '#4d7c0f').r(13, 28, 5, 5, '#78350f').r(22, 28, 5, 5, '#78350f');
            a.d('#a3e635', [15, 20], [23, 20], [24, 29]).d('#fde68a', [19, 23], [19, 27], [19, 31]);
          }),
          layer(a => {
            a.r(12, 7, 2, 7, '#f1f5f9').r(26, 7, 2, 7, '#f1f5f9');
            eyesWarm(a, true);
          }),
          layer(a => { // V2 bioluminescent teal-violet curved shelf-mushroom hat
            a.e(19.5, 1.5, 12.5, 5.5, '#6d28d9').e(13, 4, 6.5, 3, '#0891b2').e(26, 4, 6.5, 3, '#0891b2');
            a.d('#67e8f9', [12, 3], [16, 1], [24, 1], [28, 3]).d('#ffffff', [19, -1], [20, -1]);
          }),
          layer(a => { // glowing mushroom lantern on crooked twig
            a.line(31, 14, 31, 36, '#78350f', 2).line(31, 15, 36, 18, '#78350f', 1);
            a.e(36, 21, 3.5, 2.2, '#2dd4bf').r(34, 23, 4, 4, '#67e8f9').d('#ffffff', [36, 22]);
            a.spark(36, 17, '#a3e635').spark(6, 16, '#fde047');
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

    /* Lord Rote: V2 base + 4 new handheld prop variants (ruler, red stamp, padlock, ruler+stylus) */
    lord_rote: [
      {
        label: 'V2c · Brass Metre Rule (Subtly 3 cm Short!)',
        src: () => char42([
          layer(a => {
            a.r(13, 16, 14, 24, '#3f3f46').r(11, 25, 18, 15, '#27272a');
            a.r(17, 17, 6, 18, '#18181b').d('#b91c1c', [16, 18], [16, 22], [16, 26], [23, 18], [23, 22], [23, 26]);
            a.r(11, 10, 3, 8, '#27272a').r(26, 10, 3, 8, '#27272a');
            a.d('#e4e4e7', [19, 18], [20, 18]);
          }),
          layer(a => {
            a.r(14, 3, 12, 13, '#e5e7eb').cut([14, 3], [25, 3], [14, 15], [25, 15]);
            a.r(13, 0, 14, 4, '#334155').d('#cbd5e1', [15, 2], [24, 2]);
            a.dr(15, 7, 4, 2, '#f8fafc').dr(21, 7, 4, 2, '#f8fafc');
            a.d(INKC, [17, 8], [22, 8], [15, 6], [16, 6], [17, 7], [22, 7], [23, 6], [24, 6]);
            a.d(INKC, [18, 13], [19, 13], [20, 13], [21, 13]);
          }),
          layer(a => { // ledger in left hand + gleaming brass metre ruler held upright in right hand!
            a.r(4, 20, 8, 11, '#334155').dr(5, 22, 6, 7, '#e2e8f0').d('#dc2626', [7, 25], [8, 25]);
            a.r(30, 8, 4, 26, '#facc15').dr(31, 9, 2, 24, '#fde047');
            a.d('#78350f', [30, 11], [30, 14], [30, 17], [30, 20], [30, 23], [30, 26], [30, 29], [30, 32]); // ruler tick marks!
            a.r(28, 23, 3, 3, '#e5e7eb'); // gripping hand
          })
        ])
      },
      {
        label: 'V2d · Giant Red "0 MARKS" Rubber Stamp',
        src: () => char42([
          layer(a => {
            a.r(13, 16, 14, 24, '#3f3f46').r(11, 25, 18, 15, '#27272a');
            a.r(17, 17, 6, 18, '#18181b').d('#b91c1c', [16, 18], [16, 22], [16, 26], [23, 18], [23, 22], [23, 26]);
            a.r(11, 10, 3, 8, '#27272a').r(26, 10, 3, 8, '#27272a');
            a.d('#e4e4e7', [19, 18], [20, 18]);
          }),
          layer(a => {
            a.r(14, 3, 12, 13, '#e5e7eb').cut([14, 3], [25, 3], [14, 15], [25, 15]);
            a.r(13, 0, 14, 4, '#334155').d('#cbd5e1', [15, 2], [24, 2]);
            a.dr(15, 7, 4, 2, '#f8fafc').dr(21, 7, 4, 2, '#f8fafc');
            a.d(INKC, [17, 8], [22, 8], [15, 6], [16, 6], [17, 7], [22, 7], [23, 6], [24, 6]);
            a.d(INKC, [18, 13], [19, 13], [20, 13], [21, 13]);
          }),
          layer(a => { // ledger + chunky wooden/red rubber stamp dripping red ink!
            a.r(4, 20, 8, 11, '#334155').dr(5, 22, 6, 7, '#e2e8f0').d('#dc2626', [7, 25], [8, 25]);
            a.r(30, 15, 4, 6, '#92400e').r(28, 21, 8, 4, '#b45309').r(28, 25, 8, 3, '#dc2626');
            a.d('#f87171', [29, 27], [33, 27]).d('#dc2626', [30, 29], [34, 30]); // red ink drops!
          })
        ])
      },
      {
        label: 'V2e · Heavy Iron Padlock & Chain of Rules',
        src: () => char42([
          layer(a => {
            a.r(13, 16, 14, 24, '#3f3f46').r(11, 25, 18, 15, '#27272a');
            a.r(17, 17, 6, 18, '#18181b').d('#b91c1c', [16, 18], [16, 22], [16, 26], [23, 18], [23, 22], [23, 26]);
            a.r(11, 10, 3, 8, '#27272a').r(26, 10, 3, 8, '#27272a');
            a.d('#e4e4e7', [19, 18], [20, 18]);
          }),
          layer(a => {
            a.r(14, 3, 12, 13, '#e5e7eb').cut([14, 3], [25, 3], [14, 15], [25, 15]);
            a.r(13, 0, 14, 4, '#334155').d('#cbd5e1', [15, 2], [24, 2]);
            a.dr(15, 7, 4, 2, '#f8fafc').dr(21, 7, 4, 2, '#f8fafc');
            a.d(INKC, [17, 8], [22, 8], [15, 6], [16, 6], [17, 7], [22, 7], [23, 6], [24, 6]);
            a.d(INKC, [18, 13], [19, 13], [20, 13], [21, 13]);
          }),
          layer(a => { // ledger + oversized brass-shackled padlock on right hand!
            a.r(4, 20, 8, 11, '#334155').dr(5, 22, 6, 7, '#e2e8f0').d('#dc2626', [7, 25], [8, 25]);
            a.r(29, 19, 6, 4, '#94a3b8').cutR(30, 20, 4, 3); // shackle arch
            a.r(28, 23, 8, 8, '#facc15').dr(31, 25, 2, 4, '#18181b'); // heavy golden padlock & keyhole!
          })
        ])
      },
      {
        label: 'V2f · Glowing Red-Ink Stylus & Brass Ruler',
        src: () => char42([
          layer(a => {
            a.r(13, 16, 14, 24, '#3f3f46').r(11, 25, 18, 15, '#27272a');
            a.r(17, 17, 6, 18, '#18181b').d('#b91c1c', [16, 18], [16, 22], [16, 26], [23, 18], [23, 22], [23, 26]);
            a.r(11, 10, 3, 8, '#27272a').r(26, 10, 3, 8, '#27272a');
            a.d('#e4e4e7', [19, 18], [20, 18]);
          }),
          layer(a => {
            a.r(14, 3, 12, 13, '#e5e7eb').cut([14, 3], [25, 3], [14, 15], [25, 15]);
            a.r(13, 0, 14, 4, '#334155').d('#cbd5e1', [15, 2], [24, 2]);
            a.dr(15, 7, 4, 2, '#f8fafc').dr(21, 7, 4, 2, '#f8fafc');
            a.d(INKC, [17, 8], [22, 8], [15, 6], [16, 6], [17, 7], [22, 7], [23, 6], [24, 6]);
            a.d(INKC, [18, 13], [19, 13], [20, 13], [21, 13]);
          }),
          layer(a => { // wooden ruler tucked under left arm + glowing Red-Ink Stylus wand in right hand!
            a.r(5, 13, 4, 21, '#f59e0b').d('#78350f', [5, 15], [5, 18], [5, 21], [5, 24], [5, 27], [5, 30]);
            a.line(29, 27, 34, 13, '#1e293b', 2).d('#ef4444', [34, 12], [35, 11]).spark(35, 10, '#f87171');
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

    /* Baron Von Beaker: APPROVED V1b (White Lab Coat + Amber Conical Flask) promoted to canonical index 0! */
    baron_beaker: [
      {
        label: 'V1b Approved · White Lab Coat + Amber Conical Flask',
        src: () => char42([
          ...baseHuman('#e0f2fe', '#451a03'),
          layer(a => {
            a.r(12, 19, 16, 19, '#f8fafc').r(10, 20, 3, 8, '#e2e8f0').r(27, 20, 3, 8, '#e2e8f0');
            a.r(16, 20, 8, 13, '#7f1d1d').r(18, 20, 4, 2, '#facc15').d('#facc15', [19, 24], [19, 28]);
          }),
          layer(a => {
            a.r(17, -2, 6, 5, '#bae6fd').tri(19.5, 2, 16, 8, '#e0f2fe').tri(19.5, 9, 9, 7, '#f59e0b');
            a.d('#ffffff', [16, 7], [15, 10]).e(23, 11, 2.5, 2.5, '#67e8f9').d(INKC, [17, 11], [23, 11]);
            a.r(13, 15, 14, 2, '#f8fafc').f('#f8fafc', [12, 14], [27, 14]);
            a.spark(20, -6, '#fde047').spark(24, -4, '#f97316');
          })
        ])
      }
    ],

    /* The Librarian: User liked V1 (Hooded Candle-Keeper) — 4 distinct face variants under the hood! */
    librarian: [
      {
        label: 'V1a · Warm Pixel Face + Round Spectacles',
        src: () => char42([
          layer(a => {
            a.tri(19.5, 1, 38, 13, '#312e81').r(13, 6, 14, 12, '#f3cfa7').cut([13, 6], [26, 6]);
            a.r(13, 5, 14, 3, '#cbd5e1');
            a.dr(15, 9, 4, 3, '#e0f2fe').dr(21, 9, 4, 3, '#e0f2fe');
            a.d(INKC, [17, 10], [22, 10], [19, 10], [20, 10]);
            a.d('#92400e', [18, 14], [19, 15], [20, 15], [21, 14]);
            a.r(15, 22, 10, 14, '#1e1b4b').d('#facc15', [17, 24], [19, 25], [21, 24]);
          }),
          layer(a => {
            a.r(5, 18, 4, 11, '#fef3c7').e(7, 15, 2.5, 3, '#f97316').d('#ffffff', [7, 15]).spark(7, 11, '#fde047');
          })
        ])
      },
      {
        label: 'V1b · Stern "SHHH!" Face + Half-Moon Glasses',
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
      },
      {
        label: 'V1c · Mysterious Elder Face + Silver Beard',
        src: () => char42([
          layer(a => {
            a.tri(19.5, 1, 38, 13, '#312e81').r(14, 7, 12, 9, '#1e1b4b');
            a.r(15, 12, 10, 8, '#e2e8f0').tri(19.5, 17, 8, 5, '#cbd5e1');
            a.dr(16, 9, 3, 2, '#fde047').dr(21, 9, 3, 2, '#fde047');
            a.d('#f59e0b', [19, 11], [20, 11]);
            a.r(15, 24, 10, 12, '#1e1b4b').d('#facc15', [17, 26], [19, 27], [21, 26]);
          }),
          layer(a => {
            a.r(5, 18, 4, 11, '#fef3c7').e(7, 15, 2.5, 3, '#f97316').d('#ffffff', [7, 15]).spark(7, 11, '#fde047');
          })
        ])
      },
      {
        label: 'V1d · Friendly Wide-Eyed Moth-Archivist Face',
        src: () => char42([
          layer(a => {
            a.tri(19.5, 1, 38, 13, '#312e81').r(13, 6, 14, 12, '#fef3c7').cut([13, 6], [26, 6]);
            a.dr(15, 9, 4, 4, '#1e1b4b').dr(21, 9, 4, 4, '#1e1b4b');
            a.d('#ffffff', [16, 10], [22, 10]).d('#fde047', [18, 12], [24, 12]);
            a.d('#f472b6', [14, 14], [25, 14]).d('#78350f', [19, 14], [20, 14]);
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
      label: 'Compost Guild · Bramble (Bark-Skinned Stump-Folk)',
      src: () => char42([
        layer(a => { // gnarled oak-bark body + root boots + mossy shoulders!
          a.r(12, 18, 16, 18, '#78350f').r(9, 19, 4, 9, '#92400e').r(27, 19, 4, 9, '#92400e');
          a.r(13, 36, 5, 4, '#451a03').r(22, 36, 5, 4, '#451a03').r(11, 38, 4, 2, '#78350f').r(25, 38, 4, 2, '#78350f'); // spreading tree-root feet
          a.r(12, 18, 16, 4, '#16a34a').d('#a3e635', [14, 19], [20, 18], [25, 19]); // living moss mantle
          a.d('#451a03', [15, 24], [15, 28], [24, 23], [24, 29], [19, 31]); // wood-grain bark fissures
        }),
        layer(a => { // wooden-bark head with warm glowing amber knot-eyes + sprouting fern eyebrows!
          a.r(13, 4, 14, 14, '#92400e').cut([13, 4], [26, 4]);
          a.r(12, 2, 16, 4, '#15803d').e(16, 1, 4, 2.5, '#22c55e').e(24, 1, 4, 2.5, '#4ade80'); // leafy canopy hair
          a.dr(16, 9, 2, 3, '#facc15').dr(22, 9, 2, 3, '#facc15').d('#ffffff', [16, 9], [22, 9]);
          a.d('#a3e635', [15, 8], [16, 8], [17, 8], [22, 8], [23, 8], [24, 8]); // fern eyebrows!
          a.d('#451a03', [18, 14], [19, 15], [20, 15], [21, 14]);
        }),
        layer(a => { a.r(31, 9, 2, 29, '#78350f').r(28, 7, 8, 3, '#94a3b8').spark(32, 5, '#a3e635'); }) // compost pitchfork
      ])
    }],
    bio_moss: [{
      label: 'Compost Guild · Dr. Moss (Living Pond-Moss Slime)',
      src: () => char42([
        layer(a => { // translucent emerald moss-slime body in a crisp white lab coat!
          a.r(12, 19, 16, 18, '#f8fafc').r(10, 20, 3, 8, '#22c55e').r(27, 20, 3, 8, '#22c55e');
          a.r(15, 20, 10, 14, '#16a34a').d('#86efac', [17, 23], [22, 26], [19, 30]); // bubbling chlorophyll core
          a.e(19.5, 37, 9, 3, '#15803d'); // squishy moss-slime base instead of shoes!
        }),
        layer(a => { // bouncy emerald slime head with floating chloroplasts + brass jeweller's lens!
          a.e(19.5, 11, 8, 7.5, '#22c55e').e(17, 8, 3, 2, '#86efac');
          a.d('#166534', [14, 13], [24, 7], [25, 13]); // tiny leaf flecks inside skin
          a.dr(16, 10, 2, 3, INKC).e(23, 11, 3, 3, '#facc15').d('#67e8f9', [23, 11]).d('#ffffff', [16, 10]);
          a.d(INKC, [18, 15], [19, 16], [20, 16], [21, 15]);
        }),
        layer(a => { a.e(6, 25, 4.5, 4.5, '#bae6fd').e(6, 25, 3, 3, '#a3e635').d('#16a34a', [5, 24], [7, 26]); }) // glowing petri dish!
      ])
    }],
    chem_chroma: [{
      label: 'Periodic League · Chroma (Living Filter-Paper & Ink)',
      src: () => char42([
        layer(a => { // folded cream filter-paper cloak with rising chromatography solvent bands!
          a.tri(19.5, 18, 21, 10, '#fffbeb').r(10, 21, 3, 8, '#fef3c7').r(27, 21, 3, 8, '#fef3c7');
          a.dr(14, 23, 12, 3, '#38bdf8').dr(13, 28, 14, 3, '#facc15').dr(12, 33, 16, 3, '#ec4899'); // vibrant separated Rf bands!
          a.r(15, 38, 4, 2, '#db2777').r(21, 38, 4, 2, '#db2777');
        }),
        layer(a => { // crisp white filter-paper head whose face has soft pastel ink-bleed bands!
          a.r(13, 4, 14, 14, '#fffbeb').cut([13, 4], [26, 4]);
          a.dr(14, 5, 12, 3, '#67e8f9').dr(14, 14, 12, 3, '#f9a8d4'); // cyan top bleed, magenta chin bleed!
          a.dr(16, 9, 2, 3, '#1e293b').dr(22, 9, 2, 3, '#1e293b').d('#ffffff', [16, 9], [22, 9]);
          a.d('#7c3aed', [18, 14], [19, 15], [20, 15], [21, 14]);
        }),
        layer(a => { a.r(31, 13, 5, 17, '#ffffff').d('#ef4444', [33, 16]).d('#facc15', [33, 20]).d('#3b82f6', [33, 24]).spark(33, 10, '#ec4899'); })
      ])
    }],
    chem_salty: [{
      label: 'Periodic League · Salty Pete (Blue CuSO₄ Crystal-Born)',
      src: () => char42([
        layer(a => { // faceted sapphire CuSO4 crystal torso + oilskin sea coat
          a.r(12, 19, 16, 18, '#0f172a').r(10, 20, 4, 8, '#0284c7').r(26, 20, 4, 8, '#0284c7');
          a.r(16, 20, 8, 14, '#38bdf8').d('#ffffff', [18, 22], [21, 26], [17, 30]); // crystalline chest facets!
          a.r(15, 37, 4, 3, '#0369a1').r(21, 37, 4, 3, '#0369a1');
        }),
        layer(a => { // jagged electric-blue crystal head + white anhydrous salt-crust beard!
          a.tri(19.5, 0, 7, 6, '#38bdf8').r(13, 5, 14, 12, '#0284c7').d('#bae6fd', [15, 7], [24, 7], [19, 3]);
          a.dr(16, 9, 2, 2, '#fef08a').dr(22, 9, 2, 2, '#fef08a'); // bright glowing eyes
          a.r(13, 13, 14, 6, '#f8fafc').d('#cbd5e1', [15, 17], [19, 18], [23, 17]); // flaky white anhydrous salt beard!
        }),
        layer(a => { a.tri(6, 17, 10, 4, '#67e8f9').d('#ffffff', [6, 21]).spark(6, 14, '#38bdf8'); })
      ])
    }],
    /* Locked Newtonians Leader: Sir Isaac Pip (Apple-Headed Knight!) */
    phys_leaders: [
      {
        label: 'Locked In · Sir Isaac Pip (Apple-Headed Knight)',
        src: () => char42([
          layer(a => { // gleaming silver plate armour + gold trim!
            a.r(12, 19, 16, 18, '#94a3b8').r(9, 20, 4, 9, '#cbd5e1').r(27, 20, 4, 9, '#cbd5e1');
            a.r(15, 20, 10, 13, '#cbd5e1').d('#facc15', [19, 21], [20, 21], [19, 25], [20, 25], [19, 29], [20, 29]);
            a.r(15, 37, 4, 3, '#475569').r(21, 37, 4, 3, '#475569');
          }),
          layer(a => { // crisp red orchard apple head floating slightly above his collar!
            a.e(19.5, 9, 7.5, 7, '#dc2626').e(16, 7, 2.5, 2, '#fca5a5');
            a.r(19, 0, 2, 4, '#78350f').e(23, 1, 3, 1.5, '#22c55e'); // stalk + green leaf!
            a.dr(16, 9, 2, 2, INKC).dr(22, 9, 2, 2, INKC).d(INKC, [18, 13], [19, 14], [20, 14], [21, 13]);
            a.spark(11, 14, '#38bdf8').spark(28, 14, '#38bdf8'); // tiny gravity-float sparkles under apple!
          })
        ])
      }
    ],
    /* Prism-Maker Mira: APPROVED V2 (Crystal-Glass Prism-Born Mira) promoted to canonical index 0! */
    phys_mira: [
      {
        label: 'V2 Approved · Crystal-Glass Prism-Born Mira',
        src: () => char42([
          layer(a => { a.r(13, 19, 14, 18, '#1e1b4b').r(10, 20, 3, 8, '#bae6fd').r(27, 20, 3, 8, '#bae6fd').dr(14, 23, 12, 2, '#ef4444').dr(14, 25, 12, 2, '#facc15').dr(14, 27, 12, 2, '#22c55e').dr(14, 29, 12, 2, '#38bdf8').r(15, 37, 4, 2, '#38bdf8').r(21, 37, 4, 2, '#38bdf8'); }),
          layer(a => { // translucent faceted glass prism head refracting a rainbow halo!
            a.tri(19.5, 1, 17, 9, '#e0f2fe').d('#ffffff', [18, 6], [17, 10], [21, 5]).d('#ec4899', [13, 14]).d('#facc15', [16, 15]).d('#22c55e', [23, 15]).d('#38bdf8', [26, 14]);
            a.dr(16, 10, 2, 2, '#4c1d95').dr(22, 10, 2, 2, '#4c1d95');
          }),
          layer(a => { a.spark(32, 12, '#facc15').spark(7, 14, '#38bdf8'); })
        ])
      }
    ],
    phys_tock: [{
      label: 'Newtonians · Tock (Brass Automaton)',
      src: () => char42([
        layer(a => { // riveted brass-and-copper clockwork automaton body with glowing glass gear chest!
          a.r(12, 19, 16, 18, '#b45309').r(9, 20, 3, 9, '#d97706').r(28, 20, 3, 9, '#d97706');
          a.r(15, 22, 10, 11, '#1e293b').e(18, 26, 2.5, 2.5, '#facc15').e(22, 29, 2.5, 2.5, '#38bdf8'); // visible chest cogs!
          a.r(15, 37, 4, 3, '#78350f').r(21, 37, 4, 3, '#78350f');
        }),
        layer(a => { // round brass-bezel clock-face head with wind-up key on top!
          a.r(18, 0, 4, 4, '#facc15').r(16, 0, 8, 2, '#facc15'); // wind-up key!
          a.e(19.5, 11, 8, 7.5, '#d97706').e(19.5, 11, 6, 5.5, '#fffbeb');
          a.dr(16, 10, 2, 2, INKC).dr(22, 10, 2, 2, INKC).line(19.5, 11, 23, 8, '#b91c1c', 1); // ticking clock-hand nose/brow
          a.d(INKC, [18, 14], [19, 14], [20, 14], [21, 14]);
        }),
        layer(a => { a.e(6, 24, 4, 4, '#facc15').e(6, 24, 2.5, 2.5, '#fffbeb').d(INKC, [6, 22], [6, 24]); })
      ])
    }],
    rote_margin: [{
      label: 'Crammer\'s Guild · Proctor Margin (Ruled-Paper Golem — Zero Vampire!)',
      src: () => char42([
        layer(a => { // neat beige cardigan + pale slate slacks + sensible brown loafers (NOT a vampire!)
          a.r(12, 19, 16, 18, '#d6d3d1').r(10, 20, 3, 8, '#e7e5e4').r(27, 20, 3, 8, '#e7e5e4');
          a.r(17, 19, 6, 14, '#f8fafc').r(19, 20, 2, 10, '#64748b'); // dull grey tie
          a.r(15, 37, 4, 2, '#78350f').r(21, 37, 4, 2, '#78350f');
        }),
        layer(a => { // rectangular lined-notebook-paper head with pale-blue ruled lines & vertical pink margin!
          a.r(12, 3, 16, 15, '#ffffff');
          a.dr(13, 6, 14, 1, '#bae6fd').dr(13, 10, 14, 1, '#bae6fd').dr(13, 14, 14, 1, '#bae6fd'); // ruled blue lines
          a.dr(15, 4, 1, 13, '#fda4af'); // vertical pink margin line!
          a.dr(17, 8, 2, 2, '#334155').dr(23, 8, 2, 2, '#334155'); // calm dark-grey eyes behind tortoiseshell glasses
          a.d('#78350f', [16, 8], [19, 8], [20, 9], [21, 9], [22, 8], [25, 8]);
          a.d('#475569', [19, 13], [20, 13], [21, 13], [22, 13]);
        }),
        layer(a => { a.r(30, 18, 6, 10, '#92400e').dr(31, 20, 4, 7, '#fef3c7').d('#64748b', [32, 22], [33, 24]); }) // tidy clipboard!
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
      label: 'Locked ★ · The Lost Examiner (Sublimation Crags)',
      src: () => char42([
        layer(a => { // Crammer's scout bundled in beige winter parka & snow goggles holding upside-down syllabus!
          a.r(11, 18, 18, 18, '#d6d3d1').r(9, 20, 3, 9, '#a8a29e').r(28, 20, 3, 9, '#a8a29e');
          a.r(14, 36, 4, 4, '#57534e').r(22, 36, 4, 4, '#57534e');
          a.e(19.5, 11, 8, 7, '#e7e5e4').r(14, 8, 12, 5, '#bae6fd').d('#0284c7', [16, 10], [23, 10]); // snow goggles
          a.r(13, 16, 14, 3, '#dc2626'); // red wool scarf
          a.r(30, 19, 7, 10, '#ffffff').d('#94a3b8', [32, 22], [34, 24], [32, 26]); // upside-down syllabus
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
      label: 'NEW Chem · Distilla the Barista-Alchemist',
      src: () => char42([
        layer(a => { // copper-coil distillation barista with glowing fractional espresso flask!
          a.r(12, 19, 16, 18, '#78350f').r(14, 21, 12, 14, '#15803d'); // green barista apron
          a.r(14, 37, 4, 3, '#1e293b').r(22, 37, 4, 3, '#1e293b');
          a.e(19.5, 11, 7, 7, '#f59e0b').r(14, 5, 12, 4, '#b45309'); // copper kettle-head & steam cap
          a.dr(16, 11, 2, 2, '#ffffff').dr(22, 11, 2, 2, '#ffffff').d(INKC, [17, 11], [23, 11]);
          a.r(29, 20, 7, 10, '#bae6fd').r(30, 25, 5, 4, '#451a03').spark(32, 17, '#fde047'); // fractional coffee!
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
      label: 'NEW · Sentient Safety Goggles',
      src: () => art48([layer(a => { a.r(6, 16, 16, 15, '#f59e0b').r(26, 16, 16, 15, '#f59e0b').r(21, 20, 6, 5, '#92400e'); a.r(9, 19, 10, 9, '#bae6fd').r(29, 19, 10, 9, '#bae6fd'); a.dr(13, 22, 3, 3, INKC).dr(32, 22, 3, 3, INKC).d('#ffffff', [12, 20], [31, 20]); a.line(10, 31, 6, 40, '#78350f', 2).line(38, 31, 42, 40, '#78350f', 2); })])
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
    steed_hopper: [{ label: 'Gerald the Space Hopper', src: () => art48([layer(a => { a.r(14, 6, 5, 8, '#ea580c').r(29, 6, 5, 8, '#ea580c'); a.e(24, 27, 15, 14, '#f97316').e(20, 21, 5, 4, '#fdba74'); a.e(18, 25, 3.5, 3.5, '#ffffff').e(30, 25, 3.5, 3.5, '#ffffff').d(INKC, [19, 25], [29, 25]); a.d(INKC, [20, 32], [22, 34], [24, 34], [26, 34], [28, 32]); })]) }],
    steed_woodlouse: [{ label: 'Retired Giant Woodlouse', src: () => art48([layer(a => { a.e(24, 27, 19, 11, '#64748b').line(15, 18, 15, 36, '#334155', 2).line(24, 16, 24, 37, '#334155', 2).line(33, 18, 33, 36, '#334155', 2); a.r(19, 14, 10, 5, '#92400e'); a.d('#ffffff', [9, 26]).d(INKC, [8, 26]); [11, 17, 23, 29, 35].forEach(x => a.r(x, 37, 3, 5, '#475569')); })]) }],
    steed_pogo: [{ label: 'Sentient Pogo Stick', src: () => art48([layer(a => { a.r(12, 8, 24, 4, '#dc2626').r(22, 12, 4, 24, '#94a3b8').r(17, 20, 14, 3, '#cbd5e1').r(17, 26, 14, 3, '#cbd5e1').r(19, 36, 10, 4, '#1e293b'); a.dr(20, 14, 2, 2, '#ffffff').dr(26, 14, 2, 2, '#ffffff').spark(24, 42, '#facc15'); })]) }],
    steed_mower: [{ label: 'NEW · Overclocked Lawnmower', src: () => art48([layer(a => { a.line(10, 10, 17, 24, '#94a3b8', 3).r(14, 22, 24, 12, '#dc2626').r(18, 15, 12, 8, '#facc15'); a.e(17, 36, 5, 5, '#1e293b').e(35, 36, 4, 4, '#1e293b'); a.spark(38, 18, '#f97316').spark(42, 28, '#22c55e'); })]) }],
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
    })]) }]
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
    pet_potassium:['..KK........KK..','.KOOOKKKKKKOOOK.','.KOOKSSSSSSKOOK.','.KOOKSWSSWSKOOK.','.KOOOKSKKSKOOOK.','..KKKSSSSSSKKK..','....KSSKKSSK....','....KSSSSSSK....','.....KKKKKK.....','...C........C...','................','................'],
    pet_saltcrystal:['......KKKK......','....KKWWWWKK....','...KWWccccWWK...','..KWccWWWWccWK..','..KWcWKWWKWcWK..','..KWccWWWWccWK..','..KWWccKKccWWK..','...KWWccccWWK...','....KKWWWWKK....','......KKKK......','................','................'],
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
    bee:'den_bee', celery:'den_celery', plasmid:'den_plasmid', fern:'den_fern', lithium:'den_lithium', penny:'den_penny', badger:'den_badger', protractor:'den_protractor', margin:'den_margin',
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
    if (p.gogglesQuest) { const a = resolve('boss', 'new_gogglesmob'); if (a[0]) return { src: a[0].src, sz: 38 }; }
    if (p.cakeLabCity && typeof ADV !== 'undefined' && ADV.icon) return { src: ADV.icon('prof'), sz: 36 };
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
    const k = id === 'kevin' ? 'kevin_electron' : 'lost_examiner';
    const a = resolve('npc', k);
    return a[0] ? a[0].src : '';
  }

  return { NPCS, BOSSES, WORLD, MINI, resolve, mini, poiSprite, gateSprite, roamerSprite };
})();
