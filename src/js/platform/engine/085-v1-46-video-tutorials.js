/*fc-engine:begin*/
/* Computation from 085-v1-46-video-tutorials.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ---- 4. results in plain words ---- */
function pEq(p){const s=fmtP(p);return /^[<>]/.test(s)?s:'= '+s}
function fcNice(v){if(!Number.isFinite(v))return '—';const a=Math.abs(v);if(a===0)return '0';const d=Math.min(4,Math.max(0,2-Math.floor(Math.log10(a))));return v.toFixed(d)}
function fcSig(p){return p<0.05}
function fcPlainTwo(a,b,p,what,l1,l2){l1=l1||'Group 1';l2=l2||'Group 2';const hi=a>=b?l1:l2,lo=a>=b?l2:l1;
 return fcSig(p)?`In plain words: ${hi} had a higher ${what} than ${lo} (${fcNice(Math.max(a,b))} vs ${fcNice(Math.min(a,b))}), and the difference is statistically significant (p ${pEq(p)}).`
 :`In plain words: the ${what}s of ${l1} and ${l2} (${fcNice(a)} and ${fcNice(b)}) do not differ significantly (p ${pEq(p)}); this does not prove they are equal.`}
function fcPlainGroups(labels,vals,p,what,post){const i=vals.indexOf(Math.max(...vals)),j=vals.indexOf(Math.min(...vals));
 return fcSig(p)?`In plain words: ${what}s ranged from ${fcNice(vals[j])} (${esc(labels[j])}) to ${fcNice(vals[i])} (${esc(labels[i])}), and the groups differ significantly (p ${pEq(p)}). ${post}`
 :`In plain words: ${what}s ranged from ${fcNice(vals[j])} (${esc(labels[j])}) to ${fcNice(vals[i])} (${esc(labels[i])}), but the groups do not differ significantly (p ${pEq(p)}).`}
function fcPlainCorr(r,p,kind){const dir=r>0?'positive':'negative',str=Math.abs(r)>=0.7?'strong':Math.abs(r)>=0.4?'moderate':'weak';
 return fcSig(p)?`In plain words: there is a ${str} ${dir} ${kind} relationship between X and Y (${kind==='rank'?'ρ':'r'} = ${fcNice(r)}, p ${pEq(p)}): as X increases, Y tends to ${r>0?'increase':'decrease'}. Correlation does not show cause.`
 :`In plain words: no significant ${kind} relationship between X and Y (${kind==='rank'?'ρ':'r'} = ${fcNice(r)}, p ${pEq(p)}).`}
/* ---- v1.45 stage 2: Biology Toolkit tabs in groups; small text, header buttons and phone layout ---- */
const BIO_GROUPS=[['Species and communities',['diversity','compare','inext','multisite','incidence','mantel']],['Populations and animals',['markrecap','occupancy','population','selection','survival','circular']],['Field, vegetation and laboratory',['dispersion','ivi','doseresp','lab','units']]];
/*fc-engine:end*/
