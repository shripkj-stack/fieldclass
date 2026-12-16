/* ===================== v1.39: dialogs keep the keyboard focus ===================== */
/* While a dialog is open everything behind it is made inert (not focusable, not clickable, hidden from screen readers);
   Tab / Shift+Tab cycle inside the dialog; when a dialog closes, focus returns to the control that opened it. */
const FC_FOCUSABLE='a[href],area[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),iframe,[tabindex]:not([tabindex="-1"]),[contenteditable="true"]';
let fcModalTop=null;const fcFocusHist=[];
function fcModals(){return [...document.body.children].filter(e=>e.classList&&e.classList.contains('tmodal-back'))}
function fcTopModal(){const m=fcModals();if(!m.length)return null;return m.find(e=>e.id==='appMsg')||m[m.length-1]}
function fcFocusables(root){return [...root.querySelectorAll(FC_FOCUSABLE)].filter(e=>!e.closest('[inert]')&&(e.offsetWidth||e.offsetHeight||e.getClientRects().length)&&getComputedStyle(e).visibility!=='hidden')}
function fcFocusIn(top){if(!top||!top.isConnected||top.contains(document.activeElement))return;const pref=top.querySelector('[autofocus],form input:not([type=hidden]):not([disabled]),form select,form textarea');const f=fcFocusables(top);(pref&&fcFocusables(top).includes(pref)?pref:f[0])?.focus?.()}
function fcModalSync(){const top=fcTopModal(),prev=fcModalTop;
 if(top&&!top._fcSeen){top._fcSeen=1;for(let i=fcFocusHist.length-1;i>=0;i--){const e=fcFocusHist[i];if(e.isConnected&&!top.contains(e)&&e!==document.body){top._fcOpener=e;break}}}
 [...document.body.children].forEach(e=>{if(e.tagName==='SCRIPT'||e.tagName==='STYLE')return;const want=!!top&&e!==top;if(want&&!e.inert){e.inert=true;e.dataset.fcInert='1'}else if(!want&&e.dataset.fcInert){e.inert=false;delete e.dataset.fcInert}});
 if(prev&&!prev.isConnected){const o=prev._fcOpener||prev._restore;setTimeout(()=>{const a=document.activeElement,lost=!a||a===document.body||!a.isConnected||(top&&!top.contains(a));if(lost&&o&&o.isConnected&&!o.closest('[inert]'))try{o.focus({preventScroll:true})}catch(e){}if(top&&!top.contains(document.activeElement))fcFocusIn(top)},0)}
 else if(top&&top!==prev)setTimeout(()=>fcFocusIn(top),0);
 fcModalTop=top}
function fcModalKey(e){if(e.key!=='Tab')return;const top=fcTopModal();if(!top)return;const f=fcFocusables(top);if(!f.length){e.preventDefault();return}const first=f[0],last=f[f.length-1],a=document.activeElement;
 if(!top.contains(a)){e.preventDefault();(e.shiftKey?last:first).focus();return}if(e.shiftKey&&a===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&a===last){e.preventDefault();first.focus()}}
(function fcModalInit(){try{document.addEventListener('focusin',e=>{const t=e.target;if(t&&t!==document.body){if(fcFocusHist[fcFocusHist.length-1]!==t)fcFocusHist.push(t);if(fcFocusHist.length>12)fcFocusHist.shift()}},true);
 new MutationObserver(()=>{const t=fcTopModal();if(t!==fcModalTop||(!t&&document.querySelector('[data-fc-inert]')))fcModalSync()}).observe(document.body,{childList:true});document.addEventListener('keydown',fcModalKey,true)}catch(e){console.warn('dialog focus',e)}})();

