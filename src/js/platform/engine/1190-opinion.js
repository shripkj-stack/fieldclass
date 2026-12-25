/*fc-engine:begin*/
/* v1.83 Opinions of users: the questions, a short code that holds the answers, and the summary of many answers. Pure functions.
   The ten statements are the System Usability Scale (Brooke 1996), with "FieldClass" in place of "this system". */
const OP_ROLES=[['teacher','Teacher'],['researcher','Researcher'],['student','Student'],['other','Other']];
const OP_DEV=[['computer','Computer'],['touch','Touch screen or tablet'],['phone','Phone']];
const OP_SUS=['I think that I would like to use FieldClass frequently.','I found FieldClass unnecessarily complex.','I thought FieldClass was easy to use.','I think that I would need the support of a technical person to be able to use FieldClass.','I found the various functions in FieldClass were well integrated.','I thought there was too much inconsistency in FieldClass.','I would imagine that most people would learn to use FieldClass very quickly.','I found FieldClass very cumbersome to use.','I felt very confident using FieldClass.','I needed to learn a lot of things before I could get going with FieldClass.'];
const OP_OK=[['y','Yes'],['p','Partly'],['n','No']];
/* 0 to 100; only when all ten are answered */
function opSus(q){if(!Array.isArray(q)||q.length!==10||q.some(v=>!(v>=1&&v<=5)))return null;return q.reduce((s,v,i)=>s+(i%2?5-v:v-1),0)*2.5}
/* answers in the right shape, whatever the file held */
function opClean(o){if(!o||typeof o!=='object')return null;const S=(v,n)=>String(v??'').slice(0,n),one=(v,L)=>L.some(x=>x[0]===v)?v:'',n5=v=>Number.isInteger(v)&&v>=1&&v<=5?v:0,u={};
 if(o.u&&typeof o.u==='object')Object.keys(o.u).slice(0,120).forEach(k=>{if(!/^[a-z]:[A-Za-z0-9]{1,20}$/.test(k))return;const a=Array.isArray(o.u[k])?o.u[k]:[];u[k]=[one(a[0],OP_OK),n5(a[1]),n5(a[2])]});
 return {i:/^[a-z0-9]{6,24}$/.test(o.i)?o.i:'',v:/^\d{1,3}\.\d{1,3}$/.test(o.v)?o.v:'',t:/^\d{4}-\d\d-\d\d$/.test(o.t)?o.t:'',r:one(o.r,OP_ROLES),d:one(o.d,OP_DEV),s:S(o.s,80),u,q:Array.from({length:10},(_,i)=>n5(Array.isArray(o.q)?o.q[i]:0)),h:S(o.h,1000),m:S(o.m,1000),c:o.c===1||o.c===true?1:0}}
/* the code: one line, without the two free texts (they have cells of their own) */
function opCode(a){const {h,m,...r}=a;return 'FCO1:'+JSON.stringify(r)}
function opDecode(s){const t=String(s||'').trim();if(!t.startsWith('FCO1:')||t.length>9000)return null;try{return opClean(JSON.parse(t.slice(5)))}catch(e){return null}}
const OP_COLS=['About you','Parts used','Usability','What was hardest','What is missing','Use in a publication','Code'];
function opName(L,k){return L.find(x=>x[0]===k)?.[1]||''}
/* the text of every column: for Excel, and to fill in the online form */
function opRow(a,label){const z=opSus(a.q);return [[opName(OP_ROLES,a.r),a.s,opName(OP_DEV,a.d),'FieldClass '+a.v].filter(Boolean).join('; '),Object.keys(a.u).map(k=>{const [w,x,y]=a.u[k];return `${label(k)} (${[w&&'works: '+opName(OP_OK,w).toLowerCase(),x&&'useful '+x,y&&'easy '+y].filter(Boolean).join(', ')||'used'})`}).join('; '),z===null?'':`${z} of 100 (${a.q.join(' ')})`,a.h,a.m,a.c?'Yes':'No',opCode(a)]}
/* rows of a sheet (arrays) → answers; the texts are found by the names of their columns */
function opFromRows(rows){const out=[];let H=[];(rows||[]).forEach(r=>{if(!Array.isArray(r))return;const i=r.findIndex(c=>typeof c==='string'&&c.trim().startsWith('FCO1:'));if(i<0){if(r.some(c=>String(c??'').trim()==='Code'))H=r.map(c=>String(c??'').trim());return}const a=opDecode(r[i]);if(!a)return;const g=n=>{const k=H.indexOf(n);return k<0?'':String(r[k]??'').slice(0,1000)};a.h=g('What was hardest');a.m=g('What is missing');out.push(a)});return out}
/* the last answer of each person counts */
function opMerge(L){const M=new Map();L.forEach((a,k)=>{const id=a.i||'x'+k;M.delete(id);M.set(id,a)});return [...M.values()]}
function opMean(v){const x=v.filter(Number.isFinite),n=x.length;if(!n)return {n:0,m:NaN,sd:NaN};const m=x.reduce((s,y)=>s+y,0)/n;return {n,m,sd:n>1?Math.sqrt(x.reduce((s,y)=>s+(y-m)**2,0)/(n-1)):NaN}}
function opSummary(L,tcrit){const sus=A=>{const z=opMean(A.map(a=>opSus(a.q)).filter(v=>v!==null));if(z.n>2){const h=tcrit(z.n-1)*z.sd/Math.sqrt(z.n);z.lo=Math.max(0,z.m-h);z.hi=Math.min(100,z.m+h)}return z},P={};
 L.forEach(a=>Object.keys(a.u).forEach(k=>{const p=P[k]||(P[k]={k,n:0,y:0,w:0,use:[],easy:[]}),[w,x,y]=a.u[k];p.n++;if(w){p.w++;if(w==='y')p.y++}if(x)p.use.push(x);if(y)p.easy.push(y)}));
 return {n:L.length,sus:sus(L),roles:OP_ROLES.map(([k,l])=>{const A=L.filter(a=>a.r===k);return {l,n:A.length,sus:sus(A)}}).filter(r=>r.n),parts:Object.values(P).map(p=>({k:p.k,n:p.n,w:p.w,y:p.y,use:opMean(p.use).m,easy:opMean(p.easy).m})).sort((a,b)=>b.n-a.n)}}
/*fc-engine:end*/
