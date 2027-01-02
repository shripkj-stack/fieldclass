/*fc-engine:begin*/
/* ===================== v2.4 — scientific names in italics, in every chart =====================
   A name is recognised by its form: a genus-like word with a capital, then a species-like word (Shorea robusta, C. cerinorubellum, Passer sp.).
   Both words must look Latin and neither may be a common word, so that “Body mass”, “House sparrow” and “Corpus luteum” stay upright.
   The list of the user always wins: cfg = {off, also, never}, names separated by lines, commas or semicolons. */
const SCI_W=s=>new Set(s.split(/\s+/));
/* words that look Latin but are not part of a species name */
const SCI_NO=SCI_W(`alpha beta gamma delta theta sigma lambda kappa omega data area areas media larva larvae pupa pupae nymphae flora fauna algae bacteria fungi criteria formula formulae genera phyla taxa ova mucosa medulla aorta trachea
 retina cornea tibia fibula scapula biota lamina stigma stoma stomata via idea extra ultra infra quota drama panorama schema diploma banana papaya pizza camera savanna tundra taiga umbrella gorilla hyena panda koala zebra cobra iguana cicada
 strata sepia soda silica magma lava plasma asthma coma trauma malaria anaemia anemia hypoxia urea ammonia agenda india africa asia america australia china kenya canada kolkata kerala odisha hydra antenna vena fossa placenta cauda substantia linea crista macula pia dura tunica zona fovea angina myasthenia
 species series genus status focus census campus virus fungus stratum maximum minimum optimum medium plus minus versus bonus corpus nucleus sum radius stimulus thus consensus locus ovum serum sternum spectrum quantum forum datum sodium potassium calcium lithium
 ammonium magnesium aluminium barium chromium cadmium helium humus uterus hippocampus thalamus hypothalamus oesophagus esophagus duodenum jejunum ileum cerebellum cerebrum rectum humerus abdomen tarsus thorax callus colostrum endosperm cambium epithelium endothelium
 myocardium pericardium ovarium museum album premium residuum equilibrium continuum momentum gymnasium stadium aquarium terrarium musculus ductus sinus globus bulbus conus plexus fundus annulus campuses apparatus abacus bus us cactus lotus hiatus crocus circus discus
 this his is basis axis analysis testis pelvis penis dermis epidermis tennis pubis canalis iris
 on season region station common carbon neon silicon neuron axon colon polygon horizon salmon heron pigeon python lemon melon onion button cotton person reason lesson iron argon krypton ion proton electron nation soon
 sites samples plates times types values rates stages males females leaves trees species lines sizes ages zones groups classes shapes slopes pipes stripes recipes grapes tapes places pieces traces files tables figures images pages houses horses mice diabetes yes does goes
 gas mass biomass grass class glass gases texas kansas atlas areas bias has was as ideas bananas
 means emmeans beans plans scans humans oceans clans swans trans cans pans fans lens specimens tokens citizens screens hens pens gardens kittens teens tens women open often token green seven eleven
 los loss cross gross process photos chaos across cosmos dos zeros ratios
 female male scale tiger max tax climax relax wax borax index complex annex apex vertex cortex reflex sex six mix matrix prefix appendix fix box
 alumni mini semi multi anti taxi bacilli cocci nuclei loci stimuli radii foci chi phi psi pi xi delhi mumbai karachi color colour rigor delirium habeas pars rhythm`);
/* genera and species words that the endings do not show */
const SCI_GENUS=SCI_W('Passer Acer Piper Anser Aster Cicer Accipiter Acinetobacter Helicobacter Campylobacter Citrobacter Enterobacter Mucor Castor Bufo Bubo Danio Papilio Labeo Salmo Falco Alcedo Tyto Homo Buteo Hirundo Senecio Aloe Daphne Pan Ginkgo Hydra Iris Crocus Python Salix Oryx Cactus Triton Capsicum Columba Sepia Gorilla Hyaena Vicugna Testudo Geochelone');
const SCI_EPI=SCI_W('leo mays rerio melanogaster bufo bubo niger ruber asper minor major caffer scaber pepo melo robur nil tau atrox troglodytes aries vulgare officinale autumnale orientale occidentale perenne communis lotor lynx bombyx corone cornix pardus onca arctos atlas python salmon iris gorilla hydra lotus cactus musculus lanzan stratiotes tubifex melanoxylon mydas');
const SCI_EP=/(?:us|um|a|is|i|ae|ense|ans|ens|ax|oides|odes|ceps|ipes|color|ifer|iger|estre|ustre)$/,SCI_GE=/(?:us|a|um|is|on|es|ops|ys|yx|ax|ex|ix|nx|as|os|ans|ens|ago|bacter)$/,SCI_BAD=/(?:osis|ysis|esis|tion|sion|ness|less|ous|ass|ism|idae|aceae|inae)$/;
function sciGenus(w){if(/[a-z]{5}itis$/.test(w)&&/^(Gastr|Arthr|Hepat|Dermat|Bronch|Nephr|Enceph|Mening|Append|Col|Cyst|Neur|Mast)/.test(w))return false;return SCI_GENUS.has(w)||(SCI_GE.test(w)&&!SCI_BAD.test(w)&&!SCI_NO.has(w.toLowerCase()))}
function sciEpithet(w,cut){const h=w.lastIndexOf('-');if(h>0)w=w.slice(h+1);if(cut)return w.length>=3&&!SCI_NO.has(w);return w==='bubo'||(w.length>=4&&!SCI_NO.has(w)&&!SCI_BAD.test(w)&&SCI_EP.test(w))||SCI_EPI.has(w)}
function sciList(s){return String(s||'').split(/[\n,;]+/).map(x=>x.trim()).filter(x=>x.length>1)}
/* the places of scientific names in a text: [[from, to], …] */
function sciFind(t,cfg={}){t=String(t);if(cfg.off)return [];const out=[],never=sciList(cfg.never).map(x=>x.toLowerCase()),add=(a,b)=>{const w=t.slice(a,b).toLowerCase().replace(/_/g,' ');if(!never.includes(w)&&!out.some(([x,y])=>a<y&&b>x))out.push([a,b])};
 const letter=/[\p{L}\p{N}]/u,low=t.toLowerCase();if(low.length===t.length)sciList(cfg.also).sort((a,b)=>b.length-a.length).forEach(x=>{const k=x.toLowerCase();for(let i=low.indexOf(k);i>=0;i=low.indexOf(k,i+k.length))if(!(i&&letter.test(t[i-1]))&&!letter.test(t[i+k.length]||''))add(i,i+k.length)});
 const re=/([A-Z][a-zëöï]{2,}|[A-Z][a-z]?\.)([ _\u00a0]*)(\([A-Z][a-z]+\)[ _\u00a0]+)?(× ?)?([a-zëöï][a-zëöï-]+)([….]?)/g;let m;
 while((m=re.exec(t))){const a=m.index,G=m[1],E=m[5],abbr=G.endsWith('.')&&!/^(No|Mr|Ms|Dr|St|Vs|Pt|Ph)\./.test(G),end=a+m[0].length-m[6].length;if(a&&letter.test(t[a-1])||(!m[2]&&!(abbr&&E.length>5))||letter.test(t[end]||''))continue;
  if(/^spp?$/.test(E)){if(!abbr&&sciGenus(G))add(a,a+G.length);continue}
  if(!(abbr||sciGenus(G)||(G==='Glycine'&&E==='max'))||!(sciEpithet(E,m[6]==='…')||(E==='max'&&/^G/.test(G))))continue;
  let b=end;const r=/^[ _\u00a0]+(?:(subsp|ssp|var|f)\.[ _\u00a0]+)?([a-zëöï-]{4,})(?![a-zA-Z])/.exec(t.slice(end));add(a,b);
  if(r&&m[6]!=='…'){if(r[1]&&!SCI_NO.has(r[2]))add(end+r[0].length-r[2].length,end+r[0].length);else if(!r[1]&&sciEpithet(r[2])&&out.length&&out[out.length-1][1]===b){out[out.length-1][1]=end+r[0].length}}}
 return out.sort((x,y)=>x[0]-y[0])}
/* the inside of an SVG text, as written in the file: the names get a tspan; text that is in italics already stays. next: the line below (a name over two lines) */
function sciPieces(inner){const P=[];let s='';inner.split(/(<[^>]*>)/).forEach(p=>{if(!p)return;if(p[0]==='<'){P.push({tag:p});return}if(s&&P.length&&P[P.length-1].tag&&!/\s$/.test(s)&&!/^\s/.test(p))s+=' ';P.push({a:s.length,t:p});s+=p});return {P,s}}
function sciPaint(P,F,off=0){return P.map(p=>{if(p.tag)return p.tag;let h='',at=0;F.forEach(([a,b])=>{const x=Math.max(0,a-off-p.a),y=Math.min(p.t.length,b-off-p.a);if(y>x){h+=p.t.slice(at,x)+`<tspan font-style="italic">${p.t.slice(x,y)}</tspan>`;at=y}});return h+p.t.slice(at)}).join('')}
/* the texts of one chart [{attrs, inner}] -> their new insides; neighbours with the same x and size are read as one label as well */
function sciTexts(T,cfg){const at=(s,n)=>(new RegExp('(?:^|\\s)'+n+'=["\']([^"\']*)').exec(s)||[])[1],it=T.map(t=>/italic/.test(t.attrs+t.inner)),Q=T.map(t=>sciPieces(t.inner)),F=Q.map((q,i)=>it[i]?[]:sciFind(q.s,cfg));
 T.forEach((t,i)=>{const n=T[i+1];if(!n||it[i]||it[i+1]||F[i].length||F[i+1].length||!/^[a-z×]/.test(Q[i+1].s)||!at(t.attrs,'x')||at(t.attrs,'x')!==at(n.attrs,'x')||at(t.attrs,'font-size')!==at(n.attrs,'font-size'))return;
  const k=Q[i].s.length+1;sciFind(Q[i].s+' '+Q[i+1].s,cfg).forEach(([a,b])=>{if(a<k-1)F[i].push([a,Math.min(b,k-1)]);if(b>k)F[i+1].push([Math.max(0,a-k),b-k])})});
 return T.map((t,i)=>F[i].length?sciPaint(Q[i].P,F[i]):t.inner)}
/* a whole chart as a string, for the plots that are saved without the page */
function sciMark(svg,cfg){svg=String(svg||'');if(cfg&&cfg.off)return svg;const re=/<text([^>]*)>([\s\S]*?)<\/text>/g,T=[...svg.matchAll(re)].map(m=>({attrs:m[1],inner:m[2]})),N=sciTexts(T,cfg||{});let i=0;return svg.replace(re,(m,a)=>`<text${a}>${N[i++]}</text>`)}
/*fc-engine:end*/
