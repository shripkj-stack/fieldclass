/*fc-engine:begin*/
/* ===== Storage split (v1.65): the pure part =====
   The workspace used to be saved as one JSON text on every change, however small the change. It is now kept in the
   browser's database as one entry per kind of record (datasets, literature, analyses …) plus a small index, and a
   save writes only the entries whose content changed, all in one transaction, so a save is still all-or-nothing.
   These functions split, compare and join; the page file (001) does the reading and writing. */
const FC_WS_FORMAT=2;                  // 1 = one 'state' entry (up to v1.64); 2 = one entry per kind (v1.65)
const FC_WS_META='ws:meta',FC_WS_PREFIX='ws:k:';
const FC_LS_MIRROR_MAX=4800000;        // characters: above this the second copy in basic browser storage is not attempted

/* The workspace as {kind: JSON text}. Skips what JSON would skip (undefined, functions). */
function fcWsParts(st){const parts={};for(const k of Object.keys(st||{})){const v=st[k];if(v===undefined||typeof v==='function')continue;parts[k]=JSON.stringify(v)}return parts}
/* The parts joined into the JSON text of the whole workspace (what JSON.stringify(state) gives, in the same key order) */
function fcWsJoin(parts){return '{'+Object.keys(parts).map(k=>JSON.stringify(k)+':'+parts[k]).join(',')+'}'}
function fcWsLength(parts){let n=1,i=0;for(const k in parts){n+=JSON.stringify(k).length+1+parts[k].length+1;i++}return i?n:2}
/* What a save must write: the kinds whose text differs from what was last written, and the kinds that are gone.
   written = {kind: text} as last written, or null when nothing is known (everything is written). */
function fcWsPlan(written,parts){const put=[],del=[];for(const k in parts)if(!written||written[k]!==parts[k])put.push(k);
 if(written)for(const k in written)if(!(k in parts))del.push(k);return {put,del}}
function fcWsMeta(parts,savedAt,appVersion){return {format:FC_WS_FORMAT,savedAt,appVersion,keys:Object.keys(parts)}}
/* The workspace from the index and the entries read back. got = {kind: text}. A missing or unreadable entry is
   reported, never silently replaced by an empty one. */
function fcWsRestore(meta,got){const st={},missing=[],bad=[];
 for(const k of (meta&&meta.keys)||[]){const t=got[k];if(typeof t!=='string'){missing.push(k);continue}try{st[k]=JSON.parse(t)}catch(e){bad.push(k)}}
 return {state:st,missing,bad}}
/*fc-engine:end*/
