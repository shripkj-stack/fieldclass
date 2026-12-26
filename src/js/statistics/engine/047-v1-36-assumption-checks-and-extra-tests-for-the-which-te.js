/*fc-engine:begin*/
/* Computation from 047-v1-36-assumption-checks-and-extra-tests-for-the-which-te.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.36 Assumption checks and extra tests for the "Which test should I use?" guide ===================== */
/* Shapiro–Wilk W and p-value: Royston (1992, 1995) approximation, algorithm AS R94 (as in R's shapiro.test), n = 3…5000 */
function tgPoly(c,x){let r=c[0];if(c.length>1){let p=x*c[c.length-1];for(let j=c.length-2;j>=1;j--)p=(p+c[j])*x;r+=p}return r}
function tgSW(x0){const x=x0.filter(Number.isFinite).slice().sort((a,b)=>a-b),n=x.length;if(n<3)return {n,error:'Shapiro–Wilk needs at least 3 values.'};if(n>5000)return {n,error:'Shapiro–Wilk is defined for 3 to 5000 values.'};
 const range=x[n-1]-x[0];if(!(range>1e-19*Math.max(1,Math.abs(x[0]))))return {n,error:'All values are identical.'};const nn2=Math.floor(n/2),a=new Float64Array(nn2+1);
 if(n===3)a[1]=Math.SQRT1_2;else{const an25=n+0.25;let summ2=0;for(let i=1;i<=nn2;i++){a[i]=qnormAcc((i-0.375)/an25);summ2+=a[i]*a[i]}summ2*=2;const ss=Math.sqrt(summ2),rsn=1/Math.sqrt(n),a1=tgPoly([0,0.221157,-0.147981,-2.07119,4.434685,-2.706056],rsn)-a[1]/ss;let i1,fac;
  if(n>5){i1=3;const a2=-a[2]/ss+tgPoly([0,0.042981,-0.293762,-1.752461,5.682633,-3.582633],rsn);fac=Math.sqrt((summ2-2*a[1]*a[1]-2*a[2]*a[2])/(1-2*a1*a1-2*a2*a2));a[2]=a2}else{i1=2;fac=Math.sqrt((summ2-2*a[1]*a[1])/(1-2*a1*a1))}
  a[1]=a1;for(let i=i1;i<=nn2;i++)a[i]/=-fac}
 const A=new Float64Array(n);for(let i=0;i<n;i++){const j=n-1-i;A[i]=i<j?-a[i+1]:i>j?a[j+1]:0}let sa=0,sx=0;for(let i=0;i<n;i++){sa+=A[i];sx+=x[i]/range}sa/=n;sx/=n;let ssa=0,ssx=0,sax=0;
 for(let i=0;i<n;i++){const u=A[i]-sa,v=x[i]/range-sx;ssa+=u*u;ssx+=v*v;sax+=u*v}const q=Math.sqrt(ssa*ssx),w1=(q-sax)*(q+sax)/(ssa*ssx),W=1-w1;let p;
 if(n===3){p=Math.max(0,1.90985931710274*(Math.asin(Math.sqrt(W))-1.0471975511966))}
 else{let y=Math.log(w1),m,s;const xx=Math.log(n);if(n<=11){const g=tgPoly([-2.273,0.459],n);if(y>=g)return {n,W,p:1e-99};y=-Math.log(g-y);m=tgPoly([0.544,-0.39978,0.025054,-6.714e-4],n);s=Math.exp(tgPoly([1.3822,-0.77857,0.062767,-0.0020322],n))}
  else{m=tgPoly([-1.5861,-0.31082,-0.083751,0.0038915],xx);s=Math.exp(tgPoly([-0.4803,-0.082676,0.0030302],xx))}p=pnormAcc(y,m,s,false)}
 return {n,W,p:Math.min(1,p)}}
/* Levene-type test of equal variances: centre = median (Brown–Forsythe; R car::leveneTest default) or mean (Levene 1960) */
function tgLevene(groups,center='median'){const G=groups.filter(g=>g.length>0);if(G.length<2)return {error:'Needs at least two groups.'};if(G.every(g=>g.length<=2))return {error:'With two values in a group, both lie the same distance from its centre, so the test has no within-group spread to compare (R gives an infinite or meaningless F). Each group needs at least 3 values.'};const z=G.map(g=>{const s=g.slice().sort((a,b)=>a-b),c=center==='median'?statQuantile(s,.5):statMean(g);return g.map(v=>Math.abs(v-c))});
 const r=statAnova(z);if(r.error){const allZero=z.every(g=>g.every(v=>v===0));return allZero?{error:'All groups have zero spread.'}:{F:Infinity,df1:G.length-1,df2:z.flat().length-G.length,p:0}}return {F:r.F,df1:r.df1,df2:r.df2,p:r.p,center}}
/* sample skewness G1 (adjusted Fisher–Pearson; SPSS/Excel SKEW) and outliers by Tukey fences (R quantile type 7) */
function tgSkew(x){const n=x.length;if(n<3)return NaN;const m=statMean(x);let m2=0,m3=0;x.forEach(v=>{const d=v-m;m2+=d*d;m3+=d*d*d});m2/=n;m3/=n;if(!(m2>0))return 0;return m3/Math.pow(m2,1.5)*Math.sqrt(n*(n-1))/(n-2)}
function tgOutliers(x){const s=x.slice().sort((a,b)=>a-b);if(s.length<4)return {mild:0,extreme:0,vals:[]};const q1=statQuantile(s,.25),q3=statQuantile(s,.75),iq=q3-q1;const ext=s.filter(v=>v<q1-3*iq||v>q3+3*iq),mild=s.filter(v=>(v<q1-1.5*iq||v>q3+1.5*iq));return {mild:mild.length,extreme:ext.length,vals:mild,q1,q3}}
/* Fisher's exact test for a 2 × 2 table (as R fisher.test): two-sided and one-sided p, conditional MLE odds ratio and exact CI */
function tgFisher2(t,conf=0.95){const [[a,b],[c,d]]=t;if([a,b,c,d].some(v=>!(Number.isInteger(v)&&v>=0)))return {error:'Fisher’s exact test needs whole-number counts.'};
 const m=a+c,n=b+d,k=a+b,lo=Math.max(0,k-n),hi=Math.min(k,m);if(m===0||n===0||k===0||k===m+n)return {error:'A row or column total is zero.'};const sup=[],ld=[];for(let x=lo;x<=hi;x++){sup.push(x);ld.push(lnChoose(m,x)+lnChoose(n,k-x))}
 const mx=fcMax(ld),d0=ld.map(v=>Math.exp(v-mx)),tot=d0.reduce((s,v)=>s+v,0),dn=d0.map(v=>v/tot),io=a-lo;const pTwo=Math.min(1,dn.reduce((s,v)=>s+(v<=dn[io]*(1+1e-7)?v:0),0));
 const pnh=(psi,upper)=>{const l=sup.map((x,i)=>ld[i]+x*Math.log(psi)),M=fcMax(l),w=l.map(v=>Math.exp(v-M)),W=w.reduce((s,v)=>s+v,0);let s=0;sup.forEach((x,i)=>{if(upper?x>=a:x<=a)s+=w[i]});return s/W};
 const mnh=psi=>{if(psi===0)return lo;if(!Number.isFinite(psi))return hi;const l=sup.map((x,i)=>ld[i]+x*Math.log(psi)),M=fcMax(l),w=l.map(v=>Math.exp(v-M)),W=w.reduce((s,v)=>s+v,0);return sup.reduce((s,x,i)=>s+x*w[i],0)/W};
 const solve=(f,target)=>{let L=-60,H=60;for(let i=0;i<200;i++){const M=(L+H)/2;if(M===L||M===H)break;if(f(Math.exp(M))<target)L=M;else H=M}return Math.exp((L+H)/2)};
 const est=a===lo?0:a===hi?Infinity:solve(mnh,a),al=(1-conf)/2;
 const ciLo=a===lo?0:solve(psi=>pnh(psi,true),al),ciHi=a===hi?Infinity:(()=>{let L=-60,H=60;for(let i=0;i<200;i++){const M=(L+H)/2;if(M===L||M===H)break;if(pnh(Math.exp(M),false)>al)L=M;else H=M}return Math.exp((L+H)/2)})();
 return {p:pTwo,pLess:dn.slice(0,io+1).reduce((s,v)=>s+v,0),pGreater:dn.slice(io).reduce((s,v)=>s+v,0),or:est,lo:ciLo,hi:ciHi,orSample:b*c>0?a*d/(b*c):NaN,conf}}
/* chi-square goodness of fit against expected proportions (as R chisq.test(x, p = )) */
function tgGof(obs,pr){const k=obs.length;if(k<2||pr.length!==k)return {error:'Give at least two categories, with one expected value for each.'};if(obs.some(v=>!(v>=0))||pr.some(v=>!(v>0)))return {error:'Counts must be ≥ 0 and expected values > 0.'};
 const N=obs.reduce((s,v)=>s+v,0),P=pr.reduce((s,v)=>s+v,0);if(!(N>0))return {error:'All counts are zero.'};const E=pr.map(v=>N*v/P);let chi=0;obs.forEach((o,i)=>chi+=(o-E[i])**2/E[i]);const df=k-1;
 return {N,k,E,chi,df,p:chiSurvival(chi,df),minE:fcMin(E),lowE:E.filter(e=>e<5).length,resid:obs.map((o,i)=>(o-E[i])/Math.sqrt(E[i])),G:2*obs.reduce((s,o,i)=>s+(o>0?o*Math.log(o/E[i]):0),0)}}
/* exact binomial test (as R binom.test): two-sided p and Clopper–Pearson interval */
/* v1.67 — confidence interval for a proportion x/n. 'wilson': Wilson (1927) score interval, as R's
   prop.test(correct = FALSE)$conf.int; 'wilsoncc': with continuity correction, as prop.test(correct = TRUE), whose
   correction R limits to |x − n·p0| (so it depends on p0); 'cp': Clopper & Pearson (1934) exact, as binom.test(). */
function fcPropCI(x,n,method='wilson',conf=0.95,p0=0.5){if(!(Number.isInteger(x)&&Number.isInteger(n)&&n>0&&x>=0&&x<=n))return {error:'Successes must be a whole number between 0 and n.'};
 if(!(conf>0&&conf<1))return {error:'The confidence level must lie between 0 and 1.'};const al=(1-conf)/2;
 if(method==='cp'){const inv=(t,a,b)=>{let L=0,H=1;for(let i=0;i<200;i++){const M=(L+H)/2;if(ibeta(M,a,b)<t)L=M;else H=M}return (L+H)/2};return {method,lo:x===0?0:inv(al,x,n-x+1),hi:x===n?1:inv(1-al,x+1,n-x)}}
 if(method!=='wilson'&&method!=='wilsoncc')return {error:'Unknown interval: choose wilson, wilsoncc or cp.'};
 const z=qnormAcc(1-al),est=x/n,Y=method==='wilsoncc'?Math.min(0.5,Math.abs(x-n*p0)):0,z22n=z*z/(2*n);
 const pu=est+Y/n,pl=est-Y/n,hi=pu>=1?1:(pu+z22n+z*Math.sqrt(pu*(1-pu)/n+z22n/(2*n)))/(1+2*z22n),lo=pl<=0?0:(pl+z22n-z*Math.sqrt(pl*(1-pl)/n+z22n/(2*n)))/(1+2*z22n);
 return {method,lo:Math.max(0,lo),hi:Math.min(1,hi)}}
const FC_PROPCI_NAME={wilson:'Wilson score',wilsoncc:'Wilson score with continuity correction',cp:'Clopper–Pearson exact'};
function tgBinom(x,n,p0=0.5,conf=0.95,ci='wilson'){if(!(Number.isInteger(x)&&Number.isInteger(n)&&n>0&&x>=0&&x<=n))return {error:'Successes must be a whole number between 0 and n.'};const ld=k=>lnChoose(n,k)+k*Math.log(p0)+(n-k)*Math.log1p(-p0),dx=ld(x);let p=0;
 if(p0===0||p0===1)p=(p0===0?x===0:x===n)?1:0;else for(let k=0;k<=n;k++){const v=ld(k);if(v<=dx+Math.log1p(1e-7))p+=Math.exp(v)}const al=(1-conf)/2,inv=(t,a,b)=>{let L=0,H=1;for(let i=0;i<200;i++){const M=(L+H)/2;if(ibeta(M,a,b)<t)L=M;else H=M}return (L+H)/2};
 const cpLo=x===0?0:inv(al,x,n-x+1),cpHi=x===n?1:inv(1-al,x+1,n-x),I=ci==='cp'?{lo:cpLo,hi:cpHi}:fcPropCI(x,n,ci,conf,p0);if(I.error)return I;
 return {x,n,p0,est:x/n,p:Math.min(1,p),lo:I.lo,hi:I.hi,ci,cpLo,cpHi,conf}}
/* Friedman rank-sum test (as R friedman.test): rows = subjects/blocks, columns = conditions */
function tgFriedman(M){const n=M.length,k=n?M[0].length:0;if(n<2||k<2)return {error:'Needs at least 2 subjects and 2 conditions.'};/* v1.66: subjects with a missing value are left out, as friedman.test does */const full=M.filter(r=>r.length===k&&r.every(Number.isFinite)),dropped=n-full.length;if(dropped){const R=tgFriedman(full);return R.error?R:{...R,dropped}}
 const R=new Array(k).fill(0);let T=0;M.forEach(row=>{const {r,ties}=rankAvg(row);r.forEach((v,j)=>R[j]+=v);T+=ties.reduce((s,t)=>s+t*t*t-t,0)});const den=n*k*(k+1)-T/(k-1);if(!(den>1e-12))return {error:'Every subject gives the same value in every condition, so there is nothing to rank.'};const chi=12*R.reduce((s,v)=>s+(v-n*(k+1)/2)**2,0)/den,df=k-1;
 return {n,k,R,chi,df,p:chiSurvival(chi,df),W:chi/(n*(k-1))}}
/* simple linear regression y = a + b x (as R lm(y ~ x)) */
function tgLinReg(x,y,conf=0.95){const n=x.length;if(n<3||y.length!==n)return {error:'Needs at least 3 pairs of values.'};const mx=statMean(x),my=statMean(y);let sxx=0,sxy=0,syy=0;for(let i=0;i<n;i++){const dx=x[i]-mx,dy=y[i]-my;sxx+=dx*dx;sxy+=dx*dy;syy+=dy*dy}
 if(!(sxx>0))return {error:'X has no variation.'};const b=sxy/sxx,a=my-b*mx;let rss=0;const res=x.map((v,i)=>{const e=y[i]-a-b*v;rss+=e*e;return e});const df=n-2,s2=rss/df,seB=Math.sqrt(s2/sxx),seA=Math.sqrt(s2*(1/n+mx*mx/sxx)),tc=tCrit(df,conf),tB=b/seB,tA=a/seA;
 return {n,df,a,b,seA,seB,tA,tB,pA:tP(tA,df),pB:tP(tB,df),loA:a-tc*seA,hiA:a+tc*seA,loB:b-tc*seB,hiB:b+tc*seB,r2:syy>0?1-rss/syy:NaN,adjR2:syy>0?1-(rss/df)/(syy/(n-1)):NaN,sigma:Math.sqrt(s2),F:tB*tB,res,fit:x.map(v=>a+b*v),conf}}
function tgParseGof(text){const lines=pbLines(String(text||'').split(/\n/).map(l=>l.trim()).filter(l=>l&&!l.startsWith('#')));const out=[];for(const l of lines){const p=l.split(/[,;\t]|:\s*/).map(x=>x.trim()).filter(x=>x!=='');const nums=p.filter(x=>Number.isFinite(Number(x))).map(Number),lab=p.find(x=>!Number.isFinite(Number(x)));
  if(!nums.length)return {error:`No count found in “${l}”.`};out.push({label:lab||`Category ${out.length+1}`,obs:nums[0],exp:nums.length>1?nums[1]:1})}return {rows:out}}
function tgParseWide(text){const lines=String(text||'').replace(/\r/g,'').split('\n').map(l=>l.trim()).filter(l=>l&&!l.startsWith('#'));if(!lines.length)return {error:'Enter the data.'};const d=lines.some(l=>l.includes('\t'))?'\t':lines.some(l=>l.includes(','))?',':lines.some(l=>l.includes(';'))?';':/\s+/;
 let rows=lines.map(l=>l.split(d).map(x=>x.trim()));let head=null;if(rows[0].slice(1).some(x=>x!==''&&!Number.isFinite(Number(x))))head=rows.shift();const named=rows.every(r=>!Number.isFinite(Number(r[0]))||r[0]==='')||(head&&head.length===rows[0].length&&/^(subjects?|subj|ids?|individuals?|ind|females?|males?|animals?|plots?|sites?|blocks?|units?|pairs?|s|no\.?|#|nr\.?)$/i.test(head[0]||''));
 const isNA=x=>x===''||/^(na|n\/a|nan|\.|-)$/i.test(x);
 let ids=rows.map((r,i)=>named?r[0]:'S'+(i+1)),M=rows.map(r=>(named?r.slice(1):r).map(x=>isNA(x)?NaN:Number(x)));const raw=rows.map(r=>named?r.slice(1):r);const k=fcMax(M.map(r=>r.length));let cond=head?(head.length===k+1?head.slice(1):head.length===k?head:null):null;if(!cond)cond=Array.from({length:k},(_,i)=>'Condition '+(i+1));
 /* v1.66: a subject with a missing value (blank or NA) is left out, as R's friedman.test drops incomplete blocks; other
    text is still an error, so a typing slip is not mistaken for a missing value */
 const bad=M.findIndex((r,i)=>r.some((v,j)=>!Number.isFinite(v)&&!isNA(raw[i][j])));if(bad>=0)return {error:`Subject “${ids[bad]}” has a value that is not a number.`};
 const keep=M.map(r=>r.length===k&&r.every(Number.isFinite)),dropped=ids.filter((_,i)=>!keep[i]);ids=ids.filter((_,i)=>keep[i]);M=M.filter((_,i)=>keep[i]);
 if(M.length<2)return {error:'Fewer than 2 subjects have a value for every condition.'};return {ids,cond,M,dropped}}
/*fc-engine:end*/
