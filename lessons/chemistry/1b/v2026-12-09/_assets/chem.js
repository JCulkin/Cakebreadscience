/* Cakebread Science lessons: chemistry components
   dc-explorer, dc-mol, dc-facts, dc-deck   covalent dot-and-cross (1g)
   ionic, ionic-explorer                    ionic dot-and-cross (1f)
   formula-builder                          ionic formulae (1f)
   nacl-lattice, ion-conduction             giant ionic lattice, conductivity (1f)
   particles, diffusion-tube, dilution, heating-curve   states of matter (1a)
   bp-chart                                 alkane boiling points (1g)
*/
(function(){
const L = window.Lesson = window.Lesson || {}; L.comps = L.comps || {};
const C = L.comps;
const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
const isDeck = el => !!el.closest('#stage');

/* ====================== covalent dot-and-cross ====================== */
const VAL = {H:1,C:4,N:5,O:6,F:7,Cl:7,Br:7};
const R = {H:40,C:56,N:56,O:56,F:54,Cl:58,Br:60};
const radOf = (key, sym) => (key==='CO2' && sym==='C') ? 64 : R[sym];
const ovOf = (a, b, n) => n===3 ? 52 : n===2 ? 40 : (a==='H'||b==='H') ? 28 : 24;
const SPEC = {
 H2:{name:'Hydrogen',f:'H<sub>2</sub>',atoms:[['H','x','#4aa3ff'],['H','o','#4aa3ff']],tree:[[0,1,1,0]]},
 Cl2:{name:'Chlorine',f:'Cl<sub>2</sub>',atoms:[['Cl','x','#c03cc0'],['Cl','o','#c03cc0']],tree:[[0,1,1,0]]},
 HCl:{name:'Hydrogen chloride',f:'HCl',atoms:[['Cl','x','#8a9a9a'],['H','o','#4aa3ff']],tree:[[0,1,1,0]]},
 O2:{name:'Oxygen',f:'O<sub>2</sub>',atoms:[['O','x','#e04848'],['O','o','#e04848']],tree:[[0,1,2,0]]},
 N2:{name:'Nitrogen',f:'N<sub>2</sub>',atoms:[['N','x','#f0901c'],['N','o','#f0901c']],tree:[[0,1,3,0]]},
 H2O:{name:'Water',f:'H<sub>2</sub>O',atoms:[['O','x','#e04848'],['H','o','#4aa3ff'],['H','o','#4aa3ff']],tree:[[0,1,1,-135],[0,2,1,-45]]},
 NH3:{name:'Ammonia',f:'NH<sub>3</sub>',atoms:[['N','x','#f0901c'],['H','o','#4aa3ff'],['H','o','#4aa3ff'],['H','o','#4aa3ff']],tree:[[0,1,1,180],[0,2,1,0],[0,3,1,-90]]},
 CO2:{name:'Carbon dioxide',f:'CO<sub>2</sub>',atoms:[['C','x','#666'],['O','o','#e04848'],['O','o','#e04848']],tree:[[0,1,2,180],[0,2,2,0]]},
 CH4:{name:'Methane',f:'CH<sub>4</sub>',atoms:[['C','x','#666'],['H','o','#4aa3ff'],['H','o','#4aa3ff'],['H','o','#4aa3ff'],['H','o','#4aa3ff']],tree:[[0,1,1,180],[0,2,1,0],[0,3,1,-90],[0,4,1,90]]},
 C2H6:{name:'Ethane',f:'C<sub>2</sub>H<sub>6</sub>',atoms:[['C','x','#666'],['C','o','#666'],['H','o','#4aa3ff'],['H','o','#4aa3ff'],['H','o','#4aa3ff'],['H','x','#4aa3ff'],['H','x','#4aa3ff'],['H','x','#4aa3ff']],tree:[[0,1,1,0],[0,2,1,180],[0,3,1,-90],[0,4,1,90],[1,5,1,0],[1,6,1,-90],[1,7,1,90]]},
 C2H4:{name:'Ethene',f:'C<sub>2</sub>H<sub>4</sub>',atoms:[['C','x','#666'],['C','o','#666'],['H','o','#4aa3ff'],['H','o','#4aa3ff'],['H','x','#4aa3ff'],['H','x','#4aa3ff']],tree:[[0,1,2,0],[0,2,1,-125],[0,3,1,125],[1,4,1,-55],[1,5,1,55]]},
 CH3Cl:{name:'Chloromethane',f:'CH<sub>3</sub>Cl',atoms:[['C','x','#666'],['H','o','#4aa3ff'],['H','o','#4aa3ff'],['H','o','#4aa3ff'],['Cl','o','#8a9a9a']],tree:[[0,1,1,180],[0,2,1,0],[0,3,1,-90],[0,4,1,90]]},
};
const MOL = {};
for(const [k,m] of Object.entries(SPEC)){
  const pos=[[0,0]];
  m.tree.forEach(([p,c,n,ang])=>{const d=radOf(k,m.atoms[p][0])+radOf(k,m.atoms[c][0])-ovOf(m.atoms[p][0],m.atoms[c][0],n),t=ang*Math.PI/180;pos[c]=[pos[p][0]+d*Math.cos(t),pos[p][1]+d*Math.sin(t)];});
  MOL[k]={name:m.name,f:m.f,atoms:m.atoms.map((a,i)=>[a[0],pos[i][0],pos[i][1],a[1],a[2]]),bonds:m.tree.map(([p,c,n])=>[p,c,n])};
}
L.MOL = MOL;
function eMark(x,y,m,c,lw){
  lw=lw||1;
  if(m==='x'){const s=4.4;return `<g class="el" stroke="${c}" stroke-width="${2.6*Math.min(lw,1.25)}" stroke-linecap="round"><line x1="${x-s}" y1="${y-s}" x2="${x+s}" y2="${y+s}"/><line x1="${x-s}" y1="${y+s}" x2="${x+s}" y2="${y-s}"/></g>`;}
  return `<circle class="el" cx="${x}" cy="${y}" r="4.5" fill="${c}"/>`;
}
const sep=(p,q)=>Math.abs(Math.atan2(Math.sin(p-q),Math.cos(p-q)));
function bestAngles(used,n){
  const Cn=[...Array(8)].map((_,k)=>k*Math.PI/4); let best=[],bs=-1;
  const rec=(st,ch)=>{ if(ch.length===n){const all=[...used,...ch];let m=9;for(let x=0;x<all.length;x++)for(let y=x+1;y<all.length;y++)m=Math.min(m,sep(all[x],all[y]));if(m>bs+1e-9){bs=m;best=[...ch];}return;}
    for(let k=st;k<Cn.length;k++){ch.push(Cn[k]);rec(k+1,ch);ch.pop();} };
  rec(0,[]); return best;
}
function molSVG(key,lw){
  lw=lw||1; const M=MOL[key],A=M.atoms; let shells='',cores='',els='';
  const angs=A.map(()=>[]), maxOrd=A.map(()=>1);
  M.bonds.forEach(([i,j,n])=>{
    const a=A[i],b=A[j],dx=b[1]-a[1],dy=b[2]-a[2],d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d;
    const ra=radOf(key,a[0]),rb=radOf(key,b[0]),t=(d-rb+ra)/2;
    const mx=a[1]+ux*t,my=a[2]+uy*t,px=-uy,py=ux,gap=n===3?11.5:13,total=2*n;
    for(let k=0;k<total;k++){const off=(k-(total-1)/2)*gap,own=k%2===0?a:b;els+=eMark(mx+px*off,my+py*off,own[3],'#111',lw);}
    angs[i].push(Math.atan2(dy,dx)); angs[j].push(Math.atan2(-dy,-dx));
    maxOrd[i]=Math.max(maxOrd[i],n); maxOrd[j]=Math.max(maxOrd[j],n);
  });
  const lpc=lonePairs(M);
  A.forEach((a,i)=>{ if(lpc[i]<=0) return; bestAngles(angs[i],lpc[i]).forEach(t=>{
      const r=radOf(key,a[0]),cx=a[1]+Math.cos(t)*r,cy=a[2]+Math.sin(t)*r,px=-Math.sin(t),py=Math.cos(t);
      els+=eMark(cx+px*6.5,cy+py*6.5,a[3],'#111',lw)+eMark(cx-px*6.5,cy-py*6.5,a[3],'#111',lw); }); });
  A.forEach((a,i)=>{
    const r=radOf(key,a[0]);
    shells+=`<circle cx="${a[1]}" cy="${a[2]}" r="${r}" fill="none" stroke="#111" stroke-width="${1.6*lw}"/>`;
    const out = angs[i].length===1 ? (a[0]==='H' ? -8 : -8 - 7*(maxOrd[i]-1)) : 0, t0 = angs[i][0]||0;
    const nx = a[1] + Math.cos(t0)*out, ny = a[2] + Math.sin(t0)*out;
    cores+=`<circle cx="${nx}" cy="${ny}" r="${a[0]==='H'?12:17}" fill="${a[4]}"/><text x="${nx}" y="${ny+5.5}" text-anchor="middle" font-size="${a[0].length>1?14:17}" font-weight="700" fill="#fff" font-family="Barlow,Arial,sans-serif">${a[0]}</text>`;
  });
  const xs=A.map(a=>a[1]),ys=A.map(a=>a[2]),pad=74;
  const vb=[Math.min(...xs)-pad,Math.min(...ys)-pad,Math.max(...xs)-Math.min(...xs)+2*pad,Math.max(...ys)-Math.min(...ys)+2*pad];
  return `<svg viewBox="${vb.map(v=>v.toFixed(1)).join(' ')}" role="img" aria-label="Dot-and-cross diagram of ${M.name}">${shells}${cores}${els}</svg>`;
}
function lonePairs(M){return M.atoms.map((a,i)=>{const used=M.bonds.reduce((s,[p,q,n])=>s+((p===i||q===i)?n:0),0);return (VAL[a[0]]-used)/2;});}
function molFacts(key){
  const M=MOL[key],A=M.atoms,lpc=lonePairs(M);
  const pairs=M.bonds.reduce((s,b)=>s+b[2],0), lp=lpc.reduce((s,n)=>s+n,0);
  const types=[...new Set(M.bonds.map(b=>['','single','double','triple'][b[2]]))].join(' + ');
  const lines=[...new Set(A.map(a=>a[0]))].map(s=>{const i=A.findIndex(a=>a[0]===s);const share=M.bonds.reduce((t,[p,q,n])=>t+((p===i||q===i)?n:0),0);return `<b>${s}</b> has ${VAL[s]} outer electron${VAL[s]>1?'s':''}, shares ${share} pair${share>1?'s':''}, so ends with ${s==='H'?2:8}.`}).join('<br>');
  return {pairs,lp,types,lines,M};
}
L.molSVG=molSVG; L.molFacts=molFacts;
C['dc-mol'] = el => { el.innerHTML = molSVG(el.dataset.k, isDeck(el)?2.4:1); };
C['dc-facts'] = el => { const f=molFacts(el.dataset.k); el.innerHTML = `<b>${f.pairs}</b> shared pair${f.pairs>1?'s':''}<br>${f.types} bond${f.M.bonds.length>1?'s':''}<br><b>${f.lp}</b> lone pair${f.lp==1?'':'s'}`; };
C['dc-explorer'] = el => {
  const keys=(el.dataset.mols||Object.keys(MOL).join(',')).split(','); let hide=false, cur=keys[0];
  el.classList.add('tool');
  el.innerHTML=`<div class="bar">${keys.map(k=>`<button class="btn" data-k="${k}">${MOL[k].f}</button>`).join('')}</div><div class="body"><div class="pic"></div><div class="info"></div></div>`;
  const draw=()=>{ $$('.bar .btn',el).forEach(b=>b.classList.toggle('on',b.dataset.k===cur));
    const pic=$('.pic',el); pic.innerHTML=molSVG(cur); pic.classList.toggle('hidden-e',hide);
    const f=molFacts(cur);
    $('.info',el).innerHTML=`<h4>${f.M.name}<small>${f.M.f}</small></h4><dl class="facts"><dt>Shared pairs</dt><dd>${f.pairs}</dd><dt>Bond type</dt><dd>${f.types} covalent</dd><dt>Lone pairs</dt><dd>${f.lp}</dd></dl><div class="why">${f.lines}</div><div style="margin-top:10px"><button class="btn tog">${hide?'Show electrons':'Hide electrons (draw it yourself first)'}</button></div>`;
    $('.tog',el).onclick=()=>{hide=!hide;draw();}; };
  $$('.bar .btn',el).forEach(b=>b.onclick=()=>{cur=b.dataset.k;draw();}); draw();
};
C['dc-deck'] = el => {   // explorer for projector slides
  const keys=(el.dataset.mols||Object.keys(MOL).join(',')).split(',');
  el.style.cssText+='display:flex;flex-direction:column;flex:1;min-height:0';
  el.innerHTML=`<div class="btns">${keys.map((k,i)=>`<button data-k="${k}" class="${i?'':'on'}">${MOL[k].f}</button>`).join('')}</div><div class="fig" style="flex:1">${molSVG(keys[0],2.4)}</div>`;
  $$('button',el).forEach(b=>b.onclick=()=>{$$('button',el).forEach(x=>x.classList.toggle('on',x===b));$('.fig',el).innerHTML=molSVG(b.dataset.k,2.4);});
};

/* ====================== ionic dot-and-cross ====================== */
const EL = { Li:{g:1,c:'#b04dd8',n:'lithium'}, Na:{g:1,c:'#b04dd8',n:'sodium'}, K:{g:1,c:'#b04dd8',n:'potassium'},
  Mg:{g:2,c:'#3b8f5a',n:'magnesium'}, Ca:{g:2,c:'#3b8f5a',n:'calcium'}, Al:{g:3,c:'#7a7a7a',n:'aluminium'},
  N:{g:5,c:'#f0901c',n:'nitrogen',ion:'nitride'}, O:{g:6,c:'#e04848',n:'oxygen',ion:'oxide'}, S:{g:6,c:'#c9a000',n:'sulfur',ion:'sulfide'},
  F:{g:7,c:'#2a9d8f',n:'fluorine',ion:'fluoride'}, Cl:{g:7,c:'#2a9d8f',n:'chlorine',ion:'chloride'}, Br:{g:7,c:'#a0522d',n:'bromine',ion:'bromide'} };
const IONIC = {
  NaCl:{f:'NaCl',name:'Sodium chloride',atoms:[['Na',0,0],['Cl',1,0]]},
  NaF:{f:'NaF',name:'Sodium fluoride',atoms:[['Na',0,0],['F',1,0]]},
  LiF:{f:'LiF',name:'Lithium fluoride',atoms:[['Li',0,0],['F',1,0]]},
  KBr:{f:'KBr',name:'Potassium bromide',atoms:[['K',0,0],['Br',1,0]]},
  MgO:{f:'MgO',name:'Magnesium oxide',atoms:[['Mg',0,0],['O',1,0]]},
  CaS:{f:'CaS',name:'Calcium sulfide',atoms:[['Ca',0,0],['S',1,0]]},
  CaCl2:{f:'CaCl<sub>2</sub>',name:'Calcium chloride',atoms:[['Cl',-1,0],['Ca',0,0],['Cl',1,0]]},
  CaF2:{f:'CaF<sub>2</sub>',name:'Calcium fluoride',atoms:[['F',-1,0],['Ca',0,0],['F',1,0]]},
  MgCl2:{f:'MgCl<sub>2</sub>',name:'Magnesium chloride',atoms:[['Cl',-1,0],['Mg',0,0],['Cl',1,0]]},
  Li2O:{f:'Li<sub>2</sub>O',name:'Lithium oxide',atoms:[['Li',-1,0],['O',0,0],['Li',1,0]]},
  Na2O:{f:'Na<sub>2</sub>O',name:'Sodium oxide',atoms:[['Na',-1,0],['O',0,0],['Na',1,0]]},
  Li3N:{f:'Li<sub>3</sub>N',name:'Lithium nitride',atoms:[['Li',-1,0],['N',0,0],['Li',1,0],['Li',0,-1]]},
  AlF3:{f:'AlF<sub>3</sub>',name:'Aluminium fluoride',atoms:[['F',-1,0],['Al',0,0],['F',1,0],['F',0,1]]},
};
L.IONIC = IONIC;
const SLOT = [-90,0,90,180].flatMap(a=>[a-10,a+10]).map(a=>a*Math.PI/180); // 8 slots: pairs at N,E,S,W
const ORDER = [0,2,4,6,1,3,5,7]; // singles first, then pair up
function ionicPlan(key){
  const cpd=IONIC[key], SP=150, Rs=50;
  const atoms=cpd.atoms.map(([s,x,y])=>({s, x:x*SP, y:y*SP, metal:EL[s].g<=3, g:EL[s].g}));
  atoms.forEach(a=>{ a.need = a.metal ? 0 : 8-a.g; a.give = a.metal ? a.g : 0; });
  const transfers=[];
  atoms.filter(a=>a.metal).forEach(m=>{ for(let k=0;k<m.give;k++){
    const t=atoms.filter(a=>!a.metal&&a.need>0).sort((p,q)=>Math.hypot(p.x-m.x,p.y-m.y)-Math.hypot(q.x-m.x,q.y-m.y))[0];
    t.need--; transfers.push({from:m,to:t}); } });
  // place slots
  atoms.forEach(a=>{ a.slots=new Array(8).fill(null); });
  transfers.forEach(tr=>{
    const m=tr.from, t=tr.to;
    const dirM=Math.atan2(t.y-m.y,t.x-m.x), dirT=Math.atan2(m.y-t.y,m.x-t.x);
    const pick=(a,dir)=>{ let best=-1,bd=9; for(let i=0;i<8;i++){ if(a.slots[i]) continue; const d=sep(SLOT[i],dir); if(d<bd-1e-6){bd=d;best=i;} } return best; };
    tr.fs=pick(m,dirM); m.slots[tr.fs]='give';
    tr.ts=pick(t,dirT); t.slots[tr.ts]='gain';
  });
  atoms.filter(a=>!a.metal).forEach(a=>{ let n=a.g; for(const i of ORDER){ if(n<=0) break; if(!a.slots[i]){ a.slots[i]='own'; n--; } } });
  return {cpd, atoms, transfers, Rs};
}
function ionicSVG(key, view, opt){
  opt=opt||{}; const lw=opt.lw||1; const {cpd,atoms,transfers,Rs}=ionicPlan(key);
  const pos=(a,i)=>[a.x+Math.cos(SLOT[i])*Rs, a.y+Math.sin(SLOT[i])*Rs];
  let s='';
  const xMark=(x,y)=>eMark(x,y,'x','#111',lw), oMark=(x,y)=>eMark(x,y,'o','#111',lw);
  const charge=a=>{ const q=a.metal?a.g:8-a.g; return (q>1?q:'')+(a.metal?'+':'−'); };
  atoms.forEach(a=>{
    const col=EL[a.s].c;
    if(view==='before'){
      s+=`<circle cx="${a.x}" cy="${a.y}" r="${Rs}" fill="none" stroke="#111" stroke-width="${1.6*lw}"/>`;
      s+=`<circle cx="${a.x}" cy="${a.y}" r="17" fill="${col}"/><text x="${a.x}" y="${a.y+5.5}" text-anchor="middle" font-size="${a.s.length>1?14:17}" font-weight="700" fill="#fff" font-family="Barlow,Arial,sans-serif">${a.s}</text>`;
      a.slots.forEach((t,i)=>{ if(!t||t==='gain') return; const [x,y]=pos(a,i); s+= a.metal?xMark(x,y):oMark(x,y); });
    } else {
      const r = a.metal ? 24 : Rs, br = r+12;
      if(!a.metal) s+=`<circle cx="${a.x}" cy="${a.y}" r="${Rs}" fill="none" stroke="#111" stroke-width="${1.6*lw}"/>`;
      s+=`<circle cx="${a.x}" cy="${a.y}" r="17" fill="${col}"/><text x="${a.x}" y="${a.y+5.5}" text-anchor="middle" font-size="${a.s.length>1?14:17}" font-weight="700" fill="#fff" font-family="Barlow,Arial,sans-serif">${a.s}</text>`;
      if(!a.metal) a.slots.forEach((t,i)=>{ const [x,y]=pos(a,i); s+= t==='gain'?xMark(x,y):oMark(x,y); });
      const L0=a.x-br, R0=a.x+br, T=a.y-br, B=a.y+br, k=8;
      s+=`<path d="M${L0+k} ${T}H${L0}V${B}H${L0+k}M${R0-k} ${T}H${R0}V${B}H${R0-k}" fill="none" stroke="#111" stroke-width="${2.2*lw}"/>`;
      s+=`<text x="${R0+4}" y="${T+4}" font-size="${a.metal?20:22}" font-weight="700" font-family="Barlow,Arial,sans-serif" fill="#111">${charge(a)}</text>`;
    }
  });
  if(view==='before'){
    let ar='';
    transfers.forEach(tr=>{ const [x1,y1]=pos(tr.from,tr.fs), [x2,y2]=pos(tr.to,tr.ts);
      const mx=(x1+x2)/2, my=(y1+y2)/2, dx=x2-x1, dy=y2-y1, d=Math.hypot(dx,dy)||1, off=Math.min(40,d*0.35);
      const cx=mx-dy/d*off, cy=my+dx/d*off;
      ar+=`<path d="M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}" fill="none" stroke="var(--acc,#8c0013)" stroke-width="${2.4*lw}" marker-end="url(#ah-${opt.uid})"/>`;
      ar+=`<g opacity=".55">${xMark(x2,y2)}</g>`; });
    s+=`<g class="arrows"${opt.arrowStep?` data-s="${opt.arrowStep}"`:''}>${ar}</g>`;
  }
  const xs=atoms.map(a=>a.x), ys=atoms.map(a=>a.y), pad=Rs+42;
  const vb=[Math.min(...xs)-pad, Math.min(...ys)-pad, Math.max(...xs)-Math.min(...xs)+2*pad+16, Math.max(...ys)-Math.min(...ys)+2*pad];
  return `<svg viewBox="${vb.join(' ')}" role="img" aria-label="${cpd.name} ${view==='before'?'atoms before electron transfer':'ions after electron transfer'}"><defs><marker id="ah-${opt.uid}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--acc,#8c0013)"/></marker></defs>${s}</svg>`;
}
let uidN=0;
function ionicFacts(key){
  const {cpd,atoms}=ionicPlan(key); const m=atoms.find(a=>a.metal), n=atoms.find(a=>!a.metal);
  const nm=atoms.filter(a=>a.metal).length, nn=atoms.filter(a=>!a.metal).length;
  const q=k=>(k>1?k:'');
  return {cpd, lines:`<b>${EL[m.s].n[0].toUpperCase()+EL[m.s].n.slice(1)}</b> (Group ${m.g}) loses ${m.g} electron${m.g>1?'s':''} → ${m.s}<sup>${q(m.g)}+</sup><br><b>${EL[n.s].n[0].toUpperCase()+EL[n.s].n.slice(1)}</b> (Group ${n.g}) gains ${8-n.g} electron${8-n.g>1?'s':''} → ${n.s}<sup>${q(8-n.g)}−</sup><br>${nm} ${m.s}<sup>${q(m.g)}+</sup> : ${nn} ${n.s}<sup>${q(8-n.g)}−</sup> balances the charges (${nm*m.g}+ and ${nn*(8-n.g)}−).`};
}
L.ionicSVG=ionicSVG;
C['ionic'] = el => { const deck=isDeck(el); el.innerHTML = ionicSVG(el.dataset.k, el.dataset.view||'after', {lw:deck?2:1, uid:'i'+(uidN++), arrowStep:el.dataset.arrowStep}); };
C['ionic-explorer'] = el => {
  const keys=(el.dataset.cpds||Object.keys(IONIC).join(',')).split(','); let cur=keys[0], view='before';
  el.classList.add('tool');
  el.innerHTML=`<div class="bar">${keys.map(k=>`<button class="btn" data-k="${k}">${IONIC[k].f}</button>`).join('')}</div><div class="body"><div class="pic"></div><div class="info"></div></div>`;
  const draw=()=>{ $$('.bar .btn',el).forEach(b=>b.classList.toggle('on',b.dataset.k===cur));
    $('.pic',el).innerHTML=ionicSVG(cur,view,{uid:'e'+(uidN++)}); const f=ionicFacts(cur);
    $('.info',el).innerHTML=`<h4>${f.cpd.name}<small>${f.cpd.f}</small></h4><div style="display:flex;gap:6px;margin:10px 0"><button class="btn v1 ${view==='before'?'on':''}">1 · Atoms</button><button class="btn v2 ${view==='after'?'on':''}">2 · Ions</button></div><div class="why">${f.lines}</div><p style="font-size:14px;color:#555;margin-top:8px">${view==='before'?'Arrows show electrons moving from the metal to the non-metal.':'Crosses (×) show electrons that came from the metal. Outer shells only.'}</p>`;
    $('.v1',el).onclick=()=>{view='before';draw();}; $('.v2',el).onclick=()=>{view='after';draw();}; };
  $$('.bar .btn',el).forEach(b=>b.onclick=()=>{cur=b.dataset.k;view='before';draw();}); draw();
};

/* ====================== ionic formula builder ====================== */
const CAT = [['Na','+',1,'sodium'],['K','+',1,'potassium'],['Li','+',1,'lithium'],['H','+',1,'hydrogen'],['NH4','+',1,'ammonium',1],['Ag','+',1,'silver'],
  ['Mg','2+',2,'magnesium'],['Ca','2+',2,'calcium'],['Ba','2+',2,'barium'],['Cu','2+',2,'copper(II)'],['Fe','2+',2,'iron(II)'],['Zn','2+',2,'zinc'],['Pb','2+',2,'lead(II)'],
  ['Fe','3+',3,'iron(III)'],['Al','3+',3,'aluminium']];
const AN = [['Cl','−',1,'chloride'],['Br','−',1,'bromide'],['I','−',1,'iodide'],['F','−',1,'fluoride'],['OH','−',1,'hydroxide',1],['NO3','−',1,'nitrate',1],
  ['O','2−',2,'oxide'],['S','2−',2,'sulfide'],['SO4','2−',2,'sulfate',1],['CO3','2−',2,'carbonate',1],['N','3−',3,'nitride']];
const subs = s => s.replace(/(\d+)/g,'<sub>$1</sub>');
const ionHTML = i => `${subs(i[0])}<sup>${i[1]}</sup>`;
function formula(c,a){ const g=(x,y)=>y?g(y,x%y):x, l=c[2]*a[2]/g(c[2],a[2]), nc=l/c[2], na=l/a[2];
  const part=(i,n)=> n===1 ? subs(i[0]) : (i[4] ? `(${subs(i[0])})<sub>${n}</sub>` : subs(i[0])+`<sub>${n}</sub>`);
  return {html:part(c,nc)+part(a,na), nc, na, l, name:`${c[3]} ${a[3]}`}; }
function wrongFormulas(c,a,right){
  const out=new Set(); const p=(i,n)=> n===1?subs(i[0]):(i[4]?`(${subs(i[0])})<sub>${n}</sub>`:subs(i[0])+`<sub>${n}</sub>`), pnb=(i,n)=> n===1?subs(i[0]):subs(i[0])+`<sub>${n}</sub>`;
  out.add(p(c,1)+p(a,1)); out.add(p(c,a[2])+p(a,c[2])); out.add(p(c,right.na)+p(a,right.nc)); out.add(pnb(c,right.nc)+pnb(a,right.na)); out.add(p(c,c[2])+p(a,a[2]));
  out.delete(right.html); return [...out];
}
C['formula-builder'] = el => {
  el.classList.add('tool'); let ci=6, ai=0, mode='build';
  el.innerHTML=`<div class="bar"><span class="lbl">Positive ion</span>${CAT.map((c,i)=>`<button class="btn c" data-i="${i}">${ionHTML(c)}</button>`).join('')}</div>
   <div class="bar"><span class="lbl">Negative ion</span>${AN.map((a,i)=>`<button class="btn a" data-i="${i}">${ionHTML(a)}</button>`).join('')}</div>
   <div style="padding:16px" class="fbout"></div>
   <div class="bar" style="border-top:2px solid var(--ink);border-bottom:0"><button class="btn quiz">Test me: pick the right formula</button></div>`;
  const out=$('.fbout',el);
  const tile=(t,ch,n,cls)=>`<span style="display:inline-block;border:2px solid #111;padding:4px 8px;margin:3px;background:${cls==='c'?'#ffe1e4':'#dceefe'};font-weight:700">${t}<span style="margin-left:6px;letter-spacing:2px;color:${cls==='c'?'#c8001e':'#0b4f8a'}">${ch.repeat(n)}</span></span>`;
  const draw=()=>{
    $$('.btn.c',el).forEach(b=>b.classList.toggle('on',+b.dataset.i===ci)); $$('.btn.a',el).forEach(b=>b.classList.toggle('on',+b.dataset.i===ai));
    const c=CAT[ci], a=AN[ai], f=formula(c,a);
    out.innerHTML=`<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center"><div style="font:900 52px 'Barlow Condensed',Arial Narrow,sans-serif">${f.html}</div><div style="font-size:18px">${f.name}</div></div>
     <div style="margin-top:10px">${Array(f.nc).fill(tile(ionHTML(c),'+',c[2],'c')).join('')}</div>
     <div>${Array(f.na).fill(tile(ionHTML(a),'−',a[2],'a')).join('')}</div>
     <div class="why" style="margin-top:10px">${f.nc} × ${c[2]}+ = <b>${f.l}+</b> and ${f.na} × ${a[2]}− = <b>${f.l}−</b>. The charges cancel, so the compound is neutral.${(c[4]&&f.nc>1)||(a[4]&&f.na>1)?' Brackets are needed because there is more than one of a polyatomic ion.':''}</div>`;
  };
  const quiz=()=>{
    ci=Math.floor(Math.random()*CAT.length); ai=Math.floor(Math.random()*AN.length); const c=CAT[ci], a=AN[ai], f=formula(c,a);
    if(c[0]==='H'&&a[0]==='OH'){ return quiz(); }
    const opts=[f.html,...wrongFormulas(c,a,f).sort(()=>Math.random()-.5).slice(0,3)].sort(()=>Math.random()-.5);
    $$('.btn.c,.btn.a',el).forEach(b=>b.classList.remove('on'));
    out.innerHTML=`<div style="font-size:20px;font-weight:700">What is the formula of <span style="color:var(--acc)">${f.name}</span>?</div><div style="font-size:16px;color:#555">Ions: ${ionHTML(c)} and ${ionHTML(a)}</div>
      <div class="qopts" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">${opts.map(o=>`<button class="btn" style="font-size:24px;padding:6px 16px">${o}</button>`).join('')}</div><div class="fb" style="margin-top:8px;font-weight:600"></div>`;
    $$('.qopts .btn',out).forEach(b=>b.onclick=()=>{ const ok=b.innerHTML===f.html; b.style.background=ok?'#e3f4e8':'#fde8eb'; b.style.borderColor=ok?'#005e22':'#c8001e';
      $('.fb',out).innerHTML=ok?'Correct! <button class="btn nx">Next</button>':`Not quite. ${f.html} is right: ${f.nc} × ${c[2]}+ balances ${f.na} × ${a[2]}−. <button class="btn nx">Next</button>`; $('.nx',out).onclick=quiz; });
  };
  $$('.btn.c',el).forEach(b=>b.onclick=()=>{ci=+b.dataset.i;draw();}); $$('.btn.a',el).forEach(b=>b.onclick=()=>{ai=+b.dataset.i;draw();});
  $('.quiz',el).onclick=quiz; draw();
};

/* ====================== giant ionic lattice (interactive 3D rotatable) ====================== */
C['nacl-lattice'] = el => {
  const n=+(el.dataset.n||3), s=118, half=(n-1)/2, uid='lat'+(uidN++), deck=isDeck(el);
  let yaw=37*Math.PI/180, pitch=22*Math.PI/180, spinning=false, dragging=false, lx=0, ly=0;
  el.classList.add('nonav');
  el.style.cssText+='display:flex;flex-direction:column;align-items:center;gap:'+(deck?'10px':'6px')+';width:100%';
  const bStyle=deck
    ?'font:700 28px/1.1 Barlow,Arial,sans-serif;padding:8px 16px;border:3.5px solid #111;border-radius:10px;background:#fff;color:#111;cursor:pointer'
    :'font:700 13.5px/1.15 Barlow,Arial,sans-serif;padding:4px 10px;border:2px solid #111;border-radius:7px;background:#fff;color:#111;cursor:pointer';
  el.innerHTML=`<div class="lat-stage" style="width:100%;cursor:grab;touch-action:none;user-select:none"></div>`
    +`<div class="lat-bar" style="display:flex;flex-wrap:wrap;gap:${deck?10:6}px;align-items:center;justify-content:center">`
    +`<span style="font:700 ${deck?28:13}px 'Barlow',Arial,sans-serif;color:#555;margin-right:4px">${deck?'↔ Drag':'↔ Drag to rotate'}</span>`
    +`<button type="button" class="lat-b" data-v="3d" style="${bStyle}">3D view</button>`
    +`<button type="button" class="lat-b" data-v="front" style="${bStyle}">Front face</button>`
    +`<button type="button" class="lat-b lat-spin" data-v="spin" style="${bStyle}">↻ Spin</button>`
    +`</div>`;
  const stage=$('.lat-stage',el), spinBtn=$('.lat-spin',el);
  const RMAX=248; // fixed viewport radius so cube never jumps/scales while rotating
  const defs=`<defs><radialGradient id="${uid}-na" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#e9d5ff"/><stop offset="48%" stop-color="#9333ea"/><stop offset="100%" stop-color="#4c1d95"/></radialGradient><radialGradient id="${uid}-cl" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#bbf7d0"/><stop offset="48%" stop-color="#16a34a"/><stop offset="100%" stop-color="#14532d"/></radialGradient></defs>`;
  const legY=RMAX+14;
  const leg=`<g font-family="Barlow,Arial,sans-serif" font-size="${deck?21:16}" font-weight="800" fill="#111"><circle cx="-106" cy="${legY}" r="${deck?12:10}" fill="url(#${uid}-na)" stroke="#111" stroke-width="1.5"/><text x="-106" y="${legY+(deck?6:5)}" text-anchor="middle" font-size="${deck?16:13}" font-weight="900" fill="#fff">+</text><text x="-87" y="${legY+(deck?7:5.5)}">Na⁺ ion</text><circle cx="24" cy="${legY}" r="${deck?14.5:12}" fill="url(#${uid}-cl)" stroke="#111" stroke-width="1.5"/><text x="24" y="${legY+(deck?7:5.5)}" text-anchor="middle" font-size="${deck?19:15}" font-weight="900" fill="#fff">−</text><text x="45" y="${legY+(deck?7:5.5)}">Cl⁻ ion</text></g>`;
  stage.innerHTML=`<svg style="width:100%;max-height:${deck?'490px':'365px'};display:block" viewBox="${-RMAX} ${-RMAX} ${RMAX*2} ${RMAX*2+42}" role="img" aria-label="Interactive 3D giant ionic lattice of sodium chloride: drag to rotate alternating positive sodium ions and negative chloride ions">${defs}<g class="lat-g"></g>${leg}</svg>`;
  const gEl=$('.lat-g',stage);
  const render=()=>{
    const ca=Math.cos(yaw), sa=Math.sin(yaw), cb=Math.cos(pitch), sb=Math.sin(pitch);
    const proj=(x,y,z)=>{
      const cx=x-half, cy=y-half, cz=z-half;
      const x1=cx*ca+cz*sa, z1=-cx*sa+cz*ca;
      const y2=cy*cb-z1*sb, z2=cy*sb+z1*cb;
      const persp=7.2/(7.2-z2);
      return {x:x1*s*persp, y:-y2*s*persp, z:z2, p:persp};
    };
    const items=[];
    for(let y=0;y<n;y++) for(let z=0;z<n;z++) for(let x=0;x<n;x++){
      const pt=proj(x,y,z), na=(x+y+z)%2===0;
      items.push({kind:'ball', z:pt.z, pt, na});
      const addEdge=(nx,ny,nz)=>{ const q=proj(nx,ny,nz); items.push({kind:'edge', z:(pt.z+q.z)/2 - 0.05, a:pt, b:q}); };
      if(x<n-1) addEdge(x+1,y,z);
      if(y<n-1) addEdge(x,y+1,z);
      if(z<n-1) addEdge(x,y,z+1);
    }
    items.sort((u,v)=>u.z-v.z);
    const zMin=Math.min(...items.map(i=>i.z)), zMax=Math.max(...items.map(i=>i.z));
    const depthOf=z=>(z-zMin)/((zMax-zMin)||1);
    let body='';
    items.forEach(it=>{
      const d=depthOf(it.z);
      if(it.kind==='edge'){
        const op=(0.30+0.64*d).toFixed(2), sw=(1.7+1.5*d).toFixed(1);
        body+=`<line x1="${it.a.x.toFixed(1)}" y1="${it.a.y.toFixed(1)}" x2="${it.b.x.toFixed(1)}" y2="${it.b.y.toFixed(1)}" stroke="#475569" stroke-opacity="${op}" stroke-width="${sw}" stroke-linecap="round"/>`;
      } else {
        const r=(it.na?13.5:18.5)*it.pt.p, op=(0.74+0.26*d).toFixed(2), fs=(it.na?16:20)*it.pt.p;
        body+=`<g opacity="${op}"><circle cx="${it.pt.x.toFixed(1)}" cy="${it.pt.y.toFixed(1)}" r="${r.toFixed(1)}" fill="url(#${uid}-${it.na?'na':'cl'})" stroke="#111" stroke-width="${(1.4+0.7*d).toFixed(1)}"/><text x="${it.pt.x.toFixed(1)}" y="${(it.pt.y+fs*0.35).toFixed(1)}" text-anchor="middle" font-size="${fs.toFixed(1)}" font-weight="900" fill="#fff" font-family="Barlow,Arial,sans-serif">${it.na?'+':'−'}</text></g>`;
      }
    });
    gEl.innerHTML=body;
  };
  const updSpin=()=>{ spinBtn.style.background=spinning?'#111':'#fff'; spinBtn.style.color=spinning?'#fff':'#111'; spinBtn.textContent=spinning?'❚❚ Stop':'↻ Spin'; };
  stage.addEventListener('pointerdown', e=>{ e.stopPropagation(); dragging=true; spinning=false; updSpin(); lx=e.clientX; ly=e.clientY; stage.style.cursor='grabbing'; if(stage.setPointerCapture) stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', e=>{ if(!dragging) return; e.stopPropagation(); yaw+=(e.clientX-lx)*0.011; pitch=Math.max(-1.25,Math.min(1.25,pitch+(e.clientY-ly)*0.011)); lx=e.clientX; ly=e.clientY; render(); });
  const endDrag=e=>{ if(!dragging) return; e.stopPropagation(); dragging=false; stage.style.cursor='grab'; };
  stage.addEventListener('pointerup', endDrag); stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('click', e=>e.stopPropagation());
  $$('.lat-b',el).forEach(b=>b.onclick=e=>{ e.stopPropagation(); const v=b.dataset.v;
    if(v==='3d'){ spinning=false; yaw=37*Math.PI/180; pitch=22*Math.PI/180; updSpin(); render(); }
    else if(v==='front'){ spinning=false; yaw=0; pitch=0; updSpin(); render(); }
    else if(v==='spin'){ spinning=!spinning; updSpin(); } });
  let vis=true; const io=new IntersectionObserver(es=>{vis=es[0].isIntersecting;}); io.observe(stage);
  (function loop(){ if(spinning&&!dragging&&vis&&stage.offsetParent!==null){ yaw+=0.012; render(); } requestAnimationFrame(loop); })();
  render();
};

/* ====================== Beyond IGCSE: 3 interactive 3D crystal structures (CsCl, CaF2, ZnS) ====================== */
C['crystal-trio'] = el => {
  const deck = isDeck(el), uid = 'ct3' + (uidN++);
  el.classList.add('nonav');
  el.style.cssText += 'display:flex;flex-direction:column;gap:'+(deck?'14px':'10px')+';width:100%;height:100%;min-height:0';
  const buildData = kind => {
    const nodes = [], edges = [], frame = [];
    const corners = [[-1,-1,-1],[1,-1,-1],[-1,1,-1],[1,1,-1],[-1,-1,1],[1,-1,1],[-1,1,1],[1,1,1]];
    const cubeEdges = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
    cubeEdges.forEach(([i,j]) => frame.push([corners[i], corners[j]]));
    if (kind === 'cscl') {
      corners.forEach(p => nodes.push({p, t:'b', r:22, lbl:'−'}));
      nodes.push({p:[0,0,0], t:'a', r:28, lbl:'+'});
      corners.forEach(p => edges.push([[0,0,0], p]));
    } else if (kind === 'caf2') {
      const faces = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
      const fcc = [...corners, ...faces];
      fcc.forEach(p => nodes.push({p, t:'a', r:19, lbl:'2+'}));
      const oct = [];
      for (const sx of [-0.5,0.5]) for (const sy of [-0.5,0.5]) for (const sz of [-0.5,0.5]) oct.push([sx,sy,sz]);
      oct.forEach(q => {
        nodes.push({p:q, t:'b', r:14, lbl:'−'});
        fcc.forEach(c => {
          const d = Math.hypot(c[0]-q[0], c[1]-q[1], c[2]-q[2]);
          if (d < 0.9) edges.push([q, c]);
        });
      });
    } else { // zns (zinc blende: FCC S2- + 4 alternating tetrahedral Zn2+)
      const faces = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
      const fcc = [...corners, ...faces];
      fcc.forEach(p => nodes.push({p, t:'b', r:20, lbl:'2−'}));
      const tet = [[0.5,0.5,0.5],[0.5,-0.5,-0.5],[-0.5,0.5,-0.5],[-0.5,-0.5,0.5]];
      tet.forEach(q => {
        nodes.push({p:q, t:'a', r:16, lbl:'2+'});
        fcc.forEach(c => {
          const d = Math.hypot(c[0]-q[0], c[1]-q[1], c[2]-q[2]);
          if (d < 0.9) edges.push([q, c]);
        });
      });
    }
    return {nodes, edges, frame};
  };
  const SPECS = [
    {k:'cscl', title:'CsCl', coord:'8 : 8', sub:'Body-centred cube (1 : 1)',
     aName:'Cs⁺', bName:'Cl⁻', aCol:['#fef08a','#d97706','#78350f'], bCol:['#bbf7d0','#16a34a','#14532d'], yaw:0.55, pitch:0.34},
    {k:'caf2', title:'CaF<sub>2</sub>', coord:'8 : 4', sub:'Fluorite (1 : 2 ratio)',
     aName:'Ca²⁺', bName:'F⁻', aCol:['#e9d5ff','#7e22ce','#3b0764'], bCol:['#ccfbf1','#0d9488','#134e4a'], yaw:0.62, pitch:0.36},
    {k:'zns', title:'ZnS', coord:'4 : 4', sub:'Zinc blende (tetrahedral)',
     aName:'Zn²⁺', bName:'S²⁻', aCol:['#dbeafe','#2563eb','#1e3a8a'], bCol:['#fef08a','#eab308','#854d0e'], yaw:0.58, pitch:0.32}
  ];
  const cardPad = deck ? '14px 14px 12px' : '10px';
  const bStyle = deck
    ? 'font:700 28px/1.1 Barlow,Arial,sans-serif;padding:8px 18px;border:3.5px solid #111;border-radius:10px;background:#fff;color:#111;cursor:pointer'
    : 'font:700 14px/1.15 Barlow,Arial,sans-serif;padding:5px 12px;border:2px solid #111;border-radius:7px;background:#fff;color:#111;cursor:pointer';
  el.innerHTML = `<div class="ct3-grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:${deck?22:12}px;flex:1;min-height:0">${SPECS.map((sp,idx)=>`
    <div style="display:flex;flex-direction:column;align-items:center;background:#fff;border:2.5px solid #ded8ca;border-radius:16px;padding:${cardPad};min-height:0">
      <div style="display:flex;align-items:center;justify-content:space-between;width:100%;margin-bottom:4px">
        <span style="font:900 ${deck?38:22}px/1 'Barlow Condensed',Arial Narrow,sans-serif;color:#111">${sp.title}</span>
        <span style="font:800 ${deck?28:14}px/1 'Barlow',Arial,sans-serif;background:#f1f5f9;color:#334155;padding:${deck?'5px 12px':'3px 8px'};border-radius:8px">${sp.coord}</span>
      </div>
      <div class="ct3-st" data-i="${idx}" style="flex:1;min-height:0;width:100%;cursor:grab;touch-action:none;user-select:none"></div>
      <div style="font:700 ${deck?28:14}px/1.2 'Barlow',Arial,sans-serif;color:#334155;text-align:center;margin-top:4px">${sp.sub}</div>
    </div>`).join('')}</div>
    <div style="display:flex;flex-wrap:wrap;gap:${deck?14:8}px;align-items:center;justify-content:center;flex:none">
      <span style="font:700 ${deck?28:14}px 'Barlow',Arial,sans-serif;color:#555">↔ Drag any crystal to rotate</span>
      <button type="button" class="ct3-spin" style="${bStyle}">↻ Spin all</button>
      <button type="button" class="ct3-rst" style="${bStyle}">Reset views</button>
    </div>`;
  const R = 198, S = 94;
  let spinAll = false;
  const ctrls = SPECS.map((sp, idx) => {
    const st = $(`.ct3-st[data-i="${idx}"]`, el), data = buildData(sp.k);
    let yaw = sp.yaw, pitch = sp.pitch, dragging = false, lx = 0, ly = 0;
    const defs = `<defs>
      <radialGradient id="${uid}-${idx}a" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="${sp.aCol[0]}"/><stop offset="48%" stop-color="${sp.aCol[1]}"/><stop offset="100%" stop-color="${sp.aCol[2]}"/></radialGradient>
      <radialGradient id="${uid}-${idx}b" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="${sp.bCol[0]}"/><stop offset="48%" stop-color="${sp.bCol[1]}"/><stop offset="100%" stop-color="${sp.bCol[2]}"/></radialGradient>
    </defs>`;
    const legY = R + 12;
    const leg = `<g font-family="Barlow,Arial,sans-serif" font-size="22" font-weight="800" fill="#111">
      <circle cx="-94" cy="${legY}" r="11" fill="url(#${uid}-${idx}a)" stroke="#111" stroke-width="1.6"/>
      <text x="-76" y="${legY+7}">${sp.aName}</text>
      <circle cx="26" cy="${legY}" r="12" fill="url(#${uid}-${idx}b)" stroke="#111" stroke-width="1.6"/>
      <text x="45" y="${legY+7}">${sp.bName}</text>
    </g>`;
    st.innerHTML = `<svg style="width:100%;height:100%;display:block" viewBox="${-R} ${-R} ${R*2} ${R*2+34}" role="img" aria-label="Interactive 3D crystal structure of ${sp.k.toUpperCase()}">${defs}<g class="cg"></g>${leg}</svg>`;
    const gEl = $('.cg', st);
    const render = () => {
      const ca = Math.cos(yaw), sa = Math.sin(yaw), cb = Math.cos(pitch), sb = Math.sin(pitch);
      const proj = ([x,y,z]) => {
        const x1 = x*ca + z*sa, z1 = -x*sa + z*ca;
        const y2 = y*cb - z1*sb, z2 = y*sb + z1*cb;
        const p = 6.2 / (6.2 - z2);
        return {x: x1*S*p, y: -y2*S*p, z: z2, p};
      };
      const items = [];
      data.frame.forEach(([u,v]) => { const a=proj(u), b=proj(v); items.push({kind:'frame', z:(a.z+b.z)/2 - 0.12, a, b}); });
      data.edges.forEach(([u,v]) => { const a=proj(u), b=proj(v); items.push({kind:'edge', z:(a.z+b.z)/2 - 0.04, a, b}); });
      data.nodes.forEach(nd => { const pt=proj(nd.p); items.push({kind:'ball', z:pt.z, pt, nd}); });
      items.sort((u,v) => u.z - v.z);
      const zMin = -2.1, zMax = 2.1;
      const dep = z => Math.max(0, Math.min(1, (z - zMin) / (zMax - zMin)));
      let out = '';
      items.forEach(it => {
        const d = dep(it.z);
        if (it.kind === 'frame') {
          out += `<line x1="${it.a.x.toFixed(1)}" y1="${it.a.y.toFixed(1)}" x2="${it.b.x.toFixed(1)}" y2="${it.b.y.toFixed(1)}" stroke="#94a3b8" stroke-opacity="${(0.32+0.36*d).toFixed(2)}" stroke-width="2" stroke-dasharray="5 5"/>`;
        } else if (it.kind === 'edge') {
          out += `<line x1="${it.a.x.toFixed(1)}" y1="${it.a.y.toFixed(1)}" x2="${it.b.x.toFixed(1)}" y2="${it.b.y.toFixed(1)}" stroke="#334155" stroke-opacity="${(0.35+0.60*d).toFixed(2)}" stroke-width="${(2.0+1.8*d).toFixed(1)}" stroke-linecap="round"/>`;
        } else {
          const r = it.nd.r * it.pt.p, op = (0.72 + 0.28*d).toFixed(2);
          const fs = (it.nd.lbl.length > 1 ? 13.5 : 17) * it.pt.p;
          out += `<g opacity="${op}"><circle cx="${it.pt.x.toFixed(1)}" cy="${it.pt.y.toFixed(1)}" r="${r.toFixed(1)}" fill="url(#${uid}-${idx}${it.nd.t})" stroke="#111" stroke-width="${(1.4+0.7*d).toFixed(1)}"/><text x="${it.pt.x.toFixed(1)}" y="${(it.pt.y+fs*0.35).toFixed(1)}" text-anchor="middle" font-size="${fs.toFixed(1)}" font-weight="900" fill="#fff" font-family="Barlow,Arial,sans-serif">${it.nd.lbl}</text></g>`;
        }
      });
      gEl.innerHTML = out;
    };
    st.addEventListener('pointerdown', e => { e.stopPropagation(); dragging = true; lx = e.clientX; ly = e.clientY; st.style.cursor = 'grabbing'; if (st.setPointerCapture) st.setPointerCapture(e.pointerId); });
    st.addEventListener('pointermove', e => { if (!dragging) return; e.stopPropagation(); yaw += (e.clientX - lx) * 0.012; pitch = Math.max(-1.25, Math.min(1.25, pitch + (e.clientY - ly) * 0.012)); lx = e.clientX; ly = e.clientY; render(); });
    const end = e => { if (!dragging) return; e.stopPropagation(); dragging = false; st.style.cursor = 'grab'; };
    st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
    st.addEventListener('click', e => e.stopPropagation());
    render();
    return { render, step: () => { if (!dragging) { yaw += 0.012; render(); } }, reset: () => { yaw = sp.yaw; pitch = sp.pitch; render(); } };
  });
  const spinBtn = $('.ct3-spin', el), rstBtn = $('.ct3-rst', el);
  const updBtn = () => { spinBtn.style.background = spinAll ? '#111' : '#fff'; spinBtn.style.color = spinAll ? '#fff' : '#111'; spinBtn.textContent = spinAll ? '❚❚ Stop' : '↻ Spin all'; };
  spinBtn.onclick = e => { e.stopPropagation(); spinAll = !spinAll; updBtn(); };
  rstBtn.onclick = e => { e.stopPropagation(); spinAll = false; updBtn(); ctrls.forEach(c => c.reset()); };
  let vis = true; const io = new IntersectionObserver(es => { vis = es[0].isIntersecting; }); io.observe(el);
  (function loop(){ if (spinAll && vis && el.offsetParent !== null) ctrls.forEach(c => c.step()); requestAnimationFrame(loop); })();
};

/* ====================== Beyond IGCSE: 3D crystals in context of a dimmed infinite giant lattice ====================== */
C['crystal-infinite'] = el => {
  const deck = isDeck(el), uid = 'cinf' + (uidN++);
  el.classList.add('nonav');
  el.style.cssText += 'display:flex;flex-direction:column;gap:'+(deck?'12px':'10px')+';width:100%;height:100%;min-height:0';

  const buildContext = kind => {
    const coreNodes = [], coreEdges = [], frame = [], ghostNodes = [], ghostEdges = [];
    const seen = new Set();
    const keyOf = p => p.map(v => Math.round(v * 20)).join(',');
    const corners = [[-1,-1,-1],[1,-1,-1],[-1,1,-1],[1,1,-1],[-1,-1,1],[1,-1,1],[-1,1,1],[1,1,1]];
    const cubeEdges = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
    cubeEdges.forEach(([i,j]) => frame.push([corners[i], corners[j]]));

    if (kind === 'nacl') {
      // Core: 3x3x3 NaCl cube in [-1, 0, +1]; Ghost: extended 7x7x7 lattice trimmed spherically to fill card
      for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) for (let z = -3; z <= 3; z++) {
        const inCore = Math.abs(x) <= 1 && Math.abs(y) <= 1 && Math.abs(z) <= 1;
        const rDist = Math.hypot(x, y, z);
        if (!inCore && rDist > 3.35) continue;
        const pos = ((x + y + z) & 1) === 0;
        const p = [x, y, z];
        const nd = { p, t: pos ? 'a' : 'b', r: pos ? 13 : 16.5, lbl: pos ? '+' : '−', core: inCore, dist: inCore ? 0 : rDist - 1.25 };
        if (inCore) coreNodes.push(nd); else ghostNodes.push(nd);
        seen.add(keyOf(p));
      }
      // Core bonds (unit step along x/y/z inside [-1..1])
      for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
        if (x < 1) coreEdges.push([[x,y,z],[x+1,y,z]]);
        if (y < 1) coreEdges.push([[x,y,z],[x,y+1,z]]);
        if (z < 1) coreEdges.push([[x,y,z],[x,y,z+1]]);
      }
      // Ghost bonds connecting outer shells + outward fade stubs
      const allPts = [...coreNodes, ...ghostNodes];
      const byKey = new Map(allPts.map(n => [keyOf(n.p), n]));
      const dirs = [[1,0,0],[0,1,0],[0,0,1]];
      allPts.forEach(n => {
        dirs.forEach(([dx,dy,dz]) => {
          const q = [n.p[0]+dx, n.p[1]+dy, n.p[2]+dz];
          const m = byKey.get(keyOf(q));
          if (m && (!n.core || !m.core)) {
            ghostEdges.push([n.p, m.p, Math.max(n.dist, m.dist)]);
          }
        });
      });
    } else if (kind === 'cscl') {
      // Core: unit cell corners Cl- at +-1 + centre Cs+ at (0,0,0)
      corners.forEach(p => { coreNodes.push({ p, t:'b', r:15.5, lbl:'−', core:true, dist:0 }); seen.add(keyOf(p)); });
      coreNodes.push({ p:[0,0,0], t:'a', r:20, lbl:'+', core:true, dist:0 }); seen.add(keyOf([0,0,0]));
      corners.forEach(p => coreEdges.push([[0,0,0], p]));
      // Ghost: neighbouring CsCl unit cells (shift by +-2 along axes, radial trim)
      for (let gx = -3; gx <= 3; gx += 2) for (let gy = -3; gy <= 3; gy += 2) for (let gz = -3; gz <= 3; gz += 2) {
        const p = [gx, gy, gz];
        const k = keyOf(p);
        const rDist = Math.hypot(gx, gy, gz);
        if (!seen.has(k) && rDist <= 3.65) {
          ghostNodes.push({ p, t:'b', r:14, lbl:'−', core:false, dist:rDist - 1.6 });
          seen.add(k);
        }
      }
      for (let cx = -2; cx <= 2; cx += 2) for (let cy = -2; cy <= 2; cy += 2) for (let cz = -2; cz <= 2; cz += 2) {
        if (cx === 0 && cy === 0 && cz === 0) continue;
        const rDist = Math.hypot(cx, cy, cz);
        if (rDist > 2.95) continue;
        const p = [cx, cy, cz];
        ghostNodes.push({ p, t:'a', r:17.5, lbl:'+', core:false, dist:rDist - 1.1 });
        seen.add(keyOf(p));
        // Connect to its 8 surrounding Cl- if present
        for (const sx of [-1,1]) for (const sy of [-1,1]) for (const sz of [-1,1]) {
          const nb = [cx+sx, cy+sy, cz+sz];
          if (seen.has(keyOf(nb))) ghostEdges.push([p, nb, rDist - 1.1]);
        }
      }
      // Subtle cubic grid lines between adjacent ghost Cl- corners
      const clPts = [...coreNodes.filter(n => n.t==='b'), ...ghostNodes.filter(n => n.t==='b')];
      const clMap = new Map(clPts.map(n => [keyOf(n.p), n]));
      clPts.forEach(n => {
        [[2,0,0],[0,2,0],[0,0,2]].forEach(([dx,dy,dz]) => {
          const m = clMap.get(keyOf([n.p[0]+dx, n.p[1]+dy, n.p[2]+dz]));
          if (m && (!n.core || !m.core)) ghostEdges.push([n.p, m.p, Math.max(n.dist, m.dist) + 0.4]);
        });
      });
    } else {
      // CaF2 fluorite: Core = FCC Ca2+ on [-1..1] + 8 F- at (+-0.5,+-0.5,+-0.5)
      const faces = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
      const fcc = [...corners, ...faces];
      fcc.forEach(p => { coreNodes.push({ p, t:'a', r:14.5, lbl:'2+', core:true, dist:0 }); seen.add(keyOf(p)); });
      const oct = [];
      for (const sx of [-0.5,0.5]) for (const sy of [-0.5,0.5]) for (const sz of [-0.5,0.5]) oct.push([sx,sy,sz]);
      oct.forEach(q => {
        coreNodes.push({ p:q, t:'b', r:10.5, lbl:'−', core:true, dist:0 });
        seen.add(keyOf(q));
        fcc.forEach(c => { if (Math.hypot(c[0]-q[0], c[1]-q[1], c[2]-q[2]) < 0.9) coreEdges.push([q, c]); });
      });
      // Ghost: extend FCC Ca2+ (x+y+z even, integer coords in [-2..2]) and F- at half-integers in [-1.5..1.5]
      const allCa = [...fcc];
      for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) for (let z = -2; z <= 2; z++) {
        if (((x + y + z) & 1) !== 0) continue;
        const p = [x, y, z];
        const k = keyOf(p);
        const rDist = Math.hypot(x, y, z);
        if (!seen.has(k) && rDist <= 2.65) {
          ghostNodes.push({ p, t:'a', r:13, lbl:'2+', core:false, dist:rDist - 1.15 });
          seen.add(k);
          allCa.push(p);
        }
      }
      for (const x of [-1.5,-0.5,0.5,1.5]) for (const y of [-1.5,-0.5,0.5,1.5]) for (const z of [-1.5,-0.5,0.5,1.5]) {
        const p = [x, y, z];
        const k = keyOf(p);
        const rDist = Math.hypot(x, y, z);
        if (!seen.has(k) && rDist <= 2.35) {
          ghostNodes.push({ p, t:'b', r:9.5, lbl:'−', core:false, dist:rDist - 1.05 });
          seen.add(k);
          allCa.forEach(c => {
            if (Math.hypot(c[0]-p[0], c[1]-p[1], c[2]-p[2]) < 0.9) ghostEdges.push([p, c, rDist - 1.05]);
          });
        }
      }
    }
    return { coreNodes, coreEdges, frame, ghostNodes, ghostEdges };
  };

  const ALL_SPECS = [
    { k:'nacl', title:'NaCl', coord:'6 : 6', subSolo:'Rock-salt cube (1 : 1)', subInf:'1 cube inside billions of Na⁺ & Cl⁻',
      aName:'Na⁺', bName:'Cl⁻', aCol:['#e9d5ff','#7e57c2','#3b1d7a'], bCol:['#bbf7d0','#2e7d32','#14532d'],
      aGhost:'#a78bfa', bGhost:'#6ee7b7', yaw:0.56, pitch:0.35, sSolo:84, sInf:62 },
    { k:'cscl', title:'CsCl', coord:'8 : 8', subSolo:'Body-centred cube (1 : 1)', subInf:'1 unit cell repeating in 3D',
      aName:'Cs⁺', bName:'Cl⁻', aCol:['#fef08a','#d97706','#78350f'], bCol:['#bbf7d0','#16a34a','#14532d'],
      aGhost:'#fbbf24', bGhost:'#6ee7b7', yaw:0.54, pitch:0.34, sSolo:92, sInf:58 },
    { k:'caf2', title:'CaF<sub>2</sub>', coord:'8 : 4', subSolo:'Fluorite (1 : 2 ratio)', subInf:'1 fluorite cell in a giant crystal',
      aName:'Ca²⁺', bName:'F⁻', aCol:['#e9d5ff','#7e22ce','#3b0764'], bCol:['#ccfbf1','#0d9488','#134e4a'],
      aGhost:'#c084fc', bGhost:'#5eead4', yaw:0.60, pitch:0.36, sSolo:88, sInf:62 }
  ];
  const onlyKeys = el.dataset.only ? el.dataset.only.split(',').map(s => s.trim()) : null;
  const SPECS = onlyKeys ? ALL_SPECS.filter(sp => onlyKeys.includes(sp.k)) : ALL_SPECS;

  const cardPad = deck ? '12px 14px 10px' : '10px';
  const bStyle = deck
    ? 'font:700 28px/1.1 Barlow,Arial,sans-serif;padding:8px 18px;border:3.5px solid #111;border-radius:10px;background:#fff;color:#111;cursor:pointer'
    : 'font:700 14px/1.15 Barlow,Arial,sans-serif;padding:5px 12px;border:2px solid #111;border-radius:7px;background:#fff;color:#111;cursor:pointer';

  el.innerHTML = `<div class="cinf-grid" style="display:grid;grid-template-columns:repeat(${SPECS.length},1fr);gap:${deck?20:12}px;flex:1;min-height:0">${SPECS.map((sp,idx)=>`
    <div style="display:flex;flex-direction:column;align-items:center;background:#fff;border:2.5px solid #ded8ca;border-radius:16px;padding:${cardPad};min-height:0;overflow:hidden">
      <div style="display:flex;align-items:center;justify-content:space-between;width:100%;margin-bottom:2px">
        <span style="font:900 ${deck?38:22}px/1 'Barlow Condensed',Arial Narrow,sans-serif;color:#111">${sp.title}</span>
        <span style="font:800 ${deck?28:14}px/1 'Barlow',Arial,sans-serif;background:#f1f5f9;color:#334155;padding:${deck?'5px 12px':'3px 8px'};border-radius:8px">${sp.coord}</span>
      </div>
      <div class="cinf-st" data-i="${idx}" style="flex:1;min-height:0;width:100%;cursor:grab;touch-action:none;user-select:none"></div>
      <div class="cinf-sub" data-i="${idx}" style="font:700 ${deck?28:14}px/1.15 'Barlow',Arial,sans-serif;color:#334155;text-align:center;margin-top:2px">${sp.subSolo}</div>
    </div>`).join('')}</div>
    <div style="display:flex;flex-wrap:wrap;gap:${deck?14:8}px;align-items:center;justify-content:center;flex:none">
      <span style="font:700 ${deck?28:14}px 'Barlow',Arial,sans-serif;color:#555">↔ Drag to rotate</span>
      <button type="button" class="cinf-gridbtn" style="${bStyle}">Infinite context: OFF</button>
      <button type="button" class="cinf-spin" style="${bStyle}">${SPECS.length>1?'↻ Spin all':'↻ Spin'}</button>
      <button type="button" class="cinf-rst" style="${bStyle}">Reset</button>
    </div>`;

  const R = 205;
  let spinAll = false, showGrid = false;
  const ctrls = SPECS.map((sp, idx) => {
    const st = $(`.cinf-st[data-i="${idx}"]`, el), subEl = $(`.cinf-sub[data-i="${idx}"]`, el), data = buildContext(sp.k);
    let yaw = sp.yaw, pitch = sp.pitch, dragging = false, lx = 0, ly = 0;
    const defs = `<defs>
      <radialGradient id="${uid}-${idx}a" cx="34%" cy="28%" r="70%"><stop offset="0%" stop-color="${sp.aCol[0]}"/><stop offset="48%" stop-color="${sp.aCol[1]}"/><stop offset="100%" stop-color="${sp.aCol[2]}"/></radialGradient>
      <radialGradient id="${uid}-${idx}b" cx="34%" cy="28%" r="70%"><stop offset="0%" stop-color="${sp.bCol[0]}"/><stop offset="48%" stop-color="${sp.bCol[1]}"/><stop offset="100%" stop-color="${sp.bCol[2]}"/></radialGradient>
      <radialGradient id="${uid}-${idx}vig" cx="50%" cy="50%" r="54%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
        <stop offset="76%" stop-color="#ffffff" stop-opacity="0"/>
        <stop offset="94%" stop-color="#ffffff" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="1"/>
      </radialGradient>
    </defs>`;
    const legY = R + 12;
    const leg = `<g font-family="Barlow,Arial,sans-serif" font-size="22" font-weight="800" fill="#111">
      <circle cx="-94" cy="${legY}" r="11" fill="url(#${uid}-${idx}a)" stroke="#111" stroke-width="1.6"/>
      <text x="-76" y="${legY+7}">${sp.aName}</text>
      <circle cx="26" cy="${legY}" r="12" fill="url(#${uid}-${idx}b)" stroke="#111" stroke-width="1.6"/>
      <text x="45" y="${legY+7}">${sp.bName}</text>
    </g>`;
    st.innerHTML = `<svg style="width:100%;height:100%;display:block" viewBox="${-R} ${-R} ${R*2} ${R*2+34}" role="img" aria-label="Interactive 3D ${sp.k.toUpperCase()} crystal structure with toggleable infinite giant ionic lattice">${defs}<g class="cg-ghost"></g><rect x="${-R}" y="${-R}" width="${R*2}" height="${R*2}" fill="url(#${uid}-${idx}vig)" pointer-events="none"/><g class="cg-core"></g>${leg}</svg>`;
    const gGhost = $('.cg-ghost', st), gCore = $('.cg-core', st);

    const render = () => {
      const S = showGrid ? sp.sInf : sp.sSolo;
      const rScale = showGrid ? 0.96 : 1.24;
      const ca = Math.cos(yaw), sa = Math.sin(yaw), cb = Math.cos(pitch), sb = Math.sin(pitch);
      const proj = ([x,y,z]) => {
        const x1 = x*ca + z*sa, z1 = -x*sa + z*ca;
        const y2 = y*cb - z1*sb, z2 = y*sb + z1*cb;
        const p = 7.4 / (7.4 - z2);
        return { x: x1*S*p, y: -y2*S*p, z: z2, p };
      };
      if (subEl) subEl.textContent = showGrid ? sp.subInf : sp.subSolo;

      // 1. Dimmed infinite background grid (soft radial falloff + front-cone cutaway so core stays crystal clear)
      let ghostOut = '';
      if (showGrid) {
        const gItems = [];
        data.ghostEdges.forEach(([u,v,dist]) => {
          const a = proj(u), b = proj(v);
          gItems.push({ kind:'ge', z:(a.z+b.z)/2 - 0.15, a, b, dist });
        });
        data.ghostNodes.forEach(nd => {
          const pt = proj(nd.p);
          gItems.push({ kind:'gn', z:pt.z, pt, nd });
        });
        gItems.sort((u,v) => u.z - v.z);
        gItems.forEach(it => {
          if (it.kind === 'ge') {
            const fade = Math.max(0.04, 0.25 * Math.exp(-0.48 * Math.max(0, it.dist)));
            const mx = (it.a.x + it.b.x) / 2, my = (it.a.y + it.b.y) / 2;
            const inFrontCore = it.z > 0.65 && Math.hypot(mx, my) < 92;
            const op = (fade * (inFrontCore ? 0.35 : 1)).toFixed(3);
            ghostOut += `<line x1="${it.a.x.toFixed(1)}" y1="${it.a.y.toFixed(1)}" x2="${it.b.x.toFixed(1)}" y2="${it.b.y.toFixed(1)}" stroke="#64748b" stroke-opacity="${op}" stroke-width="1.8"/>`;
          } else {
            const fade = Math.max(0.055, 0.31 * Math.exp(-0.46 * Math.max(0, it.nd.dist)));
            const inFrontCore = it.z > 0.65 && Math.hypot(it.pt.x, it.pt.y) < 96;
            const op = (fade * (inFrontCore ? 0.32 : 1)).toFixed(3);
            const r = it.nd.r * it.pt.p * 0.94;
            const fill = it.nd.t === 'a' ? sp.aGhost : sp.bGhost;
            ghostOut += `<circle cx="${it.pt.x.toFixed(1)}" cy="${it.pt.y.toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}" fill-opacity="${op}" stroke="#475569" stroke-opacity="${(op * 0.52).toFixed(3)}" stroke-width="1.1"/>`;
          }
        });
      }
      gGhost.innerHTML = ghostOut;

      // 2. Highlighted focal core rendered crisp & vivid on top
      const cItems = [];
      data.frame.forEach(([u,v]) => { const a = proj(u), b = proj(v); cItems.push({ kind:'frame', z:(a.z+b.z)/2 - 0.14, a, b }); });
      data.coreEdges.forEach(([u,v]) => { const a = proj(u), b = proj(v); cItems.push({ kind:'edge', z:(a.z+b.z)/2 - 0.04, a, b }); });
      data.coreNodes.forEach(nd => { const pt = proj(nd.p); cItems.push({ kind:'ball', z:pt.z, pt, nd }); });
      cItems.sort((u,v) => u.z - v.z);
      const dep = z => Math.max(0, Math.min(1, (z + 1.9) / 3.8));
      let coreOut = '';
      cItems.forEach(it => {
        const d = dep(it.z);
        if (it.kind === 'frame') {
          coreOut += `<line x1="${it.a.x.toFixed(1)}" y1="${it.a.y.toFixed(1)}" x2="${it.b.x.toFixed(1)}" y2="${it.b.y.toFixed(1)}" stroke="#0f172a" stroke-opacity="${(0.32+0.42*d).toFixed(2)}" stroke-width="2.4" stroke-dasharray="6 5"/>`;
        } else if (it.kind === 'edge') {
          coreOut += `<line x1="${it.a.x.toFixed(1)}" y1="${it.a.y.toFixed(1)}" x2="${it.b.x.toFixed(1)}" y2="${it.b.y.toFixed(1)}" stroke="#334155" stroke-opacity="${(0.45+0.50*d).toFixed(2)}" stroke-width="${(2.0+1.5*d).toFixed(1)}" stroke-linecap="round"/>`;
        } else {
          const r = it.nd.r * it.pt.p * rScale, op = (0.82 + 0.18*d).toFixed(2);
          const fs = (it.nd.lbl.length > 1 ? 11.5 : 14) * it.pt.p * rScale;
          coreOut += `<g opacity="${op}"><circle cx="${it.pt.x.toFixed(1)}" cy="${it.pt.y.toFixed(1)}" r="${r.toFixed(1)}" fill="url(#${uid}-${idx}${it.nd.t})" stroke="#111" stroke-width="${(1.4+0.7*d).toFixed(1)}"/><text x="${it.pt.x.toFixed(1)}" y="${(it.pt.y+fs*0.35).toFixed(1)}" text-anchor="middle" font-size="${fs.toFixed(1)}" font-weight="900" fill="#fff" font-family="Barlow,Arial,sans-serif">${it.nd.lbl}</text></g>`;
        }
      });
      gCore.innerHTML = coreOut;
    };

    st.addEventListener('pointerdown', e => { e.stopPropagation(); dragging = true; lx = e.clientX; ly = e.clientY; st.style.cursor = 'grabbing'; if (st.setPointerCapture) st.setPointerCapture(e.pointerId); });
    st.addEventListener('pointermove', e => { if (!dragging) return; e.stopPropagation(); yaw += (e.clientX - lx) * 0.012; pitch = Math.max(-1.25, Math.min(1.25, pitch + (e.clientY - ly) * 0.012)); lx = e.clientX; ly = e.clientY; render(); });
    const end = e => { if (!dragging) return; e.stopPropagation(); dragging = false; st.style.cursor = 'grab'; };
    st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
    st.addEventListener('click', e => e.stopPropagation());
    render();
    return { render, step: () => { if (!dragging) { yaw += 0.011; render(); } }, reset: () => { yaw = sp.yaw; pitch = sp.pitch; render(); } };
  });

  const gridBtn = $('.cinf-gridbtn', el), spinBtn = $('.cinf-spin', el), rstBtn = $('.cinf-rst', el);
  const updBtns = () => {
    gridBtn.style.background = showGrid ? '#111' : '#fff'; gridBtn.style.color = showGrid ? '#fff' : '#111';
    gridBtn.textContent = showGrid ? 'Infinite context: ON' : 'Infinite context: OFF';
    spinBtn.style.background = spinAll ? '#111' : '#fff'; spinBtn.style.color = spinAll ? '#fff' : '#111';
    spinBtn.textContent = spinAll ? '❚❚ Stop' : '↻ Spin all';
  };
  gridBtn.onclick = e => { e.stopPropagation(); showGrid = !showGrid; updBtns(); ctrls.forEach(c => c.render()); };
  spinBtn.onclick = e => { e.stopPropagation(); spinAll = !spinAll; updBtns(); };
  rstBtn.onclick = e => { e.stopPropagation(); spinAll = false; showGrid = false; updBtns(); ctrls.forEach(c => c.reset()); };
  let vis = true; const io = new IntersectionObserver(es => { vis = es[0].isIntersecting; }); io.observe(el);
  (function loop(){ if (spinAll && vis && el.offsetParent !== null) ctrls.forEach(c => c.step()); requestAnimationFrame(loop); })();
};

/* ====================== 1g: 3 interactive 3D carbon allotropes (Diamond, Graphite, C60) ====================== */
C['carbon-trio'] = el => {
  const deck = isDeck(el), uid = 'carb' + (uidN++);
  el.classList.add('nonav');
  el.style.cssText += 'display:flex;flex-direction:column;gap:'+(deck?'12px':'10px')+';width:100%;height:100%;min-height:0';

  const keyOf = p => p.map(v => Math.round(v * 20)).join(',');

  // Precompute exact 60-vertex truncated icosahedron unit sphere for C60
  const buildC60Unit = () => {
    const phi = (1 + Math.sqrt(5)) / 2, raw = [];
    const addEven = (a, b, c) => {
      [[a,b,c],[b,c,a],[c,a,b]].forEach(([x,y,z]) => {
        (x===0?[0]:[x,-x]).forEach(px => (y===0?[0]:[y,-y]).forEach(py => (z===0?[0]:[z,-z]).forEach(pz => raw.push([px,py,pz]))));
      });
    };
    addEven(0, 1, 3*phi); addEven(1, 2+phi, 2*phi); addEven(phi, 2, 2*phi+1);
    const norm = 1.15 / Math.hypot(0, 1, 3*phi);
    const pts = raw.map(p => [p[0]*norm, p[1]*norm, p[2]*norm]);
    const bondLen = 2 * norm, pairs = [];
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++)
        if (Math.abs(Math.hypot(pts[i][0]-pts[j][0], pts[i][1]-pts[j][1], pts[i][2]-pts[j][2]) - bondLen) < 0.08) pairs.push([i, j]);
    return { pts, pairs };
  };
  const C60_UNIT = buildC60Unit();

  const buildCarbon = (kind, slideAmt) => {
    const coreNodes = [], coreEdges = [], weak = [], elec = [], ghostNodes = [], ghostEdges = [], ghostWeak = [];

    if (kind === 'diamond') {
      // Exact Fd-3m diamond cubic lattice: A = even coords with (x+y+z)%4===0; B = A + (1,1,1)
      const sc = 0.56;
      const all = [];
      const byK = new Map();
      const addPt = (ix, iy, iz) => {
        const d = Math.hypot(ix, iy, iz);
        if (d > 5.2) return;
        const k = `${ix},${iy},${iz}`;
        if (byK.has(k)) return;
        const p = [ix * sc, iy * sc, iz * sc];
        // Focal 17-atom tetrahedral core: origin (0,0,0), its 4 B neighbours (d=sqrt(3)), and their 12 A neighbours (d=sqrt(8))
        const core = d <= 2.9;
        const nd = { p, ix, iy, iz, r: d === 0 ? 17 : (d < 1.8 ? 14.5 : (core ? 12 : 10.5)), hi: d === 0, core, dist: core ? 0 : d - 2.6 };
        all.push(nd);
        byK.set(k, nd);
        if (core) coreNodes.push(nd); else ghostNodes.push(nd);
      };
      for (let x = -6; x <= 6; x += 2) for (let y = -6; y <= 6; y += 2) for (let z = -6; z <= 6; z += 2) {
        if (((x + y + z) & 3) !== 0) continue;
        addPt(x, y, z);
        addPt(x + 1, y + 1, z + 1);
      }
      const tetDirs = [[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]];
      all.forEach(nd => {
        if ((nd.ix & 1) !== 0) return; // connect each A atom to its 4 tetrahedral B neighbours
        tetDirs.forEach(([dx, dy, dz]) => {
          const nb = byK.get(`${nd.ix+dx},${nd.iy+dy},${nd.iz+dz}`);
          if (!nb) return;
          if (nd.core && nb.core) coreEdges.push([nd.p, nb.p, nd.hi || nb.hi]);
          else ghostEdges.push([nd.p, nb.p, Math.max(nd.dist, nb.dist)]);
        });
      });
    } else if (kind === 'graphite') {
      // Stacked hexagonal graphene sheets: 2 vivid focal sheets + extended ghost perimeter & extra ghost sheets above/below
      const a = 0.44, dx = a * Math.sqrt(3), dy = a * 1.5;
      const mkLayer = (yOff, xShift, maxR, coreR, isGhostSheet) => {
        const pts = [];
        const limR = Math.ceil(maxR / dy) + 1, limC = Math.ceil(maxR / dx) + 1;
        for (let r = -limR; r <= limR; r++) {
          for (let c = -limC; c <= limC; c++) {
            const cx = c * dx + (Math.abs(r) % 2 ? dx / 2 : 0);
            const cz = r * dy;
            [[cx, cz - a * 0.5], [cx, cz + a * 0.5]].forEach(([ux, uz]) => {
              const rad = Math.hypot(ux, uz);
              if (rad <= maxR) {
                const p = [ux + xShift, yOff, uz];
                if (!pts.some(q => Math.hypot(p[0]-q.p[0], p[2]-q.p[2]) < 0.12)) {
                  const core = !isGhostSheet && rad <= coreR;
                  pts.push({ p, core, dist: core ? 0 : (isGhostSheet ? rad * 0.65 + 1.05 : rad - coreR + 0.25), r: core ? 12 : 9.5, hi: false });
                }
              }
            });
          }
        }
        return pts;
      };
      // Dramatic shear sliding when active: top sheet glides smoothly right/left, bottom glides opposite
      const topShift = slideAmt * 0.85;
      const botShift = -slideAmt * 0.45;
      const top = mkLayer(0.56, topShift, 2.35, 1.24, false);
      const bot = mkLayer(-0.56, botShift, 2.35, 1.24, false);
      const upperGhost = mkLayer(1.68, topShift * 1.35, 1.95, 0, true);
      const lowerGhost = mkLayer(-1.68, botShift * 1.35, 1.95, 0, true);

      const addSheet = (pts) => {
        pts.forEach(nd => { if (nd.core) coreNodes.push(nd); else ghostNodes.push(nd); });
        for (let i = 0; i < pts.length; i++) {
          for (let j = i + 1; j < pts.length; j++) {
            const d = Math.hypot(pts[i].p[0]-pts[j].p[0], pts[i].p[2]-pts[j].p[2]);
            if (d > 0.2 && d < a * 1.18) {
              if (pts[i].core && pts[j].core) coreEdges.push([pts[i].p, pts[j].p, false]);
              else ghostEdges.push([pts[i].p, pts[j].p, Math.max(pts[i].dist, pts[j].dist)]);
            }
          }
        }
      };
      addSheet(top); addSheet(bot); addSheet(upperGhost); addSheet(lowerGhost);

      // Dynamic weak interlayer attractions between focal layers (stretch & re-attach to nearest neighbour as layers slide!)
      const coreTop = top.filter(n => n.core), coreBot = bot.filter(n => n.core);
      coreTop.forEach((nd, idx) => {
        if (idx % 3 !== 0) return;
        let best = null, bd = 9;
        coreBot.forEach(q => { const d = Math.hypot(nd.p[0]-q.p[0], nd.p[2]-q.p[2]); if (d < bd) { bd = d; best = q; } });
        if (best && bd < 1.05) weak.push([nd.p, best.p]);
      });
      // Faint interlayer ties to ghost upper/lower sheets
      upperGhost.forEach((nd, idx) => {
        if (idx % 4 !== 0) return;
        let best = null, bd = 9;
        top.forEach(q => { const d = Math.hypot(nd.p[0]-q.p[0], nd.p[2]-q.p[2]); if (d < bd) { bd = d; best = q; } });
        if (best && bd < 0.9) ghostWeak.push([nd.p, best.p, nd.dist]);
      });
      lowerGhost.forEach((nd, idx) => {
        if (idx % 4 !== 0) return;
        let best = null, bd = 9;
        bot.forEach(q => { const d = Math.hypot(nd.p[0]-q.p[0], nd.p[2]-q.p[2]); if (d < bd) { bd = d; best = q; } });
        if (best && bd < 0.9) ghostWeak.push([nd.p, best.p, nd.dist]);
      });

      // Delocalised electrons gliding between focal sheets
      [[-0.68,0.08,-0.32],[0.0,0.04,0.36],[0.64,-0.06,-0.16],[-0.22,-0.02,-0.56],[0.40,0.10,0.52]].forEach(ep => {
        elec.push([ep[0] + slideAmt * 0.28, ep[1], ep[2]]);
      });
    } else {
      // C60 fullerene: focal 60-atom molecule + 6 separate dimmed neighbouring C60 molecules (proves SIMPLE MOLECULAR — NO covalent bonds between balls!)
      C60_UNIT.pts.forEach(p => coreNodes.push({ p, r: 8.2, hi: false, core: true, dist: 0 }));
      C60_UNIT.pairs.forEach(([i, j]) => coreEdges.push([C60_UNIT.pts[i], C60_UNIT.pts[j], false]));

      // Neighbouring separate C60 molecules arranged around the focal ball (centre-to-centre = 3.05, clear gap between balls!)
      const offsets = [
        [2.95, 0.35, -0.55], [-2.95, -0.35, 0.55],
        [0.45, 2.85, -0.65], [-0.45, -2.85, 0.65],
        [-0.65, 0.45, -2.95], [0.65, -0.45, 2.95]
      ];
      offsets.forEach(([ox, oy, oz]) => {
        const gPts = C60_UNIT.pts.map(p => [p[0] * 0.88 + ox, p[1] * 0.88 + oy, p[2] * 0.88 + oz]);
        // Only draw every 2nd vertex/bond on distant neighbour balls so SVG stays super fast while looking crisp
        gPts.forEach((p, idx) => {
          if (idx % 2 === 0) ghostNodes.push({ p, r: 5.5, core: false, dist: 1.25 });
        });
        C60_UNIT.pairs.forEach(([i, j]) => ghostEdges.push([gPts[i], gPts[j], 1.35]));
        // Dashed orange weak intermolecular force line across the gap between focal C60 and neighbour C60!
        const L = Math.hypot(ox, oy, oz);
        const ux = ox / L, uy = oy / L, uz = oz / L;
        ghostWeak.push([[ux * 1.22, uy * 1.22, uz * 1.22], [ox - ux * 1.08, oy - uy * 1.08, oz - uz * 1.08], 0.45]);
      });
    }
    return { coreNodes, coreEdges, weak, elec, ghostNodes, ghostEdges, ghostWeak };
  };

  const SPECS = [
    { k:'diamond', title:'Diamond', badge:'4 bonds / C', sub:'Rigid 3D lattice · hard · no e⁻', subInf:'Giant covalent — repeats infinitely in 3D', yaw:0.55, pitch:0.35, sSolo:104, sInf:66 },
    { k:'graphite', title:'Graphite', badge:'3 bonds / C', sub:'Layers slide · delocalised e⁻', subInf:'Giant covalent — endless stacked layers', yaw:0.32, pitch:0.24, sSolo:102, sInf:66 },
    { k:'c60', title:'C<sub>60</sub> fullerene', badge:'3 bonds / C', sub:'Simple molecule (60 C ball)', subInf:'Simple molecular — separate balls (weak IMF)', yaw:0.38, pitch:0.28, sSolo:104, sInf:58 }
  ];
  const cardPad = deck ? '12px 14px 10px' : '10px';
  const bStyle = deck
    ? 'font:700 28px/1.1 Barlow,Arial,sans-serif;padding:8px 16px;border:3.5px solid #111;border-radius:10px;background:#fff;color:#111;cursor:pointer'
    : 'font:700 13.5px/1.15 Barlow,Arial,sans-serif;padding:5px 11px;border:2px solid #111;border-radius:7px;background:#fff;color:#111;cursor:pointer';
  el.innerHTML = `<div class="carb-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(${deck?260:200}px,1fr));gap:${deck?20:12}px;flex:1;min-height:0">${SPECS.map((sp,idx)=>`
    <div style="display:flex;flex-direction:column;align-items:center;background:#fff;border:2.5px solid #ded8ca;border-radius:14px;padding:${cardPad};min-height:0">
      <div style="display:flex;align-items:center;justify-content:space-between;width:100%;margin-bottom:4px">
        <span style="font:900 ${deck?36:21}px/1 'Barlow Condensed',Arial Narrow,sans-serif;color:#111">${sp.title}</span>
        <span style="font:800 ${deck?28:13}px/1 'Barlow',Arial,sans-serif;background:#eef2ff;color:#1e3a8a;padding:${deck?'5px 12px':'3px 8px'};border-radius:8px">${sp.badge}</span>
      </div>
      <div class="carb-st" data-i="${idx}" style="flex:1;min-height:${deck?240:215}px;width:100%;cursor:grab;touch-action:none;user-select:none"></div>
      <div class="carb-sub" data-i="${idx}" style="font:700 ${deck?28:13.5}px/1.2 'Barlow',Arial,sans-serif;color:#334155;text-align:center;margin-top:4px">${sp.sub}</div>
    </div>`).join('')}</div>
    <div style="display:flex;flex-wrap:wrap;gap:${deck?12:8}px;align-items:center;justify-content:center;flex:none;margin-top:4px">
      <span style="font:700 ${deck?28:13.5}px 'Barlow',Arial,sans-serif;color:#555">↔ Drag to rotate</span>
      <button type="button" class="carb-gridbtn" style="${bStyle}">Infinite context: OFF</button>
      <button type="button" class="carb-slide" style="${bStyle}">⇄ Slide graphite layers</button>
      <button type="button" class="carb-spin" style="${bStyle}">↻ Spin all</button>
      <button type="button" class="carb-rst" style="${bStyle}">Reset</button>
    </div>`;

  const R = 195;
  let spinAll = false, sliding = false, slidePhase = 0, showGrid = false;
  const ctrls = SPECS.map((sp, idx) => {
    const st = $(`.carb-st[data-i="${idx}"]`, el);
    const subEl = $(`.carb-sub[data-i="${idx}"]`, el);
    let data = buildCarbon(sp.k, 0);
    let yaw = sp.yaw, pitch = sp.pitch, dragging = false, lx = 0, ly = 0;
    const defs = `<defs>
      <radialGradient id="${uid}-${idx}c" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#94a3b8"/><stop offset="52%" stop-color="#334155"/><stop offset="100%" stop-color="#0f172a"/></radialGradient>
      <radialGradient id="${uid}-${idx}h" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#fde68a"/><stop offset="50%" stop-color="#ea580c"/><stop offset="100%" stop-color="#7c2d12"/></radialGradient>
      <radialGradient id="${uid}-${idx}e" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#bbf7d0"/><stop offset="55%" stop-color="#22c55e"/><stop offset="100%" stop-color="#14532d"/></radialGradient>
      <radialGradient id="${uid}-${idx}vig" cx="50%" cy="50%" r="54%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
        <stop offset="74%" stop-color="#ffffff" stop-opacity="0"/>
        <stop offset="93%" stop-color="#ffffff" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="1"/>
      </radialGradient>
    </defs>`;
    st.innerHTML = `<svg style="width:100%;height:100%;display:block" viewBox="${-R} ${-R} ${R*2} ${R*2}" role="img" aria-label="Interactive 3D structure of ${sp.k}">${defs}<g class="cg-ghost"></g><rect x="${-R}" y="${-R}" width="${R*2}" height="${R*2}" fill="url(#${uid}-${idx}vig)" pointer-events="none"/><g class="cg-core"></g><g class="cg-ov"></g></svg>`;
    const gGhost = $('.cg-ghost', st), gCore = $('.cg-core', st), gOv = $('.cg-ov', st);

    const render = () => {
      const S = showGrid ? sp.sInf : sp.sSolo;
      const ca = Math.cos(yaw), sa = Math.sin(yaw), cb = Math.cos(pitch), sb = Math.sin(pitch);
      const proj = ([x,y,z]) => {
        const x1 = x*ca + z*sa, z1 = -x*sa + z*ca;
        const y2 = y*cb - z1*sb, z2 = y*sb + z1*cb;
        const p = 7.2 / (7.2 - z2);
        return { x: x1*S*p, y: -y2*S*p, z: z2, p };
      };

      // 1. Dimmed infinite background context (identical soft fade & front-cutaway aesthetic to crystal-infinite!)
      let ghostOut = '';
      if (showGrid) {
        const gItems = [];
        data.ghostWeak.forEach(([u,v,dist]) => { const a = proj(u), b = proj(v); gItems.push({ kind:'gw', z:(a.z+b.z)/2 - 0.16, a, b, dist }); });
        data.ghostEdges.forEach(([u,v,dist]) => { const a = proj(u), b = proj(v); gItems.push({ kind:'ge', z:(a.z+b.z)/2 - 0.14, a, b, dist }); });
        data.ghostNodes.forEach(nd => { const pt = proj(nd.p); gItems.push({ kind:'gn', z:pt.z, pt, nd }); });
        gItems.sort((u,v) => u.z - v.z);
        gItems.forEach(it => {
          if (it.kind === 'gw') {
            const op = Math.max(0.18, 0.58 * Math.exp(-0.35 * Math.max(0, it.dist))).toFixed(3);
            ghostOut += `<line x1="${it.a.x.toFixed(1)}" y1="${it.a.y.toFixed(1)}" x2="${it.b.x.toFixed(1)}" y2="${it.b.y.toFixed(1)}" stroke="#e65100" stroke-opacity="${op}" stroke-width="2.4" stroke-dasharray="5 5"/>`;
          } else if (it.kind === 'ge') {
            const fade = Math.max(0.05, 0.28 * Math.exp(-0.42 * Math.max(0, it.dist)));
            const mx = (it.a.x + it.b.x) / 2, my = (it.a.y + it.b.y) / 2;
            const inFront = it.z > 0.7 && Math.hypot(mx, my) < 86;
            const op = (fade * (inFront ? 0.3 : 1)).toFixed(3);
            ghostOut += `<line x1="${it.a.x.toFixed(1)}" y1="${it.a.y.toFixed(1)}" x2="${it.b.x.toFixed(1)}" y2="${it.b.y.toFixed(1)}" stroke="#64748b" stroke-opacity="${op}" stroke-width="1.6"/>`;
          } else {
            const fade = Math.max(0.06, 0.33 * Math.exp(-0.42 * Math.max(0, it.nd.dist)));
            const inFront = it.z > 0.7 && Math.hypot(it.pt.x, it.pt.y) < 88;
            const op = (fade * (inFront ? 0.28 : 1)).toFixed(3);
            const r = it.nd.r * it.pt.p * (showGrid ? 0.78 : 0.92);
            ghostOut += `<circle cx="${it.pt.x.toFixed(1)}" cy="${it.pt.y.toFixed(1)}" r="${r.toFixed(1)}" fill="#64748b" fill-opacity="${op}" stroke="#334155" stroke-opacity="${(op * 0.5).toFixed(3)}" stroke-width="1"/>`;
          }
        });
      }
      gGhost.innerHTML = ghostOut;

      // 2. Crisp focal core rendered on top
      const items = [];
      data.weak.forEach(([u,v]) => { const a = proj(u), b = proj(v); items.push({ kind:'weak', z:(a.z+b.z)/2 - 0.1, a, b }); });
      data.coreEdges.forEach(([u,v,hi]) => { const a = proj(u), b = proj(v); items.push({ kind:'edge', z:(a.z+b.z)/2 - 0.03, a, b, hi }); });
      data.coreNodes.forEach(nd => { const pt = proj(nd.p); items.push({ kind:'ball', z:pt.z, pt, nd }); });
      data.elec.forEach(ep => { const pt = proj(ep); items.push({ kind:'elec', z:pt.z + 0.02, pt }); });
      items.sort((u,v) => u.z - v.z);
      const dep = z => Math.max(0, Math.min(1, (z + 1.8) / 3.6));
      const rScale = showGrid ? 0.76 : 1.0;
      let out = '';
      items.forEach(it => {
        const d = dep(it.z);
        if (it.kind === 'weak') {
          out += `<line x1="${it.a.x.toFixed(1)}" y1="${it.a.y.toFixed(1)}" x2="${it.b.x.toFixed(1)}" y2="${it.b.y.toFixed(1)}" stroke="#e65100" stroke-opacity="${(0.55+0.4*d).toFixed(2)}" stroke-width="2.6" stroke-dasharray="5 5"/>`;
        } else if (it.kind === 'edge') {
          const col = it.hi ? '#f59e0b' : '#475569';
          out += `<line x1="${it.a.x.toFixed(1)}" y1="${it.a.y.toFixed(1)}" x2="${it.b.x.toFixed(1)}" y2="${it.b.y.toFixed(1)}" stroke="${col}" stroke-opacity="${(0.38+0.60*d).toFixed(2)}" stroke-width="${((it.hi ? 3.2+2.0*d : 1.8+1.8*d)*rScale).toFixed(1)}" stroke-linecap="round"/>`;
        } else if (it.kind === 'elec') {
          const r = 7.5 * it.pt.p * rScale;
          out += `<circle cx="${it.pt.x.toFixed(1)}" cy="${it.pt.y.toFixed(1)}" r="${r.toFixed(1)}" fill="url(#${uid}-${idx}e)" stroke="#14532d" stroke-width="1.2"/><text x="${it.pt.x.toFixed(1)}" y="${(it.pt.y+3*rScale).toFixed(1)}" text-anchor="middle" font-size="${(9*rScale).toFixed(1)}" font-weight="900" fill="#fff">e⁻</text>`;
        } else {
          const r = it.nd.r * it.pt.p * rScale, op = (0.58 + 0.42*d).toFixed(2);
          out += `<circle cx="${it.pt.x.toFixed(1)}" cy="${it.pt.y.toFixed(1)}" r="${r.toFixed(1)}" opacity="${op}" fill="url(#${uid}-${idx}${it.nd.hi?'h':'c'})" stroke="#0f172a" stroke-width="${(1.1+0.7*d).toFixed(1)}"/>`;
        }
      });
      gCore.innerHTML = out;

      // 3. Clear shear-force overlay arrows on Graphite while layers are sliding!
      if (sp.k === 'graphite' && sliding) {
        const dir = Math.cos(slidePhase) >= 0 ? 1 : -1;
        const yT = -62 * rScale - 34, yB = 62 * rScale + 34;
        const ax1 = -44 * dir, ax2 = 44 * dir;
        gOv.innerHTML =
          `<g stroke="#c8001e" fill="#c8001e" stroke-width="4" stroke-linecap="round">` +
          `<line x1="${ax1}" y1="${yT}" x2="${ax2}" y2="${yT}"/>` +
          `<polygon points="${ax2 + 12*dir},${yT} ${ax2 - 2*dir},${yT-8} ${ax2 - 2*dir},${yT+8}"/>` +
          `<line x1="${-ax1}" y1="${yB}" x2="${-ax2}" y2="${yB}"/>` +
          `<polygon points="${-ax2 - 12*dir},${yB} ${-ax2 + 2*dir},${yB-8} ${-ax2 + 2*dir},${yB+8}"/>` +
          `</g>` +
          `<text x="0" y="${yT - 13}" text-anchor="middle" font-size="15" font-weight="900" fill="#c8001e" font-family="Barlow,Arial,sans-serif">Weak interlayer forces → layers slide!</text>`;
      } else {
        gOv.innerHTML = '';
      }
    };
    st.addEventListener('pointerdown', e => { e.stopPropagation(); dragging = true; lx = e.clientX; ly = e.clientY; st.style.cursor = 'grabbing'; if (st.setPointerCapture) st.setPointerCapture(e.pointerId); });
    st.addEventListener('pointermove', e => { if (!dragging) return; e.stopPropagation(); yaw += (e.clientX - lx) * 0.012; pitch = Math.max(-1.3, Math.min(1.3, pitch + (e.clientY - ly) * 0.012)); lx = e.clientX; ly = e.clientY; render(); });
    const end = e => { if (!dragging) return; e.stopPropagation(); dragging = false; st.style.cursor = 'grab'; };
    st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
    st.addEventListener('click', e => e.stopPropagation());
    render();
    return {
      kind: sp.k,
      render,
      updSub: () => { subEl.textContent = showGrid ? sp.subInf : sp.sub; },
      snapSide: () => { if (sp.k === 'graphite') { yaw = 0.14; pitch = 0.16; render(); } },
      setSlide: a => { if (sp.k === 'graphite') { data = buildCarbon('graphite', a); render(); } },
      step: () => { if (!dragging) { yaw += 0.011; render(); } },
      reset: () => { yaw = sp.yaw; pitch = sp.pitch; if (sp.k === 'graphite') data = buildCarbon('graphite', 0); render(); }
    };
  });

  const gridBtn = $('.carb-gridbtn', el), spinBtn = $('.carb-spin', el), slideBtn = $('.carb-slide', el), rstBtn = $('.carb-rst', el);
  const updBtns = () => {
    gridBtn.style.background = showGrid ? '#111' : '#fff'; gridBtn.style.color = showGrid ? '#fff' : '#111';
    gridBtn.textContent = showGrid ? 'Infinite context: ON' : 'Infinite context: OFF';
    spinBtn.style.background = spinAll ? '#111' : '#fff'; spinBtn.style.color = spinAll ? '#fff' : '#111';
    spinBtn.textContent = spinAll ? '❚❚ Stop' : '↻ Spin all';
    slideBtn.style.background = sliding ? '#1b5e20' : '#fff'; slideBtn.style.color = sliding ? '#fff' : '#111';
    slideBtn.textContent = sliding ? '❚❚ Stop sliding' : '⇄ Slide graphite layers';
    ctrls.forEach(c => c.updSub());
  };
  gridBtn.onclick = e => { e.stopPropagation(); showGrid = !showGrid; updBtns(); ctrls.forEach(c => c.render()); };
  spinBtn.onclick = e => { e.stopPropagation(); spinAll = !spinAll; updBtns(); };
  slideBtn.onclick = e => {
    e.stopPropagation();
    sliding = !sliding;
    if (sliding) { ctrls.forEach(c => c.snapSide()); }
    else { slidePhase = 0; ctrls.forEach(c => c.setSlide(0)); }
    updBtns();
  };
  rstBtn.onclick = e => { e.stopPropagation(); spinAll = false; sliding = false; showGrid = false; slidePhase = 0; updBtns(); ctrls.forEach(c => c.reset()); };
  let vis = true; const io = new IntersectionObserver(es => { vis = es[0].isIntersecting; }); io.observe(el);
  (function loop(){
    if (vis && el.offsetParent !== null) {
      if (spinAll) ctrls.forEach(c => c.step());
      if (sliding) { slidePhase += 0.045; ctrls.forEach(c => c.setSlide(Math.sin(slidePhase))); }
    }
    requestAnimationFrame(loop);
  })();
};

/* ====================== 3D compound (polyatomic) ion illustrations ====================== */
C['poly-ions'] = el => {
  const deck = isDeck(el), uid = 'pi' + (uidN++);
  const keys = (el.dataset.items || 'OH,NO3,CO3,SO4,NH4').split(',');
  const CPK = {
    O: ['#ff8a80','#e02020','#8a0000','#fff'],
    H: ['#ffffff','#e2e8f0','#94a3b8','#222'],
    N: ['#93c5fd','#2563eb','#1e3a8a','#fff'],
    C: ['#94a3b8','#475569','#0f172a','#fff'],
    S: ['#fef08a','#eab308','#854d0e','#111']
  };
  const IONS = {
    OH:  { name:'Hydroxide', f:'OH<sup>−</sup>', ch:'−', pos:false,
           bonds:[[115,104,196,104]],
           atoms:[{x:115,y:104,r:40,s:'O'},{x:196,y:104,r:25,s:'H'}] },
    NO3: { name:'Nitrate', f:'NO<sub>3</sub><sup>−</sup>', ch:'−', pos:false,
           bonds:[[140,108,140,42],[140,108,82,142],[140,108,198,142]],
           atoms:[{x:140,y:42,r:28,s:'O'},{x:82,y:142,r:28,s:'O'},{x:198,y:142,r:28,s:'O'},{x:140,y:108,r:32,s:'N'}] },
    CO3: { name:'Carbonate', f:'CO<sub>3</sub><sup>2−</sup>', ch:'2−', pos:false,
           bonds:[[140,108,140,42],[140,108,82,142],[140,108,198,142]],
           atoms:[{x:140,y:42,r:28,s:'O'},{x:82,y:142,r:28,s:'O'},{x:198,y:142,r:28,s:'O'},{x:140,y:108,r:31,s:'C'}] },
    SO4: { name:'Sulfate', f:'SO<sub>4</sub><sup>2−</sup>', ch:'2−', pos:false,
           bonds:[[140,106,140,38],[140,106,76,126],[140,106,204,126],[140,106,158,156]],
           atoms:[{x:140,y:38,r:26,s:'O'},{x:76,y:126,r:26,s:'O'},{x:204,y:126,r:26,s:'O'},{x:140,y:106,r:34,s:'S'},{x:158,y:156,r:29,s:'O'}] },
    NH4: { name:'Ammonium', f:'NH<sub>4</sub><sup>+</sup>', ch:'+', pos:true,
           bonds:[[140,108,140,44],[140,108,84,128],[140,108,196,128],[140,108,156,154]],
           atoms:[{x:140,y:44,r:22,s:'H'},{x:84,y:128,r:22,s:'H'},{x:196,y:128,r:22,s:'H'},{x:140,y:108,r:34,s:'N'},{x:156,y:154,r:24,s:'H'}] }
  };
  const grads = Object.entries(CPK).map(([k,c]) =>
    `<radialGradient id="${uid}-${k}" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="${c[0]}"/><stop offset="52%" stop-color="${c[1]}"/><stop offset="100%" stop-color="${c[2]}"/></radialGradient>`
  ).join('');
  const ionSvg = k => {
    const d = IONS[k];
    const bCol = d.pos ? '#1b5e20' : '#c8001e';
    const bBg  = d.pos ? '#e8f5e9' : '#fde8eb';
    const lines = d.bonds.map(([x1,y1,x2,y2]) =>
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#94a3b8" stroke-width="11" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>`
    ).join('');
    const spheres = d.atoms.map(a =>
      `<circle cx="${a.x}" cy="${a.y}" r="${a.r}" fill="url(#${uid}-${a.s})" stroke="#1e293b" stroke-width="2.2"/><text x="${a.x}" y="${a.y + a.r*0.34}" text-anchor="middle" font-size="${Math.round(a.r*0.82)}" font-weight="900" fill="${CPK[a.s][3]}">${a.s}</text>`
    ).join('');
    // Subtle square brackets + floating charge badge in top-right
    const br = `<path d="M36 24 H22 V176 H36 M244 24 H258 V176 H244" fill="none" stroke="#475569" stroke-width="4.5" stroke-linecap="round"/>`;
    const ch = `<circle cx="282" cy="34" r="22" fill="${bBg}" stroke="${bCol}" stroke-width="3.5"/><text x="282" y="42" text-anchor="middle" font-size="${d.ch.length>1?23:29}" font-weight="900" fill="${bCol}">${d.ch}</text>`;
    return `<svg viewBox="0 0 314 192" style="width:100%;height:${deck?'165px':'126px'};display:block" role="img" aria-label="3D ball-and-stick model of ${d.name} ion" font-family="Barlow,Arial,sans-serif"><defs>${grads}</defs>${br}${lines}${spheres}${ch}</svg>`;
  };
  const cols = deck ? keys.length : (keys.length === 5 ? 3 : keys.length);
  const gridCss = deck
    ? `display:grid;grid-template-columns:repeat(${cols},1fr);gap:18px;width:100%`
    : `display:flex;flex-wrap:wrap;justify-content:center;gap:12px;width:100%`;
  const cardCss = deck
    ? 'background:#fff;border:2.5px solid #ded8ca;border-radius:14px;padding:12px 10px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px'
    : 'background:#fff;border:2px solid #ded8ca;border-radius:12px;padding:10px 8px;text-align:center;flex:1 1 200px;max-width:255px;display:flex;flex-direction:column;align-items:center;gap:4px';
  el.innerHTML = `<div style="${gridCss}">${keys.map(k => {
    const d = IONS[k], c = d.pos ? '#1b5e20' : '#c8001e';
    return `<div style="${cardCss}">${ionSvg(k)}<div style="font:900 ${deck?30:17}px/1.1 'Barlow',Arial,sans-serif;color:#111">${d.name} <span style="color:${c}">${d.f}</span></div></div>`;
  }).join('')}</div>`;
};

/* ====================== particle simulations ====================== */
function canvasFor(el, w, h){ const c=document.createElement('canvas'); c.width=w; c.height=h; c.className='particles'; el.appendChild(c); return c; }
const STATES = { solid:{k:0.08,g:0,v:0.35}, liquid:{k:0,g:0.12,v:1.6}, gas:{k:0,g:0,v:5.5} };
const CHANGE = { 'solid>liquid':'Melting','liquid>gas':'Boiling / evaporating','gas>liquid':'Condensing','liquid>solid':'Freezing','solid>gas':'Sublimation','gas>solid':'Deposition' };
C['particles'] = el => {
  const W=380, H=320, r=15, cols=6, rows=6, N=cols*rows;
  const controls=el.dataset.controls!=='0', deck=isDeck(el);
  el.style.position='relative';
  if(controls) el.insertAdjacentHTML('beforeend', `<div class="pbtns" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">${['solid','liquid','gas'].map(s=>`<button class="btn" data-st="${s}" style="${deck?'font-size:30px;padding:6px 16px;border-width:4px':''}">${s[0].toUpperCase()+s.slice(1)}</button>`).join('')}<span class="chg" style="font-weight:700;color:var(--acc);align-self:center;${deck?'font-size:34px;':'font-size:18px;'}margin-left:8px"></span></div>`);
  const cv=canvasFor(el,W,H), ctx=cv.getContext('2d');
  if(deck){ cv.style.width='100%'; cv.style.height='auto'; cv.style.border='5px solid #111'; } else { cv.style.width='100%'; cv.style.height='auto'; cv.style.display='block'; cv.style.border='2px solid #111'; if(controls){ cv.style.maxWidth='440px'; cv.style.margin='0 auto'; } }
  let state=el.dataset.state||'solid';
  const sites=[]; const ox=(W-cols*2*r)/2+r, oy=H-rows*2*r+r-2;
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++) sites.push([ox+i*2*r, oy+j*2*r]);
  const P=sites.map(([x,y])=>({x,y,vx:(Math.random()-.5),vy:(Math.random()-.5)}));
  if(state==='gas') P.forEach(p=>{p.x=r+Math.random()*(W-2*r);p.y=r+Math.random()*(H-2*r);});
  const setState=s=>{ const ch=CHANGE[state+'>'+s]; state=s; if(controls){ $$('.pbtns .btn',el).forEach(b=>b.classList.toggle('on',b.dataset.st===s)); $('.chg',el).textContent=ch?('→ '+ch+(['Melting','Boiling / evaporating','Sublimation'].includes(ch)?' (energy in)':' (energy out)')):''; } };
  if(controls) $$('.pbtns .btn',el).forEach(b=>b.onclick=()=>setState(b.dataset.st));
  setState(state); if(controls) $('.chg',el).textContent='';
  el._setState=setState;
  function step(){
    const S=STATES[state];
    P.forEach((p,i)=>{ if(S.k){ p.vx+=(sites[i][0]-p.x)*S.k; p.vy+=(sites[i][1]-p.y)*S.k; p.vx*=0.82; p.vy*=0.82; p.vx+=(Math.random()-.5)*S.v; p.vy+=(Math.random()-.5)*S.v; }
      else { p.vy+=S.g; } });
    for(let a=0;a<N;a++) for(let b=a+1;b<N;b++){ const p=P[a],q=P[b],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy); if(d<2*r&&d>0.01){ const o=(2*r-d)/2,nx=dx/d,ny=dy/d; p.x-=nx*o;p.y-=ny*o;q.x+=nx*o;q.y+=ny*o;
        if(!S.k){ const rv=(q.vx-p.vx)*nx+(q.vy-p.vy)*ny; if(rv<0){ p.vx+=rv*nx;p.vy+=rv*ny;q.vx-=rv*nx;q.vy-=rv*ny; } } } }
    if(!S.k){ let e=0; P.forEach(p=>e+=p.vx*p.vx+p.vy*p.vy); const f=Math.sqrt(S.v*S.v*N/(e||1)); const blend=0.12; P.forEach(p=>{ p.vx*=1+(f-1)*blend; p.vy*=1+(f-1)*blend; if(state==='liquid'){p.vx+=(Math.random()-.5)*0.6;p.vy+=(Math.random()-.5)*0.6;} }); }
    P.forEach(p=>{ p.x+=p.vx; p.y+=p.vy; if(p.x<r){p.x=r;p.vx=Math.abs(p.vx);} if(p.x>W-r){p.x=W-r;p.vx=-Math.abs(p.vx);} if(p.y<r){p.y=r;p.vy=Math.abs(p.vy);} if(p.y>H-r){p.y=H-r;p.vy=-Math.abs(p.vy);} });
  }
  function draw(){ ctx.fillStyle='#fff'; ctx.fillRect(0,0,W,H);
    P.forEach(p=>{ ctx.beginPath(); ctx.arc(p.x,p.y,r-1,0,7); ctx.fillStyle='#4aa3ff'; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle='#0b4f8a'; ctx.stroke(); }); }
  let vis=true; const io=new IntersectionObserver(es=>{vis=es[0].isIntersecting;}); io.observe(cv);
  (function loop(){ if(vis&&cv.offsetParent!==null){ step(); step(); draw(); } requestAnimationFrame(loop); })();
};

C['diffusion-tube'] = el => {
  const deck=isDeck(el), W=deck?900:760, H=deck?190:210;
  const tube=deck ? {x0:70,x1:830,y0:60,y1:130} : {x0:60,x1:700,y0:68,y1:142};
  const bs = deck?'font-size:28px;padding:6px 14px;border-width:4px':'';
  el.insertAdjacentHTML('beforeend', `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px;align-items:center"><button type="button" class="btn go" style="${bs}">▶ Start</button><button type="button" class="btn rs" style="${bs}">Reset</button><span style="display:inline-flex;gap:4px;margin-left:4px">${[['cold','Cold',0.55],['room','Room',1.0],['warm','Warm',1.65]].map(([k,lbl])=>`<button type="button" class="btn tmp${k==='room'?' on':''}" data-t="${k}" style="${bs}">${lbl}</button>`).join('')}</span><span class="msg" style="font-weight:700;color:var(--acc);${deck?'font-size:30px':'font-size:14.5px;flex:1 1 200px'}"></span></div>`);
  const cv=canvasFor(el,W,H), ctx=cv.getContext('2d');
  cv.style.border=deck?'5px solid #111':'2px solid #111';
  cv.style.width='100%'; cv.style.height='auto'; cv.style.display='block';
  const TM = { cold: 0.55, room: 1.0, warm: 1.65 };
  let A=[], B=[], ring=[], running=false, t=0, tMode='room';
  const reset=()=>{ A=[];B=[];ring=[];t=0;running=false; $('.msg',el).textContent=''; $('.go',el).textContent='▶ Start'; draw(); };
  const spawn=()=>{ for(let i=0;i<2;i++){ A.push({x:tube.x0+8,y:tube.y0+8+Math.random()*(tube.y1-tube.y0-16)}); B.push({x:tube.x1-8,y:tube.y0+8+Math.random()*(tube.y1-tube.y0-16)}); } };
  const walk=(p,s)=>{ const k=s*TM[tMode]; p.x+=(Math.random()-.5)*k*2; p.y+=(Math.random()-.5)*k*2; p.x=Math.max(tube.x0+4,Math.min(tube.x1-4,p.x)); p.y=Math.max(tube.y0+4,Math.min(tube.y1-4,p.y)); };
  function step(){ if(t<500) spawn(); t++;
    A.forEach(p=>walk(p,9.0)); B.forEach(p=>walk(p,6.1));   // speed ∝ 1/√M : NH3 (17) vs HCl (36.5)
    for(let i=A.length-1;i>=0;i--){ const a=A[i]; const j=B.findIndex(b=>Math.abs(b.x-a.x)<7&&Math.abs(b.y-a.y)<14); if(j>=0){ ring.push({x:(a.x+B[j].x)/2,y:a.y}); A.splice(i,1); B.splice(j,1);
      if(ring.length===12){ const fr=(ring[0].x-tube.x0)/(tube.x1-tube.x0); $('.msg',el).textContent=`White ring forms ${Math.round(fr*100)}% of the way along: closer to the HCl end.`; } } }
  }
  function draw(){ ctx.clearRect(0,0,W,H); ctx.fillStyle='#fff'; ctx.fillRect(0,0,W,H);
    ctx.fillStyle=tMode==='warm'?'#fff5f0':tMode==='cold'?'#f0f7ff':'#f3f3f3'; ctx.fillRect(tube.x0,tube.y0,tube.x1-tube.x0,tube.y1-tube.y0); ctx.strokeStyle='#111'; ctx.lineWidth=3; ctx.strokeRect(tube.x0,tube.y0,tube.x1-tube.x0,tube.y1-tube.y0);
    const pad=deck?40:34;
    ctx.fillStyle='#ddd'; ctx.fillRect(tube.x0-pad,tube.y0-6,pad,tube.y1-tube.y0+12); ctx.fillRect(tube.x1,tube.y0-6,pad,tube.y1-tube.y0+12);
    ctx.font=deck?'bold 20px Barlow, Arial':'bold 25px Barlow, Arial'; ctx.fillStyle='#111';
    ctx.textAlign='left'; ctx.fillText(deck?'cotton wool soaked in ammonia, NH₃ (Mr 17)':'cotton wool + ammonia, NH₃ (Mᵣ 17)',tube.x0-pad,deck?40:44);
    ctx.textAlign='right'; ctx.fillText(deck?'hydrochloric acid, HCl (Mr 36.5)':'cotton wool + HCl (Mᵣ 36.5)',tube.x1+pad,deck?165:186);
    A.forEach(p=>{ctx.beginPath();ctx.arc(p.x,p.y,4,0,7);ctx.fillStyle='#4aa3ff';ctx.fill();});
    B.forEach(p=>{ctx.beginPath();ctx.arc(p.x,p.y,5,0,7);ctx.fillStyle='#e04848';ctx.fill();});
    ring.forEach(p=>{ctx.beginPath();ctx.arc(p.x,p.y,6,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='#777';ctx.stroke();});
  }
  $('.go',el).onclick=()=>{ running=!running; $('.go',el).textContent=running?'❚❚ Pause':'▶ Start'; };
  $('.rs',el).onclick=reset;
  $$('.tmp',el).forEach(b=>b.onclick=()=>{ tMode=b.dataset.t; $$('.tmp',el).forEach(x=>x.classList.toggle('on',x===b)); draw(); });
  let vis=true; const io=new IntersectionObserver(es=>{vis=es[0].isIntersecting;}); io.observe(cv);
  (function loop(){ if(vis&&running&&cv.offsetParent!==null){ for(let k=0;k<3;k++) step(); draw(); } requestAnimationFrame(loop); })();
  reset();
};

C['dilution'] = el => {
  const n=5, uid='d'+(uidN++); let s='';
  for(let i=0;i<n;i++){ const x=20+i*150, a=Math.pow(0.42,i);
    s+=`<path d="M${x} 40 v120 q0 14 14 14 h82 q14 0 14 -14 v-120" fill="none" stroke="#111" stroke-width="3"/>`;
    s+=`<path d="M${x+2} 70 v90 q0 12 12 12 h82 q12 0 12 -12 v-90 z" fill="rgba(128,0,128,${a.toFixed(3)})"/>`;
    s+=`<text x="${x+55}" y="200" text-anchor="middle" font-size="16" font-family="Barlow,Arial,sans-serif" font-weight="700">${i===0?'start':'×10 dilution'}</text>`;
    if(i<n-1) s+=`<path d="M${x+118} 110 h24" stroke="#8c0013" stroke-width="3" marker-end="url(#dah-${uid})"/>`;
  }
  el.innerHTML=`<svg viewBox="0 0 760 215" role="img" aria-label="Five beakers of potassium manganate(VII) solution, each diluted ten times; the purple colour fades but is still visible"><defs><marker id="dah-${uid}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8c0013"/></marker></defs>${s}</svg>`;
};

C['heating-curve'] = el => {
  const steps = el.dataset.steps==='1'; const ds = i => steps?` data-s="${i}"`:'';
  const X=t=>70+t*6.2, Y=T=>294-(T+25)*1.48;
  const pts=[[0,-22],[9,0],[32,0],[50,100],[78,100],[87,124]];
  const path=pts.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('');
  el.innerHTML=`<svg viewBox="0 0 640 340" role="img" aria-label="Heating curve for water: temperature rises, stays flat at 0 °C while melting, rises, stays flat at 100 °C while boiling, then rises again" font-family="Barlow,Arial,sans-serif">
   <line x1="70" y1="296" x2="622" y2="296" stroke="#111" stroke-width="2.5"/><line x1="70" y1="296" x2="70" y2="18" stroke="#111" stroke-width="2.5"/>
   <text x="612" y="328" text-anchor="end" font-size="15" font-weight="600">time (heating at a steady rate) →</text>
   <text x="20" y="158" font-size="15" font-weight="600" transform="rotate(-90 20 158)" text-anchor="middle">temperature / °C</text>
   <text x="62" y="${(Y(0)+5).toFixed(1)}" text-anchor="end" font-size="14" font-weight="700">0</text><text x="62" y="${(Y(100)+5).toFixed(1)}" text-anchor="end" font-size="14" font-weight="700">100</text>
   <line x1="70" x2="622" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}" stroke="#bbb" stroke-dasharray="4 4"/><line x1="70" x2="622" y1="${Y(100).toFixed(1)}" y2="${Y(100).toFixed(1)}" stroke="#bbb" stroke-dasharray="4 4"/>
   <path d="${path}" fill="none" stroke="var(--acc,#8c0013)" stroke-width="5" stroke-linejoin="round"/>
   <text x="82" y="236" font-size="17" font-weight="800" fill="#1565c0"${ds(1)}>solid</text>
   <g${ds(2)}><text x="${X(20.5).toFixed(1)}" y="${(Y(0)-13).toFixed(1)}" text-anchor="middle" font-size="17" font-weight="800" fill="#111">melting</text><text x="${X(20.5).toFixed(1)}" y="${(Y(0)+20).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="700" fill="#555">(solid + liquid)</text></g>
   <text x="${(X(41)-18).toFixed(1)}" y="${(Y(50)+4).toFixed(1)}" text-anchor="end" font-size="17" font-weight="800" fill="#00838f"${ds(1)}>liquid</text>
   <text x="${X(64).toFixed(1)}" y="${(Y(100)-14).toFixed(1)}" text-anchor="middle" font-size="17" font-weight="800" fill="#111"${ds(3)}>boiling: liquid + gas</text>
   <text x="${(X(82)-10).toFixed(1)}" y="${(Y(118)-4).toFixed(1)}" text-anchor="end" font-size="17" font-weight="800" fill="#c8001e"${ds(1)}>gas</text>
   <g${ds(4)}><rect x="352" y="196" width="260" height="50" rx="8" fill="#fff8e1" stroke="#c0611b" stroke-width="2"/><text x="482" y="217" text-anchor="middle" font-size="13.5" font-weight="700" fill="#333">flat sections: energy breaks forces</text><text x="482" y="235" text-anchor="middle" font-size="13.5" font-weight="700" fill="#333">between particles (temp stays constant)</text></g>
  </svg>`;
};

C['ion-conduction'] = el => {
  const W=600,H=350, deck=isDeck(el); let state=el.dataset.state||'solid', on=false, tick=0;
  const bs=deck?'font-size:28px;padding:6px 14px;border-width:4px':'';
  el.insertAdjacentHTML('beforeend', `<div class="ib" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;align-items:center">${[['solid','Solid'],['molten','Molten'],['aqueous','Dissolved in water']].map(([k,t])=>`<button class="btn st" data-st="${k}" style="${bs}">${t}</button>`).join('')}<button class="btn pw" style="${bs};margin-left:8px">🔋 Connect battery</button></div>`);
  const cv=canvasFor(el,W,H), ctx=cv.getContext('2d'); cv.style.border=deck?'5px solid #111':'2px solid #111'; cv.style.width='100%'; cv.style.height='auto'; cv.style.display='block';
  const box={x0:80,x1:520,y0:70,y1:310};
  const ions=[]; const n=5;
  for(let j=0;j<n;j++) for(let i=0;i<n*2-2;i++){ const plus=(i+j)%2===0; ions.push({q:plus?1:-1,sx:box.x0+70+i*38,sy:box.y0+50+j*38}); }
  ions.forEach(p=>{p.x=p.sx;p.y=p.sy;});
  const water=[...Array(70)].map(()=>({x:box.x0+10+Math.random()*(box.x1-box.x0-20),y:box.y0+10+Math.random()*(box.y1-box.y0-20)}));
  const upd=()=>{ $$('.st',el).forEach(b=>b.classList.toggle('on',b.dataset.st===state)); $('.pw',el).classList.toggle('on',on); };
  $$('.st',el).forEach(b=>b.onclick=()=>{state=b.dataset.st; if(state==='solid') ions.forEach(p=>{p.x=p.sx;p.y=p.sy;}); upd();});
  $('.pw',el).onclick=()=>{on=!on;upd();}; upd();
  const mobile=()=>state!=='solid';
  function step(){ tick++;
    ions.forEach(p=>{
      if(!mobile()){ p.x=p.sx+(Math.random()-.5)*3; p.y=p.sy+(Math.random()-.5)*3; return; }
      // Polarity matches conduct-test: + anode on left, − cathode on right
      // So + cations move RIGHT toward − electrode, − anions move LEFT toward + electrode
      p.x+=(Math.random()-.5)*4.2 + (on ? p.q*1.35 : 0);
      p.y+=(Math.random()-.5)*4.2;
      const rr=p.q>0?9:13, minX=box.x0+18+rr, maxX=box.x1-18-rr;
      // Smooth recycling when reaching target electrode so ions show steady flow rather than jamming
      if (on && p.q>0 && p.x>=maxX) { p.x = minX + Math.random()*32; p.y = box.y0+rr+Math.random()*(box.y1-box.y0-2*rr); }
      else if (on && p.q<0 && p.x<=minX) { p.x = maxX - Math.random()*32; p.y = box.y0+rr+Math.random()*(box.y1-box.y0-2*rr); }
      else { p.x=Math.max(minX,Math.min(maxX,p.x)); }
      p.y=Math.max(box.y0+rr,Math.min(box.y1-rr,p.y));
    });
    if(state==='aqueous') water.forEach(w=>{ w.x+=(Math.random()-.5)*5; w.y+=(Math.random()-.5)*5; w.x=Math.max(box.x0+20,Math.min(box.x1-20,w.x)); w.y=Math.max(box.y0+5,Math.min(box.y1-5,w.y)); });
  }
  function draw(){ ctx.fillStyle='#fff'; ctx.fillRect(0,0,W,H);
    ctx.fillStyle= state==='molten'?'#fff1e0': state==='aqueous'?'#eaf5ff':'#fafafa'; ctx.fillRect(box.x0,box.y0,box.x1-box.x0,box.y1-box.y0);
    ctx.strokeStyle='#111'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(box.x0,box.y0); ctx.lineTo(box.x0,box.y1); ctx.lineTo(box.x1,box.y1); ctx.lineTo(box.x1,box.y0); ctx.stroke();
    ctx.fillStyle='#555'; ctx.fillRect(box.x0+4,box.y0-30,14,box.y1-box.y0-10); ctx.fillRect(box.x1-18,box.y0-30,14,box.y1-box.y0-10);
    // Consistent polarity with conduct-test: + left (red), − right (blue)
    ctx.font='bold 24px Barlow, Arial'; ctx.textAlign='center';
    ctx.fillStyle='#c8001e'; ctx.fillText('+',box.x0+11,box.y0-36);
    ctx.fillStyle='#1565c0'; ctx.fillText('−',box.x1-11,box.y0-36);
    // circuit + bulb
    const lit = on && mobile();
    ctx.strokeStyle = lit ? '#1b5e20' : '#111';
    ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(box.x0+11,box.y0-30); ctx.lineTo(box.x0+11,22); ctx.lineTo(W/2-24,22); ctx.moveTo(W/2+24,22); ctx.lineTo(box.x1-11,22); ctx.lineTo(box.x1-11,box.y0-30); ctx.stroke();
    // Moving electrons in external wire from + anode (left) across top to − cathode (right)
    if (lit) {
      for (let e=0; e<7; e++) {
        const u = ((tick * 0.008 + e / 7) % 1);
        const wx = (box.x0+11) + u * ((box.x1-11) - (box.x0+11));
        if (Math.abs(wx - W/2) > 26) {
          ctx.beginPath(); ctx.arc(wx, 22, 4.2, 0, 7); ctx.fillStyle='#2e7d32'; ctx.fill();
        }
      }
    }
    if(lit){ ctx.beginPath(); ctx.arc(W/2,22,30,0,7); ctx.fillStyle='rgba(255,220,0,.45)'; ctx.fill(); }
    ctx.beginPath(); ctx.arc(W/2,22,15,0,7); ctx.fillStyle=lit?'#ffd400':'#eee'; ctx.fill(); ctx.strokeStyle='#111'; ctx.stroke();
    if(!on){ ctx.fillStyle='#fff'; ctx.fillRect(W/2+60,14,40,16); }
    if(state==='aqueous') water.forEach(w=>{ ctx.beginPath(); ctx.arc(w.x,w.y,4,0,7); ctx.fillStyle='#9cc9f0'; ctx.fill(); });
    ions.forEach(p=>{ const rr=p.q>0?9:13; ctx.beginPath(); ctx.arc(p.x,p.y,rr,0,7); ctx.fillStyle=p.q>0?'#b04dd8':'#2a9d8f'; ctx.fill(); ctx.lineWidth=1.5; ctx.strokeStyle='#111'; ctx.stroke();
      ctx.fillStyle='#fff'; ctx.font='bold '+(p.q>0?13:17)+'px Arial'; ctx.textAlign='center'; ctx.fillText(p.q>0?'+':'−',p.x,p.y+(p.q>0?4.5:6)); });
    ctx.fillStyle='#111'; ctx.font='bold 18px Barlow, Arial'; ctx.textAlign='left';
    ctx.fillText(!on?'Battery off': lit?'Bulb lights: + ions move to (−), − ions move to (+)':'Bulb off: ions are fixed in the lattice', 20, H-10);
  }
  let vis=true; const io=new IntersectionObserver(es=>{vis=es[0].isIntersecting;}); io.observe(cv);
  (function loop(){ if(vis&&cv.offsetParent!==null){ step(); draw(); } requestAnimationFrame(loop); })();
};

/* ====================== charts ====================== */
C['bp-chart'] = el => {
  const uid='bp'+(uidN++);
  const d=[
    {n:1, name:'Methane', f:'CH₄', mr:16, bp:-162, st:'gas'},
    {n:2, name:'Ethane', f:'C₂H₆', mr:30, bp:-89, st:'gas'},
    {n:3, name:'Propane', f:'C₃H₈', mr:44, bp:-42, st:'gas'},
    {n:4, name:'Butane', f:'C₄H₁₀', mr:58, bp:-1, st:'gas'},
    {n:5, name:'Pentane', f:'C₅H₁₂', mr:72, bp:36, st:'liquid'},
    {n:6, name:'Hexane', f:'C₆H₁₄', mr:86, bp:69, st:'liquid'},
  ];
  const mol = (n, cx, cy) => {
    const sp = 21, w = (n-1)*sp, x0 = cx - w/2;
    let g = '';
    for(let i=0;i<n-1;i++) g += `<line x1="${x0+i*sp}" y1="${cy}" x2="${x0+(i+1)*sp}" y2="${cy}" stroke="#222" stroke-width="4"/>`;
    for(let i=0;i<n;i++){
      const x = x0 + i*sp;
      g += `<line x1="${x}" y1="${cy-18}" x2="${x}" y2="${cy+18}" stroke="#666" stroke-width="2.5"/>`;
      if(i===0) g += `<line x1="${x}" y1="${cy}" x2="${x-17}" y2="${cy}" stroke="#666" stroke-width="2.5"/><circle cx="${x-17}" cy="${cy}" r="5.5" fill="#e3f2fd" stroke="#1565c0" stroke-width="1.8"/>`;
      if(i===n-1) g += `<line x1="${x}" y1="${cy}" x2="${x+17}" y2="${cy}" stroke="#666" stroke-width="2.5"/><circle cx="${x+17}" cy="${cy}" r="5.5" fill="#e3f2fd" stroke="#1565c0" stroke-width="1.8"/>`;
      g += `<circle cx="${x}" cy="${cy-18}" r="5.5" fill="#e3f2fd" stroke="#1565c0" stroke-width="1.8"/><circle cx="${x}" cy="${cy+18}" r="5.5" fill="#e3f2fd" stroke="#1565c0" stroke-width="1.8"/>`;
      g += `<circle cx="${x}" cy="${cy}" r="9" fill="#37474f" stroke="#111" stroke-width="2"/>`;
    }
    return g;
  };
  let s = `<defs><marker id="bpa-${uid}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#c8001e"/></marker></defs>`;
  s += `<rect x="6" y="6" width="988" height="488" rx="16" fill="#fff" stroke="#111" stroke-width="4"/>`;
  s += `<path d="M68 398 L920 112" stroke="#c8001e" stroke-width="5" stroke-dasharray="12 8" opacity=".45" marker-end="url(#bpa-${uid})"/>`;
  s += `<text x="500" y="50" text-anchor="middle" font-size="28" font-weight="900" fill="#c8001e">Bigger molecules → stronger intermolecular forces → higher boiling point</text>`;
  s += `<g font-size="18" font-weight="700"><circle cx="48" cy="96" r="7" fill="#37474f" stroke="#111" stroke-width="1.5"/><text x="62" y="102" fill="#333">Carbon</text>`;
  s += `<circle cx="152" cy="96" r="5.5" fill="#e3f2fd" stroke="#1565c0" stroke-width="1.8"/><text x="166" y="102" fill="#333">Hydrogen</text></g>`;
  const xs = [102, 232, 376, 534, 704, 888];
  const ys = [350, 308, 265, 222, 178, 134];
  d.forEach((m, i) => {
    const x = xs[i], y = ys[i], hot = m.bp > 20, col = hot ? '#c8001e' : '#1565c0', bg = hot ? '#fde8eb' : '#e3f2fd';
    s += `<g>`;
    s += mol(m.n, x, y);
    s += `<rect x="${x-54}" y="${y+30}" width="108" height="34" rx="10" fill="${bg}" stroke="${col}" stroke-width="2.5"/>`;
    s += `<text x="${x}" y="${y+54}" text-anchor="middle" font-size="22" font-weight="900" fill="${col}">${m.bp} °C</text>`;
    s += `<text x="${x}" y="${y+86}" text-anchor="middle" font-size="20" font-weight="800" fill="#111">${m.name}</text>`;
    s += `<text x="${x}" y="${y+108}" text-anchor="middle" font-size="16" font-weight="600" fill="#555">${m.f}, Mᵣ ${m.mr}</text>`;
    s += `</g>`;
  });
  s += `<g font-size="18" font-weight="700"><rect x="590" y="452" width="18" height="18" rx="4" fill="#e3f2fd" stroke="#1565c0" stroke-width="2"/><text x="616" y="468" fill="#1565c0">Gas at 20 °C</text>`;
  s += `<rect x="770" y="452" width="18" height="18" rx="4" fill="#fde8eb" stroke="#c8001e" stroke-width="2"/><text x="796" y="468" fill="#c8001e">Liquid at 20 °C</text></g>`;
  el.innerHTML=`<svg viewBox="0 0 1000 500" style="width:100%;height:auto;display:block" role="img" aria-label="Alkane molecules getting visually longer from methane to hexane as boiling points rise from -162 °C to 69 °C" font-family="Barlow,Arial,sans-serif">${s}</svg>`;
};
C['state-triangle'] = el => {
  const steps=el.dataset.steps==='1', ds=i=>steps?` data-s="${i}"`:'', uid='st'+(uidN++);
  const N={S:[150,330],L:[490,330],G:[320,70]};
  const node=(k,t)=>`<g><rect x="${N[k][0]-75}" y="${N[k][1]-34}" width="150" height="68" rx="8" fill="#fff" stroke="#111" stroke-width="4"/><text x="${N[k][0]}" y="${N[k][1]+10}" text-anchor="middle" font-size="28" font-weight="900" font-family="Barlow Condensed,Arial Narrow,sans-serif">${t}</text></g>`;
  const arr=(a,b,off,txt,col,i,lx,ly,anc)=>{ const [x1,y1]=N[a],[x2,y2]=N[b],dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d,px=-uy*off,py=ux*off;
    const sx=x1+ux*92+px, sy=y1+uy*52+py, ex=x2-ux*96+px, ey=y2-uy*56+py;
    return `<g${ds(i)}><line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" stroke="${col}" stroke-width="6" marker-end="url(#${uid}-${col.slice(1)})"/><text x="${lx}" y="${ly}" text-anchor="${anc}" font-size="22" font-weight="800" fill="${col}" font-family="Barlow,Arial,sans-serif">${txt}</text></g>`; };
  const hot='#c8001e', cold='#0b4f8a';
  el.innerHTML=`<svg viewBox="0 0 640 410" role="img" aria-label="Changes of state: melting, freezing, boiling or evaporating, condensing, sublimation and deposition"><defs>${[hot,cold].map(c=>`<marker id="${uid}-${c.slice(1)}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join('')}</defs>
   ${arr('S','L',-16,'melting',hot,1,320,296,'middle')}${arr('L','S',-16,'freezing',cold,1,320,396,'middle')}
   ${arr('L','G',-16,'boiling / evaporating',hot,2,434,185,'start')}${arr('G','L',-16,'condensing',cold,2,434,214,'start')}
   ${arr('S','G',16,'sublimation',hot,3,206,185,'end')}${arr('G','S',16,'deposition',cold,3,206,214,'end')}
   ${node('S','SOLID')}${node('L','LIQUID')}${node('G','GAS')}
   <text x="12" y="24" font-size="18" font-weight="800" fill="${hot}" font-family="Barlow,Arial,sans-serif">red: heat energy in</text><text x="12" y="48" font-size="18" font-weight="800" fill="${cold}" font-family="Barlow,Arial,sans-serif">blue: heat energy out</text></svg>`;
};
/* ---- 1a: interactive live state-change simulations (melt/freeze, boil/condense, evap vs boil) ---- */
C['state-change'] = el => {
  const mode = el.dataset.mode || 'melt', deck = isDeck(el);
  const W = 540, H = 400, r = 14.5, cols = 8, rows = 4, N = cols * rows;
  const bx0 = 112, bx1 = 492, by0 = 56, by1 = 328, bw = bx1 - bx0;
  const bs = deck ? 'font-size:24px;padding:7px 16px;border-width:3.5px;border-radius:10px' : 'font-size:14px;padding:4px 10px;border-radius:6px';
  const cfg = {
    melt: {
      btns:[['solid','❄ Solid (−10 °C)'],['melting','🔥 Melting (0 °C)'],['liquid','💧 Liquid (25 °C)']],
      init:'solid',
      temp:{solid:-10, melting:0, liquid:25},
      tRange:[-20, 40],
      note:{solid:'Particles vibrate in fixed rows (strong forces)', melting:'At 0 °C: particles break free from the edges of the lattice', liquid:'Touching, sliding randomly past each other'}
    },
    boil: {
      btns:[['liquid','💧 Liquid (25 °C)'],['boiling','🔥 Boiling (100 °C)'],['gas','☁ Gas (120 °C)']],
      init:'liquid',
      temp:{liquid:25, boiling:100, gas:120},
      tRange:[0, 140],
      note:{liquid:'Touching and moving randomly around each other', boiling:'At 100 °C: bubbles form throughout as all forces are overcome', gas:'Far apart, moving fast in random straight lines'}
    },
    evap: {
      btns:[['evap','☀ Evaporation (25 °C)'],['boil','🔥 Boiling (100 °C)']],
      init:'evap',
      temp:{evap:25, boil:100},
      tRange:[0, 120],
      note:{evap:'Only the fastest surface particles escape (below 100 °C)', boil:'Bubbles form throughout the whole liquid at 100 °C'}
    }
  }[mode] || {};
  el.insertAdjacentHTML('beforeend', `<div class="scb" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;justify-content:center">${cfg.btns.map(([k,t])=>`<button class="btn" data-m="${k}" style="${bs}">${t}</button>`).join('')}</div>`);
  const cv = canvasFor(el, W, H), ctx = cv.getContext('2d');
  cv.style.border = 'none';
  cv.style.background = 'transparent';
  if(!deck){ cv.style.width='100%'; cv.style.height='auto'; cv.style.display='block'; cv.style.maxWidth='500px'; cv.style.margin='0 auto'; }
  el.insertAdjacentHTML('beforeend', `<div class="scn" style="text-align:center;font-weight:800;color:var(--acc);margin-top:6px;${deck?'font-size:25px;line-height:1.2':'font-size:15px'}"></div>`);
  let st = cfg.init, tick = 0, curTemp = cfg.temp[st];
  const sites = [], ox = (bx0 + bx1)/2 - (cols - 1)*r, oy = by1 - rows*2*r + r - 3;
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){
    const isCore = (j >= 1 && i >= 1 && i <= cols - 2);
    sites.push({x: ox + i*2*r, y: oy + j*2*r, core: isCore});
  }
  const P = sites.map((s, i) => ({x: s.x, y: s.y, vx:(Math.random()-.5)*1.5, vy:(Math.random()-.5)*1.5, esc:false, core:s.core}));
  const bubbles = Array.from({length:7}, (_, k) => ({
    x: bx0 + 36 + k * ((bw - 72)/6),
    y: by1 - 12 - Math.random()*95,
    rad: 4 + (k % 3) * 3.5,
    spd: 1.4 + (k % 3) * 0.55
  }));
  const setSt = s => {
    st = s;
    $$('.scb .btn', el).forEach(b => b.classList.toggle('on', b.dataset.m===s));
    $('.scn', el).textContent = cfg.note[s] || '';
    P.forEach((p, i) => {
      p.esc = (s === 'gas');
      if(s === 'gas'){
        p.x = bx0 + r + 4 + Math.random()*(bw - 2*r - 8);
        p.y = by0 + r + 4 + Math.random()*(by1 - by0 - 2*r - 8);
        const ang = Math.random()*Math.PI*2, spd = 3.2 + Math.random()*2.2;
        p.vx = Math.cos(ang)*spd; p.vy = Math.sin(ang)*spd;
      } else if(s === 'solid'){
        p.x = sites[i].x; p.y = sites[i].y; p.vx = 0; p.vy = 0;
      } else if(s === 'melting'){
        if(p.core){ p.x = sites[i].x; p.y = sites[i].y; p.vx = 0; p.vy = 0; }
      }
    });
  };
  $$('.scb .btn', el).forEach(b => b.onclick = () => setSt(b.dataset.m));
  setSt(st);

  function drawSphere(x, y, rad, hot){
    const g = ctx.createRadialGradient(x - rad*0.32, y - rad*0.34, rad*0.1, x, y, rad);
    if(hot){ g.addColorStop(0, '#ffe0b2'); g.addColorStop(0.45, '#ff7043'); g.addColorStop(1, '#c62828'); }
    else if(st === 'solid' || (st === 'melting' && !hot)){
      g.addColorStop(0, '#e3f2fd'); g.addColorStop(0.45, '#42a5f5'); g.addColorStop(1, '#1565c0');
    } else {
      g.addColorStop(0, '#b2ebf2'); g.addColorStop(0.5, '#26c6da'); g.addColorStop(1, '#00838f');
    }
    ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI*2);
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = hot ? '#8e0000' : '#0b4f8a'; ctx.stroke();
  }

  function step(){
    tick++;
    const targetT = cfg.temp[st] ?? 20;
    curTemp += (targetT - curTemp) * 0.08;
    const surfY = by1 - rows*2*r - 12;
    P.forEach((p, i) => {
      if(st === 'solid'){
        p.vx += (sites[i].x - p.x)*0.18 + (Math.random()-.5)*0.45;
        p.vy += (sites[i].y - p.y)*0.18 + (Math.random()-.5)*0.45;
        p.vx *= 0.72; p.vy *= 0.72;
      } else if(st === 'melting'){
        if(p.core){
          p.vx += (sites[i].x - p.x)*0.12 + (Math.random()-.5)*1.2;
          p.vy += (sites[i].y - p.y)*0.12 + (Math.random()-.5)*1.2;
          p.vx *= 0.78; p.vy *= 0.78;
        } else {
          p.vy += 0.13; p.vx += (Math.random()-.5)*0.7; p.vx *= 0.96;
        }
      } else if(st === 'liquid'){
        p.vy += 0.16; p.vx += (Math.random()-.5)*0.55; p.vy += (Math.random()-.5)*0.25; p.vx *= 0.96;
      } else if(st === 'evap'){
        if(p.esc){
          p.vy -= 0.05; p.vx += (Math.random()-.5)*0.4;
          if(p.y < by0 + r){ p.esc = false; p.y = by1 - r - 4; p.x = bx0 + r + Math.random()*(bw - 2*r); p.vy = 0; }
        } else {
          p.vy += 0.16; p.vx += (Math.random()-.5)*0.45; p.vx *= 0.96;
          if(p.y < surfY + 26 && Math.random() < 0.008){ p.esc = true; p.vy = -3.4; }
        }
      } else if(st === 'boiling' || st === 'boil'){
        if(p.esc){
          p.vy -= 0.08; p.vx += (Math.random()-.5)*0.9;
          if(p.y < by0 + r){ p.esc = false; p.y = by1 - r - 4; p.x = bx0 + r + Math.random()*(bw - 2*r); p.vy = 0; }
        } else {
          p.vy += 0.14; p.vx += (Math.random()-.5)*1.1; p.vy += (Math.random()-.5)*0.75; p.vx *= 0.95;
          if(Math.random() < 0.022){ p.esc = true; p.vy = -4.2 - Math.random()*1.2; }
        }
      } else {
        // gas: straight-line high-speed motion with elastic bounces
        const v = Math.hypot(p.vx, p.vy);
        if(v < 3.4){ const a = Math.random()*Math.PI*2; p.vx = Math.cos(a)*4.6; p.vy = Math.sin(a)*4.6; }
      }
    });
    for(let a=0; a<N; a++) for(let b=a+1; b<N; b++){
      const p = P[a], q = P[b], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy);
      if(d < 2*r && d > 0.01){
        const o = (2*r - d)/2, nx = dx/d, ny = dy/d;
        const pFix = st==='solid' || (st==='melting' && p.core), qFix = st==='solid' || (st==='melting' && q.core);
        if(!pFix && !qFix){ p.x -= nx*o; p.y -= ny*o; q.x += nx*o; q.y += ny*o; }
        else if(!pFix){ p.x -= nx*o*2; p.y -= ny*o*2; }
        else if(!qFix){ q.x += nx*o*2; q.y += ny*o*2; }
        if(!pFix && !qFix){
          const rv = (q.vx - p.vx)*nx + (q.vy - p.vy)*ny;
          if(rv < 0){ const rest = st==='gas' ? 1.0 : 0.72; p.vx += rv*nx*rest; p.vy += rv*ny*rest; q.vx -= rv*nx*rest; q.vy -= rv*ny*rest; }
        }
      }
    }
    const maxV = st==='gas' ? 5.6 : (st==='boiling'||st==='boil') ? 3.8 : st==='evap' ? 2.8 : 2.1;
    P.forEach(p => {
      const v = Math.hypot(p.vx, p.vy);
      if(v > maxV && !p.esc){ p.vx *= maxV/v; p.vy *= maxV/v; }
      p.x += p.vx; p.y += p.vy;
      if(p.x < bx0 + r + 3){ p.x = bx0 + r + 3; p.vx = Math.abs(p.vx); }
      if(p.x > bx1 - r - 3){ p.x = bx1 - r - 3; p.vx = -Math.abs(p.vx); }
      if(p.y < by0 + r + 3){ p.y = by0 + r + 3; p.vy = Math.abs(p.vy); }
      if(p.y > by1 - r - 3){ p.y = by1 - r - 3; p.vy = -Math.abs(p.vy)*0.5; }
    });
    if(st==='boiling'||st==='boil'){
      bubbles.forEach(b => {
        b.y -= b.spd;
        b.rad = Math.min(13, b.rad + 0.045);
        if(b.y < surfY + 8){ b.y = by1 - 10; b.x = bx0 + 30 + Math.random()*(bw - 60); b.rad = 3.5 + Math.random()*3.5; }
      });
    }
  }

  function drawThermometer(){
    const tx = 48, topY = 70, botY = 288, [lo, hi] = cfg.tRange;
    const frac = Math.max(0, Math.min(1, (curTemp - lo)/(hi - lo)));
    const mercY = botY - frac*(botY - topY - 12);
    // Stem
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(tx - 11, topY, 22, botY - topY + 12, 11); ctx.fill(); ctx.stroke();
    // Tick marks
    ctx.strokeStyle = '#666'; ctx.lineWidth = 2;
    for(let k=0; k<=4; k++){ const yy = topY + 14 + k*((botY - topY - 24)/4); ctx.beginPath(); ctx.moveTo(tx + 11, yy); ctx.lineTo(tx + 19, yy); ctx.stroke(); }
    // Liquid column
    const hot = curTemp >= (mode==='melt' ? 0 : 90);
    ctx.fillStyle = hot ? '#e53935' : '#1e88e5';
    ctx.fillRect(tx - 5, mercY, 10, botY - mercY + 12);
    // Bulb
    ctx.beginPath(); ctx.arc(tx, botY + 18, 20, 0, Math.PI*2); ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = '#111'; ctx.stroke();
    // Numeric readout pill
    const lbl = Math.round(curTemp) + ' °C';
    ctx.fillStyle = hot ? '#fde8eb' : '#e3f2fd'; ctx.strokeStyle = hot ? '#c8001e' : '#1565c0'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(8, 12, 82, 40, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = hot ? '#c8001e' : '#1565c0'; ctx.font = '900 22px Barlow,Arial,sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(lbl, 49, 40);
  }

  function drawBurner(){
    const cx = (bx0 + bx1)/2, yBase = by1 + 60;
    if(st === 'melting' || st === 'boiling' || st === 'boil'){
      // Gauze / support bar
      ctx.strokeStyle = '#455a64'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(bx0 - 6, by1 + 6); ctx.lineTo(bx1 + 6, by1 + 6); ctx.stroke();
      // Animated flickering Bunsen flames (3 cones across base)
      const count = (st === 'melting') ? 1 : 3;
      for(let k=0; k<count; k++){
        const fx = count===1 ? cx : cx + (k - 1)*72;
        const wob = Math.sin(tick*0.28 + k*2)*3.5;
        ctx.fillStyle = '#ff8f00';
        ctx.beginPath(); ctx.moveTo(fx - 18, yBase); ctx.quadraticCurveTo(fx - 16, yBase - 26, fx + wob, yBase - 46); ctx.quadraticCurveTo(fx + 16, yBase - 26, fx + 18, yBase); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#2979ff';
        ctx.beginPath(); ctx.moveTo(fx - 9, yBase); ctx.quadraticCurveTo(fx - 8, yBase - 14, fx + wob*0.5, yBase - 28); ctx.quadraticCurveTo(fx + 8, yBase - 14, fx + 9, yBase); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#c8001e'; ctx.font = '900 21px Barlow,Arial,sans-serif'; ctx.textAlign = 'right';
      ctx.fillText('Heat energy IN ↑', bx1, yBase - 6);
    } else if(st === 'solid'){
      ctx.fillStyle = '#e3f2fd'; ctx.strokeStyle = '#1565c0'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(bx0 + 30, by1 + 14, bw - 60, 38, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1565c0'; ctx.font = '900 21px Barlow,Arial,sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('❄ Below melting point (0 °C)', cx, by1 + 40);
    } else if(st === 'gas'){
      ctx.fillStyle = '#fde8eb'; ctx.strokeStyle = '#c8001e'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(bx0 + 30, by1 + 14, bw - 60, 38, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c8001e'; ctx.font = '900 21px Barlow,Arial,sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('Sealed hot container (>100 °C)', cx, by1 + 40);
    }
  }

  function draw(){
    ctx.clearRect(0, 0, W, H);
    const surfY = by1 - rows*2*r - 12;
    // Beaker glass interior
    ctx.fillStyle = st==='gas' ? '#fff8f6' : '#f8fcff';
    ctx.beginPath(); ctx.roundRect(bx0, by0, bw, by1 - by0, [6, 6, 22, 22]); ctx.fill();
    // Liquid shading + wavy meniscus
    if(st==='liquid'||st==='evap'||st==='boiling'||st==='boil'||st==='melting'){
      ctx.save();
      ctx.beginPath(); ctx.roundRect(bx0 + 2, by0 + 2, bw - 4, by1 - by0 - 4, [4, 4, 20, 20]); ctx.clip();
      ctx.fillStyle = st==='melting' ? 'rgba(66,165,245,.15)' : 'rgba(38,198,218,.16)';
      ctx.beginPath(); ctx.moveTo(bx0, by1); ctx.lineTo(bx0, surfY);
      for(let x = bx0; x <= bx1; x += 20){
        const amp = (st==='boiling'||st==='boil') ? 4.5 : 2;
        ctx.lineTo(x, surfY + Math.sin(x*0.04 + tick*0.12)*amp);
      }
      ctx.lineTo(bx1, by1); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#0288d1'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
    }
    // Rising steam bubbles during boiling
    if(st==='boiling'||st==='boil'){
      bubbles.forEach(b => {
        ctx.beginPath(); ctx.arc(b.x + Math.sin(tick*0.14 + b.y*0.08)*4, b.y, b.rad, 0, Math.PI*2);
        ctx.fillStyle = 'rgba(255,255,255,.82)'; ctx.fill();
        ctx.strokeStyle = '#0277bd'; ctx.lineWidth = 2; ctx.stroke();
      });
    }
    // Particles
    P.forEach(p => {
      const isHot = p.esc || st === 'gas';
      drawSphere(p.x, p.y, r - 0.8, isHot);
    });
    // Crisp glass beaker outline (open top unless gas)
    ctx.strokeStyle = '#111'; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
    ctx.beginPath();
    if(st === 'gas'){
      ctx.roundRect(bx0, by0, bw, by1 - by0, [10, 10, 22, 22]);
    } else {
      ctx.moveTo(bx0 - 10, by0); ctx.lineTo(bx0, by0 + 8);
      ctx.lineTo(bx0, by1 - 22); ctx.quadraticCurveTo(bx0, by1, bx0 + 22, by1);
      ctx.lineTo(bx1 - 22, by1); ctx.quadraticCurveTo(bx1, by1, bx1, by1 - 22);
      ctx.lineTo(bx1, by0 + 8); ctx.lineTo(bx1 + 10, by0);
    }
    ctx.stroke();
    // Subtle beaker graduation lines on right glass wall
    ctx.strokeStyle = 'rgba(17,17,17,.28)'; ctx.lineWidth = 2.5;
    for(let g=1; g<=4; g++){
      const gy = by1 - g*52;
      ctx.beginPath(); ctx.moveTo(bx1 - (g%2?22:14), gy); ctx.lineTo(bx1 - 4, gy); ctx.stroke();
    }
    // Top status pill inside frame
    const badge = st==='melting' ? 'Ice lattice + liquid water at 0 °C'
      : (st==='boiling'||st==='boil') ? 'Bubbles throughout liquid at 100 °C'
      : st==='evap' ? 'Surface escape only (<100 °C)'
      : st==='gas' ? 'Fast random collisions'
      : st==='solid' ? 'Fixed regular lattice'
      : 'Touching, sliding freely';
    ctx.fillStyle = '#111'; ctx.font = '800 20px Barlow,Arial,sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(badge, (bx0 + bx1)/2, 34);
    drawThermometer();
    drawBurner();
  }
  let vis=true; const io=new IntersectionObserver(es=>{vis=es[0].isIntersecting;}); io.observe(cv);
  (function loop(){ if(vis&&cv.offsetParent!==null){ step(); draw(); } requestAnimationFrame(loop); })();
};
/* ---- 1a: States of Matter & Heating/Cooling Lab (misconception-proof SLG: constant particle colour/size, empty space, PhET-style Flame/Ice bucket, live heating/cooling curve, hidden gear popover for atom count/size + spatial grid) ---- */
C['heat-state'] = el => {
  const deck = isDeck(el);
  const compact = el.dataset.compact === '1';
  const initPreset = el.dataset.init || 'solid'; // 'solid' | 'melt' | 'boil' | 'liquid' | 'gas'
  el.classList.add('nonav');
  el.addEventListener('click', e => e.stopPropagation());
  el.style.cssText += `display:flex;flex-direction:column;gap:${deck?8:7}px;width:100%;height:100%;min-height:0;font-family:Barlow,Arial,sans-serif`;

  const bSt = deck
    ? 'font:700 28px/1.05 Barlow,Arial,sans-serif;padding:6px 13px;border:3px solid #111;border-radius:8px;background:#fff;color:#111;cursor:pointer'
    : 'font:700 13.5px/1.1 Barlow,Arial,sans-serif;padding:5px 10px;border:2px solid #111;border-radius:6px;background:#fff;color:#111;cursor:pointer';
  const gridCols = compact ? '1fr' : (deck ? '1.16fr 0.84fr' : 'repeat(auto-fit,minmax(290px,1fr))');

  const topBarHtml = compact ? '' : `
    <div style="display:flex;flex-wrap:wrap;gap:${deck?8:6}px;align-items:center">
      <button type="button" class="hs-sub" data-s="water" style="${bSt}">Water (H₂O)</button>
      <button type="button" class="hs-sub" data-s="co2" style="${bSt}">Dry ice (CO₂)</button>
      <span style="width:1px;height:20px;background:#ccc5b5;margin:0 2px"></span>
      <button type="button" class="hs-jmp" data-j="solid" style="${bSt}">Solid</button>
      <button type="button" class="hs-jmp" data-j="liquid" style="${bSt}">Liquid</button>
      <button type="button" class="hs-jmp" data-j="gas" style="${bSt}">Gas</button>
      <label style="margin-left:auto;display:inline-flex;align-items:center;gap:6px;font-weight:700;font-size:${deck?28:13.5}px;color:#333;cursor:pointer">
        <input class="hs-att" type="checkbox" style="width:${deck?24:15}px;height:${deck?24:15}px;accent-color:#111;cursor:pointer">
        Attractions
      </label>
    </div>`;

  const rightColHtml = compact ? '' : `
      <div style="display:flex;flex-direction:column;gap:${deck?8:7}px;min-height:0">
        <div style="display:flex;flex-direction:column;gap:4px;flex:1;min-height:0">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
            <span style="font-size:${deck?28:12.5}px;font-weight:800;color:#333">Temperature vs time</span>
            <button type="button" class="hs-clr" style="font:700 ${deck?28:12}px/1 Barlow,Arial,sans-serif;padding:${deck?'4px 10px':'3px 8px'};border:${deck?2.5:1.5}px solid #888;border-radius:6px;background:#fff;color:#333;cursor:pointer">Clear</button>
          </div>
          <div style="border:${deck?2.5:1.5}px solid #c9c3b4;border-radius:8px;overflow:hidden;background:#fff;flex:1;min-height:0;display:flex">
            <canvas class="hs-gr" style="display:block;width:100%;height:100%;${deck?'':'aspect-ratio:360/205'}"></canvas>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:${deck?10:8}px">
          <div>
            <div style="display:flex;justify-content:space-between;font-size:${deck?28:12.5}px;font-weight:700"><span>Kinetic energy</span><span class="hs-kp" style="color:#c8001e">0%</span></div>
            <div style="height:${deck?12:7}px;background:#e4dfd2;border-radius:99px;overflow:hidden;margin-top:3px"><div class="hs-kb" style="height:100%;width:0%;background:#c8001e;transition:width .12s"></div></div>
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;font-size:${deck?28:12.5}px;font-weight:700"><span class="hs-fl">Forces</span><span class="hs-fp" style="color:#155a9c">0%</span></div>
            <div style="height:${deck?12:7}px;background:#e4dfd2;border-radius:99px;overflow:hidden;margin-top:3px"><div class="hs-fb" style="height:100%;width:0%;background:#155a9c;transition:width .12s"></div></div>
          </div>
        </div>
        <div class="hs-cap" style="padding:${deck?'8px 12px':'7px 10px'};border-radius:7px;border-left:5px solid #155a9c;background:#eef5fc;font-size:${deck?28:13.5}px;line-height:1.25"></div>
      </div>`;

  const popFs = deck ? '28px' : '12.5px';
  el.innerHTML = `${topBarHtml}
    <div style="display:grid;grid-template-columns:${gridCols};gap:${deck?14:12}px;flex:1;min-height:0;align-items:stretch">
      <div style="display:flex;flex-direction:column;gap:${deck?8:6}px;min-height:0">
        <div style="position:relative;border:${deck?3:2}px solid #111;border-radius:9px;overflow:hidden;background:#f8f7f3;flex:1;min-height:0;display:flex">
          <canvas class="hs-cv" style="display:block;width:100%;height:100%;${deck?'':'aspect-ratio:540/405'}"></canvas>
          <button type="button" class="hs-gear" title="Particle count & size settings" aria-label="Particle count and size settings" style="position:absolute;top:6px;right:6px;z-index:5;width:${deck?42:26}px;height:${deck?42:26}px;border-radius:6px;border:1.5px solid rgba(15,23,42,.25);background:rgba(255,255,255,.78);color:#334155;font-size:${deck?28:14}px;line-height:1;cursor:pointer;opacity:.52;transition:opacity .15s">⚙</button>
          <div class="hs-pop" style="display:none;position:absolute;top:${deck?52:36}px;right:6px;z-index:6;width:${deck?360:226}px;background:rgba(255,255,255,.97);border:2px solid #111;border-radius:9px;padding:${deck?'12px 14px':'9px 11px'};box-shadow:0 6px 18px rgba(0,0,0,.18);font-size:${popFs};color:#111;flex-direction:column;gap:${deck?9:7}px">
            <div style="display:flex;justify-content:space-between;align-items:center;font-weight:800">
              <span>Atoms &amp; size</span>
              <span class="hs-fps" style="font-family:ui-monospace,Consolas,monospace;font-size:${deck?28:11.5}px;padding:1px 6px;border-radius:4px;background:#dcfce7;color:#14532d">60 FPS</span>
            </div>
            <label style="display:flex;flex-direction:column;gap:2px;font-weight:700">
              <span style="display:flex;justify-content:space-between"><span>Atoms</span><b class="hs-nv" style="color:#155a9c">32</b></span>
              <input class="hs-nr" type="range" min="12" max="350" step="2" value="32" style="width:100%;accent-color:#155a9c;cursor:pointer">
            </label>
            <label style="display:flex;flex-direction:column;gap:2px;font-weight:700">
              <span style="display:flex;justify-content:space-between"><span>Atom radius</span><b class="hs-rv" style="color:#155a9c">10.5 px</b></span>
              <input class="hs-rr" type="range" min="3.5" max="18" step="0.5" value="10.5" style="width:100%;accent-color:#155a9c;cursor:pointer">
            </label>
            <button type="button" class="hs-drst" style="font:700 ${deck?28:12}px/1 Barlow,Arial,sans-serif;padding:${deck?'7px 10px':'5px 8px'};border:1.5px solid #888;border-radius:6px;background:#f8f7f3;color:#111;cursor:pointer">Reset defaults (32 · 10.5 px)</button>
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:${deck?8:6}px">
          <button type="button" class="hs-cool" style="${bSt};background:#0b6bcb;border-color:#0b6bcb;color:#fff">🧊 Ice</button>
          <input class="hs-rate" type="range" min="-100" max="100" step="5" value="0" aria-label="Cool with ice (left) or heat with flame (right)" style="flex:1 1 110px;accent-color:#111;cursor:pointer;background:linear-gradient(90deg,#bae6fd 0%,#e5e7eb 50%,#fecaca 100%);border-radius:99px;height:${deck?12:8}px">
          <button type="button" class="hs-heat" style="${bSt};background:#c8001e;border-color:#c8001e;color:#fff">🔥 Heat</button>
          <button type="button" class="hs-stop" style="${bSt}" title="Hold temperature">⏸</button>
        </div>
        ${compact ? `<div class="hs-cap" style="padding:${deck?'8px 12px':'6px 10px'};border-radius:7px;border-left:5px solid #155a9c;background:#eef5fc;font-size:${deck?28:13.5}px;line-height:1.25"></div>` : ''}
      </div>${rightColHtml}
    </div>`;

  const cv = $('.hs-cv', el), ctx = cv.getContext('2d');
  const gr = $('.hs-gr', el), gctx = gr ? gr.getContext('2d') : null;
  const rateSlider = $('.hs-rate', el), attChk = $('.hs-att', el);
  const heatBtn = $('.hs-heat', el), coolBtn = $('.hs-cool', el), stopBtn = $('.hs-stop', el), clrBtn = $('.hs-clr', el);
  const kb = $('.hs-kb', el), kp = $('.hs-kp', el), fb = $('.hs-fb', el), fp = $('.hs-fp', el), fl = $('.hs-fl', el), cap = $('.hs-cap', el);
  const liqJmp = $('.hs-jmp[data-j="liquid"]', el);
  const gearBtn = $('.hs-gear', el), popEl = $('.hs-pop', el), fpsEl = $('.hs-fps', el);
  const nrEl = $('.hs-nr', el), nvEl = $('.hs-nv', el), rrEl = $('.hs-rr', el), rvEl = $('.hs-rv', el), drstBtn = $('.hs-drst', el);

  const CW = 540, CH = 405;
  // Sealed glass vessel interior (pure empty space — never tinted blue, zero text inside!)
  const VX0 = 96, VX1 = 496, VY0 = 26, VY1 = 288, VW = VX1 - VX0, VH = VY1 - VY0;

  let N = 32, R = 10.5;
  let sites = [], meltOrder = [], boilRank = [], P = [];

  let subst = 'water';
  let E = 12;
  let rate = 0;
  let showAtt = false;
  let popOpen = false;
  let clock = 0;
  let solidPhase = 0;
  let liqPhase = 0;
  let graphPts = [];
  let graphT = 0;
  let lastGraphT = -1;

  const stateAt = (eVal, s) => {
    if (s === 'co2') {
      if (eVal < 30) return { T: -120 + (eVal / 30) * 42, phase: 'solid', plateau: false, meltF: 0, boilF: 0, subF: 0 };
      if (eVal <= 70) return { T: -78, phase: 'subliming', plateau: true, meltF: 0, boilF: 0, subF: (eVal - 30) / 40 };
      return { T: -78 + ((eVal - 70) / 30) * 98, phase: 'gas', plateau: false, meltF: 1, boilF: 1, subF: 1 };
    }
    if (eVal < 18) return { T: -30 + (eVal / 18) * 30, phase: 'solid', plateau: false, meltF: 0, boilF: 0, subF: 0 };
    if (eVal <= 36) return { T: 0, phase: 'melting', plateau: true, meltF: (eVal - 18) / 18, boilF: 0, subF: 0 };
    if (eVal < 60) return { T: ((eVal - 36) / 24) * 100, phase: 'liquid', plateau: false, meltF: 1, boilF: 0, subF: 0 };
    if (eVal <= 84) return { T: 100, phase: 'boiling', plateau: true, meltF: 1, boilF: (eVal - 60) / 24, subF: 0 };
    return { T: 100 + ((eVal - 84) / 16) * 40, phase: 'gas', plateau: false, meltF: 1, boilF: 1, subF: 1 };
  };

  // Dynamically build centred hex-packed lattice & particle array for any (N, R)
  const rebuildParticles = keepState => {
    const DX = R * 2.08, DY = R * 1.82;
    const maxCols = Math.max(2, Math.floor((VW - 2 * R - 8) / DX));
    let cols = Math.min(maxCols, Math.max(2, Math.round(Math.sqrt(N * 1.85))));
    let rows = Math.ceil(N / cols);
    if (rows * DY > VH - 2 * R - 8) {
      cols = maxCols;
      rows = Math.ceil(N / cols);
    }
    const blockW = (cols - 1) * DX + (rows > 1 ? DX * 0.5 : 0);
    const blockX0 = Math.max(VX0 + R + 2, VX0 + (VW - blockW) / 2);

    sites = [];
    for (let idx = 0; idx < N; idx++) {
      const row = Math.floor(idx / cols);
      const col = idx % cols;
      const sx = Math.min(VX1 - R - 2, blockX0 + col * DX + (row % 2 ? DX * 0.5 : 0));
      const sy = Math.max(VY0 + R + 2, VY1 - R - 1 - row * DY);
      const edgeScore = row * 2.2 + Math.abs(col - (cols - 1) / 2) * 0.65;
      sites.push({ x: sx, y: sy, row, col, edgeScore });
    }
    const meltRank = sites.map((s, i) => ({ i, sc: s.edgeScore + (i % 3) * 0.08 })).sort((a, b) => b.sc - a.sc);
    meltOrder = new Array(N);
    meltRank.forEach((o, r) => { meltOrder[o.i] = r; });

    const boilOrder = [...Array(N)].map((_, i) => i).sort((a, b) => Math.sin(a * 12.9898) - Math.sin(b * 12.9898));
    boilRank = new Array(N);
    boilOrder.forEach((idx, r) => { boilRank[idx] = r; });

    const st = stateAt(E, subst);
    const liqCols = Math.max(2, Math.floor((VW - 2 * R - 6) / (R * 2.12)));
    P = sites.map((s, idx) => {
      let role = 'solid';
      if (keepState) {
        if (subst === 'co2') role = ((meltOrder[idx] + 0.5) / N <= st.subF) ? 'gas' : 'solid';
        else if ((boilRank[idx] + 0.5) / N <= st.boilF) role = 'gas';
        else if ((meltOrder[idx] + 0.5) / N <= st.meltF) role = 'liquid';
      }
      if (role === 'solid') {
        return { i: idx, x: s.x, y: s.y, vx: 0, vy: 0, role: 'solid', evap: false, evapTimer: 0, ph: idx * 1.91 };
      }
      if (role === 'liquid') {
        const lRow = Math.floor(idx / liqCols), lCol = idx % liqCols;
        const lx = Math.min(VX1 - R - 2, VX0 + R + 4 + lCol * (R * 2.12) + (lRow % 2 ? R * 0.9 : 0));
        const ly = Math.max(VY0 + R + 2, VY1 - R - 2 - lRow * (R * 1.85));
        const a = Math.random() * 6.283;
        return { i: idx, x: lx, y: ly, vx: Math.cos(a) * 80, vy: Math.sin(a) * 45, role: 'liquid', evap: false, evapTimer: 0, ph: idx * 1.91 };
      }
      const a2 = Math.random() * 6.283;
      return {
        i: idx,
        x: VX0 + R + 6 + Math.random() * Math.max(10, VW - 2 * R - 12),
        y: VY0 + R + 6 + Math.random() * Math.max(10, VH - 2 * R - 12),
        vx: Math.cos(a2) * 195, vy: Math.sin(a2) * 195,
        role: 'gas', evap: false, evapTimer: 0, ph: idx * 1.91
      };
    });
  };

  const setRate = r => {
    rate = Math.max(-1, Math.min(1, r));
    rateSlider.value = String(Math.round(rate * 100));
    heatBtn.style.outline = rate > 0.05 ? '3px solid #f59e0b' : 'none';
    coolBtn.style.outline = rate < -0.05 ? '3px solid #38bdf8' : 'none';
    updateUI();
  };

  const resetGraph = () => {
    const st = stateAt(E, subst);
    graphT = 0; lastGraphT = 0;
    graphPts = [{ t: 0, T: st.T, dir: 0 }];
  };

  const snapState = kind => {
    setRate(0);
    if (kind === 'melt') { E = 13; }
    else if (kind === 'boil') { E = 55; }
    else {
      if (subst === 'co2' && kind === 'liquid') kind = 'gas';
      E = subst === 'co2'
        ? (kind === 'solid' ? 18 : 85)
        : (kind === 'solid' ? 12 : kind === 'liquid' ? 48 : 92);
    }
    rebuildParticles(true);
    resetGraph();
    updateUI();
  };

  const updateUI = () => {
    const st = stateAt(E, subst);
    const cool = rate < -0.05, heat = rate > 0.05;
    $$('.hs-sub', el).forEach(b => {
      const on = b.dataset.s === subst;
      b.style.background = on ? '#111' : '#fff';
      b.style.color = on ? '#fff' : '#111';
    });
    if (liqJmp) liqJmp.style.display = subst === 'co2' ? 'none' : '';
    $$('.hs-jmp', el).forEach(b => {
      const on = (b.dataset.j === st.phase);
      b.style.background = on ? '#155a9c' : '#fff';
      b.style.borderColor = on ? '#155a9c' : '#111';
      b.style.color = on ? '#fff' : '#111';
    });

    if (kb && fb) {
      let kPct = 0, fPct = 0;
      const activeChange = (heat && E < 99.9) || (cool && E > 0.1);
      if (activeChange) {
        kPct = st.plateau ? 0 : 100;
        fPct = st.plateau ? 100 : 0;
      }
      kb.style.width = kPct + '%'; kp.textContent = kPct + '%';
      fb.style.width = fPct + '%'; fp.textContent = fPct + '%';
      fl.textContent = cool ? 'Forming forces' : 'Forces';
    }

    const tStr = Math.round(st.T) + ' °C';
    let msg = '', col = '#155a9c', bg = '#eef5fc';
    if (st.phase === 'solid') {
      col = '#155a9c'; bg = '#eef5fc';
      msg = `<b>Solid (${tStr}):</b> Regular rows, fixed shape — particles vibrate continuously in place.`;
    } else if (st.phase === 'melting') {
      col = '#b45309'; bg = '#fff7ed';
      msg = cool
        ? `<b>Freezing (${tStr}):</b> Temp stays constant as particles lock back into fixed rows.`
        : `<b>Melting (${tStr}):</b> Temp stays constant while energy overcomes forces of attraction.`;
    } else if (st.phase === 'liquid') {
      col = '#0f766e'; bg = '#ecfdf5';
      msg = `<b>Liquid (${tStr}):</b> Closely packed and touching, sliding randomly to fill the bottom.`;
    } else if (st.phase === 'boiling') {
      col = '#c8001e'; bg = '#fef2f2';
      msg = cool
        ? `<b>Condensing (${tStr}):</b> Temp stays constant as gas slows and clumps into a liquid.`
        : `<b>Boiling (${tStr}):</b> Temp stays constant as energy breaks remaining forces throughout.`;
    } else if (st.phase === 'subliming') {
      col = '#6d28d9'; bg = '#f5f3ff';
      msg = cool
        ? `<b>Deposition (${tStr}):</b> CO₂ gas locks straight back into solid dry ice.`
        : `<b>Sublimation (${tStr}):</b> Dry ice jumps straight from solid to gas at −78 °C.`;
    } else {
      col = '#c8001e'; bg = '#fef2f2';
      msg = `<b>Gas (${tStr}):</b> Fast random straight-line motion filling the entire container.`;
    }
    if (showAtt) msg += ' <span style="color:#475569">(Dashed lines = weak intermolecular forces, not covalent bonds.)</span>';
    cap.style.borderLeftColor = col;
    cap.style.background = bg;
    cap.innerHTML = msg;
  };

  // Spatial-hash helper so 350 particles stay fast instead of O(N^2)
  const buildGrid = cellSz => {
    const g = new Map();
    for (let i = 0; i < N; i++) {
      const p = P[i];
      const cx = Math.floor((p.x - VX0) / cellSz), cy = Math.floor((p.y - VY0) / cellSz);
      const key = (cx + 100) * 1000 + (cy + 100);
      let bucket = g.get(key);
      if (!bucket) { bucket = []; g.set(key, bucket); }
      bucket.push(i);
    }
    return g;
  };

  const step = dt => {
    clock += dt;
    if (Math.abs(rate) > 0.02) {
      const prevE = E;
      E = Math.max(0, Math.min(100, E + rate * 10.5 * dt));
      if (Math.abs(E - prevE) > 1e-6) {
        graphT += dt;
        if (graphT - lastGraphT >= 0.12) {
          lastGraphT = graphT;
          const stNow = stateAt(E, subst);
          graphPts.push({ t: graphT, T: stNow.T, dir: rate > 0 ? 1 : -1 });
          if (graphPts.length > 420) graphPts.shift();
        }
      }
    }

    const st = stateAt(E, subst);
    const rScale = Math.max(0.42, Math.min(1.3, R / 10.5));
    const solidNorm = subst === 'co2' ? Math.max(0, Math.min(1, (st.T + 120) / 42)) : Math.max(0, Math.min(1, (st.T + 30) / 30));
    const vibAmp = (0.85 + solidNorm * 2.75) * rScale;
    const vibFreq = 7.5 + solidNorm * 13.5;
    const liqNorm = Math.max(0, Math.min(1, st.T / 100));
    const liqVibFreq = 20 + liqNorm * 14;
    solidPhase += vibFreq * dt;
    liqPhase += liqVibFreq * dt;

    let evapCount = 0;
    for (let i = 0; i < N; i++) if (P[i].evap) evapCount++;
    const maxEvap = (subst === 'water' && st.phase === 'liquid' && st.T > 50) ? Math.min(Math.max(2, Math.round(N * 0.05)), Math.floor((st.T - 40) / 28) * Math.max(1, Math.round(N / 40))) : 0;

    for (let i = 0; i < N; i++) {
      const p = P[i];
      let targetRole = 'solid';
      if (subst === 'co2') {
        targetRole = ((meltOrder[i] + 0.5) / N <= st.subF) ? 'gas' : 'solid';
      } else {
        if ((boilRank[i] + 0.5) / N <= st.boilF) targetRole = 'gas';
        else if ((meltOrder[i] + 0.5) / N <= st.meltF) targetRole = 'liquid';
        else targetRole = 'solid';
      }
      if (targetRole !== 'liquid') p.evap = false;
      if (targetRole === 'gas' && p.role !== 'gas') {
        const a = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
        const sp = 180 + Math.random() * 40;
        p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp;
      } else if (targetRole === 'liquid' && p.role === 'solid') {
        p.vx = (p.x < VX0 + VW / 2 ? -1 : 1) * (24 + Math.random() * 34);
        p.vy = -12 + Math.random() * 20;
      }
      p.role = targetRole;

      if (p.role === 'liquid' && maxEvap > 0) {
        if (p.evap) {
          p.evapTimer -= dt;
          if (p.evapTimer <= 0 && p.y > VY1 - 75) p.evap = false;
        } else if (evapCount < maxEvap && p.y < VY1 - 2.6 * R && Math.random() < 0.008) {
          p.evap = true; p.evapTimer = 2.6 + Math.random() * 1.5; evapCount++;
          p.vx = (Math.random() - 0.5) * 140; p.vy = -(95 + Math.random() * 50);
        }
      } else if (p.evap) {
        p.evap = false;
      }
    }

    const sub = N > 180 ? 2 : 3, h = dt / sub;
    const liqSpeed = 68 + liqNorm * 68;
    const gasSpeed = 175 + Math.max(0, (st.T - (subst === 'co2' ? -78 : 100)) / 40) * 65;
    const minD = R * 2.02, minD2 = minD * minD;
    const cohD = R * 3.1, cohD2 = cohD * cohD;
    const cellSz = Math.max(12, cohD + 1);

    for (let s = 0; s < sub; s++) {
      for (let i = 0; i < N; i++) {
        const p = P[i];
        if (p.role === 'solid') {
          const home = sites[i];
          const jx = Math.sin(solidPhase + p.ph) * vibAmp + Math.cos(solidPhase * 1.37 + p.ph * 2) * vibAmp * 0.35;
          const jy = Math.cos(solidPhase * 1.13 + p.ph * 1.5) * vibAmp + Math.sin(solidPhase * 1.51 + p.ph) * vibAmp * 0.35;
          const tx = home.x + jx, ty = home.y + jy;
          p.vx = (tx - p.x) * 14; p.vy = (ty - p.y) * 14;
          p.x += p.vx * h; p.y += p.vy * h;
        } else if (p.role === 'liquid' && !p.evap) {
          p.vy += 620 * h;
          p.vx += (Math.random() - 0.5) * liqSpeed * 24 * h;
          p.vy += (Math.random() - 0.5) * liqSpeed * 15 * h;
          const damp = Math.pow(0.58, h);
          p.vx *= damp; p.vy *= damp;
          const sp = Math.hypot(p.vx, p.vy) || 1;
          if (sp < liqSpeed * 0.55) { const b = (liqSpeed * 0.55) / sp; p.vx *= b; p.vy *= b; }
          else if (sp > liqSpeed * 1.55) { const c = (liqSpeed * 1.55) / sp; p.vx *= c; p.vy *= c; }
          p.x += p.vx * h; p.y += p.vy * h;
        } else {
          if (p.evap) p.vy += 32 * h;
          const sp = Math.hypot(p.vx, p.vy) || 1;
          const targetSp = p.evap ? 130 : gasSpeed;
          const blend = 1 + (targetSp / sp - 1) * Math.min(1, 2.5 * h);
          p.vx *= blend; p.vy *= blend;
          p.x += p.vx * h; p.y += p.vy * h;
        }

        if (p.x < VX0 + R) { p.x = VX0 + R; p.vx = Math.abs(p.vx) * (p.role === 'liquid' ? 0.85 : 1); }
        if (p.x > VX1 - R) { p.x = VX1 - R; p.vx = -Math.abs(p.vx) * (p.role === 'liquid' ? 0.85 : 1); }
        if (p.y < VY0 + R) { p.y = VY0 + R; p.vy = Math.abs(p.vy); }
        if (p.y > VY1 - R) { p.y = VY1 - R; p.vy = -Math.abs(p.vy) * (p.role === 'liquid' ? 0.65 : 1); }
      }

      // Spatial-grid neighbor collisions & liquid cohesion
      const grid = buildGrid(cellSz);
      for (let i = 0; i < N; i++) {
        const a = P[i];
        const cx = Math.floor((a.x - VX0) / cellSz), cy = Math.floor((a.y - VY0) / cellSz);
        for (let ox = -1; ox <= 1; ox++) {
          for (let oy = -1; oy <= 1; oy++) {
            const bucket = grid.get((cx + ox + 100) * 1000 + (cy + oy + 100));
            if (!bucket) continue;
            for (let bi = 0; bi < bucket.length; bi++) {
              const j = bucket[bi];
              if (j <= i) continue;
              const b = P[j];
              const dx = b.x - a.x, dy = b.y - a.y;
              const d2 = dx * dx + dy * dy;
              if (d2 === 0 || d2 >= cohD2) continue;
              if (d2 < minD2) {
                if (a.role === 'solid' && b.role === 'solid') continue;
                const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ov = (minD - d) * 0.5;
                if (a.role === 'solid') { b.x += nx * ov * 2; b.y += ny * ov * 2; }
                else if (b.role === 'solid') { a.x -= nx * ov * 2; a.y -= ny * ov * 2; }
                else { a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov; }
                const rvx = b.vx - a.vx, rvy = b.vy - a.vy, vn = rvx * nx + rvy * ny;
                if (vn < 0) {
                  const rest = (a.role === 'gas' && b.role === 'gas') ? 0.98 : 0.78;
                  const imp = -(1 + rest) * vn * 0.5;
                  if (a.role !== 'solid') { a.vx -= imp * nx; a.vy -= imp * ny; }
                  if (b.role !== 'solid') { b.vx += imp * nx; b.vy += imp * ny; }
                }
              } else if (a.role === 'liquid' && b.role === 'liquid' && !a.evap && !b.evap) {
                const d = Math.sqrt(d2), pull = 110 * h;
                const fx = (dx / d) * pull, fy = (dy / d) * pull;
                a.vx += fx; a.vy += fy; b.vx -= fx; b.vy -= fy;
              }
            }
          }
        }
      }
    }
  };

  const drawMain = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2), rect = cv.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const W = Math.round(rect.width * dpr), H = Math.round(rect.height * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const sc = Math.min(W / CW, H / CH);
    ctx.fillStyle = '#f8f7f3'; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate((W - CW * sc) / 2, (H - CH * sc) / 2);
    ctx.scale(sc, sc);
    ctx.fillStyle = '#f8f7f3'; ctx.fillRect(0, 0, CW, CH);

    const st = stateAt(E, subst);

    // 1. Sealed glass vessel — pure empty white interior
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(VX0, VY0, VW, VH);

    ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
    ctx.fillRect(VX0 - 4, VY0 - 11, VW + 8, 11);
    ctx.strokeRect(VX0 - 4, VY0 - 11, VW + 8, 11);

    // 2. Optional subtle weak intermolecular attraction lines (using spatial grid)
    if (showAtt) {
      ctx.save();
      ctx.strokeStyle = 'rgba(100,116,139,0.55)';
      ctx.lineWidth = Math.max(0.8, Math.min(1.6, R * 0.15));
      ctx.setLineDash([3, 3]);
      const attMax = R * 2.65, attMax2 = attMax * attMax;
      const gAtt = buildGrid(Math.max(10, attMax + 1));
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        const a = P[i];
        if (a.role === 'gas' || a.evap) continue;
        const cx = Math.floor((a.x - VX0) / Math.max(10, attMax + 1));
        const cy = Math.floor((a.y - VY0) / Math.max(10, attMax + 1));
        for (let ox = -1; ox <= 1; ox++) {
          for (let oy = -1; oy <= 1; oy++) {
            const bucket = gAtt.get((cx + ox + 100) * 1000 + (cy + oy + 100));
            if (!bucket) continue;
            for (let bi = 0; bi < bucket.length; bi++) {
              const j = bucket[bi];
              if (j <= i) continue;
              const b = P[j];
              if (b.role === 'gas' || b.evap) continue;
              const dx = b.x - a.x, dy = b.y - a.y;
              if (dx * dx + dy * dy < attMax2) {
                ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
              }
            }
          }
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    // 3. Draw N IDENTICAL particles — constant colour & constant diameter across all states
    const pFill = subst === 'co2' ? '#64748b' : '#2563eb';
    const pEdge = subst === 'co2' ? '#1e293b' : '#0f172a';
    const rScale = Math.max(0.42, Math.min(1.3, R / 10.5));
    const liqVibAmp = (1.8 + Math.max(0, st.T / 100) * 1.6) * rScale;
    const lw = Math.max(0.9, Math.min(2.2, R * 0.18));
    ctx.fillStyle = pFill; ctx.strokeStyle = pEdge; ctx.lineWidth = lw;
    for (let i = 0; i < N; i++) {
      const p = P[i];
      let px = p.x, py = p.y;
      if (p.role === 'liquid' && !p.evap) {
        px = Math.max(VX0 + R, Math.min(VX1 - R, p.x + Math.sin(liqPhase + p.ph) * liqVibAmp));
        py = Math.max(VY0 + R, Math.min(VY1 - R, p.y + Math.cos(liqPhase * 1.19 + p.ph * 1.7) * liqVibAmp * 0.8));
      }
      ctx.beginPath(); ctx.arc(px, py, R, 0, 6.283);
      ctx.fillStyle = pFill; ctx.fill(); ctx.stroke();
      if (R >= 5) {
        ctx.beginPath(); ctx.arc(px - R * 0.3, py - R * 0.3, R * 0.25, 0, 6.283);
        ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill();
      }
    }

    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3.2;
    ctx.strokeRect(VX0, VY0, VW, VH);

    // 4. Laboratory Thermometer on left
    const tx = 44, ty0 = 50, ty1 = 258, th = ty1 - ty0;
    const tMin = subst === 'co2' ? -120 : -30, tMax = subst === 'co2' ? 20 : 140;
    const tFrac = Math.max(0, Math.min(1, (st.T - tMin) / (tMax - tMin)));
    const mercY = ty1 - tFrac * th;

    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.roundRect(10, 10, 68, 28, 6); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '800 14.5px Barlow,Arial,sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(Math.round(st.T) + ' °C', 44, 29);

    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(tx - 6, ty0, 12, th + 10, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c8001e';
    ctx.fillRect(tx - 3.5, mercY, 7, ty1 - mercY + 12);
    ctx.beginPath(); ctx.arc(tx, ty1 + 14, 12, 0, 6.283); ctx.fill(); ctx.stroke();

    const ticks = subst === 'co2' ? [-78] : [0, 100];
    ctx.font = '700 11.5px Barlow,Arial,sans-serif'; ctx.textAlign = 'left';
    ticks.forEach(tv => {
      const y = ty1 - ((tv - tMin) / (tMax - tMin)) * th;
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(tx + 6, y); ctx.lineTo(tx + 14, y); ctx.stroke();
      ctx.fillStyle = '#334155';
      ctx.fillText(tv + '°', tx + 16, y + 4);
    });

    // 5. PhET-style Heat / Ice Bucket directly beneath the vessel
    const bx = VX0 + VW / 2, by = 320, bwTop = 144, bwBot = 112, bh = 72;
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(VX0 + 26, VY1 + 2); ctx.lineTo(VX0 + 26, 396); ctx.moveTo(VX1 - 26, VY1 + 2); ctx.lineTo(VX1 - 26, 396); ctx.stroke();
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(VX0 + 10, VY1 + 2); ctx.lineTo(VX1 - 10, VY1 + 2); ctx.stroke();

    if (rate > 0.04) {
      const pwr = Math.min(1, rate), flick = Math.sin(clock * 22) * 3.5, fh = 26 + pwr * 28;
      for (let k = -1; k <= 1; k++) {
        const fx = bx + k * 28;
        ctx.beginPath();
        ctx.moveTo(fx - 18, by + 6);
        ctx.quadraticCurveTo(fx - 20, by - fh * 0.55, fx + flick * 0.5, by - fh + Math.abs(k) * 5);
        ctx.quadraticCurveTo(fx + 20, by - fh * 0.55, fx + 18, by + 6);
        ctx.closePath();
        ctx.fillStyle = 'rgba(249,115,22,0.92)'; ctx.fill();
        ctx.beginPath();
        ctx.moveTo(fx - 10, by + 6);
        ctx.quadraticCurveTo(fx - 10, by - fh * 0.35, fx - flick * 0.4, by - fh * 0.68 + Math.abs(k) * 3);
        ctx.quadraticCurveTo(fx + 10, by - fh * 0.35, fx + 10, by + 6);
        ctx.closePath();
        ctx.fillStyle = '#fde047'; ctx.fill();
        ctx.beginPath(); ctx.ellipse(fx, by + 1, 7, 10, 0, 0, 6.283);
        ctx.fillStyle = 'rgba(56,189,248,0.85)'; ctx.fill();
      }
    }

    if (rate < -0.04) {
      const pwr = Math.min(1, -rate);
      const cubes = [[-38,-6,-0.18],[-12,-12,0.12],[16,-10,-0.08],[38,-5,0.2],[-24,-22,0.09],[4,-24,-0.14],[26,-20,0.15]];
      const nShow = Math.max(3, Math.round(3 + pwr * 4));
      for (let c = 0; c < nShow; c++) {
        const [cxOff, cyOff, ang] = cubes[c];
        ctx.save(); ctx.translate(bx + cxOff, by + cyOff + 4); ctx.rotate(ang);
        ctx.fillStyle = '#bae6fd'; ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-14, -12, 28, 24, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.fillRect(-10, -8, 10, 6);
        ctx.restore();
      }
      const mist = ctx.createLinearGradient(bx, VY1, bx, by);
      mist.addColorStop(0, `rgba(56,189,248,${(0.28 * pwr).toFixed(2)})`);
      mist.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = mist; ctx.fillRect(bx - 70, VY1 + 3, 140, by - VY1);
    }

    const bgGrad = ctx.createLinearGradient(bx - bwTop / 2, by, bx + bwTop / 2, by);
    bgGrad.addColorStop(0, '#475569'); bgGrad.addColorStop(0.35, '#94a3b8'); bgGrad.addColorStop(0.75, '#64748b'); bgGrad.addColorStop(1, '#334155');
    ctx.fillStyle = bgGrad; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(bx - bwTop / 2, by); ctx.lineTo(bx + bwTop / 2, by);
    ctx.lineTo(bx + bwBot / 2, by + bh); ctx.lineTo(bx - bwBot / 2, by + bh);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    if (Math.abs(rate) > 0.04) {
      ctx.fillStyle = '#fff'; ctx.font = '900 15px "Barlow Condensed",Arial,sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(rate > 0 ? 'HEATING' : 'COOLING', bx, by + 42);
    }
    ctx.restore();
  };

  const drawGraph = () => {
    if (!gr || !gctx) return;
    const GW = 360, GH = 205;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), rect = gr.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const W = Math.round(rect.width * dpr), H = Math.round(rect.height * dpr);
    if (gr.width !== W || gr.height !== H) { gr.width = W; gr.height = H; }
    const sc = Math.min(W / GW, H / GH);
    gctx.fillStyle = '#fff'; gctx.fillRect(0, 0, W, H);
    gctx.save();
    gctx.translate((W - GW * sc) / 2, (H - GH * sc) / 2);
    gctx.scale(sc, sc);
    gctx.fillStyle = '#fff'; gctx.fillRect(0, 0, GW, GH);

    const padL = 44, padR = 14, padT = 14, padB = 26;
    const pw = GW - padL - padR, ph = GH - padT - padB;
    const tMin = subst === 'co2' ? -130 : -40, tMax = subst === 'co2' ? 30 : 150;
    const yOf = T => padT + ph - ((T - tMin) / (tMax - tMin)) * ph;

    const refs = subst === 'co2' ? [[-78, '-78°']] : [[0, '0° m.p.'], [100, '100° b.p.']];
    gctx.font = '700 11px Barlow,Arial,sans-serif';
    refs.forEach(([tv, lbl]) => {
      const y = yOf(tv);
      gctx.strokeStyle = '#cbd5e1'; gctx.lineWidth = 1.2; gctx.setLineDash([4, 4]);
      gctx.beginPath(); gctx.moveTo(padL, y); gctx.lineTo(GW - padR, y); gctx.stroke();
      gctx.setLineDash([]);
      gctx.fillStyle = '#64748b'; gctx.textAlign = 'right'; gctx.fillText(tv + '°', padL - 5, y + 3.5);
      gctx.fillStyle = '#94a3b8'; gctx.fillText(lbl, GW - padR - 2, y - 4);
    });

    gctx.strokeStyle = '#111'; gctx.lineWidth = 2;
    gctx.beginPath(); gctx.moveTo(padL, padT); gctx.lineTo(padL, GH - padB); gctx.lineTo(GW - padR, GH - padB); gctx.stroke();
    gctx.fillStyle = '#333'; gctx.font = '700 11px Barlow,Arial,sans-serif'; gctx.textAlign = 'center';
    gctx.fillText('Time →', padL + pw / 2, GH - 7);
    gctx.save(); gctx.translate(12, padT + ph / 2); gctx.rotate(-Math.PI / 2);
    gctx.fillText('Temp (°C)', 0, 0); gctx.restore();

    if (graphPts.length > 0) {
      const t0 = graphPts[0].t;
      const tSpan = Math.max(12, graphPts[graphPts.length - 1].t - t0);
      const xOf = t => padL + ((t - t0) / tSpan) * pw;
      for (let i = 1; i < graphPts.length; i++) {
        const a = graphPts[i - 1], b = graphPts[i];
        gctx.strokeStyle = b.dir < 0 ? '#0b6bcb' : '#c8001e';
        gctx.lineWidth = 3; gctx.lineCap = 'round';
        gctx.beginPath(); gctx.moveTo(xOf(a.t), yOf(a.T)); gctx.lineTo(xOf(b.t), yOf(b.T)); gctx.stroke();
      }
      const last = graphPts[graphPts.length - 1];
      gctx.beginPath(); gctx.arc(xOf(last.t), yOf(last.T), 5, 0, 6.283);
      gctx.fillStyle = last.dir < 0 ? '#0b6bcb' : '#c8001e'; gctx.fill();
      gctx.lineWidth = 2; gctx.strokeStyle = '#fff'; gctx.stroke();
    }
    gctx.restore();
  };

  $$('.hs-sub', el).forEach(b => b.onclick = () => { subst = b.dataset.s; snapState('solid'); });
  $$('.hs-jmp', el).forEach(b => b.onclick = () => snapState(b.dataset.j));
  if (attChk) attChk.onchange = () => { showAtt = attChk.checked; updateUI(); };
  rateSlider.oninput = () => setRate(+rateSlider.value / 100);
  heatBtn.onclick = () => setRate(rate > 0.2 ? 0 : 0.65);
  coolBtn.onclick = () => setRate(rate < -0.2 ? 0 : -0.65);
  stopBtn.onclick = () => setRate(0);
  if (clrBtn) clrBtn.onclick = () => { resetGraph(); drawGraph(); };

  // Hidden settings popover (atom count & size)
  const setPop = open => {
    popOpen = open;
    popEl.style.display = open ? 'flex' : 'none';
    gearBtn.style.opacity = open ? '1' : '.52';
  };
  gearBtn.onmouseenter = () => { gearBtn.style.opacity = '1'; };
  gearBtn.onmouseleave = () => { if (!popOpen) gearBtn.style.opacity = '.52'; };
  gearBtn.onclick = e => { e.stopPropagation(); setPop(!popOpen); };
  popEl.onclick = e => e.stopPropagation();
  cv.addEventListener('click', () => { if (popOpen) setPop(false); });
  document.addEventListener('click', () => { if (popOpen) setPop(false); });
  nrEl.oninput = () => { N = +nrEl.value; nvEl.textContent = String(N); rebuildParticles(true); };
  rrEl.oninput = () => { R = +rrEl.value; rvEl.textContent = R.toFixed(1) + ' px'; rebuildParticles(true); };
  drstBtn.onclick = () => {
    N = 32; R = 10.5;
    nrEl.value = '32'; nvEl.textContent = '32';
    rrEl.value = '10.5'; rvEl.textContent = '10.5 px';
    rebuildParticles(true);
  };

  snapState(initPreset);

  let vis = true, lastT = performance.now(), uiAcc = 0, frames = 0, fpsAcc = 0;
  new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(el);
  (function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min((now - lastT) / 1000, 0.05); lastT = now;
    if (!vis || document.hidden || el.offsetParent === null) return;
    step(dt); drawMain(); drawGraph();
    uiAcc += dt; if (uiAcc >= 0.16) { uiAcc = 0; updateUI(); }
    if (popOpen) {
      frames++; fpsAcc += dt;
      if (fpsAcc >= 0.4) {
        const fps = Math.round(frames / fpsAcc);
        fpsEl.textContent = fps + ' FPS';
        fpsEl.style.background = fps >= 45 ? '#dcfce7' : (fps >= 24 ? '#fef3c7' : '#fee2e2');
        fpsEl.style.color = fps >= 45 ? '#14532d' : (fps >= 24 ? '#92400e' : '#991b1b');
        frames = 0; fpsAcc = 0;
      }
    }
  })(performance.now());
};
/* ---- 1a: predict the state from melting and boiling points (vertical thermometer + live S/L/G) ---- */
const SUBST = [['Hydrogen',-259,-253],['Oxygen',-218,-183],['Ethanol',-114,78],['Mercury',-39,357],['Bromine',-7,59],['Water',0,100],['Potassium',63,759],['Iron',1538,2862]];
C['state-predictor'] = el => {
  el.classList.add('tool'); const deck=isDeck(el), fs=deck?'font-size:24px;padding:6px 12px':'';
  el.innerHTML=`<div class="bar" style="flex-wrap:wrap;gap:6px">${SUBST.map((x,i)=>`<button type="button" class="btn sb" data-i="${i}" style="${fs}">${x[0]}</button>`).join('')}</div>
   <div style="display:grid;grid-template-columns:minmax(250px,1.25fr) minmax(210px,1fr);gap:${deck?'20px':'14px'};padding:${deck?'14px 18px':'12px 14px'};align-items:center">
     <div class="sp-th" style="touch-action:none;cursor:ns-resize"></div>
     <div style="display:flex;flex-direction:column;align-items:center;gap:${deck?'12px':'8px'}">
       <div class="sp-badge" style="font:900 ${deck?'34px':'20px'}/1.1 'Barlow Condensed',Arial,sans-serif;letter-spacing:.4px;padding:${deck?'8px 18px':'5px 14px'};border-radius:99px;border:2px solid #111;text-align:center;white-space:nowrap"></div>
       <canvas class="sp-cv" style="width:100%;max-width:${deck?'380px':'250px'};aspect-ratio:4/3;display:block;border:${deck?'3.5px':'2px'} solid #111;border-radius:10px;background:#fff"></canvas>
       <div style="width:100%;max-width:${deck?'380px':'250px'};display:flex;align-items:center;gap:8px">
         <input type="range" class="sp-rng" min="0" max="1000" step="1" style="flex:1;accent-color:#c8001e;cursor:pointer" aria-label="Temperature">
         <button type="button" class="btn sp-room" style="${deck?'font-size:20px;padding:5px 10px':'font-size:12.5px;padding:4px 8px'};white-space:nowrap">25 °C</button>
       </div>
     </div>
   </div>`;

  const thBox=$('.sp-th',el), badge=$('.sp-badge',el), cv=$('.sp-cv',el), rng=$('.sp-rng',el), btnRoom=$('.sp-room',el);
  const ctx=cv.getContext('2d');

  let curM=0, curB=100, curT=25, active=true;
  const STEM_TOP=22, STEM_BOT=248, STEM_H=STEM_BOT-STEM_TOP;
  const T_MIN=-273, T_MAX=3400, LOG_DEN=Math.log1p((T_MAX-100)/160);

  // Shared non-linear global temperature scale: linear below 100 °C, log above 100 °C
  // Keeps 25 °C steady near the middle (~43%) while MP & BP visibly move up/down per substance!
  function gFrac(t){
    t=Math.max(T_MIN,Math.min(T_MAX,t));
    return t<=100 ? ((t-T_MIN)/373)*0.54 : 0.54+(Math.log1p((t-100)/160)/LOG_DEN)*0.46;
  }
  function gTemp(u){
    u=Math.max(0,Math.min(1,u));
    return u<=0.54 ? T_MIN+(u/0.54)*373 : 100+160*(Math.exp(((u-0.54)/0.46)*LOG_DEN)-1);
  }
  function mpBpFracs(){
    const fm=Math.max(0.05, Math.min(0.79, gFrac(curM)));
    const fb=Math.max(fm+0.105, Math.min(0.93, gFrac(curB)));
    return {fm, fb};
  }
  function tempToFrac(t){
    const {fm,fb}=mpBpFracs(), gm=gFrac(curM), gb=gFrac(curB), gt=gFrac(t);
    if(t<=curM) return gm>0 ? (gt/gm)*fm : 0;
    if(t<=curB) return fm + ((gt-gm)/Math.max(1e-6,gb-gm))*(fb-fm);
    return fb + ((gt-gb)/Math.max(1e-6,1-gb))*(1-fb);
  }
  function fracToTemp(f){
    f=Math.max(0,Math.min(1,f));
    const {fm,fb}=mpBpFracs(), gm=gFrac(curM), gb=gFrac(curB);
    let u;
    if(f<=fm) u=fm>0 ? (f/fm)*gm : 0;
    else if(f<=fb) u=gm + ((f-fm)/Math.max(1e-6,fb-fm))*(gb-gm);
    else u=gb + ((f-fb)/Math.max(1e-6,1-fb))*(1-gb);
    return Math.round(gTemp(u));
  }
  function fmtT(v){ return (v<0 ? '−'+Math.abs(v) : String(v))+' °C'; }
  function stateOf(t){ return t<curM?'solid':(t===curM?'melting':(t<curB?'liquid':(t===curB?'boiling':'gas'))); }

  // Live 24-particle S/L/G animation
  const N=24, cols=6, rows=4, P=[];
  for(let i=0;i<N;i++) P.push({x:0,y:0,vx:(Math.random()-.5)*90,vy:(Math.random()-.5)*90,ph:Math.random()*6.28,col:i%cols,row:Math.floor(i/cols)});
  let lastSt='';
  function seedParticles(st){
    const W=240, H=180, r=7.5, sp=r*2.15;
    if(st==='solid'||st==='melting'){
      const bx=(W-(cols-1)*sp)/2, by=H-18-(rows-1)*sp;
      P.forEach(p=>{ p.hx=bx+p.col*sp; p.hy=by+p.row*sp; p.x=p.hx; p.y=p.hy; });
    } else if(st==='liquid'||st==='boiling'){
      P.forEach((p,i)=>{ p.x=26+(i%8)*26+(Math.random()-0.5)*6; p.y=H-18-Math.floor(i/8)*20+(Math.random()-0.5)*5; p.vx=(Math.random()-.5)*46; p.vy=(Math.random()-.5)*22; });
    } else {
      P.forEach(p=>{ p.x=22+Math.random()*(W-44); p.y=22+Math.random()*(H-44); const a=Math.random()*6.28; p.vx=Math.cos(a)*125; p.vy=Math.sin(a)*125; });
    }
  }

  function renderThermometer(){
    const {fm,fb}=mpBpFracs();
    const yMP=STEM_BOT-fm*STEM_H, yBP=STEM_BOT-fb*STEM_H;
    const st=stateOf(curT), f=tempToFrac(curT), yT=STEM_BOT-f*STEM_H;
    const yRoom=STEM_BOT-tempToFrac(25)*STEM_H;
    rng.value=Math.round(f*1000);

    const cfg={
      solid:  {txt:'SOLID',   bg:'#e0f2fe', fg:'#0369a1'},
      melting:{txt:'MELTING', bg:'#dbeafe', fg:'#1d4ed8'},
      liquid: {txt:'LIQUID',  bg:'#bfdbfe', fg:'#1e40af'},
      boiling:{txt:'BOILING', bg:'#ffedd5', fg:'#c2410c'},
      gas:    {txt:'GAS',     bg:'#fee2e2', fg:'#b91c1c'}
    }[st];
    badge.style.background=cfg.bg; badge.style.color=cfg.fg;
    badge.textContent=`${cfg.txt} · ${fmtT(curT)}`;
    if(st!==lastSt){ seedParticles(st); lastSt=st; }

    const hGas=yBP-STEM_TOP, hLiq=yMP-yBP, hSol=STEM_BOT-yMP;
    const lbl=(txt,y,h,col,on)=>h<16?'':`<text x="179" y="${y+(h<24?4:5.5)}" text-anchor="middle" font-size="${h<24?11:15}" font-weight="900" fill="${col}" opacity="${on?1:.45}">${txt}</text>`;

    thBox.innerHTML=`<svg viewBox="0 0 360 306" style="width:100%;max-width:${deck?'520px':'360px'};display:block;margin:0 auto;user-select:none" font-family="Barlow,Arial,sans-serif">
      <!-- 3 State Zones moving dynamically per substance -->
      <rect x="96" y="${STEM_TOP}" width="166" height="${hGas}" rx="6" fill="#fee2e2" stroke="#fca5a5" stroke-width="1.5"/>
      <rect x="96" y="${yBP}" width="166" height="${hLiq}" fill="#dbeafe" stroke="#93c5fd" stroke-width="1.5"/>
      <rect x="96" y="${yMP}" width="166" height="${hSol}" rx="6" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="1.5"/>
      ${lbl('GAS', STEM_TOP+hGas/2, hGas, '#991b1b', st==='gas')}
      ${lbl('LIQUID', yBP+hLiq/2, hLiq, '#1e40af', st==='liquid')}
      ${lbl('SOLID', yMP+hSol/2, hSol, '#0369a1', st==='solid')}

      <!-- BP & MP fixed boundary lines + read-only labels -->
      <line x1="76" y1="${yBP}" x2="270" y2="${yBP}" stroke="#b91c1c" stroke-width="2.5" stroke-dasharray="6 4"/>
      <text x="276" y="${yBP-2}" font-size="11.5" font-weight="800" fill="#b91c1c">BP</text>
      <text x="276" y="${yBP+12}" font-size="12.5" font-weight="900" fill="#111">${fmtT(curB)}</text>

      <line x1="76" y1="${yMP}" x2="270" y2="${yMP}" stroke="#1d4ed8" stroke-width="2.5" stroke-dasharray="6 4"/>
      <text x="276" y="${yMP-2}" font-size="11.5" font-weight="800" fill="#1d4ed8">MP</text>
      <text x="276" y="${yMP+12}" font-size="12.5" font-weight="900" fill="#111">${fmtT(curM)}</text>

      <!-- Subtle 25 °C room reference tick -->
      ${Math.abs(yT-yRoom)>22 ? `<line x1="42" y1="${yRoom}" x2="54" y2="${yRoom}" stroke="#64748b" stroke-width="2"/><text x="38" y="${yRoom+4}" text-anchor="end" font-size="10.5" font-weight="700" fill="#64748b">25°</text>` : ''}

      <!-- Vertical Glass Thermometer -->
      <rect x="54" y="${STEM_TOP-8}" width="24" height="${STEM_H+26}" rx="12" fill="#fff" stroke="#111" stroke-width="3.2"/>
      <rect x="61" y="${yT}" width="10" height="${STEM_BOT+20-yT}" fill="#c8001e"/>
      <circle cx="66" cy="274" r="22" fill="#c8001e" stroke="#111" stroke-width="3.2"/>
      <circle cx="59" cy="267" r="5.5" fill="#fff" opacity=".45"/>

      <!-- Draggable Current Temperature Pointer -->
      <line x1="50" y1="${yT}" x2="266" y2="${yT}" stroke="#111" stroke-width="2.8"/>
      <circle cx="66" cy="${yT}" r="8.5" fill="#fff" stroke="#c8001e" stroke-width="3.2"/>
      <rect x="2" y="${yT-12}" width="48" height="24" rx="6" fill="#c8001e"/>
      <text x="26" y="${yT+4.5}" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">${fmtT(curT).replace(' °C','°')}</text>
    </svg>`;
  }

  function setTempFromPointer(clientY){
    const svg=$('svg',thBox); if(!svg) return;
    const r=svg.getBoundingClientRect();
    const sy=(clientY-r.top)*(306/r.height);
    const f=(STEM_BOT-sy)/STEM_H;
    curT=fracToTemp(f);
    renderThermometer();
  }
  let drag=false;
  thBox.addEventListener('pointerdown', e=>{ drag=true; thBox.setPointerCapture(e.pointerId); setTempFromPointer(e.clientY); });
  thBox.addEventListener('pointermove', e=>{ if(drag) setTempFromPointer(e.clientY); });
  thBox.addEventListener('pointerup',   ()=>{ drag=false; });
  thBox.addEventListener('pointercancel',()=>{ drag=false; });

  rng.oninput=()=>{ curT=fracToTemp(+rng.value/1000); renderThermometer(); };
  btnRoom.onclick=()=>{ curT=25; renderThermometer(); };

  $$('.sb',el).forEach(b=>b.onclick=()=>{
    const x=SUBST[+b.dataset.i]; curM=x[1]; curB=x[2];
    $$('.sb',el).forEach(y=>y.classList.toggle('on',y===b));
    renderThermometer();
  });

  if(window.IntersectionObserver){
    new IntersectionObserver(es=>{ active=es[0].isIntersecting; },{threshold:0.05}).observe(el);
  }
  let lastT=performance.now();
  (function tick(now){
    requestAnimationFrame(tick);
    const dt=Math.min((now-lastT)/1000,0.05); lastT=now;
    if(!active||document.hidden||!el.isConnected) return;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    const W=240, H=180;
    if(cv.width!==W*dpr||cv.height!==H*dpr){ cv.width=W*dpr; cv.height=H*dpr; }
    ctx.save(); ctx.scale(dpr,dpr);
    ctx.fillStyle='#fff'; ctx.fillRect(0,0,W,H);
    const st=stateOf(curT), r=7.5;

    if(st==='solid'||st==='melting'){
      const amp=st==='melting'?2.6:1.3;
      P.forEach(p=>{ p.ph+=(st==='melting'?18:11)*dt; p.x=p.hx+Math.sin(p.ph)*amp; p.y=p.hy+Math.cos(p.ph*1.17)*amp; });
    } else if(st==='liquid'||st==='boiling'){
      const topY=st==='boiling'?56:88;
      P.forEach((p,i)=>{
        p.vy+=95*dt;
        p.x+=p.vx*dt; p.y+=p.vy*dt;
        if(p.x<r+6){p.x=r+6;p.vx=Math.abs(p.vx);}
        if(p.x>W-r-6){p.x=W-r-6;p.vx=-Math.abs(p.vx);}
        if(p.y>H-r-6){p.y=H-r-6;p.vy=-Math.abs(p.vy)*0.55-(st==='boiling'?28:12);}
        if(p.y<topY){p.y=topY;p.vy=Math.abs(p.vy)*0.4;}
        for(let j=i+1;j<N;j++){
          const q=P[j], dx=q.x-p.x, dy=q.y-p.y, d=Math.hypot(dx,dy), min=r*2.02;
          if(d>0.01&&d<min){ const push=(min-d)*0.5, nx=dx/d, ny=dy/d; p.x-=nx*push; p.y-=ny*push; q.x+=nx*push; q.y+=ny*push; }
        }
      });
    } else {
      P.forEach(p=>{
        p.x+=p.vx*dt; p.y+=p.vy*dt;
        if(p.x<r+6){p.x=r+6;p.vx=Math.abs(p.vx);}
        if(p.x>W-r-6){p.x=W-r-6;p.vx=-Math.abs(p.vx);}
        if(p.y<r+6){p.y=r+6;p.vy=Math.abs(p.vy);}
        if(p.y>H-r-6){p.y=H-r-6;p.vy=-Math.abs(p.vy);}
      });
    }
    ctx.fillStyle='#2563eb'; ctx.strokeStyle='#0f172a'; ctx.lineWidth=1.5;
    for(let i=0;i<N;i++){ ctx.beginPath(); ctx.arc(P[i].x,P[i].y,r,0,6.283); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  })(performance.now());

  $$('.sb',el)[5].click(); // Start on Water (0 °C / 100 °C)
};

/* ---- 1a: bromine diffusing into air ---- */
C['bromine-jar'] = el => {
  const W=300,H=420,deck=isDeck(el),r=6,mid=H/2;
  const bs=deck?'font-size:28px;padding:6px 14px;border-width:4px':'';
  el.insertAdjacentHTML('beforeend',`<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;align-items:center"><button type="button" class="btn go" style="${bs}">Remove the divider</button><button type="button" class="btn rs" style="${bs}">Reset</button><span style="display:inline-flex;gap:4px">${[['cold','Cold'],['room','Room'],['warm','Warm']].map(([k,lbl])=>`<button type="button" class="btn tmp${k==='room'?' on':''}" data-t="${k}" style="${bs}">${lbl}</button>`).join('')}</span></div>`);
  const cv=canvasFor(el,W,H), ctx=cv.getContext('2d'); cv.style.border=deck?'5px solid #111':'2px solid #111'; cv.style.width='100%'; cv.style.height='auto'; cv.style.display='block'; if(!deck){cv.style.maxWidth='220px';cv.style.margin='0 auto';cv.style.display='block';}
  const TM = { cold: 0.52, room: 1.0, warm: 1.7 };
  let P=[], open=false, tMode='room';
  const spd = br => (br ? 1.3 : 2.9) * TM[tMode]; // Heavier Br2 (Mr 160) moves slower than air (Mr ~29)
  const reset=()=>{ open=false; P=[]; for(let i=0;i<70;i++) P.push({br:true,x:20+Math.random()*(W-40),y:mid+15+Math.random()*(mid-30)}); for(let i=0;i<70;i++) P.push({br:false,x:20+Math.random()*(W-40),y:15+Math.random()*(mid-30)}); P.forEach(p=>{const a=Math.random()*7, s=spd(p.br);p.vx=Math.cos(a)*s;p.vy=Math.sin(a)*s;}); $('.go',el).disabled=false; };
  $('.go',el).onclick=()=>{open=true;$('.go',el).disabled=true;}; $('.rs',el).onclick=reset;
  $$('.tmp',el).forEach(b=>b.onclick=()=>{ tMode=b.dataset.t; $$('.tmp',el).forEach(x=>x.classList.toggle('on',x===b)); P.forEach(p=>{ const a=Math.atan2(p.vy,p.vx), s=spd(p.br); p.vx=Math.cos(a)*s; p.vy=Math.sin(a)*s; }); });
  reset();
  function step(){ P.forEach(p=>{ p.x+=p.vx; p.y+=p.vy; if(Math.random()<0.08){const a=Math.random()*7, s=spd(p.br);p.vx=Math.cos(a)*s;p.vy=Math.sin(a)*s;}
      if(p.x<12||p.x>W-12) p.vx*=-1; if(p.y<12||p.y>H-12) p.vy*=-1;
      if(!open){ if(p.br&&p.y<mid+8){p.y=mid+8;p.vy=Math.abs(p.vy);} if(!p.br&&p.y>mid-8){p.y=mid-8;p.vy=-Math.abs(p.vy);} }
      p.x=Math.max(12,Math.min(W-12,p.x)); p.y=Math.max(12,Math.min(H-12,p.y)); }); }
  function draw(){ ctx.fillStyle=tMode==='warm'?'#fff7f2':tMode==='cold'?'#f2f8ff':'#fff'; ctx.fillRect(0,0,W,H); ctx.strokeStyle='#111'; ctx.lineWidth=4; ctx.strokeRect(6,6,W-12,H-12);
    if(!open){ ctx.fillStyle='#555'; ctx.fillRect(0,mid-3,W,6); }
    P.forEach(p=>{ ctx.beginPath(); ctx.arc(p.x,p.y,r,0,7); ctx.fillStyle=p.br?'#a0522d':'#cfe3f5'; ctx.fill(); if(!p.br){ctx.lineWidth=1;ctx.strokeStyle='#7aa';ctx.stroke();} }); }
  let vis=true; const io=new IntersectionObserver(es=>{vis=es[0].isIntersecting;}); io.observe(cv);
  (function loop(){ if(vis&&cv.offsetParent!==null){ step(); draw(); } requestAnimationFrame(loop); })();
};

/* ---- 1a: particle boxes for dissolving ---- */
C['solute-boxes'] = el => {
  const box=(title, fill)=>{ let s=''; const Wb=200,Hb=170;
    const water=[]; for(let j=0;j<6;j++) for(let i=0;i<8;i++) water.push([18+i*23+(j%2)*10, 28+j*23]);
    s+=`<rect x="4" y="12" width="${Wb}" height="${Hb}" fill="#fff" stroke="#111" stroke-width="3"/>`;
    fill(water).forEach(([x,y,c])=>{ s+=`<circle cx="${x}" cy="${y}" r="${c==='w'?9:7}" fill="${c==='w'?'#9cc9f0':c}" stroke="${c==='w'?'#4a88c0':'#111'}" stroke-width="1.2"/>`; });
    return `<figure style="text-align:center"><svg viewBox="0 0 210 190" style="width:100%;max-width:${isDeck(el)?'430px':'240px'}">${s}</svg><figcaption${isDeck(el)?' style="font-size:34px"':''}><b>${title}</b></figcaption></figure>`; };
  const mixed = w => { const idx=[3,9,14,20,27,33,38,44]; return w.map((p,i)=>[p[0],p[1],idx.includes(i)?'#e04848':'w']); };
  const clump = w => { const out=w.map(p=>[p[0],p[1],'w']); [[95,150],[109,150],[123,150],[102,137],[116,137],[109,124],[88,163],[130,163]].forEach(([x,y],k)=>{ out[40+ (k%8)]=[x,y,'#d4a64a']; }); return out; };
  el.innerHTML=`<div class="grid3" style="margin:0">${box('Water only', w=>w.map(p=>[p[0],p[1],'w']))}${box('Salt dissolved (soluble)', mixed)}${box('Flour (insoluble)', clump)}</div>`;
};

/* ---- 1f & 1g: interactive conductivity circuit tester ---- */
const COND_SUB = {
  sugar:   {label:'Sugar solution', tag:'Covalent (aq)', on:false, amp:'0.0 A', liq:'#e3f2fd', mode:'sugar',
            why:'Molecules move freely, but have no overall charge — cannot carry current'},
  water:   {label:'Pure water', tag:'Covalent (l)', on:false, amp:'0.0 A', liq:'#e1f5fe', mode:'water',
            why:'H₂O molecules move freely, but are neutral (no ions, no free electrons)'},
  ethanol: {label:'Ethanol', tag:'Covalent (l)', on:false, amp:'0.0 A', liq:'#fff8e1', mode:'ethanol',
            why:'Neutral molecules drift randomly — not attracted to either electrode'},
  nacl_s:  {label:'Solid salt', tag:'Ionic NaCl(s)', on:false, amp:'0.0 A', liq:null, mode:'solid_ionic',
            why:'Ions vibrate in fixed lattice positions — cannot move to carry charge'},
  nacl_aq: {label:'Salt water', tag:'Ionic NaCl(aq)', on:true, amp:'0.9 A', liq:'#e3f2fd', mode:'ions_nacl',
            why:'Na⁺ and Cl⁻ ions are free to move and carry charge to the electrodes'},
  nacl_l:  {label:'Molten salt', tag:'Ionic NaCl(l)', on:true, amp:'1.2 A', liq:'#ffecb3', mode:'ions_nacl',
            why:'At >801 °C the lattice melts — Na⁺ and Cl⁻ ions move freely and conduct'},
  cuso4:   {label:'Copper(II) sulfate', tag:'Ionic CuSO₄(aq)', on:true, amp:'0.8 A', liq:'#81d4fa', mode:'ions_cu',
            why:'Mobile Cu²⁺ and SO₄²⁻ ions carry charge through the blue solution'},
  graphite:{label:'Graphite rod', tag:'Giant covalent', on:true, amp:'1.4 A', liq:null, mode:'graphite',
            why:'Exception! Delocalised electrons (e⁻) move freely along the carbon layers'}
};
C['conduct-test'] = el => {
  const deck = isDeck(el);
  const list = (el.dataset.items || 'sugar,water,ethanol,nacl_s,nacl_aq,nacl_l,cuso4,graphite').split(',');
  let cur = el.dataset.default || list[0];
  el.classList.add('nonav');
  el.style.cssText += 'display:flex;flex-direction:column;gap:'+(deck?'12px':'8px')+';width:100%;height:100%';
  const bStyle = deck ? 'font:700 28px/1.15 Barlow,Arial,sans-serif;padding:8px 14px;border:3px solid #111;border-radius:10px;cursor:pointer' : 'font:700 14px/1.2 Barlow,Arial,sans-serif;padding:5px 10px;border:2px solid #111;border-radius:8px;cursor:pointer';
  el.innerHTML = `<div class="ct-bar" style="display:flex;flex-wrap:wrap;gap:${deck?8:6}px;justify-content:center">${list.map(k => `<button type="button" data-k="${k}" style="${bStyle}">${COND_SUB[k].label}</button>`).join('')}</div><div class="ct-svg" style="flex:1;min-height:0"></div>`;
  const uid = 'ct' + Math.floor(Math.random()*1e6);
  const draw = () => {
    const s = COND_SUB[cur];
    $$('.ct-bar button', el).forEach(b => {
      const act = b.dataset.k === cur;
      b.style.background = act ? (COND_SUB[b.dataset.k].on ? '#1b5e20' : '#c8001e') : '#fff';
      b.style.color = act ? '#fff' : '#111';
    });
    const rays = s.on ? `<g stroke="#f9a825" stroke-width="5" stroke-linecap="round">
      <line x1="600" y1="68" x2="600" y2="50"/><line x1="636" y1="78" x2="650" y2="66"/>
      <line x1="646" y1="114" x2="664" y2="114"/><line x1="636" y1="150" x2="650" y2="162"/>
      <line x1="564" y1="78" x2="550" y2="66"/><line x1="554" y1="114" x2="536" y2="114"/>
      <line x1="564" y1="150" x2="550" y2="162"/></g>` : '';
    const bulbFill = s.on ? '#fff176' : '#eceff1';
    const filCol = s.on ? '#ef6c00' : '#78909c';
    const wireCol = s.on ? '#1b5e20' : '#37474f';
    const badge = s.on
      ? `<rect x="674" y="88" width="112" height="46" rx="10" fill="#e8f5e9" stroke="#1b5e20" stroke-width="4"/><text x="730" y="120" text-anchor="middle" font-size="26" font-weight="900" fill="#1b5e20">ON ✓</text>`
      : `<rect x="674" y="88" width="112" height="46" rx="10" fill="#fde8eb" stroke="#c8001e" stroke-width="4"/><text x="730" y="120" text-anchor="middle" font-size="26" font-weight="900" fill="#c8001e">OFF ✗</text>`;
    const needleAng = s.on ? (s.amp==='1.4 A'?38:s.amp==='1.2 A'?30:18) : -42;

    let body = '';
    if(s.mode === 'graphite'){
      // Solid graphite block clipped directly between the two electrodes (+ left, − right)
      // Delocalised e⁻ (negative!) flow RIGHT → LEFT towards the (+) electrode
      body = `
        <rect x="172" y="218" width="456" height="92" rx="12" fill="#37474f" stroke="#111" stroke-width="5"/>
        <g stroke="#78909c" stroke-width="3" fill="none" opacity=".7">
          <line x1="196" y1="242" x2="604" y2="242" stroke-dasharray="16 10"/>
          <line x1="196" y1="264" x2="604" y2="264" stroke-dasharray="16 10"/>
          <line x1="196" y1="286" x2="604" y2="286" stroke-dasharray="16 10"/>
        </g>
        <text x="150" y="214" text-anchor="middle" font-size="24" font-weight="900" fill="#c8001e">+</text>
        <text x="650" y="214" text-anchor="middle" font-size="24" font-weight="900" fill="#1565c0">−</text>
        <g class="${uid}-el">
          <g fill="#4caf50" stroke="#fff" stroke-width="2.5">
            <circle cx="265" cy="253" r="18"/><circle cx="355" cy="275" r="18"/><circle cx="445" cy="253" r="18"/><circle cx="535" cy="275" r="18"/>
          </g>
          <g fill="#fff" font-size="18" font-weight="900" text-anchor="middle">
            <text x="265" y="260">e⁻</text><text x="355" y="282">e⁻</text><text x="445" y="260">e⁻</text><text x="535" y="282">e⁻</text>
          </g>
          <g stroke="#a5d6a7" stroke-width="4.5" stroke-linecap="round">
            <line x1="510" y1="275" x2="472" y2="275" marker-end="url(#${uid}g)"/>
            <line x1="420" y1="253" x2="382" y2="253" marker-end="url(#${uid}g)"/>
            <line x1="330" y1="275" x2="292" y2="275" marker-end="url(#${uid}g)"/>
          </g>
        </g>
        <text x="400" y="346" text-anchor="middle" font-size="24" font-weight="900" fill="#1b5e20">Graphite rod — delocalised e⁻ flow towards (+) between layers</text>`;
    } else {
      // Beaker + electrodes (left x=180 centre, right x=600 centre)
      const liq = s.liq ? `<path d="M138 188 H642 V334 Q642 352 624 352 H156 Q138 352 138 334 Z" fill="${s.liq}"/>` : '';
      let inside = '';
      if(s.mode === 'sugar'){
        const pts = [[280,224],[395,254],[505,222],[320,308],[478,304]];
        inside = pts.map(([x,y],i) => `<g class="${uid}-fl${i}"><polygon points="${x},${y-24} ${x+22},${y-12} ${x+22},${y+12} ${x},${y+24} ${x-22},${y+12} ${x-22},${y-12}" fill="#fff" stroke="#6a1b9a" stroke-width="4"/><text x="${x}" y="${y+7}" text-anchor="middle" font-size="18" font-weight="900" fill="#6a1b9a">0</text></g>`).join('');
      } else if(s.mode === 'water'){
        const pts = [[275,228],[395,218],[510,235],[318,306],[468,304]];
        inside = pts.map(([x,y],i) => `<g class="${uid}-fl${i}"><circle cx="${x}" cy="${y}" r="14" fill="#e53935" stroke="#7f0000" stroke-width="2.5"/><circle cx="${x-14}" cy="${y+11}" r="9" fill="#fff" stroke="#111" stroke-width="2"/><circle cx="${x+14}" cy="${y+11}" r="9" fill="#fff" stroke="#111" stroke-width="2"/><text x="${x}" y="${y+5}" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">O</text></g>`).join('');
      } else if(s.mode === 'ethanol'){
        const pts = [[285,226],[410,248],[512,226],[326,308],[476,306]];
        inside = pts.map(([x,y],i) => `<g class="${uid}-fl${i}"><rect x="${x-32}" y="${y-16}" width="64" height="32" rx="16" fill="#fff" stroke="#ef6c00" stroke-width="3.5"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="16" font-weight="900" fill="#ef6c00">C₂H₅OH</text></g>`).join('');
      } else if(s.mode === 'solid_ionic'){
        let g = '';
        for(let r=0;r<3;r++) for(let c=0;c<7;c++){
          const x=268+c*44, y=242+r*42, pos=(r+c)%2===0;
          g += `<circle cx="${x}" cy="${y}" r="19" fill="${pos?'#7e57c2':'#2e7d32'}" stroke="#111" stroke-width="2.5"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">${pos?'Na⁺':'Cl⁻'}</text>`;
        }
        inside = `<g class="${uid}-vib">${g}</g><text x="400" y="204" text-anchor="middle" font-size="20" font-weight="900" fill="#c8001e">Fixed ionic lattice — ions vibrate in place</text>`;
      } else if(s.mode === 'ions_nacl' || s.mode === 'ions_cu'){
        const isCu = s.mode === 'ions_cu';
        const pSym = isCu ? 'Cu²⁺' : 'Na⁺', nSym = isCu ? 'SO₄²⁻' : 'Cl⁻';
        const pCol = isCu ? '#0277bd' : '#7e57c2', nCol = isCu ? '#ef6c00' : '#2e7d32';
        const posIons = [[310,224],[455,260],[330,312]], negIons = [[470,218],[345,266],[485,314]];
        inside = `<g class="${uid}-pos">` + posIons.map(([x,y]) => `<line x1="${x+22}" y1="${y}" x2="${x+58}" y2="${y}" stroke="${pCol}" stroke-width="4" marker-end="url(#${uid}p)"/><circle cx="${x}" cy="${y}" r="21" fill="${pCol}" stroke="#111" stroke-width="2.5"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="${isCu?14:16}" font-weight="900" fill="#fff">${pSym}</text>`).join('') + '</g>'
               + `<g class="${uid}-neg">` + negIons.map(([x,y]) => `<line x1="${x-22}" y1="${y}" x2="${x-58}" y2="${y}" stroke="${nCol}" stroke-width="4" marker-end="url(#${uid}n)"/><circle cx="${x}" cy="${y}" r="21" fill="${nCol}" stroke="#111" stroke-width="2.5"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="${isCu?13:16}" font-weight="900" fill="#fff">${nSym}</text>`).join('') + '</g>';
      }
      body = `
        ${liq}
        <path d="M134 156 V334 Q134 356 156 356 H624 Q646 356 646 334 V156" fill="none" stroke="#111" stroke-width="6"/>
        <rect x="169" y="160" width="22" height="162" rx="4" fill="#546e7a" stroke="#111" stroke-width="3"/>
        <rect x="589" y="160" width="22" height="162" rx="4" fill="#546e7a" stroke="#111" stroke-width="3"/>
        <text x="150" y="158" text-anchor="middle" font-size="24" font-weight="900" fill="#c8001e">+</text>
        <text x="630" y="158" text-anchor="middle" font-size="24" font-weight="900" fill="#1565c0">−</text>
        ${inside}`;
    }

    const bannerBg = s.on ? '#edf7ee' : '#fdf0f2', bannerBd = s.on ? '#1b5e20' : '#c8001e';
    const animCss = `<style>
      .${uid}-pos{animation:${uid}p 1.8s ease-in-out infinite alternate}
      .${uid}-neg{animation:${uid}n 1.8s ease-in-out infinite alternate}
      .${uid}-el{animation:${uid}e 1.5s ease-in-out infinite alternate}
      .${uid}-flow{stroke-dasharray:14 18;animation:${uid}w 1.1s linear infinite}
      .${uid}-vib{animation:${uid}v .38s ease-in-out infinite alternate}
      .${uid}-fl0{animation:${uid}f0 4.2s ease-in-out infinite}
      .${uid}-fl1{animation:${uid}f1 3.7s ease-in-out infinite}
      .${uid}-fl2{animation:${uid}f2 4.6s ease-in-out infinite}
      .${uid}-fl3{animation:${uid}f3 3.9s ease-in-out infinite}
      .${uid}-fl4{animation:${uid}f4 4.4s ease-in-out infinite}
      @keyframes ${uid}p{from{transform:translateX(-10px)}to{transform:translateX(14px)}}
      @keyframes ${uid}n{from{transform:translateX(10px)}to{transform:translateX(-14px)}}
      @keyframes ${uid}e{from{transform:translateX(12px)}to{transform:translateX(-14px)}}
      @keyframes ${uid}w{from{stroke-dashoffset:0}to{stroke-dashoffset:-32}}
      @keyframes ${uid}v{0%{transform:translate(-1.2px,-.8px)}50%{transform:translate(1.2px,1px)}100%{transform:translate(-.8px,1.2px)}}
      @keyframes ${uid}f0{0%,100%{transform:translate(0,0)}33%{transform:translate(18px,14px)}66%{transform:translate(-12px,20px)}}
      @keyframes ${uid}f1{0%,100%{transform:translate(0,0)}35%{transform:translate(-22px,-12px)}70%{transform:translate(16px,15px)}}
      @keyframes ${uid}f2{0%,100%{transform:translate(0,0)}40%{transform:translate(-18px,18px)}75%{transform:translate(12px,-10px)}}
      @keyframes ${uid}f3{0%,100%{transform:translate(0,0)}30%{transform:translate(22px,-16px)}65%{transform:translate(-14px,-10px)}}
      @keyframes ${uid}f4{0%,100%{transform:translate(0,0)}38%{transform:translate(-20px,-14px)}72%{transform:translate(14px,-18px)}}
    </style>`;
    $('.ct-svg', el).innerHTML = `<svg viewBox="0 0 800 446" style="width:100%;height:100%;display:block" role="img" aria-label="Conductivity test for ${s.label}: ${s.on?'conducts':'does not conduct'}" font-family="Barlow,Arial,sans-serif">
      ${animCss}
      <defs>
        <marker id="${uid}p" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${s.mode==='ions_cu'?'#0277bd':'#7e57c2'}"/></marker>
        <marker id="${uid}n" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${s.mode==='ions_cu'?'#ef6c00':'#2e7d32'}"/></marker>
        <marker id="${uid}g" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#a5d6a7"/></marker>
      </defs>
      <!-- Closed circuit wires: left electrode x=180, right electrode x=600 -->
      <path d="M180 ${s.mode==='graphite'?218:160} V64 H322 M376 64 H458 M524 64 H600 V84 M600 144 V${s.mode==='graphite'?218:160}" fill="none" stroke="${wireCol}" stroke-width="6.5" stroke-linejoin="round"/>
      ${s.on ? `<path class="${uid}-flow" d="M180 ${s.mode==='graphite'?218:160} V64 H322 M376 64 H458 M524 64 H600 V84 M600 144 V${s.mode==='graphite'?218:160}" fill="none" stroke="#81c784" stroke-width="3.5" stroke-linejoin="round"/>` : ''}
      <!-- DC Battery -->
      <line x1="322" y1="34" x2="322" y2="94" stroke="#111" stroke-width="6"/>
      <line x1="340" y1="48" x2="340" y2="80" stroke="#111" stroke-width="11"/>
      <line x1="358" y1="34" x2="358" y2="94" stroke="#111" stroke-width="6"/>
      <line x1="376" y1="48" x2="376" y2="80" stroke="#111" stroke-width="11"/>
      <text x="304" y="46" font-size="22" font-weight="900" fill="#c8001e">+</text>
      <text x="386" y="46" font-size="22" font-weight="900" fill="#1565c0">−</text>
      <!-- Ammeter at (491, 64) -->
      <circle cx="491" cy="64" r="32" fill="#fff" stroke="#111" stroke-width="4.5"/>
      <path d="M469 68 A22 22 0 0 1 513 68" fill="none" stroke="#cfd8dc" stroke-width="4"/>
      <g transform="translate(491 72) rotate(${needleAng})"><line x1="0" y1="0" x2="0" y2="-22" stroke="${s.on?'#1b5e20':'#c8001e'}" stroke-width="3.5" stroke-linecap="round"/></g>
      <circle cx="491" cy="72" r="4" fill="#111"/>
      <text x="491" y="114" text-anchor="middle" font-size="18" font-weight="900" fill="${s.on?'#1b5e20':'#555'}">${s.amp}</text>
      <!-- Light bulb centred right on x=600 wire -->
      ${rays}
      <circle cx="600" cy="114" r="30" fill="${bulbFill}" stroke="#111" stroke-width="5"/>
      <path d="M584 98 L616 130 M616 98 L584 130" stroke="${filCol}" stroke-width="4.5" stroke-linecap="round"/>
      ${badge}
      <!-- Clean unboxed substance subtitle top-left -->
      <text x="20" y="42" font-size="22" font-weight="900" fill="#111">${s.label}</text>
      <text x="20" y="68" font-size="18" font-weight="700" fill="#64748b">${s.tag}</text>
      ${body}
      <!-- Clean left-accent explanation strip (no outer black box) -->
      <rect x="20" y="382" width="760" height="54" rx="10" fill="${bannerBg}"/>
      <rect x="20" y="382" width="9" height="54" rx="4" fill="${bannerBd}"/>
      <text x="44" y="416" font-size="22" font-weight="800" fill="${bannerBd}">${s.why}</text>
    </svg>`;
  };
  $$('.ct-bar button', el).forEach(b => b.onclick = e => { e.stopPropagation(); cur = b.dataset.k; draw(); });
  draw();
};

/* ---- 1b: interactive paper chromatography lab (random starts, realistic ink smearing, Rf guides) ---- */
C['chromatography'] = el => {
  const deck = isDeck(el);
  el.classList.add('nonav');
  el.addEventListener('click', e => e.stopPropagation());
  el.style.cssText += `;display:flex;flex-direction:column;gap:${deck?12:10}px;width:100%;${deck?'height:100%;':''}min-height:0;font-family:Barlow,Arial,sans-serif`;

  const bSt = deck
    ? 'font:800 26px/1.05 Barlow,Arial,sans-serif;padding:9px 18px;border:3px solid #111;border-radius:10px;background:#fff;color:#111;cursor:pointer'
    : 'font:800 13.5px/1.1 Barlow,Arial,sans-serif;padding:6px 12px;border:2px solid #111;border-radius:7px;background:#fff;color:#111;cursor:pointer';
  const gridCols = deck ? '1.35fr 0.65fr' : 'repeat(auto-fit,minmax(260px,1fr))';

  el.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;gap:${deck?10:7}px;align-items:center;flex:none">
      <button type="button" class="ch-run" style="${bSt};background:#0284c7;border-color:#0284c7;color:#fff">▶ Run</button>
      <button type="button" class="ch-rst" style="${bSt}">↺ Reset</button>
      <button type="button" class="ch-new" style="${bSt}">↻ New sample</button>
      <span style="flex:1"></span>
      <button type="button" class="ch-rf" style="${bSt}">Guides &amp; R<sub>f</sub></button>
      <button type="button" class="ch-rev" style="${bSt}">Reveal X</button>
    </div>
    <div style="display:grid;grid-template-columns:${gridCols};gap:${deck?22:14}px;flex:1;min-height:0;align-items:stretch">
      <div style="position:relative;border:${deck?3.5:2}px solid #111;border-radius:12px;overflow:hidden;background:#fff;min-height:${deck?0:320}px;display:flex">
        <canvas class="ch-cv" style="display:block;width:100%;height:100%;${deck?'':'aspect-ratio:560/440'}"></canvas>
      </div>
      <div style="display:flex;flex-direction:column;gap:${deck?16:10}px;justify-content:center;min-width:0">
        <div style="padding:${deck?'14px 18px':'10px 12px'};border-radius:10px;border:${deck?3:2}px solid #cbd5e1;background:#f8fafc">
          <div class="ch-sf" style="font:800 ${deck?'30px':'16px'}/1.15 'Barlow',Arial,sans-serif;color:#0369a1">Solvent front: <b>0.0 cm</b></div>
          <div style="height:${deck?12:8}px;background:#e2e8f0;border-radius:99px;overflow:hidden;margin-top:${deck?10:6}px">
            <div class="ch-bar" style="height:100%;width:0%;background:#0284c7;border-radius:99px"></div>
          </div>
        </div>
        <div class="ch-rflist" style="display:none;flex-wrap:wrap;gap:${deck?'10px':'6px'}"></div>
        <div class="ch-ans" style="display:none;padding:${deck?'14px 18px':'10px 12px'};border-radius:10px;border:${deck?'3px':'2px'} solid #15803d;border-left:${deck?'10px':'6px'} solid #15803d;background:#f0fdf4;color:#14532d;font:800 ${deck?'30px':'17px'}/1.2 'Barlow',Arial,sans-serif"></div>
      </div>
    </div>`;

  const cv = $('.ch-cv', el), ctx = cv.getContext('2d');
  const btnRun = $('.ch-run', el), btnRst = $('.ch-rst', el), btnNew = $('.ch-new', el);
  const btnRf = $('.ch-rf', el), btnRev = $('.ch-rev', el);
  const sfEl = $('.ch-sf', el), barEl = $('.ch-bar', el), rfList = $('.ch-rflist', el), ansEl = $('.ch-ans', el);

  const DYES = [
    { name:'Red',    rgb:[220,38,38],  hex:'#dc2626' },
    { name:'Blue',   rgb:[29,78,216],  hex:'#1d4ed8' },
    { name:'Yellow', rgb:[234,179,8],  hex:'#ca8a04' },
    { name:'Green',  rgb:[22,163,74],  hex:'#16a34a' },
    { name:'Violet', rgb:[147,51,234], hex:'#9333ea' },
    { name:'Orange', rgb:[234,88,12],  hex:'#ea580c' },
    { name:'Teal',   rgb:[13,148,136], hex:'#0d9488' },
    { name:'Pink',   rgb:[219,39,119], hex:'#db2777' }
  ];

  // Logical canvas coordinates: 560 x 440 (uniformly scaled inside any container!)
  const CW = 560, CH = 440;
  const PAPER_X = 112, PAPER_W = 368, PAPER_TOP = 50, PAPER_BOT = 408;
  const BASE_Y = 360, TOP_CM_Y = 80; // 280 px = 10.0 cm (28 px/cm)
  const PX_PER_CM = (BASE_Y - TOP_CM_Y) / 10;
  const LANES = [158, 224, 290, 356, 422]; // X, A, B, C, D

  let sample = null, cm = 0, running = false, showGuides = false, showReveal = false, active = true;
  let scenarioBag = [];

  function pickScenario() {
    if (!scenarioBag.length) scenarioBag = ['pair', 'pair', 'triple', 'pure', 'unknown', 'insoluble'].sort(() => Math.random() - 0.5);
    return scenarioBag.pop();
  }

  function genSpacedRfs(n, hasInsol) {
    for (let tries = 0; tries < 80; tries++) {
      const vals = hasInsol ? [0] : [];
      while (vals.length < n) {
        const v = Math.round((0.16 + Math.random() * 0.72) * 50) / 50;
        if (vals.every(u => Math.abs(u - v) >= 0.14)) vals.push(v);
      }
      if (vals.length === n) return vals.sort(() => Math.random() - 0.5);
    }
    return hasInsol ? [0, 0.28, 0.56, 0.82] : [0.22, 0.44, 0.66, 0.84];
  }

  function makeSample() {
    const scen = pickScenario();
    const pool = DYES.slice().sort(() => Math.random() - 0.5);
    const hasInsol = scen === 'insoluble' || Math.random() < 0.22;
    const rfs = genSpacedRfs(4, hasInsol);
    const labels = ['A', 'B', 'C', 'D'];
    const refs = labels.map((lbl, i) => ({
      lbl,
      rgb: rfs[i] === 0 ? [45, 55, 72] : pool[i].rgb,
      hex: rfs[i] === 0 ? '#334155' : pool[i].hex,
      rf: rfs[i],
      smear: 0.28 + Math.random() * 0.34,
      wide: 0.92 + Math.random() * 0.24,
      seed: Math.random() * 10
    }));

    let xSpots = [], verdict = '';
    const idx = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
    const cloneSpot = r => ({ rgb: r.rgb, hex: r.hex, rf: r.rf, refLbl: r.lbl, smear: r.smear + (Math.random() - 0.5) * 0.08, wide: r.wide, seed: Math.random() * 10 });

    if (scen === 'pure') {
      const pick = refs.find(r => r.rf > 0) || refs[0];
      xSpots = [cloneSpot(pick)];
      verdict = `Pure substance: ${pick.lbl} only`;
    } else if (scen === 'triple') {
      const picks = idx.slice(0, 3).map(i => refs[i]).sort((a, b) => a.lbl.localeCompare(b.lbl));
      xSpots = picks.map(cloneSpot);
      verdict = `Mixture: ${picks.map(p => p.lbl).join(' + ')}`;
    } else if (scen === 'unknown') {
      const match = refs.find(r => r.rf > 0) || refs[0];
      let uRf = 0.5;
      for (let t = 0; t < 60; t++) {
        const cand = Math.round((0.18 + Math.random() * 0.70) * 50) / 50;
        if (refs.every(r => Math.abs(r.rf - cand) >= 0.12)) { uRf = cand; break; }
      }
      const uDye = pool[4];
      xSpots = [cloneSpot(match), { rgb: uDye.rgb, hex: uDye.hex, rf: uRf, refLbl: '?', smear: 0.34 + Math.random() * 0.28, wide: 1.0, seed: Math.random() * 10 }];
      verdict = `Mixture: ${match.lbl} + unknown dye`;
    } else if (scen === 'insoluble') {
      const insol = refs.find(r => r.rf === 0) || refs[0];
      const sol = refs.find(r => r.rf > 0) || refs[1];
      const picks = [insol, sol].sort((a, b) => a.lbl.localeCompare(b.lbl));
      xSpots = picks.map(cloneSpot);
      verdict = `Mixture: ${picks.map(p => p.lbl).join(' + ')} (${insol.lbl} insoluble)`;
    } else {
      const picks = idx.slice(0, 2).map(i => refs[i]).sort((a, b) => a.lbl.localeCompare(b.lbl));
      xSpots = picks.map(cloneSpot);
      verdict = `Mixture: ${picks.map(p => p.lbl).join(' + ')}`;
    }

    const targetCm = Math.round((8.2 + Math.random() * 1.0) * 10) / 10;
    sample = { refs, xSpots, verdict, targetCm, grainSeed: Math.random() * 100 };
    cm = 0; running = false; showGuides = false; showReveal = false;
    syncUI();
  }

  function styleToggle(btn, on, bg) {
    btn.style.background = on ? bg : '#fff';
    btn.style.borderColor = on ? bg : '#111';
    btn.style.color = on ? '#fff' : '#111';
  }

  function syncUI() {
    sfEl.innerHTML = `Solvent front: <b>${cm.toFixed(1)} cm</b>`;
    barEl.style.width = Math.min(100, (cm / sample.targetCm) * 100).toFixed(1) + '%';
    btnRun.textContent = running ? '⏸ Pause' : (cm >= sample.targetCm - 0.05 ? '▶ Replay' : '▶ Run');
    styleToggle(btnRf, showGuides, '#111');
    styleToggle(btnRev, showReveal, '#15803d');

    if (showGuides) {
      const pillSt = deck ? 'font-size:24px;padding:6px 12px' : 'font-size:13.5px;padding:4px 9px';
      const dotSz = deck ? 14 : 10;
      rfList.style.display = 'flex';
      rfList.innerHTML = sample.refs.map(r =>
        `<span style="display:inline-flex;align-items:center;gap:7px;border:2px solid #cbd5e1;border-radius:8px;background:#fff;font-weight:800;color:#111;${pillSt}"><i style="width:${dotSz}px;height:${dotSz}px;border-radius:50%;background:${r.hex};display:inline-block"></i>${r.lbl}: ${r.rf.toFixed(2)}</span>`
      ).join('') + sample.xSpots.filter(s => s.refLbl === '?').map(s =>
        `<span style="display:inline-flex;align-items:center;gap:7px;border:2px dashed #64748b;border-radius:8px;background:#fff;font-weight:800;color:#111;${pillSt}"><i style="width:${dotSz}px;height:${dotSz}px;border-radius:50%;background:${s.hex};display:inline-block"></i>?: ${s.rf.toFixed(2)}</span>`
      ).join('');
    } else {
      rfList.style.display = 'none';
    }

    if (showReveal) {
      ansEl.style.display = 'block';
      ansEl.textContent = sample.verdict;
    } else {
      ansEl.style.display = 'none';
    }
  }

  // Realistic smeared chromatography blot with vertical tailing & multiply pigment blending
  function drawSmearedSpot(x, risePx, spot) {
    const [r, g, b] = spot.rgb;
    const travel = risePx * spot.rf;
    const cy = BASE_Y - travel;
    const moved = travel > 2;

    ctx.save();
    ctx.globalCompositeOperation = 'multiply';

    if (!moved) {
      const rad = 8.2;
      const gr = ctx.createRadialGradient(x, BASE_Y, 1.5, x, BASE_Y, rad + 2.5);
      gr.addColorStop(0, `rgba(${r},${g},${b},0.92)`);
      gr.addColorStop(0.68, `rgba(${r},${g},${b},0.78)`);
      gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.ellipse(x, BASE_Y, rad + 2.5, rad + 1.5, 0, 0, 6.283); ctx.fill();
      ctx.restore();
      return;
    }

    const prog = Math.min(1, travel / 140);
    const rx = (8.5 + prog * 5.2) * spot.wide;
    const ry = (8.5 + prog * (10.5 + spot.smear * 12));
    const tailLen = Math.min(travel * 0.72, (16 + spot.smear * 46) * Math.min(1, travel / 55));

    const steps = 8;
    for (let k = steps; k >= 1; k--) {
      const f = k / steps;
      const ty = cy + f * tailLen;
      if (ty > BASE_Y + 3) continue;
      const trx = rx * (0.94 - f * 0.42);
      const tryy = Math.max(4, ry * (0.72 - f * 0.25));
      const a = (1 - f) * (0.11 + spot.smear * 0.14);
      const tx = x + Math.sin(spot.seed + k * 1.4) * (1.1 * f);
      ctx.fillStyle = `rgba(${r},${g},${b},${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(tx, ty, trx, tryy, 0, 0, 6.283);
      ctx.fill();
    }

    const rg = ctx.createRadialGradient(x, cy - ry * 0.08, 1.5, x, cy, Math.max(rx, ry) * 1.15);
    rg.addColorStop(0, `rgba(${r},${g},${b},0.84)`);
    rg.addColorStop(0.52, `rgba(${r},${g},${b},0.56)`);
    rg.addColorStop(0.84, `rgba(${r},${g},${b},0.18)`);
    rg.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.ellipse(x, cy, rx * 1.15, ry * 1.12, 0, 0, 6.283);
    ctx.fill();

    ctx.fillStyle = `rgba(${r},${g},${b},0.28)`;
    ctx.beginPath();
    ctx.ellipse(x + Math.sin(spot.seed) * 0.8, cy - ry * 0.12, rx * 0.62, ry * 0.52, 0, 0, 6.283);
    ctx.fill();

    ctx.restore();
  }

  function draw() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rw = cv.clientWidth > 20 ? cv.clientWidth : CW;
    const rh = cv.clientHeight > 20 ? cv.clientHeight : CH;
    const tw = Math.round(rw * dpr), th = Math.round(rh * dpr);
    if (cv.width !== tw || cv.height !== th) { cv.width = tw; cv.height = th; }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, rw, rh);

    // Uniform centered fit — zero stretching or clipping at any viewport/slide ratio!
    const sc = Math.min(rw / CW, rh / CH);
    ctx.translate((rw - CW * sc) / 2, (rh - CH * sc) / 2);
    ctx.scale(sc, sc);

    const risePx = cm * PX_PER_CM;
    const frontY = BASE_Y - risePx;

    // 1. Glass Beaker + Lid + Solvent Pool
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(86, 36); ctx.lineTo(86, 404); ctx.quadraticCurveTo(86, 424, 108, 424);
    ctx.lineTo(484, 424); ctx.quadraticCurveTo(506, 424, 506, 404); ctx.lineTo(506, 36);
    ctx.fill();

    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.moveTo(88, 386); ctx.lineTo(504, 386); ctx.lineTo(504, 404);
    ctx.quadraticCurveTo(504, 422, 484, 422); ctx.lineTo(108, 422);
    ctx.quadraticCurveTo(88, 422, 88, 404); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(88, 386); ctx.lineTo(504, 386); ctx.stroke();

    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = '#111'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.roundRect(74, 24, 444, 12, 5); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(100, 50); ctx.lineTo(492, 50); ctx.stroke();

    // 2. Chromatography Paper Strip + Wet Wavefront
    ctx.fillStyle = '#fdfbf5';
    ctx.fillRect(PAPER_X, PAPER_TOP, PAPER_W, PAPER_BOT - PAPER_TOP);

    const wetTop = cm > 0.02 ? frontY : 384;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(PAPER_X, PAPER_BOT);
    ctx.lineTo(PAPER_X, wetTop);
    for (let x = PAPER_X; x <= PAPER_X + PAPER_W; x += 12) {
      const wave = cm > 0.02 ? Math.sin(x * 0.045 + sample.grainSeed) * 2.2 + Math.cos(x * 0.11) * 1.1 : 0;
      ctx.lineTo(x, wetTop + wave);
    }
    ctx.lineTo(PAPER_X + PAPER_W, PAPER_BOT);
    ctx.closePath();
    ctx.fillStyle = 'rgba(186,230,253,0.34)';
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = 'rgba(148,163,184,0.12)'; ctx.lineWidth = 1;
    for (let gx = PAPER_X + 14; gx < PAPER_X + PAPER_W; gx += 18) {
      ctx.beginPath(); ctx.moveTo(gx, PAPER_TOP + 2); ctx.lineTo(gx, PAPER_BOT - 2); ctx.stroke();
    }
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 2.2;
    ctx.strokeRect(PAPER_X, PAPER_TOP, PAPER_W, PAPER_BOT - PAPER_TOP);

    // 3. Graphite Pencil Baseline
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(PAPER_X + 4, BASE_Y); ctx.lineTo(PAPER_X + PAPER_W - 4, BASE_Y); ctx.stroke();

    // 4. Solvent Front Dashed Line
    if (cm > 0.05) {
      ctx.save();
      ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 2.2; ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.moveTo(PAPER_X, frontY); ctx.lineTo(PAPER_X + PAPER_W, frontY); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#0369a1'; ctx.font = '800 13px Barlow,Arial,sans-serif'; ctx.textAlign = 'right';
      ctx.fillText('Solvent front', PAPER_X + PAPER_W - 6, Math.max(PAPER_TOP + 14, frontY - 6));
      ctx.restore();
    }

    // 5. Realistic Smeared Spots
    ctx.save();
    ctx.beginPath(); ctx.rect(PAPER_X + 1, PAPER_TOP + 1, PAPER_W - 2, PAPER_BOT - PAPER_TOP - 2); ctx.clip();
    sample.xSpots.forEach(sp => drawSmearedSpot(LANES[0], risePx, sp));
    sample.refs.forEach((rf, i) => drawSmearedSpot(LANES[i + 1], risePx, rf));
    ctx.restore();

    // 6. Optional Alignment Guides & Spot-Centre Crosshairs
    if ((showGuides || showReveal) && cm > 0.3) {
      ctx.save();
      sample.xSpots.forEach(sp => {
        const y = BASE_Y - risePx * sp.rf;
        ctx.strokeStyle = showReveal ? sp.hex : 'rgba(15,23,42,0.45)';
        ctx.lineWidth = showReveal ? 2.0 : 1.4;
        ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(PAPER_X, y); ctx.lineTo(PAPER_X + PAPER_W, y); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(LANES[0], y, 3.2, 0, 6.283); ctx.fill(); ctx.stroke();
      });
      if (showGuides) {
        sample.refs.forEach((rf, i) => {
          const y = BASE_Y - risePx * rf.rf;
          ctx.fillStyle = '#fff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(LANES[i + 1], y, 3.2, 0, 6.283); ctx.fill(); ctx.stroke();
        });
      }
      ctx.restore();
    }

    // 7. Lane Labels (X, A, B, C, D)
    ctx.font = '900 18px Barlow,Arial,sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#111';
    ctx.fillText('X', LANES[0], BASE_Y + 21);
    sample.refs.forEach((rf, i) => {
      ctx.fillStyle = rf.hex;
      ctx.fillText(rf.lbl, LANES[i + 1], BASE_Y + 21);
    });

    // 8. Outer Beaker Glass Outline
    ctx.strokeStyle = '#111'; ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(86, 36); ctx.lineTo(86, 404); ctx.quadraticCurveTo(86, 424, 108, 424);
    ctx.lineTo(484, 424); ctx.quadraticCurveTo(506, 424, 506, 404); ctx.lineTo(506, 36);
    ctx.stroke();

    // 9. Clean 0–10 cm Ruler
    ctx.strokeStyle = '#334155'; ctx.fillStyle = '#334155'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(64, BASE_Y); ctx.lineTo(64, TOP_CM_Y); ctx.stroke();
    ctx.font = '800 13px Barlow,Arial,sans-serif'; ctx.textAlign = 'right';
    for (let c = 0; c <= 10; c++) {
      const y = BASE_Y - c * PX_PER_CM;
      const maj = c % 2 === 0;
      ctx.beginPath(); ctx.moveTo(maj ? 52 : 57, y); ctx.lineTo(64, y); ctx.stroke();
      if (maj) ctx.fillText(String(c), 48, y + 4.5);
    }
    ctx.font = '800 12px Barlow,Arial,sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('cm', 46, TOP_CM_Y - 12);

    ctx.restore();
  }

  btnRun.onclick = e => {
    e.stopPropagation();
    if (cm >= sample.targetCm - 0.05) cm = 0;
    running = !running;
    syncUI();
  };
  btnRst.onclick = e => { e.stopPropagation(); running = false; cm = 0; syncUI(); draw(); };
  btnNew.onclick = e => { e.stopPropagation(); makeSample(); draw(); };
  btnRf.onclick  = e => { e.stopPropagation(); showGuides = !showGuides; syncUI(); draw(); };
  btnRev.onclick = e => { e.stopPropagation(); showReveal = !showReveal; syncUI(); draw(); };

  if (window.IntersectionObserver) {
    new IntersectionObserver(es => { active = es[0].isIntersecting; if (active) draw(); }, { threshold: 0.05 }).observe(el);
  }

  makeSample();
  draw();

  let lastT = performance.now(), lastW = 0, lastH = 0;
  (function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min((now - lastT) / 1000, 0.05); lastT = now;
    if (!el.isConnected || document.hidden) return;
    const cw = cv.clientWidth, ch = cv.clientHeight;
    if (cw < 20 || ch < 20) return;
    if (cw !== lastW || ch !== lastH) { lastW = cw; lastH = ch; draw(); }
    if (active && running) {
      const rate = 2.6 / (0.55 + cm * 0.22);
      cm += dt * rate;
      if (cm >= sample.targetCm) { cm = sample.targetCm; running = false; }
      syncUI();
      draw();
    }
  })(performance.now());
};
})();
