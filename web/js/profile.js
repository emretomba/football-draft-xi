// Football Draft XI — © 2026 Emre Tomba. All rights reserved. Unauthorized copying or redistribution is prohibited (see LICENSE).
/* ================== PROFIL · ARMA · ISTATISTIK ==================
   Profil cihazda saklanir (localStorage). Online oynarken arma rakibe oda bilgisiyle gider. */
const ARM_COLORS=[
  ['green','#1d6b45'],['yellow','#f1c232'],['red','#c8322b'],['navy','#1d2a4d'],['sky','#7fb5e6'],
  ['purple','#6b2fb3'],['orange','#e2762b'],['black','#1b1b1b'],['white','#fbf6ea'],['maroon','#7a1f2b'],
  ['teal','#1f8a8a'],['pink','#e46a9c'],['gold','#c99a1c'],['silver','#b4bcc6']];
const ARM_SHAPES=['shield','round','classic','diamond','hexagon','banner','crown','star'];
const ARM_PATTERNS=['plain','split','stripes','hoops','sash','band','quarters','cross','checks'];
const SHAPE_PATH={
  shield:'M2 2H38V27L20 46L2 27Z',
  round:'M20 5A19 19 0 1 0 20.01 5Z',
  classic:'M2 2H38V27Q38 46 20 46Q2 46 2 27Z',
  diamond:'M20 1L39 24L20 47L1 24Z',
  hexagon:'M20 2L38 13V35L20 46L2 35V13Z',
  banner:'M3 2H37V46L20 36L3 46Z',
  crown:'M2 9L11 2L20 9L29 2L38 9V28Q37 40 20 46Q3 40 2 28Z',
  star:'M20.0 2.6L27.4 13.9L39.5 18.1L31.9 29.3L32.0 43.2L20.0 38.8L8.0 43.2L8.1 29.3L0.5 18.1L12.6 13.9Z'};
let ARM_UID=0;
function armaSVG(arm,size=40,title=''){
  const a=normArm(arm),id='ac'+(++ARM_UID),c1=a.c1,c2=a.c2,h=Math.round(size*1.2);
  const P={
    plain:`<rect width="40" height="48" fill="${c1}"/>`,
    split:`<rect width="20" height="48" fill="${c1}"/><rect x="20" width="20" height="48" fill="${c2}"/>`,
    stripes:`<rect width="40" height="48" fill="${c1}"/>${[5,15,25,35].map(x=>`<rect x="${x-2.5}" width="5" height="48" fill="${c2}"/>`).join('')}`,
    hoops:`<rect width="40" height="48" fill="${c1}"/>${[8,20,32,44].map(y=>`<rect y="${y-3}" width="40" height="6" fill="${c2}"/>`).join('')}`,
    sash:`<rect width="40" height="48" fill="${c1}"/><polygon points="-0.8,-9.5 49.2,50.5 40.8,57.5 -9.2,-2.5" fill="${c2}"/>`,
    band:`<rect width="40" height="48" fill="${c1}"/><rect x="13" width="14" height="48" fill="${c2}"/>`,
    quarters:`<rect width="40" height="48" fill="${c1}"/><rect x="20" width="20" height="23" fill="${c2}"/><rect y="23" width="20" height="25" fill="${c2}"/>`,
    cross:`<rect width="40" height="48" fill="${c1}"/><rect x="16" width="8" height="48" fill="${c2}"/><rect y="17" width="40" height="8" fill="${c2}"/>`,
    checks:`<rect width="40" height="48" fill="${c1}"/>${[0,1,2,3,4,5].map(y=>[0,1,2,3,4].map(x=>(x+y)%2?`<rect x="${x*8}" y="${y*8}" width="8" height="8" fill="${c2}"/>`:'').join('')).join('')}`}[a.p];
  const ini=esc((a.i||'').slice(0,3).toUpperCase());
  const fs=ini.length>2?10.5:13;
  return`<svg class="armsvg" width="${size}" height="${h}" viewBox="0 0 40 48" role="img" aria-label="${esc(title||T('Arma'))}">
    <defs><clipPath id="${id}"><path d="${SHAPE_PATH[a.s]}"/></clipPath></defs>
    <g clip-path="url(#${id})">${P}</g>
    <path d="${SHAPE_PATH[a.s]}" fill="none" stroke="#1d2a4d" stroke-width="2.6" stroke-linejoin="round"/>
    ${ini?`<text x="20" y="${{diamond:28,crown:29,star:30,hexagon:28,banner:23}[a.s]||26}" text-anchor="middle" font-family="Alfa Slab One,Georgia,serif" font-size="${fs}" fill="#fbf6ea" stroke="#1d2a4d" stroke-width="3" paint-order="stroke" letter-spacing=".5">${ini}</text>`:''}
  </svg>`;
}
function normArm(a){
  a=a||{};const okC=c=>/^#[0-9a-f]{6}$/i.test(c||'');
  return{s:ARM_SHAPES.includes(a.s)?a.s:'shield',p:ARM_PATTERNS.includes(a.p)?a.p:'split',
    c1:okC(a.c1)?a.c1:'#c8322b',c2:okC(a.c2)?a.c2:'#fbf6ea',i:String(a.i||'').replace(/[^\p{L}\p{N}]/gu,'').slice(0,3)};
}
function randomArm(name){
  const r=n=>urnd(n),c=ARM_COLORS.map(x=>x[1]);let c1=c[r(c.length)],c2=c[r(c.length)];if(c2===c1)c2=c1==='#fbf6ea'?'#1d2a4d':'#fbf6ea';
  return{s:ARM_SHAPES[r(4)],p:ARM_PATTERNS[r(5)],c1,c2,i:initials(name)};
}
function initials(n){n=String(n||'').trim();if(!n)return'';const p=n.split(/\s+/);return(p.length>1?p[0][0]+p[1][0]:n.slice(0,3)).toUpperCase()}
const hex2rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function lum(h){const[r,g,b]=hex2rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b}
const onColor=h=>lum(h)>.36?'#1d2a4d':'#fbf6ea';
function cdist(a,b){const x=hex2rgb(a),y=hex2rgb(b);return Math.sqrt((x[0]-y[0])**2*.3+(x[1]-y[1])**2*.59+(x[2]-y[2])**2*.11)}
/* iki takimin rengi: B, A'ya cok benziyorsa ikinci rengine gecer */
function teamColors(armA,armB){
  const a=normArm(armA),b=normArm(armB);let ca=a.c1,cb=b.c1;
  if(cdist(ca,cb)<70){cb=cdist(ca,b.c2)>=70?b.c2:(ARM_COLORS.map(x=>x[1]).find(c=>cdist(ca,c)>=110)||'#1d2a4d')}
  return{A:ca,B:cb};
}
/* ---- kayit ---- */
const PKEY='dx.profile.v1';
function loadProfile(){
  let p=null;try{p=JSON.parse(localStorage.getItem(PKEY)||'null')}catch(e){}
  p=p&&typeof p==='object'?p:{};
  return{name:String(p.name||'').slice(0,15),arm:p.arm?normArm(p.arm):null,
    stats:Object.assign({w:0,d:0,l:0},p.stats||{}),games:Array.isArray(p.games)?p.games.slice(0,10):[],
    picks:p.picks&&typeof p.picks==='object'?p.picks:{},fms:p.fms&&typeof p.fms==='object'?p.fms:{},
    tut:!!p.tut,lang:p.lang||null,sfx:p.sfx!==false,music:p.music!==false,v:p.v|0,
    tw:p.tw|0,tp:p.tp|0,ts:+p.ts||0,welcomed:!!p.welcomed,a2hs:!!p.a2hs,x:p.x||null};
}
let PROFILE=loadProfile();
(function migrate(){
  let raw=null;try{raw=JSON.parse(localStorage.getItem(PKEY)||'null')}catch(e){}
  if(raw&&raw.v>=2)return;
  const on=PROFILE.games.filter(g=>g.o||/^(online|dereceli|ranked)$/i.test(g.m||''));
  PROFILE.games=on;PROFILE.stats={w:0,d:0,l:0};for(const g of on)if(PROFILE.stats[g.r]!=null)PROFILE.stats[g.r]++;
  PROFILE.v=2;try{localStorage.setItem(PKEY,JSON.stringify(PROFILE))}catch(e){}
})();
function saveProfile(touch){if(touch)PROFILE.ts=Date.now();try{localStorage.setItem(PKEY,JSON.stringify(PROFILE))}catch(e){}}
/* ---- misafir kilitleri: Google ile girmeyenlerde ad, kisaltma, desenler ve ikinci renk kilitli ---- */
const GUEST_ARM={p:'plain',c2:'#fbf6ea',i:'UNK'};
function isGuest(){try{return!!(NET.acct&&NET.acct.guest&&NET.acct.guest())}catch(e){return false}}
/* ---- herkese acik profil ozeti: rakipler profiline bakabilsin ---- */
function pushPub(){
  if(!NET.acct||!NET.acct.savePub)return;
  const S=PROFILE.stats;
  const fav=topOf(PROFILE.picks),ffm=topOf(PROFILE.fms);
  NET.acct.savePub({arm:myArm(),w:S.w|0,l:S.l|0,tw:PROFILE.tw|0,tp:PROFILE.tp|0,g:PROFILE.games.slice(0,10),fav:fav?[fav[0],fav[1]]:null,ffm:ffm?ffm[0]:null,x:{...taskState()}});
}
/* baska cihazda Google ile girilince: sunucudaki ilerleme daha yeniyse onu al */
async function syncPub(){
  if(!NET.acct||!NET.acct.getPub||isGuest())return;
  const p=await NET.acct.getPub();if(!p)return;if(!p.ts){pushPub();return}
  mergeX(p.x);saveProfile();
  if(p.ts>PROFILE.ts+5000){
    PROFILE.stats={w:p.w|0,d:0,l:p.l|0};PROFILE.tw=p.tw|0;PROFILE.tp=p.tp|0;
    if(Array.isArray(p.g))PROFILE.games=p.g.slice(0,10);if(p.arm)PROFILE.arm=normArm(p.arm);
    PROFILE.ts=p.ts;saveProfile();
  }else pushPub();
}
function myArm(){if(!PROFILE.arm){PROFILE.arm=normArm({s:'shield',p:'split',c1:'#c8322b',c2:'#fbf6ea',i:initials(PROFILE.name||NET.myName||'XI')});saveProfile()}return isGuest()?normArm({...PROFILE.arm,...GUEST_ARM}):PROFILE.arm}
function recordMatch(){
  const r=G.result,me=G.me;if(!r||!me||G.recorded)return;G.recorded=true;track(G.online?'done_online':'done_bot');
  const opp=other(me),res=r.winner===me?(r.gA===r.gB?'d':'w'):(r.gA===r.gB?'d':'l');
  // penaltilarla biten beraberlikte kazanan galip sayilir
  const out=G.rank&&G.rank.done?(G.rank.d>0?'w':'l'):r.pens?(r.winner===me?'w':'l'):res;
  // bot ve tek ekran maclari profildeki sonuclara ve G/B/M sayaclarina yazilmaz; yalnizca online maclar
  let pub=false;
  if(G.online){
    PROFILE.stats[out]=(PROFILE.stats[out]||0)+1;pub=true;
    if(!TOUR){
      const myG=me==='A'?r.gA:r.gB,opG=me==='A'?r.gB:r.gA;
      PROFILE.games.unshift({r:out,vs:String(G.names[opp]||'').replace(/ · .*$/,''),vsu:G.cfg&&G.cfg.oppUid||null,s:`${myG}–${opG}`,o:1,ts:Date.now()});
    }
    if(G.cfg&&G.cfg.ranked)rankFinish(out);
  }
  // online turnuva: turnuva basina tek satir (nerede bittigi ve tur tur G/M)
  if(TOUR&&TOUR.online&&TOUR.over&&!TOUR.logged){
    TOUR.logged=true;const champ=TOUR.res[STAGES.length-1]==='won';
    PROFILE.tp=(PROFILE.tp|0)+1;if(champ)PROFILE.tw=(PROFILE.tw|0)+1;
    PROFILE.games.unshift({k:'tour',tk:TOUR.kind||null,st:TOUR.stage,won:champ,rr:TOUR.res.filter(x=>x==='won'||x==='lost').map(x=>x==='won'?'w':'l'),ts:Date.now()});pub=true;
  }
  PROFILE.games=PROFILE.games.slice(0,10);
  (G.sq[me]||[]).forEach(c=>{PROFILE.picks[c.name]=(PROFILE.picks[c.name]||0)+1});
  if(G.fm[me])PROFILE.fms[G.fm[me]]=(PROFILE.fms[G.fm[me]]||0)+1;
  const got=taskMatch();rewardPop(got);
  saveProfile(pub);if(pub||(!isGuest()&&NET.acct))pushPub();
}
const topOf=o=>{const e=Object.entries(o||{}).sort((a,b)=>b[1]-a[1])[0];return e||null};
/* ---- profil ekrani ---- */
let PEDIT=null,PVIEW=null;
const TOUR_END=st=>[T('Çeyrek final'),T('Yarı final'),T('Final')][st]||'';
function gamesHTML(list,own){
  if(!list||!list.length)return`<p class="small">${own?T('Henüz online maç yok. İlk maçından sonra burada görünür.'):T('Henüz online maç yok.')}</p>`;
  return list.slice(0,10).map(g=>{
    if(g.k==='tour'){
      const rr=(g.rr||[]).map(x=>`<i class="twl ${x}">${x==='w'?'W':'L'}</i>`).join('');
      return`<div class="g tourg"><span class="r" style="background:${g.won?'var(--mustard)':'var(--ink)'}">🏆</span><span class="vs">${T('Turnuva')} · <b>${g.won?T('Şampiyon'):esc(TOUR_END(g.st))}</b></span><span class="rrs">${rr}</span></div>`;
    }
    const vs=g.vsu?`<button class="lnk" data-act="pview" data-u="${esc(g.vsu)}">${esc(g.vs)}</button>`:esc(g.vs);
    return`<div class="g"><span class="r" style="background:${g.r==='w'?'var(--ok)':'var(--red)'}">${g.r==='w'?'W':'L'}</span><span class="vs">${vs}</span><b>${esc(g.s)}</b></div>`;
  }).join('');
}
function rankHTML(rt,n){return typeof rt==='number'?`<div class="rankcard" style="--rk:${rankTier(rt).c}"><span class="label">${T('Rank')}</span><b>${rankTier(rt).n}</b><span>${Math.round(rt)} ${T('puan')} · ${T('{n} dereceli maç',{n:n|0})}</span></div>`:''}
function wlHTML(w,l,tw){return`<div class="wdl"><div style="background:var(--ok)"><b>${w|0}</b><span>${T('Galibiyet')}</span></div><div style="background:var(--red)"><b>${l|0}</b><span>${T('Mağlubiyet')}</span></div><div style="background:var(--mustard);color:var(--ink)"><b>${tw|0}</b><span>${T('Turnuva')}</span></div></div>`}
const LOCK='<svg viewBox="0 0 24 24" class="lk" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/><rect x="4.5" y="11" width="15" height="10" rx="2" fill="currentColor"/></svg>';
function renderProfile(){
  if(PVIEW)return renderPeerProfile();
  const P=PROFILE,g=isGuest(),a0=PEDIT||{...PROFILE.arm||myArm()},a=g?normArm({...a0,...GUEST_ARM}):a0;
  const S=P.stats,fav=topOf(P.picks),ffm=topOf(P.fms);
  const shp=ARM_SHAPES.map(s=>{const lk=!unlocked('s:'+s);return`<button class="optb ${lk?'locked':''}" data-act="${lk?'armlock':'arm'}" data-k="s" data-v="${s}" data-u="s:${s}" aria-pressed="${a.s===s}" aria-label="${T('arm_'+s)}" title="${lk?esc(unlockHint('s:'+s)):''}">${armaSVG({...a,s,p:'plain',i:''},30)}${lk?LOCK:''}</button>`}).join('');
  const pat=ARM_PATTERNS.map(p=>{const gl=g&&p!=='plain',nl=!gl&&!unlocked('p:'+p),lk=gl||nl;return`<button class="optb ${lk?'locked':''}" title="${nl?esc(unlockHint('p:'+p)):''}" data-act="${nl?'armlock':'arm'}" data-u="p:${p}" data-k="p" data-v="${p}" aria-pressed="${a.p===p}" aria-label="${T('pat_'+p)}" ${gl?'disabled':''}>${armaSVG({...a,s:'shield',p,c2:lk?'#fbf6ea':a.c2,i:''},30)}${lk?LOCK:''}</button>`}).join('');
  const sw=k=>ARM_COLORS.map(([n,c])=>{const lk=g&&k==='c2',nl=!lk&&!unlocked('c:'+n);return`<button class="swatch ${lk||nl?'locked':''}" style="background:${c}" data-act="${nl?'armlock':'arm'}" data-k="${k}" data-v="${c}" data-u="c:${n}" aria-pressed="${a[k]===c}" aria-label="${T('col_'+n)}" title="${nl?esc(unlockHint('c:'+n)):''}" ${lk?'disabled':''}>${nl?LOCK:''}</button>`}).join('');
  const mr=myRating();
  const lockNote=g?`<div class="locknote">${LOCK}<span>${T('Misafirsin: ad, kısaltma, desenler ve ikinci renk için Google ile giriş yap. İlerlemen aynen kalır.')}</span>${NATIVE?'':`<button class="ghost sm" data-act="glink">${T('Google ile giriş yap')}</button>`}</div>`:'';
  return`${topbarHTML()}<div class="prof">
    <div class="col">
      <button class="ghost sm" data-act="menu" style="align-self:flex-start">← ${T('Menü')}</button>
      <div class="big">${armaSVG(a,120,P.name||T('Arman'))}</div>
      <div class="field"><label class="label" for="pname">${T('Takma ad')} ${g?LOCK:''}</label><input type="text" id="pname" maxlength="15" value="${esc(g?NET.myName||'':P.name||NET.myName||'')}" placeholder="${esc(NET.myName||T('Oyuncu'))}" ${g?'disabled':''}></div>
      <div class="field"><label class="label" for="pini">${T('Armadaki kısaltma')} ${g?LOCK:''}</label><input type="text" id="pini" maxlength="3" value="${esc(a.i)}" ${g?'disabled':''}></div>
      ${mr?rankHTML(mr.r,mr.n):(NET.st==='on'?'':`<p class="small">${T('Rank için online hızlı maç oyna.')}</p>`)}
      ${wlHTML(S.w,S.l,P.tw)}
    </div>
    <div class="col panel">
      <h2>${T('Armanı tasarla')} <button class="linkbtn" data-act="tasks">🎯 ${T('Kilitleri görevlerle aç')}</button></h2>
      ${lockNote}
      <div class="field"><span class="label">${T('Şekil')}</span><div class="opts">${shp}</div></div>
      <div class="field"><span class="label">${T('Desen')}</span><div class="opts">${pat}</div></div>
      <div class="field"><span class="label">${T('Birinci renk')}</span><div class="opts">${sw('c1')}</div></div>
      <div class="field"><span class="label">${T('İkinci renk')} ${g?LOCK:''}</span><div class="opts">${sw('c2')}</div></div>
      <p class="small">${T('Maçta takımın birinci renginle görünür. Rakibinle renkleriniz çakışırsa ikinci rengin kullanılır.')}</p>
      <button class="cta" data-act="armsave">${T('Kaydet')}</button>
    </div>
    <div class="col">
      <span class="label">${T('Son 10 maç')}</span><div class="games">${gamesHTML(P.games,true)}</div>
      <div class="favs"><span class="label">${T('En çok seçtiğin')}</span><span>${fav?`<b>${esc(fav[0])}</b> · ${T('{n} maç',{n:fav[1]})}`:'—'}</span><span>${T('Favori formasyon')}: ${ffm?esc(fmN(ffm[0])):'—'}</span></div>
    </div>
  </div>`;
}
/* rakibin profili: yalnizca goruntuleme (arma tasarimi, ad ve kisaltma yok) */
function renderPeerProfile(){
  const V=PVIEW,p=V.data;
  const back=`<button class="ghost sm" data-act="pback" style="align-self:flex-start">← ${T('Geri')}</button>`;
  if(!p)return`${topbarHTML()}<div class="prof peer"><div class="col">${back}<p class="small">${V.err?T('Profil yüklenemedi.'):T('Yükleniyor…')}</p></div></div>`;
  const arm=p.arm?normArm(p.arm):normArm({s:'shield',p:'plain',c1:'#8c96a3',c2:'#fbf6ea',i:initials(p.nm||'?')});
  return`${topbarHTML()}<div class="prof peer">
    <div class="col">
      ${back}
      <div class="big">${armaSVG(arm,120,p.nm||'')}</div>
      <h2 class="pnm">${esc(p.nm||T('Oyuncu'))}</h2>
      ${rankHTML(p.rt,p.rg)}
      ${wlHTML(p.w,p.l,p.tw)}
    </div>
    <div class="col">
      <span class="label">${T('Son 10 maç')}</span><div class="games">${gamesHTML(p.g,false)}</div>
      <div class="favs"><span class="label">${T('En çok seçtiği')}</span><span>${p.fav&&p.fav[0]?`<b>${esc(p.fav[0])}</b> · ${T('{n} maç',{n:p.fav[1]|0})}`:'—'}</span><span>${T('Favori formasyon')}: ${p.ffm&&DB.fms[p.ffm]?esc(fmN(p.ffm)):'—'}</span></div>
    </div>
  </div>`;
}
async function openPeerProfile(uid){
  if(!uid||!NET.acct||!NET.acct.getPub)return;
  if(NET.acct.uid&&uid===NET.acct.uid()){PVIEW=null;openProfile();return}
  const prev=PVIEW;PVIEW={uid,data:null,prev};G={screen:'profile'};render();
  const d=await NET.acct.getPub(uid);if(!PVIEW||PVIEW.uid!==uid)return;
  if(d)PVIEW.data=d;else PVIEW.err=true;render();
}
function openProfile(){PVIEW=null;PEDIT={...(PROFILE.arm||myArm())};stopTimer();G={screen:'profile'};render()}
function profileClick(a,el){
  if(a==='pview'){openPeerProfile(el.dataset.u);return true}
  if(a==='pback'){const p=PVIEW&&PVIEW.prev;if(p){PVIEW=p;render()}else openProfile();return true}
  if(a==='arm'){if(el.disabled)return true;PEDIT=PEDIT||{...(PROFILE.arm||myArm())};readProfileInputs();PEDIT[el.dataset.k]=el.dataset.v;render();sfx('tick');return true}
  if(a==='armlock'){toast(uname(el.dataset.u)+' · '+unlockHint(el.dataset.u));return true}
  if(a==='armsave'){readProfileInputs();PROFILE.arm=normArm(PEDIT);saveProfile(true);MENU.n1=PROFILE.name;lobbyPresence();if(NET.acct&&PROFILE.name&&!isGuest())NET.acct.setName(PROFILE.name);pushPub();toast(T('Profil kaydedildi'));sfx('select');PEDIT=null;G={screen:'menu'};render();return true}
  return false;
}
function readProfileInputs(){
  const n=document.getElementById('pname'),i=document.getElementById('pini');
  if(n&&!n.disabled)PROFILE.name=n.value.trim().slice(0,15);
  if(i&&PEDIT&&!i.disabled)PEDIT.i=i.value;
}
