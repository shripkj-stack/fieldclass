/*fc-engine:begin*/
/* Computation from 010-v1-48-two-reviewer-screening-with-agreement-statistics.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* agreement between two raters on nominal categories. Cohen's kappa with the large-sample variance of Fleiss, Cohen & Everitt (1969),
   exactly as psych::cohen.kappa (CI = kappa ± 1.96 SE, clipped to [-1, 1]); PABAK (Byrt et al. 1993); Gwet's AC1 (Gwet 2008). */
function scAgreement(a,b){if(a.length!==b.length)return {error:'No records were screened by both reviewers.'};/* v1.66: a record without a decision from both reviewers is left out (complete pairs only) */const blank=v=>v==null||/^\s*(|NA|N\/A)\s*$/i.test(String(v)),keep=a.map((v,i)=>!blank(v)&&!blank(b[i])),dropped=keep.filter(k=>!k).length;if(dropped){const R=scAgreement(a.filter((_,i)=>keep[i]),b.filter((_,i)=>keep[i]));return R.error?R:{...R,dropped}}const n=a.length;if(!n)return {error:'No records were screened by both reviewers.'};
 const labels=[...new Set([...a,...b].map(String))].sort(),q=labels.length,ix=new Map(labels.map((l,i)=>[l,i])),cnt=labels.map(()=>labels.map(()=>0));
 a.forEach((x,i)=>cnt[ix.get(String(x))][ix.get(String(b[i]))]++);
 const x=cnt.map(r=>r.map(v=>v/n)),rs=x.map(r=>r.reduce((s,v)=>s+v,0)),cs=labels.map((_,j)=>x.reduce((s,r)=>s+r[j],0));
 const po=x.reduce((s,r,i)=>s+r[i],0),pc=rs.reduce((s,v,i)=>s+v*cs[i],0);
 if(q<2)return {n,labels,cnt,q,po,pc,kappa:NaN,se:NaN,lo:NaN,hi:NaN,pabak:NaN,ac1:NaN,single:true};
 const kappa=(po-pc)/(1-pc);let t1=0,t2=0;
 for(let i=0;i<q;i++)for(let j=0;j<q;j++){if(i===j)t1+=x[i][i]*Math.pow((1-pc)-(rs[i]+cs[i])*(1-po),2);else t2+=x[i][j]*Math.pow(cs[i]+rs[j],2)}
 let v=(t1+Math.pow(1-po,2)*t2-Math.pow(po*pc-2*pc+po,2))/(n*Math.pow(1-pc,4));if(!isFinite(v)||v<0)v=0;
 const se=Math.sqrt(v),z=1.959963984540054,cl=t=>Math.max(-1,Math.min(1,t));
 const pk=labels.map((_,i)=>(rs[i]+cs[i])/2),pe=pk.reduce((s,p)=>s+p*(1-p),0)/(q-1);
 return {n,labels,cnt,q,po,pc,kappa,se,lo:cl(kappa-z*se),hi:cl(kappa+z*se),pabak:(q*po-1)/(q-1),ac1:(po-pe)/(1-pe),pe}}
function scRegion(h,label){return h.replace('<div class="tablewrap">',`<div class="tablewrap" tabindex="0" role="region" aria-label="${esc(label)}">`)}
function scKappaWord(k){return !isFinite(k)?'':k<0?'poor':k<=0.2?'slight':k<=0.4?'fair':k<=0.6?'moderate':k<=0.8?'substantial':'almost perfect'}
/* ---------- SVG rendering ---------- */
function prismaWrap(text,maxChars){const out=[];String(text).replace(/\(n = (\d+)\)/g,'(n\u00a0=\u00a0$1)').split('\n').forEach(par=>{let line='';par.split(/ +/).forEach(w=>{if((line+' '+w).trim().length>maxChars&&line){out.push(line);line=w}else line=(line+' '+w).trim()});out.push(line)});return out}
/*fc-engine:end*/
