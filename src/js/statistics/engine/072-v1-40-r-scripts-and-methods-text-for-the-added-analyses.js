/*fc-engine:begin*/
/* Computation from 072-v1-40-r-scripts-and-methods-text-for-the-added-analyses.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.40: R scripts and methods text for the added analyses ===================== */
function xrDF2(name,cols){const ks=Object.keys(cols);return `${name} <- data.frame(\n${ks.map(k=>`  ${rxRName(k)} = ${rxVec(cols[k],typeof cols[k][0]==='string'?rxStr:rxNum)}`).join(',\n')},\n  stringsAsFactors = FALSE)`}
/*fc-engine:end*/
