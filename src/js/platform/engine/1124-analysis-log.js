/*fc-engine:begin*/
/* ===== Tamper-evident analysis history (v1.65): the pure part =====
   Beside the Analysis history, FieldClass keeps a log: one entry each time a record is added, updated, deleted,
   brought in from a backup or dropped to save space. Each entry carries the SHA-256 fingerprint of the record and the
   fingerprint of the entry before it (a hash chain). Changing or removing a record or an entry outside FieldClass
   breaks the chain or leaves a record that no entry vouches for, and the check below shows it. Deletions stay
   possible, but they are entries too, never silent. Someone who rewrote the whole chain could hide a change; an
   exported history carries the chain's last fingerprint, so a later history can be checked against an earlier export.
   The page file (1122) keeps the log as records change. */
const FC_ANLOG_MAX=5000;   // entries; above this the log is folded into one checkpoint that holds every record's fingerprint

/* SHA-256 of a text (its UTF-8 bytes), as 64 hex digits */
const FC_SHA_K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
function fcUtf8(s){s=String(s);const out=[];for(let i=0;i<s.length;i++){let c=s.charCodeAt(i);
 if(c>=0xd800&&c<0xdc00&&i+1<s.length){const d=s.charCodeAt(i+1);if(d>=0xdc00&&d<0xe000){c=0x10000+((c-0xd800)<<10)+(d-0xdc00);i++}else c=0xfffd}else if(c>=0xd800&&c<0xe000)c=0xfffd;
 if(c<0x80)out.push(c);else if(c<0x800)out.push(0xc0|c>>6,0x80|c&63);else if(c<0x10000)out.push(0xe0|c>>12,0x80|c>>6&63,0x80|c&63);else out.push(0xf0|c>>18,0x80|c>>12&63,0x80|c>>6&63,0x80|c&63)}
 return out}
function fcSha256(s){const b=fcUtf8(s),n=b.length,L=((n+9+63)>>6)<<6,m=new Uint8Array(L);for(let i=0;i<n;i++)m[i]=b[i];m[n]=0x80;
 const bits=n*8;m[L-4]=bits>>>24&255;m[L-3]=bits>>>16&255;m[L-2]=bits>>>8&255;m[L-1]=bits&255;m[L-5]=Math.floor(bits/4294967296)&255;
 const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],W=new Int32Array(64);const r=(x,k)=>x>>>k|x<<(32-k);
 for(let o=0;o<L;o+=64){for(let t=0;t<16;t++)W[t]=m[o+4*t]<<24|m[o+4*t+1]<<16|m[o+4*t+2]<<8|m[o+4*t+3];
  for(let t=16;t<64;t++){const a=W[t-15],c=W[t-2];W[t]=(r(c,17)^r(c,19)^c>>>10)+W[t-7]+(r(a,7)^r(a,18)^a>>>3)+W[t-16]|0}
  let [a,bb,c,d,e,f,g,h]=H;
  for(let t=0;t<64;t++){const T1=h+(r(e,6)^r(e,11)^r(e,25))+(e&f^~e&g)+FC_SHA_K[t]+W[t]|0,T2=(r(a,2)^r(a,13)^r(a,22))+(a&bb^a&c^bb&c)|0;h=g;g=f;f=e;e=d+T1|0;d=c;c=bb;bb=a;a=T1+T2|0}
  H[0]=H[0]+a|0;H[1]=H[1]+bb|0;H[2]=H[2]+c|0;H[3]=H[3]+d|0;H[4]=H[4]+e|0;H[5]=H[5]+f|0;H[6]=H[6]+g|0;H[7]=H[7]+h|0}
 return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')}

/* The fingerprint of a record, and of an entry (over everything in it but its own fingerprint) */
function fcAnDigest(r){return fcSha256(JSON.stringify(r))}
function fcAnLogEntryHash(e){const {hash,...rest}=e;return fcSha256(JSON.stringify(rest))}
/* Which record fingerprint each id should have now, from the entries (a checkpoint restarts the count) */
function fcAnLogReplay(entries){let map={};const count={add:0,adopt:0,import:0,update:0,delete:0,expire:0,restart:0};
 for(const e of entries||[]){if(e.op==='checkpoint'){map={...e.digests};continue}if(e.op in count)count[e.op]++;
  if(e.op==='delete'||e.op==='expire')delete map[e.id];else if(e.id!==undefined)map[e.id]=e.h}
 return {map,count}}
/* New log after the analysis list changed. why: 'run' (an analysis ran), 'delete', 'clear', 'import' (a backup was
   merged) or 'adopt' (records kept before the log began). digestOf(record) gives the record's fingerprint (the page
   remembers it per record object). Records that left the list are deletions when the user removed them, otherwise
   expiries (the oldest records go when there are more than FC_AN_MAX). */
function fcAnLogAppend(log,list,at,why,digestOf){let L=(log&&Array.isArray(log.entries))?log.entries.slice():[];const map=fcAnLogReplay(L).map,ids=new Set();const add=[];
 /* 'restart': the log was missing although records made by this version exist; it starts again, and says so */
 if(why==='restart'){add.push({op:'restart'});why='adopt'}
 for(const r of list||[]){ids.add(r.id);const h=digestOf(r);
  if(!(r.id in map))add.push({op:why==='import'||why==='adopt'?why:'add',id:r.id,h,title:String(r.title||'')});
  else if(map[r.id]!==h)add.push({op:'update',id:r.id,h,title:String(r.title||'')})}
 for(const id of Object.keys(map))if(!ids.has(id))add.push({op:why==='delete'||why==='clear'?'delete':'expire',id,h:null});
 for(const x of add){const e={...x,at,prev:L.length?L[L.length-1].hash:''};e.hash=fcAnLogEntryHash(e);L.push(e)}
 if(L.length>FC_ANLOG_MAX){const rp=fcAnLogReplay(L),e={op:'checkpoint',digests:rp.map,folded:L.length,at,prev:L[L.length-1].hash};e.hash=fcAnLogEntryHash(e);L=[e]}
 return {v:1,entries:L}}
/* Check the log and the records against each other. Returns {ok, issues, n, head, count}; each issue names what is
   wrong in plain words. */
function fcAnLogVerify(log,list,digestOf){const E=(log&&Array.isArray(log.entries))?log.entries:[],issues=[];
 E.forEach((e,i)=>{if(fcAnLogEntryHash(e)!==e.hash)issues.push({kind:'entry',i,text:`Log entry ${i+1} (${e.op}${e.title?' “'+e.title+'”':''}) was changed after it was written.`});
  if(i>0&&e.prev!==E[i-1].hash)issues.push({kind:'chain',i,text:`The log is broken before entry ${i+1}: an entry was removed or reordered.`});
  if(i===0&&e.prev!==''&&e.op!=='checkpoint')issues.push({kind:'start',i,text:'The beginning of the log is missing.'})});
 const {map,count}=fcAnLogReplay(E),ids=new Set();
 for(const r of list||[]){ids.add(r.id);if(!(r.id in map))issues.push({kind:'unlogged',id:r.id,text:`“${r.title||r.id}” is in the history but not in the log.`});
  else if(map[r.id]!==digestOf(r))issues.push({kind:'changed',id:r.id,text:`“${r.title||r.id}” differs from the version the log recorded.`})}
 for(const id of Object.keys(map))if(!ids.has(id))issues.push({kind:'missing',id,text:`A record the log lists (${id}) is no longer in the history, and its removal was not logged.`});
 return {ok:!issues.length,issues,n:E.length,head:E.length?E[E.length-1].hash:'',count}}
/* Is an earlier fingerprint (from an exported history) part of this log? 'yes', 'no', or 'folded' when the log has
   been folded into a checkpoint since and the earlier entries are no longer kept */
function fcAnLogContains(log,hash){const E=(log&&log.entries)||[];if(E.some(e=>e.hash===hash))return 'yes';return E.length&&E[0].op==='checkpoint'?'folded':'no'}
/*fc-engine:end*/
