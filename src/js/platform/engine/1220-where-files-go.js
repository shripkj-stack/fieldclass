/*fc-engine:begin*/
/* ===================== v2.0 — where files are saved: names and places =====================
   Pure functions; saving is in platform/1220-where-files-go.js */
/* the folder for a file, by the page on which it was made */
const FS_AREA={stats:'Statistics',mixed:'Statistics',groupchart:'Statistics',testguide:'Statistics',models:'Statistics',power:'Statistics',history:'Statistics',dataviz:'Statistics',meta:'Meta-analysis',biology:'Biology',research:'Research',project:'Research',prisma:'Research',review:'Research',plans:'Research',data:'Data',dataquality:'Data',sheetdesign:'Data',teaching:'Teaching',documents:'Documents'};
function fsArea(page,name){return /^fieldclass_(backup|recovery)|safety_?copy/i.test(name)?'Backups by hand':FS_AREA[page]||'Other files'}
/* a file name that every computer accepts; the ending is kept */
function fsFileName(name){const m=/^(.*?)((?:\.tar)?\.[A-Za-z0-9]{1,8})?$/s.exec(String(name||'').trim());return fcdName(m[1],110,'File')+(m[2]||'')}
const FS_KIND={csv:'Table (CSV)',xlsx:'Excel workbook',docx:'Word document',pptx:'PowerPoint presentation',pdf:'PDF document',png:'Picture (PNG)',jpg:'Picture (JPEG)',svg:'Picture (SVG)',zip:'ZIP file',json:'FieldClass or JSON file',R:'R script',txt:'Text',md:'Markdown text',html:'Web page',ris:'References (RIS)',bib:'References (BibTeX)',xml:'XML file',kml:'Google Earth file',geojson:'Map data (GeoJSON)'};
/* the kind of file for the window “Save as”, or nothing when it is not known */
function fsTypes(name,type){const e=(/\.([A-Za-z0-9]{1,8})$/.exec(name)||[])[1]||'',t=String(type||'').split(';')[0].trim().toLowerCase();if(!e)return [];return [{description:FS_KIND[e]||FS_KIND[e.toLowerCase()]||e.toUpperCase()+' file',accept:{[/^[a-z]+\/[a-z0-9.+-]+$/.test(t)?t:'application/octet-stream']:['.'+e]}}]}
/*fc-engine:end*/
