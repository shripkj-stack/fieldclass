/*fc-engine:begin*/
/* Computation from 1091-password-protected-backups.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.57 data safety: password-protected backups ===================== */
/* Backup files can be encrypted with a password: AES-256-GCM, key from PBKDF2-SHA-256 (600 000 iterations, random salt).
   The key is kept in this browser as a non-extractable CryptoKey (IndexedDB), so automatic backups are protected without
   asking for the password each time; restoring a protected file anywhere needs the password. The file stays JSON:
   {app, encrypted:"AES-256-GCM", format:1, kdf:{name, iterations, salt}, iv, gzip, data, ...}. */
const FC_KDF_ITER=600000,FC_ENC_NAME='AES-256-GCM',FC_PROT_KEY='backupProtection';
/* {on:true, salt, iter, key:CryptoKey, hint, since} once loaded */
/* v2.0: the browser’s own conversion where there is one: the same text, 5 to 16 times faster, so a backup with attached files hardly stops the page */
function fcB64(u8){if(typeof u8.toBase64==='function')return u8.toBase64();let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)}
function fcUnB64(b){if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(b);const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
function fcIsSealed(o){return !!(o&&o.app==='FieldClass'&&o.encrypted&&o.data&&o.iv&&o.kdf)}
/* setting the password, changing it, turning protection off */
/* v2.3: words that everybody tries first, and passwords made of a few characters, are weak at any length */
function fcPwStrength(p){let s=0;if(p.length>=8)s++;if(p.length>=12)s++;if(p.length>=16)s++;if(/[a-z]/.test(p)&&/[A-Z]/.test(p))s++;if(/\d/.test(p))s++;if(/[^\w\s]/.test(p)||/\s/.test(p.trim()))s++;if(p.length<8)return 0;
 const rest=p.toLowerCase().replace(/pass ?word|fieldclass|backup|qwerty|asdf|abcd?|admin|welcome|iloveyou|0?123(4(5(67?8?9?0?)?)?)?|987654?/g,'');if(new Set(p).size<5||rest.replace(/[^\p{L}\p{N}]/gu,'').length<4)return 1;return Math.min(4,Math.max(1,s-1))}
/* the second typing beside the first: {st: '' | 'wait' | 'ok' | 'bad', text} */
function fcPwSame(a,b){if(!b)return {st:'',text:''};if(a===b)return {st:'ok',text:'✓ The two passwords are the same.'};if(a.startsWith(b))return {st:'wait',text:`The same so far (${b.length} of ${a.length} characters).`};if(b.toLowerCase()===a.toLowerCase())return {st:'bad',text:'Not the same: capital and small letters differ.'};let i=0;while(i<a.length&&a[i]===b[i])i++;return {st:'bad',text:i<a.length?`Not the same from character ${i+1} on.`:'Not the same: this one is longer.'}}
/* a password from 20 random bytes, without letters and digits that look alike (99 bits) */
function fcPwMake(bytes){return [...bytes].map(b=>FCW_ABC[b%FCW_ABC.length]).join('').replace(/(.{5})(?=.)/g,'$1-')}
/*fc-engine:end*/
