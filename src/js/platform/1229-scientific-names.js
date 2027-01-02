/* ===================== v2.4 — scientific names in italics: the page =====================
   Every chart that appears on a page is read once. Exports, slides and manuscripts copy the chart from the page, so they have the italics too.
   Diagrams of the Teaching Studio are left alone: there the teacher writes *italics*. */
function sciCfg(){return state.sciNames||{}}
function sciSvgEl(svg){if(svg.closest('button,.navitem')||svg.parentElement&&svg.parentElement.closest('svg'))return;const E=[...svg.querySelectorAll('text')];if(!E.length)return;
 const T=E.map(e=>({attrs:[...e.attributes].map(a=>` ${a.name}="${a.value.replace(/"/g,'')}"`).join(''),inner:e.innerHTML}));sciTexts(T,sciCfg()).forEach((h,i)=>{if(h!==T[i].inner)E[i].innerHTML=h})}
function sciScan(nodes){if(sciCfg().off||current==='teaching')return;const S=new Set();nodes.forEach(n=>{if(n.nodeType!==1)return;const o=n.closest('svg');if(o)S.add(o.ownerSVGElement||o);else n.querySelectorAll('svg').forEach(s=>S.add(s))});S.forEach(s=>{try{sciSvgEl(s)}catch(e){console.warn('Scientific names:',e)}})}
function sciInit(){const root=document.getElementById('content');if(!root||sciInit.done)return;sciInit.done=true;new MutationObserver(R=>sciScan(new Set(R.flatMap(r=>[...r.addedNodes])))).observe(root,{childList:true,subtree:true});sciScan([root])}
setTimeout(sciInit,0);
function sciSet(k,v){state.sciNames={...sciCfg(),[k]:v};save()}
function sciSettingsCard(){const c=sciCfg();return `<div class="card" id="sciCard"><h3 class="paneltitle">Scientific names in charts</h3><p class="paneldesc">FieldClass writes names such as <i>Shorea robusta</i>, <i>C. cerinorubellum</i> and <i>Quercus</i> sp. in italics in every chart, also when you export it.</p>
 <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" ${c.off?'':'checked'} data-onchange="sciSet('off',!this.checked)"> Scientific names in italics</label>
 <label class="field" style="margin-top:12px"><span>Also in italics</span><textarea rows="2" placeholder="for example a genus alone: Quercus, Anax" data-onchange="sciSet('also',this.value)">${esc(c.also||'')}</textarea></label>
 <label class="field" style="margin-top:10px"><span>Never in italics</span><textarea rows="2" placeholder="words that were taken for a name" data-onchange="sciSet('never',this.value)">${esc(c.never||'')}</textarea></label><p class="muted" style="font-size:12px;margin:8px 0 0">Separate names with commas or new lines.</p></div>`}
