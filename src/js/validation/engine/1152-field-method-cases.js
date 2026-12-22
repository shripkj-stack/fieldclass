/*fc-engine:begin*/
/* v1.71 — the R reference cases of distance sampling (c71_ds_), time budgets (c71_bh_) and sequences of behaviour (c71_sq_): the same
   calls as the pages make. A refusal is returned as {error}. */
function valField(id,I){const run=(m,i)=>fcRun(m,i).raw;
 if(id.startsWith('c71_ds_')){const F=run('distance-sampling',{op:'dsFit',x:I.x,w:I.w,key:I.key,point:I.point});if(F.error)return {error:F.error};if(I.limit)return {ds_p:F.p,ds_ll:F.ll,ds_boundary:F.boundary?1:0};
  const D=run('distance-sampling',{op:'dsDensity',F,T:I.L.map((L,i)=>({L,n:I.n[i],s:I.s[i]}))}),G=run('distance-sampling',{op:'dsGof',F,k:I.k}),v=d=>[d.D,d.se,d.lo,d.hi,d.df];return {ds_par:F.par,ds_ll:F.ll,ds_p:F.p,ds_se:F.seP,ds_groups:v(D.groups),ds_animals:v(D.animals),ds_exp:G.exp,ds_chi:G.chi}}
 const R=I.obs?I.obs.map((o,i)=>({obs:o,sub:I.sub[i],g:I.g[i]||'',b:I.b[i],s:I.s[i],e:Number.isFinite(I.e[i])?I.e[i]:I.s[i],ev:!Number.isFinite(I.e[i]),i})):null;
 if(id.startsWith('c71_bh_')){const B=run('behaviour-time-budget',{op:'bhBudget',R});if(B.error)return {error:B.error};const S=B.states.slice().sort((a,b)=>a.b<b.b?-1:1),C=run('behaviour-time-budget',{op:'bhCompare',B}),f=k=>S.map(s=>s[k]),o={bh_pct:f('m'),bh_se:f('se'),bh_lo:f('lo'),bh_hi:f('hi'),bh_rate:S.map(s=>s.rate.m),bh_len:S.map(s=>s.len.m)};if(C&&!C.error)['p','holm'].forEach(k=>{o['bh_'+k]=S.map(s=>C.rows.find(r=>r.b===s.b)[k])});return o}
 const N=I.N||run('behaviour-sequences',{op:'bhSeqCounts',R}).N,q=run('behaviour-sequences',{op:'bhQuasi',N});if(q.error)return {error:q.error};
 /* cells column by column, as R stores a matrix, without the diagonal and the empty rows and columns */
 const L=[];for(let j=0;j<N.length;j++)for(let i=0;i<N.length;i++)if(i!==j&&q.r[i]>0&&q.c[j]>0)L.push([i,j]);const at=M=>L.map(([i,j])=>M[i][j]),o={sq_e:at(q.e),sq_chi:q.chi,sq_g2:q.g2,sq_df:q.df,sq_p:q.pval,sq_z:at(q.z),sq_holm:at(q.ph)};if(I.obs){o.sq_n=[];N.forEach((_,j)=>N.forEach(r=>o.sq_n.push(r[j])))}return o}
/* v1.72 — repeated counts (c72_nm_) and functional diversity (c72_fd_) */
function valCounts(id,I){const run=(m,i)=>fcRun(m,i).raw,nul=v=>v===null||v===undefined||v==='NA'?null:v;
 if(id.startsWith('c72_nm_')){const y=I.y.map(r=>[].concat(r).map(nul)),P={sites:y.map((_,i)=>'s'+i),y,K:y[0].length,siteCov:Array.isArray(I.lam)?{x:I.lam}:{},obs:Array.isArray(I.obs)?I.obs:null},F=run('n-mixture',{op:'nmFit',P,o:{lam:Array.isArray(I.lam)?'x':'',p:P.obs?'visit':'',mix:I.mix}});if(F.error)return {error:F.error};if(I.stable)return {nm_stable:run('n-mixture',{op:'nmStable',P,F}).ok?1:0};
  return {nm_est:F.est,nm_se:F.se,nm_ll:F.ll,nm_total:[F.total,F.seT,...F.totCI],nm_post:F.post.map(q=>q.mean)}}
 const T=I.traits.map(t=>({name:t.name,num:t.num,v:t.v.map(nul)})),X={species:T[0].v.map((_,i)=>'sp'+i),traits:T.filter(t=>new Set(t.v.filter(v=>v!==null)).size>1),A:I.A,sites:I.A.map((_,i)=>'s'+i)},R=run('functional-diversity',{op:'fdRun',X});if(R.error)return {error:R.error};const o={fd_quality:R.quality};['fric','feve','fdiv','fdis','rao'].forEach(k=>o['fd_'+k]=R.sites.map(s=>Number.isFinite(s[k])?s[k]:null));o.fd_cwm=[];X.traits.forEach((t,j)=>{if(t.num)R.sites.forEach(s=>o.fd_cwm.push(s.cwm[j]))});return o}
/*fc-engine:end*/
