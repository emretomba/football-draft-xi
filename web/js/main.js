// Football Draft XI — © 2026 Emre Tomba. All rights reserved. Unauthorized copying or redistribution is prohibited (see LICENSE).
/* ================== BASLANGIC ================== */
MENU.n1=PROFILE.name||'';
G={screen:'menu'};
{const m=(location.hash||'').match(/^#oda-([a-z0-9]{4,8})$/i);if(m){NET.hash=m[1].toLowerCase();MENU.mode='friend';MENU.fmode='online';MENU.code=NET.hash}}
{const m=(location.hash||'').match(/^#turnuva-([a-z0-9]{4,8})$/i);if(m){NET.thash=m[1].toLowerCase();MENU.mode='tour';MENU.tmode='priv'}}
/* Kisa yatay ekranlar (telefon tarayicisi, ust cubuklar dahil): arayuzu 340px yukseklige gore
   kurup ekrana sigacak kadar orantili kucult. Boylece hicbir oge kesilmez, kaydirma gerekmez. */
const FIT_H=340;
function fitZoom(){
  const H=window.innerHeight,W=window.innerWidth,land=W>H;
  const z=land&&H<FIT_H&&W<1200?Math.max(.62,H/FIT_H):1;
  const r=document.documentElement;
  r.style.zoom=z===1?'':String(z);
  r.style.setProperty('--appH',(H/z)+'px');
}
fitZoom();
addEventListener('resize',fitZoom);addEventListener('orientationchange',()=>setTimeout(fitZoom,250));
if(window.visualViewport)visualViewport.addEventListener('resize',fitZoom);
renderRotate();render();netInit();
if(document.fonts&&document.fonts.status!=='loaded')document.fonts.ready.then(()=>{if(G.screen!=='game'||!G.revealing)render()});
