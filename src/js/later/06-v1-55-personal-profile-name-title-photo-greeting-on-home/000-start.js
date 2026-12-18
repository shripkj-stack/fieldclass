
/* v1.55: personal profile — name, title, photo; greeting on Home; avatar in the top bar */
const PF_TITLES=['','Dr.','Prof.','Mr.','Ms.','Mrs.','Mx.'];
function pf(){const p=state.profile&&typeof state.profile==='object'?state.profile:{};state.profile=p;['name','title','greet','designation','department','institution','photo'].forEach(k=>{if(typeof p[k]!=='string')p[k]=''});if(typeof p.onDocs!=='boolean')p.onDocs=true;if(p.photo&&!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p.photo))p.photo='';return p}
function pfFull(p){p=p||pf();return [p.title,p.name.trim()].filter(Boolean).join(' ')}
function pfGreetName(p){p=p||pf();if(p.greet.trim())return p.greet.trim();const n=p.name.trim().split(/\s+/).filter(Boolean);if(!n.length)return '';return p.title?p.title+' '+n[n.length-1]:n[0]}
function pfInitials(p){p=p||pf();const n=p.name.trim().split(/\s+/).filter(w=>/^[\p{L}]/u.test(w));if(!n.length)return 'FC';return ((n[0][0]||'')+(n.length>1?n[n.length-1][0]:'')).toUpperCase()}
function pfGreeting(){const h=new Date().getHours();return h<5?'Good evening':h<12?'Good morning':h<17?'Good afternoon':'Good evening'}
function pfAvatarHTML(p,size){p=p||pf();return p.photo?`<img src="${p.photo}" alt="" width="${size}" height="${size}">`:esc(pfInitials(p))}
function pfRenderAvatar(){const a=document.querySelector('.topright .avatar');if(!a)return;const p=pf(),nm=pfFull(p);
 if(a.tagName!=='BUTTON'){const b=document.createElement('button');b.type='button';b.className='avatar';a.replaceWith(b)}
 const b=document.querySelector('.topright .avatar');b.innerHTML=pfAvatarHTML(p,32);b.classList.toggle('hasphoto',!!p.photo);
 const lab=nm?`Your profile: ${nm}`:'Add your name and photo';b.title=lab;b.setAttribute('aria-label',lab);b.onclick=()=>pfEdit()}
async function pfPhotoData(file){if(!file)return '';if(!/^image\//.test(file.type)||/heic|heif/i.test(file.type+file.name))throw new Error('Choose a JPEG, PNG or WebP picture (HEIC photos from iPhones need converting first).');if(file.size>25*1024*1024)throw new Error('That picture is larger than 25 MB.');
 const url=URL.createObjectURL(file);try{const img=new Image();await new Promise((res,rej)=>{img.onload=res;img.onerror=()=>rej(new Error('That picture could not be read.'));img.src=url});
  const s=Math.min(img.naturalWidth,img.naturalHeight),N=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,N,N);g.imageSmoothingQuality='high';g.drawImage(img,(img.naturalWidth-s)/2,(img.naturalHeight-s)/2,s,s,0,0,N,N);return c.toDataURL('image/jpeg',.86)}finally{URL.revokeObjectURL(url)}}
function pfEdit(){const p=pf();let photo=p.photo;
 const prev=r=>{const v=k=>r.querySelector('#pf_'+k).value,q={...p,name:v('name'),title:v('title'),greet:v('greet'),photo};r.querySelector('#pf_av').innerHTML=pfAvatarHTML(q,88);r.querySelector('#pf_av').classList.toggle('hasphoto',!!photo);const g=pfGreetName(q);r.querySelector('#pf_prev').innerHTML=g?`Home will say: <b>${esc(pfGreeting())}, ${esc(g)} 👋</b>`:'Home will say: <b>Welcome back! 👋</b>';r.querySelector('#pf_rm').hidden=!photo};
 t152Modal({title:'Your profile',width:620,ok:'Save profile',html:`<div class="pfedit"><div class="pfphoto"><div class="pfav" id="pf_av" aria-hidden="true"></div><label class="secondary small pfpick">${photo?'Change photo':'Add photo'}<input type="file" id="pf_file" accept="image/jpeg,image/png,image/webp" hidden></label><button type="button" class="secondary small" id="pf_rm">Remove photo</button></div>
 <div class="pffields"><div class="pfrow"><label class="field" style="flex:0 0 110px">Title<select id="pf_title">${PF_TITLES.map(t=>`<option value="${t}" ${t===p.title?'selected':''}>${t||'—'}</option>`).join('')}</select></label><label class="field" style="flex:1">Your name<input id="pf_name" value="${esc(p.name)}" placeholder="e.g. Pathik Kr Jana" autocomplete="name" maxlength="80"></label></div>
 <label class="field"><span>Greet me as <span class="muted" style="font-weight:400">(optional)</span></span><input id="pf_greet" value="${esc(p.greet)}" placeholder="${esc(pfGreetName({...p,greet:''})||'e.g. Pathik')}" maxlength="40"></label>
 <label class="field"><span>Designation <span class="muted" style="font-weight:400">(optional)</span></span><input id="pf_designation" value="${esc(p.designation)}" placeholder="e.g. Assistant Professor" maxlength="80"></label>
 <label class="field"><span>Department <span class="muted" style="font-weight:400">(optional)</span></span><input id="pf_department" value="${esc(p.department)}" placeholder="e.g. Department of Zoology" maxlength="100"></label>
 <label class="field"><span>Institution <span class="muted" style="font-weight:400">(optional)</span></span><input id="pf_institution" value="${esc(p.institution)}" placeholder="e.g. your college or university" maxlength="140"></label>
 <label class="pfcheck"><input type="checkbox" id="pf_ondocs" ${p.onDocs?'checked':''}> Put my name and institution on new title slides, exam papers and student quizzes</label>
 <p class="muted" id="pf_prev" style="margin:6px 0 0;font-size:13px"></p></div></div>
 <p class="muted" style="font-size:12.5px;margin:14px 0 0">Your profile stays in this browser, like the rest of your workspace. It is included in backup files, never sent anywhere, and the photo is reduced to a small square.</p>`,
 onOpen:r=>{prev(r);['name','title','greet'].forEach(k=>r.querySelector('#pf_'+k).addEventListener('input',()=>prev(r)));r.querySelector('#pf_title').addEventListener('change',()=>prev(r));
  r.querySelector('#pf_file').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';try{photo=await pfPhotoData(f);prev(r);r.querySelector('.pfpick').firstChild.textContent='Change photo'}catch(x){appAlert(x.message)}});
  r.querySelector('#pf_rm').addEventListener('click',()=>{photo='';prev(r);r.querySelector('.pfpick').firstChild.textContent='Add photo'});setTimeout(()=>r.querySelector('#pf_name').focus(),30)},
 onOk:r=>{const v=k=>r.querySelector('#pf_'+k).value.trim();Object.assign(p,{name:v('name'),title:PF_TITLES.includes(v('title'))?v('title'):'',greet:v('greet'),designation:v('designation'),department:v('department'),institution:v('institution'),photo,onDocs:r.querySelector('#pf_ondocs').checked});pf();save();pfRenderAvatar();if(current==='home')home();else if(current==='settings')settings();tToast&&tToast(p.name?'Profile saved.':'Profile cleared.')}})}
function pfClear(){appConfirm('Remove your name, photo and other profile details from this workspace?',{title:'Clear profile',ok:'Clear profile'}).then(ok=>{if(!ok)return;state.profile={};pf();save();pfRenderAvatar();if(current==='settings')settings();if(current==='home')home()})}
/* Home: greeting with the user's name */
/* Home: greeting by name and the profile line (a step of home()) */
function pfHomeGreeting(){try{const w=content.querySelector('.welcome'),h=w&&w.querySelector('h2'),p=pf(),g=pfGreetName(p),first=!state.welcomeDone;
 if(h){h.textContent=g?(first?`Welcome to FieldClass, ${g} 👋`:`${pfGreeting()}, ${g} 👋`):(first?'Welcome to FieldClass 👋':'Welcome back! 👋');
  if(!g){const pp=w.querySelector('p');pp&&pp.insertAdjacentHTML('beforeend',`<br><span style="font-size:13px"><a href="#" onclick="pfEdit();return false">Add your name and photo</a> to make this workspace yours.</span>`)}
  else{const who=[p.designation,p.department,p.institution].filter(Boolean).join(' · ');if(who){const pp=w.querySelector('p');pp&&pp.insertAdjacentHTML('beforebegin',`<div class="pfwho">${p.photo?`<span class="pfmini">${pfAvatarHTML(p,22)}</span>`:''}${esc(who)}</div>`)}}}}catch(e){console.warn('v1.55 home',e)}}
/* Settings: profile card at the top */
/* Settings: the profile card (a step of settings()) */
function pfSettingsCard(){const p=pf(),c=content.querySelector('.card'),nm=pfFull(p),who=[p.designation,p.department,p.institution].filter(Boolean).join(' · ');
 c&&c.insertAdjacentHTML('beforebegin',`<div class="card pfcard"><div class="pfav ${p.photo?'hasphoto':''}" aria-hidden="true">${pfAvatarHTML(p,64)}</div><div style="flex:1;min-width:0"><h3 class="paneltitle" style="margin:0">Your profile</h3><p class="muted" style="margin:4px 0 0;font-size:13.5px">${nm?`<b style="color:var(--text)">${esc(nm)}</b>${who?' · '+esc(who):''}`:'Add your name and photo: Home greets you by name, and new title slides, exam papers and quizzes can carry your name and institution.'}</p></div><div class="toolbar" style="margin:0"><button onclick="pfEdit()">${nm?'Edit profile':'＋ Add your profile'}</button>${nm||p.photo?'<button class="secondary" onclick="pfClear()">Clear</button>':''}</div></div>`)}
/* teaching outputs can carry the user's name and institution */
function pfDocsOn(){const p=pf();return p.onDocs&&!!p.name.trim()}
/* Title slides (a step of t154TitleSlide): add the name and institution from the profile */
function pfTitleSlide(s){try{if(pfDocsOn()){const p=pf(),line=[pfFull(p),p.designation].filter(Boolean).join(', '),inst=[p.department,p.institution].filter(Boolean).join(', ');const parts=String(s.text||s.body||'').split('\n').filter(Boolean),key=s.text!==undefined?'text':'body';
 if(key in s){if(line&&!parts.includes(line))parts.push(line);if(inst&&!parts.some(x=>x.includes(p.institution||'\u0000')))parts.push(inst);s[key]=parts.join('\n')}}}catch(e){}}
/* New exam draft (a step of tNewDraft): the institution from the profile */
function pfDraftInstitution(d){try{if(pfDocsOn()&&!d.institution){const p=pf();d.institution=[p.department,p.institution].filter(Boolean).join(', ')}}catch(e){}}
/* New quiz (a step of quizNew): fill in the institution from the profile */
function pfQuizInstitution(){try{if(pfDocsOn()){const p=pf(),v=[pfFull(p),p.department,p.institution].filter(Boolean).join(' · '),el=document.querySelector('#tf_institution');if(el&&!el.value)el.value=v}}catch(e){}}
/* draw the avatar now and after every restore */
try{pf();pfRenderAvatar()}catch(e){}


