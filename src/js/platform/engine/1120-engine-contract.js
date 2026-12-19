/* ===================== v1.63 — the engine contract ===================== */
/* One way into every calculation: fcRun(methodId, input, options). Pages, the R-script export and the R validation all
   call it, so the numbers checked against R come from exactly the path users run.

   Each method is an entry of FC_ENGINES, id: {fn, cases, run, values, std}:
   - id     the method's id in validation/methods.json (tools/methods.py checks the two agree)
   - fn     the engine functions it calls; pages may no longer call them directly (tests/check_source.mjs)
   - cases  the reference-case ids it answers for, as a regular expression
   - run    (input, options) → the engine's own result (kept whole as .raw, so pages show what they always showed)
   - values (raw, input) → the numbers compared with R, named as in the reference cases
   - std    (raw) → the standard fields: n, estimate, ci, test, effect

   fcRun returns {method, input, n, estimate, ci, test, effect, warnings, values, raw, error?}. An engine that refuses
   (its result carries .error) gives error and raw, nothing else. Methods move to the contract module by module. */
const FC_ENGINE_CONTRACT='1.0';
function fcEngineFor(caseId){for(const id in FC_ENGINES){const E=FC_ENGINES[id];if(E.cases&&E.cases.test(caseId))return {id,...E}}return null}
function fcRun(id,input,opt){const E=FC_ENGINES[id];if(!E)throw new Error('No engine is registered for the method “'+id+'”.');input=input||{};opt=opt||{};
 const raw=E.run(input,opt),meta={id,contract:FC_ENGINE_CONTRACT,fn:E.fn};
 if(!raw||raw.error)return {method:meta,input:fcRunInputInfo(input),error:raw?raw.error:'No result.',raw:raw||{}};
 const std=E.std?E.std(raw,input,opt):{};
 return {method:meta,input:fcRunInputInfo(input),n:std.n,estimate:std.estimate,ci:std.ci,test:std.test,effect:std.effect,warnings:(raw.warnings||[]).slice(),values:E.values?E.values(raw,input,opt):raw,raw}}
/* How many values each input held, so a result says what it used. */
function fcRunInputInfo(I){const o={};Object.keys(I).forEach(k=>{const v=I[k];if(Array.isArray(v))o[k]=v.length;else if(v&&typeof v==='object')o[k]=Object.keys(v).length;else if(typeof v!=='function')o[k]=v});return o}
const fcGroups=g=>Array.isArray(g)?g:Object.values(g||{});
const fcGroupNames=g=>Array.isArray(g)?g.map((_,i)=>'Group '+(i+1)):Object.keys(g||{});

/* ---------- the methods on the contract ---------- */
const FC_ENGINES={
 /* Statistics Lab (v1.63) */
'descriptive':{fn:['statDescribe','tgSkew'],cases:/^(st_desc|tg_skew)/,
 run:I=>{const r=statDescribe(I.x);return r&&!r.error?{...r,skewG1:I.x.length>=3?tgSkew(I.x):NaN}:r},
 values:r=>({...r,skew_G1:r.skewG1}),std:r=>({n:r.n,estimate:{mean:r.mean,median:r.median,sd:r.sd},ci:[r.lo,r.hi]})},
't-test-two-sample':{fn:['statTTest'],cases:/^st_t_/,
 run:(I,o)=>statTTest(I.a,I.b,o.method||I.method||'welch'),
 std:r=>({n:[r.n1,r.n2],estimate:{diff:r.diff},ci:[r.lo,r.hi],test:{statistic:'t',value:r.t,df:r.df,p:r.p},effect:{d:r.d,g:r.g,gCI:[r.gLo,r.gHi]}})},
't-test-paired':{fn:['statPairedT'],cases:/^np_paired_/,
 run:I=>statPairedT(I.a,I.b),values:r=>({t:r.t,df:r.df,p:r.p,lo:r.lo,hi:r.hi,meanDiff:r.meanDiff}),
 std:r=>({n:r.n,estimate:{meanDiff:r.meanDiff},ci:[r.lo,r.hi],test:{statistic:'t',value:r.t,df:r.df,p:r.p},effect:{dz:r.dz}})},
'wilcoxon-signed-rank':{fn:['statSignedRank'],cases:/^np_sr_/,
 run:I=>statSignedRank(I.a,I.b),values:r=>({V:r.V,p:r.p}),std:r=>({n:r.n,test:{statistic:'V',value:r.V,p:r.p,method:r.method},effect:{r:r.r}})},
'mann-whitney':{fn:['statMannWhitney'],cases:/^np_mw_/,
 run:I=>statMannWhitney(I.x,I.y),values:r=>({W:r.W,p:r.p}),std:r=>({n:[r.nx,r.ny],test:{statistic:'W',value:r.W,p:r.p,method:r.method},effect:{rankBiserial:r.rbc,r:r.r}})},
'kruskal-wallis':{fn:['statKruskal'],cases:/^np_kw_/,
 run:I=>statKruskal(fcGroups(I.groups)),values:r=>({H:r.H,df:r.df,p:r.p}),std:r=>({n:r.n,test:{statistic:'H',value:r.H,df:r.df,p:r.p},effect:{eps2:r.eps2,eta2H:r.eta2H}})},
'spearman':{fn:['statSpearman'],cases:/^np_sp_/,
 run:I=>statSpearman(I.x,I.y),values:r=>({rho:r.rho,S:r.S,p:r.p}),std:r=>({n:r.n,estimate:{rho:r.rho},test:{statistic:'S',value:r.S,p:r.p,method:r.method}})},
'correlation-pearson':{fn:['statCorr'],cases:/^st_cor/,
 run:I=>statCorr(I.x,I.y),std:r=>({n:r.n,estimate:{r:r.r},ci:[r.lo,r.hi],test:{statistic:'t',value:r.t,df:r.df,p:r.p}})},
'anova-one-way':{fn:['statAnova'],cases:/^st_anova/,
 run:I=>statAnova(fcGroups(I.groups)),std:r=>({n:r.N,test:{statistic:'F',value:r.F,df:[r.df1,r.df2],p:r.p},effect:{eta2:r.eta2,omega2:r.omega2}})},
'chi-square-independence':{fn:['statChi'],cases:/^st_chi/,
 run:I=>statChi(I.table),std:r=>({n:r.N,test:{statistic:'X-squared',value:r.chi,df:r.df,p:r.p},effect:{cramerV:r.V}})},
'tukey-hsd':{fn:['statTukeyHSD','ptukeyR','qtukeyR'],cases:/^np_(tukey_|ptukey)/,
 run:I=>{if(I.q)return {grid:true,pUpper:I.q.map((q,i)=>ptukeyR(q,1,I.k[i],I.df[i],false)),qcrit:I.q.map((q,i)=>qtukeyR(0.95,1,I.k[i],I.df[i]))};return statTukeyHSD(fcGroups(I.groups),I.names||fcGroupNames(I.groups))},
 values:r=>r.grid?{pUpper:r.pUpper,qcrit:r.qcrit}:{diff:r.rows.map(x=>x.diff),lo:r.rows.map(x=>x.lo),hi:r.rows.map(x=>x.hi),p:r.rows.map(x=>x.p)},
 std:(r,I)=>r.grid?{}:{n:fcGroups(I.groups).map(g=>g.length),estimate:{diff:r.rows.map(x=>x.diff)},ci:r.rows.map(x=>[x.lo,x.hi]),test:{statistic:'q',p:r.rows.map(x=>x.p)}}}
};
