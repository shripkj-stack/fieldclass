/*fc-engine:begin*/
/* Computation from 007-v1-0-reliability-and-scientific-data-safeguards.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===== v1.0 reliability and scientific-data safeguards ===== */
const v10Undo={},v10Redo={};
function v10PushUndo(d){if(!d)return;v10Undo[d.id]=v10Undo[d.id]||[];v10Undo[d.id].push(JSON.stringify(d.rows));if(v10Undo[d.id].length>30)v10Undo[d.id].shift();v10Redo[d.id]=[]}
/*fc-engine:end*/
