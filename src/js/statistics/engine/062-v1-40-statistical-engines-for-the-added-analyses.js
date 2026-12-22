/*fc-engine:begin*/
/* Computation from 062-v1-40-statistical-engines-for-the-added-analyses.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.40: statistical engines for the added analyses ===================== */
/* ---------- distributions ---------- */
function xaQt(p,df){if(p<=0)return -Infinity;if(p>=1)return Infinity;if(!Number.isFinite(df)||df>1e7)return qnormAcc(p);let x=qnormAcc(p);if(df<3)x=Math.max(-1e3,Math.min(1e3,x*1.5));
 for(let i=0;i<100;i++){const f=tCDF(x,df)-p,d=Math.exp(logGamma((df+1)/2)-logGamma(df/2)-0.5*Math.log(df*Math.PI)-(df+1)/2*Math.log1p(x*x/df));const st=f/d;x-=Math.max(-5,Math.min(5,st));if(Math.abs(st)<1e-13*Math.max(1,Math.abs(x)))break}return x}
function xaQf(p,d1,d2){/* upper-tail quantile: x with P(F > x) = p */let lo=0,hi=1;while(fSurv(hi,d1,d2)>p)hi*=2;for(let i=0;i<200;i++){const m=(lo+hi)/2;if(fSurv(m,d1,d2)>p)lo=m;else hi=m;if(hi-lo<1e-14*hi)break}return (lo+hi)/2}
function xaQchisq(p,df){/* upper-tail */let lo=0,hi=Math.max(1,df);while(chiSurvival(hi,df)>p)hi*=2;for(let i=0;i<200;i++){const m=(lo+hi)/2;if(chiSurvival(m,df)>p)lo=m;else hi=m;if(hi-lo<1e-14*hi)break}return (lo+hi)/2}
function xaDigamma(x){let r=0;while(x<12){r-=1/x;x+=1}const f=1/(x*x);return r+Math.log(x)-0.5/x-f*(1/12-f*(1/120-f*(1/252-f*(1/240-f*(1/132)))))}
function xaTrigamma(x){let r=0;while(x<12){r+=1/(x*x);x+=1}const f=1/(x*x);return r+1/x+f/2+f/x*(1/6-f*(1/30-f*(1/42-f*(1/30))))}
function xaLchoose(n,k){return logGamma(n+1)-logGamma(k+1)-logGamma(n-k+1)}
function xaDbinomLog(y,m,p){if(p<=0)return y===0?0:-Infinity;if(p>=1)return y===m?0:-Infinity;return xaLchoose(m,y)+y*Math.log(p)+(m-y)*Math.log1p(-p)}
function xaDpoisLog(y,mu){if(mu<=0)return y===0?0:-Infinity;return y*Math.log(mu)-mu-logGamma(y+1)}
function xaDnbinomLog(y,th,mu){return logGamma(th+y)-logGamma(th)-logGamma(y+1)+th*Math.log(th/(th+mu))+(y>0?y*Math.log(mu/(th+mu)):0)}
/* non-central t (R pnt, AS 243 / Lenth 1989) — upper tail when lower=false */
function xaPnt(t,df,ncp,lower=true){if(ncp===0)return lower?tCDF(t,df):1-tCDF(t,df);if(!Number.isFinite(t))return (t<0)===lower?0:1;let tt,del,neg=false;if(t>=0){tt=t;del=ncp}else{if(ncp>40&&lower)return 0;neg=true;tt=-t;del=-ncp}
 if(df>4e5||del*del>2*Math.LN2*1021){const s=1/(4*df);const z=(tt*(1-s)-del)/Math.sqrt(1+tt*tt*2*s);return pnormAcc(z,0,1,lower!==neg)}
 let x=t*t;const rxb0=df/(x+df);x=x/(x+df);let tnc;
 if(x>0){const lambda=del*del;let p=0.5*Math.exp(-0.5*lambda);if(p===0)return lower!==neg?0:1;let q=Math.sqrt(2/Math.PI)*p*del,s=0.5-p;if(s<1e-7)s=-0.5*Math.expm1(-0.5*lambda);let a=0.5;const b=0.5*df;const rxb=Math.pow(rxb0,b),albeta=0.5*Math.log(Math.PI)+logGamma(b)-logGamma(0.5+b);
  let xodd=ibeta(x,a,b),godd=2*rxb*Math.exp(a*Math.log(x)-albeta),tn=b*x,xeven=tn<2.22e-16?tn:1-rxb,geven=tn*rxb;tnc=p*xodd+q*xeven;
  for(let it=1;it<=1000;it++){a+=1;xodd-=godd;xeven-=geven;godd*=x*(a+b-1)/a;geven*=x*(a+b-0.5)/(a+0.5);p*=lambda/(2*it);q*=lambda/(2*it+1);tnc+=p*xodd+q*xeven;s-=p;if(s<-1e-10)break;if(s<=0&&it>1)break;const errbd=2*s*(xodd-godd);if(Math.abs(errbd)<1e-12)break}}else tnc=0;
 tnc+=pnormAcc(-del);const lo=lower!==neg;const v=Math.min(tnc,1);return lo?v:1-v}
/* non-central F via non-central beta (R pnbeta, AS 226 + R changes) */
function xaPnbeta(x,a,b,ncp){if(x<=0)return 0;if(x>=1)return 1;const c=ncp/2,x0=Math.floor(Math.max(c-7*Math.sqrt(c),0)),a0=a+x0,lbeta=logGamma(a0)+logGamma(b)-logGamma(a0+b);let temp=ibeta(x,a0,b);
 let gx=Math.exp(a0*Math.log(x)+b*Math.log1p(-x)-lbeta-Math.log(a0)),q=a0>a?Math.exp(-c+x0*Math.log(c)-logGamma(x0+1)):Math.exp(-c),sumq=1-q,ans=q*temp,j=x0,errbd;
 do{j++;temp-=gx;gx*=x*(a+b+j-1)/(a+j);q*=c/j;sumq-=q;ans+=temp*q;errbd=(temp-gx)*sumq}while(errbd>1e-9&&j<10000+x0);return ans}
function xaPnf(x,d1,d2,ncp,lower=true){if(x<=0)return lower?0:1;if(ncp===0)return lower?1-fSurv(x,d1,d2):fSurv(x,d1,d2);const y=d1/d2*x,v=xaPnbeta(y/(1+y),d1/2,d2/2,ncp);return lower?v:1-v}
function xaRoot(f,lo,hi,tol=1e-12){let flo=f(lo),fhi=f(hi);let k=0;while(flo*fhi>0&&k++<60){hi*=2;fhi=f(hi)}if(flo*fhi>0)return NaN;for(let i=0;i<300;i++){const m=(lo+hi)/2,fm=f(m);if(fm===0)return m;if(flo*fm<0){hi=m;fhi=fm}else{lo=m;flo=fm}if(hi-lo<tol*Math.max(1,Math.abs(m)))break}return (lo+hi)/2}
/* ---------- linear algebra ---------- */
function xaInv(A){const n=A.length,M=A.map((r,i)=>[...r,...Array.from({length:n},(_,j)=>i===j?1:0)]);for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;if(Math.abs(M[p][c])<1e-12*Math.max(1,...A.map(r=>Math.abs(r[c]))))return null;[M[c],M[p]]=[M[p],M[c]];const d=M[c][c];for(let j=0;j<2*n;j++)M[c][j]/=d;for(let r=0;r<n;r++)if(r!==c){const f=M[r][c];if(f)for(let j=0;j<2*n;j++)M[r][j]-=f*M[c][j]}}return M.map(r=>r.slice(n))}
function xaQuad(L,V){let s=0;for(let i=0;i<L.length;i++){if(!L[i])continue;for(let j=0;j<L.length;j++)s+=L[i]*V[i][j]*L[j]}return s}
/* ---------- GLM engine ---------- */
const XA_FAM={
 gaussian:{link:'identity',linv:e=>e,dmu:()=>1,var:()=>1,dev:(y,mu,m)=>(y-mu)**2*m,valid:()=>true},
 poisson:{link:'log',linv:e=>Math.exp(e),dmu:mu=>mu,var:mu=>mu,dev:(y,mu)=>2*((y>0?y*Math.log(y/mu):0)-(y-mu))},
 binomial:{link:'logit',linv:e=>1/(1+Math.exp(-e)),dmu:mu=>mu*(1-mu),var:mu=>mu*(1-mu),dev:(y,mu,m)=>2*m*((y>0?y*Math.log(y/mu):0)+(y<1?(1-y)*Math.log((1-y)/(1-mu)):0))},
 nbinom:{link:'log',linv:e=>Math.exp(e),dmu:mu=>mu,var:(mu,th)=>mu+mu*mu/th,dev:(y,mu,m,th)=>2*((y>0?y*Math.log(y/mu):0)-(y+th)*Math.log((y+th)/(mu+th)))}};
const XA_LINK={logit:{f:p=>Math.log(p/(1-p)),inv:e=>1/(1+Math.exp(-e)),d:mu=>mu*(1-mu)},probit:{f:p=>qnormAcc(p),inv:e=>pnormAcc(e),d:mu=>{const e=qnormAcc(mu);return Math.exp(-e*e/2)/Math.sqrt(2*Math.PI)}},cloglog:{f:p=>Math.log(-Math.log(1-p)),inv:e=>-Math.expm1(-Math.exp(e)),d:mu=>-(1-mu)*Math.log(1-mu)}};
/* data: y (for binomial: proportion), m (binomial trials / prior weights), X (rows), offset. fam: gaussian|poisson|binomial|nbinom; link for binomial: logit|probit|cloglog; th: NB theta (fixed) */
function xaIRLS(y,X,o){const n=y.length,p=X[0]?X[0].length:0,fam=o.fam,m=o.m||Array(n).fill(1),off=o.offset||Array(n).fill(0),th=o.th;
 const L=fam==='binomial'?XA_LINK[o.link||'logit']:null;const linv=L?L.inv:XA_FAM[fam].linv,dmu=L?L.d:XA_FAM[fam].dmu,vf=XA_FAM[fam].var;
 let eta=o.etastart?o.etastart.slice():y.map((v,i)=>{let mu=fam==='binomial'?(m[i]*v+0.5)/(m[i]+1):fam==='gaussian'?v:Math.max(v,0)+0.1;return (L?L.f(mu):fam==='gaussian'?mu:Math.log(mu))-off[i]+off[i]});
 if(!o.etastart&&fam!=='gaussian')eta=eta.map((e,i)=>e);let beta=Array(p).fill(0),dev=Infinity,conv=false,it=0,XtWXi=null;
 for(it=1;it<=100;it++){const A=Array.from({length:p},()=>Array(p).fill(0)),b=Array(p).fill(0);
  for(let i=0;i<n;i++){const mu=fam==='gaussian'?eta[i]:linv(eta[i]),d=fam==='gaussian'?1:dmu(Math.min(Math.max(mu,1e-300),fam==='binomial'?1-1e-16:Infinity)),v=fam==='gaussian'?1:vf(mu,th);const w=m[i]*(fam==='gaussian'?1:d*d/Math.max(v,1e-300)),z=eta[i]-off[i]+(y[i]-mu)/(fam==='gaussian'?1:d);if(!(w>0))continue;const xi=X[i];for(let r=0;r<p;r++){const wx=w*xi[r];b[r]+=wx*z;for(let c=r;c<p;c++)A[r][c]+=wx*xi[c]}}
  for(let r=0;r<p;r++)for(let c=0;c<r;c++)A[r][c]=A[c][r];const Ai=xaInv(A);/* v1.61: say plainly when the outcome is perfectly separated, instead of blaming the terms */if(!Ai&&fam==='binomial'&&it>0&&Math.max(...eta.map(Math.abs))>15)return {error:'Complete separation: the predictors divide the outcomes perfectly (every 0 on one side, every 1 on the other), so the effects are infinitely large and cannot be estimated. R gives huge estimates with the warning “fitted probabilities numerically 0 or 1 occurred”. Remove or merge the predictor that separates the groups, or use a penalised (Firth) regression.'};if(!Ai)return {error:'Some effects cannot be estimated: two or more terms carry the same information (for example a factor-level combination with no observations, or a covariate that is a copy of another).'};XtWXi=Ai;
  const nb=Ai.map(r=>r.reduce((s,v,j)=>s+v*b[j],0));let nd=0;const ne=X.map((xi,i)=>xi.reduce((s,v,j)=>s+v*nb[j],0)+off[i]);
  for(let i=0;i<n;i++){const mu=fam==='gaussian'?ne[i]:linv(ne[i]);nd+=XA_FAM[fam].dev(y[i],mu,m[i],th)*(fam==='gaussian'||fam==='binomial'?1:m[i])}
  beta=nb;eta=ne;if(fam==='gaussian'){dev=nd;conv=true;break}if(Math.abs(nd-dev)/(Math.abs(nd)+0.1)<1e-12){dev=nd;conv=true;break}dev=nd}
 const mu=eta.map(e=>fam==='gaussian'?e:linv(e));return {beta,XtWXi,eta,mu,dev,conv,iter:it}}
function xaThetaML(y,mu,w,t0){const n=y.length;let th=t0||n/y.reduce((s,v,i)=>s+w[i]*(v/mu[i]-1)**2,0);if(!(th>0)||!Number.isFinite(th))th=1;
 for(let it=0;it<200;it++){let sc=0,inf=0;for(let i=0;i<n;i++){sc+=w[i]*(xaDigamma(th+y[i])-xaDigamma(th)+Math.log(th)+1-Math.log(th+mu[i])-(y[i]+th)/(mu[i]+th));inf+=w[i]*(-xaTrigamma(th+y[i])+xaTrigamma(th)-1/th+2/(mu[i]+th)-(y[i]+th)/(mu[i]+th)**2)}
  let del=sc/inf;let nt=th+del;if(!Number.isFinite(nt)||nt>1e8||(inf<=0&&sc>0))return {th:1e8,se:NaN,inf:true};if(nt<=0)nt=th/2;if(Math.abs(nt-th)<1e-12*th){th=nt;return {th,se:Math.sqrt(1/inf)}}th=nt}return {th,se:NaN,noconv:true}}
function xaLogLik(fam,y,mu,m,th,sig2){const n=y.length;let l=0;if(fam==='gaussian'){const rss=y.reduce((s,v,i)=>s+(v-mu[i])**2,0);return -n/2*(Math.log(2*Math.PI*rss/n)+1)}
 for(let i=0;i<n;i++){if(fam==='poisson'||(fam==='nbinom'&&th>=1e8))l+=xaDpoisLog(y[i],mu[i]);else if(fam==='nbinom')l+=xaDnbinomLog(y[i],th,mu[i]);else l+=xaDbinomLog(Math.round(y[i]*m[i]),Math.round(m[i]),mu[i])}return l}
/* full fit: returns coefficients, dispersion, deviance, logLik, AIC etc. */
function xaFit(y,X,o){const n=y.length,p=X[0].length,fam=o.fam,m=o.m||Array(n).fill(1);let th=null,thSE=null,r;
 if(fam==='nbinom'&&o.thFixed){th=o.thFixed;r=xaIRLS(y,X,{...o,th})}
 else if(fam==='nbinom'){let rp=xaIRLS(y,X,{...o,fam:'poisson'});if(rp.error)return rp;let T=xaThetaML(y,rp.mu,m);th=T.th;let ll0=-Infinity;
  for(let k=0;k<200;k++){r=xaIRLS(y,X,{...o,th,etastart:rp.eta});if(r.error)return r;const T2=xaThetaML(y,r.mu,m,th);const ll=xaLogLik('nbinom',y,r.mu,m,T2.th);const dth=Math.abs(T2.th-th)/th;th=T2.th;thSE=T2.se;rp=r;if(T2.inf)break;if(dth<1e-11&&Math.abs(ll-ll0)<1e-11){break}ll0=ll}
  r=xaIRLS(y,X,{...o,th,etastart:r.eta})}else r=xaIRLS(y,X,o);if(r.error)return r;
 const df=n-p,pear=y.reduce((s,v,i)=>s+(fam==='gaussian'?(v-r.mu[i])**2:m[i]*(v-r.mu[i])**2/XA_FAM[fam].var(r.mu[i],th)),0);
 const disp=fam==='gaussian'?pear/df:1;const V=r.XtWXi.map(row=>row.map(v=>v*disp));const se=V.map((row,i)=>Math.sqrt(row[i]));
 const ll=xaLogLik(fam,y,r.mu,m,th);const k=p+(fam==='gaussian'||fam==='nbinom'?1:0);
 const stat=r.beta.map((b,i)=>b/se[i]),pv=stat.map(z=>fam==='gaussian'?2*(1-tCDF(Math.abs(z),df)):2*pnormAcc(-Math.abs(z)));
 return {thInf:fam==='nbinom'&&th>=1e8,fam,link:fam==='binomial'?(o.link||'logit'):XA_FAM[fam].link,n,p,df,beta:r.beta,se,stat,pv,V,disp,dev:r.dev,ll,aic:-2*ll+2*k,pearson:pear,th,thSE,mu:r.mu,eta:r.eta,conv:r.conv,iter:r.iter,y,m}}
/* ---------- design matrices (R model.matrix conventions) ---------- */
/* vars: {name:{type:'factor',levels,idx[]} | {type:'num',x[]}}; terms: [['A'],['B'],['A','B'],['x']]; contr: 'treatment'|'sum' */
function xaCoding(v,contr){if(v.type==='num')return {names:[''],rows:v.x.map(x=>[x])};const k=v.levels.length;if(contr==='sum'){const C=v.levels.map((_,i)=>Array.from({length:k-1},(_,j)=>i===j?1:i===k-1?-1:0));return {names:Array.from({length:k-1},(_,j)=>String(j+1)),rows:v.idx.map(i=>C[i])}}
 return {names:v.levels.slice(1),rows:v.idx.map(i=>Array.from({length:k-1},(_,j)=>i===j+1?1:0))}}
function xaDesign(vars,terms,n,contr='treatment'){const cols=[{name:'(Intercept)',term:-1,x:Array(n).fill(1)}];
 terms.forEach((t,ti)=>{const cods=t.map(v=>({v,c:xaCoding(vars[v],contr)}));/* first variable varies fastest */let combos=[[]];cods.forEach(({v,c})=>{const nc=[];c.names.forEach((nm,j)=>combos.forEach(cb=>nc.push([...cb,{v,j,nm}])));combos=nc});
  combos.forEach(cb=>{cols.push({name:cb.map(e=>e.v+e.nm).join(':'),term:ti,x:Array.from({length:n},(_,i)=>cb.reduce((s,e)=>s*xaCoding(vars[e.v],contr).rows[i][e.j],1))})})});
 return {names:cols.map(c=>c.name),term:cols.map(c=>c.term),X:Array.from({length:n},(_,i)=>cols.map(c=>c.x[i]))}}
/* faster coding cache */
function xaDesignFast(vars,terms,n,contr='treatment'){const cache={};const cod=v=>cache[v]||(cache[v]=xaCoding(vars[v],contr));const names=['(Intercept)'],termOf=[-1],getters=[i=>1];
 terms.forEach((t,ti)=>{let combos=[[]];t.forEach(v=>{const c=cod(v),nc=[];c.names.forEach((nm,j)=>combos.forEach(cb=>nc.push([...cb,{v,j,nm}])));combos=nc});combos.forEach(cb=>{names.push(cb.map(e=>e.v+e.nm).join(':'));termOf.push(ti);getters.push(i=>cb.reduce((s,e)=>s*cod(e.v).rows[i][e.j],1))})});
 return {names,term:termOf,X:Array.from({length:n},(_,i)=>getters.map(g=>g(i)))}}
function xaTermName(t){return t.join(':')}
/* is term a contained in term b (all variables of a in b) */
function xaContains(b,a){return a.every(v=>b.includes(v))&&b.length>a.length}
/* Type II / III tests. Returns rows {term, df, stat (F or LR chisq), p, ss?} */
function xaTests(model,type){const {y,vars,terms,n}=model;let o=model.o;const fam=o.fam,rows=[];
 /* negative binomial: theta held at the full model's estimate in all compared models (as car::Anova) */
 if(fam==='nbinom'){const F=xaFitModel(model,type===3?'sum':'treatment');if(F.error)return {error:F.error};o={...o,thFixed:F.th}}
 const fitT=(ts,contr,dropTerm)=>{const D=xaDesignFast(vars,ts,n,contr);let X=D.X;if(dropTerm!=null){const keep=D.term.map(t=>t!==dropTerm);X=X.map(r=>r.filter((_,j)=>keep[j]))}return {f:xaFit(y,X,o),p:X[0].length}};
 if(type===3){const full=fitT(terms,'sum');if(full.f.error)return {error:full.f.error};terms.forEach((t,ti)=>{const red=fitT(terms,'sum',ti);rows.push(xaTestRow(fam,xaTermName(t),full,red))});return {rows,full:full.f}}
 const fullT=fitT(terms,'treatment');if(fullT.f.error)return {error:fullT.f.error};
 terms.forEach((t,ti)=>{const base=terms.filter(u=>!xaContains(u,t));const withT=fitT(base,'treatment'),without=fitT(base.filter(u=>u!==t),'treatment');rows.push(xaTestRow(fam,xaTermName(t),withT,without,fullT))});return {rows,full:fullT.f}}
function xaTestRow(fam,name,big,small,full){const df=big.p-small.p;if(fam==='gaussian'){const F0=full||big;const rssB=big.f.dev,rssS=small.f.dev,ss=rssS-rssB,ms=ss/df,mse=F0.f.dev/F0.f.df,F=ms/mse;return {term:name,df,ss,ms,stat:F,df2:F0.f.df,p:fSurv(F,df,F0.f.df)}}
 const lr=2*(big.f.ll-small.f.ll);return {term:name,df,stat:lr,p:chiSurvival(Math.max(lr,0),df)}}
/* estimated marginal means for one factor (other factors averaged with equal weights, covariates at their mean) */
function xaEMM(model,fit,fac){const {vars,terms,n}=model;const facs=Object.keys(vars).filter(k=>vars[k].type==='factor'&&terms.some(t=>t.includes(k)));const others=facs.filter(f=>f!==fac);
 const grid=[[]];let G=[{}];others.forEach(f=>{const ng=[];vars[f].levels.forEach((_,li)=>G.forEach(g=>ng.push({...g,[f]:li})));G=ng});
 const means={};Object.keys(vars).forEach(k=>{if(vars[k].type==='num')means[k]=vars[k].x.reduce((s,v)=>s+v,0)/vars[k].x.length});
 const rowFor=(assign)=>{const tv={};Object.keys(vars).forEach(k=>{tv[k]=vars[k].type==='num'?{type:'num',x:[means[k]]}:{type:'factor',levels:vars[k].levels,idx:[assign[k]]}});return xaDesignFast(tv,terms,1,'treatment').X[0]};
 const lev=vars[fac].levels,Ls=lev.map((_,li)=>{const acc=Array(fit.p).fill(0);G.forEach(g=>{const r=rowFor({...g,[fac]:li});r.forEach((v,j)=>acc[j]+=v/G.length)});return acc});
 const est=Ls.map(L=>L.reduce((s,v,j)=>s+v*fit.beta[j],0)),se=Ls.map(L=>Math.sqrt(xaQuad(L,fit.V)));const gauss=fit.fam==='gaussian',crit=gauss?xaQt(0.975,fit.df):qnormAcc(0.975);
 const inv=fit.fam==='gaussian'?(e=>e):fit.fam==='binomial'?XA_LINK[fit.link].inv:Math.exp;
 const emm=lev.map((l,i)=>({level:l,est:est[i],se:se[i],lo:est[i]-crit*se[i],hi:est[i]+crit*se[i],resp:inv(est[i]),rlo:inv(est[i]-crit*se[i]),rhi:inv(est[i]+crit*se[i])}));
 const pairs=[];const k=lev.length;for(let i=0;i<k;i++)for(let j=i+1;j<k;j++){const L=Ls[i].map((v,q)=>v-Ls[j][q]),d=est[i]-est[j],s=Math.sqrt(xaQuad(L,fit.V)),t=d/s;const pt=k>2?ptukeyR(Math.abs(t)*Math.SQRT2,1,k,gauss?fit.df:1e9,false):(gauss?2*(1-tCDF(Math.abs(t),fit.df)):2*pnormAcc(-Math.abs(t)));pairs.push({a:lev[i],b:lev[j],diff:d,se:s,stat:t,p:pt,ratio:fit.fam==='gaussian'?null:Math.exp(d)})}
 const inter=terms.some(t=>t.length>1&&t.includes(fac));return {fac,emm,pairs,df:gauss?fit.df:Infinity,inter}}
/* ---------- 13. dose–response (probit / logit, Abbott, Finney fiducial limits) ---------- */
/* rows: [{dose, n, dead}] ; opt: {link, log:'log10'|'ln'|'none', abbott:'auto'|'none'|number(0-1), het:'auto'|'always'|'never', ps:[0.1,0.5,0.9], conf:0.95} */
function drFit(rows,opt={}){const link=opt.link||'probit',L=XA_LINK[link],ps=opt.ps||[0.1,0.5,0.9],conf=opt.conf||0.95;
 const tr=opt.log==='none'?(d=>d):opt.log==='ln'?Math.log:Math.log10,untr=opt.log==='none'?(x=>x):opt.log==='ln'?Math.exp:(x=>Math.pow(10,x));
 const ctrl=rows.filter(r=>r.dose===0),trt=rows.filter(r=>r.dose>0);if(trt.length<3)return {error:'At least three non-zero doses (or rows) are needed.'};
 if(opt.log!=='none'&&rows.some(r=>r.dose<0))return {error:'Doses must not be negative.'};
 let pc=0;const cn=ctrl.reduce((s,r)=>s+r.n,0),cd=ctrl.reduce((s,r)=>s+r.dead,0);if(typeof opt.abbott==='number')pc=opt.abbott;else if(opt.abbott!=='none'&&cn>0)pc=cd/cn;
 const y=trt.map(r=>{const p=r.dead/r.n;return pc>0?Math.max(0,(p-pc)/(1-pc)):p}),m=trt.map(r=>r.n),xd=trt.map(r=>tr(r.dose));
 if(y.every(v=>v===0)||y.every(v=>v===1))return {error:'All doses show the same response (0% or 100%), so no curve can be fitted.'};
 const f=xaFit(y,xd.map(x=>[1,x]),{fam:'binomial',link,m});if(f.error)return f;const [a,b]=f.beta,V0=f.XtWXi||f.V;
 const k=trt.length,df=k-2,X2=f.pearson,pHet=df>0?chiSurvival(X2,df):NaN;const useH=opt.het==='always'?true:opt.het==='never'?false:(df>0&&pHet<0.05);const h=useH?X2/df:1;
 const V=f.V.map(r=>r.map(v=>v*h)),crit=useH?xaQt(1-(1-conf)/2,df):qnormAcc(1-(1-conf)/2);const se=[Math.sqrt(V[0][0]),Math.sqrt(V[1][1])];
 const g=crit*crit*V[1][1]/(b*b);
 const lc=ps.map(pp=>{const eta=L.f(pp),xp=(eta-a)/b;/* Fieller */const A=b*b-crit*crit*V[1][1],B=2*(b*(a-eta)-crit*crit*V[0][1]),C=(a-eta)**2-crit*crit*V[0][0];let lo=NaN,hi=NaN;if(A>0){const disc=B*B-4*A*C;if(disc>=0){const r1=(-B-Math.sqrt(disc))/(2*A),r2=(-B+Math.sqrt(disc))/(2*A);lo=Math.min(r1,r2);hi=Math.max(r1,r2)}}
  const seX=Math.sqrt((V[0][0]+2*xp*V[0][1]+xp*xp*V[1][1]))/Math.abs(b);/* delta method, as MASS::dose.p */return {p:pp,x:xp,dose:untr(xp),xlo:lo,xhi:hi,lo:untr(lo),hi:untr(hi),seX,dlo:untr(xp-crit*seX),dhi:untr(xp+crit*seX)}});
 const fitted=xd.map(x=>L.inv(a+b*x)),resid=y.map((v,i)=>(v-fitted[i])/Math.sqrt(fitted[i]*(1-fitted[i])/m[i]));
 return {link,a,b,se,z:[a/se[0],b/se[1]],pz:[2*pnormAcc(-Math.abs(a/se[0])),2*pnormAcc(-Math.abs(b/se[1]))],dev:f.dev,X2,df,pHet,useH,h,g,crit,lc,pc,cn,cd,ctrl:ctrl.length,trt,y,xd,fitted,resid,logName:opt.log||'log10',conf,V}}
/* ---------- 14. Kaplan–Meier and log-rank (survival::survfit / survdiff) ---------- */
function kmFit(time,status,conf=0.95){const idx=time.map((_,i)=>i).sort((a,b)=>time[a]-time[b]);const z=qnormAcc(1-(1-conf)/2);const T=[];let i=0,nrisk=time.length,S=1,gw=0;
 while(i<idx.length){const t=time[idx[i]];let d=0,c=0;while(i<idx.length&&time[idx[i]]===t){if(status[idx[i]])d++;else c++;i++}if(d>0){S*=1-d/nrisk;gw+=nrisk>d?d/(nrisk*(nrisk-d)):NaN}const se=Math.sqrt(gw);
  T.push({t,n:nrisk,d,c,S,seLog:d>0||T.length?se:0,se:S*se,lo:S>0&&Number.isFinite(se)?S*Math.exp(-z*se):NaN,hi:S>0&&Number.isFinite(se)?Math.min(1,S*Math.exp(z*se)):NaN});nrisk-=d+c}
 const med=kmQuant(T,'S',0.5),medLo=kmQuant(T,'lo',0.5),medHi=kmQuant(T,'hi',0.5);return {T,n:time.length,events:status.reduce((s,v)=>s+(v?1:0),0),median:med,medLo,medHi}}
function kmQuant(T,key,p){const tol=Math.sqrt(2.220446e-16),q=1-p;for(let i=0;i<T.length;i++){const v=T[i][key];if(!Number.isFinite(v))continue;if(v<=q+tol){if(Math.abs(v-q)<tol){for(let j=i+1;j<T.length;j++){const w=T[j][key];if(Number.isFinite(w)&&w<v-tol)return (T[i].t+T[j].t)/2}return (T[i].t+T[T.length-1].t)/2}return T[i].t}}return NaN}
function kmAt(fit,t){let S=1,lo=1,hi=1,n=fit.n;for(const r of fit.T){if(r.t>t)break;S=r.S;lo=r.lo;hi=r.hi;n=r.n-r.d-r.c}return {S,lo,hi,nrisk:n}}
function survDiff(time,status,group,rho=0){const levels=mmSortLevels(group),k=levels.length,gi=group.map(g=>levels.indexOf(g));const ut=[...new Set(time.filter((_,i)=>status[i]))].sort((a,b)=>a-b);
 const O=Array(k).fill(0),E=Array(k).fill(0),V=Array.from({length:k},()=>Array(k).fill(0)),Ou=Array(k).fill(0),Eu=Array(k).fill(0);let km=1;
 for(const t of ut){const nr=Array(k).fill(0),dd=Array(k).fill(0);for(let i=0;i<time.length;i++){if(time[i]>=t)nr[gi[i]]++;if(time[i]===t&&status[i])dd[gi[i]]++}const N=nr.reduce((s,v)=>s+v,0),D=dd.reduce((s,v)=>s+v,0);const w=Math.pow(km,rho);
  for(let g=0;g<k;g++){const e=D*nr[g]/N;O[g]+=w*dd[g];E[g]+=w*e;Ou[g]+=dd[g];Eu[g]+=e;if(N>1){for(let h=0;h<k;h++)V[g][h]+=w*w*D*(N-D)/(N*N*(N-1))*nr[g]*((g===h?N:0)-nr[h])}}km*=1-D/N}
 const df=k-1,u=O.map((o,g)=>o-E[g]).slice(0,df),Vs=V.slice(0,df).map(r=>r.slice(0,df)),Vi=xaInv(Vs);const chisq=Vi?xaQuad(u,Vi):NaN;
 return {levels,n:levels.map((_,g)=>gi.filter(x=>x===g).length),O,E,V,chisq,df,p:chiSurvival(chisq,df),rho}}
/* ---------- 16. power and sample size (R power.t.test, power.anova.test, power.prop.test; pwr::pwr.r.test) ---------- */
function pwT(o){const ts=o.type==='two'?2:1,side=o.alt==='one'?1:2,sd=o.sd||1,a=o.sig||0.05;const pw=(n,delta)=>{const nu=(n-1)*ts;return xaPnt(xaQt(1-a/side,nu),nu,Math.sqrt(n/ts)*Math.abs(delta)/sd,false)};
 if(o.solve==='n')return {n:xaRoot(n=>pw(n,o.delta)-o.power,2,1e7,1e-13),pw};if(o.solve==='delta')return {delta:xaRoot(d=>pw(o.n,d)-o.power,sd*1e-7,sd*1e7,1e-13),pw};return {power:pw(o.n,o.delta),pw}}
function pwAnova(o){const k=o.groups,a=o.sig||0.05;const pw=(n,bv)=>{const lambda=(k-1)*n*(bv/o.wv);const d2=(n-1)*k;return xaPnf(xaQf(a,k-1,d2),k-1,d2,lambda,false)};
 if(o.solve==='n')return {n:xaRoot(n=>pw(n,o.bv)-o.power,2,1e5,1e-13),pw};if(o.solve==='bv')return {bv:xaRoot(b=>pw(o.n,b)-o.power,o.wv*1e-7,o.wv*1e7,1e-13),pw};return {power:pw(o.n,o.bv),pw}}
function pwProp(o){const side=o.alt==='one'?1:2,a=o.sig||0.05;const pw=(n,p1,p2)=>{const qu=qnormAcc(1-a/side);return pnormAcc((Math.sqrt(n*Math.abs(p1-p2)**2)-qu*Math.sqrt((p1+p2)*(1-p1+1-p2)/2))/Math.sqrt(p1*(1-p1)+p2*(1-p2)))};
 if(o.solve==='n')return {n:xaRoot(n=>pw(n,o.p1,o.p2)-o.power,2,1e7,1e-13),pw};if(o.solve==='p2')return {p2:xaRoot(p=>pw(o.n,o.p1,p)-o.power,o.p1,1-1e-10,1e-13),pw};return {power:pw(o.n,o.p1,o.p2),pw}}
function pwR(o){const a=o.sig||0.05,two=o.alt!=='one';const pw=(n,r)=>{const ttt=xaQt(1-a/(two?2:1),n-2),rc=Math.sqrt(ttt*ttt/(ttt*ttt+n-2)),zr=Math.atanh(r)+r/(2*(n-1)),zrc=Math.atanh(rc);return two?pnormAcc((zr-zrc)*Math.sqrt(n-3))+pnormAcc((-zr-zrc)*Math.sqrt(n-3)):pnormAcc((zr-zrc)*Math.sqrt(n-3))};
 if(o.solve==='n')return {n:xaRoot(n=>pw(n,o.r)-o.power,4+1e-10,1e9,1e-13),pw};if(o.solve==='r')return {r:xaRoot(r=>pw(o.n,r)-o.power,1e-10,1-1e-10,1e-13),pw};return {power:pw(o.n,o.r),pw}}
/* ---------- 17. circular statistics (as R package circular 0.5) ---------- */
function ciA1inv(x){return x>=0&&x<0.53?2*x+x**3+5*x**5/6:x<0.85?-0.4+1.39*x+0.43/(1-x):1/(x**3-4*x*x+3*x)}
function ciDesc(rad,conf=0.95){const n=rad.length,C=rad.reduce((s,a)=>s+Math.cos(a),0),S=rad.reduce((s,a)=>s+Math.sin(a),0),R=Math.hypot(C,S),rbar=R/n,mu=Math.atan2(S,C);
 const z=n*rbar*rbar;let p=Math.exp(-z);const tmp=n<50?1+(2*z-z*z)/(4*n)-(24*z-132*z*z+76*z**3-9*z**4)/(288*n*n):1;p=Math.min(Math.max(p*tmp,0),1);
 const V=rad.reduce((s,a)=>s+Math.cos(a-mu),0)/n,kappa=V>0?ciA1inv(V):0;
 /* Zar (2010) eq. 26.24/26.25 confidence interval of the mean direction */const chi=xaQchisq(1-conf,1);let delta=NaN;if(rbar<=0.9&&rbar>Math.sqrt(chi/(2*n))){const v=Math.sqrt(2*n*(2*R*R-n*chi)/(4*n-chi))/R;if(v<=1)delta=Math.acos(v)}else if(rbar>0.9){const v=Math.sqrt(n*n-(n*n-R*R)*Math.exp(chi/n))/R;if(v<=1)delta=Math.acos(v)}
 return {n,mu:((mu%(2*Math.PI))+2*Math.PI)%(2*Math.PI),rbar,R,z,p,circVar:1-rbar,circSD:Math.sqrt(-2*Math.log(rbar)),angDev:Math.sqrt(2*(1-rbar)),kappa,delta}}
function ciWatsonWilliams(groups){const all=groups.flat(),n=all.length,k=groups.length,ns=groups.map(g=>g.length),rb=g=>Math.hypot(g.reduce((s,a)=>s+Math.cos(a),0),g.reduce((s,a)=>s+Math.sin(a),0))/g.length;
 const kap=x=>{const m=Math.atan2(x.reduce((s,a)=>s+Math.sin(a),0),x.reduce((s,a)=>s+Math.cos(a),0)),V=x.reduce((s,a)=>s+Math.cos(a-m),0)/x.length;return V>0?ciA1inv(V):0};
 const kall=kap(all),g=1+3/(8*kall),sRi=groups.reduce((s,x,i)=>s+rb(x)*ns[i],0),R=rb(all)*n,F=g*((n-k)*(sRi-R))/((k-1)*(n-sRi));return {F,df1:k-1,df2:n-k,p:fSurv(F,k-1,n-k),kappa:kall,kappas:groups.map(kap),rbar:rb(all)}}
/* ---------- 18. McNemar ---------- */
/* table [[a,b],[c,d]]: rows = before/test 1 (yes,no), cols = after/test 2 (yes,no); discordant b, c */
function mcNemar(t){const b=t[0][1],c=t[1][0],nd=b+c;if(!nd)return {error:'There are no discordant pairs (b = c = 0): every pair agrees, so the test has nothing to compare.'};const chi=nd?(Math.abs(b-c)-1)**2/nd:NaN,chiU=nd?(b-c)**2/nd:NaN;const ex=nd?tgBinom(b,nd,0.5):{p:NaN,lo:NaN,hi:NaN};
 const or=c?b/c:Infinity,orLo=ex.lo/(1-ex.lo),orHi=ex.hi<1?ex.hi/(1-ex.hi):Infinity;const n=t[0][0]+b+c+t[1][1];
 return {b,c,n,chi,p:nd?chiSurvival(chi,1):NaN,chiU,pU:nd?chiSurvival(chiU,1):NaN,pExact:ex.p,or,orLo,orHi,p1:(t[0][0]+b)/n,p2:(t[0][0]+c)/n}}
/* ---------- 19. Mantel test (vegan::mantel) ---------- */
function mtVec(D){const v=[];for(let i=1;i<D.length;i++)for(let j=0;j<i;j++)v.push(D[i][j]);return v}
function mtCor(a,b,method){if(method==='spearman'){a=rankAvg(a).r||rankAvg(a);b=rankAvg(b).r||rankAvg(b)}const n=a.length,ma=a.reduce((s,v)=>s+v,0)/n,mb=b.reduce((s,v)=>s+v,0)/n;let sab=0,saa=0,sbb=0;for(let i=0;i<n;i++){const x=a[i]-ma,y=b[i]-mb;sab+=x*y;saa+=x*x;sbb+=y*y}return sab/Math.sqrt(saa*sbb)}
function mtTest(D1,D2,o={}){const n=D1.length,method=o.method||'pearson',perm=o.perm??999,rng=mmRng(o.seed||20240);let v2=mtVec(D2),v1=mtVec(D1);const r=mtCor(v1,v2,method);let ge=0;const nulls=[];
 /* v1.72: moving the sites does not change the ranks, so they are worked out once (same result, about 30 times faster) */
 if(method==='spearman'){v1=rankAvg(v1).r||rankAvg(v1);v2=rankAvg(v2).r||rankAvg(v2);let k=0;D1=D1.map(a=>a.slice());for(let i=1;i<n;i++)for(let j=0;j<i;j++)D1[i][j]=D1[j][i]=v1[k++]}
 for(let k=0;k<perm;k++){const p=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){const j=Math.floor(rng()*(i+1));[p[i],p[j]]=[p[j],p[i]]}const v=[];for(let i=1;i<n;i++)for(let j=0;j<i;j++)v.push(D1[p[i]][p[j]]);const rp=mtCor(v,v2,'pearson');nulls.push(rp);if(rp>=r-1e-12)ge++}
 return {r,p:perm?(ge+1)/(perm+1):NaN,perm,method,n,nulls}}
function mtHaversine(lat1,lon1,lat2,lon2){const R=6371.0088,toR=Math.PI/180,dl=(lat2-lat1)*toR,dn=(lon2-lon1)*toR,a=Math.sin(dl/2)**2+Math.cos(lat1*toR)*Math.cos(lat2*toR)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.min(1,Math.sqrt(a)))}
function mtDist(rows,method){if((method==='bray'||method==='jaccard')&&rows.some(r=>!r.some(v=>v>0)))return {error:'A site has no individuals, so its '+(method==='bray'?'Bray-Curtis':'Jaccard')+' dissimilarity is undefined. Remove empty sites.'};const n=rows.length,D=Array.from({length:n},()=>Array(n).fill(0));for(let i=0;i<n;i++)for(let j=0;j<i;j++){const a=rows[i],b=rows[j];let d;
 if(method==='bray'){let num=0,den=0;for(let k=0;k<a.length;k++){num+=Math.abs(a[k]-b[k]);den+=a[k]+b[k]}d=den?num/den:0}
 else if(method==='jaccard'){let num=0,den=0;for(let k=0;k<a.length;k++){num+=Math.abs(a[k]-b[k]);den+=a[k]+b[k]}const B=den?num/den:0;d=2*B/(1+B)}
 else if(method==='sorensen'||method==='jaccardpa'){let A=0,Bc=0,C=0;for(let k=0;k<a.length;k++){const x=a[k]>0,y=b[k]>0;if(x&&y)A++;else if(x)Bc++;else if(y)C++}d=method==='sorensen'?((Bc+C)/(2*A+Bc+C)||0):((Bc+C)/(A+Bc+C)||0)}
 else if(method==='haversine')d=mtHaversine(a[0],a[1],b[0],b[1]);
 else d=Math.sqrt(a.reduce((s,v,k)=>s+(v-b[k])**2,0));D[i][j]=D[j][i]=d}return D}
/* model object used by the GLM page and the validation hook */
function xaModel(o){const n=o.y.length,vars={};Object.entries(o.factors||{}).forEach(([k,v])=>{const f=mmFactor(v.map(String));vars[k]={type:'factor',levels:o.levels&&o.levels[k]||f.levels,idx:o.levels&&o.levels[k]?v.map(x=>o.levels[k].indexOf(String(x))):f.idx}});Object.entries(o.nums||{}).forEach(([k,v])=>vars[k]={type:'num',x:v});
 const fo={fam:o.fam,link:o.link,m:o.m,offset:o.offset};return {y:o.y,o:fo,vars,terms:o.terms,n}}
function xaFitModel(M,contr='treatment'){if((M.o.fam||'gaussian')==='gaussian'&&M.y.length>1&&M.y.every(v=>v===M.y[0]))return {error:'Every response value is the same, so there is no variation to model.'};const D=xaDesignFast(M.vars,M.terms,M.n,contr);const f=xaFit(M.y,D.X,M.o);if(f.error)return f;f.names=D.names;f.termOf=D.term;return f}
/*fc-engine:end*/
