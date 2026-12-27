
/* v1.54.1: Teaching Studio polish — grouped tabs, honest counts, exam builder that fits the bank, sample quiz */
var QBP=null;
try{TEACH_TABS.find(t=>t[0]==='schedule')[2]='⏰';TEACH_TABS.find(t=>t[0]==='exam')[2]='🧾'}catch(e){}

function teachSetGroup(g){const G=TEACH_GROUPS.find(x=>x[0]===g)||TEACH_GROUPS[0];teachSetTab(teachGroupMem[g]&&G[3].includes(teachGroupMem[g])?teachGroupMem[g]:G[3][0])}
function t1541Upcoming(){let n=0;try{n=state.teachingSchedule.filter(x=>{const d=tDaysUntil(x.date);return d!==null&&d>=0&&!x.done}).length+t152LecPseudo().filter(x=>{const d=tDaysUntil(x.date);return d!==null&&d>=0&&!x.done}).length}catch(e){}return n}
function teaching(){
 teachNormalize();if(!TEACH_TABS.some(t=>t[0]===teachTab))teachTab='overview';const G=teachGroupOf(teachTab);teachGroupMem[G[0]]=teachTab;
 const counts={courses:state.courses.length,planner:(state.lectures||[]).length,studymat:(state.studyMaterials||[]).length,decks:(state.decks||[]).length,graphics:(state.graphics||[]).length,boards:(state.boards||[]).length,materials:state.teachingMaterials.length,schedule:t1541Upcoming()+state.assignments.filter(a=>a.status!=='Graded').length,questions:state.questions.length,papers:state.paperDrafts.length,quizzes:(state.quizzes||[]).length};
 const tip={schedule:'Upcoming classes and open assignments'};
 content.innerHTML=`<div class="welcome"><div><h2>Teaching Studio</h2><p>Syllabus, lecture plans, study materials, presentations, diagrams and infographics, a resource library, class schedule, question bank and examination papers.</p></div><div class="toolbar" style="margin:0"><button data-onclick="bdStart()" title="A full-screen board to write on">🖍 Blackboard</button><button class="secondary" data-onclick="teachExportAll()">Export teaching data</button><label class="secondary tfilebtn" style="cursor:pointer;display:inline-flex;align-items:center;padding:9px 14px;border-radius:10px;border:1px solid var(--line);background:var(--surface-2);font-weight:600;font-size:14px">Import teaching data<input type="file" accept=".json,application/json" hidden data-onchange="teachImportAll(event)"></label></div></div>
 <div class="tgroups" role="tablist" aria-label="Teaching Studio sections">${TEACH_GROUPS.map(g=>`<button role="tab" aria-selected="${g===G}" class="tgroup ${g===G?'active':''}" data-onclick="teachSetGroup('${g[0]}')" ${g[4]?`title="${esc(g[4])}"`:''}><span aria-hidden="true">${g[2]}</span> ${g[1]}</button>`).join('')}</div>
 ${G[3].length>1?`<div class="ttabs t1541sub" role="tablist" aria-label="${esc(G[1])}">${G[3].map(k=>{const T=TEACH_TABS.find(t=>t[0]===k);return `<button role="tab" aria-selected="${teachTab===k}" class="ttab ${teachTab===k?'active':''}" data-onclick="teachSetTab('${k}')" ${tip[k]?`title="${tip[k]}"`:''}><span aria-hidden="true">${T[2]}</span> ${T[1]}${counts[k]!==undefined?` <span class="tcount">${counts[k]}</span>`:''}</button>`}).join('')}</div>`:'<div class="t1541sep"></div>'}
 <div id="teachBody"></div>`;
 ({overview:teachOverview,courses:teachCourses,planner:teachPlanner,studymat:teachStudy,decks:teachDecks,graphics:teachGraphics,boards:teachBoards,coverage:teachCoverage,materials:teachMaterials,schedule:teachSchedulePage,questions:teachQuestions,exam:teachExam,papers:teachPapers,quizzes:teachQuizzes}[teachTab]||teachOverview)();
}

function tNewDraft(){const c=state.courses[0];const d={title:c&&c.code?c.code+' Examination':'Examination',course:c?.title||'',institution:c?.institution||'',exam:'',duration:'2 hours',fullMarks:'',instructions:'Answer all questions. Figures in the right margin indicate full marks. Draw labelled diagrams wherever necessary.',sections:[]};fcStep('pfDraftInstitution',d)/* profile (v1.55) */;return d}
function tDefaultBlueprint(){const w=state.examWorking,course=(w&&w.draft&&w.draft.course)||(state.courses[0]?.title)||'',qs=state.questions.filter(q=>!course||q.subject===course);
 const mk=(i,type,count,marks)=>({name:'Section '+'ABCDEFGH'[i],type,count,marks,difficulty:'',topic:'',instructions:'Answer all questions.'});
 const types=Q_TYPES.map(t=>[t,qs.filter(q=>q.type===t).length]).filter(x=>x[1]>0).slice(0,4);
 if(!types.length)return [mk(0,'MCQ',10,1),mk(1,'Short answer',5,4),mk(2,'Long answer',3,10)];
 return types.map(([t],i)=>{const c={};qs.filter(q=>q.type===t).forEach(q=>{const m=tMarks(q);c[m]=(c[m]||0)+1});const [m,n]=Object.entries(c).sort((x,y)=>y[1]-x[1]||(Math.abs(x[0]-(T1541_MARKS[t]||2))-Math.abs(y[0]-(T1541_MARKS[t]||2))))[0];return mk(i,t,Math.min(n,T1541_COUNT[t]||2),Number(m))})}
/* Exam papers (a step of teachExam): a note when the question bank is empty */
function t1541ExamEmptyNotice(){try{if(!state.questions.length){const b=document.getElementById('teachBody');b&&b.insertAdjacentHTML('afterbegin',`<div class="notice warn t1541empty" style="margin:0 0 14px"><b>The question bank is empty.</b> The blueprint picks questions from the bank, so add some first — or type questions straight into an empty section of the draft paper. <span class="toolbar" style="margin:8px 0 0"><button class="small" data-onclick="teachSetTab('questions');setTimeout(()=>teachEditQuestion(),50)">＋ Add question</button><button class="secondary small" data-onclick="teachSetTab('questions')">Go to Question bank</button></span></div>`)}}catch(e){}}

/* Sample workspace (a step of fcLoadSample / fcRemoveSample) */
async function t1541AddSample(){try{const D=t1541SampleDays();(state.lectures||[]).forEach(l=>{const m=/^smp-l(\d)$/.exec(String(l.id));if(m&&D[+m[1]]){l.date=D[+m[1]];if(l.status==='Taught')l.taughtOn=l.date}});
 state.quizzes=state.quizzes||[];if(!state.quizzes.some(q=>q.sample)){const qs=state.questions.filter(q=>q.sample&&(q.type==='MCQ'||q.type==='True/False'));if(qs.length&&typeof quizCreate==='function'){const z=quizCreate(qs,{title:'Sample: Ecology quick check',institution:'',instructions:'Choose one answer for each question.',mode:'practice',timeLimit:10,drawN:0,shuffleQ:true,shuffleO:true,passPct:50,neg:0,review:'all',explain:true,requireRoll:false,allowRetake:true});z.sample=true}}
 await save();if(current==='teaching')teaching()}catch(e){console.warn('v1.54.1 sample',e)}}
function t1541RemoveSample(){const ids=new Set((state.quizzes||[]).filter(fcIsSample).map(q=>q.id));state.quizzes=(state.quizzes||[]).filter(q=>!ids.has(q.id));state.quizResults=(state.quizResults||[]).filter(x=>!ids.has(x.quizId));}
