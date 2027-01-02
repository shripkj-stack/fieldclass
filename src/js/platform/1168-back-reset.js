/* v1.75 — going back, and starting a calculation again.
   Back: each page, tool, test and project that is opened becomes a step in the history of the browser, so that Back (button, key or
   gesture) shows the previous page of FieldClass and does not leave it. The address does not change.
   Reset: one button in each calculation. It puts the boxes and options of that calculation back to their first values and removes its
   result; Undo brings both back. Saved data, manuscripts and the analysis history are not touched. */
const NAV={i:0,key:'',y:[],on:false,busy:false};
function navWhere(){return {p:current,b:current==='biology'?bioTab:null,s:current==='stats'?SL.key:null,j:current==='project'?[PRJ.id??null,PRJ.ms??null]:null}}
function navCheck(){if(!NAV.on||NAV.busy)return;const w=navWhere(),k=JSON.stringify(w);if(k===NAV.key)return;NAV.key=k;NAV.i++;NAV.y.length=NAV.i;try{history.pushState({fc:NAV.i,w},'')}catch(e){NAV.on=false;NAV.i=0}navBtn()}
function navBtn(){const b=document.getElementById('backBtn');if(b)b.disabled=NAV.i<1}
function navShow(w){if(!pages[w.p])return;NAV.busy=true;try{if(w.p==='project'&&w.j){[PRJ.id,PRJ.ms]=w.j}if(w.p==='biology'&&current==='biology'){if(bioTab!==w.b){bioSaveInputs();bioTab=w.b;biology()}}else if(w.p!==current||w.p==='project'){if(current==='biology')bioSaveInputs();go(w.p);if(w.p==='biology'&&w.b){bioTab=w.b;biology()}}if(w.p==='stats')slOpen(w.s,true)}finally{NAV.key=JSON.stringify(navWhere());NAV.busy=false}}
function navPop(e){const s=e.state;if(!s||!s.fc&&s.fc!==0)return;
 /* an open dialog or menu closes first, and the page stays */
 const box=document.getElementById('appMsg')||document.getElementById('tModal'),menu=document.documentElement.classList.contains('nav-open');
 if((box||menu)&&s.fc<NAV.i){try{history.pushState({fc:NAV.i,w:navWhere()},'')}catch(x){}if(menu)phNav(false);else document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return}
 /* a board, a slide show or the screening window fills the screen: Back closes it, and the page behind it stays (v2.3) */
 const full=typeof BD!=='undefined'&&BD?()=>BD.popk?bdPop(null):bdClose():typeof T154S!=='undefined'&&T154S?t154ShowEnd:document.getElementById('fsOverlay')?fsClose:null;
 if(full&&s.fc<NAV.i){try{history.pushState({fc:NAV.i,w:navWhere()},'')}catch(x){}full();return}
 NAV.i=s.fc;navShow(s.w);navBtn();const y=NAV.y[s.fc]||0;window.scrollTo(0,y);requestAnimationFrame(()=>window.scrollTo(0,y))}
FCX.navBack=()=>{if(NAV.i>0)history.back()};
/* the link to the page above, at the same place on every inner page */
const NAV_UP={...Object.fromEntries(Object.entries(SB_SUB).flatMap(([p,L])=>L.map(([k])=>[k,p])))},NAV_NAME={research:'Research Hub',data:'Data Laboratory',stats:'Statistics Lab',meta:'Meta-Analysis Studio',dataviz:'Data visualisation',testguide:'Which test should I use?'};
/* v2.4: Group charts opens from Data visualisation (Box & bar plots) and from the test guide as well; the link then goes back there */
let navFrom='';function navCame(p){if(p!==current)navFrom=p==='groupchart'&&(current==='dataviz'||current==='testguide')?current:''}
function navUp(){const up=(current==='groupchart'&&navFrom)||NAV_UP[current],w=up&&content.querySelector(':scope > .welcome');if(!w||w.querySelector('.slback')||current==='project'&&(PRJ.id!=null||PRJ.ms!=null))return;
 [...w.querySelectorAll('button')].filter(b=>['← '+NAV_NAME[up],'← '+NAV_NAME[NAV_UP[current]]].includes(b.textContent.trim())).forEach(b=>b.remove());const b=document.createElement('button');b.type='button';b.className='linklike slback';b.dataset.fcx='navUp';b.dataset.id=up;b.textContent='← '+(NAV_NAME[up]||pages[up]);(w.querySelector(':scope > div')||w).prepend(b)}
FCX.navUp=k=>{go(k);window.scrollTo(0,0)};

/* ---------- Reset ---------- */
const RS_BIO={...bioInputs};/* the first values of the Biology Toolkit */
/* where a tool keeps its last result, by the id of its result area */
const RS_RES={mpOut:MP,frOut:FR,niOut:NI,nmOut:NM,fdOut:FD,dsOut:DS,bhOut:BH,occOut:OCC,cjsOut:CJS,popOut:POP,inxOut:INX,drOut:DR,svOut:SV,ciOut:CI,mtOut:MT,msOut:MS,bwOut:BW,cxOut:CX,hmOut:HM,spOut:SP,saOut:SA,ezOut:EZ,gwOut:GW};
/* pages that keep their settings in the workspace or in an object: read, clear and draw them */
const rsOf=(o,k)=>({get:()=>({set:structuredClone(state[k]??null),res:{...o}}),clear:()=>{delete state[k];Object.keys(o).forEach(x=>{o[x]=x==='tab'?'fixed':x==='tkey'?'':typeof o[x]==='boolean'?false:null})},put:s=>{if(s.set)state[k]=s.set;else delete state[k];Object.assign(o,s.res)}});
const PW0=structuredClone(PW),RS_PAGE={
 power:{get:()=>({...PW,v:{...PW.v}}),clear:()=>Object.assign(PW,structuredClone(PW0)),put:s=>Object.assign(PW,s),out:['pwOut']},
 models:{get:()=>({...GLM,cfg:structuredClone(GLM.cfg)}),clear:()=>{Object.keys(GLM).forEach(k=>{GLM[k]=null});Object.assign(GLM,{text:'',cfg:{}})},put:s=>Object.assign(GLM,s),out:['glmOut']},
 mixed:{...rsOf(MM,'mixedCfg'),out:[]},groupchart:{...rsOf(GC,'groupChart'),out:[]},dataviz:{...rsOf(DV,'dvCfg'),out:[]},
 sheetdesign:{...rsOf({},'sheetDesigner'),out:[]}};
const rsOuts=r=>[...r.querySelectorAll('[id]')].filter(x=>/(Out|out)$/.test(x.id)||x.id==='uAll'),rsNodes=L=>L.map(o=>[o.id,[...o.childNodes]]),rsBack=L=>L.forEach(([id,n])=>{const o=document.getElementById(id);if(o)o.replaceChildren(...n)});
const rsFields=S=>[...S.querySelectorAll('.slform :is(input,select,textarea)')].filter(e=>e.type!=='file'&&!e.closest('[data-slds]'));
const rsRead=S=>rsFields(S).map(e=>/checkbox|radio/.test(e.type)?e.checked:e.value),rsWrite=(S,V)=>rsFields(S).forEach((e,i)=>{if(V[i]===undefined)return;if(/checkbox|radio/.test(e.type))e.checked=V[i];else e.value=V[i]});
/* ends the calculations of these outputs; returns those that were running */
function rsStop(ids){return ids.filter(id=>{FC_BUSY.set(id,(FC_BUSY.get(id)||0)+1);if(FC_BUSY_ON.has(id))fcRunStop(id,true);return FC_BUSY_ON.delete(id)})}
function rsDone(name,undo){document.querySelectorAll('#appToasts .fctoast[data-rs]').forEach(t=>t.remove());fcToast(`${name}: the boxes and the result were cleared.`,{kind:'info',timeout:10000,actions:[{label:'Undo',onClick:undo}]});const t=document.querySelector('#appToasts .fctoast:last-child');if(t)t.dataset.rs='1'}
/* one calculation of the Biology Toolkit */
function rsBio(U){bioSaveInputs();const tab=bioTab,sub=TL.sub[tab],outs=rsOuts(U).map(o=>o.id),all=rsNodes(rsOuts(document.getElementById('bioBody'))),name=U.dataset.t||tlName(tab),before={...bioInputs},last={...bioLast},multi=tab==='multisite'?structuredClone(state.multiSite??null):undefined,res=outs.filter(o=>RS_RES[o]).map(o=>[RS_RES[o],{...RS_RES[o]}]);
 const ran=rsStop(outs),ix=[...document.querySelectorAll('#bioBody > .tlunit')].indexOf(U);const keys=[...U.querySelectorAll('.slform [data-bio],.slform select[id]')].map(e=>e.dataset.bio||e.id).filter(k=>k in bioInputs);
 res.forEach(([o])=>{o.res=null;if('err' in o)o.err='';if('sig' in o)o.sig=''});if(multi!==undefined)delete state.multiSite;[...U.querySelectorAll('button[data-onclick^="bioExport("]')].forEach(b=>{delete bioLast[/'([^']+)'/.exec(b.getAttribute('data-onclick'))[1]]});
 keys.forEach(k=>{if(k in RS_BIO)bioInputs[k]=RS_BIO[k];else delete bioInputs[k]});biology();if(multi!==undefined)save();rsBack(all.filter(([id])=>!outs.includes(id)));
 document.querySelector('#bioBody .tlunit:not([hidden]) .fcreset')?.focus({preventScroll:true});
 rsDone(name,()=>{if(current!=='biology')go('biology');else bioSaveInputs();bioTab=tab;TL.sub[tab]=sub;keys.forEach(k=>{bioInputs[k]=before[k]});Object.keys(before).forEach(k=>{if(!(k in bioInputs))bioInputs[k]=before[k]});Object.assign(bioLast,last);res.forEach(([o,r])=>Object.assign(o,r));if(multi!==undefined){if(multi)state.multiSite=multi;save()}biology();rsBack(all.filter(([id])=>outs.includes(id)&&!ran.includes(id)));/* v1.78: a calculation that Reset interrupted starts again */if(ran.length||(outs.includes('msOut')&&MS.res&&!MS.res.ef))document.querySelectorAll('#bioBody > .tlunit')[ix]?.querySelector('button.main')?.click()})}
/* one test of the Statistics Lab */
const rsStatClear=S=>{S.querySelectorAll('.exnote').forEach(n=>n.remove());rsFields(S).forEach(e=>{if(e.tagName==='SELECT'){const i=[...e.options].findIndex(o=>o.defaultSelected);e.selectedIndex=Math.max(0,i)}else if(/checkbox|radio/.test(e.type))e.checked=e.defaultChecked;else e.value=e.defaultValue})};
function rsStat(S){const key=S.dataset.sl,V=rsRead(S),N=rsNodes([S.querySelector('.slout')]),o=S.querySelector('.slout');rsStatClear(S);o.innerHTML='<div class="slempty">The result appears here: what was found, a chart, the numbers, and the text and R script for your report.</div>';
 rsDone((SL_PAGES.find(x=>x[0]===key)||['','Test'])[1],()=>{if(current!=='stats')go('stats');slOpen(key,true);const T=content.querySelector(`[data-sl="${key}"]`);rsWrite(T,V);rsBack(N)})}
function rsPage(){const p=current,P=RS_PAGE[p],before=P.get(),N=rsNodes(rsOuts(content).filter(o=>o.childNodes.length));const ran=rsStop(P.out);P.clear();save();go(p);rsDone(pages[p].split(' / ').pop(),()=>{P.put(before);save();go(p);rsBack(N.filter(([id])=>P.out.includes(id)&&!ran.includes(id)))})}
FCX.reset=(k,b)=>{const S=b.closest('[data-sl]'),U=b.closest('.tlunit');if(S)rsStat(S);else if(current==='biology'&&U)rsBio(U);else if(RS_PAGE[current])rsPage()};
/* put the button beside "Use example data" in each calculation */
function rsPlace(){const mk=()=>{const b=document.createElement('button');b.type='button';b.className='fcex fcreset';b.dataset.fcx='reset';b.textContent='Reset';b.title='Clear the boxes and the result of this calculation. Saved data and the analysis history stay.';return b};
 if(current==='biology'||current==='stats')content.querySelectorAll('.tlunit,[data-sl]').forEach(U=>{const r=U.querySelector('.slform:not(.brform) .slrow');if(r&&!U.querySelector('.fcreset'))r.appendChild(mk())});
 else if(RS_PAGE[current]&&!content.querySelector('.fcreset')){const ex=[...content.querySelectorAll('.card button')].filter(b=>/^Use example data/.test(b.textContent.trim())).pop(),w=content.querySelector(':scope > .welcome');const b=mk();if(ex){b.className='secondary small fcreset';ex.after(' ',b)}else if(w){b.className='secondary fcreset';w.appendChild(b)}}}
/* values typed in the Statistics Lab stay when another page is opened and the user comes back */
let RS_SL=null;
function rsKeepStats(){RS_SL=[...content.querySelectorAll(':scope > section[data-sl]')].map(S=>[S.dataset.sl,rsRead(S),[...S.querySelector('.slout').childNodes]])}
function rsGiveStats(){const L=RS_SL;RS_SL=null;(L||[]).forEach(([k,V,N])=>{const S=content.querySelector(`:scope > section[data-sl="${k}"]`);if(!S)return;rsWrite(S,V);S.querySelector('.slout').replaceChildren(...N)})}
/* steps of go() and slOpen() */
/* a box that still has the focus reports its change now, not while the page is being replaced */
function rsBlur(){const a=document.activeElement;if(a&&a!==document.body&&content.contains(a)&&/^(TEXTAREA|INPUT|SELECT)$/.test(a.tagName))a.blur()}
function rsBeforeGo(){rsBlur();if(current==='stats'&&content.querySelector(':scope > section[data-sl]'))rsKeepStats()}
function rsAfterGo(){if(current==='stats')rsGiveStats()}
function navSoon(){queueMicrotask(navCheck)}
(function(){try{
 document.getElementById('globalSearch').insertAdjacentHTML('beforebegin','<button type="button" class="secondary" id="backBtn" data-fcx="navBack" aria-label="Previous page" title="Previous page" disabled><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg></button>');
 const run=()=>{try{navUp();rsPlace();navCheck()}catch(e){console.warn('back and reset',e)}};
 NAV.key=JSON.stringify(navWhere());try{history.scrollRestoration='manual';history.replaceState({fc:0,w:navWhere()},'');NAV.on=true}catch(e){}
 addEventListener('popstate',navPop);addEventListener('scroll',()=>{NAV.y[NAV.i]=scrollY},{passive:true});
 new MutationObserver(run).observe(content,{childList:true,subtree:true});run()}catch(e){console.warn('back and reset',e)}})();
