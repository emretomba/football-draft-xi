// Football Draft XI — © 2026 Emre Tomba. All rights reserved. Unauthorized copying or redistribution is prohibited (see LICENSE).
// Football Draft XI — Firebase ag katmani.
// Oyun ayni arayuzu kullanir: DXNET.use('room' | 'user' | 'db'), DXNET.account.
//  room : lobi + adli odalar (Realtime Database /rooms/<oda>/peers/<peer>), baglanti kopunca kayit silinir
//  user : anonim ya da Google hesabi; isimler /users/<uid>/name
//  db   : kisiye ozel kayit (/store/data/users/<uid>/...), arkadas listesi burada
import {initializeApp} from './vendor/firebase-app.js';
import {getAuth,onAuthStateChanged,signInAnonymously,GoogleAuthProvider,linkWithPopup,signInWithCredential,signOut,deleteUser,reauthenticateWithPopup} from './vendor/firebase-auth.js';
import {getDatabase,ref,set,get,remove,onValue,onDisconnect,serverTimestamp,runTransaction,update,push,increment,query,orderByChild,limitToLast} from './vendor/firebase-database.js';

const finish=v=>{window.DXNET=v;if(window.__dxnetResolve)window.__dxnetResolve(v)};
const cfg=window.FIREBASE_CONFIG;
if(!cfg||!cfg.apiKey||!cfg.databaseURL){console.warn('Football Draft XI: firebase-config.js doldurulmamis, online kapali');finish(null)}
else start().catch(e=>{console.error('Football Draft XI online baslatilamadi',e);finish(null)});

function rand(n){const a='abcdefghijklmnopqrstuvwxyz0123456789';let s='';const b=crypto.getRandomValues(new Uint8Array(n));for(const x of b)s+=a[x%36];return s}
// Google ile girmeyenlere 8 karakterlik rastgele ad (harf + rakam, karisan karakterler yok)
function randName(){const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';const b=crypto.getRandomValues(new Uint8Array(8));for(const x of b)s+=a[x%a.length];return s}
const isRandName=n=>/^[A-HJ-NP-Z2-9]{8}$/.test(n||'');
// misafir adlari sirayla: unknown00000001 ... (15 karakter); eski 4 haneli adlar 8 haneye cevrilir
const isGuestName=n=>/^unknown(\d{4}|\d{8})$/.test(n||'');
const clean=s=>String(s||'').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,15);

const STALE=120000;
async function start(){
  const app=initializeApp(cfg);
  // App Check (Fraud Defense / reCAPTCHA Enterprise): yalnizca bizim sitemizden gelen istekler Firebase'e ulassin (kopya sitelere karsi).
  // Anahtar firebase-config.js'teki appCheckSiteKey; yoksa atlanir.
  if(cfg.appCheckSiteKey){
    try{
      const ac=await import('./vendor/firebase-app-check.js');
      ac.initializeAppCheck(app,{provider:new ac.ReCaptchaEnterpriseProvider(cfg.appCheckSiteKey),isTokenAutoRefreshEnabled:true});
    }catch(e){console.warn('App Check baslatilamadi',e)}
  }
  const auth=getAuth(app),db=getDatabase(app);
  await new Promise(r=>{const u=onAuthStateChanged(auth,()=>{u();r()})});
  if(!auth.currentUser)await signInAnonymously(auth);
  const U=auth.currentUser,uid=U.uid;
  // yarim kalan mac: ayni cihazda, baska sekme oynamiyorsa ayni oda kimligiyle geri don (js/live.js)
  const LKEY='dx.live.'+uid;let lock=null,live=null;
  const takeLock=()=>new Promise(res=>{
    if(!navigator.locks){res(true);return}
    navigator.locks.request(LKEY,{ifAvailable:true},l=>{if(!l){res(false);return}return new Promise(rel=>{lock=rel;res(true)})}).catch(()=>res(false))});
  try{live=JSON.parse(localStorage.getItem(LKEY)||'null')}catch(e){}
  if(live&&!(live.at>Date.now()-300000&&/^p[a-z0-9]{15}$/.test(live.peer||'')&&(navigator.locks||sessionStorage.getItem(LKEY)===live.peer)))live=null;
  if(live){let ok=false;for(let i=0;i<6&&!ok;i++){ok=await takeLock();if(!ok)await new Promise(r=>setTimeout(r,250))}if(!ok)live=null}
  const peerId=live?live.peer:'p'+rand(15);
  const google=()=>U.providerData.some(p=>p.providerId==='google.com');
  const gname=()=>clean(((U.providerData.find(p=>p.providerId==='google.com')||{}).displayName||U.displayName||'').split(' ')[0]);

  // isim: once kayitli takma ad, yoksa Google adi
  let myName='';
  try{const s=await get(ref(db,'users/'+uid+'/name'));myName=clean(s.val())}catch(e){}
  if(google()&&gname()&&(!myName||isRandName(myName)||isGuestName(myName))){myName=gname();set(ref(db,'users/'+uid+'/name'),myName).catch(()=>{})}
  else if(!google()&&/^unknown\d{4}$/.test(myName)){myName='unknown'+myName.slice(7).padStart(8,'0');set(ref(db,'users/'+uid+'/name'),myName).catch(()=>{})}
  else if(!google()&&(!myName||isRandName(myName))){
    try{const t=await runTransaction(ref(db,'meta/guestSeq'),n=>((typeof n==='number'?n:0)%99999999)+1);
      myName='unknown'+String(t.snapshot.val()).padStart(8,'0')}catch(e){myName=randName()}
    set(ref(db,'users/'+uid+'/name'),myName).catch(()=>{});
  }
  /* rank: Elo puani ve dereceli mac sayisi (/users/<uid>/rating, /rg), siralama tablosu /lb/<uid>.
     Puan artisi kurallarla korunur: ancak /rk/<mac> kaydinda iki oyuncu da ayni kazanani bildirdiyse
     (ya da rakip hic bildirmeden 5 dakika gectiyse) ve o mac icin bir kez yazilabilir. srv: sunucudaki puan,
     pend: onay bekleyen galibiyetler. */
  let srv=1000,rg=0;const PKEY='dx.rk.'+uid;let pend=[];
  try{const [a,b]=await Promise.all([get(ref(db,'users/'+uid+'/rating')),get(ref(db,'users/'+uid+'/rg'))]);
    if(typeof a.val()==='number')srv=a.val();if(typeof b.val()==='number')rg=b.val()}catch(e){}
  try{const p=JSON.parse(localStorage.getItem(PKEY)||'[]');if(Array.isArray(p))pend=p.filter(x=>x&&x.mid&&x.ts>Date.now()-86400000)}catch(e){}
  const savePend=()=>{try{localStorage.setItem(PKEY,JSON.stringify(pend))}catch(e){}};
  const lim=x=>Math.max(0,Math.min(5000,Math.round(x)));
  const rkWrite=(r,n,extra)=>update(ref(db),{['users/'+uid+'/rating']:r,['users/'+uid+'/rg']:n,['lb/'+uid]:{r,n,nm:myName||'Oyuncu'},...extra});
  let rkChain=Promise.resolve();
  const settle=()=>{rkChain=rkChain.then(async()=>{
    for(const x of [...pend]){
      const r=lim(srv+x.d);
      try{await rkWrite(r,rg,{['users/'+uid+'/lm']:x.mid,['rk/'+x.mid+'/w/'+uid]:true});srv=r;pend=pend.filter(y=>y!==x);savePend()}
      catch(e){if(Date.now()-x.ts>900000){pend=pend.filter(y=>y!==x);savePend()}} // 15 dk'da onaylanmadi: iki taraf farkli sonuc bildirmis
    }}).catch(()=>{});return rkChain};
  if(rg>0&&!pend.length)set(ref(db,'lb/'+uid),{r:srv,n:rg,nm:myName||'Oyuncu'}).catch(()=>{});
  setInterval(()=>{if(pend.length)settle()},20000);if(pend.length)setTimeout(settle,3000);
  // sunucu saati farki: eski (kopuk) lobi kayitlarini ayiklamak icin
  let skew=0;onValue(ref(db,'.info/serverTimeOffset'),s=>{skew=+s.val()||0});

  // ---- odalar
  const rooms=new Map();let online=false;
  function makeRoom(name){
    const base=ref(db,'rooms/'+name+'/peers'),mine=ref(db,'rooms/'+name+'/peers/'+peerId);
    let my={},frozen=Object.freeze([]),alive=true;const subs=new Set();
    let wrote=false,back=0;
    const write=()=>{wrote=true;return set(mine,{by:uid,p:my,t:serverTimestamp()})};
    const arm=()=>{onDisconnect(mine).remove().catch(()=>{});return write().catch(()=>{})};
    const off=onValue(base,snap=>{
      const v=snap.val()||{};
      // eski baglantinin gec calisan onDisconnect'i kaydimizi silerse yeniden yaz
      if(alive&&online&&wrote&&!v[peerId]){clearTimeout(back);back=setTimeout(()=>{if(alive&&online)arm()},300)}
      const now=Date.now()+skew;
      frozen=Object.freeze(Object.entries(v).filter(([,x])=>x&&typeof x==='object'&&(typeof x.t!=='number'||now-x.t<STALE)).map(([peer,x])=>Object.freeze({
        peer,by:typeof x.by==='string'?x.by:null,isMe:x.by===uid,sameTab:peer===peerId,kind:'viewer',guest:false,
        presence:Object.freeze(x.p&&typeof x.p==='object'?x.p:{}),updatedAt:Date.now()})));
      for(const f of subs){try{f({peers:frozen,joined:[],left:[],updated:[]})}catch(e){console.error(e)}}
    },e=>{console.error('oda okunamadi',name,e)});
    const R={
      name,_arm:arm,_beat:()=>{if(alive)write().catch(()=>{})},
      presence(patch){
        const n=Object.assign({},my,patch);for(const k in patch)if(patch[k]===null)delete n[k];
        if(JSON.stringify(n).length>4096)return Promise.reject({code:'invalid_argument',message:'presence > 4 KiB'});
        my=n;return write().catch(()=>{});
      },
      peers:()=>frozen,
      onPeers(f){subs.add(f);Promise.resolve().then(()=>{if(alive&&subs.has(f))f({peers:frozen,joined:[],left:[],updated:[]})});return()=>subs.delete(f)},
      emit:()=>Promise.resolve(),on:()=>()=>{},connected:()=>online,
      async join(n){if(!/^[a-z0-9][a-z0-9_.-]{0,47}$/.test(n))throw{code:'invalid_argument'};return rooms.get(n)||makeRoom(n)},
      leave(){if(!alive)return Promise.resolve();alive=false;off();subs.clear();rooms.delete(name);onDisconnect(mine).cancel().catch(()=>{});return remove(mine).catch(()=>{})},
    };
    rooms.set(name,R);if(online)arm();
    return R;
  }
  // baglanti geri gelince tum odalardaki kaydimizi yeniden yaz
  onValue(ref(db,'.info/connected'),s=>{online=!!s.val();if(online)for(const r of rooms.values())r._arm()});
  // kalp atisi: kaydi 30 sn'de bir tazele; 2 dk tazelenmeyen kayit listede gorunmez
  setInterval(()=>{if(online)for(const r of rooms.values())r._beat()},30000);
  // misafirler online oynamaz: lobiye yalnizca oda istenince (Google hesabi) girilir
  let lobby=null;

  // ---- kullanici
  const names={};
  const user={
    id:async()=>uid,
    me:async()=>({id:uid,name:myName,isMe:true}),
    isOwner:()=>false,canEdit:()=>false,
    async profiles(ids){
      ids=[...new Set([].concat(ids))];
      await Promise.all(ids.filter(i=>!(i in names)).map(async i=>{
        names[i]='';if(!/^[A-Za-z0-9_-]{1,128}$/.test(i))return;
        try{names[i]=clean((await get(ref(db,'users/'+i+'/name'))).val())}catch(e){}
      }));
      return Object.fromEntries(ids.map(i=>[i,{id:i,name:i===uid?myName:names[i]||'',isMe:i===uid,guest:false}]));
    },
  };
  // ---- kisisel kayit
  const store={doc:path=>{const r=ref(db,'store/'+path);return{
    async get(){const s=await get(r);return{exists:s.exists(),data:()=>s.val()}},
    set:d=>set(r,d),update:d=>set(r,d),delete:()=>remove(r)}}};

  const account={
    isGoogle:google,
    guest:()=>!google(),
    uid:()=>uid,
    // herkese acik profil ozeti (/users/<uid>/pub): ad, arma, G/M, turnuvalar, son 10 mac
    async savePub(p){try{await set(ref(db,'users/'+uid+'/pub'),{...p,ts:serverTimestamp()})}catch(e){console.warn('profil yayınlanamadı',e)}},
    async getPub(u){u=u||uid;try{const [p,n,rt,rg]=await Promise.all(['pub','name','rating','rg'].map(k=>get(ref(db,'users/'+u+'/'+k))));
      return{...(p.val()||{}),nm:n.val()||'',rt:typeof rt.val()==='number'?rt.val():null,rg:rg.val()|0,uid:u}}catch(e){return null}},
    label:()=>google()?((U.providerData.find(p=>p.providerId==='google.com')||{}).email||'Google hesabı'):'',
    rating:()=>({r:lim(pend.reduce((a,x)=>a+x.d,srv)),n:rg}),
    // mac basi: kayit ac, kaybi pesin yaz (yarida birakan puan kaybeder). side: 'A'|'B', kind: 'q' hizli mac, 'f' turnuva finali
    rankOpen(mid,side,kind){return set(ref(db,'rk/'+mid+'/p/'+side),{u:uid,t:serverTimestamp(),k:kind}).catch(e=>console.warn('mac kaydi acilamadi',e))},
    rankLoss(loss){rkChain=rkChain.then(async()=>{const r=lim(srv-loss);await rkWrite(r,rg+1,{});srv=r;rg++}).catch(e=>console.warn('rank kaydedilemedi',e));return rkChain},
    // mac sonu: kazanan tarafi bildir; ben kazandiysam d puan onay bekler
    async rankClose(mid,win,d){
      if(d>0){pend.push({mid,d,ts:Date.now()});savePend()}
      try{await set(ref(db,'rk/'+mid+'/c/'+uid),win)}catch(e){}
      if(d>0)for(const w of[1200,3000,6000,12000])setTimeout(()=>{if(pend.some(x=>x.mid===mid))settle()},w);
    },
    rankPending:()=>pend.length,
    async board(n){const s=await get(query(ref(db,'lb'),orderByChild('r'),limitToLast(n)));
      return Object.entries(s.val()||{}).map(([u,x])=>({uid:u,r:+x.r||0,n:x.n|0,nm:clean(x.nm)})).sort((a,b)=>b.r-a.r||b.n-a.n)},
    // yarim kalan mac kaydi
    live,
    async liveSave(x){if(!lock&&navigator.locks&&!await takeLock())return;try{localStorage.setItem(LKEY,JSON.stringify({...x,peer:peerId}));sessionStorage.setItem(LKEY,peerId)}catch(e){}},
    liveClear(){try{localStorage.removeItem(LKEY);sessionStorage.removeItem(LKEY)}catch(e){}if(lock){lock();lock=null}},
    async setName(n){n=clean(n);if(!n||n===myName)return;myName=n;names[uid]=n;try{await set(ref(db,'users/'+uid+'/name'),n);if(rg>0)await set(ref(db,'lb/'+uid+'/nm'),n)}catch(e){}},
    async linkGoogle(){
      const prov=new GoogleAuthProvider();
      try{await linkWithPopup(U,prov);if(!myName||isRandName(myName)||isGuestName(myName))await account.setName(gname());location.reload()}
      catch(e){
        if(e&&(e.code==='auth/credential-already-in-use'||e.code==='auth/email-already-in-use')){
          const c=GoogleAuthProvider.credentialFromError(e);if(c){await signInWithCredential(auth,c);location.reload();return}
        }
        throw e;
      }
    },
    // Verilerimi sil: profil, arkadas listesi ve hesap kalici olarak silinir
    async deleteAccount(){
      for(const r of [...rooms.values()])await r.leave();
      await remove(ref(db,'store/data/users/'+uid)).catch(()=>{});
      await remove(ref(db,'lb/'+uid)).catch(()=>{});
      await remove(ref(db,'users/'+uid)).catch(()=>{});
      try{await deleteUser(U)}
      catch(e){
        if(e&&e.code==='auth/requires-recent-login'&&google()){await reauthenticateWithPopup(U,new GoogleAuthProvider());await deleteUser(U)}
        else if(!(e&&e.code==='auth/requires-recent-login'))throw e; // anonim hesapta yeniden giris olmaz; veriler zaten silindi
      }
      try{localStorage.clear()}catch(e){}
      location.reload();
    },
    async signOut(){for(const r of rooms.values())await r.leave();await signOut(auth);location.reload()},
  };
  // hata kaydi ve gunluk sayaclar (js/diag.js)
  const day=()=>new Date(Date.now()+skew).toISOString().slice(0,10);
  if(window.diagReady)window.diagReady((t,x)=>{(t==='log'?set(push(ref(db,'logs/'+day())),{...x,t:serverTimestamp()}):set(ref(db,'stats/'+day()+'/'+x),increment(1))).catch(()=>{})});
  finish({use:async n=>n==='room'?(google()?lobby||(lobby=makeRoom('lobby')):null):n==='user'?user:n==='db'?store:null,account});
}
