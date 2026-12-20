/*fc-engine:begin*/
/* Computation from 014-v1-6-ui-moderators-meta-regression-publication-bias.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
function metaModelName(m,kh){return (m==='fixed'?'fixed-effect (inverse variance)':m==='reml'?'random-effects (REML)':'random-effects (DerSimonian–Laird)')+(kh&&m!=='fixed'?' with modified Knapp–Hartung adjustment':'')}
function metaPIfromFit(r){if(!r||r.model==='fixed')return null;const crit=r.kh?metaTcrit(1-(1-metaLevel(r.z)/100)/2,r.k-1):META_Z[metaLevel(r.z)],s=Math.sqrt(r.se*r.se+r.tau2);return {lo:r.mu-crit*s,hi:r.mu+crit*s}}
function mbt(x,exp){return fmtMeta(exp?Math.exp(x):x)}
/*fc-engine:end*/
