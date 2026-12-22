/*fc-engine:begin*/
/* Computation from 076-v1-42-many-sites-indicator-species-indval-simper-constra.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.42: Many sites — indicator species (IndVal), SIMPER, constrained ordination (CCA / RDA) ===================== */
/* IndVal.g for single groups (De Cáceres & Legendre 2009; indicspecies::multipatt(duleg = TRUE)) */
function msIndStat(X,gi,K){const n=X.length,p=X[0].length,nk=Array(K).fill(0),sum=Array.from({length:K},()=>Array(p).fill(0)),occ=Array.from({length:K},()=>Array(p).fill(0));
 for(let i=0;i<n;i++){nk[gi[i]]++;for(let j=0;j<p;j++){sum[gi[i]][j]+=X[i][j];if(X[i][j]>0)occ[gi[i]][j]++}}
 const out=[];for(let j=0;j<p;j++){const mean=sum.map((s,k)=>nk[k]?s[j]/nk[k]:0),tot=mean.reduce((a,b)=>a+b,0);let best=0,bv=-1;const A=[],B=[],iv=[];for(let k=0;k<K;k++){A[k]=tot>0?mean[k]/tot:0;B[k]=nk[k]?occ[k][j]/nk[k]:0;iv[k]=Math.sqrt(A[k]*B[k]);if(iv[k]>bv+1e-15){bv=iv[k];best=k}}out.push({best,A,B,iv,stat:bv})}return out}
function msIndVal(X,groups,perm=999,seed=1){const {levels,idx}=msGroupIdx(groups),K=levels.length,obs=msIndStat(X,idx,K),rnd=msRng(seed),ge=Array(obs.length).fill(0);
 for(let t=0;t<perm;t++){const g=msShuffle(idx,rnd),r=msIndStat(X,g,K);r.forEach((s,j)=>{if(s.stat>=obs[j].stat-1e-12)ge[j]++})}
 return {levels,perm,rows:obs.map((o,j)=>({j,group:levels[o.best],k:o.best,A:o.A[o.best],B:o.B[o.best],stat:o.stat,p:(ge[j]+1)/(perm+1),all:o.iv}))}}
/* SIMPER on raw abundances, Bray–Curtis contributions (Clarke 1993; vegan::simper) */
function msSimper(X,groups){const lv=[...new Set(groups)],p=X[0].length,out=[];
 for(let a=0;a<lv.length;a++)for(let b=a+1;b<lv.length;b++){const ia=groups.map((g,i)=>g===lv[a]?i:-1).filter(i=>i>=0),ib=groups.map((g,i)=>g===lv[b]?i:-1).filter(i=>i>=0),C=[];
  /* pairs in the order vegan forms them: every site of b against every site of a, a varying fastest */
  ib.forEach(j=>ia.forEach(i=>{let den=0;for(let k=0;k<p;k++)den+=X[i][k]+X[j][k];C.push(X[i].map((v,k)=>den>0?Math.abs(v-X[j][k])/den:0))}));
  const m=C.length,avg=Array(p).fill(0);C.forEach(r=>r.forEach((v,k)=>avg[k]+=v/m));const sd=avg.map((mu,k)=>m>1?Math.sqrt(C.reduce((s,r)=>s+(r[k]-mu)**2,0)/(m-1)):NaN);
  const ava=Array.from({length:p},(_,k)=>ia.reduce((s,i)=>s+X[i][k],0)/ia.length),avb=Array.from({length:p},(_,k)=>ib.reduce((s,i)=>s+X[i][k],0)/ib.length),overall=avg.reduce((s,v)=>s+v,0);
  const ord=avg.map((_,k)=>k).sort((x,y)=>avg[y]-avg[x]);let cum=0;const rows=ord.map(k=>{cum+=avg[k];return {k,avg:avg[k],sd:sd[k],ratio:sd[k]>0?avg[k]/sd[k]:NaN,ava:ava[k],avb:avb[k],cum:overall>0?cum/overall:0}});
  out.push({a:lv[a],b:lv[b],overall,rows})}return out}
/* ---------- constrained ordination ---------- */
function msMatMul(A,B){const n=A.length,m=B[0].length,k=B.length,C=Array.from({length:n},()=>Array(m).fill(0));for(let i=0;i<n;i++)for(let t=0;t<k;t++){const a=A[i][t];if(a)for(let j=0;j<m;j++)C[i][j]+=a*B[t][j]}return C}
function msT(A){return A[0].map((_,j)=>A.map(r=>r[j]))}
/* projection of Y (n×p) on the column space of Xw (n×q, already centred/weighted) */
function msProj(Xw,Y){const XtX=msMatMul(msT(Xw),Xw),inv=msInv(XtX),B=msMatMul(inv,msMatMul(msT(Xw),Y));return msMatMul(Xw,B)}
function msSS(M){let s=0;for(const r of M)for(const v of r)s+=v*v;return s}
function msConstrSetup(R,method){let env=R.env.filter(e=>e.values.every(Number.isFinite));const n=R.sites.length;
 /* v1.66: a variable that is a linear combination of earlier ones carries no new information: left out, as vegan does ("aliased") */
 const aliased=[];{const basis=[];env=env.filter(e=>{const m=e.values.reduce((a,b)=>a+b,0)/n;let v=e.values.map(x=>x-m);const norm0=Math.sqrt(v.reduce((s,x)=>s+x*x,0));basis.forEach(b=>{const d=v.reduce((s,x,i)=>s+x*b[i],0);v=v.map((x,i)=>x-d*b[i])});const nr=Math.sqrt(v.reduce((s,x)=>s+x*x,0));if(!(norm0>0)||nr<=1e-9*norm0){aliased.push(e.name);return false}basis.push(v.map(x=>x/nr));return true})}
 if(method!=='cca'&&R.X&&R.X.some(row=>!row.some(v=>v>0)))return {err:'A site has no individuals, so its Hellinger profile is undefined. Remove empty sites.'};
 if(!env.length)return {err:'Add numeric environmental variables (for example depth, pH or cover) in “Site information” and run again.'};
 if(env.length>=n-1)return {err:`There are ${env.length} environmental variables for ${n} sites: use fewer variables than sites minus one.`};
 let Ybar,w;if(method==='cca'){const X=R.X,tot=X.flat().reduce((a,b)=>a+b,0);if(!(tot>0))return {err:'CCA needs positive abundances.'};const r=X.map(row=>row.reduce((a,b)=>a+b,0)/tot),c=X[0].map((_,j)=>X.reduce((s,row)=>s+row[j],0)/tot);
  if(r.some(v=>v<=0)||c.some(v=>v<=0))return {err:'CCA needs every site and species to have a positive total.'};
  Ybar=X.map((row,i)=>row.map((v,j)=>(v/tot-r[i]*c[j])/Math.sqrt(r[i]*c[j])));w=r}
 else{const Y=R.Y,p=Y[0].length,mu=Array.from({length:p},(_,j)=>Y.reduce((s,row)=>s+row[j],0)/n);Ybar=Y.map(row=>row.map((v,j)=>(v-mu[j])/Math.sqrt(n-1)));w=Array(n).fill(1/n)}
 /* weighted centring of the explanatory variables */
 const Xw=Array.from({length:n},(_,i)=>env.map(e=>{const m=e.values.reduce((s,v,k)=>s+w[k]*v,0)/w.reduce((a,b)=>a+b,0);return (e.values[i]-m)*Math.sqrt(method==='cca'?w[i]:1)}));
 return {env,Ybar,Xw,w,n,method,aliased}}
function msConstrFit(Ybar,Xw){const F=msProj(Xw,Ybar),con=msSS(F),tot=msSS(Ybar);return {F,con,tot,res:tot-con}}
function msConstrained(R,method,perm=999,seed=1){const S=msConstrSetup(R,method);if(S.err)return S;const {env,Ybar,Xw,n}=S,q=env.length;
 const fit=msConstrFit(Ybar,Xw);if(!(fit.res>1e-12))return {err:'The environmental variables explain all the variation (no residual): use fewer variables.'};
 const df2=n-q-1,Fobs=(fit.con/q)/(fit.res/df2);
 /* eigen-decomposition of the fitted and residual parts */
 const eigOf=M=>{const E=msEigenSym(msMatMul(M,msT(M)));const o=E.values.map((v,i)=>i).sort((a,b)=>E.values[b]-E.values[a]);return {vals:o.map(i=>Math.max(0,E.values[i])),vecs:o.map(i=>E.vectors[i])}};
 const EC=eigOf(fit.F),ER=eigOf(fit.F.map((r,i)=>r.map((v,j)=>Ybar[i][j]-v)));const kC=Math.min(q,EC.vals.filter(v=>v>1e-12*fit.tot).length);
 const conEig=EC.vals.slice(0,kC),resEig=ER.vals.filter(v=>v>1e-12*fit.tot).slice(0,Math.max(0,Math.min(n-q-1,Ybar[0].length)));
 const U=EC.vecs.slice(0,kC);/* unit-length site vectors (linear-combination scores) in weighted space */
 const bp=env.map((e,j)=>{const xj=Xw.map(r=>r[j]),nx=Math.sqrt(xj.reduce((s,v)=>s+v*v,0));return U.map(u=>u.reduce((s,v,i)=>s+v*xj[i],0)/nx)});
 const vifs=(()=>{const XtX=msMatMul(msT(Xw),Xw),inv=msInv(XtX);return env.map((_,j)=>inv[j][j]*XtX[j][j])})();
 /* permutation tests exactly as vegan (permutest.cca, anova.ccabymargin): each permutation reorders the rows of the (chi-square or
    centred) response, while the explanatory variables keep their original weighting; the same permutations are used for the full model
    and for each model without one variable, and F = (difference in constrained inertia) / (residual inertia of the full model / df). */
 const totSS=msSS(Ybar),Xred=env.map((_,j)=>Xw.map(r=>r.filter((_,k)=>k!==j))),redObs=Xred.map(Xr=>q>1?msSS(msProj(Xr,Ybar)):0),margObs=env.map((_,j)=>((fit.con-redObs[j])/1)/(fit.res/df2));
 const rnd=msRng(seed),rows=Ybar.map((_,i)=>i);let ge=0;const gm=Array(q).fill(0);
 /* v1.72: the same sums of squares from orthonormal directions (Q: all variables; u: each variable after the others), without
    building the fitted table in every permutation; about ten times faster */
 const np=Ybar[0].length,YF=Float64Array.from(Ybar.flat()),unit=(v,B)=>{for(let k=0;k<2;k++)B.forEach(b=>{const d=v.reduce((s,x,i)=>s+x*b[i],0);v=v.map((x,i)=>x-d*b[i])});const l=Math.sqrt(v.reduce((s,x)=>s+x*x,0));return v.map(x=>x/l)},basis=cols=>cols.reduce((B,c)=>[...B,unit(c,B)],[]),xc=env.map((_,j)=>Xw.map(r=>r[j])),Q=basis(xc),um=q>1?env.map((_,j)=>unit(xc[j],basis(xc.filter((_,k)=>k!==j)))):[],
  buf=new Float64Array(np),ssOf=(u,take)=>{buf.fill(0);for(let i=0;i<n;i++){const a=u[i],o=take[i]*np;for(let c=0;c<np;c++)buf[c]+=a*YF[o+c]}let s=0;for(let c=0;c<np;c++)s+=buf[c]*buf[c];return s};
 for(let t=0;t<perm;t++){const take=msShuffle(rows,rnd);let con=0;for(const u of Q)con+=ssOf(u,take);const res=totSS-con;
  if((con/q)/(res/df2)>=Fobs-1.5e-8)ge++;
  for(let j=0;j<um.length;j++)if(ssOf(um[j],take)/(res/df2)>=margObs[j]-1.5e-8)gm[j]++}
 const margins=env.map((e,j)=>q===1?{name:e.name,df:1,ss:fit.con,F:Fobs,p:(ge+1)/(perm+1)}:{name:e.name,df:1,ss:fit.con-redObs[j],F:margObs[j],p:(gm[j]+1)/(perm+1)});
 /* scores for the triplot: sites = unit vectors U (scaled up), species = weighted averages direction */
 const spScores=(()=>{const Yt=msT(Ybar);return Yt.map(col=>U.slice(0,2).map((u,a)=>conEig[a]>0?u.reduce((s,v,i)=>s+v*col[i],0)/Math.sqrt(conEig[a]):0))})();
 return {aliased:S.aliased,method,env:env.map(e=>e.name),n,q,tot:fit.tot,con:fit.con,res:fit.res,conEig,resEig,F:Fobs,df1:q,df2,p:(ge+1)/(perm+1),perm,margins,bp,vifs,U,spScores}}
/* v1.42: more Many-sites examples (invented data): plants on land and fish on a coral reef */
const MS_EXAMPLES={plants:{"comm": "Site, Shorea robusta, Syzygium cumini, Terminalia arjuna, Lantana camara, Chromolaena odorata, Cynodon dactylon, Imperata cylindrica, Desmodium triflorum, Typha domingensis, Ipomoea aquatica, Cyperus rotundus, Nymphaea nouchali\nForest 1, 19, 25, 9, 56, 19, 0, 0, 0, 0, 0, 0, 0\nForest 2, 30, 24, 8, 32, 33, 0, 0, 0, 0, 1, 2, 0\nForest 3, 22, 5, 11, 7, 6, 0, 0, 0, 0, 0, 0, 0\nForest 4, 32, 11, 13, 17, 25, 0, 0, 0, 0, 1, 1, 0\nForest 5, 11, 1, 15, 30, 1, 0, 0, 0, 0, 0, 0, 0\nGrassland 1, 0, 0, 2, 16, 7, 30, 35, 3, 0, 0, 26, 0\nGrassland 2, 0, 0, 0, 24, 20, 19, 21, 7, 1, 1, 11, 0\nGrassland 3, 0, 0, 1, 4, 4, 9, 79, 8, 0, 0, 0, 0\nGrassland 4, 0, 2, 1, 15, 6, 111, 16, 16, 0, 0, 5, 0\nGrassland 5, 0, 1, 2, 11, 16, 62, 2, 3, 0, 2, 8, 0\nWetland 1, 2, 7, 20, 10, 10, 15, 5, 26, 16, 25, 27, 9\nWetland 2, 1, 12, 6, 24, 22, 8, 8, 4, 21, 50, 10, 0\nWetland 3, 0, 5, 1, 10, 9, 12, 7, 11, 1, 21, 4, 5\nWetland 4, 0, 1, 12, 13, 9, 15, 8, 0, 16, 20, 31, 5\nWetland 5, 3, 0, 5, 3, 5, 21, 1, 4, 25, 6, 10, 3", "info": "Site, Habitat, Soil_moisture_pct, Soil_pH, Canopy_cover_pct\nForest 1, Forest, 34, 5.2, 88\nForest 2, Forest, 38, 4.8, 61\nForest 3, Forest, 33, 5.5, 78\nForest 4, Forest, 27, 6.0, 88\nForest 5, Forest, 32, 6.1, 84\nGrassland 1, Grassland, 19, 6.8, 0\nGrassland 2, Grassland, 30, 6.6, 7\nGrassland 3, Grassland, 20, 7.2, 7\nGrassland 4, Grassland, 21, 6.4, 12\nGrassland 5, Grassland, 26, 6.8, 11\nWetland 1, Wetland, 92, 6.8, 11\nWetland 2, Wetland, 59, 7.2, 32\nWetland 3, Wetland, 67, 6.7, 7\nWetland 4, Wetland, 75, 7.3, 25\nWetland 5, Wetland, 61, 7.1, 19", "group": "Habitat"},reef:{"comm": "Site, Abudefduf vaigiensis, Acanthurus triostegus, Thalassoma lunare, Dascyllus aruanus, Chaetodon trifascialis, Pomacentrus moluccensis, Chromis viridis, Ctenochaetus striatus, Scarus ghobban, Lutjanus kasmira, Pseudanthias squamipinnis, Parupeneus barberinus\nFlat 1, 24, 29, 12, 0, 0, 1, 7, 1, 0, 0, 0, 10\nFlat 2, 17, 70, 29, 0, 0, 1, 0, 9, 0, 0, 0, 5\nFlat 3, 25, 39, 11, 0, 0, 0, 0, 4, 3, 0, 0, 3\nFlat 4, 30, 27, 1, 0, 0, 0, 0, 2, 3, 1, 0, 0\nFlat 5, 0, 46, 19, 0, 1, 0, 1, 0, 3, 0, 0, 0\nCrest 1, 6, 8, 12, 3, 9, 44, 62, 7, 7, 1, 0, 0\nCrest 2, 3, 6, 22, 91, 1, 10, 86, 4, 4, 1, 3, 9\nCrest 3, 1, 0, 13, 29, 13, 6, 44, 15, 1, 1, 19, 2\nCrest 4, 2, 6, 35, 19, 13, 16, 125, 26, 16, 1, 5, 1\nCrest 5, 5, 12, 8, 39, 3, 5, 44, 22, 0, 1, 3, 0\nSlope 1, 0, 0, 2, 0, 3, 8, 28, 30, 5, 15, 36, 3\nSlope 2, 0, 0, 4, 0, 2, 52, 60, 13, 9, 5, 21, 7\nSlope 3, 0, 0, 5, 6, 11, 6, 10, 38, 2, 62, 17, 15\nSlope 4, 2, 4, 7, 17, 6, 10, 11, 7, 22, 5, 14, 4\nSlope 5, 10, 10, 4, 0, 0, 0, 5, 13, 9, 0, 0, 4", "info": "Site, Zone, Depth_m, Coral_cover_pct, Rugosity\nFlat 1, Reef flat, 1.4, 24, 1.40\nFlat 2, Reef flat, 0.9, 12, 1.48\nFlat 3, Reef flat, 1.2, 8, 1.37\nFlat 4, Reef flat, 1.8, 7, 1.34\nFlat 5, Reef flat, 2.0, 26, 1.40\nCrest 1, Reef crest, 2.8, 52, 1.73\nCrest 2, Reef crest, 4.2, 59, 2.16\nCrest 3, Reef crest, 7.9, 65, 1.77\nCrest 4, Reef crest, 5.6, 58, 1.83\nCrest 5, Reef crest, 5.2, 59, 1.79\nSlope 1, Reef slope, 10.5, 30, 1.75\nSlope 2, Reef slope, 14.0, 39, 1.76\nSlope 3, Reef slope, 12.2, 45, 1.69\nSlope 4, Reef slope, 8.1, 53, 1.48\nSlope 5, Reef slope, 6.1, 22, 1.35", "group": "Zone"}};
const MS_EXAMPLE_LABELS=[['plants','Plants in forest, grassland and wetland plots (land)'],['reef','Fish in three coral-reef zones (sea)'],['odonata','Damselflies at ponds, paddy fields and streams (freshwater)']];
/*fc-engine:end*/
