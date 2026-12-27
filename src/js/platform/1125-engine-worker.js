/* v1.65 — long calculations in a background worker.
   A model that takes seconds to fit used to freeze the page. fcRunAsync(id, input, options) runs the method in a Web
   Worker instead: the same engine code (every file in an engine/ folder, which begins and ends with an fc-engine marker
   comment, is copied into the worker), the same fcRun call, the same result — the page stays responsive and can offer Stop.
   When a worker cannot be used (an old browser, a result that cannot be passed between threads), the method runs on the
   page as before; the result is the same either way. FC_WORKER_OFF = true turns workers off. */
let FC_RC_NOW=null,FC_RC_LAST=null;function fcRcNow(){return FC_RC_NOW||FC_RC_LAST||{none:true}}/* how the analysis that is running was set up (1207-recipes.js) */
let FC_WK_STATE='off',FC_WK_SEQ=0,FC_WK_SRC=null,FC_WORKER_OFF=false,FC_WK_POOL=[],FC_WK_QUEUE=[],FC_OWNER='';const FC_ENGINE_PACKS=new Set();/* constants with the methods of modules */
/* v1.88: up to three calculations at the same time, one worker for each; more wait for their turn. One processor core is left for the page. */
function fcWorkerMax(){return Math.max(1,Math.min(3,(navigator.hardwareConcurrency||2)-1))}
function fcEngineSource(){if(FC_WK_SRC!==null)return FC_WK_SRC;const re=/\/\*fc-engine:begin\*\/[\s\S]*?\/\*fc-engine:end\*\//g,parts=[];
 for(const s of document.scripts){if(s.src||(s.type&&!/javascript|module/.test(s.type)))continue;const t=s.textContent;let m;re.lastIndex=0;while((m=re.exec(t)))parts.push(m[0])}
 return FC_WK_SRC=parts.join('\n')}
/* a module brought new calculations: workers made before it do not know them and are replaced when they are free */
function fcWorkerRenew(){FC_WK_SRC=null;FC_WK_POOL.forEach(w=>{w.old=true});FC_WK_POOL.filter(w=>!w.P).forEach(fcWorkerEnd)}
const FC_WK_BOOT=`
;self.onmessage=function(e){var d=e.data,out;try{var r=fcRun(d.id,d.input,d.opt);out={seq:d.seq,ok:true,r:r}}catch(err){out={seq:d.seq,ok:false,error:String(err&&err.message||err)}}
 try{postMessage(out)}catch(err){postMessage({seq:d.seq,ok:false,clone:true,error:String(err&&err.message||err)})}};postMessage({ready:true});`;
function fcWorkerEnd(w){try{w.k.terminate()}catch(e){}FC_WK_POOL=FC_WK_POOL.filter(x=>x!==w)}
function fcWorkerNew(){const src=fcEngineSource();if(!src)throw new Error('no engine source');const url=URL.createObjectURL(new Blob([src,'\n'+[...FC_ENGINE_PACKS].map(n=>`Object.assign(FC_ENGINES,${n});`).join(''),FC_WK_BOOT],{type:'text/javascript'})),w={k:new Worker(url),P:null,old:false};setTimeout(()=>URL.revokeObjectURL(url),60000);
 if(FC_WK_STATE==='off')FC_WK_STATE='starting';
 w.k.onmessage=e=>{const d=e.data||{};if(d.ready){FC_WK_STATE='ready';return}const P=w.P;if(!P||P.seq!==d.seq)return;w.P=null;if(w.old)fcWorkerEnd(w);
  /* what the page starts next with this result belongs to the same output, so that its Stop button finds it */
  FC_OWNER=P.owner;FC_RC_NOW=P.rc;setTimeout(()=>{FC_OWNER='';FC_RC_NOW=null},0);
  if(d.ok){for(const f of FC_RUN_OBSERVERS)try{f(P.id)}catch(_){}P.res(d.r)}
  /* a result that cannot cross between threads is computed on the page; the method's own error is passed on */
  else if(d.clone)fcWorkerLocal(P);else P.rej(new Error(d.error));fcWorkerNext()};
 w.k.onerror=e=>{e.preventDefault&&e.preventDefault();console.warn('Background calculations are not available; they run on the page instead.',e.message||e);FC_WK_STATE='failed';const L=[...FC_WK_POOL.map(x=>x.P).filter(Boolean),...FC_WK_QUEUE];FC_WK_QUEUE=[];FC_WK_POOL.slice().forEach(fcWorkerEnd);L.forEach(fcWorkerLocal)};
 FC_WK_POOL.push(w);return w}
/* give the waiting calculations to free workers */
function fcWorkerNext(){while(FC_WK_QUEUE.length){let w=FC_WK_POOL.find(x=>!x.P&&!x.old);if(!w){if(FC_WK_POOL.length>=fcWorkerMax())return;try{w=fcWorkerNew()}catch(e){FC_WK_STATE='failed';const L=FC_WK_QUEUE;FC_WK_QUEUE=[];L.forEach(P=>setTimeout(()=>fcWorkerLocal(P),0));return}}
 const P=FC_WK_QUEUE.shift();w.P=P;try{w.k.postMessage({seq:P.seq,id:P.id,input:P.input,opt:P.opt})}catch(e){w.P=null;setTimeout(()=>fcWorkerLocal(P),0)}}}
/* the same call on the page (the method's own errors come out as they would from fcRun) */
function fcWorkerLocal(P){FC_RC_NOW=P.rc;setTimeout(()=>{FC_RC_NOW=null},0);try{P.res(fcRun(P.id,P.input,P.opt))}catch(e){P.rej(e)}}
function fcRunAsync(id,input,opt){return new Promise((res,rej)=>{const P={id,input,opt,res,rej,seq:++FC_WK_SEQ,owner:FC_OWNER,rc:fcRcNow()};if(FC_WORKER_OFF||FC_WK_STATE==='failed'||typeof Worker!=='function'){setTimeout(()=>fcWorkerLocal(P),0);return}FC_WK_QUEUE.push(P);fcWorkerNext()})}
/* start(): the background calculations that it starts belong to the output out */
function fcOwn(out){FC_OWNER=out;setTimeout(()=>{FC_OWNER=''},0)}
function fcOwned(out,start){const was=FC_OWNER;FC_OWNER=out;try{return start()}finally{FC_OWNER=was}}
/* Stop the calculations of one output, or all of them without a name. Other calculations go on. The waiting calls are rejected with {stopped:true} */
function fcRunStop(out,only){const all=[...FC_WK_POOL.map(w=>w.P).filter(Boolean),...FC_WK_QUEUE],own=!!out&&all.some(P=>P.owner===out),hit=P=>!out||(own||only?P.owner===out:!P.owner),L=[...FC_WK_POOL.filter(w=>w.P&&hit(w.P)).map(w=>{const P=w.P;w.P=null;fcWorkerEnd(w);return P}),...FC_WK_QUEUE.filter(hit)];FC_WK_QUEUE=FC_WK_QUEUE.filter(P=>!hit(P));if(!FC_WK_POOL.length&&FC_WK_STATE==='ready')FC_WK_STATE='off';L.forEach(P=>P.rej({stopped:true}));fcWorkerNext();return L.length>0}
/* v1.72 — a calculation started from a page. job() starts the background work and returns a promise; done(result) keeps the result;
   render() draws it, only if the page is still open. A message with Stop appears when it takes longer than a moment. When the same
   output is started again, the older run is ignored. The promise tells whether the result was used. */
const FC_BUSY=new Map(),FC_BUSY_ON=new Set();/* the outputs that are being calculated now */
function fcBusy(out,what,job,done,render){const n=(FC_BUSY.get(out)||0)+1,el=()=>document.getElementById(out),cur=()=>FC_BUSY.get(out)===n,say=(h,c)=>{const e=el();if(e)e.innerHTML=`<div class="card fcbusy"><p ${c}>${h}</p></div>`};FC_BUSY.set(out,n);if(FC_BUSY_ON.has(out))fcRunStop(out,true);FC_BUSY_ON.add(out);fcStep('fcSay',what+' …');
 const t=setTimeout(()=>{if(cur())say(`${esc(what)}… <button type="button" class="secondary small" data-onclick="fcRunStop('${out}')">Stop</button><br><span class="muted">You can work on other pages meanwhile.</span>`,'role="status"')},200);
 const end=fcRunning(out,what);return Promise.resolve().then(()=>fcOwned(out,job)).then(v=>{clearTimeout(t);end(cur()&&!el());if(!cur())return false;FC_BUSY_ON.delete(out);done(v);if(el())render();return true}).catch(e=>{clearTimeout(t);end(false);if(!cur())return false;FC_BUSY_ON.delete(out);if(e&&e.stopped)say('Stopped. Nothing was changed; start again when you like.','role="status"');else{console.warn(what,e);say(`The calculation could not be finished: ${esc(e&&e.message||'unknown error')}`,'role="alert"')}return false})}
function fcWorkerStatus(){return {state:FC_WORKER_OFF?'off (turned off)':FC_WK_STATE,waiting:FC_WK_QUEUE.length+FC_WK_POOL.filter(w=>w.P).length,workers:FC_WK_POOL.length}}

/* v1.88 — what is running now, shown in the top bar so that you can work on other pages. end(true): the result came while its page was closed */
const FC_NOW=new Map();
function fcRunning(out,what){const r={out,what,at:Date.now(),w:fcStep('navWhere')};FC_NOW.set(r,1);const t=setTimeout(fcRunBadge,600);return away=>{clearTimeout(t);if(!FC_NOW.delete(r))return;fcRunBadge();if(away)fcToast(`Finished: ${what}`,{kind:'ok',timeout:12000,actions:[{label:'Show the result',onClick:()=>r.w&&navShow(r.w)}]})}}
function fcRunBadge(){const n=FC_NOW.size;let b=document.getElementById('runBtn');if(!n){if(b)b.remove();return}if(!b){b=document.createElement('button');b.id='runBtn';b.type='button';b.className='secondary small';b.onclick=fcRunList;const c=document.getElementById('clockBtn');if(!c)return;c.before(b)}b.innerHTML=`<span class="runspin" aria-hidden="true"></span><span>${n} running</span>`;b.title='Calculations in the background: '+[...FC_NOW.keys()].map(r=>r.what).join('; ')}
async function fcRunList(){const L=[...FC_NOW.keys()];if(!L.length)return;const a=await appDialog({title:'Running in the background',html:L.map((r,i)=>`${L.length>1?i+1+'. ':''}${esc(r.what)}: ${Math.round((Date.now()-r.at)/1000)} s`).join('\n')+'\n\n<span class="muted">You can go on working. You are told when a result is ready.</span>',buttons:[{label:'Close',value:'',cancel:true},...L.slice(0,3).map((r,i)=>({label:'Stop'+(L.length>1?` ${i+1}`:''),value:'s'+i})),{label:'Go to its page',value:'go',primary:true}]});if(a==='go'&&L[0].w)navShow(L[0].w);else if(a)fcRunStop(L[+a.slice(1)].out)}

/* v1.88 — one calculation, two ways. steps is a generator: each yield [id, input] is one call of fcRun, and it returns the result.
   Small work runs on the page at once; work of a size above the limit runs in the background, with a message and Stop. */
function fcStepsNow(steps){let r=steps.next();while(!r.done)r=steps.next(fcRun(...r.value).raw);return r.value}
async function fcStepsBg(steps,out){let r=steps.next();while(!r.done){const c=r.value;r=steps.next((await fcOwned(out,()=>fcRunAsync(...c))).raw)}return r.value}
function fcAuto(o){if(!(o.size>o.limit)){o.done(fcStepsNow(o.steps()));if(document.getElementById(o.out))o.render();return true}return fcBusy(o.out,o.what,()=>fcStepsBg(o.steps(),o.out),o.done,o.render)}
