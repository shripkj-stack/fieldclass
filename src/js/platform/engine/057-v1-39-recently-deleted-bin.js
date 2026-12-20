/*fc-engine:begin*/
/* Computation from 057-v1-39-recently-deleted-bin.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.39: Recently deleted (bin) ===================== */
const TRASH_DAYS=30,TRASH_MAX=200;
function trashCount(t){return t.items.reduce((n,it)=>n+(it.coll==='@rows'?it.rows.length:1),0)}
function trashAgo(ms){const m=Math.round((Date.now()-ms)/60000);if(m<1)return 'just now';if(m<60)return m+' min ago';const h=Math.round(m/60);if(h<24)return h+' h ago';const d=Math.round(h/24);return d+' day'+(d>1?'s':'')+' ago'}
/*fc-engine:end*/
