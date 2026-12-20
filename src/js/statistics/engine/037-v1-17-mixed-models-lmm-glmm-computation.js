/*fc-engine:begin*/
/* Computation from 037-v1-17-mixed-models-lmm-glmm-computation.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.17 — mixed models (LMM / GLMM): computation ===================== */
/* Random intercepts for up to two grouping factors (crossed or nested). Formulation and criteria follow
   Bates, Mächler, Bolker & Walker (2015) lme4: profiled REML/ML for LMMs, Laplace approximation (and adaptive
   Gauss–Hermite quadrature for one grouping factor) for GLMMs. */
function mmSortLevels(v){return [...new Set(v)].sort((a,b)=>{const x=Number(a),y=Number(b);if(a!==''&&b!==''&&Number.isFinite(x)&&Number.isFinite(y))return x-y;return a<b?-1:a>b?1:0})}
function mmFactor(vals){const levels=mmSortLevels(vals);const map=new Map(levels.map((l,i)=>[l,i]));return {levels,idx:vals.map(v=>map.get(v))}}
/* ---------- design ---------- */
/* spec: {y:number[], trials?:number[], preds:[{name,values,type:'num'|'fac'}], inter?:[nameA,nameB], groups:[{name,values}], offset?:number[], family} */
function mmDesignBase(spec){const n=spec.y.length,cols=[],names=['(Intercept)'],terms=[];cols.push(Array(n).fill(1));
 const enc={};spec.preds.forEach(p=>{if(p.type==='fac'){const f=mmFactor(p.values.map(String));if(p.ref&&f.levels.includes(p.ref)){const lv=[p.ref,...f.levels.filter(l=>l!==p.ref)],map=new Map(lv.map((l,i)=>[l,i]));f.levels=lv;f.idx=p.values.map(v=>map.get(String(v)))}const idx=[];f.levels.slice(1).forEach((l,k)=>{cols.push(f.idx.map(i=>i===k+1?1:0));names.push(p.name+l);idx.push(cols.length-1)});enc[p.name]={type:'fac',levels:f.levels,cols:idx};terms.push({name:p.name,cols:idx,type:'fac'})}
  else{let v=p.values.slice(),mean=v.reduce((s,x)=>s+x,0)/n,sd=Math.sqrt(v.reduce((s,x)=>s+(x-mean)**2,0)/(n-1)),scaled=!!p.scale&&sd>0;if(scaled)v=v.map(x=>(x-mean)/sd);cols.push(v);names.push(p.name);enc[p.name]={type:'num',cols:[cols.length-1],mean,sd,scaled,min:Math.min(...p.values),max:Math.max(...p.values)};terms.push({name:p.name,cols:[cols.length-1],type:'num'})}});
 let inter=null;if(spec.inter&&spec.inter.length===2&&enc[spec.inter[0]]&&enc[spec.inter[1]]){const [a,b]=spec.inter.map(k=>enc[k]);const idx=[],pairs=[];a.cols.forEach(ca=>b.cols.forEach(cb=>{cols.push(cols[ca].map((v,i)=>v*cols[cb][i]));names.push(names[ca]+':'+names[cb]);idx.push(cols.length-1);pairs.push([ca,cb])}));inter={name:spec.inter.join(':'),parts:spec.inter,pairs,cols:idx};terms.push({name:inter.name,cols:idx,type:'inter',parts:spec.inter})}
 const X=Array.from({length:n},(_,i)=>cols.map(c=>c[i]));
 const groups=spec.groups.map(g=>{const f=mmFactor(g.values.map(String));return {name:g.name,levels:f.levels,idx:f.idx,m:f.levels.length}});
 return {n,X,p:names.length,names,terms,groups,y:spec.y,trials:spec.trials||null,offset:spec.offset||Array(n).fill(0),enc,inter,predOrder:spec.preds.map(p=>p.name)}}
/* design row for a prediction: vals = {pred: value} (factors: level; numbers: raw value) */
function mmRow(D,vals){const x=Array(D.p).fill(0);x[0]=1;D.predOrder.forEach(nm=>{const e=D.enc[nm],v=vals[nm];if(e.type==='fac'){const k=e.levels.indexOf(String(v));if(k>0)x[e.cols[k-1]]=1}else x[e.cols[0]]=e.scaled?(v-e.mean)/e.sd:v});if(D.inter)D.inter.pairs.forEach(([a,b],j)=>x[D.inter.cols[j]]=x[a]*x[b]);return x}
function mmRank(X){/* Gram–Schmidt rank check */const n=X.length,p=X[0].length,Q=[];let r=0;for(let j=0;j<p;j++){let v=X.map(row=>row[j]);Q.forEach(q=>{const d=q.reduce((s,qi,i)=>s+qi*v[i],0);v=v.map((x,i)=>x-d*q[i])});const nn=Math.sqrt(v.reduce((s,x)=>s+x*x,0)),ref=Math.sqrt(X.reduce((s,row)=>s+row[j]*row[j],0))||1;if(nn>1e-9*ref){Q.push(v.map(x=>x/nn));r++}}return r}
/* ---------- linear algebra ---------- */
function mmChol(A){const n=A.length,L=Array.from({length:n},()=>new Float64Array(n));for(let j=0;j<n;j++){let s=A[j][j];for(let k=0;k<j;k++)s-=L[j][k]*L[j][k];if(!(s>0))return null;L[j][j]=Math.sqrt(s);for(let i=j+1;i<n;i++){let t=A[i][j];for(let k=0;k<j;k++)t-=L[i][k]*L[j][k];L[i][j]=t/L[j][j]}}return L}
function mmCholSolve(L,b){const n=L.length,y=new Float64Array(n);for(let i=0;i<n;i++){let s=b[i];for(let k=0;k<i;k++)s-=L[i][k]*y[k];y[i]=s/L[i][i]}const x=new Float64Array(n);for(let i=n-1;i>=0;i--){let s=y[i];for(let k=i+1;k<n;k++)s-=L[k][i]*x[k];x[i]=s/L[i][i]}return x}
function mmCholLogdet(L){let s=0;for(let i=0;i<L.length;i++)s+=2*Math.log(L[i][i]);return s}
function mmInvSPD(A){const L=mmChol(A);if(!L)return null;const n=A.length;const I=[];for(let j=0;j<n;j++){const e=new Float64Array(n);e[j]=1;I.push(mmCholSolve(L,e))}return Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>I[j][i]))}
function mmInvGen(A){const n=A.length,M=A.map((r,i)=>[...r,...Array.from({length:n},(_,j)=>i===j?1:0)]);for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;[M[c],M[p]]=[M[p],M[c]];const d=M[c][c];if(Math.abs(d)<1e-300)return null;for(let j=0;j<2*n;j++)M[c][j]/=d;for(let r=0;r<n;r++)if(r!==c){const f=M[r][c];if(f)for(let j=0;j<2*n;j++)M[r][j]-=f*M[c][j]}}return M.map(r=>r.slice(n))}
/* H = I + Λ'Z'WZΛ for ≤ 2 random-intercept factors: factor A (diagonal block, the one with more levels) and B (dense Schur complement) */
function mmHfactorBase(D,theta,w){const G=D.groups,n=D.n;if(G.length===1){const g=G[0],d=new Float64Array(g.m).fill(1),t2=theta[0]*theta[0];for(let i=0;i<n;i++)d[g.idx[i]]+=t2*w[i];return {k:1,d,logdet:d.reduce((s,v)=>s+Math.log(v),0),solve:b=>{const x=new Float64Array(b.length);for(let j=0;j<b.length;j++)x[j]=b[j]/d[j];return x},diagInv:()=>Array.from(d,v=>1/v)}}
 const a=D.order[0],b=D.order[1],gA=G[a],gB=G[b],tA=theta[a],tB=theta[b],mA=gA.m,mB=gB.m,dA=new Float64Array(mA).fill(1),dB=new Float64Array(mB).fill(1);
 const rowMap=Array.from({length:mA},()=>new Map());
 for(let i=0;i<n;i++){const ja=gA.idx[i],jb=gB.idx[i];dA[ja]+=tA*tA*w[i];dB[jb]+=tB*tB*w[i];const r=rowMap[ja];r.set(jb,(r.get(jb)||0)+tA*tB*w[i])}
 const rows=rowMap.map(r=>({c:Int32Array.from(r.keys()),v:Float64Array.from(r.values())}));
 const S=Array.from({length:mB},(_,r)=>{const x=new Array(mB).fill(0);x[r]=dB[r];return x});
 rows.forEach((R,j)=>{const inv=1/dA[j];for(let x=0;x<R.c.length;x++)for(let y=0;y<R.c.length;y++)S[R.c[x]][R.c[y]]-=R.v[x]*R.v[y]*inv});
 const L=mmChol(S);if(!L)return null;const logdet=dA.reduce((s,v)=>s+Math.log(v),0)+mmCholLogdet(L);
 const off=[0,G[0].m],solve=v=>{const vA=new Float64Array(mA),vB=new Float64Array(mB);for(let j=0;j<mA;j++)vA[j]=v[off[a]+j];for(let j=0;j<mB;j++)vB[j]=v[off[b]+j];const r=Float64Array.from(vB);rows.forEach((R,j)=>{const t=vA[j]/dA[j];for(let x=0;x<R.c.length;x++)r[R.c[x]]-=R.v[x]*t});const xB=mmCholSolve(L,r),xA=new Float64Array(mA);rows.forEach((R,j)=>{let s=vA[j];for(let x=0;x<R.c.length;x++)s-=R.v[x]*xB[R.c[x]];xA[j]=s/dA[j]});const out=new Float64Array(v.length);for(let j=0;j<mA;j++)out[off[a]+j]=xA[j];for(let j=0;j<mB;j++)out[off[b]+j]=xB[j];return out};
 const diagInv=()=>{const Si=[];for(let c=0;c<mB;c++){const e=new Float64Array(mB);e[c]=1;Si.push(mmCholSolve(L,e))}const out=Array(mA+mB);for(let c=0;c<mB;c++)out[off[b]+c]=Si[c][c];rows.forEach((R,j)=>{let s=0;for(let x=0;x<R.c.length;x++)for(let y=0;y<R.c.length;y++)s+=R.v[x]*Si[R.c[x]][R.c[y]]*R.v[y];out[off[a]+j]=1/dA[j]+s/(dA[j]*dA[j])});return out};
 return {k:2,logdet,solve,diagInv}}
function mmZtLBase(D,theta,v){/* Λ'Z'v */const G=D.groups,out=new Float64Array(G.reduce((s,g)=>s+g.m,0));let off=0;G.forEach((g,k)=>{for(let i=0;i<D.n;i++)out[off+g.idx[i]]+=theta[k]*v[i];off+=g.m});return out}
function mmZLuBase(D,theta,u,i){let s=0,off=0;for(let k=0;k<D.groups.length;k++){const g=D.groups[k];s+=theta[k]*u[off+g.idx[i]];off+=g.m}return s}
function mmPrepBase(D){D.q=D.groups.reduce((s,g)=>s+g.m,0);D.order=D.groups.length===2?(D.groups[0].m>=D.groups[1].m?[0,1]:[1,0]):[0];return D}
/* ---------- LMM ---------- */
function mmLmmCore(D,theta,reml){const n=D.n,p=D.p,w=new Float64Array(n).fill(1),H=mmHfactor(D,theta,w);if(!H)return null;const X=D.X,y=D.y.map((v,i)=>v-D.offset[i]);
 const cu=mmZtL(D,theta,y),CX=[];for(let j=0;j<p;j++)CX.push(mmZtL(D,theta,X.map(r=>r[j])));const HiCX=CX.map(c=>H.solve(c)),Hicu=H.solve(cu);
 const XtX=Array.from({length:p},(_,a)=>Array.from({length:p},(_,b)=>{let s=0;for(let i=0;i<n;i++)s+=X[i][a]*X[i][b];let t=0;for(let k=0;k<D.q;k++)t+=CX[a][k]*HiCX[b][k];return s-t}));
 const Xty=Array.from({length:p},(_,a)=>{let s=0;for(let i=0;i<n;i++)s+=X[i][a]*y[i];let t=0;for(let k=0;k<D.q;k++)t+=CX[a][k]*Hicu[k];return s-t});
 const LX=mmChol(XtX);if(!LX)return null;const beta=Array.from(mmCholSolve(LX,Xty));const u=new Float64Array(D.q);for(let k=0;k<D.q;k++){let s=Hicu[k];for(let j=0;j<p;j++)s-=HiCX[j][k]*beta[j];u[k]=s}
 let r2=0;const fit=new Float64Array(n);for(let i=0;i<n;i++){let e=0;for(let j=0;j<p;j++)e+=X[i][j]*beta[j];fit[i]=e+mmZLu(D,theta,u,i);r2+=(y[i]-fit[i])**2}for(let k=0;k<D.q;k++)r2+=u[k]*u[k];
 const ldX=mmCholLogdet(LX),dev=reml?H.logdet+ldX+(n-p)*(1+Math.log(2*Math.PI*r2/(n-p))):H.logdet+n*(1+Math.log(2*Math.PI*r2/n));
 return {dev,beta,u,r2,H,XtX,ldX,sigma2:r2/(reml?n-p:n),fit}}
function mmNelderMead(f,x0,opt={}){const n=x0.length,tol=opt.tol||1e-10,maxit=opt.maxit||2000*n;let S=[x0.slice()];for(let i=0;i<n;i++){const x=x0.slice();x[i]+=x[i]!==0?0.25*Math.abs(x[i])+0.1:0.25;S.push(x)}let F=S.map(f);
 for(let it=0;it<maxit;it++){const o=F.map((v,i)=>i).sort((a,b)=>F[a]-F[b]);S=o.map(i=>S[i]);F=o.map(i=>F[i]);if(Math.abs(F[n]-F[0])<=tol*(Math.abs(F[0])+tol)&&it>10){let sp=0;for(let i=1;i<=n;i++)for(let j=0;j<n;j++)sp=Math.max(sp,Math.abs(S[i][j]-S[0][j]));if(sp<1e-7)break}
  const c=Array(n).fill(0);for(let i=0;i<n;i++)for(let j=0;j<n;j++)c[j]+=S[i][j]/n;const xr=c.map((v,j)=>v+(v-S[n][j])),fr=f(xr);
  if(fr<F[0]){const xe=c.map((v,j)=>v+2*(xr[j]-v)),fe=f(xe);if(fe<fr){S[n]=xe;F[n]=fe}else{S[n]=xr;F[n]=fr}}
  else if(fr<F[n-1]){S[n]=xr;F[n]=fr}
  else{const xc=fr<F[n]?c.map((v,j)=>v+0.5*(xr[j]-v)):c.map((v,j)=>v+0.5*(S[n][j]-v)),fc=f(xc);if(fc<Math.min(fr,F[n])){S[n]=xc;F[n]=fc}else{for(let i=1;i<=n;i++){S[i]=S[i].map((v,j)=>S[0][j]+0.5*(v-S[0][j]));F[i]=f(S[i])}}}}
 const o=F.map((v,i)=>i).sort((a,b)=>F[a]-F[b]);return {x:S[o[0]],f:F[o[0]]}}
function mmFitLMMBase(D,reml=true){mmPrep(D);const k=D.groups.length,obj=t=>{const r=mmLmmCore(D,t.map(Math.abs),reml);return r?r.dev:1e300};
 let best=mmNelderMead(obj,Array(k).fill(1));const starts=[Array(k).fill(0.3),Array(k).fill(3)];starts.forEach(s=>{const r=mmNelderMead(obj,s);if(r.f<best.f-1e-9)best=r});
 best=mmNelderMead(obj,best.x.map(v=>Math.abs(v)||1e-3));/* polish */
 let theta=best.x.map(Math.abs);theta.forEach((t,i)=>{if(t<1e-4){const z=theta.slice();z[i]=0;if(obj(z)<=best.f+1e-8)theta=z}});
 const r=mmLmmCore(D,theta,reml),sig2=r.sigma2,vcovU=mmInvSPD(r.XtX).map(row=>row.map(v=>v*sig2));
 return {family:'gaussian',reml,theta,beta:r.beta,vcov:vcovU,sigma:Math.sqrt(sig2),tau:theta.map(t=>t*Math.sqrt(sig2)),dev:r.dev,logLik:-r.dev/2,u:Array.from(r.u),b:mmBlups(D,theta,r.u,Math.sqrt(sig2)),condSD:mmCondSD(D,theta,r.H,Math.sqrt(sig2)),fit:r,D,npar:D.p+k+1,singular:theta.some(t=>t<1e-4)}}
function mmBlupsBase(D,theta,u,scale){let off=0;return D.groups.map((g,k)=>{const o=Array.from({length:g.m},(_,j)=>theta[k]*u[off+j]*scale);off+=g.m;return o})}
function mmCondSDBase(D,theta,H,scale){const di=H.diagInv();let off=0;return D.groups.map((g,k)=>{const o=Array.from({length:g.m},(_,j)=>theta[k]*Math.sqrt(di[off+j])*scale);off+=g.m;return o})}
/* Satterthwaite df for each coefficient (as lmerTest) */
function mmSatterthwaiteBase(M){const D=M.D,k=D.groups.length,p=D.p;const vp0=[...M.theta,M.sigma];
 const devVP=vp=>{const th=vp.slice(0,k).map(Math.abs),s=Math.abs(vp[k]),r=mmLmmCore(D,th,true);if(!r)return 1e300;const n=D.n;return r.H.logdet+r.ldX+(n-p)*Math.log(2*Math.PI*s*s)+r.r2/(s*s)};
 const covB=vp=>{const r=mmLmmCore(D,vp.slice(0,k).map(Math.abs),true);const inv=mmInvSPD(r.XtX),s2=vp[k]*vp[k];return inv.map(row=>row.map(v=>v*s2))};
 const free=vp0.map((v,i)=>i===k||v>1e-4);/* boundary θ = 0 are fixed */const idx=vp0.map((_,i)=>i).filter(i=>free[i]);
 const Hs=mmNumHess(x=>{const v=vp0.slice();idx.forEach((ii,j)=>v[ii]=x[j]);return devVP(v)},idx.map(i=>vp0[i]));const A=mmInvGen(Hs);if(!A)return Array(p).fill(NaN);const A2=A.map(r=>r.map(v=>2*v));
 const grads=idx.map((ii,j)=>{const h=1e-4*Math.max(1,Math.abs(vp0[ii])),a=vp0.slice(),b=vp0.slice();a[ii]+=h;b[ii]-=h;const Ca=covB(a),Cb=covB(b);return Ca.map((row,r)=>row.map((v,c)=>(v-Cb[r][c])/(2*h)))});
 const C=covB(vp0);return Array.from({length:p},(_,j)=>{const g=grads.map(G=>G[j][j]);let q=0;for(let a=0;a<g.length;a++)for(let b=0;b<g.length;b++)q+=g[a]*A2[a][b]*g[b];return 2*C[j][j]*C[j][j]/q})}
function mmNumHess(f,x,hrel=1e-4){const n=x.length,H=Array.from({length:n},()=>Array(n).fill(0)),f0=f(x),h=x.map(v=>hrel*Math.max(1,Math.abs(v)));
 for(let i=0;i<n;i++){const a=x.slice(),b=x.slice();a[i]+=h[i];b[i]-=h[i];H[i][i]=(f(a)-2*f0+f(b))/(h[i]*h[i]);for(let j=0;j<i;j++){const pp=x.slice(),pm=x.slice(),mp=x.slice(),mm=x.slice();pp[i]+=h[i];pp[j]+=h[j];pm[i]+=h[i];pm[j]-=h[j];mp[i]-=h[i];mp[j]+=h[j];mm[i]-=h[i];mm[j]-=h[j];H[i][j]=H[j][i]=(f(pp)-f(pm)-f(mp)+f(mm))/(4*h[i]*h[j])}}return H}
/* ---------- GLMM ---------- */
const MM_FAM={
 poisson:{logp:(y,mu,m,th,c)=>(y>0?y*Math.log(mu):0)-mu+c,a:(y,mu)=>y-mu,w:mu=>mu,linv:e=>Math.exp(e),pear:(y,mu)=>(y-mu)/Math.sqrt(mu)},
 binomial:{logp:(y,p,m,th,c)=>c+(y>0?y*Math.log(p):0)+(m-y>0?(m-y)*Math.log(1-p):0),a:(y,p,m)=>y-m*p,w:(p,m)=>m*p*(1-p),linv:e=>e>=0?1/(1+Math.exp(-e)):Math.exp(e)/(1+Math.exp(e)),pear:(y,p,m)=>(y-m*p)/Math.sqrt(m*p*(1-p))},
 nbinom:{logp:(y,mu,m,th,c)=>c+th*Math.log(th/(th+mu))+(y>0?y*Math.log(mu/(th+mu)):0),a:(y,mu,m,th)=>(y-mu)*th/(th+mu),w:(mu,m,th,y)=>mu*th*(y+th)/((th+mu)*(th+mu)),linv:e=>Math.exp(e),pear:(y,mu,m,th)=>(y-mu)/Math.sqrt(mu+mu*mu/th)}};
function mmClampEta(e,fam){return fam==='binomial'?Math.max(-30,Math.min(30,e)):Math.max(-30,Math.min(30,e))}
function mmConst(D,fam,nbth){const n=D.n,m=D.trials||Array(n).fill(1);if(fam==='nbinom'){if(D._nbc&&D._nbc.th===nbth)return D._nbc.c;const c=D.y.map(y=>logGamma(y+nbth)-logGamma(nbth)-logGamma(y+1));D._nbc={th:nbth,c};return c}const key='_c_'+fam;if(!D[key])D[key]=D.y.map((y,i)=>fam==='binomial'?logGamma(m[i]+1)-logGamma(y+1)-logGamma(m[i]-y+1):-logGamma(y+1));return D[key]}
function mmPirls(D,fam,theta,beta,nbth,u0){const C=mmConst(D,fam,nbth);const F=MM_FAM[fam],n=D.n,X=D.X,m=D.trials||Array(n).fill(1);let u=u0?Float64Array.from(u0):new Float64Array(D.q);const xb=new Float64Array(n);for(let i=0;i<n;i++){let s=D.offset[i];for(let j=0;j<D.p;j++)s+=X[i][j]*beta[j];xb[i]=s}
 const state=uu=>{const mu=new Float64Array(n);let lp=0;for(let i=0;i<n;i++){const e=mmClampEta(xb[i]+mmZLu(D,theta,uu,i),fam),mi=F.linv(e);mu[i]=fam==='binomial'?Math.min(1-1e-15,Math.max(1e-15,mi)):Math.max(1e-300,mi);lp+=F.logp(D.y[i],mu[i],m[i],nbth,C[i])}let uu2=0;for(let k=0;k<uu.length;k++)uu2+=uu[k]*uu[k];return {mu,obj:-2*lp+uu2,lp}};
 let S=state(u),H;for(let it=0;it<60;it++){const a=new Float64Array(n),w=new Float64Array(n);for(let i=0;i<n;i++){a[i]=F.a(D.y[i],S.mu[i],m[i],nbth);w[i]=F.w(S.mu[i],m[i],nbth,D.y[i])}H=mmHfactor(D,theta,w);if(!H)return null;const g=mmZtL(D,theta,a);for(let k=0;k<D.q;k++)g[k]-=u[k];const d=H.solve(g);let step=1,ok=false;
  for(let h=0;h<30;h++){const un=u.map((v,k)=>v+step*d[k]),Sn=state(un);if(Sn.obj<=S.obj+1e-12*(Math.abs(S.obj)+1)){let dm=0;for(let k=0;k<d.length;k++)dm=Math.max(dm,Math.abs(step*d[k]));u=un;S=Sn;ok=true;if(dm<1e-10){it=999}break}step/=2}if(!ok)break}
 const w=new Float64Array(n);for(let i=0;i<n;i++)w[i]=F.w(S.mu[i],m[i],nbth,D.y[i]);H=mmHfactor(D,theta,w);return {u,mu:S.mu,lp:S.lp,obj:S.obj,H,dev:S.obj+H.logdet}}
var MM_GH={};
function mmGH(K){if(MM_GH[K])return MM_GH[K];const T=Array.from({length:K},(_,i)=>Array.from({length:K},(_,j)=>Math.abs(i-j)===1?Math.sqrt(Math.max(i,j)):0)),E=msEigenSym(T);const r={z:E.values,w:E.vectors.map(v=>v[0]*v[0])};MM_GH[K]=r;return r}
function mmAGQdev(D,fam,theta,beta,nbth,P,K){/* one grouping factor */const C=mmConst(D,fam,nbth),F=MM_FAM[fam],g=D.groups[0],m=D.trials||Array(D.n).fill(1),rule=mmGH(K),t=theta[0],H=P.H,hj=Array.from(H.diagInv(),v=>1/v);
 const rows=Array.from({length:g.m},()=>[]);for(let i=0;i<D.n;i++)rows[g.idx[i]].push(i);let dev=0;
 rows.forEach((ix,j)=>{const fj=v=>{let s=v*v;ix.forEach(i=>{let e=D.offset[i];for(let c=0;c<D.p;c++)e+=D.X[i][c]*beta[c];const mu=F.linv(mmClampEta(e+t*v,fam));const mc=fam==='binomial'?Math.min(1-1e-15,Math.max(1e-15,mu)):Math.max(1e-300,mu);s-=2*F.logp(D.y[i],mc,m[i],nbth,C[i])});return s};
  const uh=P.u[j],s=1/Math.sqrt(hj[j]),f0=fj(uh);let acc=0;rule.z.forEach((z,k)=>{acc+=rule.w[k]*Math.exp(-(fj(uh+s*z)-f0)/2+z*z/2)});dev+=f0+Math.log(hj[j])-2*Math.log(acc)});return dev}
function mmGlmFit(D,fam,nbth){/* plain GLM by IRLS (starting values) */const F=MM_FAM[fam],n=D.n,p=D.p,X=D.X,m=D.trials||Array(n).fill(1);let beta=Array(p).fill(0);const yb=D.y.reduce((s,v,i)=>s+v/m[i],0)/n;beta[0]=fam==='binomial'?Math.log((yb+0.01)/(1.01-yb)):Math.log(Math.max(yb,1e-3)-0)-D.offset.reduce((s,v)=>s+v,0)/n;
 for(let it=0;it<50;it++){const A=Array.from({length:p},()=>Array(p).fill(0)),b=Array(p).fill(0);for(let i=0;i<n;i++){let e=D.offset[i];for(let j=0;j<p;j++)e+=X[i][j]*beta[j];e=mmClampEta(e,fam);const mu=F.linv(e),w=Math.max(1e-10,fam==='nbinom'?mu*nbth/(nbth+mu):F.w(mu,m[i],nbth,D.y[i])),a=F.a(D.y[i],mu,m[i],nbth),z=e-D.offset[i]+a/w;for(let r=0;r<p;r++){b[r]+=w*X[i][r]*z;for(let c=0;c<p;c++)A[r][c]+=w*X[i][r]*X[i][c]}}const L=mmChol(A);if(!L)break;const nb=Array.from(mmCholSolve(L,b));const ch=Math.max(...nb.map((v,j)=>Math.abs(v-beta[j])));beta=nb;if(ch<1e-10)break}return beta}
function mmBFGS(f,x0,opt={}){const n=x0.length,maxit=opt.maxit||400;let x=x0.slice(),fx=f(x);const grad=x=>{const g=Array(n);for(let i=0;i<n;i++){const h=1e-6*Math.max(1,Math.abs(x[i])),a=x.slice(),b=x.slice();a[i]+=h;b[i]-=h;g[i]=(f(a)-f(b))/(2*h)}return g};
 let g=grad(x),Hi=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?1:0));
 for(let it=0;it<maxit;it++){const d=Hi.map(r=>-r.reduce((s,v,j)=>s+v*g[j],0));let gd=d.reduce((s,v,i)=>s+v*g[i],0);if(gd>=0){Hi=Hi.map((r,i)=>r.map((_,j)=>i===j?1:0));continue}
  let t=1,xn,fn;for(let h=0;h<40;h++){xn=x.map((v,i)=>v+t*d[i]);fn=f(xn);if(fn<=fx+1e-4*t*gd)break;t/=2}if(!(fn<fx)){break}
  const gn=grad(xn),s=xn.map((v,i)=>v-x[i]),yv=gn.map((v,i)=>v-g[i]),sy=s.reduce((a,v,i)=>a+v*yv[i],0);
  if(sy>1e-12){const Hy=Hi.map(r=>r.reduce((a,v,j)=>a+v*yv[j],0)),yHy=yv.reduce((a,v,i)=>a+v*Hy[i],0);for(let i=0;i<n;i++)for(let j=0;j<n;j++)Hi[i][j]+=((sy+yHy)*s[i]*s[j])/(sy*sy)-(Hy[i]*s[j]+s[i]*Hy[j])/sy}
  const df=fx-fn;x=xn;fx=fn;g=gn;if(df<1e-11*(Math.abs(fx)+1)&&Math.max(...g.map(Math.abs))<1e-4)break}
 return {x,f:fx}}
function mmGlmmDev(D,fam,par,nAGQ,cache){const k=D.groups.length,p=D.p,theta=par.slice(0,k).map(v=>Math.exp(Math.max(-15,v))),beta=par.slice(k,k+p),nbth=fam==='nbinom'?Math.exp(par[k+p]):1;
 const P=mmPirls(D,fam,theta,beta,nbth,cache&&cache.u);if(!P)return {dev:1e300};if(cache)cache.u=P.u;const dev=nAGQ>1&&k===1?mmAGQdev(D,fam,theta,beta,nbth,P,nAGQ):P.dev;return {dev,P,theta,beta,nbth}}
function mmFitGLMMBase(D,fam,opt={}){mmPrep(D);const k=D.groups.length,p=D.p,nAGQ=opt.nAGQ||1;
 if(fam==='binomial'&&!D.trials)D.trials=Array(D.n).fill(1);
 let b0=mmGlmFit(D,fam==='nbinom'?'poisson':fam,1),cache={u:null};const f=x=>mmGlmmDev(D,fam,x,nAGQ,cache).dev;
 let x0=[...Array(k).fill(0),...b0];if(fam==='nbinom')x0.push(Math.log(1));
 /* stage 1: θ (and NB θ) by Nelder–Mead with β from conditional GLM-like PIRLS approximation; stage 2: joint BFGS */
 let best=mmBFGS(f,x0);best=mmBFGS(f,best.x);
 /* boundary check for variance components */
 const theta=best.x.slice(0,k).map(v=>Math.exp(v)),sing=theta.map(t=>t<1e-3);
 const fin=mmGlmmDev(D,fam,best.x,nAGQ,{u:null});
 /* covariance of β from the Hessian of the deviance over (log θ, β, log θ_nb), boundary components held fixed */
 const freeIdx=best.x.map((_,i)=>i).filter(i=>!(i<k&&sing[i]));const fh=z=>{const x=best.x.slice();freeIdx.forEach((ii,j)=>x[ii]=z[j]);return mmGlmmDev(D,fam,x,nAGQ,{u:fin.P.u}).dev};
 const Hs=mmNumHess(fh,freeIdx.map(i=>best.x[i]),2e-4),Hinv=mmInvGen(Hs);const bpos=Array.from({length:p},(_,j)=>freeIdx.indexOf(k+j));
 const vcov=Hinv?bpos.map(a=>bpos.map(b=>2*Hinv[a][b])):null;
 const tau=fin.theta;return {family:fam,nAGQ,theta:tau,tau,beta:fin.beta,vcov,dev:fin.dev,logLik:-fin.dev/2,nbTheta:fam==='nbinom'?fin.nbth:null,u:Array.from(fin.P.u),b:mmBlups(D,tau,fin.P.u,1),condSD:mmCondSD(D,tau,fin.P.H,1),mu:Array.from(fin.P.mu),D,npar:p+k+(fam==='nbinom'?1:0),singular:sing.some(Boolean)}}
/* ---------- summaries ---------- */
function mmCoefTable(M,df){const p=M.D.p;return M.beta.map((b,j)=>{const se=M.vcov?Math.sqrt(M.vcov[j][j]):NaN,st=b/se;let pv,lo,hi;if(M.family==='gaussian'&&df){const d=df[j];pv=2*(1-tCDF(Math.abs(st),d));const tc=metaTcrit(0.975,d);lo=b-tc*se;hi=b+tc*se}else{pv=2*pnormAcc(-Math.abs(st));lo=b-1.959963984540054*se;hi=b+1.959963984540054*se}return {name:M.D.names[j],est:b,se,stat:st,df:df?df[j]:null,p:pv,lo,hi}})}
function mmFixedLinear(M){return M.D.X.map(r=>r.reduce((s,v,j)=>s+v*M.beta[j],0))}
function mmVarPop(a){const n=a.length,m=a.reduce((s,v)=>s+v,0)/n;return a.reduce((s,v)=>s+(v-m)**2,0)/(n-1)}
function mmR2Base(M){/* Nakagawa, Johnson & Schielzeth (2017); as performance::r2_nakagawa for Gaussian and logit models */const vf=mmVarPop(mmFixedLinear(M)),vr=M.tau.reduce((s,t)=>s+t*t,0);let vd;
 if(M.family==='gaussian')vd=M.sigma*M.sigma;else if(M.family==='binomial')vd=Math.PI*Math.PI/3;else{/* log link, lognormal approximation; λ = mean expected count per observation at population level, offset included */const xb=mmFixedLinear(M);const lam=xb.reduce((a,v,i)=>a+Math.exp(v+M.D.offset[i]+vr/2),0)/xb.length;vd=M.family==='poisson'?Math.log(1+1/lam):Math.log(1+1/lam+1/M.nbTheta)}
 return {marginal:vf/(vf+vr+vd),conditional:(vf+vr)/(vf+vr+vd),vf,vr,vd,approx:M.family==='poisson'||M.family==='nbinom'}}
function mmICCBase(M,r2){const vr=r2.vr,vd=r2.vd;return {adjusted:vr/(vr+vd),unadjusted:vr/(vr+vd+r2.vf),per:M.tau.map(t=>t*t/(vr+vd))}}
function mmOverdisp(M){if(M.family!=='poisson'&&!(M.family==='binomial'&&M.D.trials&&M.D.trials.some(t=>t>1)))return null;const F=MM_FAM[M.family],m=M.D.trials||Array(M.D.n).fill(1);let chi=0;M.mu.forEach((mu,i)=>{chi+=F.pear(M.D.y[i],mu,m[i])**2});const df=M.D.n-M.npar;return {ratio:chi/df,chi,df,p:chiSurvival(chi,df)}}
function mmDropTerm(spec,termName){const s={...spec,preds:spec.preds.filter(p=>p.name!==termName),inter:spec.inter&&spec.inter.join(':')===termName?null:spec.inter};return s}
/*fc-engine:end*/
