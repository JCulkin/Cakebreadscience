/* Cakebread Science lessons: biology components (needs assets/cells.js, a copy of the Cell Spotter engine)
   cell             labelled cell diagram   data-type animal|plant|yeast|hypha|rod|coccus|amoeba|chlorella|virus
                                            data-labels="nucleus,wall"  data-seed  data-style colour|exam  data-steps="1" (slides: one label per click)
   tf               true/false statements   children .tfi data-a="t|f" data-why="…"
   kingdom-quiz     which kingdom? picture quiz   data-img base path (default img/)
   gallery          photo grid with click-to-enlarge   children figure>img+figcaption
*/
(function(){
const L = window.Lesson = window.Lesson || {}; L.comps = L.comps || {};
const C = L.comps, $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
const isDeck = el => !!el.closest('#stage');
const f1 = n => Math.round(n*10)/10;

/* ---------- extra cell types drawn here (same 400 x 280 frame as cells.js) ---------- */
const EXTRA_PARTS = {
  pseudo:{name:'Pseudopodium'}, fvac:{name:'Food vacuole'}, cvac:{name:'Contractile vacuole'},
  coat:{name:'Protein coat'}, genes:{name:'Genetic material (DNA or RNA)'}
};
function blob(cx, cy, rx, ry, lobes, seed){
  const pts = []; for(let i=0;i<120;i++){ const t = i/120*Math.PI*2;
    let k = 1; lobes.forEach(([a,w,h]) => { let d = Math.atan2(Math.sin(t-a), Math.cos(t-a)); k += h*Math.exp(-(d*d)/(2*w*w)); });
    k += 0.03*Math.sin(5*t+seed);
    pts.push([cx+rx*k*Math.cos(t), cy+ry*k*Math.sin(t)]); }
  return { d: 'M'+pts.map(p => f1(p[0])+' '+f1(p[1])).join('L')+'Z', pts };
}
function amoeba(seed){
  const s = seed||1, lobes = [[0.2,0.28,0.55],[2.3,0.3,0.45],[4.0,0.22,0.35],[5.3,0.25,0.25]];
  const b = blob(190,140,108,72,lobes,s), inner = blob(190,140,100,65,lobes,s);
  const tip = b.pts[Math.round(0.2/(Math.PI*2)*120)];
  const svg = `<path d="${b.d}" fill="#eef7f0" stroke="#4e8a5a" stroke-width="3"/><path d="${inner.d}" fill="#dcefe0" opacity=".7"/>
    <circle cx="170" cy="138" r="24" fill="#b39ddb" stroke="#4527a0" stroke-width="2"/><circle cx="165" cy="134" r="7" fill="#4527a0" opacity=".7"/>
    <circle cx="232" cy="112" r="15" fill="#e3f2fd" stroke="#1e88e5" stroke-width="2"/>
    <circle cx="140" cy="182" r="13" fill="#fff8e1" stroke="#8d6e63" stroke-width="2"/><circle cx="140" cy="182" r="5" fill="#8d6e63"/>
    <circle cx="225" cy="172" r="10" fill="#fff8e1" stroke="#8d6e63" stroke-width="2"/><circle cx="225" cy="172" r="4" fill="#8d6e63"/>`;
  return {svg, w:400, h:280, kind:'Amoeba (protoctist)', parts:{membrane:b.pts[40], cytoplasm:[205,150], nucleus:[170,138], cvac:[232,112], fvac:[140,182], pseudo:tip}, has:['membrane','cytoplasm','nucleus','cvac','fvac','pseudo']};
}
function chlorella(){
  const svg = `<circle cx="200" cy="140" r="112" fill="none" stroke="#2e7d32" stroke-width="9"/>
    <circle cx="200" cy="140" r="106" fill="#f1f8e9" stroke="#689f38" stroke-width="2"/>
    <path d="M118 104 A92 92 0 1 0 282 104 L262 112 A74 74 0 1 1 138 112 Z" fill="#66bb6a" stroke="#1b5e20" stroke-width="2"/>
    <circle cx="200" cy="118" r="26" fill="#b39ddb" stroke="#4527a0" stroke-width="2"/><circle cx="194" cy="113" r="8" fill="#4527a0" opacity=".7"/>`;
  return {svg, w:400, h:280, kind:'Chlorella (protoctist)', parts:{wall:[200,30], membrane:[296,140], chloro:[200,222], nucleus:[200,118], cytoplasm:[240,90]}, has:['wall','membrane','chloro','nucleus','cytoplasm']};
}
function virus(){
  const R = 108, cx = 140, cy = 140, pts = [...Array(6)].map((_,i) => [cx+R*Math.cos(Math.PI/6+i*Math.PI/3), cy+R*Math.sin(Math.PI/6+i*Math.PI/3)]);
  let caps = ''; for(let ring=1; ring<=2; ring++) for(let i=0;i<6;i++){ const a=Math.PI/6+i*Math.PI/3; for(let j=0;j<ring*2;j++){ const t=j/(ring*2); const p=[cx+R*0.93*Math.cos(a)*(1-t)+R*0.93*Math.cos(a+Math.PI/3)*t, cy+R*0.93*Math.sin(a)*(1-t)+R*0.93*Math.sin(a+Math.PI/3)*t]; if(ring===2) caps+=`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="7.5" fill="#ce93d8" stroke="#6a1b9a" stroke-width="1.3"/>`; } }
  let rna = 'M90 140'; for(let i=0;i<14;i++){ rna += ` Q${100+i*7} ${i%2?110:170} ${97+i*7} 140`; }
  const svg = `<polygon points="${pts.map(p=>p.map(f1).join(',')).join(' ')}" fill="#f3e5f5" stroke="#6a1b9a" stroke-width="4.5"/>${caps}
    <path d="${rna}" fill="none" stroke="#e53935" stroke-width="4.5" stroke-linecap="round"/>`;
  return {svg, w:280, h:280, kind:'Virus (not a cell)', parts:{coat:pts[3], genes:[154,142]}, has:['coat','genes']};
}
const EXTRA = {amoeba, chlorella, virus};
const KIND = {animal:'Animal cell', plant:'Plant cell', yeast:'Yeast cell', hypha:'Fungal hypha (e.g. Mucor)', rod:'Rod-shaped bacterium', coccus:'Spherical bacterium'};
function getCell(type, style, seed){
  if(EXTRA[type]) return EXTRA[type](seed);
  if(!window.Cells) throw new Error('cells.js not loaded');
  return window.Cells.cell(type, style||'colour', seed||7);
}
function partName(k, type){
  if(k==='nucleus' && type==='hypha') return 'Nuclei (many)';
  if(k==='wall') return {plant:'Cell wall (cellulose)', yeast:'Cell wall (chitin)', hypha:'Cell wall (chitin)', rod:'Cell wall', coccus:'Cell wall', chlorella:'Cell wall'}[type] || 'Cell wall';
  return (EXTRA_PARTS[k] || (window.Cells && window.Cells.PARTS[k]) || {name:k}).name;
}
function wrapLabel(name, maxLen){
  if(name.length <= maxLen || !name.includes(' ')) return [name];
  const idx = name.indexOf('(');
  if(idx > 2 && idx <= maxLen + 4) return [name.slice(0, idx).trim(), name.slice(idx).trim()];
  let best = -1, bestDist = 1e9, mid = name.length / 2;
  for(let i=0;i<name.length;i++) if(name[i]===' ' && Math.abs(i-mid) < bestDist){ best=i; bestDist=Math.abs(i-mid); }
  return best > 0 ? [name.slice(0,best), name.slice(best+1)] : [name];
}
/* draw a cell with leader-line labels down both sides */
function labelled(type, opts){
  opts = opts || {}; const c = getCell(type, opts.style, opts.seed);
  const keys = (opts.labels || c.has).filter(k => c.parts[k]);
  const cw = c.w || 400, ch = c.h || 280;
  const fs = opts.fs || (opts.big ? 40 : 25), z = opts.zoom || 1, W = cw*z, Hh = ch*z;
  const items = keys.map(k => {
    const name = partName(k, type);
    const lines = wrapLabel(name, opts.big ? 14 : 15);
    return {k, p:[c.parts[k][0]*z, c.parts[k][1]*z], name, lines, h: lines.length * fs * 1.16};
  });

  const sides = {L:[], R:[]}; items.forEach(it => sides[it.p[0] < W/2 ? 'L' : 'R'].push(it));
  // balance sides
  while(sides.L.length > sides.R.length+1){ sides.L.sort((a,b)=>b.p[0]-a.p[0]); sides.R.push(sides.L.shift()); }
  while(sides.R.length > sides.L.length+1){ sides.R.sort((a,b)=>a.p[0]-b.p[0]); sides.L.push(sides.R.shift()); }
  const padY = opts.big ? 18 : 14, lineGap = opts.big ? fs*0.42 : fs*0.36;
  let out = '', n = 0;
  for(const side of ['L','R']){
    const arr = sides[side].sort((a,b) => a.p[1]-b.p[1]);
    arr.forEach(it => it.y = Math.max(it.h/2, Math.min(Hh - it.h/2, it.p[1])));
    for(let i=1;i<arr.length;i++){
      const minY = arr[i-1].y + arr[i-1].h/2 + arr[i].h/2 + lineGap;
      arr[i].y = Math.max(arr[i].y, minY);
    }
    for(let i=arr.length-1;i>=0;i--){
      const lim = i===arr.length-1 ? Hh + padY - arr[i].h/2 : arr[i+1].y - arr[i+1].h/2 - arr[i].h/2 - lineGap;
      arr[i].y = Math.min(arr[i].y, lim);
    }
    arr.forEach(it => {
      n++; const tx = side==='L' ? -14 : W+14, lx = side==='L' ? -6 : W+6;
      const step = opts.steps ? ` data-s="${keys.indexOf(it.k)+1}"` : '';
      const anchor = side==='L' ? 'end' : 'start';
      const firstY = it.y - ((it.lines.length - 1) * fs * 1.12)/2 + fs*0.35;
      const tspans = it.lines.map((ln, idx) => `<tspan x="${tx}" ${idx===0 ? `y="${f1(firstY)}"` : `dy="${f1(fs*1.12)}"`}>${ln}</tspan>`).join('');
      out += `<g class="lab"${step}><line x1="${lx}" y1="${f1(it.y)}" x2="${f1(it.p[0])}" y2="${f1(it.p[1])}" stroke="#111" stroke-width="${opts.big?2.8:2}"/><circle cx="${f1(it.p[0])}" cy="${f1(it.p[1])}" r="${opts.big?5.5:4}" fill="#111"/>
        <text text-anchor="${anchor}" font-size="${fs}" font-weight="${opts.big?800:700}" font-family="Barlow,Arial,sans-serif" fill="#111">${tspans}</text></g>`;
    });
  }
  const wid = arr => arr.length ? 30 + fs*0.60*Math.max(...arr.map(it => Math.max(...it.lines.map(s=>s.length)))) : 12;
  const ML = wid(sides.L), MR = wid(sides.R);
  return `<svg viewBox="${f1(-ML)} ${-padY} ${f1(W+ML+MR)} ${f1(Hh+padY*2)}" role="img" aria-label="${c.kind || KIND[type] || type} with labels"><svg x="0" y="0" width="${W}" height="${Hh}" viewBox="0 0 ${cw} ${ch}" overflow="hidden">${c.svg}</svg>${out}</svg>`;
}
L.cellSVG = labelled;
const SHORT_KIND = {animal:'Animal', plant:'Plant', yeast:'Yeast', hypha:'Hypha', rod:'Bacterium', coccus:'Coccus', amoeba:'Amoeba', chlorella:'Chlorella'};
const SWITCH_NOTES = {
  wall: {
    plant: 'Plant cell wall — made of cellulose (strengthens and supports)',
    yeast: 'Fungal cell wall — made of chitin (not cellulose)',
    hypha: 'Fungal hypha wall — made of chitin',
    rod: 'Bacterial cell wall — made of peptidoglycan'
  },
  mito: {
    animal: 'Animal cell — active cells (e.g. muscle) have many mitochondria',
    plant: 'Plant cell — plants respire 24/7 too, so they also have mitochondria',
    yeast: 'Yeast (fungus) — eukaryotic cell with mitochondria for aerobic respiration',
    hypha: 'Fungal hypha — eukaryotic cells containing mitochondria'
  },
  chloro: {
    plant: 'Plant cell — chloroplasts absorb light for photosynthesis',
    chlorella: 'Chlorella (protoctist) — single-celled organism with a large cup-shaped chloroplast'
  },
  nucleus: {
    animal: 'Animal cell — DNA stored inside a single nucleus',
    plant: 'Plant cell — eukaryotic cell with DNA in a nucleus',
    yeast: 'Yeast (fungus) — single-celled eukaryote with a nucleus',
    hypha: 'Fungal hypha — thread-like cell containing many nuclei',
    amoeba: 'Amoeba (protoctist) — single-celled eukaryote with a nucleus'
  },
  vacuole: {
    plant: 'Plant cell — large permanent vacuole filled with cell sap keeps cell turgid',
    yeast: 'Yeast (fungus) — also has a vacuole inside the cytoplasm'
  }
};
C['cell'] = el => {
  const big = isDeck(el);
  const zoom = el.dataset.zoom ? +el.dataset.zoom : (big ? 1.35 : 1);
  const fs = el.dataset.fs ? +el.dataset.fs : null;
  const labels = el.dataset.labels ? el.dataset.labels.split(',') : null;
  const types = (!big && el.dataset.types) ? el.dataset.types.split(',').map(s=>s.trim()).filter(Boolean) : null;
  if(types && types.length > 1){
    let idx = Math.max(0, types.indexOf(el.dataset.type || types[0]));
    const baseSeed = +(el.dataset.seed || 7);
    el.classList.add('cell-sw');
    el.innerHTML =
      `<div class="cell-sw-tabs" role="tablist">${types.map((t,i)=>`<button type="button" class="cell-sw-tab" role="tab" data-i="${i}">${SHORT_KIND[t]||KIND[t]||t}</button>`).join('')}</div>` +
      `<div class="cell-sw-deck"><div class="cell-sw-card">` +
        `<div class="cell-sw-stage">` +
          `<button type="button" class="cell-sw-nav prev" aria-label="Previous cell type" title="Previous cell type">‹</button>` +
          `<div class="cell-sw-svg"></div>` +
          `<button type="button" class="cell-sw-nav next" aria-label="Next cell type" title="Next cell type">›</button>` +
        `</div>` +
      `</div></div>`;
    const card = $('.cell-sw-card', el);
    const render = (dir) => {
      const t = types[idx];
      const s = t === el.dataset.type ? baseSeed : (t === 'plant' ? 11 : 7);
      $('.cell-sw-svg', el).innerHTML = labelled(t, {labels, seed: s, style: el.dataset.style, big: false, zoom, fs});
      $$('.cell-sw-tab', el).forEach((b,i) => { b.classList.toggle('on', i===idx); b.setAttribute('aria-selected', i===idx ? 'true' : 'false'); });
      if(dir){
        card.classList.remove('flip-next','flip-prev');
        void card.offsetWidth;
        card.classList.add(dir > 0 ? 'flip-next' : 'flip-prev');
      }
    };
    const go = d => { idx = (idx + d + types.length) % types.length; render(d); };
    $('.prev', el).onclick = () => go(-1);
    $('.next', el).onclick = () => go(1);
    $$('.cell-sw-tab', el).forEach(b => b.onclick = () => { const ni = +b.dataset.i; if(ni !== idx){ const d = ni > idx ? 1 : -1; idx = ni; render(d); } });
    render(0);
    return;
  }
  const draw = seed => { el.innerHTML = labelled(el.dataset.type, {labels, seed: seed, style: el.dataset.style, big, zoom, fs, steps: el.dataset.steps==='1'}); };
  draw(+(el.dataset.seed || 7));
};

/* ---------- Specialised cells Diagram-vs-Micrograph Rolodex ---------- */
C['spec-rolo'] = el => {
  const panels = $$('.sr-item', el);
  if(!panels.length) return;
  let idx = 0;
  const items = panels.map(p => ({
    title: p.dataset.title || 'Cell',
    html: p.innerHTML
  }));
  el.classList.add('cell-sw', 'spec-rolo');
  el.innerHTML =
    `<div class="cell-sw-tabs" role="tablist">${items.map((it,i)=>`<button type="button" class="cell-sw-tab" role="tab" data-i="${i}">${it.title}</button>`).join('')}</div>` +
    `<div class="cell-sw-deck"><div class="cell-sw-card">` +
      `<div class="cell-sw-stage spec-rolo-stage">` +
        `<button type="button" class="cell-sw-nav prev" aria-label="Previous specialised cell" title="Previous cell">‹</button>` +
        `<div class="spec-rolo-body"></div>` +
        `<button type="button" class="cell-sw-nav next" aria-label="Next specialised cell" title="Next cell">›</button>` +
      `</div>` +
    `</div></div>`;
  const card = $('.cell-sw-card', el);
  const render = (dir) => {
    $('.spec-rolo-body', el).innerHTML = items[idx].html;
    $$('.cell-sw-tab', el).forEach((b,i) => { b.classList.toggle('on', i===idx); b.setAttribute('aria-selected', i===idx ? 'true' : 'false'); });
    if(dir){
      card.classList.remove('flip-next','flip-prev');
      void card.offsetWidth;
      card.classList.add(dir > 0 ? 'flip-next' : 'flip-prev');
    }
  };
  const go = d => { idx = (idx + d + items.length) % items.length; render(d); };
  $('.prev', el).onclick = () => go(-1);
  $('.next', el).onclick = () => go(1);
  $$('.cell-sw-tab', el).forEach(b => b.onclick = () => { const ni = +b.dataset.i; if(ni !== idx){ const d = ni > idx ? 1 : -1; idx = ni; render(d); } });
  render(0);
};

/* ---------- kingdom explorer ---------- */
const KINGDOMS = [
 {id:'animals', name:'Animals', col:'#c0392b', cells:['animal'], rows:{
   'Cells':'Multicellular', 'Nucleus':'Yes (eukaryotic)', 'Cell wall':'No', 'Chloroplasts':'No: they feed on other organisms',
   'Carbohydrate store':'Glycogen', 'Movement':'Usually move from place to place; have nervous coordination', 'Examples':'Mammals (humans), insects (housefly, mosquito)'}},
 {id:'plants', name:'Plants', col:'#2e7d32', cells:['plant'], rows:{
   'Cells':'Multicellular', 'Nucleus':'Yes (eukaryotic)', 'Cell wall':'Yes: cellulose', 'Chloroplasts':'Yes: they photosynthesise (make their own food)',
   'Carbohydrate store':'Starch or sucrose', 'Movement':'Generally can’t move from place to place; no nervous coordination', 'Examples':'Flowering plants: a cereal (maize) and a herbaceous legume (peas or beans)'}},
 {id:'fungi', name:'Fungi', col:'#8d5524', cells:['hypha','yeast'], rows:{
   'Cells':'Mostly a mycelium of thread-like hyphae with many nuclei; some single-celled (yeast)', 'Nucleus':'Yes (eukaryotic)', 'Cell wall':'Yes: chitin', 'Chloroplasts':'No',
   'Nutrition':'Saprotrophic: secrete digestive enzymes onto food outside the body, then absorb the products', 'Carbohydrate store':'Glycogen', 'Examples':'Mucor (bread mould, hyphae), yeast (single-celled)'}},
 {id:'bacteria', name:'Bacteria', col:'#6a1b9a', cells:['rod','coccus'], rows:{
   'Cells':'Microscopic, single-celled', 'Nucleus':'No (prokaryotic): one circular chromosome of DNA', 'Also has':'Cell wall, cell membrane, cytoplasm, plasmids (small loops of DNA)',
   'Nutrition':'Most feed off other living or dead organisms; some photosynthesise', 'Examples':'Lactobacillus bulgaricus (rod-shaped, makes yoghurt from milk); Pneumococcus (spherical, causes pneumonia)'}},
 {id:'protoctists', name:'Protoctists', col:'#00838f', cells:['amoeba','chlorella'], rows:{
   'Cells':'Microscopic, mostly single-celled', 'Nucleus':'Yes (eukaryotic)', 'Like animals':'Amoeba (lives in pond water)', 'Like plants':'Chlorella (has chloroplasts)',
   'Pathogen':'Plasmodium causes malaria', 'Note':'The “dustbin” kingdom: organisms that don’t fit the other groups'}},
 {id:'viruses', name:'Viruses', col:'#555', cells:['virus'], rows:{
   'Living?':'No: not made of cells', 'Structure':'Protein coat around one type of genetic material: DNA or RNA', 'Size':'Smaller than bacteria',
   'Reproduce':'Only inside living cells (parasites); can infect every type of organism', 'Examples':'Tobacco mosaic virus (stops chloroplasts forming → discoloured leaves), influenza (flu), HIV (causes AIDS)'}}
];

/* ---------- true / false ---------- */
C['tf'] = el => {
  const items = $$('.tfi', el).map(d => ({q:d.innerHTML, a:d.dataset.a==='t', why:d.dataset.why||''}));
  if(isDeck(el)){
    el.innerHTML = `<ol class="tfdeck" start="${el.dataset.start||1}">${items.map((it,i)=>`<li><span>${it.q}</span><b class="tfans ${it.a?'t':'f'}" data-s="${i+1}">${it.a?'✔ True':'✘ False'}</b></li>`).join('')}</ol>`;
    return;
  }
  let got = 0, done = 0;
  el.classList.add('tfbox');
  el.innerHTML = items.map((it,i)=>`<div class="tfrow"><div class="tfq">${i+1}. ${it.q}</div><div class="tfb"><button class="btn t">True</button><button class="btn f">False</button></div><div class="tffb"></div></div>`).join('') + `<div class="tfscore"></div>`;
  $$('.tfrow', el).forEach((r,i) => $$('button', r).forEach(b => b.onclick = () => {
    if(r.dataset.done) return; r.dataset.done = 1; done++;
    const ok = b.classList.contains('t') === items[i].a; if(ok) got++;
    b.classList.add(ok ? 'right' : 'wrong');
    $('.tffb', r).innerHTML = `<b style="color:${ok?'var(--green)':'var(--acc2)'}">${ok?'Correct':'Not quite'}: ${items[i].a?'True':'False'}.</b> ${items[i].why}`;
    $('.tfscore', el).textContent = `${got} / ${done} correct`;
  }));
};

/* ---------- which kingdom? ---------- */
const QUIZ = [['yeast-v2','Yeast','fungi'],['chlorella-v2','Chlorella','protoctists'],['amoeba-v2','Amoeba','protoctists'],['lactobacillus','Lactobacillus bulgaricus','bacteria'],
  ['mushrooms','Mushrooms','fungi'],['moss-lichen','Moss','plants'],['corals','Coral','animals'],['jellyfish-v2','Jellyfish','animals'],['mucor-v2','Mucor (bread mould)','fungi'],
  ['pneumococcus','Pneumococcus','bacteria'],['ferns','Fern','plants'],['snail','Snail','animals'],['turkey-tail','Turkey tail','fungi'],['tmv-v2','Tobacco mosaic virus','viruses'],
  ['influenza','Influenza','viruses'],['oak','Oak tree','plants']];
C['kingdom-quiz'] = el => {
  const base = el.dataset.img || 'img/'; el.classList.add('tool');
  let order = QUIZ.map((_,i)=>i).sort(()=>Math.random()-.5), i = 0, got = 0;
  const draw = () => {
    if(i >= order.length){ el.innerHTML = `<div style="padding:20px;text-align:center"><div style="font:900 40px 'Barlow Condensed',sans-serif">${got} / ${order.length}</div><button class="btn again">Play again</button></div>`; $('.again',el).onclick = () => { order.sort(()=>Math.random()-.5); i = 0; got = 0; draw(); }; return; }
    const [img, name, ans] = QUIZ[order[i]];
    el.innerHTML = `<div class="kq"><img src="${base}${img}.webp" alt="${name}"><div><div class="kqn">${i+1} / ${order.length} · <b>${name}</b></div><p style="margin:6px 0">Which group does it belong to?</p><div class="kqb">${KINGDOMS.map(g=>`<button class="btn" data-k="${g.id}">${g.name}</button>`).join('')}</div><div class="kqf"></div></div></div>`;
    $$('.kqb .btn', el).forEach(b => b.onclick = () => {
      if(el.dataset.lock) return; el.dataset.lock = 1; const ok = b.dataset.k === ans; if(ok) got++;
      b.classList.add(ok?'right':'wrong'); $(`.kqb [data-k="${ans}"]`, el).classList.add('right');
      $('.kqf', el).innerHTML = `${ok?'✔ Correct':'✘ It’s '+KINGDOMS.find(g=>g.id===ans).name}${ans==='viruses'?' (not a kingdom: viruses aren’t living)':''} <button class="btn sm nx">Next →</button>`;
      $('.nx', el).onclick = () => { delete el.dataset.lock; i++; draw(); };
    });
  };
  draw();
};

/* ---------- gallery with lightbox ---------- */
C['gallery'] = el => {
  el.classList.add('gal');
  $$('figure', el).forEach(f => f.addEventListener('click', () => {
    const img = $('img', f), cap = $('figcaption', f);
    const box = document.createElement('div'); box.className = 'lightbox';
    box.innerHTML = `<img src="${img.src}" alt="${img.alt}"><div>${cap ? cap.innerHTML : ''}</div>`;
    box.onclick = () => box.remove(); document.body.appendChild(box);
  }));
};

/* ---------- 2c widget: enzyme denaturation & specificity (Amylase / Pepsin / Lipase) ---------- */
C['enzyme-denat'] = el => {
  const deck = isDeck(el);
  el.classList.add('nonav');
  el.addEventListener('click', e => e.stopPropagation());
  el.style.cssText += `display:flex;flex-direction:column;gap:${deck?10:8}px;width:100%;height:100%;min-height:0;font-family:Barlow,Arial,sans-serif`;

  const ENZ = {
    amylase: { id:'amylase', name:'Amylase', optTemp:37, optPh:7.0, phW:2.3, fill:'#2b8a6e', stroke:'#0d4d3c', curve:'#1f6e8c', subFill:'#f39c12', subStroke:'#a35f00', prodFill:'#f7b731', shape:'square', sub:'Starch', prod:'Maltose' },
    pepsin:  { id:'pepsin',  name:'Pepsin',  optTemp:37, optPh:2.0, phW:1.7, fill:'#7b3fa0', stroke:'#3e1959', curve:'#8e24aa', subFill:'#2980b9', subStroke:'#14486b', prodFill:'#5dade2', shape:'wedge',  sub:'Protein', prod:'Amino acids' },
    lipase:  { id:'lipase',  name:'Lipase',  optTemp:37, optPh:8.0, phW:2.1, fill:'#2e7d32', stroke:'#134218', curve:'#2e7d32', subFill:'#d4a017', subStroke:'#785800', prodFill:'#f1c40f', shape:'round',  sub:'Lipid', prod:'Fatty acids + glycerol' }
  };
  const bSt = deck
    ? 'font:700 28px/1.1 Barlow,Arial,sans-serif;padding:7px 14px;border:3px solid #111;border-radius:8px;background:#fff;color:#111;cursor:pointer'
    : 'font:700 13.5px/1.1 Barlow,Arial,sans-serif;padding:6px 11px;border:2px solid #111;border-radius:6px;background:#fff;color:#111;cursor:pointer';
  const lblFs = deck ? '28px' : '13.5px';
  const gridCols = deck ? '1.08fr 0.92fr' : 'repeat(auto-fit,minmax(270px,1fr))';

  el.innerHTML = `
    <div class="ez-pick" style="display:flex;flex-wrap:wrap;gap:${deck?8:6}px;align-items:center">
      <button type="button" class="ez-b" data-e="amylase" style="${bSt}">Amylase (pH 7)</button>
      <button type="button" class="ez-b" data-e="pepsin" style="${bSt}">Pepsin (pH 2)</button>
      <button type="button" class="ez-b" data-e="lipase" style="${bSt}">Lipase (pH 8)</button>
      <button type="button" class="ez-pause" style="${bSt};margin-left:auto;background:#111;color:#fff">❚❚ Pause</button>
      <button type="button" class="ez-rst" style="${bSt};background:#005e22;border-color:#005e22;color:#fff">Fresh enzymes</button>
      <button type="button" class="ez-cool" style="${bSt};display:none;background:#c62828;border-color:#c62828;color:#fff">Cool to 37 °C</button>
    </div>
    <div style="display:grid;grid-template-columns:${gridCols};gap:${deck?14:12}px;flex:1;min-height:0;align-items:stretch">
      <div style="display:flex;flex-direction:column;gap:${deck?8:6}px;min-height:0">
        <div style="border:${deck?3.5:2}px solid #111;border-radius:8px;overflow:hidden;background:#fbfaf6;flex:1;min-height:${deck?220:210}px;display:flex;flex-direction:column">
          <canvas class="ez-cv" style="display:block;width:100%;flex:1;min-height:0;aspect-ratio:560/340"></canvas>
          <div class="ez-leg" style="display:flex;flex-wrap:wrap;gap:6px 14px;padding:${deck?'6px 12px':'5px 9px'};background:#f5f2ea;border-top:1.5px solid #d4cfc3;font-size:${deck?28:12}px;font-weight:700"></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:${deck?10:8}px">
          <label style="background:#f7f5ef;border:1.5px solid #d4cfc3;border-radius:7px;padding:${deck?'6px 12px':'7px 9px'};font-weight:700;font-size:${lblFs}">
            <span style="display:flex;justify-content:space-between">Temp <b class="ez-vt" style="color:#005e22">37 °C</b></span>
            <input class="ez-rt" type="range" min="0" max="70" step="1" value="37" style="width:100%;accent-color:#005e22;cursor:pointer;margin-top:4px">
          </label>
          <label style="background:#f7f5ef;border:1.5px solid #d4cfc3;border-radius:7px;padding:${deck?'6px 12px':'7px 9px'};font-weight:700;font-size:${lblFs}">
            <span style="display:flex;justify-content:space-between">pH <b class="ez-vp" style="color:#005e22">pH 7.0</b></span>
            <input class="ez-rp" type="range" min="1" max="13" step="0.5" value="7" style="width:100%;accent-color:#005e22;cursor:pointer;margin-top:4px">
          </label>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:${deck?8:6}px;min-height:0">
        <div style="background:#fbfaf6;border:${deck?3:2}px solid #111;border-radius:8px;padding:${deck?10:8}px;flex:1;display:flex;flex-direction:column;min-height:0">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px">
            <b style="font:800 ${deck?30:14.5}px/1 'Barlow Condensed',sans-serif;text-transform:uppercase">Rate graph</b>
            <span style="display:flex;gap:6px">
              <button type="button" class="ez-gt" style="${bSt};font-size:${deck?28:12}px;padding:${deck?'4px 12px':'3px 8px'}">Temp</button>
              <button type="button" class="ez-gp" style="${bSt};font-size:${deck?28:12}px;padding:${deck?'4px 12px':'3px 8px'}">pH</button>
            </span>
          </div>
          <div class="ez-svg" style="flex:1;min-height:0"></div>
          <div class="ez-met" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px;text-align:center;font-size:${deck?28:12}px">
            <div style="background:#fff;border:1px solid #d4cfc3;border-radius:5px;padding:4px"><small style="display:block;color:#555;font-weight:700;font-size:${deck?28:11}px">Rate</small><b class="ez-mr">100%</b></div>
            <div style="background:#fff;border:1px solid #d4cfc3;border-radius:5px;padding:4px"><small style="display:block;color:#555;font-weight:700;font-size:${deck?28:11}px">Active</small><b class="ez-ma">6/6</b></div>
            <div style="background:#fff;border:1px solid #d4cfc3;border-radius:5px;padding:4px"><small style="display:block;color:#555;font-weight:700;font-size:${deck?28:11}px">Products</small><b class="ez-mp">0</b></div>
          </div>
        </div>
        <div class="ez-st" style="padding:${deck?'8px 12px':'8px 10px'};border-radius:7px;border-left:5px solid #2b8a6e;background:#eef7f4;font-size:${deck?28:13.5}px;line-height:1.25"></div>
      </div>
    </div>`;

  const cv = $('.ez-cv', el), ctx = cv.getContext('2d');
  const rt = $('.ez-rt', el), rp = $('.ez-rp', el), vt = $('.ez-vt', el), vp = $('.ez-vp', el);
  const leg = $('.ez-leg', el), svgBox = $('.ez-svg', el), stBox = $('.ez-st', el);
  const mr = $('.ez-mr', el), ma = $('.ez-ma', el), mp = $('.ez-mp', el);
  const pauseBtn = $('.ez-pause', el), rstBtn = $('.ez-rst', el), coolBtn = $('.ez-cool', el);
  const gtBtn = $('.ez-gt', el), gpBtn = $('.ez-gp', el);

  const CW = 560, CH = 340;
  let enzId = 'amylase', temp = 37, ph = 7.0, gMode = 'temp', paused = false, made = 0;
  let enzymes = [], subs = [], prods = [], sparks = [];

  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpHex = (h1, h2, t) => {
    const c1 = parseInt(h1.slice(1), 16), c2 = parseInt(h2.slice(1), 16);
    return `rgb(${Math.round(lerp((c1>>16)&255,(c2>>16)&255,t))},${Math.round(lerp((c1>>8)&255,(c2>>8)&255,t))},${Math.round(lerp(c1&255,c2&255,t))})`;
  };
  const rrect = (x, y, w, h, r) => {
    if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; }
    ctx.moveTo(x+r, y); ctx.arcTo(x+w, y, x+w, y+h, r); ctx.arcTo(x+w, y+h, x, y+h, r); ctx.arcTo(x, y+h, x, y, r); ctx.arcTo(x, y, x+w, y, r); ctx.closePath();
  };
  const tCurve = (T, opt) => T<=0 ? 0.04 : T<=opt ? 0.04+0.96*Math.pow(T/opt,1.55) : Math.max(0, Math.exp(-3.4*Math.pow((T-opt)/24,2))*Math.max(0,1-(T-opt)/26));
  const pCurve = (p, e) => { const v = Math.exp(-1.7*Math.pow((p-e.optPh)/e.phW,2)); return v<0.03?0:v; };
  const phDen = (p, e) => { const d = Math.abs(p-e.optPh)/e.phW; return d<=0.75 ? 0 : Math.min(1,(d-0.75)/1.05); };
  const avgHeat = () => enzymes.length ? enzymes.reduce((s,e)=>s+e.hd,0)/enzymes.length : 0;
  const effRate = () => {
    const e = ENZ[enzId], intact = Math.max(0, 1 - avgHeat());
    const kin = temp <= e.optTemp ? (0.06 + 0.94*Math.pow(Math.max(0,temp)/e.optTemp,1.5)) : 1.05;
    const pf = pCurve(ph, e);
    return Math.min(tCurve(temp, e.optTemp)*pf, intact*kin*pf);
  };

  const spawnSub = () => { const a = Math.random()*6.28; return { x:32+Math.random()*(CW-64), y:42+Math.random()*(CH-68), vx:Math.cos(a), vy:Math.sin(a), rot:Math.random()*6.28, vr:(Math.random()-.5)*1.4, bound:null, cd:0 }; };
  const reset = () => {
    enzymes = []; subs = []; prods = []; sparks = []; made = 0;
    for (let r=0; r<2; r++) for (let c=0; c<3; c++) {
      const a = Math.random()*6.28;
      enzymes.push({ x:105+c*175+(Math.random()-.5)*24, y:108+r*142+(Math.random()-.5)*20, vx:Math.cos(a)*0.35, vy:Math.sin(a)*0.35, rot:(Math.random()-.5)*0.5, hd:0, busy:null, bt:0 });
    }
    for (let i=0; i<16; i++) subs.push(spawnSub());
    const ec = ENZ[enzId];
    leg.innerHTML = `<span style="display:inline-flex;align-items:center;gap:5px"><i style="width:12px;height:12px;border:1.5px solid #111;border-radius:3px;background:${ec.fill};display:inline-block"></i>${ec.name}</span>` +
      `<span style="display:inline-flex;align-items:center;gap:5px"><i style="width:12px;height:12px;border:1.5px solid #111;border-radius:3px;background:#ef5350;display:inline-block"></i>Denatured</span>` +
      `<span style="display:inline-flex;align-items:center;gap:5px"><i style="width:12px;height:12px;border:1.5px solid #111;border-radius:${ec.shape==='round'?'50%':'3px'};background:${ec.subFill};display:inline-block"></i>${ec.sub} → ${ec.prod}</span>`;
    $$('.ez-b', el).forEach(b => {
      const on = b.dataset.e === enzId;
      b.style.background = on ? ENZ[b.dataset.e].fill : '#fff';
      b.style.borderColor = on ? ENZ[b.dataset.e].fill : '#111';
      b.style.color = on ? '#fff' : '#111';
    });
    updateUI();
  };

  const renderGraph = () => {
    const ec = ENZ[enzId], hd = avgHeat(), eff = effRate();
    gtBtn.style.background = gMode==='temp'?'#111':'#fff'; gtBtn.style.color = gMode==='temp'?'#fff':'#111';
    gpBtn.style.background = gMode==='ph'?'#111':'#fff'; gpBtn.style.color = gMode==='ph'?'#fff':'#111';
    if (gMode === 'temp') {
      const X = t => 48 + (t/70)*412, Y = r => 196 - r*158;
      let d = ''; for (let t=0; t<=70; t++) d += (t?'L':'M')+X(t).toFixed(1)+' '+Y(tCurve(t,37)).toFixed(1)+' ';
      const cx = X(temp), cyA = Y(eff), cyT = Y(tCurve(temp,37)), cooled = hd > 0.65 && temp < 48;
      svgBox.innerHTML = `<svg viewBox="0 0 480 238" style="width:100%;height:auto;display:block" font-family="Barlow,Arial,sans-serif">
        <rect x="${X(48).toFixed(1)}" y="24" width="${(X(70)-X(48)).toFixed(1)}" height="172" fill="#fdecea" opacity=".75"/>
        <text x="${X(59).toFixed(1)}" y="40" text-anchor="middle" font-size="12" font-weight="800" fill="#8e0000">Denatured</text>
        <path d="M48 24 V196 H468" fill="none" stroke="#111" stroke-width="2.5"/>
        ${[0,10,20,30,40,50,60,70].map(v=>`<text x="${X(v).toFixed(1)}" y="214" text-anchor="middle" font-size="12" font-weight="700" fill="#333">${v}</text>`).join('')}
        <line x1="${X(37).toFixed(1)}" y1="30" x2="${X(37).toFixed(1)}" y2="196" stroke="#2b8a6e" stroke-dasharray="4 4" stroke-width="1.8"/>
        <text x="${X(37).toFixed(1)}" y="20" text-anchor="middle" font-size="12" font-weight="800" fill="#0d4d3c">Opt (37 °C)</text>
        <path d="${d}" fill="none" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/>
        <text x="256" y="233" text-anchor="middle" font-size="13" font-weight="700">Temperature / °C</text>
        <text x="16" y="112" text-anchor="middle" font-size="13" font-weight="700" transform="rotate(-90 16 112)">Rate</text>
        ${cooled
          ? `<line x1="${cx.toFixed(1)}" y1="${cyT.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cyA.toFixed(1)}" stroke="#8e0000" stroke-dasharray="3 3" stroke-width="2"/><circle cx="${cx.toFixed(1)}" cy="${cyA.toFixed(1)}" r="8" fill="#ef5350" stroke="#111" stroke-width="2.5"/>`
          : `<circle cx="${cx.toFixed(1)}" cy="${cyA.toFixed(1)}" r="8" fill="${ec.subFill}" stroke="#111" stroke-width="2.5"/>`}
      </svg>`;
    } else {
      const X = p => 48 + (p/14)*412, Y = r => 196 - r*158;
      let curves = '';
      ['pepsin','amylase','lipase'].forEach(id => {
        const e = ENZ[id], act = id === enzId;
        let d = ''; for (let p=0; p<=14; p+=0.25) d += (p?'L':'M')+X(p).toFixed(1)+' '+Y(pCurve(p,e)).toFixed(1)+' ';
        curves += `<path d="${d}" fill="none" stroke="${e.curve}" stroke-width="${act?4:2}" ${act?'':'stroke-dasharray="5 4" opacity=".45"'}/>`;
        curves += `<text x="${X(e.optPh).toFixed(1)}" y="${act?22:34}" text-anchor="middle" font-size="${act?12.5:11}" font-weight="800" fill="${e.curve}">${e.name} (${e.optPh})</text>`;
      });
      svgBox.innerHTML = `<svg viewBox="0 0 480 238" style="width:100%;height:auto;display:block" font-family="Barlow,Arial,sans-serif">
        <path d="M48 24 V196 H468" fill="none" stroke="#111" stroke-width="2.5"/>
        ${[0,2,4,6,7,8,10,12,14].map(v=>`<text x="${X(v).toFixed(1)}" y="214" text-anchor="middle" font-size="12" font-weight="700" fill="#333">${v}</text>`).join('')}
        ${curves}
        <circle cx="${X(ph).toFixed(1)}" cy="${Y(eff).toFixed(1)}" r="8" fill="${ec.subFill}" stroke="#111" stroke-width="2.5"/>
        <text x="256" y="233" text-anchor="middle" font-size="13" font-weight="700">pH</text>
        <text x="16" y="112" text-anchor="middle" font-size="13" font-weight="700" transform="rotate(-90 16 112)">Rate</text>
      </svg>`;
    }
  };

  const updateUI = () => {
    const ec = ENZ[enzId], hd = avgHeat(), pd = phDen(ph, ec);
    const intact = enzymes.filter(e => Math.max(e.hd, pd) < 0.5).length;
    vt.textContent = temp + ' °C'; vp.textContent = 'pH ' + ph.toFixed(1);
    mr.textContent = Math.round(effRate()*100) + '%'; ma.textContent = `${intact}/${enzymes.length}`; mp.textContent = String(made);
    coolBtn.style.display = (temp >= 55 && hd > 0.5) ? '' : 'none';
    let bg='#eef7f4', bd='#2b8a6e', msg='';
    if (hd > 0.65 && temp < 48) { bg='#fdecea'; bd='#c62828'; msg=`<b>Still denatured after cooling to ${temp} °C!</b> Heat broke bonds permanently — cooling does not restore the active site.`; }
    else if (temp >= 52 || hd > 0.55) { bg='#fdecea'; bd='#c62828'; msg=`<b>Denatured by heat!</b> Active site changed shape so ${ec.sub.toLowerCase()} no longer fits (✘).`; }
    else if (pd > 0.55) { bg='#fdecea'; bd='#c62828'; msg=`<b>Denatured by extreme pH!</b> ${ec.name}’s optimum is pH ${ec.optPh}; wrong pH alters the active site.`; }
    else if (temp <= 15) { bg='#eef5fc'; bd='#1565c0'; msg=`<b>Cold (${temp} °C) — slow, NOT denatured.</b> Low kinetic energy means fewer collisions.`; }
    else { msg=`<b>Active (${ec.name}):</b> ${ec.sub} fits the complementary active site → ${ec.prod.toLowerCase()}.`; }
    stBox.style.background = bg; stBox.style.borderLeftColor = bd; stBox.innerHTML = msg;
    renderGraph();
    if (paused && typeof render === 'function') render(performance.now()/1000);
  };

  const drawEnzyme = (e, den, now, ec) => {
    ctx.save(); ctx.translate(e.x, e.y);
    const vib = temp > 42 ? (temp - 42) * 0.08 : 0;
    if (vib > 0 && !paused) ctx.translate(Math.sin(now*45+e.x)*vib, Math.cos(now*52+e.y)*vib);
    ctx.rotate(e.rot);
    if (e.busy) { ctx.beginPath(); ctx.arc(0,0,38,0,6.28); ctx.fillStyle = ec.subFill+'38'; ctx.fill(); }
    ctx.beginPath();
    if (ec.shape === 'square') {
      const nL=lerp(-10,-14,den), nR=lerp(10,16,den), nD=lerp(-6,-22,den);
      ctx.moveTo(-28,4); ctx.bezierCurveTo(-32,-16,-20,-28,nL,-28);
      if (den<0.15) { ctx.lineTo(nL,nD); ctx.lineTo(nR,nD); ctx.lineTo(nR,-28); }
      else { ctx.quadraticCurveTo(-4,nD+7*den,2,lerp(-6,-15,den)); ctx.quadraticCurveTo(10,nD-4*den,nR,-26); }
      ctx.bezierCurveTo(24,-26,33,-12,29,8); ctx.bezierCurveTo(25,27,12,32,0,31); ctx.bezierCurveTo(-15,30,-25,22,-28,4);
    } else if (ec.shape === 'wedge') {
      const vL=lerp(-15,-18,den), vR=lerp(15,19,den), vY=lerp(-3,-23,den), vX=lerp(0,8,den);
      ctx.moveTo(-30,8); ctx.lineTo(-27,-18); ctx.quadraticCurveTo(-24,-29,vL,-28);
      if (den<0.15) { ctx.lineTo(0,-3); ctx.lineTo(vR,-28); }
      else { ctx.quadraticCurveTo(-5,vY-5*den,vX,vY); ctx.quadraticCurveTo(11,-29,vR,-24); }
      ctx.quadraticCurveTo(26,-27,29,-15); ctx.lineTo(31,10); ctx.quadraticCurveTo(20,30,0,29); ctx.quadraticCurveTo(-22,29,-30,8);
    } else {
      ctx.moveTo(-30,2); ctx.bezierCurveTo(-34,-18,-24,-30,-14,-27);
      if (den<0.15) ctx.arc(0,-26,14,Math.PI,0,true);
      else ctx.bezierCurveTo(-8,lerp(-12,-25,den),6,lerp(-12,-31,den),15,-24);
      ctx.bezierCurveTo(25,-29,35,-15,30,6); ctx.bezierCurveTo(32,24,15,33,0,28); ctx.bezierCurveTo(-16,33,-32,22,-30,2);
    }
    ctx.closePath();
    ctx.fillStyle = lerpHex(ec.fill,'#ef5350',den); ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = lerpHex(ec.stroke,'#8e0000',den); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '800 9.5px Barlow,Arial'; ctx.textAlign = 'center';
    ctx.fillText(den > 0.55 ? 'DENAT.' : ec.name.toUpperCase(), 0, 17);
    ctx.restore();
  };

  const drawSub = (s, ec) => {
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot);
    ctx.fillStyle = ec.subFill; ctx.strokeStyle = ec.subStroke; ctx.lineWidth = 2;
    if (ec.shape === 'square') { ctx.beginPath(); rrect(-9,-10,18,20,4); ctx.fill(); ctx.stroke(); }
    else if (ec.shape === 'wedge') { ctx.beginPath(); ctx.moveTo(0,13); ctx.lineTo(13,-3); ctx.lineTo(0,-13); ctx.lineTo(-13,-3); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(0,0,11.5,0,6.28); ctx.fill(); ctx.stroke(); }
    ctx.setLineDash([3,2.5]); ctx.beginPath(); ctx.moveTo(0,-9); ctx.lineTo(0,9); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  };

  const step = dt => {
    if (paused) return;
    const ec = ENZ[enzId], pd = phDen(ph, ec), spd = 18 + Math.max(0,temp)*2.15;
    enzymes.forEach(e => {
      if (temp > 44) e.hd = Math.min(1, e.hd + Math.pow((temp-44)/14,2.2)*0.55*dt);
      const td = Math.max(e.hd, pd);
      e.x += e.vx*spd*0.22*dt; e.y += e.vy*spd*0.22*dt;
      if (e.x<42){e.x=42;e.vx=Math.abs(e.vx);} if (e.x>CW-42){e.x=CW-42;e.vx=-Math.abs(e.vx);}
      if (e.y<48){e.y=48;e.vy=Math.abs(e.vy);} if (e.y>CH-40){e.y=CH-40;e.vy=-Math.abs(e.vy);}
      if (e.busy) {
        if (td > 0.55) { e.busy.bound=null; e.busy.cd=0.7; e.busy=null; }
        else {
          e.bt -= dt;
          const sd = ec.shape==='round'?24:18, nx = e.x+Math.sin(e.rot)*sd, ny = e.y-Math.cos(e.rot)*sd;
          e.busy.x = nx; e.busy.y = ny; e.busy.rot = e.rot;
          if (e.bt <= 0) {
            const ea = e.rot - Math.PI/2;
            [-1,1].forEach(side => prods.push({ x:nx+Math.cos(e.rot)*side*6, y:ny+Math.sin(e.rot)*side*6, vx:(Math.cos(ea)+Math.cos(e.rot)*side*0.5)*68, vy:(Math.sin(ea)+Math.sin(e.rot)*side*0.5)*68, rot:e.rot+side*0.25, vr:side*2.4, life:1.4 }));
            made++; const s = e.busy; s.bound=null; s.x=Math.random()<.5?20:CW-20; s.y=42+Math.random()*(CH-64); const a2=Math.random()*6.28; s.vx=Math.cos(a2); s.vy=Math.sin(a2); s.cd=0.6; e.busy=null;
          }
        }
      }
    });
    subs.forEach(s => {
      if (s.bound) return; if (s.cd>0) s.cd-=dt;
      s.x += s.vx*spd*dt; s.y += s.vy*spd*dt; s.rot += s.vr*(0.4+temp/40)*dt;
      if (s.x<16){s.x=16;s.vx=Math.abs(s.vx);} if (s.x>CW-16){s.x=CW-16;s.vx=-Math.abs(s.vx);}
      if (s.y<38){s.y=38;s.vy=Math.abs(s.vy);} if (s.y>CH-16){s.y=CH-16;s.vy=-Math.abs(s.vy);}
      if (s.cd>0) return;
      for (const e of enzymes) {
        const dx=s.x-e.x, dy=s.y-e.y, d=Math.hypot(dx,dy);
        if (d < 35) {
          if (Math.max(e.hd, pd) > 0.48) { const nx=dx/(d||1), ny=dy/(d||1); s.vx=nx; s.vy=ny; s.x=e.x+nx*37; s.y=e.y+ny*37; s.cd=0.45; sparks.push({x:(s.x+e.x)/2,y:(s.y+e.y)/2,life:0.55}); }
          else if (!e.busy) { e.busy=s; e.bt=Math.max(0.24,0.55-temp*0.005); s.bound=e; }
          else { const nx=dx/(d||1), ny=dy/(d||1); s.vx=nx; s.vy=ny; s.cd=0.25; }
          break;
        }
      }
    });
    for (let i=prods.length-1; i>=0; i--) { const p=prods[i]; p.x+=p.vx*dt; p.y+=p.vy*dt; p.rot+=p.vr*dt; p.life-=dt*0.75; if(p.life<=0) prods.splice(i,1); }
    for (let i=sparks.length-1; i>=0; i--) { sparks[i].life-=dt*1.4; if(sparks[i].life<=0) sparks.splice(i,1); }
  };

  const render = now => {
    const dpr = Math.min(window.devicePixelRatio||1, 2), rect = cv.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const W = Math.round(rect.width * dpr), H = Math.round(rect.height * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const bgCol = temp>=52 ? '#fff5f5' : temp<=12 ? '#f2f8ff' : '#fbfaf6';
    const sc = Math.min(W / CW, H / CH);
    ctx.fillStyle = bgCol; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate((W - CW * sc) / 2, (H - CH * sc) / 2); ctx.scale(sc, sc);
    ctx.fillStyle = bgCol; ctx.fillRect(0, 0, CW, CH);
    const ec = ENZ[enzId], pd = phDen(ph, ec);
    enzymes.forEach(e => drawEnzyme(e, Math.max(e.hd, pd), now, ec));
    subs.forEach(s => drawSub(s, ec));
    prods.forEach(p => {
      ctx.save(); ctx.globalAlpha=Math.max(0,Math.min(1,p.life)); ctx.translate(p.x,p.y); ctx.rotate(p.rot);
      ctx.fillStyle=ec.prodFill; ctx.strokeStyle=ec.subStroke; ctx.lineWidth=1.5;
      ctx.beginPath();
      if (ec.shape==='square') rrect(-4.5,-8.5,9,17,3);
      else if (ec.shape==='wedge') { ctx.moveTo(0,9); ctx.lineTo(8,-3); ctx.lineTo(0,-9); ctx.closePath(); }
      else ctx.arc(0,0,6.5,0,6.28);
      ctx.fill(); ctx.stroke(); ctx.restore();
    });
    sparks.forEach(sp => { ctx.save(); ctx.globalAlpha=Math.max(0,sp.life*1.8); ctx.fillStyle='#c62828'; ctx.font='900 18px Barlow,Arial'; ctx.textAlign='center'; ctx.fillText('✘',sp.x,sp.y+6); ctx.restore(); });
    ctx.restore();
  };

  $$('.ez-b', el).forEach(b => b.onclick = () => { enzId = b.dataset.e; ph = ENZ[enzId].optPh; rp.value = String(ph); reset(); });
  rt.oninput = () => { temp = +rt.value; gMode = 'temp'; updateUI(); };
  rp.oninput = () => { ph = +rp.value; gMode = 'ph'; updateUI(); };
  pauseBtn.onclick = () => { paused = !paused; pauseBtn.textContent = paused ? '▶ Play' : '❚❚ Pause'; };
  rstBtn.onclick = reset;
  coolBtn.onclick = () => { temp = 37; rt.value = '37'; updateUI(); };
  gtBtn.onclick = () => { gMode = 'temp'; renderGraph(); };
  gpBtn.onclick = () => { gMode = 'ph'; renderGraph(); };
  reset();

  let vis = true, last = performance.now(), acc = 0;
  const io = window.IntersectionObserver ? new IntersectionObserver(es => { vis = es[0].isIntersecting; }) : null;
  if (io) io.observe(el);
  (function loop(now){
    if (!el.isConnected) { if (io) io.disconnect(); return; }
    requestAnimationFrame(loop);
    const dt = Math.min((now - last)/1000, 0.08); last = now;
    if (!vis || document.hidden || el.offsetParent === null || paused) return;
    step(dt); render(now/1000);
    acc += dt; if (acc >= 0.25) { acc = 0; updateUI(); }
  })(performance.now());
};

/* ---------- 2d widget: membrane transport lab (Osmosis / Diffusion / Active transport) ---------- */
C['membrane-lab'] = el => {
  const deck = isDeck(el);
  el.classList.add('nonav');
  el.addEventListener('click', e => e.stopPropagation());
  el.style.cssText += `;display:flex;flex-direction:column;gap:${deck?8:7}px;width:100%;height:100%;min-height:0;font-family:Barlow,Arial,sans-serif`;

  const bSt = deck
    ? 'font:700 28px/1.05 Barlow,Arial,sans-serif;padding:6px 14px;border:3px solid #111;border-radius:8px;background:#fff;color:#111;cursor:pointer'
    : 'font:700 13.5px/1.1 Barlow,Arial,sans-serif;padding:6px 11px;border:2px solid #111;border-radius:6px;background:#fff;color:#111;cursor:pointer';
  const lblFs = deck ? '28px' : '13.5px';

  el.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;gap:${deck?8:6}px;align-items:center">
      <button type="button" class="ml-p" data-p="osmosis" data-c="#2e7d32" style="${bSt}">Osmosis</button>
      <button type="button" class="ml-p" data-p="diffusion" data-c="#1f6e8c" style="${bSt}">Diffusion</button>
      <button type="button" class="ml-p" data-p="active" data-c="#c0611b" style="${bSt}">Active transport</button>
      <button type="button" class="ml-atp" style="${bSt};display:none;background:#c0611b;border-color:#c0611b;color:#fff">⚡ ATP: ON</button>
      <button type="button" class="ml-pause" style="${bSt};margin-left:auto;background:#111;color:#fff">❚❚ Pause</button>
      <button type="button" class="ml-rst" style="${bSt};background:#005e22;border-color:#005e22;color:#fff">Reset</button>
    </div>
    <div style="position:relative;border:${deck?3.5:2}px solid #111;border-radius:10px;overflow:hidden;background:#fbfaf6;flex:1;min-height:${deck?360:260}px;display:flex;flex-direction:column">
      <div style="position:relative;flex:1;min-height:0;display:flex">
        <canvas class="ml-cv" style="display:block;width:100%;height:100%;${deck?'':'aspect-ratio:720/340'}"></canvas>
        <div class="ml-hud" style="position:absolute;left:50%;bottom:${deck?10:8}px;transform:translateX(-50%);width:${deck?'min(450px,42%)':'min(310px,78%)'};background:rgba(255,255,255,.94);border:${deck?2.5:1.5}px solid #111;border-radius:9px;padding:${deck?'4px 12px 6px':'4px 8px 6px'};box-shadow:0 3px 10px rgba(0,0,0,.14);pointer-events:none">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:800;font-size:${deck?28:12.5}px;line-height:1.05;margin-bottom:${deck?4:4}px">
            <span style="color:#1e293b"><span class="ml-ll">Water L</span>: <b class="ml-cl">0</b></span>
            <b class="ml-net" style="color:#005e22;font-size:${deck?28:15}px">→</b>
            <span style="color:#1e293b"><b class="ml-cr">0</b> :<span class="ml-rl">R</span></span>
          </div>
          <div style="position:relative;height:${deck?14:11}px;border-radius:99px;overflow:hidden;background:#e2e8f0;border:1.5px solid #111;display:flex">
            <div class="ml-bar-l" style="height:100%;width:50%;background:#2563eb;transition:width .25s ease"></div>
            <div class="ml-bar-r" style="height:100%;flex:1;background:#93c5fd;transition:background .2s"></div>
            <span style="position:absolute;left:50%;top:0;bottom:0;width:2.5px;transform:translateX(-50%);background:#111;opacity:.85" title="50 / 50 balance"></span>
          </div>
        </div>
      </div>
      <div class="ml-leg" style="display:flex;flex-wrap:wrap;gap:6px 16px;padding:${deck?'5px 14px':'5px 10px'};background:#f5f2ea;border-top:1.5px solid #d4cfc3;font-size:${deck?28:12.5}px;font-weight:700"></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:${deck?12:8}px;flex:none">
      <label style="background:#f7f5ef;border:1.5px solid #d4cfc3;border-radius:8px;padding:${deck?'7px 14px':'6px 10px'};font-weight:700;font-size:${lblFs};${deck?'display:flex;align-items:center;gap:12px':''}">
        <span style="display:flex;justify-content:space-between;${deck?'gap:8px;white-space:nowrap;flex:none':''}"><span class="ml-gl">Gradient</span><b class="ml-vg" style="color:#005e22">High</b></span>
        <input class="ml-rg" type="range" min="0" max="10" step="1" value="8" style="width:100%;accent-color:#005e22;cursor:pointer;${deck?'flex:1;margin:0':'margin-top:3px'}">
      </label>
      <label style="background:#f7f5ef;border:1.5px solid #d4cfc3;border-radius:8px;padding:${deck?'7px 14px':'6px 10px'};font-weight:700;font-size:${lblFs};${deck?'display:flex;align-items:center;gap:12px':''}">
        <span style="display:flex;justify-content:space-between;${deck?'gap:8px;white-space:nowrap;flex:none':''}">Temp <b class="ml-vt" style="color:#005e22">25 °C</b></span>
        <input class="ml-rt" type="range" min="5" max="55" step="5" value="25" style="width:100%;accent-color:#005e22;cursor:pointer;${deck?'flex:1;margin:0':'margin-top:3px'}">
      </label>
    </div>
    ${deck ? '' : '<div class="ml-st" style="padding:7px 11px;border-radius:7px;border-left:5px solid #2e7d32;background:#eef7f1;font-size:13.5px;line-height:1.25"></div>'}`;

  const cv = $('.ml-cv', el), ctx = cv.getContext('2d');
  const rg = $('.ml-rg', el), rt = $('.ml-rt', el), gl = $('.ml-gl', el), vg = $('.ml-vg', el), vt = $('.ml-vt', el);
  const leg = $('.ml-leg', el), ll = $('.ml-ll', el), rl = $('.ml-rl', el), cl = $('.ml-cl', el), cr = $('.ml-cr', el), net = $('.ml-net', el), stBox = $('.ml-st', el);
  const barL = $('.ml-bar-l', el), barR = $('.ml-bar-r', el);
  const atpBtn = $('.ml-atp', el), pauseBtn = $('.ml-pause', el), rstBtn = $('.ml-rst', el);

  const CH = 340;
  let CW = 720, MX = 360;
  let proc = 'osmosis', grad = 8, temp = 25, atpOn = true, paused = false, pts = [], flash = 0;

  const syncDims = () => {
    const r = cv.getBoundingClientRect();
    const width = cv.clientWidth || r.width, height = cv.clientHeight || r.height;
    if (!width || !height) return { width: 0, height: 0 };
    const nextW = Math.max(400, Math.round(CH * (width / height)));
    if (Math.abs(nextW - CW) > 4) {
      const oldMX = MX, oldW = CW;
      CW = nextW; MX = CW / 2;
      pts.forEach(p => {
        if (p.x < oldMX) {
          const f = Math.max(0.05, Math.min(0.95, p.x / oldMX));
          p.x = Math.max(14 + p.r, Math.min(MX - 14 - p.r, f * MX));
        } else {
          const f = Math.max(0.05, Math.min(0.95, (p.x - oldMX) / (oldW - oldMX)));
          p.x = Math.max(MX + 14 + p.r, Math.min(CW - 14 - p.r, MX + f * (CW - MX)));
        }
      });
    }
    return { width, height };
  };

  const mkP = (kind, side) => {
    const r = kind==='sugar' ? 19 : kind==='water' ? 9.5 : 10.5;
    const x0 = side==='L' ? 16+r : MX+18+r, x1 = side==='L' ? MX-18-r : CW-16-r, a = Math.random()*6.28;
    return { kind, r, x:x0+Math.random()*(x1-x0), y:32+r+Math.random()*(CH-48-2*r), vx:Math.cos(a), vy:Math.sin(a), ang:Math.random()*6.28, spin:(Math.random()-.5)*(kind==='sugar'?0.7:1.8), cd:0 };
  };

  const reset = () => {
    pts = [];
    atpBtn.style.display = proc==='active' ? '' : 'none';
    $$('.ml-p', el).forEach(b => {
      const on = b.dataset.p === proc;
      b.style.background = on ? b.dataset.c : '#fff';
      b.style.borderColor = on ? b.dataset.c : '#111';
      b.style.color = on ? '#fff' : '#111';
    });
    if (proc === 'osmosis') {
      gl.textContent = 'Right sugar'; ll.textContent = 'H₂O L'; rl.textContent = 'R';
      const h2oSw = `<svg viewBox="0 0 24 22" style="width:${deck?28:18}px;height:${deck?26:16}px;vertical-align:middle;flex:none"><circle cx="12" cy="13" r="6.5" fill="#2196f3" stroke="#111" stroke-width="1.8"/><circle cx="6.2" cy="6.2" r="3.8" fill="#fff" stroke="#111" stroke-width="1.6"/><circle cx="17.8" cy="6.2" r="3.8" fill="#fff" stroke="#111" stroke-width="1.6"/></svg>`;
      const sugSw = `<svg viewBox="0 0 24 24" style="width:${deck?28:18}px;height:${deck?28:18}px;vertical-align:middle;flex:none"><polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill="#ffb74d" stroke="#111" stroke-width="2"/></svg>`;
      leg.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px">${h2oSw}H₂O water (passes membrane)</span><span style="display:inline-flex;align-items:center;gap:6px">${sugSw}Sugar hexagon (too big)</span>`;
      const rSug = 2 + Math.round(grad), rWat = Math.max(8, 28 - Math.round(grad * 1.6));
      for (let i=0;i<2;i++) pts.push(mkP('sugar','L')); for (let i=0;i<rSug;i++) pts.push(mkP('sugar','R'));
      for (let i=0;i<28;i++) pts.push(mkP('water','L')); for (let i=0;i<rWat;i++) pts.push(mkP('water','R'));
    } else if (proc === 'diffusion') {
      gl.textContent = 'Gradient'; ll.textContent = 'Left'; rl.textContent = 'Right';
      leg.innerHTML = `<span style="display:inline-flex;align-items:center;gap:5px"><i style="width:13px;height:13px;border:1.5px solid #111;border-radius:50%;background:#ef5350;display:inline-block"></i>Diffusing particles (high → low)</span>`;
      const nL = Math.round(20 + grad*1.8);
      for (let i=0;i<nL;i++) pts.push(mkP('diff','L')); for (let i=0;i<40-nL;i++) pts.push(mkP('diff','R'));
    } else {
      gl.textContent = 'Cell ions (R)'; ll.textContent = 'Soil'; rl.textContent = 'Root';
      leg.innerHTML = `<span style="display:inline-flex;align-items:center;gap:5px"><i style="width:13px;height:13px;border:1.5px solid #111;border-radius:50%;background:#8e24aa;display:inline-block"></i>Mineral ion</span><span style="display:inline-flex;align-items:center;gap:5px"><i style="width:13px;height:13px;border:1.5px solid #111;border-radius:3px;background:#ffd600;display:inline-block"></i>ATP pump</span>`;
      for (let i=0;i<10;i++) pts.push(mkP('ion','L')); for (let i=0;i<14+grad*1.8;i++) pts.push(mkP('ion','R'));
    }
    updateUI();
  };

  const updateUI = () => {
    vt.textContent = temp + ' °C';
    vg.textContent = grad<=2 ? 'Low' : grad<=6 ? 'Medium' : 'High';
    const k = proc==='osmosis'?'water' : proc==='active'?'ion' : 'diff';
    let nL=0, nR=0; pts.forEach(p => { if (p.kind===k) { if (p.x<MX) nL++; else nR++; } });
    cl.textContent = String(nL); cr.textContent = String(nR);
    const tot = nL + nR || 1;
    barL.style.width = ((nL / tot) * 100).toFixed(1) + '%';
    if (proc === 'osmosis') {
      barL.style.background = '#2563eb'; barR.style.background = '#bfdbfe';
      net.textContent = nL>nR+2?'→':nR>nL+2?'←':'⇌';
      if (stBox) {
        stBox.style.borderLeftColor='#2e7d32'; stBox.style.background='#eef7f1';
        stBox.innerHTML = '<b>Osmosis (water only):</b> Small water molecules cross the partially permeable membrane from dilute → concentrated. Large sugar molecules cannot pass.';
      }
    } else if (proc === 'diffusion') {
      barL.style.background = '#dc2626'; barR.style.background = '#fecaca';
      net.textContent = nL>nR+2?'→':nR>nL+2?'←':'⇌';
      if (stBox) {
        stBox.style.borderLeftColor='#1f6e8c'; stBox.style.background='#eef6f9';
        stBox.innerHTML = nL>nR+2 ? '<b>Passive diffusion:</b> Random motion moves particles down the concentration gradient (high → low). No ATP needed.' : '<b>Dynamic equilibrium:</b> Equal concentration on both sides — particles still move randomly with zero net flow.';
      }
    } else {
      barL.style.background = '#d8b4fe'; barR.style.background = '#7e22ce';
      net.textContent = atpOn ? '→ ⚡' : '✕';
      if (stBox) {
        stBox.style.borderLeftColor = atpOn?'#c0611b':'#c62828'; stBox.style.background = atpOn?'#fff5eb':'#fdecea';
        stBox.innerHTML = atpOn ? '<b>Active transport:</b> Carrier protein pumps ions <b>against</b> the gradient (low → high) using ATP from respiration.' : '<b>No ATP (respiration stopped):</b> Active transport halts immediately — unlike passive diffusion and osmosis.';
      }
    }
    if (paused && typeof render === 'function') render();
  };

  const step = dt => {
    if (paused) return;
    const spd = 48 + temp*2.4;
    if (flash > 0) flash = Math.max(0, flash - dt*2.5);
    pts.forEach(p => {
      if (p.cd > 0) p.cd -= dt;
      const ox = p.x;
      const inMem = proc === 'osmosis' && p.kind === 'water' && Math.abs(p.x - MX) < 13;
      const s = p.kind==='sugar' ? spd*0.42 : inMem ? spd*0.52 : spd;
      p.x += p.vx*s*dt; p.y += p.vy*s*dt;
      p.ang += p.spin*dt;
      if (Math.random() < 0.04) { const a = Math.atan2(p.vy,p.vx)+(Math.random()-.5)*0.9; p.vx=Math.cos(a); p.vy=Math.sin(a); }
      if (p.x<12+p.r){p.x=12+p.r;p.vx=Math.abs(p.vx);} if (p.x>CW-12-p.r){p.x=CW-12-p.r;p.vx=-Math.abs(p.vx);}
      if (p.y<28+p.r){p.y=28+p.r;p.vy=Math.abs(p.vy);} if (p.y>CH-12-p.r){p.y=CH-12-p.r;p.vy=-Math.abs(p.vy);}
      if (proc === 'osmosis') {
        if (p.kind === 'sugar') {
          if (ox < MX && p.x >= MX - p.r - 12) { p.x = MX - p.r - 12; p.vx = -Math.abs(p.vx); }
          else if (ox > MX && p.x <= MX + p.r + 12) { p.x = MX + p.r + 12; p.vx = Math.abs(p.vx); }
        }
      } else if (proc === 'active') {
        const cross = (ox<MX && p.x>=MX-p.r-6) || (ox>MX && p.x<=MX+p.r+6);
        if (cross) {
          if (atpOn && ox<MX && Math.abs(p.y-170)<34 && p.cd<=0) { p.x=MX+p.r+18; p.vx=Math.abs(p.vx)+0.3; p.cd=1.4; flash=1; }
          else if (ox<MX){p.x=MX-p.r-7;p.vx=-Math.abs(p.vx);} else {p.x=MX+p.r+7;p.vx=Math.abs(p.vx);}
        }
      }
    });
  };

  const render = () => {
    const dpr = Math.min(window.devicePixelRatio||1, 2), rect = syncDims();
    if (!rect || !rect.width || !rect.height) return;
    if (cv.width !== Math.round(rect.width*dpr) || cv.height !== Math.round(rect.height*dpr)) { cv.width=Math.round(rect.width*dpr); cv.height=Math.round(rect.height*dpr); }
    const sc = Math.min((rect.width * dpr) / CW, (rect.height * dpr) / CH);
    ctx.save(); ctx.scale(sc, sc);
    ctx.fillStyle='#fbfaf6'; ctx.fillRect(0,0,CW,CH);
    const narrow = CW < 680;
    const osmL = grad === 0 ? 'EQUAL CONC.' : (narrow ? 'DILUTE (HIGH Ψ)' : 'DILUTE · HIGH WATER CONC. · HIGH Ψ');
    const osmR = grad === 0 ? 'EQUAL CONC.' : (narrow ? 'CONC. (LOW Ψ)' : 'CONCENTRATED · LOW WATER CONC. · LOW Ψ');
    ctx.fillStyle='#1f6e8c'; ctx.font=`800 ${narrow?11:12.5}px Barlow,Arial`; ctx.textAlign='left';
    ctx.fillText(proc==='osmosis'?osmL:proc==='active'?'SOIL (LOW CONC.)':'SIDE A', 14, 18);
    ctx.fillStyle=proc==='osmosis'?(grad===0?'#1f6e8c':'#c0611b'):'#555'; ctx.textAlign='right';
    ctx.fillText(proc==='osmosis'?osmR:proc==='active'?'ROOT CELL (HIGH CONC.)':'SIDE B', CW-14, 18);
    if (proc === 'osmosis') {
      // Continuous, gap-free phospholipid bilayer (partially permeable living cell membrane)
      const my0 = 26, my1 = CH - 8;
      ctx.fillStyle = 'rgba(237,231,246,0.82)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(MX - 11, my0, 22, my1 - my0, 6);
      else ctx.rect(MX - 11, my0, 22, my1 - my0);
      ctx.fill();
      // Paired wavy hydrophobic tails facing inward inside the continuous bilayer
      ctx.strokeStyle = 'rgba(149,117,205,0.75)'; ctx.lineWidth = 1.25; ctx.lineCap = 'round';
      for (let y = my0 + 5, row = 0; y <= my1 - 5; y += 7.5, row++) {
        const w = (row % 2 === 0 ? 1.4 : -1.4);
        ctx.beginPath();
        ctx.moveTo(MX - 7.5, y - 1.3); ctx.quadraticCurveTo(MX - 4, y - 1.3 + w, MX - 1.2, y - 1.0);
        ctx.moveTo(MX - 7.5, y + 1.3); ctx.quadraticCurveTo(MX - 4, y + 1.3 - w, MX - 1.2, y + 1.0);
        ctx.moveTo(MX + 7.5, y - 1.3); ctx.quadraticCurveTo(MX + 4, y - 1.3 - w, MX + 1.2, y - 1.0);
        ctx.moveTo(MX + 7.5, y + 1.3); ctx.quadraticCurveTo(MX + 4, y + 1.3 + w, MX + 1.2, y + 1.0);
        ctx.stroke();
      }
      // Two continuous rows of purple phospholipid heads along both outer surfaces
      for (let y = my0 + 5; y <= my1 - 5; y += 7.5) {
        [-10, 10].forEach(dx => {
          ctx.beginPath(); ctx.arc(MX + dx, y, 3.4, 0, 6.28);
          ctx.fillStyle = '#7b1fa2'; ctx.fill();
          ctx.lineWidth = 1.1; ctx.strokeStyle = '#38006b'; ctx.stroke();
          ctx.beginPath(); ctx.arc(MX + dx - 1, y - 1, 1.0, 0, 6.28);
          ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill();
        });
      }
      // Subtle aqua shimmer when a tiny H2O molecule slips through the continuous membrane
      pts.forEach(p => {
        if (p.kind === 'water' && Math.abs(p.x - MX) < 16) {
          const alpha = (1 - Math.abs(p.x - MX) / 16) * 0.35;
          ctx.beginPath(); ctx.arc(p.x, p.y, 14, 0, 6.28);
          ctx.fillStyle = `rgba(33,150,243,${alpha.toFixed(2)})`; ctx.fill();
        }
      });
      // Top badge identifying the living cell membrane boundary
      ctx.fillStyle = 'rgba(106,27,154,0.92)';
      const bw = 136, bh = 18, bx = MX - bw/2, by = 3;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, by, bw, bh, 5) : ctx.rect(bx, by, bw, bh); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '800 10.5px Barlow,Arial'; ctx.textAlign = 'center';
      ctx.fillText('CELL MEMBRANE', MX, 15.5);
    } else if (proc === 'active') {
      // Muted grey divider so the focus stays on the ATP pump rather than a solid barrier
      ctx.strokeStyle = 'rgba(148,163,184,0.55)'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.moveTo(MX, 28); ctx.lineTo(MX, 134); ctx.moveTo(MX, 206); ctx.lineTo(MX, CH-10); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = atpOn ? (flash>0?'#ff9800':'#c0611b') : '#9e9e9e'; ctx.strokeStyle='#111'; ctx.lineWidth=2.4;
      ctx.fillRect(MX-18,134,36,72); ctx.strokeRect(MX-18,134,36,72);
      if (atpOn) {
        ctx.fillStyle='#ffd600'; ctx.beginPath();
        ctx.moveTo(MX-5,146); ctx.lineTo(MX+9,146); ctx.lineTo(MX+2,167); ctx.lineTo(MX+11,167); ctx.lineTo(MX-6,195); ctx.lineTo(MX-1,173); ctx.lineTo(MX-10,173); ctx.closePath();
        ctx.fill(); ctx.stroke();
      } else { ctx.fillStyle='#fff'; ctx.font='800 12px Barlow,Arial'; ctx.textAlign='center'; ctx.fillText('NO',MX,166); ctx.fillText('ATP',MX,182); }
    } else {
      // Faint light-grey dashed line — clearly NOT a real physical boundary
      ctx.strokeStyle = 'rgba(148,163,184,0.42)'; ctx.lineWidth = 3; ctx.setLineDash([8, 9]);
      ctx.beginPath(); ctx.moveTo(MX, 28); ctx.lineTo(MX, CH-10); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#94a3b8'; ctx.font = '700 10.5px Barlow,Arial'; ctx.textAlign = 'center';
      ctx.fillText('no barrier', MX, 16);
    }
    pts.forEach(p => {
      if (p.kind === 'sugar') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang);
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3;
          const hx = Math.cos(a) * p.r, hy = Math.sin(a) * p.r;
          if (k === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.fillStyle = '#ffb74d'; ctx.fill();
        ctx.lineWidth = 2.4; ctx.strokeStyle = '#111'; ctx.stroke();
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3;
          const hx = Math.cos(a) * (p.r * 0.62), hy = Math.sin(a) * (p.r * 0.62);
          if (k === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.restore();
      } else if (p.kind === 'water') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang);
        const or = 6.6, hr = 3.8, dist = 7.4, ha = 0.91;
        // Two white H atoms at ~104 deg
        [-ha, ha].forEach(t => {
          ctx.beginPath(); ctx.arc(Math.cos(t)*dist, Math.sin(t)*dist, hr, 0, 6.28);
          ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#111'; ctx.stroke();
        });
        // Central blue O atom
        ctx.beginPath(); ctx.arc(0, 0, or, 0, 6.28);
        ctx.fillStyle = '#2196f3'; ctx.fill(); ctx.lineWidth = 1.7; ctx.strokeStyle = '#111'; ctx.stroke();
        ctx.beginPath(); ctx.arc(-2.1, -2.1, 1.9, 0, 6.28);
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();
        ctx.restore();
      } else {
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,6.28);
        ctx.fillStyle = p.kind==='ion'?'#8e24aa':'#ef5350';
        ctx.fill(); ctx.lineWidth=1.8; ctx.strokeStyle='#111'; ctx.stroke();
        ctx.beginPath(); ctx.arc(p.x-p.r*0.3,p.y-p.r*0.3,p.r*0.24,0,6.28);
        ctx.fillStyle='rgba(255,255,255,.45)'; ctx.fill();
      }
    });
    ctx.restore();
  };

  $$('.ml-p', el).forEach(b => b.onclick = () => { proc = b.dataset.p; reset(); });
  rg.oninput = () => { grad = +rg.value; reset(); };
  rt.oninput = () => { temp = +rt.value; updateUI(); };
  atpBtn.onclick = () => { atpOn = !atpOn; atpBtn.textContent = atpOn?'⚡ ATP: ON':'✕ ATP: OFF'; atpBtn.style.background=atpOn?'#c0611b':'#c62828'; atpBtn.style.borderColor=atpOn?'#c0611b':'#c62828'; updateUI(); };
  pauseBtn.onclick = () => { paused = !paused; pauseBtn.textContent = paused?'▶ Play':'❚❚ Pause'; };
  rstBtn.onclick = reset;
  reset();

  let vis = true, last = performance.now(), acc = 0;
  const io = window.IntersectionObserver ? new IntersectionObserver(es => { vis = es[0].isIntersecting; }) : null;
  if (io) io.observe(el);
  (function loop(now){
    if (!el.isConnected) { if (io) io.disconnect(); return; }
    requestAnimationFrame(loop);
    const dt = Math.min((now - last)/1000, 0.08); last = now;
    if (!vis || document.hidden || el.offsetParent === null || paused) return;
    step(dt); render();
    acc += dt; if (acc >= 0.3) { acc = 0; updateUI(); }
  })(performance.now());
};

/* ---------- 2d widget: animated cold vs hot diffusion particles (B2.16) ---------- */
C['diff-temp'] = el => {
  const deck = isDeck(el);
  const inDiff = deck && window.self !== window.top && (location.href === 'about:srcdoc' || location.protocol === 'about:');
  const showBtn = !deck || inDiff;

  el.style.cssText += `;position:relative;display:flex;flex-direction:column;width:100%;${deck?'height:100%;flex:1;':''}min-height:0;font-family:Barlow,Arial,sans-serif`;

  const btnSt = deck
    ? 'position:absolute;top:10px;right:14px;z-index:4;font:800 24px/1.05 Barlow,Arial,sans-serif;padding:8px 16px;border:3px solid #111;border-radius:10px;background:#fff;color:#111;cursor:pointer;box-shadow:0 3px 8px rgba(0,0,0,.12)'
    : 'align-self:flex-end;margin-bottom:6px;font:800 13.5px/1.1 Barlow,Arial,sans-serif;padding:6px 12px;border:2px solid #111;border-radius:7px;background:#fff;color:#111;cursor:pointer';

  el.innerHTML = `
    ${deck ? '<span class="dt-step" data-s="1" style="position:absolute;width:1px;height:1px;overflow:hidden;pointer-events:none"></span>' : ''}
    ${showBtn ? `<button type="button" class="dt-tog nonav" style="${btnSt}">▶ Animate</button>` : ''}
    <div style="position:relative;flex:1;min-height:${deck?0:240}px;display:flex;align-items:center;justify-content:center;${deck&&!inDiff?'pointer-events:none':''}">
      <canvas class="dt-cv" style="display:block;width:100%;height:100%;${deck?'':'aspect-ratio:1100/490'};${deck?'pointer-events:none':''}"></canvas>
    </div>`;

  const cv = $('.dt-cv', el), ctx = cv.getContext('2d');
  const stepEl = $('.dt-step', el), togBtn = $('.dt-tog', el);

  const CW = 1100, CH = 490, PR = 11.5;
  const COLD_BOX = { x0: 20, y0: 14, w: 500, h: 376, fill: '#f0f9ff', stroke: '#1f6e8c', col: '#1f6e8c' };
  const HOT_BOX  = { x0: 580, y0: 14, w: 500, h: 376, fill: '#fff5f5', stroke: '#c62828', col: '#c62828' };

  // Deterministic PRNG for organic, well-spaced initial layout with Maxwell-Boltzmann speed spread
  function mkRng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  const COLD_SPDS = [28, 36, 44, 52, 60, 66, 72, 78, 86, 96, 108, 122];
  const HOT_SPDS  = [95, 118, 142, 165, 185, 205, 222, 240, 260, 285, 315, 355];

  function buildBox(box, speeds, seed) {
    const rnd = mkRng(seed), arr = [];
    const pad = PR + 14;
    for (let i = 0; i < speeds.length; i++) {
      const sp = speeds[i];
      const arrowLen = Math.max(14, Math.min(112, sp * 0.30));
      let px = box.x0 + pad + rnd() * (box.w - pad * 2);
      let py = box.y0 + pad + rnd() * (box.h - pad * 2);
      for (let t = 0; t < 60; t++) {
        const cx = box.x0 + pad + rnd() * (box.w - pad * 2);
        const cy = box.y0 + pad + rnd() * (box.h - pad * 2);
        if (arr.every(q => Math.hypot(cx - q.x, cy - q.y) >= 54)) { px = cx; py = cy; break; }
      }
      // Pick an organic direction whose frozen velocity arrow stays cleanly inside the box walls
      let ang = rnd() * 6.283;
      for (let t = 0; t < 40; t++) {
        const a = rnd() * 6.283;
        const tx = px + Math.cos(a) * (PR + arrowLen + 10);
        const ty = py + Math.sin(a) * (PR + arrowLen + 10);
        if (tx > box.x0 + 10 && tx < box.x0 + box.w - 10 && ty > box.y0 + 10 && ty < box.y0 + box.h - 10) { ang = a; break; }
      }
      arr.push({ x: px, y: py, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, ix: px, iy: py, ivx: Math.cos(ang) * sp, ivy: Math.sin(ang) * sp });
    }
    return arr;
  }

  const coldP = buildBox(COLD_BOX, COLD_SPDS, 20261216);
  const hotP  = buildBox(HOT_BOX,  HOT_SPDS,  20269981);

  let running = false, manualOverride = false, active = true;

  function resetToArrows() {
    coldP.forEach(p => { p.x = p.ix; p.y = p.iy; p.vx = p.ivx; p.vy = p.ivy; });
    hotP.forEach(p  => { p.x = p.ix; p.y = p.iy; p.vx = p.ivx; p.vy = p.ivy; });
  }

  function syncBtn() {
    if (!togBtn) return;
    togBtn.textContent = running ? '⏸ Show arrows' : '▶ Animate';
    togBtn.style.background = running ? '#111' : '#fff';
    togBtn.style.color = running ? '#fff' : '#111';
  }

  if (togBtn) {
    togBtn.onclick = e => {
      e.stopPropagation();
      manualOverride = true;
      running = !running;
      if (!running) resetToArrows();
      syncBtn();
      draw();
    };
  }

  if (stepEl) {
    const syncStep = () => {
      if (manualOverride && inDiff) return;
      const on = stepEl.classList.contains('on');
      if (on !== running) {
        running = on;
        if (!running) resetToArrows();
        syncBtn();
        draw();
      }
    };
    new MutationObserver(syncStep).observe(stepEl, { attributes: true, attributeFilter: ['class'] });
    syncStep();
  }

  function stepBox(arr, box, dt) {
    const xMin = box.x0 + PR + 4, xMax = box.x0 + box.w - PR - 4;
    const yMin = box.y0 + PR + 4, yMax = box.y0 + box.h - PR - 4;
    for (let i = 0; i < arr.length; i++) {
      const p = arr[i];
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x < xMin) { p.x = xMin; p.vx = Math.abs(p.vx); }
      else if (p.x > xMax) { p.x = xMax; p.vx = -Math.abs(p.vx); }
      if (p.y < yMin) { p.y = yMin; p.vy = Math.abs(p.vy); }
      else if (p.y > yMax) { p.y = yMax; p.vy = -Math.abs(p.vy); }
    }
    // Exact 2D equal-mass elastic particle-particle collisions (conserves kinetic energy!)
    const minD = PR * 2;
    for (let i = 0; i < arr.length; i++) {
      for (let j = i + 1; j < arr.length; j++) {
        const a = arr[i], b = arr[j];
        const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy;
        if (d2 > 0.001 && d2 < minD * minD) {
          const d = Math.sqrt(d2), nx = dx / d, ny = dy / d;
          const overlap = (minD - d) * 0.5;
          a.x -= nx * overlap; a.y -= ny * overlap;
          b.x += nx * overlap; b.y += ny * overlap;
          const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
          const vn = rvx * nx + rvy * ny;
          if (vn < 0) {
            a.vx += vn * nx; a.vy += vn * ny;
            b.vx -= vn * nx; b.vy -= vn * ny;
          }
        }
      }
    }
  }

  function drawArrow(x, y, vx, vy, col) {
    const sp = Math.hypot(vx, vy);
    if (sp < 1) return;
    const ux = vx / sp, uy = vy / sp;
    const len = Math.max(14, Math.min(112, sp * 0.30));
    const sx = x + ux * (PR + 2), sy = y + uy * (PR + 2);
    const ex = sx + ux * len, ey = sy + uy * len;
    const head = Math.min(13, 8 + len * 0.06);
    const lx = ex - ux * head, ly = ey - uy * head;
    const px = -uy * (head * 0.48), py = ux * (head * 0.48);
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.min(5.2, 3.2 + len * 0.018);
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(lx, ly); ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(ex, ey); ctx.lineTo(lx + px, ly + py); ctx.lineTo(lx - px, ly - py);
    ctx.closePath(); ctx.fill();
  }

  function drawBox(box, arr, title, sub) {
    ctx.fillStyle = box.fill; ctx.strokeStyle = box.stroke; ctx.lineWidth = 5;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(box.x0, box.y0, box.w, box.h, 16);
    else ctx.rect(box.x0, box.y0, box.w, box.h);
    ctx.fill(); ctx.stroke();

    // Velocity arrows ONLY when frozen (Step 0) — zero behind-lines or streaks!
    if (!running) {
      for (let i = 0; i < arr.length; i++) drawArrow(arr[i].x, arr[i].y, arr[i].vx, arr[i].vy, box.col);
    }

    // Particles
    for (let i = 0; i < arr.length; i++) {
      const p = arr[i];
      ctx.beginPath(); ctx.arc(p.x, p.y, PR, 0, 6.283);
      ctx.fillStyle = '#ef5350'; ctx.fill();
      ctx.lineWidth = 2.4; ctx.strokeStyle = '#111'; ctx.stroke();
      ctx.beginPath(); ctx.arc(p.x - 3.5, p.y - 3.5, 3.1, 0, 6.283);
      ctx.fillStyle = 'rgba(255,255,255,0.48)'; ctx.fill();
    }

    const cx = box.x0 + box.w / 2;
    ctx.textAlign = 'center';
    ctx.fillStyle = box.col; ctx.font = '900 34px Barlow,Arial,sans-serif';
    ctx.fillText(title, cx, box.y0 + box.h + 44);
    ctx.fillStyle = '#333'; ctx.font = '700 28px Barlow,Arial,sans-serif';
    ctx.fillText(sub, cx, box.y0 + box.h + 84);
  }

  function draw() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rw = cv.clientWidth > 20 ? cv.clientWidth : CW;
    const rh = cv.clientHeight > 20 ? cv.clientHeight : CH;
    const tw = Math.round(rw * dpr), th = Math.round(rh * dpr);
    if (cv.width !== tw || cv.height !== th) { cv.width = tw; cv.height = th; }
    ctx.save(); ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, rw, rh);
    const sc = Math.min(rw / CW, rh / CH);
    ctx.translate((rw - CW * sc) / 2, (rh - CH * sc) / 2);
    ctx.scale(sc, sc);
    drawBox(COLD_BOX, coldP, 'slower', 'cold · less kinetic energy');
    drawBox(HOT_BOX,  hotP,  'faster', 'hot · more kinetic energy');
    ctx.restore();
  }

  let io = null;
  if (window.IntersectionObserver) {
    io = new IntersectionObserver(es => { active = es[0].isIntersecting; if (active) draw(); }, { threshold: 0.05 });
    io.observe(el);
  }

  syncBtn();
  draw();

  let lastT = performance.now(), lastW = 0, lastH = 0;
  (function tick(now) {
    if (!el.isConnected) { if (io) io.disconnect(); return; }
    requestAnimationFrame(tick);
    const dt = Math.min((now - lastT) / 1000, 0.05); lastT = now;
    if (document.hidden) return;
    const cw = cv.clientWidth, ch = cv.clientHeight;
    if (cw < 20 || ch < 20) return;
    if (cw !== lastW || ch !== lastH) { lastW = cw; lastH = ch; draw(); }
    if (active && running) {
      // Sub-step twice for crisp collision stability on fast hot particles
      stepBox(coldP, COLD_BOX, dt * 0.5); stepBox(coldP, COLD_BOX, dt * 0.5);
      stepBox(hotP,  HOT_BOX,  dt * 0.5); stepBox(hotP,  HOT_BOX,  dt * 0.5);
      draw();
    }
  })(performance.now());
};

/* ---------- 2d widget: animated Short vs Long Diffusion Distance (B2.16) ---------- */
C['diff-distance'] = el => {
  const deck = isDeck(el);
  el.classList.add('nonav');
  el.addEventListener('click', e => e.stopPropagation());
  el.style.cssText += `;display:flex;flex-direction:column;gap:${deck?12:10}px;width:100%;${deck?'height:100%;flex:1;':''}min-height:0;font-family:Barlow,Arial,sans-serif`;

  const bSt = deck
    ? 'font:800 28px/1.05 Barlow,Arial,sans-serif;padding:8px 18px;border:3px solid #111;border-radius:10px;background:#fff;color:#111;cursor:pointer'
    : 'font:800 13.5px/1.1 Barlow,Arial,sans-serif;padding:6px 12px;border:2px solid #111;border-radius:7px;background:#fff;color:#111;cursor:pointer';

  const rowStyle = deck
    ? 'display:grid;grid-template-columns:1fr 244px;gap:18px;flex:1;min-height:0;align-items:stretch'
    : 'display:flex;flex-wrap:wrap;gap:8px;align-items:stretch';
  const cvWrapStyle = deck
    ? 'min-width:0;min-height:0;display:flex'
    : 'flex:999 1 320px;min-width:0;height:158px;display:flex';
  const badgeBase = deck
    ? 'margin-top:42px;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:10px 14px;text-align:center'
    : 'flex:1 1 140px;margin-top:0;border-radius:10px;display:flex;flex-direction:row;align-items:center;justify-content:space-between;gap:10px;padding:8px 14px';

  el.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;gap:${deck?10:8}px;align-items:center;flex:none">
      <button type="button" class="dd-play" style="${bSt};background:#111;color:#fff">❚❚ Pause</button>
      <button type="button" class="dd-rst" style="${bSt}">↺ Reset</button>
      <span class="dd-time" style="margin-left:auto;font:800 ${deck?28:14}px/1.1 Barlow,Arial,sans-serif;font-variant-numeric:tabular-nums;color:#334155;background:#f1f5f9;border:${deck?2.5:1.5}px solid #cbd5e1;border-radius:99px;padding:${deck?'7px 16px':'4px 10px'}">0.0 s</span>
    </div>
    <div style="${rowStyle}">
      <div style="${cvWrapStyle}"><canvas class="dd-cv-s" style="display:block;width:100%;height:100%"></canvas></div>
      <div style="${badgeBase};background:#e8f5e9;border:${deck?4.5:2.5}px solid #1b5e20">
        <div style="font:900 ${deck?44:20}px/1 Barlow,Arial,sans-serif;color:#1b5e20">FAST</div>
        <div style="display:flex;align-items:baseline;gap:${deck?8:5}px;margin-top:${deck?6:0}px">
          <span class="dd-cnt-s" style="font:900 ${deck?52:24}px/1 Barlow,Arial,sans-serif;font-variant-numeric:tabular-nums;color:#14532d">0</span>
          <span style="font:800 ${deck?28:13}px/1.1 Barlow,Arial,sans-serif;color:#1b5e20">arrived</span>
        </div>
      </div>
    </div>
    <div style="${rowStyle}">
      <div style="${cvWrapStyle}"><canvas class="dd-cv-l" style="display:block;width:100%;height:100%"></canvas></div>
      <div style="${badgeBase};background:#fde8eb;border:${deck?4.5:2.5}px solid #c62828">
        <div style="font:900 ${deck?44:20}px/1 Barlow,Arial,sans-serif;color:#c62828">SLOW</div>
        <div style="display:flex;align-items:baseline;gap:${deck?8:5}px;margin-top:${deck?6:0}px">
          <span class="dd-cnt-l" style="font:900 ${deck?52:24}px/1 Barlow,Arial,sans-serif;font-variant-numeric:tabular-nums;color:#7f1d1d">0</span>
          <span style="font:800 ${deck?28:13}px/1.1 Barlow,Arial,sans-serif;color:#c62828">arrived</span>
        </div>
      </div>
    </div>`;

  const cvS = $('.dd-cv-s', el), ctxS = cvS.getContext('2d');
  const cvL = $('.dd-cv-l', el), ctxL = cvL.getContext('2d');
  const playBtn = $('.dd-play', el), rstBtn = $('.dd-rst', el), timeEl = $('.dd-time', el);
  const cntS = $('.dd-cnt-s', el), cntL = $('.dd-cnt-l', el);

  // Logical simulation space (identical physics in both tracks; ONLY barrier thickness is 1x vs 5x!)
  const LW = 1000, LH = 200, BAR_X0 = 360, BAR_WS = 52, BAR_WL = 260, R = 9;
  const N = 30, SPEED = 270, SCATTER = 16;
  let runSeed = 42, simSeed = 1337;
  const randSim = () => { simSeed = (simSeed * 1664525 + 1013904223) >>> 0; return simSeed / 4294967296; };

  let ptsS = [], ptsL = [], elapsed = 0, running = true, active = true;

  function initParticles() {
    let s = runSeed;
    const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    ptsS = []; ptsL = [];
    for (let i = 0; i < N; i++) {
      const x = 18 + rnd() * (BAR_X0 - 36);
      const y = 18 + rnd() * (LH - 36);
      const a = rnd() * Math.PI * 2;
      const sp = SPEED * (0.76 + 0.48 * rnd());
      const vx = Math.cos(a) * sp, vy = Math.sin(a) * sp;
      ptsS.push({ x, y, vx, vy, sp });
      ptsL.push({ x, y, vx, vy, sp });
    }
    simSeed = (runSeed * 2654435761) >>> 0;
    elapsed = 0;
  }

  function stepTrack(pts, barW, dt) {
    const barX1 = BAR_X0 + barW;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p.x >= BAR_X0 && p.x <= barX1 && randSim() < SCATTER * dt) {
        const a = randSim() * Math.PI * 2;
        p.vx = Math.cos(a) * p.sp;
        p.vy = Math.sin(a) * p.sp;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x < R) { p.x = R; p.vx = Math.abs(p.vx); }
      else if (p.x > LW - R) { p.x = LW - R; p.vx = -Math.abs(p.vx); }
      if (p.y < R) { p.y = R; p.vy = Math.abs(p.vy); }
      else if (p.y > LH - R) { p.y = LH - R; p.vy = -Math.abs(p.vy); }
    }
  }

  function roundRectPath(ctx, x, y, w, h, rad) {
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawTrack(cv, ctx, pts, barW, isShort) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rw = cv.clientWidth > 20 ? cv.clientWidth : (deck ? 1080 : 480);
    const rh = cv.clientHeight > 20 ? cv.clientHeight : (deck ? 240 : 158);
    const tw = Math.round(rw * dpr), th = Math.round(rh * dpr);
    if (cv.width !== tw || cv.height !== th) { cv.width = tw; cv.height = th; }

    ctx.save(); ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, rw, rh);

    const hdrH = deck ? 42 : 24;
    const padX = 2, padB = 3;
    const bx = padX, by = hdrH, bw = rw - padX * 2, bh = rh - hdrH - padB;
    const sx = bw / LW, sy = bh / LH;
    const x0 = bx + BAR_X0 * sx, x1 = bx + (BAR_X0 + barW) * sx;
    const col = isShort ? '#1b5e20' : '#c62828';
    const compact = !deck && rw < 380;

    // Header label + pixel-aligned barrier dimension bracket
    const hFs = deck ? 28 : (compact ? 12.5 : 14);
    const bFs = deck ? 28 : (compact ? 12 : 13.5);
    ctx.font = `900 ${hFs}px Barlow,Arial,sans-serif`;
    ctx.fillStyle = col;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const titleTxt = isShort
      ? (compact ? '1. SHORT' : '1. SHORT DISTANCE')
      : (compact ? '2. LONG' : '2. LONG DISTANCE');
    ctx.fillText(titleTxt, bx + 2, hdrH * 0.5);

    const byMid = hdrH * 0.5;
    const tick = deck ? 9 : 5;
    ctx.strokeStyle = col; ctx.lineWidth = deck ? 4 : 2.2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, byMid); ctx.lineTo(x1, byMid);
    ctx.moveTo(x0, byMid - tick); ctx.lineTo(x0, byMid + tick);
    ctx.moveTo(x1, byMid - tick); ctx.lineTo(x1, byMid + tick);
    ctx.stroke();

    ctx.font = `900 ${bFs}px Barlow,Arial,sans-serif`;
    const dimTxt = isShort
      ? (compact ? 'thin (1×)' : 'thin barrier (1×)')
      : (compact ? '5× thicker' : '5× thicker barrier');
    ctx.fillText(dimTxt, x1 + (deck ? 14 : 7), byMid);

    // Rounded chamber box (clipped so source & barrier tints stay crisp inside rounded corners)
    const rad = deck ? 16 : 10;
    ctx.save();
    roundRectPath(ctx, bx, by, bw, bh, rad);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.clip();

    // Left source tint
    const srcG = ctx.createLinearGradient(bx, 0, x0, 0);
    srcG.addColorStop(0, '#ffebee');
    srcG.addColorStop(1, 'rgba(255,205,210,0.58)');
    ctx.fillStyle = srcG;
    ctx.fillRect(bx, by, x0 - bx, bh);

    // Permeable barrier tint (+ subtle diagonal hatching on 5x thick barrier)
    const barG = ctx.createLinearGradient(x0, 0, x1, 0);
    if (isShort) {
      barG.addColorStop(0, 'rgba(232,245,233,0.92)');
      barG.addColorStop(1, 'rgba(200,230,201,0.92)');
    } else {
      barG.addColorStop(0, '#ffebee');
      barG.addColorStop(0.5, '#f1f5f9');
      barG.addColorStop(1, '#e2e8f0');
    }
    ctx.fillStyle = barG;
    ctx.fillRect(x0, by, x1 - x0, bh);

    if (!isShort) {
      ctx.save();
      ctx.beginPath(); ctx.rect(x0, by, x1 - x0, bh); ctx.clip();
      ctx.strokeStyle = 'rgba(100,116,139,0.22)';
      ctx.lineWidth = deck ? 2 : 1.2;
      const step = deck ? 18 : 11;
      for (let d = -bh; d < (x1 - x0) + bh; d += step) {
        ctx.beginPath(); ctx.moveTo(x0 + d, by); ctx.lineTo(x0 + d - bh, by + bh); ctx.stroke();
      }
      ctx.restore();
    }

    // Dashed permeable barrier edges
    ctx.strokeStyle = col;
    ctx.lineWidth = deck ? 3.5 : 2;
    ctx.setLineDash(deck ? [10, 6] : [6, 4]);
    ctx.beginPath();
    ctx.moveTo(x0, by); ctx.lineTo(x0, by + bh);
    ctx.moveTo(x1, by); ctx.lineTo(x1, by + bh);
    ctx.stroke();
    ctx.setLineDash([]);

    // Particles (red radial spheres, crisp dark-red outline)
    const pr = Math.max(4.8, Math.min(deck ? 10 : 7, Math.min(sx, sy) * 9.5));
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const px = bx + p.x * sx, py = by + p.y * sy;
      const g = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.3, pr * 0.1, px, py, pr);
      g.addColorStop(0, '#ffcdd2');
      g.addColorStop(0.5, '#ef5350');
      g.addColorStop(1, '#b71c1c');
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = '#7f0000'; ctx.lineWidth = deck ? 1.8 : 1.1; ctx.stroke();
    }
    ctx.restore();

    // Outer chamber border
    roundRectPath(ctx, bx, by, bw, bh, rad);
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = deck ? 4.5 : 2.4;
    ctx.stroke();

    ctx.restore();
  }

  function syncReadout() {
    let nS = 0, nL = 0;
    const x1S = BAR_X0 + BAR_WS, x1L = BAR_X0 + BAR_WL;
    for (let i = 0; i < ptsS.length; i++) if (ptsS[i].x > x1S) nS++;
    for (let i = 0; i < ptsL.length; i++) if (ptsL[i].x > x1L) nL++;
    cntS.textContent = String(nS);
    cntL.textContent = String(nL);
    timeEl.textContent = elapsed.toFixed(1) + ' s';
  }

  function syncPlayBtn() {
    playBtn.textContent = running ? '❚❚ Pause' : '▶ Play';
    playBtn.style.background = running ? '#111' : '#1b5e20';
    playBtn.style.borderColor = running ? '#111' : '#1b5e20';
    playBtn.style.color = '#fff';
  }

  function drawAll() {
    drawTrack(cvS, ctxS, ptsS, BAR_WS, true);
    drawTrack(cvL, ctxL, ptsL, BAR_WL, false);
    syncReadout();
  }

  playBtn.onclick = () => { running = !running; syncPlayBtn(); };
  rstBtn.onclick = () => { runSeed = (runSeed * 1664525 + 1013904223) >>> 0; initParticles(); drawAll(); };

  let io = null;
  if (window.IntersectionObserver) {
    io = new IntersectionObserver(es => { active = es[0].isIntersecting; if (active) drawAll(); }, { threshold: 0.05 });
    io.observe(el);
  }

  initParticles();
  syncPlayBtn();
  drawAll();

  let lastT = null, lastW = 0, lastH = 0;
  function tick(now) {
    if (!el.isConnected) { if (io) io.disconnect(); return; }
    requestAnimationFrame(tick);
    const dt = lastT === null ? 0 : Math.max(0, Math.min((now - lastT) / 1000, 0.05));
    lastT = now;
    if (document.hidden) return;
    const cw = cvS.clientWidth, ch = cvS.clientHeight;
    if (cw < 20 || ch < 20) return;
    if (cw !== lastW || ch !== lastH) { lastW = cw; lastH = ch; drawAll(); }
    if (active && running && dt > 0) {
      stepTrack(ptsS, BAR_WS, dt);
      stepTrack(ptsL, BAR_WL, dt);
      elapsed += dt;
      drawAll();
    }
  }
  requestAnimationFrame(tick);
};

/* ---------- 2d widget: interactive 3D Surface Area : Volume Explorer (B2.16-2.17) ---------- */
C['sav-lab'] = el => {
  const deck = isDeck(el);
  el.classList.add('nonav');
  el.addEventListener('click', e => e.stopPropagation());
  el.style.cssText += `;display:flex;flex-direction:column;gap:${deck?12:10}px;width:100%;${deck?'height:100%;flex:1;':''}min-height:0;font-family:Barlow,Arial,sans-serif`;

  const SIZES = [1, 2, 3, 4, 5, 6, 8];
  const bSt = deck
    ? 'font:800 28px/1.05 Barlow,Arial,sans-serif;padding:8px 15px;border:3px solid #111;border-radius:10px;background:#fff;color:#111;cursor:pointer'
    : 'font:800 13.5px/1.1 Barlow,Arial,sans-serif;padding:6px 10px;border:2px solid #111;border-radius:7px;background:#fff;color:#111;cursor:pointer';
  const gridCols = deck ? '1.14fr 0.86fr' : 'repeat(auto-fit,minmax(270px,1fr))';

  el.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;gap:${deck?9:6}px;align-items:center;flex:none">
      ${SIZES.map(n => `<button type="button" class="sv-n" data-n="${n}" style="${bSt}">${n} cm</button>`).join('')}
      <button type="button" class="sv-cut" style="${bSt};margin-left:auto">✂ Cut into 1 cm</button>
    </div>
    <div style="display:grid;grid-template-columns:${gridCols};gap:${deck?24:14}px;flex:1;min-height:0;align-items:stretch">
      <div style="position:relative;border:${deck?3.5:2}px solid #111;border-radius:12px;overflow:hidden;background:#fff;min-height:${deck?0:280}px;display:flex">
        <canvas class="sv-cv" style="display:block;width:100%;height:100%;${deck?'':'aspect-ratio:560/400'};touch-action:none;cursor:grab"></canvas>
        <div class="sv-pieces" style="position:absolute;left:14px;top:12px;font:900 ${deck?28:15}px/1.1 Barlow,Arial,sans-serif;color:#111;background:rgba(255,255,255,0.92);padding:${deck?'4px 12px':'3px 8px'};border-radius:8px;border:${deck?2:1.5}px solid #cbd5e1;pointer-events:none"></div>
        <div class="sv-hint" style="position:absolute;left:14px;bottom:10px;font:700 ${deck?28:12}px/1 Barlow,Arial,sans-serif;color:#64748b;pointer-events:none">↻ Drag to rotate</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:${deck?16:10}px;justify-content:center;min-width:0;padding-right:${deck?8:5}px;padding-bottom:${deck?8:5}px">
        <div style="display:flex;flex-direction:column;gap:${deck?8:6}px;padding:${deck?'12px 16px':'9px 12px'};border-radius:12px;border:${deck?2:1.5}px solid #cbd5e1;background:#f8fafc">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <span class="sv-salbl" style="font:700 ${deck?28:13.5}px/1.1 Barlow,Arial,sans-serif;color:#64748b">Surface area</span>
            <span class="sv-samult" style="font:900 ${deck?28:12.5}px/1 Barlow,Arial,sans-serif;padding:3px 10px;border-radius:99px;background:#c62828;color:#fff;display:none"></span>
          </div>
          <div class="sv-saval" style="font:800 ${deck?32:18}px/1.15 Barlow,Arial,sans-serif;color:#880e4f"></div>
          <div style="height:1.5px;background:#e2e8f0;margin:${deck?'2px 0':'1px 0'}"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <span class="sv-vlbl" style="font:700 ${deck?28:13.5}px/1.1 Barlow,Arial,sans-serif;color:#64748b">Volume</span>
            <span class="sv-vsame" style="font:900 ${deck?28:12.5}px/1 Barlow,Arial,sans-serif;padding:3px 10px;border-radius:99px;background:#0369a1;color:#fff;display:none">same</span>
          </div>
          <div class="sv-vval" style="font:800 ${deck?32:18}px/1.15 Barlow,Arial,sans-serif;color:#0c4a6e"></div>
        </div>
        <div class="sv-hero" style="padding:${deck?'22px 24px 20px':'14px 16px'};border-radius:16px;border:${deck?4:3}px solid #111;background:linear-gradient(145deg,#0f5132 0%,#14532d 100%);color:#fff;box-shadow:${deck?'8px 8px 0 #111':'5px 5px 0 #111'}">
          <div class="sv-rlbl" style="font:900 ${deck?28:13.5}px/1.05 'Barlow Condensed',Barlow,Arial,sans-serif;letter-spacing:1.2px;text-transform:uppercase;color:#86efac">Surface area : volume ratio</div>
          <div class="sv-rval" style="display:flex;align-items:center;flex-wrap:wrap;gap:${deck?'14px':'9px'};margin-top:${deck?10:6}px"></div>
          <div style="height:${deck?18:11}px;background:#052e16;border:${deck?2.5:1.5}px solid #4ade80;border-radius:99px;overflow:hidden;margin-top:${deck?16:10}px">
            <div class="sv-rbar" style="height:100%;width:100%;background:linear-gradient(90deg,#4ade80,#facc15);border-radius:99px;transition:width .25s ease"></div>
          </div>
        </div>
      </div>
    </div>`;

  const cv = $('.sv-cv', el), ctx = cv.getContext('2d');
  const cutBtn = $('.sv-cut', el);
  const piecesEl = $('.sv-pieces', el), saVal = $('.sv-saval', el), saMult = $('.sv-samult', el);
  const vVal = $('.sv-vval', el), vSame = $('.sv-vsame', el);
  const rVal = $('.sv-rval', el), rBar = $('.sv-rbar', el);

  const initN = +(el.dataset.size || 2);
  let N = SIZES.includes(initN) ? initN : 2;
  let cut = false, cutT = 0;
  let yaw = 0.58, pitch = -0.42, active = true;

  function fmtNum(v) {
    if (Math.abs(v - Math.round(v)) < 1e-6) return String(Math.round(v));
    if (Math.abs(v * 10 - Math.round(v * 10)) < 1e-6) return v.toFixed(1);
    return v.toFixed(2);
  }

  function syncUI() {
    $$('.sv-n', el).forEach(b => {
      const on = +b.dataset.n === N;
      b.style.background = on ? '#ad1457' : '#fff';
      b.style.borderColor = on ? '#ad1457' : '#111';
      b.style.color = on ? '#fff' : '#111';
    });
    const canCut = N > 1;
    cutBtn.disabled = !canCut;
    cutBtn.style.opacity = canCut ? '1' : '0.38';
    cutBtn.style.cursor = canCut ? 'pointer' : 'default';
    cutBtn.textContent = cut ? '⊞ Rejoin' : '✂ Cut into 1 cm';
    cutBtn.style.background = cut ? '#c62828' : '#fff';
    cutBtn.style.borderColor = cut ? '#c62828' : '#111';
    cutBtn.style.color = cut ? '#fff' : '#111';

    const vol = N * N * N;
    const saWhole = 6 * N * N;
    const sa = cut ? vol * 6 : saWhole;
    const ratio = sa / vol;
    piecesEl.textContent = cut ? `${vol} × 1 cm cubes` : `1 × ${N} cm cube`;
    saVal.innerHTML = cut ? `${vol} × 6 = <b>${sa} cm²</b>` : `6 × ${N}² = <b>${sa} cm²</b>`;
    saMult.style.display = cut ? '' : 'none';
    saMult.textContent = `${N}× more!`;
    vVal.innerHTML = `${N}³ = <b>${vol} cm³</b>`;
    vSame.style.display = cut ? '' : 'none';
    vSame.textContent = 'same';
    const rTxt = fmtNum(ratio);
    rVal.innerHTML =
      `<span style="font:900 ${deck?64:36}px/1 Barlow,Arial,sans-serif;color:#fff;letter-spacing:-0.5px">${rTxt} : 1</span>` +
      `<span style="font:900 ${deck?32:17}px/1.1 Barlow,Arial,sans-serif;background:#facc15;color:#111;border:${deck?3:2}px solid #111;border-radius:999px;padding:${deck?'5px 16px':'3px 10px'}">or ${rTxt}</span>`;
    rBar.style.width = ((ratio / 6) * 100).toFixed(1) + '%';
  }

  // 6 unit-cube faces: normal, 4 local corners around unit cube [-0.5..0.5], outer check
  const FACES = [
    { n:[ 1, 0, 0], v:[[.5,-.5,-.5],[.5, .5,-.5],[.5, .5, .5],[.5,-.5, .5]], isOuter:(x,y,z,n)=>x===n-1 },
    { n:[-1, 0, 0], v:[[-.5,-.5, .5],[-.5, .5, .5],[-.5, .5,-.5],[-.5,-.5,-.5]], isOuter:(x,y,z,n)=>x===0 },
    { n:[ 0, 1, 0], v:[[-.5, .5,-.5],[-.5, .5, .5],[.5, .5, .5],[.5, .5,-.5]], isOuter:(x,y,z,n)=>y===n-1 },
    { n:[ 0,-1, 0], v:[[-.5,-.5, .5],[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5, .5]], isOuter:(x,y,z,n)=>y===0 },
    { n:[ 0, 0, 1], v:[[-.5,-.5, .5],[.5,-.5, .5],[.5, .5, .5],[-.5, .5, .5]], isOuter:(x,y,z,n)=>z===n-1 },
    { n:[ 0, 0,-1], v:[[.5,-.5,-.5],[-.5,-.5,-.5],[-.5, .5,-.5],[.5, .5,-.5]], isOuter:(x,y,z,n)=>z===0 }
  ];

  function draw3D(rw, rh) {
    // True relative scale across 1..8 cm cubes (unit size fixed so 1 cm is genuinely 1/8 of 8 cm)
    const minSide = Math.min(rw, rh);
    const scale = minSide * (deck ? 0.060 : 0.052);
    const maxGap = Math.min(0.48, 1.85 / Math.max(1, N - 1));
    const gap = cutT * maxGap;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);

    const rot = (x, y, z) => {
      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;
      const y2 = y * cp - z1 * sp;
      const z2 = y * sp + z1 * cp;
      return [x1, y2, z2];
    };

    const light = [0.35, -0.78, 0.52];
    const half = (N - 1) / 2;
    const quads = [];
    const midY = rh * 0.48;

    for (let ix = 0; ix < N; ix++) {
      for (let iy = 0; iy < N; iy++) {
        for (let iz = 0; iz < N; iz++) {
          const cx = (ix - half) * (1 + gap);
          const cy0 = (iy - half) * (1 + gap);
          const cz = (iz - half) * (1 + gap);

          for (let f = 0; f < 6; f++) {
            const F = FACES[f];
            const outer = F.isOuter(ix, iy, iz, N);
            if (!outer && cutT < 0.015) continue; // skip hidden interior faces when joined!
            const rn = rot(F.n[0], F.n[1], F.n[2]);
            if (rn[2] <= 0.01) continue; // back-face cull

            const pts = [];
            let zSum = 0;
            for (let k = 0; k < 4; k++) {
              const p = rot(cx + F.v[k][0], cy0 + F.v[k][1], cz + F.v[k][2]);
              zSum += p[2];
              const persp = 1 / (1 - p[2] * 0.024);
              pts.push([rw / 2 + p[0] * scale * persp, midY + p[1] * scale * persp]);
            }
            const ndl = Math.max(0, rn[0] * light[0] + rn[1] * light[1] + rn[2] * light[2]);
            const shade = 0.68 + ndl * 0.34;
            quads.push({ z: zSum * 0.25, pts, outer, shade });
          }
        }
      }
    }

    quads.sort((a, b) => a.z - b.z);
    const lw = N >= 6 ? Math.max(0.85, scale * 0.024) : Math.max(1.2, scale * 0.032);
    for (let i = 0; i < quads.length; i++) {
      const q = quads[i], s = q.shade;
      let fill, stroke;
      if (q.outer) {
        fill = `rgb(${Math.round(244 * s)},${Math.round(143 * s)},${Math.round(177 * s)})`;
        stroke = '#880e4f';
      } else {
        fill = `rgb(${Math.round(255 * s)},${Math.round(112 * s)},${Math.round(67 * s)})`;
        stroke = '#b71c1c';
      }
      ctx.beginPath();
      ctx.moveTo(q.pts[0][0], q.pts[0][1]);
      ctx.lineTo(q.pts[1][0], q.pts[1][1]);
      ctx.lineTo(q.pts[2][0], q.pts[2][1]);
      ctx.lineTo(q.pts[3][0], q.pts[3][1]);
      ctx.closePath();
      ctx.fillStyle = fill; ctx.fill();
      ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke();
    }

    // Legend pill when cut so outer vs newly exposed inner faces are crystal clear
    if (cutT > 0.15) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, cutT * 1.4);
      const fs = deck ? 26 : Math.max(12, Math.round(minSide * 0.036));
      ctx.font = `800 ${fs}px Barlow,Arial,sans-serif`; ctx.textAlign = 'right';
      ctx.fillStyle = '#c62828';
      ctx.fillText('■ Exposed inner faces', rw - 14, rh - 12);
      ctx.restore();
    }
  }

  function draw() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rw = cv.clientWidth > 20 ? cv.clientWidth : 560;
    const rh = cv.clientHeight > 20 ? cv.clientHeight : 400;
    const tw = Math.round(rw * dpr), th = Math.round(rh * dpr);
    if (cv.width !== tw || cv.height !== th) { cv.width = tw; cv.height = th; }
    ctx.save(); ctx.scale(dpr, dpr);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, rw, rh);
    draw3D(rw, rh);
    ctx.restore();
  }

  // Smooth 3D pointer-drag orbit
  let dragging = false, lx = 0, ly = 0;
  cv.addEventListener('pointerdown', e => {
    dragging = true; lx = e.clientX; ly = e.clientY;
    cv.setPointerCapture(e.pointerId);
    cv.style.cursor = 'grabbing';
  });
  cv.addEventListener('pointermove', e => {
    if (!dragging) return;
    yaw -= (e.clientX - lx) * 0.011;
    pitch = Math.max(-1.15, Math.min(1.15, pitch - (e.clientY - ly) * 0.011));
    lx = e.clientX; ly = e.clientY;
    draw();
  });
  const endDrag = () => { dragging = false; cv.style.cursor = 'grab'; };
  cv.addEventListener('pointerup', endDrag);
  cv.addEventListener('pointercancel', endDrag);

  $$('.sv-n', el).forEach(b => b.onclick = () => { N = +b.dataset.n; cut = false; cutT = 0; syncUI(); draw(); });
  cutBtn.onclick = () => { if (N <= 1) return; cut = !cut; syncUI(); };

  let io = null;
  if (window.IntersectionObserver) {
    io = new IntersectionObserver(es => { active = es[0].isIntersecting; if (active) draw(); }, { threshold: 0.05 });
    io.observe(el);
  }

  syncUI();
  draw();

  let lastT = performance.now(), lastW = 0, lastH = 0;
  (function tick(now) {
    if (!el.isConnected) { if (io) io.disconnect(); return; }
    requestAnimationFrame(tick);
    const dt = Math.min((now - lastT) / 1000, 0.05); lastT = now;
    if (document.hidden) return;
    const cw = cv.clientWidth, ch = cv.clientHeight;
    if (cw < 20 || ch < 20) return;
    let dirty = false;
    if (cw !== lastW || ch !== lastH) { lastW = cw; lastH = ch; dirty = true; }
    const target = cut ? 1 : 0;
    if (Math.abs(cutT - target) > 0.002) {
      cutT += (target - cutT) * Math.min(1, dt * 8.5);
      if (Math.abs(cutT - target) <= 0.004) cutT = target;
      dirty = true;
    }
    if (dirty && active) draw();
  })(performance.now());
};
})();
