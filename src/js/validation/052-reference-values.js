/* v1.73 — the R reference values and the R script that made them are kept packed (gzip) in the file and unpacked when the validation
   page first needs them. BRTD_REF_PACK is written by tools/build.py --sync from validation/. */
const BRTD_REFERENCE={...BRTD_REF_PACK.meta,cases:[]};let BRTD_R_SCRIPT='',VAL_READY=null;
function valReady(){return VAL_READY||(VAL_READY=(async()=>{if(typeof DecompressionStream!=='function')throw new Error('This browser cannot unpack the reference values. Use a current Chrome, Edge, Firefox or Safari.');const d=JSON.parse(new TextDecoder().decode(await fcGunzip(Uint8Array.from(atob(BRTD_REF_PACK.gz),c=>c.charCodeAt(0)))));Object.assign(BRTD_REFERENCE,d.reference);BRTD_R_SCRIPT=d.script;return BRTD_REFERENCE})().catch(e=>{VAL_READY=null;throw e}))}
