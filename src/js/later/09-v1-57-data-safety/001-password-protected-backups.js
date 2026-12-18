/* ===================== v1.57 data safety: password-protected backups ===================== */
/* Backup files can be encrypted with a password: AES-256-GCM, key from PBKDF2-SHA-256 (600 000 iterations, random salt).
   The key is kept in this browser as a non-extractable CryptoKey (IndexedDB), so automatic backups are protected without
   asking for the password each time; restoring a protected file anywhere needs the password. The file stays JSON:
   {app, encrypted:"AES-256-GCM", format:1, kdf:{name, iterations, salt}, iv, gzip, data, ...}. */
const FC_KDF_ITER=600000,FC_ENC_NAME='AES-256-GCM',FC_PROT_KEY='backupProtection';
let FC_PROT=null;/* {on:true, salt, iter, key:CryptoKey, hint, since} once loaded */
function fcB64(u8){let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)}
function fcUnB64(b){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
async function fcGzip(u8,on){if(!on||typeof CompressionStream!=='function')return u8;return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer())}
async function fcGunzip(u8){return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
async function fcDeriveKey(password,salt,iter,extractable=false){const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(password.normalize('NFC')),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:iter},base,{name:'AES-GCM',length:256},extractable,['encrypt','decrypt'])}
async function fcProtLoad(){if(FC_PROT)return FC_PROT;try{const p=idbDB&&await idbGet(FC_PROT_KEY);FC_PROT=p&&p.on&&p.key?p:{on:false}}catch(e){FC_PROT={on:false}}return FC_PROT}
function fcProtOn(){return !!(FC_PROT&&FC_PROT.on&&FC_PROT.key)}
/* encrypt a backup text with the stored key (or a given one) */
async function fcEncryptText(text,P){P=P||FC_PROT;const gz=typeof CompressionStream==='function',iv=crypto.getRandomValues(new Uint8Array(12)),plain=await fcGzip(new TextEncoder().encode(text),gz);
 const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},P.key,plain));let meta={};try{const m=JSON.parse(text);meta={version:m.version,exported:m.exported,automatic:!!m.automatic,attachments:!!m.fieldclassAttachments}}catch(e){}
 return JSON.stringify({app:'FieldClass',encrypted:FC_ENC_NAME,format:1,...meta,note:'This FieldClass backup is protected with a password. Open FieldClass, go to Settings & Backup → Restore backup, choose this file and enter the password.',hint:P.hint||undefined,kdf:{name:'PBKDF2-SHA-256',iterations:P.iter,salt:fcB64(P.salt)},iv:fcB64(iv),gzip:gz,data:fcB64(ct)})}
/* every backup file FieldClass writes goes through here */
async function fcSeal(text){await fcProtLoad();if(!fcProtOn())return text;return fcEncryptText(text)}
function fcIsSealed(o){return !!(o&&o.app==='FieldClass'&&o.encrypted&&o.data&&o.iv&&o.kdf)}
async function fcOpenSealed(o,password){if(o.encrypted!==FC_ENC_NAME||o.format!==1)throw new Error('This protected backup was made by a newer version of FieldClass. Update FieldClass and try again.');
 const iter=+o.kdf.iterations;if(!(iter>=10000&&iter<=10000000))throw new Error('The file is damaged (unexpected key settings).');
 const key=await fcDeriveKey(password,fcUnB64(o.kdf.salt),iter);let plain;
 try{plain=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:fcUnB64(o.iv)},key,fcUnB64(o.data)))}catch(e){const err=new Error('Wrong password, or the file has been changed or damaged.');err.wrongPassword=true;throw err}
 if(o.gzip)plain=await fcGunzip(plain);return new TextDecoder().decode(plain)}
/* restore: unlock protected files first, then hand the plain backup to the normal restore (preview, replace or merge, attachments) */
function fcAskPassword(o,name,again){return new Promise(res=>{let done=false;t152Modal({title:'Protected backup',width:520,ok:'Unlock',html:`<p style="margin-top:0">${esc(name)} is protected with a password${o.exported?` (saved ${esc(new Date(o.exported).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}))}${o.version?', FieldClass '+esc(o.version):''})`:''}.</p>${again?'<div class="notice" style="margin:0 0 10px;background:#fff0f0;border-color:#f3c4c4;color:#9b2c2c">Wrong password, or the file has been changed or damaged. Try again.</div>':''}
 <label class="field">Password<input type="password" id="fcPw" autocomplete="current-password"></label>${o.hint?`<p class="muted" style="font-size:12.5px;margin:6px 0 0">Hint: ${esc(o.hint)}</p>`:''}`,
 onOpen:r=>{const i=r.querySelector('#fcPw');setTimeout(()=>i.focus(),30);i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();r.closest('#tModal')?.querySelector('[data-ok]')?.click()}})},
 onOk:r=>{const v=r.querySelector('#fcPw').value;if(!v)return 'Enter the password.';done=true;res(v)}});const m=document.getElementById('tModal');if(m)new MutationObserver((_,obs)=>{if(!document.body.contains(m)){obs.disconnect();if(!done)res(null)}}).observe(document.body,{childList:true})})}
/* Restore (a step of fcRestoreFile): a password-protected backup asks for the password and returns the unlocked
   file; any other file is returned as it is; null means cancelled. */
async function fcUnsealForRestore(f,input){let o=null;
 if(f.size<600*1024*1024){try{const t=await f.text();if(t.trimStart().startsWith('{')&&t.includes('"encrypted"')){const p=JSON.parse(t);if(fcIsSealed(p))o=p}}catch(e){}}
 if(!o)return f;if(input)input.value='';
 for(let tries=0;tries<10;tries++){const pw=await fcAskPassword(o,f.name,tries>0);if(pw===null)return null;try{const text=await fcOpenSealed(o,pw);tToast('Backup unlocked.');return new File([text],f.name,{type:'application/json'})}catch(e){if(!e.wrongPassword){appAlert(e.message,'Protected backup');return null}}}
 return null}
/* manual download goes through the same seal */
async function v10ExportBackup(){setTimeout(abMarkManual,0);let files={};try{files=await t152FilesExport()}catch(e){console.warn(e)}const payload={app:'FieldClass',version:APP_VERSION,exported:new Date().toISOString(),state};if(Object.keys(files).length)payload.files=files;
 const text=await fcSeal(JSON.stringify(payload,null,2));download(text,'fieldclass_backup_v'+APP_VERSION+'_'+tToday()+(fcProtOn()?'_protected':'')+'.json','application/json');if(fcProtOn())tToast('Backup downloaded, protected with your password.')}
/* setting the password, changing it, turning protection off */
function fcPwStrength(p){let s=0;if(p.length>=8)s++;if(p.length>=12)s++;if(p.length>=16)s++;if(/[a-z]/.test(p)&&/[A-Z]/.test(p))s++;if(/\d/.test(p))s++;if(/[^\w\s]/.test(p)||/\s/.test(p.trim()))s++;return p.length<8?0:Math.min(4,Math.max(1,s-1))}
async function fcProtSetup(change){await fcProtLoad();t152Modal({title:change?'Change the backup password':'Protect backups with a password',width:600,ok:change?'Change password':'Protect backups',html:`<p style="margin-top:0">${change?'New backups will use the new password. <b>Backups made before keep the old password</b> — keep it (or make a fresh backup now) until you no longer need them.':'Backup files you download and automatic backups in your backup folders will be <b>encrypted</b> (AES-256). Anyone who finds a backup file — on a USB stick, a shared drive or a cloud folder — cannot read it without the password.'}</p>
 <label class="field">Password (at least 8 characters)<input type="password" id="fcP1" autocomplete="new-password"></label><div class="fcpwbar" aria-hidden="true"><i id="fcPwBar"></i></div><p class="muted" id="fcPwTxt" style="font-size:12px;margin:2px 0 8px">A few unrelated words make a strong password that is easy to remember.</p>
 <label class="field">Repeat the password<input type="password" id="fcP2" autocomplete="new-password"></label>
 <label class="field">Hint (optional — stored unencrypted in every backup file, so it must not give the password away)<input id="fcPh" maxlength="80" value="${esc(FC_PROT&&FC_PROT.hint||'')}"></label>
 <div class="notice" style="margin:8px 0 0;background:#fff7e6;border-color:#f3d9a4;color:#7a5200"><b>If the password is forgotten, protected backups cannot be opened by anyone</b> — not by FieldClass, not by the developer. Write it down and keep it somewhere safe.</div>
 <label class="pfcheck" style="margin-top:10px"><input type="checkbox" id="fcPok"> I have written the password down somewhere safe</label>`,
 onOpen:r=>{const p1=r.querySelector('#fcP1'),bar=r.querySelector('#fcPwBar'),tx=r.querySelector('#fcPwTxt');setTimeout(()=>p1.focus(),30);p1.addEventListener('input',()=>{const s=fcPwStrength(p1.value);bar.style.width=(s*25)+'%';bar.style.background=['#b42318','#d97706','#ca8a04','#16a34a','#15803d'][s];tx.textContent=p1.value.length<8?'At least 8 characters.':['','Weak — add length or another word.','Fair.','Good.','Strong.'][s]})},
 onOk:async r=>{const p1=r.querySelector('#fcP1').value,p2=r.querySelector('#fcP2').value,hint=r.querySelector('#fcPh').value.trim();if(p1.length<8)return 'The password needs at least 8 characters.';if(p1!==p2)return 'The two passwords are not the same.';if(hint&&p1.toLowerCase().includes(hint.toLowerCase())||hint&&hint.toLowerCase().includes(p1.toLowerCase()))return 'The hint gives the password away. Choose another hint.';if(!r.querySelector('#fcPok').checked)return 'Tick the box once the password is written down.';
  const salt=crypto.getRandomValues(new Uint8Array(16)),key=await fcDeriveKey(p1,salt,FC_KDF_ITER);FC_PROT={on:true,salt,iter:FC_KDF_ITER,key,hint:hint||'',since:new Date().toISOString()};
  try{await idbPut(FC_PROT_KEY,FC_PROT)}catch(e){FC_PROT={on:false};return 'This browser could not store the key. Backups stay unprotected.'}
  tCloseModal();backupDirty=true;abCfg.filesSig=null;abSaveCfg();settings();appNotice(change?'Backup password changed. Make a fresh backup now so that a copy exists with the new password.':'Backups are now protected with your password. Make a backup now: earlier backup files are not protected.');return false}})}
async function fcProtOff(){if(!await appConfirm('Stop protecting backups with a password? New backups will be ordinary readable files. Protected backups made earlier still need the password.',{title:'Backup protection',ok:'Turn off protection'}))return;FC_PROT={on:false};try{await idbDel(FC_PROT_KEY)}catch(e){}backupDirty=true;abCfg.filesSig=null;abSaveCfg();settings();tToast('Backup protection turned off.')}
async function fcProtTest(){const pw=await fcAskPassword({hint:FC_PROT&&FC_PROT.hint},'Your backups',false);if(pw===null)return;try{const k=await fcDeriveKey(pw,FC_PROT.salt,FC_PROT.iter),iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},FC_PROT.key,new Uint8Array([1,2,3]));await crypto.subtle.decrypt({name:'AES-GCM',iv},k,ct);appNotice('That is the right password.')}catch(e){appAlert('That is not the password your backups use. If it is lost, choose Change password and make a fresh backup now.','Password check')}}
