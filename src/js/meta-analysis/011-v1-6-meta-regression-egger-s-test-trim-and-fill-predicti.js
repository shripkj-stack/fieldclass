
/* ---------- moderators (columns stored per study in r.mods; the original single Moderator field is included) ---------- */
function metaModColumns(){const cols=new Set();state.metaStudies.forEach(r=>Object.keys(r.mods||{}).forEach(c=>cols.add(c)));const out=[];if(state.metaStudies.some(r=>String(r.moderator||'').trim()))out.push('Moderator');return [...out,...[...cols].filter(c=>c!=='Moderator').sort()]}

function metaModType(col){const cfg=(state.metaRegCfg||{}).types||{};if(cfg[col])return cfg[col];const vals=state.metaStudies.map(r=>metaModValue(r,col)).filter(x=>x!=='');return vals.length&&vals.every(x=>Number.isFinite(Number(x)))?'continuous':'categorical'}
