/*fc-engine:begin*/
/* v1.85 — reading reference files. Every reader gives records with the same fields:
   {type,author,year,title,journal,volume,issue,pages,publisher,place,editor,doi,url,abstract,keywords,source}
   type: article | chapter | book | conference | thesis | report | web | other. Authors: “Family, Given; Family, Given”.
   RIS, BibTeX and CSL-JSON are read in 002 and 1130; here PubMed (.nbib), Web of Science (.ciw, .txt), EndNote (.enw) and CSV. */
const REF_TYPES=[['article','Journal article'],['chapter','Book chapter'],['book','Book'],['conference','Conference paper'],['thesis','Thesis'],['report','Report'],['web','Web page'],['other','Other']];
const REF_FIELDS=['type','author','year','title','journal','volume','issue','pages','publisher','place','editor','doi','url','abstract','keywords','source'];
function refRec(o){const r={};for(const k of REF_FIELDS)r[k]=String(o[k]??'').replace(/\s+/g,' ').trim();r.type=REF_TYPES.some(t=>t[0]===r.type)?r.type:'article';r.year=(r.year.match(/\b(1[5-9]|20|21)\d{2}\b/)||[''])[0];r.doi=litNormDOI(r.doi).replace(/\s*\[doi\]$/,'');r.pages=refPages(r.pages);return r}
/* 101-9 → 101–109; hyphens between numbers become an en dash */
function refPages(p){p=String(p||'').trim();const m=p.match(/^([A-Za-z]*)(\d+)\s*[-–—]+\s*([A-Za-z]*)(\d+)$/);if(!m)return p;let b=m[4];if(!m[3]&&b.length<m[2].length)b=m[2].slice(0,m[2].length-b.length)+b;return m[2]===b&&m[1]===m[3]?m[1]+m[2]:`${m[1]}${m[2]}–${m[3]}${b}`}
/* the type from the words that databases use */
function refType(t){t=String(t||'').toLowerCase();return /chap|section|inbook|incoll/.test(t)?'chapter':/thes|dissert|phd|master/.test(t)?'thesis':/conf|proceed|cpaper|inproc/.test(t)?'conference':/\bbook|^edbook|monograph/.test(t)?'book':/report|^rprt|techrep|government/.test(t)?'report':/web|elec|online|blog|internet/.test(t)?'web':/jour|artic|review|letter|editorial|note|jfull|ejour|mgzn|early/.test(t)||!t?'article':'other'}
/* “Roy AB” → “Roy, A. B.” (PubMed and other lists without a comma) */
function refInvName(n){n=String(n||'').trim();if(!n||n.includes(','))return n;n=n.replace(/\.$/,'');const m=n.match(/^(.+?)\s+([A-Z]{1,4})(\s+(?:Jr|Sr|2nd|3rd|II|III))?$/);return m?`${m[1]}, ${m[2].split('').join('. ')}.${m[3]?' '+m[3].trim():''}`:n}
function refCaps(t){t=String(t||'');if(!t||/[a-z]/.test(t))return t;const small=/^(of|and|the|in|on|for|to|a|an|et|de|la|und|der|des)$/;return t.toLowerCase().split(' ').map((w,i)=>i&&small.test(w)?w:w.replace(/(^|[-(])([a-z\u00e0-\u00ff])/g,(m,a,b)=>a+b.toUpperCase())).join(' ')}
/* tagged lines → [{TAG:[values]}]. start(tag) says that a new record begins; a line that begins with spaces continues the last value */
function refTagged(text,re,start,end){const out=[];let cur=null,tag='';for(const line of String(text).replace(/^\uFEFF/,'').split(/\r?\n/)){const m=line.match(re);
  if(m){tag=m[1];if(end&&tag===end){if(cur)out.push(cur);cur=null;tag='';continue}if(start(tag,cur)){if(cur)out.push(cur);cur={}}if(!cur)continue;(cur[tag]=cur[tag]||[]).push((m[2]||'').trim())}
  else if(cur&&tag&&/^\s+\S/.test(line)){const L=cur[tag];if(L)L.push('\u0001'+line.trim())}}
 if(cur)out.push(cur);return out}
const refJoin=L=>{const o=[];(L||[]).forEach(v=>{if(v[0]==='\u0001'&&o.length)o[o.length-1]+=' '+v.slice(1);else o.push(v.replace('\u0001',''))});return o};
const refSplitLines=L=>(L||[]).map(v=>v.replace('\u0001','').trim()).filter(Boolean);

/* PubMed / MEDLINE: “PMID- 123”, four-letter tags, continuation lines with six spaces */
function refParseNbib(text){return refTagged(text,/^([A-Z][A-Z0-9]{1,3}) *- ?(.*)$/,t=>t==='PMID').map(c=>{const g=k=>refJoin(c[k]),one=k=>g(k)[0]||'',full=g('FAU'),doi=[...g('LID'),...g('AID'),...g('SO')].map(x=>(x.match(/(10\.\d{4,}\/\S+?)\.?(?:\s*\[doi\]|\s|$)/)||[])[1]).find(Boolean)||'';
  return refRec({type:refType(g('PT').find(x=>/thes|book|report/i.test(x))||''),author:(full.length?full:g('AU').map(refInvName)).join('; '),year:one('DP')||one('DEP'),title:one('TI').replace(/\.$/,'')||one('BTI').replace(/\.$/,''),journal:one('JT')||one('TA')||one('BTI'),volume:one('VI'),issue:one('IP'),pages:one('PG'),publisher:one('PB'),place:'',doi,abstract:one('AB'),keywords:[...g('OT'),...g('MH')].map(x=>x.replace(/\*/g,'')).join('; '),source:'PubMed',url:one('PMID')?`https://pubmed.ncbi.nlm.nih.gov/${one('PMID').replace(/\D/g,'')}/`:''})}).filter(r=>r.title||r.doi)}

/* Web of Science: “PT J” … “ER”; authors one to a line */
function refParseWos(text){return refTagged(text,/^([A-Z][A-Z0-9])(?: (.*))?$/,(t,c)=>t==='PT'||(!c&&t!=='FN'&&t!=='VR'&&t!=='EF'),'ER').map(c=>{const one=k=>refJoin([(c[k]||[])[0]||'',...(c[k]||[]).slice(1).map(v=>v[0]==='\u0001'?v:'\u0001'+v)])[0]||'',L=k=>refSplitLines(c[k]),au=(L('AF').length?L('AF'):L('AU')),bp=one('BP'),ep=one('EP');
  return refRec({type:one('PT')==='B'?(one('SO')&&one('SE')?'chapter':'book'):one('PT')==='S'||/proceed/i.test(one('DT'))?'conference':'article',author:au.map(refInvName).join('; '),year:one('PY')||one('EA'),title:one('TI'),journal:refCaps(one('SO')),volume:one('VL'),issue:one('IS'),pages:bp?bp+(ep?'-'+ep:''):one('AR'),publisher:refCaps(one('PU')),place:refCaps(one('PI')),editor:L('BE').join('; '),doi:one('DI'),abstract:one('AB'),keywords:[one('DE'),one('ID')].filter(Boolean).join('; '),source:'Web of Science'})}).filter(r=>r.title||r.doi)}

/* EndNote export (“%A Roy, A.”), as Google Scholar and many journals give it */
function refParseEnw(text){const out=[];let c=null,tag='';const push=()=>{if(c)out.push(c);c=null};
 for(const line of String(text).replace(/^\uFEFF/,'').split(/\r?\n/)){const m=line.match(/^%([0-9A-Z@!?&*])\s?(.*)$/);if(m){tag=m[1];if(tag==='0'||!c&&line.trim()){if(tag==='0')push();c=c||{}}(c[tag]=c[tag]||[]).push(m[2].trim())}else if(!line.trim())tag='';else if(c&&tag)c[tag][c[tag].length-1]+=' '+line.trim()}
 push();return out.map(c=>{const o=k=>(c[k]||[])[0]||'',t=refType(o('0'));return refRec({type:t,author:(c.A||[]).map(x=>x.replace(/,$/,'')).join('; '),editor:(c.E||[]).join('; '),year:o('D')||o('8'),title:o('T'),journal:o('J')||o('B'),volume:o('V'),issue:o('N'),pages:o('P'),publisher:o('I'),place:o('C'),doi:o('R'),url:o('U'),abstract:o('X'),keywords:(c.K||[]).join('; '),source:''})}).filter(r=>r.title||r.doi)}

/* CSV: the columns of Scopus, PubMed, Web of Science, Zotero, Rayyan, Lens and of FieldClass itself */
const REF_CSV={author:['author','authors','author names','author/s'],authorfull:['author full names'],year:['year','publication year','pub year','year published'],title:['title','article title','document title'],journal:['journal','source title','journal/book','publication title','journal name','publication'],volume:['volume','vol'],issue:['issue','number'],pages:['pages','page range','page'],p1:['page start','start page'],p2:['page end','end page'],artno:['art. no.','article number'],publisher:['publisher'],place:['place'],editor:['editors','editor','book editors'],type:['type','document type','item type','publication type'],doi:['doi'],url:['url','link','urls','external url'],abstract:['abstract','abstract note'],keywords:['keywords','author keywords','manual tags'],kw2:['index keywords','keywords plus'],tags:['tags'],source:['found via','database','search source','source database','db','data source','source'],project:['project'],pmid:['pmid']};
function refFromRows(rows){const H=(rows[0]||[]).map(h=>String(h).replace(/^\uFEFF/,'').trim().toLowerCase()),ix={};for(const [k,L] of Object.entries(REF_CSV)){ix[k]=-1;for(const n of L){const i=H.indexOf(n);if(i>=0){ix[k]=i;break}}}
 if(ix.title<0)return {error:'This table has no column named “Title”. The first row must hold the column names.',recs:[],kind:'CSV'};
 /* a table with “source” but no journal column: there the source is the journal */
 if(ix.journal<0&&ix.source>=0&&H[ix.source]==='source'){ix.journal=ix.source;ix.source=-1}
 const kind=ix.pmid>=0&&H.includes('journal/book')?'PubMed CSV':H.includes('eid')||H.includes('index keywords')?'Scopus CSV':H.includes('item type')?'Zotero CSV':'CSV',db={'PubMed CSV':'PubMed','Scopus CSV':'Scopus'}[kind]||'';
 const recs=rows.slice(1).map(row=>{const g=k=>ix[k]>=0?String(row[ix[k]]??'').trim():'';let au=g('author');
  if(kind==='PubMed CSV'&&!au.includes(';'))au=au.replace(/\.$/,'').split(/\s*,\s*/).filter(Boolean).map(refInvName).join('; ');else if(!au.includes(';')&&(au.match(/,/g)||[]).length>=2&&/\.,/.test(au))au=au.split(/(?<=\.)\s*,\s*/).join('; ');
  const p1=g('p1'),p2=g('p2');const r=refRec({type:refType(g('type')),author:au,year:g('year'),title:g('title'),journal:g('journal'),volume:g('volume'),issue:g('issue'),pages:g('pages')||(p1?p1+(p2?'-'+p2:''):g('artno')),publisher:g('publisher'),place:g('place'),editor:g('editor'),doi:/^(https?:\/\/)?(dx\.)?(doi\.org\/)?10\./i.test(g('doi'))?g('doi'):'',url:g('url')||(/^https?:/i.test(g('doi'))&&!/doi\.org/i.test(g('doi'))?g('doi'):''),abstract:/^\[no abstract available\]$/i.test(g('abstract'))?'':g('abstract'),keywords:[g('keywords'),g('kw2')].filter(Boolean).join('; '),source:g('source')||db});r.tags=g('tags');r.project=g('project');return r}).filter(r=>r.title);
 return {recs,kind}}

/* what a file is, by its content first and its name second */
function refSniff(name,text){const n=String(name||'').toLowerCase(),t=String(text||'').replace(/^\uFEFF/,'').slice(0,20000);
 if(/^PMID ?- ?\d/m.test(t))return 'nbib';if(/^TY  ?- /m.test(t))return 'ris';if(/^FN (Clarivate|Thomson|ISI)/m.test(t)||(/^PT [JBSP]\s*$/m.test(t)&&/^(AU|TI) /m.test(t)))return 'wos';
 if(/^%0 /m.test(t)&&/^%[TAD] /m.test(t))return 'enw';if(/^\s*@\s*[A-Za-z]+\s*[({]/m.test(t)&&/=\s*[{"\d]/.test(t))return 'bib';if(/^\s*[[{]/.test(t)&&(n.endsWith('.json')||/"(title|DOI)"\s*:/.test(t)))return 'json';
 if(n.endsWith('.csv')||n.endsWith('.tsv')||/(^|[,;\t"])title["]?[,;\t]/i.test(t.split(/\r?\n/)[0]||''))return 'csv';return ''}
const REF_KIND={nbib:'PubMed',ris:'RIS',wos:'Web of Science',enw:'EndNote',bib:'BibTeX',json:'CSL-JSON'};
/* {kind, recs, error}; rowsOf(text) splits a CSV file into rows (the app’s own reader) */
function refRead(name,text,rowsOf){const k=refSniff(name,text);if(!k)return {kind:'',recs:[],error:'FieldClass does not know this format. Export the references as RIS, BibTeX, CSV, PubMed (.nbib), Web of Science or EndNote (.enw).'};
 if(k==='csv')return refFromRows(rowsOf(String(text).replace(/^\uFEFF/,'')));
 if(k==='json'){const R=cslTo(text);return R.error?{kind:REF_KIND[k],recs:[],error:R.error}:{kind:REF_KIND[k],recs:R.recs.map(refRec)}}
 const recs=k==='nbib'?refParseNbib(text):k==='wos'?refParseWos(text):k==='enw'?refParseEnw(text):k==='bib'?refParseBib(text).map(refRec):refParseRIS(text).map(refRec);
 return recs.length?{kind:REF_KIND[k],recs}:{kind:REF_KIND[k],recs,error:`No references were found in this ${REF_KIND[k]} file.`}}

/* which records are new. Same DOI, or same title and year when not both have a DOI. Returns [{rec, dup: id or '' , where:'library'|'file'}] */
function refSame(list){const doi=new Map(),ty=new Map(),D=r=>{const d=litNormDOI(r.doi);return /^10\.\d{4,}\//.test(d)?d:''},T=r=>{const t=litNormTitle(r.title);return t.length>=15?t+'|'+String(r.year||'').trim():''};
 const add=(r,id)=>{const d=D(r),t=T(r);if(d&&!doi.has(d))doi.set(d,id);if(t){if(!ty.has(t))ty.set(t,[]);ty.get(t).push([d,id])}};(list||[]).forEach(r=>add(r,r.id));
 return {add,find:r=>{const d=D(r),t=T(r);if(d&&doi.has(d))return doi.get(d);const L=t&&ty.get(t);if(!L)return undefined;const h=L.find(([e])=>!e||!d);return h?h[1]:undefined}}}
function refPlan(recs,library){const S=refSame(library),own=new Set();return recs.map((r,i)=>{const h=S.find(r);if(h!==undefined)return {rec:r,dup:h,where:own.has(h)?'file':'library'};const k='#'+i;own.add(k);S.add(r,k);return {rec:r,dup:'',where:''}})}
/*fc-engine:end*/
