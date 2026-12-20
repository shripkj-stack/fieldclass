/*fc-engine:begin*/
/* v1.66 — multiple testing: how many tests were run on one dataset version, the family-wise error they carry, and
   Holm (1979) and Benjamini-Hochberg (1995) adjusted p-values, as R's p.adjust(). Pure functions. */
/* adjusted p-values in the order given; method 'holm' or 'BH' */
function fcPAdjust(p,method){const n=p.length;if(!n)return [];const o=p.map((v,i)=>i).sort((a,b)=>p[a]-p[b]||a-b),out=Array(n);
 if(method==='holm'){let run=0;o.forEach((i,r)=>{run=Math.max(run,Math.min(1,(n-r)*p[i]));out[i]=run})}
 else if(method==='BH'){let run=1;for(let r=n-1;r>=0;r--){const i=o[r];run=Math.min(run,Math.min(1,p[i]*n/(r+1)));out[i]=run}}
 else return p.slice();return out}
/* the chance of at least one false positive among m independent tests each at level alpha, when every null is true */
function fcFamilyError(m,alpha=0.05){return m>0?1-Math.pow(1-alpha,m):0}
/* the main p-value of an analysis record: its first check labelled as a p-value that is not an assumption check
   (normality, equal variances), else NaN. pTol is kept for callers; the label decides. */
const FC_P_LABEL=/(^|[\s(])p(-value)?($|[\s(])|p-value|\bp\s*=|Pr\(/i,FC_P_ASSUMPTION=/shapiro|levene|brown|normal|bartlett|dispersion test|overdispersion|goodness of fit of the model/i;
function fcRecordP(r,pTol){const ck=(r&&r.spec&&Array.isArray(r.spec.checks))?r.spec.checks:[];const c=ck.find(c=>Array.isArray(c)&&Number.isFinite(c[2])&&c[2]>=0&&c[2]<=1&&FC_P_LABEL.test(String(c[0]))&&!FC_P_ASSUMPTION.test(String(c[0])));return c?c[2]:NaN}
/* the tests run on the same dataset version as record rec (rec included), oldest first: [{id,title,at,p}] */
function fcTestsOnSameData(records,rec,pTol){const d=rec&&rec.data;if(!d||!d.ds||d.ds==='meta'||d.v==null)return [];
 return (records||[]).filter(r=>r.data&&r.data.ds===d.ds&&r.data.v===d.v&&Number.isFinite(fcRecordP(r,pTol))).sort((a,b)=>a.at-b.at).map(r=>({id:r.id,title:r.title,at:r.at,p:fcRecordP(r,pTol)}))}
/* a methods-text sentence on the adjustment */
function fcMultSentence(tests,method){const m=tests.length,adj=fcPAdjust(tests.map(t=>t.p),method),nm=method==='holm'?'Holm’s (1979) sequential Bonferroni method':'the Benjamini–Hochberg (1995) false discovery rate procedure';
 return `${m} hypothesis tests were carried out on the same data; their p-values were adjusted for multiple testing with ${nm} (${tests.map((t,i)=>`${t.title}: p = ${fcFmtP(t.p)}, adjusted p = ${fcFmtP(adj[i])}`).join('; ')}).`}
function fcFmtP(p){return !Number.isFinite(p)?'—':p<0.001?'< 0.001':p.toFixed(3)}
/*fc-engine:end*/
