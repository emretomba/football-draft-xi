// Football Draft XI — © 2026 Emre Tomba. All rights reserved. Unauthorized copying or redistribution is prohibited (see LICENSE).
/* ================== OGRETICI ILK MAC ==================
   Bota (Kolay) karsi normal bir mac; her yeni asamada bir kez ipucu cikar. Sureler 3 kat uzun. */
let TUT=null;
const TUT_STEPS=[
  {id:'rps',when:()=>G.phase==='rps'&&G.ui.kind==='rps'&&G.human[G.ui.t],sel:'.rps',
    h:'Taş-kağıt-makasla başla',p:'Birini seçip kilitle. Kazanan formasyonu ve ilk kartı önce seçer; berabere biterse tekrar oynanır.'},
  {id:'fm',when:()=>G.ui.kind==='formation'&&G.human[G.ui.t],sel:'.choices',
    h:'Formasyonunu seç',p:'Dört formasyondan birini al. Seçtiğin formasyon masadan kalkar, rakibin kalandan seçer.'},
  {id:'pick',when:()=>G.ui.kind==='pick'&&G.human[G.ui.t]&&!G.pickSel,sel:'.tablecol',
    h:'Masadan bir kart seç',p:'Her turda bir dönem-lig on birinden 6 kart gelir. Kartın altındaki yeşil etiket sahanda boş bir mevkiye tam uyduğunu, +kimya ise ek puanı gösterir.'},
  {id:'place',when:()=>G.ui.kind==='pick'&&G.pickSel,sel:()=>'#side'+G.ui.t+' .pitch',
    h:'Sahaya koy',p:'Parlayan yerlere dokun. Yeşil tam reyting, turuncu 6 eksik, kırmızı 30 eksik demek.'},
  {id:'dice',when:()=>G.ui.kind==='pick'&&G.human[G.ui.t]&&G.round>=2&&!G.pickSel,sel:'.wheels',
    h:'Zarların var',p:'Masayı beğenmezsen dönemi ya da ligi değiştirebilir, masayı bir kez karıştırabilirsin. Toplam 3 zarın var, idareli kullan.'},
  {id:'mgr',when:()=>G.ui.kind==='manager'&&G.human[G.ui.t],sel:'.choices',
    h:'Teknik direktör',p:'Direktör, kendi uyruğu ve ligi için bir kişi sayılır. 3 kişi +1, 5 kişi +2, 7 kişi +3 kimya eder. Kartın altında ne kadar katacağı yazar.'},
  {id:'arr',when:()=>G.ui.kind==='arrange'&&G.human[G.ui.t||G.me],sel:()=>'#side'+(G.me||'A')+' .pitch',
    h:'Dizilişi kur',p:'İki oyuncuya dokunarak yerlerini değiştir. "En iyi diziliş" puanı en yüksek yerleşimi kurar. Bitince Hazırım de.'}];
function startTutorial(){
  TUT={on:true,shown:{},cur:null};TOUR=null;leaveGame();cancelLobby();
  newMatch({mode:'ai',diff:'kolay',n1:myName()});G.tut=true;playMatch();
}
function tutClear(){document.querySelectorAll('.tut,.tuthl').forEach(x=>x.remove())}
function tutEnd(skipped){
  TUT=null;tutClear();PROFILE.tut=true;saveProfile();
  if(skipped)toast(T('Öğretici kapatıldı. İstediğin zaman Nasıl oynanır → Öğretici maçı oyna.'));
}
function tutNext(){if(!TUT)return;TUT.cur=null;tutClear()}
function tutTarget(st){let s=typeof st.sel==='function'?st.sel():st.sel;s=s.replace(/ \.pitch$/,' .pitch, '+s.replace(/\.pitch$/,'.plist'));return[...document.querySelectorAll(s)].find(e=>e.offsetParent)||null}
function tutAfterRender(){
  if(!TUT||!TUT.on)return;
  if(!G.tut){if(G.screen!=='game'){TUT=null;tutClear()}return}
  if(G.screen==='result'){tutEnd(false);toast(T('Öğretici tamamlandı! Artık hazırsın.'));return}
  if(G.screen!=='game')return;
  let st=TUT.cur?TUT_STEPS.find(x=>x.id===TUT.cur):null;
  if(st&&!st.when()){TUT.cur=null;st=null;tutClear()}
  if(!st){st=TUT_STEPS.find(x=>!TUT.shown[x.id]&&(()=>{try{return x.when()}catch(e){return false}})());if(!st){tutClear();return}TUT.shown[st.id]=1;TUT.cur=st.id}
  requestAnimationFrame(()=>tutShow(st));
}
function tutShow(st){
  tutClear();if(!TUT||TUT.cur!==st.id)return;
  const el=tutTarget(st);if(!el)return;
  const r=el.getBoundingClientRect(),n=TUT_STEPS.indexOf(st)+1;
  const hl=document.createElement('div');hl.className='tuthl';
  hl.style.cssText=`left:${r.left-6}px;top:${r.top-6}px;width:${r.width+12}px;height:${r.height+12}px`;
  const tip=document.createElement('div');tip.className='tut';tip.setAttribute('role','dialog');
  tip.innerHTML=`<span class="tst">${T('ADIM {a} / {b}',{a:n,b:TUT_STEPS.length})}</span><h4>${T(st.h)}</h4><p>${T(st.p)}</p>
    <div class="bt"><button class="cta" data-act="tutnext">${T('Anladım')}</button><button class="ghost" data-act="tutend">${T('Öğreticiyi atla')}</button></div>`;
  document.body.appendChild(hl);document.body.appendChild(tip);
  const tw=tip.offsetWidth,th=tip.offsetHeight,W=innerWidth,H=innerHeight;
  let x=r.right+16,y=Math.max(10,Math.min(H-th-10,r.top));
  if(x+tw>W-10){x=r.left-tw-16}
  if(x<10){x=Math.max(10,Math.min(W-tw-10,r.left));y=r.bottom+14;if(y+th>H-10)y=Math.max(10,r.top-th-14)}
  tip.style.left=x+'px';tip.style.top=y+'px';
}
addEventListener('resize',()=>{if(TUT&&TUT.cur){const st=TUT_STEPS.find(x=>x.id===TUT.cur);if(st)tutShow(st)}});
