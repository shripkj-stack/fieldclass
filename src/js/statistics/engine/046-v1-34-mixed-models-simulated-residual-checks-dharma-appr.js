/*fc-engine:begin*/
/* Computation from 046-v1-34-mixed-models-simulated-residual-checks-dharma-appr.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.34 — mixed models: simulated-residual checks (DHARMa approach) and AIC/AICc model selection ===================== */
function mmRng(seed){let a=(seed>>>0)||1;return ()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296}}
function mmSampler(seed){const u=mmRng(seed);let spare=null;
 const unif=()=>{let v;do v=u();while(v===0);return v};
 const norm=()=>{if(spare!==null){const s=spare;spare=null;return s}let a,b,s;do{a=2*u()-1;b=2*u()-1;s=a*a+b*b}while(s>=1||s===0);const f=Math.sqrt(-2*Math.log(s)/s);spare=b*f;return a*f};
 const gamma=(shape)=>{if(shape<1){const g=gamma(shape+1);return g*Math.pow(unif(),1/shape)}const d=shape-1/3,c=1/Math.sqrt(9*d);for(;;){let x,v;do{x=norm();v=1+c*x}while(v<=0);v=v*v*v;const U=unif();if(U<1-0.0331*x*x*x*x)return d*v;if(Math.log(U)<0.5*x*x+d*(1-v+Math.log(v)))return d*v}};
 const pois=(mu)=>{if(!(mu>0))return 0;if(mu<30){const L=Math.exp(-mu);let k=0,p=1;do{k++;p*=u()}while(p>L);return k-1}
  const slam=Math.sqrt(mu),loglam=Math.log(mu),b=0.931+2.53*slam,a=-0.059+0.02483*b,invalpha=1.1239+1.1328/(b-3.4),vr=0.9277-3.6224/(b-2);
  for(;;){const U=u()-0.5,V=u(),us=0.5-Math.abs(U),k=Math.floor((2*a/us+b)*U+mu+0.43);if(us>=0.07&&V<=vr)return k;if(k<0||(us<0.013&&V>us))continue;if(Math.log(V)+Math.log(invalpha)-Math.log(a/(us*us)+b)<=-mu+k*loglam-logGamma(k+1))return k}};
 const binom=(m,p)=>{if(p<=0)return 0;if(p>=1)return m;if(m<=80){let k=0;for(let i=0;i<m;i++)if(u()<p)k++;return k}const q=1-p,s=p/q;let f=Math.pow(q,m),F=f,k=0;const U=u();while(U>F&&k<m){f*=s*(m-k)/(k+1);k++;F+=f}return k};
 return {u,norm,gamma,pois,nb:(mu,th)=>pois(gamma(th)*mu/th),binom}}
/* Kolmogorov–Smirnov one-sample test against U(0,1), two-sided; exact p for n < 100 (Marsaglia, Tsang & Wang 2003), asymptotic otherwise — as R's ks.test() */
function mmKSexact(n,d){const k=Math.floor(n*d)+1,m=2*k-1,h=k-n*d;const H=Array.from({length:m},(_,i)=>Array.from({length:m},(_,j)=>i-j+1<0?0:1));
 for(let i=0;i<m;i++){H[i][0]-=Math.pow(h,i+1);H[m-1][i]-=Math.pow(h,m-i)}H[m-1][0]+=(2*h-1>0?Math.pow(2*h-1,m):0);
 for(let i=0;i<m;i++)for(let j=0;j<m;j++)if(i-j+1>0)for(let g=1;g<=i-j+1;g++)H[i][j]/=g;
 const mul=(A,B)=>A.map((r,i)=>B[0].map((_,j)=>{let s=0;for(let l=0;l<m;l++)s+=r[l]*B[l][j];return s}));
 const pow=(A,e)=>{if(e===1)return {M:A.map(r=>r.slice()),ex:0};const half=pow(A,Math.floor(e/2));let M=mul(half.M,half.M),ex=2*half.ex;if(e%2===1){M=mul(A,M)}if(M[k-1][k-1]>1e140){M=M.map(r=>r.map(v=>v*1e-140));ex+=140}return {M,ex}};
 const P=pow(H,n);let s=P.M[k-1][k-1],ex=P.ex;for(let i=1;i<=n;i++){s=s*i/n;if(s<1e-140){s*=1e140;ex-=140}}return Math.min(1,Math.max(0,1-s*Math.pow(10,ex)))}
function mmKSasym(x){if(x<=0)return 1;let s=0;for(let k=1;k<=100;k++){const t=2*(k%2?1:-1)*Math.exp(-2*k*k*x*x);s+=t;if(Math.abs(t)<1e-16)break}return Math.min(1,Math.max(0,s))}
function mmKSunif(x){const n=x.length,s=x.slice().sort((a,b)=>a-b);let D=0;s.forEach((v,i)=>{const c=Math.min(1,Math.max(0,v));D=Math.max(D,(i+1)/n-c,c-i/n)});const ties=new Set(s).size<n;return {D,p:n<100&&!ties?mmKSexact(n,D):mmKSasym(Math.sqrt(n)*D),n,exact:n<100&&!ties}}
/* unconditional simulation (new random effects in every simulation), as simulate() in lme4/glmmTMB and DHARMa's default */
function mmXb(M){const D=M.D;return D.X.map(r=>r.reduce((s,x,j)=>s+x*M.beta[j],0))}
function mmFittedResp(M){const D=M.D;if(M.family==='gaussian')return Array.from(M.fit.fit,(v,i)=>v+D.offset[i]);const m=D.trials||Array(D.n).fill(1);return M.mu.map((mu,i)=>M.family==='binomial'?mu*m[i]:mu)}
function mmSimulateBase(M,nsim,seed){const D=M.D,R=mmSampler(seed),xb=mmXb(M),n=D.n,m=D.trials||Array(n).fill(1),F=MM_FAM[M.family],out=[];
 for(let s=0;s<nsim;s++){const b=D.groups.map((g,k)=>Array.from({length:g.m},()=>M.tau[k]*R.norm()));const y=new Float64Array(n);
  for(let i=0;i<n;i++){let eta=xb[i]+D.offset[i];D.groups.forEach((g,k)=>{eta+=b[k][g.idx[i]]});
   if(M.family==='gaussian')y[i]=eta+M.sigma*R.norm();else{const mu=F.linv(mmClampEta(eta,M.family));y[i]=M.family==='poisson'?R.pois(mu):M.family==='nbinom'?R.nb(mu,M.nbTheta):R.binom(m[i],mu)}}
  out.push(y)}return out}
function mmPgetTwo(sim,obs){const n=sim.length;let lo=0,hi=0;sim.forEach(v=>{if(v<=obs)lo++;if(v>=obs)hi++});return Math.min(1,2*Math.min(lo,hi)/n)}
function mmVar(a){const n=a.length,mu=a.reduce((s,v)=>s+v,0)/n;return a.reduce((s,v)=>s+(v-mu)**2,0)/(n-1)}
function mmSimCheck(M,nsim=250,seed=1){const D=M.D,n=D.n,y=D.y,S=mmSimulate(M,nsim,seed),R=mmSampler(seed+7919),integer=M.family!=='gaussian',fit=mmFittedResp(M);
 const res=y.map((v,i)=>{let lo=0,eq=0;for(let s=0;s<nsim;s++){const x=S[s][i];if(x<v)lo++;else if(x===v)eq++}return integer?(lo+R.u()*eq)/nsim:(lo+eq)/nsim});
 const ev=new Float64Array(n);for(let s=0;s<nsim;s++)for(let i=0;i<n;i++)ev[i]+=S[s][i]/nsim;const ks=mmKSunif(res),spread=a=>mmVar(Array.from(a,(v,i)=>v-ev[i])),obsSp=spread(y),simSp=S.map(spread),disp={ratio:obsSp/(simSp.reduce((s,v)=>s+v,0)/nsim),p:mmPgetTwo(simSp,obsSp),obs:obsSp,sim:simSp};
 let zero=null;if(integer){const z=a=>{let c=0;for(const v of a)if(v===0)c++;return c},oz=z(y),sz=S.map(z),mz=sz.reduce((s,v)=>s+v,0)/nsim;zero={obs:oz,mean:mz,ratio:mz>0?oz/mz:(oz>0?Infinity:1),p:mmPgetTwo(sz,oz),sim:sz}}
 const outl=res.filter(r=>r===0||r===1).length;return {res,ks,disp,zero,outliers:outl,nsim,seed,fit,ev:Array.from(ev),family:M.family}}
/* ---------- model selection (AIC / AICc) ---------- */
function mmIC(M,n){const k=M.npar,aic=-2*M.logLik+2*k,aicc=n-k-1>0?aic+2*k*(k+1)/(n-k-1):Infinity;return {k,ll:M.logLik,aic,aicc}}
function mmICTable(list,n){const ic=list.map(x=>({...x,...mmIC(x.M,n)})),best=Math.min(...ic.map(r=>r.aicc)),w=ic.map(r=>Math.exp(-(r.aicc-best)/2)),sw=w.reduce((s,v)=>s+v,0);ic.forEach((r,i)=>{r.delta=r.aicc-best;r.weight=w[i]/sw});return ic}
function mmSelCandidates(R,withFam){const c=R.c,preds=c.preds.slice(),inter=R.spec.inter,out=[],fams=withFam&&(c.fam==='poisson'||c.fam==='nbinom')?['poisson','nbinom']:[c.fam];
 const P=preds.length;for(let mask=0;mask<(1<<P);mask++){const sub=preds.filter((_,i)=>mask&(1<<i));const vars=[{sub,inter:null}];if(inter&&inter.every(t=>sub.includes(t)))vars.push({sub,inter});vars.forEach(v=>fams.forEach(f=>out.push({...v,fam:f})))}
 return out.sort((a,b)=>a.sub.length+(a.inter?1:0)-(b.sub.length+(b.inter?1:0)))}
function mmSelLabel(x){const t=[...x.sub,...(x.inter?[x.inter.join(':')]:[])];return t.length?t.join(' + '):'(intercept only)'}
const INX_RFUN=["## Base-R transcription of the point estimators in iNEXT 3.0.2 (Chao et al. 2014; Hsieh, Ma & Chao 2016).", "## x: abundance counts, or c(T, incidence frequencies) when inc = TRUE.", "inx_split <- function(x, inc) {", "  if (inc) list(N = x[1], y = x[-1][x[-1] > 0], U = sum(x[-1])) else list(N = sum(x), y = x[x > 0], U = sum(x))", "}", "inx_f0 <- function(y, N) { f1 <- sum(y == 1); f2 <- sum(y == 2); if (f2 == 0) (N - 1) / N * f1 * (f1 - 1) / 2 else (N - 1) / N * f1^2 / 2 / f2 }", "## rarefied Hill numbers at integer size m < N (iNEXT's RTD / RTD_inc)", "inx_rtd <- function(y, N, U, m, inc) {", "  fh <- sapply(1:m, function(k) { ok <- y >= k & y <= N - m + k; sum(exp(lchoose(y[ok], k) + lchoose(N - y[ok], m - k) - lchoose(N, m))) })", "  k <- 1:m; Ut <- if (inc) m * U / N else m", "  c(sum(fh), exp(-sum(k / Ut * log(k / Ut) * fh)), 1 / sum((k / Ut)^2 * fh))", "}", "inx_obs <- function(y, U) { p <- y / U; c(length(y), exp(-sum(p * log(p))), 1 / sum(p^2)) }", "inx_asy <- function(y, N, U, inc) {", "  f1 <- sum(y == 1); f2 <- sum(y == 2); S <- length(y)", "  A <- if (f2 > 0 && f1 > 0) 2 * f2 / ((N - 1) * f1 + 2 * f2) else if (f2 == 0 && f1 > 1) 2 / ((N - 1) * (f1 - 1) + 2) else 1", "  tail <- if (A == 1) 0 else (f1 / N) * (1 - A)^(1 - N) * round(-log(A) - sum((1 - A)^(1:(N - 1)) / (1:(N - 1))), 12)", "  yy <- y[y <= N - 1]; h <- sum(sapply(yy, function(v) v / N * sum(1 / (v:(N - 1)))))", "  if (!inc) c(S + inx_f0(y, N), exp(h + tail), 1 / sum(y * (y - 1) / N / (N - 1)))", "  else c(S + inx_f0(y, N), exp((N / U) * (h + tail) + log(U / N)), (U / N)^2 / sum(y * (y - 1) / N / (N - 1)))", "}", "inx_chat_int <- function(y, N, U, m, inc) {", "  f1 <- sum(y == 1); f0 <- inx_f0(y, N); A <- if (f1 > 0) N * f0 / (N * f0 + f1) else 1; D <- if (inc) U else N", "  if (m < N) { yy <- y[(N - y) >= m]; 1 - sum(yy / D * exp(lgamma(N - yy + 1) - lgamma(N - yy - m + 1) - lgamma(N) + lgamma(N - m))) }", "  else if (m == N) 1 - f1 / D * A else 1 - f1 / D * A^(m - N + 1)", "}", "inx_chat <- function(x, m, inc = FALSE) {", "  s <- inx_split(x, inc)", "  sapply(m, function(mm) if (mm < s$N && mm != round(mm)) (ceiling(mm) - mm) * inx_chat_int(s$y, s$N, s$U, floor(mm), inc) + (mm - floor(mm)) * inx_chat_int(s$y, s$N, s$U, ceiling(mm), inc)", "                         else inx_chat_int(s$y, s$N, s$U, mm, inc))", "}", "## Hill numbers q = 0, 1, 2 at size m (rarefaction, observed or extrapolation); returns a 3 x length(m) matrix", "inx_qd <- function(x, m, inc = FALSE) {", "  s <- inx_split(x, inc); y <- s$y; N <- s$N; U <- s$U", "  obs <- inx_obs(y, U); asy <- inx_asy(y, N, U, inc); r1 <- inx_rtd(y, N, U, N - 1, inc)", "  beta <- ifelse(asy != r1, (obs - r1) / (asy - r1), 0)", "  one <- function(mm) {", "    if (mm < N) { if (mm == round(mm)) inx_rtd(y, N, U, mm, inc) else (ceiling(mm) - mm) * inx_rtd(y, N, U, floor(mm), inc) + (mm - floor(mm)) * inx_rtd(y, N, U, ceiling(mm), inc) }", "    else if (mm == N) obs", "    else { e <- obs + (asy - obs) * (1 - (1 - beta)^(mm - N))", "      e[3] <- if (inc) 1 / ((1 / mm) * (N / U) + (1 - 1 / mm) * sum(y * (y - 1) / U^2 / (1 - 1 / N))) else 1 / ((1 / mm) + (1 - 1 / mm) * sum(y * (y - 1) / N / (N - 1)))", "      e }", "  }", "  sapply(m, one)", "}", "## sample size that reaches coverage C (iNEXT's invChat, solved exactly)", "inx_m_for_C <- function(x, C, inc = FALSE) {", "  s <- inx_split(x, inc); y <- s$y; N <- s$N; U <- s$U; refC <- inx_chat(x, N, inc)", "  if (abs(refC - C) < 1e-14) return(N)", "  if (C < refC) { mm <- uniroot(function(m) inx_chat(x, m, inc) - C, c(0, N), tol = 1e-12)$root }", "  else { f1 <- sum(y == 1); f2 <- sum(y == 2); D <- if (inc) U else N", "    A <- if (f1 > 0 && f2 > 0) (N - 1) * f1 / ((N - 1) * f1 + 2 * f2) else if (f1 > 1 && f2 == 0) (N - 1) * (f1 - 1) / ((N - 1) * (f1 - 1) + 2) else 0", "    mm <- N + if (A == 0) 0 else (log(D / f1) + log(1 - C)) / log(A) - 1 }", "  max(mm, 1)", "}", "## iNEXT's default knots: 40 sizes from 1 to the endpoint, the reference sample in the middle", "inx_knots <- function(N, endpoint = 2 * N, knots = 40) {", "  m <- if (endpoint <= N) floor(seq(1, endpoint, length.out = floor(knots))) else", "    c(floor(seq(1, N - 1, length.out = floor(knots / 2) - 1)), N, floor(seq(N + 1, endpoint, length.out = floor(knots / 2))))", "  unique(c(1, m[-1]))", "}"];
/* ===================== v1.35 Hill numbers: rarefaction & extrapolation (iNEXT approach) =====================
   Chao, Gotelli, Hsieh, Sander, Ma, Colwell & Ellison (2014) Ecol. Monogr. 84: 45–67; Hsieh, Ma & Chao (2016) MEE 7: 1451–1456.
   Point estimators follow iNEXT 3.0.2 exactly; size-based curves use hypergeometric expectations, coverage is inverted exactly. */
let INX_KLC=null;
function inxKL(N){if(INX_KLC&&INX_KLC.length>N)return INX_KLC;const t=new Float64Array(N+2);for(let k=2;k<=N+1;k++)t[k]=k*Math.log(k);INX_KLC=t;return t}
function inxLF(N){const lf=new Float64Array(N+2);let s=0,c=0;for(let k=1;k<=N+1;k++){const y=Math.log(k)-c,t=s+y;c=(t-s)-y;s=t;lf[k]=s}return lf}
function inxPrep(raw,inc,nT,name){const y=raw.filter(v=>v>0).slice().sort((a,b)=>b-a),U=y.reduce((s,v)=>s+v,0),N=inc?nT:U;
 const tab=new Map();y.forEach(v=>tab.set(v,(tab.get(v)||0)+1));const vals=[...tab.keys()].sort((a,b)=>a-b),cnt=vals.map(v=>tab.get(v));
 const f=k=>tab.get(k)||0,f1=f(1),f2=f(2),f0=f2===0?(N-1)/N*f1*(f1-1)/2:(N-1)/N*f1*f1/2/f2,Acov=f1>0?N*f0/(N*f0+f1):1;
 const a={name:name||'',inc:!!inc,y,U,N,S:y.length,vals,cnt,f1,f2,f0,Acov,D:inc?U:N,lf:inxLF(N),fk:Array.from({length:10},(_,i)=>f(i+1))};
 a.s2=vals.reduce((s,v,i)=>s+cnt[i]*v*(v-1),0);a.obs=inxObs(a);a.asy=inxAsy(a);a.r1=N>1?inxRare(a,N-1):a.obs;a.beta=a.asy.map((v,i)=>v!==a.r1[i]?(a.obs[i]-a.r1[i])/(v-a.r1[i]):0);return a}
function inxLc(a,n,k){return k<0||k>n?-Infinity:a.lf[n]-a.lf[k]-a.lf[n-k]}
function inxObs(a){let H=0,P2=0;a.vals.forEach((v,i)=>{const p=v/a.U;H-=a.cnt[i]*p*Math.log(p);P2+=a.cnt[i]*p*p});return [a.S,Math.exp(H),1/P2]}
/* asymptotic estimators: Chao1/Chao2, Chao–Wang–Jost entropy, Simpson (iNEXT's Diversity_profile, q = 0, 1, 2) */
function inxAsy(a){const N=a.N,f1=a.f1,f2=a.f2;let A=f2>0&&f1>0?2*f2/((N-1)*f1+2*f2):f2===0&&f1>1?2/((N-1)*(f1-1)+2):1;
 let tail=0;if(A!==1&&f1>0){let q1=0;for(let r=1;r<N;r++)q1+=Math.pow(1-A,r)/r;const pw=Math.pow(1-A,1-N),d=Math.round((-Math.log(A)-q1)*1e12)/1e12;
  if(Number.isFinite(pw)&&pw<1e300)tail=f1/N*pw*d;else{let t=0;for(let r=N;r<N+1e7;r++){const v=Math.pow(1-A,r-N+1)/r;t+=v;if(v<1e-17*t)break}tail=f1/N*t}}
 const Hn=new Float64Array(N+1);for(let k=1;k<=N;k++)Hn[k]=Hn[k-1]+1/k;let h=0;a.vals.forEach((v,i)=>{if(v<=N-1)h+=a.cnt[i]*v/N*(Hn[N-1]-Hn[v-1])});
 const q0=a.S+a.f0,q2=a.inc?Math.pow(a.U/N,2)/(a.s2/N/(N-1)):1/(a.s2/N/(N-1)),q1=a.inc?Math.exp((N/a.U)*(h+tail)+Math.log(a.U/N)):Math.exp(h+tail);return [q0,q1,q2]}
/* E[Y log Y] for Y ~ hypergeometric (population N, x successes, m draws), summed from the mode outwards */
function inxEYlogY(a,x,m){const N=a.N,lo=Math.max(0,m-(N-x)),hi=Math.min(x,m);if(hi<=1)return 0;let k0=Math.floor((m+1)*(x+1)/(N+2));k0=Math.min(hi,Math.max(lo,k0));
 const p0=Math.exp(inxLc(a,x,k0)+inxLc(a,N-x,m-k0)-inxLc(a,N,m)),KL=inxKL(N);let s=p0*KL[k0],p=p0;
 for(let k=k0;k<hi;k++){p*=(x-k)*(m-k)/((k+1)*(N-x-m+k+1));s+=p*KL[k+1];if(p<1e-18*p0&&k>k0+3)break}
 p=p0;for(let k=k0;k>lo;k--){p*=k*(N-x-m+k)/((x-k+1)*(m-k+1));s+=p*KL[k-1];if(p<1e-18*p0&&k<k0-3)break}return s}
/* rarefied Hill numbers q = 0, 1, 2 at integer size m < N (iNEXT's RTD / RTD_inc) */
function inxRare(a,m){const N=a.N,Ut=a.inc?m*a.U/N:m;let q0=0,el=0,ey2=0;const lcm=inxLc(a,N,m);
 a.vals.forEach((x,i)=>{const c=a.cnt[i];q0+=c*(N-x<m?1:1-Math.exp(inxLc(a,N-x,m)-lcm));el+=c*inxEYlogY(a,x,m);const mu=m*x/N;ey2+=c*(N>1?mu*(1-x/N)*(N-m)/(N-1)+mu*mu:mu*mu)});
 return [q0,Math.exp(Math.log(Ut)-el/Ut),Ut*Ut/ey2]}
function inxD(a,m){const N=a.N;if(m<N){if(m===Math.round(m))return inxRare(a,m);const lo=Math.floor(m),hi=Math.ceil(m),A=inxRareOrObs(a,lo),B=inxRareOrObs(a,hi);return A.map((v,i)=>(hi-m)*v+(m-lo)*B[i])}
 if(m===N)return a.obs.slice();const e=a.obs.map((o,i)=>o+(a.asy[i]-o)*(1-Math.pow(1-a.beta[i],m-N)));
 e[2]=a.inc?1/((1/m)*(N/a.U)+(1-1/m)*a.s2/(a.U*a.U)/(1-1/N)):1/((1/m)+(1-1/m)*a.s2/N/(N-1));return e}
function inxRareOrObs(a,m){return m>=a.N?a.obs.slice():m<1?[0,0,0]:inxRare(a,m)}
/* sample coverage (iNEXT's Chat.Ind / Chat.Sam) */
function inxCint(a,m){const N=a.N;if(m<N){let s=0;const l=a.lf[N-1]-a.lf[N-1-m];a.vals.forEach((x,i)=>{if(N-x>=m)s+=a.cnt[i]*x/a.D*Math.exp(a.lf[N-x]-a.lf[N-x-m]-l)});return 1-s}
 return m===N?1-a.f1/a.D*a.Acov:1-a.f1/a.D*Math.pow(a.Acov,m-N+1)}
function inxC(a,m){if(m<a.N&&m!==Math.round(m)){const lo=Math.floor(m),hi=Math.ceil(m);return (hi-m)*inxCint(a,lo)+(m-lo)*inxCint(a,hi)}return inxCint(a,m)}
/* size that reaches coverage C (iNEXT's invChat; solved exactly on its piecewise-linear coverage curve) */
function inxMforC(a,C){const N=a.N,ref=inxCint(a,N);if(Math.abs(ref-C)<1e-14)return N;let mm;
 if(C<ref){let lo=0,hi=N;while(hi-lo>1){const mid=(lo+hi)>>1;if(inxCint(a,mid)<C)lo=mid;else hi=mid}const cl=inxCint(a,lo),ch=inxCint(a,hi);mm=ch>cl?lo+(C-cl)/(ch-cl):hi}
 else{const f1=a.f1,f2=a.f2,A=f1>0&&f2>0?(N-1)*f1/((N-1)*f1+2*f2):f1>1&&f2===0?(N-1)*(f1-1)/((N-1)*(f1-1)+2):0;mm=N+(A===0?0:(Math.log(a.D/f1)+Math.log(1-C))/Math.log(A)-1)}
 return Math.max(mm,1)}
function inxKnots(N,end,K=40){const sq=(f,t,n)=>Array.from({length:n},(_,i)=>Math.floor(n===1?f:i===n-1?t:f+i*(t-f)/(n-1)));let m;
 if(end<=N)m=sq(1,end,Math.floor(K));else m=[...sq(1,N-1,Math.floor(K/2)-1),N,...sq(N+1,end,Math.floor(K/2))];m=[1,...m.slice(1)];return [...new Set(m)]}
/* bootstrap assemblage (iNEXT's EstiBootComm.Ind / .Sam) */
function inxBootProbs(a){const N=a.N,f0=a.f0,A=a.Acov,al=a.f1/N*A;let b=0;a.y.forEach(v=>{b+=v/N*Math.pow(1-v/N,N)});const w=f0===0?0:al/b,p=a.y.map(v=>v/N*(1-w*Math.pow(1-v/N,N))),u=Math.ceil(f0);for(let i=0;i<u;i++)p.push(al/u);return p}
function inxBinom(r,n,p){if(n<=0||p<=0)return 0;if(p>=1)return n;if(p>0.5)return n-inxBinom(r,n,1-p);const q=1-p,mu=n*p;
 if(mu<30){let f=Math.pow(q,n),F=f,k=0;const U=r.u();while(U>F&&k<n){f*=p/q*(n-k)/(k+1);k++;F+=f}return k}
 const md=Math.floor((n+1)*p),pm=Math.exp(logGamma(n+1)-logGamma(md+1)-logGamma(n-md+1)+md*Math.log(p)+(n-md)*Math.log(q));let U=r.u()-pm;if(U<=0)return md;
 let up=md,dn=md,pu=pm,pd=pm;for(;;){if(up<n){pu*=p/q*(n-up)/(up+1);up++;U-=pu;if(U<=0)return up}if(dn>0){pd*=q/p*dn/(n-dn+1);dn--;U-=pd;if(U<=0)return dn}if(up>=n&&dn<=0)return md}}
function inxBootSample(a,r){const p=inxBootProbs(a);if(a.inc){const z=p.map(pi=>inxBinom(r,a.N,pi));return z.some(v=>v>0)?z:null}
 let rem=a.N,mass=p.reduce((s,v)=>s+v,0);return p.map(pi=>{if(rem<=0||mass<=0){mass-=pi;return 0}const k=inxBinom(r,rem,Math.min(1,pi/mass));rem-=k;mass-=pi;return k})}
function inxSD(v){const x=v.filter(Number.isFinite);if(x.length<2)return NaN;const m=x.reduce((s,t)=>s+t,0)/x.length;return Math.sqrt(x.reduce((s,t)=>s+(t-m)*(t-m),0)/(x.length-1))}
/* full analysis of one assemblage: summary, asymptotes, size- and coverage-based curves, standardized estimates, bootstrap s.e. */
function inxAnalyse(a,o){const N=a.N,end=o.endpoint||2*N,ms=inxKnots(N,end,o.knots||40),qd=ms.map(m=>inxD(a,m)),sc=ms.map(m=>inxC(a,m));
 const lv=o.levels||{},mS=lv.size,mC=Number.isFinite(lv.cov)?inxMforC(a,lv.cov):NaN;
 const res={a,ms,qd,sc,end,std:{size:Number.isFinite(mS)?{m:mS,qd:inxD(a,mS),sc:inxC(a,mS)}:null,cov:Number.isFinite(mC)?{m:mC,qd:inxD(a,mC),sc:inxC(a,mC)}:null}};
 const B=o.nboot||0;res.nboot=B;if(B>1&&a.S>1){const r=mmSampler(o.seed||1),bs=[];let used=0;
  for(let b=0;b<B;b++){const z=inxBootSample(a,r);if(!z)continue;const bb=inxPrep(z,a.inc,N);used++;
   const cov=sc.map(C=>inxD(bb,inxMforC(bb,C)));bs.push({qd:ms.map(m=>inxD(bb,m)),sc:ms.map(m=>inxC(bb,m)),cov,asy:bb.asy,obs:bb.obs,
    s:res.std.size?inxD(bb,mS):null,sS:res.std.size?inxC(bb,mS):null,c:res.std.cov?inxD(bb,inxMforC(bb,lv.cov)):null})}
  res.nbootUsed=used;const sd=f=>inxSD(bs.map(f));
  res.se={qd:ms.map((_,j)=>[0,1,2].map(q=>sd(x=>x.qd[j][q]))),sc:ms.map((_,j)=>sd(x=>x.sc[j])),cov:ms.map((_,j)=>[0,1,2].map(q=>sd(x=>x.cov[j][q]))),asy:[0,1,2].map(q=>sd(x=>x.asy[q])),
   size:res.std.size?[0,1,2].map(q=>sd(x=>x.s[q])):null,sizeSC:res.std.size?sd(x=>x.sS):null,covq:res.std.cov?[0,1,2].map(q=>sd(x=>x.c[q])):null}}
 return res}
function inxMethod(m,N){return m<N?'Rarefaction':m===N?'Observed':'Extrapolation'}
/* ---------- Biology Toolkit tab: rarefaction & extrapolation with Hill numbers ---------- */
const INX_COL=['#0072B2','#D55E00','#009E73','#CC79A7','#E69F00','#56B4E9','#555555','#B8860B'],INX_Q=['Species richness (q = 0)','Shannon diversity (q = 1)','Simpson diversity (q = 2)'],INX_QS=['q = 0','q = 1','q = 2'];
const INX_EX={abundance:'Species, Girdled, Logged\n# spider counts from the iNEXT package (Sackett et al. 2011) — compare with iNEXT’s published output\nsp1, 46, 88\nsp2, 22, 22\nsp3, 17, 16\nsp4, 15, 15\nsp5, 15, 13\nsp6, 9, 10\nsp7, 8, 8\nsp8, 6, 8\nsp9, 6, 7\nsp10, 4, 7\nsp11, 2, 7\nsp12, 2, 5\nsp13, 2, 4\nsp14, 2, 4\nsp15, 1, 4\nsp16, 1, 3\nsp17, 1, 3\nsp18, 1, 3\nsp19, 1, 3\nsp20, 1, 2\nsp21, 1, 2\nsp22, 1, 2\nsp23, 1, 2\nsp24, 1, 1\nsp25, 1, 1\nsp26, 1, 1\nsp27, 0, 1\nsp28, 0, 1\nsp29, 0, 1\nsp30, 0, 1\nsp31, 0, 1\nsp32, 0, 1\nsp33, 0, 1\nsp34, 0, 1\nsp35, 0, 1\nsp36, 0, 1\nsp37, 0, 1',
 incidence_freq:'Species, Pond edge, Paddy field\nSampling units, 12, 10\nCeriagrion coromandelianum, 11, 9\nIschnura aurora, 9, 7\nAgriocnemis pygmaea, 6, 8\nPseudagrion microcephalum, 4, 2\nPseudagrion rubriceps, 3, 0\nOnychargia atrocyana, 2, 0\nCopera marginipes, 1, 0\nAgriocnemis femina, 1, 3\nCeriagrion cerinorubellum, 2, 1\nIschnura senegalensis, 0, 1\nRhodischnura nursei, 0, 1',
 incidence_raw:'Unit, Habitat, Ceriagrion coromandelianum, Ischnura aurora, Agriocnemis pygmaea, Pseudagrion rubriceps, Onychargia atrocyana, Copera marginipes\nT1, Pond, 1, 1, 0, 1, 0, 0\nT2, Pond, 1, 0, 1, 0, 1, 0\nT3, Pond, 1, 1, 1, 0, 0, 0\nT4, Pond, 0, 1, 1, 1, 0, 0\nT5, Pond, 1, 1, 0, 0, 0, 1\nT6, Paddy, 1, 1, 1, 0, 0, 0\nT7, Paddy, 1, 0, 1, 0, 0, 0\nT8, Paddy, 1, 1, 1, 0, 0, 0\nT9, Paddy, 0, 1, 1, 0, 0, 0\nT10, Paddy, 1, 1, 0, 0, 0, 0'};
const INX_HELP={abundance:'<b>Abundance</b> (individuals counted): one species per row and one column of counts per assemblage (site, habitat, treatment), with a header row naming the assemblages, e.g. <code>Species, Girdled, Logged</code>. A single assemblage can be given as <code>name, count</code> lines, as in Diversity indices.',
 incidence_freq:'<b>Incidence frequencies</b>: for each species, the number of sampling units (plots, traps, transects, survey days) in which it was found; one column per assemblage. Add a row named <code>Sampling units</code> with the number of units surveyed in each assemblage (iNEXT’s format with this number first also works).',
 incidence_raw:'<b>Presence/absence table</b>: one row per sampling unit, one column per species (header row of species names), values 1/0 or counts. To compare assemblages, put a column named <code>Habitat</code>, <code>Site</code>, <code>Group</code>, <code>Treatment</code> or <code>Assemblage</code> after the unit name — the layout of <i>Richness &amp; accumulation</i> plus that column.'};
/* ---- parsing ---- */
function inxSplit(l,d){return d?l.split(d).map(x=>x.trim()):(m=>m?[m[1].trim(),m[2]]:[l.trim()])(l.trim().match(/^(.*?)[\s]+(-?[\d.]+)$/))}
function inxIsNum(v){return v!==''&&v!==undefined&&Number.isFinite(Number(v))}
function inxParse(type,text){const lines=String(text||'').replace(/\r/g,'').split('\n').map(l=>l.replace(/\s+$/,'')).filter(l=>l.trim()&&!l.trim().startsWith('#'));if(!lines.length)return {error:'Enter your data, or click Use example data.'};
 const d=lines.some(l=>l.includes('\t'))?'\t':lines.some(l=>l.includes(';'))&&!lines.some(l=>l.includes(','))?';':lines.some(l=>l.includes(','))?',':null,rows=lines.map(l=>inxSplit(l,d)),notes=[];
 if(type==='incidence_raw'){if(rows.length<3)return {error:'Enter a header row of species names and at least two sampling units.'};const head=rows[0],body=rows.slice(1),named=body.every(r=>!inxIsNum(r[0])),gi=named&&/^(assemblage|habitat|site|group|treatment|community|area|zone|season)s?$/i.test(head[1]||'')?1:-1,off=named?1+(gi>0?1:0):0;
  let sp=head.slice(head.length===body[0].length?off:Math.max(0,off-1));const ns=body[0].length-off;if(sp.length!==ns)sp=Array.from({length:ns},(_,i)=>'Species '+(i+1));const groups=new Map();
  for(let i=0;i<body.length;i++){const r=body[i],v=r.slice(off).map(x=>x===''?0:Number(x));if(v.length!==ns)return {error:`Row ${i+2} has ${v.length} values but there are ${ns} species.`};if(v.some(x=>!(x>=0)))return {error:`Row ${i+2} contains a non-numeric or negative value.`};const g=gi>0?(r[1]||'(blank)'):'All sampling units';if(!groups.has(g))groups.set(g,{T:0,y:new Array(ns).fill(0)});const G=groups.get(g);G.T++;v.forEach((x,j)=>{if(x>0)G.y[j]++})}
  return {inc:true,species:sp,asm:[...groups].map(([name,G])=>({name,raw:G.y,nT:G.T})),notes}}
 let head=null;const first=rows[0];if(first.slice(1).some(v=>v!==''&&!inxIsNum(v))||(first.length===1&&!inxIsNum(first[0])&&rows.length>1&&rows.slice(1).every(r=>r.length>1)))head=first;
 const body=head?rows.slice(1):rows,named=body.filter(r=>!inxIsNum(r[0])).length>=body.length/2,k=Math.max(...body.map(r=>r.length-(named?1:0)));if(!(k>=1))return {error:'No counts found.'};
 let names=head?(head.length===k+1?head.slice(1):head.length===k?head:null):null;if(!names||names.some(n=>!n))names=k===1?['Sample']:Array.from({length:k},(_,i)=>'Assemblage '+(i+1));
 const data=[],sp=[];let nT=null;const isT=s=>/^(sampling units?|units?|t|nt|number of (sampling )?units|no\.? of (sampling )?units|plots|traps|samples|surveys)$/i.test(String(s).trim());
 for(let i=0;i<body.length;i++){const r=body[i],nm=named?r[0]:'',v=(named?r.slice(1):r).map(x=>x===''||x===undefined?0:Number(x));while(v.length<k)v.push(0);
  if(v.some(x=>!Number.isFinite(x)||x<0))return {error:`Row “${r.join(', ')}” contains a non-numeric or negative value.`};
  if(type==='incidence_freq'&&nT===null&&(isT(nm)||(!named&&i===0))){nT=v;if(!named)notes.push('The first row was read as the number of sampling units (iNEXT format).');continue}
  if(v.some(x=>!Number.isInteger(x)))return {error:`${nm||'Row '+(i+1)}: ${type==='abundance'?'rarefaction needs whole-number counts of individuals':'incidence frequencies must be whole numbers'}.`};data.push(v);sp.push(nm||'Species '+(data.length))}
 if(type==='incidence_freq'){if(!nT)return {error:'Add a row named “Sampling units” giving the number of sampling units surveyed in each assemblage.'};for(let j=0;j<k;j++){if(!(Number.isInteger(nT[j])&&nT[j]>=1))return {error:`${names[j]}: the number of sampling units must be a whole number ≥ 1.`};const bad=data.findIndex(v=>v[j]>nT[j]);if(bad>=0)return {error:`${names[j]}: ${sp[bad]} is recorded in ${data[bad][j]} units but only ${nT[j]} were surveyed.`}}}
 return {inc:type!=='abundance',species:sp,asm:names.map((name,j)=>({name,raw:data.map(v=>v[j]),nT:nT?nT[j]:null})),notes}}
/* ---- helpers for results ---- */
function inxCI(est,se,z,lo0,hi1){if(!Number.isFinite(se))return [NaN,NaN];let l=est-z*se,u=est+z*se;if(lo0!==undefined)l=Math.max(lo0,l);if(hi1!==undefined)u=Math.min(hi1,u);return [l,u]}
function inxF(x,d=2){return !Number.isFinite(x)?(x===Infinity?'∞':'—'):bf(x,d)}
function inxCIs(ci,d=2){return Number.isFinite(ci[0])?`${inxF(ci[0],d)} – ${inxF(ci[1],d)}`:'—'}
function inxSizeName(S){return S.inc?'sampling units':'individuals'}
function inxStd(S,kind){return S.R.map(r=>{const st=r.std[kind],se=kind==='size'?r.se&&r.se.size:r.se&&r.se.covq;return st?{name:r.a.name,m:st.m,N:r.a.N,sc:st.sc,qd:st.qd,ci:st.qd.map((v,q)=>inxCI(v,se?se[q]:NaN,S.z,0)),far:st.m>2*r.a.N*(1+1e-9)}:null}).filter(Boolean)}
/* ---- plot ---- */
function inxTicks(lo,hi,n=5){if(!(hi>lo)){hi=lo+1}const raw=(hi-lo)/n,p=Math.pow(10,Math.floor(Math.log10(raw))),st=[1,2,2.5,5,10].map(k=>k*p).find(s=>s>=raw)||10*p,out=[];for(let v=Math.ceil(lo/st-1e-9)*st;v<=hi+1e-9*st;v+=st)out.push(+v.toPrecision(12));return out}
function inxSeries(S,kind,q){return S.R.map((r,i)=>{const a=r.a,se=r.se;const pts=r.ms.map((m,j)=>{let x,y,s;if(kind==='comp'){x=m;y=r.sc[j];s=se?se.sc[j]:NaN}else if(kind==='size'){x=m;y=r.qd[j][q];s=se?se.qd[j][q]:NaN}else{x=r.sc[j];y=r.qd[j][q];s=se?se.cov[j][q]:NaN}
  const ci=inxCI(y,s,S.z,0,kind==='comp'?1:undefined);return {x,y,lo:ci[0],hi:ci[1],m}});return {name:a.name,col:INX_COL[i%INX_COL.length],N:a.N,pts}})}
function inxPlot(S,kind,q,W=380,H=270){const ser=inxSeries(S,kind,q),m={l:50,r:12,t:24,b:42},all=ser.flatMap(s=>s.pts);if(!all.length)return '';
 let x0=kind==='cov'?Math.min(...all.map(p=>p.x)):0,x1=Math.max(...all.map(p=>p.x));if(kind==='cov'){x0=Math.max(0,Math.floor(x0*20)/20);x1=Math.min(1,Math.ceil(x1*100)/100)}
 const yv=all.flatMap(p=>[p.y,Number.isFinite(p.hi)?p.hi:p.y]).filter(Number.isFinite),y1=kind==='comp'?1:Math.max(...yv)*1.04||1,y0=0,X=v=>m.l+(v-x0)/(x1-x0||1)*(W-m.l-m.r),Y=v=>H-m.b-(v-y0)/(y1-y0||1)*(H-m.t-m.b);
 const xt=inxTicks(x0,x1,kind==='cov'?4:5).filter(v=>v>=x0-1e-9&&v<=x1+1e-9).map(v=>[X(v),kind==='cov'?bf(100*v,0)+'%':(v>=1e4?v.toExponential(0):String(v))]),yt=inxTicks(y0,y1,5).filter(v=>v<=y1+1e-9).map(v=>[Y(v),kind==='comp'?bf(100*v,0)+'%':String(v)]);
 const pl=p=>p.map(v=>`${X(v.x).toFixed(1)},${Y(v.y).toFixed(1)}`).join(' ');let g='';
 ser.forEach(s=>{const ok=s.pts.filter(p=>Number.isFinite(p.lo));if(ok.length>1)g+=`<polygon points="${ok.map(p=>`${X(p.x).toFixed(1)},${Y(p.hi).toFixed(1)}`).join(' ')} ${ok.slice().reverse().map(p=>`${X(p.x).toFixed(1)},${Y(p.lo).toFixed(1)}`).join(' ')}" fill="${s.col}" fill-opacity="0.13" stroke="none"/>`});
 ser.forEach(s=>{const ra=s.pts.filter(p=>p.m<=s.N),ex=s.pts.filter(p=>p.m>=s.N),ref=s.pts.find(p=>p.m===s.N);g+=`<polyline fill="none" stroke="${s.col}" stroke-width="2.2" points="${pl(ra)}"/>`;if(ex.length>1)g+=`<polyline fill="none" stroke="${s.col}" stroke-width="2.2" stroke-dasharray="6,4" points="${pl(ex)}"/>`;
  if(ref)g+=`<circle cx="${X(ref.x)}" cy="${Y(ref.y)}" r="4.5" fill="${s.col}"><title>${esc(s.name)} — reference sample: ${kind==='cov'?bf(100*ref.x,1)+'% coverage, ':''}${kind==='comp'?bf(100*ref.y,1)+'% coverage':bf(ref.y,2)}</title></circle>`});
 const xl=kind==='cov'?'Sample coverage':`Number of ${inxSizeName(S)}`,yl=kind==='comp'?'Sample coverage':['Species richness','Shannon diversity','Simpson diversity'][q],ttl=kind==='comp'?'Sample completeness curve':INX_QS[q];
 return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;max-width:${W*1.5}px" role="img" aria-label="${ttl}" xmlns="http://www.w3.org/2000/svg">${bioSvgAxes(W,H,m,xl,yl,xt,yt)}<text x="${m.l}" y="14" font-size="12" font-weight="600" fill="#334155">${ttl}</text>${g}</svg>`}
function inxLegend(S){return `<div style="display:flex;flex-wrap:wrap;gap:6px 16px;font-size:12px;margin:6px 0">${S.R.map((r,i)=>`<span><span style="display:inline-block;width:18px;height:3px;background:${INX_COL[i%INX_COL.length]};vertical-align:middle;margin-right:5px"></span>${esc(r.a.name)}</span>`).join('')}<span class="muted">—— rarefaction &nbsp; - - - extrapolation &nbsp; ● reference sample${S.B>1?` &nbsp; shaded: ${S.conf}% CI`:''}</span></div>`}
function inxCSV(S){const f=x=>Number.isFinite(x)?+x.toPrecision(10):'',rows=[['Section','Assemblage','Order q / statistic','Size','Method','Sample coverage','Estimate','s.e.','Lower CI','Upper CI']];
 S.R.forEach(r=>{const a=r.a;[[S.inc?'Sampling units (T)':'Individuals (n)',a.N],...(S.inc?[['Detections (U)',a.U]]:[]),['Species observed',a.S],['Sample coverage',inxC(a,a.N)],...a.fk.map((v,i)=>[(S.inc?'Q':'f')+(i+1),v])].forEach(([k,v])=>rows.push(['Data summary',a.name,k,'','','',f(v),'','','']))});
 S.R.forEach(r=>[0,1,2].forEach(q=>{const a=r.a,se=r.se?r.se.asy[q]:NaN,ci=inxCI(a.asy[q],se,S.z,q===0?a.S:0);rows.push(['Asymptotic (observed)',a.name,INX_QS[q],a.N,'Observed',f(inxC(a,a.N)),f(a.obs[q]),'','','']);rows.push(['Asymptotic (estimated)',a.name,INX_QS[q],'','Asymptote','',f(a.asy[q]),f(se),f(ci[0]),f(ci[1])])}));
 S.R.forEach(r=>[0,1,2].forEach(q=>r.ms.forEach((m,j)=>{const se=r.se?r.se.qd[j][q]:NaN,ci=inxCI(r.qd[j][q],se,S.z,0),sse=r.se?r.se.sc[j]:NaN,sci=inxCI(r.sc[j],sse,S.z,0,1);rows.push(['Size-based curve',r.a.name,INX_QS[q],m,inxMethod(m,r.a.N),f(r.sc[j]),f(r.qd[j][q]),f(se),f(ci[0]),f(ci[1])])})));
 S.R.forEach(r=>[0,1,2].forEach(q=>r.ms.forEach((m,j)=>{const se=r.se?r.se.cov[j][q]:NaN,ci=inxCI(r.qd[j][q],se,S.z,0);rows.push(['Coverage-based curve',r.a.name,INX_QS[q],m,inxMethod(m,r.a.N),f(r.sc[j]),f(r.qd[j][q]),f(se),f(ci[0]),f(ci[1])])})));
 [['size','Standardized: equal size'],['cov','Standardized: equal coverage']].forEach(([k,lab])=>inxStd(S,k).forEach(r=>[0,1,2].forEach(q=>{const se=Number.isFinite(r.ci[q][0])?(r.ci[q][1]-r.qd[q])/S.z:NaN;rows.push([lab,r.name,INX_QS[q],f(r.m),inxMethod(r.m,r.N),f(r.sc),f(r.qd[q]),f(se),f(r.ci[q][0]),f(r.ci[q][1])])})));return rows}
function inxValCompute(I){const ar=v=>Array.isArray(v)?v:[v],names=ar(I.names),data=I.data.map(ar),A=data.map((v,i)=>inxPrep(v,I.inc,I.inc?ar(I.T)[i]:null,names[i])),o={};
 o.SC_ref=A.map(a=>inxC(a,a.N));o.D_obs=A.flatMap(a=>a.obs);o.D_asy=A.flatMap(a=>a.asy);
 if(I.m){const M=I.m.map(ar),D=A.flatMap((a,i)=>M[i].map(m=>inxD(a,m)));o.D0_m=D.map(d=>d[0]);o.D1_m=D.map(d=>d[1]);o.D2_m=D.map(d=>d[2]);o.SC_m=A.flatMap((a,i)=>M[i].map(m=>inxC(a,m)));o.knots_m=A.flatMap(a=>inxKnots(a.N,I.end||2*a.N,40))}
 const dS=Math.min(...A.map(a=>2*a.N)),dC=Math.min(...A.map(a=>inxC(a,2*a.N))),size=I.size==='default'?dS:I.size,cov=I.cov==='default'?dC:I.cov;o.levels_std=[dS,dC];
 if(size!==undefined&&size!==null)o.D_size=A.flatMap(a=>inxD(a,size));if(cov!==undefined&&cov!==null){const m=A.map(a=>inxMforC(a,cov));o.m_cov=m;o.D_cov=A.flatMap((a,i)=>inxD(a,m[i]))}return o}
/*fc-engine:end*/
