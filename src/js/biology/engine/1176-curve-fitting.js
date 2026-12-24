/*fc-engine:begin*/
/* v1.78 — curves by nonlinear least squares, as nls() in R: enzyme kinetics (rate against substrate, with or without an inhibitor)
   and growth with age or time. Positive parameters are fitted on the log scale, which gives the same minimum; standard errors come
   from the Jacobian at the solution (as summary(nls)), and intervals from the profile of the sum of squares (as confint(nls)).
   err 'mult': errors in proportion to the value; then log(y) is fitted to the log of the curve. */
const CV_M={
 mm:{set:'enzyme',name:'Michaelis–Menten',par:['V','K'],pos:[1,1]},
 hill:{set:'enzyme',name:'Hill (S-shaped)',par:['V','K','n'],pos:[1,1,1]},
 subin:{set:'enzyme',name:'Inhibition by the substrate',par:['V','K','Ks'],pos:[1,1,1]},
 comp:{set:'inhibitor',name:'Competitive',par:['V','K','Ki'],pos:[1,1,1]},
 noncomp:{set:'inhibitor',name:'Non-competitive',par:['V','K','Ki'],pos:[1,1,1]},
 uncomp:{set:'inhibitor',name:'Uncompetitive',par:['V','K','Ki'],pos:[1,1,1]},
 mixed:{set:'inhibitor',name:'Mixed',par:['V','K','Kc','Ku'],pos:[1,1,1,1]},
 vb:{set:'growth',name:'von Bertalanffy',par:['L','k','t0'],pos:[1,1,0]},
 vbw:{set:'growth',name:'von Bertalanffy for weight',par:['L','k','t0'],pos:[1,1,0]},
 gomp:{set:'growth',name:'Gompertz',par:['L','k','ti'],pos:[1,1,0]},
 logis:{set:'growth',name:'Logistic',par:['L','k','ti'],pos:[1,1,0]}};
function cvF(m,p,x,i){const [a,b,c,d]=p;switch(m){
 case 'mm':return a*x/(b+x);
 case 'hill':return x>0?a/(1+Math.pow(b/x,c)):0;
 case 'subin':return a*x/(b+x+x*x/c);
 case 'comp':return a*x/(b*(1+i/c)+x);
 case 'noncomp':return a*x/((b+x)*(1+i/c));
 case 'uncomp':return a*x/(b+x*(1+i/c));
 case 'mixed':return a*x/(b*(1+i/c)+x*(1+i/d));
 case 'vb':return -a*Math.expm1(-b*(x-c));
 case 'vbw':{const u=-Math.expm1(-b*(x-c));return a*u*u*u}
 case 'gomp':return a*Math.exp(-Math.exp(-b*(x-c)));
 default:return a/(1+Math.exp(-b*(x-c)))}}
/* A problem: the data of G groups and, for each group, which of the fitted numbers q are its parameters. common = the
   parameters that all groups share. */
function cvProblem(D,model,err,G,common){const M=CV_M[model],P=M.par.length,map=Array.from({length:G},()=>[]),pos=[],scale=[],xr=(fcMax(D.map(d=>d.x))-fcMin(D.map(d=>d.x)))||1;
 for(let j=0;j<P;j++){const one=common&&common.includes(j);for(let g=0;g<G;g++){if(one&&g){map[g].push(map[0][j]);continue}map[g].push(pos.length);pos.push(M.pos[j]);scale.push(M.pos[j]?1:xr)}}
 return {D,model,mult:err==='mult',map,pos,scale,nq:pos.length}}
function cvRes(P,q){const th=q.map((v,j)=>P.pos[j]?Math.exp(v):v),r=new Float64Array(P.D.length);for(let n=0;n<r.length;n++){const d=P.D[n],f=cvF(P.model,P.map[d.g].map(j=>th[j]),d.x,d.i);r[n]=P.mult?Math.log(d.y)-Math.log(f):d.y-f;if(!Number.isFinite(r[n]))return null}return r}
const cvSS=r=>{if(!r)return Infinity;let s=0;for(const v of r)s+=v*v;return s};
/* derivatives of the fitted values for the free numbers, by central differences of fourth order */
function cvJac(P,q,free){return free.map(j=>{const h=2e-3*P.scale[j],at=k=>{const u=q.slice();u[j]+=k*h;return cvRes(P,u)},[a,b,c,d]=[at(-2),at(-1),at(1),at(2)];if(!a||!b||!c||!d)return null;const o=new Float64Array(a.length);for(let n=0;n<o.length;n++)o[n]=-(a[n]-8*b[n]+8*c[n]-d[n])/(12*h);return o})}
/* Levenberg–Marquardt; free = the numbers that may move */
function cvMin(P,q0,free,maxit){let q=q0.slice(),r=cvRes(P,q),S=cvSS(r),lam=1e-3,small=0;if(!r)return null;
 for(let it=0;it<(maxit||300);it++){const J=cvJac(P,q,free);if(J.some(c=>!c))return {q,S};const k=free.length,A=[],b=[];for(let i=0;i<k;i++){A.push([]);let s=0;for(let n=0;n<r.length;n++)s+=J[i][n]*r[n];b.push(s);for(let j=0;j<k;j++){let t=0;for(let n=0;n<r.length;n++)t+=J[i][n]*J[j][n];A[i].push(t)}}
  let ok=false,mv=0;for(let t=0;t<40;t++){const inv=mmInvGen(A.map((row,i)=>row.map((v,j)=>i===j?v*(1+lam)+1e-300:v)));if(inv){const st=inv.map(row=>row.reduce((a,v,j)=>a+v*b[j],0)),u=q.slice();mv=0;free.forEach((j,i)=>{const lim=P.pos[j]?3:3*P.scale[j],s=Math.max(-lim,Math.min(lim,st[i]));u[j]+=s;mv=Math.max(mv,Math.abs(s)/P.scale[j])});const ru=cvRes(P,u),Su=cvSS(ru);if(Su<=S){ok=true;small=S-Su<=1e-14*S?small+1:0;q=u;r=ru;S=Su;lam=Math.max(lam/10,1e-14);break}}lam=lam?lam*4:1e-6;if(lam>1e14)break}
  if(!ok||mv<1e-10||small>6||S===0)break;if(q.some((v,j)=>P.pos[j]&&Math.abs(v)>60))break}
 return {q,S}}
/* first guesses for one group */
function cvStarts(D,model){const M=CV_M[model],my=fcMax(D.map(d=>d.y)),xs=[...new Set(D.map(d=>d.x))].filter(x=>x>0||M.set==='growth').sort((a,b)=>a-b),out=[],lin=(X,Y)=>{const n=X.length,a=X.reduce((s,v)=>s+v,0)/n,b=Y.reduce((s,v)=>s+v,0)/n,sx=X.reduce((s,v)=>s+(v-a)**2,0),k=sx?X.reduce((s,v,i)=>s+(v-a)*(Y[i]-b),0)/sx:0;return [k,b-k*a]};
 if(M.set==='growth'){const span=(xs[xs.length-1]-xs[0])||1;for(const m of [1.02,1.15,1.6,3]){const L=my*m,T=D.filter(d=>d.y>0&&d.y<L).map(d=>{const u=d.y/L;return [d.x,model==='vb'?-Math.log(1-u):model==='vbw'?-Math.log(1-Math.cbrt(u)):model==='gomp'?-Math.log(-Math.log(u)):Math.log(u/(1-u))]});let [k,c]=T.length>1?lin(T.map(t=>t[0]),T.map(t=>t[1])):[0,0];if(!(k>1e-6/span)){k=2/span;c=-k*xs[0]}out.push([Math.log(L),Math.log(k),-c/k])}return out}
 const base=M.set==='inhibitor'?D.filter(d=>d.i===fcMin(D.map(e=>e.i))):D,half=base.filter(d=>d.y>=fcMax(base.map(e=>e.y))/2&&d.x>0).map(d=>d.x),x0=half.length?fcMin(half):xs[0],im=D.map(d=>d.i).filter(v=>v>0).sort((a,b)=>a-b),I=im.length?im[im.length>>1]:1,mx=xs[xs.length-1];
 for(const v of [1.1,2])for(const s of [.6,2]){const b=[Math.log(my*v),Math.log(x0*s)];if(model==='mm')out.push(b);else if(model==='hill')[1,2.5].forEach(n=>out.push([...b,Math.log(n)]));else if(model==='subin')[1,8].forEach(n=>out.push([...b,Math.log(mx*n)]));else if(model==='mixed')out.push([...b,Math.log(I),Math.log(I*2)],[...b,Math.log(I*3),Math.log(I/2)]);else [.4,2].forEach(n=>out.push([...b,Math.log(I*n)]))}
 return out}
/* D = [{x,y,i,g}], o = {model, err, ci: true for profile intervals} */
function cvFit(D,o){const M=CV_M[o.model],p=M.par.length,df=D.length-p,nx=new Set(D.map(d=>d.x)).size,my=fcMax(D.map(d=>d.y)),mx=fcMax(D.map(d=>d.x)),grow=M.set==='growth';D=D.map(d=>({x:d.x,y:d.y,i:d.i||0,g:0}));
 if(D.length<p+3)return {error:`At least ${p+3} measurements are needed for this curve (there are ${D.length}).`};const need=M.set==='inhibitor'?3:p+1;if(nx<need)return {error:`At least ${need} different ${grow?'ages or times':'concentrations of substrate'} are needed for this curve (there ${nx===1?'is':'are'} ${nx}).`};
 if(M.set==='inhibitor'&&new Set(D.map(d=>d.i)).size<2)return {error:'At least two concentrations of the inhibitor are needed; 0 can be one of them.'};if(!(my>0))return {error:'No value is above 0.'};if(new Set(D.map(d=>d.y)).size<2)return {error:'All values are the same, so there is no curve to fit.'};
 const P=cvProblem(D,o.model,o.err,1),all=P.pos.map((_,j)=>j);let best=null;for(const s of cvStarts(D,o.model)){const r=cvMin(P,s,all);if(r&&Number.isFinite(r.S)&&(!best||r.S<best.S))best=r}if(!best)return {error:'This curve could not be fitted to these values.'};
 const q=best.q,th=q.map((v,j)=>P.pos[j]?Math.exp(v):v),flat={error:grow?'The values do not begin to level off, so the final size cannot be estimated. Older ages or later times are needed.':'The rate does not begin to level off, so Vmax and Km cannot be estimated. Higher concentrations of substrate are needed.',why:'flat'};
 if(grow?th[0]>50*my:(th[1]>100*mx||th[0]>200*my))return flat;if(o.model==='subin'&&th[2]>1e3*mx)return {error:'The rate does not fall at high concentrations, so no inhibition by the substrate can be seen.',why:'none'};
 if(M.set==='inhibitor'){const mi=fcMax(D.map(d=>d.i));if(o.model==='mixed'?th[2]>1e3*mi||th[3]>1e3*mi:th[2]>1e3*mi)return {error:o.model==='mixed'?'Only one of the two kinds of inhibition can be seen, so a simpler model fits as well.':'No inhibition of this kind can be seen.',why:'none'}}
 const s2=best.S/df,J=cvJac(P,q,all);const C=J.some(c=>!c)?null:mmInvGen(all.map(i=>all.map(j=>{let t=0;for(let n=0;n<D.length;n++)t+=J[i][n]*J[j][n];return t})));if(!C||C.some((r,i)=>!(r[i]>0)||!Number.isFinite(r[i])||P.pos[i]&&best.S>0&&r[i]*s2>1e6))return {error:'These values do not determine the curve: very different curves fit equally well.',why:'loose'};
 const D1=q.map((_,j)=>P.pos[j]?th[j]:1),V=C.map((r,i)=>r.map((v,j)=>v*s2*D1[i]*D1[j])),n=D.length,ll=-n/2*(Math.log(2*Math.PI)+1-Math.log(n)+Math.log(best.S)),k=p+1,aic=-2*ll+2*k;
 const F={model:o.model,err:o.err||'add',par:th,se:V.map((r,i)=>Math.sqrt(r[i])),V,s:Math.sqrt(s2),rss:best.S,df,n,ll,aic,aicc:aic+2*k*(k+1)/(n-k-1),mu:D.map(d=>cvF(o.model,th,d.x,d.i)),q};
 if(o.ci)F.ci=cvProfile(P,q,best.S,s2,C,tCrit(df));return F}
/* 95% interval of each parameter: where the sum of squares, with the others fitted again, has risen by t² s² */
function cvProfile(P,q,S0,s2,C,tc){const goal=S0+tc*tc*s2;return q.map((_,j)=>{const free=q.map((_,i)=>i).filter(i=>i!==j),se=Math.sqrt(C[j][j]*s2);const side=sg=>{let prev=q.slice(),x0=q[j],f0=S0-goal,step=sg*tc*se*.6;
   const at=(v,from)=>{const u=from.slice();u[j]=v;const r=cvMin(P,u,free,120);return r||{q:u,S:Infinity}};let x1=null,f1=null,r1=null;
   for(let t=0;t<40;t++){const v=x0+step,r=at(v,prev),f=r.S-goal;if(f>=0||!Number.isFinite(f)){x1=v;f1=f;r1=r;break}x0=v;f0=f;prev=r.q;step*=1.5;if(Math.abs(v-q[j])>(P.pos[j]?Math.log(1e4):100*P.scale[j]))return sg*Infinity}
   if(x1===null)return sg*Infinity;for(let t=0;t<80&&Math.abs(x1-x0)>1e-9*P.scale[j];t++){let m=Number.isFinite(f1)&&t%3?x0-f0*(x1-x0)/(f1-f0):(x0+x1)/2;if(!(Math.min(x0,x1)<m&&m<Math.max(x0,x1)))m=(x0+x1)/2;const r=at(m,prev),f=r.S-goal;if(Math.abs(f)<1e-10*goal){x0=x1=m;break}if(f<0){x0=m;f0=f;prev=r.q}else{x1=m;f1=f}}return (x0+x1)/2};
  const lo=side(-1),hi=side(1);return P.pos[j]?[lo===-Infinity?0:Math.exp(lo),Math.exp(hi)]:[lo,hi]})}
/* how many ends of the intervals are missing: no limit, or 0 for a quantity that must be above 0 */
function cvOpen(F){return F.ci.reduce((n,c,j)=>n+(!Number.isFinite(c[0])||(CV_M[F.model].pos[j]&&c[0]===0)?1:0)+(Number.isFinite(c[1])?0:1),0)}
/* Groups: one curve for all against one for each, and each parameter shared in turn (extra sum of squares, F). F = the fits of the groups. */
function cvGroups(D,o,F){const M=CV_M[o.model],G=F.length,p=M.par.length,rss=F.reduce((a,f)=>a+f.rss,0),df2=F.reduce((a,f)=>a+f.df,0),test=common=>{const P=cvProblem(D,o.model,o.err,G,common),q=Array(P.nq).fill(0),w=Array(P.nq).fill(0);F.forEach((f,g)=>P.map[g].forEach((j,i)=>{q[j]+=f.q[i];w[j]++}));const s=q.map((v,j)=>v/w[j]),free=s.map((_,j)=>j);let r=null;for(const t of [s,...F.map(f=>s.map((v,j)=>{const i=P.map[0].indexOf(j);return i>=0&&common.includes(i)?f.q[i]:v}))]){const z=cvMin(P,t,free,400);if(z&&(!r||z.S<r.S))r=z}const df1=common.length*(G-1),Fv=Math.max(0,r.S-rss)/df1/(rss/df2);return {F:Fv,df1,df2,p:fSurv(Fv,df1,df2),rss:r.S}};
 return {all:test(M.par.map((_,j)=>j)),par:M.par.map((n,j)=>({name:n,...test([j])}))}}
/* 95% band of the curve at the points xs (delta method) */
function cvBand(F,xs,i){const z=tCrit(F.df);return xs.map(x=>{const f=cvF(F.model,F.par,x,i||0),g=F.par.map((v,j)=>{const h=1e-4*(Math.abs(v)||1),u=F.par.slice();u[j]=v+h;const a=cvF(F.model,u,x,i||0);u[j]=v-h;return (a-cvF(F.model,u,x,i||0))/(2*h)}),v=g.reduce((s,a,r)=>s+a*F.V[r].reduce((t,b,c)=>t+b*g[c],0),0),e=z*Math.sqrt(Math.max(0,v));return F.err==='mult'&&f>0?[x,f*Math.exp(-e/f),f*Math.exp(e/f)]:[x,f-e,f+e]})}
/* do the values scatter more where they are higher? Correlation of the size of the residuals with the fitted values */
function cvSpread(D,F){const a=F.map((f,g)=>D.filter(d=>d.g===g).map((d,n)=>[f.mu[n],Math.abs(f.err==='mult'?Math.log(d.y/f.mu[n]):d.y-f.mu[n])])).flat(),n=a.length;if(n<8)return {r:0,p:1};const m=k=>a.reduce((s,v)=>s+v[k],0)/n,x=m(0),y=m(1),sxy=a.reduce((s,v)=>s+(v[0]-x)*(v[1]-y),0),r=sxy/Math.sqrt(a.reduce((s,v)=>s+(v[0]-x)**2,0)*a.reduce((s,v)=>s+(v[1]-y)**2,0))||0;return {r,p:fSurv(r*r*(n-2)/(1-r*r),1,n-2)}}
/* invented: acid phosphatase of bean seedlings with phosphate, and the ages and lengths of rohu from a reservoir */
const CV_EX={enzyme:'Substrate (mM), Phosphate (mM), Rate (µmol/min)\n0.25, 0, 9.8\n0.25, 0, 10.4\n0.5, 0, 16.2\n0.5, 0, 16.2\n1, 0, 23.5\n1, 0, 24.0\n2, 0, 32.6\n2, 0, 32.1\n4, 0, 38.4\n4, 0, 37.8\n8, 0, 41.7\n8, 0, 41.5\n0.25, 2, 4.0\n0.25, 2, 6.0\n0.5, 2, 10.0\n0.5, 2, 10.0\n1, 2, 14.5\n1, 2, 14.5\n2, 2, 22.9\n2, 2, 23.2\n4, 2, 31.4\n4, 2, 31.1\n8, 2, 37.6\n8, 2, 36.7\n0.25, 5, 3.4\n0.25, 5, 3.5\n0.5, 5, 5.4\n0.5, 5, 7.3\n1, 5, 10.9\n1, 5, 11.4\n2, 5, 16.5\n2, 5, 16.4\n4, 5, 24.6\n4, 5, 24.8\n8, 5, 32.8\n8, 5, 32.5',growth:'Age (years), Length (cm), Sex\n1, 22.7, Female\n1, 26.4, Female\n1, 25.3, Female\n2, 41.7, Female\n2, 44.8, Female\n2, 42.9, Female\n3, 55.0, Female\n3, 59.5, Female\n3, 54.5, Female\n4, 62.6, Female\n4, 62.3, Female\n4, 64.2, Female\n5, 74.3, Female\n5, 74.7, Female\n5, 75.4, Female\n6, 82.6, Female\n6, 82.4, Female\n6, 80.0, Female\n7, 85.9, Female\n7, 84.4, Female\n7, 81.8, Female\n8, 88.2, Female\n8, 86.5, Female\n8, 85.9, Female\n9, 93.3, Female\n9, 90.6, Female\n9, 87.8, Female\n1, 25.8, Male\n1, 31.2, Male\n1, 25.5, Male\n2, 43.4, Male\n2, 43.2, Male\n2, 42.9, Male\n3, 54.4, Male\n3, 52.1, Male\n3, 52.1, Male\n4, 60.9, Male\n4, 60.5, Male\n4, 63.1, Male\n5, 70.6, Male\n5, 65.2, Male\n5, 68.4, Male\n6, 69.2, Male\n6, 69.8, Male\n6, 70.8, Male\n7, 74.6, Male\n7, 73.4, Male\n7, 68.6, Male\n8, 79.6, Male\n8, 75.9, Male\n8, 75.1, Male\n9, 79.6, Male\n9, 76.8, Male\n9, 74.9, Male'};
/*fc-engine:end*/
