/*fc-engine:begin*/
/* ===================== v1.91 — analysis recipes: the pure part =====================
   A recipe is a list of steps taken from the Analysis history. A step keeps its setup: the page and tool, which columns of the dataset it read
   (by name), the settings, and the button that ran it. It never keeps the data. Nothing here touches the page. */
const FC_RC_MAX=50,FC_RC_STEPS=20,FC_RC_RUNS=10,FC_RC_CHECKS=150;
/* the settings that name columns, for the pages that keep their settings in one record. col: one column; cols: a list; keys: the names of an
   object are columns; levels: an object column → value */
const FC_RC_CFG={models:{col:['y','trials','offset'],keys:['roles'],drop:['roles']},mixed:{col:['y','trials','offset','g1','g2','rslope','inter1','inter2'],cols:['preds'],keys:['types'],levels:['refs']},groupchart:{col:['gcol','vcol']},multisite:{}};
const FC_RC_PICK={bio:['sp','cnt','filt'],ms:['site','sp','cnt','grp'],xa:[]};
function fcRcCfgKind(s){return s.page==='biology'?(s.tab==='multisite'?'multisite':''):FC_RC_CFG[s.page]?s.page:''}
/* the roles of a Statistics Lab test that hold a column (a and b are columns in two tests, groups in “two”, and a is an answer in “prop”) */
function fcRcSlCols(p){return Object.keys(p.o||{}).filter(k=>k!=='how'&&k!=='e'&&!(p.key==='two'&&(k==='a'||k==='b'))&&!(p.key==='prop'&&k==='a'))}
/* the columns a step needs, and the values it looks for: {cols:[name], levels:[[column, value]]} */
function fcRcNeeds(s){const cols=[],levels=[],add=c=>{if(typeof c==='string'&&c&&c!=='-1'&&!cols.includes(c))cols.push(c)},lev=(c,v)=>{if(c&&v!==''&&v!=null&&!levels.some(x=>x[0]===c&&x[1]===String(v)))levels.push([c,String(v)])};
 for(const p of s.picks||[]){if(p.fn==='sl'){for(const k of fcRcSlCols(p))[].concat(p.o[k]).forEach(add);if(p.key==='two'&&p.o.how!=='wide'){lev(p.o.g,p.o.a);lev(p.o.g,p.o.b)}if(p.key==='prop')lev(p.o.g,p.o.a);if(p.f&&p.f.col){add(p.f.col);lev(p.f.col,p.f.val)}}
  else for(const k of FC_RC_PICK[p.fn]||[])add(p[k]);if(p.fn==='bio'&&p.filt)lev(p.filt,p.val)}
 for(const f of s.fields||[])if(f.col)add(f.t);
 const C=FC_RC_CFG[fcRcCfgKind(s)],c=s.cfg;if(C&&c){for(const k of C.col||[])add(c[k]);for(const k of C.cols||[])(c[k]||[]).forEach(add);for(const k of C.keys||[])Object.keys(c[k]||{}).forEach(x=>{if(!(C.drop||[]).includes(k)||c[k][x]!=='none')add(x)});for(const k of C.levels||[])Object.entries(c[k]||{}).forEach(([x,v])=>{add(x);lev(x,v)})}
 return {cols,levels}}
function fcRcNeedsAll(steps){const cols=[],levels=[];for(const st of steps){const n=fcRcNeeds(st.setup);n.cols.forEach(c=>{if(!cols.includes(c))cols.push(c)});n.levels.forEach(l=>{if(!levels.some(x=>x[0]===l[0]&&x[1]===l[1]))levels.push(l)})}return {cols,levels}}
/* the same step for a dataset whose columns or groups are called something else. map: {old column: new}, lev: {JSON [old column, old value]: new value} */
function fcRcApply(setup,map,lev){const s=JSON.parse(JSON.stringify(setup)),has=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k),M=c=>typeof c==='string'&&has(map,c)?map[c]:c,V=(c,v)=>{const k=JSON.stringify([c,String(v)]);return has(lev,k)?lev[k]:v};
 for(const p of s.picks||[]){if(p.fn==='sl'){if(p.key==='two'&&p.o.how!=='wide'){p.o.a=V(p.o.g,p.o.a);p.o.b=V(p.o.g,p.o.b)}if(p.key==='prop')p.o.a=V(p.o.g,p.o.a);if(p.f&&p.f.col){p.f.val=V(p.f.col,p.f.val);p.f.col=M(p.f.col)}for(const k of fcRcSlCols(p))p.o[k]=Array.isArray(p.o[k])?p.o[k].map(M):M(p.o[k])}
  else{if(p.fn==='bio'&&p.filt)p.val=V(p.filt,p.val);for(const k of FC_RC_PICK[p.fn]||[])if(p[k])p[k]=M(p[k])}}
 for(const f of s.fields||[])if(f.col)f.t=M(f.t);
 const C=FC_RC_CFG[fcRcCfgKind(s)],c=s.cfg;if(C&&c){for(const k of C.levels||[])c[k]=Object.fromEntries(Object.entries(c[k]||{}).map(([x,v])=>[M(x),V(x,v)]));for(const k of C.col||[])if(c[k]&&c[k]!=='-1')c[k]=M(c[k]);for(const k of C.cols||[])c[k]=(c[k]||[]).map(M);for(const k of C.keys||[])c[k]=Object.fromEntries(Object.entries(c[k]||{}).map(([x,v])=>[M(x),v]))}
 return s}
/* the column of the new dataset that fits a name: the same name, or the same but for capitals, spaces and signs */
function fcRcMatch(name,columns){if(columns.includes(name))return name;const n=x=>String(x).normalize('NFKC').toLowerCase().replace(/[\s_.\-]+/g,''),h=columns.filter(c=>n(c)===n(name));return h.length===1?h[0]:''}
function fcRcChecks(spec){return ((spec&&spec.checks)||[]).filter(c=>Array.isArray(c)&&Number.isFinite(c[2])).slice(0,FC_RC_CHECKS).map(c=>[String(c[0]),c[2]])}
/* Two lists of [name, number] side by side. A name that occurs more than once is matched in order. */
function fcRcCompare(A,B){const key=L=>{const n={};return L.map(([k,v])=>{n['k'+k]=(n['k'+k]||0)+1;return [k,v,k+'\u0000'+n['k'+k]]})},a=key(A||[]),b=key(B||[]),mb=new Map(b.map(x=>[x[2],x])),out=[];
 for(const x of a){const y=mb.get(x[2]);if(!y){out.push({name:x[0],a:x[1],b:null});continue}mb.delete(x[2]);const d=y[1]-x[1],same=Math.abs(d)<=1e-12*Math.max(1,Math.abs(x[1]),Math.abs(y[1]));out.push({name:x[0],a:x[1],b:y[1],d,same})}
 for(const y of mb.values())out.push({name:y[0],a:null,b:y[1]});const both=out.filter(r=>r.a!==null&&r.b!==null);
 return {rows:out,both:both.length,same:both.filter(r=>r.same).length,only:out.length-both.length,identical:out.length>0&&both.length===out.length&&both.every(r=>r.same)}}
/* A recipe from a file or a backup, rebuilt from the parts that are known and nothing else. Returns {recipe} or {error}. */
function fcRcClean(o,id,at){const S=(v,n)=>typeof v==='string'?v.slice(0,n||200):'',num=v=>typeof v==='number'&&Number.isFinite(v)?v:null,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:null,BAD=/^(__proto__|constructor|prototype)$/;
 const plain=(v,d)=>{if(typeof v==='string')return v.slice(0,2000);if(typeof v==='number'||typeof v==='boolean'||v===null)return v;if(d>2)return null;if(Array.isArray(v))return v.slice(0,300).map(x=>plain(x,d+1));if(obj(v))return Object.fromEntries(Object.entries(v).filter(([k])=>!BAD.test(k)).slice(0,300).map(([k,x])=>[k.slice(0,200),plain(x,d+1)]));return null};
 if(!obj(o)||!Array.isArray(o.steps)||!o.steps.length)return {error:'This file is not a FieldClass recipe.'};const steps=[];
 for(const t of o.steps.slice(0,FC_RC_STEPS)){const s=obj(t)&&obj(t.setup);if(!s||!/^(stats|biology|models|mixed|groupchart)$/.test(s.page||'')||!/^[\w-]{1,40}$/.test(t.kind||''))return {error:'This recipe has a step that this version of FieldClass does not know. A newer version may know it.'};
  if(s.run&&!/^[A-Za-z]\w{1,40}\((?:'[\w-]{1,40}')?\)$/.test(s.run))return {error:'This recipe has a step that cannot be run.'};
  const picks=(Array.isArray(s.picks)?s.picks:[]).filter(p=>obj(p)&&/^(sl|xa|bio|ms)$/.test(p.fn)).slice(0,6).map(p=>plain(p,0)).map(p=>p.fn==='sl'?{...p,o:obj(p.o)||{}}:p),fields=(Array.isArray(s.fields)?s.fields:[]).filter(f=>obj(f)&&/^[\w-]{1,60}$/.test(f.k||'')).slice(0,80).map(f=>({k:f.k,...(typeof f.c==='boolean'?{c:f.c}:{v:S(f.v,20000)}),...(typeof f.t==='string'?{t:S(f.t)}:{}),...(f.col===true?{col:true}:{})}));
  steps.push({kind:t.kind,title:S(t.title)||t.kind,setup:{page:s.page,tab:/^\w{1,30}$/.test(s.tab||'')?s.tab:'',sub:Math.max(0,Math.min(20,Math.floor(num(s.sub)||0))),picks,fields,...(obj(s.cfg)?{cfg:plain(s.cfg,0)}:{}),run:s.run||''},ref:(Array.isArray(t.ref)?t.ref:[]).filter(c=>Array.isArray(c)&&num(c[1])!==null).slice(0,FC_RC_CHECKS).map(c=>[S(String(c[0])),c[1]]),refData:S(t.refData)})}
 return {recipe:{id,name:S(o.name,120).trim()||'Recipe',at,app:S(o.app,20),steps,runs:[]}}}
/* what goes into the file: the steps and settings. The numbers of the first run go only with a yes; the data never. */
function fcRcFile(r,withNumbers){return {fieldclassRecipe:1,name:r.name,app:r.app,steps:r.steps.map(t=>({kind:t.kind,title:t.title,setup:t.setup,...(withNumbers?{ref:t.ref,refData:t.refData}:{})}))}}
/*fc-engine:end*/
