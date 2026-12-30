/* ===================== v1.89 — the copy of the work in the FieldClass folder =====================
   The work itself stays in the browser. A copy of it goes to FieldClass/Workspace a few seconds after a change; another computer can open
   that copy through the ordinary restore (preview, safety copy, Undo). Nothing is taken over without a click, and no computer ever writes
   or deletes a file of another one.
   FCW.st: 'ok' | 'wait' (changes not copied yet) | 'busy' | 'err' */
const FCW={me:null,st:'wait',busy:false,again:false,t:null,ms:0,err:'',at:0,since:0,limit:0};
/* v2.0: a drive may stop answering, and the browser then waits without an end. Nothing is broken off (an older copy could then replace a newer one), but the user is told.
   The time allowed: one minute, and one second for each megabyte */
const FC_SLOW='The drive may be slow, or it no longer answers. Your work is safe in this browser. If nothing changes, close FieldClass, check the drive, and open FieldClass again.';
function fcWatch(p,ms,say){const t=setTimeout(say,ms);return p.finally(()=>clearTimeout(t))}
function fcwStuck(){return FCW.busy&&FCW.since>0&&Date.now()-FCW.since>FCW.limit}
function fcwTime(text){FCW.limit+=text.length/1000;return text}
/* the mark and the name of this computer (this browser); kept outside the workspace, so a restore does not carry it to another one */
async function fcwMe(){if(FCW.me)return FCW.me;let m=null;try{m=await idbGet('fcDevice')}catch(e){}if(!m||!m.tag){const os=/Windows/.test(navigator.userAgent)?'Windows':/Mac/.test(navigator.userAgent)?'Mac':/CrOS/.test(navigator.userAgent)?'Chromebook':/Linux/.test(navigator.userAgent)?'Linux':'';m={tag:fcwTag(crypto.getRandomValues(new Uint8Array(5))),name:`${os?os+' ':''}computer`};try{await idbPut('fcDevice',m)}catch(e){}}return FCW.me=FCW.me||m}
/* write a file and read it back: the same text, readable as a backup, and with protection on it opens with the key */
async function fcwPut(dir,name,payload){const text=await fcSeal(payload),bad=()=>{throw new Error(`The file “${name}” could not be read back correctly. Check the drive, or choose another folder.`)};await fcdWrite(dir,name,text);
 const back=new TextDecoder().decode(await fcdRead(dir,name)||new Uint8Array());if(back!==text)bad();if(text!==payload){try{const o=JSON.parse(back);let p=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:fcUnB64(o.iv)},FC_PROT.key,fcUnB64(o.data)));if(o.gzip)p=await fcGunzip(p);if(new TextDecoder().decode(p)!==payload)bad()}catch(e){bad()}}}
function fcwOn(){return !!FCD.dir&&!abCfg.wsOff}
/* a step of save() */
function fcwChanged(){if(!fcwOn())return;if(!FCW.busy&&FCW.st==='ok'){FCW.st='wait';fcwChip()}else if(FCW.busy)FCW.again=true;fcwPlan()}
function fcwPlan(){if(FCW.t||FCD.st!=='on')return;FCW.t=setTimeout(()=>{FCW.t=null;fcwWrite()},Math.max(window.FCW_WAIT||12000,FCW.ms*20))}
/* the work without the time of saving: the same text means that nothing changed */
async function fcwSig(){const {_savedAt,appVersion,...s}=state;return rvSha256(JSON.stringify(s))}
async function fcwWrite(){if(!fcwOn()||FCD.st!=='on'||!storageReady||window.__fcErasing)return false;if(FCW.busy){FCW.again=true;return false}const me=await fcwMe();if(FCW.busy){FCW.again=true;return false}FCW.busy=true;FCW.again=false;FCW.since=Date.now();FCW.limit=window.FCW_LIMIT||60000;const t0=performance.now();let ok=false;
 try{const n=fcUserItems(),sig=me.tag+(fcProtOn()?'p':'')+await fcwSig(),name=fcwFile('work',me.name,me.tag),d=await fcdDir(FCW_DIR),had=(await fcdNames(d)).includes(name);
  if(had&&sig===abCfg.wsSig){FCW.st='ok';FCW.err='';ok=true}
  /* an empty workspace makes no copy */
  else if(!had&&!n){FCW.st='ok';FCW.err='';abCfg.wsAt=null;ok=true}
  else{FCW.st='busy';fcwChip();
   if(had&&fcwShrinks(+abCfg.wsItems||0,n)){const old=await fcdRead(d,name),N=await fcdNames(d);let b=ioStamp(),k=fcwFile('work',me.name,me.tag,b);for(let i=2;N.includes(k);i++)k=fcwFile('work',me.name,me.tag,`${b} ${i}`);await fcdWrite(d,k,old)}
   await fcwPut(d,name,fcwTime(await fcBackupText({workCopy:true,computer:me})));
   const refs=[...t152FileRefs()].sort(),fs=me.tag+(fcProtOn()?'p':'')+refs.join(','),fn=fcwFile('files',me.name,me.tag);if(refs.length&&(fs!==abCfg.wsFiles||!(await fcdNames(d)).includes(fn))){await fcwPut(d,fn,fcwTime(JSON.stringify({app:'FieldClass',version:APP_VERSION,exported:new Date().toISOString(),fieldclassAttachments:true,files:await t152FilesExport()})));abCfg.wsFiles=fs}
   abCfg.wsSig=sig;abCfg.wsItems=n;abCfg.wsAt=new Date().toISOString();await abSaveCfg();FCW.st='ok';FCW.err='';ok=true}}
 catch(e){FCW.st='err';FCW.err=e&&e.message||String(e);if(e&&/^(NotFoundError|InvalidStateError|NotReadableError)$/.test(e.name))FCD.st='missing';else if(e&&e.name==='NotAllowedError')FCD.st='ask';console.warn('copy of the work',e)}
 finally{FCW.busy=false;FCW.ms=performance.now()-t0;fcwChip();fcwCardLine();if(FCW.again&&ok){FCW.st='wait';fcwChip();fcwPlan()}}return ok}
/* the folder is ready (again) */
function fcwStart(){if(!fcwOn()||FCD.st!=='on')return;fcwChip();setTimeout(async()=>{await fcwWrite();await fcwLook(false)},400)}
/* a drive that was unplugged comes back by itself; a failed copy is tried again */
setInterval(async()=>{if(!fcwOn())return;if(FCW.busy){if(fcwStuck())fcwChip();return}if(FCD.st==='missing'){FCD.st=await fcdPerm(false);if(FCD.st==='on')fcwStart()}else if(FCD.st==='on'&&FCW.st==='err')await fcwWrite()},20000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&fcwOn()&&FCW.st==='wait'&&FCD.st==='on'){clearTimeout(FCW.t);FCW.t=null;fcwWrite()}});

/* ---------- the sign in the top bar ---------- */
function fcwClock(t){return t?new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):''}
function fcwState(){if(FCD.st==='missing')return ['red','Folder not found','The FieldClass folder cannot be opened. Is the drive connected? Your work is safe in this browser.'];if(FCD.st==='ask')return ['amber','Allow folder','The browser needs your permission for the FieldClass folder again. Until then no copy is written.'];if(fcwStuck())return ['red','Drive is slow','The copy is not finished yet. '+FC_SLOW];if(FCW.st==='err')return ['red','Not copied','The copy could not be written: '+FCW.err];if(FCW.st==='busy')return ['amber','Copying…','A copy of your work is being written to the FieldClass folder. Do not unplug the drive now.'];if(FCW.st==='wait')return ['amber','Not copied yet','The latest changes are copied to the FieldClass folder in a few seconds.'];return ['green',abCfg.wsAt?'Copied '+(Date.now()-Date.parse(abCfg.wsAt)<864e5?fcwClock(abCfg.wsAt):fcAgo(abCfg.wsAt)):'Folder ready','A copy of all your work is in the FieldClass folder.']}
function fcwChip(){let b=document.getElementById('fcwBtn');if(!fcwOn()||FCD.st==='no'||FCD.st==='off'){if(b)b.remove();return}if(!b){const c=document.getElementById('clockBtn');if(!c)return;b=document.createElement('button');b.id='fcwBtn';b.type='button';b.className='fcbkstat';b.onclick=fcwMenu;c.before(b)}const [lv,s,l]=fcwState();b.dataset.lv=lv;b.innerHTML=`<span class="fcbkdot" aria-hidden="true"></span><span class="fcbktxt">📁 ${esc(s)}</span>`;b.title=l;b.setAttribute('aria-label',`FieldClass folder: ${s}. ${l}`)}
async function fcwMenu(){if(FCD.st!=='on'){if(!await fcdReady())return;fcwChip()}const [,s,l]=fcwState();const a=await appDialog({title:'Copy of your work',html:`<b>📁 ${esc(s)}</b>\n${esc(l)}\n\n<b>Before you unplug a USB drive:</b> click “Copy now” and wait for the message. Then eject the drive in ${/Windows/.test(navigator.userAgent)?'Windows':'your system'}.`,buttons:[{label:'Close',value:0,cancel:true},{label:'Open work from the folder…',value:2},{label:'Copy now',value:1,primary:true}]});if(a===1)await FCX.fcwNow();if(a===2)await fcwList()}
FCX.fcwNow=async()=>{if(!await fcdReady())return;clearTimeout(FCW.t);FCW.t=null;const slow=()=>{fcwChip();appAlert('The copy is not finished yet. '+FC_SLOW,'Copy of your work')};while(FCW.busy){if(fcwStuck()){slow();return}await new Promise(r=>setTimeout(r,60))}let told=false;const iv=setInterval(()=>{if(fcwStuck()&&!told){told=true;slow()}},1000);let ok;try{ok=await fcwWrite()}finally{clearInterval(iv)}if(ok)fcToast(abCfg.wsAt?'✓ All your work is copied to the folder and was read back. You can eject the drive now.':'There is no work to copy yet.',{kind:'ok',timeout:10000});else appAlert(`The copy could not be written. Your work is safe in this browser.\n\n${FCW.err}`,'Copy of your work')};
FCX.fcwList=()=>fcwList();

/* ---------- work of another computer ---------- */
async function fcwOthers(){const me=await fcwMe(),L=[];let d;try{d=await fcdDir(FCW_DIR)}catch(e){return []}for await(const [n,h] of d.entries()){const p=h.kind==='file'&&fcwParse(n);if(p&&p.kind==='work'){const f=await h.getFile();L.push({...p,own:p.tag===me.tag,f,at:f.lastModified,files:null})}}return L.sort((a,b)=>b.at-a.at)}
async function fcwPeek(x){try{const R=fcBackupRead(await x.f.text()),o=R.data;if(!R.broken&&fcIsSealed(o))return {sealed:true};if(!o||!o.state||!Array.isArray(o.state.datasets))return {bad:true};return {state:o.state,at:o.exported,part:!!R.broken}}catch(e){return {bad:true}}}
function fcwSeen(x){abCfg.wsSeen={...(abCfg.wsSeen||{}),[x.tag]:Math.max(x.at,(abCfg.wsSeen||{})[x.tag]||0)};return abSaveCfg()}
/* newer work of another computer? asked: the user has just chosen the folder */
async function fcwLook(asked){try{const L=(await fcwOthers()).filter(x=>!x.own&&!x.old&&x.at>((abCfg.wsSeen||{})[x.tag]||0));for(const x of L){const p=await fcwPeek(x);if(p.bad)continue;if(p.state&&!p.part){if(p.state.reviews||state.reviews)rvwOpen(p.state,rvwCur(state),rvwTitle());if(!stCompare(p.state).some(r=>r.add||r.diff)){await fcwSeen(x);continue}}
  if(asked||!fcHasUserItems())await fcwList();else fcToast(`Newer work from “${x.name}” is in your folder (${fcwWhen(x.at)}).`,{kind:'info',icon:'📁',timeout:60000,actions:[{label:'Look at it',onClick:()=>fcwOpen(x)},{label:'Not now',onClick:()=>fcwSeen(x)}]});return true}}catch(e){console.warn('work in the folder',e)}return false}
function fcwWhen(t){return new Date(t).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
async function fcwList(){if(!await fcdReady())return;const L=await fcwOthers();if(!L.length){appAlert('There is no copy of your work in this folder yet. A copy is written a few seconds after you change something.','Work in the folder');return}
 const R=await Promise.all(L.map(async x=>{const p=await fcwPeek(x);return p.sealed?'🔒 protected with a password':p.bad?'cannot be read':`${fcPl((p.state.projects||[]).length,'project')}, ${fcPl(p.state.datasets.length,'dataset')}, ${fcPl((p.state.literature||[]).length,'reference')}${p.part?' (not complete)':''}`}));
 const w=t152Modal({title:'Work in the FieldClass folder',width:700,ok:'Close',html:`<p class="fcdp">Each computer keeps its own copy here. When you open one, you first see what is in it and what would change. A safety copy of the work on this computer is always kept.</p><div class="tablewrap"><table><thead><tr><th>Computer</th><th>Saved</th><th>Contents</th><th></th></tr></thead><tbody>${L.map((x,i)=>`<tr><td><b>${esc(x.name)}</b>${x.own?' (this computer)':''}${x.old?'<div class="muted">earlier copy, kept because much was removed afterwards</div>':''}</td><td>${esc(fcwWhen(x.at))}</td><td>${esc(R[i])}</td><td>${/cannot/.test(R[i])?'':`<button type="button" class="small${x.own?' secondary':''}" data-fcw="${i}" aria-label="Open the work of ${esc(x.name)}, ${esc(fcwWhen(x.at))}">Open…</button>`}</td></tr>`).join('')}</tbody></table></div>`,onOk:()=>true});
 w.querySelectorAll('[data-fcw]').forEach(b=>{b.onclick=()=>{tCloseModal();fcwOpen(L[+b.dataset.fcw])}})}
async function fcwOpen(x){if(!await fcRestoreFile(x.f,null))return false;await fcwSeen(x);
 /* its attached files come along; files that are here already are not changed */
 try{const d=await fcdDir(FCW_DIR);for await(const [n,h] of d.entries()){const p=h.kind==='file'&&fcwParse(n);if(p&&p.kind==='files'&&p.tag===x.tag)await fcRestoreFile(await h.getFile(),null)}}catch(e){fcErr('The attached files could not be read from the folder.',e)}return true}
/* on a new computer: from Home */
FCX.fcwOpenFolder=async()=>{if(await fcdPick()&&!(await fcwOthers()).some(x=>!x.own))appAlert('No copy of your work was found in this folder. Choose the folder “FieldClass” on your drive. If you used a version before 1.89, look for a backup: Settings & Backup > Restore from a backup file, in the folder “Backups”.','Work in the folder')};

/* ---------- Settings ---------- */
function fcwCardHTML(){if(!FCD.dir)return '';return `<div class="fcwcard"><label class="pfcheck"><input type="checkbox" data-fcwopt ${abCfg.wsOff?'':'checked'}> Keep a copy of all my work in the folder “${FCW_DIR}”</label><div id="fcwLine"></div>${abCfg.wsOff?'':`<div class="fcwname"><label class="field">Name of this computer<input id="fcwName" maxlength="40" value="${esc(FCW.me?FCW.me.name:'')}"></label>${fcxBtn('fcwRename','Save name')}</div><div class="toolbar">${fcxBtn('fcwNow','Copy now')}${fcxBtn('fcwList','Open work from the folder…')}</div>`}</div>`}
function fcwCardLine(){const l=document.getElementById('fcwLine');if(l)l.innerHTML=abCfg.wsOff?'':`<div class="listrow">Copy of your work <b>${esc(fcwState()[1])}</b></div>`}
async function fcwCardReady(){const c=document.querySelector('#fcdCard .fcwcard');if(!c)return;fcwCardLine();const i=c.querySelector('#fcwName');if(i&&!i.value)i.value=(await fcwMe()).name;c.querySelector('[data-fcwopt]').onchange=async e=>{abCfg.wsOff=!e.target.checked;await abSaveCfg();if(fcwOn()){FCW.st='wait';fcwStart()}else fcwChip();settings()}}
/* a new name: the new file is written first, then the files of this computer under the old name are taken away */
FCX.fcwRename=async()=>{const v=fcdName((document.getElementById('fcwName')||{}).value||'',40,'').replace(/[()]/g,'').trim(),me=await fcwMe();if(!v){appAlert('Type a name, for example “Home” or “College”.');return}if(v===me.name){fcToast('The name is saved.',{kind:'ok'});return}if(!await fcdReady())return;while(FCW.busy)await new Promise(r=>setTimeout(r,60));const was=me.name;me.name=v;abCfg.wsSig=null;abCfg.wsFiles=null;const ok=await fcwWrite();if(!ok){me.name=was;appAlert('The name could not be changed, because the folder cannot be written now.');return}try{await idbPut('fcDevice',me);const d=await fcdDir(FCW_DIR),N=await fcdNames(d);if(N.includes(fcwFile('work',v,me.tag)))for(const k of ['work','files'])if(N.includes(fcwFile(k,was,me.tag))&&(k==='work'||N.includes(fcwFile(k,v,me.tag))))await d.removeEntry(fcwFile(k,was,me.tag))}catch(e){console.warn(e)}fcToast(`This computer is now called “${v}”.`,{kind:'ok'})};

/* ---------- check a backup file without changing anything ---------- */
async function fcwCheckFile(f,input){if(!f)return;const O=await fcBackupOpen(f,input,'Check a backup');if(!O)return;const o=O.data;
 if(o.fieldclassAttachments){appAlert(`${O.broken?'This file is not complete.':'This file can be opened.'} It holds ${fcPl(Object.keys(o.files||{}).length,'attached file')}.`,'Check a backup');return}const s=o.state||o;
 const dmg=fcDamagedCount(s),less=dmg||O.broken||O.changed,rows=Object.keys(s).filter(k=>Array.isArray(s[k])&&!k.startsWith('_')&&s[k].length).map(k=>`<tr><td>${esc(stLabel(k))}</td><td class="fcwn">${s[k].length}</td></tr>`).join('');
 await appDialog({title:'Check a backup',wide:true,html:`<div class="fcwchk"><p><b>${less?'⚠ This backup can be restored, but not completely.':'✓ This backup can be restored.'}</b> ${esc(f.name)}${o.exported?`, saved ${esc(new Date(o.exported).toLocaleString('en-GB'))}`:''}</p>${dmg?`<p>${fcPl(dmg,'entry','entries')} in it cannot be used.</p>`:''}<div class="tablewrap"><table><thead><tr><th>Contents</th><th>Entries</th></tr></thead><tbody>${rows||'<tr><td colspan="2">It is empty.</td></tr>'}</tbody></table></div>${fcBackupNotes(O)}<p class="muted">Nothing in your workspace was changed.</p></div>`})}

/* ---------- closing the window while a calculation runs ---------- */
function fcLeaving(){return FC_NOW.size>0||(typeof OCR==='object'&&OCR&&OCR.busy===true)}
window.addEventListener('beforeunload',e=>{if(!window.__fcErasing&&fcLeaving()){e.preventDefault();e.returnValue=true}});
