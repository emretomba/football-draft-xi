// Football Draft XI — © 2026 Emre Tomba. All rights reserved. Unauthorized copying or redistribution is prohibited (see LICENSE).
/* ================== SABITLER ================== */
// A = penaltiyi kazanan. Formasyonu ve kaptan turunu once A, teknik direktoru once B secer.
const SEQ = {1:'A',2:'B',3:'A',4:'B',5:'A',6:'B',7:'A',8:'B',9:'A',10:'B',11:'A'};
const HIDDEN_ROUND = -1, ROUNDS = 11, DICE = 3, MGR_OFFER = 4, WEAK = 91;
const POSG = {GK:'GK',RB:'DEF',CB:'DEF',LB:'DEF',RBW:'DEF',LBW:'DEF',CDM:'MID',RM:'MID',CM:'MID',LM:'MID',CAM:'MID',RW:'ATT',ST:'ATT',LW:'ATT'};
const ERA = Object.fromEntries(['80s','90s','00s','10s','20s'].map(e=>[e,T('era_'+e)]));
const ERA_UP = Object.fromEntries(['80s','90s','00s','10s','20s'].map(e=>[e,T('eras_'+e)]));
const ERA_SHORT = {'80s':"80's",'90s':"90's",'00s':"00's",'10s':"10's",'20s':"20's"};
const AIP = {
  kolay:{label:T('Kolay'), wchem:0, dice:false, steer:false, noise:true},
  normal:{label:T('Normal'), wchem:1, dice:true, steer:false, noise:false},
  zor:{label:T('Zor'), wchem:1, dice:true, steer:true, noise:false, mgrw:.5, deny:1},
};
const SCORER={ST:10,RW:7,LW:7,CAM:6,RM:3.5,LM:3.5,CM:3,CDM:1.2,RBW:1.2,LBW:1.2,RB:.8,LB:.8,CB:1,GK:.02};
const ASSIST={CAM:8,RW:7,LW:7,RM:6,LM:6,CM:5,ST:4,RBW:4.5,LBW:4.5,RB:3,LB:3,CDM:2,CB:1,GK:.3};
const BACKLINE=new Set(['GK','CB','RB','LB','RBW','LBW']);
const TABLE=[[0,[[1,1],[2,1],[1,0],[2,2]]],[1,[[1,0],[2,1],[1,0]]],[2,[[2,0],[2,1],[3,1]]],
             [3,[[3,0],[3,1],[2,0]]],[4,[[4,1],[3,0],[4,0]]],[99,[[5,1],[4,0],[5,0]]]];
const UPSET=[[1,0],[2,1],[1,0],[2,1],[3,2],[1,1],[0,0],[2,2]];
const WP_K=2.6,WP_MIN=2;   // yumusak egri: 1 puan fark %59, 2 %68, 3 %76, 5 %87, 7 %93; gosterilen ve oynanan yuzde tam sayi, 50'ye dogru yuvarlanir; en az %2
/* puan farki (ortalama + kimya). Puanlar esitse yuvarlanmamis deger (raw: 11'de bir puan) kucuk avantaj verir, en cok 0.9 puan */
function winEdge(TA,TB){const d=TA.total-TB.total;return d||Math.max(-.9,Math.min(.9,(TA.raw-TB.raw)/11))}
function winProb(TA,TB){const z=winEdge(TA,TB),fav=Math.min(100-WP_MIN,Math.floor(100/(1+Math.exp(-Math.abs(z)/WP_K))+1e-6))/100;return z>0?fav:z<0?1-fav:.5}

const LGFAM = {english_first:'premier'}; // 80'lerin First Division'i Premier League ile ayni lig sayilir
const fam = lg=>LGFAM[lg]||lg;
const XI = DB.xis.map(([era,lg,cs],x)=>cs.map(([id,rid,name,nat,r,pos])=>({id,rid,name,nat,r,pos,era,lg:fam(lg),x})));
const XIM = DB.xis.map(([era,lg])=>({era,lg:fam(lg),orig:lg}));
const MGR_EN={michels:"Architect of Total Football — 1971 European Cup, 1988 European champion",cruyff:"Barcelona Dream Team, 1992 European Cup",vangaal:"1995 Champions League with Ajax",hiddink:"1988 European Cup with PSV",klopp:"2019 Champions League with Liverpool",tuchel:"2021 Champions League with Chelsea",heynckes:"2013 treble with Bayern, 1998 Champions League",hitzfeld:"Champions League with two clubs — Dortmund 1997, Bayern 2001",zidane:"3 Champions Leagues in a row with Real Madrid",deschamps:"2018 World Cup with France",wenger:"Arsenal's unbeaten 2004 season, 3 Premier Leagues",mourinho:"Champions League with Porto and Inter",fsantos:"Euro 2016 with Portugal",jjesus:"2019 Libertadores with Flamengo",scolari:"2002 World Cup with Brazil",ancelotti:"5 Champions Leagues — Milan and Real Madrid",sacchi:"Back-to-back European Cups with Milan, 1989-90",conte:"6 league titles in 3 countries",guardiola:"3 Champions Leagues with Barcelona and City",delbosque:"Spain: 2010 World Cup and Euro 2012",luisenrique:"Trebles with Barcelona 2015 and PSG 2025",simeone:"2 La Liga titles and 2 Europa Leagues with Atlético",bilardo:"1986 World Cup with Argentina",lippi:"1996 Champions League with Juventus, 2006 World Cup with Italy",benitez:"2005 Champions League with Liverpool, 2 La Liga titles with Valencia",bobbyrobson:"1997 Cup Winners' Cup with Barcelona, doubles at PSV and Porto",avb:"2011 Europa League and an unbeaten league season with Porto",parreira:"1994 World Cup with Brazil"};
const MGRS = DB.mgr.map(([id,name,nat,leagues,prid,cred])=>({id,name,nat,leagues:[...new Set(leagues.map(fam))].filter(l=>DB.leagues[l]),prid,cred:LANG==='en'&&MGR_EN[id]?MGR_EN[id]:cred}));

const fmDraw=(excl=[])=>sample(DB.order.filter(f=>!excl.includes(f)),4);   // 12 formasyondan esit olasilikla 4; zar atilinca dordu de degisir
const BYNAT = {}; MGRS.forEach(m=>(BYNAT[m.nat]=BYNAT[m.nat]||[]).push(m));
const CARD_COUNT = XI.reduce((a,x)=>a+x.length,0);

/* ================== YARDIMCILAR ================== */
let RS=(Math.random()*4294967296)>>>0;
function RNG(){RS=RS+0x6D2B79F5|0;let t=Math.imul(RS^RS>>>15,1|RS);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
function h32(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function seedRNG(x){RS=typeof x==='number'?x>>>0:h32(String(x))}
const urnd=n=>Math.floor(Math.random()*n); // yalniz arayuz (senkron disi)
const ushuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=urnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const rnd=n=>Math.floor(RNG()*n);
const choice=a=>a[rnd(a.length)];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const sample=(a,k)=>shuffle(a).slice(0,Math.max(0,k));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const pause=ms=>G.fast?Promise.resolve():sleep(ms);
const REDUCED=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
let SKIPS=[],ANIMS=[];
function awaitable(ms){ // atlanabilir bekleme
  if(G.fast)return Promise.resolve();
  return new Promise(res=>{const tm=setTimeout(done,ms);function done(){clearTimeout(tm);SKIPS=SKIPS.filter(f=>f!==done);res()}SKIPS.push(done)});
}
function skipAnims(){ANIMS.forEach(a=>{try{a.finish()}catch(e){}});ANIMS=[];[...SKIPS].forEach(f=>f())}
async function spin(id,ms){
  const el=document.querySelector('#'+id+' .strip');if(!el)return;
  el.parentElement.classList.remove('idle');
  const n=el.children.length,h=el.children[0].offsetHeight||58;
  if(G.fast||REDUCED){el.style.transform='translateY(0)';return}
  const a=el.animate([{transform:`translateY(${-(n-1)*h}px)`},{transform:'translateY(0)'}],{duration:ms,easing:'cubic-bezier(.12,.6,.16,1)',fill:'forwards'});
  ANIMS.push(a);await a.finished.catch(()=>{});el.style.transform='translateY(0)';
}
const LG_FAMILIES=['seriea','premier','laliga','bundesliga','ligue1','eredivisie','primeira'];
async function revealCombo(j,mode='both'){
  if(G.fast)return;
  G.revealing={j,mode};render();
  await awaitable(150);
  if(mode!=='league')await spin('reelEra',mode==='both'?1150:950);
  if(mode!=='era')await spin('reelLg',mode==='both'?1250:950);
  await awaitable(420);
  G.revealing=null;
}
const DEAL_GAP=170,DEAL_DUR=700;
async function deal(n){
  if(G.fast)return;
  G.dealFresh=true;render();G.dealFresh=false;
  for(let i=0;i<n;i++)setTimeout(()=>sfx('deal'),i*DEAL_GAP+60);
  const li=G.table.findIndex(c=>c.r>=95);
  if(li>=0&&!REDUCED)setTimeout(()=>{sfx('legend');haptic('medium');burstAt(document.querySelector('.rc.legend-in'))},li*DEAL_GAP+650);
  await awaitable(n*DEAL_GAP+DEAL_DUR+120);
}
function overlay(html,cls,ms,onShow){
  if(G.fast)return Promise.resolve();
  const d=document.createElement('div');d.className='ovl '+cls;d.innerHTML=html;d.dataset.act='skip';document.body.appendChild(d);if(onShow)onShow(d);
  return awaitable(ms).then(()=>{d.classList.add('out');return sleep(REDUCED?0:260)}).then(()=>d.remove());
}
function banner(kind){
  const B={captain:[T('Kaptan seçimi'),T('Bu turun oyuncusu kaptan olur · kimyada iki kişi sayılır'),'C'],
           hidden:[T('Gizli tur'),T('Aynı anda gizli seçim'),'?'],
           formation:[T('Formasyon'),T('4 seçenek · alınan masadan kalkar'),'4'],
           manager:[T('Teknik direktör'),T('Alınan aday masadan kalkar'),T('TD')]}[kind];
  return overlay(`<div class="bnr ${kind}"><span class="sig">${B[2]}</span><h2>${B[0]}</h2><p>${B[1]}</p></div>`,'banner',1700);
}
function captainPop(t,c){
  setTimeout(()=>sfx('stamp'),200);
  return overlay(`<div class="cpop t${t}"><span class="arm">C</span><div><span class="label">${esc(G.names[t])} · ${T('kaptan')}</span><b>${esc(c.name)}</b><span class="nat">${flag(c.nat)} ${esc(natName(c.nat))} · ${c.r}</span></div></div>`,'pop',1250);
}
const KIND_TXT={
  formation:{what:T('formasyonu'),rest:T('kalan üç formasyondan'),title:T('Formasyon seçimleri açıldı')},
  manager:{what:T('teknik direktörü'),rest:T('kalan üç adaydan'),title:T('Teknik direktör seçimleri açıldı')},
  hidden:{what:T('kartı'),rest:T('masadaki kalan kartlardan'),title:T('Gizli tur sonucu')}};
function itemLabel(kind,x){
  if(kind==='formation')return`<b>${x}</b>`;
  if(kind==='manager')return`${flag(x.nat)} <b>${esc(x.name)}</b>`;
  return`${flag(x.nat)} <b>${esc(x.name)}</b> <span class="mini-st">${x.r}</span>`;
}
function coinOverlay(kind,x,win){
  const lo=other(win),K=KIND_TXT[kind],it=itemLabel(kind,x);
  const ini=n=>esc((n||'?').trim().charAt(0).toUpperCase());
  return overlay(`<div class="coinbox">
    <span class="label">${T('Aynı seçim · yazı-tura')}</span>
    <h3>${T('İkiniz de {x} seçtiniz',{x:it})}</h3>
    <p class="why">${T('Aynı {x} iki takım alamaz, bu yüzden yazı-tura atılıyor.',{x:K.what})}</p>
    <div class="coinwrap"><div class="coin w${win}"><div class="cf fa tA">${ini(G.names.A)}</div><div class="cf fb tB">${ini(G.names.B)}</div></div></div>
    <p class="res">${T('{w} kazandı: {x} onun oldu.',{w:`<b class="t${win}">${esc(G.names[win])}</b>`,x:it})}<br>${T('{l} {r} yeniden seçecek.',{l:`<b class="t${lo}">${esc(G.names[lo])}</b>`,r:K.rest})}</p>
  </div>`,'coin-ovl',4200);
}
function picksOverlay(kind,a,b,note){
  const K=KIND_TXT[kind];
  const side=(t,x)=>`<div class="pk t${t}"><span class="label">${esc(G.names[t])}</span><div class="pv">${itemLabel(kind,x)}</div>${kind==='formation'?miniPitch(x):''}</div>`;
  return overlay(`<div class="picks"><span class="label">${K.title}</span><div class="prow">${side('A',a)}${side('B',b)}</div>${note?`<p class="why">${note}</p>`:''}</div>`,'pick-ovl',2600);
}
function rerollOverlay(kind,both,who){
  const what={formation:T('Yeni dört formasyon geldi.'),manager:T('Yeni dört teknik direktör adayı geldi.'),hidden:T('Masa karıştırıldı.')}[kind];
  if(both)return overlay(`<div class="rr"><span class="sig ok">⟳</span><h3>${T('İkiniz de yenileme istediniz')}</h3><p>${what} ${T('İkinizden de birer zar düştü. Şimdi yeniden gizlice seçiyorsunuz; bu seçimde yenileme yok.')}</p></div>`,'rr-ovl',2800);
  const o=other(who);
  return overlay(`<div class="rr"><span class="sig no">✕</span><h3>${T('Yenileme olmadı')}</h3><p>${T('{a} yenileme istedi ama {b} istemedi. Yenileme için ikinizin de istemesi gerekir. Kimsenin zarı harcanmadı, seçimleriniz geçerli.',{a:`<b class="t${who}">${esc(G.names[who])}</b>`,b:`<b class="t${o}">${esc(G.names[o])}</b>`})}</p></div>`,'rr-ovl',3000);
}
function hiddenReveal(a,b,clash){
  const side=(t,c)=>`<div class="hcard t${t}"><span class="label">${esc(G.names[t])}</span><div class="flipper"><div class="back">?</div><div class="front" ><span class="badge"><span class="num">${c.r}</span></span><b>${esc(c.name)}</b><span>${flag(c.nat)} ${c.pos[0]}</span></div></div></div>`;
  return overlay(`<div class="hrev"><span class="label">${T('Gizli tur · seçimler açılıyor')}</span><div class="hrow">${side('A',a)}${side('B',b)}</div>${clash?`<p class="clash">${T('Aynı kart!')}</p>`:''}</div>`,'reveal-ovl',clash?2300:2000);
}
function reelHTML(id,label,items,target,cls){
  const seq=[target];for(let r=0;r<3;r++)for(const x of ushuffle(items))seq.push(x);
  const n=seq.length;
  return`<div class="reelbox"><span class="label">${label}</span><div class="reel ${cls} idle" id="${id}"><div class="strip" style="transform:translateY(calc(${-(n-1)} * var(--rh,56px)))">${seq.map(x=>`<div class="ri">${x}</div>`).join('')}</div></div></div>`;
}
function revealHTML(){
  const {j,mode}=G.revealing,m=XIM[j];
  const eraT=ERA[m.era],lgT=`<span class="lgchip">${lgAbbr(m.lg)}</span>${esc(lgName(m.orig))}`;
  const eraItems=Object.values(ERA),lgItems=LG_FAMILIES.map(l=>`<span class="lgchip">${lgAbbr(l)}</span>${esc(lgName(l))}`);
  const static_=(id,label,html,cls)=>`<div class="reelbox"><span class="label">${label}</span><div class="reel ${cls}" id="${id}"><div class="strip"><div class="ri">${html}</div></div></div></div>`;
  const era=mode==='league'?static_('reelEra',T('Dönem'),eraT,'era'):reelHTML('reelEra',T('Dönem'),eraItems,eraT,'era');
  const lg=mode==='era'?static_('reelLg',T('Lig'),lgT,'lg'):reelHTML('reelLg',T('Lig'),lgItems,lgT,'lg');
  const cap=G.round===1?T('Kaptan turu'):G.round===HIDDEN_ROUND?T('Gizli tur'):G.round===ROUNDS?T('Son tur'):T('Tur {n}',{n:G.round});
  return`<div class="reveal" data-act="skip"><span class="label rv-t">${mode==='both'?cap+' · '+T('masa hazırlanıyor'):T('Zar atıldı')}</span><div class="reels">${era}<span class="x">×</span>${lg}</div><span class="label rv-h">${T('Atlamak için dokun')}</span></div>`;
}

// ================= YAPAY ZEKA: YENILEME ISTEGI =================

const other=t=>t==='A'?'B':'A';
const isGK=c=>c.pos.includes('GK');
const hasGK=sq=>sq.some(isGK);
const grp=c=>POSG[c.pos[0]];
const fmt=v=>String(Math.round(v));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const FM_EN={dar:'narrow','geniş':'wide','hücum':'attack',savunma:'defensive'};
const fmN=f=>!f?'':LANG==='en'?String(f).replace(/\((\S+)\)/,(m,w)=>'('+(FM_EN[w]||w)+')'):f;
const pct=v=>LANG==='en'?v+'%':'%'+v;
const flag=iso=>iso?`<img class="flag" src="flags/${String(iso).toLowerCase()}.svg" alt="" decoding="async">`:'';
const NAT_EN={'GB-ENG':'England','GB-SCT':'Scotland','GB-WLS':'Wales'};
let REGION_EN=null;try{REGION_EN=new Intl.DisplayNames(['en'],{type:'region'})}catch(e){}
const natName=iso=>{if(LANG==='en'){if(NAT_EN[iso])return NAT_EN[iso];try{if(REGION_EN)return REGION_EN.of(iso)}catch(e){}}return(DB.nat[iso]||[iso])[0]};
const LG_ISO={seriea:'IT',english_first:'GB-ENG',premier:'GB-ENG',laliga:'ES',bundesliga:'DE',eredivisie:'NL',ligue1:'FR',primeira:'PT'};
const lgFlag=id=>flag(LG_ISO[id]);
const lgChip=id=>`<span class="lgchip">${lgFlag(id)}${lgAbbr(id)}</span>`;
const lgAbbr=id=>DB.leagues[id][1];
const lgName=id=>DB.leagues[id][0];
const countBy=(a,k)=>a.reduce((o,c)=>(o[c[k]]=(o[c[k]]||0)+1,o),{});
function pickW(items,w){let s=w.reduce((a,b)=>a+b,0),r=RNG()*s;for(let i=0;i<items.length;i++){r-=w[i];if(r<=0)return items[i]}return items[items.length-1]}

/* ---------- Macar algoritmasi (n satir <= m sutun, en dusuk maliyet) ---------- */
function hungarian(a){
  if(a.length>a[0].length)throw new Error('hungarian: satir > sutun');
  const n=a.length,m=a[0].length,INF=1e18,u=Array(n+1).fill(0),v=Array(m+1).fill(0),p=Array(m+1).fill(0),way=Array(m+1).fill(0);
  for(let i=1;i<=n;i++){
    p[0]=i;let j0=0;const minv=Array(m+1).fill(INF),used=Array(m+1).fill(false);
    do{used[j0]=true;const i0=p[j0];let delta=INF,j1=0;
      for(let j=1;j<=m;j++)if(!used[j]){const cur=a[i0-1][j-1]-u[i0]-v[j];if(cur<minv[j]){minv[j]=cur;way[j]=j0}if(minv[j]<delta){delta=minv[j];j1=j}}
      for(let j=0;j<=m;j++){if(used[j]){u[p[j]]+=delta;v[j]-=delta}else minv[j]-=delta}
      j0=j1;
    }while(p[j0]!==0);
    do{const j1=way[j0];p[j0]=p[j1];j0=j1}while(j0);
  }
  const res=Array(n);for(let j=1;j<=m;j++)if(p[j])res[p[j]-1]=j-1;return res;
}

/* ================== PUANLAMA ==================
   Kart reytingi 80-99. Takim puani = ilk 11'in reyting ortalamasi (tam sayi) + kimya (tam sayi).
   Kimya: ayni uyruk / lig / donemden 3 kisi +1, 5 kisi +2, 7 kisi +3. Kaptan iki kisi sayilir, teknik direktor de bir kisi sayilir. */
const NEAR_OFF=6,FAR_OFF=30,GK_OFF=40,CHEM_AT=[3,5,7];   // 80-99 ana mevki; uzak mevki 50-69, kalede saha oyuncusu 40-59
const chemLvl=n=>CHEM_AT.filter(k=>n>=k).length;
const NEAR={};
[['ST','CAM'],['ST','LW'],['ST','RW'],['LW','LM'],['RW','RM'],['CAM','CM'],['CM','CDM'],['CM','LM'],['CM','RM'],
 ['CDM','CB'],['LB','CB'],['RB','CB']]
 .forEach(([a,b])=>{(NEAR[a]=NEAR[a]||new Set()).add(b);(NEAR[b]=NEAR[b]||new Set()).add(a)});
function nearPos(c,s){return!isGK(c)&&s!=='GK'&&!c.pos.includes(s)&&c.pos.some(p=>NEAR[p]&&NEAR[p].has(s))}
function eff(c,s){
  if(s==='GK')return isGK(c)?[c.r,0]:[c.r-GK_OFF,0];   // kaleye gecen saha oyuncusu
  if(c.pos.includes(s))return[c.r,0];            // kendi mevkisi
  if(nearPos(c,s))return[c.r-NEAR_OFF,0];             // yakin mevki
  return[c.r-FAR_OFF,0];                                            // uzak mevki
}
const MEMO=new Map();
function best(sq,fm){
  if(!sq.length)return{s:0,h:0,slotOf:{}};
  const key=fm+'|'+sq.map(c=>c.id).sort().join(',');
  const hit=MEMO.get(key);if(hit)return hit;
  const slots=DB.fms[fm];
  const asg=hungarian(sq.map(c=>slots.map(s=>{const[a,b]=eff(c,s);return-(a*10000+b)})));
  let s=0,h=0;const slotOf={};
  sq.forEach((c,i)=>{const[a,b]=eff(c,slots[asg[i]]);s+=a;h+=b;slotOf[c.id]=asg[i]});
  const r={s,h,slotOf};if(MEMO.size>60000)MEMO.clear();MEMO.set(key,r);return r;
}
const ASSIST_P=.7;
/* gruplarin sayilari: kaptan (cap:{nat,lg,era}) kendi gruplarinda, direktor uyrugunda ve liglerinden en kalabaliginda +1 kisi */
function chemParts(sq,cap,m){
  const g={nat:countBy(sq,'nat'),lg:countBy(sq,'lg'),era:countBy(sq,'era')},r={g,pot:0};
  if(cap)for(const k in g)if(g[k][cap[k]])g[k][cap[k]]++;
  if(m){
    g.nat[m.nat]=(g.nat[m.nat]||0)+1;
    let b=null;for(const x of m.leagues)if(g.lg[x]&&(b===null||g.lg[x]>g.lg[b]))b=x;
    if(b!==null)g.lg[b]++;
    r.mlg=b;
  }
  for(const k in g){r[k]=0;for(const x in g[k]){r[k]+=chemLvl(g[k][x]);r.pot+=Math.min(3,Math.max(0,(g[k][x]-1)/2))}}   // pot: esige yaklasmanin degeri (yalniz yapay zeka kullanir)
  r.total=r.nat+r.lg+r.era;return r;
}
const capOf=t=>G.capNat[t]?{nat:G.capNat[t],era:G.capEra&&G.capEra[t],lg:G.capLg&&G.capLg[t]}:null;
function mgrOwner(m){if(!m.prid||!G.sq)return null;for(const t of['A','B'])if((G.sq[t]||[]).some(c=>c.rid===m.prid))return t;return null}
function mgrValue(m,sq,t){
  if(m.prid&&(sq.some(c=>c.rid===m.prid)||mgrOwner(m)))return null;
  const a=chemParts(sq,capOf(t)),b=chemParts(sq,capOf(t),m);
  return{nat:b.g.nat[m.nat],lg:b.mlg?b.g.lg[b.mlg]:0,total:b.total-a.total,val:b.total-a.total+b.pot-a.pot};
}
function lineupOf(t){ // slot index -> card
  const sq=G.sq[t],fm=G.fm[t];
  if(G.lineup[t])return G.lineup[t];
  const b=best(sq,fm),arr=Array(DB.fms[fm].length).fill(null);
  sq.forEach(c=>{arr[b.slotOf[c.id]]=c});return arr;
}
function totals(t){
  const sq=G.sq[t],fm=G.fm[t];
  let sum=0;
  if(fm&&sq.length){
    if(G.lineup[t]){const slots=DB.fms[fm];G.lineup[t].forEach((c,i)=>{if(c)sum+=eff(c,slots[i])[0]})}
    else sum=best(sq,fm).s
  }
  const ch=chemParts(sq,capOf(t),G.mgr[t]);
  const avg=sq.length?Math.floor(sum/sq.length+.5):0,chem=ch.total;
  return{avg,nat:ch.nat,lg:ch.lg,era:ch.era,g:ch.g,chem,total:avg+chem,raw:sum+chem*11};
}
function evalCard(t,c){
  const sq=G.sq[t],fm=G.fm[t];
  if(!fm||sq.length>=DB.fms[fm].length)return null;
  let slot,gain;
  if(G.lineup[t]){const i=autoSlot(t,c);slot=DB.fms[fm][i];gain=eff(c,slot)[0]}
  else{const b0=best(sq,fm),b1=best([...sq,c],fm);slot=DB.fms[fm][b1.slotOf[c.id]];gain=b1.s-b0.s}
  const cp=capOf(t)||{nat:c.nat,lg:c.lg,era:c.era},c0=chemParts(sq,capOf(t),G.mgr[t]),c1=chemParts([...sq,c],cp,G.mgr[t]);
  // karttaki rozet: kimya artmadiysa esige en yakin grup (or. uyruk 2/3)
  let near2=null;for(const[k,x]of[['nat',c.nat],['lg',c.lg],['era',c.era]]){const n=c1.g[k][x],to=CHEM_AT.find(q=>q>n);if(sq.length&&n>1&&to&&(!near2||to-n<near2.to-near2.n))near2={k,n,to}}
  return{gain,slot,near:nearPos(c,slot),fits:Math.abs(gain-c.r)<1e-9,nat:c1.nat-c0.nat,lg:c1.lg-c0.lg,era:c1.era-c0.era,chem:c1.total-c0.total,pot:c1.pot-c0.pot,step:near2};
}

/* ================== OYUN DURUMU ================== */
let G={};
let MENU={mode:'quick',diff:'normal',tmode:'pub',fmode:'online',n1:'',n2:'',code:''};
let TOUR=null;

function avail(j){return XI[j].filter(c=>!G.used.has(c.id)&&!G.lock.has(c.rid))}
function unseen(){const o=[];for(let j=0;j<XI.length;j++)if(!G.seen.has(j))o.push(j);return o}
function liveTable(){return G.table.filter(c=>!G.taken.some(x=>x.card===c))}
function disabledFor(t,c){
  if(G.excl===c)return true;
  if(isGK(c)&&hasGK(G.sq[t]))return liveTable().some(x=>!isGK(x)&&x!==G.excl);
  return false;
}
function compose(pool,k2,last){
  const size=k2===0?6:5;
  if(last&&!hasGK(G.sq.A)&&!hasGK(G.sq.B)){
    const g=pool.filter(isGK),rest=pool.filter(c=>!isGK(c));
    return shuffle([...g.slice(0,1),...sample(rest,size-Math.min(1,g.length))]);
  }
  const need=(hasGK(G.sq.A)&&hasGK(G.sq.B))?[['DEF',2],['MID',2],['ATT',2]]:[['GK',1],['DEF',2],['MID',2],['ATT',1]];
  let out=[];
  for(const[g,k]of need)out.push(...sample(pool.filter(c=>grp(c)===g&&!(g!=='GK'&&isGK(c))),k));
  if(hasGK(G.sq.A)&&hasGK(G.sq.B))out=out.filter(c=>!isGK(c));
  const rest=pool.filter(c=>!out.includes(c)&&!(hasGK(G.sq.A)&&hasGK(G.sq.B)&&isGK(c)));
  out.push(...sample(rest,size-out.length));
  return shuffle(out).slice(0,size);
}
function offerMgr(exclude=[]){   // uygun direktorlerden esit olasilikla 4; zar atilinca dordu de degisir
  exclude=[...exclude,...MGRS.filter(m=>mgrOwner(m))];
  return sample(MGRS.filter(m=>!exclude.includes(m)),MGR_OFFER);
}
function diceOptions(){
  if(G.phase==='formation')return{formation:true};
  if(G.phase==='manager')return{manager:true};
  const live=liveTable(),pool=avail(G.j).filter(c=>!live.includes(c));
  const cur=XIM[G.j];
  // once bu macta gelmemis XI'ler; hic kalmadiysa zar bosa kilitlenmesin, daha once cikmis bir XI'e donulebilir
  const sk=G.skipRd||new Set(),ok=f=>{const l=[];for(let j=0;j<XI.length;j++)if(j!==G.j&&!sk.has(j)&&f(XIM[j])&&avail(j).length>=5)l.push(j);const fresh=l.filter(j=>!G.seen.has(j));return fresh.length?fresh:l};
  const era=ok(x=>x.lg===cur.lg&&x.era!==cur.era),league=ok(x=>x.era===cur.era&&x.lg!==cur.lg);
  return{shuffle:pool.length>0,era,league};
}
function applyDice(t,kind,k){
  G.dice[t]--;if(!G.fast)sfx('dice');
  const nm=G.names[t];const last=G.round===ROUNDS;
  if(kind==='formation'){
    const w=fmDraw([...G.fmOffer,G.fexcl].filter(Boolean));
    G.fmOffer=w;feed(t,`${T('zar attı — yeni formasyonlar:')} ${w.map(fmN).join(', ')}`);return;
  }
  if(kind==='manager'){
    G.mgrOffer=offerMgr([...G.mgrOffer,G.mexcl].filter(Boolean));feed(t,T('zar attı — yeni teknik direktör adayları'));return;
  }
  if(kind==='shuffle'){reshuffleTable();feed(t,T('zar attı — masa karıştırıldı'));return}
  const o=diceOptions()[kind];const j=choice(o),prev=G.j,had=G.taken.length>0,back=G.seen.has(j);G.j=j;G.seen.add(j);
  // zarla atlanan ve kart alinmamis XI ileriki turlarda tekrar gelebilir (bu tur icinde geri donulmez)
  G.skipRd=G.skipRd||new Set();G.backRd=G.backRd||new Set();if(prev!=null)G.skipRd.add(prev);
  if(!had&&prev!=null&&!G.backRd.has(prev))G.seen.delete(prev);
  if(back)G.backRd.add(j);
  G.table=compose(avail(j),k,last);G.taken=[];
  feed(t,`${kind==='era'?T('zar attı — dönem değişti:'):T('zar attı — lig değişti:')} <b>${lgName(XIM[j].orig)} · ${ERA[XIM[j].era]}</b>`);
}
function freeSlots(t){const lu=G.lineup[t];return lu?lu.map((x,i)=>x?-1:i).filter(i=>i>=0):[]}
function autoSlot(t,c){
  const slots=DB.fms[G.fm[t]];let bi=-1,bv=-1;
  for(const i of freeSlots(t)){const[a,b]=eff(c,slots[i]);const v=a*10000+b;if(v>bv){bv=v;bi=i}}
  return bi;
}
function placeOpts(t,c){
  const slots=DB.fms[G.fm[t]],fr=freeSlots(t);
  return c.pos.map(p=>{const i=fr.find(k=>slots[k]===p);return{p,i:i===undefined?-1:i,inFm:slots.includes(p),val:c.r}});
}
function reshuffleTable(){   // XI'de 12 kart var: masadaki kartlarin hepsi degisir
  const live=liveTable(),noGK=hasGK(G.sq.A)&&hasGK(G.sq.B),lastNeed=G.round===ROUNDS&&!(noGK);
  const keep=lastNeed?live.filter(isGK):[],n=live.length-keep.length;   // son turda kalecisi olmayan varsa kaleci masada kalir
  const pool=avail(G.j).filter(c=>!live.includes(c)&&!((noGK||keep.length)&&isGK(c)));
  const gk=lastNeed?pool.filter(isGK).slice(0,1):[];
  let fresh=[...gk,...sample(pool.filter(c=>!gk.includes(c)),n-gk.length)];
  if(fresh.length<n)fresh.push(...sample(live.filter(c=>!keep.includes(c)&&!(noGK&&isGK(c))),n-fresh.length));
  G.table=[...G.taken.map(x=>x.card),...shuffle([...keep,...fresh])];
}
function diceWhy(t,kind,ctx){   // zar butonu neden kapali: butonun ipucunda gorunur
  if(G.dice[t]<=0)return T('Zar kalmadı');
  if(kind==='shuffle'&&ctx&&ctx.used&&ctx.used.has('shuffle:'+G.j))return T('Bu XI zaten karıştırıldı');
  if(kind==='era')return T('Bu ligin gelebilecek başka dönemi kalmadı');
  if(kind==='league')return T('Bu dönemin gelebilecek başka ligi kalmadı');
  return T('Masada karıştırılacak kart kalmadı');
}
function diceAllowed(t,kind,ctx){
  if(G.dice[t]<=0)return false;
  if(kind==='shuffle'&&ctx&&ctx.used&&ctx.used.has('shuffle:'+G.j))return false;
  const o=diceOptions()[kind];return Array.isArray(o)?o.length>0:!!o;
}
function take(t,c,slot){
  if(G.lineup[t]){
    const ok=slot!=null&&slot>=0&&!G.lineup[t][slot];
    const i=ok?slot:autoSlot(t,c);if(i>=0)G.lineup[t][i]=c;
  }
  G.sq[t].push(c);G.used.add(c.id);G.lock.add(c.rid);G.taken.push({card:c,t});G.lastPut={id:c.id,at:performance.now()};
  if(!G.fast){sfx('place');if(G.human[t])haptic('light')}
  if(G.round===1){G.capNat[t]=c.nat;(G.capEra=G.capEra||{})[t]=c.era;(G.capLg=G.capLg||{})[t]=c.lg;G.capId[t]=c.id}
  MEMO.size>60000&&MEMO.clear();
}
function feed(t,html){G.feed.unshift({t,html});G.feed=G.feed.slice(0,5)}

/* ================== YAPAY ZEKA ================== */
function mgrGain(t,c){ // gorunen direktor adaylarindan beklenen ek bonus
  const sq=G.sq[t],v=(m,q)=>{const x=mgrValue(m,q,t);return x?x.val:0};
  return Math.max(0,...G.mgrOffer.map(m=>v(m,[...sq,c])-v(m,sq)));
}
function rankFor(t,cards){
  const P=G.ai[t]||AIP.normal;
  return cards.filter(c=>!disabledFor(t,c)).map(c=>{const e=evalCard(t,c)||{gain:0,chem:0,pot:0};return{c,e,score:e.gain+11*(P.wchem*e.pot+(P.mgrw?P.mgrw*mgrGain(t,c):0))}}).sort((a,b)=>b.score-a.score);
}
function bestCard(t,cards,noise,deny){
  let r=rankFor(t,cards);if(!r.length)return cards.find(c=>!G.taken.some(x=>x.card===c));
  if(deny){ // ilk secen: rakibin en cok istedigi karti da hesaba kat
    const o=rankFor(other(t),cards);
    if(o.length){const loss=o[0].score-(o[1]?o[1].score:0);r=r.map(x=>x.c===o[0].c?{...x,score:x.score+deny*loss}:x).sort((a,b)=>b.score-a.score)}
  }
  if(noise){const k=Math.min(3,r.length);return pickW(r.slice(0,k),[.55,.3,.15].slice(0,k)).c}
  return r[0].c;
}
function aiDie(t){
  const P=G.ai[t];if(!P.dice||G.dice[t]<=0)return null;
  const r=rankFor(t,liveTable());const top=r.length?r[0].e.gain+11*r[0].e.pot:0;
  if(top>=WEAK)return null;
  const o=diceOptions();
  if(P.steer){const l=countBy(G.sq[t],'lg');if((l[XIM[G.j].lg]||0)>=2&&o.era.length)return'era'}
  if(o.league.length)return'league';if(o.era.length)return'era';if(o.shuffle)return'shuffle';return null;
}
function aiAct(t,kind,ctx){
  const P=G.ai[t];
  if(kind==='fdeclare')return{go:true};
  if(kind==='formation'){const o=G.fmOffer.filter(f=>f!==G.fexcl);return P.noise?{fm:choice(o)}:{fm:o.sort((a,b)=>DB.strength[b]-DB.strength[a])[0]}}
  if(kind==='pick'){if(!ctx.used||!ctx.used.size){const d=aiDie(t);if(d)return{dice:d}}return{card:bestCard(t,liveTable(),P.noise,P.deny&&ctx.k===0?P.deny:0)}}
  if(kind==='declare'){if(!ctx.used){const d=aiDie(t);if(d)return{dice:d}}return{go:true}}
  if(kind==='hidden')return{card:bestCard(t,liveTable().filter(c=>c!==G.excl),P.noise)};
  if(kind==='mdeclare'){
    if(P.dice&&G.dice[t]>0&&!ctx.used){const v=Math.max(...G.mgrOffer.map(m=>(mgrValue(m,G.sq[t],t)||{val:-1}).val));if(v<1)return{dice:'manager'}}
    return{go:true};
  }
  if(kind==='manager'){
    const ok=G.mgrOffer.filter(m=>m!==G.mexcl&&mgrValue(m,G.sq[t],t));
    return{mgr:ok.sort((a,b)=>mgrValue(b,G.sq[t],t).val-mgrValue(a,G.sq[t],t).val)[0]};
  }
  if(kind==='arrange')return{go:true};
}

/* ================== GIRDI / ZAMANLAYICI ================== */
let TIMER=null;
function stopTimer(){if(TIMER){clearInterval(TIMER.iv);TIMER=null}}
const TIMES={pick:20,hidden:20,arrange:30,formation:12,manager:12,pshot:15,pdive:15,rps:12};
function startTimer(sec,onEnd){
  stopTimer();
  const t0=performance.now();
  TIMER={sec,t0,iv:setInterval(()=>{
    const left=sec-(performance.now()-t0)/1000;
    const bar=document.querySelector('.timer');
    if(bar){bar.querySelector('i').style.transform=`scaleX(${Math.max(0,left/sec)})`;bar.classList.toggle('low',left<3)}
    const ws=Math.ceil(left);if(ws<=5&&ws>0&&ws!==TIMER.lastW){TIMER.lastW=ws;sfx('warn');if(ws===3)haptic('light')}
    if(left<=0){stopTimer();onEnd()}
  },100)};
}
function autoFor(kind,t){
  if(kind==='formation')return{fm:G.fmOffer.filter(f=>f!==G.fexcl).sort((a,b)=>DB.strength[b]-DB.strength[a])[0]};
  if(kind==='pshot'||kind==='pdive')return{z:G.penSel!=null?G.penSel:urnd(6)};
  if(kind==='rps')return{z:G.penSel!=null?G.penSel:urnd(3)};
  if(kind==='pick')return{card:bestCard(t,liveTable(),false)};
  if(kind==='hidden')return{card:bestCard(t,liveTable().filter(c=>c!==G.excl),false)};
  if(kind==='manager')return aiAct(t,'manager');
  return{go:true};
}
function act(t,kind,ctx={}){
  G.turn=t;
  const idle=v=>{if(G.ui&&G.ui.kind==='ai'&&G.ui.t===t)G.ui={kind:'wait'};return v};
  if(G.remote&&G.remote[t]){G.ui={kind:'ai',t,what:kind};if(!G.replay)render();return remoteNext(t,kind,ctx).then(idle)}
  if(G.replay){ // yeniden baglanma: kendi eski girdilerimi sirayla uygula
    if(NET.redo&&NET.redo.length){const v=decIn(t,kind,NET.redo.shift());if(v)return Promise.resolve(v);NET.redo=null;endReplay();partnerGone(T('Senkron bozuldu — rakibin yerini yapay zekâ aldı'))}
    else endReplay();
  }
  if(!G.human[t]){G.ui={kind:'ai',t,what:kind};render();return pause(G.aiDelay).then(()=>aiAct(t,kind,ctx)).then(idle)}
  return new Promise(res=>{
    let fired=false;
    const done=v=>{if(fired)return;fired=true;stopTimer();G.ui={kind:'wait'};if(G.online)sendIn(encIn(kind,v));res(Object.assign({req:!!G.req},v))};
    G.oopArm=null;G.pickSel=null;G.ui={kind,t,ctx,resolve:done};render();
    startTimer((TIMES[kind]||15)*(G.tut?3:1),()=>{toast(T('Süre doldu — otomatik seçim yapıldı'));done(autoFor(kind,t))});
  });
}
function handoff(t,why){
  if(!(G.human.A&&G.human.B))return Promise.resolve();
  return new Promise(res=>{G.veil={t,why,resolve:()=>{G.veil=null;res();render()}};render()});
}
let toastT=null;
function toast(msg){
  document.querySelector('.toast')?.remove();clearTimeout(toastT);
  const d=document.createElement('div');d.className='toast';d.textContent=msg;document.body.appendChild(d);
  toastT=setTimeout(()=>d.remove(),2600);
}

/* ================== MAC AKISI ================== */
function newMatch(opts){
  stopTimer();MEMO.clear();seedRNG(opts.seed!=null?opts.seed:(Math.random()*4294967296)>>>0);
  const humanSide=opts.mode==='hot'?null:opts.mode==='online'?opts.side:(RNG()<.5?'A':'B');
  G={cfg:opts,human:{},ai:{},names:{},fm:{A:null,B:null},fmOffer:fmDraw(),fexcl:null,fhidden:{},mgrOffer:offerMgr(),mgr:{A:null,B:null},
     sq:{A:[],B:[]},capNat:{},capEra:{},capLg:{},capId:{},dice:{A:DICE,B:DICE},used:new Set(),lock:new Set(),seen:new Set(),
     round:0,j:null,table:[],taken:[],lineup:{},ui:{kind:'wait'},feed:[],phase:'formation',excl:null,mexcl:null,
     veil:null,locked:{},req:false,aiDelay:750,turn:'A',sel:null,screen:'game',hidden:{},mhidden:{}};
  G.remote={};
  if(opts.mode==='online'){
    const rem=other(humanSide);
    G.online=true;G.human={[humanSide]:true,[rem]:false};G.remote={[rem]:true};G.ai[rem]=AIP.normal;
    G.names={[humanSide]:opts.n1||T('Sen'),[rem]:opts.n2||T('Rakip')};
    G.arms={[humanSide]:myArm(),[rem]:opts.arm2?normArm(opts.arm2):randomArm(opts.n2)};
  }else if(opts.mode==='hot'){
    const flip=RNG()<.5;
    G.human={A:true,B:true};
    G.names={A:flip?opts.n2:opts.n1,B:flip?opts.n1:opts.n2};
    const a1=myArm(),a2=randomArm(opts.n2);G.arms={A:flip?a2:a1,B:flip?a1:a2};
  }else{
    const ai=other(humanSide);
    G.human={[humanSide]:true,[ai]:false};G.ai[ai]=AIP[opts.diff];
    G.names={[humanSide]:opts.n1||T('Sen'),[ai]:`${T('Yapay Zekâ')} · ${AIP[opts.diff].label}`};
    G.arms={[humanSide]:myArm(),[ai]:randomArm(T('YZ'))};
  }
  G.me=humanSide;
}
const ZR=i=>Math.floor(i/3),ZC=i=>i%3;
function covers(d,z){if(ZC(d)===1)return ZR(z)===ZR(d);return Math.abs(ZR(d)-ZR(z))+Math.abs(ZC(d)-ZC(z))<=1}
const ZNAME=[T('sol üst'),T('orta üst'),T('sağ üst'),T('sol alt'),T('orta alt'),T('sağ alt')];
function goalHTML({act='',sel=null,cover=null,ball=null,anim=false}={}){
  const z=[0,1,2,3,4,5].map(i=>{
    const cv=cover!=null&&covers(cover,i),isSel=sel===i;
    const tag=act?'button':'div';
    return`<${tag} class="zbtn ${isSel?'sel':''} ${cv?'cov':''} ${cover===i?'dv':''}" ${act?`data-act="${act}" data-z="${i}"`:''} title="${ZNAME[i]}"><span>${ZNAME[i]}</span></${tag}>`}).join('');
  const b=ball!=null?`<span class="ball ${anim?'fly':''}" style="--x:${(ZC(ball)*2+1)/6*100}%;--y:${(ZR(ball)*2+1)/4*100}%"></span>`:'';
  return`<div class="goal"><div class="zones">${z}</div>${b}</div>`;
}
function LR(){const L=G.me==='B'?'B':'A';return[L,other(L)]}
function wpBar(pl,L,Rr){const a=Math.round(pl*100),pc=x=>x<1&&x>=0?(x===0&&pl>0||x===0&&pl<1?'<1':'0'):x>99?'>99':x;const lA=pl<.005?'<1':pl>.995?'>99':a,lB=pl>.995?'<1':pl<.005?'>99':100-a;return`<div class="wpbar"><span class="t${L}">${esc(shortName(G.names[L]))} ${pct(lA)}</span><div class="wpt"><i class="t${L}" style="width:${a}%"></i><i class="t${Rr}" style="width:${100-a}%"></i></div><span class="t${Rr}">${pct(lB)} ${esc(shortName(G.names[Rr]))}</span></div><div class="wpnote">${T('Kazanma şansı · puan farkına göre')}</div>`}
function swapSides(){for(const k of['names','human','ai','remote','arms']){const o=G[k]||{};G[k]={A:o.B,B:o.A}}if(G.me)G.me=other(G.me)}
/* ---- kimin baslayacagi: tas-kagit-makas ---- */
const RPS_MAX=5,RPS_ICON=['✊','✋','✌️'];
const RPS_NAME=()=>[T('Taş'),T('Kağıt'),T('Makas')];
const rpsBeats=(a,b)=>(a-b+3)%3===1;
function rpsHand(t,z,big){return`<div class="rhand t${t}"><span class="ri ${big?'big':''}">${RPS_ICON[z]}</span><b>${esc(shortName(G.names[t]))}</b><em>${RPS_NAME()[z]}</em></div>`}
async function rpsPhase(){
  G.phase='rps';G.rps={rd:0,ch:{},log:[]};G.penSel=null;render();
  await overlay(`<div class="rr"><span class="sig ok">✊</span><h3>${T('Taş · Kağıt · Makas')}</h3><p>${T("Kazanan draft'a başlar")}<br>${T('Taş makası, makas kağıdı, kağıt taşı yener')}<br>${T('Berabere biterse tekrar oynanır (en çok {n} tur, sonra kura)',{n:RPS_MAX})}</p></div>`,'rr-ovl',3800);
  let win=null,why='';
  for(let rd=1;rd<=RPS_MAX&&!win;rd++){
    G.rps.rd=rd;G.rps.ch={};
    for(const t of['A','B'])if(!G.human[t]&&!G.remote[t])G.rps.ch[t]=rnd(3);
    for(const t of['A','B'])if(G.human[t]){
      await handoff(t,T('Taş-kağıt-makas: seçimini rakibin görmeden yap.'));
      G.penSel=null;G.rps.ch[t]=((await act(t,'rps',{})).z|0)%3;
    }
    for(const t of['A','B'])if(G.remote[t])G.rps.ch[t]=((await act(t,'rps',{})).z|0)%3;
    const a=G.rps.ch.A,b=G.rps.ch.B,tie=a===b,w=tie?null:rpsBeats(a,b)?'A':'B';
    G.rps.log.push({a,b,w});
    const [L,Rr]=LR();
    await overlay(`<div class="rps-rev"><span class="label">${T('{r}. tur',{r:rd})}</span>
      <div class="rhands">${rpsHand(L,G.rps.ch[L],true)}<span class="vs">×</span>${rpsHand(Rr,G.rps.ch[Rr],true)}</div>
      <p class="pres ${tie?'save':'gol'}">${tie?T('Berabere · tekrar'):T('{n} kazandı',{n:esc(G.names[w])})}</p></div>`,'pen-ovl',2400,()=>{setTimeout(()=>{sfx(tie?'tick':'stamp');haptic(tie?'light':'medium')},350)});
    if(w){win=w;why=T('{a} {b} yener',{a:RPS_NAME()[G.rps.ch[w]],b:RPS_NAME()[G.rps.ch[other(w)]].toLocaleLowerCase(LANG==='en'?'en':'tr')})}
  }
  if(!win){win=RNG()<.5?'A':'B';why=T('{n} tur berabere bitti · kura',{n:RPS_MAX})}
  await overlay(`<div class="rr"><span class="sig ok">✊</span><h3>${T('{n} başlıyor',{n:esc(G.names[win])})}</h3><p>${why}<br>${T('Formasyon + kaptan: o · Direktör: rakibi')}</p></div>`,'rr-ovl',3000);
  if(win==='B')swapSides();
  feed('A',T('taş-kağıt-makası kazandı, başlıyor'));
}
function penLog(){
  if(!G.pen||!G.pen.log.length)return'';
  return`<div class="plog">${['A','B'].map(t=>`<div class="t${t}"><b>${esc(shortName(G.names[t]))}</b>${G.pen.log.filter(x=>x.t===t).map(x=>`<i class="${x.g?'g':'m'}">${x.g?'●':'✕'}</i>`).join('')}</div>`).join('')}</div>`;
}
async function playMatch(){
  render();if(!G.fast)setTimeout(()=>sfx('whistle'),300);
  await rpsPhase();
  await formationPhase();
  G.phase='draft';
  for(let rd=1;rd<=ROUNDS;rd++){
    G.round=rd;G.taken=[];G.skipRd=new Set();G.backRd=new Set();G.turn=SEQ[rd];G.ui={kind:'wait'};
    const un=unseen(),rich=un.filter(x=>avail(x).length>=6);const j=choice(rich.length?rich:un);G.j=j;G.seen.add(j);G.table=compose(avail(j),0,rd===ROUNDS);
    if(rd===1)await banner('captain');
    if(rd===HIDDEN_ROUND){G.phase='hidden';await banner('hidden')}
    await revealCombo(j);await deal(G.table.length);
    if(rd===HIDDEN_ROUND)await hiddenRound();else await orderedRound(rd);
  }
  await managerPhase();
  await arrangePhase();
  await finish();
}
async function orderedRound(rd){
  const first=SEQ[rd];
  for(const[k,t]of[[0,first],[1,other(first)]]){
    const used=new Set();
    while(true){
      const r=await act(t,'pick',{k,used});
      if(r.dice){if(r.dice==='shuffle')used.add('shuffle:'+G.j);applyDice(t,r.dice,k);used.add('any');
        if(r.dice!=='shuffle')await revealCombo(G.j,r.dice);await deal(liveTable().length);continue}
      take(t,r.card,r.slot);G.ui={kind:'wait'};G.turn=other(first);feed(t,`<b>${esc(r.card.name)}</b> ${r.card.r}${rd===1?' · kaptan':''}`);render();await pause(G.human[t]?450:900);
      if(rd===1){render();await captainPop(t,r.card)}
      break;
    }
  }
  render();await pause(G.human.A&&G.human.B?250:450);
}
// Gizli secim: yenileme butonu zari aninda harcar ve secenekleri ikisi icin de yeniler.
// Rakip secimini kilitlemisse o secim iptal olur, o da yeni seceneklerden yeniden secer.
// Formasyon ve direktor zarlari zar oldukca tekrar atilabilir; gizli turda (kapali) bir kez.
function canReroll(t){return G.dice[t]>0&&(G.phase!=='hidden'?true:!G.hrr&&diceOptions().shuffle)}
async function doReroll(t,kind,out){
  G.dice[t]--;G.hrr=true;let what;
  if(kind==='formation'){G.fmOffer=fmDraw([...G.fmOffer,G.fexcl].filter(Boolean));what=T('yeni dört formasyon geldi')}
  else if(kind==='manager'){G.mgrOffer=offerMgr([...G.mgrOffer,G.mexcl].filter(Boolean));what=T('yeni dört teknik direktör adayı geldi')}
  else{reshuffleTable();what=T('masa karıştırıldı')}
  const o=other(t),cancelled=!!out[o];
  feed(t,`${T('zar attı —')} ${what}`);
  if(cancelled){delete out[o];G.locked[o]=false}
  render();await deal(kind==='hidden'?liveTable().length:4);
  await overlay(`<div class="rr"><span class="sig ok">⟳</span><h3>${T('{n} zar attı',{n:esc(G.names[t])})}</h3><p>${what[0].toUpperCase()+what.slice(1)}. ${T('{n} 1 zar harcadı.',{n:`<b class="t${t}">${esc(G.names[t])}</b>`})}
    <br>${cancelled?T('{n} seçimini yapmıştı; o seçim iptal oldu, yeni seçeneklerden yeniden seçecek.',{n:`<b class="t${o}">${esc(G.names[o])}</b>`}):T('{n} da bu yeni seçeneklerden seçecek.',{n:`<b class="t${o}">${esc(G.names[o])}</b>`})}
    </p></div>`,'rr-ovl',2900);
  return cancelled?o:null;
}
function aiWantsReroll(t,kind){
  const P=G.ai[t];if(!P.dice||G.hrr||!canReroll(t))return false;   // bot asamada en fazla bir kez
  if(kind==='hidden'){const r=rankFor(t,liveTable());return(r.length?r[0].e.gain+11*r[0].e.pot:0)<WEAK}
  if(kind==='manager')return Math.max(...G.mgrOffer.map(m=>(mgrValue(m,G.sq[t],t)||{val:-1}).val))<1;
  return false;
}
async function simulSelect(kind,msg){
  const out={};G.locked={};
  // yapay zeka aninda karar verir; zayif goruyorsa once yeniler
  for(const t of['A','B'])if(!G.human[t]){
    if(aiWantsReroll(t,kind))await doReroll(t,kind,out);
    out[t]=aiAct(t,kind,{});G.locked[t]=true;
  }
  render();
  const queue=['A','B'].filter(t=>G.human[t]);
  const repick=new Set();
  while(queue.length){
    const t=queue.shift();
    if(out[t])continue;
    await handoff(t,repick.has(t)?T('Rakibin zar atıp seçenekleri yeniledi. Önceki seçimin iptal oldu, yeni seçeneklerden seç.'):msg);
    while(true){
      const r=await act(t,kind,{canReq:canReroll(t),repick:repick.has(t)});
      if(r.reroll){
        if(!canReroll(t))continue;
        const lost=await doReroll(t,kind,out);
        if(lost){
          if(G.human[lost]){repick.add(lost);queue.push(lost)}
          else{out[lost]=aiAct(lost,kind,{});G.locked[lost]=true}
        }
        continue;
      }
      out[t]=r;G.locked[t]=true;render();break;
    }
  }
  return out;
}
function aiSecret(t,kind){return Object.assign({},aiAct(t,kind,{}),{req:false})}
function aiSecret(t,kind,canReq){
  const P=G.ai[t];const can=canReq&&G.dice[t]>0;let req=false;
  if(can){
    const spare=G.dice[t]>=2;
    if(!P.dice)req=RNG()<.4; // kolay: zari planli kullanmaz, gonullu katilir
    else if(kind==='formation')req=spare&&RNG()<.45;
    else if(kind==='hidden'){const r=rankFor(t,liveTable());const top=r.length?r[0].e.gain+11*r[0].e.pot:0;req=top<WEAK+2||(spare&&RNG()<.3)}
    else if(kind==='manager'){const v=Math.max(...G.mgrOffer.map(m=>(mgrValue(m,G.sq[t],t)||{val:-1}).val));req=v<1.5||(spare&&RNG()<.3)}
  }
  return Object.assign({},aiAct(t,kind,{}),{req});
}
async function rerollBoth(kind,res){
  const wa=!!res.A.req,wb=!!res.B.req;
  if(wa&&wb&&G.dice.A>0&&G.dice.B>0&&(kind!=='hidden'||diceOptions().shuffle)){
    G.dice.A--;G.dice.B--;let what;
    if(kind==='formation'){G.fmOffer=fmDraw([...G.fmOffer,G.fexcl].filter(Boolean));what=T('yeni formasyonlar geldi')}
    else if(kind==='manager'){G.mgrOffer=offerMgr([...G.mgrOffer,G.mexcl].filter(Boolean));what=T('yeni direktör adayları geldi')}
    else{reshuffleTable();what=T('masa karıştırıldı')}
    feed('A',`${T('ve {n} birlikte zar attı —',{n:esc(G.names.B)})} ${what}`);
    render();await rerollOverlay(kind,true);
    return true;
  }
  if(wa!==wb){const w=wa?'A':'B';feed(w,T('yenileme istedi ama {n} istemedi — zar harcanmadı',{n:esc(G.names[other(w)])}));await rerollOverlay(kind,false,w)}
  else if(!wa&&!wb&&G.req===false){}
  return false;
}
async function hiddenRound(){
  G.hrr=false;
  let res=await simulSelect('hidden',T('Gizli tur: rakibin seçimini görmeden kartını kilitle.'));
  let a=res.A.card,b=res.B.card,sa=res.A.slot,sb=res.B.slot;
  await hiddenReveal(a,b,a===b);
  if(a===b){
    const win=RNG()<.5?'A':'B',lo=other(win);
    await coinOverlay('hidden',a,win);
    G.excl=a;G.lost={kind:'hidden',x:a};
    await handoff(lo,T('Yazı-turayı kaybettin: {n} rakibine gitti. Masadaki kalan kartlardan birini seç.',{n:a.name}));
    const rr=await act(lo,'hidden',{again:true,canReq:false});const r=rr.card;
    G.excl=null;G.lost=null;if(lo==='A'){a=r;sa=rr.slot}else{b=r;sb=rr.slot}
    await picksOverlay('hidden',a,b,T('Yazı-turadan sonra son durum.'));
  }
  take('A',a,sa);take('B',b,sb);
  feed('A',`${T('gizli turda')} <b>${esc(a.name)}</b> ${a.r}`);feed('B',`${T('gizli turda')} <b>${esc(b.name)}</b> ${b.r}`);
  G.phase='draft';G.locked={};render();await pause(1100);
}
function rerollNote(t,what){
  return overlay(`<div class="rr"><span class="sig ok">⟳</span><h3>${T('{n} zar attı',{n:esc(G.names[t])})}</h3><p>${what}</p></div>`,'rr-ovl',2300);
}
async function formationPhase(){
  G.phase='formation';G.fexcl=null;G.hrr=false;G.turn='A';G.ui={kind:'wait'};
  await banner('formation');await deal(4);
  for(const t of['A','B']){
    while(true){
      const r=await act(t,'formation',{canReq:canReroll(t),second:t==='B'});
      if(r.reroll){
        if(!canReroll(t))continue;
        G.dice[t]--;G.hrr=true;
        G.fmOffer=fmDraw([...G.fmOffer,G.fexcl].filter(Boolean));feed(t,T('zar attı — yeni formasyonlar geldi'));render();await deal(G.fmOffer.length);
        await rerollNote(t,T('Yeni formasyonlar geldi'));continue;
      }
      G.fm[t]=r.fm;if(t==='A')G.fexcl=r.fm;feed(t,`${T('formasyonu seçti:')} <b>${fmN(r.fm)}</b>`);render();await pause(600);break;
    }
  }
  G.fexcl=null;
  for(const t of['A','B'])if(G.human[t]||G.remote[t])G.lineup[t]=Array(DB.fms[G.fm[t]].length).fill(null);
  render();await pause(500);
}
async function managerPhase(){
  G.phase='manager';G.round=12;G.mexcl=null;G.hrr=false;
  const gone=G.mgrOffer.filter(m=>mgrOwner(m));
  if(gone.length){
    const keep=G.mgrOffer.filter(m=>!mgrOwner(m)),pool=MGRS.filter(m=>!mgrOwner(m)&&!G.mgrOffer.includes(m));
    const add=sample(pool,gone.length);G.mgrOffer=[...keep,...add];
    render();
    await overlay(`<div class="rr"><span class="sig ok">TD</span><h3>${T('Aday değişti')}</h3><p>${gone.map(m=>T('{m} {n} kadrosunda oyuncu',{m:`<b>${esc(m.name)}</b>`,n:esc(G.names[mgrOwner(m)])})).join('<br>')}<br>${T('Yerine:')} ${add.map(m=>`<b>${esc(m.name)}</b>`).join(', ')}</p></div>`,'rr-ovl',3200);
  }
  await banner('manager');await deal(4);
  for(const t of['B','A']){
    if(!G.human[t]&&!G.remote[t]&&aiWantsReroll(t,'manager')){
      G.dice[t]--;G.hrr=true;G.mgrOffer=offerMgr([...G.mgrOffer,G.mexcl].filter(Boolean));feed(t,T('zar attı — yeni adaylar geldi'));render();await deal(G.mgrOffer.length);
      await rerollNote(t,T('Yeni teknik direktör adayları geldi'));
    }
    while(true){
      const r=await act(t,'manager',{canReq:canReroll(t),second:t==='A'});
      if(r.reroll){
        if(!canReroll(t))continue;
        G.dice[t]--;G.hrr=true;G.mgrOffer=offerMgr([...G.mgrOffer,G.mexcl].filter(Boolean));feed(t,T('zar attı — yeni adaylar geldi'));render();await deal(G.mgrOffer.length);
        await rerollNote(t,T('Yeni teknik direktör adayları geldi'));continue;
      }
      G.mgr[t]=r.mgr;if(t==='B')G.mexcl=r.mgr;feed(t,`${T('teknik direktör:')} <b>${esc(r.mgr.name)}</b>`);render();await pause(600);break;
    }
  }
  G.mexcl=null;
}
async function arrangePhase(){
  G.phase='arrange';
  for(const t of['A','B'])if((!G.human[t]&&!G.remote[t])||!G.lineup[t]||G.lineup[t].some(x=>!x)){G.lineup[t]=null;G.lineup[t]=[...lineupOf(t)]}
  G.ready={A:!G.human.A,B:!G.human.B};G.asel={A:null,B:null};
  if(G.online){
    const me=G.me,rem=other(me);
    const old=G.replay&&NET.redo&&NET.redo.length?decIn(me,'arrange',NET.redo.shift()):null;
    if(old){if(old.lu)G.lineup[me]=old.lu;G.ready[me]=true}else endReplay();
    if(!old&&G.human[me])await new Promise(res=>{
      const done=()=>{stopTimer();G.ready[me]=true;G.ui={kind:'wait'};res()};
      G.turn=me;G.ui={kind:'arrange',t:me,ctx:{},resolve:done};render();
      startTimer(TIMES.arrange*(G.tut?3:1),()=>{toast(T('Süre doldu — diziliş kilitlendi'));done()});
    });
    if(!old)sendIn({k:'arrange',lu:G.lineup[me].map(c=>G.sq[me].indexOf(c))});
    if(G.remote[rem]){
      G.turn=rem;G.ui={kind:'ai',t:rem,what:'arrange'};render();
      const v=await remoteNext(rem,'arrange',{});
      if(v&&v.lu)G.lineup[rem]=v.lu;
    }
    G.ui={kind:'wait'};return;
  }
  if(G.ready.A&&G.ready.B)return;
  await new Promise(res=>{
    const done=()=>{stopTimer();G.ui={kind:'wait'};res()};
    G.turn=G.human.A?'A':'B';
    G.ui={kind:'arrange',t:G.turn,ctx:{},resolve:done};render();
    startTimer(TIMES.arrange*(G.tut?3:1),()=>{toast(T('Süre doldu — dizilişler kilitlendi'));done()});
  });
}

/* ================== SONUC + MAC RAPORU ================== */
function minutes(n){
  if(!n)return[];const out=[],seg=90/n;
  for(let i=0;i<n;i++){const lo=Math.floor(i*seg)+1,hi=Math.floor((i+1)*seg);out.push(lo+rnd(Math.max(1,hi-lo+1)))}
  if(out[out.length-1]>=88&&RNG()<.35)out[out.length-1]=90+1+rnd(5);
  return out;
}
function weighted(lu,tab){return pickW(lu,lu.map(([c,s])=>(tab[s]||1)*Math.pow(Math.max(1,c.r-52)/28,1.6)))}
async function finish(){
  if(G.replay)endReplay();
  const TA=totals('A'),TB=totals('B');
  const slotsA=DB.fms[G.fm.A],slotsB=DB.fms[G.fm.B];
  const LA=G.lineup.A.map((c,i)=>[c,slotsA[i]]),LB=G.lineup.B.map((c,i)=>[c,slotsB[i]]);
  const diff=Math.abs(TA.total-TB.total),pA=winProb(TA,TB);
  const fav=winEdge(TA,TB)>=0?'A':'B';
  const winner=RNG()<pA?'A':'B';
  const upset=winner!==fav&&diff>1e-9;
  const decided=upset?'upset':diff<1e-9?'even':'fav';
  let gw,gl;
  if(upset)[gw,gl]=choice(UPSET);
  else{let opts;for(const[lim,o]of TABLE){if(diff<=lim+1e-9){opts=o;break}}[gw,gl]=choice(opts);if(diff>1e-9&&gw===gl&&RNG()<.6)gw++}
  const gA=winner==='A'?gw:gl,gB=winner==='A'?gl:gw;
  const sides=shuffle([...Array(gA).fill('A'),...Array(gB).fill('B')]);
  // gollerin %70'i asistli (RNG ortak: online iki tarafta ayni)
  const goal=(lu,m,s,et)=>{const sc=weighted(lu,SCORER);const as=RNG()<ASSIST_P?weighted(lu.filter(x=>x!==sc),ASSIST)[0]:null;const e={min:m,side:s,scorer:sc[0],assist:as};if(et)e.et=true;return e};
  const events=minutes(gA+gB).map((m,i)=>{const s=sides[i];return goal(s==='A'?LA:LB,m,s)});
  // 90 dakika berabere: once 120'ye kadar uzatma, hala esitse penaltilar (RNG ortak, online iki tarafta ayni)
  let et=false,pens=null,fA=gA,fB=gB;
  if(gA===gB){
    et=true;
    if(RNG()<.5){
      const n=RNG()<.2?2:1,lu=winner==='A'?LA:LB;
      const ms=Array.from({length:n},()=>91+rnd(30)).sort((a,b)=>a-b);
      for(const m of ms)events.push(goal(lu,m,winner,true));
      if(winner==='A')fA+=n;else fB+=n;
    }else pens={side:winner,...shootout(winner)};
  }
  G.result={TA,TB,gA:fA,gB:fB,ft:[gA,gB],et,events,pens,winner,decided,pA,LA,LB};
  if(TOUR)tourRecord();
  await matchShow(G.result);
  recordMatch();
  G.screen='result';render();
  if(!G.fast){const won=G.me?G.result.winner===G.me:true;sfx(won?'win':'lose');if(won){confetti();haptic('heavy')}}
}


/* ================== CANLI MAC ================== */
const evMin=e=>e.et?`${e.min}'`:e.min>90?`90+${e.min-90}'`:`${e.min}'`;
const evOrd=e=>e.et?e.min+100:e.min;
/* penalti serisi: en fazla 5'er atis, matematiksel olarak bitince durur, kazanan maci kazanan taraf (RNG ortak: online iki tarafta ayni) */
function shootout(winner){
  for(let g=0;g<300;g++){
    const first=RNG()<.5?'A':'B',sec=other(first),k={A:[],B:[]},gl=t=>k[t].filter(Boolean).length;let done=false;
    for(let i=0;i<5&&!done;i++)for(const t of[first,sec]){
      k[t].push(RNG()<.76);
      if(gl('A')+5-k.A.length<gl('B')||gl('B')+5-k.B.length<gl('A')){done=true;break}
    }
    const a=gl('A'),b=gl('B');if(a===b||(a>b?'A':'B')!==winner)continue;
    return{first,kicks:k,score:[Math.max(a,b),Math.min(a,b)]};
  }
  const k={A:[true,true,true,true,true],B:[true,true,true,true,false]};if(winner==='B')[k.A,k.B]=[k.B,k.A];
  return{first:'A',kicks:k,score:[5,4]};
}
function pensDotsHTML(r,live,lr){
  if(!r.pens||!r.pens.kicks)return'';const[L,Rr]=lr||LR();
  const row=t=>`<div class="pn-row t${t}"><b>${esc(G.names[t])}</b><span class="pn-dots">${[0,1,2,3,4].map(i=>{const v=r.pens.kicks[t][i];return`<i class="${live||v===undefined?'':v?'g':'m'}" data-k="${t}${i}"></i>`}).join('')}</span><em data-pc="${t}">${live?0:r.pens.kicks[t].filter(Boolean).length}</em></div>`;
  return`<div class="pens">${row(L)}${row(Rr)}</div>`;
}
async function matchShow(r){
  if(G.fast)return;
  // online: iki oyuncu da ayni goruntuyu izler (A hep solda, soldan saga hucum eder)
  const[L,Rr]=G.online?['A','B']:LR();const TT={A:r.TA,B:r.TB},PW={A:r.pA,B:1-r.pA};
  const d=document.createElement('div');d.className='mshow';
  const team=t=>`<div class="ms-team t${t}">${armaSVG(G.arms&&G.arms[t],46,G.names[t])}<div><b>${esc(G.names[t])}${G.online&&t===G.me?` <small>(${T('sen')})</small>`:''}</b><span><i class="sw"></i>${T('{n} puan',{n:fmt(TT[t].total)})}</span></div></div>`;
  d.innerHTML=`<div class="ms-box">
    <div class="ms-top"><span class="ms-live"><i></i>${T('CANLI')}</span><button class="ghost sm" id="msSkip">${T('Atla')}</button></div>
    <div class="ms-head">${team(L)}<div class="ms-board"><span class="ms-score"><span id="msL">0</span> – <span id="msR">0</span></span><span class="ms-clock" id="msClock">0'</span></div>${team(Rr)}</div>
    <div class="ms-main">
      <div class="ms-pitch"><canvas id="msPitch" role="img" aria-label="${T('2D maç görünümü')}"></canvas><div class="ms-kick" id="msKick"></div></div>
      <div class="ms-ev" id="msEv"></div>
      <div class="ms-wp"><span class="label" style="color:#c9bfa6">${T('Kazanma şansı')}</span><div class="bar"><i class="t${L}" id="wpL" style="width:50%">${pct(50)}</i><i class="t${Rr}" id="wpR" style="width:50%">${pct(50)}</i></div></div>
    </div>
    <div class="ms-time"><div class="ms-line" id="msLine"><i id="msProg"></i></div><div class="ms-ticks" id="msTicks"><span>0'</span><span>45'</span><span>90'</span></div></div>
  </div>`;
  document.body.appendChild(d);
  let skip=false;const $=id=>d.querySelector('#'+id);
  $('msSkip').onclick=()=>{skip=true};
  // sekme arka plandayken de mac ilerlesin: cizim karesi gelmezse zamanlayici
  const frame=()=>new Promise(res=>{let f=0;const go=()=>{if(!f){f=1;clearTimeout(to);res()}};const to=setTimeout(go,120);requestAnimationFrame(go)});
  const lab=x=>x<1?'<1':x>99?'>99':x;
  const setWP=v=>{$('wpL').style.width=v+'%';$('wpR').style.width=(100-v)+'%';$('wpL').textContent=pct(lab(v));$('wpR').textContent=pct(lab(100-v))};
  const M=new Match2D(r,L),V=new Pitch2D($('msPitch'),L),tl=M.tl,target=Math.round(PW[L]*100);
  const sc={A:0,B:0},clock=$('msClock'),prog=$('msProg'),list=$('msEv'),line=$('msLine'),kick=$('msKick');let D=90,gol=null,golT=0;
  const toET=()=>{if(D===120)return;D=120;$('msTicks').innerHTML="<span>0'</span><span>45'</span><span>90'</span><span>120'</span>";$('msTicks').classList.add('et');line.querySelectorAll('.mk').forEach(x=>x.style.left=(x.dataset.m/D*100)+'%')};
  const onGoal=(e,t)=>{sc[e.side]++;$('msL').textContent=sc[L];$('msR').textContent=sc[Rr];
    const box=d.querySelector('.ms-score');box.classList.remove('bump');void box.offsetWidth;box.classList.add('bump');
    const m=e.et?e.min:Math.min(90,e.min);
    line.insertAdjacentHTML('beforeend',`<span class="mk t${e.side}" data-m="${m}" style="left:${Math.min(100,m/D*100)}%;background:var(--team)"></span>`);
    if(gol)gol.remove();gol=document.createElement('span');gol.className='ms-gol';gol.textContent=T('GOL!');d.querySelector('.ms-pitch').appendChild(gol);golT=t+M2_GOAL-80;
    list.querySelectorAll('.e.new').forEach(x=>x.classList.remove('new'));
    list.insertAdjacentHTML('afterbegin',`<div class="e new t${e.side}"><i class="sw"></i><b>${evMin(e)}</b><span>${flag(e.scorer.nat)} ${esc(e.scorer.name)} ${e.assist?`<span class="as">(${esc(e.assist.name)})</span>`:''}</span></div>`);
    sfx('goal');haptic('goal')};
  // tek saat: her sey baslangictan gecen sureye bagli, yavas cihaz geri kalmaz
  const t0=performance.now();let ci=0,whis=false;
  while(!skip){
    const t=performance.now()-t0;
    if(t<M2_PRE){const k=Math.min(1,t/900),e=1-Math.pow(1-k,3);setWP(Math.round(50+(target-50)*e))}
    if(!whis&&t>=900){whis=true;setWP(target);kick.textContent=T('Başlama düdüğü');sfx('whistle')}
    while(ci<tl.cues.length&&tl.cues[ci].t<=t){const c=tl.cues[ci++];
      if(c.k==='goal')onGoal(c.e,c.t);
      else if(c.k==='et'){clock.textContent="90'";kick.textContent=T('Uzatmalar');sfx('whistle');toET();prog.style.width=(90/D*100)+'%'}
      else{const m=c.m,x=D===120;clock.textContent=x?(m>120?`120+${m-120}'`:`${m}'`):m>90?`90+${m-90}'`:`${m}'`;prog.style.width=Math.min(100,m/D*100)+'%';
        if(m===1||m===52||x&&(m===91||m===111))kick.textContent='';
        if(m===46){kick.textContent=T('İkinci yarı');sfx('whistle')}
        if(x&&m===106){kick.textContent=T('Uzatmanın ikinci yarısı');sfx('whistle')}}
    }
    if(gol&&t>=golT){gol.remove();gol=null}
    V.draw(M,M.advance(Math.min(t,tl.end)));
    if(t>=tl.end)break;
    await frame();
  }
  if(gol)gol.remove();setWP(target);
  let base=skip?performance.now():t0+tl.end;
  const until=async(ms,fn)=>{const s=base;base+=ms;while(!skip){const q=(performance.now()-s)/ms;if(fn)fn(Math.min(1,q));if(q>=1)break;await frame()}if(skip)base=performance.now()};
  const rest=async(ms,fn)=>{skip=false;base=performance.now();await until(ms,fn);skip=false};
  $('msL').textContent=r[L==='A'?'gA':'gB'];$('msR').textContent=r[L==='A'?'gB':'gA'];
  clock.textContent=r.et?T('UZ'):T('MS');prog.style.width='100%';if(r.et)toET();
  kick.textContent=r.et&&r.pens?T('Uzatmalar bitti · berabere'):r.et?T('Uzatmalar bitti'):T('Maç bitti');sfx('whistle');
  if(r.pens&&r.pens.kicks){
    const w=r.pens.side,P=r.pens,cnt={A:0,B:0};await until(930);
    kick.textContent='';d.classList.add('pn');
    list.innerHTML=`<span class="label" style="color:#c9bfa6">${T('Penaltılar')}</span>`+pensDotsHTML(r,true,[L,Rr]);
    const box=d.querySelector('.pens'),sec=other(P.first),R=m2Rand(m2Seed(r)^0x9E37);
    const order=t=>M.P.filter(p=>p.team===t&&!p.gk).sort((a,b)=>b.rel-a.rel||a.n-b.n);
    for(let i=0;i<5;i++)for(const t of[P.first,sec]){
      const v=P.kicks[t][i];if(v===undefined)continue;
      const k={side:t===L?0:1,p:order(t)[i],v,y:(R()<.5?-1:1)*(.6+R()*.4),q:0},dot=box.querySelector(`[data-k="${t}${i}"]`);
      if(!skip)dot.classList.add('cur');
      await until(740,q=>{k.q=q;V.pen(M,k)});
      dot.classList.remove('cur');dot.classList.add(v?'g':'m');
      if(v){cnt[t]++;box.querySelector(`[data-pc="${t}"]`).textContent=cnt[t]}
      if(!skip){sfx(v?'goal':'save');haptic(v?'goal':'light')}
      k.q=1;if(!skip)V.pen(M,k);await until(v?680:830,()=>V.pen(M,k));
    }
    kick.innerHTML=T('Penaltılar · {n} {a}-{b}',{n:esc(G.names[w]),a:P.score[0],b:P.score[1]});
    if(!skip){burstAt(box.querySelector('.pn-row.t'+w));sfx('stamp')}
    await rest(1800);
  }else await rest(1000);
  d.classList.add('out');await sleep(280);d.remove();
}
function burstAt(el){
  if(!el||REDUCED)return;const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  const C=['#f1c232','#c8322b','#fbf6ea','#e2b33c','#1d2a4d'];
  for(let i=0;i<26;i++){const p=document.createElement('i');p.className='burst';const a=Math.random()*Math.PI*2,dist=60+Math.random()*90;
    p.style.cssText=`left:${cx}px;top:${cy}px;background:${C[i%C.length]};--dx:${Math.cos(a)*dist}px;--dy:${Math.sin(a)*dist}px;--rot:${Math.random()*720-360}deg`;
    document.body.appendChild(p);setTimeout(()=>p.remove(),1200)}
}
function confetti(){
  if(REDUCED)return;const w=document.createElement('div');w.className='confetti';w.setAttribute('aria-hidden','true');
  const C=['#c8322b','#e2b33c','#1d2a4d','#fbf6ea','#6fc4b8','#e8704f'];
  for(let i=0;i<90;i++){const p=document.createElement('i');p.style.cssText=`left:${Math.random()*100}%;background:${C[i%C.length]};--d:${2.2+Math.random()*1.8}s;--dl:${Math.random()*.8}s;--dx:${Math.random()*160-80}px;--rot:${Math.random()*900}deg`;w.appendChild(p)}
  document.body.appendChild(w);setTimeout(()=>w.remove(),5200);
}

/* ================== TURNUVA ================== */
const STAGES=[T('Çeyrek Final'),T('Yarı Final'),T('Final')];
const STAGES_T=()=>STAGES;
const STAGE_DIFF=['normal','normal','zor'];
function tourRecord(){
  const r=G.result,me=G.me;const S=TOUR.stats;
  const add=(o,k,f)=>{o[k]=(o[k]||0)+1;S.flag[k]=f};
  r.events.forEach(e=>{add(S.g,e.scorer.name,e.scorer.nat);if(e.assist)add(S.a,e.assist.name,e.assist.nat)});
  for(const[t,lu,conc]of[['A',r.LA,r.gB],['B',r.LB,r.gA]]){
    add(S.m,G.mgr[t].name,G.mgr[t].nat);
    lu.forEach(([c,s])=>{if(conc===0&&BACKLINE.has(s))add(S.cs,c.name,c.nat);if(c.id===G.capId[t])add(S.cap,c.name,c.nat)});
  }
  TOUR.res[TOUR.stage]=r.winner===me?'won':'lost';
  if(r.winner!==me||TOUR.stage===STAGES.length-1)TOUR.over=true;
  tourAfterMatch();
}

/* ================== CIZIM ================== */
// reyting kademeleri: 95-99, 90-94, 85-89, 80-84 (ana mevki); 70-79, 55-69, 40-54 yalniz mevki disinda
function tierCls(v){return v>=95?'t50':v>=90?'t45':v>=85?'t40':v>=80?'t35':v>=70?'t30':v>=55?'tmd':'tlo'}
function posChips(c,cls=''){
  const n=c.pos.length;
  return`<div class="poss n${n} ${cls}">${c.pos.map((p,k)=>`<span class="${k===0?'main':''}">${p}</span>`).join('')}</div>`;
}
function cardName(n){const p=n.trim().split(/\s+/);if(p.length<2)return n;return p[0][0]+'. '+p.slice(1).join(' ')}
/* retro albüm karti: o.size s|m|l, o.cls ek siniflar, o.attrs, o.extra (ic katman) */
const NF_CACHE={};let NF_CTX=null;
function nameFit(n){
  const k=n.toUpperCase();if(NF_CACHE[k])return NF_CACHE[k];
  const ready=!document.fonts||document.fonts.check('100px "Alfa Slab One"');
  let mw;
  if(ready){NF_CTX=NF_CTX||document.createElement('canvas').getContext('2d');NF_CTX.font='100px "Alfa Slab One"';mw=t=>NF_CTX.measureText(t).width}
  else mw=t=>t.length*95;
  const parts=k.split(/(?<=-)|\s+/).filter(Boolean),sp=mw(' ');
  const lines=C=>{let n=1,cur=0;for(const p of parts){const w=mw(p),add=cur?(cur+(/-$/.test(prevP)?0:sp)+w):w;prevP=p;if(add<=C)cur=add;else{n++;cur=w;if(w>C)return 9}}return n};
  let prevP='',v=.13;
  while(v>.05){prevP='';if(lines(69/v)<=2)break;v-=.004}
  v=v.toFixed(4);
  if(ready)NF_CACHE[k]=v;return v;
}
function rcHTML(c,o={}){
  const tc=tierCls(c.r),nm=c.name.length>20?cardName(c.name):c.name;
  const tag=o.tag||'div';
  return`<${tag} class="rc ${o.size||'m'} ${tc} ${o.cls||''}" ${o.attrs||''} style="${o.style||''}" title="${esc(c.name)} · ${esc(natName(c.nat))} · ${esc(lgName(c.lg))} ${ERA[c.era]}">
    <div class="rc-in">
      <div class="rc-band"><span>${ERA_UP[c.era]}</span><i class="sp"></i>${lgFlag(c.lg)}<span>${lgAbbr(c.lg)}</span></div>
      <div class="rc-body">
        <div class="rc-top"><div class="rc-val"><span class="rc-num ol">${c.r}</span></div>
          <div class="rc-pos">${c.pos.map((p,i)=>`<span class="${i?'':'p1'}">${p}</span>`).join('')}</div></div>
        <div class="rc-nm ol" style="--nf:${nameFit(nm)}">${esc(nm)}</div>
      </div>
      <div class="rc-foot">${flag(c.nat)}<span>${esc(natName(c.nat))}</span></div>
    </div>${o.extra||''}</${tag}>`;
}
function cardHTML(c,o={}){return rcHTML(c,{size:o.size||'m',cls:'static',style:o.style})}
/* masa karti: kart + altinda mevki/kimya bilgisi */
function rowHTML(c,o={}){
  const tk=o.taken,dis=o.disabled||!!tk,sel=o.sel,e=o.eval;
  let fit='';
  if(e){
    if(e.fits)fit=`<span class="ok">✓ ${e.slot} ${e.gain}</span>`;
    else if(e.near)fit=`<span class="nr">≈ ${e.slot} ${e.gain} (−${NEAR_OFF})</span>`;
    else if(e.slot==='GK')fit=`<span class="h">${T('Kalede')} ${e.gain}</span>`;
    else fit=`<span class="h">✕ ${e.slot} ${e.gain}</span>`;
    const kn={nat:'uyruk',lg:'lig',era:'era'},cht=Object.keys(kn).filter(k=>e[k]>0).map(k=>T(kn[k])+' +'+e[k]).join(' · ');
    if(e.chem>0)fit+=`<span class="k" title="${cht}">+${e.chem} ${T('kimya')}</span>`;
    else if(e.step)fit+=`<span class="k st" title="${T('{n} kişi olunca +1 kimya',{n:e.step.to})}">${T(kn[e.step.k])} ${e.step.n}/${e.step.to}</span>`;
  }else if(o.offMsg)fit=`<span class="w">${o.offMsg}</span>`;
  const stamp=tk?`<span class="stamp">${T('ALINDI')}<small>${esc(shortName(G.names[tk]))}</small></span>`:'';
  const cap=o.cap?`<span class="capb" title="${T('Kaptan adayı')}">C</span>`:'';
  const cls=[o.deal>=0?'deal':'',o.deal>=0&&c.r>=95?'legend-in':'',dis?'dis':'',tk?'taken':'',o.off?'off':'',sel?'sel':''].join(' ');
  const attrs=`role="button" tabindex="${dis?-1:0}" aria-disabled="${dis}" aria-pressed="${!!sel}" data-act="card" data-id="${c.id}"`;
  return`<div class="tile ${o.taken?'gone':o.off?'off':''}">${rcHTML(c,{size:'m',cls,attrs,style:o.deal>=0?`--i:${o.deal}`:'',extra:stamp+cap})}<div class="fitln">${fit}</div></div>`;
}
function shortName(n){return n.length>14?n.split(' ')[0]:n}
const DIE_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.5" cy="8.5" r="1.3" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/></svg>';
const MIDWING=new Set([]);
function slotXY(fm){
  if(DB.fmxy&&DB.fmxy[fm])return DB.fmxy[fm].map(([x,y])=>[x,y]);
  const slots=DB.fms[fm];
  const Y={GK:91,RB:71,CB:74.5,LB:71,RBW:59,LBW:59,CDM:57.5,RM:43,CM:45,LM:43,CAM:28.5,RW:14,ST:10,LW:14};
  const SIDE={RB:85,LB:15,RBW:87,LBW:13,RM:85,LM:15,RW:81,LW:19};
  const cnt=countBy(slots.map(s=>({s})),'s'),idx={};
  return slots.map(s=>{
    const mid=(s==='RW'||s==='LW')&&MIDWING.has(fm);
    if(SIDE[s])return[mid?(s==='RW'?84:16):SIDE[s],mid?43:Y[s]];if(s==='GK')return[50,Y.GK];
    const n=cnt[s],i=(idx[s]=(idx[s]??-1)+1),gap=s==='CB'?23:26;return[50+(i-(n-1)/2)*gap,Y[s]];
  });
}
/* uzun isimde yazi kuculur, yine de sigmazsa ikinci satira gecer: lig ve donem satiri her zaman gorunur */
function nmK(n){   // isim (+bayrak) saha genisliginin ~%29'una tek satirda sigsin: font = min(11px, k*cqw)
  const key='k|'+n;if(NF_CACHE[key])return NF_CACHE[key];
  const ready=!document.fonts||document.fonts.check('700 100px "Work Sans"');
  NF_CTX=NF_CTX||document.createElement('canvas').getContext('2d');NF_CTX.font='700 100px "Work Sans"';
  const W=(ready?NF_CTX.measureText(n).width:n.length*62)+150,k=(2850/W).toFixed(2);
  if(ready)NF_CACHE[key]=k;return k;
}
function nmKL(n){   // telefon listesi: isim kolonu ~%33 genislige tek satirda
  const key='kl|'+n;if(NF_CACHE[key])return NF_CACHE[key];
  const ready=!document.fonts||document.fonts.check('700 100px "Work Sans"');
  NF_CTX=NF_CTX||document.createElement('canvas').getContext('2d');NF_CTX.font='700 100px "Work Sans"';
  const W=(ready?NF_CTX.measureText(n).width:n.length*62)+8,k=(100/W).toFixed(4);
  if(ready)NF_CACHE[key]=k;return k;
}
function lastName(n){const p=n.split(' ');return p.length>1&&n.length>11?p.slice(1).join(' '):n}
function natural(c,s){return s==='GK'?isGK(c):c.pos.includes(s)}
/* saha: mode 'place' (secili karti koy), 'arrange' (yer degistir), '' (sadece goster) */
/* telefon (yatay) icin dizilis listesi: 11 satir, mevki · kart rengi + yildiz · bayrak · isim · lig-donem */
function pitchListHTML(t,mode){
  const fm=G.fm[t];if(!fm)return'';
  const slots=DB.fms[fm],lu=G.lineup[t]||lineupOf(t);
  const pickC=mode==='place'&&G.pickSel?G.table.find(x=>x.id===G.pickSel):null;
  const asel=mode==='arrange'?G.asel[t]:null,selC=asel!==null&&asel!==undefined?lu[asel]:null;
  return`<div class="plist ${pickC?'placing':''}">${slots.map((s,i)=>{
    const c=lu[i];
    if(!c){
      if(pickC){
        const good=natural(pickC,s),nr=nearPos(pickC,s),[v]=eff(pickC,s),armed=G.oopArm==='s'+i;
        const cls=good?'good':nr?'near':'bad',lbl=good?T('Buraya koy'):nr?T('yakın')+' · −'+NEAR_OFF:(armed?T('Emin misin?'):(s==='GK'?T('kale'):T('uzak'))+' · '+v);
        return`<button class="pl-row empty tgt ${cls} ${armed?'armed':''}" data-act="put" data-i="${i}"><span class="pl-pos">${s}</span><span class="pl-tg">${good||nr?v+' · ':''}${lbl}</span></button>`;
      }
      return`<div class="pl-row empty"><span class="pl-pos">${s}</span><span class="pl-nm muted">—</span></div>`;
    }
    const[ev]=eff(c,s),half=ev<c.r,tag=mode==='arrange'?'button':'div';
    const can=selC&&i!==asel&&natural(selC,s),cnr=selC&&i!==asel&&!can&&nearPos(selC,s);
    const act=mode==='arrange'?`data-act="slot" data-t="${t}" data-i="${i}"`:`data-act="peek" data-id="${c.id}" data-ev="${ev}" data-s="${s}"`;
    const nm=lastName(c.name);
    return`<${tag} class="pl-row full ${tierCls(ev)} ${half?'hv':''} ${asel===i?'sel':''} ${can?'canplay':''} ${cnr?'cannear':''}" ${act}><span class="pl-pos">${s}</span>${flag(c.nat)}<span class="pl-nm ol" style="--k:${nmKL(nm)}">${esc(nm)}</span>${c.id===G.capId[t]?'<b class="pl-c">C</b>':''}<span class="pl-el">${lgFlag(c.lg)}${lgAbbr(c.lg)} ${ERA_SHORT[c.era]}</span></${tag}>`;
  }).join('')}</div>`;
}
function pitchHTML(t,{size='',mode=''}={}){
  const fm=G.fm[t];if(!fm)return'';
  const slots=DB.fms[fm],xy=slotXY(fm),lu=G.lineup[t]||lineupOf(t);
  const pickC=mode==='place'&&G.pickSel?G.table.find(x=>x.id===G.pickSel):null;
  const asel=mode==='arrange'?G.asel[t]:null;
  const selC=asel!==null&&asel!==undefined?lu[asel]:null;
  return`<div class="pitch ${size} ${pickC?'placing':''}"><span class="hw"></span><span class="circ"></span>${slots.map((s,i)=>{
    const c=lu[i];const[x,y]=xy[i];const pos=`left:${x}%;top:${y}%;--sx:${x};--sy:${y}`;
    if(!c){
      if(pickC){
        const good=natural(pickC,s),nr=nearPos(pickC,s),[v]=eff(pickC,s),armed=G.oopArm==='s'+i;
        const cls=good?'good':nr?'near':'bad',lbl=good?v:nr?v:(armed?T('Emin<br>misin?'):(s==='GK'?T('kale'):T('uzak')));
        return`<button class="slot empty tgt ${cls} ${armed?'armed':''}" style="${pos}" data-act="put" data-i="${i}" title="${esc(pickC.name)} → ${s}">
          <span class="sp">${s}${good?'':nr?' · '+T('yakın'):' · '+v}</span><span class="disc">${lbl}</span></button>`;
      }
      return`<div class="slot empty" style="${pos}"><span class="disc">${s}</span></div>`;
    }
    const[ev]=eff(c,s);const half=ev<c.r;
    const tag=mode==='arrange'?'button':'div';
    const can=selC&&i!==asel&&natural(selC,s),cnr=selC&&i!==asel&&!can&&nearPos(selC,s);
    const fresh=G.lastPut&&G.lastPut.id===c.id&&performance.now()-G.lastPut.at<1300;
    return`<${tag} class="slot ${fresh?'pop':''} ${c.id===G.capId[t]?'capt':''} ${asel===i?'sel':''} ${can?'canplay':''} ${cnr?'cannear':''}" style="${pos}" ${mode==='arrange'?`data-act="slot" data-t="${t}" data-i="${i}"`:`data-act="peek" data-id="${c.id}" data-ev="${ev}" data-s="${s}"`} title="${esc(c.name)} — ${s}">
      <span class="sp">${s}</span><span class="disc ${tierCls(ev)} ${half?'hv':''}"><span class="v">${ev}</span>${c.id===G.capId[t]?'<span class="cb" title="Kaptan">C</span>':''}</span><span class="sn"><span class="nm" style="--k:${nmK(lastName(c.name))}">${flag(c.nat)} ${esc(lastName(c.name))}</span><em>${lgAbbr(c.lg)} ${ERA_SHORT[c.era]}</em></span></${tag}>`;
  }).join('')}</div>`;
}
function peekCard(el){
  const c=XI.flat().find(x=>x.id===el.dataset.id);if(!c)return;
  document.querySelectorAll('.peek').forEach(x=>x.remove());
  const ev=+el.dataset.ev,s=el.dataset.s,d=document.createElement('div');d.className='peek';
  d.innerHTML=`<div class="pk">${rcHTML(c,{size:'l',cls:'static'})}<span class="lbl">${s} · ${ev}${ev<c.r?` (−${c.r-ev})`:''}</span></div>`;
  document.body.appendChild(d);sfx('tick');
}
function miniPitch(fm){
  const xy=slotXY(fm);
  return`<div class="pitch mini"><span class="hw"></span><span class="circ"></span>${xy.map(([x,y])=>`<div class="slot" style="left:${x}%;top:${y}%"><span class="disc"></span></div>`).join('')}</div>`;
}
function teamHTML(t,pos='L'){
  const TT=totals(t);const on=G.screen==='game'&&G.turn===t&&G.ui.kind!=='wait'&&G.ui.kind!=='arrange';
  const pips=Array.from({length:DICE},(_,i)=>`<span class="pip ${i<G.dice[t]?'full':''}"></span>`).join('');
  const cap=G.capNat[t]?`<span title="${T('Kaptanın uyruğu, ligi ve erası')}">C ${flag(G.capNat[t])} ${G.capLg&&G.capLg[t]?lgAbbr(G.capLg[t])+' ':''}${G.capEra&&G.capEra[t]?ERA_SHORT[G.capEra[t]]:''}</span>`:'';
  return`<div class="team ${pos} t${t} ${on?'on':''}">
    ${armaSVG(G.arms&&G.arms[t],30,G.names[t])}
    <span class="tot" title="${T('Puan = ortalama + kimya')}">${fmt(TT.total)}</span>
    <div class="who"><span class="nm">${esc(G.names[t])}${G.human[t]&&!(G.human.A&&G.human.B)?` <small>(${T('sen')})</small>`:''}</span>
    <span class="sub"><span class="pips" title="${T('Kalan zar')}">${pips}</span><span class="fmn">${fmN(G.fm[t])||T('formasyon yok')}</span><span>${G.sq[t].length}/11</span>${cap}</span><span class="split"><b>${TT.avg}</b> ${T('ortalama')} + <b class="k">${fmt(TT.chem)}</b> ${T('kimya')}</span></div>
  </div>`;
}
function roundTag(){return G.round===1?T('Kaptan turu'):G.round===HIDDEN_ROUND?T('Gizli tur'):G.round===ROUNDS?T('Son tur'):T('İlk: {n}',{n:shortName(G.names[SEQ[G.round]]||'')})}
function boardHTML(){
  let rd,tag='';
  if(G.phase==='penalty'||G.phase==='rps'){rd='—';tag=T('Taş · Kağıt · Makas')}
  else if(G.phase==='formation'){rd='—';tag=T('Formasyon')}
  else if(G.phase==='manager'){rd=T('TD');tag=T('Teknik direktör')}
  else if(G.phase==='arrange'){rd='11';tag=T('Diziliş')}
  else{rd=`${G.round}<small>/11</small>`;tag=roundTag()}
  const[L,Rr]=LR();
  const combo=(G.phase==='draft'||G.phase==='hidden')&&G.j!=null?`<span class="combo">${ERA[XIM[G.j].era]} ${lgChip(XIM[G.j].orig)}</span>`:'';
  const tools=soundTools();
  return`<div class="board">${teamHTML(L,'L')}<div class="mid"><span class="rd">${rd}</span>${combo}<span class="tag">${esc(tag)}</span>${tools}</div>${teamHTML(Rr,'R')}</div>`;
}
function soundTools(){
  return`<span class="mtools"><button class="mt ${PROFILE.sfx?'':'off'}" data-act="sfx" aria-pressed="${PROFILE.sfx}" aria-label="${T('Efekt sesleri')}" title="${T('Efekt sesleri')}">${PROFILE.sfx?ICON.sound:ICON.mute}</button><button class="mt ${PROFILE.music?'':'off'}" data-act="music" aria-pressed="${PROFILE.music}" aria-label="${T('Müzik')}" title="${T('Müzik')}">${PROFILE.music?ICON.music:ICON.musicoff}</button>${emoteBtn()}</span>`;
}
function promptHTML(){
  const u=G.ui,t=u.t||G.turn;const nm=esc(G.names[t]||'');
  let txt='';
  if(u.kind==='ai')txt=`<span class="think">${T('{n} düşünüyor…',{n:nm})}</span>`;
  else if(u.kind==='pick'||u.kind==='hidden'){
    txt=G.pickSel?`${T('{n}: sahada yerine dokun',{n:nm})}<span class="lg"><i class="g">${T('Yeşil tam')}</i><i class="o">${T('Turuncu −6')}</i><i class="r">${T('Kırmızı −30')}</i></span>`:T('{n}: kart seç → sahaya koy',{n:nm});
  }
  else if(u.kind==='formation')txt=u.ctx.second?T('{n}: {x} gitti, kalandan seç',{n:nm,x:`<b>${esc(G.fexcl||'')}</b>`}):T('{n}: formasyonunu seç',{n:nm});
  else if(u.kind==='manager')txt=u.ctx.second?T('{n}: {x} gitti, kalandan seç',{n:nm,x:`<b>${esc(G.mexcl?G.mexcl.name:'')}</b>`}):T('{n}: teknik direktörünü seç',{n:nm});
  else if(u.kind==='rps')txt=T('{n}: taş mı, kağıt mı, makas mı?',{n:nm});
  else if(u.kind==='pshot')txt=T('{n}: şutunu nereye atacaksın?',{n:nm});
  else if(u.kind==='pdive')txt=T('{n}: kaleci olarak nereye atlayacaksın?',{n:nm});
  else if(u.kind==='arrange')txt=T('Oyuncuya dokun → yer değiştir · bitince Hazırım');
  else txt=G.revealing?`<span class="think">${T('Masa hazırlanıyor…')}</span>`:'<span class="think">…</span>';
  const timer=u.kind&&!['ai','wait'].includes(u.kind)?`<div class="timer t${t}"><i></i></div>`:'';
  let pd='';
  if(u.kind==='pick'&&G.human[t]&&!G.revealing){const die=(k,l)=>{const ok=diceAllowed(t,k,u.ctx),tip=ok?l:l+' · '+diceWhy(t,k,u.ctx);return`<button class="wdie ${ok?'':'off'}" data-act="dice" data-kind="${k}" ${ok?'':'aria-disabled="true"'} aria-label="${tip}" title="${tip}">${DIE_SVG}</button>`};
    pd=`<span class="pdice">${die('era',T('Dönemi çevir'))}${die('league',T('Ligi çevir'))}${die('shuffle',T('Masayı karıştır'))}</span>`}
  const prd=(G.phase==='draft'||G.phase==='hidden')?`<b class="prd" title="${esc(roundTag())}">${G.round}/11</b>`:'';
  return`<div class="prompt t${t}"><span class="dot"></span>${prd}<span class="ptx">${txt}</span>${pd}</div>${timer}`;
}
function reqBar(label){
  const u=G.ui,t=u.t;if(!G.human[t]||!u.ctx||u.ctx.again)return'';
  const can=canReroll(t);
  const note=G.dice[t]<=0?T('Zar kalmadı'):T('1 zar · dört seçenek de yenilenir');
  return`<div class="dicebar"><button class="die" data-act="req" ${can?'':'disabled'}>${DIE_SVG}${label}</button><span class="note">${note}</span></div>`;
}
function feedHTML(){return G.feed.length?`<div class="feed">${G.feed.map(f=>`<div class="t${f.t}"><b class="t">${esc(shortName(G.names[f.t]))}</b> ${f.html}</div>`).join('')}</div>`:''}
function mstrip(){return`<div class="mstrip"><span class="label">${T('Direktör adayları')}</span>${G.mgrOffer.map(m=>{const o=mgrOwner(m);return`<span class="m ${o?'gone':''}" title="${o?esc(T('{n} kadrosunda oyuncu — aday düşer',{n:G.names[o]})):''}">${flag(m.nat)}${esc(m.name)}</span>`}).join('')}</div>`}
function lockNotes(){return['A','B'].filter(x=>G.locked&&G.locked[x]).map(x=>`<span class="lock t${x}">${esc(T('{n} kilitledi',{n:shortName(G.names[x])}))}</span>`).join('')}
function special(){return G.phase==='draft'||G.phase==='hidden'?(G.round===1?'capround':G.phase==='hidden'?'secret':''):''}
function lgLine(id){return`${lgChip(id)}${esc(lgName(id))}`}
/* ust bolum: carklar (draft) ya da asama basligi */
function topHTML(){
  const head=(h,s)=>`<div class="wheels phead" style="justify-content:space-between;align-items:center"><span style="font-family:var(--f-disp);font-size:24px">${h}</span><span class="label">${s}</span></div>`;
  if(G.phase==='penalty'||G.phase==='rps')return head(T('Taş · Kağıt · Makas'),T('Kazanan formasyonu ve kaptan turunu ilk seçer'));
  if(G.phase==='formation')return head(T('Formasyon'),T('Dört seçenek · önce {n} seçer',{n:esc(G.names.A)}));
  if(G.phase==='manager')return head(T('Teknik direktör'),T('Dört aday · önce {n} seçer',{n:esc(G.names.B)}));
  if(G.phase==='arrange')return head(T('Diziliş'),T('İki taraf da hazır olunca maç başlar'));
  if(G.j===null||G.j===undefined)return'';
  const m=XIM[G.j],u=G.ui,t=u.t;
  const mine=u.kind==='pick'&&G.human[t]&&!G.revealing;
  const die=(k,label)=>{const ok=mine&&diceAllowed(t,k,u.ctx),tip=ok||!mine?label:label+' · '+diceWhy(t,k,u.ctx);return`<button class="wdie t${t} ${ok?'':'off'}" data-act="dice" data-kind="${k}" ${ok?'':mine?'aria-disabled="true"':'disabled'} aria-label="${tip}" title="${tip}">${DIE_SVG}<span>${label}</span></button>`};
  const eraT=ERA[m.era],lgT=lgLine(m.orig);
  const stat=(id,label,html,cls)=>`<div class="reelbox"><span class="label">${label}</span><div class="reel ${cls}" id="${id}"><div class="strip"><div class="ri">${html}</div></div></div></div>`;
  let era,lg;
  const R=G.revealing;
  if(R){
    const eraItems=Object.values(ERA),lgItems=LG_FAMILIES.map(l=>lgLine(l));
    era=R.mode==='league'?stat('reelEra',T('Dönem'),eraT,'era'):reelHTML('reelEra',T('Dönem'),eraItems,eraT,'era');
    lg=R.mode==='era'?stat('reelLg',T('Lig'),lgT,'lg'):reelHTML('reelLg',T('Lig'),lgItems,lgT,'lg');
  }else{era=stat('reelEra',T('Dönem'),eraT,'era');lg=stat('reelLg',T('Lig'),lgT,'lg')}
  const sp=special();
  const seal=sp==='secret'?`<span class="seal">${T('GİZLİ')}</span>`:sp==='capround'?`<span class="seal gold">${T('KAPTAN')}</span>`:'';
  const shuffleNote=u.ctx&&u.ctx.used&&u.ctx.used.has&&u.ctx.used.has('shuffle:'+G.j)?`<span class="note">${T('Bu XI karıştırıldı')}</span>`:'';
  return`<div class="wheels ${sp}" ${R?'data-act="skip"':''}>${seal}
    <div class="wrow"><div class="wpair">${die('era',T('Dönemi çevir'))}${era}</div><span class="x">×</span><div class="wpair">${lg}${die('league',T('Ligi çevir'))}</div></div>
    <div class="wsub">${R?`<span class="label">${T('Atlamak için dokun')}</span>`:`${die('shuffle',T('Masayı karıştır'))}${shuffleNote}${mine&&G.dice[t]<=0?`<span class="note">${T('Zarın kalmadı')}</span>`:''}${mine&&G.dice[t]>0?['era','league'].filter(k=>!diceAllowed(t,k,u.ctx)).map(k=>`<span class="note">${diceWhy(t,k,u.ctx)}</span>`).join(''):''}`}</div>
    <span class="wtools">${soundTools()}</span>
  </div>`;
}
/* orta sutun */
function midHTML(){
  const u=G.ui,t=u.t||G.turn;const humanTurn=G.human[t]&&u.kind!=='ai'&&u.kind!=='wait';
  if(G.phase==='rps'){
    if(!(humanTurn&&u.kind==='rps'))return`${promptHTML()}<div class="tablewait">${T('Rakip seçiyor…')}</div>`;
    return`${promptHTML()}
      <div class="pstep"><b>${G.rps&&G.rps.rd>1?T('{n}. tur',{n:G.rps.rd}):T('Taş · Kağıt · Makas')}</b><span>${T('Taş makası, makas kağıdı, kağıt taşı yener')}</span></div>
      <div class="rps">${[0,1,2].map(z=>`<button class="rbtn ${G.penSel===z?'sel':''}" data-act="pz" data-z="${z}"><span class="ri">${RPS_ICON[z]}</span><b>${RPS_NAME()[z]}</b></button>`).join('')}</div>
      <div class="dicebar"><button class="go t${t}" data-act="plock" ${G.penSel==null?'disabled':''}>${T('Seçimi kilitle')}</button></div>`;
  }
  if(G.phase==='penalty'){
    if(!(humanTurn&&(u.kind==='pshot'||u.kind==='pdive')))return`${promptHTML()}<div class="tablewait">${T('Penaltılar hazırlanıyor…')}</div>`;
    const dive=u.kind==='pdive';
    return`${promptHTML()}
      <div class="pstep"><b>${G.pen&&G.pen.rd>1?T('{n}. tur',{n:G.pen.rd})+' · ':''}${dive?T('2/2 · Kaleci'):T('1/2 · Şut')}</b><span>${dive?T('Köşe: köşe + yanı + altı/üstü · Orta: bütün sıra · hep 3 bölme'):T('Kaleci 3 bölme kapatır · boşluğu bul')}</span></div>
      ${goalHTML({act:'pz',sel:dive?null:G.penSel,cover:dive?G.penSel:null})}
      <div class="dicebar"><button class="go t${t}" data-act="plock" ${G.penSel==null?'disabled':''}>${dive?T('Atlayışı kilitle'):T('Şutu kilitle')}</button></div>`;
  }
  if(G.phase==='formation'){
    return`${promptHTML()}<div class="choices fms">${G.fmOffer.map((f,k)=>{
      const ex=G.fexcl===f;
      return`<button class="choice ${G.dealFresh?'deal':''}" style="--i:${k}" data-act="fm" data-fm="${f}" ${humanTurn&&u.kind==='formation'&&!ex?'':'disabled'}>
        <h3>${fmN(f)}</h3>${miniPitch(f)}${ex?`<span class="val z">${esc(T('{n} aldı',{n:shortName(G.names.A)}))}</span>`:''}</button>`}).join('')}</div>
      ${humanTurn&&u.kind==='formation'?reqBar(T('Formasyonları yenile · 1 zar')):''}${mstrip()}`;
  }
  if(G.phase==='manager'){
    const sq=G.sq[t]||[];
    return`${promptHTML()}<div class="choices mgrs">${G.mgrOffer.map((m,k)=>{
      const v=G.human[t]?mgrValue(m,sq,t):null;const blocked=G.human[t]&&!v;const own=mgrOwner(m);const ex=G.mexcl===m;
      const can=humanTurn&&u.kind==='manager'&&!blocked&&!ex;
      return`<button class="choice ${G.dealFresh?'deal':''}" style="--i:${k}" data-act="mgr" data-id="${m.id}" ${can?'':'disabled'}>
        <span class="mn">${flag(m.nat)}${esc(m.name)}</span><p>${esc(m.cred)}</p>
        <span class="lgs">${m.leagues.map(l=>lgChip(l)).join('')}</span>
        ${v&&G.human[t]?`<span class="val ${v.total?'':'z'}">+${v.total} ${T('kimya')} <small>${T('uyruk')} ${v.nat} · ${T('lig')} ${v.lg}</small></span>`:''}
        ${blocked?`<span class="val z">${own===t?T('Kadronda oyuncu olarak var'):T('Rakibin kadrosunda oyuncu')}</span>`:''}${ex?`<span class="val z">${esc(T('{n} aldı',{n:shortName(G.names.B)}))}</span>`:''}
      </button>`}).join('')}</div>
      ${humanTurn&&u.kind==='manager'?reqBar(T('Adayları yenile · 1 zar')):''}${feedHTML()}`;
  }
  if(G.phase==='arrange'){
    const st=['A','B'].map(x=>`<div class="rdy t${x} ${G.ready&&G.ready[x]?'ok':''}"><b>${esc(G.names[x])}</b><span>${G.ready&&G.ready[x]?T('Hazır'):T('Düzenliyor…')}</span></div>`).join('');
    const mine=['A','B'].filter(x=>G.human[x]&&!(G.ready&&G.ready[x]));
    const btns=mine.length?`<div class="arrcta">${mine.map(x=>`<button class="ghost" data-act="reset" data-t="${x}">${T('En iyi diziliş')}</button><button class="go big t${x}" data-act="arrready" data-t="${x}">${mine.length>1?esc(shortName(G.names[x]))+': ':''}${T('Hazırım')}</button>`).join('')}</div>`:'';
    const[L0,R0]=LR();const pw=winProb(totals(L0),totals(R0));
    return`${promptHTML()}${btns}<div class="rdys">${st}</div><div class="wpbox">${wpBar(pw,L0,R0)}</div>`;
  }
  const sp=special();
  const head=`<div class="mhead ${sp}"><span class="label">${G.round===1?T('Kaptan turu · ilk aldığın oyuncu kaptanın olur'):G.round===HIDDEN_ROUND?T('Gizli tur · ikiniz aynı anda seçiyorsunuz'):G.round===ROUNDS?T('Son tur'):T('Tur {n} / 11',{n:G.round})}</span>${G.phase==='hidden'?lockNotes():''}</div>`;
  if(G.revealing)return`${head}${promptHTML()}<div class="tablewait">${T('Masa hazırlanıyor…')}</div>${mstrip()}`;
  let di=0;
  const canAct=humanTurn&&(u.kind==='pick'||u.kind==='hidden');
  const freeSet=G.fm[t]?new Set(DB.fms[G.fm[t]].filter((s,i)=>{const lu=G.lineup[t]||lineupOf(t);return!lu[i]})):null;
  const rows=G.table.map(c=>{
    const tk=G.taken.find(x=>x.card===c);
    if(tk)return rowHTML(c,{taken:tk.t});
    const deal=G.dealFresh?di++:-1;
    const dis=G.human[t]&&disabledFor(t,c);
    const ev=G.human[t]&&G.fm[t]&&!dis&&u.kind!=='ai'?evalCard(t,c):null;
    const offMsg=G.excl===c?T('Rakibe gitti'):(dis?T('İkinci kaleci alınamaz'):'');
    return rowHTML(c,{disabled:!canAct||dis,off:dis,eval:ev,offMsg,deal,canSel:canAct&&!dis,sel:canAct&&G.pickSel===c.id,cap:G.round===1&&canAct,free:ev?freeSet:null});
  }).join('');
  return`${head}${promptHTML()}<div class="tablecol car t${t} ${sp}"><i class="cpad"></i>${rows}<i class="cpad"></i></div><div class="ccount"></div>
    ${humanTurn&&u.kind==='hidden'?reqBar(T('Masayı karıştır · 1 zar')):''}${mstrip()}`;
}
/* yan panel: bir takimin sahasi */
function sideHTML(t,opt={}){
  const TT=totals(t),u=G.ui||{};
  let mode='';
  if(!opt.static){
    if((u.kind==='pick'||u.kind==='hidden')&&u.t===t&&G.human[t])mode='place';
    if(u.kind==='arrange'&&G.human[t]&&!(G.ready&&G.ready[t]))mode='arrange';
  }
  const arr=!opt.static&&u.kind==='arrange'&&G.human[t];
  const turn=!opt.static&&G.screen==='game'&&G.turn===t&&u.kind&&u.kind!=='wait'&&u.kind!=='arrange';
  const spips=opt.static?'':`<span class="spips" title="${T('Kalan zar')}">${Array.from({length:DICE},(_,i)=>`<span class="pip ${i<G.dice[t]?'full':''}"></span>`).join('')}</span>`;
  return`<div class="sqd t${t} ${mode?'active':''} ${turn?'turn':''}" id="side${t}"><header><span class="tn">${armaSVG(G.arms&&G.arms[t],20,G.names[t])}<span>${esc(G.names[t])}</span></span>${spips}<span class="label">${fmN(G.fm[t])}${G.mgr[t]?' · '+esc(G.mgr[t].name):''}</span></header>
    ${G.fm[t]?pitchHTML(t,{mode}):'<div class="pitch"><span class="hw"></span><span class="circ"></span></div>'}${pitchListHTML(t,mode)}
    <div class="sumrow"><div class="st"><span>${T('Ortalama')}</span><b>${TT.avg}</b></div><i>+</i><div class="st k"><span>${T('Kimya')}</span><b>${TT.chem}</b></div><i>=</i><div class="st t"><span>${T('Puan')}</span><b>${fmt(TT.total)}</b></div></div>
    ${opt.static?`<div class="chemln">${linkTxt(TT)}</div>`:''}
    ${arr?`<div class="arrbar">${G.ready[t]?`<span class="okc">${T('Hazır')} ✓</span>`:`<button class="ghost" data-act="reset" data-t="${t}">${T('En iyi diziliş')}</button><button class="go t${t}" data-act="arrready" data-t="${t}">${T('Hazırım')}</button>`}</div>`:''}
  </div>`;
}
/* kimyanin dokumu: 42 bag = +8 kimya (uyruk 12 · kaptan 6 · ...) */
const rawTxt=x=>{const s=(x.raw/11).toFixed(2);return LANG==='tr'?s.replace('.',','):s};
/* kimyanin dokumu: esigi gecen gruplar, or. "Hollanda 5 +2 · La Liga 3 +1" */
function linkTxt(TT){
  const nm={nat:x=>flag(x),lg:x=>lgAbbr(x),era:x=>ERA_SHORT[x]},o=[];
  for(const k in nm)for(const x in TT.g[k]){const n=TT.g[k][x],v=chemLvl(n);if(v)o.push([v,`<span class="cg">${nm[k](x)} ${n} <b>+${v}</b></span>`])}
  return o.length?o.sort((a,b)=>b[0]-a[0]).map(x=>x[1]).join(' '):T('Aynı uyruk, lig ya da dönemden 3 kişi +1 kimya');
}
function squadHTML(t){return sideHTML(t,{static:true})}
function veilHTML(){
  if(!G.veil)return'';const t=G.veil.t;
  return`<div class="veil t${t}"><div class="box">${armaSVG(G.arms&&G.arms[t],56)}<span class="label">${T('Cihazı ver')}</span><h2>${esc(G.names[t])}</h2><p>${esc(G.veil.why)}</p><button class="cta" data-act="ready">${T('Hazırım')}</button></div></div>`;
}
function renderGame(){
  const[L,Rr]=LR();
  const drf=(G.phase==='draft'||G.phase==='hidden')&&G.j!=null;
  return`<div class="game ph-${G.phase} ${G.revealing?'rev':''} ${drf?'drf':''}">${boardHTML()}<div class="arena"><div class="atop">${topHTML()}</div>
    <div class="aside sideL">${sideHTML(L)}</div>
    <section class="midc ${special()}">${midHTML()}</section>
    <div class="aside sideR">${sideHTML(Rr)}</div></div></div>`+veilHTML();
}
function mvpOf(r){
  const sc={};r.events.forEach(e=>{sc[e.scorer.id]=(sc[e.scorer.id]||0)+3;if(e.assist)sc[e.assist.id]=(sc[e.assist.id]||0)+1});
  const all=[...r.LA,...r.LB].map(([c])=>c);
  let best=null,bv=-1;for(const c of all){const v=(sc[c.id]||0)*100+c.r;if(v>bv){bv=v;best=c}}
  const g=r.events.filter(e=>e.scorer.id===best.id).length,a=r.events.filter(e=>e.assist&&e.assist.id===best.id).length;
  return{c:best,g,a};
}
function renderResult(){
  const r=G.result,me=G.me;
  const vs=r.winner;const wn=G.names[vs];
  let verdict=r.pens?T('{n} penaltılarda {a}-{b} kazandı',{n:esc(wn),a:r.pens.score[0],b:r.pens.score[1]}):r.et?T('{n} uzatmalarda kazandı',{n:esc(wn)}):T('{n} kazandı',{n:esc(wn)});
  let stamp='',scls='';
  if(me){const won=vs===me;stamp=won?T('KAZANDIN'):T('KAYBETTİN');scls=won?'':'lost';
    verdict=r.pens?(won?T('Penaltılarda {a}-{b} kazandın',{a:r.pens.score[0],b:r.pens.score[1]}):T('Penaltılarda {a}-{b} kaybettin',{a:r.pens.score[0],b:r.pens.score[1]})):r.et?(won?T('Uzatmalarda kazandın'):T('Uzatmalarda kaybettin')):''}
  else stamp=T('{n} KAZANDI',{n:esc(wn).toLocaleUpperCase(LANG)});
  const [L,Rr]=LR();const PW={A:r.pA,B:1-r.pA};
  const rk=G.rank&&G.rank.r1!=null?`<p class="rankline">${T('Dereceli maç')} · ${rankBadge(G.rank.r1)} <b class="${G.rank.d>=0?'up':'dn'}">${G.rank.d>=0?'+':''}${G.rank.d}</b></p>`:'';
  const why=(r.decided==='upset'?`<b class="upset">${T('SÜRPRİZ!')}</b> ${T('Düşük puanlı takım kazandı')} · `:'')+(r.TA.total===r.TB.total?T('Puanlar eşit')+(r.TA.raw===r.TB.raw?'':' · '+T('küsurat {a} – {b}',{a:rawTxt(r[L==='A'?'TA':'TB']),b:rawTxt(r[Rr==='A'?'TA':'TB'])})):T('Fark {n} puan',{n:fmt(Math.abs(r.TA.total-r.TB.total))}))+wpBar(PW[L],L,Rr);
  const TT={A:r.TA,B:r.TB},cc=x=>x==='A'?'ca':'cb';
  const row=(lbl,k,cls='big')=>`<tr class="${cls}"><td>${lbl}</td><td class="${cc(L)}">${fmt(TT[L][k])}</td><td class="${cc(Rr)}">${fmt(TT[Rr][k])}</td></tr>`;
  const ev=r.events.map(e=>`<div class="ev t${e.side}"><span class="mn">${evMin(e)}</span><div><div class="who"><i class="sw"></i>${flag(e.scorer.nat)} ${esc(e.scorer.name)}</div>${e.assist?`<div class="as">${T('asist')}: ${esc(e.assist.name)}</div>`:`<div class="as">${T('bireysel')}</div>`}</div></div>`).join('')||`<p class="small">${T('Gol yok.')}</p>`;
  const mv=mvpOf(r);
  let tourBlock='',actions='';
  if(TOUR){
    tourBlock=isOnlineTour()?bracketHTML():`<div class="bracket">${STAGES.map((s,i)=>`<span class="${TOUR.res[i]||(i===TOUR.stage?'now':'')}">${s}</span>`).join('')}</div>`;
    if(TOUR.over){
      const S=TOUR.stats;
      const top=(o,unit)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>`<li>${flag(S.flag[k])} ${esc(k)}<span>${v} ${unit}</span></li>`).join('')||'<li>—</li>';
      const champ=TOUR.res[STAGES.length-1]==='won';
      tourBlock+=`<div class="verdict">${champ?T('Şampiyonsun'):T('Turnuva {s} aşamasında bitti',{s:STAGES[TOUR.stage]})}</div>
      <div class="box2"><h3>${T('Turnuva istatistikleri')}</h3><div class="stats">
        <div><span class="label">${T('Gol krallığı')}</span><ol>${top(S.g,T('gol'))}</ol></div>
        <div><span class="label">${T('Asist')}</span><ol>${top(S.a,T('asist'))}</ol></div>
        <div><span class="label">${T('Gol yemeden')}</span><ol>${top(S.cs,T('maç'))}</ol></div>
        <div><span class="label">${T('Kaptanlık')}</span><ol>${top(S.cap,T('maç'))}</ol></div>
        <div><span class="label">${T('Teknik direktör')}</span><ol>${top(S.m,T('maç'))}</ol></div>
      </div></div>`;
      const trk=TOUR.rank&&TOUR.rank.r1!=null?`<p class="rankline">${T('Dereceli turnuva')} · ${rankBadge(TOUR.rank.r1)} <b class="${TOUR.rank.d>=0?'up':'dn'}">${TOUR.rank.d>=0?'+':''}${TOUR.rank.d}</b></p>`:'';
      tourBlock+=trk;
      actions=`${TOUR.kind==='priv'?'':`<button class="cta" data-act="tour">${T('Yeni turnuva')}</button>`}${friendBtn()}<button class="ghost" data-act="menu">${T('Menü')}</button>`;
    }else actions=`<button class="cta" data-act="next">${T('Sıradaki: {s}',{s:STAGES[TOUR.stage+1]})}</button>${friendBtn()}<button class="ghost" data-act="menu">${T('Menü')}</button>`;
  }else actions=resultActions();
  if(G.rtabFor!==r){G.rtabFor=r;G.rtab='m'}
  const rt=G.rtab||'m';
  const tabs=`<div class="rtabs" role="tablist">${[['m',T('Maç')],['s',T('Kadrolar')],...(tourBlock?[['t',T('Turnuva')]]:[])].map(([k,l])=>`<button role="tab" class="${k===rt?'on':''}" aria-selected="${k===rt}" data-act="rtab" data-k="${k}">${l}</button>`).join('')}</div>`;
  const side=(t,R)=>`<div class="side ${R?'R':''} t${t}">${armaSVG(G.arms&&G.arms[t],40,G.names[t])}<div><b>${esc(G.names[t])}</b><span>${fmN(G.fm[t])} · ${flag(G.mgr[t].nat)} ${esc(G.mgr[t].name)}</span></div></div>`;
  return`<div class="result" data-rt="${rt}">
    <div class="rhead"><span class="stamp-big ${scls}">${stamp}</span><div class="actions">${actions}</div><span></span></div>
    <div class="score">${side(L)}<div class="s">${L==='A'?r.gA:r.gB}<em>–</em>${L==='A'?r.gB:r.gA}</div>${side(Rr,true)}</div>
    ${tabs}
    ${verdict?`<div class="verdict" data-tab="m">${verdict}</div>`:''}<div class="whyline" data-tab="m">${why}</div>${rk?`<div data-tab="m">${rk}</div>`:''}
    ${tourBlock?`<div class="tblock" data-tab="t">${tourBlock}</div>`:''}
    <div class="twocol" data-tab="m">
      <div class="box2"><h3>${T('Maç raporu')}</h3><div class="events">${ev}</div>${r.pens?`<p class="small" style="margin-top:10px">${T('Uzatmalar da yetmedi. Penaltılarda {n} {a}-{b} kazandı.',{n:esc(wn),a:r.pens.score[0],b:r.pens.score[1]})}</p>${pensDotsHTML(r,false)}`:r.et?`<p class="small" style="margin-top:10px">${T('90 dakika {a}-{b} bitti, {n} uzatmalarda kazandı.',{n:esc(wn),a:r.ft[0],b:r.ft[1]})}</p>`:''}</div>
      <div class="box2 mvp"><h3>${T('Maçın yıldızı')}</h3>${rcHTML(mv.c,{size:'m',cls:'static'})}<span class="small">${[mv.g?T('{n} gol',{n:mv.g}):'',mv.a?T('{n} asist',{n:mv.a}):''].filter(Boolean).join(' · ')||T('Sahanın en iyisi')}</span></div>
      <div class="box2 brkbox"><h3>${T('Puan dökümü')}</h3><table class="brk"><tr><th></th><th class="${cc(L)}">${esc(shortName(G.names[L]))}</th><th class="${cc(Rr)}">${esc(shortName(G.names[Rr]))}</th></tr>
        ${row(T('Ortalama'),'avg')}${row(T('Kimya'),'chem','big k')}
        <tr class="sub"><td>${T('uyruk · lig · era')}</td><td class="${cc(L)}">${[TT[L].nat,TT[L].lg,TT[L].era].join(' · ')}</td><td class="${cc(Rr)}">${[TT[Rr].nat,TT[Rr].lg,TT[Rr].era].join(' · ')}</td></tr>
        <tr class="tot"><td>${T('Puan')}</td><td class="${cc(L)}">${fmt(TT[L].total)}</td><td class="${cc(Rr)}">${fmt(TT[Rr].total)}</td></tr></table></div>
    </div>
    <div class="squads" data-tab="s">${[L,Rr].map(squadHTML).join('')}</div>
  </div>`;
}

/* ================== ONLINE ================== */
const ART_URL=(window.SITE_URL||(/^https?:$/.test(location.protocol)?location.origin+location.pathname:'')).replace(/index\.html$/,'');
const NATIVE=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
const NET={st:'wait',room:null,user:null,db:null,uid:null,myName:'',peer:null,peers:[],names:{},friends:[],fdoc:null,
  lob:null,game:null,myIn:[],rin:[],rpos:0,waiter:null,invite:null,inv:null,dismissed:new Set(),skip:{},hash:null,sig:''};
const h36=x=>h32(x).toString(36);
const CODE_CH='abcdefghjkmnpqrstuvwxyz23456789';
const newCode=()=>Array.from({length:5},()=>CODE_CH[urnd(CODE_CH.length)]).join('');
const STAGE_BOT=['kolay','normal','zor'];
const ST_TXT={idle:T('menüde'),q:T('maç arıyor'),room:T('odada bekliyor'),game:T('maçta')};
function myName(){if(isGuest()&&NET.myName)return NET.myName;return(PROFILE.name||MENU.n1||NET.myName||T('Oyuncu')).slice(0,15)}
function peerName(p){const pr=(p&&p.presence)||{};return String(pr.nm||(p&&p.by&&NET.names[p.by])||'Oyuncu').slice(0,15)}
function others(){return NET.peers.filter(p=>p.kind==='viewer'&&!p.sameTab)}
function idName(id){const p=others().find(x=>x.by===id);return p?peerName(p):(NET.names[id]||T('Arkadaş'))}
/* ---- rank (Elo): yalnizca online hizli maclar sayilir ----
   Mac basinda kayip pesin yazilir (yarida birakan puan kaybeder). Galibiyet puani, iki oyuncu da ayni
   sonucu bildirince veritabani kurallarinca kabul edilir (net-firebase.js rank bolumu, database.rules.json). */
const RANK_TIERS=[[0,'bronze','Bronz','#a0643a'],[900,'silver','Gümüş','#8c96a3'],[1100,'gold','Altın','#d4a017'],[1300,'plat','Platin','#3fa3a0'],[1500,'diamond','Elmas','#5b6cff']];
function rankTier(r){let t=RANK_TIERS[0];for(const x of RANK_TIERS)if(r>=x[0])t=x;return{k:t[1],n:T(t[2]),c:t[3]}}
function myRating(){try{if(NET.acct&&NET.acct.rating)return NET.acct.rating()}catch(e){}return null}
function rankBadge(r,small){if(typeof r!=='number')return'';const t=rankTier(r);return`<span class="rank ${small?'sm':''}" style="--rk:${t.c}" title="${t.n} · ${Math.round(r)}">${t.n}${small?'':' · '+Math.round(r)}</span>`}
function rankStart(prt){
  const me=myRating();if(!me||!NET.acct)return null;
  const opp=typeof prt==='number'?prt:1000,E=1/(1+Math.pow(10,(opp-me.r)/400)),K=me.n<10?40:24;
  const R={r0:me.r,n0:me.n,opp,E,K};
  const loss=Math.round(K*E);R.loss=loss;R.mid='q'+h36(G.cfg.seed)+h36([...G.cfg.seed].reverse().join(''));
  NET.acct.rankOpen(R.mid,G.me,'q');NET.acct.rankLoss(loss);
  return R;
}
function rankFinish(out){
  const R=G.rank;if(!R||R.done||!NET.acct)return;R.done=true;
  const won=out==='w',gain=Math.round(R.K*(1-R.E)),nr=Math.max(0,Math.round(R.r0)+(won?gain:-R.loss));R.r1=nr;R.d=nr-Math.round(R.r0);
  NET.acct.rankClose(R.mid,won?G.me:other(G.me),won?R.loss+gain:0);
  const g=NET.game;if(g&&g.nr&&!g.gone)g.nr.presence({rt:nr}).catch(()=>{});lobbyPresence();
}
function fmtT(ms){const s=Math.max(0,Math.floor(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}

async function netInit(){
  const c=await Promise.race([window.DXNET_READY||Promise.resolve(null),sleep(15000).then(()=>null)]);
  if(!c||typeof c.use!=='function'){NET.st='off';netRender(true);return}
  NET.acct=c.account||null;
  const gst=isGuest();   // giris yapmayan: yalnizca bot ve ayni ekran
  let room=null;if(!gst){try{room=await c.use('room')}catch(e){}if(!room){NET.st='off';netRender(true);return}}
  NET.room=room;
  try{NET.user=await c.use('user')}catch(e){}
  try{if(NET.user){NET.uid=await NET.user.id();const me=await NET.user.me();NET.myName=(me&&me.name||'').split(' ')[0]}}catch(e){}
  if(gst){
    NET.st='guest';if(NET.acct.live)NET.acct.liveClear();
    if(NET.hash||NET.thash)MODAL='login';else if(MENU.mode==='quick')MENU.mode='bot';
    if(G.screen!=='game')render();return;
  }
  try{NET.db=await c.use('db')}catch(e){}
  NET.st='on';
  if(NET.acct&&NET.acct.live)resumeLive(NET.acct.live).catch(e=>{report(e&&e.message,e&&e.stack,'resume');NET.acct.liveClear();G={screen:'menu'};render()});
  syncPub().then(()=>{if(G.screen!=='game')render()}).catch(()=>{});
  room.onPeers(ch=>{
    NET.peers=ch.peers;const me=ch.peers.find(p=>p.sameTab);if(me)NET.peer=me.peer;
    resolveNames(ch.peers.map(p=>p.by));checkInvites();lobbyTick(true);
  },()=>{NET.st='off';netRender(true)});
  lobbyPresence();loadFriends();
  if(NET.hash)setTimeout(()=>{if(G.screen==='menu'){const h=NET.hash;NET.hash=null;joinFriendRoom(h)}},400);
  if(NET.thash)setTimeout(()=>{if(G.screen==='menu'){const h=NET.thash;NET.thash=null;joinPrivTour(h)}},400);
  setInterval(()=>lobbyTick(false),1000);
  netRender(true);
}
async function resolveNames(ids){
  ids=[...new Set(ids.filter(x=>x&&!(x in NET.names)))];if(!ids.length||!NET.user)return;
  ids.forEach(i=>NET.names[i]='');
  try{const ps=await NET.user.profiles(ids);for(const i of ids)NET.names[i]=(ps[i]&&ps[i].name)||''}catch(e){}
  netRender();
}
async function loadFriends(){
  if(!NET.db||!NET.uid)return;
  try{NET.fdoc=NET.db.doc('data/users/'+NET.uid+'/friends');const s=await NET.fdoc.get();const d=s.exists&&s.data();
    NET.friends=d&&Array.isArray(d.ids)?d.ids.filter(x=>typeof x==='string').slice(0,60):[]}catch(e){NET.fdoc=null}
  resolveNames(NET.friends);netRender(true);
}
let FSAVE=Promise.resolve();
function saveFriends(){if(!NET.fdoc)return;const ids=[...NET.friends];FSAVE=FSAVE.then(()=>NET.fdoc.set({ids})).catch(()=>toast(T('Arkadaş listesi kaydedilemedi')))}
function addFriend(id){if(!id||!NET.fdoc){toast(T('Arkadaş listesi için giriş gerekli'));return}if(id===NET.uid||NET.friends.includes(id))return;NET.friends=[...NET.friends,id].slice(-60);saveFriends();resolveNames([id]);toast(T('Arkadaş listene eklendi'));netRender(true)}
function delFriend(id){NET.friends=NET.friends.filter(x=>x!==id);saveFriends();netRender(true)}

function lobbyPresence(){
  if(!NET.room)return;const L=NET.lob,g=NET.game;
  const st=g&&g.started&&!g.gone?'game':L?(L.kind==='friend'||L.kind==='ptour'?'room':'q'):isOnlineTour()?'game':'idle';
  const mr=myRating();NET.room.presence({nm:myName(),st,q:L&&L.q?L.q:null,since:L?L.since:null,inv:NET.inv||null,rt:mr?mr.r:null,tm:L&&L.tm||null}).catch(()=>{});
}
function netRender(force){
  if(!G||G.screen==='game')return;
  const sig=JSON.stringify([NET.st,G.screen,others().map(p=>[p.peer,p.by,p.presence&&p.presence.st,p.presence&&p.presence.nm,p.presence&&p.presence.q]),NET.friends,NET.friends.map(i=>NET.names[i]),
    NET.invite,NET.game&&[NET.game.gone,NET.game.rm,NET.game.prm,NET.game.started],NET.lob&&NET.lob.invited]);
  if(!force&&sig===NET.sig)return;NET.sig=sig;
  const a=document.activeElement,id=a&&a.id;let ss=null,se=null;try{ss=a.selectionStart;se=a.selectionEnd}catch(e){}
  render();
  if(id){const e=document.getElementById(id);if(e&&e!==document.activeElement){e.focus();try{if(ss!=null)e.setSelectionRange(ss,se)}catch(_){}}}
}
function lobbyTick(fromPeers){
  const L=NET.lob,g=NET.game,now=Date.now();
  if(g&&g.started&&!g.gone){
    // kopan bensem (baglantim uzun sure yoktu ya da uygulama arka planda dondu) galibiyet yazilmaz
    const off=NET.room&&NET.room.connected&&!NET.room.connected();
    if(off){g.offAt=g.offAt||now;if(now-g.offAt>GRACE)g.fault=true}else g.offAt=0;
    if(NET.tickAt&&now-NET.tickAt>GRACE)g.fault=true;
    // rakip bagli gorunup hic oynamiyorsa (uygulamasi donmus) sonsuza dek bekleme
    const w=NET.waiter;if(w&&!off&&!g.missAt&&now-w.at>((TIMES[w.kind]||20)+60)*1000)g.missAt=now-GRACE-1;
    if(!off&&g.missAt&&now-g.missAt>GRACE)partnerGone();
    else if(!fromPeers&&G.online&&G.screen==='game')liveSave();
  }
  if(!fromPeers){NET.tickAt=now;netBar();if(isOnlineTour()&&!(g&&g.started&&!g.gone))liveSave()}
  if(g&&!g.started&&g.deadline&&now>g.deadline){const p=g.partner;if(p)NET.skip[p]=now+30000;leaveGame()}
  if(L&&(L.kind==='quick'||L.kind==='tour')&&!NET.game&&NET.peer){
    const arr=NET.peers.filter(p=>p.kind==='viewer'&&p.presence&&p.presence.st==='q'&&p.presence.q===L.q&&!(NET.skip[p.peer]>now))
      .slice().sort((a,b)=>((a.presence.since||0)-(b.presence.since||0))||(a.peer<b.peer?-1:1));
    const i=arr.findIndex(p=>p.sameTab);
    if(i>=0){const j=i%2?i-1:i+1;if(arr[j])pairWith(arr[j].peer)}
    if(L.kind==='tour'&&now-L.t0>60000){botFallback();return}
  }
  pubTick();tourTick();
  const t=document.getElementById('lbt');if(t&&NET.lob)t.textContent=fmtT(now-NET.lob.t0);
  netRender();
}
/* online her giris noktasi: misafire Google ile giris penceresi */
function needLogin(){if(NET.st!=='guest')return false;MODAL='login';if(G.screen!=='menu')G={screen:'menu'};render();return true}
function startQueue(kind){
  if(needLogin())return;
  if(NET.st!=='on'){toast(window.FIREBASE_CONFIG?T('Online sunucuya bağlanılamadı'):T('Online oyun için football-draft-xi.web.app adresini aç'));return}
  leaveGame();
  NET.lob={kind,q:kind==='tour'?'t'+TOUR.stage:'quick',since:Date.now(),t0:Date.now()};NET.inv=null;
  stopTimer();G={screen:'lobby'};lobbyPresence();render();
}
function cancelLobby(){NET.lob=null;NET.inv=null;if(NET.game&&!NET.game.started)leaveGame();else lobbyPresence()}
function botFallback(){
  const L=NET.lob;cancelLobby();
  if(L&&L.kind==='tour'&&TOUR){startTourBot();return}
  TOUR=null;newMatch({mode:'ai',diff:'normal',n1:myName()});playMatch();
}
function pairWith(peer){const a=[NET.peer,peer].sort();openGameRoom('m-'+h36(a.join('|'))+h36(a[1]+'/'+a[0]),{partner:peer})}
async function openGameRoom(name,{partner=null,friend=false}={}){
  const g={name,partner,friend,started:false,ep:0,gone:false,rm:0,prm:0,deadline:partner?Date.now()+9000:0,since:Date.now()};
  NET.game=g;
  let nr;try{nr=await NET.room.join(name)}catch(e){if(NET.game===g){NET.game=null;toast('Odaya girilemedi');if(friend){cancelLobby();G={screen:'menu'};render()}}return}
  if(NET.game!==g){try{nr.leave()}catch(e){}return}
  g.nr=nr;
  const mr=myRating();nr.presence({nm:myName(),w:partner,hello:1,since:g.since,ep:0,in:[],arm:myArm(),rt:mr?mr.r:null}).catch(()=>{});
  g.unsub=nr.onPeers(ch=>onGamePeers(g,ch),()=>{if(NET.game===g&&g.started)partnerGone(T('Bağlantı koptu — maça yapay zekâyla devam'))});
}
function onGamePeers(g,ch){
  if(NET.game!==g)return;
  const ps=ch.peers.filter(p=>p.kind==='viewer');
  if(!g.started){
    if(g.friend){
      const pl=ps.filter(p=>p.presence&&p.presence.hello).sort((a,b)=>((a.presence.since||0)-(b.presence.since||0))||(a.peer<b.peer?-1:1));
      const mine=pl.findIndex(p=>p.sameTab);
      if(mine>1){toast('Oda dolu');leaveGame();cancelLobby();G={screen:'menu'};render();return}
      if(pl.length>=2&&mine>=0){const p=pl[mine===0?1:0];g.partner=p.peer;beginOnline(g,p)}
    }else{
      const p=ps.find(x=>x.peer===g.partner);
      if(p&&p.presence&&p.presence.w===NET.peer)beginOnline(g,p);
    }
    return;
  }
  if(g.gone)return;
  const p=ps.find(x=>x.peer===g.partner);
  if(!p){if(!g.missAt)g.missAt=Date.now();netBar();return}
  if(g.missAt){g.missAt=0;netBar()}
  const pr=p.presence||{};g.prm=+pr.rm||0;if(typeof pr.rt==='number')g.prt=pr.rt;
  emoteIn(g,pr.em);
  if(pr.ep===g.ep&&Array.isArray(pr.in)){NET.rin=pr.in;pumpRemote()}
  if(G.screen==='result'){if(g.rm&&(g.prm===g.rm||pr.ep===g.rm))startRematch();else netRender()}
}
function beginOnline(g,p){
  g.started=true;g.ep=1;g.by=p.by||null;g.pnm=peerName(p);g.deadline=0;g.parm=p.presence&&p.presence.arm||null;
  g.prt=p.presence&&typeof p.presence.rt==='number'?p.presence.rt:null;
  const L=NET.lob;g.quick=!!(L&&L.kind==='quick');if(!(L&&L.tm))NET.lob=null;NET.inv=null;NET.invite=null;lobbyPresence();
  if(!(L&&L.kind==='tour')&&!isOnlineTour())TOUR=null;
  if(isOnlineTour())TOUR.wait=null;
  startOnlineMatch(g);
}
function startOnlineMatch(g){
  NET.myIn=[];NET.rin=[];NET.rpos=0;NET.waiter=null;
  g.nr.presence({ep:g.ep,in:[]}).catch(()=>{});
  const pair=[NET.peer,g.partner].sort();
  newMatch({mode:'online',seed:g.name+'|'+pair.join('|')+'#'+g.ep,side:NET.peer===pair[0]?'A':'B',n1:myName(),n2:g.pnm,arm2:g.parm,ranked:!!g.quick,oppUid:g.by||null});
  if(g.quick)G.rank=rankStart(g.prt);
  playMatch();
  const p=g.nr.peers().find(x=>x.peer===g.partner),pr=(p&&p.presence)||{};
  if(pr.ep===g.ep&&Array.isArray(pr.in)){NET.rin=pr.in;pumpRemote()}
}
function askRematch(){const g=NET.game;if(!g||g.gone||!g.started)return;g.rm=g.ep+1;g.nr.presence({rm:g.rm}).catch(()=>{});
  const p=g.nr.peers().find(x=>x.peer===g.partner),pr=(p&&p.presence)||{};
  if(+pr.rm===g.rm||pr.ep===g.rm)startRematch();else render()}
function startRematch(){const g=NET.game;g.ep=g.rm;g.rm=0;startOnlineMatch(g)}
function leaveGame(){const g=NET.game;if(g&&g.started&&!g.gone&&G.screen==='game'&&G.rank&&!G.rank.done)rankFinish('l');NET.game=null;NET.waiter=null;if(g){try{g.unsub&&g.unsub()}catch(e){}try{g.nr&&g.nr.leave().catch(()=>{})}catch(e){}}lobbyPresence()}
function partnerGone(msg){
  const g=NET.game;if(!g||g.gone)return;g.gone=true;netBar();if(NET.liveOn&&!isOnlineTour()){NET.liveOn=false;NET.acct.liveClear()}
  if(G.replay)endReplay();
  // dereceli macta cikan taraf kaybeder: kalan oyuncu hukmen kazanir, mac gosteri olarak bota karsi surer
  if(G.online&&G.screen==='game'&&G.rank&&!G.rank.done){rankFinish(g.fault?'l':'w');if(!g.fault)msg=T('Rakip ayrıldı — dereceli galibiyet senin; maçı bota karşı bitirebilirsin')}
  try{g.unsub&&g.unsub()}catch(e){}try{g.nr&&g.nr.leave().catch(()=>{})}catch(e){}
  lobbyPresence();
  if(G.online&&G.screen==='game'){
    for(const t of['A','B'])if(G.remote[t]){G.remote[t]=false;G.ai[t]=G.ai[t]||AIP.normal;G.names[t]=shortName(G.names[t])+' · YZ'}
    toast(msg||T('Rakip ayrıldı — yerini yapay zekâ aldı'));pumpRemote();render();
  }else if(G.screen==='result'){toast(T('Rakip odadan ayrıldı'));netRender(true)}
}
/* girdiler: her oyuncu kendi girdilerini sirayla presence'a yazar, rakip ayni sirayla okur */
function encIn(kind,v){const o={k:kind};if(!v)return o;
  if(v.reroll)o.r=1;if(v.dice)o.d=v.dice;if(v.card)o.c=v.card.id;if(v.slot!=null)o.s=v.slot;if(v.fm)o.f=v.fm;if(v.mgr)o.m=v.mgr.id;if(v.z!=null)o.z=v.z;if(v.go)o.g=1;return o}
function decIn(t,kind,o){
  if(!o||o.k!==kind)return null;
  const v={req:false};
  if(kind==='arrange'){const n=DB.fms[G.fm[t]].length,lu=Array.isArray(o.lu)?o.lu.map(i=>G.sq[t][i]):[];
    if(lu.length===n&&lu.every(Boolean)&&new Set(lu).size===n)v.lu=lu;return v}
  if(o.r)v.reroll=true;if(o.d)v.dice=String(o.d);if(o.s!=null)v.slot=+o.s;if(o.f)v.fm=String(o.f);if(o.g)v.go=true;
  if(o.z!=null)v.z=Math.max(0,Math.min(5,(+o.z)|0));
  if(o.c){v.card=G.table.find(c=>c.id===o.c);if(!v.card)return null}
  if(o.m){v.mgr=G.mgrOffer.find(m=>m.id===o.m);if(!v.mgr)return null}
  if(v.fm&&!DB.fms[v.fm])return null;
  return v;
}
function sendIn(o){NET.myIn.push(o);const g=NET.game;if(g&&g.nr&&!g.gone)g.nr.presence({ep:g.ep,in:NET.myIn}).catch(()=>{});liveSave()}
function remoteNext(t,kind,ctx){return new Promise(res=>{const w=NET.waiter={res,t,kind,ctx,at:Date.now()};pumpRemote();if(NET.waiter===w&&G.replay){endReplay();render()}})}
function aiFallback(t,kind,ctx){
  if(kind==='pshot'||kind==='pdive')return{z:urnd(6)};
  if(kind==='rps')return{z:urnd(3)};
  if(kind==='arrange')return{};
  return aiAct(t,kind,ctx)||{go:true};
}
function pumpRemote(){
  const w=NET.waiter;if(!w||!G.remote)return;
  if(!G.remote[w.t]){NET.waiter=null;w.res(aiFallback(w.t,w.kind,w.ctx));return}
  if(NET.rpos>=NET.rin.length)return;
  const v=decIn(w.t,w.kind,NET.rin[NET.rpos]);NET.rpos++;
  if(!v){partnerGone(T('Senkron bozuldu — rakibin yerini yapay zekâ aldı'));return}
  NET.waiter=null;w.res(v);
}
/* arkadas odasi + davet */
function createFriendRoom(invite){joinFriendRoom(newCode(),invite||null)}
function joinFriendRoom(code,invite=null){
  if(needLogin())return;
  if(NET.st!=='on'){toast(T('Online sunucuya bağlanılamadı'));return}
  leaveGame();TOUR=null;
  NET.lob={kind:'friend',code,since:Date.now(),t0:Date.now(),invited:invite};
  NET.inv=invite?{to:invite,code}:null;
  stopTimer();G={screen:'lobby'};lobbyPresence();render();
  openGameRoom('f-'+code,{friend:true});
}
function inviteTo(peer){
  const L=NET.lob;if(L&&L.kind==='ptour'){invitePrivTour(peer);return}
  if(L&&L.kind==='friend'){L.invited=peer;NET.inv={to:peer,code:L.code};lobbyPresence();toast(T('Davet gönderildi'));netRender(true)}
  else{createFriendRoom(peer);toast(T('Davet gönderildi'))}
}
function checkInvites(){
  const I=NET.invite;
  if(I){const p=NET.peers.find(x=>x.peer===I.peer),inv=p&&p.presence&&p.presence.inv;if(!inv||inv.to!==NET.peer||inv.code!==I.code)NET.invite=null}
  if(!NET.invite)for(const p of others()){const inv=p.presence&&p.presence.inv;
    if(inv&&inv.to===NET.peer&&typeof inv.code==='string'&&/^[a-z0-9]{4,8}$/.test(inv.code)&&!NET.dismissed.has(p.peer+':'+inv.code)){NET.invite={peer:p.peer,code:inv.code,nm:peerName(p),k:inv.k==='t'?'t':'f'};break}}
}
function parseCode(v){v=String(v||'').trim().toLowerCase();const m=v.match(/(?:oda|turnuva)-([a-z0-9]{4,8})/);if(m)return m[1];v=v.replace(/[^a-z0-9]/g,'');return /^[a-z0-9]{4,8}$/.test(v)?v:null}
function shareApi(){const P=window.Capacitor&&window.Capacitor.Plugins;return P&&P.Share?P.Share:null}
function canShare(){return!!(shareApi()||navigator.share)}
function shareLink(){
  const inp=document.getElementById('lnk');if(!inp)return;
  const L=NET.lob,d={title:'Football Draft XI',text:`Football Draft XI'de benimle oyna! Oda kodu: ${L?L.code.toUpperCase():''}`,url:inp.value};
  const S=shareApi();
  (S?S.share({...d,dialogTitle:T('Oda linkini paylaş')}):navigator.share(d)).catch(e=>{if(!(e&&(e.name==='AbortError'||/cancel/i.test(e.message||''))))copyLink()});
}
function copyLink(){
  const inp=document.getElementById('lnk');if(!inp)return;const v=inp.value;
  const fb=()=>{inp.focus();inp.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}toast(ok?T('Link kopyalandı'):T('Link seçildi — kopyalayıp gönder'))};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(v).then(()=>toast(T('Link kopyalandı')),fb);else fb();
}
/* cizim */
/* ================== OLAYLAR ================== */
function readMenu(){
  const n1=document.getElementById('n1'),n2=document.getElementById('n2'),cd=document.getElementById('code');
  const old=MENU.n1;
  if(n1)MENU.n1=n1.value.trim();if(n2)MENU.n2=n2.value.trim();if(cd)MENU.code=cd.value.trim();
  if(old!==MENU.n1){lobbyPresence();clearTimeout(readMenu.t);readMenu.t=setTimeout(()=>{if(NET.acct&&MENU.n1)NET.acct.setName(MENU.n1)},800)}
}
const newTour=online=>({stage:0,res:[],over:false,stats:{g:{},a:{},cs:{},cap:{},m:{},flag:{}},online});
function startFromMenu(){
  readMenu();const M=MENU;track('start_'+(M.mode==='tour'?'tour_'+M.tmode:M.mode==='friend'?'friend_'+M.fmode:M.mode));
  if(M.mode==='quick'){TOUR=null;startQueue('quick');return}
  if(M.mode==='tour'){if(M.tmode==='priv'){createPrivTour();return}if(M.tmode!=='bot'){startPubTour();return}TOUR=newTour(false);return startTourMatch()}
  TOUR=null;
  if(M.mode==='friend'&&M.fmode==='online'){createFriendRoom();return}
  if(M.mode==='friend'){newMatch({mode:'hot',n1:M.n1||'Oyuncu 1',n2:M.n2||'Oyuncu 2'});playMatch();return}
  newMatch({mode:'ai',diff:M.diff,n1:myName()});playMatch();
}
function startTourMatch(){
  if(isOnlineTour()){leaveGame();tourNext();return}
  startTourBot();
}
function startTourBot(){
  const d=STAGE_BOT[TOUR.stage];
  newMatch({mode:'ai',diff:d,n1:myName()});
  G.names[other(G.me)]=`${STAGES[TOUR.stage]} rakibi · ${AIP[d].label}`;
  playMatch();
}
document.addEventListener('keydown',e=>{const el=e.target.closest&&e.target.closest('[role=button][data-act]');if(el&&(e.key==='Enter'||e.key===' ')&&el.getAttribute('aria-disabled')!=='true'){e.preventDefault();el.click()}});
document.addEventListener('input',e=>{if(['n1','n2','code'].includes(e.target.id))readMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='code'){e.preventDefault();document.querySelector('[data-act=fjoin]')?.click()}});
document.addEventListener('click',e=>{
  const pk=e.target.closest('.peek');if(pk){pk.remove();return}
  const el=e.target.closest('[data-act]');if(!el)return;
  const a=el.dataset.act,u=G.ui||{};
  if(el.tagName==='A'&&el.getAttribute('href')==='#')e.preventDefault();
  if(el.disabled)return;
  if(a!=='emo'&&a!=='emos'&&a!=='emom')document.getElementById('emopop')?.remove();
  if(a==='emo'){emoteMenu();return}
  if(a==='emos'){sendEmote(+el.dataset.k);return}
  if(a==='emom'){NET.emMute=!NET.emMute;document.getElementById('emopop')?.remove();toast(NET.emMute?T('Rakibin tepkileri kapatıldı'):T('Rakibin tepkileri açıldı'));return}
  if(a==='nowait'){const g=NET.game;if(g&&g.missAt)partnerGone();return}
  if(a==='board'){openBoard();return}
  if(a==='tasks'){openTasks();return}
  if(a==='sfx'){toggleSfx();return}
  if(a==='music'){toggleMusic();return}
  if(a==='lang'){setLang(LANG==='tr'?'en':'tr');return}
  if(a==='profile'){openProfile();return}
  if(a==='a2hsx'){PROFILE.a2hs=true;saveProfile();render();return}
  if(a==='wskip'){PROFILE.welcomed=true;saveProfile();render();return}
  if(a==='glink'&&!PROFILE.welcomed){PROFILE.welcomed=true;saveProfile()}
  if(profileClick(a,el))return;
  if(a==='rules'){MODAL='rules';render();return}
  if(a==='tutstart'){MODAL=null;startTutorial();return}
  if(a==='tutskip'){PROFILE.tut=true;saveProfile();render();return}
  if(a==='tutnext'){tutNext();return}
  if(a==='tutend'){tutEnd(true);return}
  if(a==='install'&&INSTALL_EVT){INSTALL_EVT.prompt();INSTALL_EVT.userChoice.finally(()=>{INSTALL_EVT=null;renderRotate()});return}
  if(a==='mode'){readMenu();MENU.mode=el.dataset.v;render();return}
  if(a==='diff'){readMenu();MENU.diff=el.dataset.v;render();return}
  if(a==='tmode'){readMenu();MENU.tmode=el.dataset.v;render();return}
  if(a==='fmode'){readMenu();MENU.fmode=el.dataset.v;render();return}
  if(a==='start'){startFromMenu();return}
  if(a==='fjoin'){readMenu();const c=parseCode(MENU.code);if(!c){toast(T('Geçerli bir oda kodu ya da link gir'));return}joinFriendRoom(c);return}
  if(a==='copy'){copyLink();return}
  if(a==='share'){shareLink();return}
  if(a==='invite'){readMenu();inviteTo(el.dataset.p);return}
  if(a==='fadd'){addFriend(el.dataset.id);if(G.screen==='result')render();return}
  if(a==='fdel'){delFriend(el.dataset.id);return}
  if(a==='lcancel'){if(NET.lob&&NET.lob.kind==='ptour'){leavePrivTour();return}cancelLobby();TOUR=null;G={screen:'menu'};render();return}
  if(a==='tstart'){startPrivTour();return}
  if(a==='tleave'){leaveTour();G={screen:'menu'};render();return}
  if(a==='tjoin'){readMenu();const c=parseCode(MENU.code);if(!c){toast(T('Geçerli bir turnuva kodu ya da link gir'));return}joinPrivTour(c);return}
  if(a==='lbot'){botFallback();return}
  if(a==='iacc'&&NET.invite){const I=NET.invite;NET.dismissed.add(I.peer+':'+I.code);NET.invite=null;if(I.k==='t')joinPrivTour(I.code);else joinFriendRoom(I.code);return}
  if(a==='irej'&&NET.invite){const I=NET.invite;NET.dismissed.add(I.peer+':'+I.code);NET.invite=null;render();return}
  if(a==='rematch'){askRematch();return}
  if(a==='about'){MODAL='about';render();return}
  if(a==='aboutx'){if(e.target.closest('.sheet')&&!e.target.closest('[data-act=aboutx]').matches('button'))return;MODAL=null;render();return}
  if(a==='delacct'&&NET.acct){if(el.dataset.sure!=='1'){el.dataset.sure='1';el.textContent=T('Emin misin? Tekrar bas');return}
    el.disabled=true;el.textContent=T('Siliniyor…');NET.acct.deleteAccount().catch(()=>{el.disabled=false;el.textContent=T('Sil');toast(T('Silinemedi — tekrar dene'))});return}
  if(a==='glink'&&NET.acct){NET.acct.linkGoogle().catch(e=>toast(e&&e.code==='auth/popup-closed-by-user'?T('Google girişi iptal edildi'):T('Google ile bağlanamadı')));return}
  if(a==='gout'&&NET.acct){NET.acct.signOut();return}
  if(a==='menu'){stopTimer();leaveGame();cancelLobby();leaveTourRoom();G={screen:'menu'};TOUR=null;render();return}
  if(a==='again'){newMatch(G.cfg);playMatch();return}
  if(a==='next'){leaveGame();TOUR.stage++;startTourMatch();return}
  if(a==='tour'){const k=TOUR&&TOUR.kind;leaveGame();leaveTourRoom();if(k==='pub'){TOUR=null;startPubTour();return}TOUR=newTour(false);startTourMatch();return}
  if(a==='ready'&&G.veil){G.veil.resolve();return}
  if(a==='skip'){skipAnims();return}
  if(a==='rtab'){const k=el.dataset.k;G.rtab=k;const R=document.querySelector('.result');if(R){R.dataset.rt=k;R.querySelectorAll('.rtabs button').forEach(b=>{const on=b.dataset.k===k;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)})}return}
  if(a==='peek'){peekCard(el);return}
  if(!u.resolve)return;
  if((a==='card'||a==='sel')&&(u.kind==='pick'||u.kind==='hidden')){
    const c=G.table.find(x=>x.id===el.dataset.id);if(!c||disabledFor(u.t,c)||G.taken.some(x=>x.card===c))return;
    if(!G.lineup[u.t]){u.resolve({card:c});return}
    G.pickSel=G.pickSel===c.id?null:c.id;G.oopArm=null;sfx('tick');render();
    if(G.pickSel&&innerWidth<1020){const sd=document.getElementById('side'+u.t);if(sd){const r=sd.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.5)sd.scrollIntoView({behavior:REDUCED?'auto':'smooth',block:'start'})}}
    return;
  }
  if(a==='put'&&(u.kind==='pick'||u.kind==='hidden')){
    const c=G.table.find(x=>x.id===G.pickSel);if(!c||disabledFor(u.t,c))return;
    const i=+el.dataset.i,lu=G.lineup[u.t];if(!lu||lu[i])return;
    const s=DB.fms[G.fm[u.t]][i];
    if(!natural(c,s)&&!nearPos(c,s)&&G.oopArm!=='s'+i){G.oopArm='s'+i;render();return}
    G.oopArm=null;u.resolve({card:c,slot:i});return;
  }
  if(a==='oop'&&(u.kind==='pick'||u.kind==='hidden')){
    const c=G.table.find(x=>x.id===el.dataset.id);if(!c||disabledFor(u.t,c))return;
    if(G.oopArm!==c.id){G.oopArm=c.id;render();return}
    G.oopArm=null;u.resolve({card:c,slot:+el.dataset.slot});return;
  }
  if(a==='place'&&(u.kind==='pick'||u.kind==='hidden')){
    const c=G.table.find(x=>x.id===el.dataset.id);if(!c||disabledFor(u.t,c)||G.taken.some(x=>x.card===c))return;
    const i=+el.dataset.slot;if(G.lineup[u.t]&&(i<0||G.lineup[u.t][i]))return;
    u.resolve({card:c,slot:i});return;
  }
  if(a==='dice'){if(u.kind!=='pick'||!G.human[u.t])return;if(diceAllowed(u.t,el.dataset.kind,u.ctx))u.resolve({dice:el.dataset.kind});else toast(diceWhy(u.t,el.dataset.kind,u.ctx));return}
  if(a==='req'){if(['formation','manager'].includes(u.kind)&&u.ctx&&canReroll(u.t))u.resolve({reroll:true});return}
  if(a==='pz'&&(u.kind==='pshot'||u.kind==='pdive'||u.kind==='rps')){G.penSel=+el.dataset.z;render();return}
  if(a==='plock'&&(u.kind==='pshot'||u.kind==='pdive'||u.kind==='rps')){if(G.penSel!=null){const z=G.penSel;G.penSel=null;u.resolve({z})}return}
  if(a==='fm'&&u.kind==='formation'){if(el.dataset.fm!==G.fexcl)u.resolve({fm:el.dataset.fm});return}
  if(a==='mgr'&&u.kind==='manager'){const m=G.mgrOffer.find(x=>x.id===el.dataset.id);if(m&&m!==G.mexcl&&mgrValue(m,G.sq[u.t],u.t))u.resolve({mgr:m});return}
  if(a==='go'&&['declare','mdeclare','fdeclare','arrange'].includes(u.kind)){u.resolve({go:true});return}
  if(u.kind==='arrange'&&['reset','slot','arrready'].includes(a)){
    const t=el.dataset.t;if(!t||!G.human[t]||G.ready[t])return;
    if(a==='reset'){G.lineup[t]=null;G.lineup[t]=[...lineupOf(t)];G.asel[t]=null}
    else if(a==='slot'){const i=+el.dataset.i,lu=G.lineup[t];if(G.asel[t]===null)G.asel[t]=i;else{if(G.asel[t]!==i)[lu[G.asel[t]],lu[i]]=[lu[i],lu[G.asel[t]]];G.asel[t]=null}}
    else{G.ready[t]=true;G.asel[t]=null;if(G.ready.A&&G.ready.B){u.resolve();return}}
    render();return;
  }
});
addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.peek').forEach(x=>x.remove())});

/* ---- telefon: yelpaze karusel (kisa yatay ekran) ----
   Kartlar parmakla kaydirilir; ortadaki buyuk ve net, bir yanindakiler egik ve soluk.
   Tarayicinin kendi kaydirmasi (scroll-snap) kullanilir, yalniz transform/opacity degisir: akici. */
const CAR_MQ=window.matchMedia?matchMedia('(orientation:landscape) and (max-height:540px)'):null;
const CAR={key:'',i:0};
function carTiles(el){return[...el.querySelectorAll(':scope>.tile')]}
function carPaint(el){
  const tiles=carTiles(el);
  if(!(CAR_MQ&&CAR_MQ.matches)){tiles.forEach(t=>{t.style.transform='';t.style.opacity='';t.style.zIndex='';t.classList.remove('cur')});return null}
  const c=el.scrollLeft+el.clientWidth/2;let best=0,bd=1e9;
  tiles.forEach((t,k)=>{
    const w=t.offsetWidth||1,d=(t.offsetLeft+w/2-c)/(w*.8),a=Math.abs(d),m=Math.min(a,1);
    if(a<bd){bd=a;best=k}
    t.style.transform=`translate3d(0,${(m*12).toFixed(1)}px,0) rotate(${(Math.max(-1.3,Math.min(1.3,d))*10).toFixed(2)}deg) scale(${(1-.2*m).toFixed(3)})`;
    t.style.opacity=(a<=1?1-.55*a:Math.max(0,.45-(a-1)*1.1)).toFixed(3);
    t.style.zIndex=String(20-Math.round(a*4));
  });
  tiles.forEach((t,k)=>t.classList.toggle('cur',k===best));
  const dots=el.parentElement&&el.parentElement.querySelector('.ccount');
  if(dots&&dots.dataset.i!==String(best)){dots.dataset.i=best;dots.innerHTML=tiles.map((_,k)=>`<i class="${k===best?'on':''}"></i>`).join('')}
  return best;
}
function carGo(el,i,smooth){const t=carTiles(el)[i];if(!t)return;el.scrollTo({left:t.offsetLeft+t.offsetWidth/2-el.clientWidth/2,behavior:smooth?'smooth':'auto'})}
function carInit(){
  const el=document.querySelector('.tablecol.car');if(!el)return;
  const tiles=carTiles(el),key=(G.table||[]).map(c=>c.id).join(',');
  if(key!==CAR.key){CAR.key=key;CAR.i=0}
  if(G.pickSel){const k=tiles.findIndex(t=>t.querySelector('[data-id="'+G.pickSel+'"]'));if(k>=0)CAR.i=k}
  {const cu=tiles[CAR.i];if(cu&&cu.classList.contains('gone')){const k=tiles.findIndex(t=>!t.classList.contains('gone')&&!t.classList.contains('off'));if(k>=0)CAR.i=k}}
  CAR.i=Math.min(CAR.i,Math.max(0,tiles.length-1));
  if(CAR_MQ&&CAR_MQ.matches)carGo(el,CAR.i,false);
  carPaint(el);
  let raf=0;
  el.addEventListener('scroll',()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const b=carPaint(el);if(b!=null)CAR.i=b})},{passive:true});
  // yandaki karta dokununca once ortaya gelir (secilmez)
  el.addEventListener('click',e=>{
    if(!(CAR_MQ&&CAR_MQ.matches))return;
    const t=e.target.closest('.tile');if(!t||t.classList.contains('cur'))return;
    const k=carTiles(el).indexOf(t);if(k<0)return;
    e.stopPropagation();e.preventDefault();CAR.i=k;carGo(el,k,true);
  },true);
}
if(CAR_MQ){const f=()=>{const el=document.querySelector('.tablecol.car');if(el){carGo(el,CAR.i,false);carPaint(el)}};
  CAR_MQ.addEventListener?CAR_MQ.addEventListener('change',f):CAR_MQ.addListener(f);window.addEventListener('resize',f)}
