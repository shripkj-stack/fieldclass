/*fc-engine:begin*/
/* v1.82 Blackboard: what is written on the pages, as lines and shapes on a page of 1600 x 900. Items are never changed, only replaced, so that undo can keep old pages. Pure functions. */
const BD_BOARDS={green:['Green board','#1F4A39'],black:['Blackboard','#171A1F'],blue:['Blue board','#1D3557'],white:['Whiteboard','#FFFFFF'],cream:['Cream paper','#FFF9E8']};
const BD_PATS=[['none','Plain'],['lines','Lines'],['grid','Squares'],['dots','Dots'],['graph','Graph paper'],['axes','Axes in the middle']];
/* the same eight colours for dark and for light boards: a white line becomes black on a whiteboard */
const BD_COL={names:['White or black','Yellow or brown','Pink or red','Blue','Green','Orange','Violet','Grey'],dark:['#FFFFFF','#FFE066','#FF9EAA','#7CC4FF','#8CE99A','#FFB870','#D0B3FF','#B8C4CE'],light:['#111827','#8A5A00','#C81E4A','#1D4ED8','#15803D','#C2410C','#7E22CE','#5B6675']};
const BD_SHAPES=[['line','Line'],['arrow','Arrow'],['both','Double arrow'],['rect','Rectangle'],['oval','Circle or oval'],['tri','Triangle'],['axes','Axes of a graph'],['table','Table']];
const BD_W=[3,6,11,20],BD_TS=[34,48,68,96];
function bdDark(bg){return bg!=='white'&&bg!=='cream'}
function bdColour(c,bg){return typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)?c:(bdDark(bg)?BD_COL.dark:BD_COL.light)[c]||(bdDark(bg)?'#FFFFFF':'#111827')}
let BD_N=0;
function bdPage(o={}){return {id:'p'+Date.now().toString(36)+(++BD_N).toString(36),bg:o.bg||'green',pat:o.pat||'none',it:[],...(o.im?{im:o.im}:{}),...(o.pg?{pg:o.pg}:{}),...(o.pw?{pw:o.pw,ph:o.ph}:{}),...(o.t?{t:o.t}:{})}}
/* a board from a file: only known things with values of the right kind */
function bdClean(b){const N=(v,d=0,a=-5000,z=5000)=>{v=+v;return Number.isFinite(v)?Math.max(a,Math.min(z,v)):d},C=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)?c:Math.round(N(c,0,0,7)),F=f=>typeof f==='string'&&/^[\w-]{1,60}$/.test(f)?f:'';
 const item=i=>{if(!i||typeof i!=='object')return null;if((i.k==='pen'||i.k==='mark')&&Array.isArray(i.p)){const p=i.p.slice(0,40000).map(v=>Math.round(N(v)*10)/10);if(p.length%2)p.pop();if(p.length<2)return null;const o={k:i.k,c:C(i.c),w:N(i.w,6,1,200),p};if(Array.isArray(i.q)&&i.q.length===p.length/2)o.q=i.q.map(v=>Math.round(N(v,50,0,100)));return o}
  if(i.k==='shape'&&BD_SHAPES.some(s=>s[0]===i.s))return {k:'shape',s:i.s,c:C(i.c),w:N(i.w,6,1,200),x1:N(i.x1),y1:N(i.y1),x2:N(i.x2),y2:N(i.y2),...(i.f?{f:1}:{}),...(i.d?{d:1}:{}),...(i.s==='table'?{r:Math.round(N(i.r,3,1,20)),n:Math.round(N(i.n,3,1,20))}:{})};
  if(i.k==='text'&&String(i.t||'').trim())return {k:'text',c:C(i.c),s:N(i.s,48,8,400),x:N(i.x),y:N(i.y),w:N(i.w,100,1),h:N(i.h,50,1),t:String(i.t).slice(0,5000),...(N(i.b,0,0,1600)>0?{b:N(i.b,0,20,1600)}:{})};
  if(i.k==='img'&&F(i.id))return {k:'img',id:F(i.id),x:N(i.x),y:N(i.y),w:N(i.w,100,1),h:N(i.h,100,1)};return null};
 const T=new Map(),tab=t=>{if(!t||typeof t!=='object'||!F(t.id))return null;if(!T.has(t.id))T.set(t.id,{id:t.id,n:String(t.n||'PDF').slice(0,120),s:t.s?1:0});return T.get(t.id)};
 const P=(Array.isArray(b&&b.pages)?b.pages:[]).filter(p=>p&&typeof p==='object').slice(0,BD_MAX).map(p=>({...bdPage({bg:Object.hasOwn(BD_BOARDS,String(p.bg))?p.bg:'green',pat:BD_PATS.some(x=>x[0]===p.pat)?p.pat:'none'}),...(F(p.im)?{im:F(p.im)}:{}),...(F(p.im)&&+p.pg>0?{pg:Math.round(N(p.pg,1,1))}:{}),...(F(p.im)&&(+p.pg>0||+p.pw>0)?{pw:N(p.pw,595,1),ph:N(p.ph,842,1)}:{}),...(tab(p.t)?{t:tab(p.t)}:{}),it:(Array.isArray(p.it)?p.it:[]).slice(0,20000).map(item).filter(Boolean)}));return P.length?bdSorted(P):[bdPage()]}
function bdFiles(pages){const s=new Set();pages.forEach(p=>{if(p.im)s.add(p.im);p.it.forEach(i=>{if(i.k==='img')s.add(i.id)})});return [...s]}
/* v1.85 tabs: a page with t={id,n:name,s:scroll} belongs to the tab of a PDF, the others to the board. The pages of a tab stand together. */
const BD_MAX=2000,BD_GAP=26,BD_STEPY=900+BD_GAP;
const bdTid=p=>p&&p.t?p.t.id:'';
function bdSorted(P){const G=new Map();P.forEach(p=>{const k=bdTid(p);if(!G.has(k))G.set(k,[]);G.get(k).push(p)});return [...G.values()].flat()}
function bdTabsOf(P){const L=[];P.forEach((p,i)=>{const k=bdTid(p),l=L[L.length-1];if(l&&l.id===k)l.c++;else L.push({id:k,n:k?p.t.n:'Board',s:!!(k&&p.t.s),a:i,c:1})});return L}
/* the first page and the number of pages of the tab that page i is in */
function bdRange(P,i){const k=bdTid(P[i]);let a=i,z=i;while(a>0&&bdTid(P[a-1])===k)a--;while(z<P.length-1&&bdTid(P[z+1])===k)z++;return {a,c:z-a+1}}
/* new pages go after page i, but never between two pages of the same PDF */
function bdAfter(P,i){let j=i;while(j+1<P.length&&P[j].pg&&P[j+1].im===P[j].im&&bdTid(P[j+1])===bdTid(P[j]))j++;return j+1}
/* "1-3, 8" → [1,2,3,8]; an error is a text */
function bdPick(t,n){t=String(t||'').trim();if(!t)return Array.from({length:n},(_,i)=>i+1);const o=[];for(const s of t.split(/[,;\s]+(?![-–])/).filter(Boolean)){const m=/^(\d+)(?:\s*[-–]\s*(\d+))?$/.exec(s.trim());if(!m)return 'Write the pages like this: 1-5, 8';const a=+m[1],z=m[2]?+m[2]:a;if(a<1||z>n||a>z)return `This PDF has pages 1 to ${n}.`;for(let k=a;k<=z;k++)if(!o.includes(k))o.push(k)}return o}
/* ---------- geometry ---------- */
const BD_BOX=new WeakMap();
function bdBox(i){let b=BD_BOX.get(i);if(b)return b;if(i.p){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let k=0;k<i.p.length;k+=2){x0=Math.min(x0,i.p[k]);x1=Math.max(x1,i.p[k]);y0=Math.min(y0,i.p[k+1]);y1=Math.max(y1,i.p[k+1])}const h=i.w/2;b={x:x0-h,y:y0-h,w:x1-x0+i.w,h:y1-y0+i.w}}else if(i.k==='shape')b={x:Math.min(i.x1,i.x2)-i.w/2,y:Math.min(i.y1,i.y2)-i.w/2,w:Math.abs(i.x2-i.x1)+i.w,h:Math.abs(i.y2-i.y1)+i.w};else b={x:i.x,y:i.y,w:i.w,h:i.h};BD_BOX.set(i,b);return b}
function bdUnion(L){const B=L.map(bdBox),x=fcMin(B.map(b=>b.x)),y=fcMin(B.map(b=>b.y));return {x,y,w:fcMax(B.map(b=>b.x+b.w))-x,h:fcMax(B.map(b=>b.y+b.h))-y}}
function bdSegDist(px,py,x1,y1,x2,y2){const dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((px-x1)*dx+(py-y1)*dy)/l)):0;return Math.hypot(px-x1-t*dx,py-y1-t*dy)}
function bdEdges(i){const {x1,y1,x2,y2}=i;if(['line','arrow','both'].includes(i.s))return [[x1,y1,x2,y2]];if(i.s==='tri')return [[(x1+x2)/2,y1,x2,y2],[x2,y2,x1,y2],[x1,y2,(x1+x2)/2,y1]];if(i.s==='axes')return [[x1,y1,x1,y2],[x1,y2,x2,y2]];if(i.s==='oval'){const o=[],a=Math.abs(x2-x1)/2,b=Math.abs(y2-y1)/2,cx=(x1+x2)/2,cy=(y1+y2)/2;for(let k=0;k<32;k++){const t=k*Math.PI/16,u=t+Math.PI/16;o.push([cx+a*Math.cos(t),cy+b*Math.sin(t),cx+a*Math.cos(u),cy+b*Math.sin(u)])}return o}
 const o=[[x1,y1,x2,y1],[x2,y1,x2,y2],[x2,y2,x1,y2],[x1,y2,x1,y1]];if(i.s==='table'){for(let k=1;k<i.r;k++){const y=y1+(y2-y1)*k/i.r;o.push([x1,y,x2,y])}for(let k=1;k<i.n;k++){const x=x1+(x2-x1)*k/i.n;o.push([x,y1,x,y2])}}return o}
/* does a point (with some room r) touch this thing? */
/* The runs of one line ({t, m}: m = raised or lowered) broken into lines of at most b wide. A word stays whole, also H~2~O, unless it is wider than b. wd(run) = width */
function bdWrap(R,b,wd){const W=[];let w=[];R.forEach(r=>{(r.m?[r.t]:r.t.split(/(?<= )(?! )/)).forEach(t=>{w.push(r.m?{t,m:r.m}:{t});if(!r.m&&t.endsWith(' ')){W.push(w);w=[]}})});if(w.length)W.push(w);
 const len=L=>L.reduce((a,q)=>a+wd(q),0),bare=L=>L.map((q,k)=>k===L.length-1&&!q.m?{...q,t:q.t.trimEnd()}:q),out=[];let L=[],n=0;
 for(const v of W){const z=len(bare(v));if(L.length&&n+z>b){out.push(L);L=[];n=0}if(z>b){for(const q of v)for(const c of q.m?[q.t]:q.t){const r={...q,t:c},k=wd(r);if(L.length&&n+k>b&&c!==' '){out.push(L);L=[];n=0}const p=L[L.length-1];if(p&&!p.m&&!r.m)p.t+=c;else L.push(r);n+=k}}else{L=L.concat(v);n+=len(v)}}
 out.push(L);return out}
/* Pages that were opened, put into an earlier state of the board: after the page prev, or as a new tab at the end. only: they replace the empty first page */
function bdJoin(L,P,prev,only){if(only){const K=L.filter(p=>p.it.length||p.im);return [...K,...P]}const k=prev?L.findIndex(p=>p.id===prev):-1;if(k>=0)return [...L.slice(0,k+1),...P,...L.slice(k+1)];const t=bdTid(P[0]);let at=L.length;const same=L.map(bdTid).lastIndexOf(t);if(same>=0)at=same+1;else if(!t)at=0;return [...L.slice(0,at),...P,...L.slice(at)]}
function bdHit(i,x,y,r){const b=bdBox(i);if(x<b.x-r||y<b.y-r||x>b.x+b.w+r||y>b.y+b.h+r)return false;if(i.p){const p=i.p,m=r+i.w/2;if(p.length===2)return Math.hypot(x-p[0],y-p[1])<=m;for(let k=0;k+3<p.length;k+=2)if(bdSegDist(x,y,p[k],p[k+1],p[k+2],p[k+3])<=m)return true;return false}if(i.k==='shape')return !!i.f||bdEdges(i).some(e=>bdSegDist(x,y,...e)<=r+i.w/2);return true}
function bdTop(items,x,y,r){for(let k=items.length-1;k>=0;k--)if(bdHit(items[k],x,y,r))return k;return -1}
function bdMove(i,dx,dy){const R=v=>Math.round(v*10)/10;if(i.p)return {...i,p:i.p.map((v,k)=>R(v+(k%2?dy:dx)))};if(i.k==='shape')return {...i,x1:R(i.x1+dx),x2:R(i.x2+dx),y1:R(i.y1+dy),y2:R(i.y2+dy)};return {...i,x:R(i.x+dx),y:R(i.y+dy)}}
function bdScale(i,ox,oy,k){const X=v=>Math.round((ox+(v-ox)*k)*10)/10,Y=v=>Math.round((oy+(v-oy)*k)*10)/10,W=Math.max(1,+(i.w*k).toFixed(1));if(i.p)return {...i,w:W,p:i.p.map((v,q)=>q%2?Y(v):X(v))};if(i.k==='shape')return {...i,w:W,x1:X(i.x1),x2:X(i.x2),y1:Y(i.y1),y2:Y(i.y2)};return {...i,x:X(i.x),y:Y(i.y),w:+(i.w*k).toFixed(1),h:+(i.h*k).toFixed(1),...(i.s?{s:+(i.s*k).toFixed(1)}:{}),...(i.b?{b:+(i.b*k).toFixed(1)}:{})}}
/* the eraser went from a to b: cuts pieces out of lines (or takes whole things); returns the same list if nothing was touched */
function bdErase(items,x1,y1,x2,y2,r,whole){let hit=false;const out=[];items.forEach(i=>{if(i.k==='img'){out.push(i);return}const b=bdBox(i),m=r+4;if(Math.max(x1,x2)<b.x-m||Math.min(x1,x2)>b.x+b.w+m||Math.max(y1,y2)<b.y-m||Math.min(y1,y2)>b.y+b.h+m){out.push(i);return}
  if(i.p&&!whole){const p=i.p,m2=r+i.w/2,parts=[];let cur=[],cq=[],cut=false;const add=(x,y,q)=>{if(bdSegDist(x,y,x1,y1,x2,y2)<=m2){cut=true;if(cur.length)parts.push([cur,cq]);cur=[];cq=[]}else{cur.push(Math.round(x*10)/10,Math.round(y*10)/10);if(i.q)cq.push(q)}};add(p[0],p[1],i.q&&i.q[0]);for(let k=2;k<p.length;k+=2){const dx=p[k]-p[k-2],dy=p[k+1]-p[k-1],n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/5)),near=n===1||bdSegDist((p[k]+p[k-2])/2,(p[k+1]+p[k-1])/2,x1,y1,x2,y2)<=m2+Math.hypot(dx,dy)/2;if(near)for(let s=1;s<n;s++)add(p[k-2]+dx*s/n,p[k-1]+dy*s/n,i.q&&i.q[k/2]);add(p[k],p[k+1],i.q&&i.q[k/2])}if(cur.length)parts.push([cur,cq]);if(!cut){out.push(i);return}hit=true;parts.forEach(([c,q])=>{if(c.length>=4)out.push({...i,p:c,...(i.q?{q}:{})})});return}
  const n=Math.max(1,Math.ceil(Math.hypot(x2-x1,y2-y1)/6));let t=false;if(i.k!=='text'||whole)for(let s=0;s<=n&&!t;s++)t=bdHit(i.f?{...i,f:0}:i,x1+(x2-x1)*s/n,y1+(y2-y1)*s/n,r);if(t)hit=true;else out.push(i)});return hit?out:items}
/* straight lines: level, upright or at 45 degrees, equal sides for boxes */
function bdSquare(s,x1,y1,x2,y2){const dx=x2-x1,dy=y2-y1;if(['line','arrow','both'].includes(s)){const a=Math.round(Math.atan2(dy,dx)/(Math.PI/12))*Math.PI/12,l=Math.hypot(dx,dy);return [x1+l*Math.cos(a),y1+l*Math.sin(a)]}const m=Math.max(Math.abs(dx),Math.abs(dy));return [x1+m*(dx<0?-1:1),y1+m*(dy<0?-1:1)]}
/* v1.84 the trail of the pointer: points {x,y,t,d (pressed),s (stroke)}; the age makes it thin. Gives closed outlines, one for each stroke. */
const BD_LIFE=[380,1900];
function bdTrail(L,now,w){const out=[];let last=null;let cur=[];const S1=L.length?L[L.length-1].s:0;const end=()=>{if(cur.length>1){if(last!==S1)cur.forEach((p,i)=>{p.r*=Math.min(1,(cur.length-i)/6)});const a=[],b=[];cur.forEach((p,i)=>{const q=cur[Math.max(0,i-1)],n=cur[Math.min(cur.length-1,i+1)],l=Math.hypot(n.x-q.x,n.y-q.y)||1,h=p.r/2,nx=-(n.y-q.y)/l*h,ny=(n.x-q.x)/l*h;a.push([p.x+nx,p.y+ny]);b.push([p.x-nx,p.y-ny])});out.push(a.concat(b.reverse()))}cur=[]};
 L.forEach(p=>{const k=1-(now-p.t)/BD_LIFE[p.d?1:0];if(k<=0||(last!==null&&p.s!==last)){end();if(k<=0){last=null;return}}last=p.s;cur.push({x:p.x,y:p.y,r:w*(p.d?Math.min(1,k*2.2):k)})});end();return out}
/* a stroke that is nearly a straight line or a closed round becomes a neat one; anything else (letters) stays: null */
function bdNeat(i){const p=i.p,n=p.length/2;if(!p||n<6)return null;const X=k=>p[2*k],Y=k=>p[2*k+1],ch=Math.hypot(X(n-1)-X(0),Y(n-1)-Y(0));let len=0,dev=0,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let k=0;k<n;k++){if(k)len+=Math.hypot(X(k)-X(k-1),Y(k)-Y(k-1));dev=Math.max(dev,bdSegDist(X(k),Y(k),X(0),Y(0),X(n-1),Y(n-1)));x0=Math.min(x0,X(k));x1=Math.max(x1,X(k));y0=Math.min(y0,Y(k));y1=Math.max(y1,Y(k))}
 if(ch>70&&dev<ch*.09&&len<ch*1.25){const a=Math.atan2(Y(n-1)-Y(0),X(n-1)-X(0)),g=Math.round(a/(Math.PI/2))*Math.PI/2,l=Math.abs(a-g)<.06;return {...i,p:[X(0),Y(0),l&&Math.abs(Math.cos(g))<.5?X(0):X(n-1),l&&Math.abs(Math.sin(g))<.5?Y(0):Y(n-1)],...(i.q?{q:[60,60]}:{})}}
 const a=(x1-x0)/2,b=(y1-y0)/2,cx=(x0+x1)/2,cy=(y0+y1)/2;if(i.k!=='pen'||a<35||b<35||ch>len*.2)return null;let e=0;for(let k=0;k<n;k++)e+=Math.abs(Math.hypot((X(k)-cx)/a,(Y(k)-cy)/b)-1);if(e/n>.13)return null;const r=Math.abs(a-b)<.16*Math.max(a,b)?(a+b)/2:0,R=v=>Math.round(v*10)/10;return {k:'shape',s:'oval',c:i.c,w:i.w,x1:R(cx-(r||a)),y1:R(cy-(r||b)),x2:R(cx+(r||a)),y2:R(cy+(r||b))}}
/*fc-engine:end*/
