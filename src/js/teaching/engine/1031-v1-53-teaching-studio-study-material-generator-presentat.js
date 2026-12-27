/*fc-engine:begin*/
/* Computation from 1031-v1-53-teaching-studio-study-material-generator-presentat.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.53 Teaching Studio: Study Material Generator, Presentation Builder ===================== */
/* ---------- Markdown subset: # headings, paragraphs, - / 1. lists (two levels), | tables |, > notes; inline **b** *i* `code` H~2~O 10^3^ ---------- */
function t153Md(md){const lines=String(md||'').replace(/\r/g,'').split('\n'),out=[];let para=[],list=null,tbl=null;
 const flushP=()=>{if(para.length){out.push({p:1,text:para.join(' ')});para=[]}},flushL=()=>{if(list){out.push(list);list=null}},flushT=()=>{if(tbl){const rows=tbl.filter(r=>!r.every(c=>/^:?-{2,}:?$/.test(c.trim())));if(rows.length)out.push({table:rows});tbl=null}};
 const flush=()=>{flushP();flushL();flushT()};
 for(const raw of lines){const l=raw.replace(/\s+$/,'');
  if(!l.trim()){flush();continue}
  let m;
  if(m=l.match(/^(#{1,4})\s+(.*)$/)){flush();out.push({h:Math.min(3,m[1].length),text:m[2].replace(/\s*#+$/,'').trim()});continue}
  if(/^\s*\|.*\|\s*$/.test(l)){flushP();flushL();tbl=tbl||[];tbl.push(l.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim()));continue}else flushT();
  if(m=l.match(/^(\s*)([-*+•]|\d+[.)])\s+(.*)$/)){flushP();const ol=/\d/.test(m[2]),lvl=m[1].replace(/\t/g,'    ').length>=2?1:0;if(!list||(lvl===0&&list.ol!==ol)){flushL();list={ul:[],ol}}list.ul.push({text:m[3],lvl});continue}
  if(m=l.match(/^>\s?(.*)$/)){flush();out.push({note:1,text:m[1]});continue}
  if(/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l)){flush();continue}
  if(list&&/^\s{2,}\S/.test(raw)){list.ul[list.ul.length-1].text+=' '+l.trim();continue}
  flushL();para.push(l.trim())}
 flush();return out}
function t153Runs(text){/* inline markup → runs {t,b,i,code,sup,sub} */const runs=[];const re=/(\*\*[^*]+\*\*|__[^_]+__|\*[^*\s][^*]*\*|_[^_\s][^_]*_|`[^`]+`|~[^~\s]{1,12}~|\^[^^\s]{1,12}\^)/g;let last=0,m;const s=String(text||'');
 while((m=re.exec(s))){if(m.index>last)runs.push({t:s.slice(last,m.index)});const x=m[0];if(/^(\*\*|__)/.test(x))runs.push({t:x.slice(2,-2),b:1});else if(/^[*_]/.test(x))runs.push({t:x.slice(1,-1),i:1});else if(x[0]==='`')runs.push({t:x.slice(1,-1),code:1});else if(x[0]==='~')runs.push({t:x.slice(1,-1),sub:1});else runs.push({t:x.slice(1,-1),sup:1});last=m.index+x.length}
 if(last<s.length)runs.push({t:s.slice(last)});
 /* formatting nested inside bold or italic (e.g. **H′ = −Σ p~i~ ln p~i~**) */const out=[];runs.forEach(r=>{if((r.b||r.i)&&/[*_~^`]/.test(r.t)){t153Runs(r.t).forEach(x=>out.push({...x,b:r.b||x.b,i:r.i||x.i}))}else out.push(r)});return out.map(r=>({...r,t:r.t.replace(/\*\*/g,'')}))}
function t153Inline(text){return t153Runs(text).map(r=>{let h=esc(r.t);if(r.code)h=`<code>${h}</code>`;if(r.sub)h=`<sub>${h}</sub>`;if(r.sup)h=`<sup>${h}</sup>`;if(r.i)h=`<i>${h}</i>`;if(r.b)h=`<b>${h}</b>`;return h}).join('')}
function t153Plain(text){return t153Runs(text).map(r=>r.t).join('')}
function t153Html(blocks){return blocks.map(b=>{if(b.h)return `<h${b.h+1}>${t153Inline(b.text)}</h${b.h+1}>`;if(b.ul){const tag=b.ol?'ol':'ul',it=b.ul.map((x,i)=>({...x,lvl:i===0?0:x.lvl}));let h=`<${tag}>`;it.forEach((x,i)=>{const nx=it[i+1];if(!x.lvl){h+='<li>'+t153Inline(x.text);if(nx&&nx.lvl)h+='<ul>';else h+='</li>'}else{h+='<li>'+t153Inline(x.text)+'</li>';if(!nx||!nx.lvl)h+='</ul></li>'}});return h+`</${tag}>`}
 if(b.table)return `<div class="tablewrap" tabindex="0" role="region" aria-label="Table"><table>${b.table.map((r,ri)=>`<tr>${r.map(c=>ri===0?`<th>${t153Inline(c)}</th>`:`<td>${t153Inline(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;
 if(b.note)return `<div class="t153note">${t153Inline(b.text)}</div>`;return `<p>${t153Inline(b.text)}</p>`}).join('')}
/* ---------- Study Material Generator ---------- */
const SM_LEVELS=[['school','School','Basic explanations','Simple language and short sentences, everyday examples, every technical term explained, no derivations.'],
 ['ug','Undergraduate','Conceptual and examination-oriented','Clear definitions, mechanisms step by step, descriptions of the labelled diagrams students should draw, standard examples and the points examiners look for.'],
 ['pg','Postgraduate','Advanced theoretical explanations','Mechanisms in molecular, physiological or ecological depth, models and their assumptions, key experimental evidence, current understanding and debates.'],
 ['rs','Research scholar','Critical, methodological and research-oriented','How the knowledge was obtained, methods and their limitations, conflicting evidence, open questions, research gaps and possible study designs, citing primary literature.']];
const SM_PARTS=[['notes','Notes and explanations'],['exam','Concise exam-oriented summary'],['deep','Detailed research-level discussion'],['defs','Key definitions'],['compare','Comparison tables'],['examples','Examples from biological sciences'],['saq','Short-answer questions with answers'],['laq','Long-answer questions with answer outlines'],['refs','References and further reading']];
const SM_DEFAULT={school:['notes','defs','examples','saq'],ug:['notes','defs','compare','examples','exam','saq','laq','refs'],pg:['notes','deep','defs','compare','examples','laq','refs'],rs:['deep','compare','examples','laq','refs']};
const SM_LEN=[['concise','Concise',600],['standard','Standard',1200],['detailed','Detailed',2400]];
function t153LevelName(k){return (SM_LEVELS.find(x=>x[0]===k)||SM_LEVELS[1])[1]}
function t153Cite(r){const a=String(r.author||'').split(/;|\band\b/).map(x=>x.trim()).filter(Boolean),au=a.length>2?a[0].split(',')[0]+' et al.':a.join(' & ')||'Anon.';return `${au} (${r.year||'n.d.'}). ${String(r.title||'').replace(/\.$/,'')}. ${r.journal?r.journal+'. ':''}${r.doi&&!/^http/.test(r.doi)?'https://doi.org/'+r.doi:r.doi||''}`.trim()}
function t153Clean(reply){let t=String(reply||'').replace(/\r/g,'').trim().replace(/^```(?:markdown|md)?\s*\n/i,'').replace(/\n```\s*$/,'');const i=t.search(/^#\s/m);if(i>0&&i<600)t=t.slice(i);return t.trim()+'\n'}
/* ---------- Presentation Builder: themes, layout engine (1600 × 900 units), HTML rendering ---------- */
const DK_THEMES={classic:{name:'Classic blue',bg:'FFFFFF',fg:'1F2937',title:'1F3A68',accent:'3568D4',accent2:'16A34A',soft:'EEF4FF',muted:'5A6980',line:'CBD5E1'},
 nature:{name:'Field green',bg:'F7FBF8',fg:'1C2B22',title:'14532D',accent:'15803D',accent2:'B45309',soft:'E2F1E7',muted:'5B6B60',line:'C6DCCD'},
 night:{name:'Night lab',bg:'0F1C2F',fg:'E5EDF7',title:'FFFFFF',accent:'5EEAD4',accent2:'93C5FD',soft:'1B2B44',muted:'A3B4C8',line:'33476A'},
 paper:{name:'Warm paper',bg:'FFFBF2',fg:'2A2118',title:'7C2D12',accent:'C2410C',accent2:'1D4ED8',soft:'FBEBD6',muted:'6B645F',line:'E7D3B8'},
 slate:{name:'Quiet grey',style:'line',bg:'FFFFFF',fg:'27303B',title:'1E293B',accent:'475569',accent2:'0F766E',soft:'F1F5F9',muted:'5B6675',line:'CBD5E1'},
 ocean:{name:'Ocean',style:'band',bg:'FFFFFF',fg:'12303B',title:'0B4F6C',accent:'0B6E8F',accent2:'B45309',soft:'E3F2F7',muted:'4B6470',line:'BFDCE6'},
 plum:{name:'Plum',style:'band',bg:'FFFDFF',fg:'2D1B33',title:'5B2166',accent:'7B2D8B',accent2:'0F766E',soft:'F5EAF7',muted:'6B5872',line:'E2CDE7'},
 berry:{name:'Berry',style:'side',bg:'FFFFFF',fg:'33141F',title:'8E1B4A',accent:'BE185D',accent2:'1D4ED8',soft:'FCE9F1',muted:'755463',line:'F0C9DA'},
 sun:{name:'Sunrise',style:'side',bg:'FFFDF5',fg:'33260B',title:'7A3E00',accent:'F5A300',accent2:'0F766E',soft:'FFF0CC',muted:'71603C',line:'F0DDAE'},
 forest:{name:'Dark forest',style:'line',bg:'10291F',fg:'E8F5EE',title:'FFFFFF',accent:'86EFAC',accent2:'FCD34D',soft:'1B3C2E',muted:'A9C7B8',line:'34594A'},
 chalk:{name:'Blackboard',style:'frame',bg:'24312C',fg:'F4F6F2',title:'FFF3B0',accent:'F2D16B',accent2:'9AD1E3',soft:'31423B',muted:'B9C6BF',line:'4C6058'},
 bold:{name:'High contrast',style:'band',bg:'FFFFFF',fg:'000000',title:'000000',accent:'111827',accent2:'B91C1C',soft:'EDEFF2',muted:'374151',line:'9CA3AF'},
 book:{name:'Textbook',style:'line',font:'Georgia',bg:'FFFEFA',fg:'22201B',title:'3B2F1E',accent:'8A5A1C',accent2:'245B4E',soft:'F5EEDF',muted:'675D4C',line:'DDD0B5'}};
const DK_LAYOUTS=[['title','Title slide'],['section','Section divider'],['bullets','Bullet points'],['two','Two columns / comparison'],['table','Table'],['diagram','Diagram or flowchart'],['image','Picture with caption'],['question','Discussion question'],['quiz','Question with hidden answer'],['photos','Several pictures'],['number','Big number'],['quote','Quotation'],['timeline','Timeline'],['equation','Equation'],['refs','References'],['free','Free slide (place things yourself)']];
const DK_DIAGRAMS=[['flow','Flowchart (steps in order)'],['cycle','Cycle (e.g. life cycle)'],['hierarchy','Hierarchy / classification'],['compare','Comparison (A vs B)']];
const DK_HELP={title:'Line 1: subtitle. Further lines: course, teacher, institution or date.',section:'Optional subtitle.',bullets:'One point per line. Start a line with two spaces (or "- -") for a sub-point. **bold**, *italic*, CO~2~ and 10^3^ work.',
 two:'Left column, then a line with only || , then the right column. A first line starting with # is the column heading.',table:'One row per line, cells separated by | . The first row is the header.',
 diagram:'One item per line — or on one line separated by -> . For a hierarchy, indent children with two spaces. For a comparison: "Left heading || Right heading", then one row per line as "left || right".',
 image:'Optional points shown beside the picture (one per line).',question:'The question on the first line(s); after an empty line, hints or options for discussion.',
 quiz:'The question; an empty line; one option per line, with * before the right one; an empty line; "Answer: …" with a short explanation. Without options, only the answer is hidden. While presenting, the answer appears with the next click.',
 photos:'',number:'One to three lines: the number, then | , then what it means. Example: 85% | of plant species use C3 photosynthesis',quote:'The words; the last line starts with a dash: — Name, year',timeline:'One event per line: date | what happened (up to 8).',equation:'The equation, for example v = V~max~[S] / (K~m~ + [S]). After an empty line, one line for each symbol.',refs:'One reference per line. *italic* works.'};
function dkPlain(s){return t153Plain(s)}
function dkFit(paras,w,h,max,min){/* largest font size (units) at which the paragraphs fit in w × h */for(let sz=max;sz>=min;sz-=2){let tot=0;for(const p of paras){const ind=p.bullet?(p.lvl?62:32):0,s=sz*(p.scale||1),cpl=Math.max(4,Math.floor((w-ind-16)/(s*.5))),len=Math.max(1,dkPlain(p.text).length);tot+=Math.ceil(len/cpl)*s*1.2+s*(p.gap??.42)}if(tot<=h-12)return sz}return min}
function dkLines(text){return String(text||'').replace(/\r/g,'').split('\n')}
function dkBullets(text){return dkLines(text).filter(l=>l.trim()).map(l=>{const m=l.match(/^(\s*)(?:(-\s*-|[-*•◦])\s+)?(.*)$/),lvl=(m[1].replace(/\t/g,'    ').length>=2||(m[2]&&/^-\s*-$/.test(m[2])))?1:0;return {text:m[3].trim(),lvl,bullet:true}})}
function dkTableRows(text){return dkLines(text).filter(l=>l.trim()&&!/^\s*\|?\s*:?-{2,}/.test(l)).map(l=>l.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim()))}
function dkHier(text){const lines=dkLines(text).filter(l=>l.trim()).map(l=>{const ind=(l.match(/^\s*/)[0]).replace(/\t/g,'  ').length,t=l.trim().replace(/^[-*•]\s+/,'');return {d:Math.floor(ind/2),t}});const root={t:'',c:[],d:-1},st=[root];lines.forEach(x=>{while(st.length>1&&st[st.length-1].d>=x.d)st.pop();const n={t:x.t,c:[],d:Math.min(x.d,st[st.length-1].d+1)};st[st.length-1].c.push(n);st.push(n)});return root.c}
function dkItems(text){const ls=dkLines(text).map(l=>l.trim()).filter(Boolean);if(ls.length===1&&/->|→/.test(ls[0]))return ls[0].split(/\s*(?:->|→)\s*/).filter(Boolean);return ls.map(l=>l.replace(/^[-*•]\s+|^\d+[.)]\s+/,''))}
function dkBox(E,x,y,w,h,text,o){E.push({k:'rect',x,y,w,h,fill:o.fill,line:o.line,round:o.round??true});const paras=[{text,align:'c',bold:o.bold,color:o.color}];E.push({k:'text',x:x+6,y:y+4,w:w-12,h:h-8,paras,size:dkFit(paras,w-12,h-8,o.max||30,12),valign:'ctr'})}
function dkArrow(E,x1,y1,x2,y2,color){E.push({k:'line',x1,y1,x2,y2,color,arrow:true,w:3})}
function dkDiagram(E,s,T,X,Y,W,H){const type=s.diagram||'flow';
 if(type==='hierarchy'){const roots=dkHier(s.text);if(!roots.length)return;const depth=n=>1+Math.max(0,fcMax(n.c.map(depth))),D=fcMax(roots.map(depth)),leaves=[];const walk=(n,d)=>{n.depth=d;if(!n.c.length)leaves.push(n);n.c.forEach(c=>walk(c,d+1))};roots.forEach(r=>walk(r,0));
  const N=leaves.length,bw=Math.min(300,W/N-24),bh=Math.min(110,H/D-50),rowH=H/D;leaves.forEach((n,i)=>n.cx=X+(i+.5)*W/N);const place=n=>{if(n.c.length){n.c.forEach(place);n.cx=n.c.reduce((a,c)=>a+c.cx,0)/n.c.length}};roots.forEach(place);
  const draw=n=>{const cy=Y+n.depth*rowH+bh/2+10;n.cy=cy;n.c.forEach(c=>{draw(c);E.push({k:'line',x1:n.cx,y1:cy+bh/2,x2:c.cx,y2:c.cy-bh/2,color:T.muted,w:2.5})});dkBox(E,n.cx-bw/2,cy-bh/2,bw,bh,n.t,{fill:n.depth===0?T.accent:n.c.length?T.soft:T.bg,line:n.depth===0?null:T.accent,color:n.depth===0?(T.on):T.fg,bold:n.depth<2,max:28})};
  /* lines are pushed before child boxes so boxes sit on top */const order=[];roots.forEach(draw);return}
 if(type==='compare'){const rows=dkLines(s.text).filter(l=>l.trim()).map(l=>l.split('||').map(x=>x.trim()));if(!rows.length)return;const head=rows[0],body=rows.slice(1),cw=(W-100)/2,hh=90,onA=T.on;
  dkBox(E,X,Y,cw,hh,head[0]||'A',{fill:T.accent,color:onA,bold:1,max:34});dkBox(E,X+cw+100,Y,cw,hh,head[1]||'B',{fill:T.accent2,color:T.on2,bold:1,max:34});E.push({k:'ellipse',x:X+cw+14,y:Y+8,w:72,h:72,fill:T.soft,line:T.line});E.push({k:'text',x:X+cw+14,y:Y+8,w:72,h:72,paras:[{text:'vs',align:'c',bold:1,color:T.muted}],size:26,valign:'ctr'});
  if(body.length){const rh=Math.min(110,(H-hh-30)/body.length);body.forEach((r,i)=>{const y=Y+hh+22+i*rh;[0,1].forEach(j=>{E.push({k:'rect',x:X+j*(cw+100),y,w:cw,h:rh-12,fill:T.soft,round:true});const p=[{text:r[j]||'',align:'l',color:T.fg}];E.push({k:'text',x:X+j*(cw+100)+18,y:y+2,w:cw-36,h:rh-16,paras:p,size:dkFit(p,cw-36,rh-16,30,14),valign:'ctr'})})})}return}
 const items=dkItems(s.text);const n=items.length;if(!n)return;const onA=T.on;
 if(type==='cycle'){const cx=X+W/2,cy=Y+H/2,bw=n>6?220:270,bh=n>6?92:108,rx=W/2-bw/2-10,ry=H/2-bh/2-6,pts=items.map((t,i)=>{const a=-Math.PI/2+i*2*Math.PI/n;return {t,x:cx+rx*Math.cos(a),y:cy+ry*Math.sin(a)}});
  pts.forEach((p,i)=>{const q=pts[(i+1)%n],dx=q.x-p.x,dy=q.y-p.y,k=Math.min((bw/2+16)/Math.max(1,Math.abs(dx)),(bh/2+16)/Math.max(1,Math.abs(dy)));dkArrow(E,p.x+dx*k,p.y+dy*k,q.x-dx*k,q.y-dy*k,T.muted)});
  pts.forEach((p,i)=>dkBox(E,p.x-bw/2,p.y-bh/2,bw,bh,p.t,{fill:i===0?T.accent:T.soft,line:i===0?null:T.accent,color:i===0?onA:T.fg,bold:i===0,max:28}));return}
 /* flow */const per=n<=5?n:Math.ceil(n/2),rows=Math.ceil(n/per),gap=64,bw=(W-(per-1)*gap)/per,bh=Math.min(170,(H-(rows-1)*90)/rows*.8);
 items.forEach((t,i)=>{const r=Math.floor(i/per),c=i%per,x=X+c*(bw+gap),y=Y+(rows===1?(H-bh)/2:r*(bh+90)+(H-rows*bh-(rows-1)*90)/2);items[i]={t,x,y};});
 items.forEach((p,i)=>{const q=items[i+1];if(!q)return;if(q.y===p.y)dkArrow(E,p.x+bw+6,p.y+bh/2,q.x-6,q.y+bh/2,T.muted);else{const my=(p.y+bh+q.y)/2,x1=p.x+bw/2,x2=q.x+bw/2;E.push({k:'line',x1,y1:p.y+bh+6,x2:x1,y2:my,color:T.muted,w:3});E.push({k:'line',x1,y1:my,x2,y2:my,color:T.muted,w:3});dkArrow(E,x2,my,x2,q.y-6,T.muted)}});
 items.forEach((p,i)=>dkBox(E,p.x,p.y,bw,bh,p.t,{fill:i===0||i===n-1?T.accent:T.soft,line:i===0||i===n-1?null:T.accent,color:i===0||i===n-1?onA:T.fg,bold:1,max:30}))}
/* HTML rendering (scales with its container via cqw) */
function dkU(v){return (v/16).toFixed(3)+'cqw'}
function dkRunsHTML(p){return t153Inline(p.text)}
const DK_IMG={};
/* ---------- PowerPoint (.pptx) writer: every element becomes a native, editable shape ---------- */
const DK_EMU=7620;
/* 1600 units = 12 192 000 EMU (13.333 in) */
function dkX(s){return String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'')}
function dkE(v){return Math.round(v*DK_EMU)}
function dkPt(u){return Math.max(800,Math.round(u*0.6*100))}
/* units → hundredths of a point */
const DK_NS='xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
const DK_GRP='<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
function dkRun(r,sz,color,o={}){return `<a:r><a:rPr lang="en-GB" sz="${sz}"${r.b||o.b?' b="1"':''}${r.i||o.i?' i="1"':''}${r.sup?' baseline="30000"':r.sub?' baseline="-25000"':''} dirty="0"><a:solidFill><a:srgbClr val="${color}"/></a:solidFill><a:latin typeface="${r.code?'Consolas':'Calibri'}"/><a:cs typeface="${r.code?'Consolas':'Calibri'}"/></a:rPr><a:t>${dkX(r.t)}</a:t></a:r>`}
function dkParas(e){return e.paras.map(p=>{const s=e.size*(p.lvl?.86:1),sz=dkPt(s),runs=t153Runs(p.text||'').map(r=>dkRun(r,sz,p.color||'1F2937',{b:p.bold,i:p.italic})).join('')||'',algn=p.align==='c'?'ctr':p.align==='r'?'r':'l';
 const bul=p.bullet?`<a:buClr><a:srgbClr val="${e.bulletColor||p.color||'1F2937'}"/></a:buClr><a:buFont typeface="Arial"/><a:buChar char="${p.lvl?'–':'•'}"/>`:'<a:buNone/>';
 return `<a:p><a:pPr algn="${algn}"${p.bullet?` marL="${dkE(p.lvl?62:32)}" indent="${-dkE(26)}"`:''}><a:lnSpc><a:spcPct val="100000"/></a:lnSpc><a:spcAft><a:spcPts val="${Math.round(e.size*(p.gap??.42)*0.6*100)}"/></a:spcAft>${bul}</a:pPr>${runs}<a:endParaRPr lang="en-GB" sz="${sz}" dirty="0"/></a:p>`}).join('')}
function dkTheme(name){const T=DK_THEMES.classic;return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="${name}"><a:themeElements><a:clrScheme name="FieldClass"><a:dk1><a:srgbClr val="1F2937"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="1F3A68"/></a:dk2><a:lt2><a:srgbClr val="EEF4FF"/></a:lt2><a:accent1><a:srgbClr val="3568D4"/></a:accent1><a:accent2><a:srgbClr val="16A34A"/></a:accent2><a:accent3><a:srgbClr val="C2410C"/></a:accent3><a:accent4><a:srgbClr val="7C3AED"/></a:accent4><a:accent5><a:srgbClr val="0891B2"/></a:accent5><a:accent6><a:srgbClr val="B45309"/></a:accent6><a:hlink><a:srgbClr val="2456C7"/></a:hlink><a:folHlink><a:srgbClr val="7C3AED"/></a:folHlink></a:clrScheme><a:fontScheme name="FieldClass"><a:majorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="FieldClass"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst><a:lnStyleLst><a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="19050"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="28575"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst></a:fmtScheme></a:themeElements><a:objectDefaults/><a:extraClrSchemeLst/></a:theme>`}
function t154NewSlide(layout,title,text,o={}){return {id:tUid()+'_'+Math.random().toString(36).slice(2,6),layout,title:title||'',text:text||'',notes:o.notes||'',...(o.images?{images:o.images}:{}),diagram:o.diagram||'',caption:o.caption||'',image:o.image||null}}
function t154ParseAI(text){const ls=String(text||'').replace(/\r/g,'').replace(/^```\w*\n?|```\s*$/gm,'').split('\n');let title='',cur=null;const slides=[];
 const push=()=>{if(!cur)return;if(cur.diagram){slides.push(t154NewSlide('diagram',cur.title,cur.diagram.items.join('\n'),{diagram:cur.diagram.type,notes:cur.notes.join(' ')}));if(cur.lines.length)slides.push(t154NewSlide('bullets',cur.title,cur.lines.join('\n')))}
  else if(cur.table.length)slides.push(t154NewSlide('table',cur.title,cur.table.join('\n'),{notes:cur.notes.join(' ')}));else if(cur.q)slides.push(t154NewSlide('question',cur.title||'Discussion',cur.q+(cur.lines.length?'\n\n'+cur.lines.join('\n'):''),{notes:cur.notes.join(' ')}));else slides.push(t154NewSlide('bullets',cur.title,cur.lines.join('\n'),{notes:cur.notes.join(' ')}));cur=null};
 ls.forEach(raw=>{const l=raw.replace(/\s+$/,'');let m;if(!l.trim())return;
  if(m=l.match(/^#\s+(.*)$/)){title=m[1].trim();return}
  if(m=l.match(/^#{2,3}\s+(?:Slide\s*\d*[:.-]?\s*)?(.*)$/i)){push();cur={title:m[1].trim(),lines:[],notes:[],table:[]};return}
  if(!cur)cur={title:title||'Slide',lines:[],notes:[],table:[]};
  if(m=l.match(/^\s*(?:\*\*)?Notes?:?(?:\*\*)?:?\s*(.*)$/i)){cur.notes.push(m[1]);cur._n=true;return}
  if(m=l.match(/^\s*Diagram\s*\((\w+)\)\s*:\s*(.*)$/i)){const type=['flow','cycle','hierarchy','compare'].includes(m[1].toLowerCase())?m[1].toLowerCase():'flow';cur.diagram={type,items:type==='compare'?[m[2]]:m[2].split(/\s*(?:->|→)\s*/).filter(Boolean)};cur._n=false;return}
  if(cur.diagram&&cur.diagram.type!=='flow'&&cur.diagram.type!=='cycle'&&/\|\|/.test(l)){cur.diagram.items.push(l.trim().replace(/^[-*]\s+/,''));return}
  if(m=l.match(/^\s*Question:\s*(.*)$/i)){cur.q=m[1];cur._n=false;return}
  if(/^\s*\|/.test(l)){cur.table.push(l.trim());return}
  if(m=l.match(/^(\s*)[-*•]\s+(.*)$/)){cur.lines.push((m[1].length>=2?'  ':'')+m[2]);cur._n=false;return}
  if(cur._n){cur.notes.push(l.trim());return}cur.lines.push(l.trim())});
 push();return {title,slides}}
/* Resource library row (a step of t152ResRow): buttons for study materials and presentations */
function t153ResRowTools(m,h){if(m._auto==='sm')h=h.replace(/<div class="toolbar" style="margin:0;flex-wrap:wrap;justify-content:flex-end">[\s\S]*?<\/div><\/div>$/,`<div class="toolbar" style="margin:0;flex-wrap:wrap;justify-content:flex-end"><button class="secondary small" data-onclick="t153Open('${m._ref}')">Open</button><button class="secondary small" data-onclick="t153Export('${m._ref}','docx')">Word</button></div></div>`);
 if(m._auto==='deck')h=h.replace(/<div class="toolbar" style="margin:0;flex-wrap:wrap;justify-content:flex-end">[\s\S]*?<\/div><\/div>$/,`<div class="toolbar" style="margin:0;flex-wrap:wrap;justify-content:flex-end"><button class="secondary small" data-onclick="t154Open('${m._ref}')">Open</button><button class="secondary small" data-onclick="t154Present('${m._ref}')">▶ Present</button><button class="secondary small" data-onclick="t154Pptx('${m._ref}')">PowerPoint</button></div></div>`);return h}
/* each syllabus topic offers notes and slides */
/* Syllabus topic links (a step of t152UnitsPanel): 📝 Notes and 🖥 Slides */
function t153UnitsLinks(c,h){return h.replace(/<div class="t152links">/g,(m,off)=>m).replace(/<div class="t152links">([\s\S]*?)<\/div><\/div>\s*<div class="t152tact"><button class="secondary small" data-onclick="t152MoveTopic\('([^']+)'/g,(all,links,tid)=>`<div class="t152links">${links}<a href="#" data-onclick="t153New({courseId:'${c.id}',topicIds:['${tid}']});return false">📝 Notes</a><a href="#" data-onclick="t154NewDialog({courseId:'${c.id}',topicIds:['${tid}']});return false">🖥 Slides</a></div></div>\n  <div class="t152tact"><button class="secondary small" data-onclick="t152MoveTopic('${tid}'`)}
/* sample workspace: a worked study material and slides made from it */
const T153_SAMPLE=`# Measuring biodiversity: diversity indices

## Introduction
A community is described not only by how many species it contains but also by how evenly the individuals are shared among them. **Diversity indices** combine these two components — **species richness** and **evenness** — into one number, so that sites, seasons or habitats can be compared.

## Species richness
**Species richness (S)** is the number of species recorded in a sample. It is simple to report but depends strongly on sampling effort: a larger sample usually finds more species, so richness should be compared at equal sample sizes (by rarefaction).

## Shannon index
The Shannon index is **H′ = −Σ p~i~ ln p~i~**, where p~i~ is the proportion of individuals belonging to species *i*. H′ is 0 when there is one species and increases with both richness and evenness; values between 1.5 and 3.5 are common in field data.

## Simpson index
Simpson's index **D = Σ p~i~^2^** is the probability that two individuals drawn at random belong to the same species. Because a larger D means *lower* diversity, it is usually reported as **1 − D** (the Gini–Simpson index) or as **1/D**. It is dominated by the commonest species.

## Evenness
Pielou's evenness **J′ = H′ / ln S** compares the observed H′ with the maximum possible for S species; it ranges from 0 to 1, where 1 means every species is equally abundant.

## Comparison
| Measure | What it reflects | Sensitive to |
|---|---|---|
| Richness (S) | Number of species | Sample size, rare species |
| Shannon H′ | Richness and evenness | Rare species (moderately) |
| Simpson 1 − D | Dominance | Common species |
| Evenness J′ | Equitability | Estimate of S |

## Worked example
A pond yields 50 individuals of *Ischnura*, 30 of *Ceriagrion* and 20 of *Agriocnemis* (100 in all).
- Proportions: 0.5, 0.3 and 0.2
- H′ = −(0.5 ln 0.5 + 0.3 ln 0.3 + 0.2 ln 0.2) = 1.03
- Simpson D = 0.25 + 0.09 + 0.04 = 0.38, so 1 − D = 0.62
- J′ = 1.03 / ln 3 = 0.94

## Exam-oriented summary
- Diversity has two components: richness and evenness.
- H′ uses natural logarithms; state the base you used.
- Report Simpson's index as 1 − D or 1/D, and say which.
- Compare richness only at equal sampling effort.

## Short-answer questions
**Q1.** Why is species richness alone a poor measure of diversity?

**Answer:** It ignores how evenly individuals are distributed among species, and it rises with sampling effort.

**Q2.** A community has 4 species with equal abundance. What is its Pielou evenness?

**Answer:** J′ = 1, because H′ equals its maximum, ln 4.

## Further reading
1. Magurran, A. E. (2004). *Measuring Biological Diversity*. Blackwell Publishing.
`;
/*fc-engine:end*/
