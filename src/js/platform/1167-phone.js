/* v1.74 — phones. The menu is a panel opened from a button in the top bar (up to 720 px wide). Where the result stands below the
   form (up to 1020 px), pressing a Run button brings the result into view. */
const PH={run:0,narrow:()=>matchMedia('(max-width:720px)').matches};
function phNav(open){const r=document.documentElement,side=document.querySelector('.sidebar'),b=document.getElementById('navBtn'),was=r.classList.contains('nav-open');if(open===was)return;
 r.classList.toggle('nav-open',open);b.setAttribute('aria-expanded',String(open));document.querySelector('.main').inert=open;if(open){sbSync();(side.querySelector('button.active')||side.querySelector('button')).focus({preventScroll:true})}else if(PH.narrow())b.focus({preventScroll:true})}
FCX.phNav=()=>phNav(true);FCX.phNavClose=()=>phNav(false);
(function(){try{const top=document.querySelector('.topright'),side=document.querySelector('.sidebar');
 top.insertAdjacentHTML('afterbegin','<button type="button" class="secondary" id="navBtn" data-fcx="phNav" aria-label="Menu" aria-expanded="false" aria-controls="fcNav"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>');side.id=side.id||'fcNav';document.getElementById('navBtn').setAttribute('aria-controls',side.id);
 side.insertAdjacentHTML('afterend','<div class="navback" data-fcx="phNavClose"></div>');
 side.addEventListener('click',e=>{if(!e.defaultPrevented&&e.target.closest('button[data-page]'))phNav(false)});
 document.addEventListener('keydown',e=>{if(!document.documentElement.classList.contains('nav-open'))return;if(e.key==='Escape'){e.preventDefault();phNav(false)}else if(e.key==='Tab'){const f=[...side.querySelectorAll('button')].filter(x=>x.offsetParent),i=f.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===f.length-1){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}}});
 matchMedia('(max-width:720px)').addEventListener('change',e=>{if(!e.matches)phNav(false)});
 document.addEventListener('click',e=>{const b=e.target.closest('button');PH.run=b&&e.isTrusted&&b.closest('#content')&&!b.matches('.linklike,.fcex')&&b.closest('.tlunit,[data-sl]')?Date.now():0},true);
 new MutationObserver(M=>{if(!PH.run||Date.now()-PH.run>12e4||!matchMedia('(max-width:1020px)').matches)return;for(const m of M)for(const n of m.addedNodes){if(n.nodeType!==1)continue;const f=n.matches('.slfound')?n:n.querySelector('.slfound');if(!f||!f.offsetParent)continue;PH.run=0;
  requestAnimationFrame(()=>{const t=f.getBoundingClientRect().top;if(t>innerHeight*.35||t<64){f.style.scrollMarginTop='76px';f.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}});return}}).observe(content,{childList:true,subtree:true})}catch(e){console.warn('phone',e)}})();
