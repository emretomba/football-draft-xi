// Football Draft XI service worker: oyun dosyalarini onbellege alir, internet yokken de bot/ayni ekran modlari acilir.
const V='footballdraftxi-v29';
const SHELL=['./','index.html','firebase-config.js','net-firebase.js','manifest.webmanifest',
  'vendor/firebase-app.js','vendor/firebase-auth.js','vendor/firebase-database.js','vendor/firebase-app-check.js','icons/icon-192.png','icons/icon-512.png','privacy.html','fonts/fonts.css','css/style.css',
  'js/diag.js','js/data.js','js/profile.js','js/i18n.js','js/tasks.js','js/audio.js','js/game.js','js/match2d.js','js/ui.js','js/tour.js','js/live.js','js/tutorial.js','js/main.js',
  'sounds/tick.ogg','sounds/place.ogg','sounds/deal.ogg','sounds/legend.ogg','sounds/stamp.ogg','sounds/dice.ogg','sounds/warn.ogg','sounds/win.ogg','sounds/lose.ogg','sounds/music.mp3'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return; // Firebase ve fontlar dogrudan aga gider
  // once ag (yeni surum hemen gelsin), ag yoksa onbellek
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});
