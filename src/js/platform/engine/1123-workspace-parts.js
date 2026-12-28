/*fc-engine:begin*/
/* ===== Storage split (v1.65): the pure part =====
   The workspace used to be saved as one JSON text on every change, however small the change. It is now kept in the
   browser's database as one entry per kind of record (datasets, literature, analyses …) plus a small index, and a
   save writes only the entries whose content changed, all in one transaction, so a save is still all-or-nothing.
   These functions split, compare and join; the page file (001) does the reading and writing. */
const FC_WS_FORMAT=2;                  // 1 = one 'state' entry (up to v1.64); 2 = one entry per kind (v1.65)
const FC_WS_META='ws:meta',FC_WS_PREFIX='ws:k:';
const FC_LS_MIRROR_MAX=4800000;        // characters: above this the second copy in basic browser storage is not attempted

/* The workspace as {kind: JSON text}. Skips what JSON would skip (undefined, functions). */
function fcWsParts(st){const parts={};for(const k of Object.keys(st||{})){const v=st[k];if(v===undefined||typeof v==='function')continue;parts[k]=JSON.stringify(v)}return parts}
/* The parts joined into the JSON text of the whole workspace (what JSON.stringify(state) gives, in the same key order) */
function fcWsJoin(parts){return '{'+Object.keys(parts).map(k=>JSON.stringify(k)+':'+parts[k]).join(',')+'}'}
function fcWsLength(parts){let n=1,i=0;for(const k in parts){n+=JSON.stringify(k).length+1+parts[k].length+1;i++}return i?n:2}
/* What a save must write: the kinds whose text differs from what was last written, and the kinds that are gone.
   written = {kind: text} as last written, or null when nothing is known (everything is written). */
function fcWsPlan(written,parts){const put=[],del=[];for(const k in parts)if(!written||written[k]!==parts[k])put.push(k);
 if(written)for(const k in written)if(!(k in parts))del.push(k);return {put,del}}
/* rev: a new mark at every save, so that a window can see that another window saved */
function fcWsMeta(parts,savedAt,appVersion,rev){return {format:FC_WS_FORMAT,savedAt,appVersion,keys:Object.keys(parts),...(rev?{rev}:{})}}
function fcWsRev(meta){return meta?String(meta.rev||meta.savedAt||''):''}
/* The workspace from the index and the entries read back. got = {kind: text}. A missing or unreadable entry is
   reported, never silently replaced by an empty one. */
function fcWsRestore(meta,got){const st={},missing=[],bad=[];
 for(const k of (meta&&meta.keys)||[]){const t=got[k];if(typeof t!=='string'){missing.push(k);continue}try{st[k]=JSON.parse(t)}catch(e){bad.push(k)}}
 return {state:st,missing,bad}}
/* ===== Two windows (v1.77): combining two copies of the workspace =====
   Each window keeps its own copy in memory. When another window saved in the meantime, a save no longer writes over it:
   base = the parts both copies started from, mine = this window now, theirs = what the other window saved. A kind of
   record that only one side changed is taken from that side. When both changed it, lists are combined record by record:
   additions and changes of both sides are kept, a deletion counts unless the other side changed that record, and when
   both sides changed the same record this window's version stays and the other one is kept whole in otherVersions
   (v1.96.1), outside the data, so that it is never counted as one more study, answer or animal. The two are not mixed
   field by field, because fields can belong together (an effect and its variance); only a dataset is, see fcWsMergeData.
   base = {} when it is not known: then nothing counts as deleted. newId() makes the ids of the kept versions.
   Returns {parts, added, copies: how many versions were kept, conflicts, foreign: the kinds that now differ from mine}. */
/* Lists that the app writes by itself: a second version of these has nothing to compare */
const FC_WS_AUTO=new Set(['otherVersions','reviews','analyses','trash','auditLog','dataQualityLogs','reviewLog','paperLog','metaHistory','extractionVersions','datasetVersions']);
/* Work kept as one record: an exam paper and an observation being recorded */
const FC_WS_WORK=new Set(['examWorking','behaviourRec']);
const FC_WS_STAMPS=new Set(['updated','modified','at','order']);/* fields that say when or where, not what */
function fcWsDiff(a,b){a=a||{};b=b||{};return [...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]))}
/* What a record is called, for the list of kept versions */
function fcWsName(r){for(const k of ['title','name','question','study','topic','outcome','database','student','label'])if(r&&typeof r[k]==='string'&&r[k].trim())return r[k].trim().slice(0,120);return ''}
function fcWsKept(list,rec,rv){return {list,rid:rec&&rec.id!==undefined?rec.id:null,...(rv&&rv!=='main'?{rv}:{}),label:fcWsName(rec),rec}}
/* Add kept versions to the list, each once */
function fcWsKeepIn(list,conflicts,newId,at){const L=Array.isArray(list)?list.slice():[];let n=0;for(const c of conflicts){const t=JSON.stringify(c.rec);if(L.some(o=>o.list===c.list&&String(o.rid)===String(c.rid)&&(o.rv||'')===(c.rv||'')&&JSON.stringify(o.rec)===t))continue;L.push({id:newId('ov'+(L.length+1)),at,...c});n++}return {list:L,n}}
/* One side only gained fields that the record did not have, as when a page completes an old record: that is no second
   version. The other side's record with these fields, or null. */
function fcWsMergeAdded(b,m,t){const J=JSON.stringify,ch=x=>fcWsDiff(b,x).filter(k=>!FC_WS_STAMPS.has(k)&&J(m[k])!==J(t[k])),dm=ch(m),dt=ch(t),
  gained=(d,o)=>d.every(k=>!(k in b)&&!o.includes(k)),put=(to,from,d)=>{const o={...to};for(const k of d)o[k]=from[k];return o};
 return gained(dm,dt)?put(t,m,dm):gained(dt,dm)?put(m,t,dt):null}
/* One dataset changed in both windows: the values in one, the name, description or a variable's settings in the other,
   go together. The same part in both, or a change of the columns against any change of the table, does not (null). */
function fcWsMergeData(b,m,t){const s=k=>!FC_WS_STAMPS.has(k),dm=fcWsDiff(b,m).filter(s),dt=fcWsDiff(b,t).filter(s),T=new Set(['columns','rows','schema']),col=x=>x.includes('columns'),tab=x=>x.some(k=>T.has(k));
 if(dm.some(k=>dt.includes(k)&&JSON.stringify(m[k])!==JSON.stringify(t[k]))||(col(dm)&&tab(dt))||(col(dt)&&tab(dm)))return null;
 const o={...m};for(const k of dt)if(t[k]===undefined)delete o[k];else o[k]=t[k];if(t.updated>o.updated)o.updated=t.updated;return o}
function fcWsRecKeys(list){const seen=new Map();return list.map(r=>{const k=r&&typeof r==='object'&&r.id!==undefined&&r.id!==null?'i'+r.id:'t'+JSON.stringify(r),n=seen.get(k)||0;seen.set(k,n+1);return n?k+'#'+n:k})}
function fcWsMergeList(B,M,T,kind){const kb=fcWsRecKeys(B),km=fcWsRecKeys(M),kt=fcWsRecKeys(T),tx=(K,L)=>new Map(K.map((k,i)=>[k,JSON.stringify(L[i])])),b=tx(kb,B),m=tx(km,M),t=tx(kt,T),out=[],keys=[],conflicts=[];let added=0;
 M.forEach((r,i)=>{const k=km[i],mine=m.get(k),th=t.get(k),bs=b.get(k);
  if(th===undefined){if(bs!==undefined&&bs===mine)return;out.push(r);keys.push(k);return}      // deleted there: gone, unless it was changed here
  if(mine===th||bs===th){out.push(r);keys.push(k);return}
  if(bs===mine){out.push(T[kt.indexOf(k)]);keys.push(k);return}
  const o=k[0]==='i'&&r&&typeof r==='object'&&!FC_WS_AUTO.has(kind)?JSON.parse(th):null;   // changed in both
  if(o&&bs!==undefined){const B0=JSON.parse(bs),g=fcWsMergeAdded(B0,r,o)||(kind==='datasets'?fcWsMergeData(B0,r,o):null);if(g){out.push(g);keys.push(k);return}}
  out.push(r);keys.push(k);if(o&&fcWsDiff(r,o).some(f=>!FC_WS_STAMPS.has(f)))conflicts.push(o)});
 T.forEach((r,i)=>{const k=kt[i];if(m.has(k))return;const bs=b.get(k);if(bs!==undefined&&bs===t.get(k))return;   // deleted here
  /* put it after the record it follows there, or first */
  let at=0;for(let j=i-1;j>=0;j--){const q=keys.indexOf(kt[j]);if(q>=0){at=q+1;break}}if(i>0&&!at)at=out.length;
  out.splice(at,0,r);keys.splice(at,0,k);added++});
 return {list:out,added,conflicts}}
function fcWsMerge(base,mine,theirs,newId,nested){const out={},foreign=[],conflicts=[];let added=0,copies=0,rvNow='';base=base||{};
 /* v1.85: the other window may have another review open; compare both with the review that is open here */
 if(mine.reviews!==undefined||theirs.reviews!==undefined){const id=rvwCur({reviewId:mine.reviewId?JSON.parse(mine.reviewId):''}),R=mine.reviews?JSON.parse(mine.reviews):[],t=(R.find(r=>String(r.id)===id)||{}).title;theirs=rvwAlignParts(theirs,id,t);if(Object.keys(base).length)base=rvwAlignParts(base,id,t);rvNow=id;
  if(mine.reviews!==undefined&&theirs.reviews!==undefined){const T=JSON.parse(theirs.reviews),B=base.reviews?JSON.parse(base.reviews):[];let ch=false;R.forEach(m=>{const x=T.find(r=>String(r.id)===String(m.id)),b=B.find(r=>String(r.id)===String(m.id));if(!x||!m.data||!x.data||JSON.stringify(m.data)===JSON.stringify(x.data))return;const g=fcWsMerge(b&&b.data?fcWsParts(b.data):{},fcWsParts(m.data),fcWsParts(x.data),newId,true);for(const c of g.conflicts)conflicts.push(fcWsKept(c.list,c.rec,String(m.id)));if(JSON.stringify(m.data)!==fcWsJoin(g.parts))ch=true;added+=g.added;m.data=x.data=JSON.parse(fcWsJoin(g.parts));if(b&&m.title===b.title)m.title=x.title;else x.title=m.title});
   if(ch){foreign.push('reviews')}mine={...mine,reviews:JSON.stringify(R)};theirs={...theirs,reviews:JSON.stringify(T)}}}
 for(const k of [...Object.keys(mine),...Object.keys(theirs).filter(x=>!(x in mine))]){const b=base[k],m=mine[k],t=theirs[k];
  if(m===t||t===b){if(m!==undefined)out[k]=m;continue}
  if(m===b){foreign.push(k);if(t!==undefined)out[k]=t;if(FC_WS[k]&&FC_WS[k].kind==='list'&&t){const n=JSON.parse(t).length-(m?JSON.parse(m).length:0);if(n>0&&FC_WS[k].mine)added+=n}continue}
  if(m===undefined){out[k]=t;foreign.push(k);continue}
  if(t===undefined){out[k]=m;continue}
  const M=JSON.parse(m),T=JSON.parse(t),B=b===undefined?undefined:JSON.parse(b);let r=m;
  if(k==='analysisLog')r=JSON.stringify(fcWsMergeLog(B,M,T));
  else if(Array.isArray(M)&&Array.isArray(T)){const own=!!(FC_WS[k]&&FC_WS[k].mine),x=fcWsMergeList(Array.isArray(B)?B:[],M,T,k);r=JSON.stringify(x.list);if(own)added+=x.added;for(const o of x.conflicts)conflicts.push(fcWsKept(k,o,RVW_KEYS.includes(k)?rvNow:''))}
  else if(FC_WS_WORK.has(k)&&M&&T)conflicts.push(fcWsKept(k,T))
  else if(FC_WS[k]&&FC_WS[k].kind==='settings'&&M&&T&&!Array.isArray(M)&&!Array.isArray(T)){const o={...M},B0=B&&typeof B==='object'?B:{},J=JSON.stringify;
   for(const q of new Set([...Object.keys(M),...Object.keys(T)]))if(J(M[q])===J(B0[q])){if(T[q]===undefined)delete o[q];else o[q]=T[q]}r=J(o)}
  else if(k==='_savedAt')r=String(Math.max(M,T));
  out[k]=r;if(r!==m)foreign.push(k)}
 if(conflicts.length&&!nested){const g=fcWsKeepIn(out.otherVersions?JSON.parse(out.otherVersions):[],conflicts,newId,Date.now());copies=g.n;if(g.n){out.otherVersions=JSON.stringify(g.list);foreign.push('otherVersions')}}
 return {parts:out,added,copies,conflicts,foreign:[...new Set(foreign)].filter(k=>k!=='_savedAt'&&k!=='appVersion')}}
/* The tamper-evident log is a chain, so the entries of this window are written again after those of the other window.
   A record that both windows know may need one more entry; the page adds it (fcAnLogAppend) when it takes the result over. */
function fcWsMergeLog(B,M,T){const E=x=>x&&Array.isArray(x.entries)?x.entries:[],b=E(B),m=E(M),t=E(T);if(!m.length)return T;if(!t.length)return M;
 const n=b.length,same=!n||(m.length>=n&&m[n-1].hash===b[n-1].hash),L=t.slice();
 if(same)for(const e of m.slice(n)){const x={...e,prev:L.length?L[L.length-1].hash:''};delete x.hash;x.hash=fcAnLogEntryHash(x);L.push(x)}
 return {v:1,entries:L}}
/*fc-engine:end*/
