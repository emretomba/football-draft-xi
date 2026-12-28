// Football Draft XI — © 2026 Emre Tomba. All rights reserved. Unauthorized copying or redistribution is prohibited (see LICENSE).
/* ================== MENU · LOBI · PENCERELER ================== */
const APP_VERSION='1.1.0';
let MODAL=null;
const ICON={
  sound:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>',
  mute:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m16 9 5 6M21 9l-5 6"/></svg>',
  music:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
  musicoff:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><path d="M3 3l18 18"/></svg>'
};
function topbarHTML(){
  const nm=PROFILE.name||NET.myName||T('Profil');
  return`<div class="topbar"><a class="logo" href="#" data-act="menu" aria-label="Football Draft XI"><span class="rz">XI</span><span class="lt"><small>FOOTBALL</small><span>DRAFT <b>XI</b></span></span></a>
    <div class="tools">
      <button class="iconbtn ${PROFILE.sfx?'':'off'}" data-act="sfx" aria-pressed="${PROFILE.sfx}" aria-label="${T('Efekt sesleri')}" title="${T('Efekt sesleri')}">${PROFILE.sfx?ICON.sound:ICON.mute}</button>
      <button class="iconbtn ${PROFILE.music?'':'off'}" data-act="music" aria-pressed="${PROFILE.music}" aria-label="${T('Müzik')}" title="${T('Müzik')}">${PROFILE.music?ICON.music:ICON.musicoff}</button>
      <button class="iconbtn" data-act="tasks" aria-label="${T('Görevler')}" title="${T('Görevler')}">🎯</button>
      ${NET.st==='on'||NET.st==='guest'?`<button class="iconbtn" data-act="board" aria-label="${T('Sıralama')}" title="${T('Sıralama')}">🏆</button>`:''}
      <button class="iconbtn" data-act="lang" aria-label="${LANG==='tr'?'Switch to English':'Türkçeye geç'}" style="font-family:var(--f-ui);font-weight:700;font-size:13px">${LANG==='tr'?'EN':'TR'}</button>
      <button class="chip" data-act="profile" aria-label="${T('Profil ve arma')}">${armaSVG(myArm(),26)}<span>${esc(nm)}</span></button>
    </div></div>`;
}
function modalHTML(){
  if(MODAL==='about'){
    const A=NET.acct;
    return`<div class="veil sheetwrap" data-act="aboutx"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="abt">
      <div class="sheethead"><h3 id="abt">${T('Football Draft XI hakkında')}</h3><button class="ghost sm" data-act="aboutx">${T('Kapat')}</button></div>
      <p>${T('Football Draft XI, iki kişinin aynı masadan sırayla futbolcu seçip en güçlü on biri kurmaya çalıştığı ücretsiz bir taraftar oyunudur. Reklam, satın alma ya da veri satışı yoktur.')}</p>
      <p><b>${T('Resmî değildir.')}</b> ${T('Oyun hiçbir futbolcu, kulüp, lig, federasyon ya da organizasyonla bağlantılı değildir ve onlar tarafından onaylanmamıştır. Oyuncu adları yalnızca tanımlama amacıyla metin olarak geçer; puanlar oyunun kendi değerlendirmesidir.')}</p>
      <p>${T('Online oyun için yalnızca takma adın, anonim kullanıcı kimliğin, Google ile bağladıysan e-posta adresin ve arkadaş listen saklanır.')} <a href="privacy.html" target="_blank" rel="noopener">${T('Gizlilik politikası')}</a></p>
      <p class="small">${T('Ses efektleri: Kenney (CC0). Müzik: Final Round Pick. Düdük ve gol sesi tarayıcıda üretilir. Bayraklar: flag-icons (MIT). Fontlar: Alfa Slab One, Work Sans (OFL).')}</p>
      ${A?`<div class="danger"><div><b>${T('Verilerimi sil')}</b><span>${T('Takma adın, arkadaş listen ve hesabın kalıcı olarak silinir.')}</span></div><button class="ghost sm" data-act="delacct">${T('Sil')}</button></div>`:''}
      <p class="small">© 2026 Emre Tomba. ${T('Tüm hakları saklıdır. Kod, tasarım ve kart verileri izinsiz kopyalanamaz ve yayınlanamaz.')} · ${T('Sürüm')} ${APP_VERSION}</p>
    </div></div>`;
  }
  if(MODAL==='login'){
    const inv=NET.hash||NET.thash;
    return`<div class="veil welcome" data-act="aboutx"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="lgt">
      <h3 id="lgt">${inv?T('Bir maça davet edildin'):T('Online oynamak için giriş yap')}</h3>
      <p>${NATIVE?T('Google ile giriş şimdilik yalnızca web sürümünde: football-draft-xi.web.app'):inv?T('Google ile giriş yapınca arkadaşının odasına kendiliğinden katılırsın.'):T('Online maçlar, turnuvalar ve arkadaş odaları Google hesabıyla oynanır. İlerlemen aynen kalır.')}</p>
      <div class="wbtns">${NATIVE?'':`<button class="cta" data-act="glink">${T('Google ile giriş yap')}</button>`}<button class="ghost" data-act="aboutx">${T('Şimdi değil')}</button></div>
      <p class="small">${T('Giriş yapmadan botlara karşı, bot turnuvasında ve aynı ekranda oynayabilirsin.')}</p>
    </div></div>`;
  }
  if(MODAL==='rules'){
    const R=[
      [T('Modlar'),T('Hızlı maç online rakip arar. Bota karşı zorluğu sen seçersin. Turnuvada online oyuncularla ya da tur tur sertleşen botlarla oynarsın. Arkadaşla oyna: oda linki, davet ya da aynı ekran.')],
      [T('Süre'),T('Oyuncu seçimi 20 sn, diziliş 30 sn, formasyon, direktör ve taş-kağıt-makas 12 sn. Süre dolarsa en iyi seçenek otomatik seçilir.')],
      [T('Taş · Kağıt · Makas'),T('Kimin başlayacağını taş-kağıt-makas belirler; berabere biterse tekrar oynanır (en çok 5 tur). Kazanan formasyonu ilk seçer ve 1, 3, 5, 7, 9, 11. turlarda ilk seçer; rakibi 2, 4, 6, 8, 10. turlarda ve teknik direktörde ilk seçer.')],
      [T('Formasyon'),T('12 formasyondan dört seçenek gelir. Seçilen masadan kalkar. Kanat orta sahalı dört formasyon (4-4-2, 4-5-1, 4-4-1-1, 4-1-2-1-2 geniş) +2 bağ alır.')],
      [T('11 tur'),T('Her tur rastgele bir dönem-lig XI\'inden 6 kart gelir. İlk seçen bir kart alır, ikinci kalan beşten alır. Aynı dönem-lig bir maçta bir kez gelir; zarla atlanıp kart alınmayan XI sonraki turlarda tekrar gelebilir. Zar için gelmemiş dönem ya da lig kalmadıysa daha önce çıkan birine dönülür.')],
      [T('Kaptan'),T('İlk aldığın oyuncu kaptanın. Onunla aynı uyruktaki, aynı ligdeki ve aynı eradaki her oyuncu ayrıca +1 bağ getirir.')],
      [T('Kimya'),T('Aynı uyruktan, ligden ve eradan her ek oyuncu +2 bağ. Teknik direktör: uyruğundan ve liginden her oyuncu +1 bağ. Her 5 bağ takıma +1 kimya. Takım puanı = 11 oyuncunun reyting ortalaması + kimya.')],
      [T('Mevki'),T('Kendi mevkisinde tam reyting, yakın mevkide 6 eksik, uzak mevkide 30 eksik. Kaleye geçen saha oyuncusu 40 eksik.')],
      [T('3 zar'),T('Kendi seçiminde dönemi ya da ligi değiştirebilir, formasyon ve direktör seçeneklerini yenileyebilirsin; bunları zarın oldukça tekrar kullanabilirsin. Aynı XI\'i ise bir kez karıştırabilirsin. Zarlar herkese açık.')],
      [T('Kart renkleri'),T('80–82 nane, 83–86 mercan (tarama), 87–90 hardal (nokta), 91–94 lacivert yaldız, 95+ kırmızı çizgili efsane. Reyting, oyuncunun o lig ve dönemdeki ününü, takımdaki rolünü ve ödüllerini ölçer; çok yüksek bir zirve ek puan getirir. Dönem sürdüğü için 20’ler kartları 2 puan düşüktür.')],
      [T('Görevler'),T('Her gün 3 görev ve kalıcı başarımlar arma şekilleri, desenleri ve renkleri açar. Oyun gücü vermez.')],
      [T('Kazanan'),T('Puanı yüksek olanın şansı büyüktür ama garanti değildir. 1 puan fark yaklaşık %59, 3 puan %76, 5 puan %87 kazanma şansı demektir. Puanlar eşitse küsurata bakılır ve öndeki küçük bir avantaj alır. 90 dakika berabere biterse 120. dakikaya kadar uzatma oynanır, yine eşitse penaltılara gidilir.')]];
    return`<div class="veil sheetwrap" data-act="aboutx"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="rlt">
      <div class="sheethead"><h3 id="rlt">${T('Nasıl oynanır')}</h3><button class="ghost sm" data-act="aboutx">${T('Kapat')}</button></div>
      <ul>${R.map(([a,b])=>`<li><b>${a}:</b> ${b}</li>`).join('')}</ul>
      <button class="ghost" data-act="tutstart">${T('Öğretici maçı oyna')}</button>
    </div></div>`;
  }
  return'';
}
function aboutHTML(){return modalHTML()}
/* ilk acilis: Google ile giris ya da girmeden devam */
function welcomeHTML(){
  if(G.screen!=='menu'||NET.st!=='guest'||PROFILE.welcomed||NATIVE||MODAL==='login')return'';
  return`<div class="veil welcome"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="wlc">
    <div class="wlogo">${armaSVG({s:'round',p:'plain',c1:'#c8322b',c2:'#fbf6ea',i:'XI'},64)}</div>
    <h3 id="wlc">${T('Football Draft XI’e hoş geldin')}</h3>
    <p>${T('Google ile giriş yapınca online maçlar, turnuvalar ve sıralama açılır; adın, arman ve ilerlemen her cihazda seninle gelir.')}</p>
    <div class="wbtns"><button class="cta" data-act="glink">${T('Google ile giriş yap')}</button><button class="ghost" data-act="wskip">${T('Giriş yapmadan devam et')}</button></div>
    <p class="small">${T('Giriş yapmadan botlara karşı ve aynı ekranda oynayabilirsin; sonradan giriş yaparsan ilerlemen aynen kalır.')}</p>
  </div></div>`;
}
function acctHTML(){
  const A=NET.acct;if(!A)return'';
  if(A.isGoogle())return`<div class="acct"><span>Google: <b>${esc(A.label())}</b></span><button class="ghost sm" data-act="gout">${T('Çıkış')}</button></div>`;
  return`<div class="acct"><span>${T('Misafir olarak oynuyorsun')}${NATIVE?'':' · '+T('arkadaş listen her cihazda kalsın istersen')}</span>${NATIVE?'':`<button class="ghost sm" data-act="glink">${T('Google ile giriş yap')}</button>`}</div>`;
}
function netNoteHTML(){
  if(NET.st==='wait')return`<div class="netnote"><span class="spin s"></span> ${T('Online bağlantı kuruluyor…')}</div>`;
  if(NET.st==='guest')return`<div class="netnote gst"><span>${NATIVE?T('Google ile giriş şimdilik yalnızca web sürümünde: football-draft-xi.web.app'):T('Online oynamak için Google ile giriş yap. İlerlemen aynen kalır.')}</span></div>`;
  if(NET.st==='off'&&!window.FIREBASE_CONFIG)return`<div class="netnote">${T('Bu çevrimdışı sürümde online modlar yok. Online oynamak için:')} <a href="https://football-draft-xi.web.app/" target="_blank" rel="noopener">football-draft-xi.web.app</a></div>`;
  if(NET.st==='off')return`<div class="netnote">${T('Online sunucuya bağlanılamadı. İnternet bağlantını kontrol et; botlara karşı ve aynı ekranda yine oynayabilirsin.')}</div>`;
  const n=others().length;return`<div class="netnote on"><i class="dotg"></i>${T('Çevrimiçi: {n} oyuncu',{n:n+1})}${n?'':' · '+T('şu an yalnızsın, arkadaşını davet et')}</div>${acctHTML()}`;
}
function stTxt(st){return{idle:T('menüde'),q:T('maç arıyor'),room:T('odada bekliyor'),game:T('maçta')}[st]||T('çevrimiçi')}
function socialHTML(){
  if(NET.st!=='on')return'';
  const on=others(),L=NET.lob,fr=NET.friends;
  const seen=new Set();
  const btns=(p,by)=>{let h='';
    if(p&&p.presence&&p.presence.st!=='game')h+=`<button class="ghost sm" data-act="invite" data-p="${esc(p.peer)}">${L&&L.invited===p.peer?T('Davet edildi'):T('Davet et')}</button>`;
    if(by&&NET.fdoc&&by!==NET.uid&&!fr.includes(by))h+=`<button class="ghost sm" data-act="fadd" data-id="${esc(by)}">+ ${T('Arkadaş')}</button>`;
    return h};
  const frRows=fr.map(id=>{const p=on.find(x=>x.by===id);if(p)seen.add(p.peer);
    return`<li><span class="pn">${esc(idName(id))}</span><span class="ps ${p?'on':''}">${p?stTxt(p.presence.st):T('çevrimdışı')}</span>${btns(p,null)}<button class="ghost sm x" data-act="fdel" data-id="${esc(id)}" aria-label="${T('Listeden çıkar')}">×</button></li>`}).join('');
  const onRows=on.filter(p=>!seen.has(p.peer)).map(p=>`<li><span class="pn">${p.by&&!p.isMe?`<button class="lnk" data-act="pview" data-u="${esc(p.by)}">${esc(peerName(p))}</button>`:esc(peerName(p))} ${rankBadge(p.presence&&p.presence.rt,true)}${p.isMe?` <small>(${T('diğer sekmen')})</small>`:''}</span><span class="ps on">${stTxt(p.presence&&p.presence.st)}</span>${btns(p,p.by)}</li>`).join('');
  return`<div class="social">
    <div><h4>${T('Arkadaşların')}</h4><ul>${frRows||`<li class="empty">${T('Henüz arkadaş yok. Çevrimiçi listeden ya da maç sonunda + Arkadaş ile ekle.')}</li>`}</ul></div>
    <div><h4>${T('Şu an çevrimiçi')}</h4><ul>${onRows||`<li class="empty">${T('Kimse yok. Linki paylaş, arkadaşın açınca burada görünür.')}</li>`}</ul></div></div>`;
}
function inviteHTML(){const I=NET.invite;if(!I||G.screen==='game')return'';
  return`<div class="veil"><div class="box"><span class="label">${T('Maç daveti')}</span><h2>${esc(I.nm)}</h2><p>${T('seni bir maça davet ediyor')}</p><div class="actions"><button class="cta" data-act="iacc">${T('Kabul et')}</button><button class="ghost" data-act="irej">${T('Reddet')}</button></div></div></div>`}
function renderLobby(){
  const L=NET.lob;if(!L){G.screen='menu';return renderMenu()}
  if(L.kind==='t8'||L.kind==='ptour')return renderTourLobby(L);
  const el=fmtT(Date.now()-L.t0);
  if(L.kind==='friend'){
    const link=ART_URL+'#oda-'+L.code;const inv=L.invited&&NET.peers.find(p=>p.peer===L.invited);
    return`${topbarHTML()}<div class="lobby"><div class="lbox panel two"><div class="lcol">
      <span class="label">${T('Arkadaşla oyna · oda kodu')}</span><h2 class="code">${esc(L.code.toUpperCase())}</h2>
      <p>${T('Linki arkadaşına gönder ya da aşağıdan davet et. İkiniz de odaya girince maç kendiliğinden başlar.')}</p>
      <div class="linkrow"><input type="text" id="lnk" readonly value="${esc(link)}" aria-label="${T('Oda linki')}"><button class="ghost" data-act="copy">${T('Kopyala')}</button>${canShare()?`<button class="ghost" data-act="share">${T('Paylaş')}</button>`:''}</div>
      <p class="small">${T('Linki açan kişi siteye girince odaya kendiliğinden katılır; kod ile de katılabilir.')}</p>
      <div class="wait"><span class="spin"></span><span>${inv?T('{n} bekleniyor',{n:esc(peerName(inv))}):T('Arkadaşın bekleniyor')} · <b id="lbt">${el}</b></span></div>
      </div><div class="lcol">${socialHTML()}
      <div class="actions"><button class="ghost" data-act="lcancel">${T('Odadan çık')}</button></div></div></div></div>`;
  }
  const n=NET.peers.filter(p=>!p.sameTab&&p.presence&&p.presence.st==='q'&&p.presence.q===L.q).length;
  const tour=L.kind==='tour'&&TOUR;
  return`${topbarHTML()}<div class="lobby"><div class="lbox panel">
    <span class="label">${tour?`${T('Turnuva')} · ${STAGES[TOUR.stage]}`:T('Hızlı maç · online')}</span><h2>${T('Rakip aranıyor')}</h2>
    <div class="wait"><span class="spin"></span><span>${T('Bekleme')} <b id="lbt">${el}</b></span></div>
    <p>${tour?T('Aynı aşamadaki bir oyuncuyla eşleşeceksin.')+' ':''}${n?T('Kuyrukta {n} oyuncu daha',{n}):T('Kuyrukta şimdilik yalnızsın')} · ${T('çevrimiçi {n} kişi',{n:others().length+1})}</p>
    ${tour?`<p class="small">${T('60 saniyede rakip çıkmazsa bu turu bota karşı oynarsın ({d}).',{d:AIP[STAGE_BOT[TOUR.stage]].label})}</p>`:''}
    <div class="actions"><button class="cta" data-act="lbot">${tour?T('Bu turu botla oyna'):T('Bota karşı oyna')}</button><button class="ghost" data-act="lcancel">${T('İptal')}</button></div></div></div>`;
}
function friendBtn(){const g=NET.game;if(!G.online||!g||!g.by||!NET.fdoc||g.by===NET.uid||NET.friends.includes(g.by))return'';return`<button class="ghost" data-act="fadd" data-id="${esc(g.by)}">+ ${T('Arkadaş ekle')}</button>`}
function resultActions(){
  if(G.online){
    const g=NET.game,ok=g&&g.started&&!g.gone;
    const want=ok&&g.rm,theirs=ok&&g.prm===g.ep+1;
    return(ok?`<button class="cta" data-act="rematch" ${want?'disabled':''}>${want?T('Rakip bekleniyor…'):theirs?T('Rövanşı kabul et'):T('Rövanş iste')}</button>`:`<span class="gone">${T('Rakip odadan ayrıldı')}</span>`)+emoteBtn('ghost')+friendBtn()+`<button class="ghost" data-act="menu">${T('Menü')}</button>`;
  }
  return`<button class="cta" data-act="again">${T('Rövanş')}</button><button class="ghost" data-act="menu">${T('Menü')}</button>`;
}
function renderMenu(){
  const M=MENU;
  const ALL=XI.flat(),fan=['pepe_pr00','verratti_l110','viniciusjr_ll20','maradona_sa80'].map(id=>ALL.find(c=>c.id===id)).filter(Boolean);   // kapak kartlari
  const modes=[['quick',T('Hızlı maç'),T('Online rakip ara')],['bot',T('Bota karşı'),T('Kolay · Normal · Zor')],['tour',T('Turnuva'),T('Online ya da botlarla')],['friend',T('Arkadaşla oyna'),T('Link, davet, aynı ekran')]];
  const net=NET.st==='on';
  const seg=(act,cur,opts)=>`<div class="seg">${opts.map(([k,l])=>`<button data-act="${act}" data-v="${k}" aria-pressed="${cur===k}">${l}</button>`).join('')}</div>`;
  let body='';const gst=NET.st==='guest',lgn=NATIVE?'':`<button class="cta" data-act="glink">${T('Google ile giriş yap')}</button>`;
  if(gst&&M.mode==='quick')body=netNoteHTML()+lgn;
  else if(M.mode==='quick')body=`${netNoteHTML()}<button class="cta" data-act="start" ${net?'':'disabled'}>${T('Rakip ara')}</button>
    <p class="small">${T('Aynı anda maç arayan biriyle eşleşirsin. Beklemek istemezsen aramadan bota geçebilirsin.')}</p>`;
  else if(M.mode==='bot')body=`<div class="field"><span class="label">${T('Zorluk')}</span>${seg('diff',M.diff,Object.entries(AIP).map(([k,v])=>[k,v.label]))}</div><button class="cta" data-act="start">${T('Maça başla')}</button>`;
  else if(M.mode==='tour'){
    const tm=['pub','priv','bot'].includes(M.tmode)?M.tmode:'pub';
    const sg=`<div class="field"><span class="label">${T('Turnuva türü')}</span>${seg('tmode',tm,[['pub',T('Herkese açık')],['priv',T('Özel · davetle')],['bot',T('Botlarla')]])}</div>`;
    if(gst&&tm!=='bot')body=sg+netNoteHTML()+lgn;
    else if(tm==='pub')body=`${sg}<p class="small">${T('4 kişi dolunca yarı finalden başlar. Dereceli: şampiyon olursan hızlı maç galibiyetinin 4 katı puan kazanırsın, kazanamazsan mağlubiyetin 1,5 katını kaybedersin.')}</p>
      ${netNoteHTML()}<button class="cta" data-act="start" ${net?'':'disabled'}>${T('Turnuva sırasına gir')}</button>`;
    else if(tm==='priv')body=`${sg}<p class="small">${T('Turnuvayı kur, arkadaşlarını davet et ve hazır olunca başlat. Boş yerler botlarla dolar. Derecesizdir.')}</p>
      ${netNoteHTML()}<button class="cta" data-act="start" ${net?'':'disabled'}>${T('Turnuva kur · link al')}</button>
      <div class="field"><label class="label" for="code">${T('Turnuva kodu ya da linki')}</label><div class="joinrow"><input type="text" id="code" maxlength="80" placeholder="${T('ör. k7m2p')}" value="${esc(M.code)}" autocomplete="off"><button class="ghost" data-act="tjoin" ${net?'':'disabled'}>${T('Katıl')}</button></div></div>`;
    else body=`${sg}<p class="small">${T('Botlar tur tur sertleşir: Çeyrek final Kolay → Yarı final Normal → Final Zor.')}</p><button class="cta" data-act="start">${T('Turnuvaya başla')}</button>`;
  }
  else if(M.fmode==='hot')body=`<div class="field"><span class="label">${T('Nasıl')}</span>${seg('fmode',M.fmode,[['online',T('Online · link / davet')],['hot',T('Aynı ekranda')]])}</div>
    <div class="row2"><div class="field"><label class="label" for="n1">${T('1. oyuncu')}</label><input type="text" id="n1" maxlength="15" placeholder="${T('Oyuncu 1')}" value="${esc(M.n1)}"></div><div class="field"><label class="label" for="n2">${T('2. oyuncu')}</label><input type="text" id="n2" maxlength="15" placeholder="${T('Oyuncu 2')}" value="${esc(M.n2)}"></div></div>
    <button class="cta" data-act="start">${T('Maça başla')}</button>`;
  else if(gst)body=`<div class="field"><span class="label">${T('Nasıl')}</span>${seg('fmode',M.fmode,[['online',T('Online · link / davet')],['hot',T('Aynı ekranda')]])}</div>${netNoteHTML()}${lgn}`;
  else body=`<div class="field"><span class="label">${T('Nasıl')}</span>${seg('fmode',M.fmode,[['online',T('Online · link / davet')],['hot',T('Aynı ekranda')]])}</div>
    ${netNoteHTML()}
    <button class="cta" data-act="start" ${net?'':'disabled'}>${T('Oda kur · link al')}</button>
    <div class="field"><label class="label" for="code">${T('Arkadaşının oda kodu ya da linki')}</label><div class="joinrow"><input type="text" id="code" maxlength="80" placeholder="${T('ör. k7m2p')}" value="${esc(M.code)}" autocomplete="off"><button class="ghost" data-act="fjoin" ${net?'':'disabled'}>${T('Katıl')}</button></div></div>
    ${socialHTML()}`;
  // iPhone/iPad Safari: tam ekran icin ana ekrana ekleme ipucu (tarayici cubuklari ekrani daraltiyor)
  const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const a2hs=ios&&!navigator.standalone&&!NATIVE&&!PROFILE.a2hs?`<div class="tutcard a2hs"><div><b>${T('Tam ekran oyna')}</b><span>${T('Safari’de Paylaş → Ana Ekrana Ekle: oyun tarayıcı çubukları olmadan tam ekran açılır.')}</span></div><button class="ghost sm x" data-act="a2hsx" aria-label="${T('Kapat')}">×</button></div>`:'';
  const tut=a2hs?a2hs:!PROFILE.tut?`<div class="tutcard"><div><b>${T('Yeni misin?')}</b><span>${T('Öğretici maçta adım adım öğren (bota karşı).')}</span></div><button class="ghost sm" data-act="tutstart">${T('Başla')}</button><button class="ghost sm x" data-act="tutskip" aria-label="${T('Geç')}">×</button></div>`:'';
  const pos=[[0,40,-9],[100,20,-4],[200,6,1],[300,16,6]];
  return`${topbarHTML()}<div class="menu">
    <div class="brand"><span class="kick">${T('Futbol draft albümü')}</span><h1><small>FOOTBALL</small>DRAFT<br><span>XI</span></h1>
      <p>${T('Beş dönem, {l} lig, {c} kart. Rakibinle aynı masadan sırayla seç, en güçlü on biri sen kur.',{l:LG_FAMILIES.length,c:CARD_COUNT})}</p>
      <div class="fan" aria-hidden="true">${fan.map((c,i)=>rcHTML(c,{size:'m',cls:'static',style:`left:${pos[i][0]}px;top:${pos[i][1]}px;transform:rotate(${pos[i][2]}deg)`})).join('')}</div>
      ${tut?`<div class="sidetut">${tut}</div>`:''}
    </div>
    <div class="panel">
      ${tut}
      <div class="modes">${modes.map(([k,a,b])=>`<button class="opt" data-act="mode" data-v="${k}" aria-pressed="${M.mode===k}"><b>${a}</b><span>${b}</span></button>`).join('')}</div>
      <div class="mbody">${body}</div>
      <div class="foot"><button class="linkbtn" data-act="rules">${T('Nasıl oynanır')}</button><button class="linkbtn" data-act="about">${T('Hakkında')}</button><a href="privacy.html" target="_blank" rel="noopener">${T('Gizlilik')}</a><span>v${APP_VERSION}</span></div>
    </div></div>`;
}
/* ---- dikey telefon: cevir + uygulamayi yukle ---- */
let INSTALL_EVT=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();INSTALL_EVT=e;renderRotate()});
const IS_IOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
const STANDALONE=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function renderRotate(){
  const el=document.getElementById('rotate');if(!el)return;
  const showInstall=!NATIVE&&!STANDALONE;
  el.innerHTML=`<div class="logo"><span class="rz">XI</span><span class="lt"><small>FOOTBALL</small><span>DRAFT <b>XI</b></span></span></div>
    <div class="phone" aria-hidden="true"><i></i></div>
    <h1>${T('Telefonunu yan çevir')}</h1>
    <p>${T('Draft masası ve saha yatay ekranda oynanır. Ekran döndürme kilidin açıksa kapat.')}</p>
    ${showInstall?`<div class="install"><div class="hd"><span class="ic">XI</span><div><b>${T('Uygulamayı yükle')}</b><span>${T('Tam ekran açılır, ses ve titreşim daha iyi çalışır.')}</span></div></div>
      ${INSTALL_EVT?`<button class="cta" data-act="install">${T('Ana ekrana ekle')}</button>`:''}
      ${window.APK_URL&&!IS_IOS?`<a class="ghost" style="text-align:center;text-decoration:none;display:block" href="${esc(window.APK_URL)}">${T('Android uygulamasını indir (APK)')}</a>`:''}
      <div class="tip">${IS_IOS?T('iPhone\'da: Safari\'de Paylaş düğmesine dokun, ardından "Ana Ekrana Ekle".'):T('Android\'de: tarayıcı menüsünden "Uygulamayı yükle" ya da "Ana ekrana ekle".')}</div></div>`:''}`;
}
/* ---- takim renkleri ---- */
function applyTeamVars(){
  const app=document.getElementById('app');if(!app)return;
  if(G.arms&&G.arms.A&&G.arms.B){const c=teamColors(G.arms.A,G.arms.B);
    app.style.setProperty('--a',c.A);app.style.setProperty('--a-on',onColor(c.A));app.style.setProperty('--b',c.B);app.style.setProperty('--b-on',onColor(c.B));
    document.body.style.setProperty('--a',c.A);document.body.style.setProperty('--a-on',onColor(c.A));document.body.style.setProperty('--b',c.B);document.body.style.setProperty('--b-on',onColor(c.B));
  }else{['--a','--a-on','--b','--b-on'].forEach(k=>{app.style.removeProperty(k);document.body.style.removeProperty(k)})}
}
function render(){
  const app=document.getElementById('app');
  applyTeamVars();
  const sc=G.screen;let h='';
  if(sc==='game')h=renderGame();
  else if(sc==='result')h=topbarHTML()+renderResult();
  else if(sc==='lobby')h=renderLobby();
  else if(sc==='profile')h=renderProfile();
  else if(sc==='twait')h=renderTourWait();
  else if(sc==='resume')h=renderResume();
  else if(sc==='board')h=renderBoard();
  else if(sc==='tasks')h=renderTasks();
  else h=renderMenu();
  if(sc!=='game')h+=inviteHTML()+modalHTML()+welcomeHTML();
  app.innerHTML=h;
  setScene(sc==='game'?'game':'menu');
  if(TIMER){const bar=document.querySelector('.timer');if(bar){const left=TIMER.sec-(performance.now()-TIMER.t0)/1000;bar.querySelector('i').style.transform=`scaleX(${Math.max(0,left/TIMER.sec)})`}}
  if(sc==='game'&&typeof carInit==='function')carInit();
  if(typeof tutAfterRender==='function')tutAfterRender();
}
