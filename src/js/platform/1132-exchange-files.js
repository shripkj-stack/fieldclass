/* v1.68 — files for other tools: the buttons and dialogs. What goes into each file is in
   engine/1130-interoperability.js. Everything is made and read on this computer. */
/* New buttons carry data-fcx="action" (and data-id): one listener for all, so no code in the page's HTML. */
const FCX={};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fcx]');if(!b||b.disabled||b.tagName==='SELECT'||b.tagName==='INPUT'||b.tagName==='TEXTAREA')return;const f=FCX[b.dataset.fcx];if(f)f(b.dataset.id||'',b)});
document.addEventListener('change',e=>{const b=e.target.closest&&e.target.closest('select[data-fcx],input[data-fcx],textarea[data-fcx]');if(!b)return;const f=FCX[b.dataset.fcx];if(f)f(b.dataset.id||'',b)});
function fcxBtn(action,label,id,o){o=o||{};return `<button class="${o.main?'':'secondary '}small" data-fcx="${action}"${id!=null&&id!==''?` data-id="${esc(String(id))}"`:''}${o.title?` title="${esc(o.title)}"`:''}${o.aria?` aria-label="${esc(o.aria)}"`:''}>${label}</button>`}
function ioCtx(title){return {version:APP_VERSION,at:new Date().toISOString(),title}}
function ioStamp(){return new Date().toISOString().slice(0,10)}
/* a dataset with the version and fingerprint it has now, for the export's provenance */
function ioDataset(d){ensureSchema(d);const h=fcDsHash(d),v=(state.datasetVersions||[]).filter(x=>String(x.ds)===String(d.id)&&x.hash===h).pop(),rows=d.rows.filter(r=>r.some(c=>String(c??'').trim()!==''));return {...d,rows,_hash:h,_v:v?v.v:null}}

/* every file of a zip as text: {name: text}. Files over 100 MB in all are refused. */
async function fcUnzipText(buf){const u8=new Uint8Array(buf),dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength),dec=new TextDecoder(),out={};let e=-1,total=0;for(let i=u8.length-22;i>=Math.max(0,u8.length-65557);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break}
 if(e<0)throw new Error('this is not a zip file');const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);
 for(let k=0;k<n&&dv.getUint32(p,true)===0x02014b50;k++){const meth=dv.getUint16(p+10,true),csz=dv.getUint32(p+20,true),usz=dv.getUint32(p+24,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),off=dv.getUint32(p+42,true),fn=dec.decode(u8.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;
  if(fn.endsWith('/')||!/\.(csv|json|txt|tsv)$/i.test(fn))continue;total+=usz;if(total>1e8)throw new Error('its contents are larger than 100 MB');
  const start=off+30+dv.getUint16(off+26,true)+dv.getUint16(off+28,true),data=u8.subarray(start,start+csz);
  if(meth===0)out[fn]=dec.decode(data);else if(meth===8){if(typeof DecompressionStream!=='function')throw new Error('this browser cannot unpack it; unzip it first and import the CSV file');out[fn]=dec.decode(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}else throw new Error('it uses a compression that is not supported')}
 return out}

/* ---------- Data Package ---------- */
function ioDataPackageSave(list,title){if(!list.length){appAlert('There is no dataset to export.');return}const F=ioDataPackage(list.map(ioDataset),ioCtx(title)),pk=JSON.parse(F[F.length-1][1]),txt=pk.resources.flatMap(r=>r.schema.fields.filter(f=>f.note).map(f=>`${r.title}: ${f.name}. ${f.note}`));
 download(fxZip(F),`${ioSlug(title||list[0].name,'data')}_datapackage.zip`,'application/zip');if(txt.length)appAlert(`The Data Package was saved. ${txt.length===1?'One variable has':txt.length+' variables have'} values that do not fit the declared type:\n${txt.slice(0,8).join('\n')}`);else fcToast('Data Package saved',{kind:'ok'})}
FCX.dpackage=id=>{const d=tById(state.datasets,id);if(d)ioDataPackageSave([d],d.name)};
FCX.dpackageAll=()=>ioDataPackageSave(state.datasets.slice(),'FieldClass datasets');
async function ioDataPackageRead(f){let R;try{const buf=await f.arrayBuffer();R=ioReadDataPackage(/\.json$/i.test(f.name)?{'datapackage.json':new TextDecoder().decode(buf)}:await fcUnzipText(buf))}catch(e){appAlert(`“${f.name}” could not be read: ${e.message}.`);return null}
 if(R.error){appAlert(R.error);return null}const ids=[];R.datasets.forEach((d,i)=>{const o={id:Date.now()+i,...d,updated:Date.now()};ensureSchema(o);state.datasets.push(o);ids.push(o.id)});if(ids.length){save();if(current==='data')dataPage()}
 appAlert(`${fcPl(ids.length,'dataset')} imported${ids.length?': '+R.datasets.map(d=>`${d.name} (${fcPl(d.rows.length,'row')})`).join(', '):''}.${R.problems.length?'\n\nNot imported:\n'+R.problems.join('\n'):''}`,'Data Package');return ids}
FCX.dpackageImport=()=>{const i=document.createElement('input');i.type='file';i.accept='.zip,.json,application/zip,application/json';i.onchange=()=>{if(i.files[0])ioDataPackageRead(i.files[0])};i.click()};

/* ---------- Darwin Core Archive ---------- */
FCX.dwc=id=>{const d0=tById(state.datasets,id);if(!d0)return;const d=ioDataset(d0),saved=d0.meta&&d0.meta.dwc||{},map=saved.map||dwcGuess(d.columns),fixed=saved.fixed||{basisOfRecord:'HumanObservation',countryCode:'',geodeticDatum:'WGS84'};
 const groups=[...new Set(DWC_TERMS.map(t=>t[1]))],one=new Set(['basisOfRecord','countryCode','country','stateProvince','geodeticDatum','scientificName','recordedBy','samplingProtocol','institutionCode','kingdom','phylum','class','order','family','locality','eventDate']);
 const row=([t])=>`<tr><td><code>${t}</code>${DWC_REQUIRED.includes(t)?' <b title="Required by GBIF">*</b>':''}</td><td><select data-dwc="${t}" aria-label="Column for ${t}"><option value="">—</option>${d.columns.map(c=>`<option ${map[t]===c?'selected':''} value="${esc(c)}">${esc(c)}</option>`).join('')}</select></td><td>${t==='basisOfRecord'?`<select data-dwcf="${t}" aria-label="One value of ${t} for every record"><option value="">—</option>${DWC_BASIS.map(b=>`<option ${fixed[t]===b?'selected':''}>${b}</option>`).join('')}</select>`:one.has(t)?`<input data-dwcf="${t}" value="${esc(fixed[t]||'')}" placeholder="${t==='countryCode'?'IN':''}" aria-label="One value of ${t} for every record">`:''}</td></tr>`;
 const W=t152Modal({title:'Darwin Core Archive for GBIF',width:820,ok:'⤓ Save the archive',html:`<p style="margin-top:0">Match the variables of “${esc(d.name)}” to Darwin Core terms, or give one value for every record. Each row must be one occurrence: one species, at one place and time. FieldClass makes the file on this computer; publishing it needs a GBIF publisher (for example, your institution’s IPT).</p>
 <div id="dwcMsg" aria-live="polite"></div><div class="tablewrap" style="max-height:46vh;overflow:auto"><table><thead><tr><th>Term</th><th>Variable</th><th>or one value for all</th></tr></thead><tbody>${groups.map(g=>`<tr><th colspan="3" scope="rowgroup" style="text-align:left">${g}</th></tr>${DWC_TERMS.filter(t=>t[1]===g).map(row).join('')}`).join('')}</tbody></table></div>`,
  onOk:root=>{const c=dwcRead(root),A=dwcArchive(d,c.map,c.fixed,ioCtx(d.name));d0.meta={...(d0.meta||{}),dwc:c};save();if(A.problems.length&&!root.dataset.anyway){root.dataset.anyway='1';dwcMsg(root,A,true);return false}download(fxZip(A.files),`${ioSlug(d.name)}_dwca.zip`,'application/zip');fcToast(`Darwin Core Archive: ${fcPl(A.n,'record')}`,{kind:'ok'})}});
 const up=()=>{delete W.dataset.anyway;const c=dwcRead(W);dwcMsg(W,dwcArchive(d,c.map,c.fixed,ioCtx(d.name)))};W.addEventListener('change',up);up()};
function dwcRead(root){const map={},fixed={};root.querySelectorAll('[data-dwc]').forEach(s=>{if(s.value)map[s.dataset.dwc]=s.value});root.querySelectorAll('[data-dwcf]').forEach(s=>{if(s.value.trim()&&!map[s.dataset.dwcf])fixed[s.dataset.dwcf]=s.value.trim()});return {map,fixed}}
function dwcMsg(root,A,asked){const li=a=>`<ul style="margin:4px 0 0 18px">${a.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`,m=root.querySelector('#dwcMsg');if(!m)return;m.innerHTML=(A.problems.length?`<div class="notice warn" style="margin-bottom:8px"><b>GBIF would not accept this yet${asked?'. Save once more to keep the file as it is':''}:</b>${li(A.problems)}</div>`:`<div class="ugtip" style="margin-bottom:8px">✅ ${fcPl(A.n,'record')} with every required term.</div>`)+(A.warnings.length?`<div class="notice" style="margin-bottom:8px">${li(A.warnings)}</div>`:'');if(asked)m.scrollIntoView({block:'nearest'})}

/* ---------- references ---------- */
FCX.csl=()=>{const L=state.literature;if(!L.length){appAlert('There are no references to export.');return}download(JSON.stringify(cslFrom(L),null,2),`references_${ioStamp()}.json`,'application/json');fcToast(`${fcPl(L.length,'reference')} saved as CSL-JSON`,{kind:'ok'})};

/* ---------- question bank ---------- */
function ioQuestions(){const sel=typeof teachSel!=='undefined'?state.questions.filter(q=>teachSel.has(String(q.id))):[];return sel.length?sel:state.questions.slice()}
function ioQuestionSave(what){const Q=ioQuestions();if(!Q.length){appAlert('The question bank is empty.');return}const bad=qxProblems(Q),n=Q.length-bad.length;if(!n){appAlert('None of these questions can be exported: '+[...new Set(bad.map(b=>b[1]))].join('; ')+'.');return}
 if(what==='moodle')download(moodleXml(Q,ioCtx()),`questions_moodle_${ioStamp()}.xml`,'application/xml');
 else{const P=qtiPackage(Q,ioCtx());download(fxZip(P.files.map(([f,t])=>[f,t&&t.b64?Uint8Array.from(atob(t.b64),c=>c.charCodeAt(0)):t])),`questions_qti21_${ioStamp()}.zip`,'application/zip')}
 if(bad.length)appAlert(`${fcPl(n,'question')} exported. ${bad.length===1?'One was':bad.length+' were'} left out:\n${bad.slice(0,8).map(([i,r])=>`“${String(Q[i].question).slice(0,60)}”: ${r}`).join('\n')}${bad.length>8?`\n… and ${bad.length-8} more`:''}`);else fcToast(`${fcPl(n,'question')} exported`,{kind:'ok'})}
FCX.moodle=()=>ioQuestionSave('moodle');FCX.qti=()=>ioQuestionSave('qti');

/* ---------- the JSON Schema of a backup ---------- */
FCX.wsSchema=()=>download(JSON.stringify(ioWorkspaceSchema(APP_VERSION),null,2)+'\n','fieldclass-workspace.schema.json','application/json');

function ioSettingsCard(){content.insertAdjacentHTML('beforeend',`<div class="card" style="margin-top:14px"><h3 class="paneltitle">For other programs</h3><p class="muted" style="font-size:13px;margin:4px 0 10px">A backup is a JSON file. Its description (JSON Schema) says what every kind of record holds, so that a script or another program can read it.</p>${fcxBtn('wsSchema','⤓ JSON Schema of a backup')}</div>`)}

/* ---------- PRISMA 2020 checklist ---------- */
function ioPrismaRows(){const c=scCfg();let flow=null;try{flow=prismaCounts().n}catch(e){}const p=(state.projects||[]).find(x=>x.review&&(x.aim||x.registration))||{};
 return prismaChecklist(prismaFacts(state,{flow,dual:!!c.on,reviewers:c.on?`${c.a} and ${c.b}`:'',aim:p.aim,registration:p.registration}),((state.reviewCfg||{}).prismaWhere)||{})}
FCX.prismaWhere=(item,el)=>{const c=state.reviewCfg&&typeof state.reviewCfg==='object'?state.reviewCfg:(state.reviewCfg={});c.prismaWhere=c.prismaWhere||{};if(el.value.trim())c.prismaWhere[item]=el.value.trim();else delete c.prismaWhere[item];save();const s=document.getElementById('prismaLeft');if(s)s.textContent=ioPrismaLeft()};
function ioPrismaLeft(){const R=ioPrismaRows(),n=R.filter(r=>!r.where).length;return n?`${n} of ${R.length} items still need the page or section where they are reported.`:'Every item says where it is reported.'}
function ioPrismaHTML(){const R=ioPrismaRows();return `<div class="card" style="margin-top:10px" id="prismaCheck"><h3 class="paneltitle">PRISMA 2020 checklist</h3><p style="margin:0 0 8px;font-size:13px">What your records already say for each item is filled in. Add the page or section of your report where the item can be read. <span id="prismaLeft" aria-live="polite">${ioPrismaLeft()}</span></p>
 <div style="max-height:60vh;overflow:auto">${bioTable(['Item','What to report','Held in FieldClass','Reported on'],R.map(r=>[esc(r.item),`<b>${esc(r.topic)}</b><div class="muted" style="font-size:12px">${esc(r.ask)}</div>`,r.held?esc(r.held.slice(0,240))+(r.held.length>240?'…':''):'<span class="muted">—</span>',`<input data-fcx="prismaWhere" data-id="${r.item}" value="${esc(r.where)}" placeholder="page or section" aria-label="Where item ${r.item} is reported" style="min-width:110px">`]),760)}</div>
 <div class="toolbar" style="margin-top:8px">${fcxBtn('prismaDocx','Checklist (Word)')}${fcxBtn('prismaCsv','Checklist (CSV)')}</div><p class="muted" style="font-size:12px;margin:6px 0 0">Items: Page MJ et al. 2021, BMJ 372: n71 (CC BY 4.0), shortened; see the statement for the full wording.</p></div>`}
function ioPrismaTable(){const R=ioPrismaRows();return {cols:['item','section','topic','what_to_report','held_in_fieldclass','reported_on'],rows:R.map(r=>[r.item,r.section,r.topic,r.ask,r.held,r.where])}}
FCX.prismaCsv=()=>{const T=ioPrismaTable();download(rvCsv(T.cols,T.rows),'prisma_2020_checklist.csv','text/csv')};
FCX.prismaDocx=()=>{const T=ioPrismaTable();t152Docx('PRISMA 2020 checklist',[{h:1,text:'PRISMA 2020 checklist'},{table:[['Item','Topic','What to report','From the review records','Reported on'],...T.rows.map(r=>[r[0],`${r[1]}: ${r[2]}`,r[3],r[4],r[5]])],widths:[0.07,0.18,0.31,0.3,0.14]},{text:`Page MJ, McKenzie JE, Bossuyt PM, et al. The PRISMA 2020 statement: an updated guideline for reporting systematic reviews. BMJ 2021; 372: n71 (CC BY 4.0). Item wording shortened. Made by FieldClass ${APP_VERSION} on ${ioStamp()}.`,muted:true}],'prisma_2020_checklist.docx')};
/* the package's own description, for repositories and tools that read RO-Crate */
function ioReviewCrate(man){const p=state.profile||{},pr=(state.projects||[]).find(x=>x.review)||{};return ioRoCrate(man,{name:pr.title||(prismaCfg().title||'')||'Systematic review: reproducibility package',description:'References, searches, screening decisions, extracted data, effect sizes, scripts and PRISMA records of a systematic review, exported from FieldClass.',people:ioPeople(p.name?`${p.name}${p.orcid?` (${p.orcid})`:''}`:''),version:APP_VERSION,at:new Date().toISOString(),about:{'README.md':'What is in this package and how to repeat the analysis','MANIFEST-SHA256.txt':'SHA-256 checksum of every file','review_project.json':'The review, to restore into FieldClass'}})}
FCX.scCopy=(id,b)=>brtdCopyLine(b);
