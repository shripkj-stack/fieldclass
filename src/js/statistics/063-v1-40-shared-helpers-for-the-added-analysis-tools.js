
/* "Load from a Data Laboratory dataset" for a textarea identified by data-bio key or element id */
function xaDsLoader(target,label='Load into the box'){if(!state.datasets.length)return '';return `<details class="bioload"><summary>📊 Load from a Data Laboratory dataset</summary><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;margin-top:8px"><label class="field" style="flex:1;min-width:200px;margin:0">Dataset<select id="xads_${target}" aria-label="Dataset to load">${state.datasets.map(d=>`<option value="${d.id}">${esc(d.name)} (${d.rows.length} rows)</option>`).join('')}</select></label><button class="secondary small" data-onclick="xaDsLoad('${target}')">${label}</button></div><p class="muted" style="font-size:12px;margin:6px 0 0">The whole table is copied in with its column names; then choose the columns below.</p></details>`}
function xaTarget(t){return document.querySelector(`[data-bio="${t}"]`)||document.getElementById(t)}
function xaDsLoad(target){const sel=document.getElementById('xads_'+target),d=state.datasets.find(x=>String(x.id)===sel.value),el=xaTarget(target);if(!d||!el)return;el.value=xaDsText(d);if(el.dataset.bio)bioInputs[el.dataset.bio]=el.value;el.dispatchEvent(new Event('input',{bubbles:true}));appNotice(`Loaded “${d.name}” (${d.rows.length} rows).`)}

function xaSelVal(id){const e=document.getElementById(id);return e?Number(e.value):-1}

function xaErr(id,msg){const o=document.getElementById(id);if(o)o.innerHTML=`<div class="notice" style="background:var(--danger-soft);border-color:var(--danger-line);color:var(--danger-text)">${esc(msg)}</div>`}

function xaSvgDl(id,name){const s=document.querySelector('#'+id+' svg');if(!s)return;download('<?xml version="1.0" encoding="UTF-8"?>\n'+s.outerHTML,(name||'figure')+'.svg','image/svg+xml')}

/* “Use example data” also tells the tool that the table changed (so its column choices are refreshed) */
function bioUseExampleBase(key){const t=document.getElementById('bta_'+key);if(!t)return;t.value=t.dataset.fcorig||t.placeholder;bioInputs[key]=t.value;t.dispatchEvent(new Event('input',{bubbles:true}));t.focus()}
