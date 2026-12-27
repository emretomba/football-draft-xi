// Football Draft XI — © 2026 Emre Tomba. All rights reserved. Unauthorized copying or redistribution is prohibited (see LICENSE).
/* ================== 2D MAC MOTORU ==================
   Kustan gorunum: 22 oyuncu ve top. Sonucu DEGISTIRMEZ; finish()'te belirlenen golleri sahada oynatir.
   Ayni mac -> ayni tohum -> ayni hareketler: sabit adimli (20 ms) simulasyon, Math.random yok.
   Ekran hizi ne olursa olsun online iki tarafta ayni goruntu cikar. */
const M2_DT=20,M2_L=105,M2_W=68;
// eski canli skorun gercek akis hizi: dakika basina 124 ms (son bolumde 155), gol molasi 930 ms
const M2_PRE=1500,M2_MIN=124,M2_LATE=155,M2_GOAL=930;
function m2Rand(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function m2Seed(r){
  const ids=x=>x.map(([c,s])=>c.id+s).join();
  return h32([ids(r.LA),ids(r.LB),r.gA,r.gB,r.events.map(e=>[e.min,e.side,e.scorer.id,e.assist?e.assist.id:'',e.et?1:0].join('.')).join(),r.pens?JSON.stringify(r.pens.kicks):''].join('|'));
}
/* zaman cizelgesi: hangi dakika / gol / duduk kacinci ms'de */
function m2Timeline(r){
  const R=m2Rand(m2Seed(r)^0x51ED),evs=[...r.events].sort((a,b)=>evOrd(a)-evOrd(b)),reg=evs.filter(e=>!e.et),ext=evs.filter(e=>e.et);
  const cues=[],goals=[],resets=[];let t=M2_PRE;
  const run=(from,to,list,late)=>{let i=0;
    for(let m=from;m<=to;m++){
      cues.push({t,k:'min',m});
      while(i<list.length&&list[i].min<=m){goals.push({t,e:list[i],end:t+M2_GOAL});cues.push({t,k:'goal',e:list[i]});i++;t+=M2_GOAL}
      t+=m>late?M2_LATE:M2_MIN;
    }};
  const end=Math.max(91+Math.floor(R()*4),...reg.map(e=>e.min));
  run(1,end,reg,85);
  const mt=m=>cues.find(c=>c.k==='min'&&c.m===m).t;
  resets.push(mt(46));
  if(r.et){
    cues.push({t,k:'et'});resets.push(t+M2_GOAL);t+=M2_GOAL;
    run(91,120+Math.floor(R()*3),ext,115);
    const last=cues.filter(c=>c.k==='min'&&c.m===106).pop();if(last)resets.push(last.t);
  }
  return{cues,goals,resets,end:t};
}
class Match2D{
  constructor(r,L){
    this.r=r;this.L=L;this.tl=m2Timeline(r);this.R=m2Rand(m2Seed(r));
    this.t=0;this.P=[];
    for(const side of[0,1]){
      const team=side===0?L:other(L),lu=team==='A'?r.LA:r.LB,xy=slotXY(G.fm[team]);
      const out=xy.filter((_,i)=>lu[i][1]!=='GK').map(p=>p[1]),lo=Math.min(...out),hi=Math.max(...out);
      lu.forEach(([c,s],i)=>{const[x,y]=xy[i],gk=s==='GK';
        const p={side,team,c,gk,n:i+1,nm:lastName(c.name),rel:gk?0:(hi-y)/((hi-lo)||1),wy:(side===0?x:100-x)/100,ph:i*1.7+side*2.3,x:0,y:0,px:0,py:0};
        [p.x,p.y]=this.home(p);p.px=p.x;p.py=p.y;this.P.push(p)});
    }
    const pL=Math.round((L==='A'?r.pA:1-r.pA)*100)/100;this.bias=.5+(pL-.5)*.3;
    this.ball={x:M2_L/2,y:M2_W/2,z:0};this.pb={...this.ball};
    this.poss=.5;this.bx=M2_L/2;this.by=M2_W/2;
    this.st={k:'dead'};this.own=null;this.script=[];this.force=new Map();this.freeze=null;this.reset=null;
    // gol hazirliklari
    let prev=M2_PRE;this.plan=this.tl.goals.map(g=>{
      const s=Math.max(.3,Math.min(1,(g.t-prev+350)/1500)),side=g.e.side===L?0:1;prev=g.end;
      const f=id=>this.P.find(p=>p.side===side&&p.c.id===id),up=this.R()<.5?-1:1;
      return{g,side,s,sc:f(g.e.scorer.id),as:g.e.assist?f(g.e.assist.id):null,start:g.t-1330*s,
        spot:[this.X(side,.86+this.R()*.05),M2_W*(.5+up*(.04+this.R()*.13))],wing:[this.X(side,.74+this.R()*.14),M2_W*(.5-up*(.2+this.R()*.17))],net:M2_W/2+(this.R()<.5?-1:1)*(1+this.R()*1.9)}});
    this.kick=this.R()<.5?0:1;this.first=this.kick;
    // baslama vuruslari (goller disinda): mac basi, ikinci yari, uzatma
    this.kos=[{t:M2_PRE,side:this.kick},...this.tl.resets.map((t,i)=>({t,side:i%2?this.first:1-this.first,rs:1}))]
      .filter(k=>!k.rs||!this.tl.goals.some(g=>g.t>k.t-420&&g.t-1400<k.t||g.t<=k.t&&g.end>k.t-420));
    this.ki=0;this.gi=0;
  }
  X(side,u){return side===0?u*M2_L:(1-u)*M2_L}
  home(p){ // baslama dizilisi: kendi yari sahasi
    if(p.gk)return[this.X(p.side,.035),M2_W/2];
    return[this.X(p.side,.13+p.rel*.33),M2_W*(.5+(p.wy-.5)*.92)];
  }
  d(a,b){const x=a.x-b.x,y=a.y-b.y;return Math.sqrt(x*x+y*y)}
  near(side,pt,skipGk=true){let b=null,bd=1e9;for(const p of this.P){if(p.side!==side||skipGk&&p.gk)continue;const d=this.d(p,pt);if(d<bd){bd=d;b=p}}return b}
  fly(to,t1,o={}){this.st={k:'fly',x0:this.ball.x,y0:this.ball.y,to,t0:this.t,t1:Math.max(t1,this.t+M2_DT),...o};this.own=null}
  hold(p,ms){this.own=p;this.st={k:'hold',until:this.t+ms};}
  kickoff(side){const o=[...this.P].filter(p=>p.side===side&&!p.gk).sort((a,b)=>b.rel-a.rel||a.n-b.n)[0];this.hold(o,160);this.reset=null}
  decide(){
    const o=this.own,R=this.R,u=o.side===0?o.x/M2_L:1-o.x/M2_L,pl=this.plan[this.gi];
    // pozisyon: kurtaris ya da aut (gol hazirligina yer varsa)
    if(u>.74&&!o.gk&&R()<.42&&(!pl||pl.start-this.t>900)&&this.tl.end-this.t>700){
      const save=R()<.55,gy=M2_W/2+(R()-.5)*(save?5:0)+(save?0:(R()<.5?-1:1)*(5+R()*5));
      this.fly({x:this.X(o.side,save?.975:1.02),y:gy},this.t+260,{end:'gk',side:1-o.side,save,gy});return;
    }
    const pw=o.side===0?this.bias:1-this.bias,mates=this.P.filter(p=>p!==o&&p.side===o.side&&(!p.gk||u<.2));
    const w=mates.map(p=>{const dd=(this.d(p,o)-17)/11,f=((p.side===0?p.x-o.x:o.x-p.x))/20;return 1/(1+dd*dd)*(1+1.6*Math.max(-.45,Math.min(1.2,f)))*(p.gk?.25:1)});
    let s=0;for(const x of w)s+=x;let q=R()*s,to=mates[mates.length-1];for(let i=0;i<w.length;i++){q-=w[i];if(q<=0){to=mates[i];break}}
    if(R()<(u>.6?.26:.15)*(1.5-pw))to=this.near(1-o.side,{x:to.x,y:to.y})||to; // top kaybi
    const dist=this.d(o,to);this.fly(to,this.t+190+Math.min(300,dist*7),{end:'hold',arc:dist>28});
  }
  step(){
    const t=this.t+=M2_DT,B=this.ball,P=this.P;
    this.pb={...B};for(const p of P){p.px=p.x;p.py=p.y}
    const pl=this.plan[this.gi],prev=this.plan[this.gi-1];
    // devre / uzatma: herkes dizilise, top ortaya
    const ko=this.kos[this.ki];
    if(ko&&ko.rs&&!this.reset&&t>=ko.t-360&&!this.freeze)this.reset={t0:t,t1:ko.t,side:ko.side,x:B.x,y:B.y},this.st={k:'dead'},this.own=null,this.script=[],this.force.clear();
    if(this.freeze&&t>=this.freeze.end-520&&!this.reset&&!(pl&&pl.on))this.reset={t0:t,t1:this.freeze.end,side:1-this.freeze.side,x:B.x,y:B.y},this.st={k:'dead'};
    if(ko&&t>=ko.t){this.ki++;if(!this.freeze)this.kickoff(ko.side)}
    if(this.freeze&&t>=this.freeze.end){const s=1-this.freeze.side;this.freeze=null;if(!this.script.length)this.kickoff(s);else this.reset=null}
    // golcu/asistci erkenden kosuya cikar
    if(pl&&!pl.pre&&t>=pl.start-700){pl.pre=1;this.force.set(pl.sc,pl.spot);if(pl.as)this.force.set(pl.as,pl.wing)}
    // gol hazirligi
    if(pl&&!pl.on&&t>=pl.start){
      pl.on=1;const s=pl.s,g=pl.g.t,sh=g-240*s;this.reset=null;this.st={k:'dead'};
      if(pl.as){this.force.set(pl.as,pl.wing);this.script=[[t,()=>this.fly(pl.as,g-1010*s,{end:'hold'})],[g-680*s,()=>this.fly(pl.sc,g-400*s,{end:'hold',arc:1})]]}
      else this.script=[[t,()=>this.fly(pl.sc,g-960*s,{end:'hold'})]];
      this.force.set(pl.sc,pl.spot);
      this.script.push([sh,()=>this.fly({x:this.X(pl.side,1.018),y:pl.net},g,{end:'net',shot:1})]);
    }
    while(this.script.length&&t>=this.script[0][0])this.script.shift()[1]();
    // top
    const st=this.st;
    if(st.k==='fly'){
      const k=Math.min(1,(t-st.t0)/(st.t1-st.t0)),e=k*(1.35-.35*k);
      B.x=st.x0+(st.to.x-st.x0)*e;B.y=st.y0+(st.to.y-st.y0)*e;B.z=st.arc?4*k*(1-k):0;
      if(k>=1){B.z=0;
        if(st.end==='hold')this.hold(st.to,this.script.length?9999:130+this.R()*230);
        else if(st.end==='gk'){const gk=P.find(p=>p.gk&&p.side===st.side);if(st.save)this.hold(gk,330);else this.st={k:'out',until:t+200,gk}}
        else this.st={k:'net'};
      }
    }else if(st.k==='hold'){
      const o=this.own,dir=o.side===0?1:-1;B.x+=(o.x+dir*1.3-B.x)*.6;B.y+=(o.y+.5-B.y)*.6;
      if(t>=st.until&&!this.script.length&&t<this.tl.end-150)this.decide();
    }else if(st.k==='out'){if(t>=st.until){B.x=st.gk.x;B.y=st.gk.y;this.hold(st.gk,260)}}
    if(this.reset){const q=this.reset,k=Math.min(1,(t-q.t0)/Math.max(1,(q.t1-q.t0)*.8)),e=k*k*(3-2*k);B.x=q.x+(M2_L/2-q.x)*e;B.y=q.y+(M2_W/2-q.y)*e;B.z=0}
    if(pl&&t>=pl.g.t){this.freeze={side:pl.side,end:pl.g.end,sc:pl.sc,cx:this.X(pl.side,.95),cy:pl.spot[1]<M2_W/2?5:M2_W-5};this.gi++;this.force.clear();this.script=[];this.st={k:'net'};this.own=null;B.x=this.X(pl.side,1.018);B.y=pl.net}
    // takim bloklari
    const ps=this.own?this.own.side:st.k==='fly'&&st.to.side!==undefined?st.to.side:this.lastSide;if(ps!==undefined)this.lastSide=ps;
    if(ps!==undefined)this.poss+=((ps===0?1:0)-this.poss)*.07;
    this.bx+=(B.x-this.bx)*.11;this.by+=(B.y-this.by)*.11;
    const live=!this.reset&&t>M2_PRE-40,press=[null,null];
    if(live&&!this.freeze&&this.own){const d=1-this.own.side;press[d]=this.near(d,this.own)}
    const keep=st.k==='fly'&&(st.end==='gk'||st.end==='net')?st:null;
    for(const p of P){
      let tx,ty,vmax=26,tau=300;const f=this.force.get(p);
      if(this.freeze&&!this.reset){
        if(p.side===this.freeze.side&&!p.gk){const s=p===this.freeze.sc;tx=this.freeze.cx+(s?0:Math.cos(p.ph*2.4)*(3.2+p.n%3*1.4))*1;ty=this.freeze.cy+(s?0:Math.sin(p.ph*2.4)*(3.2+p.n%3*1.4));vmax=s?34:p.rel>.4?32:20}
        else{tx=p.x;ty=p.y}
      }else if(!live&&!(f&&pl&&pl.on)){[tx,ty]=this.home(p);vmax=130;tau=130;if(this.own===p){tx=M2_L/2;ty=M2_W/2}}
      else if(f){const pn=this.plan[this.gi],on=pn&&pn.on;tx=f[0];ty=f[1];vmax=on?45+45/(pn.s*pn.s):34;tau=on?70+100*pn.s:320}
      else{
        const u=p.side===0?this.bx/M2_L:1-this.bx/M2_L,a=p.side===0?this.poss:1-this.poss;
        if(p.gk){tx=this.X(p.side,.025+.07*u);ty=M2_W/2+(this.by-M2_W/2)*.16;
          if(keep){const gs=this.X(p.side,0),ge=keep.to.x;if(Math.abs(gs-ge)<12){tx=this.X(p.side,.018);const m=keep.to.y;ty=keep.end==='net'?M2_W/2+(m-M2_W/2)*.1-Math.sign(m-M2_W/2)*1.6:keep.save?m:M2_W/2+Math.sign(m-M2_W/2)*2.6;vmax=30;tau=90}}
        }else{
          const back=(.13+.40*u)*a+(.075+.43*u)*(1-a),span=.46*a+.35*(1-a);
          tx=this.X(p.side,Math.min(.93,back+span*p.rel));
          ty=M2_W/2+(p.wy-.5)*M2_W*(.94*a+.72*(1-a))+(this.by-M2_W/2)*(.12*a+.27*(1-a));
          tx+=Math.sin(t*.0021+p.ph)*1.9;ty+=Math.cos(t*.0017+p.ph*1.3)*1.9;
          if(p===this.own){tx=p.x+(p.side===0?9:-9);ty=p.y+(M2_W/2-p.y)*.06;vmax=17}
          else if(p===press[p.side]){const gx=this.X(p.side,0),gy=M2_W/2,dx=gx-B.x,dy=gy-B.y,l=Math.sqrt(dx*dx+dy*dy)||1;tx=B.x+dx/l*2.6;ty=B.y+dy/l*2.6;vmax=30;tau=240}
          else if(st.k==='fly'&&st.to===p){tx=p.x+(tx-p.x)*.5;ty=p.y+(ty-p.y)*.5}
        }
      }
      let vx=(tx-p.x)*M2_DT/tau,vy=(ty-p.y)*M2_DT/tau;const v=Math.sqrt(vx*vx+vy*vy),mx=vmax*M2_DT/1000;if(v>mx){vx*=mx/v;vy*=mx/v}
      p.vx=(p.vx||0)*.62+vx*.38;p.vy=(p.vy||0)*.62+vy*.38;p.nx=p.x+p.vx;p.ny=p.y+p.vy;
    }
    // ust uste binmesinler
    for(let i=0;i<22;i++)for(let j=i+1;j<22;j++){const a=P[i],b=P[j],dx=b.nx-a.nx,dy=b.ny-a.ny,d=Math.sqrt(dx*dx+dy*dy);if(d<3.4&&d>.01){const k=(3.4-d)*.12/d;a.nx-=dx*k;a.ny-=dy*k;b.nx+=dx*k;b.ny+=dy*k}}
    for(const p of P){p.x=Math.max(-1,Math.min(M2_L+1,p.nx));p.y=Math.max(1,Math.min(M2_W-1,p.ny))}
  }
  advance(T){while(this.t+M2_DT<=T)this.step();return Math.max(0,Math.min(1,(T-this.t)/M2_DT))}
}
/* cizim */
class Pitch2D{
  constructor(cv,L){
    this.cv=cv;this.c=cv.getContext('2d');this.L=L;
    const cs=getComputedStyle(cv),v=(n,d)=>cs.getPropertyValue(n).trim()||d;
    this.col=[L,other(L)].map(t=>v(t==='A'?'--a':'--b',t==='A'?'#c8322b':'#1d2a4d'));this.on=this.col.map(onColor);
    // kaleci rengi iki takimdan da ayrilsin; acik renkli formaya koyu kenar
    {const far=k=>Math.min(...this.col.map(c=>cdist(k,c)));this.gk=['#e2b33c','#1c1c22','#fbf6ea','#6fc4b8','#e8704f','#7b3fa0'].reduce((a,k)=>far(k)>far(a)+(a==='#e2b33c'&&far(a)>=90?999:0)?k:a)};
    this.edge=this.col.map(c=>cdist(c,'#fbf6ea')<110?'#1d2a4d':'#fbf6ea');
  }
  size(){
    const w=this.cv.clientWidth,h=this.cv.clientHeight,dpr=Math.min(3,window.devicePixelRatio||1);
    if(w!==this.w||h!==this.h){this.w=w;this.h=h;this.cv.width=Math.round(w*dpr);this.cv.height=Math.round(h*dpr);
      const m=5;this.s=Math.min(w/(M2_L+m*2),h/(M2_W+m*1.2));this.ox=(w-M2_L*this.s)/2;this.oy=(h-M2_W*this.s)/2;this.bg=null}
    this.c.setTransform(dpr,0,0,dpr,0,0);
    if(!this.bg&&w&&h){const b=this.bg=document.createElement('canvas');b.width=this.cv.width;b.height=this.cv.height;const c=b.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);this.field(c)}
  }
  X(x){return this.ox+x*this.s} Y(y){return this.oy+y*this.s}
  field(c){
    const s=this.s;c.fillStyle='#2b4f38';c.fillRect(0,0,this.w,this.h);
    for(let i=0;i<14;i++)if(i%2){c.fillStyle='#315a40';c.fillRect(this.X(i*7.5),0,7.5*s,this.h)}
    c.strokeStyle='rgba(251,246,234,.62)';c.lineWidth=Math.max(1,s*.28);
    const R=(x,y,w,h)=>c.strokeRect(this.X(x),this.Y(y),w*s,h*s),arc=(x,y,r,a,b)=>{c.beginPath();c.arc(this.X(x),this.Y(y),r*s,a,b);c.stroke()};
    R(0,0,105,68);c.beginPath();c.moveTo(this.X(52.5),this.Y(0));c.lineTo(this.X(52.5),this.Y(68));c.stroke();arc(52.5,34,9.15,0,7);
    R(0,13.8,16.5,40.4);R(88.5,13.8,16.5,40.4);R(0,24.8,5.5,18.4);R(99.5,24.8,5.5,18.4);arc(11,34,9.15,-.92,.92);arc(94,34,9.15,Math.PI-.92,Math.PI+.92);
    c.fillStyle='rgba(251,246,234,.16)';for(const x of[-2.6,105]){c.fillRect(this.X(x),this.Y(30.2),2.6*s,7.6*s);R(x,30.2,2.6,7.6)}
    c.fillStyle='rgba(251,246,234,.7)';for(const x of[11,52.5,94]){c.beginPath();c.arc(this.X(x),this.Y(34),Math.max(1.2,s*.4),0,7);c.fill()}
  }
  man(p,x,y,hot){
    const c=this.c,r=this.r,X=this.X(x),Y=this.Y(y);
    c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(X+r*.2,Y+r*.45,r,r*.8,0,0,7);c.fill();
    c.beginPath();c.arc(X,Y,r,0,7);c.fillStyle=p.gk?this.gk:this.col[p.side];c.fill();
    c.lineWidth=Math.max(1.2,r*.2);c.strokeStyle=p.gk?this.col[p.side]:hot?'#ffd84a':this.edge[p.side];c.stroke();
    c.fillStyle=p.gk?onColor(this.gk):this.on[p.side];c.font=`700 ${(r*1.12).toFixed(1)}px "Work Sans",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(p.n,X,Y+r*.06);
  }
  name(p,x,y){
    const c=this.c,f=Math.max(9.5,this.r*1.25);c.font=`700 ${f}px "Work Sans",sans-serif`;const w=c.measureText(p.nm).width+f*.8,h=f*1.35;
    const X=Math.max(w/2+2,Math.min(this.w-w/2-2,this.X(x)));let Y=this.Y(y)+this.r+h*.75;if(Y+h/2>this.h-2)Y=this.Y(y)-this.r-h*.75;
    c.fillStyle='rgba(20,28,52,.86)';c.fillRect(X-w/2,Y-h/2,w,h);c.fillStyle='#fbf6ea';c.textAlign='center';c.textBaseline='middle';c.fillText(p.nm,X,Y+f*.05);
  }
  ball(x,y,z=0){
    const c=this.c,r=Math.max(2.4,this.r*.46)*(1+z*.45),X=this.X(x),Y=this.Y(y)-z*this.s*3;
    c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.arc(this.X(x)+r*.3,this.Y(y)+r*.5,r*.9,0,7);c.fill();
    c.fillStyle='#fff';c.strokeStyle='#1d2a4d';c.lineWidth=Math.max(1,r*.32);c.beginPath();c.arc(X,Y,r,0,7);c.fill();c.stroke();
  }
  begin(){this.size();if(!this.w||!this.bg)return false;this.r=Math.max(5,Math.min(13,this.s*1.75));this.c.setTransform(1,0,0,1,0,0);this.c.drawImage(this.bg,0,0);const d=this.cv.width/this.w;this.c.setTransform(d,0,0,d,0,0);return true}
  draw(M,k){
    if(!this.begin())return;const L=(a,b)=>a+(b-a)*k,hot=M.own||(M.freeze&&!M.reset?M.freeze.sc:null);
    for(const p of M.P)if(p!==hot)this.man(p,L(p.px,p.x),L(p.py,p.y));
    if(hot){this.man(hot,L(hot.px,hot.x),L(hot.py,hot.y),true)}
    this.ball(L(M.pb.x,M.ball.x),L(M.pb.y,M.ball.y),M.ball.z);
    if(hot&&!M.reset)this.name(hot,L(hot.px,hot.x),L(hot.py,hot.y));
  }
  /* penalti: tek kale (sag); q 0..1 kosu + vurus, v gol mu */
  pen(M,k){
    if(!this.begin())return;const[a,b]=[M.P.filter(p=>p.side===0),M.P.filter(p=>p.side===1)],def=(k.side===0?b:a).find(p=>p.gk);
    [a,b].forEach((T,s)=>T.filter(p=>p!==k.p&&p!==def).forEach((p,i)=>this.man(p,50+(i%2)*3.4,s===0?6+i*2.6:62-i*2.6)));
    const run=Math.min(1,k.q/.64),fl=Math.max(0,Math.min(1,(k.q-.64)/.36)),dy=k.y*(k.v?-1:1),px=84.5+8*run*run;
    this.man(def,104,34+dy*2.5*fl);this.man(k.p,px,34-(1-run)*3,true);
    const ty=34+k.y*2.7,tx=k.v?106.6:102.6;this.ball(94+(tx-94)*fl,34+(ty-34)*fl);this.name(k.p,px,34-(1-run)*3);
  }
}
