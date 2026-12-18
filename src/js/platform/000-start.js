
/* v1.59: fcStep(name, ...args) runs a step that a later part of this file adds to a function — for example the
   profile card that settings() shows. Each function now lists its steps in one place; a step that has not been
   loaded yet is skipped, and an error in one step is logged without stopping the page. Returns the step's result
   (for an async step, a promise that never rejects). */
function fcStep(name,...args){const f=window[name];if(typeof f!=='function')return undefined;try{const r=f(...args);return r&&typeof r.then==='function'?r.catch(e=>{console.warn('FieldClass step '+name,e)}):r}catch(e){console.warn('FieldClass step '+name,e);return undefined}}

document.addEventListener('DOMContentLoaded',()=>{const e=document.getElementById('sidebarVersion');if(e)e.textContent=`Version ${APP_VERSION} · works offline · private`});

function loadStoredState(){for(const k of [KEY,'brtd_v04','brtd_v03','brtd_v02','brtd_v01']){let raw=null;try{raw=localStorage.getItem(k)}catch(e){return {}}if(!raw)continue;try{let o=JSON.parse(raw);if(o&&typeof o==='object')return o}catch(e){try{localStorage.setItem(k+'_corrupt_'+Date.now(),raw)}catch(_){}alert('Stored workspace data ('+k+') could not be read. A copy was kept and an older/empty workspace is loaded.')}}return {}}
let state=loadStoredState();
/* v1.47: records that are not objects (for example null in a damaged backup) are removed, so one bad entry cannot stop FieldClass */
var FC_NORM_DROPPED=0;

function normalizeState(firstRun){if(!state||typeof state!=='object')state={};state.projects=state.projects||[];state.datasets=state.datasets||[];state.questions=state.questions||[];state.courses=state.courses||[];state.courseTopics=state.courseTopics||[];state.teachingMaterials=state.teachingMaterials||[];state.teachingSchedule=state.teachingSchedule||[];state.assignments=state.assignments||[];state.paperDrafts=state.paperDrafts||[];state.tasks=state.tasks||[];state.literature=state.literature||[];state.screening=state.screening||[];state.extractions=state.extractions||[];state.manuscripts=state.manuscripts||[];state.metaStudies=state.metaStudies||[];state.metaAnalysis=state.metaAnalysis||null;['projects','datasets','questions','courses','courseTopics','teachingMaterials','teachingSchedule','assignments','paperDrafts','programmes','lectures','syllabusVersions','studyMaterials','decks','graphics','tasks','literature','screening','extractions','manuscripts','metaStudies','metaHistory','dataQualityLogs','dataValidationRules','auditLog'].forEach(k=>{if(!Array.isArray(state[k]))state[k]=[]});FC_NORM_DROPPED=fcDropDamaged(state);if(state.metaAnalysis===undefined)state.metaAnalysis=null;if(typeof state.metaAnalysisProject!=='string')state.metaAnalysisProject=String(state.metaAnalysisProject||'');state.datasets.forEach(d=>{if(!Array.isArray(d.columns))d.columns=[];if(!Array.isArray(d.rows))d.rows=[]});state.appVersion=APP_VERSION;return state}
normalizeState(true);
