/*fc-engine:begin*/
/* Computation from 029-v1-49-fast-screening-one-record-at-a-time-one-key-per-de.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.49 — fast screening: one record at a time, one key per decision ===================== */
const FS_FT_REASONS=['Wrong species or population','Wrong outcome or response','Wrong study design','No usable data (no mean, SD or n)','Not primary research (review, comment)','Full text not available','Duplicate publication','Language not readable by the team'];
function fsTerms(s){return String(s||'').split(/[,;\n]/).map(t=>t.trim()).filter(t=>t.length>=2).slice(0,60)}
function dlNameCheck(d,n,except){n=String(n||'').trim();if(!n)return 'Enter a name.';if(d.columns.some(c=>c===n&&c!==except))return `A variable called “${n}” already exists.`;return ''}
/*fc-engine:end*/
