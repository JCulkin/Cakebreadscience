/* Randomised calculation questions. Each generator is ONE question in the bank (one stable id, e.g. 'P3.5-g1'),
   but makes fresh numbers every time it is shown, so the answer can't be memorised.
   G(id, fn, hard?)  fn(r) returns { q, o: [correct, wrong, wrong, wrong], x }. r = random helpers. Needs questions.js. */
function G(id, fn, hard) { const q = { id, s: id.split('-')[0], gen: fn, hard: !!hard }; QUESTIONS.push(typeof setLevel === 'function' ? setLevel(q) : q); }   // level 2, or 3 if hard

const R = {
  int: (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
  pick: a => a[Math.floor(Math.random() * a.length)],
  // tidy number for display: up to 3 significant figures, no trailing zeros
  n(v) { if (!isFinite(v)) return '—'; const a = Math.abs(v); if (a !== 0 && (a >= 1e6 || a < 1e-3)) return R.sci(v); const [i, d] = String(+v.toPrecision(3)).split('.'); return i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (d ? '.' + d : ''); },
  sci(v) { const e = Math.floor(Math.log10(Math.abs(v))); const m = +(v / 10 ** e).toPrecision(3); const sup = String(e).replace(/-/g, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); return `${m} × 10${sup}`; },
  // make 4 distinct options from the correct value and candidate wrong values (all numbers, with a unit)
  opts(correct, wrongs, unit) {
    const f = v => R.n(v) + (unit ? ' ' + unit : '');
    const out = [f(correct)];
    for (const w of wrongs) { const s = f(w); if (!out.includes(s) && isFinite(w) && w > 0) out.push(s); if (out.length === 4) break; }
    let k = 2, tries = 0; while (out.length < 4 && tries++ < 20) { const v = correct === 0 ? tries : correct * k; const s = f(v); if (!out.includes(s)) out.push(s); k = k === 2 ? 0.5 : k * 3; }
    return out;
  }
};

/* ---------- Physics ---------- */
G('P3.5-g1', r => {
  const f = r.pick([2, 4, 5, 10, 20, 25, 50, 100, 200, 250, 400, 500]), l = r.pick([0.2, 0.5, 1.5, 2, 3, 4, 0.25, 0.8, 1.2]);
  const v = f * l, ask = r.int(0, 2);
  if (ask === 0) return { q: `A wave has a frequency of ${R.n(f)} Hz and a wavelength of ${R.n(l)} m. What is its speed?`, o: R.opts(v, [f / l, l / f, f + l], 'm/s'), x: `v = f × λ = ${R.n(f)} × ${R.n(l)} = <b>${R.n(v)} m/s</b>.` };
  if (ask === 1) return { q: `A wave travels at ${R.n(v)} m/s with a wavelength of ${R.n(l)} m. What is its frequency?`, o: R.opts(f, [v * l, l / v, v - l], 'Hz'), x: `f = v ÷ λ = ${R.n(v)} ÷ ${R.n(l)} = <b>${R.n(f)} Hz</b>.` };
  return { q: `A wave travels at ${R.n(v)} m/s with a frequency of ${R.n(f)} Hz. What is its wavelength?`, o: R.opts(l, [v * f, f / v, v - f], 'm'), x: `λ = v ÷ f = ${R.n(v)} ÷ ${R.n(f)} = <b>${R.n(l)} m</b>.` };
});
G('P3.6-g1', r => {
  const T = r.pick([0.01, 0.02, 0.04, 0.05, 0.1, 0.2, 0.25, 0.5, 2, 4, 5]), f = 1 / T;
  if (r.int(0, 1)) return { q: `A wave has a time period of ${R.n(T)} s. What is its frequency?`, o: R.opts(f, [T, T * 10, f * 10], 'Hz'), x: `f = 1 ÷ T = 1 ÷ ${R.n(T)} = <b>${R.n(f)} Hz</b>.` };
  return { q: `A wave has a frequency of ${R.n(f)} Hz. What is its time period?`, o: R.opts(T, [f, T * 10, T / 10], 's'), x: `T = 1 ÷ f = 1 ÷ ${R.n(f)} = <b>${R.n(T)} s</b>.` };
});
G('P3.7-g1', r => {
  const c = 3e8, pairs = [['radio', [1500, 300, 100, 3, 10]], ['microwave', [0.03, 0.1, 0.12, 0.01]], ['infrared', [1e-5, 3e-6]], ['visible light', [6e-7, 5e-7, 4e-7]]];
  const [kind, ls] = r.pick(pairs), l = r.pick(ls), f = c / l;
  return { q: `A ${kind} wave has a wavelength of ${R.n(l)} m. Electromagnetic waves travel at 3 × 10⁸ m/s. What is its frequency?`, o: R.opts(f, [c * l, l / c, f / 10], 'Hz'), x: `f = v ÷ λ = 3 × 10⁸ ÷ ${R.n(l)} = <b>${R.n(f)} Hz</b>.` };
}, true);
G('P3.18-g1', r => {
  const deg = Math.PI / 180;
  for (;;) {
    const i = r.pick([30, 35, 40, 45, 50, 55, 60, 65, 70]), n = r.pick([1.33, 1.4, 1.5, 1.6]);
    const rr = Math.round(Math.asin(Math.sin(i * deg) / n) / deg); if (rr < 10) continue;
    const si = Math.sin(i * deg), sr = Math.sin(rr * deg), ans = si / sr;
    return { q: `A ray enters a block with an angle of incidence of ${i}° and an angle of refraction of ${rr}°. What is the refractive index? (sin ${i}° = ${si.toFixed(3)}, sin ${rr}° = ${sr.toFixed(3)})`,
      o: [ans.toFixed(2), (sr / si).toFixed(2), (i / rr).toFixed(2) === ans.toFixed(2) ? (ans + 0.2).toFixed(2) : (i / rr).toFixed(2), (si * sr).toFixed(2)].filter((v, k, a) => a.indexOf(v) === k).concat([(ans + 0.3).toFixed(2), (ans - 0.25).toFixed(2)]).slice(0, 4),
      x: `n = sin i ÷ sin r = ${si.toFixed(3)} ÷ ${sr.toFixed(3)} = <b>${ans.toFixed(2)}</b>.` };
  }
}, true);
G('P3.22-g1', r => {
  const n = r.pick([1.3, 1.33, 1.4, 1.45, 1.5, 1.6, 1.7, 2.0, 2.4]), s = 1 / n, c = Math.asin(s) * 180 / Math.PI;
  return { q: `A material has a refractive index of ${n}. What is its critical angle? (sin⁻¹ ${s.toFixed(3)} = ${c.toFixed(1)}°)`,
    o: [c, 90 - c, c * 1.5, c / 2, c + 10, c - 8].map(v => `${v.toFixed(1)}°`).filter((v, k, a) => a.indexOf(v) === k).slice(0, 4),
    x: `sin c = 1 ÷ n = 1 ÷ ${n} = ${s.toFixed(3)}, so c = <b>${c.toFixed(1)}°</b>.` };
}, true);
G('P7.2-g1', r => {
  const iso = [['C', 6, 12], ['C', 6, 14], ['N', 7, 14], ['O', 8, 16], ['Na', 11, 23], ['Co', 27, 60], ['Sr', 38, 90], ['I', 53, 131], ['Cs', 55, 137], ['Ra', 88, 226], ['U', 92, 235], ['U', 92, 238], ['Pu', 94, 239], ['Am', 95, 241], ['K', 19, 40], ['H', 1, 3]];
  const [el, z, a] = r.pick(iso), nn = a - z;
  const ask = r.int(0, 1), nuc = `<span class="nuc"><sup>${a}</sup><sub>${z}</sub>${el}</span>`;
  const opt = (p, q) => `${p} protons, ${q} neutrons`;
  return { q: `How many protons and neutrons are in a nucleus of ${nuc}?`,
    o: [opt(z, nn), opt(nn, z), opt(z, a), opt(a, z)].filter((v, k, x) => x.indexOf(v) === k).concat([opt(z, nn + 1), opt(z + 1, nn)]).slice(0, 4),
    x: `The bottom number (${z}) is the proton number. Neutrons = ${a} − ${z} = <b>${nn}</b>.` };
});
G('P7.13-g1', r => {
  const h = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 20, 30]), unit = r.pick(['hours', 'days', 'minutes', 'years']), k = r.int(2, 4), a0 = r.pick([160, 320, 400, 640, 800, 1200, 1600, 2000, 4800]);
  const a = a0 / 2 ** k;
  if (r.int(0, 1)) return { q: `A source has an activity of ${a0} Bq and a half-life of ${h} ${unit}. What is its activity after ${h * k} ${unit}?`, o: R.opts(a, [a0 / k, a * 2, a0 / (2 * k * h)], 'Bq'), x: `${h * k} ${unit} = ${k} half-lives: ${[...Array(k + 1)].map((_, i) => a0 / 2 ** i).join(' → ')} Bq. Answer: <b>${R.n(a)} Bq</b>.` };
  return { q: `The activity of a source falls from ${a0} Bq to ${R.n(a)} Bq in ${h * k} ${unit}. What is its half-life?`, o: R.opts(h, [h * k / 2, h * k, h * 2], unit), x: `${[...Array(k + 1)].map((_, i) => a0 / 2 ** i).join(' → ')} is ${k} half-lives. ${h * k} ÷ ${k} = <b>${h} ${unit}</b>.` };
});

/* ---------- Chemistry ---------- */
const EL20 = [['hydrogen', 'H', 1, 1, 1], ['helium', 'He', 2, 0, 1], ['lithium', 'Li', 3, 1, 2], ['beryllium', 'Be', 4, 2, 2], ['boron', 'B', 5, 3, 2], ['carbon', 'C', 6, 4, 2], ['nitrogen', 'N', 7, 5, 2], ['oxygen', 'O', 8, 6, 2], ['fluorine', 'F', 9, 7, 2], ['neon', 'Ne', 10, 0, 2],
  ['sodium', 'Na', 11, 1, 3], ['magnesium', 'Mg', 12, 2, 3], ['aluminium', 'Al', 13, 3, 3], ['silicon', 'Si', 14, 4, 3], ['phosphorus', 'P', 15, 5, 3], ['sulfur', 'S', 16, 6, 3], ['chlorine', 'Cl', 17, 7, 3], ['argon', 'Ar', 18, 0, 3], ['potassium', 'K', 19, 1, 4], ['calcium', 'Ca', 20, 2, 4]];
const cfg = z => { const s = []; let left = z; for (const cap of [2, 8, 8, 2]) { if (left <= 0) break; s.push(Math.min(cap, left)); left -= cap; } return s.join('.'); };
G('C1.19-g1', r => {
  const e = r.pick(EL20.slice(2)), [name, , z, g, p] = e, right = cfg(z);
  const wrong = [cfg(z + 1), cfg(z - 1), right.split('.').reverse().join('.'), `${right}.1`, cfg(z + 8 <= 20 ? z + 8 : z - 8)].filter(w => w !== right);
  return { q: `${name[0].toUpperCase() + name.slice(1)} is in ${g ? 'Group ' + g : 'Group 0'}, Period ${p}. What is its electronic configuration?`, o: [right, ...[...new Set(wrong)].slice(0, 3)], x: `Period ${p} → ${p} occupied shells. ${g ? `Group ${g} → ${g} outer electrons.` : 'Group 0 → full outer shell.'} So <b>${right}</b> (${z} electrons).` };
});
G('C1.22-g1', r => {
  const e = r.pick(EL20.slice(2)), [, , z, g, p] = e, c = cfg(z);
  const lab = (gg, pp) => `Group ${gg}, Period ${pp}`;
  const right = lab(g, p);
  const wrong = [lab(p, g || 8), lab(g, p + 1), lab(g ? g + 1 : 1, p), lab(g, p - 1 || 2)].filter(w => w !== right);
  return { q: `An element has the electronic configuration ${c}. Where is it in the Periodic Table?`, o: [right, ...[...new Set(wrong)].slice(0, 3)], x: `${p} occupied shells → Period ${p}. ${g ? g + ' outer electron' + (g > 1 ? 's' : '') + ' → Group ' + g : 'Full outer shell → Group 0'}.` };
});
const CAT = [['sodium', 'Na', 1], ['potassium', 'K', 1], ['lithium', 'Li', 1], ['magnesium', 'Mg', 2], ['calcium', 'Ca', 2], ['aluminium', 'Al', 3], ['silver', 'Ag', 1], ['copper(II)', 'Cu', 2], ['iron(II)', 'Fe', 2], ['iron(III)', 'Fe', 3], ['zinc', 'Zn', 2], ['lead(II)', 'Pb', 2], ['ammonium', 'NH₄', 1, true]];
const SA_CAT = CAT.filter(c => !['Ag', 'Cu', 'Fe', 'Zn', 'Pb'].includes(c[1]));
const AN = [['chloride', 'Cl', 1], ['bromide', 'Br', 1], ['oxide', 'O', 2], ['sulfide', 'S', 2], ['nitride', 'N', 3], ['hydroxide', 'OH', 1, true], ['nitrate', 'NO₃', 1, true], ['sulfate', 'SO₄', 2, true], ['carbonate', 'CO₃', 2, true]];
const sub = n => n === 1 ? '' : String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
const gcd = (a, b) => b ? gcd(b, a % b) : a;
function formula(c, a, nc, na) { const part = (sym, n, poly) => n === 1 ? sym : (poly ? `(${sym})${sub(n)}` : sym + sub(n)); return part(c[1], nc, c[3]) + part(a[1], na, a[3]); }
G('C1.39-g1', r => {
  const cats = typeof window !== 'undefined' && window.CBSCourse && CBSCourse.sa ? SA_CAT : CAT;
  for (;;) {
    const c = r.pick(cats), a = r.pick(AN); if (c[3] && a[1] === 'N') continue;
    const l = c[2] * a[2] / gcd(c[2], a[2]), nc = l / c[2], na = l / a[2];
    if (nc === 1 && na === 1 && r.int(0, 2)) continue;   // prefer the interesting ones
    const right = formula(c, a, nc, na);
    const wrong = [formula(c, a, 1, 1), formula(c, a, na, nc), formula(c, a, a[2], c[2]), formula(c, a, nc, na + 1), formula(c, a, nc + 1, na), formula(c, a, 2, 3), formula(c, a, 3, 2)].filter(w => w !== right);
    const opts = [right, ...[...new Set(wrong)]].slice(0, 4); if (opts.length < 4) continue;
    const ch = (n, sg) => (n === 1 ? '' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[n]) + sg;
    return { q: `What is the formula of ${c[0]} ${a[0]}?`, o: opts, x: `${c[1]}${ch(c[2], '⁺')} and ${a[1]}${ch(a[2], '⁻')}: ${nc} × (+${c[2]}) = +${nc * c[2]} and ${na} × (−${a[2]}) = −${na * a[2]}. So <b>${right}</b>.` };
  }
}, true);
G('C1.17-g1', r => {
  const sets = [['chlorine', 35, 37], ['bromine', 79, 81], ['copper', 63, 65], ['boron', 10, 11], ['lithium', 6, 7], ['gallium', 69, 71], ['silver', 107, 109], ['rubidium', 85, 87]];
  const [el, m1, m2] = r.pick(sets), p1 = r.pick([20, 25, 30, 40, 60, 70, 75, 80, 90]), p2 = 100 - p1;
  const ar = (p1 * m1 + p2 * m2) / 100, f = v => v.toFixed(1);
  const opts = [f(ar), f((m1 + m2) / 2), f((p2 * m1 + p1 * m2) / 100), f(ar + 0.5), f(ar - 0.3), f(ar + 0.8)].filter((v, k, a) => a.indexOf(v) === k).slice(0, 4);
  return { q: `A sample of ${el} is ${p1}% ${el}-${m1} and ${p2}% ${el}-${m2}. What is its relative atomic mass, to 1 decimal place?`, o: opts, x: `(${p1} × ${m1} + ${p2} × ${m2}) ÷ 100 = ${p1 * m1 + p2 * m2} ÷ 100 = <b>${f(ar)}</b>.` };
}, true);

/* ---------- Chemistry 1(b), 1(e) calculations (added 7 Nov 2026) ---------- */
G('C1.12-g1', r => {
  const sol = r.pick([5, 6, 8, 10, 12]), spot = +(sol * r.pick([0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8])).toFixed(1), rf = spot / sol;
  return { q: `On a chromatogram, the solvent front moved ${sol} cm and a spot moved ${spot} cm. What is the Rf value of the spot?`, o: R.opts(rf, [sol / spot, sol - spot, rf + 0.15], ''), x: `Rf = distance moved by spot ÷ distance moved by solvent = ${spot} ÷ ${sol} = <b>${R.n(rf)}</b>.` };
});
const AR = { H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, Al: 27, S: 32, Cl: 35.5, K: 39, Ca: 40, Cu: 63.5, Zn: 65, Fe: 56 };
const CMPDS = [['water', 'H₂O', { H: 2, O: 1 }], ['carbon dioxide', 'CO₂', { C: 1, O: 2 }], ['methane', 'CH₄', { C: 1, H: 4 }], ['ammonia', 'NH₃', { N: 1, H: 3 }],
  ['sodium chloride', 'NaCl', { Na: 1, Cl: 1 }], ['magnesium oxide', 'MgO', { Mg: 1, O: 1 }], ['calcium carbonate', 'CaCO₃', { Ca: 1, C: 1, O: 3 }], ['sulfuric acid', 'H₂SO₄', { H: 2, S: 1, O: 4 }],
  ['sodium hydroxide', 'NaOH', { Na: 1, O: 1, H: 1 }], ['magnesium chloride', 'MgCl₂', { Mg: 1, Cl: 2 }], ['aluminium oxide', 'Al₂O₃', { Al: 2, O: 3 }], ['calcium hydroxide', 'Ca(OH)₂', { Ca: 1, O: 2, H: 2 }],
  ['copper(II) oxide', 'CuO', { Cu: 1, O: 1 }], ['ethane', 'C₂H₆', { C: 2, H: 6 }], ['potassium chloride', 'KCl', { K: 1, Cl: 1 }], ['zinc sulfate', 'ZnSO₄', { Zn: 1, S: 1, O: 4 }], ['iron(III) oxide', 'Fe₂O₃', { Fe: 2, O: 3 }]];
const mr = c => Object.entries(c[2]).reduce((a, [e, n]) => a + AR[e] * n, 0);
const arList = c => Object.keys(c[2]).map(e => `${e} = ${AR[e]}`).join(', ');
G('C1.26-g1', r => {
  const c = r.pick(CMPDS), m = mr(c), plain = Object.keys(c[2]).reduce((a, e) => a + AR[e], 0);
  const wrong = [plain, m + AR[Object.keys(c[2])[0]], Object.entries(c[2]).reduce((a, [e, n]) => a + AR[e] + n, 0), m - 1, m + 16];
  return { q: `What is the relative formula mass (Mr) of ${c[0]}, ${c[1]}? (${arList(c)})`, o: R.opts(m, wrong, ''), x: `${Object.entries(c[2]).map(([e, n]) => (n > 1 ? n + ' × ' : '') + AR[e]).join(' + ')} = <b>${R.n(m)}</b>.` };
});
G('C1.28-g1', r => {
  const c = r.pick(CMPDS), m = mr(c), mol = r.pick([0.1, 0.2, 0.25, 0.5, 2, 3, 4]), mass = +(mol * m).toFixed(2);
  if (r.int(0, 1)) return { q: `How many moles are in ${R.n(mass)} g of ${c[0]} (Mr = ${R.n(m)})?`, o: R.opts(mol, [mass * m, m / mass, mol * 10], 'mol'), x: `moles = mass ÷ Mr = ${R.n(mass)} ÷ ${R.n(m)} = <b>${R.n(mol)} mol</b>.` };
  return { q: `What is the mass of ${R.n(mol)} mol of ${c[0]} (Mr = ${R.n(m)})?`, o: R.opts(mass, [m / mol, mol / m, m], 'g'), x: `mass = moles × Mr = ${R.n(mol)} × ${R.n(m)} = <b>${R.n(mass)} g</b>.` };
});
G('C1.29-g1', r => {
  const rx = r.pick([
    ['2Mg + O₂ → 2MgO', 'magnesium', 24, 1, 'magnesium oxide', 40, 1],
    ['CaCO₃ → CaO + CO₂', 'calcium carbonate', 100, 1, 'calcium oxide', 56, 1],
    ['2Na + Cl₂ → 2NaCl', 'sodium', 23, 1, 'sodium chloride', 58.5, 1],
    ['CuO + H₂ → Cu + H₂O', 'copper(II) oxide', 79.5, 1, 'copper', 63.5, 1],
    ['2H₂ + O₂ → 2H₂O', 'hydrogen', 2, 1, 'water', 18, 1],
    ['CH₄ + 2O₂ → CO₂ + 2H₂O', 'methane', 16, 1, 'carbon dioxide', 44, 1],
    ['N₂ + 3H₂ → 2NH₃', 'nitrogen', 28, 1, 'ammonia', 17, 2]]);
  const [eq, a, ma, ra, b, mb, rb] = rx, mol = r.pick([0.1, 0.2, 0.25, 0.5, 1, 2]), massA = +(mol * ma).toFixed(2), massB = +(mol * rb / ra * mb).toFixed(2);
  return { q: `${eq}. What mass of ${b} is made from ${R.n(massA)} g of ${a}? (Mr ${a} = ${ma}, ${b} = ${mb})`, o: R.opts(massB, [massA, mol * mb * (rb === 1 ? 2 : 0.5), massA * mb / 100, massB * 2], 'g'),
    x: `moles of ${a} = ${R.n(massA)} ÷ ${ma} = ${R.n(mol)} mol. Ratio ${ra} : ${rb}, so ${R.n(mol * rb / ra)} mol of ${b}. Mass = ${R.n(mol * rb / ra)} × ${mb} = <b>${R.n(massB)} g</b>.` };
}, true);
G('C1.30-g1', r => {
  const th = r.pick([10, 12, 16, 20, 25, 40, 50, 80]), pct = r.pick([40, 50, 60, 75, 80, 85, 90]), act = +(th * pct / 100).toFixed(1);
  return { q: `The theoretical yield of a reaction is ${th} g, but only ${act} g of product is collected. What is the percentage yield?`, o: R.opts(pct, [th / act * 100, 100 - pct, th - act], '%').map(v => v.replace(' %', '%')), x: `percentage yield = actual ÷ theoretical × 100 = ${act} ÷ ${th} × 100 = <b>${pct}%</b>.` };
});
G('C1.33-g1', r => {
  const f = r.pick([['C', 'H', 1, 4], ['C', 'H', 1, 2], ['C', 'H', 1, 3], ['Mg', 'O', 1, 1], ['Cu', 'O', 1, 1], ['Fe', 'O', 2, 3], ['Na', 'O', 2, 1], ['Al', 'O', 2, 3], ['C', 'O', 1, 2], ['S', 'O', 1, 3], ['N', 'H', 1, 3], ['Ca', 'Cl', 1, 2]]);
  const [x, y, nx, ny] = f, k = r.pick([0.1, 0.2, 0.5, 1, 2]), mx = +(nx * k * AR[x]).toFixed(2), my = +(ny * k * AR[y]).toFixed(2);
  const fm = (a, b) => `${x}${sub(a)}${y}${sub(b)}`;
  const right = fm(nx, ny), wrong = [fm(ny, nx), fm(1, 1), fm(nx * 2, ny), fm(nx, ny + 1), fm(nx + 1, ny), fm(2, 1), fm(1, 2), fm(2, 3)].filter(w => w !== right);
  return { q: `A compound contains ${R.n(mx)} g of ${x} and ${R.n(my)} g of ${y}. What is its empirical formula? (${x} = ${AR[x]}, ${y} = ${AR[y]})`, o: [right, ...[...new Set(wrong)].slice(0, 3)],
    x: `${x}: ${R.n(mx)} ÷ ${AR[x]} = ${R.n(nx * k)} mol. ${y}: ${R.n(my)} ÷ ${AR[y]} = ${R.n(ny * k)} mol. Ratio ${nx} : ${ny} → <b>${right}</b>.` };
}, true);
G('P7.11-g1', r => {
  const a = r.pick([20, 50, 120, 200, 300, 450, 600, 1500, 2000]), t = r.pick([['1 minute', 60], ['10 seconds', 10], ['1 hour', 3600], ['30 seconds', 30]]), n = a * t[1];
  return { q: `A radioactive source has an activity of ${a} Bq. How many nuclei decay in ${t[0]}?`, o: R.opts(n, [a, a / t[1], n / 60 === a ? n * 10 : n / 60], ''), x: `${a} Bq = ${a} decays per second. ${a} × ${t[1]} = <b>${R.n(n)}</b>.` };
});
G('P3.15-g1', r => {
  const toSurface = r.int(0, 1), a = r.pick([10, 15, 20, 25, 30, 35, 40, 50, 55, 60, 65, 70]), refl = toSurface ? 90 - a : a;
  return { q: `A ray of light hits a plane mirror at ${a}° to the ${toSurface ? 'surface of the mirror' : 'normal'}. What is the angle of reflection?`, o: R.opts(refl, [toSurface ? a : 90 - a, 2 * a, 180 - a], '°').map(s => s.replace(' °', '°')),
    x: `${toSurface ? `Angle of incidence (to the normal) = 90° − ${a}° = ${refl}°. ` : ''}Angle of reflection = angle of incidence = <b>${refl}°</b>.` };
});

/* ---------- Physics 1 and 2 equations (added 7 Nov 2026) ---------- */
function eqGen(id, spec, hard) { G(id, r => { const c = spec(r); return { q: c.q, o: R.opts(c.ans, c.wrong, c.unit), x: c.x }; }, hard); }
eqGen('P1.4-g1', r => { const v = r.pick([2, 4, 5, 8, 10, 12, 15, 20, 25, 30]), t = r.pick([4, 5, 8, 10, 12, 20, 30, 60]), d = v * t;
  return r.int(0, 1) ? { q: `An object travels ${d} m in ${t} s. What is its average speed?`, ans: v, wrong: [d * t, t / d, d - t], unit: 'm/s', x: `speed = distance ÷ time = ${d} ÷ ${t} = <b>${v} m/s</b>.` }
    : { q: `An object moves at ${v} m/s for ${t} s. How far does it travel?`, ans: d, wrong: [v / t, t / v, v + t], unit: 'm', x: `distance = speed × time = ${v} × ${t} = <b>${d} m</b>.` }; });
eqGen('P1.6-g1', r => { const a = r.pick([0.5, 1, 2, 2.5, 3, 4, 5]), t = r.pick([2, 4, 5, 6, 8, 10]), u = r.pick([0, 0, 2, 4, 5, 10]), v = u + a * t;
  return { q: `A car speeds up from ${u} m/s to ${R.n(v)} m/s in ${t} s. What is its acceleration?`, ans: a, wrong: [v / t, (v - u) * t, (v + u) / t], unit: 'm/s²', x: `a = (v − u) ÷ t = (${R.n(v)} − ${u}) ÷ ${t} = <b>${R.n(a)} m/s²</b>.` }; });
eqGen('P1.10-g1', r => { const v = r.pick([4, 6, 8, 10, 12, 20]), a = r.pick([1, 2, 4, 5]), s = v * v / (2 * a);
  return { q: `An object starts from rest and accelerates at ${a} m/s² over a distance of ${R.n(s)} m. What is its final speed?`, ans: v, wrong: [v * v, 2 * a * s / 2, Math.sqrt(a * s)], unit: 'm/s', x: `v² = u² + 2as = 0 + 2 × ${a} × ${R.n(s)} = ${v * v}, so v = √${v * v} = <b>${v} m/s</b>.` }; });
eqGen('P1.15-g1', r => { const a = r.pick([20, 35, 50, 80, 120, 300]), b = r.pick([5, 10, 15, 25, 40, 100]), same = r.int(0, 1);
  return { q: same ? `Two forces of ${a} N and ${b} N act on an object in the same direction. What is the resultant force?` : `A force of ${a} N acts to the right and a force of ${b} N acts to the left. What is the size of the resultant force?`,
    ans: same ? a + b : Math.abs(a - b), wrong: same ? [Math.abs(a - b), a * b, (a + b) / 2] : [a + b, a * b, (a + b) / 2], unit: 'N', x: same ? `Same direction: add. ${a} + ${b} = <b>${a + b} N</b>.` : `Opposite directions: subtract. ${Math.max(a, b)} − ${Math.min(a, b)} = <b>${Math.abs(a - b)} N</b> ${a > b ? 'to the right' : 'to the left'}.` }; });
eqGen('P1.17-g1', r => { const m = r.pick([2, 5, 10, 50, 80, 1000, 1200, 1500]), a = r.pick([0.5, 2, 3, 4, 5]), F = m * a;
  return r.int(0, 1) ? { q: `What resultant force gives a ${m} kg object an acceleration of ${a} m/s²?`, ans: F, wrong: [m / a, a / m, m + a], unit: 'N', x: `F = m × a = ${m} × ${a} = <b>${R.n(F)} N</b>.` }
    : { q: `A resultant force of ${R.n(F)} N acts on a ${m} kg object. What is its acceleration?`, ans: a, wrong: [F * m, m / F, F - m], unit: 'm/s²', x: `a = F ÷ m = ${R.n(F)} ÷ ${m} = <b>${a} m/s²</b>.` }; });
eqGen('P1.18-g1', r => { const [place, g] = r.pick([['Earth', 10], ['Earth', 10], ['the Moon', 1.6], ['Mars', 3.7], ['Jupiter', 25]]), m = r.pick([2, 5, 10, 40, 50, 60, 70, 80]), W = m * g;
  return { q: `What is the weight of a ${m} kg object on ${place}, where g = ${g} N/kg?`, ans: W, wrong: [m / g, m, m + g], unit: 'N', x: `W = m × g = ${m} × ${g} = <b>${R.n(W)} N</b>.` }; });
eqGen('P2.4-g1', r => { const V = r.pick([230, 230, 12, 6]), I = r.pick([0.5, 2, 3, 4, 5, 8, 10]), P = V * I;
  return r.int(0, 1) ? { q: `An appliance draws ${I} A from a ${V} V supply. What is its power?`, ans: P, wrong: [V / I, I / V, V + I], unit: 'W', x: `P = I × V = ${I} × ${V} = <b>${R.n(P)} W</b>.` }
    : { q: `A ${R.n(P)} W appliance runs on ${V} V. What current does it draw?`, ans: I, wrong: [P * V, V / P, P - V], unit: 'A', x: `I = P ÷ V = ${R.n(P)} ÷ ${V} = <b>${I} A</b>.` }; });
eqGen('P2.5-g1', r => { const V = r.pick([6, 12, 230]), I = r.pick([0.5, 2, 3, 5]), [tl, t] = r.pick([['10 s', 10], ['30 s', 30], ['1 minute', 60], ['2 minutes', 120]]), E = I * V * t;
  return { q: `A device on a ${V} V supply draws ${I} A for ${tl}. How much energy is transferred?`, ans: E, wrong: [I * V, I * V * t / 60 === I * V ? E * 2 : I * V * (t / 60), I * t], unit: 'J', x: `E = I × V × t = ${I} × ${V} × ${t} s = <b>${R.n(E)} J</b>.` }; });
eqGen('P2.13-g1', r => { const I = r.pick([0.2, 0.5, 1, 2, 3, 4]), R_ = r.pick([2, 3, 5, 6, 10, 12, 20, 50]), V = I * R_, k = r.int(0, 2);
  if (k === 0) return { q: `A current of ${I} A flows through a ${R_} Ω resistor. What is the voltage across it?`, ans: V, wrong: [R_ / I, I / R_, R_ + I], unit: 'V', x: `V = I × R = ${I} × ${R_} = <b>${R.n(V)} V</b>.` };
  if (k === 1) return { q: `A resistor has ${R.n(V)} V across it and ${I} A through it. What is its resistance?`, ans: R_, wrong: [V * I, I / V, V - I], unit: 'Ω', x: `R = V ÷ I = ${R.n(V)} ÷ ${I} = <b>${R_} Ω</b>.` };
  return { q: `A supply of ${R.n(V)} V is connected across a ${R_} Ω resistor. What current flows?`, ans: I, wrong: [V * R_, R_ / V, V - R_ > 0 ? V - R_ : V + R_], unit: 'A', x: `I = V ÷ R = ${R.n(V)} ÷ ${R_} = <b>${I} A</b>.` }; });
eqGen('P2.15-g1', r => { const I = r.pick([0.5, 1, 2, 3, 5]), [tl, t] = r.pick([['10 s', 10], ['20 s', 20], ['1 minute', 60], ['5 minutes', 300]]), Q = I * t;
  return { q: `A current of ${I} A flows for ${tl}. How much charge flows?`, ans: Q, wrong: [t / I, I * (t >= 60 ? t / 60 : t * 2), I + t], unit: 'C', x: `Q = I × t = ${I} × ${t} s = <b>${R.n(Q)} C</b>.` }; });
eqGen('P2.19-g1', r => { const a = r.pick([2, 3, 4, 5, 6, 10]), b = r.pick([2, 4, 6, 8, 10, 14]), I = r.pick([0.5, 1, 2]), V = I * (a + b);
  return { q: `A ${a} Ω and a ${b} Ω resistor are in series with a supply of ${R.n(V)} V. What current flows?`, ans: I, wrong: [V / a, V / b, V * (a + b)], unit: 'A', x: `Total resistance = ${a} + ${b} = ${a + b} Ω. I = V ÷ R = ${R.n(V)} ÷ ${a + b} = <b>${I} A</b>.` }; }, true);
eqGen('P2.21-g1', r => { const Q = r.pick([5, 10, 20, 30, 50, 100]), V = r.pick([1.5, 3, 6, 9, 12, 230]), E = Q * V;
  return r.int(0, 1) ? { q: `${Q} C of charge passes through a component with ${V} V across it. How much energy is transferred?`, ans: E, wrong: [V / Q, Q / V, Q + V], unit: 'J', x: `E = Q × V = ${Q} × ${V} = <b>${R.n(E)} J</b>.` }
    : { q: `${Q} C of charge transfers ${R.n(E)} J of energy. What is the voltage?`, ans: V, wrong: [E * Q, Q / E, E - Q], unit: 'V', x: `V = E ÷ Q = ${R.n(E)} ÷ ${Q} = <b>${V} V</b>.` }; });

/* ---------- calculation questions (need working out, so hard to do on the projector) ----------
   Team mode leaves these out unless "Include calculation questions" is ticked. Add new calculation ids here. */
/* ---- added 7 Nov 2026: Chemistry 3, Physics 4, Physics 5 (wrong values are raw numbers; R.n only for display) ---- */
eqGen('C3.3-g1', r => { const m = r.pick([50, 100, 200]), dT = r.pick([2, 4, 5, 6, 8, 10, 15]), Q = m * 4.2 * dT;
  return r.int(0, 1) ? { q: `${m} g of water warms by ${dT} °C. How much heat energy does it gain? (c = 4.2 J/g °C)`, ans: Q, wrong: [m * dT, m * 4.2, Q * 10, Q / 10], unit: 'J', x: `Q = m × c × ΔT = ${m} × 4.2 × ${dT} = <b>${R.n(Q)} J</b>.` }
    : { q: `${m} g of water gains ${R.n(Q)} J of heat energy. By how much does its temperature rise? (c = 4.2 J/g °C)`, ans: dT, wrong: [dT * 4.2, Q / m, m / dT, dT * 10], unit: '°C', x: `ΔT = Q ÷ (m × c) = ${R.n(Q)} ÷ (${m} × 4.2) = <b>${dT} °C</b>.` }; });
G('C3.4-g1', r => { const mol = r.pick([0.02, 0.025, 0.04, 0.05, 0.1]), dH = r.pick([40, 50, 56, 60, 80, 120]), Q = mol * dH * 1000, ex = r.int(0, 2) > 0;
  const sg = v => (v > 0 ? '+' : '−') + R.n(Math.abs(v)) + ' kJ/mol', c = ex ? -dH : dH;
  const o = [sg(c), sg(-c), sg(c * 1000), sg(c / 10)];
  return { q: `${mol} mol of reactant is used up. The solution ${ex ? 'warms up, gaining' : 'cools down, losing'} ${R.n(Q)} J of heat energy. What is ΔH?`, o,
    x: `Q = ${R.n(Q)} J = ${R.n(Q / 1000)} kJ. ΔH = ${ex ? '−' : '+'}Q ÷ moles = ${R.n(Q / 1000)} ÷ ${mol} = <b>${sg(c)}</b> (${ex ? 'exothermic: the solution warmed' : 'endothermic: the solution cooled'}).` }; }, true);
eqGen('P4.4-g1', r => { const tot = r.pick([100, 200, 400, 500, 800, 1000, 2000]), pct = r.pick([10, 20, 25, 30, 40, 60, 75, 80, 90]), use = tot * pct / 100;
  return r.int(0, 2) ? { q: `A device is supplied with ${R.n(tot)} J and transfers ${R.n(use)} J usefully. What is its efficiency?`, ans: pct, wrong: [100 - pct, tot / use * 100, pct / 10, pct * 2], unit: '%', x: `efficiency = useful ÷ total = ${R.n(use)} ÷ ${R.n(tot)} = ${R.n(pct / 100)} = <b>${pct}%</b>.` }
    : { q: `A device is ${pct}% efficient and is supplied with ${R.n(tot)} J. How much energy is transferred usefully?`, ans: use, wrong: [tot - use, tot * pct, tot / pct, use * 10], unit: 'J', x: `useful = efficiency × total = ${R.n(pct / 100)} × ${R.n(tot)} = <b>${R.n(use)} J</b>.` }; });
eqGen('P4.11-g1', r => { const F = r.pick([5, 10, 15, 20, 25, 40, 50, 80, 120, 200]), d = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 20]), W = F * d;
  return r.int(0, 2) ? { q: `A force of ${F} N moves an object ${d} m in the direction of the force. How much work is done?`, ans: W, wrong: [F / d, F + d, W * 10, d / F], unit: 'J', x: `W = F × d = ${F} × ${d} = <b>${R.n(W)} J</b>.` }
    : { q: `${R.n(W)} J of work is done moving an object ${d} m. What force was used?`, ans: F, wrong: [W * d, W - d, F * 10, d / W], unit: 'N', x: `F = W ÷ d = ${R.n(W)} ÷ ${d} = <b>${F} N</b>.` }; });
eqGen('P4.13-g1', r => { const m = r.pick([0.5, 1, 2, 3, 4, 5, 10, 20, 50, 60]), h = r.pick([2, 3, 4, 5, 8, 10, 15, 20]), E = m * 10 * h;
  return r.int(0, 2) ? { q: `A ${m} kg object is lifted ${h} m. What is its gain in gravitational potential energy? (g = 10 N/kg)`, ans: E, wrong: [m * h, m * 10, m * 10 / h, E * 10], unit: 'J', x: `GPE = m × g × h = ${m} × 10 × ${h} = <b>${R.n(E)} J</b>.` }
    : { q: `A ${m} kg object gains ${R.n(E)} J of gravitational potential energy. How high was it lifted? (g = 10 N/kg)`, ans: h, wrong: [E / m, E / 10, h * 10, E * m], unit: 'm', x: `h = GPE ÷ (m × g) = ${R.n(E)} ÷ (${m} × 10) = <b>${h} m</b>.` }; });
eqGen('P4.14-g1', r => { const m = r.pick([1, 2, 4, 5, 10, 50, 80, 1000]), v = r.pick([2, 3, 4, 5, 6, 10, 20]), E = 0.5 * m * v * v;
  return r.int(0, 2) ? { q: `An object of mass ${R.n(m)} kg moves at ${v} m/s. What is its kinetic energy?`, ans: E, wrong: [m * v * v, 0.5 * m * v, m * v], unit: 'J', x: `KE = ½ × m × v² = ½ × ${R.n(m)} × ${v}² = <b>${R.n(E)} J</b>.` }
    : { q: `An object moving at ${v} m/s has ${R.n(E)} J of kinetic energy. What is its mass?`, ans: m, wrong: [m * 2, E / v, m / 2, E / (v * v)], unit: 'kg', x: `m = 2 × KE ÷ v² = 2 × ${R.n(E)} ÷ ${v * v} = <b>${R.n(m)} kg</b>.` }; }, true);
eqGen('P4.17-g1', r => { const P = r.pick([20, 40, 50, 60, 100, 200, 500, 1000, 2000]), t = r.pick([5, 10, 20, 30, 60, 120]), E = P * t, k = r.int(0, 2);
  if (k === 0) return { q: `A machine transfers ${R.n(E)} J in ${t} s. What is its power?`, ans: P, wrong: [E * t, E - t, P * 10, t / E], unit: 'W', x: `P = E ÷ t = ${R.n(E)} ÷ ${t} = <b>${R.n(P)} W</b>.` };
  if (k === 1) return { q: `A ${R.n(P)} W device is used for ${t} s. How much energy does it transfer?`, ans: E, wrong: [P / t, P + t, E * 10, t / P], unit: 'J', x: `E = P × t = ${R.n(P)} × ${t} = <b>${R.n(E)} J</b>.` };
  return { q: `A ${R.n(P)} W motor does ${R.n(E)} J of work. How long does it take?`, ans: t, wrong: [E * P, P / E, t * 10, t / 10], unit: 's', x: `t = E ÷ P = ${R.n(E)} ÷ ${R.n(P)} = <b>${t} s</b>.` }; });
eqGen('P5.3-g1', r => { const rho = r.pick([0.8, 2, 2.5, 2.7, 3, 7.8, 8, 11.3, 19.3]), V = r.pick([2, 4, 5, 10, 20, 50, 100]), m = rho * V, k = r.int(0, 2);
  if (k === 0) return { q: `An object has a mass of ${R.n(m)} g and a volume of ${V} cm³. What is its density?`, ans: rho, wrong: [V / m, m * V, rho * 10, rho / 10], unit: 'g/cm³', x: `ρ = m ÷ V = ${R.n(m)} ÷ ${V} = <b>${rho} g/cm³</b>.` };
  if (k === 1) return { q: `A material has a density of ${rho} g/cm³. What is the mass of ${V} cm³ of it?`, ans: m, wrong: [V / rho, rho / V, rho + V, m * 10], unit: 'g', x: `m = ρ × V = ${rho} × ${V} = <b>${R.n(m)} g</b>.` };
  return { q: `An object of mass ${R.n(m)} g is made of a material of density ${rho} g/cm³. What is its volume?`, ans: V, wrong: [m * rho, rho / m, V * 10, V / 10], unit: 'cm³', x: `V = m ÷ ρ = ${R.n(m)} ÷ ${rho} = <b>${V} cm³</b>.` }; });
eqGen('P5.5-g1', r => { const F = r.pick([20, 50, 100, 200, 500, 600, 800, 1000, 5000]), A = r.pick([0.01, 0.02, 0.04, 0.05, 0.1, 0.2, 0.5, 2]), p = F / A;
  return r.int(0, 2) ? { q: `A force of ${R.n(F)} N acts on an area of ${A} m². What is the pressure?`, ans: p, wrong: [F * A, A / F, F, p * 10], unit: 'Pa', x: `p = F ÷ A = ${R.n(F)} ÷ ${A} = <b>${R.n(p)} Pa</b>.` }
    : { q: `A pressure of ${R.n(p)} Pa acts on an area of ${A} m². What is the force?`, ans: F, wrong: [p / A, A / p, F * 10, F / 10], unit: 'N', x: `F = p × A = ${R.n(p)} × ${A} = <b>${R.n(F)} N</b>.` }; });
eqGen('P5.7-g1', r => { const h = r.pick([0.5, 1, 2, 3, 5, 8, 10, 20, 50]), L = r.pick([['water', 1000], ['sea water', 1030], ['oil', 800], ['mercury', 13600]]), p = h * L[1] * 10;
  return { q: `What is the pressure difference ${h} m below the surface of ${L[0]}? (ρ = ${R.n(L[1])} kg/m³, g = 10 N/kg)`, ans: p, wrong: [h * L[1], L[1] * 10 / h, p * 10, p / 100], unit: 'Pa', x: `p = h × ρ × g = ${h} × ${R.n(L[1])} × 10 = <b>${R.n(p)} Pa</b>.` }; });
G('P5.17-g1', r => { const c = r.pick([-273, -200, -173, -73, -20, 0, 20, 27, 37, 100, 127, 227, 327]), k = c + 273;
  const cs = v => (v < 0 ? '−' + Math.abs(v) : String(v)) + ' °C', ks = v => v + ' K';
  const uniq = (first, cands) => { const o = [first]; for (const s of cands) if (!o.includes(s) && o.length < 4) o.push(s); return o; };
  if (r.int(0, 1)) return { q: `What is ${cs(c).replace(' °C', '')} °C in kelvin?`, o: uniq(ks(k), [ks(Math.abs(c - 273)), ks(Math.abs(c)), ks(k + 100), ks(k + 273), ks(k + 10)]), x: `K = °C + 273 = ${c} + 273 = <b>${k} K</b>.` };
  return { q: `What is ${k} K in °C?`, o: uniq(cs(c), [cs(k + 273), cs(k), cs(-c), cs(c + 100), cs(c - 100)]), x: `°C = K − 273 = ${k} − 273 = <b>${cs(c)}</b>.` }; });
eqGen('P5.21-g1', r => { const p1 = r.pick([50, 80, 100, 120, 150, 200]), T1 = r.pick([200, 250, 300, 400]), f = r.pick([0.5, 1.2, 1.5, 2, 3]), T2 = T1 * f, p2 = p1 * f;
  return r.int(0, 1) ? { q: `A fixed mass of gas at constant volume is at ${p1} kPa and ${T1} K. It is ${f > 1 ? 'heated' : 'cooled'} to ${R.n(T2)} K. What is the new pressure?`, ans: p2, wrong: [p1 / f, p1 + T2 - T1, p1, p2 * 2], unit: 'kPa', x: `p₂ = p₁ × T₂ ÷ T₁ = ${p1} × ${R.n(T2)} ÷ ${T1} = <b>${R.n(p2)} kPa</b>.` }
    : { q: `A sealed gas at ${p1} kPa and ${T1} K changes to ${R.n(p2)} kPa at constant volume. What is its new temperature?`, ans: T2, wrong: [T1 / f, T2 - 273, T1, T2 * 2], unit: 'K', x: `T₂ = T₁ × p₂ ÷ p₁ = ${T1} × ${R.n(p2)} ÷ ${p1} = <b>${R.n(T2)} K</b>.` }; }, true);
eqGen('P5.22-g1', r => { const p1 = r.pick([50, 80, 100, 120, 150, 200]), V1 = r.pick([10, 20, 40, 60, 100, 120]), f = r.pick([0.5, 0.25, 2, 4]), p2 = p1 * f, V2 = V1 / f;
  return r.int(0, 1) ? { q: `A gas has a volume of ${V1} cm³ at ${p1} kPa. At constant temperature its pressure changes to ${R.n(p2)} kPa. What is its new volume?`, ans: V2, wrong: [V1 * f, V1, V2 * 2, V2 / 2], unit: 'cm³', x: `V₂ = p₁ × V₁ ÷ p₂ = ${p1} × ${V1} ÷ ${R.n(p2)} = <b>${R.n(V2)} cm³</b>.` }
    : { q: `A gas at ${p1} kPa has a volume of ${V1} cm³. It is ${f > 1 ? 'compressed' : 'allowed to expand'} to ${R.n(V2)} cm³ at constant temperature. What is the new pressure?`, ans: p2, wrong: [p1 / f, p1, p2 * 2, p2 / 2], unit: 'kPa', x: `p₂ = p₁ × V₁ ÷ V₂ = ${p1} × ${V1} ÷ ${R.n(V2)} = <b>${R.n(p2)} kPa</b>.` }; });

eqGen('P8.3-g1', r => { const B = r.pick([['the Moon', 1.6], ['Mars', 3.7], ['Jupiter', 25], ['Mercury', 3.7], ['Earth', 10]]), m = r.pick([2, 5, 10, 20, 50, 60, 70, 80]), W = m * B[1];
  return r.int(0, 1) ? { q: `What is the weight of a ${m} kg object on ${B[0]}? (g = ${B[1]} N/kg)`, ans: W, wrong: [m, m / B[1], W * 10, m * 10 === W ? W / 2 : m * 10], unit: 'N', x: `W = m × g = ${m} × ${B[1]} = <b>${R.n(W)} N</b>. Its mass is still ${m} kg.` }
    : { q: `An object weighs ${R.n(W)} N on ${B[0]} (g = ${B[1]} N/kg). What is its mass?`, ans: m, wrong: [W * B[1], W, m * 10, m / 10], unit: 'kg', x: `m = W ÷ g = ${R.n(W)} ÷ ${B[1]} = <b>${m} kg</b>.` }; });
eqGen('P8.6-g1', r => { const O = r.pick([['The International Space Station', 'the Earth', 6.8e6, 5600], ['A GPS satellite', 'the Earth', 2.66e7, 43000], ['A geostationary satellite', 'the Earth', 4.22e7, 86400], ['The Moon', 'the Earth', 3.84e8, 2.36e6], ['The Earth', 'the Sun', 1.5e11, 3.16e7], ['Mars', 'the Sun', 2.28e11, 5.94e7]]), rr = O[2], T = O[3], v = 2 * Math.PI * rr / T;
  return { q: `${O[0]} orbits ${O[1]} at a radius of ${R.n(rr)} m with a time period of ${R.n(T)} s. What is its orbital speed?`, ans: v, wrong: [rr / T, Math.PI * rr / T, v * 10, v / 10], unit: 'm/s', x: `v = 2πr ÷ T = 2 × π × ${R.n(rr)} ÷ ${R.n(T)} = <b>${R.n(v)} m/s</b>.` }; }, true);

/* ---------- Wave 3 expansion: Biology, Chemistry & Physics seeded generators ---------- */
G('B2.16-g1', r => {
  const L = r.pick([1, 2, 3, 4, 5, 6, 10]), sa = 6 * L * L, vol = L * L * L;
  if (r.int(0, 1)) {
    const g = gcd(sa, vol), right = `${sa / g} : ${vol / g}`;
    const cands = [`${vol / g} : ${sa / g}`, `${L} : 1`, `1 : ${L}`, `6 : ${L * L}`, `${sa} : ${L * L}`, `3 : 1`, `2 : 1`].filter(w => w !== right);
    return { q: `An agar cube has sides of length ${L} cm. What is its simplest surface area to volume ratio (SA : V)?`,
      o: [right, ...[...new Set(cands)].slice(0, 3)],
      x: `Surface area = 6 × ${L}² = ${sa} cm². Volume = ${L}³ = ${vol} cm³. Simplest ratio ${sa} : ${vol} = <b>${right}</b>.` };
  }
  return { q: `A model cell is shaped as a cube of side ${L} mm. What is its total surface area?`,
    o: R.opts(sa, [L * L, L * L * L, 4 * L * L, 12 * L], 'mm²'),
    x: `A cube has 6 equal square faces, each of area ${L} × ${L} = ${L * L} mm², giving 6 × ${L * L} = <b>${sa} mm²</b>.` };
});
G('B2.17-g1', r => {
  const m0 = r.pick([2.0, 2.5, 4.0, 5.0]), pct = r.pick([-20, -16, -12, -8, -5, 5, 8, 10, 15, 20, 25]);
  const m1 = +(m0 * (1 + pct / 100)).toFixed(2), diff = +(m1 - m0).toFixed(2);
  const fmt = v => (v > 0 ? '+' : v < 0 ? '−' : '') + R.n(Math.abs(v)) + '%';
  const wrongPct = +(diff / m1 * 100).toFixed(1);
  const cands = [fmt(-pct), fmt(diff), fmt(wrongPct), fmt(pct * 2), fmt(pct > 0 ? pct + 5 : pct - 5)].filter(w => w !== fmt(pct));
  return { q: `A potato cylinder has an initial mass of ${m0.toFixed(2)} g and a final mass of ${m1.toFixed(2)} g after 40 minutes in sucrose solution. What is the percentage change in mass?`,
    o: [fmt(pct), ...[...new Set(cands)].slice(0, 3)],
    x: `Change = ${m1.toFixed(2)} − ${m0.toFixed(2)} = ${diff > 0 ? '+' : '−'}${Math.abs(diff).toFixed(2)} g. Percentage change = (${diff > 0 ? '+' : '−'}${Math.abs(diff).toFixed(2)} ÷ ${m0.toFixed(2)}) × 100 = <b>${fmt(pct)}</b> (always divide by initial mass and keep the sign).` };
}, true);
eqGen('B2.23-g1', r => {
  const rate = r.pick([6, 8, 12, 15, 18, 24, 30, 36]), mins = r.pick([2, 3, 4, 5]), tot = rate * mins;
  return { q: `Submerged pondweed releases ${tot} oxygen bubbles in ${mins} minutes at a steady light intensity. What is the mean rate of bubble release per minute?`,
    ans: rate, wrong: [tot * mins, tot, +(tot / (mins * 60)).toFixed(2) || 1, rate * 2], unit: 'bubbles/min',
    x: `Rate = total bubbles ÷ time in minutes = ${tot} ÷ ${mins} = <b>${rate} bubbles/min</b>.` };
});
eqGen('B2.50-g1', r => {
  const [sec, mult] = r.pick([[15, 4], [20, 3], [30, 2]]), count = r.pick([5, 6, 7, 8, 9, 10, 11, 12]), bpm = count * mult;
  return { q: `After exercise, a student counts ${count} breaths in ${sec} seconds. What is their breathing rate in breaths per minute?`,
    ans: bpm, wrong: [count, count * (60 / mult), +(60 / count).toFixed(1), bpm * 2], unit: 'breaths/min',
    x: `There are 60 ÷ ${sec} = ${mult} lots of ${sec} s in 1 minute, so ${count} × ${mult} = <b>${bpm} breaths/min</b>.` };
});
eqGen('B2.66-g1', r => {
  const [rest, pct] = r.pick([[60, 25], [60, 50], [60, 75], [64, 25], [64, 50], [70, 40], [70, 50], [70, 60], [72, 25], [72, 50], [75, 40], [75, 60], [80, 25], [80, 50], [80, 75], [80, 100]]);
  const inc = Math.round(rest * pct / 100), ex = rest + inc;
  if (r.int(0, 1)) return { q: `Adrenaline increases a runner's resting heart rate of ${rest} bpm by ${pct}%. What is their new heart rate?`,
    ans: ex, wrong: [rest + pct, inc, rest * 2 === ex ? ex + 15 : rest * 2, rest], unit: 'bpm',
    x: `Increase = ${pct}% of ${rest} = ${inc} bpm. New heart rate = ${rest} + ${inc} = <b>${ex} bpm</b>.` };
  return { q: `During exercise, a cyclist's heart rate rises from ${rest} bpm to ${ex} bpm. What is the percentage increase?`,
    ans: pct, wrong: [inc, +((inc / ex) * 100).toFixed(1), Math.round((ex / rest) * 100), pct / 2], unit: '%',
    x: `Increase = ${ex} − ${rest} = ${inc} bpm. Percentage increase = (${inc} ÷ ${rest}) × 100 = <b>${pct}%</b>.` };
});
eqGen('B3.25-g1', r => {
  const cross = r.pick([
    ['Two heterozygous tall pea plants (Tt × Tt)', 'short (tt)', 0.25, '1 in 4 (25%)'],
    ['Two heterozygous tall pea plants (Tt × Tt)', 'tall (TT or Tt)', 0.75, '3 in 4 (75%)'],
    ['A heterozygous brown-eyed parent (Bb) and a blue-eyed parent (bb)', 'blue-eyed (bb)', 0.5, '1 in 2 (50%)']
  ]);
  const tot = r.pick([40, 60, 80, 120, 160, 200]), ans = tot * cross[2];
  return { q: `${cross[0]} produce ${tot} offspring. How many offspring are expected to be ${cross[1]}?`,
    ans, wrong: [tot * (1 - cross[2]), tot / 3, cross[2] === 0.5 ? tot * 0.25 : tot * 0.5, ans * 2], unit: '',
    x: `Punnett square probability of ${cross[1]} is ${cross[3]}, so ${cross[2]} × ${tot} = <b>${ans}</b>.` };
});
eqGen('B4.2-g1', r => {
  const fw = r.pick([10, 20, 25, 30]), fl = r.pick([20, 30, 40, 50]), qArea = r.pick([0.25, 0.5, 1]), mean = r.pick([2, 3, 4, 5, 6, 8]);
  const field = fw * fl, pop = mean * (field / qArea);
  return { q: `A lawn measures ${fw} m by ${fl} m. Using a ${qArea} m² quadrat placed at random, the mean count is ${mean} daisies per quadrat. Estimate the total daisy population.`,
    ans: pop, wrong: [mean * field * qArea, field / mean, (fw + fl) * mean, pop / 2], unit: '',
    x: `Field area = ${fw} × ${fl} = ${field} m². Number of quadrats that fit = ${field} ÷ ${qArea} = ${field / qArea}. Estimated population = ${mean} × ${field / qArea} = <b>${R.n(pop)}</b>.` };
}, true);
eqGen('B4.9-g1', r => {
  const e1 = r.pick([2000, 4000, 5000, 8000, 10000, 25000]), pct = r.pick([8, 10, 12, 15]), e2 = e1 * pct / 100;
  return r.int(0, 1)
    ? { q: `Producers in a food chain trap ${R.n(e1)} kJ of energy and primary consumers assimilate ${R.n(e2)} kJ into biomass. What percentage of energy is transferred?`,
      ans: pct, wrong: [100 - pct, +(e1 / e2).toFixed(1), pct * 10, pct / 2], unit: '%',
      x: `Percentage transferred = (${R.n(e2)} ÷ ${R.n(e1)}) × 100 = <b>${pct}%</b> (around 90% is lost via respiration, heat and egested waste).` }
    : { q: `Primary consumers contain ${R.n(e1)} kJ of biomass energy. If ${pct}% is transferred to secondary consumers, how much energy is lost between these two trophic levels?`,
      ans: e1 - e2, wrong: [e2, e1 * pct, (e1 - e2) / 10, e1 / 2], unit: 'kJ',
      x: `Transferred = ${pct}% of ${R.n(e1)} = ${R.n(e2)} kJ, so energy lost = ${R.n(e1)} − ${R.n(e2)} = <b>${R.n(e1 - e2)} kJ</b>.` };
});

G('C1.15-g1', r => {
  const atoms = [['lithium', 3, 7], ['beryllium', 4, 9], ['boron', 5, 11], ['fluorine', 9, 19], ['sodium', 11, 23], ['aluminium', 13, 27], ['phosphorus', 15, 31], ['chlorine', 17, 35], ['potassium', 19, 39], ['scandium', 21, 45]];
  const [name, z, a] = r.pick(atoms), nn = a - z;
  const fmt = (p, n0, e) => `${p} p, ${n0} n, ${e} e⁻`;
  const right = fmt(z, nn, z);
  const cands = [fmt(nn, z, z), fmt(z, a, z), fmt(z, nn, nn), fmt(a, z, z), fmt(z, nn + 1, z)].filter(w => w !== right);
  return { q: `A neutral atom of ${name} has atomic number ${z} and mass number ${a}. How many protons (p), neutrons (n) and electrons (e⁻) does it contain?`,
    o: [right, ...[...new Set(cands)].slice(0, 3)],
    x: `Protons = atomic number = ${z}; neutral atom has equal electrons = ${z}; neutrons = ${a} − ${z} = <b>${nn}</b>.` };
});
G('C1.25-g1', r => {
  const eqs = [
    ['__ Na + Cl₂ → 2NaCl', 2, [1, 3, 4], '2 Na atoms match 2 NaCl.'],
    ['2Mg + __ O₂ → 2MgO', 1, [2, 3, 4], '2 O atoms on the right need 1 O₂ molecule.'],
    ['4Al + __ O₂ → 2Al₂O₃', 3, [2, 4, 6], '2Al₂O₃ contains 6 O atoms, requiring 3 O₂ molecules.'],
    ['N₂ + __ H₂ → 2NH₃', 3, [1, 2, 6], '2NH₃ contains 6 H atoms, requiring 3 H₂ molecules.'],
    ['CH₄ + __ O₂ → CO₂ + 2H₂O', 2, [1, 3, 4], 'CO₂ + 2H₂O contains 4 O atoms in total, requiring 2 O₂ molecules.'],
    ['C₃H₈ + __ O₂ → 3CO₂ + 4H₂O', 5, [3, 4, 7], '3CO₂ (6 O) + 4H₂O (4 O) = 10 O atoms, requiring 5 O₂ molecules.'],
    ['Fe₂O₃ + __ CO → 2Fe + 3CO₂', 3, [1, 2, 4], '3 O atoms from Fe₂O₃ convert 3 CO molecules into 3 CO₂.'],
    ['2NaOH + H₂SO₄ → Na₂SO₄ + __ H₂O', 2, [1, 3, 4], '4 H atoms and 2 OH/H pairs form 2 H₂O molecules.']
  ];
  const [eq, ans, wr, why] = r.pick(eqs);
  return { q: `What balancing number goes in the gap: ${eq}?`, o: [String(ans), ...wr.map(String)], x: `Balanced atoms on both sides: <b>${ans}</b> (${why})` };
}, true);
eqGen('C1.31-g1', r => {
  const salts = [['CuSO₄', 160, 5], ['MgSO₄', 120, 7], ['BaCl₂', 208, 2], ['Na₂CO₃', 106, 10], ['CaCl₂', 111, 6]];
  const [f, mrS, x] = r.pick(salts), k = r.pick([0.02, 0.05, 0.1]), mAn = +(k * mrS).toFixed(2), mWat = +(k * x * 18).toFixed(2), mHyd = +(mAn + mWat).toFixed(2);
  return { q: `${mHyd} g of hydrated ${f}·xH₂O is heated to constant mass, leaving ${mAn} g of anhydrous ${f} (Mr = ${mrS}; H₂O = 18). What is the value of x?`,
    ans: x, wrong: [x === 5 ? 2 : 5, Math.max(1, Math.round(mWat / mAn)), x + 2, x * 2], unit: '',
    x: `Mass of H₂O lost = ${mHyd} − ${mAn} = ${mWat} g (${R.n(k * x)} mol). Anhydrous ${f} = ${mAn} ÷ ${mrS} = ${k} mol. Ratio x = ${R.n(k * x)} ÷ ${k} = <b>${x}</b>.` };
}, true);
G('C1.33-g2', r => {
  const items = [
    ['CH₂', 14, 3, 'C₃H₆', ['CH₂', 'C₂H₄', 'C₄H₈']],
    ['CH₂', 14, 4, 'C₄H₈', ['C₂H₄', 'C₃H₆', 'C₄H₁₀']],
    ['CH₂O', 30, 2, 'C₂H₄O₂', ['CH₂O', 'C₃H₆O₃', 'C₂H₆O']],
    ['CH₂O', 30, 6, 'C₆H₁₂O₆', ['CH₂O', 'C₃H₆O₃', 'C₆H₆O₆']],
    ['CH₃', 15, 2, 'C₂H₆', ['CH₃', 'C₂H₄', 'C₃H₉']],
    ['HO', 17, 2, 'H₂O₂', ['H₂O', 'HO₂', 'H₃O₃']],
    ['NH₂', 16, 2, 'N₂H₄', ['NH₃', 'NH₂', 'N₂H₂']]
  ];
  const [emp, emr, mult, right, wr] = r.pick(items), mrVal = emr * mult;
  return { q: `A compound has empirical formula ${emp} (empirical formula mass = ${emr}) and relative molecular mass Mr = ${mrVal}. What is its molecular formula?`,
    o: [right, ...wr],
    x: `Multiplier = Mr ÷ empirical mass = ${mrVal} ÷ ${emr} = ${mult}. Multiply every subscript in ${emp} by ${mult} → <b>${right}</b>.` };
}, true);
G('C1.36-g1', r => {
  const oxides = [['magnesium', 'Mg', 24, 1, 1, 'MgO', ['Mg₂O', 'MgO₂', 'Mg₂O₃']], ['copper', 'Cu', 64, 1, 1, 'CuO', ['Cu₂O', 'CuO₂', 'Cu₂O₃']], ['iron', 'Fe', 56, 2, 3, 'Fe₂O₃', ['FeO', 'Fe₃O₂', 'FeO₃']], ['aluminium', 'Al', 27, 2, 3, 'Al₂O₃', ['AlO', 'Al₃O₂', 'AlO₂']]];
  const [name, sym, arM, nm, no, right, wr] = r.pick(oxides), k = r.pick([0.05, 0.1, 0.2]);
  const cruc = 20.0, mMet = +(nm * k * arM).toFixed(2), mOx = +(no * k * 16).toFixed(2);
  return { q: `In a crucible experiment (empty mass ${cruc.toFixed(2)} g), crucible + ${name} = ${(cruc + mMet).toFixed(2)} g and crucible + oxide after reaction = ${(cruc + mMet + mOx).toFixed(2)} g. Deduce the empirical formula (${sym} = ${arM}, O = 16).`,
    o: [right, ...wr],
    x: `Mass of ${sym} = ${mMet} g (${R.n(nm * k)} mol); mass of O = ${mOx} g (${R.n(no * k)} mol). Simplest mole ratio ${nm} : ${no} → <b>${right}</b>.` };
}, true);
eqGen('C2.10-g1', r => {
  const v0 = r.pick([50, 80, 100, 120, 150, 200]), pct = r.pick([19, 20, 21]), v1 = +(v0 * (1 - pct / 100)).toFixed(1);
  return { q: `Dry air of initial volume ${v0} cm³ is passed repeatedly over heated copper until the cooled gas volume stays constant at ${v1} cm³. What percentage of the air was oxygen?`,
    ans: pct, wrong: [100 - pct, +(v0 - v1).toFixed(1), +((v0 - v1) / v1 * 100).toFixed(1), pct / 2], unit: '%',
    x: `Volume of O₂ reacted = ${v0} − ${v1} = ${R.n(v0 - v1)} cm³. Percentage O₂ = (${R.n(v0 - v1)} ÷ ${v0}) × 100 = <b>${pct}%</b>.` };
});
eqGen('C3.3-g2', r => {
  const m = r.pick([100, 150, 200, 250]), t1 = r.pick([18, 20, 21, 22]), dT = r.pick([15, 20, 25, 30, 40]), kJ = +(m * 4.2 * dT / 1000).toFixed(2);
  return { q: `A spirit burner heats ${m} g of water from ${t1} °C to ${t1 + dT} °C. How much heat energy is absorbed, in kilojoules (kJ)? (c = 4.2 J/g °C)`,
    ans: kJ, wrong: [m * 4.2 * dT, +(m * 4.2 * (t1 + dT) / 1000).toFixed(2), +(m * dT / 1000).toFixed(2), kJ * 10], unit: 'kJ',
    x: `ΔT = ${t1 + dT} − ${t1} = ${dT} °C. Q = ${m} × 4.2 × ${dT} = ${R.n(m * 4.2 * dT)} J = <b>${R.n(kJ)} kJ</b>.` };
}, true);
G('C4.17-g1', r => {
  const nTot = r.pick([10, 12, 14, 15, 16]), nAlk = r.pick([6, 7, 8, 9, 10].filter(v => v <= nTot - 2)), nEne = nTot - nAlk;
  const f = (c, h) => `C${sub(c)}H${sub(h)}`;
  const right = f(nEne, 2 * nEne), wrong = [f(nEne, 2 * nEne + 2), f(nEne, 2 * nEne - 2), f(nEne + 1, 2 * (nEne + 1)), f(nAlk, 2 * nAlk)].filter(w => w !== right);
  return { q: `Catalytic cracking splits one molecule of ${f(nTot, 2 * nTot + 2)} into ${f(nAlk, 2 * nAlk + 2)} and one alkene molecule. What is the molecular formula of the alkene?`,
    o: [right, ...[...new Set(wrong)].slice(0, 3)],
    x: `Conserve C and H atoms: C = ${nTot} − ${nAlk} = ${nEne}; H = ${2 * nTot + 2} − ${2 * nAlk + 2} = ${2 * nEne} → <b>${right}</b> (fits CₙH₂ₙ).` };
}, true);
eqGen('C4.19-g1', r => {
  const nC = r.pick([3, 4, 5, 6, 7, 8, 9, 10, 12]), nH = 2 * nC + 2;
  return r.int(0, 1)
    ? { q: `An alkane molecule contains ${nC} carbon atoms. How many hydrogen atoms does it contain?`, ans: nH, wrong: [2 * nC, 2 * nC - 2, nC + 2, 3 * nC], unit: '', x: `Alkanes have general formula CₙH₂ₙ₊₂, so H = 2(${nC}) + 2 = <b>${nH}</b>.` }
    : { q: `An alkane molecule contains ${nH} hydrogen atoms. How many carbon atoms does it contain?`, ans: nC, wrong: [nH / 2, (nH + 2) / 2, nH - 2, nC * 2], unit: '', x: `2n + 2 = ${nH} → 2n = ${nH - 2} → n = <b>${nC}</b>.` };
});
eqGen('C4.24-g1', r => {
  const nC = r.pick([2, 3, 4, 5, 6, 7, 8, 10]), nH = 2 * nC;
  return r.int(0, 1)
    ? { q: `An alkene with one C=C double bond has ${nC} carbon atoms. How many hydrogen atoms does it contain?`, ans: nH, wrong: [2 * nC + 2, 2 * nC - 2, nC, 3 * nC], unit: '', x: `Alkenes follow general formula CₙH₂ₙ, so H = 2 × ${nC} = <b>${nH}</b>.` }
    : { q: `An alkene molecule contains ${nC + nH} atoms in total. How many carbon atoms are in the molecule?`, ans: nC, wrong: [nH, nC + 1, (nC + nH) / 2, nC * 2], unit: '', x: `Total atoms in CₙH₂ₙ = 3n = ${3 * nC}, so n = ${3 * nC} ÷ 3 = <b>${nC}</b>.` };
});

eqGen('P1.19-g1', r => {
  const u = r.pick([10, 15, 20, 25, 30]), tr = r.pick([0.6, 0.8, 1.0, 1.2]), think = +(u * tr).toFixed(1), brake = r.pick([14, 24, 38, 55, 75]), stop = +(think + brake).toFixed(1);
  return r.int(0, 1)
    ? { q: `A car travels at ${u} m/s. The driver's reaction time is ${tr} s and the braking distance is ${brake} m. What is the total stopping distance?`,
      ans: stop, wrong: [brake - think > 0 ? +(brake - think).toFixed(1) : brake + u, +(u + brake).toFixed(1), think, stop * 2], unit: 'm',
      x: `Thinking distance = ${u} × ${tr} = ${think} m. Stopping distance = ${think} + ${brake} = <b>${stop} m</b>.` }
    : { q: `A vehicle has a total stopping distance of ${stop} m when the thinking distance is ${think} m. What is the braking distance?`,
      ans: brake, wrong: [+(stop + think).toFixed(1), +(stop / think).toFixed(1), think, brake * 2], unit: 'm',
      x: `Braking distance = stopping distance − thinking distance = ${stop} − ${think} = <b>${brake} m</b>.` };
});
eqGen('P1.23-g1', r => {
  const L0 = r.pick([8, 10, 12, 15]), f1 = r.pick([2, 3, 4]), ext1 = r.pick([1.5, 2, 3, 4]), mult = r.pick([2, 3]);
  const f2 = f1 * mult, L2 = L0 + ext1 * mult;
  return { q: `A spring has an unstretched length of ${L0} cm. A ${f1} N load extends it by ${ext1} cm. Assuming Hooke's law still holds, what is the total length of the spring with a ${f2} N load?`,
    ans: L2, wrong: [ext1 * mult, (L0 + ext1) * mult, L0 + ext1, L2 + L0], unit: 'cm',
    x: `Force multiplies by ${mult}, so extension = ${ext1} × ${mult} = ${ext1 * mult} cm. Total length = unstretched ${L0} + ${ext1 * mult} = <b>${L2} cm</b>.` };
});
G('P2.4-g2', r => {
  const apps = [['table lamp', 60, '3 A'], ['television', 150, '3 A'], ['laptop charger', 230, '3 A'], ['toaster', 920, '5 A'], ['hairdryer', 1000, '5 A'], ['kettle', 2300, '13 A'], ['fan heater', 2530, '13 A'], ['iron', 1840, '13 A']];
  const [name, P, right] = r.pick(apps), I = +(P / 230).toFixed(2);
  const all = ['1 A', '3 A', '5 A', '13 A', '30 A'].filter(x => x !== right);
  const o = [right, ...all.slice(0, 3)];
  return { q: `A ${P} W ${name} is connected to the 230 V mains. Standard fuses available are 3 A, 5 A and 13 A. Which fuse should be fitted?`,
    o, x: `Normal current I = P ÷ V = ${P} ÷ 230 = ${I} A. Choose the standard fuse rated just above normal operating current: <b>${right}</b>.` };
}, true);
eqGen('P3.7-g2', r => {
  const v = r.pick([340, 1500]), t = r.pick([0.4, 0.6, 0.8, 1.2, 1.6, 2.0, 2.4]), d = +(v * t / 2).toFixed(1);
  const ctxName = v === 340 ? 'cliffs in air (speed of sound = 340 m/s)' : 'the seabed in water (speed of ultrasound = 1500 m/s)';
  return { q: `A pulse reflects off ${ctxName} and the echo returns after ${t} s. How far away is the reflecting surface?`,
    ans: d, wrong: [+(v * t).toFixed(1), +(v / t).toFixed(1), +(d / 2).toFixed(1), +(v * t * 2).toFixed(1)], unit: 'm',
    x: `The wave travels there and back in ${t} s, so distance = (v × t) ÷ 2 = (${v} × ${t}) ÷ 2 = <b>${R.n(d)} m</b>.` };
}, true);
eqGen('P4.3-g1', r => {
  const tot = r.pick([250, 400, 600, 800, 1200, 2000]), u1 = Math.round(tot * r.pick([0.25, 0.35, 0.4, 0.6])), u2 = Math.round(tot * r.pick([0.1, 0.15, 0.2])), rem = tot - u1 - u2;
  return { q: `A motor receives ${tot} J of electrical energy. It transfers ${u1} J to kinetic energy, ${u2} J to sound and the rest to thermal stores. How much energy is transferred thermally?`,
    ans: rem, wrong: [tot - u1, u1 + u2, tot + u1 + u2, rem / 2], unit: 'J',
    x: `By conservation of energy, total input = total output, so thermal energy = ${tot} − (${u1} + ${u2}) = <b>${rem} J</b>.` };
});
eqGen('P4.15-g1', r => {
  const h = r.pick([0.8, 1.8, 3.2, 5, 7.2, 12.8, 20]), m = r.pick([0.2, 0.5, 1, 2, 4]), v = Math.round(Math.sqrt(2 * 10 * h));
  return r.int(0, 1)
    ? { q: `A ${m} kg ball is dropped from rest from a height of ${h} m (ignore air resistance; g = 10 N/kg). What is its speed just before hitting the ground?`,
      ans: v, wrong: [2 * 10 * h, 10 * h, v / 2, Math.round(Math.sqrt(10 * h)) || 3], unit: 'm/s',
      x: `Loss of GPE = gain in KE: mgh = ½mv², so v = √(2gh) = √(2 × 10 × ${h}) = √${20 * h} = <b>${v} m/s</b>.` }
    : { q: `A ${m} kg stone is thrown vertically upwards at ${v} m/s (ignore air resistance; g = 10 N/kg). What maximum height does it reach?`,
      ans: h, wrong: [v / 10, v * v / 10, h * 2, m * h === h ? h + 5 : m * h], unit: 'm',
      x: `Initial KE = GPE at top: ½mv² = mgh → h = v² ÷ (2g) = ${v * v} ÷ 20 = <b>${h} m</b>.` };
}, true);
G('P7.8-g1', r => {
  const parents = [['Ra', 88, 226, 'Rn', 86, 'Ac', 89, 'Fr'], ['U', 92, 238, 'Th', 90, 'Np', 93, 'Pa'], ['Po', 84, 210, 'Pb', 82, 'At', 85, 'Bi'], ['C', 6, 14, 'Be', 4, 'N', 7, 'B'], ['Sr', 38, 90, 'Kr', 36, 'Y', 39, 'Rb'], ['Am', 95, 241, 'Np', 93, 'Cm', 96, 'Pu']];
  const [pEl, z, a, aEl, az, bEl, bz, mEl] = r.pick(parents), alpha = z > 50 ? r.int(0, 1) : 0;
  const nuc = (A, Z, E) => `<span class="nuc"><sup>${A}</sup><sub>${Z}</sub>${E}</span>`;
  if (alpha) {
    const right = nuc(a - 4, az, aEl);
    return { q: `Nucleus ${nuc(a, z, pEl)} decays by emitting an alpha (α) particle. Which daughter nucleus is formed?`,
      o: [right, nuc(a, bz, bEl), nuc(a - 2, az, aEl), nuc(a - 4, z, pEl)],
      x: `An α particle is <span class="nuc"><sup>4</sup><sub>2</sub>He</span>: mass number drops by 4 (${a} → ${a - 4}) and proton number drops by 2 (${z} → ${az}), giving <b>${right}</b>.` };
  }
  const right = nuc(a, bz, bEl);
  return { q: `Nucleus ${nuc(a, z, pEl)} decays by emitting a beta (β⁻) particle. Which daughter nucleus is formed?`,
    o: [right, nuc(a, z - 1, mEl), nuc(a - 1, bz, bEl), nuc(a - 4, az, aEl)],
    x: `In β⁻ decay a neutron turns into a proton + electron: mass number stays ${a} and proton number increases by 1 (${z} → ${bz}), giving <b>${right}</b>.` };
}, true);
eqGen('P7.13-g2', r => {
  const bg = r.pick([15, 20, 25, 30]), a0 = r.pick([160, 240, 320, 400, 480]), k = r.pick([2, 3]), hl = r.pick([4, 5, 6, 10]);
  const r0 = a0 + bg, rEnd = a0 / (2 ** k) + bg;
  return { q: `A detector measures a background count rate of ${bg} counts/min. With a radioactive source of half-life ${hl} hours in place, the initial reading is ${r0} counts/min. What reading will the detector show after ${hl * k} hours?`,
    ans: rEnd, wrong: [r0 / (2 ** k), a0 / (2 ** k), (r0 - bg) / k + bg, rEnd + bg], unit: 'counts/min',
    x: `Subtract background first: source count = ${r0} − ${bg} = ${a0}. After ${k} half-lives: ${a0} ÷ ${2 ** k} = ${a0 / (2 ** k)}. Add background back: ${a0 / (2 ** k)} + ${bg} = <b>${rEnd} counts/min</b>.` };
}, true);

/* ---------- Wave 4 expansion: 15 dynamic calculation/data generators ---------- */
G('B2.16-g2', r => {
  if (r.int(0, 1)) {
    const l1 = r.pick([1, 2, 3]), k = r.pick([2, 3, 4]), l2 = l1 * k;
    return { q: `Agar Cube A has sides of ${l1} cm and Agar Cube B has sides of ${l2} cm. How many times greater is the surface area to volume ratio (SA : V) of Cube A compared with Cube B?`,
      o: R.opts(k, [k * k, k * k * k, k + 3, k * 3], 'times'),
      x: `Cube A has SA : V = ${R.n(6 / l1)} : 1 and Cube B has SA : V = ${R.n(6 / l2)} : 1. Dividing gives (${R.n(6 / l1)}) ÷ (${R.n(6 / l2)}) = <b>${k} times</b> greater (SA : V scales inversely with side length).` };
  }
  const [a, b] = r.pick([[2, 2], [4, 2], [4, 4], [6, 2], [5, 2], [6, 3]]);
  const sa = 2 * (a * b + a + b), vol = a * b, g = gcd(sa, vol), right = `${sa / g} : ${vol / g}`;
  const half = a * b + a + b, gh = gcd(half, vol);
  const cands = [`${vol / g} : ${sa / g}`, `${half / gh} : ${vol / gh}`, `6 : ${a}`, `${a} : 1`, `2 : 1`, `5 : 1`].filter(w => w !== right);
  return { q: `A flattened model cell is a cuboid measuring ${a} mm × ${b} mm × 1 mm. What is its simplest surface area to volume ratio (SA : V)?`,
    o: [right, ...[...new Set(cands)].slice(0, 3)],
    x: `Surface area = 2(${a}×${b} + ${a}×1 + ${b}×1) = ${sa} mm². Volume = ${a}×${b}×1 = ${vol} mm³. Simplest ratio ${sa} : ${vol} = <b>${right}</b>.` };
}, true);
eqGen('B2.24-g1', r => {
  const [mw, dT] = r.pick([[20, 10], [20, 15], [20, 20], [20, 25], [20, 30], [40, 10], [40, 20], [50, 10], [50, 20], [50, 30]]);
  const mf = r.pick([0.5, 1.0, 1.5, 2.0]);
  const t1 = r.pick([18, 20, 21, 22]), t2 = t1 + dT, food = r.pick(['biscuit', 'cracker', 'dry pasta', 'oatcake']);
  const Q = mw * 4.2 * dT, perG = Q / mf;
  return { q: `Burning ${mf.toFixed(1)} g of ${food} heats ${mw} g of water from ${t1} °C to ${t2} °C (c = 4.2 J/g °C). What is the energy released per gram of ${food}?`,
    ans: perG, wrong: [Q, Q * mf, mf * 4.2 * dT, mw * dT / mf, perG * 10], unit: 'J/g',
    x: `ΔT = ${t2} − ${t1} = ${dT} °C. Heat to water = ${mw} × 4.2 × ${dT} = ${R.n(Q)} J. Energy per gram = ${R.n(Q)} ÷ ${mf.toFixed(1)} = <b>${R.n(perG)} J/g</b>.` };
}, true);
G('B3.25-g2', r => {
  const cases = [
    ['Two heterozygous carrier parents (Aa × Aa)', 'heterozygous (Aa)', 50, 'AA, Aa, Aa, aa → 2 out of 4 (50%)'],
    ['Two heterozygous carrier parents (Aa × Aa)', 'homozygous dominant (AA)', 25, 'AA, Aa, Aa, aa → 1 out of 4 (25%)'],
    ['Two heterozygous carrier parents (Aa × Aa)', 'homozygous recessive (aa)', 25, 'AA, Aa, Aa, aa → 1 out of 4 (25%)'],
    ['A homozygous dominant parent (AA) and a heterozygous parent (Aa)', 'homozygous recessive (aa)', 0, 'AA, AA, Aa, Aa → 0 out of 4 (0%)'],
    ['A homozygous dominant parent (AA) and a heterozygous parent (Aa)', 'heterozygous (Aa)', 50, 'AA, AA, Aa, Aa → 2 out of 4 (50%)'],
    ['A homozygous dominant parent (AA) and a homozygous recessive parent (aa)', 'heterozygous (Aa)', 100, 'All 4 outcomes are Aa (100%)'],
    ['A heterozygous parent (Bb) and a homozygous recessive parent (bb)', 'heterozygous (Bb)', 50, 'Bb, Bb, bb, bb → 2 out of 4 (50%)']
  ];
  const [parents, target, pct, why] = r.pick(cases);
  if (pct === 0 || pct === 100 || r.int(0, 1)) {
    const pool = ['0%', '25%', '50%', '75%', '100%'].filter(v => v !== `${pct}%`);
    return { q: `${parents} are crossed. What is the percentage probability that an offspring is ${target}?`,
      o: [`${pct}%`, ...pool.slice(0, 3)],
      x: `Punnett square gives ${why}, so the probability is <b>${pct}%</b>.` };
  }
  const tot = r.pick([40, 80, 120, 160, 200]), ans = tot * pct / 100;
  return { q: `${parents} produce ${tot} offspring. How many offspring are expected to be ${target}?`,
    o: R.opts(ans, [tot * (100 - pct) / 100, tot * (pct === 50 ? 0.25 : 0.5), tot * (pct === 25 ? 0.75 : 0.125), tot], ''),
    x: `Punnett square gives ${why}, so ${pct}% of ${tot} = <b>${ans}</b> offspring.` };
}, true);
G('B4.9-g2', r => {
  if (r.int(0, 1)) {
    const e0 = r.pick([5000, 10000, 20000, 50000, 100000]), p1 = r.pick([10, 12, 15]), p2 = r.pick([10, 15, 20]);
    const e1 = e0 * p1 / 100, e2 = e1 * p2 / 100;
    return { q: `Producers store ${R.n(e0)} kJ of energy. ${p1}% is transferred to primary consumers and ${p2}% of that reaches secondary consumers. How much energy reaches secondary consumers?`,
      o: R.opts(e2, [e1, e0 * (p1 + p2) / 100, e2 * 10, e2 / 10], 'kJ'),
      x: `Primary consumers receive ${p1}% of ${R.n(e0)} = ${R.n(e1)} kJ. Secondary consumers receive ${p2}% of ${R.n(e1)} = <b>${R.n(e2)} kJ</b>.` };
  }
  const ing = r.pick([400, 500, 800, 1000, 2000]), pct = r.pick([5, 8, 10, 12, 15]), bio = ing * pct / 100, eg = ing * 0.5, resp = ing - eg - bio;
  return { q: `Caterpillars eat ${R.n(ing)} kJ of leaves. ${R.n(eg)} kJ is lost in faeces and ${R.n(resp)} kJ is lost in respiration, with the rest forming new biomass. What percentage becomes new biomass?`,
    o: R.opts(pct, [100 - pct, Math.round(resp / ing * 100), 50, pct * 2], '%').map(v => v.replace(' %', '%')),
    x: `New biomass = ${R.n(ing)} − (${R.n(eg)} + ${R.n(resp)}) = ${R.n(bio)} kJ. Efficiency = (${R.n(bio)} ÷ ${R.n(ing)}) × 100 = <b>${pct}%</b>.` };
}, true);

G('C1.17-g2', r => {
  if (r.int(0, 1)) {
    const sets = [['copper', 63, 65, 69], ['bromine', 79, 81, 51], ['silver', 107, 109, 52], ['rubidium', 85, 87, 72], ['antimony', 121, 123, 57], ['iridium', 191, 193, 37], ['lithium', 6, 7, 8], ['gallium', 69, 71, 60]];
    const [el, m1, m2, p1] = r.pick(sets), p2 = 100 - p1, ar = (p1 * m1 + p2 * m2) / 100, f = v => v.toFixed(1);
    const cands = [f((m1 + m2) / 2), f((p2 * m1 + p1 * m2) / 100), f(ar + 0.4), f(ar - 0.4), f(m1), f(m2)].filter(v => v !== f(ar));
    return { q: `A natural sample of ${el} contains ${p1}% ${el}-${m1} and ${p2}% ${el}-${m2}. Calculate its relative atomic mass (Ar) to 1 decimal place.`,
      o: [f(ar), ...[...new Set(cands)].slice(0, 3)],
      x: `Ar = (${p1} × ${m1} + ${p2} × ${m2}) ÷ 100 = ${p1 * m1 + p2 * m2} ÷ 100 = <b>${f(ar)}</b> (closer to ${p1 > p2 ? el + '-' + m1 : el + '-' + m2}).` };
  }
  const sets = [['chlorine', 35, 37, 3, 1], ['boron', 10, 11, 1, 4], ['rubidium', 85, 87, 7, 3], ['lithium', 6, 7, 1, 9], ['copper', 63, 65, 7, 3]];
  const [el, m1, m2, a, b] = r.pick(sets), tot = a + b, ar = (a * m1 + b * m2) / tot, f = v => v.toFixed(1);
  const cands = [f((m1 + m2) / 2), f((b * m1 + a * m2) / tot), f(ar + 0.5), f(ar - 0.5), f(m1)].filter(v => v !== f(ar));
  return { q: `Isotopes ${el}-${m1} and ${el}-${m2} occur in the relative ratio ${a} : ${b}. What is the relative atomic mass (Ar) of ${el} to 1 decimal place?`,
    o: [f(ar), ...[...new Set(cands)].slice(0, 3)],
    x: `Total parts = ${a} + ${b} = ${tot}. Ar = (${a} × ${m1} + ${b} × ${m2}) ÷ ${tot} = <b>${f(ar)}</b>.` };
}, true);
G('C1.26-g2', r => {
  const items = [
    ['magnesium nitrate', 'Mg(NO₃)₂', { Mg: 1, N: 2, O: 6 }, 86, 134],
    ['calcium nitrate', 'Ca(NO₃)₂', { Ca: 1, N: 2, O: 6 }, 102, 150],
    ['copper(II) nitrate', 'Cu(NO₃)₂', { Cu: 1, N: 2, O: 6 }, 125.5, 173.5],
    ['zinc nitrate', 'Zn(NO₃)₂', { Zn: 1, N: 2, O: 6 }, 127, 175],
    ['ammonium sulfate', '(NH₄)₂SO₄', { N: 2, H: 8, S: 1, O: 4 }, 114, 118],
    ['ammonium carbonate', '(NH₄)₂CO₃', { N: 2, H: 8, C: 1, O: 3 }, 78, 82],
    ['aluminium sulfate', 'Al₂(SO₄)₃', { Al: 2, S: 3, O: 12 }, 150, 278],
    ['iron(III) hydroxide', 'Fe(OH)₃', { Fe: 1, O: 3, H: 3 }, 73, 75],
    ['magnesium hydroxide', 'Mg(OH)₂', { Mg: 1, O: 2, H: 2 }, 41, 42],
    ['iron(III) sulfate', 'Fe₂(SO₄)₃', { Fe: 2, S: 3, O: 12 }, 208, 336],
    ['aluminium hydroxide', 'Al(OH)₃', { Al: 1, O: 3, H: 3 }, 44, 46],
    ['hydrated copper(II) sulfate', 'CuSO₄·5H₂O', { Cu: 1, S: 1, O: 9, H: 10 }, 177.5, 159.5]
  ];
  const [name, sym, counts, t1, t2] = r.pick(items);
  const m = Object.entries(counts).reduce((s, [e, n]) => s + AR[e] * n, 0);
  const arStr = Object.keys(counts).map(e => `${e} = ${AR[e]}`).join(', ');
  return { q: `What is the relative formula mass (Mr) of ${name}, ${sym}? (${arStr})`,
    o: R.opts(m, [t1, t2, m + 16, m - 16], ''),
    x: `Multiply every atom inside brackets by the outer subscript: ${Object.entries(counts).map(([e, n]) => (n > 1 ? n + ' × ' : '') + AR[e]).join(' + ')} = <b>${R.n(m)}</b>.` };
}, true);
eqGen('C1.28-g2', r => {
  const mode = r.int(0, 2);
  if (mode === 0) {
    const c = r.pick(CMPDS), m = mr(c), mol = r.pick([0.1, 0.2, 0.25, 0.5, 2, 3]), mass = +(mol * m).toFixed(2);
    return { q: `Calculate the number of moles in ${R.n(mass)} g of ${c[0]}, ${c[1]}. (${arList(c)})`,
      ans: mol, wrong: [mass * m, m / mass, mol * 10, mol / 10], unit: 'mol',
      x: `First find Mr(${c[1]}) = ${R.n(m)}. Then moles = mass ÷ Mr = ${R.n(mass)} ÷ ${R.n(m)} = <b>${R.n(mol)} mol</b>.` };
  }
  if (mode === 1) {
    const c = r.pick(CMPDS), m = mr(c), mol = r.pick([0.2, 0.25, 0.5, 2, 4]), mass = +(mol * m).toFixed(2);
    return { q: `A ${R.n(mol)} mol sample of an unknown substance has a mass of ${R.n(mass)} g. What is its relative formula mass (Mr)?`,
      ans: m, wrong: [mass * mol, mol / mass, m * 2, m / 2], unit: '',
      x: `Rearranging moles = mass ÷ Mr gives Mr = mass ÷ moles = ${R.n(mass)} ÷ ${R.n(mol)} = <b>${R.n(m)}</b>.` };
  }
  const [name, sym, m] = r.pick([['calcium carbonate', 'CaCO₃', 100], ['magnesium oxide', 'MgO', 40], ['sodium hydroxide', 'NaOH', 40], ['iron(III) oxide', 'Fe₂O₃', 160]]);
  const mol = r.pick([5, 10, 20, 25, 50]), kg = +(mol * m / 1000).toFixed(2);
  return { q: `How many moles are contained in ${R.n(kg)} kg of ${name}, ${sym} (Mr = ${m})?`,
    ans: mol, wrong: [mol / 1000, kg * m, mol * 10, mol / 10], unit: 'mol',
    x: `Convert mass to grams first: ${R.n(kg)} kg = ${R.n(kg * 1000)} g. Moles = ${R.n(kg * 1000)} ÷ ${m} = <b>${mol} mol</b>.` };
}, true);
G('C4.17-g2', r => {
  const f = (c, h) => `C${sub(c)}H${sub(h)}`;
  if (r.int(0, 1)) {
    const nTot = r.pick([10, 12, 14, 15, 16]), nEne = r.pick([2, 3, 4, 5, 6]), nAlk = nTot - nEne;
    const right = f(nAlk, 2 * nAlk + 2);
    const wrong = [f(nAlk, 2 * nAlk), f(nAlk, 2 * nAlk - 2), f(nAlk + 1, 2 * (nAlk + 1) + 2), f(nAlk - 1, 2 * (nAlk - 1) + 2)].filter(w => w !== right);
    return { q: `Cracking breaks one molecule of ${f(nTot, 2 * nTot + 2)} into ${f(nEne, 2 * nEne)} and one shorter alkane. What is the formula of the alkane?`,
      o: [right, ...[...new Set(wrong)].slice(0, 3)],
      x: `Conserve atoms: C = ${nTot} − ${nEne} = ${nAlk}; H = ${2 * nTot + 2} − ${2 * nEne} = ${2 * nAlk + 2} → <b>${right}</b> (fits CₙH₂ₙ₊₂).` };
  }
  const [nTot, nAlk, nEne] = r.pick([[10, 6, 2], [12, 8, 2], [12, 6, 3], [14, 8, 3], [14, 6, 4], [16, 8, 4], [16, 10, 3]]);
  const right = f(nEne, 2 * nEne);
  const wrong = [f(2 * nEne, 4 * nEne), f(nEne, 2 * nEne + 2), f(nEne + 1, 2 * (nEne + 1)), f(nEne, 2 * nEne - 2)].filter(w => w !== right);
  return { q: `Balance this cracking equation: ${f(nTot, 2 * nTot + 2)} → ${f(nAlk, 2 * nAlk + 2)} + 2 × [?]. What is the molecular formula of the alkene?`,
    o: [right, ...[...new Set(wrong)].slice(0, 3)],
    x: `Remaining atoms = ${nTot - nAlk} C and ${2 * nTot + 2 - (2 * nAlk + 2)} H, shared equally between 2 alkene molecules → <b>${right}</b>.` };
}, true);
G('C4.24-g2', r => {
  const f = (c, h) => `C${sub(c)}H${sub(h)}`;
  if (r.int(0, 1)) {
    const n = r.pick([2, 3, 4, 5, 6, 7, 8]), mrVal = 14 * n, right = f(n, 2 * n);
    const wrong = [f(n, 2 * n + 2), f(n + 1, 2 * (n + 1)), n > 2 ? f(n - 1, 2 * (n - 1)) : f(4, 8), f(n, 2 * n - 2)].filter(w => w !== right);
    return { q: `An alkene (general formula CₙH₂ₙ) has a relative molecular mass (Mr) of ${mrVal}. What is its molecular formula? (C = 12, H = 1)`,
      o: [right, ...[...new Set(wrong)].slice(0, 3)],
      x: `Each CH₂ unit has mass 12 + 2 = 14. Number of carbons n = ${mrVal} ÷ 14 = ${n}, giving <b>${right}</b>.` };
  }
  const n = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 10]), right = f(n, 2 * n);
  const wrong = [f(n, 2 * n + 2), f(n, 2 * n - 2), f(n, n + 2), f(n + 1, 2 * n)].filter(w => w !== right);
  return { q: `Which molecular formula represents an alkene with one C=C double bond and ${n} carbon atoms?`,
    o: [right, ...[...new Set(wrong)].slice(0, 3)],
    x: `Alkenes have general formula CₙH₂ₙ, so ${n} carbon atoms pair with 2 × ${n} = ${2 * n} hydrogen atoms → <b>${right}</b>.` };
}, true);

G('P1.6-g2', r => {
  if (r.int(0, 1)) {
    const aMag = r.pick([0.5, 1, 1.5, 2, 2.5, 3, 4, 5]), t = r.pick([2, 4, 5, 6, 8, 10]), v = r.pick([0, 2, 4, 5, 6]), u = v + aMag * t;
    const ans = `−${R.n(aMag)} m/s²`;
    return { q: `A vehicle slows down uniformly from ${R.n(u)} m/s to ${v} m/s in ${t} s. What is its acceleration?`,
      o: [ans, `+${R.n(aMag)} m/s²`, `−${R.n(aMag)} m/s`, `+${R.n(aMag)} m/s`],
      x: `a = (v − u) ÷ t = (${v} − ${R.n(u)}) ÷ ${t} = <b>${ans}</b> (negative because velocity decreases; unit is m/s²).` };
  }
  const u = r.pick([4, 5, 6, 8, 10, 12]), a = r.pick([1.5, 2, 2.5, 3, 4]), t = r.pick([2, 4, 5, 6, 8]), v = u + a * t;
  return { q: `A train travels at ${u} m/s and accelerates uniformly at ${a} m/s² for ${t} s. What is its final velocity?`,
    o: R.opts(v, [a * t, u + a / t, u * a * t, v + u], 'm/s'),
    x: `v = u + (a × t) = ${u} + (${a} × ${t}) = ${u} + ${R.n(a * t)} = <b>${R.n(v)} m/s</b> (remember to add initial velocity u).` };
}, true);
eqGen('P1.17-g2', r => {
  const m = r.pick([20, 40, 80, 400, 800, 1200, 1600]), a = r.pick([1.5, 2, 2.5, 3, 4]), fNet = m * a;
  const fDrag = Math.round(fNet * r.pick([0.25, 0.5])), fDrive = fNet + fDrag, art = m === 80 || m === 800 ? 'An' : 'A';
  if (r.int(0, 1)) return { q: `${art} ${R.n(m)} kg vehicle has a forward driving force of ${R.n(fDrive)} N and an opposing drag force of ${R.n(fDrag)} N. What is its acceleration?`,
    ans: a, wrong: [fDrive / m, (fDrive + fDrag) / m, fDrag / m, a * 2], unit: 'm/s²',
    x: `Resultant force = ${R.n(fDrive)} − ${R.n(fDrag)} = ${R.n(fNet)} N. Then a = F ÷ m = ${R.n(fNet)} ÷ ${R.n(m)} = <b>${R.n(a)} m/s²</b>.` };
  return { q: `${art} ${R.n(m)} kg vehicle accelerates at ${R.n(a)} m/s² against an opposing drag force of ${R.n(fDrag)} N. What forward driving force is needed?`,
    ans: fDrive, wrong: [fNet, fNet - fDrag > 0 ? fNet - fDrag : fDrive * 2, fDrive + fDrag, fNet * 2], unit: 'N',
    x: `Resultant force needed = m × a = ${R.n(m)} × ${R.n(a)} = ${R.n(fNet)} N. Driving force = ${R.n(fNet)} + ${R.n(fDrag)} = <b>${R.n(fDrive)} N</b>.` };
}, true);
eqGen('P2.5-g2', r => {
  const V = r.pick([6, 12, 24, 230]), I = r.pick([0.5, 1.5, 2, 2.5, 3, 4, 5]), mins = r.pick([2, 3, 4, 5, 10]), t = mins * 60, E = I * V * t;
  if (r.int(0, 1)) return { q: `A ${V} V appliance draws ${I} A for ${mins} minutes. How much electrical energy is transferred?`,
    ans: E, wrong: [I * V * mins, I * V, E / 10, I * t], unit: 'J',
    x: `Convert time to seconds: t = ${mins} × 60 = ${t} s. E = I × V × t = ${I} × ${V} × ${t} = <b>${R.n(E)} J</b>.` };
  return { q: `A ${V} V heater transfers ${R.n(E)} J of energy in ${mins} minutes. What current does it draw?`,
    ans: I, wrong: [E / (V * mins), E / V, I * 2, I / 2], unit: 'A',
    x: `Convert time to seconds: t = ${mins} × 60 = ${t} s. I = E ÷ (V × t) = ${R.n(E)} ÷ (${V} × ${t}) = <b>${I} A</b>.` };
}, true);
eqGen('P2.15-g2', r => {
  const iMa = r.pick([100, 200, 250, 400, 500, 600, 800]), I = iMa / 1000, mins = r.pick([2, 3, 4, 5, 10, 15]), t = mins * 60, Q = +(I * t).toFixed(2);
  if (r.int(0, 1)) return { q: `A current of ${iMa} mA flows through a circuit for ${mins} minutes. How much charge flows?`,
    ans: Q, wrong: [iMa * t, I * mins, iMa * mins, Q * 10], unit: 'C',
    x: `Convert units: I = ${iMa} mA = ${I} A and t = ${mins} × 60 = ${t} s. Q = I × t = ${I} × ${t} = <b>${R.n(Q)} C</b>.` };
  return { q: `A charge of ${R.n(Q)} C passes through a sensor in ${mins} minutes. What is the current in milliamps (mA)?`,
    ans: iMa, wrong: [I, Q / mins, iMa * 60, iMa / 10], unit: 'mA',
    x: `t = ${mins} × 60 = ${t} s. I = Q ÷ t = ${R.n(Q)} ÷ ${t} = ${I} A = <b>${iMa} mA</b>.` };
}, true);
G('P5.17-g2', r => {
  const pts = [['liquid nitrogen boiling', -196], ['dry ice subliming', -78], ['Mars at night', -73], ['a domestic freezer', -18], ['Antarctica in winter', -60], ['absolute zero', -273], ['liquid oxygen boiling', -183], ['outer space background', -270], ['melting ice', 0], ['liquid helium boiling', -269]];
  const [ctx, c] = r.pick(pts), k = c + 273;
  const cs = v => (v < 0 ? '−' + Math.abs(v) : String(v)) + ' °C', ks = v => v + ' K';
  const uniq = (first, cands) => { const o = [first]; for (const s of cands) if (!o.includes(s) && o.length < 4) o.push(s); return o; };
  if (r.int(0, 1)) return { q: `The temperature of ${ctx} is ${cs(c)}. What is this temperature on the Kelvin scale?`,
    o: uniq(ks(k), [ks(Math.abs(c - 273)), ks(Math.abs(c)), ks(k + 100), ks(k + 273), ks(k + 50)]),
    x: `K = °C + 273 = ${c < 0 ? '−' + Math.abs(c) : c} + 273 = <b>${k} K</b> (0 K = −273 °C is the lowest possible temperature).` };
  return { q: `The temperature of ${ctx} is ${k} K. What is this temperature in °C?`,
    o: uniq(cs(c), [cs(k + 273), cs(k), cs(-c), cs(c - 100), cs(c + 100)]),
    x: `°C = K − 273 = ${k} − 273 = <b>${cs(c)}</b>.` };
}, true);
eqGen('P8.6-g2', r => {
  const [name, rKm, tLab, tS] = r.pick([
    ['A low-Earth satellite', 6800, '95 minutes', 95 * 60],
    ['A weather satellite', 7200, '100 minutes', 100 * 60],
    ['A polar-orbiting satellite', 7000, '98 minutes', 98 * 60],
    ['A navigation satellite', 26600, '12 hours', 12 * 3600],
    ['A geostationary satellite', 42200, '24 hours', 24 * 3600],
    ['A Mars orbiter', 4000, '120 minutes', 120 * 60]
  ]);
  const rM = rKm * 1000, v = 2 * Math.PI * rM / tS;
  if (r.int(0, 1)) return { q: `${name} has an orbital radius of ${R.n(rKm)} km and an orbital period of ${tLab}. What is its orbital speed in m/s?`,
    ans: v, wrong: [2 * Math.PI * rKm / tS, rM / tS, Math.PI * rM / tS, 2 * Math.PI * rM / (tS / 60)], unit: 'm/s',
    x: `Convert units: r = ${R.n(rM)} m and T = ${R.n(tS)} s. v = 2πr ÷ T = 2 × π × ${R.n(rM)} ÷ ${R.n(tS)} = <b>${R.n(v)} m/s</b>.` };
  const vR = Math.round(v), T = 2 * Math.PI * rM / vR;
  return { q: `${name} orbits at a radius of ${R.n(rKm)} km with an orbital speed of ${R.n(vR)} m/s. What is its orbital time period in seconds?`,
    ans: T, wrong: [rM / vR, Math.PI * rM / vR, 2 * Math.PI * rKm / vR, T * 2], unit: 's',
    x: `Convert r = ${R.n(rM)} m. T = 2πr ÷ v = 2 × π × ${R.n(rM)} ÷ ${R.n(vR)} = <b>${R.n(T)} s</b>.` };
}, true);

/* ---------- Wave 5 expansion: 18 Level 3 calculation, data-table & practical generators ---------- */
G('B2.19-g1', r => {
  const mode = r.int(0, 2);
  if (mode === 0) {
    const gMol = r.pick([0.5, 1.5, 2, 2.5, 3, 4, 5]), o2 = gMol * 6;
    return { q: `The balanced equation for photosynthesis is 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂. How many moles of oxygen (O₂) are produced when ${R.n(gMol)} mol of glucose (C₆H₁₂O₆) is made?`,
      o: R.opts(o2, [gMol, gMol * 12, gMol * 3, gMol * 2], 'mol'),
      x: `The balanced ratio of glucose to O₂ is 1 : 6, so ${R.n(gMol)} × 6 = <b>${R.n(o2)} mol</b>.` };
  }
  if (mode === 1) {
    const gMol = r.pick([0.5, 1, 1.5, 2, 2.5, 3, 4]), co2 = gMol * 6;
    return { q: `The balanced equation for photosynthesis is 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂. How many moles of glucose (C₆H₁₂O₆) are made from ${R.n(co2)} mol of carbon dioxide (CO₂) with excess water?`,
      o: R.opts(gMol, [co2, co2 * 6, gMol * 2, gMol / 2], 'mol'),
      x: `6 mol of CO₂ produce 1 mol of glucose, so ${R.n(co2)} ÷ 6 = <b>${R.n(gMol)} mol</b>.` };
  }
  const resp = r.pick([2, 3, 4, 5, 6]), net = r.pick([8, 10, 12, 14, 15, 18, 20]), gross = net + resp;
  return { q: `In the dark, a pondweed shoot takes up ${resp} cm³/h of oxygen for respiration. In bright light at the same temperature, it has a net release of ${net} cm³/h of oxygen. What is the total rate of oxygen production by photosynthesis?`,
    o: R.opts(gross, [net - resp, net, net + 2 * resp, resp, net * 2], 'cm³/h'),
    x: `Plants respire in the light too, so photosynthesis must replace the ${resp} cm³/h used in respiration plus the ${net} cm³/h net release: ${net} + ${resp} = <b>${gross} cm³/h</b>.` };
}, true);
G('B2.20-g1', r => {
  if (r.int(0, 1)) {
    const [d1, d2, k] = r.pick([[10, 20, 4], [10, 30, 9], [15, 30, 4], [20, 40, 4], [10, 40, 16], [15, 45, 9], [20, 60, 9]]);
    const r2 = r.pick([4, 5, 6, 8, 10]), r1 = r2 * k, fac = d2 / d1;
    return { q: `A lamp ${d1} cm from pondweed gives ${r1} bubbles/min. Assuming light intensity is limiting and obeys the inverse-square law (I ∝ 1/d²), what rate is expected when the lamp is moved to ${d2} cm?`,
      o: R.opts(r2, [r1 / fac, r2 / 2, r1 * fac, r2 * 3], 'bubbles/min'),
      x: `Distance multiplies by ${fac}, so light intensity falls by ${fac}² = ${k} times. Expected rate = ${r1} ÷ ${k} = <b>${r2} bubbles/min</b> (not linear ÷ ${fac}).` };
  }
  const [tLab, mins] = r.pick([['1.5 minutes', 1.5], ['2.5 minutes', 2.5], ['3 minutes', 3], ['90 seconds', 1.5], ['150 seconds', 2.5], ['180 seconds', 3]]);
  const rate = r.pick([12, 16, 20, 24, 28, 32, 36, 40]), tot = Math.round(rate * mins);
  return { q: `At a fixed light intensity, submerged pondweed releases ${tot} oxygen bubbles in ${tLab}. What is the mean rate of photosynthesis in bubbles per minute?`,
    o: R.opts(rate, [tot * mins, tot, +(tot / (mins * 60)).toFixed(2), rate * 2], 'bubbles/min'),
    x: `${tLab.includes('seconds') ? `Convert time to minutes: ${mins * 60} s ÷ 60 = ${mins} min. ` : ''}Mean rate = ${tot} ÷ ${mins} = <b>${rate} bubbles/min</b>.` };
}, true);
eqGen('B2.37-g1', r => {
  if (r.int(0, 1)) {
    const gMol = r.pick([0.25, 0.5, 1.5, 2, 2.5, 3, 4, 5]), o2 = gMol * 6;
    const [gas, verb] = r.pick([['oxygen (O₂)', 'required'], ['carbon dioxide (CO₂)', 'produced'], ['water (H₂O)', 'produced']]);
    return { q: `Aerobic respiration follows C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O. How many moles of ${gas} are ${verb} when ${R.n(gMol)} mol of glucose is completely respired?`,
      ans: o2, wrong: [gMol, gMol * 12, gMol * 3, gMol * 2], unit: 'mol',
      x: `From the balanced equation, the ratio of glucose to ${gas} is 1 : 6, so ${R.n(gMol)} × 6 = <b>${R.n(o2)} mol</b>.` };
  }
  const gMol = r.pick([0.1, 0.2, 0.25, 0.5, 1, 2]), mGluc = +(gMol * 180).toFixed(1), o2 = gMol * 6;
  return { q: `Aerobic respiration is C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O. A tissue respires ${R.n(mGluc)} g of glucose (Mr = 180). How many moles of oxygen (O₂) are used?`,
    ans: o2, wrong: [gMol, gMol * 12, mGluc * 6, gMol * 3], unit: 'mol',
    x: `Moles of glucose = ${R.n(mGluc)} ÷ 180 = ${R.n(gMol)} mol. By the 1 : 6 ratio, moles of O₂ = ${R.n(gMol)} × 6 = <b>${R.n(o2)} mol</b>.` };
}, true);
G('B2.66-g2', r => {
  if (r.int(0, 1)) {
    const [rest, peak, pct, rec] = r.pick([[60, 135, 125, 90], [60, 150, 150, 96], [64, 144, 125, 92], [64, 160, 150, 100], [70, 154, 120, 98], [72, 162, 125, 104], [75, 165, 120, 105], [80, 180, 125, 110], [80, 200, 150, 116], [50, 120, 140, 75], [50, 130, 160, 80]]);
    const inc = peak - rest;
    return { q: `An athlete's heart rate is ${rest} bpm at rest, rises to ${peak} bpm at peak exercise, and drops to ${rec} bpm after 2 minutes of recovery. What is the percentage increase from rest to peak exercise?`,
      o: R.opts(pct, [+((inc / peak) * 100).toFixed(1), inc, Math.round((peak / rest) * 100), +(((rec - rest) / rest) * 100).toFixed(1)], '%').map(v => v.replace(' %', '%')),
      x: `Increase = ${peak} − ${rest} = ${inc} bpm. Percentage increase = (${inc} ÷ ${rest}) × 100 = <b>${pct}%</b> (divide by resting rate, not peak rate).` };
  }
  const [rest, peak, rec, pct] = r.pick([[60, 160, 96, 40], [64, 160, 112, 30], [60, 150, 90, 40], [65, 150, 105, 30], [70, 180, 108, 40], [72, 180, 126, 30], [70, 200, 110, 45], [75, 200, 130, 35], [68, 160, 104, 35], [62, 140, 84, 40], [66, 140, 98, 30]]);
  const drop = peak - rec;
  return { q: `After sprinting, a student's heart rate peaks at ${peak} bpm (resting rate ${rest} bpm) and falls to ${rec} bpm after 3 minutes of recovery. What is the percentage decrease from peak to recovery?`,
    o: R.opts(pct, [drop, +((drop / rec) * 100).toFixed(1), 100 - pct, +(((peak - rest) / peak) * 100).toFixed(1)], '%').map(v => v.replace(' %', '%')),
    x: `Drop = ${peak} − ${rec} = ${drop} bpm. Percentage decrease = (${drop} ÷ ${peak}) × 100 = <b>${pct}%</b> (always divide by the starting peak value).` };
}, true);
G('B5.2-g1', r => {
  const crop = r.pick(['tomatoes', 'cucumbers', 'peppers', 'lettuce', 'strawberries']);
  if (r.int(0, 1)) {
    const [oldY, pct] = r.pick([[40, 25], [40, 35], [50, 24], [50, 36], [60, 25], [60, 35], [80, 15], [80, 25], [80, 35], [120, 25], [160, 15], [200, 18], [200, 27]]);
    const newY = Math.round(oldY * (1 + pct / 100)), factor = r.pick(['increasing carbon dioxide concentration', 'raising the temperature towards the optimum', 'using paraffin heaters to raise temperature and CO₂']);
    return { q: `A grower increases the yield of glasshouse ${crop} from ${oldY} kg to ${newY} kg by ${factor}. What is the percentage increase in crop yield?`,
      o: R.opts(pct, [+(((newY - oldY) / newY) * 100).toFixed(1), newY - oldY, Math.round((newY / oldY) * 100), +(pct / 2).toFixed(1)], '%').map(v => v.replace(' %', '%')),
      x: `Increase = ${newY} − ${oldY} = ${newY - oldY} kg. Percentage increase = (${newY - oldY} ÷ ${oldY}) × 100 = <b>${pct}%</b> (divide by the original yield).` };
  }
  const [oldY, pct] = r.pick([[40, 25], [50, 20], [50, 40], [60, 25], [80, 25], [80, 50], [100, 25], [120, 25], [150, 20], [200, 25]]);
  const newY = Math.round(oldY * (1 + pct / 100)), mult = 1 + pct / 100;
  return { q: `Enriching a glasshouse with carbon dioxide increases the ${crop} harvest by ${pct}% to a new yield of ${newY} kg. What was the original yield before CO₂ enrichment?`,
    o: R.opts(oldY, [+(newY * (1 - pct / 100)).toFixed(1), newY - pct, +(newY * mult).toFixed(1), +(newY / (pct / 100)).toFixed(1)], 'kg'),
    x: `The new yield is ${100 + pct}% of the original, so original yield = ${newY} ÷ ${R.n(mult)} = <b>${oldY} kg</b> (do not subtract ${pct}% of ${newY} kg).` };
}, true);

eqGen('C1.30-g2', r => {
  if (r.int(0, 1)) {
    const [th, pct] = r.pick([[15, 60], [16, 75], [20, 65], [24, 75], [25, 68], [30, 70], [40, 65], [40, 85], [50, 72], [60, 85], [80, 65], [80, 75], [120, 85]]);
    const act = +(th * pct / 100).toFixed(1);
    return { q: `A chemical reaction has a theoretical yield of ${th} g and achieves a percentage yield of ${pct}%. What actual mass of product is collected?`,
      ans: act, wrong: [+(th * 100 / pct).toFixed(1), +(th - act).toFixed(1), +(th * pct).toFixed(1), +(act * 2).toFixed(1)], unit: 'g',
      x: `Actual yield = theoretical yield × (% yield ÷ 100) = ${th} × ${R.n(pct / 100)} = <b>${R.n(act)} g</b>.` };
  }
  const [th, pct] = r.pick([[20, 60], [20, 75], [24, 75], [25, 80], [30, 60], [40, 65], [40, 75], [40, 80], [50, 64], [50, 72], [60, 75], [80, 60], [80, 75], [100, 64]]);
  const act = Math.round(th * pct / 100);
  return { q: `A student collects ${act} g of pure salt, representing a ${pct}% percentage yield. What was the theoretical yield of the reaction?`,
    ans: th, wrong: [+(act * pct / 100).toFixed(1), +(act + (100 - pct)).toFixed(1), +(act * (2 - pct / 100)).toFixed(1), +(act * 100).toFixed(1)], unit: 'g',
    x: `Theoretical yield = (actual yield ÷ % yield) × 100 = (${act} ÷ ${pct}) × 100 = <b>${th} g</b> (theoretical yield must exceed actual yield).` };
}, true);
G('C1.32-g1', r => {
  const items = [
    ['CH₂', 'C = 12, H = 1', 14, 4, 'C₄H₈', ['C₂H₄', 'C₃H₆', 'C₄H₁₀']],
    ['CH₂', 'C = 12, H = 1', 14, 5, 'C₅H₁₀', ['C₄H₈', 'C₅H₁₂', 'C₂H₄']],
    ['CH₂O', 'C = 12, H = 1, O = 16', 30, 6, 'C₆H₁₂O₆', ['C₃H₆O₃', 'C₆H₆O₆', 'C₂H₄O₂']],
    ['CH₂O', 'C = 12, H = 1, O = 16', 30, 3, 'C₃H₆O₃', ['C₂H₄O₂', 'C₃H₃O₃', 'C₆H₁₂O₆']],
    ['CH₃', 'C = 12, H = 1', 15, 2, 'C₂H₆', ['CH₄', 'C₂H₄', 'C₃H₉']],
    ['C₂H₅', 'C = 12, H = 1', 29, 2, 'C₄H₁₀', ['C₂H₁₀', 'C₄H₈', 'C₃H₈']],
    ['C₃H₇', 'C = 12, H = 1', 43, 2, 'C₆H₁₄', ['C₃H₁₄', 'C₆H₁₂', 'C₄H₁₀']],
    ['NO₂', 'N = 14, O = 16', 46, 2, 'N₂O₄', ['N₂O₂', 'NO₄', 'N₃O₆']],
    ['CH', 'C = 12, H = 1', 13, 6, 'C₆H₆', ['C₃H₃', 'C₆H₁₂', 'C₄H₄']]
  ];
  const [emp, arStr, emr, mult, right, wr] = r.pick(items), mrVal = emr * mult;
  return { q: `A compound has empirical formula ${emp} and relative molecular mass Mr = ${mrVal}. What is its molecular formula? (${arStr})`,
    o: [right, ...wr],
    x: `Empirical formula mass of ${emp} = ${emr}. Multiplier = ${mrVal} ÷ ${emr} = ${mult}. Multiply every subscript in ${emp} by ${mult} → <b>${right}</b>.` };
}, true);
eqGen('C1.36-g2', r => {
  const molMg = r.pick([0.05, 0.1, 0.15, 0.2, 0.25]), mCruc = r.pick([18.4, 19.6, 21.2, 22.5, 24.8]);
  const mMg = +(molMg * 24).toFixed(2), mO = +(molMg * 16).toFixed(2), m1 = +(mCruc + mMg).toFixed(2), m2 = +(m1 + mO).toFixed(2);
  if (r.int(0, 1)) return { q: `Magnesium is heated in a crucible to form MgO. Masses: empty crucible = ${mCruc.toFixed(2)} g; crucible + Mg = ${m1.toFixed(2)} g; crucible + MgO = ${m2.toFixed(2)} g. What mass of oxygen combined with the magnesium?`,
    ans: mO, wrong: [+(mMg + mO).toFixed(2), mMg, +(mO * 2).toFixed(2), m2], unit: 'g',
    x: `Mass of oxygen gained = (crucible + MgO) − (crucible + Mg) = ${m2.toFixed(2)} − ${m1.toFixed(2)} = <b>${R.n(mO)} g</b> (do not subtract the empty crucible mass).` };
  return { q: `Magnesium is heated in a crucible to form MgO. Masses: empty crucible = ${mCruc.toFixed(2)} g; crucible + Mg = ${m1.toFixed(2)} g; crucible + MgO = ${m2.toFixed(2)} g. How many moles of oxygen atoms (O) reacted? (Ar: Mg = 24, O = 16)`,
    ans: molMg, wrong: [+(molMg / 2).toFixed(4), +(mMg / 16).toFixed(4), +((mMg + mO) / 16).toFixed(4), +(mO * 16).toFixed(2)], unit: 'mol',
    x: `Mass of O = ${m2.toFixed(2)} − ${m1.toFixed(2)} = ${R.n(mO)} g. Moles of O atoms = ${R.n(mO)} ÷ 16 = <b>${R.n(molMg)} mol</b> (divide by Ar = 16 for O atoms, not 32).` };
}, true);
G('C2.14-g1', r => {
  if (r.int(0, 1)) {
    const method = r.pick(['damp iron filings left to rust in a sealed gas syringe', 'heated copper turnings passed between two gas syringes until cooled']);
    const [v1, pct] = r.pick([[60, 20], [75, 20], [80, 20], [80, 17.5], [120, 20], [125, 20], [150, 20], [160, 17.5], [200, 19.5], [200, 21], [250, 20], [100, 19], [100, 21]]);
    const v2 = Math.round(v1 * (1 - pct / 100)), diff = v1 - v2;
    return { q: `In a practical using ${method}, the initial air volume is ${v1} cm³ and the final cooled volume is ${v2} cm³. What percentage of the air reacted as oxygen?`,
      o: R.opts(pct, [+(100 - pct).toFixed(1), +((diff / v2) * 100).toFixed(1), diff, +(pct / 2).toFixed(1)], '%').map(v => v.replace(' %', '%')),
      x: `Volume of O₂ used = ${v1} − ${v2} = ${diff} cm³. Percentage O₂ = (${diff} ÷ ${v1}) × 100 = <b>${R.n(pct)}%</b> (always divide by the initial volume).` };
  }
  const [v1, pct] = r.pick([[50, 20], [60, 20], [75, 20], [80, 20], [100, 21], [120, 20], [150, 20], [200, 21], [250, 20]]);
  const used = +(v1 * pct / 100).toFixed(1), v2 = +(v1 - used).toFixed(1);
  return { q: `A student traps ${v1} cm³ of dry air in a gas syringe connected to excess heated copper. If dry air contains ${pct}% oxygen by volume, what volume of gas remains after complete reaction and cooling?`,
    o: R.opts(v2, [used, +(v1 - pct).toFixed(1), +(v1 + used).toFixed(1), +(v2 / 2).toFixed(1), +(v1 / 2).toFixed(1)], 'cm³'),
    x: `Oxygen reacted = ${pct}% of ${v1} = ${R.n(used)} cm³. Remaining gas = ${v1} − ${R.n(used)} = <b>${R.n(v2)} cm³</b>.` };
}, true);
eqGen('C3.10-g1', r => {
  if (r.int(0, 1)) {
    const mins = r.pick([1.5, 2, 2.5, 3, 4, 5]), sec = mins * 60, rate = r.pick([0.2, 0.4, 0.5, 0.6, 0.8, 1.2, 1.5]), vol = Math.round(rate * sec);
    return { q: `Marble chips react with dilute hydrochloric acid, producing ${vol} cm³ of carbon dioxide in ${mins} minutes. What is the mean rate of reaction in cm³/s?`,
      ans: rate, wrong: [+(vol / mins).toFixed(2), +(sec / vol).toFixed(2), +(vol * sec).toFixed(1), +(rate * 10).toFixed(2)], unit: 'cm³/s',
      x: `Convert time to seconds: ${mins} × 60 = ${sec} s. Mean rate = ${vol} ÷ ${sec} = <b>${R.n(rate)} cm³/s</b>.` };
  }
  const mins = r.pick([1, 1.5, 2, 2.5, 3, 4]), sec = mins * 60, rate = r.pick([0.01, 0.02, 0.03, 0.04, 0.05]);
  const dm = +(rate * sec).toFixed(2), mStart = r.pick([140, 150, 160, 180]), mEnd = +(mStart - dm).toFixed(2);
  return { q: `A conical flask of acid and calcium carbonate on a balance drops in mass from ${mStart.toFixed(2)} g to ${mEnd.toFixed(2)} g in ${mins} ${mins === 1 ? 'minute' : 'minutes'}. What is the mean rate of reaction in g/s?`,
    ans: rate, wrong: [+(dm / mins).toFixed(3), +(mEnd / sec).toFixed(2), +(dm * sec).toFixed(1), +(rate * 10).toFixed(3), +(rate * 2).toFixed(3)], unit: 'g/s',
    x: `Mass lost = ${mStart.toFixed(2)} − ${mEnd.toFixed(2)} = ${R.n(dm)} g; time = ${mins} × 60 = ${sec} s. Mean rate = ${R.n(dm)} ÷ ${sec} = <b>${R.n(rate)} g/s</b>.` };
}, true);
G('C3.4-g2', r => {
  const [mw, dT, mol, canEndo] = r.pick([[50, 8, 0.04, true], [50, 8, 0.02, true], [50, 10, 0.05, true], [50, 10, 0.025, true], [100, 5, 0.05, true], [100, 5, 0.1, true], [100, 10, 0.05, true], [100, 10, 0.1, true], [100, 15, 0.05, false], [100, 20, 0.04, false], [200, 10, 0.05, true], [200, 10, 0.2, true]]);
  const ex = canEndo ? r.int(0, 1) === 1 : true, t1 = r.pick([18, 20, 21, 22]), t2 = ex ? t1 + dT : t1 - dT;
  const Q = Math.round(mw * 4.2 * dT), qKJ = +(Q / 1000).toFixed(2), dHmag = +(Q / 1000 / mol).toFixed(1);
  const sg = v => (v > 0 ? '+' : '−') + R.n(Math.abs(v)) + ' kJ/mol', c = ex ? -dHmag : dHmag;
  return { q: `When ${mol} mol of a substance reacts in ${mw} g of water, the temperature ${ex ? 'rises' : 'falls'} from ${t1} °C to ${t2} °C (c = 4.2 J/g °C). What is the molar enthalpy change, ΔH?`,
    o: [sg(c), sg(-c), sg(c * 1000), sg(ex ? -qKJ : qKJ)],
    x: `ΔT = ${dT} °C, so Q = ${mw} × 4.2 × ${dT} = ${R.n(Q)} J = ${R.n(qKJ)} kJ. Dividing by ${mol} mol gives ${R.n(dHmag)} kJ/mol; since temperature ${ex ? 'rose (exothermic)' : 'fell (endothermic)'}, ΔH = <b>${sg(c)}</b>.` };
}, true);

eqGen('P1.8-g1', r => {
  if (r.int(0, 1)) {
    const t1 = r.pick([2, 3, 4, 5, 6]), dt = r.pick([2, 4, 5, 8, 10]), t2 = t1 + dt;
    const a = r.pick([0.5, 1.5, 2, 2.5, 3, 4]), v1 = r.pick([2, 4, 5, 6, 8, 10]), v2 = v1 + a * dt;
    return { q: `A straight section of a velocity–time graph passes through (${t1} s, ${v1} m/s) and (${t2} s, ${R.n(v2)} m/s). What is the acceleration during this section?`,
      ans: a, wrong: [+(v2 / t2).toFixed(2), +((v2 - v1) / t2).toFixed(2), +((v2 + v1) / dt).toFixed(2), +(dt / (v2 - v1)).toFixed(2), a * 2], unit: 'm/s²',
      x: `Acceleration = gradient = (v₂ − v₁) ÷ (t₂ − t₁) = (${R.n(v2)} − ${v1}) ÷ (${t2} − ${t1}) = ${R.n(v2 - v1)} ÷ ${dt} = <b>${R.n(a)} m/s²</b>.` };
  }
  const dt = r.pick([4, 6, 8, 10, 12]), v1 = r.pick([4, 6, 8, 10, 12]), dv = r.pick([4, 6, 8, 10, 12]), v2 = v1 + dv;
  const t1 = r.pick([0, 2, 4, 5]), t2 = t1 + dt, dist = Math.round(0.5 * (v1 + v2) * dt);
  return { q: `On a velocity–time graph, a car accelerates uniformly from ${v1} m/s at t = ${t1} s to ${v2} m/s at t = ${t2} s. What distance does it travel during this interval?`,
    ans: dist, wrong: [v2 * dt, Math.round(0.5 * dv * dt), v1 * dt, (v1 + v2) * dt, Math.round(0.5 * v2 * dt)], unit: 'm',
    x: `Distance = area of trapezium = ½ × (v₁ + v₂) × Δt = ½ × (${v1} + ${v2}) × ${dt} = <b>${R.n(dist)} m</b>.` };
}, true);
eqGen('P2.10-g1', r => {
  if (r.int(0, 1)) {
    const i0 = r.pick([0.4, 0.5, 0.6, 0.8, 1.2, 1.5, 2, 2.4]);
    const [desc, mult, wr, why] = r.pick([
      ['the supply voltage is doubled and the resistance is halved', 4, [1, 2, 0.5, 8], 'Doubling V doubles I, and halving R doubles I again (×4)'],
      ['the supply voltage is halved and the resistance is doubled', 0.25, [1, 0.5, 2, 4], 'Halving V halves I, and doubling R halves I again (÷4)'],
      ['the supply voltage is tripled and the resistance is halved', 6, [1.5, 3, 2, 12], 'Tripling V multiplies I by 3, and halving R doubles it (×6)'],
      ['the supply voltage is doubled and the resistance is quadrupled', 0.5, [2, 8, 0.25, 1], 'Doubling V multiplies I by 2, while quadrupling R divides I by 4 (×0.5)'],
      ['the supply voltage is tripled and the resistance is tripled', 1, [3, 9, 0.5, 2], 'Since I = V ÷ R, multiplying both V and R by 3 cancels out']
    ]);
    const ans = +(i0 * mult).toFixed(3);
    return { q: `A circuit with a fixed resistor carries a current of ${R.n(i0)} A. If ${desc}, what is the new current?`,
      ans, wrong: wr.map(m => +(i0 * m).toFixed(3)), unit: 'A',
      x: `${why}. New current = ${R.n(i0)} × ${mult} = <b>${R.n(ans)} A</b>.` };
  }
  const i0 = r.pick([0.6, 0.9, 1.2, 1.5, 1.8, 2.4, 3, 3.6]), nAdd = r.pick([1, 2]), nTot = nAdd + 1, ans = +(i0 / nTot).toFixed(2);
  return { q: `A resistor connected to a constant-voltage battery carries a current of ${R.n(i0)} A. ${nAdd === 1 ? 'A second identical resistor is' : 'Two more identical resistors are'} added in series with it. What is the new current?`,
    ans, wrong: [i0, +(i0 * nTot).toFixed(2), +(i0 / (nTot * 2)).toFixed(2), +(i0 + nAdd).toFixed(2)], unit: 'A',
    x: `Adding identical resistors in series multiplies total resistance by ${nTot} at constant V, so current divides by ${nTot}: ${R.n(i0)} ÷ ${nTot} = <b>${R.n(ans)} A</b>.` };
}, true);
eqGen('P3.5-g2', r => {
  const mode = r.int(0, 2);
  if (mode === 0) {
    const fKhz = r.pick([0.5, 1.5, 2, 2.5, 4, 5, 8, 10]), lCm = r.pick([2, 4, 5, 8, 10, 20, 25, 50]);
    const f = fKhz * 1000, l = lCm / 100, v = +(f * l).toFixed(2);
    return { q: `A wave has a frequency of ${R.n(fKhz)} kHz and a wavelength of ${lCm} cm. What is its speed in m/s?`,
      ans: v, wrong: [fKhz * lCm, f * lCm, fKhz * l, v / 100], unit: 'm/s',
      x: `Convert units: f = ${R.n(fKhz)} kHz = ${R.n(f)} Hz and λ = ${lCm} cm = ${R.n(l)} m. v = f × λ = ${R.n(f)} × ${R.n(l)} = <b>${R.n(v)} m/s</b>.` };
  }
  if (mode === 1) {
    const fMhz = r.pick([2, 3, 5, 6, 10, 15, 20, 30, 50, 60, 100, 150]), f = fMhz * 1e6, l = 3e8 / f;
    return { q: `A radio wave of frequency ${fMhz} MHz travels at 3 × 10⁸ m/s. What is its wavelength?`,
      ans: l, wrong: [l * 1e6, l * 1000, f / 3e8, l / 10], unit: 'm',
      x: `Convert frequency: ${fMhz} MHz = ${R.n(f)} Hz. λ = v ÷ f = 3 × 10⁸ ÷ ${R.n(f)} = <b>${R.n(l)} m</b>.` };
  }
  const f = r.pick([20, 25, 40, 50, 100, 200, 250, 500]), lMm = r.pick([4, 5, 8, 10, 20, 25, 40, 50]), l = lMm / 1000, v = +(f * l).toFixed(3);
  return { q: `Water waves in a ripple tank have a frequency of ${f} Hz and a wavelength of ${lMm} mm. What is their wave speed in m/s?`,
    ans: v, wrong: [f * lMm, v * 10, v * 100, f / lMm], unit: 'm/s',
    x: `Convert wavelength: ${lMm} mm = ${R.n(l)} m. v = f × λ = ${f} × ${R.n(l)} = <b>${R.n(v)} m/s</b>.` };
}, true);
G('P3.19-g1', r => {
  const deg = Math.PI / 180;
  const [i, rr, mat] = r.pick([[30, 19, 'glass'], [30, 22, 'water'], [37, 24, 'perspex'], [40, 25, 'glass'], [50, 30, 'glass'], [53, 30, 'flint glass'], [55, 33, 'glass'], [60, 35, 'glass']]);
  const surf = 90 - i, sI = Math.sin(i * deg), sR = Math.sin(rr * deg), sSurf = Math.sin(surf * deg), ans = sI / sR;
  const cands = [ans, sSurf / sR, sR / sI, i / rr, ans + 0.25, ans - 0.2].map(v => v.toFixed(2));
  return { q: `In a refraction practical, a ray hits a ${mat} block at ${surf}° to the surface and refracts at ${rr}° to the normal. Calculate the refractive index to 2 decimal places. (sin ${surf}° = ${sSurf.toFixed(3)}, sin ${i}° = ${sI.toFixed(3)}, sin ${rr}° = ${sR.toFixed(3)})`,
    o: [...new Set(cands)].slice(0, 4),
    x: `Always measure from the normal: i = 90° − ${surf}° = ${i}°. Then n = sin i ÷ sin r = ${sI.toFixed(3)} ÷ ${sR.toFixed(3)} = <b>${ans.toFixed(2)}</b>.` };
}, true);
eqGen('P4.12-g1', r => {
  if (r.int(0, 1)) {
    const fKn = r.pick([0.5, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6]), d = r.pick([4, 5, 8, 10, 12, 15, 20]), fN = fKn * 1000, wJ = fN * d;
    return { q: `A winch pulls a crate ${d} m along the ground with a constant horizontal force of ${R.n(fKn)} kN. How much energy is transferred by mechanical work?`,
      ans: wJ, wrong: [fKn * d, wJ / 10, +(fN / d).toFixed(1), wJ * 10], unit: 'J',
      x: `Work done equals energy transferred. Convert force: ${R.n(fKn)} kN = ${R.n(fN)} N. E = W = F × d = ${R.n(fN)} × ${d} = <b>${R.n(wJ)} J</b>.` };
  }
  const F = r.pick([20, 40, 60, 80, 120, 160, 200]), dCm = r.pick([20, 25, 40, 50, 60, 75, 80]), dM = dCm / 100, W = Math.round(F * dM);
  return { q: `A student pushes a trolley ${dCm} cm in the direction of a steady ${F} N force. How much energy is transferred mechanically (work done)?`,
    ans: W, wrong: [F * dCm, +(W * 10).toFixed(2), +(F / dM).toFixed(2), +(W / 10).toFixed(2)], unit: 'J',
    x: `Work done equals energy transferred. Convert distance: ${dCm} cm = ${dM} m. W = F × d = ${F} × ${dM} = <b>${R.n(W)} J</b>.` };
}, true);
eqGen('P4.16-g1', r => {
  if (r.int(0, 1)) {
    const mins = r.pick([2, 3, 4, 5, 10]), t = mins * 60, P = r.pick([50, 100, 150, 200, 250, 400, 500, 600, 750, 1000]);
    const eJ = P * t, eKj = eJ / 1000;
    return { q: `An electric motor transfers ${R.n(eKj)} kJ of energy in ${mins} minutes. What is its power output in watts (W)?`,
      ans: P, wrong: [+(eKj / mins).toFixed(2), +(eJ / mins).toFixed(1), +(eKj / t).toFixed(3), P * 10], unit: 'W',
      x: `Convert units: E = ${R.n(eKj)} kJ = ${R.n(eJ)} J and t = ${mins} × 60 = ${t} s. Power = E ÷ t = ${R.n(eJ)} ÷ ${t} = <b>${R.n(P)} W</b>.` };
  }
  const pKw = r.pick([0.5, 1.2, 1.5, 2, 2.4, 2.5, 3]), mins = r.pick([2, 3, 4, 5, 10]), t = mins * 60, eKj = Math.round(pKw * t);
  return { q: `A ${R.n(pKw)} kW electric heater operates for ${mins} minutes. How much energy does it transfer, in kilojoules (kJ)?`,
    ans: eKj, wrong: [+(pKw * mins).toFixed(1), eKj * 1000, +(eKj / 10).toFixed(1), +(pKw * 60).toFixed(1)], unit: 'kJ',
    x: `1 kW = 1 kJ/s and t = ${mins} × 60 = ${t} s. Energy = P × t = ${R.n(pKw)} × ${t} = <b>${R.n(eKj)} kJ</b>.` };
}, true);
eqGen('P7.12-g1', r => {
  const bg = r.pick([12, 15, 20, 24, 25, 30, 40]), k = r.pick([2, 3, 4]), cEnd = r.pick([20, 25, 30, 40, 50, 60]);
  const cStart = cEnd * (2 ** k), obsStart = cStart + bg, obsEnd = cEnd + bg;
  const hl = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20]), unit = r.pick(['minutes', 'hours', 'days']), totT = hl * k;
  const seq = [...Array(k + 1)].map((_, i) => cStart / (2 ** i)).join(' → ');
  return { q: `The background count rate in a lab is ${bg} counts/min. A detector reads ${obsStart} counts/min next to a radioactive source, and ${totT} ${unit} later it reads ${obsEnd} counts/min. What is the half-life of the source?`,
    ans: hl, wrong: [+(totT / (k === 2 ? 1 : k - 1)).toFixed(1), +(totT / (k + 1)).toFixed(1), totT, hl / 2, hl * 3], unit,
    x: `Subtract background first: ${obsStart} − ${bg} = ${cStart} and ${obsEnd} − ${bg} = ${cEnd} counts/min. ${seq} is ${k} half-lives, so half-life = ${totT} ÷ ${k} = <b>${hl} ${unit}</b>.` };
}, true);

/* ---------- Wave 6 expansion: 16 Level 3 calculation & practical-data generators ---------- */
G('B2.17-g2', r => {
  const cases = [
    [2.00, 15, 'dilute sucrose solution (0.1 mol/dm³)', 'gained water by osmosis'],
    [2.50, 12, 'distilled water (0.0 mol/dm³)', 'gained water by osmosis'],
    [3.20, 12.5, 'distilled water (0.0 mol/dm³)', 'gained water by osmosis'],
    [4.00, 10, 'dilute sucrose solution (0.1 mol/dm³)', 'gained water by osmosis'],
    [4.00, 17.5, 'distilled water (0.0 mol/dm³)', 'gained water by osmosis'],
    [5.00, 8, 'dilute sucrose solution (0.1 mol/dm³)', 'gained water by osmosis'],
    [5.00, 14, 'distilled water (0.0 mol/dm³)', 'gained water by osmosis'],
    [2.00, -15, 'concentrated sucrose solution (0.8 mol/dm³)', 'lost water by osmosis'],
    [2.50, -16, 'concentrated sucrose solution (0.8 mol/dm³)', 'lost water by osmosis'],
    [3.20, -12.5, 'concentrated sucrose solution (0.6 mol/dm³)', 'lost water by osmosis'],
    [4.00, -12.5, 'concentrated sucrose solution (0.6 mol/dm³)', 'lost water by osmosis'],
    [4.00, -22.5, 'concentrated sucrose solution (1.0 mol/dm³)', 'lost water by osmosis'],
    [5.00, -12, 'concentrated sucrose solution (0.6 mol/dm³)', 'lost water by osmosis'],
    [5.00, -18, 'concentrated sucrose solution (1.0 mol/dm³)', 'lost water by osmosis']
  ];
  const [m1, pct, sol, reason] = r.pick(cases);
  const m2 = +(m1 * (1 + pct / 100)).toFixed(2), diff = +(m2 - m1).toFixed(2);
  const fmt = v => (v > 0 ? '+' : v < 0 ? '−' : '') + R.n(Math.abs(v)) + '%';
  const wrongFinal = +((diff / m2) * 100).toFixed(1);
  const wrongDiff = +(diff * 10).toFixed(1);
  const cands = [fmt(-pct), fmt(wrongFinal), fmt(wrongDiff), fmt(pct > 0 ? pct + 5 : pct - 5), fmt(-wrongFinal), fmt(pct > 0 ? pct - 4 : pct + 4)].filter(w => w !== fmt(pct));
  return { q: `A blotted potato chip has an initial mass of ${m1.toFixed(2)} g. After 45 minutes in ${sol}, its final mass is ${m2.toFixed(2)} g. What is the percentage change in mass?`,
    o: [fmt(pct), ...[...new Set(cands)].slice(0, 3)],
    x: `Change in mass = ${m2.toFixed(2)} − ${m1.toFixed(2)} = ${diff > 0 ? '+' : '−'}${Math.abs(diff).toFixed(2)} g. Percentage change = (${diff > 0 ? '+' : '−'}${Math.abs(diff).toFixed(2)} ÷ ${m1.toFixed(2)}) × 100 = <b>${fmt(pct)}</b> (divide by initial mass m₁; the potato ${reason}).` };
}, true);
eqGen('B4.2-g2', r => {
  const [L, W] = r.pick([[10, 20], [15, 20], [20, 25], [20, 30], [25, 40], [30, 40]]);
  const qArea = r.pick([0.25, 0.5]), mean = r.pick([2, 3, 4, 5, 6, 8]);
  const offsets = mean >= 3
    ? r.pick([[-2, -1, 0, 1, 2], [-3, 0, 1, 1, 1], [-2, 0, 0, 1, 1], [-1, -2, 0, 2, 1], [-2, 1, -1, 2, 0]])
    : r.pick([[-2, -1, 0, 1, 2], [-1, -1, 0, 1, 1], [-2, 0, 0, 1, 1], [-1, 0, 0, 0, 1]]);
  const counts = offsets.map(d => mean + d), sum = mean * 5, field = L * W, nQuad = field / qArea, pop = mean * nQuad;
  const plant = r.pick(['daisies', 'dandelions', 'buttercups', 'clover plants', 'plantains']);
  return { q: `A rectangular field measures ${L} m by ${W} m. Five random throws of a ${qArea} m² quadrat give counts of ${counts.join(', ')} ${plant}. Estimate the total population of ${plant} in the field.`,
    ans: pop, wrong: [mean * field * qArea, sum * nQuad, mean * field, mean * (L + W) / qArea, pop * 2], unit: '',
    x: `Mean per quadrat = (${counts.join(' + ')}) ÷ 5 = ${sum} ÷ 5 = ${mean}. Field area = ${L} × ${W} = ${field} m², which holds ${field} ÷ ${qArea} = ${nQuad} quadrats. Population = ${mean} × ${nQuad} = <b>${R.n(pop)}</b>.` };
}, true);
G('B2.23-g2', r => {
  if (r.int(0, 1)) {
    const [r0, r1, r2, pct] = r.pick([
      [6, 10, 15, 50], [8, 12, 21, 75], [10, 16, 28, 75], [12, 20, 32, 60],
      [14, 20, 35, 75], [15, 25, 40, 60], [16, 25, 45, 80], [9, 15, 27, 80],
      [10, 16, 24, 50], [12, 24, 36, 50], [8, 10, 22, 120], [10, 12, 30, 150]
    ]);
    const isLight = r.int(0, 1) === 1;
    const table = isLight
      ? `Light intensity (a.u.): 1 → ${r0}, 2 → ${r1}, 4 → ${r2}, 6 → ${r2} bubbles/min.`
      : `CO₂ concentration (%): 0.01 → ${r0}, 0.02 → ${r1}, 0.06 → ${r2}, 0.10 → ${r2} bubbles/min.`;
    const span = isLight ? 'light intensity rises from 2 to 4 a.u.' : 'CO₂ concentration rises from 0.02% to 0.06%';
    const diff = r2 - r1;
    return { q: `Pondweed photosynthesis data: ${table} What is the percentage increase in rate when ${span}?`,
      o: R.opts(pct, [+((diff / r2) * 100).toFixed(1), diff, Math.round((r2 / r1) * 100), +(pct / 2).toFixed(1)], '%').map(v => v.replace(' %', '%')),
      x: `Increase = ${r2} − ${r1} = ${diff} bubbles/min. Percentage increase = (${diff} ÷ ${r1}) × 100 = <b>${pct}%</b> (always divide by the starting rate at the lower condition).` };
  }
  const rate = r.pick([1.5, 2, 2.5, 3, 4, 5]), dt = r.pick([2, 3, 4, 5]), v0 = r.pick([4, 6, 8, 10, 12]);
  const v1 = +(v0 + rate * dt).toFixed(1), v2 = +(v0 + rate * dt * 2).toFixed(1), v3 = +(v0 + rate * dt * 3).toFixed(1);
  const tEnd = dt * 3, totalGain = +(v3 - v0).toFixed(1);
  const isPot = r.int(0, 1) === 1;
  const ctx = isPot
    ? `In a potometer transpiration trial under bright light, the air-bubble position is recorded: 0 min → ${v0} mm; ${dt} min → ${v1} mm; ${dt * 2} min → ${v2} mm; ${tEnd} min → ${v3} mm. What is the mean rate of bubble movement?`
    : `In a photosynthesis practical, cumulative oxygen syringe readings are recorded: 0 min → ${v0} cm³; ${dt} min → ${v1} cm³; ${dt * 2} min → ${v2} cm³; ${tEnd} min → ${v3} cm³. What is the mean rate of oxygen evolution?`;
  const unit = isPot ? 'mm/min' : 'cm³/min';
  return { q: ctx,
    o: R.opts(rate, [+(v3 / tEnd).toFixed(2), totalGain, +(totalGain / 3).toFixed(2), +(rate * 2).toFixed(1)], unit),
    x: `Subtract the starting reading at 0 min first: change = ${v3} − ${v0} = ${R.n(totalGain)}. Mean rate = ${R.n(totalGain)} ÷ ${tEnd} = <b>${R.n(rate)} ${unit}</b>.` };
}, true);

G('C1.16-g1', r => {
  const ions = [
    ['Mg', 12, 24, 2, '²⁺'], ['Mg', 12, 26, 2, '²⁺'],
    ['O', 8, 16, -2, '²⁻'], ['O', 8, 18, -2, '²⁻'],
    ['Al', 13, 27, 3, '³⁺'],
    ['Cl', 17, 35, -1, '⁻'], ['Cl', 17, 37, -1, '⁻'],
    ['Na', 11, 23, 1, '⁺'],
    ['S', 16, 32, -2, '²⁻'], ['S', 16, 34, -2, '²⁻'],
    ['Ca', 20, 40, 2, '²⁺'],
    ['F', 9, 19, -1, '⁻']
  ];
  const [sym, z, a, chg, chgStr] = r.pick(ions);
  const p = z, n = a - z, e = z - chg;
  const fmt = (pp, nn, ee) => `${pp} p, ${nn} n, ${ee} e⁻`;
  const right = fmt(p, n, e);
  const cands = [fmt(p, n, z + chg), fmt(p, n, z), fmt(p, a, e), fmt(z - chg, n, z)].filter(w => w !== right);
  const nuc = `<span class="nuc"><sup>${a}</sup><sub>${z}</sub>${sym}</span>${chgStr}`;
  const action = chg > 0 ? `lost ${chg} electron${chg > 1 ? 's' : ''}` : `gained ${-chg} electron${-chg > 1 ? 's' : ''}`;
  return { q: `How many protons (p), neutrons (n) and electrons (e⁻) are in the ion ${nuc}?`,
    o: [right, ...[...new Set(cands)].slice(0, 3)],
    x: `Protons = atomic number = ${p}. Neutrons = ${a} − ${z} = ${n}. A ${chgStr} ion has ${action}, so electrons = ${z} ${chg > 0 ? '− ' + chg : '+ ' + (-chg)} = <b>${e}</b> → <b>${right}</b>.` };
}, true);
G('C1.40-g1', r => {
  const items = [
    ['aluminium oxide', 'Al³⁺', 'O²⁻', 'Al₂O₃', ['Al₃O₂', 'AlO', 'Al₂O'], '2 × (+3) = +6 balances 3 × (−2) = −6'],
    ['magnesium nitride', 'Mg²⁺', 'N³⁻', 'Mg₃N₂', ['Mg₂N₃', 'MgN', 'Mg₃N'], '3 × (+2) = +6 balances 2 × (−3) = −6'],
    ['calcium nitrate', 'Ca²⁺', 'NO₃⁻', 'Ca(NO₃)₂', ['CaNO₃₂', 'Ca₂NO₃', 'CaNO₃'], '1 × (+2) balances 2 × (−1); brackets are needed around NO₃'],
    ['ammonium sulfate', 'NH₄⁺', 'SO₄²⁻', '(NH₄)₂SO₄', ['NH₄₂SO₄', 'NH₄(SO₄)₂', 'NH₄SO₄'], '2 × (+1) balances 1 × (−2); brackets are needed around NH₄'],
    ['iron(III) sulfate', 'Fe³⁺', 'SO₄²⁻', 'Fe₂(SO₄)₃', ['Fe₃(SO₄)₂', 'Fe₂SO₄₃', 'Fe(SO₄)₃'], '2 × (+3) = +6 balances 3 × (−2) = −6; brackets wrap SO₄'],
    ['magnesium hydroxide', 'Mg²⁺', 'OH⁻', 'Mg(OH)₂', ['MgOH₂', 'Mg₂OH', 'MgOH'], '1 × (+2) balances 2 × (−1); brackets are needed around OH'],
    ['aluminium chloride', 'Al³⁺', 'Cl⁻', 'AlCl₃', ['Al₃Cl', 'AlCl', 'Al₂Cl₃'], '1 × (+3) balances 3 × (−1) = −3'],
    ['sodium carbonate', 'Na⁺', 'CO₃²⁻', 'Na₂CO₃', ['Na(CO₃)₂', 'NaCO₃', 'Na₂(CO₃)₂'], '2 × (+1) balances 1 × (−2); no brackets needed for one CO₃'],
    ['aluminium nitrate', 'Al³⁺', 'NO₃⁻', 'Al(NO₃)₃', ['AlNO₃₃', 'Al₃NO₃', 'Al(NO₃)₂'], '1 × (+3) balances 3 × (−1); brackets wrap NO₃'],
    ['calcium hydroxide', 'Ca²⁺', 'OH⁻', 'Ca(OH)₂', ['CaOH₂', 'Ca₂OH', 'CaOH'], '1 × (+2) balances 2 × (−1); brackets wrap OH'],
    ['ammonium carbonate', 'NH₄⁺', 'CO₃²⁻', '(NH₄)₂CO₃', ['NH₄₂CO₃', 'NH₄(CO₃)₂', 'NH₄CO₃'], '2 × (+1) balances 1 × (−2); brackets wrap NH₄'],
    ['iron(III) oxide', 'Fe³⁺', 'O²⁻', 'Fe₂O₃', ['Fe₃O₂', 'FeO', 'FeO₃'], '2 × (+3) = +6 balances 3 × (−2) = −6']
  ];
  const [name, cat, an, right, wr, why] = r.pick(items);
  return { q: `What is the formula of ${name}, formed from ${cat} and ${an} ions?`,
    o: [right, ...wr],
    x: `Charges must cancel to zero: ${why} → <b>${right}</b>.` };
}, true);
eqGen('C1.29-g2', r => {
  const rxns = [
    ['2Mg + O₂ → 2MgO', 'magnesium', 24, 2, 'oxygen (O₂)', 32, 1, 'is needed to react completely with'],
    ['2Mg + O₂ → 2MgO', 'oxygen (O₂)', 32, 1, 'magnesium oxide (MgO)', 40, 2, 'is produced from'],
    ['2Na + Cl₂ → 2NaCl', 'chlorine (Cl₂)', 71, 1, 'sodium chloride (NaCl)', 58.5, 2, 'is produced from'],
    ['2Na + Cl₂ → 2NaCl', 'sodium', 23, 2, 'chlorine (Cl₂)', 71, 1, 'is needed to react completely with'],
    ['CaCO₃ → CaO + CO₂', 'carbon dioxide (CO₂)', 44, 1, 'calcium carbonate (CaCO₃)', 100, 1, 'must decompose to produce'],
    ['Fe₂O₃ + 3CO → 2Fe + 3CO₂', 'iron(III) oxide (Fe₂O₃)', 160, 1, 'iron (Fe)', 56, 2, 'is produced from'],
    ['Fe₂O₃ + 3CO → 2Fe + 3CO₂', 'iron(III) oxide (Fe₂O₃)', 160, 1, 'carbon dioxide (CO₂)', 44, 3, 'is produced from'],
    ['2H₂ + O₂ → 2H₂O', 'oxygen (O₂)', 32, 1, 'water (H₂O)', 18, 2, 'is produced from'],
    ['2H₂ + O₂ → 2H₂O', 'hydrogen (H₂)', 2, 2, 'oxygen (O₂)', 32, 1, 'is needed to react completely with']
  ];
  const [eq, a, ma, ra, b, mb, rb, verb] = r.pick(rxns);
  const k = r.pick([0.1, 0.2, 0.25, 0.5, 1]);
  const molA = +(k * ra).toFixed(3), molB = +(k * rb).toFixed(3);
  const massA = +(molA * ma).toFixed(2), massB = +(molB * mb).toFixed(2);
  const noRatio = +(molA * mb).toFixed(2), invRatio = +(molA * (ra / rb) * mb).toFixed(2);
  return { q: `${eq}. What mass of ${b} ${verb} ${R.n(massA)} g of ${a}? (Mr: ${a} = ${ma}, ${b} = ${mb})`,
    ans: massB, wrong: [noRatio, invRatio, +(massB * 2).toFixed(2), +(massB / 2).toFixed(2), massA], unit: 'g',
    x: `Moles of ${a} = ${R.n(massA)} ÷ ${ma} = ${R.n(molA)} mol. Mole ratio ${a} : ${b} is ${ra} : ${rb}, so moles of ${b} = ${R.n(molB)} mol. Mass = ${R.n(molB)} × ${mb} = <b>${R.n(massB)} g</b>.` };
}, true);
eqGen('C4.19-g2', r => {
  const mode = r.int(0, 2);
  const f = (c, h) => `C${sub(c)}H${sub(h)}`;
  if (mode === 0) {
    const n = r.pick([5, 6, 7, 8, 9, 10, 11, 12]), mrVal = 14 * n + 2, nH = 2 * n + 2;
    if (r.int(0, 1)) return { q: `An alkane molecule has ${n} carbon atoms. Using the general formula CₙH₂ₙ₊₂, what is its relative molecular mass (Mr)? (C = 12, H = 1)`,
      ans: mrVal, wrong: [14 * n, 14 * n - 2, 13 * n + 2, 12 * n + 2], unit: '',
      x: `H atoms = 2(${n}) + 2 = ${nH}, so formula is ${f(n, nH)}. Mr = (${n} × 12) + (${nH} × 1) = <b>${mrVal}</b>.` };
    return { q: `An alkane (general formula CₙH₂ₙ₊₂) has a relative molecular mass (Mr) of ${mrVal}. How many hydrogen atoms are in one molecule? (C = 12, H = 1)`,
      ans: nH, wrong: [2 * n, n, 2 * n - 2, 3 * n + 2], unit: '',
      x: `14n + 2 = ${mrVal} → 14n = ${mrVal - 2} → n = ${n} carbons. Hydrogen atoms = 2(${n}) + 2 = <b>${nH}</b>.` };
  }
  if (mode === 1) {
    if (r.int(0, 1)) {
      const n = r.pick([3, 5, 7, 9]), o2 = (3 * n + 1) / 2, alk = f(n, 2 * n + 2);
      return { q: `For the complete combustion of 1 mole of ${alk}: ${alk} + __ O₂ → ${n}CO₂ + ${n + 1}H₂O. How many moles of O₂ are required?`,
        ans: o2, wrong: [3 * n + 1, 2 * n + 1, n + 1, o2 - 1], unit: 'mol',
        x: `Total O atoms on the right = (${n} × 2) + (${n + 1} × 1) = ${3 * n + 1}. Since oxygen is O₂, moles of O₂ = ${3 * n + 1} ÷ 2 = <b>${o2} mol</b>.` };
    }
    const n = r.pick([2, 4, 6, 8]), o2 = 3 * n + 1, alk = f(n, 2 * n + 2);
    return { q: `For the complete combustion of 2 moles of ${alk}: 2${alk} + __ O₂ → ${2 * n}CO₂ + ${2 * n + 2}H₂O. How many moles of O₂ are required?`,
      ans: o2, wrong: [6 * n + 2, 2 * n + 2, 3 * n, 4 * n + 2], unit: 'mol',
      x: `Total O atoms on the right = (${2 * n} × 2) + (${2 * n + 2} × 1) = ${6 * n + 2}. Dividing by 2 for O₂ gives <b>${o2} mol</b>.` };
  }
  const n = r.pick([3, 4, 5, 6, 7, 8]), k = r.pick([2, 3, 4]), alk = f(n, 2 * n + 2);
  const askWater = r.int(0, 1) === 1, ans = askWater ? k * (n + 1) : k * n;
  if (askWater) return { q: `How many moles of water (H₂O) are produced by the complete combustion of ${k} mol of ${alk}?`,
    ans, wrong: [k * (2 * n + 2), k * n, n + 1, k * (n + 2)], unit: 'mol',
    x: `1 mol of ${alk} has ${2 * n + 2} mol of H atoms, forming ${n + 1} mol of H₂O. For ${k} mol: ${k} × ${n + 1} = <b>${ans} mol</b>.` };
  return { q: `How many moles of carbon dioxide (CO₂) are produced by the complete combustion of ${k} mol of ${alk}?`,
    ans, wrong: [k * (n + 1), n, k * (2 * n + 2), k * (n + 2)], unit: 'mol',
    x: `Each molecule of ${alk} contains ${n} C atoms, producing ${n} CO₂ molecules. For ${k} mol: ${k} × ${n} = <b>${ans} mol</b>.` };
}, true);

G('P1.14-g1', r => {
  const [body, g2] = r.pick([['the Moon', 1.6], ['Mars', 3.7], ['Jupiter', 25]]);
  const m = r.pick([5, 10, 20, 40, 50, 60, 80, 100]), wE = m * 10, w2 = +(m * g2).toFixed(1);
  const mode = r.int(0, 2);
  if (mode === 0) return { q: `A rover component weighs ${R.n(wE)} N on Earth (g = 10 N/kg). What is its weight on ${body} (g = ${g2} N/kg)?`,
    o: R.opts(w2, [wE * g2, wE, m, +(wE / g2).toFixed(1)], 'N'),
    x: `First find mass: m = W ÷ g = ${R.n(wE)} ÷ 10 = ${m} kg (mass stays constant). On ${body}: W = ${m} × ${g2} = <b>${R.n(w2)} N</b>.` };
  if (mode === 1) return { q: `A space probe has a mass of ${m} kg and weighs ${R.n(wE)} N on Earth (g = 10 N/kg). It lands on ${body} (g = ${g2} N/kg). What are its mass and weight on ${body}?`,
    o: [`Mass ${m} kg, weight ${R.n(w2)} N`, `Mass ${R.n(w2)} kg, weight ${R.n(w2)} N`, `Mass ${R.n(w2)} kg, weight ${R.n(wE)} N`, `Mass ${m} kg, weight ${R.n(wE)} N`],
    x: `Mass is the amount of matter and stays the same anywhere (${m} kg). Weight changes with g: W = ${m} × ${g2} = <b>${R.n(w2)} N</b>.` };
  return { q: `A rock sample weighs ${R.n(w2)} N on ${body} (g = ${g2} N/kg). It is brought back to Earth (g = 10 N/kg). What is its mass on Earth?`,
    o: R.opts(m, [wE, w2, +(w2 * g2).toFixed(1), m / 10], 'kg'),
    x: `Mass on ${body} = W ÷ g = ${R.n(w2)} ÷ ${g2} = ${m} kg. Mass is unchanged when moved to Earth, so it is still <b>${m} kg</b> (its Earth weight is ${R.n(wE)} N).` };
}, true);
eqGen('P1.23-g2', r => {
  const mode = r.int(0, 2);
  if (mode === 0) {
    const L0 = r.pick([8, 10, 12, 15, 20]), e = r.pick([2, 4, 5, 6, 8]), L = L0 + e, k = r.pick([0.5, 1.5, 2, 2.5, 3, 4, 5]), F = +(k * e).toFixed(1);
    return { q: `A spring has an unstretched length of ${L0} cm. When a ${R.n(F)} N load is hung on it, its total length becomes ${L} cm. Assuming Hooke's law applies, what is its spring constant k?`,
      ans: k, wrong: [+(F / L).toFixed(2), +(F / L0).toFixed(2), +(F * e).toFixed(1), +(e / F).toFixed(2)], unit: 'N/cm',
      x: `Extension e = L − L₀ = ${L} − ${L0} = ${e} cm. Then k = F ÷ e = ${R.n(F)} ÷ ${e} = <b>${R.n(k)} N/cm</b> (do not divide by total length ${L} cm).` };
  }
  if (mode === 1) {
    const L0 = r.pick([8, 10, 12, 15, 18]), e = r.pick([3, 4, 5, 6, 8]), k = r.pick([1.5, 2, 2.5, 3, 4, 5]), F = +(k * e).toFixed(1), L = L0 + e;
    return { q: `A spring has an unstretched length of ${L0} cm and a spring constant of ${R.n(k)} N/cm. What is its total length when stretched by a ${R.n(F)} N force?`,
      ans: L, wrong: [e, +(L0 + F * k).toFixed(1), L0 - e, L0 + e * 2, L0 + F], unit: 'cm',
      x: `Extension e = F ÷ k = ${R.n(F)} ÷ ${R.n(k)} = ${e} cm. Total length = L₀ + e = ${L0} + ${e} = <b>${L} cm</b>.` };
  }
  const L0 = r.pick([10, 12, 15, 20]), f1 = r.pick([2, 3, 4]), e1 = r.pick([2, 3, 4]), mult = r.pick([2, 3]);
  const L1 = L0 + e1, f2 = f1 * mult, e2 = e1 * mult, L2 = L0 + e2;
  return { q: `An unstretched spring is ${L0} cm long. A ${f1} N load stretches it to a total length of ${L1} cm. Within its elastic limit, what is its total length with a ${f2} N load?`,
    ans: L2, wrong: [L1 * mult, e2, L0 + e1 + f2, L1 + e1], unit: 'cm',
    x: `Extension for ${f1} N is ${L1} − ${L0} = ${e1} cm. Multiplying force by ${mult} gives extension ${e1} × ${mult} = ${e2} cm, so total length = ${L0} + ${e2} = <b>${L2} cm</b>.` };
}, true);
eqGen('P2.19-g2', r => {
  const [R1, R2] = r.pick([[2, 6], [3, 6], [4, 8], [4, 12], [5, 10], [6, 12], [6, 18], [8, 12], [10, 15], [10, 20]]);
  const I = r.pick([0.2, 0.5, 1, 1.5, 2]), Rtot = R1 + R2, V = +(I * Rtot).toFixed(1), V1 = +(I * R1).toFixed(1), V2 = +(I * R2).toFixed(1);
  const a1 = R1 === 8 ? 'An' : 'A', mode = r.int(0, 2);
  if (mode === 0) return { q: `${a1} ${R1} Ω resistor and a ${R2} Ω resistor are connected in series to a ${R.n(V)} V supply. What is the potential difference across the ${R1} Ω resistor?`,
    ans: V1, wrong: [V2, V, +(V / 2).toFixed(1), I], unit: 'V',
    x: `Total R = ${R1} + ${R2} = ${Rtot} Ω. Circuit current I = ${R.n(V)} ÷ ${Rtot} = ${R.n(I)} A. Then V₁ = I × R₁ = ${R.n(I)} × ${R1} = <b>${R.n(V1)} V</b>.` };
  if (mode === 1) return { q: `${a1} ${R1} Ω resistor is connected in series with an unknown resistor R₂ to a ${R.n(V)} V supply. The ammeter reads ${R.n(I)} A. What is the resistance of R₂?`,
    ans: R2, wrong: [Rtot, Rtot + R1, +(V / R1).toFixed(1), R1, R2 * 2], unit: 'Ω',
    x: `Total resistance R = V ÷ I = ${R.n(V)} ÷ ${R.n(I)} = ${Rtot} Ω. Since R = R₁ + R₂, R₂ = ${Rtot} − ${R1} = <b>${R2} Ω</b>.` };
  return { q: `${a1} ${R1} Ω resistor and a ${R2} Ω resistor are connected in series. A voltmeter across the ${R1} Ω resistor reads ${R.n(V1)} V. What is the supply voltage?`,
    ans: V, wrong: [V2, V1, +(V1 * 2).toFixed(1), Rtot, +(V * 2).toFixed(1)], unit: 'V',
    x: `Current I = V₁ ÷ R₁ = ${R.n(V1)} ÷ ${R1} = ${R.n(I)} A (same everywhere in series). Supply voltage V = I × (R₁ + R₂) = ${R.n(I)} × ${Rtot} = <b>${R.n(V)} V</b>.` };
}, true);
G('P3.22-g2', r => {
  const mats = [
    ['transparent plastic', 53.1, 0.800, 1.25],
    ['water', 48.6, 0.750, 1.33],
    ['perspex', 41.8, 0.667, 1.50],
    ['flint glass', 38.7, 0.625, 1.60],
    ['dense glass', 36.9, 0.600, 1.67],
    ['zirconia crystal', 30.0, 0.500, 2.00],
    ['diamond', 24.6, 0.417, 2.40]
  ];
  const [mat, c, sinC, n] = r.pick(mats);
  if (r.int(0, 1)) {
    const f2 = v => v.toFixed(2);
    const cands = [f2(sinC), f2(90 / c), f2(c / 90), f2(n + 0.5), f2(n - 0.35)].filter(w => w !== f2(n));
    return { q: `Light travelling inside ${mat} has a critical angle of ${c}° at the boundary with air (sin ${c}° = ${sinC.toFixed(3)}). What is the refractive index of ${mat}?`,
      o: [f2(n), ...[...new Set(cands)].slice(0, 3)],
      x: `sin c = 1 ÷ n, so n = 1 ÷ sin c = 1 ÷ ${sinC.toFixed(3)} = <b>${f2(n)}</b> (refractive index is always greater than 1).` };
  }
  const cInt = Math.round(c), above = r.int(0, 1) === 1;
  const i = above ? cInt + r.pick([5, 8, 12, 16]) : cInt - r.pick([6, 10, 14]);
  const toSurf = r.int(0, 1) === 1, shown = toSurf ? 90 - i : i;
  const tirGt = `Total internal reflection occurs, as the angle of incidence exceeds ${cInt}°`;
  const tirLt = `Total internal reflection occurs, as the angle of incidence is below ${cInt}°`;
  const refLt = `Refraction into air occurs, as the angle of incidence is below ${cInt}°`;
  const refGt = `Refraction into air occurs, as the angle of incidence exceeds ${cInt}°`;
  return { q: `A block of ${mat} (n = ${n.toFixed(2)}, critical angle c = ${cInt}°) is surrounded by air. A ray inside the ${mat} hits the boundary at ${shown}° to the ${toSurf ? 'surface' : 'normal'}. What happens to the ray?`,
    o: above ? [tirGt, tirLt, refLt, refGt] : [refLt, refGt, tirGt, tirLt],
    x: `${toSurf ? `Measure from the normal: i = 90° − ${shown}° = ${i}°. ` : `Angle of incidence i = ${i}°. `}Since ${i}° is ${above ? 'greater than' : 'less than'} c = ${cInt}°, <b>${above ? 'total internal reflection occurs' : 'the ray refracts into air'}</b>.` };
}, true);
G('P4.4-g2', r => {
  const [tot, pct, w2Pct] = r.pick([
    [200, 25, 10], [200, 60, 10], [400, 35, 15], [400, 70, 5],
    [500, 30, 10], [500, 64, 6], [800, 25, 15], [800, 65, 10],
    [1000, 20, 15], [1000, 75, 5], [2000, 35, 10], [2000, 80, 5]
  ]);
  const use = Math.round(tot * pct / 100), w2 = Math.round(tot * w2Pct / 100), w1 = tot - use - w2;
  const dev = r.pick(['electric motor', 'food mixer', 'drill', 'fan', 'winch']), art = dev[0] === 'e' ? 'an' : 'a', artCap = dev[0] === 'e' ? 'An' : 'A', mode = r.int(0, 2);
  if (mode === 0) return { q: `A Sankey diagram for ${art} ${dev} shows ${R.n(tot)} J of electrical input. ${R.n(w1)} J is wasted thermally and ${R.n(w2)} J is wasted as sound, with the rest transferred usefully. What is its efficiency?`,
    o: R.opts(pct, [100 - pct, Math.round((tot - w1) / tot * 100), Math.round(w1 / tot * 100), pct / 2], '%').map(v => v.replace(' %', '%')),
    x: `Useful energy = ${R.n(tot)} − (${R.n(w1)} + ${R.n(w2)}) = ${R.n(use)} J. Efficiency = (${R.n(use)} ÷ ${R.n(tot)}) × 100 = <b>${pct}%</b>.` };
  if (mode === 1) return { q: `${artCap} ${dev} transfers ${R.n(use)} J usefully, ${R.n(w1)} J to thermal stores and ${R.n(w2)} J to sound. What is its efficiency?`,
    o: R.opts(pct, [100 - pct, Math.round(use / (w1 + w2) * 100), Math.round(use / (use + w1) * 100), Math.round(w1 / tot * 100)], '%').map(v => v.replace(' %', '%')),
    x: `Total input = ${R.n(use)} + ${R.n(w1)} + ${R.n(w2)} = ${R.n(tot)} J. Efficiency = (${R.n(use)} ÷ ${R.n(tot)}) × 100 = <b>${pct}%</b> (divide by total energy, not wasted energy).` };
  return { q: `${artCap} ${dev} has an efficiency of ${pct}% for ${R.n(tot)} J of electrical input. If ${R.n(w2)} J is wasted as sound and the rest of the wasted energy is thermal, how much thermal energy is wasted?`,
    o: R.opts(w1, [w1 + w2, use, use > w2 ? use - w2 : w1 + 2 * w2, w1 * 2], 'J'),
    x: `Useful energy = ${pct}% of ${R.n(tot)} = ${R.n(use)} J. Total wasted = ${R.n(tot)} − ${R.n(use)} = ${R.n(w1 + w2)} J. Wasted thermal = ${R.n(w1 + w2)} − ${R.n(w2)} = <b>${R.n(w1)} J</b>.` };
}, true);
eqGen('P4.14-g2', r => {
  const [h, v] = r.pick([[0.8, 4], [1.8, 6], [3.2, 8], [5, 10], [7.2, 12], [12.8, 16], [20, 20]]);
  if (r.int(0, 1)) {
    const [ctx, m] = r.pick([['roller-coaster car', 400], ['skier', 60], ['pendulum bob', 0.5], ['trolley', 2], ['diver', 50]]);
    return { q: `A ${m} kg ${ctx} starts from rest at a height of ${h} m and descends with negligible friction (g = 10 N/kg). Using GPE = KE, what is its speed at the bottom?`,
      ans: v, wrong: [20 * h, 10 * h, +(Math.sqrt(10 * h)).toFixed(1), v / 2], unit: 'm/s',
      x: `½mv² = mgh → mass cancels, giving v = √(2gh) = √(2 × 10 × ${h}) = √${20 * h} = <b>${v} m/s</b>.` };
  }
  const [ctx, m] = r.pick([['roller-coaster car', 400], ['skier', 60], ['trolley', 2], ['cyclist', 70], ['ball', 0.5]]);
  return { q: `A ${m} kg ${ctx} passes the bottom of a frictionless ramp at ${v} m/s (g = 10 N/kg). Using KE = GPE, what maximum vertical height does it reach?`,
    ans: h, wrong: [+(v * v / 10).toFixed(1), +(v / 10).toFixed(1), +(v / 20).toFixed(2), +(h / 2).toFixed(2)], unit: 'm',
    x: `½mv² = mgh → h = v² ÷ (2g) = ${v * v} ÷ 20 = <b>${h} m</b> (remember the factor of ½ in kinetic energy).` };
}, true);
eqGen('P5.5-g2', r => {
  const mode = r.int(0, 2);
  if (mode === 0) {
    const F = r.pick([200, 400, 500, 600, 800]), aCm = r.pick([20, 25, 40, 50, 100, 200, 250, 400, 500]);
    const aM = aCm / 10000, p = Math.round(F / aM);
    return { q: `A force of ${F} N acts evenly over a contact area of ${aCm} cm². What is the pressure in pascals (Pa)?`,
      ans: p, wrong: [p / 100, F / aCm, F * aM, p * 10], unit: 'Pa',
      x: `Convert cm² to m² by dividing by 10 000 (not 100): A = ${aCm} ÷ 10 000 = ${aM} m². Then p = F ÷ A = ${F} ÷ ${aM} = <b>${R.n(p)} Pa</b>.` };
  }
  if (mode === 1) {
    const fKn = r.pick([2, 3, 4, 5, 6, 8, 12, 15, 20]), A = r.pick([0.2, 0.25, 0.4, 0.5, 2, 4]);
    const F = fKn * 1000, p = F / A;
    return { q: `A vehicle exerts a downward force of ${fKn} kN across a total contact area of ${A} m². What pressure does it exert on the ground, in pascals (Pa)?`,
      ans: p, wrong: [fKn / A, F * A, p / 10, p * 10], unit: 'Pa',
      x: `Convert force to newtons: ${fKn} kN = ${R.n(F)} N. Then p = F ÷ A = ${R.n(F)} ÷ ${A} = <b>${R.n(p)} Pa</b>.` };
  }
  const pKpa = r.pick([20, 40, 50, 80, 100, 200]), aCm = r.pick([20, 25, 40, 50, 100, 200]);
  const pPa = pKpa * 1000, aM = aCm / 10000, F = +(pPa * aM).toFixed(1);
  return { q: `A press exerts a pressure of ${pKpa} kPa over a face of area ${aCm} cm². What force does it produce in newtons (N)?`,
    ans: F, wrong: [F * 100, +(pKpa * aM).toFixed(3), pKpa * aCm, F * 10], unit: 'N',
    x: `Convert units: p = ${R.n(pPa)} Pa and A = ${aCm} ÷ 10 000 = ${aM} m². F = p × A = ${R.n(pPa)} × ${aM} = <b>${R.n(F)} N</b>.` };
}, true);
G('P5.21-g2', r => {
  const pairs = [
    [27, 300, 327, 600], [27, 300, 177, 450], [27, 300, 627, 900],
    [-73, 200, 127, 400], [-73, 200, 27, 300], [-73, 200, 327, 600],
    [127, 400, -73, 200], [327, 600, 27, 300], [127, 400, 327, 600],
    [127, 400, 527, 800], [-23, 250, 227, 500], [77, 350, 427, 700]
  ];
  const [c1, T1, c2, T2] = r.pick(pairs), p1 = r.pick([60, 80, 100, 120, 160, 200]);
  const p2 = Math.round(p1 * T2 / T1);
  const cs = v => (v < 0 ? '−' + Math.abs(v) : String(v)) + ' °C', numS = v => v < 0 ? '−' + Math.abs(v) : String(v);
  if (r.int(0, 1)) {
    const directC = c1 > 0 && c2 > 0 ? Math.round(p1 * c2 / c1) : Math.round(p1 * Math.abs(c2) / Math.abs(c1));
    return { q: `A fixed mass of gas in a rigid cylinder is at ${p1} kPa and ${cs(c1)}. It is ${T2 > T1 ? 'heated' : 'cooled'} at constant volume to ${cs(c2)}. What is the new pressure?`,
      o: R.opts(p2, [directC, +(p1 * T1 / T2).toFixed(1), p1 + Math.abs(c2 - c1), p1, p2 * 2], 'kPa'),
      x: `Convert to kelvin first: T₁ = ${numS(c1)} + 273 = ${T1} K and T₂ = ${numS(c2)} + 273 = ${T2} K. Then p₂ = p₁ × T₂ ÷ T₁ = ${p1} × ${T2} ÷ ${T1} = <b>${R.n(p2)} kPa</b> (never divide °C directly).` };
  }
  const uniq = (first, cands) => { const o = [first]; for (const s of cands) if (!o.includes(s) && o.length < 4) o.push(s); return o; };
  const directC2 = Math.round(c1 * p2 / p1), invC2 = Math.round(T1 * p1 / p2 - 273);
  return { q: `A fixed mass of gas at constant volume is at ${p1} kPa and ${cs(c1)}. Its pressure changes to ${R.n(p2)} kPa. What is its new temperature in °C?`,
    o: uniq(cs(c2), [cs(T2), cs(directC2), cs(invC2), cs(c2 + 100), cs(c2 - 100)]),
    x: `T₁ = ${numS(c1)} + 273 = ${T1} K. T₂ = T₁ × p₂ ÷ p₁ = ${T1} × ${R.n(p2)} ÷ ${p1} = ${T2} K. Convert back: ${T2} − 273 = <b>${cs(c2)}</b>.` };
}, true);
G('P7.7-g1', r => {
  const parents = [['U', 92, 238], ['U', 92, 235], ['Th', 90, 232], ['Ra', 88, 226], ['Pu', 94, 239], ['Po', 84, 210], ['Rn', 86, 222], ['Am', 95, 241]];
  const seqs = [
    [1, 2, '1 alpha (α) particle and 2 beta (β⁻) particles'],
    [2, 1, '2 alpha (α) particles and 1 beta (β⁻) particle'],
    [2, 2, '2 alpha (α) particles and 2 beta (β⁻) particles'],
    [3, 2, '3 alpha (α) particles and 2 beta (β⁻) particles'],
    [2, 1, '2 alpha (α) particles, 1 beta (β⁻) particle and 1 gamma (γ) ray']
  ];
  const [el, z, a] = r.pick(parents), [nA, nB, desc] = r.pick(seqs);
  const aEnd = a - 4 * nA, zEnd = z - 2 * nA + nB;
  const fmt = (aa, zz) => `Mass number ${aa}, atomic number ${zz}`;
  const nuc = `<span class="nuc"><sup>${a}</sup><sub>${z}</sub>${el}</span>`;
  return { q: `A nucleus of ${nuc} decays in a sequence emitting ${desc}. What are the mass number (A) and atomic number (Z) of the final nucleus?`,
    o: [fmt(aEnd, zEnd), fmt(aEnd, z - 2 * nA - nB), fmt(aEnd, z - 2 * nA), fmt(aEnd - nB, zEnd)],
    x: `Each α reduces A by 4 and Z by 2; each β⁻ leaves A unchanged and increases Z by 1 (γ changes neither). Final A = ${a} − ${4 * nA} = <b>${aEnd}</b>; final Z = ${z} − ${2 * nA} + ${nB} = <b>${zEnd}</b>.` };
}, true);

/* ---------- Wave 5 expansion (batch 2): 20 Level 3 calculation, equation-balancing & practical-data generators ---------- */
G('B2.11-g1', r => {
  const tables = [
    [[20, 160], [30, 80], [40, 40], [50, 200], 2],
    [[20, 125], [30, 50], [40, 25], [50, 250], 2],
    [[20, 100], [30, 50], [35, 20], [50, 200], 2],
    [[20, 200], [30, 100], [40, 50], [55, 250], 2],
    [[20, 250], [30, 100], [37, 80], [55, 400], 2],
    [[20, 400], [30, 200], [40, 100], [55, 500], 2],
    [[15, 200], [25, 100], [35, 40], [50, 250], 2]
  ];
  const row = r.pick(tables), pts = row.slice(0, 4), optIdx = row[4];
  const [optT, tOpt] = pts[optIdx], [, tMax] = pts[3], [, tPrev] = pts[optIdx - 1];
  const tblStr = pts.map(([T, t]) => `${T} °C → ${t} s`).join(', ');
  if (r.int(0, 1)) {
    const rate = +(1000 / tOpt).toFixed(2);
    return { q: `In a starch-amylase practical, iodine stops turning blue-black at these times: ${tblStr}. Using rate = 1000 ÷ time, what is the enzyme reaction rate at the optimum temperature?`,
      o: R.opts(rate, [+(1000 / tMax).toFixed(2), tOpt, +(1000 / tPrev).toFixed(2), +(rate * 2).toFixed(1)], 'a.u.'),
      x: `The optimum temperature has the shortest starch-disappearance time (${tOpt} s at ${optT} °C). Rate = 1000 ÷ ${tOpt} = <b>${R.n(rate)} a.u.</b> (do not pick the longest time).` };
  }
  const rate = +(1 / tOpt).toFixed(4);
  return { q: `In a starch-amylase practical, the time for starch to disappear is recorded: ${tblStr}. Using rate = 1 ÷ time, what is the reaction rate at the optimum temperature?`,
    o: R.opts(rate, [+(1 / tMax).toFixed(4), tOpt, +(1 / tPrev).toFixed(4), +(rate * 10).toFixed(3)], 's⁻¹'),
    x: `Fastest reaction means the shortest disappearance time (${tOpt} s at ${optT} °C). Rate = 1 ÷ ${tOpt} = <b>${R.n(rate)} s⁻¹</b> (a longer time means a slower rate).` };
}, true);
eqGen('B2.47-g1', r => {
  if (r.int(0, 1)) {
    const cases = [
      [12, 500, 30, 1200], [12, 500, 30, 1500], [14, 500, 32, 1500],
      [15, 400, 30, 1200], [15, 400, 35, 1600], [16, 500, 32, 1500],
      [16, 500, 40, 1600], [15, 500, 30, 1500], [12, 500, 36, 1500], [18, 500, 36, 1500]
    ];
    const [r0, v0, r1, v1] = r.pick(cases);
    const mv0 = +(r0 * v0 / 1000).toFixed(1), mv1 = +(r1 * v1 / 1000).toFixed(1), diff = +(mv1 - mv0).toFixed(1);
    const wrongDiffProd = +((r1 - r0) * (v1 - v0) / 1000).toFixed(1);
    return { q: `At rest, a student breathes at ${r0} breaths/min with a tidal volume of ${v0} cm³. During exercise, their breathing rate rises to ${r1} breaths/min and tidal volume to ${v1} cm³. By how much does their minute ventilation increase, in dm³/min?`,
      ans: diff, wrong: [mv1, diff * 1000, +(mv1 + mv0).toFixed(1), wrongDiffProd], unit: 'dm³/min',
      x: `Convert cm³ to dm³ (÷ 1000): rest = ${r0} × ${v0 / 1000} = ${R.n(mv0)} dm³/min; exercise = ${r1} × ${v1 / 1000} = ${R.n(mv1)} dm³/min. Increase = ${R.n(mv1)} − ${R.n(mv0)} = <b>${R.n(diff)} dm³/min</b>.` };
  }
  const [sec, mult] = r.pick([[15, 4], [20, 3], [30, 2]]);
  const count = r.pick([7, 8, 9, 10, 11, 12]), bpm = count * mult;
  const tvCm3 = r.pick([1000, 1250, 1500, 2000]), mv = +(bpm * tvCm3 / 1000).toFixed(1);
  return { q: `During vigorous exercise, a runner takes ${count} breaths in ${sec} seconds with a mean tidal volume of ${tvCm3} cm³ per breath. What is their minute ventilation in dm³/min?`,
    ans: mv, wrong: [mv * 1000, +(count * tvCm3 / 1000).toFixed(1), +(mv / 2).toFixed(1), +(bpm * tvCm3 / 100).toFixed(1)], unit: 'dm³/min',
    x: `Breathing rate = ${count} × (60 ÷ ${sec}) = ${bpm} breaths/min; tidal volume = ${tvCm3} ÷ 1000 = ${tvCm3 / 1000} dm³. Minute ventilation = ${bpm} × ${tvCm3 / 1000} = <b>${R.n(mv)} dm³/min</b>.` };
}, true);
eqGen('B3.25-g3', r => {
  const N = r.pick([400, 600, 800, 1000, 1200, 1600, 2000]);
  if (r.int(0, 1)) {
    const [sp, dom, rec, al] = r.pick([
      ['pea plants', 'tall', 'short', 'T'],
      ['fruit flies', 'grey-bodied', 'ebony-bodied', 'G'],
      ['mice', 'black-furred', 'white-furred', 'B'],
      ['pea plants', 'purple-flowered', 'white-flowered', 'P']
    ]);
    const aL = al.toLowerCase(), askDom = r.int(0, 1) === 1;
    const ans = askDom ? N * 0.75 : N * 0.25;
    return { q: `Two ${dom} ${sp}, each known to have one ${rec} parent (${aL}${aL}), are crossed and produce ${R.n(N)} offspring. How many offspring are expected to be ${askDom ? dom : rec}?`,
      ans, wrong: [askDom ? N * 0.25 : N * 0.75, N * 0.5, N, askDom ? N * 0.5 + 100 : N * 0.125], unit: '',
      x: `Each ${dom} parent inherited ${aL} from its ${rec} parent, so both are heterozygous (${al}${aL} × ${al}${aL}), giving a 3 : 1 phenotype ratio. Expected ${askDom ? dom : rec} = ${askDom ? '3/4' : '1/4'} × ${R.n(N)} = <b>${R.n(ans)}</b>.` };
  }
  const [sp, dom, rec, al] = r.pick([
    ['fruit fly', 'grey-bodied', 'ebony-bodied', 'G'],
    ['guinea pig', 'black-furred', 'white-furred', 'B'],
    ['pea plant', 'round-seeded', 'wrinkled-seeded', 'R']
  ]);
  const aL = al.toLowerCase(), askDom = r.int(0, 1) === 1, ans = N * 0.5, artRec = /^[aeiou]/i.test(rec) ? 'an' : 'a';
  return { q: `A ${dom} ${sp} had one ${rec} parent (${aL}${aL}). It is crossed with ${artRec} ${rec} mate (${aL}${aL}), producing ${R.n(N)} offspring. How many offspring are expected to be ${askDom ? dom : rec}?`,
    ans, wrong: [N * 0.75, N * 0.25, N, N * 0.125], unit: '',
    x: `The ${dom} parent must be heterozygous (${al}${aL}). Crossing ${al}${aL} × ${aL}${aL} gives a 1 : 1 ratio (${al}${aL} : ${aL}${aL}), so expected ${askDom ? dom : rec} = ½ × ${R.n(N)} = <b>${R.n(ans)}</b>.` };
}, true);
G('B4.9-g3', r => {
  const mode = r.int(0, 2);
  if (mode === 0) {
    const pctTrans = r.pick([4, 5, 6, 8, 10, 12, 15, 16]), pctLost = 100 - pctTrans;
    const b1 = r.pick([500, 1000, 2000, 2500, 5000]), b2 = Math.round(b1 * pctTrans / 100);
    return { q: `In a pyramid of biomass for a grassland ecosystem, producers hold ${R.n(b1)} g/m² and primary consumers hold ${R.n(b2)} g/m². What percentage of biomass energy is lost between these two trophic levels?`,
      o: R.opts(pctLost, [pctTrans, 100 - pctTrans * 2, +(100 - pctTrans / 2).toFixed(1), pctTrans * 2], '%').map(v => v.replace(' %', '%')),
      x: `Percentage transferred = (${R.n(b2)} ÷ ${R.n(b1)}) × 100 = ${pctTrans}%. Percentage lost = 100% − ${pctTrans}% = <b>${pctLost}%</b> (do not stop at % transferred).` };
  }
  const [p1, p2] = r.pick([[10, 10], [10, 15], [10, 20], [15, 20], [20, 20], [12, 25], [8, 25], [10, 25]]);
  const pctReach = +(p1 * p2 / 100).toFixed(1), pctLost = +(100 - pctReach).toFixed(1);
  if (mode === 1) return { q: `In a food chain, ${p1}% of producer energy is transferred to primary consumers, and ${p2}% of primary consumer energy reaches secondary consumers. What total percentage of the producers' energy is lost before reaching secondary consumers?`,
    o: R.opts(pctLost, [pctReach, 100 - p1 - p2, 100 - p1, p1 + p2], '%').map(v => v.replace(' %', '%')),
    x: `Fraction reaching secondary consumers = (${p1}% × ${p2}%) = ${pctReach}%. Total percentage lost = 100% − ${pctReach}% = <b>${pctLost}%</b> (never simply subtract ${p1}% and ${p2}% from 100%).` };
  const e0 = r.pick([10000, 20000, 40000, 50000, 100000]), e1 = Math.round(e0 * p1 / 100), e2 = Math.round(e1 * p2 / 100), lost = e0 - e2;
  return { q: `Producers in a pond store ${R.n(e0)} kJ of energy. ${p1}% transfers to primary consumers and ${p2}% of that transfers to secondary consumers. How much energy in total is lost between producers and secondary consumers?`,
    o: R.opts(lost, [e2, e0 - e1, e1 - e2, Math.round(e0 * (100 - p1 - p2) / 100)], 'kJ'),
    x: `Primary consumers receive ${R.n(e1)} kJ and secondary consumers receive ${R.n(e2)} kJ. Total energy lost = ${R.n(e0)} − ${R.n(e2)} = <b>${R.n(lost)} kJ</b>.` };
}, true);

G('C1.25-g2', r => {
  const eqs = [
    ['a Fe + b O₂ → c Fe₂O₃', 'a = 4, b = 3, c = 2', ['a = 2, b = 3, c = 1', 'a = 2, b = 3, c = 2', 'a = 4, b = 2, c = 2'], '4 Fe atoms and 6 O atoms on each side (4Fe + 3O₂ → 2Fe₂O₃)'],
    ['a Al + b Cl₂ → c AlCl₃', 'a = 2, b = 3, c = 2', ['a = 1, b = 3, c = 1', 'a = 2, b = 2, c = 2', 'a = 3, b = 2, c = 3'], '2 Al atoms and 6 Cl atoms on each side (2Al + 3Cl₂ → 2AlCl₃)'],
    ['C₃H₈ + a O₂ → b CO₂ + c H₂O', 'a = 5, b = 3, c = 4', ['a = 4, b = 3, c = 4', 'a = 5, b = 3, c = 8', 'a = 10, b = 3, c = 4'], '3 C, 8 H and 10 O atoms on each side (C₃H₈ + 5O₂ → 3CO₂ + 4H₂O)'],
    ['a NaOH + b H₂SO₄ → Na₂SO₄ + c H₂O', 'a = 2, b = 1, c = 2', ['a = 2, b = 1, c = 1', 'a = 1, b = 1, c = 2', 'a = 2, b = 2, c = 2'], '2 Na, 4 H, 1 S and 6 O atoms on each side (2NaOH + H₂SO₄ → Na₂SO₄ + 2H₂O)'],
    ['Fe₂O₃ + a CO → b Fe + c CO₂', 'a = 3, b = 2, c = 3', ['a = 2, b = 2, c = 2', 'a = 3, b = 2, c = 2', 'a = 1, b = 2, c = 3'], '2 Fe, 3 C and 6 O atoms on each side (Fe₂O₃ + 3CO → 2Fe + 3CO₂)'],
    ['a Mg + b HCl → MgCl₂ + c H₂', 'a = 1, b = 2, c = 1', ['a = 1, b = 1, c = 1', 'a = 2, b = 2, c = 1', 'a = 1, b = 2, c = 2'], '1 Mg, 2 H and 2 Cl atoms on each side (Mg + 2HCl → MgCl₂ + H₂)'],
    ['a Al + b O₂ → c Al₂O₃', 'a = 4, b = 3, c = 2', ['a = 2, b = 3, c = 1', 'a = 2, b = 3, c = 2', 'a = 4, b = 2, c = 2'], '4 Al atoms and 6 O atoms on each side (4Al + 3O₂ → 2Al₂O₃)']
  ];
  const [eq, right, wr, why] = r.pick(eqs);
  return { q: `Find the balancing coefficients a, b and c for: ${eq} (use 1 if no number is needed).`,
    o: [right, ...wr],
    x: `Count every atom on both sides: <b>${right}</b> gives ${why}.` };
}, true);
G('C1.26-g3', r => {
  const items = [
    ['nitrogen (N)', 'ammonium nitrate', 'NH₄NO₃', 'N = 14, H = 1, O = 16', 28, 80, false, '35%', ['17.5%', '60%', '28%'], '2 × 14 = 28; Mr = 80 (count both N atoms in NH₄NO₃)'],
    ['iron (Fe)', 'iron(III) oxide', 'Fe₂O₃', 'Fe = 56, O = 16', 112, 160, false, '70%', ['35%', '30%', '56%'], '2 × 56 = 112; Mr = 160 (do not forget the subscript 2 on Fe)'],
    ['oxygen (O)', 'calcium carbonate', 'CaCO₃', 'Ca = 40, C = 12, O = 16', 48, 100, false, '48%', ['16%', '40%', '52%'], '3 × 16 = 48; Mr = 100 (multiply O by 3, not 1)'],
    ['hydrogen (H)', 'water', 'H₂O', 'H = 1, O = 16', 2, 18, true, '11.1%', ['5.6%', '88.9%', '66.7%'], '2 × 1 = 2; Mr = 18 (mass ratio 2 ÷ 18, not atom-count ratio 2 ÷ 3)'],
    ['magnesium (Mg)', 'magnesium oxide', 'MgO', 'Mg = 24, O = 16', 24, 40, false, '60%', ['40%', '50%', '24%'], '1 × 24 = 24; Mr = 40 (a 1 : 1 formula does not mean 50% by mass)'],
    ['sulfur (S)', 'sulfuric acid', 'H₂SO₄', 'H = 1, S = 32, O = 16', 32, 98, true, '32.7%', ['65.3%', '14.3%', '32.0%'], '1 × 32 = 32; Mr = 98 (divide by Mr = 98, not 100)'],
    ['oxygen (O)', 'iron(III) oxide', 'Fe₂O₃', 'Fe = 56, O = 16', 48, 160, false, '30%', ['70%', '10%', '48%'], '3 × 16 = 48; Mr = 160 (multiply O by 3)'],
    ['carbon (C)', 'methane', 'CH₄', 'C = 12, H = 1', 12, 16, false, '75%', ['25%', '20%', '12%'], '1 × 12 = 12; Mr = 16 (mass ratio 12 ÷ 16, not atom-count 1 ÷ 5)']
  ];
  const [el, name, form, arStr, part, tot, dp1, right, wr, why] = r.pick(items);
  return { q: `What is the percentage by mass of ${el} in ${name}, ${form}${dp1 ? ', to 1 decimal place' : ''}? (${arStr})`,
    o: [right, ...wr],
    x: `% by mass = (${part} ÷ ${tot}) × 100 = <b>${right}</b>. ${why}.` };
}, true);
G('C1.33-g3', r => {
  const items = [
    ['80% carbon and 20% hydrogen', 'C = 12, H = 1', 'CH₃', ['CH₄', 'C₄H', 'CH₂'], 'C: 80 ÷ 12 = 6.67 mol; H: 20 ÷ 1 = 20 mol → ratio 1 : 3'],
    ['40% calcium, 12% carbon and 48% oxygen', 'Ca = 40, C = 12, O = 16', 'CaCO₃', ['CaC₃O', 'CaCO₂', 'Ca₃CO₄'], 'Ca: 40 ÷ 40 = 1; C: 12 ÷ 12 = 1; O: 48 ÷ 16 = 3 → ratio 1 : 1 : 3'],
    ['70% iron and 30% oxygen', 'Fe = 56, O = 16', 'Fe₂O₃', ['FeO', 'Fe₃O₂', 'FeO₂'], 'Fe: 70 ÷ 56 = 1.25; O: 30 ÷ 16 = 1.875 → ratio 1 : 1.5 → ×2 gives 2 : 3'],
    ['50% sulfur and 50% oxygen', 'S = 32, O = 16', 'SO₂', ['SO', 'S₂O', 'SO₃'], 'S: 50 ÷ 32 = 1.56; O: 50 ÷ 16 = 3.13 → ratio 1 : 2 (equal % mass does not mean 1 : 1)'],
    ['40% sulfur and 60% oxygen', 'S = 32, O = 16', 'SO₃', ['S₂O₃', 'SO₂', 'S₃O'], 'S: 40 ÷ 32 = 1.25; O: 60 ÷ 16 = 3.75 → ratio 1 : 3 (divide by Ar, never use 40 : 60 directly)'],
    ['85.7% carbon and 14.3% hydrogen', 'C = 12, H = 1', 'CH₂', ['CH₄', 'C₆H', 'CH₃'], 'C: 85.7 ÷ 12 = 7.14; H: 14.3 ÷ 1 = 14.3 → ratio 1 : 2'],
    ['60% magnesium and 40% oxygen', 'Mg = 24, O = 16', 'MgO', ['Mg₃O₂', 'Mg₂O', 'MgO₂'], 'Mg: 60 ÷ 24 = 2.5; O: 40 ÷ 16 = 2.5 → ratio 1 : 1'],
    ['75% carbon and 25% hydrogen', 'C = 12, H = 1', 'CH₄', ['C₃H', 'CH₃', 'CH₂'], 'C: 75 ÷ 12 = 6.25; H: 25 ÷ 1 = 25 → ratio 1 : 4'],
    ['52.9% aluminium and 47.1% oxygen', 'Al = 27, O = 16', 'Al₂O₃', ['AlO', 'Al₃O₂', 'AlO₂'], 'Al: 52.9 ÷ 27 = 1.96; O: 47.1 ÷ 16 = 2.94 → ratio 1 : 1.5 → ×2 gives 2 : 3']
  ];
  const [comp, arStr, right, wr, why] = r.pick(items);
  return { q: `A compound has the percentage composition by mass: ${comp}. What is its empirical formula? (${arStr})`,
    o: [right, ...wr],
    x: `Divide each percentage by its Ar: ${why} → <b>${right}</b>.` };
}, true);
G('C2.35-g1', r => {
  const rxns = [
    ['magnesium', 'dilute hydrochloric acid', 'magnesium chloride + hydrogen', ['magnesium chloride + water', 'magnesium chlorate + hydrogen', 'magnesium oxide + hydrogen'], 'metal + acid → salt + hydrogen (HCl forms a chloride salt)'],
    ['zinc', 'dilute sulfuric acid', 'zinc sulfate + hydrogen', ['zinc sulfate + water', 'zinc sulfide + hydrogen', 'zinc oxide + hydrogen'], 'metal + acid → salt + hydrogen (H₂SO₄ forms a sulfate salt)'],
    ['iron', 'dilute hydrochloric acid', 'iron(II) chloride + hydrogen', ['iron(II) chloride + water', 'iron(II) chlorate + hydrogen', 'iron(II) oxide + hydrogen'], 'metal + acid → salt + hydrogen (not water)'],
    ['magnesium', 'dilute sulfuric acid', 'magnesium sulfate + hydrogen', ['magnesium sulfate + water', 'magnesium sulfide + hydrogen', 'magnesium oxide + hydrogen'], 'metal + acid → salt + hydrogen (H₂SO₄ forms a sulfate, not sulfide)'],
    ['copper(II) oxide', 'dilute sulfuric acid', 'copper(II) sulfate + water', ['copper(II) sulfate + hydrogen', 'copper(II) sulfide + water', 'copper(II) sulfate + oxygen'], 'metal oxide + acid → salt + water (no hydrogen gas is evolved)'],
    ['magnesium oxide', 'dilute nitric acid', 'magnesium nitrate + water', ['magnesium nitrate + hydrogen', 'magnesium nitride + water', 'magnesium nitrate + oxygen'], 'metal oxide + acid → salt + water (HNO₃ forms a nitrate salt)'],
    ['zinc oxide', 'dilute hydrochloric acid', 'zinc chloride + water', ['zinc chloride + hydrogen', 'zinc chlorate + water', 'zinc chloride + oxygen'], 'metal oxide + acid → salt + water (HCl forms a chloride salt)'],
    ['calcium oxide', 'dilute nitric acid', 'calcium nitrate + water', ['calcium nitrate + hydrogen', 'calcium nitride + water', 'calcium nitrate + oxygen'], 'metal oxide + acid → salt + water (HNO₃ forms a nitrate, not nitride)'],
    ['sodium hydroxide', 'dilute hydrochloric acid', 'sodium chloride + water', ['sodium chloride + hydrogen', 'sodium chlorate + water', 'sodium chloride + oxygen'], 'alkali + acid → salt + water (neutralisation)'],
    ['potassium hydroxide', 'dilute sulfuric acid', 'potassium sulfate + water', ['potassium sulfate + hydrogen', 'potassium sulfide + water', 'potassium sulfate + oxygen'], 'alkali + acid → salt + water (H₂SO₄ forms a sulfate salt)'],
    ['sodium hydroxide', 'dilute nitric acid', 'sodium nitrate + water', ['sodium nitrate + hydrogen', 'sodium nitride + water', 'sodium nitrite + hydrogen'], 'alkali + acid → salt + water (HNO₃ forms a nitrate salt)'],
    ['calcium carbonate', 'dilute hydrochloric acid', 'calcium chloride + water + carbon dioxide', ['calcium chloride + hydrogen + carbon dioxide', 'calcium chlorate + water + carbon dioxide', 'calcium chloride + oxygen + carbon dioxide'], 'metal carbonate + acid → salt + water + carbon dioxide'],
    ['copper(II) carbonate', 'dilute sulfuric acid', 'copper(II) sulfate + water + carbon dioxide', ['copper(II) sulfate + hydrogen + carbon dioxide', 'copper(II) sulfide + water + carbon dioxide', 'copper(II) sulfate + oxygen + carbon dioxide'], 'metal carbonate + acid → salt + water + carbon dioxide'],
    ['magnesium carbonate', 'dilute nitric acid', 'magnesium nitrate + water + carbon dioxide', ['magnesium nitrate + hydrogen + carbon dioxide', 'magnesium nitride + water + carbon dioxide', 'magnesium nitrate + oxygen + carbon dioxide'], 'metal carbonate + acid → salt + water + carbon dioxide'],
    ['sodium carbonate', 'dilute nitric acid', 'sodium nitrate + water + carbon dioxide', ['sodium nitrate + hydrogen + carbon dioxide', 'sodium nitride + water + carbon dioxide', 'sodium nitrate + oxygen + carbon dioxide'], 'metal carbonate + acid → salt + water + carbon dioxide']
  ];
  const [base, acid, right, wr, why] = r.pick(rxns);
  return { q: `Which products are formed when ${base} reacts completely with ${acid}?`,
    o: [right, ...wr],
    x: `Rule: ${why}. Products: <b>${right}</b>.` };
}, true);
eqGen('C3.3-g3', r => {
  const [m, dT] = r.pick([
    [100, 5], [100, 10], [100, 15], [100, 20], [100, 25], [100, 30],
    [200, 5], [200, 10], [200, 15], [200, 20], [200, 25], [200, 30],
    [250, 4], [250, 8], [250, 10], [250, 12], [250, 20], [250, 24],
    [500, 4], [500, 6], [500, 8], [500, 10], [500, 12], [500, 16]
  ]);
  const qJ = Math.round(m * 4.2 * dT), qKj = +(qJ / 1000).toFixed(2);
  if (r.int(0, 1)) {
    return { q: `A burning fuel transfers ${qKj} kJ of heat energy to ${m} g of water (c = 4.2 J/g °C). What is the temperature rise (ΔT) of the water?`,
      ans: dT, wrong: [+(dT / 1000).toFixed(4), +(qJ / m).toFixed(1), +(dT * 4.2).toFixed(1), dT * 2], unit: '°C',
      x: `Convert to joules first: Q = ${qKj} × 1000 = ${R.n(qJ)} J. Then ΔT = Q ÷ (m × c) = ${R.n(qJ)} ÷ (${m} × 4.2) = <b>${dT} °C</b>.` };
  }
  const t0 = r.pick([18, 19, 20, 21, 22]), tFinal = t0 + dT;
  return { q: `${m} g of water starts at ${t0} °C and absorbs ${qKj} kJ of heat energy from a spirit burner (c = 4.2 J/g °C). What is the final temperature of the water?`,
    ans: tFinal, wrong: [dT, t0 + Math.round(qJ / m), t0 + Math.round(dT / 2), tFinal + t0], unit: '°C',
    x: `Q = ${qKj} × 1000 = ${R.n(qJ)} J. ΔT = ${R.n(qJ)} ÷ (${m} × 4.2) = ${dT} °C. Final temperature = ${t0} + ${dT} = <b>${tFinal} °C</b> (remember to add T₀).` };
}, true);
eqGen('C4.46-g1', r => {
  const polys = [
    ['poly(ethene)', 'ethene', 'C₂H₄', 28, 'C = 12, H = 1', 14],
    ['poly(propene)', 'propene', 'C₃H₆', 42, 'C = 12, H = 1', 28],
    ['poly(chloroethene)', 'chloroethene', 'C₂H₃Cl', 62.5, 'C = 12, H = 1, Cl = 35.5', 28],
    ['poly(tetrafluoroethene)', 'tetrafluoroethene', 'C₂F₄', 100, 'C = 12, F = 19', 31]
  ];
  const [poly, mono, form, mrM, arStr, wrongMr] = r.pick(polys);
  const n = r.pick([200, 400, 600, 800, 1000, 1200]), mrP = Math.round(n * mrM);
  if (r.int(0, 1)) {
    return { q: `A chain of ${poly} (monomer ${mono}, ${form}) has a relative molecular mass of ${R.n(mrP)}. How many monomer units are joined in this polymer chain? (${arStr})`,
      ans: n, wrong: [Math.round(mrP / wrongMr), n / 2, n * 2, n * 10], unit: '',
      x: `Monomer Mr(${form}) = ${mrM}. In addition polymerisation no atoms are lost, so n = ${R.n(mrP)} ÷ ${mrM} = <b>${R.n(n)}</b>.` };
  }
  return { q: `An addition polymer chain of ${poly} is formed by joining ${R.n(n)} molecules of ${mono} (${form}). What is the relative molecular mass of the polymer chain? (${arStr})`,
    ans: mrP, wrong: [Math.round(n * wrongMr), mrP / 2, mrP * 2, n + mrM], unit: '',
    x: `Monomer Mr(${form}) = ${mrM}. Addition polymerisation loses no small molecules, so Mr(polymer) = ${R.n(n)} × ${mrM} = <b>${R.n(mrP)}</b>.` };
}, true);

eqGen('P1.4-g2', r => {
  const trips = [
    [10, 20, 25, 10], [12, 30, 24, 10], [8, 15, 20, 5], [6, 20, 18, 10],
    [10, 40, 30, 10], [15, 20, 30, 10], [12, 15, 20, 25], [5, 12, 15, 8]
  ];
  const [v1, t1, v2, t2] = r.pick(trips);
  const d1 = v1 * t1, d2 = v2 * t2, totD = d1 + d2, totT = t1 + t2, vAvg = totD / totT;
  const meanTrap = +((v1 + v2) / 2).toFixed(1);
  if (r.int(0, 1)) {
    return { q: `A cyclist travels ${d1} m in ${t1} s on a level road, then ${d2} m in ${t2} s downhill. What is the cyclist's average speed for the whole journey?`,
      ans: vAvg, wrong: [meanTrap, v1 + v2, v2, +(totT / totD).toFixed(2)], unit: 'm/s',
      x: `Average speed = total distance ÷ total time = (${d1} + ${d2}) ÷ (${t1} + ${t2}) = ${totD} ÷ ${totT} = <b>${R.n(vAvg)} m/s</b> (not the mean of speeds ${meanTrap} m/s).` };
  }
  return { q: `A car drives ${d1} m at a steady ${v1} m/s, then ${d2} m at a steady ${v2} m/s. What is its average speed for the entire journey?`,
    ans: vAvg, wrong: [meanTrap, v1 + v2, v1, +(totD / (v1 + v2)).toFixed(1)], unit: 'm/s',
    x: `Find each time first: t₁ = ${d1} ÷ ${v1} = ${t1} s and t₂ = ${d2} ÷ ${v2} = ${t2} s. Average speed = (${d1} + ${d2}) ÷ (${t1} + ${t2}) = ${totD} ÷ ${totT} = <b>${R.n(vAvg)} m/s</b> (not (${v1} + ${v2}) ÷ 2 = ${meanTrap} m/s).` };
}, true);
eqGen('P1.16-g1', r => {
  const m = r.pick([800, 1000, 1200, 1500, 1600]), a = r.pick([2, 2.5, 3, 4, 5]), t = r.pick([4, 5, 6]);
  const u = a * t, F = Math.round(m * a), d = +(0.5 * u * t).toFixed(1), art = m === 800 ? 'An' : 'A';
  if (r.int(0, 1)) {
    return { q: `${art} ${R.n(m)} kg car travelling at ${R.n(u)} m/s brakes uniformly and comes to rest in ${t} s. What is the size of the average braking force opposing its motion?`,
      ans: F, wrong: [m * u, Math.round(m * u * t), +(m * t / u).toFixed(1), F / 2], unit: 'N',
      x: `Deceleration = (v − u) ÷ t = (0 − ${R.n(u)}) ÷ ${t} = −${R.n(a)} m/s². Braking force magnitude F = m × a = ${R.n(m)} × ${R.n(a)} = <b>${R.n(F)} N</b>.` };
  }
  return { q: `${art} ${R.n(m)} kg car travelling at ${R.n(u)} m/s brakes uniformly to rest in ${t} s under a constant braking force of ${R.n(F)} N. What is its braking distance?`,
    ans: d, wrong: [u * t, a, d * 4, d / 2], unit: 'm',
    x: `With uniform deceleration to rest, average speed = ½ × u = ${R.n(u / 2)} m/s, so braking distance d = ½ × u × t = ½ × ${R.n(u)} × ${t} = <b>${R.n(d)} m</b> (remember the factor of ½).` };
}, true);
G('P2.4-g3', r => {
  const apps = [
    ['food blender', 0.46, '2.0', '3 A', '5 A', '13 A', '0.2'],
    ['slow cooker', 0.575, '2.5', '3 A', '5 A', '13 A', '0.3'],
    ['desktop computer', 0.345, '1.5', '3 A', '5 A', '13 A', '0.2'],
    ['toaster', 0.92, '4.0', '5 A', '3 A', '13 A', '0.4'],
    ['hairdryer', 0.805, '3.5', '5 A', '3 A', '13 A', '0.4'],
    ['coffee maker', 1.035, '4.5', '5 A', '3 A', '13 A', '0.5'],
    ['microwave oven', 1.38, '6.0', '13 A', '5 A', '3 A', '0.6'],
    ['electric iron', 1.84, '8.0', '13 A', '5 A', '3 A', '0.8'],
    ['electric kettle', 2.3, '10.0', '13 A', '5 A', '3 A', '1.0'],
    ['fan heater', 2.76, '12.0', '13 A', '5 A', '3 A', '1.2']
  ];
  const [name, pKw, iStr, fuse, wf1, wf2, badI] = r.pick(apps), pW = Math.round(pKw * 1000);
  return { q: `A ${pKw} kW ${name} runs on the 230 V UK mains supply. Standard plug fuses are 3 A, 5 A and 13 A. What is its normal current and which fuse should be fitted?`,
    o: [`${iStr} A, fit a ${fuse} fuse`, `${iStr} A, fit a ${wf1} fuse`, `${iStr} A, fit a ${wf2} fuse`, `${badI} A, fit a 3 A fuse`],
    x: `Convert kW to W: ${pKw} kW = ${R.n(pW)} W. Normal current I = P ÷ V = ${R.n(pW)} ÷ 230 = ${iStr} A. Fit the standard fuse rated just above normal current: <b>${iStr} A, fit a ${fuse} fuse</b>.` };
}, true);
eqGen('P2.17-g1', r => {
  if (r.int(0, 1)) {
    const [i1, i2, i3] = r.pick([[0.4, 0.6, 1.2], [0.5, 0.8, 1.5], [0.3, 0.7, 1.4], [0.6, 0.9, 1.2], [0.4, 1.1, 0.8], [0.5, 1.2, 0.9], [0.8, 1.4, 0.6], [0.3, 0.5, 1.1]]);
    const iTot = +(i1 + i2 + i3).toFixed(1);
    return { q: `A power supply delivers a total current of ${R.n(iTot)} A to three parallel branches. Branch 1 carries ${R.n(i1)} A and branch 2 carries ${R.n(i2)} A. What current flows in branch 3?`,
      ans: i3, wrong: [iTot, +(i1 + i2).toFixed(1), +(iTot + i1 + i2).toFixed(1), +(iTot / 3).toFixed(2)], unit: 'A',
      x: `Current is conserved at a junction: I_total = I₁ + I₂ + I₃. So I₃ = ${R.n(iTot)} − (${R.n(i1)} + ${R.n(i2)}) = <b>${R.n(i3)} A</b>.` };
  }
  const iLampMa = r.pick([200, 250, 300, 400, 500, 600]), iLampA = iLampMa / 1000;
  const iMotor = r.pick([0.7, 0.9, 1.1, 1.3, 1.5, 1.7].filter(v => v !== 2 * iLampA));
  const iTot = +(2 * iLampA + iMotor).toFixed(2);
  return { q: `A main wire carrying ${R.n(iTot)} A splits at a junction into three parallel branches: two identical lamps each drawing ${iLampMa} mA, and a motor. What current flows through the motor?`,
    ans: iMotor, wrong: [+(iTot - iLampA).toFixed(2), +(2 * iLampA).toFixed(2), iTot, +(iTot / 3).toFixed(2)], unit: 'A',
    x: `Convert mA to A: each lamp draws ${iLampA} A, so two lamps draw ${R.n(2 * iLampA)} A. Motor current = ${R.n(iTot)} − ${R.n(2 * iLampA)} = <b>${R.n(iMotor)} A</b>.` };
}, true);
eqGen('P2.18-g1', r => {
  const cases = [
    [12, 4, 6], [12, 3, 6], [12, 4, 12], [12, 6, 8], [12, 8, 12],
    [24, 6, 8], [24, 4, 12], [24, 8, 12], [24, 6, 12], [6, 2, 6], [6, 3, 4], [18, 6, 9]
  ];
  const [V, R1, R2] = r.pick(cases), I1 = +(V / R1).toFixed(2), I2 = +(V / R2).toFixed(2), Itot = +(I1 + I2).toFixed(2);
  if (r.int(0, 1)) {
    return { q: `Two resistors R₁ and R₂ are connected in parallel across a ${V} V battery. The total supply current is ${R.n(Itot)} A and the current through R₂ is ${R.n(I2)} A. What is the resistance of R₁?`,
      ans: R1, wrong: [+(V / Itot).toFixed(2), +(V / (2 * I1)).toFixed(2), R2, +(I1 / V).toFixed(2)], unit: 'Ω',
      x: `Voltage across every parallel branch equals the supply voltage (${V} V). Branch current I₁ = ${R.n(Itot)} − ${R.n(I2)} = ${R.n(I1)} A, so R₁ = V ÷ I₁ = ${V} ÷ ${R.n(I1)} = <b>${R1} Ω</b>.` };
  }
  return { q: `Resistor R₁ (${R1} Ω) and resistor R₂ (${R2} Ω) are connected in parallel to a battery. The current in R₁ is ${R.n(I1)} A. What current flows through R₂?`,
    ans: I2, wrong: [I1, +(V / (R1 + R2)).toFixed(2), +(I1 * R2 / R1).toFixed(2), +(V * R2).toFixed(1)], unit: 'A',
    x: `Shared parallel voltage V = I₁ × R₁ = ${R.n(I1)} × ${R1} = ${V} V. Since R₂ has the same ${V} V across it, I₂ = V ÷ R₂ = ${V} ÷ ${R2} = <b>${R.n(I2)} A</b>.` };
}, true);
eqGen('P3.3-g2', r => {
  const mode = r.int(0, 2);
  if (mode === 0) {
    const tMs = r.pick([2, 4, 5, 8, 10, 20, 25, 40, 50]), f = 1000 / tMs;
    return { q: `A sound wave displayed on an oscilloscope has a time period of ${tMs} ms (milliseconds). What is its frequency in hertz (Hz)?`,
      ans: f, wrong: [+(1 / tMs).toFixed(3), tMs, f / 10, f * 10], unit: 'Hz',
      x: `Convert milliseconds to seconds: T = ${tMs} ÷ 1000 = ${tMs / 1000} s. Frequency f = 1 ÷ T = 1 ÷ ${tMs / 1000} = <b>${R.n(f)} Hz</b>.` };
  }
  if (mode === 1) {
    const fKhz = r.pick([0.2, 0.25, 0.4, 0.5, 1]), f = fKhz * 1000, T = 1 / f;
    return { q: `A signal generator produces a wave of frequency ${fKhz} kHz. What is its time period in seconds (s)?`,
      ans: T, wrong: [+(1 / fKhz).toFixed(2), fKhz, T * 10, T / 10], unit: 's',
      x: `Convert kHz to Hz: f = ${fKhz} × 1000 = ${f} Hz. Time period T = 1 ÷ f = 1 ÷ ${f} = <b>${R.n(T)} s</b>.` };
  }
  const fKhz = r.pick([0.2, 0.25, 0.4, 0.5, 2, 2.5, 4, 5]), tMs = +(1 / fKhz).toFixed(2);
  return { q: `An ultrasound wave has a frequency of ${fKhz} kHz. What is the time period of one complete wave, in milliseconds (ms)?`,
    ans: tMs, wrong: [+(tMs / 1000).toFixed(5), fKhz, +(tMs * 10).toFixed(1), +(tMs / 10).toFixed(3)], unit: 'ms',
    x: `f = ${fKhz} kHz = ${fKhz * 1000} Hz. T = 1 ÷ ${fKhz * 1000} = ${R.n(tMs / 1000)} s = <b>${R.n(tMs)} ms</b> (multiply seconds by 1000 for ms).` };
}, true);
G('P3.18-g2', r => {
  const cases = [
    ['clear plastic', 1.25, 30.0, 0.500, 23.6, 0.400],
    ['zirconia crystal', 2.00, 30.0, 0.500, 14.5, 0.250],
    ['crown glass', 1.50, 36.9, 0.600, 23.6, 0.400],
    ['dense crystal', 2.00, 36.9, 0.600, 17.5, 0.300],
    ['flint glass', 1.60, 53.1, 0.800, 30.0, 0.500],
    ['zirconia crystal', 2.00, 53.1, 0.800, 23.6, 0.400],
    ['crown glass', 1.50, 48.6, 0.750, 30.0, 0.500],
    ['crown glass', 1.50, 64.2, 0.900, 36.9, 0.600],
    ['dense glass', 1.80, 64.2, 0.900, 30.0, 0.500],
    ['mineral oil', 1.40, 44.4, 0.700, 30.0, 0.500],
    ['crown glass', 1.50, 46.1, 0.720, 28.7, 0.480],
    ['flint glass', 1.60, 46.1, 0.720, 26.7, 0.450]
  ];
  const [mat, n, iDeg, sinI, rDeg, sinR] = r.pick(cases), f2 = v => v.toFixed(2);
  const uniq = (first, cands) => { const o = [first]; for (const s of cands) if (!o.includes(s) && o.length < 4) o.push(s); return o; };
  if (r.int(0, 1)) {
    return { q: `A ray of light enters ${mat} (n = ${n.toFixed(2)}) from air at an angle of incidence of ${iDeg}° (sin ${iDeg}° = ${sinI.toFixed(3)}). What is the value of sin r?`,
      o: uniq(f2(sinR), [f2(sinI * n), f2(n / sinI), f2(sinI), f2(1 / n), f2(sinR + 0.15)]),
      x: `Rearrange n = sin i ÷ sin r to get sin r = sin i ÷ n = ${sinI.toFixed(3)} ÷ ${n.toFixed(2)} = <b>${f2(sinR)}</b>.` };
  }
  return { q: `A ray of light enters ${mat} (n = ${n.toFixed(2)}) from air and refracts at ${rDeg}° to the normal (sin ${rDeg}° = ${sinR.toFixed(3)}). What is the value of sin i?`,
    o: uniq(f2(sinI), [f2(sinR / n), f2(n / sinR), f2(sinR), f2(1 / n), f2(sinI + 0.15)]),
    x: `Rearrange n = sin i ÷ sin r to get sin i = n × sin r = ${n.toFixed(2)} × ${sinR.toFixed(3)} = <b>${f2(sinI)}</b>.` };
}, true);
eqGen('P4.11-g2', r => {
  const cases = [
    [20, 1.5, 5], [30, 2, 5], [40, 1.5, 6], [50, 2, 8], [60, 2, 10],
    [80, 1.5, 6], [100, 1.2, 4], [120, 2, 8], [40, 3, 10], [60, 1.5, 5]
  ];
  const [m, h, d] = r.pick(cases), W = Math.round(m * 10 * h), F = Math.round(W / d);
  if (r.int(0, 1)) {
    return { q: `A ${m} kg crate is pulled smoothly up a frictionless ramp of length ${d} m to raise it by a vertical height of ${h} m (g = 10 N/kg). What pulling force along the ramp is needed?`,
      ans: F, wrong: [m * 10, W, +(m * h / d).toFixed(1), +(m * 10 * d / h).toFixed(1)], unit: 'N',
      x: `Work done equals GPE gained: W = mgh = ${m} × 10 × ${h} = ${R.n(W)} J. Along the smooth ramp, F = W ÷ d = ${R.n(W)} ÷ ${d} = <b>${F} N</b> (smaller than the ${m * 10} N weight).` };
  }
  return { q: `A worker pushes a ${m} kg barrel up a smooth ramp to raise it vertically by ${h} m (g = 10 N/kg). If the worker pushes with a steady force of ${F} N along the ramp, how long must the ramp be?`,
    ans: d, wrong: [h, +(m * h / F).toFixed(2), +(m * 10 / F).toFixed(1), d * 2, W], unit: 'm',
    x: `Vertical work required W = mgh = ${m} × 10 × ${h} = ${R.n(W)} J. Since W = F × d, ramp length d = ${R.n(W)} ÷ ${F} = <b>${d} m</b>.` };
}, true);
eqGen('P5.3-g2', r => {
  const mats = [['oak wood', 0.8], ['glass', 2.5], ['granite', 2.6], ['aluminium', 2.7], ['iron', 7.8], ['brass', 8.5], ['copper', 8.9]];
  const [mat, rho] = r.pick(mats), mode = r.int(0, 2);
  if (mode === 0) {
    const V = r.pick([200, 400, 500, 600, 800, 1000]), mG = Math.round(rho * V), mKg = +(mG / 1000).toFixed(2);
    return { q: `A block of ${mat} has a density of ${rho} g/cm³ and a volume of ${V} cm³. What is its mass in kilograms (kg)?`,
      ans: mKg, wrong: [mG, +(V / rho).toFixed(1), +(mKg * 10).toFixed(1), +(mKg / 10).toFixed(3)], unit: 'kg',
      x: `m = ρ × V = ${rho} × ${V} = ${R.n(mG)} g. Divide by 1000 for kg: ${R.n(mG)} ÷ 1000 = <b>${R.n(mKg)} kg</b>.` };
  }
  if (mode === 1) {
    const V = r.pick([200, 400, 500, 600, 800, 1000]), mG = Math.round(rho * V), mKg = +(mG / 1000).toFixed(2);
    return { q: `A sample of ${mat} has a mass of ${R.n(mKg)} kg and a density of ${rho} g/cm³. What is its volume in cm³?`,
      ans: V, wrong: [+(mKg / rho).toFixed(3), Math.round(mG * rho), V / 10, V * 10], unit: 'cm³',
      x: `Convert mass to grams first: ${R.n(mKg)} kg = ${R.n(mG)} g. Then V = m ÷ ρ = ${R.n(mG)} ÷ ${rho} = <b>${V} cm³</b>.` };
  }
  const [L, W, H] = r.pick([[10, 5, 4], [10, 10, 4], [10, 10, 5], [20, 5, 5], [20, 10, 4], [20, 10, 5]]);
  const V = L * W * H, mG = Math.round(rho * V), mKg = +(mG / 1000).toFixed(2);
  return { q: `A rectangular ${mat} block measures ${L} cm × ${W} cm × ${H} cm and has a mass of ${R.n(mKg)} kg. What is its density in g/cm³?`,
    ans: rho, wrong: [+(mKg / V).toFixed(4), +(V / mG).toFixed(3), +(rho * 10).toFixed(1), +(rho / 10).toFixed(2)], unit: 'g/cm³',
    x: `Volume V = ${L} × ${W} × ${H} = ${V} cm³; mass = ${R.n(mKg)} × 1000 = ${R.n(mG)} g. Density ρ = ${R.n(mG)} ÷ ${V} = <b>${rho} g/cm³</b>.` };
}, true);
eqGen('P7.13-g3', r => {
  const hl = r.pick([3, 4, 5, 6, 8, 10, 12, 15]), unit = r.pick(['minutes', 'hours', 'days', 'years']);
  const k = r.pick([3, 4, 5]), aEnd = r.pick([15, 20, 25, 30, 40, 50]), a0 = aEnd * (2 ** k), tTot = hl * k;
  const seq = [...Array(k + 1)].map((_, i) => a0 / (2 ** i)).join(' → ');
  if (r.int(0, 1)) {
    return { q: `A radioactive isotope has a half-life of ${hl} ${unit} and an initial activity of ${R.n(a0)} Bq. How long does it take for its activity to fall to ${aEnd} Bq?`,
      ans: tTot, wrong: [hl * (2 ** k), hl * (k - 1), hl * (k + 1), hl * (k + 2)], unit,
      x: `Count the halvings: ${seq} Bq is ${k} half-lives. Elapsed time = ${k} × ${hl} = <b>${tTot} ${unit}</b> (multiply half-life by ${k}, not by 2^${k} = ${2 ** k}).` };
  }
  return { q: `A radioactive source has a half-life of ${hl} ${unit}. After ${tTot} ${unit}, its activity is ${aEnd} Bq. What was its initial activity at the start?`,
    ans: a0, wrong: [aEnd * k, aEnd * 2 * k, aEnd * (2 ** (k - 1)), aEnd * (2 ** (k + 1))], unit: 'Bq',
    x: `Number of half-lives = ${tTot} ÷ ${hl} = ${k}. Doubling backwards ${k} times gives A₀ = ${aEnd} × 2^${k} = ${aEnd} × ${2 ** k} = <b>${R.n(a0)} Bq</b>.` };
}, true);

/* ---------- Wave 7 Quantitative Generators (+10 Bio, +8 Chem, +6 Phys) ---------- */
eqGen('B2.2-g1', r => {
  const specs = [['palisade cell', 50, 400], ['cheek cell', 60, 250], ['root hair cell', 120, 150], ['guard cell', 25, 600], ['onion epidermal cell', 80, 300], ['leaf mesophyll cell', 40, 500]];
  const [cell, actUm, mag] = r.pick(specs), imgMm = +(actUm * mag / 1000).toFixed(1);
  if (r.int(0, 1)) {
    return { q: `On a photomicrograph at ×${mag} magnification, a ${cell} measures ${imgMm} mm across. What is its actual width in micrometres (μm)? (1 mm = 1000 μm)`,
      ans: actUm, wrong: [+(imgMm / mag).toFixed(4), imgMm * mag, actUm * 10, actUm / 10], unit: 'μm',
      x: `Convert image size to μm first: ${imgMm} mm × 1000 = ${R.n(imgMm * 1000)} μm. Actual size A = I ÷ M = ${R.n(imgMm * 1000)} ÷ ${mag} = <b>${actUm} μm</b>.` };
  }
  return { q: `A ${cell} has an actual width of ${actUm} μm and appears ${imgMm} mm wide in a drawing. What is the magnification of the drawing? (1 mm = 1000 μm)`,
    ans: mag, wrong: [+(imgMm / actUm).toFixed(3), mag / 10, mag * 10, Math.round(actUm * imgMm)], unit: '×',
    x: `Convert both to μm: ${imgMm} mm = ${R.n(imgMm * 1000)} μm. Magnification M = I ÷ A = ${R.n(imgMm * 1000)} ÷ ${actUm} = <b>${mag} ×</b> (always match units before dividing).` };
}, true);

eqGen('B2.15-g1', r => {
  const L = r.pick([1, 2, 3, 4, 5, 6, 10]), sa = 6 * L * L, vol = L * L * L, ratio = +(6 / L).toFixed(2);
  return { q: `An agar cube modelling a cell has side length ${L} cm. What is its surface area to volume ratio (expressed as single value SA ÷ V in cm⁻¹)?`,
    ans: ratio, wrong: [+(L / 6).toFixed(2), sa, vol, +(sa * vol).toFixed(0), ratio * 2], unit: 'cm⁻¹',
    x: `Surface area = 6 × ${L}² = ${sa} cm² and volume = ${L}³ = ${vol} cm³, so SA ÷ V = ${sa} ÷ ${vol} = <b>${R.n(ratio)} cm⁻¹</b> (larger cubes have smaller SA:V ratios).` };
}, true);

eqGen('B2.17-g3', r => {
  const m0 = r.pick([2.0, 2.5, 4.0, 5.0]), pct = r.pick([8, 10, 12, 15, 20, 25]), dm = +(m0 * pct / 100).toFixed(2), m1 = +(m0 + dm).toFixed(2);
  if (r.int(0, 1)) {
    return { q: `A potato cylinder of initial mass ${m0.toFixed(2)} g is placed in pure water for 40 minutes and its final mass rises to ${m1.toFixed(2)} g. What is the percentage increase in mass?`,
      ans: pct, wrong: [+(dm / m1 * 100).toFixed(1), +(dm * 100).toFixed(1), +(m1 / m0 * 10).toFixed(1), pct * 2], unit: '%',
      x: `Mass gain = ${m1.toFixed(2)} − ${m0.toFixed(2)} = ${dm.toFixed(2)} g. Percentage change = (change ÷ initial mass) × 100 = (${dm.toFixed(2)} ÷ ${m0.toFixed(2)}) × 100 = <b>${pct}%</b> (divide by initial mass, not final mass).` };
  }
  return { q: `A potato cylinder of initial mass ${m0.toFixed(2)} g gains ${pct}% in mass by osmosis in dilute sucrose solution. What is its final mass in grams?`,
    ans: m1, wrong: [+(m0 - dm).toFixed(2), dm, +(m0 + pct / 100).toFixed(2), +(m0 * (1 + pct / 10)).toFixed(2)], unit: 'g',
    x: `Mass gained by osmosis = ${pct}% of ${m0.toFixed(2)} g = ${dm.toFixed(2)} g, giving final mass = ${m0.toFixed(2)} + ${dm.toFixed(2)} = <b>${m1.toFixed(2)} g</b>.` };
}, true);

eqGen('B2.26-g1', r => {
  const mw = r.pick([20, 25, 50]), dT = r.pick([10, 15, 20, 25, 30]), mf = r.pick([0.5, 1.0, 1.5, 2.0]);
  const Q = mw * 4.2 * dT, perG = +(Q / mf).toFixed(0);
  return { q: `Burning ${mf} g of a dry snack food heats ${mw} g of water in a boiling tube by ${dT} °C (specific heat capacity of water = 4.2 J/g °C). How much thermal energy was transferred to the water per gram of food burned?`,
    ans: perG, wrong: [Q, +(Q * mf).toFixed(0), +(mw * dT / mf).toFixed(1), +(perG / 10).toFixed(0)], unit: 'J/g',
    x: `Energy gained by water Q = ${mw} × 4.2 × ${dT} = ${R.n(Q)} J. Dividing by the ${mf} g mass of food burned gives ${R.n(Q)} ÷ ${mf} = <b>${R.n(perG)} J/g</b>.` };
}, true);

eqGen('B2.39-g1', r => {
  const dist = r.pick([18, 24, 30, 36, 45, 60]), mins = r.pick([10, 15, 20, 30]), mass = r.pick([2, 3, 5]);
  const rate = +(dist / (mins * mass)).toFixed(2);
  return { q: `In a respirometer containing ${mass} g of germinating pea seeds (with soda lime absorbing CO₂), the coloured oil drop moves ${dist} mm in ${mins} minutes. What is the rate of movement per gram of seeds?`,
    ans: rate, wrong: [+(dist / mins).toFixed(2), +(dist * mass / mins).toFixed(2), +(mins / dist).toFixed(2), +(rate * 10).toFixed(1)], unit: 'mm/(min·g)',
    x: `Rate per minute = ${dist} ÷ ${mins} = ${R.n(dist / mins)} mm/min; dividing by ${mass} g of seeds standardises for biomass: ${R.n(dist / mins)} ÷ ${mass} = <b>${R.n(rate)} mm/(min·g)</b>.` };
}, true);

eqGen('B2.53-g1', r => {
  const mm = r.pick([15, 20, 24, 30, 36, 45]), mins = r.pick([5, 6, 10, 12, 15]), perHr = Math.round(mm * 60 / mins);
  return { q: `A leafy shoot draws an air bubble ${mm} mm along a calibrated capillary tube in ${mins} minutes. At this steady rate, how far would the bubble move in 1 hour (60 minutes)?`,
    ans: perHr, wrong: [+(mm / mins).toFixed(1), mm * mins, +(perHr / 10).toFixed(1), mm + 60], unit: 'mm/h',
    x: `Rate per minute = ${mm} ÷ ${mins} = ${R.n(mm / mins)} mm/min. Multiply by 60 minutes per hour: ${R.n(mm / mins)} × 60 = <b>${R.n(perHr)} mm/h</b>.` };
}, true);

eqGen('B2.59-g1', r => {
  const volMl = r.pick([200, 300, 400, 450, 500]), plasmaPct = r.pick([52, 55, 56, 60]);
  const cellsPct = 100 - plasmaPct, cellVol = +(volMl * cellsPct / 100).toFixed(1);
  return { q: `A donated blood bag holds ${volMl} cm³ of whole blood, of which ${plasmaPct}% by volume is liquid plasma. What total volume is occupied by the blood cells and platelets?`,
    ans: cellVol, wrong: [+(volMl * plasmaPct / 100).toFixed(1), cellsPct, volMl - plasmaPct, +(cellVol / 2).toFixed(1)], unit: 'cm³',
    x: `Cells and platelets make up 100% − ${plasmaPct}% = ${cellsPct}% of whole blood volume: (${cellsPct} ÷ 100) × ${volMl} = <b>${R.n(cellVol)} cm³</b> (do not give the ${R.n(volMl * plasmaPct / 100)} cm³ plasma volume).` };
}, true);

eqGen('B2.90-g1', r => {
  const len = r.pick([1.2, 1.4, 1.5, 1.6, 1.8]), speed = r.pick([60, 75, 80, 100]), synMs = r.pick([2.0, 3.0, 4.0]);
  const condMs = +(len / speed * 1000).toFixed(1), totMs = +(condMs + synMs).toFixed(1);
  return { q: `In a withdrawal reflex arc of total neurone length ${len} m, impulses travel along neurones at ${speed} m/s and cross two synapses adding ${synMs} ms of total synaptic delay. What is the total reflex time in milliseconds (ms)?`,
    ans: totMs, wrong: [condMs, +(len / speed + synMs).toFixed(2), +(condMs - synMs).toFixed(1), +(totMs * 10).toFixed(0)], unit: 'ms',
    x: `Neurone conduction time = (${len} ÷ ${speed}) s × 1000 = ${condMs} ms. Adding the ${synMs} ms synaptic chemical diffusion delay gives ${condMs} + ${synMs} = <b>${totMs} ms</b>.` };
}, true);

eqGen('B4.8-g1', r => {
  const prod = r.pick([20000, 40000, 50000, 80000]), eff1 = r.pick([8, 10, 12]), eff2 = r.pick([10, 15, 20]);
  const c1 = prod * eff1 / 100, c2 = c1 * eff2 / 100, lost1 = prod - c1;
  if (r.int(0, 1)) {
    return { q: `Producers fix ${R.n(prod)} kJ/m²/yr of biomass energy. Primary consumers incorporate ${eff1}% of this energy, and secondary consumers incorporate ${eff2}% of primary consumer energy. How much energy reaches the secondary consumers?`,
      ans: c2, wrong: [c1, +(prod * (eff1 + eff2) / 100).toFixed(0), c2 * 10, +(c1 - c2).toFixed(0)], unit: 'kJ/m²/yr',
      x: `Primary consumers receive ${eff1}% of ${R.n(prod)} = ${R.n(c1)} kJ/m²/yr; secondary consumers receive ${eff2}% of ${R.n(c1)} = <b>${R.n(c2)} kJ/m²/yr</b> (multiply successive fractions, never add percentages).` };
  }
  return { q: `Grass fixes ${R.n(prod)} kJ of energy, and caterpillars incorporate ${eff1}% into new caterpillar biomass. How much energy is NOT transferred into caterpillar biomass (lost via respiration, heat and undigested waste)?`,
    ans: lost1, wrong: [c1, prod - eff1, +(lost1 / 10).toFixed(0), prod + c1], unit: 'kJ',
    x: `Energy transferred = ${eff1}% of ${R.n(prod)} = ${R.n(c1)} kJ, so energy lost/untransferred = ${R.n(prod)} − ${R.n(c1)} = <b>${R.n(lost1)} kJ</b> (${100 - eff1}%).` };
}, true);

eqGen('B4.10-g1', r => {
  const photo = r.pick([110, 120, 125]), resp = r.pick([55, 60]), decomp = r.pick([50, 55]), comb = r.pick([12, 15, 18, 22]);
  const added = resp + decomp + comb, net = added - photo;
  return { q: `In one year, global photosynthesis removes ${photo} Gt of carbon from the atmosphere, while plant/animal respiration releases ${resp} Gt, decomposers release ${decomp} Gt, and fossil-fuel combustion releases ${comb} Gt. What is the net annual increase in atmospheric carbon?`,
    ans: net, wrong: [added, photo - resp, added + photo, Math.abs(photo - comb)], unit: 'Gt C/yr',
    x: `Total carbon released = ${resp} + ${decomp} + ${comb} = ${added} Gt C/yr; subtracting ${photo} Gt C/yr removed by photosynthesis gives a net increase of <b>${net} Gt C/yr</b>.` };
}, true);

eqGen('C1.12-g2', r => {
  const rf = r.pick([0.25, 0.35, 0.40, 0.60, 0.75, 0.80]), solv = r.pick([8.0, 10.0, 12.0]), spot = +(rf * solv).toFixed(2);
  if (r.int(0, 1)) {
    return { q: `A food dye has an Rf value of ${rf.toFixed(2)} in ethanol. If the ethanol solvent front travels ${solv.toFixed(1)} cm above the pencil baseline, how far above the baseline does the dye spot travel?`,
      ans: spot, wrong: [+(solv / rf).toFixed(1), +(solv - rf).toFixed(2), +(rf / solv).toFixed(3), +(spot + 1.6).toFixed(1)], unit: 'cm',
      x: `Rearranging Rf = spot distance ÷ solvent distance gives spot distance = Rf × solvent distance = ${rf.toFixed(2)} × ${solv.toFixed(1)} = <b>${R.n(spot)} cm</b>.` };
  }
  return { q: `A pigment with Rf = ${rf.toFixed(2)} moved ${R.n(spot)} cm from the baseline on a chromatogram. How far did the solvent front travel from the baseline?`,
    ans: solv, wrong: [+(spot * rf).toFixed(2), +(spot + rf).toFixed(2), +(rf / spot).toFixed(2), +(solv * 1.5).toFixed(1)], unit: 'cm',
    x: `Rearranging Rf = spot ÷ solvent gives solvent distance = spot ÷ Rf = ${R.n(spot)} ÷ ${rf.toFixed(2)} = <b>${R.n(solv)} cm</b> (solvent front always travels further than the spot).` };
}, true);

eqGen('C1.26-g4', r => {
  const ferts = [
    ['ammonium nitrate, NH₄NO₃', 'N', 28, 80, '2 × 14 = 28', '80'],
    ['ammonium sulfate, (NH₄)₂SO₄', 'N', 28, 132, '2 × 14 = 28', '132'],
    ['urea, CO(NH₂)₂', 'N', 28, 60, '2 × 14 = 28', '60'],
    ['calcium carbonate, CaCO₃', 'Ca', 40, 100, '40', '100'],
    ['magnesium oxide, MgO', 'Mg', 24, 40, '24', '40'],
    ['water, H₂O', 'O', 16, 18, '16', '18']
  ];
  const [name, el, mEl, mr, numStr, mrStr] = r.pick(ferts), pct = +(mEl / mr * 100).toFixed(1);
  return { q: `What is the percentage by mass of ${el} in ${name} (Mᵣ = ${mrStr})? (Aᵣ: H = 1, C = 12, N = 14, O = 16, Mg = 24, S = 32, Ca = 40)`,
    ans: pct, wrong: [+(pct / 2).toFixed(1), +(100 - pct).toFixed(1), +(mr / mEl * 10).toFixed(1), +((mEl + 14) / mr * 100).toFixed(1)], unit: '%',
    x: `Total mass of ${el} in one formula unit = ${numStr}; % by mass = (${mEl} ÷ ${mrStr}) × 100 = <b>${R.n(pct)}%</b> (count every atom of ${el} inside brackets!).` };
}, true);

eqGen('C1.27-g1', r => {
  const subs = [['CaCO₃', 100], ['NaOH', 40], ['MgO', 40], ['H₂SO₄', 98], ['CuSO₄', 160]];
  const [f, mr] = r.pick(subs), mol = r.pick([0.02, 0.05, 0.25, 0.5, 1.5, 2.5]), massG = +(mol * mr).toFixed(2);
  return { q: `The mole (mol) is the unit for amount of substance. What amount in moles is present in ${R.n(massG)} g of ${f} (Mᵣ = ${mr})?`,
    ans: mol, wrong: [+(massG * mr).toFixed(0), +(mr / massG).toFixed(2), +(mol * 10).toFixed(2), +(mol / 10).toFixed(3)], unit: 'mol',
    x: `Amount in moles n = mass ÷ Mᵣ = ${R.n(massG)} ÷ ${mr} = <b>${R.n(mol)} mol</b> (dividing mass in grams by relative formula mass gives moles).` };
}, true);

eqGen('C2.10-g2', r => {
  const v0 = r.pick([60, 80, 100, 120, 150, 200]), pct = 21, vO2 = +(v0 * pct / 100).toFixed(1), vEnd = +(v0 - vO2).toFixed(1);
  return { q: `${v0} cm³ of dry unpolluted air (21% oxygen) is passed repeatedly over excess hot copper until no further reaction occurs, then cooled back to room temperature. What final volume of gas remains in the syringes?`,
    ans: vEnd, wrong: [vO2, v0 - 21, +(v0 * 0.78).toFixed(1), +(vEnd + 10).toFixed(1)], unit: 'cm³',
    x: `Oxygen reacted = 21% of ${v0} = ${R.n(vO2)} cm³, leaving ${v0} − ${R.n(vO2)} = <b>${R.n(vEnd)} cm³</b> (79% of ${v0} cm³, mostly nitrogen and argon; do not give the ${R.n(vO2)} cm³ oxygen used).` };
}, true);

eqGen('C3.1-g1', r => {
  const brk = r.pick([1370, 1850, 2240, 2650]), rel = brk + r.pick([180, 240, 360, 480, 570]), net = rel - brk;
  return { q: `In an exothermic gas reaction, breaking all reactant bonds absorbs ${brk} kJ/mol and forming all product bonds releases ${rel} kJ/mol. How much net heat energy is released to the surroundings per mole of reaction?`,
    ans: net, wrong: [brk + rel, brk, rel, Math.round(net / 2)], unit: 'kJ/mol',
    x: `ΔH = energy in (bond breaking) − energy out (bond making) = ${brk} − ${rel} = −${net} kJ/mol, so <b>${net} kJ/mol</b> of net thermal energy is released to the surroundings.` };
}, true);

eqGen('C3.10-g2', r => {
  const t1 = r.pick([10, 15, 20]), dt = r.pick([20, 25, 30, 40]), t2 = t1 + dt;
  const v1 = r.pick([18, 24, 30]), dv = dt * r.pick([0.6, 0.8, 1.2, 1.5]), v2 = +(v1 + dv).toFixed(1), rate = +(dv / dt).toFixed(2);
  return { q: `In a gas-syringe rate experiment, collected gas volume is ${v1} cm³ at t = ${t1} s and ${R.n(v2)} cm³ at t = ${t2} s. What is the mean rate of reaction between ${t1} s and ${t2} s?`,
    ans: rate, wrong: [+(v2 / t2).toFixed(2), +(dv / t2).toFixed(2), +(v2 / dt).toFixed(2), +(dt / dv).toFixed(2)], unit: 'cm³/s',
    x: `Use change in volume divided by change in time: ΔV = ${R.n(v2)} − ${v1} = ${R.n(dv)} cm³ and Δt = ${t2} − ${t1} = ${dt} s, so rate = ${R.n(dv)} ÷ ${dt} = <b>${R.n(rate)} cm³/s</b> (not V₂ ÷ t₂).` };
}, true);

eqGen('C4.2-g1', r => {
  const isAlkane = r.int(0, 1) === 1, nC = r.pick([3, 4, 5, 6, 7, 8]);
  const mr = isAlkane ? 14 * nC + 2 : 14 * nC;
  const fam = isAlkane ? 'alkane (general formula CₙH₂ₙ₊₂)' : 'alkene (general formula CₙH₂ₙ)';
  return { q: `A straight-chain ${fam} has a relative molecular mass (Mᵣ) of ${mr}. How many carbon atoms are in one molecule of this hydrocarbon? (Aᵣ: H = 1, C = 12)`,
    ans: nC, wrong: [nC + 1, nC - 1 || nC + 2, Math.round(mr / 12), nC * 2], unit: 'carbon atoms',
    x: isAlkane
      ? `For CₙH₂ₙ₊₂, Mᵣ = 12n + 1(2n + 2) = 14n + 2 = ${mr}, so 14n = ${mr - 2} and n = <b>${nC} carbon atoms</b> (dividing ${mr} by 12 ignores hydrogen mass!).`
      : `For CₙH₂ₙ, each CH₂ unit has mass 14 so Mᵣ = 14n = ${mr}, giving n = ${mr} ÷ 14 = <b>${nC} carbon atoms</b>.` };
}, true);

eqGen('C4.12-g1', r => {
  const fuels = [['methane (CH₄)', 2, 'CH₄ + 2O₂ → CO₂ + 2H₂O'], ['ethene (C₂H₄)', 3, 'C₂H₄ + 3O₂ → 2CO₂ + 2H₂O'], ['propane (C₃H₈)', 5, 'C₃H₈ + 5O₂ → 3CO₂ + 4H₂O'], ['propene (C₃H₆)', 4.5, '2C₃H₆ + 9O₂ → 6CO₂ + 6H₂O']];
  const [name, ratio, eq] = r.pick(fuels), vFuel = r.pick([20, 40, 50, 60, 100]), vO2 = vFuel * ratio;
  return { q: `At constant temperature and pressure, gas volumes react in the same ratio as coefficients in the balanced equation. What volume of pure oxygen gas (O₂) is needed for complete combustion of ${vFuel} cm³ of ${name}?`,
    ans: vO2, wrong: [vFuel, vFuel * (ratio - 1), vFuel * (ratio + 1), +(vFuel / ratio).toFixed(1)], unit: 'cm³',
    x: `Balanced equation: ${eq} (1 volume of fuel reacts with ${ratio} volumes of O₂), so O₂ needed = ${vFuel} × ${ratio} = <b>${R.n(vO2)} cm³</b>.` };
}, true);

eqGen('P1.7-g1', r => {
  const v = r.pick([8, 10, 12, 15, 20]), t1 = r.pick([4, 6, 8, 10]), t2 = r.pick([10, 15, 20, 25]);
  const d1 = 0.5 * v * t1, d2 = v * t2, tot = d1 + d2;
  return { q: `On a velocity–time graph, a train accelerates uniformly from rest to ${v} m/s in ${t1} s, then travels at a constant ${v} m/s for a further ${t2} s. What total distance does it travel in these ${t1 + t2} s?`,
    ans: tot, wrong: [v * (t1 + t2), d2, d1, +(0.5 * v * (t1 + t2)).toFixed(0)], unit: 'm',
    x: `Distance = area under v–t graph = triangle (½ × ${t1} × ${v} = ${d1} m) + rectangle (${t2} × ${v} = ${d2} m) = <b>${R.n(tot)} m</b> (multiplying ${v} × ${t1 + t2} forgets the ½ during acceleration).` };
}, true);

eqGen('P2.8-g1', r => {
  const I1 = r.pick([0.6, 0.9, 1.2, 1.8, 2.4]), vMult = r.pick([2, 3]), nRes = r.pick([2, 3, 4]);
  if (vMult === nRes) return { q: `A series circuit with one resistor across a 6 V supply carries ${I1} A. If the supply voltage is multiplied by ${vMult} AND ${nRes} identical resistors are now connected in series, what is the new current?`,
    ans: I1, wrong: [+(I1 * vMult).toFixed(2), +(I1 / nRes).toFixed(2), +(I1 * vMult * nRes).toFixed(2), +(I1 * 1.5).toFixed(2)], unit: 'A',
    x: `In series, current I = V ÷ R_total: multiplying V by ${vMult} and R_total by ${nRes} cancels out (${vMult} ÷ ${nRes} = 1), leaving the current unchanged at <b>${R.n(I1)} A</b>.` };
  const I2 = +(I1 * vMult / nRes).toFixed(2);
  return { q: `One resistor across a battery draws a current of ${I1} A. If the supply voltage is multiplied by ${vMult} while ${nRes} of those identical resistors are connected in series, what current flows?`,
    ans: I2, wrong: [+(I1 * vMult * nRes).toFixed(2), +(I1 * nRes / vMult).toFixed(2), I1, +(I1 / nRes).toFixed(2)], unit: 'A',
    x: `Series current increases with voltage (×${vMult}) and decreases with total series resistance (÷${nRes}): I = ${I1} × ${vMult} ÷ ${nRes} = <b>${R.n(I2)} A</b>.` };
}, true);

eqGen('P3.10-g1', r => {
  const tUs = r.pick([20, 40, 50, 80, 100, 200, 400]), dKm = +(0.5 * 3e8 * (tUs * 1e-6) / 1000).toFixed(1);
  return { q: `An aircraft radar emits a microwave pulse (speed = 3.0 × 10⁸ m/s) and detects the reflected echo from another plane ${tUs} μs later (1 μs = 10⁻⁶ s). How far away is the other plane in kilometres (km)?`,
    ans: dKm, wrong: [+(dKm * 2).toFixed(1), +(dKm * 1000).toFixed(0), +(dKm / 10).toFixed(2), +(dKm * 10).toFixed(1)], unit: 'km',
    x: `Round-trip distance = v × t = 3.0 × 10⁸ × (${tUs} × 10⁻⁶) = ${R.n(dKm * 2000)} m; halving for one-way echo distance gives ${R.n(dKm * 1000)} m = <b>${R.n(dKm)} km</b> (forgetting ÷ 2 gives ${R.n(dKm * 2)} km).` };
}, true);

eqGen('P4.5-g1', r => {
  const pKw = r.pick([1.5, 2.0, 2.5, 3.0, 4.0]), eff = r.pick([60, 70, 75, 80, 85]), mins = r.pick([2, 4, 5, 10]);
  const totKj = pKw * (mins * 60), wastePct = 100 - eff, wasteKj = +(totKj * wastePct / 100).toFixed(1);
  return { q: `An electric motor with ${eff}% efficiency draws ${pKw} kW of electrical power for ${mins} minutes. How much energy is wasted (dissipated to thermal stores) in kilojoules (kJ)?`,
    ans: wasteKj, wrong: [+(totKj * eff / 100).toFixed(1), +(pKw * mins * wastePct / 100).toFixed(2), totKj, +(wasteKj / 60).toFixed(1)], unit: 'kJ',
    x: `Total energy in = ${pKw} kW × (${mins} × 60 s) = ${R.n(totKj)} kJ. Since efficiency is ${eff}%, wasted share is ${wastePct}%: (${wastePct} ÷ 100) × ${R.n(totKj)} = <b>${R.n(wasteKj)} kJ</b> (do not forget ×60 s or give useful output!).` };
}, true);

eqGen('P5.19-g1', r => {
  const t1C = r.pick([27, 47, 77, 127]), T1 = t1C + 273, p1 = r.pick([100, 120, 150]), mult = r.pick([1.5, 2, 2.5]);
  const p2 = p1 * mult, T2 = T1 * mult, t2C = T2 - 273;
  return { q: `Gas sealed in a rigid container at ${t1C} °C and ${p1} kPa is heated at constant volume until its pressure reaches ${p2} kPa. What is the final temperature of the gas in degrees Celsius (°C)?`,
    ans: t2C, wrong: [T2, Math.round(t1C * mult), T2 + 273, Math.round(t1C * mult + 273)], unit: '°C',
    x: `Convert to Kelvin first: T₁ = ${t1C} + 273 = ${T1} K. From p₁/T₁ = p₂/T₂, T₂ = ${T1} × (${p2} ÷ ${p1}) = ${T2} K; subtract 273 to get <b>${t2C} °C</b> (never scale °C directly or forget −273).` };
}, true);

eqGen('P8.4-g1', r => {
  const bodies = [['Mars', 3.7], ['the Moon', 1.6], ['Jupiter’s cloud tops', 25], ['Venus', 8.9], ['Mercury', 3.7], ['Saturn’s moon Titan', 1.4]];
  const [body, gP] = r.pick(bodies), m = r.pick([50, 60, 75, 80, 90, 120]), wE = m * 10, wP = +(m * gP).toFixed(1);
  return { q: `An astronaut plus spacesuit has a weight of ${wE} N on Earth (where g = 10 N/kg). What is their weight on ${body}, where gravitational field strength is ${gP} N/kg?`,
    ans: wP, wrong: [+(wE * gP).toFixed(0), m, +(wE / gP).toFixed(1), +(wP * 10).toFixed(0)], unit: 'N',
    x: `First find invariant mass from Earth weight: m = W ÷ g = ${wE} ÷ 10 = ${m} kg. On ${body}, W = m × g = ${m} × ${gP} = <b>${R.n(wP)} N</b> (multiplying ${wE} × ${gP} forgets to divide by 10 N/kg first).` };
}, true);

const CALC_IDS = new Set(['P3.5-01', 'P3.5-02', 'P3.5-03', 'P3.6-01', 'P3.6-02', 'P3.6-03', 'P3.6-04', 'P3.7-01', 'P3.7-02', 'P3.7-03', 'P3.7-04',
  'P7.11-03', 'P7.13-01', 'P7.13-02', 'P7.13-03', 'P3.18-01', 'P3.19-02', 'P3.22-01', 'P3.22-02',
  'C1.12-01', 'C1.17-01', 'C1.17-03', 'C1.26-01', 'C1.26-02', 'C1.26-03', 'C1.26-04', 'C1.28-01', 'C1.28-02', 'C1.28-04',
  'C1.29-02', 'C1.30-01', 'C1.31-04', 'C1.33-01', 'C1.33-02', 'C1.33-03', 'C1.33-04', 'C1.36-02',
  'P3.5-g1', 'P3.6-g1', 'P3.7-g1', 'P3.18-g1', 'P3.22-g1', 'P7.13-g1', 'P7.11-g1', 'C1.17-g1', 'C1.12-g1', 'C1.26-g1', 'C1.28-g1', 'C1.29-g1', 'C1.30-g1', 'C1.33-g1',
  'C3.3-g1', 'C3.4-g1', 'P4.4-g1', 'P4.11-g1', 'P4.13-g1', 'P4.14-g1', 'P4.17-g1', 'P5.3-g1', 'P5.5-g1', 'P5.7-g1', 'P5.17-g1', 'P5.21-g1', 'P5.22-g1',
  'P1.4-g1', 'P1.6-g1', 'P1.10-g1', 'P1.15-g1', 'P1.17-g1', 'P1.18-g1', 'P2.4-g1', 'P2.5-g1', 'P2.13-g1', 'P2.15-g1', 'P2.19-g1', 'P2.21-g1',
  'P1.4-01', 'P1.4-02', 'P1.6-01', 'P1.6-03', 'P1.6-04', 'P1.8-02', 'P1.9-02', 'P1.9-03', 'P1.10-02', 'P1.10-03', 'P1.17-01', 'P1.17-02', 'P1.18-01', 'P1.18-03', 'P2.4-01', 'P2.4-02', 'P2.4-03', 'P2.5-01', 'P2.5-03', 'P2.13-01', 'P2.13-02', 'P2.13-04', 'P2.15-01', 'P2.15-03', 'P2.19-02', 'P2.19-03', 'P2.21-01', 'P2.21-03', 'C2.14-02', 'P8.3-g1', 'P8.6-g1', 'P8.3-02', 'P8.6-02', 'B4.2-03', 'B4.9-04',
  'C3.3-01', 'C3.4-03', 'P4.3-02', 'P4.4-01', 'P4.4-04', 'P4.5-03', 'P4.11-01', 'P4.11-04', 'P4.12-04', 'P4.13-01', 'P4.14-02', 'P4.15-02', 'P4.17-01', 'P4.17-02', 'P4.17-03', 'P5.3-02', 'P5.3-04', 'P5.5-02', 'P5.7-02', 'P5.7-04', 'P5.17-01', 'P5.17-02', 'P5.17-04', 'P5.21-02', 'P5.22-02', 'P5.22-03',
  'P3.15-g1', 'P2.17-01', 'P2.17-05', 'C1.29-01', 'C1.29-03', 'P7.12-06', 'P8.3-05',
  'P1.3-d2', 'P1.8-d1', 'P1.8-d2', 'P1.9-d1', 'P1.9-d2', 'P1.15-d1', 'P1.19-d1', 'P2.7-d1', 'P2.17-d1', 'P2.17-d2', 'P2.17-d3', 'P2.17-d4', 'P2.19-d1', 'P2.19-d2', 'P2.19-d3', 'P2.19-d4', 'P2.19-d5', 'P2.19-d6', 'P2.19-d7', 'P3.5-d1', 'P3.5-d2', 'P3.18-d1', 'P3.18-d2', 'P3.22-d1', 'P4.3-d2', 'P4.3-d3', 'P8.6-d1', 'C1.12-d6', 'C1.12-d7', 'C2.14-d1', 'C2.14-d2', 'C3.2-d1', 'C3.3-d1', 'C3.15-d1', 'B2.17-d2', 'B4.2-d1', 'B4.2-d2', 'B4.9-d1',
  'B2.16-g1', 'B2.17-g1', 'B2.23-g1', 'B2.50-g1', 'B2.66-g1', 'B3.25-g1', 'B4.2-g1', 'B4.9-g1',
  'C1.31-g1', 'C1.33-g2', 'C1.36-g1', 'C2.10-g1', 'C3.3-g2', 'C4.19-g1', 'C4.24-g1',
  'P1.19-g1', 'P1.23-g1', 'P2.4-g2', 'P3.7-g2', 'P4.3-g1', 'P4.15-g1', 'P7.8-g1', 'P7.13-g2',
  'B2.17-07', 'C1.29-05', 'C1.30-05', 'C2.9-06', 'C3.3-04', 'C3.4-05', 'P1.4-03', 'P1.4-05', 'P1.5-05', 'P1.8-05', 'P1.9-05', 'P1.10-05', 'P1.23-04', 'P2.5-04', 'P2.14-07', 'P2.15-04', 'P2.20-06', 'P2.21-05', 'P3.3-07', 'P4.12-06', 'P4.13-04', 'P4.13-05', 'P4.14-04', 'P4.16-05', 'P5.21-04',
  'B2.16-g2', 'B2.24-g1', 'B3.25-g2', 'B4.9-g2', 'C1.17-g2', 'C1.26-g2', 'C1.28-g2', 'C4.17-g2', 'C4.24-g2', 'P1.6-g2', 'P1.17-g2', 'P2.5-g2', 'P2.15-g2', 'P5.17-g2', 'P8.6-g2',
  'C1.17-06', 'C1.26-05', 'C1.26-06', 'C1.28-05', 'C1.28-06', 'P1.6-05', 'P1.6-06', 'P1.17-05', 'P2.5-05', 'P2.5-06', 'P2.15-05',
  'B2.19-g1', 'B2.20-g1', 'B2.37-g1', 'B2.66-g2', 'B5.2-g1', 'C1.30-g2', 'C1.32-g1', 'C1.36-g2', 'C2.14-g1', 'C3.10-g1', 'C3.4-g2', 'P1.8-g1', 'P2.10-g1', 'P3.5-g2', 'P3.19-g1', 'P4.12-g1', 'P4.16-g1', 'P7.12-g1',
  'B2.17-g2', 'B4.2-g2', 'B2.23-g2', 'C1.16-g1', 'C1.29-g2', 'C4.19-g2', 'P1.14-g1', 'P1.23-g2', 'P2.19-g2', 'P3.22-g2', 'P4.4-g2', 'P4.14-g2', 'P5.5-g2', 'P5.21-g2', 'P7.7-g1',
  'B2.11-g1', 'B2.47-g1', 'B3.25-g3', 'B4.9-g3', 'C1.25-g2', 'C1.26-g3', 'C1.33-g3', 'C3.3-g3', 'C4.46-g1', 'P1.4-g2', 'P1.16-g1', 'P2.4-g3', 'P2.17-g1', 'P2.18-g1', 'P3.3-g2', 'P3.18-g2', 'P4.11-g2', 'P5.3-g2', 'P7.13-g3',
  'B2.2-g1', 'B2.15-g1', 'B2.17-g3', 'B2.26-g1', 'B2.39-g1', 'B2.53-g1', 'B2.59-g1', 'B2.90-g1', 'B4.8-g1', 'B4.10-g1', 'C1.12-g2', 'C1.26-g4', 'C1.27-g1', 'C2.10-g2', 'C3.1-g1', 'C3.10-g2', 'C4.2-g1', 'C4.12-g1', 'P1.7-g1', 'P2.8-g1', 'P3.10-g1', 'P4.5-g1', 'P5.19-g1', 'P8.4-g1']);
QUESTIONS.forEach(q => { if (CALC_IDS.has(q.id)) q.calc = true; });
