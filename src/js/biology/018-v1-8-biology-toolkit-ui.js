/* ===================== v1.8 Biology Toolkit UI ===================== */
Object.assign(bioInputs,{divScale:'engelmann6',divOcc:'',uCat:'length',uVal:'1',uFrom:'m',uTo:'ft',uSig:'6',uBatch:'',mcVal:'',mcUnit:'mM',mcMW:'',geoA:'',geoB:'',geoC:'',geoD:'',
 molMass:'',molMassU:'g',molM:'',molMU:'mM',molV:'',molVU:'ml',molMW:'',c1:'',c2:'',v1:'',v2:'',sdStock:'',sdDF:'10',sdN:'6',sdT:'100',rpm:'',rcf:'',rad:'',hwAA:'',hwAa:'',hwaa:'',
 snText:'',rmText:'',rmMethod:'CarleStrub',grN0:'',grNt:'',grT:'',grSeries:'',lgN0:'',lgR:'',lgK:'',lgT:'',ltText:'',ddText:'',ddTL:'10',ddTU:'',ddMethod:'sine',ddTarget:'',lwText:'',
 rsText:'',noText:'',noA:'Species A',noB:'Species B',icText:'',icSp1:'',icSp2:'',pcqText:''});
function bioSel(key,opts,attrs=''){const v=bioInputs[key];return `<select data-bio="${key}" ${attrs}>${opts.map(([k,l])=>`<option value="${esc(k)}"${String(v)===String(k)?' selected':''}>${esc(l)}</option>`).join('')}</select>`}
