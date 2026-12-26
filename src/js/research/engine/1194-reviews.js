/*fc-engine:begin*/
/* v1.85 — several reviews in one workspace. The review that is open has its records in the usual places (literature,
   screening, prisma …), so every page works with it as before. The other reviews are kept in state.reviews:
   [{id,title,data:{literature:[…],screening:[…],…}}]; the open one has data:null. Without state.reviews there is one
   review with the id 'main'. */
const RVW_KEYS=['literature','screening','extractions','extractionVersions','extractCfg','searchStrategies','importBatches','reviewLog','robAssessments','gradeAssessments','reviewCfg','prisma','screenDual','screenHL','metaStudies','metaHistory','metaAnalysis','metaAnalysisProject','metaML','metaRegCfg'];
function rvwCur(S){return String((S&&S.reviewId)||'main')}
/* the open review is always in the list, also when only others are recorded */
function rvwList(S){const L=Array.isArray(S.reviews)?S.reviews:[],c=rvwCur(S);return L.some(r=>String(r.id)===c)?L:[{id:c,title:'My review',data:null},...L]}
function rvwBlank(k){const d=FC_WS[k];return !d||d.lazy||d.kind==='settings'?undefined:d.kind==='list'?[]:d.kind==='record'?null:d.def}
/* open the review id: its records come to the usual places, those of the review that was open are put away. title: make it when it is not there */
function rvwOpen(S,id,title){id=String(id);const cur=rvwCur(S);S.reviews=rvwList(S);
 let C=S.reviews.find(r=>String(r.id)===cur),T=S.reviews.find(r=>String(r.id)===id);if(!C){C={id:cur,title:'My review',data:null};S.reviews.unshift(C)}
 if(!T){if(title===undefined)return false;T={id,title,data:{}};S.reviews.push(T)}if(C===T){T.data=null;S.reviewId=id;return true}
 const put={};RVW_KEYS.forEach(k=>{if(S[k]!==undefined)put[k]=S[k]});C.data=put;const get=T.data||{};RVW_KEYS.forEach(k=>{const v=get[k]!==undefined?get[k]:rvwBlank(k);if(v===undefined)delete S[k];else S[k]=v});T.data=null;S.reviewId=id;return true}
/* the records of one review, without opening it */
function rvwOf(S,id){if(String(id||'main')===rvwCur(S))return S;const r=rvwList(S).find(x=>String(x.id)===String(id||'main'));return (r&&r.data)||{}}
/* references of all reviews: [{rec, review}] */
function rvwAllLit(S){return rvwList(S).flatMap(r=>(rvwOf(S,r.id).literature||[]).map(l=>({rec:l,review:r})))}
/* move references, with their decisions, evidence and risk of bias, from the open review to another one; returns the number moved */
function rvwMove(S,ids,to){const I=new Set(ids.map(String)),T=S.reviews.find(r=>String(r.id)===String(to));if(!T||String(to)===rvwCur(S))return 0;const D=T.data=T.data||{};let n=0;
 const labels=new Set(),take=(k,f)=>{const A=S[k];if(!Array.isArray(A))return;const go=A.filter(f);if(!go.length)return;S[k]=A.filter(x=>!f(x));D[k]=[...(D[k]||[]),...go];if(k==='literature')n=go.length};
 (S.literature||[]).forEach(l=>{if(I.has(String(l.id)))labels.add(refStudyLabel(l))});const ex=new Set();take('literature',l=>I.has(String(l.id)));take('screening',s=>I.has(String(s.litId)));
 take('extractions',x=>{const y=I.has(String(x.litId??''))||(!x.litId&&labels.has(x.study));if(y)ex.add(String(x.id));return y});take('extractionVersions',v=>ex.has(String(v.extId)));take('robAssessments',a=>I.has(String(a.litId??'')));return n}
/* the name of a study as it is written in evidence records */
function refStudyLabel(x){return `${x.author||'Unknown'} (${x.year||'n.d.'}) ${x.title}`.slice(0,160)}
/* two copies of the workspace (another window, a backup) are compared with the same review open */
function rvwAlignParts(parts,id,title){if(rvwCur({reviewId:parts.reviewId?JSON.parse(parts.reviewId):''})===id)return parts;const S={};['reviews','reviewId',...RVW_KEYS].forEach(k=>{if(parts[k]!==undefined)S[k]=JSON.parse(parts[k])});rvwOpen(S,id,title||'My review');const out={...parts};['reviews','reviewId',...RVW_KEYS].forEach(k=>{if(S[k]===undefined)delete out[k];else out[k]=JSON.stringify(S[k])});return out}
/*fc-engine:end*/
