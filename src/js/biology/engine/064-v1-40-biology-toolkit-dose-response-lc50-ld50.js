/*fc-engine:begin*/
/* Computation from 064-v1-40-biology-toolkit-dose-response-lc50-ld50.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.40: Biology Toolkit — Dose–response (LC50 / LD50) ===================== */
const DR_EX='Concentration (mg/L)\tN exposed\tN dead\n0\t25\t1\n0\t25\t2\n1\t25\t3\n2\t25\t6\n4\t25\t11\n8\t25\t17\n16\t25\t22\n32\t25\t25';
function drLC(p,o){return `${o.name}${+(p*100).toPrecision(4)}`}
/*fc-engine:end*/
