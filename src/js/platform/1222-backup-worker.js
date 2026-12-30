/* ===================== v2.2 — backups are made in the background =====================
   A backup of a large workspace, or one with large attached files, stopped the page for seconds. The page now only takes a snapshot of the
   workspace, as it does for every save. The rest (the text of the file, the check value, the password protection, the conversion of attached
   files, and the check of the file that was read back) is done in a worker, which ends with the backup.
   The file has the same format as before. The page does the same work with the same code when a worker is not available, fails, or does not
   answer. FC_BKW_OFF = true turns the worker off; FC_BKW counts how the backups were made. */
let FC_BKW_OFF=false;const FC_BKW={worker:0,page:0,why:''};
/* everything that a backup needs from the page, taken in one moment (no await before it) */
function fcBackupSnap(){return fcWsJoin(fcWsParts(state))}
/* The work itself: runs in the worker, and on the page as the fallback. It uses only the functions in FC_BKW_FN.
   add: an attached file; make: the bytes of the finished file, and what is needed to check it; check: is this the file that was written? */
function fcbOps(){let files={};const enc=new TextEncoder(),keep=x=>{const {_savedAt,appVersion,...s}=x;return s};return {
 add(x){files[x.fid]={name:x.f.name,type:x.f.type,size:x.f.size,data:t152B64(x.f.data)};return true},
 async make(j){const F=files;files={};const {head,snap,indent}=j,more=Object.keys(F).length?{files:F}:{};let sig='',text;
  if(snap!=null){const st=JSON.parse(snap);if(j.sig){sig=j.sig+await rvSha256(JSON.stringify(keep(st)));if(sig===j.had)return {same:true,sig}}
   const h=await rvSha256(snap);text=JSON.stringify({...head,check:'@@CHECK@@',state:st,...more},null,indent).replace('"@@CHECK@@"',()=>h?JSON.stringify('sha256:'+h):'null')}
  else text=JSON.stringify({...head,...more},null,indent);
  let bytes=enc.encode(text),plain='';text='';
  if(j.lock){plain=await rvSha256(bytes);bytes=enc.encode(await fcEncryptText(bytes,j.lock,{version:head.version,exported:head.exported,automatic:!!head.automatic,attachments:!!head.fieldclassAttachments}))}
  const hash=await rvSha256(bytes);if(!hash||(j.lock&&!plain))throw new Error('no check value');return {bytes,hash,plain,sig}},
 /* the same bytes; and with protection on, the file opens with the key and holds the same backup */
 async check(j){if(await rvSha256(j.bytes)!==j.hash)return false;if(!j.lock)return true;
  try{const o=JSON.parse(new TextDecoder().decode(j.bytes));let p=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:fcUnB64(o.iv)},j.lock.key,fcUnB64(o.data)));if(o.gzip)p=await fcGunzip(p);return await rvSha256(p)===j.plain}catch(e){return false}}}}
const FC_BKW_FN=()=>[fcbOps,rvSha256,fcGzip,fcGunzip,fcEncryptText,fcB64,fcUnB64,t152B64];
const FC_BKW_BOOT=`
;var OPS=fcbOps();self.onmessage=async function(e){var d=e.data;try{var r=await OPS[d.op](d.x);postMessage({n:d.n,r:r},r&&r.bytes?[r.bytes.buffer]:[])}catch(err){postMessage({n:d.n,error:String(err&&err.message||err),big:!!err&&err.name==='RangeError'})}};postMessage({ready:true});`;
/* a worker for one backup: ask(op, x, transfer, bytes) and end(). An answer may take one minute, and one second for each megabyte */
function fcbWorker(){return new Promise((res,rej)=>{const src=FC_BKW_FN().map(String).join('\n')+`\nconst FC_ENC_NAME=${JSON.stringify(FC_ENC_NAME)};let FC_PROT=null;`+FC_BKW_BOOT,url=URL.createObjectURL(new Blob([src],{type:'text/javascript'})),k=new Worker(url),wait=new Map();let n=0,on=false;
 const end=()=>{clearTimeout(t);k.terminate();URL.revokeObjectURL(url);wait.clear()},fail=m=>{const L=[...wait.values()],e=new Error(m);end();if(!on)rej(e);L.forEach(p=>p.no(e))},t=setTimeout(()=>fail('no answer at the start'),window.FC_BKW_LIMIT||15000);
 k.onerror=e=>{if(e.preventDefault)e.preventDefault();fail(e.message||'the worker failed')};k.onmessageerror=()=>fail('an answer could not be read');
 k.onmessage=e=>{const d=e.data||{};if(d.ready){on=true;clearTimeout(t);URL.revokeObjectURL(url);res({end,ask:(op,x,move=[],size=0)=>new Promise((ok,no)=>{const i=++n,late=setTimeout(()=>fail('no answer'),(window.FC_BKW_LIMIT||60000)+size/1000);wait.set(i,{ok:v=>{clearTimeout(late);ok(v)},no:v=>{clearTimeout(late);no(v)}});try{k.postMessage({n:i,op,x},move)}catch(err){wait.delete(i);clearTimeout(late);no(err)}})});return}
  const p=wait.get(d.n);if(!p)return;wait.delete(d.n);if(d.error!==undefined)p.no(d.big?fcbTooBig():new Error(d.error));else p.ok(d.r)}})}
/* a browser cannot hold a longer text; trying again on the page would only stop it */
function fcbTooBig(){return Object.assign(new Error('Your attached files together are too large for one file (at most about 380 MB). Use “Download backup” in Settings & Backup: it makes several files.'),{big:true})}
/* job(ask) in the worker; when that is not possible, the whole job once more on the page */
async function fcbRun(job){let W=null;if(!FC_BKW_OFF&&typeof Worker==='function')try{W=await fcbWorker();const r=await job(W.ask);FC_BKW.worker++;return r}catch(e){if(e&&e.big)throw e;FC_BKW.why=e&&e.message||String(e);console.warn('The backup is made on the page instead.',FC_BKW.why)}finally{if(W)W.end()}
 const O=fcbOps();FC_BKW.page++;return job(async(op,x)=>O[op](x))}
/* Make the file of a backup. o.extra: added at its beginning; o.files: the attached files to put in; o.only: attached files without the workspace;
   o.sig and o.had: the mark of the work, and the mark of the last copy (nothing is made when they are the same).
   Returns {bytes, hash, plain, lock, sig} for fcwPut and download, or {same:true, sig} */
async function fcBackupMake(o){const snap=o.only?null:fcBackupSnap(),head={app:'FieldClass',version:APP_VERSION,exported:new Date().toISOString(),...(o.extra||{})};await fcProtLoad();
 const lock=fcProtOn()?{key:FC_PROT.key,iter:FC_PROT.iter,salt:FC_PROT.salt,hint:FC_PROT.hint}:null,sig=o.sig?o.sig+(lock?'p':''):'';
 const R=await fcbRun(async ask=>{let size=snap?snap.length*2:0;for(const fid of o.files||[]){const f=await t152FileGet(fid);if(!f)continue;const data=f.data instanceof ArrayBuffer?f.data:new Uint8Array(f.data||0).slice().buffer,z=data.byteLength;size+=z*2;await ask('add',{fid,f:{name:f.name,type:f.type,size:f.size,data}},[data],z)}
  return ask('make',{head,snap,indent:o.indent,lock,sig,had:o.had},[],size)});R.lock=lock;return R}
/* does the file hold what fcBackupMake made? read() gives its bytes */
function fcBackupSame(read,M){return fcbRun(async ask=>{const b=await read();return !!b&&ask('check',{bytes:b,hash:M.hash,plain:M.plain,lock:M.lock},[b.buffer],b.length*2)})}
