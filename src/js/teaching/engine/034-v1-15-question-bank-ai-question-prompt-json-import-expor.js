/*fc-engine:begin*/
/* Computation from 034-v1-15-question-bank-ai-question-prompt-json-import-expor.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
const QJ_DEFAULT_MARKS={'MCQ':1,'True/False':1,'Fill in the blank':1,'Short answer':2,'Long answer':5,'Diagram':4,'Practical':5,'Case-based':4};
const QJ_DIFF_MIX={balanced:[30,50,20],easy:[50,40,10],hard:[15,45,40],equal:[34,33,33]};
const QJ_CSEP=' — Content: ';
function qjSplitTopic(line){const k=line.indexOf(QJ_CSEP);return k<0?{name:line.trim(),content:''}:{name:line.slice(0,k).trim(),content:line.slice(k+QJ_CSEP.length).trim()}}
/* ---------- the prompt ---------- */
function qjPrompt(c){const counts=Q_TYPES.map(t=>[t,Math.max(0,Math.round(+c.counts[t]||0))]).filter(x=>x[1]>0),total=counts.reduce((s,x)=>s+x[1],0),mix=QJ_DIFF_MIX[c.mix]||QJ_DIFF_MIX.balanced,topics=String(c.topics||'').split('\n').map(x=>x.replace(/^[-•*\d.)\s]+/,'').trim()).filter(Boolean),blooms=(c.blooms&&c.blooms.length?c.blooms:Q_BLOOM);
 const langLine={'English':'Write in clear academic English.','Bengali':'Write the questions, options and answers in Bengali (বাংলা). Keep scientific names and standard technical terms in English where that is normal in Bengali-medium teaching. Keep the JSON field names and the values of "type", "difficulty" and "bloom" in English exactly as specified.','Bilingual':'Write each question in English followed by its Bengali translation on a new line (use \\n). Options and answers may be bilingual in the same way. Keep the JSON field names and the values of "type", "difficulty" and "bloom" in English exactly as specified.'}[c.lang]||'Write in clear academic English.';
 const rules={'MCQ':`"MCQ": exactly 4 options in "options"; exactly ONE is correct; "correct" is its letter (A, B, C or D). Distractors must be plausible, similar in length and style, and clearly wrong to an expert. Vary the position of the correct answer across questions. Avoid "All of the above" / "None of the above" except very rarely, and avoid negatively worded stems unless the word NOT is in capitals. "answer": one or two sentences explaining why the correct option is right (shown to students as feedback).`,
  'True/False':`"True/False": "options": ["True", "False"]; "correct": "A" if the statement is true, "B" if false. Make the statement unambiguously true or false; balance true and false items. "answer": a one-sentence explanation.`,
  'Fill in the blank':`"Fill in the blank": mark the blank in "question" with _____ (five underscores); put the missing word(s) in "answer"; "options": [], "correct": "".`,
  'Short answer':`"Short answer": "answer" lists the marking points, each followed by its marks in brackets, e.g. "Definition (1); example (1)". The marks must add up to "marks".`,
  'Long answer':`"Long answer": "answer" is a structured marking scheme (main points with marks, examples, diagram if expected) adding up to "marks".`,
  'Diagram':`"Diagram": ask the student to draw and label a structure, cycle or apparatus, OR to identify/label parts of a given figure; "answer" lists the expected labels/features with marks. If the student must look at a picture, add "figure": a one-line description of the picture the teacher should attach (do not try to draw it or embed an image).`,
  'Practical':`"Practical": based on a laboratory or field procedure (e.g. collection, preservation, sampling, measurement, identification); "answer" gives the expected steps, observations and inference with marks.`,
  'Case-based':`"Case-based": start "question" with a short case, field observation or data passage (60–150 words), then ask the question; "answer" gives the expected answer with marks.`};
 return `You are an experienced university teacher and examiner in ${c.course||'biology'}. Write examination questions and return them ONLY as JSON, for import into my question bank (FieldClass → Teaching Studio → Question bank → Import JSON).

COURSE: ${c.course||'(not specified)'}
STUDENTS: ${c.level||'undergraduate'}
${topics.length?(()=>{const T=topics.map(qjSplitTopic),hasC=T.some(t=>t.content);return `TOPICS — cover them evenly, and copy the topic name exactly into the "topic" field${hasC?' (the topic name only, without its content)':''}:\n${T.map(t=>'- '+t.name+(t.content?`\n    Content to cover: ${t.content}`:'')).join('\n')}${hasC?'\nBase the questions on the content listed under each topic, spread across its parts.':''}`})():'TOPICS: choose suitable topics from the course and put a short topic name in the "topic" field.'}
${String(c.source||'').trim()?`\nSOURCE MATERIAL — base every question on this text (do not test anything that is not in it):\n"""\n${String(c.source).trim()}\n"""\n`:''}
NUMBER OF QUESTIONS (${total} in total):
${counts.map(([t,n])=>`- ${t}: ${n} question${n>1?'s':''}, ${+c.marks[t]||QJ_DEFAULT_MARKS[t]} mark${(+c.marks[t]||QJ_DEFAULT_MARKS[t])>1?'s':''} each`).join('\n')||'- (choose)'}

DIFFICULTY — field "difficulty", exactly one of: Easy, Moderate, Difficult. Aim for about ${mix[0]}% Easy, ${mix[1]}% Moderate and ${mix[2]}% Difficult.

BLOOM'S LEVEL — field "bloom", exactly one of: Remember, Understand, Apply, Analyse, Evaluate, Create. Use these levels, spread across the questions: ${blooms.join(', ')}. The task in the question must match the level: Remember = define, name, list, identify; Understand = explain, describe, classify, give reasons; Apply = calculate, use, predict, solve; Analyse = compare, distinguish, interpret data, find the cause; Evaluate = judge, justify, assess, criticise; Create = design, plan, propose, construct.

LANGUAGE: ${langLine}

RULES FOR EACH QUESTION TYPE:
${counts.length?counts.map(([t])=>'- '+rules[t]).join('\n'):Object.values(rules).map(r=>'- '+r).join('\n')}

RULES FOR ALL QUESTIONS:
- Scientifically accurate and up to date; use currently accepted scientific names and terminology.
- Clear, unambiguous and self-contained (no images or tables; describe any data in words or as plain-text numbers).
- Suitable for the students above; no trick questions; no duplicates or near-duplicates.
- Plain text only — no Markdown, HTML or italics. Write scientific names normally.${String(c.extra||'').trim()?`\n- ${String(c.extra).trim().split('\n').join('\n- ')}`:''}

OUTPUT — return one JSON object only: no introduction, no explanation, no Markdown code fences.
{
  "format": "brtd-questions",
  "version": 1,
  "questions": [
    {
      "course": "${String(c.course||'Course name').replace(/"/g,'\\"')}",
      "topic": "Topic name",
      "type": "MCQ",
      "difficulty": "Moderate",
      "bloom": "Understand",
      "marks": 1,
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct": "B",
      "answer": "Why B is correct"
    }
  ]
}

FIELD RULES:
- "figure" (optional, any type): only when the question refers to a picture the student must look at — describe that picture in one line (e.g. "Photograph of a damselfly in the copulation wheel"). The teacher attaches the real picture later.
- "type" is exactly one of: ${Q_TYPES.join(', ')}.
- "marks" is a number. "options" is [] and "correct" is "" for every type except MCQ and True/False.
- Do not put letters such as "A)" in front of options — the app adds them.
- Use straight double quotes; write a double quote inside text as \\" and a line break as \\n.
- Before you answer, check every MCQ and True/False item: exactly one option is correct and "correct" points to it.
- If the reply would become too long, stop after a complete question, close the JSON properly, and tell me nothing else — I will ask for the rest.`}
/* ---------- reading AI replies and files ---------- */
/* complete {…} objects (string-aware, nested braces allowed) that look like questions; used to rescue a cut-off reply */
function qjBalancedObjects(t){const res=[];let i=0;while(i<t.length){const st=t.indexOf('{',i);if(st<0)break;let d=0,inS=false,e=false,end=-1;for(let k=st;k<t.length;k++){const ch=t[k];if(inS){if(e)e=false;else if(ch==='\\')e=true;else if(ch==='"')inS=false;continue}if(ch==='"')inS=true;else if(ch==='{')d++;else if(ch==='}'){d--;if(d===0){end=k;break}}}
 if(end<0)break;const chunk=t.slice(st,end+1);if(/"(question|stem|text|prompt)"\s*:/.test(chunk)&&!/"questions"\s*:/.test(chunk)){res.push(chunk);i=end+1}else i=st+1}return res}
function qjExtractJSON(text){let t=String(text||'').replace(/^﻿/,'').replace(/```(?:json|JSON)?/g,'\n');const blocks=[];let i=0;
 while(i<t.length){const s=t.slice(i).search(/[\[{]/);if(s<0)break;const st=i+s;let depth=0,inStr=false,esc2=false,end=-1;for(let k=st;k<t.length;k++){const ch=t[k];if(inStr){if(esc2)esc2=false;else if(ch==='\\')esc2=true;else if(ch==='"')inStr=false;continue}if(ch==='"')inStr=true;else if(ch==='{'||ch==='[')depth++;else if(ch==='}'||ch===']'){depth--;if(depth===0){end=k;break}}}
  if(end<0){blocks.push({text:t.slice(st),open:true});break}blocks.push({text:t.slice(st,end+1)});i=end+1}
 const parse=s=>{try{return {v:JSON.parse(s)}}catch(e){const fixed=s.replace(/[“”]/g,'"').replace(/,\s*([}\]])/g,'$1').replace(/^\s*\/\/.*$/gm,'');try{return {v:JSON.parse(fixed),fixed:true}}catch(e2){return {err:e2.message}}}};
 const out=[],errs=[];for(const b of blocks){if(b.text.length<2)continue;const r=parse(b.text);if(r.v!==undefined){out.push(r.v)}else if(/"question"|"stem"/.test(b.text)){/* salvage complete objects from a truncated or broken reply */let salv=0;for(const o of qjBalancedObjects(b.text)){const r2=parse(o);if(r2.v&&qjFlatten(r2.v).length){out.push(r2.v);salv++}}errs.push(b.open?`The reply was cut off before the JSON was closed${salv?`; ${fcPl(salv,'question','complete ')} were recovered`:''}. Ask the assistant to continue, then paste the rest.`:`Part of the text is not valid JSON (${r.err})${salv?`; ${fcPl(salv,'question','complete ')} were recovered`:''}.`)}}
 return {values:out,errors:errs}}
function qjFlatten(v,out=[]){if(Array.isArray(v)){v.forEach(x=>qjFlatten(x,out))}else if(v&&typeof v==='object'){if(Array.isArray(v.questions)){const course=v.course||v.subject||'';v.questions.forEach(q=>out.push(q&&typeof q==='object'&&course&&!q.course&&!q.subject?{...q,course}:q))}else if(v.question||v.stem||v.text||v.prompt)out.push(v)}return out}
const QJ_TYPE_MAP=[[/^(mcq|multiple[\s-]*choice|mcqs|single[\s-]*best|objective)/i,'MCQ'],[/^(true|t\s*\/\s*f|tf$|true[\s-]*(or|\/)[\s-]*false)/i,'True/False'],[/^(fill|blank|gap|completion)/i,'Fill in the blank'],[/^(very[\s-]*short|short|brief|saq)/i,'Short answer'],[/^(long|essay|descriptive|laq|broad)/i,'Long answer'],[/^diagram/i,'Diagram'],[/^(practical|lab|experiment|field)/i,'Practical'],[/^(case|data|passage|scenario|source)/i,'Case-based']];
function qjNormType(t){t=String(t||'').trim();if(!t)return '';const ex=Q_TYPES.find(x=>x.toLowerCase()===t.toLowerCase());if(ex)return ex;for(const [re,v] of QJ_TYPE_MAP)if(re.test(t))return v;return null}
function qjNormDiff(d){d=String(d||'').trim().toLowerCase();if(!d)return '';if(/^(easy|simple|low|basic)/.test(d))return 'Easy';if(/^(moderate|medium|average|intermediate|mid)/.test(d))return 'Moderate';if(/^(difficult|hard|high|challenging|advanced)/.test(d))return 'Difficult';return null}
function qjNormBloom(b){b=String(b||'').trim().toLowerCase().replace(/^(bloom'?s?\s*(level)?\s*[:\-]?\s*)/,'');if(!b)return '';const m=[[/^(remember|knowledge|recall)/,'Remember'],[/^(understand|comprehen)/,'Understand'],[/^(appl)/,'Apply'],[/^(analy)/,'Analyse'],[/^(evaluat)/,'Evaluate'],[/^(creat|synthes)/,'Create']];for(const [re,v] of m)if(re.test(b))return v;return null}
function qjNormItem(raw,i){const g=(...ks)=>{for(const k of ks){for(const kk of Object.keys(raw)){if(kk.toLowerCase().replace(/[\s_'-]/g,'')===k)return raw[kk]}}return undefined};const issues=[],notes=[];
 const question=String(g('question','stem','text','prompt','questiontext')??'').trim();if(!question)issues.push('no question text');
 let rawType=g('type','questiontype','qtype','format'),type=qjNormType(rawType);if(type===null){issues.push(`unknown type “${rawType}”`);type=''}if(!type){type=g('options')&&[].concat(g('options')).length>2?'MCQ':'Short answer';if(rawType==null)notes.push(`type not given — set to ${type}`)}
 let diff=qjNormDiff(g('difficulty','level','difficultylevel'));if(diff===null){notes.push(`difficulty “${g('difficulty','level')}” not recognised — set to Moderate`);diff='Moderate'}if(!diff)diff='Moderate';
 let bloom=qjNormBloom(g('bloom','blooms','bloomlevel','bloomslevel','bloomstaxonomy','cognitivelevel','objective'));if(bloom===null){notes.push(`Bloom’s level “${g('bloom','blooms','bloomlevel')}” not recognised — left empty`);bloom=''}
 let marks=Number(g('marks','mark','score','points'));if(!(marks>0)){marks=QJ_DEFAULT_MARKS[type]||1;if(g('marks','mark')!==undefined)notes.push('marks not a positive number — default used')}
 let opts=g('options','choices','alternatives');if(opts&&!Array.isArray(opts)&&typeof opts==='object')opts=Object.keys(opts).sort().map(k=>opts[k]);opts=(Array.isArray(opts)?opts:typeof opts==='string'&&opts.includes('|')?opts.split('|'):[]).map(o=>String(o&&typeof o==='object'?(o.text??o.option??o.label??''):o).replace(/^\s*(\(?[A-Ha-h1-8]\s*[).:\-]|\([A-Ha-h1-8]\))\s+/,'').trim()).filter(Boolean);
 let correct='';const rawC=g('correct','correctoption','correctanswer','answerkey','key','rightanswer');
 if(type==='True/False'){if(!opts.length)opts=['True','False'];if(opts.length===2&&/^t/i.test(opts[1])&&/^f/i.test(opts[0]))opts=['True','False'];}
 if(type==='MCQ'||type==='True/False'){if(opts.length<2)issues.push('needs at least two options');const c=rawC;
  if(typeof c==='number'&&Number.isInteger(c)){correct=c>=1&&c<=opts.length?OPT_LETTERS[c-1]:c===0?'A':''}
  else if(typeof c==='boolean'){correct=c?'A':'B'}
  else if(c!=null&&String(c).trim()){const s=String(c).trim(),m=s.match(/^\(?([A-Ha-h])\)?(?:[).:\s]|$)/);if(m&&OPT_LETTERS.indexOf(m[1].toUpperCase())<opts.length)correct=m[1].toUpperCase();else if(/^\d+$/.test(s)&&+s>=1&&+s<=opts.length)correct=OPT_LETTERS[+s-1];else{const k=opts.findIndex(o=>o.toLowerCase()===s.toLowerCase().replace(/^\(?[a-h][).:]\s*/,''));if(k>=0)correct=OPT_LETTERS[k];else if(type==='True/False'&&/^(t|true|yes)$/i.test(s))correct='A';else if(type==='True/False'&&/^(f|false|no)$/i.test(s))correct='B'}}
  if(!correct)issues.push('no valid correct option')}else{opts=[]}
 let answer=String(g('answer','explanation','rationale','markingscheme','modelanswer','solution')??'').trim();if((type==='MCQ'||type==='True/False')&&g('answer')!==undefined&&g('explanation')!==undefined)answer=String(g('explanation')).trim();
 if(type!=='MCQ'&&type!=='True/False'&&!answer&&rawC&&String(rawC).trim())answer=String(rawC).trim();
 const imRaw=g('image','picture','img','figureimage');let image=null;if(imRaw){const src=typeof imRaw==='string'?imRaw:String(imRaw.src||imRaw.data||'');if(qimgSafe(src))image={src,w:+imRaw.w||0,h:+imRaw.h||0,caption:String(imRaw.caption||'').trim(),size:['s','m','l'].includes(imRaw.size)?imRaw.size:'m'};else notes.push('picture ignored — only pictures embedded as data: URLs can be imported')}const figRaw=g('figure','figuredescription','diagramdescription','imagedescription','picturedescription','picturenote');const figure=typeof figRaw==='string'?figRaw.trim():'';if(figure&&!image)notes.push('picture needed: '+figure.slice(0,60));
 return {i,ok:!issues.length,issues,notes,rec:{image,figure,question,subject:String(g('course','subject','paper','coursename')??'').trim(),topic:qjSplitTopic(String(g('topic','unit','chapter','subtopic')??'').trim()).name,type,marks,difficulty:diff,bloom,options:opts,correct,answer}}}
/*fc-engine:end*/
