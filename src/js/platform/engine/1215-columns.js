/*fc-engine:begin*/
/* ===================== v1.97 — what a column holds: numbers, dates or text; codes for “missing”; tables with columns of different kinds ===================== */
/* −99, −999 … stand for “not measured” in many field sheets. A code is only pointed out when it lies clearly apart from the other values. */
const FC_MISS=[-99,-999,-9999,-99999];
function fcMissCode(v){for(const c of FC_MISS){let n=0,k=0,lo=Infinity,hi=-Infinity;for(const x of v){if(x===c)n++;else if(typeof x==='number'&&x-x===0&&!FC_MISS.includes(x)){k++;if(x<lo)lo=x;if(x>hi)hi=x}}if(n&&k>=2&&lo>c&&(lo>=0||lo-c>hi-lo))return {code:c,n}}return null}
/* the code in a typed or pasted text, and the text with NA in its place. kind: list, groups, table */
const FC_MISS_AT=c=>new RegExp('(^|[\\s,;:])[-\\u2212]'+(-c)+'(?:\\.0+)?(?=$|[\\s,;])','gm');
function fcMissText(text,kind){const t=String(text||'').replace(/\r/g,'');if(!/[-\u2212]99/.test(t))return null;
 if(kind!=='table'){const v=(kind==='groups'?t.split('\n').map(l=>l.replace(/^[^:]*:/,'')).join('\n'):t).split(/[\s,;]+/).filter(Boolean).map(x=>Number(x.replace('\u2212','-'))),m=fcMissCode(v);return m&&{...m,text:t.replace(FC_MISS_AT(m.code),'$1NA')}}
 const G=pbGrid(t),w=Math.max(0,fcMax(G.map(r=>r.length))),at=new Map();for(let j=0;j<w;j++){const m=fcMissCode(G.map(r=>r[j]===undefined||r[j]===''?NaN:Number(r[j])));if(m)at.set(j,m)}if(!at.size)return null;
 const s=pbSep(t.split('\n').filter(l=>l.trim()&&!l.trim().startsWith('#')));let n=0;const out=t.split('\n').map(l=>{if(!l.trim()||l.trim().startsWith('#'))return l;return (s?l.split(s):[l]).map((x,j)=>{const m=at.get(j);if(!m||x.trim()===''||Number(x)!==m.code)return x;n++;return x.replace(x.trim(),'NA')}).join(s||'')}).join('\n');
 return {code:[...at.values()][0].code,n,text:out}}
/* one column of a dataset: its type, the cells that do not fit, and what probably means “missing” */
function fcColumnType(vals){const v=[],na=[];for(const x of vals){const s=String(x??'').trim();if(s==='')continue;if(PB_NA.test(s))na.push(s);else v.push(s)}const n=v.length;if(!n)return {type:'text',bad:[],na:0};
 const num=v.filter(pbIsNum),zero=num.some(x=>/^[+-]?0\d/.test(x));/* 007 is a code, not a number */
 if(num.length&&!zero&&(num.length===n||n>=5&&num.length>=.8*n)){const m=fcMissCode(num.map(Number));return {type:'number',bad:v.filter(x=>!pbIsNum(x)),na:na.length,naText:na[0]||'',miss:m}}
 const day=x=>{const m=/^(\d{4})-(\d{2})-(\d{2})(?: \d{2}:\d{2}(?::\d{2})?)?$/.exec(x);if(!m)return false;const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));return d.getUTCMonth()===+m[2]-1&&d.getUTCDate()===+m[3]};
 if(v.every(day))return {type:'date',bad:[],na:0};return {type:'text',bad:[],na:0}}
/* a table that is pasted into a box for one list, two lists or groups: the columns, and whether the user must say which ones are meant */
const PB_ID=/^(id|no|nr|sl|serial|s|sample|year|row|index)([\s_.-]*(id|no|nr|number|code))?\.?$|[a-z][\s_-]id$|(ID|Id)$/;
/* a group may be called “None”: only an empty cell or NA is no group */
const PB_NOG=/^(na|n\/a|nan|null|\.|-|–)?$/i;
function pbColumns(rows){const head=pbHasHead(rows)?rows[0]:null,B=head?rows.slice(1):rows,w=B.length?B[0].length:0;return Array.from({length:w},(_,j)=>{const v=B.map(r=>r[j]).filter(x=>!PB_NA.test(x)),k=v.filter(pbIsNum).length,name=head&&head[j]||'Column '+(j+1);return {j,name,num:v.length>0&&k>=v.length/2,n:B.filter(r=>!PB_NOG.test(r[j])).length,k,levels:new Set(B.map(r=>r[j]).filter(x=>!PB_NOG.test(x))).size,id:!!head&&(PB_ID.test(name)||PB_ID.test(name.toLowerCase()))}})}
function pbMixed(rows,kind){const C=pbColumns(rows);if(C.length<2)return null;const text=C.filter(c=>!c.num&&c.n),num=C.filter(c=>c.num);if(!num.length)return null;let ask=false;
 if(kind==='groups')ask=text.some(c=>c.j>0)||num.some(c=>c.id)||C.length>2&&text.some(c=>c.levels>1&&c.levels<=c.n/2);
 else if(kind==='list')ask=text.length>0||pbHasHead(rows);
 else ask=true;
 if(!ask)return null;const cat=C.filter(c=>c.levels>1&&c.levels<=Math.max(2,Math.min(60,c.n/2))&&!(c.num&&c.id)),best=cat.filter(c=>!c.num);
 return {cols:C,num,cat:[...best,...cat.filter(c=>c.num)]}}
/* the two columns that were chosen → the groups with their values */
function pbLong(rows,v,g){const B=pbHasHead(rows)?rows.slice(1):rows,m=new Map();let left=0;for(const r of B){if(PB_NOG.test(r[g])||!pbIsNum(r[v])){left++;continue}if(!m.has(r[g]))m.set(r[g],[]);m.get(r[g]).push(r[v])}return {groups:[...m],left}}
/*fc-engine:end*/
