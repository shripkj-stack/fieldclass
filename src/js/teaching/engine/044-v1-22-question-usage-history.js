/*fc-engine:begin*/
/* Computation from 044-v1-22-question-usage-history.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.22 — question usage history ===================== */
/* Built from what the workspace already holds — saved papers, student quizzes and their results — plus a small log of
   papers printed or exported without being saved. Older papers and quizzes count too. */
const QU_KINDS={paper:['📄','Saved paper'],print:['🖨','Printed'],word:['📝','Word export'],text:['🗒','Text export'],quiz:['📱','Student quiz']};
function quFmt(t){return Number.isFinite(t)?new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'date unknown'}
function quRecent(info,months){return months>0&&Number.isFinite(info.last)&&info.last>Date.now()-months*30.44*864e5}
const QU_USAGE_OPTS=[['','Any usage'],['never','Never used'],['used','Used before'],['old','Not used in the last 12 months'],['recent','Used in the last 12 months']],QU_SORT_OPTS=[['','Bank order'],['lru','Least recently used first'],['most','Most used first'],['hard','Hardest for students first']];
function quFilterUI(f){const sel=(k,o,lab)=>`<select data-onchange="teachQBFilter.${k}=this.value;teachQuestions()" aria-label="${lab}">${o.map(([v,l])=>`<option value="${v}" ${(f[k]||'')===v?'selected':''}>${l}</option>`).join('')}</select>`;return sel('usage',QU_USAGE_OPTS,'Usage')+sel('sort',QU_SORT_OPTS,'Sort')}
/*fc-engine:end*/
