const fs=require('fs'),path=require('path');const dir=process.argv[2];
const vm=require('vm');
const jsDir=path.resolve(__dirname,'..','..','js');
globalThis.window=globalThis;
for(const p of [path.join(jsDir,'spec.js'),path.join(dir,'questions.js'),path.join(dir,'questions-bio.js'),path.join(dir,'questions-chem.js'),path.join(dir,'questions-phys.js'),path.join(dir,'gens.js'),path.join(jsDir,'cells.js'),path.join(jsDir,'diagrams.js'),path.join(jsDir,'diagq.js')])vm.runInThisContext(fs.readFileSync(p,'utf8'),{filename:path.basename(p)});
const SPEC=vm.runInThisContext('SPEC'),QUESTIONS=vm.runInThisContext('QUESTIONS'),R=vm.runInThisContext('R');
const keys=new Set();SPEC.forEach(s=>s.topics.forEach(t=>t.subs.forEach(b=>b.points.forEach(p=>keys.add(s.name[0]+p.id)))));
const strip=s=>String(s||'').replace(/<[^>]+>/g,'').trim();
const ALLOW_3=new Set(['P2.11-d1','P7.5-d1','P7.5-d2','C1.1-d1','C3.1-d3','C3.13-d1']); // explicitly 3-label diagrams only (3 circuit symbols, penetration A/B/C, 3 states, profile arrows)
let bad=0;const ids=new Set(),stems=new Map(),dupStems=[],shortExp=[];
const lenBias={B:{tot:0,hi:0},C:{tot:0,hi:0},P:{tot:0,hi:0}};
for(const q of QUESTIONS){
 if(ids.has(q.id)){console.log('dup id',q.id);bad++} ids.add(q.id);
 if(!keys.has(q.s)){console.log('bad spec',q.id);bad++}
 const N=q.dg?40:q.gen?3000:1;   // diagram questions (diagq.js): 4 options (3 only for ALLOW_3), each drawing must redraw from its seed
 for(let i=0;i<N;i++){const v=q.gen?q.gen(R):q;
  if(q.dg&&!v.svg){console.log('no drawing',q.id);bad++;break}
  if(q.dg&&DQ.make(q.id,v.seed).svg!==v.svg){console.log('not repeatable',q.id);bad++;break}
  if(v.o){const o=v.o,ok3=q.dg&&ALLOW_3.has(q.id)&&o.length===3; if((!ok3&&o.length!==4)||new Set(o).size!==o.length||o.some(x=>x==null||/undefined|Infinity|—/.test(x)||(/NaN/.test(x)&&q.s!=="C1.39"))){console.log('opts',q.id,JSON.stringify(o),v.q);bad++;break}}
  else if(typeof v.tf!=='boolean'){console.log('tf',q.id);bad++}
  if(/undefined|\bNaN\b(?!₃)/.test(v.q+v.x)&&q.s!=="C1.39"){console.log('text',q.id,v.q,v.x);bad++;break}}
 if(!q.gen){
  const st=strip(q.q).toLowerCase().replace(/\s+/g,' ');
  if(stems.has(st))dupStems.push(`${stems.get(st)} & ${q.id} ("${st.slice(0,60)}")`); else stems.set(st,q.id);
  const xs=strip(q.x);
  if(xs.length<5||/^(true|false|yes|no|correct|wrong)\.?$/i.test(xs)){console.log('placeholder explanation',q.id,JSON.stringify(q.x));bad++}
  else if(xs.length<12)shortExp.push(`${q.id} (${JSON.stringify(xs)})`);
  if(q.o&&q.o.length===4&&lenBias[q.s[0]]){
   const b=lenBias[q.s[0]],cLen=strip(q.o[0]).length,wMax=Math.max(...q.o.slice(1).map(x=>strip(x).length));
   b.tot++; if(cLen>wMax)b.hi++;
   if(cLen>wMax+12){console.log('length giveaway (>+12 chars)',q.id,`+${cLen-wMax}`,JSON.stringify(strip(q.o[0]).slice(0,55)));bad++}
  }
 }
}
const lbStr=['B','C','P'].map(s=>{const b=lenBias[s],pct=b.tot?(100*b.hi/b.tot):0;if(pct>26){console.log('length bias >26%',s,`${b.hi}/${b.tot} (${pct.toFixed(1)}%)`);bad++}return `${s} ${pct.toFixed(1)}%`}).join(' · ');
const per={};QUESTIONS.forEach(q=>per[q.s]=(per[q.s]||0)+1);
console.log(QUESTIONS.length,'questions,',QUESTIONS.filter(q=>q.gen).length,'generators,',QUESTIONS.filter(q=>q.hard).length,'harder,',QUESTIONS.filter(q=>'tf' in q).length,'T/F,',Object.keys(per).length,'points; min per point',Math.min(...Object.values(per)),'; problems',bad);
console.log('length bias (<=26%):',lbStr);
if(dupStems.length)console.log('warn dup stems ('+dupStems.length+'):',dupStems.join('; '));
if(shortExp.length)console.log('warn short explanations (<12 chars, '+shortExp.length+'):',shortExp.join(', '));
const lvs=[1,2,3].map(l=>QUESTIONS.filter(q=>q.lv===l).length),nolv=QUESTIONS.filter(q=>![1,2,3].includes(q.lv)||q.hard!==(q.lv===3));if(nolv.length){console.log('level problems',nolv.slice(0,10).map(q=>q.id).join(' '));bad+=nolv.length}
console.log('levels 1/2/3:',lvs.join(' / '));
const LEVEL=vm.runInThisContext('LEVEL'),unk=Object.keys(LEVEL).filter(id=>!QUESTIONS.some(q=>q.id===id));if(unk.length)console.log('LEVEL ids not in the bank:',unk.join(' '));
console.log('thin:',Object.entries(per).filter(([k,v])=>v<3).map(e=>e.join(':')).join(' '));
if(process.argv[3]){for(const id of process.argv[3].split(',')){const q=QUESTIONS.find(x=>x.id===id);for(let i=0;i<3;i++){const v=q.gen(R);console.log(id,'|',v.q,'|',v.o.join(' / '),'|',v.x)}}}
