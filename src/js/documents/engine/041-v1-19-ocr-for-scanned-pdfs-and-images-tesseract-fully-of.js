/*fc-engine:begin*/
/* Computation from 041-v1-19-ocr-for-scanned-pdfs-and-images-tesseract-fully-of.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* ===================== v1.19 — OCR for scanned PDFs and images (Tesseract, fully offline after a one-time install) ===================== */
/* The engine (tesseract.js + tesseract.js-core, Apache-2.0) and language models are fetched once from registry.npmjs.org,
   checked against the registry's SHA-512 integrity values, and stored in this browser's IndexedDB. During recognition the
   engine's worker has all network access blocked: language data is served from local storage, nothing leaves the computer. */
const OCR_PKG='tesseract.js',OCR_CORE_PKG='tesseract.js-core';
const OCR_LANGS=[['eng','English'],['ben','Bengali (বাংলা)'],['hin','Hindi (हिन्दी)']];
function ocrSize(E){return Object.values(E.files).reduce((s,u)=>s+u.length,0)+Object.values(E.langs).reduce((s,L)=>s+L.data.length,0)}
/* ---------- install from the npm registry ---------- */
function ocrCaretMax(range,versions){const m=/^\^?(\d+)\.(\d+)\.(\d+)$/.exec(String(range).trim());if(!m)return null;const maj=+m[1];const ok=versions.filter(v=>{const s=compSemver(v);return s&&!s.pre&&s.maj===maj&&compCmp(v,`${m[1]}.${m[2]}.${m[3]}`)>=0}).sort(compCmp);return ok[ok.length-1]||null}
function ocrB64(u8){let s='';for(let i=0;i<u8.length;i+=32768)s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));return btoa(s)}
/* network guard for the engine's worker: language models are served from data embedded in the script; every other request is refused */
function ocrBootScript(langB64){return `(function(){var M=${JSON.stringify(langB64)},C={};function bytes(k){if(!C[k]){var s=atob(M[k]),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);C[k]=u}return C[k]}self.fetch=function(u){u=String(u&&u.url||u);var m=/^https:\\/\\/ocr\\.local\\/lang\\/([a-z_]+)\\.traineddata(\\.gz)?$/.exec(u);if(m&&M[m[1]])return Promise.resolve(new Response(bytes(m[1]),{status:200}));return Promise.reject(new Error('Network access is blocked in the OCR engine.'))};try{self.XMLHttpRequest=undefined;self.WebSocket=undefined;self.EventSource=undefined;self.importScripts=function(){throw new Error('Loading scripts is blocked in the OCR engine.')}}catch(e){}})();\n`}
/*fc-engine:end*/
