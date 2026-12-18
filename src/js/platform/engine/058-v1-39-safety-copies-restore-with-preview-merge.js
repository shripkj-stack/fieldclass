/* Computation from 058-v1-39-safety-copies-restore-with-preview-merge.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.39: safety copies, restore with preview, merge ===================== */
const SAFETY_KEEP=3;
const STATE_LABELS={projects:'Projects',datasets:'Datasets',literature:'Literature records',screening:'Screening records',extractions:'Extraction records',manuscripts:'Manuscripts',metaStudies:'Meta-analysis effects',metaHistory:'Saved meta-analyses',questions:'Question bank',courses:'Courses',courseTopics:'Syllabus topics',teachingMaterials:'Teaching resources',teachingSchedule:'Classes',assignments:'Assignments',paperDrafts:'Saved exam papers',tasks:'Tasks',quizzes:'Quizzes',quizResults:'Quiz results',dataQualityLogs:'Data-quality logs',auditLog:'Audit log',trash:'Recently deleted',references:'References',notes:'Notes'};
function stLabel(k){return STATE_LABELS[k]||k.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,c=>c.toUpperCase())}
/* ---- compare a backup with the current workspace ---- */
function stItemKey(x){return x&&typeof x==='object'&&x.id!==undefined&&x.id!==null?'id:'+String(x.id):'json:'+JSON.stringify(x)}
