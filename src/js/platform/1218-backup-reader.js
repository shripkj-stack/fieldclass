/* ===================== v1.98 — every backup file is written and opened here =====================
   The pure part is in engine/1217-backup-reader.js. */
/* the text of a backup, with a check value over the workspace, so that a change by a failing disk is noticed when it is opened */
async function fcBackupText(extra,indent,files,st=state){const compact=fcBackupCheckText(st),body=JSON.stringify({app:'FieldClass',version:APP_VERSION,exported:new Date().toISOString(),...extra,check:'@@CHECK@@',state:st,...(files&&Object.keys(files).length?{files}:{})},null,indent),h=await rvSha256(compact);return body.replace('"@@CHECK@@"',()=>h?JSON.stringify('sha256:'+h):'null')}
const FCB_MAX=500*1024*1024;/* a browser cannot hold a longer text */
const FCB_SAY={empty:'This file is empty. The copying was probably interrupted.',blank:'This file has the size of a backup, but holds no data. This happens when a drive is unplugged, or the computer loses power, while a file is being written.',
 other:'This file is not a FieldClass backup.',nothing:'This backup is damaged at its beginning, and nothing in it can be read.',sealed:'This backup is protected with a password and is not complete. A protected file can only be opened as a whole.'};
const FCB_ELSE='\n\nYour workspace was not changed. Choose an earlier backup file, for example from the folder “Backups”, or from Settings & Backup > Safety copies.';
/* opens a file: unlocks it, reads what can be read. Returns {data, broken, changed, newer} or null when the user was told why not, or cancelled */
async function fcBackupOpen(f,input,title='Restore backup',mem=null){const no=m=>{appAlert(m+FCB_ELSE,title);return null};let text;
 try{if(f.size>FCB_MAX)return no(`This file is too large for the browser (${fmtBytes(f.size)}; the limit is ${fmtBytes(FCB_MAX)}).`);text=await f.text()}catch(e){fcErr('The file could not be read.',e);return null}finally{if(input)input.value=''}
 let R=fcBackupRead(text),sealed=false;if(R.data&&!R.broken&&R.data.encrypted){if(!fcIsSealed(R.data))return no('This protected backup is damaged.');const o=R.data;sealed=true;R=null;
  for(let tries=0;tries<10&&!R;tries++){/* mem: the password of the file before, while several files are opened together */const pw=tries===0&&mem&&mem.pw||await fcAskPassword(o,f.name,tries>0);if(pw===null)return null;try{/* a space at the end comes along easily when a password is copied */R=fcBackupRead(await fcOpenSealed(o,pw).catch(e=>e.wrongPassword&&pw!==pw.trim()?fcOpenSealed(o,pw.trim()):Promise.reject(e)));if(mem)mem.pw=pw;tToast('Backup unlocked.')}catch(e){if(!e.wrongPassword)return no(e.message)}}if(!R)return null}
 if(R.error)return no(FCB_SAY[R.error]||FCB_SAY.other);const d=R.data;if(d.fieldclassAttachments)return {...R,sealed};
 const st=d.state||d;if(!st||typeof st!=='object'||!Array.isArray(st.datasets))return no(FCB_SAY.other);
 const m=/^sha256:([0-9a-f]{64})$/.exec(d.check||''),h=m&&!R.broken?await rvSha256(fcBackupCheckText(st)):'';
 return {...R,sealed,changed:!!(m&&h&&h!==m[1]),newer:fcVersionAfter(d.version||st.appVersion,APP_VERSION)?String(d.version||st.appVersion):''}}
/* what is wrong with the file, in plain words (HTML) */
function fcBackupNotes(O){const N=[],b=O.broken;if(O.newer)N.push(`<b>Made with a newer version (${esc(O.newer)}).</b> You use ${esc(APP_VERSION)}, which may not show everything in it. Update FieldClass first, if you can.`);
 if(O.changed)N.push('<b>The contents do not match the check value of this file.</b> They were changed after FieldClass saved it, by hand or by an error of the disk, so a number in it may be wrong. Use another backup if you have one.');
 if(b){const L=b.piece.map(p=>p.kept!==undefined?`${esc(p.label)}: “${esc(p.name)}” holds only its first ${fcPl(p.kept,p.unit)}`:p.name?`${esc(p.label)}: “${esc(p.name)}” is left out`:p.out?`${esc(p.label)}: one record is left out`:`${esc(p.label)}: cannot be read completely`);if(b.missing.length)L.push(`Not in the file (some may have been empty): ${b.missing.slice(0,6).map(esc).join(', ')}${b.missing.length>6?` and ${b.missing.length-6} more kinds`:''}`);if(b.files||b.cut)L.push('Attached files may be missing');
  N.push(`<b>${b.cut?`This file is not complete. It ends too early`:`This file is damaged`}.</b> FieldClass read everything that could be read; it is shown above.${L.length?`<ul class="fcblist">${L.map(x=>`<li>${x}</li>`).join('')}</ul>`:' '}Use a complete backup if you have one. Otherwise choose Merge, which keeps your current work.`)}
 return N.map(x=>`<div class="notice warn fcbnote">${x}</div>`).join('')}
/* the attached files of a backup; files that are here already are not changed */
async function fcBackupFiles(files){const r=await t152FilesImport(files);if(r.n||r.bad)setTimeout(()=>{appNotice(`Restored ${fcPl(r.n,'attached file')}.${r.bad?` ${fcPl(r.bad,'attached file')} in the backup ${r.bad===1?'is':'are'} damaged and ${r.bad===1?'was':'were'} left out.`:''}`)},400);return r}
