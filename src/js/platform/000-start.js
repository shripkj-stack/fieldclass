
/* v1.59: fcStep(name, ...args) runs a step that a later part of this file adds to a function — for example the
   profile card that settings() shows. Each function now lists its steps in one place; a step that has not been
   loaded yet is skipped, and an error in one step is logged without stopping the page. Returns the step's result
   (for an async step, a promise that never rejects). */
function fcStep(name,...args){const f=window[name];if(typeof f!=='function')return undefined;try{const r=f(...args);return r&&typeof r.then==='function'?r.catch(e=>{console.warn('FieldClass step '+name,e)}):r}catch(e){console.warn('FieldClass step '+name,e);return undefined}}

/* moving with the Tab key: the page scrolls far enough that the bar at the top does not cover the field (look.css, v1.98) */
addEventListener('keydown',e=>{if(e.key==='Tab')document.documentElement.classList.add('fckeys')},true);addEventListener('pointerdown',()=>document.documentElement.classList.remove('fckeys'),true);
/* scrolling glides, unless the computer is set to reduce motion (v1.98) */
function fcSmooth(){return window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}
document.addEventListener('DOMContentLoaded',()=>{const e=document.getElementById('sidebarVersion');if(e)e.textContent=`Version ${APP_VERSION} · works offline · private`});

function loadStoredState(){for(const k of [KEY,'brtd_v04','brtd_v03','brtd_v02','brtd_v01']){let raw=null;try{raw=localStorage.getItem(k)}catch(e){return {}}if(!raw)continue;try{let o=JSON.parse(raw);if(o&&typeof o==='object')return o}catch(e){try{localStorage.setItem(k+'_corrupt_'+Date.now(),raw)}catch(_){}alert('Stored workspace data ('+k+') could not be read. A copy was kept and an older/empty workspace is loaded.')}}return {}}
let state=loadStoredState();
/* v1.47: records that are not objects (for example null in a damaged backup) are removed, so one bad entry cannot stop FieldClass */
var FC_NORM_DROPPED=0;

/* v1.60: the shape of every kind of record comes from FC_WORKSPACE (platform/engine/000a-workspace-schema.js) */
let FC_WS_REPAIRED=[];
function normalizeState(firstRun){if(!state||typeof state!=='object'||Array.isArray(state))state={};FC_WS_REPAIRED=fcWsRepair(state);FC_NORM_DROPPED=fcDropDamaged(state);if(state.metaAnalysis===undefined)state.metaAnalysis=null;state.datasets.forEach(d=>{if(!Array.isArray(d.columns))d.columns=[];if(!Array.isArray(d.rows))d.rows=[]});state.appVersion=APP_VERSION;
 if(FC_WS_REPAIRED.length)setTimeout(()=>fcStep('fcToast','Parts of the workspace had the wrong shape and were repaired: '+FC_WS_REPAIRED.join(', ')+'. Nothing else was changed.',{kind:'warn',timeout:15000}),400);
 return state}
/* Change one kind of record and save, for new code: fcUpdate('tasks', list => { list.push(task) }).
   For settings, the function may change the object or return a new one. */
function fcUpdate(key,fn){const d=FC_WS[key];if(!d)throw new Error('Unknown kind of record: '+key+' (add it to FC_WORKSPACE)');
 if(d.kind==='list'&&!Array.isArray(state[key]))state[key]=[];if(d.kind==='settings'&&(!state[key]||typeof state[key]!=='object'))state[key]={};
 const r=fn(state[key]);if(r!==undefined&&d.kind!=='list')state[key]=r;save();return state[key]}
normalizeState(true);
