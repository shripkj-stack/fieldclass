/*fc-engine:begin*/
/* Computation from 004-biology-toolkit-v1-3-ecological-indices.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== Biology Toolkit v1.3 — ecological indices ===================== */
const BIO_TABS=[['diversity','Diversity indices','🌿'],['compare','Compare communities','⚖'],['inext','Rarefaction & extrapolation','🌱'],['multisite','Many sites: cluster & ordination','🧭'],['incidence','Richness & accumulation','📋'],['markrecap','Mark–recapture & removal','🏷'],['occupancy','Occupancy & detection','👀'],['distance','Distance sampling','🔭'],['counts','Repeated counts','🐢'],['functional','Functional diversity','🧬'],['matrixpop','Matrix population model','🐣'],['feeding','Functional response','🍽'],['network','Interaction networks','🕸'],['waterquality','Water quality (invertebrates)','💧'],['behaviour','Behaviour','🐒'],['population','Population dynamics','📈'],['home','Home range','🗺'],['selection','Resource selection & niche','🎯'],['dispersion','Dispersion pattern','🔲'],['points','Point pattern','📍'],['moran','Spatial autocorrelation','🧩'],['ivi','Vegetation: IVI & PCQ','🌳'],['doseresp','Dose–response (LC50)','☠'],['survival','Survival & development','⏳'],['cox','Cox regression','⏱'],['circular','Activity times & directions','🕐'],['mantel','Distance decay (Mantel)','📏'],['enzyme','Enzyme kinetics','⚗'],['growth','Growth curves','📉'],['lab','Lab & genetics','🧪'],['units','Units & coordinates','📐']];
/* ---------- number helpers ---------- */
function bf(x,d=4){if(!Number.isFinite(x))return '—';if(Number.isInteger(x)&&Math.abs(x)<1e15)return String(x);return Math.abs(x)>=1e4?x.toFixed(1):x.toFixed(d)}
function bioSum(a){return a.reduce((s,x)=>s+x,0)}
function lnFact(n){return logGamma(n+1)}
function lnChoose(a,b){if(b<0||b>a)return -Infinity;return logGamma(a+1)-logGamma(b+1)-logGamma(a-b+1)}
function chiInv(p,df){if(p<=0)return 0;let lo=0,hi=Math.max(10,df+200*Math.sqrt(2*df)+200);for(let i=0;i<200;i++){let mid=(lo+hi)/2;if(chiCDF(mid,df)<p)lo=mid;else hi=mid}return (lo+hi)/2}
/* ---------- parsing ---------- */
function parseAbundance(text){
 const out=[],notes=[],raw=String(text||'').replace(/\r/g,'');
 const lines=pbLines(raw.split('\n').map(l=>l.trim()).filter(l=>l&&!l.startsWith('#')));
 if(!lines.length)return {items:[],notes,named:false};
 const hasLetters=/[A-Za-zÀ-ɏ]/.test(raw);
 if(!hasLetters){parseNumList(raw).forEach((v,i)=>out.push({name:`Species ${i+1}`,count:v}));return finishAbundance(out,notes,false)}
 lines.forEach((line,i)=>{let m=line.match(/^(.*?)[\s,;:\t]+(-?\d+(?:\.\d+)?)\s*$/);if(m&&m[1].trim()){out.push({name:m[1].trim().replace(/[,;:\t]+$/,'').trim(),count:Number(m[2])})}else{let n=line.match(/^-?\d+(?:\.\d+)?$/);if(n)out.push({name:`Species ${i+1}`,count:Number(line)});else notes.push(`Line ${i+1} skipped (no count found): “${line.slice(0,40)}”`)}});
 return finishAbundance(out,notes,true);
}
function finishAbundance(items,notes,named){
 let neg=items.filter(x=>x.count<0);if(neg.length)notes.push(`${fcPl(neg.length,'count','negative ')} ignored.`);
 let map=new Map(),dups=0;items.filter(x=>x.count>=0).forEach(x=>{let k=x.name.toLowerCase();if(map.has(k)){map.get(k).count+=x.count;dups++}else map.set(k,{name:x.name,count:x.count})});
 if(dups)notes.push(`${fcPl(dups,'name','repeated species ')} merged (counts summed).`);
 let all=[...map.values()],zero=all.filter(x=>x.count===0).length;if(zero)notes.push(`${zero} species with zero count excluded from richness.`);
 return {items:all.filter(x=>x.count>0),allItems:all,notes,named};
}
/* ---------- core indices ---------- */
function bioDiversity(ns){
 const S=ns.length,N=bioSum(ns),ints=ns.every(n=>Number.isInteger(n)),p=ns.map(n=>n/N);
 const H=-bioSum(p.map(x=>x*Math.log(x))),sumP2=bioSum(p.map(x=>x*x)),max=fcMax(ns);
 const lambdaU=ints&&N>1?bioSum(ns.map(n=>n*(n-1)))/(N*(N-1)):NaN;
 const varH=(bioSum(p.map(x=>x*Math.log(x)**2))-H*H)/N+(S-1)/(2*N*N);
 const F=k=>ns.filter(n=>n===k).length,F1=ints?F(1):NaN,F2=ints?F(2):NaN;
 let chao1=NaN,ace=NaN,fisher=NaN,brillouin=NaN;
 if(ints){
  chao1=S+F1*(F1-1)/(2*(F2+1));
  const rare=ns.filter(n=>n<=10),Srare=rare.length,Sab=S-Srare,Nrare=bioSum(rare);
  if(!Srare)ace=S;else{const C=1-F1/Nrare;if(C>0){let sumF=0;for(let i=1;i<=10;i++)sumF+=i*(i-1)*F(i);const g2=Nrare>1?Math.max(Srare/C*sumF/(Nrare*(Nrare-1))-1,0):0;ace=Sab+Srare/C+F1/C*g2}}
  if(S<N){const f=a=>a*Math.log(1+N/a)-S;let lo=1e-8,hi=1e9;for(let i=0;i<300;i++){let mid=Math.sqrt(lo*hi);if(f(mid)<0)lo=mid;else hi=mid}fisher=Math.sqrt(lo*hi)}else fisher=Infinity;
  brillouin=(lnFact(N)-bioSum(ns.map(lnFact)))/N;
 }
 return {S,N,ints,p,H,Hmax:Math.log(S),J:S>1?H/Math.log(S):NaN,sumP2,lambdaU,gini:ints&&N>1?1-lambdaU:1-sumP2,invSimp:ints&&N>1?1/lambdaU:1/sumP2,hill1:Math.exp(H),hill2:1/sumP2,simpE:(1/sumP2)/S,buzas:Math.exp(H)/S,margalef:N>1?(S-1)/Math.log(N):NaN,menhinick:S/Math.sqrt(N),bp:max/N,varH,F1,F2,chao1,ace,fisher,brillouin};
}
function bioRarefy(ns,n){const N=bioSum(ns);if(n>N||n<1)return NaN;const lc=lnChoose(N,n);return bioSum(ns.map(Ni=>N-Ni<n?1:1-Math.exp(lnChoose(N-Ni,n)-lc)))}
function bioSimilarity(xs,ys){const X=bioSum(xs),Y=bioSum(ys);if(!(X>0&&Y>0))return {error:'One sample has no individuals, so similarity is undefined.'};const a=xs.filter((x,i)=>x>0&&ys[i]>0).length,b=xs.filter((x,i)=>x>0&&!(ys[i]>0)).length,c=xs.filter((x,i)=>!(x>0)&&ys[i]>0).length,dx=bioSum(xs.map(x=>x*x))/(X*X),dy=bioSum(ys.map(y=>y*y))/(Y*Y);return {a,b,c,jac:a/(a+b+c),sor:2*a/(2*a+b+c),bc:bioSum(xs.map((x,i)=>Math.abs(x-ys[i])))/(X+Y),mh:2*bioSum(xs.map((x,i)=>x*ys[i]))/((dx+dy)*X*Y)}}
function bioChapman(M,C,R){const known=M+C-R,ch=(M+1)*(C+1)/(R+1)-1,se=Math.sqrt((M+1)*(C+1)*(M-R)*(C-R)/((R+1)**2*(R+2))),rLo=R===0?0:chiInv(0.025,2*R)/2,rHi=chiInv(0.975,2*R+2)/2;return {known,lp:R>0?M*C/R:Infinity,ch,se,nLo:Math.max(known,ch-META_Z[95]*se),nHi:ch+META_Z[95]*se,pLo:Math.max(known,(M+1)*(C+1)/(rHi+1)-1),pHi:(M+1)*(C+1)/(rLo+1)-1}}
function bioDispersion(x){if(!(bioSum(x)>0))return {error:'All counts are zero; the pattern is undefined.'};const n=x.length,T=bioSum(x),mean=T/n,s2=statVar(x),vmr=s2/mean,chi=vmr*(n-1),df=n-1,pUp=chiSurvival(chi,df),pLow=chiCDF(chi,df),Id=T>1?n*bioSum(x.map(v=>v*(v-1)))/(T*(T-1)):NaN,mstar=mean+(vmr-1);let Ip=NaN;if(T>1){const Mu=(chiInv(0.025,df)-n+T)/(T-1),Mc=(chiInv(0.975,df)-n+T)/(T-1);if(Id>=Mc&&Mc>1)Ip=0.5+0.5*(Id-Mc)/(n-Mc);else if(Mc>Id&&Id>=1)Ip=0.5*(Id-1)/(Mc-1);else if(1>Id&&Id>Mu)Ip=-0.5*(Id-1)/(Mu-1);else if(1>Mu&&Mu>=Id)Ip=-0.5+0.5*(Id-Mu)/Mu;Ip=Math.max(-1,Math.min(1,Ip))}return {n,T,mean,s2,vmr,chi,df,pUp,pLow,p2:Math.min(1,2*Math.min(pUp,pLow)),Id,green:T>1?(vmr-1)/(T-1):NaN,mstar,patch:mstar/mean,Ip}}
function bioHutchesonDiv(ra,rb){if(!(ra.varH+rb.varH>0))return {error:'Both samples hold a single species (H′ = 0 with no variance), so the Hutcheson test cannot be done.'};const t=(ra.H-rb.H)/Math.sqrt(ra.varH+rb.varH),df=(ra.varH+rb.varH)**2/(ra.varH**2/ra.N+rb.varH**2/rb.N);return {t,df,p:tP(t,df)}}
function bioHutcheson(a,b){return bioHutchesonDiv(bioDiversity(a.filter(x=>x>0)),bioDiversity(b.filter(x=>x>0)))}
function bioIVI(sp,Q){const hasBA=sp.some(s=>s.ba!==undefined),N=bioSum(sp.map(s=>s.n)),Fs=sp.map(s=>s.q/Q*100),Fsum=bioSum(Fs),BA=hasBA?bioSum(sp.map(s=>s.ba)):0;sp.forEach((s,i)=>{s.D=s.n/Q;s.F=Fs[i];s.A=s.q?s.n/s.q:0;s.AF=s.F?s.A/s.F:NaN;s.RD=s.n/N*100;s.RF=s.F/Fsum*100;s.RDo=hasBA?s.ba/BA*100:NaN;s.IVI=s.RD+s.RF+(hasBA?s.RDo:0);s.pat=!Number.isFinite(s.AF)?'—':s.AF<0.025?'Regular':s.AF<=0.05?'Random':'Contagious'});return {sp,hasBA,N}}
function bioNotes(notes){return notes&&notes.length?`<div class="notice" style="background:var(--warn-soft);border-color:var(--warn-line);color:var(--warn-text)">${notes.map(esc).join('<br>')}</div>`:''}
function bioTable(head,rows,minw=0){return `<div class="tablewrap"><table style="min-width:${minw}px"><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
function bioExportBtn(key,label='Export results CSV'){return `<button class="secondary small" data-onclick="bioExport('${key}')">${label}</button>`}
const bioDemo='Ardeola grayii, 42, 11\nEgretta garzetta, 17, 9\nHalcyon smyrnensis, 9, 6\nMicrocarbo niger, 5, 4\nAlcedo atthis, 2, 2\nVanellus indicus, 1, 1';
function bioSvgAxes(W,H,m,xl,yl,xt,yt){return `<line x1="${m.l}" y1="${H-m.b}" x2="${W-m.r}" y2="${H-m.b}" stroke="#94a3b8"/><line x1="${m.l}" y1="${m.t}" x2="${m.l}" y2="${H-m.b}" stroke="#94a3b8"/>${xt.map(([x,l])=>`<text x="${x}" y="${H-m.b+15}" font-size="12" text-anchor="middle" fill="#475569">${l}</text>`).join('')}${yt.map(([y,l])=>`<text x="${m.l-6}" y="${y+3}" font-size="12" text-anchor="end" fill="#475569">${l}</text><line x1="${m.l}" y1="${y}" x2="${W-m.r}" y2="${y}" stroke="#eef2f7"/>`).join('')}<text x="${(W+m.l-m.r)/2}" y="${H-4}" font-size="12" text-anchor="middle" fill="#475569">${xl}</text><text x="13" y="${(H-m.b+m.t)/2}" font-size="12" text-anchor="middle" fill="#475569" transform="rotate(-90 13 ${(H-m.b+m.t)/2})">${yl}</text>`}
function bioRankPlot(p){const W=520,H=250,m={l:52,r:14,t:12,b:40},S=p.length,lmin=Math.floor(Math.log10(fcMin(p))),lmax=0,x=i=>m.l+(S===1?0.5:(i)/(S-1))*(W-m.l-m.r),y=v=>m.t+(lmax-Math.log10(v))/(lmax-lmin||1)*(H-m.t-m.b);const yt=[];for(let k=lmin;k<=lmax;k++)yt.push([y(10**k),k===0?'1':`10${String(k).replace('-','⁻').replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`]);const step=Math.max(1,Math.ceil(S/10)),xt=p.map((_,i)=>i).filter(i=>i%step===0||i===S-1).map(i=>[x(i),i+1]);return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" role="img" aria-label="Rank-abundance plot">${bioSvgAxes(W,H,m,'Species rank','Relative abundance (log)',xt,yt)}<polyline fill="none" stroke="#0072B2" stroke-width="2" points="${p.map((v,i)=>`${x(i)},${y(v)}`).join(' ')}"/>${p.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="3.5" fill="#0072B2"><title>Rank ${i+1}: p = ${bf(v)}</title></circle>`).join('')}</svg><p class="muted" style="font-size:11px;margin:4px 0 0">A steep curve indicates strong dominance; a shallow one indicates high evenness.</p>`}
function bioRareCurve(ns,mark){const N=bioSum(ns),S=ns.length,W=520,H=250,m={l:44,r:14,t:12,b:40},steps=Math.min(N,60),pts=[];for(let i=0;i<=steps;i++){let n=Math.max(1,Math.round(i/steps*N));pts.push([n,bioRarefy(ns,n)])}const x=n=>m.l+n/N*(W-m.l-m.r),y=v=>H-m.b-v/S*(H-m.t-m.b),yt=[0,.25,.5,.75,1].map(f=>[y(f*S),bf(f*S,1)]),xt=[0,.25,.5,.75,1].map(f=>[x(f*N),Math.round(f*N)]);let mk='';if(mark>0&&mark<=N){let e=bioRarefy(ns,mark);mk=`<line x1="${x(mark)}" y1="${y(0)}" x2="${x(mark)}" y2="${y(e)}" stroke="#D55E00" stroke-dasharray="4,3"/><circle cx="${x(mark)}" cy="${y(e)}" r="4.5" fill="#D55E00"><title>E(S) at n=${mark}: ${bf(e)}</title></circle>`}return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" role="img" aria-label="Rarefaction curve">${bioSvgAxes(W,H,m,'Individuals sampled (n)','Expected species E(S)',xt,yt)}<polyline fill="none" stroke="#009E73" stroke-width="2.2" points="${pts.map(([n,v])=>`${x(n)},${y(v)}`).join(' ')}"/>${mk}</svg><p class="muted" style="font-size:11px;margin:4px 0 0">A curve still rising steeply at the right means more sampling would likely add species.</p>`}
function esc(s){return String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')}
/* VERSION 0.2 — Scientific Data Manager enhancement layer */
const BRTD_VERSION=APP_VERSION;
const datasetTemplates={
 'Odonate Behavioural Observations':{columns:['Observation_ID','Date','Site_ID','Species','Sex','Behaviour','Duration_min','Observer','Notes'],types:['text','date','text','text','categorical','categorical','number','text','text'],choices:{Sex:['Male','Female','Unknown'],Behaviour:['Foraging','Tandem','Copulation','Oviposition','Roosting','Territorial','Flight','Other']}},
 'Roosting Behaviour Dataset':{columns:['Observation_ID','Date','Site_ID','Roost_ID','Species','Roost_Substrate','Plant_Species','Plant_Part','Roost_Height_cm','Body_Orientation_deg','Roost_Duration_min','Weather','Notes'],types:['text','date','text','text','text','categorical','text','categorical','number','number','number','categorical','text'],choices:{Roost_Substrate:['Plant','Grass','Twig','Leaf','Stem','Other'],Plant_Part:['Leaf','Stem','Twig','Inflorescence','Other'],Weather:['Sunny','Cloudy','Rain','Windy','Mixed']}},
 'Oviposition Observations':{columns:['Observation_ID','Date','Site_ID','Species','Plant_Species','Plant_Part','Substrate_Condition','Water_Depth_cm','Oviposition_Started','Egg_Deposition_Observed','Egg_Count','Notes'],types:['text','date','text','text','text','categorical','categorical','number','boolean','boolean','number','text'],choices:{Plant_Part:['Leaf','Stem','Root','Floating tissue','Submerged tissue','Other'],Substrate_Condition:['Living','Dead','Damaged','Decaying','Unknown']}},
 'Ecological Site Survey':{columns:['Survey_ID','Date','Site_ID','Habitat_Type','Latitude','Longitude','Water_Temperature_C','Air_Temperature_C','pH','Conductivity_uS_cm','Species','Abundance','Notes'],types:['text','date','text','categorical','number','number','number','number','number','number','text','number','text'],choices:{Habitat_Type:['Pond','Lake','Stream','River','Wetland','Marsh','Other']}},
 'Laboratory Measurements':{columns:['Sample_ID','Date','Treatment','Replicate','Variable','Value','Unit','Instrument','Notes'],types:['text','date','categorical','number','text','number','text','text','text'],choices:{Treatment:['Control','Treatment 1','Treatment 2','Treatment 3']}}
};
function ensureSchema(d){d.schema=d.schema||{};d.columns.forEach(c=>{if(!d.schema[c])d.schema[c]={type:'text',required:false,choices:[],min:null,max:null};});return d.schema}
function uniqueColumns(cols){let seen={};return cols.map((c,i)=>{let base=String(c??'').trim()||`Variable_${i+1}`,name=base,n=2;while(seen[name])name=`${base}_${n++}`;seen[name]=true;return name})}
/*fc-engine:end*/
