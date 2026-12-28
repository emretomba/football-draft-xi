// Football Draft XI — © 2026 Emre Tomba. All rights reserved. Unauthorized copying or redistribution is prohibited (see LICENSE).
/* ================== YENIDEN BAGLANMA ==================
   Mac deterministik: ayni tohum + ayni girdiler = ayni mac. Oyuncu kendi girdilerini ve mac ayarini
   cihazinda tutar; sayfa kapanip acilirsa ayni odaya ayni kimlikle girer, mac bastan hizlica oynatilip
   kaldigi yere gelinir. Rakip bu sirada GRACE kadar bekler. */
const GRACE=45000;
function liveSave(){
  const A=NET.acct,g=NET.game;if(!A||!A.liveSave)return;
  const inGame=G.online&&G.screen==='game'&&g&&g.started&&!g.gone,tr=isOnlineTour()&&!TOUR.over&&NET.tr&&NET.tr.me;
  if(!inGame&&!tr){if(NET.liveOn){NET.liveOn=false;A.liveClear()}return}
  NET.liveOn=true;
  A.liveSave({v:APP_V,at:Date.now(),
    g:inGame?{name:g.name,partner:g.partner,friend:g.friend,ep:g.ep,quick:g.quick,by:g.by,pnm:g.pnm,parm:g.parm,prt:g.prt,since:g.since,cfg:G.cfg,rank:G.rank||null,in:NET.myIn}:null,
    tour:tr?{...TOUR,wait:null}:null,tr:tr?{name:NET.tr.name,me:NET.tr.me}:null});
}
function endReplay(){if(!G.replay)return;G.replay=false;G.fast=G.fast0;NET.redo=null;toast(T('Maça geri döndün'))}
async function resumeLive(rec){
  const A=NET.acct,bad=m=>{A.liveClear();if(m)toast(m);if(G.screen==='resume'){G={screen:'menu'};render()}};
  if(rec.v!==APP_V||Date.now()-rec.at>GRACE*(rec.g?1:6))return bad(rec.g&&rec.g.quick?T('Maça zamanında dönemedin'):'');
  NET.peer=rec.peer;NET.liveOn=true;NET.lob=null;G={screen:'resume'};stopTimer();render();
  if(rec.tour){TOUR=rec.tour;TOUR.res=Array.isArray(TOUR.res)?TOUR.res:[];if(rec.tr&&!await joinTourRoom(rec.tr.name,rec.tr.me)){TOUR=null;return bad()}}
  const s=rec.g;
  if(!s){if(TOUR.res[TOUR.stage]==='won')TOUR.stage++;tourNext();return}
  const g={name:s.name,partner:s.partner,friend:s.friend,started:true,resume:true,ep:s.ep,gone:false,rm:0,prm:0,deadline:0,since:s.since,quick:s.quick,by:s.by,pnm:s.pnm,parm:s.parm,prt:s.prt};
  NET.game=g;NET.myIn=s.in||[];NET.rin=[];NET.rpos=0;NET.waiter=null;
  let nr;try{nr=await NET.room.join(s.name)}catch(e){NET.game=null;return bad(T('Odaya girilemedi'))}
  if(NET.game!==g){try{nr.leave()}catch(e){}return}
  g.nr=nr;const mr=myRating();
  nr.presence({nm:myName(),w:s.partner,hello:1,since:s.since,ep:s.ep,in:NET.myIn,arm:myArm(),rt:mr?mr.r:null}).catch(()=>{});
  lobbyPresence();
  const find=()=>nr.peers().find(p=>p.peer===s.partner&&p.presence&&p.presence.ep===s.ep);
  for(let i=0;i<60&&!find();i++)await sleep(200);
  if(NET.game!==g)return;
  if(!find()){
    leaveGame();
    if(TOUR){toast(T('Rakip ayrılmış — bu turu bota karşı oynuyorsun'));tourBotMatch({bot:true,nm:T('Yedek bot'),diff:STAGE_BOT[TOUR.stage]});return}
    if(s.rank&&s.rank.mid)NET.acct.rankClose(s.rank.mid,other(s.cfg.side),0);
    return bad(T('Rakip ayrılmış, maç sona erdi'));
  }
  const pr=find().presence;NET.rin=Array.isArray(pr.in)?pr.in:[];
  newMatch(s.cfg);G.rank=s.rank;G.replay=true;G.fast0=G.fast;G.fast=true;NET.redo=NET.myIn.slice();
  g.unsub=nr.onPeers(ch=>onGamePeers(g,ch),()=>{if(NET.game===g)partnerGone(T('Bağlantı koptu — maça yapay zekâyla devam'))});
  track('resume');playMatch();
}
function renderResume(){return`${topbarHTML()}<div class="lobby"><div class="lbox panel"><h2>${T('Maçına dönülüyor…')}</h2><div class="wait"><span class="spin"></span><span>${T('Kaldığın yerden devam edeceksin.')}</span></div></div></div>`}
/* baglanti durumu bandi: kim bekleniyor, ne kadar kaldi */
function netBar(){
  const g=NET.game,playing=G.online&&G.screen==='game'&&g&&g.started&&!g.gone;let h='';
  if(playing){
    const off=NET.room&&NET.room.connected&&!NET.room.connected();
    if(off)h=`<span class="spin s"></span><span>${T('Bağlantın koptu, yeniden bağlanılıyor…')}</span>`;
    else if(g.missAt&&Date.now()-g.missAt>2500)h=`<span class="spin s"></span><span>${T('{n} bağlantısını kaybetti · {s} sn bekleniyor',{n:esc(g.pnm||T('Rakip')),s:Math.max(0,Math.ceil((GRACE-(Date.now()-g.missAt))/1000))})}</span><button class="ghost sm" data-act="nowait">${T('Bekleme, bota geç')}</button>`;
  }
  let e=document.getElementById('netbar');
  if(!h){if(e)e.remove();return}
  if(!e){e=document.createElement('div');e.id='netbar';e.setAttribute('role','status');document.body.appendChild(e)}
  if(e._h!==h){e._h=h;e.innerHTML=h}
}
/* ================== HAZIR TEPKILER ================== */
const EMOTES=[['👍','İyi seçim'],['👏','Bravo'],['😂','Haha'],['😮','Olamaz!'],['🍀','Bol şans'],['🤝','İyi maçtı'],['⏳','Hadi ama'],['😤','Rövanş?']];
function canEmote(){const g=NET.game;return!!(G.online&&g&&g.started&&!g.gone)}
function emoteBtn(cls='mt'){return canEmote()?`<button class="${cls} emo" data-act="emo" aria-label="${T('Tepki gönder')}" title="${T('Tepki gönder')}">🙂</button>`:''}
function emoteMenu(){
  const old=document.getElementById('emopop');if(old){old.remove();return}
  const d=document.createElement('div');d.id='emopop';
  d.innerHTML=`<div class="eg">${EMOTES.map(([i,t],k)=>`<button data-act="emos" data-k="${k}"><b>${i}</b><span>${T(t)}</span></button>`).join('')}</div><button class="ghost sm" data-act="emom">${NET.emMute?T('Rakibin tepkilerini aç'):T('Rakibin tepkilerini kapat')}</button>`;
  document.body.appendChild(d);
}
function sendEmote(k){
  document.getElementById('emopop')?.remove();const g=NET.game,now=Date.now();
  if(!canEmote()||!EMOTES[k])return;if(now-(g.emAt||0)<2500){toast(T('Biraz bekle'));return}
  g.emAt=now;g.emN=(g.emN||0)+1;g.nr.presence({em:{i:k,n:now}}).catch(()=>{});emoteShow(k,myName(),true);
}
function emoteShow(k,nm,mine){
  const e=EMOTES[k];if(!e)return;document.querySelectorAll('.emob'+(mine?'.me':'.op')).forEach(x=>x.remove());
  const d=document.createElement('div');d.className='emob '+(mine?'me':'op');d.innerHTML=`<b>${e[0]}</b><span><small>${esc(nm)}</small>${T(e[1])}</span>`;
  document.body.appendChild(d);setTimeout(()=>d.remove(),3200);if(!mine){sfx('tick');haptic('light')}
}
function emoteIn(g,em){
  if(!em||typeof em.n!=='number'||em.n===g.emSeen)return;const first=g.emSeen===undefined&&g.resume;g.emSeen=em.n;
  if(!first&&!NET.emMute)emoteShow(em.i|0,g.pnm||T('Rakip'),false);
}
/* ================== SIRALAMA TABLOSU ================== */
let BOARD=null;
async function openBoard(){
  stopTimer();BOARD={list:null};G={screen:'board'};render();
  let l=null;try{l=NET.acct&&NET.acct.board?await NET.acct.board(50):null}catch(e){report(e&&e.message||e,'','board')}
  if(!BOARD)return;BOARD.list=l||[];BOARD.err=!l;if(G.screen==='board')render();
}
function renderBoard(){
  const L=BOARD&&BOARD.list,me=NET.acct&&NET.acct.uid&&NET.acct.uid(),mr=myRating();
  const on=new Set(others().map(p=>p.by));let pos=0,last=null;
  const rows=(L||[]).map((x,i)=>{if(x.r!==last){pos=i+1;last=x.r}
    return`<li class="${x.uid===me?'me':''}"><b class="ps${pos<4?' p'+pos:''}">${pos}</b><button class="lnk" data-act="pview" data-u="${esc(x.uid)}">${esc(x.nm||T('Oyuncu'))}</button>${on.has(x.uid)?`<i class="dot" title="${T('çevrimiçi')}"></i>`:''}${rankBadge(x.r,true)}<span class="pt">${Math.round(x.r)}</span><small>${T('{n} maç',{n:x.n|0})}</small></li>`}).join('');
  const inList=(L||[]).some(x=>x.uid===me);
  return`${topbarHTML()}<div class="board50 panel"><div class="bh"><button class="ghost sm" data-act="menu">← ${T('Menü')}</button><h2>${T('Sıralama')}</h2>${mr?`<span class="mine">${T('Sen')}: ${rankBadge(mr.r)}</span>`:''}</div>
    ${!L?`<p class="small"><span class="spin s"></span> ${T('Yükleniyor…')}</p>`:BOARD.err?`<p class="small">${T('Sıralama yüklenemedi. Online bağlantını kontrol et.')}</p>`:rows?`<ol>${rows}</ol>`:`<p class="small">${T('Henüz dereceli maç oynayan yok. İlk sıra seni bekliyor.')}</p>`}
    ${L&&!BOARD.err&&!inList?`<p class="small">${mr&&mr.n?T('İlk 50 dışındasın; dereceli maç kazandıkça yükselirsin.'):T('Listeye girmek için bir dereceli hızlı maç oyna.')}</p>`:''}</div>`;
}
