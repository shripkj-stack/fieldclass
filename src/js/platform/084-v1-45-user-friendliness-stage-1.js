/* ===================== v1.45: user-friendliness, stage 1 ===================== */
/* ---- 1. sample text in empty boxes must not look like data ---- */
function fcMarkPlaceholders(root){(root||document).querySelectorAll('textarea[placeholder]:not([data-fcph])').forEach(t=>{const ph=t.getAttribute('placeholder')||'';t.setAttribute('data-fcph','1');
 if(!/\d/.test(ph)||!/[,\n\t;:]/.test(ph)||/^(example|for example|e\.g\.|type or paste)/i.test(ph.trim()))return;
 t.dataset.fcorig=ph;t.setAttribute('placeholder','For example:\n'+ph);t.classList.add('fcsample')})}
(function(){
 const mo=new MutationObserver(()=>fcMarkPlaceholders(document.getElementById('content')));const start=()=>{const c=document.getElementById('content');if(c){mo.observe(c,{childList:true,subtree:true});fcMarkPlaceholders(c)}};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start()})();

function fcHasUserData(){const S=state||{};return (S.projects||[]).some(p=>!fcIsSampleProject(p))||(S.datasets||[]).some(d=>!fcIsSampleDataset(d))||['literature','metaStudies','questions','courses'].some(k=>(S[k]||[]).length>0)}
function abRenderBar(){abRenderBarV144();const bar=document.getElementById('bkBar');if(bar&&abState!=='on'&&abState!=='paused'&&/^💾/.test(bar.textContent.trim())&&!fcHasUserData()){bar.className='';bar.innerHTML=''};fcStep('fcFirmerBackupBar')/* v1.57 */}
function fcWelcomeDone(){state.welcomeDone=true;save();home()}
/* Home (v1.69): the current project, three ways to start, tasks and what is coming up */
function hmItem(act,icon,t,d,g){return `<button class="slitem" ${act} data-g="${g}">${icon}<span><b>${t}</b><span>${d}</span></span></button>`}
function home(){if(typeof fcIsNew==='function'&&fcIsNew()){fcFirstScreen();uaNav();return}const first=!state.welcomeDone,ic=k=>typeof fcIcon==='function'?fcIcon(k,24):'',n=(k,w)=>state[k].length?fcPl(state[k].length,w):'',counts=[n('projects','project'),n('datasets','dataset'),n('literature','reference'),n('questions','question')].filter(Boolean).join(', ');
 content.innerHTML=`<div class="welcome"><div><h2></h2><p>${counts?`${counts}. Everything is on this computer.`:'Your workspace for biology research and teaching. Everything runs on this computer: no internet or account needed.'}</p></div><button data-onclick="go('data')">New dataset</button></div><div id="hmProject"></div>
 <div class="sectionhead" ${first?'id="fcStart"':''}><h3>${first?'Where would you like to start?':'What would you like to do?'}</h3>${first?'<button class="linklike small" data-onclick="fcWelcomeDone()">Hide the introduction</button>':''}</div>
 <div class="sllist">${hmItem(`data-onclick="go('testguide')"`,ic('testguide'),'Analyse my data','Answer a few questions and get a suitable test.','ana')}${hmItem(`data-onclick="go('biology')"`,ic('biology'),'Use a field method','Diversity, mark–recapture, occupancy, LC50, survival.','res')}${hmItem(`data-onclick="go('teaching')"`,ic('teaching'),'Prepare teaching','Courses, question bank, papers and quizzes.','tch')}${first?hmItem(`data-onclick="UG_TRY.ttest()"`,ic('stats'),'See an example','A t-test with example data and its result.','ana')+(fcStep('fcSampleLoaded')?'':hmItem(`data-onclick="fcLoadSample()"`,ic('projects'),'Explore a sample workspace','A demo review, dataset, course and questions. Remove it in one click.','res')):''}</div>
 ${first?`<p class="muted" style="margin:12px 0 0">New to FieldClass? <a href="${FC_VIDEOS[0].url}" target="_blank" rel="noopener">Watch the 3-minute overview</a> (YouTube; needs internet), or see all <a href="#" data-onclick="helpOpen('videos');return false">video tutorials</a>. Every tool has example data, so you can try it before using your own.</p>`:''}
 ${homeTasksHTML()}`;
 fcStep('hmProject');fcStep('fcOvHome');fcStep('uaHome');fcStep('fcSampleHomeNotice');fcStep('pfHomeGreeting');fcStep('fcRecoverEnsure')}
