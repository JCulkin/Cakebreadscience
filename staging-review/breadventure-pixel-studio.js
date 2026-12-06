/* Breadventure Land — High-Detail Auto-Outlined & 3-Tone-Shaded Pixel Art Studio
   Uses the exact same layered outline + top-left directional shading algorithm as
   breadventure/adventurer-pixel.js (PIXEL), scaled for 42x54 NPCs and 48x48 bosses,
   guildhalls, landmarks, steeds, lunchbox items, and charms — with multiple variants
   (V1 / V2 / V3) for every major concept! */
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

  /* Shared 42x54 humanoid helper (exact Adventurer proportions: head x13-26 y5-18, torso y19-28, legs y29-38, OY=12) */
  function char42(layers) { return renderLayers(42, 54, layers, 1, 12); }
  function art48(layers) { return renderLayers(48, 48, layers, 0, 0); }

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
  const eyesStern = (a, eyeCol = '#dc2626', specs = true) => {
    a.d(INKC, [15, 9], [16, 9], [17, 10], [22, 10], [23, 9], [24, 9]);
    a.d(INKC, [16, 11], [17, 11], [16, 12], [17, 12], [22, 11], [23, 11], [22, 12], [23, 12]);
    a.d(eyeCol, [17, 11], [22, 11]);
    a.d(INKC, [18, 15], [19, 15], [20, 15], [21, 15]);
    if (specs) a.d('#e2e8f0', [15, 10], [18, 10], [19, 11], [20, 11], [21, 10], [24, 10], [15, 12], [18, 12], [21, 12], [24, 12]);
  };
  const eyesGlam = (a, col = '#22c55e') => {
    a.d(INKC, [16, 10], [17, 10], [16, 11], [17, 11], [16, 12], [17, 12], [22, 10], [23, 10], [22, 11], [23, 11], [22, 12], [23, 12]);
    a.d(col, [17, 11], [22, 11]).d('#ffffff', [16, 10], [22, 10]);
    a.d('#ec4899', [18, 15], [19, 16], [20, 16], [21, 15]);
    a.d('#f9a8d4', [14, 13], [25, 13]);
  };

  /* ==================== 1. HIGH-DETAIL 42x54 NPCs (3 VERSIONS EACH!) ==================== */
  const NPCS = {
    granny_mycelia: [
      {
        label: 'V1 · Toadstool Matriarch',
        src: () => char42([
          layer(a => a.e(19.5, 11, 9, 6, '#e5e7eb')), // silver hair back
          ...baseHuman('#f4cfa6', '#5c3a21'),
          layer(a => { // mossy knitted shawl & long forest skirt
            a.r(13, 19, 14, 18, '#166534').r(10, 20, 4, 8, '#22c55e').r(26, 20, 4, 8, '#22c55e');
            a.r(14, 19, 12, 5, '#4d7c0f').r(13, 21, 14, 3, '#65a30d');
            a.d('#a3e635', [15, 20], [18, 22], [22, 21], [25, 23], [16, 28], [23, 31], [19, 34]);
            a.d('#facc15', [19, 20], [20, 20]); // brass clasp
          }),
          layer(a => { // face + silver bun tufts + glasses
            a.r(12, 7, 2, 7, '#e2e8f0').r(26, 7, 2, 7, '#e2e8f0');
            eyesWarm(a, true);
          }),
          layer(a => { // HUGE spotted red-and-cream toadstool hat
            a.e(19.5, 3, 13.5, 6.5, '#dc2626').cutR(6, 7, 28, 4);
            a.r(9, 6, 22, 2, '#fef3c7'); // gills underside
            a.e(13, 1, 2.2, 1.8, '#fff7ed').e(21, -1, 2.4, 1.8, '#fff7ed').e(27, 2, 2, 1.6, '#fff7ed').e(17, 3, 1.5, 1.2, '#fff7ed');
          }),
          layer(a => { // glowing mushroom lantern + floating spore postcards
            a.line(8, 25, 8, 29, '#78350f', 1);
            a.r(5, 29, 7, 6, '#2dd4bf').r(6, 28, 5, 1, '#92400e').r(6, 35, 5, 1, '#92400e');
            a.d('#ffffff', [8, 31], [8, 32]).d('#67e8f9', [7, 31], [9, 32]);
            a.spark(33, 14, '#fde047').spark(35, 22, '#a3e635').spark(5, 16, '#67e8f9');
            a.r(31, 16, 5, 3, '#fef3c7').d('#16a34a', [33, 17]);
          })
        ])
      },
      {
        label: 'V2 · Bioluminescent Elder',
        src: () => char42([
          ...baseHuman('#e0ac69', '#1e3a8a'),
          layer(a => { // hooded teal-moss robe with root embroidery
            a.r(12, 19, 16, 19, '#0f766e').r(10, 21, 3, 8, '#115e59').r(27, 21, 3, 8, '#115e59');
            a.d('#2dd4bf', [15, 22], [16, 25], [15, 29], [24, 22], [23, 26], [24, 30], [19, 23], [20, 27], [19, 32]);
            a.d('#a3e635', [14, 35], [17, 36], [22, 36], [25, 35]);
          }),
          layer(a => {
            a.r(12, 6, 2, 8, '#f1f5f9').r(26, 6, 2, 8, '#f1f5f9');
            eyesWarm(a, false);
          }),
          layer(a => { // glowing cyan-violet shelf-mushroom hood
            a.e(19.5, 2, 12, 5.5, '#7c3aed').e(14, 4, 6, 3, '#06b6d4').e(25, 4, 6, 3, '#06b6d4');
            a.d('#67e8f9', [12, 3], [15, 2], [24, 2], [27, 3]).d('#ffffff', [19, 0], [20, 0]);
          }),
          layer(a => { // gnarled mycelium staff with glowing golden spores
            a.r(30, 8, 2, 30, '#78350f').e(31, 6, 3.5, 3, '#facc15');
            a.d('#ffffff', [31, 5]).spark(31, 1, '#a3e635').spark(36, 9, '#67e8f9').spark(6, 19, '#fde047');
          })
        ])
      },
      {
        label: 'V3 · Cosy Herbalist',
        src: () => char42([
          ...baseHuman('#f8d0a8', '#78350f'),
          layer(a => { // apron + patchwork herbalist dress
            a.r(13, 19, 14, 18, '#854d0e').r(15, 21, 10, 15, '#fef3c7');
            a.r(10, 20, 4, 7, '#a16207').r(26, 20, 4, 7, '#a16207');
            a.d('#16a34a', [17, 25], [18, 26], [21, 25], [22, 26]).d('#dc2626', [18, 24], [22, 24]);
          }),
          layer(a => { eyesWarm(a, true); }),
          layer(a => { // wide straw sunhat sprouting mini golden chanterelles
            a.r(7, 4, 26, 3, '#d97706').e(19.5, 2, 8, 3.5, '#f59e0b');
            a.r(12, 3, 16, 1, '#166534');
            a.e(12, 0, 2.5, 1.5, '#facc15').e(26, -1, 3, 1.8, '#ef4444').d('#fff', [26, -1]);
          }),
          layer(a => { // wicker basket overflowing with mushrooms
            a.r(27, 25, 9, 7, '#b45309').d('#fde68a', [29, 27], [31, 27], [33, 27], [30, 29], [32, 29]);
            a.e(29, 23, 2.2, 1.8, '#dc2626').e(33, 23, 2.5, 1.8, '#2dd4bf').d('#fff', [29, 23], [33, 23]);
          })
        ])
      }
    ],

    kevin_electron: [
      {
        label: 'V1 · Anxious Cyan Orb',
        src: () => char42([
          layer(a => { // tilted orbital rings behind
            a.line(4, 24, 35, 12, '#38bdf8', 1).line(6, 10, 34, 28, '#67e8f9', 1);
            a.spark(6, 10, '#ffffff').spark(35, 12, '#fde047');
          }),
          layer(a => { // big luminous electric-cyan body
            a.e(19.5, 18, 10, 10, '#06b6d4');
            a.e(18, 15, 5, 4, '#67e8f9');
            a.d('#ffffff', [15, 12], [16, 12], [15, 13]);
            // big worried eyes
            a.dr(14, 15, 4, 5, '#ffffff').dr(21, 15, 4, 5, '#ffffff');
            a.dr(16, 17, 2, 3, INKC).dr(22, 17, 2, 3, INKC);
            a.d('#ffffff', [16, 17], [22, 17]);
            a.d(INKC, [14, 13], [15, 12], [24, 12], [25, 13]); // worried brows
            a.d(INKC, [18, 22], [19, 21], [20, 21], [21, 22]); // anxious little o-mouth
          }),
          layer(a => { // knitted yellow scarf & tiny dangling legs
            a.r(12, 26, 15, 3, '#facc15').r(22, 28, 3, 6, '#f59e0b');
            a.d('#dc2626', [14, 27], [18, 27], [22, 27], [23, 31]);
            a.r(15, 30, 3, 5, '#0891b2').r(21, 30, 3, 5, '#0891b2');
          }),
          layer(a => { // tiny rolled parchment map in hand
            a.r(6, 20, 5, 8, '#fef3c7').d('#b45309', [7, 22], [9, 23], [8, 25]).d('#dc2626', [8, 24]);
          })
        ])
      },
      {
        label: 'V2 · Spark Sprite (Goggles)',
        src: () => char42([
          layer(a => {
            a.e(19.5, 17, 9, 9, '#38bdf8');
            a.tri(15, 3, 6, 3, '#67e8f9').tri(20, 1, 7, 3, '#38bdf8').tri(25, 4, 5, 2, '#67e8f9'); // electric hair tufts
            a.r(15, 26, 9, 8, '#0284c7').r(14, 34, 4, 4, '#facc15').r(21, 34, 4, 4, '#facc15'); // sneakers!
          }),
          layer(a => { // oversized brass lab goggles
            a.e(16, 16, 3.2, 3, '#fef08a').e(23, 16, 3.2, 3, '#fef08a').r(19, 15, 2, 2, '#92400e');
            a.d(INKC, [16, 16], [23, 16]).d('#ffffff', [15, 15], [22, 15]);
            a.d(INKC, [18, 21], [19, 22], [20, 22], [21, 21]);
          }),
          layer(a => { // floating minus-charge badge above head
            a.e(31, 6, 4, 4, '#1e3a8a').dr(29, 6, 5, 1, '#facc15');
            a.spark(7, 12, '#67e8f9').spark(33, 24, '#facc15');
          })
        ])
      },
      {
        label: 'V3 · Valence Postman',
        src: () => char42([
          layer(a => {
            a.e(19.5, 19, 9.5, 9, '#22d3ee');
            a.r(15, 28, 3, 7, '#0e7490').r(21, 28, 3, 7, '#0e7490');
            a.dr(15, 16, 3, 4, '#fff').dr(21, 16, 3, 4, '#fff').dr(16, 17, 2, 2, INKC).dr(22, 17, 2, 2, INKC);
            a.d(INKC, [18, 22], [19, 23], [20, 23], [21, 22]);
          }),
          layer(a => { // postal cap
            a.r(12, 8, 15, 4, '#1d4ed8').r(21, 11, 8, 2, '#1e3a8a').d('#facc15', [18, 9], [19, 9], [20, 9]);
          }),
          layer(a => { // leather satchel bursting with letters
            a.r(24, 21, 9, 8, '#92400e').r(26, 18, 5, 4, '#fff7ed').d('#dc2626', [28, 20]);
            a.spark(8, 14, '#67e8f9').spark(34, 12, '#fde047');
          })
        ])
      }
    ],

    duchess_isotope: [
      {
        label: 'V1 · Emerald-Tiara Noble',
        src: () => char42([
          layer(a => a.e(19.5, 10, 9.5, 7, '#4c1d95')), // flowing violet hair
          ...baseHuman('#ffe0bd', '#581c87'),
          layer(a => { // regal deep-violet ballgown + lime glow trim
            a.r(14, 19, 12, 8, '#6d28d9').r(11, 27, 18, 12, '#581c87');
            a.r(10, 20, 4, 6, '#7c3aed').r(26, 20, 4, 6, '#7c3aed');
            a.r(13, 18, 14, 2, '#f8fafc'); // high lace collar
            a.d('#a3e635', [19, 22], [20, 22], [14, 36], [17, 37], [20, 36], [23, 37], [26, 36]);
          }),
          layer(a => {
            a.r(12, 6, 2, 9, '#5b21b6').r(26, 6, 2, 9, '#5b21b6');
            eyesGlam(a, '#84cc16');
          }),
          layer(a => { // glowing lime-green crystalline tiara + orbiting pearls
            a.r(13, 3, 14, 2, '#facc15').tri(16, -2, 5, 2, '#84cc16').tri(20, -4, 7, 2, '#a3e635').tri(24, -2, 5, 2, '#84cc16');
            a.spark(7, 10, '#a3e635').spark(33, 8, '#84cc16').spark(35, 22, '#4ade80');
          }),
          layer(a => { // sparkling Geiger fan in hand
            a.tri(8, 21, 7, 5, '#c4b5fd').d('#a3e635', [8, 23], [6, 25], [10, 25]);
          })
        ])
      },
      {
        label: 'V2 · Half-Life Countessa',
        src: () => char42([
          layer(a => a.r(11, 5, 18, 14, '#1e1b4b')),
          ...baseHuman('#f8d0a8', '#312e81'),
          layer(a => { // Victorian plum bustle with turquoise decay stripes
            a.r(13, 19, 14, 19, '#4c1d95').r(9, 28, 22, 10, '#3b0764');
            a.d('#2dd4bf', [15, 20], [16, 23], [17, 26], [24, 20], [23, 23], [22, 26], [12, 34], [20, 34], [28, 34]);
          }),
          layer(a => {
            eyesGlam(a, '#2dd4bf');
            a.e(23, 11, 2.5, 2.5, '#67e8f9').d('#ffffff', [22, 10]); // glowing crystal monocle!
          }),
          layer(a => { // tall atomic-orbit fascinator hat
            a.e(19.5, 2, 9, 3, '#3b0764').e(20, -2, 3, 3, '#2dd4bf');
            a.spark(11, -1, '#67e8f9').spark(29, -1, '#a3e635');
          })
        ])
      },
      {
        label: 'V3 · Alchemy Salon Duchess',
        src: () => char42([
          layer(a => a.e(19.5, 9, 9, 6, '#a21caf')),
          ...baseHuman('#e0ac69', '#4c1d95'),
          layer(a => { // sleek amethyst cape over gold waistcoat
            a.r(10, 19, 20, 18, '#7e22ce').r(16, 20, 8, 12, '#f59e0b');
            a.d('#84cc16', [19, 22], [20, 22], [19, 23], [20, 23]); // glowing brooch
          }),
          layer(a => { eyesGlam(a, '#a3e635'); }),
          layer(a => { // glowing crystal goblet
            a.r(6, 20, 5, 5, '#4ade80').r(8, 25, 1, 4, '#facc15').r(6, 29, 5, 1, '#facc15');
            a.spark(8, 16, '#a3e635').spark(33, 14, '#c084fc');
          })
        ])
      }
    ],

    lord_rote: [
      {
        label: 'V1 · The Iron Examiner',
        src: () => char42([
          ...baseHuman('#e5e7eb', '#111827'),
          layer(a => { // tall, severe charcoal academic robes + side high-collar wings
            a.r(12, 19, 16, 20, '#334155').r(9, 10, 4, 11, '#1e293b').r(27, 10, 4, 11, '#1e293b');
            a.r(17, 19, 6, 20, '#1e293b').d('#dc2626', [19, 21], [20, 21], [19, 25], [20, 25], [19, 29], [20, 29]);
          }),
          layer(a => { // severe slicked grey hair + narrow glinting specs
            a.r(13, 3, 14, 4, '#475569').r(13, 7, 1, 3, '#475569').r(26, 7, 1, 3, '#475569');
            eyesStern(a, '#ef4444', true);
          }),
          layer(a => { // iron-bound grey ledger (left) + giant red marking quill (right)
            a.r(27, 20, 9, 12, '#64748b').dr(28, 22, 7, 8, '#cbd5e1').d('#dc2626', [30, 24], [32, 24], [31, 25], [30, 26], [32, 26]);
            a.line(6, 10, 11, 27, '#dc2626', 2).line(4, 12, 8, 18, '#f87171', 2).d('#ffffff', [11, 27]);
          })
        ])
      },
      {
        label: 'V2 · The Clockwork Pedant',
        src: () => char42([
          ...baseHuman('#f1f5f9', '#0f172a'),
          layer(a => { // crisp grey uniform with brass ruler epaulettes & red sash
            a.r(13, 19, 14, 19, '#475569').r(9, 19, 4, 3, '#f59e0b').r(27, 19, 4, 3, '#f59e0b');
            a.line(14, 20, 25, 32, '#b91c1c', 2);
          }),
          layer(a => { eyesStern(a, '#f59e0b', true); }),
          layer(a => { // rigid academic mortarboard cap
            a.r(8, 2, 24, 3, '#1e293b').r(14, 4, 12, 3, '#334155').line(30, 5, 31, 13, '#dc2626', 1);
          }),
          layer(a => { // giant red X stamp
            a.r(4, 24, 8, 5, '#b91c1c').r(7, 18, 2, 6, '#78350f').d('#ffffff', [6, 26], [9, 26]);
          })
        ])
      },
      {
        label: 'V3 · The Grey Shadow-Dean',
        src: () => char42([
          layer(a => { // sweeping hooded monochrome cloak
            a.tri(19.5, 0, 39, 14, '#1f2937');
            a.r(14, 7, 12, 10, '#0f172a'); // dark shadow under hood
            a.d('#ef4444', [16, 11], [17, 11], [22, 11], [23, 11]); // glowing red eyes
            a.d('#9ca3af', [13, 21], [13, 27], [13, 33], [26, 21], [26, 27], [26, 33]);
          }),
          layer(a => { // floating blank exam pages orbiting
            a.r(3, 14, 6, 8, '#f8fafc').d('#dc2626', [5, 17], [7, 17]);
            a.r(31, 18, 6, 8, '#f8fafc').d('#dc2626', [33, 21], [35, 21]);
          })
        ])
      }
    ],

    sourdough_starter: [
      {
        label: 'V1 · Antique Cellar Jar',
        src: () => char42([
          layer(a => { // antique glass jar filled with golden bubbling sourdough
            a.r(9, 10, 22, 26, '#bae6fd').cut([9, 10], [30, 10], [9, 35], [30, 35]);
            a.r(11, 15, 18, 19, '#fef08a').e(16, 15, 5, 3, '#fde047').e(24, 14, 5, 3, '#fef9c3');
            a.d('#ffffff', [11, 14], [11, 18], [11, 22], [11, 26]); // glass gleam
            a.d('#f59e0b', [14, 27], [24, 29], [19, 31], [26, 22]); // air bubbles
            // huge friendly googly eyes
            a.e(16, 22, 3.2, 3.2, '#ffffff').e(24, 22, 3.2, 3.2, '#ffffff');
            a.dr(16, 21, 2, 2, INKC).dr(23, 22, 2, 2, INKC);
            a.d(INKC, [18, 28], [19, 29], [20, 29], [21, 29], [22, 28]); // happy smile
          }),
          layer(a => { // tilted brass-clasp lid + golden yeast wisps
            a.line(9, 8, 28, 3, '#94a3b8', 3).r(28, 8, 3, 6, '#d97706');
            a.spark(17, 1, '#fde047').spark(23, -3, '#fbbf24').spark(11, -1, '#fef08a');
          })
        ])
      },
      {
        label: 'V2 · Ancient Crowned Crock',
        src: () => char42([
          layer(a => { // stoneware fermentation crock + overflowing frothy beard
            a.r(8, 14, 24, 22, '#92400e').r(10, 16, 20, 4, '#b45309');
            a.e(19.5, 13, 12, 5, '#fef3c7').e(14, 16, 5, 4, '#fde68a').e(25, 16, 5, 4, '#fde68a');
            a.e(16, 13, 2.5, 2.5, '#fff').e(23, 13, 2.5, 2.5, '#fff').d(INKC, [16, 13], [23, 13]);
            a.d('#f59e0b', [12, 24], [16, 24], [20, 24], [24, 24], [28, 24]);
          }),
          layer(a => { // giant wooden spoon sticking out like a sceptre
            a.line(25, 10, 34, -2, '#d97706', 2).e(34, -3, 3.5, 2.5, '#b45309');
            a.spark(10, 4, '#fde047').spark(20, 2, '#facc15');
          })
        ])
      },
      {
        label: 'V3 · Pocket Familiar Jar',
        src: () => char42([
          layer(a => {
            a.e(19.5, 23, 9, 10, '#e0f2fe').e(19.5, 25, 7.5, 7.5, '#fef08a');
            a.r(7, 22, 4, 3, '#fef08a').r(28, 22, 4, 3, '#fef08a'); // waving tiny dough arms!
            a.e(16, 23, 2.4, 2.4, '#fff').e(23, 23, 2.4, 2.4, '#fff').d(INKC, [16, 23], [23, 23]);
            a.d('#f472b6', [14, 26], [25, 26]).d(INKC, [18, 27], [19, 28], [20, 28], [21, 27]);
          }),
          layer(a => { // red-and-white gingham cloth lid askew
            a.r(12, 11, 15, 4, '#dc2626').d('#ffffff', [14, 12], [18, 12], [22, 12], [16, 13], [20, 13], [24, 13]);
            a.spark(19, 5, '#fde047');
          })
        ])
      }
    ],

    beaker_moth: [
      {
        label: 'V1 · Baron Von Beaker',
        src: () => char42([
          ...baseHuman('#e0f2fe', '#1f2937'),
          layer(a => { // plum Victorian frock coat + gold buttons
            a.r(13, 19, 14, 17, '#7f1d1d').r(10, 20, 4, 8, '#991b1b').r(26, 20, 4, 8, '#991b1b');
            a.r(18, 19, 4, 12, '#fef3c7').d('#facc15', [19, 22], [19, 25], [19, 28]);
          }),
          layer(a => { // bubbling conical flask head + grand curled moustache!
            a.r(17, -2, 6, 6, '#e0f2fe').tri(19.5, 3, 15, 9, '#bae6fd');
            a.tri(19.5, 9, 9, 8, '#f59e0b'); // amber bubbling liquid
            a.d('#ffffff', [15, 11], [16, 8], [22, 12]);
            a.e(16, 10, 2.2, 2.2, '#fff').e(23, 10, 2.2, 2.2, '#fff').d(INKC, [16, 10], [23, 10]);
            a.r(13, 14, 14, 2, '#f8fafc').f('#f8fafc', [12, 13], [27, 13]); // grand moustache
            a.spark(20, -6, '#fde047').spark(17, -4, '#a3e635');
          })
        ])
      },
      {
        label: 'V2 · The Lightbulb Moth',
        src: () => char42([
          layer(a => { // wide golden-cream moth wings with eye-spots
            a.e(9, 20, 8, 11, '#fde68a').e(30, 20, 8, 11, '#fde68a');
            a.e(7, 16, 3, 3, '#b45309').e(32, 16, 3, 3, '#b45309');
            a.d('#facc15', [7, 16], [32, 16]);
          }),
          layer(a => { // fluffy moth body + tweed waistcoat
            a.e(19.5, 12, 6, 5.5, '#fef3c7').r(14, 18, 11, 16, '#92400e').r(15, 17, 9, 3, '#fef3c7');
            a.line(15, 6, 11, 1, '#d97706', 2).line(24, 6, 28, 1, '#d97706', 2); // feathery antennae
            a.e(17, 12, 2.2, 2.2, '#fff').e(22, 12, 2.2, 2.2, '#fff').d(INKC, [17, 12], [22, 12]);
            a.d('#64748b', [15, 11], [19, 12], [20, 12], [24, 11]); // reading glasses
          }),
          layer(a => { // glowing filament lantern
            a.e(33, 28, 4.5, 5, '#fef08a').r(31, 22, 5, 2, '#b45309');
            a.d('#ffffff', [33, 27], [33, 28]).spark(33, 20, '#facc15');
          })
        ])
      },
      {
        label: 'V3 · Filament Mystic Moth',
        src: () => char42([
          layer(a => {
            a.e(9, 21, 8, 10, '#4338ca').e(30, 21, 8, 10, '#4338ca');
            a.d('#38bdf8', [6, 18], [8, 22], [33, 18], [31, 22]).d('#f472b6', [7, 24], [32, 24]);
          }),
          layer(a => {
            a.e(19.5, 22, 6.5, 9, '#fef08a').e(19.5, 11, 5.5, 5, '#e0e7ff');
            a.d('#ffffff', [19, 20], [20, 21], [19, 23], [20, 24]); // glowing tungsten thorax!
            a.e(17, 11, 2, 2, '#facc15').e(22, 11, 2, 2, '#facc15').d(INKC, [17, 11], [22, 11]);
            a.spark(19, 2, '#fde047').spark(6, 10, '#67e8f9').spark(34, 10, '#f472b6');
          })
        ])
      }
    ],

    /* Supporting Cast (42x54 true PIXEL-engine characters!) */
    tidy_monarch: [
      {
        label: '42×54 · Tidy Monarch',
        src: () => char42([
          ...baseHuman('#f8d0a8', '#1e3a8a'),
          layer(a => { a.r(13, 19, 14, 18, '#2563eb').r(10, 20, 4, 7, '#1d4ed8').r(26, 20, 4, 7, '#1d4ed8').r(13, 35, 14, 3, '#f8fafc').d('#facc15', [19, 22], [20, 22], [19, 26], [20, 26]); }),
          layer(a => { eyesStern(a, '#38bdf8', false); a.r(13, 1, 14, 4, '#facc15').f('#facc15', [14, -1], [19, -2], [20, -2], [25, -1]).d('#ef4444', [19, 2], [20, 2]); }),
          layer(a => { a.r(3, 24, 9, 5, '#cbd5e1').r(5, 21, 5, 3, '#1e293b').spark(7, 18, '#67e8f9'); }) // royal clothes iron!
        ])
      }
    ],
    librarian: [
      {
        label: '42×54 · Librarian',
        src: () => char42([
          layer(a => { // floating stack of ancient textbooks with stern spectacles!
            a.r(9, 4, 22, 6, '#b91c1c').dr(11, 6, 18, 2, '#fef3c7');
            a.r(7, 11, 26, 8, '#1d4ed8').dr(9, 13, 22, 4, '#fef3c7');
            a.e(15, 15, 2.5, 2.5, '#67e8f9').e(24, 15, 2.5, 2.5, '#67e8f9').d(INKC, [15, 15], [24, 15]).d(INKC, [18, 15], [21, 15]);
            a.r(10, 20, 20, 6, '#15803d').dr(12, 22, 16, 2, '#fef3c7');
            a.r(8, 27, 24, 7, '#7c3aed').dr(10, 29, 20, 3, '#fef3c7');
            a.spark(5, 18, '#fde047').spark(35, 14, '#67e8f9');
          })
        ])
      }
    ],
    twinshop: [
      {
        label: '42×54 · Captains Till & Bell',
        src: () => char42([
          layer(a => { // wide shared striped shopkeeper coat + two distinct bickering heads!
            a.r(10, 19, 20, 17, '#dc2626').dr(14, 19, 3, 17, '#ffffff').dr(23, 19, 3, 17, '#ffffff').r(14, 36, 4, 4, '#1e293b').r(22, 36, 4, 4, '#1e293b');
            a.r(8, 7, 11, 11, '#f1c27d').r(21, 7, 11, 11, '#f1c27d'); // two heads!
            a.r(7, 4, 13, 4, '#92400e').r(20, 4, 13, 4, '#1d4ed8'); // matching merchant caps
            a.d(INKC, [11, 11], [15, 11], [12, 15], [13, 16], [14, 15]); // Till smiling!
            a.d(INKC, [24, 11], [28, 11], [25, 15], [26, 15], [27, 15]); // Bell grumpy!
            a.e(20, 27, 3.5, 3.5, '#facc15'); // gold coin badge
          })
        ])
      }
    ],
    plumb_bob: [
      {
        label: '42×54 · Sgt Plumb-Bob',
        src: () => char42([
          ...baseHuman('#e0ac69', '#78350f'),
          layer(a => { a.r(13, 19, 14, 17, '#b45309').r(10, 20, 4, 7, '#d97706').r(26, 20, 4, 7, '#d97706').d('#facc15', [14, 20], [25, 20], [19, 24], [20, 24]); }),
          layer(a => { eyesStern(a, '#1e293b', false); a.r(11, 2, 18, 4, '#f59e0b').r(13, 0, 14, 3, '#d97706'); }), // brass helmet!
          layer(a => { a.line(31, 22, 31, 31, '#e2e8f0', 1).tri(31, 31, 6, 3, '#facc15'); }) // hanging brass plumb-bob!
        ])
      }
    ],
    pip_enzyme: [
      {
        label: '42×54 · Pip the Alchemist',
        src: () => char42([
          ...baseHuman('#f8d0a8', '#166534'),
          layer(a => { a.r(13, 19, 14, 17, '#ffffff').r(15, 21, 10, 14, '#16a34a').d('#a3e635', [17, 25], [22, 25], [19, 28], [20, 28]); }),
          layer(a => { eyesWarm(a, false); a.e(19.5, 2, 8, 5, '#ffffff').r(13, 4, 14, 2, '#16a34a'); }), // chef hat with green band!
          layer(a => { a.r(5, 20, 4, 10, '#e0f2fe').r(6, 25, 2, 5, '#ea580c').spark(7, 16, '#facc15'); }) // Benedict's test tube!
        ])
      }
    ],
    barnaby_pigeon: [
      {
        label: '42×54 · Barnaby Pigeon',
        src: () => char42([
          layer(a => { // plump grey aviator pigeon with brass goggles & red post-satchel!
            a.e(19.5, 24, 10, 11, '#94a3b8').e(19.5, 11, 7, 6.5, '#cbd5e1').r(13, 16, 13, 3, '#16a34a'); // iridescent neck!
            a.r(26, 10, 5, 3, '#f59e0b'); // orange beak
            a.e(17, 10, 2.8, 2.5, '#67e8f9').e(23, 10, 2.8, 2.5, '#67e8f9').d(INKC, [17, 10], [23, 10]); // aviator goggles!
            a.r(14, 22, 11, 9, '#b91c1c').d('#fef3c7', [18, 24], [19, 24], [20, 24]); // post bag
            a.line(16, 35, 14, 40, '#f97316', 2).line(23, 35, 25, 40, '#f97316', 2);
          })
        ])
      }
    ]
  };

  /* ==================== 2. HIGH-DETAIL 48x48 BOSSES & MONSTERS (2-3 VERSIONS EACH!) ==================== */
  const BOSSES = {
    crumbmaw: [
      {
        label: 'V1 · Awake Volcano Drake',
        src: () => art48([
          layer(a => { // spread crimson dragon wings
            a.tri(10, 8, 20, 9, '#b91c1c').tri(38, 8, 20, 9, '#b91c1c');
            a.d('#fb7185', [8, 16], [11, 14], [37, 14], [40, 16]);
          }),
          layer(a => { // body, glowing furnace belly, clawed legs
            a.e(24, 28, 11, 12, '#dc2626').e(24, 30, 7, 8, '#facc15').e(24, 31, 4.5, 5, '#fb923c');
            a.r(14, 36, 6, 8, '#991b1b').r(28, 36, 6, 8, '#991b1b');
            a.d('#ffffff', [15, 43], [17, 43], [19, 43], [29, 43], [31, 43], [33, 43]);
          }),
          layer(a => { // fierce head + flame-crowned horns + roaring jaw
            a.e(24, 14, 9, 7, '#dc2626').r(17, 17, 14, 5, '#991b1b');
            a.tri(17, 2, 7, 3, '#f97316').tri(31, 2, 7, 3, '#f97316');
            a.d('#facc15', [17, 5], [31, 5]).spark(17, 2, '#fef08a').spark(31, 2, '#fef08a');
            a.dr(18, 12, 3, 3, '#facc15').dr(27, 12, 3, 3, '#facc15').d(INKC, [20, 13], [27, 13]);
            a.dr(19, 19, 10, 2, '#f97316').d('#ffffff', [19, 18], [22, 18], [25, 18], [28, 18]);
          })
        ])
      },
      {
        label: 'V2 · Tri-Science Barrier (Phase 2)',
        src: () => art48([
          layer(a => { // translucent cyan barrier aura ring
            a.e(24, 24, 22, 21, '#38bdf8').cutR(6, 7, 36, 34);
          }),
          layer(a => {
            a.tri(12, 12, 16, 7, '#b91c1c').tri(36, 12, 16, 7, '#b91c1c');
            a.e(24, 27, 9, 10, '#dc2626').e(24, 29, 5.5, 6, '#facc15');
            a.e(24, 15, 7.5, 6, '#dc2626').dr(19, 14, 3, 2, '#facc15').dr(26, 14, 3, 2, '#facc15');
          }),
          layer(a => { // 3 orbiting Bio / Chem / Phys ward orbs!
            a.e(8, 22, 5, 5, '#22c55e').d('#ffffff', [7, 20]); // Bio
            a.e(40, 22, 5, 5, '#a855f7').d('#ffffff', [39, 20]); // Chem
            a.e(24, 6, 5, 5, '#38bdf8').d('#ffffff', [23, 4]); // Phys
            a.spark(8, 15, '#a3e635').spark(40, 15, '#e879f9').spark(24, 1, '#ffffff');
          })
        ])
      },
      {
        label: 'V3 · Cooling Furnace (Woolly Scarf!)',
        src: () => art48([
          layer(a => {
            a.tri(11, 13, 15, 7, '#991b1b').tri(37, 13, 15, 7, '#991b1b');
            a.e(24, 29, 10, 10, '#dc2626').e(24, 31, 6, 6, '#93c5fd'); // cooling blue belly!
            a.e(24, 15, 8.5, 6.5, '#dc2626').dr(19, 13, 3, 3, '#fff').dr(26, 13, 3, 3, '#fff').d(INKC, [20, 14], [27, 14]);
          }),
          layer(a => { // enormous striped woolly scarf + icicle on nose
            a.r(13, 20, 22, 5, '#facc15').r(27, 23, 6, 11, '#eab308');
            a.dr(16, 20, 3, 5, '#1d4ed8').dr(23, 20, 3, 5, '#1d4ed8').dr(27, 27, 6, 2, '#1d4ed8');
            a.tri(24, 19, 5, 2, '#bae6fd').spark(10, 8, '#e0f2fe').spark(38, 10, '#bae6fd');
          })
        ])
      }
    ],

    pentahydrate: [
      {
        label: 'V1 · Hydrated Blue Titan',
        src: () => art48([
          layer(a => { // towering jagged electric-blue CuSO4.5H2O crystal golem
            a.tri(24, 2, 16, 8, '#0284c7').tri(13, 10, 18, 7, '#0ea5e9').tri(35, 10, 18, 7, '#0ea5e9');
            a.r(14, 16, 20, 20, '#0284c7').r(8, 20, 7, 16, '#0369a1').r(33, 20, 7, 16, '#0369a1');
            a.r(15, 35, 7, 10, '#0369a1').r(26, 35, 7, 10, '#0369a1');
            a.d('#67e8f9', [22, 8], [23, 11], [12, 16], [34, 16], [18, 22], [29, 25], [20, 30]);
            a.d('#ffffff', [24, 6], [13, 14], [35, 14]);
            a.dr(18, 20, 4, 3, '#ffffff').dr(26, 20, 4, 3, '#ffffff').d('#38bdf8', [19, 21], [27, 21]);
            a.spark(7, 12, '#67e8f9').spark(41, 14, '#ffffff');
          })
        ])
      },
      {
        label: 'V2 · Heating / Dehydrating',
        src: () => art48([
          layer(a => {
            a.tri(24, 4, 14, 8, '#0284c7').tri(13, 12, 16, 7, '#e2e8f0').tri(35, 12, 16, 7, '#f1f5f9'); // crumbling white shoulders!
            a.r(14, 16, 20, 20, '#0ea5e9').r(16, 35, 6, 9, '#0369a1').r(26, 35, 6, 9, '#cbd5e1');
            a.line(18, 16, 28, 32, '#f97316', 2).line(28, 18, 20, 28, '#facc15', 1); // glowing heat fissures!
            a.dr(18, 20, 4, 3, '#fef08a').dr(26, 20, 4, 3, '#fef08a');
            a.spark(10, 10, '#ffffff').spark(39, 10, '#f97316').spark(24, 43, '#f97316');
          })
        ])
      },
      {
        label: 'V3 · Weak Anhydrous White',
        src: () => art48([
          layer(a => {
            a.e(24, 24, 13, 12, '#f1f5f9').e(14, 32, 6, 5, '#e2e8f0').e(34, 32, 6, 5, '#e2e8f0');
            a.r(13, 35, 22, 6, '#cbd5e1'); // crumbling powder pile
            a.dr(18, 21, 3, 3, '#475569').dr(27, 21, 3, 3, '#475569').d('#94a3b8', [21, 27], [22, 28], [25, 28], [26, 27]);
            a.spark(11, 15, '#ffffff').spark(37, 17, '#e2e8f0');
          })
        ])
      }
    ],

    late_mayor: [
      {
        label: 'V1 · Pocket-Watch Gentleman',
        src: () => art48([
          layer(a => { // Victorian waistcoat, coattails & frantic running legs
            a.r(16, 24, 16, 13, '#1e293b').r(19, 25, 10, 11, '#b91c1c').d('#facc15', [23, 27], [23, 30], [23, 33]);
            a.line(18, 37, 13, 44, '#0f172a', 3).line(29, 37, 35, 43, '#0f172a', 3);
            a.line(16, 27, 8, 22, '#1e293b', 3).line(32, 27, 40, 21, '#1e293b', 3);
          }),
          layer(a => { // oversized ornate brass pocket-watch head!
            a.r(21, 2, 6, 4, '#f59e0b').e(24, 15, 11, 10, '#d97706').e(24, 15, 8.5, 7.5, '#fffbeb');
            a.line(24, 15, 24, 9, INKC, 2).line(24, 15, 30, 15, INKC, 2); // clock hands
            a.line(17, 18, 31, 18, '#78350f', 2); // frantic handlebar moustache
            a.d(INKC, [20, 12], [28, 12]);
            a.e(7, 14, 4, 4, '#f59e0b').e(41, 15, 4, 4, '#f59e0b'); // orbiting gears!
          })
        ])
      },
      {
        label: 'V2 · Pendulum Overdrive',
        src: () => art48([
          layer(a => {
            a.e(24, 24, 21, 20, '#fef08a').cutR(7, 7, 34, 34); // golden time-wave aura
          }),
          layer(a => {
            a.r(16, 24, 16, 15, '#312e81').r(20, 25, 8, 12, '#f59e0b');
            a.e(24, 14, 10, 9.5, '#f59e0b').e(24, 14, 7.5, 7, '#ffffff');
            a.line(24, 14, 19, 10, '#dc2626', 2).line(24, 14, 29, 11, '#dc2626', 2);
            a.e(7, 29, 5, 5, '#facc15').e(41, 29, 5, 5, '#facc15'); // twin chimes!
            a.spark(24, 2, '#facc15').spark(6, 12, '#38bdf8').spark(42, 12, '#38bdf8');
          })
        ])
      }
    ],

    brine_kraken: [
      {
        label: 'V1 · Electrolysis Kraken',
        src: () => art48([
          layer(a => { // foaming sea base + coiling tentacles
            a.r(4, 38, 40, 8, '#0284c7').d('#ffffff', [8, 39], [16, 40], [28, 39], [38, 40]);
            a.line(14, 26, 6, 38, '#db2777', 4).line(19, 28, 15, 40, '#ec4899', 4);
            a.line(29, 28, 33, 40, '#ec4899', 4).line(34, 26, 42, 38, '#db2777', 4);
          }),
          layer(a => { // giant magenta-teal kraken mantle + fierce yellow eyes
            a.e(24, 16, 12, 11, '#be185d').e(24, 12, 8, 6, '#ec4899');
            a.dr(17, 17, 4, 4, '#fef08a').dr(27, 17, 4, 4, '#fef08a').d(INKC, [19, 18], [28, 18]);
            a.e(24, 24, 4, 2.5, '#facc15'); // beak
          }),
          layer(a => { // copper electrolysis coils & cubic salt crystals!
            a.r(5, 16, 5, 14, '#d97706').r(38, 16, 5, 14, '#d97706');
            a.r(3, 12, 5, 5, '#f8fafc').r(40, 12, 5, 5, '#f8fafc');
            a.spark(7, 10, '#67e8f9').spark(40, 10, '#67e8f9');
          })
        ])
      },
      {
        label: 'V2 · Osmosis Tidal Surge',
        src: () => art48([
          layer(a => {
            a.e(24, 28, 19, 14, '#0891b2').e(24, 16, 11, 10, '#0f766e');
            a.dr(18, 16, 4, 4, '#67e8f9').dr(26, 16, 4, 4, '#67e8f9').d(INKC, [19, 17], [27, 17]);
            a.line(12, 24, 4, 14, '#14b8a6', 4).line(36, 24, 44, 14, '#14b8a6', 4);
            a.r(6, 33, 6, 6, '#ffffff').r(36, 33, 6, 6, '#ffffff'); // salt cubes
            a.spark(24, 4, '#67e8f9');
          })
        ])
      }
    ],

    paperclip_bagair: [
      {
        label: 'V1 · Paperclip Pretender',
        src: () => art48([
          layer(a => { // unfolded springy metallic wire gremlin!
            a.r(15, 6, 18, 4, '#cbd5e1').r(13, 8, 4, 26, '#94a3b8').r(31, 8, 4, 22, '#94a3b8');
            a.r(18, 14, 12, 4, '#cbd5e1').r(18, 14, 4, 20, '#e2e8f0').r(15, 32, 16, 4, '#94a3b8');
            a.line(13, 24, 5, 19, '#94a3b8', 3).line(35, 24, 43, 19, '#94a3b8', 3); // springy arms!
            a.line(17, 36, 13, 44, '#64748b', 3).line(29, 36, 33, 44, '#64748b', 3);
            a.e(20, 12, 3, 3, '#ffffff').e(28, 12, 3, 3, '#ffffff').d(INKC, [21, 12], [27, 12]);
            a.d('#dc2626', [22, 17], [23, 18], [24, 18], [25, 17]); // mischievous grin
          })
        ])
      },
      {
        label: 'V2 · The Bag of Air',
        src: () => art48([
          layer(a => { // smug puffed-up red-and-gold crisp packet floating on nitrogen puff!
            a.e(24, 41, 14, 4, '#e0f2fe'); // nitrogen gas cloud
            a.r(11, 5, 26, 4, '#b91c1c').r(11, 33, 26, 4, '#b91c1c'); // crimped ends
            a.e(24, 21, 14, 13, '#dc2626').e(24, 21, 9, 8, '#facc15');
            a.dr(18, 17, 4, 4, '#ffffff').dr(26, 17, 4, 4, '#ffffff').d(INKC, [20, 18], [28, 18]);
            a.d(INKC, [17, 15], [18, 15], [19, 16], [28, 16], [29, 15], [30, 15]); // smug brows
            a.d(INKC, [21, 24], [22, 25], [24, 25], [26, 24], [27, 23]); // smug smirk
            a.spark(8, 12, '#67e8f9').spark(40, 14, '#ffffff');
          })
        ])
      }
    ],

    bookwyrm_misfold: [
      {
        label: 'V1 · Overdue Book-Wyrm',
        src: () => art48([
          layer(a => { // stacked accordion textbook dragon with red overdue stamps!
            a.r(10, 6, 28, 8, '#b91c1c').dr(12, 8, 24, 4, '#fef3c7'); // top red book head
            a.dr(15, 8, 3, 3, '#facc15').dr(30, 8, 3, 3, '#facc15').d(INKC, [16, 9], [31, 9]);
            a.r(7, 15, 28, 8, '#1d4ed8').dr(9, 17, 24, 4, '#fef3c7'); // mid blue book
            a.r(13, 24, 28, 8, '#15803d').dr(15, 26, 24, 4, '#fef3c7'); // lower green book
            a.r(9, 33, 26, 8, '#7c3aed').dr(11, 35, 22, 4, '#fef3c7'); // tail purple book
            a.dr(26, 18, 6, 3, '#dc2626').dr(17, 27, 6, 3, '#dc2626'); // red OVERDUE stamps!
          })
        ])
      },
      {
        label: 'V2 · Misfolded Protein Blob',
        src: () => art48([
          layer(a => { // chaotic rainbow tangly amino-acid beads with confused cartoon eyes!
            a.e(15, 16, 7, 7, '#ef4444').e(32, 15, 7, 7, '#3b82f6').e(24, 24, 9, 8, '#facc15');
            a.e(13, 31, 7, 6, '#a855f7').e(34, 30, 7, 6, '#22c55e').e(24, 35, 7, 6, '#f97316');
            a.e(20, 22, 3.2, 3.2, '#ffffff').e(28, 23, 2.5, 2.5, '#ffffff'); // lopsided confused eyes!
            a.d(INKC, [20, 22], [28, 23]).d(INKC, [22, 28], [23, 27], [24, 28], [25, 27], [26, 28]);
            a.spark(8, 10, '#f472b6').spark(41, 12, '#a3e635');
          })
        ])
      }
    ]
  };

  /* ==================== 3. HIGH-DETAIL 48x48 STORY, FACTIONS, ZONES, STEEDS, ITEMS, MALL ==================== */
  const WORLD = {
    story_spillage: [
      {
        label: 'V1 · First Lab Hilltop Ruin',
        src: () => art48([
          layer(a => {
            a.e(24, 40, 22, 8, '#4d7c0f').r(13, 14, 22, 22, '#94a3b8').r(10, 12, 28, 4, '#64748b');
            a.e(24, 12, 10, 6, '#38bdf8').r(19, 24, 10, 12, '#1e293b');
          }),
          layer(a => { // glowing emerald-turquoise spillage wave cascading down!
            a.line(24, 14, 8, 42, '#2dd4bf', 5).line(24, 14, 38, 42, '#a3e635', 5);
            a.e(10, 38, 6, 4, '#22c55e').e(38, 38, 6, 4, '#06b6d4');
            a.spark(24, 5, '#fef08a').spark(12, 28, '#67e8f9').spark(36, 26, '#a3e635');
          })
        ])
      },
      {
        label: 'V2 · Awakened Lab Flasks',
        src: () => art48([
          layer(a => {
            a.r(11, 10, 6, 6, '#bae6fd').tri(14, 15, 18, 9, '#38bdf8').tri(14, 22, 11, 8, '#22c55e');
            a.dr(11, 24, 2, 3, '#fff').dr(16, 24, 2, 3, '#fff').d(INKC, [12, 25], [16, 25]);
            a.e(34, 26, 8, 8, '#a855f7').r(31, 13, 6, 7, '#e0f2fe');
            a.dr(31, 25, 2, 3, '#fff').dr(36, 25, 2, 3, '#fff').d(INKC, [32, 26], [36, 26]);
            a.spark(14, 5, '#a3e635').spark(34, 8, '#e879f9');
          })
        ])
      }
    ],

    story_crumbmaw_lair: [
      {
        label: 'V1 · Sleeping on Scone Hoard',
        src: () => art48([
          layer(a => { // golden scone & flask hoard mountain
            a.e(24, 39, 20, 7, '#d97706').e(14, 36, 6, 4, '#f59e0b').e(33, 36, 6, 4, '#f59e0b');
            a.r(37, 27, 5, 9, '#38bdf8').d('#ffffff', [38, 29]);
          }),
          layer(a => { // folded wings + coiled red dragon + snout + horns + Zzz
            a.tri(27, 15, 13, 8, '#991b1b'); // folded wing
            a.e(25, 28, 13, 8, '#dc2626').e(25, 30, 8, 4, '#facc15');
            a.e(13, 25, 7, 5, '#dc2626').tri(11, 17, 5, 2, '#f59e0b').tri(16, 17, 5, 2, '#f59e0b');
            a.d(INKC, [9, 25], [10, 25], [11, 25], [12, 25]); // closed sleeping eye!
            a.d('#fef08a', [18, 10], [19, 10], [20, 10], [19, 11], [18, 12], [19, 12], [20, 12]);
            a.d('#67e8f9', [23, 6], [24, 6], [25, 6], [24, 7], [23, 8], [24, 8], [25, 8]);
          })
        ])
      },
      {
        label: 'V2 · Plugging the Spillage Vent',
        src: () => art48([
          layer(a => { // glowing emerald-cyan fissure under his belly!
            a.r(4, 35, 40, 9, '#334155').line(6, 40, 42, 40, '#2dd4bf', 3).line(12, 37, 36, 37, '#a3e635', 2);
          }),
          layer(a => {
            a.tri(11, 14, 15, 6, '#991b1b').tri(37, 14, 15, 6, '#991b1b');
            a.e(24, 27, 11, 9, '#dc2626').e(24, 29, 6.5, 5, '#facc15');
            a.e(24, 14, 8, 6, '#dc2626').tri(19, 6, 5, 2, '#f59e0b').tri(29, 6, 5, 2, '#f59e0b');
            a.dr(19, 13, 3, 2, '#facc15').dr(26, 13, 3, 2, '#facc15').d(INKC, [20, 13], [27, 13]);
            a.spark(7, 31, '#67e8f9').spark(41, 31, '#a3e635');
          })
        ])
      }
    ],

    factions: [
      {
        label: 'Biology · Guildhall & Crest',
        src: () => art48([
          layer(a => { // toadstool greenhouse + green shield crest
            a.e(24, 14, 16, 9, '#dc2626').e(16, 11, 3, 2.5, '#fff7ed').e(28, 10, 3.5, 2.5, '#fff7ed').e(23, 15, 2.5, 2, '#fff7ed');
            a.r(11, 21, 26, 21, '#166534').r(14, 24, 20, 10, '#bae6fd').d('#22c55e', [18, 28], [24, 27], [29, 29]);
            a.r(20, 34, 8, 8, '#78350f').d('#facc15', [26, 38]);
            a.spark(8, 24, '#a3e635').spark(40, 22, '#67e8f9');
          })
        ])
      },
      {
        label: 'Chemistry · Guildhall & Crest',
        src: () => art48([
          layer(a => { // alchemical dome + bubbling conical spire
            a.r(21, 3, 6, 8, '#bae6fd').tri(24, 10, 14, 12, '#7c3aed');
            a.r(10, 22, 28, 20, '#334155').r(14, 26, 8, 8, '#38bdf8').r(26, 26, 8, 8, '#a855f7');
            a.r(20, 34, 8, 8, '#1e293b');
            a.spark(24, 1, '#a3e635').spark(12, 14, '#e879f9').spark(36, 14, '#67e8f9');
          })
        ])
      },
      {
        label: 'Physics · Guildhall & Crest',
        src: () => art48([
          layer(a => { // brass observatory dome + pendulum + prism beam
            a.e(24, 17, 14, 11, '#d97706').r(11, 23, 26, 19, '#92400e').e(24, 16, 6, 6, '#bae6fd');
            a.line(24, 2, 24, 9, '#facc15', 2).spark(24, 2, '#ffffff');
            a.line(24, 24, 24, 36, '#facc15', 2).e(24, 37, 4, 4, '#f59e0b');
            a.line(36, 14, 45, 11, '#ef4444', 1).line(36, 16, 45, 15, '#22c55e', 1).line(36, 18, 45, 19, '#38bdf8', 1);
          })
        ])
      },
      {
        label: 'Lord Rote · Examination Citadel',
        src: () => art48([
          layer(a => { // stark grey iron citadel with giant red banner
            a.r(8, 10, 32, 32, '#475569').r(6, 6, 8, 36, '#334155').r(34, 6, 8, 36, '#334155');
            a.r(19, 14, 10, 14, '#b91c1c').d('#ffffff', [22, 18], [25, 18], [23, 20], [24, 20], [22, 22], [25, 22]);
            a.r(19, 32, 10, 10, '#0f172a');
          })
        ])
      }
    ],

    zone_clockfields: [
      {
        label: 'V1 · Pendulum Windmill',
        src: () => art48([
          layer(a => {
            a.r(17, 18, 14, 24, '#92400e').r(21, 32, 6, 10, '#1e293b');
            a.e(24, 18, 6, 6, '#f59e0b');
            a.line(6, 6, 42, 30, '#facc15', 3).line(42, 6, 6, 30, '#facc15', 3);
            a.e(24, 18, 3, 3, '#fffbeb');
          })
        ])
      },
      {
        label: 'V2 · Grand Brass Clocktower',
        src: () => art48([
          layer(a => {
            a.tri(24, 2, 12, 9, '#d97706').r(14, 14, 20, 28, '#b45309');
            a.e(24, 23, 7.5, 7.5, '#fffbeb').line(24, 23, 24, 18, INKC, 2).line(24, 23, 29, 23, INKC, 2);
            a.r(20, 34, 8, 8, '#1e293b');
          })
        ])
      }
    ],

    zone_copper_sulphate: [
      {
        label: 'V1 · Hydrated Blue Spire (Rain)',
        src: () => art48([
          layer(a => {
            a.e(24, 40, 20, 5, '#0284c7');
            a.tri(24, 6, 34, 9, '#0ea5e9').tri(13, 18, 22, 6, '#38bdf8').tri(35, 16, 24, 6, '#0284c7');
            a.d('#ffffff', [23, 12], [22, 18], [13, 24], [34, 22]).spark(24, 3, '#67e8f9');
          })
        ])
      },
      {
        label: 'V2 · Dehydration Kiln (Dry)',
        src: () => art48([
          layer(a => {
            a.r(12, 14, 24, 26, '#64748b').r(16, 6, 16, 8, '#94a3b8');
            a.e(24, 28, 7, 7, '#f97316').e(24, 29, 4, 4, '#facc15');
            a.e(9, 38, 7, 4, '#f1f5f9').e(39, 38, 7, 4, '#f1f5f9'); // white anhydrous mounds!
            a.spark(24, 2, '#ffffff');
          })
        ])
      }
    ],

    zone_great_sandwich: [
      {
        label: 'V1 · Crust-Cliff Archway',
        src: () => art48([
          layer(a => {
            a.r(6, 8, 36, 7, '#d97706').r(4, 15, 40, 5, '#22c55e').r(6, 20, 36, 5, '#facc15').r(7, 25, 34, 6, '#dc2626').r(6, 31, 36, 10, '#d97706');
            a.r(18, 22, 12, 19, '#1e293b');
          })
        ])
      },
      {
        label: 'V2 · Agar Jelly Fen',
        src: () => art48([
          layer(a => {
            a.e(24, 38, 20, 6, '#14b8a6');
            a.e(24, 24, 15, 12, '#ec4899').e(20, 19, 6, 4, '#f9a8d4').d('#ffffff', [18, 17], [19, 17]);
            a.e(10, 32, 6, 5, '#a855f7').e(38, 32, 6, 5, '#22c55e');
          })
        ])
      }
    ],

    zone_static_hills: [
      {
        label: 'V1 · Van de Graaff Spire',
        src: () => art48([
          layer(a => {
            a.r(18, 22, 12, 20, '#94a3b8').r(13, 38, 22, 5, '#475569');
            a.e(24, 14, 11, 10, '#e2e8f0').e(20, 10, 4, 3, '#ffffff');
            a.line(12, 12, 4, 6, '#38bdf8', 2).line(36, 12, 44, 6, '#38bdf8', 2);
            a.spark(4, 6, '#ffffff').spark(44, 6, '#ffffff').spark(24, 1, '#67e8f9');
          })
        ])
      },
      {
        label: 'V2 · Upside-Down Apple Tree',
        src: () => art48([
          layer(a => {
            a.r(21, 26, 6, 16, '#78350f').e(24, 24, 13, 8, '#16a34a');
            // bright red apples floating UP into the clouds!
            a.e(12, 10, 3.5, 3.5, '#dc2626').e(24, 6, 3.5, 3.5, '#dc2626').e(36, 11, 3.5, 3.5, '#dc2626');
            a.d('#ffffff', [11, 9], [23, 5], [35, 10]).spark(24, 14, '#bae6fd');
          })
        ])
      }
    ],

    steed_trolley: [
      {
        label: 'V1 · Classic Feral Trolley',
        src: () => art48([
          layer(a => {
            a.r(4, 10, 9, 4, '#dc2626').line(11, 12, 16, 26, '#94a3b8', 3); // handle
            a.r(14, 15, 26, 15, '#cbd5e1').cutR(17, 18, 20, 9);
            a.line(21, 16, 21, 29, '#94a3b8', 2).line(27, 16, 27, 29, '#94a3b8', 2).line(33, 16, 33, 29, '#94a3b8', 2);
            a.line(15, 22, 39, 22, '#94a3b8', 2);
            a.r(15, 32, 24, 3, '#64748b');
            a.e(18, 39, 4, 4, '#1e293b').e(36, 40, 4.5, 3, '#1e293b'); // wonky crooked front wheel!
            a.spark(42, 41, '#facc15').spark(44, 37, '#f97316');
          })
        ])
      },
      {
        label: 'V2 · Saddle & Pennant Edition',
        src: () => art48([
          layer(a => {
            a.r(34, 4, 2, 14, '#78350f').tri(40, 5, 7, 5, '#dc2626'); // fluttering crimson pennant!
            a.r(4, 12, 9, 4, '#dc2626').r(14, 16, 25, 14, '#e2e8f0').r(17, 14, 13, 6, '#92400e'); // leather saddle!
            a.r(15, 32, 23, 3, '#64748b').e(18, 39, 4, 4, '#1e293b').e(36, 40, 4, 3, '#1e293b');
            a.spark(43, 40, '#facc15');
          })
        ])
      }
    ],

    steeds_parade: [
      {
        label: 'Swivel Chair of Destiny',
        src: () => art48([
          layer(a => {
            a.r(14, 8, 20, 14, '#2563eb').r(11, 24, 26, 5, '#1d4ed8').r(22, 29, 4, 8, '#64748b');
            a.r(12, 37, 24, 3, '#475569').e(13, 41, 2.5, 2.5, '#111').e(24, 41, 2.5, 2.5, '#111').e(35, 41, 2.5, 2.5, '#111');
            a.tri(8, 12, 14, 4, '#dc2626'); // fluttering red cape!
          })
        ])
      },
      {
        label: 'Gerald the Space Hopper',
        src: () => art48([
          layer(a => {
            a.r(14, 6, 5, 8, '#ea580c').r(29, 6, 5, 8, '#ea580c'); // bunny ears handles
            a.e(24, 27, 15, 14, '#f97316').e(20, 21, 5, 4, '#fdba74');
            a.e(18, 25, 3.5, 3.5, '#ffffff').e(30, 25, 3.5, 3.5, '#ffffff').d(INKC, [19, 25], [29, 25]);
            a.d(INKC, [20, 32], [22, 34], [24, 34], [26, 34], [28, 32]);
          })
        ])
      },
      {
        label: 'Retired Giant Woodlouse',
        src: () => art48([
          layer(a => {
            a.e(24, 27, 19, 11, '#64748b').line(15, 18, 15, 36, '#334155', 2).line(24, 16, 24, 37, '#334155', 2).line(33, 18, 33, 36, '#334155', 2);
            a.r(19, 14, 10, 5, '#92400e'); // tiny leather saddle!
            a.d('#ffffff', [9, 26]).d(INKC, [8, 26]);
            [11, 17, 23, 29, 35].forEach(x => a.r(x, 37, 3, 5, '#475569'));
          })
        ])
      },
      {
        label: 'Staff-Room Tea Trolley',
        src: () => art48([
          layer(a => {
            a.r(10, 18, 28, 3, '#d97706').r(10, 30, 28, 3, '#d97706').r(10, 18, 3, 18, '#b45309').r(35, 18, 3, 18, '#b45309');
            a.e(18, 13, 5, 4, '#f8fafc').r(28, 12, 6, 6, '#38bdf8'); // teapot & mug!
            a.e(13, 39, 3.5, 3.5, '#1e293b').e(35, 39, 3.5, 3.5, '#1e293b');
            a.spark(18, 6, '#ffffff');
          })
        ])
      }
    ],

    lunchbox: [
      {
        label: 'V1 · Open Retro Lunchbox',
        src: () => art48([
          layer(a => {
            a.r(17, 6, 14, 5, '#dc2626').r(7, 11, 34, 28, '#dc2626').r(11, 15, 26, 20, '#f8fafc');
            a.r(13, 17, 10, 8, '#22c55e').r(25, 17, 10, 8, '#facc15').r(13, 27, 22, 6, '#38bdf8');
          })
        ])
      },
      {
        label: 'V2 · 4-Tube Food Test Rack',
        src: () => art48([
          layer(a => {
            a.r(6, 30, 36, 8, '#92400e');
            a.r(10, 10, 5, 22, '#e0f2fe').r(11, 20, 3, 11, '#ea580c'); // Benedict's
            a.r(18, 10, 5, 22, '#e0f2fe').r(19, 20, 3, 11, '#1e3a8a'); // Iodine
            a.r(26, 10, 5, 22, '#e0f2fe').r(27, 20, 3, 11, '#a855f7'); // Biuret
            a.r(34, 10, 5, 22, '#e0f2fe').r(35, 20, 3, 11, '#f8fafc'); // Ethanol
          })
        ])
      },
      {
        label: 'V3 · Enzyme & Folded Protein',
        src: () => art48([
          layer(a => {
            a.e(17, 26, 11, 11, '#22c55e').cutR(20, 21, 9, 9); // Pac-Man active site!
            a.e(33, 18, 6, 6, '#facc15').e(36, 30, 5, 5, '#ec4899').e(28, 35, 5, 5, '#38bdf8');
            a.spark(26, 12, '#a3e635');
          })
        ])
      }
    ],

    pencil_case: [
      {
        label: 'V1 · Enchanted Zip Case',
        src: () => art48([
          layer(a => {
            a.r(6, 18, 36, 20, '#1d4ed8').r(6, 18, 36, 4, '#facc15');
            a.line(12, 18, 18, 6, '#facc15', 3).r(24, 8, 5, 12, '#a3e635').r(32, 10, 6, 10, '#f472b6');
            a.spark(10, 10, '#fde047').spark(38, 8, '#67e8f9');
          })
        ])
      },
      {
        label: 'V2 · Gold Star & Rubber',
        src: () => art48([
          layer(a => { // crisp 5-point gold star sticker + strawberry pink/blue rubber
            a.tri(15, 5, 10, 4, '#facc15').r(6, 14, 19, 5, '#facc15').r(10, 19, 11, 5, '#facc15');
            a.line(12, 22, 8, 29, '#facc15', 3).line(18, 22, 22, 29, '#facc15', 3).d('#ffffff', [14, 13], [15, 13]);
            a.r(23, 25, 19, 11, '#f472b6').r(33, 25, 9, 11, '#2563eb').d('#ffffff', [25, 27], [26, 27]);
            a.spark(15, 2, '#ffffff');
          })
        ])
      },
      {
        label: 'V3 · Protractor & Lost Lid',
        src: () => art48([
          layer(a => {
            a.e(20, 32, 14, 12, '#bae6fd').cutR(4, 33, 34, 14).cutR(14, 25, 12, 8);
            a.r(33, 10, 8, 18, '#2563eb').r(40, 12, 3, 10, '#1d4ed8').spark(37, 6, '#67e8f9');
          })
        ])
      }
    ],

    mall: [
      {
        label: 'V1 · Glass Conservatory Mall',
        src: () => art48([
          layer(a => {
            a.e(24, 15, 18, 10, '#bae6fd').r(6, 16, 36, 26, '#d97706');
            a.r(6, 18, 36, 6, '#dc2626').dr(12, 18, 6, 6, '#fff').dr(24, 18, 6, 6, '#fff').dr(36, 18, 6, 6, '#fff');
            a.r(10, 28, 10, 10, '#e0f2fe').r(28, 28, 10, 10, '#e0f2fe').r(21, 30, 6, 12, '#1e293b');
            a.spark(24, 4, '#facc15');
          })
        ])
      },
      {
        label: 'V2 · Delivery Owl & Mythic Crate',
        src: () => art48([
          layer(a => { // proper Delivery Owl with ear tufts, wings, beak & parcel + Mythic Crate!
            a.tri(10, 4, 6, 3, '#cbd5e1').tri(20, 4, 6, 3, '#cbd5e1');
            a.e(15, 17, 8, 9, '#f8fafc').r(6, 15, 4, 9, '#94a3b8').r(20, 15, 4, 9, '#94a3b8');
            a.dr(10, 12, 4, 4, '#facc15').dr(16, 12, 4, 4, '#facc15').d(INKC, [12, 13], [17, 13]);
            a.tri(15, 16, 4, 2, '#f97316'); // orange beak
            a.r(10, 27, 10, 7, '#22c55e').d('#facc15', [15, 27], [15, 33]); // parcel in talons!
            a.r(27, 22, 16, 16, '#7c3aed').r(27, 22, 16, 3, '#facc15').r(27, 35, 16, 3, '#facc15');
            a.d('#ffffff', [34, 29], [35, 29]).spark(35, 16, '#fde047');
          })
        ])
      }
    ]
  };

  function resolve(group, key) {
    const bank = group === 'npc' ? NPCS : group === 'boss' ? BOSSES : WORLD;
    const list = bank[key] || [];
    return list.map(v => ({ label: v.label, src: v.src() }));
  }

  return { NPCS, BOSSES, WORLD, resolve };
})();
