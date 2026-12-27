/* Diagrams and graphs drawn in code (18 Nov 2026 test; user: "make me a test page with a bunch of diagrams of each type").
   Every maker takes a random source r and returns { title, spec, kind, svg, q, o: [correct, ...wrong], x }.
   Pure SVG strings: no image files, nothing for a school filter to block, new numbers every time.
   DG.make(name) → a question; DG.MAKERS lists them. */
const DG = (() => {
  const INK = '#111', GRID = '#d8d3c4', F = "font-family:Barlow,Arial,sans-serif";
  /* seeded random source (mulberry32): the same seed always draws the same diagram and question, in every browser */
  const rnd = seed => { let s = (seed >>> 0) || 1; const f = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    return { int: (a, b) => a + Math.floor(f() * (b - a + 1)), pick: a => a[Math.floor(f() * a.length)], f }; };
  const n = v => (Math.round(v * 100) / 100).toString();
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 12}" text-anchor="${o.a || 'middle'}"${o.w ? ` font-weight="${o.w}"` : ''}${o.fill ? ` fill="${o.fill}"` : ''}${o.rot ? ` transform="rotate(${o.rot} ${x} ${y})"` : ''} style="${F}">${s}</text>`;
  const wrap = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;background:#fff">${body}</svg>`;
  const uniq = (ans, wrong, f = x => x) => {
    const key = x => { const v = f(x); return typeof v === 'number' ? n(v) : String(v); };
    const seen = new Set([key(ans)]), out = [];
    const add = w => { const k = key(w); if (!seen.has(k) && w !== '' && !(typeof w === 'number' && (!isFinite(w) || w <= 0))) { seen.add(k); out.push(w); } };
    wrong.forEach(add);
    const strNum = typeof ans === 'string' && /^-?\d+(\.\d+)?$/.test(ans) && wrong.every(w => typeof w === 'string' && /^-?\d+(\.\d+)?$/.test(w));
    const numAns = typeof ans === 'number' ? ans : strNum ? Number(ans) : NaN;
    if (isFinite(numAns) && out.length < 3) {
      const int = Number.isInteger(numAns), cap = numAns > 0 && numAns <= 14 && wrong.length && wrong.every(w => Number(w) <= 14) ? 14 : Infinity;
      const step = int ? Math.max(1, Math.round(Math.abs(numAns) * 0.25)) : +(Math.abs(numAns) * 0.5 || 0.5).toFixed(2);
      [numAns * 2, numAns / 2, numAns + step, numAns - step, numAns + 1, numAns + 2, numAns + 3, numAns * 3, numAns + 5, numAns + 10].forEach(v => {
        if (out.length >= 3) return;
        const c = int ? Math.round(v) : Math.round(v * 100) / 100;
        if ((numAns <= 0 || c > 0) && c <= cap) add(strNum ? n(c) : c);
      });
    }
    return out.slice(0, 3);
  };

  /* ---------- a line graph with gridlines ---------- */
  function chart({ xmax, ymax, xstep, ystep, xl, yl, series, w = 380, h = 260, marks = [], extra, noXticks }) {
    const L = 52, R = 14, Tp = 14, B = 42, px = x => L + x / xmax * (w - L - R), py = y => h - B - y / ymax * (h - Tp - B);
    let g = '';
    for (let x = 0; x <= xmax + 1e-9; x += xstep / 2) g += `<line x1="${px(x)}" y1="${py(0)}" x2="${px(x)}" y2="${py(ymax)}" stroke="${GRID}" stroke-width="${Math.abs(x / xstep - Math.round(x / xstep)) < 1e-6 ? 1 : .5}"/>`;
    for (let y = 0; y <= ymax + 1e-9; y += ystep / 2) g += `<line x1="${px(0)}" y1="${py(y)}" x2="${px(xmax)}" y2="${py(y)}" stroke="${GRID}" stroke-width="${Math.abs(y / ystep - Math.round(y / ystep)) < 1e-6 ? 1 : .5}"/>`;
    if (!noXticks) for (let x = 0; x <= xmax + 1e-9; x += xstep) g += T(px(x), py(0) + 15, n(x), { size: 11 });
    for (let y = 0; y <= ymax + 1e-9; y += ystep) g += T(px(0) - 6, py(y) + 4, n(y), { size: 11, a: 'end' });
    g += `<line x1="${px(0)}" y1="${py(0)}" x2="${px(xmax)}" y2="${py(0)}" stroke="${INK}" stroke-width="1.6"/><line x1="${px(0)}" y1="${py(0)}" x2="${px(0)}" y2="${py(ymax)}" stroke="${INK}" stroke-width="1.6"/>`;
    g += T((px(0) + px(xmax)) / 2, h - 8, xl, { size: 12, w: 600 }) + T(14, (py(0) + py(ymax)) / 2, yl, { size: 12, w: 600, rot: -90 });
    series.forEach(s => { g += `<polyline points="${s.pts.map(([x, y]) => px(x).toFixed(1) + ',' + py(y).toFixed(1)).join(' ')}" fill="none" stroke="${s.col || INK}" stroke-width="2.2" stroke-linejoin="round"${s.dash ? ' stroke-dasharray="6 4"' : ''}/>`;
      if (s.label) { const [x, y] = s.pts[s.lab || s.pts.length - 1]; g += T(px(x) + 6, py(y) - 6, s.label, { size: 12, w: 700, a: 'start', fill: s.col || INK }); } });
    marks.forEach(([x, y, lab]) => { g += `<circle cx="${px(x)}" cy="${py(y)}" r="3" fill="${INK}"/>` + T(px(x) + (lab.dx || 0), py(y) - 8, lab.t || lab, { size: 12, w: 700 }); });
    if (extra) g += extra(px, py);
    return wrap(w, h, g);
  }
  const curve = (f, a, b, k = 60) => Array.from({ length: k + 1 }, (_, i) => { const x = a + (b - a) * i / k; return [x, f(x)]; });

  const M = {};
  /* ---------- graphs ---------- */
  M.vt = r => { const [vu, au, du] = r.pick([['m/s', 'm/s²', 'm'], ['m/s', 'm/s²', 'm'], ['cm/s', 'cm/s²', 'cm']]), v = r.pick([4, 6, 8, 10, 12, 15, 20]), t1 = r.pick([2, 4, 5]), t2 = t1 + r.pick([4, 5, 6]), t3 = t2 + r.pick([2, 3, 4, 5]);
    const svg = chart({ xmax: t3 + 1, ymax: Math.ceil(v * 1.25 / 2) * 2, xstep: 2, ystep: v > 10 ? 5 : 2, xl: 'Time (s)', yl: `Velocity (${vu})`, series: [{ pts: [[0, 0], [t1, v], [t2, v], [t3, 0]] }] });
    const dist = v * t1 / 2 + v * (t2 - t1) + v * (t3 - t2) / 2;
    if (r.int(0, 1)) return { title: 'Velocity–time graph', spec: 'P1.8', kind: 'graph', svg, q: `What is the acceleration during the first ${t1} s?`, o: [n(v / t1) + ' ' + au, ...uniq(v / t1, [v * t1, t1 / v, v]).map(x => n(x) + ' ' + au)], x: `Acceleration = gradient = change in velocity ÷ time = ${v} ÷ ${t1} = ${n(v / t1)} ${au}.` };
    return { title: 'Velocity–time graph', spec: 'P1.9', kind: 'graph', svg, q: 'How far does the object travel in the whole journey?', o: [n(dist) + ' ' + du, ...uniq(dist, [v * t3, v * (t2 - t1), dist / 2]).map(x => n(x) + ' ' + du)], x: `Distance = area under the graph: triangle ${n(v * t1 / 2)} + rectangle ${v * (t2 - t1)} + triangle ${n(v * (t3 - t2) / 2)} = ${n(dist)} ${du}.` }; };
  M.dt = r => { const [du, tu, su] = r.pick([['m', 's', 'm/s'], ['m', 's', 'm/s'], ['km', 'h', 'km/h'], ['cm', 's', 'cm/s'], ['m', 'min', 'm/min'], ['km', 'min', 'km/min']]), d = r.pick([20, 40, 60, 80, 100]), t1 = r.pick([4, 5, 10]), t2 = t1 + r.pick([4, 5, 6]), t3 = t2 + r.pick([5, 10]);
    const svg = chart({ xmax: t3 + 2, ymax: d * 1.25, xstep: t3 > 20 ? 5 : 2, ystep: d / 4, xl: `Time (${tu})`, yl: `Distance (${du})`, series: [{ pts: [[0, 0], [t1, d], [t2, d], [t3, 0]] }] });
    return r.int(0, 1) ? { title: 'Distance–time graph', spec: 'P1.3', kind: 'graph', svg, q: `What is the speed during the first ${t1} ${tu}?`, o: [n(d / t1) + ' ' + su, ...uniq(d / t1, [d * t1, t1 / d, d / t2]).map(x => n(x) + ' ' + su)], x: `Speed = gradient = distance ÷ time = ${d} ÷ ${t1} = ${n(d / t1)} ${su}.` }
      : { title: 'Distance–time graph', spec: 'P1.3', kind: 'graph', svg, q: 'For how long is the object stationary?', o: [(t2 - t1) + ' ' + tu, ...uniq(t2 - t1, [t2, t1, t3 - t2, t3, t2 - t1 + 2]).map(v => v + ' ' + tu)], x: `A flat line means not moving: from ${t1} ${tu} to ${t2} ${tu}, so ${t2 - t1} ${tu}.` }; };
  M.fe = r => { const [eu, ef] = r.pick([['cm', 1], ['cm', 1], ['mm', 10]]), k = r.pick([2, 4, 5]), lim = r.pick([6, 8, 10]), xmax = lim + 4, F0 = r.pick([2, 4, 6].filter(x => x < lim));
    const ext = F => ef * (F <= lim ? F / k : lim / k + (F - lim) ** 1.6 / k * 0.6);   // straight (Hooke's law) up to P, then curving
    const svg = chart({ xmax, ymax: ef * Math.ceil(ext(xmax) / ef + 0.5), xstep: 2, ystep: ef, xl: 'Force (N)', yl: `Extension (${eu})`, series: [{ pts: curve(ext, 0, xmax) }], marks: [[lim, ext(lim), { t: 'P', dx: -10 }]] });
    return r.int(0, 1) ? { title: 'Force–extension graph', spec: 'P1.23', kind: 'graph', svg, q: `What is the extension when the force is ${F0} N?`, o: [n(ext(F0)) + ' ' + eu, ...uniq(ext(F0), [F0 * k, ext(F0) * 2, F0, ext(F0) / 10]).map(x => n(x) + ' ' + eu)], x: `Read up from ${F0} N to the line, then across: ${n(ext(F0))} ${eu}.` }
      : { title: 'Force–extension graph', spec: 'P1.23', kind: 'graph', svg, q: 'What happens to the spring after point P?', o: ['It no longer obeys Hooke\'s law: extension is not proportional to force', 'It snaps', 'The extension stops increasing', 'It obeys Hooke\'s law more closely'], x: 'The straight, sloping part is where extension is proportional to force (Hooke\'s law). After P the line curves: the limit of proportionality has been passed.' }; };
  M.half = r => { const A0 = r.pick([400, 800, 1200, 1600]), hl = r.pick([2, 3, 4, 5, 6]), u = r.pick(['seconds', 'minutes', 'hours', 'days', 'years']), [au, al] = r.pick([['Bq', 'Activity (Bq)'], ['kBq', 'Activity (kBq)'], ['counts/min', 'Count rate (counts per minute)'], ['counts/s', 'Count rate (counts per second)']]);
    const svg = chart({ xmax: hl * 4, ymax: A0, xstep: hl, ystep: A0 / 4, xl: `Time (${u})`, yl: al, series: [{ pts: curve(t => A0 * 0.5 ** (t / hl), 0, hl * 4) }] });
    return { title: 'Radioactive decay curve', spec: 'P7.13', kind: 'graph', svg, q: 'What is the half-life of this isotope?', o: [`${hl} ${u}`, `${hl * 2} ${u}`, `${hl * 4} ${u}`, `${A0 / 2} ${u}`], x: `Half-life = time for the ${au.startsWith('count') ? 'count rate' : 'activity'} to halve: ${A0} → ${A0 / 2} ${au} takes ${hl} ${u}.` }; };
  M.rate = r => { const mass = r.f() < .35, tu = r.pick(['s', 's', 'min']), V = mass ? r.pick([1.2, 1.6, 2, 2.4]) : r.pick([40, 50, 60, 80]), vu = mass ? 'g' : r.pick(['cm³', 'cm³', 'ml']), a = r.pick([8, 10, 12]), b = a * r.pick([2, 3]), tm = b * 4;
    const svg = chart({ xmax: tm, ymax: V * 1.2, xstep: tm / 6, ystep: V / 4, xl: `Time (${tu})`, yl: mass ? 'Mass lost (g)' : `Volume of gas (${vu})`, series: [{ pts: curve(t => V * (1 - Math.exp(-t / a)), 0, tm), label: 'A', lab: 12 }, { pts: curve(t => V * (1 - Math.exp(-t / b)), 0, tm), label: 'B', lab: 24, dash: 1 }] });
    return r.int(0, 1) ? { title: 'Rate of reaction curves', spec: 'C3.10', kind: 'graph', svg, q: 'Which line shows the reaction with the more concentrated acid? (The same mass of marble chips each time.)', o: ['A: it is steeper at the start', 'B: it takes longer, so more reacts', 'A: it makes more gas in the end', 'Both are the same concentration'], x: 'More concentrated acid → more frequent collisions → faster rate → steeper curve at the start. Both end at the same volume because the same amount of marble reacts.' }
      : { title: 'Rate of reaction curves', spec: 'C3.10', kind: 'graph', svg, q: mass ? 'What total mass of carbon dioxide was given off in each reaction?' : 'What total volume of gas did each reaction produce?', o: [`${V} ${vu}`, ...uniq(V, [V * 1.2, V / 2, tm, V * 2]).map(v => `${n(v)} ${vu}`)], x: `Both lines level off at ${V} ${vu}: that's when the reaction has finished.` }; };
  M.enzyme = r => { const opt = r.pick([30, 35, 37, 40, 45]);
    const act = T0 => T0 <= opt ? 100 * Math.exp(-(((T0 - opt) / 18) ** 2)) : Math.max(0, 100 * (1 - ((T0 - opt) / 14) ** 2));
    const svg = chart({ xmax: 70, ymax: 120, xstep: 10, ystep: 20, xl: 'Temperature (°C)', yl: 'Rate of reaction (a.u.)', series: [{ pts: curve(act, 0, 70, 70) }] });
    return { title: 'Enzyme activity and temperature', spec: 'B2.10', kind: 'graph', svg, q: 'What is the optimum temperature for this enzyme, and why does the rate fall so quickly above it?', o: [`${opt} °C; the active site changes shape (denatures)`, `${opt} °C; the enzyme is killed`, `${opt + 15} °C; the substrate runs out`, `70 °C; molecules move fastest`], x: `The peak is at ${opt} °C. Above it the enzyme denatures: the active site changes shape so the substrate no longer fits. Enzymes aren't alive, so they aren't "killed".` }; };
  M.cool = r => { const sec = r.f() < .4, tf = sec ? 60 : 1, mp = r.pick([45, 53, 62, 70, 80]), t0 = mp + r.pick([25, 35]), a = r.pick([3, 4, 5]), b = a + r.pick([5, 6, 8]);
    const f = t => t < a ? t0 - (t0 - mp) * t / a : t < b ? mp : mp - (t - b) * 4;
    const svg = chart({ xmax: (b + 5) * tf, ymax: Math.ceil((t0 + 10) / 20) * 20, xstep: 2 * tf, ystep: 20, xl: sec ? 'Time (s)' : 'Time (min)', yl: 'Temperature (°C)', series: [{ pts: [[0, t0], [a * tf, mp], [b * tf, mp], [(b + 5) * tf, f(b + 5)]] }], marks: [[0, t0, { t: 'A', dx: 12 }], [a * tf, mp, 'B'], [b * tf, mp, 'C'], [(b + 5) * tf, f(b + 5), { t: 'D', dx: -8 }]] });
    return r.int(0, 1) ? { title: 'Cooling curve', spec: 'C1.1', kind: 'graph', svg, q: 'What is the melting point of the substance?', o: [`${mp} °C`, `${t0} °C`, `${n(f(b + 5))} °C`, `${b} °C`], x: `The flat section is where it freezes: the temperature stays at the melting point, ${mp} °C, while energy is released as bonds form.` }
      : { title: 'Cooling curve', spec: 'C1.1', kind: 'graph', svg, q: 'Between which two points is the substance a mixture of liquid and solid?', o: ['B and C', 'A and B', 'C and D', 'A and D'], x: 'B → C is the flat part: it is freezing, so liquid and solid are both there. A → B is liquid cooling, C → D is solid cooling.' }; };
  M.table = r => { const base = r.pick([12, 18, 24, 31]), vals = [0, 1, 2].map(() => base + r.int(-2, 2)), bad = r.int(0, 2), anom = vals[bad] + r.pick([9, 11, -8]); const all = vals.slice(); all[bad] = anom;
    const good = vals.filter((_, i) => i !== bad), mean = (good[0] + good[1]) / 2, conc = r.pick(['0.5', '1.0', '1.5']);
    let g = '', cols = ['Concentration (mol/dm³)', 'Test 1', 'Test 2', 'Test 3', 'Mean'], wd = [150, 60, 60, 60, 60], x0 = 10;
    const cell = (x, y, w, s, head) => `<rect x="${x}" y="${y}" width="${w}" height="30" fill="${head ? '#eeeae0' : '#fff'}" stroke="${INK}"/>` + T(x + w / 2, y + 19, s, { size: 12, w: head ? 700 : 400 });
    let x = x0; cols.forEach((c, i) => { g += cell(x, 10, wd[i], c, 1); x += wd[i]; });
    x = x0; [conc, ...all, '?'].forEach((v, i) => { g += cell(x, 40, wd[i], v, 0); x += wd[i]; });
    const svg = wrap(410, 80, g);
    return { title: 'Results table', spec: 'C3.15', kind: 'table', svg, q: 'Time for the cross to disappear, in seconds. What is the mean, leaving out the anomalous result?', o: [n(mean) + ' s', ...uniq(mean, [(all[0] + all[1] + all[2]) / 3, anom, Math.max(...good)]).map(v => n(v) + ' s')], x: `Test ${bad + 1} (${anom} s) doesn't fit the others, so leave it out: (${good[0]} + ${good[1]}) ÷ 2 = ${n(mean)} s.` }; };

  /* ---------- chemistry diagrams ---------- */
  M.displayed = r => { const C = r.pick([
      { nm: 'ethane', c: 2, db: 0 }, { nm: 'propane', c: 3, db: 0 }, { nm: 'butane', c: 4, db: 0 }, { nm: 'ethene', c: 2, db: 1 }, { nm: 'propene', c: 3, db: 1 }, { nm: 'but-1-ene', c: 4, db: 1 }, { nm: 'methane', c: 1, db: 0 }]);
    const sp = 56, x0 = 200 - (C.c - 1) * sp / 2, y = 90; let g = '';
    const atom = (x, y, s) => `<rect x="${x - 9}" y="${y - 11}" width="18" height="20" fill="#fff"/>` + T(x, y + 6, s, { size: 18, w: 700 });
    const bond = (x1, y1, x2, y2, dbl) => dbl ? `<line x1="${x1}" y1="${y1 - 4}" x2="${x2}" y2="${y2 - 4}" stroke="${INK}" stroke-width="2"/><line x1="${x1}" y1="${y1 + 4}" x2="${x2}" y2="${y2 + 4}" stroke="${INK}" stroke-width="2"/>` : `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="2"/>`;
    let hs = 0;
    for (let i = 0; i < C.c; i++) {
      const x = x0 + i * sp, order = k => (k < 0 || k >= C.c - 1) ? 0 : (C.db && k === 0 ? 2 : 1);   // bond order between carbon k and k+1
      if (i < C.c - 1) g += bond(x, y, x + sp, y, order(i) === 2);
      let need = 4 - order(i) - order(i - 1);
      const spots = [[0, -1], [0, 1]]; if (i === 0) spots.push([-1, 0]); if (i === C.c - 1) spots.push([1, 0]);
      spots.slice(0, need).forEach(([dx, dy]) => { g += bond(x, y, x + dx * 42, y + dy * 42) + atom(x + dx * 48, y + dy * 48, 'H'); hs++; });
    }
    for (let i = 0; i < C.c; i++) g += atom(x0 + i * sp, y, 'C');
    const svg = wrap(400, 180, g), formula = `C${C.c > 1 ? '<sub>' + C.c + '</sub>' : ''}H<sub>${hs}</sub>`;
    return r.int(0, 1) ? { title: 'Displayed formula', spec: C.db ? 'C4.26' : 'C4.21', kind: 'diagram', svg, q: 'Name this molecule.', o: [C.nm, ...['methane', 'ethane', 'propane', 'butane', 'ethene', 'propene', 'but-1-ene'].filter(x => x !== C.nm).sort(() => r.f() - .5).slice(0, 3)], x: `${C.c} carbon atom${C.c > 1 ? 's' : ''} (${['meth', 'eth', 'prop', 'but'][C.c - 1]}-)${C.db ? ' with a C=C double bond (-ene)' : ', all single bonds (-ane)'}: ${C.nm}.` }
      : { title: 'Displayed formula', spec: C.db ? 'C4.26' : 'C4.21', kind: 'diagram', svg, q: 'What is the molecular formula of this molecule?', o: [formula, `C${C.c > 1 ? '<sub>' + C.c + '</sub>' : ''}H<sub>${hs + 2}</sub>`, `C${C.c > 1 ? '<sub>' + C.c + '</sub>' : ''}H<sub>${Math.max(2, hs - 2)}</sub>`, `C<sub>${hs}</sub>H${C.c > 1 ? '<sub>' + C.c + '</sub>' : ''}`].filter((v, i, a) => a.indexOf(v) === i), x: `Count the atoms: ${C.c} C and ${hs} H.` }; };
  /* ---------- physics diagrams ---------- */
  M.ray = r => { const i = r.pick([30, 40, 45, 50, 60]), nn = 1.5, rr = Math.asin(Math.sin(i * Math.PI / 180) / nn) * 180 / Math.PI;
    const ox = 200, oy = 100, L = 90; let g = `<rect x="70" y="${oy}" width="260" height="110" fill="#e0f2fe" stroke="${INK}"/>` + T(300, oy + 100, 'glass', { size: 12 }) + T(300, oy - 80, 'air', { size: 12 });
    g += `<line x1="${ox}" y1="${oy - 90}" x2="${ox}" y2="${oy + 105}" stroke="#555" stroke-dasharray="5 4"/>` + T(ox + 6, oy - 78, 'normal', { size: 11, a: 'start' });
    const ti = i * Math.PI / 180, tr = rr * Math.PI / 180, ix = ox - Math.sin(ti) * L, iy = oy - Math.cos(ti) * L, rx = ox + Math.sin(tr) * L, ry = oy + Math.cos(tr) * L;
    g += `<line x1="${ix}" y1="${iy}" x2="${ox}" y2="${oy}" stroke="#dc2626" stroke-width="2.4"/><line x1="${ox}" y1="${oy}" x2="${rx}" y2="${ry}" stroke="#dc2626" stroke-width="2.4"/>`;
    const arc = (a0, a1, rad, lab) => { const p = a => [ox + Math.sin(a * Math.PI / 180) * rad, oy - Math.cos(a * Math.PI / 180) * rad], [x0, y0] = p(a0), [x1, y1] = p(a1), m = p((a0 + a1) / 2);
      return `<path d="M${x0} ${y0} A${rad} ${rad} 0 0 ${a1 > a0 ? 1 : 0} ${x1} ${y1}" fill="none" stroke="${INK}"/>` + T(m[0] + Math.sin((a0 + a1) / 2 * Math.PI / 180) * 12, m[1] - Math.cos((a0 + a1) / 2 * Math.PI / 180) * 12 + 4, lab, { size: 13, w: 700 }); };
    const lab = r.pick([['a', 'b', 'c', 'd'], ['p', 'q', 'r', 's']]);
    g += arc(-i, 0, 34, lab[0]) + arc(-90, -i, 52, lab[1]) + arc(180, 180 - rr, 34, lab[2]) + arc(180 - rr, 90, 52, lab[3]);
    const svg = wrap(400, 220, g);
    return r.int(0, 1) ? { title: 'Ray diagram: refraction', spec: 'P3.16', kind: 'diagram', svg, q: 'Which angle is the angle of refraction?', o: [lab[2], lab[0], lab[3], lab[1]], x: `Angles are measured from the normal. The refracted ray is inside the glass, so the angle of refraction is ${lab[2]}. (${lab[0]} is the angle of incidence.)` }
      : { title: 'Ray diagram: refraction', spec: 'P3.18', kind: 'diagram', svg, q: `Angle ${lab[0]} = ${i}° and angle ${lab[2]} = ${n(rr)}°. What is the refractive index of the glass?`, o: ['1.5', n(i / rr), n(Math.sin(rr * Math.PI / 180) / Math.sin(ti)), n(rr / i)].filter((v, k, a) => a.indexOf(v) === k), x: `n = sin i ÷ sin r = sin ${i}° ÷ sin ${n(rr)}° = 1.5.` }; };
  /* ---------- biology diagrams ---------- */
  M.punnett = r => { const t = r.pick([{ A: 'T', a: 't', dom: 'tall', rec: 'short' }, { A: 'B', a: 'b', dom: 'brown eyes', rec: 'blue eyes' }, { A: 'R', a: 'r', dom: 'round seeds', rec: 'wrinkled seeds' }]);
    const cross = r.pick([[[t.A, t.a], [t.A, t.a]], [[t.A, t.a], [t.a, t.a]], [[t.A, t.A], [t.a, t.a]], [[t.A, t.a], [t.A, t.A]]]);
    const [p1, p2] = cross, kids = [p2[0], p2[1]].flatMap(g2 => [p1[0], p1[1]].map(g1 => [g1, g2].sort((x, y) => x === t.A ? -1 : y === t.A ? 1 : 0).join('')));
    const recN = kids.filter(k => k === t.a + t.a).length; let g = '';
    const box = (x, y, s, head) => `<rect x="${x}" y="${y}" width="70" height="50" fill="${head ? '#eeeae0' : '#fff'}" stroke="${INK}" stroke-width="1.6"/>` + T(x + 35, y + 32, s, { size: 20, w: head ? 700 : 400 });
    g += T(155, 22, `Parent 1 (${p1.join('')}) gametes`, { size: 12, w: 600 }) + T(22, 120, `Parent 2 (${p2.join('')})`, { size: 12, w: 600, rot: -90 });
    g += box(50, 30, '', 1) + box(120, 30, p1[0], 1) + box(190, 30, p1[1], 1) + box(50, 80, p2[0], 1) + box(50, 130, p2[1], 1);
    kids.forEach((k, i) => { g += box(120 + (i % 2) * 70, 80 + Math.floor(i / 2) * 50, k); });
    const svg = wrap(290, 190, g), frac = ['0', '1 in 4 (25%)', '2 in 4 (50%)', '3 in 4 (75%)', '4 in 4 (100%)'];
    return { title: 'Punnett square', spec: 'B3.23', kind: 'diagram', svg, q: `${t.A} = ${t.dom} (dominant), ${t.a} = ${t.rec}. What is the probability that a child is ${t.rec}?`, o: [frac[recN], ...frac.filter((_, i) => i !== recN).sort(() => r.f() - .5).slice(0, 3)], x: `Only ${t.a}${t.a} shows the recessive feature. ${recN} of the 4 boxes is ${t.a}${t.a}, so ${frac[recN]}.` }; };
  M.pedigree = r => { const dad = r.int(0, 1), aff = r.int(0, 2), kids = r.pick([3, 4]); let g = '';
    const person = (x, y, male, ill, lab) => (male ? `<rect x="${x - 14}" y="${y - 14}" width="28" height="28" fill="${ill ? INK : '#fff'}" stroke="${INK}" stroke-width="2"/>` : `<circle cx="${x}" cy="${y}" r="14" fill="${ill ? INK : '#fff'}" stroke="${INK}" stroke-width="2"/>`) + T(x, y + 32, lab, { size: 12, w: 700 });
    const ln = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="2"/>`;
    g += ln(164, 40, 236, 40) + ln(200, 40, 200, 80) + person(150, 40, 1, 0, '1') + person(250, 40, 0, 0, '2');
    const xs = Array.from({ length: kids }, (_, i) => 200 + (i - (kids - 1) / 2) * 70); g += ln(xs[0], 80, xs[kids - 1], 80);
    xs.forEach((x, i) => { g += ln(x, 80, x, 106) + person(x, 120, (i + dad) % 2 === 0, i === aff, String(i + 3)); });
    g += `<g transform="translate(20 190)"><rect x="0" y="-10" width="12" height="12" fill="#fff" stroke="${INK}"/>${T(18, 0, 'male', { size: 11, a: 'start' })}<circle cx="70" cy="-4" r="6" fill="#fff" stroke="${INK}"/>${T(80, 0, 'female', { size: 11, a: 'start' })}<rect x="130" y="-10" width="12" height="12" fill="${INK}"/>${T(148, 0, 'has the condition', { size: 11, a: 'start' })}</g>`;
    const svg = wrap(400, 205, g);
    return r.int(0, 1) ? { title: 'Family pedigree', spec: 'B3.24', kind: 'diagram', svg, q: 'The condition is caused by a recessive allele (n). What are the genotypes of parents 1 and 2?', o: ['Both Nn', 'Both nn', 'Both NN', 'NN and nn'], x: `Neither parent has the condition, but child ${aff + 3} does (nn). Each parent must have passed on an n, so both are Nn (carriers).` }
      : { title: 'Family pedigree', spec: 'B3.24', kind: 'diagram', svg, q: 'The condition is recessive. What is the chance that the parents\' next child has the condition?', o: ['1 in 4 (25%)', '1 in 2 (50%)', '0', '3 in 4 (75%)'], x: 'Both parents are carriers (Nn × Nn): NN, Nn, Nn, nn → 1 in 4 chance of nn. Each child is a separate chance.' }; };


  /* ================= 18 Nov round 2 (user feedback) ================= */
  const elec = (x, y, cross) => cross === 2 ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="#fff" stroke="#15803d" stroke-width="1.8"/>` : cross ? `<path d="M${(x - 3.5).toFixed(1)} ${(y - 3.5).toFixed(1)}l7 7M${(x + 3.5).toFixed(1)} ${(y - 3.5).toFixed(1)}l-7 7" stroke="#c8001e" stroke-width="2"/>` : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="#1e3a8a"/>`;
  const sh = (a, r) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r.f() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };   // Fisher–Yates: same order in every browser
  const others = (ans, pool, r) => sh(pool.filter(x => x !== ans), r).slice(0, 3);
  /* up to 8 electrons in 4 pairs (top, right, bottom, left); 2 on a first shell sit top and bottom */
  /* how electrons sit on a shell: RING = 'pairs' (in pairs at top/right/bottom/left), 'single' (one at each of the four points first, then pairing up), 'spread' (evenly round the shell). Set by each maker. */
  let RING = 'pairs';
  const ringXY = (cnt, i, rad) => { const Q4 = [0, Math.PI / 2, Math.PI, 1.5 * Math.PI]; let ang;
    if (cnt <= 2 && rad < 30) ang = [0, Math.PI][i];
    else if (RING === 'spread') ang = i / cnt * 2 * Math.PI + (cnt % 4 === 0 ? Math.PI / cnt : 0);
    else if (RING === 'single') { const slot = i % 4; ang = Q4[slot] + (cnt > slot + 4 ? (i < 4 ? -.3 : .3) : 0); }
    else ang = Q4[Math.floor(i / 2) % 4] + (i % 2 ? .3 : -.3);
    return [Math.sin(ang) * rad, -Math.cos(ang) * rad]; };

  /* ---------- chromatography: multi-spot dyes, smears, an insoluble spot on the start line ---------- */
  M.chrom = r => {
    const solv = 8, H = [1.2, 2, 2.8, 3.6, 4.4, 5.2, 6, 6.8], pool = sh(H, r), refs = {}, L = ['A', 'B', 'C', 'D'];
    const twoSpot = r.hard ? sh(L, r).slice(0, 2) : [r.pick(L)];
    L.forEach(l => { refs[l] = [pool.pop()]; if (twoSpot.includes(l)) refs[l].push(pool.pop()); });
    const insol = r.hard && r.f() < .6 ? r.pick(L.filter(l => refs[l].length === 1)) : null; if (insol) refs[insol].push(0);
    const inX = sh(L, r).slice(0, r.hard ? r.pick([2, 3]) : 2).sort(), xSpots = [...new Set(inX.flatMap(l => refs[l]))], smear = r.hard || r.f() < .4;
    const base = 205, cm = 17, ytop = base - solv * cm, col = { A: '#dc2626', B: '#2563eb', C: '#16a34a', D: '#a855f7', X: '#555' };
    const bid = 'bl' + r.int(0, 1e9);
    let g = `<defs><filter id="${bid}"><feGaussianBlur stdDeviation="1.6"/></filter></defs>`;
    g += `<rect x="40" y="${ytop - 26}" width="300" height="${base - ytop + 56}" fill="#fffdf5" stroke="${INK}"/><line x1="40" y1="${base}" x2="340" y2="${base}" stroke="#555" stroke-dasharray="4 3"/>` + T(344, base + 4, 'start line', { size: 11, a: 'start' })
      + `<line x1="40" y1="${ytop}" x2="340" y2="${ytop}" stroke="#2563eb" stroke-dasharray="6 3"/>` + T(344, ytop + 4, 'solvent front', { size: 11, a: 'start', fill: '#2563eb' });
    for (let i = 0; i <= solv; i++) g += `<line x1="22" y1="${base - i * cm}" x2="${i % 2 ? 27 : 31}" y2="${base - i * cm}" stroke="${INK}"/>` + (i % 2 ? '' : T(16, base - i * cm + 4, i, { size: 10, a: 'end' }));
    g += `<line x1="22" y1="${base}" x2="22" y2="${ytop}" stroke="${INK}"/>` + T(20, ytop - 10, 'cm', { size: 10, a: 'end' });
    const spot = (x, h, c, smr) => { const y = base - h * cm; return (smr && h > 0 ? `<rect x="${x - 6}" y="${y}" width="12" height="${h * cm * .55}" fill="${c}" opacity=".35" filter="url(#${bid})" rx="6"/>` : '')
      + `<ellipse cx="${x}" cy="${y}" rx="${h ? 9 : 7}" ry="${h ? 7 : 5}" fill="${c}" opacity=".85" filter="url(#${bid})"/>`; };
    [...L, 'X'].forEach((l, i) => { const x = 75 + i * 58; g += T(x, base + 22, l, { size: 13, w: 700 }) + `<circle cx="${x}" cy="${base}" r="2" fill="#555"/>`;
      if (l === 'X') inX.forEach(d => refs[d].forEach(h => { g += spot(x, h, col[d], smear); })); else refs[l].forEach(h => { g += spot(x, h, col[l], false); }); });
    const svg = wrap(444, base + 34, g), pairs = (k) => { const out = []; const c = (s, a) => { if (a.length === k) { out.push(a.join(', ')); return; } for (let i = s; i < 4; i++) c(i + 1, [...a, L[i]]); }; c(0, []); return out; };
    const qs = ['which', 'count', 'rf'].concat(twoSpot.length < 4 ? ['pure'] : []).concat(insol ? ['insol'] : []), q = r.pick(qs);
    const title = 'Chromatogram', spec = 'C1.12';
    if (q === 'which') { const ans = inX.join(', '); return { title, spec, kind: 'diagram', svg, q: 'Which dyes are in mixture X?', o: [ans, ...others(ans, [...pairs(2), ...pairs(3)], r)], x: `Every spot in X matches a spot at the same height in ${ans}${smear ? ' (the smear above the start line is just X\'s spots streaking: too much was put on)' : ''}.` }; }
    if (q === 'count') { const k = xSpots.length; return { title, spec, kind: 'diagram', svg, q: 'At least how many different substances are in X?', o: [String(k), ...others(String(k), ['1', '2', '3', '4', '5', '6'], r)], x: `Count the separate spots in X: ${k}${xSpots.includes(0) ? ' (including the one left on the start line, which didn\'t dissolve)' : ''}.` }; }
    if (q === 'pure') { const pure = L.filter(l => refs[l].length === 1), ans = pure.join(', '); return { title, spec, kind: 'diagram', svg, q: 'Which of A–D could be pure substances?', o: [ans, ...others(ans, ['A', 'B', 'C', 'D', 'A, B', 'C, D', 'A, C', 'B, D', 'A, B, C', 'B, C, D', 'A, B, C, D'], r)], x: `A pure substance gives a single spot: ${ans}.` }; }
    if (q === 'insol') return { title, spec, kind: 'diagram', svg, q: `Why has one spot of ${insol} stayed on the start line?`, o: ['That substance is insoluble in the solvent', 'It is the most soluble substance', 'The start line was drawn in ink', 'The solvent front hasn\'t reached it yet'], x: 'A substance that doesn\'t dissolve in the solvent isn\'t carried up the paper, so it stays on the start line.' };
    const d = r.pick(L.filter(l => refs[l][0] > 0)), h = refs[d][0], rf = h / solv;
    return { title, spec, kind: 'diagram', svg, q: `Use the scale. What is the R<sub>f</sub> value of ${refs[d].length > 1 ? 'the higher spot of ' : ''}dye ${d}?`.replace('the higher spot of dye', 'the higher spot of dye'), o: [n(Math.max(...refs[d]) / solv), ...uniq(n(Math.max(...refs[d]) / solv), [solv / Math.max(...refs[d]), Math.max(...refs[d]) / 10, 1 - Math.max(...refs[d]) / solv, Math.max(...refs[d])].map(n))], x: `R<sub>f</sub> = distance moved by the spot ÷ distance moved by the solvent = ${Math.max(...refs[d])} ÷ ${solv} = ${n(Math.max(...refs[d]) / solv)}.` };
  };

  /* ---------- circuits: series with voltmeters, parallel with branch ammeters, mixed, and symbols ---------- */
  const SYM = {
    res: (x, y) => `<rect x="${x - 20}" y="${y - 8}" width="40" height="16" fill="#fff" stroke="${INK}" stroke-width="2"/>`,
    lamp: (x, y) => `<circle cx="${x}" cy="${y}" r="12" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M${x - 8.5} ${y - 8.5}l17 17M${x + 8.5} ${y - 8.5}l-17 17" stroke="${INK}" stroke-width="2"/>`,
    diode: (x, y) => `<rect x="${x - 14}" y="${y - 12}" width="28" height="24" fill="#fff"/><path d="M${x - 9} ${y - 10}v20l18 -10z" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M${x + 9} ${y - 10}v20" stroke="${INK}" stroke-width="2.4"/>`,
    ldr: (x, y) => `<circle cx="${x}" cy="${y}" r="20" fill="#fff" stroke="${INK}" stroke-width="2"/>` + SYM.res(x, y).replace(/x="[^"]*" y="[^"]*" width="40" height="16"/, `x="${x - 13}" y="${y - 6}" width="26" height="12"`) + `<path d="M${x - 26} ${y - 26}l12 12M${x - 18} ${y - 30}l12 12" stroke="${INK}" stroke-width="1.6"/><path d="M${x - 14} ${y - 14}l-5 -1 4 -4zM${x - 6} ${y - 18}l-5 -1 4 -4z" fill="${INK}"/>`,
    therm: (x, y) => SYM.res(x, y) + `<path d="M${x - 24} ${y + 14}h7l26 -28" fill="none" stroke="${INK}" stroke-width="1.8"/>`,
    fuse: (x, y) => `<rect x="${x - 20}" y="${y - 7}" width="40" height="14" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M${x - 20} ${y}h40" stroke="${INK}" stroke-width="2"/>`,
    sw: (x, y) => `<rect x="${x - 18}" y="${y - 14}" width="36" height="20" fill="#fff"/><circle cx="${x - 14}" cy="${y}" r="2.5" fill="${INK}"/><circle cx="${x + 14}" cy="${y}" r="2.5" fill="${INK}"/><path d="M${x - 14} ${y}l26 -12" stroke="${INK}" stroke-width="2"/>`,
    vres: (x, y) => SYM.res(x, y) + `<path d="M${x - 22} ${y + 13}l40 -26" stroke="${INK}" stroke-width="1.8"/><path d="M${x + 22} ${y - 16}l-8 1 4 6z" fill="${INK}"/>`,
    cell: (x, y) => `<rect x="${x - 8}" y="${y - 16}" width="16" height="32" fill="#fff"/><path d="M${x - 5} ${y - 15}v30" stroke="${INK}" stroke-width="2"/><path d="M${x + 5} ${y - 8}v16" stroke="${INK}" stroke-width="4"/>`,
    batt: (x, y) => `<rect x="${x - 18}" y="${y - 16}" width="36" height="32" fill="#fff"/><path d="M${x - 15} ${y - 15}v30M${x + 3} ${y - 15}v30" stroke="${INK}" stroke-width="2"/><path d="M${x - 5} ${y - 8}v16M${x + 13} ${y - 8}v16" stroke="${INK}" stroke-width="4"/><path d="M${x - 5} ${y}h8" stroke="${INK}" stroke-width="1" stroke-dasharray="2 2"/>`,
    A: (x, y, lab = 'A') => `<circle cx="${x}" cy="${y}" r="13" fill="#fff" stroke="${INK}" stroke-width="2"/>` + T(x, y + 5, 'A', { size: 13, w: 700 }) + (lab !== 'A' ? T(x + 17, y - 12, lab, { size: 11, w: 700, a: 'start' }) : ''),
    V: (x, y, lab = 'V') => `<circle cx="${x}" cy="${y}" r="13" fill="#fff" stroke="${INK}" stroke-width="2"/>` + T(x, y + 5, 'V', { size: 13, w: 700 }) + (lab !== 'V' ? T(x + 17, y - 12, lab, { size: 11, w: 700, a: 'start' }) : ''),
  };
  const SYMNAME = { res: 'resistor', lamp: 'lamp', diode: 'diode', ldr: 'light-dependent resistor (LDR)', therm: 'thermistor', fuse: 'fuse', sw: 'switch (open)', vres: 'variable resistor' };
  const wire = (pts) => `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${INK}" stroke-width="2"/>`;
  const dotJ = (x, y) => `<circle cx="${x}" cy="${y}" r="3.5" fill="${INK}"/>`;
  const lab = (x, y, s) => T(x, y, s, { size: 12, w: 700 });
  M.circuit = r => {
    const kind = r.hard ? r.pick(['series3', 'parallel3', 'mixed', 'ident']) : r.pick(['series2', 'parallel2', 'ident']);
    const V = r.pick([6, 9, 12, 24]);
    if (kind === 'series2' || kind === 'series3') {
      const [RU, IU] = r.pick([['Ω', 'A'], ['Ω', 'A'], ['kΩ', 'mA']]), k = kind === 'series2' ? 2 : 3, Rs = Array.from({ length: k }, () => r.pick([2, 3, 4, 6, 8, 12])), Rt = Rs.reduce((a, b) => a + b, 0), I = V / Rt, vi = r.int(0, k - 1);
      let g = wire([[50, 70], [350, 70], [350, 190], [50, 190], [50, 70]]); const xs = Rs.map((_, i) => 50 + (i + 1) * 300 / (k + 1));
      xs.forEach((x, i) => { g += SYM.res(x, 70) + lab(x, 95, `R${i + 1} = ${Rs[i]} ${RU}`); });
      g += SYM.A(350, 130) + SYM[V > 9 ? 'batt' : 'cell'](170, 190) + lab(170, 222, `${V} V`) + SYM.sw(260, 190);
      g += wire([[xs[vi] - 32, 70], [xs[vi] - 32, 28], [xs[vi] + 32, 28], [xs[vi] + 32, 70]]) + dotJ(xs[vi] - 32, 70) + dotJ(xs[vi] + 32, 70) + SYM.V(xs[vi], 28);
      const svg = wrap(400, 235, g), q = r.int(0, 2);
      if (q === 0) return { title: 'Circuit: series', spec: 'P2.19', kind: 'diagram', svg, q: 'The switch is closed. What does the ammeter read?', o: [n(I) + ' ' + IU, ...uniq(n(I), [V / Rs[0], V * Rt, Rt / V, V / Rs.length, I * 1000].map(v => n(v))).map(v => v + ' ' + IU)], x: `Series: R = ${Rs.join(' + ')} = ${Rt} ${RU}. I = V ÷ R = ${V} ÷ ${Rt}${RU === 'kΩ' ? ' 000' : ''} = ${n(I)} ${IU}${RU === 'kΩ' ? ' (volts ÷ kilohms gives milliamps)' : ''}.` };
      if (q === 1) return { title: 'Circuit: series', spec: 'P2.19', kind: 'diagram', svg, q: 'The switch is closed. What does the voltmeter read?', o: [n(I * Rs[vi]) + ' V', ...uniq(n(I * Rs[vi]), [V, V / k, V - I * Rs[vi], Rs[vi], V * 2, I, Rt].map(v => n(v))).map(v => v + ' V')], x: `I = ${V} ÷ ${Rt} = ${n(I)} ${IU}, the same everywhere in a series circuit. V = I × R = ${n(I)} ${IU} × ${Rs[vi]} ${RU} = ${n(I * Rs[vi])} V.` };
      return { title: 'Circuit: series', spec: 'P2.19', kind: 'diagram', svg, q: 'What is the total resistance of the circuit?', o: [Rt + ' ' + RU, ...uniq(Rt, [Math.max(...Rs), Rs.reduce((a, b) => a * b, 1), n(1 / Rs.reduce((a, b) => a + 1 / b, 0))].map(Number)).map(v => n(v) + ' ' + RU)], x: `In series, resistances add: ${Rs.join(' + ')} = ${Rt} ${RU}.` };
    }
    if (kind === 'parallel2' || kind === 'parallel3') {
      const k = kind === 'parallel2' ? 2 : 3, comps = Array.from({ length: k }, () => r.pick(['res', 'res', 'lamp'])), Rs = Array.from({ length: k }, () => r.pick([2, 3, 4, 6, 8, 12].filter(R => (V * 100) % R === 0))), Is = Rs.map(R => V / R), It = Is.reduce((a, b) => a + b, 0);
      const ys = Array.from({ length: k }, (_, i) => 40 + i * 62), bot = ys[k - 1] + 70; let g = wire([[60, ys[0]], [60, bot], [340, bot], [340, ys[0]]]);
      ys.forEach((y, i) => { g += wire([[60, y], [340, y]]) + SYM[comps[i]](170, y) + lab(170, y - 16, `${Rs[i]} Ω`) + SYM.A(270, y, 'A' + (i + 1)); if (i) g += dotJ(60, y) + dotJ(340, y); });
      g += SYM.A(120, bot, 'A') + SYM[V > 9 ? 'batt' : 'cell'](250, bot) + lab(250, bot + 32, `${V} V`);
      const svg = wrap(400, bot + 45, g), q = r.int(0, 2);
      if (q === 0) return { title: `Circuit: parallel (${k} branches)`, spec: 'P2.17', kind: 'diagram', svg, q: 'What does ammeter A in the main wire read?', o: [n(It) + ' A', ...uniq(n(It), [V / Rs.reduce((a, b) => a + b, 0), Is[0], It / k, V * k].map(v => n(v))).map(v => v + ' A')], x: `Each branch has the full ${V} V across it: ${Rs.map((R, i) => `${V} ÷ ${R} = ${n(Is[i])} A`).join(', ')}. The current splits at the junctions, so the main wire carries the total: ${n(It)} A.` };
      if (q === 1) { const j = r.int(0, k - 1); return { title: `Circuit: parallel (${k} branches)`, spec: 'P2.17', kind: 'diagram', svg, q: `Ammeter A reads ${n(It)} A${k === 3 ? ` and ${Is.map((I, i) => i === j ? null : `A${i + 1} reads ${n(I)} A`).filter(Boolean).join(' and ')}` : ` and A${2 - j} reads ${n(Is[1 - j])} A`}. What does A${j + 1} read?`, o: [n(Is[j]) + ' A', ...uniq(n(Is[j]), [It, It + Is[(j + 1) % k], It / k, Is[(j + 1) % k], It * 2, It - Is[j] / 2].map(v => n(v))).map(v => v + ' A')], x: `Current is conserved at a junction: the branch currents add up to the main current. ${n(It)} − ${Is.filter((_, i) => i !== j).map(n).join(' − ')} = ${n(Is[j])} A.` }; }
      return { title: `Circuit: parallel (${k} branches)`, spec: 'P2.7', kind: 'diagram', svg, q: `What is the voltage across the ${Rs[0]} Ω ${comps[0] === 'lamp' ? 'lamp' : 'resistor'}?`, o: [V + ' V', ...uniq(V, [V / k, n(V * Rs[0] / Rs.reduce((a, b) => a + b, 0)), 0, V * k].map(Number)).map(v => n(v) + ' V')], x: `In parallel, every branch gets the full supply voltage: ${V} V.` };
    }
    if (kind === 'mixed') {   /* a resistor in series with two lamps in parallel; voltmeters across each part */
      const V1 = r.pick([2, 3, 4, 5].filter(x => x < V)), V2 = V - V1;
      let g = wire([[50, 90], [130, 90]]) + wire([[230, 90], [350, 90], [350, 235], [50, 235], [50, 90]]);
      g += wire([[130, 90], [130, 50], [230, 50], [230, 90]]) + wire([[130, 90], [130, 130], [230, 130], [230, 90]]) + dotJ(130, 90) + dotJ(230, 90);
      g += SYM.res(90, 90) + lab(90, 115, 'R') + SYM.lamp(180, 50) + lab(180, 32, 'L1') + SYM.lamp(180, 130) + lab(180, 155, 'L2');
      g += wire([[70, 90], [70, 190], [110, 190], [110, 90]]) + dotJ(70, 90) + dotJ(110, 90) + SYM.V(90, 190, 'V1');
      g += wire([[130, 130], [130, 190], [230, 190], [230, 130]]) + dotJ(130, 130) + dotJ(230, 130) + SYM.V(180, 190, 'V2') + SYM.A(350, 160) + SYM.batt(200, 235) + lab(200, 267, `${V} V`);
      const svg = wrap(400, 277, g);
      return r.int(0, 1) ? { title: 'Circuit: series and parallel', spec: 'P2.19', kind: 'diagram', svg, q: `V1 reads ${V1} V. What does V2 read?`, o: [V2 + ' V', ...uniq(V2, [V, V1, V / 2, V2 / 2].map(Number)).map(v => n(v) + ' V')], x: `The supply voltage is shared between the parts in series: ${V} − ${V1} = ${V2} V. Both lamps are in parallel, so each has ${V2} V across it.` }
        : { title: 'Circuit: series and parallel', spec: 'P2.7', kind: 'diagram', svg, q: 'Lamp L1 breaks. What happens to L2?', o: ['It stays on: it still has a complete loop', 'It goes off too', 'It goes off, but R still has a current', 'Nothing can flow through R any more'], x: 'L1 and L2 are in parallel, so L2 still has a complete loop through R. (It actually gets a little brighter: less total current means less voltage across R, so more across L2.)' };
    }
    /* identify components */
    const kinds = sh(['lamp', 'diode', 'ldr', 'therm', 'fuse', 'vres', 'sw', 'res'], r).slice(0, r.hard ? 4 : 3), xs = kinds.map((_, i) => 60 + (i + 1) * 280 / (kinds.length + 1));
    let g = wire([[60, 70], [340, 70], [340, 190], [60, 190], [60, 70]]); kinds.forEach((c, i) => { g += SYM[c](xs[i], 70) + lab(xs[i], c === 'ldr' ? 112 : 102, String.fromCharCode(80 + i)); });
    g += SYM.A(340, 130) + SYM.cell(200, 190);
    const svg = wrap(400, 220, g), j = r.int(0, kinds.length - 1), L2 = String.fromCharCode(80 + j);
    if (kinds.includes('ldr') && r.f() < .4) { const L3 = String.fromCharCode(80 + kinds.indexOf('ldr')); return { title: 'Circuit symbols', spec: 'P2.11', kind: 'diagram', svg, q: 'Which component\'s resistance goes down when more light shines on it?', o: [L3, ...kinds.map((_, i) => String.fromCharCode(80 + i)).filter(x => x !== L3)], x: `${L3} is a light-dependent resistor: its resistance falls as light intensity rises.` }; }
    return { title: 'Circuit symbols', spec: 'P2.9', kind: 'diagram', svg, q: `What is component ${L2}?`, o: [SYMNAME[kinds[j]], ...others(SYMNAME[kinds[j]], Object.values(SYMNAME), r)], x: `${L2} is the symbol for a ${SYMNAME[kinds[j]]}.` };
  };

  /* ---------- harder velocity–time: several stages, deceleration to a lower speed ---------- */
  const vtEasy = M.vt;
  M.vt = r => {
    if (!r.hard) return vtEasy(r);
    const vs = [0, r.pick([6, 8, 10]), 0, r.pick([2, 4]), 0], dts = [r.pick([2, 4]), r.pick([4, 6]), r.pick([2, 4]), r.pick([4, 6]), r.pick([2, 4])];
    vs[2] = vs[1]; vs[4] = 0; const pts = [[0, 0]]; let t = 0;
    [vs[1], vs[2], vs[3], vs[3], 0].forEach((v, i) => { t += dts[i]; pts.push([t, v]); });
    const area = (a, b) => { let s = 0; for (let i = 0; i < pts.length - 1; i++) { const [t0, v0] = pts[i], [t1, v1] = pts[i + 1]; s += (t1 - t0) * (v0 + v1) / 2; } return s; };
    const total = area(), svg = chart({ xmax: t + 2, ymax: vs[1] + 2, xstep: 2, ystep: 2, xl: 'Time (s)', yl: 'Velocity (m/s)', series: [{ pts }], marks: pts.slice(1, -1).map(([x, y], i) => [x, y, String.fromCharCode(65 + i)]) });
    const [tB, vB] = pts[2], [tC, vC] = pts[3], dec = (vB - vC) / (tC - tB);
    return r.int(0, 1) ? { title: 'Velocity–time graph (harder)', spec: 'P1.8', kind: 'graph', svg, q: 'What is the deceleration between B and C?', o: [n(dec) + ' m/s²', ...uniq(n(dec), [vB / (tC - tB), (vB - vC) * (tC - tB), vC / tC, vB / tC].map(n)).map(v => v + ' m/s²')], x: `Gradient = change in velocity ÷ time = (${vB} − ${vC}) ÷ (${tC} − ${tB}) = ${n(dec)} m/s² (slowing down).` }
      : { title: 'Velocity–time graph (harder)', spec: 'P1.9', kind: 'graph', svg, q: 'What is the total distance travelled?', o: [n(total) + ' m', ...uniq(n(total), [vs[1] * t, total * 2, total - vs[3] * dts[3], vs[1] * dts[1]].map(n)).map(v => v + ' m')], x: `Distance = area under the line. Split it into pieces: ${pts.slice(0, -1).map(([t0, v0], i) => { const [t1, v1] = pts[i + 1]; return n((t1 - t0) * (v0 + v1) / 2); }).join(' + ')} = ${n(total)} m.` };
  };

  /* ================= new types (18 Nov round 2) ================= */
  const arrowHead = (x, y, ang, c = INK, s = 8) => { const a = ang * Math.PI / 180, p = (d, o) => [x - Math.cos(a) * d - Math.sin(a) * o, y - Math.sin(a) * d + Math.cos(a) * o]; const [x1, y1] = p(s, s * .55), [x2, y2] = p(s, -s * .55); return `<path d="M${x} ${y}L${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}z" fill="${c}"/>`; };
  const arrow = (x1, y1, x2, y2, c = INK, w = 2) => { const s = 6 + w * 2, d = Math.hypot(x2 - x1, y2 - y1), ex = x2 - (x2 - x1) / d * (s - 1), ey = y2 - (y2 - y1) / d * (s - 1); return `<line x1="${x1}" y1="${y1}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="butt"/>` + arrowHead(x2, y2, Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, c, s); };

  /* reaction profile (energy level diagram) */
  M.profile = r => {
    const exo = r.int(0, 1), R0 = r.pick([60, 80, 100]), dH = r.pick([20, 40, 60]), Ea = r.pick([60, 80, 100, 120].filter(e => e > dH)), P = exo ? R0 - dH : R0 + dH, peak = Math.max(R0, P) + Ea - (exo ? 0 : dH) + (exo ? 0 : 0);
    const top = R0 + Ea, ymax = Math.ceil((Math.max(top, P) + 30) / 40) * 40;
    const f = t => t < 20 ? R0 : t > 80 ? P : t <= 50 ? R0 + (top - R0) * (1 - Math.cos((t - 20) / 30 * Math.PI)) / 2 : P + (top - P) * (1 + Math.cos((t - 50) / 30 * Math.PI)) / 2;
    const labs = sh(['A', 'B', 'C'], r);
    const extra = (px, py) => `<line x1="${px(8)}" y1="${py(R0)}" x2="${px(95)}" y2="${py(R0)}" stroke="#888" stroke-dasharray="4 3"/>` + `<line x1="${px(50)}" y1="${py(P)}" x2="${px(95)}" y2="${py(P)}" stroke="#888" stroke-dasharray="4 3"/>`
      + arrow(px(35), py(R0), px(35), py(top) + 3, '#2563eb') + T(px(35) - 10, py((R0 + top) / 2), labs[0], { size: 14, w: 700, fill: '#2563eb' })
      + arrow(px(88), py(R0), px(88), py(P) + (exo ? -3 : 3), '#dc2626') + T(px(88) + 12, py((R0 + P) / 2), labs[1], { size: 14, w: 700, fill: '#dc2626' })
      + arrow(px(65), py(P), px(65), py(top) + 3, '#16a34a') + T(px(65) + 12, py((P + top) / 2), labs[2], { size: 14, w: 700, fill: '#16a34a' })
      + T(px(10), py(R0) - 8, 'reactants', { size: 11 }) + T(px(90), py(P) + (exo ? 16 : -8), 'products', { size: 11 });
    const svg = chart({ xmax: 100, ymax, xstep: 20, ystep: 40, xl: 'Progress of reaction', yl: 'Energy (kJ/mol)', series: [{ pts: curve(f, 0, 100, 100) }], extra, noXticks: true });
    const q = r.int(0, 2), title = 'Reaction profile', spec = 'C3.1';   // Double Award: exo/endo C3.1, activation energy C3.13
    if (q === 0) return { title, spec, kind: 'graph', svg, q: 'Is this reaction exothermic or endothermic?', o: [exo ? 'Exothermic: the products have less energy than the reactants' : 'Endothermic: the products have more energy than the reactants', exo ? 'Endothermic: the products have less energy than the reactants' : 'Exothermic: the products have more energy than the reactants', 'Exothermic: the curve goes up first', 'Endothermic: it needs activation energy'], x: exo ? 'Products are lower than reactants: energy is given out to the surroundings, so ΔH is negative.' : 'Products are higher than reactants: energy is taken in from the surroundings, so ΔH is positive.' };
    if (q === 1) return { title, spec: 'C3.13', kind: 'graph', svg, q: 'Which arrow shows the activation energy?', o: [labs[0], labs[1], labs[2]], x: `Activation energy is from the reactants up to the top of the hump: arrow ${labs[0]}. Arrow ${labs[1]} is the overall energy change.` };
    const ans = (exo ? '−' : '+') + dH + ' kJ/mol';
    return { title, spec: 'C3.1', kind: 'graph', svg, q: 'Use the graph. What is the overall energy change (ΔH)?', o: [ans, (exo ? '+' : '−') + dH + ' kJ/mol', (exo ? '−' : '+') + Ea + ' kJ/mol', '+' + top + ' kJ/mol'], x: `Reactants ${R0} kJ/mol, products ${P} kJ/mol: ΔH = ${P} − ${R0} = ${ans}${exo ? ' (exothermic)' : ' (endothermic)'}.` };
  };

  /* atom: electron shells */
  const ELS = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca'];
  const ELN = ['hydrogen', 'helium', 'lithium', 'beryllium', 'boron', 'carbon', 'nitrogen', 'oxygen', 'fluorine', 'neon', 'sodium', 'magnesium', 'aluminium', 'silicon', 'phosphorus', 'sulfur', 'chlorine', 'argon', 'potassium', 'calcium'];
  const config = z => { const s = []; let left = z; [2, 8, 8, 2].forEach(c => { if (left > 0) { s.push(Math.min(c, left)); left -= c; } }); return s; };
  M.atom = r => {
    const z = r.int(r.hard ? 11 : 1, r.hard ? 20 : 18), sh0 = config(z), cx = 140, cy = 120, mark = r.int(0, 1); RING = r.pick(['pairs', 'single', 'spread']);
    let g = `<circle cx="${cx}" cy="${cy}" r="14" fill="#fde68a" stroke="${INK}"/>` + T(cx, cy + 5, '?', { size: 14, w: 700 });
    sh0.forEach((c, k) => { const rad = 28 + k * 22; g += `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="none" stroke="#666"/>`; for (let i = 0; i < c; i++) { const [dx, dy] = ringXY(c, i, rad); g += elec(cx + dx, cy + dy, mark); } });
    const svg = wrap(280, 240, g), cfg = sh0.join('.'), grp = z === 2 ? 0 : sh0[sh0.length - 1] === 8 ? 0 : sh0[sh0.length - 1], q = r.int(0, 2);
    if (q === 0) return { title: 'Electron shells', spec: 'C1.22', kind: 'diagram', svg, q: 'Which element has this electronic configuration?', o: [ELN[z - 1], ...others(ELN[z - 1], [ELN[z - 2], ELN[z] || ELN[z - 3], ELN[(z + 7) % 20], ELN[(z + 9) % 20]].filter(Boolean), r)], x: `${z} electrons (${cfg}), so ${z} protons: ${ELN[z - 1]} (${ELS[z - 1]}).` };
    if (q === 1) return { title: 'Electron shells', spec: 'C1.22', kind: 'diagram', svg, q: 'What is the electronic configuration shown?', o: [cfg, ...others(cfg, [...new Set([config(z - 1).join('.'), config(z + 1).join('.'), sh0.slice().reverse().join('.'), [Math.min(z, 2), z - 2].join('.'), config(z + 2).join('.'), config(z + 3).join('.'), '1.1'])].filter(x => x && !/(^|\.)0($|\.)|-/.test(x)), r)], x: `Count the electrons in each shell from the inside: ${cfg}.` };
    return { title: 'Electron shells', spec: 'C1.24', kind: 'diagram', svg, q: 'Which group and period of the Periodic Table is this element in?', o: [...new Set([`Group ${grp}, period ${sh0.length}`, `Group ${sh0.length}, period ${grp}`, `Group ${grp}, period ${sh0.length + 1}`, `Group ${grp + 1}, period ${sh0.length}`, `Group ${sh0.length + 1}, period ${grp}`, `Group 0, period ${sh0.length}`, `Group ${grp}, period ${sh0.length + 2}`])].slice(0, 4), x: `Number of shells = period (${sh0.length}). Electrons in the outer shell = group (${grp || '0 — a full outer shell'}).` };
  };

  /* current–voltage characteristics */
  M.iv = r => {
    const kind = r.pick(['res', 'lamp', 'diode']), w = 320, h = 260, cx = 160, cy = 130, s = 100;
    const f = { res: v => v * .8, lamp: v => Math.sign(v) * Math.pow(Math.abs(v), .45) * .8, diode: v => v < .55 ? 0 : (v - .55) * 4 }[kind];
    let g = `<line x1="20" y1="${cy}" x2="${w - 20}" y2="${cy}" stroke="${INK}" stroke-width="1.6"/><line x1="${cx}" y1="20" x2="${cx}" y2="${h - 20}" stroke="${INK}" stroke-width="1.6"/>` + T(w - 22, cy - 8, 'V', { size: 13, w: 700, a: 'end' }) + T(cx + 8, 30, 'I', { size: 13, w: 700, a: 'start' });
    for (let k = -4; k <= 4; k++) if (k) g += `<line x1="${cx + k * 25}" y1="${cy - 3}" x2="${cx + k * 25}" y2="${cy + 3}" stroke="${INK}"/><line x1="${cx - 3}" y1="${cy - k * 25}" x2="${cx + 3}" y2="${cy - k * 25}" stroke="${INK}"/>`;
    const pts = curve(f, -1.2, 1.2, 240).filter(([, i]) => Math.abs(i) <= 1.05).map(([v, i]) => [cx + v * s, cy - i * s]);
    g += `<polyline points="${pts.map(p => p.map(z => z.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#dc2626" stroke-width="2.4"/>`;
    const svg = wrap(w, h, g), nm = { res: 'a resistor at constant temperature', lamp: 'a filament lamp', diode: 'a diode' }[kind];
    return { title: 'Current–voltage graph', spec: 'P2.10', kind: 'graph', svg, q: 'Which component gives this current–voltage graph?', o: [nm, ...others(nm, ['a resistor at constant temperature', 'a filament lamp', 'a diode', 'a fuse'], r)], x: { res: 'A straight line through the origin: current is proportional to voltage, so the resistance stays the same.', lamp: 'The line curves over: as the filament heats up its resistance rises, so the current grows more slowly.', diode: 'Current flows in one direction only, and only once the voltage passes about 0.6 V.' }[kind] };
  };

  /* forces on an object: sometimes drawn to scale (with a scale bar), otherwise every arrow the same length and marked not to scale */
  M.forces = r => {
    const [fu, ff] = r.pick([['N', 1], ['N', 1], ['kN', .01]]), F = v => n(v * ff) + ' ' + fu, scaled = r.f() < .5, bal = r.f() < .3, k = .25, scaleN = 200;
    const fw = scaled ? r.pick([300, 400, 500, 600]) : r.pick([100, 200, 300, 400, 600]);
    const bk = bal ? fw : scaled ? r.pick([200, 300, 400, 500].filter(x => x !== fw)) : r.pick([50, 100, 150, 200, 250].filter(x => x !== fw));
    const vert = scaled ? r.pick([200, 300, 400]) : r.pick([200, 500, 800]), len = v => scaled ? v * k : 70;
    const measure = scaled && !bal && r.f() < .6;
    const cx = 230, cy = 50 + len(vert), bw = 50, bh = 35, H = cy + bh + len(vert) + 45;
    const fa = (x1, y1, x2, y2, c) => arrow(x1, y1, x2, y2, c, 3);
    let g = `<rect x="${cx - bw}" y="${cy - bh}" width="${2 * bw}" height="${2 * bh}" fill="#e5e7eb" stroke="${INK}" stroke-width="2"/>`;
    g += fa(cx + bw, cy, cx + bw + len(fw), cy, '#16a34a') + T(cx + bw + len(fw) / 2, cy - 10, F(fw), { size: 13, w: 700 }) + T(cx + bw + len(fw) / 2, cy + bh + 16, 'driving force', { size: 11 });
    g += fa(cx - bw, cy, cx - bw - len(bk), cy, '#dc2626') + T(cx - bw - len(bk) / 2, cy - 10, measure ? '?' : F(bk), { size: 13, w: 700 }) + T(cx - bw - len(bk) / 2, cy + bh + 16, 'friction + drag', { size: 11 });
    g += fa(cx, cy - bh, cx, cy - bh - len(vert), '#2563eb') + T(cx + 8, cy - bh - len(vert) + 12, F(vert), { size: 13, w: 700, a: 'start' }) + T(cx + 8, cy - bh - len(vert) + 26, 'reaction force', { size: 11, a: 'start' });
    g += fa(cx, cy + bh, cx, cy + bh + len(vert), '#2563eb') + T(cx + 8, cy + bh + len(vert) - 4, F(vert) + ' weight', { size: 13, w: 700, a: 'start' });
    g += scaled ? `<g transform="translate(14 ${H - 14})"><path d="M0 -6v6h${scaleN * k}v-6" fill="none" stroke="${INK}" stroke-width="2"/>${T(scaleN * k + 6, 0, `= ${F(scaleN)}`, { size: 12, w: 700, a: 'start' })}${T(0, -14, 'Drawn to scale', { size: 12, w: 700, a: 'start' })}</g>`
      : T(14, H - 14, 'Not to scale', { size: 12, w: 700, a: 'start', fill: '#555' });
    const svg = wrap(460, H, g), res = fw - bk, title = 'Forces diagram';
    if (measure) return { title, spec: 'P1.15', kind: 'diagram', svg, q: 'The diagram is drawn to scale. Use the scale bar: what is the friction + drag force?', o: [F(bk), ...others(F(bk), [100, 200, 300, 400, 500, 600, 800].map(F), r)], x: `The red arrow is ${bk / scaleN} times as long as the ${F(scaleN)} scale bar: ${bk / scaleN} × ${scaleN} = ${F(bk)}. (So the resultant is ${fw} − ${bk} = ${F(res)} forwards.)` };
    const ans = bal ? F(0) : `${F(Math.abs(res))} to the ${res > 0 ? 'right' : 'left'}`;
    return r.int(0, 1) || bal ? { title, spec: 'P1.15', kind: 'diagram', svg, q: 'What is the resultant force on the object?', o: [ans, ...others(ans, bal ? [`${F(fw + bk)} to the right`, `${F(fw)} to the right`, `${F(2 * vert)} downwards`] : [`${F(fw + bk)} to the right`, `${F(Math.abs(res))} to the ${res > 0 ? 'left' : 'right'}`, F(0), `${F(fw + bk + 2 * vert)}`], r)], x: bal ? 'Up = down and forwards = backwards: the forces are balanced, so the resultant is 0 N (it stays still or keeps moving at a steady speed).' : `Up and down cancel. Horizontally: ${fw} − ${bk} = ${F(Math.abs(res))} to the ${res > 0 ? 'right' : 'left'}.` }
      : { title, spec: 'P1.16', kind: 'diagram', svg, q: 'The object is moving to the right. What happens to its speed?', o: [res > 0 ? 'It speeds up' : 'It slows down', res > 0 ? 'It slows down' : 'It speeds up', 'It stays the same', 'It stops straight away'], x: `The resultant force is ${F(Math.abs(res))} ${res > 0 ? 'forwards, so it accelerates' : 'backwards, so it decelerates'}.` };
  };

  /* pyramid of biomass with numbers (biology maths): sometimes to scale (bar width ∝ biomass), otherwise marked not to scale */
  M.pyramid = r => {
    const L = r.pick([['grass', 'grasshoppers', 'frogs', 'snakes'], ['phytoplankton', 'zooplankton', 'small fish', 'seals'], ['oak tree leaves', 'caterpillars', 'blue tits', 'sparrowhawks']]);
    const [what, pu, pf] = r.pick([['biomass', 'g/m²', 1], ['biomass', 'g/m²', 1], ['biomass', 'kg/m²', .001], ['energy', 'kJ/m²/year', 10]]), scaled = r.f() < .4, levels = scaled ? 3 : 4;
    const b0 = r.pick([1000, 2000, 5000]), b = [b0, b0 * (scaled ? r.pick([20, 25, 40]) : r.pick([10, 10, 20])) / 100]; b.push(b[1] * (scaled ? r.pick([20, 25, 40]) : r.pick([10, 20])) / 100); if (!scaled) b.push(b[2] * 10 / 100);
    let g = ''; const maxW = 320, hgt = 38, cx = 200, wOf = (v, i) => scaled ? Math.max(2, maxW * v / b0) : Math.max(L[i].length * 7.5 + 16, (n(v * pf) + ' ' + pu).length * 6.2 + 14, maxW * Math.pow(v / b0, .35));
    b.forEach((v, i) => { const w = wOf(v, i), y = 210 - i * hgt, fits = w >= Math.max(L[i].length * 7.5, (n(v * pf) + ' ' + pu).length * 6.2) + 10;
      g += `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="${hgt}" fill="${['#86efac', '#fde68a', '#fdba74', '#fca5a5'][i]}" stroke="${INK}"/>`
        + (fits ? T(cx, y + 16, L[i], { size: 12, w: 700 }) + T(cx, y + 31, n(v * pf) + ' ' + pu, { size: 11 }) : `<line x1="${cx + w / 2 + 2}" y1="${y + hgt / 2}" x2="${cx + 40}" y2="${y + hgt / 2}" stroke="#888"/>` + T(cx + 44, y + 16, L[i], { size: 12, w: 700, a: 'start' }) + T(cx + 44, y + 31, n(v * pf) + ' ' + pu, { size: 11, a: 'start' })); });
    g += T(390, 22, scaled ? `Drawn to scale (bar width ∝ ${what})` : 'Not to scale', { size: 11, w: 700, a: 'end', fill: '#555' });
    const svg = wrap(400, 260, g), lvl = r.int(0, levels - 2), eff = b[lvl + 1] / b[lvl] * 100, q = r.int(0, 1);
    if (q === 0) return { title: `Pyramid of ${what}`, spec: 'B4.9', kind: 'diagram', svg, q: `What percentage of the ${what} of the ${L[lvl]} is passed on to the ${L[lvl + 1]}?`, o: [n(eff) + '%', ...uniq(n(eff), [100 - eff, b[lvl] / b[lvl + 1], b[lvl + 1], eff * 10].map(n)).map(v => v + '%')], x: `${n(b[lvl + 1] * pf)} ÷ ${n(b[lvl] * pf)} × 100 = ${n(eff)}%.` };
    return { title: `Pyramid of ${what}`, spec: 'B4.9', kind: 'diagram', svg, q: `Why is there less ${what} at each higher level?`, o: ['Energy is lost at each level, e.g. in respiration, movement and waste', 'Animals higher up are smaller', 'Plants make biomass out of nothing', 'Predators only eat some of the time'], x: 'Only a small fraction is passed on: much is used for respiration (released as heat), lost in faeces and urine, or never eaten.' };
  };

  /* photosynthesis: limiting factors */
  M.photo = r => {
    const hi = r.pick([60, 70, 80]), lo = hi * r.pick([.5, .6]), k = 20;
    const f1 = x => hi * (1 - Math.exp(-x / k)), f2 = x => lo * (1 - Math.exp(-x / (k * .6)));
    const xa = r.pick([10, 15]), xb = r.pick([80, 90]);
    const svg = chart({ xmax: 100, ymax: 100, xstep: 20, ystep: 20, xl: 'Light intensity (a.u.)', yl: 'Rate of photosynthesis (a.u.)', series: [{ pts: curve(f1, 0, 100), label: 'high CO₂', lab: 40 }, { pts: curve(f2, 0, 100), label: 'low CO₂', lab: 35, dash: 1 }], marks: [[xa, f2(xa), 'X'], [xb, f2(xb), 'Y']] });
    return r.int(0, 1) ? { title: 'Photosynthesis: limiting factors', spec: 'B2.20', kind: 'graph', svg, q: 'What is limiting the rate of photosynthesis at point Y?', o: ['Carbon dioxide concentration', 'Light intensity', 'Chlorophyll', 'Oxygen concentration'], x: 'At Y more light makes no difference (the line is flat), but the high-CO₂ line is higher: carbon dioxide is the limiting factor.' }
      : { title: 'Photosynthesis: limiting factors', spec: 'B2.20', kind: 'graph', svg, q: 'What is limiting the rate of photosynthesis at point X?', o: ['Light intensity', 'Carbon dioxide concentration', 'Temperature only', 'Nothing: it is at its maximum'], x: 'At X the line is still rising: more light would increase the rate, so light intensity is the limiting factor.' };
  };

  /* bar chart */
  M.bars = r => {
    const D = r.pick([{ t: 'Blood group', y: 'Number of students', cats: ['O', 'A', 'B', 'AB'], base: [18, 15, 6, 3] }, { t: 'Seeds germinated', y: 'Seeds germinated (out of 30)', cats: ['5 °C', '15 °C', '25 °C', '35 °C'], base: [4, 16, 26, 12], t2: 'Temperature' }, { t: 'Fuel', y: 'Temperature rise (°C)', cats: ['ethanol', 'propanol', 'butanol', 'pentanol'], base: [12, 16, 22, 26] }]);
    const v = D.base.map(x => x + r.int(-2, 2)), ymax = Math.ceil(Math.max(...v) / 5) * 5 + 5, w = 380, h = 250, L = 52, B = 42, px = i => L + 25 + i * 72, py = y => h - B - y / ymax * (h - 14 - B);
    let g = ''; for (let y = 0; y <= ymax; y += 5) g += `<line x1="${L}" y1="${py(y)}" x2="${w - 10}" y2="${py(y)}" stroke="${GRID}"/>` + T(L - 6, py(y) + 4, y, { size: 11, a: 'end' });
    v.forEach((y, i) => { g += `<rect x="${px(i)}" y="${py(y)}" width="44" height="${py(0) - py(y)}" fill="#93c5fd" stroke="${INK}"/>` + T(px(i) + 22, py(0) + 15, D.cats[i], { size: 11 }); });
    g += `<line x1="${L}" y1="${py(0)}" x2="${w - 10}" y2="${py(0)}" stroke="${INK}" stroke-width="1.6"/><line x1="${L}" y1="${py(0)}" x2="${L}" y2="14" stroke="${INK}" stroke-width="1.6"/>` + T(14, (py(0) + 14) / 2, D.y, { size: 12, w: 600, rot: -90 }) + T((L + w) / 2, h - 6, D.t2 || D.t, { size: 12, w: 600 });
    const svg = wrap(w, h, g), i = r.int(0, 3), j = (i + 2) % 4, diff = Math.abs(v[i] - v[j]), tot = v.reduce((a, b) => a + b, 0);
    return (D.t !== 'Blood group' || r.int(0, 1)) ? { title: 'Bar chart', spec: '—', kind: 'graph', svg, q: `How many more is ${v[i] > v[j] ? D.cats[i] : D.cats[j]} than ${v[i] > v[j] ? D.cats[j] : D.cats[i]}?`, o: [String(diff), ...uniq(diff, [v[i] + v[j], Math.max(v[i], v[j]), diff + 2, diff * 2]).map(String)], x: `Read both bars: ${Math.max(v[i], v[j])} − ${Math.min(v[i], v[j])} = ${diff}.` }
      : { title: 'Bar chart', spec: '—', kind: 'graph', svg, q: `What percentage of the total is ${D.cats[i]}?`, o: [n(v[i] / tot * 100) + '%', ...uniq(n(v[i] / tot * 100), [v[i], 25, tot / v[i], v[i] / 100 * tot].map(n)).map(x => x + '%')], x: `Total = ${v.join(' + ')} = ${tot}. ${v[i]} ÷ ${tot} × 100 = ${n(v[i] / tot * 100)}%.` };
  };

  /* plant or animal cell, labelled */
  M.cell = r => {
    const plant = r.int(0, 1), cx = 170, cy = 120; let g = '', parts = {};
    if (plant) {
      g += `<rect x="40" y="30" width="260" height="180" rx="10" fill="#bbf7d0" stroke="#166534" stroke-width="7"/><rect x="48" y="38" width="244" height="164" rx="6" fill="#ecfccb" stroke="#4d7c0f" stroke-width="1.5"/>`
        + `<rect x="120" y="60" width="150" height="110" rx="40" fill="#e0f2fe" stroke="#0369a1"/>` + `<circle cx="85" cy="90" r="20" fill="#c4b5fd" stroke="#5b21b6"/><circle cx="85" cy="90" r="6" fill="#7c3aed"/>`;
      [[70, 160], [100, 185], [255, 185], [70, 130]].forEach(([x, y]) => { g += `<ellipse cx="${x}" cy="${y}" rx="13" ry="7" fill="#16a34a" stroke="#14532d"/>`; });
      parts = { 'cell wall': [40, 50], 'cell membrane': [48, 200], nucleus: [85, 90], vacuole: [195, 115], chloroplast: [255, 185], cytoplasm: [110, 185] };
    } else {
      g += `<path d="M60 120C50 60 120 30 180 40C260 50 300 90 290 140C280 200 200 215 140 205C80 195 65 170 60 120Z" fill="#fde68a" stroke="#92400e" stroke-width="2"/>` + `<circle cx="160" cy="115" r="26" fill="#c4b5fd" stroke="#5b21b6"/><circle cx="160" cy="115" r="7" fill="#7c3aed"/>`;
      [[230, 90], [110, 160], [240, 160]].forEach(([x, y]) => { g += `<ellipse cx="${x}" cy="${y}" rx="11" ry="5" fill="#fb923c" stroke="#9a3412"/>`; });
      parts = { 'cell membrane': [290, 140], nucleus: [160, 115], cytoplasm: [200, 185], mitochondrion: [230, 90] };
    }
    const keys = sh(Object.keys(parts), r).slice(0, 4).sort((a, b) => parts[a][1] - parts[b][1]), letters = ['A', 'B', 'C', 'D'];
    keys.forEach((k, i) => { const [x, y] = parts[k], lx = 350, ly = 40 + i * 50; g += `<line x1="${x}" y1="${y}" x2="${lx - 10}" y2="${ly}" stroke="${INK}"/>` + `<circle cx="${x}" cy="${y}" r="2.5" fill="${INK}"/>` + T(lx, ly + 5, letters[i], { size: 15, w: 700 }); });
    const svg = wrap(380, 240, g), t = r.int(0, keys.length - 1);
    if (r.f() < .35) return { title: plant ? 'Plant cell' : 'Animal cell', spec: 'B2.2', kind: 'diagram', svg, q: 'Is this a plant cell or an animal cell?', o: plant ? ['Plant: it has a cell wall, a large vacuole and chloroplasts', 'Animal: it has a nucleus', 'Plant: it has a cell membrane', 'Animal: it has no cell wall'] : ['Animal: no cell wall, no large vacuole, no chloroplasts', 'Plant: it has a nucleus', 'Plant: it has mitochondria', 'Animal: it has a cell wall'], x: plant ? 'Only plant cells have a cellulose cell wall, a permanent vacuole and chloroplasts.' : 'It has a nucleus, cytoplasm, a membrane and mitochondria but no cell wall, vacuole or chloroplasts: an animal cell.' };
    return { title: plant ? 'Plant cell' : 'Animal cell', spec: 'B2.2', kind: 'diagram', svg, q: `What is part ${letters[t]}?`, o: [keys[t], ...others(keys[t], ['nucleus', 'cell membrane', 'cell wall', 'cytoplasm', 'vacuole', 'chloroplast', 'mitochondrion', 'ribosome'], r)], x: `${letters[t]} points to the ${keys[t]}.` };
  };

  /* Sankey diagram (GCSE style): one block on the left that divides; one outline round the whole thing, so there are no
     lines between transfers; each transfer ends in its own arrowhead. Widths to scale. Sometimes on squared paper. */
  const SANKEY_DEV = [
    ['electric motor', 'electrical', 'kinetic', ['thermal', 'sound'], [8, 14]], ['filament lamp', 'electrical', 'light', ['thermal'], [2, 2]],
    ['LED lamp', 'electrical', 'light', ['thermal'], [14, 16]], ['kettle', 'electrical', 'thermal (water)', ['thermal (surroundings)', 'sound'], [16, 18]],
    ['car engine', 'chemical', 'kinetic', ['thermal', 'sound'], [4, 6]], ['television', 'electrical', 'light and sound', ['thermal'], [6, 10]],
    ['coal power station', 'chemical', 'electrical', ['thermal (surroundings)'], [7, 8]], ['solar cell', 'light', 'electrical', ['thermal'], [3, 4]],
    ['cyclist', 'chemical', 'kinetic', ['thermal', 'sound'], [4, 5]]];
  M.sankey = r => {
    const [name, inT, useT, wasteT, [k0, k1]] = r.pick(SANKEY_DEV), N = 20, sq = 8, grid = r.f() < (r.hard ? .6 : .3);
    const unit = r.pick(['J', 'J', 'kJ', 'MJ']), v = r.pick(unit === 'MJ' ? [1, 2, 5] : unit === 'kJ' ? [1, 2, 5, 10] : [5, 10, 20, 50]);
    const ku = r.int(k0, k1), kw = wasteT.length === 2 ? (a => [a, N - ku - a])(Math.max(1, Math.min(N - ku - 1, Math.round((N - ku) * (.7 + r.f() * .15))))) : [N - ku];
    const E = N * v, use = ku * v, ws = kw.map(k => k * v), waste = E - use, x0 = 20, y0 = 36, H = N * sq, ybot = y0 + H + 40;
    const turn = []; let xr = x0 + 15 * sq; for (let k = kw.length - 1; k >= 0; k--) { turn[k] = xr; xr += Math.max(kw[k] * sq + 6 * sq, 108); }   // lowest band turns first, each band clear of the one below
    const xu = Math.max(xr - sq, x0 + 32 * sq), WD = xu + 130;
    const hu = ku * sq, tipU = Math.min(18, hu / 2 + 4);
    let path = `M${x0} ${y0}H${xu}L${xu + tipU} ${y0 + hu / 2}L${xu} ${y0 + hu}`, a = y0 + hu; const tips = [];
    kw.forEach((k, i) => { const t = k * sq, xt = turn[i], tip = Math.min(16, t / 2 + 4); path += `H${xt + t}V${ybot}L${xt + t / 2} ${ybot + tip}L${xt} ${ybot}V${a + t}`; tips.push([xt + t / 2, ybot + tip]); a += t; });
    path += `H${x0}Z`;
    const hide = grid ? r.int(0, kw.length) : -1;   // on squared paper one value is left for the student to count
    const val = (x, i) => i === hide ? '?' : `${n(x)} ${unit}`;
    let g = '';
    if (grid) { for (let x = x0 - 2 * sq; x <= WD - 60; x += sq) g += `<line x1="${x}" y1="${y0 - 2 * sq}" x2="${x}" y2="${ybot + 3 * sq}" stroke="#d6e4f0" stroke-width="${(x - x0) % (5 * sq) ? .6 : 1.2}"/>`;
      for (let y = y0 - 2 * sq; y <= ybot + 3 * sq; y += sq) g += `<line x1="${x0 - 2 * sq}" y1="${y}" x2="${WD - 60}" y2="${y}" stroke="#d6e4f0" stroke-width="${(y - y0) % (5 * sq) ? .6 : 1.2}"/>`; }
    g += `<path d="${path}" fill="${grid ? 'rgba(255,255,255,.15)' : '#fff'}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
    g += T(x0 + 50, y0 + H / 2 - 2, `${E} ${unit}`, { size: 14, w: 700 }) + T(x0 + 50, y0 + H / 2 + 15, inT, { size: 12 });
    g += T(xu + tipU + 8, y0 + hu / 2, val(use, 0), { size: 13, w: 700, a: 'start' }) + T(xu + tipU + 8, y0 + hu / 2 + 15, useT, { size: 11, a: 'start' }) + T(xu + tipU + 8, y0 + hu / 2 + 29, '(useful)', { size: 11, a: 'start', fill: '#555' });
    kw.forEach((k, i) => { const [x, y] = tips[i]; g += T(x, y + 16, val(ws[i], i + 1), { size: 13, w: 700 }) + T(x, y + 31, wasteT[i], { size: 11 }) + T(x, y + 44, '(wasted)', { size: 11, fill: '#555' }); });
    g += grid ? T(WD - 10, 18, `1 small square = ${v} ${unit}`, { size: 12, w: 700, a: 'end' }) : T(WD - 10, 18, 'Drawn to scale', { size: 11, a: 'end', fill: '#555' });
    const svg = wrap(WD, ybot + 76, g), eff = use / E * 100, title = 'Sankey diagram';
    if (grid && hide >= 0) { const ans = hide === 0 ? use : ws[hide - 1], what = hide === 0 ? `usefully transferred as ${useT}` : `wasted as ${wasteT[hide - 1]}`, k = hide === 0 ? ku : kw[hide - 1];
      return { title, spec: 'P4.3', kind: 'diagram', svg, q: `How much energy is ${what}?`, o: [n(ans) + ' ' + unit, ...uniq(ans, [k, ans * 2, E - ans, ans + v, ans - v]).map(x => n(x) + ' ' + unit)], x: `Count the squares across that arrow: ${k} squares × ${v} ${unit} = ${n(ans)} ${unit}.` }; }
    const q = r.int(0, kw.length === 2 ? 2 : 1);
    if (q === 0) return { title, spec: 'P4.4', kind: 'diagram', svg, q: `What is the efficiency of the ${name}?`, o: [n(eff) + '%', ...uniq(n(eff), [waste / E * 100, E / use, use / waste * 100, eff / 2].map(n)).map(x => x + '%')], x: `Efficiency = useful energy out ÷ total energy in × 100 = ${use} ÷ ${E} × 100 = ${n(eff)}%.` };
    if (q === 1) return { title, spec: 'P4.3', kind: 'diagram', svg, q: 'How much energy is wasted altogether?', o: [n(waste) + ' ' + unit, ...uniq(waste, [use, E, ws[0] === waste ? E + use : ws[0], E - waste / 2]).map(x => n(x) + ' ' + unit)], x: `Energy is conserved: wasted = in − useful = ${E} − ${use} = ${n(waste)} ${unit}.` };
    return { title, spec: 'P4.3', kind: 'diagram', svg, q: `Why is the ${wasteT[1]} arrow so much thinner than the others?`, o: [`Less energy is transferred as ${wasteT[1]}`, `${wasteT[1][0].toUpperCase() + wasteT[1].slice(1)} is a less useful kind of energy`, `${wasteT[1][0].toUpperCase() + wasteT[1].slice(1)} energy is destroyed`, 'It is transferred more slowly'], x: `The width of each arrow is to scale with the energy it carries: only ${n(ws[1])} ${unit} of the ${E} ${unit}.` };
  };

  /* transverse and longitudinal waves: number of waves, wavelength, amplitude, units and axis all vary */
  function waveAxes({ xmax, xstep, Y, ystep, xl, yl, f, w = 420, h = 240 }) {
    const L = 52, R = 18, top = 16, bot = h - 40, px = x => L + x / xmax * (w - L - R), py = y => top + (Y - y) / (2 * Y) * (bot - top);
    let g = '';
    for (let y = -Y; y <= Y + 1e-9; y += ystep) g += `<line x1="${L}" y1="${py(y)}" x2="${w - R}" y2="${py(y)}" stroke="${GRID}"/>` + T(L - 6, py(y) + 4, n(y), { size: 11, a: 'end' });
    for (let x = 0; x <= xmax + 1e-9; x += xstep) g += `<line x1="${px(x)}" y1="${top}" x2="${px(x)}" y2="${bot}" stroke="${GRID}"/>` + T(px(x), bot + 16, n(x), { size: 11 });
    g += `<line x1="${L}" y1="${py(0)}" x2="${w - R}" y2="${py(0)}" stroke="#666" stroke-dasharray="5 3"/><line x1="${L}" y1="${top}" x2="${L}" y2="${bot}" stroke="${INK}" stroke-width="1.6"/>`;
    g += `<polyline points="${curve(f, 0, xmax, 240).map(([x, y]) => px(x).toFixed(1) + ',' + py(y).toFixed(1)).join(' ')}" fill="none" stroke="#dc2626" stroke-width="2.4"/>`;
    g += T((L + w - R) / 2, h - 6, xl, { size: 12, w: 600 }) + T(14, (top + bot) / 2, yl, { size: 12, w: 600, rot: -90 });
    return wrap(w, h, g);
  }
  M.wave = r => {
    const kind = r.pick(['dist', 'dist', 'time', 'long']), cyc = r.pick([1.5, 2, 2.5, 3, 4, 5]), title = 'Wave';
    if (kind === 'long') {   /* a longitudinal wave on a slinky, with a ruler */
      const U = r.pick([['cm', [2, 4, 5, 8, 10]], ['m', [0.5, 1, 2]], ['mm', [5, 10, 20]]]), lam = r.pick(U[1]), waves = r.pick([3, 4, 5]), len = lam * waves, w = 440, L = 30, R = 20, px = x => L + x / len * (w - L - R);
      let g = '', x = 0; const ph = r.f();
      while (x <= len) { g += `<line x1="${px(x).toFixed(1)}" y1="30" x2="${px(x).toFixed(1)}" y2="90" stroke="${INK}" stroke-width="1.6"/>`; x += lam / 13 * (1 + .6 * Math.sin(2 * Math.PI * (x / lam + ph))); }
      for (let i = 0; i <= waves * 2; i++) { const t = i * lam / 2; g += `<line x1="${px(t)}" y1="112" x2="${px(t)}" y2="${i % 2 ? 118 : 122}" stroke="${INK}"/>` + (i % 2 ? '' : T(px(t), 136, n(t), { size: 11 })); }
      g += `<line x1="${px(0)}" y1="112" x2="${px(len)}" y2="112" stroke="${INK}"/>` + T(w / 2, 154, `Distance (${U[0]})`, { size: 12, w: 600 });
      const cx = (((.75 - ph) % 1 + 1) % 1) * lam, rx = cx + lam / 2;   // coils are closest where the sine is −1   // first compression and the rarefaction after it
      g += T(px(cx), 22, 'C', { size: 13, w: 700, fill: '#2563eb' }) + T(px(rx), 22, 'R', { size: 13, w: 700, fill: '#2563eb' });
      const svg = wrap(w, 162, g);
      return r.int(0, 1) ? { title: 'Longitudinal wave', spec: 'P3.3', kind: 'diagram', svg, q: 'Use the scale. What is the wavelength of this wave?', o: [n(lam) + ' ' + U[0], ...uniq(lam, [lam / 2, lam * 2, len, lam * 3]).map(v => n(v) + ' ' + U[0])], x: `Wavelength = distance from the middle of one compression to the middle of the next: ${n(lam)} ${U[0]}.` }
        : { title: 'Longitudinal wave', spec: 'P3.2', kind: 'diagram', svg, q: 'What are the regions labelled C and R?', o: ['C = compression, R = rarefaction', 'C = rarefaction, R = compression', 'C = crest, R = trough', 'C = trough, R = crest'], x: 'Where the coils are squashed together is a compression; where they are spread out is a rarefaction. Crests and troughs are for transverse waves.' };
    }
    const A = r.pick([0.5, 1, 1.5, 2, 3, 4, 5, 6]), Y = A < 1 ? 1 : A <= 2 ? Math.ceil(A) + 1 : Math.ceil((A + 1) / 2) * 2, ystep = Y <= 3 ? .5 * (Y > 1 ? 2 : 1) : 2, ph = r.pick([0, .25, .5]);
    const yU = r.pick(['cm', 'cm', 'mm', 'm']);
    if (kind === 'time') {
      const [tU, Ts] = r.pick([['s', [0.2, 0.25, 0.5, 2, 4]], ['ms', [2, 4, 5, 10, 20]]]), Tp = r.pick(Ts), xmax = Tp * cyc, fr = tU === 'ms' ? 1000 / Tp : 1 / Tp;
      const svg = waveAxes({ xmax, xstep: Tp / 2, Y, ystep, xl: `Time (${tU})`, yl: `Displacement (${yU})`, f: x => A * Math.sin(2 * Math.PI * (x / Tp + ph)) });
      if (r.int(0, 1)) return { title: 'Wave: displacement–time', spec: 'P3.3', kind: 'graph', svg, q: 'What is the time period of this wave?', o: [n(Tp) + ' ' + tU, ...uniq(Tp, [Tp / 2, Tp * 2, xmax, A]).map(v => n(v) + ' ' + tU)], x: `Period = time for one complete wave (peak to next peak): ${n(Tp)} ${tU}.` };
      return { title: 'Wave: displacement–time', spec: 'P3.5', kind: 'graph', svg, q: 'What is the frequency of this wave?', o: [n(fr) + ' Hz', ...uniq(n(fr), [1 / Tp, Tp, 2 * fr, fr / 2, 1000 * Tp].map(n)).map(v => v + ' Hz')], x: `Period T = ${n(Tp)} ${tU}${tU === 'ms' ? ` = ${n(Tp / 1000)} s` : ''}. f = 1 ÷ T = ${n(fr)} Hz.` };
    }
    const [xU, lams] = r.pick([['cm', [2, 4, 5, 8, 10, 20]], ['m', [0.5, 1, 2, 4, 5]], ['mm', [2, 4, 5, 10]]]), lam = r.pick(lams), xmax = lam * cyc;
    const svg = waveAxes({ xmax, xstep: cyc > 3 ? lam : lam / 2, Y, ystep, xl: `Distance (${xU})`, yl: `Displacement (${yU})`, f: x => A * Math.sin(2 * Math.PI * (x / lam + ph)) });
    const q = r.int(0, r.hard ? 2 : 1);
    if (q === 0) return { title: 'Wave: displacement–distance', spec: 'P3.3', kind: 'graph', svg, q: 'What is the wavelength of this wave?', o: [n(lam) + ' ' + xU, ...uniq(lam, [lam / 2, lam * 2, xmax, lam * 1.5]).map(v => n(v) + ' ' + xU)], x: `Wavelength = distance from one peak to the next (one full wave): ${n(lam)} ${xU}. There are ${cyc} waves on the graph.` };
    if (q === 1) return { title: 'Wave: displacement–distance', spec: 'P3.3', kind: 'graph', svg, q: 'The dashed line is the rest position. What is the amplitude?', o: [n(A) + ' ' + yU, ...uniq(A, [2 * A, A + ystep, Y, 2 * Y]).map(v => n(v) + ' ' + yU)], x: `Amplitude = height of a peak above the rest position: ${n(A)} ${yU} (not peak to trough, which is ${n(2 * A)} ${yU}).` };
    const fq = r.pick([2, 5, 10, 20, 50]), lm = xU === 'm' ? lam : xU === 'cm' ? lam / 100 : lam / 1000, sp = fq * lm;
    return { title: 'Wave: displacement–distance', spec: 'P3.5', kind: 'graph', svg, q: `The frequency is ${fq} Hz. What is the wave speed?`, o: [n(sp) + ' m/s', ...uniq(n(sp), [fq * lam, fq / lm, sp * 10, sp / 10].map(n)).map(v => v + ' m/s')], x: `v = f × λ = ${fq} × ${n(lm)} m = ${n(sp)} m/s.${xU !== 'm' ? ' (Convert the wavelength to metres first.)' : ''}` };
  };

  /* magnetic fields traced from pole "charges": field lines never cross, they leave N and enter S.
     Single bar magnet (horizontal or vertical), two magnets attracting or repelling, or the uniform field between flat poles. */
  function traceField(Q, box, starts, hidden) {
    const E = (x, y) => { let ex = 0, ey = 0; Q.forEach(c => { const dx = x - c.x, dy = y - c.y, d3 = Math.pow(dx * dx + dy * dy, 1.5) + 1e-6; ex += c.q * dx / d3; ey += c.q * dy / d3; }); const m = Math.hypot(ex, ey) || 1; return [ex / m, ey / m]; };
    /* dir 1 = follow the field from an N pole; dir -1 = follow it backwards from an S pole, kept only if it never reaches an N pole (lines that arrive from outside the picture) */
    return starts.map(([x, y, dir = 1]) => { const pts = [[x, y]]; let px = x, py = y, closed = false;
      for (let i = 0; i < 1600; i++) { let [ax, ay] = E(px, py); ax *= dir; ay *= dir; let [bx, by] = E(px + ax, py + ay); bx *= dir; by *= dir; px += (ax + bx); py += (ay + by);
        pts.push([px, py]); if (Math.abs(px) > box[0] || Math.abs(py) > box[1]) break; if (Q.some(c => c.q === -dir && Math.hypot(px - c.x, py - c.y) < 3)) { closed = true; break; } }
      if (dir < 0) { if (closed) return { pts: [], vis: [] }; pts.reverse(); }
      const vis = pts.filter(p => !hidden(p)); return { pts, vis }; });
  }
  M.magnet = r => {
    const kind = r.hard ? r.pick(['single', 'attract', 'repel', 'uniform']) : r.pick(['single', 'single', 'attract', 'repel', 'uniform']);
    const vert = kind === 'single' && r.f() < .35, W = vert ? 340 : 480, H = vert ? 420 : 300, BX = vert ? [H / 2, W / 2] : [W / 2, H / 2];
    const hw = r.pick([55, 65, 75]), hh = r.pick([14, 17, 20]), m = r.pick([5, 6, 7]);
    const mags = [], Q = [];
    const bar = (cx, nLeft) => { mags.push({ x: cx - hw, y: -hh, w: 2 * hw, h: 2 * hh, nLeft }); const a = hw - hh * .7; Q.push({ x: cx + (nLeft ? -a : a), y: 0, q: 1, mate: Q.length + 1 }, { x: cx + (nLeft ? a : -a), y: 0, q: -1 }); };
    let gap = 0;
    if (kind === 'single') bar(0, r.int(0, 1) === 1);
    else if (kind === 'attract' || kind === 'repel') { gap = r.pick([60, 80, 100]); const off = hw + gap / 2, flip = r.int(0, 1) === 1;
      if (kind === 'attract') { bar(-off, flip); bar(off, flip); } else { bar(-off, flip); bar(off, !flip); } }
    else { const fw = 40, fh = r.pick([70, 90]), g2 = r.pick([90, 120, 150]) / 2, nLeft = r.int(0, 1) === 1, k = 9;
      mags.push({ x: -g2 - fw, y: -fh, w: fw, h: 2 * fh, nLeft, face: 1 }, { x: g2, y: -fh, w: fw, h: 2 * fh, nLeft, face: 2 });
      for (let i = 0; i < k; i++) { const y = -fh + 6 + i * (2 * fh - 12) / (k - 1); Q.push({ x: (nLeft ? -1 : 1) * (g2 + 4), y, q: 1 }, { x: (nLeft ? 1 : -1) * (g2 + 4), y, q: -1 }); } }
    const inMag = p => mags.some(b => p[0] > b.x - 1 && p[0] < b.x + b.w + 1 && p[1] > b.y - 1 && p[1] < b.y + b.h + 1);
    const starts = [];
    Q.forEach((c, i) => {
      if (kind === 'uniform') { if (c.q > 0) starts.push([c.x + (c.x < 0 ? 4 : -4), c.y]); return; }
      const mate = c.q > 0 ? Q[c.mate] : Q[i - 1], ref = Math.atan2(mate.y - c.y, mate.x - c.x);   // equal-flux starting angles round each pole
      for (let j = 1; j <= m; j++) { const th = Math.acos(1 - 2 * (j - .5) / m); [1, -1].forEach(s => starts.push([c.x + 3 * Math.cos(ref + s * th), c.y + 3 * Math.sin(ref + s * th), c.q])); } });
    const lines = traceField(Q, [BX[0] - 6, BX[1] - 6], starts, inMag);
    const map = vert ? ([x, y]) => [W / 2 + y, H / 2 + x] : ([x, y]) => [W / 2 + x, H / 2 + y];
    let g = ''; const heads = [];
    lines.forEach(({ vis }) => { if (vis.length < 15) return;
      g += `<polyline points="${vis.filter((_, i) => i % 2 === 0 || i === vis.length - 1).map(p => map(p).map(v => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#444" stroke-width="1.5"/>`;
      const i = Math.floor(vis.length / 2), [ax, ay] = map(vis[i - 2]), [bx, by] = map(vis[i + 2]); heads.push([bx, by, Math.atan2(by - ay, bx - ax) * 180 / Math.PI]); });
    heads.forEach(([x, y, a]) => { g += arrowHead(x, y, a, '#444', 8); });
    const hidePoles = r.f() < .5;
    mags.forEach(b => { const [x1, y1] = map([b.x, b.y]), [x2, y2] = map([b.x + b.w, b.y + b.h]), X = Math.min(x1, x2), Y0 = Math.min(y1, y2), w = Math.abs(x2 - x1), h = Math.abs(y2 - y1);
      if (b.face) { const isN = (b.face === 1) === b.nLeft; g += `<rect x="${X}" y="${Y0}" width="${w}" height="${h}" fill="${hidePoles ? '#d1d5db' : isN ? '#fecaca' : '#bfdbfe'}" stroke="${INK}" stroke-width="2"/>` + T(X + w / 2, Y0 + h / 2 + 7, hidePoles ? '?' : isN ? 'N' : 'S', { size: 20, w: 700 }); return; }
      const half = vert ? [[X, Y0, w, h / 2], [X, Y0 + h / 2, w, h / 2]] : [[X, Y0, w / 2, h], [X + w / 2, Y0, w / 2, h]];
      half.forEach(([x, y, ww, hh2], i) => { const isN = (i === 0) === b.nLeft; g += `<rect x="${x}" y="${y}" width="${ww}" height="${hh2}" fill="${hidePoles ? '#d1d5db' : isN ? '#fecaca' : '#bfdbfe'}" stroke="${INK}" stroke-width="2"/>` + T(x + ww / 2, y + hh2 / 2 + 7, hidePoles ? '?' : isN ? 'N' : 'S', { size: 18, w: 700 }); }); });
    const title = kind === 'single' ? 'Magnetic field of a bar magnet' : kind === 'uniform' ? 'Magnetic field between two flat poles' : 'Magnetic field of two bar magnets';
    if (kind === 'single') {
      const b = mags[0], nEnd = b.nLeft ? (vert ? 'The top end' : 'The left end') : (vert ? 'The bottom end' : 'The right end'), sEnd = b.nLeft ? (vert ? 'The bottom end' : 'The right end') : (vert ? 'The top end' : 'The left end');
      if (hidePoles) return { title, spec: 'P6.4', kind: 'diagram', svg: wrap(W, H, g), q: 'Which end of the bar magnet is the north pole?', o: [nEnd, sEnd, 'Both ends', 'You can\'t tell from the field lines'], x: 'Field lines come out of the north pole and go into the south pole. Follow the arrows back to the end they leave from.' };
      const P = map([b.nLeft ? -hw - 14 : hw + 14, -hh - 10]), Qp = map([BX[0] * .78, -BX[1] * .82]);
      g += `<circle cx="${P[0]}" cy="${P[1]}" r="4.5" fill="${INK}"/>` + T(P[0] - 12, P[1] - 6, 'P', { size: 14, w: 700 }) + `<circle cx="${Qp[0]}" cy="${Qp[1]}" r="4.5" fill="${INK}"/>` + T(Qp[0] + 10, Qp[1] - 6, 'Q', { size: 14, w: 700, a: 'start' });
      return { title, spec: 'P6.4', kind: 'diagram', svg: wrap(W, H, g), q: 'Where is the magnetic field stronger, at P or at Q?', o: ['P: the field lines are closer together', 'Q: it is further from the magnet', 'The same everywhere', 'Q: the field lines are more curved'], x: 'The closer together the field lines, the stronger the field. They are most crowded near the poles.' };
    }
    if (kind === 'uniform') return hidePoles
      ? { title, spec: 'P6.4', kind: 'diagram', svg: wrap(W, H, g), q: 'Which pole is on the left?', o: [mags[0].nLeft ? 'North' : 'South', mags[0].nLeft ? 'South' : 'North', 'Both are north', 'You can\'t tell'], x: 'The field lines point from north to south across the gap. Look at which way the arrows go.' }
      : { title, spec: 'P6.4', kind: 'diagram', svg: wrap(W, H, g), q: 'What is the magnetic field like in the middle of the gap?', o: ['Uniform: the same strength and direction everywhere', 'Strongest in the middle of the gap', 'Zero, because the poles cancel out', 'It points from S to N'], x: 'The lines are straight, parallel and evenly spaced, so the field is uniform. (It points from N to S and only spreads out at the edges.)' };
    const facing = kind === 'attract' ? 'opposite poles facing' : 'like poles facing';
    if (hidePoles || kind === 'attract') return { title, spec: 'P6.4', kind: 'diagram', svg: wrap(W, H, g), q: 'Will these two magnets attract or repel each other?', o: [kind === 'attract' ? 'Attract: field lines join one magnet to the other' : 'Repel: the field lines push apart and don\'t join', kind === 'attract' ? 'Repel: field lines join one magnet to the other' : 'Attract: the field lines push apart and don\'t join', 'Neither: magnets only affect iron', 'You can\'t tell without the pole labels'], x: kind === 'attract' ? `Lines go straight across the gap from one magnet into the other (${facing}), so they attract.` : `The lines from the two facing poles bend away from each other and leave a point with no field in the middle (${facing}), so they repel.` };
    g += `<circle cx="${W / 2}" cy="${H / 2}" r="4" fill="#dc2626"/>` + T(W / 2 + 8, H / 2 - 8, 'X', { size: 14, w: 700, a: 'start', fill: '#dc2626' });
    return { title, spec: 'P6.4', kind: 'diagram', svg: wrap(W, H, g), q: 'What is at point X, halfway between the magnets?', o: ['A neutral point: the two fields cancel, so there is no magnetic field', 'The strongest part of the field', 'A third pole', 'A point where the field lines cross'], x: 'Like poles face each other, so their fields point in opposite directions and cancel at X. Field lines never cross.' };
  };

  /* cells: drawn with the shared cell engine (/js/cells.js, window.Cells) when the page has loaded it */
  const CELL_KIND = { animal: 'an animal cell', plant: 'a plant cell', yeast: 'a fungus (yeast)', hypha: 'a fungus (hypha)', rod: 'a bacterium', coccus: 'a bacterium' };
  const cellOld = M.cell;
  M.cell = r => {
    const C = typeof window !== 'undefined' && window.Cells; if (!C) return cellOld(r);
    const type = r.pick(r.hard ? ['animal', 'plant', 'yeast', 'hypha', 'rod', 'coccus'] : ['animal', 'plant', 'plant', 'animal', 'yeast', 'rod']), style = r.pick(['exam', 'colour']);
    const c = C.cell(type, style, Math.floor(r.f() * 1e9) + 1), keys = sh(c.has.filter(k => c.parts[k]), r).slice(0, 4);
    const left = keys.filter(k => c.parts[k][0] < 200).sort((a, b) => c.parts[a][1] - c.parts[b][1]), right = keys.filter(k => c.parts[k][0] >= 200).sort((a, b) => c.parts[a][1] - c.parts[b][1]);
    const letter = {}; let g = `<clipPath id="cellclip"><rect x="-4" y="0" width="408" height="280"/></clipPath><g clip-path="url(#cellclip)">${c.svg}</g>`, li = 0;
    [[left, -40], [right, 440]].forEach(([ks, lx]) => ks.forEach((k, i) => { const L = 'ABCD'[li++]; letter[k] = L; const ly = 40 + (i + .5) * (200 / ks.length), [x, y] = c.parts[k];
      g += `<line x1="${x}" y1="${y}" x2="${lx + (lx < 0 ? 14 : -14)}" y2="${ly}" stroke="${INK}" stroke-width="1.3"/><circle cx="${x}" cy="${y}" r="2.6" fill="${INK}"/>` + T(lx, ly + 6, L, { size: 17, w: 700 }); }));
    const svg = `<svg viewBox="-60 0 520 280" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;background:#fff">${g}</svg>`, k = r.pick(keys), L = letter[k], P = C.PARTS, title = 'Cell diagram';
    const q = r.int(0, 2);
    if (q === 0) return { title, spec: 'B2.2', kind: 'diagram', svg, q: `What is part ${L}?`, o: [P[k].name, ...others(P[k].name, Object.values(P).map(p => p.name), r)], x: `${L} is the ${P[k].name.toLowerCase()}: ${P[k].fn.toLowerCase()}.` };
    if (q === 1) return { title, spec: 'B2.2', kind: 'diagram', svg, q: `What is the job of part ${L}?`, o: [P[k].fn, ...others(P[k].fn, Object.values(P).map(p => p.fn), r)], x: `${L} is the ${P[k].name.toLowerCase()}.` };
    const ans = CELL_KIND[type], why = { animal: 'a nucleus but no cell wall, no chloroplasts and no large vacuole', plant: 'a cell wall, chloroplasts and a large permanent vacuole', yeast: 'a cell wall and a nucleus but no chloroplasts, and it is a single oval cell', hypha: 'a cell wall and several nuclei in long threads, but no chloroplasts', rod: 'no nucleus: a loop of DNA and plasmids instead', coccus: 'no nucleus: a loop of DNA and plasmids instead' }[type];
    return { title, spec: 'B2.2', kind: 'diagram', svg, q: 'What kind of organism is this cell from?', o: [ans, ...others(ans, [...new Set(Object.values(CELL_KIND))], r)], x: `It has ${why}, so it's ${ans}.` };
  };

  /* ---------- light: angle arcs measured clockwise from "up" ---------- */
  const at = (ox, oy, a, L) => [ox + Math.sin(a * Math.PI / 180) * L, oy - Math.cos(a * Math.PI / 180) * L];
  const angArc = (ox, oy, a0, a1, rad, lab, col = INK) => { const [x0, y0] = at(ox, oy, a0, rad), [x1, y1] = at(ox, oy, a1, rad), [mx, my] = at(ox, oy, (a0 + a1) / 2, rad + 13);
    return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${rad} ${rad} 0 0 ${a1 > a0 ? 1 : 0} ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${col}" stroke-width="1.3"/>` + (lab ? T(mx.toFixed(1), (my + 4).toFixed(1), lab, { size: 13, w: 700, fill: col }) : ''); };
  /* a ray from P to Q with an arrowhead part-way along */
  const rayLine = (P, Q, col = '#dc2626', dash) => { const mx = P[0] + (Q[0] - P[0]) * .55, my = P[1] + (Q[1] - P[1]) * .55;
    return `<line x1="${P[0].toFixed(1)}" y1="${P[1].toFixed(1)}" x2="${Q[0].toFixed(1)}" y2="${Q[1].toFixed(1)}" stroke="${col}" stroke-width="2.4"${dash ? ' stroke-dasharray="6 4" opacity=".6"' : ''}/>` + arrowHead(mx, my, Math.atan2(Q[1] - P[1], Q[0] - P[0]) * 180 / Math.PI, col, 10); };
  const normalLine = (ox, oy, a, L1, L2) => { const [x1, y1] = at(ox, oy, a, L1), [x2, y2] = at(ox, oy, a + 180, L2); return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#555" stroke-dasharray="5 4"/>`; };
  const deg = x => x * 180 / Math.PI, sinD = a => Math.sin(a * Math.PI / 180);
  const MEDIA = [['glass', 1.5], ['glass', 1.5], ['water', 1.33], ['Perspex', 1.49], ['diamond', 2.42]];

  /* refraction: air → medium or medium → air, single boundary or a whole rectangular block, ray from either side */
  M.ray = r => {
    const [med, nn] = r.pick(MEDIA), kind = r.pick(['in', 'in', 'out', 'block']), s = r.pick([1, -1]), lab = r.pick([['a', 'b', 'c', 'd'], ['p', 'q', 'r', 's'], ['w', 'x', 'y', 'z']]);
    const crit = deg(Math.asin(1 / nn)), title = 'Ray diagram: refraction';
    let i = kind === 'out' ? r.pick([10, 15, 20, 25, 30, 35].filter(a => a < crit - 4)) : r.pick([20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70]);
    const rr = kind === 'out' ? deg(Math.asin(nn * sinD(i))) : deg(Math.asin(sinD(i) / nn)), ox = 200, oy = kind === 'block' ? 70 : 115, L = 95;
    let g = '';
    if (kind === 'block') {
      const H = 110, x2 = ox + s * Math.tan(rr * Math.PI / 180) * H, oy2 = oy + H;
      g += `<rect x="40" y="${oy}" width="320" height="${H}" fill="#e0f2fe" stroke="${INK}"/>` + T(56, oy + H - 10, med, { size: 12, a: 'start' }) + T(56, oy - 46, 'air', { size: 12, a: 'start' });
      g += normalLine(ox, oy, 0, 60, 40) + normalLine(x2, oy2, 0, 40, 60);
      g += rayLine(at(ox, oy, -s * i, 80), [ox, oy]) + rayLine([ox, oy], [x2, oy2]) + rayLine([x2, oy2], at(x2, oy2, 180 - s * i, 70));
      g += angArc(ox, oy, s > 0 ? -i : 0, s > 0 ? 0 : i, 30, lab[0]) + angArc(ox, oy, s > 0 ? 180 - rr : 180, s > 0 ? 180 : 180 + rr, 30, lab[1]) + angArc(x2, oy2, s > 0 ? 180 - i : 180, s > 0 ? 180 : 180 + i, 30, lab[2]);
      const svg = wrap(400, oy2 + 80, g);
      return r.int(0, 1) ? { title: 'Ray through a glass block', spec: 'P3.17', kind: 'diagram', svg, q: 'What is true about the ray that comes out of the bottom of the block?', o: ['It is parallel to the ray that went in', 'It bends back to where it started', 'It carries straight on inside the block\'s direction', 'It is reflected back into the block'], x: `It bends towards the normal going in and away from the normal by the same amount coming out, so angle ${lab[2]} = angle ${lab[0]} and the ray leaves parallel to the ray that went in (just shifted sideways).` }
        : { title: 'Ray through a glass block', spec: 'P3.17', kind: 'diagram', svg, q: `Which angle is the angle of refraction where the ray enters the ${med}?`, o: [lab[1], lab[0], lab[2], 'none of them'], x: `Angles are measured from the normal. Inside the ${med}, between the ray and the normal, is ${lab[1]}.` };
    }
    const top = kind === 'in' ? 'air' : med, bot = kind === 'in' ? med : 'air', fillTop = kind === 'out';
    g += `<rect x="40" y="${fillTop ? 10 : oy}" width="320" height="${fillTop ? oy - 10 : 115}" fill="#e0f2fe" stroke="none"/><line x1="40" y1="${oy}" x2="360" y2="${oy}" stroke="${INK}" stroke-width="1.6"/>` + T(56, oy - 12, top, { size: 12, a: 'start' }) + T(56, oy + 22, bot, { size: 12, a: 'start' });
    g += normalLine(ox, oy, 0, 100, 105) + T(ox + 6, oy - 88, 'normal', { size: 11, a: 'start' });
    g += rayLine(at(ox, oy, -s * i, L), [ox, oy]) + rayLine([ox, oy], at(ox, oy, 180 - s * rr, L));
    g += angArc(ox, oy, s > 0 ? -i : 0, s > 0 ? 0 : i, 34, lab[0]) + angArc(ox, oy, s > 0 ? -90 : i, s > 0 ? -i : 90, 54, lab[1]) + angArc(ox, oy, s > 0 ? 180 - rr : 180, s > 0 ? 180 : 180 + rr, 34, lab[2]) + angArc(ox, oy, s > 0 ? 90 : 180 + rr, s > 0 ? 180 - rr : 270, 54, lab[3]);
    const svg = wrap(400, 235, g), air = kind === 'in' ? i : rr, inMed = kind === 'in' ? rr : i, q = r.int(0, r.hard ? 3 : 2);
    if (q === 0) return { title, spec: 'P3.16', kind: 'diagram', svg, q: 'Which angle is the angle of refraction?', o: [lab[2], lab[0], lab[3], lab[1]], x: `Angles are measured from the normal, not the surface. The refracted ray is the one after the boundary, so the angle of refraction is ${lab[2]}. (${lab[0]} is the angle of incidence.)` };
    if (q === 1) return { title, spec: 'P3.16', kind: 'diagram', svg, q: `As the light goes from ${top} into ${bot}, how does it bend?`, o: [kind === 'in' ? 'Towards the normal: it slows down' : 'Away from the normal: it speeds up', kind === 'in' ? 'Away from the normal: it speeds up' : 'Towards the normal: it slows down', 'It doesn\'t bend: it goes straight through', 'Away from the normal: it slows down'], x: kind === 'in' ? `Light slows down going into the ${med}, so it bends towards the normal (angle of refraction smaller than angle of incidence).` : `Light speeds up going from the ${med} into air, so it bends away from the normal.` };
    if (q === 2) { const ans = n(nn); return { title, spec: 'P3.18', kind: 'diagram', svg, q: `Angle ${lab[0]} = ${n(i)}° and angle ${lab[2]} = ${n(rr)}°. What is the refractive index of the ${med}?`, o: [ans, ...uniq(ans, [air / inMed, sinD(inMed) / sinD(air), inMed / air, 1 / nn + 1].map(n))], x: `n = sin(angle in air) ÷ sin(angle in the ${med}) = sin ${n(air)}° ÷ sin ${n(inMed)}° = ${ans}.` }; }
    const ans = n(Math.round(rr * 10) / 10); return { title, spec: 'P3.18', kind: 'diagram', svg, q: `The refractive index of the ${med} is ${nn}. Angle ${lab[0]} = ${i}°. What is angle ${lab[2]}?`, o: [ans + '°', ...uniq(ans, [i / nn, i * nn, 90 - rr, i].map(v => n(Math.round(v * 10) / 10))).map(v => v + '°')], x: kind === 'in' ? `sin r = sin i ÷ n = sin ${i}° ÷ ${nn} = ${n(sinD(i) / nn)}, so r = ${ans}°.` : `sin r = n × sin i = ${nn} × sin ${i}° = ${n(nn * sinD(i))}, so r = ${ans}°.` };
  };

  /* reflection in a plane mirror: mirror flat, or upright on the left or right; angles to the normal or to the mirror */
  M.reflect = r => {
    const N = r.pick([0, 0, 90, 270]), i = r.pick([20, 25, 30, 35, 40, 45, 50, 55, 60, 65]), s = r.pick([1, -1]), lab = r.pick([['a', 'b', 'c', 'd'], ['p', 'q', 'r', 's'], ['w', 'x', 'y', 'z']]);
    const [ox, oy] = N === 0 ? [200, 190] : N === 90 ? [70, 120] : [330, 120], W = 400, H = 235;
    const [m1x, m1y] = at(ox, oy, N + 90, 130), [m2x, m2y] = at(ox, oy, N - 90, 130);
    let g = `<line x1="${m1x}" y1="${m1y}" x2="${m2x}" y2="${m2y}" stroke="${INK}" stroke-width="4"/>`;
    for (let k = -120; k <= 120; k += 14) { const [hx, hy] = at(ox, oy, N + 90, k), [ex, ey] = at(hx, hy, N + 180 + 35, 12); g += `<line x1="${hx.toFixed(1)}" y1="${hy.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${INK}"/>`; }
    g += normalLine(ox, oy, N, 150, 0) + (() => { const [tx, ty] = at(ox, oy, N, 150); return T(tx + (N === 0 ? 6 : 0), ty + (N === 0 ? 14 : -6), 'normal', { size: 11, a: N === 0 ? 'start' : 'middle' }); })() + (N === 0 ? T(m1x - 10, m1y - 8, 'mirror', { size: 11, a: 'end' }) : T(ox + (N === 90 ? 8 : -8), H - 6, 'mirror', { size: 11, a: N === 90 ? 'start' : 'end' }));
    g += rayLine(at(ox, oy, N - s * i, 150), [ox, oy]) + rayLine([ox, oy], at(ox, oy, N + s * i, 150));
    g += angArc(ox, oy, s > 0 ? N - i : N, s > 0 ? N : N + i, 40, lab[0]) + angArc(ox, oy, s > 0 ? N : N - i, s > 0 ? N + i : N, 40, lab[1]) + angArc(ox, oy, s > 0 ? N - 90 : N + i, s > 0 ? N - i : N + 90, 64, lab[2]) + angArc(ox, oy, s > 0 ? N + i : N - 90, s > 0 ? N + 90 : N - i, 64, lab[3]);
    const svg = wrap(W, H, g), title = 'Ray diagram: reflection', q = r.int(0, 2);
    if (q === 0) return { title, spec: 'P3.16', kind: 'diagram', svg, q: 'Which angle is the angle of reflection?', o: [lab[1], lab[0], lab[3], lab[2]], x: `Angles are measured from the normal. The reflected ray is the one leaving the mirror, so the angle of reflection is ${lab[1]} (and ${lab[0]}, the angle of incidence, is equal to it).` };
    if (q === 1) { const th = 90 - i; return { title, spec: 'P3.15', kind: 'diagram', svg, q: `Angle ${lab[2]}, between the ray and the mirror, is ${th}°. What is the angle of reflection?`, o: [i + '°', ...uniq(i, [th, 2 * th, 180 - 2 * th, 2 * i, 90 + i, i / 2]).map(v => v + '°')], x: `The angle of incidence is measured from the normal: 90° − ${th}° = ${i}°. Angle of reflection = angle of incidence = ${i}°.` }; }
    return { title, spec: 'P3.15', kind: 'diagram', svg, q: `The angle of incidence is ${i}°. What is the angle between the incoming ray and the reflected ray?`, o: [2 * i + '°', ...uniq(2 * i, [i, 90 - i, 180 - 2 * i, 180 - i, 4 * i]).map(v => v + '°')], x: `Angle of reflection = angle of incidence = ${i}°, and both are measured from the normal, so the rays are ${i}° + ${i}° = ${2 * i}° apart.` };
  };

  /* total internal reflection in a semicircular block: the ray aims at the centre O of the flat face */
  M.tir = r => {
    const [med, nn] = r.pick(MEDIA), c = deg(Math.asin(1 / nn)), cR = Math.round(c), s = r.pick([1, -1]);
    const kase = r.pick(['above', 'above', 'below', 'crit']), i = kase === 'crit' ? cR : kase === 'above' ? Math.min(80, cR + r.pick([8, 12, 18, 25])) : Math.max(10, cR - r.pick([10, 15, 20]));
    const mode = r.pick(kase === 'crit' ? ['drawn'] : ['predict', 'drawn', 'drawn']), ox = 200, oy = 80, R = 130, x = r.pick(['i', 'x', 'θ']);
    let g = `<path d="M${ox - R} ${oy}A${R} ${R} 0 0 0 ${ox + R} ${oy}Z" fill="#e0f2fe" stroke="${INK}" stroke-width="1.6"/>` + T(ox - R + 6, oy - 10, 'air', { size: 12, a: 'start' }) + T(ox - 40, oy + R - 22, med, { size: 12 });
    g += normalLine(ox, oy, 0, 70, R + 10);
    g += rayLine(at(ox, oy, 180 + s * i, R + 30), [ox, oy]) + angArc(ox, oy, s > 0 ? 180 : 180 - i, s > 0 ? 180 + i : 180, 44, x);
    if (mode === 'drawn') {
      const rout = kase === 'below' ? deg(Math.asin(Math.min(1, nn * sinD(i)))) : 90;
      if (kase !== 'above') g += rayLine([ox, oy], at(ox, oy, s * (kase === 'crit' ? 89 : rout), kase === 'crit' ? R + 20 : 120));
      g += rayLine([ox, oy], at(ox, oy, 180 - s * i, R), '#dc2626', kase !== 'above');   // dashed = the weak partial reflection
    }
    g += `<circle cx="${ox}" cy="${oy}" r="3" fill="${INK}"/>` + T(ox + s * -12, oy - 6, 'O', { size: 12, w: 700 });
    const svg = wrap(400, oy + R + 50, g), title = 'Total internal reflection';
    if (mode === 'predict') {
      const ans = kase === 'above' ? 'It is totally internally reflected' : 'It refracts out into the air, bending away from the normal';
      return { title, spec: 'P3.21', kind: 'diagram', svg, q: `The critical angle for ${med} is ${cR}°. Angle ${x} is ${i}°. What happens to the ray at O?`, o: [ans, ...others(ans, ['It is totally internally reflected', 'It refracts out into the air, bending away from the normal', 'It refracts out, bending towards the normal', 'It travels along the surface'], r)], x: kase === 'above' ? `${i}° is bigger than the critical angle (${cR}°), so all the light is reflected back into the ${med}.` : `${i}° is smaller than the critical angle (${cR}°), so most of the light refracts out (bending away from the normal) and a little is reflected.` };
    }
    if (kase === 'crit') return r.int(0, 1) || !r.hard ? { title, spec: 'P3.21', kind: 'diagram', svg, q: `The ray leaves O along the surface of the ${med}. What is angle ${x} called?`, o: ['The critical angle', 'The angle of refraction', 'The angle of reflection', 'The angle of total internal reflection'], x: 'When the angle of incidence makes the refracted ray travel along the boundary (angle of refraction 90°), it is the critical angle.' }
      : { title, spec: 'P3.22', kind: 'diagram', svg, q: `The refractive index of ${med} is ${nn}. What is the critical angle?`, o: [n(Math.round(c * 10) / 10) + '°', ...uniq(n(Math.round(c * 10) / 10), [deg(Math.asin(1 / nn / 2)), deg(Math.atan(1 / nn)), 90 / nn, deg(Math.acos(1 / nn))].map(v => n(Math.round(v * 10) / 10))).map(v => v + '°')], x: `sin c = 1 ÷ n = 1 ÷ ${nn} = ${n(1 / nn)}, so c = ${n(Math.round(c * 10) / 10)}°.` };
    if (kase === 'above') return r.int(0, 1) ? { title, spec: 'P3.21', kind: 'diagram', svg, q: 'What is happening to the ray at O?', o: ['Total internal reflection', 'Refraction', 'Diffraction', 'Dispersion'], x: `Angle ${x} (${i}°) is bigger than the critical angle for ${med} (${cR}°), so no light gets out: it is all reflected inside the ${med}.` }
      : { title, spec: 'P3.21', kind: 'diagram', svg, q: `Which of these must be true for this to happen?`, o: [`Angle ${x} is bigger than the critical angle`, `Angle ${x} is smaller than the critical angle`, 'The light is going from air into the block', 'The surface is a mirror'], x: 'Total internal reflection needs light going from a denser medium towards a less dense one (here into air) and an angle of incidence bigger than the critical angle.' };
    return { title, spec: 'P3.21', kind: 'diagram', svg, q: `The dashed ray is weak. Why does most of the light get out of the ${med}?`, o: [`Angle ${x} is less than the critical angle`, `Angle ${x} is more than the critical angle`, 'Light can never reflect inside glass', `The ${med} absorbs the reflected light`], x: `${i}° is below the critical angle (${cR}°): most of the light refracts out and only a little is reflected (the dashed ray).` };
  };

  /* ---------- ionic dot-and-cross: any metal + non-metal from the first 20 elements; outer shells only (GCSE standard), sometimes full shells, and formation diagrams ---------- */
  const EL = { Li: [2, 1], Na: [2, 8, 1], K: [2, 8, 8, 1], Be: [2, 2], Mg: [2, 8, 2], Ca: [2, 8, 8, 2], Al: [2, 8, 3], N: [2, 5], O: [2, 6], S: [2, 8, 6], F: [2, 7], Cl: [2, 8, 7] };
  const NAMES = { Li: 'lithium', Na: 'sodium', K: 'potassium', Be: 'beryllium', Mg: 'magnesium', Ca: 'calcium', Al: 'aluminium', N: 'nitride', O: 'oxide', S: 'sulfide', F: 'fluoride', Cl: 'chloride' };
  const SUBS = ['', '', '₂', '₃', '₄'], fml = (m, nm, a, na) => `${m}${SUBS[nm]}${a}${SUBS[na]}`, chg = (k, s) => (k === 1 ? '' : k) + s;
  /* one particle: shells = electron counts inside out; outerOther = how many outer electrons came from the other atom; brackets for ions */
  function particle(cx, cy, sym, shells, own, outerOther, charge, full) {
    let g = `<circle cx="${cx}" cy="${cy}" r="13" fill="#eeeae0" stroke="${INK}"/>` + T(cx, cy + 5, sym, { size: 13, w: 700 });
    const list = full ? shells : shells.slice(-1);
    list.forEach((cnt, k) => { const rad = 30 + (full ? k : 0) * 14; if (!(cnt === 0 && !full && charge)) g += `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="none" stroke="#666"/>`;
      const last = k === list.length - 1;
      for (let i = 0; i < cnt; i++) { const [dx, dy] = ringXY(cnt, i, rad); g += elec(cx + dx, cy + dy, (last && i >= cnt - outerOther) ? !own : own); } });
    const R0 = !full && list[0] === 0 ? 22 : 30 + (full ? list.length - 1 : 0) * 14 + 9;
    if (charge) g += `<path d="M${cx - R0 + 6} ${cy - R0}h-6v${2 * R0}h6M${cx + R0 - 6} ${cy - R0}h6v${2 * R0}h-6" fill="none" stroke="${INK}" stroke-width="1.6"/>` + T(cx + R0 + 9, cy - R0 + 7, charge, { size: 14, w: 700 });
    return { g, R: R0 };
  }
  M.ionic = r => {
    const metals = ['Li', 'Na', 'K', 'Be', 'Mg', 'Ca', 'Al'], nons = ['F', 'Cl', 'O', 'S', 'N'], gcd = (a, b) => b ? gcd(b, a % b) : a;
    const all = []; metals.forEach(m => nons.forEach(a => { const qm = EL[m].slice(-1)[0], qa = 8 - EL[a].slice(-1)[0], l = qm * qa / gcd(qm, qa); all.push([m, a, l / qm, l / qa]); }));
    const pool = all.filter(([m, a, nm, na]) => r.hard ? nm + na <= 5 : nm + na <= 3 && !(m === 'Be' || a === 'N'));
    const [m, a, nm, na] = r.pick(r.hard ? pool : pool.concat(pool.filter(c => c[2] + c[3] === 2)));
    RING = r.pick(['pairs', 'pairs', 'single', 'spread']);
    const lose = EL[m].slice(-1)[0], gain = 8 - EL[a].slice(-1)[0], formula = fml(m, nm, a, na), tot = nm + na;
    const mode = r.hard && r.f() < .45 ? 'form' : tot <= 4 && r.f() < .25 ? 'full' : 'outer';
    const qMark = chg(lose, '+'), aMark = chg(gain, '−');
    /* repeated ions are stacked in a column (3 Li⁺ one above another next to the N³⁻), so the picture stays big on a phone */
    const ionM = () => particle(0, 0, m, mode === 'full' ? EL[m].slice(0, -1) : [0], 0, 0, qMark, mode === 'full'), ionA = () => particle(0, 0, a, mode === 'full' ? [...EL[a].slice(0, -1), 8] : [8], 1, gain, aMark, mode === 'full');
    const atomM = () => particle(0, 0, m, [lose], 0, 0, '', false), atomA = () => particle(0, 0, a, [8 - gain], 1, 0, '', false);
    /* two columns (metal, non-metal); a formation diagram puts the atoms above, an arrow, then the ions below, so it stays two columns wide */
    const blocks = mode === 'form' ? [[[atomM, nm], [atomA, na]], [[ionM, nm], [ionA, na]]] : [[[ionM, nm], [ionA, na]]];
    const Rk = blocks.map(bl => bl.map(([mk]) => mk().R)), colW = [0, 1].map(k => Math.max(...Rk.map(rr => 2 * rr[k] + 44)));
    const blockH = blocks.map((bl, b) => Math.max(...bl.map(([, cnt], k) => cnt * (2 * Rk[b][k] + 18)))), Wd = colW[0] + colW[1] + 30, WW = Math.max(300, Wd);
    let g = '', y = 14;
    blocks.forEach((bl, b) => { const cy = y + blockH[b] / 2; let x = (WW - Wd) / 2 + 18;
      bl.forEach(([mk, cnt], k) => { const st = 2 * Rk[b][k] + 18, cx = x + Rk[b][k] + 6; for (let i = 0; i < cnt; i++) g += `<g transform="translate(${cx.toFixed(1)} ${(cy + (i - (cnt - 1) / 2) * st).toFixed(1)})">${mk().g}</g>`; x += colW[k]; });
      y += blockH[b];
      if (b === 0 && blocks.length > 1) { g += `<path d="M${WW / 2} ${y + 6}v34" stroke="${INK}" stroke-width="2.5"/><path d="M${WW / 2} ${y + 48}l-7 -11h14z" fill="${INK}"/>`; y += 56; } });
    const H0 = y - 14;
    const legY = H0 + 40;
    g += `<g transform="translate(${WW / 2 - 110} ${legY})">${elec(0, -4, 0)}${T(8, 0, `${m} electron`, { size: 12, a: 'start' })}${elec(110, -4, 1)}${T(118, 0, `${a} electron`, { size: 12, a: 'start' })}</g>` + (mode !== 'full' ? T(WW - 8, legY + 18, 'outer shells only', { size: 11, fill: '#555', a: 'end' }) : '');
    const svg = wrap(WW, legY + 26, g);
    const q = r.int(0, 3), title = mode === 'form' ? 'Dot-and-cross: forming ions' : `Dot-and-cross: ionic${mode === 'full' ? ' (all shells)' : ''}`;
    const wrongF = [fml(m, 1, a, 1), fml(m, na, a, nm), fml(m, nm + 1, a, na), fml(m, nm, a, na + 1), fml(m, 1, a, 2), fml(m, 2, a, 1), fml(m, 2, a, 3), fml(m, 3, a, 2), fml(m, 1, a, 3)].filter(f => f !== formula);
    if (q === 0) return { title, spec: 'C1.40', kind: 'diagram', svg, q: 'Which compound does this diagram show?', o: [formula, ...others(formula, [...new Set(wrongF)].filter(f => !/^NaN/.test(f)), r)], x: `${NAMES[m]} ${NAMES[a]}: each ${m} atom loses ${lose} electron${lose > 1 ? 's' : ''} and each ${a} atom gains ${gain}. Charges balance with ${nm} ${m}${qMark} to ${na} ${a}${aMark}: ${formula}.` };
    if (q === 1) return { title, spec: 'C1.38', kind: 'diagram', svg, q: `What is the charge on the ${NAMES[a]} ion?`, o: [aMark, ...others(aMark, ['−', '2−', '3−', '+', '2+', '3+'], r)], x: `${a} has ${EL[a].slice(-1)[0]} outer electrons and gains ${gain} to fill its outer shell: ${gain} extra negative charge${gain > 1 ? 's' : ''}, so ${aMark}.` };
    if (q === 2) return { title, spec: 'C1.40', kind: 'diagram', svg, q: `How many electrons does each ${m} atom lose?`, o: [String(lose), ...others(String(lose), ['1', '2', '3', '5', '6', '7'], r)], x: `${m} is in group ${lose}: it loses its ${lose} outer electron${lose > 1 ? 's' : ''} to get a full outer shell, becoming ${m}${qMark}.` };
    return { title, spec: 'C1.36', kind: 'diagram', svg, q: `Which group of the Periodic Table is ${m === 'Al' ? 'aluminium' : NAMES[m]} in?`, o: [`Group ${lose}`, ...others(`Group ${lose}`, ['Group 1', 'Group 2', 'Group 3', 'Group 5', 'Group 6', 'Group 7'], r)], x: `It loses ${lose} electron${lose > 1 ? 's' : ''} to form ${m}${qMark}, so it had ${lose} outer electron${lose > 1 ? 's' : ''}: group ${lose}.` };
  };

  /* ---------- covalent dot-and-cross: molecules from elements 1–20; lone pairs ON the shell, every shared pair stacked in one vertical column in the overlap ---------- */
  /* a: [symbol, lone pairs, mark (0 dot, 1 cross, 2 ring)], b: [i, j, bond order, direction from i to j in degrees, 0 = right, 90 = down] */
  const MOLS = {
    'H₂': { a: [['H', 0, 0], ['H', 0, 1]], b: [[0, 1, 1, 0]] }, 'F₂': { a: [['F', 3, 0], ['F', 3, 1]], b: [[0, 1, 1, 0]] }, 'Cl₂': { a: [['Cl', 3, 0], ['Cl', 3, 1]], b: [[0, 1, 1, 0]] },
    'HF': { a: [['F', 3, 0], ['H', 0, 1]], b: [[0, 1, 1, 180]] }, 'HCl': { a: [['Cl', 3, 0], ['H', 0, 1]], b: [[0, 1, 1, 180]] },
    'O₂': { a: [['O', 2, 0], ['O', 2, 1]], b: [[0, 1, 2, 0]] }, 'N₂': { a: [['N', 1, 0], ['N', 1, 1]], b: [[0, 1, 3, 0]] },
    'H₂O': { a: [['O', 2, 0], ['H', 0, 1], ['H', 0, 1]], b: [[0, 1, 1, 0], [0, 2, 1, 90]] }, 'H₂S': { a: [['S', 2, 0], ['H', 0, 1], ['H', 0, 1]], b: [[0, 1, 1, 0], [0, 2, 1, 90]] },
    'NH₃': { a: [['N', 1, 0], ['H', 0, 1], ['H', 0, 1], ['H', 0, 1]], b: [[0, 1, 1, 180], [0, 2, 1, 0], [0, 3, 1, 90]] }, 'PH₃': { a: [['P', 1, 0], ['H', 0, 1], ['H', 0, 1], ['H', 0, 1]], b: [[0, 1, 1, 180], [0, 2, 1, 0], [0, 3, 1, 90]] },
    'CH₄': { a: [['C', 0, 0], ['H', 0, 1], ['H', 0, 1], ['H', 0, 1], ['H', 0, 1]], b: [[0, 1, 1, 0], [0, 2, 1, 90], [0, 3, 1, 180], [0, 4, 1, 270]] },
    'SiH₄': { a: [['Si', 0, 0], ['H', 0, 1], ['H', 0, 1], ['H', 0, 1], ['H', 0, 1]], b: [[0, 1, 1, 0], [0, 2, 1, 90], [0, 3, 1, 180], [0, 4, 1, 270]] },
    'CCl₄': { a: [['C', 0, 0], ['Cl', 3, 1], ['Cl', 3, 1], ['Cl', 3, 1], ['Cl', 3, 1]], b: [[0, 1, 1, 0], [0, 2, 1, 90], [0, 3, 1, 180], [0, 4, 1, 270]] },
    'SiCl₄': { a: [['Si', 0, 0], ['Cl', 3, 1], ['Cl', 3, 1], ['Cl', 3, 1], ['Cl', 3, 1]], b: [[0, 1, 1, 0], [0, 2, 1, 90], [0, 3, 1, 180], [0, 4, 1, 270]] },
    'NCl₃': { a: [['N', 1, 0], ['Cl', 3, 1], ['Cl', 3, 1], ['Cl', 3, 1]], b: [[0, 1, 1, 180], [0, 2, 1, 0], [0, 3, 1, 90]] }, 'PCl₃': { a: [['P', 1, 0], ['Cl', 3, 1], ['Cl', 3, 1], ['Cl', 3, 1]], b: [[0, 1, 1, 180], [0, 2, 1, 0], [0, 3, 1, 90]] },
    'OF₂': { a: [['O', 2, 0], ['F', 3, 1], ['F', 3, 1]], b: [[0, 1, 1, 0], [0, 2, 1, 90]] }, 'SCl₂': { a: [['S', 2, 0], ['Cl', 3, 1], ['Cl', 3, 1]], b: [[0, 1, 1, 0], [0, 2, 1, 90]] },
    'CO₂': { a: [['C*', 0, 0], ['O', 2, 1], ['O', 2, 1]], b: [[0, 1, 2, 0], [0, 2, 2, 180]] },
    'HCN': { a: [['C', 0, 0], ['H', 0, 1], ['N', 1, 2]], b: [[0, 1, 1, 180], [0, 2, 3, 0]] },
    'C₂H₄': { a: [['C', 0, 0], ['C', 0, 2], ['H', 0, 1], ['H', 0, 1], ['H', 0, 1], ['H', 0, 1]], b: [[0, 1, 2, 0], [0, 2, 1, 125], [0, 3, 1, 235], [1, 4, 1, 55], [1, 5, 1, 305]] },
    'C₂H₆': { a: [['C', 0, 0], ['C', 0, 2], ['H', 0, 1], ['H', 0, 1], ['H', 0, 1], ['H', 0, 1], ['H', 0, 1], ['H', 0, 1]], b: [[0, 1, 1, 0], [0, 2, 1, 90], [0, 3, 1, 180], [0, 4, 1, 270], [1, 5, 1, 90], [1, 6, 1, 0], [1, 7, 1, 270]] },
    'CH₃Cl': { a: [['C', 0, 0], ['Cl', 3, 2], ['H', 0, 1], ['H', 0, 1], ['H', 0, 1]], b: [[0, 1, 1, 0], [0, 2, 1, 90], [0, 3, 1, 180], [0, 4, 1, 270]] },
  };
  const MOL_NAME = { 'H₂': 'hydrogen', 'F₂': 'fluorine', 'Cl₂': 'chlorine', 'HF': 'hydrogen fluoride', 'HCl': 'hydrogen chloride', 'O₂': 'oxygen', 'N₂': 'nitrogen', 'H₂O': 'water', 'H₂S': 'hydrogen sulfide', 'NH₃': 'ammonia', 'PH₃': 'phosphine', 'CH₄': 'methane', 'SiH₄': 'silane', 'CCl₄': 'tetrachloromethane', 'SiCl₄': 'silicon tetrachloride', 'NCl₃': 'nitrogen trichloride', 'PCl₃': 'phosphorus trichloride', 'OF₂': 'oxygen difluoride', 'SCl₂': 'sulfur dichloride', 'CO₂': 'carbon dioxide', 'HCN': 'hydrogen cyanide', 'C₂H₄': 'ethene', 'C₂H₆': 'ethane', 'CH₃Cl': 'chloromethane' };
  const RAD = s => s === 'H' ? 24 : s === 'C*' ? 42 : 34;   // C* = a bigger central carbon for CO₂, so both double bonds have room
  const OVER = (a, b, o) => o === 3 ? 32 : o === 2 ? 24 : (a === 'H' || b === 'H') ? 22 : 14;   // overlap depth: deep enough for a column of 2o electrons, shallow enough that neighbours don't touch
  function molecule(f) {
    const D = MOLS[f], at = D.a.map(([s, lp, mark]) => ({ s, lp, mark, x: null, y: 0 })), bonds = D.b.map(b => b.slice(0, 3));
    at[0].x = 0; let left = D.b.slice();
    while (left.length) { left = left.filter(([i, j, o, ang]) => { if (at[i].x === null) return true; const d = RAD(at[i].s) + RAD(at[j].s) - OVER(at[i].s, at[j].s, o), t = ang * Math.PI / 180; at[j].x = at[i].x + Math.cos(t) * d; at[j].y = at[i].y + Math.sin(t) * d; return false; }); }
    let g = '';
    at.forEach(a => { g += `<circle cx="${a.x.toFixed(1)}" cy="${a.y.toFixed(1)}" r="${RAD(a.s)}" fill="#93c5fd" fill-opacity=".22" stroke="${INK}" stroke-width="1.5"/>`; });   // see-through, so each overlap shows as a darker lens
    const dirs = at.map(() => []);
    bonds.forEach(([i, j, o]) => {
      const A = at[i], B = at[j], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, px = -uy, py = ux;
      const a = (d - RAD(B.s) + RAD(A.s)) / 2, mx = A.x + ux * a, my = A.y + uy * a;   // middle of the overlap
      for (let k = 0; k < 2 * o; k++) { const off = (k - (2 * o - 1) / 2) * 8; g += elec(mx + px * off, my + py * off, k % 2 ? B.mark : A.mark); }   // one column across the bond: dot, cross, dot, cross…
      dirs[i].push(Math.atan2(dy, dx)); dirs[j].push(Math.atan2(-dy, -dx));
    });
    at.forEach((a, i) => {
      const R = RAD(a.s), base = dirs[i][0] || 0, slots = (dirs[i].length === 1 ? [Math.PI / 2, -Math.PI / 2, Math.PI] : [Math.PI, Math.PI / 2, -Math.PI / 2, 0]).map(o => base + o).filter(t => dirs[i].every(b => Math.abs(Math.atan2(Math.sin(t - b), Math.cos(t - b))) > .6));
      slots.slice(0, a.lp).forEach(t => { const cx = a.x + Math.cos(t) * R, cy = a.y + Math.sin(t) * R, px = -Math.sin(t) * 5.5, py = Math.cos(t) * 5.5; g += elec(cx + px, cy + py, a.mark) + elec(cx - px, cy - py, a.mark); });   // lone pairs sit on the shell
      const ord = Math.max(1, ...bonds.filter(b => b[0] === i || b[1] === i).map(b => b[2])), out = dirs[i].length === 1 ? (a.s === 'H' ? -8 : -10 - 5 * (ord - 1)) : 0, t0 = dirs[i][0] || 0;
      g += T((a.x + Math.cos(t0) * out).toFixed(1), (a.y + Math.sin(t0) * out + 6).toFixed(1), a.s.replace('*', ''), { size: a.s.length > 1 && a.s !== 'C*' ? 15 : 17, w: 700 });
    });
    const x0 = Math.min(...at.map(a => a.x - RAD(a.s))) - 14, x1 = Math.max(...at.map(a => a.x + RAD(a.s))) + 14, y0 = Math.min(...at.map(a => a.y - RAD(a.s))) - 14, y1 = Math.max(...at.map(a => a.y + RAD(a.s))) + 14;
    const W = Math.max(230, x1 - x0), H = Math.max(150, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return `<svg viewBox="${(cx - W / 2).toFixed(1)} ${(cy - H / 2).toFixed(1)} ${W.toFixed(1)} ${H.toFixed(1)}" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-height:280px;background:#fff" preserveAspectRatio="xMidYMid meet">${g}</svg>`;
  }
  M.covalent = r => {
    const easy = ['H₂', 'F₂', 'Cl₂', 'HF', 'HCl', 'H₂O', 'H₂S', 'NH₃', 'PH₃', 'CH₄', 'SiH₄'], hard = ['O₂', 'N₂', 'CO₂', 'C₂H₄', 'C₂H₆', 'HCN', 'CCl₄', 'SiCl₄', 'NCl₃', 'PCl₃', 'OF₂', 'SCl₂', 'CH₃Cl'];
    const f = r.pick(r.hard ? hard.concat(['H₂O', 'NH₃', 'CH₄']) : easy.concat(['O₂', 'N₂'])), D = MOLS[f], svg = molecule(f), title = 'Dot-and-cross: covalent';
    const shared = D.b.reduce((t, b) => t + b[2], 0), c0 = D.a[0][0].replace('*', ''), same = D.a.filter(x => x[0] === D.a[0][0]).length > 1, lp0 = D.a[0][1];
    const orders = D.b.map(b => b[2]), dbl = orders.filter(o => o === 2).length, tri = orders.includes(3);
    const multi = tri ? 'a triple bond' : dbl === 2 ? 'two double bonds' : dbl === 1 ? 'a double bond' : null;
    const outer0 = 2 * D.b.filter(b => b[0] === 0 || b[1] === 0).reduce((t, b) => t + b[2], 0) + 2 * lp0;
    const qs = ['which', 'shared', 'lone', 'outer'].concat(multi ? ['bond'] : []), q = r.pick(qs);
    if (q === 'which') return { title, spec: 'C1.46', kind: 'diagram', svg, q: 'Which molecule does this diagram show?', o: [f, ...others(f, Object.keys(MOLS).filter(k => k !== f), r)], x: `Count each kind of atom and the shared pairs: ${f} (${MOL_NAME[f]}).` };
    if (q === 'shared') return { title, spec: 'C1.46', kind: 'diagram', svg, q: `How many pairs of electrons are shared in ${f}?`, o: [String(shared), ...others(String(shared), ['1', '2', '3', '4', '5', '6', '8'], r)], x: `Count the electrons in the overlaps and halve: ${shared} pair${shared > 1 ? 's' : ''}.` };
    if (q === 'lone') return { title, spec: 'C1.46', kind: 'diagram', svg, q: `How many lone pairs (pairs not shared) does ${same && D.a.length === 2 ? 'each ' + c0 + ' atom' : 'the ' + c0 + ' atom'} have?`, o: [String(lp0), ...others(String(lp0), ['0', '1', '2', '3', '4'], r)], x: `Count the pairs on ${c0}'s shell that are outside the overlaps: ${lp0}.` };
    if (q === 'outer') return { title, spec: 'C1.46', kind: 'diagram', svg, q: `Counting shared electrons, how many electrons are in the outer shell of ${same ? 'each' : 'the'} ${c0} atom?`, o: [String(outer0), ...others(String(outer0), ['2', '4', '6', '7', '8', '10'], r)], x: `${outer0 === 2 ? 'Hydrogen' : c0}'s own electrons plus the ones it shares make ${outer0}: a full outer shell${outer0 === 8 ? ' (like a noble gas)' : ''}.` };
    return { title, spec: 'C1.46', kind: 'diagram', svg, q: `What kind of bonding does ${f} have?`, o: [multi, ...others(multi, ['single bonds only', 'a double bond', 'a triple bond', 'two double bonds', 'an ionic bond'], r)], x: tri ? 'Three shared pairs between the same two atoms make a triple bond.' : dbl === 2 ? 'Each oxygen shares two pairs with the carbon: two double bonds.' : 'Two shared pairs between the same two atoms make a double bond.' };
  };

  /* ---------- food webs: generated from an ecosystem's feeding links; simple chains to big webs; bottom-up or left-to-right ---------- */
  const ECOS = [
    { L: [['grass', 'oak leaves', 'clover', 'bramble'], ['rabbit', 'caterpillar', 'slug', 'aphid', 'vole', 'deer'], ['thrush', 'blue tit', 'hedgehog', 'ladybird', 'shrew', 'stoat'], ['fox', 'owl', 'sparrowhawk']],
      e: { rabbit: ['grass', 'clover'], caterpillar: ['oak leaves', 'bramble', 'clover'], slug: ['grass', 'clover', 'bramble'], aphid: ['bramble', 'oak leaves'], vole: ['grass', 'bramble'], deer: ['grass', 'oak leaves', 'bramble'],
        thrush: ['slug', 'caterpillar'], 'blue tit': ['caterpillar', 'aphid'], hedgehog: ['slug', 'caterpillar'], ladybird: ['aphid'], shrew: ['slug', 'caterpillar'], stoat: ['rabbit', 'vole'],
        fox: ['hedgehog', 'thrush', 'stoat'], owl: ['shrew', 'thrush', 'stoat'], sparrowhawk: ['blue tit', 'thrush'] } },
    { L: [['algae', 'pondweed'], ['water flea', 'pond snail', 'tadpole', 'mayfly larva'], ['water beetle', 'stickleback', 'dragonfly nymph', 'newt'], ['heron', 'pike', 'kingfisher']],
      e: { 'water flea': ['algae'], 'pond snail': ['algae', 'pondweed'], tadpole: ['algae', 'pondweed'], 'mayfly larva': ['algae'], 'water beetle': ['water flea', 'tadpole', 'mayfly larva'], stickleback: ['water flea', 'mayfly larva'], 'dragonfly nymph': ['tadpole', 'mayfly larva', 'water flea'], newt: ['tadpole', 'pond snail'], heron: ['stickleback', 'newt'], pike: ['stickleback', 'newt', 'water beetle'], kingfisher: ['stickleback', 'dragonfly nymph'] } },
    { L: [['phytoplankton', 'seaweed'], ['zooplankton', 'limpet', 'sea urchin', 'krill'], ['herring', 'crab', 'starfish', 'sand eel'], ['seal', 'puffin', 'cod']],
      e: { zooplankton: ['phytoplankton'], limpet: ['seaweed'], 'sea urchin': ['seaweed'], krill: ['phytoplankton'], herring: ['zooplankton', 'krill'], crab: ['limpet', 'sea urchin'], starfish: ['limpet'], 'sand eel': ['zooplankton'], seal: ['herring', 'crab'], puffin: ['sand eel', 'herring'], cod: ['sand eel', 'crab', 'herring'] } },
    { L: [['grass', 'acacia tree'], ['zebra', 'gazelle', 'giraffe', 'termite'], ['lion', 'cheetah', 'hyena', 'aardvark']],
      e: { zebra: ['grass'], gazelle: ['grass', 'acacia tree'], giraffe: ['acacia tree'], termite: ['grass', 'acacia tree'], lion: ['zebra', 'gazelle'], cheetah: ['gazelle'], hyena: ['zebra', 'gazelle'], aardvark: ['termite'] } }];
  const LEVEL = ['producer', 'primary consumer', 'secondary consumer', 'tertiary consumer'];
  M.foodweb = r => {
    const E = r.pick(ECOS), nL = E.L.length, size = r.hard ? r.pick(['small', 'big', 'big']) : r.pick(['chain', 'chain', 'small', 'big']);
    let lv = [];   // chosen organisms per level
    if (size === 'chain') {
      const top = Math.min(nL - 1, r.pick([2, 3, 3])); let cur = r.pick(E.L[top].filter(o => E.e[o])); const ch = [cur];
      for (let k = top; k > 0; k--) { cur = r.pick(E.e[cur].filter(f => E.L[k - 1].includes(f))); ch.unshift(cur); }
      lv = ch.map(o => [o]);
    } else {
      const want = size === 'small' ? [r.int(1, 2), r.int(1, 2), r.int(1, 2), 1] : [r.int(2, 3), r.int(3, 4), r.int(2, 3), r.int(1, 2)];
      lv[0] = sh(E.L[0], r).slice(0, want[0]);
      for (let k = 1; k < nL; k++) { const can = sh(E.L[k], r).filter(o => E.e[o].some(f => lv[k - 1].includes(f))); if (!can.length) break; lv[k] = can.slice(0, want[k]); }
      for (let k = lv.length - 2; k >= 0; k--) { const eaten = lv[k].filter(o => lv[k + 1].some(p => E.e[p].includes(o))); if (eaten.length) lv[k] = eaten; }   // every lower organism is eaten by something shown
    }
    const orgs = lv.flat(), level = {}; lv.forEach((row, k) => row.forEach(o => { level[o] = k; }));
    const edges = []; orgs.forEach(p => (E.e[p] || []).forEach(f => { if (level[f] === level[p] - 1) edges.push([f, p]); }));
    const horiz = r.f() < .3 || (size === 'chain' && r.f() < .5), n = lv.length, pos = {}, bw = o => o.length * 7.2 + 14;
    /* order each level by where its food sits (fewer crossing arrows), with a little randomness */
    const rows = [sh(lv[0], r)];
    for (let k = 1; k < n; k++) rows[k] = lv[k].map(o => { const fi = (E.e[o] || []).map(f => rows[k - 1].indexOf(f)).filter(i => i >= 0); return [o, fi.reduce((t, i) => t + i, 0) / Math.max(1, fi.length) + r.f() * .9]; }).sort((x, y) => x[1] - y[1]).map(x => x[0]);
    let W = 420, H = 260;
    if (horiz) {   /* columns left to right, each as wide as its longest name */
      const cw = rows.map(row => Math.max(...row.map(bw))), gap = Math.max(36, (W - 40 - cw.reduce((t, w) => t + w, 0)) / Math.max(1, n - 1)); W = Math.max(W, 40 + cw.reduce((t, w) => t + w, 0) + gap * (n - 1));
      let x = 20; rows.forEach((row, k) => { x += cw[k] / 2; row.forEach((o, j) => { pos[o] = [x + (row.length > 2 && j % 2 ? 8 : 0), 20 + (j + 1) / (row.length + 1) * (H - 40)]; }); x += cw[k] / 2 + gap; });
    } else {       /* rows bottom to top, boxes never overlapping */
      const rw = rows.map(row => row.reduce((t, o) => t + bw(o), 0) + 18 * (row.length - 1)); W = Math.max(W, Math.max(...rw) + 40);
      const rowH = n > 1 ? Math.max(56, 200 / (n - 1)) : 0; H = 60 + rowH * (n - 1) + 10;
      rows.forEach((row, k) => { const sumw = row.reduce((t, o) => t + bw(o), 0), sp = Math.max(18, (W - 40 - sumw) / (row.length + 1)); let x = 20 + (W - 40 - sumw - sp * (row.length - 1)) / 2;
        row.forEach((o, j) => { pos[o] = [x + bw(o) / 2, 30 + (n - 1 - k) * rowH + (row.length > 2 && j % 2 ? 14 : 0)]; x += bw(o) + sp; }); });
    }
    const clip = (o, dx, dy) => { const w = bw(o) / 2 + 3, h = 14, t = Math.min(dx ? w / Math.abs(dx) : 1e9, dy ? h / Math.abs(dy) : 1e9); return [pos[o][0] + dx * t, pos[o][1] + dy * t]; };
    let g = '';
    edges.forEach(([f, p]) => { const [x1, y1] = pos[f], [x2, y2] = pos[p], dx = x2 - x1, dy = y2 - y1, [ax, ay] = clip(f, dx, dy), [bx, by] = clip(p, -dx, -dy); g += arrow(ax, ay, bx, by, '#555', 1.6); });
    orgs.forEach(o => { const [x, y] = pos[o]; g += `<rect x="${(x - bw(o) / 2).toFixed(1)}" y="${y - 11}" width="${bw(o).toFixed(1)}" height="22" rx="11" fill="${level[o] === 0 ? '#dcfce7' : '#fff'}" stroke="${INK}"/>` + T(x.toFixed(1), y + 4, o, { size: 12, w: 600 }); });
    const svg = wrap(W, H, g), title = size === 'chain' ? 'Food chain' : 'Food web', spec = 'B4.6';   // trophic levels B4.6, who eats whom B4.7, arrows B4.8
    const tops = orgs.filter(o => !edges.some(([f]) => f === o)), nonTop = orgs.filter(o => !tops.includes(o));
    const qs = ['producer', 'primary', 'arrows', 'levels'].concat(n > 2 ? ['secondary'] : [], tops.length && nonTop.length >= 3 ? ['top'] : [], orgs.length >= 4 ? ['eats'] : []), q = r.pick(qs);
    const opts = (ans, pool, extra = []) => { const p = [...new Set(pool.filter(o => o !== ans))]; return [ans, ...others(ans, p.length >= 3 ? p : [...new Set(p.concat(sh(extra.filter(o => o !== ans && !p.includes(o)), r).slice(0, 3 - p.length)))], r)]; };   // too small a web: top up with organisms from the same habitat
    if (q === 'producer') { const p = r.pick(lv[0]); return { title, spec, kind: 'diagram', svg, q: 'Which of these is a producer?', o: opts(p, orgs.filter(o => level[o] > 0).concat(['the Sun', 'bacteria'])), x: `Producers make their own food by photosynthesis, so nothing points into them: ${lv[0].join(' and ')}.` }; }
    if (q === 'primary') { const p = r.pick(lv[1]); return { title, spec, kind: 'diagram', svg, q: 'Which of these is a primary consumer?', o: opts(p, orgs.filter(o => level[o] !== 1), E.L.flat().filter((o, k, A) => !E.L[1].includes(o))), x: `A primary consumer eats producers: the arrow into ${p} comes from ${edges.filter(e => e[1] === p).map(e => e[0]).join(' and ')}.` }; }
    if (q === 'secondary') { const p = r.pick(lv[2]); return { title, spec, kind: 'diagram', svg, q: 'Which of these is a secondary consumer?', o: opts(p, orgs.filter(o => level[o] !== 2), E.L.flat().filter(o => !E.L[2].includes(o))), x: `A secondary consumer eats primary consumers: ${p} eats ${edges.filter(e => e[1] === p).map(e => e[0]).join(' and ')}.` }; }
    if (q === 'top') { const p = r.pick(tops); return { title, spec, kind: 'diagram', svg, q: 'Which of these is a top predator (nothing in the web eats it)?', o: opts(p, nonTop, E.L.slice(0, -1).flat()), x: `No arrows leave ${p}: nothing in this ${size === 'chain' ? 'chain' : 'web'} eats it.` }; }
    if (q === 'eats') { const p = r.pick(orgs.filter(o => level[o] > 0)), food = r.pick(edges.filter(e => e[1] === p).map(e => e[0])); return { title, spec: 'B4.7', kind: 'diagram', svg, q: `Which of these does the ${p} eat?`, o: opts(food, orgs.filter(o => o !== p && !edges.some(e => e[1] === p && e[0] === o)), E.L.flat().filter(o => o !== p && !(E.e[p] || []).includes(o))), x: `Arrows point from the food to the eater. The arrow${edges.filter(e => e[1] === p).length > 1 ? 's' : ''} into ${p} come${edges.filter(e => e[1] === p).length > 1 ? '' : 's'} from ${edges.filter(e => e[1] === p).map(e => e[0]).join(' and ')}.` }; }
    if (q === 'levels') return { title, spec, kind: 'diagram', svg, q: `How many trophic levels are there in this ${size === 'chain' ? 'food chain' : 'food web'}?`, o: [String(n), ...others(String(n), [...new Set(['2', '3', '4', '5', String(orgs.length)])], r)], x: `Producers, then ${LEVEL.slice(1, n).join(', ')}: ${n} levels.` };
    return { title, spec: 'B4.8', kind: 'diagram', svg, q: `What do the arrows in a ${size === 'chain' ? 'food chain' : 'food web'} show?`, o: ['The direction energy is transferred', 'Which animal eats the arrow\'s target', 'The direction animals move', 'Where waste goes'], x: 'Arrows point from the food to the feeder: the direction biomass and energy are transferred.' };
  };

  /* =================== round 7 (18 Nov evening): second set of diagrams, Double Award only =================== */
  /* letters on parts: leader lines out to the left and right margins, lettered top to bottom so lines don't cross */
  function letterParts(parts, keys, W, top, bot, opt = {}) {
    const mid = opt.mid ?? W / 2, lx = opt.lx ?? 14, rx = opt.rx ?? W - 14, by = k => parts[k][1];
    const left = keys.filter(k => parts[k][0] < mid).sort((a, b) => by(a) - by(b)), right = keys.filter(k => parts[k][0] >= mid).sort((a, b) => by(a) - by(b));
    let g = '', li = 0; const letter = {};
    [[left, lx, 1], [right, rx, -1]].forEach(([ks, x0, d]) => ks.forEach((k, i) => { const L = 'ABCDEFGH'[li++]; letter[k] = L; const ly = top + (i + .5) * (bot - top) / ks.length, [x, y] = parts[k];
      g += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x0 + d * 13}" y2="${ly.toFixed(1)}" stroke="${INK}" stroke-width="1.2"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.5" fill="${INK}"/>` + T(x0, ly + 6, L, { size: 16, w: 700 }); }));
    return { g, letter };
  }
  /* the usual three questions on a labelled diagram: name the part, find the letter, or what it does */
  function partQ(r, title, spec, svg, letter, keys, NAME, FN) {
    const k = r.pick(keys), L = letter[k], q = r.int(0, FN && FN[k] ? 2 : 1), nm = NAME[k];
    if (q === 0) return { title, spec, kind: 'diagram', svg, q: `What is part ${L}?`, o: [nm, ...others(nm, [...new Set(Object.values(NAME))], r)], x: `${L} is the ${nm}${FN && FN[k] ? ': ' + FN[k][0].toLowerCase() + FN[k].slice(1) : ''}.` };
    if (q === 1) return { title, spec, kind: 'diagram', svg, q: `Which letter labels the ${nm}?`, o: [L, ...others(L, keys.map(x => letter[x]), r)], x: `The ${nm} is ${L}.` };
    return { title, spec, kind: 'diagram', svg, q: `What does part ${L} do?`, o: [FN[k], ...others(FN[k], [...new Set(Object.values(FN))], r)], x: `${L} is the ${nm}.` };
  }
  /* a line graph that can go below zero */
  function plot2({ xmin = 0, xmax, xstep, ymin = 0, ymax, ystep, xl, yl, series = [], marks = [], w = 400, h = 260, extra, bot = 42 }) {
    const L = 58, R = 16, Tp = 14, B = bot, px = x => L + (x - xmin) / (xmax - xmin) * (w - L - R), py = y => h - B - (y - ymin) / (ymax - ymin) * (h - Tp - B);
    let g = '';
    for (let k = 0; xmin + k * xstep / 2 <= xmax + 1e-9; k++) { const x = xmin + k * xstep / 2; g += `<line x1="${px(x)}" y1="${py(ymin)}" x2="${px(x)}" y2="${py(ymax)}" stroke="${GRID}" stroke-width="${k % 2 ? .5 : 1}"/>` + (k % 2 ? '' : T(px(x), py(ymin) + 15, n(x), { size: 11 })); }
    for (let k = 0; ymin + k * ystep / 2 <= ymax + 1e-9; k++) { const y = ymin + k * ystep / 2; g += `<line x1="${px(xmin)}" y1="${py(y)}" x2="${px(xmax)}" y2="${py(y)}" stroke="${GRID}" stroke-width="${k % 2 ? .5 : 1}"/>` + (k % 2 ? '' : T(px(xmin) - 6, py(y) + 4, n(y), { size: 11, a: 'end' })); }
    const y0 = ymin < 0 && ymax > 0 ? 0 : ymin;
    g += `<line x1="${px(xmin)}" y1="${py(y0)}" x2="${px(xmax)}" y2="${py(y0)}" stroke="${INK}" stroke-width="1.6"/><line x1="${px(xmin)}" y1="${py(ymin)}" x2="${px(xmin)}" y2="${py(ymax)}" stroke="${INK}" stroke-width="1.6"/>`;
    g += T((px(xmin) + px(xmax)) / 2, py(ymin) + 34, xl, { size: 12, w: 600 }) + T(14, (py(ymin) + py(ymax)) / 2, yl, { size: 12, w: 600, rot: -90 });
    series.forEach(s => { if (s.pts.length > 1 && !s.dotsOnly) g += `<polyline points="${s.pts.map(([x, y]) => px(x).toFixed(1) + ',' + py(y).toFixed(1)).join(' ')}" fill="none" stroke="${s.col || INK}" stroke-width="2.2"${s.dash ? ' stroke-dasharray="6 4"' : ''}/>`;
      if (s.dots) s.dots.forEach(([x, y]) => { g += `<path d="M${px(x) - 4} ${py(y) - 4}l8 8M${px(x) + 4} ${py(y) - 4}l-8 8" stroke="${s.col || INK}" stroke-width="1.8"/>`; });
      if (s.label) { const [x, y] = s.pts[s.lab ?? s.pts.length - 1]; g += T(px(x) + (s.dx || 6), py(y) - 7, s.label, { size: 13, w: 700, a: 'start', fill: s.col || INK }); } });
    marks.forEach(([x, y, lab]) => { g += `<circle cx="${px(x)}" cy="${py(y)}" r="3.5" fill="${INK}"/>` + T(px(x) + 8, py(y) - 8, lab, { size: 13, w: 700, a: 'start' }); });
    if (extra) g += extra(px, py);
    return wrap(w, h, g);
  }

  /* ---------- particle diagrams: states of matter, or element / compound / mixture (C1.1, C1.8) ----------
     User, 18 Nov 21:19: fill each box to the edges; liquids sit at the bottom; gases sometimes with speed lines. */
  const ball = (x, y, c, rad) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad.toFixed(2)}" fill="${c}" stroke="${INK}" stroke-width="${rad > 9 ? 1.3 : 1}"/>`;
  const frame = (x, y, S) => `<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="none" stroke="${INK}" stroke-width="2"/>`;
  function solidGrid(x0, y0, S, k, c, c2) {   // k × k touching particles, wall to wall
    const rad = S / (2 * k); let s = '';
    for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) s += ball(x0 + rad + j * 2 * rad, y0 + rad + i * 2 * rad, c2 && (i + j) % 2 ? c2 : c, rad);
    return s;
  }
  function liquidPile(x0, y0, S, rad, frac, r) {   // particles settle to the bottom, touching but jumbled
    const P = [], top = y0 + S * (1 - frac), lo = x0 + rad, hi = x0 + S - rad, floor = y0 + S - rad, D = 2 * rad;
    const ok = (x, y) => x >= lo - .01 && x <= hi + .01 && y <= floor + .01 && y >= y0 + rad && P.every(p => (p[0] - x) ** 2 + (p[1] - y) ** 2 >= D * D - .5);
    for (let guard = 0; guard < 400; guard++) {
      const C = [];
      for (let t = 0; t < 14; t++) C.push([lo + r.f() * (hi - lo), floor]);
      C.push([lo, floor], [hi, floor]);
      P.forEach((a, i) => {
        [lo, hi].forEach(x => { const dx = Math.abs(a[0] - x); if (dx < D) C.push([x, a[1] - Math.sqrt(D * D - dx * dx)]); });
        for (let j = i + 1; j < P.length; j++) { const b = P[j], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy); if (d >= 2 * D || d < 1e-6) continue;
          const h = Math.sqrt(D * D - d * d / 4), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ux = -dy / d, uy = dx / d;
          C.push([mx + ux * h, my + uy * h], [mx - ux * h, my - uy * h]); }
      });
      let best = null, bs = -1e9;
      C.forEach(([x, y]) => { if (!ok(x, y)) return; const sc = y - r.f() * rad * .55; if (sc > bs) { bs = sc; best = [x, y]; } });
      if (!best || best[1] - rad < top) break;
      P.push(best);
    }
    return P;
  }
  function spread(n, R, x0, y0, S, r, gap = 6) {   // best-candidate spacing; R = one radius or one per item; centres kept R inside the walls
    const P = [], Rs = Array.isArray(R) ? R : Array(n).fill(R);
    for (let i = 0; i < n; i++) { const Ri = Rs[i]; let best = null, bd = -1e9;
      for (let t = 0; t < 80; t++) { const p = [x0 + Ri + r.f() * (S - 2 * Ri), y0 + Ri + r.f() * (S - 2 * Ri)], d = P.length ? Math.min(...P.map(q => Math.hypot(q[0] - p[0], q[1] - p[1]) - q[2] - Ri)) : 999; if (d > bd) { bd = d; best = p; } }
      if (bd < gap) continue; P.push([best[0], best[1], Ri, i]); }
    return P;
  }
  function gasBox(x0, y0, S, rad, c, r, moving) {   // a few particles anywhere in the box; with speed lines behind some
    const pts = spread(r.int(6, 8), rad, x0, y0, S, r, moving ? 26 : 14);
    const inside = (x, y) => x > x0 + 2 && x < x0 + S - 2 && y > y0 + 2 && y < y0 + S - 2;
    let lines = '', balls = '';
    pts.forEach((p, i) => {
      if (moving) {
        const L = r.pick([5, 10, 16, 24, 32]);
        for (let t = 0; t < 30; t++) { const a = r.f() * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a);
          const tail = s => [p[0] - dx * (rad + 3 + s), p[1] - dy * (rad + 3 + s)];
          const clear = [0, .5, 1].every(f => { const [tx, ty] = tail(L * f); return inside(tx - dy * rad * .6, ty + dx * rad * .6) && inside(tx + dy * rad * .6, ty - dx * rad * .6) && pts.every((q, j) => j === i || Math.hypot(q[0] - tx, q[1] - ty) > rad + 4); });
          if (!clear) continue;
          [-.55, 0, .55].forEach(o => { const len = o ? L * .7 : L, [ax, ay] = tail(0), [bx, by] = tail(len), ox = -dy * rad * o, oy = dx * rad * o;
            lines += `<line x1="${(ax + ox).toFixed(1)}" y1="${(ay + oy).toFixed(1)}" x2="${(bx + ox).toFixed(1)}" y2="${(by + oy).toFixed(1)}" stroke="#6b7280" stroke-width="1.6" stroke-linecap="round"/>`; });
          break; }
      }
      balls += ball(p[0], p[1], c, rad);
    });
    return lines + balls;
  }
  M.particles = r => {
    const L = ['A', 'B', 'C', 'D'];
    if (r.f() < .5) {   /* states */
      const S = 120, gapX = 22, order = sh(['solid', 'liquid', 'gas'], r), col = r.pick(['#93c5fd', '#fca5a5', '#86efac', '#fde68a', '#c4b5fd']);
      const k = r.pick([5, 6, 6, 7, 8]), rad = S / (2 * k), moving = r.f() < .5; let g = '';
      order.forEach((st, i) => { const x0 = 14 + i * (S + gapX), y0 = 12;
        g += `<rect x="${x0}" y="${y0}" width="${S}" height="${S}" fill="#fff"/>`;
        g += st === 'solid' ? solidGrid(x0, y0, S, k, col) : st === 'liquid' ? liquidPile(x0, y0, S, rad, .5 + r.f() * .2, r).map(p => ball(p[0], p[1], col, rad)).join('') : gasBox(x0, y0, S, rad, col, r, moving);
        g += frame(x0, y0, S) + T(x0 + S / 2, y0 + S + 22, L[i], { size: 15, w: 700 }); });
      const W = 28 + 3 * S + 2 * gapX, svg = wrap(W, S + 44, g), title = 'Particle diagrams: states', gasL = L[order.indexOf('gas')];
      const q = r.int(0, moving ? 2 : 1);
      if (q === 2) return { title, spec: 'C1.1', kind: 'diagram', svg, q: `What do the lines behind the particles in box ${gasL} show?`, o: ['The particles move in random directions at different speeds', 'All the particles move at the same speed', 'The particles vibrate about fixed positions', 'The particles are getting bigger'], x: 'Longer lines = faster particles. Gas particles move quickly and randomly, and not all at the same speed.' };
      if (q === 0) { const want = r.pick(['solid', 'liquid', 'gas']), ans = L[order.indexOf(want)];
        return { title, spec: 'C1.1', kind: 'diagram', svg, q: `Which box shows a ${want}?`, o: [ans, ...L.slice(0, 3).filter(x => x !== ans)], x: { solid: 'A solid: particles touching in a regular pattern, vibrating in fixed positions.', liquid: 'A liquid: particles touching but arranged randomly, settled at the bottom of the container and able to move past each other.', gas: 'A gas: particles far apart, filling the container and moving quickly in all directions.' }[want] }; }
      const pairs = [['solid', 'liquid', 'melting'], ['liquid', 'gas', 'boiling (or evaporating)'], ['liquid', 'solid', 'freezing'], ['gas', 'liquid', 'condensing']], [from, to, name] = r.pick(pairs);
      return { title, spec: 'C1.2', kind: 'diagram', svg, q: `What is the change from box ${L[order.indexOf(from)]} to box ${L[order.indexOf(to)]} called?`, o: [name, ...others(name, ['melting', 'boiling (or evaporating)', 'freezing', 'condensing', 'subliming'], r)], x: `${from} → ${to} is ${name}: the particles ${['melting', 'boiling (or evaporating)'].includes(name) ? 'gain energy and move more freely / further apart' : 'lose energy and move less / get closer together'}.` };
    }
    /* element / compound / mixture: four boxes, each filled to the walls (greyscale-safe: distinct shade + inner mark) */
    const S = 112, rad = 8, step = 12.5, C1 = '#bfdbfe', C2 = '#f87171', C3 = '#1f2937', C4 = '#fef08a';
    const atomMark = (x, y, c) => c === C2 ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.7" fill="#fff"/>` : c === C4 ? `<path d="M${(x - 3).toFixed(1)} ${y.toFixed(1)}h6M${x.toFixed(1)} ${(y - 3).toFixed(1)}v6" stroke="${INK}" stroke-width="1.3"/>` : '';
    const KINDS = { atoms: 'an element made of single atoms', diatomic: 'an element made of molecules', compound: 'a compound', mixEl: 'a mixture of two elements', mixElCpd: 'a mixture of an element and a compound', mixCpd: 'a mixture of two compounds' };
    const mol = atoms => { const shape = atoms.length === 3 && r.f() < .5 ? 'bent' : 'line'; return { atoms, shape }; };
    const unitsFor = kind => { const A = [C1], D = [C2, C2], X = r.pick([[C1, C3], [C1, C3, C1], [C3, C4, C3]]), Y = r.pick([[C2, C3], [C2, C4]]);
      const mk = (a, b, nn) => Array.from({ length: nn }, (_, i) => mol(i % 2 ? b : a));
      return kind === 'atoms' ? mk(A, A, r.int(10, 14)) : kind === 'diatomic' ? mk(D, D, r.int(8, 10)) : kind === 'compound' ? mk(X, X, r.int(7, 9)) : kind === 'mixEl' ? mk(A, D, r.int(9, 11)) : kind === 'mixElCpd' ? mk(D, X, r.int(8, 9)) : mk(X, Y, r.int(8, 9)); };
    const drawUnit = (cx, cy, u) => { const a = r.f() * Math.PI * 2, nA = u.atoms.length; let s = '';
      const pos = u.shape === 'bent' ? [[-step * .85, step * .5], [0, -step * .25], [step * .85, step * .5]] : u.atoms.map((_, j) => [(j - (nA - 1) / 2) * step, 0]);
      const order = u.atoms.map((c, j) => j).sort((p, q) => (u.atoms[p] === C3 || u.atoms[p] === C4) - (u.atoms[q] === C3 || u.atoms[q] === C4));   // central atom drawn last
      order.forEach(j => { const [px, py] = pos[j], ax = cx + px * Math.cos(a) - py * Math.sin(a), ay = cy + px * Math.sin(a) + py * Math.cos(a); s += ball(ax, ay, u.atoms[j], rad) + atomMark(ax, ay, u.atoms[j]); });
      return s; };
    const fill = (x0, y0, kind) => {
      if (kind === 'atoms' && r.f() < .4) return { s: solidGrid(x0, y0, S, r.pick([6, 7]), C1), solid: 1 };
      if (kind === 'compound' && r.f() < .35) return { s: solidGrid(x0, y0, S, r.pick([6, 7]), C1, C3), solid: 1 };
      const us = unitsFor(kind), Rs = us.map(u => (u.atoms.length === 1 ? rad : u.shape === 'bent' ? step * .9 + rad : (u.atoms.length - 1) / 2 * step + rad) + .5);
      const pts = spread(us.length, Rs, x0, y0, S, r, 3);
      return { s: pts.map(p => drawUnit(p[0], p[1], us[p[3]])).join('') };
    };
    const kinds = sh(Object.keys(KINDS), r).slice(0, 4); let g = '';
    kinds.forEach((k, i) => { const x0 = 12 + i * (S + 16), y0 = 12; g += `<rect x="${x0}" y="${y0}" width="${S}" height="${S}" fill="#fff"/>` + fill(x0, y0, k).s + frame(x0, y0, S) + T(x0 + S / 2, y0 + S + 22, L[i], { size: 15, w: 700 }); });
    const svg = wrap(24 + 4 * S + 48, S + 44, g), k = r.pick(kinds), ans = L[kinds.indexOf(k)];
    return { title: 'Particle diagrams: elements, compounds, mixtures', spec: 'C1.8', kind: 'diagram', svg, q: `Each colour/shading is a different kind of atom. Which box shows ${KINDS[k]}?`, o: [ans, ...L.filter(x => x !== ans)], x: { atoms: 'One kind of atom, not joined to anything else: an element.', diatomic: 'One kind of atom, joined in pairs: an element made of molecules.', compound: 'Every particle is the same, made of different atoms chemically joined: a compound.', mixEl: 'Two different elements, not joined to each other: a mixture.', mixElCpd: 'An element and a compound mixed but not joined: a mixture.', mixCpd: 'Two different compounds mixed together: a mixture.' }[k] };
  };

  /* ---------- separating mixtures: filtration, simple and fractional distillation, crystallisation (C1.10) ---------- */
  function flask(x, y, rad) { return `<path d="M${x - 9} ${y - rad - 26}v24A${rad} ${rad} 0 1 0 ${x + 9} ${y - rad - 2}v-24" fill="#fff" stroke="${INK}" stroke-width="1.8"/><path d="M${x - rad * .93} ${y + 6}A${rad} ${rad} 0 0 0 ${x + rad * .93} ${y + 6}Z" fill="#bfdbfe" opacity=".8"/>`; }
  function bunsen(x, y) { return `<path d="M${x - 16} ${y}h32l-4 -8h-24z" fill="#9ca3af" stroke="${INK}"/><rect x="${x - 5}" y="${y - 44}" width="10" height="36" fill="#d1d5db" stroke="${INK}"/><path d="M${x} ${y - 66}q-9 12 0 22q9 -10 0 -22z" fill="#60a5fa" stroke="#1d4ed8"/>`; }
  function tripod(x, y, w = 70) { return `<path d="M${x - w / 2} ${y}h${w}M${x - w / 2 + 6} ${y}l-8 56M${x + w / 2 - 6} ${y}l8 56M${x} ${y}v56" stroke="${INK}" stroke-width="2"/><path d="M${x - w / 2 - 4} ${y - 3}h${w + 8}" stroke="#888" stroke-width="3" stroke-dasharray="3 2"/>`; }
  M.separation = r => {
    const kind = r.pick(['filtration', 'simple distillation', 'fractional distillation', 'crystallisation']);
    let g = '', parts = {}, NAME = {}, FN = {}, W = 440, H = 300;
    if (kind === 'filtration') {
      const wl = y => 180 - 40 * (y - 212) / 84, lev = 268;   // flask: neck 180–220 down to y 212, then the sides slope out to the base at y 296
      g += `<path d="M${wl(lev)} ${lev}H${400 - wl(lev)}L${400 - wl(294)} 294Q259 298 254 298H146Q141 298 141 294Z" fill="#bfdbfe"/><path d="M${wl(lev)} ${lev}H${400 - wl(lev)}" stroke="#60a5fa" stroke-width="1.4"/>`;   // filtrate, inside the flask
      g += `<path d="M180 176V212L140 294Q138 300 146 300H254Q262 300 260 294L220 212V176" fill="none" stroke="${INK}" stroke-width="2"/><path d="M176 176h8M216 176h8" stroke="${INK}" stroke-width="2"/>`;   // conical flask
      g += `<path d="M146 54H254L210 112V214L204 222H196L190 214V112Z" fill="#fff" fill-opacity=".85" stroke="${INK}" stroke-width="2"/>`;   // filter funnel, stem down into the neck
      g += `<path d="M168 70H232L206 104H194Z" fill="#dbeafe"/><path d="M154 58L200 112L246 58" fill="none" stroke="#9ca3af" stroke-width="1.6"/><path d="M182 92Q200 98 218 92L204 110H196Z" fill="#a16207" fill-opacity=".8"/>`;   // mixture over the paper, residue
      g += `<ellipse cx="200" cy="232" rx="2.4" ry="3.4" fill="#60a5fa"/><ellipse cx="200" cy="252" rx="2.4" ry="3.4" fill="#60a5fa"/>`;   // drips
      parts = { funnel: [240, 62], paper: [160, 64], residue: [200, 100], filtrate: [212, 284], flask: [248, 260] };
      NAME = { funnel: 'filter funnel', paper: 'filter paper', residue: 'residue', filtrate: 'filtrate', flask: 'conical flask' };
      FN = { funnel: 'Supports the filter paper and directs liquid into the flask', paper: 'Lets the liquid through but traps the insoluble solid', residue: 'The insoluble solid left behind', filtrate: 'The liquid (or solution) that passes through', flask: 'Collects the filtrate without spilling' };
    } else if (kind === 'crystallisation') {
      g += `<path d="M150 120q50 50 100 0z" fill="#fff" stroke="${INK}" stroke-width="1.8"/><path d="M160 128q40 32 80 0z" fill="#bfdbfe"/><path d="M188 131l4 -5 4 5zM205 133l4 -6 4 6z" fill="#3b82f6"/>` + tripod(200, 150) + bunsen(200, 270) + `<path d="M178 104q4 -10 -2 -20M200 100q4 -10 -2 -20M222 104q4 -10 -2 -20" fill="none" stroke="#9ca3af" stroke-width="1.5"/>`;
      parts = { basin: [242, 124], solution: [215, 134], gauze: [158, 148], tripod: [240, 190], bunsen: [205, 238], steam: [221, 88] };
      NAME = { basin: 'evaporating basin', solution: 'solution', gauze: 'gauze', tripod: 'tripod', bunsen: 'Bunsen burner', steam: 'water vapour' };
      FN = { basin: 'Holds the solution while water evaporates', gauze: 'Spreads heat evenly and supports the basin', tripod: 'Holds the gauze and basin above the flame', bunsen: 'Heats the solution to evaporate some of the water', steam: 'Water leaving as the solution is heated' };
    } else {
      const frac = kind === 'fractional distillation', fx = 110, fy = 200, topY = frac ? 70 : 125;
      g += flask(fx, fy, 38) + `<path d="M${fx - 9} ${fy - 64}V${topY}h18V${fy - 64}" fill="#fff" stroke="${INK}" stroke-width="1.8"/>`;
      if (frac) for (let i = 0; i < 9; i++) g += `<circle cx="${fx - 4 + (i % 2) * 8}" cy="${topY + 20 + i * 7}" r="3" fill="#e5e7eb" stroke="#888"/>`;
      g += `<path d="M${fx} ${topY - 30}v52" stroke="#dc2626" stroke-width="2"/><rect x="${fx - 3}" y="${topY - 34}" width="6" height="8" fill="#fff" stroke="${INK}"/>`;   // thermometer
      const sx = fx + 9, sy = topY + 8, ex = sx + 210, ey = sy + 90;   // side arm → condenser
      const ang = Math.atan2(ey - sy, ex - sx), px = -Math.sin(ang) * 14, py = Math.cos(ang) * 14;
      g += `<path d="M${sx} ${sy - 4}L${ex} ${ey - 4}M${sx} ${sy + 4}L${ex} ${ey + 4}" stroke="${INK}" stroke-width="1.8"/>`;
      const c0 = .25, c1 = .8, P = t => [sx + (ex - sx) * t, sy + (ey - sy) * t];
      const [a0, b0] = P(c0), [a1, b1] = P(c1);
      g += `<path d="M${a0 + px} ${b0 + py}L${a1 + px} ${b1 + py}L${a1 - px} ${b1 - py}L${a0 - px} ${b0 - py}Z" fill="#dbeafe" stroke="${INK}" stroke-width="1.8" fill-opacity=".7"/>`;
      g += `<path d="M${a1 + px} ${b1 + py}v18M${a0 - px} ${b0 - py}v-18" stroke="${INK}" stroke-width="5"/><path d="M${a1 + px} ${b1 + py}v18M${a0 - px} ${b0 - py}v-18" stroke="#fff" stroke-width="2"/>`;
      g += `<path d="M${ex - 26} ${ey + 14}h52v48h-52z" fill="#fff" stroke="${INK}" stroke-width="1.8"/><rect x="${ex - 24}" y="${ey + 44}" width="48" height="17" fill="#bfdbfe"/>`;
      g += tripod(fx, fy + 42, 80) + bunsen(fx, fy + 160);
      const win = [a1 + px, b1 + py + 18], wout = [a0 - px, b0 - py - 18];
      parts = { flask: [fx + 30, fy + 10], thermo: [fx + 2, topY - 26], condenser: [(a0 + a1) / 2 + px * .4, (b0 + b1) / 2 + py * .4], distillate: [ex + 10, ey + 52], bunsen: [fx + 4, fy + 120], win: win, wout: wout };
      if (frac) parts.column = [fx + 9, topY + 40];
      NAME = { flask: 'round-bottomed flask', thermo: 'thermometer', condenser: 'condenser', distillate: 'distillate', bunsen: 'Bunsen burner', win: 'cold water in', wout: 'water out', column: 'fractionating column' };
      FN = { thermo: 'Measures the temperature of the vapour going into the condenser', condenser: 'Cools the vapour so it condenses back to a liquid', distillate: 'The liquid collected after condensing', column: 'Separates liquids with different boiling points', bunsen: 'Heats the mixture so the liquid boils' };
      W = 460; H = 380;
    }
    let keys = sh(Object.keys(parts), r).slice(0, 4);
    if (kind.includes('distillation') && r.f() < .5) keys = sh(['win', 'wout', ...keys.filter(k => k !== 'win' && k !== 'wout')].slice(0, 4), r);
    const { g: lg, letter } = letterParts(parts, keys, W, 30, H - 20, { mid: kind.includes('distillation') ? 150 : W / 2 });
    const svg = wrap(W, H, g + lg), title = 'Separating mixtures';
    if (keys.includes('win') && keys.includes('wout') && r.f() < .6) return { title, spec: 'C1.10', kind: 'diagram', svg, q: 'Where should the cold water go into the condenser?', o: [letter.win, letter.wout, 'Either: it makes no difference', 'Through the top of the flask'], x: `Water goes in at the bottom (${letter.win}) and out at the top, so the condenser jacket stays completely full of cold water.` };
    if (r.f() < .35) { const t = kind; return { title, spec: 'C1.10', kind: 'diagram', svg, q: 'Which separation technique does this apparatus show?', o: [t, ...others(t, ['filtration', 'simple distillation', 'fractional distillation', 'crystallisation', 'paper chromatography'], r)], x: { filtration: 'A funnel and filter paper: filtration separates an insoluble solid from a liquid.', crystallisation: 'Heating a solution in an evaporating basin to drive off water: crystallisation.', 'simple distillation': 'Boil, then condense the vapour: simple distillation separates a liquid from a solution.', 'fractional distillation': 'A fractionating column between the flask and condenser: fractional distillation separates liquids with different boiling points.' }[t] }; }
    return partQ(r, title, 'C1.10', svg, letter, keys, NAME, FN);
  };

  /* ---------- displacement results → reactivity order (C2.16). Grid of 3 or 4 metals, or one solution with a list of metals ---------- */
  M.displace = r => {
    const REACT = ['magnesium', 'zinc', 'iron', 'copper', 'silver'], title = 'Displacement reactions';
    const SALT = { magnesium: 'magnesium sulfate', zinc: 'zinc sulfate', iron: 'iron(II) sulfate', copper: 'copper(II) sulfate', silver: 'silver nitrate' };
    const SEEN = { copper: 'red-brown solid forms, blue colour fades', iron: 'dark grey solid forms, pale green colour fades', zinc: 'grey solid forms on the metal', silver: 'shiny grey crystals form' };
    const cell = (x, y, w, h, fill = '#fff') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${INK}"/>`, HEAD = '#eeeae0';
    if (r.f() < .3) {   /* one solution, a list of metals */
      const s = r.pick(['copper', 'copper', 'iron', 'zinc']), si = REACT.indexOf(s);
      let ms; do { ms = sh(REACT.filter(m => m !== s), r).slice(0, r.int(3, 4)); } while (!ms.some(m => REACT.indexOf(m) < si) || !ms.some(m => REACT.indexOf(m) > si));
      const more = REACT.filter(m => ms.includes(m) && REACT.indexOf(m) < si), c1 = 110, c2 = 280, rh = 30, y0 = 34; let g = T(10, 20, `Each metal was put into ${SALT[s]} solution.`, { size: 13, w: 700, a: 'start' });
      g += cell(10, y0, c1, rh, HEAD) + T(10 + c1 / 2, y0 + 20, 'metal', { size: 12, w: 700 }) + cell(10 + c1, y0, c2, rh, HEAD) + T(10 + c1 + c2 / 2, y0 + 20, 'what was seen', { size: 12, w: 700 });
      ms.forEach((m, i) => { const y = y0 + rh * (i + 1), yes = REACT.indexOf(m) < si; g += cell(10, y, c1, rh) + T(10 + c1 / 2, y + 20, m, { size: 12 }) + cell(10 + c1, y, c2, rh) + T(10 + c1 + c2 / 2, y + 20, yes ? SEEN[s] : 'no change', { size: 12 }); });
      const svg = wrap(c1 + c2 + 20, y0 + rh * (ms.length + 1) + 10, g), join = a => a.length === 1 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
      const ans = join(more), less = ms.filter(m => !more.includes(m)), pool = [join(less), join(ms), ...ms.map(m => m), join(sh(ms, r).slice(0, 2)), 'none of them'].filter(v => v !== ans);
      if (r.f() < .5 || less.length > 1) return { title, spec: 'C2.16', kind: 'table', svg, q: `Which of these metals are more reactive than ${s}?`, o: [ans, ...[...new Set(pool)].slice(0, 3)], x: `A more reactive metal displaces ${s} from its solution, so you see a change. ${ans} reacted; ${join(less)} didn't.` };
      return { title, spec: 'C2.16', kind: 'table', svg, q: `Why did nothing happen with ${less[0]}?`, o: [`${less[0]} is less reactive than ${s}`, `${less[0]} is more reactive than ${s}`, `${less[0]} doesn't conduct electricity`, 'The solution was too dilute'], x: `A metal can only displace a less reactive metal. ${less[0]} is below ${s} in the reactivity series.` };
    }
    const k = r.hard ? r.pick([3, 4, 4]) : r.pick([3, 3, 4]);
    const sets = k === 3 ? [['X', 'Y', 'Z'], ['A', 'B', 'C'], ['magnesium', 'zinc', 'copper'], ['zinc', 'iron', 'copper'], ['magnesium', 'iron', 'copper'], ['zinc', 'copper', 'silver']] : [['W', 'X', 'Y', 'Z'], ['P', 'Q', 'R', 'S'], ['magnesium', 'zinc', 'iron', 'copper'], ['zinc', 'iron', 'copper', 'silver']];
    const names = r.pick(sets), real = names[0].length > 1, order = real ? names.slice() : sh(names, r);
    const salt = m => real ? SALT[m] : `${m} nitrate`;
    const cols = sh(names, r), rows = sh(names, r), cw = real ? 92 : 72, x0 = real ? 108 : 78, lw = x0 - 10, y0 = 10, rh = 30, hh = rh * 1.4;
    let g = cell(10, y0, lw, hh, HEAD) + T(10 + lw / 2, y0 + 18, 'metal ↓', { size: 10 }) + T(10 + lw / 2, y0 + 33, 'solution →', { size: 10 });
    cols.forEach((c, j) => { const sx = x0 + j * cw + cw / 2, w = salt(c).split(' '); g += cell(x0 + j * cw, y0, cw, hh, HEAD) + T(sx, y0 + 18, w.slice(0, -1).join(' '), { size: 11, w: 700 }) + T(sx, y0 + 33, w[w.length - 1], { size: 10 }); });
    rows.forEach((m, i) => { const y = y0 + hh + i * rh; g += cell(10, y, lw, rh, HEAD) + T(10 + lw / 2, y + 20, m, { size: 12, w: 700 });
      cols.forEach((c, j) => { const v = m === c ? '—' : order.indexOf(m) < order.indexOf(c) ? '✓' : '✗'; g += cell(x0 + j * cw, y, cw, rh, v === '—' ? '#f3f4f6' : '#fff') + T(x0 + j * cw + cw / 2, y + 21, v, { size: 16, w: 700, fill: v === '✓' ? '#16a34a' : v === '✗' ? '#dc2626' : '#888' }); }); });
    const H = y0 + hh + k * rh, Wd = Math.max(x0 + k * cw + 10, 415);
    const svg = wrap(Wd, H + 24, g + T(10, H + 17, '✓ = reaction (the metal displaces the other metal)    ✗ = no reaction', { size: 9.5, a: 'start' }));
    const ord = order.join(', '), q = r.int(0, 2), last = order[k - 1];
    const perms = []; const perm = (a, p = []) => { if (!a.length) { perms.push(p.join(', ')); return; } a.forEach((x, i) => perm(a.filter((_, j) => j !== i), [...p, x])); }; perm(order);
    const near = [order.slice().reverse().join(', '), ...perms.filter(p => p !== ord)];
    if (q === 0) return { title, spec: 'C2.16', kind: 'table', svg, q: 'What is the order of reactivity, most reactive first?', o: [ord, ...[...new Set(near.filter(p => p !== ord))].slice(0, 1).concat(sh(near.slice(1).filter(p => p !== near[0]), r).slice(0, 2))], x: `A metal displaces any metal less reactive than itself. ${order[0]} reacts with all ${k - 1} other solutions, ${last} with none: ${ord}.` };
    if (q === 1) { const least = r.int(0, 1), m = least ? last : order[0];
      return { title, spec: 'C2.16', kind: 'table', svg, q: `Which metal is the ${least ? 'least' : 'most'} reactive?`, o: [m, ...order.filter(x => x !== m), 'cannot tell from these results'].slice(0, 4), x: least ? `${m} doesn't displace any of the others (its row is all ✗).` : `${m} displaces all the others (its row is all ✓).` }; }
    const a = r.int(0, k - 2), b = r.int(a + 1, k - 1); return { title, spec: 'C2.16', kind: 'table', svg, q: `Will ${order[b]} react with a solution of ${salt(order[a])}?`, o: [`No: ${order[b]} is less reactive than ${order[a]}`, `Yes: ${order[b]} is more reactive than ${order[a]}`, 'Yes: all metals react with salt solutions', 'Only if it is heated'], x: `Look along the ${order[b]} row: the ${salt(order[a])} column is ✗. A less reactive metal can't displace a more reactive one.` };
  };

  /* ---------- gas syringes: percentage of oxygen in air (C2.10, C2.14) ---------- */
  function syringe(x, y, vol, max, step) {   // horizontal gas syringe; plunger at vol on a scale 0…max
    const len = 220, px = v => x + v / max * len; let s = `<rect x="${x}" y="${y}" width="${len + 10}" height="30" fill="#f8fafc" stroke="${INK}" stroke-width="1.6"/><rect x="${x}" y="${y + 3}" width="${px(vol) - x}" height="24" fill="#e0f2fe"/>`;
    const labEvery = [10, 20, 25, 50].find(L => max / L <= 6 && Math.abs(L / step - Math.round(L / step)) < 1e-9) || 50;
    for (let k = 0; k * step <= max + 1e-9; k++) { const v = k * step, lab = Math.abs(v / labEvery - Math.round(v / labEvery)) < 1e-9, mid = k % 5 === 0; s += `<line x1="${px(v)}" y1="${y}" x2="${px(v)}" y2="${y + (lab ? 12 : mid ? 9 : 6)}" stroke="${INK}"/>` + (lab ? T(px(v), y - 4, n(v), { size: 11 }) : ''); }
    s += `<rect x="${px(vol) - 3}" y="${y + 2}" width="6" height="26" fill="#475569"/><rect x="${px(vol)}" y="${y + 12}" width="${x + len + 40 - px(vol)}" height="6" fill="#94a3b8"/><rect x="${x + len + 40}" y="${y + 2}" width="8" height="26" fill="#475569"/>`;
    return s;
  }
  M.airO2 = r => {
    const max = r.pick([100, 100, 120, 150]), step = max === 150 ? 5 : r.pick([2, 5]), start = r.pick([80, 90, 100].filter(v => v < max)), pct = r.pick([20, 21]), end = Math.round(start * (100 - pct) / 100 / step) * step, used = start - end, p = used / start * 100;
    let g = T(10, 26, 'Before heating the copper:', { size: 12, w: 700, a: 'start' }) + syringe(30, 46, start, max, step) + T(10, 118, 'After heating, cooled to room temperature:', { size: 12, w: 700, a: 'start' }) + syringe(30, 138, end, max, step) + T(310, 200, 'volume of air (cm³)', { size: 11, a: 'end' });
    const svg = wrap(320, 210, g), title = 'Oxygen in the air';
    return r.int(0, 1) ? { title, spec: 'C2.14', kind: 'diagram', svg, q: 'Air was passed over hot copper until the volume stopped changing. What percentage of the air was oxygen?', o: [n(p) + '%', ...uniq(n(p), [used, end / start * 100, used / end * 100, 100 - p].map(n)).map(v => v + '%')], x: `Oxygen used = ${start} − ${end} = ${used} cm³. ${used} ÷ ${start} × 100 = ${n(p)}%.` }
      : { title, spec: 'C2.14', kind: 'diagram', svg, q: 'What volume of oxygen reacted with the copper?', o: [used + ' cm³', ...uniq(used, [end, start, start + end, used + step]).map(v => v + ' cm³')], x: `Read both syringes: ${start} cm³ − ${end} cm³ = ${used} cm³ of oxygen used up.` };
  };

  /* ---------- thermometers and calorimetry (C3.2, C3.3) ---------- */
  function thermo(x, y, val, lo, hi, step, label) {   // vertical liquid thermometer, scale lo…hi, minor ticks every step
    const h = 200, py = v => y + h - (v - lo) / (hi - lo) * h; let s = `<rect x="${x - 7}" y="${y - 8}" width="14" height="${h + 16}" rx="7" fill="#fff" stroke="${INK}" stroke-width="1.6"/><circle cx="${x}" cy="${y + h + 18}" r="12" fill="#dc2626" stroke="${INK}" stroke-width="1.6"/><rect x="${x - 2.5}" y="${py(val)}" width="5" height="${y + h + 10 - py(val)}" fill="#dc2626"/>`;
    for (let k = 0; lo + k * step <= hi + 1e-9; k++) { const v = lo + k * step, big = k % 5 === 0; s += `<line x1="${x + 7}" y1="${py(v).toFixed(1)}" x2="${x + (big ? 17 : 12)}" y2="${py(v).toFixed(1)}" stroke="${INK}"/>` + (big ? T(x + 20, py(v) + 4, n(v), { size: 10, a: 'start' }) : ''); }
    return s + (label ? T(x, y - 16, label, { size: 12, w: 700 }) : '');
  }
  M.calorim = r => {
    const step = r.pick([0.5, 1, 2]), lo = r.pick([10, 15, 20]), hi = lo + step * 25, t0 = lo + step * r.int(3, 8), dir = r.f() < .7 ? 1 : -1, dT = step * r.int(4, 14) * dir, t1 = Math.min(hi, Math.max(lo, t0 + dT)), d = t1 - t0, m = r.pick([25, 50, 100]), c = 4.2;
    const g = thermo(90, 40, t0, lo, hi, step, 'start') + thermo(240, 40, t1, lo, hi, step, dir > 0 ? 'highest' : 'lowest') + T(170, 296, '°C', { size: 12 });
    const svg = wrap(340, 305, g), Q = m * c * Math.abs(d), title = 'Calorimetry', what = r.pick(['two solutions were mixed', 'a solid dissolved in the water', 'the acid was neutralised']), q = r.int(0, 2);
    if (q === 0) return { title, spec: 'C3.2', kind: 'diagram', svg, q: `The thermometers show the temperature before and after ${what}. What was the temperature change?`, o: [(d > 0 ? '+' : '−') + n(Math.abs(d)) + ' °C', ...uniq(n(Math.abs(d)), [Math.abs(d) + step, Math.abs(d) - step, t1, Math.abs(d) * 2].map(n)).map(v => (d > 0 ? '+' : '−') + v + ' °C')], x: `${n(t1)} − ${n(t0)} = ${d > 0 ? '+' : '−'}${n(Math.abs(d))} °C. Each small division is ${step} °C.` };
    if (q === 1) return { title, spec: 'C3.1', kind: 'diagram', svg, q: `Was the change exothermic or endothermic?`, o: [d > 0 ? 'Exothermic: the temperature went up' : 'Endothermic: the temperature went down', d > 0 ? 'Endothermic: the temperature went up' : 'Exothermic: the temperature went down', 'Neither: no energy was transferred', 'You can\'t tell from temperatures'], x: d > 0 ? 'Heat energy was given out to the water, so it got warmer: exothermic.' : 'Heat energy was taken in from the water, so it got colder: endothermic.' };
    return { title, spec: 'C3.3', kind: 'diagram', svg, q: `${m} g of water was used (c = 4.2 J/g °C). How much heat energy was transferred?`, o: [n(Q) + ' J', ...uniq(n(Q), [m * Math.abs(d), Q / 1000, m * c * t1, Q * 2].map(n)).map(v => v + ' J')], x: `Q = mcΔT = ${m} × 4.2 × ${n(Math.abs(d))} = ${n(Q)} J.` };
  };

  /* ---------- fractional distillation of crude oil (C4.8, C4.9) ---------- */
  M.fraccol = r => {
    const F = [['refinery gases', 'bottled gas for heating and cooking'], ['gasoline', 'fuel for cars'], ['kerosene', 'fuel for aircraft'], ['diesel', 'fuel for some cars and trains'], ['fuel oil', 'fuel for ships and power stations'], ['bitumen', 'surfacing roads and roofs']];
    const x = 170, top = 30, bot = 300; let g = `<path d="M${x - 40} ${bot}V${top + 20}q40 -30 80 0V${bot}z" fill="#f1f5f9" stroke="${INK}" stroke-width="2"/>`;
    const ys = F.map((_, i) => top + 18 + i * (bot - top - 30) / 5);
    ys.forEach((y, i) => { g += `<path d="M${x + 40} ${y}h70" stroke="${INK}" stroke-width="6"/><path d="M${x + 40} ${y}h70" stroke="#fff" stroke-width="3"/>` + arrowHead(x + 122, y, 0, INK, 9); if (i > 0 && i < 6) g += `<path d="M${x - 40} ${y - 14}h80" stroke="#94a3b8" stroke-dasharray="4 3"/>`; });
    g += `<path d="M20 ${bot - 22}h${x - 60}" stroke="${INK}" stroke-width="7"/><path d="M20 ${bot - 22}h${x - 60}" stroke="#fde68a" stroke-width="4"/>` + T(22, bot - 32, 'crude oil vapour', { size: 11, a: 'start' }) + `<rect x="25" y="${bot - 12}" width="80" height="22" fill="#fca5a5" stroke="${INK}"/>` + T(65, bot + 3, 'heater', { size: 11 });
    const showT = r.f() < .5; if (showT) g += T(x - 46, top + 30, '25 °C', { size: 11, a: 'end' }) + T(x - 46, bot - 62, '350 °C', { size: 11, a: 'end' });
    const L = ['A', 'B', 'C', 'D', 'E', 'F']; ys.forEach((y, i) => { g += T(x + 136, y + 5, L[i], { size: 15, w: 700, a: 'start' }); });
    const svg = wrap(340, 320, g), title = 'Fractional distillation of crude oil', i = r.int(0, 5), q = r.int(0, 3);
    if (q === 0) return { title, spec: 'C4.9', kind: 'diagram', svg, q: `Which fraction is collected at ${L[i]}?`, o: [F[i][0], ...others(F[i][0], F.map(f => f[0]), r)], x: `From the top: refinery gases, gasoline, kerosene, diesel, fuel oil, bitumen. ${L[i]} is ${F[i][0]}.` };
    if (q === 1) return { title, spec: 'C4.9', kind: 'diagram', svg, q: `What is the fraction collected at ${L[i]} used for?`, o: [F[i][1], ...others(F[i][1], F.map(f => f[1]), r)], x: `${L[i]} is ${F[i][0]}: ${F[i][1]}.` };
    if (q === 2) return { title, spec: 'C4.8', kind: 'diagram', svg, q: 'Which fraction has the highest boiling point?', o: ['F', 'A', 'C', 'D'], x: 'The column is hottest at the bottom. Fractions with the biggest molecules and highest boiling points condense low down and leave at the bottom (F, bitumen).' };
    return { title, spec: 'C4.8', kind: 'diagram', svg, q: 'Why do different fractions leave the column at different heights?', o: ['They have different boiling points, and the column is cooler higher up', 'Heavier molecules float to the top', 'Each fraction is made by a different reaction', 'The column is hottest at the top'], x: 'Vapour rises and cools. Each fraction condenses where the temperature drops below its boiling point.' };
  };

  /* ---------- pH and universal indicator (C2.29, C2.30) — colour + text labels for greyscale/colour-blind safety ---------- */
  const UI = ['#dc2626', '#ef4444', '#f97316', '#fb923c', '#fbbf24', '#facc15', '#d9f99d', '#4ade80', '#22c55e', '#14b8a6', '#3b82f6', '#2563eb', '#4f46e5', '#6d28d9', '#7c3aed'];
  const UIN = ['red', 'red', 'orange-red', 'orange', 'yellow-orange', 'yellow', 'yellow-green', 'green', 'blue-green', 'teal', 'blue', 'dark blue', 'indigo', 'violet', 'purple'];
  const pHclass = p => p <= 3 ? 'strongly acidic' : p <= 6 ? 'weakly acidic' : p === 7 ? 'neutral' : p <= 10 ? 'weakly alkaline' : 'strongly alkaline';
  M.ph = r => {
    let g = T(59, 13, 'red', { size: 9, fill: '#444' }) + T(137, 13, 'orange / yellow', { size: 9, fill: '#444' }) + T(215, 13, 'green', { size: 9, fill: '#444' }) + T(293, 13, 'blue', { size: 9, fill: '#444' }) + T(371, 13, 'purple', { size: 9, fill: '#444' });
    for (let p = 0; p <= 14; p++) g += `<rect x="${20 + p * 26}" y="20" width="26" height="30" fill="${UI[p]}" stroke="${INK}" stroke-width=".8"/>` + T(33 + p * 26, 66, p, { size: 11 });
    g += T(20, 84, 'pH', { size: 11, a: 'start' });
    const sols = sh([1, 2, 4, 5, 7, 9, 10, 12, 13, 14, 3, 6, 8, 11], r).slice(0, 4).sort((a, b) => a - b), tubes = sh(sols, r), L = ['A', 'B', 'C', 'D'];
    tubes.forEach((p, i) => { const x = 60 + i * 85; g += `<path d="M${x - 14} 100v90a14 14 0 0 0 28 0v-90" fill="#fff" stroke="${INK}" stroke-width="1.6"/><path d="M${x - 12} 140v50a12 12 0 0 0 24 0v-50z" fill="${UI[p]}"/>` + T(x, 224, L[i], { size: 15, w: 700 }) + T(x, 240, UIN[p], { size: 10, fill: '#444' }); });
    const svg = wrap(430, 252, g), title = 'Universal indicator', want = r.pick(['strongly acidic', 'weakly acidic', 'neutral', 'weakly alkaline', 'strongly alkaline'].filter(c => tubes.some(p => pHclass(p) === c)));
    const ansI = tubes.findIndex(p => pHclass(p) === want), ans = L[ansI];
    if (r.int(0, 1)) return { title, spec: 'C2.29', kind: 'diagram', svg, q: `Universal indicator was added to four solutions. Which one is ${want}?`, o: [ans, ...L.filter(x => x !== ans)], x: `Match each colour to the chart: ${L[ansI]} (${UIN[tubes[ansI]]}) is about pH ${tubes[ansI]}, which is ${want} (strongly acidic 0–3, weakly acidic 4–6, neutral 7, weakly alkaline 8–10, strongly alkaline 11–14).` };
    const i = r.int(0, 3), p = tubes[i]; return { title, spec: 'C2.30', kind: 'diagram', svg, q: `What is the approximate pH of solution ${L[i]}?`, o: [String(p), ...uniq(p, [14 - p, p + 3, p - 3, 7].filter(v => v >= 0 && v <= 14 && Math.abs(v - p) > 1)).map(String)], x: `Match the colour of ${L[i]} (${UIN[p]}) to the chart: about pH ${p} (${pHclass(p)}).` };
  };

  /* ---------- atoms: protons, neutrons and electrons (C1.15, C1.16, P7.2, P7.3) ---------- */
  const ISO = [['H', 1, [1, 2, 3]], ['He', 2, [4, 3]], ['Li', 3, [7, 6]], ['Be', 4, [9]], ['B', 5, [11, 10]], ['C', 6, [12, 13, 14]], ['N', 7, [14, 15]], ['O', 8, [16, 18]], ['F', 9, [19]], ['Ne', 10, [20, 22]]];
  M.nucleus = r => {
    const [sym, Z, As] = r.pick(ISO), A = r.pick(As), N = A - Z, cx = 160, cy = 140;
    const nuc = sh([...Array(Z).fill('p'), ...Array(N).fill('n')], r); let g = '';
    const rr = 7.5, rot = r.f() * Math.PI, ox = (r.f() - .5) * rr, oy = (r.f() - .5) * rr, hex = []; for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const x = (i + j / 2) * 2 * rr + ox, y = j * Math.sqrt(3) * rr + oy; hex.push([x, y, Math.hypot(x, y) + r.f() * .5]); }
    hex.sort((a, b) => a[2] - b[2]); const pts = hex.slice(0, nuc.length).map(([x, y]) => [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);   // nucleons touch but never overlap
    const shells = config(Z); shells.forEach((c, k) => { const rad = 58 + k * 28; g += `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="none" stroke="#999"/>`; for (let i = 0; i < c; i++) { const a = i / c * 2 * Math.PI - Math.PI / 2; g += `<circle cx="${(cx + Math.cos(a) * rad).toFixed(1)}" cy="${(cy + Math.sin(a) * rad).toFixed(1)}" r="5" fill="#1e3a8a"/>` + T((cx + Math.cos(a) * rad).toFixed(1), (cy + Math.sin(a) * rad + 3.5).toFixed(1), '−', { size: 9, w: 700, fill: '#fff' }); } });
    nuc.forEach((t, i) => { const [x, y] = pts[i]; g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr}" fill="${t === 'p' ? '#ef4444' : '#d1d5db'}" stroke="${INK}"/>` + (t === 'p' ? T(x.toFixed(1), (y + 4).toFixed(1), '+', { size: 10, w: 700, fill: '#fff' }) : ''); });
    g += `<g transform="translate(300 60)"><circle r="7" fill="#ef4444" stroke="${INK}"/>${T(0, 4, '+', { size: 10, w: 700, fill: '#fff' })}${T(14, 4, 'proton', { size: 12, a: 'start' })}<circle cy="26" r="7" fill="#d1d5db" stroke="${INK}"/>${T(14, 30, 'neutron', { size: 12, a: 'start' })}<circle cy="52" r="5" fill="#1e3a8a"/>${T(14, 56, 'electron', { size: 12, a: 'start' })}</g>`;
    const svg = wrap(400, 280, g), title = 'Inside an atom', q = r.int(0, 3), ELEM = ELN[Z - 1];
    if (q === 0) return { title, spec: 'C1.16', kind: 'diagram', svg, q: 'What is the mass number of this atom?', o: [String(A), ...uniq(A, [Z, N, A + Z, Z + shells.length, A - 1, A + 1, 2 * A, A + 2, A + 3]).map(String)], x: `Mass number = protons + neutrons = ${Z} + ${N} = ${A}.` };
    if (q === 1) return { title, spec: 'C1.16', kind: 'diagram', svg, q: 'Which element is this?', o: [ELEM, ...others(ELEM, ISO.map(e => ELN[e[1] - 1]), r)], x: `${Z} proton${Z > 1 ? 's' : ''}: atomic number ${Z} is ${ELEM}. (The number of neutrons doesn't change the element.)` };
    if (q === 2) { const ans = `<span class="nuc"><sup>${A}</sup><sub>${Z}</sub>${sym}</span>`; return { title, spec: 'P7.2', kind: 'diagram', svg, q: 'Which symbol describes this atom?', o: [ans, `<span class="nuc"><sup>${Z}</sup><sub>${A}</sub>${sym}</span>`, `<span class="nuc"><sup>${N}</sup><sub>${Z}</sub>${sym}</span>`, `<span class="nuc"><sup>${A + Z}</sup><sub>${Z}</sub>${sym}</span>`, `<span class="nuc"><sup>${A}</sup><sub>${A - Z || Z + 1}</sub>${sym}</span>`, `<span class="nuc"><sup>${A + 1}</sup><sub>${Z}</sub>${sym}</span>`].filter((v, k, a) => a.indexOf(v) === k).slice(0, 4), x: `Mass number (top) = ${A}, atomic number (bottom) = ${Z}.` }; }
    const other = As.find(a => a !== A); if (!other) return { title, spec: 'C1.15', kind: 'diagram', svg, q: 'What is the overall charge of this atom?', o: ['0: equal numbers of protons and electrons', `+${Z}`, `−${Z}`, `+${A}`], x: `${Z} protons (+) and ${Z} electrons (−) cancel: the atom is neutral.` };
    return { title, spec: 'C1.16', kind: 'diagram', svg, q: `Another atom of ${ELEM} has mass number ${other}. How many neutrons does it have?`, o: [String(other - Z), ...uniq(other - Z, [other, N, Z, other + Z]).map(String)], x: `Isotopes have the same number of protons (${Z}) but different numbers of neutrons: ${other} − ${Z} = ${other - Z}.` };
  };
  /* ---------- the heart, front view (B2.65, B2.69). User 18 Nov 21:28: \"too mechanical, especially the valves\" →
     one rounded muscle outline, chambers as hollows in it (left ventricle wall thickest), flap valves with tendons,
     cup-shaped valves at the base of the arteries ---------- */
  M.heart = r => {
    const plain = r.f() < .5, BL = plain ? '#e5e7eb' : '#bfdbfe', RD = plain ? '#e5e7eb' : '#fecaca', WALL = plain ? '#f8f5f0' : '#f9d5d3';
    const tube = (d, c, w = 20) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 4}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
    const OUT = 'M98 84Q130 76 166 82H222Q270 76 306 84Q352 92 352 132V206Q350 292 280 342Q252 362 234 364Q200 362 152 332Q64 278 62 206V132Q62 92 98 84Z';
    const RA = 'M80 120Q80 98 106 98H126Q146 98 146 118V166Q144 186 124 186H102Q80 184 80 160Z', LA = 'M238 118Q238 98 260 98H300Q328 98 328 124V160Q326 182 302 182H260Q238 182 238 164Z';
    const RV = 'M84 212Q84 198 98 198H134Q152 196 154 176V84H178V196Q182 208 182 230V298Q150 308 118 284Q86 258 84 212Z', LV = 'M204 232Q204 212 203 200V84H229V176Q230 194 248 196H310Q326 196 324 216Q320 264 290 294Q260 322 206 322Z';
    let g = `<path d="${OUT}" fill="${WALL}" stroke="${INK}" stroke-width="2.2"/>` + tube('M406 132H300', RD, 16) + tube('M-6 142H100', BL) + tube('M-6 172H96', BL, 16) + tube('M406 160H300', RD, 16);
    g += tube('M216 100V48Q216 18 248 18H318Q350 18 350 50V74', RD, 22) + tube('M166 100V58Q166 40 146 40H-6', BL);   // arteries leave from the top
    g += `<path d="${RA}" fill="${BL}" stroke="${INK}" stroke-width="1.4"/><path d="${LA}" fill="${RD}" stroke="${INK}" stroke-width="1.4"/><path d="${RV}" fill="${BL}" stroke="${INK}" stroke-width="1.4"/><path d="${LV}" fill="${RD}" stroke="${INK}" stroke-width="1.4"/>`;
    g += `<rect x="157" y="70" width="18" height="24" fill="${BL}"/><rect x="206" y="70" width="20" height="24" fill="${RD}"/>`;   // open tops
    g += `<rect x="98" y="178" width="30" height="26" fill="${BL}"/><rect x="258" y="174" width="40" height="28" fill="${RD}"/>`;   // openings between atrium and ventricle
    g += `<path d="M96 184Q90 192 98 200M130 184Q136 192 128 200M256 180Q250 190 258 200M300 180Q306 190 298 200" fill="none" stroke="${INK}" stroke-width="1.4"/>`;
    const flap = (x1, y1, x2, y2, bend) => `<path d="M${x1} ${y1}Q${(x1 + x2) / 2 + bend} ${(y1 + y2) / 2} ${x2} ${y2}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M${x1} ${y1}Q${(x1 + x2) / 2 + bend} ${(y1 + y2) / 2} ${x2} ${y2}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
    g += flap(98, 196, 112, 226, -6) + flap(128, 196, 116, 226, 6) + flap(258, 194, 272, 224, -6) + flap(298, 194, 282, 224, 6);   // flap valves
    const cups = (x, w, y, c) => { const k = w / 2; let s = ''; for (let i = 0; i < 2; i++) s += `<path d="M${x + i * k} ${y}q${k / 2} ${k * 1.2} ${k} 0" fill="#fff" fill-opacity=".6" stroke="${INK}" stroke-width="2"/>`; return s; };
    g += cups(156, 20, 150, BL) + cups(205, 22, 150, RD);   // semilunar valves
    if (!plain) g += arrow(20, 142, 70, 142, '#1d4ed8', 2) + arrow(166, 136, 166, 96, '#1d4ed8', 2) + arrow(120, 40, 40, 40, '#1d4ed8', 2) + arrow(390, 132, 336, 132, '#b91c1c', 2) + arrow(216, 136, 216, 96, '#b91c1c', 2) + arrow(350, 40, 350, 70, '#b91c1c', 2);
    const parts = { ra: [112, 128], la: [296, 128], rv: [158, 266], lv: [240, 256], aorta: [286, 18], pa: [60, 40], vc: [40, 142], pv: [370, 160], septum: [194, 300], valve: [106, 212], semi: [162, 156] };
    const NAME = { ra: 'right atrium', la: 'left atrium', rv: 'right ventricle', lv: 'left ventricle', aorta: 'aorta', pa: 'pulmonary artery', vc: 'vena cava', pv: 'pulmonary vein', septum: 'septum', valve: 'valve', semi: 'valve' };
    const FN = { aorta: 'Carries oxygenated blood from the heart to the body', pa: 'Carries deoxygenated blood from the heart to the lungs', vc: 'Brings deoxygenated blood back from the body', pv: 'Brings oxygenated blood back from the lungs', valve: 'Stops blood flowing backwards', semi: 'Stops blood flowing backwards', septum: 'Keeps oxygenated and deoxygenated blood apart', lv: 'Pumps blood out to the whole body' };
    let keys = sh(Object.keys(parts), r).slice(0, 5); if (keys.includes('valve') && keys.includes('semi')) keys = keys.filter(k => k !== 'semi');
    const { g: lg, letter } = letterParts(parts, keys, 400, 14, 350, { lx: -40, rx: 440, mid: 196 });
    const svg = `<svg viewBox="-60 -4 520 374" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;background:#fff">${g + lg}</svg>`, title = 'The heart';
    if (plain && r.f() < .3) { const ox = keys.filter(k => ['la', 'lv', 'aorta', 'pv'].includes(k)), de = keys.filter(k => ['ra', 'rv', 'pa', 'vc', 'septum'].includes(k)); if (ox.length && de.length >= 3) { const k = r.pick(ox); return { title, spec: 'B2.65', kind: 'diagram', svg, q: 'Which of these labels a part that carries oxygenated blood?', o: [letter[k], ...others(letter[k], de.map(x => letter[x]), r)], x: `The left side of the heart (on the right of the picture, as you face the person) carries oxygenated blood from the lungs: ${letter[k]} is the ${NAME[k]}.` }; } }
    if (r.f() < .2) return { title, spec: 'B2.65', kind: 'diagram', svg, q: 'Why does the left ventricle have a thicker wall than the right ventricle?', o: ['It pumps blood all round the body, so it needs more force', 'It holds more blood', 'It carries deoxygenated blood', 'It pumps blood only to the lungs'], x: 'The left ventricle pumps blood to the whole body at high pressure; the right only pumps to the nearby lungs.' };
    const q = partQ(r, title, 'B2.65', svg, letter, keys, NAME, FN);
    if (q.q.startsWith('What is part') && q.o[0] === 'valve') q.o = ['valve', ...others('valve', ['septum', 'vena cava', 'aorta', 'atrium', 'tendon'], r)];
    return q;
  };

  /* ---------- the eye, side section (B2.91, B2.92) ---------- */
  M.eye = r => {
    const flip = r.int(0, 1), W = 420, cx = 225, cy = 150, R = 105, X = x => flip ? W - x : x;
    let g = `<circle cx="${X(cx)}" cy="${cy}" r="${R}" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M${X(cx - 72)} ${cy - 76}A${R - 7} ${R - 7} 0 1 ${flip ? 0 : 1} ${X(cx - 72)} ${cy + 76}" fill="none" stroke="#dc2626" stroke-width="3"/>`;   // sclera + retina
    g += `<path d="M${X(cx - 92)} ${cy - 50}Q${X(cx - 140)} ${cy} ${X(cx - 92)} ${cy + 50}" fill="#e0f2fe" stroke="${INK}" stroke-width="2"/>`;   // cornea
    g += `<path d="M${X(cx - 98)} ${cy - 46}L${X(cx - 98)} ${cy - 15}M${X(cx - 98)} ${cy + 15}L${X(cx - 98)} ${cy + 46}" stroke="#7c3aed" stroke-width="6"/>`;   // iris
    g += `<ellipse cx="${X(cx - 75)}" cy="${cy}" rx="15" ry="38" fill="#fef9c3" stroke="${INK}" stroke-width="2"/>`;   // lens
    g += `<path d="M${X(cx - 75)} ${cy - 38}L${X(cx - 72)} ${cy - 68}M${X(cx - 75)} ${cy + 38}L${X(cx - 72)} ${cy + 68}" stroke="#555" stroke-width="1.4" stroke-dasharray="2 2"/>`;   // suspensory ligaments
    g += `<ellipse cx="${X(cx - 70)}" cy="${cy - 76}" rx="9" ry="7" fill="#fca5a5" stroke="${INK}"/><ellipse cx="${X(cx - 70)}" cy="${cy + 76}" rx="9" ry="7" fill="#fca5a5" stroke="${INK}"/>`;   // ciliary muscle
    g += `<path d="M${X(cx + 98)} ${cy - 12}L${X(cx + 175)} ${cy - 16}L${X(cx + 175)} ${cy + 16}L${X(cx + 98)} ${cy + 12}" fill="#fde68a" stroke="${INK}" stroke-width="1.6"/>`;   // optic nerve
    g += `<path d="M${X(cx + 101)} ${cy - 30}q-6 6 0 10" fill="none" stroke="${INK}"/>`;
    const parts = { cornea: [X(cx - 128), cy - 8], iris: [X(cx - 98), cy - 30], pupil: [X(cx - 104), cy + 4], lens: [X(cx - 75), cy + 18], retina: [X(cx + 50), cy - 82], optic: [X(cx + 150), cy + 6], ciliary: [X(cx - 70), cy + 76], ligament: [X(cx - 73), cy - 56], sclera: [X(cx + 70), cy + 77] };
    const NAME = { cornea: 'cornea', iris: 'iris', pupil: 'pupil', lens: 'lens', retina: 'retina', optic: 'optic nerve', ciliary: 'ciliary muscle', ligament: 'suspensory ligaments', sclera: 'sclera' };
    const FN = { cornea: 'Refracts light entering the eye', iris: 'Controls the size of the pupil', pupil: 'Lets light into the eye', lens: 'Focuses light onto the retina', retina: 'Contains light-sensitive receptor cells', optic: 'Carries impulses from the retina to the brain', ciliary: 'Contracts or relaxes to change the shape of the lens', sclera: 'Tough outer coat that protects the eye' };
    const keys = sh(Object.keys(parts), r).slice(0, 5), { g: lg, letter } = letterParts(parts, keys, W, 30, 270, { lx: -30, rx: W + 30 });
    const svg = `<svg viewBox="-50 0 ${W + 100} 300" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;background:#fff">${g + lg}</svg>`, title = 'The eye';
    if (r.f() < .2) { const bright = r.int(0, 1); return { title, spec: 'B2.92', kind: 'diagram', svg, q: `What happens to the pupil when the eye moves into ${bright ? 'bright' : 'dim'} light?`, o: [bright ? 'It gets smaller: the circular muscles of the iris contract' : 'It gets bigger: the radial muscles of the iris contract', bright ? 'It gets bigger: more light is needed' : 'It gets smaller: less light is needed', 'It stays the same: the lens adjusts instead', 'The retina moves closer to the lens'], x: bright ? 'In bright light the iris makes the pupil smaller to protect the retina.' : 'In dim light the iris makes the pupil bigger to let more light in.' }; }
    return partQ(r, title, 'B2.91', svg, letter, keys, NAME, FN);
  };

  /* ---------- leaf cross-section (B2.21, B2.70). User 18 Nov 21:28: labels pointed at odd places → every label point is
     taken from a cell that was actually drawn (air space = the gap above the stoma, kept clear) ---------- */
  M.leaf = r => {
    const W = 420, x0 = 20, x1 = 400; let g = '';
    const vb = r.pick([110, 210, 300]), st = r.pick([80, 160, 250, 340].filter(v => Math.abs(v - vb) > 60)), Y = { cut: 18, up: 23, pal: 46, sp: 112, lo: 196, end: 212 };
    g += `<rect x="${x0}" y="${Y.cut}" width="${x1 - x0}" height="${Y.up - Y.cut}" fill="#ecfccb" stroke="${INK}" stroke-width=".8"/>`;   // waxy cuticle
    const upCells = []; for (let x = x0; x < x1;) { const w = Math.min(x1 - x, r.int(22, 32)); upCells.push([x, w]); g += `<rect x="${x}" y="${Y.up}" width="${w}" height="${Y.pal - Y.up}" fill="#fff" stroke="${INK}"/>`; x += w; }   // upper epidermis: clear cells
    const pal = []; for (let x = x0 + 1; x < x1 - 10; x += 19) { const h = r.int(56, 62); pal.push([x + 8.5, Y.pal + 2 + h / 2]); g += `<rect x="${x}" y="${Y.pal + 2}" width="17" height="${h}" rx="7" fill="#dcfce7" stroke="${INK}"/>`; for (let k = 0; k < 6; k++) g += `<ellipse cx="${x + (k % 2 ? 13 : 4.5)}" cy="${Y.pal + 10 + Math.floor(k / 2) * 18 + (k % 2) * 8}" rx="2.6" ry="3.6" fill="#16a34a"/>`; }   // palisade: tall, packed with chloroplasts
    const vy = 140, vr = 26, chamber = [st, Y.lo - 18];
    const cells = []; for (let t = 0; t < 3000 && cells.length < 70; t++) { const rx = r.int(10, 14), ry = r.int(7, 10), c = [x0 + rx + 2 + r.f() * (x1 - x0 - 2 * rx - 4), Y.sp + ry + 2 + r.f() * (Y.lo - Y.sp - 2 * ry - 4)];
      if (Math.hypot(c[0] - vb, c[1] - vy) < vr + rx + 4) continue; if (Math.abs(c[0] - st) < 24 && c[1] > Y.lo - 34) continue;
      if (cells.every(([x, y, a, b]) => Math.hypot((x - c[0]) / (a + rx + 1), (y - c[1]) / (b + ry + 1)) > 1)) cells.push([...c, rx, ry]); }
    cells.forEach(([x, y, a, b]) => { g += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${a}" ry="${b}" fill="#f0fdf4" stroke="${INK}"/><ellipse cx="${(x - a / 3).toFixed(1)}" cy="${y.toFixed(1)}" rx="2.2" ry="3" fill="#16a34a"/><ellipse cx="${(x + a / 3).toFixed(1)}" cy="${(y + 1).toFixed(1)}" rx="2.2" ry="3" fill="#16a34a"/>`; });   // spongy: loose, with air spaces
    g += `<circle cx="${vb}" cy="${vy}" r="${vr}" fill="#fefce8" stroke="${INK}" stroke-width="1.8"/>`;   // vein (vascular bundle)
    const xy = [[-11, -10], [0, -13], [11, -10], [-5, -1], [6, -1]]; xy.forEach(([dx, dy]) => { g += `<circle cx="${vb + dx}" cy="${vy + dy}" r="5" fill="#fff" stroke="${INK}" stroke-width="2"/>`; });   // xylem: wide, thick-walled
    const ph = [[-10, 12], [-3, 14], [4, 14], [11, 11], [0, 7]]; ph.forEach(([dx, dy]) => { g += `<circle cx="${vb + dx}" cy="${vy + dy}" r="3.2" fill="#fde68a" stroke="${INK}" stroke-width=".8"/>`; });   // phloem: small
    const loCells = []; for (let x = x0; x < x1;) { let w = Math.min(x1 - x, r.int(22, 32)); if (x < st - 14 && x + w > st - 14) w = st - 14 - x; if (x >= st - 14 && x < st + 14) { x = st + 14; continue; } loCells.push([x, w]); g += `<rect x="${x}" y="${Y.lo}" width="${w}" height="${Y.end - Y.lo}" fill="#fff" stroke="${INK}"/>`; x += w; }   // lower epidermis with a gap for the stoma
    [-1, 1].forEach(s => { const cx = st + s * 8.5, top = Y.lo - 3, bot = Y.end + 3; g += `<path d="M${cx - s * 6} ${top + 3}Q${cx} ${top - 2} ${cx + s * 6} ${top + 4}Q${cx + s * 7} ${(top + bot) / 2} ${cx + s * 6} ${bot - 4}Q${cx} ${bot + 2} ${cx - s * 6} ${bot - 3}Q${cx - s * 3} ${(top + bot) / 2} ${cx - s * 6} ${top + 3}Z" fill="#bbf7d0" stroke="${INK}" stroke-width="1.3"/><path d="M${cx - s * 6} ${top + 4}Q${cx - s * 3.4} ${(top + bot) / 2} ${cx - s * 6} ${bot - 4}" fill="none" stroke="${INK}" stroke-width="2.6"/><circle cx="${cx + s * 1.5}" cy="${top + 7}" r="1.8" fill="#16a34a"/><circle cx="${cx + s * 2}" cy="${bot - 7}" r="1.8" fill="#16a34a"/>`; });   // guard cells, thick inner walls, round the stoma
    g += `<rect x="${x0}" y="${Y.end}" width="${x1 - x0}" height="3" fill="#ecfccb" stroke="${INK}" stroke-width=".6"/>`;
    const far = (list, avoid) => list.reduce((b, c) => Math.abs(c[0] + c[1] / 2 - avoid) > Math.abs(b[0] + b[1] / 2 - avoid) ? c : b), uc = r.pick(upCells.slice(2, -2)), lc = far(loCells, st), pc = r.pick(pal.slice(3, -3));
    const sp = cells.filter(c => Math.abs(c[0] - vb) > 60 && Math.abs(c[0] - st) > 40).sort((a, b) => b[2] * b[3] - a[2] * a[3])[0] || cells[0];
    const parts = { cuticle: [x0 + (vb > 200 ? 90 : 300), (Y.cut + Y.up) / 2], upper: [uc[0] + uc[1] / 2, (Y.up + Y.pal) / 2], palisade: pc, spongy: [sp[0], sp[1]], air: chamber, xylem: [vb, vy - 13], phloem: [vb + 4, vy + 14], guard: [st + 10, Y.lo + 4], stoma: [st, (Y.lo + Y.end) / 2], lower: [lc[0] + lc[1] / 2, (Y.lo + Y.end) / 2] };
    const NAME = { cuticle: 'waxy cuticle', upper: 'upper epidermis', palisade: 'palisade mesophyll', spongy: 'spongy mesophyll', air: 'air space', xylem: 'xylem', phloem: 'phloem', guard: 'guard cell', stoma: 'stoma', lower: 'lower epidermis' };
    const FN = { cuticle: 'Reduces water loss', upper: 'Thin and transparent, so light passes through', palisade: 'Packed with chloroplasts for photosynthesis', spongy: 'Has air spaces for gases to diffuse through', air: 'Lets gases diffuse to and from the cells', xylem: 'Carries water and mineral ions to the leaf', phloem: 'Carries sucrose and amino acids away from the leaf', guard: 'Opens and closes the stoma', stoma: 'Lets carbon dioxide in and oxygen and water vapour out' };
    let keys = sh(Object.keys(parts), r).slice(0, 5); if (keys.includes('guard') && keys.includes('stoma')) keys = keys.filter(k => k !== (r.int(0, 1) ? 'guard' : 'stoma')).concat(sh(Object.keys(parts).filter(k => !keys.includes(k) && k !== 'guard' && k !== 'stoma'), r).slice(0, 1));
    const { g: lg, letter } = letterParts(parts, keys, W, 8, 222, { lx: -30, rx: W + 30 });
    const svg = `<svg viewBox="-50 4 ${W + 100} 226" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;background:#fff">${g + lg}</svg>`;
    return partQ(r, 'Leaf cross-section', 'B2.21', svg, letter, keys, NAME, FN);
  };

  /* ---------- insect- and wind-pollinated flowers (B3.3) ---------- */
  M.flower = r => {
    const wind = r.f() < .35, W = 400, cx = 200; let g = '';
    g += `<path d="M${cx - 5} 300V210h10V300z" fill="#86efac" stroke="${INK}"/><path d="M${cx - 34} 214q34 -24 68 0q-34 10 -68 0z" fill="#bbf7d0" stroke="${INK}"/>`;   // stalk, receptacle
    g += `<path d="M${cx - 30} 212q-40 -6 -52 -30q30 6 50 24zM${cx + 30} 212q40 -6 52 -30q-30 6 -50 24z" fill="#4ade80" stroke="${INK}"/>`;   // sepals
    if (!wind) g += `<path d="M${cx - 26} 206q-80 -30 -96 -120q60 30 92 110zM${cx + 26} 206q80 -30 96 -120q-60 30 -92 110z" fill="${r.pick(['#f9a8d4', '#fde047', '#c4b5fd', '#fdba74'])}" stroke="${INK}" stroke-width="1.6"/>`;   // big petals
    else g += `<path d="M${cx - 22} 206q-20 -14 -24 -40q14 10 22 38zM${cx + 22} 206q20 -14 24 -40q-14 10 -22 38z" fill="#d6d3d1" stroke="${INK}"/>`;   // small dull petals
    g += `<path d="M${cx - 20} 208q-4 -40 20 -44q24 4 20 44z" fill="#fef3c7" stroke="${INK}" stroke-width="1.6"/><circle cx="${cx - 5}" cy="192" r="4" fill="#fff" stroke="${INK}"/><circle cx="${cx + 6}" cy="186" r="4" fill="#fff" stroke="${INK}"/>`;   // ovary + ovules
    g += `<path d="M${cx} 164V${wind ? 40 : 96}" stroke="${INK}" stroke-width="5"/><path d="M${cx} 164V${wind ? 40 : 96}" stroke="#fde68a" stroke-width="2.5"/>`;   // style
    if (wind) { for (let k = -3; k <= 3; k++) g += `<path d="M${cx} ${48 + Math.abs(k) * 4}l${k * 9} -22" stroke="${INK}" stroke-width="1.4"/>`; }   // feathery stigma outside
    else g += `<ellipse cx="${cx}" cy="94" rx="12" ry="6" fill="#fde68a" stroke="${INK}"/>`;   // sticky stigma
    const ns = r.int(2, 3); for (let i = 0; i < ns; i++) [-1, 1].forEach(s => { const bx = cx + s * (16 + i * 9), tx = cx + s * (wind ? 100 + i * 22 : 44 + i * 16), ty = wind ? 240 + i * 14 : 120 - i * 6;
      g += `<path d="M${bx} 206Q${(bx + tx) / 2 + s * 10} ${wind ? 210 : 160} ${tx} ${ty}" fill="none" stroke="${INK}" stroke-width="1.6"/><ellipse cx="${tx}" cy="${ty + (wind ? 10 : -6)}" rx="6" ry="10" fill="#facc15" stroke="${INK}"/>`; });   // stamens: filament + anther (hanging outside if wind)
    if (!wind) g += `<path d="M${cx - 12} 214q12 8 24 0" stroke="#16a34a" stroke-width="4" fill="none"/>`;   // nectary
    const ax = cx + (wind ? 100 : 44), ay = wind ? 250 : 114;
    const parts = { petal: [cx + (wind ? 40 : 100), wind ? 178 : 140], sepal: [cx - 70, 190], stigma: [cx + (wind ? 18 : 10), wind ? 34 : 92], style: [cx, wind ? 110 : 132], ovary: [cx + 14, 200], anther: [ax, ay], filament: [cx - (wind ? 70 : 34), wind ? 222 : 160], ovule: [cx - 5, 192] };
    if (!wind) parts.nectary = [cx + 10, 216];
    const NAME = { petal: 'petal', sepal: 'sepal', stigma: 'stigma', style: 'style', ovary: 'ovary', anther: 'anther', filament: 'filament', ovule: 'ovule', nectary: 'nectary' };
    const FN = { petal: wind ? 'Small and dull: no need to attract insects' : 'Large and brightly coloured to attract insects', sepal: 'Protected the flower when it was a bud', stigma: wind ? 'Feathery, hanging outside to catch pollen from the air' : 'Sticky surface where pollen lands', anther: 'Makes pollen', ovary: 'Contains the ovules', ovule: 'Contains the female gamete; becomes a seed', nectary: 'Makes sugary nectar to attract insects', filament: 'Holds up the anther' };
    const keys = sh(Object.keys(parts), r).slice(0, 5), { g: lg, letter } = letterParts(parts, keys, W, 30, 290, { lx: -30, rx: W + 30 });
    const svg = `<svg viewBox="-50 10 ${W + 100} 300" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;background:#fff">${g + lg}</svg>`, title = wind ? 'Wind-pollinated flower' : 'Insect-pollinated flower';
    if (r.f() < .3) return { title: 'Flower', spec: 'B3.3', kind: 'diagram', svg, q: 'Is this flower pollinated by insects or by the wind?', o: wind ? ['Wind: anthers and feathery stigma hang outside, small dull petals', 'Insects: it has petals', 'Insects: the stigma is inside the flower', 'Wind: it has a nectary'] : ['Insects: large coloured petals, nectary, stigma and anthers inside', 'Wind: the anthers are inside the flower', 'Wind: it has a style', 'Insects: the anthers hang outside'], x: wind ? 'Wind-pollinated flowers have exposed anthers and big feathery stigmas, and don\'t need bright petals or nectar.' : 'Insect-pollinated flowers attract insects with bright petals, scent and nectar; anthers and stigma are inside where insects brush past.' };
    return partQ(r, title, 'B3.3', svg, letter, keys, NAME, FN);
  };

  /* ---------- the thorax (B2.46, B2.47) ---------- */
  M.thorax = r => {
    const W = 400, cx = 200; let g = '';
    g += `<path d="M60 70q-30 80 -10 190h300q20 -110 -10 -190" fill="none" stroke="#aaa" stroke-width="2"/>`;   // chest outline
    for (let k = 0; k < 5; k++) { const y = 92 + k * 32; g += `<path d="M58 ${y}q20 -12 50 -6M342 ${y}q-20 -12 -50 -6" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M58 ${y}q20 -12 50 -6M342 ${y}q-20 -12 -50 -6" stroke="#f5f5f4" stroke-width="4" fill="none" stroke-linecap="round"/>`; if (k < 4) g += `<path d="M60 ${y + 16}l40 -4M340 ${y + 16}l-40 -4" stroke="#dc2626" stroke-width="2" stroke-dasharray="3 2"/>`; }   // ribs + intercostal muscles
    g += `<path d="M${cx - 10} 20V100h20V20z" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`; for (let y = 28; y < 100; y += 9) g += `<path d="M${cx - 10} ${y}h20" stroke="#999"/>`;   // trachea with rings
    g += `<path d="M120 90q-30 60 -24 150q40 10 84 -10q10 -70 -6 -130q-30 -20 -54 -10zM280 90q30 60 24 150q-40 10 -84 -10q-10 -70 6 -130q30 -20 54 -10z" fill="#fecdd3" stroke="${INK}" stroke-width="1.6"/>`;   // lungs
    g += `<path d="M118 86q-34 62 -26 160q44 12 92 -10q10 -74 -6 -136q-34 -24 -60 -14z" fill="none" stroke="#7c3aed" stroke-width="1.4" stroke-dasharray="5 3"/>`;   // pleural membrane
    g += `<path d="M${cx} 100l-34 30M${cx} 100l34 30" stroke="${INK}" stroke-width="8"/><path d="M${cx} 100l-34 30M${cx} 100l34 30" stroke="#fff" stroke-width="5"/>`;   // bronchi
    [[cx - 34, 130, -1], [cx + 34, 130, 1]].forEach(([x, y, s]) => { g += `<path d="M${x} ${y}l${s * 18} 30M${x} ${y}l${s * 4} 40M${x + s * 18} ${y + 30}l${s * 14} 18M${x + s * 18} ${y + 30}l${s * 2} 26" stroke="${INK}" stroke-width="2"/>`; [[x + s * 32, y + 48], [x + s * 20, y + 56], [x + s * 4, y + 40]].forEach(([ax, ay]) => { g += `<circle cx="${ax}" cy="${ay + 4}" r="5" fill="#fda4af" stroke="${INK}"/>`; }); });   // bronchioles + alveoli
    g += `<path d="M50 262q150 -70 300 0" fill="none" stroke="#b45309" stroke-width="6"/>`;   // diaphragm
    const parts = { trachea: [cx + 10, 50], bronchus: [cx + 22, 116], bronchiole: [cx - 52, 160], alveoli: [cx + 66, 182], rib: [330, 156], intercostal: [72, 140], diaphragm: [cx + 90, 236], pleura: [96, 200], lung: [280, 210] };
    const NAME = { trachea: 'trachea', bronchus: 'bronchus', bronchiole: 'bronchiole', alveoli: 'alveoli', rib: 'rib', intercostal: 'intercostal muscles', diaphragm: 'diaphragm', pleura: 'pleural membranes', lung: 'lung' };
    const FN = { trachea: 'Carries air down to the bronchi', alveoli: 'Where gas exchange happens', intercostal: 'Move the ribs up and out when breathing in', diaphragm: 'Contracts and flattens to help you breathe in', pleura: 'Reduce friction as the lungs move', rib: 'Protects the lungs and heart' };
    const keys = sh(Object.keys(parts), r).slice(0, 5), { g: lg, letter } = letterParts(parts, keys, W, 20, 270, { lx: -30, rx: W + 30 });
    const svg = `<svg viewBox="-50 10 ${W + 100} 270" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;background:#fff">${g + lg}</svg>`, title = 'The thorax';
    if (r.f() < .25) { const inn = r.int(0, 1); return { title, spec: 'B2.47', kind: 'diagram', svg, q: `What does the diaphragm do when you breathe ${inn ? 'in' : 'out'}?`, o: inn ? ['Contracts and flattens', 'Relaxes and moves up into a dome', 'Stays still: only the ribs move', 'Contracts and moves up'] : ['Relaxes and moves up into a dome', 'Contracts and flattens', 'Pushes the ribs up and out', 'Stays still: only the ribs move'], x: inn ? 'Breathing in: diaphragm contracts and flattens, external intercostals pull the ribs up and out, the volume of the thorax increases and pressure falls, so air rushes in.' : 'Breathing out: diaphragm relaxes and domes up, ribs move down and in, volume falls and pressure rises, so air is pushed out.' }; }
    return partQ(r, title, 'B2.46', svg, letter, keys, NAME, FN);
  };

  /* ---------- the alimentary canal (B2.27, B2.30). User 18 Nov 21:28: show the oesophagus clearly leading into the stomach,
     and the two intestines' relative sizes and character: a long, narrow, tightly coiled small intestine framed by a
     wide, pouched large intestine ---------- */
  M.gut = r => {
    const W = 360, tube = (d, c, w, cap = 'round') => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 3}" stroke-linecap="${cap}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="round"/>`;
    let g = `<path d="M180 14Q150 14 148 44Q146 70 166 78Q174 82 180 82Q186 82 194 78Q214 70 212 44Q210 14 180 14Z" fill="#fff" stroke="#aaa" stroke-width="1.5"/><path d="M168 62Q180 68 192 62" fill="none" stroke="${INK}" stroke-width="2"/>`;   // head and mouth
    g += `<g transform="translate(-14 0)"><path d="M84 150Q130 128 190 140Q200 160 192 182Q166 214 112 214Q74 208 74 178Q74 158 84 150Z" fill="#c2884d" fill-opacity=".75" stroke="${INK}" stroke-width="1.6"/><ellipse cx="160" cy="210" rx="9" ry="7" fill="#4d7c0f" stroke="${INK}"/></g>`;   // liver + gall bladder
    g += tube('M180 65Q180 98 186 128Q192 152 210 172', '#fde2e4', 9, 'butt');   // oesophagus, down into the top of the stomach
    const STOM = 'M198 166Q214 150 246 152Q288 158 292 196Q294 236 262 254Q234 268 210 258Q196 252 194 240Q208 238 220 232Q246 220 244 198Q242 180 222 178Q206 178 198 166Z';
    const cid = 'stc' + r.int(0, 1e9); g += `<clipPath id="${cid}"><path d="${STOM}"/></clipPath><path d="${STOM}" fill="#fecaca"/><g clip-path="url(#${cid})" fill="none" stroke="#f87171" stroke-width="1.1" opacity=".75"><path d="M222 166Q262 160 278 190M236 178Q266 182 270 214M252 200Q262 220 250 238"/></g><path d="${STOM}" fill="none" stroke="${INK}" stroke-width="1.8"/>`;   // stomach with folds (kept inside)
    let pan = 'M192 272'; for (let k = 0; k < 7; k++) pan += `q5 -7 10 0`; pan += 'q8 4 0 10'; for (let k = 0; k < 7; k++) pan += `q-5 6 -10 0`; pan += 'q-8 -4 0 -10z';
    g += `<path d="${pan}" fill="#c4b5fd" stroke="${INK}" stroke-width="1.3"/>`;   // pancreas: lobed gland tucked into duodenum curve
    g += `<path d="M138 216Q150 244 172 256Q184 262 190 272" fill="none" stroke="${INK}" stroke-width="4.4"/><path d="M138 216Q150 244 172 256Q184 262 190 272" fill="none" stroke="#65a30d" stroke-width="2"/>`;   // bile duct from the gall bladder to the small intestine
    let si = 'M204 256Q186 266 186 282Q186 298 210 300Q240 302 248 318Q254 330 252 338', y = 338, x = 252, dir = -1; const rows = 7, sp = 13;
    for (let i = 0; i < rows; i++) { const xe = dir < 0 ? 128 : 252; si += `Q190 ${y + (i % 2 ? 4 : -4)} ${xe} ${y}`; if (i < rows - 1) si += `Q${xe + dir * 10} ${y + sp / 2} ${xe} ${y + sp}`; y += sp; dir = -dir; }
    si += 'Q112 416 108 432';
    g += tube(si, '#fde68a', 6.5);   // small intestine: drawn before transverse colon so duodenum passes behind it
    const LARGE = 'M100 432V306Q100 292 114 292H266Q280 292 280 306V404Q280 426 258 426H212Q194 426 194 444V470';
    g += '<g transform="translate(0 20)">' + tube(LARGE, '#f9a8d4', 24, 'butt') + `<path d="${LARGE}" fill="none" stroke="${INK}" stroke-width="24" stroke-dasharray="1.6 11" opacity=".55"/>`;   // wide, with pouches
    g += `<path d="M100 432Q100 448 90 452Q84 456 86 466" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M100 432Q100 448 90 452Q84 456 86 466" fill="none" stroke="#f9a8d4" stroke-width="5" stroke-linecap="round"/>`;   // appendix
    g += `<path d="M188 470H200" stroke="${INK}" stroke-width="3"/></g>`;
    const parts = { mouth: [180, 64], oesophagus: [184, 116], stomach: [272, 212], liver: [92, 176], gall: [146, 218], pancreas: [246, 276], small: [154, 377], large: [280, 380], rectum: [194, 476] };
    const NAME = { mouth: 'mouth', oesophagus: 'oesophagus', stomach: 'stomach', liver: 'liver', gall: 'gall bladder', pancreas: 'pancreas', small: 'small intestine', large: 'large intestine', rectum: 'rectum' };
    const FN = { oesophagus: 'Moves food to the stomach by peristalsis', stomach: 'Digests protein using protease in acid conditions', liver: 'Makes bile', gall: 'Stores bile', pancreas: 'Makes digestive enzymes (amylase, protease, lipase)', small: 'Absorbs digested food into the blood', large: 'Absorbs water from undigested food', rectum: 'Stores faeces' };
    const keys = sh(Object.keys(parts), r).slice(0, 5), { g: lg, letter } = letterParts(parts, keys, W, 30, 490, { lx: -30, rx: W + 30, mid: 182 });
    const svg = `<svg viewBox="-50 6 ${W + 100} 500" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;background:#fff">${g + lg}</svg>`, title = 'The alimentary canal';
    if (r.f() < .2) return { title, spec: 'B2.27', kind: 'diagram', svg, q: 'Why is the small intestine so long?', o: ['To give a large surface area for absorbing digested food', 'To store faeces until they leave the body', 'To absorb most of the water', 'So that bile can be made along it'], x: 'It is several metres long, coiled up, and lined with villi: a huge surface area for absorbing digested food into the blood. The wider, shorter large intestine mainly absorbs water.' };
    return partQ(r, title, 'B2.27', svg, letter, keys, NAME, FN);
  };

  /* ---------- reflex arc (B2.90). User 18 Nov 21:43: \"a bit amateur\" → a real arm and hand by a candle, the spinal cord
     in cross-section (white matter, butterfly of grey matter), the sensory cell body in its ganglion outside the cord,
     the relay neurone inside the grey matter, the motor neurone back to the biceps ---------- */
  M.reflex = r => {
    const W = 440, SK = '#fde2d0', tube = (d, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 3}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${SK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    let g = `<path d="M8 244h22v-30h-22z" fill="#fef3c7" stroke="${INK}"/><path d="M19 214v-6" stroke="${INK}" stroke-width="1.5"/><path d="M19 186q-10 12 -4 20q4 4 8 0q6 -8 -4 -20z" fill="#fb923c" stroke="#c2410c"/><path d="M19 194q-4 6 0 11q3 -5 0 -11z" fill="#fde047"/>`;   // candle
    g += `<path d="M56 186q-8 -10 2 -13q9 1 12 12" fill="${SK}" stroke="${INK}" stroke-width="1.3"/>`;   // thumb
    g += `<path d="M30 196Q32 186 46 184L70 183Q78 182 86 184L168 180L250 128Q262 120 272 130Q278 142 270 152L190 210Q178 216 166 214L88 212Q78 214 70 211L48 208Q32 206 30 196Z" fill="${SK}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M36 194H62M38 201H60" stroke="#c4a484" stroke-width=".8"/><path d="M168 182Q160 198 166 212" fill="none" stroke="#c4a484" stroke-width=".8"/>`;   // arm and hand
    g += `<ellipse cx="216" cy="168" rx="28" ry="10" transform="rotate(-34 216 168)" fill="#fca5a5" stroke="${INK}" stroke-width="1.2"/><path d="M194 180q22 -6 44 -24" fill="none" stroke="#ef4444" stroke-width=".7"/>`;   // biceps
    const cx = 352, cy = 118;
    g += `<ellipse cx="${cx}" cy="${cy}" rx="64" ry="52" fill="#f8fafc" stroke="${INK}" stroke-width="2"/>`;   // white matter
    g += `<path d="M352 98C338 76 316 76 316 92C316 106 334 110 342 118C334 126 316 132 316 146C318 162 340 158 352 140C364 158 386 162 388 146C388 132 370 126 362 118C370 110 388 106 388 92C388 76 366 76 352 98Z" fill="#d6d3d1" stroke="#78716c" stroke-width="1.2"/><circle cx="${cx}" cy="${cy}" r="3" fill="#fff" stroke="#78716c"/>`;   // grey matter + central canal
    g += `<ellipse cx="286" cy="84" rx="14" ry="9" transform="rotate(-20 286 84)" fill="#e0e7ff" stroke="${INK}"/>`;   // dorsal root ganglion
    const nerve = (d, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`;
    g += nerve('M34 196L88 192L170 188L250 138Q262 126 266 118Q272 100 279 90', '#2563eb') + nerve('M294 80Q308 76 320 90', '#2563eb') + `<circle cx="286" cy="84" r="5" fill="#93c5fd" stroke="${INK}"/>`;   // sensory neurone, cell body in the ganglion
    g += `<circle cx="34" cy="196" r="3.6" fill="#2563eb" stroke="#fff"/>`;   // receptor in the fingertip skin
    g += nerve('M326 94L334 116', '#16a34a') + nerve('M338 124L334 140', '#16a34a') + `<circle cx="336" cy="120" r="4.5" fill="#86efac" stroke="${INK}"/>`;   // relay neurone in the grey matter
    g += `<circle cx="336" cy="148" r="6" fill="#fca5a5" stroke="${INK}"/>` + nerve('M331 152Q300 170 268 154L240 154', '#b91c1c') + `<path d="M240 154l-4 -6M240 154l-7 0M240 154l-4 6" stroke="#b91c1c" stroke-width="1.6" stroke-linecap="round"/>`;   // motor neurone to the biceps
    g += `<circle cx="323" cy="92" r="1.6" fill="${INK}"/><circle cx="335" cy="144" r="1.6" fill="${INK}"/>`;   // synapses (gaps)
    g += arrow(110, 182, 140, 180, '#2563eb', 1.6) + arrow(310, 164, 290, 162, '#b91c1c', 1.6) + T(cx, cy + 70, 'spinal cord (cross-section)', { size: 10, fill: '#555' }) + T(19, 256, 'heat', { size: 10, fill: '#c2410c' });
    const parts = { receptor: [34, 196], sensory: [130, 190], relay: [336, 120], motor: [300, 166], effector: [208, 172], cord: [404, 118], synapse: [323, 92] };
    const NAME = { receptor: 'receptor', sensory: 'sensory neurone', relay: 'relay neurone', motor: 'motor neurone', effector: 'effector (muscle)', cord: 'spinal cord', synapse: 'synapse' };
    const FN = { receptor: 'Detects the stimulus (heat)', sensory: 'Carries impulses from the receptor to the spinal cord', relay: 'Passes impulses from the sensory to the motor neurone', motor: 'Carries impulses to the effector', effector: 'Contracts to pull the hand away', synapse: 'Gap where a chemical carries the signal to the next neurone' };
    const keys = sh(Object.keys(parts), r).slice(0, 5), { g: lg, letter } = letterParts(parts, keys, W, 30, 250, { lx: -30, rx: W + 30, mid: 260 });
    const svg = `<svg viewBox="-50 40 ${W + 100} 226" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;background:#fff">${g + lg}</svg>`, title = 'Reflex arc';
    if (r.f() < .3) { const ans = 'receptor → sensory neurone → relay neurone → motor neurone → effector'; return { title, spec: 'B2.90', kind: 'diagram', svg, q: 'In what order does the impulse travel?', o: [ans, 'receptor → motor neurone → relay neurone → sensory neurone → effector', 'effector → motor neurone → relay neurone → sensory neurone → receptor', 'receptor → relay neurone → sensory neurone → motor neurone → effector'], x: 'Stimulus → receptor → sensory neurone → relay neurone (spinal cord) → motor neurone → effector → response. The brain isn\'t needed, so it\'s fast.' }; }
    return partQ(r, title, 'B2.90', svg, letter, keys, NAME, FN);
  };

  /* ---------- the carbon cycle (B4.10) ---------- */
  M.carbon = r => {
    const BOX = { air: ['carbon dioxide in the air', 270, 30], plants: ['plants', 70, 150], animals: ['animals', 410, 150], dead: ['dead matter and waste', 200, 262], decomp: ['decomposers', 410, 262], fossil: ['fossil fuels', 60, 30] };
    const ARR = [['air', 'plants', 'photosynthesis'], ['plants', 'air', 'respiration'], ['animals', 'air', 'respiration'], ['plants', 'animals', 'feeding'], ['plants', 'dead', 'death'], ['animals', 'dead', 'death and waste'], ['dead', 'decomp', 'decay'], ['decomp', 'air', 'respiration (by decomposers)'], ['fossil', 'air', 'combustion']];
    const bw = k => BOX[k][0].length * 6.6 + 18, bh = 26, clip = (k, dx, dy) => { const w = bw(k) / 2 + 2, h = bh / 2 + 2, t = Math.min(dx ? w / Math.abs(dx) : 1e9, dy ? h / Math.abs(dy) : 1e9); return [BOX[k][1] + dx * t, BOX[k][2] + dy * t]; };
    let g = ''; const lab = sh(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J'], r), letterOf = {};
    ARR.forEach(([a, b, p], i) => { const [x1, y1] = [BOX[a][1], BOX[a][2]], [x2, y2] = [BOX[b][1], BOX[b][2]], off = ARR.some(([c, d]) => c === b && d === a) ? 7 : 0, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L * off, ny = dx / L * off;
      const [ax, ay] = clip(a, dx, dy), [bx, by] = clip(b, -dx, -dy); g += arrow(ax + nx, ay + ny, bx + nx, by + ny, '#555', 1.8); const mx = (ax + bx) / 2 + nx * 2.4, my = (ay + by) / 2 + ny * 2.4; letterOf[i] = lab[i];
      g += `<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="9" fill="#fff" stroke="${INK}"/>` + T(mx.toFixed(1), (my + 4.5).toFixed(1), lab[i], { size: 12, w: 700 }); });
    Object.entries(BOX).forEach(([k, [t, x, y]]) => { g += `<rect x="${x - bw(k) / 2}" y="${y - bh / 2}" width="${bw(k)}" height="${bh}" rx="6" fill="${k === 'air' ? '#e0f2fe' : k === 'plants' ? '#dcfce7' : k === 'fossil' ? '#e7e5e4' : '#fff'}" stroke="${INK}"/>` + T(x, y + 4, t, { size: 12, w: 600 }); });
    const svg = wrap(480, 290, g), title = 'The carbon cycle', i = r.int(0, ARR.length - 1), proc = ARR[i][2].replace(' (by decomposers)', '').replace(' and waste', '');
    if (r.f() < .55) return { title, spec: 'B4.10', kind: 'diagram', svg, q: `Which process is shown by arrow ${lab[i]}?`, o: [proc, ...others(proc, ['photosynthesis', 'respiration', 'combustion', 'feeding', 'decay', 'death', 'fossilisation'], r)], x: `Arrow ${lab[i]} goes from ${BOX[ARR[i][0]][0]} to ${BOX[ARR[i][1]][0]}: ${ARR[i][2]}.` };
    const want = r.pick(['photosynthesis', 'combustion']), k = ARR.findIndex(a => a[2] === want), wrong = ARR.map((a, j) => j).filter(j => j !== k).map(j => lab[j]);
    return { title, spec: 'B4.10', kind: 'diagram', svg, q: `Which arrow shows ${want}?`, o: [lab[k], ...others(lab[k], wrong, r)], x: want === 'photosynthesis' ? 'Photosynthesis is the only process that takes carbon dioxide out of the air: the arrow from the air to the plants.' : 'Combustion of fossil fuels releases carbon dioxide into the air.' };
  };

  /* ---------- osmosis: % change in mass against concentration (B2.17) ---------- */
  M.osmosis = r => {
    const tissue = r.pick(['potato', 'carrot', 'beetroot', 'apple']), x0 = r.pick([0.2, 0.25, 0.3, 0.35, 0.4]), k = r.pick([22, 28, 35]), unit = r.pick(['mol/dm³', 'M']);
    const f = c => k * (x0 - c) / (0.3 + c * .6), cs = [0, 0.2, 0.4, 0.6, 0.8, 1.0], dots = cs.map(c => [c, Math.round((f(c) + (r.f() - .5) * 2) * 10) / 10]);
    const hiV = Math.max(...dots.map(d => d[1])), loV = Math.min(...dots.map(d => d[1])), ys = hiV - loV > 50 ? 10 : 5, ymax = Math.ceil(hiV / ys) * ys + ys, ymin = Math.floor(loV / ys) * ys - ys;
    const svg = plot2({ xmax: 1, xstep: 0.2, ymin, ymax, ystep: ys, xl: `Sugar solution concentration (${unit})`, yl: 'Change in mass (%)', series: [{ pts: curve(f, 0, 1, 40), dots }] }), title = `Osmosis in ${tissue}`;
    const q = r.int(0, 2);
    if (q === 0) return { title, spec: 'B2.17', kind: 'graph', svg, q: `At what concentration would the ${tissue} pieces neither gain nor lose mass?`, o: [n(x0) + ' ' + unit, ...uniq(n(x0), [0, x0 + 0.2, x0 / 2, 1].map(n)).map(v => v + ' ' + unit)], x: `Read where the line crosses 0% change: about ${n(x0)} ${unit}. There the solution has the same water concentration as the cells, so there's no net osmosis.` };
    if (q === 1) return { title, spec: 'B2.15', kind: 'graph', svg, q: `Why did the ${tissue} pieces in 0 ${unit} (pure water) gain mass?`, o: ['Water moved into the cells by osmosis', 'Sugar moved into the cells by diffusion', 'Water moved out of the cells by osmosis', 'The cells grew by mitosis'], x: 'Pure water has a higher water concentration than the cells, so water moves in through the partially permeable membrane by osmosis.' };
    const c = r.pick([0.6, 0.8, 1.0]), v = dots.find(d => d[0] === c)[1]; return { title, spec: 'B2.17', kind: 'graph', svg, q: `What was the percentage change in mass at ${c} ${unit}?`, o: [n(v) + '%', ...uniq(n(v), [-v, v / 2, v - ys, v + ys].map(n)).map(x => x + '%')], x: `Read the cross at ${c} ${unit}: ${n(v)}%. It's negative because water left the cells by osmosis.` };
  };

  /* ---------- menstrual cycle hormones (B3.9) ---------- */
  M.menstrual = r => {
    const len = r.pick([26, 28, 28, 30, 32]), ov = len - 14, A = r.pick(['A', 'X', 'P']), Bn = { A: 'B', X: 'Y', P: 'Q' }[A], oFirst = r.int(0, 1);
    const oest = d => 10 + 70 * Math.exp(-(((d - (ov - 1)) / 3.2) ** 2)) + 25 * Math.exp(-(((d - (ov + 7)) / 4) ** 2)), prog = d => 6 + 74 * Math.exp(-(((d - (ov + 7)) / 3.8) ** 2));
    const per = r.pick([4, 5, 5, 6]), lin = d => d <= per ? 15 - 11 * d / per : d <= ov ? 4 + 14 * (d - per) / (ov - per) : 18 + 4 * Math.min(1, (d - ov) / 6);   // uterus lining thickness
    const extra = (px, py) => { const base = py(0) + 84, pts = curve(lin, 0, len, 60).map(([d, t]) => `${px(d).toFixed(1)},${(base - t * 1.4).toFixed(1)}`);
      let s = `<path d="M${px(0)} ${base}L${pts.join('L')}L${px(len)} ${base}Z" fill="#fbcfe8" stroke="${INK}" stroke-width="1.2"/>`;
      const pp = curve(lin, 0, per, 12).map(([d, t]) => `${px(d).toFixed(1)},${(base - t * 1.4).toFixed(1)}`); s += `<path d="M${px(0)} ${base}L${pp.join('L')}L${px(per)} ${base}Z" fill="#dc2626" fill-opacity=".75"/>`;
      s += T(px(0) - 6, base - 14, 'uterus', { size: 10, a: 'end' }) + T(px(0) - 6, base - 3, 'lining', { size: 10, a: 'end' });
      s += `<path d="M${px(0)} ${base + 6}v5H${px(per)}v-5" fill="none" stroke="#b91c1c" stroke-width="1.4"/>` + T(px(0), base + 24, `period (bleeding), days 1–${per}`, { size: 10, a: 'start', fill: '#b91c1c', w: 600 });
      return s; };
    const svg = plot2({ h: 340, bot: 122, xmax: len, xstep: 4, ymax: 100, ystep: 20, xl: 'Day of cycle', yl: 'Hormone level (a.u.)', series: [{ pts: curve(oFirst ? oest : prog, 0, len, 80), label: A, lab: Math.round(80 * (oFirst ? ov - 1 : ov + 7) / len), col: '#2563eb' }, { pts: curve(oFirst ? prog : oest, 0, len, 80), label: Bn, lab: Math.round(80 * (oFirst ? ov + 7 : ov - 1) / len), col: '#dc2626', dash: 1 }], extra });
    const title = 'Menstrual cycle hormones', pL = oFirst ? Bn : A, eL = oFirst ? A : Bn, q = r.int(0, 2);
    if (q === 0) return { title, spec: 'B3.9', kind: 'graph', svg, q: 'Which line shows progesterone?', o: [pL, eL, 'Both', 'Neither'], x: `Progesterone rises after ovulation (around day ${ov}) and keeps the uterus lining thick; it peaks in the second half of the cycle. Oestrogen peaks just before ovulation.` };
    if (q === 1) return { title, spec: 'B3.9', kind: 'graph', svg, q: 'On about which day does ovulation happen?', o: ['Day ' + ov, ...uniq(ov, [ov - 9, ov + 7, 1, len]).map(d => 'Day ' + d)], x: `Ovulation is just after the oestrogen peak, about day ${ov} (14 days before the end of a ${len}-day cycle).` };
    if (r.f() < .4) return { title, spec: 'B3.9', kind: 'graph', svg, q: `What is happening to the uterus lining between day ${per} and day ${ov}?`, o: ['It is thickening, ready for a fertilised egg', 'It is breaking down and leaving the body', 'It stays the same thickness', 'It is releasing an egg'], x: 'After the period, oestrogen makes the uterus lining build up again, ready for an embryo to implant.' };
    return { title, spec: 'B3.9', kind: 'graph', svg, q: 'What happens when the progesterone level falls at the end of the cycle?', o: ['The uterus lining breaks down (menstruation)', 'An egg is released', 'The uterus lining thickens', 'Oestrogen stops being made for good'], x: 'Progesterone maintains the uterus lining. If no embryo implants, progesterone falls and the lining breaks down: the period starts.' };
  };

  /* ---------- quadrats: estimating a population (B4.2). User 18 Nov 21:43: \"a bit amateur\" → grassy field with two
     tape measures along the edges (random coordinates), then each quadrat enlarged as a real frame with its string grid ---------- */
  M.quadrat = r => {
    const Lm = r.pick([10, 20, 25, 50]), Wm = r.pick([10, 20, 40]), plant = r.pick(['daisies', 'dandelions', 'buttercups', 'clover plants']), dens = r.pick([2, 3, 4, 5, 6]);
    const fx = 34, fy = 16, fw = 380, fh = 150, scale = Math.min(fw / Lm, fh / Wm), FW = Lm * scale, FH = Wm * scale, qs = Math.max(9, scale);
    let g = `<rect x="${fx}" y="${fy}" width="${FW}" height="${FH}" rx="3" fill="#d9f99d" stroke="#4d7c0f" stroke-width="1.6"/>`;
    const nq = 5, quads = []; for (let t = 0; quads.length < nq && t < 3000; t++) { const gap = t < 1500 ? 14 : 2, q = [fx + 4 + r.f() * (FW - qs - 8), fy + 12 + r.f() * (FH - qs - 16)]; if (quads.every(p => Math.abs(p[0] - q[0]) > qs + gap || Math.abs(p[1] - q[1]) > qs + gap)) quads.push(q); }   // always five
    for (let i = 0; i < FW * FH / 260; i++) { const x = fx + 4 + r.f() * (FW - 8), y = fy + 6 + r.f() * (FH - 8); if (quads.some(([a, b]) => x > a - 4 && x < a + qs + 4 && y > b - 12 && y < b + qs + 4)) continue; g += `<path d="M${(x - 2).toFixed(1)} ${y.toFixed(1)}l2 -5l2 5" fill="none" stroke="#65a30d" stroke-width=".9"/>`; }   // grass
    const tape = (x, y, len, vert) => { let s = vert ? `<rect x="${x - 7}" y="${y}" width="7" height="${len}" fill="#facc15" stroke="${INK}" stroke-width=".8"/>` : `<rect x="${x}" y="${y}" width="${len}" height="7" fill="#facc15" stroke="${INK}" stroke-width=".8"/>`; const m = vert ? Wm : Lm, st = m > 25 ? 5 : m > 10 ? 2 : 1;
      for (let k = 0; k <= m; k += st) { const p = k * scale; s += vert ? `<path d="M${x - 7} ${y + FH - p}h${k % (st * 5) ? 3 : 7}" stroke="${INK}" stroke-width=".7"/>` : `<path d="M${x + p} ${y}v${k % (st * 5) ? 3 : 7}" stroke="${INK}" stroke-width=".7"/>`; } return s; };
    g += tape(fx, fy + FH, FW, 0) + tape(fx, fy, FH, 1);
    const counts = quads.map(() => Math.max(0, dens + r.int(-2, 3)));
    if (counts.every(c => c === 0)) counts[0] = 1;
    quads.forEach(([x, y], i) => { g += `<rect x="${x}" y="${y}" width="${qs}" height="${qs}" fill="#f7fee7" stroke="${INK}" stroke-width="1.6"/><circle cx="${x + qs / 2}" cy="${y - 7}" r="6" fill="#fff" stroke="${INK}" stroke-width=".8"/>` + T(x + qs / 2, y - 3.5, i + 1, { size: 9, w: 700 }); });
    g += T(fx + FW / 2, fy + FH + 22, `${Lm} m`, { size: 12, w: 700 }) + T(fx - 16, fy + FH / 2, `${Wm} m`, { size: 12, w: 700, rot: -90 });
    const by = fy + FH + 44, bs = 72;
    const flower = (px, py, k) => { let s = ''; const rot = r.f() * 72;
      if (plant === 'clover plants') { for (let j = 0; j < 3; j++) { const a = (rot + j * 120) * Math.PI / 180; s += `<circle cx="${(px + Math.cos(a) * 3.6).toFixed(1)}" cy="${(py + Math.sin(a) * 3.6).toFixed(1)}" r="3.4" fill="#4ade80" stroke="#166534" stroke-width=".7"/>`; } return s + `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="1" fill="#166534"/>`; }
      const pet = plant === 'daisies' ? ['#fff', '#a3a3a3', 8, 2.6] : plant === 'dandelions' ? ['#facc15', '#a16207', 10, 2.2] : ['#fde047', '#a16207', 5, 3.2];
      for (let j = 0; j < pet[2]; j++) { const a = (rot + j * 360 / pet[2]) * Math.PI / 180; s += `<ellipse cx="${(px + Math.cos(a) * 3.8).toFixed(1)}" cy="${(py + Math.sin(a) * 3.8).toFixed(1)}" rx="${pet[3]}" ry="${(pet[3] * .7).toFixed(1)}" transform="rotate(${(rot + j * 360 / pet[2]).toFixed(0)} ${(px + Math.cos(a) * 3.8).toFixed(1)} ${(py + Math.sin(a) * 3.8).toFixed(1)})" fill="${pet[0]}" stroke="${pet[1]}" stroke-width=".6"/>`; }
      return s + `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2.4" fill="${plant === 'daisies' ? '#facc15' : '#eab308'}"/>`; };
    quads.forEach((_, i) => { const x = 22 + i * 84; g += `<rect x="${x}" y="${by}" width="${bs}" height="${bs}" fill="#ecfccb"/>`;
      for (let t = 0; t < 8; t++) { const gx = x + 4 + r.f() * (bs - 8), gy = by + 6 + r.f() * (bs - 8); g += `<path d="M${(gx - 2).toFixed(1)} ${gy.toFixed(1)}l2 -5l2 5" fill="none" stroke="#bef264" stroke-width=".8"/>`; }
      for (let k = 1; k < 5; k++) g += `<path d="M${x + k * bs / 5} ${by}v${bs}M${x} ${by + k * bs / 5}h${bs}" stroke="#a8a29e" stroke-width=".6"/>`;   // string grid
      const pts = []; for (let t = 0; pts.length < counts[i] && t < 2000; t++) { const p = [x + 10 + r.f() * (bs - 20), by + 10 + r.f() * (bs - 20)]; if (pts.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > 16)) pts.push(p); }
      pts.forEach(([px, py]) => { g += flower(px, py); });
      g += `<rect x="${x}" y="${by}" width="${bs}" height="${bs}" fill="none" stroke="#57534e" stroke-width="4"/>` + T(x + bs / 2, by + bs + 16, `quadrat ${i + 1}`, { size: 11, w: 600 }); });
    g += T(22, by + bs + 34, `Each quadrat is 1 m × 1 m. Count the ${plant} in each one.`, { size: 11, a: 'start' });
    const mean = counts.reduce((a, b) => a + b, 0) / nq, est = mean * Lm * Wm, svg = wrap(440, by + bs + 44, g), title = 'Quadrat sampling';
    if (r.int(0, 1)) return { title, spec: 'B4.2', kind: 'diagram', svg, q: `What is the mean number of ${plant} per quadrat?`, o: [n(mean), ...uniq(n(mean), [Math.max(...counts), counts.reduce((a, b) => a + b, 0), mean + 1, Math.min(...counts) || mean / 2, mean + 2, mean * 2, Math.max(0.5, mean - 1)].map(n))], x: `Counts: ${counts.join(', ')}. Mean = ${counts.reduce((a, b) => a + b, 0)} ÷ ${nq} = ${n(mean)}.` };
    return { title, spec: 'B4.2', kind: 'diagram', svg, q: `Estimate the number of ${plant} in the whole field.`, o: [n(est), ...uniq(n(est), [mean * (Lm + Wm), counts.reduce((a, b) => a + b, 0) * Lm, est / 2, mean * Lm, est * 2, mean * Wm, est + Lm * Wm].map(n))], x: `Mean per 1 m² quadrat = ${n(mean)}. Area = ${Lm} × ${Wm} = ${Lm * Wm} m². Estimate = ${n(mean)} × ${Lm * Wm} = ${n(est)}.` };
  };
  /* ---------- reading scales: measuring cylinder, thermometer, meter dial, newton meter, ruler ---------- */
  function cylinder(x, y, val, max, step, h = 220) {   // measuring cylinder (cm³) with a meniscus; reading = bottom of the meniscus
    const py = v => y + h - v / max * h; let s = `<path d="M${x - 24} ${y - 14}V${y + h + 6}h48V${y - 14}" fill="#fff" stroke="${INK}" stroke-width="1.8"/><path d="M${x - 34} ${y + h + 6}h68v8h-68z" fill="#e5e7eb" stroke="${INK}"/>`;
    s += `<path d="M${x - 23} ${py(val) - 5}Q${x} ${py(val) + 5} ${x + 23} ${py(val) - 5}V${y + h + 5}h-46z" fill="#bfdbfe"/><path d="M${x - 23} ${py(val) - 5}Q${x} ${py(val) + 5} ${x + 23} ${py(val) - 5}" fill="none" stroke="#1d4ed8" stroke-width="1.4"/>`;
    const labEvery = [1, 2, 5, 10, 20, 25, 50].find(L => max / L <= 10 && Math.abs(L / step - Math.round(L / step)) < 1e-9) || 50;
    for (let k = 0; k * step <= max + 1e-9; k++) { const v = k * step, lab = Math.abs(v / labEvery - Math.round(v / labEvery)) < 1e-9, mid = k % 5 === 0; s += `<line x1="${x - 24}" y1="${py(v).toFixed(1)}" x2="${x - 24 + (lab ? 15 : mid ? 11 : 7)}" y2="${py(v).toFixed(1)}" stroke="${INK}"/>` + (lab && v > 0 ? T(x - 30, py(v) + 4, n(v), { size: 11, a: 'end' }) : ''); }
    return s + T(x + 30, y + h, 'cm³', { size: 11, a: 'start' });
  }
  M.scales = r => {
    const kind = r.pick(['cylinder', 'thermo', 'dial', 'newton', 'ruler']), title = 'Reading scales', spec = kind === 'thermo' ? 'C3.2' : kind === 'dial' ? 'P2.13' : kind === 'newton' ? 'P1.22' : kind === 'ruler' ? 'P1.22' : 'P5.4';
    const opts = (ans, wrongs, unit) => [n(ans) + unit, ...uniq(n(ans), wrongs.map(n)).map(v => v + unit)];
    if (kind === 'cylinder') { const [max, step] = r.pick([[50, 1], [100, 2], [100, 1], [250, 5], [10, 0.2]]), val = step * r.int(Math.round(max / step * .2), Math.round(max / step * .85)), svg = wrap(200, 270, cylinder(110, 30, val, max, step));
      return { title, spec: 'P5.4', kind: 'diagram', svg, q: 'What volume of liquid is in the measuring cylinder?', o: opts(val, [val + step, val - step, val + step * 5, val * 2], ' cm³'), x: `Each small division is ${n(step)} cm³. Read at eye level from the bottom of the meniscus: ${n(val)} cm³.` }; }
    if (kind === 'thermo') { const step = r.pick([0.5, 1, 2]), lo = r.pick([-10, 0, 10, 20]), hi = lo + step * 25, val = lo + step * r.int(2, 23), svg = wrap(200, 290, thermo(90, 40, val, lo, hi, step) + T(150, 296 - 8, '°C', { size: 12 }));
      return { title, spec, kind: 'diagram', svg, q: 'What temperature does the thermometer show?', o: opts(val, [val + step, val - step, val + 5 * step, val + 1], ' °C'), x: `Each small division is ${n(step)} °C: the liquid is at ${n(val)} °C.` }; }
    if (kind === 'dial') { const amm = r.int(0, 1), [max, step] = r.pick(amm ? [[1, 0.02], [5, 0.1], [10, 0.2], [3, 0.1]] : [[5, 0.1], [10, 0.2], [15, 0.5], [3, 0.1]]), val = step * r.int(Math.round(max / step * .15), Math.round(max / step * .9)), cx = 160, cy = 170, R = 120;
      let g = `<path d="M${cx - R - 14} ${cy + 16}V${cy - R - 20}h${2 * R + 28}V${cy + 16}z" fill="#fff" stroke="${INK}" stroke-width="1.8"/>`; const ang = v => -60 + v / max * 120, nk = Math.round(max / step);
      for (let k = 0; k <= nk; k++) { const v = k * step, big = k % 5 === 0, [x1, y1] = at(cx, cy, ang(v), R), [x2, y2] = at(cx, cy, ang(v), R - (big ? 14 : 8)); g += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${INK}"/>`; if (big && (nk <= 30 || k % 10 === 0)) { const [tx, ty] = at(cx, cy, ang(v), R + 12); g += T(tx.toFixed(1), (ty + 4).toFixed(1), n(v), { size: 11 }); } }
      const [nx, ny] = at(cx, cy, ang(val), R - 4); g += `<line x1="${cx}" y1="${cy}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="#dc2626" stroke-width="2.4"/><circle cx="${cx}" cy="${cy}" r="6" fill="${INK}"/>` + T(cx, cy - 40, amm ? 'A' : 'V', { size: 22, w: 700 });
      const svg = wrap(320, 200, g), u = amm ? ' A' : ' V';
      return { title, spec, kind: 'diagram', svg, q: `What does the ${amm ? 'ammeter' : 'voltmeter'} read?`, o: opts(val, [val + step, val - step, val + 5 * step, val * 2], u), x: `Each small division is ${n(step)}${u}. The needle points to ${n(val)}${u}.` }; }
    if (kind === 'newton') { const [max, step] = r.pick([[5, 0.1], [10, 0.2], [10, 0.5], [20, 0.5], [1, 0.02]]), val = step * r.int(Math.round(max / step * .15), Math.round(max / step * .9)), x = 120, y = 40, h = 220, py = v => y + v / max * h;
      let g = `<rect x="${x - 26}" y="${y - 20}" width="52" height="${h + 40}" rx="6" fill="#fef3c7" stroke="${INK}" stroke-width="1.8"/><rect x="${x - 8}" y="${y - 6}" width="16" height="${h + 12}" fill="#fff" stroke="${INK}"/>`;
      for (let k = 0; k * step <= max + 1e-9; k++) { const v = k * step, big = k % 5 === 0; g += `<line x1="${x + 8}" y1="${py(v).toFixed(1)}" x2="${x + (big ? 22 : 15)}" y2="${py(v).toFixed(1)}" stroke="${INK}"/>` + (big ? T(x + 30, py(v) + 4, n(v), { size: 10, a: 'start' }) : ''); }
      g += `<path d="M${x - 6} ${py(val)}h12" stroke="#dc2626" stroke-width="3"/><path d="M${x} ${py(val)}V${y + h + 34}" stroke="${INK}" stroke-width="2"/><path d="M${x - 14} ${y + h + 34}h28v24h-28z" fill="#9ca3af" stroke="${INK}"/>` + T(x, y - 26, 'N', { size: 13, w: 700 });
      return { title, spec, kind: 'diagram', svg: wrap(220, y + h + 66, g), q: 'What is the reading on the newton meter?', o: opts(val, [val + step, val - step, max - val, val + 5 * step], ' N'), x: `Each small division is ${n(step)} N. The red marker is at ${n(val)} N.` }; }
    /* ruler: a spring's length, or an object's length that doesn't start at zero */
    const mm = r.int(0, 1), start = r.pick([0, 0, 1, 2, 3]), len = r.int(25, 85) / 10, x0 = 30, px = v => x0 + v * 40;
    let g = `<rect x="${x0 - 10}" y="80" width="${px(10) - x0 + 20}" height="40" fill="#fef9c3" stroke="${INK}"/>`;
    for (let k = 0; k <= 100; k++) { const v = k / 10, big = k % 10 === 0, half = k % 5 === 0; g += `<line x1="${px(v)}" y1="80" x2="${px(v)}" y2="${80 + (big ? 16 : half ? 11 : 7)}" stroke="${INK}" stroke-width=".8"/>` + (big ? T(px(v), 112, k / 10, { size: 10 }) : ''); }
    g += `<rect x="${px(start)}" y="46" width="${px(start + len) - px(start)}" height="26" rx="4" fill="#93c5fd" stroke="${INK}"/><path d="M${px(start)} 72V80M${px(start + len)} 72V80" stroke="${INK}" stroke-dasharray="2 2"/>` + T(x0 + 200, 136, 'cm', { size: 11 });
    const ans = mm ? Math.round(len * 10) : len, u = mm ? ' mm' : ' cm', svg = wrap(470, 145, g);
    return { title, spec, kind: 'diagram', svg, q: `How long is the bar${mm ? ', in mm' : ''}?`, o: opts(ans, mm ? [Math.round((start + len) * 10), ans + 1, ans - 1, ans + 10] : [start + len, len + .1, len - .1, len + 1], u), x: `Measure from the start of the bar (${start} cm) to its end (${n(start + len)} cm): ${n(len)} cm${mm ? ` = ${ans} mm` : ''}. ${start ? 'It doesn\'t start at 0, so subtract.' : ''}` };
  };

  /* ---------- density by displacement (P5.3, P5.4) ---------- */
  M.density = r => {
    const [max, step] = r.pick([[100, 2], [100, 1], [250, 5], [50, 1]]), v1 = step * r.int(Math.round(max / step * .3), Math.round(max / step * .5)), vol = step * r.int(Math.max(2, Math.round(max / step * .1)), Math.round(max / step * .35)), v2 = v1 + vol;
    const rho = r.pick([2.5, 2.7, 3, 7.9, 8.9, 1.2, 0.8].filter(d => d * vol < 2000)), m = Math.round(rho * vol * 10) / 10, obj = r.pick(['a stone', 'a metal bolt', 'a lump of plasticine', 'a key']);
    let g = T(95, 20, 'before', { size: 13, w: 700 }) + cylinder(95, 40, v1, max, step) + T(265, 20, 'after', { size: 13, w: 700 }) + cylinder(265, 40, v2, max, step) + `<path d="M255 ${40 + 220 - 14}l10 -10 12 6 -4 12z" fill="#78716c" stroke="${INK}"/>`;
    g += `<rect x="330" y="200" width="100" height="56" rx="6" fill="#e5e7eb" stroke="${INK}"/><rect x="340" y="210" width="80" height="24" fill="#111"/>` + T(380, 228, `${m.toFixed(1)} g`, { size: 14, w: 700, fill: '#4ade80' }) + T(380, 270, 'mass of the object', { size: 10 });
    const svg = wrap(440, 290, g), d = m / vol, title = 'Density by displacement';
    if (r.int(0, 1)) return { title, spec: 'P5.4', kind: 'diagram', svg, q: `What is the volume of ${obj}?`, o: [n(vol) + ' cm³', ...uniq(n(vol), [v2, v1, v1 + v2, vol + step].map(n)).map(v => v + ' cm³')], x: `The water rose from ${n(v1)} cm³ to ${n(v2)} cm³: volume = ${n(v2)} − ${n(v1)} = ${n(vol)} cm³.` };
    return { title, spec: 'P5.3', kind: 'diagram', svg, q: `What is the density of ${obj}?`, o: [n(d) + ' g/cm³', ...uniq(n(d), [m / v2, vol / m, m * vol / 100, m / v1].map(n)).map(v => v + ' g/cm³')], x: `Volume = ${n(v2)} − ${n(v1)} = ${n(vol)} cm³. ρ = m ÷ V = ${m.toFixed(1)} ÷ ${n(vol)} = ${n(d)} g/cm³.` };
  };

  /* ---------- stopping distances (P1.19, P1.20) ---------- */
  M.stopping = r => {
    const ALL = [[20, 6, 6], [30, 9, 14], [40, 12, 24], [50, 15, 38], [60, 18, 55], [70, 21, 75]], rows = sh(ALL, r).slice(0, r.pick([3, 4])).sort((a, b) => a[0] - b[0]), wet = r.f() < .25;
    const data = rows.map(([s, t, b]) => [s, t, wet ? b * 2 : b]), maxD = Math.ceil(Math.max(...data.map(d => d[1] + d[2])) / 20) * 20, step = maxD > 120 ? 40 : 20, x0 = 80, W = 420, px = d => x0 + d / maxD * (W - x0 - 20);
    let g = ''; for (let d = 0; d <= maxD; d += step / 2) g += `<line x1="${px(d)}" y1="10" x2="${px(d)}" y2="${30 + data.length * 44}" stroke="${GRID}" stroke-width="${d % step ? .5 : 1}"/>` + (d % step ? '' : T(px(d), 46 + data.length * 44, d, { size: 11 }));
    data.forEach(([s, t, b], i) => { const y = 22 + i * 44; g += T(x0 - 8, y + 17, `${s} mph`, { size: 12, w: 700, a: 'end' }) + `<rect x="${px(0)}" y="${y}" width="${px(t) - px(0)}" height="24" fill="#fde68a" stroke="${INK}"/><rect x="${px(t)}" y="${y}" width="${px(t + b) - px(t)}" height="24" fill="#fca5a5" stroke="${INK}"/>`; });
    g += T((x0 + W) / 2, 66 + data.length * 44, 'Distance (m)', { size: 12, w: 600 }) + `<rect x="${x0}" y="${76 + data.length * 44}" width="14" height="12" fill="#fde68a" stroke="${INK}"/>` + T(x0 + 20, 86 + data.length * 44, 'thinking distance', { size: 11, a: 'start' }) + `<rect x="${x0 + 150}" y="${76 + data.length * 44}" width="14" height="12" fill="#fca5a5" stroke="${INK}"/>` + T(x0 + 170, 86 + data.length * 44, `braking distance${wet ? ' (wet road)' : ''}`, { size: 11, a: 'start' });
    const svg = wrap(W, 96 + data.length * 44, g), title = 'Stopping distances', [s, t, b] = r.pick(data), q = r.int(0, 2);
    if (q === 0) return { title, spec: 'P1.19', kind: 'graph', svg, q: `What is the total stopping distance at ${s} mph?`, o: [t + b + ' m', ...uniq(t + b, [b, t, b - t, t + b + step / 2]).map(v => v + ' m')], x: `Stopping distance = thinking + braking = ${t} + ${b} = ${t + b} m.` };
    if (q === 1) { const which = r.pick(['tired', 'icy', 'phone']); const ans = which === 'icy' ? 'Braking distance' : 'Thinking distance'; return { title, spec: 'P1.20', kind: 'graph', svg, q: which === 'icy' ? 'Which part of the stopping distance gets longer on an icy road?' : which === 'tired' ? 'Which part of the stopping distance gets longer if the driver is tired?' : 'Which part of the stopping distance gets longer if the driver is using a phone?', o: [ans, ans === 'Braking distance' ? 'Thinking distance' : 'Braking distance', 'Neither', 'Both by the same amount'], x: which === 'icy' ? 'Less friction between tyres and road: the brakes take longer to stop the car, so braking distance increases.' : 'The driver\'s reaction time is longer, so the car travels further before the brakes are applied: thinking distance increases.' }; }
    return { title, spec: 'P1.20', kind: 'graph', svg, q: 'How does braking distance change as speed goes up?', o: ['It increases more and more quickly', 'It increases by the same amount each time', 'It stays the same', 'It decreases'], x: 'Thinking distance goes up steadily with speed, but braking distance rises much faster (it depends on the kinetic energy, which depends on speed squared).' };
  };

  /* ---------- the motor effect: Fleming's left-hand rule (P6.12–P6.14) ---------- */
  M.motor = r => {
    const vert = r.int(0, 1), nFirst = r.int(0, 1), mode = r.pick(['dot', 'dot', 'line']), W = 360, H = 260, cx = 180, cy = 130; let g = '';
    const B = vert ? [0, nFirst ? -1 : 1, 0] : [nFirst ? 1 : -1, 0, 0];   // x right, y up, z out of the page; field goes N → S
    const poles = vert ? [[cx - 70, 20, 140, 50, nFirst ? 'N' : 'S'], [cx - 70, 190, 140, 50, nFirst ? 'S' : 'N']] : [[20, cy - 70, 60, 140, nFirst ? 'N' : 'S'], [280, cy - 70, 60, 140, nFirst ? 'S' : 'N']];
    poles.forEach(([x, y, w, h, p]) => { g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${p === 'N' ? '#fecaca' : '#bfdbfe'}" stroke="${INK}" stroke-width="2"/>` + T(x + w / 2, y + h / 2 + 8, p, { size: 22, w: 700 }); });
    for (let k = -2; k <= 2; k++) { if (k === 0) continue; const [x1, y1, x2, y2] = vert ? [cx + k * 26, 74, cx + k * 26, 186] : [84, cy + k * 26, 276, cy + k * 26]; g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#94a3b8" stroke-dasharray="5 4"/>`; }
    let I;
    if (mode === 'dot') { const out = r.int(0, 1); I = [0, 0, out ? 1 : -1]; g += `<circle cx="${cx}" cy="${cy}" r="16" fill="#fff" stroke="${INK}" stroke-width="2.4"/>` + (out ? `<circle cx="${cx}" cy="${cy}" r="4.5" fill="${INK}"/>` : `<path d="M${cx - 10} ${cy - 10}l20 20M${cx + 10} ${cy - 10}l-20 20" stroke="${INK}" stroke-width="2.4"/>`) + T(cx, cy + (vert ? 36 : 40), out ? 'current out of the page' : 'current into the page', { size: 11 }); }
    else { const s = r.pick([1, -1]); I = vert ? [s, 0, 0] : [0, s, 0]; const [x1, y1, x2, y2] = vert ? [cx - 120, cy, cx + 120, cy] : [cx, cy + 105, cx, cy - 105]; g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#b45309" stroke-width="6"/>` + arrow(...(vert ? (s > 0 ? [cx - 40, cy - 14, cx + 30, cy - 14] : [cx + 40, cy - 14, cx - 30, cy - 14]) : (s > 0 ? [cx + 16, cy + 40, cx + 16, cy - 30] : [cx + 16, cy - 40, cx + 16, cy + 30])), '#b45309', 2) + T(vert ? cx : cx + 24, vert ? cy - 22 : cy, 'I', { size: 14, w: 700, a: 'start', fill: '#b45309' }); }
    const F = [I[1] * B[2] - I[2] * B[1], I[2] * B[0] - I[0] * B[2], I[0] * B[1] - I[1] * B[0]];   // F = I × B
    const DIR = { '0,1,0': 'up', '0,-1,0': 'down', '1,0,0': 'to the right', '-1,0,0': 'to the left', '0,0,1': 'out of the page', '0,0,-1': 'into the page' }, ans = DIR[F.join(',')];
    const svg = wrap(W, H, g), title = 'The motor effect';
    if (r.f() < .75) return { title, spec: 'P6.13', kind: 'diagram', svg, q: 'Which way is the force on the wire?', o: [ans, ...others(ans, Object.values(DIR), r)], x: `Left hand: First finger = Field (N → S), seCond finger = Current, thuMb = Motion (force). Here the force is ${ans}.` };
    return { title, spec: 'P6.14', kind: 'diagram', svg, q: 'What would make the force on the wire bigger?', o: ['A bigger current or a stronger magnet', 'Reversing the current', 'Swapping the magnets round', 'Using a thinner wire with the same current'], x: 'The force increases with the size of the current and the strength of the magnetic field. Reversing either one only reverses the direction.' };
  };

  /* ---------- alpha, beta, gamma penetration (P7.5, P7.6) ---------- */
  M.penetration = r => {
    const L = sh(['X', 'Y', 'Z'], r), rays = { alpha: L[0], beta: L[1], gamma: L[2] }, order = sh(['alpha', 'beta', 'gamma'], r), W = 440;
    let g = `<rect x="10" y="40" width="44" height="150" rx="6" fill="#fde68a" stroke="${INK}"/>` + T(32, 120, 'source', { size: 11, rot: -90 });
    const bars = [['paper', '', 150, 4, '#f5f5f4'], ['aluminium', '(a few mm)', 250, 10, '#cbd5e1'], ['lead', '(several cm)', 350, 26, '#6b7280']];
    bars.forEach(([nm, sub, x, w, c]) => { g += `<rect x="${x}" y="30" width="${w}" height="170" fill="${c}" stroke="${INK}"/>` + T(x + w / 2, 218, nm, { size: 11, w: 600 }) + (sub ? T(x + w / 2, 232, sub, { size: 10, fill: '#444' }) : ''); });
    order.forEach((ray, i) => { const y = 70 + i * 45, stop = ray === 'alpha' ? 150 : ray === 'beta' ? 250 : 376; g += `<path d="M54 ${y}H${stop}" stroke="#dc2626" stroke-width="2.4"/>` + arrowHead(ray === 'gamma' ? 430 : stop, y, 0, '#dc2626', 9) + (ray === 'gamma' ? `<path d="M376 ${y}H430" stroke="#dc2626" stroke-width="1.2" stroke-dasharray="4 3"/>` : '') + T(80, y - 8, rays[ray], { size: 14, w: 700 }); });
    const svg = wrap(W, 244, g), title = 'Penetrating power', want = r.pick(['alpha', 'beta', 'gamma']), q = r.int(0, 1);
    if (q === 0) return { title, spec: 'P7.5', kind: 'diagram', svg, q: `Which radiation is ${want === 'alpha' ? 'alpha (α)' : want === 'beta' ? 'beta (β⁻)' : 'gamma (γ)'}?`, o: [rays[want], ...L.filter(x => x !== rays[want])], x: 'Alpha is stopped by paper, beta by a few millimetres of aluminium, and gamma is only reduced by thick lead.' };
    return { title, spec: 'P7.5', kind: 'diagram', svg, q: `What is radiation ${rays[want]}, and why does it ${want === 'gamma' ? 'get through so much' : 'stop where it does'}?`, o: { alpha: ['Alpha: big, heavily ionising helium nuclei, stopped by paper', 'Gamma: an electromagnetic wave', 'Beta: a fast electron', 'Alpha: it has no charge'], beta: ['Beta: fast electrons, stopped by a few mm of aluminium', 'Alpha: stopped by aluminium', 'Gamma: stopped by aluminium', 'Beta: a helium nucleus'], gamma: ['Gamma: an electromagnetic wave, weakly ionising, reduced by thick lead', 'Beta: passes through lead', 'Alpha: very penetrating', 'Gamma: a fast electron'] }[want], x: 'The more strongly a radiation ionises, the quicker it loses energy and the less it penetrates: alpha < beta < gamma.' };
  };

  /* ---------- the electromagnetic spectrum (P3.10, P3.11) ---------- */
  M.emspec = r => {
    const EM = ['radio waves', 'microwaves', 'infrared', 'visible light', 'ultraviolet', 'X-rays', 'gamma rays'], rev = r.int(0, 1), list = rev ? EM.slice().reverse() : EM.slice(), hide = sh([0, 1, 2, 3, 4, 5, 6], r).slice(0, r.pick([1, 2])), W = 470, w = 64;
    let g = ''; list.forEach((nm, i) => { const x = 10 + i * w, hid = hide.includes(i); g += `<rect x="${x}" y="40" width="${w}" height="44" fill="${hid ? '#fff' : ['#e0e7ff', '#dbeafe', '#fee2e2', '#fef9c3', '#ede9fe', '#e5e7eb', '#d1fae5'][EM.indexOf(nm)]}" stroke="${INK}"/>` + (hid ? T(x + w / 2, 68, 'PQ'[hide.indexOf(i)], { size: 16, w: 700 }) : nm.split(' ').map((s, k, a) => T(x + w / 2, 66 + (k - (a.length - 1) / 2) * 13, s, { size: 11 })).join('')); });
    g += arrow(rev ? W - 20 : 20, 110, rev ? 20 : W - 20, 110, INK, 2) + T(W / 2, 128, 'wavelength gets shorter, frequency gets higher', { size: 12, w: 600 });
    g = g.replace(/<\/svg>$/, '');
    const svg = wrap(W, 140, g), i = hide[0], ans = list[i], title = 'Electromagnetic spectrum';
    if (r.int(0, 2)) return { title, spec: 'P3.11', kind: 'diagram', svg, q: `Which part of the spectrum is P?`, o: [ans, ...others(ans, EM, r)], x: `In order of decreasing wavelength: radio, microwaves, infrared, visible, ultraviolet, X-rays, gamma. P is ${ans}.` };
    const k = r.int(0, 6); return { title, spec: 'P3.12', kind: 'diagram', svg, q: `What ${EM[k].endsWith('s') ? 'are' : 'is'} ${EM[k]} used for?`, o: [['broadcasting and communications', 'cooking and satellite transmissions', 'heaters and night-vision equipment', 'optical fibres and photography', 'fluorescent lamps and detecting forged bank notes', 'seeing inside bodies and objects', 'sterilising food and medical equipment'][k], ...others('', ['broadcasting and communications', 'cooking and satellite transmissions', 'heaters and night-vision equipment', 'optical fibres and photography', 'fluorescent lamps and detecting forged bank notes', 'seeing inside bodies and objects', 'sterilising food and medical equipment'].filter((_, j) => j !== k), r)], x: 'Radio: broadcasting · microwaves: cooking, satellites · infrared: heaters, night vision · visible: fibres, photography · UV: fluorescent lamps, security marks · X-rays: medical images · gamma: sterilising.' };
  };

  /* ---------- gas laws (P5.20–P5.22) ---------- */
  M.gaslaw = r => {
    const title = 'Gas pressure', kind = r.int(0, 1) ? 'pV' : 'pT';
    if (kind === 'pV') { const k = r.pick([200, 300, 400, 600]), vmax = r.pick([40, 50, 60]), V1 = r.pick([10, 20].filter(v => v < vmax)), V2 = r.pick([20, 30, 40].filter(v => v !== V1 && v < vmax)), p = V => k / V, pmax = Math.ceil(p(5) / 20) * 20 / (k > 300 ? 1 : 1);
      const ymax = Math.ceil(k / 8 / 10) * 10, svg = plot2({ xmax: vmax, xstep: 10, ymax, ystep: ymax > 50 ? 10 : 5, xl: 'Volume (cm³)', yl: 'Pressure (kPa)', series: [{ pts: curve(p, k / ymax, vmax, 80) }], marks: [[V1, p(V1), 'A']] });
      if (r.int(0, 1)) return { title: 'Pressure and volume', spec: 'P5.22', kind: 'graph', svg, q: `The gas at A is squashed to ${V1 / 2} cm³ at the same temperature. What is its new pressure?`, o: [n(p(V1) * 2) + ' kPa', ...uniq(n(p(V1) * 2), [p(V1) / 2, p(V1), p(V1) + V1 / 2, p(V1) * 4].map(n)).map(v => v + ' kPa')], x: `p₁V₁ = p₂V₂: ${n(p(V1))} × ${V1} = p₂ × ${V1 / 2}, so p₂ = ${n(p(V1) * 2)} kPa. Halving the volume doubles the pressure.` };
      return { title: 'Pressure and volume', spec: 'P5.20', kind: 'graph', svg, q: 'Why does the pressure go up when the volume is made smaller (same temperature)?', o: ['The molecules hit the walls more often', 'The molecules move faster', 'The molecules get bigger', 'There are more molecules'], x: 'Same number of molecules at the same speed, but in a smaller space they collide with the walls more often, so the pressure is higher.' }; }
    const T1 = r.pick([250, 300, 350]), p1 = r.pick([80, 100, 120]), slope = p1 / T1, svg = plot2({ xmax: 400, xstep: 100, ymax: Math.ceil(slope * 400 / 20) * 20, ystep: 20, xl: 'Temperature (K)', yl: 'Pressure (kPa)', series: [{ pts: [[0, 0], [400, slope * 400]], dash: 0 }], marks: [[T1, p1, 'B']] });
    const q = r.int(0, 2);
    if (q === 0) { const T2 = r.pick([T1 * 2, T1 * 1.5, T1 / 2].filter(t => t <= 600 && t >= 100)); return { title: 'Pressure and temperature', spec: 'P5.21', kind: 'graph', svg, q: `The gas at B (${p1} kPa, ${T1} K) is heated to ${n(T2)} K at constant volume. What is the new pressure?`, o: [n(p1 * T2 / T1) + ' kPa', ...uniq(n(p1 * T2 / T1), [p1 * T1 / T2, p1 + T2 - T1, p1, p1 * 2 + 1].map(n)).map(v => v + ' kPa')], x: `p₁/T₁ = p₂/T₂: p₂ = ${p1} × ${n(T2)} ÷ ${T1} = ${n(p1 * T2 / T1)} kPa.` }; }
    if (q === 1) return { title: 'Pressure and temperature', spec: 'P5.16', kind: 'graph', svg, q: 'The line goes through 0 K. What is 0 K in °C?', o: ['−273 °C', '0 °C', '−100 °C', '273 °C'], x: '0 K is absolute zero, −273 °C: the molecules would have no kinetic energy and exert no pressure.' };
    return { title: 'Pressure and temperature', spec: 'P5.17', kind: 'graph', svg, q: `Point B is at ${T1} K. What is that in °C?`, o: [`${T1 - 273} °C`, `${T1 + 273} °C`, `${T1} °C`, `${273 - T1} °C`], x: `°C = K − 273 = ${T1} − 273 = ${T1 - 273} °C.` };
  };

  /* ---------- pressure in a liquid (P5.6, P5.7) ---------- */
  M.pressure = r => {
    const jets = r.f() < .4, W = 360, H = 300; let g = '';
    if (jets) { g += `<path d="M60 40V260h120V40" fill="none" stroke="${INK}" stroke-width="2"/><rect x="62" y="60" width="116" height="198" fill="#bfdbfe"/>`;
      const hs = sh([100, 160, 220], r), L = ['P', 'Q', 'R']; [100, 160, 220].forEach((y, i) => { const d = (y - 60) * 1.1; g += `<path d="M180 ${y}q${d * .6} 0 ${d} ${260 - y}" fill="none" stroke="#3b82f6" stroke-width="3"/>` + T(170, y - 6, L[i], { size: 13, w: 700, a: 'end' }); });
      const svg = wrap(W, H, g); return { title: 'Pressure in a liquid', spec: 'P5.7', kind: 'diagram', svg, q: 'Why does water squirt furthest from hole R?', o: ['Pressure is greater deeper in the liquid', 'Hole R is bigger', 'Water is denser at the bottom', 'Air pressure pushes harder at the bottom'], x: 'Pressure difference = height × density × g: the deeper the hole, the greater the pressure pushing the water out.' }; }
    const liquid = r.pick([['water', 1000], ['sea water', 1030], ['oil', 800]]), depthU = r.int(0, 1) ? 'm' : 'cm', depths = sh(depthU === 'm' ? [1, 2, 3, 4, 5] : [20, 30, 40, 50, 60, 80], r).slice(0, 3).sort((a, b) => a - b), dmax = depthU === 'm' ? 6 : 100, py = d => 40 + d / dmax * 220;
    g += `<path d="M60 30V270h220V30" fill="none" stroke="${INK}" stroke-width="2"/><rect x="62" y="40" width="216" height="228" fill="#bfdbfe" opacity=".8"/>` + T(170, 34, 'surface', { size: 11 });
    const L = sh(['A', 'B', 'C'], r); depths.forEach((d, i) => { const x = 110 + i * 60; g += `<circle cx="${x}" cy="${py(d)}" r="5" fill="${INK}"/>` + T(x + 9, py(d) + 4, L[i], { size: 13, w: 700, a: 'start' }) + `<path d="M${x - 14} 40V${py(d)}" stroke="#555" stroke-dasharray="3 3"/>` + T(x - 18, (40 + py(d)) / 2, `${d} ${depthU}`, { size: 10, a: 'end' }); });
    g += T(300, 280, liquid[0], { size: 12, a: 'end' });
    const svg = wrap(W, H, g), q = r.int(0, 1), deep = depths[2], i = r.int(0, 2), h = depthU === 'm' ? depths[i] : depths[i] / 100, dp = h * liquid[1] * 10;
    if (q === 0) return { title: 'Pressure in a liquid', spec: 'P5.7', kind: 'diagram', svg, q: 'At which point is the pressure due to the liquid greatest?', o: [L[2], L[0], L[1], 'The same at all three'], x: `Pressure increases with depth (p = hρg), so the deepest point, ${L[2]}, has the greatest pressure.` };
    return { title: 'Pressure in a liquid', spec: 'P5.7', kind: 'diagram', svg, q: `The density of ${liquid[0]} is ${liquid[1]} kg/m³ and g = 10 N/kg. What is the pressure due to the liquid at ${L[i]}?`, o: [n(dp) + ' Pa', ...uniq(dp, [depths[i] * liquid[1] * 10, dp / 10, h * liquid[1], dp * 10, dp * 2]).map(v => n(v) + ' Pa')], x: `p = hρg = ${n(h)} m × ${liquid[1]} × 10 = ${n(dp)} Pa.${depthU === 'cm' ? ` (Convert ${depths[i]} cm to ${n(h)} m first.)` : ''}` };
  };

  /* ---------- respiration practical & oxygen debt (B2.36, B2.39) ---------- */
  M.respiration = r => {
    if (r.hard) {
      const rest = r.pick([1.0, 1.2, 1.5]), peak = r.pick([10, 12, 14, 15]), tStart = 2, tEnd = 6, tRec = r.pick([18, 20]);
      const f = t => t <= tStart ? rest : t <= tEnd ? rest + (peak - rest) * ((t - tStart) / (tEnd - tStart)) ** 1.15 : rest + (peak - rest) * Math.exp(-3.1 * (t - tEnd) / (tRec - tEnd));
      const ymax = Math.ceil((peak + 2) / 2) * 2;
      const svg = chart({ xmax: tRec, ymax, xstep: 2, ystep: 2, xl: 'Time (min)', yl: 'Blood lactic acid (mmol/dm³)', w: 420, h: 270,
        series: [{ pts: curve(f, 0, tRec, 80), col: '#005e22' }],
        extra: (px, py) => `<rect x="${px(tStart)}" y="${py(ymax)}" width="${px(tEnd) - px(tStart)}" height="${py(0) - py(ymax)}" fill="#fee2e2" opacity=".55"/>`
          + T((px(tStart) + px(tEnd)) / 2, py(ymax) + 14, 'Sprint', { size: 11, w: 700, fill: '#991b1b' })
          + T((px(tEnd) + px(tRec)) / 2, py(ymax) + 14, 'Recovery', { size: 11, w: 700, fill: '#005e22' }) });
      return { title: 'Blood lactic acid during exercise', spec: 'B2.36', kind: 'graph', svg,
        q: 'Why does the blood lactic acid concentration rise steeply during the sprint?',
        o: ['Muscles respire anaerobically because oxygen cannot be supplied fast enough', 'Aerobic respiration produces lactic acid in mitochondria', 'Muscles stop respiring during hard exercise', 'Lactic acid is absorbed from the lungs during fast breathing'],
        x: 'During intense exercise, oxygen cannot reach muscles fast enough for aerobic respiration alone, so muscles respire anaerobically and produce lactic acid.' };
    }
    const tB = r.pick([19, 20, 21]), rise = r.pick([7, 8, 9, 10]), tA = tB + rise, seed = r.pick(['peas', 'beans', 'barley seeds']);
    const W = 480, H = 285;
    const flask = (cx, label, sub, temp, live) => {
      const colH = 26 + (temp - 15) * 3.4;
      let s = '';
      // Outer + inner vacuum wall
      s += `<path d="M${cx - 34} 58 H${cx + 34} V76 L${cx + 56} 118 V226 Q${cx + 56} 238 ${cx + 44} 238 H${cx - 44} Q${cx - 56} 238 ${cx - 56} 226 V118 L${cx - 34} 76 Z" fill="#e5e7eb" stroke="${INK}" stroke-width="2"/>`;
      s += `<path d="M${cx - 26} 64 H${cx + 26} V80 L${cx + 46} 120 V222 Q${cx + 46} 230 ${cx + 38} 230 H${cx - 38} Q${cx - 46} 230 ${cx - 46} 222 V120 L${cx - 26} 80 Z" fill="#fff" stroke="${INK}" stroke-width="1.4"/>`;
      // Cotton wool bung
      s += `<rect x="${cx - 25}" y="62" width="50" height="22" rx="4" fill="#f3f4f6" stroke="${INK}" stroke-width="1.2" stroke-dasharray="3 2"/>`;
      // Seeds at bottom
      const pts = [[-26,216],[-10,218],[8,217],[24,215],[-20,204],[-3,205],[15,204],[28,206],[-12,193],[6,194],[20,193]];
      pts.forEach(([dx, y]) => { s += `<ellipse cx="${cx + dx}" cy="${y}" rx="9" ry="6" fill="${live ? '#bbf7d0' : '#d1d5db'}" stroke="${INK}" stroke-width="1.2"/>`; });
      // Thermometer
      s += `<rect x="${cx - 4}" y="22" width="8" height="170" rx="4" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`;
      s += `<circle cx="${cx}" cy="196" r="8" fill="#dc2626" stroke="${INK}" stroke-width="1.4"/>`;
      s += `<rect x="${cx - 2}" y="${192 - colH}" width="4" height="${colH}" fill="#dc2626"/>`;
      // Temperature badge
      s += `<rect x="${cx + 12}" y="24" width="54" height="24" rx="5" fill="#fff" stroke="${INK}" stroke-width="1.5"/>` + T(cx + 39, 41, `${temp} °C`, { size: 13, w: 700 });
      s += T(cx, 258, label, { size: 11.5, w: 700 }) + T(cx, 274, sub, { size: 10.5, fill: '#444' });
      return s;
    };
    let g = flask(122, `Flask A: germinating ${seed}`, '(washed in disinfectant)', tA, 1)
      + flask(358, `Flask B: boiled ${seed}`, '(washed in disinfectant)', tB, 0);
    g += T(240, 76, 'cotton wool', { size: 11, w: 600 }) + `<line x1="202" y1="73" x2="152" y2="73" stroke="#555"/><line x1="278" y1="73" x2="328" y2="73" stroke="#555"/>`;
    g += T(240, 146, 'vacuum', { size: 11, w: 600 }) + T(240, 159, 'flask wall', { size: 11, w: 600 }) + `<line x1="204" y1="150" x2="178" y2="150" stroke="#555"/><line x1="276" y1="150" x2="302" y2="150" stroke="#555"/>`;
    const svg = wrap(W, H, g);
    return { title: 'Respiring seeds practical', spec: 'B2.39', kind: 'diagram', svg,
      q: `Why are the ${seed} washed in disinfectant before the experiment starts?`,
      o: ['To kill bacteria/microorganisms so their respiration does not release heat', 'To supply extra oxygen to the seeds', 'To stop heat escaping through the flask wall', 'To kill the germinating seeds in Flask A'],
      x: 'Disinfectant kills microorganisms on the seed surface so any temperature rise comes only from the germinating seeds respiring.' };
  };

  /* ---------- carbon allotropes (C1.50) ---------- */
  M.allotropes = r => {
    const order = sh(['diamond', 'graphite', 'c60'], r), labs = ['A', 'B', 'C'], W = 480, H = 225;
    let g = '';
    const panel = (idx, kind, lab) => {
      const x0 = 10 + idx * 156, cx = x0 + 74;
      let s = `<rect x="${x0}" y="12" width="148" height="190" rx="8" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`;
      s += `<rect x="${x0 + 8}" y="20" width="26" height="24" rx="4" fill="#111"/>` + T(x0 + 21, 37, lab, { size: 14, w: 700, fill: '#fff' });
      if (kind === 'diamond') {
        const pts = [[cx,58],[cx-36,88],[cx+36,88],[cx,104],[cx-50,136],[cx-15,134],[cx+19,134],[cx+50,136],[cx-32,172],[cx+2,172],[cx+34,172]];
        const edges = [[0,1],[0,2],[0,3],[1,4],[1,5],[2,6],[2,7],[3,5],[3,6],[4,8],[5,8],[5,9],[6,9],[6,10],[7,10]];
        edges.forEach(([a,b]) => { s += `<line x1="${pts[a][0]}" y1="${pts[a][1]}" x2="${pts[b][0]}" y2="${pts[b][1]}" stroke="${INK}" stroke-width="2.4"/>`; });
        pts.forEach(([x,y]) => { s += `<circle cx="${x}" cy="${y}" r="7.5" fill="#111" stroke="#fff" stroke-width="1.3"/>`; });
      } else if (kind === 'graphite') {
        const layer = y0 => {
          const xs = [cx-48, cx-24, cx, cx+24, cx+48], p = xs.map((x,i) => [x, y0 + (i%2 ? -10 : 6)]);
          const p2 = xs.map((x,i) => [x, y0 + 22 + (i%2 ? -10 : 6)]);
          let t = '';
          for (let i = 0; i < 4; i++) { t += `<line x1="${p[i][0]}" y1="${p[i][1]}" x2="${p[i+1][0]}" y2="${p[i+1][1]}" stroke="${INK}" stroke-width="2.4"/>`; t += `<line x1="${p2[i][0]}" y1="${p2[i][1]}" x2="${p2[i+1][0]}" y2="${p2[i+1][1]}" stroke="${INK}" stroke-width="2.4"/>`; }
          for (let i = 0; i < 5; i += 2) t += `<line x1="${p[i][0]}" y1="${p[i][1]}" x2="${p2[i][0]}" y2="${p2[i][1]}" stroke="${INK}" stroke-width="2.4"/>`;
          [...p, ...p2].forEach(([x,y]) => { t += `<circle cx="${x}" cy="${y}" r="5.5" fill="#111" stroke="#fff" stroke-width="1.1"/>`; });
          return t;
        };
        s += layer(68) + layer(146);
        [-24, 0, 24].forEach(dx => { s += `<line x1="${cx+dx}" y1="100" x2="${cx+dx}" y2="132" stroke="#666" stroke-width="2" stroke-dasharray="4 4"/>`; });
      } else {
        const ball = (bx, by) => {
          let t = `<circle cx="${bx}" cy="${by}" r="30" fill="#f1f5f9" stroke="${INK}" stroke-width="2"/>`;
          const hex = Array.from({length:6}, (_,k) => [bx + 12*Math.cos(k*Math.PI/3), by + 12*Math.sin(k*Math.PI/3)]);
          t += `<polygon points="${hex.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
          hex.forEach(([hx,hy],k) => { const ox = bx + 28*Math.cos(k*Math.PI/3), oy = by + 28*Math.sin(k*Math.PI/3); t += `<line x1="${hx.toFixed(1)}" y1="${hy.toFixed(1)}" x2="${ox.toFixed(1)}" y2="${oy.toFixed(1)}" stroke="${INK}" stroke-width="1.4"/>`; });
          return t;
        };
        s += ball(cx - 31, 118) + ball(cx + 33, 118);
        s += `<line x1="${cx - 1}" y1="108" x2="${cx + 3}" y2="108" stroke="#666" stroke-width="2" stroke-dasharray="3 3"/>`
          + `<line x1="${cx - 1}" y1="128" x2="${cx + 3}" y2="128" stroke="#666" stroke-width="2" stroke-dasharray="3 3"/>`;
      }
      return s;
    };
    order.forEach((k, i) => { g += panel(i, k, labs[i]); });
    g += T(W - 12, H - 6, 'Not to scale', { size: 10, a: 'end', fill: '#555' });
    const svg = wrap(W, H, g);
    const want = r.pick(['diamond', 'graphite', 'c60']), ans = labs[order.indexOf(want)];
    const qs = {
      diamond: ['Which structure represents diamond?', 'Each carbon atom in diamond forms 4 strong covalent bonds in a rigid 3D giant lattice.'],
      graphite: ['Which structure conducts electricity well because of delocalised electrons between layers?', 'Graphite has carbon atoms bonded to 3 others in flat layers, leaving delocalised electrons free to move along the layers.'],
      c60: ['Which structure is C₆₀ fullerene, a simple molecular substance with a lower melting point than diamond?', 'C₆₀ fullerene consists of separate hollow sphere molecules with weak intermolecular forces between them.']
    };
    return { title: 'Allotropes of carbon', spec: 'C1.50', kind: 'diagram', svg, q: qs[want][0], o: [ans, ...labs.filter(x => x !== ans), 'All three equally'], x: qs[want][1] };
  };

  /* ---------- astrophysics: orbits & orbital speed (P8.4, P8.5, P8.6) ---------- */
  M.orbit = r => {
    const W = 440, H = 260;
    if (r.hard) {
      const body = r.pick([
        { name: 'Earth', R: 6400, h: r.pick([600, 1600, 3600]), T: r.pick([96, 120, 160]), u: 'min' },
        { name: 'Planet K', R: 5000, h: r.pick([1000, 3000]), T: r.pick([100, 150]), u: 'min' }
      ]);
      const rTot = body.R + body.h, v = 2 * Math.PI * (rTot * 1000) / (body.T * 60);
      let g = `<circle cx="200" cy="130" r="96" fill="none" stroke="${INK}" stroke-width="1.8" stroke-dasharray="6 4"/>`;
      g += `<circle cx="200" cy="130" r="46" fill="#dbeafe" stroke="${INK}" stroke-width="2"/>` + T(200, 134, body.name, { size: 13, w: 700 });
      g += `<circle cx="296" cy="130" r="8" fill="#111"/>` + T(312, 134, 'Satellite', { size: 12, w: 700, a: 'start' });
      g += arrow(296, 122, 296, 68, '#005e22', 2.4) + T(306, 88, 'velocity', { size: 11, w: 700, a: 'start', fill: '#005e22' });
      g += arrow(288, 130, 250, 130, '#c8001e', 2.4) + T(269, 122, 'gravity', { size: 11, w: 700, fill: '#c8001e' });
      g += `<line x1="200" y1="130" x2="200" y2="226" stroke="#555" stroke-width="1.6" stroke-dasharray="3 3"/>`;
      g += `<line x1="195" y1="176" x2="205" y2="176" stroke="${INK}" stroke-width="1.6"/><line x1="195" y1="226" x2="205" y2="226" stroke="${INK}" stroke-width="1.6"/>`;
      g += `<rect x="208" y="146" width="76" height="18" rx="3" fill="#fff" opacity=".92"/>` + T(212, 159, `R = ${body.R} km`, { size: 11, w: 600, a: 'start' });
      g += `<rect x="208" y="193" width="72" height="18" rx="3" fill="#fff" opacity=".92"/>` + T(212, 206, `h = ${body.h} km`, { size: 11, w: 600, a: 'start' });
      g += T(W - 12, H - 8, 'Not to scale', { size: 10, a: 'end', fill: '#555' });
      const svg = wrap(W, H, g);
      return { title: 'Satellite in circular orbit', spec: 'P8.6', kind: 'diagram', svg,
        q: `What is the orbital radius r of the satellite around ${body.name}?`,
        o: [`${rTot} km`, `${body.h} km`, `${body.R} km`, `${body.R - body.h} km`],
        x: `Orbital radius is measured from the centre of ${body.name}: r = R + h = ${body.R} + ${body.h} = ${rTot} km.` };
    }
    let g = '';
    // Sun at left focus of ellipse
    const sx = 148, sy = 132;
    // Nearly circular planet orbit centred on Sun
    g += `<circle cx="${sx}" cy="${sy}" r="66" fill="none" stroke="#1d4ed8" stroke-width="2"/>`;
    // Highly elliptical comet orbit with Sun near left focus
    g += `<ellipse cx="242" cy="${sy}" rx="156" ry="74" fill="none" stroke="#c8001e" stroke-width="2" stroke-dasharray="7 4"/>`;
    // Sun
    g += `<circle cx="${sx}" cy="${sy}" r="18" fill="#fde047" stroke="${INK}" stroke-width="2"/>` + T(sx, sy + 4, 'Sun', { size: 12, w: 700 });
    // Planet + Moon orbit
    const px = sx - 46, py = sy - 47;
    g += `<circle cx="${px}" cy="${py}" r="20" fill="none" stroke="#555" stroke-width="1.3" stroke-dasharray="3 2"/>`;
    g += `<circle cx="${px}" cy="${py}" r="7.5" fill="#1d4ed8" stroke="${INK}" stroke-width="1.4"/>`;
    g += `<circle cx="${px - 17}" cy="${py - 10}" r="3.5" fill="#9ca3af" stroke="${INK}" stroke-width="1.1"/>`;
    g += T(px - 22, py - 24, 'Moon', { size: 11, w: 600 }) + T(px - 44, py + 12, 'Planet', { size: 11, w: 700, fill: '#1d4ed8' });
    // Comet positions X (closest) and Y (furthest)
    g += `<circle cx="86" cy="${sy}" r="5.5" fill="#c8001e" stroke="${INK}" stroke-width="1.3"/>` + T(72, sy + 4, 'X', { size: 14, w: 700, a: 'end', fill: '#c8001e' });
    g += `<circle cx="398" cy="${sy}" r="5.5" fill="#c8001e" stroke="${INK}" stroke-width="1.3"/>` + T(412, sy + 4, 'Y', { size: 14, w: 700, a: 'start', fill: '#c8001e' });
    g += T(286, 48, 'Comet orbit (elliptical)', { size: 12, w: 700, fill: '#c8001e' });
    g += T(sx, 218, 'Planet orbit (nearly circular)', { size: 12, w: 700, fill: '#1d4ed8' });
    g += T(W - 12, H - 8, 'Not to scale', { size: 10, a: 'end', fill: '#555' });
    const svg = wrap(W, H, g);
    return r.int(0, 1)
      ? { title: 'Orbits in the Solar System', spec: 'P8.5', kind: 'diagram', svg, q: 'At which point does the comet travel fastest?', o: ['X (closest to the Sun)', 'Y (furthest from the Sun)', 'Halfway between X and Y', 'Its speed is constant all the way round'], x: 'Gravity from the Sun is stronger when the comet is closer (at X), so the comet travels fastest at X and slowest at Y.' }
      : { title: 'Orbits in the Solar System', spec: 'P8.5', kind: 'diagram', svg, q: 'How does the comet\'s orbit differ from the planet\'s orbit?', o: ['The comet\'s orbit is highly elliptical with the Sun off-centre', 'The comet orbits the planet rather than the Sun', 'The comet\'s orbit is a perfect circle centred on the Sun', 'The planet\'s orbit is much more stretched than the comet\'s'], x: 'Planets have nearly circular orbits around the Sun, moons orbit planets, and comets have highly elliptical orbits around the Sun.' };
  };

  /* ---------- astrophysics: stellar evolution & star colour (P8.7–P8.10) ---------- */
  M.starlife = r => {
    if (r.hard) {
      const stars = [
        { name: 'Star P', col: 'Red', temp: r.pick([3100, 3300, 3500]), fill: '#fca5a5' },
        { name: 'Star Q', col: 'Yellow', temp: r.pick([5600, 5800, 6000]), fill: '#fde047' },
        { name: 'Star R', col: 'White', temp: r.pick([9200, 9800, 10500]), fill: '#f3f4f6' },
        { name: 'Star S', col: 'Blue-white', temp: r.pick([21000, 24000, 27000]), fill: '#93c5fd' }
      ];
      const shown = sh(stars, r), W = 480, H = 220, maxT = 30000;
      let g = T(240, 22, 'Surface temperature and colour of four stars', { size: 13, w: 700 });
      shown.forEach((st, i) => {
        const y = 42 + i * 40, bw = Math.max(38, st.temp / maxT * 235);
        g += T(68, y + 18, st.name, { size: 13, w: 700, a: 'end' });
        g += `<rect x="78" y="${y}" width="${bw.toFixed(1)}" height="26" rx="4" fill="${st.fill}" stroke="${INK}" stroke-width="1.6"/>`;
        g += T(86 + bw, y + 18, `${st.temp.toLocaleString('en-GB')} K (${st.col})`, { size: 12, w: 600, a: 'start' });
      });
      const svg = wrap(W, H, g), hot = shown.find(s => s.col === 'Blue-white');
      return { title: 'Star colour and temperature', spec: 'P8.8', kind: 'graph', svg,
        q: 'Which star has the highest surface temperature?',
        o: [`${hot.name} (${hot.col})`, ...shown.filter(s => s !== hot).map(s => `${s.name} (${s.col})`)],
        x: `Blue-white stars are the hottest and red stars are the coolest. ${hot.name} is blue-white at ${hot.temp.toLocaleString('en-GB')} K.` };
    }
    const W = 540, H = 245;
    const hideKey = r.pick(['red giant', 'white dwarf', 'red supergiant', 'supernova']);
    const box = (x, y, w, h, txt, hi) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${hi ? '#fef3c7' : '#fff'}" stroke="${INK}" stroke-width="${hi ? 2.2 : 1.6}"${hi ? ' stroke-dasharray="4 3"' : ''}/>`
      + txt.split('\n').map((l, i, a) => T(x + w / 2, y + h / 2 + 4 + (i - (a.length - 1) / 2) * 14, l, { size: 11, w: hi ? 700 : 600 })).join('');
    let g = '';
    g += box(8, 94, 62, 36, 'Nebula', 0) + arrow(70, 112, 86, 112, INK, 1.8);
    g += box(86, 94, 72, 36, 'Protostar', 0) + arrow(158, 112, 174, 112, INK, 1.8);
    g += box(174, 90, 78, 44, 'Main\nsequence', 0);
    // Split to Sun-like (top) and Massive (bottom)
    g += `<path d="M252 102 L276 58" stroke="${INK}" stroke-width="1.8" fill="none"/>` + T(276, 28, 'Similar mass to Sun', { size: 11, w: 700, fill: '#005e22', a: 'start' });
    g += box(276, 40, 88, 38, hideKey === 'red giant' ? '?' : 'Red giant', hideKey === 'red giant') + arrow(364, 59, 384, 59, INK, 1.8);
    g += box(384, 40, 108, 38, hideKey === 'white dwarf' ? '?' : 'White dwarf', hideKey === 'white dwarf');
    g += `<path d="M252 122 L276 174" stroke="${INK}" stroke-width="1.8" fill="none"/>` + T(276, 224, 'Much larger mass than Sun (DA)', { size: 11, w: 700, fill: '#c8001e', a: 'start' });
    g += box(276, 154, 76, 42, hideKey === 'red supergiant' ? '?' : 'Red\nsupergiant', hideKey === 'red supergiant') + arrow(352, 175, 368, 175, INK, 1.8);
    g += box(368, 154, 64, 42, hideKey === 'supernova' ? '?' : 'Super-\nnova', hideKey === 'supernova') + arrow(432, 175, 448, 175, INK, 1.8);
    g += box(448, 152, 84, 46, 'Neutron star\nor black hole', 0);
    const svg = wrap(W, H, g);
    const pool = ['Red giant', 'White dwarf', 'Red supergiant', 'Supernova', 'Black dwarf', 'Protostar'];
    const ans = hideKey[0].toUpperCase() + hideKey.slice(1);
    return { title: 'Life cycle of stars', spec: (hideKey === 'red giant' || hideKey === 'white dwarf') ? 'P8.9' : 'P8.10', kind: 'diagram', svg,
      q: 'Which stage of a star\'s life cycle belongs in the box marked ?',
      o: [ans, ...others(ans, pool, r)],
      x: 'Sun-like stars: Nebula → Protostar → Main sequence → Red giant → White dwarf. Much larger mass stars: … → Red supergiant → Supernova → Neutron star or black hole.' };
  };

  /* ---------- diffusion of gases (NH3 + HCl tube) & dilution of KMnO4 (C1.3) ---------- */
  M.diffusion = r => {
    if (r.hard) {
      const W = 460, H = 220;
      const fills = ['#6b21a8', '#a855f7', '#e9d5ff'];
      const labs = ['Beaker 1', 'Beaker 2', 'Beaker 3'];
      const shades = ['Deep purple', 'Medium violet', 'Very pale lilac'];
      let g = T(230, 22, 'Serial dilution of potassium manganate(VII) solution', { size: 13, w: 700 });
      [0, 1, 2].forEach(i => {
        const bx = 36 + i * 146, by = 68, bw = 88, bh = 96;
        g += `<rect x="${bx + 2}" y="${by + 26}" width="${bw - 4}" height="${bh - 28}" fill="${fills[i]}"/>`;
        g += `<path d="M${bx} ${by}V${by + bh}H${bx + bw}V${by}" fill="none" stroke="${INK}" stroke-width="2.2"/>`;
        g += T(bx + bw / 2, by + bh + 18, labs[i], { size: 12, w: 700 });
        g += T(bx + bw / 2, by + bh + 34, shades[i], { size: 11, fill: '#444' });
        if (i < 2) {
          g += arrow(bx + bw + 8, by + 50, bx + 138, by + 50, INK, 2);
          g += T(bx + bw + 29, by + 38, '+ water', { size: 10, w: 700 });
        }
      });
      const svg = wrap(W, H, g);
      return { title: 'Dilution of coloured solution', spec: 'C1.3', kind: 'diagram', svg,
        q: 'Why is the solution in Beaker 3 still faintly coloured after diluting twice?',
        o: ['Particles are extremely small so many are still spread through the water', 'New purple particles are created when water is added', 'Water turns purple when stirred', 'The particles expand to fill the beaker'],
        x: 'A tiny crystal contains billions of particles; diluting spreads them further apart in a larger volume of water.' };
    }
    const W = 460, H = 200;
    const len = 60, ringCm = r.pick([36, 38, 40]);
    const tx = 50, ty = 74, tw = 360, th = 38;
    const rx = tx + (ringCm / len) * tw;
    let g = T(230, 22, 'Diffusion of ammonia and hydrogen chloride gases', { size: 13, w: 700 });
    // Glass tube
    g += `<rect x="${tx}" y="${ty}" width="${tw}" height="${th}" fill="#f8fafc" stroke="${INK}" stroke-width="2"/>`;
    // Cotton wool bungs
    g += `<rect x="${tx - 10}" y="${ty + 3}" width="18" height="${th - 6}" rx="4" fill="#dbeafe" stroke="${INK}" stroke-width="1.6"/>`;
    g += `<rect x="${tx + tw - 8}" y="${ty + 3}" width="18" height="${th - 6}" rx="4" fill="#fee2e2" stroke="${INK}" stroke-width="1.6"/>`;
    // White ring of NH4Cl
    g += `<rect x="${(rx - 5).toFixed(1)}" y="${ty + 2}" width="10" height="${th - 4}" fill="#e2e8f0" stroke="#475569" stroke-width="1.4" stroke-dasharray="3 2"/>`;
    g += `<line x1="${rx.toFixed(1)}" y1="${ty - 16}" x2="${rx.toFixed(1)}" y2="${ty - 2}" stroke="${INK}" stroke-width="1.4"/>`;
    g += T(rx, ty - 22, `White ring (${ringCm} cm)`, { size: 11, w: 700 });
    // Labels for ends
    g += T(tx + 2, ty + th + 48, 'Cotton wool +', { size: 11, w: 700, a: 'start', fill: '#1d4ed8' });
    g += T(tx + 2, ty + th + 62, 'conc. ammonia (NH₃)', { size: 11, w: 600, a: 'start', fill: '#1d4ed8' });
    g += T(tx + tw - 2, ty + th + 48, 'Cotton wool +', { size: 11, w: 700, a: 'end', fill: '#b91c1c' });
    g += T(tx + tw - 2, ty + th + 62, 'conc. HCl', { size: 11, w: 600, a: 'end', fill: '#b91c1c' });
    // Ruler scale 0 to 60 cm
    const ry = ty + th + 14;
    g += `<line x1="${tx}" y1="${ry}" x2="${tx + tw}" y2="${ry}" stroke="${INK}" stroke-width="1.4"/>`;
    for (let cm = 0; cm <= len; cm += 10) {
      const cx = tx + (cm / len) * tw;
      g += `<line x1="${cx}" y1="${ry - 4}" x2="${cx}" y2="${ry + 4}" stroke="${INK}" stroke-width="1.2"/>`;
      g += T(cx, ry + 16, String(cm), { size: 10 });
    }
    g += T(tx + tw / 2, ry + 29, 'Distance from ammonia end (cm)', { size: 10, fill: '#444' });
    const svg = wrap(W, H, g);
    return { title: 'Gas diffusion tube', spec: 'C1.3', kind: 'diagram', svg,
      q: `Why does the white ring form closer to the HCl end (${ringCm} cm from NH₃)?`,
      o: ['Ammonia particles have a lower relative mass so they diffuse faster', 'HCl particles are lighter so they diffuse faster', 'Ammonia is pushed along by air currents', 'HCl does not evaporate into a gas'],
      x: 'NH₃ (Mr = 17) particles are lighter than HCl (Mr = 36.5) particles, so NH₃ diffuses faster and travels further in the same time.' };
  };

  /* ---------- Visking tubing osmosis & agar cube SA:V ratio (B2.15, B2.16, B2.17) ---------- */
  M.visking = r => {
    if (r.hard) {
      // Agar jelly cubes showing fixed diffusion depth across 1 cm, 2 cm, 3 cm cubes
      const W = 450, H = 225;
      const cubes = [
        { lbl: 'Cube A (1 cm)', s: 32, rim: 9, cx: 80 },
        { lbl: 'Cube B (2 cm)', s: 64, rim: 9, cx: 205 },
        { lbl: 'Cube C (3 cm)', s: 96, rim: 9, cx: 355 }
      ];
      let g = T(225, 22, 'Cross-section of agar cubes after 10 min in dilute acid', { size: 13, w: 700 });
      cubes.forEach(c => {
        const x = c.cx - c.s / 2, y = 148 - c.s;
        g += `<rect x="${x}" y="${y}" width="${c.s}" height="${c.s}" fill="#f8fafc" stroke="${INK}" stroke-width="2"/>`;
        g += `<rect x="${x + c.rim}" y="${y + c.rim}" width="${c.s - 2 * c.rim}" height="${c.s - 2 * c.rim}" fill="#f472b6" stroke="#be185d" stroke-width="1.2" stroke-dasharray="3 2"/>`;
        g += T(c.cx, 168, c.lbl, { size: 12, w: 700 });
      });
      // Legend
      g += `<rect x="75" y="188" width="14" height="14" fill="#f8fafc" stroke="${INK}" stroke-width="1.4"/>` + T(95, 200, 'Colourless (acid diffused in)', { size: 11, a: 'start' });
      g += `<rect x="265" y="188" width="14" height="14" fill="#f472b6" stroke="#be185d" stroke-width="1.4"/>` + T(285, 200, 'Pink (acid not reached)', { size: 11, a: 'start' });
      const svg = wrap(W, H, g);
      return { title: 'Diffusion into agar cubes', spec: 'B2.16', kind: 'diagram', svg,
        q: 'Which cube has the largest surface area to volume ratio and turns colourless fastest?',
        o: ['Cube A (1 cm)', 'Cube B (2 cm)', 'Cube C (3 cm)', 'All three turn colourless at the same time'],
        x: 'Cube A has SA:V = 6:1 (vs 3:1 for B and 2:1 for C), so acid reaches the centre fastest.' };
    }
    // Visking tubing osmosis osmometer with capillary scale
    const W = 420, H = 260;
    const h1 = r.pick([20, 25]), h2 = h1 + r.pick([35, 45, 55]);
    const py = mm => 126 - (mm / 100) * 90;
    let g = T(210, 20, 'Visking tubing osmosis investigation', { size: 13, w: 700 });
    // Beaker with water
    g += `<rect x="122" y="140" width="140" height="92" fill="#e0f2fe"/>`;
    g += `<path d="M120 120V234H264V120" fill="none" stroke="${INK}" stroke-width="2.2"/>`;
    // Visking bag filled with sucrose solution
    g += `<path d="M174 134C160 156 160 202 174 218H210C224 202 224 156 210 134Z" fill="#fde68a" stroke="${INK}" stroke-width="2" stroke-dasharray="5 3"/>`;
    // Capillary tube
    g += `<rect x="187" y="34" width="10" height="106" fill="#fff" stroke="${INK}" stroke-width="1.8"/>`;
    g += `<rect x="189" y="${py(h2).toFixed(1)}" width="6" height="${(140 - py(h2)).toFixed(1)}" fill="#f59e0b"/>`;
    // Start & end meniscus markers
    g += `<line x1="176" y1="${py(h1).toFixed(1)}" x2="210" y2="${py(h1).toFixed(1)}" stroke="#1d4ed8" stroke-width="1.8" stroke-dasharray="3 2"/>`;
    g += T(170, py(h1) + 4, `Start (${h1} mm)`, { size: 11, w: 700, a: 'end', fill: '#1d4ed8' });
    g += `<line x1="176" y1="${py(h2).toFixed(1)}" x2="210" y2="${py(h2).toFixed(1)}" stroke="#b91c1c" stroke-width="1.8"/>`;
    g += T(170, py(h2) + 4, `30 min (${h2} mm)`, { size: 11, w: 700, a: 'end', fill: '#b91c1c' });
    // Labels
    g += `<line x1="214" y1="178" x2="278" y2="164" stroke="${INK}" stroke-width="1.2"/>` + T(282, 168, 'Visking tubing', { size: 11, w: 700, a: 'start' }) + T(282, 181, '(conc. sucrose)', { size: 10, a: 'start', fill: '#555' });
    g += `<line x1="248" y1="212" x2="278" y2="218" stroke="${INK}" stroke-width="1.2"/>` + T(282, 222, 'Distilled water', { size: 11, w: 700, a: 'start' });
    g += T(205, 44, 'Capillary tube', { size: 11, w: 600, a: 'start' });
    const svg = wrap(W, H, g);
    return { title: 'Visking tubing osmometer', spec: 'B2.17', kind: 'diagram', svg,
      q: 'Why did the liquid level in the capillary tube rise over 30 minutes?',
      o: ['Water moved into the Visking tubing by osmosis down a water potential gradient', 'Sucrose moved out of the Visking tubing by osmosis', 'Water evaporated from the beaker into the tube', 'Air bubbles pushed the sucrose solution up'],
      x: 'Water molecules pass through the partially permeable Visking membrane from high water concentration outside to lower water concentration inside.' };
  };

  /* ---------- Food tests test-tube rack (B2.9) ---------- */
  M.foodtest = r => {
    const W = 450, H = 235;
    const tubes = [
      { id: 'W', reagent: 'Benedict\'s (heated)', col: '#dc2626', lbl: 'Brick-red', pos: 'glucose' },
      { id: 'X', reagent: 'Iodine solution', col: '#1e1b4b', lbl: 'Blue-black', pos: 'starch' },
      { id: 'Y', reagent: 'Biuret reagent', col: '#7e22ce', lbl: 'Lilac / purple', pos: 'protein' },
      { id: 'Z', reagent: 'Benedict\'s (heated)', col: '#38bdf8', lbl: 'Stays blue', pos: 'none' }
    ];
    const order = sh(tubes, r);
    let g = T(225, 22, 'Food test results for four extracts (W, X, Y and Z)', { size: 13, w: 700 });
    order.forEach((t, i) => {
      const cx = 64 + i * 106, ty = 58, tw = 34, th = 104;
      g += `<path d="M${cx - tw / 2} ${ty}V${ty + th - 16}A17 17 0 0 0 ${cx + tw / 2} ${ty + th - 16}V${ty}" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
      g += `<path d="M${cx - tw / 2 + 2} ${ty + 44}V${ty + th - 16}A15 15 0 0 0 ${cx + tw / 2 - 2} ${ty + th - 16}V${ty + 44}Z" fill="${t.col}"/>`;
      g += T(cx, ty - 8, t.id, { size: 15, w: 700 });
      g += T(cx, ty + th + 18, t.lbl, { size: 11, w: 700 });
      g += T(cx, ty + th + 34, t.reagent.split(' ')[0], { size: 10, fill: '#444' });
    });
    const svg = wrap(W, H, g);
    const want = r.pick(order.filter(t => t.pos !== 'none'));
    return { title: 'Food test results', spec: 'B2.9', kind: 'diagram', svg,
      q: `Which tube shows a positive result for ${want.pos}?`,
      o: [want.id, ...order.filter(t => t.id !== want.id).map(t => t.id)],
      x: `Tube ${want.id} turned ${want.lbl.toLowerCase()} with ${want.reagent}, indicating ${want.pos} is present.` };
  };

  /* ---------- Leaf starch test: variegated leaf + foil strip (B2.23) ---------- */
  M.starchleaf = r => {
    const W = 524, H = 225, pid = 'dg' + r.int(0, 1e9);
    const labs = sh(['P', 'Q', 'R', 'S'], r);
    // labs[0]=green lit, labs[1]=white lit, labs[2]=green covered by foil, labs[3]=white covered by foil
    let g = T(262, 20, 'Destarched variegated leaf after 6 hours in bright light', { size: 13, w: 700 });
    g += `<defs><pattern id="${pid}" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.1" fill="#166534"/></pattern></defs>`;
    // Outer white variegated margin
    g += `<ellipse cx="185" cy="122" rx="135" ry="72" fill="#fafaf9" stroke="${INK}" stroke-width="2.2"/>`;
    // Inner green chlorophyll centre (stippled + tinted for greyscale print clarity)
    g += `<ellipse cx="185" cy="122" rx="92" ry="44" fill="#bbf7d0" stroke="#166534" stroke-width="1.5"/>`;
    g += `<ellipse cx="185" cy="122" rx="92" ry="44" fill="url(#${pid})"/>`;
    // Midrib
    g += `<line x1="35" y1="122" x2="320" y2="122" stroke="#166534" stroke-width="1.8"/>`;
    // Black foil strip across middle-right
    g += `<rect x="195" y="44" width="54" height="156" fill="#27272a" stroke="${INK}" stroke-width="2"/>`;
    g += T(222, 38, 'Black foil strip', { size: 11, w: 700 });
    // Callout badges for the 4 regions
    const badge = (x, y, s, dark) => `<circle cx="${x}" cy="${y}" r="11" fill="${dark ? '#fff' : '#111'}" stroke="${INK}" stroke-width="1.5"/>` + T(x, y + 4, s, { size: 12, w: 700, fill: dark ? '#111' : '#fff' });
    g += badge(135, 108, labs[0], false); // green uncovered
    g += badge(120, 64, labs[1], false);  // white uncovered
    g += badge(222, 108, labs[2], true);  // green under foil
    g += badge(222, 64, labs[3], true);   // white under foil
    // Key on right
    g += `<rect x="336" y="74" width="16" height="14" fill="#bbf7d0" stroke="#166534"/><rect x="336" y="74" width="16" height="14" fill="url(#${pid})"/>` + T(358, 85, 'Green (chlorophyll)', { size: 10, a: 'start' });
    g += `<rect x="336" y="98" width="16" height="14" fill="#fafaf9" stroke="${INK}"/>` + T(358, 109, 'White edge (no chlorophyll)', { size: 10, a: 'start' });
    g += `<rect x="336" y="122" width="16" height="14" fill="#27272a" stroke="${INK}"/>` + T(358, 133, 'Foil (blocks light)', { size: 10, a: 'start' });
    g += T(262, 214, 'Not to scale', { size: 10, fill: '#555' });
    const svg = wrap(W, H, g);
    const mode = r.hard ? 2 : r.int(0, 1);
    if (mode === 0) return { title: 'Leaf starch investigation', spec: 'B2.23', kind: 'diagram', svg,
      q: 'After decolourising in ethanol, iodine solution is added. Which labelled region turns blue-black?',
      o: [labs[0], labs[1], labs[2], labs[3]],
      x: `Only region ${labs[0]} has both chlorophyll (green centre) and light (uncovered), so it photosynthesises and makes starch.` };
    if (mode === 1) return { title: 'Leaf starch investigation', spec: 'B2.23', kind: 'diagram', svg,
      q: 'Why is the leaf heated in ethanol inside a hot water bath before adding iodine solution?',
      o: ['To remove green chlorophyll safely without igniting flammable ethanol', 'To soften the waxy cuticle so starch can diffuse out into the water', 'To denature leaf enzymes after boiling in ethanol over a naked flame', 'To bleach starch grains white so iodine turns from blue-black to orange'],
      x: 'Hot ethanol extracts green chlorophyll so the iodine colour change shows clearly; a water bath is essential because ethanol vapour is highly flammable.' };
    return { title: 'Leaf starch investigation', spec: 'B2.23', kind: 'diagram', svg,
      q: 'Which pair of regions should be compared to prove that chlorophyll is needed for starch production?',
      o: [`${labs[0]} and ${labs[1]}`, `${labs[0]} and ${labs[2]}`, `${labs[1]} and ${labs[3]}`, `${labs[2]} and ${labs[3]}`],
      x: `Regions ${labs[0]} (green) and ${labs[1]} (white) both received bright light, so only the presence of chlorophyll differs between them.` };
  };

  /* ---------- Seed germination conditions: 4 tubes (B3.5) ---------- */
  M.germinate = r => {
    const W = 450, H = 240;
    const conds = [
      { key: 'ok', top: 'Open to air', mid: 'Wet cotton wool', temp: '20 °C', oil: false, dry: false },
      { key: 'dry', top: 'Open to air', mid: 'Dry cotton wool', temp: '20 °C', oil: false, dry: true },
      { key: 'noO2', top: 'Oil layer', mid: 'Boiled cooled water', temp: '20 °C', oil: true, dry: false },
      { key: 'cold', top: 'Open to air', mid: 'Wet cotton wool', temp: '4 °C (fridge)', oil: false, dry: false }
    ];
    const order = sh(conds, r), ids = ['A', 'B', 'C', 'D'];
    order.forEach((c, i) => { c.id = ids[i]; });
    let g = T(225, 20, 'Investigating the conditions needed for seed germination', { size: 13, w: 700 });
    order.forEach((c, i) => {
      const cx = 62 + i * 108, ty = 48, tw = 40, th = 112;
      g += T(cx, ty - 8, `Tube ${c.id}`, { size: 13, w: 700 });
      g += `<path d="M${cx - tw / 2} ${ty}V${ty + th - 18}A20 20 0 0 0 ${cx + tw / 2} ${ty + th - 18}V${ty}" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
      if (c.oil) {
        g += `<rect x="${cx - tw / 2 + 2}" y="${ty + 46}" width="${tw - 4}" height="46" fill="#dbeafe"/>`;
        g += `<rect x="${cx - tw / 2 + 2}" y="${ty + 36}" width="${tw - 4}" height="10" fill="#fde047" stroke="${INK}" stroke-width="1"/>`;
        g += T(cx, ty + 31, 'Oil layer', { size: 9.5, w: 700 });
      }
      // Cotton wool / base + 3 seeds
      g += `<ellipse cx="${cx}" cy="${ty + th - 16}" rx="16" ry="10" fill="${c.dry ? '#f5f5f4' : '#bfdbfe'}" stroke="#555" stroke-dasharray="${c.dry ? '3 2' : 'none'}"/>`;
      [-8, 0, 8].forEach(dx => { g += `<ellipse cx="${cx + dx}" cy="${ty + th - 22}" rx="3.5" ry="2.5" fill="#78350f"/>`; });
      g += T(cx, ty + th + 15, c.mid, { size: 9.5, w: 600 });
      g += T(cx, ty + th + 29, c.temp, { size: 10, w: 700 });
    });
    const svg = wrap(W, H, g);
    const okT = order.find(c => c.key === 'ok'), oilT = order.find(c => c.key === 'noO2'), coldT = order.find(c => c.key === 'cold'), dryT = order.find(c => c.key === 'dry');
    const mode = r.hard ? 2 : r.int(0, 1);
    if (mode === 0) return { title: 'Seed germination tubes', spec: 'B3.5', kind: 'diagram', svg,
      q: 'In which tube will the seeds germinate?',
      o: [`Tube ${okT.id}`, ...order.filter(c => c.id !== okT.id).map(c => `Tube ${c.id}`)],
      x: `Seeds need water, oxygen and warmth (WOW). Only Tube ${okT.id} has wet cotton wool, oxygen from the air and a warm 20 °C temperature.` };
    if (mode === 1) return { title: 'Seed germination tubes', spec: 'B3.5', kind: 'diagram', svg,
      q: `Why is a layer of oil placed on top of the boiled cooled water in Tube ${oilT.id}?`,
      o: ['To stop oxygen from the air dissolving back into the boiled water', 'To trap thermal energy so the seeds stay at exactly 20 °C', 'To provide lipid food reserves for the germinating embryos', 'To stop water evaporating from the surface of the test tube'],
      x: 'Boiling drives dissolved oxygen out of the water, and the floating oil layer prevents atmospheric oxygen re-entering.' };
    return { title: 'Seed germination tubes', spec: 'B3.5', kind: 'diagram', svg,
      q: 'Which two tubes should be compared to investigate whether a warm temperature is required for germination?',
      o: [`Tube ${okT.id} and Tube ${coldT.id}`, `Tube ${okT.id} and Tube ${dryT.id}`, `Tube ${oilT.id} and Tube ${coldT.id}`, `Tube ${dryT.id} and Tube ${coldT.id}`],
      x: `Tubes ${okT.id} and ${coldT.id} both have water and oxygen; only temperature differs (20 °C vs 4 °C), making it a valid comparison.` };
  };

  /* ---------- Salt preparation sequence: CuO + H2SO4 -> CuSO4.5H2O (C2.39 / C2.42) ---------- */
  M.saltprep = r => {
    const W = 468, H = 210;
    const stages = [
      ['Stage 1', 'Warm acid +', 'excess CuO'],
      ['Stage 2', 'Filter off', 'unreacted CuO'],
      ['Stage 3', 'Heat filtrate on', 'water bath & cool'],
      ['Stage 4', 'Filter crystals &', 'pat dry on paper']
    ];
    let g = T(W / 2, 20, 'Preparing pure, dry hydrated copper(II) sulfate crystals', { size: 13, w: 700 });
    stages.forEach(([st, l1, l2], i) => {
      const x = 12 + i * 114, y = 38, w = 96, h = 144;
      g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#fafaf9" stroke="${INK}" stroke-width="1.6"/>`;
      g += T(x + w / 2, y + 18, st, { size: 12, w: 700 });
      const cx = x + w / 2;
      if (i === 0) {
        g += `<path d="M${cx - 22} 72V122H${cx + 22}V72" fill="#bfdbfe" stroke="${INK}" stroke-width="1.8"/>`;
        [-10, -2, 6, 12].forEach(dx => { g += `<circle cx="${cx + dx}" cy="117" r="3" fill="#111"/>`; });
        g += `<line x1="${cx - 14}" y1="64" x2="${cx + 10}" y2="116" stroke="${INK}" stroke-width="2"/>`;
      } else if (i === 1) {
        g += `<polygon points="${cx - 22},68 ${cx + 22},68 ${cx},98" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`;
        g += `<line x1="${cx}" y1="98" x2="${cx}" y2="112" stroke="${INK}" stroke-width="2"/>`;
        g += `<circle cx="${cx}" cy="88" r="4" fill="#111"/>`;
        g += `<path d="M${cx - 16} 106L${cx - 22} 126H${cx + 22}L${cx + 16} 106" fill="#93c5fd" stroke="${INK}" stroke-width="1.6"/>`;
      } else if (i === 2) {
        g += `<path d="M${cx - 24} 78Q${cx} 98 ${cx + 24} 78Z" fill="#60a5fa" stroke="${INK}" stroke-width="1.6"/>`;
        g += `<rect x="${cx - 18}" y="90" width="36" height="34" fill="#e0f2fe" stroke="${INK}" stroke-width="1.6"/>`;
      } else {
        g += `<rect x="${cx - 26}" y="94" width="52" height="16" fill="#fff" stroke="${INK}" stroke-width="1.4"/>`;
        [-10, 0, 10].forEach(dx => { g += `<polygon points="${cx + dx},88 ${cx + dx + 6},94 ${cx + dx},100 ${cx + dx - 6},94" fill="#2563eb" stroke="${INK}" stroke-width="1"/>`; });
      }
      g += T(cx, y + 114, l1, { size: 9.5, w: 600 }) + T(cx, y + 128, l2, { size: 9.5, w: 600 });
      if (i < 3) g += arrow(x + w + 3, y + h / 2, x + w + 15, y + h / 2, INK, 1.8);
    });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Preparing soluble salt crystals', spec: 'C2.42', kind: 'diagram', svg,
      q: 'Why is the blue solution in Stage 3 heated gently on a water bath to the crystallisation point rather than boiled completely dry?',
      o: ['Boiling to dryness drives off water of crystallisation, leaving white anhydrous powder', 'Boiling to dryness reforms insoluble black copper(II) oxide and sulfuric acid', 'Strong heating evaporates copper(II) ions into the air alongside steam', 'Gentle heating converts soluble copper(II) sulfate into insoluble copper metal'],
      x: 'Hydrated copper(II) sulfate crystals (CuSO₄·5H₂O) lose their water of crystallisation if heated strongly to dryness, turning into white anhydrous CuSO₄.' };
    if (r.int(0, 1)) return { title: 'Preparing soluble salt crystals', spec: 'C2.39', kind: 'diagram', svg,
      q: 'Why is excess copper(II) oxide added to the warm dilute sulfuric acid in Stage 1?',
      o: ['To ensure every H⁺ ion in the acid reacts completely so no acid contaminates the filtrate', 'To make sure all the black copper(II) oxide dissolves completely into the solution', 'To act as a solid catalyst that lowers the activation energy of neutralisation', 'To raise the boiling point of the solution during evaporation in Stage 3'],
      x: 'Using excess insoluble base guarantees all the sulfuric acid is neutralised; the leftover unreacted solid is easily removed by filtration in Stage 2.' };
    return { title: 'Preparing soluble salt crystals', spec: 'C2.39', kind: 'diagram', svg,
      q: 'What remains in the filter paper as the residue during Stage 2?',
      o: ['Unreacted insoluble black copper(II) oxide', 'Pure blue hydrated copper(II) sulfate crystals', 'Unreacted dilute sulfuric acid solution', 'Dissolved copper(II) and sulfate ions'],
      x: 'Copper(II) oxide is insoluble so the excess stays trapped in the filter paper as residue, while aqueous copper(II) sulfate passes through as the filtrate.' };
  };

  /* ---------- Chemical ion & gas test bench (C2.44 / C2.47 / C2.48) ---------- */
  M.iontest = r => {
    const W = 450, H = 230;
    const mode = r.hard ? 2 : r.int(0, 1);
    const sets = [
      { spec: 'C2.44', title: 'Gas tests in four test tubes', ask: 'Which tube gives a positive test for', items: [
        { target: 'chlorine gas', obs: 'Damp blue litmus', res: 'Turns red then white', fill: '#fef9c3' },
        { target: 'oxygen gas', obs: 'Glowing splint', res: 'Relights brightly', fill: '#f8fafc' },
        { target: 'carbon dioxide', obs: 'Limewater shaken', res: 'Turns cloudy white', fill: '#e2e8f0' },
        { target: 'ammonia gas', obs: 'Damp red litmus', res: 'Turns blue', fill: '#dbeafe' }
      ]},
      { spec: 'C2.47', title: 'Adding aqueous sodium hydroxide (NaOH) to four solutions', ask: 'Which tube contains', items: [
        { target: 'copper(II) ions (Cu²⁺)', obs: '+ NaOH(aq)', res: 'Blue precipitate', fill: '#60a5fa' },
        { target: 'iron(II) ions (Fe²⁺)', obs: '+ NaOH(aq)', res: 'Green precipitate', fill: '#86efac' },
        { target: 'iron(III) ions (Fe³⁺)', obs: '+ NaOH(aq)', res: 'Red-brown ppt.', fill: '#b45309' },
        { target: 'ammonium ions (NH₄⁺)', obs: '+ NaOH, warmed', res: 'No ppt., pungent gas', fill: '#f8fafc' }
      ]},
      { spec: 'C2.48', title: 'Halide and anion tests on four unknown solutions', ask: 'Which tube shows the presence of', items: [
        { target: 'bromide ions (Br⁻)', obs: 'HNO₃ + AgNO₃', res: 'Cream precipitate', fill: '#fef3c7' },
        { target: 'chloride ions (Cl⁻)', obs: 'HNO₃ + AgNO₃', res: 'White precipitate', fill: '#f8fafc' },
        { target: 'iodide ions (I⁻)', obs: 'HNO₃ + AgNO₃', res: 'Yellow precipitate', fill: '#fde047' },
        { target: 'no halide ions', obs: 'HNO₃ + AgNO₃', res: 'Remains colourless', fill: '#e0f2fe' }
      ]}
    ][mode];
    const order = sh(sets.items, r), ids = ['P', 'Q', 'R', 'S'];
    order.forEach((it, i) => { it.id = ids[i]; });
    let g = T(225, 20, sets.title, { size: 12.5, w: 700 });
    order.forEach((it, i) => {
      const cx = 62 + i * 108, ty = 52, tw = 36, th = 102;
      g += T(cx, ty - 8, `Tube ${it.id}`, { size: 13, w: 700 });
      g += `<path d="M${cx - tw / 2} ${ty}V${ty + th - 16}A18 18 0 0 0 ${cx + tw / 2} ${ty + th - 16}V${ty}" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
      g += `<path d="M${cx - tw / 2 + 2} ${ty + 42}V${ty + th - 16}A16 16 0 0 0 ${cx + tw / 2 - 2} ${ty + th - 16}V${ty + 42}Z" fill="${it.fill}" stroke="#666" stroke-width="0.8"/>`;
      g += T(cx, ty + th + 16, it.obs, { size: 9.5, fill: '#444' });
      g += T(cx, ty + th + 31, it.res, { size: 10, w: 700 });
    });
    const svg = wrap(W, H, g);
    const want = r.pick(order.filter(x => x.target !== 'no halide ions'));
    if (mode === 2) return { title: 'Halide ion tests', spec: 'C2.48', kind: 'diagram', svg,
      q: `Which tube shows ${want.target}, and why was dilute nitric acid added before silver nitrate?`,
      o: [`Tube ${want.id}; nitric acid removes carbonate ions without adding Cl⁻ ions`, `Tube ${want.id}; hydrochloric acid would neutralise the silver ions`, `Tube ${order.find(x => x.id !== want.id).id}; nitric acid oxidises the halide into a halogen gas`, `Tube ${order.filter(x => x.id !== want.id)[1].id}; nitric acid acts as a catalyst for precipitation`],
      x: `Tube ${want.id} gives a ${want.res.toLowerCase()} with AgNO₃. Dilute HNO₃ removes interfering carbonate ions; HCl must never be used because it introduces Cl⁻ ions.` };
    return { title: 'Chemical tests', spec: sets.spec, kind: 'diagram', svg,
      q: `${sets.ask} ${want.target}?`,
      o: [`Tube ${want.id}`, ...order.filter(x => x.id !== want.id).map(x => `Tube ${x.id}`)],
      x: `Tube ${want.id} (${want.obs} → ${want.res.toLowerCase()}) positively identifies ${want.target}.` };
  };

  /* ---------- Addition polymer monomer <-> repeat unit (C4.46) ---------- */
  M.polymer = r => {
    const W = 450, H = 225;
    const mons = [
      { name: 'ethene', a: 'H', b: 'H', c: 'H', d: 'H', wrongD: 'CH₃' },
      { name: 'propene', a: 'H', b: 'H', c: 'H', d: 'CH₃', wrongD: 'Cl' },
      { name: 'chloroethene', a: 'H', b: 'H', c: 'H', d: 'Cl', wrongD: 'F' },
      { name: 'tetrafluoroethene', a: 'F', b: 'F', c: 'F', d: 'F', wrongD: 'H' }
    ];
    const m = r.pick(mons);
    // Draw 4 candidate repeat units P, Q, R, S
    const drawUnit = (cx, cy, lbl, dbl, ext, topR, botR) => {
      let s = T(cx, cy - 42, lbl, { size: 13, w: 700 });
      // C-C or C=C
      if (dbl) s += `<line x1="${cx - 14}" y1="${cy - 3}" x2="${cx + 14}" y2="${cy - 3}" stroke="${INK}" stroke-width="2"/><line x1="${cx - 14}" y1="${cy + 3}" x2="${cx + 14}" y2="${cy + 3}" stroke="${INK}" stroke-width="2"/>`;
      else s += `<line x1="${cx - 14}" y1="${cy}" x2="${cx + 14}" y2="${cy}" stroke="${INK}" stroke-width="2"/>`;
      s += T(cx - 20, cy + 4, 'C', { size: 12, w: 700 }) + T(cx + 20, cy + 4, 'C', { size: 12, w: 700 });
      // Vertical bonds
      s += `<line x1="${cx - 20}" y1="${cy - 8}" x2="${cx - 20}" y2="${cy - 18}" stroke="${INK}" stroke-width="1.6"/>` + T(cx - 20, cy - 22, m.a, { size: 11 });
      s += `<line x1="${cx - 20}" y1="${cy + 8}" x2="${cx - 20}" y2="${cy + 18}" stroke="${INK}" stroke-width="1.6"/>` + T(cx - 20, cy + 29, m.b, { size: 11 });
      s += `<line x1="${cx + 20}" y1="${cy - 8}" x2="${cx + 20}" y2="${cy - 18}" stroke="${INK}" stroke-width="1.6"/>` + T(cx + 20, cy - 22, topR, { size: 11 });
      s += `<line x1="${cx + 20}" y1="${cy + 8}" x2="${cx + 20}" y2="${cy + 18}" stroke="${INK}" stroke-width="1.6"/>` + T(cx + 20, cy + 29, botR, { size: 11 });
      // Continuation bonds
      if (ext) s += `<line x1="${cx - 44}" y1="${cy}" x2="${cx - 27}" y2="${cy}" stroke="${INK}" stroke-width="1.8"/><line x1="${cx + 27}" y1="${cy}" x2="${cx + 44}" y2="${cy}" stroke="${INK}" stroke-width="1.8"/>`;
      // Brackets
      s += `<path d="M${cx - 34} ${cy - 32}H${cx - 38}V${cy + 34}H${cx - 34}" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
      s += `<path d="M${cx + 34} ${cy - 32}H${cx + 38}V${cy + 34}H${cx + 34}" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
      return s;
    };
    const variants = sh([
      { ok: true, dbl: false, ext: true, topR: m.c, botR: m.d },
      { ok: false, dbl: true, ext: true, topR: m.c, botR: m.d },
      { ok: false, dbl: false, ext: false, topR: m.c, botR: m.d },
      { ok: false, dbl: false, ext: true, topR: m.c, botR: m.wrongD }
    ], r);
    const ids = ['P', 'Q', 'R', 'S'];
    let g = T(225, 20, `Repeat unit candidates for poly(${m.name})`, { size: 13, w: 700 });
    variants.forEach((v, i) => { v.id = ids[i]; g += drawUnit(60 + i * 110, 128, ids[i], v.dbl, v.ext, v.topR, v.botR); });
    const svg = wrap(W, H, g);
    const right = variants.find(v => v.ok), dblTrap = variants.find(v => v.dbl);
    if (r.hard) return { title: 'Addition polymer repeat units', spec: 'C4.46', kind: 'diagram', svg,
      q: `Why is structure ${dblTrap.id} an incorrect repeat unit for poly(${m.name})?`,
      o: ['The C=C double bond must open into a C–C single bond when monomers join', 'Addition polymers never have extension bonds passing through the brackets', 'Polymerisation removes two hydrogen atoms to create a C≡C triple bond', 'Repeat units only ever contain one carbon atom inside the brackets'],
      x: `During addition polymerisation the C=C double bond opens so carbon atoms link into a saturated C–C backbone; ${right.id} is the correct repeat unit.` };
    return { title: 'Addition polymer repeat units', spec: 'C4.46', kind: 'diagram', svg,
      q: `Which diagram (P, Q, R or S) shows the correct repeat unit of poly(${m.name})?`,
      o: [right.id, ...variants.filter(v => !v.ok).map(v => v.id)],
      x: `Structure ${right.id} has a C–C single bond in the backbone, the four original groups attached, and continuation bonds extending through the brackets.` };
  };

  /* ---------- Thermal radiation & conduction experiment (P4.8 / P4.9) ---------- */
  M.thermal = r => {
    const W = 440, H = 220;
    if (r.hard) {
      // Conduction rods with drawing pins held by wax
      const rods = sh([
        { mat: 'Copper', rank: 1 },
        { mat: 'Aluminium', rank: 2 },
        { mat: 'Iron', rank: 3 },
        { mat: 'Glass', rank: 4 }
      ], r);
      const ids = ['P', 'Q', 'R', 'S'];
      let g = T(220, 20, 'Equal-sized rods heated equally at one end (wax + pin at far end)', { size: 11, w: 700 });
      // Flame on left
      g += `<path d="M52 175Q38 140 52 110Q66 140 52 175Z" fill="#fb923c" stroke="${INK}" stroke-width="1.5"/>` + T(52, 192, 'Bunsen flame', { size: 10, w: 700 });
      rods.forEach((rd, i) => {
        rd.id = ids[i];
        const y = 56 + i * 34;
        g += `<rect x="52" y="${y}" width="230" height="10" fill="${rd.mat === 'Glass' ? '#fff' : '#d4d4d8'}" stroke="${INK}" stroke-width="1.5"/>`;
        // Wax blob + pin at x=272
        g += `<circle cx="272" cy="${y + 12}" r="4" fill="#fde047" stroke="${INK}"/>`;
        g += `<line x1="272" y1="${y + 16}" x2="272" y2="${y + 26}" stroke="${INK}" stroke-width="2"/><line x1="267" y1="${y + 26}" x2="277" y2="${y + 26}" stroke="${INK}" stroke-width="2"/>`;
        g += T(296, y + 9, `Rod ${rd.id}: ${rd.mat}`, { size: 11, w: 700, a: 'start' });
      });
      g += T(220, 212, 'All rods have the same length and diameter', { size: 10, fill: '#555' });
      const svg = wrap(W, H, g);
      const best = rods.find(x => x.rank === 1);
      return { title: 'Thermal conduction in solids', spec: 'P4.9', kind: 'diagram', svg,
        q: 'On which rod does the wax melt and release the drawing pin first, and why?',
        o: [`Rod ${best.id} (${best.mat}), because delocalised electrons transfer kinetic energy rapidly`, `Rod ${rods.find(x => x.mat === 'Glass').id} (Glass), because transparent solids let infrared pass straight through`, `Rod ${rods.find(x => x.mat === 'Iron').id} (Iron), because magnetic metals trap heat at the cool end`, `All four pins fall together because every rod has identical dimensions`],
        x: `Copper (Rod ${best.id}) is the best thermal conductor here: free delocalised electrons collide and transfer energy rapidly along the rod.` };
    }
    // Leslie cube: matt black vs shiny silver faces with equidistant thermometers X and Y
    const blackLeft = r.int(0, 1) === 1;
    const leftLbl = blackLeft ? 'Matt black face' : 'Shiny silver face', rightLbl = blackLeft ? 'Shiny silver face' : 'Matt black face';
    let g = T(220, 20, 'Leslie cube filled with boiling water at 100 °C', { size: 13, w: 700 });
    // Cube split in middle
    g += `<rect x="150" y="64" width="70" height="100" fill="${blackLeft ? '#18181b' : '#f4f4f5'}" stroke="${INK}" stroke-width="2"/>`;
    g += `<rect x="220" y="64" width="70" height="100" fill="${blackLeft ? '#f4f4f5' : '#18181b'}" stroke="${INK}" stroke-width="2"/>`;
    g += T(214, 56, leftLbl, { size: 10.5, w: 700, a: 'end' }) + T(226, 56, rightLbl, { size: 10.5, w: 700, a: 'start' });
    // Thermometers X (x=96) and Y (x=344) with distance markers 5 cm
    [[96, 'Thermometer X', 150], [344, 'Thermometer Y', 290]].forEach(([tx, tl, edge]) => {
      g += `<rect x="${tx - 4}" y="70" width="8" height="82" rx="4" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`;
      g += `<circle cx="${tx}" cy="154" r="7" fill="#dc2626" stroke="${INK}" stroke-width="1.5"/>`;
      g += `<line x1="${Math.min(tx, edge) + 8}" y1="114" x2="${Math.max(tx, edge) - 4}" y2="114" stroke="#555" stroke-dasharray="3 2"/>`;
      g += T((tx + edge) / 2, 108, '5 cm', { size: 10, w: 700 });
      g += T(tx, 182, tl, { size: 11, w: 700 });
    });
    g += T(220, 208, 'Not to scale', { size: 10, fill: '#555' });
    const svg = wrap(W, H, g);
    const fast = blackLeft ? 'Thermometer X' : 'Thermometer Y', slow = blackLeft ? 'Thermometer Y' : 'Thermometer X';
    if (r.int(0, 1)) return { title: 'Infrared emission (Leslie cube)', spec: 'P4.8', kind: 'diagram', svg,
      q: 'Which thermometer shows the faster temperature rise, and why?',
      o: [`${fast}, because matt black surfaces are the best emitters of infrared radiation`, `${slow}, because shiny silver surfaces reflect extra heat out of the cube`, `${fast}, because black metal conducts warm air currents faster than silver`, 'Both rise equally because the boiling water inside is at one uniform temperature'],
      x: `At the same temperature, a matt black surface emits infrared radiation at a much higher rate than a shiny silver surface, heating ${fast} faster.` };
    return { title: 'Investigating thermal radiation', spec: 'P4.9', kind: 'diagram', svg,
      q: 'Why must Thermometer X and Thermometer Y be placed the exact same distance (5 cm) from the cube?',
      o: ['Distance is a control variable because radiation intensity drops further from the surface', 'Distance is the dependent variable measured to calculate the rate of conduction', 'Placing one thermometer closer would change the boiling point of water inside', 'Keeping equal distances prevents convection currents rising above the cube lid'],
      x: 'Infrared intensity decreases with distance from the emitter, so distance must be kept constant for a valid comparison of surface finish.' };
  };

  /* ---------- Electromagnetic induction & a.c. generator (P6.15 / P6.16) ---------- */
  M.generator = r => {
    const W = 440, H = 215;
    if (r.int(0, 2) === 2 && !r.hard) {
      // Rotating coil between N and S poles (P6.16)
      let g = T(220, 20, 'Coil rotating steadily between two permanent magnetic poles', { size: 13, w: 700 });
      g += `<rect x="44" y="68" width="64" height="84" fill="#d4d4d8" stroke="${INK}" stroke-width="2"/>` + T(76, 116, 'N', { size: 20, w: 700 });
      g += `<rect x="332" y="68" width="64" height="84" fill="#f4f4f5" stroke="${INK}" stroke-width="2"/>` + T(364, 116, 'S', { size: 20, w: 700 });
      // Field lines N -> S
      [84, 110, 136].forEach(y => { g += arrow(112, y, 326, y, '#666', 1.2); });
      // Tilted rectangular coil
      g += `<polygon points="155,78 275,64 285,142 165,156" fill="none" stroke="${INK}" stroke-width="3"/>`;
      g += `<path d="M205 48A24 12 0 1 1 235 48" fill="none" stroke="${INK}" stroke-width="1.8"/>` + arrowHead(237, 50, 35, INK, 7);
      g += T(220, 186, 'Slip rings connect the coil to an oscilloscope', { size: 11, fill: '#444' });
      const svg = wrap(W, H, g);
      return { title: 'Simple a.c. generator', spec: 'P6.16', kind: 'diagram', svg,
        q: 'Why does the induced voltage reverse direction every half turn as the coil rotates?',
        o: ['Each side of the coil cuts the magnetic field lines in the opposite direction every half turn', 'The north and south poles of the permanent magnets swap polarity every half turn', 'Resistance in the copper wire reverses the charge on the electrons every half turn', 'Friction at the slip rings momentarily stops the current flowing at horizontal positions'],
        x: 'During one half turn a side of the coil moves up through the field; in the next half turn that same side moves down, reversing the induced voltage (a.c.).' };
    }
    // Bar magnet & solenoid connected to sensitive centre-zero meter (P6.15)
    const pole = r.pick(['N', 'S']), other = pole === 'N' ? 'S' : 'N';
    let g = T(220, 20, 'Bar magnet pushed into a coil connected to a centre-zero meter', { size: 11.5, w: 700 });
    // Magnet on left
    g += `<rect x="36" y="84" width="52" height="34" fill="#f4f4f5" stroke="${INK}" stroke-width="2"/>` + T(62, 106, other, { size: 15, w: 700 });
    g += `<rect x="88" y="84" width="52" height="34" fill="#d4d4d8" stroke="${INK}" stroke-width="2"/>` + T(114, 106, pole, { size: 15, w: 700 });
    g += arrow(146, 101, 184, 101, INK, 2.2) + T(165, 91, 'push in', { size: 11, w: 700 });
    // Solenoid coil
    g += `<rect x="194" y="80" width="124" height="42" rx="4" fill="#fafaf9" stroke="${INK}" stroke-width="1.6"/>`;
    for (let x = 206; x <= 306; x += 20) g += `<path d="M${x} 80C${x + 8} 80 ${x + 8} 122 ${x + 14} 122" fill="none" stroke="${INK}" stroke-width="2"/>`;
    // Wires to centre-zero meter
    g += `<polyline points="206,122 206,168 240,168" fill="none" stroke="${INK}" stroke-width="1.8"/>`;
    g += `<polyline points="306,122 306,168 272,168" fill="none" stroke="${INK}" stroke-width="1.8"/>`;
    g += `<circle cx="256" cy="168" r="18" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
    g += `<line x1="256" y1="178" x2="266" y2="156" stroke="${INK}" stroke-width="2"/>` + T(256, 144, '0', { size: 10, w: 700 }) + T(256, 202, 'Sensitive meter (mV)', { size: 11, w: 600 });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Electromagnetic induction', spec: 'P6.15', kind: 'diagram', svg,
      q: `Pushing the ${pole} pole into the coil deflects the meter needle to the right (+4 mV). Which action gives a larger deflection to the left?`,
      o: [`Pulling the ${pole} pole rapidly out of the same end of the coil`, `Pushing the ${pole} pole into the coil much more rapidly`, `Holding a stronger ${other} pole completely still inside the coil`, `Pushing the ${other} pole very slowly out of the coil`],
      x: `Pulling the ${pole} pole out reverses the direction of field-line cutting (deflecting left), and moving it rapidly increases the rate of cutting so induced voltage > 4 mV.` };
    return { title: 'Electromagnetic induction', spec: 'P6.15', kind: 'diagram', svg,
      q: 'What does the sensitive meter read if the magnet is held completely stationary inside the coil?',
      o: ['0 mV, because no magnetic field lines are being cut', 'A steady positive reading for as long as the magnet stays inside', 'An alternating reading that flips left and right every second', 'Double the peak reading because the whole magnet is enclosed'],
      x: 'Voltage is induced only while the magnetic field through the coil is changing (lines being cut); stationary magnet = zero induced voltage.' };
  };

  /* ---------- EM spectrum speed & hazard boundary (P3c: P3.10 / P3.13) ---------- */
  M.emhazard = r => {
    const W = 450, H = 205;
    const bands = ['Radio', 'Microwave', 'Infrared', 'Visible', 'UV', 'X-ray', 'Gamma'];
    let g = T(225, 20, 'Electromagnetic spectrum in free space (vacuum)', { size: 13, w: 700 });
    g += `<defs><pattern id="ionHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#991b1b" stroke-width="1.4"/></pattern></defs>`;
    bands.forEach((b, i) => {
      const x = 18 + i * 59, ion = i >= 4;
      g += `<rect x="${x}" y="52" width="59" height="44" fill="${ion ? '#fee2e2' : '#f4f4f5'}" stroke="${INK}" stroke-width="1.5"/>`;
      if (ion) g += `<rect x="${x}" y="52" width="59" height="44" fill="url(#ionHatch)" opacity="0.35"/>`;
      g += T(x + 29.5, 78, b, { size: 10.5, w: 700 });
    });
    // Brackets for Non-ionising vs Ionising
    g += `<path d="M20 104V112H252V104" fill="none" stroke="${INK}" stroke-width="1.5"/>` + T(136, 127, 'Non-ionising (heating effects)', { size: 10.5, w: 700 });
    g += `<path d="M256 104V112H429V104" fill="none" stroke="${INK}" stroke-width="1.5"/>` + T(342, 127, 'Ionising (DNA mutation / cell damage)', { size: 10.5, w: 700 });
    // Wavelength & frequency arrows
    g += arrow(425, 38, 25, 38, INK, 1.6) + T(225, 34, 'Increasing wavelength (λ)', { size: 10, w: 600 });
    g += arrow(25, 152, 425, 152, INK, 1.6) + T(225, 168, 'Increasing frequency (f)', { size: 10, w: 600 });
    g += T(225, 192, 'Not to scale', { size: 10, fill: '#555' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'EM spectrum hazards', spec: 'P3.13', kind: 'diagram', svg,
      q: 'Why can excessive exposure to X-rays or gamma rays cause cancer, whereas microwaves instead cause internal heating?',
      o: ['X-rays and gamma rays have high frequencies that ionise atoms and mutate DNA, whereas microwaves are non-ionising', 'X-rays and gamma rays travel faster than 3.0 × 10⁸ m/s in tissue, whereas microwaves travel at the speed of sound', 'Microwaves have shorter wavelengths than gamma rays so they stop in dead skin cells without reaching organs', 'Gamma rays heat water molecules by conduction, whereas microwaves strip protons out of atomic nuclei'],
      x: 'High-frequency UV, X-rays and gamma rays are ionising radiations that damage/mutate cellular DNA; lower-frequency microwaves are non-ionising and heat internal water molecules.' };
    const p1 = r.pick(['Radio waves', 'Microwaves', 'Infrared waves']), p2 = r.pick(['Ultraviolet waves', 'X-rays', 'Gamma rays']);
    return { title: 'EM spectrum in free space', spec: 'P3.10', kind: 'diagram', svg,
      q: `${p1} and ${p2.toLowerCase()} both travel from the Sun through space (a vacuum). How do their speeds compare?`,
      o: ['Both travel at 3.0 × 10⁸ m/s because all EM waves share the same speed in free space', `${p2} travel faster because higher-frequency waves move faster in a vacuum`, `${p1} travel faster because longer wavelengths take bigger steps each second`, 'Neither can travel through a vacuum because waves require air particles to oscillate'],
      x: 'All seven regions of the electromagnetic spectrum are transverse waves that travel at the exact same speed (3.0 × 10⁸ m/s) in a vacuum.' };
  };

  /* ---------- Optical fibre & 45° prism TIR (P3d: P3.20) ---------- */
  M.fibreprism = r => {
    const W = 430, H = 210;
    if (r.hard) {
      // 45-90-45 glass prism (critical angle 42°)
      let g = T(215, 20, 'Light ray entering a 45°–90°–45° glass prism (critical angle = 42°)', { size: 11, w: 700 });
      g += `<polygon points="135,52 295,212 135,212" transform="translate(0,-22)" fill="#e0f2fe" stroke="${INK}" stroke-width="2"/>`;
      // Incident horizontal ray hitting hypotenuse at (215, 110)
      g += rayLine([55, 110], [215, 110]);
      // Normal to hypotenuse (slope +1, so normal slope -1: angle 45° / 225°)
      g += `<line x1="183" y1="142" x2="247" y2="78" stroke="#555" stroke-dasharray="4 3"/>` + T(255, 76, 'normal', { size: 10.5, a: 'start' });
      // Reflected ray straight down
      g += rayLine([215, 110], [215, 202]);
      g += T(194, 103, '45°', { size: 11, w: 700 }) + T(143, 178, 'Glass (c = 42°)', { size: 10.5, w: 600, a: 'start' });
      const svg = wrap(W, H, g);
      return { title: 'Total internal reflection in a prism', spec: 'P3.20', kind: 'diagram', svg,
        q: 'Why does the ray turn through 90° inside the glass prism without any light refracting out into the air at the slanted face?',
        o: ['The ray hits the glass–air boundary at 45°, exceeding the 42° critical angle so total internal reflection occurs', 'The ray hits the slanted face along the 90° normal, so it slows down and bends straight downwards', '45° is smaller than the 42° critical angle, so all the light refracts inwards towards the normal', 'The slanted glass surface is coated in opaque black paint that absorbs refracted light rays'],
        x: 'Inside the denser glass, the ray strikes the hypotenuse at i = 45° to the normal; since 45° > c (42°), total internal reflection reflects it at r = 45° (a 90° turn).' };
    }
    // Optical fibre core
    let g = T(215, 20, 'Light ray travelling along a glass optical fibre core', { size: 13, w: 700 });
    g += `<rect x="35" y="64" width="360" height="88" fill="#f4f4f5" stroke="${INK}" stroke-width="1.6"/>`;
    g += `<rect x="35" y="80" width="360" height="56" fill="#e0f2fe" stroke="${INK}" stroke-width="1.8"/>`;
    const pts = [[40, 122], [115, 80], [215, 136], [315, 80], [390, 122]];
    for (let k = 0; k < 4; k++) g += rayLine(pts[k], pts[k + 1]);
    [115, 215, 315].forEach((x, idx) => { const y = idx === 1 ? 136 : 80; g += `<line x1="${x}" y1="${y - 22}" x2="${x}" y2="${y + 22}" stroke="#555" stroke-dasharray="3 2"/>`; });
    g += T(74, 74, 'Outer cladding (lower n)', { size: 10, a: 'start' }) + T(115, 124, 'Glass core (higher n)', { size: 10, w: 700 });
    g += T(215, 192, 'Dashed lines show normals at each reflection', { size: 10, fill: '#555' });
    const svg = wrap(W, H, g);
    return { title: 'Optical fibre transmission', spec: 'P3.20', kind: 'diagram', svg,
      q: 'What keeps the light pulse trapped inside the glass core all the way along the optical fibre?',
      o: ['Repeated total internal reflection because the angle of incidence stays greater than the critical angle', 'Repeated refraction towards the normal because the outer cladding is optically denser than the core', 'Shiny aluminium mirror foil wrapped around the outside of the glass core reflecting every ray', 'Diffraction through narrow gaps along the dashed normal lines at the top and bottom walls'],
      x: 'Light travels in the denser glass core and strikes the core–cladding boundary at i > c each time, undergoing repeated total internal reflection.' };
  };

  /* ---------- Solubility & acid reactions bench (C2f: C2.34 / C2.37) ---------- */
  M.solubility = r => {
    const W = 450, H = 225;
    if (r.hard) {
      // 3 tubes reacting solids with dilute sulfuric acid (C2.37)
      const setups = sh([
        { key: 'carb', add: 'CuCO₃(s)', obs1: 'Rapid bubbles', obs2: 'Blue solution', fill: '#60a5fa', dots: false },
        { key: 'ox', add: 'CuO(s), warmed', obs1: 'No bubbles', obs2: 'Blue solution', fill: '#60a5fa', dots: false },
        { key: 'cu', add: 'Cu(s) metal', obs1: 'No bubbles', obs2: 'Colourless liquid', fill: '#f8fafc', dots: true },
        { key: 'mg', add: 'Mg(s) ribbon', obs1: 'Rapid bubbles', obs2: 'Colourless solution', fill: '#f8fafc', dots: false }
      ], r);
      const ids = ['P', 'Q', 'R', 'S'];
      let g = T(225, 20, 'Adding four solids to dilute sulfuric acid, H₂SO₄(aq)', { size: 13, w: 700 });
      setups.forEach((t, i) => {
        t.id = ids[i];
        const cx = 62 + i * 108, ty = 50, tw = 36, th = 100;
        g += T(cx, ty - 8, `Tube ${t.id}`, { size: 13, w: 700 });
        g += `<path d="M${cx - tw / 2} ${ty}V${ty + th - 16}A18 18 0 0 0 ${cx + tw / 2} ${ty + th - 16}V${ty}" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
        g += `<path d="M${cx - tw / 2 + 2} ${ty + 40}V${ty + th - 16}A16 16 0 0 0 ${cx + tw / 2 - 2} ${ty + th - 16}V${ty + 40}Z" fill="${t.fill}" stroke="#666" stroke-width="0.7"/>`;
        if (t.obs1.startsWith('Rapid')) [-6, 0, 6].forEach((dx, k) => { g += `<circle cx="${cx + dx}" cy="${ty + 56 + k * 9}" r="2.6" fill="#fff" stroke="${INK}"/>`; });
        if (t.dots) [-5, 3].forEach(dx => { g += `<circle cx="${cx + dx}" cy="${ty + th - 12}" r="3.5" fill="#b45309" stroke="${INK}"/>`; });
        g += T(cx, ty + th + 16, t.obs1, { size: 9.5, w: 700 }) + T(cx, ty + th + 30, t.obs2, { size: 9.5, fill: '#444' });
      });
      const svg = wrap(W, H, g);
      const want = r.pick(setups);
      return { title: 'Acids with metals, oxides and carbonates', spec: 'C2.37', kind: 'diagram', svg,
        q: `Which tube shows the result of adding ${want.add} to dilute sulfuric acid?`,
        o: [`Tube ${want.id}`, ...setups.filter(x => x.id !== want.id).map(x => `Tube ${x.id}`)],
        x: `${want.add} + H₂SO₄ gives: ${want.obs1.toLowerCase()} and ${want.obs2.toLowerCase()} (Tube ${want.id}).` };
    }
    // Solubility rules precipitation mix (C2.34)
    const mixes = sh([
      { pair: 'AgNO₃(aq) + NaCl(aq)', ppt: true, prod: 'silver chloride (AgCl)' },
      { pair: 'NaNO₃(aq) + KCl(aq)', ppt: false, prod: 'no precipitate' },
      { pair: 'K₂CO₃(aq) + Na₂SO₄(aq)', ppt: false, prod: 'no precipitate' },
      { pair: 'NH₄Cl(aq) + MgSO₄(aq)', ppt: false, prod: 'no precipitate' }
    ], r);
    const ids = ['A', 'B', 'C', 'D'];
    let g = T(225, 20, 'Mixing pairs of colourless aqueous salt solutions', { size: 13, w: 700 });
    mixes.forEach((m, i) => {
      m.id = ids[i];
      const x = 16 + i * 107, y = 44, w = 98, h = 140;
      g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#fafaf9" stroke="${INK}" stroke-width="1.5"/>`;
      g += T(x + w / 2, y + 20, `Beaker ${m.id}`, { size: 12, w: 700 });
      const parts = m.pair.split(' + ');
      g += T(x + w / 2, y + 52, parts[0], { size: 10, w: 600 }) + T(x + w / 2, y + 68, '+', { size: 11, w: 700 }) + T(x + w / 2, y + 84, parts[1], { size: 10, w: 600 });
      g += T(x + w / 2, y + 118, 'Mix & stir', { size: 9.5, fill: '#555' });
    });
    const svg = wrap(W, H, g);
    const ans = mixes.find(x => x.ppt);
    return { title: 'Solubility rules', spec: 'C2.34', kind: 'diagram', svg,
      q: 'Using the solubility rules, in which beaker does a white insoluble precipitate form?',
      o: [`Beaker ${ans.id}`, ...mixes.filter(x => x.id !== ans.id).map(x => `Beaker ${x.id}`)],
      x: `All sodium, potassium, ammonium and nitrate salts are soluble, whereas silver chloride (AgCl) in Beaker ${ans.id} is insoluble.` };
  };

  /* ---------- Generator trace & wire motion in field (P6d: P6.15 / P6.16) ---------- */
  M.dynamo = r => {
    if (r.hard) {
      // Oscilloscope trace: solid A (original speed) vs dashed B (doubled rotation speed: 2x amplitude, 0.5x period)
      const V0 = r.pick([2, 3, 4]), T0 = 4;
      const svg = chart({
        xmax: 8, ymax: V0 * 2.5, xstep: 2, ystep: V0, xl: 'Time (ms)', yl: 'Induced voltage (V)',
        series: [
          { pts: curve(t => V0 * Math.abs(Math.sin(Math.PI * t / (T0 / 2))), 0, 8, 80), label: 'A', lab: 10 },
          { pts: curve(t => 2 * V0 * Math.abs(Math.sin(Math.PI * t / (T0 / 4))), 0, 8, 120), label: 'B', lab: 30, dash: 1 }
        ]
      });
      return { title: 'Generator speed and induced voltage', spec: 'P6.16', kind: 'graph', svg,
        q: 'Curve A shows the magnitude of voltage from a rotating generator coil. What single change produced dashed curve B?',
        o: ['Rotating the generator coil at twice the speed', 'Using a coil with twice as many turns at the same speed', 'Using magnets of twice the field strength at half the speed', 'Reversing the north and south poles at the same speed'],
        x: 'Doubling rotation speed cuts field lines twice as fast (doubling peak voltage) AND completes each revolution in half the time (doubling frequency).' };
    }
    // Straight wire moved in 4 directions P, Q, R, S between N and S poles
    const W = 430, H = 205;
    let g = T(215, 20, 'Straight wire moved in different directions between magnetic poles', { size: 11, w: 700 });
    g += `<rect x="38" y="64" width="66" height="90" fill="#d4d4d8" stroke="${INK}" stroke-width="2"/>` + T(71, 115, 'N', { size: 20, w: 700 });
    g += `<rect x="326" y="64" width="66" height="90" fill="#f4f4f5" stroke="${INK}" stroke-width="2"/>` + T(359, 115, 'S', { size: 20, w: 700 });
    [80, 109, 138].forEach(y => { g += `<line x1="108" y1="${y}" x2="320" y2="${y}" stroke="#888" stroke-dasharray="4 3"/>`; });
    // Central wire cross-section at (215, 109) with 4 arrows
    g += `<circle cx="215" cy="109" r="9" fill="#fff" stroke="${INK}" stroke-width="2.2"/><circle cx="215" cy="109" r="2.5" fill="${INK}"/>`;
    const dirs = sh([
      { dir: 'horizontally right towards S (parallel to field)', dx: 46, dy: 0, zero: true },
      { dir: 'vertically upwards across the field', dx: 0, dy: -42, zero: false },
      { dir: 'vertically downwards across the field', dx: 0, dy: 42, zero: false },
      { dir: 'diagonally upwards across the field', dx: -34, dy: -34, zero: false }
    ], r);
    const ids = ['P', 'Q', 'R', 'S'];
    dirs.forEach((d, i) => {
      d.id = ids[i];
      g += arrow(215 + Math.sign(d.dx) * 11, 109 + Math.sign(d.dy) * 11, 215 + d.dx, 109 + d.dy, INK, 2);
      g += T(215 + d.dx * 1.28, 109 + d.dy * 1.28 + 4, d.id, { size: 13, w: 700 });
    });
    g += T(215, 188, 'Dashed lines show magnetic field lines from N to S', { size: 10.5, fill: '#555' });
    const svg = wrap(W, H, g);
    const ans = dirs.find(d => d.zero);
    return { title: 'Cutting magnetic field lines', spec: 'P6.15', kind: 'diagram', svg,
      q: 'Moving the wire along which arrow induces ZERO voltage across the wire?',
      o: [`Arrow ${ans.id}, because moving parallel to field lines cuts none of them`, `Arrow ${dirs.find(d => !d.zero).id}, because vertical motion cancels out gravity`, `Arrow ${dirs.filter(d => !d.zero)[1].id}, because field lines only exist inside the poles`, `Arrow ${dirs.filter(d => !d.zero)[2].id}, because copper is a non-magnetic metal`],
      x: `Voltage is induced only when the conductor cuts magnetic field lines; Arrow ${ans.id} moves parallel to the N→S field lines so zero lines are cut.` };
  };

  /* ---------- Iron rusting conditions & sacrificial protection (C2d: C2.18 / C2.19) ---------- */
  M.rusting = r => {
    const W = 450, H = 235;
    const setups = sh([
      { key: 'rust', top: 'Open to air', liq: 'Tap water', wrap: 'Bare iron nail', oil: false, dry: false, zn: false },
      { key: 'noO2', top: 'Oil layer', liq: 'Boiled water', wrap: 'Bare iron nail', oil: true, dry: false, zn: false },
      { key: 'dry', top: 'Bunged dry air', liq: 'Anhydrous CaCl₂', wrap: 'Bare iron nail', oil: false, dry: true, zn: false },
      { key: 'sac', top: 'Open to air', liq: 'Tap water', wrap: 'Zinc strip coiled on nail', oil: false, dry: false, zn: true }
    ], r);
    const ids = ['1', '2', '3', '4'];
    let g = T(225, 20, 'Four iron nail test tubes left for 7 days', { size: 13, w: 700 });
    setups.forEach((t, i) => {
      t.id = ids[i];
      const cx = 62 + i * 108, ty = 48, tw = 38, th = 108;
      g += T(cx, ty - 8, `Tube ${t.id}`, { size: 13, w: 700 });
      g += `<path d="M${cx - tw / 2} ${ty}V${ty + th - 18}A19 19 0 0 0 ${cx + tw / 2} ${ty + th - 18}V${ty}" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
      if (!t.dry) g += `<rect x="${cx - tw / 2 + 2}" y="${ty + 44}" width="${tw - 4}" height="48" fill="#dbeafe"/>`;
      if (t.oil) g += `<rect x="${cx - tw / 2 + 2}" y="${ty + 34}" width="${tw - 4}" height="10" fill="#fde047" stroke="${INK}"/>`;
      if (t.dry) g += `<rect x="${cx - tw / 2 + 4}" y="${ty + th - 22}" width="${tw - 8}" height="10" fill="#e5e5e5" stroke="#555"/>`;
      // Iron nail
      g += `<line x1="${cx - 6}" y1="${ty + 54}" x2="${cx + 6}" y2="${ty + 90}" stroke="#334155" stroke-width="3.5"/><line x1="${cx - 10}" y1="${ty + 54}" x2="${cx - 2}" y2="${ty + 54}" stroke="#334155" stroke-width="2.5"/>`;
      if (t.zn) g += `<path d="M${cx - 7} ${ty + 64}L${cx + 5} ${ty + 68}L${cx - 3} ${ty + 76}L${cx + 7} ${ty + 80}" fill="none" stroke="#111" stroke-width="2"/>`;
      g += T(cx, ty + th + 13, t.top, { size: 9, fill: '#444' });
      g += T(cx, ty + th + 26, t.liq, { size: 9.5, w: 600 });
      g += T(cx, ty + th + 39, t.wrap, { size: 9, w: 700 });
    });
    const svg = wrap(W, H, g);
    const rustT = setups.find(x => x.key === 'rust'), oilT = setups.find(x => x.key === 'noO2'), dryT = setups.find(x => x.key === 'dry'), sacT = setups.find(x => x.key === 'sac');
    if (r.hard) return { title: 'Sacrificial protection of iron', spec: 'C2.19', kind: 'diagram', svg,
      q: `Both Tube ${rustT.id} and Tube ${sacT.id} contain water and dissolved oxygen, yet the iron nail in Tube ${sacT.id} does NOT rust. Why?`,
      o: ['Zinc is more reactive than iron, so zinc loses electrons and oxidises sacrificially instead of iron', 'Zinc is less reactive than iron, so zinc forms an insoluble alkaline gas bubble around the nail', 'Coiling any metal strip around iron stops water molecules touching the exposed tip of the nail', 'Zinc acts as a catalyst that decomposes dissolved oxygen gas into harmless nitrogen bubbles'],
      x: `Zinc sits above iron in the reactivity series, so zinc corrodes (loses electrons) preferentially, providing sacrificial protection even where iron is exposed.` };
    return { title: 'Conditions needed for rusting', spec: 'C2.18', kind: 'diagram', svg,
      q: `Comparing bare nails in Tubes ${rustT.id}, ${oilT.id} and ${dryT.id}, why does rust form ONLY in Tube ${rustT.id}?`,
      o: [`Rusting requires both oxygen and water; Tube ${oilT.id} lacks oxygen and Tube ${dryT.id} lacks water`, `Rusting requires water alone; Tube ${oilT.id} was boiled too strongly and Tube ${dryT.id} is sealed`, `Rusting requires dry oxygen alone; tap water in Tube ${rustT.id} acts only as an acid catalyst`, `Anhydrous calcium chloride in Tube ${dryT.id} removes nitrogen gas needed to oxidise iron`],
      x: `Iron rusts (forming hydrated iron(III) oxide) only when BOTH water and oxygen are present; boiling + oil excludes oxygen, and anhydrous CaCl₂ absorbs water.` };
  };

  /* ---------- Acid-alkali neutralisation curve & indicator chart (C2e: C2.28 / C2.32) ---------- */
  M.indicators = r => {
    if (r.hard) {
      // Indicator colour table (DA: litmus, phenolphthalein, methyl orange)
      const W = 430, H = 185;
      const rows = sh([
        { ind: 'Phenolphthalein', acid: 'Colourless', alk: 'Pink' },
        { ind: 'Methyl orange', acid: 'Red', alk: 'Yellow' },
        { ind: 'Litmus', acid: 'Red', alk: 'Blue' },
        { ind: 'Universal indicator', acid: 'Red (pH 1)', alk: 'Purple (pH 13)' }
      ], r);
      const ids = ['P', 'Q', 'R', 'S'];
      let g = T(215, 20, 'Colours of four indicators in strong acid vs strong alkali', { size: 12.5, w: 700 });
      const cell = (x, y, w, s, hd) => `<rect x="${x}" y="${y}" width="${w}" height="28" fill="${hd ? '#eeeae0' : '#fff'}" stroke="${INK}"/>` + T(x + w / 2, y + 18, s, { size: 11, w: hd ? 700 : 500 });
      cell;
      g += cell(25, 34, 90, 'Indicator', 1) + cell(115, 34, 145, 'In HCl(aq) (pH 1)', 1) + cell(260, 34, 145, 'In NaOH(aq) (pH 13)', 1);
      rows.forEach((rw, i) => {
        rw.id = ids[i];
        const y = 62 + i * 28;
        g += cell(25, y, 90, `Row ${rw.id}`, 0) + cell(115, y, 145, rw.acid, 0) + cell(260, y, 145, rw.alk, 0);
      });
      const svg = wrap(W, H, g);
      const ask = r.pick(rows.filter(x => x.ind === 'Phenolphthalein' || x.ind === 'Methyl orange'));
      return { title: 'Acid–alkali indicators', spec: 'C2.28', kind: 'table', svg,
        q: `Which row gives the accurate colours for ${ask.ind.toLowerCase()}?`,
        o: [`Row ${ask.id}`, ...rows.filter(x => x.id !== ask.id).map(x => `Row ${x.id}`)],
        x: `${ask.ind} is ${ask.acid.toLowerCase()} in acidic solution and ${ask.alk.toLowerCase()} in alkaline solution (Row ${ask.id}).` };
    }
    // SA+DA pH neutralisation graph (C2.32 — no phenolphthalein/methyl orange!)
    const eqV = r.pick([20, 25, 30]);
    const phFn = v => v < eqV - 1 ? 1.2 + 0.8 * (v / eqV) : v > eqV + 1 ? 12.6 + 0.4 * ((v - eqV) / 20) : 7;
    const pts = [[0, 1.2], [eqV - 4, 1.8], [eqV - 1, 2.8], [eqV, 7.0], [eqV + 1, 11.2], [eqV + 5, 12.5], [50, 13.0]];
    const svg = chart({
      xmax: 50, ymax: 14, xstep: 10, ystep: 2, xl: 'Volume of NaOH alkali added (cm³)', yl: 'pH of mixture',
      series: [{ pts }],
      marks: [[0, 1.2, { t: 'X', dx: 10 }], [eqV, 7.0, { t: 'Y', dx: 12 }], [45, 12.9, { t: 'Z', dx: 0 }]]
    });
    void phFn;
    return { title: 'Neutralisation pH curve', spec: 'C2.32', kind: 'graph', svg,
      q: `Aqueous NaOH is added to dilute HCl. What happens at point Y (${eqV} cm³, pH 7)?`,
      o: ['H⁺ ions from the acid and OH⁻ ions from the alkali have reacted completely to form neutral water', 'All chloride and sodium ions have evaporated out of the beaker leaving pure distilled water', 'Hydrogen gas bubbles off rapidly as excess hydroxide ions oxidise the hydrochloric acid', 'Universal indicator turns bright red because equal volumes of acid and alkali double acidity'],
      x: `At ${eqV} cm³ (point Y, pH 7), exact neutralisation is reached: H⁺(aq) + OH⁻(aq) → H₂O(l), turning universal indicator green.` };
  };

  /* ---------- Nuclear fission & reactor core (P7c: P7.18 / P7.21) ---------- */
  M.fission = r => {
    const W = 450, H = 235;
    if (r.hard) {
      let g = T(225, 19, 'Cross-section of a thermal nuclear fission reactor core', { size: 12.5, w: 700 });
      // Concrete biological shield outer box
      g += `<rect x="38" y="52" width="374" height="172" rx="6" fill="#d4d4d8" stroke="${INK}" stroke-width="2"/>`;
      g += `<rect x="58" y="68" width="334" height="140" fill="#fafaf9" stroke="${INK}" stroke-width="1.6"/>`;
      // Graphite moderator blocks (hatched/shaded columns)
      [88, 178, 268, 344].forEach(x => {
        g += `<rect x="${x}" y="84" width="28" height="114" fill="#e5e7eb" stroke="#555" stroke-dasharray="3 2"/>`;
      });
      // Uranium-235 fuel rods
      [134, 224, 312].forEach(x => {
        g += `<rect x="${x}" y="84" width="16" height="114" fill="#fde68a" stroke="${INK}" stroke-width="1.8"/>`;
      });
      // Boron control rods lowered from top
      const depth = r.pick([54, 72]);
      [158, 248].forEach(x => {
        g += `<rect x="${x}" y="46" width="12" height="${38 + depth}" fill="#111" stroke="${INK}"/>`;
        g += arrow(x + 6, 44, x + 6, 60, '#fff', 1.6);
      });
      g += T(209, 39, 'Boron control rods', { size: 10.5, w: 700 });
      g += T(102, 218, 'Graphite moderator', { size: 10, w: 600 });
      g += T(232, 218, 'U-235 fuel rods', { size: 10, w: 700 });
      g += T(362, 218, 'Concrete shield', { size: 10, w: 600 });
      const svg = wrap(W, 252, g);
      return { title: 'Nuclear reactor control rods and moderator', spec: 'P7.21', kind: 'diagram', svg,
        q: 'What happens to the nuclear chain reaction when the boron control rods are lowered deeper into the reactor core?',
        o: ['Boron absorbs more neutrons, so fewer fissions occur per second and power output decreases', 'Boron slows fast neutrons down so uranium-235 nuclei capture them more easily and power rises', 'Boron splits into lighter nuclei, releasing extra kinetic energy to heat the reactor coolant', 'Boron reflects gamma radiation back into the graphite moderator so nuclear fusion can begin'],
        x: 'Control rods (boron/cadmium) ABSORB neutrons to slow or shut down the chain reaction; it is the graphite moderator that slows fast neutrons down.' };
    }
    let g = T(225, 20, 'Induced nuclear fission of a uranium-235 nucleus', { size: 12.5, w: 700 });
    // Incoming slow neutron
    g += `<circle cx="48" cy="118" r="7" fill="#111"/>` + T(48, 98, 'slow neutron', { size: 10.5, w: 600 });
    g += arrow(60, 118, 116, 118, INK, 2);
    // U-235 nucleus
    g += `<circle cx="152" cy="118" r="30" fill="#fde68a" stroke="${INK}" stroke-width="2.2"/>` + T(152, 115, 'U-235', { size: 12, w: 700 }) + T(152, 129, 'nucleus', { size: 10 });
    // Split arrows to two daughter nuclei
    g += arrow(184, 104, 258, 68, INK, 2) + arrow(184, 132, 258, 168, INK, 2);
    const dPair = r.pick([['Ba-141', 'Kr-92', 3], ['Xe-140', 'Sr-94', 2]]);
    g += `<circle cx="284" cy="58" r="21" fill="#dbeafe" stroke="${INK}" stroke-width="2"/>` + T(284, 62, dPair[0], { size: 11, w: 700 });
    g += `<circle cx="284" cy="178" r="19" fill="#dcfce7" stroke="${INK}" stroke-width="2"/>` + T(284, 182, dPair[1], { size: 11, w: 700 });
    g += T(284, 118, '2 daughter nuclei', { size: 10, fill: '#444' });
    // Released neutrons
    const nYs = dPair[2] === 3 ? [84, 118, 152] : [98, 138];
    nYs.forEach(ny => {
      g += arrow(312, 118, 378, ny, '#555', 1.7);
      g += `<circle cx="390" cy="${ny}" r="6.5" fill="#111"/>`;
    });
    g += T(392, 62, `${dPair[2]} neutrons`, { size: 10.5, w: 700 }) + T(392, 206, '+ kinetic energy', { size: 10.5, w: 700 });
    const svg = wrap(W, H, g);
    return { title: 'Fission of uranium-235', spec: 'P7.18', kind: 'diagram', svg,
      q: 'What initiates the fission of the uranium-235 nucleus in this diagram, and in what main store is energy released?',
      o: ['Absorption of a slow neutron splits U-235, releasing energy in the kinetic store of the fission products', 'Collision with a fast alpha particle joins two nuclei, storing chemical energy inside covalent bonds', 'Spontaneous beta emission cools U-235, storing gravitational potential energy in the daughter nuclei', 'Electrostatic repulsion between electrons splits U-235, releasing energy only as sound waves'],
      x: 'A slow-moving neutron is absorbed by a U-235 nucleus, making it unstable so it splits into two radioactive daughter nuclei and 2–3 neutrons, transferring energy to their kinetic stores.' };
  };

  /* ---------- Group 1 alkali metals & water observations (C2a: C2.1 / C2.2) ---------- */
  M.alkali = r => {
    const W = 486, H = 225;
    const items = sh([
      { m: 'Lithium', obs1: 'Floats & fizzes steadily', obs2: 'Stays solid; reacts slowly', flame: 'No flame on water' },
      { m: 'Sodium', obs1: 'Floats & fizzes rapidly', obs2: 'Melts into a silver ball', flame: 'Occasional yellow spark' },
      { m: 'Potassium', obs1: 'Floats & fizzes violently', obs2: 'Melts fast; darts about', flame: 'Burns with a lilac flame' }
    ], r);
    const ids = ['Trough P', 'Trough Q', 'Trough R'];
    let g = T(243, 19, 'Three Group 1 metals added to water containing universal indicator', { size: 12, w: 700 });
    items.forEach((it, i) => {
      it.id = ids[i];
      const x0 = 14 + i * 156, cx = x0 + 73;
      g += `<rect x="${x0}" y="34" width="146" height="174" rx="6" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`;
      g += T(cx, 52, it.id, { size: 12.5, w: 700 });
      // Water trough
      g += `<path d="M${x0 + 22} 78V134H${x0 + 124}V78" fill="none" stroke="${INK}" stroke-width="1.8"/>`;
      g += `<rect x="${x0 + 24}" y="94" width="98" height="38" fill="#e9d5ff"/>` + T(cx, 124, 'purple (pH 13)', { size: 9.5, w: 600 });
      // Floating metal + bubbles
      g += `<ellipse cx="${cx}" cy="93" rx="8" ry="5" fill="#64748b" stroke="${INK}" stroke-width="1.5"/>`;
      const bCount = it.m === 'Potassium' ? 6 : it.m === 'Sodium' ? 4 : 2;
      for (let b = 0; b < bCount; b++) g += `<circle cx="${cx - 16 + b * 7}" cy="${84 - (b % 2) * 5}" r="2.3" fill="#fff" stroke="${INK}"/>`;
      if (it.m === 'Potassium') g += `<path d="M${cx} 70C${cx - 8} 80 ${cx - 5} 88 ${cx} 89C${cx + 5} 88 ${cx + 8} 80 ${cx} 70Z" fill="#d8b4fe" stroke="${INK}" stroke-width="1.3"/>`;
      g += T(cx, 152, it.obs1, { size: 9.5, w: 600 });
      g += T(cx, 168, it.obs2, { size: 9, fill: '#333' });
      g += T(cx, 184, it.flame, { size: 9.5, w: 700 });
    });
    const svg = wrap(W, H, g);
    const kT = items.find(x => x.m === 'Potassium'), liT = items.find(x => x.m === 'Lithium'), naT = items.find(x => x.m === 'Sodium');
    if (r.hard) return { title: 'Group 1 reactivity trend with water', spec: 'C2.2', kind: 'diagram', svg,
      q: 'Which trough contains potassium, and what order of reactivity (least to most reactive) do these observations prove?',
      o: [`${kT.id} is potassium; reactivity increases down Group 1 from ${liT.id} (Li) to ${naT.id} (Na) to ${kT.id} (K)`, `${kT.id} is potassium; reactivity decreases down Group 1 from ${kT.id} (K) to ${naT.id} (Na) to ${liT.id} (Li)`, `${naT.id} is potassium; sodium is the only alkali metal hot enough to ignite hydrogen with a lilac flame`, `${liT.id} is potassium; more reactive Group 1 metals react slowly without melting on cold water`],
      x: `Potassium reacts most violently and burns with a lilac flame (${kT.id}), sodium melts into a ball (${naT.id}), and lithium fizzes steadily (${liT.id}): reactivity increases down Group 1 (Li < Na < K).` };
    return { title: 'Alkali metals reacting with water', spec: 'C2.1', kind: 'diagram', svg,
      q: 'All three Group 1 metals fizz and turn universal indicator purple. Which gas causes the fizzing and why does the solution turn purple?',
      o: ['Hydrogen gas is evolved and soluble metal hydroxide (OH⁻ ions) makes the solution strongly alkaline', 'Oxygen gas is evolved and insoluble metal oxide makes the water weakly acidic', 'Carbon dioxide gas is evolved and dissolved metal carbonate turns the indicator purple', 'Steam bubbles off and unreacted metal atoms colour the water purple without changing pH'],
      x: 'Every Group 1 metal reacts with water in the same family pattern: 2M(s) + 2H₂O(l) → 2MOH(aq) + H₂(g), releasing hydrogen gas and alkaline hydroxide (OH⁻) ions.' };
  };

  /* ---------- Group 7 halogens: physical states & displacement (C2b: C2.5 / C2.7) ---------- */
  M.halogens = r => {
    const W = 450, H = 225;
    if (r.hard) {
      const WH = 492;
      let g = T(WH / 2, 20, 'Spotting-tile displacement tests: halogens + potassium halides', { size: 11.5, w: 700 });
      const cell = (x, y, w, h, s, hd) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${hd ? '#eeeae0' : '#fff'}" stroke="${INK}"/>` + T(x + w / 2, y + h / 2 + 4, s, { size: 10, w: hd ? 700 : 500 });
      g += cell(14, 36, 104, 32, 'Halogen added', 1) + cell(118, 36, 120, 32, 'KCl(aq)', 1) + cell(238, 36, 114, 32, 'KBr(aq)', 1) + cell(352, 36, 126, 32, 'KI(aq)', 1);
      const matrix = [
        ['Cl₂(aq)', '✗ (same ion)', '✓ turns orange', '✓ turns brown'],
        ['Br₂(aq)', 'Well Y: ✗ no reaction', '✗ (same ion)', 'Well X: ✓ turns brown'],
        ['I₂(aq)', '✗ no reaction', '✗ no reaction', '✗ (same ion)']
      ];
      matrix.forEach((rw, i) => {
        const y = 68 + i * 42;
        g += cell(14, y, 104, 42, rw[0], 1) + cell(118, y, 120, 42, rw[1], 0) + cell(238, y, 114, 42, rw[2], 0) + cell(352, y, 126, 42, rw[3], 0);
      });
      g += T(WH / 2, 212, '✓ = displacement reaction observed   ✗ = no displacement reaction', { size: 10, fill: '#444' });
      const svg = wrap(WH, H, g);
      return { title: 'Halogen displacement reactions', spec: 'C2.7', kind: 'table', svg,
        q: 'Why does aqueous bromine react in Well X (with KI) to form brown iodine, yet show no reaction in Well Y (with KCl)?',
        o: ['Reactivity decreases down Group 7 (Cl > Br > I), so bromine displaces iodide ions but cannot displace chloride ions', 'Reactivity increases down Group 7 (Cl < Br < I), so bromine only reacts with larger halide ions at the bottom', 'Potassium chloride is an insoluble precipitate in water, preventing bromine molecules colliding with chloride ions', 'Bromine acts as a reducing agent that donates electrons to potassium ions only when iodide catalyst is present'],
        x: 'Halogen reactivity decreases down Group 7 (Cl₂ > Br₂ > I₂): a more reactive halogen displaces a less reactive halide from solution (Br₂ + 2I⁻ → 2Br⁻ + I₂), so Br₂ displaces I⁻ but not Cl⁻.' };
    }
    const jars = sh([
      { hal: 'Chlorine (Cl₂)', state: 'Pale green gas', kind: 'gas' },
      { hal: 'Bromine (Br₂)', state: 'Red-brown liquid + orange vapour', kind: 'liq' },
      { hal: 'Iodine (I₂)', state: 'Dark grey crystalline solid', kind: 'sol' }
    ], r);
    const ids = ['Ampoule A', 'Ampoule B', 'Ampoule C'];
    let g = T(225, 19, 'Three sealed Group 7 halogen samples at room temperature (20 °C)', { size: 12, w: 700 });
    jars.forEach((j, i) => {
      j.id = ids[i];
      const cx = 82 + i * 143;
      g += T(cx, 42, j.id, { size: 12.5, w: 700 });
      g += `<rect x="${cx - 34}" y="52" width="68" height="106" rx="10" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
      if (j.kind === 'gas') {
        g += `<rect x="${cx - 32}" y="54" width="64" height="102" rx="8" fill="#dcfce7" opacity=".75"/>`;
        for (let k = 0; k < 9; k++) g += `<circle cx="${cx - 20 + (k % 3) * 20}" cy="${72 + Math.floor(k / 3) * 28}" r="2.2" fill="#166534"/>`;
      } else if (j.kind === 'liq') {
        g += `<rect x="${cx - 32}" y="54" width="64" height="74" rx="6" fill="#fed7aa" opacity=".65"/>`;
        g += `<rect x="${cx - 32}" y="126" width="64" height="30" rx="4" fill="#9a3412"/>`;
      } else {
        [[-18, 148], [-6, 146], [8, 148], [18, 147], [-11, 139], [3, 140], [13, 139]].forEach(([dx, y]) => {
          g += `<polygon points="${cx + dx - 6},${y + 6} ${cx + dx},${y - 4} ${cx + dx + 6},${y + 6}" fill="#334155" stroke="${INK}"/>`;
        });
      }
      g += T(cx, 176, j.state.split(' + ')[0], { size: 9.5, w: 600 });
      if (j.state.includes(' + ')) g += T(cx, 190, '+ ' + j.state.split(' + ')[1], { size: 9, fill: '#444' });
    });
    const svg = wrap(W, H, g);
    const brJ = jars.find(x => x.kind === 'liq'), iJ = jars.find(x => x.kind === 'sol');
    return { title: 'Physical states of Group 7 halogens', spec: 'C2.5', kind: 'diagram', svg,
      q: 'Which sealed ampoule contains bromine at room temperature (20 °C), and how do melting and boiling points change down Group 7?',
      o: [`${brJ.id} is bromine; melting and boiling points increase down Group 7 from gas to liquid to solid`, `${brJ.id} is bromine; melting and boiling points decrease down Group 7 as covalent bonds weaken`, `${iJ.id} is bromine; halogens change from dark solids at the top of Group 7 to pale gases at the bottom`, `${jars.find(x => x.kind === 'gas').id} is bromine; all three halogens are gases at 20 °C unless pressurised`],
      x: `At room temperature chlorine is a pale green gas, bromine (${brJ.id}) is a red-brown volatile liquid, and iodine (${iJ.id}) is a dark grey solid: melting and boiling points increase down Group 7.` };
  };

  /* ---------- five-kingdom microbes: bacterium, fungus, virus (B1b: B1.2 / B1.4) ---------- */
  M.kingdoms = r => {
    const W = 480, H = 228;
    const panels = sh([
      { kind: 'bact', sub: 'Cell wall, circular DNA,', sub2: 'plasmids, no nucleus' },
      { kind: 'fung', sub: 'Chitin wall, nucleus,', sub2: 'vacuole, no chloroplasts' },
      { kind: 'vir',  sub: 'Protein coat + RNA/DNA,', sub2: 'no cell membrane/cytoplasm' }
    ], r);
    const ids = ['Specimen A', 'Specimen B', 'Specimen C'];
    let g = T(W / 2, 18, 'Three microscopic specimens (not to scale)', { size: 12, w: 700 });
    panels.forEach((p, i) => {
      p.id = ids[i];
      const x0 = 10 + i * 156, cx = x0 + 74;
      g += `<rect x="${x0}" y="28" width="148" height="186" rx="8" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`;
      g += T(cx, 46, p.id, { size: 12.5, w: 700 });
      if (p.kind === 'bact') {
        g += `<rect x="${cx - 40}" y="76" width="80" height="44" rx="22" fill="#e2e8f0" stroke="${INK}" stroke-width="2.2"/>`;
        g += `<rect x="${cx - 34}" y="82" width="68" height="32" rx="16" fill="#fff" stroke="${INK}" stroke-width="1.2"/>`;
        g += `<path d="M${cx - 18} 96C${cx - 10} 86 ${cx + 2} 108 ${cx + 12} 95C${cx + 16} 90 ${cx + 2} 87 ${cx - 8} 102" fill="none" stroke="${INK}" stroke-width="1.8"/>`;
        g += `<circle cx="${cx + 21}" cy="98" r="5" fill="none" stroke="${INK}" stroke-width="1.4" stroke-dasharray="2 1"/>`;
        g += `<path d="M${cx + 40} 98Q${cx + 54} 88 ${cx + 62} 98T${cx + 69} 96" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
      } else if (p.kind === 'fung') {
        g += `<ellipse cx="${cx}" cy="98" rx="34" ry="30" fill="#fef3c7" stroke="${INK}" stroke-width="2.4"/>`;
        g += `<ellipse cx="${cx}" cy="98" rx="28" ry="24" fill="#fff" stroke="${INK}" stroke-width="1.2"/>`;
        g += `<circle cx="${cx - 10}" cy="94" r="9" fill="#94a3b8" stroke="${INK}" stroke-width="1.5"/>`;
        g += `<ellipse cx="${cx + 12}" cy="102" rx="10" ry="13" fill="#e2e8f0" stroke="${INK}" stroke-width="1.3" stroke-dasharray="3 2"/>`;
      } else {
        const hex = Array.from({ length: 6 }, (_, k) => [cx + 26 * Math.cos(k * Math.PI / 3), 98 + 26 * Math.sin(k * Math.PI / 3)]);
        g += `<polygon points="${hex.map(v => v.map(z => z.toFixed(1)).join(',')).join(' ')}" fill="#f1f5f9" stroke="${INK}" stroke-width="2.2"/>`;
        g += `<path d="M${cx - 12} 90Q${cx} 82 ${cx + 12} 92T${cx - 10} 106T${cx + 12} 108" fill="none" stroke="${INK}" stroke-width="1.8"/>`;
        hex.forEach(([hx, hy]) => { g += `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="2.8" fill="${INK}"/>`; });
      }
      g += T(cx, 152, p.sub, { size: 9.5, w: 600 });
      g += T(cx, 168, p.sub2, { size: 9.5, fill: '#333' });
    });
    const svg = wrap(W, H, g);
    const bact = panels.find(p => p.kind === 'bact'), fung = panels.find(p => p.kind === 'fung'), vir = panels.find(p => p.kind === 'vir');
    if (r.hard) return { title: 'Viruses compared with cellular organisms', spec: 'B1.4', kind: 'diagram', svg,
      q: `Which specimen is a virus, and why are viruses not classified as living organisms?`,
      o: [
        `${vir.id} is a virus because it has a protein coat, lacks cell structure, and reproduces only inside a host cell`,
        `${bact.id} is a virus because it lacks a nucleus, has a plasmid ring, and can only respire inside animal blood`,
        `${vir.id} is a virus because it has a chitin cell wall, contains chloroplasts, and feeds by saprotrophic digestion`,
        `${fung.id} is a virus because it is unicellular, contains a large vacuole, and stores starch inside its cytoplasm`
      ],
      x: `${vir.id} is a virus (protein coat + genetic material, no cytoplasm or cell membrane). Viruses are non-living because they are not cells and can only reproduce inside living host cells.` };
    return { title: 'Comparing prokaryotic and eukaryotic microbes', spec: 'B1.2', kind: 'diagram', svg,
      q: 'Which specimen is a prokaryotic bacterium, and what key feature identifies it?',
      o: [
        `${bact.id} is a bacterium because it has a circular chromosome of DNA and plasmids with no nucleus`,
        `${fung.id} is a bacterium because it has a chitin cell wall and a membrane-bound nucleus inside cytoplasm`,
        `${vir.id} is a bacterium because it has a rigid protein coat and lacks a cell membrane or cytoplasm`,
        `${bact.id} is a bacterium because it has cellulose cell walls and chloroplasts for photosynthesis`
      ],
      x: `Bacteria (${bact.id}) are prokaryotic cells: they have no nucleus, instead containing a circular chromosome of DNA (plus optional plasmids) inside cytoplasm.` };
  };

  /* ---------- levels of organisation ladder (B2a: B2.1) ---------- */
  M.orglevel = r => {
    const W = 480, H = 215;
    const isPlant = r.int(0, 1) === 1;
    const tiers = isPlant
      ? [['Organelle', 'chloroplast'], ['Cell', 'palisade cell'], ['Tissue', 'palisade mesophyll'], ['Organ', 'leaf'], ['Organ system', 'shoot system']]
      : [['Organelle', 'mitochondrion'], ['Cell', 'muscle cell'], ['Tissue', 'muscle tissue'], ['Organ', 'stomach'], ['Organ system', 'digestive system']];
    const hideIdx = r.hard ? r.pick([2, 3]) : r.pick([1, 2, 3]);
    let g = T(W / 2, 18, `Levels of organisation in a ${isPlant ? 'flowering plant' : 'mammal'} (smallest → largest)`, { size: 12, w: 700 });
    tiers.forEach(([lvl, ex], i) => {
      const x = 11 + i * 94, y = 128 - i * 16, h = 58 + i * 16;
      const hidden = i === hideIdx;
      g += `<rect x="${x}" y="${y}" width="78" height="${h}" rx="6" fill="${hidden ? '#fef3c7' : '#f8fafc'}" stroke="${INK}" stroke-width="${hidden ? 2.4 : 1.5}"${hidden ? ' stroke-dasharray="5 3"' : ''}/>`;
      g += T(x + 39, y + 20, hidden ? 'Level X' : lvl, { size: 10.5, w: 700 });
      g += T(x + 39, y + 38, ex.split(' ')[0], { size: 9.2, fill: '#333' });
      if (ex.includes(' ')) g += T(x + 39, y + 51, ex.split(' ')[1], { size: 9.2, fill: '#333' });
      if (i < 4) g += arrow(x + 79, y + 25, x + 93, y + 18, INK, 1.7);
    });
    g += T(W / 2, 204, 'Increasing scale and structural complexity →', { size: 10, fill: '#444' });
    const svg = wrap(W, H, g);
    const ansLvl = tiers[hideIdx][0], ansEx = tiers[hideIdx][1];
    if (r.hard) {
      const isTissue = hideIdx === 2;
      return { title: 'Distinguishing tissues and organs', spec: 'B2.1', kind: 'diagram', svg,
        q: `What is Level X (${ansEx}), and what correctly defines this level of organisation?`,
        o: isTissue ? [
          'Tissue: a group of similar specialised cells working together for one function',
          'Organ: a group of similar specialised cells working together for one function',
          'Tissue: several different organ systems linked together inside one organism',
          'Organ: one very large specialised cell containing many identical organelles'
        ] : [
          'Organ: several different tissues working together to carry out a specific job',
          'Tissue: several different tissues working together to carry out a specific job',
          'Organ: a single layer of identical cells performing only one simple reaction',
          'Organ system: a single structure made from one uniform type of plant cell'
        ],
        x: isTissue
          ? `A tissue (${ansEx}) is a group of similar cells working together to perform a particular function; several different tissues combine to form an organ.`
          : `An organ (${ansEx}) is made of several different tissues working together to perform a specific function; several organs form an organ system.` };
    }
    const wrongLvls = ['Organelle', 'Cell', 'Tissue', 'Organ', 'Organ system'].filter(x => x !== ansLvl);
    return { title: 'Levels of organisation', spec: 'B2.1', kind: 'diagram', svg,
      q: `Which level of organisation is shown by Level X (${ansEx}) in the sequence?`,
      o: [ansLvl, ...sh(wrongLvls, r).slice(0, 3)],
      x: `Levels of organisation increase in order: Organelle → Cell → Tissue → Organ → Organ system, so ${ansEx} is at the ${ansLvl.toLowerCase()} level.` };
  };

  /* ---------- human influences: eutrophication & enhanced greenhouse effect (B4d: B4.17 / B4.14) ---------- */
  M.eutroph = r => {
    const W = 480, H = 224;
    if (r.hard) {
      let g = T(W / 2, 18, 'Enhanced greenhouse effect in Earth’s atmosphere', { size: 12, w: 700 });
      g += `<rect x="14" y="168" width="452" height="36" fill="#d1fae5" stroke="${INK}" stroke-width="1.6"/>` + T(240, 191, 'Earth’s surface (warms up)', { size: 11.5, w: 700 });
      g += `<rect x="14" y="66" width="452" height="36" fill="#e2e8f0" stroke="${INK}" stroke-width="1.4" stroke-dasharray="6 4"/>` + T(268, 88, 'Greenhouse gases (CO₂, CH₄, N₂O, CFCs, H₂O)', { size: 10.5, w: 700 });
      g += `<circle cx="56" cy="36" r="16" fill="#fef08a" stroke="${INK}" stroke-width="1.6"/>` + T(56, 40, 'Sun', { size: 10, w: 700 });
      g += arrow(64, 52, 92, 166, INK, 2.2) + T(100, 128, 'Short-λ solar', { size: 9.5, w: 600, a: 'start' }) + T(100, 140, 'radiation', { size: 9.5, w: 600, a: 'start' });
      g += arrow(238, 166, 274, 102, '#c8001e', 2.2) + T(232, 136, 'Long-λ IR', { size: 9.5, w: 700, a: 'end', fill: '#c8001e' });
      g += arrow(292, 102, 348, 166, '#c8001e', 2.2) + T(354, 134, 'Ray X', { size: 11, w: 700, a: 'start', fill: '#c8001e' });
      g += arrow(394, 102, 434, 36, '#64748b', 1.5) + T(436, 48, 'Escapes', { size: 9, a: 'start', fill: '#444' });
      const svg = wrap(W, H, g);
      return { title: 'Enhanced greenhouse effect', spec: 'B4.14', kind: 'diagram', svg,
        q: 'What does Ray X show, and why does burning more fossil fuels increase global warming?',
        o: [
          'Infrared radiation re-emitted back to Earth; extra CO₂ traps more outgoing infrared radiation',
          'Ultraviolet rays entering through an ozone hole; extra CO₂ destroys stratospheric ozone layers',
          'Visible sunlight reflected by clouds; extra CO₂ blocks all incoming sunlight from reaching Earth',
          'Heat conducted directly from power stations; extra CO₂ releases oxygen gas into the upper air'
        ],
        x: 'Greenhouse gases (CO₂, CH₄, N₂O, CFCs) absorb outgoing long-wavelength infrared radiation and re-emit it back towards Earth (Ray X), warming the atmosphere. It is NOT caused by the ozone hole.' };
    }
    let g = T(W / 2, 18, 'Eutrophication after nitrate fertiliser leaches into a river', { size: 12, w: 700 });
    const steps = [
      ['1. Leaching', 'Nitrates wash', 'into river water'],
      ['2. Algal bloom', 'Surface algae grow', 'and block sunlight'],
      ['3. Stage X', 'Underwater plants', 'die → ???'],
      ['4. Fish die', 'Dissolved oxygen', 'falls very low']
    ];
    steps.forEach(([h, s1, s2], i) => {
      const x = 10 + i * 118, hi = i === 2;
      g += `<rect x="${x}" y="48" width="106" height="126" rx="7" fill="${hi ? '#fef3c7' : '#f8fafc'}" stroke="${INK}" stroke-width="${hi ? 2.4 : 1.5}"${hi ? ' stroke-dasharray="5 3"' : ''}/>`;
      g += T(x + 53, 72, h, { size: 11, w: 700 });
      g += T(x + 53, 104, s1, { size: 9.5, fill: '#222' });
      g += T(x + 53, 120, s2, { size: 9.5, fill: '#222' });
      if (i < 3) g += arrow(x + 106, 111, x + 118, 111, INK, 2);
    });
    g += T(W / 2, 202, 'Sequence of biological events causing aquatic animals to suffocate', { size: 10, fill: '#444' });
    const svg = wrap(W, H, g);
    return { title: 'Eutrophication sequence', spec: 'B4.17', kind: 'diagram', svg,
      q: 'What happens at Stage X to cause the dissolved oxygen concentration in the river to drop?',
      o: [
        'Decomposer bacteria multiply on dead plants and respire aerobically, using up dissolved oxygen',
        'Nitrate fertiliser reacts chemically with dissolved oxygen to form toxic ammonia gas bubbles',
        'Surface algae switch to anaerobic respiration in bright sunlight and absorb all oxygen from fish',
        'Dead underwater plants release carbon monoxide that directly blocks oxygen binding in fish gills'
      ],
      x: 'Blocked light kills underwater plants; aerobic decomposer bacteria break down the dead plants and respire rapidly, using up dissolved oxygen so fish suffocate.' };
  };

  /* ---------- genetic modification: recombinant plasmid steps (B5c: B5.12 / B5.13) ---------- */
  M.gmod = r => {
    const W = 480, H = 224;
    let g = T(W / 2, 18, 'Making recombinant DNA to produce human insulin in bacteria', { size: 12, w: 700 });
    const box = (x, title, body) => `<rect x="${x}" y="34" width="102" height="154" rx="7" fill="#fff" stroke="${INK}" stroke-width="1.6"/>` + T(x + 51, 52, title, { size: 10.5, w: 700 }) + body;
    // Step 1: Human DNA cut
    g += box(8, '1. Cut gene', `<line x1="24" y1="88" x2="94" y2="88" stroke="${INK}" stroke-width="2.5"/><line x1="24" y1="98" x2="94" y2="98" stroke="${INK}" stroke-width="2.5"/><rect x="44" y="83" width="30" height="20" fill="#fef08a" stroke="${INK}"/><line x1="44" y1="74" x2="44" y2="112" stroke="#c8001e" stroke-dasharray="3 2"/><line x1="74" y1="74" x2="74" y2="112" stroke="#c8001e" stroke-dasharray="3 2"/>` + T(59, 134, 'Enzyme P', { size: 10.5, w: 700, fill: '#c8001e' }) + T(59, 150, 'cuts insulin gene', { size: 9 }));
    // Step 2: Plasmid cut
    g += box(126, '2. Cut plasmid', `<path d="M194 84A26 26 0 1 0 194 112" fill="none" stroke="${INK}" stroke-width="2.6"/>` + T(177, 134, 'Same Enzyme P', { size: 10, w: 700, fill: '#c8001e' }) + T(177, 150, 'opens ring', { size: 9 }));
    // Step 3: Splice with ligase (double-cased + dashed inner stroke so gene segment reads clearly in greyscale print)
    g += box(244, '3. Join DNA', `<circle cx="295" cy="98" r="26" fill="none" stroke="${INK}" stroke-width="2.4"/><path d="M314 80A26 26 0 0 1 314 116" fill="none" stroke="#fff" stroke-width="7.5"/><path d="M314 80A26 26 0 0 1 314 116" fill="none" stroke="#16a34a" stroke-width="5.5"/><path d="M314 80A26 26 0 0 1 314 116" fill="none" stroke="${INK}" stroke-width="1.8" stroke-dasharray="3 2.5"/><line x1="310" y1="77" x2="318" y2="83" stroke="${INK}" stroke-width="1.6"/><line x1="310" y1="119" x2="318" y2="113" stroke="${INK}" stroke-width="1.6"/>` + T(295, 134, 'Enzyme Q', { size: 10.5, w: 700, fill: '#166534' }) + T(295, 150, 'joins gene in', { size: 9 }));
    // Step 4: Bacterium
    g += box(362, '4. Insert', `<rect x="376" y="76" width="74" height="44" rx="22" fill="#e2e8f0" stroke="${INK}" stroke-width="2"/><circle cx="413" cy="98" r="13" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M423 89A13 13 0 0 1 423 107" fill="none" stroke="#fff" stroke-width="5.5"/><path d="M423 89A13 13 0 0 1 423 107" fill="none" stroke="#16a34a" stroke-width="4"/><path d="M423 89A13 13 0 0 1 423 107" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="2.5 2"/>` + T(413, 136, 'Transgenic', { size: 10, w: 700 }) + T(413, 150, 'bacterium', { size: 9.5 }));
    [110, 228, 346].forEach(x => { g += arrow(x + 1, 110, x + 15, 110, INK, 1.7); });
    g += T(W / 2, 210, 'Recombinant plasmid carries the human insulin gene into the bacterial host', { size: 10, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Plasmid vector in genetic modification', spec: 'B5.13', kind: 'diagram', svg,
      q: 'What is the role of the bacterial plasmid in Step 3–4, and why can bacteria make human insulin?',
      o: [
        'It acts as a vector carrying the gene into bacteria; the genetic code is universal across organisms',
        'It acts as a restriction enzyme cutting DNA; bacteria only express genes taken from other bacteria',
        'It acts as a nutrient store for the cell; bacteria convert glucose directly into human insulin',
        'It acts as a selective breeding hormone; human cells and bacteria share identical cell walls'
      ],
      x: 'A plasmid (or virus) acts as a vector to transfer recombinant DNA into a host cell. Because the DNA genetic code is universal, bacteria read the human gene and make identical human insulin.' };
    return { title: 'Enzymes used in genetic modification', spec: 'B5.12', kind: 'diagram', svg,
      q: 'Which enzymes are represented by Enzyme P (cutting DNA) and Enzyme Q (joining DNA)?',
      o: [
        'Enzyme P = restriction enzyme; Enzyme Q = DNA ligase',
        'Enzyme P = DNA ligase; Enzyme Q = restriction enzyme',
        'Enzyme P = amylase enzyme; Enzyme Q = protease enzyme',
        'Enzyme P = lipase enzyme; Enzyme Q = restriction enzyme'
      ],
      x: 'Restriction enzymes (P) cut DNA at specific base sequences to isolate the gene and open the plasmid; DNA ligase (Q) joins (splices) the gene into the plasmid to form recombinant DNA.' };
  };

  /* ---------- reversible reactions: CuSO4·5H2O & NH4Cl (C3c: C3.17 / C3.18) ---------- */
  M.reversible = r => {
    const W = 480, H = 222;
    if (r.hard) {
      let g = T(W / 2, 18, 'Heating solid ammonium chloride in a boiling tube', { size: 12, w: 700 });
      // Boiling tube angled slightly or upright
      g += `<path d="M180 34V166Q180 186 200 186H220Q240 186 240 166V34" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
      g += `<ellipse cx="210" cy="172" rx="22" ry="8" fill="#e2e8f0" stroke="${INK}"/>`;
      g += `<rect x="182" y="58" width="56" height="22" fill="#cbd5e1" opacity=".85" stroke="${INK}" stroke-dasharray="3 2"/>`;
      g += arrow(210, 156, 210, 92, INK, 1.8);
      // Flame below
      g += `<path d="M210 190C202 204 205 214 210 216C215 214 218 204 210 190Z" fill="#fed7aa" stroke="${INK}" stroke-width="1.4"/>`;
      g += T(168, 174, 'White solid NH₄Cl', { size: 10, w: 700, a: 'end' }) + T(168, 188, '(hot bottom)', { size: 9.5, a: 'end', fill: '#444' });
      g += T(254, 126, 'Colourless gases:', { size: 10, w: 600, a: 'start' }) + T(254, 140, 'NH₃(g) + HCl(g)', { size: 10.5, w: 700, a: 'start' });
      g += T(254, 68, 'White ring of NH₄Cl(s)', { size: 10.5, w: 700, a: 'start' }) + T(254, 82, 're-forms at cooler top', { size: 9.5, a: 'start', fill: '#444' });
      const svg = wrap(W, H, g);
      return { title: 'Reversible thermal decomposition of NH₄Cl', spec: 'C3.18', kind: 'diagram', svg,
        q: 'Why does a white solid re-form near the cooler top of the boiling tube?',
        o: [
          'NH₄Cl undergoes reversible thermal decomposition into NH₃ and HCl gases, which recombine on cooling',
          'NH₄Cl simply undergoes physical sublimation from solid to gas and condenses back without reacting',
          'NH₄Cl reacts permanently with oxygen from the air to form insoluble ammonium oxide crystals',
          'Water of crystallisation evaporates from the bottom and freezes back into ice crystals near the top'
        ],
        x: 'NH₄Cl(s) ⇌ NH₃(g) + HCl(g) is a reversible chemical reaction (thermal decomposition), NOT physical sublimation: the two gases recombine into solid NH₄Cl where the tube is cooler.' };
    }
    let g = T(W / 2, 18, 'Reversible dehydration and hydration of copper(II) sulfate', { size: 12, w: 700 });
    g += `<rect x="24" y="48" width="166" height="122" rx="8" fill="#dbeafe" stroke="${INK}" stroke-width="1.8"/>`;
    g += T(107, 84, 'Hydrated CuSO₄·5H₂O', { size: 11.5, w: 700 }) + T(107, 108, 'Blue crystals', { size: 11, fill: '#1e40af', w: 700 }) + T(107, 134, '(contains water)', { size: 9.5, fill: '#333' });
    g += `<rect x="290" y="48" width="166" height="122" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="1.8"/>`;
    g += T(373, 84, 'Anhydrous CuSO₄ + H₂O', { size: 11, w: 700 }) + T(373, 108, 'White powder', { size: 11, w: 700 }) + T(373, 134, '(water driven off)', { size: 9.5, fill: '#333' });
    g += arrow(196, 86, 284, 86, INK, 2.2) + T(240, 74, '+ heat (endo)', { size: 10, w: 700 });
    g += arrow(284, 132, 196, 132, INK, 2.2) + T(240, 152, '+ water (Step Y)', { size: 10, w: 700 });
    g += T(W / 2, 200, 'Symbol ⇌ shows the reaction can proceed in both forward and reverse directions', { size: 10, fill: '#444' });
    const svg = wrap(W, H, g);
    return { title: 'Reversible hydration of copper(II) sulfate', spec: 'C3.17', kind: 'diagram', svg,
      q: 'What is observed in Step Y when water is added to white anhydrous copper(II) sulfate?',
      o: [
        'It turns blue and the reaction is exothermic (the tube gets warmer)',
        'It turns blue and the reaction is endothermic (the tube gets colder)',
        'It stays white and fizzes vigorously as hydrogen gas is released',
        'It turns black and melts because copper(II) oxide is formed instead'
      ],
      x: 'Heating blue hydrated CuSO₄·5H₂O is endothermic, so the reverse reaction (adding water to white anhydrous CuSO₄) turns it blue and is exothermic — the reverse energy change.' };
  };

  /* ---------- mains electricity: 3-pin plug & fault safety (P2b: P2.2 / P2.3) ---------- */
  M.mainsplug = r => {
    const W = 470, H = 228;
    const labs = sh(['P', 'Q', 'R'], r);
    const lEarth = labs[0], lNeut = labs[1], lLive = labs[2];
    let g = T(W / 2, 18, 'Inside a UK 3-pin mains plug (wires labelled P, Q and R)', { size: 12, w: 700 });
    // Plug outline
    g += `<path d="M170 38H300L342 96V184H128V96Z" fill="#f8fafc" stroke="${INK}" stroke-width="2.2"/>`;
    // 3 pins
    g += `<rect x="225" y="50" width="20" height="24" rx="2" fill="#cbd5e1" stroke="${INK}" stroke-width="1.6"/>`;
    g += `<rect x="150" y="106" width="24" height="18" rx="2" fill="#cbd5e1" stroke="${INK}" stroke-width="1.6"/>`;
    g += `<rect x="296" y="106" width="24" height="18" rx="2" fill="#cbd5e1" stroke="${INK}" stroke-width="1.6"/>`;
    // Fuse on right (between live pin and live wire)
    g += `<rect x="288" y="132" width="38" height="16" rx="3" fill="#fef08a" stroke="${INK}" stroke-width="1.6"/>` + T(307, 144, 'Fuse', { size: 9.5, w: 700 });
    g += `<line x1="308" y1="124" x2="308" y2="132" stroke="${INK}" stroke-width="2.2"/>`;
    // Wires into cable grip
    g += `<path d="M235 74V166" fill="none" stroke="#16a34a" stroke-width="3.2" stroke-dasharray="6 3"/>`;
    g += `<path d="M162 124V156Q162 168 228 168" fill="none" stroke="#2563eb" stroke-width="3.2"/>`;
    g += `<path d="M307 148V158Q307 168 242 168" fill="none" stroke="#92400e" stroke-width="3.2"/>`;
    // Cable grip
    g += `<rect x="210" y="164" width="50" height="14" rx="2" fill="#94a3b8" stroke="${INK}" stroke-width="1.4"/>` + T(235, 198, 'Cable grip', { size: 10, fill: '#444' });
    // Labels
    g += `<line x1="245" y1="62" x2="346" y2="62" stroke="#555" stroke-width="1.2" stroke-dasharray="3 2"/>` + T(352, 66, `${lEarth} (green/yellow)`, { size: 10.5, w: 700, a: 'start' });
    g += T(118, 118, `${lNeut} (blue)`, { size: 10.5, w: 700, a: 'end' });
    g += T(352, 118, `${lLive} (brown)`, { size: 10.5, w: 700, a: 'start' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Earth wire and fuse fault protection', spec: 'P2.3', kind: 'diagram', svg,
      q: `If the live wire (${lLive}) comes loose and touches the metal casing of a toaster, how do wire ${lEarth} and the fuse prevent electric shock?`,
      o: [
        `Wire ${lEarth} provides a low-resistance path to earth, causing a large current surge that melts the fuse`,
        `Wire ${lEarth} carries normal operating current back to the mains, keeping the casing at 230 V safely`,
        `The fuse stops any current entering the toaster during normal use so the metal case can never heat up`,
        `Wire ${lEarth} insulates the metal casing with plastic so no charge can ever flow through the fuse wire`
      ],
      x: `The earth wire (${lEarth}) connects the metal casing to earth via a very low-resistance path; a live fault causes a large surge current that melts the fuse on the live wire (${lLive}) and disconnects the supply.` };
    return { title: 'UK 3-pin mains plug wiring', spec: 'P2.2', kind: 'diagram', svg,
      q: 'Which wire is connected to the fuse, and why must the fuse be on that wire?',
      o: [
        `Wire ${lLive} (live) so that when the fuse melts, the appliance is disconnected from the 230 V supply`,
        `Wire ${lNeut} (neutral) so that the appliance stays at 230 V while current stops returning to the mains`,
        `Wire ${lEarth} (earth) so that normal current flows safely through the metal casing during everyday use`,
        `Wire ${lNeut} (neutral) because the neutral wire carries alternating 230 V voltage into the fuse first`
      ],
      x: `The fuse is always wired in series with the brown live wire (${lLive}) so melting the fuse completely isolates the appliance from the high-voltage (230 V) live supply.` };
  };

  /* ---------- work done on a ramp & GPE ↔ KE track (P4c: P4.12 / P4.14) ---------- */
  M.gpeke = r => {
    const W = 470, H = 226;
    if (r.hard) {
      const m = r.pick([2, 4, 5, 10]), h = r.pick([5, 8, 10, 12]), gpe = m * 10 * h;
      let g = T(W / 2, 18, `Frictionless track: trolley of mass ${m} kg released from rest at A (g = 10 N/kg)`, { size: 11.5, w: 700 });
      g += `<path d="M56 64C108 64 140 176 218 176C282 176 312 120 370 120H426" fill="none" stroke="${INK}" stroke-width="2.6"/>`;
      g += `<line x1="36" y1="178" x2="436" y2="178" stroke="#64748b" stroke-width="1.4" stroke-dasharray="5 3"/>`;
      // Carts at A, B, C
      g += `<circle cx="72" cy="57" r="7" fill="#111"/>` + T(72, 43, 'A (rest)', { size: 11, w: 700 });
      g += `<circle cx="218" cy="169" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>` + T(218, 155, 'B (lowest)', { size: 11, w: 700 });
      g += `<circle cx="386" cy="113" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>` + T(386, 99, 'C', { size: 11, w: 700 });
      // Height bars
      g += `<line x1="46" y1="64" x2="46" y2="178" stroke="${INK}" stroke-width="1.3" stroke-dasharray="3 2"/>` + T(38, 124, `${h} m`, { size: 11, w: 700, a: 'end' });
      g += `<line x1="416" y1="120" x2="416" y2="178" stroke="${INK}" stroke-width="1.3" stroke-dasharray="3 2"/>` + T(424, 152, `${h / 2} m`, { size: 11, w: 700, a: 'start' });
      g += T(W / 2, 212, 'Ignore air resistance and friction (Not to scale)', { size: 10, fill: '#444' });
      const svg = wrap(W, H, g);
      return { title: 'GPE and KE on a frictionless track', spec: 'P4.14', kind: 'diagram', svg,
        q: `What is the kinetic energy of the ${m} kg trolley when it reaches position C (halfway up, at height ${h / 2} m)?`,
        o: [`${n(gpe / 2)} J`, `${n(gpe)} J`, `${n(m * h)} J`, '0 J'],
        x: `Total energy at A is GPE = mgh = ${m} × 10 × ${h} = ${n(gpe)} J. At C (height ${h / 2} m), remaining GPE = ${n(gpe / 2)} J, so by conservation of energy KE = ${n(gpe)} − ${n(gpe / 2)} = ${n(gpe / 2)} J.` };
    }
    const F = r.pick([20, 30, 40, 50]), d = r.pick([4, 5, 6, 8]), h = r.pick([1.5, 2, 2.5]), wDone = F * d;
    let g = T(W / 2, 18, 'Pulling a crate up a smooth ramp at steady speed', { size: 12, w: 700 });
    g += `<polygon points="74,178 366,178 366,76" fill="#f1f5f9" stroke="${INK}" stroke-width="2"/>`;
    // Crate on slope
    g += `<g transform="translate(210,124) rotate(-19.2)"><rect x="-24" y="-26" width="48" height="26" fill="#cbd5e1" stroke="${INK}" stroke-width="1.8"/>`
      + arrow(24, -13, 82, -13, '#c8001e', 2.4) + T(56, -21, `F = ${F} N`, { size: 11, w: 700, fill: '#c8001e' }) + `</g>`;
    g += T(238, 158, `ramp length = ${d} m`, { size: 11, w: 700 });
    g += T(378, 132, `h = ${h} m`, { size: 11, w: 700, a: 'start' });
    g += T(W / 2, 206, 'Work done = force × distance moved in the direction of the force', { size: 10, fill: '#444' });
    const svg = wrap(W, H, g);
    return { title: 'Work done pulling a crate up a ramp', spec: 'P4.12', kind: 'diagram', svg,
      q: `What is the work done by the ${F} N pulling force in moving the crate all the way up the ${d} m ramp?`,
      o: [`${n(wDone)} J`, `${n(F * h)} J`, `${n(F * (d + h))} J`, `${n(F / d)} J`],
      x: `Use W = F × d with the distance moved IN THE DIRECTION of the ${F} N force (the ${d} m ramp length, not the vertical height ${h} m): W = ${F} × ${d} = ${n(wDone)} J.` };
  };

  /* ---------- industrial fermenter (B5a: B5.8) ---------- */
  M.fermenter = r => {
    const W = 480, H = 236;
    const labs = sh(['W', 'X', 'Y', 'Z'], r);
    const lCool = labs[0], lPad = labs[1], lAir = labs[2], lProbe = labs[3];
    let g = T(W / 2, 18, 'Industrial fermenter for growing microorganisms', { size: 12, w: 700 });
    // Cooling water jacket (outer) + vessel (inner)
    g += `<rect x="150" y="42" width="160" height="154" rx="18" fill="#dbeafe" stroke="${INK}" stroke-width="2"/>`;
    g += `<rect x="166" y="48" width="128" height="136" rx="12" fill="#f8fafc" stroke="${INK}" stroke-width="1.6"/>`;
    // Liquid culture inside
    g += `<rect x="167" y="88" width="126" height="95" rx="8" fill="#fef3c7" opacity=".75"/>`;
    // Stirring shaft + paddles
    g += `<line x1="230" y1="30" x2="230" y2="164" stroke="${INK}" stroke-width="2.4"/>`;
    g += `<rect x="196" y="114" width="68" height="8" rx="2" fill="#64748b" stroke="${INK}"/>`;
    g += `<rect x="196" y="144" width="68" height="8" rx="2" fill="#64748b" stroke="${INK}"/>`;
    // Air sparger at bottom
    g += `<path d="M126 170H260" stroke="${INK}" stroke-width="2.2"/>`;
    [194, 214, 234, 252].forEach(bx => { g += `<circle cx="${bx}" cy="160" r="3" fill="#fff" stroke="${INK}"/>`; });
    // pH & temperature probe on right
    g += `<rect x="270" y="60" width="8" height="72" rx="2" fill="#94a3b8" stroke="${INK}"/>`;
    // Callout lines & labels
    g += `<line x1="150" y1="74" x2="112" y2="74" stroke="#555" stroke-dasharray="3 2"/>` + T(106, 72, `${lCool}: water jacket`, { size: 10.5, w: 700, a: 'end' }) + T(106, 86, '(cold water in/out)', { size: 9, a: 'end', fill: '#444' });
    g += `<line x1="126" y1="170" x2="108" y2="170" stroke="#555" stroke-dasharray="3 2"/>` + T(104, 168, `${lAir}: sterile air`, { size: 10.5, w: 700, a: 'end' }) + T(104, 182, 'supply (sparger)', { size: 9, a: 'end', fill: '#444' });
    g += `<line x1="264" y1="148" x2="328" y2="148" stroke="#555" stroke-dasharray="3 2"/>` + T(334, 146, `${lPad}: stirring paddles`, { size: 10.5, w: 700, a: 'start' }) + T(334, 160, '(motor driven)', { size: 9, a: 'start', fill: '#444' });
    g += `<line x1="278" y1="84" x2="328" y2="84" stroke="#555" stroke-dasharray="3 2"/>` + T(334, 82, `${lProbe}: pH & temp probes`, { size: 10.5, w: 700, a: 'start' }) + T(334, 96, '(acid/alkali control)', { size: 9, a: 'start', fill: '#444' });
    g += T(W / 2, 218, 'Aseptic steam sterilisation prevents unwanted contaminating microbes', { size: 10, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Controlling temperature in a fermenter', spec: 'B5.8', kind: 'diagram', svg,
      q: `Why is feature ${lCool} (the cooling water jacket) essential during large-scale fermentation?`,
      o: [
        'Respiration by microorganisms releases heat that would overheat the culture and denature enzymes',
        'Water from the cooling jacket diffuses through the steel wall to dilute toxic ethanol inside',
        'Microorganisms absorb heat during respiration so cold water prevents the culture from freezing',
        'Cold water kills all bacteria inside the vessel so only non-living enzymes continue reacting'
      ],
      x: `Microorganisms release heat energy during respiration; without cooling jacket ${lCool}, temperature rises above the optimum and enzymes denature, killing the culture.` };
    return { title: 'Features of an industrial fermenter', spec: 'B5.8', kind: 'diagram', svg,
      q: `What is the main function of feature ${lPad} (the motor-driven stirring paddles)?`,
      o: [
        'Keep microorganisms mixed evenly with nutrients, oxygen, and uniform temperature throughout',
        'Chop the microbial cell walls open so enzymes leak out directly into the surrounding water',
        'Pump cold cooling water through the outer jacket to prevent enzymes from denaturing',
        'Sterilise the incoming air supply by filtering out competing bacteria and fungal spores'
      ],
      x: `Stirring paddles (${lPad}) keep the culture mixed so microorganisms stay suspended with even access to nutrients, oxygen, and an even temperature.` };
  };

  /* ---------- excretion in plants & humans (B2i: B2.70 / B2.71) ---------- */
  M.excrete = r => {
    const W = 480, H = 220;
    if (r.hard) {
      let g = T(W / 2, 18, 'Human excretory organs and metabolic waste products', { size: 12, w: 700 });
      const orgs = sh([
        { name: 'Lungs', waste: 'Carbon dioxide (CO₂)', src: 'from cellular respiration' },
        { name: 'Kidneys', waste: 'Urea, excess water & salts', src: 'in urine' },
        { name: 'Skin', waste: 'Water, salts & trace urea', src: 'from sweat glands (sweat)' }
      ], r);
      const ids = ['Organ P', 'Organ Q', 'Organ R'];
      orgs.forEach((o, i) => {
        o.id = ids[i];
        const x = 12 + i * 156;
        g += `<rect x="${x}" y="36" width="146" height="148" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="1.6"/>`;
        g += T(x + 73, 58, o.id, { size: 12, w: 700 });
        g += `<line x1="${x + 14}" y1="68" x2="${x + 132}" y2="68" stroke="#cbd5e1"/>`;
        g += T(x + 73, 98, 'Excretes:', { size: 10, fill: '#444' });
        g += T(x + 73, 118, o.waste.split(',')[0], { size: 10.5, w: 700 });
        if (o.waste.includes(',')) g += T(x + 73, 134, o.waste.slice(o.waste.indexOf(',') + 2), { size: 9.5, w: 600 });
        g += T(x + 73, 162, o.src, { size: 9, fill: '#555' });
      });
      g += T(W / 2, 206, 'Excretion removes metabolic waste made by chemical reactions inside cells', { size: 10, fill: '#444' });
      const svg = wrap(W, H, g);
      const kid = orgs.find(x => x.name === 'Kidneys'), lng = orgs.find(x => x.name === 'Lungs');
      return { title: 'Human organs of excretion', spec: 'B2.71', kind: 'diagram', svg,
        q: `Which organ is the kidneys, and why is passing faeces from the rectum NOT listed as excretion?`,
        o: [
          `${kid.id} is the kidneys; faeces is undigested food that never entered cells, so passing it is egestion`,
          `${lng.id} is the kidneys; faeces is metabolic waste made in the liver and excreted through the lungs`,
          `${kid.id} is the kidneys; faeces is excreted through the skin whenever body temperature rises sharply`,
          `${orgs.find(x => x.name === 'Skin').id} is the kidneys; faeces consists mainly of urea filtered directly from blood plasma`
        ],
        x: `Kidneys (${kid.id}) excrete urea, excess water and salts in urine. Passing faeces is EGESTION (removal of undigested food), not excretion of metabolic waste.` };
    }
    let g = T(W / 2, 18, 'Gas excretion through leaf stomata in bright light vs darkness', { size: 12, w: 700 });
    g += `<rect x="20" y="38" width="208" height="148" rx="8" fill="#fefce8" stroke="${INK}" stroke-width="1.6"/>`;
    g += T(124, 58, 'Condition A: Bright sunlight', { size: 11, w: 700 }) + T(124, 76, 'Photosynthesis > Respiration', { size: 9.8, fill: '#166534', w: 600 });
    g += `<ellipse cx="96" cy="144" rx="48" ry="20" fill="#bbf7d0" stroke="${INK}" stroke-width="1.6"/>` + T(96, 148, 'Leaf', { size: 11, w: 700 });
    g += arrow(128, 132, 174, 114, '#166534', 2.2) + T(174, 105, 'Net Gas X out', { size: 10, w: 700, fill: '#166534' });
    g += `<rect x="252" y="38" width="208" height="148" rx="8" fill="#f1f5f9" stroke="${INK}" stroke-width="1.6"/>`;
    g += T(356, 58, 'Condition B: Complete darkness', { size: 11, w: 700 }) + T(356, 76, 'Respiration only (no photo.)', { size: 9.8, fill: '#991b1b', w: 600 });
    g += `<ellipse cx="328" cy="144" rx="48" ry="20" fill="#cbd5e1" stroke="${INK}" stroke-width="1.6"/>` + T(328, 148, 'Leaf', { size: 11, w: 700 });
    g += arrow(360, 132, 406, 114, '#991b1b', 2.2) + T(406, 105, 'Net Gas Y out', { size: 10, w: 700, fill: '#991b1b' });
    g += T(W / 2, 206, 'Both gases diffuse out through stomatal pores as metabolic waste', { size: 10, fill: '#444' });
    const svg = wrap(W, H, g);
    return { title: 'Excretion in flowering plants', spec: 'B2.70', kind: 'diagram', svg,
      q: 'Which metabolic waste gases are excreted as Gas X (in bright sunlight) and Gas Y (in darkness)?',
      o: [
        'Gas X = oxygen (from photosynthesis); Gas Y = carbon dioxide (from respiration)',
        'Gas X = carbon dioxide (from photosynthesis); Gas Y = oxygen (from respiration)',
        'Gas X = nitrogen (from soil nitrates); Gas Y = oxygen (from transpiration)',
        'Gas X = oxygen only; plants do not excrete any gas during complete darkness'
      ],
      x: 'Plants excrete oxygen (from photosynthesis, exceeding respiration in bright light) and carbon dioxide (from respiration, the only process occurring in darkness) through their stomata.' };
  };

  /* ---------- structural isomers of C4H10 / C4H8 (C4a: C4.3 / C4.5) ---------- */
  M.isomers = r => {
    const W = 480, H = 248;
    const isAlkene = r.hard;
    let g = T(W / 2, 18, `Displayed formulae of two hydrocarbons, P and Q (both ${isAlkene ? 'C₄H₈' : 'C₄H₁₀'})`, { size: 12, w: 700 });
    g += `<rect x="14" y="32" width="218" height="184" rx="8" fill="#fff" stroke="${INK}" stroke-width="1.6"/>` + T(123, 49, 'Molecule P', { size: 11.5, w: 700 });
    g += `<rect x="248" y="32" width="218" height="184" rx="8" fill="#fff" stroke="${INK}" stroke-width="1.6"/>` + T(357, 49, 'Molecule Q', { size: 11.5, w: 700 });
    const hUp = (x, y) => `<line x1="${x}" y1="${y - 9}" x2="${x}" y2="${y - 19}" stroke="${INK}" stroke-width="1.5"/>` + T(x, y - 22, 'H', { size: 10.5, w: 600 });
    const hDn = (x, y) => `<line x1="${x}" y1="${y + 8}" x2="${x}" y2="${y + 18}" stroke="${INK}" stroke-width="1.5"/>` + T(x, y + 29, 'H', { size: 10.5, w: 600 });
    const hLt = (x, y) => `<line x1="${x - 8}" y1="${y}" x2="${x - 18}" y2="${y}" stroke="${INK}" stroke-width="1.5"/>` + T(x - 24, y + 4, 'H', { size: 10.5, w: 600 });
    const hRt = (x, y) => `<line x1="${x + 8}" y1="${y}" x2="${x + 18}" y2="${y}" stroke="${INK}" stroke-width="1.5"/>` + T(x + 24, y + 4, 'H', { size: 10.5, w: 600 });
    const cChain = (xs, y, dblIdx) => {
      let s = '';
      for (let i = 0; i < xs.length - 1; i++) {
        if (i === dblIdx) s += `<line x1="${xs[i] + 8}" y1="${y - 2.6}" x2="${xs[i + 1] - 8}" y2="${y - 2.6}" stroke="${INK}" stroke-width="1.8"/><line x1="${xs[i] + 8}" y1="${y + 2.6}" x2="${xs[i + 1] - 8}" y2="${y + 2.6}" stroke="${INK}" stroke-width="1.8"/>`;
        else s += `<line x1="${xs[i] + 8}" y1="${y}" x2="${xs[i + 1] - 8}" y2="${y}" stroke="${INK}" stroke-width="1.8"/>`;
      }
      xs.forEach(x => { s += T(x, y + 4.5, 'C', { size: 12.5, w: 700 }); });
      return s;
    };
    if (!isAlkene) {
      // Butane (straight 4-C chain) vs Methylpropane (branched 3-C + branch) — complete C–H displayed formulae
      const pXs = [68, 105, 142, 179], py = 100;
      g += cChain(pXs, py, -1) + hLt(68, py) + hRt(179, py) + pXs.map(x => hUp(x, py) + hDn(x, py)).join('');
      g += T(123, 186, 'CH₃CH₂CH₂CH₃', { size: 10.5, w: 700 }) + T(123, 203, 'straight 4-carbon chain', { size: 9.5, fill: '#444' });
      const qXs = [315, 357, 399], qy = 84, by = 126;
      g += cChain(qXs, qy, -1) + hLt(315, qy) + hUp(315, qy) + hDn(315, qy) + hUp(357, qy) + hRt(399, qy) + hUp(399, qy) + hDn(399, qy);
      g += `<line x1="357" y1="${qy + 8}" x2="357" y2="${by - 9}" stroke="${INK}" stroke-width="1.8"/>` + T(357, by + 4.5, 'C', { size: 12.5, w: 700 }) + hLt(357, by) + hRt(357, by) + hDn(357, by);
      g += T(357, 186, 'CH₃CH(CH₃)CH₃', { size: 10.5, w: 700 }) + T(357, 203, 'branched 3-carbon chain', { size: 9.5, fill: '#444' });
    } else {
      // But-1-ene vs But-2-ene — complete C–H displayed formulae (exact 4 bonds per C)
      const pXs = [68, 105, 142, 179], py = 100;
      g += cChain(pXs, py, 0) + hLt(68, py) + hUp(68, py) + hDn(105, py) + hUp(142, py) + hDn(142, py) + hRt(179, py) + hUp(179, py) + hDn(179, py);
      g += T(123, 186, 'CH₂=CHCH₂CH₃', { size: 10.5, w: 700 }) + T(123, 203, 'C=C between C1 and C2', { size: 9.5, fill: '#444' });
      const qXs = [302, 339, 376, 413], qy = 100;
      g += cChain(qXs, qy, 1) + hLt(302, qy) + hUp(302, qy) + hDn(302, qy) + hUp(339, qy) + hDn(376, qy) + hRt(413, qy) + hUp(413, qy) + hDn(413, qy);
      g += T(357, 186, 'CH₃CH=CHCH₃', { size: 10.5, w: 700 }) + T(357, 203, 'C=C between C2 and C3', { size: 9.5, fill: '#444' });
    }
    g += T(W / 2, 234, 'Both molecules contain only carbon and hydrogen atoms (4 covalent bonds per C)', { size: 10, fill: '#444' });
    const svg = wrap(W, H, g);
    if (isAlkene) return { title: 'Position isomers of butene (C₄H₈)', spec: 'C4.5', kind: 'diagram', svg,
      q: 'Why are Molecule P (but-1-ene) and Molecule Q (but-2-ene) classified as isomers?',
      o: [
        'They have the same molecular formula (C₄H₈) but different structural formulae (C=C position)',
        'They have different molecular formulae because moving the C=C bond changes the number of H atoms',
        'They are different polymers formed when ethene monomers add together at high temperature',
        'They have the same structural formula and differ only by rotating the same molecule upside down'
      ],
      x: 'Isomers have the SAME molecular formula (C₄H₈) but DIFFERENT structural formulae — here the C=C double bond sits at different carbon positions along the 4-carbon chain.' };
    return { title: 'Chain isomers of C₄H₁₀', spec: 'C4.3', kind: 'diagram', svg,
      q: 'What is the empirical formula of both Molecule P and Molecule Q (molecular formula C₄H₁₀)?',
      o: [
        'C₂H₅ (the simplest whole-number ratio of carbon to hydrogen atoms)',
        'C₄H₁₀ (empirical formula is always identical to molecular formula)',
        'CH₂ (the general formula ratio shared by every hydrocarbon family)',
        'C₂H₄ (found by dividing both subscripts by two and subtracting one H)'
      ],
      x: 'The empirical formula is the simplest whole-number ratio of atoms of each element in a compound: dividing C₄H₁₀ by 2 gives C₂H₅.' };
  };

  /* ---------- characteristics of living organisms: MRS C GREN (B1a: B1.1) ---------- */
  M.mrsgren = r => {
    const W = 480, H = 232;
    if (r.hard) {
      const pairs = sh([
        { tag: 'Process P', desc: 'CO₂ + urea removed from cells', kind: 'Excretion' },
        { tag: 'Process Q', desc: 'Undigested food leaves rectum', kind: 'Egestion (NOT excretion)' },
        { tag: 'Process R', desc: 'Glucose broken down releasing ATP', kind: 'Respiration' },
        { tag: 'Process S', desc: 'Ribcage moves air in and out', kind: 'Ventilation (breathing)' }
      ], r);
      const labs = ['Box A', 'Box B', 'Box C', 'Box D'];
      let g = T(W / 2, 18, 'Comparing true cellular life processes with common exam traps', { size: 12, w: 700 });
      pairs.forEach((p, i) => {
        p.box = labs[i];
        const col = i % 2, row = Math.floor(i / 2);
        const x = 14 + col * 232, y = 36 + row * 82;
        g += `<rect x="${x}" y="${y}" width="220" height="70" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="1.6"/>`;
        g += T(x + 110, y + 22, labs[i], { size: 11.5, w: 700 });
        g += T(x + 110, y + 48, p.desc, { size: 10, fill: '#222' });
      });
      g += T(W / 2, 218, 'Living organisms carry out all eight MRS C GREN characteristics', { size: 10, fill: '#444' });
      const svg = wrap(W, H, g);
      const bExc = pairs.find(x => x.kind === 'Excretion').box;
      const bEge = pairs.find(x => x.kind.startsWith('Egestion')).box;
      const bRes = pairs.find(x => x.kind === 'Respiration').box;
      const bVen = pairs.find(x => x.kind.startsWith('Ventilation')).box;
      return { title: 'Respiration vs breathing and excretion vs egestion', spec: 'B1.1', kind: 'diagram', svg,
        q: 'Which two boxes show the true MRS C GREN characteristics of excretion and respiration?',
        o: [
          `${bExc} (excretion) and ${bRes} (respiration) because both involve cellular metabolic reactions`,
          `${bEge} (excretion) and ${bVen} (respiration) because both push material out of the body`,
          `${bExc} (excretion) and ${bVen} (respiration) because breathing releases ATP inside lung cells`,
          `${bEge} (excretion) and ${bRes} (respiration) because undigested faeces is a metabolic waste`
        ],
        x: `Excretion (${bExc}) removes metabolic waste made by cells (faeces in ${bEge} is egestion), and respiration (${bRes}) releases energy from glucose inside cells (moving air in ${bVen} is breathing/ventilation).` };
    }
    const items = [
      ['M', 'Movement', 'Changing position'],
      ['R', 'Respiration', 'Releasing energy'],
      ['S', 'Sensitivity', 'Detecting stimuli'],
      ['C', 'Control', 'Internal conditions'],
      ['G', 'Growth', 'Increasing dry mass'],
      ['R', 'Reproduction', 'Making offspring'],
      ['E', 'Excretion', 'Metabolic waste out'],
      ['N', 'Nutrition', 'Obtaining nutrients']
    ];
    const hideIdx = r.pick([2, 3, 6]);
    let g = T(W / 2, 18, 'Eight shared characteristics of living organisms (MRS C GREN)', { size: 12, w: 700 });
    items.forEach(([lettr, nm, sub], i) => {
      const col = i % 4, row = Math.floor(i / 4);
      const x = 12 + col * 116, y = 36 + row * 86, hi = i === hideIdx;
      g += `<rect x="${x}" y="${y}" width="108" height="74" rx="7" fill="${hi ? '#fef3c7' : '#f8fafc'}" stroke="${INK}" stroke-width="${hi ? 2.4 : 1.5}"${hi ? ' stroke-dasharray="5 3"' : ''}/>`;
      g += T(x + 54, y + 20, hi ? '?' : lettr, { size: 14, w: 700 });
      g += T(x + 54, y + 40, hi ? 'Characteristic X' : nm, { size: 10.5, w: 700 });
      g += T(x + 54, y + 58, sub, { size: 9, fill: '#444' });
    });
    g += T(W / 2, 220, 'Plants and animals both carry out all eight characteristics', { size: 10, fill: '#444' });
    const svg = wrap(W, H, g);
    const ans = items[hideIdx][1];
    const pool = ['Sensitivity', 'Control', 'Excretion', 'Photosynthesis', 'Breathing', 'Egestion'];
    return { title: 'Characteristics of living organisms', spec: 'B1.1', kind: 'diagram', svg,
      q: `Which characteristic of living organisms belongs in box X ("${items[hideIdx][2]}")?`,
      o: [ans, ...others(ans, pool, r)],
      x: `The eight characteristics are Movement, Respiration, Sensitivity, Control of internal conditions, Growth, Reproduction, Excretion and Nutrition. "${items[hideIdx][2]}" describes ${ans}.` };
  };

  /* ---------- selective breeding over generations (B5b: B5.10 / B5.11) ---------- */
  M.selbreed = r => {
    const W = 480, H = 228;
    const isPlant = r.int(0, 1);
    const titleTxt = isPlant ? 'Selective breeding of wheat for high grain yield' : 'Selective breeding of dairy cattle for high milk yield';
    const parentTxt = isPlant ? 'Select wheat plants\nwith highest grain yield' : 'Select bull & cow from\nhighest milk-yield lines';
    const crossTxt = isPlant ? 'Cross-pollinate\nselected parents' : 'Breed selected\nmale and female';
    const offTxt = isPlant ? 'Grow seeds & pick\nbest offspring' : 'Raise calves & pick\nbest offspring';
    let g = T(W / 2, 18, titleTxt, { size: 12, w: 700 });
    const boxes = [
      ['Step 1', parentTxt, '#f8fafc'],
      ['Step 2', crossTxt, '#f8fafc'],
      ['Step 3', offTxt, '#fef3c7'],
      ['Step 4', 'Repeat over many\ngenerations', '#dcfce7']
    ];
    boxes.forEach(([hd, bd, fill], i) => {
      const x = 10 + i * 118;
      g += `<rect x="${x}" y="44" width="106" height="106" rx="8" fill="${fill}" stroke="${INK}" stroke-width="${i === 3 ? 2 : 1.5}"/>`;
      g += T(x + 53, 66, hd, { size: 11, w: 700 });
      bd.split('\n').forEach((ln, k) => { g += T(x + 53, 98 + k * 17, ln, { size: 9.5, fill: '#222' }); });
      if (i < 3) g += arrow(x + 106, 97, x + 118, 97, INK, 2);
    });
    // Loopback arrow from Step 4 back to Step 1
    g += `<path d="M417 150V178H63V156" fill="none" stroke="${INK}" stroke-width="1.8" stroke-dasharray="5 3"/>` + arrowHead(63, 150, -90, INK, 8);
    g += T(W / 2, 194, 'Selection loop repeated across many generations', { size: 10, w: 600, fill: '#333' });
    g += T(W / 2, 214, 'All individuals remain the same species (no foreign DNA inserted)', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Risks and limits of selective breeding', spec: 'B5.11', kind: 'diagram', svg,
      q: 'Why does repeating this selective breeding loop over many generations increase the risk of inherited disease?',
      o: [
        'Breeding closely related individuals reduces genetic variation and increases homozygous recessive alleles',
        'Repeating the loop inserts bacterial plasmids that mutate every dominant allele into a recessive one',
        'Selecting high-yield parents removes all chromosomes so offspring cannot repair damaged body cells',
        'Crossing parents over many generations always creates a brand-new sterile species unable to reproduce'
      ],
      x: 'Inbreeding closely related parents narrows the gene pool (reduces genetic variation), making offspring more likely to inherit two copies of harmful recessive alleles and leaving the population vulnerable to new diseases.' };
    return { title: 'Process of selective breeding', spec: 'B5.10', kind: 'diagram', svg,
      q: 'Why must Step 4 (repeating selection across many generations) be carried out rather than stopping after one cross?',
      o: [
        'Desired alleles gradually increase in frequency until most offspring inherit the desired characteristic',
        'One cross produces clones with zero variation, so extra crosses are needed to create new mutations',
        'Animals and plants only pass on acquired characteristics after five generations of training',
        'The first generation never inherits any alleles from the male parent in selective breeding'
      ],
      x: 'Desired characteristics are controlled by alleles; repeatedly selecting and breeding the best offspring increases the frequency of those desirable alleles in the population over generations.' };
  };

  /* ---------- crucible combustion practical: empirical formula of MgO (C1e: C1.36 / C1.33) ---------- */
  M.crucible = r => {
    const W = 480, H = 228;
    const mCruc = r.pick([24.00, 25.20, 26.50]);
    const mult = r.pick([1, 2]);
    const mMg = +(0.24 * mult).toFixed(2), mO = +(0.16 * mult).toFixed(2);
    const mStart = +(mCruc + mMg).toFixed(2), mEnd = +(mCruc + mMg + mO).toFixed(2);
    let g = T(W / 2, 18, 'Determining the empirical formula of magnesium oxide by combustion', { size: 12, w: 700 });
    // Crucible + lid on pipe-clay triangle + tripod (left side)
    g += `<line x1="68" y1="154" x2="188" y2="154" stroke="${INK}" stroke-width="2.4"/>`; // tripod top
    g += `<line x1="80" y1="154" x2="66" y2="206" stroke="${INK}" stroke-width="2.2"/>`;
    g += `<line x1="176" y1="154" x2="190" y2="206" stroke="${INK}" stroke-width="2.2"/>`;
    // Crucible body
    g += `<path d="M98 98H158L148 152H108Z" fill="#f1f5f9" stroke="${INK}" stroke-width="2"/>`;
    // Mg ribbon inside
    g += `<path d="M112 140Q128 130 144 140" fill="none" stroke="#475569" stroke-width="3"/>`;
    // Slightly lifted lid
    g += `<path d="M94 90L156 80" stroke="${INK}" stroke-width="2.6"/>` + `<circle cx="125" cy="80" r="4" fill="${INK}"/>`;
    // Bunsen flame below
    g += `<path d="M128 156Q118 176 128 194Q138 176 128 156Z" fill="#fde047" stroke="#b45309" stroke-width="1.4"/>` + T(128, 212, 'Bunsen heat', { size: 9.5, w: 600 });
    // Labels on apparatus
    g += `<line x1="158" y1="84" x2="196" y2="70" stroke="#555" stroke-dasharray="3 2"/>` + T(200, 73, 'Lid lifted briefly', { size: 9.5, w: 700, a: 'start' });
    g += `<line x1="154" y1="126" x2="196" y2="126" stroke="#555" stroke-dasharray="3 2"/>` + T(200, 129, 'Crucible + Mg', { size: 9.5, w: 600, a: 'start' });
    // Mass results table (right side)
    g += `<rect x="292" y="44" width="176" height="150" rx="7" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`;
    g += T(380, 64, 'Balance readings', { size: 11, w: 700 });
    g += `<line x1="292" y1="74" x2="468" y2="74" stroke="#cbd5e1"/>`;
    const rows = [
      ['Crucible + lid', `${mCruc.toFixed(2)} g`],
      ['+ Mg (before)', `${mStart.toFixed(2)} g`],
      ['+ MgO (after)', `${mEnd.toFixed(2)} g`]
    ];
    rows.forEach(([k, v], i) => {
      const y = 98 + i * 30;
      g += T(302, y, k, { size: 10, a: 'start', fill: '#333' }) + T(458, y, v, { size: 10.5, w: 700, a: 'end' });
      if (i < 2) g += `<line x1="300" y1="${y + 10}" x2="460" y2="${y + 10}" stroke="#e2e8f0"/>`;
    });
    g += T(380, 184, 'Ar: Mg = 24, O = 16', { size: 9.5, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Calculating mass of oxygen combined in crucible practical', spec: 'C1.33', kind: 'diagram', svg,
      q: 'From the balance readings, what mass of oxygen combined with magnesium, and what is the Mg : O mole ratio?',
      o: [
        `${mO.toFixed(2)} g of oxygen; mole ratio is 1 : 1 (formula MgO)`,
        `${mMg.toFixed(2)} g of oxygen; mole ratio is 2 : 1 (formula Mg₂O)`,
        `${(mMg + mO).toFixed(2)} g of oxygen; mole ratio is 1 : 2 (formula MgO₂)`,
        `${mO.toFixed(2)} g of oxygen; mole ratio is 3 : 2 (formula Mg₃O₂)`
      ],
      x: `Mass of Mg = ${mStart.toFixed(2)} − ${mCruc.toFixed(2)} = ${mMg.toFixed(2)} g (${n(mMg / 24)} mol). Mass of O = ${mEnd.toFixed(2)} − ${mStart.toFixed(2)} = ${mO.toFixed(2)} g (${n(mO / 16)} mol). Equal moles give 1 : 1 → MgO.` };
    return { title: 'Crucible combustion practical technique', spec: 'C1.36', kind: 'diagram', svg,
      q: 'Why is the crucible lid lifted briefly during heating and then replaced quickly?',
      o: [
        'To let oxygen enter so all magnesium reacts, while stopping white magnesium oxide smoke escaping',
        'To let toxic magnesium gas escape into the air while keeping nitrogen sealed inside the crucible',
        'To cool the magnesium down rapidly so it stops reacting with carbon dioxide from the Bunsen flame',
        'To allow water vapour from the flame to condense inside and dissolve the magnesium oxide product'
      ],
      x: 'Lifting the lid briefly lets oxygen in for complete combustion; replacing it quickly prevents solid white MgO smoke escaping, which would make the measured mass of product too low.' };
  };

  /* ---------- small intestine villus cross-section (B2e2: B2.32) ---------- */
  M.villus = r => {
    const W = 480, H = 232;
    const labs = sh(['P', 'Q', 'R'], r);
    const lEpi = labs[0], lCap = labs[1], lLac = labs[2];
    let g = T(W / 2, 18, 'Cross-section of a villus in the small intestine wall', { size: 12, w: 700 });
    // Villus outer wall (one-cell-thick epithelium with microvilli bumpiness)
    g += `<path d="M168 196V96Q168 42 224 42Q280 42 280 96V196" fill="#fef9c3" stroke="${INK}" stroke-width="2.2"/>`;
    g += `<path d="M180 196V98Q180 56 224 56Q268 56 268 98V196" fill="#fff" stroke="${INK}" stroke-width="1.3" stroke-dasharray="4 3"/>`;
    // Central lacteal (greenish/cream tube)
    g += `<path d="M216 196V92Q216 78 224 78Q232 78 232 92V196" fill="#dcfce7" stroke="#166534" stroke-width="1.8"/>`;
    // Capillary network looping closely around lacteal
    g += `<path d="M196 196V94Q196 68 224 68Q252 68 252 94V196" fill="none" stroke="#c8001e" stroke-width="3"/>`;
    g += `<path d="M196 118H252M196 150H252" stroke="#c8001e" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    // Label lines & callouts
    g += `<line x1="168" y1="86" x2="122" y2="86" stroke="#555" stroke-dasharray="3 2"/>` + T(116, 84, `${lEpi}: one-cell-thick`, { size: 10.5, w: 700, a: 'end' }) + T(116, 98, 'epithelium (microvilli)', { size: 9, a: 'end', fill: '#444' });
    g += `<line x1="252" y1="92" x2="318" y2="92" stroke="#555" stroke-dasharray="3 2"/>` + T(324, 90, `${lCap}: blood capillary`, { size: 10.5, w: 700, a: 'start' }) + T(324, 104, 'network (steep gradient)', { size: 9, a: 'start', fill: '#444' });
    g += `<line x1="232" y1="146" x2="318" y2="146" stroke="#555" stroke-dasharray="3 2"/>` + T(324, 144, `${lLac}: central lacteal`, { size: 10.5, w: 700, a: 'start' }) + T(324, 158, '(absorbs fatty acids)', { size: 9, a: 'start', fill: '#444' });
    g += T(W / 2, 218, 'Not to scale · Millions of villi give a very large surface area', { size: 10, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Villus blood supply and diffusion gradient', spec: 'B2.32', kind: 'diagram', svg,
      q: `How does structure ${lCap} (blood capillary network) help glucose and amino acids absorb rapidly?`,
      o: [
        'Flowing blood continuously carries absorbed molecules away to maintain a steep concentration gradient',
        'Capillaries secrete digestive amylase enzymes into the gut lumen to break starch down into glucose',
        'Capillaries pump digested food back into the stomach whenever intestinal glucose levels drop low',
        'Blood plasma slows diffusion down so molecules have extra time to cross the thick muscular gut wall'
      ],
      x: `The dense capillary network (${lCap}) rapidly transports absorbed glucose and amino acids away in the bloodstream, keeping concentration low inside the villus to maintain a steep diffusion gradient.` };
    return { title: 'Structure and adaptations of a villus', spec: 'B2.32', kind: 'diagram', svg,
      q: `Why is feature ${lEpi} (the outer epithelium of the villus) only one cell thick with folded microvilli?`,
      o: [
        'It provides a very short diffusion distance and a huge surface area for faster absorption',
        'It stops water and mineral ions entering the bloodstream while letting starch pass through whole',
        'It allows bile to be produced inside the villus wall and pumped straight into the lacteal',
        'It makes the small intestine wall rigid so peristalsis cannot squeeze digested food forwards'
      ],
      x: `One-cell-thick epithelium (${lEpi}) minimises the diffusion distance into capillaries, while microvilli hugely increase the surface area for absorbing digested molecules.` };
  };

  /* ---------- alveolus & pulmonary capillary gas exchange (B2g: B2.48) ---------- */
  M.alveolus = r => {
    const W = 480, H = 228;
    let g = T(W / 2, 18, 'Gas exchange between an alveolus and a pulmonary capillary', { size: 12, w: 700 });
    // Alveolus air sac (top/left bulb)
    g += `<path d="M128 38V68A66 66 0 1 0 184 68V38" fill="#f8fafc" stroke="${INK}" stroke-width="2.2"/>`;
    g += T(156, 114, 'Alveolus', { size: 12, w: 700 }) + T(156, 130, 'air space', { size: 10.5, fill: '#333' });
    // Capillary tube wrapping right/bottom
    g += `<path d="M242 52V156Q242 198 156 198H42" fill="none" stroke="#c8001e" stroke-width="26" stroke-linecap="round"/>`;
    g += `<path d="M242 52V156Q242 198 156 198H42" fill="none" stroke="#fee2e2" stroke-width="21" stroke-linecap="round"/>`;
    // Red blood cells inside capillary
    [[242, 82], [242, 128], [220, 178], [164, 198], [104, 198]].forEach(([x, y]) => {
      g += `<ellipse cx="${x}" cy="${y}" rx="9" ry="5.5" fill="#dc2626" stroke="#7f1d1d" stroke-width="1"/>`;
    });
    // Diffusion arrows across thin wall
    g += arrow(206, 102, 232, 102, '#166534', 2.4) + T(266, 98, 'Gas X (into blood)', { size: 10.5, w: 700, a: 'start', fill: '#166534' });
    g += arrow(232, 144, 204, 144, '#1d4ed8', 2.4) + T(266, 148, 'Gas Y (into air)', { size: 10.5, w: 700, a: 'start', fill: '#1d4ed8' });
    // Blood flow direction arrow + labels
    g += arrow(264, 48, 264, 78, '#7f1d1d', 2) + T(276, 62, 'Deoxygenated blood in', { size: 10, w: 600, a: 'start' });
    g += arrow(92, 180, 56, 180, '#7f1d1d', 2) + T(276, 186, 'Walls: 1 cell thick + moist lining', { size: 10, fill: '#333', a: 'start' });
    g += T(W / 2, 220, 'Not to scale · Oxygen and carbon dioxide move by passive diffusion', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Alveolar wall thickness and gas exchange rate', spec: 'B2.48', kind: 'diagram', svg,
      q: 'In lung disease where alveolar walls become thickened and alveoli fuse into fewer larger sacs, why does blood oxygen fall?',
      o: [
        'Total surface area decreases and diffusion distance increases, slowing the rate of oxygen diffusion',
        'Total surface area increases so oxygen diffuses too fast for haemoglobin molecules to bind it',
        'Active transport pumps in the alveolar wall stop using ATP to push oxygen into red blood cells',
        'Carbon dioxide stops diffusing out so haemoglobin converts carbon dioxide directly into oxygen'
      ],
      x: 'Fused alveoli reduce total surface area and thickened walls increase diffusion distance — both reduce the rate of passive diffusion of oxygen (Gas X) into the capillary blood.' };
    return { title: 'Alveolus gas exchange diffusion', spec: 'B2.48', kind: 'diagram', svg,
      q: 'What are Gas X and Gas Y, and by which process do they cross the alveolar and capillary walls?',
      o: [
        'Gas X is oxygen, Gas Y is carbon dioxide; both cross by diffusion down concentration gradients',
        'Gas X is carbon dioxide, Gas Y is oxygen; both cross by active transport using ATP energy',
        'Gas X is nitrogen, Gas Y is oxygen; both cross by osmosis through the moist alveolar lining',
        'Gas X is oxygen, Gas Y is water vapour; both cross by active transport against gradients'
      ],
      x: 'Oxygen (Gas X) diffuses from high concentration in alveolar air into deoxygenated blood, while carbon dioxide (Gas Y) diffuses from blood into the alveolus down its concentration gradient.' };
  };

  /* ---------- xylem vs phloem plant transport (B2h: B2.54 / B2.53) ---------- */
  M.xylem = r => {
    const W = 480, H = 228;
    const rev = r.int(0, 1);
    const lXyl = rev ? 'Vessel B' : 'Vessel A', lPhl = rev ? 'Vessel A' : 'Vessel B';
    const xXyl = rev ? 256 : 24, xPhl = rev ? 24 : 256;
    let g = T(W / 2, 18, 'Two vascular transport tissues in a flowering plant stem', { size: 12, w: 700 });
    // Xylem panel
    g += `<rect x="${xXyl}" y="34" width="200" height="162" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="1.6"/>`;
    g += T(xXyl + 100, 54, lXyl, { size: 12, w: 700 });
    g += `<rect x="${xXyl + 28}" y="68" width="44" height="112" fill="#e0f2fe" stroke="${INK}" stroke-width="2.6"/>`;
    g += arrow(xXyl + 50, 166, xXyl + 50, 82, '#1d4ed8', 2.4);
    g += T(xXyl + 82, 92, 'Dead hollow tube', { size: 9.8, w: 600, a: 'start' });
    g += T(xXyl + 82, 112, 'No end walls', { size: 9.8, a: 'start', fill: '#333' });
    g += T(xXyl + 82, 132, 'Thick lignified wall', { size: 9.8, a: 'start', fill: '#333' });
    g += T(xXyl + 82, 154, 'One-way (up only)', { size: 9.8, w: 700, a: 'start', fill: '#1d4ed8' });
    // Phloem panel
    g += `<rect x="${xPhl}" y="34" width="200" height="162" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="1.6"/>`;
    g += T(xPhl + 100, 54, lPhl, { size: 12, w: 700 });
    g += `<rect x="${xPhl + 28}" y="68" width="44" height="112" fill="#fef3c7" stroke="${INK}" stroke-width="1.8"/>`;
    // Sieve plates (perforated end walls)
    g += `<line x1="${xPhl + 28}" y1="106" x2="${xPhl + 72}" y2="106" stroke="${INK}" stroke-width="2" stroke-dasharray="4 3"/>`;
    g += `<line x1="${xPhl + 28}" y1="146" x2="${xPhl + 72}" y2="146" stroke="${INK}" stroke-width="2" stroke-dasharray="4 3"/>`;
    g += arrow(xPhl + 42, 168, xPhl + 42, 82, '#166534', 1.8) + arrow(xPhl + 58, 82, xPhl + 58, 168, '#166534', 1.8);
    g += T(xPhl + 82, 92, 'Living sieve cells', { size: 9.8, w: 600, a: 'start' });
    g += T(xPhl + 82, 112, 'Perforated sieve', { size: 9.8, a: 'start', fill: '#333' }) + T(xPhl + 82, 125, 'end plates', { size: 9.8, a: 'start', fill: '#333' });
    g += T(xPhl + 82, 154, 'Two-way (up & down)', { size: 9.8, w: 700, a: 'start', fill: '#166534' });
    g += T(W / 2, 214, 'Not to scale · Both tissues run in vascular bundles from roots to leaves', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Phloem translocation of sucrose and amino acids', spec: 'B2.53', kind: 'diagram', svg,
      q: `Which vessel is phloem, and which substances does it transport in both directions around the plant?`,
      o: [
        `${lPhl} is phloem; it transports sucrose and amino acids from leaves to growing and storage organs`,
        `${lXyl} is phloem; it transports water and nitrate mineral ions upwards from the soil to leaves`,
        `${lPhl} is phloem; it transports insoluble starch grains and oxygen gas downwards into root hairs`,
        `${lXyl} is phloem; it transports glucose and water using dead hollow tubes without any end walls`
      ],
      x: `Phloem (${lPhl}) consists of living sieve tubes with perforated end plates that transport dissolved sucrose and amino acids both up and down the plant.` };
    return { title: 'Role of xylem in water and mineral transport', spec: 'B2.54', kind: 'diagram', svg,
      q: `Which vessel is xylem, and what does it transport from the roots to the leaves?`,
      o: [
        `${lXyl} is xylem; it transports water and dissolved mineral ions upwards only`,
        `${lPhl} is xylem; it transports sucrose and amino acids both up and down`,
        `${lXyl} is xylem; it transports starch and lipids downwards to the root tips`,
        `${lPhl} is xylem; it transports oxygen gas from the stomata down to root cells`
      ],
      x: `Xylem (${lXyl}) forms continuous dead hollow tubes strengthened with lignin that carry water and mineral ions upwards from roots to leaves.` };
  };

  /* ---------- catalytic cracking apparatus (C4b: C4.17) ---------- */
  M.cracking = r => {
    const W = 480, H = 228;
    let g = T(W / 2, 18, 'Laboratory catalytic cracking of long-chain liquid paraffin', { size: 12, w: 700 });
    // Horizontal boiling tube
    g += `<path d="M44 96H228V128H44A16 16 0 0 1 44 96Z" fill="#f8fafc" stroke="${INK}" stroke-width="2"/>`;
    // Mineral wool soaked in liquid paraffin at left end
    g += `<rect x="40" y="100" width="38" height="24" rx="8" fill="#fef08a" stroke="#a16207" stroke-width="1.4" stroke-dasharray="3 2"/>`;
    // Aluminium oxide / porous pot catalyst in middle
    g += `<polygon points="122,126 134,106 146,126" fill="#cbd5e1" stroke="${INK}" stroke-width="1.3"/>`;
    g += `<polygon points="146,126 160,104 174,126" fill="#94a3b8" stroke="${INK}" stroke-width="1.3"/>`;
    // Bunsen flame under catalyst
    g += `<path d="M148 134Q138 154 148 172Q158 154 148 134Z" fill="#fde047" stroke="#b45309" stroke-width="1.4"/>` + T(148, 188, 'Strong heat (600–700 °C)', { size: 9.5, w: 700 });
    // Bung + delivery tube into water trough
    g += `<rect x="224" y="99" width="12" height="26" fill="#64748b" stroke="${INK}"/>`;
    g += `<path d="M236 112H296V176H354V146" fill="none" stroke="${INK}" stroke-width="2.2"/>`;
    // Water trough + inverted collection tube
    g += `<path d="M276 142V194H446V142" fill="none" stroke="${INK}" stroke-width="2"/>`;
    g += `<rect x="278" y="156" width="166" height="36" fill="#dbeafe"/>`;
    g += `<path d="M338 174V84A16 16 0 0 1 370 84V174" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
    g += `<rect x="340" y="138" width="28" height="36" fill="#dbeafe"/>`;
    // Gas bubbles rising
    [164, 152, 140].forEach(by => { g += `<circle cx="354" cy="${by}" r="2.8" fill="#fff" stroke="${INK}"/>`; });
    // Callouts
    g += `<line x1="58" y1="96" x2="58" y2="66" stroke="#555" stroke-dasharray="3 2"/>` + T(14, 52, 'Mineral wool +', { size: 9.5, w: 700, a: 'start' }) + T(14, 64, 'liquid paraffin', { size: 9.5, a: 'start', fill: '#333' });
    g += `<line x1="154" y1="96" x2="154" y2="66" stroke="#555" stroke-dasharray="3 2"/>` + T(154, 52, 'Al₂O₃ / SiO₂', { size: 9.5, w: 700 }) + T(154, 64, 'catalyst', { size: 9.5, fill: '#333' });
    g += T(416, 98, 'Gas X', { size: 11, w: 700 }) + T(416, 112, '(alkenes +', { size: 9.5, fill: '#333' }) + T(416, 124, 'short alkanes)', { size: 9.5, fill: '#333' });
    g += T(W / 2, 214, 'Long-chain alkane → shorter alkane + alkene (thermal decomposition)', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Preventing suck-back and testing cracked gas', spec: 'C4.17', kind: 'diagram', svg,
      q: 'Why must the delivery tube be lifted out of the water BEFORE turning off the Bunsen burner, and what does Gas X do to bromine water?',
      o: [
        'To stop cold water sucking back and cracking the hot tube; Gas X turns orange bromine water colourless',
        'To stop liquid paraffin boiling over into the trough; Gas X turns colourless bromine water bright orange',
        'To prevent oxygen entering the catalyst; Gas X leaves orange bromine water completely unchanged',
        'To keep water vapour trapped over the catalyst; Gas X forms a white precipitate with bromine water'
      ],
      x: 'Cooling gas contracts and draws cold water back into the hot glass tube (suck-back), shattering it. Gas X contains unsaturated alkenes (C=C), which decolourise orange bromine water to colourless.' };
    return { title: 'Conditions and purpose of catalytic cracking', spec: 'C4.17', kind: 'diagram', svg,
      q: 'What conditions are used in industrial catalytic cracking, and why is cracking economically important?',
      o: [
        '600–700 °C with silica or alumina catalyst; it converts surplus long alkanes into high-demand fuels and alkenes',
        'Room temperature with iron catalyst; it joins short ethene molecules into thick bitumen for roads',
        '100 °C with excess oxygen gas; it burns long-chain hydrocarbons completely into carbon dioxide and water',
        '600–700 °C with cold water catalyst; it separates crude oil fractions purely by boiling point difference'
      ],
      x: 'Catalytic cracking uses 600–700 °C and a silica/alumina catalyst to thermally decompose surplus long-chain alkanes into shorter, higher-demand fuels (like petrol) plus reactive alkenes for making polymers.' };
  };

  /* ---------- longitudinal sound wave vs transverse wave (P3d/P3b: P3.23 / P3.2) ---------- */
  M.longwave = r => {
    const W = 480, H = 228;
    let g = T(W / 2, 18, 'Comparing a longitudinal sound wave (top) with a transverse wave (bottom)', { size: 12, w: 700 });
    // Top box: Longitudinal slinky compressions & rarefactions
    g += `<rect x="14" y="30" width="452" height="86" rx="7" fill="#f8fafc" stroke="${INK}" stroke-width="1.4"/>`;
    g += T(26, 45, 'Wave P (longitudinal sound in air)', { size: 10.5, w: 700, a: 'start' });
    const xs = [44, 52, 60, 68, 86, 108, 130, 148, 156, 164, 172, 190, 212, 234, 252, 260, 268, 276, 294, 316, 338, 356, 364, 372, 380];
    xs.forEach(x => { g += `<line x1="${x}" y1="54" x2="${x}" y2="88" stroke="${INK}" stroke-width="1.8"/>`; });
    // Wavelength bracket C to C
    g += `<line x1="56" y1="96" x2="160" y2="96" stroke="#c8001e" stroke-width="1.8"/>` + `<line x1="56" y1="91" x2="56" y2="101" stroke="#c8001e" stroke-width="1.6"/>` + `<line x1="160" y1="91" x2="160" y2="101" stroke="#c8001e" stroke-width="1.6"/>`;
    g += T(108, 110, '1 wavelength (λ)', { size: 9.5, w: 700, fill: '#c8001e' });
    g += arrow(402, 68, 452, 68, '#1d4ed8', 2.2) + T(427, 58, 'Energy', { size: 9.5, w: 700, fill: '#1d4ed8' });
    g += arrow(412, 88, 444, 88, '#166534', 1.8) + arrow(444, 88, 412, 88, '#166534', 1.8) + T(428, 104, 'Oscillation', { size: 9, w: 600, fill: '#166534' });
    // Bottom box: Transverse sine wave
    g += `<rect x="14" y="122" width="452" height="84" rx="7" fill="#fff" stroke="${INK}" stroke-width="1.4"/>`;
    g += T(26, 138, 'Wave Q (transverse, e.g. light / water)', { size: 10.5, w: 700, a: 'start' });
    g += `<line x1="40" y1="170" x2="380" y2="170" stroke="#94a3b8" stroke-dasharray="4 3"/>`;
    let pathD = 'M40 170';
    for (let x = 40; x <= 380; x += 4) { const y = 170 - 19 * Math.sin((x - 40) * 2 * Math.PI / 113.3); pathD += `L${x} ${y.toFixed(1)}`; }
    g += `<path d="${pathD}" fill="none" stroke="${INK}" stroke-width="2.2"/>`;
    g += arrow(402, 152, 452, 152, '#1d4ed8', 2.2) + T(427, 143, 'Energy', { size: 9.5, w: 700, fill: '#1d4ed8' });
    g += arrow(428, 187, 428, 163, '#166534', 1.8) + arrow(428, 163, 428, 187, '#166534', 1.8) + T(428, 199, 'Oscillation', { size: 9, w: 600, fill: '#166534' });
    g += T(W / 2, 220, 'Waves transfer energy and information without transferring matter', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Sound wave behaviour and wave properties', spec: 'P3.23', kind: 'diagram', svg,
      q: 'Why can Wave P (sound) be reflected and refracted like light, yet CANNOT travel through the vacuum of space?',
      o: [
        'Sound is a longitudinal mechanical wave requiring particles to vibrate back and forth parallel to energy transfer',
        'Sound is a transverse electromagnetic wave that gets absorbed completely by empty space between planets',
        'Sound particles move permanently from source to ear, so a vacuum stops matter escaping into space',
        'Sound waves have compressions that travel faster than light and disperse instantly outside Earth’s air'
      ],
      x: 'Sound waves are longitudinal mechanical waves — they reflect (echoes) and refract when speed changes, but need a medium of vibrating particles (parallel to energy transfer) so they cannot cross a vacuum.' };
    return { title: 'Transverse vs longitudinal wave oscillations', spec: 'P3.2', kind: 'diagram', svg,
      q: 'How do the particle oscillations in Wave P (longitudinal) differ from those in Wave Q (transverse)?',
      o: [
        'In Wave P oscillations are parallel to energy transfer; in Wave Q they are perpendicular (at 90°) to it',
        'In Wave P oscillations are perpendicular to energy transfer; in Wave Q they are parallel to it',
        'In Wave P particles travel permanently along the wave; in Wave Q particles stay completely motionless',
        'In Wave P only peaks transfer energy; in Wave Q only troughs transfer matter across the medium'
      ],
      x: 'Longitudinal waves (Wave P) oscillate parallel to the direction of energy transfer (forming compressions & rarefactions), whereas transverse waves (Wave Q) oscillate perpendicular (90°) to energy transfer.' };
  };

  /* ---------- magnetic field around a current-carrying wire (P6c: P6.8) ---------- */
  M.wirefield = r => {
    const W = 480, H = 228;
    const isOut = r.int(0, 1); // true = dot (out of page -> anticlockwise), false = cross (into page -> clockwise)
    const cx = 148, cy = 122;
    let g = T(W / 2, 18, 'Magnetic field pattern around a straight vertical current-carrying wire', { size: 12, w: 700 });
    // Concentric circles spaced progressively wider further out
    [28, 52, 82].forEach(rad => {
      g += `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="none" stroke="#1d4ed8" stroke-width="1.8" stroke-dasharray="${rad === 82 ? '6 4' : ''}"/>`;
    });
    // Direction arrowheads on middle circle (top & bottom)
    if (isOut) {
      g += arrowHead(cx - 4, cy - 52, 180, '#1d4ed8', 8) + arrowHead(cx + 4, cy + 52, 0, '#1d4ed8', 8);
    } else {
      g += arrowHead(cx + 4, cy - 52, 0, '#1d4ed8', 8) + arrowHead(cx - 4, cy + 52, 180, '#1d4ed8', 8);
    }
    // Wire centre symbol (dot or cross)
    g += `<circle cx="${cx}" cy="${cy}" r="11" fill="#fff" stroke="${INK}" stroke-width="2.2"/>`;
    if (isOut) g += `<circle cx="${cx}" cy="${cy}" r="3.5" fill="${INK}"/>`;
    else g += `<path d="M${cx - 6} ${cy - 6}L${cx + 6} ${cy + 6}M${cx + 6} ${cy - 6}L${cx - 6} ${cy + 6}" stroke="${INK}" stroke-width="2.2"/>`;
    // Points P (close) and Q (far)
    g += `<circle cx="${cx + 28}" cy="${cy}" r="4" fill="#c8001e"/>` + T(cx + 38, cy - 8, 'P', { size: 12, w: 700, fill: '#c8001e' });
    g += `<circle cx="${cx + 82}" cy="${cy}" r="4" fill="#c8001e"/>` + T(cx + 94, cy - 8, 'Q', { size: 12, w: 700, fill: '#c8001e' });
    // Right info card
    g += `<rect x="276" y="46" width="188" height="148" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="1.5"/>`;
    g += T(370, 68, 'Wire & field key', { size: 11.5, w: 700 });
    g += `<line x1="290" y1="78" x2="450" y2="78" stroke="#cbd5e1"/>`;
    g += T(288, 102, isOut ? '• Current: out of page' : '× Current: into page', { size: 10.5, w: 700, a: 'start' });
    g += T(288, 126, 'Circles: magnetic field', { size: 10, a: 'start', fill: '#333' });
    g += T(288, 148, 'Spacing widens further', { size: 10, a: 'start', fill: '#333' });
    g += T(288, 164, 'from the wire (P → Q)', { size: 10, a: 'start', fill: '#333' });
    g += T(W / 2, 218, 'Right-hand grip rule: thumb = conventional current, fingers = field direction', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Reversing and strengthening a wire magnetic field', spec: 'P6.8', kind: 'diagram', svg,
      q: 'What happens to the magnetic field pattern if the current in the wire is doubled AND its direction is reversed?',
      o: [
        'The field becomes stronger (circles drawn closer together) and the arrows reverse direction',
        'The field stays the same strength because magnetic field only depends on wire thickness, not current',
        'The concentric circles straighten into parallel lines pointing directly away from the centre of the wire',
        'The field disappears completely because reversing the current cancels out the original magnetic field'
      ],
      x: 'Increasing current increases magnetic field strength (closer field lines), and reversing the current direction reverses the direction of the circular magnetic field lines.' };
    return { title: 'Magnetic field strength around a straight wire', spec: 'P6.8', kind: 'diagram', svg,
      q: 'How does the magnetic field at point P compare with the magnetic field at point Q?',
      o: [
        'Stronger at P than at Q because the field lines are closer together near the wire',
        'Stronger at Q than at P because the outer circle has a much larger circumference',
        'Identical strength at P and Q because the same current produces a uniform field everywhere',
        'Zero at P and strongest at Q because magnetic fields only exist outside the first circle'
      ],
      x: 'Closer-spaced field lines indicate a stronger magnetic field: the field around a current-carrying wire is strongest close to the wire (P) and gets weaker with increasing distance (Q).' };
  };

  /* ---------- nervous vs hormonal coordination & insulin (B2j: B2.86 / B2.94) ---------- */
  M.hormone = r => {
    const W = 480, H = 228;
    if (r.hard) {
      let g = T(W / 2, 18, 'Hormonal control of blood glucose concentration after a carbohydrate meal', { size: 11.8, w: 700 });
      const steps = [
        ['1. Stimulus', 'Blood glucose\nrises after meal', '#fef3c7'],
        ['2. Gland X', 'Pancreas secretes\nHormone Y into blood', '#dbeafe'],
        ['3. Target organ', 'Liver & muscles\nabsorb glucose', '#f8fafc'],
        ['4. Response', 'Glucose stored as\nglycogen; level falls', '#dcfce7']
      ];
      steps.forEach(([h, b, fill], i) => {
        const x = 10 + i * 118;
        g += `<rect x="${x}" y="46" width="106" height="122" rx="8" fill="${fill}" stroke="${INK}" stroke-width="${i === 1 ? 2.2 : 1.5}"/>`;
        g += T(x + 53, 68, h, { size: 10.5, w: 700 });
        b.split('\n').forEach((ln, k) => { g += T(x + 53, 104 + k * 18, ln, { size: 9.5, fill: '#222' }); });
        if (i < 3) g += arrow(x + 106, 107, x + 118, 107, INK, 2);
      });
      g += T(W / 2, 198, 'Hormones travel dissolved in blood plasma to specific target organs', { size: 10, fill: '#444' });
      const svg = wrap(W, H, g);
      return { title: 'Role of insulin in blood glucose control', spec: 'B2.94', kind: 'diagram', svg,
        q: 'What is Hormone Y, and how does it lower blood glucose concentration back to normal?',
        o: [
          'Insulin; it stimulates the liver to convert excess soluble glucose into insoluble glycogen for storage',
          'Adrenaline; it stimulates the liver to break stored glycogen down into soluble glucose rapidly',
          'Insulin; it digests excess glucose directly inside the stomach before it reaches the bloodstream',
          'Oestrogen; it forces kidney nephrons to convert blood glucose directly into solid starch crystals'
        ],
        x: 'The pancreas secretes insulin (Hormone Y) into the blood when blood glucose rises; insulin signals the liver and muscles to take up glucose and store it as insoluble glycogen.' };
    }
    let g = T(W / 2, 18, 'Comparing nervous and hormonal (endocrine) coordination in humans', { size: 12, w: 700 });
    g += `<rect x="18" y="38" width="212" height="154" rx="8" fill="#fef9c3" stroke="${INK}" stroke-width="1.6"/>`;
    g += T(124, 60, 'System A (Nervous)', { size: 12, w: 700 });
    g += `<line x1="34" y1="70" x2="214" y2="70" stroke="#cbd5e1"/>`;
    g += T(124, 96, 'Signal: electrical impulses', { size: 10, w: 600 });
    g += T(124, 118, 'Route: along neurones', { size: 10, fill: '#333' });
    g += T(124, 140, 'Speed: very fast', { size: 10, w: 700 });
    g += T(124, 162, 'Effect: short-lived & localised', { size: 10, fill: '#333' });
    g += `<rect x="250" y="38" width="212" height="154" rx="8" fill="#dbeafe" stroke="${INK}" stroke-width="1.6"/>`;
    g += T(356, 60, 'System B (Hormonal)', { size: 12, w: 700 });
    g += `<line x1="266" y1="70" x2="446" y2="70" stroke="#cbd5e1"/>`;
    g += T(356, 96, 'Signal: chemical messengers', { size: 10, w: 600 });
    g += T(356, 118, 'Route: dissolved in blood plasma', { size: 10, fill: '#333' });
    g += T(356, 140, 'Speed: slower', { size: 10, w: 700 });
    g += T(356, 162, 'Effect: longer-lasting & wider', { size: 10, fill: '#333' });
    g += T(W / 2, 214, 'Both systems detect stimuli and coordinate responses in effectors', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    return { title: 'Nervous vs hormonal communication', spec: 'B2.86', kind: 'diagram', svg,
      q: 'Why does a hormonal response (System B) take longer to start than a reflex action (System A), yet last much longer?',
      o: [
        'Hormones travel more slowly in blood plasma and remain active until broken down by the liver',
        'Hormones travel along thicker myelinated neurones that deliberately delay every nerve impulse',
        'Nervous impulses are carried by red blood cells which break down within milliseconds of firing',
        'Hormones are electrical signals that travel straight through bones rather than through blood vessels'
      ],
      x: 'Hormones are chemical messengers transported in the bloodstream (slower than electrical nerve impulses along neurones), and they stay in the blood for longer until broken down.' };
  };

  /* ---------- blood cells & immune response (B2h: B2.61 / B2.62) ---------- */
  M.bloodcells = r => {
    const W = 480, H = 228;
    const cells = sh([
      { kind: 'rbc', sub: 'Biconcave disc', sub2: 'No nucleus · haemoglobin' },
      { kind: 'phag', sub: 'Lobed nucleus', sub2: 'Engulfs & digests pathogens' },
      { kind: 'lymp', sub: 'Large round nucleus', sub2: 'Releases specific antibodies' }
    ], r);
    const labs = ['Cell P', 'Cell Q', 'Cell R'];
    let g = T(W / 2, 18, 'Three types of cells found in human blood (not to scale)', { size: 12, w: 700 });
    cells.forEach((c, i) => {
      c.lab = labs[i];
      const x = 12 + i * 156, cx = x + 74;
      g += `<rect x="${x}" y="34" width="148" height="162" rx="8" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`;
      g += T(cx, 54, labs[i], { size: 12, w: 700 });
      if (c.kind === 'rbc') {
        g += `<ellipse cx="${cx}" cy="102" rx="34" ry="22" fill="#fca5a5" stroke="#991b1b" stroke-width="2"/>`;
        g += `<ellipse cx="${cx}" cy="102" rx="16" ry="9" fill="#fee2e2" stroke="#b91c1c" stroke-width="1.2" stroke-dasharray="3 2"/>`;
      } else if (c.kind === 'phag') {
        g += `<path d="M${cx - 32} 96Q${cx - 36} 74 ${cx - 8} 76Q${cx + 22} 72 ${cx + 34} 96Q${cx + 32} 126 ${cx + 4} 124Q${cx - 28} 126 ${cx - 32} 96Z" fill="#e0e7ff" stroke="${INK}" stroke-width="1.8"/>`;
        g += `<circle cx="${cx - 12}" cy="98" r="8" fill="#4338ca"/><circle cx="${cx + 2}" cy="92" r="7" fill="#4338ca"/><circle cx="${cx + 12}" cy="104" r="8" fill="#4338ca"/>`;
      } else {
        g += `<circle cx="${cx}" cy="100" r="26" fill="#dbeafe" stroke="${INK}" stroke-width="1.8"/>`;
        g += `<circle cx="${cx}" cy="100" r="18" fill="#1d4ed8"/>`;
      }
      g += T(cx, 152, c.sub, { size: 10, w: 700 });
      g += T(cx, 170, c.sub2, { size: 9, fill: '#444' });
    });
    g += T(W / 2, 214, 'All three cells are transported suspended in liquid blood plasma', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    const rbc = cells.find(x => x.kind === 'rbc'), phag = cells.find(x => x.kind === 'phag'), lymp = cells.find(x => x.kind === 'lymp');
    if (r.hard) return { title: 'Phagocytes vs lymphocytes in immunity', spec: 'B2.62', kind: 'diagram', svg,
      q: 'Which cells are phagocytes and lymphocytes, and how do they defend the body against pathogens?',
      o: [
        `${phag.lab} (phagocyte) engulfs and digests pathogens; ${lymp.lab} (lymphocyte) makes specific antibodies`,
        `${lymp.lab} (phagocyte) engulfs and digests pathogens; ${phag.lab} (lymphocyte) makes specific antibodies`,
        `${phag.lab} (phagocyte) secretes antibiotics directly; ${rbc.lab} (lymphocyte) engulfs bacteria using haemoglobin`,
        `${rbc.lab} (phagocyte) carries antibodies in its nucleus; ${lymp.lab} (lymphocyte) clots wounds with fibrin`
      ],
      x: `Phagocytes (${phag.lab}) have a lobed nucleus and engulf/digest pathogens non-specifically, whereas lymphocytes (${lymp.lab}) have a large round nucleus and produce specific complementary antibodies.` };
    return { title: 'Red blood cell adaptations for oxygen transport', spec: 'B2.61', kind: 'diagram', svg,
      q: `Which cell is a red blood cell, and why do its biconcave shape and lack of a nucleus help it carry oxygen?`,
      o: [
        `${rbc.lab}: biconcave shape gives a large surface area to volume ratio and no nucleus leaves more space for haemoglobin`,
        `${rbc.lab}: biconcave shape stops oxygen diffusing out and no nucleus allows it to engulf invading bacteria`,
        `${phag.lab}: lobed shape gives a large surface area and the extra nuclei store dissolved oxygen gas`,
        `${lymp.lab}: large nucleus stores extra haemoglobin so oxygen diffuses more slowly into body tissues`
      ],
      x: `Red blood cells (${rbc.lab}) have a biconcave disc shape (large SA:V ratio and short diffusion distance) and no nucleus so they can pack in more haemoglobin to bind oxygen.` };
  };

  /* ---------- phototropism & auxin in plant shoots (B2j: B2.85 / B2.84) ---------- */
  M.tropism = r => {
    const W = 480, H = 228;
    let g = T(W / 2, 18, 'Effect of unilateral light on auxin distribution in a young plant shoot', { size: 12, w: 700 });
    // Sun / light rays from left
    g += `<circle cx="48" cy="64" r="18" fill="#fef08a" stroke="${INK}" stroke-width="1.6"/>` + T(48, 68, 'Light', { size: 9.5, w: 700 });
    [54, 72, 90].forEach(y => { g += arrow(74, y, 128, y + 10, '#ca8a04', 1.8); });
    // Stage 1: Straight shoot with auxin dots concentrated on shaded right side
    g += `<rect x="136" y="42" width="136" height="154" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="1.4"/>`;
    g += T(204, 58, '1. Auxin shifts', { size: 10.5, w: 700 });
    g += `<path d="M188 176V96Q188 76 204 76Q220 76 220 96V176Z" fill="#dcfce7" stroke="#166534" stroke-width="2"/>`;
    // Auxin dots: 2 on lit left, 8 on shaded right
    [[195,112],[196,144],[212,96],[214,108],[212,120],[214,132],[212,144],[214,156],[208,126],[209,150]].forEach(([x,y]) => {
      g += `<circle cx="${x}" cy="${y}" r="2.6" fill="#166534"/>`;
    });
    g += T(168, 128, 'Lit', { size: 9.5, w: 700 }) + T(244, 128, 'Shaded', { size: 9.5, w: 700, fill: '#166534' });
    g += T(204, 190, 'Dots = auxin hormone', { size: 9, fill: '#444' });
    // Arrow to stage 2
    g += arrow(274, 118, 294, 118, INK, 2);
    // Stage 2: Curved shoot bending left towards light
    g += `<rect x="298" y="42" width="166" height="154" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="1.4"/>`;
    g += T(381, 58, '2. Shoot bends towards light', { size: 10.5, w: 700 });
    g += `<path d="M368 176Q368 124 334 94Q328 84 342 80Q352 78 358 86Q398 118 398 176Z" fill="#bbf7d0" stroke="#166534" stroke-width="2"/>`;
    g += T(424, 116, 'Shaded cells', { size: 9.5, w: 700, fill: '#166534' }) + T(424, 130, 'elongate faster', { size: 9, fill: '#166534' });
    g += T(W / 2, 214, 'Auxin is produced in the shoot tip and diffuses down the stem', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Geotropic and phototropic responses of roots and stems', spec: 'B2.84', kind: 'diagram', svg,
      q: 'How do a plant’s stem and root respond to gravity (geotropism) and light (phototropism)?',
      o: [
        'Stems show positive phototropism and negative geotropism; roots show positive geotropism into the soil',
        'Stems show negative phototropism and positive geotropism; roots grow upward towards sunlight',
        'Both stems and roots bend away from gravity so the entire plant grows vertically downwards',
        'Stems bend towards light using electrical nerve impulses while roots use muscles to anchor in soil'
      ],
      x: 'Stems grow towards light (positive phototropism) and away from gravity (negative geotropism) to maximise light for photosynthesis, while roots grow towards gravity (positive geotropism) to absorb water and minerals.' };
    return { title: 'Role of auxin in phototropism of shoots', spec: 'B2.85', kind: 'diagram', svg,
      q: 'Why does the shoot bend towards the light source on the left?',
      o: [
        'More auxin accumulates on the shaded side, causing cells on the shaded side to elongate faster',
        'Light destroys all plant cells on the lit side so the shoot collapses towards the light source',
        'More auxin accumulates on the lit side, stopping cells on the shaded side from absorbing water',
        'Auxin moves to the tip and pulls the stem towards the Sun using contractile plant muscle fibres'
      ],
      x: 'In unilateral light, auxin moves to the shaded side of the shoot; higher auxin concentration stimulates greater cell elongation on the shaded side, curving the shoot towards the light.' };
  };

  /* ---------- mitosis vs meiosis cell division (B3b: B3.28 / B3.30) ---------- */
  M.celldiv = r => {
    const W = 480, H = 228;
    const rev = r.int(0, 1);
    const lMit = rev ? 'Process B' : 'Process A', lMei = rev ? 'Process A' : 'Process B';
    const xMit = rev ? 248 : 16, xMei = rev ? 16 : 248;
    const n2 = r.pick([46, 24, 16]), n1 = n2 / 2;
    let g = T(W / 2, 18, `Two types of cell division starting from a diploid parent cell (${n2} chromosomes)`, { size: 11.5, w: 700 });
    // Mitosis panel
    g += `<rect x="${xMit}" y="34" width="216" height="162" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="1.6"/>`;
    g += T(xMit + 108, 54, lMit, { size: 12, w: 700 });
    g += `<circle cx="${xMit + 108}" cy="84" r="18" fill="#dbeafe" stroke="${INK}" stroke-width="1.6"/>` + T(xMit + 108, 88, `${n2}`, { size: 11, w: 700 });
    g += arrow(xMit + 98, 102, xMit + 68, 128, INK, 1.8) + arrow(xMit + 118, 102, xMit + 148, 128, INK, 1.8);
    g += `<circle cx="${xMit + 62}" cy="146" r="18" fill="#dbeafe" stroke="${INK}" stroke-width="1.6"/>` + T(xMit + 62, 150, `${n2}`, { size: 11, w: 700 });
    g += `<circle cx="${xMit + 154}" cy="146" r="18" fill="#dbeafe" stroke="${INK}" stroke-width="1.6"/>` + T(xMit + 154, 150, `${n2}`, { size: 11, w: 700 });
    g += T(xMit + 108, 184, '2 genetically identical diploid cells', { size: 9.5, w: 600, fill: '#1d4ed8' });
    // Meiosis panel
    g += `<rect x="${xMei}" y="34" width="216" height="162" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="1.6"/>`;
    g += T(xMei + 108, 54, lMei, { size: 12, w: 700 });
    g += `<circle cx="${xMei + 108}" cy="82" r="16" fill="#fef3c7" stroke="${INK}" stroke-width="1.6"/>` + T(xMei + 108, 86, `${n2}`, { size: 10.5, w: 700 });
    [34, 84, 134, 184].forEach(dx => {
      g += arrow(xMei + 108, 98, xMei + dx, 130, INK, 1.4);
      g += `<circle cx="${xMei + dx}" cy="148" r="15" fill="#dcfce7" stroke="${INK}" stroke-width="1.5"/>` + T(xMei + dx, 152, `${n1}`, { size: 10, w: 700 });
    });
    g += T(xMei + 108, 184, '4 genetically different haploid cells', { size: 9.5, w: 600, fill: '#166534' });
    g += T(W / 2, 214, 'Numbers inside circles show the chromosome count in each nucleus', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Meiosis and haploid gamete formation', spec: 'B3.30', kind: 'diagram', svg,
      q: `Which process is meiosis, and why must gametes contain ${n1} chromosomes instead of ${n2}?`,
      o: [
        `${lMei} is meiosis; halving to ${n1} ensures fertilisation restores the diploid number (${n2}) in the zygote`,
        `${lMit} is meiosis; keeping ${n2} chromosomes stops the zygote doubling its chromosome count each generation`,
        `${lMei} is meiosis; it produces 4 genetically identical body cells used to repair damaged skin tissue`,
        `${lMit} is meiosis; gametes need identical diploid copies so offspring show maximum genetic variation`
      ],
      x: `Meiosis (${lMei}) produces four genetically different haploid gametes (${n1} chromosomes) so that when two gametes fuse at fertilisation, the diploid number (${n2}) is restored.` };
    return { title: 'Mitosis in growth, repair and asexual reproduction', spec: 'B3.28', kind: 'diagram', svg,
      q: `Which process is mitosis, and where in an organism is it used?`,
      o: [
        `${lMit} is mitosis; used for growth, tissue repair, cloning and asexual reproduction`,
        `${lMei} is mitosis; used inside testes and ovaries to produce genetically different gametes`,
        `${lMit} is mitosis; used only to halve chromosome numbers when sperm and egg cells form`,
        `${lMei} is mitosis; used to make four identical skin cells whenever a wound heals over`
      ],
      x: `Mitosis (${lMit}) divides a diploid cell (${n2}) into two genetically identical diploid daughter cells (${n2}) for growth, repair, cloning and asexual reproduction.` };
  };

  /* ---------- ionic lattice vs simple molecular boiling & conduction (C1f/C1g: C1.42 / C1.48) ---------- */
  M.bondtype = r => {
    const W = 480, H = 228;
    const rev = r.int(0, 1);
    const lIon = rev ? 'Substance Y' : 'Substance X', lMol = rev ? 'Substance X' : 'Substance Y';
    const xIon = rev ? 248 : 16, xMol = rev ? 16 : 248;
    let g = T(W / 2, 18, 'Comparing giant ionic and simple molecular structures', { size: 12, w: 700 });
    // Ionic panel
    g += `<rect x="${xIon}" y="34" width="216" height="162" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="1.6"/>`;
    g += T(xIon + 108, 54, lIon, { size: 12, w: 700 });
    for (let row = 0; row < 3; row++) for (let col = 0; col < 4; col++) {
      const cx = xIon + 66 + col * 28, cy = 80 + row * 28, pos = (row + col) % 2 === 0;
      g += `<circle cx="${cx}" cy="${cy}" r="11" fill="${pos ? '#dbeafe' : '#fee2e2'}" stroke="${INK}" stroke-width="1.5"/>`;
      g += T(cx, cy + 4, pos ? '+' : '−', { size: 12, w: 700 });
    }
    g += T(xIon + 108, 170, 'm.p. 801 °C · conducts when molten', { size: 9.5, w: 600, fill: '#1d4ed8' });
    g += T(xIon + 108, 186, '3D giant lattice of + and − ions', { size: 9, fill: '#444' });
    // Simple molecular panel
    g += `<rect x="${xMol}" y="34" width="216" height="162" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="1.6"/>`;
    g += T(xMol + 108, 54, lMol, { size: 12, w: 700 });
    const mols = [[xMol + 64, 92], [xMol + 150, 88], [xMol + 72, 134], [xMol + 152, 132]];
    mols.forEach(([mx, my]) => {
      g += `<line x1="${mx - 12}" y1="${my}" x2="${mx + 12}" y2="${my}" stroke="${INK}" stroke-width="3"/>`;
      g += `<circle cx="${mx - 12}" cy="${my}" r="9" fill="#fef3c7" stroke="${INK}" stroke-width="1.5"/>`;
      g += `<circle cx="${mx + 12}" cy="${my}" r="9" fill="#fef3c7" stroke="${INK}" stroke-width="1.5"/>`;
    });
    g += `<line x1="${xMol + 86}" y1="90" x2="${xMol + 128}" y2="89" stroke="#64748b" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    g += `<line x1="${xMol + 68}" y1="104" x2="${xMol + 70}" y2="122" stroke="#64748b" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    g += T(xMol + 108, 170, 'b.p. −34 °C · poor conductor', { size: 9.5, w: 600, fill: '#991b1b' });
    g += T(xMol + 108, 186, 'dashed = weak intermolecular forces', { size: 9, fill: '#444' });
    g += T(W / 2, 214, 'Structure determines melting point, boiling point and electrical conductivity', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Boiling simple molecular substances (intermolecular forces)', spec: 'C1.48', kind: 'diagram', svg,
      q: `Why does ${lMol} have a very low boiling point (−34 °C) even though the covalent bonds inside each molecule are strong?`,
      o: [
        'Boiling only overcomes weak intermolecular forces between molecules, NOT the strong covalent bonds inside them',
        'Boiling breaks the strong covalent bonds inside each molecule, which requires very little thermal energy',
        'Its oppositely charged ions repel each other weakly so the giant lattice separates below room temperature',
        'Delocalised electrons carry heat away immediately so covalent bonds snap apart without absorbing energy'
      ],
      x: `Simple molecular substances (${lMol}) have low boiling points because only the weak intermolecular forces (dashed lines) between separate molecules are overcome on boiling — the strong covalent bonds inside molecules stay intact.` };
    return { title: 'High melting point of giant ionic lattices', spec: 'C1.42', kind: 'diagram', svg,
      q: `Why does ${lIon} have a high melting point (801 °C) and conduct electricity when molten but NOT when solid?`,
      o: [
        'Strong electrostatic attractions between opposite ions need much energy to overcome; ions can only move when molten',
        'Weak intermolecular forces hold the lattice tightly together; free electrons can only move when solid melts',
        'Strong covalent bonds link every atom; delocalised electrons flow freely through the solid crystal lattice',
        'Opposite ions repel each other when heated so neutral atoms carry electrical current through the solid'
      ],
      x: `Giant ionic lattices (${lIon}) require large amounts of heat energy to overcome strong electrostatic forces between oppositely charged ions; in solids the ions are fixed in place, but when molten or aqueous they are free to move and carry charge.` };
  };

  /* ---------- Doppler effect wavefronts from a moving source (P3b: P3.8) ---------- */
  M.doppler = r => {
    const W = 480, H = 228;
    const goRight = r.int(0, 1);
    const lAhead = goRight ? 'Observer B' : 'Observer A', lBehind = goRight ? 'Observer A' : 'Observer B';
    const sx = goRight ? 268 : 212, cy = 116;
    let g = T(W / 2, 18, 'Wavefronts emitted by a moving siren (Doppler effect)', { size: 12, w: 700 });
    // Shifted concentric wavefront circles (compressed ahead, stretched behind)
    [1, 2, 3, 4].forEach(k => {
      const cx = sx + (goRight ? -1 : 1) * k * 10, rad = k * 18;
      g += `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="none" stroke="#1d4ed8" stroke-width="1.8"/>`;
    });
    // Source dot + velocity arrow cleanly outside circles
    g += `<circle cx="${sx}" cy="${cy}" r="6" fill="#c8001e" stroke="${INK}" stroke-width="1.4"/>`;
    g += arrow(sx, cy, sx + (goRight ? 44 : -44), cy, '#c8001e', 2.4);
    g += `<rect x="${(goRight ? sx - 6 : sx - 82)}" y="34" width="88" height="17" rx="4" fill="#fff" opacity=".92"/>`;
    g += T(goRight ? sx + 38 : sx - 38, 46, 'Source motion →'.replace('→', goRight ? '→' : '←'), { size: 9.8, w: 700, fill: '#c8001e' });
    // Observers A (left) and B (right)
    g += `<circle cx="52" cy="${cy}" r="8" fill="#fef3c7" stroke="${INK}" stroke-width="1.8"/>` + T(52, cy + 24, 'Observer A', { size: 11, w: 700 });
    g += `<circle cx="428" cy="${cy}" r="8" fill="#fef3c7" stroke="${INK}" stroke-width="1.8"/>` + T(428, cy + 24, 'Observer B', { size: 11, w: 700 });
    g += T(W / 2, 214, 'Wave speed in air stays constant; wavefront spacing changes relative to each observer', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Doppler effect behind a receding wave source', spec: 'P3.8', kind: 'diagram', svg,
      q: `What does ${lBehind} (behind the moving source) observe compared with a stationary siren, and why?`,
      o: [
        'Longer observed wavelength and lower observed frequency because wavefronts are stretched further apart',
        'Shorter observed wavelength and higher observed frequency because wavefronts bunch closer together',
        'Longer observed wavelength and higher observed frequency because the wave speed drops behind the siren',
        'Unchanged wavelength and lower frequency because sound waves always keep identical spacing in air'
      ],
      x: `As the source moves away from ${lBehind}, each new wavefront is emitted from further back, stretching the wavelength (longer λ) and reducing the number of wavefronts arriving per second (lower frequency).` };
    return { title: 'Doppler effect ahead of an approaching wave source', spec: 'P3.8', kind: 'diagram', svg,
      q: `What does ${lAhead} (ahead of the moving source) observe compared with a stationary siren?`,
      o: [
        'Shorter observed wavelength and higher observed frequency (higher pitch) as wavefronts bunch up',
        'Longer observed wavelength and lower observed frequency (lower pitch) as wavefronts spread out',
        'Shorter observed wavelength and lower observed frequency because wave speed doubles in front',
        'Higher observed frequency with unchanged wavelength because only the loudness changes ahead'
      ],
      x: `As the source moves towards ${lAhead}, the wavefronts are compressed closer together (shorter observed wavelength λ), so more wavefronts arrive every second (higher observed frequency f).` };
  };

  /* ---------- nuclear fusion in stars vs fission (P7c: P7.24 / P7.25) ---------- */
  M.fusion = r => {
    const W = 480, H = 228;
    let g = T(W / 2, 18, 'Nuclear fusion of two light hydrogen nuclei inside a star’s core', { size: 12, w: 700 });
    // Left: two small + nuclei approaching each other
    g += `<circle cx="62" cy="86" r="18" fill="#dbeafe" stroke="${INK}" stroke-width="1.8"/>` + T(62, 90, '²H (+)', { size: 10.5, w: 700 });
    g += `<circle cx="62" cy="146" r="18" fill="#dbeafe" stroke="${INK}" stroke-width="1.8"/>` + T(62, 150, '³H (+)', { size: 10.5, w: 700 });
    g += arrow(84, 92, 140, 110, INK, 2) + arrow(84, 140, 140, 122, INK, 2);
    // Centre condition box
    g += `<rect x="148" y="68" width="128" height="96" rx="9" fill="#fef3c7" stroke="${INK}" stroke-width="2" stroke-dasharray="5 3"/>`;
    g += T(212, 94, 'Star core', { size: 11.5, w: 700 });
    g += T(212, 114, 'Very high temp.', { size: 10, w: 600, fill: '#b45309' });
    g += T(212, 130, '& high pressure', { size: 10, w: 600, fill: '#b45309' });
    g += T(212, 150, '(overcomes +/+ repulsion)', { size: 8.8, fill: '#444' });
    // Right: larger He nucleus + neutron + Energy
    g += arrow(278, 116, 326, 116, INK, 2.2);
    g += `<circle cx="362" cy="94" r="24" fill="#dcfce7" stroke="${INK}" stroke-width="2"/>` + T(362, 98, '⁴He', { size: 12, w: 700 });
    g += `<circle cx="358" cy="148" r="11" fill="#e2e8f0" stroke="${INK}" stroke-width="1.6"/>` + T(358, 152, 'n', { size: 10, w: 700 });
    g += `<rect x="396" y="96" width="74" height="36" rx="6" fill="#fee2e2" stroke="#991b1b" stroke-width="1.6"/>` + T(433, 112, '+ Energy', { size: 10.5, w: 700, fill: '#991b1b' }) + T(433, 125, '(mass lost)', { size: 8.8, fill: '#7f1d1d' });
    g += T(W / 2, 206, 'Total mass of products is slightly LESS than total mass of starting nuclei', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Why fusion requires extreme temperature and pressure', spec: 'P7.25', kind: 'diagram', svg,
      q: 'Why does nuclear fusion occur naturally inside stars but is extremely difficult to sustain in Earth reactors?',
      o: [
        'Positively charged nuclei strongly repel electrostatically, requiring extreme temperature and pressure to collide closely',
        'Light hydrogen nuclei attract too strongly at room temperature and split instantly by uncontrolled fission',
        'Fusion requires thick graphite moderators and boron control rods that melt inside every star’s core',
        'Hydrogen nuclei have no charge so gravity alone must crush them together at temperatures near 0 K'
      ],
      x: 'Two positively charged nuclei experience strong electrostatic repulsion; very high temperatures (high kinetic energy) and high pressures are needed to force them close enough to fuse.' };
    return { title: 'Definition of nuclear fusion and energy source in stars', spec: 'P7.24', kind: 'diagram', svg,
      q: 'How does nuclear fusion release energy inside a star?',
      o: [
        'Two smaller light nuclei join to form a larger nucleus, with a small loss of mass converted into energy',
        'A heavy uranium-235 nucleus absorbs a slow neutron and splits into two smaller daughter nuclei',
        'Hydrogen gas burns chemically with oxygen in space to form water vapour and bright starlight',
        'Electrons jump to lower orbits around helium nuclei, creating extra mass inside the star’s core'
      ],
      x: 'Nuclear fusion joins smaller light nuclei (e.g. hydrogen isotopes) into a larger nucleus (helium), resulting in a small loss of mass that is released as huge amounts of energy — the energy source for stars.' };
  };

  /* ---------- enzyme activity vs pH curves: pepsin vs amylase (B2c: B2.13) ---------- */
  M.enzymeph = r => {
    const W = 480, H = 232;
    const x0 = 56, y0 = 186, gw = 380, gh = 132;
    const px = ph => x0 + (ph / 12) * gw, py = act => y0 - act * gh;
    const bell = (opt, spread) => {
      let d = '';
      for (let ph = Math.max(0, opt - spread * 2.2); ph <= Math.min(12, opt + spread * 2.2); ph += 0.25) {
        const y = Math.max(0, Math.exp(-0.5 * ((ph - opt) / spread) ** 2));
        d += (d ? 'L' : 'M') + `${px(ph).toFixed(1)} ${py(y).toFixed(1)}`;
      }
      return d;
    };
    let g = T(W / 2, 18, 'Effect of pH on the rate of reaction of two human digestive enzymes', { size: 11.8, w: 700 });
    g += `<line x1="${x0}" y1="42" x2="${x0}" y2="${y0}" stroke="${INK}" stroke-width="1.8"/>`;
    g += `<line x1="${x0}" y1="${y0}" x2="${x0 + gw + 8}" y2="${y0}" stroke="${INK}" stroke-width="1.8"/>`;
    for (let ph = 0; ph <= 12; ph += 2) {
      g += `<line x1="${px(ph)}" y1="${y0}" x2="${px(ph)}" y2="${y0 + 5}" stroke="${INK}"/>` + T(px(ph), y0 + 18, String(ph), { size: 10.5 });
      if (ph > 0) g += `<line x1="${px(ph)}" y1="46" x2="${px(ph)}" y2="${y0}" stroke="${GRID}"/>`;
    }
    g += T(x0 + gw / 2, y0 + 36, 'pH of solution', { size: 11, w: 700 });
    g += T(18, 114, 'Rate of reaction', { size: 11, w: 700, rot: -90 });
    // Enzyme X (pepsin, opt pH 2) & Enzyme Y (amylase, opt pH 7)
    g += `<path d="${bell(2, 0.9)}" fill="none" stroke="#c8001e" stroke-width="2.6"/>`;
    g += `<path d="${bell(7, 1.1)}" fill="none" stroke="#1d4ed8" stroke-width="2.6" stroke-dasharray="7 4"/>`;
    g += T(px(2.4), 50, 'Enzyme X', { size: 11, w: 700, fill: '#c8001e', a: 'start' });
    g += T(px(7.4), 50, 'Enzyme Y', { size: 11, w: 700, fill: '#1d4ed8', a: 'start' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Enzyme denaturation outside optimum pH', spec: 'B2.13', kind: 'graph', svg,
      q: 'Why does the rate of reaction of Enzyme Y fall to zero at pH 2 and pH 11?',
      o: [
        'Extreme pH alters the 3D shape of the active site so the substrate no longer fits (denaturation)',
        'Extreme pH kills the living enzyme cells so they stop respiring and producing substrate',
        'Extreme pH freezes the substrate molecules solid so they cannot collide with the enzyme',
        'Extreme pH dissolves all product molecules back into reactants faster than Enzyme Y works'
      ],
      x: 'At extreme pH values far from its optimum (pH 7), bonds holding Enzyme Y’s active site break, changing its shape so the substrate no longer fits — the enzyme is denatured (never "killed").' };
    return { title: 'Optimum pH of digestive enzymes', spec: 'B2.13', kind: 'graph', svg,
      q: 'Which enzyme works best in the acidic conditions of the stomach, and what is its optimum pH?',
      o: [
        'Enzyme X (pepsin); optimum pH 2',
        'Enzyme Y (amylase); optimum pH 7',
        'Enzyme X (amylase); optimum pH 7',
        'Enzyme Y (pepsin); optimum pH 10'
      ],
      x: 'Enzyme X reaches its maximum reaction rate at pH 2 (strongly acidic), matching protease/pepsin in the stomach where hydrochloric acid provides the optimum pH.' };
  };

  /* ---------- blood vessels cross-sections: artery, vein, capillary (B2h: B2.68) ---------- */
  M.vessels = r => {
    const W = 480, H = 228;
    const vs = sh([
      { kind: 'art', sub: 'Thick muscle & elastic wall', sub2: 'Small lumen · high pressure' },
      { kind: 'vein', sub: 'Thinner wall + valves', sub2: 'Large lumen · low pressure' },
      { kind: 'cap', sub: 'Wall 1 cell thick', sub2: 'Tiny lumen · exchange' }
    ], r);
    const labs = ['Vessel P', 'Vessel Q', 'Vessel R'];
    let g = T(W / 2, 18, 'Cross-sections of the three types of human blood vessel (not to scale)', { size: 11.8, w: 700 });
    vs.forEach((v, i) => {
      v.lab = labs[i];
      const x = 12 + i * 156, cx = x + 74;
      g += `<rect x="${x}" y="34" width="148" height="162" rx="8" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`;
      g += T(cx, 54, labs[i], { size: 12, w: 700 });
      if (v.kind === 'art') {
        g += `<circle cx="${cx}" cy="102" r="32" fill="#fca5a5" stroke="#991b1b" stroke-width="2"/>`;
        g += `<circle cx="${cx}" cy="102" r="13" fill="#fff" stroke="#991b1b" stroke-width="1.6"/>`;
      } else if (v.kind === 'vein') {
        g += `<ellipse cx="${cx}" cy="102" rx="34" ry="26" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="2"/>`;
        g += `<ellipse cx="${cx}" cy="102" rx="26" ry="18" fill="#fff" stroke="#1d4ed8" stroke-width="1.4"/>`;
        g += `<path d="M${cx - 10} 94L${cx} 104L${cx + 10} 94" fill="none" stroke="#1d4ed8" stroke-width="2"/>`;
      } else {
        g += `<circle cx="${cx}" cy="102" r="17" fill="#fef3c7" stroke="${INK}" stroke-width="2" stroke-dasharray="6 3"/>`;
        g += `<circle cx="${cx}" cy="102" r="11" fill="#fff" stroke="${INK}" stroke-width="1.2"/>`;
      }
      g += T(cx, 152, v.sub, { size: 9.8, w: 700 });
      g += T(cx, 170, v.sub2, { size: 9, fill: '#444' });
    });
    g += T(W / 2, 214, 'Arteries leave the heart · capillaries exchange · veins return blood to heart', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    const art = vs.find(x => x.kind === 'art'), vein = vs.find(x => x.kind === 'vein'), cap = vs.find(x => x.kind === 'cap');
    if (r.hard) return { title: 'Role of valves in veins and wall thickness in capillaries', spec: 'B2.68', kind: 'diagram', svg,
      q: 'Why does the vein contain valves, whereas the capillary wall is only a single cell thick?',
      o: [
        `${vein.lab} (vein) carries low-pressure blood so valves prevent backflow; ${cap.lab} (capillary) gives a short diffusion distance`,
        `${art.lab} (vein) carries high-pressure blood so valves slow it down; ${vein.lab} (capillary) pumps blood to the lungs`,
        `${vein.lab} (vein) pumps blood using valves; ${cap.lab} (capillary) has a thick muscular wall to resist bursting`,
        `${cap.lab} (vein) prevents backflow with valves; ${art.lab} (capillary) lets red blood cells diffuse out into tissues`
      ],
      x: `Veins (${vein.lab}) carry blood back to the heart at low pressure, so valves prevent backflow; capillaries (${cap.lab}) have walls one cell thick to minimise diffusion distance for O₂, glucose and CO₂.` };
    return { title: 'Structure of arteries related to blood pressure', spec: 'B2.68', kind: 'diagram', svg,
      q: 'Which vessel is an artery, and why does it have thick muscular and elastic walls with a narrow lumen?',
      o: [
        `${art.lab}: thick muscular elastic walls withstand and maintain high blood pressure pumped from the heart`,
        `${vein.lab}: thick elastic walls prevent backflow of low-pressure blood returning from the legs`,
        `${cap.lab}: narrow walls allow oxygen and glucose to diffuse rapidly into every body cell`,
        `${art.lab}: thick walls allow glucose and carbon dioxide to diffuse quickly across the artery wall`
      ],
      x: `Arteries (${art.lab}) carry blood away from the heart at high pressure; thick muscular and elastic walls resist bursting and stretch/recoil to maintain high pressure.` };
  };

  /* ---------- synapse & neurotransmitter diffusion (B2j: B2.89) ---------- */
  M.synapse = r => {
    const W = 480, H = 228;
    let g = T(W / 2, 18, 'Transmission of a nerve signal across a synapse between two neurones', { size: 11.8, w: 700 });
    // Left presynaptic neurone bulb
    g += `<path d="M18 88H146Q194 88 194 118Q194 148 146 148H18" fill="#fef9c3" stroke="${INK}" stroke-width="2"/>`;
    g += arrow(36, 118, 126, 118, '#c8001e', 2.4) + T(82, 106, 'Impulse in', { size: 10, w: 700, fill: '#c8001e' });
    // Vesicles inside knob
    [[162, 102], [174, 118], [162, 134]].forEach(([vx, vy]) => {
      g += `<circle cx="${vx}" cy="${vy}" r="7" fill="#fff" stroke="${INK}" stroke-width="1.3"/>`;
      g += `<circle cx="${vx - 2}" cy="${vy}" r="1.5" fill="#1d4ed8"/><circle cx="${vx + 2}" cy="${vy + 1}" r="1.5" fill="#1d4ed8"/>`;
    });
    // Synaptic cleft with diffusing chemical X dots
    g += T(240, 56, 'Synaptic cleft', { size: 10.5, w: 700 }) + T(240, 69, '(microscopic gap)', { size: 9, fill: '#444' });
    [[212,102],[226,112],[238,100],[250,118],[222,130],[244,132],[264,108],[266,128]].forEach(([dx, dy]) => {
      g += `<circle cx="${dx}" cy="${dy}" r="3.2" fill="#1d4ed8"/>`;
    });
    g += arrow(210, 148, 270, 148, '#1d4ed8', 2) + T(240, 164, 'Chemical X diffuses', { size: 9.8, w: 700, fill: '#1d4ed8' });
    // Right postsynaptic neurone with receptors
    g += `<path d="M462 88H318Q286 88 286 118Q286 148 318 148H462" fill="#dbeafe" stroke="${INK}" stroke-width="2"/>`;
    [102, 118, 134].forEach(ry => { g += `<rect x="281" y="${ry - 4}" width="8" height="8" rx="1" fill="#166534"/>`; });
    g += arrow(346, 118, 440, 118, '#c8001e', 2.4) + T(394, 106, 'New impulse', { size: 10, w: 700, fill: '#c8001e' });
    g += T(354, 166, 'Receptors on next neurone', { size: 9.5, w: 600, fill: '#166534' });
    g += T(W / 2, 212, 'Not to scale · Impulses travel along neurones; chemicals cross the gap', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'One-way impulse travel across a synapse', spec: 'B2.89', kind: 'diagram', svg,
      q: 'Why do nerve impulses travel in ONLY ONE direction across a synapse?',
      o: [
        'Neurotransmitters are released only from the presynaptic neurone and bind only to receptors on the postsynaptic neurone',
        'Electrical sparks can jump forwards across the air gap but are blocked by insulation going backwards',
        'Valves inside the axon close immediately behind every impulse just like valves inside human veins',
        'Receptors destroy the presynaptic neurone as soon as one chemical messenger crosses the gap'
      ],
      x: 'Only the presynaptic side releases neurotransmitters (Chemical X) and only the postsynaptic membrane has complementary receptors, ensuring impulses travel strictly in one direction.' };
    return { title: 'Role of neurotransmitters at a synapse', spec: 'B2.89', kind: 'diagram', svg,
      q: 'What is Chemical X, and how does it pass the signal across the synaptic cleft to the next neurone?',
      o: [
        'A neurotransmitter; it diffuses across the gap and binds to receptors, triggering a new electrical impulse',
        'A hormone; it travels through the bloodstream around the body before entering the next axon',
        'An enzyme; it carries an electrical spark directly across the gap without touching any membrane',
        'Glucose; it provides ATP so the two neurones physically touch and fuse into a single cell'
      ],
      x: 'When an electrical impulse arrives, vesicles release neurotransmitter molecules (Chemical X) which diffuse across the synaptic cleft and bind to receptors on the next neurone to trigger a new electrical impulse.' };
  };

  /* ---------- natural selection & antibiotic resistance (B3b: B3.38) ---------- */
  M.natsel = r => {
    const W = 480, H = 228;
    let g = T(W / 2, 18, 'Evolution of antibiotic resistance in a bacterial population', { size: 12, w: 700 });
    const stages = [
      ['1. Variation', 'Random mutation\ngives 1 resistant cell', '#f8fafc', 1],
      ['2. Selection', 'Antibiotic kills\nnon-resistant cells', '#fee2e2', 2],
      ['3. Survival', 'Resistant bacterium\nsurvives & divides', '#fef3c7', 3],
      ['4. New pop.', 'Most bacteria now\ncarry resistant allele', '#dcfce7', 4]
    ];
    stages.forEach(([h, txt, fill, st], i) => {
      const x = 10 + i * 118;
      g += `<rect x="${x}" y="38" width="106" height="148" rx="8" fill="${fill}" stroke="${INK}" stroke-width="${i === 3 ? 2 : 1.5}"/>`;
      g += T(x + 53, 58, h, { size: 10.5, w: 700 });
      // Mini bacteria dots (white = susceptible, dark = resistant)
      const dots = st === 1 ? [[0,0],[1,0],[2,0],[0,1],[1,1,1],[2,1]]
        : st === 2 ? [[1,1,1]]
        : st === 3 ? [[0,0,1],[1,1,1],[2,0,1]]
        : [[0,0,1],[1,0,1],[2,0,1],[0,1,1],[1,1,1],[2,1,1]];
      dots.forEach(([dc, dr, res]) => {
        g += `<circle cx="${x + 29 + dc * 24}" cy="${82 + dr * 22}" r="7" fill="${res ? '#166534' : '#fff'}" stroke="${INK}" stroke-width="1.4"/>`;
      });
      txt.split('\n').forEach((ln, k) => { g += T(x + 53, 144 + k * 15, ln, { size: 9, fill: '#222' }); });
      if (i < 3) g += arrow(x + 106, 112, x + 118, 112, INK, 2);
    });
    g += T(W / 2, 210, 'Filled circles = resistant bacteria · Open circles = non-resistant bacteria', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Natural selection vs misconception about antibiotic resistance', spec: 'B3.38', kind: 'diagram', svg,
      q: 'Why is it INCORRECT to say "the bacteria became immune because they got used to the antibiotic"?',
      o: [
        'Resistance arose from a random mutation BEFORE exposure; the antibiotic merely selected survivors to reproduce',
        'Antibiotics directly rewrite bacterial DNA on purpose so every single bacterium survives Stage 2',
        'Antibiotics kill resistant bacteria first and leave susceptible bacteria to pass on their alleles',
        'Bacteria learn to avoid antibiotics through nervous reflexes and teach their offspring in Stage 4'
      ],
      x: 'Resistant alleles arise by random mutation (Stage 1), NOT because bacteria "try" or "get used" to antibiotics. The antibiotic acts as a selection pressure killing non-resistant cells so resistant ones survive and reproduce.' };
    return { title: 'Darwin’s theory of evolution by natural selection', spec: 'B3.38', kind: 'diagram', svg,
      q: 'Why does the frequency of the resistant allele increase dramatically between Stage 1 and Stage 4?',
      o: [
        'Resistant bacteria survive the antibiotic, reproduce and pass the resistant allele to their offspring',
        'Non-resistant bacteria transform into resistant bacteria after dying in Stage 2',
        'The antibiotic adds extra chromosomes to every surviving bacterium in Stage 3',
        'Resistant bacteria stop mutating and prevent any cell division from occurring in Stage 4'
      ],
      x: 'Individuals with the advantageous resistant allele survive selection (Stage 2), reproduce (Stage 3), and pass that allele to offspring, raising its frequency in the population (Stage 4).' };
  };

  /* ---------- collision theory: concentration & surface area (C3b: C3.11) ---------- */
  M.collisions = r => {
    const W = 480, H = 228;
    const mode = r.hard ? 'sa' : 'conc';
    let g = T(W / 2, 18, mode === 'conc' ? 'Collision theory: low vs high acid concentration (same volume)' : 'Collision theory: large lump vs crushed powder (same mass of solid)', { size: 11.5, w: 700 });
    g += `<rect x="18" y="36" width="212" height="156" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="1.6"/>`;
    g += `<rect x="250" y="36" width="212" height="156" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="1.6"/>`;
    if (mode === 'conc') {
      g += T(124, 56, 'Beaker A (dilute acid)', { size: 11, w: 700 }) + T(356, 56, 'Beaker B (concentrated acid)', { size: 11, w: 700 });
      [[68,94],[152,112],[98,144],[178,154]].forEach(([x,y]) => { g += `<circle cx="${x}" cy="${y}" r="6.5" fill="#1d4ed8" stroke="${INK}"/>`; });
      [[284,84],[318,98],[352,82],[392,94],[426,86],[296,126],[336,122],[374,132],[416,124],[310,158],[356,156],[404,158]].forEach(([x,y]) => { g += `<circle cx="${x}" cy="${y}" r="6.5" fill="#1d4ed8" stroke="${INK}"/>`; });
      g += T(124, 182, 'Fewer acid particles per cm³', { size: 9.5, fill: '#444' }) + T(356, 182, 'More acid particles per cm³', { size: 9.5, w: 600, fill: '#1d4ed8' });
    } else {
      g += T(124, 56, 'Flask A (1 large marble lump)', { size: 11, w: 700 }) + T(356, 56, 'Flask B (crushed powder)', { size: 11, w: 700 });
      g += `<rect x="88" y="88" width="72" height="60" rx="4" fill="#cbd5e1" stroke="${INK}" stroke-width="2"/>`;
      [[294,88],[334,88],[374,88],[404,104],[314,124],[354,124],[394,134],[294,134]].forEach(([x,y]) => { g += `<rect x="${x}" y="${y}" width="18" height="16" rx="2" fill="#cbd5e1" stroke="${INK}" stroke-width="1.4"/>`; });
      g += T(124, 182, 'Small exposed surface area', { size: 9.5, fill: '#444' }) + T(356, 182, 'Much larger surface area', { size: 9.5, w: 600, fill: '#166534' });
    }
    g += T(W / 2, 214, 'Rate of reaction depends on the frequency of successful collisions', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (mode === 'sa') return { title: 'Surface area and collision frequency', spec: 'C3.11', kind: 'diagram', svg,
      q: 'Why does the crushed marble powder in Flask B react faster than the same mass lump in Flask A?',
      o: [
        'Crushing exposes a larger surface area so acid particles make more frequent successful collisions',
        'Crushing gives each marble particle much higher kinetic energy so collisions are more energetic',
        'Crushing lowers the activation energy of the reaction in the exact same way as adding a catalyst',
        'Crushing increases the total mass of calcium carbonate so twice as much carbon dioxide is made'
      ],
      x: 'Crushing a solid increases its exposed surface area without changing particle kinetic energy or activation energy — leading to more frequent successful collisions per second.' };
    return { title: 'Concentration and collision frequency', spec: 'C3.11', kind: 'diagram', svg,
      q: 'Why does the more concentrated acid in Beaker B give a faster rate of reaction than Beaker A?',
      o: [
        'There are more acid particles per unit volume, giving more frequent successful collisions per second',
        'Each acid particle in Beaker B moves much faster and has higher kinetic energy at the same temperature',
        'Concentrated acid lowers the activation energy barrier by providing an alternative reaction pathway',
        'Beaker B has larger particles that collide less often but release double the energy every time'
      ],
      x: 'Higher concentration means more reactant particles per unit volume (more crowded), increasing the frequency of successful collisions per second (kinetic energy does not change at constant temperature).' };
  };

  /* ---------- falling skydiver & terminal velocity (P1c: P1.21) ---------- */
  M.termvel = r => {
    const W = 480, H = 228;
    let g = T(W / 2, 18, 'Vertical forces on an 800 N skydiver falling through air', { size: 12, w: 700 });
    const stages = [
      ['A: Just jumped', 0, 'v = 0 m/s'],
      ['B: Speeding up', 350, 'v rising'],
      ['C: Terminal v', 800, 'v steady'],
      ['D: Chute opens', 1200, 'v slowing']
    ];
    stages.forEach(([lbl, drag, sub], i) => {
      const cx = 66 + i * 116, cy = 122;
      g += `<rect x="${cx - 50}" y="34" width="100" height="156" rx="7" fill="#f8fafc" stroke="${INK}" stroke-width="1.4"/>`;
      g += T(cx, 50, lbl, { size: 9.8, w: 700 });
      // Skydiver dot
      g += `<circle cx="${cx}" cy="${cy}" r="8" fill="#111"/>`;
      // Constant downward weight arrow (800 N = 26px)
      g += arrow(cx, cy + 8, cx, cy + 34, '#c8001e', 2.4) + T(cx, cy + 47, 'W = 800 N', { size: 9.2, w: 700, fill: '#c8001e' });
      // Upward air resistance arrow proportional to drag (1200 N = 39px -> tip y=75, label y=68)
      if (drag > 0) {
        const len = Math.round(drag / 800 * 26);
        g += arrow(cx, cy - 8, cx, cy - 8 - len, '#1d4ed8', 2.4);
        g += T(cx, cy - 14 - len, `D = ${drag} N`, { size: 9.2, w: 700, fill: '#1d4ed8' });
      } else {
        g += T(cx, cy - 18, 'D = 0 N', { size: 9.2, fill: '#444' });
      }
      g += T(cx, 183, sub, { size: 9.2, w: 600, fill: '#333' });
    });
    g += T(W / 2, 212, 'W = weight (downwards, constant) · D = air resistance / drag (upwards)', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Resultant force when parachute opens', spec: 'P1.21', kind: 'diagram', svg,
      q: 'At Stage D (just after the parachute opens), what is the resultant force and which way does the skydiver move?',
      o: [
        '400 N upwards; the skydiver still moves downwards while decelerating to a lower terminal velocity',
        '400 N upwards; the skydiver immediately shoots upwards back into the sky',
        '2000 N downwards; opening the parachute adds drag to weight so the skydiver speeds up',
        '0 N; opening the parachute makes weight disappear so the skydiver hovers in mid-air'
      ],
      x: 'Resultant force = 1200 − 800 = 400 N upwards. An upward resultant force opposes downward motion, causing the skydiver to decelerate (still moving downwards, never upwards!) until drag falls back to 800 N.' };
    return { title: 'Balanced forces at terminal velocity', spec: 'P1.21', kind: 'diagram', svg,
      q: 'Why does the skydiver reach a steady terminal velocity at Stage C?',
      o: [
        'Air resistance increases with speed until it equals the 800 N weight, making resultant force zero',
        'Gravity switches off at high speed so the skydiver stops experiencing any downward weight',
        'Air resistance becomes zero once the skydiver reaches maximum speed through the atmosphere',
        'The skydiver’s mass decreases as they fall until weight matches the small initial air drag'
      ],
      x: 'As speed increases, air resistance (D) increases until D = W (800 N) at Stage C. With zero resultant force, acceleration becomes zero and the skydiver falls at constant terminal velocity.' };
  };

  /* ---------- convection current in a room (P4b: P4.7) ---------- */
  M.convect = r => {
    const W = 480, H = 228;
    let g = T(W / 2, 18, 'Convection current heating air inside a room', { size: 12, w: 700 });
    // Room box
    g += `<rect x="36" y="34" width="408" height="156" rx="6" fill="#f8fafc" stroke="${INK}" stroke-width="2"/>`;
    // Heater / radiator on bottom-left
    g += `<rect x="52" y="138" width="64" height="44" rx="4" fill="#fca5a5" stroke="#991b1b" stroke-width="2"/>` + T(84, 164, 'Heater', { size: 11, w: 700, fill: '#7f1d1d' });
    // Convection arrows (up left, right top, down right, left bottom)
    g += arrow(84, 130, 84, 62, '#c8001e', 2.8) + T(100, 96, '1. Warm air', { size: 10, w: 700, a: 'start', fill: '#c8001e' }) + T(100, 110, 'rises (less dense)', { size: 9, a: 'start', fill: '#c8001e' });
    g += arrow(120, 52, 360, 52, '#c8001e', 2.4) + T(240, 68, '2. Flows across ceiling & cools', { size: 10, w: 600 });
    g += arrow(396, 62, 396, 156, '#1d4ed8', 2.8) + T(380, 108, '3. Cool air', { size: 10, w: 700, a: 'end', fill: '#1d4ed8' }) + T(380, 122, 'sinks (denser)', { size: 9, a: 'end', fill: '#1d4ed8' });
    g += arrow(360, 172, 132, 172, '#1d4ed8', 2.4) + T(248, 162, '4. Cool air moves in to replace warm air', { size: 9.8, w: 600, fill: '#1d4ed8' });
    g += T(W / 2, 212, 'Convection transfers thermal energy only in fluids (liquids and gases)', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Why convection cannot occur in solids', spec: 'P4.7', kind: 'diagram', svg,
      q: 'Why can convection currents form in room air or kettle water, yet CANNOT occur inside a solid brick wall?',
      o: [
        'Particles in a solid are held in fixed positions and cannot flow from place to place to carry energy',
        'Solid particles cannot vibrate when heated so thermal energy never enters a solid brick wall',
        'Air is denser than brick so convection only happens in materials with the highest possible density',
        'Radiation completely blocks convection currents whenever two solid surfaces touch each other'
      ],
      x: 'Convection requires bulk movement of fluid particles (less dense warm fluid rising, denser cool fluid sinking). In solids, particles vibrate around fixed positions and cannot flow.' };
    return { title: 'Explaining convection using density changes', spec: 'P4.7', kind: 'diagram', svg,
      q: 'Why does the warmed air above the heater rise to the ceiling (Step 1)?',
      o: [
        'Heating makes the air expand so its density decreases, causing the less dense warm air to rise',
        'Heating makes individual air molecules get larger and lighter so gravity stops pulling on them',
        'Heat energy itself is a weightless fluid that floats upwards pulling air particles behind it',
        'Warm air becomes denser than cold air so it pushes the cooler ceiling air downwards first'
      ],
      x: 'Heating gives air particles more kinetic energy so they move further apart (the air expands); this decreases its density, so the less dense warm air rises while denser cool air sinks to replace it.' };
  };

  /* ---------- induced magnetism: soft iron vs hard steel (P6b: P6.5) ---------- */
  M.indmag = r => {
    const W = 480, H = 228;
    let g = T(W / 2, 18, 'Induced magnetism in two metal bars held near a permanent magnet', { size: 11.8, w: 700 });
    // Top row: magnet near bar (both attract paperclips)
    g += `<rect x="18" y="36" width="444" height="72" rx="7" fill="#f8fafc" stroke="${INK}" stroke-width="1.4"/>`;
    g += T(30, 54, '1. Magnet nearby:', { size: 10, w: 700, a: 'start' });
    g += `<rect x="132" y="54" width="54" height="28" fill="#dbeafe" stroke="${INK}" stroke-width="1.8"/>` + T(159, 73, 'S', { size: 13, w: 700 });
    g += `<rect x="186" y="54" width="54" height="28" fill="#fecaca" stroke="${INK}" stroke-width="1.8"/>` + T(213, 73, 'N', { size: 13, w: 700 });
    g += `<rect x="256" y="56" width="118" height="24" fill="#e2e8f0" stroke="${INK}" stroke-width="1.8"/>` + T(272, 72, 'X', { size: 12, w: 700, fill: '#1d4ed8' }) + T(358, 72, 'Y', { size: 12, w: 700, fill: '#c8001e' }) + T(315, 72, 'Metal bar', { size: 9.5, w: 600 });
    g += T(390, 72, 'Attracts pins', { size: 10, w: 700, a: 'start', fill: '#166534' });
    // Bottom row: magnet removed (soft iron drops pins, steel keeps pins)
    g += `<rect x="18" y="118" width="214" height="74" rx="7" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`;
    g += T(125, 138, 'Magnet removed: Bar P (Iron)', { size: 10.5, w: 700 }) + T(125, 160, 'Pins immediately fall off', { size: 10, fill: '#991b1b', w: 600 }) + T(125, 178, '(loses magnetism quickly)', { size: 9, fill: '#444' });
    g += `<rect x="248" y="118" width="214" height="74" rx="7" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`;
    g += T(355, 138, 'Magnet removed: Bar Q (Steel)', { size: 10.5, w: 700 }) + T(355, 160, 'Pins stay attached', { size: 10, fill: '#166534', w: 600 }) + T(355, 178, '(retains magnetism)', { size: 9, fill: '#444' });
    g += T(W / 2, 212, 'Induced magnetism always creates an attracting opposite pole at the near end', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Magnetically soft iron vs magnetically hard steel', spec: 'P6.5', kind: 'diagram', svg,
      q: 'Why is Bar P (soft iron) chosen for an electromagnet core, whereas Bar Q (steel) is used for permanent bar magnets?',
      o: [
        'Soft iron magnetises and demagnetises easily when current switches on/off; steel stays magnetised permanently',
        'Soft iron stays permanently magnetised forever; steel loses its magnetism as soon as the magnet moves away',
        'Soft iron is a non-magnetic insulator; steel conducts higher electric current around the electromagnet coil',
        'Soft iron repels the permanent magnet at X; steel only attracts paperclips when heated above 500 °C'
      ],
      x: 'Soft iron is magnetically soft (easy to magnetise and demagnetise, ideal for electromagnets that must switch off), whereas steel is magnetically hard (keeps its magnetism to make permanent magnets).' };
    return { title: 'Poles formed by induced magnetism', spec: 'P6.5', kind: 'diagram', svg,
      q: 'When the N pole of the magnet is held near end X of the metal bar, which poles are induced at X and Y?',
      o: [
        'X becomes a South (S) pole and Y becomes a North (N) pole, causing attraction',
        'X becomes a North (N) pole and Y becomes a South (S) pole, causing repulsion',
        'Both X and Y become South (S) poles so the whole bar pulls towards the N pole',
        'No poles form in the bar because magnetism cannot pass across an air gap'
      ],
      x: 'Induced magnetism always creates the opposite pole closest to the magnetising pole: near an N pole, X becomes S (attracting the magnet) and far end Y becomes N.' };
  };

  /* ---------- specialised cells structure -> function (B2a/B2b: B2.1 / B2.3) ---------- */
  M.speccell = r => {
    const W = 480, H = 228;
    const cells = sh([
      { kind: 'root', sub: 'Long thin projection', sub2: 'No chloroplasts · large SA' },
      { kind: 'pal', sub: 'Packed with chloroplasts', sub2: 'Tall box shape · near top' },
      { kind: 'cil', sub: 'Tiny beating hairs (cilia)', sub2: 'Lines trachea & bronchi' }
    ], r);
    const labs = ['Cell X', 'Cell Y', 'Cell Z'];
    let g = T(W / 2, 18, 'Three specialised eukaryotic cells (not to scale)', { size: 12, w: 700 });
    cells.forEach((c, i) => {
      c.lab = labs[i];
      const x = 12 + i * 156, cx = x + 74;
      g += `<rect x="${x}" y="34" width="148" height="162" rx="8" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`;
      g += T(cx, 54, labs[i], { size: 12, w: 700 });
      if (c.kind === 'root') {
        g += `<path d="M${cx - 38} 76H${cx - 6}V94H${cx + 46}V110H${cx - 6}V128H${cx - 38}Z" fill="#fef3c7" stroke="${INK}" stroke-width="1.8"/>`;
        g += `<circle cx="${cx - 22}" cy="102" r="6" fill="#475569"/>`;
      } else if (c.kind === 'pal') {
        g += `<rect x="${cx - 22}" y="68" width="44" height="64" rx="4" fill="#dcfce7" stroke="#166534" stroke-width="2"/>`;
        [[-10,80],[10,80],[-10,96],[10,96],[-10,112],[10,112],[0,122]].forEach(([dx,y]) => {
          g += `<ellipse cx="${cx + dx}" cy="${y}" rx="5" ry="3.5" fill="#16a34a"/>`;
        });
      } else {
        g += `<rect x="${cx - 28}" y="86" width="56" height="44" rx="4" fill="#fee2e2" stroke="${INK}" stroke-width="1.8"/>`;
        for (let k = -22; k <= 22; k += 8) g += `<line x1="${cx + k}" y1="86" x2="${cx + k + 3}" y2="70" stroke="${INK}" stroke-width="1.8"/>`;
        g += `<circle cx="${cx}" cy="112" r="7" fill="#7f1d1d"/>`;
      }
      g += T(cx, 154, c.sub, { size: 9.8, w: 700 });
      g += T(cx, 172, c.sub2, { size: 9, fill: '#444' });
    });
    g += T(W / 2, 214, 'Cell differentiation adapts each cell’s shape and organelles for one specific job', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    const root = cells.find(x => x.kind === 'root'), pal = cells.find(x => x.kind === 'pal'), cil = cells.find(x => x.kind === 'cil');
    if (r.hard) return { title: 'Root hair cell adaptations and missing chloroplasts', spec: 'B2.3', kind: 'diagram', svg,
      q: `Which cell is a root hair cell, and why does it contain NO chloroplasts despite being a plant cell?`,
      o: [
        `${root.lab}: roots grow underground in darkness so chloroplasts cannot photosynthesise there`,
        `${pal.lab}: roots reflect sunlight away so chloroplasts would overheat the soil around them`,
        `${root.lab}: root cells do not respire so they never need glucose or any green organelles`,
        `${cil.lab}: cilia sweep water out of the soil so chloroplasts are replaced by mitochondria`
      ],
      x: `Root hair cells (${root.lab}) have a long extension for a large surface area to absorb water and mineral ions; because they live underground in the dark, chloroplasts would serve no purpose.` };
    return { title: 'Matching specialised cells to functions', spec: 'B2.1', kind: 'diagram', svg,
      q: 'Which cell is a ciliated epithelial cell, and what is its role in the gas exchange system?',
      o: [
        `${cil.lab}: cilia sweep mucus containing trapped dust and bacteria up and out of the airways`,
        `${root.lab}: long projection absorbs oxygen gas directly from the soil into the bloodstream`,
        `${pal.lab}: packed chloroplasts release oxygen directly into the trachea during breathing`,
        `${cil.lab}: beating hairs pump blood through pulmonary capillaries around the alveoli`
      ],
      x: `Ciliated epithelial cells (${cil.lab}) line the trachea and bronchi; their hair-like cilia beat rhythmically to sweep trapped mucus, dust and pathogens up away from the lungs.` };
  };

  /* ---------- genome, chromosome, DNA & gene hierarchy (B3b: B3.14) ---------- */
  M.dnagene = r => {
    const W = 480, H = 228;
    const boxes = [
      ['1. Nucleus', 'Contains full\ngenome (DNA)', '#f8fafc'],
      ['2. Chromosome', 'Long coiled\nDNA molecule', '#dbeafe'],
      ['3. Gene (X)', 'Short section\ncoding 1 protein', '#fef3c7'],
      ['4. Protein', 'Folded chain of\namino acids', '#dcfce7']
    ];
    let g = T(W / 2, 18, 'Hierarchy from cell nucleus down to genes and proteins', { size: 12, w: 700 });
    boxes.forEach(([h, b, fill], i) => {
      const x = 10 + i * 118;
      g += `<rect x="${x}" y="46" width="106" height="122" rx="8" fill="${fill}" stroke="${INK}" stroke-width="${i === 2 ? 2.2 : 1.5}"/>`;
      g += T(x + 53, 70, h, { size: 10.8, w: 700 });
      b.split('\n').forEach((ln, k) => { g += T(x + 53, 108 + k * 18, ln, { size: 9.8, fill: '#222' }); });
      if (i < 3) g += arrow(x + 106, 107, x + 118, 107, INK, 2);
    });
    g += T(W / 2, 198, 'Genome = the entire DNA of an organism · Alleles = different versions of a gene', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Distinguishing genome, chromosome, gene and allele', spec: 'B3.14', kind: 'diagram', svg,
      q: 'What is the difference between an organism’s genome and a single gene (Box 3)?',
      o: [
        'The genome is the entire DNA of an organism, whereas a gene is one section of DNA coding for a specific protein',
        'A gene is the entire DNA inside all body cells, whereas the genome is one single chromosome pair',
        'A genome contains only recessive alleles, whereas a gene contains only dominant alleles in gametes',
        'A gene is made of folded amino acids, whereas the genome is made of starch stored in the nucleus'
      ],
      x: 'The genome is the entire genetic material (DNA) of an organism; chromosomes are long DNA molecules carrying many genes, and each gene is a specific section of DNA coding for a specific protein.' };
    return { title: 'Role of a gene in coding for proteins', spec: 'B3.14', kind: 'diagram', svg,
      q: 'What does Box 3 (a gene) directly code for inside a cell?',
      o: [
        'A specific protein (such as an enzyme or hormone)',
        'An entire diploid chromosome inside every red blood cell',
        'Simple glucose molecules produced during photosynthesis',
        'Mineral ions absorbed from soil water by root hairs'
      ],
      x: 'A gene is a section of a molecule of DNA that codes for a specific protein.' };
  };

  /* ---------- belt transect: abiotic factor & distribution (B4a: B4.5) ---------- */
  M.abiotic = r => {
    const W = 480, H = 228;
    const x0 = 54, y0 = 178, gw = 386, gh = 118;
    const px = d => x0 + (d / 20) * gw, py = v => y0 - (v / 100) * gh;
    let g = T(W / 2, 18, 'Belt transect from shaded woodland edge (0 m) into open meadow (20 m)', { size: 11.5, w: 700 });
    g += `<line x1="${x0}" y1="48" x2="${x0}" y2="${y0}" stroke="${INK}" stroke-width="1.8"/>`;
    g += `<line x1="${x0}" y1="${y0}" x2="${x0 + gw + 6}" y2="${y0}" stroke="${INK}" stroke-width="1.8"/>`;
    for (let d = 0; d <= 20; d += 5) g += `<line x1="${px(d)}" y1="${y0}" x2="${px(d)}" y2="${y0 + 5}" stroke="${INK}"/>` + T(px(d), y0 + 18, `${d} m`, { size: 10 });
    g += T(x0 + gw / 2, y0 + 34, 'Distance along transect from tree canopy (m)', { size: 10.5, w: 700 });
    g += T(18, 114, '% ground cover', { size: 10.5, w: 700, rot: -90 });
    // Daisies (rise with light) & Moss (falls with light)
    const daisy = [[0,4],[5,12],[10,38],[15,72],[20,86]];
    const moss  = [[0,82],[5,68],[10,36],[15,14],[20,6]];
    const poly = pts => pts.map(([d,v],i) => `${i?'L':'M'}${px(d).toFixed(1)} ${py(v).toFixed(1)}`).join('');
    g += `<path d="${poly(daisy)}" fill="none" stroke="#166534" stroke-width="2.6"/>`;
    g += `<path d="${poly(moss)}" fill="none" stroke="#1d4ed8" stroke-width="2.6" stroke-dasharray="7 4"/>`;
    g += T(px(17.5), py(88), 'Daisies', { size: 10.5, w: 700, fill: '#166534' });
    g += T(px(2.5), py(86), 'Moss', { size: 10.5, w: 700, fill: '#1d4ed8' });
    g += T(x0 + 48, 56, 'Under trees (low light)', { size: 9.2, fill: '#444' }) + T(x0 + gw - 52, 56, 'Open field (high light)', { size: 9.2, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Distinguishing abiotic and biotic ecological factors', spec: 'B4.5', kind: 'graph', svg,
      q: 'Light intensity is an ABIOTIC factor affecting daisies along this transect. Which of these is a BIOTIC factor?',
      o: [
        'Competition from tall grasses or grazing by rabbits',
        'Soil pH and mineral ion concentration in the meadow',
        'Mean air temperature and annual rainfall across the field',
        'Wind speed and moisture content of the woodland soil'
      ],
      x: 'Biotic factors are living factors (predators, grazers, pathogens, competition between organisms), whereas abiotic factors are non-living physical/chemical conditions (light, temperature, water, soil pH).' };
    return { title: 'Abiotic light gradient and plant distribution', spec: 'B4.5', kind: 'graph', svg,
      q: 'Why does percentage cover of daisies increase from 4% at 0 m to 86% at 20 m?',
      o: [
        'Higher light intensity in the open meadow increases photosynthesis rate, supporting more daisy growth',
        'Tree roots at 20 m release extra oxygen gas that daisies absorb through their flowers',
        'Daisies migrate actively away from moss using muscular stems whenever soil gets damp',
        'Lower light intensity at 20 m stops daisies respiring so they store more starch'
      ],
      x: 'Moving away from the tree canopy increases light intensity (an abiotic factor), allowing daisies to photosynthesise faster and outgrow shaded areas.' };
  };

  /* ---------- quantitative carbon cycle fluxes (B4c: B4.10) ---------- */
  M.cflux = r => {
    const W = 480, H = 228;
    const pIn = 120, rOut = 60, dOut = 52, cOut = r.pick([12, 16, 20]);
    const net = rOut + dOut + cOut - pIn;
    let g = T(W / 2, 18, 'Global annual carbon fluxes into and out of the atmosphere (Gt C/year)', { size: 11.5, w: 700 });
    g += `<rect x="44" y="34" width="392" height="38" rx="8" fill="#dbeafe" stroke="${INK}" stroke-width="2"/>` + T(240, 58, 'Atmosphere (CO₂)', { size: 12.5, w: 700 });
    g += `<rect x="44" y="162" width="392" height="38" rx="8" fill="#dcfce7" stroke="${INK}" stroke-width="2"/>` + T(240, 186, 'Plants, Animals, Decomposers & Fossil Fuels', { size: 11.5, w: 700 });
    // Down arrow: Photosynthesis
    g += arrow(96, 74, 96, 158, '#166534', 3) + `<rect x="48" y="97" width="96" height="35" rx="5" fill="#fff" stroke="#bbf7d0" stroke-width="1.2"/>` + T(96, 111, 'Photosynthesis', { size: 9.5, w: 700, fill: '#166534' }) + T(96, 125, `−${pIn}`, { size: 11, w: 700, fill: '#166534' });
    // Up arrows: Respiration, Decomposition, Combustion
    g += arrow(204, 158, 204, 74, '#991b1b', 2.4) + `<rect x="162" y="97" width="84" height="35" rx="5" fill="#fff" stroke="#fecaca" stroke-width="1.2"/>` + T(204, 111, 'Respiration', { size: 9.5, w: 700, fill: '#991b1b' }) + T(204, 125, `+${rOut}`, { size: 11, w: 700, fill: '#991b1b' });
    g += arrow(304, 158, 304, 74, '#991b1b', 2.4) + `<rect x="258" y="97" width="92" height="35" rx="5" fill="#fff" stroke="#fecaca" stroke-width="1.2"/>` + T(304, 111, 'Decomposers', { size: 9.5, w: 700, fill: '#991b1b' }) + T(304, 125, `+${dOut}`, { size: 11, w: 700, fill: '#991b1b' });
    g += arrow(396, 158, 396, 74, '#c8001e', 2.6) + `<rect x="356" y="97" width="80" height="35" rx="5" fill="#fff" stroke="#fecaca" stroke-width="1.2"/>` + T(396, 111, 'Combustion', { size: 9.5, w: 700, fill: '#c8001e' }) + T(396, 125, `+${cOut}`, { size: 11, w: 700, fill: '#c8001e' });
    g += T(W / 2, 218, 'Photosynthesis is the ONLY biological process removing CO₂ from air', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Calculating net atmospheric carbon balance', spec: 'B4.10', kind: 'diagram', svg,
      q: 'From the fluxes shown, what is the NET annual change in atmospheric carbon (in Gt C/year)?',
      o: [
        `+${net} Gt C/year (more CO₂ is released than removed)`,
        `−${net} Gt C/year (photosynthesis removes more than all releases)`,
        `+${rOut + dOut + cOut} Gt C/year (ignoring photosynthesis completely)`,
        `0 Gt C/year (fluxes always stay perfectly balanced regardless of combustion)`
      ],
      x: `Total CO₂ added = ${rOut} + ${dOut} + ${cOut} = ${rOut + dOut + cOut} Gt/yr; removed by photosynthesis = ${pIn} Gt/yr. Net change = +${net} Gt C/year, raising atmospheric CO₂.` };
    return { title: 'Role of decomposers in the carbon cycle', spec: 'B4.10', kind: 'diagram', svg,
      q: 'How do decomposers (bacteria and fungi) return carbon to the atmosphere (+52 Gt C/year)?',
      o: [
        'They break down dead organic matter and respire, releasing carbon dioxide into the air',
        'They carry out photosynthesis inside dead leaves to convert carbon dioxide into oxygen',
        'They burn fossil fuels underground through high-temperature chemical combustion',
        'They absorb atmospheric nitrogen and convert it directly into solid carbonate rock'
      ],
      x: 'Decomposers feed on dead organisms and waste, releasing carbon back into the atmosphere as CO₂ when they carry out cellular respiration.' };
  };

  /* ---------- isotopes comparison: Cl-35 vs Cl-37 (C1c: C1.16) ---------- */
  M.isotopes = r => {
    const W = 480, H = 228;
    const pair = r.pick([
      { sym: 'Cl', Z: 17, A1: 35, A2: 37, cfg: '2, 8, 7' },
      { sym: 'C', Z: 6, A1: 12, A2: 14, cfg: '2, 4' },
      { sym: 'Li', Z: 3, A1: 6, A2: 7, cfg: '2, 1' }
    ]);
    const n1 = pair.A1 - pair.Z, n2 = pair.A2 - pair.Z;
    let g = T(W / 2, 18, `Comparing two neutral atoms (isotopes) of element ${pair.sym}`, { size: 12, w: 700 });
    [[18, `Atom 1 (${pair.sym}-${pair.A1})`, pair.A1, n1], [250, `Atom 2 (${pair.sym}-${pair.A2})`, pair.A2, n2]].forEach(([x, hd, A, N]) => {
      g += `<rect x="${x}" y="36" width="212" height="154" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="1.6"/>`;
      g += T(x + 106, 58, hd, { size: 12, w: 700 });
      g += `<circle cx="${x + 106}" cy="100" r="24" fill="#dbeafe" stroke="${INK}" stroke-width="1.8"/>`;
      g += T(x + 106, 97, `${pair.Z} p⁺`, { size: 10.5, w: 700 }) + T(x + 106, 111, `${N} n⁰`, { size: 10.5, w: 700, fill: '#c8001e' });
      g += T(x + 106, 148, `Mass number = ${A} · Atomic number = ${pair.Z}`, { size: 9.5, w: 600 });
      g += T(x + 106, 168, `Electrons: ${pair.Z} (${pair.cfg})`, { size: 10, w: 700, fill: '#166534' });
    });
    g += T(W / 2, 212, 'Isotopes are atoms of the same element with different numbers of neutrons', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Chemical properties of isotopes', spec: 'C1.16', kind: 'diagram', svg,
      q: `Why do Atom 1 (${pair.sym}-${pair.A1}) and Atom 2 (${pair.sym}-${pair.A2}) have IDENTICAL chemical reactions?`,
      o: [
        `They have the same electronic configuration (${pair.cfg}) and therefore the same number of outer-shell electrons`,
        'They have the same number of neutrons in the nucleus, which controls every chemical bond formed',
        'Neutrons carry a positive charge that cancels out any mass difference during chemical reactions',
        'Both atoms have the exact same mass number so they diffuse at identical speeds in reactions'
      ],
      x: `Chemical reactions depend on electron configuration (outer-shell electrons). Because isotopes have the same proton number (${pair.Z}), neutral atoms have the same electron arrangement (${pair.cfg}) and identical chemical properties.` };
    return { title: 'Definition of isotopes from subatomic particles', spec: 'C1.16', kind: 'diagram', svg,
      q: `What makes Atom 1 (${pair.sym}-${pair.A1}) and Atom 2 (${pair.sym}-${pair.A2}) isotopes of the same element?`,
      o: [
        `Same number of protons (${pair.Z}) but different numbers of neutrons (${n1} vs ${n2})`,
        `Same number of neutrons (${n1}) but different numbers of protons (${pair.Z} vs ${pair.Z + 2})`,
        `Different numbers of electrons (${pair.Z} vs ${pair.Z + 2}) with identical mass numbers`,
        `Same mass number (${pair.A1}) but different atomic numbers in the Periodic Table`
      ],
      x: `Isotopes are atoms of the same element with the same number of protons (${pair.Z}) but different numbers of neutrons (${n1} and ${n2}), giving different mass numbers (${pair.A1} and ${pair.A2}).` };
  };

  /* ---------- Periodic Table group & period shell map (C1d: C1.23) ---------- */
  M.grptrend = r => {
    const W = 480, H = 228;
    let g = T(W / 2, 18, 'Electronic configurations across Groups 1, 7 and 0 of the Periodic Table', { size: 11.6, w: 700 });
    const cols = [
      ['Group 1', [['Li', '2, 1'], ['Na', '2, 8, 1'], ['K', '2, 8, 8, 1']], '#fee2e2'],
      ['Group 7', [['F', '2, 7'], ['Cl', '2, 8, 7'], ['Br', '…, 7']], '#fef3c7'],
      ['Group 0', [['He', '2'], ['Ne', '2, 8'], ['Ar', '2, 8, 8']], '#dcfce7']
    ];
    cols.forEach(([hd, rows, fill], ci) => {
      const x = 16 + ci * 154;
      g += `<rect x="${x}" y="36" width="140" height="154" rx="8" fill="${fill}" stroke="${INK}" stroke-width="1.6"/>`;
      g += T(x + 70, 56, hd, { size: 12, w: 700 });
      g += `<line x1="${x + 12}" y1="65" x2="${x + 128}" y2="65" stroke="#94a3b8"/>`;
      rows.forEach(([el, cfg], ri) => {
        const y = 92 + ri * 34;
        g += `<rect x="${x + 14}" y="${y - 16}" width="112" height="24" rx="5" fill="#fff" stroke="#cbd5e1"/>`;
        g += T(x + 36, y, el, { size: 11.5, w: 700 }) + T(x + 88, y, cfg, { size: 10.5, w: 600 });
      });
    });
    g += T(W / 2, 212, 'Group number = outer-shell electrons · Period number = number of occupied shells', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Why noble gases in Group 0 are unreactive', spec: 'C1.23', kind: 'diagram', svg,
      q: 'Why are Group 0 elements (He, Ne, Ar) chemically unreactive compared with Group 1 and Group 7?',
      o: [
        'Their atoms already have full outer electron shells, so they do not easily lose, gain or share electrons',
        'Their atoms have zero protons in the nucleus so they cannot attract any other elements',
        'All Group 0 atoms have exactly eight electrons in total across their first shell',
        'They form giant metallic lattices whose strong bonds prevent any gas collisions'
      ],
      x: 'Noble gases (Group 0) have stable full outer electron shells (2 for He; 8 for Ne, Ar), so they have no tendency to lose, gain or share electrons in chemical reactions.' };
    return { title: 'Why elements in the same group have similar chemical properties', spec: 'C1.23', kind: 'diagram', svg,
      q: 'Why do lithium (2, 1), sodium (2, 8, 1) and potassium (2, 8, 8, 1) all react in a similar way with water?',
      o: [
        'All three atoms have 1 electron in their outer shell, which they lose to form 1+ ions',
        'All three atoms have the exact same total number of occupied electron shells',
        'All three atoms have full outer shells so they only share pairs of electrons with water',
        'All three elements are in the same horizontal period of the Periodic Table'
      ],
      x: 'Elements in the same vertical group have the same number of outer-shell electrons (1 for Group 1), so they undergo similar electron transfers and have similar chemical properties.' };
  };

  /* ---------- thermal decomposition of copper(II) carbonate (C2c: C2.12) ---------- */
  M.carbonate = r => {
    const W = 480, H = 228;
    let g = T(W / 2, 18, 'Thermal decomposition of green copper(II) carbonate (CuCO₃)', { size: 12, w: 700 });
    // Left boiling tube tilted slightly with green powder + Bunsen flame
    g += `<rect x="52" y="76" width="128" height="34" rx="14" fill="#f8fafc" stroke="${INK}" stroke-width="2"/>`;
    g += `<rect x="58" y="84" width="44" height="20" rx="6" fill="#86efac" stroke="#166534" stroke-width="1.4"/>`;
    g += `<rect x="174" y="79" width="12" height="28" fill="#64748b" stroke="${INK}"/>`;
    g += `<path d="M84 116Q74 136 84 154Q94 136 84 116Z" fill="#fde047" stroke="#b45309" stroke-width="1.4"/>` + T(84, 172, 'Bunsen heat', { size: 9.8, w: 700 });
    // Delivery tube into limewater test tube
    g += `<path d="M186 93H316V158" fill="none" stroke="${INK}" stroke-width="2.2"/>`;
    g += `<path d="M294 84V174A22 22 0 0 0 338 174V84" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
    g += `<path d="M296 124V172A20 20 0 0 0 336 172V124Z" fill="#e2e8f0" opacity=".85"/>`;
    [152, 140, 128].forEach(by => { g += `<circle cx="316" cy="${by}" r="2.8" fill="#fff" stroke="${INK}"/>`; });
    // Labels
    g += T(106, 56, 'Green CuCO₃(s) → Black Solid X', { size: 10.5, w: 700, fill: '#166534' });
    g += T(392, 138, 'Limewater', { size: 10.5, w: 700 }) + T(392, 152, '(turns milky', { size: 9.5, fill: '#444' }) + T(392, 165, 'with Gas Y)', { size: 9.5, fill: '#444' });
    g += T(W / 2, 212, 'Thermal decomposition breaks one compound down using heat alone', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Balanced equation and mass change in thermal decomposition', spec: 'C2.12', kind: 'diagram', svg,
      q: 'Why does the mass of solid inside the heated tube DECREASE during this thermal decomposition?',
      o: [
        'Carbon dioxide gas (Gas Y) escapes into the delivery tube, leaving only solid copper(II) oxide behind',
        'Copper atoms are destroyed by the Bunsen flame so total mass is not conserved in the reaction',
        'Oxygen gas from the air dissolves the solid green powder into colourless liquid water',
        'Copper(II) carbonate turns into lighter solid carbon while limewater absorbs all copper ions'
      ],
      x: 'CuCO₃(s) → CuO(s) + CO₂(g). Total mass is conserved, but the gaseous CO₂ escapes from the boiling tube so the remaining black solid CuO has a lower mass than the starting CuCO₃.' };
    return { title: 'Products of thermal decomposition of copper(II) carbonate', spec: 'C2.12', kind: 'diagram', svg,
      q: 'What are Black Solid X and Gas Y formed when green copper(II) carbonate is heated strongly?',
      o: [
        'Solid X is copper(II) oxide (CuO) and Gas Y is carbon dioxide (CO₂)',
        'Solid X is pure copper metal (Cu) and Gas Y is oxygen (O₂)',
        'Solid X is carbon (C) and Gas Y is hydrogen (H₂)',
        'Solid X is copper(II) hydroxide and Gas Y is sulfur dioxide (SO₂)'
      ],
      x: 'Heating green copper(II) carbonate thermally decomposes it into black copper(II) oxide (CuO) and carbon dioxide gas (CO₂), which turns colourless limewater milky/cloudy.' };
  };

  /* ---------- acid-alkali titration apparatus (C2e: C2.32 — DA only) ---------- */
  M.titration = r => {
    const W = 480, H = 228;
    const v1 = r.pick([0.50, 1.20, 2.00]), titre = r.pick([22.40, 23.60, 24.15]);
    const v2 = +(v1 + titre).toFixed(2);
    let g = T(W / 2, 18, 'Acid–alkali titration apparatus (burette + conical flask)', { size: 12, w: 700 });
    // Burette (left)
    g += `<rect x="132" y="34" width="14" height="82" fill="#dbeafe" stroke="${INK}" stroke-width="1.8"/>`;
    g += `<line x1="139" y1="116" x2="139" y2="134" stroke="${INK}" stroke-width="2"/>`;
    g += `<rect x="128" y="114" width="22" height="6" rx="2" fill="#64748b" stroke="${INK}"/>`; // tap
    // Conical flask below burette on white tile
    g += `<path d="M128 138H150L174 188H104Z" fill="#fce7f3" stroke="${INK}" stroke-width="2"/>`;
    g += `<rect x="92" y="190" width="94" height="8" rx="2" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`;
    // Labels
    g += `<line x1="132" y1="68" x2="96" y2="68" stroke="#555" stroke-dasharray="3 2"/>` + T(92, 66, 'Burette', { size: 10.5, w: 700, a: 'end' }) + T(92, 79, '(dilute acid)', { size: 9, a: 'end', fill: '#444' });
    g += `<line x1="168" y1="168" x2="206" y2="168" stroke="#555" stroke-dasharray="3 2"/>` + T(210, 166, 'Conical flask', { size: 10, w: 700, a: 'start' }) + T(210, 179, '25.0 cm³ alkali + indicator', { size: 9, a: 'start', fill: '#444' });
    g += T(139, 212, 'White tile', { size: 9.5, w: 600, fill: '#444' });
    // Burette readings box (right)
    g += `<rect x="306" y="46" width="160" height="110" rx="8" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`;
    g += T(386, 66, 'Burette readings', { size: 11, w: 700 });
    g += `<line x1="306" y1="76" x2="466" y2="76" stroke="#cbd5e1"/>`;
    g += T(316, 102, 'Start reading', { size: 10, a: 'start', fill: '#333' }) + T(456, 102, `${v1.toFixed(2)} cm³`, { size: 10.5, w: 700, a: 'end' });
    g += `<line x1="314" y1="112" x2="458" y2="112" stroke="#e2e8f0"/>`;
    g += T(316, 134, 'End reading', { size: 10, a: 'start', fill: '#333' }) + T(456, 134, `${v2.toFixed(2)} cm³`, { size: 10.5, w: 700, a: 'end' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Calculating titre and titration accuracy technique', spec: 'C2.32', kind: 'diagram', svg,
      q: 'What is the titre (volume of acid added), and why is a single indicator like phenolphthalein used instead of universal indicator?',
      o: [
        `${titre.toFixed(2)} cm³; phenolphthalein gives a sharp single colour change at the end-point, not gradual shades`,
        `${v2.toFixed(2)} cm³; universal indicator cannot change colour in any aqueous sodium hydroxide solution`,
        `${(v2 + v1).toFixed(2)} cm³; phenolphthalein neutralises the alkali twice as fast as universal indicator`,
        `${titre.toFixed(2)} cm³; universal indicator boils away when swirled over a white ceramic tile`
      ],
      x: `Titre = end − start = ${v2.toFixed(2)} − ${v1.toFixed(2)} = ${titre.toFixed(2)} cm³. Universal indicator changes gradually through many shades so the exact end-point is hard to spot, whereas phenolphthalein or methyl orange gives a sharp colour change.` };
    return { title: 'Purpose of the white tile and swirling in a titration', spec: 'C2.32', kind: 'diagram', svg,
      q: 'Why is the conical flask placed on a white tile and swirled continuously as acid is added dropwise near the end-point?',
      o: [
        'To see the exact indicator colour change clearly and mix the acid and alkali thoroughly',
        'To heat the alkali from underneath so neutralisation happens without needing any indicator',
        'To prevent acid evaporating out of the burette while measuring volume with a beaker',
        'To make the indicator turn gradually through every colour of the rainbow before neutralising'
      ],
      x: 'A white tile provides clear contrast to spot the sharp colour change at the end-point, and swirling ensures complete mixing so the first permanent colour change marks exact neutralisation.' };
  };

  /* ---------- exothermic vs endothermic bond energy balance (C3a: C3.1) ---------- */
  M.bonden = r => {
    const W = 480, H = 228;
    const isExo = !r.hard;
    const brk = isExo ? 436 : 520, mk = isExo ? 610 : 390;
    const diff = Math.abs(brk - mk);
    let g = T(W / 2, 18, `Energy absorbed breaking bonds vs released making bonds (${isExo ? 'Reaction P' : 'Reaction Q'})`, { size: 11.4, w: 700 });
    const bh = +(brk / 8.5).toFixed(1), mh = +(mk / 8.5).toFixed(1);
    g += `<rect x="28" y="40" width="196" height="146" rx="8" fill="#fef3c7" stroke="${INK}" stroke-width="1.6"/>`;
    g += T(126, 62, 'Bond breaking (IN)', { size: 11.5, w: 700, fill: '#b45309' });
    g += `<rect x="86" y="${(160 - bh).toFixed(1)}" width="80" height="${bh}" fill="#f59e0b" stroke="${INK}" stroke-width="1.5"/>`;
    g += T(126, 177, `${brk} kJ (endothermic)`, { size: 10, w: 700 });
    g += `<rect x="256" y="40" width="196" height="146" rx="8" fill="#dbeafe" stroke="${INK}" stroke-width="1.6"/>`;
    g += T(354, 62, 'Bond making (OUT)', { size: 11.5, w: 700, fill: '#1d4ed8' });
    g += `<rect x="314" y="${(160 - mh).toFixed(1)}" width="80" height="${mh}" fill="#3b82f6" stroke="${INK}" stroke-width="1.5"/>`;
    g += T(354, 177, `${mk} kJ (exothermic)`, { size: 10, w: 700 });
    g += T(W / 2, 210, 'Overall ΔH = energy absorbed breaking bonds − energy released making bonds', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (!isExo) return { title: 'Endothermic reaction in terms of bond breaking and making', spec: 'C3.1', kind: 'diagram', svg,
      q: 'Is Reaction Q exothermic or endothermic, and what happens to the temperature of the surroundings?',
      o: [
        `Endothermic (ΔH = +${diff} kJ); temperature of surroundings falls because more energy is absorbed breaking bonds than released making them`,
        `Exothermic (ΔH = −${diff} kJ); temperature of surroundings rises because bond breaking always releases heat`,
        `Endothermic (ΔH = −${diff} kJ); temperature rises because making new bonds absorbs heat from the thermometer`,
        `Exothermic (ΔH = +${diff} kJ); temperature stays constant because breaking and making cancel completely`
      ],
      x: `Bond breaking absorbs ${brk} kJ while bond making releases only ${mk} kJ: ΔH = ${brk} − ${mk} = +${diff} kJ (endothermic), so thermal energy is taken in from the surroundings and temperature drops.` };
    return { title: 'Exothermic reaction in terms of bond breaking and making', spec: 'C3.1', kind: 'diagram', svg,
      q: 'Is Reaction P exothermic or endothermic, and why?',
      o: [
        `Exothermic (ΔH = −${diff} kJ); more energy is released making product bonds (${mk} kJ) than absorbed breaking reactant bonds (${brk} kJ)`,
        `Endothermic (ΔH = +${diff} kJ); bond breaking always releases energy while bond making absorbs energy`,
        `Exothermic (ΔH = +${diff} kJ); no bonds are broken in an exothermic reaction, only new ones are made`,
        `Endothermic (ΔH = −${diff} kJ); products store more thermal energy than reactants so the flask freezes`
      ],
      x: `Bond breaking absorbs ${brk} kJ (endothermic) and bond making releases ${mk} kJ (exothermic): ΔH = ${brk} − ${mk} = −${diff} kJ (exothermic), releasing net heat to the surroundings.` };
  };

  /* ---------- alkane UV substitution with bromine (C4c: C4.22) ---------- */
  M.alkaneuv = r => {
    const W = 480, H = 228;
    let g = T(W / 2, 18, 'Testing methane (alkane) + bromine water in darkness vs UV light', { size: 11.8, w: 700 });
    g += `<rect x="20" y="38" width="208" height="148" rx="8" fill="#f1f5f9" stroke="${INK}" stroke-width="1.6"/>`;
    g += T(124, 58, 'Tube A: Kept in darkness', { size: 11, w: 700 });
    g += `<rect x="96" y="76" width="56" height="68" rx="12" fill="#fb923c" stroke="${INK}" stroke-width="1.8"/>`;
    g += T(124, 114, 'Stays', { size: 10, w: 700 }) + T(124, 127, 'orange', { size: 10, w: 700 });
    g += T(124, 168, 'No reaction (saturated C–H)', { size: 9.5, fill: '#444' });
    g += `<rect x="252" y="38" width="208" height="148" rx="8" fill="#fefce8" stroke="${INK}" stroke-width="1.6"/>`;
    g += T(356, 58, 'Tube B: Exposed to UV light', { size: 11, w: 700 });
    g += `<rect x="328" y="76" width="56" height="68" rx="12" fill="#f8fafc" stroke="${INK}" stroke-width="1.8"/>`;
    g += T(356, 114, 'Turns', { size: 10, w: 700 }) + T(356, 127, 'colourless', { size: 10, w: 700, fill: '#166534' });
    g += T(356, 168, 'CH₄ + Br₂ → CH₃Br + HBr', { size: 9.8, w: 700, fill: '#166534' });
    g += T(W / 2, 210, 'Alkanes react with halogens ONLY by substitution in ultraviolet (UV) radiation', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Distinguishing alkane substitution from alkene addition', spec: 'C4.22', kind: 'diagram', svg,
      q: 'Why is the reaction in Tube B classified as a SUBSTITUTION reaction rather than an addition reaction?',
      o: [
        'One hydrogen atom in CH₄ is replaced by a bromine atom, forming TWO products (CH₃Br + HBr)',
        'The C=C double bond in methane opens up so both bromine atoms join to make one single product',
        'UV light splits methane completely into solid black carbon and gaseous hydrogen bromide only',
        'Bromine acts only as a catalyst in Tube B and remains chemically unchanged at the end'
      ],
      x: 'Alkanes are saturated (single bonds only): in UV light, a bromine atom substitutes (replaces) one H atom, producing bromomethane (CH₃Br) plus hydrogen bromide (HBr) — two products, unlike alkene addition which forms one product.' };
    return { title: 'Condition needed for alkane + bromine reaction', spec: 'C4.22', kind: 'diagram', svg,
      q: 'What condition is required for methane to react with bromine in Tube B, and what products form?',
      o: [
        'Ultraviolet (UV) radiation; forms bromomethane (CH₃Br) and hydrogen bromide (HBr)',
        'Room temperature in complete darkness; forms dibromomethane as the only product',
        'A nickel catalyst at 60 °C; forms poly(methane) and colourless water vapour',
        'Strong heating at 700 °C without light; forms ethene and solid carbon'
      ],
      x: 'Alkanes react with bromine only in the presence of ultraviolet (UV) radiation via substitution: CH₄ + Br₂ → CH₃Br + HBr.' };
  };

  /* ---------- alternating current (a.c.) vs direct current (d.c.) (P2b: P2.6) ---------- */
  M.acdc = r => {
    const W = 480, H = 228;
    let g = T(W / 2, 18, 'Comparing voltage–time graphs for Supply P and Supply Q', { size: 12, w: 700 });
    // Left box: AC sine wave
    g += `<rect x="18" y="36" width="212" height="154" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="1.6"/>`;
    g += T(124, 54, 'Supply P (UK mains)', { size: 11, w: 700 });
    g += `<line x1="34" y1="114" x2="214" y2="114" stroke="#64748b" stroke-width="1.3" stroke-dasharray="5,4"/>`;
    g += `<line x1="34" y1="68" x2="34" y2="160" stroke="${INK}" stroke-width="1.5"/>` + T(26, 78, '+', { size: 11, w: 700 }) + T(26, 154, '−', { size: 11, w: 700 });
    let acD = 'M34 114';
    for (let x = 34; x <= 214; x += 3) { const y = 114 - 32 * Math.sin((x - 34) * 4 * Math.PI / 180); acD += `L${x} ${y.toFixed(1)}`; }
    g += `<path d="${acD}" fill="none" stroke="#c8001e" stroke-width="2.5"/>`;
    g += T(124, 178, '230 V · 50 Hz (reverses direction)', { size: 9.5, w: 600, fill: '#991b1b' });
    // Right box: DC flat line
    g += `<rect x="250" y="36" width="212" height="154" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="1.6"/>`;
    g += T(356, 54, 'Supply Q (battery / cell)', { size: 11, w: 700 });
    g += `<line x1="266" y1="114" x2="446" y2="114" stroke="#64748b" stroke-width="1.3" stroke-dasharray="5,4"/>`;
    g += `<line x1="266" y1="68" x2="266" y2="160" stroke="${INK}" stroke-width="1.5"/>` + T(258, 78, '+', { size: 11, w: 700 }) + T(258, 154, '−', { size: 11, w: 700 });
    g += `<line x1="266" y1="84" x2="446" y2="84" stroke="#1d4ed8" stroke-width="2.8"/>`;
    g += T(356, 178, 'Constant voltage (one direction)', { size: 9.5, w: 600, fill: '#1d4ed8' });
    g += T(W / 2, 212, 'Horizontal dashed line = 0 V · Vertical axis = voltage · Horizontal axis = time', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Frequency and meaning of UK 50 Hz a.c. mains', spec: 'P2.6', kind: 'graph', svg,
      q: 'Supply P is UK mains alternating current (50 Hz). What does 50 Hz mean for the current in a mains wire?',
      o: [
        'The current completes 50 full back-and-forth cycles every second (period = 0.02 s)',
        'The current flows in one steady direction at a speed of 50 metres per second',
        'Exactly 50 electrons pass through the live pin every hour before stopping at 0 V',
        'The voltage stays fixed at +50 V and never becomes negative at any time'
      ],
      x: 'Alternating current (a.c.) continually reverses direction; a frequency of 50 Hz means 50 complete cycles per second (T = 1/f = 1/50 = 0.02 s).' };
    return { title: 'Difference between alternating current (a.c.) and direct current (d.c.)', spec: 'P2.6', kind: 'graph', svg,
      q: 'How does the current from Supply P (a.c. mains) differ from Supply Q (d.c. cell)?',
      o: [
        'Supply P continually reverses direction back and forth, whereas Supply Q flows in one direction only',
        'Supply P flows in one steady direction, whereas Supply Q reverses direction 50 times each second',
        'Supply P carries zero voltage while Supply Q alternates between positive and negative peaks',
        'Supply P uses only a neutral wire whereas Supply Q requires an earth wire to complete a circuit'
      ],
      x: 'Mains electricity (Supply P) is alternating current (a.c.), which continuously changes direction; cells and batteries (Supply Q) supply direct current (d.c.), flowing in one direction only.' };
  };

  /* ---------- swinging pendulum: GPE <-> KE conservation (P4c: P4.15) ---------- */
  M.pendulum = r => {
    const W = 480, H = 228;
    const gpeMax = r.pick([20, 40, 60, 80]);
    let g = T(W / 2, 18, `Swinging pendulum bob (total initial GPE at A = ${gpeMax} J)`, { size: 11.8, w: 700 });
    // Pivot + strings + bobs at A (left high), B (centre low), C (right high)
    g += `<line x1="90" y1="36" x2="270" y2="36" stroke="${INK}" stroke-width="3"/>`;
    g += `<line x1="180" y1="36" x2="96" y2="112" stroke="#64748b" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    g += `<line x1="180" y1="36" x2="180" y2="152" stroke="${INK}" stroke-width="2"/>`;
    g += `<line x1="180" y1="36" x2="264" y2="112" stroke="#64748b" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    g += `<circle cx="96" cy="112" r="11" fill="#fef3c7" stroke="${INK}" stroke-width="1.8"/>` + T(96, 116, 'A', { size: 11, w: 700 });
    g += `<circle cx="180" cy="152" r="11" fill="#dbeafe" stroke="${INK}" stroke-width="2"/>` + T(180, 156, 'B', { size: 11, w: 700 });
    g += `<circle cx="264" cy="112" r="11" fill="#fef3c7" stroke="${INK}" stroke-width="1.8"/>` + T(264, 116, 'C', { size: 11, w: 700 });
    g += T(96, 138, 'Released', { size: 9, fill: '#444' }) + T(180, 178, 'Lowest (fastest)', { size: 9.5, w: 700, fill: '#1d4ed8' }) + T(264, 138, 'Highest right', { size: 9, fill: '#444' });
    // Energy bar summary on right
    g += `<rect x="308" y="46" width="156" height="136" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="1.5"/>`;
    g += T(386, 66, 'Ideal (no friction)', { size: 10.5, w: 700 });
    g += `<line x1="320" y1="74" x2="452" y2="74" stroke="#cbd5e1"/>`;
    g += T(320, 96, `At A: GPE = ${gpeMax} J`, { size: 9.8, a: 'start', w: 600 }) + T(320, 110, 'KE = 0 J', { size: 9.5, a: 'start', fill: '#444' });
    g += T(320, 136, 'At B: GPE = 0 J', { size: 9.8, a: 'start', w: 600 }) + T(320, 150, `KE = ${gpeMax} J`, { size: 9.8, a: 'start', w: 700, fill: '#1d4ed8' });
    g += T(320, 172, `At C: GPE = ${gpeMax} J`, { size: 9.5, a: 'start', fill: '#333' });
    g += T(W / 2, 212, 'Conservation of energy: energy cannot be created or destroyed', { size: 9.8, fill: '#444' });
    const svg = wrap(W, H, g);
    if (r.hard) return { title: 'Why a real pendulum gradually loses height', spec: 'P4.15', kind: 'diagram', svg,
      q: 'In real air (with air resistance and pivot friction), why does the bob reach a slightly LOWER height at C than at A?',
      o: [
        'Some mechanical energy is transferred to the thermal store of the surroundings by work done against air resistance and friction',
        'Energy is destroyed permanently each time the bob passes through the lowest point B',
        'Gravity pulls harder on the right side C than on the left side A so weight increases',
        'Kinetic energy at B turns into electrical energy inside the string rather than GPE'
      ],
      x: 'Total energy is still conserved, but work done against air resistance and pivot friction dissipates energy into the thermal store of the air and pivot, leaving less GPE at C.' };
    return { title: 'GPE and KE energy transfer in a swinging pendulum', spec: 'P4.15', kind: 'diagram', svg,
      q: `Ignoring air resistance, what is the bob’s kinetic energy halfway down from A to B (when GPE has fallen to ${gpeMax / 2} J)?`,
      o: [
        `${gpeMax / 2} J (because GPE + KE stays constant at ${gpeMax} J)`,
        `${gpeMax} J (because KE equals the full starting GPE everywhere)`,
        '0 J (because kinetic energy only appears at the very bottom B)',
        `${gpeMax * 2} J (because GPE and KE double each time the bob falls)`
      ],
      x: `By conservation of energy, total mechanical energy stays ${gpeMax} J: when GPE = ${gpeMax / 2} J, KE = ${gpeMax} − ${gpeMax / 2} = ${gpeMax / 2} J.` };
  };

  const MAKERS = [
    ['vt', 'P1.8'], ['dt', 'P1.3'], ['forces', 'P1.15'], ['stopping', 'P1.19'], ['termvel', 'P1.21'], ['fe', 'P1.23'], ['scales', 'P5.4'], ['density', 'P5.3'], ['mainsplug', 'P2.2'], ['acdc', 'P2.6'], ['circuit', 'P2.19'], ['iv', 'P2.9'],
    ['wave', 'P3.3'], ['longwave', 'P3.23'], ['doppler', 'P3.8'], ['emspec', 'P3.11'], ['emhazard', 'P3.10'], ['reflect', 'P3.15'], ['ray', 'P3.16'], ['tir', 'P3.21'], ['fibreprism', 'P3.20'], ['sankey', 'P4.4'], ['convect', 'P4.7'], ['thermal', 'P4.8'], ['gpeke', 'P4.12'], ['pendulum', 'P4.15'], ['pressure', 'P5.7'], ['gaslaw', 'P5.20'],
    ['magnet', 'P6.4'], ['indmag', 'P6.5'], ['wirefield', 'P6.8'], ['motor', 'P6.13'], ['generator', 'P6.15'], ['dynamo', 'P6.16'], ['penetration', 'P7.5'], ['half', 'P7.13'], ['fission', 'P7.18'], ['fusion', 'P7.24'], ['orbit', 'P8.5'], ['starlife', 'P8.9'],
    ['particles', 'C1.1'], ['cool', 'C1.1'], ['diffusion', 'C1.3'], ['separation', 'C1.10'], ['chrom', 'C1.12'], ['nucleus', 'C1.16'], ['isotopes', 'C1.16'], ['atom', 'C1.22'], ['grptrend', 'C1.23'], ['crucible', 'C1.36'], ['ionic', 'C1.40'], ['bondtype', 'C1.42'], ['covalent', 'C1.46'], ['allotropes', 'C1.50'],
    ['alkali', 'C2.1'], ['halogens', 'C2.5'], ['carbonate', 'C2.12'], ['airO2', 'C2.14'], ['displace', 'C2.16'], ['rusting', 'C2.18'], ['ph', 'C2.29'], ['indicators', 'C2.32'], ['titration', 'C2.32'], ['solubility', 'C2.34'], ['saltprep', 'C2.39'], ['iontest', 'C2.47'], ['calorim', 'C3.3'], ['bonden', 'C3.1'], ['profile', 'C3.1'], ['rate', 'C3.10'], ['collisions', 'C3.11'], ['table', 'C3.15'], ['reversible', 'C3.17'], ['isomers', 'C4.3'], ['fraccol', 'C4.8'], ['cracking', 'C4.17'], ['displayed', 'C4.21'], ['alkaneuv', 'C4.22'], ['polymer', 'C4.46'],
    ['mrsgren', 'B1.1'], ['kingdoms', 'B1.2'], ['orglevel', 'B2.1'], ['speccell', 'B2.1'], ['cell', 'B2.2'], ['foodtest', 'B2.9'], ['enzyme', 'B2.11'], ['enzymeph', 'B2.13'], ['visking', 'B2.17'], ['osmosis', 'B2.17'], ['photo', 'B2.20'], ['leaf', 'B2.21'], ['starchleaf', 'B2.23'], ['gut', 'B2.27'], ['villus', 'B2.32'], ['respiration', 'B2.39'], ['thorax', 'B2.46'], ['alveolus', 'B2.48'], ['xylem', 'B2.54'], ['bloodcells', 'B2.61'], ['heart', 'B2.65'], ['vessels', 'B2.68'], ['excrete', 'B2.70'], ['tropism', 'B2.85'], ['synapse', 'B2.89'], ['hormone', 'B2.94'], ['reflex', 'B2.90'], ['eye', 'B2.91'],
    ['flower', 'B3.3'], ['germinate', 'B3.5'], ['menstrual', 'B3.9'], ['dnagene', 'B3.14'], ['punnett', 'B3.23'], ['pedigree', 'B3.24'], ['celldiv', 'B3.28'], ['natsel', 'B3.38'], ['quadrat', 'B4.2'], ['abiotic', 'B4.5'], ['foodweb', 'B4.6'], ['pyramid', 'B4.9'], ['carbon', 'B4.10'], ['cflux', 'B4.10'], ['eutroph', 'B4.17'], ['fermenter', 'B5.8'], ['selbreed', 'B5.10'], ['gmod', 'B5.12'], ['bars', '—']];
  /* DG.make(name, hard, seed): seed (a whole number) picks the drawing and the question; leave it out for a random one. The result carries its seed. */
  const newSeed = () => 1 + Math.floor(Math.random() * 2147483646);
  function make(name, hard, seed) { seed = seed || newSeed(); const r = rnd(seed); r.hard = !!hard; const q = M[name](r); q.o = q.o.slice(0, 4); q.seed = seed; q.maker = name; q.hard = !!hard; return q; }
  return { make, MAKERS, M, newSeed };
})();
