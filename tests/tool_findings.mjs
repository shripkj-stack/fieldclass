// What a field method found, in one sentence (v1.70, src/js/biology/engine/1142): the sentence must agree with the numbers,
// never claim more than the test shows, and escape every typed name. Run in Node with the engine files alone.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root = new URL('../', import.meta.url), ctx = vm.createContext({ console });
for (const f of fs.readFileSync(new URL('tools/manifest.txt', root), 'utf8').split('\n').map(l => l.trim()).filter(l => /\/engine\/.*\.js$/.test(l))) vm.runInContext(fs.readFileSync(new URL(f, root), 'utf8'), ctx);
const $ = c => vm.runInContext(c, ctx); let n = 0; const is = (c, h, m) => { const r = $(c); n++; if (h instanceof RegExp) assert.match(r.h, h, c); else assert.equal(r.h, h, c); if (m) assert.match(r.m, m, c); return r; };
// direction and significance
is(`fnDispersion(3,.01,.6)`, /clumped/); is(`fnDispersion(.3,.01,-.6)`, /more evenly/); is(`fnDispersion(3,.2,.1)`, /cannot be told apart/);
is(`fnCompare({H:1.2},{H:1.5},'A','B',.01)`, 'Shannon diversity was higher at B (1.50) than at A (1.20).'); is(`fnCompare({H:1.2},{H:1.5},'A','B',.05)`, /did not differ clearly/);
is(`fnGrowthSeries({r:.2,p:.3,lambda:1.2,lo:-.1,hi:.5,n:5})`, 'No clear growth or decline was found.'); is(`fnGrowthSeries({r:-.2,p:.01,lambda:.82,lo:-.3,hi:-.1,n:5})`, /declined by about 18%/);
is(`fnLengthWeight({b:3.4,p3:.01,blo:3.1,bhi:3.7,r2:.9,n:9})`, /faster.*positive/); is(`fnLengthWeight({b:2.6,p3:.01,blo:2.4,bhi:2.8,r2:.9,n:9})`, /more slowly.*negative/); is(`fnLengthWeight({b:3.4,p3:.2,blo:2.9,bhi:3.9,r2:.9,n:9})`, /cannot be told apart/);
is(`fnLifeTable({R0:.9,Tc:3,r:-.03,lambda:.97,rows:[{ex:1.7}]})`, /declines/); is(`fnLifeTable({R0:1.2,Tc:3,r:.06,lambda:1.06,rows:[{ex:1.7}]})`, /grows/);
is(`fnSelection({rows:[{name:'a',verdict:'preferred'},{name:'b',verdict:'avoided'},{name:'c',verdict:'avoided'}],pchi:.01,chi:9,df:2,n:50})`, 'Used more than expected: a. Used less: b and c.'); is(`fnSelection({rows:[{name:'a',verdict:'preferred'}],pchi:.4,chi:1,df:2,n:50})`, /did not differ clearly/);
is(`fnMantel(.4,.01,'distance')`, /less alike/); is(`fnMantel(-.4,.01,'distance')`, /more alike/); is(`fnMantel(.1,.3,'distance')`, /No clear change/);
is(`fnHwe({pExact:.01,F:.3,p:.5,n:90})`, /too few heterozygotes/); is(`fnHwe({pExact:.01,F:-.3,p:.5,n:90})`, /too many heterozygotes/); is(`fnHwe({pExact:.6,F:.01,p:.5,n:90})`, /fit Hardy/, /does not prove/);
is(`fnAssoc({p:.01,a:9,ea:5,n:20},'x','y')`, /more often/); is(`fnAssoc({p:.01,a:2,ea:5,n:20},'x','y')`, /less often/); is(`fnAssoc({p:.5,a:5,ea:5,n:20},'x','y')`, /No clear association/);
// pooled effects, also on a ratio scale
is(`fnMeta({k:8,mu:.4,lo:.1,hi:.7,model:'reml',I2:80},false,null,95)`, /positive: 0\.40/, /vary a great deal/); is(`fnMeta({k:8,mu:-.4,lo:-.7,hi:-.1,model:'reml',I2:10},true,null,95)`, /below 1: 0\.67/, /vary little/); is(`fnMeta({k:8,mu:.1,lo:-.1,hi:.3,model:'fixed',I2:70},false,null,95)`, /no clear pooled/, /random-effects model suits/);
is(`fnModel('Y',[['A',.01],['A:B',.001],['C',.4]],'',' ')`, 'Y was clearly related to A and A × B.', /interaction means/); is(`fnModel('Y',[['A',.5]],'','')`, /No clear relationship/);
is(`fnDose([{g:'s',dose:5,lo:4,hi:7},{g:'t',dose:2,lo:1,hi:3}],'mg/L',95,'LC50')`, 't was the most sensitive (LC50 2 mg/L) and s the least (5 mg/L).'); is(`fnDose([{g:'',dose:5,lo:4,hi:Infinity}],'',95,'LC50')`, /4 to no upper limit/);
is(`fnSurvival({fits:[{g:'All',fit:{median:NaN,events:2,n:9}}],unit:''})`, /Fewer than half/); is(`fnMarkRecap(610,393,995,18)`, 'About 610 animals were present (95% interval 393 to 995).'); is(`fnMarkRecap(50,20,300,3)`, /About 50/, /Few marked animals/);
// distance sampling and behaviour (v1.71)
const DD = `{F:{n:80,w:120,p:.5},D:{animals:{D:92,lo:66,hi:130}},unit:'km2',what:'deer',sized:true,area:NaN}`;
is(`fnDistance(${DD})`, 'About 92 deer were present in each square kilometre (95% interval 66 to 130).', /Of the groups within/); is(`fnDistance({...${DD},unit:'ha',area:2})`, /About 0\.92 deer .* hectare/, /about 184 \(132 to 260\)/);
const BB = `{n:12,states:[{b:'Rest',m:40},{b:'Eat',m:30}]}`;
is(`fnBudget(${BB},null)`, 'Most time went to Rest (40%, mean of 12 subjects), then Eat (30%).'); is(`fnBudget(${BB},{groups:['A','B'],rows:[{b:'Eat',holm:.2,g:[{m:1},{m:9}]}]})`, /Most time/, /No behaviour differed clearly/); is(`fnBudget(${BB},{groups:['A','B'],rows:[{b:'Eat',holm:.01,g:[{m:1},{m:9}]}]})`, /Most time/, /Eat differed between the groups: B 9%, A 1%/);
is(`fnSequence({lev:['a','b'],nSub:3},{pval:.4,ph:[[NaN,.9],[.9,NaN]],z:[[0,1],[1,0]],chi:1,df:1,tot:9})`, /cannot be told apart/); is(`fnSequence({lev:['a','b'],nSub:3},{pval:.01,ph:[[NaN,.01],[.9,NaN]],z:[[0,3],[1,0]],chi:9,df:1,tot:90})`, 'a was followed by b more often than expected.', /pooled/); is(`fnSequence({lev:['a','b'],nSub:3},{pval:.01,ph:[[NaN,.01],[.9,NaN]],z:[[0,-3],[1,0]],chi:9,df:1,tot:90})`, /no single transition stands out/);
// repeated counts and functional diversity (v1.72)
const CC = `{total:210,totCI:[142,311],n:40,sumMax:122,p0:.34,lam:'x',p:''}`;
is(`fnCounts(${CC},'turtles',.81,4)`, 'About 210 turtles were present at the 40 sites (95% interval 142 to 311).', /122\. An animal had a 34% chance.*average conditions.*81%/);
const FF = `{sites:[{fdis:.2},{fdis:.4}]}`;
is(`fnFunctional(${FF},null,['A','B'])`, /most in their traits at B and least at A/); is(`fnFunctional(${FF},{sites:[{fric:{p:.01,ses:-3}},{fric:{p:.5,ses:1}}]},['A','B'])`, /most/, /^A fills less of the trait space than expected for its number of species\.$/); is(`fnFunctional(${FF},{sites:[{fric:{p:.9,ses:-1}},{fric:{p:.5,ses:1}}]},['A','B'])`, /most/, /No site fills clearly/);
// matrix models, feeding and networks (v1.73)
const MM = (l, x = '') => `{R:{lambda:${l}},P:{stages:['a','b']},what:[{j:1,kind:'survival',lambda:1.1},{j:0,kind:'reproduction',lambda:1.05}],what1:'seals'${x}}`;
is(`fnMatrix(${MM(1.1)})`, 'The number of seals grows by 10.0% a year (λ = 1.100) and doubles in about 7.3 years.', /^Survival of b matters most: 10% more would raise λ to 1\.100\.$/); is(`fnMatrix(${MM(.5)})`, /falls by 50% .* halves in about 1 year\./); is(`fnMatrix(${MM(1)})`, /stays about the same/);
is(`fnMatrix(${MM(1.02, ',boot:{lo:.95,hi:1.1}')})`, /grows/, /growth and decline are both possible/); is(`fnMatrix(${MM(1.2, ',S:{},sim:{log:-.1}')})`, /falls by 9\.5% a year in the long run/);
const FE = (t, no = false, L = "['']", x = '') => `fnFeeding({pick:{t:'${t}',F:[{noLimit:${no}}]},L:${L},unit:'hours',wide:1${x}},[[['max',3,2,4]],[['max',6,5,7]]])`;
is(FE('II'), 'One animal can eat at most about 3 items per hour (95% interval 2 to 4).', /levels off/); is(FE('III'), /at most/, /S-shaped/); is(FE('I'), /no upper limit/, /type I curve/); is(FE('II', true), /no upper limit/);
is(FE('II', false, "['A','B']", ',cmp:{p:.4}'), /\(A\) and .*\(B\)/, /do not differ clearly/); is(FE('II', false, "['A','B']", ',cmp:{p:.001}'), /at most/, /groups differ/);
const NN = (h, z, p) => `{R:{h2:{H2:${h}},nodf:{all:60},rows:{d:[.2,.9]},cols:{d:[.1,.3]},links:9,nr:3,nc:4,conn:.75},N:{h2:{z:${z},p:${p}},nodf:{z:${z},p:${p},mean:50}},rows:['x','y'],cols:['u','v'],bin:false}`;
is(`fnNetwork(${NN(.7, 3, .01)})`, 'The species are choosy (H2′ = 0.70), more than chance would give.', /more nested than chance.*most specialised species is y/); is(`fnNetwork(${NN(.1, -3, .01)})`, /accept many partners.*less than chance/, /less nested/); is(`fnNetwork(${NN(.3, 1, .4)})`, /no more than chance/, /not clearly more or less nested/); is(`fnNetwork({...${NN(.3, 1, .4)},bin:true})`, /9 of the 12 possible links/);
// water quality (v1.75)
const WQ = (sys, L) => `{system:'${sys}',R:{S:[${L.map(([s, v, lo = v, hi = v]) => `{site:${s},value:${v},lo:${lo},hi:${hi},cls:biClass('${sys}',${v})}`)}]}}`;
is(`fnWater(${WQ('cpcb', [["'A'", 7.2]])})`, 'The water at A is in class I (clean).', /^Saprobic score: A 7\.2\.$/); is(`fnWater(${WQ('cpcb', [["'A'", 4], ["'B'", 3.2, 2.9, 3.4]])})`, 'All 2 sites are in class III (moderate pollution).', /class of B is uncertain/);
is(`fnWater(${WQ('fbi', [["'A'", 7.5], ["'B'", 2]])})`, 'The water is cleanest at B (rated “excellent”) and most polluted at A (rated “very poor”).', /B 2, A 7.5|B 2.00, A 7.50/);
for (const [s, v, c] of [['cpcb', 7, 0], ['cpcb', 6.94, 1], ['cpcb', 6.95, 0], ['cpcb', 1.05, 3], ['cpcb', 1, 4], ['bmwp', 6, 1], ['bmwp', 6.01, 0], ['bmwp', 3.99, 3], ['fbi', 3.75, 0], ['fbi', 3.76, 1], ['fbi', 10, 6]]) { n++; assert.equal($(`biClass('${s}',${v})`), c, s + v); }
// typed names
const x = `'<img src=x onerror=1>'`;
// spatial statistics (v1.94)
const PT = (o, u = 'm', w = "''") => `Object.assign({n:50,D:{u:'${u}',what:${w}},T:1,at:2,up:true,p:.005,nn:.5,R:.7,RD:.6,pnn:.01,rmax:5,rs:[0,1,2,3],sign:[0,1,1,0]},${o})`, SAF = (n, o) => `Object.assign({D:{name:${n}},I:.4,E:-.02,pperm:.001,all:50,bands:[{to:30,I:.4,E:-.02,adj:.001},{to:60,I:.01,E:-.02,adj:.5}]},${o})`;
is(`fnPoints(${PT('{}')})`, 'The points are clustered, most clearly within 2 m of each other.'.replace('2 m', '2 m'), /closer than at random \(R = 0\.60/);
is(`fnPoints(${PT('{up:false,sign:[0,-1,-1,0],R:1.4,RD:1.3}')})`, 'The points are evenly spaced: fewer neighbours than at random, most clearly within 2 m.', /farther apart than/);
is(`fnPoints(${PT('{sign:[0,-1,0,1]}')})`, 'The points keep apart at short distances, but are clustered over larger ones.', /50 points/);
is(`fnPoints(${PT('{p:.4,sign:[0,0,0,0],pnn:.6}')})`, 'The points show no clear pattern: they could lie at random.', /much as at random/);
is(`fnMoran(${SAF("'pH'", '{}')})`, 'pH: places close together have similar values (Moran’s I = 0.40, p = 0.001).', /reaches to about 30 m/);
is(`fnMoran(${SAF("'pH'", '{I:-.3}')})`, 'pH: neighbouring places differ more than at random (Moran’s I = -0.30, p = 0.001).', /50 places/);
is(`fnMoran(${SAF("'pH'", '{pperm:.3}')})`, 'pH: no clear link between places close together (Moran’s I = 0.40, p = 0.300).', /50 places/);
// home range (v1.93)
const HA = (id, k95, k50) => `{id:${id},n:40,ud:[{pct:50,area:${k50}},{pct:95,area:${k95}}]}`, HX = (A, o = 'null') => `{unit:'ha',A:[${A}],ov:${o}}`;
is(`fnHome(${HX(HA("'All positions'", 125000, 25000))})`, 'The home range is 12.5 ha (95% kernel), with a core of 2.50 ha.', /40 positions of 1 animal/);
is(`fnHome(${HX([HA("'Hen'", 1e6, 1e5), HA("'Cock'", 3e6, 4e5)], '{HR:[[1,.6],[.2,1]]}')})`, 'Cock used the largest area, 300 ha (95% kernel), 3 times that of Hen (100 ha).', /Cock also used 60% of the home range of Hen/);
is(`fnHome(${HX([HA("'Hen'", 1e6, 1e5), HA("'Cock'", 1.01e6, 4e5)], '{HR:[[1,0],[0,1]]}')})`, 'Cock used the largest area, 101 ha (95% kernel); the others used about as much.', /do not overlap/);
// Cox regression (v1.92)
const CF = (c, o = '') => `{fit:{coef:[${c}],conf:.95,events:40,n:60,ids:null,terms:[1,2],lr:{p:.001},wald:{p:.02}${o}}}`, CC1 = (n, l, r, hr, p) => `{name:${n},level:${l},ref:${r},hr:${hr},lo:${hr / 2},hi:${hr * 2},p:${p}}`;
is(`fnCox(${CF(CC1("'Mass (kg)'", null, null, .25, .01))})`, 'The event came later with a higher Mass (kg) (hazard ratio 0.25, 95% interval 0.13 to 0.50 for 1 more).', /40 events among 60 individuals/);
is(`fnCox(${CF(CC1("'Soil'", "'Clay'", "'Sand'", 3, .01))})`, 'The event came sooner for Clay than for Sand (Soil: hazard ratio 3, 95% interval 1.50 to 6).', /other factors held the same/);
is(`fnCox(${CF(CC1("'Soil'", "'Clay'", "'Sand'", 3, .2))})`, 'No factor showed a clear effect on when the event happened.', /p = 0\.001/);
// enzyme kinetics and growth curves (v1.78)
const CX = (kind, m, F, o = '') => `{kind:'${kind}',pick:{m:'${m}',aicc:1,F:[${F}]},tab:[],L:[''],cols:{x:'S (mM)',y:'Rate (U)',i:'Salt (mM)'},cmp:null${o}}`;
is(`fnCurve(${CX('enzyme', 'mm', '{par:[50,2],ci:[[45,55],[1.5,Infinity]]}')})`, 'V<sub>max</sub> is 50 U (95% interval 45 to 55) and K<sub>m</sub> is 2 mM (95% interval 1.5 to no upper limit).', /half of its highest rate/);
is(`fnCurve(${CX('growth', 'gomp', '{par:[1234,2,1],ci:[[1000,2000],[1,3],[0,2]]}')})`, 'Growth levels off at about 1,234 U (95% interval 1,000 to 2,000).', /^Gompertz curve\./);
for (const c of [`fnPoints(${PT('{}', 'm', x)})`, `fnMoran(${SAF(x, '{}')})`, `fnHome(${HX([HA(x, 1e6, 1e5), HA(x, 2e6, 1e5)], '{HR:[[1,.6],[.2,1]]}')})`, `fnCox(${CF(CC1(x, x, x, 3, .01))})`, `fnCurve({kind:'enzyme',pick:{m:'comp',aicc:1,F:[{par:[5,2,1]},{par:[6,2,1]}]},tab:[],L:[${x},'B'],cols:{x:'a ('+${x}+')',y:${x},i:${x}},cmp:null})`, `fnWater(${WQ('cpcb', [[x, 4, 1, 8], ["'B'", 9]])})`, `fnMatrix({...${MM(1.1)},what1:${x},P:{stages:['a',${x}]}})`, `fnFeeding({pick:{t:'II',F:[{}]},L:[${x},'B'].map(esc),unit:${x},wide:1},[[['max',3,2,4]],[['max',6,5,7]]])`, `fnNetwork({...${NN(.7, 3, .01)},rows:['x',${x}]})`, `fnCounts(${CC},${x},.8,4)`, `fnFunctional(${FF},{sites:[{fric:{p:.01,ses:-3}},{fric:{p:.01,ses:3}}]},[${x},'B'])`, `fnDistance({...${DD},what:${x}})`, `fnBudget({n:2,states:[{b:${x},m:9}]},{groups:[${x},'B'],rows:[{b:${x},holm:.01,g:[{m:1},{m:9}]}]})`, `fnSequence({lev:[${x},'b'],nSub:3},{pval:.01,ph:[[NaN,.01],[.9,NaN]],z:[[0,3],[1,0]],chi:9,df:1,tot:90})`, `fnDiversity({S:2,N:5,ints:true,H:1,gini:.5,J:.9},{name:${x},count:3})`, `fnCompare({H:1},{H:2},${x},${x},.01)`, `fnIVI([{name:${x},IVI:9},{name:${x},IVI:8}],300)`, `fnSelection({rows:[{name:${x},verdict:'preferred'}],pchi:.01,chi:9,df:2,n:50})`, `fnNiche({pianka:.6},{BA:.4},{BA:.3},${x},${x})`, `fnAssoc({p:.01,a:9,ea:5,n:20},${x},${x})`, `fnModel(${x},[[${x},.01],[${x},.4]],'','')`, `fnDose([{g:${x},dose:5},{g:${x},dose:2}],${x},95,'LC50')`, `fnSurvival({fits:[{g:${x},fit:{median:3}},{g:${x},fit:{median:4}}],unit:${x},test:{p:.01}})`, `fnMantel(.4,.01,${x})`, `fnPCQ({tab:[{species:${x},ivi:3}],pollard:9,ciLo:1,ciHi:20,P:20})`]) { const r = $(c); n++; assert.ok(!(r.h + r.m).includes('<img'), c); }
// every mark of a chart is drawn at finite positions
for (let k = 0; k < 6; k++) { n++; assert.doesNotMatch($(`chMark(${k},10,10,3,'')`), /NaN|undefined/); }
console.log(`Findings of the field methods: ${n} checks of direction, wording and escaping passed.`);
