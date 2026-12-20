/*fc-engine:begin*/
/* Computation from 084-v1-45-user-friendliness-stage-1.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ---- 2. first visit: a welcome with places to start; no backup nagging about sample items ---- */
function fcIsSampleProject(p){return /^Example: /.test(p.title||'')&&/Sample project/.test(p.description||'')}
function fcIsSampleDataset(d){return /^Demo: /.test(d.name||'')}
/*fc-engine:end*/
