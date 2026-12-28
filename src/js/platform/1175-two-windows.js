/* ===================== v1.77 — FieldClass open in two windows ===================== */
/* Saving combines both windows (001 and engine/1123). Here the user is told, in the window that received something, when
   that window is looked at again. The page is not redrawn by itself, because a form may be half filled in; only the table
   of a dataset is, because its cells are known by their place.
   v1.96.1: (1) a record changed in both windows is kept twice, the other version in state.otherVersions, outside the
   data; "Compare the versions" shows both. (2) What this window still shows may be older than the record: FC_SEEN
   remembers what the other window changed, so that a form or an editor that writes old text back does not lose it.
   (3) A cell of a table that changed underneath is written to its own row, or not at all. */
const FC_TWOWIN={added:0,copies:0,any:false};
function fcWsTold(R){FC_TWOWIN.added+=R.added;FC_TWOWIN.copies+=R.copies;if(R.added||R.copies||R.foreign.some(k=>FC_WS[k]&&FC_WS[k].mine))FC_TWOWIN.any=true;fcTwoWinShow()}
function fcTwoWinShow(){const W=FC_TWOWIN;if(!W.any||document.visibilityState!=='visible'||!document.hasFocus())return;const a=W.added,c=W.copies;W.any=false;W.added=0;W.copies=0;
 fcToast(`FieldClass is open in another window. ${a?`${fcPl(a,'new record')} from there ${a===1?'is':'are'} now here too.`:c?'':'Changes made there are now here too.'}${c?` ${fcPl(c,'record')} ${c===1?'was':'were'} changed in both windows. This window’s version is in use, and the other version is kept.`:''}`.replace(/ {2}/g,' '),{timeout:30000,kind:c?'warn':'info',actions:[...(c?[{label:'Compare the versions',onClick:()=>fcOvOpen()}]:[]),{label:'Show on this page',onClick:()=>{fcSeenForget();render()}}]})}
window.addEventListener('focus',()=>setTimeout(fcTwoWinShow,400));
document.addEventListener('visibilitychange',fcTwoWinShow);

/* ---------- what the other window changed and this one may still show in its old form ---------- */
const FC_SEEN=new Map(),FC_SEEN_MAX=2e7;/* list|review|id → {list,rv,id,obj,old,theirs}; theirs = null: deleted there */
const FC_SEEN_LIVE=new Set(['studyMaterials','decks','graphics','boards','paperDrafts']);/* edited in place, not in a form */
function fcSeenRv(list){return RVW_KEYS.includes(list)?rvwCur(state):''}
function fcSeenNote(list,old,next){if(FC_WS_AUTO.has(list))return;let size=0;for(const e of FC_SEEN.values())size+=e.old.length+(e.theirs||'').length;const now=new Map(next.filter(r=>r&&r.id!==undefined).map(r=>[String(r.id),r])),rv=fcSeenRv(list);
 for(const o of old){if(!o||o.id===undefined)continue;const r=now.get(String(o.id)),was=JSON.stringify(o),t=r?JSON.stringify(r):null;if(t===was)continue;size+=was.length+(t||'').length;if(size>FC_SEEN_MAX)return;const key=[list,rv,o.id].join('|'),e=FC_SEEN.get(key);FC_SEEN.set(key,{list,rv,id:o.id,obj:o,old:e?e.old:was,theirs:t})}}
function fcSeenForget(test){if(!test)FC_SEEN.clear();else for(const [k,e] of FC_SEEN)if(test(e))FC_SEEN.delete(k)}
/* before every save: was something of the other window written over, or a record changed here that was deleted there? */
function fcSeenCheck(){if(!FC_SEEN.size)return;const kept=[],J=JSON.stringify;let back=0;
 for(const [key,e] of FC_SEEN){if(e.rv!==fcSeenRv(e.list)||!Array.isArray(state[e.list]))continue;const cur=state[e.list].find(r=>r&&String(r.id)===String(e.id));
  if(e.theirs===null){if(cur)FC_SEEN.delete(key);else if(J(e.obj)!==e.old){state[e.list].push(e.obj);FC_SEEN.delete(key);back++}continue}
  if(!cur){FC_SEEN.delete(key);continue}
  const old=JSON.parse(e.old),th=JSON.parse(e.theirs);if(fcWsDiff(old,th).some(f=>!FC_WS_STAMPS.has(f)&&J(cur[f])!==J(th[f]))){kept.push(fcWsKept(e.list,th,e.rv));FC_SEEN.delete(key)}}
 if(kept.length){const g=fcWsKeepIn(state.otherVersions,kept,fcWsNewId,Date.now());state.otherVersions=g.list;if(g.n){FC_TWOWIN.copies+=g.n;FC_TWOWIN.any=true;setTimeout(fcTwoWinShow,300)}}
 if(back)fcToast(`${fcPl(back,'record')} had been deleted in the other window. You changed ${back===1?'it':'them'} here, so ${back===1?'it is':'they are'} kept.`,{timeout:15000})}
/* A form (openForm). What you did not touch follows the other window; where both changed the same field you are asked.
   Returns a function that gives the question to show, or '' when the form can be saved. */
function fcSeenForm(values){fcSeenForget(e=>!FC_SEEN_LIVE.has(e.list));const id=values&&values.id;if(id===undefined||id===null)return null;const asked=new Map(),txt=x=>x===undefined||x===null?'':String(x).trim();
 return (fields,form,init,read)=>{const e=[...FC_SEEN.values()].find(x=>String(x.id)===String(id));if(!e||e.theirs===null)return '';const old=JSON.parse(e.old),th=JSON.parse(e.theirs),now=read(),q=[];
  for(const f of fields){const k=f.key,a=old[k],t=th[k];if(f.type==='custom'||JSON.stringify(a)===JSON.stringify(t)||(a&&typeof a==='object')||(t&&typeof t==='object')||txt(init[k])!==(f.type==='checkbox'?String(!!a):txt(a)))continue;
   const el=form.querySelector('#tf_'+k);if(!el)continue;
   if(txt(now[k])===txt(init[k])){if(f.type==='checkbox')el.checked=!!t;else el.value=txt(t);init[k]=read()[k]}
   else if(txt(now[k])!==txt(t)&&asked.get(k)!==txt(t)){asked.set(k,txt(t));q.push(`${f.label}: “${txt(t).slice(0,120)||'empty'}”`)}}
  return q.length?`This record was also changed in another window while this form was open. There: ${q.join('; ')}. Press the button again to save your version. The other one is kept, and you can compare them.`:''}}

/* ---------- the table of a dataset ---------- */
const FC_DRAWN={rows:null,cols:null,busy:false};
function fcTableDrawn(d){FC_DRAWN.busy=!!d;if(!d)return;setTimeout(()=>{FC_DRAWN.busy=false},0);FC_DRAWN.rows=d.rows;FC_DRAWN.cols=d.columns.slice();if(!document.getElementById('tModal'))fcSeenForget(e=>e.list==='datasets'&&String(e.id)===String(d.id))}
/* after the other window's changes were taken over: draw the table again, unless a cell is being typed in */
function fcTwoWinTable(){if(current!=='data'||!document.getElementById('tablewrap')||!FC_DRAWN.rows)return;const d=state.datasets.find(x=>x.id===currentDataset);if(d&&d.rows===FC_DRAWN.rows)return;const a=document.activeElement;
 if(d&&a&&a.matches('td[contenteditable]'))return;const q=a&&a.id==='tableSearch',box=document.getElementById('tablewrap').scrollTop;if(q)datasetEditorWithFilter(a.value);else datasetEditor();const t=document.getElementById('tablewrap');if(t)t.scrollTop=box}
/* true = the cell must not be written by its place: the table was replaced after it was drawn */
function fcCellMoved(el,text){if(FC_DRAWN.busy)return true;const d=state.datasets.find(x=>x.id===currentDataset);if(!d||!FC_DRAWN.rows||d.rows===FC_DRAWN.rows)return false;
 const ri=+el.dataset.ri,ci=+el.dataset.ci,row=FC_DRAWN.rows[ri]||[],was=String(row[ci]??'').trim();
 if(text!==was){const t=JSON.stringify(row),same=L=>L.reduce((a,r,i)=>JSON.stringify(r)===t?[...a,i]:a,[]),at=same(d.rows);
  if(at.length===1&&same(FC_DRAWN.rows).length===1&&JSON.stringify(d.columns)===JSON.stringify(FC_DRAWN.cols)){fcSeenForget(e=>e.list==='datasets'&&String(e.id)===String(d.id));d.rows[at[0]][ci]=text;d.updated=Date.now();save()}
  else appAlert(`This table was changed in another window while you were typing, and the row can no longer be told for certain. Your entry was not saved: “${text}” for ${FC_DRAWN.cols[ci]||'the cell'}, row ${ri+1}. Please enter it again in the right row.`,'The table was changed')}
 datasetEditor();return true}

/* ---------- comparing the versions ---------- */
const FC_OV_BOTH={projects:'title',literature:'title',manuscripts:'title',tasks:'title',datasets:'name',questions:'question',lectures:'topic',teachingMaterials:'title',studyMaterials:'title',decks:'title',graphics:'title',boards:'title',paperDrafts:'title',assignments:'title',recipes:'name',searchStrategies:'database',teachingSchedule:'topic'};
const FC_OV_HIDE=new Set(['id','updated','modified','at','order']);
function fcOvList(){return Array.isArray(state.otherVersions)?state.otherVersions:[]}
/* where a kept version belongs: {box, cur, gone} */
function fcOvPlace(o){if(FC_WS_WORK.has(o.list))return {work:true,cur:state[o.list]};const S=RVW_KEYS.includes(o.list)?(rvwList(state).some(r=>String(r.id)===String(o.rv||'main'))||rvwCur(state)===String(o.rv||'main')?rvwOf(state,o.rv||'main'):null):state;if(!S)return {gone:true};if(!Array.isArray(S[o.list]))S[o.list]=[];return {box:S[o.list],cur:S[o.list].find(r=>r&&String(r.id)===String(o.rid))}}
function fcOvField(k){const t=k.replace(/_/g,' ').replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase();return t.charAt(0).toUpperCase()+t.slice(1)}
function fcOvVal(v){if(v===undefined||v===null||v==='')return '—';if(typeof v==='boolean')return v?'Yes':'No';if(Array.isArray(v)){if(!v.length)return '—';if(v.every(x=>typeof x!=='object'))return v.join('; ');return fcPl(v.length,Array.isArray(v[0])?'row':'entry')}if(typeof v==='object'){if(typeof v.src==='string')return 'Picture';return JSON.stringify(v)}return String(v)}
function fcOvRows(o,cur){const a=cur||{},b=o.rec||{};return fcWsDiff(a,b).filter(k=>!FC_OV_HIDE.has(k)).map(k=>{let x=fcOvVal(a[k]),y=fcOvVal(b[k]);
 if(k==='rows'&&Array.isArray(a[k])&&Array.isArray(b[k])){let n=0,first='';const R=Math.min(a[k].length,b[k].length);for(let i=0;i<R;i++)for(let j=0;j<Math.max(a[k][i].length,b[k][i].length);j++)if(String(a[k][i][j]??'')!==String(b[k][i][j]??'')){n++;if(n===1)first=[i,j]}if(n){y+=`; ${fcPl(n,'cell')} ${n===1?'differs':'differ'}`;const q=r=>`; row ${first[0]+1}, ${(a.columns||[])[first[1]]||'column '+(first[1]+1)}: ${r[first[0]][first[1]]??''}`;x+=q(a[k]);y+=q(b[k])}}
 const cut=s=>s.length>400?s.slice(0,400)+' …':s;return `<tr><th scope="row">${esc(fcOvField(k))}</th><td>${esc(cut(x))}</td><td>${esc(cut(y))}</td></tr>`}).join('')}
const FC_OV={undo:null,msg:''};
function fcOvOpen(done){const L=fcOvList();if(!L.length){tCloseModal();appNotice('There are no other versions to compare.');return}
 fcModalShell({title:'Changed in two windows',width:860},`<p class="muted fcovp">These records were changed in two windows. The version “in use” is the one in your work. Choose which to keep. Nothing is removed until you choose.</p>${done?`<div class="notice" role="status">${esc(FC_OV.msg)} ${fcxBtn('ovUndo','Undo')}</div>`:''}${L.map(o=>{const P=fcOvPlace(o),lock=o.list==='analysisPlans'&&[P.cur,o.rec].some(x=>JSON.stringify(x||'').includes('"status":"locked"')),rows=P.gone?'':fcOvRows(o,P.cur),b=(a,t,m)=>fcxBtn(a,t,o.id,{main:m,aria:t+': '+(o.label||'record')});
  return `<div class="card fcov"><h4>${esc((FC_WS[o.list]||{}).label||o.list)}${o.label?`: ${esc(o.label)}`:''}</h4><p class="muted fcovs">Kept ${esc(new Date(o.at).toLocaleString())}${P.gone?'. Its review is no longer in this workspace.':!P.cur?'. The record is no longer in your work.':''}</p>${P.gone?'':rows?`<div class="tablewrap" tabindex="0" role="region" aria-label="The two versions"><table class="fcovt"><thead><tr><th scope="col">Differs in</th><th scope="col">In use</th><th scope="col">From the other window</th></tr></thead><tbody>${rows}</tbody></table></div>`:'<p>Both versions are the same now.</p>'}
  <div class="toolbar">${b('ovKeep',P.cur?'Keep the one in use':'Remove this version',true)}${P.gone||lock||!rows?'':b('ovUse',P.cur?'Use the other version':'Put it back')}${P.cur&&rows&&FC_OV_BOTH[o.list]?b('ovBoth','Keep both as separate records'):''}</div>${lock?'<p class="muted fcovs">A locked plan cannot be replaced. Start a new version of the plan if you need something from the other one.</p>':''}</div>`}).join('')}<div class="toolbar fcovend"><button type="button" class="secondary" data-x>Decide later</button></div>`)}
/* one choice, which can be undone for some seconds */
function fcOvDo(id,what){const o=fcOvList().find(x=>x.id===id);if(!o)return;const P=fcOvPlace(o),was=P.cur?JSON.stringify(P.cur):null;let made=null;FC_OV.undo=null;const set=(obj,rec)=>{for(const k of Object.keys(obj))delete obj[k];Object.assign(obj,JSON.parse(JSON.stringify(rec)))};
 if(what==='use'){if(P.work)state[o.list]=JSON.parse(JSON.stringify(o.rec));else if(P.cur)set(P.cur,o.rec);else P.box.push(JSON.parse(JSON.stringify(o.rec)))}
 if(what==='both'){const f=FC_OV_BOTH[o.list];made={...JSON.parse(JSON.stringify(o.rec)),id:fcWsNewId(o.rec.id)};made[f]=`${made[f]||''} (from the other window)`.trim();P.box.splice(P.box.indexOf(P.cur)+1,0,made)}
 state.otherVersions=fcOvList().filter(x=>x.id!==id);fcSeenForget();save();render();
 const undo=()=>{const Q=fcOvPlace(o);if(what==='use'){if(P.work)state[o.list]=JSON.parse(was);else if(was!==null&&Q.cur)set(Q.cur,JSON.parse(was));else if(was===null&&Q.box&&Q.cur)Q.box.splice(Q.box.indexOf(Q.cur),1)}if(made&&Q.box){const i=Q.box.findIndex(r=>r.id===made.id);if(i>=0)Q.box.splice(i,1)}state.otherVersions=[...fcOvList().filter(x=>x.id!==o.id),o];fcSeenForget();save();render();if(document.getElementById('tModal'))fcOvOpen()};
 FC_OV.undo=undo;FC_OV.msg=what==='keep'?'The version in use stays. The other one was removed.':what==='use'?'The other version is now in use.':'Both are kept as separate records.';
 if(fcOvList().length)fcOvOpen(true);else{tCloseModal();fcToast(FC_OV.msg,{kind:'ok',timeout:20000,actions:[{label:'Undo',onClick:undo}]})}}
FCX.ovUndo=()=>{const f=FC_OV.undo;FC_OV.undo=null;if(f)f()};FCX.ovOpen=()=>fcOvOpen();FCX.ovKeep=id=>fcOvDo(id,'keep');FCX.ovUse=id=>fcOvDo(id,'use');FCX.ovBoth=id=>fcOvDo(id,'both');
function fcOvCard(){const n=fcOvList().length;return n?`<div class="notice fcovcard" role="note"><b>${fcPl(n,'record')} ${n===1?'was':'were'} changed in two windows.</b> Both versions are kept until you choose. ${fcxBtn('ovOpen','Compare the versions')}</div>`:''}
function fcOvHome(){const h=document.getElementById('hmProject');if(h)h.insertAdjacentHTML('beforebegin',fcOvCard())}
function fcOvSettings(){const c=content.querySelector('.card');if(c)c.insertAdjacentHTML('beforebegin',fcOvCard())}
