/*fc-engine:begin*/
/* ===================== v1.87 — the FieldClass folder: names, places and texts =====================
   Pure functions; reading and writing is in platform/1201-folder.js */
const FCD_MAIN=['Projects','Literature PDFs','Teaching','Workspace','Backups'];
const FCD_SUB={data:'1 Data',pdf:'2 Literature PDFs',ms:'3 Manuscripts',res:'4 Results and figures',rep:'5 Reproducibility'};
const FCD_ABOUT='About this folder.txt',FCD_LOG='saved files.json';
/* a name that Windows, macOS, Linux and USB drives accept; any language is kept */
function fcdName(s,max,def){max=max||80;let t=String(s||'').normalize('NFC').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/[<>:"/\\|?*]+/g,' ').replace(/\s+/g,' ').trim();
 if([...t].length>max){const c=[...t].slice(0,max).join(''),k=c.lastIndexOf(' ');t=k>max*.6?c.slice(0,k):c}t=t.replace(/^[. ]+|[. ,;–-]+$/g,'');if(/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(t))t='_'+t;return t||def||'Untitled'}
/* a name that is not taken yet: "x.pdf" → "x (2).pdf"; upper and lower case count as the same */
function fcdUnique(name,taken){const T=new Set([...taken].map(x=>String(x).toLowerCase()));if(!T.has(name.toLowerCase()))return name;const m=/^(.*?)(\.[A-Za-z0-9]{1,5})?$/.exec(name);for(let i=2;;i++){const n=`${m[1]} (${i})${m[2]||''}`;if(!T.has(n.toLowerCase()))return n}}
/* the family name of the first author */
function fcdFamily(r){const a=refAuthors(r.author||'')[0]||'';if(!a)return '';const c=cslName(a);return c?(c.family||c.literal||''):a}
/* "Rahman 2021 Shade and seedlings.pdf" */
function fcdPdfName(r){const y=(String(r.year||'').match(/\d{4}/)||[''])[0];return fcdName([fcdFamily(r),y,fcdName(r.title||'',70,'')].filter(Boolean).join(' '),110,'Reference')+'.pdf'}
/* does a folder with these names in it already serve FieldClass? */
function fcdIsRoot(names){const s=new Set(names.map(n=>n.toLowerCase()));return s.has(FCD_ABOUT.toLowerCase())||s.has('fieldclass.html')||(s.has('projects')&&s.has('literature pdfs'))}
/* which reference is a PDF? files [{name, text}] (text of its first pages) → [{id, by: 'doi'|'title'|'name'|''}]. A reference is given to one file only */
function fcdMatch(refs,files){const nt=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,''),R=refs.map(r=>({id:r.id,doi:/^10\.\d{4,}\//.test(litNormDOI(r.doi))?litNormDOI(r.doi).toLowerCase():'',t:nt(r.title),f:nt(fcdFamily(r)),y:(String(r.year||'').match(/\d{4}/)||[''])[0]})),used=new Set(),out=files.map(()=>({id:null,by:''})),
 F=files.map(f=>({raw:String(f.text||'').toLowerCase().replace(/\s+/g,''),t:nt(f.text),n:nt(String(f.name).replace(/\.pdf$/i,''))}));
 const pass=(by,test)=>F.forEach((f,i)=>{if(out[i].id!=null)return;const L=R.filter(r=>!used.has(r.id)&&test(r,f));if(!L.length)return;const best=L.sort((a,b)=>b.t.length-a.t.length)[0];if(by==='name'&&L.length>1)return;out[i]={id:best.id,by};used.add(best.id)});
 /* the DOI must end there: 10.1000/ab is not 10.1000/abc */
 pass('doi',(r,f)=>{if(!r.doi)return false;for(let i=f.raw.indexOf(r.doi);i>=0;i=f.raw.indexOf(r.doi,i+1)){const c=f.raw[i+r.doi.length]||'';if(!/[0-9]/.test(c)||!/[0-9]$/.test(r.doi))return true}return false});
 pass('title',(r,f)=>r.t.length>=18&&(f.t.slice(0,9000).includes(r.t)||f.n.includes(r.t)||(f.n.length>=24&&r.t.startsWith(f.n))));
 pass('name',(r,f)=>r.f.length>=3&&r.y&&f.n.includes(r.f)&&f.n.includes(r.y));return out}
/* the results of a project's analyses as rows of a table */
function fcdResultRows(analyses,keys){const K=new Set((keys||[]).map(String));return [['analysis','run','dataset','version','key_result','statistic','value'],...analyses.flatMap(r=>(r.results||[]).map(x=>[r.title,new Date(r.at).toISOString().slice(0,16).replace('T',' '),r.data?r.data.name:'',r.data&&r.data.v||'',K.has(String(r.id))?'yes':'',x[0],x[1]]))]}
function fcdAboutText(v,day){return ['FieldClass folder','',`Made by FieldClass ${v} on ${day}. FieldClass makes any of these folders again when it is missing.`,'','Projects            one folder for each project:',...Object.values(FCD_SUB).map(s=>'                      '+s),'Literature PDFs     papers that belong to no project','Teaching            blackboards, saved as PDF','Saved files         tables, figures and other files, when you chose this folder for them','Workspace           the latest copy of your work, one file for each computer','Backups             automatic backups of your whole work','','You can open, copy and add files here. A file that you changed yourself is not written over.','On another computer: Settings & Backup > FieldClass folder > Choose a place, then open the copy of your work.','Restore a backup in FieldClass: Settings & Backup > Restore.','Your work itself is kept in the browser. This folder holds copies, the PDFs and the backups.',''].join('\r\n')}
function fcdProjectText(p,v,at,info){return [p.title,'',...(p.description?[p.description,'']:[]),...(p.aim?['Aim: '+p.aim,'']:[]),`Saved by FieldClass ${v} on ${at}.`,'',`${FCD_SUB.data}: the datasets as CSV files${info.review?', the evidence and the effect sizes of the review':''}. datapackage.json describes every variable.`,`${FCD_SUB.pdf}: the papers${info.zip?' (not in this ZIP file, because most papers are under copyright)':''}, and the list of references.`,`${FCD_SUB.ms}: the manuscripts as Word files.`,`${FCD_SUB.res}: every recorded result, the methods texts and the figures.`,`${FCD_SUB.rep}: a report that repeats the analyses in R${info.review?', and the reproducibility package of the review':''}.`,'','MANIFEST-SHA256.txt holds the checksum of every file that FieldClass wrote. PDFs of papers are not listed there.','','Before you share or archive this folder: take out the PDFs of papers that you may not share, and check the data for names of people.',''].join('\r\n')}
/*fc-engine:end*/
