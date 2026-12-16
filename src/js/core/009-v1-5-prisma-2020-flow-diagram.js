/* ===================== v1.5 — PRISMA 2020 flow diagram ===================== */
const PRISMA_DEFAULT={title:'',sourceTypes:{},other:false,ov:{},otherCounts:{websites:0,organisations:0,citations:0,sought:0,notRetrieved:0,excluded:'',included:0},notRetrieved:0,automation:0,otherRemoved:0,dupMode:'auto'};
function prismaCfg(){state.prisma={...PRISMA_DEFAULT,...(state.prisma||{})};state.prisma.ov=state.prisma.ov||{};state.prisma.sourceTypes=state.prisma.sourceTypes||{};state.prisma.otherCounts={...PRISMA_DEFAULT.otherCounts,...(state.prisma.otherCounts||{})};return state.prisma}
function litNormTitle(t){return String(t||'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function litNormDOI(d){return String(d||'').trim().toLowerCase().replace(/^https?:\/\/(dx\.)?doi\.org\//,'').replace(/^doi:\s*/,'')}
function litDuplicateGroups(list){const groups=new Map(),key=r=>{const d=litNormDOI(r.doi);if(/^10\.\d{4,}\//.test(d))return 'doi:'+d;const t=litNormTitle(r.title);return t.length>=15?'ty:'+t+'|'+String(r.year||'').trim():null};
 (list||state.literature).forEach(r=>{const k=key(r);if(!k)return;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r)});
 // second pass: records with a DOI and records without one can still share title+year
 const byTitle=new Map();[...groups.entries()].forEach(([k,g])=>g.forEach(r=>{const t=litNormTitle(r.title);if(t.length>=15){const tk=t+'|'+String(r.year||'').trim();if(!byTitle.has(tk))byTitle.set(tk,new Set());byTitle.get(tk).add(k)}}));
 const merged=[],seen=new Set();[...groups.keys()].forEach(k=>{if(seen.has(k))return;const stack=[k],comp=new Set();while(stack.length){const x=stack.pop();if(comp.has(x))continue;comp.add(x);seen.add(x);groups.get(x).forEach(r=>{const t=litNormTitle(r.title),tk=t+'|'+String(r.year||'').trim();(byTitle.get(tk)||[]).forEach(o=>{if(!comp.has(o))stack.push(o)})})}const recs=[...comp].flatMap(x=>groups.get(x));if(recs.length>1)merged.push(recs)});return merged}
function litLatestDecisions(stage){if(scCfg().on)return scFinal(stage);const m=new Map();state.screening.forEach(s=>{if(s.stage!==stage)return;m.set(String(s.litId),s)});return m}
