/*fc-engine:begin*/
/* v1.99 FieldClass as an installable web app: the manifest and the offline worker (sw.js). Pure text, made in one place: the web package
   in Update & install and tools/pwa.mjs (the folder for a web address) both use these functions. */
const FCWA_ICONS=[['icon-192.png',192,false],['icon-512.png',512,false],['icon-maskable-512.png',512,true],['apple-touch-icon.png',180,true]];
/* pages that the menu of the installed icon can open; only these names are accepted from the address */
const FCWA_PAGES=[['stats','Statistics Lab'],['biology','Biology Toolkit'],['data','Data Laboratory'],['teaching','Teaching Studio']];
function fcwaPage(search){const m=/^\?page=([a-z]+)$/.exec(String(search||''));return m&&FCWA_PAGES.some(p=>p[0]===m[1])?m[1]:''}
/* No "id": it would be read from the root of the address, so two apps of one address (user.github.io) could be taken for the same one.
   Without it, start_url (the folder) is the identity. Never change start_url: an installed app would become a second one. */
function fcwaManifest(shots){return JSON.stringify({name:'FieldClass: Biology Research & Teaching',short_name:'FieldClass',lang:'en',dir:'ltr',
 description:'A free workspace for biology research and teaching: statistics, ecology tools, meta-analysis, teaching studio and PDF tools. Works offline; your data stay on your device.',
 start_url:'./',scope:'./',display:'standalone',launch_handler:{client_mode:'focus-existing'},background_color:'#f4f7fb',theme_color:'#14243b',categories:['education','productivity','utilities'],
 icons:FCWA_ICONS.slice(0,3).map(([src,n,mask])=>({src,sizes:`${n}x${n}`,type:'image/png',purpose:mask?'maskable':'any'})),
 shortcuts:FCWA_PAGES.map(([p,name])=>({name,url:`./?page=${p}`,icons:[{src:'icon-192.png',sizes:'192x192',type:'image/png'}]})),
 ...(shots&&shots.length?{screenshots:shots}:{})},null,1)}
/* sha: SHA-256 (hex) of index.html. The worker keeps only a page with this check sum, so a half-finished upload, or an old copy from a
   cache on the way, is never kept as the new version. A new version waits until the user agrees or all windows are closed. */
function fcwaWorker(version,sha){return `/* FieldClass ${version}: keeps the app for offline use. Made by FieldClass; do not edit. Replace it together with index.html. */
'use strict';
const VERSION='${version}',SHA='${sha}';
const SCOPE=self.registration.scope,MINE='fieldclass '+SCOPE+' ',CACHE=MINE+VERSION+' '+SHA.slice(0,12);
const FILES=${JSON.stringify(['manifest.webmanifest',...FCWA_ICONS.map(i=>i[0])])};
const url=f=>new URL(f,SCOPE).href,get=f=>fetch(url(f),{cache:'no-cache',credentials:'same-origin'});
async function page(){
 const r=await get('./');if(!r.ok)throw new Error('index.html: '+r.status);
 const b=await r.arrayBuffer(),h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
 if(h!==SHA)throw new Error('index.html is not version '+VERSION+' as released');
 return new Response(b,{headers:{'Content-Type':'text/html; charset=utf-8'}});
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const p=await page(),c=await caches.open(CACHE);
 try{await c.put(url('./'),p);
  for(const f of FILES){const r=await get(f);if(!r.ok)throw new Error(f+': '+r.status);await c.put(url(f),r)}
 }catch(x){await caches.delete(CACHE);throw x}
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys()){
  if(k===CACHE)continue;
  /* older versions of this copy only: another copy of FieldClass may live in another folder of the same address */
  if(k.startsWith(MINE)||(k.startsWith('brtd-')&&await (await caches.open(k)).match(url('index.html'))))await caches.delete(k);
 }
 await self.clients.claim();
})()));
self.addEventListener('message',e=>{
 if(e.data==='fc-use-now')self.skipWaiting();
 if(e.data==='fc-version'&&e.ports[0])e.ports[0].postMessage(VERSION);
});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET'||!u.href.startsWith(SCOPE))return;
 const f=u.href.slice(SCOPE.length).split(/[?#]/)[0],app=f===''||f==='index.html';
 if(!app&&!FILES.includes(f))return;
 e.respondWith(caches.open(CACHE).then(c=>c.match(url(app?'./':f))).then(hit=>hit||fetch(r)));
});
`}
/*fc-engine:end*/
