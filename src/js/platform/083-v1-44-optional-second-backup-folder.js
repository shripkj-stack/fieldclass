/* ===================== v1.44: optional second backup folder ===================== */
/* The first folder works exactly as before; the second receives the same file, independently.
   ab2State: 'off' | 'on' | 'paused' (permission needed) | 'missing' (drive unplugged or folder gone) */
let abDir2=null,ab2State='off',ab2Hidden=false;

async function abLoadCfg(){await abLoadCfgV143();abCfg={...AB2_DEFAULT,...abCfg};/* v1.89: this computer wrote backups without its mark before */if(abCfg.oldNames===undefined){abCfg.oldNames=fcwBackupTag(abCfg.lastFile||'')==='';abCfg.oldNames2=fcwBackupTag(abCfg.last2File||'')===''}if(!idbDB)return;try{abDir2=(await idbGet('backupDir2'))||null}catch(e){abDir2=null}}
async function ab2Perm(ask){if(!abDir2)return 'off';let p='prompt';try{p=await abDir2.queryPermission({mode:'readwrite'});if(p!=='granted'&&ask)p=await abDir2.requestPermission({mode:'readwrite'})}catch(e){if(e&&e.name==='NotFoundError')return 'missing';p='prompt'}return p==='granted'?'on':'paused'}
async function autoBackupInit(){await autoBackupInitV143();if(abDir2&&abSupported()){ab2State=await ab2Perm(false);abRenderBar();if(current==='settings')settings()}await fcStep('fcdInit');if(current==='settings')settings()}
/* write one backup file into a folder, read it back, and only then delete older ones: those of this computer beyond abCfg.keep, except the last one of each of the 7 latest days (v1.98) */
async function abWriteTo(dir,name,made,old){await fcwPut(dir,name,made);abCfg.checkedAt=new Date().toISOString();
 const names=[];for await(const [n,h] of dir.entries())if(h.kind==='file')names.push(n);for(const n of fcwPrune(names,(await fcwMe()).tag,abCfg.keep,old,7))try{await dir.removeEntry(n)}catch(e){}}
async function ab2Backup(manual,name0,made0){if(!abDir2)return null;let st=await ab2Perm(manual);if(st!=='on'){ab2State=st;return false}
 const name=name0||abFileName(new Date(),(await fcwMe()).tag),made=made0||await fcBackupMake({extra:{automatic:true},indent:1});
 try{await abWriteTo(abDir2,name,made,abCfg.oldNames2);abCfg.last2At=new Date().toISOString();abCfg.last2File=name;abCfg.last2Error=null;ab2State='on';ab2Hidden=false;return true}
 catch(e){abCfg.last2Error=(e&&e.message)||String(e);ab2State=e&&(e.name==='NotFoundError'||e.name==='NotReadableError'||e.name==='InvalidStateError')?'missing':e&&e.name==='NotAllowedError'?'paused':'missing';return false}}
async function abBackupNowV144(manual){const ok=await abBackupNowV143(manual),made=abMade;abMade=null;if(!abDir2||!abDir)return ok;const before=ab2State,ok2=await ab2Backup(manual,ok?abCfg.lastFile:null,ok?made:null);await abSaveCfg();abRenderBar();
 if(manual&&ok2===false)tToast(ab2State==='paused'?'Second backup folder: permission needed':'Second backup folder not available — the backup was written to the first folder only');
 else if(!manual&&ok2===false&&before==='on'&&ab2State==='missing')tToast('Second backup folder not available (drive unplugged?). Backups continue in the first folder.');
 if(current==='settings')settings();return ok}
/* Automatic backup: the workspace to one or two folders (v1.43, v1.44), then the attached files (v1.52), then the
   backup status (v1.57). */
async function abBackupNow(manual){if(abRunning&&manual)tToast('A backup is being written already.');
 return fcWatch((async()=>{const ok=await abBackupNowV144(manual);await fcStep('t152BackupAttachments',ok);await fcStep('fcAfterBackup',ok);return ok})(),window.FCW_LIMIT||300000,()=>fcToast('The backup in your backup folder is not finished yet. '+FC_SLOW,{kind:'warn',timeout:60000}))}
async function ab2Choose(){if(!abSupported()){appAlert('This browser cannot write to folders. Use Chrome or Edge on a computer.');return}if(!abDir){appAlert('Choose the first backup folder first.');return}
 let d;try{d=await window.showDirectoryPicker({id:'fieldclass-backups-2',mode:'readwrite',startIn:'desktop'})}catch(e){if(e&&e.name!=='AbortError')fcErr('FieldClass could not use that folder. Choose a folder you can save files in, such as Documents, and try again.',e);return}
 try{if(await abDir.isSameEntry(d)){appAlert('That is the first backup folder. Choose a folder on a different drive, a USB stick or a cloud-synced folder.');return}
  const inside=await abDir.resolve(d),around=await d.resolve(abDir);if(inside||around){appAlert('That folder is inside (or contains) the first backup folder, so both copies would be on the same drive. Choose a folder on a different drive, a USB stick or a cloud-synced folder.');return}}catch(e){}
 abDir2=d;abCfg.oldNames2=false;try{await idbPut('backupDir2',d)}catch(e){}ab2State='on';ab2Hidden=false;await abBackupNow(true)}
async function ab2Allow(){if(!abDir2)return;ab2State=await ab2Perm(true);abRenderBar();if(ab2State==='on')await abBackupNow(true);else{if(ab2State==='missing')appAlert('The second backup folder cannot be found. Plug in the drive, or choose another folder in Settings & Backup.');if(current==='settings')settings()}}
async function ab2Remove(){if(!await appConfirm('Stop writing backups to the second folder? Files already there stay.',{title:'Second backup folder',ok:'Remove second folder'}))return;
 abDir2=null;ab2State='off';abCfg.last2Error=null;try{await idbDel('backupDir2')}catch(e){}await abSaveCfg();abRenderBar();settings()}
async function abResume(){if(abCfg.inFolder&&FCD.dir){FCD.st=await fcdPerm(true);if(FCD.st==='on')fcwStart()}await abResumeV143();if(abDir2&&ab2State!=='on'){ab2State=await ab2Perm(true);if(ab2State==='on'&&abState==='on')await abBackupNow(false);abRenderBar();if(current==='settings')settings()}}
async function abStop(){const had=!!abDir;await abStopV143();if(had&&!abDir&&abDir2){abDir2=null;ab2State='off';try{await idbDel('backupDir2')}catch(e){}abRenderBar();settings()}}
async function abChooseFolder(){const was=abDir;await abChooseFolderV143();if(abDir!==was){abCfg.inFolder=false;abCfg.oldNames=false;await abSaveCfg()}if(abDir&&abDir2){try{if(await abDir.isSameEntry(abDir2)){abDir2=null;ab2State='off';try{await idbDel('backupDir2')}catch(e){}appAlert('The first folder is now the same as the second one, so the second folder was removed.');settings()}}catch(e){}}}
function abRenderBarV144(){abRenderBarV143();const bar=document.getElementById('bkBar');if(!bar||bar.innerHTML||!abDir2||abState!=='on'||ab2Hidden)return;let h='';
 if(ab2State==='paused')h=`⏸ The second backup folder needs permission again. Backups continue in the first folder. <button class="small" data-onclick="ab2Allow()">Allow second folder</button> <button class="secondary small" data-onclick="ab2Hidden=true;abRenderBar()">Hide</button>`;
 else if(ab2State==='missing')h=`💾 Second backup folder not available (drive unplugged?). Backups continue in the first folder. <button class="small" data-onclick="ab2Allow()">Try again</button> <button class="secondary small" data-onclick="ab2Hidden=true;abRenderBar()">Hide</button>`;
 bar.className=h?'bkbar':'';bar.innerHTML=h}
function settingsBase(){settingsBaseV143();if(!abSupported())return;const t=[...document.querySelectorAll('#content h3.paneltitle')].find(x=>x.textContent==='Automatic backups to a folder');const card=t&&t.closest('.card');if(!card)return;
 const st={on:'✅ On',paused:'⏸ Permission needed',missing:'⚠ Not available (drive unplugged or folder moved)',off:'Off'}[ab2State]||ab2State;
 card.insertAdjacentHTML('beforeend',`<div id="ab2Box" style="border-top:1px solid var(--line);margin-top:12px;padding-top:12px"><h4 style="margin:0 0 4px;font-size:14px">Second backup folder (optional)</h4>
 <p class="muted" style="font-size:13px;margin:0 0 8px">Writes the same backup to a second folder as well, so a copy survives if one disk fails or is lost. Choose a folder on a <b>different drive</b>, a <b>USB stick</b> or a <b>cloud-synced folder</b> (for example from Google Drive for desktop or OneDrive). The browser does not show which drive a folder is on, so please check this yourself.</p>
 ${abDir2?`<div class="listrow">Status <b>${st}</b></div><div class="listrow">Folder <b>${esc(abDir2.name)}</b></div><div class="listrow">Last backup there <b>${abCfg.last2At?esc(new Date(abCfg.last2At).toLocaleString()):'—'}</b></div>${abCfg.last2Error&&ab2State!=='on'?`<div class="notice" style="margin-top:8px;background:var(--warn-soft);border-color:var(--warn-line);color:var(--warn-text)">Last problem: ${esc(abCfg.last2Error)}</div>`:''}
 <div class="toolbar">${ab2State!=='on'?'<button data-onclick="ab2Allow()">'+(ab2State==='missing'?'Try again':'Allow access')+'</button>':''}<button class="secondary" data-onclick="ab2Choose()">Change second folder</button><button class="secondary" data-onclick="ab2Remove()">Remove</button></div>`
 :`<div class="toolbar"><button class="secondary" data-onclick="ab2Choose()" ${abDir?'':'disabled title="Choose the first backup folder first"'}>Choose second folder…</button></div>`}
 <p class="muted" style="font-size:12px;margin:0">Both folders keep the same number of recent files. To restore, use “Restore from a backup file” and pick a backup file from either folder.</p></div>`)}
