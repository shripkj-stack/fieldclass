
/* v1.47 hooks: run last, after every earlier script */
try{numWrapNotes()}catch(e){console.warn("v1.47 notes",e)}
function mlTableRegions(){document.querySelectorAll("#metaMLOut .tablewrap").forEach(t=>{let h=t.previousElementSibling;while(h&&!/^H[1-6]$/.test(h.tagName))h=h.previousElementSibling;t.tabIndex=0;t.setAttribute("role","region");t.setAttribute("aria-label",(h?h.textContent:"Multilevel model")+" (table)")})}
try{rxHook("mlRun",()=>{rxAttach("metaMLOut","metaml",rxMetaML());mlTableRegions()})}catch(e){console.warn("v1.48 R hook",e)}
try{Object.assign(RXC,{cohen60:'Cohen 1960',fce69:'Fleiss, Cohen & Everitt 1969',byrt93:'Byrt, Bishop & Carlin 1993',gwet08:'Gwet 2008',landis77:'Landis & Koch 1977',feinstein90:'Feinstein & Cicchetti 1990',prisma20:'Page et al. 2021'});
 Object.assign(RXR,{cohen60:'Cohen, J. (1960) A coefficient of agreement for nominal scales. Educational and Psychological Measurement 20: 37–46.',
  fce69:'Fleiss, J.L., Cohen, J. & Everitt, B.S. (1969) Large sample standard errors of kappa and weighted kappa. Psychological Bulletin 72: 323–327.',
  byrt93:'Byrt, T., Bishop, J. & Carlin, J.B. (1993) Bias, prevalence and kappa. Journal of Clinical Epidemiology 46: 423–429.',
  gwet08:'Gwet, K.L. (2008) Computing inter-rater reliability and its variance in the presence of high agreement. British Journal of Mathematical and Statistical Psychology 61: 29–48.',
  landis77:'Landis, J.R. & Koch, G.G. (1977) The measurement of observer agreement for categorical data. Biometrics 33: 159–174.',
  feinstein90:'Feinstein, A.R. & Cicchetti, D.V. (1990) High agreement but low kappa: I. The problems of two paradoxes. Journal of Clinical Epidemiology 43: 543–549.',
  prisma20:'Page, M.J., McKenzie, J.E., Bossuyt, P.M. et al. (2021) The PRISMA 2020 statement: an updated guideline for reporting systematic reviews. BMJ 372: n71.',
  psych:'Revelle, W. (2024) psych: Procedures for Psychological, Psychometric, and Personality Research. Northwestern University, Evanston, Illinois. R package. https://CRAN.R-project.org/package=psych'});
 RX_PKC.psych='Revelle 2024';
 RXM.screenkappa=()=>{const L=scLast;if(!L)return null;const {c,R}=L,stg=R.map(x=>x.s.toLowerCase());
  const res=R.map(x=>`${x.s.toLowerCase()} (${x.A.n} records): agreement ${fmtMeta(100*x.A.po)}%, κ = ${x.A.kappa.toFixed(2)} (95% CI ${x.A.lo.toFixed(2)} to ${x.A.hi.toFixed(2)}), PABAK = ${x.A.pabak.toFixed(2)}, AC1 = ${x.A.ac1.toFixed(2)}`);
  return {t:`Records were screened independently by two reviewers (${c.a} and ${c.b}) at the ${rxAnd(stg)} stage${stg.length>1?'s':''} ${rxCite('prisma20')}; disagreements were resolved by discussion to reach a consensus decision. Agreement between the reviewers was summarised as the percentage of records with the same decision and as Cohen’s kappa ${rxCite('cohen60')}, with a 95% confidence interval from its large-sample standard error ${rxCite('fce69')}. Because kappa is low when one decision is much more common than the others, the prevalence-adjusted bias-adjusted kappa (PABAK) ${rxCite('byrt93')} and Gwet’s AC1 ${rxCite('gwet08')} are also reported. Results — ${res.join('; ')}.`,r:['prisma20','cohen60','fce69','byrt93','gwet08']}};
}catch(e){console.warn('v1.48 screening methods',e)}
