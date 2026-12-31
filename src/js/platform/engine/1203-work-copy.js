/*fc-engine:begin*/
/* ===================== v1.89 — the copy of the work in the FieldClass folder: names and rules =====================
   Several computers can use one folder. Each writes, and cleans up, only files that carry its own mark (five letters and digits).
   Pure functions; reading and writing is in platform/1203-work-copy.js */
const FCW_DIR='Workspace',FCW_ABC='23456789abcdefghjkmnpqrstuvwxyz';
function fcwTag(bytes){return [...bytes].slice(0,5).map(b=>FCW_ABC[b%FCW_ABC.length]).join('')}
/* "Work of College PC (k7f3m).json"; kind: 'work' | 'files' (attached files) */
function fcwFile(kind,name,tag,before,part){return `${kind==='files'?'Attached files':'Work'} of ${fcdName(name,40,'computer').replace(/[()]/g,'')} (${tag})${before?' before '+before:''}${part>1?' part '+part:''}.json`}
function fcwParse(n){const m=/^(Work|Attached files) of (.+) \(([2-9a-hjkmnp-z]{5})\)( before [\d-]+( \d+)?)?(?: part (\d+))?\.json$/.exec(n);return m&&!(m[6]&&m[1]==='Work')?{file:n,kind:m[1]==='Work'?'work':'files',name:m[2],tag:m[3],old:!!m[4],part:+(m[6]||1)}:null}
/* v2.3: attached files in groups of at most max bytes: files = [[id, bytes], …]. prev: the groups of the last time; a file stays in its group, a new one goes
   to the last group with room, and an empty group closes up. A file larger than max has a group of its own */
function fcwSplit(prev,files,max){const left=new Map(files),P=[],sum=L=>L.reduce((a,x)=>a+x[1],0);for(const g of prev||[]){const L=[];let b=0;for(const [id] of g){const z=left.get(id);if(z===undefined||(L.length&&b+z>max))continue;L.push([id,z]);b+=z;left.delete(id)}if(L.length)P.push(L)}
 for(const [id,z] of left){let g=null;for(let i=P.length-1;i>=0&&!g;i--)if(sum(P[i])+z<=max)g=P[i];if(!g)P.push(g=[]);g.push([id,z])}return P}
/* the mark in the name of an automatic backup, '' for a backup from before 1.89, null for another file */
function fcwBackupTag(n){const m=/^(?:brtd|fieldclass)_autobackup_\d{4}-\d\d-\d\d_\d\d-\d\d-\d\d(?:_([2-9a-hjkmnp-z]{5}))?\.json$/.exec(n);return m?m[1]||'':null}
/* which automatic backups may this computer delete? Its own beyond the newest `keep`. Unmarked files from before 1.89 count as its own only
   when it wrote such files into this folder (old) and no other computer uses the folder */
function fcwPrune(names,tag,keep,old,days=0){const L=names.map(n=>({n,t:fcwBackupTag(n)})).filter(x=>x.t!==null),alone=!L.some(x=>x.t&&x.t!==tag),mine=L.filter(x=>x.t===tag||(x.t===''&&old&&alone)).map(x=>x.n);
 const at=n=>n.replace(/^[a-z]+_autobackup_/,'').slice(0,19);mine.sort((a,b)=>at(a)<at(b)?-1:at(a)>at(b)?1:0);const stay=new Set(fcwDaily(mine,at,days));return mine.slice(0,Math.max(0,mine.length-Math.max(1,keep))).filter(n=>!stay.has(n))}
/* the copy is about to lose much: keep the earlier one beside it */
function fcwShrinks(before,now){return before>=5&&now<before/2}
/*fc-engine:end*/
