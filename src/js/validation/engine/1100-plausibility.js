/*fc-engine:begin*/
/* v1.61 — scientific validation: plausibility rules.
   A result can be computed correctly and still be biologically implausible or rest on a broken assumption.
   Each rule here is pure: test(ctx) returns a sentence for the user, or '' when the result looks plausible.
   validation/plausibility.json lists every rule with its rationale and reference; tests/plausibility.mjs checks that
   the two lists agree and runs each rule on its examples. Since v1.66 all 20 rules are here; the pages call them. */
const fcPlausNum=v=>Number.isFinite(v)?String(+(+v).toPrecision(4)):String(v);
const FC_PLAUS={
 'lw-b-range':{method:'length-weight',test:c=>Number.isFinite(c.b)&&(c.b<2.5||c.b>3.5)?`b = ${fcPlausNum(c.b)} lies outside 2.5–3.5, the range found for almost all fish (Froese 2006). Check the units of length and weight, mixed life stages, a narrow length range, or outliers before interpreting it as allometric growth.`:''},
 'lw-narrow-range':{method:'length-weight',test:c=>c.Lmin>0&&c.Lmax/c.Lmin<1.5?`The lengths span only ${fcPlausNum(c.Lmin)} to ${fcPlausNum(c.Lmax)} (less than 1.5-fold): b is poorly determined over so narrow a range (Froese 2006).`:''},
 'meta-tau-zero':{method:'meta-random-effects',test:c=>c.model!=='fixed'&&c.k>=2&&Number.isFinite(c.tau2)&&c.tau2<1e-10?`τ² was estimated as 0, the boundary of its range. This does not show that the studies share one true effect${c.k<10?`: with k = ${c.k} studies, heterogeneity is hard to detect`:''}. Report the confidence interval of τ² (Viechtbauer 2007).`:''},
 'meta-few-studies':{method:'meta-random-effects',test:c=>c.model!=='fixed'&&c.k>=2&&c.k<5&&!c.kh?`Only ${c.k} studies: the random-effects confidence interval based on the normal distribution is too narrow. Use the Knapp–Hartung adjustment (IntHout et al. 2014).`:''},
 'meta-ratio-large':{method:'meta-random-effects',test:c=>c.ratio&&Number.isFinite(c.mu)&&Math.abs(c.mu)>Math.log(20)?`The pooled ratio is ${fcPlausNum(Math.exp(c.mu))}: a ratio beyond 20 (or below 1/20) is unusual in ecology. Check that effect sizes were not entered on the wrong scale (ratio instead of log ratio).`:''},
 /* v1.66: the checks that were written into the pages. Where a page shows a number, it passes it already formatted
    (…Txt), so the message reads as before. A test may give several messages (one per LCp outside the range). */
 'dr-extrapolation':{method:'dose-response',test:c=>(c.lcs||[]).filter(x=>Number.isFinite(x.dose)&&(x.dose<c.dmin||x.dose>c.dmax)).map(x=>`${x.label} lies outside the tested range (${c.dminTxt??c.dmin}–${c.dmaxTxt??c.dmax}): it is an extrapolation.`)},
 'dr-control-mortality':{method:'dose-response',test:c=>c.cn>0&&c.pc>0.2?`Control mortality is ${c.pcTxt??fcPlausNum(100*c.pc)}% — above 20%, results are usually considered invalid (WHO); repeat the test.`:''},
 'dr-g':{method:'dose-response',test:c=>c.g>=1?'The slope is too uncertain (g ≥ 1): fiducial limits cannot be calculated. Test more doses in the 10–90% response range.':''},
 'mr-few-recaptures':{method:'mark-recapture-closed',test:c=>Number.isFinite(c.R)&&c.R<7?`R = ${c.R} is below 7: the estimate is likely biased and imprecise. Increase sampling effort if possible (Robson & Regier 1964).`:''},
 'mr-impossible':{method:'mark-recapture-closed',test:c=>c.R>c.M||c.R>c.C?'R (recaptures) cannot exceed M or C.':''},
 'removal-low-p':{method:'removal',test:c=>Number.isFinite(c.p)&&c.p<0.2?'Capture probability below 0.2: removal estimates are unreliable; add passes or increase effort.':''},
 'removal-no-decline':{method:'removal',test:c=>Array.isArray(c.catches)&&c.catches.length>=2&&c.catches[c.catches.length-1]>=c.catches[0]?'The catch did not decline: assumptions of equal effort and a closed population may be violated.':''},
 'cjs-boundary':{method:'cjs',test:c=>c.boundary?'Some estimates are at 0 or 1 (on the boundary): their SEs are not reliable.':''},
 'cjs-overdispersion':{method:'cjs',test:c=>!Number.isFinite(c.chat)||c.chat<=1?'':c.chat<=3?`ĉ = ${c.chat.toFixed(2)}: some overdispersion. Model selection uses QAICc and standard errors are multiplied by √ĉ = ${Math.sqrt(c.chat).toFixed(2)} (Lebreton et al. 1992; Burnham & Anderson 2002).`:`ĉ = ${c.chat.toFixed(2)} is above 3: the CJS model does not describe these data well (look at which component is large: transients, trap-dependence) — correcting by ĉ is not enough.`},
 'lmm-singular':{method:'lmm',test:c=>c.singular?'Singular fit: a random-intercept variance was estimated as (almost) zero.':''},
 'glm-overdispersion':{method:'glm',test:c=>(c.fam==='poisson'||(c.fam==='binomial'&&c.trialsAboveOne))&&c.disp>1.5?`Overdispersion: the residual variation is ${c.dispTxt??fcPlausNum(c.disp)} times what the ${c.fam} model assumes, so its p-values are too small.`:''},
 'life-table-increase':{method:'population-growth',test:c=>{const x=c.x||[],n=c.nx||[];for(let i=1;i<n.length;i++){if(n[i]>n[i-1])return `Survivors increase at age ${x[i]}: nₓ must not increase.`;if(!(x[i]>x[i-1]))return ''}return ''}},
 'inext-extrapolation':{method:'hill-numbers',test:c=>(c.far||[]).length?`Reaching ${c.covTxt} coverage needs more than double the sample for ${c.far.join(', ')}; richness (q = 0) estimates there may be biased (iNEXT’s warning). Prefer q = 1 and 2, or a lower coverage.`:''},
 'tg-count-model':{method:'glm',test:c=>c.outcome==='count'?'Counts: a Poisson or negative binomial model is designed for counts and is the first choice in R (glm, MASS::glm.nb); with repeated or nested counts use Statistics Lab → Mixed models.':''},
 'ds-few-sightings':{method:'distance-sampling',test:c=>c.n<(c.point?75:60)?`Only ${c.n} sightings were used to fit the detection function. About ${c.point?'75 to 100 are advised for point counts':'60 to 80 are advised for line transects'} (Buckland et al. 2001), so the density is uncertain. Data from similar surveys can be pooled to estimate detection.`:''},
 'ds-few-transects':{method:'distance-sampling',test:c=>c.K<10?`Only ${c.K} ${c.point?'points':'transects'}: the spread between them, which is most of the uncertainty of a density, is poorly known. At least 10 to 20 are advised (Buckland et al. 2001).`:''},
 'ds-boundary':{method:'distance-sampling',test:c=>c.boundary?'The best value of this detection function lies at the edge of its range, so its standard error and interval are not reliable. Choose another function.':''},
 'ds-poor-fit':{method:'distance-sampling',test:c=>Number.isFinite(c.p)&&c.p<0.05?`The detection function does not fit the distances well (χ² ${c.pTxt??'p = '+fcPlausNum(c.p)}). Look at the histogram for distances rounded to round numbers, too few sightings close to the line, or a peak away from it.`:''},
 'bh-few-subjects':{method:'behaviour-time-budget',test:c=>c.n<5?`Records come from ${c.n===1?'one subject':c.n+' subjects'} only. More bouts of the same animals do not make up for few animals (Machlis et al. 1985).`:''},
 'sq-small-expected':{method:'behaviour-sequences',test:c=>c.cells>0&&c.low/c.cells>0.2?`${c.low} of ${c.cells} expected numbers are below 5, so the χ² p-value is approximate. Record more transitions or join rare behaviours.`:''},
 'nm-unstable':{method:'n-mixture',test:c=>c.ok===false?'The estimate keeps changing as larger numbers are allowed: these counts cannot tell many animals that are hardly ever seen from few that are often seen. Do not report this abundance. More visits, or counts under better conditions, are needed (Dennis et al. 2015).':''},
 'nm-low-detection':{method:'n-mixture',test:c=>c.p<0.15?`An animal had a chance of only ${Math.round(100*c.p)}% of being counted at a visit. Estimates from so few sightings are unreliable and often far too high.`:''},
 'nm-few-sites':{method:'n-mixture',test:c=>c.n<20?`Only ${c.n} sites were counted. N-mixture models are usually fitted to 20 sites or more; with fewer the interval is wide and can be too narrow for the truth.`:''},
 'nm-poor-fit':{method:'n-mixture',test:c=>Number.isFinite(c.gp)&&c.gp<0.05?`The model does not fit the counts (ĉ = ${fcPlausNum(c.chat)}, p = ${fcPlausNum(c.gp)}). Try the negative binomial distribution or add conditions that explain the differences.`:''},
 'fd-quality':{method:'functional-diversity',test:c=>c.quality<0.5?`Two axes show only ${Math.round(100*c.quality)}% of the variation in traits, so functional richness and divergence describe the traits poorly. Dispersion, evenness and Rao’s Q use all of it.`:''},
 'fd-few-species':{method:'functional-diversity',test:c=>c.few>0?`${c.few===1?'One site has':c.few+' sites have'} fewer than three species with different traits, so richness, evenness and divergence cannot be calculated there.`:''},
 'dilution-impossible':{method:'lab-calculators',test:c=>c.C2>c.C1?'C₂ is larger than C₁: a dilution cannot increase concentration.':''}
};
function fcPlaus(ids,ctx){const out=[];for(const id of ids){const R=FC_PLAUS[id];if(!R)continue;let m='';try{m=R.test(ctx||{})}catch(e){m=''}for(const x of (Array.isArray(m)?m:[m]))if(x)out.push({id,msg:x})}return out}
/* the messages of one rule, as plain sentences ([] when the result looks plausible) */
function fcPlausMsgs(id,ctx){return fcPlaus([id],ctx).map(x=>x.msg)}
function fcPlausHTML(ids,ctx){const L=fcPlaus(ids,ctx);return L.length?`<div class="notice warn fcplaus" role="note">${L.map(x=>`<div data-plaus="${x.id}">⚠ ${x.msg}</div>`).join('')}</div>`:''}
/*fc-engine:end*/
