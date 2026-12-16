/* ===================== v1.16 — many sites: clustering & ordination (computation) ===================== */
function msRng(seed){let a=(Number(seed)>>>0)||1;return function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function msShuffle(a,rnd){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
/* ---------- transformations ---------- */
const MS_TRANSFORMS=[['none','None (raw values)'],['auto','Automatic, as vegan metaMDS (√ if max > 50, Wisconsin if max > 9)'],['sqrt','Square root'],['wis','Square root + Wisconsin double standardisation'],['log','log(x + 1)'],['pa','Presence / absence'],['rel','Relative abundance (row proportions)'],['hel','Hellinger'],['std','Standardise columns (z-scores) — PCA of measurements']];
function msWisconsin(X){const p=X[0].length,cm=Array(p).fill(0);X.forEach(r=>r.forEach((v,j)=>{if(v>cm[j])cm[j]=v}));const Y=X.map(r=>r.map((v,j)=>cm[j]>0?v/cm[j]:0));return Y.map(r=>{const s=r.reduce((a,b)=>a+b,0);return r.map(v=>s>0?v/s:0)})}
function msTransform(X,t){
 const max=Math.max(...X.flat());let note='';
 if(t==='auto'){let Y=X;const steps=[];if(max>50){Y=Y.map(r=>r.map(Math.sqrt));steps.push('square root')}if(max>9){Y=msWisconsin(Y);steps.push('Wisconsin double standardisation')}return {Y,note:steps.length?'Automatic transformation applied: '+steps.join(' + ')+'.':'Automatic transformation: values are small (max ≤ 9), so none was applied.'}}
 const f={none:r=>r,sqrt:r=>r.map(Math.sqrt),log:r=>r.map(v=>Math.log1p(v)),pa:r=>r.map(v=>v>0?1:0),rel:r=>{const s=r.reduce((a,b)=>a+b,0);return r.map(v=>s>0?v/s:0)},hel:r=>{const s=r.reduce((a,b)=>a+b,0);return r.map(v=>s>0?Math.sqrt(v/s):0)}};
 if(t==='wis')return {Y:msWisconsin(X.map(r=>r.map(Math.sqrt))),note};
 if(t==='std'){const n=X.length,p=X[0].length,Y=X.map(r=>r.slice());for(let j=0;j<p;j++){const c=X.map(r=>r[j]),m=c.reduce((a,b)=>a+b,0)/n,sd=Math.sqrt(c.reduce((a,b)=>a+(b-m)**2,0)/(n-1));Y.forEach(r=>r[j]=sd>0?(r[j]-m)/sd:0)}return {Y,note}}
 return {Y:X.map(f[t]||f.none),note};
}
/* ---------- distances (lower triangle stored as full matrix) ---------- */
const MS_DISTS=[['bray','Bray–Curtis'],['jac','Jaccard (presence/absence)'],['sor','Sørensen (presence/absence)'],['mh','Morisita–Horn'],['euc','Euclidean'],['hel','Hellinger (Euclidean on Hellinger-transformed data)'],['chord','Chord']];
function msDistance(X,m){
 const n=X.length,D=Array.from({length:n},()=>Array(n).fill(0)),rs=X.map(r=>r.reduce((a,b)=>a+b,0));
 const pre=m==='hel'?X.map((r,i)=>r.map(v=>rs[i]>0?Math.sqrt(v/rs[i]):0)):m==='chord'?X.map(r=>{const s=Math.sqrt(r.reduce((a,b)=>a+b*b,0));return r.map(v=>s>0?v/s:0)}):X;
 const sq=m==='mh'?X.map((r,i)=>r.reduce((a,b)=>a+b*b,0)/(rs[i]*rs[i])):null;
 for(let i=1;i<n;i++)for(let j=0;j<i;j++){let d;const a=pre[i],b=pre[j];
  if(m==='bray'){let num=0,den=0;for(let k=0;k<a.length;k++){num+=Math.abs(a[k]-b[k]);den+=a[k]+b[k]}d=den>0?num/den:0}
  else if(m==='jac'||m==='sor'){let A=0,B=0,C=0;for(let k=0;k<a.length;k++){const x=a[k]>0,y=b[k]>0;if(x&&y)A++;else if(x)B++;else if(y)C++}const s=m==='jac'?A/(A+B+C):2*A/(2*A+B+C);d=(A+B+C)>0?1-s:0}
  else if(m==='mh'){let xy=0;for(let k=0;k<a.length;k++)xy+=a[k]*b[k];d=1-2*xy/((sq[i]+sq[j])*rs[i]*rs[j])}
  else{let s=0;for(let k=0;k<a.length;k++)s+=(a[k]-b[k])**2;d=Math.sqrt(s)}
  D[i][j]=D[j][i]=Math.max(0,d)}
 return D;
}
function msLower(D){const v=[];const n=D.length;for(let j=0;j<n;j++)for(let i=j+1;i<n;i++)v.push(D[i][j]);return v}/* R dist order */
/* ---------- hierarchical clustering (Lance–Williams) ---------- */
const MS_HCLUST=[['average','UPGMA (average linkage)'],['ward.D2','Ward (ward.D2)'],['complete','Complete linkage'],['single','Single linkage']];
function msHclust(D,method){
 const n=D.length,sqr=method==='ward.D2',d=D.map(r=>r.map(v=>sqr?v*v:v)),size=Array(n).fill(1),active=Array(n).fill(true),id=Array.from({length:n},(_,i)=>-(i+1)),merge=[],height=[];
 for(let s=0;s<n-1;s++){let bi=-1,bj=-1,bd=Infinity;
  for(let i=0;i<n;i++)if(active[i])for(let j=i+1;j<n;j++)if(active[j]&&d[i][j]<bd-1e-12){bd=d[i][j];bi=i;bj=j}
  const ni=size[bi],nj=size[bj];
  for(let k=0;k<n;k++)if(active[k]&&k!==bi&&k!==bj){let v;const a=d[bi][k],b=d[bj][k];
   if(method==='single')v=Math.min(a,b);else if(method==='complete')v=Math.max(a,b);else if(method==='average')v=(ni*a+nj*b)/(ni+nj);else{const nk=size[k];v=((ni+nk)*a+(nj+nk)*b-nk*bd)/(ni+nj+nk)}
   d[bi][k]=d[k][bi]=v}
  const pair=[id[bi],id[bj]];if(pair[0]<0&&pair[1]<0)pair.sort((x,y)=>y-x);else if(pair[0]>0&&pair[1]>0)pair.sort((x,y)=>x-y);else if(pair[0]>0)pair.reverse();
  merge.push(pair);height.push(sqr?Math.sqrt(Math.max(0,bd)):bd);size[bi]=ni+nj;active[bj]=false;id[bi]=s+1}
 /* enforce monotone order for drawing (as R does for these methods) and leaf order */
 const order=[];const walk=k=>{const [a,b]=merge[k-1];[a,b].forEach(x=>x<0?order.push(-x-1):walk(x))};walk(n-1);
 return {merge,height,order,n};
}
function msCophenetic(h){const n=h.n,C=Array.from({length:n},()=>Array(n).fill(0)),mem=[];h.merge.forEach(([a,b],s)=>{const A=a<0?[-a-1]:mem[a-1],B=b<0?[-b-1]:mem[b-1];A.forEach(i=>B.forEach(j=>{C[i][j]=C[j][i]=h.height[s]}));mem[s]=A.concat(B)});return C}
function msCutree(h,k){const n=h.n;if(k>=n)return Array.from({length:n},(_,i)=>i+1);const mem=[],sets=Array.from({length:n},(_,i)=>[i]);let alive=new Set(Array.from({length:n},(_,i)=>-(i+1)));h.merge.slice(0,n-k).forEach(([a,b],s)=>{const A=a<0?[-a-1]:mem[a-1],B=b<0?[-b-1]:mem[b-1];mem[s]=A.concat(B);alive.delete(a);alive.delete(b);alive.add(s+1)});const cl=Array(n).fill(0);[...alive].forEach(x=>{const members=x<0?[-x-1]:mem[x-1];members.forEach(i=>cl[i]=x)});const lab=new Map(),out=Array(n);for(let i=0;i<n;i++){if(!lab.has(cl[i]))lab.set(cl[i],lab.size+1);out[i]=lab.get(cl[i])}return out}
/* ---------- symmetric eigen (cyclic Jacobi) ---------- */
function msEigenSym(A){const n=A.length,a=A.map(r=>r.slice()),V=Array.from({length:n},(_,i)=>{const r=Array(n).fill(0);r[i]=1;return r});
 for(let sweep=0;sweep<100;sweep++){let off=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)off+=a[i][j]*a[i][j];if(off<1e-22)break;
  for(let p=0;p<n;p++)for(let q=p+1;q<n;q++){if(Math.abs(a[p][q])<1e-300)continue;const th=(a[q][q]-a[p][p])/(2*a[p][q]),t=Math.sign(th||1)/(Math.abs(th)+Math.sqrt(th*th+1)),c=1/Math.sqrt(t*t+1),s=t*c;
   for(let k=0;k<n;k++){const akp=a[k][p],akq=a[k][q];a[k][p]=c*akp-s*akq;a[k][q]=s*akp+c*akq}
   for(let k=0;k<n;k++){const apk=a[p][k],aqk=a[q][k];a[p][k]=c*apk-s*aqk;a[q][k]=s*apk+c*aqk}
   for(let k=0;k<n;k++){const vkp=V[k][p],vkq=V[k][q];V[k][p]=c*vkp-s*vkq;V[k][q]=s*vkp+c*vkq}}}
 const idx=Array.from({length:n},(_,i)=>i).sort((x,y)=>a[y][y]-a[x][x]);return {values:idx.map(i=>a[i][i]),vectors:idx.map(i=>V.map(r=>r[i]))}/* vectors[k] = k-th eigenvector */
}
function msGower(D){const n=D.length,A=D.map(r=>r.map(v=>-0.5*v*v)),rm=A.map(r=>r.reduce((s,v)=>s+v,0)/n),gm=rm.reduce((s,v)=>s+v,0)/n;return A.map((r,i)=>r.map((v,j)=>v-rm[i]-rm[j]+gm))}
function msPCoA(D){const n=D.length,E=msEigenSym(msGower(D)),tol=1e-10*Math.max(...E.values.map(Math.abs));const vals=E.values.map(v=>Math.abs(v)<tol?0:v),pos=vals.filter(v=>v>0),sp=pos.reduce((a,b)=>a+b,0),sneg=vals.filter(v=>v<0).reduce((a,b)=>a-b,0);
 const pts=Array.from({length:n},(_,i)=>vals.map((v,k)=>v>0?E.vectors[k][i]*Math.sqrt(v):0).slice(0,pos.length));return {eig:vals,pts,pct:pos.map(v=>100*v/sp),negShare:sp>0?sneg/sp:0,E}}
function msPCA(Y){const n=Y.length,p=Y[0].length,m=Array(p).fill(0);Y.forEach(r=>r.forEach((v,j)=>m[j]+=v/n));const Xc=Y.map(r=>r.map((v,j)=>v-m[j]));
 /* eigen of the smaller cross-product */
 let sdev,scores,load;
 if(p<=n){const C=Array.from({length:p},(_,a)=>Array.from({length:p},(_,b)=>{let s=0;for(let i=0;i<n;i++)s+=Xc[i][a]*Xc[i][b];return s/(n-1)}));const E=msEigenSym(C);const r=Math.min(n,p);const tl=1e-12*Math.abs(E.values[0]);sdev=E.values.slice(0,r).map(v=>v>tl?Math.sqrt(v):0);load=E.vectors.slice(0,r);scores=Xc.map(row=>load.map(vec=>vec.reduce((s,w,j)=>s+w*row[j],0)))}
 else{const G=Xc.map(a=>Xc.map(b=>a.reduce((s,v,j)=>s+v*b[j],0)));const E=msEigenSym(G);const r=n;const tl=1e-12*Math.abs(E.values[0]);sdev=E.values.slice(0,r).map(v=>v>tl?Math.sqrt(v/(n-1)):0);scores=Array.from({length:n},(_,i)=>E.vectors.slice(0,r).map((u,k)=>u[i]*Math.sqrt(Math.max(0,E.values[k]))));load=E.vectors.slice(0,r).map((u,k)=>{const sv=Math.sqrt(Math.max(0,E.values[k]));return Array.from({length:p},(_,j)=>sv>0?u.reduce((s,ui,i)=>s+ui*Xc[i][j],0)/sv:0)})}
 /* sign convention: largest absolute loading positive */
 load.forEach((vec,k)=>{let big=0;vec.forEach(v=>{if(Math.abs(v)>Math.abs(big))big=v});if(big<0){load[k]=vec.map(v=>-v);scores.forEach(r=>r[k]=-r[k])}});
 const tv=sdev.reduce((s,v)=>s+v*v,0);return {sdev,pct:sdev.map(v=>100*v*v/tv),scores,load}}
/* ---------- NMDS (non-metric SMACOF, Kruskal stress-1, primary ties) ---------- */
function msIso(y){/* PAVA, returns fitted non-decreasing sequence */const v=[],w=[],len=[];for(const x of y){v.push(x);w.push(1);len.push(1);while(v.length>1&&v[v.length-2]>v[v.length-1]){const b=v.pop(),wb=w.pop(),lb=len.pop(),a=v.pop(),wa=w.pop(),la=len.pop();v.push((a*wa+b*wb)/(wa+wb));w.push(wa+wb);len.push(la+lb)}}const out=[];v.forEach((x,i)=>{for(let k=0;k<len[i];k++)out.push(x)});return out}
function msNmdsSetup(D){const n=D.length,pairs=[];for(let j=0;j<n;j++)for(let i=j+1;i<n;i++)pairs.push([i,j,D[i][j]]);pairs.sort((a,b)=>a[2]-b[2]);const blocks=[];let s=0;for(let t=1;t<=pairs.length;t++){if(t===pairs.length||pairs[t][2]>pairs[s][2]+1e-12){blocks.push([s,t]);s=t}}return {n,pairs,blocks}}
function msConfDist(X,pairs){return pairs.map(([i,j])=>{let s=0;for(let k=0;k<X[i].length;k++)s+=(X[i][k]-X[j][k])**2;return Math.sqrt(s)})}
function msDisparities(S,d){d=Array.from(d);/* primary approach: within tied dissimilarities order by current distance */const ord=[];S.blocks.forEach(([a,b])=>{const idx=[];for(let t=a;t<b;t++)idx.push(t);if(b-a>1)idx.sort((x,y)=>d[x]-d[y]);ord.push(...idx)});const fit=msIso(ord.map(t=>d[t])),dh=Array(d.length);ord.forEach((t,k)=>dh[t]=fit[k]);return dh}
function msStress1(d,dh){let a=0,b=0;for(let t=0;t<d.length;t++){a+=(d[t]-dh[t])**2;b+=d[t]*d[t]}return b>0?Math.sqrt(a/b):0}
function msNmdsRun(S,X0,maxit=1000,tol=1e-7){const n=S.n,k=X0[0].length,P=S.pairs,m=P.length,pi=P.map(p=>p[0]),pj=P.map(p=>p[1]);let X=X0.map(r=>r.slice()),prev=Infinity,stress=1,it=0,dh,d;const norm0=Math.sqrt(m);
 const dist=()=>{const o=new Float64Array(m);for(let t=0;t<m;t++){const a=X[pi[t]],b=X[pj[t]];let s=0;for(let c=0;c<k;c++){const z=a[c]-b[c];s+=z*z}o[t]=Math.sqrt(s)}return o};
 for(;it<maxit;it++){d=dist();dh=msDisparities(S,d);let sd=0,sh=0,sr=0;for(let t=0;t<m;t++){sd+=d[t]*d[t];sh+=dh[t]*dh[t];sr+=(d[t]-dh[t])**2}stress=sd>0?Math.sqrt(sr/sd):0;
  if(prev-stress<tol*Math.max(prev,1e-12)&&it>5)break;prev=stress;const f=norm0/Math.sqrt(sh);
  const Y=Array.from({length:n},()=>new Float64Array(k)),diag=new Float64Array(n);
  for(let t=0;t<m;t++){if(d[t]<=1e-12)continue;const b=f*dh[t]/d[t],i=pi[t],j=pj[t],xi=X[i],xj=X[j];diag[i]+=b;diag[j]+=b;for(let c=0;c<k;c++){Y[i][c]-=b*xj[c];Y[j][c]-=b*xi[c]}}
  X=X.map((x,i)=>Array.from({length:k},(_,c)=>(Y[i][c]+diag[i]*x[c])/n))}
 d=dist();dh=msDisparities(S,d);return {X,stress:msStress1(d,dh),iter:it,d:Array.from(d),dh}}
function msCenterRotate(X){const n=X.length,k=X[0].length,m=Array(k).fill(0);X.forEach(r=>r.forEach((v,c)=>m[c]+=v/n));const Xc=X.map(r=>r.map((v,c)=>v-m[c]));const C=Array.from({length:k},(_,a)=>Array.from({length:k},(_,b)=>Xc.reduce((s,r)=>s+r[a]*r[b],0)));const E=msEigenSym(C);return Xc.map(r=>E.vectors.map(vec=>vec.reduce((s,w,c)=>s+w*r[c],0)))}
function msNmdsStep(st){/* one start; returns true when finished */const {S,n,k}=st;const X0=st.tried===0?st.pc.pts.map(r=>Array.from({length:k},(_,c)=>r[c]||0)):Array.from({length:n},()=>Array.from({length:k},()=>st.rnd()-0.5));const r=msNmdsRun(S,X0);st.tried++;
 const tol=Math.max(1e-4,(st.best?st.best.stress:0)*1e-3);if(!st.best||r.stress<st.best.stress-tol){st.best=r;st.repeats=1}else if(Math.abs(r.stress-st.best.stress)<=tol){st.repeats++;if(r.stress<st.best.stress)st.best=r}
 return (st.tried>=st.min+1&&st.repeats>=2)||st.tried>=st.max+1}
function msNmdsInit(D,k=2,opt={}){const S=msNmdsSetup(D);return {S,n:D.length,k,rnd:msRng(opt.seed||1),pc:msPCoA(D),min:opt.min||20,max:Math.max(opt.min||20,opt.max||100),tried:0,best:null,repeats:0}}
function msNmdsFinish(st){const best=st.best,S=st.S,X=msCenterRotate(best.X);return {X,stress:best.stress,repeats:st.repeats,runs:st.tried,converged:st.repeats>=2,shepard:S.pairs.map((p,t)=>[p[2],best.d[t],best.dh[t]]),r2nm:1-best.stress**2,r2lin:msLinR2(S.pairs.map(p=>p[2]),best.d),k:st.k}}
function msNMDS(D,k=2,opt={}){const st=msNmdsInit(D,k,opt);while(!msNmdsStep(st));return msNmdsFinish(st)}
function msNMDSAsync(D,k,opt,onProg){return new Promise(res=>{const st=msNmdsInit(D,k,opt);const tick=()=>{const t0=Date.now();let done=false;while(!done&&Date.now()-t0<60)done=msNmdsStep(st);if(onProg)onProg(st);if(done)res(msNmdsFinish(st));else setTimeout(tick,0)};setTimeout(tick,0)})}
function msLinR2(x,y){const r=statCorrMS(x,y);return r*r}
function statCorrMS(x,y){const n=x.length,mx=x.reduce((a,b)=>a+b,0)/n,my=y.reduce((a,b)=>a+b,0)/n;let sxy=0,sx=0,sy=0;for(let i=0;i<n;i++){sxy+=(x[i]-mx)*(y[i]-my);sx+=(x[i]-mx)**2;sy+=(y[i]-my)**2}return sxy/Math.sqrt(sx*sy)}
/* species scores as weighted averages of site scores */
function msWaScores(X,comm){const p=comm[0].length,k=X[0].length;return Array.from({length:p},(_,j)=>{let w=0;const o=Array(k).fill(0);comm.forEach((r,i)=>{if(r[j]>0){w+=r[j];for(let c=0;c<k;c++)o[c]+=r[j]*X[i][c]}});return w>0?o.map(v=>v/w):null})}
/* ---------- group tests ---------- */
function msGroupIdx(g){const levels=[...new Set(g)];return {levels,idx:g.map(x=>levels.indexOf(x))}}
function msPermanovaF(D2,gi,a){const N=D2.length;let sst=0;for(let i=1;i<N;i++)for(let j=0;j<i;j++)sst+=D2[i][j];sst/=N;const nG=Array(a).fill(0);gi.forEach(x=>nG[x]++);let ssw=0;for(let i=1;i<N;i++)for(let j=0;j<i;j++)if(gi[i]===gi[j])ssw+=D2[i][j]/nG[gi[i]];const ssa=sst-ssw;return {F:(ssa/(a-1))/(ssw/(N-a)),R2:ssa/sst,ssa,ssw,sst,dfA:a-1,dfW:N-a}}
function msPermanova(D,groups,perm=999,seed=1){const {levels,idx}=msGroupIdx(groups),a=levels.length,D2=D.map(r=>r.map(v=>v*v)),obs=msPermanovaF(D2,idx,a),rnd=msRng(seed);let ge=0;for(let t=0;t<perm;t++){const g=msShuffle(idx,rnd);if(msPermanovaF(D2,g,a).F>=obs.F-1e-12)ge++}return {...obs,p:(ge+1)/(perm+1),perm,levels}}
function msAnosimR(rk,gi,N){let sb=0,nb=0,sw=0,nw=0,t=0;for(let j=0;j<N;j++)for(let i=j+1;i<N;i++){const r=rk[t++];if(gi[i]===gi[j]){sw+=r;nw++}else{sb+=r;nb++}}const M=N*(N-1)/2;return (sb/nb-sw/nw)/(M/2)}
function msAnosim(D,groups,perm=999,seed=1){const {idx}=msGroupIdx(groups),N=D.length,rk=rankAvgMS(msLower(D)),R=msAnosimR(rk,idx,N),rnd=msRng(seed);let ge=0;for(let t=0;t<perm;t++)if(msAnosimR(rk,msShuffle(idx,rnd),N)>=R-1e-12)ge++;return {R,p:(ge+1)/(perm+1),perm}}
function rankAvgMS(v){const idx=v.map((x,i)=>i).sort((a,b)=>v[a]-v[b]),r=Array(v.length);let i=0;while(i<idx.length){let j=i;while(j+1<idx.length&&Math.abs(v[idx[j+1]]-v[idx[i]])<1e-12)j++;const avg=(i+j)/2+1;for(let k=i;k<=j;k++)r[idx[k]]=avg;i=j+1}return r}
function msOneWayF(y,gi,a){const N=y.length,m=y.reduce((s,v)=>s+v,0)/N,sum=Array(a).fill(0),n=Array(a).fill(0);y.forEach((v,i)=>{sum[gi[i]]+=v;n[gi[i]]++});let ssb=0,ssw=0;for(let g=0;g<a;g++)if(n[g])ssb+=n[g]*(sum[g]/n[g]-m)**2;y.forEach((v,i)=>ssw+=(v-sum[gi[i]]/n[gi[i]])**2);const F=(ssb/(a-1))/(ssw/(N-a));return {F,df1:a-1,df2:N-a}}
function msSpatialMedian(P){/* geometric median (Weiszfeld with the Vardi-Zhang fix), started at the coordinate-wise median as vegan::ordimedian */const m=P.length?P[0].length:0;if(!m)return [];const med=a=>{const s=a.slice().sort((x,y)=>x-y),n=s.length;return n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2};let y=Array.from({length:m},(_,q)=>med(P.map(r=>r[q])));
 for(let it=0;it<10000;it++){const num=Array(m).fill(0),R=Array(m).fill(0);let den=0,eta=0;for(const p of P){let d=0;for(let q=0;q<m;q++)d+=(p[q]-y[q])**2;d=Math.sqrt(d);if(d<1e-15){eta++;continue}den+=1/d;for(let q=0;q<m;q++){num[q]+=p[q]/d;R[q]+=(p[q]-y[q])/d}}
  if(den===0)break;const r=Math.sqrt(R.reduce((s,v)=>s+v*v,0));if(eta&&r<=eta)break;const g=eta?eta/r:0,ny=num.map((v,q)=>(1-g)*v/den+g*y[q]);let step=0,sz=0;for(let q=0;q<m;q++){step+=(ny[q]-y[q])**2;sz+=ny[q]**2}y=ny;if(Math.sqrt(step)<=1e-14*(1+Math.sqrt(sz)))break}
 return y}
function msBetadisper(D,groups,type='centroid'){/* Anderson (2006): distances to group centroids or spatial medians in full PCoA space; negative eigenvalues handled as in vegan::betadisper */const {levels,idx}=msGroupIdx(groups),a=levels.length,pc=msPCoA(D),E=pc.E,n=D.length,tol=1e-10*Math.max(...E.values.map(Math.abs));
 const axes=E.values.map((v,k)=>({v,k})).filter(o=>Math.abs(o.v)>tol),vec=Array.from({length:n},(_,i)=>axes.map(o=>E.vectors[o.k][i]*Math.sqrt(Math.abs(o.v)))),pos=axes.map((o,q)=>q).filter(q=>axes[q].v>0),neg=axes.map((o,q)=>q).filter(q=>axes[q].v<0);
 const cen=levels.map((_,g)=>{const rows=vec.filter((_,i)=>idx[i]===g);if(type==='median'){const c=Array(axes.length).fill(0),mp=msSpatialMedian(rows.map(r=>pos.map(q=>r[q]))),mn=msSpatialMedian(rows.map(r=>neg.map(q=>r[q])));pos.forEach((q,k)=>c[q]=mp[k]);neg.forEach((q,k)=>c[q]=mn[k]);return c}const m=axes.map(()=>0);rows.forEach(r=>r.forEach((v,q)=>m[q]+=v/rows.length));return m});
 const dist=vec.map((r,i)=>{let ps=0,ng=0;r.forEach((v,q)=>{const s=(v-cen[idx[i]][q])**2;if(axes[q].v>0)ps+=s;else ng+=s});return Math.sqrt(Math.max(0,ps-ng))});
 const t=msOneWayF(dist,idx,a);const mean=levels.map((_,g)=>{const z=dist.filter((_,i)=>idx[i]===g);return z.reduce((s,v)=>s+v,0)/z.length});return {dist,F:t.F,df1:t.df1,df2:t.df2,p:fSurv(t.F,t.df1,t.df2),mean,levels,type}}
function msHolm(p){const m=p.length,o=p.map((v,i)=>i).sort((a,b)=>p[a]-p[b]),adj=Array(m);let run=0;o.forEach((i,r)=>{run=Math.max(run,Math.min(1,(m-r)*p[i]));adj[i]=run});return adj}
function msPairwisePermanova(D,groups,perm=999,seed=1){const {levels}=msGroupIdx(groups),out=[];for(let a=0;a<levels.length;a++)for(let b=a+1;b<levels.length;b++){const ix=groups.map((g,i)=>g===levels[a]||g===levels[b]?i:-1).filter(i=>i>=0);const sub=ix.map(i=>ix.map(j=>D[i][j])),r=msPermanova(sub,ix.map(i=>groups[i]),perm,seed+a*31+b);out.push({a:levels[a],b:levels[b],n:ix.length,F:r.F,R2:r.R2,p:r.p})}const adj=msHolm(out.map(r=>r.p));out.forEach((r,i)=>r.padj=adj[i]);return out}
/* ---------- environmental vectors (as vegan envfit) ---------- */
function msEnvfit(X,env,perm=999,seed=1){const n=X.length,k=X[0].length,rnd=msRng(seed);const Xm=Array(k).fill(0);X.forEach(r=>r.forEach((v,c)=>Xm[c]+=v/n));const Xc=X.map(r=>r.map((v,c)=>v-Xm[c]));
 const XtX=Array.from({length:k},(_,a)=>Array.from({length:k},(_,b)=>Xc.reduce((s,r)=>s+r[a]*r[b],0))),inv=msInv(XtX);
 const fit=y=>{const m=y.reduce((s,v)=>s+v,0)/n,yc=y.map(v=>v-m),Xty=Array.from({length:k},(_,c)=>Xc.reduce((s,r,i)=>s+r[c]*yc[i],0)),b=inv.map(row=>row.reduce((s,v,c)=>s+v*Xty[c],0)),h=Xc.map(r=>r.reduce((s,v,c)=>s+v*b[c],0));const ssr=h.reduce((s,v)=>s+v*v,0),sst=yc.reduce((s,v)=>s+v*v,0);return {b,r2:sst>0?ssr/sst:0}};
 return env.map(({name,values})=>{const ok=values.map((v,i)=>Number.isFinite(v)?i:-1).filter(i=>i>=0);if(ok.length<n)return {name,skipped:true};const f=fit(values);const L=Math.sqrt(f.b.reduce((s,v)=>s+v*v,0));let ge=0;for(let t=0;t<perm;t++)if(fit(msShuffle(values,rnd)).r2>=f.r2-1e-12)ge++;return {name,arrow:f.b.map(v=>L>0?v/L:0),r2:f.r2,p:(ge+1)/(perm+1)}})}
function msInv(A){const n=A.length,M=A.map((r,i)=>[...r,...Array.from({length:n},(_,j)=>i===j?1:0)]);for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;[M[c],M[p]]=[M[p],M[c]];const d=M[c][c];if(Math.abs(d)<1e-300)return A.map(r=>r.map(()=>NaN));for(let j=0;j<2*n;j++)M[c][j]/=d;for(let r=0;r<n;r++)if(r!==c){const f=M[r][c];for(let j=0;j<2*n;j++)M[r][j]-=f*M[c][j]}}return M.map(r=>r.slice(n))}

