/*fc-engine:begin*/
/* ===================== v1.95 — Document Studio: black out text, and passwords =====================
   Pure functions (no page). The parts that need pdf-lib or the page are in documents/1211-black-out-and-passwords.js */
/* ---------- words on a page ----------
   items: [{s, x, y, ux, uy, vx, vy, w, h, eol, rtl, font}] — text s starts at x, y; (ux, uy) is the direction of writing, (vx, vy) the direction up, w and h the length and the height */
function pdftTextItems(tc){return tc.items.filter(i=>typeof i.str==='string').map(i=>{const [a,b,c,d,x,y]=i.transform,p=Math.hypot(a,b)||1,q=Math.hypot(c,d)||1;return {s:i.str,x,y,ux:a/p,uy:b/p,vx:c/q,vy:d/q,w:i.width,h:q,eol:!!i.hasEOL,rtl:i.dir==='rtl',font:(tc.styles[i.fontName]||{}).fontFamily||'sans-serif'}})}
/* small letters, ligatures and accents taken apart: what is compared */
function pdftFold(c){return c.normalize('NFKD').toLowerCase().normalize('NFKD')}
/* the text of a page as one string t, and for each of its characters the item and the place in it; spaces are joined to one. cut = places of a hyphen at the end of a line */
function pdftCharMap(items){let t='';const at=[],cut=new Set(),add=(c,m)=>{for(let k=0;k<c.length;k++){t+=c[k];at.push(m)}},gap=m=>{if(t&&t[t.length-1]!==' ')add(' ',m)};
 items.forEach((it,i)=>{let k=0;/* two pieces that stand apart are two words, also when no space is stored */const b=items[i-1];if(b&&b.s&&it.s&&Number.isFinite(b.x)&&!b.rtl&&!it.rtl&&Math.hypot(it.x-b.x-b.ux*b.w,it.y-b.y-b.uy*b.w)>.6*Math.max(b.h,it.h))gap([i-1,Math.max(0,b.s.length-1),0]);for(const c of it.s){const m=[i,k,c.length];k+=c.length;if(/\s/.test(c))gap(m);else if(c==='\u00ad')continue;else add(pdftFold(c),m)}if(it.eol){if(/[-\u2010\u2011]/.test(t[t.length-1]||''))cut.add(t.length-1);gap([i,Math.max(0,it.s.length-1),0])}});return {t,at,cut}}
function pdftIsWord(c){return !!c&&/[\p{L}\p{M}\p{N}]/u.test(c)}
/* where a word stands: [[from, to], …] in the string of the map. Words that are divided at the end of a line or pulled apart by spaces are found when they begin and end like a word */
function pdftFindWord(M,word,whole){const q=pdftFold(word).replace(/\s+/g,' ').trim();if(!q)return [];const out=[],edge=(a,b)=>(!pdftIsWord(M.t[a-1])||!pdftIsWord(M.t[a]))&&(!pdftIsWord(M.t[b])||!pdftIsWord(M.t[b-1]));
 for(let i=M.t.indexOf(q);i>=0;i=M.t.indexOf(q,i+1))if(!whole||edge(i,i+q.length))out.push([i,i+q.length]);
 let s='';const back=[];for(let i=0;i<M.t.length;i++)if(M.t[i]!==' '&&!M.cut.has(i)){s+=M.t[i];back.push(i)}const p=q.replace(/ /g,'');for(let i=s.indexOf(p);i>=0;i=s.indexOf(p,i+1)){const a=back[i],b=back[i+p.length-1]+1;if(edge(a,b)&&!out.some(x=>x[0]===a))out.push([a,b])}
 /* Bengali, Hindi and others: many programs store the vowel signs in another order or place, so whole words are also compared by their letters without signs. This can find a little too much, never too little */
 if(/[\u0900-\u0d7f]/.test(q)){const K=pdftLetters(q),L=pdftLetters(M.t);if(K.s.replace(/ /g,'').length>1)for(let i=L.s.indexOf(K.s);i>=0;i=L.s.indexOf(K.s,i+1)){let a=L.at[i],b=L.at[i+K.s.length-1]+1;while(a>0&&/\p{M}/u.test(M.t[a-1]))a--;while(b<M.t.length&&/\p{M}/u.test(M.t[b]))b++;if(edge(a,b)&&!out.some(x=>x[0]<=a&&x[1]>=b))out.push([a,b])}
  /* joined letters can be stored without a meaning (code 0): such a sign may stand for up to four letters, when at least half of the word agrees */
  if(PDFT_NOLETTER.test(L.s))for(const [a0,b0] of pdftLoose(L.s,K.s)){const a=L.at[a0],b=(L.at[b0]??M.t.length);if(!out.some(x=>x[0]<=a&&x[1]>=b-1))out.push([a,b])}}
 return out.sort((a,b)=>a[0]-b[0])}
function pdftLetters(t){let s='';const at=[];for(let i=0;i<t.length;i++)if(!/\p{M}/u.test(t[i])&&t[i]!=='\u200c'&&t[i]!=='\u200d'){s+=t[i];at.push(i)}return {s,at}}
const PDFT_NOLETTER=/[\0-\x08\ufffd\ue000-\uf8ff]/;
function pdftLoose(t,q){const out=[],n=q.length,go=(i,j,ok)=>{if(i===n)return ok*2>=n&&(j===t.length||t[j]===' ')?j:PDFT_NOLETTER.test(t[j]||'')?go(i,j+1,ok):-1;if(j>=t.length)return -1;if(PDFT_NOLETTER.test(t[j])){for(let k=0;k<=4&&i+k<=n;k++){const r=go(i+k,j+1,ok);if(r>=0)return r}return -1}return t[j]===q[i]?go(i+1,j+1,ok+1):-1};for(let j=0;j<t.length;j++)if(t[j]!==' '&&(!j||t[j-1]===' ')){const r=go(0,j,0);if(r>j&&PDFT_NOLETTER.test(t.slice(j,r)))out.push([j,r])}return out}
/* words read from a picture (OCR), as items of the page; k = points for one pixel */
function pdftOcrItems(L,k){return L.filter(w=>w.s&&w.s.trim()&&w.x1>w.x0&&w.y1>w.y0).map(w=>{const h=(w.y1-w.y0)*k/1.06;return {s:w.s.trim(),x:w.x0*k,y:w.y1*k-h*.12,ux:1,uy:0,vx:0,vy:-1,w:(w.x1-w.x0)*k,h,eol:true,rtl:false,font:'sans-serif'}})}
/* number of letters that differ (changed, added or left out), at most max + 1 */
function pdftDiffer(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q}return p[b.length]}
/* OCR misreads single letters: words of 5 letters or more are also found when one letter differs, from 9 letters on when two differ */
function pdftFindNear(M,word){const q=pdftFold(word).replace(/\s+/g,' ').trim(),max=q.length<5?0:q.length<9?1:2,n=q.split(' ').length,W=[...M.t.matchAll(/[^ ]+/g)].map(m=>{const a=m.index+(/^[^\p{L}\p{N}]*/u.exec(m[0])[0].length),b=m.index+m[0].replace(/[^\p{L}\p{M}\p{N}]+$/u,'').length;return [a,Math.max(a,b)]}),out=[];if(max)for(let i=0;i+n<=W.length;i++){const a=W[i][0],b=W[i+n-1][1];if(b>a&&pdftDiffer(M.t.slice(a,b),q,max)<=max)out.push([a,b])}return out}
const PDFT_KINDS={mail:/[\p{L}\p{N}._%+\-]+@[\p{L}\p{N}\-]+(?:\.[\p{L}\p{N}\-]+)+/gu,number:/\+?\(?\p{Nd}(?:[ .\-\/()]{0,2}\p{Nd}){9,}/gu};
function pdftFindKind(M,kind){return [...M.t.matchAll(PDFT_KINDS[kind])]/* a row of short numbers, such as 101 102 103 104, is not a phone number */.filter(m=>kind!=='number'||/\p{Nd}{4}/u.test(m[0])).map(m=>[m.index,m.index+m[0].length])}
/* the frame round the letters from … to, in the page as it is shown: one frame for each piece of text. vt = matrix of the page view; part(item, k) = share of the length before letter k */
function pdftFrames(items,M,from,to,vt,part){const G=new Map();for(let i=from;i<to;i++){const [j,k,n]=M.at[i];if(!n||M.t[i]===' ')continue;const g=G.get(j);if(g){g[0]=Math.min(g[0],k);g[1]=Math.max(g[1],k+n)}else G.set(j,[k,k+n])}
 return [...G].map(([j,[a,b]])=>pdftFrame(items[j],a,b,vt,part))}
function pdftFrame(it,a,b,vt,part){if(it.rtl){a=0;b=it.s.length}const e=it.h*.2,p=it.w*part(it,a)-e,q=it.w*part(it,b)+e,X=[],Y=[];for(const l of [p,q])for(const u of [-.32*it.h,1.02*it.h]){const x=it.x+it.ux*l+it.vx*u,y=it.y+it.uy*l+it.vy*u;X.push(vt[0]*x+vt[2]*y+vt[4]);Y.push(vt[1]*x+vt[3]*y+vt[5])}
 const x=fcMin(X),y=fcMin(Y);return {x,y,w:fcMax(X)-x,h:fcMax(Y)-y}}
/* a frame inside the page, at least 2 points large; null when nothing of it is on the page */
function pdftClip(b,W,H){const x=Math.max(0,Math.min(b.x,b.x+b.w)),y=Math.max(0,Math.min(b.y,b.y+b.h)),r=Math.min(W,Math.max(b.x,b.x+b.w)),u=Math.min(H,Math.max(b.y,b.y+b.h));return r-x<2||u-y<2?null:{x,y,w:r-x,h:u-y}}
/* the words that lie under the frames (a word counts when the middle of one of its letters is covered) */
function pdftUnder(items,M,boxes,vt,part){const hit=i=>{const [j,k,n]=M.at[i];if(!n)return false;const it=items[j],l=it.w*(part(it,k)+part(it,k+n))/2,x=it.x+it.ux*l+it.vx*it.h*.35,y=it.y+it.uy*l+it.vy*it.h*.35,X=vt[0]*x+vt[2]*y+vt[4],Y=vt[1]*x+vt[3]*y+vt[5];return boxes.some(b=>X>=b.x&&X<=b.x+b.w&&Y>=b.y&&Y<=b.y+b.h)},out=new Set();
 for(const m of M.t.matchAll(/[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N}'’.@\-]*/gu)){for(let i=m.index;i<m.index+m[0].length;i++)if(hit(i)){out.add(m[0].replace(/[.'’\-]+$/,''));break}}return [...out]}
/* ---------- what a page uses ----------
   the names in the drawing instructions of a page, outside texts and pictures; a name may hold #20 for a space */
function pdftNamePlain(s){return s.replace(/#([0-9a-fA-F]{2})/g,(_,h)=>String.fromCharCode(parseInt(h,16)))}
function pdftNames(s){const WS=' \n\r\t\f\0',DL='()<>[]{}/%',n=s.length,out=new Set();let i=0;
 while(i<n){const c=s[i];if(c==='%'){while(i<n&&s[i]!=='\n'&&s[i]!=='\r')i++;continue}
  if(c==='('){let d=1;i++;while(i<n&&d){if(s[i]==='\\')i++;else if(s[i]==='(')d++;else if(s[i]===')')d--;i++}continue}
  if(c==='<'&&s[i+1]!=='<'){while(i<n&&s[i]!=='>')i++;i++;continue}
  if(c==='<'){i+=2;continue}
  if(c==='/'){let j=i+1;while(j<n&&!WS.includes(s[j])&&!DL.includes(s[j]))j++;out.add(pdftNamePlain(s.slice(i+1,j)));i=j;continue}
  if(WS.includes(c)||DL.includes(c)){i++;continue}
  let j=i;while(j<n&&!WS.includes(s[j])&&!DL.includes(s[j]))j++;if(s.slice(i,j)==='ID'){const e=/\sEI(?=\s|$)/g;e.lastIndex=j;const b=e.exec(s);if(!b)throw new Error('a picture in the page could not be read');i=b.index+3;continue}i=j}
 return out}
/* ---------- passwords: the rules of the PDF standard (ISO 32000) ---------- */
function pdftCat(...L){const o=new Uint8Array(L.reduce((s,a)=>s+a.length,0));let p=0;for(const a of L){o.set(a,p);p+=a.length}return o}
function pdftSame(a,b,n){for(let i=0;i<n;i++)if(a[i]!==b[i])return false;return a.length>=n&&b.length>=n}
/* MD5 and RC4 are weak. They are here only to open older files; new files get AES-256 */
const PDFT_MD=(()=>{const K=new Int32Array(64);for(let i=0;i<64;i++)K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296)|0;return {K,S:[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21]}})();
function pdftMd5(u){const n=u.length,L=((n+8>>>6)+1)*64,m=new Uint8Array(L),v=new DataView(m.buffer);m.set(u);m[n]=128;v.setUint32(L-8,(n*8)>>>0,true);v.setUint32(L-4,Math.floor(n/536870912),true);let a=0x67452301,b=0xefcdab89|0,c=0x98badcfe|0,d=0x10325476;
 for(let o=0;o<L;o+=64){let A=a,B=b,C=c,D=d;for(let i=0;i<64;i++){let f,g;if(i<16){f=(B&C)|(~B&D);g=i}else if(i<32){f=(D&B)|(~D&C);g=(5*i+1)&15}else if(i<48){f=B^C^D;g=(3*i+5)&15}else{f=C^(B|~D);g=(7*i)&15}const x=(A+f+PDFT_MD.K[i]+v.getInt32(o+g*4,true))|0,s=PDFT_MD.S[(i>>4)*4+(i&3)];A=D;D=C;C=B;B=(B+(x<<s|x>>>32-s))|0}a=(a+A)|0;b=(b+B)|0;c=(c+C)|0;d=(d+D)|0}
 const r=new Uint8Array(16),w=new DataView(r.buffer);[a,b,c,d].forEach((x,i)=>w.setInt32(i*4,x,true));return r}
function pdftRc4(key,u){const S=new Uint8Array(256);for(let i=0;i<256;i++)S[i]=i;for(let i=0,j=0;i<256;i++){j=(j+S[i]+key[i%key.length])&255;const t=S[i];S[i]=S[j];S[j]=t}const o=new Uint8Array(u.length);for(let k=0,i=0,j=0;k<u.length;k++){i=(i+1)&255;j=(j+S[i])&255;const t=S[i];S[i]=S[j];S[j]=t;o[k]=u[k]^S[(S[i]+S[j])&255]}return o}
function pdftPwNew(s){return new TextEncoder().encode(String(s).normalize('NFKC')).slice(0,127)}
function pdftPwOld(s){return [...s].every(c=>c.charCodeAt(0)<256)?Uint8Array.from(s,c=>c.charCodeAt(0)):new TextEncoder().encode(s)}
const PDFT_PAD=Uint8Array.from([0x28,0xBF,0x4E,0x5E,0x4E,0x75,0x8A,0x41,0x64,0,0x4E,0x56,0xFF,0xFA,1,8,0x2E,0x2E,0,0xB6,0xD0,0x68,0x3E,0x80,0x2F,0x0C,0xA9,0xFE,0x64,0x53,0x69,0x7A]);
function pdftPad32(u){return pdftCat(u,PDFT_PAD).slice(0,32)}
function pdftLe4(n){const u=new Uint8Array(4);new DataView(u.buffer).setInt32(0,n|0,true);return u}
/* what a reader program is asked not to allow, as the number P */
function pdftLimits(o){let p=-4;if(o.print)p&=~(4|2048);if(o.copy)p&=~16;if(o.change)p&=~(8|32|256|1024);return p}
function pdftLimited(P){return (P&(4|8|16|32|256|1024|2048))!==(4|8|16|32|256|1024|2048)}
/*fc-engine:end*/
