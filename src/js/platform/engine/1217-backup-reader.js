/*fc-engine:begin*/
/* ===================== v1.98 — reading a backup file that is cut off, damaged, changed or from another version =====================
   Pure functions; the dialogs are in platform/1218-backup-reader.js.
   A complete file is read with JSON.parse. When that fails, the text is read piece by piece up to the damage, and what was read
   completely is kept. A record that was cut is left out, except the rows of a dataset or the references of a review: these are
   kept with a mark in the name, so that nobody takes them for the whole. */
/* reads JSON as far as it goes: {v, end, ok, path} ; path = where the reading stopped */
function fcJsonPart(t,from){let i=from||0;const path=[];let ok=true;const NUM=/-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null/y,FAIL={};
 const ws=()=>{while(i<t.length){const c=t.charCodeAt(i);if(c===32||c===10||c===13||c===9)i++;else break}};
 const str=()=>{let j=i+1;for(;;){j=t.indexOf('"',j);if(j<0){ok=false;i=t.length;return FAIL}let b=0,k=j-1;while(t.charCodeAt(k)===92){b++;k--}if(b%2===0)break;j++}try{const s=JSON.parse(t.slice(i,j+1));i=j+1;return s}catch(e){ok=false;return FAIL}};
 const val=depth=>{ws();const c=t[i];if(depth>200){ok=false;return FAIL}
  if(c==='"')return str();
  if(c==='{'||c==='['){const arr=c==='[',o=arr?[]:{},close=arr?']':'}';i++;ws();if(t[i]===close){i++;return o}let n=0;
   for(;;){let k=n;if(!arr){ws();if(t[i]!=='"'){ok=false;return o}k=str();if(k===FAIL)return o;ws();if(t[i]!==':'){ok=false;return o}i++}
    path.push(k);const v=val(depth+1);if(v!==FAIL){if(arr)o.push(v);else if(k==='__proto__')Object.defineProperty(o,k,{value:v,enumerable:true,configurable:true,writable:true});else o[k]=v}if(!ok)return o;path.pop();n++;
    ws();if(t[i]===','){i++;continue}if(t[i]===close){i++;return o}ok=false;path.push(k);return o}}
  NUM.lastIndex=i;const m=NUM.exec(t);if(!m||NUM.lastIndex>=t.length||/[\w.+-]/.test(t[NUM.lastIndex])){ok=false;return FAIL}i=NUM.lastIndex;return m[0]==='true'?true:m[0]==='false'?false:m[0]==='null'?null:Number(m[0])};
 const v=val(0);return {v:v===FAIL?undefined:v,end:i,ok,path:ok?[]:path}}
const FC_CUT_MARK=' (incomplete)';
/* takes the piece out of a list, or keeps it marked; path starts at the kind of record. Returns what is said about it */
function fcCutPiece(st,path){const key=path[0],i=path[1];if(typeof key!=='string')return null;const L=st[key],label=stLabel(key);
 if(!Array.isArray(L)){delete st[key];return {label}}
 const r=L[i];if(typeof i!=='number'||r===undefined)return {label};if(!r||typeof r!=='object'){L.pop();return {label}}
 const mark=k=>{r[k]=String(r[k]||'').slice(0,180)+FC_CUT_MARK};
 if(key==='datasets'&&path[2]==='rows'&&Array.isArray(r.columns)&&Array.isArray(r.rows)){if(typeof path[3]==='number'&&r.rows.length>path[3])r.rows.length=path[3];if(r.rows.length&&r.name!==undefined){mark('name');return {label,name:r.name,kept:r.rows.length,unit:'row'}}}
 if(key==='reviews'&&path[2]==='data'&&r.data&&typeof path[3]==='string'){const D=r.data[path[3]];if(Array.isArray(D)){if(typeof path[4]==='number'&&D.length>path[4])D.length=path[4]}else delete r.data[path[3]];if(r.title!==undefined){mark('title');return {label,name:r.title,kept:Array.isArray(r.data.literature)?r.data.literature.length:0,unit:'reference'}}}
 L.length=i;return {label,name:fcWsName(r)||undefined,out:true}}
/* the text of a file → {data} when it is complete; {data, broken:{…}} when a part could be read; {error} when nothing can be used */
function fcBackupRead(text){let t=String(text||'').replace(/^\uFEFF/,'');if(!t.trim())return {error:'empty'};if(/^\s*(?:<|%PDF|PK\x03\x04)/.test(t))return {error:'other'};
 try{const o=JSON.parse(t);return o&&typeof o==='object'?{data:o}:{error:'other'}}catch(e){}
 if(!/^\s*\{/.test(t))return {error:/^[\s\0]*$/.test(t)?'blank':'other'};
 if(/"encrypted"\s*:/.test(t.slice(0,4000)))return {error:'sealed'};
 const P=fcJsonPart(t),o=P.v;if(!o||typeof o!=='object')return {error:'other'};const inState=P.path[0]==='state',own=o.state===undefined&&P.path[0]!=='state',st=own?o:o.state;
 if(o.fieldclassAttachments){if(P.path[0]==='files'&&P.path[1]!==undefined&&o.files)delete o.files[P.path[1]];return {data:o,broken:{cut:true,files:true,piece:null,missing:[],found:[]}}}
 if(!st||typeof st!=='object'||Array.isArray(st))return {error:'nothing'};
 const known=k=>!!FC_WS[k],piece=[];
 if(inState||own){const x=fcCutPiece(st,inState?P.path.slice(1):P.path);if(x)piece.push(x)}else if(P.path[0]==='files'&&o.files&&P.path[1]!==undefined)delete o.files[P.path[1]];
 /* damage in the middle: our files have one line for each kind and each record, and a line break never stands inside a text, so the
    reading can go on at the next record, and at the next kind */
 const tail=t.trimEnd(),cut=!(/^\s*\{\s*\n/.test(t)?/\n\}$/.test(tail):tail.endsWith('}')&&P.end<tail.length),found=[],m=inState||own?(inState?/"state"\s*:\s*\{\r?\n([ \t]+)"/:/^\s*\{\r?\n([ \t]+)"/).exec(t):null;
 if(m){const outer=pos=>{/* the next line that no longer belongs to the list */const r=new RegExp('\\n[ \\t]{0,'+m[1].length+'}[^ \\t\\r\\n]','g');r.lastIndex=pos;const q=r.exec(t);return q?q.index:-1},lost=(k,path)=>{const y=fcCutPiece(st,path);if(y)piece.push(y)},rest=(k,end)=>{const a=new RegExp('\\n'+m[1]+'"'+k+'": ?\\[\\r?\\n([ \\t]+)').exec(t);if(!a||!Array.isArray(st[k]))return end;let pos=end;
    for(;;){const x=t.indexOf('\n'+a[1]+'{',pos),e=outer(pos);if(x<0||e>=0&&e<x)return pos;const Q=fcJsonPart(t,x+1+a[1].length);pos=Math.max(x+1,Q.end);if(Q.v===undefined)continue;st[k].push(Q.v);if(!Q.ok)lost(k,[k,st[k].length-1,...Q.path])}};
  const k0=inState?P.path[1]:P.path[0];let at=k0===undefined?P.end:rest(k0,P.end);const re=new RegExp('\\n'+m[1]+'"([A-Za-z_]\\w*)": ?','g');re.lastIndex=at;let x;
  while((x=re.exec(t))){const k=x[1];if(!known(k)||k in st)continue;const Q=fcJsonPart(t,re.lastIndex);if(Q.v===undefined)continue;st[k]=Q.v;found.push(stLabel(k));let e=Q.end;if(!Q.ok){lost(k,[k,...Q.path]);e=rest(k,Q.end)}re.lastIndex=Math.max(re.lastIndex,e-1)}}
 const n=Object.keys(st).filter(k=>known(k)&&Array.isArray(st[k])&&st[k].length).length;if(!n)return {error:'nothing'};
 const missing=FC_WORKSPACE.filter(x=>x[1]==='list'&&st[x[0]]===undefined&&!(x[3]&&x[3].lazy)).map(x=>x[2]);if(!Array.isArray(st.datasets))st.datasets=[];
 return {data:o,broken:{cut,piece,missing,found,files:!inState&&!own&&P.path[0]==='files'}}}
/* the check value: SHA-256 of the state as compact JSON. Files made before 1.98 have none */
function fcBackupCheckText(st){return JSON.stringify(st)}
/* a > b for version numbers such as 1.96.1 */
function fcVersionAfter(a,b){const p=v=>String(v||'').split('.').map(x=>parseInt(x,10)||0),A=p(a),B=p(b);for(let i=0;i<4;i++){const d=(A[i]||0)-(B[i]||0);if(d)return d>0}return false}
/* automatic backups: beside the newest ones, the last one of each of the 7 latest days with a backup stays. names newest last */
function fcwDaily(names,at,days){const by=new Map();for(const n of names)by.set(at(n).slice(0,10),n);return [...by.entries()].sort((a,b)=>a[0]<b[0]?1:-1).slice(0,days).map(x=>x[1])}
/*fc-engine:end*/
