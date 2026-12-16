/* ===================== v1.6 — meta-regression, Egger's test, trim-and-fill, prediction interval ===================== */
/* Small dense linear algebra (p is the number of model coefficients, typically < 10). */
function laInv(A){const n=A.length,M=A.map((r,i)=>[...r,...Array.from({length:n},(_,j)=>+(i===j))]),scale=Math.max(1e-300,...A.map((r,i)=>Math.abs(r[i])));
 for(let c=0;c<n;c++){let piv=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[piv][c]))piv=r;if(Math.abs(M[piv][c])<1e-11*scale)return null;[M[c],M[piv]]=[M[piv],M[c]];const d=M[c][c];for(let j=0;j<2*n;j++)M[c][j]/=d;for(let r=0;r<n;r++)if(r!==c){const f=M[r][c];if(f)for(let j=0;j<2*n;j++)M[r][j]-=f*M[c][j]}}
 return M.map(r=>r.slice(n))}
function laLogDetSPD(A){const n=A.length,L=Array.from({length:n},()=>Array(n).fill(0));let ld=0;for(let i=0;i<n;i++)for(let j=0;j<=i;j++){let s=A[i][j];for(let k=0;k<j;k++)s-=L[i][k]*L[j][k];if(i===j){if(s<=0)return NaN;L[i][i]=Math.sqrt(s);ld+=2*Math.log(L[i][i])}else L[i][j]=s/L[j][j]}return ld}
function laXtWX(X,w){const p=X[0].length,A=Array.from({length:p},()=>Array(p).fill(0));X.forEach((x,i)=>{for(let a=0;a<p;a++)for(let b=0;b<p;b++)A[a][b]+=x[a]*w[i]*x[b]});return A}
function laWLS(y,X,w){const p=X[0].length,A=laXtWX(X,w),inv=laInv(A);if(!inv)return null;const Xty=Array(p).fill(0);X.forEach((x,i)=>{for(let a=0;a<p;a++)Xty[a]+=x[a]*w[i]*y[i]});const b=inv.map(r=>r.reduce((s,v,j)=>s+v*Xty[j],0)),res=y.map((yy,i)=>yy-X[i].reduce((s,v,j)=>s+v*b[j],0));return {b,vb:inv,A,res,Q:res.reduce((s,r,i)=>s+w[i]*r*r,0)}}
function roundHalfEven(x){const f=Math.floor(x),d=x-f;if(Math.abs(d-0.5)<1e-12)return f%2===0?f:f+1;return Math.round(x)}

/* REML refinement (Fisher scoring, as metafor's rma.uni) */
function metaRemlPolish(y,v,X,t){const k=y.length,p=X[0].length;t=Math.max(0,t);for(let it=0;it<200;it++){const w=v.map(x=>1/(x+t)),f=laWLS(y,X,w);if(!f)return t;const WX=X.map((r,i)=>r.map(x=>x*w[i])),G=WX.map(r=>f.vb.map(row=>row.reduce((s,c,b)=>s+c*r[b],0)));
 const P=Array.from({length:k},(_,i)=>Array.from({length:k},(_,j)=>(i===j?w[i]:0)-G[i].reduce((s,g,a)=>s+g*WX[j][a],0))),Py=P.map(r=>r.reduce((s,c,j)=>s+c*y[j],0));
 let trP=0,trPP=0,yPPy=0;for(let i=0;i<k;i++){trP+=P[i][i];yPPy+=Py[i]*Py[i];for(let j=0;j<k;j++)trPP+=P[i][j]*P[j][i]}
 if(!(trPP>0))return t;let nt=t+(yPPy-trP)/trPP;if(nt<0){if(t===0)return 0;nt=0}const d=Math.abs(nt-t);t=nt;if(d<=1e-14*Math.max(1,t))break}return t}
/* Mixed-effects / fixed-effect meta-regression equivalent to metafor::rma.uni(yi, vi, mods = X[,-1], method, test). */
function metaReg(y,v,X,opt={}){const method=opt.method||'reml',kh=!!opt.kh&&method!=='fixed',level=opt.level||95,k=y.length,p=X[0].length;
 if(k<=p)return {error:`Too few studies (k = ${k}) for ${p} model coefficients.`};
 const w0=v.map(x=>1/x),fe=laWLS(y,X,w0);if(!fe)return {error:'The moderators are collinear (one is a combination of others), so the model cannot be estimated.'};
 const QE=fe.Q,dfQE=k-p,X2=laXtWX(X,w0.map(w=>w*w)),trP0=w0.reduce((a,b)=>a+b,0)-fe.vb.reduce((s,r,i)=>s+r.reduce((t,v,j)=>t+v*X2[j][i],0),0);
 let tau2=0;
 if(method==='random')tau2=Math.max(0,(QE-dfQE)/trP0);
 else if(method==='reml'){const obj=t=>{const w=v.map(x=>1/(x+t)),f=laWLS(y,X,w);if(!f)return Infinity;return v.reduce((s,x)=>s+Math.log(x+t),0)+laLogDetSPD(f.A)+f.Q};
  let hi=Math.max(1,10*statVar(y),100*Math.max(...v));const gs=(a,b)=>{const g=(Math.sqrt(5)-1)/2;let c=b-g*(b-a),d=a+g*(b-a),fc=obj(c),fd=obj(d);for(let i=0;i<220;i++){if(fc<fd){b=d;d=c;fd=fc;c=b-g*(b-a);fc=obj(c)}else{a=c;c=d;fc=fd;d=a+g*(b-a);fd=obj(d)}}return (a+b)/2};
  let t=gs(0,hi);for(let e=0;e<8&&t>0.98*hi;e++){hi*=10;t=gs(0,hi)}tau2=obj(0)<=obj(t)?0:t;tau2=metaRemlPolish(y,v,X,tau2)}
 const w=v.map(x=>1/(x+tau2)),f=laWLS(y,X,w);if(!f)return {error:'Model could not be estimated.'};
 let vb=f.vb.map(r=>r.slice()),s2=1;if(kh){s2=Math.max(1,f.Q/dfQE);vb=vb.map(r=>r.map(x=>x*s2))}
 const se=vb.map((r,i)=>Math.sqrt(r[i])),df=kh?dfQE:null,crit=kh?metaTcrit(1-(1-level/100)/2,dfQE):META_Z[level]||META_Z[95];
 const stat=f.b.map((b,i)=>b/se[i]),pval=stat.map(z=>kh?tP(z,dfQE):gammaQ(0.5,z*z/2));
 let QM=NaN,QMdf=p-1,QMp=NaN;if(p>1){const idx=[...Array(p-1)].map((_,i)=>i+1),sub=idx.map(i=>idx.map(j=>vb[i][j])),inv=laInv(sub);if(inv){const bb=idx.map(i=>f.b[i]);QM=bb.reduce((s,bi,i)=>s+bi*inv[i].reduce((t,v,j)=>t+v*bb[j],0),0);if(kh){QM/=QMdf;QMp=fSurv(QM,QMdf,dfQE)}else QMp=chiSurvival(QM,QMdf)}}
 const s2typ=dfQE/trP0,I2=method==='fixed'?(QE>0?Math.max(0,(QE-dfQE)/QE)*100:0):100*tau2/(tau2+s2typ),H2=method==='fixed'?QE/dfQE:(tau2+s2typ)/s2typ;
 let R2=NaN;if(p>1){if(method==='fixed'){const ybar=w0.reduce((s,wi,i)=>s+wi*y[i],0)/w0.reduce((a,b)=>a+b,0),sst=w0.reduce((s,wi,i)=>s+wi*(y[i]-ybar)**2,0);R2=sst>0?Math.max(0,100*(1-(1-(1-QE/sst))*(k-1)/(k-p))):0}else{const r0=metaReg(y,v,y.map(()=>[1]),{method,kh:false,level});if(!r0.error)R2=r0.tau2>0?Math.max(0,100*(r0.tau2-tau2)/r0.tau2):0}}
 return {k,p,method,kh,level,b:f.b,se,vb,stat,pval,lo:f.b.map((b,i)=>b-crit*se[i]),hi:f.b.map((b,i)=>b+crit*se[i]),crit,df,tau2,QE,dfQE,QEp:chiSurvival(QE,dfQE),QM,QMdf,QMp,QMtype:kh?'F':'chi2',I2,H2,R2,weights:w,s2KH:s2}}
/* Prediction interval for an intercept-only model (metafor::predict.rma). */
function metaPredict(fit){const crit=fit.kh?metaTcrit(1-(1-fit.level/100)/2,fit.k-1):(META_Z[fit.level]||META_Z[95]),m=fit.b[0],s=Math.sqrt(fit.se[0]**2+fit.tau2);return {pred:m,se:fit.se[0],ciLo:fit.lo[0],ciHi:fit.hi[0],piLo:m-crit*s,piHi:m+crit*s}}
/* Egger's regression test (metafor::regtest): model 'rma' (meta-regression on SE, same estimator) or 'lm' (classic weighted linear regression). */
function eggerTest(y,v,opt={}){const X=y.map((_,i)=>[1,Math.sqrt(v[i])]),model=opt.model||'rma',level=opt.level||95;
 if(y.length<3)return {error:'At least 3 studies are needed.'};
 if(model==='rma'){const f=metaReg(y,v,X,{method:opt.method||'reml',kh:opt.kh,level});if(f.error)return f;return {model,stat:f.stat[1],p:f.pval[1],df:f.df,slope:f.b[1],est:f.b[0],lo:f.lo[0],hi:f.hi[0],kh:f.kh}}
 const r=laWLS(y,X,v.map(x=>1/x));if(!r)return {error:'Regression could not be estimated.'};const df=y.length-2,s2=r.Q/df,se=[0,1].map(j=>Math.sqrt(r.vb[j][j]*s2)),t=r.b[1]/se[1],crit=metaTcrit(1-(1-level/100)/2,df);
 return {model:'lm',stat:t,p:tP(t,df),df,slope:r.b[1],est:r.b[0],lo:r.b[0]-crit*se[0],hi:r.b[0]+crit*se[0]}}
/* Duval & Tweedie trim-and-fill (metafor::trimfill.rma.uni; estimators L0 / R0; side chosen from the Egger-type slope). */
function trimFill(y,v,opt={}){const method=opt.method||'reml',est=opt.estimator||'L0',k=y.length;if(k<3)return {error:'At least 3 studies are needed.'};
 let side=opt.side||null;if(!side){const f=metaReg(y,v,y.map((_,i)=>[1,Math.sqrt(v[i])]),{method});if(f.error)return f;side=f.b[1]<0?'right':'left'}
 const Yf=y.map(x=>side==='right'?-x:x),ix=Yf.map((_,i)=>i).sort((a,b)=>Yf[a]-Yf[b]||a-b),Y=ix.map(i=>Yf[i]),V=ix.map(i=>v[i]);
 let k0=0,k0s=-1,iter=0,beta=NaN,seK0=NaN;
 while(k0!==k0s){k0s=k0;if(++iter>100)return {error:'Trim-and-fill did not converge.'};
  const f=metaFit(Y.slice(0,k-k0).map((yy,i)=>({yi:yy,vi:V[i]})),method==='fixed'?'fixed':method,false,META_Z[95]);beta=f.mu;
  const c=Y.map(yy=>yy-beta),ord=c.map((_,i)=>i).sort((a,b)=>Math.abs(c[a])-Math.abs(c[b])||a-b),rk=Array(k);ord.forEach((i,r)=>rk[i]=r+1);const rs=c.map((x,i)=>Math.sign(x)*rk[i]);
  if(est==='R0'){const neg=rs.filter(x=>x<0).map(x=>-x);k0=(k-(neg.length?Math.max(...neg):-Infinity))-1;seK0=Math.sqrt(2*Math.max(0,k0)+2)}
  else{const Sr=rs.filter(x=>x>0).reduce((a,b)=>a+b,0);k0=(4*Sr-k*(k+1))/(2*k-1);const varSr=1/24*(k*(k+1)*(2*k+1)+10*k0**3+27*k0**2+17*k0-18*k*k0**2-18*k*k0+6*k**2*k0);seK0=4*Math.sqrt(varSr)/(2*k-1)}
  if(!Number.isFinite(k0))return {error:'Trim-and-fill estimator is undefined for these data.'};k0=Math.max(0,roundHalfEven(k0));seK0=Math.max(0,seK0)}
 const yAll=y.slice(),vAll=v.slice(),filled=[];if(k0>0){const bOrig=side==='right'?-beta:beta;for(let j=k-k0;j<k;j++){const yo=side==='right'?-Y[j]:Y[j];filled.push({yi:2*bOrig-yo,vi:V[j]})}}
 const all=[...yAll.map((yi,i)=>({yi,vi:vAll[i]})),...filled],fit=metaFit(all,method==='fixed'?'fixed':method,false,META_Z[95]);
 let pK0=NaN;if(est==='R0'){const m=[];for(let i=-1;i<=k0-1;i++)m.push(i);pK0=1-m.reduce((s,mm)=>s+Math.exp(lnChoose(0+mm+1,mm+1))*0.5**(0+mm+2),0)}
 return {k0,seK0,side,estimator:est,filled,fit,pK0,kAll:k+k0}}

/* ---------- moderators (columns stored per study in r.mods; the original single Moderator field is included) ---------- */
function metaModColumns(){const cols=new Set();state.metaStudies.forEach(r=>Object.keys(r.mods||{}).forEach(c=>cols.add(c)));const out=[];if(state.metaStudies.some(r=>String(r.moderator||'').trim()))out.push('Moderator');return [...out,...[...cols].filter(c=>c!=='Moderator').sort()]}
function metaModValue(r,col){return col==='Moderator'?String(r.moderator??'').trim():String((r.mods||{})[col]??'').trim()}
function metaModType(col){const cfg=(state.metaRegCfg||{}).types||{};if(cfg[col])return cfg[col];const vals=state.metaStudies.map(r=>metaModValue(r,col)).filter(x=>x!=='');return vals.length&&vals.every(x=>Number.isFinite(Number(x)))?'continuous':'categorical'}
function metaDesign(studies,mods,refs={}){const use=studies.filter(r=>mods.every(m=>metaModValue(r,m.col)!=='')),dropped=studies.filter(r=>!use.includes(r)),names=['Intercept'],cols=[];
 mods.forEach(m=>{if(m.type==='continuous'){names.push(m.col);cols.push(r=>Number(metaModValue(r,m.col)))}else{const lv=[...new Set(use.map(r=>metaModValue(r,m.col)))].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})),ref=lv.includes(refs[m.col])?refs[m.col]:lv[0];lv.filter(l=>l!==ref).forEach(l=>{names.push(`${m.col}: ${l}`);cols.push(r=>+(metaModValue(r,m.col)===l))});m.ref=ref;m.levels=lv}});
 const bad=use.filter(r=>mods.some(m=>m.type==='continuous'&&!Number.isFinite(Number(metaModValue(r,m.col)))));
 return {use,dropped,names,X:use.map(r=>[1,...cols.map(f=>f(r))]),bad}}

