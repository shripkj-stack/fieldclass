/* ===================== v1.50 — orchard plot (Nakagawa et al. 2021) for the multilevel model ===================== */
const ML_OI=['#0072B2','#D55E00','#009E73','#CC79A7','#E69F00','#56B4E9','#7A7A7A','#B8860B'];
function mlOrchardData(){const L=mlLast;if(!L)return null;const {f,d,mods,use,c}=L,rows=mlLevelRows(d.names,mods);if(!rows)return null;
 const m=mods[0],grp=rows.map((r,gi)=>{const idx=use.map((rec,i)=>i).filter(i=>!m||metaModValue(use[i],m.col)===r.level);
  const cl=new Set(idx.map(i=>mlClusterOf(use[i],c.cluster)));return {...r,...mlPredict(f,r.x),pts:idx.map(i=>({y:+use[i].yi,v:+use[i].vi,label:String(use[i].study||'')})),k:idx.length,J:cl.size,col:ML_OI[gi%ML_OI.length]}});
 return {grp,f,mod:m?m.col:null,exp:L.exp,measure:(use[0]&&use[0].measure)||'',level:f.level}}
/* deterministic jitter, so the same data always give the same figure */
function mlJit(i){const x=Math.sin((i+1)*12.9898)*43758.5453;return x-Math.floor(x)}
function mlOrchardSVG(D,o={}){const font='Arial, Helvetica, sans-serif',W=820,left=230,right=110,rowH=D.grp.length>1?96:150,top=24,plotH=rowH*D.grp.length,H=top+plotH+64;
 const all=D.grp.flatMap(g=>[...g.pts.map(p=>p.y),g.pilo,g.pihi,g.lo,g.hi]).filter(Number.isFinite),mn0=Math.min(0,...all),mx0=Math.max(0,...all),pad=(mx0-mn0)*0.04||0.1,mn=mn0-pad,mx=mx0+pad;
 const X=v=>left+(v-mn)/(mx-mn)*(W-left-right),num=v=>(Math.abs(v)<1e-12?0:v).toFixed(2).replace('-','−');
 const ticks=(()=>{const span=mx-mn,st=[0.1,0.2,0.25,0.5,1,2,2.5,5,10].find(s=>span/s<=8)||Math.pow(10,Math.ceil(Math.log10(span/8)));const t=[];for(let v=Math.ceil(mn/st)*st;v<=mx+1e-9;v+=st)t.push(+v.toFixed(10));return t})();
 const maxPrec=Math.max(...D.grp.flatMap(g=>g.pts.map(p=>1/Math.sqrt(p.v))));
 let h=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${font}" role="img" aria-label="Orchard plot of ${D.grp.length} group${D.grp.length>1?'s':''}"><rect width="${W}" height="${H}" fill="#fff"/>`;
 ticks.forEach(t=>{h+=`<line x1="${X(t)}" x2="${X(t)}" y1="${top}" y2="${top+plotH}" stroke="#e5e7eb"/><text x="${X(t)}" y="${top+plotH+18}" font-size="12" text-anchor="middle" fill="#111">${num(t)}</text>`});
 h+=`<line x1="${X(0)}" x2="${X(0)}" y1="${top}" y2="${top+plotH}" stroke="#111" stroke-dasharray="5 4"/>`;
 let pi=0;D.grp.forEach((g,gi)=>{const cy=top+rowH*gi+rowH/2,spread=rowH*0.36;
  g.pts.forEach(p=>{const r=2.5+7*Math.sqrt((1/Math.sqrt(p.v))/maxPrec),jy=cy+(mlJit(pi++)-0.5)*2*spread;h+=`<circle cx="${X(p.y).toFixed(1)}" cy="${jy.toFixed(1)}" r="${r.toFixed(1)}" fill="${g.col}" fill-opacity="0.45" stroke="${g.col}" stroke-opacity="0.8" stroke-width="0.8"><title>${esc(p.label)}: ${num(p.y)}</title></circle>`});
  h+=`<line x1="${X(g.pilo)}" x2="${X(g.pihi)}" y1="${cy}" y2="${cy}" stroke="#111" stroke-width="2"/><line x1="${X(g.lo)}" x2="${X(g.hi)}" y1="${cy}" y2="${cy}" stroke="#111" stroke-width="7" stroke-linecap="round"/><circle cx="${X(g.est)}" cy="${cy}" r="8" fill="${g.col}" stroke="#111" stroke-width="2"/>`;
  h+=`<text x="${left-12}" y="${cy+4}" font-size="13" font-weight="700" text-anchor="end" fill="#111">${esc(String(g.label).length>28?String(g.label).slice(0,27)+'…':g.label)}</text>`;
  h+=`<text x="${W-right+12}" y="${cy-6}" font-size="12.5" fill="#111"><tspan font-style="italic">k</tspan> = ${g.k} (${g.J})</text><text x="${W-right+12}" y="${cy+12}" font-size="12.5" fill="#111">${num(g.est)}</text>`});
 h+=`<line x1="${left}" x2="${W-right}" y1="${top+plotH}" y2="${top+plotH}" stroke="#111"/>`;
 const xl=o.xlab||`Effect size${D.measure?' ('+D.measure+(D.exp?', log scale':'')+')':''}`;
 h+=`<text x="${(left+W-right)/2}" y="${top+plotH+42}" font-size="13" text-anchor="middle" fill="#111">${esc(xl)}</text></svg>`;return h}
function mlOrchardCard(){let D;try{D=mlOrchardData()}catch(e){console.warn('orchard',e);return ''}
 if(!D)return `<h4 style="margin:14px 0 6px">Orchard plot</h4><p class="muted" style="font-size:12px">An orchard plot is drawn for the model without moderators, or with one categorical moderator.</p>`;
 return `<h4 style="margin:14px 0 6px">Orchard plot</h4><div class="mlorch" style="overflow-x:auto;background:#fff;border:1px solid var(--line);border-radius:12px;padding:8px" tabindex="0" role="region" aria-label="Orchard plot">${mlOrchardSVG(D).replace('<svg ','<svg style="width:100%;height:auto;max-width:820px;display:block" ')}</div>
 <p class="muted" style="font-size:12px;margin-top:6px">Each point is one effect size; larger points are more precise (1/SE). The large dot is the estimated mean${D.mod?' for each group of “'+esc(D.mod)+'”':''}, the thick bar its ${D.level}% confidence interval and the thin bar its ${D.level}% prediction interval, the range expected for a new study (it includes both variance components). <i>k</i> = number of effect sizes (number of ${mlCfg().cluster==='__study'?'studies':'clusters'}). Layout after Nakagawa et al. (2021).</p>
 ${bioTable([D.mod?esc(D.mod):'','Estimate','SE',`${D.level}% CI`,`${D.level}% prediction interval`,'k (clusters)'],D.grp.map(g=>[esc(g.label),fmt(g.est),fmt(g.se),`${fmt(g.lo)} to ${fmt(g.hi)}`,`${fmt(g.pilo)} to ${fmt(g.pihi)}`,`${g.k} (${g.J})`]),0)}
 <div class="toolbar" style="margin-top:6px"><button class="secondary small" onclick="mlOrchardExport('svg')">Download SVG</button><button class="secondary small" onclick="mlOrchardExport('png')">Download PNG (300 dpi)</button></div>`}
function mlOrchardExport(kind){const D=mlOrchardData();if(!D)return;const svg=mlOrchardSVG(D);if(kind==='svg')download(svg,'orchard_plot.svg','image/svg+xml');else svgToPng(svg,'orchard_plot.png',300/96)}

