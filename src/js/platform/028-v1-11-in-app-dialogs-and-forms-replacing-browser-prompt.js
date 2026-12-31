/* ===================== v1.11 — in-app dialogs and forms (replacing browser prompt/alert pop-ups) ===================== */
window.appMessages=[];let RC_PLAY=null;/* a recipe that is running (1207-recipes.js) takes the messages of the tools */
function appDialogClose(){const el=document.getElementById('appMsg');if(el){const f=el._restore;el.remove();if(f&&f.focus)try{f.focus()}catch(e){}}document.removeEventListener('keydown',appDialogKey,true)}
function appDialogKey(e){const el=document.getElementById('appMsg');if(!el)return;if(e.key==='Escape'){e.stopPropagation();const c=el.querySelector('[data-cancel]');(c||el.querySelector('[data-ok]'))?.click()}}
/* generic small dialog: body HTML + buttons [{label,value,primary,danger}] → Promise<value> */
function appDialog({title='Message',html='',buttons=[{label:'OK',value:true,primary:true}],wide=false}){return new Promise(res=>{appDialogClose();const wrap=document.createElement('div');wrap.id='appMsg';wrap.className='tmodal-back';wrap.style.zIndex='10050';wrap._restore=document.activeElement;
 wrap.innerHTML=`<div class="tmodal" role="alertdialog" aria-modal="true" aria-labelledby="appMsgTitle" style="max-width:${wide?'720px':'520px'}"><div class="tmodal-head"><h3 id="appMsgTitle">${esc(title)}</h3></div><div style="font-size:14px;line-height:1.5;white-space:pre-wrap;word-break:break-word">${html}</div><div class="toolbar" style="justify-content:flex-end;margin-top:16px">${buttons.map((b,i)=>`<button type="button" class="${b.primary?'':'secondary'}" ${b.danger?'style="background:var(--danger-strong);color:#fff;border-color:var(--danger-strong)"':''} data-i="${i}" ${b.primary?'data-ok':''} ${b.cancel?'data-cancel':''}>${esc(b.label)}</button>`).join('')}</div></div>`;
 wrap.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(b){appDialogClose();res(buttons[+b.dataset.i].value)}});document.body.appendChild(wrap);document.addEventListener('keydown',appDialogKey,true);(wrap.querySelector('[data-ok]')||wrap.querySelector('button'))?.focus()})}

/* ===== Messages (v1.60: one set for the whole app) =====
   appAlert(msg, title)        a message the user must read (a dialog with OK)
   appConfirm(msg, {ok, danger}) → Promise<true|false>
   appChoice(msg, buttons, title), appCopyBox(title, text), appDialog({title, html, buttons}) → Promise<value>
   fcToast(msg, {kind, actions, timeout}) a short note in the corner; kind = ok | info | warn | error | deleted
     appNotice(msg) = fcToast(msg, {kind:'ok'}); tToast(msg) = fcToast(msg, {kind:'info'}); trashToast(item) adds Undo
   fcErr(msg, error, title)     an error the user should know about, with the technical details folded away
   Forms and other dialogs: openForm(cfg) and t152Modal(cfg), both drawn by fcModalShell(). */
function fcToastBox(){let box=document.getElementById('appToasts');if(!box){box=document.createElement('div');box.id='appToasts';box.className='fctoasts';box.setAttribute('role','status');box.setAttribute('aria-live','polite');document.body.appendChild(box)}return box}
const FC_TOAST_ICON={ok:'✅',info:'ℹ',warn:'⚠',error:'⛔',deleted:'🗑'};
function fcToast(msg,o={}){const kind=o.kind||'info',text=String(msg);try{window.appMessages&&window.appMessages.push(text)}catch(e){}
 const el=document.createElement('div');el.className='fctoast';el.dataset.kind=kind;
 el.innerHTML=`<span class="fctoast-icon" aria-hidden="true">${o.icon||FC_TOAST_ICON[kind]||''}</span><span class="fctoast-msg">${esc(text)}</span>${(o.actions||[]).map((a,i)=>`<button type="button" class="${i?'fctoast-link':'fctoast-act'}" data-act="${i}">${esc(a.label)}</button>`).join('')}<button type="button" class="fctoast-x" aria-label="Dismiss">✕</button>`;
 const close=()=>el.remove();el.querySelector('.fctoast-x').onclick=close;(o.actions||[]).forEach((a,i)=>{el.querySelector(`[data-act="${i}"]`).onclick=()=>{close();a.onClick()}});
 fcToastBox().appendChild(el);setTimeout(close,o.timeout||Math.min(12000,3500+text.length*45));return el}
function appNotice(msg){if(RC_PLAY){window.appMessages.push(String(msg));return Promise.resolve(true)}fcToast(msg,{kind:'ok'});return Promise.resolve(true)}
function appAlert(msg,title){msg=String(msg);if(!title&&APP_NOTICE_RE.test(msg))return appNotice(msg);window.appMessages.push(msg);if(RC_PLAY){RC_PLAY.msgs.push(msg);return Promise.resolve(true)}return appDialog({title:title||'Please note',html:esc(msg)})}
function appChoice(msg,buttons,title='Please choose'){return appDialog({title,html:esc(msg),buttons})}
function appCopyBox(title,text,intro=''){return appDialog({title,wide:true,html:`${intro?`<p style="margin-top:0">${esc(intro)}</p>`:''}<textarea id="appCopyText" readonly style="width:100%;min-height:180px;font-size:13px">${esc(text)}</textarea><p class="muted" style="font-size:12px">The text is selected — press Ctrl+C (⌘C on Mac) to copy it.</p>`,buttons:[{label:'Close',value:true,primary:true}]}).then(()=>{})}
const _appCopyObs=new MutationObserver(()=>{const t=document.getElementById('appCopyText');if(t&&!t.dataset.sel){t.dataset.sel=1;t.focus();t.select()}});_appCopyObs.observe(document.documentElement,{childList:true,subtree:true});
/* password entry (used by Document Studio for protected PDFs) */
function appPassword(name,attempt){return new Promise(res=>{openForm({title:'Password required',intro:`<b>${esc(name)}</b> is password-protected.${attempt?' <span style="color:var(--danger-strong)">That password was not accepted — try again.</span>':''} The password is used only on this device and is not stored.`,fields:[{key:'pw',label:'Password',type:'password',required:true,full:true,autocomplete:'off'}],submitLabel:'Open',onSave:v=>{res(v.pw);return true},onCancel:()=>res(null)});setTimeout(()=>fcPwEye(document.querySelector('#tModal input[type=password]')),0)})}

function rhProjectOptions(){return state.projects.map(p=>p.title).filter(Boolean)}
function addLiterature(id){const r=id?state.literature.find(x=>x.id===id):null;openForm({title:r?'Edit literature record':'Add literature record',values:r||{type:'article'},fields:[
 {key:'title',label:'Title',required:true,full:true,placeholder:'Article, book or report title'},{key:'type',label:'Type',type:'select',options:REF_TYPES},{key:'author',label:'Author(s)',placeholder:'e.g. Jana, P.K.; Mallick, P.H.'},{key:'year',label:'Year',type:'number',min:1500,step:'1'},
 {key:'journal',label:'Journal, or title of the book',type:'datalist',options:[...new Set(state.literature.map(x=>x.journal).filter(Boolean))]},{key:'volume',label:'Volume'},{key:'issue',label:'Issue'},{key:'pages',label:'Pages',placeholder:'e.g. 101–109'},{key:'editor',label:'Editor(s) of the book',showIf:v=>v.type==='chapter'},{key:'publisher',label:'Publisher, or university',showIf:v=>v.type!=='article'},{key:'place',label:'Place of publication',showIf:v=>v.type!=='article'},{key:'source',label:'Found via (database / register)',type:'datalist',options:['Scopus','Web of Science','Google Scholar','PubMed','Zoological Record','CAB Abstracts','Citation search','Other'],help:'Used for the PRISMA flow diagram'},
 {key:'doi',label:'DOI or URL',full:true,placeholder:'10.xxxx/… or https://…'},{key:'abstract',label:'Abstract',type:'textarea',full:true,rows:4},{key:'keywords',label:'Keywords'},{key:'tags',label:'Tags',placeholder:'comma-separated'},
 {key:'project',label:'Project',type:'datalist',options:rhProjectOptions(),full:true}],
 validate:v=>v.year!==''&&(!Number.isInteger(v.year)||v.year>new Date().getFullYear()+1)?'Enter a valid year (or leave it blank).':'',
 onSave:v=>{v.year=v.year===''?'':String(v.year);v.pages=refPages(v.pages);if(r)Object.assign(r,v);else state.literature.push({id:Date.now(),...v,added:new Date().toISOString(),prov:{manual:true,at:new Date().toISOString(),by:fcStep('fcWho')||''}});save();research()}})}
function editLiterature(id){addLiterature(id)}
function addScreening(id,preset){if(!state.literature.length){appAlert('Add literature records first.');return}const r=id?state.screening.find(x=>x.id===id):null,dc=scCfg(),dual=dc.on||!!(r&&r.reviewer);openForm({title:r?'Edit screening decision':preset&&preset.reviewer==='consensus'?'Resolve a disagreement (consensus decision)':'Add screening decision',values:r?{...r,reviewer:r.reviewer||'final'}:{stage:'Title/Abstract',decision:'Maybe',reviewer:dc.on?dc.me:'final',...(preset||{})},fields:[
 {key:'litId',label:'Reference',type:'select',required:true,full:true,blank:'— choose a reference —',options:state.literature.map(x=>[x.id,`${x.author||'Unknown'} (${x.year||'n.d.'}) — ${x.title}`.slice(0,140)])},
 {key:'stage',label:'Stage',type:'select',options:RH_STAGES},{key:'decision',label:'Decision',type:'select',options:RH_DECISIONS},...(dual?[{key:'reviewer',label:'Decision by',type:'select',full:true,options:[['a',dc.a],['b',dc.b],['consensus','Consensus — final decision after discussion'],['final','Single reviewer (no second screening)']]}]:[]),
 {key:'reason',label:'Exclusion reason or rationale',full:true,type:'datalist',options:[...new Set(state.screening.map(x=>x.reason).filter(Boolean))],showIf:v=>true},{key:'note',label:'Reviewer note',type:'textarea',full:true,rows:2}],
 validate:v=>v.decision==='Exclude'&&v.stage==='Full text'&&!v.reason?'Give a reason for full-text exclusions (PRISMA 2020 requires it).':'',
 onSave:v=>{const lit=state.literature.find(x=>String(x.id)===String(v.litId));const rec={litId:lit.id,referenceTitle:lit.title,stage:v.stage,decision:v.decision,reason:v.reason,note:v.note};if(v.reviewer&&v.reviewer!=='final')rec.reviewer=v.reviewer;if(r){Object.assign(r,rec);if(!rec.reviewer)delete r.reviewer}else{if(rec.reviewer==='a'||rec.reviewer==='b'){const ex=state.screening.find(x=>String(x.litId)===String(lit.id)&&x.stage===v.stage&&x.reviewer===rec.reviewer);if(ex){Object.assign(ex,rec);save();research();return}}state.screening.push({id:Date.now(),...rec})}save();research()}})}

/* The frame of every form and custom dialog (openForm, t152Modal): title, close button, body, error line, buttons */
function fcModalShell(cfg,inner){tCloseModal();const wrap=document.createElement('div');wrap.id='tModal';wrap.className='tmodal-back';
 wrap.innerHTML=`<div class="tmodal" role="dialog" aria-modal="true" aria-labelledby="tModalTitle"${cfg.width?` style="max-width:${Number(cfg.width)||760}px"`:''}><div class="tmodal-head"><h3 id="tModalTitle">${esc(cfg.title)}</h3><button type="button" class="secondary small" data-x aria-label="Close">✕</button></div>${inner}</div>`;
 document.body.appendChild(wrap);wrap.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>tCloseModal());document.addEventListener('keydown',tModalKey);return wrap}
const FC_MODAL_ERR='<div id="tModalErr" class="notice hidden fcmodalerr" role="alert"></div>';

/* Errors: fcErr for errors the app expects (a file that cannot be read…); the safety net below for the rest */
function fcErr(msg,e,title){const d=e&&(e.message||String(e));try{window.appMessages&&window.appMessages.push(msg)}catch(_){}fcErrorLog(e||msg);return appDialog({title:title||'Something went wrong',html:`<p style="margin:0 0 10px">${esc(msg)}</p>${d?`<details class="fcerrdet"><summary>Details</summary><code>${esc(d)}</code></details>`:''}`})}
const FC_ERRORS=[];let fcErrorShownAt=0;
function fcErrorLog(err){let m=String(err&&err.message||err||'');if(m==='Script error.')m+=' (the browser did not share the details)';FC_ERRORS.push({at:new Date().toISOString(),page:typeof current==='undefined'?'':current,msg:m.slice(0,500),stack:String(err&&err.stack||'').slice(0,1500)});if(FC_ERRORS.length>20)FC_ERRORS.shift()}
function fcUncaught(err,file){if(file&&!/^(file|https?|blob):/.test(file))return;if(file&&file.split('#')[0]!==location.href.split('#')[0]&&!/^blob:/.test(file))return;
 const m=String(err&&err.message||err||'');if(!m||/ResizeObserver loop/.test(m))return;fcErrorLog(err);const now=Date.now();if(now-fcErrorShownAt<15000)return;fcErrorShownAt=now;
 try{fcToast('Something went wrong on this page. Your saved work is not affected — try again, or reload the page.',{kind:'error',timeout:12000,actions:[{label:'Details',onClick:fcErrorReport}]})}catch(_){}}
function fcErrorReport(){prOpen()}
window.addEventListener('error',e=>fcUncaught(e.error||e.message,e.filename));
window.addEventListener('unhandledrejection',e=>fcUncaught(e.reason,''));
