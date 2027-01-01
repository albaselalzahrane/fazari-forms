(()=>{'use strict';
const URL_='https://yaosmttsqrkyyvduboop.supabase.co',KEY='sb_publishable_AQqDFiN5X64kYDbIKuXiGA_VVeoEM2q';
const $=i=>document.getElementById(i),bar=$('bar'),fr=$('fr'),cover=$('cover'),box=$('box'),st=$('st');
const enc=new TextEncoder(),dec=new TextDecoder(),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const IDLE=60*60e3;
/* رقم نسخة الموقع: إذا نُشر أحدث منه أعاد التبويب تحميل نفسه بعد اكتمال الحفظ */
const BUILD=13;const newer=v=>{if(!(v>BUILD))return false;try{const t=JSON.parse(sessionStorage.getItem('fzg_up')||'{}');if(t.v===v&&Date.now()-t.at<11*60e3)return false;sessionStorage.setItem('fzg_up',JSON.stringify({v,at:Date.now()}));return true}catch(_){return false}};
let upAt=Date.now();const upgrade=async()=>{if(Date.now()-upAt<60e3)return;upAt=Date.now();try{const m=await(await fetch('m.json',{cache:'no-store'})).json();if(!(m.app>BUILD)||!live&&!standby||claiming||checking||!cover.hidden||live&&(!await sync()||pending())||standby&&problem)return;if(newer(m.app)){live=standby=false;stopGuide();location.reload()}}catch(_){}};
/* ---------- الاتصال والدخول ---------- */
let sess=null;try{sess=JSON.parse(sessionStorage.getItem('fzg_sess')||'null')}catch(_){}
const setSess=s=>{sess=s;try{s?sessionStorage.setItem('fzg_sess',JSON.stringify(s)):sessionStorage.removeItem('fzg_sess')}catch(_){}};
class NetErr extends Error{}class AuthErr extends Error{}class Moved extends Error{}
const req=async(path,body,token)=>{let r;try{r=await fetch(URL_+path,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)})}catch(e){throw new NetErr('net')}
 let j=null;try{j=await r.json()}catch(_){}return{ok:r.ok,status:r.status,j}};
const keepSess=j=>setSess({a:j.access_token,r:j.refresh_token,x:Date.now()+(j.expires_in-90)*1e3});
let refreshing=null;
const token=async()=>{if(!sess)throw new AuthErr('auth');if(Date.now()<sess.x)return sess.a;
 refreshing??=(async()=>{const r=await req('/auth/v1/token?grant_type=refresh_token',{refresh_token:sess.r});if(!r.ok){if(r.status>=500||r.status===429)throw new NetErr('net');throw new AuthErr('auth')}keepSess(r.j)})().finally(()=>refreshing=null);
 await refreshing;return sess.a};
const rpc=async(fn,args)=>{const r=await req('/rest/v1/rpc/'+fn,args,await token());if(r.ok)return r.j;
 const m=r.j?.message||'';if(m.includes('session_moved'))throw new Moved('moved');if(r.status===401){if(sess)sess.x=0;throw new NetErr('retry')}if(m.includes('not_owner'))throw new AuthErr('owner');if(r.status>=500||r.status===429)throw new NetErr('server');throw Error(m||'HTTP '+r.status)};
const hex=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(t)))].map(x=>x.toString(16).padStart(2,'0')).join('');
const mail=async u=>'g-'+(await hex(u.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' '))).slice(0,24)+'@guide.fazari-school.app';
/* ---------- ترميز القيم ---------- */
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const pipe=(u,t)=>new Response(new Blob([u]).stream().pipeThrough(t));
const zip=async t=>t.length<800?'r'+t:'z'+b64(new Uint8Array(await pipe(enc.encode(t),new CompressionStream('gzip')).arrayBuffer()));
const unzip=async v=>v[0]==='r'?v.slice(1):pipe(un64(v.slice(1)),new DecompressionStream('gzip')).text();
const T=x=>Object.prototype.toString.call(x).slice(8,-1);
async function pack(x){const t=T(x);if(x===undefined)return{__fz7:'undefined'};if(typeof x==='bigint')return{__fz7:'bigint',value:String(x)};if(t==='Date')return{__fz7:'date',value:x.toISOString()};
 if(t==='Blob'||t==='File')return{__fz7:'blob',type:x.type,name:x.name,value:b64(new Uint8Array(await x.arrayBuffer()))};
 if(t==='ArrayBuffer')return{__fz7:'b64',type:t,value:b64(new Uint8Array(x))};if(ArrayBuffer.isView(x))return{__fz7:'b64',type:t,value:b64(new Uint8Array(x.buffer,x.byteOffset,x.byteLength))};
 if(t==='Map')return{__fz7:'map',value:await pack([...x])};if(t==='Set')return{__fz7:'set',value:await pack([...x])};
 if(Array.isArray(x)){const o=[];for(const v of x)o.push(v&&typeof v==='object'||v===undefined?await pack(v):v);return o}
 if(x&&typeof x==='object'){const o={};for(const k of Object.keys(x)){const v=x[k];o[k]=v===null||typeof v!=='object'&&v!==undefined&&typeof v!=='bigint'?v:await pack(v)}return o}return x}
function unpack(x){if(Array.isArray(x))return x.map(unpack);if(!x||typeof x!=='object')return x;
 switch(x.__fz7){case'undefined':return undefined;case'date':return new Date(x.value);case'bigint':return BigInt(x.value);case'map':return new Map(unpack(x.value));case'set':return new Set(unpack(x.value));
 case'blob':return x.name?new File([un64(x.value)],x.name,{type:x.type}):new Blob([un64(x.value)],{type:x.type});
 case'b64':{const a=un64(x.value);if(x.type==='ArrayBuffer')return a.buffer;return new window[x.type](a.buffer)}
 case'bytes':{const a=Uint8Array.from(x.value);if(x.type==='ArrayBuffer')return a.buffer;return window[x.type]?new window[x.type](a.buffer):a}}
 return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,unpack(v)]))}
/* ---------- مخزن السجلات الكبيرة ----------
   بعض المتصفحات (Safari) تضيق مساحة localStorage فيها. ما لا يتسع له يُحفظ في IndexedDB ويُقدَّم للبرامج كأنه في localStorage. */
const big=new Map(),bigDirty=new Set();let bigDb=null,bigRun=null;
const bigOpen=()=>new Promise((y,n)=>{const r=indexedDB.open('fzg_big',1);r.onupgradeneeded=()=>r.result.createObjectStore('v');r.onsuccess=()=>{r.result.onversionchange=()=>{bigDb?.close();bigDb=null};y(r.result)};r.onerror=()=>n(r.error)});
const bigLoad=async()=>{bigDb??=await bigOpen();if(bigDirty.size||bigRun)return;const o=bigDb.transaction('v').objectStore('v');const[k,v]=await new Promise((y,n)=>{const a=o.getAllKeys(),b=o.getAll();b.onsuccess=()=>y([a.result,b.result]);b.onerror=()=>n(b.error)});big.clear();k.forEach((x,i)=>big.set(x,v[i]))};
const bigSave=()=>bigRun??=(async()=>{await 0;while(bigDirty.size){const ks=[...bigDirty];bigDirty.clear();bigDb??=await bigOpen();await new Promise((y,n)=>{const t=bigDb.transaction('v','readwrite'),o=t.objectStore('v');for(const k of ks)big.has(k)?o.put(big.get(k),k):o.delete(k);t.oncomplete=y;t.onerror=t.onabort=()=>n(t.error)})}})().catch(e=>console.error('big',e)).finally(()=>{bigRun=null;if(bigDirty.size)bigSave()});
const bigSet=(k,v)=>{v===null?big.delete(k):big.set(k,v);bigDirty.add(k);bigSave()};
window.FZGhook=w=>{try{const P=w.Storage.prototype;if(P.__fzgBig)return;Object.defineProperty(P,'__fzgBig',{value:1});if(w!==window)for(const e of['pointerdown','mousedown','touchstart','click','keydown','beforeinput'])w.addEventListener(e,x=>{if(!guarded())return;x.stopImmediatePropagation();if(x.cancelable)x.preventDefault();if(standby)reclaim()},{capture:true,passive:false});const L=w.localStorage,G=P.getItem,S=P.setItem,R=P.removeItem,K=P.key,C=P.clear,N=Object.getOwnPropertyDescriptor(P,'length');
 P.getItem=function(k){k=String(k);return this===L&&big.has(k)?big.get(k):G.call(this,k)};
 P.setItem=function(k,v){k=String(k);v=String(v);if(this!==L)return S.call(this,k,v);if(big.has(k)){bigSet(k,v);return}try{S.call(this,k,v)}catch(e){if(e.name!=='QuotaExceededError')throw e;R.call(this,k);bigSet(k,v)}};
 P.removeItem=function(k){k=String(k);if(this===L&&big.has(k))bigSet(k,null);return R.call(this,k)};
 P.key=function(i){if(this!==L)return K.call(this,i);const n=N.get.call(this);return i<n?K.call(this,i):[...big.keys()][i-n]??null};
 Object.defineProperty(P,'length',{configurable:true,enumerable:true,get(){return N.get.call(this)+(this===L?big.size:0)}});
 P.clear=function(){if(this===L)for(const k of[...big.keys()])bigSet(k,null);return C.call(this)};
 /* البرامج المضمنة تحصل على نفس المخزن قبل تشغيل أي كود فيها */
 const F=w.HTMLIFrameElement.prototype,D=Object.getOwnPropertyDescriptor(F,'srcdoc'),A=w.Element.prototype.setAttribute;const add=h=>{h=String(h);return h.includes(BOOT)?h:h.replace(/^(\s*(?:<!doctype[^>]*>)?\s*(?:<!--[\s\S]*?-->\s*)*(?:<html[^>]*>)?\s*(?:<head[^>]*>)?)/i,(m)=>m+BOOT)};
 Object.defineProperty(F,'srcdoc',{...D,set(h){D.set.call(this,add(h))}});
 w.Element.prototype.setAttribute=function(n,v){return A.call(this,n,String(n).toLowerCase()==='srcdoc'&&this instanceof w.HTMLIFrameElement?add(v):v)};
}catch(e){console.error('hook',e)}};
const BOOT='<script>try{top.FZGhook(window)}catch(e){}<\/script>'.replace('<\\/','</');
FZGhook(window);
/* ---------- مخزن الجهاز ---------- */
const P=r=>new Promise((y,n)=>{r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)});
const done=t=>new Promise((y,n)=>{t.oncomplete=()=>y();t.onerror=t.onabort=()=>n(t.error||Error('idb'))});
const skipL=k=>/^(sb-|fzg_|fz24_diag_log$)/.test(k),skipD=n=>!n||/^fzg_/.test(n);
const dbNames=async()=>(await indexedDB.databases()).map(d=>d.name).filter(n=>!skipD(n));
const openOld=n=>new Promise((y,j)=>{const r=indexedDB.open(n);r.onupgradeneeded=()=>r.transaction.abort();r.onsuccess=()=>y(r.result);r.onerror=()=>j(r.error);r.onblocked=()=>j(Error('blocked'))});
const schemaOf=db=>{const names=[...db.objectStoreNames];if(!names.length)return{version:db.version,stores:[]};const t=db.transaction(names,'readonly');return{version:db.version,stores:names.map(n=>{const s=t.objectStore(n);return{name:n,keyPath:s.keyPath,autoIncrement:s.autoIncrement,indices:[...s.indexNames].map(i=>{const x=s.index(i);return{name:i,keyPath:x.keyPath,unique:x.unique,multiEntry:x.multiEntry}})}})}};
const ensure=(name,sc)=>new Promise((y,j)=>{const r=indexedDB.open(name);let made=false;
 r.onupgradeneeded=()=>{made=true;r.transaction.abort()};
 r.onsuccess=()=>y(r.result);
 r.onerror=()=>{if(!made)return j(r.error);const q=indexedDB.open(name,sc.version);q.onupgradeneeded=()=>{for(const s of sc.stores){if(q.result.objectStoreNames.contains(s.name))continue;const o=q.result.createObjectStore(s.name,{keyPath:s.keyPath,autoIncrement:s.autoIncrement});for(const i of s.indices||[])o.createIndex(i.name,i.keyPath,{unique:i.unique,multiEntry:i.multiEntry})}};q.onsuccess=()=>y(q.result);q.onerror=()=>j(q.error)}});
const rk=(d,s,k)=>'R|'+JSON.stringify([d,s,k]);
/* قراءة قواعد البيانات سجلًا سجلًا. only: مجموعة «قاعدة|مخزن» أو null للكل */
async function readDbs(only,each){for(const n of await dbNames()){if(only&&![...only].some(x=>x.startsWith(n+'|')))continue;
 let db;try{db=await openOld(n)}catch(_){continue}
 try{const sc=schemaOf(db);await each('S|'+n,JSON.stringify(sc));
  for(const s of sc.stores){if(only&&!only.has(n+'|'+s.name))continue;const t=db.transaction(s.name,'readonly').objectStore(s.name);const[ks,vs]=await Promise.all([P(t.getAllKeys()),P(t.getAll())]);
   for(let i=0;i<ks.length;i++)await each(rk(n,s.name,await pack(ks[i])),JSON.stringify(await pack(vs[i])),n+'|'+s.name);await each(null,null,n+'|'+s.name)}
 }finally{db.close()}}}
let hc=null;/* اتصالات مؤقتة أثناء الجلب */
async function localText(k){if(hc&&k[0]==='R'){const[d,s,key]=JSON.parse(k.slice(2));if(!hc.has(d))hc.set(d,(await dbNames()).includes(d)?await openOld(d):null);const db=hc.get(d);if(!db||!db.objectStoreNames.contains(s))return null;const o=db.transaction(s,'readonly').objectStore(s),q=unpack(key);const[a,b]=await Promise.all([P(o.getKey(q)),P(o.get(q))]);return a===undefined?null:JSON.stringify(await pack(b))}
 if(k[1]!=='|')return null;const kind=k[0];if(kind==='L')return localStorage.getItem(k.slice(2));
 if(kind==='S'){const n=k.slice(2);if(!(await dbNames()).includes(n))return null;const db=await openOld(n);try{return JSON.stringify(schemaOf(db))}finally{db.close()}}
 const[d,s,key]=JSON.parse(k.slice(2));if(!(await dbNames()).includes(d))return null;const db=await openOld(d);try{if(!db.objectStoreNames.contains(s))return null;const o=db.transaction(s,'readonly').objectStore(s),q=unpack(key);if(await P(o.getKey(q))===undefined)return null;return JSON.stringify(await pack(await P(o.get(q))))}finally{db.close()}}
/* كتابة خريطة مفاتيح→نصوص (null يعني حذف) في مخزن الجهاز */
let why={};const note=(d,e)=>{const m=(e?.name||'Error')+': '+String(e?.message||e).slice(0,90);(why[d]??={})[m]=(why[d][m]||0)+1};
const putRows=async(db,s,rows)=>{const t=db.transaction(s,'readwrite'),o=t.objectStore(s),w=done(t);w.catch(()=>{});try{for(const[,key,v]of rows){const q=unpack(key);if(v==null)o.delete(q);else{const x=unpack(JSON.parse(v));o.keyPath===null?o.put(x,q):o.put(x)}}}catch(e){try{t.abort()}catch(_){}throw e}await w};
async function writeLocal(map){const bad=[],by={};why={};
 for(const[k,v]of map)if(k[0]==='S'&&v!=null)(by[k.slice(2)]??={rows:[]}).sc=JSON.parse(v);
 for(const[k,v]of map){if(k[0]==='L'){const n=k.slice(2);try{v==null?localStorage.removeItem(n):localStorage.setItem(n,v)}catch(e){note('localStorage',e);bad.push(k)}}
  else if(k[0]==='R'){const[d,s,key]=JSON.parse(k.slice(2));(by[d]??={rows:[]}).rows.push([s,key,v,k])}}
 for(const d in by){let db;try{if(!by[d].sc&&!(await dbNames()).includes(d)){const v=await rpc('guide_get',{p_keys:['S|'+d]});if(!v[0]?.v)throw Error('schema');by[d].sc=JSON.parse(await unzip(v[0].v))}
   db=by[d].sc?await ensure(d,by[d].sc):await openOld(d);const g={};for(const r of by[d].rows)(g[r[0]]??=[]).push(r);
   for(const s in g){if(!db.objectStoreNames.contains(s)){bad.push(...g[s].map(r=>r[3]));continue}
    for(let i=0;i<g[s].length;i+=300){const c=g[s].slice(i,i+300);try{await putRows(db,s,c)}catch(_){for(const x of c)try{await putRows(db,s,[x])}catch(e){note(d+'/'+s,e);bad.push(x[3])}}}}
  }catch(e){if(e instanceof NetErr||e instanceof AuthErr)throw e;note(d,e);bad.push(...by[d].rows.map(r=>r[3]))}finally{db?.close()}}
 return bad}
/* ---------- سجل المزامنة ---------- */
let blocked=new Set();
let standby=false,checking=false,claiming=null,myRev=0,seenRev=0,hidAt=0;const guarded=()=>standby||checking;
let bdb=null,base=new Map(),lastL=new Map(),sid='',live=false,dirty=new Set(),fullDue=true,busy=null,lastFull=0,problem='';
const openBase=async()=>{if(bdb)return;const r=indexedDB.open('fzg_sync',1);r.onupgradeneeded=()=>r.result.createObjectStore('base');bdb=await P(r);bdb.onversionchange=()=>{bdb?.close();bdb=null}};
const loadBase=async()=>{await openBase();const o=bdb.transaction('base').objectStore('base');const[k,v]=await Promise.all([P(o.getAllKeys()),P(o.getAll())]);base=new Map(k.map((x,i)=>[x,v[i]]))};
const saveBase=async rows=>{const t=bdb.transaction('base','readwrite'),o=t.objectStore('base'),w=done(t);for(const[k,v]of rows){base.set(k,v);o.put(v,k)}await w};
const dropBase=async ks=>{if(!ks.size)return;const t=bdb.transaction('base','readwrite'),o=t.objectStore('base'),w=done(t);for(const k of ks){base.delete(k);o.delete(k)}await w};
const H=t=>t==null?Promise.resolve('-'):hex(t);
const CH=2e6;
async function push(q){let items=[],size=0,meta=[];const flush=async()=>{if(!items.length)return;const r=await rpc('guide_push',{p_sid:sid,p_items:items});const rv=new Map(r.map(x=>[x.k,x.rev]));await saveBase(meta.map(([k,h])=>[k,{h,rev:rv.get(k)}]));for(const x of r)if(x.rev>myRev)myRev=x.rev;items=[];meta=[];size=0};
 for(const[k,t]of q){const h=await H(t);if(t==null){items.push({k,v:null})}else{const v=await zip(t);
   if(v.length>CH){const up=crypto.randomUUID();let i=0;for(let p=0;p<v.length;p+=CH)await rpc('guide_part',{p_sid:sid,p_up:up,p_i:i++,p_v:v.slice(p,p+CH)});items.push({k,up,parts:i});meta.push([k,h]);await flush();continue}
   else{items.push({k,v});size+=v.length}}
  meta.push([k,h]);if(items.length>=150||size>CH)await flush()}
 await flush()}
async function collect(full){const q=new Map(),now=new Map();for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!skipL(k))now.set(k,localStorage.getItem(k))}
 for(const[k,v]of now)if(lastL.get(k)!==v)q.set('L|'+k,v);let gone=0;for(const k of lastL.keys())if(!now.has(k)){q.set('L|'+k,null);gone++}
 const only=full?null:new Set(dirty);let total=0;
 if(full||only.size){dirty.clear();let seen=new Set();
  try{await readDbs(only,async(k,v,store)=>{if(k===null){const[d,s]=[store.slice(0,store.indexOf('|')),store.slice(store.indexOf('|')+1)],pre='R|'+JSON.stringify([d,s]).slice(0,-1)+',';for(const[x,b]of base)if(x.startsWith(pre)&&b.h!=='-'){total++;if(!seen.has(x)){q.set(x,null);gone++}}seen=new Set();return}
   if(k[0]==='R')seen.add(k);if(base.get(k)?.h!==await hex(v))q.set(k,v)})}catch(e){only?.forEach(x=>dirty.add(x));if(full)fullDue=true;throw e}}
 for(const k of blocked)q.delete(k);
 /* حماية: لو فرغ مخزن المتصفح فجأة لا نعتبره حذفًا */
 if(gone>25&&gone>(lastL.size+total)*.5)throw Error('wiped');
 return{q,now,only}}
const say=(t,c='')=>{st.className=c;st.lastElementChild.textContent=t};
const sync=(full=false)=>busy=(busy||Promise.resolve()).catch(()=>{}).then(async()=>{if(!live)return true;full=full||fullDue;let c;
 try{c=await collect(full);if(full){fullDue=false;lastFull=Date.now()}
  if(c.q.size){say('جارٍ الحفظ…','w');await push(c.q)}lastL=c.now;problem='';blocked.size?say(`محفوظ، وينقص هذا الجهاز ${blocked.size} سجلًا`,'w'):say('كل شغلك محفوظ');return true}
 catch(e){c?.only?.forEach(x=>dirty.add(x));if(full)fullDue=true;problem=e.message;
  if(e instanceof Moved){moved(true);if(Date.now()-lastAct<20e3&&!document.hidden)setTimeout(()=>{if(standby)reclaim()});return false}if(e instanceof AuthErr){live=false;login('انتهت مدة الدخول. ادخل من جديد وشغلك محفوظ على هذا الجهاز.');return false}
  if(e.message==='wiped'){live=false;stopGuide();msg('بيانات المتصفح مُسحت','مُسحت بيانات هذا المتصفح أثناء العمل. نسختك المحفوظة على الموقع سليمة، اضغط لاسترجاعها.','استرجع بياناتي',start);return false}
  say(e instanceof NetErr?'لا يوجد اتصال، شغلك محفوظ على هذا الجهاز وسيُرفع تلقائيًا':'تعذّر الحفظ على الموقع، ستُعاد المحاولة','e');if(!(e instanceof NetErr))console.error('sync',e);return false}});
const pending=()=>{for(let i=0,n=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!skipL(k)&&lastL.get(k)!==localStorage.getItem(k))return true}return dirty.size>0||!!problem};
/* جلب ما تغيّر على الموقع قبل فتح الدليل */
async function pull(onp,passive){await loadBase();const remote=new Map();for(let a='';;){const r=await rpc('guide_list',{p_after:a});for(const x of r)remote.set(x.k,x);if(r.length<1000)break;a=r.at(-1).k}
 let top=0;for(const x of remote.values())if(x.rev>top)top=x.rev;
 const need=[],conf=[],have=new Set(await dbNames());
 for(const[k,r]of remote){const b=base.get(k),isL=k[0]==='L';if(b&&b.rev===r.rev){const present=r.n<0||(isL?localStorage.getItem(k.slice(2))!==null:have.has(k[0]==='S'?k.slice(2):JSON.parse(k.slice(2))[0]));if(present)continue}
  need.push(r)}
 /* السجلات المحذوفة من الجهاز مع بقاء قاعدتها تُعالج كحذف حقيقي في أول مزامنة */
 hc=new Map();let got=0;const tot=need.reduce((n,x)=>n+Math.max(x.n,0),0)||1;const out=new Map(),revs=new Map();
 const take=async(k,rev,v)=>{const t=v==null?null:await unzip(v);const lt=await localText(k),b=base.get(k);if(lt!==null&&lt!==t&&(!b||await H(lt)!==b.h)&&k[0]!=='S')conf.push([k,lt]);out.set(k,t);revs.set(k,rev)};
 let bt=[],sz=0;const flush=async()=>{if(!bt.length)return;const r=await rpc('guide_get',{p_keys:bt.map(x=>x.k)});for(const x of r)await take(x.k,x.rev,x.v);got+=sz;onp?.(got/tot);bt=[];sz=0};
 for(const r of need){if(r.n>CH){let v='';for(let p=1;p<=r.n;p+=CH){v+=await rpc('guide_get_part',{p_k:r.k,p_from:p,p_len:CH});onp?.((got+v.length)/tot)}got+=r.n;await take(r.k,r.rev,v);continue}
  if(bt.length>=200||sz+r.n>CH)await flush();bt.push(r);sz+=Math.max(r.n,0)}await flush();for(const x of hc.values())x?.close();hc=null;
 if(passive&&conf.length)return null;/* تعديل هنا لم يُرفع: ننتظر رجوع صاحبه */
 for(const[k,t]of conf)await rpc('guide_conflict',{p_sid:sid,p_k:k,p_v:await zip(t)});
 const bad=new Set(await writeLocal(out)),rows=[];for(const[k,t]of out)if(!bad.has(k))rows.push([k,{h:await H(t),rev:revs.get(k)}]);await saveBase(rows);await dropBase(bad);blocked=bad;
 lastL=new Map();for(const[k,b]of base)if(k[0]==='L'&&b.h!=='-'){const t=localStorage.getItem(k.slice(2));if(t!==null&&await H(t)===b.h)lastL.set(k.slice(2),t)}
 myRev=top;return{count:remote.size,conf:conf.length,bad:bad.size}}
/* ---------- مراقبة نوافذ الدليل ---------- */
let lastAct=Date.now();const act=()=>{const n=Date.now(),idle=n-lastAct;lastAct=n;if(idle>4000&&live)peek()};
/* أول لمسة بعد سكون: نتأكد بالخلفية أن الجهاز الثاني لم يستلم */
const peek=async()=>{if(checking||claiming)return;try{const x=await rpc('guide_state',{p_sid:sid});if(!x.mine&&live&&!claiming){moved();await reclaim()}}catch(_){}};
const hook=w=>{try{FZGhook(w);const pr=w.IDBObjectStore?.prototype;if(pr&&!pr.__fzg){Object.defineProperty(pr,'__fzg',{value:1});const mark=s=>{try{const n=s.transaction.db.name;if(!skipD(n))dirty.add(n+'|'+s.name)}catch(_){}};
   for(const m of['put','add','delete','clear']){const o=pr[m];pr[m]=function(){mark(this);return o.apply(this,arguments)}}
   const cp=w.IDBCursor.prototype;for(const m of['update','delete']){const o=cp[m];cp[m]=function(){mark(this.source.objectStore||this.source);return o.apply(this,arguments)}}}
  if(w.document&&!w.document.__fzg){w.document.__fzg=1;for(const e of['pointerdown','keydown','wheel','touchstart'])w.document.addEventListener(e,act,{capture:true,passive:true})}
  for(let i=0;i<w.frames.length;i++)hook(w.frames[i])}catch(_){}};
let tick=Date.now();
setInterval(()=>{const n=Date.now(),gap=n-tick;tick=n;if(live||standby)hook(fr.contentWindow);if(gap>15e3)verify()},400);
setInterval(()=>{if(live&&!document.hidden||live&&pending())sync(Date.now()-lastFull>120e3)},3000);
setInterval(async()=>{if(!live&&!standby)return;if(Date.now()-lastAct>IDLE){logout(true);return}if(claiming||checking)return;
 try{const x=await rpc('guide_state',{p_sid:sid});if(claiming)return;if(live){if(!x.mine)moved()}
  else if(standby){const calm=x.rev===seenRev;seenRev=x.rev;if(x.rev>myRev&&calm&&!document.hidden&&Date.now()-lastAct>30e3)refresh()}}catch(e){if(e instanceof AuthErr&&live)sync()}},12e3);
document.addEventListener('visibilitychange',()=>{if(document.hidden){hidAt=Date.now();if(live)sync();return}upgrade().then(()=>{if(standby)reclaim();else if(Date.now()-hidAt>3000)verify()})});
setInterval(()=>{if(!document.hidden&&Date.now()-lastAct>30e3)upgrade()},5*60e3);
addEventListener('focus',()=>{if(standby)reclaim()});addEventListener('online',()=>{if(live)sync()});
addEventListener('beforeunload',e=>{if(live&&pending()){sync();e.preventDefault();e.returnValue=''}});
/* ---------- فتح الدليل ---------- */
let blob=null,dek=null,man=null,madUrl=null;
async function loadGuide(onp){if(blob)return blob;const m=man=await(await fetch('m.json',{cache:'no-store'})).json();if(newer(m.app)){location.reload();await new Promise(()=>{})}const key=await crypto.subtle.importKey('raw',un64(dek),'AES-GCM',false,['decrypt']);let cache=null;try{cache=await caches.open('fzg')}catch(_){}
 const parts=[];let got=0;const names=m.parts.map(p=>'d/'+p.h+'.bin');
 for(const[i,p]of m.parts.entries()){let r=await cache?.match(names[i]);let u;if(r)u=new Uint8Array(await r.arrayBuffer());
  if(!u){r=await fetch(names[i]);if(!r.ok)throw new NetErr('part');const rd=r.body.getReader(),ch=[];for(;;){const x=await rd.read();if(x.done)break;ch.push(x.value);got+=x.value.length;onp?.(Math.min(got/m.size,1))}u=new Uint8Array(await new Blob(ch).arrayBuffer())}else{got+=u.length;onp?.(Math.min(got/m.size,1))}
  parts.push(new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12),additionalData:enc.encode(m.v+'/'+i)},key,u.subarray(12))));if(!r?.fromC)try{if(!await cache?.match(names[i]))await cache?.put(names[i],new Response(u))}catch(_){}}
 try{for(const k of await cache.keys())if(!names.some(n=>k.url.endsWith(n))&&!(m.mad&&k.url.endsWith(m.mad.h+'.bin'))&&!(m.sch&&k.url.endsWith(m.sch.h+'.bin')))await cache.delete(k)}catch(_){}
 const html=await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).blob();const hd=await html.slice(0,4096).text(),at=hd.search(/<head[^>]*>/i);if(at<0)throw Error('head');const cut=enc.encode(hd.slice(0,at)+hd.slice(at).match(/^<head[^>]*>/i)[0]).length;
 blob=URL.createObjectURL(new Blob([html.slice(0,cut),BOOT,html.slice(cut)],{type:'text/html;charset=utf-8'}));return blob}
/* برنامج متابعة مدرستي: محتوى مشفر مستقل يُجلب عند فتحه */
const loadMad=async()=>{if(madUrl)return madUrl;const m=man?.mad;if(!m)throw Error('mad');const n='d/'+m.h+'.bin';let c=null,x=null;try{c=await caches.open('fzg');x=await c.match(n)}catch(_){}if(!x){x=await fetch(n);if(!x.ok)throw new NetErr('part')}const u=new Uint8Array(await x.arrayBuffer());
 const key=await crypto.subtle.importKey('raw',un64(dek),'AES-GCM',false,['decrypt']),z=await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12),additionalData:enc.encode('mad/'+m.v)},key,u.subarray(12));try{await c?.put(n,new Response(u))}catch(_){}
 const h=await pipe(z,new DecompressionStream('gzip')).text();return madUrl=URL.createObjectURL(new Blob([h.replace(/<head[^>]*>/i,x=>x+BOOT)],{type:'text/html;charset=utf-8'}))};
const addMad=d=>{const b=[...d.querySelectorAll('#fz7HomeGrid [data-fz7-route="madrasati"]')].find(x=>x.classList.contains('fz7Half'));if(!b||d.getElementById('madFollow')||!man?.mad)return;
 const S=d.createElement('section');S.id='madFollow';S.className='page';S.innerHTML=`<style>#madFollow.active{position:fixed!important;inset:0!important;z-index:2147483000!important;margin:0!important;padding:0!important;background:#fff!important;display:block!important}#madFollow iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff}#madFollow .mb{position:fixed;left:12px;bottom:12px;z-index:3;display:flex;gap:8px}#madFollow button{border:1px solid #c9a24c;background:#0c3442;color:#f3dfa6;font:700 13px Tahoma;padding:8px 14px;border-radius:10px;box-shadow:0 4px 14px #0004;cursor:pointer}@media print{#madFollow .mb{display:none!important}}</style><p style="padding:40px 18px;text-align:center;font:700 16px Tahoma;color:#0c3442"></p><iframe title="متابعة مدرستي" style="display:none" allow="clipboard-write"></iframe><div class="mb"><button type="button">⟵ العودة للدليل</button><button type="button">السجل السابق</button></div>`;
 d.getElementById('madrasatunaPage').before(S);b.removeAttribute('onclick');b.dataset.fz7Route='madFollow';b.title='متابعة منصة مدرستي';b.setAttribute('aria-label','متابعة منصة مدرستي');const w=d.defaultView,[bk,old]=S.querySelectorAll('.mb button'),f=S.querySelector('iframe'),t=S.querySelector('p');
 bk.onclick=()=>w.openPage('home');old.onclick=()=>{w.openPage('home');w.fz160Open()};let on=false;const go=async()=>{if(on)return;on=true;t.textContent='جارٍ فتح متابعة مدرستي…';try{const u=await loadMad();f.onload=()=>{f.style.display='block'};f.src=u}catch(e){on=false;console.error(e);t.textContent='تعذر الفتح. تأكد من الإنترنت، ثم ارجع للدليل وافتحها مرة ثانية.'}};
 new w.MutationObserver(()=>{if(S.classList.contains('active'))go()}).observe(S,{attributes:true,attributeFilter:['class']})};
/* جدول الفصل الثاني: يُفتح من نصف «الجدول الدراسي»، وبرنامج الإسناد والفصل الأول يبقى كما هو بزر داخله. مفتاحه لصاحب الدليل فقط */
/* روابط رغبات المعلمين: البرنامج يطلبها، والدخول يبقى هنا */
window.FZWISH={list:()=>rpc('guide_wish_list',{}),put:(i,c)=>rpc('guide_wish_put',{p_items:i,p_closes:c}),result:i=>rpc('guide_wish_result',{p_items:i}),slots:(c,r)=>rpc('guide_wish_slots',{p_cfg:c,p_reset:!!r}),unbook:n=>rpc('guide_wish_unbook',{p_name:n}),tasks:(k,d,i)=>i?rpc('guide_task_put',{p_kind:k,p_day:d,p_items:i}):rpc('guide_task_list',{p_kind:k,p_day:d})};
let schUrl=null;const loadSch=async()=>{if(schUrl)return schUrl;const m=man?.sch;if(!m)throw Error('sch');const k=await rpc('guide_module',{p_name:'sch'});if(!k)throw Error('key');const n='d/'+m.h+'.bin';let c=null,x=null;try{c=await caches.open('fzg');x=await c.match(n)}catch(_){}if(!x){x=await fetch(n);if(!x.ok)throw new NetErr('part')}const u=new Uint8Array(await x.arrayBuffer());
 const key=await crypto.subtle.importKey('raw',un64(k),'AES-GCM',false,['decrypt']),z=await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12),additionalData:enc.encode('sch/'+m.v)},key,u.subarray(12));try{await c?.put(n,new Response(u))}catch(_){}
 const h=await pipe(z,new DecompressionStream('gzip')).text();return schUrl=URL.createObjectURL(new Blob([h.replace(/<head[^>]*>/i,x=>x+BOOT)],{type:'text/html;charset=utf-8'}))};
let openSch=null,goldT=0;
/* أيقونة «جدول الفصل الثاني» الذهبية: في الصفحة الرئيسية، وداخل برنامج الإسناد بجانب «الفصل الأول» */
const GOLD='.fzS2G{background:linear-gradient(160deg,#f7e6b6,#e6c67e 55%,#cfa650)!important;border:1.5px solid #b98a35!important;color:#0a2534!important;box-shadow:0 3px 12px #b98a3566!important}.fzS2G *{color:#0a2534!important}.fzS2G svg,.fzS2G svg *{stroke:#0a2534!important}.fzS2G svg [fill]:not([fill=none]){fill:#0a2534!important}.fzS2G .fz7HL{font-weight:800!important;background:none!important}';
const gold=(d,half)=>{const css=x=>{if(x.getElementById('fzS2css'))return;const s=x.createElement('style');s.id='fzS2css';s.textContent=GOLD;(x.head||x.documentElement).append(s)};let home=false;
 const b=half();if(b){home=true;if(!b.classList.contains('fzS2G')){css(d);b.dataset.fzt=1;b.classList.add('fzS2G');const l=b.querySelector('.fz7HL');if(l&&!l.children.length)l.textContent='جدول الفصل الثاني'}}
 const walk=(x,n)=>{if(!x||n>3)return;const q=[...x.querySelectorAll('button,a,[role=tab],[onclick]')],t=e=>e.textContent.replace(/\s+/g,' ').trim(),f=q.find(e=>t(e).length<24&&/الفصل الأول$/.test(t(e))&&!e.closest('#schTable')&&[...(e.parentElement?.children||[])].some(z=>/متابعة الإسناد$/.test(t(z))));
  if(f&&!f.parentElement.querySelector('.fzS2G')){css(x);const c=f.cloneNode(false);for(const at of[...c.attributes])if(at.name!=='class'&&at.name!=='style')c.removeAttribute(at.name);c.classList.remove('active','on','sel','selected','current','is-active');c.classList.add('fzS2G');if(c.tagName==='BUTTON')c.type='button';c.textContent='★ جدول الفصل الثاني';c.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();openSch?.()},true);f.after(c)}
  for(const r of x.querySelectorAll('iframe'))if(!r.closest('#schTable'))try{walk(r.contentDocument,n+1)}catch(_){}};walk(d,0);return home};
const addSch=d=>{openSch=null;clearInterval(goldT);$('bt').hidden=true;if(!man?.sch||d.getElementById('schTable'))return;const w=d.defaultView,isT=x=>/الجدول\s+(الدراسي|المدرسي)/.test(x.textContent+' '+(x.title||'')+' '+(x.getAttribute('aria-label')||'')),half=()=>d.querySelector('#fz7HomeGrid [data-fzt]')||[...d.querySelectorAll('#fz7HomeGrid .fz7Half,#fz7HomeGrid .fz7HomeCard')].find(x=>!x.querySelector('.fz7Half')&&isT(x));
 const S=d.createElement('div');S.id='schTable';S.hidden=true;S.dir='rtl';S.innerHTML=`<style>#schTable{position:fixed;inset:0;z-index:2147483000;background:#eef2f2;display:flex;flex-direction:column}#schTable[hidden]{display:none!important}#schTable iframe{flex:1;width:100%;border:0;min-height:0}#schTable .sb{flex:none;display:flex;gap:8px;padding:4px 10px;background:#07293b}#schTable .sb button{border:1px solid #c9a24c;background:#0c3442;color:#f3dfa6;font:700 13px Tahoma;padding:7px 13px;border-radius:9px;cursor:pointer}#schTable p{padding:40px 18px;text-align:center;font:700 16px Tahoma;color:#0c3442;margin:0}@media print{#schTable{display:none!important}}</style><div class="sb"><button type="button">⟵ العودة للدليل</button><button type="button">الإسناد وجدول الفصل الأول</button></div><p></p><iframe title="جدول الفصل الثاني" style="display:none" allow="clipboard-write"></iframe>`;
 d.body.append(S);const[bk,old]=S.querySelectorAll('button'),f=S.querySelector('iframe'),t=S.querySelector('p');let on=false,pass=false;
 const go=async()=>{S.hidden=false;if(on)return;on=true;t.hidden=false;t.textContent='جارٍ فتح الجدول…';try{const u=await loadSch();f.onload=()=>{t.hidden=true;f.style.display='block'};f.src=u}catch(e){on=false;console.error(e);t.textContent='تعذر الفتح. تأكد من الإنترنت، ثم ارجع للدليل وافتح الجدول مرة ثانية.'}};
 bk.onclick=()=>{S.hidden=true};old.onclick=()=>{S.hidden=true;pass=true;try{(half()||[...d.querySelectorAll('#fz7HomeGrid button,#fz7HomeGrid .fz7HomeCard')].find(isT))?.click()}finally{pass=false}};
 openSch=go;let tries=0;const tick=()=>{let k=true;try{k=gold(d,half)}catch(e){console.error(e)}tries++;/* الزر العلوي احتياط فقط إذا لم توجد الأيقونة */$('bt').hidden=k||tries<6};tick();goldT=setInterval(tick,1200);w.addEventListener('click',e=>{if(pass||!live&&!standby)return;const h=half(),q=e.target.closest?.('#fz7HomeGrid .fz7Half,#fz7HomeGrid .fz7HomeCard,#fz7HomeGrid button');if(!(h?.contains(e.target)||q&&isT(q)))return;e.preventDefault();e.stopImmediatePropagation();go()},true)};
/* متابعة رصد نور: نصف أيقونة الخطابات، والبيانات تكتبها الإضافة في fz_noor_rasd_v1 */
window.FZNOOR=1;
const addNoor=d=>{const g=d.getElementById('fz7HomeGrid'),old=g?.querySelector('.fz7HomeCard[data-fz7-route="letters"]'),sp=[...(g?.querySelectorAll('.fz7Split')||[])].find(x=>x.querySelectorAll('.fz7Half').length===2);if(!old||!sp||d.getElementById('noorRasd'))return;
 const S=d.createElement('section');S.id='noorRasd';S.className='page';S.innerHTML=`<style>#noorRasd.active{position:fixed!important;inset:0!important;z-index:2147483000!important;margin:0!important;padding:0!important;background:#eef3f3!important;display:block!important}#noorRasd iframe{position:absolute;inset:0;width:100%;height:100%;border:0}#noorRasd button{position:fixed;left:12px;bottom:12px;z-index:3;border:1px solid #c9a24c;background:#0c3442;color:#f3dfa6;font:700 13px Tahoma;padding:10px 14px;border-radius:10px;box-shadow:0 4px 14px #0004;cursor:pointer}@media print{#noorRasd button{display:none!important}}</style><iframe title="متابعة رصد نور"></iframe><button type="button">⟵ العودة للدليل</button>`;
 d.getElementById('madrasatunaPage').before(S);const w=d.defaultView,f=S.querySelector('iframe'),n=sp.cloneNode(true),H=[...n.querySelectorAll('.fz7Half')];S.querySelector('button').onclick=()=>w.openPage('home');
 [['letters','الخطابات','<rect x="34" y="42" width="52" height="37" rx="4"/><path d="M35 45l25 20 25-20"/>'],['noorRasd','متابعة رصد نور','<path d="M36 34v50h50"/><path d="M47 76V62M59 76V52M71 76V65"/><path d="M66 43l6 6 12-13"/>']].forEach(([r,l,p],i)=>{const b=H[i];b.removeAttribute('onclick');b.removeAttribute('id');b.dataset.fz7Route=r;b.title=l;b.setAttribute('aria-label',l);b.querySelector('.fz7HL').textContent=l;const q=b.querySelector('svg g');q.removeAttribute('transform');q.innerHTML=p});
 n.removeAttribute('id');n.setAttribute('aria-label','الخطابات ومتابعة رصد نور');n.querySelector('.fz7SN').textContent=old.querySelector('.fz7Num')?.textContent||'11';old.replaceWith(n);
 new w.MutationObserver(()=>{if(S.classList.contains('active')&&!f.src)f.src=new URL('noor.html',location.href).href}).observe(S,{attributes:true,attributeFilter:['class']})};
/* ساعة الواجهة بالثواني، بتوقيت الرياض */
const TF=new Intl.DateTimeFormat('en-US-u-nu-latn',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true,timeZone:'Asia/Riyadh'});
const clock=()=>{try{const e=fr.contentDocument?.getElementById('fz272-time');if(!e||document.hidden)return;const p=Object.fromEntries(TF.formatToParts(new Date()).map(x=>[x.type,x.value])),t=p.hour+':'+p.minute+':'+p.second;if(e.textContent!==t){e.style.fontVariantNumeric='tabular-nums';e.textContent=t}}catch(_){}};
setInterval(clock,250);
/* الوصل مع البرنامج المثبت (الإضافة) على نفس الجهاز */
const MDB='fz_madrasati_v1',MSC={version:1,stores:[{name:'docs',keyPath:null,autoIncrement:false,indices:[]}]},fzm=new BroadcastChannel('fzm');let extOn=false;
const canon=x=>Array.isArray(x)?'['+x.map(v=>canon(v===undefined?null:v)).join()+']':x&&typeof x==='object'?'{'+Object.keys(x).filter(k=>x[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join()+'}':JSON.stringify(x);
const hsh=x=>{const s=canon(x);let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)};
const toExt=m=>postMessage({fzw:2,...m},location.origin),madReady=()=>live&&![...blocked].some(k=>k.includes('"'+MDB+'"'));
window.FZM={openExt:()=>{if(extOn)toExt({t:'open'});return extOn}};
fzm.onmessage=e=>{if(e.data==='web'){dirty.add(MDB+'|docs');if(live&&extOn)toExt({t:'changed'})}};
addEventListener('message',async e=>{const m=e.data;if(e.source!==window||e.origin!==location.origin||m?.fzw!==1)return;
 if(m.t==='here'){extOn=true;if(live)toExt({t:'live'});return}if(!m.q)return;const back=x=>toExt({q:m.q,...x});if(!madReady())return back({no:1});
 let db;try{db=await ensure(MDB,MSC);if(m.t==='list'){const o=db.transaction('docs').objectStore('docs'),[k,v]=await Promise.all([P(o.getAllKeys()),P(o.getAll())]);const h={};k.forEach((x,i)=>h[x]=hsh(v[i]));back({h})}
  else if(m.t==='get'){const o=db.transaction('docs').objectStore('docs'),d={};await Promise.all(m.p.map(async p=>{const v=await P(o.get(p));if(v!==undefined)d[p]=v}));back({d})}
  else if(m.t==='put'){const t=db.transaction('docs','readwrite'),o=t.objectStore('docs'),w=done(t),ok=[];for(const[p,v,h]of m.d){const q=o.get(p);q.onsuccess=()=>{if((q.result===undefined?'':hsh(q.result))!==h)return;v===null?o.delete(p):o.put(v,p);ok.push(p)}}await w;dirty.add(MDB+'|docs');if(ok.length)fzm.postMessage('ext');back({ok});sync()}
 }catch(x){console.error('fzm',x);back({no:1})}finally{db?.close()}});
const goLive=()=>{live=true;toExt({t:'hi'})};
const stopGuide=()=>{fr.hidden=true;fr.src='about:blank'};
/* مدرستنا تتنقل بروابط #، فتحتاج صفحة لها عنوان حقيقي بدل srcdoc */
const fixMt=()=>{const f=fr.contentDocument?.getElementById('fzMtFrame');if(f)Object.defineProperty(f,'srcdoc',{configurable:true,set(){f.src=new URL('mt.html',location.href).href}})};
const runGuide=u=>new Promise(r=>{fr.onload=()=>{fr.onload=null;fixMt();try{addMad(fr.contentDocument)}catch(e){console.error(e)}try{addNoor(fr.contentDocument)}catch(e){console.error(e)}try{addSch(fr.contentDocument)}catch(e){console.error(e)}r()};fr.hidden=false;bar.hidden=false;fr.src=u});
const progress=t=>{cover.hidden=false;box.innerHTML='<h1></h1><p></p><div class="pg"><i></i></div>';box.children[0].textContent='الدليل التنظيمي';box.children[1].textContent=t;return p=>{box.querySelector('i').style.width=Math.round(p*100)+'%'}};
async function start(){live=false;standby=false;act();try{const p1=progress('جارٍ جلب آخر شغلك…');await bigLoad();sid=crypto.randomUUID();dek=(await rpc('guide_open',{p_sid:sid,p_device:navigator.userAgent})).dek;const r=await pull(p1);
  const p2=progress('جارٍ فتح الدليل… أول مرة على كل جهاز تأخذ وقتًا أطول.');const u=await loadGuide(p2);await runGuide(u);cover.hidden=true;dirty.clear();fullDue=true;goLive();hook(fr.contentWindow);say('جارٍ الحفظ…','w');sync(true);
  after(r);
  if(!r.count)importer(true)}
 catch(e){console.error(e);if(e instanceof AuthErr){setSess(null);return login(e.message==='owner'?'هذا الحساب ليس حساب صاحب الدليل.':'')}msg('تعذّر فتح الدليل',e instanceof NetErr?'لا يوجد اتصال بالموقع. تأكد من الإنترنت ثم حاول مرة ثانية.':'حصل خطأ أثناء الفتح: '+e.message,'حاول مرة ثانية',start)}}
const msg=(h,p,b,fn)=>{cover.hidden=false;box.innerHTML='<h1></h1><p></p><button class="go"></button>';const[a,c,d]=box.children;a.textContent=h;c.textContent=p;d.textContent=b;d.onclick=fn;d.focus()};
const badMsg=r=>{const w=Object.entries(why).map(([d,m])=>d+' ← '+Object.entries(m).map(([k,n])=>n+' × '+k).join('، ')).join('\n');msg('سجلات لم تدخل هذا الجهاز',`${r.bad} سجلًا لم يقبلها هذا المتصفح. نسختها على الموقع سليمة ومحمية، ولن يكتب هذا الجهاز فوقها.`,'أكمل بالباقي',()=>cover.hidden=true);const p=document.createElement('p');p.dir='ltr';p.style.cssText='font-size:13px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere;text-align:left;margin-top:16px';p.textContent=w;box.append(p)};
/* أكثر من جهاز: كلها تبقى مفتوحة، والكتابة لجهاز واحد في اللحظة. الجهاز الذي يُلمس يستلم الكتابة بعد جلب آخر الشغل. */
const moved=unsent=>{if(!live)return;unsent=unsent&&Date.now()-lastAct<120e3;live=false;standby=true;seenRev=0;say(unsent?'آخر تعديل هنا لم يُرفع، المس الشاشة ليُرفع':'مفتوح على جهاز آخر أيضًا، ويتحدّث لحاله',unsent?'e':'w')};
const verify=async()=>{if(!live||checking||claiming)return;checking=true;try{const x=await Promise.race([rpc('guide_state',{p_sid:sid}),sleep(5000)]);if(x&&!x.mine){moved();checking=false;await reclaim()}}catch(e){}finally{checking=false}};
const swap=async(text,passive)=>{const p=progress(text);stopGuide();await sleep(300);await bigLoad();const r=await pull(p,passive);await runGuide(blob);cover.hidden=true;hook(fr.contentWindow);return r};
const reclaim=()=>claiming??=(async()=>{const t=setTimeout(()=>progress('لحظة، نتأكد من آخر شغلك…'),350);let cut=false;
 try{await busy;await rpc('guide_open',{p_sid:sid,p_device:navigator.userAgent});const x=await rpc('guide_state',{p_sid:sid});clearTimeout(t);
  if(x.rev===myRev){standby=false;goLive();cover.hidden=true;say('كل شغلك محفوظ');sync();return}
  cut=true;const r=await swap('جارٍ جلب آخر شغلك من جهازك الثاني…');dirty.clear();fullDue=true;standby=false;goLive();act();await sync(true);after(r)}
 catch(e){clearTimeout(t);console.error(e);if(e instanceof AuthErr){standby=false;setSess(null);return login('انتهت مدة الدخول. ادخل من جديد وشغلك محفوظ.')}
  if(cut){standby=false;return msg('لم يكتمل التحديث','لم نصل إلى آخر شغلك. تأكد من الإنترنت ثم حاول.','حاول مرة ثانية',start)}
  /* بلا اتصال: يكمل محليًا، وعند رجوع الاتصال تُقارن النسختان */
  standby=false;live=true;cover.hidden=true;say('لا يوجد اتصال، شغلك محفوظ على هذا الجهاز وسيُرفع تلقائيًا','e')}
})().finally(()=>claiming=null);
/* جهاز مفتوح ولا أحد يلمسه: يعرض آخر الشغل دون أن يستلم الكتابة */
const refresh=()=>claiming??=(async()=>{try{const r=await swap('وصل شغل جديد من جهازك الثاني…',true);if(!r)say('آخر تعديل هنا لم يُرفع، المس الشاشة ليُرفع','e')}catch(e){console.error(e);standby=false;msg('لم يكتمل التحديث','تأكد من الإنترنت ثم حاول.','حاول مرة ثانية',start)}})().finally(()=>claiming=null);
const after=r=>{if(r.conf)msg('تعديلان على نفس السجل',`${r.conf} من السجلات عُدّلت على هذا الجهاز وعلى جهاز آخر. اعتمدنا نسخة الجهاز الآخر، وحفظنا نسخة هذا الجهاز جانبًا ويمكن استرجاعها.`,'أكمل',()=>cover.hidden=true);else if(r.bad)badMsg(r)};
/* ---------- الدخول ---------- */
const field=(id,l,type,ac)=>`<label for="${id}">${l}</label><input id="${id}" type="${type}" autocomplete="${ac}" required ${type==='text'?'autocapitalize="off" spellcheck="false"':''}>`;
function form(h,p,f,b,alt,fn,go){cover.hidden=false;bar.hidden=true;box.innerHTML=`<h1>${h}</h1><p>${p}</p><form>${f}<p class="err" role="alert"></p><button class="go">${b}</button></form><button class="alt" type="button">${alt}</button>`;const F=box.querySelector('form'),er=box.querySelector('.err'),B=F.querySelector('.go');box.querySelector('.alt').onclick=fn;F.querySelector('input').focus();
 F.onsubmit=async e=>{e.preventDefault();er.textContent='';B.disabled=true;try{await go()}catch(x){er.textContent=x instanceof NetErr?'لا يوجد اتصال. تأكد من الإنترنت وحاول مرة ثانية.':x.message}B.disabled=false}}
const signIn=async(u,p)=>{const r=await req('/auth/v1/token?grant_type=password',{email:await mail(u),password:p});if(!r.ok){if(r.status===429)throw Error('محاولات كثيرة. انتظر قليلًا ثم حاول.');if(r.status>=500)throw new NetErr('s');throw Error('اسم المستخدم أو كلمة المرور غير صحيحة.')}keepSess(r.j);await start()};
function login(note=''){stopGuide();form('الدليل التنظيمي',note||'ثانوية الفزاري – مسارات',field('u','اسم المستخدم','text','username')+field('p','كلمة المرور','password','current-password'),'دخول','أول مرة، أو نسيت كلمة المرور؟',()=>setup(),()=>signIn($('u').value,$('p').value))}
function setup(){form('إنشاء الدخول','اكتب رمز التفعيل، ثم اختر اسم المستخدم وكلمة المرور بنفسك.',field('c','رمز التفعيل','text','off')+field('u','اسم المستخدم','text','username')+field('p','كلمة المرور (12 خانة أو أكثر)','password','new-password')+field('p2','كلمة المرور مرة ثانية','password','new-password'),'احفظ وادخل','عندي حساب، ارجع للدخول',()=>login(),async()=>{const c=$('c').value.replace(/[^A-Za-z0-9]/g,'').toUpperCase(),u=$('u').value,p=$('p').value;
  if(u.trim().length<3)throw Error('اسم المستخدم قصير. اكتب 3 أحرف أو أكثر.');if(p.length<12)throw Error('كلمة المرور قصيرة. اكتب 12 خانة أو أكثر.');if(enc.encode(p).length>72)throw Error('كلمة المرور طويلة جدًا.');if(p!==$('p2').value)throw Error('كلمتا المرور غير متطابقتين.');
  const r=await req('/functions/v1/guide-setup',{code:c,email:await mail(u),password:p});if(!r.ok){const e=r.j?.error;throw Error(e==='bad_code'?'الرمز غير صحيح أو استُخدم من قبل أو انتهت مدته.':e==='weak'?'اختر كلمة مرور أقوى.':'لم يكتمل الإنشاء. حاول مرة ثانية.')}await signIn(u,p)})}
async function logout(idle){if(standby){if(idle&&!pending())live=true,standby=false;else if(idle){standby=false;stopGuide();setSess(null);return login('أُقفل الدليل لعدم الاستخدام. ادخل لتكمل.')}else await reclaim()}if(!live)return;stopGuide();progress('جارٍ حفظ شغلك قبل الخروج…');await sleep(300);const ok=await sync(true);if(!live){if(standby){standby=false;setSess(null);login('خرجت. آخر تعديل على هذا الجهاز لم يُرفع لأن الدليل مفتوح على جهاز آخر، ادخل من هنا ليُرفع.')}return}live=false;
 if(!ok){live=true;if(idle){live=false;setSess(null);return login('أُقفل الدليل لعدم الاستخدام. بعض شغلك لم يُرفع بعد وهو محفوظ على هذا الجهاز، ادخل ليكتمل رفعه.')}msg('لم يكتمل الحفظ','تعذّر رفع آخر شغلك، فلم نخرجك ولم نمسح شيئًا. تأكد من الإنترنت.','ارجع للدليل',async()=>{cover.hidden=true;await runGuide(blob)});return}
 const t=sess?.a;localStorage.clear();for(const n of await dbNames())indexedDB.deleteDatabase(n);await bigRun;bigDb?.close();bigDb=null;indexedDB.deleteDatabase('fzg_big');bdb?.close();bdb=null;indexedDB.deleteDatabase('fzg_sync');base.clear();lastL.clear();if(t)req('/auth/v1/logout?scope=local',{},t).catch(()=>{});setSess(null);if(blob){URL.revokeObjectURL(blob);blob=null}if(madUrl){URL.revokeObjectURL(madUrl);madUrl=null}if(schUrl){URL.revokeObjectURL(schUrl);schUrl=null}dek=null;
 login(idle?'أُقفل الدليل لعدم الاستخدام، وكل شغلك محفوظ.':'خرجت، وكل شغلك محفوظ على الموقع.')}
/* ---------- نقل البيانات من ملف الدليل القديم ---------- */
function importer(first){cover.hidden=false;box.innerHTML=`<h1>نقل بيانات الدليل القديم</h1><p>${first?'الموقع جاهز وفارغ من سجلاتك. انقلها من اللابتوب:':'أضف سجلات جهاز آخر إلى الموقع:'}</p><ol><li>افتح ملف الدليل القديم على جهازك، بنفس المتصفح اللي تشتغل عليه.</li><li>اضغط الشريط الأبيض أعلى الصفحة، ثم «تنزيل نسخة احتياطية شاملة».</li><li>ارجع هنا واختر الملف اللي نزل.</li></ol><input type="file" id="bf" accept=".json,application/json" aria-label="ملف النسخة الاحتياطية"><p class="err" role="alert"></p><div id="ch" hidden><p id="cs"></p><button class="go" id="g1">هذا جهازي الأساسي، اعتمد بياناته</button><button class="go" id="g2" style="background:#cfe3ea">أضف الناقص فقط</button></div><button class="alt" id="cx">${first?'ابدأ بدون نقل الآن':'رجوع للدليل'}</button>`;
 const er=box.querySelector('.err');$('cx').onclick=()=>cover.hidden=true;
 $('bf').onchange=async e=>{er.textContent='';$('ch').hidden=true;try{const f=e.target.files[0];if(!f)return;let x;try{x=JSON.parse(await f.text())}catch(_){throw Error('الملف غير مكتمل أو ليس نسخة احتياطية.')}
  if(x?.schema!=='fazari-v7-full-backup'||!x.entries||!Array.isArray(x.databases))throw Error('هذا ليس ملف «نسخة احتياطية شاملة» من الشريط الأبيض أعلى الدليل.');
  const map=new Map();for(const k in x.entries)if(!skipL(k))map.set('L|'+k,String(x.entries[k]));let rec=0;
  for(const d of x.databases){if(skipD(d.name))continue;map.set('S|'+d.name,JSON.stringify({version:d.version,stores:d.stores.map(({name,keyPath,autoIncrement,indices})=>({name,keyPath,autoIncrement,indices}))}));for(const s of d.stores)s.keys.forEach((k,i)=>{map.set(rk(d.name,s.name,k),JSON.stringify(s.values[i]));rec++})}
  $('cs').textContent=`في الملف ${Object.keys(x.entries).length} مجموعة بيانات و${rec} سجلًا، بتاريخ ${new Date(x.created).toLocaleString('ar-SA-u-nu-latn-ca-gregory')}.`;$('ch').hidden=false;
  $('g1').onclick=()=>doImport(map,false);$('g2').onclick=()=>doImport(map,true)}catch(x){er.textContent=x.message}}}
async function doImport(map,add){const p=progress('جارٍ نقل البيانات… لا تغلق الصفحة.');try{await sync(true);if(!live){if(standby){await reclaim();if(live)importer(false)}return}live=false;stopGuide();await sleep(300);p(.3);
  if(add)for(const k of[...map.keys()])if(k[0]!=='S'&&await localText(k)!==null)map.delete(k);
  const bad=await writeLocal(map);{const b=new Set(bad);for(const k of map.keys())if(!b.has(k))blocked.delete(k)}p(.6);live=true;const ok=await sync(true);p(1);if(!live)return;await runGuide(blob);const n=[...map.keys()].filter(k=>k[0]!=='S').length;
  msg(ok&&!bad.length?'اكتمل النقل':'النقل يحتاج انتباه',(ok?`نُقل ${n-bad.length} سجلًا وحُفظ على الموقع.`:`نُقل ${n-bad.length} سجلًا إلى هذا الجهاز، ولم يكتمل رفعها. ابقَ متصلًا حتى تظهر «كل شغلك محفوظ» في الأعلى.`)+(bad.length?` تعذّر نقل ${bad.length} سجلًا، فاحتفظ بالملف وأخبر Claude.`:''),'افتح الدليل',()=>cover.hidden=true)}
 catch(e){console.error(e);live=true;runGuide(blob);msg('لم يكتمل النقل','بقيت بياناتك الأصلية في جهازك كما هي. '+e.message,'رجوع',()=>cover.hidden=true)}}
$('bt').onclick=()=>openSch?.();$('bi').onclick=async()=>{if(standby)await reclaim();if(live)importer(false)};$('bo').onclick=()=>logout(false);
if(!window.DecompressionStream||!indexedDB.databases||!crypto.subtle)msg('المتصفح قديم','افتح الدليل من نسخة حديثة من Chrome أو Edge أو Safari.','إعادة المحاولة',()=>location.reload());
else if(sess)start();else login();
})();
