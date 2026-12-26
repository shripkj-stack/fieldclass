/*fc-engine:begin*/
/* the calculation: the mean of random samples drawn again and again (bootstrap). Pure: no page, no workspace */
function rtkBoot(x,times,seed){const n=x.length;if(n<2)return {error:'At least two values are needed.'};const R=mmRng(seed||1),m=new Float64Array(times);for(let b=0;b<times;b++){let s=0;for(let i=0;i<n;i++)s+=x[Math.floor(R()*n)];m[b]=s/n}m.sort();const q=p=>m[Math.min(times-1,Math.floor(p*times))];return {n,times,mean:x.reduce((a,b)=>a+b,0)/n,lo:q(.025),hi:q(.975)}}
const RTK_ENGINES={'rtk-bootstrap':{fn:['rtkBoot'],run:i=>rtkBoot(i.x,i.times,i.seed)}};
/*fc-engine:end*/
