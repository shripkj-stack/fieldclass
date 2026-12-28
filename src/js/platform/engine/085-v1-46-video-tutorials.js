/*fc-engine:begin*/
/* Computation from 085-v1-46-video-tutorials.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ---- 4. results in plain words ---- */
function pEq(p){const s=fmtP(p);return /^[<>]/.test(s)?s:'= '+s}
function fcNice(v){if(!Number.isFinite(v))return '—';const a=Math.abs(v);if(a===0)return '0';const d=Math.min(4,Math.max(0,2-Math.floor(Math.log10(a))));return v.toFixed(d)}
function fcSig(p){return p<0.05}
/* ---- v1.45 stage 2: Biology Toolkit tabs in groups; small text, header buttons and phone layout ---- */
const BIO_GROUPS=[['Species and communities',['diversity','compare','inext','multisite','functional','network','waterquality','incidence','mantel']],['Populations and animals',['markrecap','distance','counts','occupancy','population','growth','matrixpop','behaviour','feeding','home','selection','survival','cox','circular']],['Field, vegetation and laboratory',['dispersion','points','moran','ivi','doseresp','enzyme','lab','units']]];
/*fc-engine:end*/
