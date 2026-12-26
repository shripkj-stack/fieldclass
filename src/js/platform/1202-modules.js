/* ===================== v1.88 — modules =====================
   Every page belongs to a module, and this table is the only place that knows which function draws a page. A new part of FieldClass is a
   folder in src/js/modules/<id>/ that describes itself: its pages, its place in the menu, its words for the search, its calculations. No
   existing file has to change. See docs/DEVELOPING.md, “Adding a module”.
   A module can be built in (its code runs at the start) or wait in the file as text, <script type="text/plain" data-fcmod='{…}'>, until one
   of its pages is opened for the first time.
   page: {title, fn: name of the function that draws it, icon, label, sub: page under which it stands in the menu, after: page after which its
   button comes, kw: words for the search} */
const FC_MODS=new Map(),FC_PAGES={};
function fcModule(m){if(!m||!/^[a-z][a-z0-9-]*$/.test(m.id||''))throw new Error('A module needs an id of small letters, digits and hyphens.');if(FC_MODS.has(m.id)&&!FC_MODS.get(m.id).waits)throw new Error(`The module “${m.id}” exists already.`);
 /* everything is checked first, so that a refused module leaves nothing behind */
 for(const k of Object.keys(m.pages||{})){const own=FC_PAGES[k];if(own&&own.mod!==m.id)throw new Error(`The page “${k}” belongs to the module “${own.mod}”.`)}
 for(const E of Object.values(m.engines||{}))for(const id of Object.keys(E))if(FC_ENGINES[id]&&FC_ENGINES[id]!==E[id])throw new Error(`The method “${id}” exists already.`);
 const was=FC_MODS.get(m.id),M=was?Object.assign(was,m,{waits:false}):{waits:false,...m};FC_MODS.set(m.id,M);
 for(const [k,p] of Object.entries(m.pages||{})){const own=FC_PAGES[k];FC_PAGES[k]={...(own||{}),...p,mod:m.id};if(!pages[k])pages[k]=p.title||m.title||k;if(!own){if(p.kw)WS_TOOLS.push([k,p.label||p.title||k,p.kw]);if(p.icon)fcModNav(k,p)}}
 /* engines: {NAME_OF_THE_CONSTANT}, a constant of an engine file of the module; the background workers get the same */
 for(const [name,E] of Object.entries(m.engines||{})){Object.assign(FC_ENGINES,E);FC_ENGINE_PACKS.add(name);fcWorkerRenew()}
 return M}
/* the button in the menu; does nothing when it is there */
function fcModNav(k,p){const side=document.querySelector('.sidebar');if(!side||side.querySelector(`button[data-page="${k}"]`))return;const at=side.querySelector(`button[data-page="${p.sub||p.after||'documents'}"]`);if(!at)return;const b=document.createElement('button');b.type='button';b.className='ghost';b.dataset.page=k;b.title=p.label||p.title;b.innerHTML=`<span class="ico" aria-hidden="true">${esc(p.icon)}</span><span class="navtext">${esc(p.label||p.title)}</span>`;
 if(p.sub){if(!SB_SUB[p.sub])SB_SUB[p.sub]=[];SB_SUB[p.sub].push([k,p.icon,p.label||p.title]);let box=side.querySelector(`.navsub[data-parent="${p.sub}"]`);if(!box){box=document.createElement('div');box.className='navsub';box.dataset.parent=p.sub;box.hidden=true;at.after(box)}box.appendChild(b)}
 else{const box=at.nextElementSibling;(box&&box.classList.contains('navsub')?box:at).after(b)}}
/* the modules that wait in the file */
function fcModScan(){document.querySelectorAll('script[data-fcmod]').forEach(s=>{if(s._fcmod)return;let m;try{m=JSON.parse(s.dataset.fcmod)}catch(e){console.warn('module',e);return}s._fcmod=m.id;try{fcModule({...m,node:s});FC_MODS.get(m.id).waits=true}catch(e){console.warn('module',e)}})}
/* run the code of a waiting module, once */
function fcModLoad(id){const M=FC_MODS.get(id);if(!M)throw new Error(`There is no module “${id}”.`);if(!M.waits)return M;const s=document.createElement('script');s.textContent=M.node.textContent;s.dataset.mod=id;const t=performance.now();document.body.appendChild(s);M.waits=false;/* after the code has run: it may call fcModule itself, to add its calculations */M.node=null;M.ms=performance.now()-t;return M}
/* draw a page; its module is loaded first when it still waits */
function fcPageDraw(k){if(!FC_PAGES[k])fcModScan();const p=FC_PAGES[k];if(!p)throw new Error(`There is no page “${k}”.`);if(FC_MODS.get(p.mod).waits)fcModLoad(p.mod);const f=window[p.fn];if(typeof f!=='function')throw new Error(`The page “${k}” could not be loaded.`);f()}
/* the parts that are built in: {page: name of its function} */
for(const [id,title,P] of [
 ['core','FieldClass',{home:'home',settings:'settings',update:'updatePage',opinion:'opinionPage',help:'helpPage'}],
 ['research','Research Hub',{research:'research',prisma:'prismaPage',review:'reviewPage',project:'projectPage'}],
 ['data','Data Laboratory',{data:'dataPage',dataquality:'dataQualityPage',sheetdesign:'sheetDesignPage'}],
 ['statistics','Statistics Lab',{stats:'stats',testguide:'testGuidePage',models:'glmPage',mixed:'mixedPage',power:'powerPage',groupchart:'groupChartPage',dataviz:'dvPage',history:'historyPage'}],
 ['meta-analysis','Meta-Analysis Studio',{meta:'metaPage'}],['biology','Biology Toolkit',{biology:'biology'}],['teaching','Teaching Studio',{teaching:'teaching'}],['documents','Document Studio',{documents:'documents'}]])
 fcModule({id,title,pages:Object.fromEntries(Object.entries(P).map(([k,fn])=>[k,{fn}]))});
fcModScan();
document.addEventListener('DOMContentLoaded',fcModScan);
