/* ===================== v1.90 — one listener for all buttons and boxes =====================
   data-onclick="…" on an element does what onclick="…" did: `this` is the element, `event` the event, and return false stops the default action.
   The order is that of the page: from the element that was clicked outwards, until one of them stops the event. A function set by
   script (b.onclick=…) takes the place of the text, as before. The text is read by fchParse and fchRun; it is never run as code. */
/* a value inside the text of a button: numbers stay numbers, texts get their quotation marks */
function fcArg(v){return esc(JSON.stringify(v===undefined?null:v))}
const FC_ON_CACHE=new Map();
function fcOnRun(el,type,event){const src=el.getAttribute('data-on'+type);let a=FC_ON_CACHE.get(src);if(!a){a=fchParse(src);if(FC_ON_CACHE.size>4000)FC_ON_CACHE.clear();FC_ON_CACHE.set(src,a)}return fchRun(a,FC_ON_NAMES,FC_ON_PROPS,{this:el,event})}
function fcOnDispatch(e){const t=e.target&&e.target.nodeType===3?e.target.parentElement:e.target;if(!t||!t.closest)return;const at='data-on'+e.type,L=[];for(let el=e.bubbles?t.closest('['+at+']'):t.hasAttribute(at)?t:null;el;el=el.parentElement&&el.parentElement.closest('['+at+']'))L.push(el);
 for(const el of L){if(e.type==='click'&&el.disabled)return;if(typeof el['on'+e.type]==='function')continue;if(e.type==='click')fcStep('fcRcClick',el);
  try{if(fcOnRun(el,e.type,e)===false)e.preventDefault()}catch(x){/* the message for the user comes from the common error handler */setTimeout(()=>{throw x})}if(e.cancelBubble)return}}
for(const t of ['click','change','input','keydown','dragstart','dragover','dragleave','drop'])document.addEventListener(t,fcOnDispatch);
for(const t of ['focus','blur'])document.addEventListener(t,fcOnDispatch,true);
/* A file box can leave the page while its window is open, because the page draws itself again. Its event then no longer comes to the document,
   so every file box also has a listener of its own, which works only in that case. */
function fcOnFiles(root){const L=root.matches&&root.matches('input[type="file"]')?[root]:[];if(root.querySelectorAll)for(const x of root.querySelectorAll('input[type="file"]'))L.push(x);for(const el of L)if(!el._fcOn){el._fcOn=true;el.addEventListener('change',e=>{if(!el.isConnected)fcOnDispatch(e)})}}
new MutationObserver(M=>{for(const m of M)for(const n of m.addedNodes)if(n.nodeType===1)fcOnFiles(n)}).observe(document.documentElement,{childList:true,subtree:true});
