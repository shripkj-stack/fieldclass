/*fc-engine:begin*/
/* v1.85 — citations in manuscripts and the reference list.
   In the text a citation is written as in Pandoc and Quarto: [@roy2019], [@roy2019, p. 5; @das2020] or @roy2019 (for
   “Roy and Sen (2019)”). Styles: APA (7th edition), Harvard (as in Cite Them Right) and Vancouver (ICMJE, numbers).
   A formatted reference is a list of runs [text, italic]. */
const CITE_STYLES=[['apa','APA (7th edition)'],['harvard','Harvard'],['vancouver','Vancouver (numbers)']];
function citeInitials(given,dot,sep){let g=String(given||'').trim();if(!g)return '';if(/^[A-Z]{2,4}$/.test(g))g=g.split('').join(' ');
 return g.replace(/\./g,'. ').split(/\s+/).filter(Boolean).map(w=>w.split('-').filter(Boolean).map(x=>{const c=[...x][0];return /\p{L}/u.test(c)?c.toUpperCase()+dot:''}).filter(Boolean).join(dot?'-':'')).filter(Boolean).join(sep)}
function citeNames(s){return refAuthors(s).map(cslName).filter(Boolean).map(n=>n.literal?{family:n.literal,given:''}:{family:n.family||'',given:n.given||''})}
const citeAnd=(L,and,last)=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+(last&&L.length>2?', ':' ')+and+' '+L[L.length-1];
function citeYear(r){return (String(r.year||'').match(/\d{4}/)||[''])[0]}
/* the name used in the text: families, or a short title when there is no author */
function citeLabel(r,style,narr){const N=citeNames(r.author).map(n=>n.family);if(!N.length){const t=String(r.title||'').split(/\s+/).slice(0,4).join(' ');return style==='harvard'?t:`“${t}”`}
 const and=style==='apa'&&!narr?'&':'and',most=style==='harvard'?3:2;return N.length>most?`${N[0]} et al.`:citeAnd(N,and)}
const CITE_KEY='[A-Za-z][A-Za-z0-9]*(?:[-_:][A-Za-z0-9]+)*';
/* the parts of a text: strings and citations {items:[{key,pre,post}],narr} */
function citeParse(text,known){const s=String(text||''),out=[],re=new RegExp(`\\[([^\\[\\]]*@${CITE_KEY}[^\\[\\]]*)\\]|(^|[\\s(“"])@(${CITE_KEY})`,'g');let at=0,m;
 while((m=re.exec(s))){if(m[1]!==undefined){const items=m[1].split(';').map(p=>{const q=p.match(new RegExp(`^(.*?)@(${CITE_KEY})(.*)$`));return q?{key:q[2],pre:q[1].trim(),post:q[3].replace(/^\s*,?\s*/,'').trim()}:null}).filter(Boolean);if(!items.length)continue;if(m.index>at)out.push(s.slice(at,m.index));out.push({items,narr:false});at=re.lastIndex}
  else{if(known&&!known(m[3])&&!/\d{4}/.test(m[3]))continue;const i=m.index+m[2].length;if(i>at)out.push(s.slice(at,i));out.push({items:[{key:m[3],pre:'',post:''}],narr:true});at=re.lastIndex}}
 if(at<s.length)out.push(s.slice(at));return out}
/* everything a manuscript cites, in order. get(key) → reference or undefined */
function citeContext(texts,get,style){const order=[],missing=[],seen=new Set();(texts||[]).forEach(t=>citeParse(t,k=>!!get(k)).forEach(p=>{if(typeof p!=='string')p.items.forEach(i=>{if(seen.has(i.key))return;seen.add(i.key);(get(i.key)?order:missing).push(i.key)})}));
 const num=new Map(order.map((k,i)=>[k,i+1])),suf=new Map();
 const sortKey=r=>citeNames(r.author).map(n=>`${n.family} ${citeInitials(n.given,'','')}`).join(', ')||String(r.title||''),cmp=(a,b)=>{const x=get(a),y=get(b);return sortKey(x).localeCompare(sortKey(y),'en',{sensitivity:'base'})||citeYear(x).localeCompare(citeYear(y))||String(x.title).localeCompare(String(y.title),'en',{sensitivity:'base'})},sorted=order.slice().sort(cmp);
 if(style!=='vancouver'){const G=new Map();sorted.forEach(k=>{const g=citeLabel(get(k),style)+'|'+citeYear(get(k));if(!G.has(g))G.set(g,[]);G.get(g).push(k)});G.forEach(L=>{if(L.length>1)L.forEach((k,i)=>suf.set(k,i<26?String.fromCharCode(97+i):'-'+(i+1)))})}
 return {style,get,num,suf,missing,list:style==='vancouver'?order:sorted}}
function citeRanges(n){n=[...new Set(n)].sort((a,b)=>a-b);const o=[];for(let i=0;i<n.length;){let j=i;while(n[j+1]===n[j]+1)j++;o.push(j-i>=2?`${n[i]}–${n[j]}`:n.slice(i,j+1).join(','));i=j+1}return o.join(',')}
function citeText(p,C){const y=k=>{const r=C.get(k),v=citeYear(r);return (v||(C.style==='harvard'?'no date':'n.d.'))+(C.suf.get(k)?(v?'':'-')+C.suf.get(k):'')},bad=k=>`[reference not found: ${k}]`;
 if(p.narr){const k=p.items[0].key,r=C.get(k);if(!r)return bad(k);return C.style==='vancouver'?`${citeLabel(r,'vancouver',true)} [${C.num.get(k)}]`:`${citeLabel(r,C.style,true)} (${y(k)})`}
 const L=p.items.filter(i=>C.get(i.key)),miss=p.items.filter(i=>!C.get(i.key)).map(i=>bad(i.key)).join(' ');if(!L.length)return miss;let t;
 if(C.style==='vancouver')t=L.some(i=>i.post||i.pre)?'['+L.map(i=>[i.pre,C.num.get(i.key)].filter(Boolean).join(' ')+(i.post?', '+i.post:'')).join('; ')+']':`[${citeRanges(L.map(i=>C.num.get(i.key)))}]`;
 else t='('+L.map(i=>[i.pre,`${citeLabel(C.get(i.key),C.style)}, ${y(i.key)}`].filter(Boolean).join(' ')+(i.post?', '+i.post:'')).join('; ')+')';return t+(miss?' '+miss:'')}
function citeRender(text,C){return citeParse(text,k=>!!C.get(k)).map(p=>typeof p==='string'?p:citeText(p,C)).join('')}

/* one entry of the reference list, as runs [text, italic] */
function citeEntry(key,C){const r=C.get(key),st=C.style,N=citeNames(r.author),E=citeNames(r.editor),y=citeYear(r)+(C.suf.get(key)||''),R=[],add=(t,i)=>{if(t)R.push([t,!!i])},end=t=>/[.?!]$/.test(t)?t:t+'.',title=String(r.title||'').trim().replace(/\.$/,''),T=r.type||'article',J=String(r.journal||'').trim(),V=r.volume,I=r.issue,P=r.pages,pub=r.publisher||'',place=r.place||'';
 const doi=/^10\.\d{4,}\//.test(litNormDOI(r.doi))?litNormDOI(r.doi):'',url=/^https?:/i.test(r.url||'')?r.url:/^https?:/i.test(r.doi||'')&&!doi?r.doi:'',whole=['book','thesis','report','web'].includes(T)||!J,pp=/[–,-]/.test(P||'');
 if(st==='apa'){const nm=n=>n.given?`${n.family}, ${citeInitials(n.given,'.',' ')}`:n.family,A=N.map(nm),au=A.length>20?A.slice(0,19).join(', ')+', … '+A[A.length-1]:citeAndApa(A);
  if(au)add(end(au)+' ');else{add(title,whole);add('. ')}add(`(${y||'n.d.'}). `);
  if(T==='thesis'){if(au)add(title,true);add(` [Thesis${pub?', '+pub:''}].`)}
  else if(whole){if(au)add(title,true);if(au)add('.');if(pub||J)add(' '+end(pub||J))}
  else{if(au)add(end(title)+' ');if(T==='chapter'){add('In ');if(E.length)add(citeAnd(E.map(n=>`${citeInitials(n.given,'.',' ')} ${n.family}`.trim()),'&',true)+` (Ed${E.length>1?'s':''}.), `);add(J,true);if(P)add(` (${pp?'pp':'p'}. ${P})`);add('.');if(pub)add(' '+end(pub))}
   else{add(J,true);if(V){add(', ');add(V,true)}if(I)add(`${V?'':', '}(${I})`);if(P)add(', '+P);add('.')}}
  if(doi)add(' https://doi.org/'+doi);else if(url)add(' '+url)}
 else if(st==='harvard'){const nm=n=>n.given?`${n.family}, ${citeInitials(n.given,'.','')}`:n.family,au=N.length>3?nm(N[0])+' et al.':citeAnd(N.map(nm),'and');
  if(au)add(au+' ');else{add(title,whole);add(' ')}add(`(${y||'no date'}) `);
  if(whole){if(au)add(title,true);else R[R.length-1][0]=R[R.length-1][0].trim();add('.');if(T==='thesis')add(' Thesis.');if(pub||J)add(` ${place?place+': ':''}${end(pub||J)}`)}
  else{if(au)add(`‘${title}’, `);if(T==='chapter'){add('in ');if(E.length)add(citeAnd(E.map(nm),'and')+` (ed${E.length>1?'s':''}.) `);add(J,true);add('.');if(pub)add(` ${place?place+': ':''}${pub}`);if(P)add(`${pub?',':''} ${pp?'pp':'p'}. ${P}`);if(pub||P)add('.')}
   else{add(J,true);if(V||I)add(`, ${V||''}${I?`(${I})`:''}`);if(P)add(`, ${pp?'pp':'p'}. ${P}`);add('.')}}
  if(doi)add(` Available at: https://doi.org/${doi}.`);else if(url)add(` Available at: ${url}.`)}
 else{const nm=n=>`${n.family} ${citeInitials(n.given,'','').replace(/-/g,'')}`.trim(),A=N.map(nm),au=A.length>6?A.slice(0,6).join(', ')+', et al':A.join(', ');
  if(au)add(end(au)+' ');const yy=y||'date unknown',pg=String(P||'').replace(/^(\D*)(\d+)–\1?(\d+)$/,(m,a,x,y)=>{let k=0;if(x.length===y.length)while(k<x.length-1&&x[k]===y[k])k++;return `${a}${x}-${k?y.slice(k):a+y}`}).replace(/–/g,'-');
  if(whole){add(title+(T==='thesis'?' [thesis]':T==='web'?' [Internet]':''));add('.');add(` ${place?place+': ':''}${pub||J?(pub||J)+'; ':''}${yy}.`)}
  else if(T==='chapter'){add(end(title)+' In: ');if(E.length)add(E.map(nm).join(', ')+`, editor${E.length>1?'s':''}. `);add(end(J));add(` ${place?place+': ':''}${pub?pub+'; ':''}${yy}.`);if(pg)add(` p. ${pg}.`)}
  else add(`${end(title)} ${end(J)} ${yy}${V||I||pg?';':''}${V||''}${I?`(${I})`:''}${pg?':'+pg:''}.`);
  if(doi)add(` doi:${doi}`);else if(url)add(` Available from: ${url}`)}
 for(let i=1;i<R.length;i++)if(/\s$/.test(R[i-1][0]))R[i][0]=R[i][0].replace(/^\s+/,'');return R.filter(r=>r[0])}
function citeAndApa(A){return A.length<2?A.join(''):A.slice(0,-1).join(', ')+', & '+A[A.length-1]}
function citePlain(runs){return runs.map(r=>r[0]).join('')}
function citeMd(runs){return runs.map(([t,i])=>{t=t.replace(/([*_\[\]])/g,'\\$1');return i?`*${t}*`:t}).join('')}
/* a key that stays with the reference: roy2019, roy2019a … used = keys in use */
function citeNewKey(r,used){const N=citeNames(r.author),f=((N[0]&&N[0].family)||String(r.title||'').split(/\s+/)[0]||'ref').normalize('NFKD').replace(/[^A-Za-z]/g,'').toLowerCase()||'ref',b=f+(citeYear(r)||'nd');let k=b,n=0;while(used.has(k))k=b+(++n<=26?String.fromCharCode(96+n):'-'+n);return k}
/*fc-engine:end*/
