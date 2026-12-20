/*fc-engine:begin*/
/* v1.61 — scientific validation: plausibility rules.
   A result can be computed correctly and still be biologically implausible or rest on a broken assumption.
   Each rule here is pure: test(ctx) returns a sentence for the user, or '' when the result looks plausible.
   validation/plausibility.json lists every rule (these and the checks written into the pages) with its rationale and
   reference; tests/plausibility.mjs checks that the two lists agree and runs each rule on its examples. */
const fcPlausNum=v=>Number.isFinite(v)?String(+(+v).toPrecision(4)):String(v);
const FC_PLAUS={
 'lw-b-range':{method:'length-weight',test:c=>Number.isFinite(c.b)&&(c.b<2.5||c.b>3.5)?`b = ${fcPlausNum(c.b)} lies outside 2.5–3.5, the range found for almost all fish (Froese 2006). Check the units of length and weight, mixed life stages, a narrow length range, or outliers before interpreting it as allometric growth.`:''},
 'lw-narrow-range':{method:'length-weight',test:c=>c.Lmin>0&&c.Lmax/c.Lmin<1.5?`The lengths span only ${fcPlausNum(c.Lmin)} to ${fcPlausNum(c.Lmax)} (less than 1.5-fold): b is poorly determined over so narrow a range (Froese 2006).`:''},
 'meta-tau-zero':{method:'meta-random-effects',test:c=>c.model!=='fixed'&&c.k>=2&&Number.isFinite(c.tau2)&&c.tau2<1e-10?`τ² was estimated as 0, the boundary of its range. This does not show that the studies share one true effect${c.k<10?`: with k = ${c.k} studies, heterogeneity is hard to detect`:''}. Report the confidence interval of τ² (Viechtbauer 2007).`:''},
 'meta-few-studies':{method:'meta-random-effects',test:c=>c.model!=='fixed'&&c.k>=2&&c.k<5&&!c.kh?`Only ${c.k} studies: the random-effects confidence interval based on the normal distribution is too narrow. Use the Knapp–Hartung adjustment (IntHout et al. 2014).`:''},
 'meta-ratio-large':{method:'meta-random-effects',test:c=>c.ratio&&Number.isFinite(c.mu)&&Math.abs(c.mu)>Math.log(20)?`The pooled ratio is ${fcPlausNum(Math.exp(c.mu))}: a ratio beyond 20 (or below 1/20) is unusual in ecology. Check that effect sizes were not entered on the wrong scale (ratio instead of log ratio).`:''}
};
function fcPlaus(ids,ctx){return ids.map(id=>{const R=FC_PLAUS[id];if(!R)return null;let m='';try{m=R.test(ctx||{})}catch(e){m=''}return m?{id,msg:m}:null}).filter(Boolean)}
function fcPlausHTML(ids,ctx){const L=fcPlaus(ids,ctx);return L.length?`<div class="notice warn fcplaus" role="note">${L.map(x=>`<div data-plaus="${x.id}">⚠ ${x.msg}</div>`).join('')}</div>`:''}
/*fc-engine:end*/
