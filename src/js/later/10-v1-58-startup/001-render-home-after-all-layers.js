/* ===== v1.58: show Home again once every script layer has loaded =====
   On a slow computer the stored workspace can finish loading (bootStorage → render) before the
   later script layers of this file have been read. Home was then drawn by an earlier version of
   home() — without the profile greeting, the backup status or the recovery card — and stayed that
   way until the user moved to another page. Found by the automated feature tests (profile.spec). */
try{(function fcFinalRender(){
 const redo=()=>{try{if(!storageReady||current!=='home')return;if(['tModal','appMsg'].some(id=>{const m=document.getElementById(id);return m&&m.offsetParent!==null}))return;home();if(typeof pfRenderAvatar==='function')pfRenderAvatar();if(typeof fcBkStatus==='function')fcBkStatus()}catch(e){}};
 redo();
 // bootStorage may also finish after this point: it then renders with the final functions itself.
})()}catch(e){}
