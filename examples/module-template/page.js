/* the page */
const RTK={res:null};
function rtkPage(){content.innerHTML=`<div class="welcome"><div><h2>Research Toolkit</h2><p>Bootstrap confidence interval of a mean.</p></div></div><div class="card"><label class="field">Values<textarea id="rtkX" rows="4" placeholder="4.1, 5.0, 3.8"></textarea></label><label class="field">Random samples<input id="rtkN" type="number" value="1000" min="100"></label><div class="toolbar">${fcxBtn('rtkRun','Calculate','',{main:1})}</div><div id="rtkOut"></div></div>`;if(RTK.res)rtkShow()}
function rtkShow(){const r=RTK.res;document.getElementById('rtkOut').innerHTML=r.error?`<div class="notice">${esc(r.error)}</div>`:bioTable(['Values','Mean','95% interval'],[[r.n,fmt(r.mean),`${fmt(r.lo)} to ${fmt(r.hi)}`]])}
FCX.rtkRun=()=>{const x=parseNums('rtkX'),times=+document.getElementById('rtkN').value||1000;return fcAuto({out:'rtkOut',what:'Bootstrap',size:x.length*times,limit:200000,steps:function*(){return yield ['rtk-bootstrap',{x,times}]},done:r=>{RTK.res=r},render:rtkShow})};
/* the module */
fcModule({id:'research-toolkit',title:'Research Toolkit',engines:{RTK_ENGINES},pages:{toolkit:{title:'Research Toolkit',fn:'rtkPage',icon:'🧰',after:'meta',kw:'toolkit bootstrap resampling interval mean'}}});
