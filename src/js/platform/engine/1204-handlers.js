/*fc-engine:begin*/
/* ===================== v1.90 — reading the instruction of a button =====================
   Buttons and boxes carry data-onclick="…" (data-onchange, data-oninput …) in place of onclick="…". The browser never runs that text as code, so
   the security policy can refuse all code inside the page's HTML. The text is read here, as a small part of JavaScript: calls, values, simple
   assignments, if, and => functions. Which names it may use is a fixed list (platform/1204-handler-names.js, written by tools/handlers.mjs).
   Pure functions. */
const FCH_PREC={'??':1,'||':1,'&&':2,'==':3,'!=':3,'===':3,'!==':3,'<':4,'>':4,'<=':4,'>=':4,'in':4,'+':5,'-':5,'*':6,'/':6,'%':6};
const FCH_NEVER=new Set(['constructor','__proto__','prototype','__defineGetter__','__defineSetter__','__lookupGetter__','__lookupSetter__','defaultView','contentWindow','ownerDocument']);
function fchTokens(s){const T=[],rx=/\s+|(\d+(?:\.\d+)?|\.\d+)|([A-Za-z_$][\w$]*)|('(?:[^'\\]|\\[\s\S])*'|"(?:[^"\\]|\\[\s\S])*")|(=>|===|!==|==|!=|<=|>=|&&|\|\||\?\?|\?\.|\+\+|--|\+=|-=|[-+*\/%<>=!?:;,.()[\]{}])/y;
 const un=q=>q.slice(1,-1).replace(/\\(u[\da-fA-F]{4}|x[\da-fA-F]{2}|[\s\S])/g,(_,c)=>c.length>1?String.fromCharCode(parseInt(c.slice(1),16)):({n:'\n',t:'\t',r:'\r',b:'\b',f:'\f',v:'\v','0':'\0','\n':''}[c]??c));
 while(rx.lastIndex<s.length){const at=rx.lastIndex,m=rx.exec(s);if(!m)throw new Error('A sign that cannot be read: '+s.slice(at,at+20));if(m[1]!==undefined)T.push({t:'v',v:+m[1]});else if(m[2]!==undefined)T.push({t:'i',v:m[2]});else if(m[3]!==undefined)T.push({t:'v',v:un(m[3])});else if(m[4]!==undefined)T.push({t:'o',v:m[4]})}return T}
function fchParse(src){const T=fchTokens(src);let p=0;const is=v=>T[p]&&T[p].t==='o'&&T[p].v===v,kw=v=>T[p]&&T[p].t==='i'&&T[p].v===v,eat=v=>is(v)?(p++,true):false,bad=()=>{throw new Error('The instruction cannot be read near '+JSON.stringify(T.slice(p,p+3).map(x=>x.v).join(' '))+' in: '+src.slice(0,160))},need=v=>{if(!eat(v))bad()},name=()=>{if(!T[p]||T[p].t!=='i')bad();return T[p++].v};
 const block=()=>{need('{');const L=[];while(!is('}')){if(p>=T.length)bad();if(eat(';'))continue;L.push(stmt())}p++;return {k:'block',L}};
 const stmt=()=>{if(is('{'))return block();if(kw('if')){p++;need('(');const c=expr();need(')');const a=stmt();let b=null;const q=p;while(eat(';'));if(kw('else')){p++;b=stmt()}else p=q;return {k:'if',c,a,b}}
  if(kw('return')){p++;const v=is(';')||is('}')||p>=T.length?null:expr();end();return {k:'return',v}}
  if(kw('try')){p++;const a=block();if(!kw('catch'))bad();p++;let n=null;if(eat('(')){n=name();need(')')}return {k:'try',a,n,b:block()}}
  if(kw('const')||kw('let')){p++;const D=[];do{const n=name();need('=');D.push([n,asg()])}while(eat(','));end();return {k:'let',D}}
  for(const w of ['var','for','while','function','class','throw','import','await','switch','with'])if(kw(w))bad();
  const e=expr();end();return {k:'expr',e}};
 const end=()=>{if(p<T.length&&!is('}')&&!eat(';')&&!(T[p-1]&&T[p-1].v==='}'))bad()};
 const expr=()=>{let e=asg();while(eat(','))e={k:'seq',a:e,b:asg()};return e};
 const arrow=()=>{const q=p;let P=null;if(T[p]&&T[p].t==='i'&&T[p+1]&&T[p+1].v==='=>'&&T[p+1].t==='o'){P=[T[p].v];p+=2}else if(is('(')){const A=[];let j=p+1;while(T[j]&&T[j].t==='i'){A.push(T[j].v);j++;if(T[j]&&T[j].v===',')j++;else break}if(T[j]&&T[j].t==='o'&&T[j].v===')'&&T[j+1]&&T[j+1].t==='o'&&T[j+1].v==='=>'){P=A;p=j+2}}if(!P){p=q;return null}return {k:'fn',P,b:is('{')?block():{k:'return',v:asg()}}};
 const asg=()=>{const f=arrow();if(f)return f;const l=cond();for(const o of ['=','+=','-='])if(is(o)){if(l.k!=='id'&&l.k!=='get')bad();p++;return {k:'set',o,l,r:asg()}}return l};
 const cond=()=>{const c=bin(0);if(eat('?')){const a=asg();need(':');return {k:'if?',c,a,b:asg()}}return c};
 const bin=lv=>{let l=un();for(;;){const t=T[p],q=t&&(t.t==='o'||t.v==='in')?FCH_PREC[t.v]:0;if(!q||q<=lv)return l;p++;l={k:'bin',o:t.v,l,r:bin(q)}}};
 const un=()=>{for(const o of ['!','-','+'])if(is(o)){p++;return {k:'un',o,e:un()}}if(kw('typeof')){p++;return {k:'un',o:'typeof',e:un()}}if(kw('delete')){p++;const e=post();if(e.k!=='get')bad();return {k:'del',e}}for(const o of ['++','--'])if(is(o)){p++;const e=post();return {k:'step',o,e,pre:true}}return post()};
 const args=()=>{const A=[];while(!is(')')){if(eat('.')){need('.');need('.');A.push({k:'spread',e:asg()})}else A.push(asg());if(!eat(','))break}need(')');return A};
 const post=()=>{let e=prim();for(;;){if(eat('.'))e={k:'get',o:e,p:{k:'v',v:name()}};else if(eat('?.')){if(eat('('))e={k:'call',f:e,A:args(),opt:true};else if(eat('[')){e={k:'get',o:e,p:expr(),opt:true};need(']')}else e={k:'get',o:e,p:{k:'v',v:name()},opt:true}}else if(eat('[')){e={k:'get',o:e,p:expr(),dyn:true};need(']')}else if(eat('('))e={k:'call',f:e,A:args()};else if(is('++')||is('--'))e={k:'step',o:T[p++].v,e,pre:false};else return e}};
 const prim=()=>{const t=T[p];if(!t)bad();if(t.t==='v'){p++;return {k:'v',v:t.v}}if(t.t==='i'){p++;const c={true:true,false:false,null:null,undefined:undefined};if(Object.prototype.hasOwnProperty.call(c,t.v))return {k:'v',v:c[t.v]};if(t.v==='new'){let c={k:'id',n:name()};while(eat('.'))c={k:'get',o:c,p:{k:'v',v:name()}};need('(');return {k:'new',c,A:args()}}return {k:'id',n:t.v}}
  if(eat('(')){const e=expr();need(')');return e}if(eat('[')){const A=[];while(!is(']')){if(eat('.')){need('.');need('.');A.push({k:'spread',e:asg()})}else A.push(asg());if(!eat(','))break}need(']');return {k:'arr',A}}
  if(eat('{')){const A=[];while(!is('}')){if(eat('.')){need('.');need('.');A.push([null,asg()]);if(!eat(','))break;continue}const q=T[p++];if(!q||(q.t==='o'))bad();const n=String(q.v);A.push([n,eat(':')?asg():{k:'id',n}]);if(!eat(','))break}need('}');return {k:'obj',A}}return bad()};
 const L=[];while(p<T.length){if(eat(';'))continue;L.push(stmt())}return {k:'block',L}}
/* names: {name: {get, set?}}; props: Set of allowed property names; own: this, event */
function fchRun(ast,names,props,own){const RET={},FN=(()=>0).constructor,key=(n,v)=>{const q=typeof v==='symbol'?'':String(v);if(FCH_NEVER.has(q)||(!n.dyn&&!props.has(q)))throw new Error(`The name “${q}” is not allowed in a button.`);return q},hasOwn=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const find=(n,S)=>{for(let s=S;s;s=s.up)if(hasOwn(s.v,n))return s.v;return null};
 const get=(n,S)=>{const s=find(n,S);if(s)return s[n];if(!hasOwn(names,n))throw new Error(`The name “${n}” is not allowed in a button.`);return names[n].get()};
 const put=(l,v,S)=>{if(l.k==='id'){const s=find(l.n,S);if(s){s[l.n]=v;return v}if(!hasOwn(names,l.n)||!names[l.n].set)throw new Error(`“${l.n}” cannot be changed from a button.`);names[l.n].set(v);return v}const o=ev(l.o,S),k=key(l,ev(l.p,S));o[k]=v;return v};
 const list=(A,S)=>{const o=[];for(const a of A)if(a.k==='spread')for(const x of ev(a.e,S))o.push(x);else o.push(ev(a,S));return o};
 const BIN={'+':(a,b)=>a+b,'-':(a,b)=>a-b,'*':(a,b)=>a*b,'/':(a,b)=>a/b,'%':(a,b)=>a%b,'==':(a,b)=>a==b,'!=':(a,b)=>a!=b,'===':(a,b)=>a===b,'!==':(a,b)=>a!==b,'<':(a,b)=>a<b,'>':(a,b)=>a>b,'<=':(a,b)=>a<=b,'>=':(a,b)=>a>=b,'in':(a,b)=>a in b};
 const SKIP={};
 const ref=(e,S)=>{/* value and the object it belongs to, for calls; SKIP after ?. on nothing */if(e.k!=='get')return [undefined,e.k==='call'?call(e,S):ev(e,S)];const [,o]=e.o.k==='get'||e.o.k==='call'?ref(e.o,S):[0,ev(e.o,S)];if(o===SKIP||(e.opt&&(o===null||o===undefined)))return [undefined,SKIP];const k=key(e,ev(e.p,S));return [o,o[k]]};
 const call=(e,S)=>{const [t,f]=ref(e.f,S);if(f===SKIP||(e.opt&&(f===null||f===undefined)))return SKIP;if(typeof f!=='function')throw new TypeError((e.f.n||(e.f.p&&e.f.p.v)||'This')+' is not a function');if(f===FN)throw new Error('Not allowed in a button.');return f.apply(t,list(e.A,S))};
 const ev=(e,S)=>{switch(e.k){case 'v':return e.v;case 'id':return get(e.n,S);case 'get':{const v=ref(e,S)[1];return v===SKIP?undefined:v}case 'call':{const v=call(e,S);return v===SKIP?undefined:v}
  case 'new':{const C=ev(e.c,S);if(C===FN)throw new Error('Not allowed in a button.');return new C(...list(e.A,S))}
  case 'arr':return list(e.A,S);case 'obj':{const o={};for(const [n,v] of e.A){if(n===null){Object.assign(o,ev(v,S));continue}if(FCH_NEVER.has(n))throw new Error('Not allowed in a button.');o[n]=ev(v,S)}return o}
  case 'fn':return (...a)=>{const V={};e.P.forEach((n,i)=>V[n]=a[i]);const r=run(e.b,{v:V,up:S});return r&&r.R===RET?r.v:undefined};
  case 'seq':ev(e.a,S);return ev(e.b,S);case 'if?':return ev(e.c,S)?ev(e.a,S):ev(e.b,S);
  case 'un':if(e.o==='typeof'){if(e.e.k==='id'&&!find(e.e.n,S)&&!hasOwn(names,e.e.n))return 'undefined';try{return typeof ev(e.e,S)}catch(x){if(x&&x.name==='ReferenceError')return 'undefined';throw x}}{const v=ev(e.e,S);return e.o==='!'?!v:e.o==='-'?-v:+v}
  case 'bin':if(e.o==='&&')return ev(e.l,S)&&ev(e.r,S);if(e.o==='||')return ev(e.l,S)||ev(e.r,S);if(e.o==='??')return ev(e.l,S)??ev(e.r,S);return BIN[e.o](ev(e.l,S),ev(e.r,S));
  case 'set':{if(e.o==='=')return put(e.l,ev(e.r,S),S);const a=ev(e.l,S),b=ev(e.r,S);return put(e.l,e.o==='+='?a+b:a-b,S)}
  case 'del':{const o=ev(e.e.o,S);return delete o[key(e.e,ev(e.e.p,S))]}
  case 'step':{const a=+ev(e.e,S),b=e.o==='++'?a+1:a-1;put(e.e,b,S);return e.pre?b:a}}throw new Error('Unknown part '+e.k)};
 const run=(s,S)=>{switch(s.k){case 'block':{const I={v:{},up:S};for(const x of s.L){const r=run(x,I);if(r)return r}return null}case 'expr':ev(s.e,S);return null;case 'if':return ev(s.c,S)?run(s.a,S):s.b?run(s.b,S):null;case 'return':return {R:RET,v:s.v?ev(s.v,S):undefined};case 'let':for(const [n,v] of s.D)S.v[n]=ev(v,S);return null;
  case 'try':try{return run(s.a,S)}catch(e){return run(s.b,{v:s.n?{[s.n]:e}:{},up:S})}}throw new Error('Unknown part '+s.k)};
 const r=run(ast,{v:own,up:null});return r?r.v:undefined}
/* every name, property and changed name that an instruction uses (for the list of tools/handlers.mjs and the tests) */
function fchUses(ast){const ids=new Set(),sets=new Set(),props=new Set();const w=(e,L)=>{if(!e||typeof e!=='object')return;if(Array.isArray(e)){for(const x of e)w(x,L);return}
 if(e.k==='id'){if(!L.has(e.n))ids.add(e.n);return}if(e.k==='v')return;if(e.k==='fn'){w(e.b,new Set([...L,...e.P]));return}if(e.k==='try'){w(e.a,L);w(e.b,new Set([...L,e.n]));return}if(e.k==='block'){const M=new Set(L);for(const s of e.L){w(s,M)}return}if(e.k==='let'){for(const [n,v] of e.D){w(v,L);L.add(n)}return}
 if(e.k==='obj'){for(const [,v] of e.A)w(v,L);return}if(e.k==='get'){if(!e.dyn&&e.p.k==='v')props.add(e.p.v);else w(e.p,L);w(e.o,L);return}if((e.k==='set'||e.k==='step')){const l=e.k==='set'?e.l:e.e;if(l.k==='id'&&!L.has(l.n))sets.add(l.n)}for(const k of Object.keys(e))if(k!=='k'&&k!=='o'||typeof e[k]==='object')w(e[k],L)};w(ast,new Set(['this','event']));return {ids,sets,props}}
/*fc-engine:end*/
