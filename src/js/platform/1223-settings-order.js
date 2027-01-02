/* ===================== v2.2.1 — the order of Settings & Backup =====================
   The cards of the page come from many files. When all of them are drawn, they are put into six named sections, each in two columns, with links
   to the sections at the top. A card that is not named here goes to “Practice and updates”, so that none can be lost.
   [id, title, what it is for, [cards on the left, cards on the right]]; a card is named by its id or class, or by its title */
const SET_PARTS=[['backup','Back up and restore','Keep a copy of all your work, and bring it back.',[['Manual backup and restore','#fcProtCard'],['Automatic backups to a folder']]],
 ['folders','Folders and files','Where FieldClass keeps your files on this computer.',[['#fcdCard'],['#fsCard']]],
 ['undo','Get something back','Items that you deleted, and your work as it was before a restore or a reset.',[['#trashCard'],['#safetyCard']]],
 ['you','Profile and appearance','Your name on your documents, the pages that you see first, and light or dark.',[['.pfcard','👤 How you use FieldClass'],['Appearance','#sciCard']]],
 ['more','Practice and updates','Invented data to try FieldClass with, new versions, and a description of the backup file.',[['.fcsamplecard','For other programs'],['🔄 Update & install']]],
 ['storage','Storage and removal','How much this browser holds. The buttons that empty FieldClass are here.',[['Storage'],['Workspace contents']]]];
function setJump(id){const s=document.getElementById('set-'+id);if(!s)return;const calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;s.scrollIntoView({block:'start',behavior:calm?'auto':'smooth'});s.querySelector('h3').focus({preventScroll:true})}
function setArrange(){const top=content.querySelector(':scope > .welcome');if(!top||content.querySelector('.setnav'))return;const cards=[...content.querySelectorAll('.card')],used=new Set(),
  find=k=>cards.find(c=>!used.has(c)&&(/^[#.]/.test(k)?c.matches(k):((c.querySelector('h3')||{}).textContent||'').trim()===k)),
  secs=SET_PARTS.map(([id,t,d,cols])=>{const s=document.createElement('section');s.className='setsec';s.id='set-'+id;s.setAttribute('aria-labelledby','seth-'+id);s.innerHTML=`<div class="sethead"><h3 id="seth-${id}" tabindex="-1">${esc(t)}</h3>${d?`<p class="muted">${esc(d)}</p>`:''}</div><div class="setcols"><div></div><div></div></div>`;
   cols.forEach((L,i)=>L.forEach(k=>{const c=find(k);if(c){used.add(c);s.querySelectorAll('.setcols>div')[i].append(c)}}));return s});
 const rest=secs[4].querySelector('.setcols>div');cards.forEach(c=>{if(!used.has(c)&&!c.parentElement.closest('.card'))rest.append(c)});
 content.querySelectorAll(':scope > .grid').forEach(g=>{if(!g.children.length)g.remove()});
 const n=document.createElement('nav');n.className='setnav';n.setAttribute('aria-label','Sections of this page');n.innerHTML=SET_PARTS.map(([id,t])=>`<button type="button" class="secondary small" data-onclick="setJump('${id}')">${esc(t)}</button>`).join('');
 top.after(n);content.append(...secs);setMark();fpFill()}
/* the link of the section that is being read is marked, and kept in sight on a narrow screen */
function setMark(){const n=content.querySelector(':scope > .setnav');if(!n)return;const line=n.getBoundingClientRect().bottom+40,S=[...content.querySelectorAll(':scope > .setsec')];let i=0;S.forEach((s,k)=>{if(s.getBoundingClientRect().top<=line)i=k});
 [...n.children].forEach((b,k)=>{const on=k===i;if(b.classList.contains('active')===on)return;b.classList.toggle('active',on);if(on){b.setAttribute('aria-current','true');n.scrollLeft=b.offsetLeft-n.offsetLeft-12}else b.removeAttribute('aria-current')})}
let SET_TICK=0;window.addEventListener('scroll',()=>{if(current!=='settings'||SET_TICK)return;SET_TICK=requestAnimationFrame(()=>{SET_TICK=0;setMark()})},{passive:true});
