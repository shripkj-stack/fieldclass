
let idbDB=null,storageReady=false,storageEngine='starting',lsMirrorOK=true,idbPending=null,idbBusy=false,idbLastOK=0,saveWarned=false,backupDirty=false;
/* v1.65: what was last written to the database, entry by entry (null = unknown: the next save writes all), whether the
   old single 'state' entry is still to be removed, and what the last save wrote */
let idbWritten=null,idbLegacy=false,idbLastWrite={parts:0,put:0,bytes:0};
function idbOpen(){return new Promise((res,rej)=>{try{if(!window.indexedDB)return rej(new Error('IndexedDB is not available in this browser'));const r=indexedDB.open(IDB_NAME,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(IDB_STORE))r.result.createObjectStore(IDB_STORE)};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error||new Error('IndexedDB open failed'));r.onblocked=()=>rej(new Error('IndexedDB is blocked by another tab'))}catch(e){rej(e)}})}
function idbGet(key){return new Promise((res,rej)=>{try{const q=idbDB.transaction(IDB_STORE,'readonly').objectStore(IDB_STORE).get(key);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)}catch(e){rej(e)}})}
function idbPut(key,val){return new Promise((res,rej)=>{try{const tx=idbDB.transaction(IDB_STORE,'readwrite');tx.objectStore(IDB_STORE).put(val,key);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error||new Error('IndexedDB write aborted'))}catch(e){rej(e)}})}
function idbDel(key){return new Promise(res=>{try{const tx=idbDB.transaction(IDB_STORE,'readwrite');tx.objectStore(IDB_STORE).delete(key);tx.oncomplete=()=>res(true);tx.onerror=()=>res(false)}catch(e){res(false)}})}
function storageWarn(msg){if(saveWarned)return;saveWarned=true;(typeof appAlert==='function'&&document.body?appAlert:alert)('WARNING: '+msg+' Export a backup now (Settings & Backup) to avoid losing work.')}
/* v1.65: one entry per kind of record; a save writes only the entries that changed, with the index, in one transaction.
   v1.77: the same transaction first reads the index. When another window saved since this one last read or wrote, its
   entries are read too and both copies are combined (fcWsMerge), so neither window writes over the other. */
let idbRev='';/* the mark of the last save this window knows of */
const FC_REV_KEY=KEY+'_rev',FC_BASE_KEY=KEY+'_base';
function fcWsNewId(old){return typeof old==='number'?Date.now()+Math.floor(Math.random()*1e6)+Math.random():String(old)+'_w'+Math.random().toString(36).slice(2,8)}
function fcRevNew(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function idbWriteParts(parts,savedAt,sync){return new Promise((res,rej)=>{try{const tx=idbDB.transaction(IDB_STORE,'readwrite'),os=tx.objectStore(IDB_STORE);let done=null;
 const write=(known,out,merged)=>{const plan=fcWsPlan(known,out),real=[...plan.put,...plan.del].some(k=>k!=='_savedAt'&&k!=='appVersion');if(sync&&!real){done={parts:known,merged};return}
  const rev=fcRevNew();let bytes=0;for(const k of plan.put){os.put(out[k],FC_WS_PREFIX+k);bytes+=out[k].length}for(const k of plan.del)os.delete(FC_WS_PREFIX+k);os.put(fcWsMeta(out,savedAt,APP_VERSION,rev),FC_WS_META);if(idbLegacy)os.delete('state');
  done={parts:out,merged,rev,put:plan.put.length,bytes}};
 const q=os.get(FC_WS_META);q.onsuccess=()=>{const meta=q.result,rev=fcWsRev(meta);
  if(!meta||!(meta.format>=FC_WS_FORMAT)||rev===idbRev){try{write(idbWritten,parts,null)}catch(e){tx.abort()}return}
  const keys=meta.keys||[],got={};let n=keys.length;const go2=()=>{try{const M=fcWsMerge(idbWritten,parts,got,fcWsNewId);write(got,M.parts,M);done.rev=done.rev||rev}catch(e){console.error('FieldClass: combining two windows',e);tx.abort()}};if(!n)return go2();
  for(const k of keys){const g=os.get(FC_WS_PREFIX+k);g.onsuccess=()=>{if(g.result!==undefined)got[k]=g.result;if(!--n)go2()}}};
 tx.oncomplete=()=>{idbLegacy=false;if(done.parts){idbWritten=done.parts}if(done.rev)idbRev=done.rev;if(done.put!==undefined)idbLastWrite={parts:Object.keys(done.parts).length,put:done.put,bytes:done.bytes};
  if(done.rev)try{localStorage.setItem(FC_REV_KEY,done.rev)}catch(e){}
  if(done.merged&&done.merged.foreign.length)fcWsTake(parts,done.merged);
  if(done.put!==undefined)fcWsTell();res()};tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error||new Error('IndexedDB write aborted'))}catch(e){rej(e)}})}
/* Take over what the other window changed. Records are updated in place, so that an open form keeps its record; work done
   in this window while the save was running is kept (second fcWsMerge) and saved again. */
function fcWsTake(was,R){let now;try{now=fcWsParts(state)}catch(e){idbWritten=null;idbRev='';return}const X=fcWsMerge(was,now,R.parts,fcWsNewId);
 for(const k of new Set([...Object.keys(now),...Object.keys(X.parts)])){if(k==='_savedAt'||k==='appVersion'||now[k]===X.parts[k])continue;if(!(k in X.parts)){delete state[k];continue}
  const v=JSON.parse(X.parts[k]),old=state[k];
  if(Array.isArray(v)&&Array.isArray(old)&&k!=='analyses'){const by=new Map(old.filter(r=>r&&r.id!==undefined).map(r=>[String(r.id),r]));
   const next=v.map(r=>{const o=r&&r.id!==undefined?by.get(String(r.id)):null;if(!o)return r;if(JSON.stringify(o)!==JSON.stringify(r)){for(const q of Object.keys(o))if(!(q in r))delete o[q];Object.assign(o,r)}return o});old.length=0;fcPush(old,next)}
  else state[k]=v}
 normalizeState(false);fcStep('fcAnLogAfterWindows');fcStep('rvAuditReset');
 if(idbPending!==null||fcWsPlan(R.parts,fcWsParts(state)).put.some(k=>k!=='_savedAt'&&k!=='appVersion'))save();else fcMirror(fcWsParts(state));
 fcStep('fcWsTold',R)}
/* The other open windows are told about a save, and take it over at once */
let fcWsChan=null;try{fcWsChan=new BroadcastChannel(KEY)}catch(e){}
function fcWsTell(){try{if(fcWsChan)fcWsChan.postMessage('saved')}catch(e){}}
let fcWsTimer=null;
function fcWsSync(){if(!storageReady||!idbDB)return;clearTimeout(fcWsTimer);fcWsTimer=setTimeout(()=>{if(!storageReady||!idbDB||idbPending!==null)return;let parts;try{parts=fcWsParts(state)}catch(e){return}idbQueue({parts,savedAt:state._savedAt,sync:true})},60)}
if(fcWsChan)fcWsChan.onmessage=fcWsSync;
window.addEventListener('storage',e=>{if(e.key===FC_REV_KEY&&e.newValue&&e.newValue!==idbRev)fcWsSync()});
window.addEventListener('focus',()=>{let r='';try{r=localStorage.getItem(FC_REV_KEY)||''}catch(e){}if(r&&r!==idbRev)fcWsSync()});
function idbGetParts(keys){return new Promise((res,rej)=>{try{const os=idbDB.transaction(IDB_STORE,'readonly').objectStore(IDB_STORE),got={};let n=keys.length;if(!n)return res(got);
 for(const k of keys){const q=os.get(FC_WS_PREFIX+k);q.onsuccess=()=>{if(q.result!==undefined)got[k]=q.result;if(!--n)res(got)};q.onerror=()=>rej(q.error)}}catch(e){rej(e)}})}
function idbQueue(job){idbPending=job;if(idbBusy)return;idbBusy=true;(async()=>{while(idbPending!==null){const j=idbPending;idbPending=null;try{await idbWriteParts(j.parts,j.savedAt,j.sync);idbLastOK=Date.now();if(lsMirrorOK)saveWarned=false}catch(e){idbWritten=null;storageEngine='localStorage (IndexedDB failed)';if(!lsMirrorOK)storageWarn('changes could not be saved ('+(e&&e.name||e)+'). Browser storage may be full or blocked.')}}idbBusy=false})()}
function save(){if(!storageReady)return true;fcStep('rvAuditStep');state._savedAt=Date.now();state.appVersion=APP_VERSION;backupDirty=true;let parts;try{parts=fcWsParts(state)}catch(e){storageWarn('the workspace could not be serialised ('+e.message+').');return false}
 if(idbDB){/* not when another window has just saved: the second copy follows when both are combined */let r='';try{r=localStorage.getItem(FC_REV_KEY)||''}catch(e){}if(!r||!idbRev||r===idbRev)fcMirror(parts);idbQueue({parts,savedAt:state._savedAt})}
 else{fcMirror(parts);if(!lsMirrorOK){storageWarn('changes could not be saved to browser storage. Storage may be full or blocked.');return false}}
 return true}
/* The second copy in basic browser storage: the whole workspace, when it fits, with the mark of the save it goes with */
function fcMirror(parts){if(fcWsLength(parts)<=FC_LS_MIRROR_MAX){try{localStorage.setItem(KEY,fcWsJoin(parts));if(idbRev)localStorage.setItem(FC_BASE_KEY,idbRev);lsMirrorOK=true}catch(e){lsMirrorOK=false}}else lsMirrorOK=false}
function storageFlush(){return new Promise(res=>{const t=()=>(!idbBusy&&idbPending===null)?res():setTimeout(t,20);t()})}
function storageReadOnlyBar(e){let bar=document.getElementById('bkBar');if(!bar){bar=document.createElement('div');bar.id='bkBar';document.querySelector('.main').insertBefore(bar,document.getElementById('content'))}bar.className='bkbar';bar.style.background='#fdecec';bar.innerHTML=`⚠ The stored workspace could not be read (${esc(e&&e.name||'error')}). To protect it, changes are <b>not being saved</b> in this session. Close other tabs of this app and <button class="small" onclick="location.reload()">Reload</button>`}
async function bootStorage(){
 try{idbDB=await idbOpen();storageEngine='IndexedDB'}catch(e){idbDB=null;storageEngine='localStorage (IndexedDB unavailable)'}
 if(idbDB){let raw=null,meta=null,idbState=null,readErr=null;
  for(let a=0;a<3;a++){try{meta=await idbGet(FC_WS_META);if(!(meta&&meta.format>=FC_WS_FORMAT)){meta=null;raw=await idbGet('state')}readErr=null;break}catch(e){readErr=e;await new Promise(r=>setTimeout(r,150))}}
  if(readErr){storageEngine='read-only (stored workspace could not be read)';render();storageReadOnlyBar(readErr);return}
  if(meta){/* v1.65: one entry per kind of record */let got=null;try{got=await idbGetParts(meta.keys||[])}catch(e){storageEngine='read-only (stored workspace could not be read)';render();storageReadOnlyBar(e);return}
   const R=fcWsRestore(meta,got);
   if(R.missing.length||R.bad.length){const lost=[...R.missing,...R.bad];try{await idbPut('ws_damaged_'+Date.now(),{meta,got})}catch(_){}
    const lsNewer=(Number(state._savedAt)||0)>=(Number(meta.savedAt)||0);alert('Part of the stored workspace could not be read ('+lost.join(', ')+'). A copy was kept'+(lsNewer?', and the browser-storage copy is loaded instead.':'; the rest is loaded. Restore those parts from a backup (Settings & Backup).'));
    if(!lsNewer){idbState=R.state;idbState._savedAt=meta.savedAt}}
   else{idbState=R.state;if(idbState._savedAt===undefined)idbState._savedAt=meta.savedAt;idbWritten=got;idbRev=fcWsRev(meta);
    /* v1.77: the second copy is newer, but was made from an older save than the one in the database (two windows were open): keep both */
    let from='';try{from=localStorage.getItem(FC_BASE_KEY)||''}catch(e){}if(from&&from!==idbRev&&(Number(state._savedAt)||0)>(Number(idbState._savedAt)||0)){const at=Number(state._savedAt);idbState=fcWsRestore({keys:[]},{}).state;Object.assign(idbState,JSON.parse(fcWsJoin(fcWsMerge({},fcWsParts(state),got,fcWsNewId).parts)));idbState._savedAt=at}}}
  else if(typeof raw==='string'){idbLegacy=true;try{idbState=JSON.parse(raw)}catch(e){try{await idbPut('state_corrupt_'+Date.now(),raw)}catch(_){}alert('The IndexedDB copy of your workspace could not be read. A copy was kept, and the browser-storage copy is loaded instead.')}}
  const lsTime=Number(state._savedAt)||0,idbTime=Number(idbState&&idbState._savedAt)||0;
  if(idbState&&idbTime>=lsTime){state=idbState;normalizeState(false)}else idbWritten=null;
  /* v1.65: the first save after an upgrade splits the old single entry; a safety copy of it is kept first */
  if(idbLegacy&&raw&&typeof safetySave==='function'&&Object.keys(state).length>2){try{await safetySave('Before the storage upgrade (version '+APP_VERSION+')')}catch(e){}}}
 // v1.59: draw the workspace only once every part of this file has loaded (a slow computer could otherwise
 // show a page drawn by an older version of its function)
 if(document.readyState==='loading')await new Promise(r=>document.addEventListener('DOMContentLoaded',r,{once:true}));
 storageReady=true;render();
 setTimeout(()=>{save();autoBackupInit();(async()=>{try{if(navigator.storage&&navigator.storage.persisted&&!(await navigator.storage.persisted()))await navigator.storage.persist()}catch(e){}})()},0)}

let abDir=null,abState='unsupported',abCfg={...AB_DEFAULT},abTimer=null,abRunning=false;
function abSupported(){return typeof window.showDirectoryPicker==='function'}
async function abLoadCfgV143(){if(!idbDB)return;try{const c=await idbGet('backupConfig');if(c)abCfg={...AB_DEFAULT,...c};abDir=(await idbGet('backupDir'))||null}catch(e){}}
async function abSaveCfg(){if(idbDB)try{await idbPut('backupConfig',abCfg)}catch(e){}}
async function autoBackupInitV143(){await abLoadCfg();if(!abSupported()){abState='unsupported'}else if(!abDir){abState='off'}else{let p='prompt';try{p=await abDir.queryPermission({mode:'readwrite'})}catch(e){}abState=p==='granted'?'on':'paused'}
 clearInterval(abTimer);abTimer=setInterval(abTick,30000);abRenderBar();if(current==='settings')settings()}
async function abTick(){if(abState!=='on'||!backupDirty||abRunning)return;const due=!abCfg.lastBackupAt||Date.now()-Date.parse(abCfg.lastBackupAt)>=abCfg.intervalMin*60000;if(due)await abBackupNow(false)}

async function abBackupNowV143(manual){if(!abDir){appAlert('Choose a backup folder first.');return false}if(abRunning)return false;abRunning=true;
 try{let p=await abDir.queryPermission({mode:'readwrite'});if(p!=='granted'&&manual)p=await abDir.requestPermission({mode:'readwrite'});if(p!=='granted'){abState='paused';abRenderBar();return false}
  const name=abFileName(),payload=JSON.stringify({app:'FieldClass',version:APP_VERSION,exported:new Date().toISOString(),automatic:true,state},null,1);
  const fh=await abDir.getFileHandle(name,{create:true}),w=await fh.createWritable();await w.write(await fcSeal(payload));await w.close();
  const names=[];for await(const [n,h] of abDir.entries())if(h.kind==='file'&&/^(brtd|fieldclass)_autobackup_.*\.json$/.test(n))names.push(n);names.sort();
  for(const n of names.slice(0,Math.max(0,names.length-abCfg.keep)))try{await abDir.removeEntry(n)}catch(e){}
  abCfg.lastBackupAt=new Date().toISOString();abCfg.lastFile=name;abCfg.lastError=null;backupDirty=false;abState='on';await abSaveCfg();abRenderBar();if(manual)tToast('Backup written: '+name);if(current==='settings')settings();return true}
 catch(e){abCfg.lastError=(e&&e.message)||String(e);await abSaveCfg();abState=e&&e.name==='NotAllowedError'?'paused':abState;abRenderBar();if(manual)appAlert('Automatic backup failed: '+abCfg.lastError);return false}
 finally{abRunning=false}}
async function abChooseFolderV143(){if(!abSupported()){appAlert('This browser cannot write to folders. Use Chrome or Edge on a computer, or download backups manually.');return}
 try{const d=await window.showDirectoryPicker({id:'brtd-backups',mode:'readwrite',startIn:'documents'});abDir=d;try{await idbPut('backupDir',d)}catch(e){}abState='on';await abSaveCfg();await abBackupNow(true)}catch(e){if(e&&e.name!=='AbortError')fcErr('FieldClass could not use that folder. Choose a folder you can save files in, such as Documents, and try again.',e)}}
async function abResumeV143(){if(!abDir)return;try{const p=await abDir.requestPermission({mode:'readwrite'});abState=p==='granted'?'on':'paused';abRenderBar();if(abState==='on')await abBackupNow(true)}catch(e){fcErr('The browser did not give permission to use the backup folder. Click Resume and choose “Allow” when asked.',e)}}
async function abStopV143(){if(!await appConfirm('Stop automatic backups? Files already written stay in the folder.',{title:'Automatic backups',ok:'Stop backups'}))return;abDir=null;abState='off';await idbDel('backupDir');await abSaveCfg();abRenderBar();settings()}
async function abSetOpt(k,v){abCfg[k]=Number(v);await abSaveCfg();settings()}
function abMarkManual(){abCfg.itemsAt=fcStep('fcUserItems')??abCfg.itemsAt;/* for the backup status (v1.57) */abCfg.lastManualAt=new Date().toISOString();abSaveCfg();abRenderBar()}

function abRenderBarV143(){let bar=document.getElementById('bkBar');if(!bar){bar=document.createElement('div');bar.id='bkBar';document.querySelector('.main').insertBefore(bar,document.getElementById('content'))}
 const hasData=['projects','datasets','literature','metaStudies','questions','courses'].some(k=>(state[k]||[]).some(x=>!(x&&x.sample===true))),last=[abCfg.lastBackupAt,abCfg.lastManualAt].filter(Boolean).sort().at(-1),days=abDaysSince(last);let h='';
 if(abState==='paused')h=`⏸ Automatic backups are paused until you allow access to the backup folder again. <button class="small" onclick="abResume()">Resume backups</button>`;
 else if(abState!=='on'&&hasData&&(!last||days>=7))h=`💾 ${last?`Your last backup was ${days} days ago.`:'Your work is saved only in this browser on this computer. Keep a copy in case the browser data is cleared:'} <button class="small" onclick="v10ExportBackup()">Download backup</button>${abSupported()?' <button class="secondary small" onclick="go(\'settings\')">Set up automatic backups</button>':''}`;
 bar.className=h?'bkbar':'';bar.innerHTML=h}
function storageSize(){try{return new Blob([JSON.stringify(state)]).size}catch(e){return NaN}}

async function storageInfoFill(){const el=document.getElementById('storageInfo');if(!el)return;let est=null,pers=null;try{est=navigator.storage&&await navigator.storage.estimate()}catch(e){}try{pers=navigator.storage&&await navigator.storage.persisted()}catch(e){}
 el.innerHTML=`<div class="listrow">Where your work is saved <b>${esc(/^IndexedDB$/.test(storageEngine)?'This browser’s database (recommended)':/IndexedDB/.test(storageEngine)?'Basic browser storage (the main database is not available)':storageEngine)}</b></div><div class="listrow">Workspace size <b>${fmtBytes(storageSize())}</b></div><div class="listrow">Kept as <b>${idbLastWrite.parts?`${idbLastWrite.parts} parts; the last save wrote ${idbLastWrite.put} (${fmtBytes(idbLastWrite.bytes)})`:'—'}</b></div><div class="listrow">Second copy in basic browser storage <b>${lsMirrorOK?'Up to date':'Workspace too large — main database only'}</b></div>${est?`<div class="listrow">Space used <b>${fmtBytes(est.usage)} of about ${fmtBytes(est.quota)}</b></div>`:''}<div class="listrow">Protected from automatic clean-up <b>${pers===true?'Yes':pers===false?'No':'Unknown'}</b></div>${pers===false?'<button class="secondary small" style="margin-top:8px" onclick="navigator.storage.persist().then(()=>storageInfoFill())">Ask the browser to keep this data</button>':''}`;
 await fcStep('t152StorageInfo')/* attached files (v1.52) */}
function settingsBaseV143(){const last=abCfg.lastBackupAt,stateTxt={on:'✅ On',paused:'⏸ Paused — permission needed',off:'Off',unsupported:'Not available in this browser',starting:'Starting…'}[abState]||abState;
 content.innerHTML=`<div class="welcome"><div><h2>Settings & Backup <span class="tag">v${APP_VERSION}</span></h2><p>Storage, automatic backups, manual backup and restore.</p></div></div>
 <div class="grid grid2" style="align-items:start"><div class="card"><h3 class="paneltitle">Automatic backups to a folder</h3>
 ${abSupported()?`<p class="paneldesc">Writes a full backup file to a folder you choose (for example <code>Documents\\FieldClass\\Backups</code>) whenever the workspace has changed, at most once per interval. Older files are removed so the folder keeps the most recent ones.</p>
 <div class="listrow">Status <b>${stateTxt}</b></div><div class="listrow">Folder <b>${abDir?esc(abDir.name):'Not chosen'}</b></div><div class="listrow">Last automatic backup <b>${last?esc(new Date(last).toLocaleString()):'—'}</b></div>${abCfg.lastFile?`<div class="listrow">Last file <b style="overflow-wrap:anywhere">${esc(abCfg.lastFile)}</b></div>`:''}${abCfg.lastError?`<div class="notice" style="margin-top:8px;background:var(--danger-soft);border-color:var(--danger-line);color:var(--danger-text)">Last error: ${esc(abCfg.lastError)}</div>`:''}
 <div class="formgrid" style="margin-top:10px"><label class="field">Back up at most every<select onchange="abSetOpt('intervalMin',this.value)">${[5,10,30,60].map(m=>`<option value="${m}" ${abCfg.intervalMin===m?'selected':''}>${m} minutes</option>`).join('')}</select></label><label class="field">Keep the most recent<select onchange="abSetOpt('keep',this.value)">${[10,20,50,100].map(m=>`<option value="${m}" ${abCfg.keep===m?'selected':''}>${m} files</option>`).join('')}</select></label></div>
 <div class="toolbar">${abDir?`<button onclick="abBackupNow(true)">Back up now</button>${abState==='paused'?'<button onclick="abResume()">Resume</button>':''}<button class="secondary" onclick="abChooseFolder()">Change folder</button><button class="secondary" onclick="abStop()">Stop</button>`:'<button onclick="abChooseFolder()">Choose backup folder…</button>'}</div><p class="muted" style="font-size:12px;margin:0">The browser asks for permission to the folder once per session; if backups pause, click Resume.</p>`
 :`<div class="notice">Your browser cannot write files to a folder directly (supported in Chrome and Edge on a computer). Download a backup regularly instead. A reminder appears when the last backup is more than 7 days old.</div>`}</div>
 <div class="card"><h3 class="paneltitle">Storage</h3><div id="storageInfo"><div class="muted">Checking…</div></div><p class="muted" style="font-size:12px">Data stays in this browser on this computer. Clearing site data, or using a different browser or computer, starts an empty workspace — restore it from a backup.</p></div>
 <div class="card"><h3 class="paneltitle">Manual backup and restore</h3><p class="muted">A single backup file with every module: projects, literature, datasets, meta-analysis, teaching, settings and logs.</p><button onclick="backup()">Download backup</button><label class="field" style="margin-top:14px">Restore from a backup file<input type="file" accept=".json,application/json" onchange="restore(event)"></label><p class="muted" style="font-size:12px;margin:8px 0 0">You will see what the backup contains and can <b>replace</b> the workspace or <b>merge</b> the backup into it. A safety copy of the current workspace is always kept first.</p></div>
 <div class="card" id="safetyCard"><h3 class="paneltitle">Safety copies</h3><p class="paneldesc">Kept automatically in this browser before every restore, merge or reset (the last 3), so you can go back.</p><div id="safetyList"><div class="muted">Checking…</div></div></div>
 ${trashCardHTML()}${fcThemeCardHTML()}
 <div class="card"><h3 class="paneltitle">Workspace contents</h3><div class="listrow">Projects <b>${state.projects.length}</b></div><div class="listrow">Literature records <b>${state.literature.length}</b></div><div class="listrow">Datasets <b>${state.datasets.length}</b></div><div class="listrow">Meta-analysis effects <b>${state.metaStudies.length}</b></div><div class="listrow">Questions <b>${state.questions.length}</b></div><button class="secondary" style="margin-top:12px" onclick="clearData()">Reset workspace</button></div></div>`;
 storageInfoFill()}
let current='home',currentDataset=null;
const content=document.getElementById('content');
document.querySelector('.sidebar').addEventListener('click',e=>{let b=e.target.closest('button[data-page]');if(!b)return;go(b.dataset.page)});function goBase(p){current=p;document.querySelectorAll('.sidebar button[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===(p==='prisma'||p==='review'?'research':(p==='mixed'||p==='groupchart'||p==='dataviz'||p==='testguide'||p==='models'||p==='power'||p==='history')?'stats':p==='sheetdesign'?'data':p)));document.getElementById('crumb').textContent='Workspace / '+pages[p];render()}
function fcRecovery(err){try{const c=document.getElementById('content');if(!c)return;console.error('FieldClass page error',err);
 c.innerHTML=`<div class="card" style="max-width:720px"><h2 style="margin-top:0">This page could not be shown</h2><p>Part of the saved workspace seems to be damaged, so FieldClass stopped before drawing this page. <b>Your work has not been deleted.</b></p><p class="muted" style="font-size:12px">Details: ${esc(String(err&&err.message||err))}</p><div class="toolbar" style="flex-wrap:wrap;gap:8px"><button class="primary" onclick="fcRecoveryDownload()">⤓ Download the workspace as a backup file</button><button class="secondary" onclick="fcRecoverySafety()">↩ Go back to the latest safety copy</button><button class="secondary" onclick="current='settings';fcRenderSafe()">⚙ Open Settings &amp; Backup</button><button class="secondary" onclick="current='home';fcRenderSafe()">🏠 Try Home again</button></div><p class="muted" style="font-size:12px;margin-bottom:0">Download first: the file keeps everything as it is now. You can send it to the developer if the problem stays.</p></div>`}catch(e){console.error(e)}}
function fcRecoveryDownload(){try{download(JSON.stringify({app:'FieldClass',version:APP_VERSION,exported:new Date().toISOString(),note:'Saved from the recovery screen',state},null,2),'fieldclass_recovery_'+new Date().toISOString().slice(0,10)+'.json','application/json')}catch(e){fcErr('The download did not finish. Check the internet connection and try again.',e)}}
async function fcRecoverySafety(){const L=await safetyList();if(!L.length){appAlert('There is no safety copy in this browser. Download the workspace instead, or restore a backup file from Settings.');return}await safetyRestore(L[0].id,true)}
function fcRenderSafe(){try{fcRenderInner()}catch(e){fcRecovery(e)}}
function render(){return fcRenderSafe()}
function fcRenderInner(){/* the first picture is drawn while the later scripts are still being read */if(typeof fcPageDraw==='function')fcPageDraw(current);else home()}/* which function draws which page: platform/1202-modules.js */
function research(){content.innerHTML=`<div class="welcome"><div><h2>Research Hub</h2><p>Manage projects, literature records, screening, evidence extraction and manuscripts.</p></div><button onclick="addProject()">＋ New project</button></div><div class="notice">References and decisions are kept in this browser. The PDFs of papers are kept in your FieldClass folder, on this computer or on a USB drive.</div><div class="grid grid4"><div class="card metric"><div class="metricicon">📚</div><div><h3>${state.literature.length}</h3><p>Literature records</p></div></div><div class="card metric"><div class="metricicon">🔍</div><div><h3>${state.screening.length}</h3><p>Screening decisions</p></div></div><div class="card metric"><div class="metricicon">🗂</div><div><h3>${state.extractions.length}</h3><p>Evidence records</p></div></div><div class="card metric"><div class="metricicon">📝</div><div><h3>${state.manuscripts.length}</h3><p>Manuscripts</p></div></div></div><div class="sectionhead"><h3>Research tools</h3></div><div class="grid grid3">${card('🧭','Project workflow','One page for each study: question, data, analysis, result and report','project')}${card('🔀','PRISMA 2020 diagram','Flow diagram built from your screening decisions','prisma')}${card('🧾','Review reproducibility','Searches, duplicates, screening history, risk of bias, GRADE, audit trail and the reproducibility package','review')}</div><div class="sectionhead" id="rhProjects"><h3>Projects</h3></div><div class="card">${state.projects.map(p=>`<div class="projectrow"><div><b>${esc(p.title)}</b><div class="muted" style="font-size:12px;margin-top:4px">${esc(p.type||'Project')} · ${esc(p.description||'')}</div></div><div style="display:flex;gap:8px;align-items:center"><button class="small" data-fcx="pwOpen" data-id="${esc(String(p.id))}" aria-label="Open the workflow of ${esc(p.title)}">Workflow</button><span class="status ${p.status==='Planning'?'planned':'progress'}">${esc(p.status)}</span><button class="secondary small" data-fcx="pwEdit" data-id="${esc(String(p.id))}">Edit</button> <button class="secondary small" data-fcx="pwDelete" data-id="${esc(String(p.id))}">Delete</button></div></div>`).join('')||'<div class="empty">No projects yet. Click <b>＋ New project</b> to start one.</div>'}</div>${rhRefsHTML()}<div class="sectionhead" id="rhScreen"><h3>Screening records</h3><div class="toolbar"><button onclick="fastScreen()" title="One record at a time; one key per decision">⚡ Fast screening</button><button class="secondary" onclick="addScreening()">＋ Screening decision</button></div></div>${rhScreenNext()}<div class="card" id="scrTable">${screeningTable()}</div>${scPanelHTML()}${prismaSummaryCard()}${rhEvidenceHTML()}<div class="sectionhead" id="rhMs"><h3>Manuscripts</h3><button onclick="addManuscript()">＋ New manuscript</button></div><div class="card">${manuscriptTable()}</div>`}

function exportLiterature(){download(csvFromObjects(state.literature,['type','author','year','title','journal','volume','issue','pages','publisher','place','editor','doi','url','abstract','keywords','source','tags','project']),'literature_library.csv','text/csv')}
