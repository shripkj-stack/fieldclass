/*fc-engine:begin*/
/* Computation from 031-v1-13-install-as-an-app-offline-use-persistent-storage.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ---------- the logo (v1.96): the letters F and C under a blue sky. The F is a young shoot in a green field; its upper arm
   is a damselfly that rests on the tip with the abdomen raised, its middle arm a leaf ----------
   One list of shapes on a 512 grid serves the canvas picture (browser tab, desktop icon, web package) and the SVG (menu,
   printed guide, docs/logo.svg). Below 36 pixels a simpler F with thicker lines is drawn (small). Each shape: d the path,
   f the fill, s the line colour, w the line width; the line is drawn before the fill. fly: placed and turned as one. */
const FC_LOGO={sky:'#1f56c4',field:'#0e6b4f',c:'#7fe8a8',f:'#ffffff',leaf:'#ffcb45',flyAt:[210,203,-19]};
function fcLogoShapes(small){const L=FC_LOGO,F=L.f,K=L.sky;return small?[
 {d:'M313.5 98.1A168 168 0 1 0 380.8 368.4',s:L.c,w:50},
 {d:'M176 232V338A26 26 0 0 0 228 338V232Z',f:F},
 {d:'M176 236C170 206 186 186 214 180L372 124A17 17 0 0 1 384 156L228 226V240Z',f:F},
 {d:'M214 178C248 142 284 122 318 120C338 120 342 134 330 146C304 164 262 182 222 192Z',f:F},
 {d:'M242 318V312A98 76 0 0 1 340 236H350V242A98 76 0 0 1 252 318Z',f:L.leaf}]:[
 {d:'M296.6 93.0A168 168 0 1 0 380.8 368.4',s:L.c,w:46},
 {d:'M187 268C187 246 197 234 201 224Q208 213 215 224C219 234 229 246 229 268V338A21 21 0 0 1 187 338Z',f:F},
 {d:'M218 214C235 222 235 236 220 244',s:F,w:5.5},
 {d:'M230 209C254 222 249 244 226 254',s:F,w:5.5},
 {fly:1,d:'M2 -11C28 -17 58 -36 92 -42C120 -46 144 -40 147 -28C149 -16 124 -9 96 -8C64 -7 30 -7 2 -5Z',f:F},
 {fly:1,d:'M26 -14C62 -20 92 -23 134 -23',s:K,w:2.8},
 {fly:1,d:'M116 -36.5L129 -34.5',s:K,w:6},
 {fly:1,d:'M14 -9C70 -7 118 -7 160 -10C178 -12 194 -9 194 -1C194 7 178 10 160 7C118 4 70 6 14 11Z',f:F,s:K,w:7},
 {fly:1,d:'M-28 -2C-28 -18 -12 -25 4 -22C22 -18 32 -9 32 3C30 16 12 22 -6 20C-20 18 -28 10 -28 -2Z',f:F},
 {fly:1,d:'M-10 -18C-15 -6 -15 6 -9 17M7 -18C4 -6 5 6 10 16',s:K,w:3},
 {fly:1,d:'M-53.5 -5A17.5 18.5 0 1 1 -18.5 -5A17.5 18.5 0 1 1 -53.5 -5Z',f:F,s:K,w:10},
 {d:'M227 303V296A104 62 0 0 1 331 234H338V241A104 62 0 0 1 234 303Z',f:L.leaf}]}
const FC_LOGO_FIELD='M0 372C110 306 226 304 322 342C396 370 456 368 512 346V512H0Z';
/* id: a name for the clipping path, different for each copy on one page */
function fcLogoSVG(size,id){const L=FC_LOGO,i='fclg'+(id||''),one=p=>`<path d="${p.d}" fill="${p.f||'none'}"${p.s?` stroke="${p.s}" stroke-width="${p.w}" stroke-linecap="round" paint-order="stroke"`:''}/>`,
 all=fcLogoShapes(false),fly=all.filter(p=>p.fly).map(one).join(''),at=all.findIndex(p=>p.fly);
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}" aria-hidden="true" focusable="false"><clipPath id="${i}"><rect width="512" height="512" rx="116"/></clipPath><g clip-path="url(#${i})"><path fill="${L.sky}" d="M0 0H512V512H0Z"/><path fill="${L.field}" d="${FC_LOGO_FIELD}"/></g>${all.slice(0,at).map(one).join('')}<g transform="translate(${L.flyAt[0]} ${L.flyAt[1]}) rotate(${L.flyAt[2]})">${fly}</g>${all.slice(at).filter(p=>!p.fly).map(one).join('')}</svg>`}
/*fc-engine:end*/
