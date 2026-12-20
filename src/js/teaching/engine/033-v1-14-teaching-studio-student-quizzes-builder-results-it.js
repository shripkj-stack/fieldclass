/*fc-engine:begin*/
/* Computation from 033-v1-14-teaching-studio-student-quizzes-builder-results-it.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.14 — Teaching Studio: student quizzes (builder, results, item analysis) ===================== */
function quizEligible(list){const ok=[],skip=[];list.forEach(q=>{const opts=tOptions(q),ci=tKeyIndex(q);if((q.type==='MCQ'||q.type==='True/False')&&opts.length>=2&&ci>=0&&ci<opts.length)ok.push(q);else if(q.type==='MCQ'||q.type==='True/False')skip.push(q)});return {ok,skip}}
function quizStudentData(quiz){return {id:quiz.id,salt:quiz.salt,title:quiz.title,institution:quiz.institution,instructions:quiz.instructions,mode:quiz.mode,timeLimit:quiz.timeLimit,drawN:quiz.drawN,shuffleQ:quiz.shuffleQ,shuffleO:quiz.shuffleO,passPct:quiz.passPct,neg:quiz.neg,review:quiz.review,explain:quiz.explain,requireRoll:quiz.requireRoll,allowRetake:quiz.allowRetake,
 questions:quiz.questions.map(q=>({id:q.qid,text:q.text,img:q.img||null,type:q.type,options:q.options,marks:q.marks,h:quizKeyHash(quiz.salt,q.qid,q.correct),x:quiz.explain&&q.answer?quizObf(quiz.salt,q.qid,q.answer):''}))}}
/* ---------- results: import, re-mark, analyse ---------- */
function quizParseResult(text){text=String(text||'').trim();if(!text)return null;let obj=null;const m=text.match(/BRTDQ1:([A-Za-z0-9_-]+)/);
 if(m){try{obj=JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')))))}catch(e){return {error:'A result code is damaged (copy it again, completely).'}}}else{try{obj=JSON.parse(text.replace(/^﻿/,''))}catch(e){return {error:'Not a quiz result file.'}}}
 if(!obj||obj.format!=='brtd-quiz-result'||!Array.isArray(obj.answers)||!obj.quizId)return {error:'Not a quiz result file.'};return {obj}}
function quizMark(quiz,obj){const byQ=Object.fromEntries(quiz.questions.map(q=>[q.qid,q]));let sc=0,max=0,right=0,wrong=0,blank=0,unknown=0;const per={};
 for(const [qid,a] of obj.answers){const q=byQ[qid];if(!q){unknown++;continue}max+=q.marks;const ai=a==null?null:Number(a);if(ai==null||!Number.isInteger(ai)||ai<0||ai>=q.options.length){blank++;per[qid]=null;continue}per[qid]=ai;if(ai===q.correct){right++;sc+=q.marks}else{wrong++;sc-=quiz.neg*q.marks}}
 sc=Math.round(sc*100)/100;return {score:sc,max,pct:max>0?Math.max(0,sc)/max*100:0,right,wrong,blank,unknown,per,tampered:typeof obj.selfScore==='number'&&Math.abs(obj.selfScore-sc)>1e-6}}
function quizItemAnalysis(quiz,res){const n=res.length;if(!n)return [];const sorted=res.slice().sort((a,b)=>b.score-a.score),g=Math.max(1,Math.round(n*0.27)),up=sorted.slice(0,g),lo=sorted.slice(-g);
 return quiz.questions.map(q=>{const seen=res.filter(r=>q.qid in r.answers),cnt=q.options.map(()=>0);let blank=0;seen.forEach(r=>{const a=r.answers[q.qid];if(a==null)blank++;else cnt[a]++});const m=seen.length,p=m?cnt[q.correct]/m:NaN,pu=up.filter(r=>q.qid in r.answers),pl=lo.filter(r=>q.qid in r.answers),D=pu.length&&pl.length?pu.filter(r=>r.answers[q.qid]===q.correct).length/pu.length-pl.filter(r=>r.answers[q.qid]===q.correct).length/pl.length:NaN;
  const dead=q.options.map((_,i)=>i).filter(i=>i!==q.correct&&m>=10&&cnt[i]/m<0.05),top=q.options.map((_,i)=>i).filter(i=>i!==q.correct).sort((a,b)=>cnt[b]-cnt[a])[0];
  const flags=[];if(m>=5){if(p<0.3)flags.push('hard');if(p>0.9)flags.push('easy');if(n>=10&&D<0.2)flags.push('low discrimination');if(n>=10&&D<0)flags.push('check the key');if(dead.length)flags.push(`${fcPl(dead.length,'distractor')} rarely chosen`);if(top!=null&&cnt[top]>cnt[q.correct])flags.push('a distractor beats the key')}
  return {q,m,p,D,cnt,blank,flags,top}})}
/*fc-engine:end*/
