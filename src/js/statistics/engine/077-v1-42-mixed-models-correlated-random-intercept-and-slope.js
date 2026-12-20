/*fc-engine:begin*/
/* Computation from 077-v1-42-mixed-models-correlated-random-intercept-and-slope.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.42: Mixed models — correlated random intercept and slope, (1 + x | group) ===================== */
/* θ = (t0, t1, t2): lower-triangular relative Cholesky factor Λ = [[t0, 0], [t1, t2]] (as lme4); random effects per level: b = s·Λ·u */
function mmBuildSpec(c,ds){const B=mmBuildSpecBase(c,ds);if(!B.errs.length&&c.rslope&&!c.g2&&c.preds.includes(c.rslope)){const p=B.spec.preds.find(q=>q.name===c.rslope);if(p&&p.type==='num')B.spec.rs={name:c.rslope,values:p.values.slice(),scale:!!c.scale}}return B}
function mmDesign(spec){const D=mmDesignBase(spec);if(spec.rs&&D.groups.length===1){const v=spec.rs.values,n=v.length,m=v.reduce((s,x)=>s+x,0)/n,sd=Math.sqrt(v.reduce((s,x)=>s+(x-m)**2,0)/(n-1));D.rs={name:spec.rs.name,x:spec.rs.scale&&sd>0?v.map(x=>(x-m)/sd):v.slice()}}return D}
function mmPrep(D){if(D.rs){D.q=2*D.groups[0].m;D.order=[0];return D}return mmPrepBase(D)}
function mmZtL(D,theta,v){if(!D.rs)return mmZtLBase(D,theta,v);const g=D.groups[0],x=D.rs.x,out=new Float64Array(2*g.m),[t0,t1,t2]=theta;for(let i=0;i<D.n;i++){const l=g.idx[i];out[2*l]+=(t0+t1*x[i])*v[i];out[2*l+1]+=t2*x[i]*v[i]}return out}
function mmZLu(D,theta,u,i){if(!D.rs)return mmZLuBase(D,theta,u,i);const l=D.groups[0].idx[i],[t0,t1,t2]=theta,u0=u[2*l],u1=u[2*l+1];return t0*u0+D.rs.x[i]*(t1*u0+t2*u1)}
function mmHfactor(D,theta,w){if(!D.rs)return mmHfactorBase(D,theta,w);const g=D.groups[0],m=g.m,x=D.rs.x,[t0,t1,t2]=theta,S=Array.from({length:m},()=>[0,0,0]);
 for(let i=0;i<D.n;i++){const s=S[g.idx[i]],wi=w[i];s[0]+=wi;s[1]+=wi*x[i];s[2]+=wi*x[i]*x[i]}
 /* A = I + Λ' M Λ for each level, stored as its Cholesky factor [l00, l10, l11] */
 const Lb=[];let logdet=0;for(let l=0;l<m;l++){const [a,b,c]=S[l];/* M Λ */const m00=a*t0+b*t1,m01=b*t2,m10=b*t0+c*t1,m11=c*t2;const A00=1+t0*m00+t1*m10,A01=t0*m01+t1*m11,A11=1+t2*m11;
  if(!(A00>0))return null;const l00=Math.sqrt(A00),l10=A01/l00,d=A11-l10*l10;if(!(d>0))return null;const l11=Math.sqrt(d);Lb.push([l00,l10,l11]);logdet+=2*Math.log(l00)+2*Math.log(l11)}
 const solve=bv=>{const out=new Float64Array(bv.length);for(let l=0;l<m;l++){const [l00,l10,l11]=Lb[l],y0=bv[2*l]/l00,y1=(bv[2*l+1]-l10*y0)/l11,x1=y1/l11,x0=(y0-l10*x1)/l00;out[2*l]=x0;out[2*l+1]=x1}return out};
 const blockInv=l=>{const [l00,l10,l11]=Lb[l],i00=1/l00,i11=1/l11,i10=-l10*i00*i11;/* inv(L) = [[i00,0],[i10,i11]]; inv(A) = inv(L)' inv(L) */return [i00*i00+i10*i10,i10*i11,i11*i11]};
 return {k:1,logdet,solve,blockInv,diagInv:()=>{const o=[];for(let l=0;l<m;l++){const B=blockInv(l);o.push(B[0],B[2])}return o}}}
function mmRsSigma(theta,s){const [t0,t1,t2]=theta;return [[s*s*t0*t0,s*s*t0*t1],[s*s*t0*t1,s*s*(t1*t1+t2*t2)]]}
function mmRsSummary(M,theta,s){const S=mmRsSigma(theta,s),sd0=Math.sqrt(S[0][0]),sd1=Math.sqrt(S[1][1]);M.rsTheta=theta.slice();M.Sigma=S;M.tau=[sd0,sd1];M.rsCorr=sd0>0&&sd1>0?S[0][1]/(sd0*sd1):NaN;return M}
function mmBlups(D,theta,u,scale){if(!D.rs)return mmBlupsBase(D,theta,u,scale);const m=D.groups[0].m,[t0,t1,t2]=theta,b0=[],b1=[];for(let l=0;l<m;l++){b0.push(scale*t0*u[2*l]);b1.push(scale*(t1*u[2*l]+t2*u[2*l+1]))}return [b0,b1]}
function mmCondSD(D,theta,H,scale){if(!D.rs)return mmCondSDBase(D,theta,H,scale);const m=D.groups[0].m,[t0,t1,t2]=theta,s0=[],s1=[];for(let l=0;l<m;l++){const [a,b,c]=H.blockInv(l);/* Λ inv(A) Λ' */const v00=t0*t0*a,v11=t1*t1*a+2*t1*t2*b+t2*t2*c;s0.push(scale*Math.sqrt(v00));s1.push(scale*Math.sqrt(v11))}return [s0,s1]}
/* ---- LMM ---- */
function mmFitLMM(D,reml=true){if(D.y&&D.y.length>1&&D.y.every(v=>v===D.y[0]))return {error:'Every response value is the same, so there is no variation to model.'};if(!D.rs)return mmFitLMMBase(D,reml);mmPrep(D);const th=t=>[Math.abs(t[0]),t[1],Math.abs(t[2])],obj=t=>{const r=mmLmmCore(D,th(t),reml);return r?r.dev:1e300};
 let best=null;[[1,0,1],[0.3,0,0.3],[3,0,3],[1,0.5,0.5],[1,-0.5,0.5]].forEach(s=>{const r=mmNelderMead(obj,s);if(!best||r.f<best.f-1e-9)best=r});best=mmNelderMead(obj,best.x);best=mmNelderMead(obj,best.x);
 let theta=th(best.x);[0,2].forEach(i=>{if(theta[i]<1e-4){const z=theta.slice();z[i]=0;if(i===0)z[1]=0;if(obj(z)<=best.f+1e-8)theta=z}});
 const r=mmLmmCore(D,theta,reml),sig2=r.sigma2,s=Math.sqrt(sig2),vcovU=mmInvSPD(r.XtX).map(row=>row.map(v=>v*sig2));
 const M={family:'gaussian',reml,theta,beta:r.beta,vcov:vcovU,sigma:s,dev:r.dev,logLik:-r.dev/2,u:Array.from(r.u),b:mmBlups(D,theta,r.u,s),condSD:mmCondSD(D,theta,r.H,s),fit:r,D,npar:D.p+3+1,singular:theta[0]<1e-4||theta[2]<1e-4};
 return mmRsSummary(M,theta,s)}
function mmSatterthwaite(M){if(!M.D.rs)return mmSatterthwaiteBase(M);const D=M.D,p=D.p,vp0=[...M.rsTheta,M.sigma],nv=4;
 const th=vp=>[Math.abs(vp[0]),vp[1],Math.abs(vp[2])];
 const devVP=vp=>{const s=Math.abs(vp[3]),r=mmLmmCore(D,th(vp),true);if(!r)return 1e300;const n=D.n;return r.H.logdet+r.ldX+(n-p)*Math.log(2*Math.PI*s*s)+r.r2/(s*s)};
 const covB=vp=>{const r=mmLmmCore(D,th(vp),true);const inv=mmInvSPD(r.XtX),s2=vp[3]*vp[3];return inv.map(row=>row.map(v=>v*s2))};
 const idx=[0,1,2,3].filter(i=>!((i===0||i===2)&&vp0[i]<1e-4)&&!(i===1&&vp0[0]<1e-4));
 const Hs=mmNumHess(x=>{const v=vp0.slice();idx.forEach((ii,j)=>v[ii]=x[j]);return devVP(v)},idx.map(i=>vp0[i]));const A=mmInvGen(Hs);if(!A)return Array(p).fill(NaN);const A2=A.map(r=>r.map(v=>2*v));
 const grads=idx.map(ii=>{const h=1e-4*Math.max(1,Math.abs(vp0[ii])),a=vp0.slice(),b=vp0.slice();a[ii]+=h;b[ii]-=h;const Ca=covB(a),Cb=covB(b);return Ca.map((row,r)=>row.map((v,c)=>(v-Cb[r][c])/(2*h)))});
 const C=covB(vp0);return Array.from({length:p},(_,j)=>{const g=grads.map(G=>G[j][j]);let q=0;for(let a=0;a<g.length;a++)for(let b=0;b<g.length;b++)q+=g[a]*A2[a][b]*g[b];return 2*C[j][j]*C[j][j]/q})}
/* ---- GLMM (Laplace) ---- */
function mmGlmmDevRS(D,fam,par,cache){const p=D.p,theta=[Math.exp(Math.max(-15,par[0])),par[1],Math.exp(Math.max(-15,par[2]))],beta=par.slice(3,3+p),nbth=fam==='nbinom'?Math.exp(par[3+p]):1;
 const P=mmPirls(D,fam,theta,beta,nbth,cache&&cache.u);if(!P)return {dev:1e300};if(cache)cache.u=P.u;return {dev:P.dev,P,theta,beta,nbth}}
function mmFitGLMM(D,fam,opt={}){if(!D.rs)return mmFitGLMMBase(D,fam,opt);mmPrep(D);const p=D.p;if(fam==='binomial'&&!D.trials)D.trials=Array(D.n).fill(1);
 const b0=mmGlmFit(D,fam==='nbinom'?'poisson':fam,1),cache={u:null},f=x=>mmGlmmDevRS(D,fam,x,cache).dev;let x0=[Math.log(0.5),0,Math.log(0.2),...b0];if(fam==='nbinom')x0.push(0);
 let best=mmBFGS(f,x0);best=mmBFGS(f,best.x);const alt=mmBFGS(f,[0,0,Math.log(0.5),...best.x.slice(3)]);if(alt.f<best.f-1e-7)best=mmBFGS(f,alt.x);
 const fin=mmGlmmDevRS(D,fam,best.x,{u:null}),theta=fin.theta,sing=[theta[0]<1e-3,false,theta[2]<1e-3];
 const freeIdx=best.x.map((_,i)=>i).filter(i=>!(i<3&&sing[i]));const fh=z=>{const x=best.x.slice();freeIdx.forEach((ii,j)=>x[ii]=z[j]);return mmGlmmDevRS(D,fam,x,{u:fin.P.u}).dev};
 const Hs=mmNumHess(fh,freeIdx.map(i=>best.x[i]),2e-4),Hinv=mmInvGen(Hs),bpos=Array.from({length:p},(_,j)=>freeIdx.indexOf(3+j));const vcov=Hinv?bpos.map(a=>bpos.map(b=>2*Hinv[a][b])):null;
 const M={family:fam,nAGQ:1,theta,beta:fin.beta,vcov,dev:fin.dev,logLik:-fin.dev/2,nbTheta:fam==='nbinom'?fin.nbth:null,u:Array.from(fin.P.u),b:mmBlups(D,theta,fin.P.u,1),condSD:mmCondSD(D,theta,fin.P.H,1),mu:Array.from(fin.P.mu),D,npar:p+3+(fam==='nbinom'?1:0),singular:sing.some(Boolean)};
 return mmRsSummary(M,theta,1)}
function mmFitAny(D,fam,opt={}){return fam==='gaussian'?mmFitLMM(D,opt.reml!==false):mmFitGLMM(D,fam,D.rs?{...opt,nAGQ:1}:opt)}
/* ---- R², simulation ---- */
function mmR2(M){if(!M.D.rs)return mmR2Base(M);const x=M.D.rs.x,S=M.Sigma,n=x.length;let vr=0;for(let i=0;i<n;i++)vr+=(S[0][0]+2*x[i]*S[0][1]+x[i]*x[i]*S[1][1])/n;/* mean of z'Σz (Johnson 2014; as performance) */return mmR2Base({...M,tau:[Math.sqrt(vr)]})}
function mmICC(M,r2){const o=mmICCBase(M,r2);if(M.D.rs)o.per=[r2.vr/(r2.vr+r2.vd)];return o}
function mmSimulate(M,nsim,seed){const D=M.D;if(!D.rs)return mmSimulateBase(M,nsim,seed);const R=mmSampler(seed),xb=mmXb(M),n=D.n,m=D.trials||Array(n).fill(1),F=MM_FAM[M.family],g=D.groups[0],x=D.rs.x,s=M.family==='gaussian'?M.sigma:1,[t0,t1,t2]=M.rsTheta,out=[];
 for(let k=0;k<nsim;k++){const b=Array.from({length:g.m},()=>{const z0=R.norm(),z1=R.norm();return [s*t0*z0,s*(t1*z0+t2*z1)]});const y=new Float64Array(n);
  for(let i=0;i<n;i++){const bb=b[g.idx[i]],eta=xb[i]+D.offset[i]+bb[0]+x[i]*bb[1];if(M.family==='gaussian')y[i]=eta+M.sigma*R.norm();else{const mu=F.linv(mmClampEta(eta,M.family));y[i]=M.family==='poisson'?R.pois(mu):M.family==='nbinom'?R.nb(mu,M.nbTheta):R.binom(m[i],mu)}}
  out.push(y)}return out}
/* ---- formula, report, displays ---- */
function mmFormula(c){const f=mmFormulaBase(c);return c.rslope&&!c.g2&&c.preds.includes(c.rslope)?f.replace(`(1 | ${c.g1})`,`(1 + ${c.rslope} | ${c.g1})`):f}
/* ---- example: freshwater fish growth in 10 lakes (invented) ---- */
const MM_FISH_DATA='1|1|F|3|18.0;1|2|M|1|12.3;1|3|F|6|35.6;1|4|M|1|13.6;1|5|F|6|32.7;1|6|M|4|25.3;1|7|F|0|8.0;1|8|M|0|7.5;1|9|F|3|24.8;1|10|M|0|7.5;1|11|F|1|14.1;1|12|M|4|27.9;2|13|F|5|29.7;2|14|M|1|9.8;2|15|F|4|25.4;2|16|M|2|16.4;2|17|F|7|32.8;2|18|M|7|37.0;2|19|F|1|15.0;2|20|M|4|20.7;2|21|F|7|34.1;2|22|M|6|30.9;2|23|F|5|26.8;2|24|M|5|27.7;3|25|F|3|20.5;3|26|M|3|17.2;3|27|F|4|22.4;3|28|M|7|32.2;3|29|F|3|21.9;3|30|M|4|24.9;3|31|F|3|17.7;3|32|M|4|21.2;3|33|F|3|21.5;3|34|M|5|22.2;3|35|F|4|22.6;3|36|M|5|25.8;4|37|F|6|39.2;4|38|M|6|38.7;4|39|F|3|25.6;4|40|M|7|44.0;4|41|F|4|29.6;4|42|M|7|42.2;4|43|F|7|45.1;4|44|M|4|28.4;4|45|F|2|22.2;4|46|M|1|15.4;4|47|F|4|30.0;4|48|M|1|15.4;5|49|F|6|28.4;5|50|M|4|19.9;5|51|F|3|20.5;5|52|M|2|15.0;5|53|F|3|21.4;5|54|M|6|35.1;5|55|F|0|8.9;5|56|M|0|8.5;5|57|F|5|28.5;5|58|M|2|17.7;5|59|F|6|31.3;5|60|M|0|9.3;6|61|F|6|36.6;6|62|M|7|38.1;6|63|F|7|42.4;6|64|M|1|13.1;6|65|F|3|22.7;6|66|M|7|38.6;6|67|F|2|17.8;6|68|M|0|4.5;6|69|F|4|24.9;6|70|M|6|36.0;6|71|F|5|27.5;6|72|M|6|36.9;7|73|F|3|22.4;7|74|M|2|18.5;7|75|F|2|16.4;7|76|M|7|32.7;7|77|F|6|30.2;7|78|M|4|20.9;7|79|F|7|36.1;7|80|M|2|14.7;7|81|F|1|12.9;7|82|M|2|14.2;7|83|F|0|8.3;7|84|M|7|30.8;8|85|F|1|13.4;8|86|M|3|22.8;8|87|F|1|13.8;8|88|M|4|26.8;8|89|F|4|25.6;8|90|M|7|39.5;8|91|F|5|35.9;8|92|M|2|17.0;8|93|F|6|35.3;8|94|M|6|37.2;8|95|F|5|35.4;8|96|M|5|29.2;9|97|F|3|20.5;9|98|M|5|28.7;9|99|F|3|20.9;9|100|M|2|17.5;9|101|F|1|13.1;9|102|M|7|32.3;9|103|F|6|34.6;9|104|M|3|20.2;9|105|F|1|15.8;9|106|M|5|27.8;9|107|F|3|21.1;9|108|M|5|26.9;10|109|F|2|18.6;10|110|M|0|10.8;10|111|F|1|12.6;10|112|M|0|13.7;10|113|F|3|22.3;10|114|M|0|11.6;10|115|F|2|18.9;10|116|M|2|18.6;10|117|F|5|27.3;10|118|M|1|16.2;10|119|F|7|30.1;10|120|M|1|17.3';
/*fc-engine:end*/
