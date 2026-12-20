/*fc-engine:begin*/
/* Computation from 009-v1-5-prisma-2020-flow-diagram.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.5 — PRISMA 2020 flow diagram ===================== */
const PRISMA_DEFAULT={title:'',sourceTypes:{},other:false,ov:{},otherCounts:{websites:0,organisations:0,citations:0,sought:0,notRetrieved:0,excluded:'',included:0},notRetrieved:0,automation:0,otherRemoved:0,dupMode:'auto'};
function litNormTitle(t){return String(t||'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function litNormDOI(d){return String(d||'').trim().toLowerCase().replace(/^https?:\/\/(dx\.)?doi\.org\//,'').replace(/^doi:\s*/,'')}
/*fc-engine:end*/
