/*fc-engine:begin*/
/* Computation from 1070-v1-55-1-safeguards.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* v1.55.1: safeguards — attachments that could run code are downloaded, Erase everything, safety copies can be deleted, warning over plain http */
/* 1. Resource-library attachments: open only types that cannot run code; anything that can (HTML, SVG, XML, scripts) is downloaded */
const FC_RUNNABLE=/^(text\/(html|xml|xsl|javascript|ecmascript|x-javascript)|application\/(xhtml\+xml|xml|xslt\+xml|javascript|ecmascript|x-javascript|wasm)|image\/svg)/i;
const FC_RUNNABLE_EXT=/\.(html?|xhtml?|xht|svgz?|xml|xsl|xslt|m?js|mhtml?|shtml)$/i;
function fcCanOpenInTab(type,name){type=String(type||'').toLowerCase();if(FC_RUNNABLE.test(type)||FC_RUNNABLE_EXT.test(String(name||'')))return false;return /^(application\/pdf|image\/(png|jpe?g|gif|webp|bmp|avif)|text\/(plain|csv|tab-separated-values|markdown)|video\/|audio\/)/.test(type)}
/*fc-engine:end*/
