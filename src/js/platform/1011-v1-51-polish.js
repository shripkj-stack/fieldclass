
function fcSampleLoaded(){return ['literature','metaStudies','datasets','courses','questions','projects','tasks'].some(k=>(state[k]||[]).some(fcIsSample))}
async function fcLoadSampleV151(){if(fcSampleLoaded()){appAlert('The sample workspace is already loaded.');return}
 const D=FC_SAMPLE,now=Date.now(),today=new Date(),iso=d=>new Date(today.getTime()+d*864e5).toISOString().slice(0,10),T='sample';
 state.projects.push({id:'smp-proj',title:'Sample: oviposition-site selection in damselflies',description:'A demo systematic review with invented references and effect sizes, for trying FieldClass. Remove it from Home or Settings.',type:'Review',status:'In progress',review:true,aim:'Which plant features guide where damselflies lay their eggs?',sample:true});
 D.lit.forEach(l=>state.literature.push({...l,project:'Sample: oviposition-site selection in damselflies',tags:'sample',sample:true}));
 let n=0;D.lit.forEach(l=>{const d=D.dec[l.id];if(d)state.screening.push({id:'smp-s'+(n++),litId:l.id,referenceTitle:l.title,stage:'Title/Abstract',decision:d,reason:'',note:'',sample:true})});
 D.lit.filter(l=>D.dec[l.id]==='Include').slice(0,4).forEach((l,i)=>state.screening.push({id:'smp-f'+i,litId:l.id,referenceTitle:l.title,stage:'Full text',decision:i===3?'Exclude':'Include',reason:i===3?'No usable data (no mean, SD or n)':'',note:'',sample:true}));
 D.meta.forEach((m,i)=>state.metaStudies.push({id:'smp-m'+i,...m,sample:true}));
 const S={E:'Emergent stem',F:'Floating leaf',S:'Submerged plant'},rows=MM_EXAMPLE.split(';').map(r=>{const [f,p,s,t,m,y]=r.split('|');return [f,'Pond '+p,S[s],t,m,y]});
 const ds={id:now,name:'Sample — damselfly oviposition counts (simulated)',description:'Simulated: eggs inserted by 60 females at 8 ponds, 4 observation bouts each, on three substrates.',columns:['Female','Pond','Substrate','Temp_C','Minutes','Eggs_inserted'],rows,schema:{},sample:true};if(typeof ensureSchema==='function')ensureSchema(ds);state.datasets.push(ds);
 const course='Sample: Ecology and biostatistics (Zoology Hons)';state.courses.push({id:'smp-c',title:course,code:'ZOO-S5',level:'Undergraduate',semester:'Semester V',institution:'',description:'Demo course for trying the Teaching Studio.',sample:true});
 [['Unit 1','Biodiversity measurement','Species richness, evenness, Shannon and Simpson indices'],['Unit 2','Population estimation','Mark–recapture: Lincoln–Petersen, Schnabel'],['Unit 3','Insect reproductive behaviour','Odonata: mating, oviposition-site selection'],['Unit 4','Biostatistics','t-tests, p-values, effect sizes, meta-analysis']].forEach((t,i)=>state.courseTopics.push({id:'smp-t'+i,courseId:'smp-c',unit:t[0],hours:'6',topic:t[1],content:t[2],notes:'',taught:i<2,sample:true}));
 const Q=[['Shannon diversity (H′) of a community increases when…','Biodiversity measurement','MCQ',1,'Easy','Understand',['species richness and evenness both increase','only the most common species becomes more abundant','the sample size decreases','one species comes to dominate'],'A','Richer and more even communities have higher H′.'],
  ['In the Lincoln–Petersen estimate N = M × C / R, what is R?','Population estimation','MCQ',1,'Easy','Remember',['the number marked and released in the first sample','the total caught in the second sample','the number of marked animals recaptured in the second sample','the number of unmarked animals in the second sample'],'C','R is the number of marked animals recaptured.'],
  ['Most damselflies (Zygoptera) hold their wings closed over the abdomen at rest.','Insect reproductive behaviour','True/False',1,'Easy','Remember',['True','False'],'A','True; dragonflies (Anisoptera) hold them spread.'],
  ['Endophytic oviposition means that eggs are…','Insect reproductive behaviour','MCQ',1,'Moderate','Remember',['dropped on the water surface','inserted into plant tissue','laid on stones','carried by the male'],'B','The female inserts eggs into living or dead plant tissue.'],
  ['A p-value below 0.05 shows that an effect is biologically important.','Biostatistics','True/False',1,'Moderate','Evaluate',['True','False'],'B','False; significance says nothing about the size or importance of an effect.'],
  ['Which test compares the means of two independent groups whose variances may differ?','Biostatistics','MCQ',1,'Moderate','Apply',['Welch’s t-test','Paired t-test','Chi-square test','Pearson correlation'],'A','Welch’s t-test does not assume equal variances.'],
  ['In a meta-analysis, I² describes…','Biostatistics','MCQ',1,'Difficult','Understand',['the pooled effect size','the percentage of variability due to real differences between studies rather than sampling error','the amount of publication bias','the total sample size'],'B','I² is the share of total variability due to heterogeneity.'],
  ['Explain why several effect sizes reported by the same study are not independent in a meta-analysis, and name one way to handle them.','Biostatistics','Short answer',3,'Difficult','Analyse',[],'','They share the study’s sites, methods, observers and often controls, so their errors are correlated; use a multilevel (three-level) model with effects nested in studies, or combine them within each study.']];
 Q.forEach((q,i)=>state.questions.push({id:'smp-q'+i,question:q[0],subject:course,topic:q[1],type:q[2],marks:String(q[3]),difficulty:q[4],bloom:q[5],options:q[6],correct:q[7],answer:q[8],created:new Date().toISOString(),sample:true}));
 state.tasks.push({id:'smp-k1',title:'Sample: finish full-text screening of the included records',due:iso(5),priority:'High',area:'Sample: oviposition-site selection in damselflies',notes:'',done:false,created:new Date().toISOString(),sample:true},{id:'smp-k2',title:'Sample: set the Unit 4 test from the question bank',due:iso(12),priority:'Normal',area:'Sample: Ecology and biostatistics (Zoology Hons)',notes:'',done:false,created:new Date().toISOString(),sample:true});
 await save();go('home');tToast?tToast('Sample workspace loaded. Look around every module; remove it any time from Home.'):0}
/* Load the sample workspace: the core sample (v1.51), then the Teaching Studio parts — programme, outcomes, lectures
   and resources (v1.52), study material and slides (v1.53), diagrams (v1.54), lecture dates and a quiz (v1.54.1). */
async function fcLoadSample(){await fcLoadSampleV151();for(const s of ['t152AddSample','t153AddSample','grAddSample','t1541AddSample'])await fcStep(s);if(current==='home')home()}
async function fcRemoveSampleV151(){if(!fcSampleLoaded())return;if(!(await appConfirm('Remove every sample record (references, screening, effect sizes, the sample dataset, course, questions and tasks)? Your own records are not touched.',{title:'Remove sample workspace',ok:'Remove sample data'})))return;
 const sLit=new Set((state.literature||[]).filter(fcIsSample).map(l=>String(l.id)));
 ['projects','literature','metaStudies','datasets','courses','courseTopics','questions','tasks'].forEach(k=>{if(Array.isArray(state[k]))state[k]=state[k].filter(x=>!fcIsSample(x))});
 (state.reviews||[]).forEach(r=>{if(r.data)['literature','screening','metaStudies'].forEach(k=>{if(Array.isArray(r.data[k]))r.data[k]=r.data[k].filter(x=>!fcIsSample(x))})});
 state.screening=(state.screening||[]).filter(x=>!fcIsSample(x)&&!sLit.has(String(x.litId)));await save();go(current||'home');tToast&&tToast('Sample workspace removed.')}
/* Remove the sample workspace: the core records (v1.51), then the Teaching Studio parts listed in fcLoadSample. */
async function fcRemoveSample(){const before=fcSampleLoaded();await fcRemoveSampleV151();if(!before||fcSampleLoaded())return;
 for(const s of ['t152RemoveSample','t153RemoveSample','grRemoveSample','t1541RemoveSample'])await fcStep(s);await save();if(current)go(current)}

/* Home: the 'sample workspace loaded' notice (a step of home()) */
function fcSampleHomeNotice(){if(fcSampleLoaded()){const w=content.querySelector('.welcome');w&&w.insertAdjacentHTML('afterend',`<div class="notice fcsample" role="status"><b>Sample workspace loaded.</b> Records marked “Sample” are invented, for trying FieldClass. <button class="secondary small" data-onclick="fcRemoveSample()">Remove sample data</button></div>`)}}
/* Settings: the sample-workspace card (a step of settings()) */
function fcSampleSettingsCard(){const c=content.querySelector('.card');c&&c.insertAdjacentHTML('beforebegin',`<div class="card fcsamplecard"><h3 class="paneltitle">Sample workspace</h3><p class="muted" style="font-size:13px;margin:4px 0 10px">A demo review (40 references with screening), 29 effect sizes, a simulated dataset, a course with questions and two tasks, all invented and marked “Sample”, for trying every module.</p>${fcSampleLoaded()?'<button class="secondary" data-onclick="fcRemoveSample()">Remove sample data</button>':'<button class="secondary" data-onclick="fcLoadSample()">🧪 Load sample workspace</button>'}</div>`)}

try{document.addEventListener('click',e=>{const p=e.target.closest&&e.target.closest('.welcome p');if(p&&innerWidth<=700)p.classList.toggle('fcopen')})}catch(e){}
try{window.fcExNormalize=function(root){(root||document).querySelectorAll('button:not(.fcex)').forEach(b=>{const t=b.textContent.trim();if(/^(Use example data|Load example studies)/.test(t)){b.classList.add('fcex');b.style.padding='';b.style.fontSize=''}});(root||document).querySelectorAll('h3:not([data-fcstep]),h4:not([data-fcstep])').forEach(h=>{h.dataset.fcstep='1';const n=h.firstChild;if(!n||n.nodeType!==3)return;const m=n.textContent.match(/^\s*(?:Step\s+)?(\d{1,2})\s*[·.)]\s+/);if(!m)return;n.textContent=n.textContent.slice(m[0].length);const sp=document.createElement('span');sp.className='fcstep';sp.textContent=m[1];sp.setAttribute('aria-label','Step '+m[1]+':');h.insertBefore(sp,n)})};let _exq=0;const _exo=new MutationObserver(()=>{if(_exq)return;_exq=requestAnimationFrame(()=>{_exq=0;fcExNormalize(document.getElementById('content')||document)})});const _c=document.getElementById('content');if(_c)_exo.observe(_c,{childList:true,subtree:true});fcExNormalize()}catch(e){console.warn('v1.51 ex',e)}
try{(function(){
const P=(d)=>d; /* path data on a 24-unit grid; stroke drawn with currentColor */
const IC={
 home:'<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h4.5v-5.5h4V20h4.5V9.5"/>',
 research:'<path d="M3 5.5c3-1 6-1 9 1v13c-3-2-6-2-9-1z"/><path d="M21 5.5c-3-1-6-1-9 1v13c3-2 6-2 9-1z"/>',
 prisma:'<rect x="4" y="3" width="7" height="4" rx="1"/><rect x="13" y="10" width="7" height="4" rx="1"/><rect x="4" y="17" width="7" height="4" rx="1"/><path d="M7.5 7v10M11 12h2"/>',review:'<path d="M6 3h9l3 3v15H6z"/><path d="M9 10h6M9 14h6M9 18h3"/><path d="M15 3v3h3"/>',
 data:'<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 4.5v15"/>',
 sheetdesign:'<rect x="5" y="4.5" width="14" height="16" rx="2"/><path d="M9 3h6v3H9zM8.5 11h7M8.5 14.5h7M8.5 18h4"/>',
 dataquality:'<path d="M4 4.5h16l-6 7.5v6l-4 2v-8z"/>',
 stats:'<path d="M3 20.5h18"/><rect x="5" y="14" width="3" height="6.5"/><rect x="10.5" y="9" width="3" height="11.5"/><rect x="16" y="13" width="3" height="7.5"/><path d="M3.5 15C7 15 8 5 12 5s5 10 8.5 10"/>',
 testguide:'<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
 models:'<path d="M3.5 20.5h17M3.5 20.5v-17"/><path d="M6 17 19 6"/><circle cx="8" cy="13" r="1.2"/><circle cx="12" cy="12.5" r="1.2"/><circle cx="15" cy="8" r="1.2"/><circle cx="17" cy="11" r="1.2"/>',
 mixed:'<circle cx="12" cy="5.5" r="2.3"/><circle cx="6" cy="17.5" r="2.3"/><circle cx="18" cy="17.5" r="2.3"/><path d="M10.6 7.4 7.3 15.5M13.4 7.4l3.3 8.1"/>',
 power:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
 project:'<circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="12" r="2"/><path d="M7 6h5a3 3 0 0 1 3 3v0a3 3 0 0 0 2 3M7 18h5a3 3 0 0 0 3-3v0a3 3 0 0 1 2-3"/>', history:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/><path d="M3.5 12H1.8M12 3.5V1.8"/>', dataviz:'<path d="M3.5 20.5h17M3.5 20.5V4"/><path d="m6 16 4-5 3 3 6-8"/><circle cx="10" cy="11" r="1"/><circle cx="13" cy="14" r="1"/>',  groupchart:'<path d="M3.5 20.5h17"/><rect x="5" y="11" width="3.5" height="9.5"/><rect x="10.3" y="7" width="3.5" height="13.5"/><rect x="15.6" y="13" width="3.5" height="7.5"/><path d="M6.75 8v3M12 4v3M17.35 10.5v2.5"/>',
 meta:'<path d="M12 2.5v19" stroke-width="1.2" opacity=".6"/><path d="M4 5h11M8 10h12M5 15h10"/><rect x="8" y="3.5" width="3" height="3" fill="currentColor" stroke="none"/><rect x="13" y="8.5" width="3" height="3" fill="currentColor" stroke="none"/><rect x="8.5" y="13.5" width="3" height="3" fill="currentColor" stroke="none"/><path d="M7.5 20 11 18l3.5 2-3.5 2z" fill="currentColor" stroke-width="1.2"/>',
 teaching:'<path d="m2.5 9.5 9.5-4.5 9.5 4.5-9.5 4.5z"/><path d="M6.5 11.5v4.5c3 2.4 8 2.4 11 0v-4.5M21.5 9.5v5"/>',
 biology:'<path d="M7 3c0 4.5 10 4.5 10 9s-10 4.5-10 9"/><path d="M17 3c0 4.5-10 4.5-10 9s10 4.5 10 9"/><path d="M8.5 6h7M8.5 18h7M10 12h4"/>',
 documents:'<path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5z"/><path d="M14 3.5v5h5M8.5 13h7M8.5 16.5h5"/>',
 help:'<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.7"/><circle cx="12" cy="16.8" r=".6" fill="currentColor"/>',
 validation:'<path d="M12 3.2 19 6v5.5c0 4.3-3 7.6-7 9.3-4-1.7-7-5-7-9.3V6z"/><path d="m8.8 12 2.3 2.3 4.3-4.6"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.9 1.9M16.6 16.6l1.9 1.9M5.5 18.5l1.9-1.9M16.6 7.4l1.9-1.9"/><circle cx="12" cy="12" r="6.6"/>',
 opinion:'<path d="M4 5h16v11H10l-4.5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
 update:'<path d="M12 4v10M8 10.5l4 4 4-4"/><path d="M4.5 15.5v2.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-2.5"/>',
 tasks:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 2.7 2.7L16.5 9"/>',
 projects:'<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>'
};
const svg=(k,n=19)=>`<svg data-fc-icon viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${IC[k]}</svg>`;
window.fcIcon=function(k,n){return svg(k,n)};
const GROUP={home:'core',research:'res',prisma:'res',review:'res',project:'res',data:'res',sheetdesign:'res',dataquality:'res',stats:'ana',testguide:'ana',models:'ana',mixed:'ana',power:'ana',groupchart:'ana',dataviz:'ana',history:'ana',meta:'ana',biology:'ana',teaching:'tch',documents:'tch',help:'sys',validation:'sys',settings:'sys',update:'sys',opinion:'sys',tasks:'core',projects:'res'};
const LABEL={res:'Research & data',ana:'Analysis',tch:'Teaching & documents'};
window.fcSidebar=function(){const side=document.querySelector('.sidebar');if(!side||side.dataset.fcsb)return;if(!side.dataset.sb)return setTimeout(fcSidebar,50);side.dataset.fcsb='1';side.classList.add('fcsb');
 const bi=side.querySelector('.brandicon');if(bi)bi.innerHTML=fcLogoSVG(38,'menu');
 const sm=side.querySelector('.brand small');if(sm)sm.textContent='Biology Research & Teaching';
 side.querySelectorAll('button[data-page]').forEach(b=>{const k=b.dataset.page,ico=b.querySelector('.ico');if(IC[k]&&ico){ico.innerHTML=svg(k);ico.classList.add('fcico')}b.dataset.g=GROUP[k]||'core'});
 const nav=document.getElementById('nav');
 if(nav){const btn=p=>nav.querySelector(`:scope > button[data-page="${p}"]`),sub=p=>nav.querySelector(`:scope > .navsub[data-parent="${p}"]`);
  /* order by workflow: research → analysis → teaching */
  const order=['home','research','data','dataquality','stats','meta','biology','teaching','documents'];
  const frag=[];order.forEach(p=>{const b=btn(p);if(b){frag.push(b);const s=sub(p);if(s)frag.push(s)}});
  [...nav.children].forEach(c=>{if(!frag.includes(c))frag.push(c)});
  let last=null;frag.forEach(el=>{const g=el.dataset&&el.dataset.g;if(el.tagName==='BUTTON'&&g&&g!==last&&LABEL[g]){const h=document.createElement('div');h.className='fcgroup';h.dataset.g=g;h.innerHTML=`<span>${LABEL[g]}</span>`;nav.appendChild(h)}if(el.tagName==='BUTTON'&&g)last=g;nav.appendChild(el)});
  const top=side.querySelector('.navlabel');if(top&&/workspace/i.test(top.textContent))top.classList.add('fcnavtop')}
 const bot=document.getElementById('sidebarVersion');if(bot&&!bot.dataset.fc){bot.dataset.fc='1';const draw=()=>{bot.innerHTML=`<div class="fcstat"><span class="fcdot"></span>Saved in this browser</div><div class="fcver">FieldClass ${typeof APP_VERSION!=='undefined'?APP_VERSION:''} · offline · private</div>`};draw();new MutationObserver(()=>{if(!bot.querySelector('.fcstat'))draw()}).observe(bot,{childList:true,characterData:true,subtree:true})}
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(fcSidebar,0));else setTimeout(fcSidebar,0);
})()}catch(e){console.warn('v1.51 sidebar',e)}
/*v151js*/

try{Object.assign(RXC,{vdn13:'Van den Noortgate et al. 2013',cheung14:'Cheung 2014',nakagawa12:'Nakagawa & Santos 2012',pt18:'Pustejovsky & Tipton 2018',tipton15:'Tipton 2015',nakagawa21:'Nakagawa et al. 2021'});
 Object.assign(RXR,{vdn13:'Van den Noortgate, W., López-López, J.A., Marín-Martínez, F. & Sánchez-Meca, J. (2013) Three-level meta-analysis of dependent effect sizes. Behavior Research Methods 45: 576–594.',
  cheung14:'Cheung, M.W.-L. (2014) Modeling dependent effect sizes with three-level meta-analyses: a structural equation modeling approach. Psychological Methods 19: 211–229.',
  nakagawa12:'Nakagawa, S. & Santos, E.S.A. (2012) Methodological issues and advances in biological meta-analysis. Evolutionary Ecology 26: 1253–1274.',
  pt18:'Pustejovsky, J.E. & Tipton, E. (2018) Small-sample methods for cluster-robust variance estimation and hypothesis testing in fixed effects models. Journal of Business & Economic Statistics 36: 672–683.',
  tipton15:'Tipton, E. (2015) Small sample adjustments for robust variance estimation with meta-regression. Psychological Methods 20: 375–393.',
  nakagawa21:'Nakagawa, S., Lagisz, M., O’Dea, R.E., Rutkowska, J., Yang, Y., Noble, D.W.A. & Senior, A.M. (2021) The orchard plot: cultivating a forest plot for use in ecology, evolution, and beyond. Research Synthesis Methods 12: 4–12.',
  clubSandwich:'Pustejovsky, J.E. (2023) clubSandwich: Cluster-Robust (Sandwich) Variance Estimators with Small-Sample Corrections. R package version 0.5.10. https://CRAN.R-project.org/package=clubSandwich'});
 RX_PKC.clubSandwich='Pustejovsky 2023';
 RXM.metaml=()=>{const L=mlLast;if(!L)return null;const {f,mods,c}=L,cl=c.cluster==='__study'?'studies':`levels of “${c.cluster}”`;
  return {t:`Because some studies contributed more than one effect size, the ${f.k} effect sizes from ${f.J} ${cl} were analysed with a three-level random-effects model in which effect sizes are nested within ${c.cluster==='__study'?'studies':cl} ${rxCite('vdn13','cheung14')}, with the between-study and within-study variance components estimated by restricted maximum likelihood.${mods.length?` The model included ${rxAnd(mods.map(m=>m.type==='categorical'?`${m.col} (categorical; reference level “${m.ref}”)`:`${m.col} (continuous)`))} as moderator${mods.length>1?'s':''}.`:''} Each variance component was tested with a likelihood-ratio test against the model without it, and the share of the total variance at each level is reported as level-specific I² ${rxCite('cheung14','nakagawa12')}. Tests and ${f.level}% confidence intervals were ${f.test==='t'?`based on the t distribution with ${f.df} degrees of freedom`:'based on the normal distribution'}; in addition, cluster-robust standard errors (CR2) with Satterthwaite degrees of freedom were computed with ${c.cluster==='__study'?'studies':cl} as clusters ${rxCite('pt18','tipton15')}.${mlLevelRows(L.d.names,mods)?` Results are shown as an orchard plot, with the ${f.level}% confidence and prediction intervals of the mean${mods.length?' for each group':''} ${rxCite('nakagawa21')}.`:''}`,r:['vdn13','cheung14','nakagawa12','pt18','tipton15',...(mlLevelRows(L.d.names,mods)?['nakagawa21']:[])]}};
}catch(e){console.warn("v1.48 methods",e)}
(function(){try{
 
 /* skip link */
 const c=document.getElementById('content');
 if(c){if(!c.hasAttribute('tabindex'))c.setAttribute('tabindex','-1');const a=document.createElement('a');a.className='fc-skip';a.href='#content';a.textContent='Skip to content';a.addEventListener('click',e=>{e.preventDefault();c.focus();c.scrollIntoView()});document.body.insertBefore(a,document.body.firstChild)}
 /* search box: the list it controls always exists, and it says whether the list is open */
 const inp=document.getElementById('globalSearch');
 if(inp&&typeof wsPanel==='function'){const p=wsPanel();inp.setAttribute('aria-expanded',p.hidden?'false':'true');new MutationObserver(()=>inp.setAttribute('aria-expanded',p.hidden?'false':'true')).observe(p,{attributes:true,attributeFilter:['hidden']})}
 /* after each page is drawn: heading levels, header cells and scrollable tables for keyboard and screen-reader users */
 const fix=()=>{if(!c)return;let last=1;const map={};c.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach(h=>{if(h.hasAttribute('aria-level')&&!h.dataset.fcLv){last=+h.getAttribute('aria-level');return}const lv=+h.tagName[1];Object.keys(map).forEach(k=>{if(+k<lv)return;if(+k>lv)delete map[k]});let eff=map[lv]??lv;if(eff>last+1)eff=last+1;map[lv]=eff;if(eff!==lv){h.setAttribute('role','heading');h.setAttribute('aria-level',String(eff));h.dataset.fcLv='1'}last=eff});
  c.querySelectorAll('th').forEach(th=>{if(!th.textContent.trim()&&!th.querySelector('.fc-sr')){const sp=document.createElement('span');sp.className='fc-sr';sp.textContent=th.cellIndex===0?'Row':'Actions';th.appendChild(sp)}});
  c.querySelectorAll('div').forEach(d=>{if(d.firstElementChild&&d.firstElementChild.tagName==='TABLE'&&/auto|scroll/.test(d.style.overflowX)&&!d.hasAttribute('tabindex')){d.setAttribute('tabindex','0');d.setAttribute('role','region');d.setAttribute('aria-label','Table (scrolls sideways)')}})};
 if(c){fix();new MutationObserver(()=>{clearTimeout(fix._t);fix._t=setTimeout(fix,0)}).observe(c,{childList:true,subtree:true})}
}catch(e){console.warn("v1.47 accessibility hooks",e)}})();
