/*fc-engine:begin*/
/* ===================== v1.97 — no engine starts with input it cannot use ===================== */
/* The pages read and clean what a user types, and say what they left out. This is the second guard, inside fcRun: a value that is
   not a finite number, a table with rows of different length, lists that belong together but differ in length. Before, some engines gave
   an ordinary-looking result for such input, and four did not end. The formulas are not touched: input that passes is not changed.

   FC_NEED: method (or “method op”) → rules, separated by “;”. A rule is a letter and the inputs it is for (a.b = b inside a):
   n  a list of finite numbers          c  the same, none below 0        s  single finite numbers     p  the same, above 0
   m  a table of finite numbers         t  the same, none below 0        o  a table in which null or NaN means “missing”
   g  groups, each a list of numbers    r  a list of records: r arr:yi,vi (each field a finite number; s? = may be missing)
   =  lists of the same length
   A method without a rule is in FC_NEED_NONE with the reason; tests/wrong_input.mjs keeps the two complete. */
const FC_NEED={
 'descriptive':'n x','t-test-two-sample':'n a,b','t-test-paired':'n a,b;= a,b','wilcoxon-signed-rank':'n a,b;= a,b','mann-whitney':'n x,y',
 'kruskal-wallis':'g groups','spearman':'n x,y;= x,y','correlation-pearson':'n x,y;= x,y','anova-one-way':'g groups','chi-square-independence':'t table','tukey-hsd':'g groups;n q,k,df;= q,k,df',
 'effect-sizes-continuous metaMDFromRaw':'n valsT,valsC',
 'meta-random-effects metaFit':'r arr:yi,vi','meta-random-effects metaReg':'n y;c v;m X;= y,v,X','meta-random-effects metaTauREML':'r arr:yi,vi','meta-random-effects metaTauDL':'r arr:yi,vi',
 'meta-sensitivity metaFit':'r arr:yi,vi','meta-regression metaReg':'n y;c v;m X;= y,v,X','publication-bias-egger':'n y;c v;= y,v','publication-bias-trimfill':'n y;c v;= y,v','meta-multilevel mlFit':'n y;c v;m X;= y,v,X,cl',
 'screening-agreement':'= a,b','welch-anova-posthoc gcStats':'n v','welch-anova-posthoc gcWelch':'g groups','welch-anova-posthoc gcGamesHowell':'g groups','welch-anova-posthoc gcDunn':'g groups','welch-anova-posthoc gcTukey':'g groups',
 'shapiro-wilk tgSW':'n x0','shapiro-wilk tgNorm':'n v','levene-brown-forsythe':'g groups','fisher-exact':'t t','goodness-of-fit tgGof':'c obs,pr','goodness-of-fit tgBinom':'s x,n,p0','goodness-of-fit fcPropCI':'s x,n',
 'friedman':'o M','linear-regression-simple':'n x,y;= x,y','mcnemar':'t t','ks-uniform':'n x',
 'linear-models xaFitModel':'n M.y','glm xaFitModel':'c M.y','glm xaIRLS':'n y;m X;= y,X','zero-inflated-hurdle glmZiFit':'c y;m X,Z;= y,X,Z',
 'lmm mmFitLMM':'n D.y;m D.X;= D.y,D.X','glmm mmFitGLMM':'c D.y;m D.X;= D.y,D.X','lmm mmFitAny':'n D.y;m D.X;= D.y,D.X','glmm mmFitAny':'n D.y;m D.X;= D.y,D.X','model-selection':'r list:M.logLik',
 'dataviz dvHist':'n x','dataviz dvKde':'n x','dataviz dvQQ':'n y','dataviz dvLm':'n x,y;= x,y','dataviz dvSummary':'n v','dataviz dvHclust':'m D',
 'diversity-indices bioDiversity':'c ns','diversity-indices bioRarefy':'c ns;s n','diversity-indices bioRareCurve':'c ns','similarity-indices':'c xs,ys;= xs,ys','hutcheson bioHutcheson':'c a,b','mark-recapture-closed':'s M,C,R','dispersion-indices':'c x',
 'importance-value bioIVI':'r sp:n','importance-value pcqAnalysis':'r rows:dist','schnabel':'r rows:n,m','removal':'c catchv',
 'population-growth growthSeries':'n t;c N;= t,N','population-growth growthTwoPoint':'s N0,Nt,t','population-growth lifeTable':'n x;c nx,mx;= x,nx,mx','degree-days':'r days:tmin,tmax;s tl','length-weight':'n L,W;= L,W',
 'resource-selection':'c used,avail;= names,used,avail','niche nicheBreadth':'c u,avail;= u,avail','niche nicheOverlap':'c u1,u2;= u1,u2','incidence-richness':'t X','species-association':'n x,y;= x,y','hardy-weinberg':'s nAA,nAa,naa',
 'multivariate-ordination msDistance':'m X','multivariate-ordination msTransform':'m X','multivariate-ordination msHclust':'m D','multivariate-ordination msPCoA':'m D','multivariate-ordination msPCA':'m Y','multivariate-ordination msNMDS':'m D','multivariate-ordination msNmdsInit':'m D','multivariate-ordination msEnvfit':'m X',
 'multivariate-groups':'m D;= D,groups','mantel mtDist':'m rows','mantel mtTest':'m D1,D2;= D1,D2','indicator-species msIndVal':'t X;= X,groups','indicator-species msIndStat':'t X;= X,gi','indicator-species msSimper':'t X;= X,groups',
 'constrained-ordination':'m R.X;t R.Y;= R.X,R.Y','beta-partitioning bpCore':'t X','beta-partitioning bpGroups':'t X;= X,groups','dose-response':'r rows:dose,n,dead',
 'survival kmFit':'c time;c status;= time,status','survival survDiff':'c time;c status;= time,status,group','cox-regression coxFit':'c time;c status;= time,status',
 'bayes-t-test byTwo':'n a,b','bayes-t-test byPairs':'n a,b;= a,b','bayes-correlation':'n x,y;= x,y','bayes-proportion byProp':'s x,n','bayes-proportion byProp2':'s x1,n1,x2,n2','bayes-meta':'n y;c se;= y,se',
 'point-pattern':'m P,ring','spatial-autocorrelation':'m P;n y;= P,y','home-range hrAnimal':'m P','home-range hrProject':'n lat,lon;= lat,lon','circular ciDesc':'n rad','circular ciWatsonWilliams':'g groups',
 'occupancy':'o P.y','n-mixture nmFit':'o P.y','distance-sampling dsFit':'c x;s w','distance-sampling dsDensity':'r T:L,n','behaviour-time-budget bhBudget':'r R:s?','behaviour-sequences bhQuasi':'t N',
 'functional-diversity':'t X.A','matrix-population mpAnalyse':'t A','matrix-population mpProject':'t A;c n0','functional-response frFit':'r D:N,e','functional-response frShape':'r D:N,e','biotic-index':'t V','nonlinear-curves':'r D:x,y','interaction-network':'t W',
 'power pwT':'p o.n,o.sd,o.sig;s o.delta','power pwAnova':'p o.groups,o.n,o.bv,o.wv,o.sig','power pwProp':'p o.n,o.sig;s o.p1,o.p2','power pwR':'p o.n,o.sig;s o.r','hill-numbers inxPrep':'c raw'};
/* No rule: the engine itself refuses or leaves out such input, or it takes no measured values */
const FC_NEED_NONE={'effect-sizes-binary':'the engine refuses','effect-size-choice':'the engine refuses','mm-residual-simulation':'takes a fitted model','data-quality-iqr':'finds and leaves out what is not a number','lab-calculators':'an empty field is the one to solve','cjs':'takes histories of 0 and 1 as text','popan':'takes histories of 0 and 1 as text'};
const FC_NEED_READ=new Map();
function fcNeedRules(id,op){const k=op?id+' '+op:id;let R=FC_NEED_READ.get(k);if(R===undefined){const s=FC_NEED[k]||FC_NEED[id];R=s?s.split(';').map(x=>{const [,t,l]=/^(\S)\s+(.+)$/.exec(x.trim()),[a,f]=l.split(':');return {t,at:t==='r'?[a]:a.split(','),f:f?f.split(','):null}}):null;FC_NEED_READ.set(k,R)}return R}
/* the names of the arguments, for calls that give them as a list: metaFit:I=>I.args?metaFit(...I.args):metaFit(I.arr,I.model) */
const FC_NEED_ARGS=new Map();
function fcNeedInput(id,op,E,I){if(!Array.isArray(I.args))return I;const k=id+' '+op;let N=FC_NEED_ARGS.get(k);if(!N){const m=/\((I\.\w+(?:\s*,\s*I\.\w+)*)\)\s*$/.exec(String(E.ops[op]));N=m?m[1].split(',').map(x=>x.trim().slice(2)):[];FC_NEED_ARGS.set(k,N)}const o={};N.forEach((n,i)=>{o[n]=I.args[i]});return o}
/* '' = the input can be used. Otherwise what is wrong; {empty:true} when a list is only missing or empty: many engines say this better themselves */
function fcNeedCheck(R,I){const get=p=>{let v=I;for(const k of p.split('.')){if(v===null||v===undefined)return undefined;v=v[k]}return v},fin=x=>typeof x==='number'&&x-x===0,L=v=>Array.isArray(v)||ArrayBuffer.isView(v),
 num=(v,name,neg,miss)=>{for(let i=0;i<v.length;i++){const x=v[i];if(!fin(x)){if(miss&&(x===null||x===undefined||x!==x))continue;return `Value ${i+1} of ${name} is not a number that can be used${typeof x==='string'?` (“${x.slice(0,20)}”)`:''}. Correct or remove it.`}if(neg&&x<0)return `Value ${i+1} of ${name} is ${x}, but it must be 0 or more.`}return ''};
 for(const r of R){if(r.t==='='){const n=r.at.map(p=>[p,get(p)]).filter(x=>L(x[1]));for(const x of n)if(x[1].length!==n[0][1].length)return {text:`${n[0][0]} and ${x[0]} belong together, but they have ${n[0][1].length} and ${x[1].length} entries.`};continue}
  for(const p of r.at){const v=get(p);if(v===undefined||v===null){continue}
   if(r.t==='s'||r.t==='p'){if(!fin(v))return {text:`${p.replace(/^o\./,'')} is not a number that can be used.`};if(r.t==='p'&&v<=0)return {text:`${p.replace(/^o\./,'')} must be above 0.`};continue}
   if(r.t==='r'){if(!L(v))continue;if(!v.length)return {text:'There are no values.',empty:true};for(let i=0;i<v.length;i++)for(const F of r.f){const q=F.endsWith('?'),f=q?F.slice(0,-1):F;let x=v[i];for(const k of f.split('.'))x=x===null||x===undefined?undefined:x[k];if(!fin(x)&&!(q&&(x===null||x===undefined||x!==x)))return {text:`Row ${i+1}: “${f}” is not a number that can be used. Correct or remove the row.`}}continue}
   if(r.t==='g'){const G=L(v)?[...v]:Object.values(v),N=L(v)?G.map((_,i)=>'group '+(i+1)):Object.keys(v);if(!G.length)return {text:'There are no groups.',empty:true};for(let i=0;i<G.length;i++){if(!L(G[i]))return {text:`${N[i]} holds no list of values.`};if(!G[i].length)return {text:`${N[i]} holds no values.`,empty:true};const e=num(G[i],`“${N[i]}”`);if(e)return {text:e}}continue}
   if(!L(v))return {text:`${p} is not a list of values.`};if(!v.length)return {text:'There are no values.',empty:true};
   if(r.t==='n'||r.t==='c'){const e=num(v,p,r.t==='c');if(e)return {text:e};continue}
   for(let i=0;i<v.length;i++){if(!L(v[i]))return {text:`Row ${i+1} is not a list of values.`};if(v[i].length!==v[0].length)return {text:`Row ${i+1} has ${v[i].length} values, but row 1 has ${v[0].length}.`};const e=num(v[i],`row ${i+1}`,r.t==='t',r.t==='o');if(e)return {text:e}}
   if(!v[0].length)return {text:'There are no values.',empty:true}}}
 return ''}
/*fc-engine:end*/
