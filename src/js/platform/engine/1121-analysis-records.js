/*fc-engine:begin*/
/* ===== Analysis records and dataset versions (v1.64): the pure part =====
   Every analysis a page runs is kept as a record: what was run (the methods, through fcRun), when, on which data
   (the dataset and its version, or data typed into the page), its key results, and everything needed to download its
   R script and methods text again. A dataset gets a new version only when an analysis uses it and its content has
   changed since the last version; the last few versions keep a copy of the data so it can be opened again.
   Nothing here touches the page or the saved workspace: the page file beside engine/ does that. */
const FC_AN_MAX=200;               // analysis records kept (the oldest go first)
const FC_AN_SPEC_BYTES=300000;     // the inputs and settings of one analysis, kept so its R script can be made again
const FC_AN_SPEC_TOTAL=12000000;   // all kept inputs together; older records keep their summary only
const FC_DSV_SNAPS=3;              // copies of the data kept per dataset (the newest versions)
const FC_DSV_SNAP_BYTES=2000000;   // a version larger than this keeps its fingerprint only
const FC_DSV_TOTAL=8000000;        // all copies together

/* A 64-bit fingerprint of a text (two 32-bit FNV-1a style hashes), as 16 hex digits. Not cryptographic: it tells
   whether data changed, not who changed it. */
function fcHash(s){s=String(s);let a=0x811c9dc5,b=0x2b992ddf;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a^=c;a=Math.imul(a,0x01000193);b^=c;b=Math.imul(b,0x5bd1e995);b^=b>>>15}
 return (a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0')}
/* What counts as a dataset's content: its variables and values (not its name, description or variable settings) */
function fcDsContent(d){return JSON.stringify({columns:(d&&d.columns)||[],rows:(d&&d.rows)||[]})}
function fcDsHash(d){return fcHash(fcDsContent(d))}

/* The version a dataset is at now: the last version if its content is unchanged, otherwise a new one.
   Returns {versions, entry, added}; versions is a new list (the one given is not changed). */
function fcDsVersionStep(versions,d,at){versions=Array.isArray(versions)?versions:[];const txt=fcDsContent(d),hash=fcHash(txt),id=String(d.id);
 const mine=versions.filter(v=>String(v.ds)===id),last=mine[mine.length-1];
 if(last&&last.hash===hash)return {versions,entry:last,added:false};
 const entry={ds:d.id,name:d.name||'',v:last?last.v+1:1,hash,at,rows:((d&&d.rows)||[]).length,cols:((d&&d.columns)||[]).length};
 if(txt.length<=FC_DSV_SNAP_BYTES)entry.snap=JSON.parse(txt);
 return {versions:fcDsVersionTrim([...versions,entry]),entry,added:true}}
/* Keep the copies of the newest FC_DSV_SNAPS versions of each dataset, and no more than FC_DSV_TOTAL in all */
function fcDsVersionTrim(versions){const keep=new Set(),per={};
 for(let i=versions.length-1;i>=0;i--){const v=versions[i];if(!v.snap)continue;const k=String(v.ds);per[k]=(per[k]||0)+1;if(per[k]<=FC_DSV_SNAPS)keep.add(i)}
 let total=0;for(let i=versions.length-1;i>=0;i--)if(keep.has(i)){total+=JSON.stringify(versions[i].snap).length;if(total>FC_DSV_TOTAL)keep.delete(i)}
 return versions.map((v,i)=>v.snap&&!keep.has(i)?(({snap,...rest})=>rest)(v):v)}
function fcDsVersionsOf(versions,id){return (versions||[]).filter(v=>String(v.ds)===String(id))}

/* One analysis record. o: {id, at, kind, spec, methods (fcRun ids), data ({ds,name,v,hash,how} or null), page} */
function fcAnalysisMake(o){const sp=o.spec||{},checks=(sp.checks||[]).filter(c=>Array.isArray(c)&&Number.isFinite(c[2]));
 let spec=null,specText='';try{specText=JSON.stringify(sp)}catch(e){specText=''}
 if(specText&&specText.length<=FC_AN_SPEC_BYTES)spec=JSON.parse(specText);
 return {id:o.id,at:o.at,kind:o.kind||sp.kind||'',title:sp.title||o.kind||'Analysis',page:o.page||'',
  methods:[...new Set(o.methods||[])],data:o.data||null,
  results:checks.slice(0,6).map(c=>[String(c[0]),c[2]]),nResults:checks.length,
  methodsText:sp.methods&&sp.methods.text?String(sp.methods.text):'',
  specHash:fcHash(specText),spec}}
/* Add a record to the list; the same analysis run again on the same data only moves the earlier record's time.
   Keeps the newest FC_AN_MAX records and FC_AN_SPEC_TOTAL of kept inputs. Returns a new list. */
function fcAnalysisAdd(list,rec){list=Array.isArray(list)?list:[];const last=list[list.length-1];
 const same=last&&last.kind===rec.kind&&last.specHash===rec.specHash&&JSON.stringify(last.data)===JSON.stringify(rec.data);
 let out=same?[...list.slice(0,-1),{...last,at:rec.at,runs:(last.runs||1)+1,...(rec.setup?{setup:rec.setup}:{})}]:[...list,rec];
 if(out.length>FC_AN_MAX)out=out.slice(out.length-FC_AN_MAX);
 let total=0;for(let i=out.length-1;i>=0;i--){if(!out[i].spec)continue;total+=JSON.stringify(out[i].spec).length;if(total>FC_AN_SPEC_TOTAL)out[i]={...out[i],spec:null}}
 return out}
/* Where a record's data stands now. hashNow: the dataset's fingerprint now, or null when the dataset is gone */
function fcAnalysisStatus(rec,hashNow){const d=rec&&rec.data;
 if(!d)return {code:'typed',label:'Data typed or pasted into the page'};
 if(hashNow===null||hashNow===undefined)return {code:'gone',label:d.ds==='meta'?'The effects have been removed':'The dataset has been deleted'};
 if(d.how==='edited')return {code:'edited',label:'Loaded from the dataset, then edited in the page'};
 if(hashNow!==d.hash)return {code:'changed',label:'The data have changed since this analysis'};
 return {code:'same',label:'Data unchanged since this analysis'}}
/*fc-engine:end*/
