/*fc-engine:begin*/
/* v1.67 — locked analysis plans. A plan lists the planned analyses (question, method, outcome, explanatory variables,
   note), the significance level and the aim, for one dataset or for any. Locking fixes a version: its content, the
   time of locking and the fingerprint of the version before it are hashed (SHA-256), so a locked version cannot be
   changed without the change showing. To change a locked plan, start a new version, which needs a reason; earlier
   versions stay. Every analysis record is then marked planned (its method is in the plan locked before it ran) or
   exploratory. Pure functions; the page is platform/1129-analysis-plans.js. */
function fcPlanNew(title,ds,dsName,at){return {id:'plan'+at.toString(36)+Math.random().toString(36).slice(2,6),title:String(title||'Analysis plan'),ds:ds==null?'':String(ds),dsName:dsName||'',created:at,
 versions:[{v:1,status:'draft',alpha:0.05,aim:'',items:[],reason:'',created:at}]}}
function fcPlanCur(p){return p.versions[p.versions.length-1]}
function fcPlanLocked(p){return p.versions.filter(v=>v.status==='locked')}
/* the canonical text that is fingerprinted: fixed key order, so the same content always gives the same hash */
function fcPlanCanon(p,ver){const it=ver.items.map(i=>[String(i.id),String(i.question||''),String(i.method||''),String(i.outcome||''),String(i.explanatory||''),String(i.note||'')]);
 return JSON.stringify(['fieldclass-plan',1,String(p.id),String(p.title),String(p.ds),ver.v,Number(ver.alpha),String(ver.aim||''),it,String(ver.reason||''),ver.lockedAt,ver.prevHash||''])}
function fcPlanEdit(p,change){const cur=fcPlanCur(p);if(cur.status==='locked')return {error:'This version is locked. Start a new version (with a reason) to change the plan.'};
 const v={...cur,...change};if(!(v.alpha>0&&v.alpha<0.5))return {error:'The significance level must lie between 0 and 0.5.'};return {...p,versions:[...p.versions.slice(0,-1),v]}}
function fcPlanLock(p,at){const cur=fcPlanCur(p);if(cur.status==='locked')return {error:'This version is already locked.'};
 const items=cur.items.filter(i=>i.method||String(i.question||'').trim());if(!items.length)return {error:'Add at least one planned analysis before locking.'};
 if(items.some(i=>!i.method))return {error:'Every planned analysis needs a method.'};if(cur.v>1&&!String(cur.reason||'').trim())return {error:'Say why the plan changed before locking a new version.'};
 const prev=fcPlanLocked(p).slice(-1)[0],ver={...cur,items,status:'locked',lockedAt:at,prevHash:prev?prev.hash:''};ver.hash=fcSha256(fcPlanCanon(p,ver));
 return {...p,versions:[...p.versions.slice(0,-1),ver]}}
function fcPlanNewVersion(p,at){const cur=fcPlanCur(p);if(cur.status!=='locked')return {error:'The current version is still a draft: edit it directly.'};
 return {...p,versions:[...p.versions,{v:cur.v+1,status:'draft',alpha:cur.alpha,aim:cur.aim,items:cur.items.map(i=>({...i})),reason:'',created:at}]}}
/* recompute every locked version: its own fingerprint and its link to the one before */
function fcPlanVerify(p){const bad=[];let prev='';for(const v of p.versions){if(v.status!=='locked')continue;if(v.prevHash!==prev||fcSha256(fcPlanCanon(p,v))!==v.hash)bad.push(v.v);prev=v.hash}
 return {ok:!bad.length,broken:bad,head:prev}}
/* where an analysis record stands: the latest version locked before it ran, of a plan for its dataset (or for any) */
function fcPlanMatch(plans,rec){if(!rec)return {status:'none'};const ds=rec.data&&rec.data.ds!=null?String(rec.data.ds):null;let best=null;
 for(const p of plans||[]){if(p.ds&&p.ds!==ds)continue;const L=fcPlanLocked(p).filter(v=>v.lockedAt<=rec.at);if(!L.length)continue;const v=L[L.length-1];if(!best||v.lockedAt>best.v.lockedAt)best={p,v}}
 if(!best)return {status:'none'};const ms=rec.methods||[],item=best.v.items.find(i=>ms.includes(i.method));
 return {status:item?'planned':'exploratory',plan:best.p,version:best.v,item:item||null}}
/* the plan against what was run: planned and run, planned but not (yet) run, and exploratory analyses after locking */
function fcPlanReport(p,records){const L=fcPlanLocked(p);if(!L.length)return {error:'The plan has not been locked.'};const v=L[L.length-1],rs=(records||[]).filter(r=>{const m=fcPlanMatch([p],r);return m.status!=='none'&&m.version.v===v.v});
 const runs=v.items.map(i=>({item:i,records:rs.filter(r=>(r.methods||[]).includes(i.method))}));
 return {version:v,run:runs.filter(x=>x.records.length),notRun:runs.filter(x=>!x.records.length).map(x=>x.item),exploratory:rs.filter(r=>!v.items.some(i=>(r.methods||[]).includes(i.method)))}}
function fcPlanDate(t){const d=new Date(t);return `${d.getDate()} ${['January','February','March','April','May','June','July','August','September','October','November','December'][d.getMonth()]} ${d.getFullYear()}`}
/* one sentence for the methods text */
function fcPlanSentence(m){if(!m||m.status==='none')return '';const what=`the analysis plan “${m.plan.title}” (version ${m.version.v}, locked on ${fcPlanDate(m.version.lockedAt)}, fingerprint ${String(m.version.hash).slice(0,12)})`;
 return m.status==='planned'?`This analysis was specified in advance in ${what}.`:`This analysis was exploratory: it was not part of ${what}.`}
/*fc-engine:end*/
