/* ===================== v1.91 — a test of the Statistics Lab takes its data from a dataset =====================
   Choose the columns by name; the boxes are filled, and the Analysis history knows the dataset and its version.
   The pure part (slDsMake) is in engine/1207-dataset-to-test.js. */
const SLD={};/* the choices of this session: {test: {ds, o, f}} */
function slDsBox(key){if(!SL_DS[key]||!(state.datasets||[]).length)return '';const c=SLD[key]||{};
 return `<details class="bioload" data-slds="${key}"><summary>📊 Load from a Data Laboratory dataset</summary><label class="field">Dataset<select id="slds_${key}" data-fcx="slDsPick" data-id="${key}">${state.datasets.map(d=>`<option value="${esc(String(d.id))}" ${String(d.id)===c.ds?'selected':''}>${esc(d.name)} (${fcPl(d.rows.length,'row')})</option>`).join('')}</select></label><div id="sldr_${key}"></div></details>`}
document.addEventListener('toggle',e=>{const k=e.target&&e.target.dataset&&e.target.dataset.slds;if(k&&e.target.open&&!document.getElementById('sldr_'+k).children.length)slDsDraw(k)},true);
function slDsGuess(D){const J=D.columns.map((c,j)=>{let n=0,x=0;const L=new Set();for(const r of D.rows.slice(0,400)){const t=String(r[j]??'').trim();if(!t)continue;n++;if(Number.isFinite(slDsNum(t)))x++;L.add(t)}return {c,num:n>0&&x>=.8*n,lev:L.size,n}}),num=J.filter(x=>x.num&&!/^(id|no|sl|serial|year|row)\b/i.test(x.c)),cat=J.filter(x=>x.lev>1&&x.lev<=Math.max(2,Math.min(30,x.n/2))&&!num.includes(x));
 return {num:(num.length?num:J.filter(x=>x.num)).map(x=>x.c),cat:(cat.length?cat:J.filter(x=>!x.num)).map(x=>x.c)}}
/* the choices for one test; o and f: what is chosen already */
function slDsDraw(key,o,f){const box=document.getElementById('sldr_'+key),D=tById(state.datasets,(document.getElementById('slds_'+key)||{}).value);if(!box||!D)return;const old=SLD[key]&&SLD[key].ds===String(D.id)?SLD[key]:null;o={...(o||(old&&old.o)||{})};f=f||(old&&old.f)||{};
 const G=slDsGuess(D),used=[],take=(L)=>{const c=L.find(x=>!used.includes(x))||L[0]||'';used.push(c);return c},has=c=>D.columns.includes(c),opt=(L,v,none)=>(none!==undefined?`<option value="">${none}</option>`:'')+L.map(x=>`<option value="${esc(x)}" ${x===v?'selected':''}>${esc(x)}</option>`).join('');
 if(key==='two'&&!o.how)o.how='long';const wide=key==='two'&&o.how==='wide',H=[];
 for(let [k,l,t] of SL_DS[key].roles){if(wide&&(k==='a'||k==='b'))continue;if(wide&&k==='v')l='Group 1';if(wide&&k==='g'){l='Group 2';t='num'}const at=`data-sld="${k}" id="sld_${key}_${k}"`;
  if(t==='how'){H.push(`<label class="field">${l}<select ${at} data-fcx="slDsHow" data-id="${key}"><option value="long">Values and groups in two columns</option><option value="wide" ${wide?'selected':''}>One column for each group</option></select></label>`);continue}
  if(t==='text'){H.push(`<label class="field">${l}<input ${at} maxlength="200" autocomplete="off" value="${esc(o[k]||'')}"></label>`);continue}
  if(t==='many'){const on=o[k]||G.num;H.push(`<fieldset class="field"><legend>${l}</legend><div class="slchecks">${D.columns.map(c=>`<label class="check"><input type="checkbox" data-sldm="${esc(c)}" ${on.includes(c)?'checked':''}> ${esc(c)}</label>`).join('')}</div></fieldset>`);continue}
  if(t==='level'){const j=D.columns.indexOf(o.g),L=j<0?[]:slDsLevels(D,j).slice(0,300);if(!L.includes(o[k]))o[k]=L[k==='a'?0:1]||'';H.push(`<label class="field">${l}<select ${at}>${opt(L,o[k])}</select></label>`);continue}
  if(!has(o[k]))o[k]=t==='num'?take(G.num):t==='cat'?take(G.cat):'';else used.push(o[k]);
  H.push(`<label class="field">${l}<select ${at}${(key==='two'&&!wide||key==='prop')&&k==='g'?` data-fcx="slDsHow" data-id="${key}"`:''}>${opt(D.columns,o[k],t==='opt'?'Number the rows':t==='optgrp'?'No groups':t==='optnum'?'Count each row as 1':undefined)}</select></label>`)}
 const L=f.col&&has(f.col)?slDsLevels(D,D.columns.indexOf(f.col)).slice(0,300):[];
 H.push(`<label class="field">Only the rows where (optional)<select id="sldf_${key}" data-fcx="slDsHow" data-id="${key}">${opt(D.columns,f.col,'Use all rows')}</select></label>`);if(L.length)H.push(`<label class="field">is<select id="sldv_${key}">${opt(L,L.includes(f.val)?f.val:L[0])}</select></label>`);
 box.innerHTML=`<div class="slfields">${H.join('')}</div><div class="toolbar rcbar"><button type="button" class="secondary small" data-fcx="slDsLoad" data-id="${key}">Load into the boxes</button></div><p class="muted slnote" id="sldn_${key}" role="status"></p>`}
function slDsRead(key){const o={},g=id=>document.getElementById(id);for(const [k,,t] of SL_DS[key].roles){if(t==='many'){o[k]=[...g('sldr_'+key).querySelectorAll('[data-sldm]')].filter(e=>e.checked).map(e=>e.dataset.sldm);continue}const e=g(`sld_${key}_${k}`);if(e)o[k]=e.value}
 const c=g('sldf_'+key),v=g('sldv_'+key);return {ds:g('slds_'+key).value,o,f:c&&c.value?{col:c.value,val:v?v.value:''}:null}}
FCX.slDsPick=k=>{delete SLD[k];slDsDraw(k,{},{})};
FCX.slDsHow=(k,el)=>{const r=slDsRead(k);SLD[k]=null;if(el.dataset.sld==='how'){delete r.o.v;delete r.o.g}if(el.dataset.sld==='g'){delete r.o.a;delete r.o.b}const f=r.f;if(el.id==='sldf_'+k&&f)f.val='';slDsDraw(k,r.o,f||{});const e=document.getElementById(el.id);if(e)e.focus()};
FCX.slDsLoad=k=>{const r=slDsRead(k);if(slDsPut(k,r.ds,r.o,r.f))fcStep('fcSay','The data are loaded.')};
/* fill the boxes of a test; used by the button and by a recipe */
function slDsPut(key,ds,o,f){const D=tById(state.datasets,ds);if(!D){appAlert('Choose a dataset.');return false}const R=slDsMake(key,D,o,f);if(R.error){appAlert(R.error,'The data were not loaded');return false}SLD[key]={ds:String(D.id),o,f:f||{}};
 const g=id=>document.getElementById(id);for(const k in R.fields){const e=g(k);if(e)e.value=R.fields[k]}let boxes=Object.keys(R.fields).filter(k=>!k.startsWith('sl_'));
 if(key==='mcnemar'){['mcnA','mcnB','mcnC','mcnD'].forEach(k=>{g(k).value=''});mcnFromPairs();boxes=['mcnA','mcnB','mcnC','mcnD'];if(!boxes.some(k=>+g(k).value>0)){appAlert('The two columns need answers such as yes and no, 1 and 0, or present and absent.','The data were not loaded');return false}}
 FC_DS_LOADS.push({ds:String(D.id),page:current,fields:Object.fromEntries(boxes.map(k=>[k,g(k).value])),at:Date.now(),pick:{fn:'sl',key,o,...(f&&f.col?{f}:{})}});if(FC_DS_LOADS.length>40)FC_DS_LOADS.shift();
 const n=g('sldn_'+key),t=`Loaded from “${D.name}”: ${fcPl(R.used,key==='two'||key==='anova'||key==='desc'?'value':'row')}${R.left?`; ${R.left} left out because a value is missing or is not a number`:''}. ${R.note}`.trim();if(n)n.textContent=t;return true}
