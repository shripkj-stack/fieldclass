/*fc-engine:begin*/
/* Computation from 075-sidebar-fixed-while-scrolling-section-sub-pages-collapse.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== sidebar: fixed while scrolling, section sub-pages, collapse to icons ===================== */
const SB_SUB={research:[['project','🧭','Project workflow'],['prisma','🔀','PRISMA flow diagram'],['review','🧾','Review reproducibility']],data:[['sheetdesign','🧪','Data sheet designer']],
 stats:[['testguide','🧭','Which test should I use?'],['models','📐','Linear models & GLMs'],['mixed','🧬','Mixed models'],['power','🔢','Power & sample size'],['groupchart','📊','Group charts'],['dataviz','📈','Data visualisation'],['history','🕘','Analysis history']]};
const SB_KEY='fieldclass_sidebar';
/* ---------- example data for tools that had none ---------- */
const EX_STATS={
 prx1:{t:'Seeds of a savanna tree that germinated: 34 of 50 after smoke treatment, 21 of 50 without (invented)',v:{prx1:'34',prn1:'50',prx2:'21',prn2:'50',prp0:'',sl_prop_w:'germination',sl_prop_a:'With smoke',sl_prop_b:'Without smoke'}},
 statvals:{t:'Shell length (mm) of 14 pond snails',v:{statvals:'28.4, 29.1, 27.8, 28.9, 30.2, 28.1, 29.6, 27.5, 28.8, 29.3, 28.0, 29.9, 28.6, 29.0',sl_desc_m:'shell length (mm)'}},
 tt1:{t:'Height (cm) of 20 tomato seedlings grown with compost or with cow dung',v:{tt1:'42, 38, 51, 47, 35, 44, 49, 40, 46, 39',tt2:'31, 36, 28, 33, 40, 29, 34, 30, 37, 32',sl_two_a:'Compost',sl_two_b:'Cow dung',sl_two_m:'seedling height (cm)'}},
 pr1:{t:'Earthworms per quadrat in the same 10 plots, before (1) and after (2) mulching',v:{pr1:'14, 9, 22, 17, 11, 25, 8, 19, 13, 16',pr2:'21, 12, 30, 19, 18, 33, 10, 27, 15, 24',sl_paired_a:'Before mulching',sl_paired_b:'After mulching',sl_paired_m:'number of earthworms per quadrat'}},
 corrx:{t:'Soil moisture (%, X) and tree seedlings per m² (Y) in 12 forest plots',v:{corrx:'26.1, 27.4, 28.0, 28.8, 29.5, 30.1, 30.6, 31.2, 31.9, 32.4, 33.0, 33.8',corry:'18, 21, 19, 25, 24, 28, 27, 31, 29, 34, 33, 36',sl_corr_x:'Soil moisture (%)',sl_corr_y:'Seedlings per m²'}},
 anovaGroups:{t:'Height (cm) of tomato seedlings with three kinds of manure',v:{anovaGroups:'Compost: 42, 38, 51, 47, 35, 44, 49, 40\nCow dung: 31, 36, 28, 33, 40, 29, 34, 30\nNo manure: 25, 22, 30, 27, 19, 24, 28, 21',sl_anova_m:'seedling height (cm)'}},
 chiTable:{t:'Nests of house crows (row 1) and common mynas (row 2); columns: in trees, on buildings, on poles',v:{chiTable:'34, 12, 9; 18, 25, 14',sl_chi_r:'House crow; Common myna',sl_chi_c:'Trees; Buildings; Poles'}},
 mcnPairs:{t:'Fishing cat photographed at 20 camera-trap sites in 2024 and in 2025',v:{mcnPairs:'Survey 2024, Survey 2025\nyes, yes\nyes, no\nno, no\nyes, yes\nno, yes\nyes, no\nyes, yes\nno, no\nyes, no\nyes, yes\nno, no\nyes, no\nyes, yes\nno, yes\nyes, no\nyes, yes\nno, no\nyes, no\nyes, yes\nno, no'}},
 gofText:{t:'Perches used by 100 kingfishers against the perches available (%)',v:{gofText:'Branches, 46, 30\nWires, 31, 40\nPosts, 23, 30'}},
 frTable:{t:'Visits per hour by 8 caged finches to three seed mixtures offered in turn',v:{frTable:'Bird, Millet, Sunflower, Rice\nF1, 12, 8, 5\nF2, 10, 9, 4\nF3, 14, 7, 6\nF4, 9, 9, 3\nF5, 11, 6, 5\nF6, 13, 10, 7\nF7, 8, 7, 2\nF8, 12, 5, 4',sl_friedman_m:'visits per hour'}}
};
/* 8 example studies: effect of water plants on the number of young fish (Hedges' g) */
const EX_META=[
 ['Study A (2012), pond',18.4,5.2,12,13.1,4.8,12,'Pond'],['Study B (2014), pond',22.0,6.1,15,15.8,5.9,14,'Pond'],
 ['Study C (2015), stream',8.6,3.4,10,9.9,3.1,10,'Stream'],['Study D (2017), pond',27.3,7.4,20,15.2,6.8,20,'Pond'],
 ['Study E (2018), stream',9.2,4.0,16,9.8,3.8,15,'Stream'],['Study F (2020), rice field',14.8,4.6,18,10.1,4.4,18,'Rice field'],
 ['Study G (2022), pond',21.1,6.3,9,12.6,5.7,10,'Pond'],['Study H (2023), rice field',12.4,5.0,24,11.0,4.7,22,'Rice field']];
let exTimer=null;
/* ---------- v1.41: example-data workbook (Excel) built from the same example data as the in-app buttons ---------- */
function exwbCellBase(v){v=String(v).trim();if(v==='')return '';if(/^-?\d+(\.\d+)?(e-?\d+)?$/i.test(v))return Number(v);return v}
/* text with one record per line, values separated by tab or comma; '#' comment lines and '…' lines are skipped */
function exwbRows(txt){return String(txt).split('\n').map(l=>l.replace(/\r$/,'')).filter(l=>l.trim()&&!/^\s*(#|…)/.test(l)).map(l=>(l.includes('\t')?l.split('\t'):l.split(',')).map(exwbCell))}
/* "Label: v1, v2, …" lines -> one column per group */
function exwbGroups(txt){const G=String(txt).split('\n').filter(l=>l.trim()).map(l=>{const m=l.match(/^([^:]*):(.*)$/);return {lab:m[1].trim(),v:m[2].split(/[,\s]+/).filter(Boolean).map(Number)}});const n=fcMax(G.map(g=>g.v.length));return [G.map(g=>g.lab),...Array.from({length:n},(_,i)=>G.map(g=>g.v[i]??''))]}
function exwbList(txt){return String(txt).split(/[,\s]+/).filter(Boolean).map(Number)}
function exwbCols(heads,...cols){const n=fcMax(cols.map(c=>c.length));return [heads,...Array.from({length:n},(_,i)=>cols.map(c=>c[i]??''))]}
function exwbParams(list){return [['Input','Example value'],...list.map(([a,b])=>[a,b])]}
const EXWB_STATS='Statistics Lab',EXWB_BIO='Biology Toolkit';
/* Paste from Excel: boxes that expect "Group: values" lines or "a, b; c, d" tables also accept a table copied from a spreadsheet */
function exwbTable(t){return String(t).replace(/\r/g,'').split('\n').filter(l=>l.trim()).map(l=>l.split('\t').map(x=>x.trim()))}
const exwbIsNum=x=>x!==''&&Number.isFinite(Number(String(x).replace(',','.')));
/* v1.76: groups in columns (names in the first row), or a group column and a value column, or one group in each row */
function exwbToGroups(t){const R=pbNums(pbTsv(t)).rows.filter(r=>r.some(x=>x!==''));if(R.length<2||R[0].length<2)return null;const head=pbHasHead(R)?R[0]:null,B=head?R.slice(1):R,w=B[0].length,first=B.map(r=>r[0]),text=first.every(x=>x!==''&&!pbIsNum(x)),nm=x=>String(x).replace(/\s*:\s*/g,' '),out=G=>G.filter(g=>g[1].length).length>=2?G.filter(g=>g[1].length).map(([k,v])=>nm(k)+': '+v.join(', ')).join('\n'):null;
 const long=()=>{const m=new Map();B.forEach(r=>{if(r[0]===''||!pbIsNum(r[1]))return;if(!m.has(r[0]))m.set(r[0],[]);m.get(r[0]).push(r[1])});return out([...m])};
 if(w===2&&text)return long();
 if(w===2&&head&&/^(group|treat|site|habitat|code|categ|level|class|type|plot|block)/i.test(head[0])&&new Set(first).size<=B.length/2)return long();
 if(text&&!head)return out(B.map(r=>[r[0],r.slice(1).filter(pbIsNum)]));
 return out(Array.from({length:w},(_,j)=>j).slice(text?1:0).map(j=>[head&&head[j]||'Group '+(j+1-(text?1:0)),B.map(r=>r[j]).filter(pbIsNum)]))}
function exwbToMatrix(t){const R=pbNums(pbTsv(t)).rows,C=pbCounts(R.map(r=>r.join('\t')).join('\n')).M;return C.length<2||C.some(r=>!r.length||r.length!==C[0].length||r.some(v=>!Number.isFinite(v)))?null:C.map(r=>r.join(', ')).join('; ')}
/* Main results for each example (FieldClass v1.41); every value was reproduced in R — with the app's own "⤓ R script" export, or with the R code named */
const EXWB_EXPECTED=[
 ['Descriptive','Descriptive statistics','Mean; SD; 95% CI for the mean','28.80; 0.7952; 28.34 – 29.26','R script ✓ (mean, sd, t.test)'],
 ['t-test & Mann-Whitney','Welch t-test','t; df; p','4.975; 16.52; 0.0001','R script ✓ (t.test)'],
 ['t-test & Mann-Whitney','Mann–Whitney U','W; p','94.5; 0.0009','R script ✓ (wilcox.test)'],
 ['Paired tests','Paired t-test','Mean difference; t; df; p','-5.50; -6.128; 9; 0.0002','R script ✓ (t.test, paired)'],
 ['Paired tests','Wilcoxon signed-rank','V; p','0; 0.0054','R script ✓ (wilcox.test, paired)'],
 ['Correlation & regression','Pearson correlation','r; 95% CI; p','0.9664; 0.8813 – 0.9908; < 0.0001','R script ✓ (cor.test)'],
 ['Correlation & regression','Linear regression','Slope; intercept; R²','2.4026; -45.5565; 0.9339','R script ✓ (lm)'],
 ['ANOVA & Kruskal-Wallis','One-way ANOVA','F(2, 21); p; η²','34.92; < 0.0001; 0.769','R script ✓ (aov, TukeyHSD)'],
 ['ANOVA & Kruskal-Wallis','Kruskal–Wallis','H; df; p','18.478; 2; < 0.0001','R script ✓ (kruskal.test)'],
 ['Chi-square','Chi-square test of independence','χ²; df; p; Cramér’s V','10.545; 2; 0.0051; 0.307','R script ✓ (chisq.test)'],
 ['McNemar','McNemar (exact)','b; c; p','6; 2; 0.2891','R script ✓ (binom.test, mcnemar.test)'],
 ['Goodness of fit','Chi-square goodness of fit','χ²; df; p','12.192; 2; 0.0023','R script ✓ (chisq.test with p)'],
 ['Friedman','Friedman test','χ²; df; p; Kendall’s W','15.548; 2; 0.0004; 0.972','R script ✓ (friedman.test)'],
 ['Group chart','ANOVA + Tukey letters','F; letters (Ciprofloxacin, Tetracycline, Ampicillin, Penicillin)','69.48; a, b, c, c','R script ✓ (aov, TukeyHSD)'],
 ['Linear models & GLMs','Negative binomial GLM, offset log(Effort_h), Habitat × Season','LR χ² Habitat; Season; interaction; θ','10.42; 5.68; 0.55; 2.149','R script ✓ (MASS::glm.nb, car::Anova)'],
 ['Mixed models','Poisson GLMM, offset log(Minutes), random Pond / Female','Temp_C slope; SD Pond; SD Female; conditional R²','0.1069; 0.4345; 0.2628; 0.654','R script ✓ (glmmTMB)'],
 ['Power & sample size','Two groups, difference 2.5, SD 3','n per group (power 0.80)','24','R script ✓ (power.t.test)'],
 ['Power & sample size','Paired / one group, difference 2.5, SD 3','n','14','R script ✓ (power.t.test)'],
 ['Power & sample size','ANOVA, means 20, 22, 25, SD 4','n per group','14','R script ✓ (power.anova.test)'],
 ['Power & sample size','Two proportions 0.30 vs 0.50','n per group','93','R script ✓ (power.prop.test)'],
 ['Power & sample size','Correlation r = 0.3','n','85','R script ✓ (pwr.r.test)'],
 ['Meta-analysis (raw)','Random effects, REML','Pooled g; 95% CI; τ²; I²','0.717; 0.218 – 1.217; 0.364; 71.1%','R script ✓ (metafor::rma)'],
 ['Meta-analysis (raw)','Fixed effect','Pooled g; 95% CI; Q (df 7); p','0.688; 0.423 – 0.952; 23.88; 0.0012','R ✓ (metafor::rma, method = "FE")'],
 ['Diversity indices','Diversity indices','Shannon H′; Simpson 1 − D; Pielou J′; ACE','1.2471; 0.6337; 0.6960; 6.75','R script ✓ (vegan)'],
 ['Compare communities','Hutcheson t-test; similarity','t; df; p; Bray–Curtis','-0.958; 131.1; 0.340; 0.328','R script ✓ (vegan + base R)'],
 ['Rarefaction (abundance)','Hill numbers (iNEXT)','Estimated richness: Girdled; Logged','43.9; 61.4','R script ✓ (iNEXT transcription; also iNEXT 3.0.2)'],
 ['Cluster & ordination','Bray–Curtis, Wisconsin; groups: Habitat','PERMANOVA F; R²; ANOSIM R; NMDS stress','5.614; 0.483; 0.604; 0.095','R script ✓ (vegan)'],
 ['Richness & accumulation','Incidence-based richness','Chao2; Jackknife 1; Jackknife 2; Bootstrap','6.83; 7.67; 9; 6.69','R script ✓ (vegan::specpool)'],
 ['Mark-recapture (single)','Chapman estimator','N̂; SE; 95% CI (Poisson)','610.4; 112.4; 393.5 – 994.5','R script ✓'],
 ['Mark-recapture (Schnabel)','Schnabel; Schumacher–Eschmeyer','N̂; N̂','432.8; 428.2','base R formulas ✓'],
 ['Removal sampling','Carle & Strub','N̂; capture probability p̂','91; 0.444','base R (FSA::removal formula) ✓'],
 ['Growth (two counts)','Exponential growth','r; λ; doubling time','0.40956; 1.50615; 1.692','base R ✓'],
 ['Growth (time series)','Exponential fit on log scale','r; 95% CI; R²','0.38221; 0.36955 – 0.39486; 0.9994','R script ✓ (lm)'],
 ['Logistic projection','Continuous logistic','N(15); time to K/2; time to 95% of K','796.17; 6.106; 11.013','base R ✓'],
 ['Length-weight','W = aLᵇ','b; 95% CI; R²','2.9933; 2.7967 – 3.1899; 0.9978','R script ✓ (lm on log10)'],
 ['Life table','Cohort life table','R₀; Tc; r','0.930; 3.148; -0.02299','R script ✓'],
 ['Degree-days','Single sine, lower 10 °C, upper 35 °C','Total degree-days over 5 days','47.58','base R ✓'],
 ['Resource selection','Use vs availability','χ² (df 4); G','88.997; 74.340','R script ✓'],
 ['Niche breadth & overlap','Niche breadth and overlap','Levins B (A; B); Pianka O; Morisita C','3.041; 2.839; 0.752; 0.769','R script ✓'],
 ['Dispersion pattern','Quadrat counts','Variance : mean; Morisita I; standardised Ip','3.670; 2.268; 0.525','R script ✓'],
 ['Vegetation IVI','Importance Value Index','IVI: Shorea robusta; Lantana camara; Terminalia arjuna','133.62; 51.98; 47.44','R script ✓'],
 ['Vegetation PCQ','Point-centred quarter','Density (Cottam & Curtis); Pollard density','1018.6; 1082.4 per ha','base R ✓'],
 ['Dose-response (LC50)','Probit, Abbott-corrected','LC50; 95% fiducial limits; slope','4.884; 3.775 – 6.284; 2.364','R script ✓ (glm probit)'],
 ['Survival & development','Kaplan–Meier, log-rank','Median Leaf; median Artificial; log-rank χ²; p','23.5; 28.5; 4.232; 0.040','R script ✓ (survival)'],
 ['Activity times','Circular mean, Rayleigh test','Mean time; R̄; Rayleigh p','08:25; 0.885; < 0.0001','R script ✓ (circular)'],
 ['Mantel (communities)','Mantel test, Bray–Curtis vs distance','Mantel r; p (999 permutations)','0.963; 0.001','R script ✓ (vegan::mantel)'],
 ['Hardy-Weinberg','Hardy–Weinberg test','p(A); χ²; p; exact p','0.5425; 0.2215; 0.638; 0.656','base R ✓ (exact test as Wigginton et al. 2005)']
];
/*fc-engine:end*/
