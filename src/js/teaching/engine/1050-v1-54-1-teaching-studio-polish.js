/*fc-engine:begin*/
/* Computation from 1050-v1-54-1-teaching-studio-polish.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
const TEACH_GROUPS=[['overview','Overview','📋',['overview'],''],['plan','Plan','🗓',['courses','planner','schedule'],'Syllabus, lectures and the class schedule'],['create','Create','✏',['studymat','decks','graphics','boards','materials'],'Teaching material and the resource library'],['assess','Assess','✅',['questions','coverage','exam','papers','quizzes'],'Questions, papers and quizzes']];
const teachGroupMem={};
function teachGroupOf(t){return TEACH_GROUPS.find(g=>g[3].includes(t))||TEACH_GROUPS[0]}
/* exam builder: the default paper fits the question bank */
const T1541_MARKS={'MCQ':1,'True/False':1,'Fill in the blank':1,'Short answer':4,'Long answer':10,'Diagram':5,'Practical':5,'Case-based':5};
const T1541_COUNT={'MCQ':10,'True/False':5,'Fill in the blank':5,'Short answer':5,'Long answer':3,'Diagram':2,'Practical':2,'Case-based':2};
/* empty Question coverage page leads to the syllabus */

/* sample workspace: lectures on Mon/Wed/Fri, and a student quiz */
function t1541SampleDays(){const out=[],w=new Set([1,3,5]),t0=Date.parse(tToday()+'T00:00:00');let past=[],fut=[];for(let d=-1;past.length<5;d--){if(w.has(new Date(t0+d*864e5).getDay()))past.push(d)}for(let d=1;fut.length<3;d++){if(w.has(new Date(t0+d*864e5).getDay()))fut.push(d)}return past.reverse().concat(fut).map(d=>fcDay(t0+d*864e5+43200000))}
/*fc-engine:end*/
