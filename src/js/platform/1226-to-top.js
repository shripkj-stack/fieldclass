/* ===================== v2.3 — back to the top of a long page, on a phone or tablet =====================
   A button at the lower right on every page, once the user has scrolled down more than one screen. It stays away while the user types. */
const TOP_WIDTH=900;
function topShow(){let b=document.getElementById('topBtn');const a=document.activeElement,typing=!!a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&!/^(checkbox|radio|button|file)$/.test(a.type||''),on=innerWidth<=TOP_WIDTH&&scrollY>innerHeight&&!typing;
 if(!b){if(!on)return;b=document.createElement('button');b.id='topBtn';b.type='button';b.setAttribute('aria-label','To the top of the page');b.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>Top';b.onclick=topGo;document.body.append(b)}
 b.hidden=!on}
function topGo(){const calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;window.scrollTo({top:0,behavior:calm?'auto':'smooth'});const h=content.querySelector('h1,h2');if(h){if(!h.hasAttribute('tabindex'))h.tabIndex=-1;h.focus({preventScroll:true})}}
{let t=0;const plan=()=>{if(t)return;t=requestAnimationFrame(()=>{t=0;topShow()})};window.addEventListener('scroll',plan,{passive:true});window.addEventListener('resize',plan);document.addEventListener('focusin',plan);document.addEventListener('focusout',plan)}
