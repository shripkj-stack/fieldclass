/*fc-engine:begin*/
/* v1.82 The timer of the top banner. A timer: {m:'down'|'up', run, at (when it started), acc (ms before that), total (ms)}. Pure functions. */
function ftEmpty(){return {m:'down',run:false,at:0,acc:0,total:0,snd:true}}
function ftClean(o){const n=(v,z)=>{v=+v;return Number.isFinite(v)&&v>=0?Math.min(v,z):0};if(!o||typeof o!=='object')return ftEmpty();return {m:o.m==='up'?'up':'down',run:!!o.run,at:n(o.at,9e15),acc:n(o.acc,36e7),total:n(o.total,36e6),snd:o.snd!==false,...(o.done?{done:true}:{})}}
function ftSpent(t,now){return Math.max(0,t.acc+(t.run?now-t.at:0))}
function ftOn(t){return t.m==='up'?t.run||t.acc>0:t.total>0}
/* the milliseconds to show: what is left, or what has passed */
function ftShow(t,now){return t.m==='up'?ftSpent(t,now):Math.max(0,t.total-ftSpent(t,now))}
function ftText(ms,up){const s=up?Math.floor(ms/1000):Math.ceil(ms/1000),h=Math.floor(s/3600),p=n=>String(n).padStart(2,'0');return (h?h+':':'')+p(Math.floor(s/60)%60)+':'+p(s%60)}
/*fc-engine:end*/
