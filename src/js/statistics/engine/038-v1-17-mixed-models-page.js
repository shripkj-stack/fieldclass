/*fc-engine:begin*/
/* Computation from 038-v1-17-mixed-models-page.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
const MM_FAMILIES=[['gaussian','Gaussian — linear mixed model (LMM)'],['poisson','Poisson — counts'],['nbinom','Negative binomial — overdispersed counts'],['binomial','Binomial — 0/1 or successes out of trials']];
function mmColVals(ds,col){const j=ds.columns.indexOf(col);return ds.rows.map(r=>r[j])}
function mmIsNumCol(ds,col){const v=mmColVals(ds,col).filter(x=>x!==''&&x!=null);return v.length>0&&v.every(x=>Number.isFinite(Number(String(x).replace(',','.'))))}
function mmNumVal(x){if(x===''||x==null)return NaN;return Number(String(x).replace(',','.'))}
function mmFormulaBase(c){if(!c.y||!c.g1)return '';const t=[...c.preds];if(c.inter1&&c.inter2&&c.inter1!==c.inter2&&t.includes(c.inter1)&&t.includes(c.inter2))t.push(c.inter1+':'+c.inter2);if(c.offset&&(c.fam==='poisson'||c.fam==='nbinom'))t.push(`offset(log(${c.offset}))`);const re=c.g2?(c.nested?[`(1 | ${c.g1}/${c.g2})`]:[`(1 | ${c.g1})`,`(1 | ${c.g2})`]):[`(1 | ${c.g1})`];const lhs=c.fam==='binomial'&&c.trials?`cbind(${c.y}, ${c.trials} - ${c.y})`:c.y;return `${lhs} ~ ${[...(t.length?t:['1']),...re].join(' + ')}`}
/* ---------- build & fit ---------- */
function mmBuildSpecBase(c,ds){const need=[c.y,...c.preds,c.g1,c.g2,c.fam==='binomial'?c.trials:'',(c.fam==='poisson'||c.fam==='nbinom')?c.offset:''].filter(Boolean);const J=need.map(k=>ds.columns.indexOf(k));let drop=0;const rows=ds.rows.filter(r=>{const ok=J.every((j,i)=>{const v=r[j];if(v===''||v==null)return false;const k=need[i];const isNum=k===c.y||k===c.trials||k===c.offset||(c.preds.includes(k)&&(c.types[k]||'num')==='num'&&mmIsNumCol(ds,k));return isNum?Number.isFinite(mmNumVal(v)):true});if(!ok)drop++;return ok});
 const col=k=>{const j=ds.columns.indexOf(k);return rows.map(r=>r[j])};const errs=[];const y=col(c.y).map(mmNumVal);let trials=null,offset=null;
 if(c.fam==='poisson'||c.fam==='nbinom'){if(y.some(v=>v<0||!Number.isInteger(v)))errs.push('Counts must be whole numbers ≥ 0 for a Poisson or negative binomial model.');if(c.offset){const o=col(c.offset).map(mmNumVal);if(o.some(v=>!(v>0)))errs.push('Offset (effort) values must be greater than 0.');offset=o.map(Math.log)}}
 if(c.fam==='binomial'){if(c.trials){trials=col(c.trials).map(mmNumVal);if(y.some((v,i)=>v<0||v>trials[i]||!Number.isInteger(v)||!Number.isInteger(trials[i])))errs.push('Successes must be whole numbers between 0 and the number of trials.')}else if(y.some(v=>v!==0&&v!==1))errs.push('For a binomial model without a trials column the response must be 0 or 1.')}
 const preds=c.preds.map(k=>{const t=mmIsNumCol(ds,k)?(c.types[k]||'num'):'fac';return {name:k,type:t,values:t==='num'?col(k).map(mmNumVal):col(k).map(String),ref:c.refs[k],scale:c.scale}});
 const g1=col(c.g1).map(String),groups=[{name:c.g1,values:g1}];if(c.g2){const g2=col(c.g2).map(String);groups.push(c.nested?{name:c.g2+' (within '+c.g1+')',values:g2.map((v,i)=>g1[i]+' / '+v)}:{name:c.g2,values:g2})}
 const inter=c.inter1&&c.inter2&&c.inter1!==c.inter2&&c.preds.includes(c.inter1)&&c.preds.includes(c.inter2)?[c.inter1,c.inter2]:null;
 return {spec:{y,trials,offset,preds,groups,inter},drop,errs,n:rows.length}}
/* ---------- output ---------- */
const MM_TABS=[['fixed','Fixed effects'],['random','Random effects'],['effects','Effect plot'],['diag','Diagnostics'],['tests','Term tests'],['select','Model selection'],['report','Report & R code']];
function mmLinkName(f){return f==='binomial'?'logit':f==='gaussian'?'identity':'log'}
function mmFmtP(p){return !Number.isFinite(p)?'—':p<0.001?'&lt; 0.001':p.toFixed(3)}
/*fc-engine:end*/
