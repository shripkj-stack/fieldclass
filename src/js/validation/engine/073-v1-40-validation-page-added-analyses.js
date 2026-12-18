/* Computation from 073-v1-40-validation-page-added-analyses.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.40: Validation page — added analyses ===================== */
function c40ValCompute(I){const ar=v=>Array.isArray(v)?v:[v],sc=a=>a.length===1?a[0]:a;switch(I.kind){
 case 'dr':{const rows=ar(I.dose).map((d,i)=>({dose:d,n:ar(I.n)[i],dead:ar(I.dead)[i]}));const f=drFit(rows,{link:I.link,log:I.log,abbott:typeof I.abbott==='number'?I.abbott:I.abbott,het:I.het,ps:ar(I.ps)});if(f.error)throw new Error(f.error);
  return {dr_a:f.a,dr_b:f.b,dr_seb:f.se[1],dr_X2:f.X2,dr_lc:f.lc.map(x=>x.dose),dr_lo:f.lc.map(x=>x.lo),dr_hi:f.lc.map(x=>x.hi)}}
 case 'km':{const f=kmFit(ar(I.time),ar(I.status));const at=ar(I.at).map(t=>kmAt(f,t));return {km_surv:sc(at.map(s=>s.S)),km_lo:sc(at.map(s=>s.lo)),km_hi:sc(at.map(s=>s.hi)),km_med:f.median,km_medlo:f.medLo,km_medhi:f.medHi}}
 case 'lr':{const r=survDiff(ar(I.time),ar(I.status),ar(I.group).map(String),I.rho);return {lr_chisq:r.chisq,lr_p:r.p,lr_O:r.O,lr_E:r.E}}
 case 'glm':{const terms=ar(I.terms).map(ar),used=new Set(terms.flat()),fac={},num={};Object.entries(I.factors||{}).forEach(([k,v])=>{if(used.has(k))fac[k]=ar(v)});Object.entries(I.nums||{}).forEach(([k,v])=>{if(used.has(k))num[k]=ar(v)});
  const m=I.m?ar(I.m):null,y=m?ar(I.y).map((v,i)=>v/m[i]):ar(I.y);const M=xaModel({y,m,factors:fac,nums:num,terms,fam:I.fam,link:I.link,offset:I.offset?ar(I.offset):null});const f=xaFitModel(M);if(f.error)throw new Error(f.error);
  const T=xaTests(M,I.type||2);const o={gl_coef:f.beta,gl_se:f.se,gl_aic:f.aic,gl_stat:sc(T.rows.map(r=>r.stat)),gl_p:sc(T.rows.map(r=>r.p))};if(I.fam==='nbinom')o.gl_theta=f.th;
  if(I.emm){const E=xaEMM(M,f,I.emm);o.gl_emm=E.emm.map(e=>e.est);o.gl_emmse=E.emm.map(e=>e.se);o.gl_pairp=sc(E.pairs.map(p=>p.p))}return o}
 case 'pw':{const o={...I};let r;if(I.fn==='t')r=pwT(o);else if(I.fn==='anova')r=pwAnova(o);else if(I.fn==='prop')r=pwProp(o);else r=pwR(o);return {pw:I.solve==='n'?r.n:I.solve==='delta'?r.delta:r.power}}
 case 'circ':{const d=ciDesc(ar(I.deg).map(x=>x*Math.PI/180));return {ci_mu:d.mu*180/Math.PI,ci_rbar:d.rbar,ci_p:d.p,ci_sd:d.circSD,ci_kappa:d.kappa,ci_delta:d.delta*180/Math.PI}}
 case 'ww':{const w=ciWatsonWilliams(ar(I.g).map(g=>ar(g).map(x=>x*Math.PI/180)));return {ww_F:w.F,ww_p:w.p}}
 case 'mcn':{const r=mcNemar(ar(I.t).map(ar));return {mc_chi:r.chi,mc_p:r.p,mc_chiU:r.chiU,mc_pU:r.pU,mc_pe:r.pExact}}
 case 'mantel':{const A=ar(I.A).map(ar),B=ar(I.B).map(ar);const t=mtTest(mtDist(A,I.dA),mtDist(B,'euclid'),{method:I.method,perm:0});return {mt_r:t.r}}}return {}}
