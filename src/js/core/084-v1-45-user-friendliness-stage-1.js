/* ===================== v1.45: user-friendliness, stage 1 ===================== */
/* ---- 1. sample text in empty boxes must not look like data ---- */
function fcMarkPlaceholders(root){(root||document).querySelectorAll('textarea[placeholder]:not([data-fcph])').forEach(t=>{const ph=t.getAttribute('placeholder')||'';t.setAttribute('data-fcph','1');
 if(!/\d/.test(ph)||!/[,\n\t;:]/.test(ph)||/^(example|for example|e\.g\.|type or paste)/i.test(ph.trim()))return;
 t.dataset.fcorig=ph;t.setAttribute('placeholder','For example:\n'+ph);t.classList.add('fcsample')})}
(function(){const css=document.createElement('style');css.textContent=`textarea::placeholder{font-style:italic;color:#98a2b3;opacity:1}
 body.dark textarea::placeholder,html.dark textarea::placeholder,[data-theme=dark] textarea::placeholder{color:#7d8797}
 .fcstart{border:2px solid var(--blue)}.fcstart .fctiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-top:10px}
 .fctile{display:flex;flex-direction:column;gap:4px;align-items:flex-start;text-align:left;padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--panel,#fff);color:inherit;cursor:pointer;font:inherit}
 .fctile:hover,.fctile:focus-visible{border-color:var(--blue);box-shadow:0 0 0 3px rgba(37,99,235,.12)}.fctile b{font-size:15px}.fctile span{font-size:13px;color:var(--muted,#667085);line-height:1.35}
 .fcmore{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-bottom:16px}
 .fcmore .fctile.main{border:2px solid var(--blue)}
 .statspage table{min-width:0}.statspage .tablewrap td,.statspage .tablewrap th{white-space:normal;padding:8px 10px}`;document.head.appendChild(css);
 const mo=new MutationObserver(()=>fcMarkPlaceholders(document.getElementById('content')));const start=()=>{const c=document.getElementById('content');if(c){mo.observe(c,{childList:true,subtree:true});fcMarkPlaceholders(c)}};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start()})();
/* ---- 2. first visit: a welcome with places to start; no backup nagging about sample items ---- */
function fcIsSampleProject(p){return /^Example: /.test(p.title||'')&&/Sample project/.test(p.description||'')}
function fcIsSampleDataset(d){return /^Demo: /.test(d.name||'')}
function fcHasUserData(){const S=state||{};return (S.projects||[]).some(p=>!fcIsSampleProject(p))||(S.datasets||[]).some(d=>!fcIsSampleDataset(d))||['literature','metaStudies','questions','courses'].some(k=>(S[k]||[]).length>0)}
function abRenderBar(){abRenderBarV144();const bar=document.getElementById('bkBar');if(bar&&abState!=='on'&&abState!=='paused'&&/^💾/.test(bar.textContent.trim())&&!fcHasUserData()){bar.className='';bar.innerHTML=''};fcStep('fcFirmerBackupBar')/* v1.57 */}
function fcWelcomeDone(){state.welcomeDone=true;save();home()}
function homeV145(){homeV144();const w=content.querySelector('.welcome');if(!w)return;const h=w.querySelector('h2'),p=w.querySelector('p'),first=!state.welcomeDone;
 if(h)h.textContent=first?'Welcome to FieldClass 👋':'Welcome back! 👋';
 if(p)p.innerHTML=`Your workspace for biology research and teaching. Everything runs on this computer — no internet or account needed.<br><span style="font-size:13px">New: <a href="#" onclick="helpOpen('videos');return false">video tutorials</a> — ten short videos that show FieldClass step by step.</span>`;
 if(!first)return;
 w.insertAdjacentHTML('afterend',`<div class="card fcstart" id="fcStart"><div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap"><div><h3 class="paneltitle" style="margin:0">Where would you like to start?</h3><p class="muted" style="margin:4px 0 0;font-size:13px">Every tool has a <b>Use example data</b> button, so you can see how it works before using your own data.</p></div><button class="secondary small" onclick="fcWelcomeDone()">Hide this</button></div>
 <div class="fctiles"><button class="fctile" onclick="go('testguide')"><b>🧭 Analyse my data</b><span>Not sure which test to use? Answer a few questions and FieldClass suggests one and checks your data.</span></button>
 <button class="fctile" onclick="go('biology')"><b>🌿 Ecology and field methods</b><span>Species diversity, mark–recapture, occupancy, LC50, survival and more.</span></button>
 <button class="fctile" onclick="go('teaching')"><b>🎓 Teaching</b><span>Courses, question bank, exam papers and student quizzes.</span></button>
 <button class="fctile" onclick="UG_TRY.ttest()"><b>▶ See an example</b><span>Open a t-test with example data and read the result.</span></button>
 <button class="fctile" onclick="fcLoadSample()"><b>🧪 Explore a sample workspace</b><span>Fill every module with a demo review, dataset, course and questions. Remove it in one click.</span></button></div>
 <p class="muted" style="font-size:12px;margin:10px 0 0">Help is always one click away (<b>📖 Help</b>, top right). New to FieldClass? <a href="${FC_VIDEOS[0].url}" target="_blank" rel="noopener">▶ Watch the 3-minute overview</a> (YouTube; needs internet).</p></div>`)}
function home(){homeV145();fcStep('fcSampleHomeNotice');fcStep('pfHomeGreeting');fcStep('fcRecoverEnsure')}
