/* ===================== v2.3 — attached files in several backup files =====================
   A browser cannot hold a text of more than about 500 MB, so one file takes at most about 380 MB of attached files. The automatic backups and the
   copy of the work now divide them into groups (engine: fcwSplit). The first file keeps the name it always had, so earlier versions read it as before;
   the others are “… part 2.json”. A file keeps its place, and only a group that changed is written again. */
const FCB_ONE=380e6;/* a single attached file above this cannot be put into a backup file */
let FCB_BIG_SAID='';
function fcBigNames(big){return big.slice(0,5).map(b=>`“${b.name}” (${fmtBytes(b.size)})`).join(', ')+(big.length>5?` and ${big.length-5} more`:'')}
function fcBigSay(big){const k=big.map(b=>b.fid).join();if(!k||k===FCB_BIG_SAID)return;FCB_BIG_SAID=k;fcToast(`${big.length===1?'One attached file is':'Some attached files are'} too large for a backup file: ${fcBigNames(big)}. Keep a copy of ${big.length===1?'it':'them'} yourself. Everything else is backed up.`,{kind:'warn',timeout:60000})}
async function fcdSizeOf(d,name){try{return (await (await d.getFileHandle(name)).getFile()).size}catch(e){if(e&&e.name==='NotFoundError')return -1;throw e}}
/* write the attached files into the folders in dirs, as nameOf(0), nameOf(1), …; abCfg[key] remembers what is in which file.
   nameOf(i, stamp) names an earlier file that is kept: when a file to be replaced may hold an attached file that this browser no longer has, it is copied first.
   The first folder must work (an error is thrown); an error in another one is returned, and tried again the next time */
async function fcwFilesPut(key,dirs,nameOf,say){const me=await fcwMe();await fcProtLoad();const all=[...t152FileRefs()].sort(),here=new Set((await t152FileKeys()).map(k=>String(k).slice(7))),refs=all.filter(x=>here.has(x)),gone=new Set(all.filter(x=>!here.has(x)));if(!refs.length)return {parts:0,error:null};
 const mark=me.tag+(fcProtOn()?'p'+fcB64(FC_PROT.salt):'');let R=abCfg[key];if(!R||R.mark!==mark||!Array.isArray(R.parts)||!Array.isArray(R.done))R={mark,parts:[],big:[],done:[]};
 const known=new Map(R.parts.flat()),bigs=new Map((R.big||[]).map(b=>[b.fid,b])),files=[],big=[];
 for(const fid of refs){if(bigs.has(fid)){big.push(bigs.get(fid));continue}let z=known.get(fid);if(z===undefined){const f=await t152FileGet(fid);if(!f)continue;z=f.data&&f.data.byteLength||f.size||0;if(z>(window.FCB_ONE_LIMIT||FCB_ONE)){big.push({fid,name:f.name,size:z});continue}}files.push([fid,z])}
 /* may the file hold something that is gone here? was: what is in it, as far as it is known */const holds=was=>gone.size>0&&(!was||was[0].split(',').some(x=>gone.has(x)));if(!files.length){fcBigSay(big);return {parts:0,error:null}}
 const parts=fcwSplit(R.parts,files,window.FCB_PART_LIMIT||FCB_PART),done=dirs.map((d,k)=>R.done[k]||{});R={mark,parts,big,done};let error=null;
 for(let i=0;i<parts.length;i++){const name=nameOf(i),ids=parts[i].map(x=>x[0]),id=ids.join();let made=null;
  for(let k=0;k<dirs.length;k++)try{const was=done[k][name];if(was&&was[0]===id&&await fcdSizeOf(dirs[k],name)===was[1])continue;if(holds(was)){const old=await fcdRead(dirs[k],name);if(old){const N=await fcdNames(dirs[k]);let b=ioStamp(),to=nameOf(i,b);for(let j=2;N.includes(to);j++)to=nameOf(i,`${b}-${j}`);await fcdWrite(dirs[k],to,old);if(await fcdSizeOf(dirs[k],to)!==old.length)throw new Error('The earlier file with attached files could not be kept.')}}delete done[k][name];if(!made){made=await fcBackupMake({only:true,extra:{fieldclassAttachments:true},files:ids});if(say)say(made)}
   await fcwPut(dirs[k],name,made);done[k][name]=[id,made.bytes.length];abCfg[key]=R;await abSaveCfg()}catch(e){if(!k)throw e;error=e}}
 /* fewer groups than before: the files left over hold nothing that is still used. Only files of this computer have these names */
 for(let k=0;k<dirs.length;k++)if(k===0||!error)try{const N=new Set(await fcdNames(dirs[k]));for(let i=Math.max(1,parts.length);N.has(nameOf(i));i++){if(holds(done[k][nameOf(i)]))continue;await dirs[k].removeEntry(nameOf(i));delete done[k][nameOf(i)]}}catch(e){if(k)error=e;else console.warn('attached files',e)}
 for(const o of done)for(const n of Object.keys(o))if(!parts.some((p,i)=>nameOf(i)===n))delete o[n];abCfg[key]=R;await abSaveCfg();fcBigSay(big);return {parts:parts.length,error}}
/* open several files with attached files: one password, one message */
async function fcRestoreFiles(L,mem={}){let n=0,bad=0,broken=false;for(const f of L){const O=await fcBackupOpen(f,null,'Attached files',mem);if(!O)continue;if(!O.data.fieldclassAttachments)continue;const r=await t152FilesImport(O.data.files);n+=r.n;bad+=r.bad;if(O.broken)broken=true}
 if(L.length){appNotice((n?`Restored ${fcPl(n,'attached file')}.`:'Every attached file is already here.')+(broken?' A file is not complete, so some may be missing.':bad?` ${fcPl(bad,'damaged file')} left out.`:''));if(current==='teaching')teaching()}return n}
