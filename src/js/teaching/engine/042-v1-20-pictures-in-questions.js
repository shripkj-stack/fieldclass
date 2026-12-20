/*fc-engine:begin*/
/* Computation from 042-v1-20-pictures-in-questions.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.20 — pictures in questions ===================== */
/* q.image = {src:'data:image/…;base64,…', w, h, caption, size:'s'|'m'|'l'}   q.figure = text note: "picture needed: …" */
const QIMG_SIZES={s:['Small (40% of page width)',0.4],m:['Medium (60%)',0.6],l:['Large (90%)',0.9]};
function qimgSafe(src){return typeof src==='string'&&/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(src)}
function qimgValid(im){return !!(im&&qimgSafe(im.src)&&im.w>0&&im.h>0)}
function qimgBytes(src){const i=src.indexOf(',');return Uint8Array.from(atob(src.slice(i+1)),ch=>ch.charCodeAt(0))}
function qimgFigureHTML(im,{maxPx=null,print=false}={}){if(!qimgValid(im))return '';const pct=Math.round((QIMG_SIZES[im.size]||QIMG_SIZES.m)[1]*100);return `<figure class="qfig" style="margin:8px 0;text-align:center"><img src="${im.src}" alt="${esc(im.caption||'Figure')}" style="${print?`width:${pct}%;`:`max-width:100%;${maxPx?`max-height:${maxPx}px;`:''}`}height:auto;${print?'':'border:1px solid var(--line,#e2e8f0);border-radius:6px;background:#fff;'}">${im.caption?`<figcaption style="font-size:${print?'10.5pt':'12px'};font-style:italic;margin-top:3px">${esc(im.caption)}</figcaption>`:''}</figure>`}
/* ---------- Word (.docx) export of a paper, pictures included ---------- */
function tDocxXml(s){return String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g,'')}
/*fc-engine:end*/
