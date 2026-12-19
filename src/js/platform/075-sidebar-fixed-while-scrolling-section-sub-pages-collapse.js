
function sbCollapsed(){try{return localStorage.getItem(SB_KEY)==='collapsed'}catch(e){return false}}
function sbApply(){const c=sbCollapsed();document.documentElement.classList.toggle('sb-collapsed',c);const b=document.getElementById('sbToggle');if(b){const t=c?'Expand the menu':'Collapse the menu to icons';b.title=t;b.setAttribute('aria-label',t);b.setAttribute('aria-expanded',String(!c));b.textContent=c?'»':'«'}}
function sbToggle(){try{localStorage.setItem(SB_KEY,sbCollapsed()?'open':'collapsed')}catch(e){}sbApply()}
function sbInit(){const side=document.querySelector('.sidebar');if(!side||side.dataset.sb)return;side.dataset.sb='1';side.setAttribute('aria-label','Main menu');
 Object.entries(SB_SUB).forEach(([parent,items])=>{const pb=side.querySelector(`button[data-page="${parent}"]`);if(!pb)return;const box=document.createElement('div');box.className='navsub';box.dataset.parent=parent;box.hidden=true;
  box.innerHTML=items.filter(([p])=>typeof pages==='object'&&pages[p]).map(([p,ic,l])=>`<button class="ghost" data-page="${p}"><span class="ico" aria-hidden="true">${ic}</span><span class="navtext">${l}</span></button>`).join('');pb.after(box)});
 side.querySelectorAll('button[data-page]').forEach(b=>{const t=b.querySelector('.navtext');if(t)b.title=t.textContent});
 const brand=side.querySelector('.brand');if(brand&&!document.getElementById('sbToggle')){const t=document.createElement('button');t.id='sbToggle';t.type='button';t.className='sbtoggle';t.onclick=sbToggle;brand.appendChild(t)}
 sbApply();sbSync()}
function sbSync(){const side=document.querySelector('.sidebar');if(!side)return;const p=typeof current==='string'?current:'home';
 const parent=Object.keys(SB_SUB).find(k=>SB_SUB[k].some(([s])=>s===p))||p;
 side.querySelectorAll('.navsub').forEach(box=>{box.hidden=box.dataset.parent!==parent});
 side.querySelectorAll('button[data-page]').forEach(b=>{const inSub=!!b.closest('.navsub'),on=inSub?b.dataset.page===p:b.dataset.page===parent;b.classList.toggle('active',on);if(on&&(inSub||parent===p))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 const a=side.querySelector('.navsub:not([hidden]) button.active')||side.querySelector('.nav > button.active');if(a){const sr=side.getBoundingClientRect(),r=a.getBoundingClientRect();if(r.top<sr.top+8)side.scrollTop-=sr.top+8-r.top;else if(r.bottom>sr.bottom-8)side.scrollTop+=r.bottom-(sr.bottom-8)}}
function go(p){fcStep('fcTraceReset');goBase(p);sbSync();fcStep('abRenderBarV143');fcStep('pfRenderAvatar');fcStep('fcBkStatus')}
(function(){try{sbInit()}catch(e){console.warn('sidebar',e)}})();

async function exMetaLoad(){
 if(state.metaStudies.length&&!(await appConfirm('Replace the '+state.metaStudies.length+' effect(s) in the current dataset with 8 example studies?',{title:'Load example studies'})))return;
 state.metaStudies=EX_META.map((r,i)=>{const raw={m1:r[1],sd1:r[2],n1:r[3],m0:r[4],sd0:r[5],n0:r[6]},res=fcRun(fcEffectMethod('SMD'),{op:'metaEffect',m:'SMD',r:raw}).raw;
  return {id:Date.now()+i,study:r[0],measure:'SMD',yi:res.yi,vi:res.vi,se:Math.sqrt(res.vi),direction:'Positive = more larvae at vegetated sites',notes:'(invented example)',moderator:r[7],raw:res.raw||raw}});
 const ms=document.getElementById('metaMeasure');if(ms){ms.value='SMD';try{metaMeasureUI()}catch(e){}}
 save();renderMetaTable();
 const o=document.getElementById('metaCalcResult');if(o)o.innerHTML='<div class="notice">Loaded 8 example studies (invented for practice): effect of aquatic vegetation on damselfly larval density, as Hedges’ g, with habitat as a moderator. Now choose a model below and click <b>Run meta-analysis</b>.</div>'}
/* v1.41: "Use example data" also fills the card's empty number boxes (e.g. the number of quadrats for IVI) */
function bioUseExample(key){bioUseExampleBase(key);const t=document.getElementById('bta_'+key),card=t&&(t.closest('.card')||t.parentElement);if(card)exFromPlaceholders(card,true)}
function exFire(el){el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}
/* fill empty inputs in a card from their "e.g. 120" placeholders */
function exFromPlaceholders(card,onlyEmpty){let n=0;card.querySelectorAll('input').forEach(i=>{if(onlyEmpty&&(i.value!==''||i.type!=='number'))return;const m=/^e\.g\.?,?\s*(-?[\d.]+(?:\s*,\s*-?[\d.]+)*)\s*$/.exec(i.placeholder||'');if(m&&i.offsetParent){i.value=m[1];if(i.dataset.bio&&typeof bioInputs!=='undefined')bioInputs[i.dataset.bio]=i.value;exFire(i);n++}});return n}
function exStats(key){const e=EX_STATS[key];if(!e)return;let first;Object.entries(e.v).forEach(([id,v])=>{const t=document.getElementById(id);if(t){t.value=v;exFire(t);first=first||t}});
 const b=document.querySelector('[data-exkey="'+key+'"]');if(b){let n=b.nextElementSibling&&b.nextElementSibling.classList.contains('exnote')?b.nextElementSibling:null;if(!n){n=document.createElement('div');n.className='exnote';b.insertAdjacentElement('afterend',n)}n.textContent='Example: '+e.t+'.'}first&&first.focus()}
function exBtn(label,title){const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=label;b.title=title||'';b.dataset.ex='1';return b}
function exInject(){const c=document.getElementById('content');if(!c)return;
 /* Statistics Lab main page */
 Object.keys(EX_STATS).forEach(key=>{const t=document.getElementById(key);if(!t||c.querySelector('[data-exkey="'+key+'"]'))return;
  let k=t.parentElement;while(k&&k!==c&&!k.querySelector('button'))k=k.parentElement;if(!k||k===c)return;
  const b=exBtn(key==='mcnPairs'?'Fill sample pairs':'Use example data',EX_STATS[key].t);b.dataset.exkey=key;b.onclick=()=>exStats(key);const pb=k.querySelector('button');if(pb.style.marginTop)b.style.marginTop=pb.style.marginTop;b.style.marginLeft='6px';pb.parentElement.insertBefore(b,pb.nextSibling)});
 /* Meta-Analysis Studio */
 const mt=document.getElementById('metaTable');if(mt&&!c.querySelector('[data-exkey="meta"]')){const head=[...c.querySelectorAll('.sectionhead')].find(h=>/Effect-size dataset/.test(h.textContent));const bar=head&&head.querySelector('.toolbar');if(bar){const b=exBtn('Load example studies','8 example studies (invented for practice) on aquatic vegetation and damselfly larval density');b.dataset.exkey='meta';b.onclick=exMetaLoad;bar.insertBefore(b,bar.firstChild)}}
 /* Power & sample size, and Biology Toolkit calculators with "e.g." placeholders */
 const targets=[];
 const pc=document.getElementById('pw_power');if(pc){const btn=[...c.querySelectorAll('button')].find(b=>b.textContent.trim()==='Calculate'&&/pwRun/.test(b.getAttribute('onclick')||''));if(btn)targets.push([btn,'pw'])}
 [['bioRunMR'],['rmRun'],['grRun'],['lgRun'],['hweRun']].forEach(([f])=>{const btn=[...c.querySelectorAll('button')].find(b=>(b.getAttribute('onclick')||'').startsWith(f+'('));if(btn)targets.push([btn,f])});
 targets.forEach(([btn,key])=>{if(c.querySelector('[data-exkey="'+key+'"]'))return;const card=btn.closest('.card')||btn.parentElement.parentElement;
  const b=exBtn(key==='pw'?'Use example values':'Use example data','Fill the boxes with the example values shown in grey');b.dataset.exkey=key;
  b.onclick=()=>{exFromPlaceholders(card)};btn.parentElement.insertBefore(b,btn.nextSibling)});
 /* Compare communities */
 const ca=document.getElementById('bta_cmpA');if(ca&&!c.querySelector('[data-exkey="cmp"]')){const btn=[...c.querySelectorAll('button')].find(b=>(b.getAttribute('onclick')||'').startsWith('bioRunCompare('));if(btn){const b=exBtn('Use example data','Two example damselfly communities');b.dataset.exkey='cmp';b.onclick=()=>{bioUseExample('cmpA');bioUseExample('cmpB')};btn.parentElement.insertBefore(b,btn.nextSibling)}}
}
function exwbInjectHeads(){const c=document.getElementById('content');if(!c||typeof exwbDownload!=='function'||c.querySelector('[data-exkey="wb"]'))return;
 if(!['stats','biology','meta','help'].includes(typeof current!=='undefined'?current:''))return;const w=c.querySelector('.welcome');if(!w)return;
 let bar=[...w.children].find(x=>x.classList.contains('toolbar'));if(!bar){bar=document.createElement('div');bar.className='toolbar';bar.style.margin='0';w.appendChild(bar)}
 const b=exBtn('⤓ Example data (Excel)','Download an Excel workbook with the example data for every statistics tool, one sheet per tool, and the results you should get');b.dataset.exkey='wb';b.onclick=exwbDownload;bar.appendChild(b)}

(function(){try{const c=document.getElementById('content');if(c)new MutationObserver(()=>{clearTimeout(exTimer);exTimer=setTimeout(()=>{try{exInject();exwbInjectHeads()}catch(e){console.warn('examples',e)}},60)}).observe(c,{childList:true,subtree:true});exInject()}catch(e){console.warn('examples',e)}})();

function exwbSheetsBase(){const S=k=>EX_STATS[k].v,BT=(t)=>EXWB_BIO+' → '+t,ST=t=>EXWB_STATS+' → '+t;
 const chi=S('chiTable').chiTable.split(';').map(r=>r.split(',').map(Number));
 const mcn=S('mcnPairs').mcnPairs.split('\n').map(l=>l.split(',').map(x=>x.trim()));
 const fr=exwbRows(S('frTable').frTable);
 const mm=MM_EXAMPLE.split(';').map(r=>{const [f,p,s,t,m,y]=r.split('|');return [f,'Pond '+p,{E:'Emergent stem',F:'Floating leaf',S:'Submerged plant'}[s],Number(t),Number(m),Number(y)]});
 const metaRows=EX_META.map(r=>{const raw={m1:r[1],sd1:r[2],n1:r[3],m0:r[4],sd0:r[5],n0:r[6]},e=fcRun(fcEffectMethod('SMD'),{op:'metaEffect',m:'SMD',r:raw}).raw;return {r,e}});
 const cA=exwbRows(EXD.cmpA),cB=exwbRows(EXD.cmpB);
 const P=EXN.pw;
 return [
 {n:'Descriptive',t:ST('Descriptive statistics'),q:EX_STATS.statvals.t,h:'Copy the values (without the heading) into the Values box.',d:exwbCols(['Body_length_mm'],exwbList(S('statvals').statvals))},
 {n:'t-test & Mann-Whitney',t:ST('Independent samples t-test'),q:EX_STATS.tt1.t,h:'Copy column A (values only) into Group 1 and column B into Group 2.',d:exwbCols(['Floating_leaves_eggs','Emergent_stems_eggs'],exwbList(S('tt1').tt1),exwbList(S('tt1').tt2))},
 {n:'Paired tests',t:ST('Paired comparison'),q:EX_STATS.pr1.t,h:'Copy column B (values only) into Condition 1 and column C into Condition 2. Each row is the same pond.',d:exwbCols(['Pond','Pre_monsoon','Post_monsoon'],exwbList(S('pr1').pr1).map((_,i)=>'Pond '+(i+1)),exwbList(S('pr1').pr1),exwbList(S('pr1').pr2))},
 {n:'Correlation & regression',t:ST('Correlation (Pearson / Spearman)'),q:EX_STATS.corrx.t,h:'Copy column B (values only) into X values and column C into Y values.',d:exwbCols(['Pond','Water_temp_C','Larvae_per_m2'],exwbList(S('corrx').corrx).map((_,i)=>'Pond '+(i+1)),exwbList(S('corrx').corrx),exwbList(S('corrx').corry))},
 {n:'ANOVA & Kruskal-Wallis',t:ST('One-way ANOVA, Tukey HSD & Kruskal–Wallis'),q:EX_STATS.anovaGroups.t,h:'Select the whole table, headings included, and paste it into the Group values box (one column per group).',d:exwbGroups(S('anovaGroups').anovaGroups)},
 {n:'Chi-square',t:ST('Chi-square test of independence'),q:EX_STATS.chiTable.t,h:'Select the whole table, labels included, and paste it into the Observed contingency table box.',d:[['Species','Floating leaves','Emergent stems','Submerged plants'],['Ceriagrion coromandelianum',...chi[0]],['Ischnura aurora',...chi[1]]]},
 {n:'McNemar',t:ST('Paired yes/no: McNemar’s test'),q:EX_STATS.mcnPairs.t,h:'Open “…or paste two paired yes/no columns”, paste columns A and B (headings included), then click Count into the table. The 2 × 2 counts used by the card’s own Example button are below the data, in columns E–F.',d:(()=>{const rows=[[...mcn[0],'Site','','',''],...mcn.slice(1).map((r,i)=>[r[0],r[1],'Site '+(i+1),'','',''])];const cnt=[['2 × 2 counts (Example button)',''],['a: yes → yes',30],['b: yes → no',14],['c: no → yes',5],['d: no → no',51]];cnt.forEach((c,i)=>{rows[i][4]=c[0];rows[i][5]=c[1]});return rows})()},
 {n:'Goodness of fit',t:ST('Goodness of fit (observed vs expected)'),q:EX_STATS.gofText.t,h:'Select the three columns (values only, no headings) and paste them into the Categories box.',d:[['Substrate','Observed','Expected_availability_pct'],...exwbRows(S('gofText').gofText)]},
 {n:'Friedman',t:ST('Repeated measures: Friedman test'),q:EX_STATS.frTable.t,h:'Select the whole table, headings included, and paste it into the Data box.',d:fr},
 {n:'Group chart',t:ST('Group comparison chart'),q:'Eggs per clutch on four oviposition substrates',h:'Select the whole table, headings included, and paste it into the data box.',d:exwbGroups(GC_EXAMPLE)},
 {n:'Linear models & GLMs',t:ST('Linear models & GLMs'),q:'Damselfly larvae counted in 18 ponds: habitat, season, water temperature, sampling effort and body length',h:'Select the whole table, headings included, and paste it into the Data box, then click Read columns.',d:exwbRows(GLM_EX)},
 {n:'Mixed models',t:ST('Mixed models'),q:'Eggs inserted by 60 females at 8 ponds, 4 observation bouts each, on three substrates (simulated; minutes watched used as an offset)',h:'Import this sheet in Data Laboratory (Import → Excel), then choose the dataset in Mixed models. Female and Pond are random effects.',d:[['Female','Pond','Substrate','Temp_C','Minutes','Eggs_inserted'],...mm]},
 {n:'Power & sample size',t:ST('Power & sample size'),q:'Example values for each design (the same as “Use example values”)',h:'Choose the design in the app and type the values from its row. Power 0.80 and α 0.05 throughout.',d:[['Design','Difference / means / proportions','SD','Correlation r'],['Two independent groups (t-test)',P.delta,P.sd,''],['Before / after (paired t-test)',P.delta,P.sd,''],['One group against a value',P.delta,P.sd,''],['Three or more groups (ANOVA)',P.means,P.wsd,''],['Two proportions',P.p1+' vs '+P.p2,'',''],['Correlation','','',P.r]]},
 {n:'Meta-analysis (raw)',t:'Meta-Analysis Studio → Effect-size calculator',q:'Eight example studies (invented for practice): larvae per m² at vegetated and open sites',h:'Choose Hedges’ g, then type one row at a time (treatment = vegetated, control = open) and click Calculate and add study. Or use the next sheet.',d:[['Study','Habitat','Vegetated_mean','Vegetated_SD','Vegetated_n','Open_mean','Open_SD','Open_n'],...EX_META.map(r=>[r[0],r[7],r[1],r[2],r[3],r[4],r[5],r[6]])]},
 {n:'Meta-analysis (import)',t:'Meta-Analysis Studio → Import CSV',q:'The same eight studies as effect sizes (Hedges’ g)',h:'Save this sheet as CSV (File → Save As → CSV) and import it in the Meta-Analysis Studio. The column names are the ones the import expects.',d:[['study','measure','yi','vi','se','moderator'],...metaRows.map(({r,e})=>[r[0],'SMD',+e.yi.toFixed(6),+e.vi.toFixed(6),+Math.sqrt(e.vi).toFixed(6),r[7]])]},
 {n:'Diversity indices',t:BT('Diversity indices'),q:'Damselflies counted at one pond',h:'Select both columns (values only, no headings) and paste them into the Species abundance box.',d:[['Species','Count'],...exwbRows(EXD.divText)]},
 {n:'Compare communities',t:BT('Compare communities'),q:'Damselflies counted at two ponds',h:'Paste columns A–B (values only, no headings) into the first site and columns D–E into the second site.',d:[['Species (site A)','Count','','Species (site B)','Count'],...Array.from({length:Math.max(cA.length,cB.length)},(_,i)=>[...(cA[i]||['','']),'',...(cB[i]||['',''])])]},
 {n:'Rarefaction (abundance)',t:BT('Rarefaction & extrapolation'),q:'Spider counts at two sites, from the iNEXT package (Sackett et al. 2011), so results can be compared with iNEXT',h:'Data type Abundance: paste the whole table, headings included.',d:exwbRows(INX_EX.abundance)},
 {n:'Rarefaction (incidence)',t:BT('Rarefaction & extrapolation'),q:'Damselfly incidence frequencies in two habitats; first row = number of sampling units',h:'Data type Incidence frequencies: paste the whole table, headings included.',d:exwbRows(INX_EX.incidence_freq)},
 {n:'Rarefaction (presence)',t:BT('Rarefaction & extrapolation'),q:'Presence/absence of six species in ten transects',h:'Data type Presence/absence table: paste the whole table, headings included.',d:exwbRows(INX_EX.incidence_raw)},
 {n:'Cluster & ordination',t:BT('Many sites: cluster & ordination'),q:'Damselfly counts at 15 sites in three habitats',h:'Paste the whole table, headings included, into the Sites × species box.',d:exwbRows(MS_EXAMPLE_COMM)},
 {n:'Cluster & ordination (sites)',t:BT('Many sites: cluster & ordination'),q:'Habitat and environment of the same 15 sites',h:'Paste the whole table, headings included, into the Site information box.',d:exwbRows(MS_EXAMPLE_INFO)},
 {n:'Richness & accumulation',t:BT('Richness & accumulation'),q:'Counts of six damselfly species in six transects',h:'Paste the whole table, headings included.',d:exwbRows(EXD.icText)},
 {n:'Mark-recapture (single)',t:BT('Mark–recapture → Lincoln–Petersen / Chapman'),q:'Damselflies marked on one visit and resighted on the next',h:'Type the three values into M, C and R.',d:exwbParams([['M — marked and released in first sample',EXN.mrM],['C — total caught in second sample',EXN.mrC],['R — marked animals in second sample',EXN.mrR]])},
 {n:'Mark-recapture (Schnabel)',t:BT('Mark–recapture → Schnabel'),q:'Fourteen sampling occasions: caught and recaptured',h:'Select both columns (values only, no headings) and paste them into the box.',d:[['Caught','Recaptured'],...exwbRows(EXD.snText)]},
 {n:'Removal sampling',t:BT('Mark–recapture → Removal (depletion) sampling'),q:'Larvae caught on three successive sweep-netting passes in a closed pond section',h:'Type the catches separated by commas: '+EXN.rmText+'.',d:exwbCols(['Pass','Catch'],EXN.rmText.split(',').map((_,i)=>i+1),exwbList(EXN.rmText))},
 {n:'Growth (two counts)',t:BT('Population dynamics → Growth rate from two counts'),q:'Population counted twice',h:'Type the three values.',d:exwbParams([['N₀',EXN.grN0],['Nₜ',EXN.grNt],['Time t',EXN.grT]])},
 {n:'Growth (time series)',t:BT('Population dynamics → Growth rate from a time series'),q:'Population counted at six censuses',h:'Select both columns (values only, no headings) and paste them into the box.',d:[['Time','Count'],...exwbRows(EXD.grSeries)]},
 {n:'Logistic projection',t:BT('Population dynamics → Logistic growth projection'),q:'Projection of a growing population',h:'Type the four values.',d:exwbParams([['N₀',EXN.lgN0],['r (per time unit)',EXN.lgR],['Carrying capacity K',EXN.lgK],['Project to time t',EXN.lgT]])},
 {n:'Length-weight',t:BT('Population dynamics → Length–weight relationship'),q:'Length (mm) and weight (g) of six individuals',h:'Select both columns (values only, no headings) and paste them into the box.',d:[['Length_mm','Weight_g'],...exwbRows(EXD.lwText)]},
 {n:'Life table',t:BT('Population dynamics → Cohort life table'),q:'Cohort of 1000 followed through seven age classes',h:'Select the three columns (values only, no headings) and paste them into the box.',d:[['Age_x','Alive_nx','Fecundity_mx'],...exwbRows(EXD.ltText)]},
 {n:'Degree-days',t:BT('Population dynamics → Growing degree-days'),q:'Daily minimum and maximum temperature (°C)',h:'Select the three columns (values only, no headings) and paste them into the box. Lower threshold '+EXN.ddTL+' °C, upper '+EXN.ddTU+' °C, target '+EXN.ddTarget+' degree-days.',d:[['Day','Tmin_C','Tmax_C'],...exwbRows(EXD.ddText)]},
 {n:'Resource selection',t:BT('Resource selection & niche → Resource selection'),q:'Oviposition events on each substrate and the substrate’s cover at the site',h:'Select the three columns (values only, no headings) and paste them into the box.',d:[['Resource','Uses','Availability'],...exwbRows(EXD.rsText)]},
 {n:'Niche breadth & overlap',t:BT('Resource selection & niche → Niche breadth and overlap'),q:'Use of five substrates by two species, with availability',h:'Select the four columns (values only, no headings) and paste them into the box.',d:[['Resource','Use_species_A','Use_species_B','Availability'],...exwbRows(EXD.noText)]},
 {n:'Dispersion pattern',t:BT('Dispersion pattern'),q:'Number of larvae in each of 20 quadrats',h:'Copy the counts (without the heading) into the box. Include the zeros.',d:exwbCols(['Count_per_quadrat'],exwbList(EXD.dispText))},
 {n:'Vegetation IVI',t:BT('Vegetation: IVI & PCQ → Importance Value Index'),q:'Trees in '+EXN.iviQ+' quadrats of '+EXN.iviArea+' m²',h:'Select the four columns (values only, no headings) and paste them into the box. Total quadrats '+EXN.iviQ+'; quadrat size '+EXN.iviArea+' m².',d:[['Species','Individuals','Quadrats_present','Basal_area'],...exwbRows(EXD.iviText)]},
 {n:'Vegetation PCQ',t:BT('Vegetation: IVI & PCQ → Point-centred quarter'),q:'Nearest tree in each quarter at three points',h:'Select the four columns (values only, no headings) and paste them into the box.',d:[['Point','Species','Distance_m','Basal_area_cm2'],...exwbRows(EXD.pcqText)]},
 {n:'Dose-response (LC50)',t:BT('Dose–response (LC50)'),q:'Larvae exposed to eight concentrations (25 per group)',h:'Paste the whole table, headings included.',d:exwbRows(DR_EX)},
 {n:'Survival & development',t:BT('Survival & development'),q:'Days to emergence of larvae on two diets (0 = did not emerge, censored)',h:'Paste the whole table, headings included.',d:exwbRows(SV_EX)},
 {n:'Activity times',t:BT('Activity times & directions'),q:'Time of first flight of males and females (24-hour clock)',h:'Paste the whole table, headings included. Times are stored as text (hh:mm).',d:exwbRows(CI_EX)},
 {n:'Mantel (communities)',t:BT('Distance decay (Mantel) → Table 1'),q:'Damselfly counts at eight sites',h:'Paste the whole table, headings included, into Table 1.',d:exwbRows(MT_EX_A)},
 {n:'Mantel (coordinates)',t:BT('Distance decay (Mantel) → Table 2'),q:'Latitude and longitude of the same eight sites',h:'Paste the whole table, headings included, into Table 2.',d:exwbRows(MT_EX_B)},
 {n:'Hardy-Weinberg',t:BT('Lab & genetics → Hardy–Weinberg test'),q:'Genotype counts at one locus',h:'Type the three counts.',d:exwbParams([['AA',EXN.hwAA],['Aa',EXN.hwAa],['aa',EXN.hwaa]])}
 ]}
async function exwbDownload(){try{const X=await ensureXLSX(),wb=X.utils.book_new(),L=exwbSheets();
  const width=d=>Array.from({length:Math.max(...d.map(r=>r.length))},(_,j)=>({wch:Math.min(48,Math.max(8,...d.map(r=>String(r[j]??'').length+2)))}));
  const readme=[['FieldClass example data','v'+APP_VERSION],[''],['The same example data as the “Use example data” buttons in FieldClass, one sheet per tool. All data are invented or simulated for practice, except the spider counts on the Rarefaction (abundance) sheet, which come from the iNEXT package.'],['How to use: open the tool in FieldClass, select the cells described in “How to use”, copy (Ctrl+C) and paste (Ctrl+V) into the box, then run. The sheet “Expected results” lists the main numbers you should get.'],[''],['Sheet','Where in FieldClass','Example','How to use'],...L.map(x=>[x.n,x.t,x.q,x.h])];
  const ws0=X.utils.aoa_to_sheet(readme);ws0['!cols']=[{wch:28},{wch:46},{wch:60},{wch:80}];X.utils.book_append_sheet(wb,ws0,'Read me');
  L.forEach(x=>{const ws=X.utils.aoa_to_sheet(x.d);ws['!cols']=width(x.d);X.utils.book_append_sheet(wb,ws,x.n.slice(0,31))});
  if(typeof EXWB_EXPECTED!=='undefined'){const e=[['Sheet','Analysis','Result','Value','Checked in R'],...EXWB_EXPECTED];const ws=X.utils.aoa_to_sheet(e);ws['!cols']=[{wch:26},{wch:34},{wch:40},{wch:16},{wch:30}];X.utils.book_append_sheet(wb,ws,'Expected results')}
  X.writeFile(wb,'FieldClass_example_data_v'+APP_VERSION+'.xlsx')}catch(e){console.error(e);fcErr('The example workbook could not be made.',e)}}

document.addEventListener('paste',e=>{const t=e.target;if(!t||t.tagName!=='TEXTAREA'||!(['anovaGroups','chiTable'].includes(t.id)||t.dataset.gc==='text'))return;
 const txt=(e.clipboardData||window.clipboardData).getData('text');if(!txt||!txt.includes('\t'))return;
 const out=t.id==='chiTable'?exwbToMatrix(txt):exwbToGroups(txt);if(!out)return;
 e.preventDefault();t.value=out;t.dispatchEvent(new Event('input',{bubbles:true}));t.dispatchEvent(new Event('change',{bubbles:true}))},true);
