/* ===================== v1.13 — install as an app, offline use, persistent storage ===================== */
var BRTD_APP_NAME='FieldClass',BRTD_SHORT='FieldClass',FC_FULL_NAME='FieldClass: Biology Research & Teaching';

function brtdDrawIcon(ctx,S,maskable){const L=FC_LOGO,small=S<36;ctx.save();ctx.scale(S/512,S/512);
 ctx.beginPath();if(maskable||!ctx.roundRect)ctx.rect(0,0,512,512);else ctx.roundRect(0,0,512,512,116);ctx.fillStyle=L.sky;ctx.fill();ctx.save();ctx.clip();
 ctx.fillStyle=L.field;ctx.fill(new Path2D(FC_LOGO_FIELD));ctx.restore();
 const z=maskable?.8:small?1.1:1;ctx.translate(256,256);ctx.scale(z,z);ctx.translate(-256,-256);
 ctx.lineCap='round';fcLogoShapes(small).forEach(p=>{const q=new Path2D(p.d);ctx.save();if(p.fly){ctx.translate(L.flyAt[0],L.flyAt[1]);ctx.rotate(L.flyAt[2]*Math.PI/180)}
  if(p.s){ctx.strokeStyle=p.s;ctx.lineWidth=p.w;ctx.stroke(q)}if(p.f){ctx.fillStyle=p.f;ctx.fill(q)}ctx.restore()});ctx.restore()}
function brtdIconCanvas(S,maskable){const c=document.createElement('canvas');c.width=c.height=S;brtdDrawIcon(c.getContext('2d'),S,maskable);return c}
async function brtdIconPNG(S,maskable){const b=await new Promise(r=>brtdIconCanvas(S,maskable).toBlob(r,'image/png'));return new Uint8Array(await b.arrayBuffer())}
async function brtdICO(sizes=[16,24,32,48,64,128,256]){const pngs=[];for(const s of sizes)pngs.push(await brtdIconPNG(s));const head=6+16*sizes.length,total=head+pngs.reduce((a,p)=>a+p.length,0),buf=new Uint8Array(total),dv=new DataView(buf.buffer);dv.setUint16(2,1,true);dv.setUint16(4,sizes.length,true);let off=head;
 sizes.forEach((s,i)=>{const e=6+16*i;buf[e]=s>=256?0:s;buf[e+1]=s>=256?0:s;dv.setUint16(e+4,1,true);dv.setUint16(e+6,32,true);dv.setUint32(e+8,pngs[i].length,true);dv.setUint32(e+12,off,true);buf.set(pngs[i],off);off+=pngs[i].length});return buf}
function brtdSetFavicon(){try{const l=document.querySelector('link[rel=icon]')||document.head.appendChild(Object.assign(document.createElement('link'),{rel:'icon'}));l.href=brtdIconCanvas(64).toDataURL('image/png')}catch(e){}}

/* ---------- where and how the app is running ---------- */
function brtdContext(){const p=location.protocol,localHost=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname),standalone=matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: window-controls-overlay)').matches||matchMedia('(display-mode: minimal-ui)').matches||navigator.standalone===true,
 brands=(navigator.userAgentData&&navigator.userAgentData.brands||[]).map(b=>b.brand).join(' '),ua=navigator.userAgent,browser=/Edg\//.test(ua)||/Microsoft Edge/.test(brands)?'Edge':/OPR\//.test(ua)?'Opera':/Firefox\//.test(ua)?'Firefox':/Chrome\//.test(ua)?'Chrome':/Safari\//.test(ua)?'Safari':'browser',
 os=/Windows/.test(ua)?'Windows':/Mac OS X/.test(ua)&&!/iPhone|iPad/.test(ua)?'macOS':/Android/.test(ua)?'Android':/iPhone|iPad|iPod/.test(ua)?'iOS':/Linux/.test(ua)?'Linux':'other',
 appWindow=standalone||(window.outerHeight>0&&window.outerHeight-window.innerHeight<60);
 return {file:p==='file:',web:p==='https:'||(p==='http:'&&localHost),insecureWeb:p==='http:'&&!localHost,standalone,appWindow,browser,os,url:location.href.split('#')[0]}}
/* v1.99: swState is 'none' (no sw.js at this address), 'installing', 'active', 'update' (a new version is ready), 'failed' or 'error: …' */
var BRTD_PWA={deferred:null,sw:null,swState:'none',installed:false,next:'',mine:false};
const upWebApp=()=>brtdContext().web&&!!BRTD_PWA.sw;
function brtdHeadLink(rel,href){if(document.querySelector(`link[rel="${rel}"]`))return;const l=document.createElement('link');l.rel=rel;l.href=href;document.head.appendChild(l)}
function brtdPwaBoot(){brtdSetFavicon();const c=brtdContext();if(!c.web||!('serviceWorker' in navigator))return;let SW;try{SW=navigator.serviceWorker}catch(e){/* refused in a locked window; before v2.3 the whole program stopped here */return}
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();BRTD_PWA.deferred=e;brtdInstallRefresh()});window.addEventListener('appinstalled',()=>{BRTD_PWA.installed=true;BRTD_PWA.deferred=null;tToast('Installed. Open it from the Start menu, dock or home screen.');brtdInstallRefresh()});
 let had=!!SW.controller;SW.addEventListener('controllerchange',()=>{if(!had){had=true;return}if(BRTD_PWA.mine){location.reload();return}
  /* another window changed to the new version: this one goes on with the old one until the user agrees, so that nothing open is lost */
  BRTD_PWA.swState='reload';brtdPwaChanged();fcToast('FieldClass was updated in another window. Load the new version here too.',{timeout:6e5,actions:[{label:'Load it',onClick:brtdPwaReload}]})});
 /* only when this page has loaded completely: the worker reads the same page again, and in Chromium both could wait for each other for ever (seen in private windows) */
 const start=()=>SW.register('sw.js',{updateViaCache:'none'}).then(reg=>{BRTD_PWA.sw=reg;brtdHeadLink('manifest','manifest.webmanifest');brtdHeadLink('apple-touch-icon','apple-touch-icon.png');
  if(reg.waiting&&SW.controller)brtdPwaReady();else BRTD_PWA.swState=reg.active?'active':'installing';
  const watch=w=>{if(!w)return;const first=!reg.active;w.addEventListener('statechange',()=>{if(w.state==='installed'&&!first)brtdPwaReady();else if(w.state==='activated'){if(BRTD_PWA.swState==='installing')BRTD_PWA.swState='active'}else if(w.state==='redundant'&&BRTD_PWA.swState!=='reload'){if(first)BRTD_PWA.swState='failed'}brtdPwaChanged()})};
  watch(reg.installing);reg.addEventListener('updatefound',()=>watch(reg.installing));brtdPwaChanged()}).catch(e=>{BRTD_PWA.swState=e.name==='TypeError'?'none':'error: '+e.message;brtdPwaChanged()});
 if(document.readyState==='complete')start();else window.addEventListener('load',()=>setTimeout(start,0),{once:true})}
function brtdPwaChanged(){brtdInstallRefresh();fcStep('upDraw')}
/* a new version is downloaded and waits: ask it for its number and say so once */
async function brtdPwaReady(){const w=BRTD_PWA.sw.waiting;if(!w)return;BRTD_PWA.swState='update';
 const v=await new Promise(r=>{const ch=new MessageChannel();ch.port1.onmessage=e=>r(String(e.data));w.postMessage('fc-version',[ch.port2]);setTimeout(()=>r(''),3000)});BRTD_PWA.next=/^[\d.]{1,12}$/.test(v)?v:'';brtdPwaChanged();
 if(current!=='update')fcToast(`FieldClass ${BRTD_PWA.next||'(new version)'} is ready to use.`.replace('FieldClass (new version)','A new version of FieldClass'),{timeout:20000,actions:[{label:'See Update & install',onClick:()=>go('update')}]})}
/* save everything and wait for it; false when it is not safe to load the page again */
async function brtdPwaSafe(){if(document.getElementById('tModal')||document.getElementById('appMsg')){fcToast('First save or close the form that is open.',{kind:'warn'});return false}
 const ok=save();await storageFlush();if(!ok||/failed/.test(storageEngine)&&!lsMirrorOK){appAlert('Your latest changes could not be saved in this browser. Download a backup first (Settings & Backup).','Not updated');return false}return true}
async function brtdPwaReload(){if(await brtdPwaSafe())location.reload()}
async function brtdPwaUpdate(){const w=BRTD_PWA.sw&&BRTD_PWA.sw.waiting;if(!w){brtdPwaReload();return}if(!await brtdPwaSafe())return;BRTD_PWA.mine=true;w.postMessage('fc-use-now')}
/* the menu of the installed icon opens a page: ./?page=stats */
function brtdPwaPage(search){const p=fcwaPage(search);if(p&&p!==current)go(p)}
function brtdPwaLaunch(){if(!brtdContext().web)return;brtdPwaPage(location.search);if(fcwaPage(location.search))try{history.replaceState(history.state,'',location.pathname)}catch(e){}
 if(window.launchQueue)window.launchQueue.setConsumer(l=>{if(l&&l.targetURL&&!document.getElementById('tModal')&&!document.getElementById('appMsg'))brtdPwaPage(new URL(l.targetURL).search)})}
/* the browser may refuse to show its question, or a phone may not add the icon, without telling the page: never leave the button silent (v1.99.1) */
async function brtdInstallPrompt(){const d=BRTD_PWA.deferred;BRTD_PWA.deferred=null;let o='';if(d)try{const a=d.prompt(),c=await (a&&typeof a.then==='function'?a:d.userChoice);o=(c&&c.outcome)||((await d.userChoice)||{}).outcome||''}catch(e){console.warn('Install',e);o=''}
 brtdInstallRefresh();if(o==='dismissed')return;if(o!=='accepted'){brtdInstallHelp();return}
 if(BRTD_PWA.installed)return;fcToast('FieldClass is being installed. On a phone this can take a minute; then look for its icon among your apps.',{timeout:15000});setTimeout(()=>{if(!BRTD_PWA.installed)fcToast('Is the FieldClass icon not there?',{timeout:60000,actions:[{label:'What to do',onClick:brtdInstallHelp}]})},BRTD_PWA.wait||60000)}
function brtdInstallHelp(){const c=brtdContext(),L=c.os==='Android'?['<b>Open this address in Chrome itself.</b> If you came from a link in WhatsApp, Gmail or another app, open the menu <b>⋮</b> and choose <b>Open in Chrome</b>. A private (incognito) tab cannot install apps.','In Chrome, open the menu <b>⋮</b> at the top right and tap <b>Install app</b> or <b>Add to Home screen</b>. If the menu says <b>Open FieldClass</b>, it is installed already.','<b>No icon appears?</b> Some phones, for example of Xiaomi, Vivo or Oppo, do not let Chrome add icons. In the settings of the phone open <b>Apps → Chrome → Permissions</b> (or <b>Other permissions</b>), allow <b>Home screen shortcuts</b>, and try again.']:['Use the install icon at the right end of the address bar, or the menu of the browser → <b>Install</b>.','A private window cannot install apps. If FieldClass is installed already, the menu offers to open it.'];
 return appDialog({title:'Install FieldClass from the menu of the browser',html:`<ol class="upsteps plain" style="white-space:normal">${L.map(x=>`<li>${x}</li>`).join('')}</ol><p class="muted" style="white-space:normal">You can also go on without installing: FieldClass works the same in the browser, and offline too.</p>`,buttons:[{label:'OK',value:true,primary:true}]})}
async function brtdPersist(){if(!(navigator.storage&&navigator.storage.persist)){appAlert('This browser does not support permanent storage requests.');return}const ok=await navigator.storage.persist();ok?appNotice('The browser will now keep your workspace data permanently (it will not clear it to free space).'):appAlert('The browser declined for now. Browsers grant this more readily for installed apps, bookmarked sites or frequently used pages — try again after installing the app. Regular backups remain the best protection.');brtdInstallRefresh()}

/* ---------- Windows desktop/Start-menu shortcut (app window, no tabs or address bar) ---------- */
function brtdShortcutScript(c,iconB64){const exe=c.browser==='Chrome'?'chrome.exe':'msedge.exe',bname=c.browser==='Chrome'?'Google Chrome':'Microsoft Edge',q=v=>String(v).replace(/'/g,"''"),path=decodeURIComponent(c.url.replace(/^file:\/\/\//,'')).replace(/\//g,'\\');
 /* A .cmd file that hands the rest of itself to PowerShell (no command-line length limit, no separate .ps1 to unblock). */
 const ps=`$ErrorActionPreference='Stop'
$exeName='${exe}'
$exe=$null
foreach($k in 'HKCU:','HKLM:'){ $p="$k\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\$exeName"; if(-not $exe -and (Test-Path $p)){ $v=(Get-ItemProperty $p).'(default)'; if($v -and (Test-Path $v)){ $exe=$v } } }
if(-not $exe){ foreach($d in @($env:ProgramFiles, \${env:ProgramFiles(x86)}, $env:LOCALAPPDATA)){ foreach($s in @('Microsoft\\Edge\\Application\\msedge.exe','Google\\Chrome\\Application\\chrome.exe')){ $f=Join-Path $d $s; if(-not $exe -and $s.EndsWith($exeName) -and (Test-Path $f)){ $exe=$f } } } }
if(-not $exe){ throw '${bname} was not found on this computer.' }
$appFile='${q(path)}'
if(-not (Test-Path -LiteralPath $appFile)){ Write-Host "Warning: the app file was not found at $appFile" -ForegroundColor Yellow }
$dir=Join-Path $env:LOCALAPPDATA 'FieldClass'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$ico=Join-Path $dir 'FieldClass.ico'
[IO.File]::WriteAllBytes($ico,[Convert]::FromBase64String('${iconB64}'))
$url='${q(c.url)}'
$sh=New-Object -ComObject WScript.Shell
$made=@()
foreach($folder in @([Environment]::GetFolderPath('Desktop'),[Environment]::GetFolderPath('Programs'))){
  $lnk=$sh.CreateShortcut((Join-Path $folder '${BRTD_SHORT}.lnk'))
  $lnk.TargetPath=$exe
  $lnk.Arguments='--app="'+$url+'"'
  $lnk.IconLocation="$ico,0"
  $lnk.Description='${q(BRTD_APP_NAME)} - opens in its own window'
  $lnk.WorkingDirectory=Split-Path $exe
  $lnk.Save()
  $made+=$lnk.FullName
}
$one=$false
try{
  Write-Host 'Opening ${BRTD_SHORT} once, to give the shortcuts the same taskbar icon as its window ...'
  Add-Type -TypeDefinition @'
${BRTD_LNK_CS}
'@
  Start-Process -FilePath $exe -ArgumentList ('--app="'+$url+'"')
  $id=$null
  for($n=0; $n -lt 40 -and -not $id; $n++){ Start-Sleep -Milliseconds 500; $id=[FcLnk]::Find('${BRTD_SHORT}') }
  if($id){ foreach($m in $made){ [FcLnk]::Set($m,$id) }; $one=$true }
}catch{ }
Write-Host ''
Write-Host 'Shortcuts created:' -ForegroundColor Green
$made | ForEach-Object { Write-Host ('  '+$_) }
Write-Host ''
if(-not $one){ Write-Host 'The taskbar may show two icons while ${BRTD_SHORT} is open. This does no harm.' -ForegroundColor Yellow }
Write-Host 'Open "${BRTD_SHORT}" from the desktop or Start menu. To pin it: close it, search for ${BRTD_SHORT} in the Start menu, right-click it and choose Pin to taskbar.'
`;
 const esc2=t=>t.replace(/\^/g,'^^').replace(/&/g,'^&').replace(/\|/g,'^|').replace(/</g,'^<').replace(/>/g,'^>').replace(/%/g,'%%');
 return ['@echo off','title Create shortcuts for '+BRTD_SHORT,'echo.','echo This creates "'+BRTD_SHORT+'" shortcuts on your desktop and in the Start menu.','echo They open the app in its own '+bname+' window. Nothing is downloaded or installed.','echo App file: '+esc2(path),'echo.',
  `powershell -NoProfile -ExecutionPolicy Bypass -Command "$t=[IO.File]::ReadAllText($env:BRTD_SELF);$i=$t.LastIndexOf('#'+'PS-START');Invoke-Expression $t.Substring($i)"`,
  'if errorlevel 1 (echo. & echo Something went wrong - see the message above.) else (echo Done.)','echo.','pause','exit /b','#PS-START',ps].join('\r\n').replace('@echo off','@echo off\r\nset "BRTD_SELF=%~f0"')}
/* v1.76: the window of FieldClass has an identity (AppUserModelID) that the browser gives it. The script reads it from the open window and
   writes it into the shortcuts, so that Windows shows the pinned shortcut and the open window as one icon. */
const BRTD_LNK_CS=`using System;using System.Text;using System.Runtime.InteropServices;
public static class FcLnk{
 [StructLayout(LayoutKind.Sequential,Pack=4)] public struct PK{public Guid f;public uint p;}
 [StructLayout(LayoutKind.Explicit,Size=24)] public struct PV{[FieldOffset(0)] public ushort vt;[FieldOffset(8)] public IntPtr p;}
 [ComImport,Guid("886D8EEB-8CF2-4446-8D02-CDBA1DBDCF99"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] public interface PS{void GetCount(out uint c);void GetAt(uint i,out PK k);void GetValue(ref PK k,out PV v);void SetValue(ref PK k,ref PV v);void Commit();}
 public delegate bool Each(IntPtr h,IntPtr l);
 [DllImport("shell32.dll",CharSet=CharSet.Unicode,PreserveSig=false)] static extern void SHGetPropertyStoreFromParsingName(string path,IntPtr bc,int flags,ref Guid iid,out PS ps);
 [DllImport("shell32.dll",PreserveSig=false)] static extern void SHGetPropertyStoreForWindow(IntPtr h,ref Guid iid,out PS ps);
 [DllImport("user32.dll")] static extern bool EnumWindows(Each e,IntPtr l);
 [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr h,StringBuilder s,int n);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetClassName(IntPtr h,StringBuilder s,int n);
 static PK Key(){PK k=new PK();k.f=new Guid("9F4C2855-9F79-4B39-A8D0-E1D42DE1D5F3");k.p=5;return k;}
 public static string Find(string title){string best=null;Guid g=typeof(PS).GUID;EnumWindows(delegate(IntPtr h,IntPtr l){try{if(!IsWindowVisible(h))return true;StringBuilder t=new StringBuilder(512),c=new StringBuilder(128);GetWindowText(h,t,512);GetClassName(h,c,128);string s=t.ToString();if(!c.ToString().StartsWith("Chrome_WidgetWin")||s.IndexOf(title)<0||s.EndsWith("Google Chrome")||s.EndsWith("Edge"))return true;PS p;SHGetPropertyStoreForWindow(h,ref g,out p);PK k=Key();PV v;p.GetValue(ref k,out v);if(v.vt==31&&v.p!=IntPtr.Zero){string id=Marshal.PtrToStringUni(v.p);if(best==null||id.Length>best.Length)best=id;}Marshal.ReleaseComObject(p);}catch(Exception){}return true;},IntPtr.Zero);return best;}
 public static void Set(string path,string id){Guid g=typeof(PS).GUID;PS s;SHGetPropertyStoreFromParsingName(path,IntPtr.Zero,2,ref g,out s);PK k=Key();PV v=new PV();v.vt=31;v.p=Marshal.StringToCoTaskMemUni(id);s.SetValue(ref k,ref v);s.Commit();Marshal.ReleaseComObject(s);Marshal.FreeCoTaskMem(v.p);}
}`;
/* v1.75: the steps are shown on the page as well as after the download, because Windows often blocks a downloaded script */
function brtdShortcutSteps(){return `<ol class="scsteps"><li>Open your <b>Downloads</b> folder and find <b>Create ${esc(BRTD_SHORT)} shortcut.cmd</b>.</li><li>Right-click it and choose <b>Properties</b>. At the bottom, tick <b>Unblock</b> and click <b>OK</b>. Windows blocks scripts that were downloaded; without this step it may say “These files can’t be opened”. If there is no <b>Unblock</b> box, go on.</li><li>Double-click the file. If Windows shows “Windows protected your PC”, click <b>More info → Run anyway</b>. FieldClass opens once by itself; this lets the pinned icon and the open window share one place on the taskbar.</li><li>Press a key when it says <b>Done</b>. Open <b>${esc(BRTD_SHORT)}</b> from the desktop or the Start menu. </li><li>To have it on the taskbar, close it, type <b>${esc(BRTD_SHORT)}</b> in the Start menu, right-click the result and choose <b>Pin to taskbar</b>. Do not pin it while it is open, because the taskbar then shows the logo of the browser. If you pinned an older shortcut, unpin it first.</li></ol><p class="muted">Unblock only the file that you made here yourself. It makes two shortcuts and their icon, and nothing else; you can read it in Notepad first.</p>`}
function brtdShortcutLine(c){return `${c.browser==='Chrome'?'chrome.exe':'msedge.exe'} --app="${c.url}"`}
async function brtdCopyLine(b){const t=brtdShortcutLine(brtdContext());try{await navigator.clipboard.writeText(t);b.textContent='Copied'}catch(e){const r=document.createRange();r.selectNodeContents(document.getElementById('scLine'));const g=getSelection();g.removeAllRanges();g.addRange(r);b.textContent='Selected: press Ctrl+C'}}
async function brtdMakeShortcut(){const c=brtdContext();if(c.os!=='Windows'){appAlert('The shortcut maker is for Windows. On a Mac, use Chrome’s menu → Cast, save and share → Create shortcut… and tick “Open as window”.');return}if(!c.file){appAlert('Open the app from its .html file on this computer first; the shortcut points to that file.');return}if(!['Edge','Chrome'].includes(c.browser)){appAlert('App windows need Microsoft Edge or Google Chrome. Open the app file in one of them and try again.');return}
 const ico=await brtdICO();let b64='';for(let i=0;i<ico.length;i+=32768)b64+=String.fromCharCode.apply(null,ico.subarray(i,i+32768));b64=btoa(b64);const cmd=brtdShortcutScript(c,b64);pdftSave(new Blob([cmd],{type:'application/octet-stream'}),'Create '+BRTD_SHORT+' shortcut.cmd','application/octet-stream');
 appDialog({title:'Almost done',html:`<div style="white-space:normal">${brtdShortcutSteps()}<p class="muted" style="font-size:13px">The shortcuts open <b>this file</b> in ${esc(c.browser)}: <code style="word-break:break-all">${esc(decodeURIComponent(c.url))}</code>. Your data stays exactly where it is. When you get a new version, save it over this same file (same name) so the shortcut keeps working.</p></div>`,buttons:[{label:'OK',value:true,primary:true}]})}

/* ---------- web package (for hosting on GitHub Pages, a college server, or localhost) ---------- */
async function brtdWebPackage(file){const html=new Uint8Array(await file.arrayBuffer()),text=new TextDecoder().decode(html);if(!text.includes('const APP_VERSION=')||!text.includes('fcwaWorker'))throw new Error('Choose the .html file of FieldClass 1.99 or later.');const ver=(text.match(/const APP_VERSION='([\d.]+)'/)||[])[1];if(!ver)throw new Error('The version of this file could not be read.');const enc=new TextEncoder(),sha=pdftHex(await crypto.subtle.digest('SHA-256',html));
 const files=[{name:'index.html',data:html},{name:'manifest.webmanifest',data:enc.encode(fcwaManifest())},{name:'sw.js',data:enc.encode(fcwaWorker(ver,sha))}];for(const [name,n,mask] of FCWA_ICONS)files.push({name,data:await brtdIconPNG(n,mask)});
 files.push({name:'README.txt',data:enc.encode(`${BRTD_APP_NAME} ${ver}: web package\r\n\r\nPut all these files together in one folder of a web host that uses HTTPS (for example GitHub Pages, or the web server of your college). Do not change index.html: FieldClass checks it before it is kept for offline use.\r\n\r\nOpen the address of the folder once while online. Then install it:\r\n- Chrome or Edge on a computer: the install icon in the address bar\r\n- Android: the menu of the browser > Install app\r\n- iPhone and iPad: Share > Add to Home Screen, then open it from the new icon\r\nAfter that it opens and works offline.\r\n\r\nPrivacy: the host only serves the app. The work is kept in the browser of each device and is never sent to the host.\r\n\r\nImportant: each web address, browser and device keeps its own work. A copy opened from a web address does not see the work of the copy that you open as a file. Move it with Settings & Backup > Download backup, and Restore backup in the other copy.\r\n\r\nChoose the address carefully: a browser keeps saved work for the whole address (college.edu), not for one folder of it. Use an address with nothing else on it, for example fieldclass.college.edu, and put only one copy of FieldClass there. Other pages of the same address could read, change or delete the work, and two copies in different folders share one workspace.\r\n\r\nTo update: make a new web package and replace all files of the folder. People who use it are asked before the new version is loaded.\r\n`)});
 pdftSave(pdftZip(files),`fieldclass-web-v${ver}.zip`,'application/zip');return files.length}
async function brtdWebPackageUI(input){const f=input.files[0];input.value='';if(!f)return;try{const n=await brtdWebPackage(f);appNotice(`Web package saved (${n} files) — see README.txt inside the ZIP.`)}catch(e){appAlert(e.message)}}

/* ---------- Settings card ---------- */
async function brtdInstallCardHTML(){const c=brtdContext();let pers=null,est=null;try{pers=navigator.storage&&navigator.storage.persisted?await navigator.storage.persisted():null;est=navigator.storage&&navigator.storage.estimate?await navigator.storage.estimate():null}catch(e){}
 const yes='<span style="color:var(--ok-strong);font-weight:600">✓',no='<span style="color:var(--warn-strong);font-weight:600">!',row=(k,v)=>`<tr><td style="white-space:nowrap;color:var(--text-2)">${k}</td><td style="white-space:normal">${v}</td></tr>`;
 const running=c.file?(c.appWindow?`${yes} Desktop app window</span> (local file in ${esc(c.browser)})`:`Local file in ${/^[AEIOU]/.test(c.browser)?'an':'a'} ${esc(c.browser)} tab`):c.web?(c.standalone?`${yes} Installed app</span> (${esc(location.host)})`:`Web page at ${esc(location.host)}`):esc(location.protocol);
 const offline=c.file?`${yes} Yes</span> — everything, including the PDF and Excel engines, is inside this one file; no internet connection is needed.`:c.web?({active:`${yes} Yes</span>: kept on this device for offline use.`,update:`${yes} Yes</span>: and a new version is ready (see New versions on this page).`,reload:`${yes} Yes</span>: the new version is used when you load this page again.`,installing:`${no} Not yet</span>: FieldClass is being stored on this device. Stay online for a moment.`,failed:`${no} No</span>: the files at this address do not belong together, or the download stopped. Try again later, or tell the person who looks after this address.`,none:`${no} No</span>: this address has only the page. For offline use and installation it needs all files of the web package (below).`}[BRTD_PWA.swState]||`${no} No</span>: ${esc(BRTD_PWA.swState)}`):`${no} Unknown</span>`;
 const stor=pers===null?'Not reported by this browser':pers?`${yes} Permanent</span> — the browser will not clear your workspace to free space.`:`${no} Best-effort</span> — under severe disk pressure the browser may clear site data. <button class="secondary small" data-onclick="brtdPersist()">Ask to keep data permanently</button>`;
 const used=est&&est.usage?` · ${pdftSize(est.usage)} used`:'';
 const winBox=c.os==='Windows'&&c.file&&['Edge','Chrome'].includes(c.browser)?`<div class="card" style="background:var(--surface-3);margin-top:12px"><h4 style="margin:0 0 6px;display:flex;align-items:center;gap:10px"><img src="${brtdIconCanvas(64).toDataURL()}" alt="" width="32" height="32" style="border-radius:7px"> Desktop app on this Windows computer</h4><p class="muted" style="font-size:13px;margin:0 0 10px">Creates <b>${BRTD_SHORT}</b> shortcuts on the desktop and in the Start menu. They open this file in its own ${esc(c.browser)} window — no tabs or address bar, with its own taskbar icon — and use the same saved data you see now. Works fully offline.</p><button data-onclick="brtdMakeShortcut()">Create desktop app shortcut…</button>${c.appWindow?' <span class="muted" style="font-size:12px">You are already in an app window.</span>':''}
<h5>After the download</h5>${brtdShortcutSteps()}<details><summary>If Windows still blocks the file: make the shortcut by hand</summary><ol class="scsteps"><li>Copy this line: <code id="scLine">${esc(brtdShortcutLine(c))}</code> <button type="button" class="secondary small" data-fcx="scCopy">Copy</button></li><li>Right-click an empty part of the desktop and choose <b>New → Shortcut</b>.</li><li>Paste the line, click <b>Next</b>, type <b>${esc(BRTD_SHORT)}</b> and click <b>Finish</b>. A shortcut made by hand has the logo of the browser.</li></ol></details><p class="muted">The shortcut always opens this one file: <code>${esc(decodeURIComponent(c.url.replace(/^file:\/\/\//,'')))}</code>. A copy in another folder opens in an ordinary browser tab and has its own saved work. So keep one <code>fieldclass.html</code>, and save each new version over it with the same name.</p></div>`:'';
 const pwaBox=c.web&&BRTD_PWA.sw?`<div class="card pwabox"><h4>📲 Install</h4>${c.standalone||BRTD_PWA.installed?'<p>Installed. Open it from the Start menu, dock or home screen.</p>':BRTD_PWA.deferred?`<button data-onclick="brtdInstallPrompt()">Install ${BRTD_SHORT}</button><p class="muted">It gets an icon and a window of its own. The work that you have in this browser stays with it.</p>${c.os==='Android'?`<p><button class="secondary small" data-onclick="brtdInstallHelp()">Nothing happens, or no icon?</button></p>`:''}`:c.os==='iOS'?'<p>In Safari, tap <b>Share → Add to Home Screen</b>, and then open FieldClass from the new icon.</p><p class="muted">On iPhone and iPad the installed app has a workspace of its own. If you have worked in Safari already, download a backup here and restore it in the installed app.</p>':c.browser==='Firefox'&&c.os!=='Android'?'<p>Firefox on a computer has no installation. Open this address in Chrome or Edge to install FieldClass. It works offline in Firefox too.</p>':c.os==='Android'?`<p>In Chrome, open the menu <b>⋮</b> and tap <b>Install app</b> or <b>Add to Home screen</b>.</p><p><button class="secondary small" data-onclick="brtdInstallHelp()">More help</button></p>`:'<p>Use the install icon at the right of the address bar, or the menu of the browser → <b>Install app</b> or <b>Install this site as an app</b>.</p>'}</div>`:'';
 return `<div class="card" id="installCard" style="margin-top:15px"><h3 class="paneltitle">💻 Install & offline use</h3><div class="tablewrap"><table><tbody>${row('Running as',running)}${row('Works offline',offline)}${row('Workspace storage',stor+used)}</tbody></table></div>${winBox}${pwaBox}
 <details style="margin-top:12px"><summary style="cursor:pointer;font-size:13px"><b>Put FieldClass on a web address (web package)</b></summary><p class="muted" style="font-size:13px">To install it as an app on Android, iPhone or a computer, it must be opened from a web address. Make a web package from your app file and put all its files on an HTTPS host (GitHub Pages or a college server). The host only serves the app’s code — your data stays in each device’s browser. Each device and address keeps its own data; move work between them with Backup and Restore.</p><p class="muted" style="font-size:13px"><b>Use an address with nothing else on it,</b> for example <i>fieldclass.college.edu</i>, and put only one copy of FieldClass there. All pages of one address can reach the work that a browser keeps for it, and two copies in different folders share one workspace.</p><label class="secondary" style="display:inline-block;padding:7px 12px;border:1px solid var(--line);border-radius:8px;cursor:pointer;background:var(--surface-2)">Choose app file and make web package…<input type="file" accept=".html,.htm,text/html" style="display:none" data-onchange="brtdWebPackageUI(this)"></label> <button class="secondary small" data-onclick="brtdICO().then(b=>pdftSave(new Blob([b],{type:'image/x-icon'}),'FieldClass.ico','image/x-icon'))">Download app icon (.ico)</button></details></div>`}
async function brtdInstallRefresh(){const el=document.getElementById('installCard');if(!el)return;const t=document.createElement('div');t.innerHTML=await brtdInstallCardHTML();el.replaceWith(t.firstElementChild)}
/* Settings: the install-as-an-app card (a step of settings()) */
function installSettingsCard(){const ph=document.createElement('div');ph.id='installCard';const anchor=document.getElementById('compPanel');if(anchor)anchor.before(ph);else content.appendChild(ph);brtdInstallRefresh()};
brtdPwaBoot();
