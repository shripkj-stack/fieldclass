/*fc-engine:begin*/
/* Computation from 031-v1-13-install-as-an-app-offline-use-persistent-storage.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ---------- app icon (drawn, so every size is crisp): a damselfly on a blue–green tile ---------- */
function brtdDrawIcon(ctx,S,maskable){const r=maskable?0:S*0.22,pad=maskable?0:0;const g=ctx.createLinearGradient(0,0,S,S);g.addColorStop(0,'#2f6fdb');g.addColorStop(1,'#13946b');ctx.fillStyle=g;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(pad,pad,S-2*pad,S-2*pad,r);else ctx.rect(pad,pad,S-2*pad,S-2*pad);ctx.fill();
 const k=maskable?0.72:1,cx=S/2,cy=S/2,u=S*k/100;ctx.save();ctx.translate(cx,cy);ctx.rotate(-Math.PI/4);
 ctx.fillStyle='rgba(255,255,255,.88)';for(const [y,len,w] of [[-12,34,7.5],[-3,31,6.5]])for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(s*(len/2+3)*u,y*u,len/2*u,w/2*u,s*0.06,0,Math.PI*2);ctx.fill()}
 ctx.fillStyle='#ffffff';ctx.beginPath();ctx.ellipse(0,-17*u,5.2*u,4.4*u,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(0,-6*u,3.6*u,9*u,0,0,Math.PI*2);ctx.fill();
 ctx.lineCap='round';ctx.strokeStyle='#ffffff';ctx.lineWidth=2.6*u;ctx.beginPath();ctx.moveTo(0,2*u);ctx.lineTo(0,38*u);ctx.stroke();ctx.fillStyle='#0f3f8f';for(const s of [-1,1]){ctx.beginPath();ctx.arc(s*2.6*u,-18*u,1.6*u,0,Math.PI*2);ctx.fill()}ctx.restore()}
/*fc-engine:end*/
