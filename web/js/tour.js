// Football Draft XI — © 2026 Emre Tomba. All rights reserved. Unauthorized copying or redistribution is prohibited (see LICENSE).
/* ================== ONLINE TURNUVALAR ==================
   pub  : herkese acik; kuyrukta 4 kisi olunca yari finalden baslar (PUB_SIZE), dereceli (kazanan 4x, kazanamayan 1.5x puan)
   priv : ozel; kurucu davet eder ve baslatir, bos yerler botlarla dolar, derecesiz
   Sunucu yok: agac (slotlar) herkeste ayni tohumla kurulur. Her mac iki oyuncunun
   ayni adli odaya girmesiyle oynanir (tm-<turnuva>-<tur>-<mac>); sonuclar turnuva odasindaki
   varlik kaydina (res) yazilir, agaci herkes bu kayitlardan hesaplar. */
const TOUR_SIZE=8,PUB_SIZE=4,TWAIT_MS=[90000,300000,300000];
/* agac 8'den kucukse ilk turlar atlanir: asama numarasi (0 ceyrek, 1 yari, 2 final) ayni kalir */
const tOff=()=>3-Math.round(Math.log2(TOUR.slots.length));
function tRand(seed){let a=h32(String(seed))>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function tShuffle(arr,seed){const r=tRand(seed),a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const TBOT_NAMES=()=>[T('Bot Kolay'),T('Bot Normal'),T('Bot Zor')];

/* ---- turnuva odasi ---- */
async function joinTourRoom(name,extra){
  leaveTourRoom();
  const tr={name,peers:[],nr:null};NET.tr=tr;
  let nr;try{nr=await NET.room.join(name)}catch(e){if(NET.tr===tr)NET.tr=null;toast(T('Odaya girilemedi'));return null}
  if(NET.tr!==tr){try{nr.leave()}catch(e){}return null}
  tr.nr=nr;tr.me={nm:myName(),since:Date.now(),arm:myArm(),rt:(myRating()||{}).r??null,hello:1,...(extra||{})};
  nr.presence(tr.me).catch(()=>{});
  tr.unsub=nr.onPeers(ch=>{tr.peers=ch.peers.filter(p=>p.kind==='viewer');onTourPeers()},()=>{});
  return tr;
}
function trPresence(patch){const tr=NET.tr;if(!tr||!tr.nr)return;Object.assign(tr.me,patch);tr.nr.presence(tr.me).catch(()=>{})}
function leaveTourRoom(){const tr=NET.tr;NET.tr=null;if(tr){try{tr.unsub&&tr.unsub()}catch(e){}try{tr.nr&&tr.nr.leave()}catch(e){}}}
function trPeer(peer){const tr=NET.tr;return tr&&tr.peers.find(p=>p.peer===peer)}

/* ---- agac ---- */
function buildTour(kind,id,humans,seed){
  const size=kind==='pub'?PUB_SIZE:TOUR_SIZE,mem=humans.slice(0,size).map(h=>({peer:h.peer,by:h.by||null,nm:String(h.nm||'Oyuncu').slice(0,15),rt:typeof h.rt==='number'?h.rt:null}));
  let b=0;while(mem.length<size){mem.push({bot:true,nm:TBOT_NAMES()[Math.min(2,b%3)],diff:STAGE_BOT[Math.min(2,b%3)]});b++}
  const slots=tShuffle(mem,seed);
  const t=newTour(true);Object.assign(t,{kind,id,slots,seed,slot:slots.findIndex(m=>m.peer===NET.peer),logged:false,t0:Date.now()});
  t.stage=3-Math.round(Math.log2(size));t.res=Array(t.stage).fill('-');
  return t;
}
/* bir uyenin round turundaki sonucu: benim icin TOUR.res, digerleri icin turnuva odasindaki kayit */
function memRes(m,round){
  if(m.bot)return null;
  round+=tOff();
  if(m.peer===NET.peer)return TOUR.res[round]||null;
  const p=trPeer(m.peer),res=p&&p.presence&&p.presence.res;return Array.isArray(res)?res[round]||null:null;
}
/* [start,start+size) grubunun kazanani (size=1: uye). null: henuz belli degil */
function groupWinner(start,size){
  const S=TOUR.slots;if(size===1)return S[start];
  const h=size/2,a=groupWinner(start,h),b=groupWinner(start+h,h);if(!a||!b)return null;
  const rd=Math.log2(size)-1;
  if(a.bot&&b.bot)return tRand(TOUR.seed+'|'+rd+'|'+start)()<.5?a:b;
  const ra=memRes(a,rd),rb=memRes(b,rd);
  if(ra==='won'||rb==='lost')return a;
  if(rb==='won'||ra==='lost')return b;
  return null;
}
/* round turundaki rakibim: {m} ya da null (bekleniyor) */
function tourOpponent(r){
  const size=1<<r,start=((TOUR.slot>>r)^1)<<r;
  return size===1?TOUR.slots[start]:groupWinner(start,size);
}
const tourRoomName=r=>'tm-'+TOUR.id+'-'+r+'-'+(TOUR.slot>>(r+1));

/* ---- akis ---- */
function isOnlineTour(){return!!(TOUR&&TOUR.id)}
function tourNext(){
  if(!isOnlineTour())return;
  const r=TOUR.stage-tOff();finalOpen();TOUR.wait={since:Date.now(),r,joined:false};
  G={screen:'twait'};stopTimer();render();tourResolve();
}
function tourResolve(){
  if(!isOnlineTour()||G.screen!=='twait'||!TOUR.wait)return;
  const W=TOUR.wait,opp=tourOpponent(W.r);
  if(!opp){render();return}
  if(opp.bot){TOUR.wait=null;tourBotMatch(opp);return}
  W.opp=opp;
  if(!W.joined){W.joined=true;openGameRoom(tourRoomName(W.r),{friend:true})}
  render();
}
function tourBotMatch(opp){
  leaveGame();
  newMatch({mode:'ai',diff:opp.diff||STAGE_BOT[TOUR.stage],n1:myName()});
  G.names[other(G.me)]=`${opp.nm} · ${STAGES[TOUR.stage]}`;
  playMatch();
}
function tourTick(){
  if(!isOnlineTour())return;
  const W=TOUR.wait;
  if(G.screen==='twait'&&W){
    const el=document.getElementById('twt');if(el)el.textContent=fmtT(Date.now()-W.since);
    // rakip gelmezse (ayrildi ya da baglanti koptu) bu turu botla oyna
    if(Date.now()-W.since>TWAIT_MS[Math.min(2,W.r)]&&!(NET.game&&NET.game.started)){
      TOUR.wait=null;toast(T('Rakip gelmedi — bu turu bota karşı oynuyorsun'));
      tourBotMatch({bot:true,nm:T('Yedek bot'),diff:STAGE_BOT[TOUR.stage]});
    }
  }
}
function onTourPeers(){
  const L=NET.lob;
  if(L&&L.kind==='ptour'&&!isOnlineTour()){
    const host=NET.tr.peers.find(p=>p.presence&&p.presence.host);
    const st=host&&host.presence.start;
    if(st&&Array.isArray(st.mem)&&st.mem.some(m=>m.peer===NET.peer)){
      NET.lob=null;lobbyPresence();
      TOUR=buildTour('priv','p'+L.code+st.seed,st.mem,st.seed);
      toast(T('Turnuva başladı'));tourNext();return;
    }
    if(st&&!st.mem.some(m=>m.peer===NET.peer)){toast(T('Turnuva sensiz başladı (8 kişi doldu)'));leavePrivTour();return}
    netRender(true);return;
  }
  if(isOnlineTour()){if(G.screen==='twait')tourResolve();else if(G.screen==='result')netRender(true)}
}
/* mac bitince: sonucu turnuva odasina yaz, dereceli ise puani kesinlestir */
function tourAfterMatch(){
  if(!isOnlineTour())return;
  trPresence({res:TOUR.res.slice()});
  if(TOUR.over&&TOUR.rank&&!TOUR.rank.done){
    const R=TOUR.rank;R.done=true;const champ=TOUR.res[STAGES.length-1]==='won';
    const gain=Math.round(4*R.K*(1-R.E)),nr=Math.max(0,Math.round(R.r0)+(champ?gain:-R.loss));R.r1=nr;R.d=nr-Math.round(R.r0);
    if(NET.acct&&R.open)NET.acct.rankClose(finalMid(),champ?finalSide():other(finalSide()),champ?R.loss+gain:0);lobbyPresence();
  }
}
/* dereceli turnuva finali: mac kaydini finale cikar cikmaz ac (rakip gelmezse de galibiyet onaylanabilsin) */
const finalMid=()=>'t'+TOUR.id,finalSide=()=>TOUR.slot<TOUR.slots.length/2?'A':'B';
function finalOpen(){if(TOUR.kind==='pub'&&TOUR.rank&&TOUR.stage===2&&!TOUR.rank.open&&NET.acct){TOUR.rank.open=true;NET.acct.rankOpen(finalMid(),finalSide(),'f')}}
function leaveTour(){leaveGame();leaveTourRoom();TOUR=null}

/* ---- herkese acik: kuyruk ---- */
function startPubTour(){
  if(needLogin())return;
  if(NET.st!=='on'){toast(window.FIREBASE_CONFIG?T('Online sunucuya bağlanılamadı'):T('Online oyun için football-draft-xi.web.app adresini aç'));return}
  leaveGame();leaveTourRoom();TOUR=null;
  NET.lob={kind:'t8',q:'t4',since:Date.now(),t0:Date.now()};NET.inv=null;
  stopTimer();G={screen:'lobby'};lobbyPresence();render();
}
function pubQueue(){
  const now=Date.now();
  return NET.peers.filter(p=>p.kind==='viewer'&&p.presence&&p.presence.st==='q'&&p.presence.q==='t4'&&!Array.isArray(p.presence.tm)&&!(NET.skip[p.peer]>now))
    .slice().sort((a,b)=>((a.presence.since||0)-(b.presence.since||0))||(a.peer<b.peer?-1:1));
}
function pubTick(){
  const L=NET.lob;if(!L||L.kind!=='t8'||!NET.peer||L.tm)return;
  // baskasi beni de iceren bir turnuva kurduysa ona katil (herkes kuyrugu ayni anda gormeyebilir)
  const host=NET.peers.find(p=>p.presence&&p.presence.q==='t4'&&Array.isArray(p.presence.tm)&&p.presence.tm.some(m=>m&&m.peer===NET.peer));
  let mem=host?host.presence.tm.filter(m=>m&&typeof m.peer==='string').slice(0,PUB_SIZE):null;
  if(!mem){
    const q=pubQueue(),i=q.findIndex(p=>p.sameTab);
    if(q.length<PUB_SIZE||i<0||i>=PUB_SIZE)return;
    mem=q.slice(0,PUB_SIZE).map(p=>({peer:p.peer,by:p.by||null,nm:peerName(p),rt:typeof p.presence.rt==='number'?p.presence.rt:null}));
  }
  const id='u'+h36(mem.map(m=>m.peer).join('|'));
  // listeyi bir sure lobide yayinla ki gec goren uyeler de ayni turnuvaya girsin
  L.tm=mem;lobbyPresence();setTimeout(()=>{if(NET.lob===L){NET.lob=null;lobbyPresence()}},20000);
  TOUR=buildTour('pub',id,mem,id);
  // dereceli: baslarken "kazanamadi" puani yazilir (yarida birakan kaybeder), sampiyonlukta duzeltilir
  const me=myRating();
  if(me&&NET.acct){
    const opp=TOUR.slots.filter(m=>!m.bot&&m.peer!==NET.peer).map(m=>typeof m.rt==='number'?m.rt:1000);
    const avg=opp.length?opp.reduce((a,b)=>a+b,0)/opp.length:1000,E=1/(1+Math.pow(10,(avg-me.r)/400)),K=me.n<10?40:24;
    const loss=Math.round(1.5*K*E);TOUR.rank={r0:me.r,n0:me.n,E,K,loss};NET.acct.rankLoss(loss);
  }
  joinTourRoom('tp-'+id).then(()=>{trPresence({res:[]});tourNext()});
}

/* ---- ozel: davetli oda ---- */
function createPrivTour(){joinPrivTour(newCode(),true)}
async function joinPrivTour(code,host=false){
  if(needLogin())return;
  if(NET.st!=='on'){toast(T('Online sunucuya bağlanılamadı'));return}
  leaveGame();TOUR=null;
  NET.lob={kind:'ptour',code,host,since:Date.now(),t0:Date.now(),invited:null};NET.inv=null;
  stopTimer();G={screen:'lobby'};lobbyPresence();render();
  await joinTourRoom('tq-'+code,host?{host:1}:{});
  netRender(true);
}
function privMembers(){
  const tr=NET.tr;if(!tr)return[];
  return tr.peers.filter(p=>p.presence&&p.presence.hello).sort((a,b)=>((a.presence.since||0)-(b.presence.since||0))||(a.peer<b.peer?-1:1));
}
function startPrivTour(){
  const L=NET.lob;if(!L||L.kind!=='ptour'||!L.host)return;
  const mem=privMembers().slice(0,TOUR_SIZE).map(p=>({peer:p.peer,by:p.by||null,nm:peerName(p),rt:p.presence.rt}));
  if(mem.length<2){toast(T('Başlatmak için en az 2 oyuncu gerekli'));return}
  trPresence({start:{mem,seed:newCode()}});
}
function leavePrivTour(){NET.lob=null;NET.inv=null;leaveTourRoom();lobbyPresence();G={screen:'menu'};render()}
function invitePrivTour(peer){const L=NET.lob;if(!L||L.kind!=='ptour')return;L.invited=peer;NET.inv={to:peer,code:L.code,k:'t'};lobbyPresence();toast(T('Davet gönderildi'));netRender(true)}

/* ---- ekranlar ---- */
function bracketHTML(){
  if(!isOnlineTour())return'';
  const S=TOUR.slots,cols=[],N=S.length,o=tOff();
  for(let r=0;r<=3-o;r++){
    const size=1<<r,cells=[];
    for(let s=0;s<N;s+=size){
      const w=r===0?S[s]:groupWinner(s,size);
      const me=w&&w.peer===NET.peer,out=w&&r<3-o&&(()=>{const nx=groupWinner(s-(s%(size*2)),size*2);return nx&&nx!==w})();
      cells.push(`<span class="bc ${me?'me':''} ${out?'out':''} ${w&&w.bot?'bot':''}">${w?esc(w.nm):'—'}</span>`);
    }
    cols.push(`<div class="bcol"><span class="label">${[T('Çeyrek final'),T('Yarı final'),T('Final'),T('Şampiyon')][r+o]}</span><div class="bcells">${cells.join('')}</div></div>`);
  }
  return`<div class="tbracket">${cols.join('')}</div>`;
}
function renderTourWait(){
  if(!isOnlineTour()){G.screen='menu';return renderMenu()}
  const W=TOUR.wait||{},r=TOUR.stage-tOff(),opp=W.opp;
  const msg=opp?T('Rakibin {n} bekleniyor',{n:esc(opp.nm)}):T('Rakibin belli olmasını bekliyorsun: diğer maç sürüyor');
  return`${topbarHTML()}<div class="lobby"><div class="lbox panel tourwait">
    <span class="label">${TOUR.kind==='pub'?T('Herkese açık turnuva · dereceli'):T('Özel turnuva')} · ${STAGES[TOUR.stage]}</span>
    <h2>${STAGES[TOUR.stage]}</h2>
    ${bracketHTML()}
    <div class="wait"><span class="spin"></span><span>${msg} · <b id="twt">${fmtT(Date.now()-(W.since||Date.now()))}</b></span></div>
    <p class="small">${T('Rakibin {m} dakika içinde gelmezse bu turu bota karşı oynarsın.',{m:Math.round(TWAIT_MS[Math.min(2,r)]/60000)})}</p>
    <div class="actions"><button class="ghost" data-act="tleave">${T('Turnuvadan çık')}</button></div>
  </div></div>`;
}
function renderTourLobby(L){
  const el=fmtT(Date.now()-L.t0);
  if(L.kind==='t8'){
    const q=pubQueue(),n=Math.min(q.length,PUB_SIZE);
    return`${topbarHTML()}<div class="lobby"><div class="lbox panel">
      <span class="label">${T('Herkese açık turnuva · dereceli')}</span><h2>${T('Oyuncular bekleniyor')}</h2>
      <div class="tfill"><b>${n}</b>/${PUB_SIZE}</div>
      <ul class="tmem">${q.slice(0,PUB_SIZE).map(p=>`<li>${esc(peerName(p))}${p.sameTab?` <span class="small">(${T('sen')})</span>`:''} ${rankBadge(p.presence.rt,true)}</li>`).join('')}</ul>
      <div class="wait"><span class="spin"></span><span>${T('4 kişi olunca yarı finaller başlar')} · <b id="lbt">${el}</b></span></div>
      <p class="small">${T('Şampiyon olursan normal hızlı maç galibiyetinin 4 katı puan kazanırsın; kazanamazsan normal mağlubiyetin 1,5 katı puan kaybedersin.')}</p>
      <div class="actions"><button class="ghost" data-act="lcancel">${T('Sıradan çık')}</button></div></div></div>`;
  }
  const link=ART_URL+'#turnuva-'+L.code,mem=privMembers(),n=Math.min(mem.length,TOUR_SIZE);
  return`${topbarHTML()}<div class="lobby"><div class="lbox panel two"><div class="lcol">
    <span class="label">${T('Özel turnuva · kod')}</span><h2 class="code">${esc(L.code.toUpperCase())}</h2>
    <div class="linkrow"><input type="text" id="lnk" readonly value="${esc(link)}" aria-label="${T('Turnuva linki')}"><button class="ghost" data-act="copy">${T('Kopyala')}</button>${canShare()?`<button class="ghost" data-act="share">${T('Paylaş')}</button>`:''}</div>
    <div class="tfill"><b>${n}</b>/${TOUR_SIZE}</div>
    <ul class="tmem">${mem.slice(0,TOUR_SIZE).map(p=>`<li>${esc(peerName(p))}${p.presence.host?` <span class="small">(${T('kurucu')})</span>`:''}${p.sameTab?` <span class="small">(${T('sen')})</span>`:''}</li>`).join('')}</ul>
    <p class="small">${L.host?T('Hazır olunca başlat. Boş yerler botlarla dolar.'):T('Kurucunun turnuvayı başlatması bekleniyor.')}</p>
    </div><div class="lcol">${socialHTML()}
    <div class="actions">${L.host?`<button class="cta" data-act="tstart" ${n<2?'disabled':''}>${T('Başlat')} · ${n} + ${TOUR_SIZE-n} ${T('bot')}</button>`:''}<button class="ghost" data-act="lcancel">${T('Ayrıl')}</button></div></div></div></div>`;
}
