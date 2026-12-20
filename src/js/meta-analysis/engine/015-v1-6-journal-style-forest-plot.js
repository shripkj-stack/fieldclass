/*fc-engine:begin*/
/* Computation from 015-v1-6-journal-style-forest-plot.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.6 — journal-style forest plot ===================== */
// Drawing units are typographic points (1/72 inch): the viewBox width equals the physical width in pt, so font sizes are true point sizes.
const FOREST_SIZES={single:{mm:85,W:85/25.4*72,f:7,label:'Single column (85 mm)'},onehalf:{mm:114,W:114/25.4*72,f:7.5,label:'1.5 column (114 mm)'},double:{mm:174,W:174/25.4*72,f:8,label:'Double column (174 mm)'}};
const FOREST_DEFAULT={sort:'entered',group:'',showWeights:true,showPI:true,showHet:true,effectLabel:'',left:'Favours control',right:'Favours treatment',axisLabel:'',xmin:'',xmax:'',decimals:2,style:'mono',font:'sans',size:'double',dpi:300,title:''};
/*fc-engine:end*/
