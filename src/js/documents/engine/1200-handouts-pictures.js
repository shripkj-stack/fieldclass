/*fc-engine:begin*/
/* ===================== v1.86 — Document Studio: sheets, booklet, pictures on a page =====================
   Pure functions; the parts that need pdf-lib or the page are in documents/1200-handouts-pictures.js */
/* a matrix [a b c d e f] placed in front of another one (PDF: new = m × ctm) */
function pdftMul(m,n){return [m[0]*n[0]+m[1]*n[2],m[0]*n[1]+m[1]*n[3],m[2]*n[0]+m[3]*n[2],m[2]*n[1]+m[3]*n[3],m[4]*n[0]+m[5]*n[2]+n[4],m[4]*n[1]+m[5]*n[3]+n[5]]}
/* read the drawing instructions of a page (one string) and call fn(name, matrix) for every picture or form that is placed */
function pdftPlaced(s,m0,fn){const WS=' \n\r\t\f\0',DL='()<>[]{}/%',n=s.length,st=[];let i=0,m=m0,ops=[],name='';
 while(i<n){const c=s[i];if(WS.includes(c)){i++;continue}
  if(c==='%'){while(i<n&&s[i]!=='\n'&&s[i]!=='\r')i++;continue}
  if(c==='('){let d=1;i++;while(i<n&&d){if(s[i]==='\\')i++;else if(s[i]==='(')d++;else if(s[i]===')')d--;i++}continue}
  if(c==='<'&&s[i+1]!=='<'){while(i<n&&s[i]!=='>')i++;i++;continue}
  if(c==='/'){let j=i+1;while(j<n&&!WS.includes(s[j])&&!DL.includes(s[j]))j++;name=s.slice(i+1,j);i=j;continue}
  if(DL.includes(c)){i++;continue}
  let j=i;while(j<n&&!WS.includes(s[j])&&!DL.includes(s[j]))j++;const t=s.slice(i,j);i=j;
  if(/^[-+.\d]/.test(t)){ops.push(parseFloat(t)||0);if(ops.length>6)ops.shift();continue}
  if(t==='q')st.push(m);else if(t==='Q')m=st.pop()||m;else if(t==='cm'&&ops.length===6)m=pdftMul(ops,m);else if(t==='Do')fn(name,m);
  else if(t==='BI'){const r=/\sID\s/g;r.lastIndex=i;const a=r.exec(s);if(!a)return;const e=/\sEI(?=\s|$)/g;e.lastIndex=a.index+4;const b=e.exec(s);if(!b)return;i=b.index+3}
  ops=[]}}
/* undo the PNG and TIFF predictors of a Flate picture; bpp = bytes per pixel */
function pdftUnpredict(u,pred,w,bpp){const rb=w*bpp;if(pred<2)return u;if(pred===2){const o=u.slice();for(let y=0;y+rb<=o.length;y+=rb)for(let x=bpp;x<rb;x++)o[y+x]=(o[y+x]+o[y+x-bpp])&255;return o}
 const h=Math.floor(u.length/(rb+1)),o=new Uint8Array(h*rb);for(let y=0;y<h;y++){const f=u[y*(rb+1)],p=y*(rb+1)+1,q=y*rb;for(let x=0;x<rb;x++){const a=x>=bpp?o[q+x-bpp]:0,b=y?o[q+x-rb]:0,c=x>=bpp&&y?o[q+x-rb-bpp]:0;let v=0;if(f===1)v=a;else if(f===2)v=b;else if(f===3)v=(a+b)>>1;else if(f===4){const e=a+b-c,pa=Math.abs(e-a),pb=Math.abs(e-b),pc=Math.abs(e-c);v=pa<=pb&&pa<=pc?a:pb<=pc?b:c}o[q+x]=(u[p+x]+v)&255}}return o}
/* a JPEG without its camera data (rotation flag) and colour profile, so that a browser gives back the stored values; parts = number of colours */
function pdftJpegPlain(u){if(u[0]!==0xFF||u[1]!==0xD8)return null;const keep=[[0,2]];let i=2,parts=0;while(i+4<=u.length){if(u[i]!==0xFF)return null;const k=u[i+1];if(k===0xFF){i++;continue}if(k===0xDA){keep.push([i,u.length]);break}const len=(u[i+2]<<8)|u[i+3];if(k>=0xC0&&k<=0xCF&&![0xC4,0xC8,0xCC].includes(k))parts=u[i+9];if(k!==0xE1&&k!==0xE2)keep.push([i,i+2+len]);i+=2+len}
 if(!parts)return null;const o=new Uint8Array(keep.reduce((s,[a,b])=>s+b-a,0));let p=0;keep.forEach(([a,b])=>{o.set(u.subarray(a,b),p);p+=b-a});return {bytes:o,parts}}
/* the new size of a picture that is placed pw × ph points large, for a wanted sharpness */
function pdftPicSize(w,h,pw,ph,dpi){const k=Math.min(1,Math.max(pw*dpi/72/w,ph*dpi/72/h));return k>.95?{w,h}:{w:Math.max(1,Math.round(w*k)),h:Math.max(1,Math.round(h*k))}}
/* ---------- several pages on one sheet ---------- */
const PDFT_LAYOUTS=[['2','2 pages on a sheet'],['4','4 pages on a sheet'],['6','6 pages on a sheet'],['9','9 pages on a sheet'],['1n','1 page, with lines for notes below'],['2n','2 pages, with lines for notes'],['3n','3 pages, with lines for notes'],['book','Booklet: print on both sides, fold in the middle']];
/* order of the pages of a booklet: each side of a sheet takes two, −1 = empty */
function pdftBooklet(n){const N=Math.ceil(n/4)*4,o=[],g=i=>i<n?i:-1;for(let s=0;s<N/2;s++)o.push(s%2?[g(s),g(N-1-s)]:[g(N-1-s),g(s)]);return o}
/* where the pages and note lines stand on a sheet. paper [w,h] in points (portrait), ratio = width/height of the pages, head = room for a heading. Returns {W,H,cells:[{x,y,w,h,note}]}, y from the bottom */
function pdftSheet(kind,paper,ratio,head,cap){const m=34,g=14,[pw,ph]=paper,hd=head?24:0;if(kind==='book'){const W=ph,H=pw,b=17;return {W,H,cells:[0,1].map(i=>({x:i*W/2+b,y:b,w:W/2-2*b,h:H-2*b,note:null}))}}
 if(kind.endsWith('n')){const k=+kind[0],W=pw,H=ph,top=H-m-hd,ch=(top-m-(k-1)*g*1.6)/k;if(k===1){const iw=W-2*m,ih=Math.min(ch*.52,iw/ratio+cap);return {W,H,cells:[{x:m,y:top-ih,w:iw,h:ih,note:{x:m,y:m,w:iw,h:top-ih-m-12}}]}}
  const iw=(W-2*m)*.52;return {W,H,cells:Array.from({length:k},(_,i)=>{const y=top-ch-i*(ch+g*1.6);return {x:m,y,w:iw,h:ch,note:{x:m+iw+g,y,w:W-2*m-iw-g,h:ch}}})}}
 const k=+kind,grids={2:[[1,2],[2,1]],4:[[2,2]],6:[[2,3],[3,2]],9:[[3,3]]}[k];let best=null;[[pw,ph],[ph,pw]].forEach(([W,H])=>grids.forEach(([c,r])=>{const cw=(W-2*m-(c-1)*g)/c,ch=(H-2*m-hd-(r-1)*g)/r,s=Math.min(cw/ratio>ch-cap?(ch-cap)*ratio:cw,cw);if(!best||s>best.s*1.06)best={s,W,H,c,r,cw,ch}}));
 const {W,H,c,r,cw,ch}=best;return {W,H,cells:Array.from({length:c*r},(_,i)=>({x:m+(i%c)*(cw+g),y:H-m-hd-ch-Math.floor(i/c)*(ch+g),w:cw,h:ch,note:null}))}}
/* a page fitted into a cell, centred, with room for its number below it */
function pdftFit(cell,w,h,cap){const s=Math.min(cell.w/w,(cell.h-cap)/h),W=w*s,H=h*s;return {s,x:cell.x+(cell.w-W)/2,y:cell.note?cell.y+cell.h-H:cell.y+cap+(cell.h-cap-H)/2,w:W,h:H}}
/* the matrix that turns the visible box of a page (x,y,w,h) upright at 0,0 for a page rotation */
function pdftUpright(b,rot){const r=((rot%360)+360)%360;return r===90?{m:[0,-1,1,0,-b.y,b.x+b.w],w:b.h,h:b.w}:r===180?{m:[-1,0,0,-1,b.x+b.w,b.y+b.h],w:b.w,h:b.h}:r===270?{m:[0,1,-1,0,b.y+b.h,-b.x],w:b.h,h:b.w}:{m:[1,0,0,1,-b.x,-b.y],w:b.w,h:b.h}}
function pdftSheetsUI(b){const o=PDFT.one,O=PDFT.sheets||(PDFT.sheets={kind:'6',paper:'a4',border:true,num:true,head:'',pages:''}),S=(k,L)=>`<select id="pdftSh_${k}" data-onchange="pdftShSet('${k}',this.value)">${L.map(([v,l])=>`<option value="${v}" ${O[k]===v?'selected':''}>${l}</option>`).join('')}</select>`;
 b.innerHTML=`${pdftOneHeader()}${o.bytes&&o.pages?`<div class="card pdftc"><h3 class="paneltitle">Handouts and booklet</h3><p class="paneldesc">Puts several pages or slides on one sheet of paper, with lines for notes if you like. For slides, save them as a PDF first. Text stays text, so the print is sharp.</p><div class="formgrid"><label class="field">Layout${S('kind',PDFT_LAYOUTS)}</label><label class="field">Paper${S('paper',[['a4','A4'],['letter','US Letter'],['a3','A3'],['legal','Legal']])}</label>
<label class="field">Pages to use<input id="pdftSh_pages" value="${esc(O.pages)}" placeholder="all (e.g. 1-12)" data-oninput="pdftShSet('pages',this.value)"></label><label class="field">Heading on every sheet (optional, any language)<input id="pdftSh_head" value="${esc(O.head)}" placeholder="e.g. Zoology, Semester 3, Unit 2" data-oninput="pdftShSet('head',this.value)"></label></div>
<div class="pdftchk"><label><input type="checkbox" ${O.border?'checked':''} data-onchange="pdftShSet('border',this.checked)"> Frame around each page</label><label><input type="checkbox" ${O.num?'checked':''} data-onchange="pdftShSet('num',this.checked)"> Page number under each page</label></div>
<div class="toolbar"><button data-onclick="pdftSheetsRun()">Save handout</button><button class="secondary" data-onclick="pdftPeek(pdftSheetsRun)">👁 Preview first</button></div><div id="pdftSheetsOut"></div><p class="muted pdfts">Booklet: print on both sides and choose “flip on short edge”. Then fold the pile in the middle. Heading, frames and numbers are not added to a booklet. Links and comments of the original are not carried into the sheets; filled-in form fields are.</p></div>`:'<div id="pdftSheetsOut"></div>'}`}
/*fc-engine:end*/
