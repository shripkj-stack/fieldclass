/*fc-engine:begin*/
/* Computation from 024-incidence-accumulation.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
function icParse(text){const lines=bioLines(text);if(lines.length<2)return {error:'Enter a header row of species names and at least one sampling unit.'};const delim=lines[0].includes('\t')?'\t':/;/.test(lines[0])&&!lines[0].includes(',')?';':',';const rows=lines.map(l=>l.split(delim).map(x=>x.trim()));let head=rows[0];const body=rows.slice(1),firstNumeric=body.every(r=>Number.isFinite(bnum(r[0])));let sites,X;
 if(!firstNumeric){head=head.length===body[0].length?head.slice(1):head;sites=body.map(r=>r[0]);X=body.map(r=>r.slice(1).map(bnum))}else{sites=body.map((_,i)=>'Unit '+(i+1));X=body.map(r=>r.map(bnum))}
 const ns=head.length;for(let i=0;i<X.length;i++){if(X[i].length!==ns)return {error:`Row ${i+2} has ${X[i].length} values but there are ${ns} species names.`};if(X[i].some(v=>!(v>=0&&v<Infinity)))return {error:`Row ${i+2} (${sites[i]}) contains a non-numeric or negative value.`}}return {species:head,sites,X}}
/*fc-engine:end*/
