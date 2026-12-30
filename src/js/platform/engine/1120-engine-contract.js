/*fc-engine:begin*/
/* ===================== v1.63 — the engine contract ===================== */
/* One way into every calculation: fcRun(methodId, input, options). Pages, the R-script export and the R validation all
   call it, so the numbers checked against R come from exactly the path users run.

   Each method is an entry of FC_ENGINES, id: {fn, cases, run, values, std}:
   - id     the method's id in validation/methods.json (tools/methods.py checks the two agree)
   - fn     the engine functions it calls; pages may no longer call them directly (tests/check_source.mjs)
   - cases  the reference-case ids it answers for, as a regular expression
   - run    (input, options) → the engine's own result (kept whole as .raw, so pages show what they always showed),
            or ops: {name: input → result}, one operation per engine function, chosen by input.op (v1.64)
   - values (raw, input) → the numbers compared with R, named as in the reference cases
   - std    (raw) → the standard fields: n, estimate, ci, test, effect

   fcRun returns {method, input, n, estimate, ci, test, effect, warnings, values, raw, error?}. An engine that refuses
   (its result carries .error) gives error and raw, nothing else. Methods move to the contract module by module. */
const FC_ENGINE_CONTRACT='1.0';
function fcEngineFor(caseId){for(const id in FC_ENGINES){const E=FC_ENGINES[id];if(E.cases&&E.cases.test(caseId))return {id,...E}}return null}
/* Functions told of every fcRun call (the method id), e.g. to note which methods an analysis ran (v1.64) */
const FC_RUN_OBSERVERS=[];
/* observers are told when the method has finished (a long fit counts from its end) */
function fcRun(id,input,opt){const r=fcRunCore(id,input,opt);for(const f of FC_RUN_OBSERVERS)try{f(id)}catch(e){}return r}
function fcRunCore(id,input,opt){const E=FC_ENGINES[id];if(!E)throw new Error('No engine is registered for the method “'+id+'”.');input=input||{};opt=opt||{};
 const op=E.run?undefined:(input.op||Object.keys(E.ops)[0]),f=E.run||E.ops[op];if(!f)throw new Error('The method “'+id+'” has no operation “'+op+'”.');
 const meta={id,contract:FC_ENGINE_CONTRACT,fn:E.fn,op};
 /* v1.97: input that cannot be used is refused before the engine starts (1214-input-checks.js). Is a list only empty, the engine may say so in its own words */
 const N=fcNeedRules(id,op),bad=N?fcNeedCheck(N,E.run?input:fcNeedInput(id,op,E,input)):'';let raw;
 if(bad){if(bad.empty)try{raw=f(input,opt)}catch(e){raw=null}if(!raw||typeof raw!=='object'||!raw.error)raw={error:bad.text}}else raw=f(input,opt);
 /* an engine may return a number, an array or null: only an object carrying .error is a refusal */
 if(raw&&typeof raw==='object'&&!Array.isArray(raw)&&raw.error)return {method:meta,input:fcRunInputInfo(input),error:raw.error,raw};
 if(!E.run)return {method:meta,input:fcRunInputInfo(input),warnings:raw&&Array.isArray(raw.warnings)?raw.warnings.slice():[],values:raw,raw};
 const std=E.std?E.std(raw,input,opt):{};
 return {method:meta,input:fcRunInputInfo(input),n:std.n,estimate:std.estimate,ci:std.ci,test:std.test,effect:std.effect,warnings:(raw.warnings||[]).slice(),values:E.values?E.values(raw,input,opt):raw,raw}}
/* How many values each input held, so a result says what it used. */
function fcRunInputInfo(I){const o={};Object.keys(I).forEach(k=>{const v=I[k];if(Array.isArray(v))o[k]=v.length;else if(v&&typeof v==='object')o[k]=Object.keys(v).length;else if(typeof v!=='function')o[k]=v});return o}
const fcGroups=g=>Array.isArray(g)?g:Object.values(g||{});
const fcGroupNames=g=>Array.isArray(g)?g.map((_,i)=>'Group '+(i+1)):Object.keys(g||{});

/* the method of a function shared by several methods, chosen from its arguments (v1.64) */
function fcEffectMethod(m){return m==='logOR'||m==='logRR'||m==='RD'||m==='PETO'?'effect-sizes-binary':m==='logChoice'?'effect-size-choice':'effect-sizes-continuous'}
function fcXaMethod(M){const g=o=>o&&(o.fam||o.family),f=M&&(g(M)||g(M.o)||(M.M&&(g(M.M)||g(M.M.o))));return f&&f!=='gaussian'?'glm':'linear-models'}
function fcMmFamMethod(f){return f&&f!=='gaussian'?'glmm':'lmm'}
function fcMmMethod(M){const f=M&&(M.family||(M.D&&M.D.family));return f&&f!=='gaussian'?'glmm':'lmm'}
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
 run:(I,o)=>statSignedRank(I.a,I.b,o.ties),values:r=>({V:r.V,p:r.p}),std:r=>({n:r.n,test:{statistic:'V',value:r.V,p:r.p,method:r.method},effect:{r:r.r}})},
'mann-whitney':{fn:['statMannWhitney'],cases:/^np_mw_/,
 run:(I,o)=>statMannWhitney(I.x,I.y,o.ties),values:r=>({W:r.W,p:r.p}),std:r=>({n:[r.nx,r.ny],test:{statistic:'W',value:r.W,p:r.p,method:r.method},effect:{rankBiserial:r.rbc,r:r.r}})},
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
 std:(r,I)=>r.grid?{}:{n:fcGroups(I.groups).map(g=>g.length),estimate:{diff:r.rows.map(x=>x.diff)},ci:r.rows.map(x=>[x.lo,x.hi]),test:{statistic:'q',p:r.rows.map(x=>x.p)}}},
 /* every other module (v1.64): one operation per engine function; the pages and the validation routers call them
    through fcRun, so the path is the same. The method of a shared function is chosen from its arguments. */
 'effect-sizes-binary':{fn:['metaEffect'],cases:/(?:^es_(bcg|zero|double_zero)_)/,
  ops:{metaEffect:I=>I.args?metaEffect(...I.args):metaEffect(I.m,I.r)}},
 'effect-sizes-continuous':{fn:['metaEffect','metaMDFromRaw','smdAudit','smdHistoryFlags'],cases:/(?:^es_(norm|md_raw|small_smd))/,
  ops:{smdHistoryFlags:I=>I.args?smdHistoryFlags(...I.args):smdHistoryFlags(I.h),smdAudit:I=>I.args?smdAudit(...I.args):smdAudit(I.list),metaEffect:I=>I.args?metaEffect(...I.args):metaEffect(I.m,I.r),metaMDFromRaw:I=>I.args?metaMDFromRaw(...I.args):metaMDFromRaw(I.valsT,I.valsC)}},
 'effect-size-choice':{fn:['metaEffect'],cases:/(?:^es_choice)/,
  ops:{metaEffect:I=>I.args?metaEffect(...I.args):metaEffect(I.m,I.r)}},
 'meta-random-effects':{fn:['metaFit','metaReg','metaPredict','metaTauREML','metaTauDL','rvGradeCertainty'],cases:/(?:^ma_(?!.*(loo|subgroup)))|(?:^pi_)/,
  ops:{rvGradeCertainty:I=>I.args?rvGradeCertainty(...I.args):rvGradeCertainty(I.start,I.down,I.up),metaFit:I=>I.args?metaFit(...I.args):metaFit(I.arr,I.model,I.kh,I.z),metaReg:I=>I.args?metaReg(...I.args):metaReg(I.y,I.v,I.X,I.opt),metaPredict:I=>I.args?metaPredict(...I.args):metaPredict(I.fit),metaTauREML:I=>I.args?metaTauREML(...I.args):metaTauREML(I.arr),metaTauDL:I=>I.args?metaTauDL(...I.args):metaTauDL(I.arr)}},
 'meta-sensitivity':{fn:['metaFit'],cases:/(?:_loo)|(?:^ma_bcg_subgroup)/,
  ops:{metaFit:I=>I.args?metaFit(...I.args):metaFit(I.arr,I.model,I.kh,I.z)}},
 'meta-regression':{fn:['metaReg','metaDesign'],cases:/(?:^mr_)/,
  ops:{metaReg:I=>I.args?metaReg(...I.args):metaReg(I.y,I.v,I.X,I.opt),metaDesign:I=>I.args?metaDesign(...I.args):metaDesign(I.studies,I.mods,I.refs)}},
 'publication-bias-egger':{fn:['eggerTest'],cases:/(?:^eg_)/,
  ops:{eggerTest:I=>I.args?eggerTest(...I.args):eggerTest(I.y,I.v,I.opt)}},
 'publication-bias-trimfill':{fn:['trimFill'],cases:/(?:^tf_)/,
  ops:{trimFill:I=>I.args?trimFill(...I.args):trimFill(I.y,I.v,I.opt)}},
 'meta-multilevel':{fn:['mlFit','mlPredict'],cases:/(?:^ml_)/,
  ops:{mlFit:I=>I.args?mlFit(...I.args):mlFit(I.y,I.v,I.X,I.cl,I.opt),mlPredict:I=>I.args?mlPredict(...I.args):mlPredict(I.f,I.x)}},
 'screening-agreement':{fn:['scAgreement'],cases:/(?:^ka_)/,
  ops:{scAgreement:I=>I.args?scAgreement(...I.args):scAgreement(I.a,I.b)}},
 'welch-anova-posthoc':{fn:['gcWelch','gcGamesHowell','gcDunn','gcTukey','gcCLD','gcStats'],cases:/(?:^ph_)/,
  ops:{gcStats:I=>I.args?gcStats(...I.args):gcStats(I.v),gcWelch:I=>I.args?gcWelch(...I.args):gcWelch(I.groups),gcGamesHowell:I=>I.args?gcGamesHowell(...I.args):gcGamesHowell(I.groups,I.labels),gcDunn:I=>I.args?gcDunn(...I.args):gcDunn(I.groups,I.labels,I.method),gcTukey:I=>I.args?gcTukey(...I.args):gcTukey(I.groups,I.labels),gcCLD:I=>I.args?gcCLD(...I.args):gcCLD(I.k,I.rows,I.alpha,I.order)}},
 'shapiro-wilk':{fn:['tgSW','tgNorm'],cases:/(?:^tg_sw_)/,
  ops:{tgNorm:I=>I.args?tgNorm(...I.args):tgNorm(I.v),tgSW:I=>I.args?tgSW(...I.args):tgSW(I.x0)}},
 'levene-brown-forsythe':{fn:['tgLevene'],cases:/(?:^tg_lev_)/,
  ops:{tgLevene:I=>I.args?tgLevene(...I.args):tgLevene(I.groups,I.center)}},
 'fisher-exact':{fn:['tgFisher2'],cases:/(?:^tg_fisher_)/,
  ops:{tgFisher2:I=>I.args?tgFisher2(...I.args):tgFisher2(I.t,I.conf)}},
 'goodness-of-fit':{fn:['tgGof','tgBinom','fcPropCI'],cases:/(?:^tg_(gof|binom|propci)_)/,
  ops:{tgGof:I=>I.args?tgGof(...I.args):tgGof(I.obs,I.pr),tgBinom:I=>I.args?tgBinom(...I.args):tgBinom(I.x,I.n,I.p0,I.conf,I.ci),fcPropCI:I=>I.args?fcPropCI(...I.args):fcPropCI(I.x,I.n,I.method,I.conf,I.p0)}},
 'friedman':{fn:['tgFriedman'],cases:/(?:^tg_friedman_)/,
  ops:{tgFriedman:I=>I.args?tgFriedman(...I.args):tgFriedman(I.M)}},
 'linear-regression-simple':{fn:['tgLinReg'],cases:/(?:^tg_linreg_)/,
  ops:{tgLinReg:I=>I.args?tgLinReg(...I.args):tgLinReg(I.x,I.y,I.conf)}},
 'mcnemar':{fn:['mcNemar'],cases:/(?:^c40_mc_)/,
  ops:{mcNemar:I=>I.args?mcNemar(...I.args):mcNemar(I.t)}},
 'ks-uniform':{fn:['mmKSunif'],cases:/(?:^ks_)/,
  ops:{mmKSunif:I=>I.args?mmKSunif(...I.args):mmKSunif(I.x)}},
 'linear-models':{fn:['xaFitModel','xaTests','xaEMM'],cases:/(?:^c40_glm_(anova|ancova|slopes|lm_))/,
  ops:{xaFitModel:I=>I.args?xaFitModel(...I.args):xaFitModel(I.M,I.contr),xaTests:I=>I.args?xaTests(...I.args):xaTests(I.model,I.type),xaEMM:I=>I.args?xaEMM(...I.args):xaEMM(I.model,I.fit,I.fac)}},
 'glm':{fn:['xaFitModel','xaIRLS','xaTests','xaEMM'],cases:/(?:^c40_glm_(pois|nb|bin|zeroheavy|sep|aliased))/,
  ops:{xaFitModel:I=>I.args?xaFitModel(...I.args):xaFitModel(I.M,I.contr),xaIRLS:I=>I.args?xaIRLS(...I.args):xaIRLS(I.y,I.X,I.o),xaTests:I=>I.args?xaTests(...I.args):xaTests(I.model,I.type),xaEMM:I=>I.args?xaEMM(...I.args):xaEMM(I.model,I.fit,I.fac)}},
 'zero-inflated-hurdle':{fn:['glmZiFit','glmZiFitAll','glmZiPred'],cases:/(?:^c43_zi_)/,
  ops:{glmZiPred:I=>I.args?glmZiPred(...I.args):glmZiPred(I.R,I.fac),glmZiFitAll:I=>I.args?glmZiFitAll(...I.args):glmZiFitAll(I.R),glmZiFit:I=>I.args?glmZiFit(...I.args):glmZiFit(I.kind,I.y,I.X,I.Z,I.off,I.start)}},
 'power':{fn:['pwT','pwAnova','pwProp','pwR'],cases:/(?:^c40_pw_)/,
  ops:{pwT:I=>I.args?pwT(...I.args):pwT(I.o),pwAnova:I=>I.args?pwAnova(...I.args):pwAnova(I.o),pwProp:I=>I.args?pwProp(...I.args):pwProp(I.o),pwR:I=>I.args?pwR(...I.args):pwR(I.o)}},
 'lmm':{fn:['mmFitLMM','mmSatterthwaite','mmR2','mmCoefTable','mmFitAny','mmICC','mmOverdisp'],cases:/(?:^mm_lmm_)|(?:^mm_x_(singular|unbal|threegroups|constant))|(?:^c42_rs_fish)/,
  ops:{mmOverdisp:I=>I.args?mmOverdisp(...I.args):mmOverdisp(I.M),mmICC:I=>I.args?mmICC(...I.args):mmICC(I.M,I.r2),mmFitAny:I=>I.args?mmFitAny(...I.args):mmFitAny(I.D,I.fam,I.opt),mmFitLMM:I=>I.args?mmFitLMM(...I.args):mmFitLMM(I.D,I.reml),mmSatterthwaite:I=>I.args?mmSatterthwaite(...I.args):mmSatterthwaite(I.M),mmR2:I=>I.args?mmR2(...I.args):mmR2(I.M),mmCoefTable:I=>I.args?mmCoefTable(...I.args):mmCoefTable(I.M,I.df)}},
 'glmm':{fn:['mmFitGLMM','mmOverdisp','mmR2','mmFitAny','mmICC'],cases:/(?:^mm_glmm_)|(?:^mm_x_glmm_)|(?:^c42_rs_bird)/,
  ops:{mmICC:I=>I.args?mmICC(...I.args):mmICC(I.M,I.r2),mmFitAny:I=>I.args?mmFitAny(...I.args):mmFitAny(I.D,I.fam,I.opt),mmFitGLMM:I=>I.args?mmFitGLMM(...I.args):mmFitGLMM(I.D,I.fam,I.opt),mmOverdisp:I=>I.args?mmOverdisp(...I.args):mmOverdisp(I.M),mmR2:I=>I.args?mmR2(...I.args):mmR2(I.M)}},
 'model-selection':{fn:['mmICTable'],cases:/(?:^mm_select_)/,
  ops:{mmICTable:I=>I.args?mmICTable(...I.args):mmICTable(I.list,I.n)}},
 'mm-residual-simulation':{fn:['mmSimulate','mmSimCheck'],cases:/^$no-case^/,
  ops:{mmSimulate:I=>I.args?mmSimulate(...I.args):mmSimulate(I.M,I.nsim,I.seed),mmSimCheck:I=>I.args?mmSimCheck(...I.args):mmSimCheck(I.M,I.nsim,I.seed)}},
 'dataviz':{fn:['dvHist','dvKde','dvQQ','dvLm','dvCorMatrix','dvSummary','dvScale','dvHclust','dvPretty'],cases:/(?:^dv_)/,
  ops:{dvHist:I=>I.args?dvHist(...I.args):dvHist(I.x,I.opt),dvKde:I=>I.args?dvKde(...I.args):dvKde(I.x,I.at,I.bw),dvQQ:I=>I.args?dvQQ(...I.args):dvQQ(I.y),dvLm:I=>I.args?dvLm(...I.args):dvLm(I.x,I.y,I.at,I.level),dvCorMatrix:I=>I.args?dvCorMatrix(...I.args):dvCorMatrix(I.cols,I.method,I.adjust),dvSummary:I=>I.args?dvSummary(...I.args):dvSummary(I.v),dvScale:I=>I.args?dvScale(...I.args):dvScale(I.M,I.by),dvHclust:I=>I.args?dvHclust(...I.args):dvHclust(I.D,I.method),dvPretty:I=>I.args?dvPretty(...I.args):dvPretty(I.lo,I.up,I.n,I.minN)}},
 'data-quality-iqr':{fn:['dqIQRFences'],cases:/(?:^dq_)/,
  ops:{dqIQRFences:I=>I.args?dqIQRFences(...I.args):dqIQRFences(I.values)}},
 'diversity-indices':{fn:['bioDiversity','bioRarefy','divDominanceHTML','bioRareCurve'],cases:/(?:^eco_div)|(?:^bt_dom_)/,
  ops:{bioRareCurve:I=>I.args?bioRareCurve(...I.args):bioRareCurve(I.ns,I.mark),divDominanceHTML:I=>I.args?divDominanceHTML(...I.args):divDominanceHTML(I.items,I.scale,I.occ,I.nOcc,I.base),bioDiversity:I=>I.args?bioDiversity(...I.args):bioDiversity(I.ns),bioRarefy:I=>I.args?bioRarefy(...I.args):bioRarefy(I.ns,I.n)}},
 'similarity-indices':{fn:['bioSimilarity'],cases:/(?:^eco_beta)/,
  ops:{bioSimilarity:I=>I.args?bioSimilarity(...I.args):bioSimilarity(I.xs,I.ys)}},
 'hutcheson':{fn:['bioHutcheson','bioHutchesonDiv'],cases:/(?:^eco_hutcheson)/,
  ops:{bioHutchesonDiv:I=>I.args?bioHutchesonDiv(...I.args):bioHutchesonDiv(I.ra,I.rb),bioHutcheson:I=>I.args?bioHutcheson(...I.args):bioHutcheson(I.a,I.b)}},
 'mark-recapture-closed':{fn:['bioChapman'],cases:/(?:^eco_mr)/,
  ops:{bioChapman:I=>I.args?bioChapman(...I.args):bioChapman(I.M,I.C,I.R)}},
 'dispersion-indices':{fn:['bioDispersion'],cases:/(?:^eco_disp)/,
  ops:{bioDispersion:I=>I.args?bioDispersion(...I.args):bioDispersion(I.x)}},
 'importance-value':{fn:['bioIVI','pcqAnalysis'],cases:/(?:^eco_ivi)|(?:^bt_pcq)/,
  ops:{bioIVI:I=>I.args?bioIVI(...I.args):bioIVI(I.sp,I.Q),pcqAnalysis:I=>I.args?pcqAnalysis(...I.args):pcqAnalysis(I.rows,I.level)}},
 'schnabel':{fn:['markSchnabel'],cases:/(?:^bt_schnabel)/,
  ops:{markSchnabel:I=>I.args?markSchnabel(...I.args):markSchnabel(I.rows,I.level)}},
 'removal':{fn:['removalEst'],cases:/(?:^bt_removal_)/,
  ops:{removalEst:I=>I.args?removalEst(...I.args):removalEst(I.catchv,I.method,I.level)}},
 'population-growth':{fn:['growthSeries','logisticN','logisticTimeTo','lifeTable','growthTwoPoint'],cases:/(?:^bt_(growth|logistic|lifetable))/,
  ops:{growthTwoPoint:I=>I.args?growthTwoPoint(...I.args):growthTwoPoint(I.N0,I.Nt,I.t),growthSeries:I=>I.args?growthSeries(...I.args):growthSeries(I.t,I.N),logisticN:I=>I.args?logisticN(...I.args):logisticN(I.N0,I.r,I.K,I.t),logisticTimeTo:I=>I.args?logisticTimeTo(...I.args):logisticTimeTo(I.N0,I.r,I.K,I.Nx),lifeTable:I=>I.args?lifeTable(...I.args):lifeTable(I.x,I.nx,I.mx)}},
 'degree-days':{fn:['degreeDays'],cases:/(?:^bt_degreedays)/,
  ops:{degreeDays:I=>I.args?degreeDays(...I.args):degreeDays(I.days,I.tl,I.tu,I.method,I.target)}},
 'length-weight':{fn:['lengthWeight'],cases:/(?:^bt_lengthweight)/,
  ops:{lengthWeight:I=>I.args?lengthWeight(...I.args):lengthWeight(I.L,I.W)}},
 'resource-selection':{fn:['resourceSelection'],cases:/(?:^bt_selection)/,
  ops:{resourceSelection:I=>I.args?resourceSelection(...I.args):resourceSelection(I.names,I.used,I.avail,I.level)}},
 'niche':{fn:['nicheBreadth','nicheOverlap'],cases:/(?:^bt_niche)/,
  ops:{nicheBreadth:I=>I.args?nicheBreadth(...I.args):nicheBreadth(I.u,I.avail),nicheOverlap:I=>I.args?nicheOverlap(...I.args):nicheOverlap(I.u1,I.u2)}},
 'incidence-richness':{fn:['specPool','specAccumExact'],cases:/(?:^bt_specpool_)/,
  ops:{specPool:I=>I.args?specPool(...I.args):specPool(I.X),specAccumExact:I=>I.args?specAccumExact(...I.args):specAccumExact(I.X)}},
 'species-association':{fn:['speciesAssoc'],cases:/(?:^bt_assoc)/,
  ops:{speciesAssoc:I=>I.args?speciesAssoc(...I.args):speciesAssoc(I.x,I.y)}},
 'hardy-weinberg':{fn:['hweTest'],cases:/(?:^bt_hwe_)/,
  ops:{hweTest:I=>I.args?hweTest(...I.args):hweTest(I.nAA,I.nAa,I.naa)}},
 'lab-calculators':{fn:['unitConvert','coordParse','haversineKm','bearingDeg','solveMolar','solveC1V1','rcfFromRpm','massToMolar','molarToMass','serialDilution','rpmFromRcf','solvePercent','pctWvToMolar','molarToPctWv','phFromH','hFromPh','phStrong','hhBuffer','hhPh','doSaturation','doPercent','patmFromAltitude','unitTempCheck'],cases:/(?:^bt_(units|geo|molar))/,
  ops:{rpmFromRcf:I=>I.args?rpmFromRcf(...I.args):rpmFromRcf(I.rcf,I.rcm),serialDilution:I=>I.args?serialDilution(...I.args):serialDilution(I.stock,I.df,I.steps,I.transfer),molarToMass:I=>I.args?molarToMass(...I.args):molarToMass(I.M,I.mw),massToMolar:I=>I.args?massToMolar(...I.args):massToMolar(I.gL,I.mw),unitConvert:I=>I.args?unitConvert(...I.args):unitConvert(I.cat,I.v,I.from,I.to),coordParse:I=>I.args?coordParse(...I.args):coordParse(I.s,I.isLat),haversineKm:I=>I.args?haversineKm(...I.args):haversineKm(I.lat1,I.lon1,I.lat2,I.lon2),bearingDeg:I=>I.args?bearingDeg(...I.args):bearingDeg(I.lat1,I.lon1,I.lat2,I.lon2),solveMolar:I=>I.args?solveMolar(...I.args):solveMolar(I.o),solveC1V1:I=>I.args?solveC1V1(...I.args):solveC1V1(I.o),rcfFromRpm:I=>I.args?rcfFromRpm(...I.args):rcfFromRpm(I.rpm,I.rcm),solvePercent:I=>solvePercent(I.o),pctWvToMolar:I=>pctWvToMolar(...I.args),molarToPctWv:I=>molarToPctWv(...I.args),phFromH:I=>phFromH(...I.args),hFromPh:I=>hFromPh(...I.args),phStrong:I=>phStrong(...I.args),hhBuffer:I=>hhBuffer(I.o),hhPh:I=>hhPh(...I.args),doSaturation:I=>doSaturation(...I.args),doPercent:I=>doPercent(...I.args),patmFromAltitude:I=>patmFromAltitude(...I.args),unitTempCheck:I=>unitTempCheck(...I.args)}},
 'hill-numbers':{fn:['inxValCompute','inxAnalyse','inxPrep','inxC','inxCI','inxCIs','inxF','inxStd'],cases:/(?:^inext_)/,
  ops:{inxStd:I=>I.args?inxStd(...I.args):inxStd(I.S,I.kind),inxF:I=>I.args?inxF(...I.args):inxF(I.x,I.d),inxCIs:I=>I.args?inxCIs(...I.args):inxCIs(I.ci,I.d),inxCI:I=>I.args?inxCI(...I.args):inxCI(I.est,I.se,I.z,I.lo0,I.hi1),inxC:I=>I.args?inxC(...I.args):inxC(I.a,I.m),inxPrep:I=>I.args?inxPrep(...I.args):inxPrep(I.raw,I.inc,I.nT,I.name),inxAnalyse:I=>I.args?inxAnalyse(...I.args):inxAnalyse(I.a,I.o),inxValCompute:I=>I.args?inxValCompute(...I.args):inxValCompute(I.I)}},
 'multivariate-ordination':{fn:['msDistance','msTransform','msHclust','msCophenetic','msCutree','msPCoA','msPCA','msNMDS','msEnvfit','msNmdsInit','msNmdsStep','msNmdsFinish','msWaScores'],cases:/(?:^ms_(dist|hclust|pcoa|pca|nmds|envfit))/,
  ops:{msWaScores:I=>I.args?msWaScores(...I.args):msWaScores(I.X,I.comm),msNmdsFinish:I=>I.args?msNmdsFinish(...I.args):msNmdsFinish(I.st),msNmdsStep:I=>I.args?msNmdsStep(...I.args):msNmdsStep(I.st),msNmdsInit:I=>I.args?msNmdsInit(...I.args):msNmdsInit(I.D,I.k,I.opt),msDistance:I=>I.args?msDistance(...I.args):msDistance(I.X,I.m),msTransform:I=>I.args?msTransform(...I.args):msTransform(I.X,I.t),msHclust:I=>I.args?msHclust(...I.args):msHclust(I.D,I.method),msCophenetic:I=>I.args?msCophenetic(...I.args):msCophenetic(I.h),msCutree:I=>I.args?msCutree(...I.args):msCutree(I.h,I.k),msPCoA:I=>I.args?msPCoA(...I.args):msPCoA(I.D),msPCA:I=>I.args?msPCA(...I.args):msPCA(I.Y),msNMDS:I=>I.args?msNMDS(...I.args):msNMDS(I.D,I.k,I.opt),msEnvfit:I=>I.args?msEnvfit(...I.args):msEnvfit(I.X,I.env,I.perm,I.seed)}},
 'multivariate-groups':{fn:['msPermanova','msAnosim','msBetadisper','msPairwisePermanova'],cases:/(?:^ms_(groups|disp))/,
  ops:{msPairwisePermanova:I=>I.args?msPairwisePermanova(...I.args):msPairwisePermanova(I.D,I.groups,I.perm,I.seed),msPermanova:I=>I.args?msPermanova(...I.args):msPermanova(I.D,I.groups,I.perm,I.seed),msAnosim:I=>I.args?msAnosim(...I.args):msAnosim(I.D,I.groups,I.perm,I.seed),msBetadisper:I=>I.args?msBetadisper(...I.args):msBetadisper(I.D,I.groups,I.type)}},
 'mantel':{fn:['mtDist','mtTest'],cases:/(?:^c40_mt_)/,
  ops:{mtDist:I=>I.args?mtDist(...I.args):mtDist(I.rows,I.method),mtTest:I=>I.args?mtTest(...I.args):mtTest(I.D1,I.D2,I.o)}},
 'indicator-species':{fn:['msIndStat','msSimper','msIndVal'],cases:/(?:^c42_iv_)/,
  ops:{msIndVal:I=>I.args?msIndVal(...I.args):msIndVal(I.X,I.groups,I.perm,I.seed),msIndStat:I=>I.args?msIndStat(...I.args):msIndStat(I.X,I.gi,I.K),msSimper:I=>I.args?msSimper(...I.args):msSimper(I.X,I.groups)}},
 'constrained-ordination':{fn:['msConstrained'],cases:/(?:^c42_(cca|rda)_)/,
  ops:{msConstrained:I=>I.args?msConstrained(...I.args):msConstrained(I.R,I.method,I.perm,I.seed)}},
 'beta-partitioning':{fn:['bpCore','bpMulti','bpGroups'],cases:/(?:^c43_beta_)/,
  ops:{bpCore:I=>I.args?bpCore(...I.args):bpCore(I.X),bpMulti:I=>I.args?bpMulti(...I.args):bpMulti(I.C),bpGroups:I=>bpGroups(I.X,I.groups,I.seed)}},
 'dose-response':{fn:['drFit'],cases:/(?:^c40_dr_)/,
  ops:{drFit:I=>I.args?drFit(...I.args):drFit(I.rows,I.opt)}},
 'survival':{fn:['kmFit','kmAt','survDiff'],cases:/(?:^c40_(km|lr)_)/,
  ops:{kmFit:I=>I.args?kmFit(...I.args):kmFit(I.time,I.status,I.conf),kmAt:I=>I.args?kmAt(...I.args):kmAt(I.fit,I.t),survDiff:I=>I.args?survDiff(...I.args):survDiff(I.time,I.status,I.group,I.rho)}},
 'bayes-t-test':{fn:['byTwo','byPairs'],cases:/^by_t_/,ops:{byTwo:I=>byTwo(I),byPairs:I=>byPairs(I)}},
 'bayes-correlation':{fn:['byCorr'],cases:/^by_cor_/,ops:{byCorr:I=>byCorr(I)}},
 'bayes-proportion':{fn:['byProp','byProp2'],cases:/^by_prop_/,ops:{byProp:I=>byProp(I),byProp2:I=>byProp2(I)}},
 'bayes-meta':{fn:['byMeta'],cases:/^by_meta_/,ops:{byMeta:I=>byMeta(I)}},
 'point-pattern':{fn:['ppRun'],cases:/(?:^c94_pp_)/,
  ops:{ppRun:I=>ppRun(I)}},
 'spatial-autocorrelation':{fn:['saRun'],cases:/(?:^c94_sa_)/,
  ops:{saRun:I=>saRun(I)}},
 'home-range':{fn:['hrAnimal','hrOverlap','hrProject'],cases:/(?:^c93_home_)/,
  ops:{hrAnimal:I=>hrAnimal(I),hrOverlap:I=>hrOverlap(I),hrProject:I=>hrProject(I.lat,I.lon)}},
 'cox-regression':{fn:['coxFit','coxCurves'],cases:/(?:^c92_cox_)/,
  ops:{coxFit:I=>coxFit(I),coxCurves:I=>coxCurves(I.o,I.fit,I.rows,I.stratum)}},
 'circular':{fn:['ciDesc','ciWatsonWilliams'],cases:/(?:^c40_ci_)/,
  ops:{ciDesc:I=>I.args?ciDesc(...I.args):ciDesc(I.rad,I.conf),ciWatsonWilliams:I=>I.args?ciWatsonWilliams(...I.args):ciWatsonWilliams(I.groups)}},
 'occupancy':{fn:['occFit'],cases:/(?:^c42_occ_)/,
  ops:{occFit:I=>I.args?occFit(...I.args):occFit(I.P,I.psiCov,I.pCov)}},
 'distance-sampling':{fn:['dsFit','dsDensity','dsGof'],cases:/(?:^c71_ds_)/,
  ops:{dsFit:I=>dsFit(I),dsDensity:I=>dsDensity(I.F,I.T,I.o),dsGof:I=>dsGof(I.F,I.k)}},
 'behaviour-time-budget':{fn:['bhBudget','bhCompare'],cases:/(?:^c71_bh_)/,
  ops:{bhBudget:I=>bhBudget(I.R,I.o),bhCompare:I=>bhCompare(I.B)}},
 'behaviour-sequences':{fn:['bhSeqCounts','bhQuasi'],cases:/(?:^c71_sq_)/,
  ops:{bhSeqCounts:I=>bhSeqCounts(I.R,I.o),bhQuasi:I=>bhQuasi(I.N)}},
 'n-mixture':{fn:['nmFit','nmStable','nmGof'],cases:/(?:^c72_nm_)/,
  ops:{nmFit:I=>nmFit(I.P,I.o),nmStable:I=>nmStable(I.P,I.F),nmGof:I=>nmGof(I.P,I.F,I.nsim,I.seed)}},
 'functional-diversity':{fn:['fdRun','fdNull'],cases:/(?:^c72_fd_)/,
  ops:{fdRun:I=>fdRun(I.X),fdNull:I=>fdNull(I.X,I.R,I.perm,I.seed)}},
 'matrix-population':{fn:['mpAnalyse','mpProject','mpWhatIf','mpBoot','mpStoch','mpStochSim'],cases:/(?:^c73_mp_)/,
  ops:{mpAnalyse:I=>mpAnalyse(I.A,I.o),mpProject:I=>mpProject(I.A,I.n0,I.t),mpWhatIf:I=>mpWhatIf(I.R,I.f),mpBoot:I=>mpBoot(I.A,I.o,I.n,I.reps,I.seed),mpStoch:I=>mpStoch(I.Y,I.o),mpStochSim:I=>mpStochSim(I.Y,I.A,I.o)}},
 'functional-response':{fn:['frFit','frShape','frGroups'],cases:/(?:^c73_fr_)/,
  ops:{frFit:I=>frFit(I.D,I.o),frShape:I=>frShape(I.D),frGroups:I=>frGroups(I.L,I.all,I.F)}},
 'biotic-index':{fn:['biRun'],cases:/(?:^c75_bi_)/,
  ops:{biRun:I=>biRun(I)}},
 'nonlinear-curves':{fn:['cvFit','cvGroups'],cases:/(?:^c78_cv_)/,
  ops:{cvFit:I=>cvFit(I.D,I.o),cvGroups:I=>cvGroups(I.D,I.o,I.F)}},
 'interaction-network':{fn:['niRun','niNull'],cases:/(?:^c73_ni_)/,
  ops:{niRun:I=>niRun(I.W),niNull:I=>niNull(I.W,I.perm,I.seed)}},
 'cjs':{fn:['cjsFit','cjsGof'],cases:/(?:^c42_cjs_)|(?:^c43_gof_)/,
  ops:{cjsFit:I=>I.args?cjsFit(...I.args):cjsFit(I.P,I.phi,I.p),cjsGof:I=>I.args?cjsGof(...I.args):cjsGof(I.P)}},
 'popan':{fn:['popFitGroup','popFit'],cases:/(?:^c43_popan_)/,
  ops:{popFit:I=>I.args?popFit(...I.args):popFit(I.P,I.phi,I.p),popFitGroup:I=>I.args?popFitGroup(...I.args):popFitGroup(I.hist,I.T,I.phi,I.p)}}
};
/*fc-engine:end*/
