/* v1.70 — long pages in sections: the Research Hub and the Meta-Analysis Studio keep all their parts in the page and show one
   section at a time. A part belongs to the section of the last heading before it, so the pages themselves are written as before.
   goSection(id) shows the section that holds an element. */
const FSEC={open:{},defs:{
 research:[['over','Overview',/^(Research tools|Projects)/],['refs','References',/^Literature Library/],['screen','Screening',/^(Screening|Two-reviewer|PRISMA)/],['extract','Evidence',/^Evidence/],['ms','Manuscripts',/^Manuscripts/]],
 meta:[['studies','1. Studies',/^(Effect-size|.*Data Laboratory integration)/],['model','2. Model and forest plot',/^(Meta-analysis model|Forest plot)/],['bias','3. Publication bias',/^Publication bias/],['mods','4. Moderators',/^Moderators/],['multi','5. Several effects per study',/^Multilevel/],['bayes','6. Bayesian',/^Bayesian/],['guide','Reporting guidance',/^Interpretation/]]}};
function fsCount(k){const n={refs:state.literature.length,extract:state.extractions.length,ms:state.manuscripts.length,studies:state.metaStudies.length}[k];return n?` <span class="fsn">${n.toLocaleString('en-US')}</span>`:''}
function fsArrange(){const D=FSEC.defs[current];if(!D||!content.querySelector(':scope > .welcome'))return;let cur=D[0][0];
 [...content.children].forEach(n=>{if(n.matches('.welcome,.fssecs,.rvwbar'))return;if(n.matches('.fccaution')){n.dataset.sec='model';return}const h=n.matches('.sectionhead')?n.querySelector('h3'):n.matches(':not(.card):not(.grid)')?n.querySelector(':scope > .sectionhead h3,:scope > h3'):null;if(h){const t=tlText(h.textContent),d=D.find(x=>x[2].test(t));if(d)cur=d[0]}n.dataset.sec=cur});
 let N=content.querySelector(':scope > .fssecs');if(!N){N=document.createElement('div');N.className='fssecs';N.setAttribute('role','tablist');N.setAttribute('aria-label','Sections of this page');content.querySelector(':scope > .welcome').after(N)}
 const h=D.map(([k,l])=>`<button type="button" role="tab" class="fssec" data-fcx="fsShow" data-id="${k}">${l}${fsCount(k)}</button>`).join('');if(N._h!==h){N.innerHTML=h;N._h=h}fsShow(FSEC.open[current]||D[0][0])}
function fsShow(k){FSEC.open[current]=k;content.querySelectorAll(':scope > [data-sec]').forEach(n=>{n.classList.toggle('fsoff',n.dataset.sec!==k)});content.querySelectorAll('.fssec').forEach(b=>{const on=b.dataset.id===k;b.classList.toggle('active',on);b.setAttribute('aria-selected',on)})}
function fsShowFor(el){const s=el&&el.closest&&el.closest('[data-sec]');if(s&&s.classList.contains('fsoff'))fsShow(s.dataset.sec)}
FCX.fsShow=k=>{fsShow(k);window.scrollTo(0,0)};
(function(){const run=()=>{try{fsArrange()}catch(e){console.warn('sections',e)}};new MutationObserver(run).observe(content,{childList:true});run()})();
