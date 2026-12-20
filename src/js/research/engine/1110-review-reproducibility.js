/*fc-engine:begin*/
/* ===================== v1.62 — review reproducibility: calculations ===================== */
/* Pure functions for the Review page: likely duplicates, risk-of-bias tools, GRADE certainty, the change log and CSV.
   They use nothing outside engine/ (tests/review.mjs runs them in Node). */

/* ---------- likely duplicates ---------- */
/* First author's surname from "Jana, P.K.", "Jana PK" (Vancouver), "P. K. Jana" or "Jana P K; Mallick P H". */
function rvSurname(a){const t=String(a||'').trim();if(!t)return '';const first=(t.split(/\s*;\s*|\s+and\s+/i)[0]||'').trim();let s;
 const part=first.includes(',')?first.split(',')[0].trim():first;
 {const w=part.split(/\s+/),c=w.map(x=>x.replace(/[.\-]/g,''));const ini=x=>/^[A-Z]{1,3}$/.test(x);
  if(w.length>1&&ini(c[c.length-1]))s=w[0];else s=[...w].reverse().find((x,i)=>!ini(c[c.length-1-i])&&c[c.length-1-i].length>1)||w[w.length-1]}
 return String(s).normalize('NFKD').toLowerCase().replace(/[^a-z]/g,'')}
function rvBigrams(s){const t=' '+s+' ',m=new Map();for(let i=0;i<t.length-1;i++){const g=t.slice(i,i+2);m.set(g,(m.get(g)||0)+1)}return m}
/* Sørensen–Dice similarity of character bigrams (1 = identical, 0 = nothing shared), on normalised titles */
function rvDice(a,b){if(!a||!b)return 0;if(a===b)return 1;const A=rvBigrams(a),B=rvBigrams(b);let inter=0,na=0,nb=0;A.forEach((v,k)=>{na+=v;if(B.has(k))inter+=Math.min(v,B.get(k))});B.forEach(v=>nb+=v);return 2*inter/(na+nb)}
function rvYear(y){const m=String(y||'').match(/\d{4}/);return m?Number(m[0]):null}
/* How likely two references are the same publication: score 0–1 and the reasons. */
function rvDupScore(a,b){const why=[],da=litNormDOI(a.doi),db=litNormDOI(b.doi),okA=/^10\.\d{4,}\//.test(da),okB=/^10\.\d{4,}\//.test(db);
 if(okA&&okB&&da===db)return {score:1,why:['same DOI']};
 const ta=litNormTitle(a.title),tb=litNormTitle(b.title);if(ta.length<10||tb.length<10)return {score:0,why:[]};
 const d=rvDice(ta,tb);if(d<0.8)return {score:0,why:[]};
 const ya=rvYear(a.year),yb=rvYear(b.year),sa=rvSurname(a.author),sb=rvSurname(b.author);let s=d;
 why.push(d===1?'same title':`titles ${Math.round(d*100)} % alike`);
 if(ya&&yb){if(ya===yb)why.push('same year');else if(Math.abs(ya-yb)===1){s-=0.03;why.push('years differ by one')}else{s-=0.25;why.push('years differ')}}
 if(sa&&sb){if(sa===sb)why.push('same first author');else{s-=0.15;why.push('first authors differ')}}
 if(okA&&okB){s-=0.08;why.push('different DOIs (preprint and article?)')}
 return {score:Math.max(0,Math.min(1,s)),why}}
/* Groups of likely duplicates. Records are compared only when they share a DOI, one of their three longest title words,
   or first author and year (blocking), so large libraries stay fast. notDup: pair keys "id1|id2" judged not duplicates. */
function litFuzzyDuplicates(list,opt){opt=opt||{};const min=opt.min??0.85,notDup=new Set(opt.notDup||[]),blocks=new Map(),add=(k,i)=>{if(!blocks.has(k))blocks.set(k,[]);blocks.get(k).push(i)};
 list.forEach((r,i)=>{const d=litNormDOI(r.doi);if(/^10\.\d{4,}\//.test(d))add('d:'+d,i);
  litNormTitle(r.title).split(' ').filter(w=>w.length>=4).sort((x,y)=>y.length-x.length||(x<y?-1:1)).slice(0,3).forEach(w=>add('w:'+w,i));
  const s=rvSurname(r.author),y=rvYear(r.year);if(s&&y)add('a:'+s+y,i)});
 const seen=new Set(),pairs=[];
 blocks.forEach(ix=>{if(ix.length<2||ix.length>400)return;for(let p=0;p<ix.length;p++)for(let q=p+1;q<ix.length;q++){const i=ix[p],j=ix[q],k=i<j?i+'|'+j:j+'|'+i;if(seen.has(k))continue;seen.add(k);
  const a=list[i],b=list[j],pk=[String(a.id),String(b.id)].sort().join('|');if(notDup.has(pk))continue;const r=rvDupScore(a,b);if(r.score>=min)pairs.push({a:i,b:j,score:r.score,why:r.why})}});
 const par=list.map((_,i)=>i),f=x=>par[x]===x?x:(par[x]=f(par[x]));pairs.forEach(p=>{par[f(p.a)]=f(p.b)});
 const G=new Map();pairs.forEach(p=>{const g=f(p.a);if(!G.has(g))G.set(g,{ix:new Set(),pairs:[]});const o=G.get(g);o.ix.add(p.a);o.ix.add(p.b);o.pairs.push(p)});
 return [...G.values()].map(o=>({ids:[...o.ix].sort((x,y)=>x-y).map(i=>list[i].id),pairs:o.pairs.map(p=>({a:list[p.a].id,b:list[p.b].id,score:p.score,why:p.why})),score:Math.max(...o.pairs.map(p=>p.score))})).sort((x,y)=>y.score-x.score)}

/* ---------- risk-of-bias tools ---------- */
/* Domains with short prompts (paraphrased; consult each tool's full guidance). cls maps a judgement to low / some / high / unclear. */
const RV_ROB={
 rob2:{name:'RoB 2 — randomised trials',short:'RoB 2',ref:'Sterne JAC et al. (2019) RoB 2: a revised tool for assessing risk of bias in randomised trials. BMJ 366: l4898',
  levels:['Low','Some concerns','High'],cls:{'Low':'low','Some concerns':'some','High':'high'},overall:'rob2',
  domains:[['D1','Bias arising from the randomisation process',['Was the allocation sequence random?','Was it concealed until units were assigned?','Do baseline differences suggest a problem with randomisation?']],
   ['D2','Bias due to deviations from intended interventions',['Were participants and those delivering the intervention aware of the assignment?','Were there deviations because of the trial context, and could they affect the outcome?','Was an appropriate analysis used to estimate the effect of assignment?']],
   ['D3','Bias due to missing outcome data',['Were outcome data available for nearly all units?','Could missingness depend on the true value of the outcome?']],
   ['D4','Bias in measurement of the outcome',['Was the method of measurement appropriate and the same in both groups?','Were assessors aware of the intervention received, and could that influence the assessment?']],
   ['D5','Bias in selection of the reported result',['Were the data analysed according to a pre-specified plan?','Could the result have been selected from several measurements or analyses?']]]},
 robins:{name:'ROBINS-I — non-randomised studies of interventions',short:'ROBINS-I',ref:'Sterne JAC et al. (2016) ROBINS-I: a tool for assessing risk of bias in non-randomised studies of interventions. BMJ 355: i4919',
  levels:['Low','Moderate','Serious','Critical','No information'],cls:{'Low':'low','Moderate':'some','Serious':'high','Critical':'high','No information':'unclear'},overall:'robins',
  domains:[['D1','Bias due to confounding',['Is confounding of the effect of intervention likely, and were important confounders measured and controlled?']],
   ['D2','Bias in selection of participants into the study',['Was selection into the study related to intervention and outcome?','Do start of follow-up and start of intervention coincide?']],
   ['D3','Bias in classification of interventions',['Were intervention groups clearly defined and recorded at the start?','Could classification be affected by knowledge of the outcome?']],
   ['D4','Bias due to deviations from intended interventions',['Were there deviations beyond what would be expected in usual practice, and were they balanced?']],
   ['D5','Bias due to missing data',['Were data reasonably complete, and is the result robust to the missing data?']],
   ['D6','Bias in measurement of outcomes',['Could the outcome measure be influenced by knowledge of the intervention received?','Were methods of outcome assessment comparable across groups?']],
   ['D7','Bias in selection of the reported result',['Is the reported result likely selected from several outcome measurements, analyses or subgroups?']]]},
 syrcle:{name:'SYRCLE’s risk of bias tool — animal studies',short:'SYRCLE',ref:'Hooijmans CR et al. (2014) SYRCLE’s risk of bias tool for animal studies. BMC Medical Research Methodology 14: 43',
  levels:['Low','High','Unclear'],cls:{'Low':'low','High':'high','Unclear':'unclear'},overall:'none',
  domains:[['1','Sequence generation (selection bias)',['Was the allocation sequence adequately generated and applied?']],['2','Baseline characteristics (selection bias)',['Were the groups similar at baseline, or adjusted for confounders?']],
   ['3','Allocation concealment (selection bias)',['Was the allocation adequately concealed?']],['4','Random housing (performance bias)',['Were the animals randomly housed during the experiment?']],
   ['5','Blinding of caregivers and investigators (performance bias)',['Did caregivers and investigators know which intervention each animal received?']],['6','Random outcome assessment (detection bias)',['Were animals selected at random for outcome assessment?']],
   ['7','Blinding of outcome assessors (detection bias)',['Was the outcome assessor blinded?']],['8','Incomplete outcome data (attrition bias)',['Were incomplete outcome data adequately addressed?']],
   ['9','Selective outcome reporting (reporting bias)',['Are reports of the study free of selective outcome reporting?']],['10','Other sources of bias',['Was the study apparently free of other problems that could result in high risk of bias?']]]},
 cee:{name:'CEE Critical Appraisal Tool — environmental studies',short:'CEE CAT',ref:'Collaboration for Environmental Evidence (2021) CEE Critical Appraisal Tool, prototype version 0.3; Frampton G et al. (2022) Environmental Evidence 11: 12',
  levels:['Low','Medium','High','Unclear'],cls:{'Low':'low','Medium':'some','High':'high','Unclear':'unclear'},overall:'cee',
  domains:[['1','Risk of confounding biases',['Could factors present before the exposure or intervention be associated with both exposure and outcome?']],
   ['2','Risk of post-intervention/exposure selection biases',['Could selection of study units after the exposure began, or missing data, differ between groups?']],
   ['3','Risk of misclassified comparison biases',['Could units have been misclassified as exposed or unexposed (observational studies)?']],
   ['4','Risk of performance biases',['Could differences in how groups were treated, other than the exposure, affect the outcome (experimental studies)?']],
   ['5','Risk of detection biases',['Could the outcome have been measured differently, or more accurately, in one group than another?']],
   ['6','Risk of outcome reporting biases',['Could the reported outcomes or analyses have been selected from several?']],
   ['7','Risk of outcome assessment biases',['Was the statistical analysis appropriate for the data and design?']]]}};
const RV_CLS_ORDER={low:0,some:1,unclear:1.5,high:2};
/* Overall judgement suggested from the domains, following each tool's rule; '' when not all domains are judged.
   RoB 2: Low only if every domain is Low, High if any is High, otherwise Some concerns (several Some concerns may justify High: the reviewer decides).
   ROBINS-I: the most severe domain; No information when nothing is Serious or Critical but information is missing.
   CEE: the highest risk of any criterion. SYRCLE: no overall judgement (the tool reports items separately). */
function rvRobOverall(tool,judg){const T=RV_ROB[tool];if(!T||T.overall==='none')return '';const J=T.domains.map(d=>judg&&judg[d[0]]||'');if(J.some(x=>!x))return '';
 if(T.overall==='rob2')return J.includes('High')?'High':J.every(x=>x==='Low')?'Low':'Some concerns';
 if(T.overall==='robins'){for(const L of ['Critical','Serious'])if(J.includes(L))return L;if(J.includes('No information'))return 'No information';return J.includes('Moderate')?'Moderate':'Low'}
 if(T.overall==='cee'){if(J.includes('High'))return 'High';if(J.includes('Unclear'))return 'Unclear';return J.includes('Medium')?'Medium':'Low'}
 return ''}
function rvRobClass(tool,j){const T=RV_ROB[tool];return T&&T.cls[j]||''}
/* Counts per domain and judgement class, for the summary chart. */
function rvRobSummary(tool,list){const T=RV_ROB[tool];if(!T)return [];return T.domains.map(d=>{const c={low:0,some:0,high:0,unclear:0,missing:0};list.forEach(a=>{const k=T.cls[(a.judg||{})[d[0]]];c[k||'missing']++});return {id:d[0],name:d[1],...c}})}

/* ---------- GRADE certainty of evidence ---------- */
const RV_GRADE_LEVELS=['','Very low','Low','Moderate','High'];
const RV_GRADE_DOWN=[['rob','Risk of bias'],['inconsistency','Inconsistency'],['indirectness','Indirectness'],['imprecision','Imprecision'],['publication','Publication bias']];
const RV_GRADE_UP=[['large','Large effect'],['dose','Dose–response gradient'],['confounding','Plausible confounding would reduce the effect']];
/* Certainty from the starting level (4 = high for randomised evidence, 2 = low for observational), the downgrades (0, 1 or 2 each)
   and the upgrades (0, 1 or 2 each; usually only for observational evidence). Guyatt GH et al. (2011) J Clin Epidemiol 64: 383–394. */
function rvGradeCertainty(start,down,up){const d=RV_GRADE_DOWN.reduce((s,[k])=>s+(Number((down||{})[k])||0),0),u=RV_GRADE_UP.reduce((s,[k])=>s+(Number((up||{})[k])||0),0);const lv=Math.max(1,Math.min(4,(Number(start)||4)-d+u));return {level:lv,label:RV_GRADE_LEVELS[lv],down:d,up:u}}
/* Suggested downgrades from a fitted meta-analysis. Each comes with its reason; the reviewer decides.
   fit: metaFit() result; egger: {p} or null; rob: [{weight, cls}] for the studies with a risk-of-bias judgement. */
function rvGradeSuggest(fit,egger,rob){const S={};if(!fit)return S;const k=fit.k,z=1.96,pct=x=>Math.round(x*100);
 const ciCross=fit.lo<0&&fit.hi>0,piSe=Math.sqrt((fit.tau2||0)+fit.se*fit.se),piLo=fit.mu-z*piSe,piHi=fit.mu+z*piSe,piCross=piLo<0&&piHi>0;
 // inconsistency
 const I2=Number(fit.I2)||0;
 if(k<3)S.inconsistency={d:0,why:`Only ${k} studies: inconsistency cannot be judged from I².`};
 else if(I2>=75)S.inconsistency={d:1,why:`I² = ${I2.toFixed(0)} % (considerable heterogeneity)${piCross&&!ciCross?'; the prediction interval includes no effect although the confidence interval does not':''}. Consider −2 if the studies point in opposite directions.`};
 else if(I2>=50&&piCross&&!ciCross)S.inconsistency={d:1,why:`I² = ${I2.toFixed(0)} % and the approximate prediction interval (${piLo.toFixed(2)} to ${piHi.toFixed(2)}) includes no effect, while the confidence interval does not.`};
 else S.inconsistency={d:0,why:`I² = ${I2.toFixed(0)} %${I2>=50?' (substantial), but the prediction interval stays on one side of no effect':''}.`};
 // imprecision
 if(ciCross)S.imprecision={d:1,why:`The confidence interval (${fit.lo.toFixed(2)} to ${fit.hi.toFixed(2)}) includes no effect${k<5?`, from only ${k} studies`:''}. Consider −2 if it includes both appreciable benefit and appreciable harm.`};
 else if(k<5)S.imprecision={d:1,why:`Only ${k} studies: the estimate may be fragile (check the optimal information size).`};
 else S.imprecision={d:0,why:`The confidence interval (${fit.lo.toFixed(2)} to ${fit.hi.toFixed(2)}) excludes no effect, from ${k} studies.`};
 // publication bias
 if(k<10)S.publication={d:0,why:`Fewer than 10 studies (${k}): funnel-plot tests have too little power; judge from the search (grey literature, registries).`};
 else if(egger&&Number.isFinite(egger.p))S.publication=egger.p<0.10?{d:1,why:`Egger’s test p = ${egger.p.toFixed(3)} (< 0.10): small-study effects are likely.`}:{d:0,why:`Egger’s test p = ${egger.p.toFixed(3)}: no evidence of small-study effects.`};
 else S.publication={d:0,why:'Egger’s test not available.'};
 // risk of bias, weighted by the studies' weights in the meta-analysis
 if(rob&&rob.length){const W=rob.reduce((s,r)=>s+(r.weight||0),0)||1,hi=rob.filter(r=>r.cls==='high').reduce((s,r)=>s+(r.weight||0),0)/W,some=rob.filter(r=>r.cls==='some'||r.cls==='unclear').reduce((s,r)=>s+(r.weight||0),0)/W;
  S.rob=hi>=0.5?{d:1,why:`${pct(hi)} % of the weight comes from studies at high risk of bias. Consider −2 if most of it is at very high (critical) risk.`}:hi+some>=0.5?{d:1,why:`${pct(hi+some)} % of the weight comes from studies at high risk or with some concerns.`}:{d:0,why:`${pct(1-hi-some)} % of the weight comes from studies at low risk of bias.`};
  if(rob.length<k)S.rob.why+=` (${rob.length} of ${k} studies assessed)`}
 else S.rob={d:0,why:'No risk-of-bias assessments are linked to these studies yet.'};
 S.indirectness={d:0,why:'Judge whether population, intervention, comparator and outcome match the review question.'};
 S._pi=[piLo,piHi];return S}

/* ---------- change log ---------- */
/* Compare a collection with its last saved snapshot (Map id → JSON). Returns the new snapshot and what changed. */
function rvDiff(prev,list){const next=new Map(),added=[],changed=[],removed=[];(list||[]).forEach(r=>{if(!r||r.id===undefined)return;const k=String(r.id),j=JSON.stringify(r);next.set(k,j);if(!prev.has(k))added.push(r);else if(prev.get(k)!==j)changed.push([JSON.parse(prev.get(k)),r])});
 prev.forEach((j,k)=>{if(!next.has(k))removed.push(JSON.parse(j))});return {next,added,changed,removed}}
function rvChangedFields(a,b,skip){const s=new Set(skip||[]),ks=new Set([...Object.keys(a||{}),...Object.keys(b||{})]);return [...ks].filter(k=>!s.has(k)&&JSON.stringify((a||{})[k])!==JSON.stringify((b||{})[k]))}

/* ---------- files ---------- */
/* CSV for R and spreadsheets: quoted where needed; text that a spreadsheet would run as a formula gets a leading apostrophe
   (numbers, including negative ones, are left as they are). */
function rvCsv(cols,rows){const c=v=>{if(v===null||v===undefined)return '';let t=typeof v==='object'?JSON.stringify(v):String(v);if(/^[=+@\t\r]/.test(t)||(/^-/.test(t)&&!/^-?\d*\.?\d+(e[-+]?\d+)?$/i.test(t)))t="'"+t;return /[",\r\n]/.test(t)||/^\s|\s$/.test(t)?'"'+t.replace(/"/g,'""')+'"':t};return '\ufeff'+[cols,...rows].map(r=>r.map(c).join(',')).join('\r\n')+'\r\n'}
/* SHA-256 is computed by the page (Web Crypto); this writes the manifest in the format of sha256sum, so `sha256sum -c` checks it. */
function rvManifest(entries){return entries.map(([name,,sha])=>`${sha}  ${name}`).join('\n')+'\n'}
/*fc-engine:end*/
