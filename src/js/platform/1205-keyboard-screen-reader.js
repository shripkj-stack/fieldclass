/* ===================== v1.90 — working with the keyboard and with a screen reader =====================
   1. Many pages draw themselves again after a choice; the control with the focus is then a new element. The focus goes back to its new copy.
   2. After opening a page with the keyboard the focus goes to its heading, and the title of the window names the page.
   3. Results are read out: a hidden line (#fcLive) receives the first sentence of a new result.
   4. "Delete" in a table says what it deletes. */
const FK={rec:null,key:0,go:0,act:0,t:null,say:null,names:null};
const FK_FOCUS='a[href],button,input,select,textarea,summary,[tabindex]';
function fkAttr(e){return [...e.attributes].filter(a=>/^data-(on|fcx|id|k$|page|tab)/.test(a.name)||a.name==='name'||a.name==='value'&&e.tagName!=='SELECT'&&!/^(text|number|search|)$/.test(e.type||'')).map(a=>a.name+'='+a.value).join('|')}
function fkNote(e){FK.act=Date.now();const el=document.activeElement;if(!el||el===document.body||!el.matches(FK_FOCUS)||!(e.target===el||el.contains(e.target)))return;const at=fkAttr(el),same=[...document.querySelectorAll(el.tagName)].filter(x=>fkAttr(x)===at);
 FK.rec={el,id:el.id,tag:el.tagName,at,i:same.indexOf(el),fn:(/^([\w.]+)\(/.exec(el.getAttribute('data-onclick')||'')||[])[1]||'',text:el.tagName==='BUTTON'?el.textContent.trim():'',page:current,sel:/^(text|search|url|tel|)$/.test(el.type||'x')||el.tagName==='TEXTAREA'?[el.selectionStart,el.selectionEnd]:null};
 for(const ms of [0,60,250,900])setTimeout(fkBack,ms,FK.rec)}
function fkLost(){const a=document.activeElement;return !a||a===document.body}
function fkBack(r){if(FK.rec!==r||r.el.isConnected||!fkLost()||document.querySelector('.tmodal-back,#appMsg,#tModal'))return;if(r.page!==current){fkHeading();return}
 const shown=x=>x.getClientRects().length&&!x.disabled,L=[...document.querySelectorAll(r.tag)].filter(shown);let n=r.id?L.find(x=>x.id===r.id):null;
 if(!n){const S=L.filter(x=>fkAttr(x)===r.at);if(r.at)n=S[Math.min(r.i,S.length-1)]}
 if(!n&&r.text)n=L.find(x=>x.textContent.trim()===r.text&&!x.closest('tr,.projectrow'));
 /* the row is gone: the same button of the row that took its place */
 if(!n&&r.fn){const S=L.filter(x=>(x.getAttribute('data-onclick')||'').startsWith(r.fn+'('));n=S[Math.min(Math.max(0,FK.row||0),S.length-1)]}
 if(!n){fkHeading();return}n.focus({preventScroll:true});if(r.sel&&n.setSelectionRange)try{n.setSelectionRange(...r.sel)}catch(e){}FK.rec=null}
function fkHeading(){const h=content.querySelector('h1,h2,h3');if(!h)return;if(!h.hasAttribute('tabindex'))h.tabIndex=-1;h.focus({preventScroll:true})}
/* a step of go() */
function fkPage(p){const h=p==='home'?null:content.querySelector('h1,h2');document.title=(h?h.textContent.trim().slice(0,60)+' · ':'')+'FieldClass: Biology Research & Teaching';FK.go=Date.now();if(Date.now()-FK.key<700)setTimeout(()=>{if(current===p&&!document.querySelector('.tmodal-back,#appMsg,#tModal'))fkHeading()},30)}
function fcSay(t){let b=document.getElementById('fcLive');if(!b){b=document.createElement('div');b.id='fcLive';b.className='fcsr';b.setAttribute('role','status');b.setAttribute('aria-live','polite');document.body.appendChild(b)}b.textContent='';clearTimeout(FK.say);FK.say=setTimeout(()=>{b.textContent=t},120)}
function fkNames(){/* the text of the button has changed since: the name goes with it */for(const b of content.querySelectorAll('[data-fkn]'))if(b.dataset.fkn!==b.textContent.trim()){b.removeAttribute('aria-label');delete b.dataset.fkn}
 for(const b of content.querySelectorAll('tr button:not([aria-label]),tr a[data-onclick]:not([aria-label]),li button:not([aria-label]),.listrow button:not([aria-label]),.projectrow button:not([aria-label])')){const t=b.textContent.trim();if(!/^(open|edit|delete|remove|view|select|details|rename|duplicate|export|history|×|✕)…?$/i.test(t))continue;const row=b.closest('tr,li,.listrow,.projectrow');let what='';if(row.tagName==='TR'){const c=[...row.cells].find(c=>!c.contains(b)&&/[^\d\s.,–-]/.test(c.textContent));what=c?c.textContent:''}else{const c=row.cloneNode(true);c.querySelectorAll('button,select,input,script,style').forEach(x=>x.remove());what=(c.querySelector('b,strong')||c).textContent}what=what.replace(/\s+/g,' ').trim().slice(0,70);if(what){b.dataset.fkn=t;b.setAttribute('aria-label',(/^[×✕]$/.test(t)?'Remove':t)+': '+what)}}}
function fkSeen(M){let found=null,out=false;for(const m of M)for(const n of m.addedNodes){if(n.nodeType!==1)continue;const f=n.matches('.slfound')?n:n.querySelector('.slfound');if(f)found=f;else if(!out&&n.textContent.trim()&&m.target.closest&&m.target.closest('[id$="Out"],[id$="out"],[id$="Result"]'))out=true}
 clearTimeout(FK.names);FK.names=setTimeout(fkNames,200);if(!found&&!out)return;if(Date.now()-FK.act>60000||(Date.now()-FK.go<900&&!found))return;clearTimeout(FK.t);FK.t=setTimeout(()=>{const f=found&&found.isConnected?found:content.querySelector('.slfound');fcSay(f&&found?'Result: '+f.textContent.replace(/\s+/g,' ').trim().slice(0,400):'The result is shown.')},500)}
document.addEventListener('click',fkNote,true);document.addEventListener('change',fkNote,true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){FK.key=Date.now();const b=e.target.closest&&e.target.closest('tr,.projectrow');if(b)FK.row=[...b.parentElement.children].indexOf(b)}},true);
new MutationObserver(fkSeen).observe(content,{childList:true,subtree:true});fkNames();fkPage(current);
