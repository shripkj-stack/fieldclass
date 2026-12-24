/*fc-engine:begin*/
/* Computation from 031-v1-13-install-as-an-app-offline-use-persistent-storage.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ---------- the logo (v1.77): the letters F and C, F as a young plant in a green field under a blue sky ----------
   The same drawing on a 512 grid is used as a canvas picture (browser tab, desktop icon, web package) and as SVG (menu,
   printed guide, docs/logo.svg). Below 28 pixels the letters are larger. */
const FC_LOGO={sky:'#1f56c4',field:'#0e6b4f',c:'#ffffff',f:'#8ff0b4',leaf:'#ffcb45'};
function brtdDrawIcon(ctx,S,maskable){const L=FC_LOGO,q=Math.PI/2,small=S<28;ctx.save();ctx.scale(S/512,S/512);
 ctx.beginPath();if(maskable||!ctx.roundRect)ctx.rect(0,0,512,512);else ctx.roundRect(0,0,512,512,116);ctx.fillStyle=L.sky;ctx.fill();ctx.save();ctx.clip();
 ctx.fillStyle=L.field;ctx.beginPath();ctx.moveTo(0,372);ctx.bezierCurveTo(110,306,226,304,322,342);ctx.bezierCurveTo(396,370,456,368,512,346);ctx.lineTo(512,512);ctx.lineTo(0,512);ctx.closePath();ctx.fill();ctx.restore();
 if(maskable){ctx.translate(256,256);ctx.scale(.8,.8);ctx.translate(-256,-256)}
 const a=(small?40:42)*Math.PI/180;ctx.strokeStyle=L.c;ctx.lineWidth=small?56:46;ctx.lineCap='round';ctx.beginPath();ctx.arc(small?262:256,256,small?190:168,-a,a,true);ctx.stroke();
 if(small){ctx.translate(76,58);ctx.scale(.76,.76)}else{ctx.translate(103,92);ctx.scale(.63,.63)}
 ctx.fillStyle=L.f;ctx.beginPath();ctx.moveTo(142,214);ctx.arc(252,214,110,2*q,3*q);ctx.lineTo(392,104);ctx.lineTo(392,122);ctx.arc(292,122,100,0,q);ctx.lineTo(226,222);ctx.lineTo(226,376);ctx.arc(184,376,42,0,2*q);ctx.closePath();ctx.fill();
 ctx.fillStyle=L.leaf;ctx.beginPath();ctx.moveTo(336,248);ctx.lineTo(362,248);ctx.lineTo(362,254);ctx.arc(276,254,86,0,q);ctx.lineTo(250,340);ctx.lineTo(250,334);ctx.arc(336,334,86,2*q,3*q);ctx.closePath();ctx.fill();ctx.restore()}
/* id: a name for the clipping path, different for each copy on one page */
function fcLogoSVG(size,id){const L=FC_LOGO,i='fclg'+(id||'');return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}" aria-hidden="true" focusable="false"><clipPath id="${i}"><rect width="512" height="512" rx="116"/></clipPath><g clip-path="url(#${i})"><path fill="${L.sky}" d="M0 0H512V512H0Z"/><path fill="${L.field}" d="M0 372C110 306 226 304 322 342C396 370 456 368 512 346V512H0Z"/></g><path fill="none" stroke="${L.c}" stroke-width="46" stroke-linecap="round" d="M380.8 143.6A168 168 0 1 0 380.8 368.4"/><g transform="translate(103 92) scale(.63)"><path fill="${L.f}" d="M142 214A110 110 0 0 1 252 104H392V122A100 100 0 0 1 292 222H226V376A42 42 0 0 1 142 376Z"/><path fill="${L.leaf}" d="M336 248H362V254A86 86 0 0 1 276 340H250V334A86 86 0 0 1 336 248Z"/></g></svg>`}
/*fc-engine:end*/
