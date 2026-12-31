// Football Draft XI — © 2026 Emre Tomba. All rights reserved. Unauthorized copying or redistribution is prohibited (see LICENSE).
/* ================== GOREVLER · BASARIMLAR · ARMA KILITLERI ==================
   Her gun herkese ayni 3 gorev (+10 puan, ucu bitince +10). Puan yolu ve basarimlar arma sekli/rengi acar.
   Oduller yalnizca gorseldir: maca etkisi yoktur. Kayit PROFILE.x icinde, Google hesabinda profille tasinir. */
const FREE=['s:shield','s:round','c:red','c:navy','c:white','c:green','p:plain','p:split'];
const TRACK=[[30,'c:yellow'],[60,'p:stripes'],[90,'c:sky'],[120,'s:classic'],[160,'p:hoops'],[200,'c:black'],[250,'c:orange'],[300,'p:sash'],[360,'c:purple'],[420,'s:diamond'],[490,'p:quarters'],[560,'c:maroon'],[630,'c:teal'],[710,'p:cross'],[790,'s:hexagon'],[870,'c:pink'],[950,'p:checks'],[1040,'s:banner']];
const TASK_XP=10,DAY_BONUS=10;
// x: mac ozeti (matchFacts)
const EASY=[
  {id:'play2',n:2,t:'2 maç tamamla',f:()=>1},
  {id:'win1',n:1,t:'1 maç kazan',f:x=>x.win?1:0},
  {id:'goal4',n:4,t:'Toplam 4 gol at',f:x=>x.gf}];
const POOL=[
  {id:'chem9',n:1,t:'Kimyan en az +7 olsun',f:x=>x.chem>=7?1:0},
  {id:'avg90',n:1,t:'Ortalaman en az 90 olsun',f:x=>x.avg>=90?1:0},
  {id:'top2',n:1,t:'Kadronda reytingi 95+ iki oyuncu olsun',f:x=>x.top>=2?1:0},
  {id:'nodice',n:1,t:'Hiç zar kullanmadan maç bitir',f:x=>x.dice===0?1:0},
  {id:'nat4',n:1,t:'Aynı uyruktan 4 oyuncu topla',f:x=>x.nat>=4?1:0},
  {id:'lg4',n:1,t:'Aynı ligden 4 oyuncu topla',f:x=>x.lg>=4?1:0},
  {id:'clean',n:1,t:'Gol yemeden maç bitir',f:x=>x.ga===0?1:0},
  {id:'pos',n:1,t:'Herkesi kendi mevkisinde oynat',f:x=>x.oop===0?1:0},
  {id:'era5',n:1,t:'Beş dönemden de oyuncu al',f:x=>x.eras>=5?1:0}];
const ACH=[
  {id:'cup',n:1,t:'Bir turnuva kazan',u:'c:gold',f:x=>x.cup?1:0},
  {id:'on10',n:10,t:'10 online maç kazan',u:'c:silver',f:x=>x.online&&x.win?1:0},
  {id:'str3',n:3,t:'Online üst üste 3 maç kazan',u:'s:crown',f:x=>!x.online?0:x.win?1:'reset'},
  {id:'g4',n:1,t:'Bir maçta 4 gol at',u:'s:star',f:x=>x.gf>=4?1:0},
  {id:'hard',n:1,t:'Zor botu yen',u:'p:band',f:x=>x.hard&&x.win?1:0},
  {id:'chem11',n:1,t:'Kimyada +10’a ulaş',xp:60,f:x=>x.chem>=10?1:0},
  {id:'avg93',n:1,t:'Ortalamada 93’e ulaş',xp:60,f:x=>x.avg>=93?1:0},
  {id:'m25',n:25,t:'25 maç tamamla',xp:60,f:()=>1}];
const dayKey=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function dayTasks(k){
  const pick=(l,s)=>l[h32(k+s)%l.length],a=pick(EASY,'e'),b=pick(POOL,'p'),rest=POOL.filter(x=>x!==b);
  return[a,b,pick(rest,'q')];
}
/* PROFILE.x = {xp, un:[acilanlar], ach:{id:sayac}, day, p:[3 sayac]} */
function normX(x){
  x=x&&typeof x==='object'?x:{};const o={xp:Math.max(0,x.xp|0),un:(Array.isArray(x.un)?x.un:Object.values(x.un||{})).filter(k=>typeof k==='string'&&!FREE.includes(k)),ach:{},day:typeof x.day==='string'?x.day:'',p:[0,1,2].map(i=>Math.max(0,((x.p||[])[i])|0))};
  for(const a of ACH){const v=(x.ach||{})[a.id]|0;if(v>0)o.ach[a.id]=Math.min(a.n,v)}
  return o;
}
const armKeys=a=>['s:'+a.s,'p:'+a.p,...['c1','c2'].map(k=>{const c=ARM_COLORS.find(x=>x[1]===String(a[k]).toLowerCase());return c?'c:'+c[0]:null})].filter(Boolean);
function taskState(){
  if(!PROFILE.x||PROFILE.x.ok!==2){   // ok 2: desenler de odul
    PROFILE.x=normX(PROFILE.x);PROFILE.x.ok=2;
    if(PROFILE.arm)for(const k of armKeys(PROFILE.arm))if(!FREE.includes(k)&&!PROFILE.x.un.includes(k))PROFILE.x.un.push(k);   // eskiden secilmis sekil/renk kalir
    trackUnlock(PROFILE.x);saveProfile();
  }
  const X=PROFILE.x,k=dayKey();if(X.day!==k){X.day=k;X.p=[0,0,0]}
  return X;
}
const unlocked=k=>FREE.includes(k)||taskState().un.includes(k);
function unlockHint(k){
  const a=ACH.find(x=>x.u===k);if(a)return T('Başarım: {t}',{t:T(a.t)});
  const t=TRACK.find(x=>x[1]===k);return t?T('{n} görev puanında açılır (sende {x})',{n:t[0],x:taskState().xp}):'';
}
const uname=k=>k[0]==='s'?T('arm_'+k.slice(2)):k[0]==='p'?T('pat_'+k.slice(2)):T('col_'+k.slice(2));
function rewardIcon(k,z=26){
  if(k[0]==='s')return armaSVG({s:k.slice(2),p:'plain',c1:'#c8322b',c2:'#fbf6ea',i:''},z);
  if(k[0]==='p')return armaSVG({s:'shield',p:k.slice(2),c1:'#c8322b',c2:'#fbf6ea',i:''},z);
  const c=ARM_COLORS.find(x=>x[0]===k.slice(2));return`<i class="rwc" style="background:${c?c[1]:'#999'};width:${z}px;height:${z}px"></i>`;
}
function matchFacts(){
  const r=G.result,me=G.me,sq=G.sq[me],S=me==='A'?r.TA:r.TB,L=me==='A'?r.LA:r.LB;
  const mx=k=>{const m={};let v=0;for(const c of sq)v=Math.max(v,m[c[k]]=(m[c[k]]||0)+1);return v};
  return{win:r.winner===me,gf:me==='A'?r.gA:r.gB,ga:me==='A'?r.gB:r.gA,chem:S.chem,avg:S.avg,top:sq.filter(c=>c.r>=95).length,
    dice:DICE-G.dice[me],nat:mx('nat'),lg:mx('lg'),eras:new Set(sq.map(c=>c.era)).size,oop:L.filter(([c,s])=>!c.pos.includes(s)).length,
    online:!!G.online,hard:!G.online&&!!G.ai&&Object.values(G.ai).includes(AIP.zor),cup:!!(TOUR&&TOUR.over&&TOUR.res[TOUR.res.length-1]==='won')};
}
/* mac sonunda (recordMatch): ilerlemeyi yazar, kazanilanlari doner */
function taskMatch(){
  const X=taskState(),x=matchFacts(),got={xp:0,done:[],un:[]},D=dayTasks(X.day),was=D.map((t,i)=>X.p[i]>=t.n);
  D.forEach((t,i)=>{if(was[i])return;X.p[i]=Math.min(t.n,X.p[i]+t.f(x));if(X.p[i]>=t.n){got.done.push(T(t.t));got.xp+=TASK_XP}});
  if(!was.every(Boolean)&&D.every((t,i)=>X.p[i]>=t.n))got.xp+=DAY_BONUS;
  for(const a of ACH){
    const v=X.ach[a.id]|0;if(v>=a.n)continue;const d=a.f(x);
    X.ach[a.id]=d==='reset'?0:Math.min(a.n,v+d);
    if(X.ach[a.id]>=a.n){got.done.push(T(a.t));if(a.xp)got.xp+=a.xp;if(a.u&&!X.un.includes(a.u)){X.un.push(a.u);got.un.push(a.u)}}
  }
  X.xp+=got.xp;got.un.push(...trackUnlock(X));
  return got;
}
function trackUnlock(X){const n=[...TRACK.filter(t=>X.xp>=t[0]).map(t=>t[1]),...ACH.filter(a=>a.u&&(X.ach[a.id]|0)>=a.n).map(a=>a.u)].filter(k=>!X.un.includes(k));X.un.push(...n);return n}
/* iki cihazin ilerlemesini birlestir: hicbir kazanim kaybolmaz */
function mergeX(o){
  if(!o)return;const X=taskState(),Y=normX(o);X.xp=Math.max(X.xp,Y.xp);X.un=[...new Set([...X.un,...Y.un])];
  for(const a of ACH){const v=Math.max(X.ach[a.id]|0,Y.ach[a.id]|0);if(v)X.ach[a.id]=v}
  if(Y.day===X.day)X.p=X.p.map((v,i)=>Math.max(v,Y.p[i]));
  trackUnlock(X);
}
function rewardPop(got){
  if(!got||!got.done.length&&!got.un.length)return;
  document.getElementById('rwpop')?.remove();
  const d=document.createElement('div');d.id='rwpop';d.setAttribute('role','status');
  d.innerHTML=`<span class="label">${got.un.length?T('Yeni arma parçası açıldı'):T('Görev tamamlandı')}${got.xp?` · +${got.xp} ${T('puan')}`:''}</span>
    ${got.un.length?`<div class="rwu">${got.un.map(k=>`<span>${rewardIcon(k,30)}<b>${uname(k)}</b></span>`).join('')}</div>`:''}
    ${got.done.length?`<div class="rwd">${got.done.map(t=>`✓ ${esc(t)}`).join('<br>')}</div>`:''}`;
  d.onclick=()=>d.remove();document.body.appendChild(d);setTimeout(()=>d.remove(),7000);
}
function openTasks(){PVIEW=null;stopTimer();G={screen:'tasks'};render()}
function renderTasks(){
  const X=taskState(),D=dayTasks(X.day),next=TRACK.find(t=>!X.un.includes(t[1]));
  const bar=(v,n)=>`<i class="pbar"><i style="width:${Math.round(100*Math.min(1,v/n))}%"></i></i>`;
  const left=24-new Date().getHours();
  return`${topbarHTML()}<div class="tasks">
    <div class="col panel">
      <button class="ghost sm" data-act="menu" style="align-self:flex-start">← ${T('Menü')}</button>
      <h2>${T('Günün görevleri')}</h2>
      <ul class="dt">${D.map((t,i)=>{const v=X.p[i],ok=v>=t.n;return`<li class="${ok?'ok':''}"><b>${ok?'✓ ':''}${T(t.t)}</b><span>${ok?'+'+TASK_XP:v+'/'+t.n}</span>${bar(v,t.n)}</li>`}).join('')}</ul>
      <p class="small">${T('Her görev +{a} puan, üçü birden bitince +{b} daha. Botlara karşı maçlar da sayılır; aynı ekranda oynananlar sayılmaz.',{a:TASK_XP,b:DAY_BONUS})} ${T('Yenilenmesine {n} saat.',{n:left})}</p>
    </div>
    <div class="col panel">
      <h2>${T('Ödül yolu')} <small>${X.xp} ${T('puan')}</small></h2>
      ${next?bar(X.xp,next[0]):''}
      <div class="trk">${TRACK.map(([p,k])=>{const o=X.un.includes(k);return`<div class="${o?'ok':''} ${next&&next[1]===k?'nx':''}" title="${uname(k)}">${rewardIcon(k,26)}<b>${o?'✓':p}</b></div>`}).join('')}</div>
      <p class="small">${T('Açılan şekil, desen ve renkler arma ekranında seçilebilir. Oyuna etkisi yoktur.')}</p>
      <button class="ghost sm" data-act="profile">${T('Armanı tasarla')}</button>
    </div>
    <div class="col panel">
      <h2>${T('Başarımlar')}</h2>
      <ul class="ach">${ACH.map(a=>{const v=X.ach[a.id]|0,o=v>=a.n;return`<li class="${o?'ok':''}"><span class="ri">${a.u?rewardIcon(a.u,22):`<b>+${a.xp}</b>`}</span><span>${T(a.t)}</span><em>${o?'✓':a.n>1?v+'/'+a.n:''}</em></li>`}).join('')}</ul>
    </div>
  </div>`;
}
