// Football Draft XI — © 2026 Emre Tomba. All rights reserved. Unauthorized copying or redistribution is prohibited (see LICENSE).
/* ================== BASLANGIC ================== */
MENU.n1=PROFILE.name||'';
G={screen:'menu'};
{const m=(location.hash||'').match(/^#oda-([a-z0-9]{4,8})$/i);if(m){NET.hash=m[1].toLowerCase();MENU.mode='friend';MENU.fmode='online';MENU.code=NET.hash}}
{const m=(location.hash||'').match(/^#turnuva-([a-z0-9]{4,8})$/i);if(m){NET.thash=m[1].toLowerCase();MENU.mode='tour';MENU.tmode='priv'}}
renderRotate();render();netInit();
if(document.fonts&&document.fonts.status!=='loaded')document.fonts.ready.then(()=>{if(G.screen!=='game'||!G.revealing)render()});
