/*fc-engine:begin*/
/* v1.76 — cells copied from Excel, LibreOffice or Google Sheets: read as a table, numbers cleaned, headings recognised. */
const PB_NA=/^(na|n\/a|nan|nd|null|none|missing|\.|-|–)?$/i;
/* tab-separated text with the quotes that a spreadsheet adds to cells with line breaks, tabs or quotes; empty rows and columns at the end go */
function pbTsv(text){const t=String(text||'').replace(/\r\n?/g,'\n'),R=[[]];let c='',q=false,start=true;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch==='\n'?' ':ch}else if(ch==='"'&&start&&/"(\t|\n|$)/.test(t.slice(i+1))){q=true;start=false}else if(ch==='\t'||ch==='\n'){R[R.length-1].push(c);c='';start=true;if(ch==='\n')R.push([])}else{c+=ch;start=false}}R[R.length-1].push(c);
 let L=R.map(r=>r.map(x=>x.replace(/[\u00a0\u2007\u202f]/g,' ').trim()));while(L.length&&L[L.length-1].every(x=>x===''))L.pop();let w=Math.max(0,fcMax(L.map(r=>{let k=r.length;while(k&&r[k-1]==='')k--;return k})));return L.map(r=>Array.from({length:w},(_,j)=>r[j]??''))}
const pbIsNum=x=>x!==''&&Number.isFinite(Number(x));
/* 1,234 and 1,23,456 are thousands; 12,5 and 0,25 are decimals. When the table holds clear decimals with a comma, all commas in numbers are decimals. */
const PB_TH=/^[+-]?[1-9]\d{0,2}(,\d{2,3})*,\d{3}(\.\d+)?$/,PB_DEC=/^[+-]?(\d+,\d{1,2}|0,\d+|\d{4,},\d+|\d+,\d{4,}|\d+,\d+e[+-]?\d+)$/i;
function pbNums(rows){const minus=x=>/^[\u2212\u2013]\s?[\d.,]+$/.test(x)?'-'+x.slice(1).trim():x,all=rows.map(r=>r.map(minus)),dec=all.some(r=>r.some(x=>PB_DEC.test(x)))&&!all.some(r=>r.some(x=>/^[+-]?\d*\.\d+$/.test(x)||/,\d{3}\./.test(x)));let thousands=0,decimals=0;
 return {rows:all.map(r=>r.map(x=>{if(dec&&/^[+-]?\d+,\d+(?:e[+-]?\d+)?$/i.test(x)){decimals++;return x.replace(',','.')}if(PB_TH.test(x)){thousands++;return x.replace(/,/g,'')}return x})),thousands,decimals}}
/* is the first row a heading? No number in it, and a number below it */
function pbHasHead(rows){return rows.length>1&&rows[0].some(x=>x!=='')&&rows[0].every(x=>!pbIsNum(x))&&!rows[0].every(x=>PB_NA.test(x))&&rows.slice(1).some(r=>r.some(pbIsNum))}
/* the cells of a typed or pasted text, for the note under a box */
/* what divides the columns. “1,5;2,5” is two numbers with decimal commas: when every line has the same number of semicolons and all commas stand inside numbers, it is the semicolon (v2.0) */
function pbSep(L){if(L.some(l=>l.includes('\t')))return '\t';const k=(l,c)=>l.split(c).length-1,semi=L.reduce((a,l)=>a+k(l,';'),0),comma=L.reduce((a,l)=>a+k(l,','),0);if(semi>comma)return ';';if(!comma)return null;const n=k(L[0],';');return n&&L.every(l=>k(l,';')===n&&!/,/.test(l.replace(/\d,(?=\d)/g,'')))?';':','}
function pbGrid(text){const L=String(text||'').replace(/\r/g,'').split('\n').filter(l=>l.trim()&&!l.trim().startsWith('#'));if(!L.length)return [];const s=pbSep(L);return L.map(l=>(s?l.split(s):[l]).map(x=>x.trim()))}
/* v2.4: a table with names of rows whose heading has no cell for them (as R writes it): the heading has one cell fewer than every row below.
   Only when it is certain: each row begins with a name of its own and ends with a number, and the heading does not begin with a word such as Site. */
function pbNoCorner(text,R){const l=String(text||'').replace(/\r/g,'').split('\n').find(x=>x.trim()&&!x.trim().startsWith('#'))||'',n=l.split('\t').length,B=R.slice(1);if(n<2||!l.includes('\t')||B.length<2||!l.split('\t').every(x=>x.trim()&&!pbIsNum(x.trim()))||/^(sites?|plots?|samples?|species|taxon|taxa|famil(y|ies)|genus|names?|id|unit|visit|date|row|code|animal|plant|station|quadrat|transect)\b/i.test(l.trim()))return false;
 return B.every(r=>r.length===n+1&&r[0]!==''&&!pbIsNum(r[0])&&pbIsNum(r[n]))&&new Set(B.map(r=>r[0])).size===B.length}
/* lines of a table for tools that need no heading: the heading is left out */
function pbLines(L){if(L.length<2)return L;const R=L.map(l=>l.split(/\t/).length>1?l.split(/\t/):l.split(/[,;]/)).map(r=>r.map(x=>x.trim()));return R[0].length>1&&pbHasHead([R[0],...R.slice(1)])?L.slice(1):L}
/* a list of values: a first line such as “Plot 1” above the values is a heading, not a value */
function pbListHead(text){const L=String(text||'').replace(/\r/g,'').split('\n').filter(l=>l.trim());if(L.length<2)return null;const h=L[0].trim();if(!/\p{L}/u.test(h)||h.split(/[\t,;]/).some(x=>pbIsNum(x.trim())||PB_NA.test(x.trim()))||/^[<>~]/.test(h)||h.split(/\s+/).filter(pbIsNum).length>1||!L.slice(1).every(l=>/^[\s\d.,;+\-eE\u2212]*$/.test(l)||PB_NA.test(l.trim())||/^\S{1,12}$/.test(l.trim())))return null;return h}
function pbList(text){const h=pbListHead(text),t=String(text||'').replace(/\r/g,'');return h===null?t:t.slice(t.indexOf(h)+h.length)}
/* two columns for two boxes. kind 'two': independent groups, side by side or as group and value; 'pair': values that belong together */
function pbSplit(rows,kind){const head=pbHasHead(rows)?rows[0]:null,B=head?rows.slice(1):rows,w=B.length?B[0].length:0,val=j=>B.map(r=>r[j]),num=j=>{const v=val(j).filter(x=>!PB_NA.test(x));return v.length>0&&v.filter(pbIsNum).length>=v.length/2},N=Array.from({length:w},(_,j)=>j).filter(num);
 if(kind==='two'&&w===2&&N.length===1&&N[0]===1){const G=[...new Set(val(0).filter(x=>x!==''))];if(G.length===2)return {a:B.filter(r=>r[0]===G[0]).map(r=>r[1]).filter(x=>x!==''),b:B.filter(r=>r[0]===G[1]).map(r=>r[1]).filter(x=>x!==''),names:G};return {many:G.length}}
 if(N.length!==2)return N.length<2?null:{cols:N.length};const [a,b]=N.map(val),clean=v=>v.map(x=>x===''?'NA':x);return {a:kind==='two'?a.filter(x=>!PB_NA.test(x)):clean(a),b:kind==='two'?b.filter(x=>!PB_NA.test(x)):clean(b),names:head?N.map(j=>head[j]):null}}
/* a table of counts with or without names of rows and columns */
function pbCounts(text){const t=String(text||'').trim();if(!t)return {M:[]};const byLine=/\n/.test(t),L=t.split(byLine&&!/;/.test(t)?/\n/:/[;\n]/).map(x=>x.trim()).filter(Boolean),tab=/\t/.test(t);let R=(byLine&&!/;/.test(t)?t.replace(/\r/g,'').split('\n').filter(l=>l.trim()):L).map(l=>tab?l.split('\t'):/,/.test(l)?l.split(','):l.trim().split(/\s+/)).map(r=>r.map(x=>x.trim()));let cols=null,names=null;
 if(R.length>1&&R[0].some(x=>x!==''&&!pbIsNum(x))&&R.slice(1).some(r=>r.some(pbIsNum))&&R[0].filter(x=>x!=='').every(x=>!pbIsNum(x)))cols=R.shift();if(R.length&&R.every(r=>!pbIsNum(r[0])&&r[0]!=='')){names=R.map(r=>r[0]);R=R.map(r=>r.slice(1));if(cols&&cols.length>R[0].length)cols=cols.slice(1)}return {M:R.map(r=>r.filter(x=>x!=='').map(Number)),cols:cols&&cols.filter(x=>x!==''),names}}
/*fc-engine:end*/
