/*fc-engine:begin*/
/* Computation from 002-v1-48-ris-and-bibtex.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.48 — RIS and BibTeX ===================== */
function refKey(r){const d=litNormDOI(r.doi);if(/^10\.\d{4,}\//.test(d))return 'doi:'+d;const t=litNormTitle(r.title);return t.length>=15?'ty:'+t+'|'+String(r.year||'').trim():null}
function refParseRIS(text){const out=[];let cur=null,last=null;
 const push=()=>{if(cur&&(cur.title||cur.doi))out.push(cur);cur=null};
 String(text).replace(/^﻿/,'').split(/\r?\n/).forEach(line=>{const m=line.match(/^([A-Z][A-Z0-9])  ?- ?(.*)$/);
  if(!m){if(cur&&last&&line.trim())cur['_'+last]=(cur['_'+last]||'')+' '+line.trim();return}
  const tag=m[1],v=m[2].trim();last=tag;
  if(tag==='TY'){push();cur={author:[],keywords:[],editor:[],type:refType(v)};return}
  if(!cur)cur={author:[],keywords:[],editor:[]};
  if(tag==='ER'){push();last=null;return}
  if(tag==='AU'||tag==='A1'){if(v)cur.author.push(v);return}
  if(tag==='A2'||tag==='ED'){if(v)cur.editor.push(v);return}
  {const k={VL:'volume',IS:'issue',SP:'sp',EP:'ep',PB:'publisher',CY:'place'}[tag];if(k){if(!cur[k])cur[k]=v;return}}
  if((tag==='TI'||tag==='T1')&&!cur.title){cur.title=v;return}
  if(['PY','Y1','DA','Y2'].includes(tag)&&!cur.year){const y=v.match(/\d{4}/);if(y)cur.year=y[0];return}
  if(['JO','JF','T2','JA','J2','BT'].includes(tag)&&!cur.journal){cur.journal=v;return}
  if(tag==='DO'&&!cur.doi){cur.doi=litNormDOI(v);return}
  if(tag==='UR'&&!cur.doi){const d=v.match(/doi\.org\/(10\.\S+)/i);if(d)cur.doi=d[1];else if(!cur.url)cur.url=v;return}
  if((tag==='AB'||tag==='N2')&&!cur.abstract){cur.abstract=v;return}
  if(tag==='KW'){if(v)cur.keywords.push(v);return}
  if(tag==='DB'||tag==='DP'){if(!cur.source)cur.source=v;return}});
 push();return out.map(r=>({author:r.author.join('; '),year:r.year||'',title:(r.title||'')+(r._TI||r._T1||''),journal:r.journal||'',doi:r.doi||'',abstract:(r.abstract||'')+(r._AB||r._N2||''),keywords:r.keywords.join('; '),source:r.source||'',url:r.url||'',type:r.type||'article',volume:r.volume||'',issue:r.issue||'',pages:r.sp?r.sp+(r.ep&&!/[-–]/.test(r.sp)?'-'+r.ep:''):'',publisher:r.publisher||'',place:r.place||'',editor:r.editor.join('; ')}))}
function refBibClean(v){return String(v||'').replace(/\\&/g,'&').replace(/\\%/g,'%').replace(/\\_/g,'_').replace(/\\#/g,'#').replace(/\\\$/g,'$')
 .replace(/\{\\(['`^"~=.uvHc])\s*\{?([A-Za-z])\}?\}/g,(m,a,c)=>refBibAccent(a,c)).replace(/\\(['`^"~=.uvHc])\s*\{?([A-Za-z])\}?/g,(m,a,c)=>refBibAccent(a,c))
 .replace(/\\textendash\{?\}?|--/g,'–').replace(/\\textemdash\{?\}?|---/g,'—').replace(/\\[a-zA-Z]+\s?/g,'').replace(/[{}]/g,'').replace(/\s+/g,' ').trim()}
function refBibAccent(a,c){const map={"'":'́','`':'̀','^':'̂','"':'̈','~':'̃','=':'̄','.':'̇','u':'̆','v':'̌','H':'̋','c':'̧'};return (c+(map[a]||'')).normalize('NFC')}
function refParseBib(text){const s=String(text).replace(/^﻿/,''),out=[];let i=0;
 while(true){const at=s.indexOf('@',i);if(at<0)break;const m=s.slice(at).match(/^@\s*([A-Za-z]+)\s*([({])/);if(!m){i=at+1;continue}
  const type=m[1].toLowerCase(),open=m[2],close=open==='{'?'}':')';let j=at+m[0].length,depth=1,start=j;
  while(j<s.length&&depth>0){const c=s[j];if(c==='{'||(open==='('&&c==='('))depth++;else if(c==='}'||(open==='('&&c===')'))depth--;j++}
  const body=s.slice(start,j-1);i=j;if(['comment','string','preamble'].includes(type))continue;
  const comma=body.indexOf(',');if(comma<0)continue;let rest=body.slice(comma+1),f={};
  let k=0;while(k<rest.length){const nm=rest.slice(k).match(/^\s*([A-Za-z][\w-]*)\s*=\s*/);if(!nm){const nx=rest.indexOf(',',k);if(nx<0)break;k=nx+1;continue}
   k+=nm[0].length;let val='';const c=rest[k];
   if(c==='{'){let d=1,p=k+1;while(p<rest.length&&d>0){if(rest[p]==='{')d++;else if(rest[p]==='}')d--;p++}val=rest.slice(k+1,p-1);k=p}
   else if(c==='"'){let p=k+1,d=0;while(p<rest.length&&!(rest[p]==='"'&&d===0&&rest[p-1]!=='\\')){if(rest[p]==='{')d++;else if(rest[p]==='}')d--;p++}val=rest.slice(k+1,p);k=p+1}
   else{const mm=rest.slice(k).match(/^[^,]*/);val=mm[0].trim();k+=mm[0].length}
   f[nm[1].toLowerCase()]=val;const nx=rest.indexOf(',',k);k=nx<0?rest.length:nx+1}
  const auth=refBibClean(f.author||f.editor||'').split(/\s+and\s+/i).map(x=>x.trim()).filter(Boolean);
  const yr=(f.year||f.date||'').match(/\d{4}/);
  out.push({author:auth.join('; '),year:yr?yr[0]:'',title:refBibClean(f.title),journal:refBibClean(f.journal||f.journaltitle||f.booktitle||''),type:refType(type),volume:refBibClean(f.volume),issue:refBibClean(f.number||f.issue),pages:refBibClean(f.pages),publisher:refBibClean(f.publisher||f.school||f.institution||f.organization||''),place:refBibClean(f.address||f.location||''),editor:f.author?refBibClean(f.editor||'').split(/\s+and\s+/i).filter(Boolean).join('; '):'',doi:litNormDOI(refBibClean(f.doi||'')),abstract:refBibClean(f.abstract),keywords:refBibClean(f.keywords||f.keyword||'').split(/\s*[;,]\s*/).filter(Boolean).join('; '),source:'',url:refBibClean(f.url||'')})}
 return out.filter(r=>r.title||r.doi)}
/* export */
function refAuthors(a){const t=String(a||'').trim();if(!t)return [];return t.includes(';')?t.split(/\s*;\s*/).filter(Boolean):t.split(/\s+and\s+/i).filter(Boolean)}
function refBibEsc(v){let t=String(v||'').replace(/[\r\n]+/g,' ').replace(/([&%$#_])/g,'\\$1');let d=0;for(const c of t){if(c==='{')d++;else if(c==='}'){if(d===0){t=t.replace(/[{}]/g,'');d=0;break}d--}}if(d!==0)t=t.replace(/[{}]/g,'');return t}
function csvFromObjects(arr,keys){let rows=[keys,...arr.map(o=>keys.map(k=>o[k]??''))];return rows.map(row=>row.map(csvCell).join(',')).join('\r\n')}
function parseCSV(text,sep=','){let out=[],row=[],val='',q=false;for(let i=0;i<text.length;i++){let c=text[i];if(q){if(c==='\"'&&text[i+1]==='\"'){val+='\"';i++}else if(c==='\"')q=false;else val+=c}else{if(c==='\"')q=true;else if(c===sep){row.push(val);val=''}else if(c==='\r'&&(i+1===text.length||text[i+1]==='\n'))continue;else if(c==='\n'){row.push(val);out.push(row);row=[];val=''}else val+=c}}row.push(val);if(row.some(x=>x!==''))out.push(row);return out}
/* v1.47: CSV files from Excel in many regional settings use semicolons (and decimal commas), and some exports use tabs */
var FC_CSV_LAST={sep:',',dec:0};
function csvDetectSep(text){const lines=String(text).split(/\r?\n/).filter(l=>l.trim()).slice(0,20);const count=(l,ch)=>{let n=0,q=false;for(const c of l){if(c==='"')q=!q;else if(!q&&c===ch)n++}return n};
 const score=ch=>{const c=lines.map(l=>count(l,ch));if(!c.length||!c[0])return 0;const same=c.filter(x=>x===c[0]).length/c.length;return c[0]*(same>=0.8?2:1)};
 const sc={',':score(','),';':score(';'),'\t':score('\t')};return Object.entries(sc).sort((a,b)=>b[1]-a[1])[0][1]>0?Object.entries(sc).sort((a,b)=>b[1]-a[1])[0][0]:','}
function parseCSVFile(text){const sep=csvDetectSep(text);let rows=parseCSV(text,sep),dec=0;
 if(sep===';')rows=rows.map(r=>r.map(v=>{const t=String(v).trim();if(/^[-+]?\d+,\d+(?:e[-+]?\d+)?$/i.test(t)){dec++;return t.replace(',','.')}return v}));
 rows=rows.map(r=>r.map(v=>typeof v==='string'&&/^'+(?:[\s\u00a0\u3000\ufeff]*[=+\-@\uff1d\uff0b\uff0d\uff20]|[\t\r\n])/.test(v)?v.slice(1):v));
 FC_CSV_LAST={sep,dec};return rows}
function csvSepNote(){const f=FC_CSV_LAST;if(f.sep===',')return '';return ` The file was read as ${f.sep===';'?'semicolon':'tab'}-separated${f.dec?`; ${f.dec} decimal comma${f.dec===1?' was':'s were'} changed to decimal points`:''}.`}
/* v1.48: a text cell that starts with = + - @ (or a tab or return) is opened by Excel as a formula; prefix it with ' so it stays text. Numbers such as -5 or +2.5e3 are left alone. */
function csvSafeText(v){const t=String(v??'');/* a text that begins with ' and one of these signs gets one more, since the import takes one away */if(/^'+(?:[\s\u00a0\u3000\ufeff]*[=+\-@\uff1d\uff0b\uff0d\uff20]|[\t\r\n])/.test(t))return "'"+t;if(typeof v==='number'||!/^[\s\u00a0\u3000\ufeff]*[=+\-@\uff1d\uff0b\uff0d\uff20]|^[\t\r\n]/.test(t))return t;if(/^\s*[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?\s*$/.test(t))return t;return "'"+t}
function csvCell(v){return '"'+csvSafeText(v).replace(/"/g,'""')+'"'}
function csvRow(line){return parseCSV(String(line??''))[0]||[]}
function safeUrl(u){u=String(u||'').trim();return /^https?:\/\//i.test(u)?u:''}
function fmtP(p){return !Number.isFinite(p)?'—':p<0.0001?'< 0.0001':p.toFixed(4)}
function parseNumList(text){return pbList(text).split(/[\s,;]+/).filter(t=>t!=='').map(Number).filter(v=>Number.isFinite(v))}
/* v1.47: entries that are not numbers are reported, and paired boxes stay aligned */
function numTokens(text){return pbList(text).split(/[\s,;]+/).filter(t=>t!=='')}
function numIsFin(t){return t!==''&&Number.isFinite(Number(t))}
function numQ(list){const u=[...new Set(list)];return u.slice(0,5).map(t=>'“'+esc(String(t).slice(0,20))+'”').join(', ')+(u.length>5?` and ${u.length-5} more`:'')}
/* one entry per pair in both boxes: a pair with a missing or non-numeric entry is left out; if the boxes differ in length and contain non-numbers, the pairing is unknown */
function pairAlign(ta,tb){const A=numTokens(ta),B=numTokens(tb),bad=[...A,...B].filter(t=>!numIsFin(t));
 if(!bad.length)return {x:A.map(Number),y:B.map(Number),dropped:0,err:''};
 if(A.length!==B.length)return {x:[],y:[],dropped:0,bad,err:`Some entries are not numbers (${numQ(bad)}), and the two boxes have different numbers of entries (${A.length} and ${B.length}), so FieldClass cannot tell which values belong together. Give every pair one entry in each box, writing NA for a missing value.`};
 const x=[],y=[];let d=0;A.forEach((a,i)=>{if(numIsFin(a)&&numIsFin(B[i])){x.push(+a);y.push(+B[i])}else d++});return {x,y,dropped:d,bad,err:''}}
const NUM_PAIRS={pr1:['pr1','pr2',0],pr2:['pr1','pr2',1],corrx:['corrx','corry',0],corry:['corrx','corry',1]};
/* the notes shown above a result */
function numDecimalCommaNote(text){return /\d,\d/.test(String(text||''))&&/;/.test(String(text||''))?`<div class="notice warn">Commas separate values, so <b>12,4</b> is read as two values (12 and 4). If you meant decimals, write them with a point (12.4).</div>`:''}
function tCrit(df,level=0.95){return metaTcrit(1-(1-level)/2,df)}
function statMean(a){return a.reduce((s,x)=>s+x,0)/a.length}
function statVar(a){let m=statMean(a);return a.length>1?a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-1):NaN}
function erfApprox(x){let sign=x<0?-1:1;x=Math.abs(x);let t=1/(1+0.3275911*x);let y=1-((((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t)*Math.exp(-x*x);return sign*y}
function logGamma(z){let c=[676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];if(z<.5)return Math.log(Math.PI)-Math.log(Math.sin(Math.PI*z))-logGamma(1-z);z-=1;let x=.99999999999980993;for(let i=0;i<c.length;i++)x+=c[i]/(z+i+1);let t=z+c.length-.5;return .5*Math.log(2*Math.PI)+(z+.5)*Math.log(t)-t+Math.log(x)}
function betaCF(a,b,x){let qab=a+b,qap=a+1,qam=a-1,c=1,d=1-qab*x/qap;if(Math.abs(d)<1e-30)d=1e-30;d=1/d;let h=d;for(let m=1;m<=200;m++){let m2=2*m,aa=m*(b-m)*x/((qam+m2)*(a+m2));d=1+aa*d;if(Math.abs(d)<1e-30)d=1e-30;c=1+aa/c;if(Math.abs(c)<1e-30)c=1e-30;d=1/d;h*=d*c;aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2));d=1+aa*d;if(Math.abs(d)<1e-30)d=1e-30;c=1+aa/c;if(Math.abs(c)<1e-30)c=1e-30;d=1/d;let del=d*c;h*=del;if(Math.abs(del-1)<3e-14)break}return h}
function ibeta(x,a,b){if(x<=0)return 0;if(x>=1)return 1;let bt=Math.exp(logGamma(a+b)-logGamma(a)-logGamma(b)+a*Math.log(x)+b*Math.log1p(-x));return x<(a+1)/(a+b+2)?bt*betaCF(a,b,x)/a:1-bt*betaCF(b,a,1-x)/b}
function tCDF(t,df){let x=df/(df+t*t),v=.5*ibeta(x,df/2,.5);return t>=0?1-v:v}
function tP(t,df){if(!Number.isFinite(t))return Number.isNaN(t)?NaN:0;return Math.min(1,ibeta(df/(df+t*t),df/2,.5))}
function gammaP(a,x){if(x<=0)return 0;let lnPre=-x+a*Math.log(x)-logGamma(a);if(x<a+1){let ap=a,sum=1/a,del=sum;for(let n=1;n<10000;n++){ap++;del*=x/ap;sum+=del;if(Math.abs(del)<Math.abs(sum)*1e-15)break}return Math.min(1,sum*Math.exp(lnPre))}let b=x+1-a,c=1/1e-300,d=1/b,h=d;for(let i=1;i<10000;i++){let an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-300)d=1e-300;c=b+an/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;let del=d*c;h*=del;if(Math.abs(del-1)<1e-15)break}return Math.max(0,1-Math.exp(lnPre)*h)}
function gammaQ(a,x){if(x<=0)return 1;if(x<a+1)return 1-gammaP(a,x);let lnPre=-x+a*Math.log(x)-logGamma(a),b=x+1-a,c=1/1e-300,d=1/b,h=d;for(let i=1;i<10000;i++){let an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-300)d=1e-300;c=b+an/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;let del=d*c;h*=del;if(Math.abs(del-1)<1e-15)break}return Math.exp(lnPre)*h}
function chiCDF(x,k){return x<=0?0:gammaP(k/2,x/2)}
function fCDF(x,d1,d2){if(x<=0)return 0;return ibeta((d1*x)/(d1*x+d2),d1/2,d2/2)}
function fSurv(x,d1,d2){if(x<=0)return 1;if(!Number.isFinite(x))return 0;return ibeta(d2/(d2+d1*x),d2/2,d1/2)}
function fmt(x){return Number.isFinite(x)?x.toFixed(4):'—'}
/* ---- Statistics Lab: pure calculation functions (also used by the Validation page) ---- */
function statQuantile(sorted,p){let n=sorted.length,z=(n-1)*p,lo=Math.floor(z),hi=Math.ceil(z);return sorted[lo]+(sorted[hi]-sorted[lo])*(z-lo)}
function statDescribe(x){let a=x.slice().sort((p,q)=>p-q),n=a.length,m=statMean(a),v=statVar(a),sd=Math.sqrt(v),se=sd/Math.sqrt(n),tc=tCrit(n-1);return {n,mean:m,median:statQuantile(a,.5),sd,variance:v,se,lo:m-tc*se,hi:m+tc*se,min:a[0],q1:statQuantile(a,.25),q3:statQuantile(a,.75),iqr:statQuantile(a,.75)-statQuantile(a,.25),max:a[n-1],cv:m!==0?sd/Math.abs(m)*100:NaN}}
function statTTest(a,b,method='welch'){let n1=a.length,n2=b.length,m1=statMean(a),m2=statMean(b),v1=statVar(a),v2=statVar(b),df,se;if(method==='student'){let sp=((n1-1)*v1+(n2-1)*v2)/(n1+n2-2);se=Math.sqrt(sp*(1/n1+1/n2));df=n1+n2-2}else{let A=v1/n1,B=v2/n2;se=Math.sqrt(A+B);df=(A+B)**2/(A*A/(n1-1)+B*B/(n2-1))}if(!(se>0))return {n1,n2,m1,m2,v1,v2,se:0,df,error:'Both groups have zero variance (every value is the same); the t-test is undefined.'};let t=(m1-m2)/se,tc=tCrit(df),pooled=Math.sqrt(((n1-1)*v1+(n2-1)*v2)/(n1+n2-2)),d=(m1-m2)/pooled,J=hedgesJ(n1+n2-2),g=J*d,seg=Math.sqrt((n1+n2)/(n1*n2)+g*g/(2*(n1+n2)));return {n1,n2,m1,m2,v1,v2,se,df,t,p:tP(t,df),diff:m1-m2,lo:m1-m2-tc*se,hi:m1-m2+tc*se,d,g,gLo:g-META_Z[95]*seg,gHi:g+META_Z[95]*seg}}
function statCorr(x,y){let n=x.length,mx=statMean(x),my=statMean(y),sx=Math.sqrt(x.reduce((s,v)=>s+(v-mx)**2,0)),sy=Math.sqrt(y.reduce((s,v)=>s+(v-my)**2,0));if(!sx||!sy)return {error:'Correlation undefined: one variable has zero variance.'};let r=x.reduce((s,v,i)=>s+(v-mx)*(y[i]-my),0)/(sx*sy);r=Math.max(-1,Math.min(1,r));let t=Math.abs(r)===1?Infinity*Math.sign(r):r*Math.sqrt((n-2)/(1-r*r)),lo=NaN,hi=NaN;if(n>3&&Math.abs(r)<1){let z=Math.atanh(r),sez=1/Math.sqrt(n-3);lo=Math.tanh(z-META_Z[95]*sez);hi=Math.tanh(z+META_Z[95]*sez)}return {n,r,t,df:n-2,p:tP(t,n-2),lo,hi}}
function statAnova(groups){let N=groups.reduce((s,a)=>s+a.length,0),grand=groups.flat().reduce((s,v)=>s+v,0)/N,M=groups.map(statMean),ssB=groups.reduce((s,a,i)=>s+a.length*(M[i]-grand)**2,0),ssW=groups.reduce((s,a,i)=>s+a.reduce((z,v)=>z+(v-M[i])**2,0),0),df1=groups.length-1,df2=N-groups.length;if(!(ssW>0))return {error:'Within-group variance is zero; F is undefined.'};let msW=ssW/df2,F=(ssB/df1)/msW;return {N,ssB,ssW,df1,df2,F,p:fSurv(F,df1,df2),eta2:ssB/(ssB+ssW),omega2:Math.max(0,(ssB-df1*msW)/(ssB+ssW+msW))}}
function statChi(rows){let nr=rows.length,nc=rows[0].length,rt=rows.map(r=>r.reduce((s,v)=>s+v,0)),ct=Array(nc).fill(0);rows.forEach(r=>r.forEach((v,j)=>ct[j]+=v));let N=rt.reduce((s,v)=>s+v,0);if(rt.some(v=>v===0)||ct.some(v=>v===0))return {error:'At least one row or column total is zero, so expected counts are zero and χ² is undefined. Remove empty rows/columns.'};let chi=0,expected=[];rows.forEach((r,i)=>r.forEach((v,j)=>{let e=rt[i]*ct[j]/N;expected.push(e);chi+=(v-e)**2/e}));let df=(nr-1)*(nc-1);return {N,chi,df,p:chiSurvival(chi,df),minE:fcMin(expected),lowE:expected.filter(e=>e<5).length,V:Math.sqrt(chi/(N*Math.min(nr-1,nc-1)))}}
function hedgesJ(df){return Math.exp(logGamma(df/2)-Math.log(Math.sqrt(df/2))-logGamma((df-1)/2))}
function fmtMeta(x){return Number.isFinite(x)?Number(x).toFixed(2):'—'}
const META_RATIO_MEASURES=['logOR','logRR','logRRmean','logChoice'];
const META_Z={90:1.6448536269514722,95:1.959963984540054,99:2.5758293035489004};
function metaLevel(z){z=Number(z);return Math.abs(z-1.645)<0.01?90:Math.abs(z-2.576)<0.01?99:95}
function metaBT(v,exp){return exp?Math.exp(v):v}
function metaEffect(m,r){let yi,vi,raw;
 if(m==='logOR'||m==='logRR'){let {e1,n1,e0,n0}=r;if(![e1,n1,e0,n0].every(Number.isFinite)||n1<=0||n0<=0||e1<0||e0<0||e1>n1||e0>n0)return {error:'Check events and totals: events must be between 0 and total, with positive totals.'};let a=e1,b=n1-e1,c=e0,d=n0-e0,cc=(a===0||b===0||c===0||d===0);if(cc){a+=.5;b+=.5;c+=.5;d+=.5}if(m==='logOR'){yi=Math.log((a*d)/(b*c));vi=1/a+1/b+1/c+1/d}else{yi=Math.log((a/(a+b))/(c/(c+d)));vi=1/a-1/(a+b)+1/c-1/(c+d)}raw={events_t:e1,total_t:n1,events_c:e0,total_c:n0,continuity_correction:cc?0.5:0}}
 else if(m==='MD'||m==='SMD'||m==='logRRmean'){let {m1,sd1,n1,m0,sd0,n0}=r;if(![m1,sd1,n1,m0,sd0,n0].every(Number.isFinite)||sd1<0||sd0<0||n1<2||n0<2)return {error:'Enter means, nonnegative SDs, and n ≥ 2 for both groups.'};raw={mean_t:m1,sd_t:sd1,n_t:n1,mean_c:m0,sd_c:sd0,n_c:n0};
  if(m==='MD'){yi=m1-m0;vi=sd1*sd1/n1+sd0*sd0/n0}
  else if(m==='SMD'){let df=n1+n0-2,sp=Math.sqrt(((n1-1)*sd1*sd1+(n0-1)*sd0*sd0)/df),d=(m1-m0)/sp;yi=hedgesJ(df)*d;vi=1/n1+1/n0+yi*yi/(2*(n1+n0))}
  else{if(m1<=0||m0<=0)return {error:'Means must be positive for the log response ratio.'};yi=Math.log(m1/m0);vi=sd1*sd1/(n1*m1*m1)+sd0*sd0/(n0*m0*m0)}}
 else{let {n1,n0}=r;if(!Number.isFinite(n1)||!Number.isFinite(n0)||n1<=0||n0<=0)return {error:'Both counts must be positive.'};yi=Math.log(n1/n0);vi=1/n1+1/n0;raw={count_t:n1,count_c:n0}}
 if(!Number.isFinite(yi)||!Number.isFinite(vi)||vi<=0)return {error:'Effect calculation produced invalid values. Check inputs.'};return {yi,vi,raw}}
function metaTauDL(arr){let w=arr.map(r=>1/r.vi),sw=w.reduce((a,b)=>a+b,0),mu=arr.reduce((s,r,i)=>s+w[i]*r.yi,0)/sw,Q=arr.reduce((s,r,i)=>s+w[i]*(r.yi-mu)**2,0),df=arr.length-1,C=sw-w.reduce((s,x)=>s+x*x,0)/sw;return C>0?Math.max(0,(Q-df)/C):0}
function metaTauREML(arr){return metaRemlPolish(arr.map(r=>r.yi),arr.map(r=>r.vi),arr.map(()=>[1]),metaTauREMLgs(arr))}
function metaTauREMLgs(arr){if(arr.length<2)return 0;const obj=t=>{let w=arr.map(r=>1/(r.vi+t)),sw=w.reduce((a,b)=>a+b,0),mu=arr.reduce((s,r,i)=>s+w[i]*r.yi,0)/sw,Q=arr.reduce((s,r,i)=>s+w[i]*(r.yi-mu)**2,0);return Math.log(sw)+arr.reduce((s,r)=>s+Math.log(r.vi+t),0)+Q};let lo=0,hi=Math.max(1,arr.reduce((m,r)=>Math.max(m,r.vi),0)*100),gr=(Math.sqrt(5)-1)/2,a=lo,b=hi,c=b-gr*(b-a),d=a+gr*(b-a),fc=obj(c),fd=obj(d);for(let i=0;i<180;i++){if(fc<fd){b=d;d=c;fd=fc;c=b-gr*(b-a);fc=obj(c)}else{a=c;c=d;fc=fd;d=a+gr*(b-a);fd=obj(d)}}let t=(a+b)/2;return Math.max(0,t)}
function metaFit(arr,model='random',kh=false,z=1.96){if(arr.length<2)return null;let w0=arr.map(r=>1/r.vi),sw0=w0.reduce((a,b)=>a+b,0),mu0=arr.reduce((s,r,i)=>s+w0[i]*r.yi,0)/sw0,Q=arr.reduce((s,r,i)=>s+w0[i]*(r.yi-mu0)**2,0),df=arr.length-1,tau2=model==='reml'?metaTauREML(arr):model==='random'?metaTauDL(arr):0,weights=model==='fixed'?w0:arr.map(r=>1/(r.vi+tau2)),sw=weights.reduce((a,b)=>a+b,0),mu=arr.reduce((s,r,i)=>s+weights[i]*r.yi,0)/sw,q=arr.reduce((s,r,i)=>s+weights[i]*(r.yi-mu)**2,0),se0=Math.sqrt(1/sw),khScale=(kh&&model!=='fixed')?Math.max(1,q/df):1,se=se0*Math.sqrt(khScale),level=metaLevel(z),crit=(kh&&model!=='fixed')?metaTcrit(1-(1-level/100)/2,df):z,lo=mu-crit*se,hi=mu+crit*se,s2=df*sw0/(sw0*sw0-w0.reduce((a,b)=>a+b*b,0)),I2=model==='fixed'?(Q>0?Math.max(0,(Q-df)/Q)*100:0):100*tau2/(tau2+s2),H2=model==='fixed'?(df>0?Q/df:NaN):(tau2+s2)/s2;return {model,k:arr.length,mu,se,lo,hi,Q,df,Qp:chiSurvival(Q,df),I2,H2,tau2,z,kh,khScale,weights:weights.map(x=>x/sw),studies:arr.map((r,i)=>({study:r.study,yi:r.yi,vi:r.vi,weight:weights[i]/sw,ciLo:r.yi-z*Math.sqrt(r.vi),ciHi:r.yi+z*Math.sqrt(r.vi)}))}}
function metaTcrit(p,df){let lo=0,hi=100;for(let i=0;i<100;i++){let mid=(lo+hi)/2;if(tCDF(mid,df)<p)lo=mid;else hi=mid}return (lo+hi)/2}
function chiSurvival(x,k){if(k<=0)return NaN;if(x<=0)return 1;return gammaQ(k/2,x/2)}
/*fc-engine:end*/
