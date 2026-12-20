/*fc-engine:begin*/
/* Computation from 008-v1-5-hedges-g-smd-recalculation.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.5 — Hedges' g (SMD) recalculation ===================== */
function smdRawInputs(r){const w=r&&r.raw||{},m={m1:w.mean_t,sd1:w.sd_t,n1:w.n_t,m0:w.mean_c,sd0:w.sd_c,n0:w.n_c};const vals=Object.entries(m).map(([k,v])=>[k,v===''||v===null||v===undefined?NaN:Number(v)]);return vals.every(([,v])=>Number.isFinite(v))?Object.fromEntries(vals):null}
function smdAudit(list){const outdated=[],unverifiable=[];let ok=0;(list||[]).filter(r=>r&&r.measure==='SMD').forEach(r=>{const inp=smdRawInputs(r);if(!inp){unverifiable.push(r);return}const e=metaEffect('SMD',inp);if(e.error){unverifiable.push(r);return}const dy=Math.abs(e.yi-r.yi)/Math.max(1e-12,Math.abs(e.yi)),dv=Math.abs(e.vi-r.vi)/e.vi;if(!(dy<=1e-9&&dv<=1e-9))outdated.push({rec:r,yi:e.yi,vi:e.vi});else ok++});return {outdated,unverifiable,ok}}
function smdHistoryFlags(h){const f=[];if(smdAudit(h.studyData||[]).outdated.length)f.push('SMD variances from before v1.4');if(h.H2===undefined&&h.model&&h.model!=='fixed')f.push('I² from before v1.4');return f}
/*fc-engine:end*/
