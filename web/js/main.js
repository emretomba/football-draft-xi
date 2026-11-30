/* ================== BASLANGIC ================== */
MENU.n1=PROFILE.name||'';
G={screen:'menu'};
{const m=(location.hash||'').match(/^#oda-([a-z0-9]{4,8})$/i);if(m){NET.hash=m[1].toLowerCase();MENU.mode='friend';MENU.fmode='online';MENU.code=NET.hash}}
renderRotate();render();netInit();
