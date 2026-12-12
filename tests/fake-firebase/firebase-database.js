// Test icin sahte Firebase: gercek sunucu yerine sekmeler arasi BroadcastChannel ile ayni veritabanini paylasir.
// Realtime Database gibi bos dizi/nesne ve null degerleri siler; onDisconnect sekme kapaninca calisir.
const bc=new BroadcastChannel('fakedb');let tree={};const L=new Set();const dis=new Map();
const norm=v=>{if(v===null||v===undefined)return undefined;if(Array.isArray(v)){const a=v.map(norm);return a.some(x=>x!==undefined)?a:undefined}
  if(typeof v==='object'){const o={};for(const k in v){const x=norm(v[k]);if(x!==undefined)o[k]=x}return Object.keys(o).length?o:undefined}return v};
const segs=p=>p.split('/').filter(Boolean);
function at(p){let n=tree;for(const s of segs(p)){if(n==null||typeof n!=='object')return undefined;n=n[s]}return n}
function put(p,v){const ss=segs(p);if(!ss.length){tree=v||{};return}let n=tree;for(const s of ss.slice(0,-1)){if(typeof n[s]!=='object'||n[s]===null)n[s]={};n=n[s]}
  const k=ss[ss.length-1];if(v===undefined)delete n[k];else n[k]=v;tree=norm(tree)||{}}
const fire=()=>setTimeout(()=>{for(const l of L)l()},5);
bc.onmessage=e=>{const m=e.data;if(m.op==='set'){put(m.p,m.v);fire()}else if(m.op==='hello')bc.postMessage({op:'tree',t:tree});else if(m.op==='tree'){tree=m.t;fire()}};
bc.postMessage({op:'hello'});
addEventListener('pagehide',()=>{for(const p of dis.keys()){put(p,undefined);bc.postMessage({op:'set',p,v:undefined})}});
export function getDatabase(){return{}}
export function ref(db,p){return{p}}
export const serverTimestamp=()=>({'.sv':'timestamp'});
const fix=v=>JSON.parse(JSON.stringify(v===undefined?null:v,(k,x)=>x&&x['.sv']?Date.now():x));
const snap=v=>({val:()=>v===undefined?null:JSON.parse(JSON.stringify(v)),exists:()=>v!==undefined});
export async function set(r,v){v=norm(fix(v));put(r.p,v);bc.postMessage({op:'set',p:r.p,v});fire()}
export async function remove(r){return set(r,null)}
export async function get(r){return snap(at(r.p))}
export function onValue(r,cb){if(r.p==='.info/connected'){setTimeout(()=>cb(snap(true)),20);return()=>{}}
  let last;const l=()=>{const v=JSON.stringify(at(r.p));if(v!==last){last=v;cb(snap(at(r.p)))}};L.add(l);setTimeout(l,15);return()=>L.delete(l)}
export function onDisconnect(r){return{remove:async()=>{dis.set(r.p,1)},cancel:async()=>{dis.delete(r.p)}}}
export async function runTransaction(r,fn){const v=fn(at(r.p)===undefined?null:JSON.parse(JSON.stringify(at(r.p))));if(v===undefined)return{committed:false,snapshot:snap(at(r.p))};await set(r,v);return{committed:true,snapshot:snap(v)}}
