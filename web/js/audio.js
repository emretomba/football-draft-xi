// Football Draft XI — © 2026 Emre Tomba. All rights reserved. Unauthorized copying or redistribution is prohibited (see LICENSE).
/* ================== SES · MUZIK · TITRESIM ==================
   Efektlerin cogu sounds/ klasorundeki kisa dosyalar (Kenney, CC0); yuklenemezse ayni ses tarayicida uretilir.
   Muzik sounds/music.mp3. Duduk, gol ve kurtaris Web Audio API ile uretilir. Efektler "efekt", menu muzigi "muzik" dugmesine bagli. */
const AUD={ctx:null,out:null,fx:null,mus:null,noise:null,buf:{},musicOn:false,musT:null,step:0,next:0,want:'menu'};
const SOUND_FILES=['tick','place','deal','legend','stamp','dice','warn','win','lose'];
const SOUND_VOL={tick:.7,place:.8,deal:.55,legend:.8,stamp:.85,dice:.75,warn:.6,win:.9,lose:.9};
function loadSounds(){   // yerel tek dosya surumunde window.SOUND_DATA icinde gomulu gelir
  SOUND_FILES.forEach(n=>{
    const url=(window.SOUND_DATA&&window.SOUND_DATA[n])||('sounds/'+n+'.ogg');
    fetch(url).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((ok,no)=>AUD.ctx.decodeAudioData(a,ok,no))).then(b=>{AUD.buf[n]=b}).catch(()=>{});
  });
}
function playBuf(n){
  const b=AUD.buf[n];if(!b)return false;
  const s=AUD.ctx.createBufferSource(),g=AUD.ctx.createGain();s.buffer=b;g.gain.value=SOUND_VOL[n]||.8;s.connect(g);g.connect(AUD.fx);s.start();return true;
}
function audioInit(){
  if(AUD.ctx)return true;
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;
  try{
    const ctx=new C();AUD.ctx=ctx;
    AUD.out=ctx.createGain();AUD.out.gain.value=.9;AUD.out.connect(ctx.destination);
    AUD.fx=ctx.createGain();AUD.fx.gain.value=.55;AUD.fx.connect(AUD.out);
    AUD.mus=ctx.createGain();AUD.mus.gain.value=0;AUD.mus.connect(AUD.out);
    const len=ctx.sampleRate*2,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
    let b0=0,b1=0,b2=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;b0=.997*b0+w*.03;b1=.985*b1+w*.06;b2=.95*b2+w*.15;d[i]=(b0+b1+b2+w*.05)*.5}
    AUD.noise=buf;loadSounds();
  }catch(e){AUD.ctx=null;return false}
  return true;
}
function audioUnlock(){
  if(!audioInit())return;
  if(AUD.ctx.state==='suspended')AUD.ctx.resume().catch(()=>{});
  setScene(AUD.want);
}
['pointerdown','keydown'].forEach(ev=>addEventListener(ev,audioUnlock,{passive:true}));
const now=()=>AUD.ctx.currentTime;
function env(g,t,a,peak,dec){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+dec)}
function tone(f,dur,{type='sine',vol=.3,at=0,slide=null,dest=null}={}){
  const c=AUD.ctx,t=now()+at,o=c.createOscillator(),g=c.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);
  env(g,t,.008,vol,dur);o.connect(g);g.connect(dest||AUD.fx);o.start(t);o.stop(t+dur+.05);
}
function noise(dur,{f=1200,q=1,vol=.3,at=0,type='bandpass',a=.005,dest=null}={}){
  const c=AUD.ctx,t=now()+at,s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();
  s.buffer=AUD.noise;s.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q;
  env(g,t,a,vol,dur);s.connect(fl);fl.connect(g);g.connect(dest||AUD.fx);s.start(t,Math.random());s.stop(t+a+dur+.05);
}
function sfx(name){
  if(!PROFILE.sfx||!AUD.ctx||AUD.ctx.state!=='running')return;
  if(SOUND_FILES.includes(name)&&playBuf(name))return;
  try{switch(name){
    case'tick':tone(1250,.04,{type:'square',vol:.06});break;
    case'warn':tone(880,.07,{type:'square',vol:.09});break;
    case'select':tone(660,.07,{type:'triangle',vol:.22});tone(990,.09,{type:'triangle',vol:.2,at:.06});break;
    case'place':tone(170,.16,{vol:.5,slide:60});noise(.05,{f:3000,vol:.12});break;
    case'deal':noise(.06,{f:2400,q:.8,vol:.22});break;
    case'dice':for(let i=0;i<5;i++)noise(.035,{f:1800+i*300,q:3,vol:.25,at:i*.07});break;
    case'whistle':{const c=AUD.ctx,t=now(),o=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),g=c.createGain();
      o.type='sine';o.frequency.value=2900;l.frequency.value=32;lg.gain.value=90;l.connect(lg);lg.connect(o.frequency);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+.03);g.gain.setValueAtTime(.16,t+.42);g.gain.exponentialRampToValueAtTime(.0001,t+.55);
      o.connect(g);g.connect(AUD.fx);o.start(t);l.start(t);o.stop(t+.6);l.stop(t+.6);break}
    case'goal':noise(2.2,{f:700,q:.5,vol:.5,a:.25,type:'lowpass'});noise(1.6,{f:2200,q:.6,vol:.12,a:.2});
      [523,659,784].forEach((f,i)=>tone(f,.5,{type:'sawtooth',vol:.06,at:.05+i*.02}));break;
    case'save':noise(.9,{f:420,q:1.2,vol:.3,a:.1});break;
    case'legend':[1320,1760,2217,2637].forEach((f,i)=>tone(f,.35,{type:'sine',vol:.13,at:i*.07}));noise(.4,{f:6000,q:.5,vol:.06});break;
    case'win':[523,659,784,1047].forEach((f,i)=>tone(f,i===3?.6:.18,{type:'triangle',vol:.26,at:i*.15}));break;
    case'lose':[392,330,262].forEach((f,i)=>tone(f,.3,{type:'triangle',vol:.2,at:i*.22}));break;
    case'stamp':tone(120,.12,{vol:.45,slide:50});noise(.06,{f:900,vol:.2});break;
  }}catch(e){}
}
/* ---- yedek muzik: sakin retro dongu (music.mp3 yuklenemezse) ---- */
const MUS={bpm:92,chords:[[48,55,64],[45,52,60],[41,48,57],[43,50,59]],mel:[76,74,72,74,76,79,76,74,72,71,72,74,72,69,67,69]};
const mtof=m=>440*Math.pow(2,(m-69)/12);
function musicTick(){
  if(!AUD.ctx||!AUD.musicOn)return;
  const spb=60/MUS.bpm/2;
  while(AUD.next<now()+.25){
    const t=AUD.next,s=AUD.step,ch=MUS.chords[Math.floor(s/8)%4],at=t-now();
    if(s%8===0)ch.forEach(n=>tone(mtof(n+12),spb*7.5,{type:'triangle',vol:.05,at,dest:AUD.mus}));
    if(s%2===0)tone(mtof(ch[0]-12),spb*1.6,{type:'sine',vol:.16,at,dest:AUD.mus});
    if(s%4===2)noise(.03,{f:7000,q:.7,vol:.04,at,dest:AUD.mus});
    if(s%2===0&&Math.floor(s/16)%2===1)tone(mtof(MUS.mel[(s/2)%16]),spb*1.7,{type:'square',vol:.025,at,dest:AUD.mus});
    AUD.step=(s+1)%64;AUD.next+=spb;
  }
}
/* oyun muzigi: sounds/music.mp3 (Final Round Pick) muzik acikken her ekranda dongude, efektleri bastirmayacak kadar kisik.
   Dosya yuklenemezse yukaridaki sentez dongusu calar. */
const MUSIC_VOL=.16;
function musicEl(){
  if(AUD.el!==undefined)return AUD.el;
  try{
    const a=new Audio((window.SOUND_DATA&&window.SOUND_DATA.music)||'sounds/music.mp3');
    a.loop=true;a.preload='auto';a.addEventListener('error',()=>{AUD.el=null});
    AUD.ctx.createMediaElementSource(a).connect(AUD.mus);AUD.el=a;
  }catch(e){AUD.el=null}
  return AUD.el;
}
function musicOn(on){
  if(!AUD.ctx)return;
  const t=now();AUD.mus.gain.cancelScheduledValues(t);
  if(on&&PROFILE.music){
    const el=musicEl();
    if(el){if(el.paused)el.play().catch(()=>{});AUD.mus.gain.setTargetAtTime(MUSIC_VOL,t,.5)}
    else{if(!AUD.musicOn){AUD.musicOn=true;AUD.next=t+.1;clearInterval(AUD.musT);AUD.musT=setInterval(musicTick,90)}AUD.mus.gain.setTargetAtTime(.5,t,.4)}
  }else{
    AUD.mus.gain.setTargetAtTime(0,t,.25);
    setTimeout(()=>{if(AUD.mus.gain.value<.02){if(AUD.el)AUD.el.pause();if(AUD.musicOn){AUD.musicOn=false;clearInterval(AUD.musT)}}},1500);
  }
}
function setScene(sc){
  AUD.want=sc;if(!AUD.ctx||AUD.ctx.state!=='running')return;
  musicOn(true);
}
function toggleSfx(){PROFILE.sfx=!PROFILE.sfx;saveProfile();audioUnlock();if(PROFILE.sfx)sfx('select');render()}
function toggleMusic(){PROFILE.music=!PROFILE.music;saveProfile();audioUnlock();musicOn(true);render()}
/* ---- titresim ---- */
function haptic(kind='light'){
  try{
    const H=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Haptics;
    if(H){if(kind==='goal'){H.vibrate&&H.vibrate({duration:250})}else H.impact({style:kind==='heavy'?'HEAVY':kind==='medium'?'MEDIUM':'LIGHT'});return}
    if(navigator.vibrate)navigator.vibrate(kind==='goal'?[70,50,140]:kind==='heavy'?40:kind==='medium'?22:10);
  }catch(e){}
}
document.addEventListener('visibilitychange',()=>{if(!AUD.ctx)return;if(document.hidden){AUD.ctx.suspend().catch(()=>{});if(AUD.el)AUD.el.pause()}else if(AUD.unlocked!==false){AUD.ctx.resume().then(()=>musicOn(true)).catch(()=>{})}});
