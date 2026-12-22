
let FS=null;
function fsHL(){const h=state.screenHL&&typeof state.screenHL==='object'?state.screenHL:{};return state.screenHL={inc:String(h.inc||'').slice(0,2000),exc:String(h.exc||'').slice(0,2000)}}

/* highlight on the raw text, escaping each piece, so terms can never touch the HTML */
function fsMark(text){text=String(text||'');const h=fsHL(),inc=fsTerms(h.inc),exc=fsTerms(h.exc);if(!text||(!inc.length&&!exc.length))return esc(text);
 const all=[...inc.map(t=>[t,'inc']),...exc.map(t=>[t,'exc'])].sort((a,b)=>b[0].length-a[0].length),re=new RegExp('('+all.map(([t])=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','giu'),kind=new Map(all.map(([t,k])=>[t.toLowerCase(),k]));
 let out='',last=0;text.replace(re,(m,_g,off)=>{out+=esc(text.slice(last,off));const k=kind.get(m.toLowerCase())||[...kind].find(([t])=>t===m.toLowerCase())?.[1]||'inc';out+=`<mark class="fs-${k}">${esc(m)}</mark>`;last=off+m.length;return m});return out+esc(text.slice(last))}
function fsMine(stage){const c=scCfg(),m=new Map();if(c.on){state.screening.forEach(s=>{if(s.stage===stage&&s.reviewer===c.me)m.set(String(s.litId),s)});return m}
 state.screening.forEach(s=>{if(s.stage===stage)m.set(String(s.litId),s)});return m}
function fsEligible(stage){if(stage==='Title/Abstract')return state.literature.slice();const ta=litLatestDecisions('Title/Abstract');return state.literature.filter(l=>{const d=ta.get(String(l.id));return d&&(d.decision==='Include'||d.decision==='Maybe')})}
function fsCounts(stage){const el=fsEligible(stage),mine=fsMine(stage);let todo=0;el.forEach(l=>{const d=mine.get(String(l.id));if(!d||d.decision==='Awaiting')todo++});return {n:el.length,todo}}
function fastScreen(stage){if(!state.literature.length){appAlert('Add or import references first (Literature Library → Import CSV / RIS / BibTeX).');return}
 const c=scCfg(),ta=fsCounts('Title/Abstract'),ft=fsCounts('Full text');stage=stage||(ta.todo||!ft.n?'Title/Abstract':'Full text');
 openForm({title:'⚡ Fast screening',submitLabel:'Start screening',values:{stage,which:'todo',inc:fsHL().inc,exc:fsHL().exc},fields:[
  {key:'stage',label:'Stage',type:'select',options:[['Title/Abstract',`Title/abstract — ${ta.todo} of ${ta.n} still to screen`],['Full text',`Full text — ${ft.todo} of ${ft.n} still to screen${ft.n?'':' (none passed title/abstract yet)'}`]],full:true},
  {key:'which',label:'Records',type:'select',options:[['todo','Only records I have not screened at this stage'],['all','All records at this stage (to review or change decisions)']],full:true},
  {key:'inc',label:'Highlight in green (words suggesting inclusion)',full:true,placeholder:'e.g. oviposition, egg, substrate, Zygoptera',help:'Comma-separated. A word also matches longer forms: “larva” marks “larvae”.'},
  {key:'exc',label:'Highlight in red (words suggesting exclusion)',full:true,placeholder:'e.g. review, mosquito, Anisoptera'}],
  validate:v=>{const k=fsCounts(v.stage);return !k.n?(v.stage==='Full text'?'No record has passed title/abstract screening yet (Include or Maybe).':'There are no references to screen.'):v.which==='todo'&&!k.todo?`Every record at this stage already has ${c.on?scName(c.me)+'’s':'a'} decision. Choose “All records” to review them.`:''},
  onSave:v=>{state.screenHL={inc:v.inc||'',exc:v.exc||''};save();setTimeout(()=>fsStart(v.stage,v.which),30)}})}
function fsStart(stage,which){const mine=fsMine(stage),ids=fsEligible(stage).filter(l=>{if(which==='all')return true;const d=mine.get(String(l.id));return !d||d.decision==='Awaiting'}).map(l=>String(l.id));
 if(!ids.length){appAlert('Nothing to screen.');return}
 FS={stage,ids,i:0,undo:[],tally:{Include:0,Exclude:0,Maybe:0},back:document.activeElement,askReason:false};
 const o=document.createElement('div');o.id='fsOverlay';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','fsTitle');document.body.appendChild(o);
 document.addEventListener('keydown',fsKey,true);document.documentElement.style.overflow='hidden';fsRender()}
function fsLit(){return FS&&state.literature.find(l=>String(l.id)===FS.ids[FS.i])}
function fsRender(){const o=document.getElementById('fsOverlay');if(!o||!FS)return;const c=scCfg();
 if(FS.i>=FS.ids.length){const t=FS.tally,k=fsCounts(FS.stage);o.innerHTML=`<div class="fs-box fs-done"><h2 id="fsTitle">✓ ${esc(FS.stage)} screening — done for now</h2><p>This session: <b>${t.Include}</b> included · <b>${t.Exclude}</b> excluded · <b>${t.Maybe}</b> maybe. ${k.todo?`${k.todo} record${k.todo>1?'s':''} at this stage still ${k.todo>1?'have':'has'} no decision (skipped).`:'Every record at this stage has a decision.'}</p>${c.on?`<p class="muted">Next: export ${esc(scName(c.me))}’s decisions for the other reviewer (Two-reviewer screening panel), or import theirs to see the agreement.</p>`:''}<div class="fs-actions"><button onclick="fsUndo()" ${FS.undo.length?'':'disabled'}>← Back to the last record</button><button class="secondary" onclick="fsClose()">Close</button></div></div>`;o.querySelector('button:not([disabled])')?.focus();fsLive('Finished.');return}
 const l=fsLit();if(!l){FS.ids.splice(FS.i,1);fsRender();return}
 const mine=fsMine(FS.stage).get(String(l.id)),pct=Math.round(100*FS.i/FS.ids.length),doi=String(l.doi||'').trim(),href=/^10\.\d{4,9}\//.test(doi)?'https://doi.org/'+encodeURI(doi):/^https?:\/\//i.test(doi)?doi:'';
 const ft=FS.stage==='Full text',reasons=[...new Set([...state.screening.filter(s=>s.stage==='Full text'&&s.decision==='Exclude'&&s.reason).map(s=>String(s.reason)),...FS_FT_REASONS])].slice(0,9);
 o.innerHTML=`<div class="fs-box">
 <div class="fs-top"><span><b>${esc(FS.stage)}</b> · record ${FS.i+1} of ${FS.ids.length}${c.on?` · screening as <b>${esc(scName(c.me))}</b> (the other reviewer’s decisions are hidden)`:''}</span><button class="secondary small" onclick="fsClose()" aria-label="Close fast screening">✕ Close</button></div>
 <div class="fs-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${FS.ids.length}" aria-valuenow="${FS.i}" aria-label="Progress"><i style="width:${pct}%"></i></div>
 <div class="fs-rec">
  <h2 id="fsTitle">${fsMark(l.title||'(no title)')}</h2>
  <p class="fs-meta">${esc(l.author||'Unknown authors')}${l.year?` · ${esc(l.year)}`:''}${l.journal?` · <i>${esc(l.journal)}</i>`:''}${href?` · <a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(doi.length>60?doi.slice(0,60)+'…':doi)} ↗</a>`:''}</p>
  ${l.keywords?`<p class="fs-kw"><b>Keywords:</b> ${fsMark(l.keywords)}</p>`:''}
  <div class="fs-abs">${l.abstract?fsMark(l.abstract):'<span class="muted">No abstract for this record. Import references as RIS or BibTeX from Scopus, Web of Science or Zotero to get abstracts.</span>'}</div>
  ${mine&&mine.decision!=='Awaiting'?`<p class="fs-prev">Your current decision: <b>${esc(mine.decision)}</b>${mine.reason?` — ${esc(mine.reason)}`:''}. Choose again to change it.</p>`:''}
 </div>
 <div class="fs-foot">
 <div id="fsReason" class="fs-reason" ${FS.askReason?'':'hidden'}><p><b>Reason for exclusion</b> (PRISMA 2020 asks for one at full text) — press its number, or type another reason below:</p><div class="fs-chips">${reasons.map((r,i)=>`<button class="secondary small" onclick="fsDecide('Exclude',${esc(JSON.stringify(r))})">${i+1} · ${esc(r)}</button>`).join('')}</div><div style="display:flex;gap:8px;margin-top:8px"><input id="fsReasonTxt" placeholder="Other reason…" style="flex:1" aria-label="Other exclusion reason"><button class="small" onclick="fsReasonOther()">Exclude</button><button class="secondary small" onclick="fsReasonCancel()">Cancel</button></div></div>
 <div class="fs-note"><input id="fsNote" placeholder="${ft?'Note (optional)':'Reason or note (optional)'}" aria-label="Reason or note for this record" value="${esc(mine&&!FS.askReason?(mine.note||(ft?'':mine.reason)||''):'')}"></div>
 <div class="fs-actions" ${FS.askReason?'hidden':''}>
  <button class="fs-btn fs-in" onclick="fsDecide('Include')"><b>Include</b><small>I or 1</small></button>
  <button class="fs-btn fs-ex" onclick="fsDecide('Exclude')"><b>Exclude</b><small>E or 2</small></button>
  <button class="fs-btn fs-may" onclick="fsDecide('Maybe')"><b>Maybe</b><small>M or 3</small></button>
 </div>
 <div class="fs-sub"><button class="secondary small" onclick="fsUndo()" ${FS.undo.length?'':'disabled'}>← Undo / back <small>(B)</small></button><button class="secondary small" onclick="fsSkip()">Skip → <small>(S)</small></button><span class="muted">This session: ${FS.tally.Include} in · ${FS.tally.Exclude} out · ${FS.tally.Maybe} maybe · N = note · Esc = close</span></div></div>
 <div id="fsLive" class="sr-only" aria-live="polite"></div></div>`;
 if(FS.askReason)o.querySelector('#fsReason .fs-chips button')?.focus();else o.querySelector('.fs-in').focus()}
function fsLive(t){const e=document.getElementById('fsLive');if(e)e.textContent=t}
function fsKey(e){const o=document.getElementById('fsOverlay');if(!o||!FS)return;if(e.ctrlKey||e.metaKey||e.altKey)return;
 const typing=/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(typing){e.target.blur();if(FS.askReason)fsReasonCancel();return}if(FS.askReason){fsReasonCancel();return}fsClose();return}
 if(typing){if(e.key==='Enter'&&e.target.id==='fsReasonTxt'){e.preventDefault();fsReasonOther()}else if(e.key==='Enter'&&e.target.id==='fsNote'){e.preventDefault();e.target.blur()}return}
 if(e.key==='Tab'){const f=[...o.querySelectorAll('button:not([disabled]),a[href],input')].filter(x=>x.offsetParent!==null);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}return}
 if(FS.i>=FS.ids.length){if(/^[bB]$|^ArrowLeft$|^Backspace$/.test(e.key)){e.preventDefault();fsUndo()}return}
 const k=e.key.toLowerCase();let hit=true;
 if(FS.askReason){const n=+e.key;const chips=o.querySelectorAll('#fsReason .fs-chips button');if(n>=1&&n<=chips.length)chips[n-1].click();else hit=false}
 else if(k==='i'||k==='1')fsDecide('Include');else if(k==='e'||k==='2')fsDecide('Exclude');else if(k==='m'||k==='3')fsDecide('Maybe');
 else if(k==='s'||e.key==='ArrowRight')fsSkip();else if(k==='b'||e.key==='ArrowLeft'||e.key==='Backspace')fsUndo();else if(k==='n'){document.getElementById('fsNote')?.focus()}else hit=false;
 if(hit){e.preventDefault();e.stopPropagation()}}
function fsReasonOther(){const v=(document.getElementById('fsReasonTxt')?.value||'').trim();if(!v){document.getElementById('fsReasonTxt')?.focus();return}fsDecide('Exclude',v)}
function fsReasonCancel(){FS.askReason=false;fsRender()}
function fsDecide(dec,reason){if(!FS)return;const l=fsLit();if(!l)return;const ft=FS.stage==='Full text',noteEl=document.getElementById('fsNote'),note=(noteEl?noteEl.value:'').trim();
 if(dec==='Exclude'&&ft&&reason===undefined){FS.askReason=true;FS.pendingNote=note;fsRender();return}
 const c=scCfg(),stage=FS.stage,k=String(l.id);let rec=null;
 if(c.on)rec=state.screening.find(s=>String(s.litId)===k&&s.stage===stage&&s.reviewer===c.me);
 else{const m=state.screening.filter(s=>String(s.litId)===k&&s.stage===stage&&!s.reviewer);rec=m[m.length-1]||null}
 const keepNote=FS.askReason?(FS.pendingNote||''):note,val={litId:l.id,referenceTitle:l.title,stage,decision:dec,reason:ft?(dec==='Exclude'?String(reason||''):''):(dec==='Exclude'?keepNote:''),note:ft||dec!=='Exclude'?keepNote:'',screenedAt:new Date().toISOString()};
 if(c.on)val.reviewer=c.me;
 if(rec){FS.undo.push({id:rec.id,prev:JSON.parse(JSON.stringify(rec)),i:FS.i,dec});Object.assign(rec,val)}
 else{const id=Date.now()*1000+Math.floor(Math.random()*1000);state.screening.push({id,...val});FS.undo.push({id,prev:null,i:FS.i,dec})}
 FS.tally[dec]++;FS.askReason=false;FS.pendingNote='';save();FS.i++;fsRender();fsLive(`${dec}. ${FS.i<FS.ids.length?`Record ${FS.i+1} of ${FS.ids.length}.`:''}`)}
function fsSkip(){if(!FS)return;FS.askReason=false;FS.i++;fsRender()}
function fsUndo(){if(!FS)return;const u=FS.undo.pop();if(!u){if(FS.i>0){FS.i--;fsRender()}return}
 const ix=state.screening.findIndex(s=>s.id===u.id);if(u.prev===null){if(ix>=0)state.screening.splice(ix,1)}else if(ix>=0){const r=state.screening[ix];Object.keys(r).forEach(k=>{if(!(k in u.prev))delete r[k]});Object.assign(r,u.prev)}
 if(FS.tally[u.dec])FS.tally[u.dec]--;FS.i=u.i;FS.askReason=false;save();fsRender();fsLive('Last decision undone.')}
function fsClose(){document.removeEventListener('keydown',fsKey,true);document.getElementById('fsOverlay')?.remove();document.documentElement.style.overflow='';const back=FS&&FS.back;FS=null;research();setTimeout(()=>{goSection('rhScreen');const b=document.querySelector('#rhScreen button');(b||back)?.focus?.()},60)}

function addExtraction(id){const r=id?state.extractions.find(x=>x.id===id):null;openForm({title:r?'Edit extraction record':'Add data extraction record',values:r||{},fields:[
 {key:'study',label:'Study / reference',required:true,full:true,type:'datalist',options:state.literature.map(x=>`${x.author||'Unknown'} (${x.year||'n.d.'}) ${x.title}`.slice(0,160))},
 {key:'species',label:'Species / study system',placeholder:'e.g. Ceriagrion cerinorubellum'},{key:'design',label:'Study design',type:'datalist',options:['Observational field study','Experiment (field)','Experiment (laboratory)','Survey / inventory','Mark–recapture','Review']},
 {key:'habitat',label:'Habitat / context',full:true},{key:'methods',label:'Methods',type:'textarea',full:true,rows:3},{key:'findings',label:'Main findings',type:'textarea',full:true,rows:3},{key:'limitations',label:'Evidence limitations / notes',type:'textarea',full:true,rows:2}],
 onSave:v=>{if(r)Object.assign(r,v);else state.extractions.push({id:Date.now(),...v});save();research()}})}
function addManuscript(id){const r=id?state.manuscripts.find(x=>String(x.id)===String(id)):null;openForm({title:r?'Edit manuscript':'Add manuscript',values:r||{status:'Drafting'},fields:[
 {key:'title',label:'Manuscript title',required:true,full:true},{key:'journal',label:'Target journal',type:'datalist',options:[...new Set(state.manuscripts.map(x=>x.journal).concat(state.literature.map(x=>x.journal)).filter(Boolean))]},
 {key:'status',label:'Status',type:'select',options:RH_MS_STATUS},{key:'deadline',label:'Target deadline',type:'date'},{key:'notes',label:'Notes',type:'textarea',full:true,rows:3}],
 onSave:v=>{if(r)Object.assign(r,v,{updated:Date.now()});else state.manuscripts.push({id:Date.now(),...v,updated:Date.now()});save();if(current==='project')projectPage();else research()}})}
function addProject(id){const r=id?state.projects.find(x=>String(x.id)===String(id)):null;openForm({title:r?'Edit project':'New research project',values:r?{...r,desc:r.description}:{type:'Field study',status:'Planning'},fields:[
 {key:'title',label:'Project title',required:true,full:true},{key:'desc',label:'Short description',type:'textarea',full:true,rows:2},
 {key:'type',label:'Project type',type:'datalist',options:['Field study','Review','Experiment','Survey / inventory','Teaching project','Other']},{key:'status',label:'Status',type:'select',options:['Planning','In progress','Data analysis','Writing','Completed','Paused']},
 {key:'aim',label:'Aim or question',type:'textarea',full:true,rows:2},{key:'hypotheses',label:'Hypotheses or predictions (optional)',type:'textarea',full:true,rows:2},{key:'design',label:'Study design (optional)',full:true,placeholder:'e.g. 12 ponds, 6 shaded and 6 open, counted weekly'},
 {key:'unit',label:'Experimental unit (optional)',placeholder:'e.g. pond',help:'What was treated or sampled independently.'},{key:'registration',label:'Registered protocol (optional)',placeholder:'e.g. https://osf.io/… or PROSPERO CRD…'},
 {key:'review',label:'This project uses the systematic review and meta-analysis kept in this workspace',type:'checkbox',full:true}],
 validate:v=>!r&&state.projects.some(p=>p.title.toLowerCase()===v.title.toLowerCase())?'A project with this title already exists.':'',
 onSave:v=>{const rec={title:v.title,description:v.desc,type:v.type||'Project',status:v.status,aim:v.aim,hypotheses:v.hypotheses,design:v.design,unit:v.unit,registration:v.registration,review:!!v.review};if(r){const old=r.title;Object.assign(r,rec);if(old!==rec.title)state.literature.forEach(x=>{if(x.project===old)x.project=rec.title})}else state.projects.push({id:Date.now(),...rec});save();research()}})}

/* ---------- Data Laboratory ---------- */
function dlCur(){return state.datasets.find(x=>x.id===currentDataset)}

function newDataset(){openForm({title:'New dataset',fields:[{key:'name',label:'Dataset name',required:true,full:true,placeholder:'e.g. Damselfly transect counts 2026'},{key:'cols',label:'Variable names (optional)',full:true,placeholder:'Record_ID, Site, Date, Species, Count',help:'Separate with commas. Leave blank for three starter columns.'},{key:'description',label:'Description',type:'textarea',full:true,rows:2}],
 validate:v=>{const c=v.cols?v.cols.split(',').map(x=>x.trim()).filter(Boolean):[];return new Set(c).size!==c.length?'Variable names must be unique.':''},
 onSave:v=>{const cols=v.cols?v.cols.split(',').map(x=>x.trim()).filter(Boolean):['Record_ID','Variable_1','Variable_2'];const d={id:Date.now(),name:v.name,description:v.description,columns:cols,rows:[cols.map(()=>'')],schema:{}};ensureSchema(d);d.schema[cols[0]].required=true;state.datasets.push(d);save();currentDataset=d.id;datasetEditor()}})}
function renameDataset(){datasetMetadata()}
function renameVariable(i){const d=dlCur();if(!d)return;ensureSchema(d);const old=d.columns[i];openForm({title:'Rename variable',values:{name:old},fields:[{key:'name',label:'New name',required:true,full:true}],validate:v=>dlNameCheck(d,v.name,old),
 onSave:v=>{const n=v.name.trim();if(n===old)return;d.columns[i]=n;d.schema[n]=d.schema[old]||{type:'text',required:false,choices:[],min:null,max:null};delete d.schema[old];(state.dataValidationRules||[]).forEach(r=>{if(r.datasetId===d.id&&r.column===old)r.column=n});save();datasetEditor()}})}

/* ---------- Data Quality: validation rules ---------- */
function v10ValidationUI(){const d=v09Dataset();if(!d){appAlert('Select a dataset first.');return}openForm({title:`Add validation rule — ${d.name}`,values:{type:'required',col:'0'},fields:[
 {key:'col',label:'Variable',type:'select',required:true,full:true,options:d.columns.map((c,i)=>[String(i),c])},
 {key:'type',label:'Rule',type:'select',full:true,options:[['required','Required — no empty cells'],['numeric','Numeric — values must be numbers'],['date','Date — values must be valid dates'],['categorical','Categorical — only listed values allowed'],['range','Range — numbers between a minimum and maximum']]},
 {key:'allowed',label:'Allowed values',full:true,placeholder:'e.g. Male, Female, Unknown',help:'Separate with commas',showIf:v=>v.type==='categorical'},
 {key:'min',label:'Minimum',type:'number',step:'any',showIf:v=>v.type==='range'},{key:'max',label:'Maximum',type:'number',step:'any',showIf:v=>v.type==='range'}],
 validate:v=>v.type==='categorical'&&!v.allowed.split(',').map(x=>x.trim()).filter(Boolean).length?'List at least one allowed value.':v.type==='range'&&(v.min===''||v.max===''||v.min>v.max)?'Enter a minimum and a maximum (minimum ≤ maximum).':'',
 onSave:v=>{const idx=+v.col,rule={datasetId:d.id,columnIndex:idx,column:d.columns[idx],type:v.type,created:new Date().toISOString()};if(v.type==='categorical')rule.allowed=v.allowed.split(',').map(x=>x.trim()).filter(Boolean);if(v.type==='range'){rule.min=v.min;rule.max=v.max}state.dataValidationRules=state.dataValidationRules||[];state.dataValidationRules.push(rule);save();v10RunValidation(d)}})}

/* ---------- Meta-analysis moderators ---------- */
function metaAddModCol(){openForm({title:'Add moderator',intro:'A moderator is a study-level variable (e.g. habitat, latitude, year, study design) used for subgroup analysis and meta-regression.',fields:[{key:'name',label:'Moderator name',required:true,full:true,type:'datalist',options:['Habitat','Latitude','Year','Study design','Region','Life stage','Sex']}],
 validate:v=>metaModColumns().includes(v.name)||v.name==='Moderator'?'That moderator already exists.':'',onSave:v=>{state.metaStudies.forEach(r=>{r.mods=r.mods||{};r.mods[v.name]=r.mods[v.name]??''});save();metaRefreshPanels()}})}
function metaRenameModCol(c){openForm({title:'Rename moderator',values:{name:c},fields:[{key:'name',label:'New name',required:true,full:true}],validate:v=>v.name!==c&&metaModColumns().includes(v.name)?'That name is in use.':'',
 onSave:v=>{const n=v.name;if(n===c)return;state.metaStudies.forEach(r=>{if(r.mods&&c in r.mods){r.mods[n]=r.mods[c];delete r.mods[c]}});const cfg=metaRegCfg();if(cfg.types[c]){cfg.types[n]=cfg.types[c];delete cfg.types[c]}if(cfg.refs[c]){cfg.refs[n]=cfg.refs[c];delete cfg.refs[c]}cfg.selected=cfg.selected.map(x=>x===c?n:x);save();metaRefreshPanels()}})}
