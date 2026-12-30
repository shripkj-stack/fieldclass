/*fc-engine:begin*/
/* Computation from 1021-v1-52-teaching-studio-syllabus-manager-lecture-planner-r.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.52 Teaching Studio: Syllabus Manager, Lecture Planner, Resource Library ===================== */
const PROG_LEVELS=['School','Undergraduate','Postgraduate','Research / Ph.D.','Diploma / certificate'];
const COURSE_TYPES=['Theory','Practical','Theory + practical','Project / dissertation','Seminar / tutorial','Field work'];
const LEC_STATUS=['Planned','Taught','Postponed','Cancelled'];
const LEC_METHODS=['Lecture','Interactive lecture','Discussion','Demonstration','Practical / laboratory','Field visit','Flipped classroom','Problem-based learning','Case study','Seminar by students','Tutorial','Quiz / assessment'];
const LEC_AIDS=['Whiteboard / blackboard','Projector / slides','Charts','Models','Specimens','Microscope','Video','Laboratory equipment','Handouts','Online quiz'];
const RES_TYPES=[['Study material','📝'],['Presentation','🖥'],['Infographic','🖼'],['Question paper','📄'],['Video','🎬'],['Website / link','🔗'],['Practical manual','🧪'],['Reference document','📚'],['Worksheet','✏'],['Other','📎']];
const RES_KIND_MAP={Notes:'Study material',Slides:'Presentation','Book chapter':'Reference document',Article:'Reference document',Video:'Video',Website:'Website / link','Lab protocol':'Practical manual',Worksheet:'Worksheet',Other:'Other'};
const RES_FILE_MAX=10*1024*1024;
function t152TopicSort(a,b){return String(a.unit||'').localeCompare(String(b.unit||''),undefined,{numeric:true})||(a.order||0)-(b.order||0)}
function t152CName(c){return c?(c.code?c.code+' · ':'')+c.title:'(deleted course)'}
function t152Pct(a,b){return b?Math.round(a/b*100):0}
function t152Bar(p,color){return `<div class="t152bar" role="img" aria-label="${p}%"><div style="width:${Math.min(100,Math.max(0,p))}%;background:${color||'var(--green)'}"></div></div>`}
function t152Uniq(list){return [...new Set(list)]}
function t152Checks(list,selected,name){const sel=new Set(selected||[]);return `<div class="t152chips" data-checks="${name}">${list.map(x=>`<label><input type="checkbox" value="${esc(x)}" ${sel.has(x)?'checked':''}> ${esc(x)}</label>`).join('')}</div>`}
function t152Checked(root,name){return [...root.querySelectorAll(`[data-checks="${name}"] input:checked`)].map(i=>i.value)}
function t152Blocks2HTML(blocks){return blocks.map(b=>{if(b.h)return `<h${b.h}>${esc(b.text)}</h${b.h}>`;if(b.ul)return `<ul>${b.ul.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;if(b.table)return `<table>${b.table.map((r,ri)=>`<tr>${r.map(c=>ri===0&&b.head!==false?`<th>${esc(c)}</th>`:`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;if(b.svg)return b.svg;return `<p${b.muted?' class="muted"':''}>${b.b?'<b>':''}${b.i?'<i>':''}${esc(b.text).replace(/\n/g,'<br>')}${b.i?'</i>':''}${b.b?'</b>':''}</p>`}).join('')}
function t152Safe(s){return String(s||'file').replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'_').slice(0,60)||'file'}
function t152ParseOutcomes(text,prefix,old){const lines=String(text||'').split('\n').map(x=>x.trim()).filter(Boolean),out=[];
 lines.forEach((l,i)=>{let code=`${prefix}${i+1}`,body=l,bloom='';const m=l.match(new RegExp('^\\s*('+prefix+'\\s*-?\\s*\\d+[a-z]?)\\s*[:.)\\-–—]?\\s*(.*)$','i'));if(m){code=m[1].replace(/[\s-]/g,'').toUpperCase();body=m[2]}
  const b=body.match(/\((Remember|Understand|Apply|Analy[sz]e|Evaluate|Create)\)\s*$/i);if(b){bloom=b[1][0].toUpperCase()+b[1].slice(1).toLowerCase().replace('analyze','analyse');body=body.slice(0,b.index).trim()}
  const prev=(old||[]).find(o=>o.code===code);out.push({id:prev?prev.id:tUid()+'_'+i,code,text:body,bloom})});return out}
function t152Diff(cur,old){const key=t=>covNorm(t.topic),A=new Map(old.topics.map(t=>[key(t),t])),B=new Map(cur.topics.map(t=>[key(t),t])),rows=[];
 cur.topics.forEach(t=>{const o=A.get(key(t));if(!o)rows.push(['Added',t.unit,t.topic,'']);else{const ch=[];if((o.unit||'')!==(t.unit||''))ch.push(`unit: ${o.unit||'—'} → ${t.unit||'—'}`);if(String(o.hours??'')!==String(t.hours??''))ch.push(`hours: ${o.hours||'—'} → ${t.hours||'—'}`);const so=o.subtopics.map(s=>covNorm(s.title)),sn=t.subtopics.map(s=>covNorm(s.title)),add=t.subtopics.filter(s=>!so.includes(covNorm(s.title))).map(s=>s.title),rem=o.subtopics.filter(s=>!sn.includes(covNorm(s.title))).map(s=>s.title);if(add.length)ch.push('subtopics added: '+add.join('; '));if(rem.length)ch.push('subtopics removed: '+rem.join('; '));if(ch.length)rows.push(['Changed',t.unit,t.topic,ch.join(' · ')])}});
 old.topics.forEach(t=>{if(!B.has(key(t)))rows.push(['Removed',t.unit,t.topic,''])});return rows}
const T152_HOURS=/[\s,;]*[\(\[]?\s*(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hours?|l|lec|lect|lectures?|classes?|periods?|credits? hours?)\.?\s*[\)\]]?\s*$/i;
function t152SplitContent(text){text=text.trim();let hours='';const hm=text.match(T152_HOURS);if(hm&&hm.index>0){hours=parseFloat(hm[1]);text=text.slice(0,hm.index).trim().replace(/[,;:–—-]+$/,'').trim()}
 const m=text.match(/^(.{3,90}?)\s*[:–—]\s+(.+)$/);const splitSubs=s=>s.split(/\s*;\s*|,\s+(?![^()]*\))/).map(x=>x.replace(/^\s*(and|&)\s+/i,'').replace(/[.;,]+$/,'').trim()).filter(x=>x.length>1);
 if(m&&/[,;]/.test(m[2]))return [{topic:m[1].trim(),hours,subs:splitSubs(m[2])}];
 if(text.includes(';'))return text.split(/\s*;\s*/).map(x=>x.replace(/[.]+$/,'').trim()).filter(Boolean).map((x,i,a)=>({topic:x,hours:i===a.length-1?hours:'',subs:[]}));
 return [{topic:text.replace(/[.]+$/,''),hours,subs:[]}]}
function t152ToOutline(raw){t152ToOutline._u=null;const lines=String(raw||'').replace(/\r/g,'').split('\n'),out=[];let cur=null,inUnit=false,baseIndent=0;
 const topicLine=t=>`${t.topic}${t.hours!==''&&t.hours!=null?` (${t.hours} h)`:''}`;
 const emitTopics=list=>list.forEach(t=>{out.push(topicLine(t));t.subs.forEach(s=>out.push('- '+s));cur=t});
 let subTop=false;const unitLine=(label,title,h)=>{subTop=false;out.push('');out.push(`# ${label}${title?': '+title:''}${h?` (${h} h)`:''}`);inUnit=true;cur=null};
 for(let rawl of lines){const ind=(rawl.match(/^[ \t]*/)[0]||'').replace(/\t/g,'    ').length;let l=rawl.trim();if(!l)continue;
  if(/^(page\s*)?\d+(\s*(of|\/)\s*\d+)?$/i.test(l)||/^[-–—_=]{3,}$/.test(l))continue;
  if(l.includes(' | ')){const cells=l.split(/\s*\|\s*/).map(x=>x.trim());if(cells.filter(Boolean).every(c=>/^(unit|module|units?\s*no\.?|sl\.?\s*no\.?|s\.?\s*no\.?|topics?|contents?|syllabus|course content|hours?|lectures?|no\.? of (hours|lectures|classes)|credits?|marks)$/i.test(c)))continue;
   let lastU=t152ToOutline._u;let unit=cells.find(c=>SYL_UNIT_RE.test(c)),hrsCell=cells.find(c=>/^\d+(\.\d+)?(\s*(h|hrs?|hours?|l|lectures?))?$/i.test(c)),content=cells.filter(c=>c!==unit&&c!==hrsCell).sort((a,b)=>b.length-a.length)[0]||'';
   if(!unit&&/^[ivxlc\d]{1,4}[.)]?$/i.test(cells[0])&&cells.length>1){unit='Unit '+cells[0].replace(/[.)]$/,'');}
   const hv=hrsCell?parseFloat(hrsCell):'';if(unit){const um=unit.match(SYL_UNIT_RE),label=um?`${um[1][0].toUpperCase()+um[1].slice(1).toLowerCase()} ${um[2].toUpperCase()}`:unit,title=um?um[3].replace(/[:\-–—\s]+$/,''):'';if(label+'|'+title!==lastU){unitLine(label,title,content?'':hv);t152ToOutline._u=label+'|'+title}}
   if(content){const parts=content.split(/\s*;\s*/).length>1&&!/^(.{3,90}?)\s*[:–—]\s+/.test(content)?content.split(/\s*;\s*/).map(x=>({topic:x,hours:'',subs:[]})):t152SplitContent(content);if(hv!==''&&parts.every(x=>x.hours===''))parts.forEach(x=>x.hours=Math.round(hv/parts.length*10)/10);emitTopics(parts)}continue}
  const um=l.match(SYL_UNIT_RE);if(um&&!/^(paper|section|part)\s/i.test(l)||um&&/:|–|—/.test(l)){let title=um[3].trim(),h='';const hm=title.match(T152_HOURS);if(hm){h=parseFloat(hm[1]);title=title.slice(0,hm.index).trim()}title=title.replace(/^[:.\-–—)\s]+|[:\-–—\s]+$/g,'');const label=`${um[1][0].toUpperCase()+um[1].slice(1).toLowerCase()} ${um[2].toUpperCase()}`;
   const d=title.match(/^(.{2,70}?)\s*[:–—]\s+(.+)$/);if(d&&/[,;]/.test(d[2])){unitLine(label,d[1],h);const parts=/;/.test(d[2])?d[2].split(/\s*;\s*/):d[2].split(/,\s+(?![^()]*\))/);emitTopics(parts.map(x=>x.trim()).filter(Boolean).map(x=>t152SplitContent(x)[0]))}else unitLine(label,title,h);baseIndent=ind;continue}
  if(/:$/.test(l)&&l.length<70&&!T152_HOURS.test(l)&&!/[,;]/.test(l)){unitLine(l.slice(0,-1).trim(),'','');continue}
  const sub=l.match(/^(?:[◦○▪–]|-(?=\s)|\(?[a-h][.)]|\(?(?:i|ii|iii|iv|v|vi|vii|viii|ix|x)\))\s+(.*)$/i);
  if(sub&&(!cur||subTop)){emitTopics(t152SplitContent(sub[1]));subTop=true;continue}if(cur&&(sub||ind>baseIndent+1)){const s=(sub?sub[1]:l).replace(/[.;,]+$/,'').trim();if(s){for(const x of s.split(/\s*;\s*/))if(x)out.push('- '+x)}continue}
  const body=l.replace(/^(?:[•*●➢➤►]+|\(?\d+(?:\.\d+)*[.)]|\d+\s)\s*/,'').trim();if(!body)continue;baseIndent=ind;subTop=false;emitTopics(t152SplitContent(body))}
 const fu=out.findIndex(x=>/^# /.test(x));if(fu>0&&out.slice(0,fu).filter(x=>x.trim()).length<=4)out.splice(0,fu);
 return out.join('\n').replace(/^\n+/,'').replace(/\n{3,}/g,'\n\n')}
function t152ParseOutline(text){const units=[],topics=[],warn=[];let unit='',t=null;
 String(text||'').replace(/\r/g,'').split('\n').forEach((raw,i)=>{const l=raw.trim();if(!l)return;
  if(/^#/.test(l)){unit=l.replace(/^#+\s*/,'');let h='';const hm=unit.match(T152_HOURS);if(hm&&hm.index>0){h=parseFloat(hm[1]);unit=unit.slice(0,hm.index).trim()}units.push({label:unit,hours:h});t=null;return}
  if(/^[-–•◦]\s+/.test(l)||/^\s{2,}/.test(raw)){const s=l.replace(/^[-–•◦]\s+/,'').trim();if(!t){warn.push(`Line ${i+1}: subtopic “${s}” has no topic above it, so it was made a topic.`);t={unit,topic:s,hours:'',subs:[],cos:[]};topics.push(t)}else if(s)t.subs.push(s);return}
  let topic=l,cos=[];const cm=topic.match(/\[([^\]]+)\]\s*$/);if(cm){cos=cm[1].split(/[,;\s]+/).map(x=>x.trim().toUpperCase().replace(/\s/g,'')).filter(x=>/^CO\d+[A-Z]?$/.test(x));topic=topic.slice(0,cm.index).trim()}
  let h='';const hm=topic.match(T152_HOURS);if(hm&&hm.index>0){h=parseFloat(hm[1]);topic=topic.slice(0,hm.index).trim().replace(/[,;:–—-]+$/,'').trim()}
  t={unit,topic,hours:h,subs:[],cos};topics.push(t)});
 units.forEach(u=>{if(u.hours===''||u.hours==null)return;const tp=topics.filter(x=>x.unit===u.label);if(tp.length&&tp.every(x=>x.hours===''))tp.forEach(x=>x.hours=Math.round(u.hours/tp.length*10)/10)});
 const seen=new Map();topics.forEach(x=>{const k=covNorm(x.topic);if(seen.has(k))warn.push(`“${x.topic}” appears more than once.`);seen.set(k,1)});
 if(topics.length&&topics.some(x=>!x.unit)&&units.length)warn.push(fcPl(topics.filter(x=>!x.unit).length,'topic')+' before the first unit line have no unit.');
 return {units,topics,warn}}
/* automatic plan */
function t152ParseDates(s){return String(s||'').split(/[\n,;]+/).map(x=>x.trim()).filter(Boolean).map(x=>{let m=x.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);if(m)return `${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`;m=x.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})$/);if(m){const y=m[3].length===2?'20'+m[3]:m[3];return `${y}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`}return null}).filter(Boolean)}
/* ---------- Teaching Resource Library ---------- */
function t152ResIcon(k){return (RES_TYPES.find(x=>x[0]===k)||['','📎'])[1]}
function t152B64(buf){const u8=new Uint8Array(buf);if(typeof u8.toBase64==='function')return u8.toBase64();let s='';for(let i=0;i<u8.length;i+=32768)s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));return btoa(s)}
function t152FromB64(b){if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(b).buffer;const s=atob(b),u8=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u8[i]=s.charCodeAt(i);return u8.buffer}
/*fc-engine:end*/
