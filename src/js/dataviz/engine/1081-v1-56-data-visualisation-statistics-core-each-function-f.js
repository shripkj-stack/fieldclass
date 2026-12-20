/*fc-engine:begin*/
/* Computation from 1081-v1-56-data-visualisation-statistics-core-each-function-f.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.56: Data visualisation — statistics core (each function follows the R function named) ===================== */
/* R: pretty.default(x, n, min.n = n %/% 3, shrink.sml = 0.75, high.u.bias = 1.5, u5.bias = .5 + 1.5*high.u.bias) via R_pretty() */
function dvPretty(lo,up,n=5,minN=Math.floor(n/3)){const h=1.5,h5=.5+1.5*h,eps=1e-10,DE=2.220446049250313e-16;let dx=up-lo,cell,iSmall;
 if(dx===0&&up===0){cell=1;iSmall=true}else{cell=Math.max(Math.abs(lo),Math.abs(up));let U=1+((h5>=1.5*h+.5)?1/(1+h):1.5/(1+h5));U*=Math.max(1,n)*DE;iSmall=dx<cell*U*3}
 if(iSmall){if(cell>10)cell=9+cell/10;cell*=0.75;if(minN>1)cell/=minN}else{cell=dx;if(n>1)cell/=n}
 if(cell<2.2250738585072014e-308*Math.pow(2,-20))cell=2.2250738585072014e-308;
 const base=Math.pow(10,Math.floor(Math.log10(cell)));let unit=base,ns;
 if((ns=2*base)-cell<h*(cell-unit)){unit=ns;if((ns=5*base)-cell<h5*(cell-unit)){unit=ns;if((ns=10*base)-cell<h*(cell-unit))unit=ns}}
 let nsF=Math.floor(lo/unit+eps),nu=Math.ceil(up/unit-eps);while(nsF*unit>lo+eps*unit)nsF--;while(nu*unit<up-eps*unit)nu++;
 let k=Math.floor(0.5+nu-nsF);if(k<minN){k=minN-k;if(nsF>=0){nu+=Math.floor(k/2);nsF-=Math.floor(k/2)+k%2}else{nsF-=Math.floor(k/2);nu+=Math.floor(k/2)+k%2}k=minN}
 let l=lo,u=up;if(nsF*unit<l)l=nsF*unit;if(nu*unit>u)u=nu*unit;
 /* seq.int(l, u, length.out = k + 1) as in R's C code */
 const L=k+1,s=Array(L);s[0]=l;if(L>1)s[L-1]=u;if(L>2){const by=(u-l)/(L-1);for(let i=1;i<L-1;i++)s[i]=i<Math.floor(L/2)?l+i*by:u-(L-1-i)*by}
 if(k){const d=(u-l)/k;for(let i=0;i<L;i++)if(Math.abs(s[i])<1e-14*d)s[i]=0}return s}
function dvSorted(x){return x.slice().sort((a,b)=>a-b)}
function dvQ7(a,p){return statQuantile(a,p)}
function dvVar(x){const n=x.length,m=x.reduce((s,v)=>s+v,0)/n;return x.reduce((s,v)=>s+(v-m)*(v-m),0)/(n-1)}
function dvSignif(x,d){if(x===0||!Number.isFinite(x))return x;return Number(x.toPrecision(d))}
/* R: nclass.Sturges, nclass.scott, nclass.FD */
function dvNclass(x,rule){const n=x.length,a=dvSorted(x),rg=a[n-1]-a[0];
 if(rule==='scott'){const h=3.5*Math.sqrt(dvVar(x))*Math.pow(n,-1/3);return h>0?Math.max(1,Math.ceil(rg/h)):1}
 if(rule==='fd'){const s=dvSorted(x.map(v=>dvSignif(v,5)));let h=2*(dvQ7(s,.75)-dvQ7(s,.25));if(h===0){let al=1/4;while(h===0&&(al=al/2)>=1/512)h=(dvQ7(s,1-al)-dvQ7(s,al))/(1-2*al)}return h>0?Math.max(1,Math.ceil(rg/(h*Math.pow(n,-1/3)))):1}
 return Math.ceil(Math.log2(n)+1)}
/* R: hist(x, breaks = rule | n | vector, right = TRUE, include.lowest = TRUE, plot = FALSE) */
function dvHist(x,opt={}){x=x.filter(Number.isFinite);const n=x.length;if(n<1)throw new Error('No numeric values to plot.');const a=dvSorted(x);let br;
 if(opt.width>0){const w=+opt.width,s0=Math.floor(a[0]/w)*w;br=[];for(let v=s0;br.length<2||br[br.length-1]<a[n-1];v=s0+br.length*w)br.push(+v.toPrecision(12));if(br.length>2001)throw new Error('That bin width makes too many bins.')}
 else if(Array.isArray(opt.breaks))br=opt.breaks;
 else{const k=opt.bins>0?Math.round(opt.bins):dvNclass(x,opt.rule||'sturges');if(k>2000&&!opt.unlimited)throw new Error(`That rule gives about ${k} bins because of extreme values; choose “Number of bins” or “Bin width” instead.`);br=dvPretty(a[0],a[n-1],k,1)}
 if(br.length>2001&&!opt.unlimited)throw new Error(`That rule gives ${br.length-1} bins because of extreme values; choose “Number of bins” or “Bin width” instead.`);const nB=br.length,h=br.slice(1).map((v,i)=>v-br[i]);const pos=h.filter(v=>v>0),dd=1e-7*(nB>5?dvQ7(dvSorted(h),.5):nB<=3?(a[n-1]-a[0]):Math.min(...pos));
 const fb=br.map((v,i)=>i===0?v-dd:v+dd),counts=Array(nB-1).fill(0);
 for(const v of x){if(fb[0]<=v&&v<=fb[nB-1]){let lo=0,hi=nB-1;while(hi-lo>=2){const m=(hi+lo)>>1;if(v>fb[m])lo=m;else hi=m}counts[lo]++}}
 return {breaks:br,counts,density:counts.map((c,i)=>c/(n*h[i])),mids:br.slice(1).map((v,i)=>(v+br[i])/2),n,mean:x.reduce((s,v)=>s+v,0)/n,sd:Math.sqrt(dvVar(x))}}
/* R: bw.nrd0(x) and the Gaussian kernel density evaluated exactly (density() itself uses an FFT approximation of the same sum) */
function dvBwNrd0(x){if(x.length<2)throw new Error('Need at least 2 values for a density.');const hi=Math.sqrt(dvVar(x)),a=dvSorted(x),iq=dvQ7(a,.75)-dvQ7(a,.25);let lo=Math.min(hi,iq/1.34);if(!lo)lo=hi||Math.abs(x[0])||1;return 0.9*lo*Math.pow(x.length,-0.2)}
function dvKde(x,at,bw){bw=bw||dvBwNrd0(x);const n=x.length,c=1/(n*bw*Math.sqrt(2*Math.PI));return at.map(t=>{let s=0;for(const v of x){const z=(t-v)/bw;s+=Math.exp(-0.5*z*z)}return s*c})}
/* R: qqnorm() with ppoints(n) and qqline() through the quartiles */
function dvPpoints(n){const a=n<=10?3/8:1/2;return Array.from({length:n},(_,i)=>(i+1-a)/(n+1-2*a))}
function dvQQ(y){y=y.filter(Number.isFinite);const n=y.length;if(n<3)throw new Error('A Q–Q plot needs at least 3 values.');const s=dvSorted(y),th=dvPpoints(n).map(qnormAcc),q1=dvQ7(s,.25),q3=dvQ7(s,.75),x1=qnormAcc(.25),x3=qnormAcc(.75),slope=(q3-q1)/(x3-x1);return {theo:th,sample:s,slope,int:q1-slope*x1,n}}
/* R: lm(y ~ x) with predict(..., interval = "confidence") */
function dvLm(x,y,at,level=0.95){const P=x.map((v,i)=>[v,y[i]]).filter(p=>Number.isFinite(p[0])&&Number.isFinite(p[1])),n=P.length;if(n<3)throw new Error('A fitted line needs at least 3 complete pairs.');
 const mx=P.reduce((s,p)=>s+p[0],0)/n,my=P.reduce((s,p)=>s+p[1],0)/n;let sxx=0,sxy=0,syy=0;P.forEach(([a,b])=>{sxx+=(a-mx)**2;sxy+=(a-mx)*(b-my);syy+=(b-my)**2});if(!(sxx>0))throw new Error('x has no spread, so no line can be fitted.');
 const b=sxy/sxx,a=my-b*mx,rss=Math.max(0,syy-b*sxy),df=n-2,s2=rss/df,se_b=Math.sqrt(s2/sxx),t=b/se_b,tc=xaQt(1-(1-level)/2,df),r2=syy>0?1-rss/syy:NaN;
 const band=(at||[]).map(x0=>{const f=a+b*x0,se=Math.sqrt(s2*(1/n+(x0-mx)**2/sxx));return [x0,f,f-tc*se,f+tc*se]});
 return {a,b,n,df,r2,se_b,t,p:tP(t,df),sigma:Math.sqrt(s2),r:(sxy/Math.sqrt(sxx*syy)),band}}
/* R: cor(..., use = "pairwise.complete.obs") with cor.test() for each pair; Spearman p-values as cor.test(..., exact = FALSE) */
function dvPearson(x,y){const n=x.length,mx=x.reduce((s,v)=>s+v,0)/n,my=y.reduce((s,v)=>s+v,0)/n;let sxx=0,syy=0,sxy=0;for(let i=0;i<n;i++){sxx+=(x[i]-mx)**2;syy+=(y[i]-my)**2;sxy+=(x[i]-mx)*(y[i]-my)}return sxy/Math.sqrt(sxx*syy)}
function dvCorMatrix(cols,method='pearson',adjust='none'){const k=cols.length,R=[...Array(k)].map(()=>Array(k).fill(NaN)),P=[...Array(k)].map(()=>Array(k).fill(NaN)),N=[...Array(k)].map(()=>Array(k).fill(0)),pairs=[];
 for(let i=0;i<k;i++){for(let j=i;j<k;j++){let x=[],y=[];cols[i].forEach((v,t)=>{const w=cols[j][t];if(Number.isFinite(v)&&Number.isFinite(w)){x.push(v);y.push(w)}});const n=x.length;N[i][j]=N[j][i]=n;
  if(i===j){R[i][i]=n>1?1:NaN;continue}if(n<3){continue}if(method==='spearman'){x=rankAvg(x).r;y=rankAvg(y).r}const r=dvPearson(x,y);R[i][j]=R[j][i]=r;
  let p=NaN;if(Number.isFinite(r)){if(Math.abs(r)>=1)p=0;else{const t=r*Math.sqrt((n-2)/(1-r*r));p=tP(t,n-2)}}P[i][j]=P[j][i]=p;pairs.push([i,j])}}
 const raw=pairs.map(([i,j])=>P[i][j]),ok=raw.map(Number.isFinite),adj=gcAdjust(raw.filter((_,t)=>ok[t]),adjust==='none'?'none':adjust==='bh'?'bh':'holm');let q=0;const PA=P.map(r=>r.slice());pairs.forEach(([i,j],t)=>{if(ok[t]){PA[i][j]=PA[j][i]=adj[q++]}});return {R,P,PA,N,k}}
/* group summaries for line graphs: mean, SD, SE, t-based 95% CI (R: tapply + qt) */
function dvSummary(v){const x=v.filter(Number.isFinite),n=x.length;if(!n)return {n:0};const m=x.reduce((s,a)=>s+a,0)/n,sd=n>1?Math.sqrt(dvVar(x)):NaN,se=sd/Math.sqrt(n),tc=n>1?xaQt(0.975,n-1):NaN;return {n,mean:m,sd,se,lo:m-tc*se,hi:m+tc*se}}
/* R: scale() by rows or columns */
function dvScale(M,by){const r=M.length,c=r?M[0].length:0;const out=M.map(x=>x.slice());const z=(get,set,len)=>{const v=[];for(let t=0;t<len;t++){const a=get(t);if(Number.isFinite(a))v.push(a)}if(v.length<2){for(let t=0;t<len;t++)set(t,NaN);return}const m=v.reduce((s,a)=>s+a,0)/v.length,sd=Math.sqrt(dvVar(v));for(let t=0;t<len;t++){const a=get(t);set(t,Number.isFinite(a)&&sd>0?(a-m)/sd:sd>0?NaN:0)}};
 if(by==='row')for(let i=0;i<r;i++)z(t=>M[i][t],(t,v)=>out[i][t]=v,c);else if(by==='col')for(let j=0;j<c;j++)z(t=>M[t][j],(t,v)=>out[t][j]=v,r);else if(by==='log')return M.map(x=>x.map(v=>Number.isFinite(v)&&v>=0?Math.log10(v+1):NaN));return out}
/* R: hclust(dist(M), method = "complete" | "average"); returns merge, height and order exactly as hclust() (hcass2) for data without ties */
function dvDist(M){const n=M.length,D=[...Array(n)].map(()=>Array(n).fill(0));for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let s=0,c=0,p=M[i].length;for(let t=0;t<p;t++){const a=M[i][t],b=M[j][t];if(Number.isFinite(a)&&Number.isFinite(b)){s+=(a-b)**2;c++}}D[i][j]=D[j][i]=c?Math.sqrt(s*p/c):NaN}return D}
function dvHclust(D,method='complete'){const n=D.length;if(n<2)return {order:n?[1]:[],merge:[],height:[]};const d=D.map(r=>r.slice()),act=Array(n).fill(true),sz=Array(n).fill(1),ia=[],ib=[],height=[];
 for(let step=0;step<n-1;step++){let best=Infinity,bi=-1,bj=-1;for(let i=0;i<n;i++){if(!act[i])continue;for(let j=i+1;j<n;j++){if(act[j]&&d[i][j]<best){best=d[i][j];bi=i;bj=j}}}if(bi<0){bi=act.indexOf(true);bj=act.indexOf(true,bi+1);best=NaN}
  ia.push(bi+1);ib.push(bj+1);height.push(best);
  for(let k=0;k<n;k++){if(!act[k]||k===bi||k===bj)continue;const v=method==='average'?(sz[bi]*d[bi][k]+sz[bj]*d[bj][k])/(sz[bi]+sz[bj]):Math.max(d[bi][k],d[bj][k]);d[bi][k]=d[k][bi]=v}
  sz[bi]+=sz[bj];act[bj]=false}
 /* hcass2: singletons negative, earlier merges by step number */
 const iia=ia.slice(),iib=ib.slice();for(let i=0;i<n-2;i++){const k=Math.min(ia[i],ib[i]);for(let j=i+1;j<n-1;j++){if(ia[j]===k)iia[j]=-(i+1);if(ib[j]===k)iib[j]=-(i+1)}}
 for(let i=0;i<n-1;i++){iia[i]=-iia[i];iib[i]=-iib[i]}
 for(let i=0;i<n-1;i++){if(iia[i]>0&&iib[i]<0){const t=iia[i];iia[i]=iib[i];iib[i]=t}if(iia[i]>0&&iib[i]>0){const a=Math.min(iia[i],iib[i]),b=Math.max(iia[i],iib[i]);iia[i]=a;iib[i]=b}}
 let ord=[iia[n-2],iib[n-2]];for(let i=n-3;i>=0;i--){const j=ord.indexOf(i+1);if(j>=0)ord.splice(j,1,iia[i],iib[i])}
 return {order:ord.map(v=>-v),merge:iia.map((a,i)=>[a,iib[i]]),height}}
/* validation entry point (cases dv_*) */
function dvValCompute(I,id){
 if(id.startsWith('dv_hist')){const h=fcRun('dataviz',{op:'dvHist',x:I.x,opt:I.rule==='n'?{bins:I.n,unlimited:true}:{rule:I.rule,unlimited:true}}).raw;return {breaks:h.breaks,counts:h.counts,density:h.density}}
 if(id.startsWith('dv_kde')){const bw=dvBwNrd0(I.x);return {bw,dens:fcRun('dataviz',{op:'dvKde',x:I.x,at:I.at,bw:bw}).raw}}
 if(id.startsWith('dv_qq')){const q=fcRun('dataviz',{op:'dvQQ',y:I.y}).raw;return {theo:q.theo,int:q.int,slope:q.slope}}
 if(id.startsWith('dv_lm')){const f=fcRun('dataviz',{op:'dvLm',x:I.x,y:I.y,at:I.at}).raw;return {a:f.a,b:f.b,r2:f.r2,p:f.p,fit:f.band.map(r=>r[1]),lwr:f.band.map(r=>r[2]),upr:f.band.map(r=>r[3])}}
 if(id.startsWith('dv_cor')){const C=fcRun('dataviz',{op:'dvCorMatrix',cols:I.cols,method:I.method,adjust:I.adjust||'none'}).raw,k=C.k,r=[],p=[],pa=[];for(let i=0;i<k;i++)for(let j=i+1;j<k;j++){r.push(C.R[i][j]);p.push(C.P[i][j]);pa.push(C.PA[i][j])}return {r,p,padj:pa}}
 if(id.startsWith('dv_sum')){const out={mean:[],sd:[],se:[],lo:[],hi:[]};I.groups.forEach(g=>{const s=fcRun('dataviz',{op:'dvSummary',v:g}).raw;out.mean.push(s.mean);out.sd.push(s.sd);out.se.push(s.se);out.lo.push(s.lo);out.hi.push(s.hi)});return out}
 if(id.startsWith('dv_scale')){const S=fcRun('dataviz',{op:'dvScale',M:I.M,by:I.by}).raw;return {z:S.flat()}}
 if(id.startsWith('dv_hclust')){const H=fcRun('dataviz',{op:'dvHclust',D:dvDist(I.M),method:I.method}).raw;return {order:H.order,height:H.height}}
 if(id.startsWith('dv_pretty')){return {at:fcRun('dataviz',{op:'dvPretty',lo:I.lo,up:I.hi,n:I.n}).raw}}
 throw new Error('Unknown data visualisation case '+id)}
/*fc-engine:end*/
