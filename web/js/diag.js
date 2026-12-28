// Football Draft XI — © 2026 Emre Tomba. All rights reserved. Unauthorized copying or redistribution is prohibited (see LICENSE).
/* ================== HATA KAYDI + SAYACLAR ==================
   Beklenmeyen hatalar ve gunluk toplam sayaclar veritabanina yazilir (Firebase > Realtime Database > logs / stats).
   Kisisel bilgi yok: ad, e-posta ya da kullanici kimligi gonderilmez. Oturum basina en fazla 6 hata. */
const APP_V='30';
const DIAG={q:[],seen:new Set(),n:0,send:null};
function report(msg,stack,tag){
  msg=String(msg||'').slice(0,300);
  if(!msg||/^Script error|ResizeObserver loop|Failed to fetch|Load failed|NetworkError/i.test(msg)||DIAG.seen.has(msg)||DIAG.n>=6)return;
  DIAG.seen.add(msg);DIAG.n++;let c='';try{c=[tag||'',G.screen,G.phase,G.ui&&G.ui.kind].filter(Boolean).join('/')}catch(e){}
  diagPush('log',{m:msg,s:String(stack||'').replace(/https?:\/\/[^/\s]+/g,'').slice(0,800),v:APP_V,c:c.slice(0,40),a:(innerWidth+'x'+innerHeight+' '+navigator.userAgent).slice(0,200)});
}
function track(k){diagPush('stat',k)}
function diagPush(t,x){if(DIAG.send)DIAG.send(t,x);else if(DIAG.q.length<30)DIAG.q.push([t,x])}
function diagReady(f){DIAG.send=f;for(const[t,x]of DIAG.q.splice(0))f(t,x)}
addEventListener('error',e=>{if(e.message)report(e.message,e.error&&e.error.stack)});
addEventListener('unhandledrejection',e=>{const r=e.reason;report(r&&r.message||r,r&&r.stack,'promise')});
/* yerlesim bekcisi: oyun ekraninda saha ezilmisse (gorunen yukseklik cok kucukse) bildir */
setInterval(()=>{try{
  if(document.hidden||G.screen!=='game'||innerWidth<innerHeight||DIAG.bad>2)return;
  const p=document.querySelector('.game .sqd .pitch');if(!p)return;
  if(p.offsetHeight<60)DIAG.bad=(DIAG.bad||0)+1;else DIAG.bad=0;
  if(DIAG.bad===3)report('yerlesim: saha yuksekligi '+p.offsetHeight,'','layout');
}catch(e){}},4000);
