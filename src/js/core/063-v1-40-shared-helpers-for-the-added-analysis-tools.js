/* ===================== v1.40: shared helpers for the added analysis tools ===================== */
function xaNum(s){if(s===null||s===undefined)return NaN;let t=String(s).trim();if(!t)return NaN;if(/^-?\d+,\d+$/.test(t))t=t.replace(',','.');const v=Number(t);return Number.isFinite(v)?v:NaN}
/* parse a pasted table (tab, comma, semicolon or spaces); header row detected */
function xaTableParse(text){const lines=String(text||'').replace(/\r/g,'').split('\n').map(l=>l.replace(/\s+$/,'')).filter(l=>l.trim()&&!/^\s*#/.test(l));if(!lines.length)return {cols:[],rows:[]};
 const t=lines.slice(0,20).join('\n'),dl=t.includes('\t')?'\t':(t.split(';').length>t.split(',').length?';':(t.includes(',')?',':null));
 const split=l=>{if(!dl)return l.trim().split(/\s+/);if(dl!==',')return l.split(dl).map(c=>c.trim());const out=[];let cur='',q=false;for(let i=0;i<l.length;i++){const ch=l[i];if(ch==='"'){if(q&&l[i+1]==='"'){cur+='"';i++}else q=!q}else if(ch===','&&!q){out.push(cur.trim());cur=''}else cur+=ch}out.push(cur.trim());return out};
 let rows=lines.map(split);const w=Math.max(...rows.map(r=>r.length));rows=rows.map(r=>{while(r.length<w)r.push('');return r});
 const isN=v=>Number.isFinite(dl===';'?xaNum(v):Number(String(v).trim()))&&String(v).trim()!=='';let header=false;
 if(rows.length>1){const f=rows[0];const nonNum=f.filter(v=>!isN(v)).length;if(nonNum===f.length)header=true;else if(nonNum>0)header=f.some((v,j)=>!isN(v)&&rows.slice(1).some(r=>isN(r[j])))}
 const cols=header?rows[0].map((c,j)=>c||('Column '+(j+1))):rows[0].map((_,j)=>'V'+(j+1));return {cols,rows:header?rows.slice(1):rows,header,delim:dl}}
function xaCol(T,j){return T.rows.map(r=>r[j])}
function xaNumCol(T,j){return T.rows.map(r=>xaNum(r[j]))}
function xaIsNumCol(T,j){const v=T.rows.map(r=>String(r[j]??'').trim()).filter(Boolean);return v.length>0&&v.every(x=>Number.isFinite(xaNum(x)))}
function xaDsText(d){ensureSchema(d);return [d.columns.join('\t'),...d.rows.map(r=>d.columns.map((_,j)=>String(r[j]??'').replace(/[\t\n]/g,' ')).join('\t'))].join('\n')}
/* "Load from a Data Laboratory dataset" for a textarea identified by data-bio key or element id */
function xaDsLoader(target,label='Load into the box'){if(!state.datasets.length)return '';return `<details class="bioload"><summary>📊 Load from a Data Laboratory dataset</summary><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;margin-top:8px"><label class="field" style="flex:1;min-width:200px;margin:0">Dataset<select id="xads_${target}" aria-label="Dataset to load">${state.datasets.map(d=>`<option value="${d.id}">${esc(d.name)} (${d.rows.length} rows)</option>`).join('')}</select></label><button class="secondary small" onclick="xaDsLoad('${target}')">${label}</button></div><p class="muted" style="font-size:11px;margin:6px 0 0">The whole table is copied in with its column names; then choose the columns below.</p></details>`}
function xaTarget(t){return document.querySelector(`[data-bio="${t}"]`)||document.getElementById(t)}
function xaDsLoad(target){const sel=document.getElementById('xads_'+target),d=state.datasets.find(x=>String(x.id)===sel.value),el=xaTarget(target);if(!d||!el)return;el.value=xaDsText(d);if(el.dataset.bio)bioInputs[el.dataset.bio]=el.value;el.dispatchEvent(new Event('input',{bubbles:true}));appNotice(`Loaded “${d.name}” (${d.rows.length} rows).`)}
/* column selector */
function xaColSel(id,cols,cur,guess,none,label){let pick=cur;if(pick===undefined||pick===null||pick===''||!(pick==='-1'||Number(pick)<cols.length)){const g=guess?cols.findIndex(c=>guess.test(c)):-1;pick=g>=0?String(g):none?'-1':'0'}
 return `<select id="${id}" aria-label="${esc(label||id)}">${none?`<option value="-1" ${pick==='-1'?'selected':''}>${esc(none)}</option>`:''}${cols.map((c,i)=>`<option value="${i}" ${String(pick)===String(i)?'selected':''}>${esc(c)}</option>`).join('')}</select>`}
function xaSelVal(id){const e=document.getElementById(id);return e?Number(e.value):-1}
function xaF(x,d=4){if(x===null||x===undefined||!Number.isFinite(x))return x===Infinity?'∞':'—';const a=Math.abs(x);if(a!==0&&(a<1e-4||a>=1e6))return x.toExponential(Math.max(1,d-1));return x.toFixed(d).replace(/(\.\d*?[1-9])0+$|\.0+$/,'$1')}
function xaP(p){if(!Number.isFinite(p))return '—';if(p<0.0001)return '&lt; 0.0001';return p.toFixed(4)}
function xaPtxt(p){if(!Number.isFinite(p))return 'p = NA';return p<0.001?'p < 0.001':'p = '+p.toFixed(3)}
function xaErr(id,msg){const o=document.getElementById(id);if(o)o.innerHTML=`<div class="notice" style="background:#fff0f0;border-color:#f3c4c4;color:#9b2c2c">${esc(msg)}</div>`}
function xaNote(t,kind){const s=kind==='warn'?'background:#fff7e6;border-color:#f3d9a4;color:#7a5200':kind==='ok'?'background:#ecfdf3;border-color:#b7e4c7;color:#14532d':'';return `<div class="notice" style="${s}">${t}</div>`}
function xaMetric(v,l){return `<div class="card metric"><div><h3>${v}</h3><p>${l}</p></div></div>`}
/* ---------- SVG plots ---------- */
const XA_COL=['#2563eb','#dc2626','#059669','#d97706','#7c3aed','#0891b2','#db2777','#4b5563'];
function xaTicks(a,b,n=5){if(!(b>a)){const d=Math.abs(a)||1;a-=d/2;b+=d/2}const step0=(b-a)/n,mag=Math.pow(10,Math.floor(Math.log10(step0))),f=step0/mag,step=(f<1.5?1:f<3?2:f<7?5:10)*mag;const out=[];for(let v=Math.ceil(a/step-1e-9)*step;v<=b+step*1e-9;v+=step)out.push(Math.abs(v)<step*1e-9?0:+v.toPrecision(12));return out}
function xaLogTicks(a,b){const out=[];for(let e=Math.floor(Math.log10(a));e<=Math.ceil(Math.log10(b));e++)[1,2,5].forEach(m=>{const v=m*Math.pow(10,e);if(v>=a*0.999&&v<=b*1.001)out.push(v)});return out.length>=2?out:[a,b]}
function xaTickLab(v){const a=Math.abs(v);if(a!==0&&(a<1e-3||a>=1e5))return v.toExponential(0);return String(+v.toPrecision(6))}
function xaSvg(o){const W=o.W||520,H=o.H||330,m={l:58,r:16,t:o.title?28:14,b:46},S=o.series||[];const xs=[],ys=[];S.forEach(s=>{(s.pts||[]).forEach(p=>{xs.push(p[0]);ys.push(p[1])});(s.band||[]).forEach(p=>{xs.push(p[0]);ys.push(p[1],p[2])})});(o.hlines||[]).forEach(v=>ys.push(v));
 const fx=xs.filter(v=>Number.isFinite(v)&&(!o.xlog||v>0)),fy=ys.filter(v=>Number.isFinite(v)&&(!o.ylog||v>0));if(!fx.length||!fy.length)return '';
 let [x0,x1]=o.xlim||[Math.min(...fx),Math.max(...fx)],[y0,y1]=o.ylim||[Math.min(...fy),Math.max(...fy)];if(!o.xlim&&!o.xlog){const px=(x1-x0)*0.04||1;x0-=o.x0zero&&x0>=0?0:px;x1+=px;if(o.x0zero&&x0>0)x0=0}if(!o.ylim&&!o.ylog){const py=(y1-y0)*0.06||1;y0-=py;y1+=py}
 const tx=v=>o.xlog?Math.log10(v):v,ty=v=>o.ylog?Math.log10(v):v;const X=v=>m.l+(tx(v)-tx(x0))/((tx(x1)-tx(x0))||1)*(W-m.l-m.r),Y=v=>H-m.b-(ty(v)-ty(y0))/((ty(y1)-ty(y0))||1)*(H-m.t-m.b);
 const xt=o.xticks||(o.xlog?xaLogTicks(x0,x1):xaTicks(x0,x1,o.nx||6)),yt=o.yticks||(o.ylog?xaLogTicks(y0,y1):xaTicks(y0,y1,5));const fmtX=o.xfmt||xaTickLab,fmtY=o.yfmt||xaTickLab;
 let g=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px" role="img" aria-label="${esc(o.aria||o.title||'Plot')}" font-family="Arial, Helvetica, sans-serif"><rect width="${W}" height="${H}" fill="#fff"/>`;
 if(o.title)g+=`<text x="${W/2}" y="17" text-anchor="middle" font-size="13" font-weight="bold" fill="#1e293b">${esc(o.title)}</text>`;
 yt.filter(v=>v>=y0-1e-12&&v<=y1+1e-12).forEach(v=>{g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#eef2f7"/><text x="${m.l-6}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end" font-size="11" fill="#475569">${esc(fmtY(v))}</text>`});
 xt.filter(v=>v>=x0-1e-12&&v<=x1+1e-12).forEach(v=>{g+=`<line x1="${X(v).toFixed(1)}" x2="${X(v).toFixed(1)}" y1="${H-m.b}" y2="${H-m.b+4}" stroke="#64748b"/><text x="${X(v).toFixed(1)}" y="${H-m.b+16}" text-anchor="middle" font-size="11" fill="#475569">${esc(fmtX(v))}</text>`});
 g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${H-m.b}" y2="${H-m.b}" stroke="#64748b"/><line x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${H-m.b}" stroke="#64748b"/>`;
 g+=`<text x="${(m.l+W-m.r)/2}" y="${H-8}" text-anchor="middle" font-size="12" fill="#1e293b">${esc(o.xlab||'')}</text><text transform="translate(14,${(m.t+H-m.b)/2}) rotate(-90)" text-anchor="middle" font-size="12" fill="#1e293b">${esc(o.ylab||'')}</text>`;
 (o.hlines||[]).forEach(v=>{g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#94a3b8" stroke-dasharray="4 3"/>`});
 const clip=`xa${Math.random().toString(36).slice(2,8)}`;g+=`<clipPath id="${clip}"><rect x="${m.l}" y="${m.t}" width="${W-m.l-m.r}" height="${H-m.t-m.b}"/></clipPath><g clip-path="url(#${clip})">`;
 S.forEach((s,si)=>{const c=s.color||XA_COL[si%XA_COL.length],ok=p=>Number.isFinite(p[0])&&Number.isFinite(p[1])&&(!o.xlog||p[0]>0)&&(!o.ylog||p[1]>0);
  if(s.band&&s.band.length){const b=s.band.filter(p=>Number.isFinite(p[1])&&Number.isFinite(p[2]));if(b.length>1){let d;if(s.type==='step'){const up=[],lo=[];b.forEach((p,i)=>{const nx=i+1<b.length?b[i+1][0]:p[0];up.push([p[0],p[2]],[nx,p[2]]);lo.push([p[0],p[1]],[nx,p[1]])});d=[...up,...lo.reverse()]}else d=[...b.map(p=>[p[0],p[2]]),...b.slice().reverse().map(p=>[p[0],p[1]])];g+=`<path d="M${d.map(p=>X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join('L')}Z" fill="${c}" opacity="0.13"/>`}}
  const P=(s.pts||[]).filter(ok);if(!P.length)return;
  if(s.type==='pts'||s.type==='both')g+=P.map(p=>`<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="${s.r||3.5}" fill="${s.hollow?'#fff':c}" stroke="${c}" stroke-width="1.5" opacity="${s.opacity||0.85}"/>`).join('');
  if(s.type==='line'||s.type==='both'||!s.type)g+=`<path d="M${P.map(p=>X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join('L')}" fill="none" stroke="${c}" stroke-width="${s.w||2}" ${s.dash?`stroke-dasharray="${s.dash}"`:''}/>`;
  if(s.type==='step'){let d=`M${X(P[0][0]).toFixed(1)},${Y(P[0][1]).toFixed(1)}`;for(let i=1;i<P.length;i++)d+=`H${X(P[i][0]).toFixed(1)}V${Y(P[i][1]).toFixed(1)}`;if(s.endX!==undefined)d+=`H${X(s.endX).toFixed(1)}`;g+=`<path d="${d}" fill="none" stroke="${c}" stroke-width="${s.w||2}" ${s.dash?`stroke-dasharray="${s.dash}"`:''}/>`}
  (s.ticks||[]).filter(ok).forEach(p=>{g+=`<line x1="${X(p[0]).toFixed(1)}" x2="${X(p[0]).toFixed(1)}" y1="${(Y(p[1])-5).toFixed(1)}" y2="${(Y(p[1])+5).toFixed(1)}" stroke="${c}" stroke-width="1.5"/>`})});
 g+='</g>';const L=S.filter(s=>s.label);if(L.length){const lx=o.legendLeft?m.l+10:W-m.r-8;L.forEach((s,i)=>{const c=s.color||XA_COL[S.indexOf(s)%XA_COL.length],y=m.t+12+i*16;g+=o.legendLeft?`<line x1="${lx}" x2="${lx+20}" y1="${y-4}" y2="${y-4}" stroke="${c}" stroke-width="3" ${s.dash?`stroke-dasharray="${s.dash}"`:''}/><text x="${lx+26}" y="${y}" font-size="11" fill="#1e293b">${esc(s.label)}</text>`:`<text x="${lx-26}" y="${y}" text-anchor="end" font-size="11" fill="#1e293b">${esc(s.label)}</text><line x1="${lx-20}" x2="${lx}" y1="${y-4}" y2="${y-4}" stroke="${c}" stroke-width="3" ${s.dash?`stroke-dasharray="${s.dash}"`:''}/>`})}
 return g+'</svg>'}
function xaSvgBox(svg,name){if(!svg)return '';const id='xs'+Math.random().toString(36).slice(2,9);return `<div class="xaplot" id="${id}">${svg}<div style="text-align:right"><button class="secondary small" onclick="xaSvgDl('${id}','${esc(name)}')">⤓ SVG</button></div></div>`}
function xaSvgDl(id,name){const s=document.querySelector('#'+id+' svg');if(!s)return;download('<?xml version="1.0" encoding="UTF-8"?>\n'+s.outerHTML,(name||'figure')+'.svg','image/svg+xml')}
function xaCsvBtn(key,label='Export results CSV'){return `<button class="secondary small" onclick="bioExport('${key}')">${label}</button>`}
/* “Use example data” also tells the tool that the table changed (so its column choices are refreshed) */
function bioUseExampleBase(key){const t=document.getElementById('bta_'+key);if(!t)return;t.value=t.dataset.fcorig||t.placeholder;bioInputs[key]=t.value;t.dispatchEvent(new Event('input',{bubbles:true}));t.focus()}

