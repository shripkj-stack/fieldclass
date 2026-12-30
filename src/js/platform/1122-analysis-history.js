/* v1.64 — analysis records, dataset versions and the Analysis history page.
   The pure part (fingerprints, versions, records) is in engine/1121-analysis-records.js.
   - Every fcRun call is noted, so a record names the methods its analysis ran.
   - When a page reports a result (rxSet, the same moment its R script and methods text are made), the analysis is
     saved in state.analyses with the dataset and version it used.
   - A dataset is linked when a page took its data from it: through its own dataset setting (mixed models, test
     guide, group charts) or because a "Load from a Data Laboratory dataset" box filled the page's inputs. If those
     inputs were edited before the run, the record says so. */
let FC_RUN_TRACE=new Set(),FC_DS_LOADS=[],FC_RUN_LAST=0;
FC_RUN_OBSERVERS.push(id=>{FC_RUN_TRACE.add(id);FC_RUN_LAST=Date.now()});
/* A run the user starts (an rxHook-wrapped function) begins a new trace, unless methods ran a moment ago: then it is a
   step of the same analysis (a page that fits in one step and draws its result in the next) */
function fcTraceReset(){FC_RUN_TRACE=new Set()}
function fcTraceStart(){if(Date.now()-FC_RUN_LAST>1500)FC_RUN_TRACE=new Set()}
const FC_AN_META=new Set(['meta','metabias','metaloo','metareg','metasub','metaml','bmeta']);

/* ---------- which data an analysis used ---------- */
function fcAnField(k){return content.querySelector(`[data-bio="${CSS.escape(k)}"]`)||document.getElementById(k)}
function fcAnFieldValues(){const o={};content.querySelectorAll('textarea,input[type=text],input:not([type])').forEach(e=>{const k=e.dataset.bio||e.id;if(k)o[k]=e.value});return o}
/* fieldsOf: the boxes the loader fills, when it says so; otherwise the boxes whose text it changed */
function fcDsLoaderHook(fn,dsOf,fieldsOf,pickOf){const o=window[fn];if(typeof o!=='function'||o._ds)return;
 const w=function(...a){let ds='',pick=null;try{ds=dsOf(a);pick=pickOf&&pickOf(a,tById(state.datasets,ds).columns)}catch(e){}const before=fcAnFieldValues(),r=o.apply(this,a),after=fcAnFieldValues(),fields={};
  const named=fieldsOf?fieldsOf(a):null;
  if(named)for(const k of named){const e=fcAnField(k);if(e&&e.value!=='')fields[e.dataset.bio||e.id||k]=e.value}
  else for(const k in after)if(after[k]!==before[k]&&after[k]!=='')fields[k]=after[k];
  if(ds&&Object.keys(fields).length){FC_DS_LOADS.push({ds:String(ds),page:current,fields,at:Date.now(),...(pick?{pick}:{})});if(FC_DS_LOADS.length>40)FC_DS_LOADS.shift()}return r};
 w._ds=true;window[fn]=w}
fcDsLoaderHook('xaDsLoad',a=>{const s=document.getElementById('xads_'+a[0]);return s&&s.value},a=>[a[0]],a=>({fn:'xa',t:a[0]}));
fcDsLoaderHook('bioLoadInto',()=>{const s=document.getElementById('bioDs');return s&&s.value},null,(a,C)=>{const v=id=>(document.getElementById(id)||{}).value,c=id=>v(id)===''?'':C[+v(id)];return {fn:'bio',key:a[0],sp:c('bioSpCol'),cnt:c('bioCntCol'),filt:c('bioFiltCol'),val:v('bioFiltCol')===''?'':v('bioFiltVal').trim()}});
fcDsLoaderHook('msLoadDataset',()=>{const s=document.getElementById('msDs');return s&&s.value},null,(a,C)=>{const c=id=>{const v=document.getElementById(id).value;return v===''?'':C[+v]};return {fn:'ms',site:c('msSiteCol'),sp:c('msSpCol'),cnt:c('msCntCol'),grp:c('msGrpCol')}});
function fcAnCfgDs(kind){try{
 if(kind==='mixed'||kind==='mmdiag'||kind==='mmsel')return mmCfg().ds;
 if(kind==='testguide'){const c=tgCfg();return c.src==='dataset'?c.ds:''}
 if(kind==='gchart'){const c=gcCfg();return c.src==='dataset'?c.ds:''}}catch(e){}return ''}
function fcAnData(kind){
 if(FC_AN_META.has(kind)){const s=state.metaStudies||[];return s.length?{meta:true,hash:fcHash(JSON.stringify(s))}:null}
 const cd=fcAnCfgDs(kind);if(cd){const d=tById(state.datasets,cd);if(d)return {d,how:'used'}}
 for(let i=FC_DS_LOADS.length-1;i>=0;i--){const L=FC_DS_LOADS[i];if(L.page!==current)continue;const keys=Object.keys(L.fields),els=keys.map(fcAnField);
  if(els.some(e=>!e||e.offsetParent===null))continue;const d=tById(state.datasets,L.ds);if(!d)continue;
  return {d,how:keys.every((k,j)=>els[j].value===L.fields[k])?'loaded':'edited'}}
 return null}

/* ---------- saving a record when a page reports its result ---------- */
function fcAnRecord(kind,spec){try{const at=Date.now(),src=fcAnData(kind);let data=null;
 if(src&&src.d){const st=fcDsVersionStep(state.datasetVersions,src.d,at);state.datasetVersions=st.versions;data={ds:src.d.id,name:src.d.name||'',v:st.entry.v,hash:st.entry.hash,how:src.how}}
 else if(src&&src.meta)data={ds:'meta',name:'Meta-analysis effects',v:null,hash:src.hash,how:'meta',...(rvwCur(state)!=='main'?{rv:rvwCur(state)}:{})};
 const rec={...fcAnalysisMake({id:'an'+at.toString(36)+Math.random().toString(36).slice(2,6),at,kind,spec,methods:[...FC_RUN_TRACE],data,page:current}),app:APP_VERSION};const su=fcRcSetupFor(kind,data);if(su)rec.setup=su;/* v1.91.1: the first analysis of a workspace starts the log; it is not a missing log */if(!(state.analyses||[]).length&&!state.analysisLog)state.analysisLog={v:1,entries:[]};fcAnLogStart();
 /* no method ran: the page is showing an analysis already kept in another way (a second model of the same fit, its
    drawing step reporting again), so that record is updated rather than a new one added */
 const L=state.analyses||[];let j=-1;for(let i=L.length-1;i>=Math.max(0,L.length-5);i--)if(L[i].kind===kind){j=i;break}
 if(!rec.methods.length&&j>=0&&JSON.stringify(L[j].data)===JSON.stringify(rec.data)){const u={...rec,id:L[j].id,methods:L[j].methods,runs:L[j].runs};state.analyses=L.map((r,i)=>i===j?u:r);fcAnLogSync('run');save();fcRcGot(kind,u);return u}
 state.analyses=fcAnalysisAdd(state.analyses,rec);fcAnLogSync('run');FC_RUN_TRACE=new Set();const kept=state.analyses[state.analyses.length-1];pwAutoLink(kept.id,kept.data);save();fcRcGot(kind,kept,spec);return rec}catch(e){console.warn('analysis record',kind,e);return null}}

/* ---------- the tamper-evident log (v1.65; pure part in engine/1124-analysis-log.js) ---------- */
const FC_AN_DIG=new WeakMap();
function fcAnDig(r){let h=FC_AN_DIG.get(r);if(!h){h=fcAnDigest(r);FC_AN_DIG.set(r,h)}return h}
/* records kept by v1.64 (before the log) are adopted once; if the log is gone although this version made records,
   it restarts with an entry that says so */
function fcAnLogStart(){if(state.analysisLog&&Array.isArray(state.analysisLog.entries))return;const A=state.analyses||[];if(!A.length)return;
 state.analysisLog=fcAnLogAppend(null,A,Date.now(),A.some(r=>r.app)?'restart':'adopt',fcAnDig)}
/* v1.77: after combining two windows, a record without its own log entry gets one */
function fcAnLogAfterWindows(){if(state.analysisLog&&!fcAnLogVerify(state.analysisLog,state.analyses||[],fcAnDig).ok)fcAnLogSync('import')}
function fcAnLogSync(why){fcAnLogStart();if(!(state.analyses||[]).length&&!state.analysisLog)return;state.analysisLog=fcAnLogAppend(state.analysisLog,state.analyses||[],Date.now(),why,fcAnDig)}
function fcAnLogAfterMerge(){if((state.analyses||[]).length)fcAnLogSync('import')}
function fcAnLogCheck(){return fcAnLogVerify(state.analysisLog,state.analyses||[],fcAnDig)}
/* versions 1.65 to 1.91 called the very first analysis a restart of a missing log: one record, adopted in the moment it was made */
function fcAnFalseRestart(G){const E=(G&&G.entries)||[],A=E.filter(e=>e.op==='adopt'),t=A.length===1?parseInt(String(A[0].id).slice(2,-4),36):NaN;return E.length>1&&E[0].op==='restart'&&E[1]===A[0]&&E.filter(e=>e.op==='restart').length===1&&Math.abs(E[0].at-t)<100}
function fcAnLogHTML(){const A=state.analyses||[],G=state.analysisLog;if(!A.length&&!G)return '';const V=fcAnLogCheck(),c=V.count,short=V.head?V.head.slice(0,12)+'…':'—';
 const del=c.delete?` · ${c.delete} deleted${c.expire?`, ${c.expire} dropped to save space`:''} (logged)`:c.expire?` · ${c.expire} dropped to save space (logged)`:'';
 const restart=c.restart&&!fcAnFalseRestart(G)?`<p style="margin:6px 0 0">The log was found missing and was restarted here; the records it found were adopted as they stood.</p>`:'';
 if(V.ok)return `<div class="ugtip" style="margin:0 0 12px" id="ahLog">🔗 <b>History intact.</b> ${V.n} log ${V.n===1?'entry':'entries'}${del}. Fingerprint <code title="${esc(V.head)}">${esc(short)}</code> <button class="secondary small" data-onclick="fcAnCopyHead()">Copy</button> <button class="secondary small" data-onclick="fcAnCheckExport()">Check an earlier export…</button>${restart}</div>`;
 return `<div class="notice warn" style="margin:0 0 12px" id="ahLog" role="alert">⚠ <b>The history was changed outside FieldClass.</b> ${V.issues.length} ${V.issues.length===1?'problem':'problems'} found, for example in a backup file that was edited before it was restored:<ul style="margin:6px 0 0">${V.issues.slice(0,6).map(i=>`<li>${esc(i.text)}</li>`).join('')}${V.issues.length>6?`<li>… and ${V.issues.length-6} more</li>`:''}</ul>${restart}</div>`}
function fcAnCopyHead(){const V=fcAnLogCheck();try{navigator.clipboard.writeText(V.head);appNotice('Fingerprint copied.')}catch(e){appAlert(V.head)}}
function fcAnCheckExport(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{const f=i.files&&i.files[0];if(!f)return;let o=null;try{o=JSON.parse(await f.text())}catch(e){}
 const h=o&&o.log&&o.log.head;if(!h){appAlert('This file is not an Analysis history exported by FieldClass 1.65 or later (it has no log fingerprint).');return}
 const r=fcAnLogContains(state.analysisLog,h),when=o.exported?new Date(o.exported).toLocaleString():'an earlier date';
 appAlert(r==='yes'?`✅ The history exported on ${when} is part of this history: everything recorded then is still here, and every change since is logged.`:r==='folded'?`The log has been folded into a checkpoint since ${when} (it is kept to its last ${FC_ANLOG_MAX} entries), so the earlier entries can no longer be compared. The history since the checkpoint is intact${fcAnLogCheck().ok?'':' — but see the problems listed'}.`:`⚠ The history exported on ${when} is not part of this history. The two come from different workspaces, or the history was rewritten after that export.`,'Check an earlier export')};i.click()}

/* ---------- where each record's data stands now ---------- */
function fcAnHashNow(rec,memo){const d=rec.data;if(!d)return undefined;const k=String(d.ds)+(d.rv?':'+d.rv:'');if(k in memo)return memo[k];
 if(d.ds==='meta'){const s=rvwOf(state,d.rv).metaStudies||[];return memo[k]=s.length?fcHash(JSON.stringify(s)):null}
 const ds=tById(state.datasets,d.ds);return memo[k]=ds?fcDsHash(ds):null}
function fcAnStatusAll(){const memo={};return (state.analyses||[]).map(r=>fcAnalysisStatus(r,fcAnHashNow(r,memo)))}

/* ---------- the Analysis history page ---------- */
const AH={q:'',kind:'',status:'',open:null};
const FC_AN_BADGE={same:['✅','var(--ok-text)'],changed:['⚠','var(--warn-text)'],edited:['✏','var(--warn-text)'],gone:['🗑','var(--danger-text)'],typed:['⌨','var(--muted)']};
function fcAnWhen(t){const d=new Date(t);return d.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})+' '+d.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})}
function fcAnNum(v){return typeof v==='number'?(Math.abs(v)>=1e4||(v!==0&&Math.abs(v)<1e-3)?v.toExponential(3):String(+v.toPrecision(4))):esc(String(v))}
function historyPage(){const A=state.analyses||[],S=fcAnStatusAll(),q=AH.q.trim().toLowerCase();
 const kinds=[...new Set(A.map(r=>r.kind))].sort(),idx=A.map((_,i)=>i).reverse().filter(i=>{const r=A[i];
  if(AH.kind&&r.kind!==AH.kind)return false;if(AH.status&&S[i].code!==AH.status)return false;
  if(q&&!(r.title+' '+r.kind+' '+r.methods.join(' ')+' '+(r.data?r.data.name:'')).toLowerCase().includes(q))return false;return true});
 const n={changed:0,gone:0,edited:0};S.forEach(s=>{if(s.code in n)n[s.code]++});
 const rows=idx.map(i=>{const r=A[i],s=S[i],b=FC_AN_BADGE[s.code];
  const data=r.data?`${esc(r.data.name)}${r.data.v?` · version ${r.data.v}`:''}<br>`:'';
  const res=r.results.slice(0,3).map(x=>`${esc(x[0])} = ${fcAnNum(x[1])}`).join('<br>')+(r.nResults>3?`<br><span class="muted">+${r.nResults-3} more</span>`:'');
  return [`<span style="white-space:nowrap">${fcAnWhen(r.at)}</span>${r.runs>1?`<br><span class="muted">run ${r.runs} times</span>`:''}`,
   `<b>${esc(r.title)}</b>${typeof fcPlanMatch==='function'?(m=>m.status==='none'?'':`<br><span style="font-size:12px;color:${m.status==='planned'?'var(--ok-text)':'var(--warn-text)'}">${m.status==='planned'?'planned':'exploratory'}</span>`)(fcPlanMatch(fcPlans(),r)):''}`,r.methods.length?r.methods.map(m=>`<code>${esc(m)}</code>`).join(' '):'<span class="muted">—</span>',
   `${data}<span style="color:${b[1]}" title="${esc(s.label)}">${b[0]} ${esc(s.label)}</span>`,res||'<span class="muted">—</span>',
   `<div style="display:flex;flex-wrap:wrap;gap:4px">${r.spec?`<button class="secondary small" data-onclick="fcAnExport('${r.id}')">R script</button>`:''}${r.methodsText||(r.spec&&r.spec.methods&&r.spec.methods.text)?`<button class="secondary small" data-onclick="fcAnMethods('${r.id}')">Methods</button>`:''}${r.results.length?fcxBtn('msInsertRec','Add to manuscript',r.id):''}${r.data&&r.data.ds!=='meta'&&fcAnSnap(r)&&s.code!=='same'?`<button class="secondary small" data-onclick="fcAnOpenData('${r.id}')">📂 Data as used</button>`:''}${r.setup&&s.code!=='gone'?fcxBtn('rcAgain','Open in the tool',r.id,{title:'Open the tool with these data and settings, and run it'}):''}${r.results.length?fcxBtn('rcCompare',AH.cmp===r.id?'Stop comparing':AH.cmp&&(fcAnById(AH.cmp)||{}).kind===r.kind?'Compare with the chosen one':'Compare',r.id):''}<button class="secondary small" data-onclick="fcAnDelete('${r.id}')" aria-label="Delete this record">✕</button></div>`]});
 const sel=(id,v,opts)=>`<select id="${id}" data-onchange="AH.${id.slice(2).toLowerCase()}=this.value;historyPage()">${opts.map(([k,l])=>`<option value="${esc(k)}" ${k===v?'selected':''}>${esc(l)}</option>`).join('')}</select>`;
 content.innerHTML=`<div class="welcome"><div><h2>Analysis history</h2><p>Every analysis you run is kept here: the methods it ran, the data and dataset version it used, its key results, and its R script and methods text. When the data have changed since, the record says so.</p></div></div>
 ${fcAnLogHTML()}
 ${fcRcCompareHTML()}${fcRcHTML()}
 ${typeof fcPlansHTML==='function'?fcPlansHTML():''}
 <div class="card"><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end">
  <label class="field" style="margin:0;flex:1;min-width:180px">Search<input id="ahQ" value="${esc(AH.q)}" placeholder="analysis, method or dataset" data-oninput="AH.q=this.value;clearTimeout(AH.t);AH.t=setTimeout(()=>{historyPage();const e=document.getElementById('ahQ');if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}},250)"></label>
  <label class="field" style="margin:0">Analysis${sel('ahKind',AH.kind,[['','All'],...kinds.map(k=>[k,(A.find(r=>r.kind===k)||{}).title||k])])}</label>
  <label class="field" style="margin:0">Data${sel('ahStatus',AH.status,[['','All'],['same','Unchanged'],['changed','Changed since'],['edited','Edited in the page'],['gone','Deleted'],['typed','Typed or pasted']])}</label>
  <button class="secondary small" data-onclick="fcAnDownload('csv')">⤓ CSV</button><button class="secondary small" data-onclick="fcAnDownload('json')">⤓ JSON</button>
  ${A.length?`<button class="secondary small" data-onclick="fcAnClear()">Clear history</button>`:''}</div>
  <p class="muted" style="margin:8px 0 0">${A.length} ${A.length===1?'analysis':'analyses'} kept${n.changed?` · <b style="color:var(--warn-text)">${n.changed} on data that have changed since</b>`:''}${n.gone?` · ${n.gone} on deleted data`:''}${n.edited?` · ${n.edited} on data edited in the page`:''}. The newest ${FC_AN_MAX} are kept.</p></div>
 <div class="card">${idx.length?bioTable(['When','Analysis','Methods (fcRun)','Data','Key results',''],rows,820):`<p class="muted">${A.length?'No analysis matches.':'No analyses yet. Run any analysis — in the Statistics Lab, Meta-Analysis Studio, Biology Toolkit or another tool — and it appears here.'}</p>`}</div>
 ${fcDsVersionsHTML()}`}
function fcDsVersionsHTML(){const V=state.datasetVersions||[];if(!V.length)return '';const A=state.analyses||[],by={};V.forEach(v=>{(by[String(v.ds)]=by[String(v.ds)]||[]).push(v)});
 const rows=[];for(const k of Object.keys(by)){const d=tById(state.datasets,k),now=d?fcDsHash(d):null;
  by[k].slice().reverse().forEach((v,j)=>rows.push([j?'':`<b>${esc(d?d.name:v.name)}</b>${d?'':' <span class="muted">(deleted)</span>'}`,`version ${v.v}${now===v.hash?' <span style="color:var(--ok-text)">· current</span>':''}`,fcAnWhen(v.at),
   `${v.rows} × ${v.cols}`,String(A.filter(r=>r.data&&String(r.data.ds)===k&&r.data.v===v.v).length),
   v.snap?`<button class="secondary small" data-onclick="fcDsVersionOpen('${esc(k)}',${v.v})">📂 Open as a new dataset</button>`:'<span class="muted">fingerprint only</span>']))}
 return `<div class="card"><h3 style="margin-top:0">Dataset versions</h3><p class="muted">A dataset gets a new version when an analysis uses it after its values have changed. The last ${FC_DSV_SNAPS} versions of each keep a copy of the data (up to ${Math.round(FC_DSV_SNAP_BYTES/1e6)} MB each); older ones keep a fingerprint, which still shows whether the data changed.</p>
 ${bioTable(['Dataset','Version','Made','Rows × variables','Analyses',''],rows,640)}</div>`}
function fcAnById(id){return (state.analyses||[]).find(r=>r.id===id)}
function fcAnWithSpec(r,fn){const k=r.kind,had=Object.prototype.hasOwnProperty.call(RX_LAST,k),old=RX_LAST[k];RX_LAST[k]=r.spec;try{fn(k)}finally{if(had)RX_LAST[k]=old;else delete RX_LAST[k]}}
function fcAnExport(id){const r=fcAnById(id);if(!r||!r.spec){appAlert('The inputs of this analysis were not kept, so its R script cannot be made again.');return}fcAnWithSpec(r,k=>rxExport(k))}
function fcAnMethods(id){const r0=fcAnById(id);if(!r0)return;/* the plan sentence is worked out now, from the plans as locked (v1.67) */let r=r0;if(r0.spec&&r0.spec.methods&&typeof fcPlanMethodsText==='function'){const sp=JSON.parse(JSON.stringify(r0.spec));fcPlanMethodsText(sp,r0);r={...r0,spec:sp}}if(r.spec&&r.spec.methods)fcAnWithSpec(r,k=>rxMethodsOpen(k));else appAlert(r.methodsText)}
function fcAnSnap(r){return (state.datasetVersions||[]).find(v=>String(v.ds)===String(r.data.ds)&&v.v===r.data.v&&v.snap)}
function fcAnOpenData(id){const r=fcAnById(id);if(r)fcDsVersionOpen(String(r.data.ds),r.data.v)}
function fcDsVersionOpen(ds,v){const e=(state.datasetVersions||[]).find(x=>String(x.ds)===String(ds)&&x.v===v);if(!e||!e.snap){appAlert('No copy of this version was kept.');return}
 const src=tById(state.datasets,ds),d={id:Date.now(),name:`${e.name||'Dataset'} — version ${e.v} (${new Date(e.at).toLocaleDateString()})`,description:`Version ${e.v} of “${e.name}”, as used by analyses on ${new Date(e.at).toLocaleString()}. Opened from the Analysis history.`,
  columns:e.snap.columns.slice(),rows:e.snap.rows.map(r=>r.slice()),schema:src&&src.schema?JSON.parse(JSON.stringify(src.schema)):{}};
 ensureSchema(d);state.datasets.push(d);save();appAlert(`“${d.name}” is now in the Data Laboratory.`);openDataset(d.id)}
function fcAnDelete(id){fcAnLogStart();state.analyses=(state.analyses||[]).filter(r=>r.id!==id);fcAnLogSync('delete');save();historyPage()}
async function fcAnClear(){if(!await appConfirm('Clear the whole analysis history? Dataset versions are kept.'))return;fcAnLogStart();state.analyses=[];fcAnLogSync('clear');save();historyPage()}
function fcAnDownload(fmt){const A=state.analyses||[],S=fcAnStatusAll(),stamp=new Date().toISOString().slice(0,10);
 if(fmt==='json'){const V=fcAnLogCheck();download(JSON.stringify({fieldclass:APP_VERSION,exported:new Date().toISOString(),log:{head:V.head,entries:V.n,intact:V.ok,chain:(state.analysisLog&&state.analysisLog.entries)||[]},analyses:A.map((r,i)=>({...r,status:S[i].code})),datasetVersions:(state.datasetVersions||[]).map(({snap,...v})=>v)},null,1),`fieldclass_analysis_history_${stamp}.json`,'application/json');return}
 const rows=[['When','Analysis','Kind','Methods','Dataset','Version','How the data came in','Data now','Results']].concat(A.map((r,i)=>[new Date(r.at).toISOString(),r.title,r.kind,r.methods.join(' '),r.data?r.data.name:'',r.data&&r.data.v?r.data.v:'',r.data?r.data.how:'typed',S[i].label,r.results.map(x=>`${x[0]}=${x[1]}`).join('; ')]));
 download(rows.map(x=>x.map(csvCell).join(',')).join('\n'),`fieldclass_analysis_history_${stamp}.csv`,'text/csv')}
