/* v1.65 — long calculations in a background worker.
   A model that takes seconds to fit used to freeze the page. fcRunAsync(id, input, options) runs the method in a Web
   Worker instead: the same engine code (every file in an engine/ folder, which begins and ends with an fc-engine marker
   comment, is copied into the worker), the same fcRun call, the same result — the page stays responsive and can offer Stop.
   When a worker cannot be used (an old browser, a result that cannot be passed between threads), the method runs on the
   page as before; the result is the same either way. FC_WORKER_OFF = true turns workers off. */
let FC_WK=null,FC_WK_STATE='off',FC_WK_SEQ=0,FC_WK_SRC=null,FC_WORKER_OFF=false;const FC_WK_WAIT=new Map();
function fcEngineSource(){if(FC_WK_SRC!==null)return FC_WK_SRC;const re=/\/\*fc-engine:begin\*\/[\s\S]*?\/\*fc-engine:end\*\//g,parts=[];
 for(const s of document.scripts){if(s.src||(s.type&&!/javascript|module/.test(s.type)))continue;const t=s.textContent;let m;re.lastIndex=0;while((m=re.exec(t)))parts.push(m[0])}
 return FC_WK_SRC=parts.join('\n')}
const FC_WK_BOOT=`
;self.onmessage=function(e){var d=e.data,out;try{var r=fcRun(d.id,d.input,d.opt);out={seq:d.seq,ok:true,r:r}}catch(err){out={seq:d.seq,ok:false,error:String(err&&err.message||err)}}
 try{postMessage(out)}catch(err){postMessage({seq:d.seq,ok:false,clone:true,error:String(err&&err.message||err)})}};postMessage({ready:true});`;
function fcWorker(){if(FC_WORKER_OFF||FC_WK_STATE==='failed'||typeof Worker!=='function')return null;if(FC_WK)return FC_WK;
 try{const src=fcEngineSource();if(!src)throw new Error('no engine source');const url=URL.createObjectURL(new Blob([src,FC_WK_BOOT],{type:'text/javascript'}));
  FC_WK=new Worker(url);FC_WK_STATE='starting';setTimeout(()=>URL.revokeObjectURL(url),60000);
  FC_WK.onmessage=e=>{const d=e.data||{};if(d.ready){FC_WK_STATE='ready';return}const P=FC_WK_WAIT.get(d.seq);if(!P)return;FC_WK_WAIT.delete(d.seq);
   if(d.ok){for(const f of FC_RUN_OBSERVERS)try{f(P.id)}catch(_){}P.res(d.r);return}
   /* a result that cannot cross between threads is computed on the page; the method's own error is passed on */
   if(d.clone)fcWorkerLocal(P);else P.rej(new Error(d.error))};
  FC_WK.onerror=e=>{e.preventDefault&&e.preventDefault();console.warn('Background calculations are not available; they run on the page instead.',e.message||e);FC_WK_STATE='failed';
   try{FC_WK.terminate()}catch(_){}FC_WK=null;const L=[...FC_WK_WAIT.values()];FC_WK_WAIT.clear();L.forEach(fcWorkerLocal)}}
 catch(e){FC_WK_STATE='failed';FC_WK=null}return FC_WK}
/* the same call on the page (the method's own errors come out as they would from fcRun) */
function fcWorkerLocal(P){try{P.res(fcRun(P.id,P.input,P.opt))}catch(e){P.rej(e)}}
function fcRunAsync(id,input,opt){return new Promise((res,rej)=>{const P={id,input,opt,res,rej},W=fcWorker();if(!W){setTimeout(()=>fcWorkerLocal(P),0);return}
 const seq=++FC_WK_SEQ;FC_WK_WAIT.set(seq,P);try{W.postMessage({seq,id,input,opt})}catch(e){FC_WK_WAIT.delete(seq);setTimeout(()=>fcWorkerLocal(P),0)}})}
/* Stop: end the worker (a new one starts with the next calculation); waiting calls are rejected with {stopped:true} */
function fcRunStop(){if(!FC_WK)return false;try{FC_WK.terminate()}catch(e){}FC_WK=null;FC_WK_STATE='off';const L=[...FC_WK_WAIT.values()];FC_WK_WAIT.clear();L.forEach(P=>P.rej({stopped:true}));return L.length>0}
/* v1.72 — a calculation started from a page. job() starts the background work and returns a promise; done(result) keeps the result;
   render() draws it, only if the page is still open. A message with Stop appears when it takes longer than a moment. When the same
   output is started again, the older run is ignored. The promise tells whether the result was used. */
const FC_BUSY=new Map(),FC_BUSY_ON=new Set();/* the outputs that are being calculated now */
function fcBusy(out,what,job,done,render){const n=(FC_BUSY.get(out)||0)+1,el=()=>document.getElementById(out),cur=()=>FC_BUSY.get(out)===n,say=(h,c)=>{const e=el();if(e)e.innerHTML=`<div class="card fcbusy"><p ${c}>${h}</p></div>`};FC_BUSY.set(out,n);FC_BUSY_ON.add(out);
 const t=setTimeout(()=>{if(cur())say(`${esc(what)}… <button type="button" class="secondary small" onclick="fcRunStop()">Stop</button><br><span class="muted">You can work on other pages meanwhile.</span>`,'role="status"')},200);
 return Promise.resolve().then(job).then(v=>{clearTimeout(t);if(!cur())return false;FC_BUSY_ON.delete(out);done(v);if(el())render();return true}).catch(e=>{clearTimeout(t);if(!cur())return false;FC_BUSY_ON.delete(out);if(e&&e.stopped)say('Stopped. Nothing was changed; start again when you like.','role="status"');else{console.warn(what,e);say(`The calculation could not be finished: ${esc(e&&e.message||'unknown error')}`,'role="alert"')}return false})}
function fcWorkerStatus(){return {state:FC_WORKER_OFF?'off (turned off)':FC_WK_STATE,waiting:FC_WK_WAIT.size}}
