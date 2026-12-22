/*fc-engine:begin*/
/* v1.69 — the result of an everyday test: the finding in plain words, a picture, the numbers. Pure functions that return
   text; the page is statistics/1141-statistics-lab.js. Colours are the tokens of src/css/look.css. */
/* ---- the finding: {h: one sentence, m: what goes with it} ; names may be typed by the user, so they are escaped here ---- */
function slWhat(stat,measure){const m=String(measure||'').trim();return m?`${stat} ${esc(m)}`:`The ${stat.toLowerCase()}`}
function slP(p){return `p ${esc(pEq(p))}`}
function slTwo(a,b,p,o){const A=esc(o.l1),B=esc(o.l2),W=slWhat(o.stat,o.measure),iv=o.lo!==undefined&&Number.isFinite(o.lo)?` The 95% interval for the difference (${A} minus ${B}) runs from ${fcNice(o.lo)} to ${fcNice(o.hi)}.`:'';
 if(!fcSig(p))return {h:`${W} did not differ clearly between ${A} (${fcNice(a)}) and ${B} (${fcNice(b)}).`,m:`The difference is not statistically significant (${slP(p)}); this does not show that they are equal.${iv}`};
 /* a rank test compares whole distributions: its direction (dir) can differ from the direction of the two medians */
 const up=o.dir!==undefined?o.dir>0:a>b,mid=o.dir!==undefined&&(a===b||(a>b)!==up);
 return {h:mid?`Values tended to be higher for ${up?A:B} than for ${up?B:A}.`:`${W} was higher for ${up?A:B} (${fcNice(up?a:b)}) than for ${up?B:A} (${fcNice(up?b:a)}).`,m:`The difference is statistically significant (${slP(p)}).${iv}`}}
function slGroups(labels,vals,p,stat,measure,post){const i=vals.indexOf(Math.max(...vals)),j=vals.indexOf(Math.min(...vals)),W=slWhat(stat,measure);
 return {h:fcSig(p)?`${W} differed among the groups, from ${fcNice(vals[j])} (${esc(labels[j])}) to ${fcNice(vals[i])} (${esc(labels[i])}).`:`${W} did not differ clearly among the groups (${fcNice(vals[j])} to ${fcNice(vals[i])}).`,
  m:fcSig(p)?`The differences are statistically significant (${slP(p)}). ${post||''}`:`The differences are not statistically significant (${slP(p)}); this does not show that the groups are equal.`}}
function slCorr(r,p,kind,X,Y){const s=Math.abs(r)>=0.7?'strong':Math.abs(r)>=0.4?'moderate':'weak',x=esc(X),y=esc(Y);
 return fcSig(p)?{h:`${y} tended to ${r>0?'increase':'decrease'} as ${x} increased: a ${s} ${r>0?'positive':'negative'} ${kind} relationship.`,m:`The relationship is statistically significant (${slP(p)}). It does not show that one causes the other.`}
  :{h:`No clear ${kind} relationship was found between ${x} and ${y}.`,m:`It is not statistically significant (${slP(p)}); this does not show that there is none.`}}
/* ---- the numbers: rows [label, value, interval?] ---- */
function slTable(rows){const ci=rows.some(r=>r[2]);return `<table class="sltab"><thead><tr><th scope="col">Statistic</th><th scope="col">Value</th>${ci?'<th scope="col">95% interval</th>':''}</tr></thead><tbody>${rows.map(r=>`<tr><th scope="row">${r[0]}</th><td>${r[1]}</td>${ci?`<td>${r[2]||''}</td>`:''}</tr>`).join('')}</tbody></table>`}
function slCi(lo,hi){return `${fmt(lo)} to ${fmt(hi)}`}
/* o {title, h, m, rows, svg, cap, capNote, note, extra}: title and rows are ready for the page, everything typed is escaped by the caller */
function slResultHTML(o){return `<section class="slres" aria-label="Result"><div class="slfound"><h3>${o.title}</h3><p class="slmain">${o.h}</p>${o.m?`<p class="slmore">${o.m}</p>`:''}</div><div class="slbody${o.svg?'':' one'}">${o.svg?`<figure><figcaption>${o.cap||''}</figcaption>${o.svg}${o.capNote?`<p class="slnote">${o.capNote}</p>`:''}</figure>`:''}<div style="min-width:0">${slTable(o.rows)}${o.note?`<p class="slnote">${o.note}</p>`:''}</div></div>${o.extra?`<div class="slextra">${o.extra}</div>`:''}</section>`}
/* ---- pictures, 400 wide ---- */
const SL_COL=['var(--p1)','var(--p2)','var(--p3)','var(--p4)','var(--p5)','var(--p6)'];
function slCut(t,n){t=String(t);return esc(t.length>n?t.slice(0,n-1)+'…':t)}
function slSvg(H,alt,body){return `<svg data-fc-icon viewBox="0 0 400 ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(alt)}" font-family="Inter, Arial, sans-serif">${body}</svg>`}
function slText(x,y,t,o){o=o||{};return `<text x="${x}" y="${y}" font-size="${o.s||12}" text-anchor="${o.a||'middle'}" fill="${o.c||'var(--muted)'}"${o.b?' font-weight="600"':''}>${t}</text>`}
function slY(lo,hi,H,b,zero){if(!zero){const d=(hi-lo)*0.05;lo-=d;hi+=d}const T=xaTicks(lo,hi,4),a=Math.min(lo,...T),z=Math.max(hi,...T),f=v=>+(H-b-(v-a)/((z-a)||1)*(H-b-12)).toFixed(1);return {f,grid:T.map(t=>`<path d="M46 ${f(t)}H394" stroke="var(--line)"/>`+slText(40,f(t)+4,xaTickLab(t),{a:'end'})).join('')}}
/* every value, with the middle and its interval: G [{label, vals, mid, lo, hi}] */
function slDots(G,alt){const H=270,b=34,all=G.flatMap(g=>[...g.vals,...(Number.isFinite(g.lo)?[g.lo,g.hi]:[])]),Y=slY(Math.min(...all),Math.max(...all),H,b),w=348/G.length,j=Math.min(26,w*0.22),off=Math.min(48,w*0.34);
 return slSvg(H,alt,Y.grid+`<path d="M46 ${H-b}H394" stroke="var(--ctl)"/>`+G.map((g,k)=>{const c=SL_COL[k%6],cx=46+w*(k+0.5)-(G.length>1?off/3:0),mx=(cx+off).toFixed(1);
  return g.vals.map((v,i)=>`<circle cx="${(cx+(((i*0.618034)%1)*2-1)*j).toFixed(1)}" cy="${Y.f(v)}" r="${g.vals.length>60?2.5:4}" fill="${c}" fill-opacity=".45"/>`).join('')+(Number.isFinite(g.lo)?`<path d="M${mx} ${Y.f(g.lo)}V${Y.f(g.hi)}M${mx-6} ${Y.f(g.lo)}h12M${mx-6} ${Y.f(g.hi)}h12" stroke="${c}" stroke-width="2" fill="none"/>`:'')+`<circle cx="${mx}" cy="${Y.f(g.mid)}" r="5.5" fill="${c}"/>`+slText((cx+off/3).toFixed(1),H-12,slCut(g.label,Math.max(5,Math.floor(w/7.2))),{s:G.length>5?12:13,c:'var(--text)',b:1})}).join(''))}
function slMeanCI(label,vals){const n=vals.length,m=statMean(vals),h=n>1?tCrit(n-1)*Math.sqrt(statVar(vals)/n):NaN;return {label,vals,mid:m,lo:m-h,hi:m+h}}
function slMedianIQR(label,vals){const s=[...vals].sort((a,b)=>a-b);return {label,vals,mid:statQuantile(s,.5),lo:s.length>1?statQuantile(s,.25):NaN,hi:s.length>1?statQuantile(s,.75):NaN}}
/* each pair joined by a line */
function slPairs(x,y,l1,l2,alt){const H=270,b=34,a=[...x,...y],Y=slY(Math.min(...a),Math.max(...a),H,b);return slSvg(H,alt,Y.grid+`<path d="M46 ${H-b}H394" stroke="var(--ctl)"/>`+x.map((v,i)=>`<path d="M135 ${Y.f(v)}L305 ${Y.f(y[i])}" stroke="var(--ctl)" stroke-opacity=".6"/><circle cx="135" cy="${Y.f(v)}" r="4.5" fill="var(--p1)"/><circle cx="305" cy="${Y.f(y[i])}" r="4.5" fill="var(--p2)"/>`).join('')+slText(135,H-12,slCut(l1,22),{s:13,c:'var(--text)',b:1})+slText(305,H-12,slCut(l2,22),{s:13,c:'var(--text)',b:1}))}
function slScatter(x,y,X,Yl,line,alt){const H=290,b=48,ys=line?[...y,...x.map(v=>line[0]+line[1]*v)]:y,Y=slY(Math.min(...ys),Math.max(...ys),H,b),T=xaTicks(Math.min(...x),Math.max(...x),5),a=Math.min(...x,...T),z=Math.max(...x,...T),fx=v=>+(56+(v-a)/((z-a)||1)*328).toFixed(1),x0=Math.min(...x),x1=Math.max(...x);
 return slSvg(H,alt,Y.grid+`<path d="M46 ${H-b}H394" stroke="var(--ctl)"/>`+T.map(t=>slText(fx(t),H-b+16,xaTickLab(t))).join('')+(line?`<path d="M${fx(x0)} ${Y.f(line[0]+line[1]*x0)}L${fx(x1)} ${Y.f(line[0]+line[1]*x1)}" stroke="var(--p2)" stroke-width="2"/>`:'')+x.map((v,i)=>`<circle cx="${fx(v)}" cy="${Y.f(y[i])}" r="4.5" fill="var(--p1)" fill-opacity=".6"/>`).join('')+slText(220,H-8,slCut(X,46),{s:13,c:'var(--text)',b:1}))}
/* bars side by side: R [{label, v:[…]}], names of the bars */
function slBars(R,names,alt){const H=280,b=34,t=26,hi=Math.max(...R.flatMap(r=>r.v),1e-9),Y=slY(0,hi,H,b,true),f=v=>+(H-b-(H-b-Y.f(v))*(H-b-t-4)/(H-b-12)).toFixed(1),T=xaTicks(0,hi,4),w=348/R.length,bw=Math.min(38,w*0.78/names.length);
 return slSvg(H,alt,T.map(v=>`<path d="M46 ${f(v)}H394" stroke="var(--line)"/>`+slText(40,f(v)+4,xaTickLab(v),{a:'end'})).join('')+`<path d="M46 ${H-b}H394" stroke="var(--ctl)"/>`+R.map((r,k)=>r.v.map((v,i)=>`<rect x="${(46+w*(k+0.5)+(i-names.length/2)*bw+1).toFixed(1)}" y="${f(v)}" width="${(bw-2).toFixed(1)}" height="${(H-b-f(v)).toFixed(1)}" fill="${SL_COL[i%6]}"/>`).join('')+slText((46+w*(k+0.5)).toFixed(1),H-12,slCut(r.label,Math.max(5,Math.floor(w/7.2))),{s:R.length>5?12:13,c:'var(--text)',b:1})).join('')+names.map((n,i)=>{const x=46+i*(348/names.length);return `<rect x="${x.toFixed(1)}" y="4" width="11" height="11" fill="${SL_COL[i%6]}"/>`+slText((x+16).toFixed(1),14,slCut(n,Math.floor((348/names.length-18)/6.1)),{a:'start'})}).join(''))}
/*fc-engine:end*/
