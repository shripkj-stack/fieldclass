/*fc-engine:begin*/
/* ===================== v2.2.1 — where a folder is =====================
   A browser tells a page only the name of a chosen folder, never its drive or full path. The user can add the path; these functions read and join it. */
/* {path} cleaned, or {error}. name: the name of the folder, as the browser gives it */
function fpClean(text,name){let p=String(text||'').trim().replace(/^["'“”]+|["'“”]+$/g,'').trim();if(!p)return {path:''};if(/^file:/i.test(p))return {error:'Paste the path from File Explorer or Finder, not a web address.'};
 const win=/^[A-Za-z]:([\\/]|$)/.test(p),net=/^\\\\[^\\]/.test(p);if(!win&&!net&&!/^\//.test(p))return {error:'This is not a full path. A full path begins with the drive, for example D:\\FieldClass\\Backups.'};
 if(win||net)p=p.replace(/\//g,'\\');const root=win&&/^[A-Za-z]:\\*$/.test(p);p=root?p.slice(0,2)+'\\':p.replace(/[\\/]+$/,'');if(p==='')p='/';
 const L=p.split(/[\\/]/).filter(Boolean),last=L[L.length-1]||'',want=String(name||'').replace(/[\\/]+$/,'');
 if(!root&&want&&last.toLowerCase()!==want.toLowerCase())return {error:`The path must end with the name of the folder: “${want}”. This one ends with “${last}”.`};return {path:p}}
function fpJoin(path,parts){const s=path.includes('\\')?'\\':'/';return parts.length?path.replace(/[\\/]+$/,'')+s+parts.join(s):path}
/* the path of the outer folder, from the path of a folder inside it; '' when the names do not fit */
function fpOuter(path,parts){const s=path.includes('\\')?'\\':'/',L=path.split(s);for(const n of [...parts].reverse())if((L.pop()||'').toLowerCase()!==n.toLowerCase())return '';const o=L.join(s);return /^[A-Za-z]:$/.test(o)?o+'\\':o}
/*fc-engine:end*/
