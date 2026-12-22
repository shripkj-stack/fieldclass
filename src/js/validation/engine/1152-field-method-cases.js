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
/*fc-engine:end*/
