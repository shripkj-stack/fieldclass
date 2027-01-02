
function mlOrchardData(){const L=mlLast;if(!L)return null;const {f,d,mods,use,c}=L,rows=mlLevelRows(d.names,mods);if(!rows)return null;
 const m=mods[0],grp=rows.map((r,gi)=>{const idx=use.map((rec,i)=>i).filter(i=>!m||metaModValue(use[i],m.col)===r.level);
  const cl=new Set(idx.map(i=>mlClusterOf(use[i],c.cluster)));return {...r,...fcRun('meta-multilevel',{op:'mlPredict',f:f,x:r.x}).raw,pts:idx.map(i=>({y:+use[i].yi,v:+use[i].vi,label:String(use[i].study||'')})),k:idx.length,J:cl.size,col:ML_OI[gi%ML_OI.length]}});
 return {grp,f,mod:m?m.col:null,exp:L.exp,measure:(use[0]&&use[0].measure)||'',level:f.level}}

function mlOrchardCard(){let D;try{D=mlOrchardData()}catch(e){console.warn('orchard',e);return ''}
 if(!D)return `<h4 style="margin:14px 0 6px">Orchard plot</h4><p class="muted" style="font-size:12px">An orchard plot is drawn for the model without moderators, or with one categorical moderator.</p>`;
 return `<h4 style="margin:14px 0 6px">Orchard plot</h4><div class="mlorch" style="overflow-x:auto;background:#fff;border:1px solid var(--line);border-radius:12px;padding:8px" tabindex="0" role="region" aria-label="Orchard plot">${mlOrchardSVG(D).replace('<svg ','<svg style="width:100%;height:auto;max-width:820px;display:block" ')}</div>
 <p class="muted" style="font-size:12px;margin-top:6px">Each point is one effect size; larger points are more precise (1/SE). The large dot is the estimated mean${D.mod?' for each group of “'+esc(D.mod)+'”':''}, the thick bar its ${D.level}% confidence interval and the thin bar its ${D.level}% prediction interval, the range expected for a new study (it includes both variance components). <i>k</i> = number of effect sizes (number of ${mlCfg().cluster==='__study'?'studies':'clusters'}). Layout after Nakagawa et al. (2021).</p>
 ${bioTable([D.mod?esc(D.mod):'','Estimate','SE',`${D.level}% CI`,`${D.level}% prediction interval`,'k (clusters)'],D.grp.map(g=>[esc(g.label),fmt(g.est),fmt(g.se),`${fmt(g.lo)} to ${fmt(g.hi)}`,`${fmt(g.pilo)} to ${fmt(g.pihi)}`,`${g.k} (${g.J})`]),0)}
 <div class="toolbar" style="margin-top:6px"><button class="secondary small" data-onclick="mlOrchardExport('svg')">Download SVG</button><button class="secondary small" data-onclick="mlOrchardExport('png')">Download PNG (300 dpi)</button></div>`}
function mlOrchardExport(kind){const D=mlOrchardData();if(!D)return;const svg=sciMark(mlOrchardSVG(D),sciCfg());if(kind==='svg')download(svg,'orchard_plot.svg','image/svg+xml');else svgToPng(svg,'orchard_plot.png',300/96)}
