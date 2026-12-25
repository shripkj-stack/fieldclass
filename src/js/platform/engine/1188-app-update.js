/*fc-engine:begin*/
/* v1.82 New versions of FieldClass: compare versions, read the answer of GitHub, show release notes. Pure functions. */
const UP_API='https://api.github.com/repos/shripkj-stack/fieldclass/releases/latest',UP_RAW='https://raw.githubusercontent.com/shripkj-stack/fieldclass/',UP_PAGE='https://github.com/shripkj-stack/fieldclass/releases';
function upNum(v){const m=/^v?(\d{1,4})\.(\d{1,4})(?:\.(\d{1,4}))?$/.exec(String(v||'').trim());return m?[+m[1],+m[2],+(m[3]||0)]:null}
/* >0 when a is newer than b */
function upCmp(a,b){const x=upNum(a),y=upNum(b);if(!x||!y)return 0;for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]-y[i];return 0}
/* only the parts we need, and only when they look right */
function upRelease(o){if(!o||typeof o!=='object'||!upNum(o.tag_name)||o.draft||o.prerelease)return null;const a=(Array.isArray(o.assets)?o.assets:[]).find(x=>x&&x.name==='fieldclass.html'),d=a&&/^sha256:([0-9a-f]{64})$/.exec(String(a.digest||'').toLowerCase()),size=a?+a.size:0;
 return {tag:o.tag_name,v:String(o.tag_name).replace(/^v/,''),date:/^\d{4}-\d\d-\d\d/.test(o.published_at||'')?o.published_at.slice(0,10):'',notes:String(o.body||'').slice(0,20000),title:String(o.name||'').slice(0,200),size:size>1e5&&size<6e7?size:0,sha:d?d[1]:''}}
/* release notes: headings, lists, bold, code and web links; everything else is plain text */
function upNotes(md){const e=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),il=s=>e(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');let h='',li=false;const end=()=>{if(li){h+='</ul>';li=false}};
 String(md).split(/\r?\n/).forEach(l=>{let m;if((m=/^\s*(?:[-*]|\d+[.)])\s+(.*)$/.exec(l))){if(!li){h+='<ul>';li=true}h+=`<li>${il(m[1])}</li>`}else{end();if((m=/^#{1,6}\s+(.*)$/.exec(l)))h+=`<h5>${il(m[1])}</h5>`;else if(l.trim())h+=`<p>${il(l.replace(/^>\s?/,''))}</p>`}});end();return h}
/*fc-engine:end*/
