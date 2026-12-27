
/* ---------- multilevel model: page section ---------- */
function mlCfg(){state.metaML=state.metaML||{};const c=state.metaML;if(!c.cluster)c.cluster='__study';if(!c.test)c.test='z';if(c.useMods===undefined)c.useMods=false;return c}

function mlSetupHTML(){const c=mlCfg(),cols=metaModColumns().filter(m=>metaModType(m)==='categorical'),sel=metaRegCfg().selected.filter(x=>metaModColumns().includes(x));
 const counts=(()=>{const m=new Map();(state.metaStudies||[]).forEach(r=>{const k=mlClusterOf(r,c.cluster);if(k)m.set(k,(m.get(k)||0)+1)});return m})(),multi=[...counts.values()].filter(n=>n>1).length;
 return `<p class="paneldesc">Use this when some studies contribute more than one effect size (several species, outcomes, doses or time points from one paper). Effects from the same study are allowed to be correlated: the model estimates a <b>between-study</b> variance and a <b>within-study</b> variance, as <code>metafor::rma.mv(yi, vi, random = ~ 1 | study/effect)</code>.</p>
 <div class="formgrid"><label class="field">Effects are nested in<select id="mlCluster" data-onchange="mlCfg().cluster=this.value;save();mlRefresh()"><option value="__study"${c.cluster==='__study'?' selected':''}>Study name</option>${cols.map(m=>`<option value="${esc(m)}"${c.cluster===m?' selected':''}>Moderator column: ${esc(m)}</option>`).join('')}</select></label>
 <label class="field">Tests and confidence intervals<select id="mlTest" data-onchange="mlCfg().test=this.value;save()"><option value="z"${c.test==='z'?' selected':''}>z (normal; metafor default)</option><option value="t"${c.test==='t'?' selected':''}>t with k − p degrees of freedom</option></select></label>
 <label class="field" style="align-self:end"><span style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="mlUseMods" ${c.useMods?'checked':''} data-onchange="mlCfg().useMods=this.checked;save()"> Include the moderators selected for meta-regression${sel.length?` (${sel.map(esc).join(', ')})`:' (none selected)'}</span></label></div>
 <p class="muted" style="font-size:12px;margin:6px 0 10px">${counts.size} cluster${counts.size===1?'':'s'}; ${multi} with more than one effect size.${c.cluster!=='__study'?' Effects with an empty value in this column are left out.':''} Confidence level and the effect measure follow the model settings above.</p>
 <div class="toolbar"><button data-onclick="mlRun()">Run multilevel model</button></div>`}
function mlRefresh(){const e=document.getElementById('metaMLSetup');if(e)e.innerHTML=mlSetupHTML()}
var mlLast=null;
function mlRun(){const out=document.getElementById('metaMLOut');if(!out)return;const c=mlCfg(),S=metaCurrentSettings();if(!metaCheckMeasures())return;
 const all=state.metaStudies||[],withCl=all.filter(r=>mlClusterOf(r,c.cluster)!=='');
 const sel=c.useMods?metaRegCfg().selected.filter(x=>metaModColumns().includes(x)&&x!==c.cluster):[],mods=sel.map(col=>({col,type:metaModType(col)})),d=fcRun('meta-regression',{op:'metaDesign',studies:withCl,mods:mods,refs:metaRegCfg().refs}).raw;
 if(d.bad.length){out.innerHTML=`<div class="notice warn">Non-numeric values in a continuous moderator for: ${d.bad.map(r=>esc(r.study)).join(', ')}. Fix the values or set the column type to Categorical.</div>`;return}
 const use=d.use,cl=use.map(r=>mlClusterOf(r,c.cluster));
 const f=fcRun('meta-multilevel',{op:'mlFit',y:use.map(r=>r.yi),v:use.map(r=>r.vi),X:d.X,cl:cl,opt:{test:c.test,level:S.level}}).raw;
 if(f.error){out.innerHTML=`<div class="notice warn">${esc(f.error)}</div>`;mlLast=null;return}
 const exp=metaIsRatio(),sn=f.test==='t'?'t':'z',dropped=all.length-use.length;mlLast={f,d,mods,c,S,exp,use};
 const coefRows=d.names.map((n,i)=>[esc(n),fmt(f.b[i]),fmt(f.se[i]),fmt(f.stat[i]),fmtP(f.pval[i]),`${fmt(f.lo[i])} to ${fmt(f.hi[i])}`,...(exp?[`${fmtMeta(Math.exp(f.b[i]))} [${fmtMeta(Math.exp(f.lo[i]))}, ${fmtMeta(Math.exp(f.hi[i]))}]`]:[])]);
 const gN=c.cluster==='__study'?null:c.cluster,gU=gN?`groups of “${esc(gN)}”`:'studies',gS=gN?'group':'study';
 const mn=fcMin(f.sizes),mx=fcMax(f.sizes),tv=100-f.I2total;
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
 <p class="muted" style="font-size:12px">Validated against metafor::rma.mv, robust() and clubSandwich; see the Validation page.</p>`}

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
  orows.forEach((r,i)=>{const q=fcRun('meta-multilevel',{op:'mlPredict',f:f,x:r.x}).raw,lab=om?`${r.label}: `:'';checks.push([`${lab}mean (orchard plot)`,`pr$pred[${i+1}]`,q.est,t],[`${lab}prediction interval, lower`,`pr$pi.lb[${i+1}]`,q.pilo,1e-3],[`${lab}prediction interval, upper`,`pr$pi.ub[${i+1}]`,q.pihi,1e-3])})}
 return {title:'Multilevel (three-level) meta-analysis',slug:'meta_multilevel',packages:['metafor','clubSandwich'],files:D.files,body,checks,notes:['Variance components are estimated by REML with a tight convergence tolerance, so R reaches the same optimum as the app.']}}
