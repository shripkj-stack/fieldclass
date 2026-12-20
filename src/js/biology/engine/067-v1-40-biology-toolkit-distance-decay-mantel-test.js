/*fc-engine:begin*/
/* Computation from 067-v1-40-biology-toolkit-distance-decay-mantel-test.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.40: Biology Toolkit — Distance decay & Mantel test ===================== */
const MT_EX_A='Site\tCoenagrion\tIschnura\tPseudagrion\tCeriagrion\tAgriocnemis\tRhodischnura\nP1\t12\t30\t4\t9\t0\t2\nP2\t10\t26\t6\t11\t1\t3\nP3\t8\t22\t9\t10\t2\t2\nP4\t3\t18\t15\t6\t4\t1\nP5\t2\t14\t17\t4\t7\t0\nP6\t0\t9\t21\t2\t9\t0\nP7\t0\t6\t19\t1\t12\t1\nP8\t1\t4\t16\t0\t15\t0';
const MT_EX_B='Site\tLatitude\tLongitude\nP1\t22.38\t87.70\nP2\t22.40\t87.74\nP3\t22.43\t87.79\nP4\t22.47\t87.86\nP5\t22.52\t87.92\nP6\t22.55\t88.00\nP7\t22.60\t88.05\nP8\t22.64\t88.12';
function mtRead(text,label){const T=xaTableParse(text);if(!T.rows.length)return {error:`${label} is empty.`};let names=null,start=0;if(!xaIsNumCol(T,0)){names=T.rows.map(r=>String(r[0]).trim());start=1}
 const cols=T.cols.slice(start),M=T.rows.map(r=>r.slice(start).map(xaNum));const bad=M.findIndex(r=>r.some(v=>!Number.isFinite(v)));if(bad>=0)return {error:`${label}, row ${bad+1}: every value after the site name must be a number.`};if(!cols.length)return {error:`${label} has no numeric columns.`};return {names,cols,M}}
function mtZ(M){const k=M[0].length,mu=Array(k).fill(0),sd=Array(k).fill(0);M.forEach(r=>r.forEach((v,j)=>mu[j]+=v/M.length));M.forEach(r=>r.forEach((v,j)=>sd[j]+=(v-mu[j])**2/(M.length-1)));return M.map(r=>r.map((v,j)=>sd[j]>0?(v-mu[j])/Math.sqrt(sd[j]):0))}
const MT_DN={bray:'Bray–Curtis dissimilarity',jaccard:'Jaccard dissimilarity',sorensen:'Sørensen dissimilarity',jaccardpa:'Jaccard dissimilarity (presence/absence)',euclid:'Euclidean distance',euclidz:'Euclidean distance (standardised)',haversine:'Distance (km)'};
/*fc-engine:end*/
