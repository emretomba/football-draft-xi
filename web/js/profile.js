// Football Draft XI — © 2026 Emre Tomba. All rights reserved. Unauthorized copying or redistribution is prohibited (see LICENSE).
/* ================== PROFIL · ARMA · ISTATISTIK ==================
   Profil cihazda saklanir (localStorage). Online oynarken arma rakibe oda bilgisiyle gider. */
const ARM_COLORS=[
  ['green','#1d6b45'],['yellow','#f1c232'],['red','#c8322b'],['navy','#1d2a4d'],['sky','#7fb5e6'],
  ['purple','#6b2fb3'],['orange','#e2762b'],['black','#1b1b1b'],['white','#fbf6ea'],['maroon','#7a1f2b']];
const ARM_SHAPES=['shield','round','classic','diamond'];
const ARM_PATTERNS=['plain','split','stripes','hoops','sash'];
const SHAPE_PATH={
  shield:'M2 2H38V27L20 46L2 27Z',
  round:'M20 5A19 19 0 1 0 20.01 5Z',
  classic:'M2 2H38V27Q38 46 20 46Q2 46 2 27Z',
  diamond:'M20 1L39 24L20 47L1 24Z'};
let ARM_UID=0;
function armaSVG(arm,size=40,title=''){
  const a=normArm(arm),id='ac'+(++ARM_UID),c1=a.c1,c2=a.c2,h=Math.round(size*1.2);
  const P={
    plain:`<rect width="40" height="48" fill="${c1}"/>`,
    split:`<rect width="20" height="48" fill="${c1}"/><rect x="20" width="20" height="48" fill="${c2}"/>`,
    stripes:`<rect width="40" height="48" fill="${c1}"/>${[5,15,25,35].map(x=>`<rect x="${x-2.5}" width="5" height="48" fill="${c2}"/>`).join('')}`,
    hoops:`<rect width="40" height="48" fill="${c1}"/>${[8,20,32,44].map(y=>`<rect y="${y-3}" width="40" height="6" fill="${c2}"/>`).join('')}`,
    sash:`<rect width="40" height="48" fill="${c1}"/><polygon points="-0.8,-9.5 49.2,50.5 40.8,57.5 -9.2,-2.5" fill="${c2}"/>`}[a.p];
  const ini=esc((a.i||'').slice(0,3).toUpperCase());
  const fs=ini.length>2?10.5:13;
  return`<svg class="armsvg" width="${size}" height="${h}" viewBox="0 0 40 48" role="img" aria-label="${esc(title||T('Arma'))}">
    <defs><clipPath id="${id}"><path d="${SHAPE_PATH[a.s]}"/></clipPath></defs>
    <g clip-path="url(#${id})">${P}</g>
    <path d="${SHAPE_PATH[a.s]}" fill="none" stroke="#1d2a4d" stroke-width="2.6" stroke-linejoin="round"/>
    ${ini?`<text x="20" y="${a.s==='diamond'?28:26}" text-anchor="middle" font-family="Alfa Slab One,Georgia,serif" font-size="${fs}" fill="#fbf6ea" stroke="#1d2a4d" stroke-width="3" paint-order="stroke" letter-spacing=".5">${ini}</text>`:''}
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
  return{name:String(p.name||'').slice(0,18),arm:p.arm?normArm(p.arm):null,
    stats:Object.assign({w:0,d:0,l:0},p.stats||{}),games:Array.isArray(p.games)?p.games.slice(0,12):[],
    picks:p.picks&&typeof p.picks==='object'?p.picks:{},fms:p.fms&&typeof p.fms==='object'?p.fms:{},
    tut:!!p.tut,lang:p.lang||null,sfx:p.sfx!==false,music:p.music!==false,v:p.v|0};
}
let PROFILE=loadProfile();
(function migrate(){
  let raw=null;try{raw=JSON.parse(localStorage.getItem(PKEY)||'null')}catch(e){}
  if(raw&&raw.v>=2)return;
  const on=PROFILE.games.filter(g=>g.o||/^(online|dereceli|ranked)$/i.test(g.m||''));
  PROFILE.games=on;PROFILE.stats={w:0,d:0,l:0};for(const g of on)if(PROFILE.stats[g.r]!=null)PROFILE.stats[g.r]++;
  PROFILE.v=2;try{localStorage.setItem(PKEY,JSON.stringify(PROFILE))}catch(e){}
})();
function saveProfile(){try{localStorage.setItem(PKEY,JSON.stringify(PROFILE))}catch(e){}}
function myArm(){if(!PROFILE.arm){PROFILE.arm=normArm({s:'shield',p:'split',c1:'#c8322b',c2:'#fbf6ea',i:initials(PROFILE.name||NET.myName||'XI')});saveProfile()}return PROFILE.arm}
function recordMatch(){
  const r=G.result,me=G.me;if(!r||!me||G.recorded)return;G.recorded=true;
  const opp=other(me),res=r.winner===me?(r.gA===r.gB?'d':'w'):(r.gA===r.gB?'d':'l');
  // penaltilarla biten beraberlikte kazanan galip sayilir
  const out=r.pens?(r.winner===me?'w':'l'):res;
  // bot ve tek ekran maclari profildeki sonuclara ve G/B/M sayaclarina yazilmaz; yalnizca online maclar
  if(G.online){
    PROFILE.stats[out]=(PROFILE.stats[out]||0)+1;
    const myG=me==='A'?r.gA:r.gB,opG=me==='A'?r.gB:r.gA;
    const mode=G.cfg&&G.cfg.ranked?'ranked':'online';
    PROFILE.games.unshift({r:out,vs:String(G.names[opp]||'').replace(/ · .*$/,''),s:`${myG}–${opG}`,m:mode,o:1,ts:Date.now()});
    PROFILE.games=PROFILE.games.slice(0,12);
    if(G.cfg&&G.cfg.ranked)rankFinish(out);
  }
  (G.sq[me]||[]).forEach(c=>{PROFILE.picks[c.name]=(PROFILE.picks[c.name]||0)+1});
  if(G.fm[me])PROFILE.fms[G.fm[me]]=(PROFILE.fms[G.fm[me]]||0)+1;
  saveProfile();
}
const topOf=o=>{const e=Object.entries(o||{}).sort((a,b)=>b[1]-a[1])[0];return e||null};
/* ---- profil ekrani ---- */
let PEDIT=null;
function renderProfile(){
  const P=PROFILE,a=PEDIT||myArm();
  const S=P.stats,fav=topOf(P.picks),ffm=topOf(P.fms);
  const shp=ARM_SHAPES.map(s=>`<button class="optb" data-act="arm" data-k="s" data-v="${s}" aria-pressed="${a.s===s}" aria-label="${T('arm_'+s)}">${armaSVG({...a,s,p:'plain',i:''},30)}</button>`).join('');
  const pat=ARM_PATTERNS.map(p=>`<button class="optb" data-act="arm" data-k="p" data-v="${p}" aria-pressed="${a.p===p}" aria-label="${T('pat_'+p)}">${armaSVG({...a,s:'shield',p,i:''},30)}</button>`).join('');
  const sw=k=>ARM_COLORS.map(([n,c])=>`<button class="swatch" style="background:${c}" data-act="arm" data-k="${k}" data-v="${c}" aria-pressed="${a[k]===c}" aria-label="${T('col_'+n)}"></button>`).join('');
  const games=P.games.length?P.games.map(g=>`<div class="g"><span class="r" style="background:${g.r==='w'?'var(--ok)':g.r==='l'?'var(--red)':'var(--dim)'}">${T('res_'+g.r)}</span><span class="vs">${esc(g.vs)}${g.m?' · '+esc(g.m==='ranked'?T('dereceli'):g.m==='online'?T('online'):g.m):''}</span><b>${esc(g.s)}</b></div>`).join(''):`<p class="small">${T('Henüz maç yok. İlk maçından sonra burada görünür.')}</p>`;
  return`${topbarHTML()}<div class="prof">
    <div class="col">
      <button class="ghost sm" data-act="menu" style="align-self:flex-start">← ${T('Menü')}</button>
      <div class="big">${armaSVG(a,120,P.name||T('Arman'))}</div>
      <div class="field"><label class="label" for="pname">${T('Takma ad')}</label><input type="text" id="pname" maxlength="18" value="${esc(P.name||NET.myName||'')}" placeholder="${esc(NET.myName||T('Oyuncu'))}"></div>
      <div class="field"><label class="label" for="pini">${T('Armadaki kısaltma')}</label><input type="text" id="pini" maxlength="3" value="${esc(a.i)}"></div>
      ${(()=>{const mr=myRating();return mr?`<div class="rankcard" style="--rk:${rankTier(mr.r).c}"><span class="label">${T('Rank')}</span><b>${rankTier(mr.r).n}</b><span>${Math.round(mr.r)} ${T('puan')} · ${T('{n} dereceli maç',{n:mr.n})}</span></div>`:`<p class="small">${T('Rank için online hızlı maç oyna.')}</p>`})()}
      <p class="small">${T('Sayaçlar ve son maçlar yalnızca online maçları gösterir.')}</p>
      <div class="wdl"><div style="background:var(--ok)"><b>${S.w}</b><span>${T('Galibiyet')}</span></div><div style="background:var(--dim)"><b>${S.d}</b><span>${T('Beraberlik')}</span></div><div style="background:var(--red)"><b>${S.l}</b><span>${T('Mağlubiyet')}</span></div></div>
    </div>
    <div class="col panel">
      <h2>${T('Armanı tasarla')}</h2>
      <div class="field"><span class="label">${T('Şekil')}</span><div class="opts">${shp}</div></div>
      <div class="field"><span class="label">${T('Desen')}</span><div class="opts">${pat}</div></div>
      <div class="field"><span class="label">${T('Birinci renk')}</span><div class="opts">${sw('c1')}</div></div>
      <div class="field"><span class="label">${T('İkinci renk')}</span><div class="opts">${sw('c2')}</div></div>
      <p class="small">${T('Maçta takımın birinci renginle görünür. Rakibinle renkleriniz çakışırsa ikinci rengin kullanılır.')}</p>
      <button class="cta" data-act="armsave">${T('Kaydet')}</button>
    </div>
    <div class="col">
      <span class="label">${T('Son maçlar')}</span><div class="games">${games}</div>
      <div class="favs"><span class="label">${T('En çok seçtiğin')}</span><span>${fav?`<b>${esc(fav[0])}</b> · ${T('{n} maç',{n:fav[1]})}`:'—'}</span><span>${T('Favori formasyon')}: ${ffm?esc(fmN(ffm[0])):'—'}</span></div>
    </div>
  </div>`;
}
function openProfile(){PEDIT={...myArm()};stopTimer();G={screen:'profile'};render()}
function profileClick(a,el){
  if(a==='arm'){PEDIT=PEDIT||{...myArm()};readProfileInputs();PEDIT[el.dataset.k]=el.dataset.v;render();sfx('tick');return true}
  if(a==='armsave'){readProfileInputs();PROFILE.arm=normArm(PEDIT);saveProfile();MENU.n1=PROFILE.name;lobbyPresence();if(NET.acct&&PROFILE.name)NET.acct.setName(PROFILE.name);toast(T('Profil kaydedildi'));sfx('select');PEDIT=null;G={screen:'menu'};render();return true}
  return false;
}
function readProfileInputs(){
  const n=document.getElementById('pname'),i=document.getElementById('pini');
  if(n)PROFILE.name=n.value.trim().slice(0,18);
  if(i&&PEDIT)PEDIT.i=i.value;
}
