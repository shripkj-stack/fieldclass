/* ===================== v1.57 data safety: backup status, firmer reminders, recovery of an empty workspace ===================== */
const FC_DATA_KEYS=['projects','datasets','literature','metaStudies','questions','courses','manuscripts','lectures','studyMaterials','decks','graphics','teachingMaterials','quizzes','quizResults','paperDrafts','assignments','tasks'];
function fcUserItems(){let n=0;FC_DATA_KEYS.forEach(k=>{(state[k]||[]).forEach(x=>{if(!(x&&x.sample===true))n++})});(state.datasets||[]).forEach(d=>{if(!(d&&d.sample===true))n+=Math.floor(((d.rows||[]).length)/20)});return n}
function fcHasUserItems(){return fcUserItems()>0}
function fcLastBackup(){return [abCfg.lastBackupAt,abCfg.lastManualAt].filter(Boolean).sort().at(-1)||null}
function fcAgo(iso){if(!iso)return '';const m=Math.max(0,Math.round((Date.now()-Date.parse(iso))/60000));return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+(Math.round(m/1440)===1?' day ago':' days ago')}
function fcBackupLevel(){const last=fcLastBackup(),days=last?(Date.now()-Date.parse(last))/864e5:Infinity,grown=fcUserItems()-(+abCfg.itemsAt||0);
 if(!last||days>=7||(abState==='paused'&&days>=3))return {lv:'red',last,days,grown};if(days>=1||abState==='paused'||(grown>=50&&days>=0.25))return {lv:'amber',last,days,grown};return {lv:'green',last,days,grown}}
/* remember how much work there was at each backup */

/* Automatic backup (a step of abBackupNow): note the backup for the status indicator */
async function fcAfterBackup(ok){if(ok){abCfg.itemsAt=fcUserItems();await abSaveCfg();fcBkStatus()}}
/* the indicator in the top bar */
function fcBkStatus(){const tr=document.querySelector('.topright');if(!tr)return;let b=document.getElementById('fcBkStat');const show=fcHasUserItems();
 if(!show){if(b)b.remove();return}if(!b){b=document.createElement('button');b.id='fcBkStat';b.type='button';b.className='fcbkstat';b.onclick=()=>fcGoBackup();const help=[...tr.children].find(x=>/Help/.test(x.textContent))||tr.firstElementChild;tr.insertBefore(b,help)}
 const L=fcBackupLevel(),lock=fcProtOn()?'🔒 ':'',auto=abState==='on'?'automatic backups on':abState==='paused'?'automatic backups paused':'no automatic backups';
 const short=!L.last?'Not backed up':abState==='paused'?'Backups paused':'Backup '+fcAgo(L.last),full=(!L.last?'Not backed up yet':'Last backup '+fcAgo(L.last))+`; ${auto}${fcProtOn()?'; backups protected with a password':''}${L.last&&L.grown>0?`; about ${L.grown} new item${L.grown===1?'':'s'} since then`:''}. Open backup settings.`;
 b.dataset.lv=L.lv;b.innerHTML=`<span class="fcbkdot" aria-hidden="true"></span><span class="fcbktxt">${lock}${esc(short)}</span>`;b.title=full;b.setAttribute('aria-label',full)}
function fcGoBackup(){go('settings');setTimeout(()=>{const h=[...document.querySelectorAll('#content h3.paneltitle')].find(x=>/Manual backup and restore/.test(x.textContent));const c=h&&h.closest('.card');if(c){c.scrollIntoView({behavior:'smooth',block:'start'});c.classList.add('fcflash');setTimeout(()=>c.classList.remove('fcflash'),1600)}},80)}
/* a firmer reminder when much work was added since the last backup */
/* The reminder bar (a step of abRenderBar): firmer when much work is unprotected; then the status indicator */
function fcFirmerBackupBar(){try{const bar=document.getElementById('bkBar');if(bar&&!bar.innerHTML&&fcHasUserItems()){const L=fcBackupLevel();if(L.last&&L.grown>=100&&L.days>=1&&abState!=='on')
  {bar.className='bkbar';bar.innerHTML=`💾 You have added about ${L.grown} items since your last backup (${fcAgo(L.last)}). <button class="small" onclick="v10ExportBackup()">Download backup</button>${abSupported()?' <button class="secondary small" onclick="go(\'settings\')">Set up automatic backups</button>':''}`}}}catch(e){}fcBkStatus()}
setInterval(()=>{try{fcBkStatus()}catch(e){}},60000);

/* Settings: the protection card, after manual backup and restore */
/* Settings: the Backup protection card (a step of settings()) */
async function fcProtSettingsCard(){try{await fcProtLoad();const h=[...content.querySelectorAll('h3.paneltitle')].find(x=>/Manual backup and restore/.test(x.textContent)),c=h&&h.closest('.card');if(!c||document.getElementById('fcProtCard'))return;const P=FC_PROT;
 c.insertAdjacentHTML('afterend',`<div class="card" id="fcProtCard"><h3 class="paneltitle">🔒 Backup protection</h3><p class="muted" style="font-size:13px;margin:0 0 10px">Encrypt backup files with a password (AES-256), so a backup on a USB stick, a shared drive or a cloud folder cannot be read by anyone else. Useful when backups hold student names and marks. Your workspace in this browser is not affected.</p>
 ${fcProtOn()?`<div class="listrow">Status <b style="color:#15803d">On — every new backup is protected</b></div><div class="listrow">Since <b>${esc(new Date(P.since).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}))}</b></div><div class="listrow">Hint <b>${P.hint?esc(P.hint):'none'}</b></div>
 <div class="toolbar"><button class="secondary" onclick="fcProtTest()">Check the password</button><button class="secondary" onclick="fcProtSetup(true)">Change password</button><button class="secondary" onclick="fcProtOff()">Turn off</button></div>
 <p class="muted" style="font-size:12px;margin:0">To restore a protected backup — here or on another computer — use Restore backup and enter the password. Automatic backups are protected too; older unprotected files in the backup folder are replaced as new ones are written.</p>`
 :`<div class="listrow">Status <b>Off — backups are ordinary readable files</b></div><div class="toolbar"><button onclick="fcProtSetup(false)">Protect backups with a password…</button></div>`}</div>`)}catch(e){console.warn('v1.57 settings',e)}}
/* recovery: an empty workspace offers to restore the newest backup */
async function fcFindNewestBackup(){if(!abSupported()){appAlert('Finding backups in a folder needs Chrome or Edge on a computer. Use “Restore a backup file” and choose the newest file instead.');return}
 let dir;try{dir=await window.showDirectoryPicker({id:'brtd-backups',mode:'read',startIn:'documents'})}catch(e){if(e&&e.name!=='AbortError')fcErr('FieldClass could not read that folder.',e);return}
 const found=[];let att=null;try{for await(const [n,h] of dir.entries()){if(h.kind!=='file')continue;if(n==='fieldclass_attachments.json'){att=h;continue}if(/^(fieldclass|brtd)_(autobackup|backup)[^/]*\.json$/i.test(n)){try{const f=await h.getFile();found.push({n,f,t:f.lastModified})}catch(e){}}}}catch(e){fcErr('FieldClass could not list that folder.',e);return}
 if(!found.length){appAlert(`No FieldClass backup files were found in “${dir.name}”. Backup files are named like fieldclass_autobackup_2026-12-16_09-30-00.json or fieldclass_backup_v1.56_2026-12-16.json.`,'Find backup');return}
 found.sort((a,b)=>b.t-a.t||b.n.localeCompare(a.n));const N=found[0];
 if(!await appConfirm(`The newest backup in “${dir.name}” is\n${N.n}\nsaved ${new Date(N.t).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})} (${found.length} backup file${found.length>1?'s':''} in the folder).\n\nOpen it? You will see what it contains before anything changes.`,{title:'Restore the newest backup',ok:'Open this backup'}))return;
 await fcRestoreFile(N.f,null);if(att){setTimeout(async()=>{if(fcHasUserItems()&&await appConfirm('This folder also has the attached files of the resource library and diagrams (fieldclass_attachments.json). Restore them too?',{title:'Attached files',ok:'Restore attached files'})){try{await fcRestoreFile(await att.getFile(),null)}catch(e){fcErr('The attached files could not be restored.',e)}}},1500)}}
function fcRecoveryCard(){return `<div class="card fcrecover" id="fcRecover"><div style="display:flex;gap:12px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap"><div style="flex:1;min-width:240px"><h3 class="paneltitle" style="margin:0">🛟 Expected to see your work here?</h3>
 <p class="muted" style="font-size:13px;margin:6px 0 0">FieldClass keeps your work in this browser, for this copy of the file. An empty workspace usually means the file was opened from a different folder or in another browser, or the browser's data was cleared. Your backups bring everything back.</p></div><button class="secondary small" onclick="try{sessionStorage.setItem('fcRecoverHidden','1')}catch(e){};this.closest('.card').remove()">Hide</button></div>
 <div class="toolbar" style="margin:10px 0 0">${abSupported()?'<button onclick="fcFindNewestBackup()">Find the newest backup in a folder…</button>':''}<label class="secondary fcfilebtn">Restore a backup file…<input type="file" accept=".json,application/json" hidden onchange="fcRestoreFile(this.files&&this.files[0],this)"></label></div></div>`}
function fcRecoverEnsure(){try{if(current!=='home')return;let hidden=false;try{hidden=!!sessionStorage.getItem('fcRecoverHidden')}catch(e){}
 if(!hidden&&!fcHasUserItems()&&!(typeof fcSampleLoaded==='function'&&fcSampleLoaded())&&!document.getElementById('fcRecover')){const w=content.querySelector('.welcome');if(w)w.insertAdjacentHTML('afterend',fcRecoveryCard())}}catch(e){console.warn('v1.57 recovery',e)}}

/* ask Chrome and Edge, silently, to keep the data when space runs low (they decide without a prompt; other browsers would ask, so they are left alone) */
async function fcAutoPersist(){try{const ch=navigator.userAgentData&&navigator.userAgentData.brands&&navigator.userAgentData.brands.some(b=>/Chromium|Google Chrome|Microsoft Edge/.test(b.brand));if(!ch||!navigator.storage||!navigator.storage.persist||!fcHasUserItems())return;if(await navigator.storage.persisted())return;await navigator.storage.persist()}catch(e){}}
fcRecoverEnsure();setTimeout(async()=>{try{await fcProtLoad();fcBkStatus();fcRecoverEnsure();fcAutoPersist()}catch(e){}},1500);
