/* ===================== v1.48 — multilevel (three-level) meta-analysis ===================== */
/* Model: y = Xb + u(cluster) + w(effect) + e,  u ~ N(0, s1), w ~ N(0, s2), e ~ N(0, v) — as metafor::rma.mv(yi, vi, random = ~ 1 | cluster/effect), REML. */
function mlGroups(cl){const map=new Map();cl.forEach((c,i)=>{const k=String(c);if(!map.has(k))map.set(k,[]);map.get(k).push(i)});return [...map.values()]}
function mlLL(y,v,X,groups,s1,s2,ldXX){const k=y.length,p=X[0].length,A=Array.from({length:p},()=>Array(p).fill(0)),Xty=Array(p).fill(0),G=[];let ld=0;
 for(const g of groups){const d=g.map(i=>1/(v[i]+s2));let S=0,dy=0;const dx=Array(p).fill(0);
  g.forEach((i,ii)=>{const di=d[ii],xi=X[i];S+=di;dy+=di*y[i];ld+=Math.log(v[i]+s2);for(let a=0;a<p;a++){dx[a]+=di*xi[a];Xty[a]+=di*y[i]*xi[a];for(let b=0;b<=a;b++)A[a][b]+=di*xi[a]*xi[b]}});
  const c=s1/(1+s1*S);ld+=Math.log(1+s1*S);for(let a=0;a<p;a++){Xty[a]-=c*dx[a]*dy;for(let b=0;b<=a;b++)A[a][b]-=c*dx[a]*dx[b]}
  G.push({g,d,S,c,dx})}
 for(let a=0;a<p;a++)for(let b=0;b<a;b++)A[b][a]=A[a][b];
 const inv=laInv(A);if(!inv)return {ll:-Infinity};
 const b=inv.map(r=>r.reduce((s,vv,j)=>s+vv*Xty[j],0)),r=y.map((yy,i)=>yy-X[i].reduce((s,vv,j)=>s+vv*b[j],0)),Wr=new Float64Array(k);
 for(const q of G){let dr=0;q.g.forEach((i,ii)=>dr+=q.d[ii]*r[i]);q.g.forEach((i,ii)=>Wr[i]=q.d[ii]*r[i]-q.c*q.d[ii]*dr)}
 let RSS=0;for(let i=0;i<k;i++)RSS+=r[i]*Wr[i];
 return {ll:-0.5*(k-p)*Math.log(2*Math.PI)+0.5*ldXX-0.5*ld-0.5*laLogDetSPD(A)-0.5*RSS,F:{b,inv,A,r,Wr,RSS},G}}
/* REML by Fisher scoring with step-halving, computed cluster by cluster (no k x k matrices); fix[] holds components fixed at 0 */
function mlREML(y,v,X,groups,start,fix,ldXX){const k=y.length,p=X[0].length;
 const mm=(P,Q)=>P.map(r=>Q[0].map((_,j)=>r.reduce((s,vv,t)=>s+vv*Q[t][j],0))),trSq=M=>{let s=0;for(let i=0;i<p;i++)for(let j=0;j<p;j++)s+=M[i][j]*M[j][i];return s},tr=M=>M.reduce((s,r,i)=>s+r[i],0),qf=(B,u)=>u.reduce((s,ui,i)=>s+ui*B[i].reduce((t,vv,j)=>t+vv*u[j],0),0),Bv=(B,u)=>B.map(r=>r.reduce((s,vv,j)=>s+vv*u[j],0));
 let s=[fix[0]?0:start[0],fix[1]?0:start[1]],cur=mlLL(y,v,X,groups,s[0],s[1],ldXX);
 for(let it=0;it<500;it++){if(!cur.F)break;const {F,G}=cur,B=F.inv,Wr=F.Wr;
  const ZZ=Array.from({length:p},()=>Array(p).fill(0)),N=Array.from({length:p},()=>Array(p).fill(0)),M=Array.from({length:p},()=>Array(p).fill(0));
  let tr1=0,tr2=0,sw2=0,swq=0,wF=0,cs2=0,i12a=0,i12b=0;const us=[];
  for(const q of G){const {g,d,S,c,dx}=q,f=1-c*S,u=dx.map(x=>x*f),w=S-c*S*S,dz=Array(p).fill(0),e=Array(p).fill(0);let sd2=0,sd3=0,csg=0,w1=0;
   g.forEach((i,ii)=>{const di=d[ii],z=X[i].map((x,a)=>di*x-c*di*dx[a]),wi=di-c*di*S;sd2+=di*di;sd3+=di*di*di;csg+=Wr[i];w1+=wi*wi;
    tr2+=di-c*di*di-qf(B,z);for(let a=0;a<p;a++){dz[a]+=di*z[a];e[a]+=z[a]*wi;for(let b=0;b<p;b++){ZZ[a][b]+=z[a]*z[b];N[a][b]+=di*z[a]*z[b]}}});
   for(let a=0;a<p;a++)for(let b=0;b<p;b++){N[a][b]-=c*dz[a]*dz[b];M[a][b]+=u[a]*u[b]}
   const qg=qf(B,u);tr1+=w-qg;sw2+=w*w;swq+=w*qg;wF+=sd2-2*c*sd3+c*c*sd2*sd2;cs2+=csg*csg;i12a+=w1-2*e.reduce((t,ei,a)=>t+ei*Bv(B,u)[a],0);us.push(u)}
  const BZZ=mm(B,ZZ);us.forEach(u=>{const Bu=Bv(B,u);i12b+=qf(ZZ,Bu)});
  const U=[-0.5*tr1+0.5*cs2,-0.5*tr2+0.5*Wr.reduce((a,b)=>a+b*b,0)];
  const I11=0.5*(sw2-2*swq+trSq(mm(B,M))),I22=0.5*(wF-2*tr(mm(B,N))+trSq(BZZ)),I12=0.5*(i12a+i12b);
  const free=[0,1].filter(c=>!fix[c]&&!(s[c]<=0&&U[c]<=0));let dd=[0,0];
  if(free.length===2){const det=I11*I22-I12*I12;if(Math.abs(det)<1e-300)break;dd=[(I22*U[0]-I12*U[1])/det,(I11*U[1]-I12*U[0])/det]}
  else if(free.length===1){const c=free[0];dd[c]=U[c]/(c?I22:I11)}else break;
  let step=1,next=null,ns=null;for(let h=0;h<40;h++){ns=[Math.max(0,s[0]+step*dd[0]),Math.max(0,s[1]+step*dd[1])];next=mlLL(y,v,X,groups,ns[0],ns[1],ldXX);if(next.ll>=cur.ll-1e-12)break;step/=2}
  const ch=Math.max(Math.abs(ns[0]-s[0])/(1e-8+s[0]),Math.abs(ns[1]-s[1])/(1e-8+s[1])),dl=Math.abs(next.ll-cur.ll);s=ns;cur=next;
  if(ch<1e-10&&dl<1e-12)break}
 return {s,cur}}

/* small dense helpers for CR2 */
function mlChol(A){const n=A.length,L=Array.from({length:n},()=>Array(n).fill(0));for(let i=0;i<n;i++)for(let j=0;j<=i;j++){let s=A[i][j];for(let k=0;k<j;k++)s-=L[i][k]*L[j][k];if(i===j){if(s<=0)return null;L[i][i]=Math.sqrt(s)}else L[i][j]=s/L[j][j]}return L}
function mlMul(A,B){const n=A.length,m=B[0].length,q=B.length;return Array.from({length:n},(_,i)=>Array.from({length:m},(_,j)=>{let s=0;for(let k=0;k<q;k++)s+=A[i][k]*B[k][j];return s}))}
function mlT(A){return A[0].map((_,j)=>A.map(r=>r[j]))}
/* symmetric eigen-decomposition (cyclic Jacobi) and matrix power, zeroing eigenvalues <= 1e-12 as clubSandwich does */
function mlEigSym(A0){const n=A0.length,A=A0.map(r=>r.slice()),V=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>+(i===j)));
 for(let sweep=0;sweep<100;sweep++){let off=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)off+=A[i][j]*A[i][j];if(off<1e-30)break;
  for(let p=0;p<n;p++)for(let q=p+1;q<n;q++){if(Math.abs(A[p][q])<1e-300)continue;const th=(A[q][q]-A[p][p])/(2*A[p][q]),t=Math.sign(th||1)/(Math.abs(th)+Math.sqrt(th*th+1)),c=1/Math.sqrt(t*t+1),s=t*c;
   for(let k=0;k<n;k++){const akp=A[k][p],akq=A[k][q];A[k][p]=c*akp-s*akq;A[k][q]=s*akp+c*akq}
   for(let k=0;k<n;k++){const apk=A[p][k],aqk=A[q][k];A[p][k]=c*apk-s*aqk;A[q][k]=s*apk+c*aqk}
   for(let k=0;k<n;k++){const vkp=V[k][p],vkq=V[k][q];V[k][p]=c*vkp-s*vkq;V[k][q]=s*vkp+c*vkq}}}
 return {values:A.map((r,i)=>r[i]),vectors:V}}
function mlMatPow(A,pw){const n=A.length,S=A.map((r,i)=>r.map((x,j)=>(x+A[j][i])/2)),{values,vectors}=mlEigSym(S),lv=values.map(v=>v>1e-12?Math.pow(v,pw):0);
 return Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>{let s=0;for(let k=0;k<n;k++)s+=vectors[i][k]*lv[k]*vectors[j][k];return s}))}
/* CR2 sandwich (Bell & McCaffrey; Pustejovsky & Tipton 2018) with Satterthwaite degrees of freedom, as clubSandwich::coef_test(vcovCR(res, type = "CR2")) for rma.mv */
function mlCR2(X,groups,v,s1,s2,vb,r,level){const p=X[0].length,J=groups.length,Lvb=mlChol(vb);if(!Lvb)return null;
 const meat=Array.from({length:p},()=>Array(p).fill(0)),Gs=[],Hs=[];
 for(const g of groups){const n=g.length,Vj=g.map((a,ia)=>g.map((b,ib)=>(ia===ib?v[a]+s2:0)+s1)),Lj=mlChol(Vj);if(!Lj)return null;
  const Wj=laInv(Vj);if(!Wj)return null;const Xj=g.map(i=>X[i]),Rj=mlT(Lj);
  const XjM=mlMul(Xj,vb),IH=Array.from({length:n},(_,a)=>Array.from({length:n},(_,b)=>{let s=0;for(let c=0;c<p;c++){let t=0;for(let d=0;d<n;d++)t+=Xj[d][c]*Wj[d][b];s+=XjM[a][c]*t}return (a===b?1:0)-s}));
  const Gm=mlMul(mlMul(mlMul(Rj,IH),Vj),Lj),Aj=mlMul(mlMul(Lj,mlMatPow(Gm,-0.5)),Rj);
  const Ej=mlMul(mlMul(mlT(Xj),Wj),Aj),c=Ej.map(row=>row.reduce((s,x,k)=>s+x*r[g[k]],0));
  for(let a=0;a<p;a++)for(let b=0;b<p;b++)meat[a][b]+=c[a]*c[b];
  const ME=mlMul(vb,Ej);Gs.push(mlMul(ME,Lj));Hs.push(mlMul(mlMul(ME,Xj),Lvb))}
 const Vr=mlMul(mlMul(vb,meat),vb),se=Vr.map((row,i)=>Math.sqrt(row[i])),df=[];
 for(let i=0;i<p;i++){/* P = -H_i'H_i + diag(g_ij) (J x J) */let tr=0,ss=0;const Hi=Hs.map(H=>H[i]),gd=Gs.map(G=>G[i].reduce((s,x)=>s+x*x,0));
  for(let a=0;a<J;a++)for(let b=0;b<J;b++){let val=-Hi[a].reduce((s,x,k)=>s+x*Hi[b][k],0);if(a===b){val+=gd[a];tr+=val}ss+=val*val}df.push(tr*tr/ss)}
 return {se,df,Vr}}

/* v1.50: predicted mean effect for a covariate row x, with CI and prediction interval, as metafor::predict(res, newmods = ...) */
function mlPredict(f,x){const est=x.reduce((s,xi,i)=>s+xi*f.b[i],0),v=x.reduce((s,xi,i)=>s+xi*x.reduce((t,xj,j)=>t+xj*f.vb[i][j],0),0),se=Math.sqrt(Math.max(v,0)),sp=Math.sqrt(se*se+f.sigma2[0]+f.sigma2[1]);
 return {est,se,lo:est-f.crit*se,hi:est+f.crit*se,pilo:est-f.crit*sp,pihi:est+f.crit*sp}}
/* one row per level of a single categorical moderator (the design from metaDesign), or the overall effect when there is no moderator; null otherwise */
function mlLevelRows(names,mods){if(!mods.length)return [{label:'Overall',x:[1]}];if(mods.length!==1||mods[0].type!=='categorical'||!mods[0].levels)return null;const m=mods[0];
 return m.levels.slice().sort((a,b)=>a===m.ref?-1:b===m.ref?1:0).map(l=>({label:l,level:l,x:names.map((n,i)=>i===0?1:+(n===`${m.col}: ${l}`))}))}
/* the whole analysis */
function mlFit(y,v,X,cl,opt={}){const k=y.length,p=X[0].length,test=opt.test==='t'?'t':'z',level=opt.level||95;
 const groups=mlGroups(cl),J=groups.length;
 if(J<2)return {error:'A multilevel model needs at least two studies (clusters).'};
 if(k<=p+1)return {error:`Too few effect sizes (k = ${k}) for ${p} coefficient${p>1?'s':''} and two variance components.`};
 if(groups.every(g=>g.length===1))return {error:'Every study contributes only one effect size, so the within-study and between-study variances cannot be separated. Use the ordinary random-effects model.'};
 const XX=laXtWX(X,X.map(()=>1)),ldXX=laLogDetSPD(XX);if(!Number.isFinite(ldXX))return {error:'The moderators are collinear (one is a combination of others), so the model cannot be estimated.'};
 /* start: half of the DerSimonian-Laird tau^2 to each level */
 const w0=v.map(x=>1/x),fe=laWLS(y,X,w0);if(!fe)return {error:'Model could not be estimated.'};
 const X2=laXtWX(X,w0.map(w=>w*w)),trP0=w0.reduce((a,b)=>a+b,0)-fe.vb.reduce((s,r,i)=>s+r.reduce((t,vv,j)=>t+vv*X2[j][i],0),0);
 const t0=Math.max(1e-4*Math.max(1e-8,statVar(y)),(fe.Q-(k-p))/trP0),st=[t0/2,t0/2];
 let best=null;for(const fix of [[0,0]]){const r=mlREML(y,v,X,groups,st,fix,ldXX);if(!best||r.cur.ll>best.cur.ll)best=r}
 /* guard against a local optimum: also try the two boundaries and a different start */
 [[t0,1e-6*t0+1e-10],[1e-6*t0+1e-10,t0]].forEach(s0=>{const r=mlREML(y,v,X,groups,s0,[0,0],ldXX);if(r.cur.ll>best.cur.ll+1e-9)best=r});
 const s=best.s,F=best.cur.F,ll=best.cur.ll;
 const r0=mlREML(y,v,X,groups,[0,t0],[1,0],ldXX),r1=mlREML(y,v,X,groups,[t0,0],[0,1],ldXX);
 const lrt3=Math.max(0,2*(ll-r0.cur.ll)),lrt2=Math.max(0,2*(ll-r1.cur.ll));
 const vb=F.inv,se=vb.map((r,i)=>Math.sqrt(r[i])),df=k-p,crit=test==='t'?metaTcrit(1-(1-level/100)/2,df):(META_Z[level]||jsZcrit(level)),stat=F.b.map((b,i)=>b/se[i]),pval=stat.map(z=>test==='t'?tP(z,df):gammaQ(0.5,z*z/2));
 const lo=F.b.map((b,i)=>b-crit*se[i]),hi=F.b.map((b,i)=>b+crit*se[i]);
 let QM=NaN,QMp=NaN,QMdf=p-1;if(p>1){const idx=[...Array(p-1)].map((_,i)=>i+1),inv=laInv(idx.map(i=>idx.map(j=>vb[i][j])));if(inv){const bb=idx.map(i=>F.b[i]);QM=bb.reduce((s2,bi,i)=>s2+bi*inv[i].reduce((t,vv,j)=>t+vv*bb[j],0),0);if(test==='t'){QM/=QMdf;QMp=fSurv(QM,QMdf,df)}else QMp=chiSurvival(QM,QMdf)}}
 const QE=fe.Q,QEp=chiSurvival(QE,k-p),tv=(k-p)/trP0,tot=s[0]+s[1]+tv,I2=[100*s[0]/tot,100*s[1]/tot];
 /* cluster-robust (CR1, small-sample factor J/(J-p), t with J - p df) as metafor::robust(adjust = TRUE) */
 let rb=null;if(J>p){const meat=Array.from({length:p},()=>Array(p).fill(0));groups.forEach(g=>{const u=Array(p).fill(0);g.forEach(i=>{for(let a=0;a<p;a++)u[a]+=X[i][a]*F.Wr[i]});for(let a=0;a<p;a++)for(let b2=0;b2<p;b2++)meat[a][b2]+=u[a]*u[b2]});
  const adj=J/(J-p),M=vb.map(r=>meat.map((_,b2)=>r.reduce((s2,vv,j)=>s2+vv*meat[j][b2],0))),Vr=M.map(r=>vb.map((_,b2)=>r.reduce((s2,vv,j)=>s2+vv*vb[j][b2],0)*adj));
  const rdf=J-p,rc=metaTcrit(1-(1-level/100)/2,rdf),rse=Vr.map((r,i)=>Math.sqrt(r[i]));rb={se:rse,df:rdf,t:F.b.map((b,i)=>b/rse[i]),p:F.b.map((b,i)=>tP(b/rse[i],rdf)),lo:F.b.map((b,i)=>b-rc*rse[i]),hi:F.b.map((b,i)=>b+rc*rse[i])}}
 let rb2=null;try{const c2=mlCR2(X,groups,v,s[0],s[1],vb,F.r,level);if(c2)rb2={se:c2.se,df:c2.df,t:F.b.map((b,i)=>b/c2.se[i]),p:F.b.map((b,i)=>tP(b/c2.se[i],c2.df[i])),lo:F.b.map((b,i)=>b-metaTcrit(1-(1-level/100)/2,c2.df[i])*c2.se[i]),hi:F.b.map((b,i)=>b+metaTcrit(1-(1-level/100)/2,c2.df[i])*c2.se[i])}}catch(e){console.warn('CR2',e)}
 let pi=null;if(p===1){const sp=Math.sqrt(se[0]**2+s[0]+s[1]);pi={lo:F.b[0]-crit*sp,hi:F.b[0]+crit*sp}}
 return {k,p,J,sizes:groups.map(g=>g.length),b:F.b,se,stat,pval,lo,hi,df:test==='t'?df:null,test,level,sigma2:s,ll,QE,QEp,QEdf:k-p,QM,QMp,QMdf,I2,I2total:I2[0]+I2[1],lrt3,lrt3p:chiSurvival(lrt3,1),lrt2,lrt2p:chiSurvival(lrt2,1),ll3:r0.cur.ll,ll2:r1.cur.ll,rb,rb2,pi,vb,crit}}
function jsZcrit(level){let lo=0,hi=10;const a=1-level/100;for(let i=0;i<200;i++){const m=(lo+hi)/2;if(gammaQ(0.5,m*m/2)>a)lo=m;else hi=m}return (lo+hi)/2}

/* ---------- multilevel model: page section ---------- */
function mlCfg(){state.metaML=state.metaML||{};const c=state.metaML;if(!c.cluster)c.cluster='__study';if(!c.test)c.test='z';if(c.useMods===undefined)c.useMods=false;return c}
function mlClusterOf(r,col){return col==='__study'?String(r.study??'').trim():String(metaModValue(r,col)??'').trim()}
function mlSetupHTML(){const c=mlCfg(),cols=metaModColumns().filter(m=>metaModType(m)==='categorical'),sel=metaRegCfg().selected.filter(x=>metaModColumns().includes(x));
 const counts=(()=>{const m=new Map();(state.metaStudies||[]).forEach(r=>{const k=mlClusterOf(r,c.cluster);if(k)m.set(k,(m.get(k)||0)+1)});return m})(),multi=[...counts.values()].filter(n=>n>1).length;
 return `<p class="paneldesc">Use this when some studies contribute more than one effect size (several species, outcomes, doses or time points from one paper). Effects from the same study are allowed to be correlated: the model estimates a <b>between-study</b> variance and a <b>within-study</b> variance, as <code>metafor::rma.mv(yi, vi, random = ~ 1 | study/effect)</code>.</p>
 <div class="formgrid"><label class="field">Effects are nested in<select id="mlCluster" onchange="mlCfg().cluster=this.value;save();mlRefresh()"><option value="__study"${c.cluster==='__study'?' selected':''}>Study name</option>${cols.map(m=>`<option value="${esc(m)}"${c.cluster===m?' selected':''}>Moderator column: ${esc(m)}</option>`).join('')}</select></label>
 <label class="field">Tests and confidence intervals<select id="mlTest" onchange="mlCfg().test=this.value;save()"><option value="z"${c.test==='z'?' selected':''}>z (normal; metafor default)</option><option value="t"${c.test==='t'?' selected':''}>t with k − p degrees of freedom</option></select></label>
 <label class="field" style="align-self:end"><span style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="mlUseMods" ${c.useMods?'checked':''} onchange="mlCfg().useMods=this.checked;save()"> Include the moderators selected for meta-regression${sel.length?` (${sel.map(esc).join(', ')})`:' (none selected)'}</span></label></div>
 <p class="muted" style="font-size:12px;margin:6px 0 10px">${counts.size} cluster${counts.size===1?'':'s'}; ${multi} with more than one effect size.${c.cluster!=='__study'?' Effects with an empty value in this column are left out.':''} Confidence level and the effect measure follow the model settings above.</p>
 <div class="toolbar"><button onclick="mlRun()">Run multilevel model</button></div>`}
function mlRefresh(){const e=document.getElementById('metaMLSetup');if(e)e.innerHTML=mlSetupHTML()}
var mlLast=null;
function mlRun(){const out=document.getElementById('metaMLOut');if(!out)return;const c=mlCfg(),S=metaCurrentSettings();if(!metaCheckMeasures())return;
 const all=state.metaStudies||[],withCl=all.filter(r=>mlClusterOf(r,c.cluster)!=='');
 const sel=c.useMods?metaRegCfg().selected.filter(x=>metaModColumns().includes(x)&&x!==c.cluster):[],mods=sel.map(col=>({col,type:metaModType(col)})),d=metaDesign(withCl,mods,metaRegCfg().refs);
 if(d.bad.length){out.innerHTML=`<div class="notice warn">Non-numeric values in a continuous moderator for: ${d.bad.map(r=>esc(r.study)).join(', ')}. Fix the values or set the column type to Categorical.</div>`;return}
 const use=d.use,cl=use.map(r=>mlClusterOf(r,c.cluster));
 const f=mlFit(use.map(r=>r.yi),use.map(r=>r.vi),d.X,cl,{test:c.test,level:S.level});
 if(f.error){out.innerHTML=`<div class="notice warn">${esc(f.error)}</div>`;mlLast=null;return}
 const exp=metaIsRatio(),sn=f.test==='t'?'t':'z',dropped=all.length-use.length;mlLast={f,d,mods,c,S,exp,use};
 const coefRows=d.names.map((n,i)=>[esc(n),fmt(f.b[i]),fmt(f.se[i]),fmt(f.stat[i]),fmtP(f.pval[i]),`${fmt(f.lo[i])} to ${fmt(f.hi[i])}`,...(exp?[`${fmtMeta(Math.exp(f.b[i]))} [${fmtMeta(Math.exp(f.lo[i]))}, ${fmtMeta(Math.exp(f.hi[i]))}]`]:[])]);
 const gN=c.cluster==='__study'?null:c.cluster,gU=gN?`groups of “${esc(gN)}”`:'studies',gS=gN?'group':'study';
 const mn=Math.min(...f.sizes),mx=Math.max(...f.sizes),tv=100-f.I2total;
 const vcRows=[[gN?`Between groups of “${esc(gN)}” (level 3)`:'Between studies (level 3)',fmt(f.sigma2[0]),fmt(Math.sqrt(f.sigma2[0])),fmtMeta(f.I2[0])+'%',String(f.J)],[gN?'Within groups (level 2)':'Within studies (level 2)',fmt(f.sigma2[1]),fmt(Math.sqrt(f.sigma2[1])),fmtMeta(f.I2[1])+'%',String(f.k)],['Sampling error (level 1)','—','—',fmtMeta(tv)+'%','—']];
 const rb2Rows=f.rb2?d.names.map((n,i)=>[esc(n),fmt(f.b[i]),fmt(f.rb2.se[i]),fmtMeta(f.rb2.df[i]),fmt(f.rb2.t[i]),fmtP(f.rb2.p[i]),`${fmt(f.rb2.lo[i])} to ${fmt(f.rb2.hi[i])}`,...(exp?[`${fmtMeta(Math.exp(f.b[i]))} [${fmtMeta(Math.exp(f.rb2.lo[i]))}, ${fmtMeta(Math.exp(f.rb2.hi[i]))}]`]:[])]):[];
 const rbRows=f.rb?d.names.map((n,i)=>[esc(n),fmt(f.b[i]),fmt(f.rb.se[i]),fmt(f.rb.t[i]),fmtP(f.rb.p[i]),`${fmt(f.rb.lo[i])} to ${fmt(f.rb.hi[i])}`,...(exp?[`${fmtMeta(Math.exp(f.b[i]))} [${fmtMeta(Math.exp(f.rb.lo[i]))}, ${fmtMeta(Math.exp(f.rb.hi[i]))}]`]:[])]):[];
 out.innerHTML=`${dropped?`<div class="notice warn">${dropped} effect size${dropped===1?' was':'s were'} left out (no cluster value${mods.length?' or a missing moderator value':''}).</div>`:''}
 <div class="notice"><b>Three-level model</b> (REML) — k = ${f.k} effect sizes in ${f.J} ${gU} (${mn===mx?mn:`${mn}–${mx}`} per ${gS}); ${f.test==='t'?`t-tests with ${f.df} df`:'z-tests'}; ${S.level}% intervals.<br>Residual heterogeneity: QE(df = ${f.QEdf}) = ${fmt(f.QE)}, p ${pEq(f.QEp)}${f.p>1?`<br>Test of moderators: ${f.test==='t'?`F(${f.QMdf}, ${f.df})`:`QM(df = ${f.QMdf})`} = ${fmt(f.QM)}, p ${pEq(f.QMp)}`:''}${f.pi?`<br>Prediction interval for a new effect: ${exp?`${fmtMeta(Math.exp(f.pi.lo))} to ${fmtMeta(Math.exp(f.pi.hi))}`:`${fmt(f.pi.lo)} to ${fmt(f.pi.hi)}`}`:''}</div>
 <h4 style="margin:14px 0 6px">Estimates (model-based standard errors)</h4>${bioTable(['Coefficient','Estimate','SE',sn,'p',`${S.level}% CI`,...(exp?['exp(b) [CI]']:[])],coefRows,0)}
 <h4 style="margin:14px 0 6px">Variance components and I²</h4>${bioTable(['Level','σ²','σ','Share of total variance (I²)','Levels'],vcRows,0)}
 <p class="muted" style="font-size:12px;margin-top:4px">I² per level uses the typical sampling variance (Cheung 2014; Nakagawa &amp; Santos 2012), as in the metafor documentation.</p>
 <h4 style="margin:14px 0 6px">Is each level needed? (likelihood-ratio tests)</h4>${bioTable(['Model compared with the full model','LRT (df = 1)','p'],[['Without the between-study variance (two-level model)',fmt(f.lrt3),fmtP(f.lrt3p)],['Without the within-study variance',fmt(f.lrt2),fmtP(f.lrt2p)]],0)}
 <p class="muted" style="font-size:12px;margin-top:4px">A variance at its lower limit of zero makes these p-values conservative (they can be halved; Self &amp; Liang 1987).</p>
 ${f.rb2?`<h4 style="margin:14px 0 6px">Cluster-robust inference (CR2, by ${gS})</h4>${bioTable(['Coefficient','Estimate','Robust SE','df','t','p',`${S.level}% CI`,...(exp?['exp(b) [CI]']:[])],rb2Rows,0)}
 <p class="muted" style="font-size:12px;margin-top:4px">CR2 sandwich estimator with Satterthwaite degrees of freedom (Pustejovsky &amp; Tipton 2018), as <code>metafor::robust(res, cluster = study, clubSandwich = TRUE)</code>. It remains valid if the correlation between effects of the same study is not exactly as the model assumes, and it is recommended when there are few studies.${f.rb2.df.some(x=>x<4)?` <b>Some degrees of freedom are below 4</b> (${d.names.filter((_,i)=>f.rb2.df[i]<4).map(esc).join(', ')}): the robust test for ${f.rb2.df.filter(x=>x<4).length===1?'that coefficient':'those coefficients'} is unreliable, usually because few studies inform it (Tipton 2015).`:''}</p>`:''}
 ${f.rb?`<details style="margin-top:6px"><summary style="cursor:pointer;font-size:13px">CR1 estimator (metafor's robust() default)</summary>${bioTable(['Coefficient','Estimate','Robust SE','t','p',`${S.level}% CI`],rbRows.map(r=>r.slice(0,6)),0)}<p class="muted" style="font-size:12px;margin-top:4px">Small-sample factor J/(J − p), t-tests with ${f.rb.df} df, as <code>robust(res, cluster = study, adjust = TRUE)</code>. CR1 can be too optimistic with few studies; prefer CR2 above.</p></details>`:''}
 ${mlOrchardCard()}
 <p class="muted" style="font-size:11px">Validated against metafor::rma.mv, robust() and clubSandwich; see the Validation page.</p>`}

/* R script */
function rxMetaML(){const L=mlLast;if(!L)return null;const {f,d,mods,c,S}=L,D=rxMetaData(),N=D.S,clv=c.cluster==='__study'?'study':N[c.cluster];
 const body=['dat <- read.csv("effects.csv", fileEncoding = "UTF-8-BOM")'];
 const used=[clv,...mods.map(m=>N[m.col])];body.push(`dat <- dat[${used.map(u=>`!is.na(dat$${u}) & trimws(dat$${u}) != ""`).join(' & ')}, ]`);
 mods.forEach(m=>{if(m.type==='categorical')body.push(`dat$${N[m.col]} <- relevel(factor(dat$${N[m.col]}), ref = ${rxStr(m.ref)})`)});
 body.push('dat$effect <- seq_len(nrow(dat))',`res <- rma.mv(yi, vi, mods = ~ ${mods.length?mods.map(m=>N[m.col]).join(' + '):'1'}, random = ~ 1 | ${clv}/effect, data = dat,`,`              test = "${f.test}", level = ${S.level}, control = list(rel.tol = 1e-10, iter.max = 10000, eval.max = 10000))`,'print(res)',
  '# is each level needed?','res3 <- update(res, sigma2 = c(0, NA)); res2 <- update(res, sigma2 = c(NA, 0))','print(anova(res, res3)); print(anova(res, res2))',
  '# I^2 per level (typical sampling variance)','W <- diag(1 / res$vi); X <- model.matrix(res)','P <- W - W %*% X %*% solve(t(X) %*% W %*% X) %*% t(X) %*% W','I2 <- 100 * res$sigma2 / (sum(res$sigma2) + (res$k - res$p) / sum(diag(P))); print(I2)',
  '# cluster-robust inference: CR2 with Satterthwaite df (clubSandwich), and CR1',`rb2 <- robust(res, cluster = dat$${clv}, clubSandwich = TRUE); print(rb2)`,`rb <- robust(res, cluster = dat$${clv}, adjust = TRUE); print(rb)`);
 const rn=nm=>{if(nm==='Intercept')return 'intrcpt';for(const m of mods){if(m.type==='continuous'&&nm===m.col)return N[m.col];if(m.type==='categorical'&&nm.startsWith(m.col+': '))return N[m.col]+nm.slice(m.col.length+2)}return nm};
 const t=1e-4,checks=[];d.names.forEach((nm,i)=>checks.push([`${nm}: estimate`,`res$b[${rxStr(rn(nm))}, 1]`,f.b[i],t],[`${nm}: SE`,`res$se[${i+1}]`,f.se[i],t],[`${nm}: robust SE (CR2)`,`rb2$se[${i+1}]`,f.rb2?f.rb2.se[i]:NaN,t],[`${nm}: Satterthwaite df`,`rb2$dfs[${i+1}]`,f.rb2?f.rb2.df[i]:NaN,t],[`${nm}: robust SE (CR1)`,`rb$se[${i+1}]`,f.rb?f.rb.se[i]:NaN,t]));
 checks.push(['sigma^2 between studies','res$sigma2[1]',f.sigma2[0],1e-3],['sigma^2 within studies','res$sigma2[2]',f.sigma2[1],1e-3],['QE','res$QE',f.QE,1e-6],['LRT without between-study variance','anova(res, res3)$LRT',f.lrt3,1e-3],['LRT without within-study variance','anova(res, res2)$LRT',f.lrt2,1e-3]);
 if(f.p>1)checks.push(['Test of moderators','res$QM',f.QM,1e-4]);
 const orows=mlLevelRows(d.names,mods);
 if(orows){const om=mods[0];body.push('# values in the orchard plot: mean, confidence interval and prediction interval');
  if(!om)body.push('pr <- predict(res); print(pr)');
  else body.push(`lv <- c(${orows.map(r=>rxStr(r.level)).join(', ')})`,`nd <- data.frame(${N[om.col]} = factor(lv, levels = levels(dat$${N[om.col]})))`,`nm <- model.matrix(~ ${N[om.col]}, nd)[, -1, drop = FALSE]`,'pr <- predict(res, newmods = nm); print(data.frame(level = lv, pr))');
  body.push('# the same figure with the orchaRd package (optional): remotes::install_github("daniel1noble/orchaRd")',`# orchaRd::orchard_plot(res, mod = "${om?N[om.col]:'1'}", group = "${clv}", xlab = "Effect size")`);
  orows.forEach((r,i)=>{const q=mlPredict(f,r.x),lab=om?`${r.label}: `:'';checks.push([`${lab}mean (orchard plot)`,`pr$pred[${i+1}]`,q.est,t],[`${lab}prediction interval, lower`,`pr$pi.lb[${i+1}]`,q.pilo,1e-3],[`${lab}prediction interval, upper`,`pr$pi.ub[${i+1}]`,q.pihi,1e-3])})}
 return {title:'Multilevel (three-level) meta-analysis',slug:'meta_multilevel',packages:['metafor','clubSandwich'],files:D.files,body,checks,notes:['Variance components are estimated by REML with a tight convergence tolerance, so R reaches the same optimum as the app.']}}


