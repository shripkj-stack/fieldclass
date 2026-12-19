/* ===================== v1.39: validation results kept per version ===================== */
/* The checks are deterministic for a given build, so the last run is stored (IndexedDB) and shown at once;
   “Run validation again” recomputes. The key includes a fingerprint of the program code, so any change to the app reruns. */
let VAL_SIG=null,valRunMs=null,valFromCache=false;
function valSig(){if(VAL_SIG)return VAL_SIG;let src='';document.querySelectorAll('script:not([type])').forEach(s=>{if(s.text.includes('const APP_VERSION='))src=s.text});let h1=0x811c9dc5,h2=0;for(let i=0;i<src.length;i++){const c=src.charCodeAt(i);h1=Math.imul(h1^c,16777619);h2=(h2*31+c)|0}
 return VAL_SIG=`${APP_VERSION}|${src.length}|${(h1>>>0).toString(36)}${(h2>>>0).toString(36)}|${BRTD_REFERENCE.generated}|${BRTD_REFERENCE.cases.length}`}
async function valCacheSave(){try{if(typeof idbDB==='undefined'||!idbDB||!valRows)return;const idx=new Map(BRTD_REFERENCE.cases.map((c,i)=>[c,i]));await idbPut('valcache',{sig:valSig(),at:valRanAt.getTime(),ms:valRunMs,ua:navigator.userAgent,rows:valRows.map(r=>({...r,case:idx.get(r.case)}))})}catch(e){console.warn('validation cache',e)}}
async function valCacheLoad(){try{if(typeof idbDB==='undefined'||!idbDB)return null;const o=await idbGet('valcache');if(!o||o.sig!==valSig()||!Array.isArray(o.rows))return null;const rows=o.rows.map(r=>({...r,case:BRTD_REFERENCE.cases[r.case]}));if(rows.some(r=>!r.case))return null;return {...o,rows}}catch(e){return null}}
function validationPage(){
 const R=BRTD_REFERENCE;
 content.innerHTML=`<div class="welcome"><div><h2>Statistical Validation</h2><p>Benchmarks this app's calculations against R reference implementations on published datasets. Runs locally in your browser.</p></div><div class="toolbar" style="margin:0"><button onclick="valRunNow()">▶ Run validation again</button></div></div>
 <div class="notice"><b>Reference software:</b> ${esc(R.R)} · metafor ${esc(R.metafor)} · vegan ${esc(R.vegan)} · reference values generated ${esc(R.generated)}. Each check recomputes the result with the same functions the app uses in its tools, then compares it with the stored R value.</div>
 <div id="valWhen"></div><div id="valOut"><div class="empty">Loading…</div></div><div id="valReg" style="margin-top:20px">${valMethodsHTML()}</div>`;
 if(valRows&&valRanAt){valRender();return}
 valCacheLoad().then(o=>{if(current!=='validation'||!document.getElementById('valOut'))return;if(o){valRows=o.rows;valRanAt=new Date(o.at);valRunMs=o.ms;valFromCache=true;valRender()}else{const out=document.getElementById('valOut');if(out)out.innerHTML=`<div class="card" style="text-align:center;padding:26px"><p style="margin:0 0 12px">Re-check every calculation against the stored R results (${(BRTD_REFERENCE.cases||[]).length} cases). This takes a few seconds on a computer and up to a minute on an older phone; the result is kept for next time.</p><button class="primary" onclick="valRunNow()">▶ Run all checks</button></div>`}})}
function valRunNow(){const out=document.getElementById('valOut');if(!out)return;out.innerHTML='<div class="empty" role="status">Running all checks… (a few seconds)</div>';const w=document.getElementById('valWhen');if(w)w.innerHTML='';setTimeout(()=>{valRunPage();valCacheSave()},30)}
function valRunPage(){const out=document.getElementById('valOut');if(!out)return;let t0=performance.now();valRows=valRun(BRTD_REFERENCE);valRanAt=new Date();valRunMs=Math.round(performance.now()-t0);valFromCache=false;valRender()}
function valRender(){const out=document.getElementById('valOut');if(!out||!valRows)return;const S=valSummary(valRows),ok=S.passed===S.checks;
 const w=document.getElementById('valWhen');if(w)w.innerHTML=`<p class="muted" style="font-size:12.5px;margin:-6px 0 12px">${valFromCache?`Showing the results of the run on <b>${esc(valRanAt.toLocaleString())}</b>, stored for this exact version of the program. Results cannot change unless the program changes — use <i>Run validation again</i> to recompute now.`:`Computed just now (${esc(valRanAt.toLocaleTimeString())}).`}</p>`;
 valRenderBody(out,S,ok)}

