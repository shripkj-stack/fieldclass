/*fc-engine:begin*/
/* ===== The workspace (v1.60): every kind of record FieldClass keeps, in one place =====
   kind   list = a list of records · record = one object (or null) · settings = an object of choices · value = one value
   mine   counts as your own work (backup status, the recovery card)
   lazy   a list that is created only when first used · fill  a value that is always present (def when missing)
   When you add a new kind of record, add it here. Loading, restoring and merging then check it, the restore preview
   names it, and the backup status counts it if it is marked mine. */
const FC_WORKSPACE=[
 // Research Hub and literature
 ['projects','list','Projects',{mine:1}],['literature','list','Literature records',{mine:1}],['screening','list','Screening records'],
 ['extractions','list','Extraction records'],['manuscripts','list','Manuscripts',{mine:1}],['tasks','list','Tasks',{mine:1}],['activeProject','value','Active project',{type:'string',def:''}],
 ['prisma','settings','PRISMA flow counts'],['screenHL','settings','Screening highlights'],['screenDual','settings','Two-reviewer screening'],
 // Several reviews in one workspace (v1.85): the open one is in the usual lists, the others are kept here
 ['reviews','list','Reviews',{mine:1,lazy:1}],['reviewId','value','Open review',{type:'string',def:'main'}],['extractCfg','settings','Fields of the evidence records'],
 // Review reproducibility (v1.62)
 ['searchStrategies','list','Search strategies',{mine:1,lazy:1}],['importBatches','list','Imported reference files',{lazy:1}],['reviewLog','list','Review change log',{lazy:1}],
 ['extractionVersions','list','Earlier versions of extraction records',{lazy:1}],['robAssessments','list','Risk-of-bias assessments',{mine:1,lazy:1}],
 ['gradeAssessments','list','Certainty (GRADE) ratings',{mine:1,lazy:1}],['reviewCfg','settings','Review settings'],
 // Meta-Analysis Studio
 ['metaStudies','list','Meta-analysis effects',{mine:1}],['metaHistory','list','Saved meta-analyses'],['metaAnalysis','record','Last meta-analysis'],
 ['metaAnalysisProject','value','Meta-analysis project',{type:'string',def:'',fill:1}],['metaML','settings','Multilevel model settings'],
 ['metaRegCfg','settings','Meta-regression settings'],['forestOpts','settings','Forest plot settings'],
 // Data Laboratory and data quality
 ['datasets','list','Datasets',{mine:1}],['dataQualityLogs','list','Data-quality logs'],['dataValidationRules','list','Data validation rules'],
 ['auditLog','list','Audit log'],['datasetVersions','list','Dataset versions',{lazy:1}],['sheetDesigner','settings','Data sheet designer'],
 // Statistics Lab and data visualisation
 ['testGuide','record','Test guide answers'],['mixedCfg','settings','Mixed model settings'],['behaviourRec','record','Field recorder of behaviour'],['groupChart','settings','Group chart settings'],
 ['multiSite','settings','Many-sites settings'],['analyses','list','Analysis history',{mine:1,lazy:1}],['analysisLog','record','Analysis log (tamper-evident)'],['analysisPlans','list','Analysis plans',{mine:1}],['recipes','list','Analysis recipes',{mine:1}],['dvCfg','settings','Data visualisation settings'],
 // Teaching Studio
 ['questions','list','Question bank',{mine:1}],['courses','list','Courses',{mine:1}],['courseTopics','list','Syllabus topics'],
 ['programmes','list','Programmes'],['syllabusVersions','list','Syllabus versions'],['lectures','list','Lectures',{mine:1}],
 ['teachingMaterials','list','Teaching resources',{mine:1}],['teachingSchedule','list','Classes'],['assignments','list','Assignments',{mine:1}],
 ['studyMaterials','list','Study materials',{mine:1}],['decks','list','Presentations',{mine:1}],['graphics','list','Diagrams',{mine:1}],['boards','list','Blackboards',{mine:1,lazy:1}],
 ['paperDrafts','list','Saved exam papers',{mine:1}],['paperLog','list','Question usage history',{lazy:1}],
 ['quizzes','list','Quizzes',{mine:1,lazy:1}],['quizResults','list','Quiz results',{mine:1,lazy:1}],['examWorking','record','Exam paper being written'],
 ['coverageCfg','settings','Syllabus coverage settings'],['lecUI','settings','Lecture planner view'],['questionPromptCfg','settings','AI question prompt settings'],
 // You and the app
 ['profile','settings','Your profile'],['trash','list','Recently deleted',{lazy:1}],['otherVersions','list','Versions kept from another window',{lazy:1}],['welcomeDone','value','Welcome card hidden',{type:'boolean',def:false}],
 ['useAs','value','How you use FieldClass',{type:'string',def:''}],
 ['appVersion','value','FieldClass version',{type:'string',def:''}],['_savedAt','value','Last saved',{type:'number',def:0}]];
const FC_WS=Object.fromEntries(FC_WORKSPACE.map(([key,kind,label,o])=>[key,{key,kind,label,...(o||{})}]));
const FC_WS_LISTS=FC_WORKSPACE.filter(x=>x[1]==='list').map(x=>x[0]);
/* Check a workspace (loaded, restored or merged) against the list above and repair what has the wrong shape:
   a list that is not a list, choices that are not an object, a value of the wrong type. Returns the labels repaired.
   Kinds of record this version does not know (from a newer FieldClass) are kept untouched. */
function fcWsRepair(st){const fixed=[];
 for(const d of Object.values(FC_WS)){const v=st[d.key];
  if(d.kind==='list'){if(v===undefined||v===null){if(!d.lazy)st[d.key]=[]}else if(!Array.isArray(v)){st[d.key]=[];fixed.push(d.label)}}
  else if(d.kind==='settings'){if(v!==undefined&&(v===null||typeof v!=='object'||Array.isArray(v))){delete st[d.key];if(v!==null)fixed.push(d.label)}}
  else if(d.kind==='record'){if(v!==undefined&&v!==null&&(typeof v!=='object'||Array.isArray(v))){st[d.key]=null;fixed.push(d.label)}}
  else if(d.kind==='value'&&(v===undefined||v===null)){if(d.fill)st[d.key]=d.def}
  else if(d.kind==='value'&&typeof v!==d.type){st[d.key]=d.type==='string'?String(v):d.def;if(d.type!=='string')fixed.push(d.label)}}
 return fixed}
/*fc-engine:end*/
