/*fc-engine:begin*/
/* Computation from 001-v1-5-storage-indexeddb-primary-localstorage-mirror.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.5 storage: IndexedDB primary + localStorage mirror ===================== */
const IDB_NAME='brtd_workspace',IDB_STORE='kv';
/* ---------- automatic folder backups (File System Access API) ---------- */
const AB_DEFAULT={intervalMin:10,keep:20,lastBackupAt:null,lastFile:null,lastError:null,lastManualAt:null};
function abFileName(d=new Date(),tag=''){const p=n=>String(n).padStart(2,'0');return `fieldclass_autobackup_${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}_${p(d.getHours())}-${p(d.getMinutes())}-${p(d.getSeconds())}${tag?'_'+tag:''}.json`}
function abDaysSince(iso){return iso?Math.floor((Date.now()-Date.parse(iso))/86400000):Infinity}
function fcPl(n,w,mid){const k=Number(String(n).replace(/,/g,'')),pl=/[^aeiou]y$/.test(w)?w.slice(0,-1)+'ies':/(s|x|ch|sh)$/.test(w)?w+'es':w+'s';return n+' '+(mid||'')+(k===1?w:pl)}
function fmtBytes(b){if(!Number.isFinite(b))return '—';const r=(x,d)=>String(+x.toFixed(d));return b<1024?b+' B':b<1048576?r(b/1024,b<10240?1:0)+' KB':b<1073741824?r(b/1048576,b<10485760?1:0)+' MB':r(b/1073741824,1)+' GB'}
const pages={history:'Statistics Lab / Analysis history',models:'Statistics Lab / Linear models & GLMs',power:'Statistics Lab / Power & sample size',sheetdesign:'Data Laboratory / Data sheet designer',help:'Help & user guide',testguide:'Statistics Lab / Which test should I use?',groupchart:'Statistics Lab / Group comparison chart',dataviz:'Statistics Lab / Data visualisation',mixed:'Statistics Lab / Mixed models',home:'Home Dashboard',research:'Research Hub',data:'Data Laboratory',dataquality:'Data Quality & Excel',stats:'Statistics Lab',meta:'Meta-Analysis Studio',teaching:'Teaching Studio',biology:'Biology Toolkit',documents:'Document Studio',validation:'Statistical Validation',settings:'Settings & Backup',update:'Update & install',opinion:'Give your opinion',prisma:'Research Hub / PRISMA 2020',review:'Research Hub / Review reproducibility',project:'Research Hub / Project workflow'};
/* v1.51: tables show 100 rows at a time */
const FC_PAGE_SIZE=100,fcPages={};
function fcPageSlice(key,items){const n=items.length,pages=Math.max(1,Math.ceil(n/FC_PAGE_SIZE));let pg=Math.min(fcPages[key]||0,pages-1);fcPages[key]=pg;return {rows:items.slice(pg*FC_PAGE_SIZE,(pg+1)*FC_PAGE_SIZE),pg,pages,n}}
function fcPager(key,P,redraw){if(P.pages<=1)return '';const a=P.pg*FC_PAGE_SIZE+1,b=Math.min(P.n,(P.pg+1)*FC_PAGE_SIZE);
 return `<div class="fcpager" role="navigation" aria-label="Pages"><span>${a.toLocaleString()}–${b.toLocaleString()} of ${P.n.toLocaleString()}</span><button class="secondary small" ${P.pg?'':'disabled'} data-onclick="fcPages['${key}']=${P.pg-1};${redraw}">← Previous</button><button class="secondary small" ${P.pg<P.pages-1?'':'disabled'} data-onclick="fcPages['${key}']=${P.pg+1};${redraw}">Next →</button></div>`}
/*fc-engine:end*/
