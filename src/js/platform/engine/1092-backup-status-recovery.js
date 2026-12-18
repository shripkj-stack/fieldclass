/* Computation from 1092-backup-status-recovery.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.57 data safety: backup status, firmer reminders, recovery of an empty workspace ===================== */
const FC_DATA_KEYS=['projects','datasets','literature','metaStudies','questions','courses','manuscripts','lectures','studyMaterials','decks','graphics','teachingMaterials','quizzes','quizResults','paperDrafts','assignments','tasks'];
function fcAgo(iso){if(!iso)return '';const m=Math.max(0,Math.round((Date.now()-Date.parse(iso))/60000));return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+(Math.round(m/1440)===1?' day ago':' days ago')}
