
function msNMDSAsync(D,k,opt,onProg){return new Promise(res=>{const st=msNmdsInit(D,k,opt);const tick=()=>{const t0=Date.now();let done=false;while(!done&&Date.now()-t0<60)done=msNmdsStep(st);if(onProg)onProg(st);if(done)res(msNmdsFinish(st));else setTimeout(tick,0)};setTimeout(tick,0)})}
