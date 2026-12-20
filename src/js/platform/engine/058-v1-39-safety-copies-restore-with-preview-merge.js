/*fc-engine:begin*/
/* Computation from 058-v1-39-safety-copies-restore-with-preview-merge.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.39: safety copies, restore with preview, merge ===================== */
const SAFETY_KEEP=3;
const STATE_LABELS={...Object.fromEntries(FC_WORKSPACE.map(x=>[x[0],x[2]])),references:'References',notes:'Notes'};/* labels: see FC_WORKSPACE */
function stLabel(k){return STATE_LABELS[k]||k.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,c=>c.toUpperCase())}
/* ---- compare a backup with the current workspace ---- */
function stItemKey(x){return x&&typeof x==='object'&&x.id!==undefined&&x.id!==null?'id:'+String(x.id):'json:'+JSON.stringify(x)}
/*fc-engine:end*/
