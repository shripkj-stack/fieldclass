/* ===================== v1.77 — FieldClass open in two windows ===================== */
/* Saving combines both windows (001 and engine/1123). Here the user is told, in the window that received something, when
   that window is looked at again. The page is not redrawn by itself, because a form may be half filled in. */
const FC_TWOWIN={added:0,copies:0,any:false};
function fcWsTold(R){FC_TWOWIN.added+=R.added;FC_TWOWIN.copies+=R.copies;if(R.added||R.copies||R.foreign.some(k=>FC_WS[k]&&FC_WS[k].mine))FC_TWOWIN.any=true;fcTwoWinShow()}
function fcTwoWinShow(){const W=FC_TWOWIN;if(!W.any||document.visibilityState!=='visible'||!document.hasFocus())return;const a=W.added,c=W.copies;W.any=false;W.added=0;W.copies=0;
 fcToast(`FieldClass is open in another window. ${a?`${fcPl(a,'new record')} from there ${a===1?'is':'are'} now here too.`:'Changes made there are now here too.'}${c?` ${fcPl(c,'record')} had been changed in both windows: both versions are kept, and the other one is marked “from the other window”.`:''} Nothing was lost.`,{timeout:30000,actions:[{label:'Show on this page',onClick:()=>render()}]})}
window.addEventListener('focus',()=>setTimeout(fcTwoWinShow,400));
document.addEventListener('visibilitychange',fcTwoWinShow);
