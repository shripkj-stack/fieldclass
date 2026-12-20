/*fc-engine:begin*/
/* Computation from 030-v1-12-small-gaps-tasks-card-actions-teaching-import-syll.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* Home renders during start-up, before this part of the script has run, so nothing here may rely on module-level values */
function taskSort(a,b){const P=['High','Normal','Low'],da=a.due||'9999',db=b.due||'9999';return da<db?-1:da>db?1:P.indexOf(a.priority||'Normal')-P.indexOf(b.priority||'Normal')}
/* ---------- 3. import teaching data (file made by “Export teaching data”) ---------- */
const TEACH_KEYS=[['programmes','programmes','Programmes'],['courses','courses','Courses'],['lectures','lectures','Planned lectures'],['syllabusVersions','syllabusVersions','Syllabus versions'],['studyMaterials','studyMaterials','Study materials'],['decks','decks','Presentations'],['graphics','graphics','Diagrams and infographics'],['syllabusTopics','courseTopics','Syllabus topics'],['materials','teachingMaterials','Resource library'],['schedule','teachingSchedule','Scheduled classes'],['assignments','assignments','Assignments'],['questions','questions','Questions'],['paperDrafts','paperDrafts','Saved papers'],['quizzes','quizzes','Student quizzes'],['quizResults','quizResults','Quiz results']];
/* ---------- 4. paste a whole syllabus ---------- */
const SYL_UNIT_RE=/^(unit|module|chapter|part|section|block|paper|theme)\s*[-–—:.]?\s*([0-9]+|[ivxlc]+|[a-z])\b\s*[-–—:.)]*\s*(.*)$/i;
function sylParse(text,{splitSemicolons=true}={}){const units=[],topics=[];let unit='',unitHours=null;
 const hoursRe=/[\s,;]*[\(\[]?\s*(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hour|hours|l|lec|lect|lectures?|classes?|periods?)\.?\s*[\)\]]?\s*$/i;
 for(let raw of String(text||'').replace(/\r/g,'').split('\n')){let line=raw.replace(/\t+/g,' | ').trim();if(!line)continue;
  if(line.includes('|')){const p=line.split('|').map(x=>x.trim());if(p.length>=2){const h=p[2]?parseFloat(p[2]):NaN;if(p[0])unit=p[0];if(p[1])topics.push({unit,topic:p[1],hours:Number.isFinite(h)?h:''});continue}}
  const um=line.match(SYL_UNIT_RE);if(um){let title=um[3].trim(),h=null;const hm=title.match(hoursRe);if(hm){h=parseFloat(hm[1]);title=title.slice(0,hm.index).trim()}title=title.replace(/[\s,;:–—-]+$/,'').trim();const label=`${um[1][0].toUpperCase()+um[1].slice(1).toLowerCase()} ${um[2].toUpperCase()}`;
   const inline=title.split(/[;]/).map(x=>x.trim()).filter(Boolean);unit=label;unitHours=h;units.push({label,hours:h});
   /* "Unit 2: Ecology – ecosystems; food chains" → title before a dash, topics after */
   const dash=title.match(/^(.{2,60}?)\s+[–—-]\s+(.+)$/);if(dash&&(dash[2].includes(';')||dash[2].includes(','))){unit=`${label}: ${dash[1].trim()}`;units[units.length-1].label=unit;for(const t of dash[2].split(splitSemicolons?/[;]/:/$^/).map(x=>x.trim()).filter(Boolean))topics.push({unit,topic:t,hours:''})}
   else if(title&&splitSemicolons&&inline.length>1){for(const t of inline)topics.push({unit,topic:t,hours:''})}
   else if(title){unit=`${label}: ${title}`;units[units.length-1].label=unit}continue}
  if(/:$/.test(line)&&line.length<80&&!hoursRe.test(line)){unit=line.slice(0,-1).trim();units.push({label:unit,hours:null});continue}
  line=line.replace(/^\s*(?:[-*•▪◦·●○➢➤►]+|\(?\d+(?:\.\d+)*[.)]|\(?[a-z][.)]|\(?[ivx]+[.)])\s+/i,'').trim();if(!line)continue;
  const parts=splitSemicolons?line.split(/;\s*/):[line];for(let p of parts){p=p.trim();if(!p)continue;let h='';const hm=p.match(hoursRe);if(hm&&hm.index>0){h=parseFloat(hm[1]);p=p.slice(0,hm.index).trim().replace(/[,;:–—-]+$/,'').trim()}if(p)topics.push({unit,topic:p,hours:h})}}
 /* spread a unit's hours over its topics when only the unit has hours */
 units.forEach(u=>{if(u.hours==null)return;const t=topics.filter(x=>x.unit===u.label||x.unit.startsWith(u.label));if(t.length&&t.every(x=>x.hours===''))t.forEach(x=>x.hours=Math.round(u.hours/t.length*10)/10)});return topics}
/*fc-engine:end*/
